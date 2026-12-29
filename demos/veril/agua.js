// El agua: un plano a pantalla completa que sabe a qué profundidad está cada píxel.
const Agua = (() => {
  // El mismo color para el fondo y para la bruma que se come a los peces.
  const COLOR_AGUA = `
    vec3 colorAgua(float m) {
      vec3 c = mix(vec3(.012,.19,.25), vec3(.006,.105,.19), smoothstep(0., 9., m));
      c = mix(c, vec3(.003,.042,.105), smoothstep(8., 20., m));
      return mix(c, vec3(.0015,.012,.038), smoothstep(18., 31., m));
    }`;
  const RUIDO = `
    float azar(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float ruido(vec2 p) {
      vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
      return mix(mix(azar(i), azar(i + vec2(1, 0)), f.x), mix(azar(i + vec2(0, 1)), azar(i + vec2(1, 1)), f.x), f.y);
    }
    float olas(vec2 p, float t) {
      float suma = 0.; mat2 giro = mat2(.8, .6, -.6, .8);
      for (int i = 0; i < 3; i++) { p = giro * p * 1.7 + t * .3; suma = max(suma, 1. - abs(ruido(p + suma * .7) * 2. - 1.)); }
      return pow(suma, 9.);
    }`;
  const FRAGMENTO = `
    precision highp float;
    uniform float t, prof, alto; uniform vec2 lado, sol; varying vec2 uv2;
    ${COLOR_AGUA} ${RUIDO}
    float rayos(vec2 p, float m) {
      vec2 d = p - sol; float a = atan(d.x, -d.y);
      float r = ruido(vec2(a * 9., t * .16)) * .6 + ruido(vec2(a * 23. + 4., t * .26)) * .4;
      return pow(r, 2.6) * smoothstep(1.25, .1, abs(a)) * exp(-m * .08) * 1.25;
    }
    void main() {
      vec2 p = (uv2 - .5) * vec2(lado.x / lado.y, 1.);
      float m = prof - p.y * alto;                         // metros bajo la superficie
      vec3 c = colorAgua(max(m, 0.));
      c += vec3(.55, .85, .80) * rayos(p, max(m, 0.)) * .55;
      float halo = exp(-length((p - sol) * vec2(.8, 1.2)) * 2.6) * exp(-prof * .1);
      c += vec3(.75, .95, .85) * halo * .55;
      if (m < 1.1) {                                       // el techo de olas, visto desde abajo
        float cerca = 1. / max(m + .32, .14), cielo = smoothstep(.02, -.3, m);
        vec2 q = vec2(p.x * cerca * 3.2, cerca * 2.4);
        float brillo = olas(q, t);
        vec3 techo = mix(mix(vec3(.02, .30, .36), vec3(.75, 1., .92), brillo), vec3(.30, .72, .74), cielo);
        c = mix(c, techo, smoothstep(1.1, -.1, m) * .85);
      }
      float duna = 31.7 + ruido(vec2(p.x * 1.6, 3.)) * .9;
      if (m > duna) {                                      // la arena del fondo
        float lejos = m - duna, onda = sin((m * 9. + ruido(vec2(p.x * 5., m * 2.)) * 5.)) * .5 + .5;
        c = mix(c, vec3(.030, .062, .092) * (.7 + onda * .35) + ruido(uv2 * lado * .5) * .012, smoothstep(0., .5, lejos));
      }
      c *= 1. - smoothstep(.12, -.42, p.x / (lado.x / lado.y)) * .45;   // más calma detrás del texto
      gl_FragColor = vec4(c, 1.);
      #include <encodings_fragment>
    }`;

  function crear() {
    const uniforms = { t: { value: 0 }, prof: { value: 0 }, alto: { value: 8.4 }, lado: { value: new THREE.Vector2(1, 1) }, sol: { value: new THREE.Vector2(.34, .7) } };
    const material = new THREE.ShaderMaterial({
      uniforms, fragmentShader: FRAGMENTO, depthTest: false, depthWrite: false,
      vertexShader: 'varying vec2 uv2; void main() { uv2 = uv; gl_Position = vec4(position.xy, 1., 1.); }',
    });
    const plano = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    plano.frustumCulled = false; plano.renderOrder = -10;
    return { plano, uniforms };
  }
  return { crear, COLOR_AGUA };
})();
