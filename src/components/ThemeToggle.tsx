"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "./ThemeProvider";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Açık temaya geç" : "Koyu temaya geç"}
      title={isDark ? "Açık temaya geç" : "Koyu temaya geç"}
      className="
        inline-flex min-h-10 items-center
        justify-center gap-2 rounded-xl
        border border-[var(--border-color)]
        bg-[var(--bg-elevated)]
        px-3.5 py-2
        text-sm font-medium
        text-[var(--text-primary)]
        transition-colors
        hover:bg-[var(--accent-primary)]
        hover:text-[var(--accent-text)]
      "
    >
      {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}

      <span className="hidden sm:inline">
        {isDark ? "Açık Tema" : "Koyu Tema"}
      </span>
    </button>
  );
}
