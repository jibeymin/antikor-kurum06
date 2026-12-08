# GitHub İş Bölümü, `main` Dalı İş Akışı ve En İnce Detayına Kadar Adım Listesi

Bu doküman, **Sen** ve **Beyza**'nın doğrudan **`main` ana dalında** çalışarak projeyi sıfırdan canlıya (Vercel + Android Retrofit) alana kadar **sırasıyla ne yapmanız gerektiğini** adım adım anlatır.

---

## 1. Eşit (50 / 50) Görev ve Dosya Paylaşımı

| Alan | Sen (Geliştirici 1) | Beyza (Geliştirici 2) |
| :--- | :--- | :--- |
| **Dosya Sayısı** | 15 dosya (`.gitignore`, `.yml`, 6 bot, 2 data, 7 Android) | 19 dosya (5 config, 2 lib/type, 5 app/api, 7 component) |
| **Teknik Odak** | Python Bot (Wikipedia + Wikidata + Nominatim Konum), JSON Üretimi, GitHub Actions, Android Retrofit + Harita Intent | Next.js App Router, REST API + Filtreleme, Dark/Light Tema Sistemi, Kurum & Konum Kartları, Vercel Deploy |
| **Çakışma Riski** | **%0** — Dokunulan hiçbir dosya kesişmez | **%0** — Dokunulan hiçbir dosya kesişmez |

---

## 2. Sıfırdan Başlangıç: Adım Adım Yapılacaklar

### AŞAMA 1 — Repo İlk Kurulumu (Sadece SEN Yapacaksın)

1. Proje kökündeki boş `.gitignore` dosyasını aç ve içine şu içeriği yapıştırıp kaydet:

```gitignore
# Node.js / Next.js
node_modules/
.next/
out/
npm-debug.log*
yarn-debug.log*
pnpm-debug.log*
.vercel/
.env
.env*.local

# Python / Bot
bot/.venv/
bot/venv/
__pycache__/
*.py[cod]
*.egg-info/
.pytest_cache/

# Android / Gradle
android-sample/.gradle/
android-sample/build/
*.iml
.idea/
local.properties

# OS
.DS_Store
Thumbs.db
```

2. PowerShell veya terminalde `d:\Antikor-Ankara\Antikor-Kurum-06` klasöründe şu komutları sırayla çalıştır:

```bash
git init
git branch -M main
git add .
git commit -m "chore: proje dosya iskeleti ve rehber dokumanlar hazirlandi"
```

3. GitHub'da `Antikor-Kurum-06` adında **boş** bir repository oluştur (README veya `.gitignore` tikleme, boş olsun).
4. GitHub'ın verdiği remote adresini bağlayıp `main` dalını gönder:

```bash
git remote add origin https://github.com/jibeymin/antikor-kurum06.git
git push -u origin main
```

5. GitHub repo sayfasında **Settings -> Collaborators -> Add people** bölümünden **Beyza'nın GitHub kullanıcı adını** ekle (Beyza mailinden veya GitHub bildiriminden daveti kabul etsin).

---

### AŞAMA 2 — İlk Kodlama Turu (Sen ve Beyza AYNI ANDA Başlar)

#### SENİN YAPACAKLARIN (Aşama 2):
1. `git pull --rebase origin main` çalıştır.
2. [BOT_VE_VERI_REHBERI.md](BOT_VE_VERI_REHBERI.md) dokümanını aç ve sırasıyla şu 6 dosyayı doldur:
   - `bot/requirements.txt`
   - `bot/config.py`
   - `bot/scraper.py` (Wikipedia + Wikidata + koordinat çekimi)
   - `bot/parser.py` (Tüm infobox, bölüm, ilçe, adres, koordinat + Nominatim geocoding)
   - `bot/exporter.py`
   - `bot/main.py`
3. Sanal ortam kurup botu çalıştır:
   ```powershell
   cd bot
   python -m venv .venv
   .\.venv\Scripts\Activate.ps1
   pip install -r requirements.txt
   cd ..
   python -m bot.main
   ```
4. `public/data/kurumlar.json` ve `public/data/meta.json` dosyalarının dolduğunu ve içinde `location` (`lat`, `lng`, `district`, `address`) ile `infoboxRaw` alanlarının geldiğini gözünle kontrol et.
5. Sadece kendi dosyalarını `main`'e gönder:
   ```bash
   git add bot/ public/data/
   git commit -m "feat(bot): wikipedia kurum ve konum verisi cekildi"
   git pull --rebase origin main
   git push origin main
   ```

#### BEYZA'NIN YAPACAKLARI (Aşama 2 — Seninle Aynı Anda):
1. Kendi bilgisayarında projeyi klonla:
   ```bash
   git clone https://github.com/jibeymin/antikor-kurum06.git
   cd antikor-kurum06
   ```
2. [WEB_VE_VERCEL_REHBERI.md](WEB_VE_VERCEL_REHBERI.md) dokümanındaki sırayla önce şu 5 ayar dosyasını doldur:
   - `package.json`
   - `tsconfig.json`
   - `next.config.ts`
   - `postcss.config.mjs`
   - `vercel.json`
3. Terminalde `npm install` çalıştırarak paketleri kur.
4. [TEMA_VE_TASARIM.md](TEMA_VE_TASARIM.md) dosyasındaki renk paletini `src/app/globals.css` dosyasına yaz.
5. Tip ve servis dosyalarını doldur:
   - `src/types/kurum.ts`
   - `src/lib/kurumService.ts`
   - `src/app/api/kurumlar/route.ts`
   - `src/app/api/kurumlar/[slug]/route.ts`
6. Eğer Sen henüz `kurumlar.json` dosyasını pushlamadıysa, test için [VERI_SEMASI_VE_API.md](VERI_SEMASI_VE_API.md) içindeki örnek JSON'ı geçici olarak kullanabilirsin (ama **pushlama**, çünkü `public/data/` Sen'de!). Sen pushladığında `git pull --rebase origin main` yapınca gerçek veriler otomatik gelecek.
7. Arayüz bileşenlerini (`src/components/*.tsx`), `src/app/layout.tsx` ve `src/app/page.tsx` dosyalarını yaz, `npm run dev` ile `http://localhost:3000` üzerinden Dark & Light modları, ilçe/kategori filtrelerini ve modal içindeki harita/konum bilgilerini test et.
8. Hata olmadığından emin olmak için `npm run build` çalıştır.
9. Yalnızca kendi dosyalarını `main`'e gönder:
   ```bash
   git add package.json tsconfig.json next.config.ts postcss.config.mjs vercel.json src/
   git commit -m "feat(web): nextjs arayuz, api rotalari ve dark-light tema eklendi"
   git pull --rebase origin main
   git push origin main
   ```
   *(Not: `npm install` sonrası oluşan `package-lock.json` dosyasını da Beyza eklemeli: `git add package-lock.json`.)*

---

### AŞAMA 3 — Vercel Yayını & Otomasyon + Android Retrofit

#### BEYZA'NIN YAPACAKLARI (Aşama 3 — Vercel Canlıya Alma):
1. İkiniz de Aşama 2'yi `main`'e gönderdikten sonra `git pull --rebase origin main` yapıp son halini doğrula (`npm run build`).
2. [vercel.com](https://vercel.com) hesabına GitHub ile giriş yap -> **Add New Project** -> `Antikor-Kurum-06` reposunu seç -> **Deploy** butonuna bas.
3. Canlı URL'i (`https://antikor-kurum-06.vercel.app` gibi) aldıktan sonra tarayıcıda şu 3 adresi test et ve URL'i ekip arkadaşına paylaş:
   - `https://<SENIN-VERCEL-URL>/`
   - `https://<SENIN-VERCEL-URL>/data/kurumlar.json`
   - `https://<SENIN-VERCEL-URL>/api/kurumlar?district=Çankaya`

#### SENİN YAPACAKLARIN (Aşama 3 — Otomasyon + Android Retrofit):
1. `.github/workflows/update-kurumlar.yml` dosyasını aşağıdaki YAML ile doldurup `main`'e gönder (böylece bot her Pazartesi otomatik çalışıp yeni veri varsa `main`'e commit atar ve Vercel otomatik güncellenir).
2. Beyza'dan gelen canlı Vercel URL'ini alarak [ANDROID_RETROFIT_REHBERI.md](ANDROID_RETROFIT_REHBERI.md) dokümanındaki 7 dosyayı (`android-sample/*`) doldur.
3. Android Studio'da test et, kurum listesinden bir kuruma tıklandığında enlem/boylam varsa Google Maps / Harita uygulamasının doğrudan koordinata açıldığını doğrula.
4. `main`'e gönder:
   ```bash
   git add .github/ android-sample/
   git commit -m "feat(android): retrofit entegrasyonu, harita konumu ve github actions eklendi"
   git pull --rebase origin main
   git push origin main
   ```

---

## 3. GitHub Actions Otomasyonu: `.github/workflows/update-kurumlar.yml`

```yaml
name: Wikipedia Kurum Verilerini Guncelle

on:
  schedule:
    # Her Pazartesi UTC 06:00 (Türkiye saati 09:00)
    - cron: "0 6 * * 1"
  workflow_dispatch: # GitHub Actions sekmesinden tek tıkla manuel çalıştırma

permissions:
  contents: write

jobs:
  scrape-and-commit:
    runs-on: ubuntu-latest

    steps:
      - name: Depoyu Cek
        uses: actions/checkout@v4

      - name: Python 3.12 Kur
        uses: actions/setup-python@v5
        with:
          python-version: "3.12"
          cache: "pip"
          cache-dependency-path: "bot/requirements.txt"

      - name: Bot Bagimliliklarini Yukle
        run: |
          python -m pip install --upgrade pip
          pip install -r bot/requirements.txt

      - name: Wikipedia Botunu Calistir
        run: |
          python -m bot.main

      - name: Degisiklik Varsa Main Dalina Commit Et
        run: |
          git config user.name "github-actions[bot]"
          git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
          git add public/data/kurumlar.json public/data/meta.json
          if git diff --staged --quiet; then
            echo "Veride degisiklik yok."
          else
            git commit -m "data: wikipedia kurum ve konum verileri guncellendi"
            git push origin main
          fi
```
