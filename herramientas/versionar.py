"""Pone ?v=<huella> a cada CSS y JS local para que el navegador nunca mezcle versiones.

Ejecutar antes de publicar: python herramientas/versionar.py
"""
import hashlib
import re
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
PAGINAS = [RAIZ / 'index.html', *sorted((RAIZ / 'demos').glob('*/index.html'))]
ENLACE = re.compile(r'((?:src|href)=")(?!https?:|//|data:)([^"?#]+\.(?:css|js))(?:\?v=\w+)?(")')


def huella(archivo: Path) -> str:
    # Sin retornos de carro: Git los cambia en Windows y la huella no debe depender de eso.
    return hashlib.sha256(archivo.read_bytes().replace(b'\r\n', b'\n')).hexdigest()[:8]


def versionar(pagina: Path) -> int:
    html, total = ENLACE.subn(
        lambda m: f'{m[1]}{m[2]}?v={huella(pagina.parent / m[2])}{m[3]}',
        pagina.read_text(encoding='utf8'),
    )
    pagina.write_text(html, encoding='utf8', newline='')
    return total


if __name__ == '__main__':
    for pagina in PAGINAS:
        print(pagina.relative_to(RAIZ), versionar(pagina))
