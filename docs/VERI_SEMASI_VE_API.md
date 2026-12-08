# Veri Şeması (Tam Veri + Konum Sözleşmesi) ve API Uç Noktaları

Bu doküman, Wikipedia sayfasındaki **tüm verileri konum ve koordinatlara (`lat`, `lng`, `district`, `address`) kadar** eksiksiz taşıyan ortak JSON sözleşmesini tanımlar.

---

## 1. `public/data/kurumlar.json` Yapısı

```json
{
  "meta": {
    "sourceUrl": "https://tr.wikipedia.org/wiki/Kategori:Ankara_ili_merkezli_kamu_kurumlar%C4%B1",
    "generatedAt": "2026-12-08T20:00:00Z",
    "totalCount": 1,
    "categoryCount": 1
  },
  "kurumlar": [
    {
      "id": 28423,
      "wikidataId": "Q1226668",
      "slug": "diyanet-isleri-baskanligi",
      "name": "Diyanet İşleri Başkanlığı",
      "shortName": "DİB",
      "category": "Başkanlık",
      "sourceCategory": "Doğrudan Madde",
      "status": "Aktif",
      "summary": "Türkiye'de İslam dininin inanç, ibadet ve ahlak esasları ile ilgili işleri yürütmekle görevli anayasal kurum.",
      "fullText": "Kurum hakkındaki Wikipedia tam metni...",
      "sections": [
        {
          "title": "Tarihçe",
          "content": "3 Mart 1924 tarihinde kurulmuştur..."
        }
      ],
      "logoUrl": "https://upload.wikimedia.org/wikipedia/commons/thumb/...",
      "images": [
        "https://upload.wikimedia.org/wikipedia/commons/thumb/..."
      ],
      "wikipediaUrl": "https://tr.wikipedia.org/wiki/Diyanet_%C4%B0%C5%9Fleri_Ba%C5%9Fkanl%C4%B1%C4%9F%C4%B1",
      "website": "https://www.diyanet.gov.tr",
      "founded": "3 Mart 1924",
      "dissolved": null,
      "leader": "Ali Erbaş",
      "parentInstitution": "Türkiye Cumhuriyeti Cumhurbaşkanlığı",
      "budget": "91,8 milyar ₺",
      "employees": "140.000+",
      "motto": null,
      "phone": null,
      "email": null,
      "location": {
        "city": "Ankara",
        "district": "Çankaya",
        "address": "Üniversiteler Mah. Dumlupınar Bulv. No:147/A Çankaya, Ankara",
        "lat": 39.90651111,
        "lng": 32.76100556,
        "coordinateSource": "wikipedia",
        "googleMapsUrl": "https://www.google.com/maps/search/?api=1&query=39.90651111,32.76100556",
        "openStreetMapUrl": "https://www.openstreetmap.org/?mlat=39.90651111&mlon=32.76100556#map=16/39.90651111/32.76100556"
      },
      "wikipediaCategories": [
        "Ankara ili merkezli kamu kurumları",
        "1924'te kurulan kuruluşlar"
      ],
      "infoboxRaw": {
        "kuruluş": "3 Mart 1924",
        "tür": "Devlet kurumu",
        "genel merkez": "Üniversiteler Mah. Dumlupınar Bulv. No:147/A Çankaya, Ankara",
        "yönetici": "Ali Erbaş",
        "resmî ağ sayfası": "diyanet.gov.tr"
      }
    }
  ]
}
```

---

## 2. Tüm Alanların Açıklaması

### Temel & İçerik Alanları
| Alan | Tip | Açıklama |
| :--- | :--- | :--- |
| `id` | `number` | Wikipedia `pageid` |
| `wikidataId` | `string \| null` | Bağlı Wikidata kimliği (`Q...`) |
| `slug` | `string` | URL dostu kısa ad |
| `name` | `string` | Kurum resmi adı |
| `shortName` | `string \| null` | Kısaltma (`TÜBİTAK`, `ÖSYM`, `AFAD` vb.) |
| `category` | `string` | Otomatik kategori (`Bakanlık`, `Başkanlık`, `Genel Müdürlük`, `Kurul / Üst Kurul`, `Araştırma ve Bilim Kurumu`, `Diğer Kamu Kurumu`) |
| `sourceCategory` | `string` | Doğrudan madde mi yoksa alt kategoriden mi (`Kategori:...`) geldiği |
| `status` | `string` | `"Aktif"` veya `"Mülga / Kapandı"` |
| `summary` | `string` | Giriş özeti |
| `fullText` | `string` | Wikipedia sayfasının temizlenmiş tam düz metni |
| `sections` | `Array<{ title: string, content: string }>` | Sayfadaki alt başlıklar (`Tarihçe`, `Görevleri`, `Bağlı Birimler` vb.) |
| `logoUrl` | `string \| null` | Ana logo / temsilî görsel URL'i |
| `images` | `string[]` | Sayfada yer alan tüm görsellerin URL listesi |
| `wikipediaUrl` | `string` | Türkçe Wikipedia sayfa linki |
| `website` | `string \| null` | Resmi kurum web sitesi |
| `founded` | `string \| null` | Kuruluş tarihi |
| `dissolved` | `string \| null` | Varsa fesih / kapanış tarihi |
| `leader` | `string \| null` | Başkan / Genel Müdür |
| `parentInstitution` | `string \| null` | Bağlı olduğu üst kurum / bakanlık |
| `budget` | `string \| null` | Varsa bütçe bilgisi |
| `employees` | `string \| null` | Varsa çalışan / personel sayısı |
| `motto` | `string \| null` | Varsa slogan / motto |
| `phone` | `string \| null` | Varsa telefon bilgisi |
| `email` | `string \| null` | Varsa e-posta bilgisi |
| `wikipediaCategories` | `string[]` | Sayfanın Wikipedia'daki kategori etiketleri |
| `infoboxRaw` | `Record<string, string>` | Infobox tablosundaki **tüm satırların** kayıpsız ham hali |

### Konum Paketi (`location`)
| Alt Alan | Tip | Açıklama |
| :--- | :--- | :--- |
| `location.city` | `string` | Varsayılan `"Ankara"` |
| `location.district` | `string \| null` | Adresten veya Nominatim'den tespit edilen ilçe (`Çankaya`, `Yenimahalle`, `Altındağ` vb.) |
| `location.address` | `string \| null` | Infobox veya OpenStreetMap'ten alınan tam açık adres |
| `location.lat` | `number \| null` | Enlem (Latitude) |
| `location.lng` | `number \| null` | Boylam (Longitude) |
| `location.coordinateSource` | `"wikipedia" \| "wikidata" \| "nominatim" \| null` | Koordinatın nereden bulunduğu |
| `location.googleMapsUrl` | `string` | Doğrudan Google Haritalar konumu (veya adres/isim araması) |
| `location.openStreetMapUrl` | `string \| null` | Koordinat varsa OpenStreetMap harita linki |

---

## 3. `public/data/meta.json` Yapısı

```json
{
  "sourceUrl": "https://tr.wikipedia.org/wiki/Kategori:Ankara_ili_merkezli_kamu_kurumlar%C4%B1",
  "generatedAt": "2026-12-08T20:00:00Z",
  "totalCount": 110,
  "activeCount": 96,
  "defunctCount": 14,
  "withWebsiteCount": 85,
  "withLogoCount": 78,
  "withCoordinatesCount": 92,
  "categories": {
    "Başkanlık": 22,
    "Genel Müdürlük": 25
  },
  "districts": {
    "Çankaya": 64,
    "Yenimahalle": 12,
    "Altındağ": 9
  }
}
```

---

## 4. Vercel API Uç Noktaları ve Query Filtreleri

| Endpoint | Açıklama | Query Parametreleri |
| :--- | :--- | :--- |
| `GET /data/kurumlar.json` | Tüm veriyi (bölümler + konum + ham infobox) tek seferde statik CDN'den döndürür | Yok |
| `GET /api/kurumlar` | Arama ve filtreleme destekli API | `?q=`, `?category=`, `?status=`, `?district=`, `?hasCoordinates=true`, `?compact=true` (ağır `fullText`/`sections` hariç hafif liste), `?limit=`, `?page=` |
| `GET /api/kurumlar/[slug]` | Tek kurumun tüm detaylarını + konumunu + infobox'ını döndürür | Yok |
