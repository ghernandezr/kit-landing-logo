// Si el equipo pide menos movimiento, las páginas salen quietas, pero la persona puede activarlo aquí.
// Se carga sin `defer`, antes de pintar, para que el CSS ya sepa qué mostrar.
const Animar = (() => {
  const CLAVE = 'kit-animar';
  const pideCalma = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let elegido = false;
  try { elegido = localStorage.getItem(CLAVE) === 'si'; } catch { /* sin almacenamiento manda el equipo */ }
  const quieto = pideCalma && !elegido;
  document.documentElement.classList.toggle('quieto', quieto);

  function cambiar() {
    try { localStorage.setItem(CLAVE, quieto ? 'si' : 'no'); } catch { return; }
    scrollTo(0, 0); location.reload();
  }
  function ponerBoton() {
    const boton = document.createElement('button');
    boton.type = 'button'; boton.className = 'animar';
    boton.textContent = quieto ? 'Activar animaciones' : 'Quitar animaciones';
    boton.addEventListener('click', cambiar);
    const barra = document.querySelector('.demo-barra');
    if (barra) return barra.lastElementChild.before(boton);
    const aviso = document.createElement('p');
    aviso.className = 'calma';
    aviso.append(quieto ? 'Tu equipo tiene las animaciones desactivadas y aquí todo sale quieto. ' : 'Has activado las animaciones en esta página. ', boton);
    document.querySelector('.portada .acciones').after(aviso);
  }
  if (pideCalma) addEventListener('DOMContentLoaded', ponerBoton);
  return { quieto };
})();
