import OpenAI from "openai";
import type { UserProfile, PlanIngredient, ShoppingIngredient } from "@shared/schema";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

const mealTypes = ["Kahvaltı", "Öğle Yemeği", "Akşam Yemeği", "Atıştırmalık"];
const dayNames = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];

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

const marketPrices: Record<string, number> = {
  // Temel gıdalar
  "Yumurta (10'lu)": 65,
  "Süt (1L)": 28,
  "Yoğurt (500g)": 32,
  "Peynir (250g)": 55,
  "Ekmek": 10,
  "Tam buğday ekmeği": 18,
  "Pirinç (1kg)": 45,
  "Makarna (500g)": 22,
  "Bulgur (1kg)": 38,
  // Etler
  "Tavuk göğsü (1kg)": 180,
  "Kıyma (500g)": 150,
  "Dana eti (500g)": 180,
  "Balık (500g)": 120,
  "Hindi füme (200g)": 75,
  // Sebzeler
  "Domates (1kg)": 35,
  "Salatalık (1kg)": 25,
  "Biber (1kg)": 45,
  "Soğan (1kg)": 20,
  "Patates (1kg)": 28,
  "Havuç (1kg)": 22,
  "Ispanak (500g)": 28,
  "Brokoli (adet)": 25,
  "Mantar (200g)": 35,
  // Meyveler
  "Elma (1kg)": 35,
  "Muz (1kg)": 65,
  "Portakal (1kg)": 30,
  "Çilek (500g)": 55,
  "Yaban mersini (200g)": 85,
  // Diğer
  "Zeytinyağı (1L)": 180,
  "Tereyağı (250g)": 85,
  "Bal (400g)": 95,
  "Badem (200g)": 75,
  "Ceviz (200g)": 85,
  "Fıstık ezmesi (350g)": 95,
  "Yulaf (500g)": 42,
  "Mercimek (500g)": 35,
  "Nohut (500g)": 32,
  "Fasulye (500g)": 38,
  // İçecekler
  "Yeşil çay (20 poşet)": 45,
  "Kahve (250g)": 120,
  "Doğal meyve suyu (1L)": 35,
};

interface GeneratedMeal {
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

interface DayPlan {
  day: string;
  meals: Array<{
    mealType: string;
    meal: GeneratedMeal;
  }>;
}

interface WeeklyPlan {
  days: DayPlan[];
  totalCalories: number;
}

export async function generateWeeklyMealPlan(
  profile: UserProfile,
  weekStart: string,
  preferredMarkets: string[] = ["migros", "bim", "a101"]
): Promise<{ meals: DayPlan[]; shoppingList: ShoppingIngredient[]; totalCalories: number; totalEstimatedPrice: number }> {
  const goal = profile.goal ? goalDescriptions[profile.goal] || profile.goal : "dengeli beslenme";
  const diet = profile.dietType ? dietDescriptions[profile.dietType] || profile.dietType : "normal beslenme";
  const allergies = profile.allergies?.length ? profile.allergies.join(", ") : "yok";
  const budget = profile.budgetTry || 500;

  // Calculate daily calorie needs based on profile
  const bmr = profile.gender === "male"
    ? 88.362 + (13.397 * (profile.weight || 70)) + (4.799 * (profile.height || 175)) - (5.677 * (profile.age || 30))
    : 447.593 + (9.247 * (profile.weight || 60)) + (3.098 * (profile.height || 165)) - (4.330 * (profile.age || 30));

  let targetCalories = Math.round(bmr * 1.55); // Moderate activity
  if (profile.goal === "lose") targetCalories -= 500;
  else if (profile.goal === "gain" || profile.goal === "muscle") targetCalories += 300;

  const prompt = `Sen bir Türk beslenme uzmanısın. Aşağıdaki profile göre 7 günlük yemek planı oluştur.

Profil:
- Hedef: ${goal}
- Diyet tipi: ${diet}
- Alerjiler: ${allergies}
- Günlük hedef kalori: ${targetCalories} kcal
- Haftalık bütçe: ${budget} TL

KURALLAR:
1. Tüm yemekler Türk mutfağından veya Türkiye'de yaygın olarak bulunan tariflerden olmalı
2. Malzemeler Türk marketlerinde kolayca bulunabilmeli
3. Alerji listesindeki hiçbir malzeme kullanılmamalı
4. Günlük toplam kalori hedefe yakın olmalı
5. Her gün için 4 öğün planla: Kahvaltı, Öğle Yemeği, Akşam Yemeği, Atıştırmalık

Yanıtını SADECE aşağıdaki JSON formatında ver:
{
  "days": [
    {
      "day": "Pazartesi",
      "meals": [
        {
          "mealType": "Kahvaltı",
          "meal": {
            "name": "Menemen",
            "description": "Türk usulü domates, biber ve yumurtalı kahvaltı",
            "calories": 350,
            "protein": 18,
            "carbs": 20,
            "fats": 22,
            "prepTimeMinutes": 15,
            "ingredients": [
              {"name": "Yumurta", "quantity": 3, "unit": "adet"},
              {"name": "Domates", "quantity": 2, "unit": "adet"},
              {"name": "Biber", "quantity": 1, "unit": "adet"}
            ],
            "instructions": "1. Sebzeleri doğra. 2. Tavada kavur. 3. Yumurtaları ekle."
          }
        }
      ]
    }
  ],
  "totalCalories": 14000
}

7 gün için planı oluştur (${dayNames.join(", ")}).`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "Sen bir Türk beslenme uzmanısın. Sadece JSON formatında yanıt ver, başka metin ekleme.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0.7,
      max_tokens: 4000,
    });

    const content = response.choices[0]?.message?.content || "";
    
    // Parse JSON from response
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("AI yanıtından JSON ayrıştırılamadı");
    }

    const plan: WeeklyPlan = JSON.parse(jsonMatch[0]);

    // Generate shopping list from ingredients
    const ingredientMap = new Map<string, { quantity: number; unit: string }>();
    
    for (const day of plan.days) {
      for (const mealEntry of day.meals) {
        const meal = mealEntry.meal;
        if (meal.ingredients) {
          for (const ing of meal.ingredients) {
            const key = ing.name;
            const existing = ingredientMap.get(key);
            if (existing) {
              existing.quantity += ing.quantity;
            } else {
              ingredientMap.set(key, { quantity: ing.quantity, unit: ing.unit });
            }
          }
        }
      }
    }

    // Calculate prices and assign markets
    const marketCycle = preferredMarkets.length > 0 ? preferredMarkets : ["migros", "bim", "a101"];
    let marketIndex = 0;
    let totalEstimatedPrice = 0;

    const shoppingList: ShoppingIngredient[] = [];
    ingredientMap.forEach((value, name) => {
      // Find base price or estimate
      let price = 30; // Default price
      for (const [productName, productPrice] of Object.entries(marketPrices)) {
        if (productName.toLowerCase().includes(name.toLowerCase()) || name.toLowerCase().includes(productName.split(" ")[0].toLowerCase())) {
          price = productPrice;
          break;
        }
      }

      // Adjust price based on quantity
      const estimatedPrice = Math.round(price * (value.quantity / 2)); // Simple estimation
      totalEstimatedPrice += estimatedPrice;

      shoppingList.push({
        name,
        quantity: value.quantity,
        unit: value.unit,
        market: marketCycle[marketIndex % marketCycle.length],
        estimatedPriceTry: estimatedPrice,
      });

      marketIndex++;
    });

    return {
      meals: plan.days,
      shoppingList,
      totalCalories: plan.totalCalories || targetCalories * 7,
      totalEstimatedPrice,
    };
  } catch (error) {
    console.error("AI meal plan generation error:", error);
    throw new Error("Yemek planı oluşturulurken bir hata oluştu. Lütfen tekrar deneyin.");
  }
}

export async function generateSingleMealSuggestion(
  profile: UserProfile,
  mealType: string,
  excludeIngredients: string[] = []
): Promise<GeneratedMeal> {
  const diet = profile.dietType ? dietDescriptions[profile.dietType] || profile.dietType : "normal beslenme";
  const allergies = [...(profile.allergies || []), ...excludeIngredients];

  const prompt = `${mealType} için bir Türk yemeği öner.
Diyet: ${diet}
Alerji/Hariç: ${allergies.join(", ") || "yok"}

JSON formatında yanıt ver:
{
  "name": "Yemek adı",
  "description": "Kısa açıklama",
  "calories": 400,
  "protein": 25,
  "carbs": 30,
  "fats": 15,
  "prepTimeMinutes": 20,
  "ingredients": [{"name": "Malzeme", "quantity": 1, "unit": "adet"}],
  "instructions": "Tarif adımları"
}`;

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: "Sen bir Türk beslenme uzmanısın. Sadece JSON formatında yanıt ver.",
      },
      {
        role: "user",
        content: prompt,
      },
    ],
    temperature: 0.8,
    max_tokens: 500,
  });

  const content = response.choices[0]?.message?.content || "";
  const jsonMatch = content.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("AI yanıtından JSON ayrıştırılamadı");
  }

  return JSON.parse(jsonMatch[0]);
}
