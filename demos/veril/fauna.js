// Lo que vive en el agua: dos cardúmenes, una manta, el cabo y las motas. Los metros del mundo son metros de verdad.
const Fauna = (() => {
  const BRUMA = `
    ${Agua.COLOR_AGUA}
    vec3 conBruma(vec3 c, float m, float lejos) { return mix(c, colorAgua(max(m, 0.)), 1. - exp(-max(lejos - 5., 0.) * .07)); }`;
  const FRAGMENTO = `
    precision highp float; varying vec3 vN; varying float vM, vLejos, vPanza;
    uniform vec3 lomo, panza; uniform float brillo, velo; ${BRUMA}
    void main() {
      vec3 n = normalize(vN) * (gl_FrontFacing ? 1. : -1.);
      float luz = .5 + 1.05 * max(n.y, 0.) + .2 * max(-n.x, 0.);
      vec3 c = mix(lomo, panza, vPanza) * luz + brillo * pow(max(dot(n, normalize(vec3(.35, .55, .75))), 0.), 14.);
      c *= exp(-max(vM, 0.) * vec3(.045, .012, .005));       // el agua se come el rojo
      c = conBruma(c, vM, vLejos);
      // En el móvil el texto va encima: ahí los peces se quedan en sombra.
      gl_FragColor = vec4(mix(c, colorAgua(max(vM, 0.)), velo > 0. ? .86 * smoothstep(velo, velo * 1.3, gl_FragCoord.y) : 0.), 1.);
      #include <encodings_fragment>
    }`;
  const FINAL = 'vM = -mundo.y; vec4 ojo = viewMatrix * vec4(mundo, 1.); vLejos = -ojo.z; gl_Position = projectionMatrix * ojo;';

  const PEZ = `
    attribute vec4 orbita; attribute vec2 extra; uniform float t, hondo, ancho; uniform vec2 susto;
    varying vec3 vN; varying float vM, vLejos, vPanza;
    vec3 sitio(float a) {
      float r = orbita.y * (1. + .16 * sin(a * 2. + orbita.x));
      return vec3(cos(a) * r * ancho + 2.3, -hondo + orbita.z + sin(a * 1.5 + orbita.x * .3) * .7, sin(a) * r * .8 - 2.6);
    }
    void main() {
      float a = orbita.x + t * orbita.w;
      vec3 aqui = sitio(a), rumbo = normalize(sitio(a + .04) - aqui);
      vec2 huir = aqui.xy - susto; aqui.xy += normalize(huir + .001) * 1.5 * exp(-dot(huir, huir) * .55);
      vec3 lado = normalize(cross(vec3(0, 1, 0), rumbo)), arriba = cross(rumbo, lado);
      vec3 p = position * extra.x;
      p.z += sin(t * 11. + extra.y + position.x * 6.) * .055 * extra.x * smoothstep(.25, -.6, position.x);
      vec3 mundo = aqui + rumbo * p.x + arriba * p.y + lado * p.z;
      vN = normalize(rumbo * normal.x + arriba * normal.y + lado * normal.z);
      vPanza = smoothstep(.06, -.08, position.y); ${FINAL}
    }`;

  /** Cuerpo de pez: un huso aplastado con su cola. */
  function formaPez() {
    const cuerpo = new THREE.SphereGeometry(.5, 14, 10), p = cuerpo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), fino = x < 0 ? 1 + x * 1.5 : 1;
      p.setXYZ(i, x, p.getY(i) * .4 * Math.max(fino, .22), p.getZ(i) * .17 * Math.max(fino, .12));
    }
    cuerpo.computeVertexNormals();
    const base = cuerpo.toNonIndexed(), cola = [-.42, 0, 0, -.72, .2, 0, -.62, 0, 0, -.42, 0, 0, -.62, 0, 0, -.72, -.2, 0];
    const unir = (nombre, extra) => new THREE.Float32BufferAttribute([...base.attributes[nombre].array, ...extra], 3);
    const g = new THREE.InstancedBufferGeometry();
    g.setAttribute('position', unir('position', cola));
    g.setAttribute('normal', unir('normal', cola.map((_, i) => i % 3 === 2 ? 1 : 0)));
    return g;
  }

  function cardumen(cuantos, { hondo, radio, talla, lomo, panza, ancho }) {
    const g = formaPez(), orbita = [], extra = [];
    for (let i = 0; i < cuantos; i++) {
      const capa = Math.random();
      orbita.push(Math.random() * 6.283, radio * (.55 + capa * .6), (Math.random() + Math.random() - 1) * 1.7, .3 - capa * .1);
      extra.push(talla * (.75 + Math.random() * .5), Math.random() * 6.283);
    }
    g.setAttribute('orbita', new THREE.InstancedBufferAttribute(new Float32Array(orbita), 4));
    g.setAttribute('extra', new THREE.InstancedBufferAttribute(new Float32Array(extra), 2));
    g.instanceCount = cuantos;
    const malla = new THREE.Mesh(g, pintura(PEZ, { lomo, panza, brillo: .9 }, { hondo: { value: hondo }, ancho: { value: ancho }, susto: { value: new THREE.Vector2(99, 99) } }));
    malla.frustumCulled = false;
    return malla;
  }

  const VELO = { value: 0 }; // altura en píxeles desde la que manda el texto; 0 = sin velo
  const pintura = (vertexShader, { lomo, panza, brillo }, mas = {}) => new THREE.ShaderMaterial({
    vertexShader, fragmentShader: FRAGMENTO, side: THREE.DoubleSide,
    uniforms: { t: { value: 0 }, lomo: { value: new THREE.Color(lomo) }, panza: { value: new THREE.Color(panza) }, brillo: { value: brillo }, velo: VELO, ...mas },
  });

  const MANTA = `
    uniform float t; varying vec3 vN; varying float vM, vLejos, vPanza;
    vec3 aletear(vec3 p) { float x = abs(p.x); p.y += sin(t * 1.5 - x * .9) * x * x * .13; return p; }
    void main() {
      vec3 p = aletear(position), e = vec3(.03, 0, 0);
      vec3 dx = aletear(position + e) - aletear(position - e);
      vec3 n = normalize(normal - normalize(dx) * dot(normal, normalize(dx)));
      vec3 mundo = (modelMatrix * vec4(p, 1.)).xyz; vN = mat3(modelMatrix) * n;
      vPanza = step(normal.y, 0.) * .95; ${FINAL}
    }`;

  /** La manta sale de una rejilla: el borde de ataque, el de salida y el grosor son tres curvas. */
  function manta() {
    const A = 72, L = 22, puntos = [], caras = [];
    for (const cara of [1, -1]) for (let i = 0; i <= A; i++) for (let j = 0; j <= L; j++) {
      const u = i / A * 2 - 1, k = Math.abs(u), v = j / L;
      const frente = -1 + 1.15 * Math.pow(k, 1.55) + .16 * Math.exp(-Math.pow((k - .13) / .05, 2)) * -1, atras = .85 - .75 * Math.pow(k, .55) + .26 * Math.pow(k, 4);
      const grueso = .23 * Math.pow(1 - k, 1.5) * Math.pow(Math.sin(Math.PI * Math.min(v * .96 + .02, 1)), .7);
      puntos.push(u * 2.7, cara * grueso, frente + (Math.max(atras, frente) - frente) * v);
    }
    const fila = L + 1, mitad = (A + 1) * fila;
    for (const c of [0, 1]) for (let i = 0; i < A; i++) for (let j = 0; j < L; j++) {
      const a = c * mitad + i * fila + j, b = a + fila;
      caras.push(...(c ? [a, b, a + 1, b, b + 1, a + 1] : [a, a + 1, b, b, a + 1, b + 1]));
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(puntos, 3)); g.setIndex(caras); g.computeVertexNormals();
    const material = pintura(MANTA, { lomo: '#24425A', panza: '#DCE8EC', brillo: .25 }), grupo = new THREE.Group();
    const cola = new THREE.Mesh(new THREE.CylinderGeometry(.03, .006, 2.3, 8).rotateX(Math.PI / 2).translate(0, 0, 1.9), material);
    grupo.add(new THREE.Mesh(g, material), cola);
    return { grupo, material };
  }

  const LISO = 'varying vec3 vN; varying float vM, vLejos, vPanza; void main() { vec3 mundo = (modelMatrix * vec4(position, 1.)).xyz; vN = mat3(modelMatrix) * normal; vPanza = 0.; ' + FINAL + ' }';

  /** El cabo de descenso, con una marca cada cinco metros y el plato abajo. */
  function cabo() {
    const grupo = new THREE.Group(), blanco = pintura(LISO, { lomo: '#F4F1E6', panza: '#fff', brillo: .1 }), naranja = pintura(LISO, { lomo: '#FF6A00', panza: '#fff', brillo: .2 });
    const poner = (g, m, y) => { const malla = new THREE.Mesh(g, m); malla.position.y = y; grupo.add(malla); };
    poner(new THREE.CylinderGeometry(.028, .028, 31.4, 10), blanco, -15.4);
    for (let m = 5; m <= 25; m += 5) poner(new THREE.CylinderGeometry(.1, .1, .34, 20), naranja, -m);
    poner(new THREE.CylinderGeometry(.75, .75, .06, 48), blanco, -30.4);
    poner(new THREE.CylinderGeometry(.16, .24, .5, 24), naranja, -30.8);
    grupo.position.set(2.1, 0, -.5);
    return grupo;
  }

  /** Motas en suspensión: dan la sensación de bajar. */
  function motas(cuantas) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: cuantas * 3 }, () => Math.random()), 3));
    const material = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, prof: { value: 0 } },
      vertexShader: `uniform float t, prof; varying float v; void main() {
        vec3 p = vec3(position.x * 20. - 10. + sin(t * .3 + position.y * 40.) * .25, 0., position.z * 11. - 6.);
        p.y = -prof + mod(position.y * 14. - t * .1 + prof, 14.) - 7.;
        v = (.25 + position.x * .5) * step(p.y, -.2);
        vec4 ojo = viewMatrix * vec4(p, 1.); gl_PointSize = min(30. / -ojo.z, 9.); gl_Position = projectionMatrix * ojo; }`,
      fragmentShader: 'varying float v; void main() { float d = length(gl_PointCoord - .5); gl_FragColor = vec4(.8, .95, 1., smoothstep(.5, .1, d) * v * .55); }',
    });
    const nube = new THREE.Points(g, material);
    nube.frustumCulled = false;
    return nube;
  }

  return { cardumen, manta, cabo, motas, VELO };
})();
