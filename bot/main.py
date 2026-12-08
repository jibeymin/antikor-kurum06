"""Entry point for scraping Ankara public institutions from Turkish Wikipedia."""

from __future__ import annotations

from bot.exporter import export_datasets
from bot.parser import build_institution_record
from bot.scraper import collect_institution_pages, fetch_page_bundle


def run() -> None:
    """Collect institution pages, parse full metadata/location, and export JSON."""
    print("[1/3] Wikipedia kategori uyeleri ve alt kategoriler toplaniyor...")
    pages = collect_institution_pages()
    print(f"Toplam {len(pages)} benzersiz kurum sayfasi bulundu.")

    records = []
    print("[2/3] Tam kurum verileri, Infobox ve koordinat/konum bilgileri cekiliyor...")
    for idx, page in enumerate(pages, start=1):
        try:
            bundle = fetch_page_bundle(page["pageid"])
            record = build_institution_record(bundle, page["sourceCategory"])
            records.append(record)
            loc = record["location"]
            coord_info = (
                f"{loc['lat']:.4f}, {loc['lng']:.4f} ({loc['coordinateSource']})"
                if loc["lat"] is not None
                else "Koordinat yok"
            )
            print(
                f"  [{idx}/{len(pages)}] OK -> {record['name']} | "
                f"{loc['district'] or '-'} | {coord_info}"
            )
        except Exception as exc:
            print(f"  [{idx}/{len(pages)}] HATA ({page['title']}): {exc}")

    print("[3/3] JSON dosyalari diske yaziliyor...")
    export_datasets(records)
    print(f"Tamamlandi! Toplam {len(records)} kurum kaydedildi.")


if __name__ == "__main__":
    run()
