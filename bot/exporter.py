"""JSON dataset and summary metadata writer."""

from __future__ import annotations

import json
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from bot.config import (
    KURUMLAR_OUTPUT_PATH,
    META_OUTPUT_PATH,
    OUTPUT_DIR,
    SOURCE_CATEGORY_URL,
)


def export_datasets(
    records: list[dict[str, Any]],
    *,
    kurumlar_path: Path = KURUMLAR_OUTPUT_PATH,
    meta_path: Path = META_OUTPUT_PATH,
    source_url: str = SOURCE_CATEGORY_URL,
) -> None:
    """Write normalized institution records and summary stats to disk."""
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    now_iso = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

    sorted_records = sorted(records, key=lambda r: r["name"].casefold())

    category_counts = dict(
        Counter(r["category"] for r in sorted_records).most_common()
    )
    district_counts = dict(
        Counter(
            r["location"]["district"]
            for r in sorted_records
            if r["location"].get("district")
        ).most_common()
    )
    active_count = sum(1 for r in sorted_records if r["status"] == "Aktif")

    meta = {
        "sourceUrl": source_url,
        "generatedAt": now_iso,
        "totalCount": len(sorted_records),
        "activeCount": active_count,
        "defunctCount": len(sorted_records) - active_count,
        "withWebsiteCount": sum(1 for r in sorted_records if r.get("website")),
        "withLogoCount": sum(1 for r in sorted_records if r.get("logoUrl")),
        "withCoordinatesCount": sum(
            1 for r in sorted_records if r["location"].get("lat") is not None
        ),
        "categories": category_counts,
        "districts": district_counts,
    }

    payload = {
        "meta": {
            "sourceUrl": source_url,
            "generatedAt": now_iso,
            "totalCount": len(sorted_records),
            "categoryCount": len(category_counts),
        },
        "kurumlar": sorted_records,
    }

    kurumlar_path.write_text(
        json.dumps(payload, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    meta_path.write_text(
        json.dumps(meta, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
