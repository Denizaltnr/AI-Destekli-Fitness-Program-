import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Sparkles } from "lucide-react";
import { Link } from "wouter";

export default function Programs() {
  const programs = [
    {
      name: "Kilo Verme Programı",
      description: "Sağlıklı ve kalıcı kilo kaybı için özel tasarlanmış program",
      duration: "12 Hafta",
      features: [
        "Kişiselleştirilmiş kalori hesaplaması",
        "Haftalık yemek planları",
        "Porsiyon kontrol rehberi",
        "Ara öğün önerileri",
        "Haftalık ilerleme takibi",
      ],
      popular: true,
    },
    {
      name: "Kas Yapma Programı",
      description: "Kas kütlesi artırmak ve güçlenmek isteyenler için",
      duration: "8 Hafta",
      features: [
        "Yüksek protein diyeti",
        "Antrenman sonrası beslenme",
        "Supplement rehberi",
        "Makro hesaplamaları",
        "Egzersiz programı entegrasyonu",
      ],
      popular: false,
    },
    {
      name: "Detoks Programı",
      description: "Vücudunuzu toksinlerden arındırın ve enerji kazanın",
      duration: "2 Hafta",
      features: [
        "Doğal detoks tarifleri",
        "Smoothie ve çorba planları",
        "Şeker detoksu",
        "Sindirim sistemi desteği",
        "Enerji artışı",
      ],
      popular: false,
    },
    {
      name: "Vejetaryen/Vegan Program",
      description: "Bitkisel beslenme ile sağlıklı yaşam",
      duration: "Süresiz",
      features: [
        "Tam protein kombinasyonları",
        "B12 ve demir kaynaklarıy",
        "Lezzetli bitkisel tarifler",
        "Market alışveriş listesi",
        "Beslenme analizi",
      ],
      popular: false,
    },
    {
      name: "Ketojenik Diyet",
      description: "Düşük karbonhidrat, yüksek yağ diyeti",
      duration: "8 Hafta",
      features: [
        "Keto uyumlu tarifler",
        "Makro oranları takibi",
        "Ketoz durumu rehberi",
        "Keto aperatifler",
        "Restoran rehberi",
      ],
      popular: false,
    },
    {
      name: "Sporcular İçin Beslenme",
      description: "Performansınızı maksimuma çıkarın",
      duration: "Süresiz",
      features: [
        "Antrenman öncesi beslenme",
        "Antrenman sonrası toparlanma",
        "Yarış günü stratejisi",
        "Hidrasyon planı",
        "Takviye önerileri",
      ],
      popular: false,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <section className="py-16 md:py-24 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center">
              <h1 className="text-4xl md:text-5xl font-bold mb-6" data-testid="text-programs-title">
                Programlarımız
              </h1>
              <p className="text-lg text-muted-foreground">
                Hedeflerinize ulaşmanız için tasarlanmış özel programlar
              </p>
            </div>
          </div>
        </section>

        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {programs.map((program, index) => (
                <Card key={index} className={`relative ${program.popular ? 'border-primary' : ''}`} data-testid={`program-card-${index}`}>
                  {program.popular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <Badge className="gap-1">
                        <Sparkles className="w-3 h-3" />
                        En Popüler
                      </Badge>
                    </div>
                  )}
                  <CardHeader>
                    <div className="flex justify-between items-start mb-2">
                      <CardTitle>{program.name}</CardTitle>
                      <Badge variant="outline">{program.duration}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{program.description}</p>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 mb-6">
                      {program.features.map((feature, fIndex) => (
                        <li key={fIndex} className="flex items-start gap-2 text-sm">
                          <Check className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                    <Link href="/login">
                      <Button className="w-full" variant={program.popular ? "default" : "outline"}>
                        Programa Başla
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="py-16 bg-muted/30">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-2xl font-bold mb-4">Hangi program size uygun?</h2>
            <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
              Hedeflerinize ve yaşam tarzınıza en uygun programı seçmenize yardımcı olalım. 
              Ücretsiz kayıt olun ve AI'mız sizin için en iyi programı önersin.
            </p>
            <Link href="/register">
              <Button size="lg">Ücretsiz Başlayın</Button>
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
