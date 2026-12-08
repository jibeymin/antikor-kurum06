# GitHub `main` Dalı Çalışma ve Katkı Kuralları (Sen & Beyza)

Bu projede tüm geliştirme doğrudan **`main`** ana dalı üzerinde yürütülür. İki kişinin aynı anda `main` dalında çakışma (merge conflict) yaşamadan güvenle çalışabilmesi için aşağıdaki kurallar zorunludur.

---

## 1. Kesin Dosya Sahipliği (Çakışmasız Bölge)

### Sen (Geliştirici 1) — Yalnızca şu dosya/klasörleri düzenler:
- `.gitignore`
- `.github/workflows/update-kurumlar.yml`
- `bot/*` (`requirements.txt`, `config.py`, `scraper.py`, `parser.py`, `exporter.py`, `main.py`)
- `public/data/*` (`kurumlar.json`, `meta.json`)
- `android-sample/*` (`build.gradle.kts`, `model/`, `network/`, `repository/`, `viewmodel/`, `ui/`)

### Beyza (Geliştirici 2) — Yalnızca şu dosya/klasörleri düzenler:
- `package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `vercel.json`
- `src/types/*`
- `src/lib/*`
- `src/app/*` (sayfalar, `globals.css` ve `/api/kurumlar` route'ları)
- `src/components/*`

> **Kural:** Karşı tarafın klasöründeki bir dosyada değişiklik gerekiyorsa kendi elinizle düzenlemek yerine ekip arkadaşınıza söyleyin.

---

## 2. Her Çalışma Oturumundaki Zorunlu Git Akışı (`main`)

```bash
# 1. Bilgisayarı açtığında önce main'i güncelle
git checkout main
git pull --rebase origin main

# 2. Yalnızca kendi dosyalarını düzenle ve test et
# ...

# 3. Sadece kendi değiştirdiğin dosyaları ekle (git add . yerine klasör ver!)
git add bot/ public/data/    # (Sen için örnek)
# veya
git add src/ package.json    # (Beyza için örnek)

# 4. Commit at
git commit -m "feat(bot): konum ve koordinat cekimi eklendi"

# 5. Push öncesi diğer kişinin commitlerini rebase ile al, sonra pushla
git pull --rebase origin main
git push origin main
```

---

## 3. Commit Mesajı Standardı

- `chore: ...` — İlk kurulum, `.gitignore`, config ayarları
- `feat(bot): ...` — Bot ve konum/veri çekme geliştirme
- `data: ...` — `public/data/kurumlar.json` ve `meta.json` güncellemeleri
- `feat(api): ...` — Next.js API uç noktaları
- `feat(web): ...` — Arayüz, harita linkleri ve Dark/Light tema
- `feat(android): ...` — Android Retrofit ve Compose ekranı
- `fix(...): ...` — Hata düzeltmeleri
