// Plumtree Web homepage. Every interactive piece is grouped below; nothing here needs a library.
{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, phone = matchMedia("(max-width: 760px)"), mouse = matchMedia("(hover: hover)").matches;
  const press = (all, one) => all.forEach(b => b.setAttribute("aria-pressed", b === one));
  const seen = (el, fn, o = { threshold: .3 }) => new IntersectionObserver((e, io) => { if (e[0].isIntersecting) { io.disconnect(); fn(); } }, o).observe(el);
  const KINDS = { food: ["Restaurant", "Copper Spoon"], salon: ["Salon", "Juniper & Co"], shop: ["Shop", "Kiln & Kettle"], build: ["Builder", "Northgate Homes"], clinic: ["Clinic", "Willow Dental"], law: ["Law firm", "Hale & Partners"], gym: ["Gym", "Ironside"], home: ["Home repair", "Riverside Repairs"] };

  /* Top bar */
  const menu = $(".menu");
  menu.addEventListener("click", e => { if (e.target.closest("a")) menu.open = false; });
  document.addEventListener("click", e => { if (!menu.contains(e.target)) menu.open = false; });

  /* Iframes are drawn at their real width and scaled down to fit */
  const fit = el => { const f = $("iframe", el), w = +el.dataset.w, s = el.clientWidth / w; if (!s) return; f.style.width = w + "px"; f.style.height = Math.ceil(el.clientHeight / s) + "px"; f.style.transform = `scale(${s})`; };
  const ro = new ResizeObserver(e => e.forEach(x => fit(x.target)));

  /* First screen: type a name, see a homepage */
  const petals = Bloom.petals($("#petals"), { left: phone.matches ? 0 : .4 }), branch = Bloom.tree($("#branch"), { branch: true });
  const name = $("#tryName"), kinds = $("#kinds"), show = $("#show"), url = $("#url"), full = $("#full"), frames = $$(".show iframe");
  let kind = "food", used = false, turn = 0, ready = 0;
  const typed = () => name.value.replace(/\s+/g, " ").trim();
  const site = n => n.toLowerCase().replace(/&/g, "and").replace(/['’.]/g, "").replace(/[^a-z0-9]+/g, "").slice(0, 30) || "yourbusiness";
  if (phone.matches) { const w = $(".show .win .fit"); w.dataset.w = 390; frames.length = 1; }
  $$(".show .fit").forEach(f => ro.observe(f));
  kinds.innerHTML = Object.entries(KINDS).map(([k, v]) => `<button type="button" data-k="${k}" aria-pressed="false">${v[0]}</button>`).join("");
  const tell = m => frames.forEach(f => f.contentWindow && f.contentWindow.postMessage(m, "*"));
  const words = () => {
    const n = typed() || KINDS[kind][1];
    url.textContent = site(n) + (typed() ? ".com" : ".example"); full.href = `preview/index.html?for=${kind}&name=${encodeURIComponent(typed())}`;
    name.placeholder = KINDS[kind][1]; $("[data-biz]").textContent = n; $("[data-kind]").textContent = KINDS[kind][0];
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
  const SAMPLES = [["samples/tallorder/index.html", "Tall Order", "Burger restaurant", "tallorder.example"], ["samples/harlock/index.html", "Harlock", "Construction company", "harlockbuild.example"], ["shop", "Kiln & Kettle", "Shop", "kilnandkettle.example"], ["salon", "Juniper & Co", "Hair salon", "juniperandco.example"], ["clinic", "Willow Dental", "Dental clinic", "willowdental.example"], ["law", "Hale & Partners", "Law firm", "haleandpartners.example"], ["samples/plumbing/index.html", "Riverside", "Plumber", "riversideplumbing.example"]];
  const list = $("#list"), sframe = $("#sframe"), dev = $("#dev"), sfit = $("#sfit"), href = p => p.includes("/") ? p : `preview/index.html?bare=1&for=${p}`;
  list.innerHTML = SAMPLES.map((s, i) => `<button type="button" aria-pressed="false" data-i="${i}"><b>${s[1].replace("&", "&amp;")}</b><span>${s[2]}</span></button>`).join("");
  const open = i => { const s = SAMPLES[i]; press($$("button", list), list.children[i]); sframe.src = href(s[0]); $("#surl").textContent = s[3]; $("#sopen").href = s[0].includes("/") ? s[0] : `preview/index.html?for=${s[0]}`; };
  if (phone.matches) sfit.dataset.w = 390;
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
    const btn = $("button[type=submit]", form); btn.disabled = true; note.textContent = "Sending...";
    try {
      const r = await fetch("https://api.web3forms.com/submit", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ access_key: FORM_KEY, subject: "New website enquiry: " + d.get("biz"), from_name: "Plumtree Web site", replyto: d.get("email"), name: d.get("name"), email: d.get("email"), business: d.get("biz"), town: d.get("town"), what_they_do: d.get("what"), package: d.get("plan") || "not picked", botcheck: "" }) });
      const j = await r.json(); if (!j.success) throw Error(j.message);
      if (window.fbq) fbq("track", "Lead");
      tree.burst(); fields.forEach(f => { f.value = ""; f.classList.remove("ok"); }); note.textContent = "Thanks, it's sent. You'll get a demo or a reply within 24 hours.";
    } catch (err) { note.innerHTML = `That didn't send. Please email ${MAIL} instead, sorry about that.`; } finally { btn.disabled = false; }
  });

  /* Everything that follows the scroll */
  const runs = $$(".run"), any = $("#any"); let wait = false;
  const move = () => {
    wait = false; const vh = innerHeight;
    const s = say.getBoundingClientRect(); if (s.bottom > -vh && s.top < vh * 1.2) { const n = calm ? parts.length : Math.round(Math.min(1, Math.max(0, (vh * .86 - s.top) / (s.height + vh * .3))) * parts.length); parts.forEach((w, i) => w.classList.toggle("on", i < n)); }
    const a = any.getBoundingClientRect(); if (!calm && a.top < vh && a.bottom > 0) { const p = (vh - a.top) / (vh + a.height); runs[0].style.transform = `translateX(${-p * 34}vw)`; runs[1].style.transform = `translateX(${(p - .5) * 30}vw)`; }
    if (!phone.matches) { const h = how.getBoundingClientRect(); if (h.top < vh && h.bottom > 0) setStep(Math.min(3, Math.max(0, Math.floor(-h.top / (h.height - vh) * 4)))); }
  };
  const ask = () => { if (!wait) { wait = true; requestAnimationFrame(move); } };
  addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask); move();
}
