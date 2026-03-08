import OpenAI from "openai";
import { db } from "../db";
import { marketProducts } from "@shared/schema";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

// Cache for market prices from database
let cachedMarketPrices: Map<string, {
  bimPrice: number | null;
  a101Price: number | null;
  migrosPrice: number | null;
  sokPrice: number | null;
  carrefoursaPrice: number | null;
  category: string;
  unit: string;
}> | null = null;

// Normalize Turkish characters for matching
function normalizeTurkish(str: string): string {
  return str.toLowerCase()
    .replace(/ı/g, 'i')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/İ/g, 'i')
    .replace(/Ğ/g, 'g')
    .replace(/Ü/g, 'u')
    .replace(/Ş/g, 's')
    .replace(/Ö/g, 'o')
    .replace(/Ç/g, 'c')
    .trim();
}

// Exact ingredient aliases - only direct equivalents, no substitutions
const ingredientAliases: Record<string, string> = {
  // Eggs
  'yumurta': 'yumurta',
  'yumurtalar': 'yumurta',
  // Dairy
  'sut': 'süt',
  'süt': 'süt',
  'tam yagli sut': 'süt',
  'tam yağlı süt': 'süt',
  'yarim yagli sut': 'süt',
  'yarım yağlı süt': 'süt',
  'yogurt': 'yoğurt',
  'yoğurt': 'yoğurt',
  'yogurtlar': 'yoğurt',
  'light yogurt': 'yoğurt',
  'light yoğurt': 'yoğurt',
  'sade yogurt': 'yoğurt',
  'sade yoğurt': 'yoğurt',
  'peynir': 'beyaz_peynir',
  'beyaz peynir': 'beyaz_peynir',
  'kasar': 'kaşar_peyniri',
  'kaşar': 'kaşar_peyniri',
  'kasar peyniri': 'kaşar_peyniri',
  'kaşar peyniri': 'kaşar_peyniri',
  // Poultry
  'tavuk': 'tavuk_göğsü',
  'tavuk gogsu': 'tavuk_göğsü',
  'tavuk göğsü': 'tavuk_göğsü',
  'tavuk but': 'tavuk_but',
  'pilic': 'tavuk_göğsü',
  'piliç': 'tavuk_göğsü',
  // Red meat
  'kiyma': 'dana_kıyma',
  'kıyma': 'dana_kıyma',
  'dana kiyma': 'dana_kıyma',
  'dana kıyma': 'dana_kıyma',
  'kusbasi': 'dana_kuşbaşı',
  'kuşbaşı': 'dana_kuşbaşı',
  'dana kusbasi': 'dana_kuşbaşı',
  'dana kuşbaşı': 'dana_kuşbaşı',
  'kuzu': 'kuzu_eti',
  'kuzu eti': 'kuzu_eti',
  // Vegetables
  'domates': 'domates',
  'salatalik': 'salatalık',
  'salatalık': 'salatalık',
  'biber': 'biber',
  'yesil biber': 'biber',
  'yeşil biber': 'biber',
  'sivri biber': 'biber',
  'kapya biber': 'biber',
  'sogan': 'soğan',
  'soğan': 'soğan',
  'patates': 'patates',
  'havuc': 'havuç',
  'havuç': 'havuç',
  'ispanak': 'ıspanak',
  'ıspanak': 'ıspanak',
  'brokoli': 'brokoli',
  'marul': 'marul',
  // Grains
  'pirinc': 'pirinç',
  'pirinç': 'pirinç',
  'baldo pirinc': 'pirinç',
  'baldo pirinç': 'pirinç',
  'bulgur': 'bulgur',
  'makarna': 'makarna',
  'spagetti': 'makarna',
  'penne': 'makarna',
  // Bread
  'ekmek': 'ekmek',
  'tam bugday ekmegi': 'ekmek',
  'tam buğday ekmeği': 'ekmek',
  'simit': 'simit',
  'pide': 'ekmek',
  'lavas': 'ekmek',
  'lavaş': 'ekmek',
  // Oils/Fats
  'zeytinyagi': 'zeytinyağı',
  'zeytinyağı': 'zeytinyağı',
  'zeytin yagi': 'zeytinyağı',
  'zeytin yağı': 'zeytinyağı',
  'sizma zeytinyagi': 'zeytinyağı',
  'sızma zeytinyağı': 'zeytinyağı',
  'tereyagi': 'tereyağı',
  'tereyağı': 'tereyağı',
  // Basics
  'tuz': 'tuz',
  'seker': 'şeker',
  'şeker': 'şeker',
  'toz seker': 'şeker',
  'toz şeker': 'şeker',
  'un': 'un',
  'bugday unu': 'un',
  'buğday unu': 'un',
  'bal': 'bal',
  'cicek bali': 'bal',
  'çiçek balı': 'bal',
  // Olives
  'zeytin': 'siyah_zeytin',
  'siyah zeytin': 'siyah_zeytin',
  'yesil zeytin': 'yeşil_zeytin',
  'yeşil zeytin': 'yeşil_zeytin',
  // Nuts
  'ceviz': 'ceviz',
  'ic ceviz': 'ceviz',
  'iç ceviz': 'ceviz',
  'badem': 'badem',
  'ic badem': 'badem',
  'iç badem': 'badem',
  'findik': 'fındık',
  'fındık': 'fındık',
  'ic findik': 'fındık',
  'iç fındık': 'fındık',
  // Fruits
  'elma': 'elma',
  'muz': 'muz',
  'portakal': 'portakal',
  'limon': 'limon',
  // Sauces
  'salca': 'domates_salçası',
  'salça': 'domates_salçası',
  'domates salcasi': 'domates_salçası',
  'domates salçası': 'domates_salçası',
  // Herbs/Spices
  'maydanoz': 'maydanoz',
  'taze maydanoz': 'maydanoz',
  'nane': 'nane',
  'taze nane': 'nane',
  'karabiber': 'karabiber',
  'sarimsak': 'sarımsak',
  'sarımsak': 'sarımsak',
  'baharat': 'karabiber',
  'baharatlar': 'karabiber',
  // Beverages
  'cay': 'çay',
  'çay': 'çay',
  'siyah cay': 'çay',
  'siyah çay': 'çay',
  'kahve': 'kahve',
  'turk kahvesi': 'kahve',
  'türk kahvesi': 'kahve',
  // Grains/Legumes
  'yulaf': 'yulaf',
  'yulaf ezmesi': 'yulaf',
  'mercimek': 'mercimek',
  'kirmizi mercimek': 'mercimek',
  'kırmızı mercimek': 'mercimek',
  'yesil mercimek': 'mercimek',
  'yeşil mercimek': 'mercimek',
  'nohut': 'nohut',
  'fasulye': 'kuru_fasulye',
  'kuru fasulye': 'kuru_fasulye',
  // Processed meats
  'sucuk': 'sucuk',
  'salam': 'salam',
  // Fish (keeping separate - not mixing types)
  'somon': 'somon',
  'somon fileto': 'somon',
  // Other items
  'yufka': 'yufka',
  'avokado': 'avokado',
  'dondurma': 'dondurma',
  'cikolata': 'çikolata',
  'çikolata': 'çikolata',
  'margarin': 'margarin',
  'ketcap': 'ketçap',
  'ketçap': 'ketçap',
  'mayonez': 'mayonez',
  'misir': 'mısır_konserve',
  'mısır': 'mısır_konserve',
  'misir konserve': 'mısır_konserve',
  'mısır konserve': 'mısır_konserve',
};

async function loadMarketPrices() {
  if (cachedMarketPrices) return cachedMarketPrices;
  
  try {
    const products = await db.select().from(marketProducts);
    cachedMarketPrices = new Map();
    
    for (const product of products) {
      const priceData = {
        bimPrice: product.bimPrice,
        a101Price: product.a101Price,
        migrosPrice: product.migrosPrice,
        sokPrice: product.sokPrice,
        carrefoursaPrice: product.carrefoursaPrice,
        category: product.category,
        unit: product.unit,
      };
      
      // Store with normalized name (underscores)
      cachedMarketPrices.set(product.normalizedName.toLowerCase(), priceData);
      
      // Store with original Turkish name (lowercase)
      const lowerName = product.name.toLowerCase();
      cachedMarketPrices.set(lowerName, priceData);
      
      // Store with Turkish characters normalized (ı→i, ğ→g, etc.)
      const asciiName = normalizeTurkish(lowerName);
      cachedMarketPrices.set(asciiName, priceData);
      
      // Store with underscores for both Turkish and ASCII
      const underscoreName = lowerName.replace(/\s+/g, '_');
      cachedMarketPrices.set(underscoreName, priceData);
      
      const asciiUnderscoreName = asciiName.replace(/\s+/g, '_');
      cachedMarketPrices.set(asciiUnderscoreName, priceData);
      
      // Also store without parentheses content for easier matching
      const simpleName = lowerName.replace(/\s*\([^)]*\)\s*/g, '').trim();
      if (simpleName !== lowerName) {
        cachedMarketPrices.set(simpleName, priceData);
        cachedMarketPrices.set(normalizeTurkish(simpleName), priceData);
      }
    }
    
    console.log(`Loaded ${products.length} market products into cache with ${cachedMarketPrices.size} keys`);
    return cachedMarketPrices;
  } catch (error) {
    console.error("Error loading market prices:", error);
    return new Map();
  }
}

function findMarketPrice(ingredientName: string, priceCache: Map<string, any>): {
  prices: { bim: number; a101: number; migros: number; sok: number; carrefoursa: number };
  category: string;
} | null {
  const lowerName = ingredientName.toLowerCase().trim();
  const asciiName = normalizeTurkish(ingredientName);
  
  // Check alias first (both Turkish and ASCII versions)
  const aliasKey = ingredientAliases[lowerName] || ingredientAliases[asciiName];
  if (aliasKey && priceCache.has(aliasKey)) {
    const p = priceCache.get(aliasKey);
    return {
      prices: {
        bim: p.bimPrice || 0,
        a101: p.a101Price || 0,
        migros: p.migrosPrice || 0,
        sok: p.sokPrice || 0,
        carrefoursa: p.carrefoursaPrice || 0,
      },
      category: p.category,
    };
  }
  
  // Direct match with lowercase name or ASCII name
  if (priceCache.has(lowerName)) {
    const p = priceCache.get(lowerName);
    return {
      prices: {
        bim: p.bimPrice || 0,
        a101: p.a101Price || 0,
        migros: p.migrosPrice || 0,
        sok: p.sokPrice || 0,
        carrefoursa: p.carrefoursaPrice || 0,
      },
      category: p.category,
    };
  }
  
  if (priceCache.has(asciiName)) {
    const p = priceCache.get(asciiName);
    return {
      prices: {
        bim: p.bimPrice || 0,
        a101: p.a101Price || 0,
        migros: p.migrosPrice || 0,
        sok: p.sokPrice || 0,
        carrefoursa: p.carrefoursaPrice || 0,
      },
      category: p.category,
    };
  }
  
  // Try with underscores instead of spaces
  const underscoreName = lowerName.replace(/\s+/g, '_');
  if (priceCache.has(underscoreName)) {
    const p = priceCache.get(underscoreName);
    return {
      prices: {
        bim: p.bimPrice || 0,
        a101: p.a101Price || 0,
        migros: p.migrosPrice || 0,
        sok: p.sokPrice || 0,
        carrefoursa: p.carrefoursaPrice || 0,
      },
      category: p.category,
    };
  }
  
  const asciiUnderscoreName = asciiName.replace(/\s+/g, '_');
  if (priceCache.has(asciiUnderscoreName)) {
    const p = priceCache.get(asciiUnderscoreName);
    return {
      prices: {
        bim: p.bimPrice || 0,
        a101: p.a101Price || 0,
        migros: p.migrosPrice || 0,
        sok: p.sokPrice || 0,
        carrefoursa: p.carrefoursaPrice || 0,
      },
      category: p.category,
    };
  }
  
  // Safe partial match - only if the entire ingredient name is found as a complete word
  // This prevents "bal" matching "baldo pirinç"
  const entries = Array.from(priceCache.entries());
  
  // Only match if the cache key equals or contains the full ingredient name as a word boundary
  for (const [key, value] of entries) {
    const asciiKey = normalizeTurkish(key);
    // Check if ingredient name appears as a complete word (not substring)
    const wordBoundaryRegex = new RegExp(`(^|\\s|_)${asciiName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|\\s|_)`, 'i');
    if (wordBoundaryRegex.test(asciiKey) && asciiName.length >= 4) {
      return {
        prices: {
          bim: value.bimPrice || 0,
          a101: value.a101Price || 0,
          migros: value.migrosPrice || 0,
          sok: value.sokPrice || 0,
          carrefoursa: value.carrefoursaPrice || 0,
        },
        category: value.category,
      };
    }
  }
  
  // No match found - return null to indicate price not available
  return null;
}

export interface WizardInput {
  weight: number;
  height: number;
  age: number;
  gender: "male" | "female" | "other";
  goal: "lose" | "maintain" | "gain" | "muscle";
  dietType: "omnivore" | "vegetarian" | "vegan" | "keto" | "paleo" | "mediterranean";
  mealFrequency: number;
  budgetTry: number;
  preferredMarkets: string[];
  allergies: string[];
  excludedFoods?: string;
}

export interface PlanIngredient {
  name: string;
  quantity: number;
  unit: string;
}

export interface Meal {
  name: string;
  description: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  prepTimeMinutes: number;
  ingredients: PlanIngredient[];
  instructions: string;
}

export interface DayMeal {
  mealType: string;
  meal: Meal;
}

export interface DayPlan {
  day: string;
  date: string;
  meals: DayMeal[];
  totalCalories: number;
}

export interface ShoppingItem {
  name: string;
  quantity: number;
  unit: string;
  market: string;
  estimatedPriceTry: number;
  category: string;
  priceAvailable: boolean;
  bimPrice?: number;
  a101Price?: number;
  migrosPrice?: number;
  sokPrice?: number;
  carrefoursaPrice?: number;
}

export interface GeneratedPlan {
  weekStart: string;
  days: DayPlan[];
  shoppingList: ShoppingItem[];
  totalCalories: number;
  dailyAverageCalories: number;
  totalEstimatedPrice: number;
  summary: {
    goal: string;
    dietType: string;
    budgetTry: number;
    mealsPerDay: number;
  };
}

const goalDescriptions: Record<string, string> = {
  lose: "kilo vermek (kalori açığı, düşük yağ, yüksek protein)",
  maintain: "mevcut kiloyu korumak (dengeli beslenme)",
  gain: "kilo almak (kalori fazlası, yüksek protein ve karbonhidrat)",
  muscle: "kas kazanmak (yüksek protein, orta karbonhidrat, düşük yağ)",
};

const dietDescriptions: Record<string, string> = {
  omnivore: "et ve sebze içeren normal beslenme",
  vegetarian: "et içermeyen vejetaryen beslenme",
  vegan: "hayvansal ürün içermeyen vegan beslenme",
  keto: "düşük karbonhidratlı, yüksek yağlı ketojenik beslenme",
  paleo: "işlenmemiş gıdalara dayalı paleo beslenme",
  mediterranean: "zeytinyağı, sebze ve balık ağırlıklı Akdeniz diyeti",
};

const activityMultipliers: Record<string, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  veryActive: 1.9,
};

const dayNames = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];

const mealTypesByFrequency: Record<number, string[]> = {
  3: ["Kahvaltı", "Öğle Yemeği", "Akşam Yemeği"],
  4: ["Kahvaltı", "Öğle Yemeği", "Akşam Yemeği", "Atıştırmalık"],
  5: ["Kahvaltı", "Ara Öğün", "Öğle Yemeği", "Akşam Yemeği", "Atıştırmalık"],
};

// Market prices are now loaded from the database (market_products table)
// This provides real, up-to-date prices from BİM, A101, Migros, ŞOK, CarrefourSA

function calculateBMR(input: WizardInput): number {
  if (input.gender === "male") {
    return 88.362 + (13.397 * input.weight) + (4.799 * input.height) - (5.677 * input.age);
  } else {
    return 447.593 + (9.247 * input.weight) + (3.098 * input.height) - (4.330 * input.age);
  }
}

function calculateTargetCalories(input: WizardInput): number {
  const bmr = calculateBMR(input);
  let tdee = bmr * activityMultipliers.moderate;

  switch (input.goal) {
    case "lose":
      return Math.round(tdee - 500);
    case "gain":
    case "muscle":
      return Math.round(tdee + 300);
    default:
      return Math.round(tdee);
  }
}

function getWeekDates(weekStart: string): string[] {
  const start = new Date(weekStart);
  const dates: string[] = [];
  for (let i = 0; i < 7; i++) {
    const date = new Date(start);
    date.setDate(start.getDate() + i);
    dates.push(date.toISOString().split("T")[0]);
  }
  return dates;
}

function cleanJsonResponse(content: string): string {
  let cleaned = content.trim();
  cleaned = cleaned.replace(/```json\s*/g, '').replace(/```\s*/g, '');
  cleaned = cleaned.replace(/,(\s*[}\]])/g, '$1');
  cleaned = cleaned.replace(/([}\]])(\s*)([{[])/g, '$1,$2$3');
  const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
  return jsonMatch ? jsonMatch[0] : cleaned;
}

function tryParseJson(content: string): any {
  const cleaned = cleanJsonResponse(content);
  try {
    return JSON.parse(cleaned);
  } catch (e) {
    let fixed = cleaned;
    const openBraces = (fixed.match(/\{/g) || []).length;
    const closeBraces = (fixed.match(/\}/g) || []).length;
    const openBrackets = (fixed.match(/\[/g) || []).length;
    const closeBrackets = (fixed.match(/\]/g) || []).length;
    for (let i = 0; i < openBraces - closeBraces; i++) fixed += '}';
    for (let i = 0; i < openBrackets - closeBrackets; i++) fixed += ']';
    try {
      return JSON.parse(fixed);
    } catch (e2) {
      throw new Error(`JSON ayrıştırma hatası: ${e2}`);
    }
  }
}

export async function generatePlan(input: WizardInput, weekStart: string): Promise<GeneratedPlan> {
  const targetCalories = calculateTargetCalories(input);
  const goal = goalDescriptions[input.goal] || input.goal;
  const diet = dietDescriptions[input.dietType] || input.dietType;
  const allergies = input.allergies.length > 0 ? input.allergies.join(", ") : "yok";
  const excluded = input.excludedFoods || "yok";
  const mealTypes = mealTypesByFrequency[input.mealFrequency] || mealTypesByFrequency[4];
  const weekDates = getWeekDates(weekStart);

  const prompt = `Türk beslenme uzmanı olarak 7 günlük yemek planı oluştur.

Profil: ${input.weight}kg, ${input.height}cm, ${input.age} yaş, ${input.gender === "male" ? "Erkek" : "Kadın"}
Hedef: ${goal} | Diyet: ${diet} | Kalori: ${targetCalories} kcal/gün
Öğün sayısı: ${input.mealFrequency} (${mealTypes.join(", ")})
Bütçe: ${input.budgetTry} TL/hafta | Alerji: ${allergies}

KURALLAR:
- Türk mutfağı yemekleri
- Her öğün için: isim, açıklama, kalori, protein, karb, yağ, süre, 2-4 malzeme
- Malzemeler kısa: {"name":"Yumurta","quantity":2,"unit":"adet"}
- instructions alanını BOŞ bırak: ""

JSON formatı:
{"days":[{"day":"Pazartesi","meals":[{"mealType":"Kahvaltı","meal":{"name":"Menemen","description":"Domatesli yumurta","calories":300,"protein":15,"carbs":10,"fats":20,"prepTimeMinutes":10,"ingredients":[{"name":"Yumurta","quantity":2,"unit":"adet"}],"instructions":""}}],"totalCalories":${targetCalories}}],"totalCalories":${targetCalories * 7}}

7 gün: Pazartesi-Pazar. Her gün ${input.mealFrequency} öğün.`;

  try {
    console.log("Starting AI plan generation...");
    
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "Türk beslenme uzmanısın. Sadece JSON döndür. Kısa ve öz ol. instructions alanını boş bırak.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0.5,
      max_tokens: 8000,
      response_format: { type: "json_object" },
    });

    const finishReason = response.choices[0]?.finish_reason;
    const content = response.choices[0]?.message?.content || "";
    
    console.log("AI response - finish_reason:", finishReason, "length:", content.length);
    
    if (finishReason === "length") {
      throw new Error("AI yanıtı tamamlanamadı (token limiti). Lütfen tekrar deneyin.");
    }
    
    if (!content || content.trim().length === 0) {
      throw new Error("AI'dan boş yanıt alındı");
    }

    let aiPlan: any;
    try {
      aiPlan = JSON.parse(content);
    } catch (parseError) {
      console.error("JSON parse error:", parseError);
      throw new Error("AI yanıtı geçersiz JSON formatında");
    }
    
    if (!aiPlan.days || !Array.isArray(aiPlan.days) || aiPlan.days.length === 0) {
      throw new Error("AI yanıtında günler bulunamadı");
    }

    // Load market prices from database
    const priceCache = await loadMarketPrices();
    
    const ingredientMap = new Map<string, { quantity: number; unit: string; category: string }>();
    
    for (const day of aiPlan.days) {
      for (const mealEntry of day.meals) {
        const meal = mealEntry.meal;
        if (meal.ingredients) {
          for (const ing of meal.ingredients) {
            const key = ing.name;
            const existing = ingredientMap.get(key);
            if (existing) {
              existing.quantity += ing.quantity;
            } else {
              // Find category from database
              const priceInfo = findMarketPrice(ing.name, priceCache);
              const category = priceInfo?.category || "Diğer";
              ingredientMap.set(key, { quantity: ing.quantity, unit: ing.unit, category });
            }
          }
        }
      }
    }

    // Determine preferred market for price calculation
    const preferredMarket = input.preferredMarkets.length > 0 
      ? input.preferredMarkets[0].toLowerCase() 
      : "bim";
    
    let totalEstimatedPrice = 0;
    const shoppingList: ShoppingItem[] = [];
    
    ingredientMap.forEach((value, name) => {
      // Get prices from database
      const priceInfo = findMarketPrice(name, priceCache);
      const priceAvailable = priceInfo !== null;
      
      let prices = {
        bim: 0,
        a101: 0,
        migros: 0,
        sok: 0,
        carrefoursa: 0,
      };
      let category = value.category;
      
      if (priceInfo) {
        prices = priceInfo.prices;
        category = priceInfo.category;
      }
      
      // Get price for preferred market (only if price available)
      let basePrice = 0;
      if (priceAvailable) {
        switch (preferredMarket) {
          case 'bim': basePrice = prices.bim; break;
          case 'a101': basePrice = prices.a101; break;
          case 'migros': basePrice = prices.migros; break;
          case 'şok':
          case 'sok': basePrice = prices.sok; break;
          case 'carrefoursa': basePrice = prices.carrefoursa; break;
          default: basePrice = prices.bim;
        }
      }
      
      // Calculate estimated price based on quantity (only if price available)
      const estimatedPrice = priceAvailable && basePrice > 0 
        ? Math.round(basePrice * Math.max(0.5, value.quantity / 2))
        : 0;
      totalEstimatedPrice += estimatedPrice;

      shoppingList.push({
        name,
        quantity: value.quantity,
        unit: value.unit,
        market: preferredMarket,
        estimatedPriceTry: estimatedPrice,
        category,
        priceAvailable,
        bimPrice: prices.bim > 0 ? Math.round(prices.bim * Math.max(0.5, value.quantity / 2)) : undefined,
        a101Price: prices.a101 > 0 ? Math.round(prices.a101 * Math.max(0.5, value.quantity / 2)) : undefined,
        migrosPrice: prices.migros > 0 ? Math.round(prices.migros * Math.max(0.5, value.quantity / 2)) : undefined,
        sokPrice: prices.sok > 0 ? Math.round(prices.sok * Math.max(0.5, value.quantity / 2)) : undefined,
        carrefoursaPrice: prices.carrefoursa > 0 ? Math.round(prices.carrefoursa * Math.max(0.5, value.quantity / 2)) : undefined,
      });
    });

    shoppingList.sort((a, b) => a.category.localeCompare(b.category, 'tr'));

    // Add default instructions if empty and ensure all required fields exist
    const daysWithDates: DayPlan[] = aiPlan.days.map((day: any, index: number) => ({
      day: day.day || dayNames[index],
      date: weekDates[index],
      totalCalories: day.totalCalories || targetCalories,
      meals: (day.meals || []).map((mealEntry: any) => ({
        mealType: mealEntry.mealType,
        meal: {
          name: mealEntry.meal?.name || "Öğün",
          description: mealEntry.meal?.description || "",
          calories: mealEntry.meal?.calories || 0,
          protein: mealEntry.meal?.protein || 0,
          carbs: mealEntry.meal?.carbs || 0,
          fats: mealEntry.meal?.fats || 0,
          prepTimeMinutes: mealEntry.meal?.prepTimeMinutes || 15,
          ingredients: mealEntry.meal?.ingredients || [],
          instructions: mealEntry.meal?.instructions || 
            `1. Malzemeleri hazırlayın. 2. ${mealEntry.meal?.name || "Yemeği"} tarife uygun şekilde pişirin. 3. Servis edin.`,
        },
      })),
    }));

    const totalCals = aiPlan.totalCalories || targetCalories * 7;

    return {
      weekStart,
      days: daysWithDates,
      shoppingList,
      totalCalories: totalCals,
      dailyAverageCalories: Math.round(totalCals / 7),
      totalEstimatedPrice,
      summary: {
        goal: goalDescriptions[input.goal],
        dietType: dietDescriptions[input.dietType],
        budgetTry: input.budgetTry,
        mealsPerDay: input.mealFrequency,
      },
    };
  } catch (error) {
    console.error("AI plan generation error:", error);
    throw new Error("Yemek planı oluşturulurken bir hata oluştu. Lütfen tekrar deneyin.");
  }
}

export async function generateSingleMeal(
  dietType: string,
  mealType: string,
  targetCalories: number,
  allergies: string[] = [],
  excludedFoods: string[] = []
): Promise<Meal> {
  const diet = dietDescriptions[dietType] || dietType;
  const excludeList = [...allergies, ...excludedFoods];

  const prompt = `${mealType} için tek bir Türk yemeği öner.
Diyet: ${diet}
Hedef kalori: ~${targetCalories} kcal
Alerji/Hariç: ${excludeList.join(", ") || "yok"}

JSON formatında yanıt ver:
{
  "name": "Yemek adı",
  "description": "Kısa Türkçe açıklama",
  "calories": 400,
  "protein": 25,
  "carbs": 30,
  "fats": 15,
  "prepTimeMinutes": 20,
  "ingredients": [{"name": "Malzeme", "quantity": 1, "unit": "adet"}],
  "instructions": "Türkçe tarif adımları"
}`;

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: "Sen bir Türk beslenme uzmanısın. Sadece JSON formatında yanıt ver. Tüm içerik Türkçe olmalı.",
      },
      {
        role: "user",
        content: prompt,
      },
    ],
    temperature: 0.8,
    max_tokens: 600,
  });

  const content = response.choices[0]?.message?.content || "";
  const jsonMatch = content.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("AI yanıtından JSON ayrıştırılamadı");
  }

  return JSON.parse(jsonMatch[0]);
}

export interface WeeklyReviewInput {
  completedMeals: number;
  totalMeals: number;
  adherencePercent: number;
  totalCaloriesConsumed: number;
  targetCalories: number;
  goal: string;
  currentWeight?: number;
  targetWeight?: number;
}

export async function generateWeeklyReview(input: WeeklyReviewInput): Promise<string> {
  const prompt = `Kullanıcının haftalık diyet performansını değerlendir ve Türkçe öneriler sun:

Haftalık Özet:
- Tamamlanan öğün: ${input.completedMeals}/${input.totalMeals} (%${input.adherencePercent} uyum)
- Toplam kalori: ${input.totalCaloriesConsumed} kcal
- Günlük hedef: ${input.targetCalories} kcal
- Hedef: ${input.goal === 'lose' ? 'Kilo vermek' : input.goal === 'gain' ? 'Kilo almak' : input.goal === 'muscle' ? 'Kas kazanmak' : 'Kilo korumak'}
${input.currentWeight ? `- Güncel kilo: ${input.currentWeight} kg` : ''}
${input.targetWeight ? `- Hedef kilo: ${input.targetWeight} kg` : ''}

Lütfen şu konularda Türkçe öneriler sun:
1. Genel performans değerlendirmesi
2. Öğün takibi hakkında öneriler
3. Hafta için motivasyon mesajı
4. Gelecek hafta için 2-3 pratik ipucu

Kısa ve motive edici bir dille yaz. Maksimum 200 kelime.`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "Sen bir Türk beslenme ve fitness koçusun. Kullanıcıyı motive eden, yapıcı ve pratik öneriler sunarsın. Her zaman Türkçe yanıt ver.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0.7,
      max_tokens: 500,
    });

    return response.choices[0]?.message?.content || "Değerlendirme oluşturulamadı.";
  } catch (error) {
    console.error("AI weekly review error:", error);
    throw new Error("Haftalık değerlendirme oluşturulurken bir hata oluştu.");
  }
}
