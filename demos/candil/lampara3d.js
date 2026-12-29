// La lámpara: cuelga, se balancea, gira, se enciende con el cordón y se deshace en papel al bajar la página.
const Lampara3D = (() => {
  const { acercar } = Escena;
  const TECHO = 5.4, CENTRO = .15;
  let escena, papel, pared, cable, colgante, cordon, bombilla, alMover;
  let pesos = { campana: 1, globo: 0, reloj: 0 };
  const meta = { forma: 'campana', color: new THREE.Color('#F3E6CC'), luz: 0, historia: 0 };
  const ahora = { luz: 0, historia: 0, corrido: 0, giro: .3 };
  const balanceo = { x: 0, vx: 0, tiron: 0, vt: 0 };
  const mano = { agarrada: false, x: 0, impulso: 0 };
  let ultimo = '';

  const tramo = (v, a, b) => { const x = Math.min(1, Math.max(0, (v - a) / (b - a))); return x * x * (3 - 2 * x); };
  const mezcla = v => Object.entries(pesos).reduce((suma, [forma, peso]) => suma + Papel.FORMAS[forma](v) * peso, 0);

  /** Qué es el papel en cada momento de la historia: lámpara, pliego, plisado, tubo y otra vez lámpara. */
  function estadoPapel(h) {
    const abre = tramo(h, .02, .85), pliega = tramo(h, 1.15, 1.9), cierra = tramo(h, 2.1, 2.95), forma = tramo(h, 2.95, 3.6);
    return { plisado: Math.max(1 - abre, pliega), cierre: Math.max(1 - abre, cierra), forma: Math.max(1 - abre, forma), abierto: Math.min(abre, 1 - cierra), encendida: h < .3 || h > 3.35 };
  }

  function poner({ scene, camera }) {
    camera.position.set(0, 0, 9);
    pared = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), Papel.crearPared());
    pared.position.z = -2.2; pared.renderOrder = -5;
    papel = new THREE.Mesh(Papel.crearGeometria(), Papel.crearMaterial());
    colgante = new THREE.Group(); colgante.position.y = TECHO;
    const oscuro = new THREE.MeshBasicMaterial({ color: '#2B2740' }), y = CENTRO - TECHO;
    cable = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, 1, 8).translate(0, -.5, 0), oscuro);
    papel.position.y = y;
    bombilla = new THREE.Mesh(new THREE.SphereGeometry(.17, 24, 16), new THREE.MeshBasicMaterial({ color: '#FFF0CC' }));
    bombilla.position.y = y - .12;
    cordon = new THREE.Group();
    const hilo = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, 1.5, 6).translate(0, -.75, 0), new THREE.MeshBasicMaterial({ color: '#D9A25E' }));
    const borla = new THREE.Mesh(new THREE.SphereGeometry(.085, 24, 16).scale(1, 1.35, 1), new THREE.MeshBasicMaterial({ color: '#F0803C' }));
    borla.position.y = -1.56; cordon.add(hilo, borla); cordon.position.set(.42, y - .55, .42); cordon.borla = borla;
    colgante.add(cable, papel, bombilla, cordon);
    scene.add(pared, colgante);
  }

  function mover(dt) {
    const fuerza = -balanceo.x * 9 - balanceo.vx * .9;
    balanceo.vx += fuerza * dt; balanceo.x += balanceo.vx * dt;
    balanceo.vt += (-balanceo.tiron * 190 - balanceo.vt * 11) * dt; balanceo.tiron += balanceo.vt * dt;
    if (!mano.agarrada) { ahora.giro += mano.impulso * dt; mano.impulso *= Math.exp(-2 * dt); }
    ahora.historia = acercar(ahora.historia, meta.historia, 8, dt);
  }

  function amoldar(dt, estado) {
    for (const forma in pesos) pesos[forma] = acercar(pesos[forma], forma === meta.forma ? 1 : 0, 6, dt);
    const firma = [ahora.historia, ...Object.values(pesos)].map(n => n.toFixed(4)).join();
    if (firma === ultimo) return;           // si nada cambió, no se recalcula la malla
    ultimo = firma;
    Papel.doblar(papel.geometry, { ...estado, perfil: mezcla });
  }

  function iluminar(dt, estado) {
    ahora.luz = acercar(ahora.luz, meta.luz * (estado.encendida ? 1 : 0), 9, dt);
    const { uniforms } = papel.material, fondo = pared.material.uniforms;
    uniforms.papel.value.lerp(meta.color, Escena.quieto ? 1 : 1 - Math.exp(-7 * dt));
    uniforms.luz.value = ahora.luz; uniforms.cierre.value = estado.cierre;
    fondo.luz.value = ahora.luz;
    fondo.tono.value.copy(uniforms.papel.value).lerp(new THREE.Color('#FF9A3C'), .55);
    bombilla.visible = estado.abierto < .5; bombilla.material.color.set(ahora.luz > .4 ? '#FFF6DE' : '#B9B4A8');
  }

  function colocar(estado) {
    const ancho = escena.camera.aspect > 1, lejos = estado.abierto;
    const x = ancho ? 2.35 * (1 - lejos * .85) : .1, talla = ancho ? 1 - lejos * .1 : .56 - lejos * .08;
    colgante.position.set(x, TECHO + (ancho ? lejos * .55 : 1.35 + lejos * .2), 0);
    colgante.scale.setScalar(1); papel.scale.setScalar(talla);
    colgante.rotation.set(0, 0, balanceo.x);
    cable.scale.y = TECHO - CENTRO - Papel.ALTO / 2 * talla * lejos;   // abierto, el cable se queda en el borde del pliego
    papel.rotation.set(-.16 * lejos, ahora.giro * (1 - lejos) - .32 * lejos, 0);
    cordon.position.y = CENTRO - TECHO - (ancho ? .55 : .3) - balanceo.tiron * .5; cordon.rotation.z = -balanceo.x * 1.6;
    cordon.scale.setScalar(ancho ? 1 : .5); cordon.visible = lejos < .3;
    pared.material.uniforms.centro.value.set(x + balanceo.x * -5, colgante.position.y - TECHO + CENTRO);
  }

  function avisarCordon() {
    const p = cordon.borla.getWorldPosition(new THREE.Vector3()).project(escena.camera), { clientWidth: w, clientHeight: h } = escena.renderer.domElement;
    alMover((p.x + 1) / 2 * w, (1 - p.y) / 2 * h, cordon.visible && ahora.historia < .15);
  }

  function pintar(t, dt) {
    mover(dt);
    const estado = estadoPapel(ahora.historia);
    amoldar(dt, estado); iluminar(dt, estado); colocar(estado);
    escena.scene.updateMatrixWorld(); avisarCordon();
  }

  function agarrar(lienzo) {
    lienzo.addEventListener('pointerdown', e => { mano.agarrada = true; mano.x = e.clientX; lienzo.setPointerCapture(e.pointerId); });
    lienzo.addEventListener('pointermove', e => {
      if (!mano.agarrada) return;
      const paso = e.clientX - mano.x;
      mano.x = e.clientX; ahora.giro += paso * .008; mano.impulso = paso * .3;
      if (!Escena.quieto) balanceo.vx += paso * .0016;
      escena.pedir();
    });
    for (const fin of ['pointerup', 'pointercancel']) lienzo.addEventListener(fin, () => { mano.agarrada = false; });
  }

  function empezar(lienzo, avisar) {
    alMover = avisar;
    escena = Escena.crear(lienzo, { fov: 38, transparente: false, pintar });
    if (!escena) return false;
    poner(escena); agarrar(lienzo); escena.empezar();
    return true;
  }
  const cambiar = cambios => { Object.assign(meta, cambios); escena?.pedir(); };
  function tirar() { if (Escena.quieto) return; balanceo.vt += 13; balanceo.vx += .32; }

  return { empezar, cambiar, tirar };
})();
