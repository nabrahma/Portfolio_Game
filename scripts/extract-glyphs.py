"""Turns letters of the display font into outlines the 3D scene can extrude.

Usage: python scripts/extract-glyphs.py    (needs: pip install fonttools)
Writes src/scripts/world/glyphs.json. Font: Archivo Black, SIL Open Font License.
"""
import json, os
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

ROOT = os.path.join(os.path.dirname(__file__), "..")
LETTERS = "NABSKRHM"  # the name, extruded in 3D
font = TTFont(os.path.join(ROOT, "node_modules/@fontsource/archivo-black/files/archivo-black-latin-400-normal.woff"))
cmap, glyphs, s = font.getBestCmap(), font.getGlyphSet(), 1 / font["head"].unitsPerEm
out = {}
for c in LETTERS:
    name, pen = cmap[ord(c)], SVGPathPen(glyphs, ntos=lambda v: f"{v:.3f}".rstrip("0").rstrip("."))
    glyphs[name].draw(TransformPen(pen, (s, 0, 0, -s, 0, 0)))  # y down, 1 em tall
    out[c] = {"d": pen.getCommands(), "w": round(glyphs[name].width * s, 3)}
json.dump(out, open(os.path.join(ROOT, "src/scripts/world/glyphs.json"), "w", encoding="utf8"), ensure_ascii=False)
print(len(out), "letters")
