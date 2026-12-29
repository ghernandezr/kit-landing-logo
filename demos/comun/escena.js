// Lo que comparten las escenas 3D: arrancar three.js, medir, y no gastar batería cuando no se ven.
const Escena = (() => {
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PIXELES_MAX = 1.75;
  if (window.THREE) THREE.ColorManagement.legacyMode = false; // colores en sRGB, como en el CSS

  function crearRenderer(lienzo, transparente) {
    try {
      const renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: transparente, powerPreference: 'high-performance' });
      renderer.outputEncoding = THREE.sRGBEncoding;
      renderer.setPixelRatio(Math.min(devicePixelRatio, PIXELES_MAX));
      return renderer;
    } catch {
      return null; // Sin WebGL se queda el dibujo que ya trae la página.
    }
  }

  /** Las demos dicen por qué se ven más sencillas, para que no parezcan rotas. */
  function avisar() {
    const aviso = document.querySelector('.demo-barra p');
    if (aviso) aviso.textContent = 'Negocio inventado. Tu navegador tiene el 3D apagado: ves la versión sencilla';
    return null;
  }

  /**
   * Monta una escena sobre un lienzo. `pintar(t, dt)` corre en cada cuadro y `medir(w, h)` al cambiar de tamaño.
   * Sin WebGL dibuja con `repuesto(lienzo)`, si se lo dan; si no, devuelve null.
   */
  function crear(lienzo, { fov = 40, transparente = true, pintar, medir = () => {}, repuesto }) {
    const renderer = window.THREE && (crearRenderer(lienzo, transparente) || repuesto?.(lienzo));
    if (!renderer) return avisar();
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(fov, 1, .1, 200);
    let visible = true, pendiente = 0, antes = 0, tiempo = 0;

    function cuadro(ahora) {
      pendiente = 0;
      const dt = Math.min((ahora - (antes || ahora)) / 1000, .05);
      antes = ahora; tiempo += dt;
      pintar(tiempo, dt);
      renderer.render(scene, camera);
      if (!quieto) pedir();
    }
    function pedir() {
      if (!pendiente && visible && !document.hidden) pendiente = requestAnimationFrame(cuadro);
    }
    function ajustar() {
      const { clientWidth: w, clientHeight: h } = lienzo;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      medir(w, h);
      camera.updateProjectionMatrix();
      pedir();
    }
    function empezar() {
      new ResizeObserver(ajustar).observe(lienzo);
      new IntersectionObserver(([entrada]) => { visible = entrada.isIntersecting; antes = 0; pedir(); }).observe(lienzo);
      document.addEventListener('visibilitychange', () => { antes = 0; pedir(); });
      ajustar();
      document.documentElement.classList.add('con-3d');
    }
    return { renderer, scene, camera, pedir, empezar };
  }

  /** Un estudio de luces suaves para que el metal y la loza tengan algo que reflejar. */
  function estudio(renderer, paneles, fondo) {
    const cuarto = new THREE.Scene();
    cuarto.background = new THREE.Color(fondo);
    for (const { luz, ancho, alto, en } of paneles) {
      const color = new THREE.Color(luz[0]).multiplyScalar(luz[1]);
      const panel = new THREE.Mesh(new THREE.PlaneGeometry(ancho, alto), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, toneMapped: false }));
      panel.position.set(...en);
      panel.lookAt(0, 0, 0);
      cuarto.add(panel);
    }
    const generador = new THREE.PMREMGenerator(renderer);
    const textura = generador.fromScene(cuarto, .03).texture;
    generador.dispose();
    return textura;
  }

  /** Se acerca con suavidad, igual de rápido a 60 que a 120 cuadros. Sin animaciones, llega de una vez. */
  const acercar = (valor, meta, rapidez, dt) => quieto ? meta : meta + (valor - meta) * Math.exp(-rapidez * dt);

  return { crear, estudio, acercar, quieto };
})();
