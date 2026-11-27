#!/usr/bin/env python3
"""Capture one atmosphere plate per slide from the running preview.

Each plate is a 1920x1080 PNG written to app/frontend/public/bg/<id>.png and is
used as the full-bleed base layer of the corresponding PowerPoint slide.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:3000/backgrounds.html"
OUT = Path(sys.argv[2] if len(sys.argv) > 2 else "/workspace/app/frontend/public/bg")
SPEC = Path(sys.argv[3] if len(sys.argv) > 3 else "/workspace/tools/deck-spec.json")


def main() -> int:
    deck = json.loads(SPEC.read_text(encoding="utf-8"))
    ids = [s["id"] for s in deck]
    OUT.mkdir(parents=True, exist_ok=True)

    with sync_playwright() as p:
        browser = p.chromium.launch(args=["--force-color-profile=srgb", "--font-render-hinting=none"])
        page = browser.new_page(viewport={"width": 1920, "height": 1080}, device_scale_factor=1)
        page.goto(URL, wait_until="networkidle")
        page.wait_for_function("document.fonts.status === 'loaded'")
        page.wait_for_timeout(600)

        written = []
        for slide_id in ids:
            el = page.query_selector(f'[data-sheet="{slide_id}"]')
            if el is None:
                print(f"missing sheet: {slide_id}", file=sys.stderr)
                continue
            target = OUT / f"{slide_id}.png"
            el.screenshot(path=str(target))
            written.append((slide_id, target.stat().st_size))

        browser.close()

    print(json.dumps({"count": len(written), "files": [w[0] for w in written]}, ensure_ascii=False))
    if len(written) != len(ids):
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())