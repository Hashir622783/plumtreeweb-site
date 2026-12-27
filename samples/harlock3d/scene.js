// Draws the Harlock model. While it moves it is a normal 3D picture; the moment it rests, sun and sky light
// are sampled from a new direction every frame and averaged, so shadows go soft like a photo of a real model.
const Stage = (canvas, opt) => {
  const T = THREE, { Vector3: V, Color: C } = T, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let gl; try { gl = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" }); } catch (e) { return null; }
  gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap; gl.shadowMap.autoUpdate = false; gl.toneMapping = T.NoToneMapping; gl.setClearColor(0, 0); gl.autoClear = true;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, 5, 160), M = House.M;
  const light = (size, box) => { const l = new T.DirectionalLight("#fff", 0); l.castShadow = true; l.shadow.mapSize.set(size, size); Object.assign(l.shadow.camera, { left: -box, right: box, top: box, bottom: -box, near: 1, far: 90 }); l.shadow.bias = -.0004; l.shadow.normalBias = .035; scene.add(l, l.target); return l; };
  const sun = light(2048, 19), sky = light(1024, 21), hemi = new T.HemisphereLight("#fff", "#b9a88f", 1), lamps = [[2.2, 2.4, 1], [-3.8, 2.4, 1.6], [2.6, 5.7, 1.3], [-.6, 5.7, .5]].map(p => { const l = new T.PointLight("#ffb978", 0, 13, 1.7); l.position.set(...p); scene.add(l); return l; });
  scene.add(hemi); const floor = new T.Mesh(new T.PlaneGeometry(240, 240), new T.ShadowMaterial({ opacity: .55, color: "#0c1420" })); floor.rotation.x = -Math.PI / 2; floor.position.y = -.97; floor.receiveShadow = true; scene.add(floor);

  /* Two passes: draw to a buffer, then average the buffers and tone the result */
  const rt = (type, samples) => new T.WebGLRenderTarget(4, 4, { type, samples, depthBuffer: samples !== -1, minFilter: T.LinearFilter, magFilter: T.LinearFilter });
  const live = rt(T.HalfFloatType, 4), one = rt(T.HalfFloatType, 0), acc = rt(gl.extensions.has("EXT_color_buffer_float") && gl.extensions.has("EXT_float_blend") ? T.FloatType : T.HalfFloatType, 0); if (acc.texture.type === T.FloatType) acc.texture.minFilter = acc.texture.magFilter = T.NearestFilter;
  const flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new T.Mesh(new T.PlaneGeometry(2, 2)); quad.frustumCulled = false;
  const vs = "varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0., 1.); }";
  const add = new T.ShaderMaterial({ uniforms: { a: { value: null }, k: { value: 1 } }, vertexShader: vs, fragmentShader: "uniform sampler2D a; uniform float k; varying vec2 v; void main() { gl_FragColor = min(texture2D(a, v), vec4(24.)); gl_FragColor *= k; }", transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor });
  const show = new T.ShaderMaterial({ uniforms: { a: { value: null }, b: { value: null }, n: { value: 1 }, mixer: { value: 0 }, bg: { value: new C() }, ex: { value: 1 } }, vertexShader: vs, depthTest: false, depthWrite: false,
    fragmentShader: `uniform sampler2D a, b; uniform float n, mixer, ex; uniform vec3 bg; varying vec2 v;
      vec3 tone(vec3 c) { c *= ex; const float s = .76, d = .15; float x = min(c.r, min(c.g, c.b)), o = x < .08 ? x - 6.25 * x * x : .04; c -= o; float p = max(c.r, max(c.g, c.b)); if (p < s) return c; float e = 1. - s, q = 1. - e * e / (p + e - s); c *= q / p; return mix(c, vec3(q), 1. - 1. / (d * (p - q) + 1.)); }
      vec3 srgb(vec3 c) { return mix(pow(c, vec3(.41666)) * 1.055 - .055, c * 12.92, vec3(lessThanEqual(c, vec3(.0031308)))); }
      void main() { vec4 c = mix(texture2D(a, v), texture2D(b, v) / n, mixer); float al = clamp(c.a, 0., 1.); vec3 o = al > .001 ? srgb(clamp(tone(c.rgb / al), 0., 1.)) : vec3(0.); gl_FragColor = vec4(mix(bg, o, al), 1.); }` });
  const pass = (m, target, clear) => { quad.material = m; gl.autoClear = clear; gl.setRenderTarget(target); gl.render(quad, flat); gl.autoClear = true; };

  /* Hours: sky colour behind the page, sun colour and strength */
  const HOURS = [[5.5, "#28304f", "#ff9a62", .15, .32, 1], [7, "#f3b995", "#ffb27a", 2.4, .75, .35], [9, "#a9d3ea", "#ffe3bd", 4.2, 1.35, 0], [13, "#8fc6e8", "#fff4e2", 4.8, 1.6, 0], [16.5, "#a8d0e2", "#ffe2b4", 4.3, 1.35, 0], [18.6, "#f2a267", "#ff9a4d", 3, .8, .45], [19.8, "#7e6aa6", "#ff8a62", 1, .62, .9], [21.5, "#17224a", "#9db4ff", .75, .42, 1]].map(h => [h[0], new C(h[1]), new C(h[2]), h[3], h[4], h[5]]);
  const back = opt.back && opt.back.map(h => new C(h).convertLinearToSRGB()), now = { bg: new C(), sun: new C(), dir: new V(), power: 1, sky: 1, lamp: 0 };
  const hour = t => { let i = 0; while (i < HOURS.length - 2 && t > HOURS[i + 1][0]) i++; const a = HOURS[i], b = HOURS[i + 1], k = Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0]))), l = (x, y) => x + (y - x) * k;
    const x = [a[1], b[1]].map(c => c.getHSL({}, T.SRGBColorSpace)); now.bg.copy(a[1]).convertLinearToSRGB().lerp(b[1].clone().convertLinearToSRGB(), k); now.sun.copy(a[2]).lerp(b[2], k); now.power = l(a[3], b[3]); now.sky = l(a[4], b[4]); now.lamp = l(a[5], b[5]);
    const d = (t - 6) / 13.4, up = t > 19.4 ? .8 : Math.max(.16, Math.sin(Math.PI * Math.min(1, Math.max(0, d))) * .98), az = t > 19.4 ? -.6 : -1.75 + d * 3.1; now.dir.set(Math.sin(az), up, Math.cos(az) * .8 + .15).normalize(); if (opt.back) now.bg.copy(back[0]).lerp(back[1], Math.min(1, Math.max(0, (t - 17) / 3))); };

  /* The house, and how its parts arrive */
  let house = null, look = { ...opt }; const pops = {};
  const ease = { drop: x => 1 - Math.pow(1 - x, 3), pop: x => x === 0 ? 0 : 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2) };
  const settle = () => house.parts.forEach(p => {
    let k = Math.min(1, Math.max(0, (S.build - p.a) / (p.b - p.a))); if (pops[p.tag] !== undefined) k = Math.min(k, Math.max(0, Math.min(1, pops[p.tag] * 1.7 - (p.a - .4)))); p.o.visible = k > .001; if (!p.o.visible) return;
    if (p.how === "drop") p.o.position.y = p.y + (1 - ease.drop(k)) * 9;
    else if (p.how === "rise") p.o.scale.y = Math.max(.001, ease.drop(k)); 
    else if (p.how === "pop") { const s = Math.max(.001, ease.pop(k)); p.o.scale.set(1, s, 1); }
    else if (p.how === "studs") { if (S.build >= p.gone) p.o.visible = false; else p.set(k); }
    else if (p.how === "lot") p.o.visible = S.build < .16;
  });
  const fresh = o => { const old = look; look = { ...o }; if (house) { scene.remove(house.root); house.root.traverse(m => m.geometry && m.geometry.dispose()); }
    house = House.make(look); scene.add(house.root); const t = []; if (old.floors !== look.floors) t.push("upper", "roof"); if (old.roof !== look.roof) t.push("roof"); if (old.walls !== look.walls) t.push("walls", "upper", "roof", "garage"); ["garage", "pool", "deck", "garden"].forEach(k => { if (look[k] && !old[k]) t.push(k); }); if (!calm) t.forEach(k => { pops[k] = 0; }); wake(); };

  /* Where the camera wants to be, and where it is */
  const want = { az: -.6, el: .32, dist: 62, x: 0, y: 2, z: 0, sx: 0, sy: 0, hour: 10, build: 1, roof: 0, upper: 0 }, S = { ...want }, spin = { az: 0, el: 0, vaz: 0 };
  let w = 0, h = 0, dpr = 1, frame = 0, n = 0, mixer = 0, last = 0, still = 0, slow = 0, on = true, tick = null, raf = 0; const MAX = 72;
  const size = () => { w = canvas.clientWidth; h = canvas.clientHeight; if (!w || !h) return; const cap = Math.min(devicePixelRatio || 1, w < 700 ? 1.6 : 1.5) * (slow > 2 ? .6 : slow > 1 ? .8 : 1); dpr = Math.max(.6, cap); gl.setPixelRatio(1); const a = Math.round(w * dpr), b = Math.round(h * dpr); gl.setSize(a, b, false); [live, one, acc].forEach(t => t.setSize(a, b)); wake(); };
  const aim = (jx = 0, jy = 0) => { const wide = w / h, d = S.dist * (wide < 1 ? 1.62 - .1 * wide : wide < 1.5 ? 1.2 : 1), el = Math.min(1.45, Math.max(.06, S.el + spin.el)), az = S.az + spin.az; cam.aspect = wide; cam.position.set(S.x + Math.sin(az) * Math.cos(el) * d, S.y + Math.sin(el) * d, S.z + Math.cos(az) * Math.cos(el) * d); cam.lookAt(S.x, S.y, S.z); cam.setViewOffset(w, h, -S.sx * w + jx, S.sy * h + jy, w, h); };
  const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
  const place = (l, d) => { l.position.set(d.x * 45, d.y * 45, d.z * 45); };
  const lights = () => { hour(S.hour); sun.color.copy(now.sun); sun.intensity = now.power; place(sun, now.dir); hemi.intensity = now.sky * 1.7; hemi.color.set("#eaf2ff"); sky.intensity = 0; lamps.forEach((l, i) => { l.intensity = now.lamp * (i < 2 ? 26 : 20) * (house.two || i < 2 ? 1 : 0); l.position.y = [2.4, 2.4, 5.7, 5.7][i] + (i > 1 ? S.upper * 7 : 0); }); M.glass.emissiveIntensity = now.lamp * .9; M.glass.opacity = .3 + now.lamp * .25; show.uniforms.bg.value.copy(now.bg); show.uniforms.ex.value = 1.04; };
  const wake = () => { still = 0; n = 0; if (!raf && on) { last = 0; raf = requestAnimationFrame(loop); } };
  const step = dt => { // returns how much still moves
    let move = 0; const k = calm ? 1 : 1 - Math.exp(-dt * 4.6); for (const key in want) { const d = want[key] - S[key]; if (Math.abs(d) > .0006) { S[key] += d * (key === "build" ? (calm ? 1 : 1 - Math.exp(-dt * 7)) : k); move = 1; } else S[key] = want[key]; }
    if (Math.abs(spin.vaz) > .002) { spin.az += spin.vaz * dt; spin.vaz *= Math.exp(-dt * 3.4); move = 1; } else spin.vaz = 0;
    if (!held && !free) { ["az", "el"].forEach(q => { if (Math.abs(spin[q]) > .001) { spin[q] *= Math.exp(-dt * 3); move = 1; } else spin[q] = 0; }); }
    for (const t in pops) { pops[t] += dt * .95; move = 1; if (pops[t] >= 1.4) delete pops[t]; } return move; };
  const loop = t => { raf = 0; if (!on || !w) return; const dt = last ? Math.min(.05, (t - last) / 1000) : .016; if (last && still === 0 && t - last < 400) { frame += ((t - last) - frame) * .06; if (frame > 34 && slow < 3 && t > 4000) { slow++; frame = 16; size(); } } last = t;
    const move = step(dt); draw(move); if (tick) tick(api); if (move || n < MAX) raf = requestAnimationFrame(loop); };
  const draw = move => {
    house.roofG.position.y = S.roof * 5.2 + S.upper * 7; house.roofG.position.z = -S.roof * 1.5; house.upG.position.y = S.upper * 7; settle(); lights();
    if (move) { n = 0; mixer = 0; aim(); gl.shadowMap.needsUpdate = true; gl.setRenderTarget(live); gl.render(scene, cam); show.uniforms.a.value = live.texture; show.uniforms.mixer.value = 0; pass(show, null, true); return; }
    if (n === 0) { aim(); gl.shadowMap.needsUpdate = true; gl.setRenderTarget(live); gl.render(scene, cam); gl.setRenderTarget(acc); gl.clear(); still = 1; }
    for (let i = 0; i < (opt.burst || 1); i++) { n++; sample(n); }
    show.uniforms.a.value = live.texture; show.uniforms.b.value = acc.texture; show.uniforms.n.value = n; mixer = Math.min(1, n / 26); show.uniforms.mixer.value = mixer * mixer * (3 - 2 * mixer); pass(show, null, true);
  };
  const d1 = new V(), sample = i => {
    const a = halton(i, 2) * 6.2832, r = Math.sqrt(halton(i, 3)) * .035, u = .12 + .88 * halton(i, 5), b = halton(i, 7) * 6.2832, q = Math.sqrt(1 - u * u);
    d1.copy(now.dir); d1.x += Math.cos(a) * r; d1.y += Math.sin(a) * r; d1.z += Math.sin(a * 2.3) * r * .6; place(sun, d1.normalize()); place(sky, d1.set(Math.cos(b) * q, u, Math.sin(b) * q)); sky.color.copy(now.bg).convertSRGBToLinear().lerp(d1.set(1, 1, 1) && new C("#fff"), .72); sky.intensity = now.sky * 3.1; hemi.color.set("#000"); hemi.intensity = now.sky * 1.25; hemi.color.setScalar(.16);
    aim(halton(i, 2) - .5, halton(i, 3) - .5); gl.shadowMap.needsUpdate = true; gl.setRenderTarget(one); gl.render(scene, cam); add.uniforms.a.value = one.texture; pass(add, acc, false); };

  /* Drag to turn. A sideways drag turns the model; an up and down swipe still scrolls the page */
  let held = null, free = false; const area = opt.area || canvas;
  area.addEventListener("pointerdown", e => { if (e.button || e.target.closest("a,button,input,select,textarea,label,summary,.solid")) return; held = { x: e.clientX, y: e.clientY, id: e.pointerId, go: e.pointerType === "mouse" }; });
  addEventListener("pointermove", e => { if (!held || e.pointerId !== held.id) return; const dx = e.clientX - held.x, dy = e.clientY - held.y; if (!held.go) { if (Math.abs(dx) < 6) return; held.go = true; } if (e.pointerType === "mouse" && window.getSelection) getSelection().removeAllRanges(); spin.az -= dx * .0062; spin.vaz = -dx * .0062 * 30; if (e.pointerType === "mouse") spin.el = Math.min(1, Math.max(-.5, spin.el + dy * .004)); held.x = e.clientX; held.y = e.clientY; free = true; area.classList.add("turning"); wake(); if (api.onturn) api.onturn(); });
  ["pointerup", "pointercancel"].forEach(q => addEventListener(q, () => { held = null; area.classList.remove("turning"); }));
  const p2 = new V(), api = {
    S, want, spin, go(o) { let ch = false; for (const k in o) if (o[k] !== undefined && want[k] !== o[k]) { want[k] = o[k]; ch = true; } if (ch) wake(); }, home() { free = false; wake(); }, turn(v) { free = true; spin.az += v; wake(); }, fresh, wake, bg: () => now.bg, get opt() { return look; }, get two() { return house.two; }, get samples() { return n; },
    at(x, y, z) { cam.updateMatrixWorld(); p2.set(x, y, z).project(cam); return [(p2.x * .5 + .5) * w, (-p2.y * .5 + .5) * h]; }, onframe(f) { tick = f; }, pause(v) { on = !v; if (on) wake(); }, snap() { Object.assign(S, want); wake(); }, info: gl.info
  };
  fresh(opt.house); for (const k in pops) delete pops[k]; new ResizeObserver(size).observe(canvas); size(); document.addEventListener("visibilitychange", () => api.pause(document.hidden));
  canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); on = false; }); canvas.addEventListener("webglcontextrestored", () => { on = true; size(); });
  return api;
};
