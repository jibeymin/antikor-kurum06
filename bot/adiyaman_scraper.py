"""HTTP client helpers for scraping T.C. Adıyaman Valiliği service units."""

from __future__ import annotations

import time
from typing import Any
from urllib.parse import urljoin

import requests
from bs4 import BeautifulSoup

from bot.config import (
    ADIYAMAN_BASE_URL,
    ADIYAMAN_DELAY_SECONDS,
    ADIYAMAN_SOURCE_URL,
    REQUEST_TIMEOUT_SECONDS,
)

_SESSION = requests.Session()
_SESSION.headers.update(
    {
        "User-Agent": (
            "Mozilla/5.0 (compatible; AntikorKurumBot/1.0; "
            "+https://github.com/jibeymin/antikor-kurum06)"
        )
    }
)


def _normalize_adiyaman_url(href: str) -> str:
    """Resolve protocol-relative or root-relative hrefs against adiyaman.gov.tr."""
    href = href.strip()
    if href.startswith("//"):
        return f"https:{href}"
    if href.startswith("http://") or href.startswith("https://"):
        return href
    return urljoin(f"{ADIYAMAN_BASE_URL}/", href)


def _get_html(url: str) -> str:
    """Fetch an HTML page from adiyaman.gov.tr with UTF-8 decoding."""
    response = _SESSION.get(url, timeout=REQUEST_TIMEOUT_SECONDS)
    response.raise_for_status()
    response.encoding = response.apparent_encoding or "utf-8"
    return response.text


def collect_adiyaman_institutions(
    source_url: str = ADIYAMAN_SOURCE_URL,
) -> list[dict[str, str]]:
    """Collect provincial institution links strictly from /hizmet-birimleri (excluding districts)."""
    html = _get_html(source_url)
    soup = BeautifulSoup(html, "lxml")

    container = soup.select_one("div.detail-content-container")
    if not container:
        raise RuntimeError(
            "Adıyaman Hizmet Birimleri sayfasında 'div.detail-content-container' bulunamadı."
        )

    institutions: list[dict[str, str]] = []
    seen_urls: set[str] = set()

    for anchor in container.select("a[href]"):
        raw_href = (anchor.get("href") or "").strip()
        if not raw_href or raw_href == "#" or raw_href.startswith("javascript:"):
            continue

        title = " ".join(anchor.get_text(" ", strip=True).split())
        if not title:
            continue

        full_url = _normalize_adiyaman_url(raw_href)
        if "adiyaman.gov.tr" not in full_url:
            continue

        if full_url not in seen_urls:
            seen_urls.add(full_url)
            institutions.append({"listTitle": title, "url": full_url})

    return institutions


def fetch_adiyaman_detail_page(entry: dict[str, str]) -> dict[str, Any]:
    """Fetch HTML for a single Adıyaman provincial institution detail page."""
    time.sleep(ADIYAMAN_DELAY_SECONDS)
    html = _get_html(entry["url"])
    return {
        "listTitle": entry["listTitle"],
        "url": entry["url"],
        "html": html,
    }
