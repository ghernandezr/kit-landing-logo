// La muestra del principio: una inicial dentro de una forma, repetida en cada uso. No sale nada del navegador.
const FORMAS = {
  circulo: '<circle cx="50" cy="50" r="48"/>',
  arco: '<path d="M4 98V48a46 46 0 0 1 92 0V98Z"/>',
  rombo: '<path d="M50 0 100 50 50 100 0 50Z"/>',
};
const nombre = document.getElementById('nombre');
const prueba = document.getElementById('prueba');

/** La letra se recorta de la forma con una máscara, para que valga sobre cualquier fondo. */
function simbolo(forma, letra, id) {
  const hueco = document.createElement('div');
  hueco.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true"><mask id="m${id}"><rect width="100" height="100" fill="#fff"/><text x="50" y="${forma === 'arco' ? 60 : 53}" text-anchor="middle" dominant-baseline="middle" font-family="Instrument, sans-serif" font-weight="700" font-size="58" fill="#000"></text></mask><g fill="currentColor" mask="url(#m${id})">${FORMAS[forma]}</g></svg>`;
  hueco.querySelector('text').textContent = letra;
  return hueco.firstElementChild;
}

function pintar() {
  const marca = nombre.value.trim() || 'Tu marca';
  const forma = new FormData(prueba).get('forma');
  const letra = [...marca][0].toLocaleUpperCase('es');
  document.querySelectorAll('.simbolo').forEach((sitio, i) => sitio.replaceChildren(simbolo(forma, letra, i)));
  document.querySelectorAll('.nombre').forEach(sitio => { sitio.textContent = marca; });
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

prueba.addEventListener('input', pintar);
prueba.addEventListener('submit', evento => evento.preventDefault());
document.querySelectorAll('[data-copiar]').forEach(boton => boton.addEventListener('click', () => copiar(boton)));
pintar();
