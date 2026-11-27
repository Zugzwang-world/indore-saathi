#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.12"
# dependencies = ["python-pptx>=1.0.2", "pyyaml>=6"]
# ///
"""Build a deck on the organizers' PowerPoint template (generalised from the Innodata run's build_slides.py).

    uv run scripts/deck/build_deck.py --template docs/deck/template.pptx --list-layouts
    uv run scripts/deck/build_deck.py --template docs/deck/template.pptx --content docs/deck/deck.yaml --out out/deck/deck.pptx
    uv run scripts/deck/render_deck.py out/deck/deck.pptx        # PNG per slide and a PDF

The template is the organizers' file, exported as .pptx (from Google Slides: File, Download, PowerPoint). Slides are built
from ITS layouts and placeholders, so the organizers' design (backgrounds, logos, fonts, footer bars) comes through as they
made it. Nothing about the template is hard-coded: `--list-layouts` shows what it has, deck.yaml names layouts.

deck.yaml (see docs/deck/deck.yaml):

    slides:
      - layout: Title Slide          # a layout name in the template (exact; case-insensitive)
        title: "Idea name"
        subtitle: "One line"
      - layout: Title and Content
        title: "The problem"
        bullets: ["First point", "Second point with {{HEADLINE_NUMBER}} in it"]
        image: docs/media/shot.png    # into the layout's picture placeholder, else beside the text
        notes: "What to say"

Some templates (a Google Slides export is often like this) keep their design on EXAMPLE SLIDES rather than in layouts: a header
picture, a footer bar, logos drawn on slide 2. For those, give `base: N` (1-based, as `--list-layouts` counts the example slides):
the new slide gets the layout of example slide N and a copy of its non-placeholder shapes (pictures, bars, logos, text boxes).
When the example's text is in text boxes rather than placeholders, set it with `fields: {"Shape name": "new text"}` (the names
and current text are printed by --list-layouts); the first run's formatting is kept. Image shapes cannot be set that way.

Slide fields fill placeholders by type: title -> title; subtitle -> subtitle; bullets -> the first body placeholder (one
paragraph each; "  - " prefix for a second level); image -> the first picture placeholder (or a free picture); empty
placeholders are removed so no "Click to add text" shows. The template's own example slides are dropped unless
--keep-template-slides. `{{KEY}}` in any text is filled from --numbers (repeatable; default web/content/numbers.json, the one
source of the measured numbers, then docs/deck/facts.json for plain facts such as the team leader's name); keys with no value, or
an empty one, stay as they are and are listed, so a number is never typed into the deck by hand: refresh the source and run this
again.

Optional content: text between {{#KEY}} and {{/KEY}} stays only when KEY has a value (the same rule as scripts/deck/fill.py,
for example the real-voice results, REAL_N); {{^KEY}} and {{/KEY}} is the opposite. A box, shape, flow, image or table row can
carry `when: KEY` and is left out while KEY has no value; a table row is then written {when: REAL_N, cells: ["Real voices", "..."]}
and a line {when: REAL_N, text: "..."}. A `fields:` entry whose text comes out empty is removed from the slide, so the team
leader's line (a {{#TEAM_LEADER}} block) leaves no empty box until the name is in docs/deck/facts.json.

--strict: exit 1, writing nothing, while any {{KEY}} is still without a value in the deck (a key inside a dropped block is not
counted) or a picture is missing. Use it for the file that is submitted; without it the deck builds and lists what is missing.

Free-form additions on any slide (all text goes through {{KEY}} filling; positions are inches from the slide's top left, the slide
is 10 x 5.625 in; the organizers' footer bar starts at 5.5 in and their header ends at about 0.75 in):

    boxes:                              # text boxes, optionally filled
      - at: [0.4, 1.5, 4.4, 2.0]        # x, y, width, height
        size: 11                        # points (default 11); color: "616161"; fill: "F7F7F7"; line: "D90000"; round: true
        align: left | center            # anchor: top | middle
        lines:                          # "# Heading" bold, "- item" bullet, "  - item" second level, else plain;
          - "# Heading"                 # **bold** inside a line works
          - "- A point with **emphasis**"
    shapes:                             # diagram parts
      - {type: box, at: [x, y, w, h], text: "Label", fill: "FDECEC", line: "D90000", color: "000000", size: 9, bold: true}
      - {type: arrow, from: [x1, y1], to: [x2, y2], color: "616161"}     # type: line for no arrowhead
    flows:                              # a row of boxes joined by arrows; k: ai | code | person | data
      - {at: [0.35, 1.7, 9.3, 0.6], size: 8, items: [{t: "Citizen speaks", k: person}, {t: "Transcribe", k: ai}]}
    table:
      at: [0.4, 1.5, 9.2]               # x, y, width; col_w: [5.0, 4.2] (inches); rows: [[...], ...], the first row is the header
      size: 10
    images:                             # fitted inside the frame; a missing file draws a dashed frame and is listed at the end
      - {src: out/shots/snap-map.png, at: [x, y, w, h], caption: "The live map"}
"""

from __future__ import annotations

import argparse
import copy
import json
import re
import sys
from pathlib import Path

import yaml
from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.dml import MSO_LINE
from pptx.enum.shapes import MSO_CONNECTOR, MSO_SHAPE, PP_PLACEHOLDER
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.oxml import parse_xml
from pptx.oxml.ns import qn
from pptx.util import Emu, Inches, Pt

TITLE = {PP_PLACEHOLDER.TITLE, PP_PLACEHOLDER.CENTER_TITLE}
BODY = {PP_PLACEHOLDER.BODY, PP_PLACEHOLDER.OBJECT}
PICTURE = {PP_PLACEHOLDER.PICTURE}
KEY = re.compile(r"\{\{([A-Za-z0-9_]+)\}\}")
BLOCK = re.compile(r"\{\{([#^])([A-Za-z0-9_]+)\}\}(.*?)\{\{/\2\}\}", re.S)


def die(msg: str, code: int = 1) -> None:
    print(f"build_deck: {msg}", file=sys.stderr)
    sys.exit(code)


def list_layouts(prs: Presentation) -> None:
    w, h = prs.slide_width / 914400, prs.slide_height / 914400
    print(f"slide size {w:.2f} x {h:.2f} in; {len(prs.slides)} example slides; layouts:")
    for i, sl in enumerate(prs.slides, 1):
        decor = sum(1 for sh in sl.shapes if not sh.is_placeholder)
        title = sl.shapes.title.text[:40] if sl.shapes.title is not None else ""
        print(f"  example slide {i}: layout {sl.slide_layout.name!r}, {decor} non-placeholder shapes, title {title!r}")
        for sh in sl.shapes:
            if not sh.is_placeholder:
                txt = sh.text_frame.text.replace("\n", " / ")[:50] if sh.has_text_frame else ""
                print(f"      shape {sh.name!r} ({sh.shape_type.name if sh.shape_type else 'shape'}){': ' + repr(txt) if txt else ''}")
    for lay in prs.slide_layouts:
        ph = ", ".join(f"{p.placeholder_format.type.name.lower() if p.placeholder_format.type else '?'}#{p.placeholder_format.idx}"
                       for p in lay.placeholders)  # fmt: skip
        print(f"  {lay.name!r}: {ph or 'no placeholders'}")


def pick_layout(prs: Presentation, name: str):
    for lay in prs.slide_layouts:
        if lay.name.lower() == name.lower():
            return lay
    die(f"the template has no layout {name!r}; it has: {', '.join(repr(l.name) for l in prs.slide_layouts)}")


class Filler:
    def __init__(self, numbers: dict[str, str]):
        self.numbers, self.missing = numbers, set()

    def has(self, key: str) -> bool:
        return str(self.numbers.get(key, "")) != ""

    def on(self, spec) -> bool:
        """False for a part (box, shape, flow, image, table row, line) whose `when: KEY` has no value yet."""
        return not isinstance(spec, dict) or "when" not in spec or self.has(spec["when"])

    def __call__(self, text: str) -> str:
        text = str(text)
        while BLOCK.search(text):  # {{#KEY}}..{{/KEY}}: kept when KEY has a value, dropped when not ({{^KEY}}: the reverse); nested next round
            text = BLOCK.sub(lambda m: m.group(3) if self.has(m.group(2)) == (m.group(1) == "#") else "", text)

        def sub(m: re.Match) -> str:
            v = self.numbers.get(m.group(1))
            if v is None or str(v) == "":
                self.missing.add(m.group(1))
                return m.group(0)
            return str(v)

        return KEY.sub(sub, text)


def set_bullets(ph, items: list[str], fill: Filler) -> None:
    tf = ph.text_frame
    tf.clear()
    for i, raw in enumerate(items):
        level = 1 if raw.startswith("  - ") else 0
        text = raw[4:] if level else raw
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.text = fill(text)
        p.level = level


def remove(shape) -> None:
    shape._element.getparent().remove(shape._element)


def set_text_keep_format(shape, text: str) -> None:
    """Replace a text box's text with `text` (lines split on \\n), keeping the first run's formatting."""
    tf = shape.text_frame
    first = tf.paragraphs[0]
    runs = first.runs
    lines = str(text).split("\n")
    if runs:
        runs[0].text = lines[0]
        for r in runs[1:]:
            r._r.getparent().remove(r._r)
    else:
        first.text = lines[0]
    for extra in tf.paragraphs[1:]:
        extra._p.getparent().remove(extra._p)
    for line in lines[1:]:
        p = tf.add_paragraph()
        p.text = line
        if runs:
            src = runs[0]._r.rPr
            if src is not None and p.runs:
                p.runs[0]._r.insert(0, copy.deepcopy(src))


def clone_decor(src, dst) -> None:
    """Copy src's non-placeholder shapes (pictures, bars, logos) to the back of dst, re-linking their images."""
    spTree, at = dst.shapes._spTree, 2  # after nvGrpSpPr and grpSpPr: behind everything else
    next_id = max([int(i) for i in spTree.xpath(".//p:cNvPr/@id")] + [1]) + 1
    for shp in src.shapes:
        if shp.is_placeholder:
            continue
        el = copy.deepcopy(shp._element)
        for c in el.xpath(".//p:cNvPr"):  # shape ids must be unique on a slide, or PowerPoint offers to repair the file
            c.set("id", str(next_id))
            next_id += 1
        for node in el.iter():
            for attr in (qn("r:embed"), qn("r:link"), qn("r:id")):
                rid = node.get(attr)
                if rid and rid in src.part.rels:
                    rel = src.part.rels[rid]
                    new = dst.part.relate_to(rel.target_ref, rel.reltype, is_external=True) if rel.is_external \
                        else dst.part.relate_to(rel.target_part, rel.reltype)  # fmt: skip
                    node.set(attr, new)
        spTree.insert(at, el)
        at += 1


FONT = "Poppins"
BODY_GREY, INK, ACCENT = "616161", "000000", "D90000"
A_NS = "http://schemas.openxmlformats.org/drawingml/2006/main"


def rgb(hex_: str) -> RGBColor:
    return RGBColor.from_string(str(hex_).lstrip("#").upper())


def add_runs(p, text: str, size: float, color: str, bold: bool) -> None:
    """One paragraph's text, with **bold** spans."""
    for i, part in enumerate(str(text).split("**")):
        if not part:
            continue
        marked = i % 2 == 1
        r = p.add_run()
        r.text = part
        r.font.name = FONT
        r.font.size = Pt(size)
        r.font.bold = bold or marked
        r.font.color.rgb = rgb(INK if marked and not bold else color)


def set_bullet(p, level: int) -> None:
    """A hanging indent with the bullet typed as text: Quick Look (the renderer for the PDF) draws real list bullets far
    outside the text box, so the bullet is a character and a tab to the indent instead."""
    pPr = p._p.get_or_add_pPr()
    pPr.set("marL", str(171450 + 171450 * level))
    pPr.set("indent", str(-171450))
    for tag in ("a:buNone", "a:buChar", "a:buAutoNum"):
        for el in pPr.findall(qn(tag)):
            pPr.remove(el)
    pPr.append(parse_xml(f'<a:buNone xmlns:a="{A_NS}"/>'))
    first = p.runs[0]
    first.text = ("•\t" if level == 0 else "–\t") + first.text


def write_lines(tf, lines: list[str], size: float, color: str, align: str, fill: Filler, space: float = 3.0) -> None:
    tf.clear()
    tf.word_wrap = True
    lines = [ln["text"] if isinstance(ln, dict) else ln for ln in lines if fill.on(ln)]
    for i, raw in enumerate(lines):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = PP_ALIGN.CENTER if align == "center" else PP_ALIGN.LEFT
        p.space_after = Pt(space)
        p.line_spacing = 1.0
        if raw.startswith("# "):
            add_runs(p, fill(raw[2:]), size + 0.5, INK, True)
        elif raw.startswith("  - "):
            add_runs(p, fill(raw[4:]), size - 0.5, color, False)
            set_bullet(p, 1)
        elif raw.startswith("- "):
            add_runs(p, fill(raw[2:]), size, color, False)
            set_bullet(p, 0)
        else:
            add_runs(p, fill(raw), size, color, False)


def style_shape(shp, fill_hex: str | None, line_hex: str | None, width_pt: float = 1.0, dash: bool = False) -> None:
    st = shp._element.find(qn("p:style"))  # the theme's shadow and white text come from here
    if st is not None:
        shp._element.remove(st)
    if fill_hex:
        shp.fill.solid()
        shp.fill.fore_color.rgb = rgb(fill_hex)
    else:
        shp.fill.background()
    if line_hex:
        shp.line.color.rgb = rgb(line_hex)
        shp.line.width = Pt(width_pt)
        if dash:
            shp.line.dash_style = MSO_LINE.DASH
    else:
        shp.line.fill.background()


def frame(tf, anchor: str = "top", margin: float = 0.06) -> None:
    tf.margin_left = tf.margin_right = Inches(margin)
    tf.margin_top = tf.margin_bottom = Inches(margin * 0.6)
    tf.vertical_anchor = MSO_ANCHOR.MIDDLE if anchor == "middle" else MSO_ANCHOR.TOP


def add_box(slide, spec: dict, fill: Filler) -> None:
    x, y, w, h = spec["at"]
    shape_type = MSO_SHAPE.ROUNDED_RECTANGLE if spec.get("round") else MSO_SHAPE.RECTANGLE
    shp = slide.shapes.add_shape(shape_type, Inches(x), Inches(y), Inches(w), Inches(h))
    if spec.get("round"):
        shp.adjustments[0] = 0.06
    style_shape(shp, spec.get("fill"), spec.get("line"))
    frame(shp.text_frame, spec.get("anchor", "top"), spec.get("margin", 0.08))
    write_lines(shp.text_frame, spec.get("lines", []), spec.get("size", 11), spec.get("color", BODY_GREY),
                spec.get("align", "left"), fill)  # fmt: skip


def add_diagram_shape(slide, spec: dict, fill: Filler) -> None:
    kind = spec.get("type", "box")
    if kind in ("arrow", "line"):
        (x1, y1), (x2, y2) = spec["from"], spec["to"]
        c = slide.shapes.add_connector(MSO_CONNECTOR.STRAIGHT, Inches(x1), Inches(y1), Inches(x2), Inches(y2))
        st = c._element.find(qn("p:style"))
        if st is not None:
            c._element.remove(st)
        c.line.color.rgb = rgb(spec.get("color", BODY_GREY))
        c.line.width = Pt(spec.get("width", 1.25))
        if kind == "arrow":
            c.line._get_or_add_ln().append(parse_xml(f'<a:tailEnd xmlns:a="{A_NS}" type="triangle" w="med" len="med"/>'))
        return
    x, y, w, h = spec["at"]
    shp = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE if kind == "box" else MSO_SHAPE.RECTANGLE,
                                 Inches(x), Inches(y), Inches(w), Inches(h))  # fmt: skip
    if kind == "box":
        shp.adjustments[0] = 0.12
    style_shape(shp, spec.get("fill"), spec.get("line"), spec.get("line_pt", 1.0), spec.get("dash", False))
    frame(shp.text_frame, spec.get("anchor", "middle"), 0.04)
    lines = spec.get("lines") or [spec.get("text", "")]
    write_lines(shp.text_frame, lines, spec.get("size", 9), spec.get("color", INK), spec.get("align", "center"), fill, 1.0)
    if spec.get("bold"):
        for p in shp.text_frame.paragraphs:
            for r in p.runs:
                r.font.bold = True


FLOW_KINDS = {"ai": ("FDECEC", "D90000"), "code": ("EDEDED", "8C8C8C"), "person": ("FFFFFF", "000000"), "data": ("E7EEF8", "4A6FA5")}


def add_flow(slide, spec: dict, fill: Filler) -> None:
    """A row of boxes joined by arrows. items: [{t: text, k: ai | code | person | data}]."""
    x, y, w, h = spec["at"]
    items, gap = spec["items"], spec.get("gap", 0.2)
    bw = (w - gap * (len(items) - 1)) / len(items)
    for i, it in enumerate(items):
        bx = x + i * (bw + gap)
        fill_hex, line_hex = FLOW_KINDS[it.get("k", "code")]
        add_diagram_shape(slide, {"type": "box", "at": [bx, y, bw, h], "text": it["t"], "fill": fill_hex, "line": line_hex,
                                  "size": spec.get("size", 8), "color": INK}, fill)  # fmt: skip
        if i < len(items) - 1:
            add_diagram_shape(slide, {"type": "arrow", "from": [bx + bw + 0.02, y + h / 2], "to": [bx + bw + gap - 0.02, y + h / 2]}, fill)


def add_table(slide, spec: dict, fill: Filler) -> None:
    x, y, w = spec["at"]
    rows = [r["cells"] if isinstance(r, dict) else r for r in spec["rows"] if fill.on(r)]
    col_w = spec.get("col_w") or [w / len(rows[0])] * len(rows[0])
    row_h = spec.get("row_h", 0.3)
    gf = slide.shapes.add_table(len(rows), len(rows[0]), Inches(x), Inches(y), Inches(w), Inches(row_h * len(rows)))
    tbl = gf.table
    for j, cw in enumerate(col_w):
        tbl.columns[j].width = Inches(cw)
    size = spec.get("size", 10)
    for i, row in enumerate(rows):
        tbl.rows[i].height = Inches(row_h)
        for j, text in enumerate(row):
            cell = tbl.cell(i, j)
            cell.fill.solid()
            cell.fill.fore_color.rgb = rgb(ACCENT if i == 0 else ("F6F6F6" if i % 2 else "FFFFFF"))
            cell.margin_left = cell.margin_right = Inches(0.08)
            cell.margin_top = cell.margin_bottom = Inches(0.02)
            cell.vertical_anchor = MSO_ANCHOR.MIDDLE
            cell.text_frame.word_wrap = True
            add_runs(cell.text_frame.paragraphs[0], fill(text), size, "FFFFFF" if i == 0 else BODY_GREY, i == 0)


def add_image(slide, spec: dict, root: Path, fill: Filler, missing: list[str]) -> None:
    x, y, w, h = spec["at"]
    cap = spec.get("caption")
    ch = 0.22 if cap else 0.0  # room for the caption under the picture
    path = root / spec["src"]
    if path.is_file():
        from PIL import Image

        iw, ih = Image.open(path).size
        scale = min(w / iw, (h - ch) / ih)
        pw, ph = iw * scale, ih * scale
        slide.shapes.add_picture(str(path), Inches(x + (w - pw) / 2), Inches(y + (h - ch - ph) / 2), Inches(pw), Inches(ph))
    else:
        missing.append(spec["src"])
        shp = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(x), Inches(y), Inches(w), Inches(h - ch))
        style_shape(shp, "F6F6F6", "BFBFBF", 1.0, dash=True)
        frame(shp.text_frame, "middle", 0.08)
        write_lines(shp.text_frame, ["Image to come", spec["src"]], 8, "8C8C8C", "center", fill)
    if cap:
        tb = slide.shapes.add_textbox(Inches(x), Inches(y + h - ch), Inches(w), Inches(ch))
        frame(tb.text_frame, "top", 0.02)
        write_lines(tb.text_frame, [cap], 8.5, BODY_GREY, "center", fill, 0)


def add_slide(prs: Presentation, spec: dict, fill: Filler, root: Path, examples: list, missing_images: list[str]) -> None:
    base = None
    if "base" in spec:
        n = int(spec["base"])
        if not 1 <= n <= len(examples):
            die(f"base: {n} but the template has {len(examples)} example slides")
        base = examples[n - 1]
    layout = pick_layout(prs, spec["layout"]) if "layout" in spec else (base.slide_layout if base is not None else None)
    if layout is None:
        die("each slide needs a layout: (or base: N); see --list-layouts")
    slide = prs.slides.add_slide(layout)
    if base is not None:
        clone_decor(base, slide)
    for name, text in (spec.get("fields") or {}).items():
        target = next((sh for sh in slide.shapes if sh.name == name and sh.has_text_frame), None)
        if target is None:
            die(f"fields: no text shape named {name!r} on this slide (see --list-layouts for the example slides' shape names)")
        filled = fill(text)
        if filled.strip() == "":  # a field whose {{#KEY}} block is dropped leaves no empty box (and no label) behind
            remove(target)
        else:
            set_text_keep_format(target, filled)
    used = set()
    phs = list(slide.placeholders)
    for ph in phs:
        t = ph.placeholder_format.type
        if t in TITLE and "title" in spec:
            ph.text_frame.text = fill(spec["title"])
            used.add(ph.placeholder_format.idx)
        elif t == PP_PLACEHOLDER.SUBTITLE and "subtitle" in spec:
            ph.text_frame.text = fill(spec["subtitle"])
            used.add(ph.placeholder_format.idx)
    bodies = [p for p in phs if p.placeholder_format.type in BODY and p.placeholder_format.idx not in used]
    if "bullets" in spec:
        if not bodies:
            die(f"layout {spec['layout']!r} has no body placeholder for bullets")
        set_bullets(bodies[0], spec["bullets"], fill)
        used.add(bodies[0].placeholder_format.idx)
    if "text" in spec and not used.intersection(p.placeholder_format.idx for p in bodies):
        if bodies:
            bodies[0].text_frame.text = fill(spec["text"])
            used.add(bodies[0].placeholder_format.idx)
    if "image" in spec:
        img = root / spec["image"]
        if not img.is_file():
            die(f"image {img} not found")
        pics = [p for p in slide.placeholders if p.placeholder_format.type in PICTURE]
        if pics:
            pics[0].insert_picture(str(img))
            used.add(pics[0].placeholder_format.idx)
        else:  # no picture placeholder: the right half of the slide, below the title area, kept inside the slide
            w, h = prs.slide_width, prs.slide_height
            slide.shapes.add_picture(str(img), Emu(int(w * 0.52)), Emu(int(h * 0.25)), width=Emu(int(w * 0.42)))
    for ph in list(slide.placeholders):  # no empty "Click to add text" boxes in the output
        if ph.placeholder_format.idx not in used:
            remove(ph)
    for b in spec.get("boxes") or []:
        if fill.on(b):
            add_box(slide, b, fill)
    for d in spec.get("shapes") or []:
        if fill.on(d):
            add_diagram_shape(slide, d, fill)
    for f in spec.get("flows") or []:
        if fill.on(f):
            add_flow(slide, f, fill)
    if spec.get("table") and fill.on(spec["table"]):
        add_table(slide, spec["table"], fill)
    for im in spec.get("images") or []:
        if fill.on(im):
            add_image(slide, im, root, fill, missing_images)
    if spec.get("notes"):
        slide.notes_slide.notes_text_frame.text = fill(spec["notes"])


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.split("\n\n")[0])
    ap.add_argument("--template", required=True, help="the organizers' template (.pptx)")
    ap.add_argument("--content", help="the deck content (yaml)")
    ap.add_argument("--out", help="the .pptx to write")
    ap.add_argument("--numbers", action="append", help="{KEY: value} json, repeatable, later files win "
                    "(default web/content/numbers.json then docs/deck/facts.json, each if present)")  # fmt: skip
    ap.add_argument("--root", help="folder that image paths are relative to (default: the current folder)")
    ap.add_argument("--list-layouts", action="store_true", help="print the template's layouts and placeholders, then stop")
    ap.add_argument("--keep-template-slides", action="store_true", help="keep the template's example slides")
    ap.add_argument("--strict", action="store_true", help="exit 1 while any {{KEY}} is without a value in the deck")
    a = ap.parse_args()
    template = Path(a.template)
    if not template.is_file():
        die(f"template {template} not found")
    prs = Presentation(str(template))
    if a.list_layouts:
        list_layouts(prs)
        return
    if not (a.content and a.out):
        die("--content and --out are needed to build (or --list-layouts to look)", 2)
    root = Path(a.root or ".")
    paths = [Path(n) for n in a.numbers] if a.numbers else [root / "web/content/numbers.json", root / "docs/deck/facts.json"]
    numbers: dict[str, str] = {}
    for path in paths:
        if path.is_file():
            numbers.update(json.loads(path.read_text()))
        elif a.numbers:
            die(f"--numbers {path} not found")
    spec = yaml.safe_load(Path(a.content).read_text())
    fill = Filler({k: v for k, v in numbers.items()})
    examples = list(prs.slides)  # the template's own example slides, kept until the new ones are built (base: N copies from them)
    missing_images: list[str] = []
    for s in spec["slides"]:
        add_slide(prs, s, fill, root, examples, missing_images)
    if not a.keep_template_slides:
        ids = prs.slides._sldIdLst
        for sld in list(ids)[: len(examples)]:
            prs.part.drop_rel(sld.get(qn("r:id")))
            ids.remove(sld)
    if a.strict and (fill.missing or missing_images):
        left = sorted(fill.missing) + [f"image {m}" for m in missing_images]
        die(f"--strict: nothing written; the deck is not ready for submission, still without a value or a file: {', '.join(left)}")
    out = Path(a.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    prs.save(str(out))
    print(f"build_deck: {len(spec['slides'])} slides on {template.name} -> {out}")
    if fill.missing:
        print(f"build_deck: no value in {', '.join(p.name for p in paths)} for: {', '.join(sorted(fill.missing))} "
              "(left as {{KEY}} in the deck)")
    if missing_images:
        print(f"build_deck: images not found, drawn as dashed frames: {', '.join(missing_images)}")


if __name__ == "__main__":
    main()
