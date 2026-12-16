"""HTML, section, leader, and location parser for Adıyaman Valiliği service units."""

from __future__ import annotations

import re
import zlib
from typing import Any
from urllib.parse import quote_plus, urljoin

from bs4 import BeautifulSoup, Tag

from bot.config import ADIYAMAN_BASE_URL, ADIYAMAN_ID_OFFSET, ADIYAMAN_SOURCE_URL
from bot.parser import _clean_text, infer_category, slugify
from bot.scraper import geocode_with_nominatim

_PLACEHOLDER_IMAGES = ("golge_resmi.jpg",)

# Fallback search aliases for OpenStreetMap Nominatim when the exact page title has no hit.
_NOMINATIM_ALIASES: dict[str, tuple[str, ...]] = {
    "adiyaman-calisma-ve-is-kurumu-il-mudurlugu": (
        "İŞKUR Adıyaman, Adıyaman, Türkiye",
        "Adıyaman Çalışma ve İş Kurumu İl Müdürlüğü, Adıyaman",
    ),
    "cevre-ve-sehircilik-il-mudurlugu": (
        "Adıyaman Çevre Şehircilik ve İklim Değişikliği İl Müdürlüğü, Adıyaman, Türkiye",
        "Çevre ve Şehircilik İl Müdürlüğü, Adıyaman, Türkiye",
    ),
    "adiyaman-defterdarligi": (
        "Adıyaman Defterdarlığı, Adıyaman, Türkiye",
        "Adıyaman Defterdarlık, Adıyaman, Türkiye",
    ),
    "sosyal-guvenlik-il-mudurlugu": (
        "Adıyaman Sosyal Güvenlik İl Müdürlüğü, Adıyaman, Türkiye",
    ),
    "adiyaman-112-acil-cagri-ve-koordinasyon-mudurlugu": (
        "Adıyaman 112 Acil Çağrı Merkezi, Adıyaman, Türkiye",
    ),
    "adiyaman-il-nufus-ve-vatandaslik-mudurlugu": (
        "Adıyaman İl Nüfus ve Vatandaşlık Müdürlüğü, Adıyaman, Türkiye",
        "Adıyaman Nüfus Müdürlüğü, Adıyaman, Türkiye",
    ),
    "il-tarim-ve-orman-mudurlugu": (
        "Adıyaman İl Tarım, Adıyaman, Türkiye",
        "Gıda Tarım ve Hayvancılık Bakanlığı İl Müdürlüğü, Adıyaman, Türkiye",
    ),
    "aile-ve-sosyal-hizmetler-il-mudurlugu": (
        "Adıyaman Aile ve Sosyal Politikalar İl Müdürlüğü, Adıyaman, Türkiye",
        "Adıyaman Aile ve Sosyal, Adıyaman, Türkiye",
    ),
    "il-muftulugu": (
        "Adıyaman İl Müftülüğü, Adıyaman, Türkiye",
        "Adıyaman Müftülüğü, Adıyaman, Türkiye",
    ),
    "genclik-ve-spor-il-mudurlugu": (
        "Adıyaman Gençlik ve Spor İl Müdürlüğü, Adıyaman, Türkiye",
    ),
}

_SHORT_NAME_RULES: tuple[tuple[str, str], ...] = (
    ("sosyal güvenlik", "SGK"),
    ("çalışma ve iş kurumu", "İŞKUR"),
    ("112 acil çağrı", "112 AÇM"),
    ("milli eğitim", "MEB"),
    ("tarım ve orman", "TOB"),
    ("gençlik ve spor", "GSB"),
    ("göç idaresi", "GİB"),
)


def _normalize_url(raw_url: str) -> str:
    """Resolve relative or protocol-relative URLs on adiyaman.gov.tr."""
    cleaned = raw_url.strip()
    if cleaned.startswith("//"):
        return f"https:{cleaned}"
    if cleaned.startswith("http://") or cleaned.startswith("https://"):
        return cleaned
    return urljoin(f"{ADIYAMAN_BASE_URL}/", cleaned)


def _normalize_name(list_title: str, page_title: str | None) -> str:
    """Normalize institution name from list & page heading while fixing uppercase quirks."""
    candidate = (page_title or list_title).strip()
    candidate = re.sub(r"^ADIYAMAN\s+", "Adıyaman ", candidate)
    candidate = re.sub(r"^İL\s+", "İl ", candidate)
    candidate = re.sub(r"\s+", " ", candidate).strip()
    if candidate.lower() == "defterdarlık":
        return "Adıyaman Defterdarlığı"
    return candidate


def _infer_adiyaman_category(name: str, summary: str) -> str:
    """Classify an Adıyaman provincial institution into a clear Turkish category."""
    lower = name.lower()
    if "komutanlığı" in lower:
        return "Komutanlık"
    if "defterdarlığı" in lower or "defterdarlık" in lower:
        return "Defterdarlık"
    if "müftülüğü" in lower:
        return "İl Müftülüğü"
    if "müdürlüğü" in lower:
        return "İl Müdürlüğü"
    return infer_category(name, summary)


def _infer_short_name(name: str) -> str | None:
    """Return a well-known Turkish public agency abbreviation when applicable."""
    lower = name.lower()
    for needle, abbr in _SHORT_NAME_RULES:
        if needle in lower:
            return abbr
    return None


def _build_stable_id(slug: str) -> int:
    """Generate a deterministic positive 32-bit integer ID that won't collide with Wikipedia pageids."""
    return ADIYAMAN_ID_OFFSET + (zlib.crc32(slug.encode("utf-8")) % 10_000_000)


def _parse_director_card(col3: Tag | None) -> dict[str, Any]:
    """Extract director photo (ignoring placeholder silhouettes), title, and name from col-lg-3."""
    if not col3:
        return {"photoUrl": None, "leaderTitle": None, "leaderName": None}

    photo_url: str | None = None
    img = col3.select_one("img")
    if img and img.get("src"):
        src = img["src"].strip()
        if not any(ph in src.lower() for ph in _PLACEHOLDER_IMAGES):
            photo_url = _normalize_url(src)

    lines = [
        _clean_text(line)
        for line in col3.get_text("\n").splitlines()
        if _clean_text(line)
    ]

    leader_title: str | None = None
    leader_name: str | None = None
    if len(lines) == 2:
        leader_title, leader_name = lines[0], lines[1]
    elif len(lines) >= 3:
        # Handles wrapped titles like ['İl 112 Acil Çağrı ve', 'Koordinasyon Müdürü', 'Seydi KÖREDE']
        # or rank + name like ['İl Jandarma Komutanı', 'Jandarma Albay', 'Fahri SEMİZ'].
        if any(
            kw in lines[0].lower()
            for kw in ("müdür", "komutan", "defterdar", "müftü")
        ) and not any(
            kw in lines[1].lower()
            for kw in ("müdür", "komutan", "defterdar", "müftü")
        ):
            leader_title = lines[0]
            leader_name = " ".join(lines[1:])
        else:
            leader_title = " ".join(lines[:-1])
            leader_name = lines[-1]
    elif len(lines) == 1:
        leader_title = lines[0]

    return {
        "photoUrl": photo_url,
        "leaderTitle": leader_title,
        "leaderName": leader_name,
    }


def _extract_links(container: Tag) -> dict[str, str | None]:
    """Extract external official website and Kamu Hizmet Standartları PDF link."""
    website: str | None = None
    pdf_url: str | None = None

    for anchor in container.select("a[href]"):
        href = (anchor.get("href") or "").strip()
        if not href or href == "#" or href.startswith("javascript:"):
            continue
        full_href = _normalize_url(href)
        if full_href.endswith("/#"):
            continue
        if ".pdf" in full_href.lower() and not pdf_url:
            pdf_url = full_href
        elif "adiyaman.gov.tr" not in full_href and not website:
            website = full_href

    return {"website": website, "pdfUrl": pdf_url}


def _is_heading_line(line: str, bold_texts: set[str]) -> bool:
    """Heuristically identify section headings inside col-lg-9 text."""
    if len(line) > 110 or len(line) < 4:
        return False
    if line.endswith((".", ",", ";", ":")):
        return False
    if re.match(r"^([a-zçğıöşü]\)|\d+[\.\-\)])\s*", line, re.IGNORECASE):
        return False
    if line in bold_texts:
        return True
    if line.isupper() and len(line.split()) <= 10:
        return True
    if any(
        line.lower().endswith(suffix)
        for suffix in ("görevleri", "görev tanımı", "görev ve yetkileri", "birimleri")
    ):
        return True
    return False


def _parse_body_and_sections(col9: Tag | None) -> dict[str, Any]:
    """Extract clean summary, fullText, structured sections, and any inline contact info."""
    if not col9:
        return {
            "summary": "T.C. Adıyaman Valiliği Hizmet Birimleri sayfası.",
            "fullText": "",
            "sections": [],
            "phone": None,
            "email": None,
        }

    # Clone via BeautifulSoup string to avoid mutating the outer soup
    work = BeautifulSoup(str(col9), "lxml")
    for tag in work.select("script, style, .share-buttons"):
        tag.decompose()

    bold_texts = {
        _clean_text(tag.get_text(" ", strip=True))
        for tag in work.select("h1, h2, h3, h4, h5, strong, b")
        if _clean_text(tag.get_text(" ", strip=True))
    }

    raw_lines = [
        _clean_text(line)
        for line in work.get_text("\n").splitlines()
        if _clean_text(line)
    ]

    full_text = "\n".join(raw_lines)
    full_text_clean = _clean_text(" ".join(raw_lines))

    sections: list[dict[str, str]] = []
    current_title: str | None = None
    current_lines: list[str] = []

    for line in raw_lines:
        if _is_heading_line(line, bold_texts):
            if current_title and current_lines:
                sections.append(
                    {
                        "title": current_title,
                        "content": _clean_text(" ".join(current_lines)),
                    }
                )
            elif not current_title and current_lines:
                sections.append(
                    {
                        "title": "Genel Bilgi",
                        "content": _clean_text(" ".join(current_lines)),
                    }
                )
            current_title = line
            current_lines = []
        else:
            current_lines.append(line)

    if current_lines:
        sections.append(
            {
                "title": current_title or "Görev ve Hizmet Tanımı",
                "content": _clean_text(" ".join(current_lines)),
            }
        )

    # Build a crisp summary from the first non-heading lines (max ~320 chars)
    summary_parts: list[str] = []
    for line in raw_lines:
        if _is_heading_line(line, bold_texts):
            continue
        summary_parts.append(line)
        joined = " ".join(summary_parts)
        if len(joined) >= 220:
            break

    summary_raw = _clean_text(" ".join(summary_parts)) or full_text_clean
    if len(summary_raw) > 320:
        cut = summary_raw[:317].rsplit(" ", 1)[0]
        summary = f"{cut}..."
    else:
        summary = summary_raw or "T.C. Adıyaman Valiliği Hizmet Birimleri sayfası."

    phone_match = re.search(
        r"(?:\+90|0)\s*\(?\d{3}\)?[\s\-]*\d{3}[\s\-]*\d{2}[\s\-]*\d{2}",
        full_text,
    )
    email_match = re.search(
        r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}",
        full_text,
    )

    return {
        "summary": summary,
        "fullText": full_text_clean,
        "sections": sections[:12],
        "phone": phone_match.group(0).strip() if phone_match else None,
        "email": email_match.group(0).strip() if email_match else None,
    }


def _is_within_adiyaman(nom: dict[str, Any]) -> bool:
    """Reject false-positive Nominatim hits outside Adıyaman province (e.g. Malatya/Sivas)."""
    display_name = (nom.get("display_name") or "").lower()
    lat = nom.get("lat")
    lng = nom.get("lng")
    if lat is None or lng is None:
        return False
    # Exclude hits in other provinces even if the street/shop name includes 'Adıyaman'
    if "adıyaman" not in display_name and "adiyaman" not in display_name:
        return False
    return 37.4 <= float(lat) <= 38.2 and 37.5 <= float(lng) <= 39.2


def _resolve_adiyaman_location(name: str, slug: str) -> dict[str, Any]:
    """Resolve Adıyaman location (city=Adıyaman, district=Merkez) and Nominatim coordinates."""
    queries: list[str] = []
    if "adıyaman" in name.lower():
        queries.append(f"{name}, Adıyaman, Türkiye")
    else:
        queries.append(f"Adıyaman {name}, Adıyaman, Türkiye")
        queries.append(f"{name}, Adıyaman, Türkiye")

    for alias in _NOMINATIM_ALIASES.get(slug, ()):
        if alias not in queries:
            queries.append(alias)

    lat: float | None = None
    lng: float | None = None
    address: str | None = None
    coord_source: str | None = None

    for query in queries:
        nom = geocode_with_nominatim(query)
        if nom and _is_within_adiyaman(nom):
            lat = nom["lat"]
            lng = nom["lng"]
            address = nom.get("display_name")
            coord_source = "nominatim"
            break

    if lat is not None and lng is not None:
        google_maps_url = (
            f"https://www.google.com/maps/search/?api=1&query={lat},{lng}"
        )
        osm_url: str | None = (
            f"https://www.openstreetmap.org/?mlat={lat}&mlon={lng}#map=16/{lat}/{lng}"
        )
    else:
        search_term = name if "adıyaman" in name.lower() else f"Adıyaman {name}"
        google_maps_url = (
            f"https://www.google.com/maps/search/?api=1&query={quote_plus(search_term)}"
        )
        osm_url = None

    return {
        "city": "Adıyaman",
        "district": "Merkez",
        "address": address,
        "lat": lat,
        "lng": lng,
        "coordinateSource": coord_source,
        "googleMapsUrl": google_maps_url,
        "openStreetMapUrl": osm_url,
    }


def build_adiyaman_record(bundle: dict[str, Any]) -> dict[str, Any]:
    """Assemble a schema-compatible institution record from an Adıyaman Valiliği page."""
    soup = BeautifulSoup(bundle["html"], "lxml")
    container = soup.select_one("div.detail-content-container")

    h2 = container.select_one("h2.page-title") if container else None
    page_title = _clean_text(h2.get_text(" ", strip=True)) if h2 else None
    name = _normalize_name(bundle["listTitle"], page_title)
    slug = slugify(name)

    col3 = container.select_one("div.col-lg-3") if container else None
    col9 = container.select_one("div.col-lg-9") if container else None

    director = _parse_director_card(col3)
    links = _extract_links(container) if container else {"website": None, "pdfUrl": None}
    body = _parse_body_and_sections(col9)
    location = _resolve_adiyaman_location(name, slug)

    photo_url = director["photoUrl"]
    images = [photo_url] if photo_url else []
    website = links["website"] or bundle["url"]

    infobox_raw: dict[str, str] = {
        "il": "Adıyaman",
        "ilçe": "Merkez",
        "üst kurum": "T.C. Adıyaman Valiliği",
        "kaynak sayfa": bundle["url"],
    }
    if director["leaderTitle"]:
        infobox_raw["yönetici ünvanı"] = director["leaderTitle"]
    if director["leaderName"]:
        infobox_raw["yönetici"] = director["leaderName"]
    if links["website"]:
        infobox_raw["resmî web sitesi"] = links["website"]
    if links["pdfUrl"]:
        infobox_raw["hizmet standartları"] = links["pdfUrl"]
    if location["address"]:
        infobox_raw["adres"] = location["address"]

    return {
        "id": _build_stable_id(slug),
        "wikidataId": None,
        "slug": slug,
        "name": name,
        "shortName": _infer_short_name(name),
        "category": _infer_adiyaman_category(name, body["summary"]),
        "sourceCategory": "Adıyaman Valiliği Hizmet Birimleri",
        "status": "Aktif",
        "summary": body["summary"],
        "fullText": body["fullText"],
        "sections": body["sections"],
        "logoUrl": photo_url,
        "images": images,
        "wikipediaUrl": bundle["url"],
        "website": website,
        "founded": None,
        "dissolved": None,
        "leader": director["leaderName"],
        "parentInstitution": "T.C. Adıyaman Valiliği",
        "budget": None,
        "employees": None,
        "motto": None,
        "phone": body["phone"],
        "email": body["email"],
        "location": location,
        "wikipediaCategories": ["Adıyaman Valiliği Hizmet Birimleri"],
        "infoboxRaw": infobox_raw,
    }
