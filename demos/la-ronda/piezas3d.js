// Las cosas de la mesa, hechas a torno: tacita, plato, cafetera y mesa.
const Piezas = (() => {
  const torno = (puntos, lados = 64) => new THREE.LatheGeometry(puntos.map(([x, y]) => new THREE.Vector2(x, y)), lados);
  const conSombra = malla => { malla.castShadow = true; malla.receiveShadow = true; return malla; };

  const loza = () => new THREE.MeshPhysicalMaterial({ color: '#F6F4EE', roughness: .28, clearcoat: 1, clearcoatRoughness: .08 });

  /** La superficie del café: oscura, con la espumita en remolino. */
  function texturaCafe() {
    const lado = 256, hoja = document.createElement('canvas');
    hoja.width = hoja.height = lado;
    const g = hoja.getContext('2d');
    const crema = g.createRadialGradient(128, 128, 20, 128, 128, 128);
    crema.addColorStop(0, '#6B3514'); crema.addColorStop(.55, '#9A5722'); crema.addColorStop(.86, '#C98A48'); crema.addColorStop(1, '#5A2A10');
    g.fillStyle = crema; g.fillRect(0, 0, lado, lado);
    g.translate(lado / 2, lado / 2);
    g.filter = 'blur(5px)'; g.lineCap = 'round';
    for (const [color, grueso, desfase] of [['rgba(48,20,9,.85)', 20, 0], ['rgba(232,184,122,.7)', 9, .5]]) {
      g.strokeStyle = color; g.lineWidth = grueso; g.beginPath();
      for (let a = 0; a < 8.5; a += .1) g.lineTo(Math.cos(a + desfase) * a * 11, Math.sin(a + desfase) * a * 10);
      g.stroke();
    }
    g.filter = 'none';
    for (let i = 0; i < 130; i++) {
      const a = i * 2.4, r = 84 + (i * 37) % 38;
      g.fillStyle = i % 2 ? 'rgba(244,208,154,.6)' : 'rgba(92,44,18,.5)';
      g.beginPath(); g.arc(Math.cos(a) * r, Math.sin(a) * r, .8 + (i % 4) * .7, 0, 7); g.fill();
    }
    const textura = new THREE.CanvasTexture(hoja);
    textura.encoding = THREE.sRGBEncoding;
    return textura;
  }

  const formas = {
    taza: () => torno([[0, .03], [.19, .03], [.21, .05], [.31, .24], [.355, .5], [.362, .53], [.355, .548], [.34, .548], [.33, .53], [.285, .25], [.18, .08], [0, .07]]),
    plato: () => torno([[0, 0], [.34, 0], [.6, .085], [.645, .105], [.657, .12], [.652, .135], [.635, .137], [.6, .12], [.36, .035], [0, .03]]),
  };

  function crearTazas(cuantas) {
    const taza = formas.taza(), plato = formas.plato(), asa = new THREE.TorusGeometry(.12, .032, 14, 36, 4.2);
    const material = loza(), cafe = new THREE.MeshPhysicalMaterial({ map: texturaCafe(), roughness: .32, clearcoat: .6 });
    const disco = new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2);
    return Array.from({ length: cuantas }, () => {
      const grupo = new THREE.Group();
      const agarre = conSombra(new THREE.Mesh(asa, material));
      agarre.position.set(.4, .29, 0); agarre.rotation.z = -2.1;
      const liquido = new THREE.Mesh(disco, cafe);
      liquido.receiveShadow = true;
      grupo.add(conSombra(new THREE.Mesh(taza, material)), conSombra(new THREE.Mesh(plato, material)), agarre, liquido);
      return { grupo, liquido };
    });
  }

  /** Sube el café dentro de la taza: el disco crece con la pared. */
  function llenar(liquido, nivel) {
    liquido.visible = nivel > .02;
    liquido.position.y = .09 + nivel * .34;
    liquido.scale.setScalar(.185 + nivel * .143);
  }

  function crearCafetera() {
    const aluminio = new THREE.MeshStandardMaterial({ color: '#E3E6E8', metalness: .9, roughness: .3, flatShading: true });
    const negro = new THREE.MeshPhysicalMaterial({ color: '#17110F', roughness: .35, clearcoat: .7 });
    const cuerpo = new THREE.Group(), pieza = (g, m) => { const malla = conSombra(new THREE.Mesh(g, m)); cuerpo.add(malla); return malla; };
    pieza(torno([[0, 0], [.56, 0], [.62, .05], [.53, .62], [.3, .7]], 8), aluminio);
    pieza(torno([[.3, .62], [.52, .62], [.54, .65], [.54, .76], [.5, .79], [.3, .79]], 40), aluminio);
    pieza(torno([[.3, .77], [.5, .79], [.6, 1.42], [.58, 1.44], [.1, 1.62], [0, 1.63]], 8), aluminio);
    pieza(new THREE.SphereGeometry(.085, 24, 16), negro).position.y = 1.7;
    const pico = pieza(new THREE.ConeGeometry(.2, .42, 3), aluminio);
    pico.position.set(.62, 1.3, 0); pico.rotation.set(0, Math.PI / 2, 0); pico.rotateX(-2.65); pico.scale.set(1, 1, .75);
    const curva = new THREE.CatmullRomCurve3([[-.5, 1.36], [-.82, 1.42], [-1, 1.2], [-.96, .72], [-.9, .5]].map(([x, y]) => new THREE.Vector3(x, y, 0)));
    pieza(new THREE.TubeGeometry(curva, 40, .07, 12), negro);
    const giro = new THREE.Group();
    giro.add(cuerpo);
    return { giro, cuerpo };
  }

  function crearMesa() {
    const mesa = new THREE.Group();
    const esmalte = new THREE.MeshPhysicalMaterial({ color: '#93101D', roughness: .42, envMapIntensity: .55, clearcoat: .8, clearcoatRoughness: .12 });
    const cromo = new THREE.MeshStandardMaterial({ color: '#E8ECEC', metalness: 1, roughness: .16 });
    const tapa = conSombra(new THREE.Mesh(new THREE.CylinderGeometry(3, 3, .16, 128), esmalte));
    tapa.position.y = -.08;
    const canto = conSombra(new THREE.Mesh(torno([[3, -.18], [3.09, -.17], [3.11, -.08], [3.09, .01], [3, .025], [2.98, .01]], 128), cromo));
    mesa.add(tapa, canto);
    for (const r of [2.72, 1.12]) {
      const filete = new THREE.Mesh(new THREE.RingGeometry(r, r + .035, 128).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#F3E3CF', roughness: .5 }));
      filete.position.y = .003; filete.receiveShadow = true;
      mesa.add(filete);
    }
    return mesa;
  }

  /** Volutas de vapor: manchas suaves que suben y se deshacen. */
  function crearVapor(cuantas) {
    const hoja = document.createElement('canvas');
    hoja.width = hoja.height = 64;
    const g = hoja.getContext('2d'), mancha = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    mancha.addColorStop(0, 'rgba(255,255,255,.8)'); mancha.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = mancha; g.fillRect(0, 0, 64, 64);
    const map = new THREE.CanvasTexture(hoja);
    return Array.from({ length: cuantas }, () => new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, opacity: 0 })));
  }

  return { crearTazas, llenar, crearCafetera, crearMesa, crearVapor };
})();
