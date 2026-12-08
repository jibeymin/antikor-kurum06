"use client";

import { useEffect, useMemo, useState } from "react";

import {
  Building2,
  Landmark,
  MapPin,
  CheckCircle2,
  SearchX,
  RefreshCw,
  AlertCircle,
  Loader2,
  ArrowUpRight,
} from "lucide-react";

import { Navbar } from "@/components/Navbar";
import { ApiDocsBanner } from "@/components/ApiDocsBanner";
import { KurumFilterBar } from "@/components/KurumFilterBar";
import { KurumCard } from "@/components/KurumCard";
import { KurumDetailModal } from "@/components/KurumDetailModal";

import type { Kurum, KurumDataset } from "@/types/kurum";

export default function HomePage() {
  const [kurumlar, setKurumlar] = useState<Kurum[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [generatedAt, setGeneratedAt] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Tümü");
  const [selectedDistrict, setSelectedDistrict] = useState("Tümü");
  const [selectedStatus, setSelectedStatus] = useState("Tümü");

  const [activeKurum, setActiveKurum] = useState<Kurum | null>(null);

  /* Veri yükleme */
  useEffect(() => {
    const controller = new AbortController();

    async function loadData() {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch("/api/kurumlar", {
          signal: controller.signal,
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Kurum verileri alınamadı.");
        }

        const data: KurumDataset = await response.json();

        if (!Array.isArray(data.kurumlar)) {
          throw new Error("Veri formatı geçersiz.");
        }

        if (controller.signal.aborted) return;

        setKurumlar(data.kurumlar);
        setGeneratedAt(data.meta?.generatedAt ?? "");
      } catch (error) {
        if (controller.signal.aborted) return;

        setError(
          error instanceof Error
            ? error.message
            : "Beklenmeyen bir hata oluştu.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadData();

    return () => controller.abort();
  }, [reloadKey]);

  /* Kategoriler */
  const categories = useMemo(
    () =>
      Array.from(new Set(kurumlar.map((item) => item.category))).sort((a, b) =>
        a.localeCompare(b, "tr"),
      ),
    [kurumlar],
  );

  /* İlçeler */
  const districts = useMemo(
    () =>
      Array.from(
        new Set(
          kurumlar
            .map((item) => item.location?.district)
            .filter((district): district is string => Boolean(district)),
        ),
      ).sort((a, b) => a.localeCompare(b, "tr")),
    [kurumlar],
  );

  /* İstatistikler */
  const stats = useMemo(
    () => ({
      total: kurumlar.length,

      active: kurumlar.filter((item) => item.status === "Aktif").length,

      categories: categories.length,

      coordinates: kurumlar.filter(
        (item) => item.location?.lat != null && item.location?.lng != null,
      ).length,
    }),
    [kurumlar, categories],
  );

  /* Filtreleme */
  const filtered = useMemo(() => {
    const searchQuery = query.trim().toLocaleLowerCase("tr-TR");

    return kurumlar.filter((item) => {
      if (selectedCategory !== "Tümü" && item.category !== selectedCategory) {
        return false;
      }

      if (
        selectedDistrict !== "Tümü" &&
        item.location?.district !== selectedDistrict
      ) {
        return false;
      }

      if (selectedStatus !== "Tümü" && item.status !== selectedStatus) {
        return false;
      }

      if (searchQuery) {
        const searchText = [
          item.name,
          item.shortName,
          item.summary,
          item.category,
          item.location?.address,
          item.location?.district,
        ]
          .filter(Boolean)
          .join(" ")
          .toLocaleLowerCase("tr-TR");

        return searchText.includes(searchQuery);
      }

      return true;
    });
  }, [kurumlar, query, selectedCategory, selectedDistrict, selectedStatus]);

  const clearFilters = () => {
    setQuery("");
    setSelectedCategory("Tümü");
    setSelectedDistrict("Tümü");
    setSelectedStatus("Tümü");
  };

  const statsItems = [
    {
      label: "Toplam Kurum",
      value: stats.total,
      icon: Building2,
    },
    {
      label: "Aktif Kurum",
      value: stats.active,
      icon: CheckCircle2,
    },
    {
      label: "Kategori",
      value: stats.categories,
      icon: Landmark,
    },
    {
      label: "Konumu Bulunan",
      value: stats.coordinates,
      icon: MapPin,
    },
  ];

  const formattedDate =
    generatedAt && !Number.isNaN(Date.parse(generatedAt))
      ? new Date(generatedAt).toLocaleString("tr-TR", {
          timeZone: "Europe/Istanbul",
        })
      : null;

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
      <Navbar totalCount={stats.total} />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
        {/* HERO ALANI */}
        <section
          className="
            relative overflow-hidden rounded-3xl
            border border-[var(--border-color)]
            bg-[var(--bg-secondary)]
            p-6 sm:p-10
          "
        >
          <div className="relative z-10 max-w-3xl">
            <span
              className="
                inline-flex items-center gap-2
                rounded-full bg-[var(--bg-elevated)]
                px-3 py-1.5 text-xs font-medium
                text-[var(--text-secondary)]
              "
            >
              <Landmark className="h-3.5 w-3.5" />
              ANTIKOR AÇIK VERİ PLATFORMU
            </span>

            <h1
              className="
                mt-5 text-3xl font-bold
                tracking-tight
                text-[var(--text-primary)]
                sm:text-4xl lg:text-5xl
              "
            >
              Ankara Kamu Kurumları Rehberi
            </h1>

            <p
              className="
                mt-4 max-w-2xl text-sm
                leading-relaxed
                text-[var(--text-secondary)]
                sm:text-base
              "
            >
              Ankara merkezli kamu kurumlarını keşfedin. Kurumsal bilgilere,
              adreslere, konum koordinatlarına ve açık veri servislerine tek bir
              platform üzerinden ulaşın.
            </p>

            <a
              href="#kurum-listesi"
              className="
                mt-6 inline-flex min-h-11
                items-center gap-2 rounded-xl
                bg-[var(--accent-primary)]
                px-5 py-3 text-sm font-semibold
                text-[var(--accent-text)]
                transition-opacity hover:opacity-85
              "
            >
              Kurumları Keşfet
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>

          <Landmark
            aria-hidden="true"
            className="
              pointer-events-none absolute
              -bottom-12 -right-8 hidden
              h-72 w-72 rotate-[-12deg]
              text-[var(--text-muted)]
              opacity-[0.06] lg:block
            "
          />
        </section>

        {/* İSTATİSTİK KARTLARI */}
        <section
          aria-label="Kurum istatistikleri"
          className="grid grid-cols-2 gap-3 lg:grid-cols-4"
        >
          {statsItems.map(({ label, value, icon: Icon }) => (
            <article
              key={label}
              className="
                rounded-2xl border
                border-[var(--border-color)]
                bg-[var(--bg-card)]
                p-4 sm:p-5
              "
            >
              <div className="flex items-center justify-between gap-2">
                <div
                  className="
                    flex h-10 w-10 items-center
                    justify-center rounded-xl
                    bg-[var(--bg-elevated)]
                    text-[var(--text-primary)]
                  "
                >
                  <Icon className="h-5 w-5" />
                </div>
              </div>

              <p className="mt-4 text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
                {loading || error ? "—" : value.toLocaleString("tr-TR")}
              </p>

              <p className="mt-1 text-xs text-[var(--text-muted)] sm:text-sm">
                {label}
              </p>
            </article>
          ))}
        </section>

        {/* ARAMA VE FİLTRELEME */}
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

        {/* KURUM LİSTESİ */}
        <section id="kurum-listesi" className="scroll-mt-28 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-[var(--text-primary)]">
                Kamu Kurumları
              </h2>

              <p className="mt-1 text-sm text-[var(--text-muted)]">
                {loading
                  ? "Veriler yükleniyor..."
                  : error
                    ? "Veriler alınamadı."
                    : `${filtered.length} kurum listeleniyor`}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setReloadKey((value) => value + 1)}
              disabled={loading}
              className="
                inline-flex min-h-10
                items-center gap-2 rounded-xl
                border border-[var(--border-color)]
                bg-[var(--bg-card)]
                px-4 py-2 text-xs font-medium
                text-[var(--text-primary)]
                hover:bg-[var(--bg-elevated)]
                disabled:opacity-50
              "
            >
              <RefreshCw
                className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
              />
              Yenile
            </button>
          </div>

          {/* Yükleniyor */}
          {loading ? (
            <div
              className="
                flex min-h-64 flex-col
                items-center justify-center gap-4
                rounded-2xl border
                border-[var(--border-color)]
                bg-[var(--bg-card)]
                p-8
              "
            >
              <Loader2 className="h-8 w-8 animate-spin text-[var(--text-muted)]" />

              <p className="text-sm text-[var(--text-secondary)]">
                Kurum verileri yükleniyor...
              </p>
            </div>
          ) : /* Hata durumu */
          error ? (
            <div
              role="alert"
              className="
                flex min-h-64 flex-col
                items-center justify-center gap-3
                rounded-2xl border
                border-[var(--border-color)]
                bg-[var(--bg-card)]
                p-8 text-center
              "
            >
              <AlertCircle className="h-10 w-10 text-rose-500" />

              <h3 className="font-semibold">Veriler yüklenemedi</h3>

              <p className="text-sm text-[var(--text-secondary)]">{error}</p>

              <button
                type="button"
                onClick={() => setReloadKey((value) => value + 1)}
                className="
                  mt-2 rounded-xl
                  bg-[var(--accent-primary)]
                  px-5 py-2.5 text-sm
                  text-[var(--accent-text)]
                "
              >
                Tekrar Dene
              </button>
            </div>
          ) : /* Bot verisi henüz hazır değil */
          kurumlar.length === 0 ? (
            <div
              className="
                flex min-h-64 flex-col
                items-center justify-center gap-3
                rounded-2xl border
                border-[var(--border-color)]
                bg-[var(--bg-card)]
                p-8 text-center
              "
            >
              <Building2 className="h-12 w-12 text-[var(--text-muted)]" />

              <h3 className="font-semibold">
                Kurum verileri henüz mevcut değil
              </h3>

              <p className="max-w-md text-sm text-[var(--text-secondary)]">
                Veri toplama işlemi tamamlandığında kurumlar burada
                listelenecektir.
              </p>
            </div>
          ) : /* Arama sonucu bulunamadı */
          filtered.length === 0 ? (
            <div
              className="
                flex min-h-64 flex-col
                items-center justify-center gap-3
                rounded-2xl border
                border-[var(--border-color)]
                bg-[var(--bg-card)]
                p-8 text-center
              "
            >
              <SearchX className="h-12 w-12 text-[var(--text-muted)]" />

              <h3 className="font-semibold">Eşleşen kurum bulunamadı</h3>

              <p className="text-sm text-[var(--text-secondary)]">
                Arama terimini veya filtreleri değiştirebilirsiniz.
              </p>

              <button
                type="button"
                onClick={clearFilters}
                className="
                  mt-2 rounded-xl
                  bg-[var(--accent-primary)]
                  px-5 py-2.5 text-sm
                  text-[var(--accent-text)]
                "
              >
                Filtreleri Temizle
              </button>
            </div>
          ) : (
            /* Kurum kartları */
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((kurum) => (
                <KurumCard
                  key={kurum.id}
                  kurum={kurum}
                  onSelect={setActiveKurum}
                />
              ))}
            </div>
          )}
        </section>

        {/* GELİŞTİRİCİ API */}
        <ApiDocsBanner />
      </main>

      {/* FOOTER */}
      <footer
        className="
          mt-8 border-t
          border-[var(--border-color)]
          bg-[var(--bg-secondary)]
        "
      >
        <div className="mx-auto max-w-7xl space-y-3 px-4 py-6 sm:px-6">
          <p className="text-sm font-semibold text-[var(--text-primary)]">
            Antikor Kurum 06
          </p>

          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
            Ankara Kamu Kurumları Açık Veri Platformu. Veriler Wikipedia,
            Wikidata ve OpenStreetMap kaynaklarından derlenmektedir. Resmi bir
            kamu kurumu sitesi değildir.
          </p>

          <div className="flex flex-wrap gap-4 text-xs text-[var(--text-muted)]">
            <a
              href="/api/kurumlar"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--text-primary)]"
            >
              REST API
            </a>

            <a
              href="/data/kurumlar.json"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--text-primary)]"
            >
              JSON Veri
            </a>

            <a
              href="https://tr.wikipedia.org/wiki/Kategori:Ankara_ili_merkezli_kamu_kurumlar%C4%B1"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--text-primary)]"
            >
              Veri Kaynağı
            </a>
          </div>

          {formattedDate && (
            <p className="text-xs text-[var(--text-muted)]">
              Son veri güncellemesi: {formattedDate}
            </p>
          )}

          <p className="text-xs text-[var(--text-muted)]">
            © {new Date().getFullYear()} Antikor
          </p>
        </div>
      </footer>

      {/* KURUM DETAY MODALI */}
      <KurumDetailModal
        kurum={activeKurum}
        onClose={() => setActiveKurum(null)}
      />
    </div>
  );
}
