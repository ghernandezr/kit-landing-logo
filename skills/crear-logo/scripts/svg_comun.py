"""Lo que comparten la hoja y la exportación: leer un SVG y pasarlo a un solo color."""
import base64
import re
from pathlib import Path

PAINT = re.compile(r"""\b(fill|stroke)=(["'])(?!none\2)[^"']*\2""")
ROOT_TAG = re.compile(r"<svg\b[^>]*>")


def read_svg(path: Path) -> str:
    text = path.read_text(encoding="utf-8")
    if not ROOT_TAG.search(text) or "viewBox" not in text:
        raise SystemExit(f"{path}: no es un SVG con viewBox")
    return text


def one_colour(svg: str, colour: str) -> str:
    """Todo del mismo color. Lo que no declara `fill` hereda el de la raíz."""
    painted = PAINT.sub(rf'\1="{colour}"', svg)
    root = ROOT_TAG.search(painted)[0]
    if re.search(r"\sfill=", root):
        return painted
    return painted.replace(root, root.replace("<svg", f'<svg fill="{colour}"', 1), 1)


def data_uri(svg: str) -> str:
    return "data:image/svg+xml;base64," + base64.b64encode(svg.encode("utf-8")).decode("ascii")
