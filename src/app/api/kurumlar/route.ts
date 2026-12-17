import { NextRequest, NextResponse } from "next/server";
import {
  filterKurumlar,
  getKurumDataset,
  isCityFilter,
} from "@/lib/kurumService";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const cityParam = searchParams.get("city") ?? "ankara";

    if (!isCityFilter(cityParam)) {
      return NextResponse.json(
        {
          error: "Geçersiz il parametresi.",
          allowedCities: ["ankara", "adiyaman", "all"],
        },
        {
          status: 400,
          headers: {
            "Access-Control-Allow-Origin": "*",
          },
        },
      );
    }

    const q = searchParams.get("q") ?? undefined;

    const category = searchParams.get("category") ?? undefined;

    const status = searchParams.get("status") ?? undefined;

    const district = searchParams.get("district") ?? undefined;

    const hasCoordinates = searchParams.get("hasCoordinates") === "true";

    const compact = searchParams.get("compact") === "true";

    const limitParam = Number(searchParams.get("limit") ?? "0");

    const pageParam = Number(searchParams.get("page") ?? "1");

    if (
      !Number.isSafeInteger(limitParam) ||
      limitParam < 0 ||
      !Number.isSafeInteger(pageParam) ||
      pageParam < 1
    ) {
      return NextResponse.json(
        {
          error: "Geçersiz sayfalama parametreleri.",
        },
        {
          status: 400,
          headers: {
            "Access-Control-Allow-Origin": "*",
          },
        },
      );
    }

    const dataset = getKurumDataset(cityParam);

    const filtered = filterKurumlar(dataset.kurumlar, {
      q,
      category,
      status,
      district,
      hasCoordinates,
    });

    const sliced =
      limitParam > 0
        ? filtered.slice((pageParam - 1) * limitParam, pageParam * limitParam)
        : filtered;

    const items = compact
      ? sliced.map(({ fullText, sections, ...rest }) => rest)
      : sliced;

    return NextResponse.json(
      {
        meta: {
          ...dataset.meta,
          filteredCount: filtered.length,
          returnedCount: items.length,
          page: pageParam,
        },
        kurumlar: items,
      },
      {
        headers: {
          "Access-Control-Allow-Origin": "*",
        },
      },
    );
  } catch (error) {
    console.error("Kurum API hatası:", error);

    return NextResponse.json(
      {
        error: "Kurum verileri alınamadı.",
      },
      {
        status: 500,
        headers: {
          "Access-Control-Allow-Origin": "*",
        },
      },
    );
  }
}

export function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}
