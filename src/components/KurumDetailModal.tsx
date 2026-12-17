"use client";

import { useEffect } from "react";
import {
  X,
  ExternalLink,
  Globe,
  Calendar,
  MapPin,
  User,
  Navigation,
  Landmark,
  Phone,
  Mail,
  Wallet,
  Users,
  Building2,
  Code2,
  Image as ImageIcon,
  FileText,
} from "lucide-react";

import type { Kurum } from "@/types/kurum";

interface Props {
  kurum: Kurum | null;
  onClose: () => void;
}

export function KurumDetailModal({ kurum, onClose }: Props) {
  useEffect(() => {
    if (!kurum) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [kurum, onClose]);

  if (!kurum) return null;

  const location = kurum.location;

  const city = location?.city?.trim() || "";
  const isAdiyaman = city === "Adıyaman";

  const leaderTitle =
    kurum.infoboxRaw?.["yönetici ünvanı"]?.trim() ||
    kurum.infoboxRaw?.["yönetici unvanı"]?.trim() ||
    null;

  const serviceStandardsRaw = kurum.infoboxRaw?.["hizmet standartları"]?.trim();

  let serviceStandardsUrl: string | null = null;

  if (isAdiyaman && serviceStandardsRaw) {
    try {
      const url = new URL(serviceStandardsRaw, kurum.wikipediaUrl);

      if (
        (url.protocol === "https:" || url.protocol === "http:") &&
        url.pathname.toLowerCase().endsWith(".pdf")
      ) {
        serviceStandardsUrl = url.href;
      }
    } catch {
      serviceStandardsUrl = null;
    }
  }

  const addressText =
    location?.address ||
    [location?.district, city].filter(Boolean).join(", ") ||
    "Adres bilgisi bulunamadı.";

  const infoboxEntries = Object.entries(kurum.infoboxRaw ?? {});

  const hasCoordinates = location?.lat != null && location?.lng != null;

  const details = [
    {
      label: "Kuruluş Tarihi",
      value: kurum.founded,
      icon: Calendar,
    },
    {
      label: "Kapanış Tarihi",
      value: kurum.dissolved,
      icon: Calendar,
    },
    {
      label: "Yönetici",
      value: kurum.leader,
      icon: User,
    },
    {
      label: "Yönetici Ünvanı",
      value: leaderTitle,
      icon: User,
    },
    {
      label: "Bağlı Olduğu Kurum",
      value: kurum.parentInstitution,
      icon: Building2,
    },
    {
      label: "Bütçe",
      value: kurum.budget,
      icon: Wallet,
    },
    {
      label: "Personel Sayısı",
      value: kurum.employees,
      icon: Users,
    },
    {
      label: "Telefon",
      value: kurum.phone,
      icon: Phone,
    },
    {
      label: "E-posta",
      value: kurum.email,
      icon: Mail,
    },
  ].filter((item) => Boolean(item.value));

  const primaryButton = `
    inline-flex min-h-11 items-center
    justify-center gap-2 rounded-xl
    bg-[var(--accent-primary)]
    px-4 py-2.5 text-sm font-medium
    text-[var(--accent-text)]
    transition-opacity hover:opacity-85
  `;

  const secondaryButton = `
    inline-flex min-h-11 items-center
    justify-center gap-2 rounded-xl
    border border-[var(--border-color)]
    bg-[var(--bg-elevated)]
    px-4 py-2.5 text-sm font-medium
    text-[var(--text-primary)]
    transition-opacity hover:opacity-85
  `;

  return (
    <div
      className="
        fixed inset-0 z-50 flex
        items-center justify-center
        bg-black/65 p-3
        backdrop-blur-sm sm:p-6
      "
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="kurum-modal-title"
        onClick={(event) => event.stopPropagation()}
        className="
          max-h-[90dvh] w-full max-w-4xl
          overflow-y-auto rounded-2xl
          border border-[var(--border-color)]
          bg-[var(--bg-card)]
          shadow-2xl
        "
      >
        {/* Modal başlığı */}
        <header
          className="
            sticky top-0 z-10
            flex items-start justify-between
            gap-4 border-b
            border-[var(--border-color)]
            bg-[var(--bg-card)]
            p-4 sm:p-6
          "
        >
          <div className="flex min-w-0 items-center gap-4">
            <div
              className="
                flex h-16 w-16 shrink-0
                items-center justify-center
                overflow-hidden rounded-xl
                border border-[var(--border-color)]
                bg-[var(--bg-elevated)]
              "
            >
              {kurum.logoUrl ? (
                <img
                  src={kurum.logoUrl}
                  alt={`${kurum.name} logosu`}
                  className="h-full w-full bg-white object-contain p-2"
                />
              ) : (
                <Landmark className="h-8 w-8 text-[var(--text-muted)]" />
              )}
            </div>

            <div className="min-w-0">
              <p className="text-xs text-[var(--text-muted)]">
                {[city, kurum.category, kurum.status]
                  .filter(Boolean)
                  .join(" · ")}
              </p>

              <h2
                id="kurum-modal-title"
                className="
                  mt-1 break-words text-lg
                  font-bold text-[var(--text-primary)]
                  sm:text-xl
                "
              >
                {kurum.name}
              </h2>

              {kurum.shortName && (
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  {kurum.shortName}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Detay penceresini kapat"
            className="
              shrink-0 rounded-xl
              bg-[var(--bg-elevated)]
              p-2.5 text-[var(--text-primary)]
              hover:opacity-80
            "
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="space-y-6 p-4 sm:p-6">
          {/* Kurum açıklaması */}
          <section>
            <h3 className="mb-2 font-semibold text-[var(--text-primary)]">
              Kurum Hakkında
            </h3>

            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              {kurum.summary || "Açıklama bulunamadı."}
            </p>

            {kurum.motto && (
              <blockquote
                className="
                  mt-4 rounded-xl border-l-4
                  border-[var(--accent-primary)]
                  bg-[var(--bg-elevated)]
                  p-4 text-sm italic
                  text-[var(--text-secondary)]
                "
              >
                {kurum.motto}
              </blockquote>
            )}
          </section>

          {/* Temel bilgiler */}
          {details.length > 0 && (
            <section>
              <h3 className="mb-3 font-semibold text-[var(--text-primary)]">
                Kurumsal Bilgiler
              </h3>

              <dl className="grid gap-3 sm:grid-cols-2">
                {details.map(({ label, value, icon: Icon }) => (
                  <div
                    key={label}
                    className="
                      flex items-start gap-3
                      rounded-xl border
                      border-[var(--border-color)]
                      bg-[var(--bg-secondary)]
                      p-4
                    "
                  >
                    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-muted)]" />

                    <div className="min-w-0">
                      <dt className="text-xs text-[var(--text-muted)]">
                        {label}
                      </dt>

                      <dd className="mt-1 break-words text-sm font-medium text-[var(--text-primary)]">
                        {value}
                      </dd>
                    </div>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {/* Konum bilgileri */}
          <section>
            <h3 className="mb-3 font-semibold text-[var(--text-primary)]">
              Konum ve Adres
            </h3>

            <div
              className="
                overflow-hidden rounded-xl
                border border-[var(--border-color)]
                bg-[var(--bg-secondary)]
              "
            >
              <div className="space-y-3 p-4">
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 shrink-0 text-[var(--text-muted)]" />

                  <div>
                    <p className="text-sm font-medium text-[var(--text-primary)]">
                      {addressText}
                    </p>

                    <p className="mt-1 text-xs text-[var(--text-muted)]">
                      İl: {city || "Bilinmiyor"}
                    </p>

                    <p className="mt-1 text-xs text-[var(--text-muted)]">
                      İlçe: {location?.district || "Bilinmiyor"}
                    </p>
                  </div>
                </div>

                {hasCoordinates && (
                  <div className="rounded-lg bg-[var(--bg-elevated)] p-3 text-xs text-[var(--text-secondary)]">
                    <p>Enlem: {location.lat}</p>
                    <p>Boylam: {location.lng}</p>
                    <p>
                      Konum kaynağı: {location.coordinateSource || "Bilinmiyor"}
                    </p>
                  </div>
                )}
              </div>

              {/* Harita */}
              {hasCoordinates && (
                <iframe
                  title={`${kurum.name} harita konumu`}
                  src={`https://maps.google.com/maps?q=${location.lat},${location.lng}&z=15&output=embed`}
                  className="h-64 w-full border-0 sm:h-80"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              )}
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {location?.googleMapsUrl && (
                <a
                  href={location.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={primaryButton}
                >
                  <Navigation className="h-4 w-4" />
                  Google Haritalar
                </a>
              )}

              {location?.openStreetMapUrl && (
                <a
                  href={location.openStreetMapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={secondaryButton}
                >
                  <MapPin className="h-4 w-4" />
                  OpenStreetMap
                </a>
              )}
            </div>
          </section>

          {/* Görsel galerisi */}
          {(kurum.images?.length ?? 0) > 0 && (
            <section>
              <h3 className="mb-3 flex items-center gap-2 font-semibold text-[var(--text-primary)]">
                <ImageIcon className="h-4 w-4" />
                Kurum Görselleri
              </h3>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {kurum.images.map((image, index) => (
                  <a
                    key={`${image}-${index}`}
                    href={image}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="
                      overflow-hidden rounded-xl
                      border border-[var(--border-color)]
                      bg-[var(--bg-elevated)]
                    "
                  >
                    <img
                      src={image}
                      alt={`${kurum.name} görsel ${index + 1}`}
                      loading="lazy"
                      className="
                        h-32 w-full object-contain
                        transition-transform
                        hover:scale-105
                      "
                    />
                  </a>
                ))}
              </div>
            </section>
          )}

          {/* Infobox verileri */}
          {infoboxEntries.length > 0 && (
            <section>
              <h3 className="mb-3 font-semibold text-[var(--text-primary)]">
                Ayrıntılı Kurum Bilgileri
              </h3>

              <dl
                className="
                  divide-y divide-[var(--border-color)]
                  overflow-hidden rounded-xl border
                  border-[var(--border-color)]
                  bg-[var(--bg-secondary)]
                "
              >
                {infoboxEntries.map(([key, value]) => (
                  <div
                    key={key}
                    className="grid gap-1 p-3 sm:grid-cols-3 sm:gap-3"
                  >
                    <dt className="text-xs font-medium capitalize text-[var(--text-muted)]">
                      {key}
                    </dt>

                    <dd className="break-words text-sm text-[var(--text-primary)] sm:col-span-2">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {/* Wikipedia bölümleri */}
          {(kurum.sections?.length ?? 0) > 0 && (
            <section className="space-y-3">
              <h3 className="font-semibold text-[var(--text-primary)]">
                {isAdiyaman
                  ? "Görev ve Hizmet Bölümleri"
                  : "Wikipedia Bölümleri"}
              </h3>

              {kurum.sections.map((section, index) => (
                <details
                  key={`${section.title}-${index}`}
                  className="
                    rounded-xl border
                    border-[var(--border-color)]
                    bg-[var(--bg-secondary)]
                    p-4
                  "
                >
                  <summary className="cursor-pointer text-sm font-semibold text-[var(--text-primary)]">
                    {section.title}
                  </summary>

                  <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-[var(--text-secondary)]">
                    {section.content}
                  </p>
                </details>
              ))}
            </section>
          )}

          {/* Tam metin */}
          {kurum.fullText && (
            <details
              className="
                rounded-xl border
                border-[var(--border-color)]
                bg-[var(--bg-secondary)]
                p-4
              "
            >
              <summary className="cursor-pointer text-sm font-semibold text-[var(--text-primary)]">
                {isAdiyaman
                  ? "Kurum Hizmetleri ve Görevleri"
                  : "Wikipedia Tam Metni"}
              </summary>

              <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-[var(--text-secondary)]">
                {kurum.fullText}
              </p>
            </details>
          )}

          {/* Harici bağlantılar */}
          <section>
            <h3 className="mb-3 font-semibold text-[var(--text-primary)]">
              Bağlantılar
            </h3>

            <div className="flex flex-wrap gap-2">
              {kurum.website && (
                <a
                  href={kurum.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={primaryButton}
                >
                  <Globe className="h-4 w-4" />
                  Resmi Web Sitesi
                </a>
              )}

              {kurum.wikipediaUrl && (
                <a
                  href={kurum.wikipediaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={secondaryButton}
                >
                  <ExternalLink className="h-4 w-4" />

                  {isAdiyaman ? "Adıyaman Valiliği" : "Wikipedia"}
                </a>
              )}

              {serviceStandardsUrl && (
                <a
                  href={serviceStandardsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={secondaryButton}
                >
                  <FileText className="h-4 w-4" />
                  Hizmet Standartları (PDF)
                </a>
              )}

              <a
                href={`/api/kurumlar/${encodeURIComponent(kurum.slug)}`}
                target="_blank"
                rel="noopener noreferrer"
                className={secondaryButton}
              >
                <Code2 className="h-4 w-4" />
                JSON API
              </a>
            </div>
          </section>
          <footer className="border-t border-[var(--border-color)] pt-4 text-xs leading-relaxed text-[var(--text-muted)]">
            {isAdiyaman
              ? "Kurum bilgileri Adıyaman Valiliği ve açık konum kaynaklarından derlenmektedir."
              : "Kurum bilgileri Wikipedia, Wikidata ve açık konum kaynaklarından derlenmektedir."}{" "}
            Bilgilerin güncelliği için kurumun resmî web sitesini ziyaret
            ediniz.
          </footer>
        </div>
      </section>
    </div>
  );
}
