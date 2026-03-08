import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Users, Target, Heart, Award } from "lucide-react";

export default function About() {
  const values = [
    {
      icon: Heart,
      title: "Sağlık Öncelikli",
      description: "Her önerimiz, uzman diyetisyen ve fitness koçlarının rehberliğinde, sağlığınızı ön planda tutarak hazırlanır.",
    },
    {
      icon: Target,
      title: "Kişiselleştirme",
      description: "Herkesin farklı olduğunu biliyoruz. Bu yüzden planlarımız tamamen sizin ihtiyaçlarınıza göre özelleştirilir.",
    },
    {
      icon: Users,
      title: "Topluluk",
      description: "10.000'den fazla kullanıcımızla birlikte sağlıklı yaşam yolculuğunda yalnız değilsiniz.",
    },
    {
      icon: Award,
      title: "Kalite",
      description: "En son yapay zeka teknolojilerini kullanarak size en kaliteli diyet ve fitness deneyimini sunuyoruz.",
    },
  ];

  const team = [
    {
      name: "Dr. Ayşe Kaya",
      role: "Baş Diyetisyen",
      description: "15 yıllık deneyime sahip uzman diyetisyen",
    },
    {
      name: "Mehmet Demir",
      role: "Fitness Direktörü",
      description: "Profesyonel fitness eğitmeni ve beslenme danışmanı",
    },
    {
      name: "Zeynep Yılmaz",
      role: "Teknoloji Lideri",
      description: "Yapay zeka ve sağlık teknolojileri uzmanı",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <section className="py-16 md:py-24 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center">
              <h1 className="text-4xl md:text-5xl font-bold mb-6" data-testid="text-about-title">
                Hakkımızda
              </h1>
              <p className="text-lg text-muted-foreground leading-relaxed">
                TR Diyet & Fitness, Türkiye'nin önde gelen yapay zeka destekli sağlık ve wellness platformudur. 
                Misyonumuz, herkesin sağlıklı ve mutlu bir yaşam sürmesini kolaylaştırmaktır.
              </p>
            </div>
          </div>
        </section>

        <section className="py-16">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold text-center mb-12">Hikayemiz</h2>
            <div className="max-w-4xl mx-auto">
              <p className="text-lg text-muted-foreground leading-relaxed mb-6">
                2023 yılında kurulan TR Diyet & Fitness, Türkiye'deki beslenme alışkanlıklarını ve yaşam 
                tarzını iyileştirme hedefiyle yola çıktı. Geleneksel Türk mutfağının zenginliğini modern 
                beslenme bilimi ile birleştirerek, kullanıcılarımıza tamamen kişiselleştirilmiş diyet 
                planları sunuyoruz.
              </p>
              <p className="text-lg text-muted-foreground leading-relaxed mb-6">
                Yapay zeka teknolojimiz, her kullanıcının benzersiz ihtiyaçlarını, tercihlerini ve 
                hedeflerini analiz ederek en etkili beslenme ve egzersiz programlarını oluşturur. 
                Türk marketlerindeki ürünlerin fiyatlarını takip ederek bütçenize uygun alışveriş 
                listeleri de hazırlıyoruz.
              </p>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Bugün, 10.000'den fazla aktif kullanıcımız ile Türkiye'nin en güvenilir dijital 
                sağlık platformlarından biri olmaktan gurur duyuyoruz.
              </p>
            </div>
          </div>
        </section>

        <section className="py-16 bg-muted/30">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold text-center mb-12">Değerlerimiz</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {values.map((value, index) => (
                <Card key={index} className="text-center">
                  <CardContent className="pt-6">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                      <value.icon className="w-6 h-6 text-primary" />
                    </div>
                    <h3 className="font-semibold text-lg mb-2">{value.title}</h3>
                    <p className="text-sm text-muted-foreground">{value.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="py-16">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold text-center mb-12">Ekibimiz</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
              {team.map((member, index) => (
                <Card key={index}>
                  <CardContent className="pt-6 text-center">
                    <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                      <Users className="w-10 h-10 text-primary" />
                    </div>
                    <h3 className="font-semibold text-lg">{member.name}</h3>
                    <p className="text-primary text-sm mb-2">{member.role}</p>
                    <p className="text-sm text-muted-foreground">{member.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
