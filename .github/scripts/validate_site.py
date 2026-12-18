#!/usr/bin/env python3
"""Lightweight, dependency-free checks for the Jayanti static website."""

from __future__ import annotations

import json
import re
import sys
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[2]
HTML_FILE = ROOT / "index.html"
CSS_FILE = ROOT / "assets" / "css" / "main.css"
JS_FILE = ROOT / "assets" / "js" / "main.js"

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


def main() -> int:
    if not HTML_FILE.is_file():
        fail("index.html is missing")
        return report()

    html = HTML_FILE.read_text(encoding="utf-8")
    parser = SiteParser()
    parser.feed(html)
    parser.close()

    if not re.search(r"<html\b[^>]*\blang=[\"']id[\"']", html, re.IGNORECASE):
        fail("The root HTML element must declare lang=\"id\"")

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

    if not CSS_FILE.is_file():
        fail("assets/css/main.css is missing")
    else:
        css = CSS_FILE.read_text(encoding="utf-8")
        # Strip comments and quoted strings before checking block delimiters.
        clean_css = re.sub(r"/\*.*?\*/|\\"(?:\\\\.|[^\\"\\\\])*\\"|'(?:\\\\.|[^'\\\\])*'", "", css, flags=re.DOTALL)
        if clean_css.count("{") != clean_css.count("}"):
            fail("CSS block braces are unbalanced")

    if not JS_FILE.is_file():
        fail("assets/js/main.js is missing")

    for image in ROOT.rglob("*"):
        if image.is_file() and image.suffix.lower() in {".png", ".jpg", ".jpeg"}:
            size_mb = image.stat().st_size / (1024 * 1024)
            if size_mb > 1:
                warnings.append(f"Large raster asset ({size_mb:.2f} MiB): {image.relative_to(ROOT)}")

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
