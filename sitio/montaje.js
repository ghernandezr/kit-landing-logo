// Las láminas de la galería flotan en espiral y, al bajar, encajan hasta formar una sola página.
(() => {
  const { acercar, quieto } = Escena;
  const sinEscena = () => document.documentElement.classList.add('sin-3d'); // portada fija
  const TOTAL = 24, ATLAS = { columnas: 6, filas: 4 }, DISTANCIA = 10, FOV = 40;
  const HOJA = { ancho: 2.35, alto: 1.47 };
  const PROPORCION_MAX = 2.1; // en pantallas ultraanchas la página se forma centrada (igual que #final en el CSS)
  const ALTO = 2 * DISTANCIA * Math.tan(FOV * Math.PI / 360);
  const lienzo = document.getElementById('laminas'), seccion = document.querySelector('.montaje'), video = document.getElementById('final');
  const puntero = { x: 0, y: 0, sx: 0, sy: 0 };
  let escena, laminas = [], vuelo = 0, avance = 0, rejilla = { columnas: 6, filas: 4 }, vista = { w: 1, h: 1 };

  const tramo = (v, a, b) => { const x = Math.min(1, Math.max(0, (v - a) / (b - a))); return x * x * (3 - 2 * x); };
  const esMovil = () => vista.w <= 860;

  const VERTICE = `
    uniform float curva; varying vec2 vUv; varying float vLuz, vLejos;
    void main() {
      vUv = uv; vec3 p = position; float x = position.x;
      p.z -= x * x * curva; vec3 n = normalize(vec3(2. * x * curva, 0., 1.));
      n = normalize(mat3(modelMatrix) * n); vLuz = n.z;
      vec4 m = modelMatrix * vec4(p, 1.); vLejos = m.z;
      gl_Position = projectionMatrix * viewMatrix * m;
    }`;
  const FRAGMENTO = `
    uniform sampler2D atlas, pagina; uniform vec4 zona, trozo; uniform vec3 fondo; uniform float mezcla, plano; varying vec2 vUv; varying float vLuz, vLejos;
    void main() {
      vec3 propia = texture2D(atlas, zona.xy + vUv * zona.zw).rgb, final = texture2D(pagina, trozo.xy + vUv * trozo.zw).rgb;
      vec3 c = mix(propia, final, mezcla);
      if (!gl_FrontFacing) c = texture2D(atlas, zona.xy + vec2(1. - vUv.x, vUv.y) * zona.zw).rgb; // por detrás se lee igual
      c *= mix(.42 + .62 * abs(vLuz), 1., plano);
      c = mix(c, fondo, (1. - plano) * smoothstep(1., -5.5, vLejos) * .82);
      gl_FragColor = vec4(c, 1.);
      #include <encodings_fragment>
    }`;

  function crearLaminas(atlas, pagina) {
    const forma = new THREE.PlaneGeometry(1, 1, 24, 1), fondo = new THREE.Color('#C8005F');
    return Array.from({ length: TOTAL }, (_, i) => {
      const columna = i % ATLAS.columnas, fila = Math.floor(i / ATLAS.columnas);
      const zona = new THREE.Vector4(columna / ATLAS.columnas, 1 - (fila + 1) / ATLAS.filas, 1 / ATLAS.columnas, 1 / ATLAS.filas);
      const uniforms = { atlas: { value: atlas }, pagina: { value: pagina }, zona: { value: zona }, trozo: { value: new THREE.Vector4() }, fondo: { value: fondo }, mezcla: { value: 0 }, plano: { value: 0 }, curva: { value: 0 } };
      const malla = new THREE.Mesh(forma, new THREE.ShaderMaterial({ uniforms, vertexShader: VERTICE, fragmentShader: FRAGMENTO, side: THREE.DoubleSide }));
      malla.frustumCulled = false;
      // El hueco de cada lámina no sigue el orden de la espiral, para que se crucen en el aire.
      return { malla, uniforms, hueco: (i * 7 + 3) % TOTAL, turno: ((i * 11) % TOTAL) / TOTAL };
    });
  }

  /** Dónde flota la lámina: una hélice inclinada que sube despacio. */
  const eje = new THREE.Object3D(), punto = new THREE.Object3D();
  function flotar(i) {
    const u = (i / TOTAL + vuelo * .014) % 1, a = u * Math.PI * 4.6 + vuelo * .05, movil = esMovil();
    const radio = movil ? 1.5 : 2.75, ancho = ALTO * vista.w / vista.h;
    eje.position.set(movil ? 0 : Math.min(ancho * .285, ALTO * .62), movil ? 1.75 : .2, movil ? -1.5 : -.8);
    eje.rotation.set(.16 + puntero.sy * .1, puntero.sx * .22, movil ? 1.2 : .3);
    eje.scale.setScalar(movil ? .7 : 1);
    punto.position.set(Math.sin(a) * radio, (u - .5) * 13.5, Math.cos(a) * radio);
    punto.rotation.set(0, a, 0);
    eje.updateMatrixWorld();
    return punto;
  }

  const donde = new THREE.Vector3(), giro = new THREE.Quaternion(), talla = new THREE.Vector3(), recto = new THREE.Quaternion();
  function colocar(lamina, i) {
    const { malla, uniforms, hueco, turno } = lamina, { columnas, filas } = rejilla, ancho = ALTO * vista.w / vista.h;
    const t = tramo(avance, .06 + turno * .34, .44 + turno * .34), fin = tramo(avance, .74 + turno * .06, .9 + turno * .04);
    const hoja = Math.min(ancho, ALTO * PROPORCION_MAX);
    flotar(i).matrixWorld.decompose(donde, giro, talla);
    const col = hueco % columnas, fila = Math.floor(hueco / columnas), w = hoja / columnas, h = ALTO / filas, junta = .93 + .072 * fin;
    donde.lerp(new THREE.Vector3((col + .5) * w - hoja / 2, ALTO / 2 - (fila + .5) * h, 0), t);
    donde.z += Math.sin(t * Math.PI) * 1.7 * (1 - turno * .5);
    malla.position.copy(donde);
    malla.quaternion.copy(giro).slerp(recto, t);
    malla.scale.set(HOJA.ancho * talla.x + (w * junta - HOJA.ancho * talla.x) * t, HOJA.alto * talla.y + (h * junta - HOJA.alto * talla.y) * t, 1);
    uniforms.curva.value = .42 * (1 - t); uniforms.plano.value = t; uniforms.mezcla.value = fin;
  }

  /** Reparte la imagen final entre los huecos, recortada igual que `object-fit: cover`. */
  function repartir(imagen) {
    const proporcion = Math.min(PROPORCION_MAX, vista.w / vista.h) / (imagen.width / imagen.height), { columnas, filas } = rejilla;
    const w = Math.min(1, proporcion), h = Math.min(1, 1 / proporcion);
    for (const { uniforms, hueco } of laminas) {
      const col = hueco % columnas, fila = Math.floor(hueco / columnas);
      uniforms.trozo.value.set((1 - w) / 2 + col / columnas * w, (1 - h) / 2 + (1 - (fila + 1) / filas) * h, w / columnas, h / filas);
    }
  }

  function medir(w, h) {
    vista = { w, h };
    rejilla = esMovil() ? { columnas: 4, filas: 6 } : { columnas: 6, filas: 4 };
    repartir(laminas[0].uniforms.pagina.value.image);
  }
  const leerAvance = () => Math.min(1, Math.max(0, -seccion.getBoundingClientRect().top / (seccion.offsetHeight - innerHeight) * 1.06));

  function pintar(t, dt) {
    const meta = leerAvance();
    avance = Math.abs(meta - avance) < .0005 ? meta : acercar(avance, meta, 9, dt);
    if (escena.renderer.capabilities) vuelo += dt * (1 - tramo(avance, 0, .06)); // se para al encajar; sin WebGL no gira sola, iría a tirones
    puntero.sx = acercar(puntero.sx, puntero.x, 4, dt); puntero.sy = acercar(puntero.sy, puntero.y, 4, dt);
    eje.updateMatrixWorld();
    laminas.forEach(colocar);
    lienzo.style.opacity = 1 - tramo(avance, .965, .995);
  }

  const cargar = ruta => new Promise((listo, fallo) => new THREE.TextureLoader().load(ruta, textura => {
    textura.encoding = THREE.sRGBEncoding; textura.generateMipmaps = false; textura.minFilter = THREE.LinearFilter;
    listo(textura);
  }, undefined, fallo));

  async function empezar() {
    if (quieto) return sinEscena();
    escena = Escena.crear(lienzo, { fov: FOV, pintar, medir, repuesto: LaminasCSS.crear });
    if (!escena) return sinEscena();
    try {
      const [atlas, pagina] = await Promise.all([cargar('sitio/piezas.jpg'), cargar(video.poster)]);
      atlas.anisotropy = escena.renderer.capabilities?.getMaxAnisotropy() ?? 1;
      laminas = crearLaminas(atlas, pagina);
    } catch { return sinEscena(); } // sin imágenes, o abierta con doble clic
    eje.add(punto);
    escena.scene.add(eje, ...laminas.map(l => l.malla));
    escena.camera.position.z = DISTANCIA;
    escena.empezar();
    addEventListener('pointermove', e => { puntero.x = e.clientX / innerWidth * 2 - 1; puntero.y = e.clientY / innerHeight * 2 - 1; });
  }
  empezar();
})();
