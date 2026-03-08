import {
  users,
  userProfiles,
  mealPlans,
  planItems,
  shoppingLists,
  meals,
  workouts,
  userProgress,
  analyticsEvents,
  newsletterSubscribers,
  blogPosts,
  dailyLogs,
  type User,
  type UpsertUser,
  type UserProfile,
  type InsertUserProfile,
  type MealPlan,
  type InsertMealPlan,
  type PlanItem,
  type InsertPlanItem,
  type ShoppingList,
  type InsertShoppingList,
  type Meal,
  type InsertMeal,
  type Workout,
  type InsertWorkout,
  type UserProgress,
  type InsertUserProgress,
  type AnalyticsEvent,
  type InsertAnalyticsEvent,
  type NewsletterSubscriber,
  type InsertNewsletterSubscriber,
  type BlogPost,
  type InsertBlogPost,
  type DailyLog,
  type InsertDailyLog,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, asc, count, sql } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByGoogleId(googleId: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  createUser(user: UpsertUser): Promise<User>;

  // User profile operations
  getUserProfile(userId: string): Promise<UserProfile | undefined>;
  upsertUserProfile(profile: InsertUserProfile): Promise<UserProfile>;

  // Meal plan operations
  getMealPlans(userId: string): Promise<MealPlan[]>;
  getMealPlan(id: string): Promise<MealPlan | undefined>;
  getMealPlanByWeek(userId: string, weekStart: string): Promise<MealPlan | undefined>;
  createMealPlan(plan: InsertMealPlan): Promise<MealPlan>;
  updateMealPlan(id: string, plan: Partial<InsertMealPlan>): Promise<MealPlan | undefined>;
  deleteMealPlan(id: string): Promise<boolean>;

  // Plan item operations
  getPlanItems(planId: string): Promise<PlanItem[]>;
  getPlanItemsByDay(planId: string, day: string): Promise<PlanItem[]>;
  createPlanItem(item: InsertPlanItem): Promise<PlanItem>;
  updatePlanItem(id: string, item: Partial<InsertPlanItem>): Promise<PlanItem | undefined>;
  createPlanItems(items: InsertPlanItem[]): Promise<PlanItem[]>;

  // Shopping list operations
  getShoppingList(planId: string): Promise<ShoppingList | undefined>;
  upsertShoppingList(list: InsertShoppingList): Promise<ShoppingList>;

  // Meal operations
  getMeals(userId: string): Promise<Meal[]>;
  getMealsByDate(userId: string, date: string): Promise<Meal[]>;
  createMeal(meal: InsertMeal): Promise<Meal>;
  updateMeal(id: string, meal: Partial<InsertMeal>): Promise<Meal | undefined>;
  deleteMeal(id: string): Promise<boolean>;

  // Workout operations
  getWorkouts(userId: string): Promise<Workout[]>;
  getWorkoutsByDate(userId: string, date: string): Promise<Workout[]>;
  createWorkout(workout: InsertWorkout): Promise<Workout>;
  updateWorkout(id: string, workout: Partial<InsertWorkout>): Promise<Workout | undefined>;
  deleteWorkout(id: string): Promise<boolean>;

  // User progress operations
  getUserProgress(userId: string): Promise<UserProgress[]>;
  createUserProgress(progress: InsertUserProgress): Promise<UserProgress>;

  // Newsletter operations
  subscribeNewsletter(email: string): Promise<NewsletterSubscriber>;
  unsubscribeNewsletter(email: string): Promise<boolean>;
  getNewsletterSubscriber(email: string): Promise<NewsletterSubscriber | undefined>;

  // Blog operations
  getBlogPosts(publishedOnly?: boolean): Promise<BlogPost[]>;
  getBlogPost(slug: string): Promise<BlogPost | undefined>;
  createBlogPost(post: InsertBlogPost): Promise<BlogPost>;

  // Daily log operations
  getDailyLog(userId: string, date: string): Promise<DailyLog | undefined>;
  upsertDailyLog(log: InsertDailyLog): Promise<DailyLog>;
  getDailyLogs(userId: string, limit?: number): Promise<DailyLog[]>;

  // Analytics event operations
  createAnalyticsEvent(event: InsertAnalyticsEvent): Promise<AnalyticsEvent>;
  getAnalyticsEvents(limit?: number): Promise<AnalyticsEvent[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async getUserByGoogleId(googleId: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.googleId, googleId));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async createUser(userData: UpsertUser): Promise<User> {
    const [user] = await db.insert(users).values(userData).returning();
    return user;
  }

  // User profile operations
  async getUserProfile(userId: string): Promise<UserProfile | undefined> {
    const [profile] = await db.select().from(userProfiles).where(eq(userProfiles.userId, userId));
    return profile;
  }

  async upsertUserProfile(profileData: InsertUserProfile): Promise<UserProfile> {
    const [profile] = await db
      .insert(userProfiles)
      .values(profileData)
      .onConflictDoUpdate({
        target: userProfiles.userId,
        set: {
          ...profileData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return profile;
  }

  // Meal plan operations
  async getMealPlans(userId: string): Promise<MealPlan[]> {
    return await db.select().from(mealPlans)
      .where(eq(mealPlans.userId, userId))
      .orderBy(desc(mealPlans.weekStart));
  }

  async getMealPlan(id: string): Promise<MealPlan | undefined> {
    const [plan] = await db.select().from(mealPlans).where(eq(mealPlans.id, id));
    return plan;
  }

  async getMealPlanByWeek(userId: string, weekStart: string): Promise<MealPlan | undefined> {
    const [plan] = await db.select().from(mealPlans)
      .where(and(eq(mealPlans.userId, userId), eq(mealPlans.weekStart, weekStart)));
    return plan;
  }

  async createMealPlan(planData: InsertMealPlan): Promise<MealPlan> {
    const [plan] = await db.insert(mealPlans).values(planData).returning();
    return plan;
  }

  async updateMealPlan(id: string, planData: Partial<InsertMealPlan>): Promise<MealPlan | undefined> {
    const [plan] = await db.update(mealPlans)
      .set(planData)
      .where(eq(mealPlans.id, id))
      .returning();
    return plan;
  }

  async deleteMealPlan(id: string): Promise<boolean> {
    // First delete related items (plan items and shopping list)
    await db.delete(planItems).where(eq(planItems.planId, id));
    await db.delete(shoppingLists).where(eq(shoppingLists.planId, id));
    // Then delete the plan
    const result = await db.delete(mealPlans).where(eq(mealPlans.id, id)).returning();
    return result.length > 0;
  }

  // Plan item operations
  async getPlanItems(planId: string): Promise<PlanItem[]> {
    return await db.select().from(planItems)
      .where(eq(planItems.planId, planId))
      .orderBy(asc(planItems.day), asc(planItems.mealType));
  }

  async getPlanItemsByDay(planId: string, day: string): Promise<PlanItem[]> {
    return await db.select().from(planItems)
      .where(and(eq(planItems.planId, planId), eq(planItems.day, day)))
      .orderBy(asc(planItems.mealType));
  }

  async createPlanItem(itemData: InsertPlanItem): Promise<PlanItem> {
    const [item] = await db.insert(planItems).values(itemData).returning();
    return item;
  }

  async updatePlanItem(id: string, itemData: Partial<InsertPlanItem>): Promise<PlanItem | undefined> {
    const [item] = await db.update(planItems)
      .set(itemData)
      .where(eq(planItems.id, id))
      .returning();
    return item;
  }

  async createPlanItems(items: InsertPlanItem[]): Promise<PlanItem[]> {
    if (items.length === 0) return [];
    return await db.insert(planItems).values(items).returning();
  }

  // Shopping list operations
  async getShoppingList(planId: string): Promise<ShoppingList | undefined> {
    const [list] = await db.select().from(shoppingLists)
      .where(eq(shoppingLists.planId, planId));
    return list;
  }

  async upsertShoppingList(listData: InsertShoppingList): Promise<ShoppingList> {
    // Check if a shopping list already exists for this plan
    const existing = await db
      .select()
      .from(shoppingLists)
      .where(eq(shoppingLists.planId, listData.planId))
      .limit(1);
    
    if (existing.length > 0) {
      // Update existing shopping list
      const [updated] = await db
        .update(shoppingLists)
        .set({
          items: listData.items,
          totalEstimatedPrice: listData.totalEstimatedPrice,
        })
        .where(eq(shoppingLists.planId, listData.planId))
        .returning();
      return updated;
    } else {
      // Insert new shopping list
      const [list] = await db
        .insert(shoppingLists)
        .values(listData)
        .returning();
      return list;
    }
  }

  // Meal operations
  async getMeals(userId: string): Promise<Meal[]> {
    return await db.select().from(meals)
      .where(eq(meals.userId, userId))
      .orderBy(desc(meals.date));
  }

  async getMealsByDate(userId: string, date: string): Promise<Meal[]> {
    return await db.select().from(meals)
      .where(and(eq(meals.userId, userId), eq(meals.date, date)))
      .orderBy(asc(meals.mealType));
  }

  async createMeal(mealData: InsertMeal): Promise<Meal> {
    const [meal] = await db.insert(meals).values(mealData).returning();
    return meal;
  }

  async updateMeal(id: string, mealData: Partial<InsertMeal>): Promise<Meal | undefined> {
    const [meal] = await db.update(meals)
      .set(mealData)
      .where(eq(meals.id, id))
      .returning();
    return meal;
  }

  async deleteMeal(id: string): Promise<boolean> {
    const result = await db.delete(meals).where(eq(meals.id, id));
    return result.rowCount !== null && result.rowCount > 0;
  }

  // Workout operations
  async getWorkouts(userId: string): Promise<Workout[]> {
    return await db.select().from(workouts)
      .where(eq(workouts.userId, userId))
      .orderBy(desc(workouts.date));
  }

  async getWorkoutsByDate(userId: string, date: string): Promise<Workout[]> {
    return await db.select().from(workouts)
      .where(and(eq(workouts.userId, userId), eq(workouts.date, date)))
      .orderBy(asc(workouts.name));
  }

  async createWorkout(workoutData: InsertWorkout): Promise<Workout> {
    const [workout] = await db.insert(workouts).values(workoutData).returning();
    return workout;
  }

  async updateWorkout(id: string, workoutData: Partial<InsertWorkout>): Promise<Workout | undefined> {
    const [workout] = await db.update(workouts)
      .set(workoutData)
      .where(eq(workouts.id, id))
      .returning();
    return workout;
  }

  async deleteWorkout(id: string): Promise<boolean> {
    const result = await db.delete(workouts).where(eq(workouts.id, id));
    return result.rowCount !== null && result.rowCount > 0;
  }

  // User progress operations
  async getUserProgress(userId: string): Promise<UserProgress[]> {
    return await db.select().from(userProgress)
      .where(eq(userProgress.userId, userId))
      .orderBy(asc(userProgress.date));
  }

  async createUserProgress(progressData: InsertUserProgress): Promise<UserProgress> {
    const [progress] = await db.insert(userProgress).values(progressData).returning();
    return progress;
  }

  // Newsletter operations
  async subscribeNewsletter(email: string): Promise<NewsletterSubscriber> {
    const existing = await this.getNewsletterSubscriber(email);
    if (existing) {
      const [updated] = await db.update(newsletterSubscribers)
        .set({ isActive: true, unsubscribedAt: null })
        .where(eq(newsletterSubscribers.email, email))
        .returning();
      return updated;
    }
    const [subscriber] = await db.insert(newsletterSubscribers)
      .values({ email, isActive: true })
      .returning();
    return subscriber;
  }

  async unsubscribeNewsletter(email: string): Promise<boolean> {
    const result = await db.update(newsletterSubscribers)
      .set({ isActive: false, unsubscribedAt: new Date() })
      .where(eq(newsletterSubscribers.email, email));
    return result.rowCount !== null && result.rowCount > 0;
  }

  async getNewsletterSubscriber(email: string): Promise<NewsletterSubscriber | undefined> {
    const [subscriber] = await db.select().from(newsletterSubscribers)
      .where(eq(newsletterSubscribers.email, email));
    return subscriber;
  }

  // Blog operations
  async getBlogPosts(publishedOnly = true): Promise<BlogPost[]> {
    if (publishedOnly) {
      return await db.select().from(blogPosts)
        .where(eq(blogPosts.published, true))
        .orderBy(desc(blogPosts.publishedAt));
    }
    return await db.select().from(blogPosts)
      .orderBy(desc(blogPosts.createdAt));
  }

  async getBlogPost(slug: string): Promise<BlogPost | undefined> {
    const [post] = await db.select().from(blogPosts)
      .where(eq(blogPosts.slug, slug));
    return post;
  }

  async createBlogPost(postData: InsertBlogPost): Promise<BlogPost> {
    const [post] = await db.insert(blogPosts).values(postData).returning();
    return post;
  }

  // Analytics operations
  async createAnalyticsEvent(eventData: InsertAnalyticsEvent): Promise<AnalyticsEvent> {
    const [event] = await db.insert(analyticsEvents).values(eventData).returning();
    return event;
  }

  async getAnalyticsEvents(limit = 100): Promise<AnalyticsEvent[]> {
    return await db.select().from(analyticsEvents)
      .orderBy(desc(analyticsEvents.createdAt))
      .limit(limit);
  }

  // Admin operations
  async getAllUsers(): Promise<(User & { profile?: UserProfile })[]> {
    const usersWithProfiles = await db
      .select()
      .from(users)
      .leftJoin(userProfiles, eq(users.id, userProfiles.userId))
      .orderBy(desc(users.createdAt));

    return usersWithProfiles.map(row => ({
      ...row.users,
      profile: row.user_profiles || undefined,
    }));
  }

  async getUserCount(): Promise<number> {
    const [result] = await db.select({ count: count() }).from(users);
    return result?.count || 0;
  }

  async getSubscriptionStats(): Promise<{ tier: string; count: number }[]> {
    const result = await db
      .select({
        tier: userProfiles.subscriptionTier,
        count: count(),
      })
      .from(userProfiles)
      .groupBy(userProfiles.subscriptionTier);
    
    return result.map(r => ({
      tier: r.tier || 'free',
      count: r.count,
    }));
  }

  async getPlanStats(): Promise<{ totalPlans: number; totalItems: number; completedItems: number }> {
    const [plansResult] = await db.select({ count: count() }).from(mealPlans);
    const [itemsResult] = await db.select({ count: count() }).from(planItems);
    const [completedResult] = await db
      .select({ count: count() })
      .from(planItems)
      .where(eq(planItems.completed, true));

    return {
      totalPlans: plansResult?.count || 0,
      totalItems: itemsResult?.count || 0,
      completedItems: completedResult?.count || 0,
    };
  }

  async getEventStats(days = 30): Promise<{ eventType: string; count: number }[]> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    const result = await db
      .select({
        eventType: analyticsEvents.eventType,
        count: count(),
      })
      .from(analyticsEvents)
      .where(sql`${analyticsEvents.createdAt} >= ${cutoffDate}`)
      .groupBy(analyticsEvents.eventType);

    return result.map(r => ({
      eventType: r.eventType,
      count: r.count,
    }));
  }

  async getDailyStats(days = 14): Promise<{ date: string; plans: number; completions: number; users: number }[]> {
    const result = [];
    const now = new Date();

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];

      const [plansCount] = await db
        .select({ count: count() })
        .from(mealPlans)
        .where(sql`DATE(${mealPlans.createdAt}) = ${dateStr}`);

      const [completionsCount] = await db
        .select({ count: count() })
        .from(planItems)
        .where(sql`DATE(${planItems.completedAt}) = ${dateStr}`);

      const [usersCount] = await db
        .select({ count: count() })
        .from(users)
        .where(sql`DATE(${users.createdAt}) = ${dateStr}`);

      result.push({
        date: dateStr,
        plans: plansCount?.count || 0,
        completions: completionsCount?.count || 0,
        users: usersCount?.count || 0,
      });
    }

    return result;
  }

  async getNewsletterSubscriberCount(): Promise<number> {
    const [result] = await db.select({ count: count() })
      .from(newsletterSubscribers)
      .where(eq(newsletterSubscribers.isActive, true));
    return result?.count || 0;
  }

  // Daily log operations
  async getDailyLog(userId: string, date: string): Promise<DailyLog | undefined> {
    const [log] = await db.select().from(dailyLogs)
      .where(and(eq(dailyLogs.userId, userId), eq(dailyLogs.date, date)));
    return log;
  }

  async upsertDailyLog(logData: InsertDailyLog): Promise<DailyLog> {
    const existing = await this.getDailyLog(logData.userId, logData.date);
    
    if (existing) {
      const [log] = await db.update(dailyLogs)
        .set({ ...logData, updatedAt: new Date() })
        .where(eq(dailyLogs.id, existing.id))
        .returning();
      return log;
    }

    const [log] = await db.insert(dailyLogs).values(logData).returning();
    return log;
  }

  async getDailyLogs(userId: string, limit = 30): Promise<DailyLog[]> {
    return await db.select().from(dailyLogs)
      .where(eq(dailyLogs.userId, userId))
      .orderBy(desc(dailyLogs.date))
      .limit(limit);
  }
}

export const storage = new DatabaseStorage();
