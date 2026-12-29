# Kit de logo y landing page para Claude Code

Dos skills gratis, en español:

- **crear-logo**: encargo, tres ideas, dibujo en SVG, prueba en los tamaños reales y archivos finales.
- **landing-pages**: de la idea a la página terminada, con plantilla, 24 piezas (19 con demo), prompts y revisión.

[Ver la página](https://ghernandezr.github.io/kit-landing-logo/) ·
[Ver las tres demos](https://ghernandezr.github.io/kit-landing-logo/#demos) ·
[Ver la galería de piezas](https://ghernandezr.github.io/kit-landing-logo/skills/landing-pages/piezas/galeria.html)

## Instalar

Dentro de Claude Code:

```
/plugin marketplace add ghernandezr/kit-landing-logo
/plugin install kit-landing-logo@kit-landing-logo
```

O a mano: copia las carpetas de `skills/` a `~/.claude/skills/`.

Después, pídelo con tus palabras: «hazme un logo para mi panadería» o «hazme una landing para mis clases de guitarra».

`crear-logo` usa [uv](https://docs.astral.sh/uv/) para sus herramientas de Python. Para capturar las páginas y mirarlas,
Claude necesita un navegador que pueda manejar, por ejemplo con Playwright.

## Lo que no hace

- No genera fotos ni ilustraciones: da los prompts, y tú eliges la herramienta.
- No garantiza que un nombre o un logo estén libres. Para un negocio serio, haz una búsqueda de marcas.
- Las demos (La Ronda, Veril y Candil) son negocios inventados.

## Créditos

- Las piezas de `skills/landing-pages/piezas/` vienen de [MengTo/Skills](https://github.com/MengTo/Skills) (MIT,
  © Meng To), con cambios pequeños: `SKILL.md` pasó a llamarse `pieza.md` y algunos demos se recortaron o empaquetaron, y se cerró el acceso a archivos en la vista previa de `html-demo`. Cada demo lleva además un botón para volver a la galería.
  Su licencia está en `LICENSE-MengTo.txt`. three.js es MIT.
- El método parte de tres videos: [DesignCode](https://www.youtube.com/watch?v=towDbPfhJ64),
  [Satori Graphics](https://www.youtube.com/watch?v=Ad0hBv_VMO0) y [uxpeak](https://www.youtube.com/watch?v=2TlIg3VokY8).
  Ninguno participa en este kit ni lo respalda.
- Fuentes Anybody, Saira, Truculenta e Instrument Sans: licencia OFL, incluida junto a cada una.

Lo demás, licencia MIT.
