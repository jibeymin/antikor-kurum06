"use client";

import { useState } from "react";

import { Check, Copy, Terminal, ExternalLink, Database } from "lucide-react";

const API_ENDPOINTS = [
  {
    name: "Ankara",
    plateCode: "06",
    description: "Varsayılan API",
    endpoint: "/api/kurumlar",
    dataUrl: "/data/kurumlar.json",
  },
  {
    name: "Adıyaman",
    plateCode: "02",
    description: "İl merkezi kurumları",
    endpoint: "/api/kurumlar?city=adiyaman",
    dataUrl: "/data/adiyaman-kurumlar.json",
  },
  {
    name: "Tümü",
    plateCode: null,
    description: "Birleşik veri seti",
    endpoint: "/api/kurumlar?city=all",
    dataUrl: null,
  },
];

export function ApiDocsBanner() {
  const [copiedEndpoint, setCopiedEndpoint] = useState<string | null>(null);

  const [copyError, setCopyError] = useState(false);

  async function copyEndpoint(endpoint: string) {
    const url = `${window.location.origin}${endpoint}`;

    try {
      await navigator.clipboard.writeText(url);

      setCopiedEndpoint(endpoint);
      setCopyError(false);
    } catch {
      setCopiedEndpoint(null);
      setCopyError(true);
    }
  }

  const linkClassName = `
    inline-flex min-h-10 items-center
    justify-center gap-2 rounded-xl
    border border-[var(--border-color)]
    bg-[var(--bg-card)]
    px-3.5 py-2 text-xs font-medium
    text-[var(--text-primary)]
    transition-colors
    hover:bg-[var(--bg-elevated)]
  `;

  return (
    <section
      className="
        overflow-hidden rounded-2xl
        border border-[var(--border-color)]
        bg-[var(--bg-secondary)]
        p-5 sm:p-6
      "
    >
      {/* API BAŞLIĞI */}

      <div className="flex items-start gap-4">
        <div
          className="
            flex h-12 w-12 shrink-0
            items-center justify-center
            rounded-xl
            bg-[var(--bg-elevated)]
            text-[var(--text-primary)]
          "
        >
          <Terminal className="h-6 w-6" />
        </div>

        <div className="min-w-0">
          <span
            className="
              text-xs font-medium uppercase
              tracking-wider
              text-[var(--text-muted)]
            "
          >
            Geliştirici API
          </span>

          <h2
            className="
              mt-1 text-base font-bold
              text-[var(--text-primary)]
              sm:text-lg
            "
          >
            Açık Veri ve JSON API
          </h2>

          <p
            className="
              mt-2 max-w-2xl text-sm
              leading-relaxed
              text-[var(--text-secondary)]
            "
          >
            Ankara ve Adıyaman kamu kurumlarının detaylı bilgilerine,
            adreslerine ve konum verilerine REST API üzerinden erişebilirsiniz.
            Android Retrofit ve harici projelerle uyumludur.
          </p>
        </div>
      </div>

      {/* API KARTLARI */}

      <div className="mt-6 grid gap-3 lg:grid-cols-3">
        {API_ENDPOINTS.map((item) => {
          const copied = copiedEndpoint === item.endpoint;

          return (
            <article
              key={item.endpoint}
              className="
                flex min-w-0 flex-col
                rounded-2xl border
                border-[var(--border-color)]
                bg-[var(--bg-card)]
                p-4
              "
            >
              <div className="flex items-center gap-2">
                {item.plateCode && (
                  <span
                    className="
                      rounded-lg
                      bg-[var(--accent-primary)]
                      px-2.5 py-1.5
                      text-xs font-bold
                      text-[var(--accent-text)]
                    "
                  >
                    {item.plateCode}
                  </span>
                )}

                <h3 className="text-sm font-semibold">{item.name}</h3>
              </div>

              <p className="mt-2 text-xs text-[var(--text-muted)]">
                {item.description}
              </p>

              {/* ENDPOINT */}

              <div
                className="
                  mt-4 flex flex-wrap items-center gap-2
                  rounded-xl border
                  border-[var(--border-color)]
                  bg-[var(--bg-primary)]
                  p-3
                "
              >
                <span
                  className="
                    rounded-md bg-emerald-500/15
                    px-2 py-1 text-xs font-bold
                    text-emerald-700
                    dark:text-emerald-400
                  "
                >
                  GET
                </span>

                <code
                  className="
                    min-w-0 break-all text-xs
                    text-[var(--text-primary)]
                  "
                >
                  {item.endpoint}
                </code>
              </div>

              {/* BAĞLANTILAR */}

              <div className="mt-auto flex flex-wrap gap-2 pt-4">
                <a
                  href={item.endpoint}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkClassName}
                >
                  <ExternalLink className="h-4 w-4" />
                  REST API
                </a>

                {item.dataUrl && (
                  <a
                    href={item.dataUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={linkClassName}
                  >
                    <Database className="h-4 w-4" />
                    JSON
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => copyEndpoint(item.endpoint)}
                  className="
                    inline-flex min-h-10
                    items-center justify-center gap-2
                    rounded-xl
                    bg-[var(--accent-primary)]
                    px-3.5 py-2 text-xs font-semibold
                    text-[var(--accent-text)]
                    transition-opacity hover:opacity-85
                  "
                >
                  {copied ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}

                  {copied ? "Kopyalandı!" : "URL Kopyala"}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* GERİYE DÖNÜK UYUMLULUK */}

      <div
        className="
          mt-5 rounded-xl
          border border-[var(--border-color)]
          bg-[var(--bg-primary)]
          p-4
        "
      >
        <p className="text-sm font-semibold">Geriye dönük API uyumluluğu</p>

        <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
          İl parametresi belirtilmediğinde API varsayılan olarak Ankara
          kurumlarını döndürür. Mevcut Android ve harici istemcilerin API
          adresini değiştirmesine gerek yoktur.
        </p>
      </div>

      {/* SORGU ÖRNEKLERİ */}

      <div className="mt-4 space-y-2">
        <h3 className="text-xs font-semibold text-[var(--text-muted)]">
          Örnek API sorguları
        </h3>

        {[
          "/api/kurumlar?compact=true",
          "/api/kurumlar?city=adiyaman&compact=true",
          "/api/kurumlar?city=all&limit=20&page=1",
          "/api/kurumlar?city=adiyaman&hasCoordinates=true",
        ].map((example) => (
          <div
            key={example}
            className="
              flex flex-wrap items-center gap-2
              rounded-xl border
              border-[var(--border-color)]
              bg-[var(--bg-primary)]
              px-4 py-3
            "
          >
            <span
              className="
                rounded-md bg-emerald-500/15
                px-2 py-1 text-xs font-bold
                text-emerald-700
                dark:text-emerald-400
              "
            >
              GET
            </span>

            <code className="break-all text-xs text-[var(--text-primary)]">
              {example}
            </code>
          </div>
        ))}
      </div>

      {/* KOPYALAMA BİLDİRİMİ */}

      <div aria-live="polite">
        {copyError ? (
          <p className="mt-3 text-xs text-rose-700 dark:text-rose-400">
            API adresi kopyalanamadı. REST API bağlantısından adresi manuel
            olarak kopyalayabilirsiniz.
          </p>
        ) : copiedEndpoint ? (
          <p className="mt-3 text-xs text-[var(--text-muted)]">
            API adresi panoya kopyalandı.
          </p>
        ) : null}
      </div>
    </section>
  );
}
