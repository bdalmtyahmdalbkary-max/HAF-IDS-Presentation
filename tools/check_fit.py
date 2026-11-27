#!/usr/bin/env python3
"""Estimate whether each spec text block fits its box at PowerPoint size.

Uses the real Cairo / IBM Plex Mono metrics from the deck fonts on PIL, wrapping
words for RTL Arabic and LTR Latin, then compares the required height with the
declared box height.
"""
import json
import os
import re
import sys

from PIL import ImageFont

FONTS = {
    "ar": "/workspace/app/frontend/public/fonts/Cairo.ttf",
    "mono": "/workspace/app/frontend/public/fonts/PlexMono.ttf",
    "display": "/workspace/app/frontend/public/fonts/SpaceGrotesk.ttf",
}
# design px == pt * 2 in this deck (1080 px tall == 540 pt)
_cache = {}


def font(kind, px_size, bold):
    key = (kind, round(px_size), bold)
    if key not in _cache:
        # Cairo is variable; PIL picks the default instance. Approximate weights
        # by inflating the advance width for bold text.
        _cache[key] = ImageFont.truetype(FONTS[kind], max(1, int(round(px_size))))
    return _cache[key]


def text_width(s, kind, size, bold):
    f = font(kind, size, bold)
    w = f.getlength(s)
    return w * (1.03 if bold else 1.0)


def wrap_lines(par, width):
    size = par.get("sz") or 20
    bold = (par.get("wt") or 400) >= 600
    kind = "mono" if par.get("mono") else "display" if par.get("display") else "ar"
    ls = par.get("ls")
    text = par.get("t") or "".join(r.get("t", "") for r in (par.get("r") or []))
    if not text.strip():
        return 1
    extra = (ls or 0) * size * len(text)
    words = text.split(" ")
    lines, cur = 1, ""
    for w in words:
        cand = (cur + " " + w).strip()
        if text_width(cand, kind, size, bold) + extra * (len(cand) / max(1, len(text))) <= width or not cur:
            cur = cand
        else:
            lines += 1
            cur = w
    return lines


def pad4(pad):
    if not pad:
        return (0, 0, 0, 0)
    vals = [float(m.group(1)) if (m := re.match(r"^(-?[\d.]+)px$", p)) else 0.0 for p in pad.split()]
    if len(vals) == 1:
        return (vals[0],) * 4
    if len(vals) == 2:
        return (vals[0], vals[1], vals[0], vals[1])
    if len(vals) == 3:
        return (vals[0], vals[1], vals[2], vals[1])
    return tuple(vals[:4])


def check(spec_path):
    deck = json.load(open(spec_path, encoding="utf-8"))
    problems = []
    for s in deck:
        for el in s["els"]:
            if el.get("k") != "txt":
                continue
            t, r, b, l = pad4(el.get("pad"))
            inner_w = (el.get("w") or 0) - l - r
            inner_h = (el.get("h") or 0) - t - b
            total = 0.0
            for i, p in enumerate(el.get("p") or []):
                size = p.get("sz") or 20
                n = wrap_lines(p, inner_w)
                lh = p.get("lh") or 1.35
                total += n * size * lh
                total += p.get("sb") or (el.get("gap") if i else 0) or 0
            if total > inner_h + 2:
                problems.append((s["id"], round(total), round(inner_h), (el.get("p") or [{}])[0].get("t", "?")[:48]))
    return problems


if __name__ == "__main__":
    probs = check(sys.argv[1])
    print(f"overflowing text blocks: {len(probs)}")
    for p in probs:
        print("  ", p)