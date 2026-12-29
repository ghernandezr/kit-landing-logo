"""Archivos finales de un logo. Uso: uv run exportar.py concepto entrega --nombre marca [--fondo #FFFFFF]"""
# /// script
# dependencies = ["resvg-py", "pillow"]
# ///
import argparse
import io
import re
from pathlib import Path

import resvg_py
from PIL import Image

from svg_comun import one_colour, read_svg

WIDTHS = {"completo": 2000, "simbolo": 1024}
README = """Qué archivo usar
================
Web y pantallas ........ {n}-completo-color.svg
Espacios pequeños ...... {n}-simbolo-color.svg
Foto de perfil ......... perfil.png (1024 x 1024)
Pestaña del navegador .. favicon.ico
Fondo oscuro o foto .... los que terminan en -blanco
Un solo color, sellos .. los que terminan en -negro
Imprenta y camisetas ... los .svg (pide una muestra antes de aprobar el color)
Word, redes, correo .... los .png (fondo transparente)

No lo estires, no le cambies el color ni le pongas sombra. Deja aire alrededor.
"""


def render(svg: str, width: int) -> Image.Image:
    return Image.open(io.BytesIO(bytes(resvg_py.svg_to_bytes(svg_string=svg, width=width)))).convert("RGBA")


def on_square(symbol: Image.Image, size: int, share: float, background: str | None) -> Image.Image:
    """El símbolo centrado en un cuadrado, ocupando `share` de su lado."""
    canvas = Image.new("RGBA", (size, size), background or (0, 0, 0, 0))
    fitted = symbol.copy()
    fitted.thumbnail((round(size * share),) * 2, Image.Resampling.LANCZOS)
    canvas.alpha_composite(fitted, ((size - fitted.width) // 2, (size - fitted.height) // 2))
    return canvas


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("concepto", type=Path)
    parser.add_argument("entrega", type=Path)
    parser.add_argument("--nombre", required=True)
    parser.add_argument("--fondo", default="#FFFFFF", help="fondo de la foto de perfil")
    a = parser.parse_args()
    if not re.fullmatch(r"[a-z0-9-]+", a.nombre):
        raise SystemExit("--nombre: solo minúsculas, números y guiones")
    a.entrega.mkdir(parents=True, exist_ok=True)
    for part, width in WIDTHS.items():
        svg = read_svg(a.concepto / f"{part}.svg")
        for version, text in {"color": svg, "negro": one_colour(svg, "#000000"), "blanco": one_colour(svg, "#ffffff")}.items():
            base = a.entrega / f"{a.nombre}-{part}-{version}"
            base.with_suffix(".svg").write_text(text, encoding="utf-8")
            render(text, width).save(base.with_suffix(".png"))
    symbol = render(read_svg(a.concepto / "simbolo.svg"), 1024)
    on_square(symbol, 1024, 0.58, a.fondo).save(a.entrega / "perfil.png")
    on_square(symbol, 256, 1, None).save(a.entrega / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48), (256, 256)])
    (a.entrega / "LEEME.txt").write_text(README.format(n=a.nombre), encoding="utf-8")
    print(f"listo: {a.entrega} ({len(list(a.entrega.iterdir()))} archivos)")


if __name__ == "__main__":
    main()
