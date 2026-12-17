import fs from "node:fs";
import path from "node:path";
import type { CityFilter, Kurum, KurumDataset } from "@/types/kurum";

export type { CityFilter } from "@/types/kurum";

const ANKARA_DATA_PATH = path.join(
  process.cwd(),
  "public",
  "data",
  "kurumlar.json",
);

const ADIYAMAN_DATA_PATH = path.join(
  process.cwd(),
  "public",
  "data",
  "adiyaman-kurumlar.json",
);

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

function readDataset(filePath: string): KurumDataset {
  if (!fs.existsSync(filePath)) {
    return getEmptyDataset();
  }

  const raw = fs
    .readFileSync(filePath, "utf-8")
    .replace(/^\uFEFF/, "")
    .trim();

  if (!raw) {
    return getEmptyDataset();
  }

  return JSON.parse(raw) as KurumDataset;
}

export function isCityFilter(value: string): value is CityFilter {
  return value === "ankara" || value === "adiyaman" || value === "all";
}

function mergeDatasets(
  ankara: KurumDataset,
  adiyaman: KurumDataset,
): KurumDataset {
  const kurumlar = [...ankara.kurumlar, ...adiyaman.kurumlar];

  const categories = new Set(kurumlar.map((item) => item.category));

  const generatedAt =
    [ankara.meta.generatedAt, adiyaman.meta.generatedAt]
      .filter(Boolean)
      .sort()
      .pop() ?? "";

  const sourceUrls = Array.from(
    new Set([ankara.meta.sourceUrl, adiyaman.meta.sourceUrl].filter(Boolean)),
  );

  return {
    meta: {
      sourceUrl: sourceUrls[0] ?? "",
      sourceUrls,
      generatedAt,
      totalCount: kurumlar.length,
      categoryCount: categories.size,
    },
    kurumlar,
  };
}

export function getKurumDataset(city: CityFilter = "ankara"): KurumDataset {
  switch (city) {
    case "adiyaman":
      return readDataset(ADIYAMAN_DATA_PATH);

    case "all":
      return mergeDatasets(
        readDataset(ANKARA_DATA_PATH),
        readDataset(ADIYAMAN_DATA_PATH),
      );

    case "ankara":
    default:
      return readDataset(ANKARA_DATA_PATH);
  }
}

function normalizeCity(value: string): string {
  return value.trim().toLocaleLowerCase("tr-TR").replace(/ı/g, "i");
}

export function filterKurumlar(
  kurumlar: Kurum[],
  params: {
    q?: string;
    category?: string;
    status?: string;
    district?: string;
    city?: string;
    hasCoordinates?: boolean;
  },
): Kurum[] {
  const q = params.q?.trim().toLocaleLowerCase("tr-TR") ?? "";

  const category = params.category?.trim() ?? "";
  const status = params.status?.trim() ?? "";
  const district = params.district?.trim() ?? "";
  const city = normalizeCity(params.city ?? "");

  return kurumlar.filter((item) => {
    if (
      city &&
      city !== "tümü" &&
      city !== "all" &&
      normalizeCity(item.location?.city ?? "") !== city
    ) {
      return false;
    }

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
