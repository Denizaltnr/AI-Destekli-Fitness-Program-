# TR Diyet & Fitness - Replit Project Guide

## Overview

TR Diyet & Fitness is a Turkish-language health and wellness platform that provides AI-powered personalized diet plans, workout tracking, and nutrition analysis. The application aims to help users achieve their fitness goals through a motivational, clean, and approachable user interface inspired by modern wellness platforms like MyFitnessPal and Noom.

The platform features a landing page showcasing the service's value proposition, along with authenticated user sections for tracking meals, workouts, AI-generated meal plans, shopping lists with market-specific TRY prices, and subscription-based features.

**Current Status:** Fully functional MVP with:
- User authentication via Replit Auth (Google, GitHub, email)
- AI-powered weekly meal plan generation using OpenAI
- Subscription payments via Stripe (Başlangıç ₺149/ay, Pro ₺299/ay)
- Diet preferences (vegan, keto, allergies, budget)
- Shopping list with TRY prices for Turkish markets (89+ products from BİM, A101, Migros, ŞOK, CarrefourSA)
- Meal and workout tracking with progress monitoring

**Recent Changes (November 2024):**
- Price matching system refactored for accuracy:
  - Removed all fallback/fabricated prices - only database prices are used
  - Added `priceAvailable` flag to distinguish items with verified prices
  - Items without database prices show `estimatedPriceTry: 0` and `priceAvailable: false`
  - Frontend displays amber warning for items without prices
  - CSV export includes "Fiyat Mevcut" (Price Available) column
- Ingredient alias system cleaned up:
  - Removed incorrect substitutions (e.g., "kekik"→"maydanoz", "levrek"→"somon")
  - Only true equivalents are mapped (e.g., "domates"→"domates", "sarimsak"→"sarımsak")
- Price matching uses word-boundary regex to prevent partial matches (e.g., "bal" no longer matches "baldo pirinç")

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System:**
- React 18+ with TypeScript for type safety and modern component patterns
- Vite as the development server and build tool for fast hot module replacement
- Wouter for lightweight client-side routing (alternative to React Router)

**UI Component System:**
- Shadcn/UI component library built on Radix UI primitives
- Tailwind CSS for utility-first styling with custom design tokens
- Component variants managed through class-variance-authority (CVA)
- Design system follows "New York" style configuration

**State Management:**
- TanStack Query (React Query) for server state management, caching, and data fetching
- React Hook Form for form state and validation
- Zod schemas for runtime type validation and form validation via @hookform/resolvers

**Routing Structure:**
- `/` - Landing page (unauthenticated) or Dashboard (authenticated)
- `/dashboard` - User dashboard showing progress overview and recent activity
- `/meals` - Meal tracking and nutrition logging interface
- `/workouts` - Exercise tracking and workout logging interface
- `/profile` - User profile with diet preferences, allergies, budget settings
- `/plan` - AI-generated weekly meal plans
- `/shopping` - Shopping list with market-specific TRY prices
- `/subscription` - Subscription tiers and Stripe checkout

**Layout Patterns:**
- Landing page uses full-width layout with sticky header and footer
- Authenticated pages use a sidebar navigation layout with collapsible drawer on mobile
- Responsive breakpoints follow Tailwind's default system (md: 768px)

### Backend Architecture

**Server Framework:**
- Express.js as the Node.js web server
- HTTP server created via Node's `http` module for potential WebSocket support
- Middleware: JSON body parsing, URL encoding, custom request logging

**API Design:**
- RESTful endpoints under `/api/*` namespace
- Authentication via Replit Auth OIDC (session-based with passport.js)
- Resource-based routing: `/api/meals`, `/api/workouts`, `/api/progress`, `/api/profile`, `/api/plan`, `/api/shopping`, `/api/daily-logs`
- Stripe webhook endpoint at `/api/stripe/webhook/:uuid` (raw body parsing before express.json)
- Auth endpoints: `/api/login`, `/api/callback`, `/api/logout`, `/api/auth/user`
- Admin endpoints: `/api/admin/stats`, `/api/admin/users`, `/api/admin/events` (protected by ADMIN_USER_IDS env var)

**Data Layer:**
- Drizzle ORM for type-safe database queries and schema management
- Schema-first approach with centralized schema definitions in `shared/schema.ts`
- In-memory storage implementation (`MemStorage`) for development/demo purposes
- Database abstraction through `IStorage` interface for easy provider swapping

**Schema Design:**
- `users` - User accounts from Replit Auth (id, email, firstName, lastName, profileImageUrl)
- `sessions` - Express session storage (connect-pg-simple)
- `userProfiles` - Diet preferences, goals, allergies, budget, Stripe customer/subscription IDs
- `meals` - Meal entries with macronutrient tracking (calories, protein, carbs, fats)
- `workouts` - Exercise sessions with duration and calories burned
- `userProgress` - Weight and body fat percentage tracking over time
- `dailyLogs` - Daily tracking for calories consumed/burned, exercise minutes, water intake
- `mealPlans` - AI-generated weekly meal plans
- `planItems` - Individual meal items within a plan
- `shoppingLists` - Generated shopping lists from meal plans
- `shoppingItems` - Individual items with prices in TRY
- `analyticsEvents` - User interaction tracking for analytics
- `stripe.*` - Stripe-managed schema (products, prices, customers, subscriptions)
- All tables use UUID primary keys via PostgreSQL's `gen_random_uuid()`

**Development Workflow:**
- Development mode serves Vite dev server via middleware for HMR
- Production mode serves pre-built static assets from `dist/public`
- Build process uses esbuild for server bundling and Vite for client bundling

### Code Organization

**Monorepo Structure:**
- `client/` - Frontend React application
- `server/` - Backend Express application
- `shared/` - Shared TypeScript types and Zod schemas
- `script/` - Build scripts for production deployment
- `migrations/` - Database migration files (generated by Drizzle Kit)

**Path Aliases:**
- `@/*` → `client/src/*` (frontend code)
- `@shared/*` → `shared/*` (shared schemas and types)
- `@assets/*` → `attached_assets/*` (images and static files)

**Type Safety Strategy:**
- Shared Zod schemas define runtime validation and infer TypeScript types
- Separate client and server schemas (e.g., `insertMealClientSchema` vs `insertMealSchema`)
- Drizzle generates TypeScript types from database schema definitions

### Turkish Language & Localization

The application is fully localized for Turkish users:
- All UI text, labels, and messages in Turkish
- Date formatting uses `date-fns` with Turkish locale (`tr`)
- Form validation error messages in Turkish
- SEO metadata and page titles in Turkish

## External Dependencies

### Database & ORM
- **Drizzle ORM** - Type-safe ORM with PostgreSQL dialect configured
- **@neondatabase/serverless** - PostgreSQL driver for Neon serverless database
- Configuration expects `DATABASE_URL` environment variable
- `drizzle-kit` for schema migrations (`npm run db:push`)

### UI Component Libraries
- **Radix UI** - Unstyled, accessible component primitives (20+ packages)
- **Shadcn/UI** - Pre-built components following the "New York" design system
- **Lucide React** - Icon library for UI elements
- **Embla Carousel** - Touch-friendly carousel component

### Form & Validation
- **React Hook Form** - Performant form state management
- **Zod** - Schema validation for forms and API payloads
- **@hookform/resolvers** - Zod integration for React Hook Form

### Styling & Theming
- **Tailwind CSS** - Utility-first CSS framework
- **PostCSS & Autoprefixer** - CSS processing
- Custom CSS variables in `:root` for theme tokens (colors, shadows, spacing)
- Dark mode support via `class` strategy

### Build & Development Tools
- **Vite** - Frontend build tool and dev server
- **esbuild** - Fast JavaScript bundler for server code
- **TypeScript** - Type checking (configured for ESNext modules)
- **tsx** - TypeScript execution for development

### Fonts
- **Google Fonts** - Inter, Poppins, DM Sans, Open Sans for typography
- Preconnected in HTML for performance

### Image Assets
Images referenced from `@assets/generated_images/` including:
- Hero section fitness imagery
- Meal prep and nutrition photos
- Fitness tracking app mockups
- User testimonial portraits

### Development Environment
- Replit-specific plugins for runtime error modal and dev banner
- Cartographer plugin for code navigation (Replit environment only)
- Custom Vite configuration for Replit hosting