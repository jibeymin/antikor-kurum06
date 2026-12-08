# Antikor-Kurum-06 — Ankara Kamu Kurumları Botu, API & Web Platformu

Bu proje, [Wikipedia: Ankara ili merkezli kamu kurumları](https://tr.wikipedia.org/wiki/Kategori:Ankara_ili_merkezli_kamu_kurumlar%C4%B1) kategorisindeki tüm resmi kurumların **özet, tam metin/bölümler, infobox verileri, logoları, web siteleri, ilçe/adres ve enlem-boylam (koordinat) konum bilgilerine kadar** tüm verilerini çeken bir **Python Bot**, bunları JSON/REST API olarak sunan ve Dark/Light temalı arayüzde harita bağlantılarıyla gösteren **Next.js (Vercel)** web sitesi ve **Android (Retrofit)** + harici proje entegrasyon modülünü içerir.

> **Not:** Tüm kod dosyaları boş şablon olarak bırakılmıştır. Sen ve Beyza doğrudan **`main` ana dalında**, eşit iş bölümüyle (50/50) geliştirme yapabilmeniz için aşağıdaki `.md` rehberleri en ince detayına kadar hazırlanmıştır.

---

## Eşit İş Bölümü (50 / 50 — `main` Dalı Üzerinde Çakışmasız)

| Geliştirici | Sorumluluk Alanı (Sahiplenilen Dosyalar) | Adım Adım Rehber |
| :--- | :--- | :--- |
| **Sen (Geliştirici 1)** | • Repo ilk kurulumu (`.gitignore`) & Otomasyon (`.github/workflows/update-kurumlar.yml`)<br>• **Wikipedia + Konum/Koordinat Botu** (`bot/*` -> 6 dosya)<br>• Üretilen JSON verileri (`public/data/kurumlar.json`, `meta.json`)<br>• **Android Retrofit + Konum/Harita Modülü** (`android-sample/*` -> 7 dosya) | [GITHUB_IS_BOLUMU.md](docs/GITHUB_IS_BOLUMU.md)<br>[BOT_VE_VERI_REHBERI.md](docs/BOT_VE_VERI_REHBERI.md)<br>[ANDROID_RETROFIT_REHBERI.md](docs/ANDROID_RETROFIT_REHBERI.md) |
| **Beyza (Geliştirici 2)** | • **Next.js & Vercel Altyapısı** (`package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `vercel.json`)<br>• **API & Veri Servisi** (`src/types/kurum.ts`, `src/lib/kurumService.ts`, `src/app/api/kurumlar/**`)<br>• **Dark/Light Tema & Web UI** (`globals.css`, `layout.tsx`, `page.tsx`, `src/components/*` -> 7 bileşen)<br>• **Vercel Canlı Yayın & API Testi** | [GITHUB_IS_BOLUMU.md](docs/GITHUB_IS_BOLUMU.md)<br>[TEMA_VE_TASARIM.md](docs/TEMA_VE_TASARIM.md)<br>[WEB_VE_VERCEL_REHBERI.md](docs/WEB_VE_VERCEL_REHBERI.md) |

---

## Ortak Sözleşme

- **[VERI_SEMASI_VE_API.md](docs/VERI_SEMASI_VE_API.md):** Botun üreteceği, Web'in göstereceği ve Android'in çekeceği tüm JSON alanlarını (konum/koordinat ve ham infobox dahil) tanımlar.

---

## `main` Dalında Çalışmanın Altın Kuralı

İkiniz de doğrudan `main` dalında çalışacağınız için:
1. **Kimse diğerinin klasöründeki dosyaya dokunmaz** (dosya sahipliği %100 ayrıdır).
2. İşe başlamadan önce ve push atmadan hemen önce mutlaka `git pull --rebase origin main` çalıştırılır.

Detaylı komut listesi ve dakika dakika yapılacaklar sırası [GITHUB_IS_BOLUMU.md](docs/GITHUB_IS_BOLUMU.md) dosyasındadır.
