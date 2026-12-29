// Une el desplazamiento de la página con la profundidad.
const FONDO = 30, DISTANCIA = 9, FOV = 50;
const CURSOS = [
  { nombre: 'Bautizo de apnea', detalle: 'Una mañana, hasta 5 m', precio: '$90' },
  { nombre: 'Nivel 1', detalle: 'Dos días, hasta 12 m', precio: '$260' },
  { nombre: 'Nivel 2', detalle: 'Tres días, hasta 20 m', precio: '$380' },
  { nombre: 'Nivel 3', detalle: 'Cinco días, hasta 30 m', precio: '$540' },
];
const { acercar, quieto } = Escena;
const buscar = id => document.getElementById(id);
const paradas = [...document.querySelectorAll('.parada')];
const profundidad = () => Math.min(1, Math.max(0, scrollY / (document.documentElement.scrollHeight - innerHeight))) * FONDO;
let metros = profundidad(), escena, mar;

/** Ley de Boyle: a diez metros, el doble de presión y la mitad de aire. */
const aireRestante = m => 1 / (1 + m / 10);

function pintarMedidor(m) {
  const aire = aireRestante(m);
  buscar('metros').textContent = Math.round(m);
  buscar('aire').textContent = Math.round(aire * 100);
  buscar('pulmones').style.transform = `scale(${Math.cbrt(aire)})`;
  document.documentElement.classList.toggle('al-fondo', m > FONDO - 2.5);
}
function mostrarParadas() {
  for (const parada of paradas) {
    const { top, height } = parada.getBoundingClientRect();
    parada.classList.toggle('lejos', Math.abs(top + height / 2 - innerHeight / 2) > innerHeight * .62);
  }
}

function llenarMar({ scene }) {
  const agua = Agua.crear(), manta = Fauna.manta(), motas = Fauna.motas(520);
  const plateados = Fauna.cardumen(620, { hondo: 9.6, radio: 3.1, talla: .42, ancho: 1.25, lomo: '#7FB4C6', panza: '#EAF6F4' });
  const amarillos = Fauna.cardumen(130, { hondo: 3.4, radio: 3.2, talla: .36, ancho: 1.2, lomo: '#FFC400', panza: '#FFF3A0' });
  const hondos = Fauna.cardumen(300, { hondo: 27.2, radio: 3.4, talla: .34, ancho: 1.3, lomo: '#5D8CA8', panza: '#D7ECF5' });
  scene.add(agua.plano, Fauna.cabo(), manta.grupo, motas, plateados, amarillos, hondos);
  return { agua, manta, motas, bancos: [plateados, amarillos, hondos], puntero: new THREE.Vector2(99, 99) };
}

function moverManta({ grupo }, t) {
  const a = t * .2 + 2.4;
  grupo.position.set(1.9 + Math.cos(a) * 3.4, -20 + Math.sin(t * .4) * .5, -2.4 + Math.sin(a) * 2.2);
  grupo.rotation.set(0, 0, 0);
  grupo.rotateX(.95);                        // se ladea para enseñar las alas
  grupo.rotateY(-a + Math.PI);
  grupo.rotateZ(.25 * Math.sin(a));
}

function pintar(t, dt) {
  const meta = profundidad();
  metros = Math.abs(meta - metros) < .003 ? meta : acercar(metros, meta, 7, dt);
  pintarMedidor(metros);
  const ojo = metros + 3.3, { uniforms } = mar.agua;
  uniforms.t.value = t; uniforms.prof.value = ojo;
  uniforms.sol.value.set(.32, .62 + metros * .03);
  escena.camera.position.set(0, -ojo, DISTANCIA);
  mar.motas.material.uniforms.t.value = t; mar.motas.material.uniforms.prof.value = ojo;
  mar.manta.material.uniforms.t.value = t; moverManta(mar.manta, t);
  for (const { material } of mar.bancos) {
    material.uniforms.t.value = t;
    material.uniforms.susto.value.set(mar.puntero.x, mar.puntero.y - ojo);
  }
}

function medir(w, h) {
  const alto = 2 * DISTANCIA * Math.tan(FOV * Math.PI / 360), { camera } = escena;
  mar.agua.uniforms.alto.value = alto;
  mar.agua.uniforms.lado.value.set(w, h);
  const movil = w <= 860;
  camera.setViewOffset(w, h, movil ? w * .07 : 0, 0, w, h); // en el móvil, el cabo se acerca al borde
  Fauna.VELO.value = movil ? h * .36 * escena.renderer.getPixelRatio() : 0;
  mar.escala = alto / h;
}

function empezarMar() {
  escena = Escena.crear(buscar('mar'), { fov: FOV, transparente: false, pintar, medir });
  if (!escena) return false;
  mar = llenarMar(escena);
  addEventListener('pointermove', e => mar.puntero.set((e.clientX - innerWidth / 2) * mar.escala * 1.25, (innerHeight / 2 - e.clientY) * mar.escala * 1.25));
  escena.empezar();
  return true;
}

function elegirCurso(i) {
  const { nombre, detalle, precio } = CURSOS[i], sitio = buscar('elegido');
  sitio.children[0].textContent = nombre; sitio.children[1].textContent = detalle; sitio.children[2].textContent = precio;
}
async function copiarReserva(evento) {
  evento.preventDefault();
  const { nombre, detalle, precio } = CURSOS[new FormData(evento.target).get('curso')], estado = buscar('estado');
  try {
    await navigator.clipboard.writeText(`Reserva en Veril\n${nombre}\n${detalle}\n${precio}`);
    estado.textContent = 'Copiada. Es una demostración: no se envía a ningún sitio.';
  } catch {
    estado.textContent = `El navegador no dejó copiar. Tu reserva: ${nombre}, ${precio}.`;
  }
}

const hayMar = empezarMar();
function alDesplazar() {
  mostrarParadas();
  if (!hayMar) pintarMedidor(profundidad());
  else if (quieto) escena.pedir();
}
addEventListener('scroll', alDesplazar, { passive: true });
addEventListener('resize', alDesplazar);
buscar('formulario').addEventListener('change', ({ target }) => elegirCurso(Number(target.value)));
buscar('formulario').addEventListener('submit', copiarReserva);
alDesplazar();
