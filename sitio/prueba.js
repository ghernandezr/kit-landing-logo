// La mesa de pruebas del logo, los videos, la cinta de piezas y los botones de copiar.
const FORMAS = {
  circulo: '<circle cx="50" cy="50" r="48"/>',
  arco: '<path d="M4 98V48a46 46 0 0 1 92 0V98Z"/>',
  rombo: '<path d="M50 0 100 50 50 100 0 50Z"/>',
  hoja: '<path d="M4 4H62A34 34 0 0 1 96 38V96H38A34 34 0 0 1 4 62Z"/>',
};
const nombre = document.getElementById('nombre'), prueba = document.getElementById('prueba');
const sinMovimiento = Animar.quieto;

/** La letra se recorta de la forma con una máscara, para que valga sobre cualquier fondo. */
function simbolo(forma, letra, id) {
  const hueco = document.createElement('div');
  hueco.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true"><mask id="m${id}"><rect width="100" height="100" fill="#fff"/><text x="50" y="${forma === 'arco' ? 60 : 53}" text-anchor="middle" dominant-baseline="middle" font-family="Mona, sans-serif" font-weight="800" font-size="56" fill="#000"></text></mask><g fill="currentColor" mask="url(#m${id})">${FORMAS[forma]}</g></svg>`;
  hueco.querySelector('text').textContent = letra;
  return hueco.firstElementChild;
}
function pintarMarca() {
  const marca = nombre.value.trim() || 'Tu marca', datos = new FormData(prueba);
  const letra = [...marca][0].toLocaleUpperCase('es');
  document.querySelectorAll('.simbolo').forEach((sitio, i) => sitio.replaceChildren(simbolo(datos.get('forma'), letra, i)));
  document.querySelectorAll('.nombre').forEach(sitio => { sitio.textContent = marca; });
  const usos = document.querySelector('.usos');
  usos.style.setProperty('--marca', datos.get('color'));
  usos.style.setProperty('--largo', Math.max(1, [...marca].length / 10)); // un nombre largo encoge para caber
}

/** Cada video se carga al acercarse y solo corre mientras se ve. */
function cuidarVideos() {
  if (sinMovimiento) return;
  const vigia = new IntersectionObserver(entradas => {
    for (const { target, isIntersecting } of entradas) {
      if (!isIntersecting) { target.pause(); continue; }
      if (!target.src) target.src = target.dataset.src;
      target.play().catch(() => {}); // si el navegador no deja, se queda la primera imagen
    }
  }, { rootMargin: '30% 0px' });
  document.querySelectorAll('video[data-src]').forEach(video => vigia.observe(video));
}
/** El primer video tiene versión vertical para el móvil y otra para pantallas anchas. */
function elegirVersion() {
  const video = document.getElementById('final');
  const version = matchMedia('(max-width: 860px)').matches ? 'movil' : matchMedia('(min-aspect-ratio: 18/10)').matches ? 'ancho' : '';
  if (!version) return;
  video.poster = `sitio/demo-veril-${version}.jpg`; video.dataset.src = `sitio/demo-veril-${version}.mp4`;
}

/** En pantallas muy anchas las piezas se repiten para que la cinta no se acabe antes del borde. */
function alargarCintas() {
  for (const cinta of document.querySelectorAll('.cintas ul')) {
    const piezas = [...cinta.children], vueltas = Math.ceil(innerWidth * 1.5 / cinta.scrollWidth);
    for (let i = 1; i < vueltas; i++) {
      cinta.append(...piezas.map(pieza => {
        const copia = pieza.cloneNode(true);
        copia.setAttribute('aria-hidden', 'true'); copia.querySelector('a').tabIndex = -1;
        return copia;
      }));
    }
  }
}
/** Las dos cintas de piezas se cruzan al ritmo de la página. */
function moverCintas() {
  const cintas = document.querySelector('.cintas');
  if (sinMovimiento) return;
  let pendiente = false;
  const mover = () => {
    pendiente = false;
    const { top, height } = cintas.getBoundingClientRect();
    if (top < innerHeight && top + height > 0) cintas.style.setProperty('--v', ((innerHeight - top) / (innerHeight + height)).toFixed(4));
  };
  addEventListener('scroll', () => { if (!pendiente) { pendiente = true; requestAnimationFrame(mover); } }, { passive: true });
  mover();
}

async function copiar(boton) {
  const orden = boton.previousElementSibling;
  try {
    await navigator.clipboard.writeText(orden.textContent);
    boton.textContent = 'Copiado';
  } catch {
    getSelection().selectAllChildren(orden);
    boton.textContent = 'Usa Ctrl+C';
  }
  setTimeout(() => { boton.textContent = 'Copiar'; }, 2000);
}

prueba.addEventListener('input', pintarMarca);
prueba.addEventListener('submit', evento => evento.preventDefault());
document.querySelectorAll('[data-copiar]').forEach(boton => boton.addEventListener('click', () => copiar(boton)));
elegirVersion(); pintarMarca(); cuidarVideos(); alargarCintas(); moverCintas();
