#!/usr/bin/env python3
"""Assemble the static PDF preview from the reviewed slide renders."""
from __future__ import annotations

import json
import sys
from pathlib import Path

from PIL import Image

SPEC = Path(sys.argv[1] if len(sys.argv) > 1 else "/workspace/tools/deck-spec.json")
SHOTS = Path(sys.argv[2] if len(sys.argv) > 2 else "/workspace/.tmp_analysis/review")
OUT = Path(sys.argv[3] if len(sys.argv) > 3 else "/workspace/exports/HAF-IDS-Preview.pdf")


def main() -> int:
    deck = json.loads(SPEC.read_text(encoding="utf-8"))
    pages = []
    for slide in deck:
        img = SHOTS / f"{slide['id']}.png"
        if not img.exists():
            raise SystemExit(f"missing render: {img}")
        pages.append(Image.open(img).convert("RGB").resize((1920, 1080), Image.LANCZOS))

    OUT.parent.mkdir(parents=True, exist_ok=True)
    pages[0].save(OUT, "PDF", resolution=144.0, save_all=True, append_images=pages[1:])
    print(json.dumps({"pages": len(pages), "bytes": OUT.stat().st_size, "path": str(OUT)}, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())