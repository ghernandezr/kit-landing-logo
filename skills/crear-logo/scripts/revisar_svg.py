"""Revisa que un logo esté dibujado limpio. Uso: uv run revisar_svg.py archivo.svg [...]"""
# /// script
# dependencies = ["svgelements"]
# ///
import math
import re
import sys
from pathlib import Path

from svgelements import SVG, Line, Path as SvgPath, Shape

FORBIDDEN = {
    "<text": "texto sin pasar a trazos: cambiará según el ordenador", "<image": "imagen dentro: no es un vector",
    "Gradient": "degradado: falla en un color", "<filter": "filtro: no se imprime ni se borda bien",
    "<style": "colores en <style>: ponlos en fill/stroke", "style=": "colores en style=: ponlos en fill/stroke",
    "<script": "código dentro del SVG",
}
MANY_POINTS = 60  # por forma; una letra normal ronda 10-40
WHITE = re.compile(r"""fill=["'](#fff(?:fff)?|white)["']""", re.I)


def redundant(path: SvgPath) -> int:
    """Puntos que sobran: dos rectas seguidas en la misma dirección, o tramos de longitud cero."""
    count, previous = 0, None
    for segment in path:
        if not isinstance(segment, Line) or segment.start is None:
            previous = None
            continue
        dx, dy = segment.end.x - segment.start.x, segment.end.y - segment.start.y
        length = math.hypot(dx, dy)
        if length < 1e-6:
            count += 1
            continue
        direction = (dx / length, dy / length)
        if previous and math.dist(direction, previous) < 0.005:
            count += 1
        previous = direction
    return count


def review(file: Path) -> list[str]:
    text = file.read_text(encoding="utf-8")
    problems = [reason for mark, reason in FORBIDDEN.items() if mark in text]
    if "viewBox" not in text:
        problems.append("falta viewBox: no escalará")
    if WHITE.search(text):
        problems.append("hay formas blancas: si tapan otra, haz un hueco de verdad")
    paths = [SvgPath(e) for e in SVG.parse(str(file)).elements() if isinstance(e, Shape)]
    points = sum(len(p) for p in paths)
    extra = sum(redundant(p) for p in paths)
    if paths and max(len(p) for p in paths) > MANY_POINTS:
        problems.append(f"una forma tiene {max(len(p) for p in paths)} tramos: mira si se puede simplificar")
    if extra:
        problems.append(f"{extra} puntos sobran en líneas rectas")
    print(f"{file}: {len(paths)} formas, {points} tramos")
    return problems


def main() -> None:
    if len(sys.argv) < 2:
        raise SystemExit(__doc__)
    found = False
    for name in sys.argv[1:]:
        for problem in review(Path(name)):
            found = True
            print(f"  - {problem}")
    print("Hay cosas que mirar." if found else "Limpio.")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main()
