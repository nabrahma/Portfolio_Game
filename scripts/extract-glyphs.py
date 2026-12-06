"""Turns letters of the display font into outlines the 3D scene can extrude.

Usage: python scripts/extract-glyphs.py    (needs: pip install fonttools)
Writes src/scripts/world/glyphs.json. Font: Dela Gothic One, SIL Open Font License.
"""
import glob, json, os
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

ROOT = os.path.join(os.path.dirname(__file__), "..")
LETTERS = "NABSKRHM"  # extruded in 3D
WANT = LETTERS + "ゲームシェダソ音楽新発売爆バグ道具夜一人電話ステレオ大丈夫すごい猫作る遊べ！ンコピュタ"  # the rest are printed on labels
files = glob.glob(os.path.join(ROOT, "node_modules/@fontsource/dela-gothic-one/files/*-normal.woff"))
out = {}
for f in sorted(files, key=lambda p: "latin-400" not in p):  # Latin first
    need = [c for c in WANT if c not in out]
    if not need:
        break
    font = TTFont(f)
    cmap, glyphs, upm = font.getBestCmap(), font.getGlyphSet(), font["head"].unitsPerEm
    for c in need:
        if ord(c) in cmap:
            name, pen = cmap[ord(c)], SVGPathPen(glyphs, ntos=lambda v: f"{v:.3f}".rstrip("0").rstrip("."))
            s = 1 / upm
            glyphs[name].draw(TransformPen(pen, (s, 0, 0, -s, 0, 0)))  # y down, 1 em tall
            out[c] = {"d": pen.getCommands(), "w": round(glyphs[name].width * s, 3)}
json.dump(out, open(os.path.join(ROOT, "src/scripts/world/glyphs.json"), "w", encoding="utf8"), ensure_ascii=False)
print(len(out), "glyphs,", len([c for c in WANT if c not in out]), "missing")
