import { NextResponse } from "next/server";
import { getKurumDataset } from "@/lib/kurumService";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug } = await context.params;
    const dataset = getKurumDataset();

    const found = dataset.kurumlar.find(
      (kurum) => kurum.slug === slug || String(kurum.id) === slug,
    );

    if (!found) {
      return NextResponse.json(
        { error: "Kurum bulunamadı." },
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
      { error: "Kurum detayları alınamadı." },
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
