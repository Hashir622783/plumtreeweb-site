// Connects the page to the model: scroll position, the sun slider, rooms, the house options and the form.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], phone = matchMedia("(max-width: 860px)"), main = $("#main"), root = document.documentElement;
  const press = (list, on) => list.forEach(b => b.setAttribute("aria-pressed", b === on));
  const chosen = () => { const f = new FormData($("#maker")); return { floors: +f.get("floors"), roof: f.get("roof"), walls: f.get("walls"), garage: f.has("garage"), pool: f.has("pool"), deck: f.has("deck"), garden: f.has("garden") }; };
  const stage = Stage($("#model"), { area: main, house: chosen() }); if (stage) window.stage = stage;

  /* What the camera does in each part of the page: [laptop, phone] */
  let lid = false, floor = 1, room = null, hour = 10, part = "top";
  const VIEWS = {
    top: () => [{ az: -.62, el: .3, dist: 65, x: 0, y: 1.8, z: 0, sx: .205, sy: .03 }, { az: -.62, el: .34, dist: 62, x: 0, y: 2, z: 0, sx: 0, sy: -.17 }],
    build: () => [{ az: -.34, el: .34, dist: 60, x: 0, y: 2.6, z: 0, sx: .15, sy: .06 }, { az: -.5, el: .4, dist: 62, x: 0, y: 2.4, z: 0, sx: 0, sy: -.06 }],
    inside: () => [{ az: -.3, el: .92, dist: 56, x: 0, y: 2.5, z: 0, sx: .16, sy: -.03 }, { az: -.3, el: .95, dist: 60, x: 0, y: 2.5, z: 0, sx: 0, sy: -.17 }],
    design: () => [{ az: -.55, el: .32, dist: 62, x: 0, y: 1.8, z: 0, sx: -.16, sy: .02 }, { az: -.55, el: .36, dist: 58, x: 0, y: 2, z: 0, sx: 0, sy: .2 }],
    talk: () => [{ az: .5, el: .2, dist: 68, x: 0, y: 2.4, z: 0, sx: -.15, sy: -.16 }, { az: -.5, el: .26, dist: 60, x: 0, y: 2.4, z: 0, sx: 0, sy: 0 }]
  };
  const ROOMS = [
    { f: 1, n: "Main bedroom", at: [3.4, 4.6, 1.7], h: 8, t: "Fourteen by twelve feet, with the tall window over the front garden." }, { f: 1, n: "Bathroom", at: [3.6, 4.6, -1.8], h: 12, t: "On the quiet side of the house, above the garage wall so the pipes stay short." }, { f: 1, n: "Kids' room", at: [-1, 4.6, -.6], h: 16, t: "Its own door to the roof terrace. The railing is higher than code asks for." },
    { f: 2, n: "Kitchen", at: [-4.1, 1.6, 1.7], h: 8, t: "Sun comes in from the deck side until about eleven. Drag the model and see where it lands." }, { f: 2, n: "Living room", at: [1.9, 1.4, 1.4], h: 17.4, t: "Three panes of glass, floor to ceiling, facing the evening." }, { f: 2, n: "Dining", at: [2.2, 1.6, -2.2], h: 13, t: "Seats eight and opens to the back garden." }, { f: 2, n: "Study", at: [-4.4, 1.6, -2], h: 10, t: "The only room with a door that locks. You're welcome." }
  ];
  const view = () => {
    if (!stage) return; const m = phone.matches ? 1 : 0, v = { ...VIEWS[part]()[m], roof: 0, upper: 0, hour };
    if (part === "top") v.roof = lid ? 1 : 0;
    if (part === "inside") { v.roof = floor > 0 ? 1 : 0; v.upper = floor === 2 && stage.two ? 1 : 0; if (floor === 0) { v.el = .42; v.dist += 6; } if (room) { v.x = room.at[0] * .75; v.y = room.at[1]; v.z = room.at[2] * .75; v.dist = m ? 40 : 34; v.el = 1; } }
    if (part === "talk") v.hour = 20.7; if (part === "build") { v.hour = 8.5 + 7.5 * progress; } else v.build = 1;
    stage.go(v);
  };

  /* Sun slider and turning */
  const slide = $("#hour"), clock = $("#clock"), say = h => { const q = Math.round(h * 4) / 4, a = Math.floor(q), mm = Math.round((q - a) * 60); return `${(a + 11) % 12 + 1}:${String(mm).padStart(2, "0")} ${a % 24 < 12 ? "am" : "pm"}`; };
  slide.addEventListener("input", () => { hour = +slide.value; clock.textContent = say(hour); slide.setAttribute("aria-valuetext", say(hour)); view(); });
  $("#lid").addEventListener("click", e => { lid = !lid; e.currentTarget.setAttribute("aria-pressed", lid); e.currentTarget.textContent = lid ? "Put it back" : "Lift the roof"; view(); });
  $("#left").addEventListener("click", () => stage && stage.turn(.6)); $("#right").addEventListener("click", () => stage && stage.turn(-.6));
  if (stage) stage.onturn = () => $("#nudge").classList.add("off");

  /* Scroll: which part is on screen, and how far the build has got */
  const parts = $$("[data-key]"), steps = $$("#steps li"), build = $("#build"), WEEKS = [1, 3, 8, 16, 34], AT = [.06, .24, .47, .78, 1]; let progress = 0, step = -1;
  const scroll = () => {
    const mid = innerHeight * .5, now = parts.find(p => { const r = p.getBoundingClientRect(); return r.top <= mid && r.bottom > mid; }), k = now ? now.dataset.key : part;
    if (k !== part) { part = k; room = null; press($$("#pins button"), null); if (k === "inside") tell(); if (stage) stage.home(); } $("#pins").classList.toggle("on", part === "inside" && floor > 0);
    const r = build.getBoundingClientRect(); progress = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
    if (part === "build") { const q = Math.min(.9999, progress * 1.08), i = Math.floor(q * 5), f = q * 5 - i, from = i ? AT[i - 1] : 0, e = Math.min(1, f * 1.25); if (stage) stage.go({ build: from + (AT[i] - from) * e }); const a = i ? WEEKS[i - 1] : 1; $("#week").textContent = Math.round(a + (WEEKS[i] - a) * e); if (i !== step) { step = i; steps.forEach((s, j) => s.classList.toggle("on", j === i)); } }
    view();
  };
  addEventListener("scroll", scroll, { passive: true }); addEventListener("resize", scroll);

  /* Rooms */
  const pins = $("#pins"), text = $("#roomtext"), tell = () => { if (room) { text.innerHTML = "<b></b><span></span>"; $("b", text).textContent = room.n; $("span", text).textContent = room.t; } else text.textContent = floor ? "Pick a floor, then tap a room." : "Roof back on. Open a floor to look around."; };
  const draw = () => { const list = ROOMS.filter(r => r.f === (stage && !stage.two ? 2 : floor)); pins.innerHTML = ""; list.forEach(r => { const b = document.createElement("button"); b.type = "button"; b.textContent = r.n; b.setAttribute("aria-pressed", "false"); b.addEventListener("click", () => { room = room === r ? null : r; press($$("button", pins), room ? b : null); if (room) { hour = r.h; slide.value = r.h; clock.textContent = say(r.h); } if (stage) stage.home(); tell(); view(); }); r.b = b; pins.append(b); }); };
  $("#floors").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; floor = +b.dataset.f; room = null; press($$("#floors button"), b); draw(); tell(); scroll(); });

  /* The options and the price */
  const money = n => "$" + (Math.round(n / 1000) * 1000).toLocaleString("en-US"), NAMES = { gable: "pitched roof", shed: "slanted roof", flat: "flat roof", timber: "timber", brick: "brick", dark: "dark boards" };
  const count = () => { const c = chosen(), p = (c.floors === 2 ? 486000 : 318000) + { gable: 0, shed: 9000, flat: 14000 }[c.roof] + { timber: 16000, brick: 27000, dark: 12000 }[c.walls] + c.garage * 41000 + c.pool * 68000 + c.deck * 19000 + c.garden * 13000, weeks = (c.floors === 2 ? 28 : 21) + c.garage * 2 + c.pool * 5 + c.deck + c.garden; const x = ["garage", "deck", "pool", "garden"].filter(k => c[k]);
    $("#price").textContent = `${money(p * .96)} to ${money(p * 1.05)}`; $("#facts").textContent = `${c.floors === 2 ? "2,350" : "1,480"} square feet, about ${weeks} weeks`; $("#yours").textContent = `${c.floors === 2 ? "Two floors" : "One floor"}, ${NAMES[c.roof]}, ${NAMES[c.walls]}${x.length ? ", " + x.join(", ") : ""}. ${money(p * .96)} to ${money(p * 1.05)}.`; };
  $("#maker").addEventListener("change", () => { count(); if (stage) stage.fresh(chosen()); const up = $("#floors [data-f='1']"), one = chosen().floors === 1; up.hidden = one; $("#floors [data-f='2']").textContent = one ? "Inside" : "Downstairs"; if (one && floor === 1) { floor = 2; press($$("#floors button"), $("#floors [data-f='2']")); } draw(); }); $("#maker").addEventListener("submit", e => e.preventDefault()); count();
  $("#form").addEventListener("submit", e => { e.preventDefault(); $("#note").textContent = "This is a sample, so nothing was sent. On a real site the builder gets this with the house attached."; });

  /* Every frame: page colour follows the sky, room labels follow the house */
  let ink = "", tint = "", ok = false; if (stage) stage.onframe(s => {
    if (!ok) { ok = true; $(".stage").classList.add("on"); }
    const c = s.bg(), hex = "#" + c.getHexString(THREE.LinearSRGBColorSpace), L = c.r * .3 + c.g * .59 + c.b * .11, i = L < .56 ? "#fff6ea" : "#0f1720"; if (hex !== tint) { tint = hex; root.style.setProperty("--sky", hex); $("meta[name=theme-color]").content = hex; } if (i !== ink) { ink = i; root.style.setProperty("--ink", i); }
    if (part === "inside" && floor) {
      const on = ROOMS.filter(r => r.b && r.b.isConnected).map(r => { const [x, y] = s.at(r.at[0], r.at[1] + 1.1 + (r.f === 1 ? s.S.upper * 7 : 0), r.at[2]), w = r.b.offsetWidth; return { r, w, h: r.b.offsetHeight, x: Math.min(innerWidth - w / 2 - 8, Math.max(w / 2 + 8, x)), y }; }).sort((a, b) => b.y - a.y);
      // labels never sit on top of each other: the one further back moves up
      on.forEach((a, i) => { for (let j = 0; j < i; j++) { const b = on[j]; if (Math.abs(a.x - b.x) < (a.w + b.w) / 2 + 6 && a.y > b.y - b.h - 8) a.y = b.y - b.h - 8; } a.r.b.style.transform = `translate(${a.x.toFixed(1)}px, ${a.y.toFixed(1)}px) translate(-50%, -100%)`; });
    }
  });
  draw(); scroll(); if (stage) stage.snap();
})();
