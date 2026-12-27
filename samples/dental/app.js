{
  const { $, $$, calm, press, days, day, form, money } = Kit, main = $("#main"), NS = "http://www.w3.org/2000/svg";

  /* Toothpaste: a smooth line through every [data-paste] point, drawn as far as you have scrolled */
  const svg = $("#paste"), paths = $$("path", svg), dots = $$("[data-paste]"), W = [1.14, 1, .72, .4, .17, .05]; let len = 0, pts = [], drawn = 0, raf = 0;
  const lay = () => {
    const m = main.getBoundingClientRect(), w = innerWidth < 861 ? 26 : Math.min(58, innerWidth * .034); svg.setAttribute("viewBox", `0 0 ${m.width} ${m.height}`);
    pts = dots.map(d => { const r = d.getBoundingClientRect(); return [r.left - m.left, r.top - m.top]; });
    let s = `M${pts[0]}`; for (let i = 0; i < pts.length - 1; i++) { const p = pts[i], q = pts[i + 1], dy = (q[1] - p[1]) * .52; s += `C${p[0]} ${p[1] + dy} ${q[0]} ${q[1] - dy} ${q[0]} ${q[1]}`; }
    paths.forEach((p, i) => { p.setAttribute("d", s); p.setAttribute("stroke-width", w * W[i]); if (!i) p.setAttribute("transform", `translate(0 ${w * .16})`); if (i === 5) p.setAttribute("transform", `translate(${-w * .37} 0)`); }); len = paths[0].getTotalLength(); paths.forEach(p => p.setAttribute("stroke-dasharray", len)); squeeze();
  };
  const squeeze = () => { raf = 0; const m = main.getBoundingClientRect(), y = Math.max(0, innerHeight * .72 - m.top); let a = 0, b = len; if (calm) a = len; else if (len) { for (let i = 0; i < 18; i++) { const c = (a + b) / 2; paths[0].getPointAtLength(c).y < y ? a = c : b = c; } } drawn = Math.max(a, 60); paths.forEach(p => p.setAttribute("stroke-dashoffset", len - drawn)); const k = Math.min(1, drawn / (innerHeight * 1.3)); $("#squeeze").setAttribute("transform", `translate(180 0) scale(${1 - k * .16} 1) translate(-180 0)`); };
  addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(squeeze); }, { passive: true }); new ResizeObserver(lay).observe(main); document.fonts.ready.then(lay);

  /* Nerves */
  const MOODS = [
    ["Honestly? I quite like it.", ["A normal 45 minutes", "We'll try to keep up", "Tell us your secret"], "M92 92q20-10 40 0M168 92q20-10 40 0", "M106 152q44 52 88 0"],
    ["Fine, as long as nobody's chatty.", ["We say what we're doing, then do it", "Music, or silence, you pick", "45 minutes"], "M92 92q20-6 40 0M168 92q20-6 40 0", "M112 158q38 30 76 0"],
    ["Sweaty hands. I'll be fine. Probably.", ["Raise a hand and we stop, no questions", "A 60 minute slot, so nobody rushes", "Numbing gel before the numbing"], "M92 96q18-12 40-8M168 88q22-4 40 8", "M116 168q34 6 68 0"],
    ["I've cancelled three times already.", ["First visit is only a chat, no tools in the room", "The same dentist every single time", "Last slot of the day, so the place is quiet"], "M90 100q18-18 42-14M168 86q24-4 42 14", "M116 176q34-24 68 0"],
    ["I would rather be anywhere else.", ["Text us from the car, we come out to say hello", "Bring a friend, they get a chair too", "You can leave at any point and still be welcome"], "M88 104q16-24 44-20M168 84q28-4 44 20", "M118 182q8-16 16 0t16 0 16 0 16 0"]
  ], fear = $("#fear"), nerves = $("#nerves");
  const feel = () => { const m = MOODS[fear.value], n = +fear.value; $("#mood").textContent = m[0]; fear.setAttribute("aria-valuetext", m[0]); $("#care").innerHTML = m[1].map((x, i) => `<li style="--i:${i}">${x}</li>`).join(""); $("#brows").setAttribute("d", m[2]); $("#smile").setAttribute("d", m[3]); $("#sweat").style.opacity = n > 1 ? 1 : 0; nerves.classList.toggle("shake", n === 4 && !calm); $("#eyes").setAttribute("transform", `translate(${150 - 150 * (1 + n * .05)} ${122 - 122 * (1 + n * .05)}) scale(${1 + n * .05})`); $("#know").value = n > 1 ? "I'm nervous: " + m[0] : ""; };
  fear.addEventListener("input", feel); feel();

  /* 32 teeth on two arches, numbered the way dentists do it */
  const arch = $("#arch"), NAMES = ["wisdom tooth", "back molar", "first molar", "back premolar", "front premolar", "canine", "side front tooth", "front tooth"], SIZE = [46, 50, 52, 38, 36, 34, 32, 40]; let tooth = 9, wrong = 0;
  const el = (n, a) => { const e = document.createElementNS(NS, n); Object.entries(a).forEach(([k, v]) => e.setAttribute(k, v)); return e; };
  arch.append(el("path", { class: "gum", d: "M20 296C10 120 120 0 260 0s250 120 240 296h-104C404 170 350 104 260 104S116 170 124 296z" }), el("path", { class: "gum", d: "M20 324C10 500 120 620 260 620s250-120 240-296h-104C404 450 350 516 260 516S116 450 124 324z" }));
  for (let n = 1; n <= 32; n++) {
    const up = n <= 16, i = up ? n - 1 : 32 - n, k = i < 8 ? i : 15 - i, cum = SIZE.slice(0, k).reduce((a, b) => a + b, 0) + SIZE[k] / 2, tot = SIZE.reduce((a, b) => a + b, 0), f = cum / tot * .5, u = i < 8 ? f : 1 - f, a = Math.PI * (1 - u), x = 260 - Math.cos(Math.PI - a) * -188, yy = 286 - Math.sin(a) * 232, w = SIZE[k], h = k < 3 ? 56 : k < 5 ? 50 : 54;
    const g = el("g", { class: "t", role: "radio", tabindex: n === tooth ? 0 : -1, "aria-checked": n === tooth, "aria-label": `Tooth ${n}, ${up ? "upper" : "lower"} ${i < 8 ? "right" : "left"} ${NAMES[k]}`, transform: `translate(${x} ${up ? yy : 620 - yy}) rotate(${(up ? 1 : -1) * (90 - a * 180 / Math.PI)})`, "data-n": n }), r = k < 3 ? 14 : 16;
    g.append(el("path", { d: `M${-w / 2 + r} ${-h / 2}q${w / 2 - r} ${k < 3 ? 7 : -5} ${w - 2 * r} 0q${r} 0 ${r - 1} ${r}v${h - 2 * r}q0 ${r} ${-r} ${r}q${-(w / 2 - r)} ${k < 3 ? -7 : 5} ${-(w - 2 * r)} 0q${-r} 0 ${-r} ${-r}v${-(h - 2 * r)}q0 ${-r} ${r + 1} ${-r}z` })); arch.append(g);
  }
  arch.setAttribute("role", "radiogroup"); const teeth = $$(".t", arch);
  const WRONG = [["Cold hurts", "$160 to $240", "Usually a small cavity or a worn edge. One visit, about 40 minutes, and you're numb before anything starts.", 0], ["It throbs", "$95 today", "That's the price to be seen today and out of pain. If it needs a root canal, we show you the X-ray and the full price first.", 0], ["Chipped", "$180 to $320", "We build it back in the same visit. Bring the piece if you found it. If you swallowed it, that's fine too.", 1], ["It's gone", "From $890", "A bridge or an implant. We'll tell you honestly if you can live without it, because sometimes you can.", 2], ["I just hate it", "Free to ask", "Sit down, point at it, and we'll tell you what's possible and what's a waste of money.", 1]];
  const wrongs = $("#wrongs"); wrongs.innerHTML = WRONG.map((w, i) => `<button type="button" data-i="${i}">${w[0]}</button>`).join("");
  const pick = () => { teeth.forEach(t => { const on = +t.dataset.n === tooth; t.setAttribute("aria-checked", on); t.setAttribute("tabindex", on ? 0 : -1); }); const t = teeth[tooth - 1], l = t.getAttribute("aria-label").split(", ")[1]; $("#which").textContent = `Number ${tooth}: your ${l}.`; press($$("button", wrongs), wrongs.children[wrong]); const w = WRONG[wrong], wise = l.includes("wisdom") && wrong > 1; $("#answer").innerHTML = wise ? "<b>Maybe nothing</b><p>That one's a wisdom tooth. Most people never miss it. We'd look at an X-ray before selling you anything.</p>" : `<b>${w[1]}</b><p>${w[2]}</p>`; };
  arch.addEventListener("click", e => { const t = e.target.closest(".t"); if (t) { tooth = +t.dataset.n; pick(); } });
  arch.addEventListener("keydown", e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); tooth = (tooth - 1 + d + 32) % 32 + 1; pick(); teeth[tooth - 1].focus(); } });
  wrongs.addEventListener("click", e => { const b = e.target.closest("button"); if (b) { wrong = +b.dataset.i; pick(); } }); pick();

  /* Prices, with and without insurance */
  const LIST = [["First visit, X-rays included", "45 minutes", 120, 0], ["Check-up and clean", "Twice a year is plenty", 95, 0], ["Filling", "Tooth coloured, one visit", 180, 45], ["Crown", "Two visits, a week apart", 940, 420], ["Root canal", "Less dramatic than its reputation", 780, 210], ["Tooth out", "Including the check a week later", 160, 40], ["Whitening", "Trays you use at home", 220, 220], ["Emergency visit", "Same day, any weekday", 95, 30]];
  const list = $("#list"), sw = $$(".switch button"), prices = ins => { list.innerHTML = LIST.map(l => `<li><span>${l[0]}</span><b>${ins && l[3] !== l[2] ? `<s>${money(l[2])}</s>` : ""}${ins && !l[3] ? "$0" : money(ins ? l[3] : l[2])}</b><small>${l[1]}</small></li>`).join(""); $("#under").textContent = ins ? "What most plans leave you to pay. We check yours before you come in and tell you the exact number." : "No insurance? For $29 a month you get both check-ups, both cleans and 20 percent off everything else."; };
  sw.forEach(b => b.addEventListener("click", () => { press(sw, b); prices(b.dataset.in === "1"); })); prices(false);

  /* The two-minute brush */
  const go = $("#tgo"), num = $("#tnum"), tsay = $("#tsay"), foam = $("#foam"); let clock = 0, left = 120; const SAY = [[120, "Top right. Small circles, not sawing."], [90, "Top left. You usually stop about here, don't you?"], [60, "Bottom left. Halfway. Feels like a year."], [30, "Bottom right. Don't you dare quit now."]];
  foam.innerHTML = Array.from({ length: 34 }, (_, i) => `<i style="--x:${(i * 37) % 104 - 4}%;--s:${6 + (i * 13) % 9}rem;--k:${.6 + (i * 7 % 5) / 8}"></i>`).join(""); const bubbles = [...foam.children];
  const stop = done => { clearInterval(clock); clock = 0; go.textContent = done ? "Again" : "Start brushing"; if (done) tsay.textContent = "Two real minutes. Your teeth are confused and grateful."; };
  go.addEventListener("click", () => { if (clock) { stop(); tsay.textContent = `You lasted ${120 - left} seconds. The average is about 45, so no judgement.`; left = 120; bubbles.forEach(b => b.style.removeProperty("--up")); num.textContent = "2:00"; return; } left = 120; go.textContent = "I give up"; const t0 = Date.now(); const beat = () => { left = Math.max(0, 120 - Math.round((Date.now() - t0) / 1000)); num.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`; tsay.textContent = SAY.filter(s => left <= s[0]).pop()[1]; const h = $("#timer").offsetHeight; bubbles.forEach((b, i) => b.style.setProperty("--up", (120 - left) / 120 * h * (.45 + (i * 7 % 5) / 8) + 30)); if (!left) stop(true); }; beat(); clock = setInterval(beat, 1000); });

  /* Booking */
  const open = days(5), TIMES = ["8:20", "9:40", "11:20", "1:30", "2:50", "4:40"], dr = $("#days"), sl = $("#slots"); let d = 0, time = "";
  dr.innerHTML = open.map((x, i) => `<button type="button" data-i="${i}">${day(x)}</button>`).join("");
  const fill = () => { press($$("button", dr), dr.children[d]); sl.innerHTML = TIMES.map((t, i) => `<button type="button" aria-pressed="false"${(i * 5 + d * 3) % 4 === 0 ? " disabled" : ""}>${t}</button>`).join(""); time = ""; $("#bookgo").textContent = "Book it"; };
  dr.addEventListener("click", e => { const b = e.target.closest("button"); if (b) { d = +b.dataset.i; fill(); } });
  sl.addEventListener("click", e => { const b = e.target.closest("button"); if (b && !b.disabled) { press($$("button", sl), b); time = b.textContent; $("#bookgo").textContent = `Book ${day(open[d], { weekday: "long" })} at ${time}`; } }); fill();
  form($("#form"), $("#note"), f => time ? `See you ${day(open[d], { weekday: "long" })} at ${time}, ${f.get("name").split(" ")[0]}. (Sample only, nothing was booked.)` : "Almost. Pick a time above first.");
}
