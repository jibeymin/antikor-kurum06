"use client";

import { useState } from "react";
import { Check, Copy, Terminal, ExternalLink, Database } from "lucide-react";

export function ApiDocsBanner() {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);

  const copyEndpoint = async () => {
    const url = `${window.location.origin}/api/kurumlar`;

    try {
      await navigator.clipboard.writeText(url);

      setCopied(true);
      setCopyError(false);

      window.setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      setCopyError(true);
    }
  };

  const linkClassName = `
    inline-flex min-h-10 items-center
    justify-center gap-2 rounded-xl
    border border-[var(--border-color)]
    bg-[var(--bg-card)]
    px-4 py-2 text-xs font-medium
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
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        {/* API açıklaması */}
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
                mt-2 max-w-xl text-sm
                leading-relaxed
                text-[var(--text-secondary)]
              "
            >
              Ankara kamu kurumlarının detaylı bilgilerine, adreslerine ve konum
              verilerine REST API üzerinden erişebilirsiniz. Android Retrofit ve
              harici projelerle uyumludur.
            </p>
          </div>
        </div>

        {/* API bağlantıları */}
        <div className="flex shrink-0 flex-wrap gap-2">
          <a
            href="/api/kurumlar"
            target="_blank"
            rel="noopener noreferrer"
            className={linkClassName}
          >
            <ExternalLink className="h-4 w-4" />
            REST API
          </a>

          <a
            href="/data/kurumlar.json"
            target="_blank"
            rel="noopener noreferrer"
            className={linkClassName}
          >
            <Database className="h-4 w-4" />
            JSON Veri
          </a>

          <button
            type="button"
            onClick={copyEndpoint}
            className="
              inline-flex min-h-10
              items-center justify-center
              gap-2 rounded-xl
              bg-[var(--accent-primary)]
              px-4 py-2 text-xs font-semibold
              text-[var(--accent-text)]
              transition-opacity hover:opacity-85
            "
          >
            {copied ? (
              <Check className="h-4 w-4" />
            ) : (
              <Copy className="h-4 w-4" />
            )}

            {copied ? "Kopyalandı!" : "API URL Kopyala"}
          </button>
        </div>
      </div>

      {/* Endpoint örneği */}
      <div
        className="
          mt-5 flex flex-wrap items-center gap-3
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
            text-emerald-700 dark:text-emerald-400
          "
        >
          GET
        </span>

        <code
          className="
            break-all text-xs
            text-[var(--text-primary)]
            sm:text-sm
          "
        >
          /api/kurumlar?compact=true
        </code>
      </div>

      <div aria-live="polite">
        {copyError && (
          <p className="mt-3 text-xs text-rose-700 dark:text-rose-400">
            API adresi kopyalanamadı. REST API bağlantısından adresi manuel
            olarak kopyalayabilirsiniz.
          </p>
        )}
      </div>
    </section>
  );
}
