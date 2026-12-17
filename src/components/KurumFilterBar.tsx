"use client";

import { Search, X, SlidersHorizontal } from "lucide-react";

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

const selectClassName = `
  w-full min-h-11 rounded-xl
  border border-[var(--border-color)]
  bg-[var(--bg-elevated)]
  px-3.5 py-2.5
  text-sm text-[var(--text-primary)]
  transition-colors
  focus:border-[var(--text-muted)]
`;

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
  const hasFilters =
    query.trim() !== "" ||
    selectedCategory !== "Tümü" ||
    selectedDistrict !== "Tümü" ||
    selectedStatus !== "Tümü";

  const clearFilters = () => {
    onQueryChange("");
    onCategoryChange("Tümü");
    onDistrictChange("Tümü");
    onStatusChange("Tümü");
  };

  return (
    <section
      className="
        rounded-2xl
        border border-[var(--border-color)]
        bg-[var(--bg-card)]
        p-4 sm:p-5
      "
    >
      {/* Filtre başlığı */}
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-[var(--text-muted)]" />

          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Ara ve Filtrele
          </h2>
        </div>

        {hasFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="
              inline-flex items-center gap-1.5
              text-xs font-medium
              text-[var(--text-muted)]
              hover:text-[var(--text-primary)]
            "
          >
            <X className="h-3.5 w-3.5" />
            Filtreleri temizle
          </button>
        )}
      </div>

      <div className="grid gap-3 md:grid-cols-12">
        {/* Arama */}
        <div className="md:col-span-5">
          <label
            htmlFor="kurum-search"
            className="mb-1.5 block text-xs text-[var(--text-muted)]"
          >
            Kurum ara
          </label>

          <div className="relative">
            <Search
              className="
                pointer-events-none absolute
                left-3.5 top-1/2 h-4 w-4
                -translate-y-1/2
                text-[var(--text-muted)]
              "
            />

            <input
              id="kurum-search"
              type="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Kurum, yönetici, il veya ilçe ara..."
              className="
                w-full min-h-11 rounded-xl
                border border-[var(--border-color)]
                bg-[var(--bg-elevated)]
                py-2.5 pl-10 pr-4
                text-sm text-[var(--text-primary)]
                placeholder:text-[var(--text-muted)]
              "
            />
          </div>
        </div>

        {/* Kategori */}
        <div className="md:col-span-3">
          <label
            htmlFor="kurum-category"
            className="mb-1.5 block text-xs text-[var(--text-muted)]"
          >
            Kategori
          </label>

          <select
            id="kurum-category"
            value={selectedCategory}
            onChange={(e) => onCategoryChange(e.target.value)}
            className={selectClassName}
          >
            <option value="Tümü">Tüm Kategoriler</option>

            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        {/* İlçe */}
        <div className="md:col-span-2">
          <label
            htmlFor="kurum-district"
            className="mb-1.5 block text-xs text-[var(--text-muted)]"
          >
            İlçe
          </label>

          <select
            id="kurum-district"
            value={selectedDistrict}
            onChange={(e) => onDistrictChange(e.target.value)}
            className={selectClassName}
          >
            <option value="Tümü">Tüm İlçeler</option>

            {districts.map((district) => (
              <option key={district} value={district}>
                {district}
              </option>
            ))}
          </select>
        </div>

        {/* Durum */}
        <div className="md:col-span-2">
          <label
            htmlFor="kurum-status"
            className="mb-1.5 block text-xs text-[var(--text-muted)]"
          >
            Kurum durumu
          </label>

          <select
            id="kurum-status"
            value={selectedStatus}
            onChange={(e) => onStatusChange(e.target.value)}
            className={selectClassName}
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
