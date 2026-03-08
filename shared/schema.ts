import { sql, relations } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, real, date, boolean, jsonb, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User table with custom auth support
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  passwordHash: varchar("password_hash"),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  authProvider: varchar("auth_provider", { length: 20 }).default("local"),
  googleId: varchar("google_id").unique(),
  emailVerified: boolean("email_verified").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Newsletter subscribers
export const newsletterSubscribers = pgTable("newsletter_subscribers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique().notNull(),
  subscribedAt: timestamp("subscribed_at").defaultNow(),
  unsubscribedAt: timestamp("unsubscribed_at"),
  isActive: boolean("is_active").default(true),
});

// Blog posts
export const blogPosts = pgTable("blog_posts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  slug: varchar("slug").unique().notNull(),
  title: varchar("title").notNull(),
  excerpt: text("excerpt"),
  content: text("content").notNull(),
  coverImage: varchar("cover_image"),
  author: varchar("author").default("TR Diyet & Fitness"),
  category: varchar("category", { length: 50 }),
  tags: text("tags").array(),
  published: boolean("published").default(false),
  publishedAt: timestamp("published_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// User profiles with diet preferences and settings
export const userProfiles = pgTable("user_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id).unique(),
  weight: real("weight"),
  height: real("height"),
  age: integer("age"),
  gender: varchar("gender", { length: 20 }),
  goal: varchar("goal", { length: 50 }),
  fitnessGoal: varchar("fitness_goal", { length: 50 }),
  dietType: varchar("diet_type", { length: 50 }),
  dietPreferences: text("diet_preferences").array(),
  activityLevel: varchar("activity_level", { length: 30 }),
  targetWeight: real("target_weight"),
  dailyCalorieTarget: integer("daily_calorie_target"),
  weeklyWorkoutTarget: integer("weekly_workout_target").default(3),
  allergies: text("allergies").array(),
  dislikedFoods: text("disliked_foods").array(),
  budgetTry: integer("budget_try"),
  budgetPreference: varchar("budget_preference", { length: 20 }),
  preferredMarkets: text("preferred_markets").array(),
  preferredCuisines: text("preferred_cuisines").array(),
  mealFrequency: integer("meal_frequency").default(3),
  subscriptionTier: varchar("subscription_tier", { length: 20 }).default("free"),
  subscriptionExpiresAt: timestamp("subscription_expires_at"),
  stripeCustomerId: varchar("stripe_customer_id", { length: 100 }),
  stripeSubscriptionId: varchar("stripe_subscription_id", { length: 100 }),
  notificationsEmail: boolean("notifications_email").default(true),
  notificationsPush: boolean("notifications_push").default(true),
  onboardingCompleted: boolean("onboarding_completed").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// AI-generated weekly meal plans
export const mealPlans = pgTable("meal_plans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  weekStart: date("week_start").notNull(),
  budgetTry: integer("budget_try"),
  preferredMarkets: text("preferred_markets").array(),
  totalCalories: integer("total_calories"),
  status: varchar("status", { length: 20 }).default("active"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Individual meals in a plan
export const planItems = pgTable("plan_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  planId: varchar("plan_id").notNull().references(() => mealPlans.id),
  day: date("day").notNull(),
  mealType: varchar("meal_type", { length: 30 }).notNull(),
  name: text("name").notNull(),
  description: text("description"),
  calories: integer("calories").notNull(),
  protein: real("protein").notNull(),
  carbs: real("carbs").notNull(),
  fats: real("fats").notNull(),
  prepTimeMinutes: integer("prep_time_minutes"),
  ingredients: jsonb("ingredients"),
  instructions: text("instructions"),
  completed: boolean("completed").default(false),
  completedAt: timestamp("completed_at"),
});

// Shopping list items
export const shoppingLists = pgTable("shopping_lists", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  planId: varchar("plan_id").notNull().references(() => mealPlans.id),
  items: jsonb("items"),
  totalEstimatedPrice: integer("total_estimated_price"),
  createdAt: timestamp("created_at").defaultNow(),
});

// User meals (manual tracking)
export const meals = pgTable("meals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  planItemId: varchar("plan_item_id"),
  name: text("name").notNull(),
  mealType: text("meal_type").notNull(),
  date: date("date").notNull(),
  calories: integer("calories").notNull(),
  protein: real("protein").notNull(),
  carbs: real("carbs").notNull(),
  fats: real("fats").notNull(),
  notes: text("notes"),
  completed: boolean("completed").default(false),
  completedAt: timestamp("completed_at"),
  prepTimerSeconds: integer("prep_timer_seconds"),
  createdAt: timestamp("created_at").defaultNow(),
});

// User workouts
export const workouts = pgTable("workouts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  name: text("name").notNull(),
  type: text("type").notNull(),
  date: date("date").notNull(),
  duration: integer("duration").notNull(),
  caloriesBurned: integer("calories_burned"),
  exercises: text("exercises"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

// User progress tracking
export const userProgress = pgTable("user_progress", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  date: date("date").notNull(),
  weight: real("weight"),
  bodyFat: real("body_fat"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ one, many }) => ({
  profile: one(userProfiles, {
    fields: [users.id],
    references: [userProfiles.userId],
  }),
  mealPlans: many(mealPlans),
  meals: many(meals),
  workouts: many(workouts),
  progress: many(userProgress),
}));

export const userProfilesRelations = relations(userProfiles, ({ one }) => ({
  user: one(users, {
    fields: [userProfiles.userId],
    references: [users.id],
  }),
}));

export const mealPlansRelations = relations(mealPlans, ({ one, many }) => ({
  user: one(users, {
    fields: [mealPlans.userId],
    references: [users.id],
  }),
  items: many(planItems),
  shoppingList: one(shoppingLists),
}));

export const planItemsRelations = relations(planItems, ({ one }) => ({
  plan: one(mealPlans, {
    fields: [planItems.planId],
    references: [mealPlans.id],
  }),
}));

export const shoppingListsRelations = relations(shoppingLists, ({ one }) => ({
  plan: one(mealPlans, {
    fields: [shoppingLists.planId],
    references: [mealPlans.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertUserProfileSchema = createInsertSchema(userProfiles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertMealPlanSchema = createInsertSchema(mealPlans).omit({
  id: true,
  createdAt: true,
});

export const insertPlanItemSchema = createInsertSchema(planItems).omit({
  id: true,
});

export const insertShoppingListSchema = createInsertSchema(shoppingLists).omit({
  id: true,
  createdAt: true,
});

export const insertMealSchema = createInsertSchema(meals).omit({
  id: true,
  createdAt: true,
});

export const insertWorkoutSchema = createInsertSchema(workouts).omit({
  id: true,
  createdAt: true,
});

export const insertUserProgressSchema = createInsertSchema(userProgress).omit({
  id: true,
  createdAt: true,
});

export const insertNewsletterSubscriberSchema = createInsertSchema(newsletterSubscribers).omit({
  id: true,
  subscribedAt: true,
  unsubscribedAt: true,
});

export const insertBlogPostSchema = createInsertSchema(blogPosts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Client-side schemas (without userId)
export const insertUserProfileClientSchema = insertUserProfileSchema.omit({ userId: true });
export const insertMealClientSchema = insertMealSchema.omit({ userId: true });
export const insertWorkoutClientSchema = insertWorkoutSchema.omit({ userId: true });
export const insertUserProgressClientSchema = insertUserProgressSchema.omit({ userId: true });

// Password validation schema
export const passwordSchema = z.string()
  .min(8, "Şifre en az 8 karakter olmalıdır")
  .regex(/[A-Z]/, "Şifre en az bir büyük harf içermelidir")
  .regex(/[0-9]/, "Şifre en az bir rakam içermelidir");

// Registration schema
export const registerSchema = z.object({
  email: z.string().email("Geçerli bir e-posta adresi girin"),
  password: passwordSchema,
  confirmPassword: z.string(),
  firstName: z.string().min(2, "Ad en az 2 karakter olmalıdır"),
  lastName: z.string().min(2, "Soyad en az 2 karakter olmalıdır"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Şifreler eşleşmiyor",
  path: ["confirmPassword"],
});

// Login schema
export const loginSchema = z.object({
  email: z.string().email("Geçerli bir e-posta adresi girin"),
  password: z.string().min(1, "Şifre gereklidir"),
});

// Upsert schema for auth
export type UpsertUser = typeof users.$inferInsert;

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type UserProfile = typeof userProfiles.$inferSelect;
export type InsertUserProfile = z.infer<typeof insertUserProfileSchema>;
export type InsertUserProfileClient = z.infer<typeof insertUserProfileClientSchema>;
export type MealPlan = typeof mealPlans.$inferSelect;
export type InsertMealPlan = z.infer<typeof insertMealPlanSchema>;
export type PlanItem = typeof planItems.$inferSelect;
export type InsertPlanItem = z.infer<typeof insertPlanItemSchema>;
export type ShoppingList = typeof shoppingLists.$inferSelect;
export type InsertShoppingList = z.infer<typeof insertShoppingListSchema>;
export type Meal = typeof meals.$inferSelect;
export type InsertMeal = z.infer<typeof insertMealSchema>;
export type InsertMealClient = z.infer<typeof insertMealClientSchema>;
export type Workout = typeof workouts.$inferSelect;
export type InsertWorkout = z.infer<typeof insertWorkoutSchema>;
export type InsertWorkoutClient = z.infer<typeof insertWorkoutClientSchema>;
export type UserProgress = typeof userProgress.$inferSelect;
export type InsertUserProgress = z.infer<typeof insertUserProgressSchema>;
export type InsertUserProgressClient = z.infer<typeof insertUserProgressClientSchema>;
export type NewsletterSubscriber = typeof newsletterSubscribers.$inferSelect;
export type InsertNewsletterSubscriber = z.infer<typeof insertNewsletterSubscriberSchema>;
export type BlogPost = typeof blogPosts.$inferSelect;
export type InsertBlogPost = z.infer<typeof insertBlogPostSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

// Daily logs for tracking calories, exercise, water
export const dailyLogs = pgTable("daily_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  date: date("date").notNull(),
  caloriesConsumed: integer("calories_consumed"),
  exerciseMinutes: integer("exercise_minutes"),
  waterGlasses: integer("water_glasses"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Analytics events table
export const analyticsEvents = pgTable("analytics_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  eventType: varchar("event_type", { length: 50 }).notNull(),
  eventData: jsonb("event_data"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertAnalyticsEventSchema = createInsertSchema(analyticsEvents).omit({
  id: true,
  createdAt: true,
});

export type AnalyticsEvent = typeof analyticsEvents.$inferSelect;
export type InsertAnalyticsEvent = z.infer<typeof insertAnalyticsEventSchema>;

// Daily logs schema
export const insertDailyLogSchema = createInsertSchema(dailyLogs).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertDailyLogClientSchema = insertDailyLogSchema.omit({ userId: true });

export type DailyLog = typeof dailyLogs.$inferSelect;
export type InsertDailyLog = z.infer<typeof insertDailyLogSchema>;
export type InsertDailyLogClient = z.infer<typeof insertDailyLogClientSchema>;

// Market products with real prices from Turkish markets
export const marketProducts = pgTable("market_products", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  normalizedName: varchar("normalized_name", { length: 100 }).notNull(),
  category: varchar("category", { length: 50 }).notNull(),
  unit: varchar("unit", { length: 20 }).notNull(),
  defaultQuantity: real("default_quantity").default(1),
  bimPrice: real("bim_price"),
  a101Price: real("a101_price"),
  migrosPrice: real("migros_price"),
  sokPrice: real("sok_price"),
  carrefoursaPrice: real("carrefoursa_price"),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertMarketProductSchema = createInsertSchema(marketProducts).omit({
  id: true,
  updatedAt: true,
});

export type MarketProduct = typeof marketProducts.$inferSelect;
export type InsertMarketProduct = z.infer<typeof insertMarketProductSchema>;

// Ingredient type for shopping list
export type ShoppingIngredient = {
  name: string;
  quantity: number;
  unit: string;
  market: string;
  estimatedPriceTry: number;
  category?: string;
  priceAvailable?: boolean;
  bimPrice?: number;
  a101Price?: number;
  migrosPrice?: number;
  sokPrice?: number;
  carrefoursaPrice?: number;
};

// Plan item ingredient type
export type PlanIngredient = {
  name: string;
  quantity: number;
  unit: string;
};
