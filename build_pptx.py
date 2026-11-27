#!/usr/bin/env python3
"""Build an editable PPTX + PDF from the HAF-IDS deck specification.

Strategy: the decorative layer (backdrop, panels, connectors) is rendered once per
slide as a full-bleed image; every text block is rebuilt as a native PowerPoint
text box with real runs, so the deck stays editable in PowerPoint.
"""
import json
import os
import re
import sys

from lxml import etree
from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.util import Emu, Pt
from pptx.oxml.ns import nsdecls, qn
from pptx.oxml import parse_xml

CANVAS_W, CANVAS_H = 1920, 1080
SLIDE_W_EMU, SLIDE_H_EMU = 12192000, 6858000  # 13.333in x 7.5in
PX = SLIDE_W_EMU / CANVAS_W  # 6350 EMU per design pixel

FONT_AR = "Cairo"
FONT_MONO = "IBM Plex Mono"
FONT_DISPLAY = "Space Grotesk"

ALIGN = {"r": PP_ALIGN.RIGHT, "l": PP_ALIGN.LEFT, "c": PP_ALIGN.CENTER, "center": PP_ALIGN.CENTER,
         "right": PP_ALIGN.RIGHT, "left": PP_ALIGN.LEFT}
ANCHOR = {"start": MSO_ANCHOR.TOP, "center": MSO_ANCHOR.MIDDLE, "end": MSO_ANCHOR.BOTTOM}


def px(v, default=0):
    return Emu(int(round((v if v is not None else default) * PX)))


def pt(v, default=None):
    if v is None:
        v = default
    return Pt(v / 2.0) if v is not None else None


def rgb(hexstr):
    h = hexstr.strip().lstrip("#")
    return RGBColor(int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))


def parse_pad(pad):
    """CSS shorthand 'top right bottom left' in design px -> (t, r, b, l)."""
    if not pad:
        return (0, 0, 0, 0)
    parts = [p for p in re.split(r"\s+", pad.strip()) if p]
    vals = []
    for p in parts:
        m = re.match(r"^(-?[\d.]+)px$", p)
        vals.append(float(m.group(1)) if m else 0.0)
    if len(vals) == 1:
        return (vals[0],) * 4
    if len(vals) == 2:
        return (vals[0], vals[1], vals[0], vals[1])
    if len(vals) == 3:
        return (vals[0], vals[1], vals[2], vals[1])
    return tuple(vals[:4])


def set_fonts(run, family):
    """Apply a typeface to latin, East Asian and complex-script slots (Arabic)."""
    rPr = run._r.get_or_add_rPr()
    for tag in ("a:latin", "a:ea", "a:cs"):
        el = rPr.find(qn(tag))
        if el is None:
            el = etree.SubElement(rPr, qn(tag))
        el.set("typeface", family)


def add_textbox(slide, el, shape_index):
    left, top = px(el.get("x")), px(el.get("y"))
    width, height = px(el.get("w")), px(el.get("h"))
    box = slide.shapes.add_textbox(left, top, width, height)
    box.name = f"text-{shape_index}"
    tf = box.text_frame
    tf.word_wrap = True
    tf.auto_size = None
    t, r, b, l = parse_pad(el.get("pad"))
    tf.margin_top, tf.margin_right, tf.margin_bottom, tf.margin_left = px(t), px(r), px(b), px(l)
    tf.vertical_anchor = ANCHOR.get(el.get("valign") or "center", MSO_ANCHOR.MIDDLE)

    # Keep text inside the frame even if the viewer substitutes fonts.
    bodyPr = tf._txBody.find(qn("a:bodyPr"))
    for child in list(bodyPr):
        bodyPr.remove(child)
    etree.SubElement(bodyPr, qn("a:normAutofit"))

    paras = el.get("p") or []
    gap = el.get("gap") or 0
    for i, p in enumerate(paras):
        para = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        align_key = p.get("al") or ("l" if p.get("latin") else (el.get("align") or "r"))
        para.alignment = ALIGN.get(align_key, PP_ALIGN.RIGHT)
        if p.get("lh"):
            para.line_spacing = p["lh"]
        sb = p.get("sb")
        if sb is None and i > 0 and gap:
            sb = gap
        if sb:
            para.space_before = Pt(sb / 2.0)
        if not p.get("r"):
            para.space_after = Pt(0)

        pPt = para._pPr
        if pPt is not None:
            pPt.set("rtl", "1" if not p.get("latin") else "0")

        base_sz = p.get("sz")
        runs = p.get("r")
        if runs:
            for rd in runs:
                run = para.add_run()
                run.text = rd.get("t", "")
                size = rd.get("sz") or base_sz or 20
                run.font.size = Pt(size / 2.0)
                run.font.bold = (rd.get("wt") or p.get("wt") or 400) >= 600
                run.font.color.rgb = rgb(rd.get("cl") or p.get("cl") or "#F4F8FC")
                fam = FONT_MONO if (rd.get("mono") or p.get("mono")) else (
                    FONT_DISPLAY if (rd.get("display") or p.get("display")) else FONT_AR)
                set_fonts(run, fam)
                if p.get("ls") is not None:
                    run._r.get_or_add_rPr().set("spc", str(int(round(p["ls"] * size / 2.0 * 100))))
        else:
            lines = (p.get("t") or "").split("\n")
            for j, line in enumerate(lines):
                if j > 0:
                    run = para.add_run()
                    run.text = "\n"
                run = para.add_run()
                run.text = line
                size = base_sz or 20
                run.font.size = Pt(size / 2.0)
                run.font.bold = (p.get("wt") or 400) >= 600
                run.font.color.rgb = rgb(p.get("cl") or "#F4F8FC")
                fam = FONT_MONO if p.get("mono") else (FONT_DISPLAY if p.get("display") else FONT_AR)
                set_fonts(run, fam)
                if p.get("ls") is not None:
                    run._r.get_or_add_rPr().set("spc", str(int(round(p["ls"] * size / 2.0 * 100))))
    return box


def timing_xml(items):
    """items: [(shape_id, delay_ms)] entrance fade sequence for one click group."""
    effects = []
    nid = 10
    for spid, delay in items:
        effects.append(
            f'<p:par><p:cTn id="{nid}" presetID="10" presetClass="entr" presetSubtype="0" '
            f'fill="hold" grpId="0" nodeType="afterEffect">'
            f'<p:stCondLst><p:cond delay="{delay}"/></p:stCondLst>'
            f'<p:childTnLst>'
            f'<p:set><p:cBhvr><p:cTn id="{nid + 1}" dur="1" fill="hold">'
            f'<p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn>'
            f'<p:tgtEl><p:spTgt spid="{spid}"/></p:tgtEl>'
            f'<p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst>'
            f'</p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set>'
            f'<p:animEffect transition="in" filter="fade"><p:cBhvr>'
            f'<p:cTn id="{nid + 2}" dur="600"/>'
            f'<p:tgtEl><p:spTgt spid="{spid}"/></p:tgtEl></p:cBhvr></p:animEffect>'
            f'</p:childTnLst></p:cTn></p:par>'
        )
        nid += 3
    inner = "".join(effects)
    return (
        f'<p:timing {nsdecls("p", "a")}><p:tnLst><p:par>'
        f'<p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst>'
        f'<p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq">'
        f'<p:childTnLst><p:par><p:cTn id="3" fill="hold">'
        f'<p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst>'
        f'<p:par><p:cTn id="4" fill="hold">'
        f'<p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>'
        f'{inner}'
        f'</p:childTnLst></p:cTn></p:par>'
        f'</p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn>'
        f'<p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst>'
        f'<p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst>'
        f'</p:seq></p:childTnLst></p:cTn></p:par></p:tnLst></p:timing>'
    )


def add_transition(slide, kind="fade"):
    body = f'<p:transition {nsdecls("p")} spd="med"><p:{kind}/></p:transition>'
    slide._element.append(parse_xml(body))


def build(spec_path, bg_dir, out_pptx):
    deck = json.load(open(spec_path, encoding="utf-8"))
    prs = Presentation()
    prs.slide_width = Emu(SLIDE_W_EMU)
    prs.slide_height = Emu(SLIDE_H_EMU)
    blank = prs.slide_layouts[6]

    for spec in deck:
        slide = prs.slides.add_slide(blank)
        bg = os.path.join(bg_dir, f"{spec['id']}.png")
        if os.path.exists(bg):
            slide.shapes.add_picture(bg, 0, 0, width=Emu(SLIDE_W_EMU), height=Emu(SLIDE_H_EMU))

        texts = [el for el in spec.get("els", []) if el.get("k") == "txt"]

        created = []
        for i, el in enumerate(texts):
            box = add_textbox(slide, el, i)
            created.append((box, el))

        # Reading order for the build: top-to-bottom, then right-to-left.
        ordered = sorted(created, key=lambda be: (round((be[1].get("y") or 0) / 60), -(be[1].get("x") or 0)))

        fx = []
        delay = 0
        for box, el in ordered:
            sid = box.shape_id
            fx.append((sid, delay))
            delay = min(delay + 140, 1100)

        # CT_Slide order is cSld, clrMapOvr, transition, timing: add the
        # transition first so the animation tree stays last.
        add_transition(slide)
        if fx:
            slide._element.append(parse_xml(timing_xml(fx)))

        if spec.get("notes"):
            slide.notes_slide.notes_text_frame.text = spec["notes"]

    prs.save(out_pptx)
    return out_pptx


if __name__ == "__main__":
    spec_path = sys.argv[1]
    bg_dir = sys.argv[2]
    out = sys.argv[3]
    print(build(spec_path, bg_dir, out))