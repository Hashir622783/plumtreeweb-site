// Plum blossom in WebGL, no library. Bloom.petals(canvas) = loose petals that blow away from the pointer.
// Bloom.tree(canvas) = a plum tree you can turn; .grow(0..1) opens the blossom and .plums(n) hangs golden plums on it.
window.Bloom = (() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const start = (canvas, smooth = true) => { const gl = canvas.getContext("webgl2", { alpha: true, antialias: smooth, premultipliedAlpha: true }); if (!gl) canvas.hidden = true; return gl; };
  const prog = (gl, vs, fs) => {
    const p = gl.createProgram();
    [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].forEach(([k, s]) => { const o = gl.createShader(k); gl.shaderSource(o, "#version 300 es\nprecision highp float;\n" + s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); });
    gl.linkProgram(p); const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name; u[a] = gl.getUniformLocation(p, a); }
    return { p, u };
  };
  const buf = (gl, data, attrs, stride, div) => {
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, div === 2 ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
    let o = 0; attrs.forEach(([loc, n]) => { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, stride * 4, o * 4); if (div) gl.vertexAttribDivisor(loc, 1); o += n; }); return b;
  };
  const QUAD = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]);
  const size = (gl, c, cap) => { const d = Math.min(devicePixelRatio || 1, cap), w = Math.round(c.clientWidth * d), h = Math.round(c.clientHeight * d); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } gl.viewport(0, 0, w, h); return w && h; };
  // Runs only while the canvas is on screen
  const loop = (canvas, draw) => {
    let on = false, id = 0, last = 0, t = 0;
    const tick = n => { id = 0; if (!on) return; const dt = Math.min(.05, (n - last) / 1000 || .016); last = n; t += dt; draw(t, dt); if (!calm) id = requestAnimationFrame(tick); };
    const go = () => { if (on && !id) { last = performance.now(); id = requestAnimationFrame(tick); } };
    new IntersectionObserver(e => { on = e[e.length - 1].isIntersecting && !document.hidden; go(); }, { rootMargin: "80px" }).observe(canvas);
    document.addEventListener("visibilitychange", () => { const r = canvas.getBoundingClientRect(); on = !document.hidden && r.bottom > 0 && r.top < innerHeight; go(); });
    addEventListener("resize", go); return go;
  };
  const PETAL = `
    vec3 petal(vec2 q, float lit, float warm) { float r = length(q); vec3 c = mix(vec3(.9, .52, .64), vec3(.995, .925, .94), smoothstep(-.9, .5, q.y)); c = mix(c, vec3(.97, .78, .83), warm * .5); return c * (.62 + .42 * lit) + .05 * (1. - r); }`;

  const petals = (canvas, opt = {}) => {
    const gl = start(canvas, false); if (!gl) return;
    const n = opt.count || (innerWidth < 700 ? 16 : 34), P = [], inst = new Float32Array(n * 8), rnd = (a, b) => a + Math.random() * (b - a);
    const S = prog(gl, `layout(location=0) in vec2 a; layout(location=1) in vec4 p; layout(location=2) in vec4 r; uniform vec2 res; out vec2 q; out float lit; out float al; out float wm;
      void main() { q = a; float cx = cos(r.x), sx = sin(r.x), cy = cos(r.y), sy = sin(r.y), cz = cos(r.z), sz = sin(r.z);
        vec3 v = vec3(a.x * .74, a.y, (a.x * a.x + a.y * a.y * .6) * .34); v = vec3(v.x, v.y * cx - v.z * sx, v.y * sx + v.z * cx); v = vec3(v.x * cy + v.z * sy, v.y, -v.x * sy + v.z * cy); v = vec3(v.x * cz - v.y * sz, v.x * sz + v.y * cz, v.z);
        vec3 nn = vec3(sy * cx, -sx, cx * cy); lit = .5 + .5 * abs(nn.z) * .6 + nn.y * .3; al = p.w; wm = fract(r.w);
        vec2 s = p.xy + v.xy * p.z * (1. + v.z * .25); gl_Position = vec4(s.x / res.x * 2. - 1., 1. - s.y / res.y * 2., 0, 1); }`,
      `in vec2 q; in float lit; in float al; in float wm; out vec4 o; ${PETAL}
      void main() { float w = .86 * sqrt(max(0., 1. - q.y * q.y)) * (.62 + .38 * q.y); float notch = smoothstep(.0, .17, 1. - q.y - .2 * (1. - smoothstep(0., .22, abs(q.x)))); float d = w - abs(q.x); float e = fwidth(d) * 1.2; float m = smoothstep(0., e, d) * notch; if (m < .01) discard; float a = m * al; o = vec4(petal(q, lit, wm) * a, a); }`);
    const vao = gl.createVertexArray(); gl.bindVertexArray(vao); buf(gl, QUAD, [[0, 2]], 2); const ib = buf(gl, inst, [[1, 4], [2, 4]], 8, 2);
    let W = 1, H = 1, mx = -999, my = -999, vx = 0, vy = 0;
    const make = (o, first) => { const deep = Math.random(); o.s = 5 + deep * deep * 17; o.x = rnd(W * (opt.left || 0), W * 1.05); o.y = first ? rnd(-H * .1, H) : -40; o.vx = rnd(-14, -4); o.vy = rnd(14, 26) * (.6 + deep * .8); o.r = [rnd(0, 6), rnd(0, 6), rnd(0, 6)]; o.w = [rnd(-1, 1), rnd(-1.2, 1.2), rnd(-.5, .5)]; o.k = rnd(0, 9); o.a = .55 + deep * .45; return o; };
    addEventListener("pointermove", e => { const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; if (mx > -900) { vx = vx * .7 + (x - mx) * .3; vy = vy * .7 + (y - my) * .3; } mx = x; my = y; }, { passive: true });
    let sy = scrollY, fall = 0; if (opt.scroll) addEventListener("scroll", () => { const d = scrollY - sy; sy = scrollY; fall += d; }, { passive: true });
    const api = { gust(x, y, f) { P.forEach(o => { const dx = o.x - x, dy = o.y - y, d = Math.hypot(dx, dy) + 40; o.vx += dx / d * f; o.vy += dy / d * f * .7; o.w[0] += rnd(-4, 4); o.w[1] += rnd(-4, 4); }); } };
    loop(canvas, (t, dt) => {
      W = canvas.clientWidth; H = canvas.clientHeight; if (!size(gl, canvas, 1.75)) return;
      while (P.length < n) P.push(make({}, true));
      const d = canvas.width / W, push = Math.max(-90, Math.min(90, fall)); fall = 0;
      P.forEach((o, i) => {
        const dx = o.x - mx, dy = o.y - my, q = dx * dx + dy * dy, near = Math.exp(-q / 16000);
        o.vx += (vx * 9 * near + (Math.sin(t * .7 + o.k) * 10 - 9 - o.vx) * .9) * dt * (near > .05 ? 6 : 1); o.vy += (vy * 9 * near) * dt * 6 + (18 + o.s - o.vy) * .9 * dt;
        o.x += (o.vx + Math.sin(t * 1.1 + o.k * 3) * 9 - Math.abs(push) * 2.2) * dt; o.y += o.vy * dt - push * (.12 + o.s * .02); if (push) o.w[0] += push * .02; if (o.y < -50) { o.y = H + 30; o.x = rnd(0, W); }
        for (let j = 0; j < 3; j++) { o.r[j] += o.w[j] * dt * (1 + near * 3); if (Math.abs(o.w[j]) > 1.3) o.w[j] *= 1 - dt * 1.5; }
        if (o.y > H + 40 || o.x < -60 || o.x > W + 90) make(o);
        const edge = (opt.left ? Math.min(1, Math.max(0, (o.x - W * opt.left) / 140)) : 1) * Math.min(1, Math.max(0, (H - o.y) / 70));
        inst.set([o.x * d, o.y * d, o.s * d, o.a * edge, o.r[0], o.r[1], o.r[2], o.k], i * 8);
      });
      vx *= .9; vy *= .9;
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(S.p); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.bufferSubData(gl.ARRAY_BUFFER, 0, inst); gl.uniform2f(S.u.res, canvas.width, canvas.height); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
    });
    return api;
  };

  const tree = (canvas, opt = {}) => {
    const gl = start(canvas); if (!gl) return { grow() {}, plums() {}, burst() {}, tie: () => .2 };
    let seed = opt.seed || (opt.branch ? 5 : 11); const R = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, rr = (a, b) => a + R() * (b - a);
    const norm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const wood = [], flowers = [], tips = [], main = [];
    const ring = (p, d, r) => { const s = norm(cross(d, Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0])), u = cross(s, d); return Array.from({ length: 7 }, (_, i) => { const a = i / 7 * 6.2832, c = Math.cos(a), q = Math.sin(a), n = s.map((x, k) => x * c + u[k] * q); return [p.map((x, k) => x + n[k] * r), n]; }); };
    const limb = (p, d, len, r, lvl) => {
      const steps = lvl < 2 ? 7 : 4; let a = ring(p, d, r);
      for (let i = 1; i <= steps; i++) {
        d = norm(d.map((x, k) => x + rr(-.2, .2) * (lvl ? 1 : .55) + (k === 1 ? (opt.branch ? (lvl > 2 ? -.045 : 0) : lvl > 3 ? -.015 : .05) : 0))); p = p.map((x, k) => x + d[k] * len / steps); const r2 = r * (1 - .34 * i / steps), b = ring(p, d, r2);
        for (let j = 0; j < 7; j++) { const k = (j + 1) % 7; [[a, j], [b, j], [a, k], [a, k], [b, j], [b, k]].forEach(([q, m]) => wood.push(...q[m][0], ...q[m][1])); }
        a = b; if (lvl < 3) main.push(p);
        if (lvl >= 3) for (let f = 0; f < (lvl === 3 ? 2 : 5); f++) flowers.push([p.map(x => x + rr(-.075, .075)), lvl]);
      }
      if (lvl >= 6 || r < .004) { tips.push(p); return; }
      const kids = lvl === 0 ? 4 : R() < .32 ? 3 : 2, turn = rr(0, 6.28), s = norm(cross(d, [.3, .1, .9])), u = cross(s, d);
      for (let i = 0; i < kids; i++) { const t = turn + i / kids * 6.2832 + rr(-.4, .4), k = lvl === 0 ? rr(.62, .95) : rr(.36, .74); limb(p, norm(d.map((x, j) => x * Math.cos(k) + (s[j] * Math.cos(t) + u[j] * Math.sin(t)) * Math.sin(k))), len * rr(.7, .86) * (lvl === 0 ? .92 : 1), r * (kids === 3 ? .54 : .62), lvl + 1); }
    };
    if (opt.span) { const hw = canvas.clientWidth / Math.max(1, canvas.clientHeight) * 1.61; limb([hw + .3, .62, 0], norm([-1, .03, .05]), hw * .62, .075, 1); limb([-hw - .3, .5, -.1], norm([1, .05, -.04]), hw * .5, .062, 1); } else if (opt.branch) { limb([3.1, .2, 0], norm([-1, .1, .06]), 1.35, .062, 1); limb([3, .5, -.2], norm([-1, .02, -.05]), .95, .045, 2); }
    else limb([-.06, -1.2, 0], norm([.12, 1, .05]), .6, .105, 0);
    const F = new Float32Array(flowers.length * 8); flowers.forEach(([p], i) => F.set([...p, rr(.022, .047), rr(0, 6.28), rr(-1, 1), rr(-1, 1), R()], i * 8));
    const hang = [], want = [[-.8, .05, .3], [.2, .1, .85], [.05, .75, .1], [-.35, .3, -.75], [.85, 0, -.2]]; want.forEach(w => { let best = tips[0], m = 9; tips.forEach(p => { const d = Math.hypot(p[0] - w[0], p[1] - w[1], p[2] - w[2]); if (d < m && !hang.includes(p)) { m = d; best = p; } }); hang.push(best); });
    const CAM = `uniform float rot, asp, tm, grow, fit, mid; vec3 turn(vec3 v) { float s = sin(rot), c = cos(rot); float w = max(0., v.y + 1.1); v.x += sin(tm * .9 + v.y * 1.7) * .012 * w * w; v.z += cos(tm * .7 + v.x) * .008 * w * w; return vec3(v.x * c + v.z * s, v.y, -v.x * s + v.z * c); }
      vec4 cam(vec3 v) { float z = 3.7 - v.z, f = 2.05; return vec4(v.x * f / asp * fit, (v.y - mid) * f * fit, z * .2 - .1, z); }`;
    const A = prog(gl, `layout(location=0) in vec3 p; layout(location=1) in vec3 n; ${CAM} out vec3 nn; out float y; void main() { vec3 v = turn(p); float s = sin(rot), c = cos(rot); nn = vec3(n.x * c + n.z * s, n.y, -n.x * s + n.z * c); y = p.y; gl_Position = cam(v); }`,
      `in vec3 nn; in float y; out vec4 o; void main() { vec3 n = normalize(nn); float l = max(0., dot(n, normalize(vec3(-.55, .6, .6)))), rim = pow(1. - abs(n.z), 2.5); vec3 c = mix(vec3(.17, .055, .1), vec3(.55, .3, .34), l) + vec3(.62, .3, .38) * rim * .35; o = vec4(c, 1); }`);
    const B = prog(gl, `layout(location=0) in vec2 a; layout(location=1) in vec4 p; layout(location=2) in vec4 r; ${CAM} out vec2 q; out float lit; out float th; void main() { q = a; float open = smoothstep(r.w - .02, r.w + .06, grow); th = r.w; vec3 c = turn(p.xyz); float s = sin(r.x), k = cos(r.x); vec2 e = vec2(a.x * k - a.y * s, a.x * s + a.y * k) * p.w * open * 1.25; vec3 v = c + vec3(e.x, e.y, e.x * r.y * .7 + e.y * r.z * .7); lit = clamp(.4 + c.y * .46 - c.x * .14 + c.z * .3 + r.y * .2, .0, 1.08); gl_Position = cam(v); }`,
      `in vec2 q; in float lit; in float th; out vec4 o; void main() { float r = length(q), an = atan(q.y, q.x), e = .5 + .46 * pow(abs(cos(an * 2.5)), .55); if (r > e) discard; float seam = smoothstep(.0, .5, abs(cos(an * 2.5))); vec3 c = mix(vec3(.9, .5, .62), vec3(.995, .93, .945), smoothstep(.05, .72, r)); c = mix(c * .86, c, seam); c = mix(c, vec3(.96, .74, .8), step(.72, fract(th * 7.3)) * .6); if (r < .17) c = mix(vec3(.95, .69, .2), c, smoothstep(.1, .17, r)); c = mix(c * vec3(.62, .36, .5), c, lit); o = vec4(c, 1); }`);
    const C = prog(gl, `layout(location=0) in vec2 a; layout(location=1) in vec4 p; ${CAM} out vec2 q; void main() { q = a; vec3 v = turn(p.xyz); v.y -= .17 * p.w; v.xy += a * .098 * p.w; gl_Position = cam(v); gl_Position.z -= .3; }`,
      `in vec2 q; out vec4 o; void main() { vec2 k = vec2(q.x, q.y * .93); float r = length(k); if (r > .96) { discard; } vec3 n = vec3(k, sqrt(1. - r * r)); float l = max(0., dot(n, normalize(vec3(-.5, .65, .6)))); vec3 c = mix(vec3(.62, .27, .05), vec3(.98, .72, .2), l * 1.05); c = mix(c, vec3(.84, .3, .2), smoothstep(.2, .95, dot(n, normalize(vec3(.8, -.35, .3)))) * .55); float cr = abs(k.x - .16 * (1. - k.y * k.y)); c *= .86 + .14 * smoothstep(.0, .1, cr); c += vec3(1., .95, .8) * pow(max(0., dot(n, normalize(vec3(-.42, .55, .8)))), 34.) * .8; o = vec4(c, 1); }`);
    const vw = gl.createVertexArray(); gl.bindVertexArray(vw); buf(gl, new Float32Array(wood), [[0, 3], [1, 3]], 6);
    const vf = gl.createVertexArray(); gl.bindVertexArray(vf); buf(gl, QUAD, [[0, 2]], 2); buf(gl, F, [[1, 4], [2, 4]], 8, 1);
    const PL = new Float32Array(hang.length * 4), sc = hang.map(() => 0), sv = hang.map(() => 0); let on = hang.map(() => false);
    const vp = gl.createVertexArray(); gl.bindVertexArray(vp); buf(gl, QUAD, [[0, 2]], 2); const pb = buf(gl, PL, [[1, 4]], 4, 2);
    const idle = opt.branch ? 0 : .1; let rot = opt.branch ? 0 : .4, spin = idle, g = 0, goal = opt.branch ? .62 : .1, held = false, px = 0, lean = 0;
    if (opt.branch) addEventListener("pointermove", e => { lean = (e.clientX / innerWidth - .5) * .16 + (e.clientY / innerHeight - .5) * .05; }, { passive: true });
    canvas.addEventListener("pointerdown", e => { held = true; px = e.clientX; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener("pointermove", e => { if (!held) return; const d = (e.clientX - px) * .008; px = e.clientX; rot += d; spin = d * 40; });
    ["pointerup", "pointercancel"].forEach(n => canvas.addEventListener(n, () => { held = false; }));
    const U = (S, t) => { gl.useProgram(S.p); gl.uniform1f(S.u.rot, rot); gl.uniform1f(S.u.asp, canvas.width / canvas.height); gl.uniform1f(S.u.tm, calm ? 0 : t); const ft = opt.branch ? 1.12 : Math.min(1.36, canvas.width / canvas.height * 1.19); gl.uniform1f(S.u.fit, ft); gl.uniform1f(S.u.mid, opt.branch ? -.35 : -1.2 + .97 / (ft * .554)); if (S.u.grow) gl.uniform1f(S.u.grow, g); };
    const go = loop(canvas, (t, dt) => {
      if (!size(gl, canvas, 1.75)) return;
      if (calm) g = goal; else { g += (goal - g) * (1 - Math.exp(-1.7 * dt)); if (opt.branch) rot += (lean - rot) * (1 - Math.exp(-1.8 * dt)); else if (!held) { rot += spin * dt; spin += (idle - spin) * (1 - Math.exp(-1.6 * dt)); } }
      hang.forEach((p, i) => { const w = on[i] ? 1 : 0; if (calm) sc[i] = w; else { sv[i] += ((w - sc[i]) * 130 - sv[i] * 11) * dt; sc[i] = Math.max(0, sc[i] + sv[i] * dt); } PL.set([...p, sc[i]], i * 4); });
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
      U(A, t); gl.bindVertexArray(vw); gl.drawArrays(gl.TRIANGLES, 0, wood.length / 6);
      U(B, t); gl.bindVertexArray(vf); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, flowers.length);
      U(C, t); gl.bindVertexArray(vp); gl.bindBuffer(gl.ARRAY_BUFFER, pb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, PL); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, hang.length);
    });
    return { grow(v) { goal = v; go(); }, plums(a) { on = a; go(); }, burst() { spin = 5; goal = 1.1; go(); }, count: flowers.length,
      // where a string tied at x (0..1 across the canvas) meets the bough, as a share of the height
      tie(x) { const asp = canvas.clientWidth / Math.max(1, canvas.clientHeight), px = (x * 2 - 1) * asp * 1.612; let best = 9, y = 0; main.forEach(p => { const d = Math.abs(p[0] - px) + Math.max(0, p[1]) * .1; if (d < best) { best = d; y = p[1]; } }); return .5 - (y + .35) / 1.612 / 2; } };
  };
  return { petals, tree };
})();
