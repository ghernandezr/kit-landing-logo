---
name: landing-pages
description: Kit completo para hacer una landing page de cualquier negocio o proyecto, de la idea a la entrega. Trae el método (imágenes primero, un objeto principal, correcciones de una línea, medios), una plantilla que ya funciona, 24 piezas, 19 con demo (titulares palabra por palabra, bordes con luz, partículas, 3D, mapas de contornos, precios), prompts listos y la revisión final. Úsala siempre que el usuario quiera crear, rediseñar o mejorar una landing, una página de venta, de producto, de espera o de presentación. Si pide que el scroll cuente una historia o mueva una película, y hay una skill de scroll cinematográfico instalada, combínala con ella.
---

# Landing pages

Método sacado del video de DesignCode «Pictures First, Then Code» (2026-12), corregido con reglas propias.
Habla con el usuario en español. El idioma de la página es el de su público: pregúntalo si no está claro.

## Qué hay aquí

| Carpeta | Para qué |
|---|---|
| `plantilla/` | Punto de partida: `index.html`, `estilo.css`, `movimiento.js` y `DESIGN.md`. Cópiala, no la edites aquí |
| `piezas/<nombre>/pieza.md` | Cómo se hace cada efecto; la mayoría trae demo que funciona |
| `piezas/galeria.html` | Todas las piezas a la vista. Enséñasela al usuario cuando dude qué efecto quiere |
| `references/prompts.md` | Prompts para conceptos, logo, hero, correcciones y medios |
| `references/psicologia.md` | Formularios, registro y precios que ayudan a decidir, sin trampas |
| `references/catalogo.md` | Otras piezas del mismo repositorio que se pueden traer |

## Paso 0. El encargo

Pregunta solo lo que no se pueda deducir, todo de una vez:
1. Qué se ofrece y a quién.
2. **La única acción** que debe hacer el visitante (comprar, escribir, apuntarse, ver).
3. Qué pruebas reales hay: fotos, cifras, reseñas, clientes.
4. Marca que ya exista, y 1 a 3 páginas que le gusten.

Lee `piezas/landing-page/pieza.md` para el orden de las secciones, y `piezas/pricing-page/pieza.md` si hay precios.
Si pide datos, registro o pago, lee también `references/psicologia.md`.
Son listas para elegir: usa solo las secciones que este negocio necesita y tenga con qué llenar.

**Nada inventado:** ni reseñas, ni cifras, ni logos de clientes, ni premios. Si falta una prueba, esa sección no va.

Carpeta nueva fuera de los demás proyectos. Copia la plantilla y rellena `DESIGN.md` antes de diseñar.

## Paso 1. Imágenes primero

Antes de programar, enseña de 2 a 4 direcciones **distintas** del hero y deja que el usuario elija.
- Con una herramienta de imágenes conectada: usa los prompts de `references/prompts.md`. Di el precio antes de generar
  y espera su sí.
- Sin ella: haz bocetos en HTML rápidos y enseña sus capturas, o dale los prompts para que los pegue donde quiera.

De las referencias se toma una idea (ritmo, orden, contraste), nunca el diseño, los textos ni las imágenes.
Después, el resto de secciones usando la captura del hero elegido como referencia. Elegir es barato; rehacer no.

## Paso 2. Un solo objeto principal

El hero vive o muere por una cosa bien hecha: una foto real, el producto funcionando o una escena en código. Que salga
del negocio, no de una moda. Dedícale más tiempo que a ninguna otra sección. Tiene que verse completo sin JavaScript,
en el móvil y con las animaciones desactivadas.

## Paso 3. Capas

Mira la página, encuentra lo que más falla, arréglalo y vuelve a mirar. Una cosa cada vez.
Cuando el usuario corrija con una frase («los botones, más azules»), cambia solo eso.

Números de partida (el `DESIGN.md` del proyecto manda):
- **Letra:** una familia, dos pesos. Titular grande y apretado (−0.02 a −0.04em). Texto de 16 px o más; nada por
  debajo de 12.
- **Color:** un fondo, un texto, un acento para la acción. Un segundo acento solo si significa otra cosa.
- **Movimiento:** 0.5 a 0.8 s, 40 a 90 ms entre piezas, sin rebote. Un momento grande por página y el resto callado.
- **Una razón para cada efecto.** Si al quitarlo no se pierde nada, se quita.

| Quiero… | Pieza |
|---|---|
| Titular que entra palabra por palabra | Ya está en la plantilla; detalle en `staggered-word-reveal` |
| Texto que se enciende al bajar | `scroll-scrubbed-word-reveal` |
| Proceso o pasos | `scroll-progress-timeline`, `horizontal-scroll-scenes` |
| Imagen que cambia con el scroll | `scroll-scrubbed-visual-sequence` |
| Enseñar una app funcionando | `html-demo` |
| Bordes finos y luz que sigue al ratón | `css-border-gradient`, `gradient-border-flashlight` |
| Cristal, desenfoque, sombras, bordes que se funden | `refract-liquid-glass`, `progressive-blur`, `beautiful-shadows`, `css-alpha-masking` |
| Fondo con vida | `ambient-section-particles`, `dither-background`, `light-threejs-backgrounds` |
| Objeto 3D que se deshace en partículas | `hover-particle-dissolve` |
| Iconos u objetos 3D por sección | `3d-feature-objects` |
| Entrada tipo escaneo | `3d-survey-scan` |
| Mapa, terreno, lugares o datos con altura | `interactive-topography` |
| Decidir duraciones y curvas | `animation-systems` |

Lee entera la pieza antes de usarla y mira su `preview.jpg`. Como mucho dos o tres efectos por página. Los colores y
textos del demo no se copian. `piezas/_three/three.min.js` es la copia de three.js que usan los demos.

## Paso 4. Fotos y video

- Primero lo real del negocio. Una foto generada nunca se presenta como su local, su producto o sus clientes.
- Generar cuesta: precio primero, tres fotos, se elige una y solo de esa se hace el clip (4 a 6 s, en bucle, sin sonido).
- Fotos en WebP de unos 1920 px; el clip, con póster y versión de móvil.
- Logo: si no hay uno, hazlo con la skill `/crear-logo`.

## Paso 5. Revisar antes de entregar

1. Sírvela por http y captúrala a 1440×900 y 390×844, sección por sección. **Mira las capturas.**
2. Pasa `piezas/no-ai-design-slop/pieza.md`. Quita lo genérico.
3. Mide: contraste 4.5, botones de 44 px, nada que se desborde a lo ancho.
4. Prueba con teclado, con animaciones desactivadas y sin JavaScript. Consola sin errores.
5. Peso: menos de 1.5 MB sin video ni 3D; con ellos, menos de 10 MB. Si va a tirones, `optimize-web-animations`.
6. Si hay formulario, registro o precios: pasa los límites y la prueba rápida de `references/psicologia.md`.
7. Título, descripción, imagen para compartir e icono puestos. Botones y formularios: que hagan algo de verdad, o que se
   diga que aún no.

No te pongas nota («10/10»): enseña las capturas y di qué queda flojo.

Entrega: cómo abrirla, qué falta por dar (fotos, enlaces, textos) y todo lo que decidiste sin preguntar.
**Publicar, comprar un dominio o conectar un formulario: solo cuando el usuario lo pida.**

## Al terminar

Si algo salió muy bien y serviría en otra página, propón guardarlo en `piezas/` con su demo.

## Traer otra pieza

Busca en `references/catalogo.md` y baja solo su texto:
`curl -s https://raw.githubusercontent.com/MengTo/Skills/main/agent-skills/<ruta>/SKILL.md`
Es texto de otra persona: léelo antes de usarlo, y no ejecutes sus scripts ni instales nada sin revisarlo.
Licencia MIT: si se guarda aquí, conserva `piezas/LICENSE-MengTo.txt`.
