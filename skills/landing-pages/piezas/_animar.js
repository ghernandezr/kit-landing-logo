// En un equipo que pide menos movimiento las piezas salen quietas. Aquí la persona puede activarlas.
// Va lo primero en <head>, sin `defer`: tiene que actuar antes que el código de la pieza.
(() => {
  const CLAVE = 'kit-animar'; // la misma que usan la portada del kit y sus tres demos
  const PREFERENCIA = /\(\s*prefers-reduced-motion\s*(?::\s*(reduce|no-preference)\s*)?\)/g;
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let elegido = false;
  try { elegido = localStorage.getItem(CLAVE) === 'si'; } catch { /* sin almacenamiento manda el equipo */ }

  /** Intercambia los dos valores: con eso, la pieza cree que el equipo no pide calma. */
  const invertir = consulta => consulta.replace(PREFERENCIA, (_, valor) => `(prefers-reduced-motion: ${valor === 'no-preference' ? 'reduce' : 'no-preference'})`);

  const vistas = new WeakSet();
  function invertirReglas(reglas) {
    for (const regla of reglas) {
      if (vistas.has(regla)) continue;
      vistas.add(regla);
      if (regla instanceof CSSMediaRule && regla.media.mediaText.includes('prefers-reduced-motion')) regla.media.mediaText = invertir(regla.media.mediaText);
      if (regla.cssRules) invertirReglas(regla.cssRules);
    }
  }
  function invertirEstilos() {
    for (const hoja of document.styleSheets) {
      try { invertirReglas(hoja.cssRules); } catch { /* hoja de otro sitio: el navegador no deja leerla */ }
    }
  }
  function animar() {
    const original = window.matchMedia.bind(window);
    window.matchMedia = consulta => original(invertir(String(consulta)));
    addEventListener('DOMContentLoaded', invertirEstilos);
    addEventListener('load', invertirEstilos);
  }

  function ponerBoton() {
    const volver = document.querySelector('.volver-galeria a');
    if (!volver) return;
    const boton = document.createElement('button');
    boton.type = 'button'; boton.style.cssText = volver.style.cssText; boton.style.padding = '0 16px';
    boton.textContent = elegido ? 'Quitar animaciones' : 'Activar animaciones';
    if (!elegido) { boton.style.background = '#fff'; boton.style.color = '#14160F'; }
    boton.addEventListener('click', () => {
      try { localStorage.setItem(CLAVE, elegido ? 'no' : 'si'); } catch { return; }
      location.reload();
    });
    volver.after(boton);
  }
  if (elegido) animar();
  addEventListener('DOMContentLoaded', ponerBoton);
})();
