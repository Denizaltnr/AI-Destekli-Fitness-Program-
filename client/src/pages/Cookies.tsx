import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function Cookies() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <section className="py-16 md:py-24 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center">
              <h1 className="text-4xl md:text-5xl font-bold mb-6" data-testid="text-cookies-title">
                Çerez Politikası
              </h1>
              <p className="text-muted-foreground">Son güncelleme: 1 Ocak 2024</p>
            </div>
          </div>
        </section>

        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto prose prose-neutral dark:prose-invert">
              <h2>1. Çerez Nedir?</h2>
              <p>
                Çerezler, web sitemizi ziyaret ettiğinizde cihazınıza (bilgisayar, tablet veya 
                telefon) kaydedilen küçük metin dosyalarıdır. Çerezler, web sitesinin düzgün 
                çalışmasını sağlamak ve kullanıcı deneyimini iyileştirmek için kullanılır.
              </p>

              <h2>2. Kullandığımız Çerez Türleri</h2>
              
              <h3>2.1 Zorunlu Çerezler</h3>
              <p>
                Bu çerezler, web sitesinin temel işlevlerini sağlamak için gereklidir. Bunlar olmadan 
                site düzgün çalışmaz.
              </p>
              <ul>
                <li><strong>Oturum çerezleri:</strong> Giriş durumunuzu korur</li>
                <li><strong>Güvenlik çerezleri:</strong> Hesabınızı korur</li>
                <li><strong>Tercih çerezleri:</strong> Dil ve tema tercihlerinizi hatırlar</li>
              </ul>

              <h3>2.2 Performans Çerezleri</h3>
              <p>
                Bu çerezler, web sitemizin nasıl kullanıldığı hakkında bilgi toplar. Bu bilgiler 
                siteyi iyileştirmemize yardımcı olur.
              </p>
              <ul>
                <li>Ziyaret edilen sayfalar</li>
                <li>Sitede geçirilen süre</li>
                <li>Hata mesajları</li>
              </ul>

              <h3>2.3 İşlevsellik Çerezleri</h3>
              <p>
                Bu çerezler, tercihlerinizi hatırlar ve daha kişiselleştirilmiş bir deneyim sunar.
              </p>
              <ul>
                <li>Kullanıcı adınız</li>
                <li>Dil tercihiniz</li>
                <li>Konum bilgileriniz</li>
              </ul>

              <h2>3. Üçüncü Taraf Çerezleri</h2>
              <p>Aşağıdaki üçüncü taraf hizmetlerinden çerezler kullanabiliriz:</p>
              <ul>
                <li><strong>Google Analytics:</strong> Site kullanım istatistikleri</li>
                <li><strong>Stripe:</strong> Ödeme işlemleri</li>
                <li><strong>Google Sign-In:</strong> Google ile giriş yapma</li>
              </ul>

              <h2>4. Çerez Yönetimi</h2>
              <p>
                Çerezleri tarayıcı ayarlarınızdan yönetebilirsiniz. Çerezleri devre dışı 
                bırakabilir veya silebilirsiniz. Ancak bazı çerezleri devre dışı bırakmak, 
                web sitemizin işlevselliğini etkileyebilir.
              </p>
              
              <h3>Tarayıcı Ayarları</h3>
              <ul>
                <li><strong>Chrome:</strong> Ayarlar → Gizlilik ve güvenlik → Çerezler</li>
                <li><strong>Firefox:</strong> Ayarlar → Gizlilik ve Güvenlik → Çerezler</li>
                <li><strong>Safari:</strong> Tercihler → Gizlilik → Çerezler</li>
                <li><strong>Edge:</strong> Ayarlar → Çerezler ve site izinleri</li>
              </ul>

              <h2>5. Çerez Süresi</h2>
              <table>
                <thead>
                  <tr>
                    <th>Çerez Türü</th>
                    <th>Süre</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Oturum çerezleri</td>
                    <td>Tarayıcı kapatıldığında silinir</td>
                  </tr>
                  <tr>
                    <td>Kalıcı çerezler</td>
                    <td>7 gün - 1 yıl</td>
                  </tr>
                  <tr>
                    <td>Analitik çerezleri</td>
                    <td>26 ay</td>
                  </tr>
                </tbody>
              </table>

              <h2>6. Onayınız</h2>
              <p>
                Web sitemizi kullanmaya devam ederek, bu çerez politikasını kabul etmiş 
                sayılırsınız. İlk ziyaretinizde size çerez bilgilendirmesi gösteririz.
              </p>

              <h2>7. Politika Değişiklikleri</h2>
              <p>
                Bu çerez politikasını zaman zaman güncelleyebiliriz. Değişiklikler bu 
                sayfada yayınlanacaktır.
              </p>

              <h2>8. İletişim</h2>
              <p>
                Çerez politikamız hakkında sorularınız için:
              </p>
              <ul>
                <li>E-posta: cerez@trdiyetfitness.com</li>
              </ul>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
