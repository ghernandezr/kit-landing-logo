"""Convierte un texto en trazos SVG con su ajuste entre letras (kerning).

Uso: uv run texto_a_trazo.py Fuente.ttf "Nombre" salida.svg [--peso 600] [--espacio -10] [--color #000000]
"""
# /// script
# dependencies = ["fonttools[woff]", "uharfbuzz", "skia-pathops"]
# ///
import argparse
import io
from pathlib import Path

import uharfbuzz as hb
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.ttLib.removeOverlaps import removeOverlaps
from fontTools.varLib import instancer


def static_font(file: str, weight: float | None) -> TTFont:
    """La fuente en un peso fijo y sin contornos encimados."""
    font = TTFont(file)
    if "fvar" in font:
        axes = {a.axisTag: a.defaultValue for a in font["fvar"].axes}
        if weight is not None and "wght" in axes:
            axes["wght"] = weight
        font = instancer.instantiateVariableFont(font, axes)
        removeOverlaps(font, ignoreErrors=True)
    elif weight is not None:
        print("aviso: esta fuente no es variable, --peso no hace nada")
    font.flavor = None
    return font


def shape(font: TTFont, text: str) -> list[tuple[str, int, int, int]]:
    """Glifo, avance y desplazamiento de cada letra."""
    raw = io.BytesIO()
    font.save(raw)
    buffer = hb.Buffer()
    buffer.add_str(text)
    buffer.guess_segment_properties()
    hb.shape(hb.Font(hb.Face(raw.getvalue())), buffer)
    order = font.getGlyphOrder()
    glyphs = [(order[i.codepoint], p.x_advance, p.x_offset, p.y_offset)
              for i, p in zip(buffer.glyph_infos, buffer.glyph_positions)]
    if any(name == ".notdef" for name, *_ in glyphs):
        raise SystemExit("a la fuente le falta alguna letra de ese texto")
    return glyphs


def outline(font: TTFont, text: str, tracking: float, colour: str) -> str:
    glyph_set, x, paths = font.getGlyphSet(), 0.0, []
    bounds = BoundsPen(glyph_set)
    for name, advance, dx, dy in shape(font, text):
        move = (1, 0, 0, -1, x + dx, -dy)
        pen = SVGPathPen(glyph_set, ntos=lambda v: f"{v:.1f}".rstrip("0").rstrip("."))
        glyph_set[name].draw(TransformPen(pen, move))
        glyph_set[name].draw(TransformPen(bounds, move))
        if pen.getCommands():
            paths.append(f'<path d="{pen.getCommands()}"/>')
        x += advance + tracking * font["head"].unitsPerEm / 1000
    if bounds.bounds is None:
        raise SystemExit("ese texto no dibuja nada")
    x0, y0, x1, y1 = bounds.bounds
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x0:.0f} {y0:.0f} {x1 - x0:.0f} {y1 - y0:.0f}" '
            f'fill="{colour}">\n' + "\n".join(paths) + "\n</svg>\n")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    for name in ("fuente", "texto", "salida"):
        parser.add_argument(name)
    parser.add_argument("--peso", type=float)
    parser.add_argument("--espacio", type=float, default=0, help="milésimas de em entre letras")
    parser.add_argument("--color", default="#000000")
    a = parser.parse_args()
    Path(a.salida).write_text(outline(static_font(a.fuente, a.peso), a.texto, a.espacio, a.color), encoding="utf-8")
    print(f"listo: {a.salida}")


if __name__ == "__main__":
    main()
