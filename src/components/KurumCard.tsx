"use client";

import { useState } from "react";
import {
  ExternalLink,
  Globe,
  Landmark,
  MapPin,
  ArrowUpRight,
} from "lucide-react";
import type { Kurum } from "@/types/kurum";

interface KurumCardProps {
  kurum: Kurum;
  onSelect: (kurum: Kurum) => void;
}

export function KurumCard({ kurum, onSelect }: KurumCardProps) {
  const [imageError, setImageError] = useState(false);

  const isActive = kurum.status === "Aktif";

  return (
    <article
      className="
        group flex h-full flex-col
        justify-between rounded-2xl
        border border-[var(--border-color)]
        bg-[var(--bg-card)]
        p-5 transition-all duration-200
        hover:-translate-y-0.5
        hover:shadow-lg
      "
    >
      <div>
        {/* Kurum logosu ve başlığı */}
        <div className="flex items-start gap-3.5">
          {kurum.logoUrl && !imageError ? (
            <img
              src={kurum.logoUrl}
              alt={`${kurum.name} logosu`}
              loading="lazy"
              onError={() => setImageError(true)}
              className="
                h-14 w-14 shrink-0 rounded-xl
                border border-[var(--border-color)]
                bg-white object-contain p-1.5
              "
            />
          ) : (
            <div
              className="
                flex h-14 w-14 shrink-0
                items-center justify-center
                rounded-xl
                bg-[var(--bg-elevated)]
                text-[var(--text-muted)]
              "
            >
              <Landmark className="h-7 w-7" />
            </div>
          )}

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              {kurum.shortName && (
                <span
                  className="
                    rounded-md
                    bg-[var(--accent-primary)]
                    px-2 py-1 text-[11px]
                    font-semibold
                    text-[var(--accent-text)]
                  "
                >
                  {kurum.shortName}
                </span>
              )}

              <span
                className="
                  rounded-md
                  bg-[var(--bg-elevated)]
                  px-2 py-1 text-[11px]
                  font-medium
                  text-[var(--text-muted)]
                "
              >
                {kurum.category}
              </span>
            </div>

            <h2
              className="
                mt-2 line-clamp-2
                text-base font-semibold
                leading-snug
                text-[var(--text-primary)]
              "
            >
              {kurum.name}
            </h2>
          </div>
        </div>

        {/* Kurum açıklaması */}
        <p
          className="
            mt-4 line-clamp-3
            text-sm leading-relaxed
            text-[var(--text-secondary)]
          "
        >
          {kurum.summary || "Kurum açıklaması bulunamadı."}
        </p>

        {/* Konum bilgisi */}
        <div
          className="
            mt-4 flex items-center gap-2
            text-xs text-[var(--text-muted)]
          "
        >
          <MapPin className="h-4 w-4 shrink-0" />

          <span className="truncate">
            {kurum.location?.district
              ? `${kurum.location.district}, Ankara`
              : kurum.location?.address || "Ankara · İlçe bilgisi yok"}
          </span>
        </div>
      </div>

      {/* Kart alt bölümü */}
      <div className="mt-5">
        <div
          className="
            flex flex-wrap items-center
            justify-between gap-3
            border-t border-[var(--border-color)]
            pt-4
          "
        >
          {/* Durum rozeti */}
          <span
            className={`
              inline-flex items-center gap-1.5
              rounded-full px-2.5 py-1
              text-[11px] font-semibold
              ${
                isActive
                  ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                  : "bg-rose-500/15 text-rose-700 dark:text-rose-400"
              }
            `}
          >
            <span
              className={`
                h-1.5 w-1.5 rounded-full
                ${isActive ? "bg-emerald-500" : "bg-rose-500"}
              `}
            />

            {kurum.status}
          </span>

          {/* Harici bağlantılar */}
          <div
            className="
              flex items-center gap-3
              text-xs text-[var(--text-muted)]
            "
          >
            {kurum.location?.googleMapsUrl && (
              <a
                href={kurum.location.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                title="Haritada aç"
                className="
                  inline-flex items-center gap-1
                  hover:text-[var(--text-primary)]
                "
              >
                <MapPin className="h-3.5 w-3.5" />
                Konum
              </a>
            )}

            {kurum.website && (
              <a
                href={kurum.website}
                target="_blank"
                rel="noopener noreferrer"
                title="Resmi web sitesi"
                className="
                  inline-flex items-center gap-1
                  hover:text-[var(--text-primary)]
                "
              >
                <Globe className="h-3.5 w-3.5" />
                Site
              </a>
            )}

            {kurum.wikipediaUrl && (
              <a
                href={kurum.wikipediaUrl}
                target="_blank"
                rel="noopener noreferrer"
                title="Wikipedia sayfası"
                className="
                  inline-flex items-center gap-1
                  hover:text-[var(--text-primary)]
                "
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Wiki
              </a>
            )}
          </div>
        </div>

        {/* Detay butonu */}
        <button
          type="button"
          onClick={() => onSelect(kurum)}
          className="
            mt-4 flex min-h-11 w-full
            items-center justify-center gap-2
            rounded-xl
            bg-[var(--accent-primary)]
            px-4 py-2.5 text-sm font-semibold
            text-[var(--accent-text)]
            transition-opacity hover:opacity-85
          "
        >
          Kurum Detayları
          <ArrowUpRight className="h-4 w-4" />
        </button>
      </div>
    </article>
  );
}
