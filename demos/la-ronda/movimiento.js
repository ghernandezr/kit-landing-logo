// Tres cosas: titulares palabra por palabra, piezas que entran al verse, y luz en los bordes.
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Parte un titular en palabras. Solo texto simple: con enlaces o énfasis dentro, se deja entero. */
function partirEnPalabras(titular) {
  if (titular.children.length === 0) {
    const texto = titular.textContent.trim();
    const visual = document.createElement('span');
    visual.setAttribute('aria-hidden', 'true');
    texto.split(/\s+/).forEach((palabra, i) => {
      const pieza = document.createElement('span');
      pieza.className = 'palabra';
      pieza.style.setProperty('--i', i);
      pieza.textContent = palabra;
      visual.append(pieza, ' ');
    });
    titular.setAttribute('aria-label', texto);
    titular.replaceChildren(visual);
  }
  titular.classList.add('lista');
}

/** Las piezas del mismo grupo entran una detrás de otra. */
function numerarGrupo(pieza) {
  const hermanas = [...pieza.parentElement.children].filter(h => h.hasAttribute('data-entra'));
  pieza.style.setProperty('--i', hermanas.indexOf(pieza));
}

function entrarAlVerse() {
  const piezas = document.querySelectorAll('[data-palabras], [data-entra]');
  const vigia = new IntersectionObserver(entradas => {
    for (const { isIntersecting, target } of entradas) {
      if (!isIntersecting) continue;
      target.classList.add('dentro');
      vigia.unobserve(target);
    }
  }, { threshold: .2, rootMargin: '0px 0px -8% 0px' });
  piezas.forEach(pieza => vigia.observe(pieza));
}

/** Una sola luz para todo el grupo: también se enciende el borde de la ficha vecina. */
function seguirConLuz(grupo) {
  let pendiente = 0;
  grupo.addEventListener('pointermove', ({ clientX, clientY, pointerType }) => {
    if (pointerType === 'touch') return;
    cancelAnimationFrame(pendiente);
    pendiente = requestAnimationFrame(() => {
      const fichas = [...grupo.children].map(ficha => [ficha, ficha.getBoundingClientRect()]);
      for (const [ficha, caja] of fichas) {
        ficha.style.setProperty('--x', `${clientX - caja.left}px`);
        ficha.style.setProperty('--y', `${clientY - caja.top}px`);
      }
      grupo.classList.add('con-luz');
    });
  });
  grupo.addEventListener('pointerleave', () => {
    cancelAnimationFrame(pendiente);
    grupo.classList.remove('con-luz');
  });
}

if (!quieto) {
  document.querySelectorAll('[data-palabras]').forEach(partirEnPalabras);
  document.querySelectorAll('[data-entra]').forEach(numerarGrupo);
  entrarAlVerse();
}
document.querySelectorAll('[data-luz]').forEach(seguirConLuz);
