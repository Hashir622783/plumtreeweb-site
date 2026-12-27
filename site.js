// Plumtree Web homepage. The tree itself lives in world/world.js; everything you can touch is grouped below.
{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, phone = matchMedia("(max-width: 760px)"), mouse = matchMedia("(hover: hover)").matches;
  const press = (all, one) => all.forEach(b => b.setAttribute("aria-pressed", b === one));
  const seen = (el, fn, o = { threshold: .3 }) => el && new IntersectionObserver((e, io) => { if (e[0].isIntersecting) { io.disconnect(); fn(el); } }, o).observe(el);
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const add = src => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.body.append(s); });
  const KINDS = { build: ["Builder", "Northgate Homes"], law: ["Law firm", "Hale & Partners"], clinic: ["Clinic", "Willow Dental"], home: ["Home repair", "Riverside Repairs"], gym: ["Gym", "Ironside"], shop: ["Shop", "Kiln & Kettle"], salon: ["Salon", "Juniper & Co"], food: ["Restaurant", "Copper Spoon"] };
  const PINGS = { build: ["Site visit, Friday 2:30", "Could you look at our kitchen?"], law: ["First call, Tuesday 10:00", "Can you read a lease for me?"], clinic: ["Check-up, Friday 2:30", "Do you see kids on Saturdays?"], home: ["Leaking faucet, today 4:00", "Do you come out on Sundays?"], gym: ["First class, Monday 6:15", "I haven't trained in years. OK?"], shop: ["Order: two bowls, one mug", "Is the blue one coming back?"], salon: ["Cut and color, Thursday 5:45", "Can you fix a home dye job?"], food: ["Table for four, Saturday 7:30", "Is the patio open yet?"] };
  const SHOTS = { build: "builder", law: "law", clinic: "clinic", home: "builder", gym: "gym", shop: "pot2", salon: "salon", food: "food" };
  const LOOP = '<svg class="loop" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M14 9C34 1 78 0 93 11c10 9-3 22-29 25C38 39 8 37 4 24 1 13 20 5 46 4"/></svg>';

  /* ---- Loading screen: buds open on a small tree, then the page opens as a circle ---- */
  const load = $("#load"), bar = $("#bar"), t0 = performance.now(); let loaded = false;
  $("#buds").innerHTML = [[34, 58], [44, 52], [58, 46], [52, 66], [68, 78], [84, 34], [78, 46], [92, 60], [101, 74], [120, 36], [112, 50], [128, 44], [146, 44], [138, 60], [168, 58], [156, 62], [142, 76], [70, 58], [104, 28], [30, 70], [172, 70]].map(([x, y], i) => { const r = 5.6 + (i * 7 % 4), g = i % 6 === 4; return `<g style="animation-delay:${(.62 + (i * 5 % 21) * .038).toFixed(2)}s">${g ? `<circle cx="${x}" cy="${y + 5}" r="6.5" fill="#f2b135"/>` : [0, 1, 2, 3, 4].map(k => `<circle cx="${(x + Math.cos(k * 1.257 + i) * r * .62).toFixed(1)}" cy="${(y + Math.sin(k * 1.257 + i) * r * .62).toFixed(1)}" r="${(r * .56).toFixed(1)}" fill="${k % 2 ? "#f8d3dd" : "#f8edf0"}"/>`).join("") + `<circle cx="${x}" cy="${y}" r="1.7" fill="#f2b135"/>`}</g>`; }).join("");
  const part = n => bar.style.setProperty("--p", n + "%");
  const enter = () => { if (loaded) return; loaded = true; part(100); setTimeout(() => { load.classList.add("go"); root.classList.add("ready"); lines(); setTimeout(() => load.remove(), 1400); }, calm ? 0 : Math.max(120, 1700 - (performance.now() - t0))); };
  part(18); setTimeout(enter, 5200);

  /* ---- Buttons: colour floods in from the pointer, words roll, a click shakes petals loose ---- */
  $$(".btn").forEach(b => { const s = b.textContent; b.innerHTML = '<span class="roll"><span></span></span>'; const i = $(".roll span", b); i.textContent = s; i.dataset.t = s;
    if (mouse) { b.addEventListener("pointermove", e => { const r = b.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; b.style.setProperty("--px", x + "px"); b.style.setProperty("--py", y + "px"); if (!calm) { b.style.setProperty("--tx", (x - r.width / 2) * .12 + "px"); b.style.setProperty("--ty", (y - r.height / 2) * .22 + "px"); } }); b.addEventListener("pointerleave", () => { b.style.setProperty("--tx", "0px"); b.style.setProperty("--ty", "0px"); }); } });
  const shake = (x, y, n = 11) => { if (calm) return; for (let i = 0; i < n; i++) { const d = document.createElement("i"), a = Math.random() * 6.28, f = 40 + Math.random() * 90, s = .5 + Math.random() * .8; d.className = "bit"; if (i % 4 === 0) d.style.background = "var(--gold)"; d.style.left = x - 6 + "px"; d.style.top = y - 8 + "px"; document.body.append(d); d.animate([{ transform: `scale(${s})`, opacity: 1 }, { transform: `translate(${Math.cos(a) * f}px, ${Math.sin(a) * f - 40}px) rotate(${Math.random() * 300}deg) scale(${s})`, opacity: 1, offset: .45, easing: "ease-in" }, { transform: `translate(${Math.cos(a) * f * 1.5 - 20}px, ${Math.sin(a) * f + 130}px) rotate(${Math.random() * 700}deg) scale(${s * .7})`, opacity: 0 }], { duration: 1000 + Math.random() * 500, easing: "cubic-bezier(.1,.8,.4,1)" }).finished.then(() => d.remove(), () => d.remove()); } };
  addEventListener("click", e => { const b = e.target.closest(".btn, .kinds button, .slots button, .go"); if (b) { const r = b.getBoundingClientRect(); shake(e.clientX || r.left + r.width / 2, e.clientY || r.top + r.height / 2, b.matches(".btn, .go") ? 12 : 6); } });

  /* ---- Rising lines: each line of a heading comes up from behind an edge ---- */
  const rise = $$("h1, h2:not(.sr), .rise, .stage .lead, .start .lead, .any .end"); if (!calm) rise.forEach(h => h.classList.add("pre"));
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

  /* ---- Previews are real pages drawn at full width and scaled down ---- */
  const fit = el => { const f = $("iframe", el), w = +el.dataset.w, s = el.clientWidth / w; if (!s) return; f.style.width = w + "px"; f.style.height = Math.ceil(el.clientHeight / s) + "px"; f.style.transform = `scale(${s})`; };
  if (phone.matches) $$(".fit").forEach(f => { f.dataset.w = 390; });
  const ro = new ResizeObserver(e => e.forEach(x => fit(x.target))); $$(".fit").forEach(f => ro.observe(f));

  /* ---- First screen: type a name, and a homepage climbs out of the grass ---- */
  const petals = Bloom.petals($("#petals"), { scroll: true, count: phone.matches ? 9 : 22 });
  const name = $("#tryName"), kinds = $("#kinds"), show = $("#show"), url = $("#url"), full = $("#full"), frame = $(".show iframe"), later = $$("iframe.later"), stage = $("#stage");
  let kind = "build", used = false, turn = 0, up = false, booked = 0;
  const typed = () => name.value.replace(/\s+/g, " ").trim(), site = n => n.toLowerCase().replace(/&/g, "and").replace(/['’.]/g, "").replace(/[^a-z0-9]+/g, "").slice(0, 30) || "yourbusiness";
  kinds.innerHTML = Object.entries(KINDS).map(([k, v]) => `<button type="button" data-k="${k}" aria-pressed="false">${v[0]}${LOOP}</button>`).join("");
  const tell = m => [frame, ...later].forEach(f => f.contentWindow && f.src && f.contentWindow.postMessage(m, "*"));
  const wakeFrames = () => { [...later, $(".oldie")].forEach(f => { if (!f.src) f.src = f.dataset.src.replace(/for=build/, "for=" + kind) + (f.classList.contains("later") ? "&name=" + encodeURIComponent(typed()) : ""); }); }; ["#why", "#how"].forEach(s => seen($(s), wakeFrames, { rootMargin: "600px" }));
  let typing = 0; const hint = s => { clearInterval(typing); if (calm || used) { name.placeholder = s; return; } let i = 0; typing = setInterval(() => { name.placeholder = s.slice(0, ++i) + (i < s.length ? "|" : ""); if (i >= s.length) clearInterval(typing); }, 62); };
  const words = () => { const n = typed() || KINDS[kind][1]; url.textContent = site(n) + (typed() ? ".com" : ".example"); full.href = `preview/index.html?for=${kind}&name=${encodeURIComponent(typed())}`; $(".field").classList.toggle("has", !!typed()); hint(KINDS[kind][1]); $$("[data-biz]").forEach(x => { x.textContent = n; }); $$("[data-kind]").forEach(x => { x.textContent = KINDS[kind][0]; }); $("#ping1").textContent = PINGS[kind][0]; $("#ping2").textContent = PINGS[kind][1]; $("#bookpic").src = `preview/img/${SHOTS[kind]}.webp`; };
  const raise = () => { if (up) return; up = true; show.classList.add("in"); if (petals && !calm) petals.gust(innerWidth * .72, innerHeight * .8, 260); aim(); };
  const showKind = k => { kind = k; const b = $(`[data-k="${k}"]`, kinds); press($$("button", kinds), b); if (phone.matches) kinds.scrollTo({ left: b.offsetLeft - 60, behavior: calm ? "auto" : "smooth" }); raise(); tell({ show: k, name: typed(), wipe: true }); words(); if (petals && !calm && scrollY < innerHeight) petals.gust(innerWidth * .74, innerHeight * .4, 170); };
  const next = () => { clearTimeout(turn); if (used || calm) return; turn = setTimeout(() => { const ks = Object.keys(KINDS); if (scrollY < innerHeight * .5 && !document.hidden) showKind(ks[(ks.indexOf(kind) + 1) % ks.length]); next(); }, 5600); };
  const take = () => { used = true; clearTimeout(turn); };
  kinds.addEventListener("click", e => { const b = e.target.closest("button"); if (b) { take(); showKind(b.dataset.k); } });
  name.addEventListener("input", () => { take(); if (!up) showKind(kind); else { tell({ name: typed() }); words(); } }); name.addEventListener("focus", take);
  $("#try").addEventListener("submit", e => { e.preventDefault(); take(); fill({ biz: typed(), what: KINDS[kind][0] }); $("#contact").scrollIntoView({ behavior: calm ? "auto" : "smooth" }); setTimeout(() => $("[name=name]").focus({ preventScroll: true }), 1100); });
  // The tree gets a few seconds alone. Then the 2009 site turns up, and gets swept away
  addEventListener("message", e => { if (e.data !== "site-ready" || e.source !== frame.contentWindow) return; const go = () => { if (used) { if (up) tell({ show: kind, name: typed(), wipe: true }); return; } raise(); setTimeout(() => { if (!used) { showKind(kind); next(); } else tell({ show: kind, name: typed(), wipe: true }); }, calm ? 0 : 1500); }; setTimeout(go, loaded ? 2600 : 4600); });
  const loadFrame = () => { frame.src = frame.dataset.src; }; if (document.readyState === "complete") loadFrame(); else addEventListener("load", loadFrame, { once: true });

  /* ---- Drag the plum: old site against new, rough against polished ---- */
  [["#duel", "#cut"], ["#polish", "#cut2"]].forEach(([box, inp]) => { const b = $(box), i = $(inp), set = () => b.style.setProperty("--cut", i.value + "%"); i.addEventListener("input", () => { i.dataset.own = 1; set(); });
    if (!calm) seen(b, () => { const from = +i.value, t = performance.now(), go = n => { if (i.dataset.own) return; const k = Math.min(1, (n - t) / 2200); i.value = from + Math.sin(k * 6.283) * 26 * (1 - k * .4); set(); if (k < 1) requestAnimationFrame(go); }; requestAnimationFrame(go); }, { threshold: .6 }); });

  /* ---- The sentence that fills in ---- */
  const say = $("#say"); [...say.childNodes].forEach(n => { if (n.nodeType !== 3) return; const f = document.createDocumentFragment(); n.textContent.split(/(\s+)/).forEach(t => { if (!t.trim()) return f.append(t ? " " : ""); const w = document.createElement("span"); w.className = "w"; w.textContent = t; f.append(w); }); n.replaceWith(f); });
  const parts = $$(".w, .pic", say);

  /* ---- Words on ribbons ---- */
  const ribbon = (el, list) => { const s = Array(3).fill(list).flat(); el.innerHTML = s.map(w => `<tspan>${w}</tspan>`).join("<tspan>\u2003</tspan>").replace(/<tspan>\u2003<\/tspan>/g, "\u2003"); };
  ribbon($("#t1"), ["Builders", "Law firms", "Clinics", "Roofers", "Architects", "Dentists"]); ribbon($("#t2"), ["Gyms", "Shops", "Salons", "Hotels", "Repair shops", "Restaurants", "Florists", "Studios"]);
  const band = $("#band"), t1 = $("#t1"), t2 = $("#t2"); let bandX = 0, bandV = 0;

  /* ---- Map of a small town, with your pin in it ---- */
  { let s = 11; const R = () => (s = s * 16807 % 2147483647) / 2147483647; let blocks = ""; for (let y = -40; y < 560; y += 62) for (let x = -40; x < 1000; x += 88) { if (R() < .09) continue; const w = 58 + R() * 18, h = 34 + R() * 16; blocks += `<rect x="${x + R() * 8}" y="${y + R() * 6}" width="${w}" height="${h}" rx="5" fill="${R() < .13 ? "#e9b6c6" : R() < .5 ? "#f7d489" : "#f5cb74"}"/>`; }
    const pin = (x, y, r, big, i) => `<g transform="translate(${x} ${y})"><g class="pinp" style="--i:${i}"><path d="M0 0C${-r * .35} ${-r * .8} ${-r} ${-r * 1.15} ${-r} ${-r * 2}A${r} ${r} 0 1 1 ${r} ${-r * 2}C${r} ${-r * 1.15} ${r * .35} ${-r * .8} 0 0Z" fill="${big ? "#43102f" : "#a9718c"}"/><circle cy="${-r * 2}" r="${r * .42}" fill="${big ? "#f2b135" : "#fbe3ae"}"/></g></g>`;
    $("#city").innerHTML = `<svg viewBox="0 0 960 520" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="960" height="520" fill="#fbe3ae"/><g transform="rotate(-9 480 260)">${blocks}</g><path d="M-20 90C180 60 240 210 430 200S700 330 980 270V350C760 400 640 300 440 276S170 150 -20 170Z" fill="#d993ad"/><path d="M-20 420C240 380 420 470 620 400S880 90 990 60M300 -20C330 160 300 330 350 540M640 -20C600 140 700 300 660 540" fill="none" stroke="#fff6e2" stroke-width="17"/><path d="M700 380q50-40 110 0t90 60q-60 50-130 20t-70-80Z" fill="#b9849a" opacity=".55"/>${pin(280, 380, 13, 0, 0)}${pin(438, 130, 13, 0, 1)}${pin(760, 190, 13, 0, 2)}${pin(870, 420, 13, 0, 3)}${pin(566, 318, 34, 1, 5)}</svg><div class="spot"><b data-biz>Northgate Homes</b><span>Open now, four minutes away</span></div>`; seen($("#map"), m => m.classList.add("on"), { threshold: .45 });
    if (mouse && !calm) $("#map").addEventListener("pointermove", e => { const r = $("#map").getBoundingClientRect(); $("#city").style.setProperty("--mx", ((e.clientX - r.left) / r.width * 2 - 1).toFixed(3)); $("#city").style.setProperty("--my", ((e.clientY - r.top) / r.height * 2 - 1).toFixed(3)); }); }

  /* ---- Book something on the little phone, and it lands on yours ---- */
  const slots = $("#slots"), inbox = $("#inbox"), go = $("#bookgo"); slots.innerHTML = ["Tue 10:15", "Wed 1:30", "Thu 5:45", "Sat 9:00"].map((t, i) => `<button type="button" aria-pressed="${i === 2}">${t}</button>`).join("");
  slots.addEventListener("click", e => { const b = e.target.closest("button"); if (b) { press($$("button", slots), b); go.textContent = "Book it"; } });
  const NAMES = ["Maya", "Chris", "Priya", "Tom", "Elena", "Sam"], ping = () => { const t = $("[aria-pressed=true]", slots).textContent, p = document.createElement("p"); p.className = "ping"; p.innerHTML = `<b>New booking</b>${NAMES[booked++ % 6]}, ${t}`; $(".hand", inbox).after(p); $$(".ping", inbox).slice(3).forEach(x => x.remove()); go.textContent = "Booked. See you then"; };
  go.addEventListener("click", ping); seen($("#book"), () => { if (!booked) setTimeout(() => booked || ping(), 900); }, { threshold: .6 });

  /* ---- Things on strings swing: price tags, and the keys to your site ---- */
  $$("#keys .key").forEach(k => { const w = document.createElement("div"); w.className = "keyw"; k.replaceWith(w); w.append(k); });
  const tags = $$("#tags article"), hang = [...tags, ...$$(".keyw")], sw = hang.map(() => ({ a: 0, v: 0 })); let swing = 0;
  const sway = () => { swing = 0; let busy = 0; sw.forEach((s, i) => { s.v += (-s.a * 46 - s.v * 1.7) * .016; s.a += s.v * .016; if (Math.abs(s.a) > .02 || Math.abs(s.v) > .06) busy = 1; else s.a = 0; hang[i].style.setProperty("--sw", s.a.toFixed(3)); }); if (busy) swing = requestAnimationFrame(sway); };
  const nudge = (f, on) => { if (calm) return; sw.forEach((s, i) => { if (on(hang[i])) s.v = clamp(s.v + f * (1 + i % 3 * .3), -26, 26); }); if (!swing) swing = requestAnimationFrame(sway); };
  hang.forEach((a, i) => a.addEventListener("pointerenter", e => { if (calm) return; sw[i].v += (e.movementX >= 0 ? 1 : -1) * 13; if (!swing) swing = requestAnimationFrame(sway); }));
  // where the painted bough runs, so each string starts on the wood
  const BOUGH = [.42, .40, .36, .345, .365, .39, .405, .39, .35, .31, .26, .245, .26, .275, .29, .31, .36, .40, .41]; const tie = () => { const im = $("#bough"), c = im.getBoundingClientRect(); if (!c.width) return; tags.forEach(a => { const r = a.parentNode.getBoundingClientRect(), x = clamp((r.left + a.offsetLeft + a.offsetWidth / 2 - c.left) / c.width, 0, .999) * (BOUGH.length - 1), i = x | 0; a.style.setProperty("--tie", (BOUGH[i] + (BOUGH[i + 1] - BOUGH[i]) * (x - i)) * c.width * 481 / 2200 + "px"); }); }; if (!phone.matches) { tie(); addEventListener("resize", tie); addEventListener("load", tie); }

  /* ---- Premium: the scroll plays a film of a house building itself ---- */
  const film = $("#film"), fx = film.getContext("2d"), FN = 72, shots = []; let want = 0, at = 0, gid = 0, rest = 0;
  const ok = i => shots[i] && shots[i].ok, find = (i, d) => { while (i >= 0 && i < FN && !ok(i)) i += d; return i >= 0 && i < FN ? i : -1; };
  const paint = () => { let a = find(Math.floor(at), -1), b = find(Math.floor(at) + 1, 1); if (a < 0) a = b; if (a < 0) return; fx.globalAlpha = 1; fx.drawImage(shots[a], 0, 0, film.width, film.height); const k = b > a ? clamp((at - a) / (b - a)) : 0; if (k > .01) { fx.globalAlpha = k; fx.drawImage(shots[b], 0, 0, film.width, film.height); } };
  // glides after the scroll, then settles on one sharp picture
  const glide = () => { const d = want - at; if (Math.abs(d) < .01) { at = want; gid = 0; paint(); return; } at += d * (calm ? 1 : .24); paint(); gid = requestAnimationFrame(glide); };
  const reel = x => { want = x; if (!gid) gid = requestAnimationFrame(glide); clearTimeout(rest); rest = setTimeout(() => { const a = find(Math.floor(want), -1), b = find(Math.ceil(want), 1); want = b < 0 || (a >= 0 && want - a <= b - want) ? Math.max(a, 0) : b; if (!gid) gid = requestAnimationFrame(glide); }, 130); };
  seen($("#premium"), () => { const rank = i => i % 8 ? i % 4 ? 2 : 1 : 0, order = [...Array(FN).keys()].filter(i => i % 2 === 0 || i === FN - 1).sort((a, b) => rank(a) - rank(b) || a - b); let n = 0;
    const one = () => { if (n >= order.length) return; const i = order[n++], im = new Image(); im.onload = () => { im.ok = true; if (!gid) paint(); one(); }; im.onerror = one; shots[i] = im; im.src = `film/${phone.matches ? "s" : "l"}/${String(i).padStart(2, "0")}.webp`; }; for (let k = 0; k < 6; k++) one(); }, { rootMargin: "1600px" });

  /* ---- Contact: every good answer lights more golden plums ---- */
  const form = $("#form"), note = $("#note"), fields = $$("input[required]", form), tree = $("#tree"); let good = 0, party = 0;
  const grow = () => { good = fields.map(f => { const v = f.value.trim() !== "" && f.checkValidity(); f.classList.toggle("ok", v); return v; }).filter(Boolean).length; aim(); };
  const fill = v => { Object.entries(v).forEach(([k, x]) => { const f = form.elements[k]; if (f && x && !f.dataset.own) f.value = x; }); grow(); };
  form.addEventListener("input", e => { e.target.dataset.own = "1"; grow(); });
  $$("[data-plan]").forEach(a => a.addEventListener("click", () => { form.elements.plan.value = a.dataset.plan; if (used) fill({ biz: typed(), what: KINDS[kind][0] }); }));
  let grab = null; tree.addEventListener("pointerdown", e => { grab = e.clientX; tree.setPointerCapture(e.pointerId); }); tree.addEventListener("pointermove", e => { if (grab === null || !W) return; W.spin((e.clientX - grab) * .02); grab = e.clientX; }); ["pointerup", "pointercancel"].forEach(t => tree.addEventListener(t, () => { grab = null; }));

  /* ---- The world: what to show depends on where you are on the page ---- */
  let W = null; const hero = $("#top"), how = $("#how"), start = $("#contact"), iris = $("#iris"), veil = $("#veil"), items = $$("#steps li"), slips = $$("#slips .slip"); let step = -1, mx = 0, my = 0;
  const setStep = n => { if (n === step) return; if (petals && !calm && step >= 0) petals.gust(innerWidth * .7, innerHeight * .35, 150); step = n; items.forEach((l, i) => { l.classList.toggle("on", i === n); $("button", l).setAttribute("aria-expanded", i === n); }); slips.forEach((s, i) => { s.classList.toggle("in", i === n); s.classList.toggle("done", i < n); }); };
  items.forEach((l, i) => $("button", l).addEventListener("click", () => { const r = how.getBoundingClientRect(), room = r.height - innerHeight; scrollTo({ top: r.top + scrollY + room * (.2 + .8 * (i + .45) / 4), behavior: calm ? "auto" : "smooth" }); }));
  const YEAR = ["winter", "spring", "summer", "autumn"];
  const aim = () => {
    const vh = innerHeight, p = phone.matches, tall = p ? 1 : clamp(1.62 / (innerWidth / vh), 1, 1.8), H = hero.getBoundingClientRect(), Q = how.getBoundingClientRect(), S = start.getBoundingClientRect(); let on = false, s = null, open = 0;
    const z = clamp(-H.top / (H.height - vh || 1)); stage.style.setProperty("--z", z.toFixed(3)); stage.classList.toggle("gone", z > .5);
    if (H.bottom > 0) { veil.style.opacity = smooth(.66, .97, z).toFixed(3); on = z < .985; const k = smooth(.04, .95, z); s = { day: ["dawn", "spring", k * .8], season: 1, lamp: 0, bloom: 1, plums: 0, yaw: -.25 + mx * .10 + k * .5, dist: (p ? 27 : (up ? 15.6 : 14.6) * tall) * (1 - k) + 2.3 * k, h: (1.15 + my * .25) * (1 - k) + 4.1 * k, look: (p ? 2.5 : up ? 2.95 : 2.85) * (1 - k) + 4.3 * k, sx: p ? 0 : .42 * (1 - k), sy: p ? -.46 * (1 - k) : tall > 1.3 ? -.22 * (1 - k) : up ? .05 * (1 - k) : 0, fov: 32 + k * 14 }; }
    if (Q.top < vh && Q.bottom > 0) { const q = clamp(-Q.top / (Q.height - vh)), o = open = smooth(.0, .15, q), x = clamp((q - .2) / .8) * 4, n = Math.min(3, x | 0), f = smooth(.72, 1, x - n); iris.style.setProperty("--r", (o * o * Math.hypot(innerWidth, vh)).toFixed(0) + "px"); iris.style.visibility = o >= 1 ? "hidden" : "visible"; if (q > .1) setStep(n); else if (step !== 0) setStep(0); const se = n + (n < 3 ? f : 0); on = o > .002; s = { day: [YEAR[n], YEAR[Math.min(3, n + 1)], f], season: se, lamp: 0, bloom: 1, plums: undefined, yaw: .3 + x * .32 + mx * .06, dist: p ? 25 : 14.4 * tall, h: 1.2 + my * .2, look: p ? 2.4 : 2.95, sx: p ? 0 : .40, sy: p ? .34 : .02, fov: 32 }; }
    if (S.top < vh && S.bottom > 0) { on = true; s = { day: ["night"], season: 1, lamp: 1, bloom: .8 + good * .04, plums: party ? 61 : 8 + good * 10, yaw: .9 + mx * .05, dist: p ? 25 : 13.6 * tall, h: 1.3, look: p ? 2.6 : 3.05, sx: p ? 0 : .43, sy: p ? .44 : .04, fov: 32 }; }
    $("#nav").classList.toggle("solid", z >= .6 && !(open >= .9 && Q.bottom > vh * .5) && !(S.top < 4 && S.height < vh * 1.08 && S.bottom > vh * .6)); $("#world").classList.toggle("off", !on);
    if (W) { if (s) W.set(s); W.run(on); }
  };
  if (mouse && !calm) addEventListener("pointermove", e => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; show.style.setProperty("--mx", mx.toFixed(3)); show.style.setProperty("--my", my.toFixed(3)); if (W && !root.classList.contains("open")) { W.touch(e.clientX, e.clientY, Math.min(1, Math.hypot(e.movementX, e.movementY) / 18)); aim(); } }, { passive: true });
  (async () => { try { await add("world/three.min.js"); part(48); await add("world/world.js"); part(62); const c = $("#scene"); W = window.theWorld = await World(c, { still: true }); part(90); aim(); W.settle(); if (!calm) W.run(false), W.run(true); aim(); } catch (e) { $("#scene").hidden = true; } enter(); })();

  /* ---- Sending the form ---- */
  const q = new URLSearchParams(location.search); if (KINDS[q.get("for")]) { kind = q.get("for"); used = true; name.value = (q.get("name") || "").slice(0, 32); fill({ biz: typed(), what: KINDS[kind][0] }); press($$("button", kinds), $(`[data-k="${kind}"]`, kinds)); }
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
  const any = $("#any"), prem = $("#premium"), par = $$("[data-par]"); let wait = false, oldY = scrollY;
  const move = () => {
    wait = false; const vh = innerHeight, d = scrollY - oldY; oldY = scrollY; aim();
    const s = say.getBoundingClientRect(); if (s.bottom > -vh && s.top < vh * 1.2) { const n = calm ? parts.length : Math.round(clamp((vh * .86 - s.top) / (s.height + vh * .3)) * parts.length); parts.forEach((w, i) => w.classList.toggle("on", i < n)); }
    const a = any.getBoundingClientRect(); if (a.top < vh && a.bottom > 0) { const p = (vh - a.top) / (vh + a.height); t1.setAttribute("startOffset", (-900 + p * 760).toFixed(1)); t2.setAttribute("startOffset", (-60 - p * 760).toFixed(1)); }
    const f = prem.getBoundingClientRect(); if (f.top < vh && f.bottom > 0) { reel(calm ? FN - 1 : clamp((-f.top + vh * .25) / (f.height - vh)) * (FN - 1)); }
    if (!calm) { par.forEach(el => { const r = el.parentNode.getBoundingClientRect(); if (r.top < vh * 1.3 && r.bottom > -vh * .3) el.style.setProperty("--par", ((r.top + r.height / 2 - vh / 2) * -el.dataset.par).toFixed(1) + "px"); }); const near = el => { const r = el.getBoundingClientRect(); return r.top < vh && r.bottom > 0; }; if (d && hang.some(near)) nudge(clamp(d * .05, -3, 3), near); }
  };
  const ask = () => { if (!wait) { wait = true; requestAnimationFrame(move); } };
  addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask); document.addEventListener("visibilitychange", ask); move();
}
