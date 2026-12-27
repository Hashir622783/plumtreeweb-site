// Harlock concept site. Every picture of the house was rendered by us; this file turns them into something you can walk around.
{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], calm = matchMedia("(prefers-reduced-motion: reduce)").matches, small = matchMedia("(max-width: 820px)").matches;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), size = small ? "s" : "l", two = n => String(n).padStart(2, "0");
  const pic = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
  const pool = async (jobs, n = 6) => { let k = 0; await Promise.all(Array.from({ length: n }, async () => { while (k < jobs.length) await jobs[k++](); })); };

  const ROOMS = {
    living: ["Living room", "Forty feet of glass and a wall of books. In the evening the sun comes in flat and lands on the back wall.", "gold"],
    table: ["Kitchen table", "It seats six, or two and a jigsaw puzzle. The terrace, the grass and the weather all stay on the other side of the glass.", "dusk"],
    bedroom: ["Bedroom", "The whole room hangs over the terrace. From the glass there's nothing in front of you but weather.", "gold"],
    pool: ["Pool room", "Concrete on three sides, water on the fourth. The slab above keeps the rain off and the noon sun out.", "dusk"],
    terrace: ["Terrace", "No step between the floor inside and the stone outside. Bare feet were consulted.", "gold"] };

  /* ---- The house: 31 angles in three kinds of light, blended as you drag ---- */
  const N = 31, LIGHT = ["day", "gold", "dusk"], turn = $("#turn"), ctx = turn.getContext("2d"), back = document.createElement("canvas"), bx = back.getContext("2d"), got = LIGHT.map(() => []);
  back.width = turn.width; back.height = turn.height;
  let angle = calm ? 9 : 1, spin = 0, held = null, time = .38, touched = false, dirty = true, spots = null, intro = 2;
  const near = (l, i) => { for (let d = 0; d < N; d++) { if (got[l][i - d]) return got[l][i - d]; if (got[l][i + d]) return got[l][i + d]; } return null; };
  const layer = (c, i) => { const t = time * 2, a = Math.min(1, t | 0), k = t - a, A = near(a, i), B = near(a + 1, i); c.globalAlpha = 1; if (A && k < 1) c.drawImage(A, 0, 0, turn.width, turn.height); if (B && k > 0) { c.globalAlpha = A ? k : 1; c.drawImage(B, 0, 0, turn.width, turn.height); } };
  const pins = $("#spots"), PIN = {};
  const cover = (el, u, v) => { const W = el.clientWidth, H = el.clientHeight, s = Math.max(W / 1200, H / 675), oy = small ? .5 : .92; return [(W - 1200 * s) * .5 + u * 1200 * s, (H - 675 * s) * oy + v * 675 * s]; };
  const paint = () => {
    dirty = false; const i = Math.floor(angle), f = angle - i; layer(ctx, clamp(i, 0, N - 1)); if (f > .02 && i + 1 < N) { layer(bx, i + 1); ctx.globalAlpha = f; ctx.drawImage(back, 0, 0); }
    if (spots) for (const k in PIN) { const p = spots[k], a = p[clamp(i, 0, N - 1)], b = p[Math.min(N - 1, i + 1)], [x, y] = cover(turn, a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f), ok = x > 10 && x < turn.clientWidth - 10; PIN[k].style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; PIN[k].style.visibility = ok ? "visible" : "hidden"; }
    turn.setAttribute("aria-valuenow", Math.round(angle * 4 - 60)); turn.setAttribute("aria-valuetext", `${Math.abs(Math.round(angle * 4 - 60))} degrees ${angle < 15 ? "left" : "right"} of the front`);
  };
  Object.keys(ROOMS).forEach(k => { if (k !== "terrace") { const b = document.createElement("button"); b.type = "button"; b.dataset.room = k; b.innerHTML = `<span>${ROOMS[k][0]}</span>`; b.setAttribute("aria-label", "Step into the " + ROOMS[k][0].toLowerCase()); pins.append(b); PIN[k] = b; } const t = document.createElement("button"); t.type = "button"; t.dataset.room = k; t.textContent = ROOMS[k][0]; $("#into").append(t); });
  const loop = t => {
    if (held === null) { if (Math.abs(spin) > .0004) { angle += spin; spin *= .93; dirty = true; if (angle < 0 || angle > N - 1) { angle = clamp(angle, 0, N - 1); spin = 0; } } else if (intro < 1 && !touched) { intro = Math.min(1, intro + 1 / 150); const k = 1 - Math.pow(1 - intro, 3); angle = 1 + 8 * k; dirty = true; } else if (Math.abs(angle - Math.round(angle)) > .004) { angle += (Math.round(angle) - angle) * .16; dirty = true; } }
    if (dirty && scrollY < innerHeight * 1.2) paint(); requestAnimationFrame(loop);
  };
  turn.addEventListener("pointerdown", e => { held = e.clientX; spin = 0; touched = true; turn.setPointerCapture(e.pointerId); $("#drag").classList.remove("on"); });
  turn.addEventListener("pointermove", e => { const tip = $("#drag"); if (held === null) { if (e.pointerType === "mouse" && !touched) { tip.classList.add("on"); tip.style.translate = `calc(${e.clientX}px + 1rem) calc(${e.clientY}px - 50%)`; } return; } const d = (held - e.clientX) / turn.clientWidth * 34; held = e.clientX; angle = clamp(angle + d, 0, N - 1); spin = d * .6; dirty = true; });
  ["pointerup", "pointercancel"].forEach(n => turn.addEventListener(n, () => { held = null; })); turn.addEventListener("pointerleave", () => $("#drag").classList.remove("on"));
  turn.addEventListener("keydown", e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); touched = true; angle = clamp(Math.round(angle) + d, 0, N - 1); dirty = true; } });
  addEventListener("resize", () => { dirty = true; });

  /* ---- The sun: slide it down the arc and the lamps come on ---- */
  const inp = $("#time"), ball = $("#ball"), arc = $(".arc"), len = arc.getTotalLength(); const COL = [[255, 246, 226], [255, 190, 110], [226, 92, 58]];
  const sun = () => { time = inp.value / 100; const p = arc.getPointAtLength(len * (.06 + time * .88)); ball.setAttribute("transform", `translate(${p.x} ${p.y})`); const m = 13 * 60 + Math.round(time * 45) * 10; const h = Math.floor(m / 60), c = `${(h + 11) % 12 + 1}:${two(m % 60)} ${h < 12 ? "AM" : "PM"}`; $("#clock").textContent = c; inp.setAttribute("aria-valuetext", c); const k = time * 2, a = Math.min(1, k | 0), f = k - a, q = COL[a].map((v, i) => Math.round(v + (COL[a + 1][i] - v) * f)); ball.style.setProperty("--sun", `rgb(${q})`); dirty = true; };
  inp.addEventListener("input", sun); sun();

  /* ---- Rooms: a wide picture wrapped around you, so looking around is really turning your head ---- */
  const dlg = $("#room"), look = $("#look"), gl = look.getContext("webgl", { antialias: false }), WIDE = 112 * Math.PI / 180, TALL = 48 * Math.PI / 180; let cur = null, U = null, rid = 0, yaw3 = 0, tilt = 0, ty3 = 0, tt = 0, zoom = 1; const cache = {};
  if (gl) {
    const P = gl.createProgram(), S = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(P, x); };
    S(gl.VERTEX_SHADER, "attribute vec2 p; varying vec2 v; void main() { v = p; gl_Position = vec4(p, 0., 1.); }");
    S(gl.FRAGMENT_SHADER, "precision highp float; varying vec2 v; uniform sampler2D img; uniform vec2 at, lens; void main() { vec3 d = normalize(vec3(v * lens, 1.)); float c = cos(at.y), s = sin(at.y); d.yz = vec2(d.y * c + d.z * s, d.z * c - d.y * s); vec2 a = vec2(atan(d.x, d.z) + at.x, asin(d.y)); gl_FragColor = texture2D(img, clamp(a / vec2(3.90954, 1.67552) + .5, .001, .999)); }");
    gl.linkProgram(P); gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const loc = gl.getAttribLocation(P, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    U = Object.fromEntries(["at", "lens", "img"].map(n => [n, gl.getUniformLocation(P, n)]));
  }
  const tex = im => { gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); };
  const lens = () => { const a = look.clientWidth / look.clientHeight, y = Math.min(Math.tan(.60), 1.02 / a) * zoom, x = y * a; return [x, y, WIDE - Math.atan(x), Math.max(0, TALL - Math.atan(y) - .03)]; };
  const see = t => { rid = 0; if (!dlg.open || !gl) return; const [x, y, my, mt] = lens(); if (!touchedRoom && !calm) ty3 = face + Math.sin((t - since) / 5200) * .3; ty3 = clamp(ty3, -my, my); tt = clamp(tt, -mt, mt); yaw3 += (ty3 - yaw3) * (calm ? 1 : .10); tilt += (tt - tilt) * (calm ? 1 : .10); zoom += (1 - zoom) * (calm ? 1 : .05); const d = Math.min(1.5, devicePixelRatio || 1), W = Math.round(look.clientWidth * d), H = Math.round(look.clientHeight * d); if (look.width !== W || look.height !== H) { look.width = W; look.height = H; gl.viewport(0, 0, W, H); } gl.uniform2f(U.lens, x, y); gl.uniform2f(U.at, yaw3, tilt); gl.drawArrays(gl.TRIANGLES, 0, 3); rid = requestAnimationFrame(see); };
  const flat = () => { if (!gl) { ty3 = clamp(ty3, -1.4, 1.4); look.style.backgroundPosition = `${50 + ty3 * 35.7}% 50%`; } }; // no WebGL: slide the wide picture instead
  let since = 0, hand = null, face = 0; const FACE = { living: -.12, bedroom: .62, pool: .34 }; // where each room looks first
  let touchedRoom = false, from = null;
  const fetchRoom = k => cache[k] || (cache[k] = pic(`pics/${k}-${size}.webp`));
  const order = Object.keys(ROOMS);
  const enter = async k => { cur = k; const nx = order[(order.indexOf(k) + 1) % order.length]; $("#rname").textContent = ROOMS[k][0]; $("#rabout").textContent = ROOMS[k][1]; $("#rnext").textContent = ROOMS[nx][0]; $("#rnext").dataset.room = nx; $("#rnext").setAttribute("aria-label", "Next room: " + ROOMS[nx][0]); const im = await fetchRoom(k); if (cur !== k || !im) return; if (gl) { tex(im); face = FACE[k] || 0; yaw3 = ty3 = face; tilt = tt = -.1; zoom = calm ? 1 : .72; since = performance.now(); touchedRoom = false; if (!rid) rid = requestAnimationFrame(see); } else { ty3 = FACE[k] || 0; look.style.background = `url(${im.src}) 50%/auto 135%`; flat(); } fetchRoom(nx); };
  const open = (k, x, y, b) => { from = b; dlg.style.setProperty("--x", x + "px"); dlg.style.setProperty("--y", y + "px"); dlg.classList.remove("out"); touchedRoom = false; enter(k).then(() => { if (!dlg.open) { dlg.showModal(); document.documentElement.style.overflow = "hidden"; $("#rout").focus({ preventScroll: true }); if (!rid) rid = requestAnimationFrame(see); } }); };
  const leave = () => { dlg.classList.add("out"); setTimeout(() => { dlg.close(); dlg.classList.remove("out"); document.documentElement.style.overflow = ""; from && from.focus({ preventScroll: true }); }, calm ? 0 : 680); };
  document.addEventListener("click", e => { const b = e.target.closest("[data-room]"); if (!b) return; const r = b.getBoundingClientRect(); if (dlg.open) { look.animate([{ opacity: 1 }, { opacity: 0 }], { duration: calm ? 0 : 220, fill: "forwards" }).finished.then(() => enter(b.dataset.room)).then(() => look.animate([{ opacity: 0 }, { opacity: 1 }], { duration: calm ? 0 : 420, fill: "forwards" })); } else open(b.dataset.room, r.left + r.width / 2, r.top + r.height / 2, b); });
  $("#rout").addEventListener("click", leave); dlg.addEventListener("cancel", e => { e.preventDefault(); leave(); });
  look.addEventListener("pointerdown", e => { hand = [e.clientX, e.clientY]; touchedRoom = true; look.setPointerCapture(e.pointerId); }); look.addEventListener("pointermove", e => { if (!hand) return; const k = 2.1 * lens()[0] / look.clientWidth; ty3 -= (e.clientX - hand[0]) * k; tt += (e.clientY - hand[1]) * k; hand = [e.clientX, e.clientY]; flat(); }); ["pointerup", "pointercancel"].forEach(n => look.addEventListener(n, () => { hand = null; }));
  dlg.addEventListener("keydown", e => { const d = { ArrowLeft: [-.2, 0], ArrowRight: [.2, 0], ArrowUp: [0, .14], ArrowDown: [0, -.14] }[e.key]; if (d) { e.preventDefault(); touchedRoom = true; ty3 += d[0]; tt += d[1]; flat(); } });
  pins.addEventListener("pointerover", e => { const b = e.target.closest("[data-room]"); if (b) fetchRoom(b.dataset.room); });

  /* ---- The film: 37 pictures, scrolled and cross-faded ---- */
  const film = $("#film"), fx = film.getContext("2d"), build = $("#build"), fr = [], FN = 72, week = $("#week"), stages = $$("#stages li"); let want = 0, at = 0, gid = 0, nap = 0;
  const find = (i, d) => { while (i >= 0 && i < FN && !fr[i]) i += d; return i >= 0 && i < FN ? i : -1; };
  const show = () => { let a = find(Math.floor(at), -1), b = find(Math.floor(at) + 1, 1); if (a < 0) a = b; if (a < 0) return; fx.globalAlpha = 1; fx.drawImage(fr[a], 0, 0, 1200, 675); const k = b > a ? clamp((at - a) / (b - a)) : 0; if (k > .01) { fx.globalAlpha = k; fx.drawImage(fr[b], 0, 0, 1200, 675); } };
  const glide = () => { const d = want - at; if (Math.abs(d) < .01) { at = want; gid = 0; show(); return; } at += d * (calm ? 1 : .24); show(); gid = requestAnimationFrame(glide); };
  const reel = x => { want = x; if (!gid) gid = requestAnimationFrame(glide); clearTimeout(nap); nap = setTimeout(() => { const a = find(Math.floor(want), -1), b = find(Math.ceil(want), 1); want = b < 0 || (a >= 0 && want - a <= b - want) ? Math.max(a, 0) : b; if (!gid) gid = requestAnimationFrame(glide); }, 130); };
  const head = $("#head"), yours = $("#yours"); const roll = () => { const y = yours.getBoundingClientRect(); head.classList.toggle("ink", y.top < 34 && y.bottom > 34); const r = build.getBoundingClientRect(), p = clamp(-r.top / (r.height - innerHeight)); if (r.top < innerHeight && r.bottom > 0) { reel(clamp(p * 1.06) * (FN - 1)); week.textContent = Math.max(1, Math.round(clamp(p / .84) * 34)); const n = p < .2 ? 0 : p < .43 ? 1 : p < .74 ? 2 : 3; stages.forEach((s, i) => { s.classList.toggle("on", i === n); s.classList.toggle("past", i < n); }); } };
  let wait = false, was = scrollY; const bar = $("#head");
  const tuck = () => { const y = scrollY; if (Math.abs(y - was) > 6) { bar.classList.toggle("away", y > was && y > innerHeight * .4); was = y; } }; // out of the way going down, back when you scroll up
  addEventListener("scroll", () => { if (!wait) { wait = true; requestAnimationFrame(() => { wait = false; roll(); tuck(); dirty = true; }); } }, { passive: true });

  /* ---- Finishes ---- */
  const SKINS = { cedar: ["Cedar", "Red now, silver in about five years if you leave it alone. Oil it every other summer and it stays red.", 0], charred: ["Charred larch", "Burnt on purpose. Rot, bugs and house painters all lose interest in it.", 11], silver: ["Weathered larch", "Skips the awkward years and arrives already faded.", 6], oak: ["White oak", "Heavy, slow to cut and slow to complain. The one your grandchildren will thank you for.", 19] };
  const walls = $("#walls"), sw = $("#swatches"); let skin = "cedar";
  sw.innerHTML = Object.keys(SKINS).map(k => `<button type="button" data-s="${k}" aria-pressed="false" aria-label="${SKINS[k][0]}" style="background-image:url(pics/swatch-${k}.webp)"></button>`).join("");
  const wear = async (k, x, y) => { skin = k; $$("button", sw).forEach(b => b.setAttribute("aria-pressed", b.dataset.s === k)); const s = SKINS[k]; $("#about").innerHTML = `<b>${s[0]}</b>${s[1]} ${s[2] ? `Adds about $${s[2]} a square foot.` : "Included in the price."}`; quote(); const im = await pic(`pics/skin-${k}-${size}.webp`); if (skin !== k || !im) return; im.alt = `The house in ${s[0].toLowerCase()}`; if (x !== undefined && !calm) { im.className = "in"; im.style.setProperty("--x", x + "px"); im.style.setProperty("--y", y + "px"); } walls.append(im); setTimeout(() => { while (walls.children.length > 1 && walls.lastChild === im) walls.firstChild.remove(); }, 1200); };
  sw.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; const r = b.getBoundingClientRect(), w = walls.getBoundingClientRect(); wear(b.dataset.s, r.left + r.width / 2 - w.left, r.top - w.top); });

  /* ---- A sentence you can drag, and the little model that follows it ---- */
  const V = { size: { v: 2400, min: 1000, max: 5200, step: 100, px: 5, say: v => v.toLocaleString("en-US") + " square feet" }, floors: { v: 2, min: 1, max: 3, step: 1, px: 60, say: v => ["one floor", "two floors", "three floors"][v - 1] }, beds: { v: 3, min: 1, max: 6, step: 1, px: 44, say: v => ["one bedroom", "two bedrooms", "three bedrooms", "four bedrooms", "five bedrooms", "six bedrooms"][v - 1] }, skin: { v: 0, min: 0, max: 3, step: 1, px: 60, say: v => SKINS[Object.keys(SKINS)[v]][0].toLowerCase() } };
  const words = Object.fromEntries($$("#line button").map(b => [b.dataset.v, b])), M = { w: 6, d: 4, f: 2, b: 3 };
  const quote = () => { const k = Object.keys(SKINS); V.skin.v = k.indexOf(skin); for (const n in V) { const q = V[n], b = words[n]; b.textContent = q.say(q.v); b.setAttribute("aria-valuemin", q.min); b.setAttribute("aria-valuemax", q.max); b.setAttribute("aria-valuenow", q.v); b.setAttribute("aria-valuetext", q.say(q.v)); } const s = V.size.v, c = s * (372 + SKINS[skin][2] + (V.floors.v - 1) * 9) + V.beds.v * 14000 + 96000; $("#cost").textContent = c >= 995000 ? "$" + (c / 1e6).toFixed(2) + "M" : "$" + Math.round(c / 1000) + "K"; $("#when").textContent = `give or take 8%, and about ${Math.round(16 + s / 170 + V.floors.v * 2)} weeks on site`; };
  const put = (n, v) => { const q = V[n]; v = clamp(Math.round(v / q.step) * q.step, q.min, q.max); if (v === q.v) return; q.v = v; if (n === "skin") wear(Object.keys(SKINS)[v]); else quote(); };
  for (const n in words) { const b = words[n], q = V[n]; let x0 = null, v0 = 0, moved = 0; b.addEventListener("pointerdown", e => { x0 = e.clientX; v0 = q.v; moved = 0; b.classList.add("held"); b.setPointerCapture(e.pointerId); }); b.addEventListener("pointermove", e => { if (x0 === null) return; const d = e.clientX - x0; moved = Math.max(moved, Math.abs(d)); if (moved > 4) put(n, v0 + d / q.px * q.step); }); ["pointerup", "pointercancel"].forEach(t => b.addEventListener(t, () => { x0 = null; b.classList.remove("held"); })); b.addEventListener("click", () => { if (moved > 4) return; const j = n === "size" ? 400 : 1; put(n, q.v + j > q.max ? q.min : q.v + j); }); b.addEventListener("keydown", e => { const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key]; if (d) { e.preventDefault(); put(n, q.v + d * q.step); } }); }
  const cv = $("#model"), c = cv.getContext("2d"), TINT = { cedar: [168, 78, 42], charred: [44, 41, 42], silver: [158, 152, 143], oak: [203, 153, 95] }; let tint = [...TINT.cedar], yaw = -.62, grab = null, mspin = 0, live = false;
  const model = () => {
    if (!live) return; const s = V.size.v, foot = s / (V.floors.v * .82 + .18), T = { w: Math.sqrt(foot) * .148, d: Math.sqrt(foot) * .088, f: V.floors.v, b: V.beds.v }; for (const k in T) M[k] += (T[k] - M[k]) * (calm ? 1 : .12); tint = tint.map((v, i) => v + (TINT[skin][i] - v) * (calm ? 1 : .1)); if (grab === null) { yaw += mspin; mspin *= .94; if (!calm && Math.abs(mspin) < .0015) yaw += Math.sin(performance.now() / 4200) * .0011; }
    c.clearRect(0, 0, 900, 760); const cy = Math.cos(yaw), sy = Math.sin(yaw), P = (x, y, z) => { const X = x * cy - y * sy, Y = x * sy + y * cy; return [450 + X * 50, 500 + Y * 25 - z * 46, Y]; }, poly = (pts, col) => { c.beginPath(); pts.forEach((p, i) => c[i ? "lineTo" : "moveTo"](p[0], p[1])); c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = col; c.lineWidth = .8; c.stroke(); };
    const rgb = (a, k) => `rgb(${a.map(v => Math.round(clamp(v * k, 0, 255)))})`;
    // the hill, cut from sheets of card like an architect's model
    const sheet = (r, z, col, ox, oy) => { const ring = h => Array.from({ length: 64 }, (_, i) => { const a = i / 64 * 6.2832, q = r * (1 + .07 * Math.sin(a * 3 + 1 + r) + .045 * Math.sin(a * 5 + r * 2)); return P(Math.cos(a) * q * 1.25 + ox, Math.sin(a) * q + oy, h); }); poly(ring(z - .17), rgb(col, .74)); poly(ring(z - .03), rgb(col, .82)); poly(ring(z), rgb(col, 1)); };
    c.save(); c.filter = "blur(14px)"; c.beginPath(); c.ellipse(450, 580, 360, 120, 0, 0, 7); c.fillStyle = "#15191833"; c.fill(); c.restore();
    const card = [241, 239, 233]; for (let i = 0; i < 5; i++) sheet(6.3 - i * .62, -.92 + i * .20, card.map(v => v - 7 * (4 - i) - 5), 0, -.25 * i + .5);
    const boxx = (x0, x1, y0, y1, z0, z1, col, win) => { // walls that face us, then the roof
      const F = [[[x0, y1], [x1, y1], 0, 1], [[x1, y0], [x0, y0], 0, -1], [[x1, y1], [x1, y0], 1, 0], [[x0, y0], [x0, y1], -1, 0]]; F.forEach(([a, b, nx, ny]) => { const face = nx * sy + ny * cy; if (face <= 0) return; const k = .66 + .42 * Math.max(0, nx * (cy * .2 + sy) + ny * (cy - sy * .2)); poly([P(...a, z0), P(...b, z0), P(...b, z1), P(...a, z1)], rgb(col, k)); if (win && ny) { const n = win; for (let i = 0; i < Math.ceil(n); i++) { const on = clamp(n - i), L = (b[0] - a[0]) / Math.max(n, 1), xa = a[0] + L * (i + .10), xb = a[0] + L * (i + .10 + .80 * on), g = [P(xa, a[1], z0 + .25), P(xb, a[1], z0 + .25), P(xb, a[1], z1 - .22), P(xa, a[1], z1 - .22)]; if (on > .02) poly(g, ny > 0 ? "#ffcf87" : "#39403e"); } } });
      poly([P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)], rgb(col, 1.18)); };
    const w = M.w / 2, d = M.d / 2, stone = [222, 219, 211]; c.save(); c.filter = 'blur(7px)'; poly([P(-w - .6, d + 1.5, 0), P(w + .9, d + 1.5, 0), P(w + 2.6, d - .1, 0), P(w + 2.6, -d - .6, 0), P(-w, -d - .3, 0)], '#15191840'); c.restore(); const tree = (x, y, r) => { const p = P(x, y, 0), q = P(x, y, 1.9 * r); c.strokeStyle = "#4a3433"; c.lineWidth = 7 * r; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); [[0, 0, 40], [-28, 10, 28], [28, 8, 30], [6, -24, 28]].forEach(([a, b, s], i) => { c.beginPath(); c.arc(q[0] + a * r, q[1] + b * r - 18 * r, s * r, 0, 7); c.fillStyle = ["#e9a3b5", "#df8fa5", "#efb0c0", "#f6c6d1"][i]; c.fill(); }); };
    const T1 = [-w - 1.5, d + .5, 1], far = P(...T1.slice(0, 2), 0)[2] < 0; if (far) tree(...T1); boxx(-w - .6, w + .9, -d - .3, d + 1.5, 0, .12, stone); const fl = Math.ceil(M.f - .02), per = M.b / Math.max(1, M.f);
    for (let i = 0; i < fl; i++) { const on = clamp(M.f - i), z = .12 + i * 1.62, sh = i % 2 ? .75 : 0; if (on < .02) continue; boxx(-w - sh, w - (i ? 1.1 : 0), -d + (i ? .2 : 0), d + sh * .8, z, z + 1.46 * on, i || fl === 1 ? tint : stone.map(v => v * .93), 1 + per); boxx(-w - sh - .28, w - (i ? .8 : -.3), -d - .15, d + sh * .8 + .32, z + 1.46 * on, z + 1.60 * on, [236, 233, 226]); }
    if (!far) tree(...T1); requestAnimationFrame(model);
  };
  cv.addEventListener("pointerdown", e => { grab = e.clientX; cv.setPointerCapture(e.pointerId); }); cv.addEventListener("pointermove", e => { if (grab === null) return; mspin = -(e.clientX - grab) * .008; yaw += mspin; grab = e.clientX; }); ["pointerup", "pointercancel"].forEach(t => cv.addEventListener(t, () => { grab = null; }));
  new IntersectionObserver(e => { const v = e[0].isIntersecting; if (v && !live) { live = true; requestAnimationFrame(model); } live = v; }).observe(cv);
  $("#ask").addEventListener("submit", e => { e.preventDefault(); const f = e.target.elements.email; $("#told").innerHTML = f.checkValidity() ? 'This is where Harlock would email you the drawings. Harlock is made up, so nothing was sent. <a href="../../index.html#contact">Want a site like this?</a>' : "That email address looks unfinished."; if (!f.checkValidity()) f.focus(); });

  /* ---- Load the first few angles, open the door, then fetch the rest ---- */
  const step = small ? 2 : 1, all = [...Array(N).keys()].filter(i => i % step === 0), first = all.filter(i => i % 4 === 0), rest = all.filter(i => i % 4); let n = 0; const lines = $$(".load path"), total = first.length * 3 + 1;
  const tick = () => { n++; const p = n / total; $("#pct").textContent = Math.round(p * 100) + "%"; lines.forEach((l, i) => l.style.setProperty("--d", clamp(p * (lines.length + 1.5) - i).toFixed(2))); };
  const one = (l, i) => async () => { const im = await pic(`turn/${size}/${LIGHT[l]}-${two(i)}.webp`); if (im) got[l][i] = im; dirty = true; };
  const jobs = is => is.flatMap(i => [1, 0, 2].map(l => one(l, i)));
  (async () => {
    spots = await fetch("pics/spots.json").then(r => r.json()).catch(() => null); tick(); requestAnimationFrame(loop); wear("cedar"); quote();
    await pool(jobs(first).map(j => async () => { await j(); tick(); })); setTimeout(() => { intro = calm ? 1 : 0; $("#load").classList.add("go"); setTimeout(() => $("#load").remove(), 1300); }, calm ? 0 : 350);
    await pool(jobs(rest)); const ids = [...Array(FN).keys()].filter(i => i % 2 === 0 || i === FN - 1); ids.sort((a, b) => (a % 8 ? 1 : 0) - (b % 8 ? 1 : 0) || a - b); await pool(ids.map(i => async () => { const im = await pic(`../../film/${size}/${two(i)}.webp`); if (im) fr[i] = im; if (!gid) show(); }));
  })();
}
