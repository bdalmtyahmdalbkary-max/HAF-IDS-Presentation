#!/usr/bin/env python3
"""Capture every rendered slide from the live preview for visual review."""
from __future__ import annotations

import json
import sys
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:3000/render.html"
OUT = Path(sys.argv[2] if len(sys.argv) > 2 else "/workspace/.tmp_analysis/review")
SPEC = Path(sys.argv[3] if len(sys.argv) > 3 else "/workspace/tools/deck-spec.json")


def main() -> int:
    deck = json.loads(SPEC.read_text(encoding="utf-8"))
    ids = [s["id"] for s in deck]
    OUT.mkdir(parents=True, exist_ok=True)
    for old in OUT.glob("*.png"):
        old.unlink()

    shots = []
    with sync_playwright() as p:
        browser = p.chromium.launch(args=["--force-color-profile=srgb", "--font-render-hinting=none"])
        page = browser.new_page(viewport={"width": 1920, "height": 1200}, device_scale_factor=1)
        errors: list[str] = []
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.goto(URL, wait_until="networkidle")
        page.wait_for_function("document.fonts.status === 'loaded'")
        page.wait_for_timeout(800)

        for sid in ids:
            el = page.query_selector(f'[data-sheet="{sid}"]')
            if el is None:
                print(f"missing {sid}")
                continue
            target = OUT / f"{sid}.png"
            el.screenshot(path=str(target))
            shots.append(target)

        browser.close()

    # contact sheet: 4 columns
    cols = 4
    tw, th = 480, 270
    rows = (len(shots) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * tw, rows * th), "#050b14")
    for i, f in enumerate(shots):
        im = Image.open(f).convert("RGB").resize((tw, th), Image.LANCZOS)
        sheet.paste(im, ((i % cols) * tw, (i // cols) * th))
    sheet.save(OUT / "_contact.jpg", quality=88)

    print(json.dumps({"count": len(shots), "contact": str(OUT / "_contact.jpg"), "errors": errors[:6]}, ensure_ascii=False))
    return 0 if len(shots) == len(ids) else 1


if __name__ == "__main__":
    raise SystemExit(main())