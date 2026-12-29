"""Pasa una imagen (PNG o JPG) de un logo oscuro sobre fondo claro a SVG negro. Uso: uv run trazar.py entrada.png salida.svg

Es un punto de partida: después hay que simplificarlo y pasarle revisar_svg.py.
"""
# /// script
# dependencies = ["vtracer>=1.1,<2", "pillow"]
# ///
import io
import re
import sys
from pathlib import Path

import vtracer
from PIL import Image


def flat_png(file: str) -> tuple[bytes, int, int]:
    """La imagen sobre blanco: lo transparente se trazaría como negro."""
    picture = Image.open(file).convert("RGBA")
    base = Image.new("RGBA", picture.size, "white")
    base.alpha_composite(picture)
    raw = io.BytesIO()
    base.convert("RGB").save(raw, "PNG")
    return raw.getvalue(), *picture.size


def main() -> None:
    if len(sys.argv) != 3:
        raise SystemExit(__doc__)
    raw, width, height = flat_png(sys.argv[1])
    config = vtracer.Config.bw()
    config.filter_speckle, config.simplify = 8, 1.0
    svg = vtracer.convert_bytes(raw, config, "png")
    if "viewBox" not in svg:
        svg = re.sub(r"<svg\b", f'<svg viewBox="0 0 {width} {height}"', svg, count=1)
    Path(sys.argv[2]).write_text(svg, encoding="utf-8")
    print(f"listo: {sys.argv[2]}")


if __name__ == "__main__":
    main()
