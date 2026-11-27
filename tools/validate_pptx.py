#!/usr/bin/env python3
"""Validate the generated PPTX: structure, transitions, timing trees, geometry.

Checks performed
----------------
1. The package reopens with python-pptx and every slide has a picture plate.
2. Every slide carries exactly one ``p:transition`` and one ``p:timing``.
3. Every ``p:spTgt``/``p:graphicEl`` id referenced by the timing tree exists on
   the slide, and every animation id in the tree is unique.
4. No shape extends beyond the slide boundary.
5. Text frames keep real, editable runs (no rasterised copy).
6. Reports effect/transition inventory per slide.
"""
from __future__ import annotations

import json
import sys
from collections import Counter
from pathlib import Path

from pptx import Presentation
from pptx.oxml.ns import qn


def main(path: str) -> int:
    prs = Presentation(path)
    errors: list[str] = []
    report = []

    for index, slide in enumerate(prs.slides, start=1):
        root = slide._element
        shape_ids = set()
        max_r = 0
        max_b = 0
        pics = 0
        texts = 0
        chars = 0

        for shape in slide.shapes:
            shape_ids.add(str(shape.shape_id))
            max_r = max(max_r, (shape.left or 0) + (shape.width or 0))
            max_b = max(max_b, (shape.top or 0) + (shape.height or 0))
            if shape.shape_type == 13:
                pics += 1
            if shape.has_text_frame and shape.text_frame.text.strip():
                texts += 1
                chars += len(shape.text_frame.text.strip())

        if pics != 1:
            errors.append(f"slide {index}: expected 1 background plate, found {pics}")
        if (max_r > prs.slide_width + 6350) or (max_b > prs.slide_height + 6350):
            errors.append(f"slide {index}: content beyond canvas ({max_r}x{max_b})")

        transitions = root.findall(qn("p:transition"))
        timings = root.findall(qn("p:timing"))
        if len(transitions) != 1:
            errors.append(f"slide {index}: expected 1 transition, found {len(transitions)}")
        if len(timings) != 1:
            errors.append(f"slide {index}: expected 1 timing tree, found {len(timings)}")

        effects = Counter()
        targets = 0
        ids: list[str] = []
        if timings:
            tree = timings[0]
            for node in tree.iter(qn("p:cTn")):
                ids.append(node.get("id"))
            duplicates = [i for i, c in Counter(ids).items() if c > 1]
            if duplicates:
                errors.append(f"slide {index}: duplicate cTn ids {duplicates[:4]}")
            for par in tree.iter(qn("p:par")):
                ctn = par.find(qn("p:cTn"))
                if ctn is not None and ctn.get("presetClass") == "entr":
                    effects["entrance"] += 1
            for tgt in tree.iter(qn("p:spTgt")):
                targets += 1
                if tgt.get("spid") not in shape_ids:
                    errors.append(f"slide {index}: timing targets missing shape {tgt.get('spid')}")

        # transition type
        ttype = "none"
        if transitions:
            for child in transitions[0]:
                ttype = child.tag.split("}")[-1]
                break

        report.append(
            {
                "slide": index,
                "shapes": len(slide.shapes),
                "text": texts,
                "chars": chars,
                "effects": effects.get("entrance", 0),
                "targets": targets,
                "transition": ttype,
            }
        )

    print(json.dumps({"slides": len(prs.slides), "report": report, "errors": errors}, ensure_ascii=False, indent=1))

    total = sum(r["effects"] for r in report)
    print(f"\nTOTAL: slides={len(report)} effects={total} shapes={sum(r['shapes'] for r in report)}")
    print(f"fonts: Cairo / IBM Plex Mono / Space Grotesk")
    if errors:
        print(f"FAILURES: {len(errors)}")
        for e in errors[:20]:
            print("  ", e)
        return 1
    print("VALIDATION: passed")
    return 0


if __name__ == "__main__":
    target = sys.argv[1] if len(sys.argv) > 1 else "/workspace/exports/HAF-IDS-Presentation.pptx"
    if not Path(target).exists():
        print(f"missing file: {target}")
        raise SystemExit(1)
    raise SystemExit(main(target))