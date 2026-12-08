"""HTML, Infobox, section, and 3-tier location parser for Wikipedia institution pages."""

from __future__ import annotations

import re
import unicodedata
from typing import Any
from urllib.parse import quote_plus

from bs4 import BeautifulSoup

from bot.config import ANKARA_DISTRICTS
from bot.scraper import fetch_wikidata_details, geocode_with_nominatim

TURKISH_CHAR_MAP = str.maketrans(
    {
        "ç": "c",
        "Ç": "c",
        "ğ": "g",
        "Ğ": "g",
        "ı": "i",
        "İ": "i",
        "ö": "o",
        "Ö": "o",
        "ş": "s",
        "Ş": "s",
        "ü": "u",
        "Ü": "u",
    }
)

_SKIPPED_SECTIONS = {"ayrıca bakınız", "kaynakça", "dış bağlantılar", "notlar"}


def slugify(text: str) -> str:
    """Convert a Turkish institution title into a clean ASCII URL slug."""
    normalized = text.translate(TURKISH_CHAR_MAP).lower()
    normalized = (
        unicodedata.normalize("NFKD", normalized)
        .encode("ascii", "ignore")
        .decode("ascii")
    )
    return re.sub(r"[^a-z0-9]+", "-", normalized).strip("-")


def _clean_text(text: str) -> str:
    """Remove citation brackets like [1] and collapse whitespace."""
    text = re.sub(r"\[\d+\]", "", text)
    text = re.sub(r"\s+", " ", text)
    return text.strip()


def infer_category(name: str, summary: str) -> str:
    """Classify the institution into a standard Turkish public-sector category."""
    lower = name.lower()
    if "bakanlığı" in lower:
        return "Bakanlık"
    if "genel müdürlüğü" in lower:
        return "Genel Müdürlük"
    if "başkanlığı" in lower:
        return "Başkanlık"
    if "kurulu" in lower or "üst kurulu" in lower:
        return "Kurul / Üst Kurul"
    if any(
        kw in lower or kw in summary.lower()
        for kw in ("araştırma", "tübitak", "enstitü")
    ):
        return "Araştırma ve Bilim Kurumu"
    return "Diğer Kamu Kurumu"


def infer_status(summary: str, infobox_map: dict[str, str]) -> str:
    """Detect whether an institution is active or defunct/dissolved."""
    combined = (
        f"{summary} {' '.join(infobox_map.keys())} {' '.join(infobox_map.values())}"
    ).lower()
    if any(
        word in combined
        for word in ("kapatıldı", "mülga", "lağvedildi", "devredildi", "sona erdi", "fesih")
    ):
        return "Mülga / Kapandı"
    return "Aktif"


def parse_sections(full_text: str) -> list[dict[str, str]]:
    """Split Wikipedia plain text into structured heading/content pairs."""
    if not full_text:
        return []

    sections: list[dict[str, str]] = []
    parts = re.split(r"\n==+\s*(.+?)\s*==+\n", full_text)
    for i in range(1, len(parts), 2):
        title = parts[i].strip()
        content = _clean_text(parts[i + 1]) if i + 1 < len(parts) else ""
        if title and content and title.lower() not in _SKIPPED_SECTIONS:
            sections.append({"title": title, "content": content})
    return sections


def detect_ankara_district(text: str | None) -> str | None:
    """Match an Ankara district name inside an address or description."""
    if not text:
        return None
    lower = text.lower()
    for district in ANKARA_DISTRICTS:
        if district.lower() in lower:
            return district
    return None


def parse_html_details(html: str) -> dict[str, Any]:
    """Extract lossless Infobox key-values, span.geo coordinates, logo, and images."""
    result: dict[str, Any] = {
        "infoboxRaw": {},
        "logoUrl": None,
        "images": [],
        "website": None,
        "shortName": None,
        "htmlLat": None,
        "htmlLng": None,
    }
    if not html:
        return result

    soup = BeautifulSoup(html, "lxml")

    seen_imgs: list[str] = []
    for img in soup.select("img"):
        src = img.get("src", "")
        if not src or "static/images" in src or "Icon" in src:
            continue
        full_src = f"https:{src}" if src.startswith("//") else src
        if full_src not in seen_imgs:
            seen_imgs.append(full_src)
    result["images"] = seen_imgs[:15]

    geo = soup.select_one("span.geo")
    if geo:
        nums = re.findall(r"[-+]?\d+\.\d+", geo.get_text(" ", strip=True))
        if len(nums) >= 2:
            result["htmlLat"] = float(nums[0])
            result["htmlLng"] = float(nums[1])

    infobox = soup.select_one("table.infobox")
    if not infobox:
        return result

    box_img = infobox.select_one("img")
    if box_img and box_img.get("src"):
        src = box_img["src"]
        result["logoUrl"] = f"https:{src}" if src.startswith("//") else src

    caption = infobox.select_one("caption, th.infobox-above")
    if caption:
        cap_text = _clean_text(caption.get_text(" ", strip=True))
        match = re.search(r"\(([A-ZÇĞİÖŞÜ0-9\-]{2,15})\)", cap_text)
        if match:
            result["shortName"] = match.group(1)

    for row in infobox.select("tr"):
        th = row.find("th")
        td = row.find("td")
        if not th or not td:
            continue
        key = _clean_text(th.get_text(" ", strip=True)).lower()
        val = _clean_text(td.get_text(" ", strip=True))
        if key and val:
            result["infoboxRaw"][key] = val

        if any(w in key for w in ("web", "site", "ağ sayfası", "internet", "resmî")):
            link = td.find("a", href=True)
            if link and link["href"].startswith("http"):
                result["website"] = link["href"]

    return result


def _find_field(fields: dict[str, str], candidates: tuple[str, ...]) -> str | None:
    """Find the first Infobox value whose key contains any candidate substring."""
    for key, value in fields.items():
        if any(c in key for c in candidates):
            return value
    return None


def _resolve_location(
    title: str,
    summary: str,
    address: str | None,
    bundle: dict[str, Any],
    parsed: dict[str, Any],
    wd: dict[str, Any],
) -> dict[str, Any]:
    """Resolve full Ankara location (district, address, lat/lng, map URLs) across 3 sources."""
    lat = bundle.get("wikiLat") or parsed["htmlLat"]
    lng = bundle.get("wikiLng") or parsed["htmlLng"]
    coord_source: str | None = (
        "wikipedia" if (lat is not None and lng is not None) else None
    )

    if lat is None and wd["lat"] is not None:
        lat, lng = wd["lat"], wd["lng"]
        coord_source = "wikidata"

    district = detect_ankara_district(address) or detect_ankara_district(summary)

    if lat is None:
        clean_addr = (address or "").strip().lower()
        is_generic_addr = clean_addr in (
            "",
            "ankara",
            "ankara, türkiye",
            "türkiye",
            "ankara / türkiye",
        )
        query_candidate = (
            f"{title}, Ankara, Türkiye"
            if is_generic_addr
            else f"{address}, Ankara, Türkiye"
        )
        nom = geocode_with_nominatim(query_candidate)
        if not nom and not is_generic_addr:
            nom = geocode_with_nominatim(f"{title}, Ankara, Türkiye")
        if nom:
            lat, lng = nom["lat"], nom["lng"]
            coord_source = "nominatim"
            if not address and nom.get("display_name"):
                address = nom["display_name"]
            if not district and nom.get("district"):
                district = detect_ankara_district(nom["district"]) or nom["district"]

    if lat is not None and lng is not None:
        google_maps_url = (
            f"https://www.google.com/maps/search/?api=1&query={lat},{lng}"
        )
        osm_url: str | None = (
            f"https://www.openstreetmap.org/?mlat={lat}&mlon={lng}#map=16/{lat}/{lng}"
        )
    else:
        google_maps_url = (
            f"https://www.google.com/maps/search/?api=1&query={quote_plus(f'{title} Ankara')}"
        )
        osm_url = None

    return {
        "city": "Ankara",
        "district": district,
        "address": address,
        "lat": lat,
        "lng": lng,
        "coordinateSource": coord_source,
        "googleMapsUrl": google_maps_url,
        "openStreetMapUrl": osm_url,
    }


def build_institution_record(
    bundle: dict[str, Any], source_category: str
) -> dict[str, Any]:
    """Assemble the full JSON schema record for a single institution."""
    title = bundle.get("title", "").strip()
    summary = _clean_text(bundle.get("summary", ""))
    full_text = _clean_text(bundle.get("fullText", ""))
    sections = parse_sections(bundle.get("fullText", ""))

    parsed = parse_html_details(bundle.get("html", ""))
    infobox_raw: dict[str, str] = parsed["infoboxRaw"]
    wd = fetch_wikidata_details(bundle.get("wikidataId"))

    website = parsed["website"] or wd["website"]
    address = (
        _find_field(infobox_raw, ("merkez", "genel merkez", "konum", "adres"))
        or wd["address"]
    )
    founded = _find_field(infobox_raw, ("kuruluş", "kurulus", "oluşum"))
    dissolved = _find_field(infobox_raw, ("fesih", "kapanış", "kapatılma", "sona erme"))
    leader = _find_field(
        infobox_raw, ("başkan", "genel müdür", "müsteşar", "yönetici", "lider")
    )
    parent = _find_field(
        infobox_raw, ("bağlı", "üst kurum", "bakanlık", "yargı yetkisi")
    )
    budget = _find_field(infobox_raw, ("bütçe", "butce"))
    employees = _find_field(infobox_raw, ("çalışan", "personel", "kadro"))
    motto = _find_field(infobox_raw, ("slogan", "motto", "düstur"))
    phone = _find_field(infobox_raw, ("telefon", "tel"))
    email = _find_field(infobox_raw, ("e-posta", "eposta", "mail"))

    location = _resolve_location(title, summary, address, bundle, parsed, wd)

    short_name = parsed["shortName"]
    if not short_name and summary:
        match = re.search(r"\b([A-ZÇĞİÖŞÜ]{2,10})\b", summary[:180])
        if match and match.group(1) not in {"TC", "T.C."}:
            short_name = match.group(1)

    return {
        "id": bundle["pageid"],
        "wikidataId": bundle.get("wikidataId"),
        "slug": slugify(title),
        "name": title,
        "shortName": short_name,
        "category": infer_category(title, summary),
        "sourceCategory": source_category,
        "status": infer_status(summary, infobox_raw),
        "summary": summary or "Wikipedia üzerinde özet metin bulunamadı.",
        "fullText": full_text,
        "sections": sections,
        "logoUrl": bundle.get("thumbnail") or parsed["logoUrl"],
        "images": parsed["images"],
        "wikipediaUrl": bundle.get("fullurl", ""),
        "website": website,
        "founded": founded,
        "dissolved": dissolved,
        "leader": leader,
        "parentInstitution": parent,
        "budget": budget,
        "employees": employees,
        "motto": motto,
        "phone": phone,
        "email": email,
        "location": location,
        "wikipediaCategories": bundle.get("categories", []),
        "infoboxRaw": infobox_raw,
    }
