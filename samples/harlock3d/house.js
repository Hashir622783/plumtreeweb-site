// The Harlock scale model: every wall, stud, tree and chair is made here from numbers, so the house can change while you look at it.
// House(options) returns { root, parts, lift } where parts know when they arrive during the build.
const House = (() => {
  const T = THREE, W = .24;
  let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + R() * (b - a);

  /* Materials: drawn on small canvases, sized in metres */
  const paint = (w, h, mw, mh, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1 / mw, 1 / mh); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
  const speck = (g, w, h, n, a, dark = "0,0,0", light = "255,255,255") => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${R() < .5 ? dark : light},${R() * a})`; g.fillRect(R() * w, R() * h, rr(1, 3), rr(1, 3)); } };
  const boards = (base, spread, gap, seam) => paint(512, 512, 1.6, 1.6, (g, w, h) => { const n = 11; for (let i = 0; i < n; i++) { const [H, S, L] = base, x = i * w / n; g.fillStyle = `hsl(${H + rr(-3, 3)} ${S + rr(-5, 5)}% ${L + rr(-spread, spread)}%)`; g.fillRect(x, 0, w / n + 1, h); for (let k = 0; k < 26; k++) { g.fillStyle = `hsla(${H} ${S}% ${L - 16}% / ${R() * .3})`; g.fillRect(x + R() * w / n, 0, rr(.5, 1.6), h); } g.fillStyle = seam; g.fillRect(x, 0, gap, h); } });
  const bricks = (hue, sat, lig, mortar) => paint(512, 512, 1.92, 1.28, (g, w, h) => { g.fillStyle = mortar; g.fillRect(0, 0, w, h); const bw = w / 8, bh = h / 16; for (let y = 0; y < 16; y++) for (let x = -1; x < 9; x++) { g.fillStyle = `hsl(${hue + rr(-6, 6)} ${sat + rr(-10, 8)}% ${lig + rr(-9, 9)}%)`; g.fillRect(x * bw + (y % 2 ? bw / 2 : 0) + 2, y * bh + 2, bw - 4, bh - 4); } speck(g, w, h, 5000, .14); });
  const plain = (col, n, a) => paint(256, 256, 2.4, 2.4, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); speck(g, w, h, n, a); });
  const mat = (map, o = {}) => new T.MeshStandardMaterial({ map, roughness: .92, metalness: 0, ...o });
  const tone = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .9, metalness: 0, ...o });
  const M = {
    timber: mat(boards([28, 40, 55], 8, 3, "#5d3d24")), dark: mat(boards([215, 9, 24], 3, 3, "#101318")), brick: mat(bricks(14, 46, 44, "#cbbfb2")), pale: mat(bricks(30, 14, 74, "#e4ddd2")),
    render: mat(plain("#f1ede4", 1600, .05)), concrete: mat(plain("#b9b7b1", 3200, .13)), card: tone("#f6f3ec"), cork: mat(plain("#c49a6c", 6000, .22)), oak: mat(boards([33, 42, 62], 5, 1, "#8a6844")),
    ply: mat(boards([36, 44, 74], 1.5, 0, "transparent")), pine: tone("#e2bd86"), grass: mat(plain("#9db36d", 9000, .2)), flower: tone("#e9e4d4"), leaf: tone("#86a565", { flatShading: true }), bark: tone("#6b4c37"),
    metal: tone("#3b4148", { roughness: .55, metalness: .25 }), frame: tone("#23262a", { roughness: .6 }), road: mat(plain("#6d6f72", 5000, .16)), orange: tone("#ff5a1f"), sofa: tone("#d9622b"), linen: tone("#e8e0d2"), sage: tone("#8fa08a"), steel: tone("#a9adb0", { roughness: .4, metalness: .4 }),
    water: tone("#3aa6b9", { roughness: .4, metalness: 0 }), glass: new T.MeshStandardMaterial({ color: "#bcd3da", roughness: .06, metalness: .35, transparent: true, opacity: .3, emissive: "#ffb765", emissiveIntensity: 0, depthWrite: false })
  };

  /* Geometry helpers. Boxes get their picture in metres, like the walls */
  const box = (w, h, d, x = 0, y = 0, z = 0) => { const g = new T.BoxGeometry(w, h, d), u = g.attributes.uv, s = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let i = 0; i < 24; i++) { const [a, b] = s[i >> 2]; u.setXY(i, u.getX(i) * a, u.getY(i) * b); } g.translate(x + w / 2, y + h / 2, z + d / 2); return g; };
  const join = gs => T.mergeGeometries(gs.map(g => g.index ? g.toNonIndexed() : g));
  const mesh = (g, m, cast = true) => { const o = new T.Mesh(Array.isArray(g) ? join(g) : g, m); o.castShadow = cast; o.receiveShadow = true; return o; };
  const rect = (s, x, y, w, h) => { s.moveTo(x, y); s.lineTo(x + w, y); s.lineTo(x + w, y + h); s.lineTo(x, y + h); s.closePath(); return s; };
  const slab = (shape, d) => new T.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false, curveSegments: 20 });
  const poly = pts => { const s = new T.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return s; };

  const make = opt => {
    seed = 7; const root = new T.Group(), roofG = new T.Group(), upG = new T.Group(), parts = []; root.add(roofG, upG);
    const add = (o, tag, a, b, how = "drop", to = root) => { to.add(o); parts.push({ o, tag, a, b, how, y: o.position.y }); return o; };
    const two = opt.floors === 2, G = { x0: -6, x1: 4, z0: -3.5, z1: 3.5, y: .35, h: 3 }, U = { x0: -2.6, x1: 5.3, z0: -3.15, z1: 3.15, y: 3.62, h: 2.8 };
    const skin = { timber: [M.render, M.timber], brick: [M.brick, M.render], dark: [M.pale, M.dark] }[opt.walls];

    /* Ground: a ply board, stacked card contours, a lawn, a road */
    const board = new T.Shape(); { const w = 15, h = 11, r = .15; board.moveTo(-w + r, -h); board.lineTo(w - r, -h); board.absarc(w - r, -h + r, r, -Math.PI / 2, 0); board.lineTo(w, h - r); board.absarc(w - r, h - r, r, 0, Math.PI / 2); board.lineTo(-w + r, h); board.absarc(-w + r, h - r, r, Math.PI / 2, Math.PI); board.lineTo(-w, -h + r); board.absarc(-w + r, -h + r, r, Math.PI, Math.PI * 1.5); }
    const flat = (s, d, y) => { const g = slab(s, d); g.rotateX(-Math.PI / 2); g.translate(0, y, 0); return g; };
    root.add(mesh(flat(board, .7, -.95), M.ply));
    const hill = k => { const s = new T.Shape(), n = 44, x1 = 15, z1 = 11; s.moveTo(-x1, z1); for (let i = 0; i <= n; i++) { const x = -x1 + i / n * x1 * 2; s.lineTo(x, 4.6 + k * 1.55 + Math.sin(x * .33 + k * .7) * .8 + Math.sin(x * .8 + k) * .25 - x * .05); } s.lineTo(x1, z1); s.closePath(); return s; };
    root.add(mesh(box(30, .25, 18.4, -15, -.25, -11), M.grass)); for (let k = 0; k < 4; k++) root.add(mesh(flat(hill(k), .3, k * .3), k === 3 ? M.card : M.card));
    root.add(mesh(box(30, .2, 2.7, -15, -.25, 8.3), M.road), mesh(box(30, .28, .9, -15, -.25, 7.4), M.concrete)); for (let i = 0; i < 8; i++) root.add(mesh(box(1.6, .02, .1, -14 + i * 3.8, -.045, 9.6), M.card, false));

    /* The empty lot: stakes and string */
    const pegs = [[-6.4, -3.9], [4.4, -3.9], [4.4, 3.9], [-6.4, 3.9]], lot = []; pegs.forEach(([x, z], i) => { const [p, q] = pegs[(i + 1) % 4]; lot.push(box(.12, 1, .12, x - .06, 0, z - .06), box(Math.abs(p - x) || .035, .035, Math.abs(q - z) || .035, Math.min(x, p), .72, Math.min(z, q))); });
    add(mesh(lot, M.orange), "lot", .02, .1, "lot");

    /* Base, floors and stairs */
    add(mesh(box(10.4, .6, 7.4, -6.2, -.25, -3.7), M.concrete), "core", .1, .2, "rise");
    add(mesh([box(1.7, .17, 1, -2.35, 0, 3.7), box(1.7, .17, .5, -2.35, .17, 3.7)], M.concrete), "core", .17, .22, "pop");
    add(mesh(box(9.52, .03, 6.52, -5.76, .35, -3.26), M.oak, false), "core", .62, .68, "pop");

    /* Walls with real openings; the glass and frames travel with them */
    const volume = (v, holes, m, tag, at, to) => {
      const len = { f: v.x1 - v.x0, b: v.x1 - v.x0, l: v.z1 - v.z0, r: v.z1 - v.z0 }, spots = { f: [v.x0, v.z1 - W, 0], b: [v.x0, v.z0, 0], l: [v.x0 + W, v.z0, 1], r: [v.x1, v.z0, 1] }, studs = [];
      Object.entries(holes).forEach(([side, list], n) => {
        const L = len[side], [px, pz, turn] = spots[side], s = rect(new T.Shape(), 0, 0, L, v.h), fr = [], gl = [];
        list.forEach(([x, y, w, h, bars = 1, door]) => {
          s.holes.push(rect(new T.Path(), x, y, w, h)); const f = .07, z = side === "f" || side === "l" ? W - .16 : .04;
          fr.push(box(w, f, .12, x, y, z), box(w, f, .12, x, y + h - f, z), box(f, h, .12, x, y, z), box(f, h, .12, x + w - f, y, z)); for (let i = 1; i < bars; i++) fr.push(box(f, h, .1, x + w * i / bars - f / 2, y, z));
          if (door) fr.push(box(w, h, .06, x, y, z + .02)); else gl.push(box(w - f, h - f, .02, x + f / 2, y + f / 2, z + .05));
        });
        const g = new T.Group(); g.position.set(px, v.y, pz); if (turn) g.rotation.y = -Math.PI / 2;
        g.add(mesh(slab(s, W), m)); if (fr.length) g.add(mesh(fr, M.frame)); if (gl.length) { const q = mesh(gl, M.glass, false); q.renderOrder = 2; q.receiveShadow = false; g.add(q); }
        add(g, tag, at + n * .03, at + .09 + n * .03, "drop", to);
        for (let x = 0; x <= L + .01; x += .6) if (!list.some(o => x > o[0] - .05 && x < o[0] + o[2] + .05)) studs.push([x, 0, v.h, side]); studs.push([0, v.h - .12, .12, side, L], [0, 0, .1, side, L]);
      });
      const I = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), M.pine, studs.length), mx = new T.Matrix4(), q = new T.Quaternion(); I.castShadow = I.receiveShadow = true; I.frustumCulled = false;
      const pose = studs.map(([x, y, h, side, L]) => { const [px, pz, turn] = spots[side], w = L || .1, d = .16, c = x + (L ? L / 2 : 0), off = W / 2; return turn ? { p: [px - off, v.y + y, pz + c], s: [d, h, w] } : { p: [px + c, v.y + y, pz + off], s: [w, h, d] }; });
      const set = k => { pose.forEach(({ p, s }, i) => { const e = Math.min(1, Math.max(0, k * 1.6 - i / pose.length * .6)), h = s[1] * e, z = e > .001 ? 1 : 0; mx.compose(new T.Vector3(p[0], p[1] + h / 2, p[2]), q, new T.Vector3(s[0] * z, h || 0, s[2] * z)); I.setMatrixAt(i, mx); }); I.instanceMatrix.needsUpdate = true; }; set(1);
      add(I, "frame", at - .32, at - .14, "studs", to); parts[parts.length - 1].set = set; parts[parts.length - 1].gone = at + .22;
    };
    volume(G, { f: [[.7, .9, 2.4, 1.5, 2], [4, 0, 1.15, 2.35, 1, 1], [5.8, .12, 3.6, 2.45, 3]], l: [[2, .12, 3, 2.4, 2]], b: [[1, 1, 1.6, 1.2], [5, .12, 3.8, 2.4, 3]], r: [[1.6, .9, 1.2, 1.3]] }, skin[0], "walls", .6, root);
    const deckTop = y => add(mesh(box(10.1, .24, 7.1, -6.05, y, -3.55), M.card), "upper", .5, .56, "drop", upG);

    /* Rooms, in card and cloth */
    const y = .38, lo = [box(.12, 2.5, 3.4, -2.6, y, -3.2), box(3.1, 2.5, .12, -5.7, y, .2), box(.12, 2.5, 2.2, .1, y, -3.2)];
    root.add(...[[lo, M.card], [[box(2.6, .92, .95, -5.2, y, 1.55), box(.65, 2.1, .7, -5.7, y, .4), box(2.1, .9, .62, -4.9, y, .4)], M.sage], [[box(2.7, .06, 1.05, -5.25, y + .92, 1.5), box(2.1, .05, .64, -4.9, y + .9, .4)], M.card], [[box(2.7, .42, .95, .5, y, 1.7), box(2.7, .82, .22, .5, y, 2.5), box(.9, .42, 1.5, .5, y, .3)], M.sofa], [[box(1.2, .3, .7, 1.6, y, .55), box(2, .74, .9, 1.2, y, -2.6), box(1.5, .74, .7, -5.2, y, -2.8)], M.pine], [[box(3.2, .02, 2.6, .4, y, .1)], M.linen]].map(([g, m]) => { const o = mesh(g, m); parts.push({ o, tag: "rooms", a: .58, b: .62, how: "pop", y: 0 }); return o; }));

    /* Upstairs */
    if (two) {
      deckTop(3.35); add(mesh([box(1.65, .24, 6.3, 4.05, 3.35, -3.15)], M.card), "upper", .52, .57, "drop", upG); add(mesh([box(.14, 3, .14, 5, .35, 2.8), box(.14, 3, .14, 5, .35, -2.9)], M.frame), "upper", .5, .54, "rise");
      volume(U, { f: [[.8, .8, 1.5, 1.5, 2], [3.3, .8, .8, 1.5], [5.1, .25, 2.1, 2.2, 2]], l: [[2.2, .1, 2, 2.2, 2]], b: [[1, .9, 1.6, 1.2], [5, .9, 1.6, 1.2]], r: [[2.2, .8, 1.8, 1.3, 2]] }, skin[1], "upper", .7, upG);
      const f = 3.62, up = [[[box(7.4, .03, 5.8, -2.35, f, -2.9)], M.oak], [[box(.12, 2.4, 5.8, 1.5, f, -2.9), box(3.4, 2.4, .12, 1.6, f, -.4)], M.card], [[box(1.9, .5, 2.1, 2.5, f, .6), box(1.5, .5, 2, -1.5, f, -2.4)], M.linen], [[box(1.9, .95, .12, 2.5, f, 2.72), box(1.5, .95, .12, -1.5, f, -2.6), box(1.7, .14, .7, 2.6, f + .5, .7)], M.sofa], [[box(1.7, .56, .8, 3.2, f, -2.6), box(1.1, .8, .5, 1.75, f, -1)], M.card], [[box(.6, 2, 2.2, -.1, f, .4), box(1.3, .74, .6, -2.2, f, 1.9)], M.pine]];
      up.forEach(([g, m]) => add(mesh(g, m), "upper", .64, .69, "pop", upG));
      const rail = [box(.05, .05, 6.8, -5.95, 4.45, -3.4), box(3.3, .05, .05, -5.95, 4.45, 3.35), box(3.3, .05, .05, -5.95, 4.45, -3.4)]; for (let z = -3.4; z <= 3.4; z += .34) rail.push(box(.03, .86, .03, -5.94, 3.59, z)); for (let x = -5.9; x < -2.7; x += .34) rail.push(box(.03, .86, .03, x, 3.59, 3.36), box(.03, .86, .03, x, 3.59, -3.39)); add(mesh(rail, M.frame), "upper", .84, .9, "pop", upG);
      add(mesh([box(3, .02, 6.6, -5.8, 3.59, -3.3)], M.cork, false), "upper", .6, .66, "pop", upG);
    }

    /* Roofs */
    const B = two ? U : G, top = B.y + B.h, o = .5, x0 = B.x0 - o, x1 = B.x1 + o, zz = B.z1, wood = two ? skin[1] : skin[0], along = (pts, w, x) => { const g = slab(poly(pts), w); g.rotateY(-Math.PI / 2); g.scale(-1, 1, 1); const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i += 3) [p, n, g.attributes.uv].forEach(a => { for (let c = 0; c < a.itemSize; c++) { const k = a.array[i * a.itemSize + c]; a.array[i * a.itemSize + c] = a.array[(i + 1) * a.itemSize + c]; a.array[(i + 1) * a.itemSize + c] = k; } }); for (let i = 0; i < n.count; i++) n.setX(i, -n.getX(i)); g.computeVertexNormals(); g.translate(x, 0, 0); return g; };
    const seams = (pts, n) => { const [a, b] = pts, out = []; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0 - .05) * i / n, g = new T.BoxGeometry(.05, .07, Math.hypot(b[0] - a[0], b[1] - a[1])); g.rotateX(-Math.atan2(b[1] - a[1], b[0] - a[0])); g.translate(x + .025, (a[1] + b[1]) / 2, (a[0] + b[0]) / 2); out.push(g); } return out; };
    const plates = ps => ps.map(([a, b, th]) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), g = new T.BoxGeometry(x1 - x0, th, L); g.rotateX(-Math.atan2(b[1] - a[1], b[0] - a[0])); g.translate((x0 + x1) / 2, (a[1] + b[1]) / 2, (a[0] + b[0]) / 2); return g; });
    if (opt.roof === "flat") { add(mesh([box(x1 - x0, .3, zz * 2 + 1, x0, top, -zz - .5)], M.card), "roof", .84, .92, "drop", roofG); add(mesh(box(x1 - x0 - .5, .06, zz * 2 + .5, x0 + .25, top + .3, -zz - .25), M.cork), "roof", .85, .93, "drop", roofG); add(mesh([box(1.1, .5, 1.1, B.x0 + 1.4, top + .3, -1.6), box(1.8, .28, 1.2, B.x0 + 4, top + .3, -.4)], M.steel), "roof", .88, .95, "drop", roofG); }
    if (opt.roof === "gable") { const h = 2.3, e = zz + .5, d = h * .5 / zz; add(mesh([...plates([[[-e, top - d], [.02, top + h], .16], [[-.02, top + h], [e, top - d], .16]]), ...seams([[-e, top - d + .1], [0, top + h + .1]], 20), ...seams([[0, top + h + .1], [e, top - d + .1]], 20)], M.metal), "roof", .84, .92, "drop", roofG); [B.x0, B.x1 - W].forEach(x => add(mesh(along([[-zz, top], [zz, top], [0, top + h - .08]], W, x), wood), "roof", .8, .88, "drop", roofG)); add(mesh(box(.8, 2.3, .8, B.x0 + 1.3, top + .6, -1.9), M.brick), "roof", .88, .95, "drop", roofG); }
    if (opt.roof === "shed") { const h = 1.9, e = zz + .5, k = h / (zz * 2), at = z => top + (z + zz) * k; add(mesh([...plates([[[-e, at(-e) + .1], [e, at(e) + .1], .2]]), ...seams([[-e, at(-e) + .22], [e, at(e) + .22]], 20)], M.metal), "roof", .84, .92, "drop", roofG); [B.x0, B.x1 - W].forEach(x => add(mesh(along([[-zz, top], [zz, top], [zz, top + h]], W, x), wood), "roof", .8, .88, "drop", roofG)); const n = 5, w = B.x1 - B.x0, bars = [box(w, .12, W, B.x0, top, zz - W), box(w, .12, W, B.x0, top + h - .12, zz - W)]; for (let i = 0; i <= n; i++) bars.push(box(.14, h, W, B.x0 + (w - .14) * i / n, top, zz - W)); add(mesh(bars, M.frame), "roof", .8, .88, "drop", roofG); const q = mesh(box(w, h, .03, B.x0, top, zz - .14), M.glass, false); q.renderOrder = 2; add(q, "roof", .8, .88, "drop", roofG); }

    /* Extras */
    if (opt.garage) { const x = two ? 5.6 : 4.3; add(mesh([box(4.4, .35, 6, x, -.25, -3.6)], M.concrete), "garage", .5, .55, "rise"); const s = rect(new T.Shape(), 0, 0, 4.4, 2.7); s.holes.push(rect(new T.Path(), .5, 0, 3.4, 2.25)); const f = slab(s, W); f.translate(x, .1, 2.16); add(mesh([f, box(4.4, 2.7, W, x, .1, -3.6), box(W, 2.7, 5.6, x, .1, -3.4), box(W, 2.7, 5.6, x + 4.16, .1, -3.4)], skin[0]), "garage", .7, .78); const d = []; for (let i = 0; i < 5; i++) d.push(box(3.4, .42, .07, x + .5, .1 + i * .45, 2.2)); add(mesh(d, skin[0] === M.render ? M.timber : M.frame), "garage", .74, .82); add(mesh(box(4.8, .24, 6.5, x - .2, 2.8, -3.85), M.card), "garage", .8, .88); add(mesh(box(3.6, .06, 5.2, x + .4, -.02, 2.4), M.concrete), "garage", .8, .86, "pop"); const c = new T.Shape(); [[0, .3], [.05, .75], [.9, .95], [1.5, 1.42], [2.9, 1.45], [3.7, .98], [4.1, .9], [4.2, .3]].forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.closePath(); const car = slab(c, 1.7); car.translate(-2.1, 0, -.85); const wh = [[-1.3, .72], [1.25, .72], [-1.3, -.72], [1.25, -.72]].map(([a, b]) => { const g = new T.CylinderGeometry(.34, .34, .28, 20); g.rotateX(Math.PI / 2); g.translate(a, .34, b); return g; }); const k = new T.Group(); k.add(mesh(car, M.card), mesh(wh, M.frame)); k.rotation.y = Math.PI / 2; k.position.set(x + 2.2, .04, 5.1); add(k, "garage", .92, .97); }
    if (opt.pool) { const g = [box(6.6, .16, .7, -9, -.02, 4.4), box(6.6, .16, .7, -9, -.02, 6.6), box(.7, .16, 1.5, -9, -.02, 5.1), box(.7, .16, 1.5, -3.1, -.02, 5.1)]; add(mesh(g, M.concrete), "pool", .84, .9, "pop"); const w = mesh(box(5.2, .06, 1.5, -8.3, -.01, 5.1), M.water, false); add(w, "pool", .88, .94, "pop"); add(mesh([box(.7, .22, 1.7, -8.9, .14, 2.3), box(.7, .22, 1.7, -7.9, .14, 2.3)], M.linen), "pool", .92, .97); }
    if (opt.deck) { const g = [], b = []; for (let i = 0; i < 14; i++) g.push(box(3.4, .14, .36, -9.7, .16, -3 + i * .4)); for (let i = 0; i < 12; i++) b.push(box(.09, .2, 5.6, -9.6 + i * .29, 2.85, -3.1)); add(mesh(g, M.timber), "deck", .84, .9, "pop"); add(mesh([...b, box(3.5, .22, .14, -9.7, 2.65, -2.9), box(3.5, .22, .14, -9.7, 2.65, 2.1), box(.14, 2.6, .14, -9.6, .2, -2.9), box(.14, 2.6, .14, -9.6, .2, 2.1)], M.pine), "deck", .88, .94); add(mesh([box(1.7, .72, .8, -8.8, .3, -1), box(.45, .45, .45, -8.7, .3, -1.7), box(.45, .45, .45, -7.7, .3, -1.7), box(.45, .45, .45, -8.7, .3, .1), box(.45, .45, .45, -7.7, .3, .1)], M.card), "deck", .92, .97); }

    /* Model trees: wire trunks with crumbs of foam */
    const spots = [[-12.4, -5.4, 1.15], [-8.6, -7.6, 1.4], [-2.4, -8.2, 1.2], [3.6, -8.4, 1.5], [9.4, -7.2, 1.3], [12.8, -4, 1.05], [-13, .6, .95]].concat(opt.garden ? [[-12.6, 5.7, .9], [12.4, 5.4, 1], [3.4, 6.1, .6], [13, 1.2, .8]] : []);
    const crumbs = [], trunks = []; spots.forEach(([x, z, s]) => { const g = z < -4.4 ? .3 * Math.min(4, Math.max(0, Math.floor((-z - 3.6) / 1.5))) : 0; const t = new T.CylinderGeometry(.05 * s, .1 * s, 2.2 * s, 7); t.translate(x, g + 1.1 * s, z); trunks.push(t); const n = Math.round(260 * s); for (let i = 0; i < n; i++) { const a = R() * 6.283, u = rr(-1, 1), r = Math.pow(R(), .35), q = Math.sqrt(1 - u * u), lump = 1 + .22 * Math.sin(a * 3 + x) * Math.cos(u * 4 + z); crumbs.push([x + Math.cos(a) * q * r * 1.25 * s * lump, g + 2.9 * s + u * r * 1.5 * s * lump, z + Math.sin(a) * q * r * 1.25 * s * lump, rr(.13, .27) * s, u]); } });
    const plants = []; if (opt.garden) for (let i = 0; i < 70; i++) plants.push([rr(-1.2, 3.8), .12, rr(3.9, 4.5), rr(.1, .22), rr(-1, 1)], [rr(-5.9, -2.7), .12, rr(3.9, 4.3), rr(.1, .22), rr(-1, 1)]);
    const foam = (list, tag, a, b) => { const I = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), M.leaf, list.length), mx = new T.Matrix4(), q = new T.Quaternion(), c = new T.Color(); list.forEach(([x, y, z, s, u], i) => { q.setFromEuler(new T.Euler(R() * 6, R() * 6, R() * 6)); I.setMatrixAt(i, mx.compose(new T.Vector3(x, y, z), q, new T.Vector3(s, s, s))); I.setColorAt(i, c.setHSL(rr(.2, .27), rr(.3, .5), .72 + u * .14 + rr(-.08, .08))); }); I.castShadow = I.receiveShadow = true; I.frustumCulled = false; add(I, tag, a, b, "pop"); };
    root.add(mesh(trunks, M.bark)); foam(crumbs, "trees", 0, .001); if (plants.length) foam(plants, "garden", .92, .98);

    /* Card people, for scale */
    const who = (x, z, s, turn) => { const p = new T.Shape(); [[-.16, 0], [-.05, 0], [-.02, .75], [.03, .75], [.07, 0], [.18, 0], [.16, .85], [.24, .9], [.27, 1.35], [.16, 1.47], [-.16, 1.47], [-.27, 1.35], [-.23, .88], [-.16, .85]].forEach(([a, b], i) => i ? p.lineTo(a, b) : p.moveTo(a, b)); p.closePath(); const g = slab(p, .05), h = new T.CylinderGeometry(.12, .12, .05, 18); h.rotateX(Math.PI / 2); h.translate(0, 1.64, .025); const o = mesh([g, h], M.card); o.scale.setScalar(s); o.position.set(x, .02, z); o.rotation.y = turn; return add(o, "people", .95, .99); };
    who(-1.1, 5.3, 1, .35); who(-.4, 5.6, .95, -.5); who(.1, 5.45, .62, .1); if (opt.deck) who(-7.4, 1.2, 1, 1.1); if (opt.garage) who(two ? 11.2 : 10, 4.4, 1, -.7);
    return { root, roofG, upG, parts, two };
  };
  return { make, M };
})();
