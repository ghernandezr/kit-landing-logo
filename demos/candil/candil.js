// El encargo y la luz de la página.
const PAPELES = { hueso: '#F3E6CC', mamey: '#F0803C', malva: '#C98BC9', helecho: '#7FB58A' };
const NOMBRES = { campana: 'Campana', globo: 'Globo', reloj: 'Reloj' };
const TALLAS = [{ cm: 24, precio: 95 }, { cm: 40, precio: 165 }, { cm: 62, precio: 280 }];
const buscar = id => document.getElementById(id);
const encargo = { forma: 'campana', papel: 'hueso', talla: 1 };
const cordon = buscar('cordon'), historia = document.querySelector('.historia');
let encendida = true;

const descripcion = () => `${NOMBRES[encargo.forma]} en papel ${encargo.papel}, ${TALLAS[encargo.talla].cm} cm`;
function pintarEncargo() {
  buscar('resumen').textContent = descripcion();
  buscar('precio').textContent = `$${TALLAS[encargo.talla].precio}`;
}

/** Cuántas pantallas de la historia han pasado: 0 en la portada, 4 al final. */
const avanceHistoria = () => Math.min(4, Math.max(0, 1 - historia.getBoundingClientRect().top / innerHeight));
function pintarLuz() {
  const h = avanceHistoria(), conLuz = h > .3 && h < 3.35 ? false : encendida;
  document.body.classList.toggle('noche', conLuz);
  cordon.setAttribute('aria-pressed', encendida);
}

function alternar() {
  encendida = !encendida;
  cordon.classList.add('usado');
  Lampara3D.tirar();
  Lampara3D.cambiar({ luz: encendida ? 1 : 0 });
  pintarLuz();
}
function seguirCordon(x, y, visible) {
  cordon.style.transform = `translate(${x}px, ${y}px)`;
  cordon.style.visibility = visible ? 'visible' : 'hidden';
}

async function copiar(evento) {
  evento.preventDefault();
  const texto = `${descripcion()}, $${TALLAS[encargo.talla].precio}`;
  try {
    await navigator.clipboard.writeText(`Encargo en Candil: ${texto}`);
    buscar('estado').textContent = 'Copiado. Es una demostración: no se envía a ningún sitio.';
  } catch {
    buscar('estado').textContent = `El navegador no dejó copiar. Tu encargo: ${texto}.`;
  }
}

document.addEventListener('change', ({ target: { name, value } }) => {
  if (!(name in encargo)) return;
  encargo[name] = name === 'talla' ? Number(value) : value;
  Lampara3D.cambiar({ forma: encargo.forma, color: new THREE.Color(PAPELES[encargo.papel]) });
  pintarEncargo();
});
addEventListener('scroll', () => { Lampara3D.cambiar({ historia: avanceHistoria() }); pintarLuz(); }, { passive: true });
cordon.addEventListener('click', alternar);
buscar('formulario').addEventListener('submit', copiar);

pintarEncargo();
if (Lampara3D.empezar(buscar('lampara'), seguirCordon)) {
  // Un instante a oscuras y se enciende: es la única animación que arranca sola.
  setTimeout(() => Lampara3D.cambiar({ luz: 1, historia: avanceHistoria() }), Escena.quieto ? 0 : 500);
}
pintarLuz();
