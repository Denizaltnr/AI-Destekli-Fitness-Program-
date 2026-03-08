import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./auth";
import { generatePlan, generateWeeklyReview, type WizardInput } from "./lib/ai";
import { generatePDF, generateCSV } from "./lib/export";
import { format, startOfWeek, addDays } from "date-fns";
import { z } from "zod";
import { 
  insertMealSchema, 
  insertWorkoutSchema, 
  insertUserProgressSchema,
  insertUserProfileSchema,
  insertMealPlanSchema,
  insertPlanItemSchema,
  type InsertPlanItem
} from "@shared/schema";
import {
  scrapeAllMarkets,
  scrapeA101,
  scrapeMigros,
  scrapeSok,
  scrapeCarrefourSA,
  getScrapedProducts,
  getScrapedProductsInfo,
  findCheapestProduct,
  type ScrapeProgress,
} from "./lib/scraper";

// Helper to get user ID from request
function getUserId(req: any): string {
  return req.user?.id;
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup authentication
  await setupAuth(app);

  // Profile routes
  app.get("/api/profile", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      const profile = await storage.getUserProfile(userId);
      res.json(profile || null);
    } catch (error) {
      console.error("Error fetching profile:", error);
      res.status(500).json({ error: "Failed to fetch profile" });
    }
  });

  app.put("/api/profile", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      const validatedData = insertUserProfileSchema.parse({
        ...req.body,
        userId,
      });
      const profile = await storage.upsertUserProfile(validatedData);
      res.json(profile);
    } catch (error) {
      console.error("Error updating profile:", error);
      res.status(400).json({ error: "Invalid profile data" });
    }
  });

  // Meal plan routes
  app.get("/api/plans", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      const plans = await storage.getMealPlans(userId);
      res.json(plans);
    } catch (error) {
      console.error("Error fetching plans:", error);
      res.status(500).json({ error: "Failed to fetch plans" });
    }
  });

  app.get("/api/plan", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      const { weekStart } = req.query;
      if (!weekStart || typeof weekStart !== 'string') {
        return res.status(400).json({ error: "weekStart is required" });
      }
      const plan = await storage.getMealPlanByWeek(userId, weekStart);
      if (plan) {
        if (plan.status === "generating") {
          const createdAt = plan.createdAt ? new Date(plan.createdAt).getTime() : 0;
          const now = Date.now();
          const fiveMinutes = 5 * 60 * 1000;
          if (now - createdAt > fiveMinutes) {
            await storage.updateMealPlan(plan.id, { status: "error" });
            plan.status = "error";
            console.log(`Plan ${plan.id} marked as error (stuck in generating for >5 min)`);
          }
        }
        const items = await storage.getPlanItems(plan.id);
        res.json({ ...plan, items });
      } else {
        res.json(null);
      }
    } catch (error) {
      console.error("Error fetching plan:", error);
      res.status(500).json({ error: "Failed to fetch plan" });
    }
  });

  app.post("/api/plan/generate", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      const { weekStart } = req.body;
      
      if (!weekStart) {
        return res.status(400).json({ error: "weekStart is required" });
      }

      // Check if plan already exists - allow regeneration if plan has error status or no items
      const existingPlan = await storage.getMealPlanByWeek(userId, weekStart);
      if (existingPlan) {
        const existingItems = await storage.getPlanItems(existingPlan.id);
        const canRegenerate = existingPlan.status === "error" || existingItems.length === 0;
        
        if (!canRegenerate) {
          return res.status(400).json({ error: "Bu hafta için zaten bir plan mevcut" });
        }
        
        // Delete the failed plan and its items to allow regeneration
        await storage.deleteMealPlan(existingPlan.id);
      }

      // Get user profile for AI generation
      const profile = await storage.getUserProfile(userId);
      if (!profile) {
        return res.status(400).json({ error: "Lütfen önce profilinizi tamamlayın" });
      }

      if (!profile.dietType || !profile.goal) {
        return res.status(400).json({ error: "Lütfen diyet tipinizi ve hedefinizi belirleyin" });
      }

      // Create meal plan with generating status
      const planData = insertMealPlanSchema.parse({
        userId,
        weekStart,
        budgetTry: profile.budgetTry,
        preferredMarkets: profile.preferredMarkets,
        totalCalories: 0,
        status: "generating",
      });
      
      const plan = await storage.createMealPlan(planData);

      // Generate AI meal plan asynchronously with timeout
      (async () => {
        const timeoutMs = 120000;
        const timeoutPromise = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error("Plan oluşturma zaman aşımına uğradı (2 dakika)")), timeoutMs)
        );

        try {
          const wizardInput: WizardInput = {
            weight: profile.weight || 70,
            height: profile.height || 170,
            age: profile.age || 30,
            gender: (profile.gender as "male" | "female" | "other") || "male",
            goal: (profile.goal as WizardInput["goal"]) || "maintain",
            dietType: (profile.dietType as WizardInput["dietType"]) || "omnivore",
            mealFrequency: profile.mealFrequency || 4,
            budgetTry: profile.budgetTry || 500,
            preferredMarkets: profile.preferredMarkets || ["migros", "bim", "a101"],
            allergies: profile.allergies || [],
            excludedFoods: profile.dislikedFoods?.join(", ") || "",
          };

          console.log(`Plan ${plan.id}: Starting AI generation for user ${userId}...`);

          const generatedPlan = await Promise.race([
            generatePlan(wizardInput, weekStart),
            timeoutPromise,
          ]);

          console.log(`Plan ${plan.id}: AI generation completed, inserting items...`);

          const planItemsToInsert: InsertPlanItem[] = [];
          
          for (const dayPlan of generatedPlan.days) {
            for (const mealEntry of dayPlan.meals) {
              const meal = mealEntry.meal;
              planItemsToInsert.push({
                planId: plan.id,
                day: dayPlan.date,
                mealType: mealEntry.mealType,
                name: meal.name,
                description: meal.description,
                calories: meal.calories,
                protein: meal.protein,
                carbs: meal.carbs,
                fats: meal.fats,
                prepTimeMinutes: meal.prepTimeMinutes,
                ingredients: meal.ingredients,
                instructions: meal.instructions,
                completed: false,
              });
            }
          }

          await storage.createPlanItems(planItemsToInsert);

          await storage.upsertShoppingList({
            planId: plan.id,
            items: generatedPlan.shoppingList,
            totalEstimatedPrice: generatedPlan.totalEstimatedPrice,
          });

          await storage.updateMealPlan(plan.id, {
            status: "active",
            totalCalories: generatedPlan.totalCalories,
          });

          console.log(`Plan ${plan.id} generated successfully with ${planItemsToInsert.length} items`);
        } catch (error: any) {
          const errorMsg = error?.message || String(error);
          console.error(`Plan ${plan.id} generation failed:`, errorMsg);
          try {
            await storage.updateMealPlan(plan.id, { status: "error" });
          } catch (updateError) {
            console.error(`Failed to update plan ${plan.id} status to error:`, updateError);
          }
        }
      })();
      
      // Return plan ID immediately
      res.status(201).json({ planId: plan.id, status: "generating" });
    } catch (error) {
      console.error("Error generating plan:", error);
      res.status(500).json({ error: "Plan oluşturulurken bir hata oluştu" });
    }
  });

  // Plan items routes
  app.get("/api/plan/:planId/items", isAuthenticated, async (req: any, res) => {
    try {
      const { planId } = req.params;
      const { day } = req.query;
      
      let items;
      if (day && typeof day === 'string') {
        items = await storage.getPlanItemsByDay(planId, day);
      } else {
        items = await storage.getPlanItems(planId);
      }
      res.json(items);
    } catch (error) {
      console.error("Error fetching plan items:", error);
      res.status(500).json({ error: "Failed to fetch plan items" });
    }
  });

  app.patch("/api/plan-item/:id", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const item = await storage.updatePlanItem(id, req.body);
      if (!item) {
        return res.status(404).json({ error: "Plan item not found" });
      }
      res.json(item);
    } catch (error) {
      console.error("Error updating plan item:", error);
      res.status(400).json({ error: "Failed to update plan item" });
    }
  });

  // Export route - PDF/CSV
  app.get("/api/plans/:planId/export", isAuthenticated, async (req: any, res) => {
    try {
      const { planId } = req.params;
      const { format: exportFormat } = req.query;

      if (!exportFormat || !["pdf", "csv"].includes(exportFormat as string)) {
        return res.status(400).json({ error: "Format parametresi gerekli (pdf veya csv)" });
      }

      const plan = await storage.getMealPlan(planId);
      if (!plan) {
        return res.status(404).json({ error: "Plan bulunamadı" });
      }

      const items = await storage.getPlanItems(planId);
      const shoppingList = await storage.getShoppingList(planId);

      const weekStartDate = new Date(plan.weekStart);
      const weekEndDate = new Date(weekStartDate);
      weekEndDate.setDate(weekStartDate.getDate() + 6);

      const exportData = {
        weekStart: plan.weekStart,
        weekEnd: format(weekEndDate, "yyyy-MM-dd"),
        totalCalories: plan.totalCalories || 0,
        budgetTry: plan.budgetTry || 0,
        items,
        shoppingList: shoppingList || null,
      };

      if (exportFormat === "pdf") {
        const doc = generatePDF(exportData);
        
        res.setHeader("Content-Type", "application/pdf");
        res.setHeader("Content-Disposition", `attachment; filename="yemek-plani-${plan.weekStart}.pdf"`);
        
        doc.pipe(res);
        doc.end();
      } else {
        const csv = generateCSV(exportData);
        
        res.setHeader("Content-Type", "text/csv; charset=utf-8");
        res.setHeader("Content-Disposition", `attachment; filename="yemek-plani-${plan.weekStart}.csv"`);
        
        res.send(csv);
      }
    } catch (error) {
      console.error("Error exporting plan:", error);
      res.status(500).json({ error: "Dışa aktarma sırasında bir hata oluştu" });
    }
  });

  // Shopping list routes
  app.get("/api/shopping-list", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      const { weekStart } = req.query;
      
      if (!weekStart || typeof weekStart !== 'string') {
        return res.status(400).json({ error: "weekStart is required" });
      }

      const plan = await storage.getMealPlanByWeek(userId, weekStart);
      if (!plan) {
        return res.status(404).json({ error: "No plan found for this week" });
      }

      const shoppingList = await storage.getShoppingList(plan.id);
      res.json(shoppingList || null);
    } catch (error) {
      console.error("Error fetching shopping list:", error);
      res.status(500).json({ error: "Failed to fetch shopping list" });
    }
  });

  // Meal routes (for manual tracking)
  app.get("/api/meals", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      const { date } = req.query;
      let meals;
      if (date && typeof date === 'string') {
        meals = await storage.getMealsByDate(userId, date);
      } else {
        meals = await storage.getMeals(userId);
      }
      res.json(meals);
    } catch (error) {
      console.error("Error fetching meals:", error);
      res.status(500).json({ error: "Failed to fetch meals" });
    }
  });

  app.post("/api/meals", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      const validatedData = insertMealSchema.parse({
        ...req.body,
        userId,
      });
      const meal = await storage.createMeal(validatedData);
      res.status(201).json(meal);
    } catch (error) {
      console.error("Error creating meal:", error);
      res.status(400).json({ error: "Invalid meal data" });
    }
  });

  app.patch("/api/meals/:id", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const meal = await storage.updateMeal(id, req.body);
      if (!meal) {
        return res.status(404).json({ error: "Meal not found" });
      }
      res.json(meal);
    } catch (error) {
      console.error("Error updating meal:", error);
      res.status(400).json({ error: "Failed to update meal" });
    }
  });

  app.delete("/api/meals/:id", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const success = await storage.deleteMeal(id);
      if (!success) {
        return res.status(404).json({ error: "Meal not found" });
      }
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting meal:", error);
      res.status(500).json({ error: "Failed to delete meal" });
    }
  });

  // Workout routes
  app.get("/api/workouts", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      const { date } = req.query;
      let workouts;
      if (date && typeof date === 'string') {
        workouts = await storage.getWorkoutsByDate(userId, date);
      } else {
        workouts = await storage.getWorkouts(userId);
      }
      res.json(workouts);
    } catch (error) {
      console.error("Error fetching workouts:", error);
      res.status(500).json({ error: "Failed to fetch workouts" });
    }
  });

  app.post("/api/workouts", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      const validatedData = insertWorkoutSchema.parse({
        ...req.body,
        userId,
      });
      const workout = await storage.createWorkout(validatedData);
      res.status(201).json(workout);
    } catch (error) {
      console.error("Error creating workout:", error);
      res.status(400).json({ error: "Invalid workout data" });
    }
  });

  app.patch("/api/workouts/:id", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const workout = await storage.updateWorkout(id, req.body);
      if (!workout) {
        return res.status(404).json({ error: "Workout not found" });
      }
      res.json(workout);
    } catch (error) {
      console.error("Error updating workout:", error);
      res.status(400).json({ error: "Failed to update workout" });
    }
  });

  app.delete("/api/workouts/:id", isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const success = await storage.deleteWorkout(id);
      if (!success) {
        return res.status(404).json({ error: "Workout not found" });
      }
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting workout:", error);
      res.status(500).json({ error: "Failed to delete workout" });
    }
  });

  // User Progress routes
  app.get("/api/progress", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      const progress = await storage.getUserProgress(userId);
      res.json(progress);
    } catch (error) {
      console.error("Error fetching progress:", error);
      res.status(500).json({ error: "Failed to fetch progress" });
    }
  });

  app.post("/api/progress", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      const validatedData = insertUserProgressSchema.parse({
        ...req.body,
        userId,
      });
      const progress = await storage.createUserProgress(validatedData);
      res.status(201).json(progress);
    } catch (error) {
      console.error("Error creating progress:", error);
      res.status(400).json({ error: "Invalid progress data" });
    }
  });

  // AI Weekly Review route
  app.post("/api/ai/weekly-review", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      const { weekStart } = req.body;
      
      if (!weekStart) {
        return res.status(400).json({ error: "weekStart gerekli" });
      }

      // Get profile and plan data
      const profile = await storage.getUserProfile(userId);
      const plan = await storage.getMealPlanByWeek(userId, weekStart);
      const progress = await storage.getUserProgress(userId);
      
      let completedMeals = 0;
      let totalMeals = 0;
      let totalCaloriesConsumed = 0;
      
      if (plan) {
        const items = await storage.getPlanItems(plan.id);
        completedMeals = items.filter(item => item.completed).length;
        totalMeals = items.length;
        totalCaloriesConsumed = items.filter(item => item.completed).reduce((sum, item) => sum + item.calories, 0);
      }
      
      const adherencePercent = totalMeals > 0 ? Math.round((completedMeals / totalMeals) * 100) : 0;
      
      // Get latest weight
      const latestProgress = progress.length > 0 
        ? progress.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0]
        : null;
      
      const review = await generateWeeklyReview({
        completedMeals,
        totalMeals,
        adherencePercent,
        totalCaloriesConsumed,
        targetCalories: profile?.dailyCalorieTarget || 2000,
        goal: profile?.goal || "maintain",
        currentWeight: latestProgress?.weight || undefined,
        targetWeight: profile?.targetWeight || undefined,
      });

      // Track the AI review event
      await storage.createAnalyticsEvent({
        userId,
        eventType: "ai_weekly_review",
        eventData: { weekStart, adherencePercent },
      });

      res.json({ review });
    } catch (error: any) {
      console.error("AI weekly review error:", error);
      res.status(500).json({ error: error.message || "Değerlendirme oluşturulamadı" });
    }
  });

  // Analytics route
  app.get("/api/analytics/weekly", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      const { weekStart } = req.query;
      
      if (!weekStart || typeof weekStart !== 'string') {
        return res.status(400).json({ error: "weekStart is required" });
      }

      const plan = await storage.getMealPlanByWeek(userId, weekStart);
      if (!plan) {
        return res.json({ adherence: 0, totalCalories: 0, completedMeals: 0, totalMeals: 0 });
      }

      const items = await storage.getPlanItems(plan.id);
      const completedMeals = items.filter(item => item.completed).length;
      const totalMeals = items.length;
      const adherence = totalMeals > 0 ? Math.round((completedMeals / totalMeals) * 100) : 0;
      const totalCalories = items.filter(item => item.completed).reduce((sum, item) => sum + item.calories, 0);

      res.json({
        adherence,
        totalCalories,
        completedMeals,
        totalMeals,
      });
    } catch (error) {
      console.error("Error fetching analytics:", error);
      res.status(500).json({ error: "Failed to fetch analytics" });
    }
  });

  // Daily log routes (for tracking calories, exercise, water)
  app.get("/api/daily-logs", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      const { date, limit } = req.query;
      
      if (date && typeof date === 'string') {
        const log = await storage.getDailyLog(userId, date);
        return res.json(log || null);
      }
      
      const logs = await storage.getDailyLogs(userId, limit ? parseInt(limit as string) : 30);
      res.json(logs);
    } catch (error) {
      console.error("Error fetching daily logs:", error);
      res.status(500).json({ error: "Günlük kayıtlar yüklenemedi" });
    }
  });

  app.post("/api/daily-logs", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      const { date, caloriesConsumed, exerciseMinutes, waterGlasses } = req.body;
      
      if (!date) {
        return res.status(400).json({ error: "Tarih gerekli" });
      }
      
      const log = await storage.upsertDailyLog({
        userId,
        date,
        caloriesConsumed: caloriesConsumed || 0,
        exerciseMinutes: exerciseMinutes || 0,
        waterGlasses: waterGlasses || 0,
      });
      
      res.json(log);
    } catch (error) {
      console.error("Error saving daily log:", error);
      res.status(500).json({ error: "Günlük kayıt kaydedilemedi" });
    }
  });

  // Newsletter subscription route (public)
  app.post("/api/newsletter/subscribe", async (req, res) => {
    try {
      const { email } = req.body;

      if (!email || !z.string().email().safeParse(email).success) {
        return res.status(400).json({ error: "Geçerli bir e-posta adresi girin" });
      }

      await storage.subscribeNewsletter(email.toLowerCase());
      res.json({ success: true, message: "Bültenimize başarıyla abone oldunuz!" });
    } catch (error) {
      console.error("Newsletter subscription error:", error);
      res.status(500).json({ error: "Abonelik işlemi başarısız oldu" });
    }
  });

  // Blog routes (public)
  app.get("/api/blog", async (req, res) => {
    try {
      const posts = await storage.getBlogPosts(true);
      res.json(posts);
    } catch (error) {
      console.error("Error fetching blog posts:", error);
      res.status(500).json({ error: "Blog yazıları yüklenemedi" });
    }
  });

  app.get("/api/blog/:slug", async (req, res) => {
    try {
      const { slug } = req.params;
      const post = await storage.getBlogPost(slug);
      if (!post) {
        return res.status(404).json({ error: "Yazı bulunamadı" });
      }
      res.json(post);
    } catch (error) {
      console.error("Error fetching blog post:", error);
      res.status(500).json({ error: "Blog yazısı yüklenemedi" });
    }
  });

  // Subscription routes with Stripe integration
  app.post("/api/subscriptions/create-checkout", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      const { planId } = req.body;
      
      // Plans and Stripe price IDs
      const plans: Record<string, { name: string; tier: string }> = {
        starter: { name: "Başlangıç", tier: "starter" },
        pro: { name: "Pro", tier: "pro" },
      };

      if (!planId || !plans[planId]) {
        return res.status(400).json({ error: "Geçersiz plan" });
      }

      // Get user for email
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "Kullanıcı bulunamadı" });
      }

      // Get profile for existing Stripe customer ID
      const profile = await storage.getUserProfile(userId);

      try {
        const { stripeService } = await import('./stripeService');
        
        // Create or get Stripe customer
        let customerId = profile?.stripeCustomerId;
        if (!customerId) {
          const customer = await stripeService.createCustomer(user.email || '', userId);
          customerId = customer.id;
          
          // Update profile with Stripe customer ID
          if (profile) {
            await storage.upsertUserProfile({
              ...profile,
              stripeCustomerId: customerId,
            });
          }
        }

        // Get prices from Stripe schema
        const prices = await stripeService.listPrices();
        
        // Find the price for the selected plan (using metadata or naming convention)
        const planPrice = prices.find((p: any) => 
          p.metadata?.plan_id === planId || 
          p.nickname?.toLowerCase().includes(planId)
        );

        if (!planPrice) {
          return res.json({ 
            message: "Bu plan için fiyat henüz tanımlanmamış. Lütfen yöneticiyle iletişime geçin." 
          });
        }

        // Create checkout session
        const baseUrl = `https://${process.env.REPLIT_DOMAINS?.split(',')[0]}`;
        const session = await stripeService.createCheckoutSession(
          customerId as string,
          planPrice.id as string,
          `${baseUrl}/subscription?success=true`,
          `${baseUrl}/subscription?canceled=true`
        );

        res.json({ url: session.url });
      } catch (stripeError: any) {
        console.error("Stripe error:", stripeError);
        res.json({ 
          message: "Ödeme sistemi şu anda kullanılamıyor. Lütfen daha sonra tekrar deneyin." 
        });
      }
    } catch (error) {
      console.error("Checkout error:", error);
      res.status(500).json({ error: "Ödeme sayfası oluşturulurken bir hata oluştu" });
    }
  });

  app.post("/api/subscriptions/portal", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      const profile = await storage.getUserProfile(userId);

      if (!profile?.stripeCustomerId) {
        return res.status(400).json({ error: "Aktif abonelik bulunamadı" });
      }

      try {
        const { stripeService } = await import('./stripeService');
        const baseUrl = `https://${process.env.REPLIT_DOMAINS?.split(',')[0]}`;
        const session = await stripeService.createCustomerPortalSession(
          profile.stripeCustomerId,
          `${baseUrl}/subscription`
        );
        res.json({ url: session.url });
      } catch (stripeError: any) {
        console.error("Stripe portal error:", stripeError);
        res.status(500).json({ error: "Abonelik yönetim sayfası açılamadı" });
      }
    } catch (error) {
      console.error("Portal error:", error);
      res.status(500).json({ error: "Abonelik yönetim sayfası açılamadı" });
    }
  });

  // Get Stripe products and prices
  app.get("/api/stripe/products", async (req, res) => {
    try {
      const { stripeService } = await import('./stripeService');
      const products = await stripeService.listProductsWithPrices();
      res.json({ products });
    } catch (error) {
      console.error("Products fetch error:", error);
      res.status(500).json({ error: "Ürünler yüklenemedi" });
    }
  });

  // Admin routes (protected by isAuthenticated + admin check)
  const ADMIN_USER_IDS = process.env.ADMIN_USER_IDS?.split(',') || [];
  
  const isAdmin = (req: any, res: any, next: any) => {
    const userId = getUserId(req);
    if (!userId || !ADMIN_USER_IDS.includes(userId)) {
      return res.status(403).json({ error: "Yetkiniz yok" });
    }
    next();
  };

  // Admin dashboard stats
  app.get("/api/admin/stats", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const [userCount, subscriptionStats, planStats, eventStats, dailyStats] = await Promise.all([
        storage.getUserCount(),
        storage.getSubscriptionStats(),
        storage.getPlanStats(),
        storage.getEventStats(30),
        storage.getDailyStats(14),
      ]);

      res.json({
        users: {
          total: userCount,
          bySubscription: subscriptionStats,
        },
        plans: planStats,
        events: eventStats,
        daily: dailyStats,
      });
    } catch (error) {
      console.error("Admin stats error:", error);
      res.status(500).json({ error: "İstatistikler yüklenemedi" });
    }
  });

  // Admin users list
  app.get("/api/admin/users", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      res.json(users);
    } catch (error) {
      console.error("Admin users error:", error);
      res.status(500).json({ error: "Kullanıcılar yüklenemedi" });
    }
  });

  // Admin analytics events
  app.get("/api/admin/events", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 100;
      const events = await storage.getAnalyticsEvents(limit);
      res.json(events);
    } catch (error) {
      console.error("Admin events error:", error);
      res.status(500).json({ error: "Olaylar yüklenemedi" });
    }
  });

  // Check if user is admin
  app.get("/api/admin/check", isAuthenticated, async (req: any, res) => {
    const userId = getUserId(req);
    const isAdminUser = userId && ADMIN_USER_IDS.includes(userId);
    res.json({ isAdmin: isAdminUser });
  });

  // Track analytics event (public for logged in users)
  app.post("/api/analytics/track", isAuthenticated, async (req: any, res) => {
    try {
      const userId = getUserId(req);
      const { eventType, eventData } = req.body;

      if (!eventType) {
        return res.status(400).json({ error: "eventType gerekli" });
      }

      await storage.createAnalyticsEvent({
        userId,
        eventType,
        eventData: eventData || null,
      });

      res.json({ success: true });
    } catch (error) {
      console.error("Analytics track error:", error);
      res.status(500).json({ error: "Olay kaydedilemedi" });
    }
  });

  // ===== SCRAPER ROUTES =====
  
  // Variable to track active scraping job
  let activeScrapingJob: {
    status: 'idle' | 'running' | 'completed' | 'error';
    progress: ScrapeProgress[];
    startedAt: string | null;
    completedAt: string | null;
    error?: string;
  } = {
    status: 'idle',
    progress: [],
    startedAt: null,
    completedAt: null,
  };

  // Get scraped products info (no auth required for quick checks)
  app.get("/api/scraped-products/info", async (req, res) => {
    try {
      const info = await getScrapedProductsInfo();
      res.json({
        ...info,
        scrapeStatus: activeScrapingJob.status,
        scrapeProgress: activeScrapingJob.progress,
      });
    } catch (error) {
      console.error("Scraped products info error:", error);
      res.status(500).json({ error: "Bilgiler yüklenemedi" });
    }
  });

  // Get all scraped products
  app.get("/api/scraped-products", async (req, res) => {
    try {
      const products = await getScrapedProducts();
      const { market, category, search, limit } = req.query;
      
      let filtered = products;
      
      if (market && typeof market === 'string') {
        filtered = filtered.filter(p => p.market === market);
      }
      
      if (category && typeof category === 'string') {
        filtered = filtered.filter(p => p.category === category);
      }
      
      if (search && typeof search === 'string') {
        const searchLower = search.toLowerCase();
        filtered = filtered.filter(p => p.name.toLowerCase().includes(searchLower));
      }
      
      if (limit && typeof limit === 'string') {
        const limitNum = parseInt(limit);
        if (!isNaN(limitNum)) {
          filtered = filtered.slice(0, limitNum);
        }
      }
      
      res.json(filtered);
    } catch (error) {
      console.error("Scraped products error:", error);
      res.status(500).json({ error: "Ürünler yüklenemedi" });
    }
  });

  // Find cheapest product across markets
  app.get("/api/scraped-products/cheapest", async (req, res) => {
    try {
      const { name } = req.query;
      
      if (!name || typeof name !== 'string') {
        return res.status(400).json({ error: "Ürün adı gerekli" });
      }
      
      const products = await getScrapedProducts();
      const result = findCheapestProduct(name, products);
      
      res.json(result);
    } catch (error) {
      console.error("Find cheapest error:", error);
      res.status(500).json({ error: "Arama yapılamadı" });
    }
  });

  // Start scraping all markets (admin only)
  app.post("/api/scrape-all", isAuthenticated, isAdmin, async (req, res) => {
    try {
      if (activeScrapingJob.status === 'running') {
        return res.status(400).json({ 
          error: "Tarama zaten devam ediyor",
          progress: activeScrapingJob.progress,
        });
      }
      
      // Reset and start new job
      activeScrapingJob = {
        status: 'running',
        progress: [],
        startedAt: new Date().toISOString(),
        completedAt: null,
      };
      
      // Start scraping in background
      scrapeAllMarkets((progress) => {
        const existingIndex = activeScrapingJob.progress.findIndex(
          p => p.market === progress.market
        );
        if (existingIndex >= 0) {
          activeScrapingJob.progress[existingIndex] = progress;
        } else {
          activeScrapingJob.progress.push(progress);
        }
      }).then((result) => {
        activeScrapingJob.status = result.success ? 'completed' : 'error';
        activeScrapingJob.completedAt = new Date().toISOString();
        console.log(`Scraping completed: ${result.totalProducts} products`);
      }).catch((error) => {
        activeScrapingJob.status = 'error';
        activeScrapingJob.error = error.message;
        activeScrapingJob.completedAt = new Date().toISOString();
        console.error("Scraping error:", error);
      });
      
      res.json({ 
        message: "Tarama başlatıldı",
        status: activeScrapingJob.status,
      });
    } catch (error) {
      console.error("Scrape all error:", error);
      res.status(500).json({ error: "Tarama başlatılamadı" });
    }
  });

  // Scrape specific market (admin only)
  app.post("/api/scrape/:market", isAuthenticated, isAdmin, async (req, res) => {
    try {
      const { market } = req.params;
      
      const scrapers: Record<string, typeof scrapeA101> = {
        'a101': scrapeA101,
        'migros': scrapeMigros,
        'sok': scrapeSok,
        'carrefoursa': scrapeCarrefourSA,
      };
      
      const scraper = scrapers[market.toLowerCase()];
      if (!scraper) {
        return res.status(400).json({ error: "Geçersiz market adı" });
      }
      
      // Start scraping in background
      res.json({ message: `${market} taraması başlatıldı` });
      
      scraper((progress) => {
        console.log(`${market} progress:`, progress);
      }).then((result) => {
        console.log(`${market} completed:`, result.productCount, 'products');
      }).catch((error) => {
        console.error(`${market} error:`, error);
      });
      
    } catch (error) {
      console.error("Scrape market error:", error);
      res.status(500).json({ error: "Tarama başlatılamadı" });
    }
  });

  // Get scraping status
  app.get("/api/scrape-status", async (req, res) => {
    res.json(activeScrapingJob);
  });

  const httpServer = createServer(app);
  return httpServer;
}
