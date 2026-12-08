import fs from "node:fs";
import path from "node:path";
import type { Kurum, KurumDataset } from "@/types/kurum";

const DATA_PATH = path.join(process.cwd(), "public", "data", "kurumlar.json");

function getEmptyDataset(): KurumDataset {
  return {
    meta: {
      sourceUrl: "",
      generatedAt: "",
      totalCount: 0,
      categoryCount: 0,
    },
    kurumlar: [],
  };
}

export function getKurumDataset(): KurumDataset {
  if (!fs.existsSync(DATA_PATH)) {
    return getEmptyDataset();
  }

  const raw = fs.readFileSync(DATA_PATH, "utf-8").trim();

  if (!raw) {
    return getEmptyDataset();
  }

  return JSON.parse(raw) as KurumDataset;
}

export function filterKurumlar(
  kurumlar: Kurum[],
  params: {
    q?: string;
    category?: string;
    status?: string;
    district?: string;
    hasCoordinates?: boolean;
  },
): Kurum[] {
  const q = params.q?.trim().toLocaleLowerCase("tr-TR") ?? "";

  const category = params.category?.trim() ?? "";
  const status = params.status?.trim() ?? "";
  const district = params.district?.trim() ?? "";

  return kurumlar.filter((item) => {
    if (category && category !== "Tümü" && item.category !== category) {
      return false;
    }

    if (status && status !== "Tümü" && item.status !== status) {
      return false;
    }

    if (
      district &&
      district !== "Tümü" &&
      item.location?.district !== district
    ) {
      return false;
    }

    if (
      params.hasCoordinates &&
      (item.location?.lat == null || item.location?.lng == null)
    ) {
      return false;
    }

    if (q) {
      const haystack = `
        ${item.name}
        ${item.shortName ?? ""}
        ${item.summary}
        ${item.location?.address ?? ""}
        ${item.location?.district ?? ""}
      `.toLocaleLowerCase("tr-TR");

      return haystack.includes(q);
    }

    return true;
  });
}
