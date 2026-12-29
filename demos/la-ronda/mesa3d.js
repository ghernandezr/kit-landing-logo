// La mesa en 3D: la cafetera va de tacita en tacita hasta que todas están llenas.
const Mesa3D = (() => {
  const { acercar, quieto } = Escena;
  const RADIO = 2.02, VAPOR = 4, SERVIR = { radio: .53, altura: .92, giro: .85 };
  const VUELTA = Math.PI * 2;
  let escena, tazas = [], cafetera, chorro, vapor, tablero, gente = 6;
  const olla = { angulo: 0, radio: 0, altura: 0, giro: 0 };
  const mano = { giro: .35, impulso: 0, agarrada: false, x: 0 };
  const angulo = i => (i / gente) * VUELTA + .4;
  const masCorto = (de, a) => de + Math.atan2(Math.sin(a - de), Math.cos(a - de));

  function luces({ scene, renderer }) {
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    scene.environment = Escena.estudio(renderer, [
      { luz: ['#FFF4E2', 4.5], ancho: 7, alto: 5, en: [-6, 9, 2] },
      { luz: ['#FFFFFF', 3], ancho: 3, alto: 9, en: [9, 5, -3] },
      { luz: ['#BFE3D3', 2], ancho: 10, alto: 3, en: [0, 4, 11] },
      { luz: ['#FFFFFF', 5], ancho: 1.2, alto: 8, en: [-9, 3, -6] },
    ], '#8FA39B');
    const sol = new THREE.DirectionalLight('#FFF1DC', 1.9);
    sol.position.set(-4.5, 8, 2.5);
    sol.castShadow = true;
    sol.shadow.mapSize.set(2048, 2048);
    Object.assign(sol.shadow.camera, { left: -4.5, right: 4.5, top: 4.5, bottom: -4.5, near: 1, far: 20 });
    sol.shadow.radius = 5; sol.shadow.bias = -.0004; sol.shadow.normalBias = .02;
    const suelo = new THREE.Mesh(new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ color: '#1F4A3C', opacity: .3 }));
    suelo.position.y = -1.5; suelo.receiveShadow = true;
    scene.add(sol, suelo);
  }

  function poner({ scene }) {
    tablero = new THREE.Group();
    tazas = Piezas.crearTazas(6).map((pieza, i) => ({ ...pieza, nivel: 0, talla: 1, angulo: angulo(i) }));
    cafetera = Piezas.crearCafetera();
    chorro = new THREE.Mesh(new THREE.CylinderGeometry(.03, .02, 1, 12).translate(0, -.5, 0), new THREE.MeshPhysicalMaterial({ color: '#4A200E', roughness: .15, clearcoat: 1 }));
    vapor = Piezas.crearVapor(6 * VAPOR);
    tablero.add(Piezas.crearMesa(), cafetera.giro, chorro, ...tazas.map(t => t.grupo), ...vapor);
    scene.add(tablero);
  }

  function moverTazas(dt) {
    tazas.forEach((taza, i) => {
      const esta = i < gente;
      taza.angulo = acercar(taza.angulo, masCorto(taza.angulo, angulo(Math.min(i, gente - 1))), 6, dt);
      taza.talla = acercar(taza.talla, esta ? 1 : 0, 9, dt);
      if (!esta) taza.nivel = 0;
      else if (quieto) taza.nivel = 1;
      taza.grupo.visible = taza.talla > .02;
      taza.grupo.scale.setScalar(Math.max(taza.talla, .001));
      taza.grupo.position.set(Math.cos(taza.angulo) * RADIO, 0, -Math.sin(taza.angulo) * RADIO);
      taza.grupo.rotation.y = taza.angulo - .7;
      Piezas.llenar(taza.liquido, taza.nivel);
    });
  }

  /** Busca la primera taza sin llenar, se pone encima, se inclina y sirve. */
  function servir(dt) {
    const pendiente = tazas.find((taza, i) => i < gente && taza.nivel < 1);
    if (pendiente) olla.angulo = acercar(olla.angulo, masCorto(olla.angulo, pendiente.angulo), 9, dt);
    const enfrente = pendiente && Math.abs(masCorto(olla.angulo, pendiente.angulo) - olla.angulo) < .05;
    olla.radio = acercar(olla.radio, pendiente ? SERVIR.radio : 0, 5, dt);
    olla.altura = acercar(olla.altura, pendiente ? SERVIR.altura : 0, 5, dt);
    const listo = olla.altura > SERVIR.altura * .93;
    olla.giro = acercar(olla.giro, pendiente ? (enfrente && listo ? SERVIR.giro : SERVIR.giro * .55) : 0, 9, dt);
    const cae = Boolean(enfrente && listo && olla.giro > SERVIR.giro * .93);
    if (cae) pendiente.nivel = Math.min(1, pendiente.nivel + dt * 1.5);
    cafetera.giro.position.set(Math.cos(olla.angulo) * olla.radio, olla.altura, -Math.sin(olla.angulo) * olla.radio);
    cafetera.giro.rotation.y = olla.angulo;
    cafetera.cuerpo.rotation.z = -olla.giro;
    pintarChorro(cae, pendiente);
  }

  function pintarChorro(cae, taza) {
    chorro.visible = cae;
    if (!cae) return;
    const punta = olla.altura + .42, fondo = .1 + taza.nivel * .34;
    chorro.position.set(Math.cos(olla.angulo) * RADIO, punta, -Math.sin(olla.angulo) * RADIO);
    chorro.scale.set(1, punta - fondo, 1);
  }

  function soltarVapor(t) {
    vapor.forEach((nube, i) => {
      const taza = tazas[Math.floor(i / VAPOR)], fase = (t * .22 + i / VAPOR + i * .13) % 1;
      const { x, z } = taza.grupo.position;
      nube.position.set(x + Math.sin(t * .9 + i * 2.1) * .1 * fase, .5 + fase * 1.15, z + Math.cos(t * .7 + i) * .07 * fase);
      nube.scale.setScalar(.22 + fase * .5);
      nube.material.opacity = taza.nivel * taza.talla * Math.sin(fase * Math.PI) * .2;
    });
  }

  function moverCamara({ camera }, dt) {
    if (!mano.agarrada) { mano.giro += mano.impulso * dt + (quieto ? 0 : dt * .035); mano.impulso *= Math.exp(-2.6 * dt); }
    tablero.rotation.y = mano.giro;
    const alto = Math.min(scrollY / innerHeight, 1);
    camera.position.set(0, 7.1 + alto * 3.6, 6.9 - alto * 4.6);
    camera.lookAt(0, .1, 0);
  }

  function agarrar(lienzo) {
    lienzo.addEventListener('pointerdown', e => { mano.agarrada = true; mano.x = e.clientX; mano.impulso = 0; lienzo.setPointerCapture(e.pointerId); });
    lienzo.addEventListener('pointermove', e => {
      if (!mano.agarrada) return;
      const paso = (e.clientX - mano.x) * .007;
      mano.x = e.clientX; mano.giro += paso; mano.impulso = paso * 40;
      escena.pedir();
    });
    for (const fin of ['pointerup', 'pointercancel']) lienzo.addEventListener(fin, () => { mano.agarrada = false; });
  }

  /** En escritorio la mesa se corre a la derecha; en el móvil, abajo. */
  function medir(w, h) {
    const { camera } = escena, ancho = w > 860;
    camera.fov = ancho ? 42 : 48;
    camera.zoom = ancho ? Math.min(1, w / h / 1.5) : Math.min(1, w / h * 1.12);
    camera.setViewOffset(w, h, ancho ? -w * .235 : 0, ancho ? h * .045 : 0, w, h);
  }

  function empezar(lienzo) {
    escena = Escena.crear(lienzo, {
      medir,
      pintar(t, dt) { moverTazas(dt); servir(dt); soltarVapor(t); moverCamara(escena, dt); },
    });
    if (!escena) return;
    luces(escena); poner(escena); agarrar(lienzo);
    escena.empezar();
  }

  function sentar(cuantos) { gente = cuantos; escena?.pedir(); }

  return { empezar, sentar };
})();
