#!/usr/bin/env python3
"""Generate components/live/urdu-greeting.tsx: Urdu wordmarks as inline SVG.

The hero shows Urdu to every visitor, so it must not wait for (or ever fetch)
the ~190 KB Nastaliq webfont. Instead the text is shaped once, here, with
HarfBuzz using the FULL Gulzar font (proper Nastaliq: RTL, joining, cursive
attachment, dots and marks), every glyph outline is drawn with fontTools'
SVGPathPen at its HarfBuzz position (y flipped so it is upright), and all
outlines are merged into one compact <path> (font units, integer coordinates,
relative commands).

Gulzar: Copyright 2021 The Gulzar Project Authors, SIL Open Font License 1.1
(public/fonts/live/licences/gulzar-OFL.txt).

Re-run:
  python3 -m venv /tmp/fontvenv && /tmp/fontvenv/bin/pip install fonttools uharfbuzz
  # Full Gulzar-Regular.ttf: Google Fonts (fonts.google.com/specimen/Gulzar) or
  # github.com/googlefonts/gulzar. Not the subset woff2 in public/fonts/live.
  /tmp/fontvenv/bin/python scripts/urdu-svg.py --font /path/to/Gulzar-Regular.ttf
"""
import argparse
import os
import re

import uharfbuzz as hb
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

# (component name, Urdu text, English meaning)
TEXTS = [
    ("UrduGreeting", "پیوے میں خوش آمدید", "Welcome to Pewe"),
    ("UrduPewe", "پیوے", "Pewe"),
    ("UrduTogether", "پیوے، ساتھ ساتھ", "Pewe, together"),
    ("UrduSalam", "السلام علیکم", "Peace be upon you"),
]

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEFAULT_OUT = os.path.join(REPO, "components", "live", "urdu-greeting.tsx")


def shape(font_path, text):
    """Return [(glyph_id, x, y)] in visual (left-to-right) order, font units."""
    blob = hb.Blob.from_file_path(font_path)
    font = hb.Font(hb.Face(blob))  # scale defaults to units-per-em
    buf = hb.Buffer()
    buf.add_str(text)
    buf.direction = "rtl"
    buf.script = "Arab"
    buf.language = "ur"
    hb.shape(font, buf, {})
    out, x, y = [], 0, 0
    for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
        out.append((info.codepoint, x + pos.x_offset, y + pos.y_offset))
        x += pos.x_advance
        y += pos.y_advance
    return out


def draw(ttf, glyphs, pen_for):
    """Draw every glyph through a fresh TransformPen (move + flip y)."""
    order = ttf.getGlyphOrder()
    gs = ttf.getGlyphSet()
    for gid, x, y in glyphs:
        gs[order[gid]].draw(pen_for(x, y))  # components decompose via the pen's glyph set


_TOKEN = re.compile(r"[MLHVQCZ]|-?\d+(?:\.\d+)?", re.I)
_ARITY = {"M": 2, "L": 2, "H": 1, "V": 1, "Q": 4, "C": 6, "Z": 0}


def to_relative(d):
    """Rewrite SVGPathPen's absolute path as relative commands (smaller)."""
    toks = _TOKEN.findall(d)
    out, i, cx, cy, sx, sy, cmd, last = [], 0, 0, 0, 0, 0, None, None
    while i < len(toks):
        t = toks[i]
        if t.isalpha():
            cmd = t.upper()
            i += 1
            if cmd == "Z":
                out.append("z")
                cx, cy = sx, sy
                last = "z"
                continue
        n = _ARITY[cmd]
        v = [float(x) for x in toks[i:i + n]]
        i += n
        if cmd == "H":
            rel, cx = [v[0] - cx], v[0]
        elif cmd == "V":
            rel, cy = [v[0] - cy], v[0]
        else:
            rel = [v[k] - (cx if k % 2 == 0 else cy) for k in range(n)]
            cx, cy = v[-2], v[-1]
        letter = cmd.lower()
        if cmd == "M":
            sx, sy = cx, cy
            cmd = "L"  # further pairs after M are implicit L (SVGPathPen emits them)
        nums = "".join(_num(r) for r in rel)
        # a repeated command letter may be dropped (never for m: that means l)
        out.append(nums if letter == last and letter != "m" else letter + nums.lstrip(" "))
        last = letter
    return "".join(out)


def _num(v):
    """Number with its separator: ' 12' or '-12' (a minus sign separates)."""
    s = str(int(round(v)))
    return s if s.startswith("-") else " " + s


def build(font_path, text):
    ttf = TTFont(font_path)
    glyphs = shape(font_path, text)
    gs = ttf.getGlyphSet()

    bounds = BoundsPen(gs)
    draw(ttf, glyphs, lambda x, y: TransformPen(bounds, (1, 0, 0, -1, x, -y)))
    xmin, ymin, xmax, ymax = bounds.bounds
    ox, oy = int(xmin // 1), int(ymin // 1)  # floor: tight viewBox from 0,0
    w, h = int(-(-xmax // 1)) - ox, int(-(-ymax // 1)) - oy

    svg = SVGPathPen(gs, ntos=lambda v: str(round(v)))
    draw(ttf, glyphs, lambda x, y: TransformPen(svg, (1, 0, 0, -1, x - ox, -y - oy)))
    return w, h, to_relative(svg.getCommands())


def component(name, text, meaning, w, h, d):
    ratio = f"{w / h:.3f}".rstrip("0").rstrip(".")
    return f'''
/** "{text}" ({meaning}), drawn as an SVG path. Sized 1em tall by default; set height via className. */
export function {name}({{ className, title }}: Props) {{
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 {w} {h}"
      width="{ratio}em"
      height="1em"
      role="img"
      aria-label="{text}"
      lang="ur"
      className={{className}}
    >
      {{title ? <title>{{title}}</title> : null}}
      <path fill="currentColor" d="{d}" />
    </svg>
  );
}}
'''


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--font", required=True, help="full Gulzar-Regular.ttf (not a subset)")
    ap.add_argument("--out", default=DEFAULT_OUT)
    a = ap.parse_args()

    ver = TTFont(a.font)["name"].getDebugName(5) or "?"
    parts = [f'''/*
 * GENERATED by scripts/urdu-svg.py. Do not edit by hand; re-run the script.
 *
 * Urdu wordmarks as inline SVG, so the hero never needs the Urdu webfont.
 * Source font: Gulzar Regular ({ver.split(";")[0]}), Copyright 2021 The Gulzar
 * Project Authors, SIL Open Font License 1.1 (public/fonts/live/licences/gulzar-OFL.txt).
 * How: the text is shaped with HarfBuzz (uharfbuzz; RTL, script Arab, language ur)
 * using the full font, each glyph outline is drawn with fontTools SVGPathPen at its
 * HarfBuzz position with y flipped, and all outlines are merged into one path in
 * font units (1000/em), integer coordinates, viewBox tight to the ink.
 */

type Props = {{ className?: string; title?: string }};
''']
    for name, text, meaning in TEXTS:
        w, h, d = build(a.font, text)
        parts.append(component(name, text, meaning, w, h, d))
        print(f"{name}: viewBox 0 0 {w} {h}, path {len(d)} chars")

    os.makedirs(os.path.dirname(a.out), exist_ok=True)
    with open(a.out, "w", encoding="utf-8") as f:
        f.write("".join(parts))
    print("wrote", a.out)


if __name__ == "__main__":
    main()
