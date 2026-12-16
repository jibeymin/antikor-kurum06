"""Configuration constants for the Ankara public institutions Wikipedia bot."""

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
    "User-Agent": (
        "AntikorKurum06Bot/1.0 "
        "(https://github.com/jibeymin/antikor-kurum06; open-data-ankara)"
    )
}

REQUEST_TIMEOUT_SECONDS = 20
WIKI_DELAY_SECONDS = 0.15
NOMINATIM_DELAY_SECONDS = 1.05
ENABLE_NOMINATIM_FALLBACK = True

ANKARA_DISTRICTS = (
    "Akyurt",
    "Altındağ",
    "Ayaş",
    "Bala",
    "Beypazarı",
    "Çamlıdere",
    "Çankaya",
    "Çubuk",
    "Elmadağ",
    "Etimesgut",
    "Evren",
    "Gölbaşı",
    "Güdül",
    "Haymana",
    "Kahramankazan",
    "Kalecik",
    "Keçiören",
    "Kızılcahamam",
    "Mamak",
    "Nallıhan",
    "Polatlı",
    "Pursaklar",
    "Sincan",
    "Şereflikoçhisar",
    "Yenimahalle",
)

# Adiyaman Valiligi (Hizmet Birimleri) configuration
ADIYAMAN_BASE_URL = "https://www.adiyaman.gov.tr"
ADIYAMAN_SOURCE_URL = f"{ADIYAMAN_BASE_URL}/hizmet-birimleri"
ADIYAMAN_KURUMLAR_OUTPUT_PATH = OUTPUT_DIR / "adiyaman-kurumlar.json"
ADIYAMAN_META_OUTPUT_PATH = OUTPUT_DIR / "adiyaman-meta.json"
ADIYAMAN_DELAY_SECONDS = 0.25
ADIYAMAN_ID_OFFSET = 20_000_000
