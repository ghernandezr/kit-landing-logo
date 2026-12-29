---
name: crear-logo
description: Crea un logo desde cero para cualquier negocio, marca, canal o proyecto, o mejora uno que ya existe. Encargo, ideas distintas, dibujo en SVG limpio, prueba en los tamaños y lugares donde va a vivir, comparación con la competencia y entrega de archivos listos (SVG, PNG, icono web, negro y blanco). Úsala cuando el usuario pida un logo, un símbolo, un monograma, un icono de marca o de perfil, o quiera revisar, simplificar o vectorizar un logo.
---

# Crear un logo

Método sacado de «The ONLY Logo Design Guide You Need for 2027» (Satori Graphics), con pruebas propias.
Habla en español. Un logo se juzga donde va a vivir, no en una hoja blanca grande.

## 1. El encargo

Pregunta de una vez solo lo que no se pueda deducir: nombre exacto, qué hace, para quién, **dónde se va a ver** y qué
marcas del sector conoce o no quiere parecerse. Carpeta nueva fuera de otros proyectos; copia y rellena
`plantilla/ENCARGO.md`.

- Las palabras vagas («moderno», «premium») se cambian por algo que se pueda comprobar: «se lee a 32 px»,
  «se borda en un color», «se ve firme sin parecer agresivo».
- La voz: cinco palabras que la marca nunca diría y cinco que repetiría. Una marca tranquila no lleva ángulos agresivos.
- Mira de 8 a 20 logos del sector y apunta qué repiten: escudos, hojas, misma letra. Ahí está lo que hay que evitar o
  aceptar a propósito. Se miran para diferenciarse, nunca para copiarlos.

## 2. Ideas

Saca ideas de tres sitios: **qué** hace, **cómo** lo hace y **qué gana** el cliente. Lo primero que se le ocurre a todo
el mundo (café = grano, idea = bombilla) solo vale con un giro propio.

Presenta 3 direcciones distintas de verdad, por ejemplo una solo con letra, un monograma y un símbolo. No es
obligatorio que haya símbolo. Cada una se explica **en una frase**; si no cabe, sobra algo.

## 3. Dibujar

Cada concepto es una carpeta con `completo.svg` (nombre) y `simbolo.svg` (compacto, cuadrado).

- Primero en **negro**. El color llega cuando la forma ya funciona.
- Geometría con medidas en una cuadrícula, no curvas a ojo. Pocos puntos; cada curva hace un solo trabajo.
- Huecos de verdad (`fill-rule="evenodd"`), nunca una forma blanca encima: se rompe sobre otros fondos.
- Color plano en atributos `fill`/`stroke`. Sin degradados, filtros, `<style>`, imágenes ni `<text>`.
- Letras a trazos, con una fuente de licencia abierta (Google Fonts, OFL). Apunta fuente y licencia. Cambia algo que la
  haga propia: un corte, una unión, una proporción.
  `uv run scripts/texto_a_trazo.py Fuente.ttf "Nombre" completo.svg --peso 650 --espacio -10`

**Límite honesto:** en código salen bien geometría, letras y monogramas. Una mascota o un dibujo complejo pide una
ilustración: genérala (di antes el precio) o encárgala, traza la elegida y simplifícala.
`uv run scripts/trazar.py elegida.png simbolo.svg`

## 4. Probar

```
uv run scripts/revisar_svg.py carpeta-concepto/*.svg
uv run scripts/hoja.py pruebas.html conceptoA conceptoB --nombre "Marca" [--competencia carpeta]
```

La hoja pone todos los conceptos en las mismas condiciones: claro, oscuro, perfil redondo, pestaña del navegador, web
de móvil, camiseta, etiqueta, un color, borroso y mezclado con la competencia. Captúrala y **mírala**:

1. A 16 y 32 px, ¿se reconoce el símbolo? ¿Se cierran los huecos?
2. En blanco y en un solo color, ¿sigue siendo el mismo?
3. Borroso, ¿queda una silueta propia?
4. Entre los del sector, ¿destaca o se podría cambiar por otro sin que nadie lo note?
5. ¿Está centrado a la vista, no solo por medida? ¿Parece otra cosa, o algo ofensivo, girado o de lejos?
6. ¿Cumple el encargo, punto por punto?

Arregla o descarta **antes** de enseñar nada. Enseña la hoja al usuario y di qué recomiendas y qué queda flojo.

**Prueba con personas (la hace el usuario):** enseñar el logo 5 segundos, esconderlo y pedir que lo encuentren entre
varios; y preguntar, sin explicar nada, qué sensación da. No la sustituyas ni inventes su resultado.

## 5. Terminar

Color: uno o dos, con motivo. Repite la hoja con el color puesto. Si no se ve sobre fondo oscuro, usa la versión blanca.

`uv run scripts/exportar.py conceptoElegido entrega --nombre marca`

Deja SVG y PNG en color, negro y blanco, `favicon.ico`, `perfil.png` y `LEEME.txt`, que dice qué archivo va en cada
sitio. Para imprenta se entrega el SVG y se pide una muestra física: el tono exacto lo fija la imprenta.

Movimiento, solo si lo piden: que siga la dirección que ya tiene la forma y el carácter de la marca. Sin rebotes en una
marca seria.

## Antes de usarlo en serio

Busca en internet el nombre y marcas parecidas, y cuenta lo que salga. **Eso no prueba que esté libre**: dilo, y para un
negocio real recomienda una búsqueda de marcas o un abogado. No lo registres ni lo publiques sin que lo pidan.

Nunca imites el logo de otra marca, tampoco «inspirado en» si se confunden.
Para la web de la marca: `/landing-pages`.
