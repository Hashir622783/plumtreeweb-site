// The plum tree world behind the homepage: one tree on a hill, drawn live with three.js.
// World(canvas) resolves to { set(state), plums(n), spin(dx), gust(x, y), draw(), run(bool) }.
// The page only says what it wants to see ({ season, dusk, dist, ... }); the world glides there by itself.
window.World = async (canvas, opt = {}) => {
  const base = opt.base || "world/", calm = matchMedia("(prefers-reduced-motion: reduce)").matches, small = matchMedia("(max-width: 760px)").matches;
  const T = THREE, bin = fetch(base + "tree.bin").then(r => r.arrayBuffer()), pic = src => new T.TextureLoader().loadAsync(base + src);
  const [buf, cards, shade] = await Promise.all([bin, pic("cards.webp"), pic("shade.webp")]);
  const gl = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  gl.outputColorSpace = T.LinearSRGBColorSpace; gl.info.autoReset = false;
  [cards, shade].forEach(t => { t.colorSpace = T.NoColorSpace; }); cards.flipY = false; cards.anisotropy = 4; shade.flipY = false;

  const breathe = () => new Promise(f => setTimeout(f)); // the page may answer a click between two heavy steps

  /* Unpack the tree */
  const hl = new DataView(buf).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl))), at = 4 + hl;
  const arr = (k, A, n) => new A(buf, at + H[k][0], H[k][1] * n);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, .1, 400), rgb = h => new T.Color().setStyle(h, T.LinearSRGBColorSpace);

  /* Four lights of the day. Every colour is a shade of blossom, plum or golden plum. */
  const DAY = {
    dawn:   { top: "#2f0a21", mid: "#7c335b", low: "#f2a59d", glow: "#ffcf73", lit: "#fff3f2", dark: "#6e2c57", rim: "#ffbe5c", soil: "#3d0f2b", grass: "#a04a70", far: "#b9688a", sun: [.46, .135, -1], str: 1 },
    winter: { top: "#43213b", mid: "#7d5671", low: "#d9bccb", glow: "#fbeef0", lit: "#f6ecf0", dark: "#7d5a75", rim: "#f3dfe4", soil: "#8c6a80", grass: "#d9c1cd", far: "#bfa0b2", sun: [.5, .3, -1], str: .5 },
    spring: { top: "#5b1f44", mid: "#b8647f", low: "#f8cfd0", glow: "#fff0c9", lit: "#fff8f6", dark: "#b0678c", rim: "#ffe2b0", soil: "#6d2a4d", grass: "#d2809c", far: "#e8b0bf", sun: [.5, .42, -1], str: .75 },
    summer: { top: "#6b2350", mid: "#cf6f86", low: "#fbcf9c", glow: "#ffd98a", lit: "#ffd6d0", dark: "#4d1537", rim: "#ff9f6e", soil: "#4b1534", grass: "#a34a6c", far: "#cb7486", sun: [.55, .34, -1], str: .9 },
    autumn: { top: "#43102f", mid: "#a8445c", low: "#f7b25f", glow: "#ffca55", lit: "#f7b9a4", dark: "#34091f", rim: "#ffb03c", soil: "#3c0f2a", grass: "#a4504f", far: "#b7585f", sun: [.5, .12, -1], str: 1.1 },
    night:  { top: "#1d0514", mid: "#3a0d29", low: "#6b2850", glow: "#d68aa0", lit: "#a5688e", dark: "#260a1e", rim: "#f0a8b8", soil: "#210716", grass: "#5a1f42", far: "#4a1737", sun: [-.42, .5, -1], str: .45 },
  };
  Object.values(DAY).forEach(d => { for (const k in d) if (typeof d[k] === "string") d[k] = rgb(d[k]); d.sun = new T.Vector3(...d.sun).normalize(); });
  const U = { time: { value: 0 }, sunDir: { value: DAY.dawn.sun.clone() }, str: { value: 1 }, yaw: { value: 0 }, blossom: { value: 1 }, leaf: { value: 0 }, fruit: { value: 0 }, ptr: { value: new T.Vector3(0, -99, 0) }, push: { value: 0 }, wind: { value: 1 }, lamp: { value: 0 }, cards: { value: cards }, shade: { value: shade }, res: { value: new T.Vector2(1, 1) } };
  for (const k of ["top", "mid", "low", "glow", "lit", "dark", "rim", "soil", "grass", "far"]) U[k] = { value: DAY.dawn[k].clone() };
  const HEAD = `uniform float time, str, yaw, wind, push, lamp; uniform vec3 sunDir, top, mid, low, glow, lit, dark, rim, soil, grass, far, ptr;
    mat2 turn(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
    float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
    float fbm(vec2 p) { float a = .5, s = 0.; for (int i = 0; i < 4; i++) { s += a * noise(p); p = p * 2.03 + 7.1; a *= .5; } return s; }
    float hill(vec2 p) { float r = dot(p, p); return -.0075 * r / (1. + r * .0011) + .10 * sin(p.x * .7 + 1.) * cos(p.y * .55) * smoothstep(1., 5., length(p)); }
    vec3 sky(vec3 d) {
      float y = max(d.y, 0.), a = max(dot(d, sunDir), 0.);
      vec3 c = mix(low, mid, smoothstep(0., .20, y)); c = mix(c, top, smoothstep(.13, .60, y));
      float cl = fbm(vec2(atan(d.x, -d.z) * 3.2 + time * .004, y * 13. - .4)); cl = smoothstep(.46, .82, cl) * smoothstep(.0, .06, y) * smoothstep(.62, .2, y);
      c = mix(c, mix(low, glow, a * a), cl * .55);
      c += glow * str * (pow(a, 6.) * .20 + pow(a, 60.) * .32 + pow(a, 900.) * .9); return c; }
    vec3 haze(vec3 c, vec3 wp, vec3 eye) { vec3 v = wp - eye; float d = length(v), a = max(dot(v / d, sunDir), 0.); float f = 1. - exp(-max(0., d - 9.) * .016); return mix(c, mix(far, low, .45) + glow * str * pow(a, 5.) * .28, clamp(f, 0., .96)); }`;
  const mat = (vs, fs, o = {}) => new T.ShaderMaterial({ uniforms: U, vertexShader: HEAD + vs, fragmentShader: HEAD + fs, ...o });

  await breathe();
  /* Sky */
  const dome = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: { ...U, inv: { value: new T.Matrix4() }, eye: { value: cam.position } }, depthWrite: false,
    vertexShader: "varying vec2 p; void main() { p = position.xy; gl_Position = vec4(position.xy, 1., 1.); }",
    fragmentShader: HEAD + "varying vec2 p; uniform mat4 inv; uniform vec3 eye; void main() { vec4 q = inv * vec4(p, 1., 1.); vec3 c = sky(normalize(q.xyz / q.w - eye)); gl_FragColor = vec4(c + (hash(gl_FragCoord.xy) - .5) / 160., 1.); }" }));
  dome.frustumCulled = false; dome.renderOrder = 9; /* drawn last, at the far end, so only the sky you can see is painted */ scene.add(dome);

  await breathe();
  /* Hills behind hills, each one paler */
  const ridge = (z, y, amp, k, s) => {
    const g = new T.PlaneGeometry(z * 3.4, 1, 150, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), up = p.getY(i) > 0; const n = Math.sin(x * s + k) * .5 + Math.sin(x * s * 2.3 + k * 3) * .28 + Math.sin(x * s * 5.1 + k * 7) * .1; p.setXYZ(i, x, up ? y + n * amp : -26, -z); } g.computeBoundingSphere();
    const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: { ...U, k: { value: k } , ty: { value: y } }, vertexShader: "varying vec3 wp; void main() { wp = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }",
      fragmentShader: HEAD + "varying vec3 wp; uniform float ty, k; void main() { vec3 d = normalize(wp - cameraPosition); float a = max(dot(d, sunDir), 0.); vec3 base = mix(mix(soil, far, .30 + k * .17), low, .06 + k * .13);  float mist = smoothstep(ty + 1.2, ty - 5. - k, wp.y); vec3 c = mix(base, mix(far, low, .62), mist * .85); c += glow * str * pow(a, 8.) * .30; gl_FragColor = vec4(c, 1.); }" })); m.renderOrder = 5 + z / 100; scene.add(m); };
  ridge(130, 7.5, 5.5, 3, .055); ridge(92, 2.5, 3.6, 2, .075); ridge(62, -1.2, 2.4, 1, .1); ridge(40, -3.4, 1.4, 0, .15);

  await breathe();
  /* The hill and its grass */
  const G = new T.PlaneGeometry(76, 60, 110, 90); G.rotateX(-Math.PI / 2); G.translate(0, 0, -4);
  const ground = new T.Mesh(G, mat("varying vec3 wp; void main() { wp = position; wp.y = hill(wp.xz); gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.); }",
    `varying vec3 wp; uniform sampler2D shade; uniform float blossom; void main() {
      vec2 q = turn(yaw) * wp.xz; float sh = texture2D(shade, wp.xz / 18. + .5).r * max(blossom, .35), n = fbm(wp.xz * 1.7), f = noise(wp.xz * 9.);
      vec3 c = mix(soil, grass, .30 + .55 * n); c *= .80 + .4 * f; c = mix(c, c * .52, sh * .8);
      float r = length(q - vec2(.2, .1)), sp = hash(floor(q * 15.)), dens = exp(-r * r * .10) * blossom; vec2 fq = fract(q * 15.) - .5; float pt = step(sp, dens * .62) * smoothstep(.34, .22, length(fq * vec2(1., 1.5) * turn(sp * 40.)));
      c = mix(c, lit * mix(vec3(.93, .70, .78), vec3(1.), noise(q * 21.)) * (1. - sh * .45), pt * .9);
      vec3 d = normalize(wp - cameraPosition); c += rim * str * pow(max(dot(d, sunDir), 0.), 4.) * .22 * (1. - sh); gl_FragColor = vec4(haze(c, wp, cameraPosition), 1.); }`)); ground.renderOrder = 3; scene.add(ground);
  const blades = small ? 5200 : 13000, bg = new T.InstancedBufferGeometry(); bg.setAttribute("position", new T.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, -.7, .5, 0, .7, .5, 0, 0, 1, 0]), 3)); bg.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4]);
  const bd = new Float32Array(blades * 4); let sd = 5; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < blades; i++) { const a = R() * 6.283, r = .25 + Math.pow(R(), .62) * 11.5; bd.set([Math.cos(a) * r * 1.35, Math.sin(a) * r + 1.6, .5 + R() * .9, R()], i * 4); }
  bg.setAttribute("b", new T.InstancedBufferAttribute(bd, 4)); bg.instanceCount = blades;
  const lawn = new T.Mesh(bg, mat(`attribute vec4 b; varying float h, rnd; varying vec3 wp; void main() { h = position.y; rnd = b.w; float a = b.w * 6.28; vec3 c = vec3(b.x, hill(b.xy), b.y); float w = (noise(c.xz * .5 + time * .55) - .4) * wind;
      vec3 p = c + vec3(cos(a) * position.x * .017, position.y * b.z * .27, sin(a) * position.x * .017); p.xz += (vec2(.26, .08) * w + vec2(cos(a * 3.), sin(a * 3.)) * .07) * position.y * position.y * b.z; wp = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
    `varying float h, rnd; varying vec3 wp; uniform sampler2D shade; uniform float blossom; void main() { float sh = texture2D(shade, wp.xz / 18. + .5).r * max(blossom, .35); vec3 c = mix(soil * .9, mix(grass, lit, .10 + .22 * rnd), h * .85 + .1); c = mix(c, c * .5, sh * .75); vec3 d = normalize(wp - cameraPosition); c += rim * str * h * (.10 + pow(max(dot(d, sunDir), 0.), 3.) * .5) * (1. - sh * .8); gl_FragColor = vec4(haze(c, wp, cameraPosition), 1.); }`, { side: T.DoubleSide }));
  lawn.frustumCulled = false; scene.add(lawn);

  await breathe();
  /* Trunk and branches */
  const S = H.s, wood = new T.BufferGeometry(); wood.setAttribute("position", new T.BufferAttribute(arr("v", Int16Array, 3), 3, true)); wood.setAttribute("normal", new T.BufferAttribute(arr("n", Int8Array, 3), 3, true)); wood.setAttribute("uv", new T.BufferAttribute(arr("u", Int16Array, 2), 2)); wood.setIndex(new T.BufferAttribute(arr("f", Uint16Array, 1), 1));
  const SWAY = `vec3 sway(vec3 p) { float k = smoothstep(1.2, 6., p.y); p.x += (sin(time * .8 + p.z * .4) * .05 + sin(time * 1.7 + p.y) * .015) * k * wind; p.z += cos(time * .65 + p.x * .4) * .035 * k * wind; return p; }`;
  const trunk = new T.Mesh(wood, mat(`${SWAY} varying vec3 wp, nn; varying vec2 vu; void main() { vec3 p = position * ${S.toFixed(1)}; p.xz = turn(-yaw) * p.xz; nn = normal; nn.xz = turn(-yaw) * nn.xz; vu = uv / 256.; p = sway(p); wp = p; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
    `varying vec3 wp, nn; varying vec2 vu; uniform float blossom, leaf; void main() { vec3 n = normalize(nn), d = normalize(wp - cameraPosition);
      float b = fbm(vec2(vu.x * 7., vu.y * 1.5)), cr = smoothstep(.42, .62, fbm(vec2(vu.x * 15., vu.y * 3.2) + b * 2.2)), len = noise(vec2(vu.x * 4., vu.y * 26.)); n = normalize(n + vec3(b - .5, 0., cr - .5) * .7);
      float df = max(dot(n, sunDir), 0.), up = .5 + .5 * n.y, cover = max(blossom, leaf) * smoothstep(1.7, 3.4, wp.y); vec3 bark = mix(soil * .55, mix(soil, grass, .45), cr * .75 + len * .16);
      vec3 c = bark * (mix(dark, lit, up * .7) * 1.05 + lit * df * .9 * str) * (1. - cover * .42); float ed = pow(1. - max(dot(-d, n), 0.), 3.); c += rim * str * ed * (.18 + .9 * pow(max(dot(d, sunDir), 0.), 3.)); c *= mix(.62, 1., smoothstep(-.1, .7, wp.y)); gl_FragColor = vec4(haze(c, wp, cameraPosition), 1.); }`));
  trunk.frustumCulled = false; trunk.renderOrder = 2; scene.add(trunk);

  await breathe();
  /* Blossom, then dark plum leaves: photographs of real-looking clusters that always face you */
  const n = H.c[1], quad = new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]);
  const tufts = [["c", Int16Array, 3], ["cn", Int8Array, 3], ["ca", Uint8Array, 4]].map(([k, A, size]) => { const src = arr(k, A, size), a = new T.InstancedBufferAttribute(src.slice(), size, true); a.setUsage(T.DynamicDrawUsage); return [k, a, size, src]; });
  // The clusters nearest to you go first, so the ones behind them cost nothing. Sorted again whenever the tree has turned a little
  const near = new Float32Array(n), rank = Uint16Array.from({ length: n }, (_, i) => i); let faced = null;
  const arrange = yaw => { if (faced !== null && Math.abs(yaw - faced) < .3) return; faced = yaw; const s = tufts[0][3], cy = Math.cos(yaw), sy = Math.sin(yaw); for (let i = 0; i < n; i++) near[i] = s[i * 3 + 2] * cy + s[i * 3] * sy; rank.sort((a, b) => near[b] - near[a]);
    for (const [, a, size, src] of tufts) { const out = a.array; for (let i = 0, o = 0; i < n; i++) for (let j = 0, k = rank[i] * size; j < size; j++) out[o++] = src[k++]; a.needsUpdate = true; } };
  const cloud = kind => {
    const g = new T.InstancedBufferGeometry(); g.setAttribute("position", new T.BufferAttribute(quad, 3)); g.setIndex([0, 1, 2, 2, 1, 3]);
    for (const [k, a, size] of tufts) g.setAttribute(k, a); g.instanceCount = n;
    const m = new T.Mesh(g, mat(`${SWAY} attribute vec3 c, cn; attribute vec4 ca; varying vec2 vu, lo; varying vec3 nn, wp; varying float ao, sd; uniform float blossom, leaf; void main() {
        vec3 p = c * ${S.toFixed(1)}; p.xz = turn(-yaw) * p.xz; nn = cn; nn.xz = turn(-yaw) * nn.xz; ao = ca.x; sd = ca.w; p = sway(p);
        float g = ${kind ? "clamp((leaf * 1.35 - (1. - ca.z)) / .35, 0., 1.)" : "clamp((blossom * 1.35 - ca.z) / .35, 0., 1.)"}; g = g * g * (3. - 2. * g);
        vec3 away = p - ptr; float near = exp(-dot(away, away) * 1.5) * push; p += normalize(away + .001) * near * .28;
        float a = sd * 6.283 + sin(time * 1.3 + sd * 40.) * .06 * wind + near * 1.1, s = (ca.y + .5) * ${kind ? ".42" : ".43"} * g; vec2 q = turn(a) * position.xy * s; lo = position.xy;
        vec4 v = viewMatrix * vec4(p, 1.); v.xy += q; v.z += .12 * g; wp = p + vec3(0., q.y, 0.); float cell = floor(sd * ${kind ? "1.999" : "2.999"}); vu = vec2((position.x * .5 + .5 + cell) / 3., (.5 - position.y * .5 + ${kind ? "1." : "0."}) / 2.); if (g < .01) v = vec4(0., 0., 9., 1.); gl_Position = projectionMatrix * v; }`,
      `varying vec2 vu, lo; varying vec3 nn, wp; varying float ao, sd; uniform sampler2D cards; void main() { vec4 t = texture2D(cards, vu); float w = fwidth(t.a) + .001; t.a = clamp((t.a - .42) / w + .5, 0., 1.); if (t.a < .02) discard;
        vec3 n = normalize(nn + vec3(lo.x, lo.y, .6) * .16), d = normalize(wp - cameraPosition); float df = smoothstep(-.45, .95, dot(n, normalize(sunDir + vec3(0., .55, .35)))), back = pow(max(dot(d, sunDir), 0.), 4.);
        float g = dot(t.rgb, vec3(.3, .5, .2)); vec3 k = ${kind ? "mix(t.rgb, vec3(.40, .085, .30) * (.35 + g * 2.6), .74) * 1.42" : "mix(t.rgb, vec3(g), .12) * 1.10"}; vec3 li = mix(dark, lit, smoothstep(.05, 1., df * .72 + ao * .40)) * mix(.55, 1.08, ao);
        vec3 c = k * li; c += k * rim * str * (back * (.35 + .65 * ao) * ${kind ? "1.1" : ".85"} + .10 * df * ao); c += rim * lamp * .10 * ao; float mx = max(c.r, max(c.g, c.b)); if (mx > .74) c *= (.74 + .25 * (1. - exp(-(mx - .74) * 2.2))) / mx; gl_FragColor = vec4(haze(c, wp, cameraPosition), t.a); }`, { alphaToCoverage: true, side: T.DoubleSide }));
    m.frustumCulled = false; m.renderOrder = 1; scene.add(m); return m;
  };
  const petals = cloud(0), leaves = cloud(1);

  await breathe();
  /* Golden plums, and the glow they get after dark */
  const np = H.p[1], pp = arr("p", Int16Array, 3), order = new Float32Array(np), pop = new Float32Array(np); { // the first plums to light up are the ones facing you at the form (yaw .95)
    const z = i => pp[i * 3 + 2] * Math.cos(.95) + pp[i * 3] * Math.sin(.95), rank = [...Array(np).keys()].map(i => [i, z(i) / 32767 * 1.6 + (i * 37 % np) / np * .5]).sort((a, b) => b[1] - a[1]); rank.forEach(([i], k) => { order[i] = k; }); }
  const fruit = (geo, vs, fs, o, ro = 1) => { const g = new T.InstancedBufferGeometry(); g.setAttribute("position", geo.attributes.position); g.setAttribute("normal", geo.attributes.normal); if (geo.index) g.setIndex(geo.index); g.setAttribute("c", new T.InstancedBufferAttribute(pp, 3, true)); const pa = new T.InstancedBufferAttribute(pop, 1); pa.setUsage(T.DynamicDrawUsage); g.setAttribute("pop", pa); g.instanceCount = np; const m = new T.Mesh(g, mat(vs, fs, o)); m.frustumCulled = false; m.renderOrder = ro; scene.add(m); return m; };
  const PV = `${SWAY} attribute vec3 c; attribute float pop; varying vec3 nn, wp; varying vec2 lo; vec3 where() { vec3 p = c * ${S.toFixed(1)}; p.xz = turn(-yaw) * p.xz; p = sway(p); p.x += sin(time * 1.4 + c.x * 50.) * .02 * wind; return p + normalize(p - vec3(0., 3.4, 0.)) * .42 * lamp; }`;
  const ball = fruit(new T.SphereGeometry(.125, 18, 14), PV + "void main() { nn = normal; vec3 q = position * vec3(1., 1.12, 1.); q *= 1. + .25 * lamp; q *= 1. - .10 * exp(-pow(abs(atan(position.x, position.z)) * 3., 2.)); wp = where() + q * pop; lo = vec2(0.); gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.); }",
    "varying vec3 nn, wp; varying vec2 lo; void main() { vec3 n = normalize(nn), d = normalize(wp - cameraPosition); float df = smoothstep(-.6, 1., dot(n, normalize(sunDir + vec3(-.3, .5, 1.1)))), f = pow(1. - max(dot(-d, n), 0.), 2.6); vec3 c = mix(vec3(.62, .20, .12), vec3(1., .74, .24), df); c = mix(c, vec3(.80, .22, .26), smoothstep(.2, -.9, n.y + n.x * .4) * .45); c += vec3(1., .93, .78) * pow(max(dot(reflect(d, n), normalize(vec3(-.35, .7, .75))), 0.), 26.) * .75; c += rim * f * .55 * str + vec3(1., .62, .18) * lamp * .1; c = mix(c, vec3(1., .72, .26) * (.80 + .34 * df) + vec3(.16, .15, .10) * pow(max(dot(reflect(d, n), normalize(vec3(-.35, .7, .75))), 0.), 14.), lamp * .86); gl_FragColor = vec4(c, 1.); }", {});
  const halo = fruit(new T.PlaneGeometry(1, 1), PV + "void main() { nn = normal; lo = position.xy * 2.; wp = where(); vec4 v = viewMatrix * vec4(wp, 1.); v.xy += position.xy * 1.9 * pop; vec4 near = projectionMatrix * vec4(v.xy, v.z + .5, 1.); gl_Position = projectionMatrix * v; gl_Position.z = near.z / near.w * gl_Position.w; }",
    "varying vec3 nn, wp; varying vec2 lo; void main() { float r = length(lo), a = pow(max(0., 1. - r), 2.2) * lamp * smoothstep(.10, .24, r); gl_FragColor = vec4(vec3(1., .66, .26) * a * .62, 0.); }", { transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, }, 5);

  await breathe();
  /* An orchard in the distance: small pictures of this same tree */
  const snap = new T.WebGLRenderTarget(320, 320, { samples: 4, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }), oc = new T.OrthographicCamera(-4.9, 4.9, 6.9, -.35, .1, 60); oc.position.set(0, 1.2, 20); oc.lookAt(0, 1.2, 0);
  const grove = new T.InstancedBufferGeometry(); grove.setAttribute("position", new T.BufferAttribute(new Float32Array([-.68, 0, 0, .68, 0, 0, -.68, 1, 0, .68, 1, 0]), 3)); grove.setIndex([0, 1, 2, 2, 1, 3]);
  const spots = []; for (let row = 0; row < 4; row++) for (let i = 0; i < 13; i++) { const z = -19 - row * 9 - R() * 3, x = (i - 6) * (7.4 + row * 1.2) + (row % 2) * 3.6 + R() * 3; if (row === 0 && Math.abs(x) < 12) continue; spots.push(x, z, 4.4 + R() * 1.6, R()); }
  grove.setAttribute("b", new T.InstancedBufferAttribute(new Float32Array(spots), 4)); grove.instanceCount = spots.length / 4;
  const groveM = new T.Mesh(grove, new T.ShaderMaterial({ uniforms: { ...U, map: { value: snap.texture } }, alphaToCoverage: true, vertexShader: HEAD + "attribute vec4 b; varying vec2 vu; varying vec3 wp; void main() { vec3 c = vec3(b.x, hill(b.xy) - .25, b.y); float f = b.w > .5 ? -1. : 1.; vu = vec2(position.x / 1.36 * f + .5, position.y); wp = c; wp.y += position.y * b.z; wp.x += position.x * b.z; gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.); }",
    fragmentShader: HEAD + "varying vec2 vu; varying vec3 wp; uniform sampler2D map; void main() { vec4 t = texture2D(map, vu); if (t.a < .05) discard; vec3 c = t.rgb / max(t.a, .01); float lum = dot(c, vec3(.33)); c = mix(soil * .8, mix(lit, far, .35), lum) ; c = mix(c, t.rgb / max(t.a, .01), .35); gl_FragColor = vec4(mix(haze(c, wp, cameraPosition), mix(far, low, .5), .22 + .3 * smoothstep(.45, 0., vu.y)), smoothstep(.25, .6, t.a)); }" }));
  groveM.frustumCulled = false; groveM.renderOrder = 4; scene.add(groveM);
  const photo = () => { const keep = [dome, lawn, groveM, ball, halo].map(m => [m, m.visible]), bgs = scene.children.filter(m => m !== trunk && m !== petals && m !== leaves); const was = bgs.map(m => m.visible); bgs.forEach(m => { m.visible = false; }); gl.setRenderTarget(snap); gl.setClearColor(0, 0); gl.clear(); const y = U.yaw.value, d = U.far.value; gl.render(scene, oc); gl.setRenderTarget(null); bgs.forEach((m, i) => { m.visible = was[i]; }); keep.forEach(([m, v]) => { m.visible = v; }); U.yaw.value = y; U.far.value = d; };

  await breathe();
  /* Where the camera stands and what time it is. go = what the page wants, now = where we are */
  const now = { day: null, season: 1, yaw: 0, dist: 13, h: 1.15, look: 2.75, sx: 0, sy: 0, fov: 32, lamp: 0, bloom: 1 }, go = { ...now }, mixc = {}; let from = "dawn", spin = 0, spinV = 0, shot = null, since = 0, on = true, id = 0, last = 0, w = 0, h = 0;
  for (const k in DAY.dawn) mixc[k] = k === "str" ? 1 : DAY.dawn[k].clone();
  const target = d => { const [a, b, t] = d; const A = DAY[a], B = DAY[b || a]; return k => k === "str" ? A.str + (B.str - A.str) * (t || 0) : A[k].clone().lerp(B[k], t || 0); };
  let crisp = 1, was = 0, sumT = 0, cnt = 0; // crisp drops on slow computers so the tree keeps moving smoothly
  const size = () => { const d = Math.min(devicePixelRatio || 1, small ? 1.6 : 1.35) * crisp, W = canvas.clientWidth, Hh = canvas.clientHeight; if (!W || !Hh) return false; if (W !== w || Hh !== h || d !== was) { w = W; h = Hh; was = d; gl.setPixelRatio(d); gl.setSize(W, Hh, false); cam.aspect = W / Hh; } return true; };
  const step = dt => {
    const k = calm ? 1 : 1 - Math.exp(-dt * 5.2), kc = calm ? 1 : 1 - Math.exp(-dt * 3.4); let far_ = 0;
    for (const f of ["season", "yaw", "dist", "h", "look", "sx", "sy", "fov", "lamp", "bloom"]) { const d = go[f] - now[f]; far_ += Math.abs(d); now[f] += d * k; }
    const g = target(go.day || ["dawn"]); for (const f in mixc) { if (f === "str") mixc.str += (g("str") - mixc.str) * kc; else mixc[f].lerp(g(f), kc); }
    for (const f of ["top", "mid", "low", "glow", "lit", "dark", "rim", "soil", "grass", "far"]) U[f].value.copy(mixc[f]); U.str.value = mixc.str; U.sunDir.value.copy(mixc.sun).normalize();
    spinV *= Math.exp(-dt * 2.2); spin += spinV * dt; U.yaw.value = now.yaw + spin; arrange(U.yaw.value); U.push.value *= Math.exp(-dt * 1.6); U.lamp.value = now.lamp;
    // season: 0 bare, 1 blossom, 2 leaves, 3 leaves and fruit
    const s = now.season, sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
    U.blossom.value = sm(.15, .95, s) * (1 - sm(1.15, 1.8, s)) * now.bloom; U.leaf.value = sm(1.3, 2, s); const want = go.plums ?? Math.round(sm(2.2, 2.95, s) * np);
    let ch = false; for (let i = 0; i < np; i++) { const t = i < want ? 1 : 0, p = pop[i]; if (Math.abs(t - p) > .002) { pop[i] = calm ? t : p + (t - p) * Math.min(1, dt * (3 + (i % 7) * .5)); ch = true; } } if (ch) { ball.geometry.attributes.pop.needsUpdate = true; halo.geometry.attributes.pop.needsUpdate = true; } halo.visible = now.lamp > .02; petals.visible = U.blossom.value > .01; leaves.visible = U.leaf.value > .01;
    return far_;
  };
  const place = () => {
    cam.fov = now.fov; cam.position.set(0, now.h, now.dist); cam.lookAt(0, now.look, 0); cam.updateProjectionMatrix(); cam.projectionMatrix.elements[8] = -now.sx; cam.projectionMatrix.elements[9] = -now.sy; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld();
    dome.material.uniforms.inv.value.copy(cam.matrixWorld).multiply(cam.projectionMatrixInverse);
  };
  // the distant orchard is a picture of this tree, taken again only when the season or the light has changed
  const stale = () => { const k = [U.blossom.value, U.leaf.value, mixc.lit.r, mixc.lit.b, mixc.dark.r, mixc.dark.b, mixc.low.g]; if (shot && (since++ < 30 || k.every((v, i) => Math.abs(v - shot[i]) < .08))) return false; shot = k; since = 0; return true; };
  const draw = (dt = .016) => { if (!size()) return; step(dt); U.time.value += calm ? 0 : dt; place(); if (stale()) photo(); gl.render(scene, cam); };
  // How sharp and how much grass this computer can draw in time, measured once before anybody sees the live tree
  const lawnful = k => { lawn.geometry.instanceCount = Math.round(blades * k); };
  const tune = async () => { const c = gl.getContext(), px = new Uint8Array(4), cost = k => { const t = performance.now(); for (let i = 0; i < k; i++) { draw(.001); c.readPixels(0, 0, 1, 1, c.RGBA, c.UNSIGNED_BYTE, px); } return (performance.now() - t) / k; }, frame = () => new Promise(f => setTimeout(f, 30));
    cost(1); await frame(); let ms = Math.min(cost(2), (await frame(), cost(2))); api.ms = [ms]; for (let i = 0; i < 2 && ms > 9 && crisp > .5; i++) { crisp = Math.max(.5, crisp * Math.max(.6, Math.sqrt(8 / ms))); lawnful(Math.max(.4, crisp)); await frame(); cost(1); ms = cost(2); api.ms.push(ms); } };
  const tick = t => { id = 0; if (!on) return; const raw = t - last, dt = Math.min(.05, raw / 1000 || .016); last = t; if (raw > 0 && raw < 200) { sumT += raw; if (++cnt === 60) { if (sumT / cnt > 21 && crisp > .5) { crisp = Math.max(.5, crisp * .84); lawnful(Math.max(.4, crisp)); } sumT = cnt = 0; } } draw(dt); if (!calm) id = requestAnimationFrame(tick); };
  const wake = () => { if (on && !id) { last = performance.now(); id = requestAnimationFrame(tick); } };
  const ray = new T.Raycaster(), pl = new T.Plane(), hit = new T.Vector3();
  const api = {
    now, go, U, gl, cam, draw, settle() { for (let i = 0; i < 90; i++) step(.1); shot = null; draw(.001); }, tune,
    set(s) { Object.assign(go, s); if (calm) wake(); }, spin(v) { spinV += v; wake(); },
    touch(x, y, f = 1) { ray.setFromCamera({ x: x / w * 2 - 1, y: 1 - y / h * 2 }, cam); pl.setFromNormalAndCoplanarPoint(cam.getWorldDirection(new T.Vector3()), new T.Vector3(0, 3.4, 0)); if (ray.ray.intersectPlane(pl, hit)) { hit.add(ray.ray.direction.clone().multiplyScalar(-1.4)); U.ptr.value.lerp(hit, .5); U.push.value = Math.min(1.4, U.push.value + f * .12); } },
    run(v) { v = v && !document.hidden; if (v === on) { wake(); return; } on = v; if (on) wake(); },
  };
  addEventListener("resize", () => { if (calm) wake(); }); document.addEventListener("visibilitychange", () => { if (document.hidden) on = false; });
  size(); place(); await breathe(); await gl.compileAsync(scene, cam).catch(() => 0); // let the graphics card get ready without holding up the page
  if (!opt.still) wake(); return api;
};
