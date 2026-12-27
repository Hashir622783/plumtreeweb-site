// Plumtree Web homepage. Every interactive piece is grouped below; nothing here needs a library.
{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, phone = matchMedia("(max-width: 760px)"), mouse = matchMedia("(hover: hover)").matches;
  const press = (all, one) => all.forEach(b => b.setAttribute("aria-pressed", b === one));
  const seen = (el, fn, o = { threshold: .3 }) => new IntersectionObserver((e, io) => { if (e[0].isIntersecting) { io.disconnect(); fn(); } }, o).observe(el);
  const KINDS = { build: ["Builder", "Northgate Homes"], law: ["Law firm", "Hale & Partners"], clinic: ["Clinic", "Willow Dental"], home: ["Home repair", "Riverside Repairs"], gym: ["Gym", "Ironside"], shop: ["Shop", "Kiln & Kettle"], salon: ["Salon", "Juniper & Co"], food: ["Restaurant", "Copper Spoon"] };
  const PINGS = { build: ["Site visit, Friday 2:30", "Could you look at our kitchen?"], law: ["First call, Tuesday 10:00", "Can you read a lease for me?"], clinic: ["Check-up, Friday 2:30", "Do you see kids on Saturdays?"], home: ["Leaking tap, today 4:00", "Do you come out on Sundays?"], gym: ["First class, Monday 6:15", "I haven't trained in years. OK?"], shop: ["Order: two bowls, one mug", "Is the blue one coming back?"], salon: ["Cut and colour, Thursday 5:45", "Can you fix a home dye job?"], food: ["Table for four, Saturday 7:30", "Is the patio open yet?"] };
  const LOOP = '<svg class="loop" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M14 9C34 1 78 0 93 11c10 9-3 22-29 25C38 39 8 37 4 24 1 13 20 5 46 4"/></svg>';

  /* Buttons: colour floods in from the pointer, words roll, and a click shakes a few petals loose */
  $$(".btn").forEach(b => { const s = b.textContent; b.innerHTML = '<span class="roll"><span></span></span>'; const i = $(".roll span", b); i.textContent = s; i.dataset.t = s;
    if (mouse) { b.addEventListener("pointermove", e => { const r = b.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; b.style.setProperty("--px", x + "px"); b.style.setProperty("--py", y + "px"); if (!calm) { b.style.setProperty("--tx", (x - r.width / 2) * .12 + "px"); b.style.setProperty("--ty", (y - r.height / 2) * .22 + "px"); } }); b.addEventListener("pointerleave", () => { b.style.setProperty("--tx", "0px"); b.style.setProperty("--ty", "0px"); }); } });
  const shake = (x, y, n = 11) => { if (calm) return; for (let i = 0; i < n; i++) { const d = document.createElement("i"), a = Math.random() * 6.28, f = 40 + Math.random() * 90, s = .5 + Math.random() * .8; d.className = "bit"; if (i % 4 === 0) d.style.background = "var(--gold)"; d.style.left = x - 6 + "px"; d.style.top = y - 8 + "px"; document.body.append(d); d.animate([{ transform: `scale(${s})`, opacity: 1 }, { transform: `translate(${Math.cos(a) * f}px, ${Math.sin(a) * f - 40}px) rotate(${Math.random() * 300}deg) scale(${s})`, opacity: 1, offset: .45, easing: "ease-in" }, { transform: `translate(${Math.cos(a) * f * 1.5 - 20}px, ${Math.sin(a) * f + 130}px) rotate(${Math.random() * 700}deg) scale(${s * .7})`, opacity: 0 }], { duration: 1000 + Math.random() * 500, easing: "cubic-bezier(.1,.8,.4,1)" }).finished.then(() => d.remove(), () => d.remove()); } };
  addEventListener("click", e => { const b = e.target.closest(".btn, .kinds button, .play button"); if (b) { const r = b.getBoundingClientRect(); shake(e.clientX || r.left + r.width / 2, e.clientY || r.top + r.height / 2, b.matches(".btn") ? 12 : 6); } });

  /* Headings swing up word by word when you reach them */
  $$("h1, h2").forEach(h => { const ws = h.textContent.trim().split(/\s+/); h.setAttribute("aria-label", ws.join(" ")); h.innerHTML = ws.map((w, i) => `<span class="up" aria-hidden="true"><span style="--i:${i}">${w}</span></span>`).join(" "); seen(h, () => h.classList.add("seen"), { threshold: .4 }); });

  /* Top bar */
  const menu = $(".menu");
  menu.addEventListener("click", e => { if (e.target.closest("a")) menu.open = false; });
  document.addEventListener("click", e => { if (!menu.contains(e.target)) menu.open = false; });

  /* Iframes are drawn at their real width and scaled down to fit */
  const fit = el => { const f = $("iframe", el), w = +el.dataset.w, s = el.clientWidth / w; if (!s) return; f.style.width = w + "px"; f.style.height = Math.ceil(el.clientHeight / s) + "px"; f.style.transform = `scale(${s})`; };
  const ro = new ResizeObserver(e => e.forEach(x => fit(x.target)));

  /* First screen: type a name, see a homepage */
  const petals = Bloom.petals($("#petals"), { scroll: true, count: phone.matches ? 9 : 20 }), branch = Bloom.tree($("#branch"), { branch: true });
  const name = $("#tryName"), kinds = $("#kinds"), show = $("#show"), url = $("#url"), full = $("#full"), frames = $$(".show iframe");
  let kind = "build", used = false, turn = 0, ready = 0;
  const typed = () => name.value.replace(/\s+/g, " ").trim();
  const site = n => n.toLowerCase().replace(/&/g, "and").replace(/['’.]/g, "").replace(/[^a-z0-9]+/g, "").slice(0, 30) || "yourbusiness";
  if (phone.matches) { const w = $(".show .win .fit"); w.dataset.w = 390; frames.length = 1; }
  $$(".show .fit").forEach(f => ro.observe(f));
  kinds.innerHTML = Object.entries(KINDS).map(([k, v]) => `<button type="button" data-k="${k}" aria-pressed="false">${v[0]}${LOOP}</button>`).join("");
  const later = $$("iframe.later"), tell = m => [...frames, ...later].forEach(f => f.contentWindow && f.contentWindow.postMessage(m, "*"));
  $$(".sheet .fit").forEach(f => ro.observe(f)); seen($("#how"), () => later.forEach(f => { f.src = f.dataset.src.replace(/for=\w+/, "for=" + kind) + "&name=" + encodeURIComponent(typed()); }), { rootMargin: "900px" });
  let typing = 0; const hint = s => { clearInterval(typing); if (calm || used) { name.placeholder = s; return; } let i = 0; typing = setInterval(() => { name.placeholder = s.slice(0, ++i) + (i < s.length ? "|" : ""); if (i >= s.length) clearInterval(typing); }, 62); };
  const words = () => {
    const n = typed() || KINDS[kind][1];
    url.textContent = site(n) + (typed() ? ".com" : ".example"); full.href = `preview/index.html?for=${kind}&name=${encodeURIComponent(typed())}`;
    $(".field").classList.toggle("has", !!typed()); hint(KINDS[kind][1]); $("[data-biz]").textContent = n; $("[data-kind]").textContent = KINDS[kind][0]; $("#ping1").textContent = PINGS[kind][0]; $("#ping2").textContent = PINGS[kind][1];
  };
  const showKind = k => {
    kind = k; const b = $(`[data-k="${k}"]`, kinds); press($$("button", kinds), b);
    if (phone.matches) kinds.scrollTo({ left: b.offsetLeft - 60, behavior: calm ? "auto" : "smooth" });
    tell({ show: k, name: typed(), wipe: true }); words();
    if (petals && !calm) { const r = $("#petals").getBoundingClientRect(), s = show.getBoundingClientRect(); petals.gust(s.left + s.width * .5 - r.left, s.top - r.top - 60, 190); }
  };
  const next = () => { clearTimeout(turn); if (used || calm) return; turn = setTimeout(() => { const ks = Object.keys(KINDS), r = show.getBoundingClientRect(); if (r.bottom > 80 && r.top < innerHeight && !document.hidden) showKind(ks[(ks.indexOf(kind) + 1) % ks.length]); next(); }, 5200); };
  const take = () => { used = true; clearTimeout(turn); };
  kinds.addEventListener("click", e => { const b = e.target.closest("button"); if (b) { take(); showKind(b.dataset.k); } });
  name.addEventListener("input", () => { take(); tell({ name: typed() }); words(); });
  name.addEventListener("focus", take);
  $("#try").addEventListener("submit", e => { e.preventDefault(); take(); fill({ biz: typed(), what: KINDS[kind][0] }); $("#contact").scrollIntoView({ behavior: calm ? "auto" : "smooth" }); setTimeout(() => $("[name=name]").focus({ preventScroll: true }), 900); });
  addEventListener("message", e => {
    if (e.data !== "site-ready" || !frames.some(f => f.contentWindow === e.source) || ++ready !== frames.length) return;
    // the 2009 site is on screen first, then gets swept away
    setTimeout(() => { if (!used) { showKind(kind); next(); } else tell({ show: kind, name: typed(), wipe: true }); }, calm ? 0 : 1300);
  });
  const load = () => frames.forEach(f => { f.src = f.dataset.src; });
  if (document.readyState === "complete") load(); else addEventListener("load", load, { once: true });
  if (mouse && !calm) $("#top").addEventListener("pointermove", e => { show.style.setProperty("--mx", (e.clientX / innerWidth * 2 - 1).toFixed(3)); show.style.setProperty("--my", (e.clientY / innerHeight * 2 - 1).toFixed(3)); }, { passive: true });

  /* Samples */
  // highest-value work first
  const SAMPLES = [["samples/harlock3d/index.html", "Harlock", "Home builder", "turn the house, lift the roof, move the sun"], ["law", "Hale & Partners", "Law firm", "pick a time to talk"], ["clinic", "Willow Dental", "Dentist", "book a chair"], ["samples/plumbing/index.html", "Riverside", "Plumber", "find the price before you call"], ["shop", "Kiln & Kettle", "Online shop", "put a bowl in the bag"], ["salon", "Juniper & Co", "Hair salon", "choose your stylist"], ["samples/tallorder/index.html", "Tall Order", "Burger place", "stack your own burger"]];
  const list = $("#list"), sframe = $("#sframe"), dev = $("#dev"), sfit = $("#sfit"), href = p => p.includes("/") ? p : `preview/index.html?bare=1&for=${p}`;
  list.innerHTML = SAMPLES.map((s, i) => `<button type="button" aria-pressed="false" data-i="${i}"><b>${s[1].replace("&", "&amp;")}</b><span>${s[2]}</span>${LOOP}</button>`).join("");
  const open = i => { const s = SAMPLES[i]; press($$("button", list), list.children[i]); sframe.src = href(s[0]); $("#shint").textContent = s[3]; $("#sopen").href = s[0].includes("/") ? s[0] : `preview/index.html?for=${s[0]}`; };
  if (phone.matches) { sfit.dataset.w = 390; dev.dataset.mode = "phone"; }
  $$("#flip button").forEach(b => b.insertAdjacentHTML("beforeend", LOOP));
  ro.observe(sfit); list.addEventListener("click", e => { const b = e.target.closest("button"); if (b) open(+b.dataset.i); });
  seen($("#samples"), () => open(0), { rootMargin: "700px" });
  $("#flip").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; press($$("#flip button"), b); dev.dataset.mode = b.dataset.m; sfit.dataset.w = b.dataset.m === "phone" ? 390 : 1280; fit(sfit); });

  /* The sentence that fills in */
  const say = $("#say");
  [...say.childNodes].forEach(n => { if (n.nodeType !== 3) return; const f = document.createDocumentFragment(); n.textContent.split(/(\s+)/).forEach(t => { if (!t.trim()) return f.append(t ? " " : ""); const w = document.createElement("span"); w.className = "w"; w.textContent = t; f.append(w); }); n.replaceWith(f); });
  const parts = $$(".w, .pic", say);

  /* Pen arrows from each note to the thing it talks about */
  const pens = $("#pens"), anat = $("#anat");
  const draw = () => {
    if (phone.matches) return; const a = anat.getBoundingClientRect(), p = $(".phone.big", anat).getBoundingClientRect(); pens.setAttribute("viewBox", `0 0 ${a.width} ${a.height}`);
    pens.innerHTML = $$("li", anat).map((li, i) => { const left = li.parentNode.classList.contains("l"), b = $("b", li), g = document.createRange(); g.selectNodeContents(b); const r = g.getBoundingClientRect(), [tx, ty] = li.dataset.to.split(",").map(Number);
      const x1 = (left ? r.right + 12 : r.left - 12) - a.left, y1 = r.top + Math.min(r.height / 2, 16) - a.top, x2 = p.left + p.width * tx / 100 - a.left, y2 = p.top + p.height * ty / 100 - a.top, m = (x1 + x2) / 2, bow = (i % 2 ? 26 : -26);
      return `<path pathLength="1" d="M${x1} ${y1}C${m} ${y1 + bow} ${m} ${y2 - bow} ${x2} ${y2}" style="transition-delay:${i * .12}s"/><circle cx="${x2}" cy="${y2}" r="7"/>`; }).join("");
  };
  new ResizeObserver(draw).observe(anat); document.fonts.ready.then(draw); seen(anat, () => pens.classList.add("on"), { threshold: .35 });

  /* How it works */
  const how = $("#how"), items = $$("#steps li"), sheets = $$("#table .sheet"); let step = -1;
  const setStep = n => { if (n === step) return; step = n; items.forEach((l, i) => { l.classList.toggle("on", i === n); $("button", l).setAttribute("aria-expanded", i === n); }); sheets.forEach((s, i) => { s.classList.toggle("in", i === n); s.classList.toggle("done", i < n && i >= n - 2); }); };
  items.forEach((l, i) => $("button", l).addEventListener("click", () => { if (phone.matches) return setStep(i); const r = how.getBoundingClientRect(); scrollTo({ top: r.top + scrollY + (r.height - innerHeight) * (i + .5) / 4, behavior: calm ? "auto" : "smooth" }); }));
  if (phone.matches) seen($("#table"), () => { setStep(0); let i = 0; const t = calm ? 0 : setInterval(() => { if (step !== i || i === 3) return clearInterval(t); setStep(++i); }, 2600); }); else setStep(0);

  /* Prices hang from a bough and swing when the page moves or a pointer brushes past */
  const tags = $$("#tags article"), sw = tags.map(() => ({ a: 0, v: 0 })); let swing = 0; if (!phone.matches) { const b = Bloom.tree($("#bough"), { branch: true, span: true, seed: 23 }); b.grow(0); seen($("#tags"), () => b.grow(.7), { threshold: .12 }); const tie = () => { const c = $("#bough").getBoundingClientRect(); tags.forEach(a => { const r = a.parentNode.getBoundingClientRect(), x = r.left + a.offsetLeft + a.offsetWidth / 2; a.style.setProperty("--tie", b.tie((x - c.left) / c.width) * c.height + "px"); }); }; tie(); addEventListener("resize", tie); }
  const sway = () => { swing = 0; let busy = 0; sw.forEach((s, i) => { s.v += (-s.a * 46 - s.v * 1.7) * .016; s.a += s.v * .016; if (Math.abs(s.a) > .02 || Math.abs(s.v) > .06) busy = 1; else s.a = 0; tags[i].style.setProperty("--sw", s.a.toFixed(3)); }); if (busy) swing = requestAnimationFrame(sway); };
  const nudge = f => { if (calm) return; sw.forEach((s, i) => { s.v = Math.max(-26, Math.min(26, s.v + f * (1 + i * .3))); }); if (!swing) swing = requestAnimationFrame(sway); };
  tags.forEach((a, i) => a.addEventListener("pointerenter", e => { if (calm) return; sw[i].v += (e.movementX >= 0 ? 1 : -1) * 13; if (!swing) swing = requestAnimationFrame(sway); }));
  let oldY = scrollY; addEventListener("scroll", () => { const d = scrollY - oldY; oldY = scrollY; const r = $("#tags").getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) nudge(Math.max(-3, Math.min(3, d * .05))); }, { passive: true });

  /* Premium: the real 3D model, loaded only when you get near it */
  const toy = $("#toy"), prem = $("#premium"), add = src => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.body.append(s); });
  $$(".play button").forEach(b => b.insertAdjacentHTML("beforeend", LOOP));
  seen(toy, async () => {
    try { await add("samples/lib/three.min.js"); await add("samples/harlock3d/house.js"); await add("samples/harlock3d/scene.js"); } catch (e) { $(".play").hidden = true; return; }
    const css = getComputedStyle(document.documentElement), day = css.getPropertyValue("--gold").trim(), dusk = css.getPropertyValue("--plum").trim(), house = { floors: 2, roof: "gable", walls: "timber", garage: true, pool: true, deck: true, garden: true };
    const st = Stage($("#toyc"), { area: toy, house, back: [day, dusk] }); if (!st) { $(".play").hidden = true; return; } window.toyStage = st;
    const small = phone.matches; st.go({ az: -.6, el: .3, dist: small ? 60 : 66, y: 1.6, hour: 10, sx: 0, sy: .03 }); st.snap(); let first = true; st.onframe(() => { if (first) { first = false; toy.classList.add("on"); } });
    let roof = false, night = false; const WALLS = ["timber", "brick", "dark"], ROOFS = ["gable", "flat", "shed"]; let n = 0;
    $("#tRoof").addEventListener("click", e => { roof = !roof; e.currentTarget.setAttribute("aria-pressed", roof); st.go({ roof: roof ? 1 : 0, el: roof ? .62 : .3, y: roof ? 3.4 : 1.6 }); });
    $("#tNight").addEventListener("click", e => { night = !night; e.currentTarget.setAttribute("aria-pressed", night); prem.classList.toggle("night", night); st.go({ hour: night ? 20.8 : 10 }); });
    $("#tWall").addEventListener("click", () => { n++; house.walls = WALLS[n % 3]; house.roof = ROOFS[n % 3]; st.fresh(house); });
    new IntersectionObserver(e => st.pause(!e[0].isIntersecting)).observe(toy);
  }, { rootMargin: "500px" });

  /* Contact: every good answer hangs a plum on the tree */
  const form = $("#form"), note = $("#note"), fields = $$("input[required]", form), tree = Bloom.tree($("#tree"));
  const grow = () => { const ok = fields.map(f => { const v = f.value.trim() !== "" && f.checkValidity(); f.classList.toggle("ok", v); return v; }); tree.grow(.13 + ok.filter(Boolean).length * .16); tree.plums(ok); };
  const fill = v => { Object.entries(v).forEach(([k, x]) => { const f = form.elements[k]; if (f && x && !f.dataset.own) f.value = x; }); grow(); };
  form.addEventListener("input", e => { e.target.dataset.own = "1"; grow(); }); grow();
  $$("[data-plan]").forEach(a => a.addEventListener("click", () => { form.elements.plan.value = a.dataset.plan; }));
  const q = new URLSearchParams(location.search); if (KINDS[q.get("for")]) { kind = q.get("for"); used = true; name.value = (q.get("name") || "").slice(0, 32); fill({ biz: typed(), what: KINDS[kind][0] }); press($$("button", kinds), $(`[data-k="${kind}"]`, kinds)); }
  words();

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
      tree.burst(); fields.forEach(f => { f.value = ""; f.classList.remove("ok"); }); note.textContent = "Thanks, it's sent. You'll get a demo or a reply within 24 hours.";
    } catch (err) { note.innerHTML = `That didn't send. Please email ${MAIL} instead, sorry about that.`; } finally { btn.disabled = false; }
  });

  /* Everything that follows the scroll */
  $(".word").innerHTML = [...$(".word").textContent].map(c => `<span>${c}</span>`).join("");
  const runs = $$(".run"), any = $("#any"), lid = $(".lid"); let wait = false;
  const move = () => {
    wait = false; const vh = innerHeight;
    const s = say.getBoundingClientRect(); if (s.bottom > -vh && s.top < vh * 1.2) { const n = calm ? parts.length : Math.round(Math.min(1, Math.max(0, (vh * .86 - s.top) / (s.height + vh * .3))) * parts.length); parts.forEach((w, i) => w.classList.toggle("on", i < n)); }
    if (!calm && !phone.matches) { const l = dev.getBoundingClientRect(); if (l.top < vh * 1.1 && l.bottom > 0) lid.style.setProperty("--open", Math.min(1, Math.max(0, (vh * 1.02 - l.top) / (vh * .62))).toFixed(3)); }
    const a = any.getBoundingClientRect(); if (!calm && a.top < vh && a.bottom > 0) { const p = (vh - a.top) / (vh + a.height); runs[0].style.transform = `translateX(${-p * 26}vw)`; runs[1].style.transform = `translateX(${(p - .5) * 26}vw)`; }
    if (!phone.matches) { const h = how.getBoundingClientRect(); if (h.top < vh && h.bottom > 0) setStep(Math.min(3, Math.max(0, Math.floor(-h.top / (h.height - vh) * 4)))); }
  };
  const ask = () => { if (!wait) { wait = true; requestAnimationFrame(move); } };
  addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask); move();
}
