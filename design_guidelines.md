# TR Diyet & Fitness - Design Guidelines

## Design Approach
**Reference-Based Hybrid:** Drawing from MyFitnessPal's dashboard clarity + Headspace's warm minimalism + Notion's crafted interface precision. Prioritizes human-crafted feel over generic templates—asymmetric spacing, handpicked proportions, warm professionalism.

## Typography System
**Font Family:** Inter (Google Fonts)
- **Display/Hero:** 700 weight, text-5xl md:text-6xl lg:text-7xl
- **Section Headers:** 600 weight, text-3xl md:text-4xl
- **Card Titles:** 600 weight, text-xl md:text-2xl
- **Body Copy:** 400-500 weight, text-base md:text-lg
- **Supporting Text:** 400 weight, text-sm
- **Line Heights:** leading-tight (headings), leading-relaxed (body), leading-normal (cards)

## Layout & Spacing System
**Handcrafted Spacing Units:** Tailwind 3, 5, 6, 10, 14, 18, 22 (asymmetric rhythm)
**Container Widths:** max-w-7xl (full sections), max-w-5xl (content), max-w-2xl (forms)
**Section Padding:** py-14 md:py-22 (major), py-10 md:py-14 (minor)
**Card Padding:** p-6 md:p-10 (large cards), p-5 md:p-6 (standard)
**Border Radius:** rounded-xl (12px cards), rounded-lg (8px inputs/buttons), rounded-2xl (14px hero cards)

## Landing Page Structure

### Header (Sticky, backdrop-blur-lg)
- Logo left (h-8)
- Navigation center: Ana Sayfa, Programlar, Hakkımızda, İletişim (gap-10)
- CTA right: "Ücretsiz Başla" (px-6 py-2.5, rounded-lg)
- Mobile: Hamburger → slide-in drawer with stacked nav (py-5 each item)

### Hero Section
- **Layout:** Full-width image background (min-h-[650px] md:min-h-[750px])
- **Content:** Left-aligned (max-w-2xl, pl-6 md:pl-14)
  - Headline: text-5xl md:text-6xl font-bold mb-6
  - Subheadline: text-xl md:text-2xl mb-10 (max-w-xl)
  - Dual CTA: Primary button (backdrop-blur-md bg-white/10 border border-white/20, px-8 py-4 rounded-lg) + ghost link
  - Trust badge: "12,500+ Aktif Kullanıcı" (text-sm, mt-6)

### Features Grid (3-Column)
- **Layout:** grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-10
- **Cards:** rounded-xl p-6 md:p-10, shadow-sm hover:shadow-lg transition
  - Icon: Heroicons (w-14 h-14, mb-5)
  - Title: text-2xl font-semibold mb-3
  - Description: text-base leading-relaxed

### Benefits Section (Alternating 2-Column)
- **Row 1:** Image right (rounded-2xl, aspect-[4/3]), text left (pr-14)
- **Row 2:** Text right (pl-14), image left
- **Gap:** gap-14 between columns, mb-18 between rows
- **Text:** Headline (text-3xl mb-5) + paragraph (mb-6) + 3 bullet points with checkmark icons

### Testimonials (2-Column Grid)
- **Layout:** grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-10
- **Cards:** rounded-xl p-6, shadow-md
  - User avatar: rounded-full w-14 h-14 mb-5
  - Quote: text-lg leading-relaxed mb-5
  - Name + achievement: text-sm (name semibold, achievement regular)

### Final CTA Section
- **Layout:** Centered, py-22 md:py-28, max-w-3xl mx-auto
- **Content:** Headline (text-4xl md:text-5xl mb-6) + supporting text (text-lg mb-10) + large button (px-10 py-5)
- **Fine print:** "7 gün ücretsiz • Kredi kartı gerekmez" (text-sm, mt-5)

### Footer (4-Column Grid)
- **Columns:** Company info + Quick Links + Resources + Newsletter
- **Newsletter:** Input + inline button (rounded-full combined input-group)
- **Bottom:** Social icons (Heroicons, w-6 h-6, gap-5) + copyright (text-sm)

## Dashboard Page

### Layout
- **Sidebar:** Fixed left (w-64), logo top, nav items (py-3 px-5, rounded-lg), bottom profile card
- **Main Content:** ml-64, p-6 md:p-10

### Widgets Grid
- **Top Row:** 4-column stats (grid-cols-2 lg:grid-cols-4, gap-5)
  - Metric cards: p-5, rounded-xl, shadow-sm
  - Number: text-3xl font-bold
  - Label: text-sm, mt-2
- **Main Grid:** grid grid-cols-1 lg:grid-cols-3 gap-6
  - Weekly chart: col-span-2, p-6, rounded-xl
  - Quick actions: col-span-1, stacked cards (gap-5)
  - Meal plan: col-span-3, table layout

## Profile Page

### Header Card
- **Layout:** rounded-2xl p-10, mb-6
- **Avatar:** w-24 h-24 rounded-full, float-left mr-6
- **Info:** Name (text-2xl font-semibold), stats row (grid-cols-3, gap-6, text-center)

### Tabs + Content
- **Tabs:** Horizontal scroll on mobile, border-b-2 active state
- **Sections:** Personal Info (2-column form), Goals (cards grid), Progress (timeline)

## AI Plan Creation (Multi-Step Form)

### Progress Indicator
- **Layout:** Steps horizontal (hidden on mobile), numbered circles connected by lines
- **Mobile:** Current step large, others minimized

### Form Sections
- **Cards:** Each step in rounded-xl p-6 md:p-10 card
- **Inputs:** Full-width, rounded-lg, py-3 px-5, mb-5
- **Radio/Checkbox:** Custom styled with checkmark icons
- **Navigation:** Previous (ghost) + Next (primary) buttons, gap-5

## Plan History + Weekly Performance

### List View
- **Cards:** Stacked (gap-5), rounded-xl p-6, clickable hover:shadow-lg
- **Content:** Title (text-xl font-semibold), date (text-sm), status badge (rounded-full px-3 py-1)

### Weekly Performance
- **Chart Section:** Large card (p-10, rounded-2xl), interactive line/bar chart placeholder
- **Metrics Grid:** 3-column below chart, mini stat cards

## Login/Register Pages

### Layout
- **Split:** Left form (w-full md:w-1/2), right image/illustration (hidden md:block)
- **Form Container:** max-w-md mx-auto py-14 px-6
- **Fields:** Stacked (mb-5), labels (text-sm mb-2), inputs (rounded-lg py-3 px-5)
- **Button:** Full-width, py-4, rounded-lg, mb-5
- **Footer Links:** Text-center, text-sm (register/login toggle, forgot password)

## Component Library

### Buttons
- **Primary:** px-6 py-3, rounded-lg, font-semibold, shadow-sm
- **Secondary:** border-2, px-6 py-3, rounded-lg
- **Sizes:** sm (px-4 py-2 text-sm), lg (px-10 py-5 text-lg)

### Cards
- **Standard:** rounded-xl p-6, shadow-sm hover:shadow-md transition-shadow
- **Stat Cards:** p-5, rounded-xl, shadow-sm
- **Feature Cards:** p-6 md:p-10, rounded-xl, text-center

### Form Elements
- **Inputs:** rounded-lg border-2 px-5 py-3, focus:ring-2
- **Select:** Same as input with chevron icon
- **Checkbox/Radio:** Custom w-5 h-5 with checkmark overlay

### Icons
**Library:** Heroicons (outline for nav, solid for accents)
**Common:** ChartBarIcon, UserCircleIcon, ClipboardDocumentListIcon, CalendarIcon, CheckCircleIcon

## Images

### Landing Page
1. **Hero:** Full-width lifestyle photo—person preparing healthy meal or doing yoga outdoors (warm, natural lighting)
2. **Benefits Section:** 2 images—meal tracking on phone, workout progress chart
3. **Testimonials:** 4 diverse user headshots (professional, friendly)

### Dashboard
- Mini avatar images in activity feed
- Food/meal thumbnail images in plan cards

### Login/Register
- Right-side illustration or photo of healthy lifestyle scene

**Source:** Unsplash (fitness, health, nutrition, wellness categories)

## Responsive Strategy
- **Grid Collapse:** Multi-column → single-column below md:
- **Sidebar:** Slide-out drawer on mobile (toggle icon top-right)
- **Typography:** Reduce heading sizes 1 level on mobile
- **Spacing:** Reduce py-22 → py-14, px-14 → px-6 on mobile
- **Cards:** Reduce p-10 → p-6 on mobile

## Animations
**Minimal hover states only:** shadow transitions (duration-300), NO scroll animations or complex effects