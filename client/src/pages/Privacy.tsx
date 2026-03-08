import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function Privacy() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <section className="py-16 md:py-24 bg-muted/30">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center">
              <h1 className="text-4xl md:text-5xl font-bold mb-6" data-testid="text-privacy-title">
                Gizlilik Politikası
              </h1>
              <p className="text-muted-foreground">Son güncelleme: 1 Ocak 2024</p>
            </div>
          </div>
        </section>

        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto prose prose-neutral dark:prose-invert">
              <h2>1. Giriş</h2>
              <p>
                TR Diyet & Fitness ("biz", "bizim" veya "şirket") olarak, gizliliğinize saygı duyuyor 
                ve kişisel verilerinizi korumayı taahhüt ediyoruz. Bu Gizlilik Politikası, web sitemizi 
                ve hizmetlerimizi kullandığınızda kişisel verilerinizi nasıl topladığımızı, kullandığımızı 
                ve koruduğumuzu açıklar.
              </p>

              <h2>2. Topladığımız Bilgiler</h2>
              <p>Aşağıdaki kategorilerde kişisel bilgiler toplayabiliriz:</p>
              <ul>
                <li><strong>Kimlik Bilgileri:</strong> Ad, soyad, e-posta adresi</li>
                <li><strong>Sağlık Bilgileri:</strong> Boy, kilo, yaş, cinsiyet, alerjiler, diyet tercihleri</li>
                <li><strong>Kullanım Bilgileri:</strong> Yemek ve egzersiz takibi, ilerleme verileri</li>
                <li><strong>Teknik Bilgiler:</strong> IP adresi, tarayıcı türü, cihaz bilgileri</li>
                <li><strong>Ödeme Bilgileri:</strong> Stripe üzerinden işlenen ödeme bilgileri (biz saklamıyoruz)</li>
              </ul>

              <h2>3. Bilgilerin Kullanımı</h2>
              <p>Topladığımız bilgileri aşağıdaki amaçlarla kullanıyoruz:</p>
              <ul>
                <li>Kişiselleştirilmiş diyet ve fitness planları oluşturmak</li>
                <li>Hizmetlerimizi sunmak ve iyileştirmek</li>
                <li>Hesabınızı yönetmek</li>
                <li>Müşteri desteği sağlamak</li>
                <li>Yasal yükümlülüklerimizi yerine getirmek</li>
              </ul>

              <h2>4. Bilgilerin Paylaşımı</h2>
              <p>
                Kişisel verilerinizi üçüncü taraflarla paylaşmıyoruz. Ancak şu durumlar istisnadır:
              </p>
              <ul>
                <li>Yasal zorunluluklar</li>
                <li>Ödeme işlemleri için Stripe ile</li>
                <li>Sizin açık onayınız ile</li>
              </ul>

              <h2>5. Veri Güvenliği</h2>
              <p>
                Kişisel verilerinizi korumak için endüstri standardı güvenlik önlemleri kullanıyoruz:
              </p>
              <ul>
                <li>SSL/TLS şifreleme</li>
                <li>Güvenli sunucu altyapısı</li>
                <li>Erişim kontrolü ve yetkilendirme</li>
                <li>Düzenli güvenlik denetimleri</li>
              </ul>

              <h2>6. Haklarınız (KVKK)</h2>
              <p>6698 sayılı Kişisel Verilerin Korunması Kanunu kapsamında aşağıdaki haklara sahipsiniz:</p>
              <ul>
                <li>Kişisel verilerinizin işlenip işlenmediğini öğrenme</li>
                <li>Kişisel verileriniz işlenmişse buna ilişkin bilgi talep etme</li>
                <li>Kişisel verilerinizin işlenme amacını öğrenme</li>
                <li>Kişisel verilerinizin düzeltilmesini isteme</li>
                <li>Kişisel verilerinizin silinmesini isteme</li>
              </ul>

              <h2>7. Çerezler</h2>
              <p>
                Web sitemizde çerezler kullanıyoruz. Çerez politikamız hakkında daha fazla bilgi için 
                Çerez Politikası sayfamızı ziyaret edin.
              </p>

              <h2>8. Değişiklikler</h2>
              <p>
                Bu gizlilik politikasını zaman zaman güncelleyebiliriz. Önemli değişiklikler 
                olduğunda sizi bilgilendireceğiz.
              </p>

              <h2>9. İletişim</h2>
              <p>
                Gizlilik politikamız hakkında sorularınız için bize ulaşabilirsiniz:
              </p>
              <ul>
                <li>E-posta: gizlilik@trdiyetfitness.com</li>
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
