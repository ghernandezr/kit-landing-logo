// El papel: una sola rejilla que puede ser pliego liso, pliego plisado, cilindro o lámpara.
const Papel = (() => {
  const DOBLECES = 48, POR_DOBLEZ = 8, COLUMNAS = DOBLECES * POR_DOBLEZ, FILAS = 44, ALTO = 2.5, TUBO = 1;
  const FORMAS = {
    campana: v => .5 + .95 * Math.pow(v, 1.35) + .05 * Math.sin(v * Math.PI * 2),
    globo: v => .34 + .98 * Math.pow(Math.sin(Math.PI * (.06 + v * .88)), .8),
    reloj: v => .62 + .62 * Math.pow(Math.abs(v - .42) / .58, 1.7) + .06 * v,
  };
  const onda = i => 1 - Math.abs((i % POR_DOBLEZ) / POR_DOBLEZ * 2 - 1) * 2;

  function crearGeometria() {
    const g = new THREE.BufferGeometry(), total = (COLUMNAS + 1) * (FILAS + 1), caras = [], datos = new Float32Array(total * 3);
    for (let i = 0; i < COLUMNAS; i++) for (let j = 0; j < FILAS; j++) {
      const a = i * (FILAS + 1) + j, b = a + FILAS + 1;
      caras.push(a, a + 1, b, b, a + 1, b + 1);
    }
    for (let i = 0, n = 0; i <= COLUMNAS; i++) for (let j = 0; j <= FILAS; j++, n += 3) datos.set([i / COLUMNAS, j / FILAS, onda(i)], n);
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(total * 3), 3));
    g.setAttribute('dato', new THREE.BufferAttribute(datos, 3));
    g.setIndex(caras);
    return g;
  }

  /**
   * Recoloca cada punto. `plisado`, `cierre` y `forma` van de 0 a 1; `perfil(v)` da el radio de arriba abajo.
   * Al cerrar, el largo del papel se conserva: solo cambia el radio con el que se curva.
   */
  function doblar(g, { plisado, cierre, forma, perfil }) {
    const p = g.attributes.position.array, vuelta = Math.max(cierre, .0001);
    const radios = Array.from({ length: FILAS + 1 }, (_, j) => TUBO + (perfil(j / FILAS) - TUBO) * forma);
    for (let i = 0, n = 0; i <= COLUMNAS; i++) {
      const angulo = (i / COLUMNAS - .5) * Math.PI * 2 * vuelta, seno = Math.sin(angulo), coseno = Math.cos(angulo), diente = onda(i) * plisado;
      for (let j = 0; j <= FILAS; j++, n += 3) {
        const radio = radios[j] / vuelta, r = radio + diente * (.05 + radios[j] * .022);
        p[n] = r * seno * (1 - plisado * .12 * (1 - cierre));
        p[n + 1] = ALTO * (.5 - j / FILAS);
        p[n + 2] = r * coseno - radio + radios[j] * cierre;
      }
    }
    g.attributes.position.needsUpdate = true;
    g.computeVertexNormals();
  }

  const VERTICE = `
    attribute vec3 dato; varying vec3 vN, vP, vDato, vOjo;
    void main() { vDato = dato; vP = position; vec4 m = modelMatrix * vec4(position, 1.); vN = mat3(modelMatrix) * normal; vOjo = cameraPosition - m.xyz; gl_Position = projectionMatrix * viewMatrix * m; }`;
  // De día el papel refleja; de noche deja pasar la luz de la bombilla, más donde hay una sola capa.
  const FRAGMENTO = `
    uniform vec3 papel; uniform float luz, cierre; varying vec3 vN, vP, vDato, vOjo;
    float azar(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    float fibra(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(azar(i), azar(i + vec2(1, 0)), f.x), mix(azar(i + vec2(0, 1)), azar(i + vec2(1, 1)), f.x), f.y); }
    void main() {
      vec3 n = normalize(vN), ojo = normalize(vOjo); if (dot(n, ojo) < 0.) n = -n;
      float grano = fibra(vDato.xy * vec2(900., 60.)) * .5 + fibra(vDato.xy * vec2(260., 420.)) * .5;
      float dia = .34 + .72 * max(dot(n, normalize(vec3(-.65, .55, .7))), 0.) + .16 * max(n.y, 0.);
      vec3 reflejo = papel * dia * (.95 + grano * .09) * mix(1., .22, luz);
      float cerca = 1. / (.34 + dot(vP - vec3(0., -.12, 0.), vP - vec3(0., -.12, 0.)) * .62);
      float capa = mix(1.25, .5, smoothstep(.45, 1., abs(vDato.z))), canto = pow(max(dot(n, ojo), 0.), .7);
      vec3 calida = pow(papel, vec3(1.35)) * vec3(1., .74, .42) + vec3(.30, .15, .035);
      vec3 brillo = calida * cerca * capa * (.42 + canto * .75) * (.82 + grano * .34) * luz * mix(.25, 1., cierre);
      vec3 c = reflejo + brillo; c = c / (1. + max(c - .75, 0.) * .55);
      gl_FragColor = vec4(c, 1.);
      #include <encodings_fragment>
    }`;
  const crearMaterial = () => new THREE.ShaderMaterial({ vertexShader: VERTICE, fragmentShader: FRAGMENTO, side: THREE.DoubleSide, uniforms: { papel: { value: new THREE.Color('#F3E6CC') }, luz: { value: 0 }, cierre: { value: 1 } } });

  /** La pared detrás: recibe el charco de luz y las rayas del plisado. */
  const crearPared = () => new THREE.ShaderMaterial({
    depthWrite: false, uniforms: { luz: { value: 0 }, tono: { value: new THREE.Color('#FFB45C') }, centro: { value: new THREE.Vector2() }, dia: { value: new THREE.Color('#C4D0DA') }, noche: { value: new THREE.Color('#18162B') } },
    vertexShader: 'varying vec2 vP; void main() { vec4 m = modelMatrix * vec4(position, 1.); vP = m.xy; gl_Position = projectionMatrix * viewMatrix * m; }',
    fragmentShader: `
      uniform float luz; uniform vec3 tono, dia, noche; uniform vec2 centro; varying vec2 vP;
      float cono(vec2 d, float abre) { float a = abs(d.x) / (abs(d.y) * abre + .55); return smoothstep(1.35, .5, a); }
      void main() {
        vec2 d = vP - centro; float r = length(d), giro = atan(d.x, d.y);
        float aura = exp(-r * .52) * .72, abajo = cono(d + vec2(0., .4), .95) * step(d.y, 0.) * smoothstep(-.5, -2., d.y) * exp(-abs(d.y + 1.6) * .42) * .55;
        float arriba = cono(d, .62) * smoothstep(.6, 1.9, d.y) * exp(-abs(d.y - 1.4) * .6) * .5;
        float rayas = 1. + .07 * sin(giro * 48.) * smoothstep(1.2, 2.6, r) * exp(-r * .2);
        float sombra = exp(-dot(d - vec2(.75, -.45), (d - vec2(.75, -.45)) * vec2(1.1, .6)) * .5) * .16 * (1. - luz);
        vec3 c = mix(dia * (1. - sombra), noche + tono * (aura + abajo + arriba) * rayas * .62, luz);
        c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) * .006;
        gl_FragColor = vec4(c, 1.);
        #include <encodings_fragment>
      }`,
  });
  return { FORMAS, ALTO, crearGeometria, doblar, crearMaterial, crearPared };
})();
