"""Entry point for scraping Adıyaman provincial public institutions from adiyaman.gov.tr."""

from __future__ import annotations

from bot.adiyaman_parser import build_adiyaman_record
from bot.adiyaman_scraper import (
    collect_adiyaman_institutions,
    fetch_adiyaman_detail_page,
)
from bot.config import (
    ADIYAMAN_KURUMLAR_OUTPUT_PATH,
    ADIYAMAN_META_OUTPUT_PATH,
    ADIYAMAN_SOURCE_URL,
)
from bot.exporter import export_datasets


def run() -> None:
    """Collect Adıyaman provincial service units, parse metadata/location, and export JSON."""
    print("[1/3] Adıyaman Valiliği Hizmet Birimleri listesi çekiliyor...")
    entries = collect_adiyaman_institutions()
    print(f"Toplam {len(entries)} il kurumu bulundu (ilçeler hariç).")

    records = []
    print("[2/3] Kurum detayları, yöneticiler ve koordinat/konum bilgileri çekiliyor...")
    for idx, entry in enumerate(entries, start=1):
        try:
            bundle = fetch_adiyaman_detail_page(entry)
            record = build_adiyaman_record(bundle)
            records.append(record)
            loc = record["location"]
            coord_info = (
                f"{loc['lat']:.4f}, {loc['lng']:.4f} ({loc['coordinateSource']})"
                if loc["lat"] is not None
                else "Koordinat yok"
            )
            print(
                f"  [{idx}/{len(entries)}] OK -> {record['name']} | "
                f"{record['leader'] or '-'} | {coord_info}"
            )
        except Exception as exc:
            print(f"  [{idx}/{len(entries)}] HATA ({entry['listTitle']}): {exc}")

    print("[3/3] Adıyaman JSON dosyaları diske yazılıyor...")
    export_datasets(
        records,
        kurumlar_path=ADIYAMAN_KURUMLAR_OUTPUT_PATH,
        meta_path=ADIYAMAN_META_OUTPUT_PATH,
        source_url=ADIYAMAN_SOURCE_URL,
    )
    print(
        f"Tamamlandı! Toplam {len(records)} Adıyaman kurumu "
        f"{ADIYAMAN_KURUMLAR_OUTPUT_PATH.name} dosyasına kaydedildi."
    )


if __name__ == "__main__":
    run()
