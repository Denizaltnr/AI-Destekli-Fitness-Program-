import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Star } from "lucide-react";
import testimonial1 from "@assets/generated_images/turkish_woman_fitness_testimonial.png";
import testimonial2 from "@assets/generated_images/turkish_man_fitness_testimonial.png";
import testimonial3 from "@assets/generated_images/young_turkish_woman_testimonial.png";
import testimonial4 from "@assets/generated_images/turkish_man_30s_testimonial.png";

const testimonials = [
  {
    name: "Ayşe Yılmaz",
    role: "Öğretmen",
    achievement: "3 ayda 12 kg verdi",
    quote: "Kişiselleştirilmiş diyet planları hayatımı değiştirdi. Kendimi çok daha enerjik ve sağlıklı hissediyorum.",
    image: testimonial1,
  },
  {
    name: "Mehmet Demir",
    role: "Mühendis",
    achievement: "Kas kütlesi kazandı",
    quote: "Egzersiz takibi sayesinde motivasyonumu hiç kaybetmedim. Hedeflerime ulaşmak artık çok daha kolay.",
    image: testimonial2,
  },
  {
    name: "Zeynep Kaya",
    role: "Grafik Tasarımcı",
    achievement: "Sağlıklı alışkanlıklar edindi",
    quote: "Beslenme analizi sayesinde neyi ne kadar yediğimi öğrendim. Artık bilinçli seçimler yapıyorum.",
    image: testimonial3,
  },
  {
    name: "Can Özdemir",
    role: "Girişimci",
    achievement: "6 ayda 15 kg verdi",
    quote: "Uzun yıllardır denediğim en etkili program. Türk mutfağına uygun olması çok büyük avantaj.",
    image: testimonial4,
  },
];

export default function Testimonials() {
  return (
    <section id="testimonials" className="py-20 md:py-28 bg-muted/20">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <div className="text-center mb-14 md:mb-18">
          <span className="inline-block text-sm font-semibold text-primary mb-3 tracking-wide uppercase">
            Başarı Hikayeleri
          </span>
          <h2 
            className="text-3xl md:text-4xl font-bold mb-4 tracking-tight"
            data-testid="text-testimonials-title"
          >
            Kullanıcılarımız Ne Diyor?
          </h2>
          <p 
            className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed"
            data-testid="text-testimonials-subtitle"
          >
            Binlerce kullanıcı hedeflerine ulaştı, sıradaki siz olun
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-6">
          {testimonials.map((testimonial, index) => (
            <Card 
              key={index} 
              className="border-border/50 bg-card/50 backdrop-blur-sm"
              data-testid={`card-testimonial-${index}`}
            >
              <CardContent className="p-6 md:p-8">
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-primary text-primary" />
                  ))}
                </div>
                
                <p 
                  className="text-foreground leading-relaxed mb-6"
                  data-testid={`text-testimonial-quote-${index}`}
                >
                  "{testimonial.quote}"
                </p>
                
                <div className="flex items-center gap-4">
                  <Avatar className="w-12 h-12 border-2 border-background shadow-sm">
                    <AvatarImage src={testimonial.image} alt={testimonial.name} />
                    <AvatarFallback className="bg-primary/10 text-primary font-medium">
                      {testimonial.name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold" data-testid={`text-testimonial-name-${index}`}>
                      {testimonial.name}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {testimonial.role}
                    </p>
                    <p 
                      className="text-sm text-primary font-medium"
                      data-testid={`text-testimonial-achievement-${index}`}
                    >
                      {testimonial.achievement}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
