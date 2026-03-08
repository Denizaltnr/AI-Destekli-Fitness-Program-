# TR Diyet & Fitness - AI Destekli Kisisellestirilmis Beslenme ve Spor Platformu

Yapay zeka destekli, Turkce dil destegi ile kisisellestirilmis diyet planlari, egzersiz takibi, alisveris listesi ve abonelik yonetimi sunan kapsamli bir saglik ve wellness platformudur. Turk kullanicilarinin ihtiyaclarina ozel olarak gelistirilmis olup, gercek Turk marketlerinden (BIM, A101, Migros, SOK, CarrefourSA) fiyat bilgisi sunmaktadir.

---

## Icindekiler

- [Ozellikler](#ozellikler)
- [Teknoloji Yigini](#teknoloji-yigini)
- [Proje Yapisi](#proje-yapisi)
- [Kurulum](#kurulum)
- [Cevre Degiskenleri](#cevre-degiskenleri)
- [Veritabani Semasi](#veritabani-semasi)
- [API Endpointleri](#api-endpointleri)
- [Sayfa Yapisi ve Yonlendirme](#sayfa-yapisi-ve-yonlendirme)
- [AI Entegrasyonu](#ai-entegrasyonu)
- [Odeme Sistemi](#odeme-sistemi)
- [Market Fiyat Sistemi](#market-fiyat-sistemi)
- [Admin Paneli](#admin-paneli)
- [Gelistirme Komutlari](#gelistirme-komutlari)
- [Lisans](#lisans)

---

## Ozellikler

### Kullanici Ozellikleri
- **Ozel Kimlik Dogrulama**: E-posta/sifre ile kayit ve giris, Google OAuth destegi
- **AI Destekli Haftalik Yemek Plani**: OpenAI GPT-4o-mini kullanilarak kisisellestirilmis 7 gunluk yemek plani olusturma
- **Diyet Tercihleri**: Vegan, vejetaryen, keto, glutensiz, pesketaryen gibi diyet turleri; alerji ve sevmedigi yiyecekler
- **Ogun Takibi**: Gunluk ogün girisi ve kalori/makro besin takibi (protein, karbonhidrat, yag)
- **Egzersiz Takibi**: Antrenman tipi, sure, yakilan kalori kaydi
- **Ilerleme Izleme**: Kilo ve vucut yag orani gecmis takibi
- **Gunluk Log**: Su tuketimi, egzersiz suresi, kalori takibi
- **Alisveris Listesi**: AI tarafindan olusturulan yemek planindan otomatik alisveris listesi, Turk marketlerinden gercek fiyatlarla
- **CSV Dis Aktarimi**: Alisveris listesini CSV olarak indirme
- **Abonelik Sistemi**: Stripe ile Baslangic (149 TL/ay) ve Pro (299 TL/ay) planlari

### Teknik Ozellikler
- Tam Turkce arayuz ve icerik
- Responsive tasarim (mobil, tablet, masaustu)
- Karanlik/aydinlik mod destegi
- Gercek zamanli form dogrulama (Zod)
- Sunucu durumu onbellekleme (TanStack Query)
- Takili plan otomatik tespiti ve zaman asimi yonetimi (2 dakika)
- Web scraping ile market fiyat guncelleme (admin yetkisi)

---

## Teknoloji Yigini

### Frontend

| Teknoloji | Versiyon | Aciklama |
|---|---|---|
| **React** | 18.3+ | Kullanici arayuzu bilesen kutuphanesi |
| **TypeScript** | 5.6 | Tip guvenligi ve gelistirici deneyimi |
| **Vite** | 5.4 | Hizli gelistirme sunucusu ve paketleyici |
| **Tailwind CSS** | 3.4 | Utility-first CSS framework |
| **Shadcn/UI** | - | Radix UI tabanli erisebilir bilesen kutuphanesi |
| **Wouter** | 3.3 | Hafif istemci tarafi yonlendirme |
| **TanStack Query** | 5.60 | Sunucu durumu yonetimi ve veri onbellekleme |
| **React Hook Form** | 7.55 | Form durumu yonetimi |
| **Zod** | 3.24 | Calisma zamani tip dogrulama |
| **Recharts** | 2.15 | Grafik ve veri gorsellestirme |
| **Framer Motion** | 11.13 | Animasyon kutuphanesi |
| **Lucide React** | 0.453 | Ikon kutuphanesi |
| **date-fns** | 3.6 | Tarih islemleri (Turkce locale destegi) |
| **Embla Carousel** | 8.6 | Dokunmatik uyumlu karusel bileseni |

### Backend

| Teknoloji | Versiyon | Aciklama |
|---|---|---|
| **Node.js** | 20+ | JavaScript calisma ortami |
| **Express.js** | 4.21 | Web sunucu framework |
| **Drizzle ORM** | 0.39 | Tip guvenli PostgreSQL ORM |
| **PostgreSQL** | - | Iliskisel veritabani |
| **@neondatabase/serverless** | 0.10 | Neon PostgreSQL sunucusuz surucu |
| **OpenAI SDK** | 6.9 | GPT-4o-mini AI modeli entegrasyonu |
| **Stripe** | 18.5 | Odeme isleme ve abonelik yonetimi |
| **Passport.js** | 0.7 | Kimlik dogrulama middleware |
| **bcryptjs** | 3.0 | Sifre hashleme |
| **express-session** | 1.18 | Oturum yonetimi |
| **connect-pg-simple** | 10.0 | PostgreSQL oturum deposu |
| **Puppeteer Core** | 24.31 | Web scraping (basliksiz tarayici) |
| **Cheerio** | 1.1 | HTML ayristirma |
| **PDFKit** | 0.17 | PDF olusturma |

### Gelistirme Araclari

| Teknoloji | Aciklama |
|---|---|
| **tsx** | TypeScript dosyalarini dogrudan calistirma |
| **esbuild** | Sunucu kodu paketleme |
| **Drizzle Kit** | Veritabani sema yonetimi ve migration |
| **PostCSS + Autoprefixer** | CSS isleme |
| **@tailwindcss/typography** | Tipografi eklentisi |

---

## Proje Yapisi

```
AI-Destekli-Fitness-Program/
|
|-- client/                          # Frontend React uygulamasi
|   |-- src/
|   |   |-- components/
|   |   |   |-- ui/                  # Shadcn/UI temel bilesenleri (40+ bilesen)
|   |   |   |-- AppSidebar.tsx       # Yan menu navigasyonu
|   |   |   |-- Header.tsx           # Ust baslik bileseni
|   |   |   |-- Hero.tsx             # Ana sayfa hero bolumu
|   |   |   |-- Features.tsx         # Ozellikler bolumu
|   |   |   |-- Benefits.tsx         # Avantajlar bolumu
|   |   |   |-- Testimonials.tsx     # Kullanici yorumlari
|   |   |   |-- CTA.tsx              # Eylem cagrisi bolumu
|   |   |   |-- Footer.tsx           # Alt bilgi
|   |   |   |-- PlanWizard.tsx       # Diyet plani sihirbazi
|   |   |   |-- SubscribeButton.tsx  # Stripe abonelik butonu
|   |   |   |-- examples/            # Ornek bilesenler
|   |   |-- pages/
|   |   |   |-- Home.tsx             # Ana sayfa (landing page)
|   |   |   |-- Login.tsx            # Giris sayfasi
|   |   |   |-- Register.tsx         # Kayit sayfasi
|   |   |   |-- Dashboard.tsx        # Kullanici paneli
|   |   |   |-- MealPlan.tsx         # AI yemek plani
|   |   |   |-- Meals.tsx            # Ogun takibi
|   |   |   |-- Workouts.tsx         # Egzersiz takibi
|   |   |   |-- Profile.tsx          # Profil ve diyet tercihleri
|   |   |   |-- ShoppingList.tsx     # Alisveris listesi
|   |   |   |-- Subscription.tsx     # Abonelik planlari
|   |   |   |-- MarketProducts.tsx   # Market urunleri (admin)
|   |   |   |-- CreatePlan.tsx       # Plan olusturma sihirbazi
|   |   |   |-- Admin.tsx            # Admin paneli
|   |   |   |-- Blog.tsx             # Blog sayfasi
|   |   |   |-- About.tsx            # Hakkimizda
|   |   |   |-- FAQ.tsx              # Sikca sorulan sorular
|   |   |   |-- Programs.tsx         # Programlar
|   |   |   |-- Privacy.tsx          # Gizlilik politikasi
|   |   |   |-- Terms.tsx            # Kullanim sartlari
|   |   |   |-- Cookies.tsx          # Cerez politikasi
|   |   |-- hooks/
|   |   |   |-- useAuth.ts           # Kimlik dogrulama hook'u
|   |   |   |-- use-toast.ts         # Bildirim hook'u
|   |   |   |-- use-mobile.tsx       # Mobil algilama hook'u
|   |   |-- lib/
|   |   |   |-- queryClient.ts       # TanStack Query yapilandirmasi
|   |   |   |-- authUtils.ts         # Kimlik dogrulama yardimcilari
|   |   |   |-- utils.ts             # Genel yardimci fonksiyonlar
|   |   |-- App.tsx                  # Ana uygulama ve yonlendirme
|   |   |-- main.tsx                 # Uygulama giris noktasi
|   |   |-- index.css                # Global stiller ve tema degiskenleri
|   |-- index.html                   # HTML sablonu
|
|-- server/                          # Backend Express uygulamasi
|   |-- index.ts                     # Sunucu giris noktasi
|   |-- routes.ts                    # Tum API rotalari (1050+ satir)
|   |-- storage.ts                   # Veritabani CRUD islemleri (IStorage arayuzu)
|   |-- auth.ts                      # Kimlik dogrulama (Passport + bcrypt)
|   |-- db.ts                        # Drizzle ORM veritabani baglantisi
|   |-- openai.ts                    # OpenAI istemci yapilandirmasi
|   |-- stripeClient.ts              # Stripe istemci yapilandirmasi
|   |-- stripeService.ts             # Stripe abonelik islemleri
|   |-- setupStripeProducts.ts       # Stripe urun/fiyat olusturma
|   |-- webhookHandlers.ts           # Stripe webhook isleyicileri
|   |-- replitAuth.ts                # Replit Auth entegrasyonu
|   |-- static.ts                    # Statik dosya servisi
|   |-- vite.ts                      # Vite gelistirme sunucusu entegrasyonu
|   |-- lib/
|   |   |-- ai.ts                    # AI yemek plani olusturma (860+ satir)
|   |   |-- scraper.ts               # Market fiyat web scraping (557 satir)
|   |   |-- export.ts                # CSV/PDF dis aktarim
|
|-- shared/                          # Paylasilan tipler ve semalar
|   |-- schema.ts                    # Drizzle ORM veritabani semalari + Zod dogrulama
|
|-- data/
|   |-- scraped_products.json        # Web scraping ile alinan urun verileri
|
|-- script/
|   |-- build.ts                     # Production derleme betigi
|
|-- attached_assets/                 # Gorsel varliklar (hero, yemek, fitness resimleri)
|-- drizzle.config.ts                # Drizzle Kit yapilandirmasi
|-- tailwind.config.ts               # Tailwind CSS yapilandirmasi
|-- vite.config.ts                   # Vite yapilandirmasi
|-- tsconfig.json                    # TypeScript yapilandirmasi
|-- components.json                  # Shadcn/UI yapilandirmasi
|-- package.json                     # Proje bagimliliklari ve betikler
```

---

## Kurulum

### Gereksinimler

- **Node.js** 20 veya uzeri
- **npm** paket yoneticisi
- **PostgreSQL** veritabani (veya Neon Serverless PostgreSQL)

### Adimlar

1. **Projeyi klonlayin:**
   ```bash
   git clone https://github.com/Denizaltnr/AI-Destekli-Fitness-Program-.git
   cd AI-Destekli-Fitness-Program-
   ```

2. **Bagimliliklari yukleyin:**
   ```bash
   npm install
   ```

3. **Cevre degiskenlerini yapilandirin** (asagidaki bolume bakiniz)

4. **Veritabani semasini olusturun:**
   ```bash
   npm run db:push
   ```

5. **Gelistirme sunucusunu baslatin:**
   ```bash
   npm run dev
   ```

6. **Tarayicinizda acin:**
   ```
   http://localhost:5000
   ```

---

## Cevre Degiskenleri

Asagidaki cevre degiskenlerini `.env` dosyasinda veya ortam yapilandirmanizda tanimlayin:

| Degisken | Aciklama | Zorunlu |
|---|---|---|
| `DATABASE_URL` | PostgreSQL baglanti dizesi | Evet |
| `PGHOST` | PostgreSQL sunucu adresi | Evet |
| `PGPORT` | PostgreSQL port numarasi | Evet |
| `PGUSER` | PostgreSQL kullanici adi | Evet |
| `PGPASSWORD` | PostgreSQL sifresi | Evet |
| `PGDATABASE` | PostgreSQL veritabani adi | Evet |
| `SESSION_SECRET` | Express oturum sifresi | Evet |
| `OPENAI_API_KEY` | OpenAI API anahtari (AI plan icin) | Evet |
| `STRIPE_SECRET_KEY` | Stripe gizli anahtari | Evet |
| `STRIPE_PUBLISHABLE_KEY` | Stripe acik anahtari | Evet |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook dogrulama anahtari | Evet |
| `ADMIN_USER_IDS` | Admin kullanici ID'leri (virgul ile ayrilmis) | Hayir |

---

## Veritabani Semasi

Proje Drizzle ORM kullanmaktadir. Tum semalar `shared/schema.ts` dosyasinda tanimlanmistir.

### Tablolar

| Tablo | Aciklama |
|---|---|
| `users` | Kullanici hesaplari (e-posta, sifre hash, Google ID, profil resmi) |
| `sessions` | Express oturum deposu (connect-pg-simple) |
| `user_profiles` | Diyet tercihleri, hedefler, alerjiler, butce, market tercihleri, Stripe abonelik bilgileri |
| `meal_plans` | AI tarafindan olusturulan haftalik yemek planlari (durum: generating/active/error) |
| `plan_items` | Plan icerisindeki bireysel ogunler (kalori, makro, malzemeler, tarifler) |
| `shopping_lists` | Yemek planindan olusturulan alisveris listeleri |
| `meals` | Kullanicinin gunluk ogun girisleri |
| `workouts` | Egzersiz kayitlari (tur, sure, yakilan kalori) |
| `user_progress` | Kilo ve vucut yag orani gecmis verisi |
| `daily_logs` | Gunluk kalori, su tuketimi, egzersiz suresi |
| `blog_posts` | Blog yazilar |
| `newsletter_subscribers` | Bulten aboneleri |
| `analytics_events` | Kullanici etkilesim takibi |
| `market_products` | Web scraping ile alinan market urun/fiyat verileri |

Tum tablolar UUID birincil anahtar kullanmaktadir (`gen_random_uuid()`).

---

## API Endpointleri

### Kimlik Dogrulama

| Metod | Endpoint | Aciklama |
|---|---|---|
| `POST` | `/api/auth/register` | Yeni kullanici kaydi (e-posta + sifre) |
| `POST` | `/api/auth/login` | E-posta/sifre ile giris |
| `POST` | `/api/auth/logout` | Cikis yap |
| `GET` | `/api/auth/user` | Mevcut kullanici bilgisi |
| `GET` | `/api/login` | Replit Auth giris |
| `GET` | `/api/callback` | Replit Auth geri donus |

### Profil

| Metod | Endpoint | Aciklama |
|---|---|---|
| `GET` | `/api/profile` | Kullanici profilini getir |
| `PUT` | `/api/profile` | Profili guncelle (diyet tercihleri, alerjiler, butce) |

### Yemek Plani

| Metod | Endpoint | Aciklama |
|---|---|---|
| `GET` | `/api/plans` | Tum planlari listele |
| `GET` | `/api/plan?weekStart=YYYY-MM-DD` | Belirli haftanin planini getir |
| `POST` | `/api/plan/generate` | Yeni AI yemek plani olustur |
| `GET` | `/api/plan/:planId/items` | Plan ogunlerini getir |
| `PATCH` | `/api/plan/:planId/items/:itemId` | Ogun tamamlandi olarak isaretle |
| `DELETE` | `/api/plan/:planId` | Plani sil |

### Ogun Takibi

| Metod | Endpoint | Aciklama |
|---|---|---|
| `GET` | `/api/meals` | Tum ogunleri listele |
| `POST` | `/api/meals` | Yeni ogun ekle |
| `DELETE` | `/api/meals/:id` | Ogun sil |

### Egzersiz Takibi

| Metod | Endpoint | Aciklama |
|---|---|---|
| `GET` | `/api/workouts` | Tum antrenmanlari listele |
| `POST` | `/api/workouts` | Yeni antrenman ekle |
| `DELETE` | `/api/workouts/:id` | Antrenman sil |

### Ilerleme

| Metod | Endpoint | Aciklama |
|---|---|---|
| `GET` | `/api/progress` | Ilerleme gecmisini getir |
| `POST` | `/api/progress` | Yeni ilerleme kaydi ekle |

### Gunluk Loglar

| Metod | Endpoint | Aciklama |
|---|---|---|
| `GET` | `/api/daily-logs` | Gunluk loglari getir |
| `POST` | `/api/daily-logs` | Gunluk log kaydet |

### Alisveris Listesi

| Metod | Endpoint | Aciklama |
|---|---|---|
| `GET` | `/api/shopping/:planId` | Plan icin alisveris listesini getir |
| `GET` | `/api/shopping/:planId/export/csv` | CSV olarak indir |

### Stripe Odeme

| Metod | Endpoint | Aciklama |
|---|---|---|
| `POST` | `/api/stripe/create-checkout` | Stripe odeme oturumu olustur |
| `POST` | `/api/stripe/create-portal` | Stripe musteri portali |
| `GET` | `/api/stripe/subscription-status` | Abonelik durumu |
| `POST` | `/api/stripe/webhook/:uuid` | Stripe webhook |

### Admin

| Metod | Endpoint | Aciklama |
|---|---|---|
| `GET` | `/api/admin/stats` | Platform istatistikleri |
| `GET` | `/api/admin/users` | Kullanici listesi |
| `GET` | `/api/admin/events` | Analitik olaylari |
| `POST` | `/api/admin/scrape-products` | Market fiyat scraping baslat |
| `GET` | `/api/admin/market-products` | Market urunlerini getir |

---

## Sayfa Yapisi ve Yonlendirme

| Yol | Sayfa | Kimlik Dogrulama |
|---|---|---|
| `/` | Ana sayfa (landing page) | Hayir |
| `/giris` | Giris sayfasi | Hayir |
| `/kayit` | Kayit sayfasi | Hayir |
| `/dashboard` | Kullanici paneli | Evet |
| `/plan` | AI yemek plani | Evet |
| `/plan/olustur` | Plan olusturma sihirbazi | Evet |
| `/ogunler` | Ogun takibi | Evet |
| `/antrenmanlar` | Egzersiz takibi | Evet |
| `/profil` | Profil ve tercihler | Evet |
| `/alisveris` | Alisveris listesi | Evet |
| `/abonelik` | Abonelik planlari | Evet |
| `/admin` | Admin paneli | Evet (Admin) |
| `/market-urunleri` | Market urunleri | Evet (Admin) |
| `/hakkimizda` | Hakkimizda | Hayir |
| `/blog` | Blog | Hayir |
| `/sss` | Sikca sorulan sorular | Hayir |
| `/programlar` | Programlar | Hayir |
| `/gizlilik` | Gizlilik politikasi | Hayir |
| `/kullanim-sartlari` | Kullanim sartlari | Hayir |
| `/cerez-politikasi` | Cerez politikasi | Hayir |

---

## AI Entegrasyonu

### Yemek Plani Olusturma

Sistem OpenAI GPT-4o-mini modelini kullanarak kisisellestirilmis 7 gunluk yemek planlari olusturur.

**Isleme Akisi:**

1. Kullanici profil bilgilerini girer (kilo, boy, yas, cinsiyet, hedef, diyet turu, alerjiler, butce)
2. `POST /api/plan/generate` istegi gonderilir
3. Plan "generating" durumuyla veritabanina kaydedilir ve plan ID aninda doner
4. Arka planda AI istegi baslatilir (2 dakika zaman asimi)
5. AI yaniti alinir, plan ogunleri ve alisveris listesi olusturulur
6. Plan durumu "active" olarak guncellenir
7. Hata durumunda plan durumu "error" olarak isaretlenir

**AI Girdi Parametreleri:**
- Kilo, boy, yas, cinsiyet
- Hedef (kilo verme, kas yapma, koruma)
- Diyet turu (omnivore, vejetaryen, vegan, keto, pesketaryen)
- Ogun sikligi (gunluk kac ogun)
- Haftalik butce (TL)
- Tercih edilen marketler
- Alerjiler ve istenmeyen yiyecekler

**AI Cikti Formati:**
- 7 gunluk detayli yemek plani
- Her ogun icin: isim, aciklama, kalori, makrolar, malzemeler, tarif adimlari, hazirlama suresi
- Otomatik alisveris listesi (malzeme, miktar, tahmini fiyat)

**Hata Yonetimi:**
- 2 dakika zaman asimi (Promise.race ile)
- 5 dakikadan uzun "generating" durumundaki planlar otomatik "error" olarak isaretlenir
- Kullanici "Tekrar Dene" butonu ile yeni plan olusturabilir

---

## Odeme Sistemi

Stripe entegrasyonu ile iki abonelik katmani sunulmaktadir:

| Plan | Fiyat | Ozellikler |
|---|---|---|
| **Baslangic** | 149 TL/ay | Temel AI yemek plani, ogun takibi, egzersiz takibi |
| **Pro** | 299 TL/ay | Gelismis AI planlari, oncelikli destek, ek ozellikler |

**Stripe Isleme Akisi:**
1. Kullanici plan secer ve Stripe Checkout'a yonlendirilir
2. Basarili odeme sonrasi webhook tetiklenir
3. Kullanici profili abonelik bilgileriyle guncellenir
4. Stripe Customer Portal ile abonelik yonetimi

---

## Market Fiyat Sistemi

### Desteklenen Marketler
- **BIM** - bim.com.tr
- **A101** - a101.com.tr
- **Migros** - migros.com.tr
- **SOK** - sokmarket.com.tr
- **CarrefourSA** - carrefoursa.com

### Fiyat Eslestirme Ozellikleri
- Puppeteer Core ve Cheerio ile web scraping
- Turkce karakter normalizasyonu (ASCII donusumu)
- Kelime siniri regex ile kesin eslestirme (orn: "bal" artik "baldo pirinc" ile eslesmiyor)
- Veritabaninda dogrulanmis fiyatlar icin `priceAvailable` bayragi
- Fiyati bulunmayan urunler icin kullaniciya uyari gosterimi
- CSV dis aktariminda "Fiyat Mevcut" sutunu

### Malzeme Alias Sistemi
- Sadece gercek esdeger eslestirmeler (orn: "domates" = "domates", "sarimsak" = "sarImsak")
- Yanlis ikameler temizlenmis (orn: "kekik" artik "maydanoz" ile eslestirilmiyor)

---

## Admin Paneli

Admin yetkisine sahip kullanicilar (`ADMIN_USER_IDS` cevre degiskeni) icin ek ozellikler:

- **Platform Istatistikleri**: Toplam kullanici, aktif abonelikler, olusturulan plan sayisi
- **Kullanici Yonetimi**: Tum kayitli kullanicilarin listesi
- **Analitik Olaylari**: Kullanici etkilesim takibi
- **Market Urunleri**: Web scraping ile fiyat guncelleme, urun listesi goruntuleme
- **Fiyat Scraping**: Admin panelinden tek tusla tum marketlerden guncel fiyat cekme

---

## Gelistirme Komutlari

```bash
# Gelistirme sunucusunu baslat (frontend + backend ayni portta)
npm run dev

# Production derlemesi olustur
npm run build

# Production sunucusunu baslat
npm start

# TypeScript tip kontrolu
npm run check

# Veritabani semasini senkronize et
npm run db:push
```

---

## Responsive Tasarim

Uygulama tum ekran boyutlarinda optimize edilmistir:

| Cihaz | Genislik | Ozellikler |
|---|---|---|
| Mobil | < 768px | Cekmeceli yan menu, tek sutun duzen |
| Tablet | 768px - 1024px | Daraltilabilir yan menu |
| Masaustu | > 1024px | Tam yan menu, cok sutunlu duzen |

---

## Lisans

Bu proje MIT lisansi altinda lisanslanmistir.

---

## Katkida Bulunma

Katkilerinizi bekliyoruz! Pull request gondermekten cekinmeyin.

1. Projeyi forklayIn
2. Ozellik dalinizi olusturun (`git checkout -b ozellik/yeni-ozellik`)
3. Degisikliklerinizi commitleyin (`git commit -m 'Yeni ozellik eklendi'`)
4. Daliniza pushlayIn (`git push origin ozellik/yeni-ozellik`)
5. Pull request acin

---

## Iletisim

Sorulariniz icin lutfen GitHub issue acin.
