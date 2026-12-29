"""Hoja de pruebas: todos los conceptos en las mismas condiciones.

Uso: uv run hoja.py pruebas.html conceptoA conceptoB --nombre "Marca" [--competencia carpeta]
Cada concepto es una carpeta con completo.svg y simbolo.svg.
"""
# /// script
# dependencies = []
# ///
import argparse
import base64
import html
import mimetypes
from pathlib import Path

from svg_comun import data_uri, one_colour, read_svg

CSS = """
body{font:15px/1.4 system-ui;margin:32px;background:#fff;color:#222}h2{margin:48px 0 12px}h3{font-size:13px;font-weight:500;color:#666;margin:0 0 8px}
.fila{display:grid;grid-template-columns:repeat(auto-fit,minmax(330px,1fr));gap:20px}
.caja{height:230px;border:1px solid #ddd;border-radius:8px;display:flex;align-items:center;justify-content:center;gap:22px;overflow:hidden}
.osc{background:#14161a}.med{background:#d9552b}img{display:block}.ancho{max-width:68%;max-height:46%}
.red{border-radius:50%;background:#f1f1ee;display:grid;place-items:center;flex:none}.red img{width:58%;height:58%;object-fit:contain}
.tab{display:flex;align-items:center;gap:8px;background:#e6e8eb;border-radius:10px 10px 0 0;padding:9px 60px 9px 12px;font-size:12px}
.movil{width:300px;border:1px solid #ccc;border-radius:14px;overflow:hidden}.movil header{display:flex;justify-content:space-between;align-items:center;height:56px;padding:0 16px;border-bottom:1px solid #eee}.movil div{height:100px;background:#f5f5f3}
.etq{width:120px;height:62px;background:#efe9dc;display:grid;place-items:center;box-shadow:0 1px 4px #0004}
.riv{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:12px}.riv div{height:110px;border:1px solid #eee;display:grid;place-items:center}.riv img{max-width:70px;max-height:70px;filter:grayscale(1)}
"""
SHIRT = "M70 20 L105 8 Q130 30 155 8 L190 20 L236 62 L206 92 L190 78 L190 214 L70 214 L70 78 L54 92 L24 62 Z"


def image(uri: str, style: str = "", css: str = "") -> str:
    return f'<img src="{uri}" alt="" class="{css}" style="{style}">'


def box(title: str, content: str, css: str = "") -> str:
    return f'<div><h3>{title}</h3><div class="caja {css}">{content}</div></div>'


def shirt(symbol: str) -> str:
    return (f'<svg viewBox="0 0 260 222" height="215"><path d="{SHIRT}" fill="#23262b"/>'
            f'<image href="{symbol}" x="145" y="68" width="30" height="30"/></svg>')


def concept(folder: Path, name: str) -> str:
    full, symbol = read_svg(folder / "completo.svg"), read_svg(folder / "simbolo.svg")
    f, s = data_uri(full), data_uri(symbol)
    f_white, s_white = data_uri(one_colour(full, "#ffffff")), data_uri(one_colour(symbol, "#ffffff"))
    f_black, s_black = data_uri(one_colour(full, "#000000")), data_uri(one_colour(symbol, "#000000"))
    circles = "".join(f'<span class="red" style="width:{n}px;height:{n}px">{image(s)}</span>' for n in (128, 64, 40, 24))
    small = "".join(image(s, f"width:{n}px;height:{n}px;object-fit:contain") for n in (64, 32, 24, 16))
    tab = f'<div class="tab">{image(s, "width:16px;height:16px;object-fit:contain")}{html.escape(name)}</div>'
    phone = f'<div class="movil"><header>{image(f, "height:22px;max-width:190px")}<span>☰</span></header><div></div></div>'
    boxes = [
        box("Completo", image(f, css="ancho")), box("Símbolo", image(s, "height:60%;max-width:80%")),
        box("Sobre oscuro, en su color", image(f, css="ancho"), "osc"), box("Sobre oscuro, en blanco", image(f_white, css="ancho"), "osc"),
        box("Foto de perfil: 128, 64, 40 y 24 px", circles), box("Nombre completo en el perfil: ¿se lee?", "".join(
            f'<span class="red" style="width:{n}px;height:{n}px">{image(f, "width:78%")}</span>' for n in (128, 64, 40))),
        box("Tamaño real: 64, 32, 24 y 16 px", small), box("Pestaña del navegador", tab),
        box("Web en el móvil", phone), box("Camiseta", shirt(s_white)),
        box("Etiqueta pequeña", f'<div class="etq">{image(f_black, "width:72%;max-height:60%")}</div><div class="etq">{image(s_black, "width:40px;height:40px;object-fit:contain")}</div>'),
        box("Blanco sobre color", image(s_white, "height:45%") + image(f_white, "max-width:50%;max-height:40%"), "med"),
        box("Borroso: ¿queda una silueta propia?", image(s, "height:55%;filter:blur(7px)")),
    ]
    return f'<h2>{html.escape(folder.name)}</h2><div class="fila">{"".join(boxes)}</div>'


def rivals(folder: Path, ours: list[Path]) -> str:
    """Los del sector, en gris y al mismo tamaño, con los nuestros mezclados y sin señalar."""
    files = [p for p in sorted(folder.iterdir()) if (mimetypes.guess_type(p.name)[0] or "").startswith("image/")]
    uris = [f"data:{mimetypes.guess_type(p.name)[0]};base64,{base64.b64encode(p.read_bytes()).decode('ascii')}" for p in files]
    step = max(1, len(uris) // (len(ours) + 1))
    for i, own in enumerate(ours, 1):
        uris.insert(i * step + i - 1, data_uri(read_svg(own / "simbolo.svg")))
    cells = "".join(f"<div>{image(u)}</div>" for u in uris)
    return f'<h2>Entre los del sector: ¿lo encuentras?</h2><div class="riv">{cells}</div>'


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("salida", type=Path)
    parser.add_argument("conceptos", type=Path, nargs="+")
    parser.add_argument("--nombre", default="Marca")
    parser.add_argument("--competencia", type=Path)
    a = parser.parse_args()
    body = "".join(concept(c, a.nombre) for c in a.conceptos)
    if a.competencia:
        body += rivals(a.competencia, a.conceptos)
    a.salida.write_text(f'<!doctype html><html lang="es"><meta charset="utf-8"><title>Pruebas: {html.escape(a.nombre)}</title>'
                        f"<style>{CSS}</style><h1>{html.escape(a.nombre)}</h1>{body}</html>", encoding="utf-8")
    print(f"listo: {a.salida}")


if __name__ == "__main__":
    main()
