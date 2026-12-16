# Beyza İçin Tasarım ve Web Entegrasyon Planı (Adıyaman İl Eklemesi)

Bu plan, **Ankara** verilerinin canlı bağlantısını **hiç bozmadan**, backend tarafından üretilen **Adıyaman** resmi kurum verilerinin Next.js arayüzüne ve API rotalarına eklenmesi için Beyza'nın yapacağı tasarım ve geliştirme adımlarını içerir.

---

## 1. Mevcut Durum ve Kırmızı Çizgi (Ankara Bağlantısı Korunur)

- **Ankara dosyalarına dokunulmadı:** `public/data/kurumlar.json` (102 kurum) ve `public/data/meta.json` olduğu gibi korunmaktadır.
- **Yeni Adıyaman backend çıktıları hazır:**
  - `public/data/adiyaman-kurumlar.json` (20 il merkezi kurumu — ilçeler hariç, kaynak: `https://www.adiyaman.gov.tr/hizmet-birimleri`)
  - `public/data/adiyaman-meta.json` (20 aktif kurum, 17 görsel/logo, 7 OpenStreetMap Nominatim koordinatı, 4 kategori: `İl Müdürlüğü`, `Defterdarlık`, `Komutanlık`, `İl Müftülüğü`)
- **Ortak Şema:** Adıyaman JSON dosyaları, Ankara ile **%100 aynı `Kurum` ve `KurumDataset` şemasına** sahiptir (`id` değerleri çakışmayı önlemek için `20000000+` aralığındadır; `location.city = "Adıyaman"`, `location.district = "Merkez"` şeklindedir).
- **Geriye Dönük Uyumluluk Kuralı:** `GET /api/kurumlar` parametresiz çağrıldığında **varsayılan olarak Ankara** döndürmeye devam etmelidir; böylece yayındaki Android Retrofit istemcisi ve mevcut bağlantılar kesinlikle bozulmaz.

---

## 2. Beyza'nın Sahiplendiği Dosyalarda Yapılacak Teknik Güncellemeler

*(Bkz. `CONTRIBUTING.md` — Beyza yalnızca kök yapılandırma ve `src/` dosyalarını düzenler.)*

### A. `next.config.ts` — Görsel Domain İzni
Adıyaman kurum görselleri `www.adiyaman.gov.tr` üzerinden geldiği için `images.remotePatterns` listesine eklenmelidir:
```ts
images: {
  remotePatterns: [
    { protocol: "https", hostname: "upload.wikimedia.org" },
    { protocol: "https", hostname: "www.adiyaman.gov.tr" },
  ],
},
```

### B. `src/lib/kurumService.ts` — Çoklu İl Veri Okuma
- `CityFilter = "ankara" | "adiyaman" | "all"` tipi ekle.
- `getKurumDataset(city: CityFilter = "ankara")`:
  - `"ankara"` (varsayılan) → `public/data/kurumlar.json`
  - `"adiyaman"` → `public/data/adiyaman-kurumlar.json`
  - `"all"` → iki veri setinin `kurumlar` dizilerini birleştirir.
- `filterKurumlar` içine opsiyonel `city?: string` filtresi ekle (`item.location?.city`).

### C. `src/app/api/kurumlar/route.ts` ve `[slug]/route.ts`
- `GET /api/kurumlar`:
  - `?city=ankara` (varsayılan — mevcut uygulama bağlantısını korur)
  - `?city=adiyaman` (Adıyaman il kurumlarını döndürür)
  - `?city=all` (Ankara + Adıyaman birleşik liste)
- `GET /api/kurumlar/[slug]`:
  - Tekil kurum aramasında `getKurumDataset("all")` içinde ara; böylece `/api/kurumlar/adiyaman-defterdarligi` veya `/api/kurumlar/il-emniyet-mudurlugu` istekleri de doğrudan çalışır.

---

## 3. Tasarım ve UI Planı (`TEMA_VE_TASARIM.md` ile Birebir Uyumlu)

Mevcut renk token'ları (`--bg-primary: #00082D / #F2F4FF`, `--bg-card: #0D1C4D / #FFFFFF`, `--bg-elevated: #15275A / #E7EBF7`, `--accent-primary: #1E336E / #15275A`) korunarak şu arayüz iyileştirmeleri yapılmalıdır:

### 1) İl Seçici (Segmented Pill / Sekme Barı)
- **Konum:** `Navbar` altı veya `KurumFilterBar` hemen üstü (`src/app/page.tsx`).
- **Seçenekler:**
  - `Ankara (06)` — varsayılan seçili
  - `Adıyaman (02)`
  - `Tümü`
- **Tasarım:**
  - Kapsayıcı: `rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-1.5 inline-flex gap-1`
  - Aktif sekme: `bg-[var(--accent-primary)] text-[var(--accent-text)] font-semibold rounded-xl px-4 py-2`
  - Pasif sekme: `text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] rounded-xl px-4 py-2`
- **Davranış:** İl sekmesi değiştiğinde ilgili statik JSON (`/data/kurumlar.json` veya `/data/adiyaman-kurumlar.json`, `"Tümü"` için her ikisi paralel fetch) yüklenir ve `selectedCategory` ile `selectedDistrict` `"Tümü"` değerine sıfırlanır.

### 2) `Navbar.tsx` Dinamik Başlık ve Alt Bilgi
- Sabit `"Ankara Merkezli Resmi Kurumlar"` metni seçili ile göre güncellenir:
  - Ankara → `"Ankara Merkezli Resmi Kurumlar (102 Kayıt)"`
  - Adıyaman → `"Adıyaman İl Merkezi Resmi Kurumları (20 Kayıt)"`
  - Tümü → `"Ankara & Adıyaman Resmi Kurumları (122 Kayıt)"`
- Sağdaki `JSON API` butonu seçili il Adıyaman ise `/api/kurumlar?city=adiyaman` adresini açabilir.

### 3) `KurumCard.tsx` Dinamik Şehir & Kaynak Etiketi
- **Sabit `"Ankara"` metnini kaldır:**
  - Konum satırında `${kurum.location.district}, ${kurum.location.city}` göster (ör. `Merkez, Adıyaman` veya `Çankaya, Ankara`).
- **Tümü sekmesinde İl Rozeti:** Kartın üst rozet alanına küçük bir il rozeti eklenebilir (`06 Ankara` / `02 Adıyaman`).
- **Kaynak Butonu Etiketi:**
  - `kurum.location.city === "Adıyaman"` ise kart altındaki `"Wiki"` linki `"Valilik"` (veya `"Resmî Kaynak"`) olarak gösterilir ve `kurum.wikipediaUrl` (`https://www.adiyaman.gov.tr/...`) açılır.
- **Yönetici / Kurum Görseli:** `logoUrl` null olan 3 Adıyaman kurumunda (`İl Emniyet`, `İl Jandarma`, `SGK`) mevcut `Landmark` ikon fallback'i aynen korunur.

### 4) `KurumDetailModal.tsx` Detay Zenginleştirmeleri
- **Adres satırı:** Sabit `"Ankara"` yerine `kurum.location?.address || "${kurum.location?.district ?? 'Merkez'}, ${kurum.location?.city}"` kullan.
- **Yönetici ve Ünvanı:** Adıyaman kayıtlarında `kurum.leader` (örn. `Uzm. Dr. Cengiz YORULMAZ`) ve `infoboxRaw["yönetici ünvanı"]` (örn. `Adıyaman İl Sağlık Müdürü`) hazır gelir; modal içindeki yönetici alanında ünvanıyla birlikte gösterilebilir.
- **Bölüm Başlığı:** `"Wikipedia Bölümleri"` yerine dinamik başlık kullan: `city === "Adıyaman" ? "Görev ve Hizmet Bölümleri" : "Wikipedia Bölümleri"`.
- **Hizmet Standartları PDF Butonu:** Eğer `kurum.infoboxRaw?.["hizmet standartları"]` varsa (çoğu Adıyaman kurumunda PDF linki mevcut), alt aksiyon butonlarına **"Hizmet Standartları (PDF)"** butonu ekle.

### 5) `ApiDocsBanner.tsx` Güncellemesi
- Açıklamada hem Ankara (`/api/kurumlar`, `/data/kurumlar.json`) hem Adıyaman (`/api/kurumlar?city=adiyaman`, `/data/adiyaman-kurumlar.json`) uçlarının örnek olarak gösterilmesi.

---

## 4. Beyza İçin Adım Adım Uygulama & Doğrulama Sırası

1. `git checkout main && git pull --rebase origin main` ile Adıyaman JSON dosyalarını ve bu planı çek.
2. `next.config.ts`, `src/lib/kurumService.ts`, `src/app/api/kurumlar/route.ts` ve `[slug]/route.ts` dosyalarını güncelle.
3. `Navbar`, `KurumCard`, `KurumDetailModal`, `ApiDocsBanner` ve `page.tsx` bileşenlerine il seçici + dinamik şehir desteğini uygula.
4. Yerel test (`npm run dev`):
   - `http://localhost:3000` → Varsayılan Ankara verisi sorunsuz açılıyor mu?
   - `Adıyaman (02)` sekmesi → 20 kurum, filtreler, yönetici ve Google Maps/OSM harita linkleri çalışıyor mu?
   - `http://localhost:3000/api/kurumlar` → Ankara (102 kayıt) dönüyor mu?
   - `http://localhost:3000/api/kurumlar?city=adiyaman` → Adıyaman (20 kayıt) dönüyor mu?
5. `npm run build` ile sıfır hata doğrula ve `src/` + `next.config.ts` değişikliklerini `main`'e pushla.
