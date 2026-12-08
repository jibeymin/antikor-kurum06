import { Braces } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { ThemeToggle } from "./ThemeToggle";

interface NavbarProps {
  totalCount: number;
}

export function Navbar({ totalCount }: NavbarProps) {
  return (
    <header
      className="
        sticky top-0 z-30
        border-b border-[var(--border-color)]
        bg-[var(--bg-secondary)]/95
        backdrop-blur-xl
      "
    >
      <div
        className="
          mx-auto flex max-w-7xl
          items-center justify-between
          gap-3 px-4 py-4 sm:px-6
        "
      >
        {/* Marka alanı */}
        <a href="/" className="flex min-w-0 items-center gap-3">
          <BrandLogo />

          <div className="min-w-0">
            <h1
              className="
                truncate text-base font-bold
                tracking-tight
                text-[var(--text-primary)]
                sm:text-lg
              "
            >
              Antikor Kurum 06
            </h1>

            <p
              className="
                truncate text-xs
                text-[var(--text-muted)]
              "
            >
              Ankara Kamu Kurumları · {totalCount} kayıt
            </p>
          </div>
        </a>

        {/* Sağ navigasyon alanı */}
        <div className="flex shrink-0 items-center gap-2">
          <a
            href="/api/kurumlar"
            target="_blank"
            rel="noopener noreferrer"
            title="JSON API"
            aria-label="JSON API bağlantısını aç"
            className="
              inline-flex min-h-10
              items-center justify-center
              gap-2 rounded-xl
              border border-[var(--border-color)]
              bg-[var(--bg-card)]
              px-3.5 py-2
              text-sm font-medium
              text-[var(--text-primary)]
              transition-colors
              hover:bg-[var(--bg-elevated)]
            "
          >
            <Braces className="h-4 w-4" />

            <span className="hidden md:inline">JSON API</span>
          </a>

          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
