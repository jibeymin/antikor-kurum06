# Bot ve Tam Veri + Konum Çekme Rehberi (Sen — Geliştirici 1)

Bu rehberdeki kodu `bot/` klasöründeki 6 dosyaya yazdığında bot:
1. Wikipedia kategorisindeki **doğrudan maddeleri (`ns=0`) ve alt kategorileri (`ns=14`)** toplar (`TÜBİTAK`, `AFAD`, `Merkez Bankası`, `Emniyet`, `PTT`, `TOKİ` vb. dahil).
2. Kurum sayfasındaki **özet, tam metin (`fullText`), başlık bölümleri (`sections`), tüm görseller (`images`), tüm Wikipedia kategorileri (`wikipediaCategories`) ve Infobox tablosunun tamamını (`infoboxRaw`)** kayıpsız çeker.
3. **3 Katmanlı Konum Motoru** ile kurumun **ilçesini, açık adresini, enlem-boylamını (`lat`, `lng`) ve Google Maps / OpenStreetMap linklerini** otomatik bulur:
   - **Katman 1:** Wikipedia sayfasındaki doğrudan koordinat (`prop=coordinates` veya HTML `span.geo`).
   - **Katman 2:** Bağlı Wikidata kaydı (`P625` koordinat, `P856` resmi site, `P6375` adres, `P159` merkez konum koordinatı).
   - **Katman 3:** OpenStreetMap **Nominatim** ücretsiz geocoding servisi (kurum adı veya adresten `Ankara` içi kesin enlem/boylam ve açık adres bulma).

---

## Adım Adım Çalıştırma Sırası

1. `git checkout main && git pull --rebase origin main`
2. Aşağıdaki 6 dosyayı sırasıyla doldur.
3. Sanal ortamı kur ve botu çalıştır:
   ```powershell
   cd bot
   python -m venv .venv
   .\.venv\Scripts\Activate.ps1
   pip install -r requirements.txt
   cd ..
   python -m bot.main
   ```
4. `public/data/kurumlar.json` ve `public/data/meta.json` dosyalarını kontrol et (ortalama 1–2 dakika sürer).
5. `git add bot/ public/data/ && git commit -m "feat(bot): tam veri ve konum cekme botu eklendi" && git pull --rebase origin main && git push origin main`

---

## Dosya 1: `bot/requirements.txt`

```text
requests>=2.32.3
beautifulsoup4>=4.12.3
lxml>=5.3.0
```

---

## Dosya 2: `bot/config.py`

```python
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
OUTPUT_DIR = BASE_DIR / "public" / "data"
KURUMLAR_OUTPUT_PATH = OUTPUT_DIR / "kurumlar.json"
META_OUTPUT_PATH = OUTPUT_DIR / "meta.json"

WIKIPEDIA_API_URL = "https://tr.wikipedia.org/w/api.php"
WIKIDATA_API_URL = "https://www.wikidata.org/w/api.php"
NOMINATIM_SEARCH_URL = "https://nominatim.openstreetmap.org/search"

SOURCE_CATEGORY_TITLE = "Kategori:Ankara ili merkezli kamu kurumları"
SOURCE_CATEGORY_URL = (
    "https://tr.wikipedia.org/wiki/Kategori:Ankara_ili_merkezli_kamu_kurumlar%C4%B1"
)

HEADERS = {
    "User-Agent": "AntikorKurum06Bot/1.0 (https://github.com/jibeymin/antikor-kurum06; open-data-ankara)"
}

REQUEST_TIMEOUT_SECONDS = 20
WIKI_DELAY_SECONDS = 0.2
NOMINATIM_DELAY_SECONDS = 1.05  # Nominatim politikası: saniyede en fazla 1 istek
ENABLE_NOMINATIM_FALLBACK = True

ANKARA_DISTRICTS = (
    "Akyurt", "Altındağ", "Ayaş", "Bala", "Beypazarı", "Çamlıdere",
    "Çankaya", "Çubuk", "Elmadağ", "Etimesgut", "Evren", "Gölbaşı",
    "Güdül", "Haymana", "Kahramankazan", "Kalecik", "Keçiören",
    "Kızılcahamam", "Mamak", "Nallıhan", "Polatlı", "Pursaklar",
    "Sincan", "Şereflikoçhisar", "Yenimahalle",
)
```

---

## Dosya 3: `bot/scraper.py`

```python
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


def _get_json(url: str, params: dict[str, Any]) -> dict[str, Any]:
    response = requests.get(
        url,
        params=params,
        headers=HEADERS,
        timeout=REQUEST_TIMEOUT_SECONDS,
    )
    response.raise_for_status()
    return response.json()


def fetch_category_members(category_title: str = SOURCE_CATEGORY_TITLE) -> list[dict[str, Any]]:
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
            if resolved and resolved["pageid"] not in unique_pages:
                unique_pages[resolved["pageid"]] = {
                    "pageid": resolved["pageid"],
                    "title": resolved["title"],
                    "sourceCategory": title,
                }

    return sorted(unique_pages.values(), key=lambda x: x["title"])


def fetch_wikidata_details(wikidata_id: str | None) -> dict[str, Any]:
    """Wikidata uzerinden koordinat (P625 / P159), resmi site (P856) ve adres (P6375) ceker."""
    result: dict[str, Any] = {"lat": None, "lng": None, "website": None, "address": None}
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

        # P625: dogrudan koordinat
        if "P625" in claims:
            val = claims["P625"][0].get("mainsnak", {}).get("datavalue", {}).get("value", {})
            if "latitude" in val and "longitude" in val:
                result["lat"] = float(val["latitude"])
                result["lng"] = float(val["longitude"])

        # P159 (genel merkez) qualifier icinde P625 varsa
        if result["lat"] is None and "P159" in claims:
            for stmt in claims["P159"]:
                qual_coords = stmt.get("qualifiers", {}).get("P625", [])
                if qual_coords:
                    val = qual_coords[0].get("datavalue", {}).get("value", {})
                    if "latitude" in val and "longitude" in val:
                        result["lat"] = float(val["latitude"])
                        result["lng"] = float(val["longitude"])
                        break

        # P856: resmi web sitesi
        if "P856" in claims:
            site = claims["P856"][0].get("mainsnak", {}).get("datavalue", {}).get("value")
            if isinstance(site, str) and site.startswith("http"):
                result["website"] = site

        # P6375: acik sokak adresi
        if "P6375" in claims:
            addr = claims["P6375"][0].get("mainsnak", {}).get("datavalue", {}).get("value", {})
            if isinstance(addr, dict) and addr.get("text"):
                result["address"] = addr["text"]
    except Exception:
        pass

    return result


def geocode_with_nominatim(query_text: str) -> dict[str, Any] | None:
    """OpenStreetMap Nominatim ile Ankara icinde enlem/boylam ve acik adres arar."""
    if not ENABLE_NOMINATIM_FALLBACK or not query_text:
        return None

    time.sleep(NOMINATIM_DELAY_SECONDS)
    try:
        response = requests.get(
            NOMINATIM_SEARCH_URL,
            params={
                "q": query_text,
                "format": "jsonv2",
                "addressdetails": 1,
                "limit": 1,
                "countrycodes": "tr",
            },
            headers=HEADERS,
            timeout=REQUEST_TIMEOUT_SECONDS,
        )
        response.raise_for_status()
        items = response.json()
        if not items:
            return None

        top = items[0]
        addr = top.get("address", {})
        district = addr.get("town") or addr.get("suburb") or addr.get("city_district") or addr.get("county")
        return {
            "lat": float(top["lat"]),
            "lng": float(top["lon"]),
            "display_name": top.get("display_name"),
            "district": district,
        }
    except Exception:
        return None


def fetch_page_bundle(pageid: int) -> dict[str, Any]:
    """Wikipedia ozet, tam metin, koordinat, gorsel, kategori ve HTML icerigini ceker."""
    # 1. Giris ozeti + koordinat + gorsel + wikidata id + kategoriler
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

    # 2. Sayfanin tam duz metni (bolumler dahil)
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

    # 3. Infobox ve tam HTML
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
```

---

## Dosya 4: `bot/parser.py`

```python
import re
import unicodedata
from typing import Any
from urllib.parse import quote_plus
from bs4 import BeautifulSoup

from bot.config import ANKARA_DISTRICTS
from bot.scraper import fetch_wikidata_details, geocode_with_nominatim


TURKISH_CHAR_MAP = str.maketrans(
    {
        "ç": "c", "Ç": "c", "ğ": "g", "Ğ": "g", "ı": "i", "İ": "i",
        "ö": "o", "Ö": "o", "ş": "s", "Ş": "s", "ü": "u", "Ü": "u",
    }
)


def slugify(text: str) -> str:
    normalized = text.translate(TURKISH_CHAR_MAP).lower()
    normalized = unicodedata.normalize("NFKD", normalized).encode("ascii", "ignore").decode("ascii")
    return re.sub(r"[^a-z0-9]+", "-", normalized).strip("-")


def _clean_text(text: str) -> str:
    text = re.sub(r"\[\d+\]", "", text)
    text = re.sub(r"\s+", " ", text)
    return text.strip()


def infer_category(name: str, summary: str) -> str:
    lower = name.lower()
    if "bakanlığı" in lower:
        return "Bakanlık"
    if "genel müdürlüğü" in lower:
        return "Genel Müdürlük"
    if "başkanlığı" in lower:
        return "Başkanlık"
    if "kurulu" in lower or "üst kurulu" in lower:
        return "Kurul / Üst Kurul"
    if any(k in lower or k in summary.lower() for k in ("araştırma", "tübitak", "enstitü")):
        return "Araştırma ve Bilim Kurumu"
    return "Diğer Kamu Kurumu"


def infer_status(summary: str, infobox_map: dict[str, str]) -> str:
    combined = f"{summary} {' '.join(infobox_map.keys())} {' '.join(infobox_map.values())}".lower()
    if any(w in combined for w in ("kapatıldı", "mülga", "lağvedildi", "devredildi", "sona erdi", "fesih")):
        return "Mülga / Kapandı"
    return "Aktif"


def parse_sections(full_text: str) -> list[dict[str, str]]:
    """Wikipedia duz metnindeki == Baslik == bolumlerini yapilandirir."""
    if not full_text:
        return []

    sections: list[dict[str, str]] = []
    parts = re.split(r"\n==+\s*(.+?)\s*==+\n", full_text)
    # parts[0] giris metni; sonraki ciftler (baslik, icerik)
    for i in range(1, len(parts), 2):
        title = parts[i].strip()
        content = _clean_text(parts[i + 1]) if i + 1 < len(parts) else ""
        if title and content and title.lower() not in ("ayrıca bakınız", "kaynakça", "dış bağlantılar"):
            sections.append({"title": title, "content": content})
    return sections


def detect_ankara_district(text: str | None) -> str | None:
    if not text:
        return None
    lower = text.lower()
    for district in ANKARA_DISTRICTS:
        if district.lower() in lower:
            return district
    return None


def parse_html_details(html: str) -> dict[str, Any]:
    """Infobox satirlari, span.geo koordinati, logo ve sayfadaki tum gorselleri cikarir."""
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

    # Sayfadaki tum temiz gorseller
    seen_imgs: list[str] = []
    for img in soup.select("img"):
        src = img.get("src", "")
        if not src or "static/images" in src or "Icon" in src:
            continue
        full_src = f"https:{src}" if src.startswith("//") else src
        if full_src not in seen_imgs:
            seen_imgs.append(full_src)
    result["images"] = seen_imgs[:15]

    # HTML icindeki span.geo koordinati (orn: 39.92077; 32.85411)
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
        m = re.search(r"\(([A-ZÇĞİÖŞÜ0-9\-]{2,15})\)", cap_text)
        if m:
            result["shortName"] = m.group(1)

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
    for key, value in fields.items():
        if any(c in key for c in candidates):
            return value
    return None


def build_institution_record(bundle: dict[str, Any], source_category: str) -> dict[str, Any]:
    title = bundle.get("title", "").strip()
    summary = _clean_text(bundle.get("summary", ""))
    full_text = _clean_text(bundle.get("fullText", ""))
    sections = parse_sections(bundle.get("fullText", ""))

    parsed = parse_html_details(bundle.get("html", ""))
    infobox_raw: dict[str, str] = parsed["infoboxRaw"]
    wd = fetch_wikidata_details(bundle.get("wikidataId"))

    # Kurumsal alanlar
    website = parsed["website"] or wd["website"]
    address = _find_field(infobox_raw, ("merkez", "genel merkez", "konum", "adres")) or wd["address"]
    founded = _find_field(infobox_raw, ("kuruluş", "kurulus", "oluşum"))
    dissolved = _find_field(infobox_raw, ("fesih", "kapanış", "kapatılma", "sona erme"))
    leader = _find_field(infobox_raw, ("başkan", "genel müdür", "müsteşar", "yönetici", "lider"))
    parent = _find_field(infobox_raw, ("bağlı", "üst kurum", "bakanlık", "yargı yetkisi"))
    budget = _find_field(infobox_raw, ("bütçe", "butce"))
    employees = _find_field(infobox_raw, ("çalışan", "personel", "kadro"))
    motto = _find_field(infobox_raw, ("slogan", "motto", "düstur"))
    phone = _find_field(infobox_raw, ("telefon", "tel"))
    email = _find_field(infobox_raw, ("e-posta", "eposta", "mail"))

    # 3 Katmanli Konum & Koordinat Cozumu
    lat = bundle.get("wikiLat") or parsed["htmlLat"]
    lng = bundle.get("wikiLng") or parsed["htmlLng"]
    coord_source = "wikipedia" if (lat is not None and lng is not None) else None

    if lat is None and wd["lat"] is not None:
        lat, lng = wd["lat"], wd["lng"]
        coord_source = "wikidata"

    district = detect_ankara_district(address) or detect_ankara_district(summary)

    if lat is None:
        query_candidate = f"{address}, Ankara, Türkiye" if address else f"{title}, Ankara, Türkiye"
        nom = geocode_with_nominatim(query_candidate)
        if not nom and address:
            nom = geocode_with_nominatim(f"{title}, Ankara, Türkiye")
        if nom:
            lat, lng = nom["lat"], nom["lng"]
            coord_source = "nominatim"
            if not address and nom.get("display_name"):
                address = nom["display_name"]
            if not district and nom.get("district"):
                district = detect_ankara_district(nom["district"]) or nom["district"]

    if lat is not None and lng is not None:
        google_maps_url = f"https://www.google.com/maps/search/?api=1&query={lat},{lng}"
        osm_url = f"https://www.openstreetmap.org/?mlat={lat}&mlon={lng}#map=16/{lat}/{lng}"
    else:
        google_maps_url = f"https://www.google.com/maps/search/?api=1&query={quote_plus(f'{title} Ankara')}"
        osm_url = None

    short_name = parsed["shortName"]
    if not short_name and summary:
        m = re.search(r"\b([A-ZÇĞİÖŞÜ]{2,10})\b", summary[:180])
        if m and m.group(1) not in {"TC", "T.C."}:
            short_name = m.group(1)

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
        "location": {
            "city": "Ankara",
            "district": district,
            "address": address,
            "lat": lat,
            "lng": lng,
            "coordinateSource": coord_source,
            "googleMapsUrl": google_maps_url,
            "openStreetMapUrl": osm_url,
        },
        "wikipediaCategories": bundle.get("categories", []),
        "infoboxRaw": infobox_raw,
    }
```

---

## Dosya 5: `bot/exporter.py`

```python
import json
from collections import Counter
from datetime import datetime, timezone
from typing import Any

from bot.config import (
    KURUMLAR_OUTPUT_PATH,
    META_OUTPUT_PATH,
    OUTPUT_DIR,
    SOURCE_CATEGORY_URL,
)


def export_datasets(records: list[dict[str, Any]]) -> None:
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    now_iso = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

    category_counts = dict(Counter(r["category"] for r in records))
    district_counts = dict(
        Counter(r["location"]["district"] for r in records if r["location"].get("district"))
    )
    active_count = sum(1 for r in records if r["status"] == "Aktif")

    meta = {
        "sourceUrl": SOURCE_CATEGORY_URL,
        "generatedAt": now_iso,
        "totalCount": len(records),
        "activeCount": active_count,
        "defunctCount": len(records) - active_count,
        "withWebsiteCount": sum(1 for r in records if r.get("website")),
        "withLogoCount": sum(1 for r in records if r.get("logoUrl")),
        "withCoordinatesCount": sum(
            1 for r in records if r["location"].get("lat") is not None
        ),
        "categories": category_counts,
        "districts": district_counts,
    }

    payload = {
        "meta": {
            "sourceUrl": SOURCE_CATEGORY_URL,
            "generatedAt": now_iso,
            "totalCount": len(records),
            "categoryCount": len(category_counts),
        },
        "kurumlar": records,
    }

    KURUMLAR_OUTPUT_PATH.write_text(
        json.dumps(payload, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    META_OUTPUT_PATH.write_text(
        json.dumps(meta, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
```

---

## Dosya 6: `bot/main.py`

```python
from bot.exporter import export_datasets
from bot.parser import build_institution_record
from bot.scraper import collect_institution_pages, fetch_page_bundle


def run() -> None:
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
            coord_info = f"{loc['lat']:.4f}, {loc['lng']:.4f} ({loc['coordinateSource']})" if loc["lat"] else "Koordinat yok"
            print(f"  [{idx}/{len(pages)}] OK -> {record['name']} | {loc['district'] or '-'} | {coord_info}")
        except Exception as exc:
            print(f"  [{idx}/{len(pages)}] HATA ({page['title']}): {exc}")

    print("[3/3] JSON dosyalari diske yaziliyor...")
    export_datasets(records)
    print(f"Tamamlandi! Toplam {len(records)} kurum kaydedildi.")


if __name__ == "__main__":
    run()
```
