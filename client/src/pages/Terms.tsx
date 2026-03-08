import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function Terms() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <section className="py-16 md:py-24 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center">
              <h1 className="text-4xl md:text-5xl font-bold mb-6" data-testid="text-terms-title">
                Kullanım Şartları
              </h1>
              <p className="text-muted-foreground">Son güncelleme: 1 Ocak 2024</p>
            </div>
          </div>
        </section>

        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto prose prose-neutral dark:prose-invert">
              <h2>1. Kabul</h2>
              <p>
                TR Diyet & Fitness web sitesini ve hizmetlerini kullanarak, bu kullanım şartlarını 
                kabul etmiş olursunuz. Bu şartları kabul etmiyorsanız, lütfen hizmetlerimizi kullanmayın.
              </p>

              <h2>2. Hizmet Tanımı</h2>
              <p>
                TR Diyet & Fitness, yapay zeka destekli kişiselleştirilmiş diyet planları, yemek 
                tarifleri, alışveriş listeleri ve fitness takibi hizmetleri sunan bir platformdur.
              </p>

              <h2>3. Hesap Oluşturma</h2>
              <ul>
                <li>18 yaşından büyük olmalısınız</li>
                <li>Doğru ve güncel bilgiler sağlamalısınız</li>
                <li>Hesap güvenliğinden siz sorumlusunuz</li>
                <li>Şifrenizi gizli tutmalısınız</li>
              </ul>

              <h2>4. Kullanım Kuralları</h2>
              <p>Hizmetlerimizi kullanırken şunları yapamazsınız:</p>
              <ul>
                <li>Yasadışı amaçlarla kullanmak</li>
                <li>Başkalarının haklarını ihlal etmek</li>
                <li>Sistemlerimize zarar vermeye çalışmak</li>
                <li>Sahte bilgi sağlamak</li>
                <li>Hizmetleri ticari amaçla yeniden satmak</li>
              </ul>

              <h2>5. Sağlık Uyarısı</h2>
              <p className="font-semibold">
                ÖNEMLİ: TR Diyet & Fitness tarafından sağlanan içerik, tıbbi tavsiye yerine geçmez. 
                Herhangi bir diyet veya egzersiz programına başlamadan önce mutlaka bir sağlık 
                profesyoneline danışın.
              </p>
              <ul>
                <li>Platformumuz genel bilgi amaçlıdır</li>
                <li>Tıbbi teşhis veya tedavi sunmuyoruz</li>
                <li>Mevcut sağlık durumlarınızı doktorunuzla paylaşın</li>
                <li>Alerjilerinizi ve intoleranslarınızı doğru bildirin</li>
              </ul>

              <h2>6. Abonelik ve Ödemeler</h2>
              <ul>
                <li>Ücretli planlar aylık olarak faturalandırılır</li>
                <li>Ödemeler Stripe üzerinden güvenli şekilde işlenir</li>
                <li>İstediğiniz zaman iptal edebilirsiniz</li>
                <li>İptal, bir sonraki fatura döneminden itibaren geçerlidir</li>
                <li>Kullanılmayan süre için iade yapılmaz</li>
              </ul>

              <h2>7. Fikri Mülkiyet</h2>
              <p>
                Platformumuzdaki tüm içerik, tasarım, logo ve yazılım TR Diyet & Fitness'ın 
                fikri mülkiyetidir. İzinsiz kopyalama, dağıtma veya değiştirme yasaktır.
              </p>

              <h2>8. Sorumluluk Sınırlaması</h2>
              <p>
                TR Diyet & Fitness, hizmetlerin kullanımından kaynaklanan doğrudan, dolaylı, 
                arızi veya sonuç olarak ortaya çıkan zararlardan sorumlu tutulamaz.
              </p>

              <h2>9. Hesap Feshi</h2>
              <p>
                Bu şartların ihlali durumunda hesabınızı askıya alabilir veya sonlandırabiliriz. 
                Siz de istediğiniz zaman hesabınızı kapatabilirsiniz.
              </p>

              <h2>10. Değişiklikler</h2>
              <p>
                Bu kullanım şartlarını herhangi bir zamanda değiştirme hakkını saklı tutuyoruz. 
                Önemli değişiklikler e-posta yoluyla bildirilecektir.
              </p>

              <h2>11. Uygulanacak Hukuk</h2>
              <p>
                Bu şartlar, Türkiye Cumhuriyeti yasalarına tabidir. Uyuşmazlıklarda İstanbul 
                mahkemeleri yetkilidir.
              </p>

              <h2>12. İletişim</h2>
              <p>
                Kullanım şartları hakkında sorularınız için:
              </p>
              <ul>
                <li>E-posta: yasal@trdiyetfitness.com</li>
                <li>Adres: İstanbul, Türkiye</li>
              </ul>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
