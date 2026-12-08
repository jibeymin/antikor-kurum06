"""MediaWiki, Wikidata, and OpenStreetMap Nominatim client helpers."""

from __future__ import annotations

import time
from typing import Any

import requests

from bot.config import (
    ENABLE_NOMINATIM_FALLBACK,
    HEADERS,
    NOMINATIM_DELAY_SECONDS,
    NOMINATIM_SEARCH_URL,
    REQUEST_TIMEOUT_SECONDS,
    SOURCE_CATEGORY_TITLE,
    WIKIDATA_API_URL,
    WIKIPEDIA_API_URL,
    WIKI_DELAY_SECONDS,
)

_SESSION = requests.Session()
_SESSION.headers.update(HEADERS)


def _get_json(url: str, params: dict[str, Any]) -> dict[str, Any]:
    """Send a GET request and decode the JSON response."""
    response = _SESSION.get(url, params=params, timeout=REQUEST_TIMEOUT_SECONDS)
    response.raise_for_status()
    return response.json()


def _extract_wikidata_lat_lng(coord_obj: dict[str, Any]) -> tuple[float | None, float | None]:
    """Extract float latitude/longitude pair from a Wikidata globecoordinate dict."""
    lat = coord_obj.get("latitude")
    lng = coord_obj.get("longitude")
    if lat is None or lng is None:
        return None, None
    return float(lat), float(lng)


def fetch_category_members(
    category_title: str = SOURCE_CATEGORY_TITLE,
) -> list[dict[str, Any]]:
    """Fetch all category members across MediaWiki cmcontinue pagination."""
    members: list[dict[str, Any]] = []
    cmcontinue: str | None = None

    while True:
        params: dict[str, Any] = {
            "action": "query",
            "format": "json",
            "list": "categorymembers",
            "cmtitle": category_title,
            "cmlimit": 500,
        }
        if cmcontinue:
            params["cmcontinue"] = cmcontinue

        data = _get_json(WIKIPEDIA_API_URL, params)
        members.extend(data.get("query", {}).get("categorymembers", []))

        cmcontinue = data.get("continue", {}).get("cmcontinue")
        if not cmcontinue:
            break
        time.sleep(WIKI_DELAY_SECONDS)

    return members


def resolve_page_by_title(title: str) -> dict[str, Any] | None:
    """Resolve a page title (following redirects) to its canonical pageid and title."""
    data = _get_json(
        WIKIPEDIA_API_URL,
        {
            "action": "query",
            "format": "json",
            "titles": title,
            "redirects": 1,
        },
    )
    for page_id, info in data.get("query", {}).get("pages", {}).items():
        if int(page_id) > 0 and "missing" not in info:
            return {"pageid": int(page_id), "title": info["title"]}
    return None


def collect_institution_pages() -> list[dict[str, Any]]:
    """Collect both direct articles (ns=0) and main pages of subcategories (ns=14)."""
    raw_members = fetch_category_members()
    unique_pages: dict[int, dict[str, Any]] = {}

    for item in raw_members:
        ns = item.get("ns")
        title = item.get("title", "")
        pageid = item.get("pageid")

        if ns == 0 and pageid:
            unique_pages[pageid] = {
                "pageid": pageid,
                "title": title,
                "sourceCategory": "Doğrudan Madde",
            }
        elif ns == 14 and title.startswith("Kategori:"):
            clean_name = title.removeprefix("Kategori:").strip()
            resolved = resolve_page_by_title(clean_name)
            time.sleep(WIKI_DELAY_SECONDS)

            if not resolved:
                sub_members = fetch_category_members(title)
                first_article = next((m for m in sub_members if m.get("ns") == 0), None)
                if first_article and first_article.get("pageid"):
                    resolved = {
                        "pageid": int(first_article["pageid"]),
                        "title": first_article["title"],
                    }

            if resolved and resolved["pageid"] not in unique_pages:
                unique_pages[resolved["pageid"]] = {
                    "pageid": resolved["pageid"],
                    "title": resolved["title"],
                    "sourceCategory": title,
                }

    return sorted(unique_pages.values(), key=lambda x: x["title"])


def fetch_wikidata_details(wikidata_id: str | None) -> dict[str, Any]:
    """Fetch coordinates (P625/P159), website (P856), and street address (P6375) from Wikidata."""
    result: dict[str, Any] = {
        "lat": None,
        "lng": None,
        "website": None,
        "address": None,
    }
    if not wikidata_id:
        return result

    try:
        data = _get_json(
            WIKIDATA_API_URL,
            {
                "action": "wbgetentities",
                "format": "json",
                "ids": wikidata_id,
                "props": "claims",
            },
        )
        claims = data.get("entities", {}).get(wikidata_id, {}).get("claims", {})

        if "P625" in claims:
            val = (
                claims["P625"][0]
                .get("mainsnak", {})
                .get("datavalue", {})
                .get("value", {})
            )
            if isinstance(val, dict):
                result["lat"], result["lng"] = _extract_wikidata_lat_lng(val)

        if result["lat"] is None and "P159" in claims:
            for stmt in claims["P159"]:
                qual_coords = stmt.get("qualifiers", {}).get("P625", [])
                if qual_coords:
                    val = qual_coords[0].get("datavalue", {}).get("value", {})
                    if isinstance(val, dict):
                        lat, lng = _extract_wikidata_lat_lng(val)
                        if lat is not None:
                            result["lat"], result["lng"] = lat, lng
                            break

        if "P856" in claims:
            site = (
                claims["P856"][0]
                .get("mainsnak", {})
                .get("datavalue", {})
                .get("value")
            )
            if isinstance(site, str) and site.startswith("http"):
                result["website"] = site

        if "P6375" in claims:
            addr = (
                claims["P6375"][0]
                .get("mainsnak", {})
                .get("datavalue", {})
                .get("value", {})
            )
            if isinstance(addr, dict) and addr.get("text"):
                result["address"] = addr["text"]
    except Exception:
        pass

    return result


def geocode_with_nominatim(query_text: str) -> dict[str, Any] | None:
    """Resolve coordinates and address in Ankara via OpenStreetMap Nominatim."""
    if not ENABLE_NOMINATIM_FALLBACK or not query_text:
        return None

    time.sleep(NOMINATIM_DELAY_SECONDS)
    try:
        items = _get_json(
            NOMINATIM_SEARCH_URL,
            {
                "q": query_text,
                "format": "jsonv2",
                "addressdetails": 1,
                "limit": 1,
                "countrycodes": "tr",
            },
        )
        if not isinstance(items, list) or not items:
            return None

        top = items[0]
        # Il/bolge merkezi (orn. Ankara il siniri -> Cubuk) yanlis koordinatlarini ele
        if top.get("addresstype") in ("state", "province", "country") or (
            top.get("class") == "boundary" and top.get("type") == "administrative"
        ):
            return None

        addr = top.get("address", {})
        district = (
            addr.get("town")
            or addr.get("suburb")
            or addr.get("city_district")
            or addr.get("county")
        )
        return {
            "lat": float(top["lat"]),
            "lng": float(top["lon"]),
            "display_name": top.get("display_name"),
            "district": district,
        }
    except Exception:
        return None


def fetch_page_bundle(pageid: int) -> dict[str, Any]:
    """Fetch summary, full text, coordinates, thumbnail, categories, and parsed HTML."""
    meta_data = _get_json(
        WIKIPEDIA_API_URL,
        {
            "action": "query",
            "format": "json",
            "pageids": pageid,
            "prop": "extracts|pageimages|info|coordinates|pageprops|categories",
            "exintro": 1,
            "explaintext": 1,
            "piprop": "thumbnail",
            "pithumbsize": 600,
            "inprop": "url",
            "cllimit": "max",
            "clshow": "!hidden",
        },
    )
    page_meta = meta_data.get("query", {}).get("pages", {}).get(str(pageid), {})
    time.sleep(WIKI_DELAY_SECONDS)

    full_data = _get_json(
        WIKIPEDIA_API_URL,
        {
            "action": "query",
            "format": "json",
            "pageids": pageid,
            "prop": "extracts",
            "explaintext": 1,
        },
    )
    full_text = (
        full_data.get("query", {})
        .get("pages", {})
        .get(str(pageid), {})
        .get("extract", "")
    )
    time.sleep(WIKI_DELAY_SECONDS)

    parse_data = _get_json(
        WIKIPEDIA_API_URL,
        {
            "action": "parse",
            "format": "json",
            "pageid": pageid,
            "prop": "text",
            "disableeditsection": 1,
        },
    )
    html_text = parse_data.get("parse", {}).get("text", {}).get("*", "")

    coords_list = page_meta.get("coordinates", [])
    wiki_lat = coords_list[0].get("lat") if coords_list else None
    wiki_lng = coords_list[0].get("lon") if coords_list else None
    wikidata_id = page_meta.get("pageprops", {}).get("wikibase_item")

    categories = [
        c.get("title", "").removeprefix("Kategori:")
        for c in page_meta.get("categories", [])
        if c.get("title")
    ]

    return {
        "pageid": pageid,
        "wikidataId": wikidata_id,
        "title": page_meta.get("title", ""),
        "summary": page_meta.get("extract", ""),
        "fullText": full_text,
        "thumbnail": page_meta.get("thumbnail", {}).get("source"),
        "fullurl": page_meta.get("fullurl", ""),
        "wikiLat": wiki_lat,
        "wikiLng": wiki_lng,
        "categories": categories,
        "html": html_text,
    }
