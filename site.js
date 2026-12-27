// Plumtree Web homepage. The tree itself lives in world/world.js; everything you can touch is grouped below.
{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, phone = matchMedia("(max-width: 760px)"), mouse = matchMedia("(hover: hover)").matches;
  const press = (all, one) => all.forEach(b => b.setAttribute("aria-pressed", b === one));
  const seen = (el, fn, o = { threshold: .3 }) => el && new IntersectionObserver((e, io) => { if (e[0].isIntersecting) { io.disconnect(); fn(el); } }, o).observe(el);
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const add = src => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.body.append(s); });
  // name on the button, made-up business, homepage headline, homepage button
  const KINDS = { build: ["Builder", "Northgate Homes", "Built to stay.", "See homes"], law: ["Law firm", "Hale & Partners", "On your side.", "Talk to us"], clinic: ["Clinic", "Willow Dental", "Go on, smile.", "Book a visit"], store: ["Online store", "Fig & Fable", "Yours by Friday.", "Add to cart"], home: ["Home repair", "Riverside Repairs", "Drip? Gone.", "Call us now"], gym: ["Gym", "Ironside", "Lift it. Again.", "Try a class"], shop: ["Shop", "Kiln & Kettle", "Made by hand.", "Shop now"], salon: ["Salon", "Juniper & Co", "Good hair days.", "Book a chair"], food: ["Restaurant", "Copper Spoon", "Slurp loudly.", "Order now"] };
  // a word in the name is enough to guess what it is, until somebody picks a kind themselves
  const GUESS = [["store", /\bonline|e-?com|\.com|\.shop|\.store|apparel|clothing|sneaker|\bshoes?\b|merch|outfitters|headphone|watches/], ["law", /\blaw\b|lawyer|legal|attorney|notary/], ["clinic", /dent|clinic|medic|doctor|physio|therap|\bvet|ortho|chiro|optic/], ["salon", /salon|\bhair|barber|beaut|\bnail|\bspa\b|\bbrow|\blash|tattoo/], ["food", /restaurant|cafe|coffee|bake|pizza|grill|kitchen|bistro|burger|taco|sushi|ramen|noodle|\bbar\b|diner|deli\b|food|cater/], ["gym", /\bgym|fitness|yoga|pilates|boxing|crossfit|martial/], ["home", /plumb|hvac|\bheat|cooling|electric|repair|clean|painter|painting|pest|handy|drain|sewer/], ["build", /build|construct|homes|architect|remodel|contract|real ?estate|propert|roof|carpent/], ["shop", /shop|store|boutique|\bmarket\b|jewel|florist|flower|books|potter|ceramic|goods|gift/]];
  const PINGS = { build: ["Site visit, Friday 2:30", "Could you look at our kitchen?"], law: ["First call, Tuesday 10:00", "Can you read a lease for me?"], clinic: ["Check-up, Friday 2:30", "Do you see kids on Saturdays?"], store: ["New order: one pair, size 9", "Do you ship to Canada?"], home: ["Leaking faucet, today 4:00", "Do you come out on Sundays?"], gym: ["First class, Monday 6:15", "I haven't trained in years. OK?"], shop: ["Order: two bowls, one mug", "Is the blue one coming back?"], salon: ["Cut and color, Thursday 5:45", "Can you fix a home dye job?"], food: ["Table for four, Saturday 7:30", "Is the patio open yet?"] };
  const pic = k => `img/kind-${k}.webp`;
  const LOOP = '<svg class="loop" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M14 9C34 1 78 0 93 11c10 9-3 22-29 25C38 39 8 37 4 24 1 13 20 5 46 4"/></svg>';

  /* ---- Opening: CSS grows the tree (see the script in index.html). Heavy work waits until it has finished ---- */
  const grown = (window.grown || Promise.resolve()).then(() => { lines(); return new Promise(ok => setTimeout(() => { root.classList.add("ready", "settled"); ok(); }, calm || root.classList.contains("late") ? 60 : 1500)); });

  /* ---- Buttons: colour floods in from the pointer, words roll, a click shakes petals loose ---- */
  $$(".btn").forEach(b => { const s = b.textContent; b.innerHTML = '<span class="roll"><span></span></span>'; const i = $(".roll span", b); i.textContent = s; i.dataset.t = s;
    if (mouse) { b.addEventListener("pointermove", e => { const r = b.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; b.style.setProperty("--px", x + "px"); b.style.setProperty("--py", y + "px"); if (!calm) { b.style.setProperty("--tx", (x - r.width / 2) * .12 + "px"); b.style.setProperty("--ty", (y - r.height / 2) * .22 + "px"); } }); b.addEventListener("pointerleave", () => { b.style.setProperty("--tx", "0px"); b.style.setProperty("--ty", "0px"); }); } });
  const shake = (x, y, n = 11) => { if (calm) return; for (let i = 0; i < n; i++) { const d = document.createElement("i"), a = Math.random() * 6.28, f = 40 + Math.random() * 90, s = .5 + Math.random() * .8; d.className = "bit"; if (i % 4 === 0) d.style.background = "var(--gold)"; d.style.left = x - 6 + "px"; d.style.top = y - 8 + "px"; document.body.append(d); d.animate([{ transform: `scale(${s})`, opacity: 1 }, { transform: `translate(${Math.cos(a) * f}px, ${Math.sin(a) * f - 40}px) rotate(${Math.random() * 300}deg) scale(${s})`, opacity: 1, offset: .45, easing: "ease-in" }, { transform: `translate(${Math.cos(a) * f * 1.5 - 20}px, ${Math.sin(a) * f + 130}px) rotate(${Math.random() * 700}deg) scale(${s * .7})`, opacity: 0 }], { duration: 1000 + Math.random() * 500, easing: "cubic-bezier(.1,.8,.4,1)" }).finished.then(() => d.remove(), () => d.remove()); } };
  addEventListener("click", e => { const b = e.target.closest(".btn, .kinds button, .slots button, .go"); if (b) { const r = b.getBoundingClientRect(); shake(e.clientX || r.left + r.width / 2, e.clientY || r.top + r.height / 2, b.matches(".btn, .go") ? 12 : 6); } });

  /* ---- Rising lines: each line of a heading comes up from behind an edge ---- */
  const rise = $$("h2:not(.sr), .rise, .start .lead, .any .end"); if (!calm) rise.forEach(h => h.classList.add("pre"));
  const split = h => { const keep = h.innerHTML, ws = []; const walk = n => { [...n.childNodes].forEach(c => { if (c.nodeType === 3) { const f = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach(t => { if (!t.trim()) return f.append(t ? " " : ""); const s = document.createElement("span"); s.style.display = "inline-block"; s.textContent = t; ws.push(s); f.append(s); }); c.replaceWith(f); } else walk(c); }); };
    if (h.querySelector("a, b, i")) { h.classList.remove("pre"); return; } walk(h); const rows = []; let y = null; ws.forEach(w => { if (y === null || Math.abs(w.offsetTop - y) > 6) { rows.push([]); y = w.offsetTop; } rows[rows.length - 1].push(w.textContent); });
    h.innerHTML = rows.map((r, i) => `<span class="ln"><span style="--i:${i}">${r.join(" ").replace(/&/g, "&amp;").replace(/</g, "&lt;")}</span></span>`).join(" "); h.classList.remove("pre"); void h.offsetWidth; h.classList.add("up"); setTimeout(() => { h.innerHTML = keep; h.classList.remove("up"); }, 1300 + rows.length * 100); };
  const lines = () => { if (calm) return; rise.forEach(h => seen(h, split, { threshold: .35 })); };

  /* ---- The logo is the menu, and links show you where they go ---- */
  const logo = $("#logo"), mega = $("#mega"), megapic = $("#megapic"), peek = $("#peek"), shot = k => `url(img/peek-${k}.webp)`; mega.hidden = false; mega.inert = true;
  const menu = v => { root.classList.toggle("open", v); logo.setAttribute("aria-expanded", v); mega.inert = !v; if (v) { megapic.style.backgroundImage = shot("top"); shake(60, 40, 14); } };
  logo.addEventListener("click", () => menu(!root.classList.contains("open"))); addEventListener("keydown", e => { if (e.key === "Escape" && root.classList.contains("open")) { menu(false); logo.focus(); } });
  mega.addEventListener("click", e => { if (e.target.closest("a")) menu(false); }); $$("[data-pic]", mega).forEach(a => ["pointerenter", "focus"].forEach(t => a.addEventListener(t, () => { megapic.style.backgroundImage = shot(a.dataset.pic); })));
  if (mouse) $$("[data-peek]").forEach(a => { a.addEventListener("pointerenter", () => { peek.style.backgroundImage = shot(a.dataset.peek); peek.classList.add("on"); }); a.addEventListener("pointerleave", () => peek.classList.remove("on")); a.addEventListener("pointermove", e => { const w = peek.offsetWidth, h = peek.offsetHeight, up = e.clientY > innerHeight / 2; peek.style.translate = `${clamp(e.clientX - w / 2, 10, innerWidth - w - 10)}px ${up ? e.clientY - h - 26 : e.clientY + 30}px`; }); });

  /* ---- First screen: the tree has it to itself. Type a name or pick a kind, and a tag with that homepage drops out of the blossom ---- */
  let petals = null; grown.then(() => { petals = Bloom.petals($("#petals"), { scroll: true, count: phone.matches ? 9 : 22 }); });
  const name = $("#tryName"), kinds = $("#kinds"), show = $("#show"), draft = $(".s2 .cover"), bookpic = $("#bookpic"), stage = $("#stage");
  for (let i = 1; i < (phone.matches ? 3 : 4); i++) show.append($(".hang", show).cloneNode(true));
  const spots = $$(".hang", show); let kind = "build", used = false, booked = 0, up = [], mine = null; // up = the tags on the tree, oldest first; mine = the one guessed from the name
  const typed = () => name.value.replace(/\s+/g, " ").trim(), guess = () => { const n = typed().toLowerCase(), g = GUESS.find(x => x[1].test(n)); return g ? g[0] : kind; };
  kinds.innerHTML = Object.entries(KINDS).map(([k, v]) => `<button type="button" data-k="${k}" aria-pressed="false">${v[0]}${LOOP}</button>`).join("");
  const swap = (im, k) => { if (im.getAttribute("src") !== pic(k)) im.src = pic(k); };
  const dress = (c, k) => { c.dataset.k = k; $(".cn", c).textContent = typed() || KINDS[k][1]; $(".ch", c).textContent = KINDS[k][2]; $(".cb", c).textContent = KINDS[k][3]; swap($("img", c), k); };
  let typing = 0, idea = 0; const hint = s => { clearInterval(typing); if (calm) { name.placeholder = s; return; } let i = 0; typing = setInterval(() => { name.placeholder = s.slice(0, ++i) + (i < s.length ? "|" : ""); if (i >= s.length) clearInterval(typing); }, 62); };
  const words = () => { const n = typed() || KINDS[kind][1]; $(".field").classList.toggle("has", !!typed()); $$("[data-biz]").forEach(x => { x.textContent = n; }); $$("[data-kind]").forEach(x => { x.textContent = KINDS[kind][0]; }); $("#ping1").textContent = PINGS[kind][0]; $("#ping2").textContent = PINGS[kind][1]; bookpic.dataset.k = kind; swap($("img", bookpic), kind); dress(draft, kind); up.forEach(t => { if (t.on) $(".cn", t.el).textContent = typed() || KINDS[t.k][1]; }); $$("button", kinds).forEach(b => b.setAttribute("aria-pressed", up.some(t => t.k === b.dataset.k))); $("#more").classList.toggle("on", up.length > 0 && up.length < 3); };
  const fetched = k => { const i = new Image(); i.src = pic(k); return Promise.race([i.decode().catch(() => 0), new Promise(f => setTimeout(f, 700))]); };
  // turns a tag around so it shows another kind
  const turn = async (t, k) => { t.k = k; words(); await fetched(k); if (t.k !== k || !up.includes(t)) return; const c = $(".cover", t.el); if (calm) return dress(c, k); kick(t.el, 9); setTimeout(() => dress(c, t.k), 165);
    $(".board", t.el).animate([{ transform: "rotateY(0deg)", easing: "ease-in" }, { transform: "rotateY(90deg)", offset: .21 }, { transform: "rotateY(-90deg)", offset: .2101, easing: "cubic-bezier(.2, 1.7, .45, 1)" }, { transform: "rotateY(0deg)" }], { duration: 780 }); };
  // hangs a new tag in the first free spot. When the tree is full, the oldest tag turns into the new one
  const hangUp = async k => { kind = k; if (!typed()) hint(KINDS[k][1]); const free = spots.find(s => !up.some(t => t.el === s)); if (!free) { const t = up.shift(); up.push(t); turn(t, k); return t; }
    const t = { k, el: free }; up.push(t); words(); fetched(k).then(() => { if (!up.includes(t)) return; dress($(".cover", free), t.k); t.on = true; free.classList.add("in"); kick(free, up.length % 2 ? 15 : -15); const r = free.getBoundingClientRect(); if (petals && !calm) petals.gust(r.left + r.width / 2, r.top + 40, 170); }); return t; };
  const takeDown = t => { up = up.filter(x => x !== t); t.el.classList.remove("in"); if (up.length) kind = up[up.length - 1].k; words(); };
  kinds.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; used = true; if (phone.matches) kinds.scrollTo({ left: b.offsetLeft - 60, behavior: calm ? "auto" : "smooth" }); const t = up.find(x => x.k === b.dataset.k); if (t) takeDown(t); else hangUp(b.dataset.k); });
  name.addEventListener("input", async () => { used = true; if (!typed()) { if (mine && up.includes(mine)) takeDown(mine); mine = null; return words(); } const k = guess(); if (!up.length) { mine = 0; mine = await hangUp(k); } else if (mine && up.length === 1 && mine.k !== k) { kind = k; turn(mine, k); } else words(); });
  // until somebody types, the empty field suggests one business after another
  grown.then(() => { hint(KINDS.build[1]); if (!calm) setInterval(() => { if (used || document.hidden || scrollY > innerHeight || document.activeElement === name) return; const l = Object.values(KINDS); hint(l[++idea % l.length][1]); }, 4200); setTimeout(() => Object.keys(KINDS).forEach(fetched), 2500); });
  $("#try").addEventListener("submit", e => { e.preventDefault(); used = true; fill({ biz: typed(), what: KINDS[kind][0] }); $("#contact").scrollIntoView({ behavior: calm ? "auto" : "smooth" }); setTimeout(() => $("[name=name]").focus({ preventScroll: true }), 1100); });

  /* ---- Drag the plum: rough against polished ---- */
  [["#polish", "#cut2"]].forEach(([box, inp]) => { const b = $(box), i = $(inp), set = () => b.style.setProperty("--cut", i.value + "%"); i.addEventListener("input", () => { i.dataset.own = 1; set(); });
    if (!calm) seen(b, () => { const from = +i.value, t = performance.now(), go = n => { if (i.dataset.own) return; const k = Math.min(1, (n - t) / 2200); i.value = from + Math.sin(k * 6.283) * 26 * (1 - k * .4); set(); if (k < 1) requestAnimationFrame(go); }; requestAnimationFrame(go); }, { threshold: .6 }); });

  /* ---- Words on ribbons ---- */
  const ribbon = (el, list) => { const s = Array(3).fill(list).flat(); el.innerHTML = s.map(w => `<tspan>${w}</tspan>`).join("<tspan>\u2003</tspan>").replace(/<tspan>\u2003<\/tspan>/g, "\u2003"); };
  ribbon($("#t1"), ["Builders", "Law firms", "Clinics", "Online stores", "Architects", "Dentists"]); ribbon($("#t2"), ["Gyms", "Shops", "Salons", "Hotels", "Repair shops", "Restaurants", "Florists", "Studios"]);
  const band = $("#band"), t1 = $("#t1"), t2 = $("#t2"); let bandX = 0, bandV = 0;

  /* ---- Map of a small town, with your pin in it ---- */
  { let s = 11; const R = () => (s = s * 16807 % 2147483647) / 2147483647; let blocks = ""; for (let y = -40; y < 560; y += 62) for (let x = -40; x < 1000; x += 88) { if (R() < .09) continue; const w = 58 + R() * 18, h = 34 + R() * 16; blocks += `<rect x="${x + R() * 8}" y="${y + R() * 6}" width="${w}" height="${h}" rx="5" fill="${R() < .13 ? "#e9b6c6" : R() < .5 ? "#f7d489" : "#f5cb74"}"/>`; }
    const pin = (x, y, r, big, i) => `<g transform="translate(${x} ${y})"><g class="pinp" style="--i:${i}"><path d="M0 0C${-r * .35} ${-r * .8} ${-r} ${-r * 1.15} ${-r} ${-r * 2}A${r} ${r} 0 1 1 ${r} ${-r * 2}C${r} ${-r * 1.15} ${r * .35} ${-r * .8} 0 0Z" fill="${big ? "#43102f" : "#a9718c"}"/><circle cy="${-r * 2}" r="${r * .42}" fill="${big ? "#f2b135" : "#fbe3ae"}"/></g></g>`;
    $("#city").innerHTML = `<svg viewBox="0 0 960 520" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="960" height="520" fill="#fbe3ae"/><g transform="rotate(-9 480 260)">${blocks}</g><path d="M-20 90C180 60 240 210 430 200S700 330 980 270V350C760 400 640 300 440 276S170 150 -20 170Z" fill="#d993ad"/><path d="M-20 420C240 380 420 470 620 400S880 90 990 60M300 -20C330 160 300 330 350 540M640 -20C600 140 700 300 660 540" fill="none" stroke="#fff6e2" stroke-width="17"/><path d="M700 380q50-40 110 0t90 60q-60 50-130 20t-70-80Z" fill="#b9849a" opacity=".55"/>${pin(280, 380, 13, 0, 0)}${pin(438, 130, 13, 0, 1)}${pin(760, 190, 13, 0, 2)}${pin(870, 420, 13, 0, 3)}${pin(566, 318, 34, 1, 5)}</svg><div class="spot"><b data-biz>Northgate Homes</b><span>Open now, four minutes away</span></div>`; seen($("#map"), m => m.classList.add("on"), { threshold: .45 });
    if (mouse && !calm) $("#map").addEventListener("pointermove", e => { const r = $("#map").getBoundingClientRect(); $("#city").style.setProperty("--mx", ((e.clientX - r.left) / r.width * 2 - 1).toFixed(3)); $("#city").style.setProperty("--my", ((e.clientY - r.top) / r.height * 2 - 1).toFixed(3)); }); }

  /* ---- A small shop: things fly from the shelf into the bag, and the order prints for the owner ---- */
  const bag = $("#bag"), pay = $("#pay"), order = $("#order"), wares = $$(".ware"), inBag = () => wares.filter(w => w.getAttribute("aria-pressed") === "true"); let sold;
  const tally = () => { const b = inBag(), n = b.length; $("#bagn").textContent = n ? n + (n > 1 ? " things" : " thing") : "Your bag is empty"; $("#bagt").textContent = n ? "$" + b.reduce((s, w) => s + +w.dataset.p, 0) : ""; pay.disabled = !n; pay.textContent = "Check out"; };
  const intoBag = w => { const im = $("img", w), th = new Image(); th.src = im.currentSrc || im.src; th.alt = ""; th.dataset.n = w.dataset.n; bag.append(th); if (calm) return; const a = im.getBoundingClientRect(), b = th.getBoundingClientRect(), s = b.height / a.height, dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2, f = im.cloneNode(); th.style.visibility = "hidden";
    f.className = "flyer"; f.loading = "eager"; Object.assign(f.style, { width: a.width + "px", height: a.height + "px", left: a.left + "px", top: a.top + "px" }); document.body.append(f); const steps = [...Array(13)].map((_, i) => { const t = i / 12, k = t * t * (3 - 2 * t), z = 1 + (s - 1) * k; return { transform: `translate(${dx * k}px, ${dy * k - Math.sin(t * Math.PI) * 90}px) scale(${z}) rotate(${Math.sin(t * Math.PI) * 14}deg)` }; });
    const end = () => { f.remove(); th.style.visibility = ""; th.style.animation = "none"; void th.offsetWidth; th.style.animation = ""; }; f.animate(steps, { duration: 760 }).finished.then(end, end); };
  const buy = w => { clearTimeout(sold); if (bag.dataset.done) { bag.textContent = ""; delete bag.dataset.done; } const on = w.getAttribute("aria-pressed") === "true"; w.setAttribute("aria-pressed", !on); w.classList.remove("tug"); void w.offsetWidth; w.classList.add("tug"); on ? $$("img", bag).filter(i => i.dataset.n === w.dataset.n).forEach(i => i.remove()) : intoBag(w); tally(); };
  wares.forEach(w => w.addEventListener("click", () => { shelf.dataset.own = 1; buy(w); }));
  pay.addEventListener("click", () => { const b = inBag(); if (!b.length) return; shelf.dataset.own = 1; const [one, ...rest] = b.map(w => w.dataset.n); $("span", order).textContent = [one, ...rest.map(s => s.toLowerCase())].join(", "); $("strong", order).textContent = $("#bagt").textContent; order.classList.remove("out"); void order.offsetWidth; order.classList.add("out"); b.forEach(w => w.setAttribute("aria-pressed", "false")); pay.disabled = true; pay.textContent = "Paid. Thank you!"; bag.dataset.done = 1; sold = setTimeout(() => { bag.textContent = ""; delete bag.dataset.done; tally(); }, 2600); });
  const shelf = $("#shelf"); seen(shelf, () => [3, 0].forEach((n, i) => setTimeout(() => { if (!shelf.dataset.own) buy(wares[n]); }, calm ? 0 : 500 + i * 900)), { threshold: .45 });

  /* ---- Book something on the little phone, and it lands on yours ---- */
  const slots = $("#slots"), inbox = $("#inbox"), go = $("#bookgo"); slots.innerHTML = ["Tue 10:15", "Wed 1:30", "Thu 5:45", "Sat 9:00"].map((t, i) => `<button type="button" aria-pressed="${i === 2}">${t}</button>`).join("");
  slots.addEventListener("click", e => { const b = e.target.closest("button"); if (b) { press($$("button", slots), b); go.textContent = "Book it"; } });
  const NAMES = ["Maya", "Chris", "Priya", "Tom", "Elena", "Sam"], ping = () => { const t = $("[aria-pressed=true]", slots).textContent, p = document.createElement("p"); p.className = "ping"; p.innerHTML = `<b>New booking</b>${NAMES[booked++ % 6]}, ${t}`; $(".hand", inbox).after(p); $$(".ping", inbox).slice(3).forEach(x => x.remove()); go.textContent = "Booked. See you then"; };
  go.addEventListener("click", ping); seen($("#book"), () => { if (!booked) setTimeout(() => booked || ping(), 900); }, { threshold: .6 });

  /* ---- Things on strings swing: price tags, and the keys to your site ---- */
  $$("#keys .key").forEach(k => { const w = document.createElement("div"); w.className = "keyw"; k.replaceWith(w); w.append(k); });
  const tags = $$("#tags article"), hang = [...tags, ...$$(".keyw"), ...spots], sw = hang.map(() => ({ a: 0, v: 0 })); let swing = 0;
  let swayT = 0; const sway = t => { const dt = swing && t - swayT < 60 ? (t - swayT) / 2000 : .008; swayT = t; swing = 0; let busy = 0; sw.forEach((s, i) => { if (!s.a && !s.v) return; for (let j = 0; j < 2; j++) { s.v += (-s.a * 46 - s.v * 1.7) * dt; s.a += s.v * dt; } if (Math.abs(s.a) > .02 || Math.abs(s.v) > .06) busy = 1; else s.a = s.v = 0; hang[i].style.setProperty("--sw", s.a.toFixed(3)); }); if (busy) swing = requestAnimationFrame(sway); };
  const nudge = (f, on) => { if (calm) return; sw.forEach((s, i) => { if (on(hang[i])) s.v = clamp(s.v + f * (1 + i % 3 * .3), -26, 26); }); if (!swing) swing = requestAnimationFrame(sway); };
  const kick = (el, v) => { if (calm) return; sw[hang.indexOf(el)].v += v; if (!swing) swing = requestAnimationFrame(sway); };
  hang.forEach((a, i) => a.addEventListener("pointerenter", e => { if (calm) return; sw[i].v += (e.movementX >= 0 ? 1 : -1) * 13; if (!swing) swing = requestAnimationFrame(sway); }));
  // where the painted bough runs, so each string starts on the wood
  const BOUGH = [.42, .40, .36, .345, .365, .39, .405, .39, .35, .31, .26, .245, .26, .275, .29, .31, .36, .40, .41]; const tie = () => { const im = $("#bough"), c = im.getBoundingClientRect(); if (!c.width) return; tags.forEach(a => { const r = a.parentNode.getBoundingClientRect(), x = clamp((r.left + a.offsetLeft + a.offsetWidth / 2 - c.left) / c.width, 0, .999) * (BOUGH.length - 1), i = x | 0; a.style.setProperty("--tie", (BOUGH[i] + (BOUGH[i + 1] - BOUGH[i]) * (x - i)) * c.width * 481 / 2200 + "px"); }); }; if (!phone.matches) { tie(); addEventListener("resize", tie); addEventListener("load", tie); }

  /* ---- 3D quote: three products on turntables. Each one is 72 pictures on a sheet, 5 degrees apart, and two neighbors are mixed so it turns without steps ---- */
  $$(".spin").forEach((box, nr) => { const c = $("canvas", box), g = c.getContext("2d"), N = 72, COLS = 9, w = c.width, h = c.height, shots = []; let a = 5 + nr * 3, v = 0, id = 0, from = null, last = 0, ok = false, drawn = -1;
    const cell = (f, alpha) => { f = ((f % N) + N) % N; g.globalAlpha = alpha; g.drawImage(shots[f], 0, 0); };
    const paint = () => { if (!ok || Math.abs(a - drawn) < .004) return; drawn = a; const f = Math.floor(a), k = a - f; g.globalCompositeOperation = "copy"; cell(f, 1 - k); g.globalCompositeOperation = "lighter"; if (k > .004) cell(f + 1, k); };
    const roll = t => { id = 0; const dt = Math.min(.05, (t - last) / 1000); last = t; if (from === null) { a += v * dt; v *= Math.exp(-dt * 1.7); const rest = Math.round(a); if (Math.abs(v) < 2.4) { v = 0; a += (rest - a) * (1 - Math.exp(-dt * 9)); if (Math.abs(rest - a) < .01) a = rest; } } paint(); if (from !== null || v || a !== Math.round(a)) go(); };
    const go = () => { if (!id) { if (!last || performance.now() - last > 100) last = performance.now(); id = requestAnimationFrame(roll); } }, push = f => { v = clamp(v + f, -130, 130); go(); };
    // unpacked away from the page's own work, a few pictures at a time, so scrolling past never hitches
    const unpack = async () => { const big = await createImageBitmap(await (await fetch(`img/spin-${box.dataset.spin}.webp`)).blob()); for (let f = 0; f < N; f++) { shots.push(await createImageBitmap(big, f % COLS * w, (f / COLS | 0) * h, w, h)); if (f % 6 === 5) await new Promise(r => setTimeout(r)); } big.close(); ok = true; };
    seen(box, async () => { try { await unpack(); } catch (e) { return; } paint(); box.classList.add("seen"); if (!calm) seen(box, () => setTimeout(() => push(nr % 2 ? -118 : 118), nr * 160), { threshold: .6 }); }, { rootMargin: "900px" });
    let px = 0, pt = 0; box.addEventListener("pointerdown", e => { from = px = e.clientX; pt = e.timeStamp; v = 0; box.setPointerCapture(e.pointerId); }); box.addEventListener("pointermove", e => { if (from === null) { if (mouse && !calm && Math.abs(v) < 30) push(clamp(e.movementX, -6, 6) * 1.6); return; } const d = (e.clientX - px) * 72 / (box.clientWidth * 1.7), dt = Math.max(4, e.timeStamp - pt) / 1000; px = e.clientX; pt = e.timeStamp; a += d; v = v * .6 + d / dt * .4; go(); });
    ["pointerup", "pointercancel"].forEach(t => box.addEventListener(t, e => { if (from === null) return; from = null; if (calm || e.timeStamp - pt > 90) v = 0; v = clamp(v, -190, 190); go(); })); });

  /* ---- Contact: every good answer lights more golden plums ---- */
  const form = $("#form"), note = $("#note"), fields = $$("input[required]", form), tree = $("#tree"); let good = 0, party = 0;
  const grow = () => { good = fields.map(f => { const v = f.value.trim() !== "" && f.checkValidity(); f.classList.toggle("ok", v); return v; }).filter(Boolean).length; aim(); };
  const fill = v => { Object.entries(v).forEach(([k, x]) => { const f = form.elements[k]; if (f && x && !f.dataset.own) f.value = x; }); grow(); };
  form.addEventListener("input", e => { e.target.dataset.own = "1"; grow(); });
  $$("[data-plan]").forEach(a => a.addEventListener("click", () => { form.elements.plan.value = a.dataset.plan; if (used) fill({ biz: typed(), what: KINDS[kind][0] }); }));
  let grab = null; tree.addEventListener("pointerdown", e => { grab = e.clientX; tree.setPointerCapture(e.pointerId); }); tree.addEventListener("pointermove", e => { if (grab === null || !W) return; W.spin((e.clientX - grab) * .02); grab = e.clientX; }); ["pointerup", "pointercancel"].forEach(t => tree.addEventListener(t, () => { grab = null; }));

  /* ---- The world: what to show depends on where you are on the page ---- */
  let W = null; const hero = $("#top"), how = $("#how"), start = $("#contact"), iris = $("#iris"), veil = $("#veil"), items = $$("#steps li"), slips = $$("#slips .slip"); const talk = $(".talk"), shadeL = $(".shadeL"); let step = -1, mx = 0, my = 0, oldZ = -1;
  const setStep = n => { if (n === step) return; if (petals && !calm && step >= 0) petals.gust(innerWidth * .7, innerHeight * .35, 150); step = n; items.forEach((l, i) => { l.classList.toggle("on", i === n); $("button", l).setAttribute("aria-expanded", i === n); }); slips.forEach((s, i) => { s.classList.toggle("in", i === n); s.classList.toggle("done", i < n); }); };
  items.forEach((l, i) => $("button", l).addEventListener("click", () => { const r = how.getBoundingClientRect(), room = r.height - innerHeight; scrollTo({ top: r.top + scrollY + room * (.2 + .8 * (i + .45) / 4), behavior: calm ? "auto" : "smooth" }); }));
  const YEAR = ["winter", "spring", "summer", "autumn"];
  const aim = () => {
    const vh = innerHeight, p = phone.matches, tall = p ? 1 : clamp(1.62 / (innerWidth / vh), 1, 1.8), H = hero.getBoundingClientRect(), Q = how.getBoundingClientRect(), S = start.getBoundingClientRect(); let on = false, s = null, open = 0;
    const z = clamp(-H.top / (H.height - vh || 1)); if (z !== oldZ) { oldZ = z; talk.style.opacity = clamp(1 - z * 3.2); talk.style.translate = `0 ${(-26 * z).toFixed(2)}vh`; show.style.opacity = clamp(1 - z * 3); show.style.translate = `0 ${(60 * z).toFixed(2)}vh`; shadeL.style.opacity = clamp(1 - z * 1.6); veil.style.opacity = smooth(.66, .97, z).toFixed(3); stage.classList.toggle("gone", z > .5); }
    if (H.bottom > 0) { on = z < .985; const k = smooth(.04, .95, z); s = { day: ["dawn", "spring", k * .8], season: 1, lamp: 0, bloom: 1, plums: 0, yaw: -.25 + mx * .10 + k * .5, dist: (p ? 27 : 14.6 * tall) * (1 - k) + 2.3 * k, h: (1.15 + my * .25) * (1 - k) + 4.1 * k, look: (p ? 2.5 : 2.85) * (1 - k) + 4.3 * k, sx: p ? 0 : .42 * (1 - k), sy: p ? -.46 * (1 - k) : tall > 1.3 ? -.22 * (1 - k) : 0, fov: 32 + k * 14 }; }
    if (Q.top < vh && Q.bottom > 0) { const q = clamp(-Q.top / (Q.height - vh)), o = open = smooth(.0, .15, q), x = clamp((q - .2) / .8) * 4, n = Math.min(3, x | 0), f = smooth(.72, 1, x - n); iris.style.setProperty("--r", (o * o * Math.hypot(innerWidth, vh)).toFixed(0) + "px"); iris.style.visibility = o >= 1 ? "hidden" : "visible"; if (q > .1) setStep(n); else if (step !== 0) setStep(0); const se = n + (n < 3 ? f : 0); on = o > .002; s = { day: [YEAR[n], YEAR[Math.min(3, n + 1)], f], season: se, lamp: 0, bloom: 1, plums: undefined, yaw: .3 + x * .32 + mx * .06, dist: p ? 25 : 14.4 * tall, h: 1.2 + my * .2, look: p ? 2.4 : 2.95, sx: p ? 0 : .40, sy: p ? .34 : .02, fov: 32 }; }
    if (S.top < vh && S.bottom > 0) { on = true; s = { day: ["night"], season: 1, lamp: 1, bloom: .8 + good * .04, plums: party ? 61 : 8 + good * 10, yaw: .9 + mx * .05, dist: p ? 25 : 13.6 * tall, h: 1.3, look: p ? 2.6 : 3.05, sx: p ? 0 : .43, sy: p ? .44 : .04, fov: 32 }; }
    $("#nav").classList.toggle("solid", z >= .6 && !(open >= .9 && Q.bottom > vh * .5) && !(S.top < 4 && S.height < vh * 1.08 && S.bottom > vh * .6)); $("#world").classList.toggle("off", !on);
    if (W) { if (s) W.set(s); W.run(on); }
  };
  // the pointer only leaves a note here; the work happens once per frame, in move()
  let ptr = null; if (mouse && !calm) addEventListener("pointermove", e => { ptr = { x: e.clientX, y: e.clientY, f: Math.min(1.5, (ptr ? ptr.f : 0) + Math.hypot(e.movementX, e.movementY) / 18) }; ask(); }, { passive: true });
  const feel = () => { const tx = ptr.x / innerWidth * 2 - 1, ty = ptr.y / innerHeight * 2 - 1, far = Math.abs(tx - mx) + Math.abs(ty - my); mx += (tx - mx) * .14; my += (ty - my) * .14; if (far > .004) show.style.setProperty("--mx", mx.toFixed(3)); if (ptr.f && W && !root.classList.contains("open")) W.touch(ptr.x, ptr.y, Math.min(1, ptr.f)); ptr.f = 0; return far > .004; };
  // the files travel while the tree grows; building the live one starts after that
  ["three.min.js", "world.js", "tree.bin", "cards.webp", "shade.webp"].forEach(f => fetch("world/" + f, { priority: "low" }).catch(() => 0));
  (async () => { try { await grown; await add("world/three.min.js"); await add("world/world.js"); W = window.theWorld = await World($("#scene"), { still: true }); aim(); W.settle(); if (!calm) { await W.tune(); W.run(false); W.run(true); } aim(); root.classList.add("live"); } catch (e) { $("#scene").hidden = true; } })();

  /* ---- Sending the form ---- */
  const q = new URLSearchParams(location.search); if (KINDS[q.get("for")]) { kind = q.get("for"); used = true; name.value = (q.get("name") || "").slice(0, 32); fill({ biz: typed(), what: KINDS[kind][0] }); grown.then(() => hangUp(kind)); }
  words(); grow();
  const FORM_KEY = "1c586e80-406f-43eb-9068-d73ef7806e20"; // Web3Forms, sends to our inbox
  const MAIL = '<a href="mailto:hashir@plumtreeweb.com">hashir@plumtreeweb.com</a>';
  form.addEventListener("submit", async e => {
    e.preventDefault(); if (!form.checkValidity()) return form.reportValidity();
    const d = new FormData(form); if (d.get("botcheck")) return;
    const btn = $("button[type=submit]", form); btn.disabled = true; petals && petals.gust(innerWidth * .7, innerHeight * .8, 260); note.textContent = "Sending...";
    try {
      const r = await fetch("https://api.web3forms.com/submit", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ access_key: FORM_KEY, subject: "New website enquiry: " + d.get("biz"), from_name: "Plumtree Web site", replyto: d.get("email"), name: d.get("name"), email: d.get("email"), business: d.get("biz"), town: d.get("town"), what_they_do: d.get("what"), package: d.get("plan") || "not picked", botcheck: "" }) });
      const j = await r.json(); if (!j.success) throw Error(j.message);
      if (window.fbq) fbq("track", "Lead");
      party = 1; fields.forEach(f => { f.value = ""; f.classList.remove("ok"); }); aim(); if (W) W.spin(5); note.textContent = "Thanks, it's sent. You'll get a demo or a reply within 24 hours.";
    } catch (err) { note.innerHTML = `That didn't send. Please email ${MAIL} instead, sorry about that.`; } finally { btn.disabled = false; }
  });

  /* ---- Everything else that follows the scroll ---- */
  $(".word").innerHTML = [...$(".word").textContent].map(c => `<span>${c}</span>`).join("");
  const any = $("#any"), par = $$("[data-par]"); let wait = false, oldY = scrollY;
  const move = () => {
    // read everything first, write afterwards, so the browser lays the page out once per frame
    wait = false; const vh = innerHeight, y = scrollY, d = y - oldY; oldY = y; const a = any.getBoundingClientRect(), drift = calm ? [] : par.map(el => el.parentNode.getBoundingClientRect()), inView = !calm && d ? new Set(hang.filter(el => { const r = el.getBoundingClientRect(); return r.top < vh && r.bottom > 0; })) : null;
    if (ptr && feel()) ask(); aim(); if (a.top < vh && a.bottom > 0) { const p = (vh - a.top) / (vh + a.height); t1.setAttribute("startOffset", (-900 + p * 760).toFixed(1)); t2.setAttribute("startOffset", (-60 - p * 760).toFixed(1)); }
    drift.forEach((r, i) => { if (r.top < vh * 1.3 && r.bottom > -vh * .3) par[i].style.setProperty("--par", ((r.top + r.height / 2 - vh / 2) * -par[i].dataset.par).toFixed(1) + "px"); }); if (inView && inView.size) nudge(clamp(d * .05, -3, 3), el => inView.has(el));
  };
  const ask = () => { if (!wait) { wait = true; requestAnimationFrame(move); } };
  addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask); document.addEventListener("visibilitychange", ask); move();
}
