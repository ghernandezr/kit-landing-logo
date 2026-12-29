// La mesa y el pedido salen del mismo estado: cuántos son, el azúcar y los pastelitos.
const PRECIO = { colada: 4.5, pastelito: 2.25 };
const GENTE = { min: 2, max: 6 };
const PASTELES_MAX = 12;
const pedido = { gente: GENTE.max, azucar: 'batida', pasteles: 0 };

const dinero = valor => `$${valor.toFixed(2)}`;
const limitar = (valor, min, max) => Math.min(max, Math.max(min, valor));

/** Las tacitas ya están llenas en el HTML; con JavaScript empiezan vacías para verlas llenarse. */
function vaciarTacitas() {
  document.querySelectorAll('.lugar').forEach(lugar => lugar.classList.add('vacia'));
}

function pintarMesa() {
  document.getElementById('lugares').style.setProperty('--n', pedido.gente);
  document.querySelectorAll('.lugar').forEach((lugar, i) => {
    lugar.classList.toggle('fuera', i >= pedido.gente);
    lugar.classList.toggle('vacia', i >= pedido.gente);
  });
}

/** Las líneas del pedido, para el ticket y para copiar. */
function lineas() {
  const azucar = pedido.azucar === 'sin azúcar' ? 'sin azúcar' : `azúcar ${pedido.azucar}`;
  const todas = [[`1 colada en ${pedido.gente} tacitas, ${azucar}`, PRECIO.colada]];
  if (pedido.pasteles) todas.push([`${pedido.pasteles} ${pedido.pasteles === 1 ? 'pastelito' : 'pastelitos'} de guayaba`, pedido.pasteles * PRECIO.pastelito]);
  return todas;
}
const total = () => lineas().reduce((suma, [, precio]) => suma + precio, 0);

function pintarTicket() {
  document.getElementById('lineas').replaceChildren(...lineas().map(([texto, precio]) => {
    const fila = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd');
    dt.textContent = texto; dd.textContent = dinero(precio); fila.append(dt, dd);
    return fila;
  }));
  document.getElementById('total').textContent = dinero(total());
  document.getElementById('porpersona').textContent = `Sale a ${dinero(total() / pedido.gente)} por persona.`;
}

function pintarControles() {
  document.querySelectorAll('[data-gente]').forEach(salida => { salida.textContent = pedido.gente; });
  document.getElementById('pasteles').textContent = pedido.pasteles;
  document.querySelectorAll('[data-suma]').forEach(b => { b.disabled = pedido.gente === (b.dataset.suma > 0 ? GENTE.max : GENTE.min); });
  document.querySelectorAll('[data-pastel]').forEach(b => { b.disabled = pedido.pasteles === (b.dataset.pastel > 0 ? PASTELES_MAX : 0); });
}

function pintar() { pintarMesa(); Mesa3D.sentar(pedido.gente); pintarTicket(); pintarControles(); }

async function copiar() {
  const texto = ['Pedido para La Ronda', ...lineas().map(([t, p]) => `${t}: ${dinero(p)}`), `Total: ${dinero(total())}`].join('\n');
  const estado = document.getElementById('estado');
  try {
    await navigator.clipboard.writeText(texto);
    estado.textContent = 'Copiado. Es una demostración: no se envía a ningún sitio.';
  } catch {
    estado.textContent = 'El navegador no dejó copiar. Selecciona el pedido a mano.';
  }
}

document.addEventListener('click', ({ target }) => {
  const boton = target.closest('[data-suma], [data-pastel]');
  if (!boton) return;
  if (boton.dataset.suma) pedido.gente = limitar(pedido.gente + Number(boton.dataset.suma), GENTE.min, GENTE.max);
  else pedido.pasteles = limitar(pedido.pasteles + Number(boton.dataset.pastel), 0, PASTELES_MAX);
  pintar();
});
document.getElementById('formulario').addEventListener('change', ({ target }) => { pedido.azucar = target.value; pintar(); });
document.getElementById('formulario').addEventListener('submit', evento => evento.preventDefault());
document.getElementById('copiar').addEventListener('click', copiar);

Mesa3D.empezar(document.getElementById('lienzo'));
vaciarTacitas();
// Dos cuadros después, para que se vea llenarse la primera ronda.
requestAnimationFrame(() => requestAnimationFrame(pintar));
