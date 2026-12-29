// Dibuja las mismas láminas con CSS cuando el navegador no tiene WebGL (3D apagado, equipo viejo…).
const LaminasCSS = (() => {
  const HOJA = { w: 240, h: 150 }; // tamaño en píxeles de cada lámina antes de transformarla
  const suave = (v, a, b) => { const x = Math.min(1, Math.max(0, (v - a) / (b - a))); return x * x * (3 - 2 * x); };

  /** Enseña solo una zona de la imagen. `zona` viene en coordenadas de textura: el origen está abajo. */
  function recortar(capa, imagen, { x, y, z: w, w: h }) {
    const lugar = (inicio, parte) => parte < 1 ? inicio / (1 - parte) * 100 : 0;
    capa.style.backgroundImage = `url("${imagen.src}")`;
    capa.style.backgroundSize = `${100 / w}% ${100 / h}%`;
    capa.style.backgroundPosition = `${lugar(x, w)}% ${lugar(1 - y - h, h)}%`;
  }

  function crearHoja(caja, malla) {
    const { atlas, zona } = malla.material.uniforms;
    const hoja = document.createElement('div'), propia = document.createElement('i'), final = document.createElement('i');
    hoja.append(propia, final); caja.append(hoja);
    recortar(propia, atlas.value.image, zona.value);
    return { hoja, propia, final, trozo: '' };
  }

  /** De la matriz de three.js (y hacia arriba) a la de CSS (y hacia abajo, en píxeles). */
  function matriz(m, escala) {
    const a = escala / HOJA.w, b = escala / HOJA.h;
    return `matrix3d(${[m[0] * a, -m[1] * a, m[2] * a, 0, -m[4] * b, m[5] * b, -m[6] * b, 0, m[8], -m[9], m[10], 0, m[12] * escala, -m[13] * escala, m[14] * escala, 1].map(n => n.toFixed(5)).join()})`;
  }

  /** Tiene los mismos métodos que usa `Escena` del dibujante de three.js. */
  function crear(lienzo) {
    const caja = document.createElement('div'), hojas = new Map();
    caja.className = 'laminas-css'; lienzo.after(caja);
    let alto = 1;

    function render(escena, camara) {
      const distancia = camara.position.z, escala = alto / (2 * distancia * Math.tan(camara.fov * Math.PI / 360));
      caja.style.perspective = `${distancia * escala}px`;
      caja.style.opacity = lienzo.style.opacity;
      escena.updateMatrixWorld();
      for (const malla of escena.children) {
        if (!malla.isMesh) continue;
        if (!hojas.has(malla)) hojas.set(malla, crearHoja(caja, malla));
        pintarHoja(hojas.get(malla), malla, distancia, escala);
      }
    }
    return { render, setSize: (w, h) => { alto = h; } };
  }

  function pintarHoja(dibujo, malla, distancia, escala) {
    const m = malla.matrixWorld.elements, { pagina, trozo, mezcla, plano } = malla.material.uniforms;
    const lejos = (1 - plano.value) * suave(-m[14], -1, 5.5) * .82;
    const deEspaldas = m[8] * -m[12] + m[9] * -m[13] + m[10] * (distancia - m[14]) < 0;
    const clave = trozo.value.toArray().join();
    if (dibujo.trozo !== clave) { dibujo.trozo = clave; recortar(dibujo.final, pagina.value.image, trozo.value); }
    dibujo.hoja.style.transform = matriz(m, escala);
    dibujo.hoja.style.zIndex = Math.round(m[14] * 100) + 2000;
    dibujo.propia.style.opacity = 1 - lejos;
    dibujo.propia.style.transform = deEspaldas ? 'scaleX(-1)' : ''; // por detrás se lee igual
    dibujo.final.style.opacity = mezcla.value;
  }
  return { crear };
})();
