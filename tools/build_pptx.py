#!/usr/bin/env python3
"""Build the HAF-IDS PowerPoint deck from the shared slide spec.

Native-first strategy
---------------------
* Atmospheric layers (canvas, grid, glows) are rasterised once per slide.
* Every panel, connector, node and label is rebuilt as a real PowerPoint
  shape, so the structure stays editable in PowerPoint.
* Each shape receives a real entrance effect inside a proper
  ``p:timing`` tree, sequenced into two click groups, plus a slide
  transition.

Geometry is authored on a 1920 x 1080 canvas and mapped onto a 13.333in
wide slide, so the PPTX and the web player share one layout.
"""
from __future__ import annotations

import json
import os
import re
import sys
from typing import Iterable

from lxml import etree
from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_CONNECTOR, MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.oxml import parse_xml
from pptx.oxml.ns import nsdecls, qn
from pptx.util import Emu, Pt

CANVAS_W, CANVAS_H = 1920, 1080
SLIDE_W_EMU, SLIDE_H_EMU = 12160000, 6840000
PX = SLIDE_W_EMU / CANVAS_W

FONT_AR = "Cairo"
FONT_MONO = "IBM Plex Mono"
FONT_DISPLAY = "Space Grotesk"

ALIGN = {"r": PP_ALIGN.RIGHT, "right": PP_ALIGN.RIGHT,
         "l": PP_ALIGN.LEFT, "left": PP_ALIGN.LEFT,
         "c": PP_ALIGN.CENTER, "center": PP_ALIGN.CENTER}
ANCHOR = {"start": MSO_ANCHOR.TOP, "center": MSO_ANCHOR.MIDDLE, "end": MSO_ANCHOR.BOTTOM}


# --------------------------------------------------------------------------- #
# unit + colour helpers
# --------------------------------------------------------------------------- #
def emu(v: float | None, default: float = 0) -> Emu:
    return Emu(int(round((v if v is not None else default) * PX)))


def half_px(v: float | None, default: float | None = None) -> Pt | None:
    """Design px -> points (1080 px maps to 540 pt)."""
    if v is None:
        v = default
    return None if v is None else Pt(v / 2.0)


def parse_color(css: str | None) -> tuple[RGBColor, float] | None:
    """Parse #rgb/#rrggbb/rgb()/rgba() into an RGB colour plus alpha 0..1."""
    if not css:
        return None
    s = css.strip()
    if s in ("transparent", "none"):
        return None
    m = re.match(r"^#([0-9a-fA-F]{6})$", s)
    if m:
        h = m.group(1)
        return RGBColor(int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)), 1.0
    m = re.match(r"^#([0-9a-fA-F]{3})$", s)
    if m:
        h = "".join(c * 2 for c in m.group(1))
        return RGBColor(int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)), 1.0
    m = re.match(r"^rgba?\(([^)]+)\)$", s)
    if m:
        parts = [p.strip() for p in m.group(1).split(",")]
        r, g, b = (int(round(float(p))) for p in parts[:3])
        a = float(parts[3]) if len(parts) > 3 else 1.0
        return RGBColor(max(0, min(255, r)), max(0, min(255, g)), max(0, min(255, b))), max(0.0, min(1.0, a))
    return None


def first_color(css: str | None) -> tuple[RGBColor, float] | None:
    """First usable colour of a value that may be a gradient."""
    if not css:
        return None
    if "gradient" in css:
        inner = css[css.find("(") + 1: css.rfind(")")]
        for part in inner.split(","):
            got = parse_color(part.strip())
            if got:
                return got
        return None
    return parse_color(css)


def gradient_stops(css: str) -> list[tuple[float, RGBColor, float]]:
    """Extract (position, colour, alpha) stops from a CSS linear-gradient."""
    inner = css[css.find("(") + 1: css.rfind(")")]
    stops: list[tuple[float, RGBColor, float]] = []
    depth = 0
    chunk = ""
    parts: list[str] = []
    for ch in inner:
        if ch == "(":
            depth += 1
        elif ch == ")":
            depth -= 1
        if ch == "," and depth == 0:
            parts.append(chunk)
            chunk = ""
        else:
            chunk += ch
    parts.append(chunk)

    tokens = [p.strip() for p in parts if p.strip()]
    if tokens and tokens[0].endswith("deg"):
        tokens = tokens[1:]
    for i, tok in enumerate(tokens):
        pm = re.search(r"(-?[\d.]+)%\s*$", tok)
        pos = float(pm.group(1)) / 100.0 if pm else (i / max(1, len(tokens) - 1))
        base = tok[: pm.start()].strip() if pm else tok
        got = parse_color(base)
        if got:
            stops.append((max(0.0, min(1.0, pos)), got[0], got[1]))
    return stops


def apply_solid_fill(shape, css: str | None, fallback: str | None = None) -> None:
    got = parse_color(css) or (parse_color(fallback) if fallback else None)
    if not got:
        shape.fill.background()
        return
    rgb, alpha = got
    shape.fill.solid()
    shape.fill.fore_color.rgb = rgb
    if alpha < 0.999:
        srgb = shape.fill._xPr.find(qn("a:solidFill")).find(qn("a:srgbClr"))
        node = etree.SubElement(srgb, qn("a:alpha"))
        node.set("val", str(int(round(alpha * 100000))))


def apply_gradient_fill(shape, css: str) -> bool:
    stops = gradient_stops(css)
    if len(stops) < 2:
        return False
    deg = 90.0
    m = re.search(r"linear-gradient\(\s*(-?[\d.]+)deg", css)
    if m:
        deg = float(m.group(1))
    ang = int(round(((deg - 90) % 360) * 60000))

    parts = []
    for pos, rgb, alpha in stops:
        a = f'<a:alpha val="{int(round(alpha * 100000))}"/>' if alpha < 0.999 else ""
        parts.append(
            f'<a:gs pos="{int(round(pos * 100000))}"><a:srgbClr val="{rgb}">{a}</a:srgbClr></a:gs>'
        )
    xml = (
        f'<a:gradFill {nsdecls("a")} rotWithShape="1">'
        f'<a:gsLst>{"".join(parts)}</a:gsLst>'
        f'<a:lin ang="{ang}" scaled="1"/></a:gradFill>'
    )
    spPr = shape.fill._xPr
    for tag in ("a:noFill", "a:solidFill", "a:gradFill", "a:pattFill", "a:blipFill", "a:grpFill"):
        for node in spPr.findall(qn(tag)):
            spPr.remove(node)
    ln = spPr.find(qn("a:ln"))
    node = parse_xml(xml)
    if ln is not None:
        ln.addprevious(node)
    else:
        spPr.append(node)
    return True


def apply_fill(shape, css: str | None, fallback: str | None = None) -> None:
    if css and "gradient" in css and apply_gradient_fill(shape, css):
        return
    apply_solid_fill(shape, css, fallback)


def apply_line(shape, css: str | None, width_px: float = 1, dash: bool = False, arrow: bool = False) -> None:
    got = parse_color(css)
    if not got or width_px <= 0:
        shape.line.fill.background()
        return
    rgb, alpha = got
    shape.line.color.rgb = rgb
    shape.line.width = Emu(int(round(max(0.75, width_px / 2.0) * 12700)))
    ln = shape.line._get_or_add_ln()
    if alpha < 0.999:
        srgb = ln.find(qn("a:solidFill")).find(qn("a:srgbClr"))
        etree.SubElement(srgb, qn("a:alpha")).set("val", str(int(round(alpha * 100000))))
    if dash:
        etree.SubElement(ln, qn("a:prstDash")).set("val", "dash")
    if arrow:
        tail = etree.SubElement(ln, qn("a:tailEnd"))
        tail.set("type", "triangle")
        tail.set("w", "med")
        tail.set("len", "med")
    etree.SubElement(ln, qn("a:round"))


def no_effects(shape) -> None:
    """Strip the theme shadow so panels stay flat and premium."""
    spPr = shape._element.spPr
    for node in spPr.findall(qn("a:effectLst")):
        spPr.remove(node)
    etree.SubElement(spPr, qn("a:effectLst"))


def parse_pad(pad: str | None) -> tuple[float, float, float, float]:
    if not pad:
        return (0.0, 0.0, 0.0, 0.0)
    vals = [float(m.group(1)) if (m := re.match(r"^(-?[\d.]+)px$", p)) else 0.0 for p in pad.split()]
    if len(vals) == 1:
        return (vals[0],) * 4
    if len(vals) == 2:
        return (vals[0], vals[1], vals[0], vals[1])
    if len(vals) == 3:
        return (vals[0], vals[1], vals[2], vals[1])
    return tuple(vals[:4])  # type: ignore[return-value]


# --------------------------------------------------------------------------- #
# text
# --------------------------------------------------------------------------- #
def set_typeface(run, family: str) -> None:
    rPr = run._r.get_or_add_rPr()
    for tag in ("a:latin", "a:ea", "a:cs"):
        el = rPr.find(qn(tag))
        if el is None:
            el = etree.SubElement(rPr, qn(tag))
        el.set("typeface", family)


def add_text_shape(slide, el, index: int):
    box = slide.shapes.add_textbox(emu(el.get("x")), emu(el.get("y")), emu(el.get("w")), emu(el.get("h")))
    box.name = f"text-{index}"
    tf = box.text_frame
    tf.word_wrap = True
    tf.auto_size = None
    t, r, b, l = parse_pad(el.get("pad"))
    tf.margin_top, tf.margin_right, tf.margin_bottom, tf.margin_left = emu(t), emu(r), emu(b), emu(l)
    tf.vertical_anchor = ANCHOR.get(el.get("valign") or "center", MSO_ANCHOR.MIDDLE)

    bodyPr = tf._txBody.find(qn("a:bodyPr"))
    for child in list(bodyPr):
        bodyPr.remove(child)
    etree.SubElement(bodyPr, qn("a:normAutofit"))

    base_align = el.get("align") or "right"
    paras = el.get("p") or []
    gap = el.get("gap") or 0

    for i, p in enumerate(paras):
        para = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        align_key = p.get("al") or base_align
        para.alignment = ALIGN.get(align_key, PP_ALIGN.RIGHT)
        lh = p.get("lh")
        if lh:
            para.line_spacing = max(0.85, round(lh / 1.2, 3))
        sb = p.get("sb")
        if sb is None and i > 0 and gap:
            sb = gap
        if sb:
            para.space_before = Pt(sb / 2.0)
        if not p.get("r"):
            para.space_after = Pt(0)

        pProps = para._pPr
        if pProps is not None:
            pProps.set("rtl", "0" if (p.get("latin") or align_key == "left") else "1")

        base_sz = p.get("sz") or 20
        runs = p.get("r")
        if runs:
            for rd in runs:
                run = para.add_run()
                run.text = rd.get("t", "")
                size = rd.get("sz") or base_sz
                run.font.size = Pt(size / 2.0)
                run.font.bold = (rd.get("wt") or p.get("wt") or 400) >= 600
                color = parse_color(rd.get("cl") or p.get("cl") or "#FFFFFF")
                run.font.color.rgb = color[0] if color else RGBColor(0xFF, 0xFF, 0xFF)
                fam = FONT_MONO if (rd.get("mono") or p.get("mono")) else (
                    FONT_DISPLAY if (rd.get("display") or p.get("display")) else FONT_AR)
                set_typeface(run, fam)
                ls = rd.get("ls") if rd.get("ls") is not None else p.get("ls")
                if ls:
                    run._r.get_or_add_rPr().set("spc", str(int(round(ls * size / 2.0 * 100))))
        else:
            run = para.add_run()
            run.text = p.get("t") or ""
            run.font.size = Pt(base_sz / 2.0)
            run.font.bold = (p.get("wt") or 400) >= 600
            color = parse_color(p.get("cl") or "#FFFFFF")
            run.font.color.rgb = color[0] if color else RGBColor(0xFF, 0xFF, 0xFF)
            fam = FONT_MONO if p.get("mono") else (FONT_DISPLAY if p.get("display") else FONT_AR)
            set_typeface(run, fam)
            if p.get("ls"):
                run._r.get_or_add_rPr().set("spc", str(int(round(p["ls"] * base_sz / 2.0 * 100))))

    return box


# --------------------------------------------------------------------------- #
# native shapes
# --------------------------------------------------------------------------- #
def add_card_shape(slide, el, index: int):
    x, y, w, h = el.get("x", 0), el.get("y", 0), el.get("w", 0), el.get("h", 0)
    radius = el.get("radius") or 0
    if radius >= 999 or (w and h and radius >= min(w, h) / 2):
        shape = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, emu(x), emu(y), emu(w), emu(h))
        shape.adjustments[0] = 0.5
    elif radius > 0:
        shape = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, emu(x), emu(y), emu(w), emu(h))
        shape.adjustments[0] = min(0.5, radius / max(1.0, min(w, h)))
    else:
        shape = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, emu(x), emu(y), emu(w), emu(h))

    shape.name = f"panel-{index}"
    apply_fill(shape, el.get("fill"), "rgba(11,31,56,0.66)")
    apply_line(shape, el.get("border"), el.get("bw") or 1, bool(el.get("dash")))
    no_effects(shape)
    shape.text_frame.text = ""
    return shape


def add_line_shape(slide, el, index: int):
    x, y, w, h = el.get("x", 0), el.get("y", 0), el.get("w", 0), el.get("h", 0)
    if not w or not h:
        return None
    shape = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, emu(x), emu(y), emu(max(1, w)), emu(max(1, h)))
    shape.name = f"rule-{index}"
    apply_fill(shape, el.get("fill"), "rgba(165,181,200,0.18)")
    shape.line.fill.background()
    no_effects(shape)
    return shape


def add_dot_shape(slide, el, index: int):
    x, y, w, h = el.get("x", 0), el.get("y", 0), el.get("w", 0), el.get("h", 0)
    if not w or not h:
        return None
    shape = slide.shapes.add_shape(MSO_SHAPE.OVAL, emu(x), emu(y), emu(w), emu(h))
    shape.name = f"node-{index}"
    apply_fill(shape, el.get("fill"), "rgba(22,217,242,1)")
    apply_line(shape, el.get("border"), el.get("bw") or 1)
    no_effects(shape)
    return shape


def add_flow_shapes(slide, el, index: int) -> list:
    """Convert a polyline into native connectors, keeping arrow heads."""
    shapes = []
    for si, seg in enumerate(el.get("segs") or []):
        pts = seg.get("p") or []
        pairs = [(pts[i], pts[i + 1]) for i in range(0, len(pts) - 1, 2)]
        for pi in range(len(pairs) - 1):
            x1, y1 = pairs[pi]
            x2, y2 = pairs[pi + 1]
            if abs(x1 - x2) < 0.6 and abs(y1 - y2) < 0.6:
                continue
            conn = slide.shapes.add_connector(
                MSO_CONNECTOR.STRAIGHT, emu(x1), emu(y1), emu(x2), emu(y2)
            )
            conn.name = f"link-{index}-{si}-{pi}"
            last = pi == len(pairs) - 2
            apply_line(conn, seg.get("cl"), seg.get("w") or 2, bool(seg.get("dash")), bool(seg.get("arrow")) and last)
            shapes.append(conn)
    return shapes


SHAPE_TYPES = {"card", "line", "dot", "flow"}


# --------------------------------------------------------------------------- #
# animation
# --------------------------------------------------------------------------- #
class TimingBuilder:
    """Builds a valid CT_TLTimeNodeParallel tree for PowerPoint.

    ``steps`` maps a click step to its effects. Step 0 plays on slide entry and
    also carries the endless ambient loops, so the background keeps moving for
    the whole slide without consuming a click. Steps 1..n advance the narrated
    build one click at a time.
    """

    def __init__(self) -> None:
        self._id = 3
        self.steps: dict[int, list[str]] = {}
        self.count = 0
        self.max_step = 0

    def nid(self) -> int:
        self._id += 1
        return self._id

    def _add(self, step: int, xml: str) -> None:
        self.steps.setdefault(step, []).append(xml)
        self.max_step = max(self.max_step, step)
        self.count += 1

    # -- endless ambient loops --------------------------------------------- #
    def _loop(self, spid: int, body: str, dur: int, delay: int, step: int = 0,
              auto_rev: bool = False, preset: int = 0, klass: str = "emph") -> None:
        rev = ' autoRev="1"' if auto_rev else ""
        xml = (
            f'<p:par><p:cTn id="{self.nid()}" presetID="{preset}" presetClass="{klass}" '
            f'fill="hold" nodeType="withEffect">'
            f'<p:stCondLst><p:cond delay="{delay}"/></p:stCondLst><p:childTnLst>'
            f'{body.replace("__CTN__", str(self.nid())).replace("__DUR__", str(dur)).replace("__REV__", rev)}'
            f'</p:childTnLst></p:cTn></p:par>'
        )
        self._add(step, xml)

    def spin(self, spid: int, dur: int, delay: int = 0) -> None:
        body = (
            f'<p:animRot by="21600000"><p:cBhvr>'
            f'<p:cTn id="__CTN__" dur="__DUR__" repeatCount="indefinite" fill="hold"/>'
            f'<p:tgtEl><p:spTgt spid="{spid}"/></p:tgtEl>'
            f'<p:attrNameLst><p:attrName>r</p:attrName></p:attrNameLst></p:cBhvr></p:animRot>'
        )
        self._loop(spid, body, dur, delay, preset=8)

    def pulse(self, spid: int, dur: int, delay: int = 0) -> None:
        body = (
            f'<p:animScale><p:cBhvr>'
            f'<p:cTn id="__CTN__" dur="__DUR__" repeatCount="indefinite"__REV__ fill="hold"/>'
            f'<p:tgtEl><p:spTgt spid="{spid}"/></p:tgtEl></p:cBhvr>'
            f'<p:from x="100000" y="100000"/><p:to x="118000" y="118000"/></p:animScale>'
        )
        self._loop(spid, body, dur, delay, auto_rev=True, preset=6)

    def drift(self, spid: int, path: str, dur: int, delay: int = 0) -> None:
        body = (
            f'<p:animMotion origin="layout" path="{path}" pathEditMode="relative" rAng="0">'
            f'<p:cBhvr><p:cTn id="__CTN__" dur="__DUR__" repeatCount="indefinite"__REV__ fill="hold"/>'
            f'<p:tgtEl><p:spTgt spid="{spid}"/></p:tgtEl>'
            f'<p:attrNameLst><p:attrName>ppt_x</p:attrName><p:attrName>ppt_y</p:attrName>'
            f'</p:attrNameLst></p:cBhvr></p:animMotion>'
        )
        self._loop(spid, body, dur, delay, auto_rev=True, preset=0, klass="path")

    # -- motion path for a data packet ------------------------------------- #
    def travel(self, spid: int, pts: list[float], dur: int, delay: int, step: int) -> None:
        x0, y0 = pts[0], pts[1]
        cmds = ["M 0 0"]
        for i in range(2, len(pts) - 1, 2):
            cmds.append(f"L {(pts[i] - x0) / CANVAS_W:.5f} {(pts[i + 1] - y0) / CANVAS_H:.5f}")
        xml = (
            f'<p:par><p:cTn id="{self.nid()}" presetID="0" presetClass="path" fill="hold" '
            f'nodeType="withEffect"><p:stCondLst><p:cond delay="{delay}"/></p:stCondLst><p:childTnLst>'
            f'<p:animMotion origin="layout" path="{" ".join(cmds)}" pathEditMode="relative" '
            f'rAng="0" ptsTypes="">'
            f'<p:cBhvr><p:cTn id="{self.nid()}" dur="{dur}" repeatCount="indefinite" fill="hold"/>'
            f'<p:tgtEl><p:spTgt spid="{spid}"/></p:tgtEl>'
            f'<p:attrNameLst><p:attrName>ppt_x</p:attrName><p:attrName>ppt_y</p:attrName>'
            f'</p:attrNameLst></p:cBhvr></p:animMotion>'
            f'</p:childTnLst></p:cTn></p:par>'
        )
        self._add(step, xml)

    def effect(self, spid: int, fx: str, dur: int, delay: int) -> str:
        self.count += 1
        preset = {"fade": 10, "up": 10, "right": 10, "wipe": 22, "zoom": 23, "appear": 1}.get(fx, 10)
        subtype = 4 if fx == "wipe" else 0
        inner = [
            f'<p:set><p:cBhvr><p:cTn id="{self.nid()}" dur="1" fill="hold">'
            f'<p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn>'
            f'<p:tgtEl><p:spTgt spid="{spid}"/></p:tgtEl>'
            f'<p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst>'
            f'</p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set>'
        ]
        if fx == "appear":
            pass
        elif fx == "wipe":
            inner.append(
                f'<p:animEffect transition="in" filter="wipe(right)"><p:cBhvr>'
                f'<p:cTn id="{self.nid()}" dur="{dur}"/>'
                f'<p:tgtEl><p:spTgt spid="{spid}"/></p:tgtEl></p:cBhvr></p:animEffect>'
            )
        elif fx == "zoom":
            inner.append(
                f'<p:animEffect transition="in" filter="fade"><p:cBhvr>'
                f'<p:cTn id="{self.nid()}" dur="{dur}"/>'
                f'<p:tgtEl><p:spTgt spid="{spid}"/></p:tgtEl></p:cBhvr></p:animEffect>'
            )
            inner.append(
                f'<p:animScale><p:cBhvr><p:cTn id="{self.nid()}" dur="{dur}" fill="hold"/>'
                f'<p:tgtEl><p:spTgt spid="{spid}"/></p:tgtEl></p:cBhvr>'
                f'<p:from x="82000" y="82000"/><p:to x="100000" y="100000"/></p:animScale>'
            )
        else:
            inner.append(
                f'<p:animEffect transition="in" filter="fade"><p:cBhvr>'
                f'<p:cTn id="{self.nid()}" dur="{dur}"/>'
                f'<p:tgtEl><p:spTgt spid="{spid}"/></p:tgtEl></p:cBhvr></p:animEffect>'
            )
            if fx in ("up", "right"):
                attr = "ppt_y" if fx == "up" else "ppt_x"
                delta = "+0.035" if fx == "up" else "+0.045"
                inner.append(
                    f'<p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base">'
                    f'<p:cTn id="{self.nid()}" dur="{dur}" fill="hold"/>'
                    f'<p:tgtEl><p:spTgt spid="{spid}"/></p:tgtEl>'
                    f'<p:attrNameLst><p:attrName>{attr}</p:attrName></p:attrNameLst></p:cBhvr>'
                    f'<p:tavLst>'
                    f'<p:tav tm="0"><p:val><p:strVal val="#{attr}{delta}"/></p:val></p:tav>'
                    f'<p:tav tm="100000"><p:val><p:strVal val="#{attr}"/></p:val></p:tav>'
                    f'</p:tavLst></p:anim>'
                )

        return (
            f'<p:par><p:cTn id="{self.nid()}" presetID="{preset}" presetClass="entr" '
            f'presetSubtype="{subtype}" fill="hold" nodeType="afterEffect">'
            f'<p:stCondLst><p:cond delay="{delay}"/></p:stCondLst>'
            f'<p:childTnLst>{"".join(inner)}</p:childTnLst></p:cTn></p:par>'
        )

    def add(self, spid: int, fx: str, step: int, delay: int, dur: int = 600) -> None:
        self._add(step, self.effect(spid, fx, dur, delay))

    def build(self) -> etree._Element | None:
        if self.count == 0:
            return None
        xml = [
            f'<p:timing {nsdecls("p", "a")}><p:tnLst><p:par>'
            f'<p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst>'
            f'<p:seq concurrent="1" nextAc="seek">'
            f'<p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>'
        ]
        for step in sorted(self.steps):
            effects = list(self.steps[step])
            if not effects:
                continue
            if step > 0 and effects:
                effects[0] = effects[0].replace('nodeType="afterEffect"', 'nodeType="clickEffect"', 1)
            # step 0 starts with the slide; later steps wait for the presenter
            start = "0" if step == 0 else "indefinite"
            xml.append(
                f'<p:par><p:cTn id="{self.nid()}" fill="hold">'
                f'<p:stCondLst><p:cond delay="{start}"/></p:stCondLst><p:childTnLst>'
                f'<p:par><p:cTn id="{self.nid()}" fill="hold">'
                f'<p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>'
                f'{"".join(effects)}'
                f'</p:childTnLst></p:cTn></p:par>'
                f'</p:childTnLst></p:cTn></p:par>'
            )
        xml.append(
            '</p:childTnLst></p:cTn>'
            '<p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst>'
            '<p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst>'
            '</p:seq></p:childTnLst></p:cTn></p:par></p:tnLst></p:timing>'
        )
        return parse_xml("".join(xml))


TRANSITION_XML = {
    "fade": '<p:fade/>',
    "push": '<p:push dir="l"/>',
    "wipe": '<p:wipe dir="l"/>',
    "split": '<p:split orient="horz" dir="out"/>',
}


def add_transition(slide, kind: str) -> None:
    body = TRANSITION_XML.get(kind, TRANSITION_XML["fade"])
    slide._element.append(parse_xml(f'<p:transition {nsdecls("p")} spd="med">{body}</p:transition>'))


# --------------------------------------------------------------------------- #
# ambient cyber layers (native, always running)
# --------------------------------------------------------------------------- #
AMBIENT_DRIFT = {
    "grid": "M 0 0 L 0.008 0.010",
    "glow": "M 0 0 L -0.006 -0.009",
    "streak": "M 0 0 L 0.012 0",
}


def ambient_shapes(slide, slide_id: str, seed: int) -> list[tuple[object, str, int]]:
    """Rebuild the animated atmosphere as editable PowerPoint shapes.

    The exported slide keeps four moving layers: a slowly drifting engineering
    grid, a dashed HUD ring that rotates, two pulsing glows and three light
    streaks. They are plain shapes with native infinite effects, so they stay
    editable and never slow the deck down.
    """
    rnd = __import__("random").Random(slide_id)
    out: list[tuple[object, str, int]] = []

    grid = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, emu(0), emu(0), emu(CANVAS_W), emu(CANVAS_H))
    grid.name = "ambient-grid"
    grid.fill.background()
    apply_line(grid, "rgba(22,217,242,0.10)", 1)
    no_effects(grid)
    out.append((grid, "grid", 44000))

    # Geometry stays inside the canvas: a shape drifting on a short path must
    # not leave the slide, otherwise PowerPoint clips or resizes it.
    ring = slide.shapes.add_shape(MSO_SHAPE.OVAL, emu(640), emu(150), emu(640), emu(640))
    ring.name = "ambient-hud-ring"
    ring.fill.background()
    apply_line(ring, "rgba(22,217,242,0.14)", 1, dash=True)
    no_effects(ring)
    out.append((ring, "spin", 54000))

    for i, (x, y, d, color) in enumerate(
        ((60, 60, 520, "rgba(22,139,255,0.10)"), (1420, 620, 460, "rgba(54,230,160,0.07)"))
    ):
        glow = slide.shapes.add_shape(MSO_SHAPE.OVAL, emu(x), emu(y), emu(d), emu(d))
        glow.name = f"ambient-glow-{i}"
        apply_fill(glow, color)
        glow.line.fill.background()
        for node in glow._element.spPr.findall(qn("a:effectLst")):
            glow._element.spPr.remove(node)
        out.append((glow, "pulse", 9000 if i == 0 else 12000))

    for i in range(3):
        y = rnd.randint(180, 900)
        x = rnd.randint(120, 1180)
        streak = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, emu(x), emu(y), emu(360), emu(1))
        streak.name = f"ambient-streak-{i}"
        apply_fill(streak, "rgba(22,217,242,0.22)")
        streak.line.fill.background()
        no_effects(streak)
        out.append((streak, "streak", 16000 + i * 4000))

    return out


# --------------------------------------------------------------------------- #
# build
# --------------------------------------------------------------------------- #
def reading_key(el) -> tuple[int, float]:
    return (round((el.get("y") or 0) / 70), -float(el.get("x") or 0))


def build(spec_path: str, bg_dir: str, out_pptx: str) -> dict:
    deck = json.load(open(spec_path, encoding="utf-8"))
    prs = Presentation()
    prs.slide_width = Emu(SLIDE_W_EMU)
    prs.slide_height = Emu(SLIDE_H_EMU)
    blank = prs.slide_layouts[6]

    stats = {
        "slides": 0,
        "shapes": 0,
        "animations": 0,
        "transitions": 0,
        "packets": 0,
        "ambient": 0,
    }

    for spec in deck:
        slide = prs.slides.add_slide(blank)
        stats["slides"] += 1

        bg = os.path.join(bg_dir, f"{spec['id']}.png")
        if os.path.exists(bg):
            slide.shapes.add_picture(bg, 0, 0, width=Emu(SLIDE_W_EMU), height=Emu(SLIDE_H_EMU))

        animate = [el for el in spec.get("els", []) if el.get("k") != "txt" and el.get("k") in SHAPE_TYPES]
        texts = [el for el in spec.get("els", []) if el.get("k") == "txt"]

        animate.sort(key=reading_key)
        texts.sort(key=reading_key)

        timing = TimingBuilder()
        shape_index = 0
        cursor: dict[int, int] = {}

        def when(step: int, gap: int, offset: int = 0) -> int:
            """Return the next free offset inside a click step (bounded cascade)."""
            base = cursor.get(step, 0)
            cap = 1500 if step == 0 else 900
            cursor[step] = min(base + gap, cap)
            return base + offset

        # ---- ambient cyber layers (always running, never consume a click) --
        shape_index += 1
        for shape, kind, dur in ambient_shapes(slide, spec["id"], shape_index):
            stats["shapes"] += 1
            if kind == "spin":
                timing.spin(shape.shape_id, dur)
            elif kind == "pulse":
                timing.pulse(shape.shape_id, dur)
            else:
                timing.drift(shape.shape_id, AMBIENT_DRIFT[kind], dur)
            stats["ambient"] += 1
            shape_index += 1

        for el in animate:
            shape_index += 1
            created = []
            if el["k"] == "card":
                created = [add_card_shape(slide, el, shape_index)]
            elif el["k"] == "line":
                created = [add_line_shape(slide, el, shape_index)]
            elif el["k"] == "dot":
                created = [add_dot_shape(slide, el, shape_index)]
            elif el["k"] == "flow":
                created = add_flow_shapes(slide, el, shape_index)
            created = [c for c in created if c is not None]
            if not created:
                continue
            stats["shapes"] += len(created)

            motion = el.get("motion")
            explicit = el.get("grp")
            step = int(explicit) if explicit is not None else 0
            offset = int(el.get("at") or 0)
            fx = el.get("fx") or "fade"

            if motion:
                pts = motion.get("p") or []
                if len(pts) < 4:
                    continue
                packet_el = {
                    "k": "dot",
                    "x": pts[0] - (el.get("w") or 11) / 2,
                    "y": pts[1] - (el.get("h") or 11) / 2,
                    "w": el.get("w") or 11,
                    "h": el.get("h") or 11,
                    "fill": el.get("fill"),
                    "op": el.get("op"),
                }
                node = add_dot_shape(slide, packet_el, shape_index)
                if node is None:
                    continue
                node.name = f"packet-{shape_index}"
                stats["packets"] += 1
                delay = when(step, 90, offset)
                timing.add(node.shape_id, "appear", step, delay, dur=120)
                timing.travel(
                    node.shape_id,
                    [float(v) for v in pts],
                    int(motion.get("dur") or 3600),
                    int(motion.get("delay") or 0),
                    step,
                )
                if el.get("pulse"):
                    timing.pulse(node.shape_id, 2600)
                continue

            delay = when(step, 110 if el["k"] != "flow" else 160, offset)
            for c in created:
                timing.add(c.shape_id, fx, step, delay, dur=520)
                if el.get("loop") == "rotate":
                    timing.spin(c.shape_id, int(el.get("dur") or 26000))
                elif el.get("pulse"):
                    timing.pulse(c.shape_id, 3600)

        for el in texts:
            if el.get("pptxOnly"):
                continue
            shape_index += 1
            box = add_text_shape(slide, el, shape_index)
            stats["shapes"] += 1
            explicit = el.get("grp")
            step = int(explicit) if explicit is not None else 0
            fx = el.get("fx") or "fade"
            if el.get("align") == "center" and el.get("p") and len(el["p"]) == 1 and (el["p"][0].get("sz") or 0) >= 40:
                fx = "zoom"
            delay = when(step, 130, int(el.get("at") or 0))
            timing.add(box.shape_id, fx, step, delay, dur=620)

        # CT_Slide order: cSld, clrMapOvr, transition, timing
        add_transition(slide, spec.get("transition") or "fade")
        stats["transitions"] += 1

        tree = timing.build()
        if tree is not None:
            slide._element.append(tree)
            stats["animations"] += timing.count

        if spec.get("notes"):
            slide.notes_slide.notes_text_frame.text = spec["notes"]

    prs.core_properties.title = "HAF-IDS — إطار هجين لكشف التسلل والشذوذ في الشبكات"
    prs.core_properties.author = "أكرم توفيق السريحي · ظافر علي البكاري"
    prs.core_properties.subject = "Hybrid anomaly and flow-based intrusion detection system"
    prs.save(out_pptx)
    return stats


if __name__ == "__main__":
    spec = sys.argv[1] if len(sys.argv) > 1 else "/workspace/tools/deck-spec.json"
    bg = sys.argv[2] if len(sys.argv) > 2 else "/workspace/app/frontend/public/bg"
    out = sys.argv[3] if len(sys.argv) > 3 else "/workspace/exports/HAF-IDS-Presentation.pptx"
    result = build(spec, bg, out)
    print(json.dumps(result, ensure_ascii=False))