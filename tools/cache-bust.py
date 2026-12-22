#!/usr/bin/env python3
"""Add a content-based version (?v=…) to every local CSS and JS link in the HTML pages.

Browsers then download a file again as soon as it changes, instead of reusing a
stale copy from their cache. Run it from the site folder after editing CSS or JS:

    python3 tools/cache-bust.py
"""
import hashlib
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
REF = re.compile(r'((?:href|src)=")((?:css|js)/[^"?]+\.(?:css|js))(?:\?v=[0-9a-f]+)?(")')


def version(path):
    return hashlib.sha1((ROOT / path).read_bytes()).hexdigest()[:8]


for page in sorted(ROOT.glob("*.html")):
    text = page.read_text(encoding="utf-8")
    new = REF.sub(lambda m: f"{m.group(1)}{m.group(2)}?v={version(m.group(2))}{m.group(3)}", text)
    if new != text:
        page.write_text(new, encoding="utf-8")
        print(f"updated {page.name}")
