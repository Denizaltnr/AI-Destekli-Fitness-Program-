import { Check } from "lucide-react";
import mealPrepImage from "@assets/generated_images/healthy_meal_prep_nutrition.png";
import trackingImage from "@assets/generated_images/fitness_app_tracking_phone.png";

const benefits = [
  {
    title: "Sağlıklı Beslenme Alışkanlıkları Kazanın",
    description: "Uzman diyetisyenler tarafından onaylanan bilimsel yöntemler ve Türk damak tadına uygun öğün planları ile beslenme düzeninizi dönüştürün.",
    points: [
      "Kişiye özel haftalık yemek planları",
      "Detaylı besin değeri ve kalori analizi",
      "Bütçeye uygun alışveriş listeleri",
    ],
    image: mealPrepImage,
    imagePosition: "left" as const,
  },
  {
    title: "İlerlemenizi Gerçek Zamanlı Takip Edin",
    description: "Gelişmiş analitik araçları ile hedeflerinize ne kadar yaklaştığınızı görün. Her adımınız kaydedilir, her başarınız kutlanır.",
    points: [
      "Görsel kilo ve ölçü grafikleri",
      "Haftalık performans raporları",
      "Motivasyon artırıcı başarı rozetleri",
    ],
    image: trackingImage,
    imagePosition: "right" as const,
  },
];

export default function Benefits() {
  return (
    <section className="py-20 md:py-28">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <div className="space-y-20 md:space-y-28">
          {benefits.map((benefit, index) => (
            <div
              key={index}
              className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center"
              data-testid={`benefit-${index}`}
            >
              <div className={benefit.imagePosition === "right" ? "lg:order-2" : ""}>
                <div className="relative">
                  <div className="absolute -inset-4 bg-gradient-to-br from-primary/5 to-transparent rounded-2xl" />
                  <img
                    src={benefit.image}
                    alt={benefit.title}
                    className="relative rounded-xl w-full h-auto shadow-soft-lg"
                    data-testid={`img-benefit-${index}`}
                  />
                </div>
              </div>

              <div className={`${benefit.imagePosition === "right" ? "lg:order-1 lg:pr-8" : "lg:pl-8"}`}>
                <span className="inline-block text-sm font-semibold text-primary mb-3 tracking-wide uppercase">
                  {index === 0 ? "Beslenme" : "Takip"}
                </span>
                <h3 
                  className="text-2xl md:text-3xl lg:text-4xl font-bold mb-4 tracking-tight leading-tight"
                  data-testid={`text-benefit-title-${index}`}
                >
                  {benefit.title}
                </h3>
                <p 
                  className="text-lg text-muted-foreground mb-6 leading-relaxed"
                  data-testid={`text-benefit-description-${index}`}
                >
                  {benefit.description}
                </p>
                <ul className="space-y-3">
                  {benefit.points.map((point, pointIndex) => (
                    <li 
                      key={pointIndex} 
                      className="flex items-start gap-3"
                      data-testid={`list-benefit-${index}-point-${pointIndex}`}
                    >
                      <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Check className="w-3 h-3 text-primary" />
                      </div>
                      <span className="text-foreground">{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
