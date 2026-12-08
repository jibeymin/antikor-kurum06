# Web Arayüzü, API Route ve Vercel Yayın Rehberi (Beyza — Geliştirici 2)

Bu rehber, **Beyza**'nın doğrudan **`main`** dalında kendi dosyalarını (`package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `vercel.json` ve `src/*`) sıfırdan yazıp **Vercel** üzerinde yayınlaması için hazırlanmıştır.

---

## Beyza İçin Adım Adım Yapılacaklar Listesi (`main` Dalı)

1. Projeyi bilgisayarına çek:
   ```bash
   git clone https://github.com/jibeymin/antikor-kurum06.git
   cd antikor-kurum06
   git pull --rebase origin main
   ```
2. Aşağıdaki 5 kök ayar dosyasını doldur (`package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `vercel.json`).
3. Terminalde `npm install` çalıştır.
4. `src/types/kurum.ts` ve `src/lib/kurumService.ts` dosyalarını yaz.
5. `src/app/api/kurumlar/route.ts` ve `src/app/api/kurumlar/[slug]/route.ts` API uçlarını yaz.
6. [TEMA_VE_TASARIM.md](TEMA_VE_TASARIM.md) dosyasındaki renk kodlarını `src/app/globals.css` içine yapıştır.
7. `src/components/` altındaki 7 bileşeni, `src/app/layout.tsx` ve `src/app/page.tsx` dosyalarını yaz.
8. `npm run dev` ile `http://localhost:3000` adresinde arayüzü, Dark/Light temayı, ilçe/kategori filtrelerini ve harita linklerini test et.
9. `npm run build` ile build hatası olmadığını doğrula.
10. Yalnızca kendi dosyalarını `main`'e gönder:
    ```bash
    git add package.json package-lock.json tsconfig.json next.config.ts postcss.config.mjs vercel.json src/
    git commit -m "feat(web): nextjs arayuz, konum gosterimi, api ve tema eklendi"
    git pull --rebase origin main
    git push origin main
    ```
11. Vercel hesabında projeyi import edip **Deploy** butonuna bas ve canlı URL'i ekip arkadaşına ilet.

---

## 1. Kök Yapılandırma Dosyaları

### `package.json`

```json
{
  "name": "antikor-kurum-06",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  },
  "dependencies": {
    "lucide-react": "^0.468.0",
    "next": "^15.1.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0"
  },
  "devDependencies": {
    "@tailwindcss/postcss": "^4.0.0",
    "@types/node": "^22.10.0",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "tailwindcss": "^4.0.0",
    "typescript": "^5.7.2"
  }
}
```

### `tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules", "bot", "android-sample"]
}
```

### `next.config.ts`

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "upload.wikimedia.org",
      },
    ],
  },
};

export default nextConfig;
```

### `postcss.config.mjs`

```js
const config = {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};

export default config;
```

### `vercel.json`

```json
{
  "framework": "nextjs",
  "headers": [
    {
      "source": "/data/(.*)",
      "headers": [
        { "key": "Access-Control-Allow-Origin", "value": "*" },
        { "key": "Cache-Control", "value": "public, max-age=3600, stale-while-revalidate=86400" }
      ]
    },
    {
      "source": "/api/(.*)",
      "headers": [
        { "key": "Access-Control-Allow-Origin", "value": "*" },
        { "key": "Access-Control-Allow-Methods", "value": "GET, OPTIONS" }
      ]
    }
  ]
}
```

---

## 2. Tip ve Veri Servisi

### `src/types/kurum.ts`

```ts
export interface KurumSection {
  title: string;
  content: string;
}

export interface KurumLocation {
  city: string;
  district: string | null;
  address: string | null;
  lat: number | null;
  lng: number | null;
  coordinateSource: "wikipedia" | "wikidata" | "nominatim" | null;
  googleMapsUrl: string;
  openStreetMapUrl: string | null;
}

export interface Kurum {
  id: number;
  wikidataId: string | null;
  slug: string;
  name: string;
  shortName: string | null;
  category: string;
  sourceCategory: string;
  status: string;
  summary: string;
  fullText: string;
  sections: KurumSection[];
  logoUrl: string | null;
  images: string[];
  wikipediaUrl: string;
  website: string | null;
  founded: string | null;
  dissolved: string | null;
  leader: string | null;
  parentInstitution: string | null;
  budget: string | null;
  employees: string | null;
  motto: string | null;
  phone: string | null;
  email: string | null;
  location: KurumLocation;
  wikipediaCategories: string[];
  infoboxRaw: Record<string, string>;
}

export interface KurumDataset {
  meta: {
    sourceUrl: string;
    generatedAt: string;
    totalCount: number;
    categoryCount: number;
  };
  kurumlar: Kurum[];
}
```

### `src/lib/kurumService.ts`

```ts
import fs from "node:fs";
import path from "node:path";
import type { Kurum, KurumDataset } from "@/types/kurum";

const DATA_PATH = path.join(process.cwd(), "public", "data", "kurumlar.json");

export function getKurumDataset(): KurumDataset {
  if (!fs.existsSync(DATA_PATH)) {
    return {
      meta: {
        sourceUrl: "",
        generatedAt: new Date().toISOString(),
        totalCount: 0,
        categoryCount: 0,
      },
      kurumlar: [],
    };
  }

  const raw = fs.readFileSync(DATA_PATH, "utf-8").trim();
  if (!raw) {
    return {
      meta: {
        sourceUrl: "",
        generatedAt: new Date().toISOString(),
        totalCount: 0,
        categoryCount: 0,
      },
      kurumlar: [],
    };
  }

  return JSON.parse(raw) as KurumDataset;
}

export function filterKurumlar(
  kurumlar: Kurum[],
  params: {
    q?: string;
    category?: string;
    status?: string;
    district?: string;
    hasCoordinates?: boolean;
  }
): Kurum[] {
  const q = params.q?.trim().toLocaleLowerCase("tr-TR") ?? "";
  const category = params.category?.trim() ?? "";
  const status = params.status?.trim() ?? "";
  const district = params.district?.trim() ?? "";

  return kurumlar.filter((item) => {
    if (category && category !== "Tümü" && item.category !== category) return false;
    if (status && status !== "Tümü" && item.status !== status) return false;
    if (district && district !== "Tümü" && item.location?.district !== district) return false;
    if (params.hasCoordinates && (item.location?.lat == null || item.location?.lng == null)) {
      return false;
    }
    if (q) {
      const haystack = `${item.name} ${item.shortName ?? ""} ${item.summary} ${item.location?.address ?? ""} ${item.location?.district ?? ""}`.toLocaleLowerCase("tr-TR");
      return haystack.includes(q);
    }
    return true;
  });
}
```

---

## 3. API Route'ları

### `src/app/api/kurumlar/route.ts`

```ts
import { NextRequest, NextResponse } from "next/server";
import { filterKurumlar, getKurumDataset } from "@/lib/kurumService";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") ?? undefined;
  const category = searchParams.get("category") ?? undefined;
  const status = searchParams.get("status") ?? undefined;
  const district = searchParams.get("district") ?? undefined;
  const hasCoordinates = searchParams.get("hasCoordinates") === "true";
  const compact = searchParams.get("compact") === "true";
  const limitParam = Number(searchParams.get("limit") ?? "0");
  const pageParam = Math.max(1, Number(searchParams.get("page") ?? "1"));

  const dataset = getKurumDataset();
  const filtered = filterKurumlar(dataset.kurumlar, {
    q,
    category,
    status,
    district,
    hasCoordinates,
  });

  const sliced =
    limitParam > 0
      ? filtered.slice((pageParam - 1) * limitParam, pageParam * limitParam)
      : filtered;

  const items = compact
    ? sliced.map(({ fullText, sections, ...rest }) => rest)
    : sliced;

  return NextResponse.json(
    {
      meta: {
        ...dataset.meta,
        filteredCount: filtered.length,
        returnedCount: items.length,
        page: pageParam,
      },
      kurumlar: items,
    },
    { headers: { "Access-Control-Allow-Origin": "*" } }
  );
}
```

### `src/app/api/kurumlar/[slug]/route.ts`

```ts
import { NextResponse } from "next/server";
import { getKurumDataset } from "@/lib/kurumService";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const dataset = getKurumDataset();

  const found = dataset.kurumlar.find(
    (k) => k.slug === slug || String(k.id) === slug
  );

  if (!found) {
    return NextResponse.json({ error: "Kurum bulunamadı." }, { status: 404 });
  }

  return NextResponse.json(found, {
    headers: { "Access-Control-Allow-Origin": "*" },
  });
}
```

---

## 4. Tema ve UI Bileşenleri (`src/app/globals.css`, `src/components/*`, `src/app/*`)

### `src/app/globals.css`
Tam CSS değişken kodu [TEMA_VE_TASARIM.md](TEMA_VE_TASARIM.md) Bölüm 2'de yer almaktadır.

### `src/components/ThemeProvider.tsx`

```tsx
"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

type Theme = "dark" | "light";

const ThemeContext = createContext<{ theme: Theme; toggleTheme: () => void }>({
  theme: "dark",
  toggleTheme: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    const saved = (localStorage.getItem("antikor-theme") as Theme | null) ?? "dark";
    setTheme(saved);
    document.documentElement.setAttribute("data-theme", saved);
    document.documentElement.classList.toggle("dark", saved === "dark");
  }, []);

  const toggleTheme = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setTheme(next);
    localStorage.setItem("antikor-theme", next);
    document.documentElement.setAttribute("data-theme", next);
    document.documentElement.classList.toggle("dark", next === "dark");
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
```

### `src/components/ThemeToggle.tsx`

```tsx
"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "./ThemeProvider";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Temayı değiştir"
      className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-elevated)] px-3.5 py-2 text-sm font-medium text-[var(--text-primary)] transition hover:opacity-90"
    >
      {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      <span>{theme === "dark" ? "Light Mod" : "Dark Mod"}</span>
    </button>
  );
}
```

### `src/components/Navbar.tsx`

```tsx
import { Building2, Braces } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";

export function Navbar({ totalCount }: { totalCount: number }) {
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-color)] bg-[var(--bg-secondary)]/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-primary)] text-[var(--accent-text)]">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight text-[var(--text-primary)] sm:text-lg">
              Antikor-Kurum-06
            </h1>
            <p className="text-xs text-[var(--text-muted)]">
              Ankara Merkezli Resmi Kurumlar ({totalCount} Kayıt)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <a
            href="/api/kurumlar"
            target="_blank"
            rel="noreferrer"
            className="hidden items-center gap-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] px-3.5 py-2 text-sm font-medium text-[var(--text-primary)] transition hover:bg-[var(--bg-elevated)] sm:inline-flex"
          >
            <Braces className="h-4 w-4" />
            <span>JSON API</span>
          </a>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
```

### `src/components/KurumFilterBar.tsx`

```tsx
"use client";

import { Search } from "lucide-react";

interface Props {
  query: string;
  onQueryChange: (val: string) => void;
  categories: string[];
  selectedCategory: string;
  onCategoryChange: (cat: string) => void;
  districts: string[];
  selectedDistrict: string;
  onDistrictChange: (dist: string) => void;
  selectedStatus: string;
  onStatusChange: (status: string) => void;
}

export function KurumFilterBar({
  query,
  onQueryChange,
  categories,
  selectedCategory,
  onCategoryChange,
  districts,
  selectedDistrict,
  onDistrictChange,
  selectedStatus,
  onStatusChange,
}: Props) {
  return (
    <section className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-4 shadow-sm">
      <div className="grid gap-3 md:grid-cols-12">
        <div className="relative md:col-span-5">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="text"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Kurum, kısaltma, adres veya ilçe ara..."
            className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-elevated)] py-2.5 pl-10 pr-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
        </div>

        <div className="md:col-span-3">
          <select
            value={selectedCategory}
            onChange={(e) => onCategoryChange(e.target.value)}
            className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none"
          >
            <option value="Tümü">Tüm Kategoriler</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <select
            value={selectedDistrict}
            onChange={(e) => onDistrictChange(e.target.value)}
            className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none"
          >
            <option value="Tümü">Tüm İlçeler</option>
            {districts.map((dist) => (
              <option key={dist} value={dist}>{dist}</option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <select
            value={selectedStatus}
            onChange={(e) => onStatusChange(e.target.value)}
            className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none"
          >
            <option value="Tümü">Tüm Durumlar</option>
            <option value="Aktif">Aktif</option>
            <option value="Mülga / Kapandı">Mülga / Kapandı</option>
          </select>
        </div>
      </div>
    </section>
  );
}
```

### `src/components/KurumCard.tsx`

```tsx
"use client";

import { ExternalLink, Globe, Landmark, MapPin } from "lucide-react";
import type { Kurum } from "@/types/kurum";

export function KurumCard({
  kurum,
  onSelect,
}: {
  kurum: Kurum;
  onSelect: (kurum: Kurum) => void;
}) {
  return (
    <article
      onClick={() => onSelect(kurum)}
      className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-5 transition-all hover:-translate-y-0.5 hover:bg-[var(--bg-elevated)]"
    >
      <div>
        <div className="flex items-start gap-3.5">
          {kurum.logoUrl ? (
            <img
              src={kurum.logoUrl}
              alt={kurum.name}
              className="h-12 w-12 shrink-0 rounded-xl border border-[var(--border-color)] bg-white object-contain p-1"
              loading="lazy"
            />
          ) : (
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-elevated)] text-[var(--text-muted)]">
              <Landmark className="h-6 w-6" />
            </div>
          )}

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              {kurum.shortName && (
                <span className="rounded-md bg-[var(--accent-primary)] px-2 py-0.5 text-[11px] font-semibold text-[var(--accent-text)]">
                  {kurum.shortName}
                </span>
              )}
              <span className="rounded-md bg-[var(--bg-elevated)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-muted)]">
                {kurum.category}
              </span>
            </div>
            <h2 className="mt-1.5 line-clamp-2 text-base font-semibold text-[var(--text-primary)]">
              {kurum.name}
            </h2>
          </div>
        </div>

        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-[var(--text-secondary)]">
          {kurum.summary}
        </p>

        {(kurum.location?.district || kurum.location?.address) && (
          <div className="mt-3 flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">
              {kurum.location.district ? `${kurum.location.district}, Ankara` : kurum.location.address}
            </span>
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-[var(--border-color)] pt-3 text-xs text-[var(--text-muted)]">
        <span>{kurum.status}</span>
        <div className="flex items-center gap-3" onClick={(e) => e.stopPropagation()}>
          {kurum.location?.googleMapsUrl && (
            <a
              href={kurum.location.googleMapsUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 hover:text-[var(--text-primary)]"
            >
              <MapPin className="h-3.5 w-3.5" />
              Konum
            </a>
          )}
          {kurum.website && (
            <a
              href={kurum.website}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 hover:text-[var(--text-primary)]"
            >
              <Globe className="h-3.5 w-3.5" />
              Site
            </a>
          )}
          <a
            href={kurum.wikipediaUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 hover:text-[var(--text-primary)]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Wiki
          </a>
        </div>
      </div>
    </article>
  );
}
```

### `src/components/KurumDetailModal.tsx`

```tsx
"use client";

import { X, ExternalLink, Globe, Calendar, MapPin, User, Navigation } from "lucide-react";
import type { Kurum } from "@/types/kurum";

export function KurumDetailModal({
  kurum,
  onClose,
}: {
  kurum: Kurum | null;
  onClose: () => void;
}) {
  if (!kurum) return null;

  const infoboxEntries = Object.entries(kurum.infoboxRaw ?? {});

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            {kurum.logoUrl && (
              <img
                src={kurum.logoUrl}
                alt={kurum.name}
                className="h-14 w-14 rounded-xl border border-[var(--border-color)] bg-white object-contain p-1.5"
              />
            )}
            <div>
              <span className="text-xs font-medium text-[var(--text-muted)]">
                {kurum.category} • {kurum.status}
              </span>
              <h2 className="text-xl font-bold text-[var(--text-primary)]">
                {kurum.name}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg bg-[var(--bg-elevated)] p-2 text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
          {kurum.summary}
        </p>

        {/* Konum & Temel Bilgiler */}
        <dl className="mt-5 grid gap-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-elevated)] p-4 text-sm sm:grid-cols-2">
          {kurum.founded && (
            <div className="flex items-start gap-2">
              <Calendar className="mt-0.5 h-4 w-4 text-[var(--text-muted)]" />
              <div>
                <dt className="text-xs text-[var(--text-muted)]">Kuruluş</dt>
                <dd className="font-medium text-[var(--text-primary)]">{kurum.founded}</dd>
              </div>
            </div>
          )}
          {kurum.leader && (
            <div className="flex items-start gap-2">
              <User className="mt-0.5 h-4 w-4 text-[var(--text-muted)]" />
              <div>
                <dt className="text-xs text-[var(--text-muted)]">Yönetici</dt>
                <dd className="font-medium text-[var(--text-primary)]">{kurum.leader}</dd>
              </div>
            </div>
          )}
          <div className="flex items-start gap-2 sm:col-span-2">
            <MapPin className="mt-0.5 h-4 w-4 text-[var(--text-muted)]" />
            <div>
              <dt className="text-xs text-[var(--text-muted)]">Konum / Adres</dt>
              <dd className="font-medium text-[var(--text-primary)]">
                {kurum.location?.address || `${kurum.location?.district ?? "Merkez"}, Ankara`}
              </dd>
              {kurum.location?.lat != null && kurum.location?.lng != null && (
                <dd className="mt-0.5 text-xs text-[var(--text-muted)]">
                  Koordinat: {kurum.location.lat.toFixed(5)}, {kurum.location.lng.toFixed(5)} (Kaynak: {kurum.location.coordinateSource})
                </dd>
              )}
            </div>
          </div>
        </dl>

        {/* Tum Infobox Verileri */}
        {infoboxEntries.length > 0 && (
          <div className="mt-5">
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Tüm Infobox Verileri
            </h3>
            <div className="grid gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4 text-xs sm:grid-cols-2">
              {infoboxEntries.map(([key, value]) => (
                <div key={key} className="border-b border-[var(--border-color)]/50 pb-1.5">
                  <span className="block capitalize text-[var(--text-muted)]">{key}</span>
                  <span className="font-medium text-[var(--text-primary)]">{value}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Sayfa Bolumleri */}
        {kurum.sections?.length > 0 && (
          <div className="mt-5 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Wikipedia Bölümleri
            </h3>
            {kurum.sections.slice(0, 4).map((sec) => (
              <div key={sec.title} className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-3.5">
                <h4 className="text-sm font-semibold text-[var(--text-primary)]">{sec.title}</h4>
                <p className="mt-1 line-clamp-4 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {sec.content}
                </p>
              </div>
            ))}
          </div>
        )}

        <div className="mt-5 flex flex-wrap gap-3">
          {kurum.location?.googleMapsUrl && (
            <a
              href={kurum.location.googleMapsUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-sm font-medium text-[var(--accent-text)]"
            >
              <Navigation className="h-4 w-4" />
              Haritada Aç (Google Maps)
            </a>
          )}
          {kurum.location?.openStreetMapUrl && (
            <a
              href={kurum.location.openStreetMapUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-elevated)] px-4 py-2 text-sm font-medium text-[var(--text-primary)]"
            >
              <MapPin className="h-4 w-4" />
              OpenStreetMap
            </a>
          )}
          {kurum.website && (
            <a
              href={kurum.website}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-elevated)] px-4 py-2 text-sm font-medium text-[var(--text-primary)]"
            >
              <Globe className="h-4 w-4" />
              Resmi Web Sitesi
            </a>
          )}
          <a
            href={kurum.wikipediaUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-color)] px-4 py-2 text-sm font-medium text-[var(--text-muted)]"
          >
            <ExternalLink className="h-4 w-4" />
            Wikipedia
          </a>
          <a
            href={`/api/kurumlar/${kurum.slug}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-color)] px-4 py-2 text-sm font-medium text-[var(--text-muted)]"
          >
            Tekil JSON API
          </a>
        </div>
      </div>
    </div>
  );
}
```

### `src/components/ApiDocsBanner.tsx`

```tsx
"use client";

import { useState } from "react";
import { Check, Copy, Terminal } from "lucide-react";

export function ApiDocsBanner() {
  const [copied, setCopied] = useState(false);

  const copyEndpoint = () => {
    const url = `${window.location.origin}/api/kurumlar`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-[var(--bg-elevated)] p-2.5 text-[var(--text-muted)]">
            <Terminal className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Retrofit & Harici Proje JSON + Konum API
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              Android ve diğer projelerde <code>/api/kurumlar</code> veya <code>/data/kurumlar.json</code> uçlarını kullanabilirsiniz (koordinat, adres, infobox dahil).
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={copyEndpoint}
          className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-[var(--accent-text)]"
        >
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? "Kopyalandı!" : "API URL Kopyala"}
        </button>
      </div>
    </section>
  );
}
```

### `src/app/layout.tsx`

```tsx
import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";

export const metadata: Metadata = {
  title: "Antikor-Kurum-06 | Ankara Kamu Kurumları Rehberi & JSON API",
  description:
    "Ankara merkezli resmi kamu kurumlarının tam verisi, konum koordinatları ve açık JSON/Retrofit API servisi.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="tr" data-theme="dark" className="dark" suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
```

### `src/app/page.tsx`

```tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { ApiDocsBanner } from "@/components/ApiDocsBanner";
import { KurumFilterBar } from "@/components/KurumFilterBar";
import { KurumCard } from "@/components/KurumCard";
import { KurumDetailModal } from "@/components/KurumDetailModal";
import type { Kurum, KurumDataset } from "@/types/kurum";

export default function HomePage() {
  const [kurumlar, setKurumlar] = useState<Kurum[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Tümü");
  const [selectedDistrict, setSelectedDistrict] = useState("Tümü");
  const [selectedStatus, setSelectedStatus] = useState("Tümü");
  const [activeKurum, setActiveKurum] = useState<Kurum | null>(null);

  useEffect(() => {
    fetch("/data/kurumlar.json")
      .then((res) => res.json())
      .then((data: KurumDataset) => setKurumlar(data.kurumlar ?? []))
      .catch(() => setKurumlar([]))
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(
    () => Array.from(new Set(kurumlar.map((k) => k.category))).sort(),
    [kurumlar]
  );

  const districts = useMemo(
    () =>
      Array.from(
        new Set(kurumlar.map((k) => k.location?.district).filter(Boolean) as string[])
      ).sort(),
    [kurumlar]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase("tr-TR");
    return kurumlar.filter((item) => {
      if (selectedCategory !== "Tümü" && item.category !== selectedCategory) return false;
      if (selectedDistrict !== "Tümü" && item.location?.district !== selectedDistrict) return false;
      if (selectedStatus !== "Tümü" && item.status !== selectedStatus) return false;
      if (q) {
        const text = `${item.name} ${item.shortName ?? ""} ${item.summary} ${item.location?.address ?? ""} ${item.location?.district ?? ""}`.toLocaleLowerCase("tr-TR");
        return text.includes(q);
      }
      return true;
    });
  }, [kurumlar, query, selectedCategory, selectedDistrict, selectedStatus]);

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <Navbar totalCount={kurumlar.length} />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
        <ApiDocsBanner />

        <KurumFilterBar
          query={query}
          onQueryChange={setQuery}
          categories={categories}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          districts={districts}
          selectedDistrict={selectedDistrict}
          onDistrictChange={setSelectedDistrict}
          selectedStatus={selectedStatus}
          onStatusChange={setSelectedStatus}
        />

        {loading ? (
          <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-10 text-center text-sm text-[var(--text-muted)]">
            Kurum ve konum verileri yükleniyor...
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-10 text-center text-sm text-[var(--text-muted)]">
            Eşleşen kurum bulunamadı.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((kurum) => (
              <KurumCard
                key={kurum.id}
                kurum={kurum}
                onSelect={(selected) => setActiveKurum(selected)}
              />
            ))}
          </div>
        )}
      </main>

      <KurumDetailModal
        kurum={activeKurum}
        onClose={() => setActiveKurum(null)}
      />
    </div>
  );
}
```
