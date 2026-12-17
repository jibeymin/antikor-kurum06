"use client";

import type { CityFilter } from "@/types/kurum";

interface CitySelectorProps {
  selectedCity: CityFilter;
  onCityChange: (city: CityFilter) => void;
  counts?: Partial<Record<CityFilter, number>>;
  disabled?: boolean;
}

const CITY_OPTIONS: {
  value: CityFilter;
  label: string;
  plateCode?: string;
}[] = [
  {
    value: "ankara",
    label: "Ankara",
    plateCode: "06",
  },
  {
    value: "adiyaman",
    label: "Adıyaman",
    plateCode: "02",
  },
  {
    value: "all",
    label: "Tümü",
  },
];

export default function CitySelector({
  selectedCity,
  onCityChange,
  counts,
  disabled = false,
}: CitySelectorProps) {
  return (
    <section className="w-full">
      <div className="mb-3">
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">
          İl seçimi
        </h2>

        <p className="mt-1 text-xs text-[var(--text-muted)]">
          Görüntülemek istediğiniz kurumların bulunduğu ili seçin.
        </p>
      </div>

      <div
        role="group"
        aria-label="İl seçimi"
        className="
          grid w-full grid-cols-3 gap-1
          rounded-2xl
          border border-[var(--border-color)]
          bg-[var(--bg-card)]
          p-1.5
          sm:inline-flex sm:w-auto
        "
      >
        {CITY_OPTIONS.map((option) => {
          const isActive = selectedCity === option.value;
          const count = counts?.[option.value];

          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={isActive}
              disabled={disabled}
              onClick={() => onCityChange(option.value)}
              className={`
                flex min-w-0 items-center justify-center
                gap-1.5 rounded-xl px-2 py-2.5
                text-xs font-medium
                transition-colors duration-200
                focus-visible:outline-2
                focus-visible:outline-offset-2
                focus-visible:outline-[var(--accent-primary)]
                disabled:cursor-not-allowed
                disabled:opacity-60
                sm:gap-2 sm:px-5 sm:text-sm
                ${
                  isActive
                    ? `
                      bg-[var(--accent-primary)]
                      text-[var(--accent-text)]
                      font-semibold
                      shadow-sm
                    `
                    : `
                      text-[var(--text-muted)]
                      hover:bg-[var(--bg-elevated)]
                      hover:text-[var(--text-primary)]
                    `
                }
              `}
            >
              {option.plateCode && (
                <span
                  className={`
                    rounded-md px-1.5 py-0.5
                    text-[10px] font-bold tabular-nums
                    ${isActive ? "bg-white/15" : "bg-[var(--bg-elevated)]"}
                  `}
                >
                  {option.plateCode}
                </span>
              )}

              <span className="truncate">{option.label}</span>

              {typeof count === "number" && (
                <span
                  className={`
                    hidden rounded-md px-1.5 py-0.5
                    text-[10px] font-semibold tabular-nums
                    sm:inline-flex
                    ${isActive ? "bg-white/15" : "bg-[var(--bg-elevated)]"}
                  `}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
