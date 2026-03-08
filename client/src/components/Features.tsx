import { Card, CardContent } from "@/components/ui/card";
import { Zap, Salad, BarChart3, Brain, ShoppingCart, CalendarCheck } from "lucide-react";

const features = [
  {
    icon: Brain,
    title: "AI Destekli Plan",
    description: "Yapay zeka teknolojisi ile dakikalar içinde tamamen kişiselleştirilmiş diyet planı oluşturun.",
  },
  {
    icon: Salad,
    title: "Türk Mutfağı Bazlı",
    description: "Hedeflerinize, alerjilerinize ve bütçenize uygun yerel malzemelerle hazırlanmış tarifler.",
  },
  {
    icon: BarChart3,
    title: "Detaylı Takip",
    description: "Kalori alımınızı, öğün uyumunuzu ve kilo değişimlerinizi görsel grafiklerle izleyin.",
  },
  {
    icon: Zap,
    title: "Hızlı Sonuçlar",
    description: "Bilimsel yöntemler ve kişiselleştirilmiş planlar ile hedeflerinize hızla ulaşın.",
  },
  {
    icon: ShoppingCart,
    title: "Akıllı Alışveriş",
    description: "Migros, BİM, A101 fiyatlarıyla bütçenize uygun otomatik alışveriş listesi oluşturun.",
  },
  {
    icon: CalendarCheck,
    title: "Haftalık Planlama",
    description: "7 günlük yemek planları, öğün hatırlatıcıları ve haftalık performans raporları.",
  },
];

export default function Features() {
  return (
    <section id="features" className="py-20 md:py-28 bg-muted/20">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <div className="text-center mb-14 md:mb-18">
          <span className="inline-block text-sm font-semibold text-primary mb-3 tracking-wide uppercase">
            Özellikler
          </span>
          <h2 
            className="text-3xl md:text-4xl font-bold mb-4 tracking-tight"
            data-testid="text-features-title"
          >
            Sağlıklı Yaşam İçin Her Şey
          </h2>
          <p 
            className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed"
            data-testid="text-features-subtitle"
          >
            Türkiye'ye özel tasarlanmış kapsamlı diyet ve fitness araçları
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Card 
                key={index} 
                className="group border-border/50 bg-card/50 backdrop-blur-sm hover:shadow-soft-lg hover:border-border transition-all duration-300"
                data-testid={`card-feature-${index}`}
              >
                <CardContent className="p-6 md:p-8">
                  <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center mb-5 group-hover:bg-primary/15 transition-colors">
                    <Icon className="w-5 h-5 text-primary" />
                  </div>
                  <h3 
                    className="text-lg font-semibold mb-2.5 tracking-tight"
                    data-testid={`text-feature-title-${index}`}
                  >
                    {feature.title}
                  </h3>
                  <p 
                    className="text-muted-foreground leading-relaxed"
                    data-testid={`text-feature-description-${index}`}
                  >
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
