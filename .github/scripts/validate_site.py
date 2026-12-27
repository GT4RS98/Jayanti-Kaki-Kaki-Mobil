#!/usr/bin/env python3
"""Lightweight, dependency-free checks for the Jayanti static website."""

from __future__ import annotations

import json
import re
import sys
import xml.etree.ElementTree as ET
from collections import Counter
from datetime import date
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[2]
HTML_FILE = ROOT / "index.html"
CSS_FILE = ROOT / "assets" / "css" / "main.css"
JS_FILE = ROOT / "assets" / "js" / "main.js"
ROBOTS_FILE = ROOT / "robots.txt"
SITEMAP_FILE = ROOT / "sitemap.xml"
PROMOTIONS_FILE = ROOT / "assets" / "data" / "promotions.json"

errors: list[str] = []
warnings: list[str] = []


class SiteParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.ids: list[str] = []
        self.fragments: list[str] = []
        self.local_assets: list[tuple[str, str]] = []
        self.image_without_alt: list[str] = []
        self.external_blank_without_rel: list[str] = []
        self.tag_counts: Counter[str] = Counter()

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        self._inspect(tag, attrs)

    def handle_startendtag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        self._inspect(tag, attrs)

    def _inspect(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        values = dict(attrs)
        self.tag_counts[tag] += 1

        element_id = values.get("id")
        if element_id:
            self.ids.append(element_id)

        href = values.get("href") or ""
        if tag == "a" and href.startswith("#") and len(href) > 1:
            self.fragments.append(href[1:])

        if tag == "img" and "alt" not in values:
            self.image_without_alt.append(values.get("src") or "(unknown image)")

        if tag == "a" and values.get("target") == "_blank":
            rel = set((values.get("rel") or "").lower().split())
            if not {"noopener", "noreferrer"}.issubset(rel):
                self.external_blank_without_rel.append(href or "(link without href)")

        candidate = None
        if tag in {"img", "script"}:
            candidate = values.get("src")
        elif tag == "link":
            rel = set((values.get("rel") or "").lower().split())
            if rel.intersection({"stylesheet", "icon", "shortcut"}):
                candidate = href

        if candidate:
            parsed = urlsplit(candidate)
            if not parsed.scheme and not candidate.startswith("//") and parsed.path:
                self.local_assets.append((tag, candidate))


def fail(message: str) -> None:
    errors.append(message)


def validate_sitemap(html: str) -> None:
    if not SITEMAP_FILE.is_file():
        fail("sitemap.xml is missing")
        return

    try:
        root = ET.parse(SITEMAP_FILE).getroot()
    except ET.ParseError as exc:
        fail(f"sitemap.xml is not valid XML: {exc}")
        return

    namespace = "{http://www.sitemaps.org/schemas/sitemap/0.9}"
    if root.tag != f"{namespace}urlset":
        fail("sitemap.xml must use the Sitemap Protocol urlset root element")
        return

    locations = [
        (element.text or "").strip()
        for element in root.findall(f"{namespace}url/{namespace}loc")
    ]
    if not locations:
        fail("sitemap.xml must contain at least one non-empty loc entry")
        return

    canonical_match = re.search(
        r'<link\b[^>]*rel="canonical"[^>]*href="([^"]+)"[^>]*>',
        html,
        flags=re.IGNORECASE,
    )
    canonical_host = urlsplit(canonical_match.group(1)).netloc if canonical_match else ""

    seen: set[str] = set()
    for location in locations:
        parsed = urlsplit(location)
        if parsed.scheme != "https" or not parsed.netloc:
            fail(f"Sitemap URL must be an absolute HTTPS URL: {location or '(empty)'}")
            continue
        if canonical_host and parsed.netloc != canonical_host:
            fail(f"Sitemap URL host does not match the canonical host: {location}")
        if location in seen:
            fail(f"Duplicate URL in sitemap.xml: {location}")
        seen.add(location)


def validate_robots() -> None:
    if not ROBOTS_FILE.is_file():
        fail("robots.txt is missing")
        return

    sitemap_urls = []
    for line in ROBOTS_FILE.read_text(encoding="utf-8").splitlines():
        directive, separator, value = line.partition(":")
        if separator and directive.strip().lower() == "sitemap":
            sitemap_urls.append(value.strip())

    expected_url = "https://jayantikakikaki.my.id/sitemap.xml"
    if expected_url not in sitemap_urls:
        fail(f"robots.txt must declare Sitemap: {expected_url}")


def main() -> int:
    if not HTML_FILE.is_file():
        fail("index.html is missing")
        return report()

    html = HTML_FILE.read_text(encoding="utf-8")
    parser = SiteParser()
    parser.feed(html)
    parser.close()

    if not re.search(r'<html\b[^>]*\blang=["\']id["\']', html, re.IGNORECASE):
        fail('The root HTML element must declare lang="id"')

    if not re.search(r"<title>\s*[^<]+\s*</title>", html, re.IGNORECASE):
        fail("A non-empty page title is required")

    if parser.tag_counts["h1"] != 1:
        fail(f"Expected exactly one h1, found {parser.tag_counts['h1']}")

    duplicates = sorted(value for value, count in Counter(parser.ids).items() if count > 1)
    if duplicates:
        fail("Duplicate HTML IDs: " + ", ".join(duplicates))

    missing_fragments = sorted(set(parser.fragments) - set(parser.ids))
    if missing_fragments:
        fail("Broken in-page links: " + ", ".join("#" + item for item in missing_fragments))

    if parser.image_without_alt:
        fail("Images missing alt attributes: " + ", ".join(parser.image_without_alt))

    if parser.external_blank_without_rel:
        fail("Links using target=\"_blank\" without noopener+noreferrer: "
             + ", ".join(parser.external_blank_without_rel))

    for tag, raw_path in parser.local_assets:
        path = unquote(urlsplit(raw_path).path)
        local_path = (ROOT / path.removeprefix("./").lstrip("/")).resolve()
        try:
            local_path.relative_to(ROOT.resolve())
        except ValueError:
            fail(f"Local asset path escapes the repository: {raw_path}")
            continue
        if not local_path.is_file():
            fail(f"Missing local {tag} asset: {raw_path}")

    json_ld_blocks = re.findall(
        r"<script\b(?=[^>]*type=[\"']application/ld\+json[\"'])[^>]*>(.*?)</script>",
        html,
        flags=re.IGNORECASE | re.DOTALL,
    )
    for index, block in enumerate(json_ld_blocks, start=1):
        try:
            json.loads(block)
        except json.JSONDecodeError as exc:
            fail(f"JSON-LD block {index} is invalid: {exc}")

    if not json_ld_blocks:
        warnings.append("No JSON-LD structured data block was found")

    validate_sitemap(html)
    validate_robots()

    if not PROMOTIONS_FILE.is_file():
        fail("assets/data/promotions.json is missing")
    else:
        try:
            promo_data = json.loads(PROMOTIONS_FILE.read_text(encoding="utf-8"))
            if not isinstance(promo_data, dict) or promo_data.get("schemaVersion") != 1:
                fail("promotions.json must declare schemaVersion: 1")
            promotions = promo_data.get("promotions") if isinstance(promo_data, dict) else None
            if not isinstance(promotions, list):
                fail("promotions.json must contain a promotions array")
            else:
                seen_promo_ids: set[str] = set()
                for index, promotion in enumerate(promotions, start=1):
                    label = f"Promotion {index}"
                    if not isinstance(promotion, dict):
                        fail(f"{label} must be an object")
                        continue
                    promo_id = promotion.get("id")
                    if not isinstance(promo_id, str) or not promo_id.strip():
                        fail(f"{label} must have a non-empty string id")
                    elif promo_id in seen_promo_ids:
                        fail(f"Duplicate promotion id: {promo_id}")
                    else:
                        seen_promo_ids.add(promo_id)
                    if promotion.get("status") not in {"active", "draft", "expired"}:
                        fail(f"{label} has an unsupported status")
                    priority = promotion.get("priority")
                    if not isinstance(priority, int) or isinstance(priority, bool) or priority < 0:
                        fail(f"{label} priority must be a non-negative integer")
                    if not isinstance(promotion.get("title"), str) or not promotion["title"].strip():
                        fail(f"{label} must have a non-empty title")
                    for field in ("image", "termsImage"):
                        value = promotion.get(field)
                        parsed = urlsplit(value) if isinstance(value, str) else None
                        if not parsed or parsed.scheme != "https" or not parsed.netloc or parsed.username or parsed.password:
                            fail(f"{label} {field} must be an absolute HTTPS URL")
                    if "imageAlt" in promotion and not isinstance(promotion["imageAlt"], str):
                        fail(f"{label} imageAlt must be a string")
                    dates = {}
                    for field in ("startDate", "endDate"):
                        value = promotion.get(field)
                        try:
                            if not isinstance(value, str) or not re.fullmatch(r"\\d{4}-\\d{2}-\\d{2}", value):
                                raise ValueError("expected YYYY-MM-DD")
                            dates[field] = date.fromisoformat(value)
                        except ValueError:
                            fail(f"{label} {field} must be a real date in YYYY-MM-DD format")
                    if len(dates) == 2 and dates["endDate"] < dates["startDate"]:
                        fail(f"{label} endDate must not be earlier than startDate")
        except (json.JSONDecodeError, OSError) as exc:
            fail(f"promotions.json is invalid: {exc}")
    if not CSS_FILE.is_file():
        fail("assets/css/main.css is missing")
    else:
        css = CSS_FILE.read_text(encoding="utf-8")
        clean_css = re.sub(r"/\*.*?\*/", "", css, flags=re.DOTALL)
        if clean_css.count("{") != clean_css.count("}"):
            fail("CSS block braces are unbalanced")

    if not JS_FILE.is_file():
        fail("assets/js/main.js is missing")

    return report()


def report() -> int:
    if errors:
        for item in errors:
            print(f"::error::{item}")
        for item in warnings:
            print(f"::warning::{item}")
        return 1

    print("Website source validation passed.")
    for item in warnings:
        print(f"::warning::{item}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
