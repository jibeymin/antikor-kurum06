import { NextResponse } from "next/server";
import { getKurumDataset } from "@/lib/kurumService";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  context: {
    params: Promise<{ slug: string }>;
  },
) {
  try {
    const { slug } = await context.params;

    const matchesKurum = (kurum: { slug: string; id: number }) =>
      kurum.slug === slug || String(kurum.id) === slug;

    const ankaraDataset = getKurumDataset("ankara");

    let found = ankaraDataset.kurumlar.find(matchesKurum);

    if (!found) {
      const adiyamanDataset = getKurumDataset("adiyaman");

      found = adiyamanDataset.kurumlar.find(matchesKurum);
    }

    if (!found) {
      return NextResponse.json(
        {
          error: "Kurum bulunamadı.",
        },
        {
          status: 404,
          headers: {
            "Access-Control-Allow-Origin": "*",
          },
        },
      );
    }

    return NextResponse.json(found, {
      headers: {
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch (error) {
    console.error("Kurum detay API hatası:", error);

    return NextResponse.json(
      {
        error: "Kurum detayları alınamadı.",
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
