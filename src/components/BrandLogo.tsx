"use client";

import { useState } from "react";
import { Building2 } from "lucide-react";

export function BrandLogo() {
  const [imageError, setImageError] = useState(false);

  return (
    <div className="flex h-12 w-12 shrink-0 items-center justify-center">
      {!imageError ? (
        <img
          src="/brand/logo.png"
          alt="Antikor Kurum 06"
          width={48}
          height={48}
          onError={() => setImageError(true)}
          className="h-full w-full object-contain"
        />
      ) : (
        <Building2 className="h-7 w-7 text-[var(--text-primary)]" />
      )}
    </div>
  );
}
