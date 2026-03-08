import Header from "@/components/Header";
import Footer from "@/components/Footer";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export default function FAQ() {
  const faqs = [
    {
      question: "TR Diyet & Fitness nasıl çalışır?",
      answer: "TR Diyet & Fitness, yapay zeka teknolojisini kullanarak sizin için kişiselleştirilmiş diyet ve fitness planları oluşturur. Profil bilgilerinizi, hedeflerinizi ve tercihlerinizi girdikten sonra, AI sistemimiz size özel haftalık yemek planları, alışveriş listeleri ve egzersiz programları hazırlar.",
    },
    {
      question: "Diyet planları nasıl kişiselleştiriliyor?",
      answer: "Sistemimiz kilonuz, boyunuz, yaşınız, aktivite seviyeniz, hedefleriniz (kilo verme, kas kazanma, sağlıklı beslenme), diyet tercihleriniz (vegan, ketojenik, glutensiz vb.), alerjileriniz ve bütçenizi dikkate alarak tamamen size özel planlar oluşturur.",
    },
    {
      question: "Türk mutfağına özel tarifler var mı?",
      answer: "Evet! Planlarımız tamamen Türk mutfağına uygun tarifler içerir. Menemen, çorba, zeytinyağlı yemekler, et ve sebze yemekleri gibi geleneksel Türk lezzetlerini sağlıklı versiyonlarıyla sunuyoruz.",
    },
    {
      question: "Alışveriş listeleri hangi marketler için hazırlanıyor?",
      answer: "Alışveriş listelerimiz Migros, BİM, A101, ŞOK ve CarrefourSA gibi Türkiye'nin önde gelen marketleri için hazırlanır. Güncel fiyatları takip ederek bütçenize uygun seçenekler sunuyoruz.",
    },
    {
      question: "Fiyatlandırma nasıl?",
      answer: "Üç farklı planımız bulunmaktadır: Ücretsiz plan ile temel özellikleri deneyebilirsiniz. Başlangıç planı aylık ₺79, Pro planı ise aylık ₺149'dur. Pro plan, AI koçluk, detaylı analitik ve öncelikli destek gibi premium özellikler içerir.",
    },
    {
      question: "İstediğim zaman iptal edebilir miyim?",
      answer: "Evet, aboneliğinizi dilediğiniz zaman iptal edebilirsiniz. İptal işlemi sonraki fatura döneminden itibaren geçerli olur ve mevcut dönem sonuna kadar tüm özellikleri kullanmaya devam edebilirsiniz.",
    },
    {
      question: "Mobil uygulama var mı?",
      answer: "Şu anda web tabanlı bir platform olarak hizmet veriyoruz. Mobil uygulamamız yakında iOS ve Android için yayınlanacaktır. Web sitemiz mobil uyumlu olduğundan telefonunuzdan rahatlıkla kullanabilirsiniz.",
    },
    {
      question: "Veri güvenliği nasıl sağlanıyor?",
      answer: "Verileriniz SSL şifreleme ile korunmaktadır. Kişisel bilgileriniz hiçbir üçüncü taraf ile paylaşılmaz. KVKK kapsamında tüm yasal düzenlemelere uyum sağlıyoruz.",
    },
    {
      question: "Uzman desteği alabilir miyim?",
      answer: "Pro abonelerimiz, uzman diyetisyen ve fitness koçlarından danışmanlık alabilir. Ayrıca tüm kullanıcılarımız için e-posta ve canlı destek hizmetimiz mevcuttur.",
    },
    {
      question: "Alerji ve diyet kısıtlamaları dikkate alınıyor mu?",
      answer: "Evet, profil oluştururken alerjilerinizi (fıstık, gluten, süt ürünleri vb.) ve sevmediğiniz yiyecekleri belirtebilirsiniz. AI sistemimiz bu bilgileri kullanarak size güvenli ve lezzetli alternatifler sunar.",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <section className="py-16 md:py-24 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center">
              <h1 className="text-4xl md:text-5xl font-bold mb-6" data-testid="text-faq-title">
                Sıkça Sorulan Sorular
              </h1>
              <p className="text-lg text-muted-foreground">
                TR Diyet & Fitness hakkında merak ettiklerinizi aşağıda bulabilirsiniz.
              </p>
            </div>
          </div>
        </section>

        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto">
              <Accordion type="single" collapsible className="w-full">
                {faqs.map((faq, index) => (
                  <AccordionItem key={index} value={`item-${index}`}>
                    <AccordionTrigger className="text-left" data-testid={`faq-question-${index}`}>
                      {faq.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground" data-testid={`faq-answer-${index}`}>
                      {faq.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </div>
        </section>

        <section className="py-16 bg-muted/30">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-2xl font-bold mb-4">Başka sorunuz mu var?</h2>
            <p className="text-muted-foreground mb-6">
              Destek ekibimiz size yardımcı olmaktan mutluluk duyar.
            </p>
            <a
              href="mailto:destek@trdiyetfitness.com"
              className="text-primary hover:underline font-medium"
            >
              destek@trdiyetfitness.com
            </a>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
