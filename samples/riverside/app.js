{
  const { $, $$, calm, press, days, day, form } = Kit, NS = "http://www.w3.org/2000/svg", root = document.body;

  /* The leak: water climbs until the valve is shut, then it drains away */
  const cv = $("#water"), g = cv.getContext("2d"), bath = $("#top"), valve = $("#valve"), hint = $("#hint"), lost = $("#lost"); let W = 0, H = 0, level = .1, turn = 0, wasted = 0, last = performance.now(), stir = 0, vis = true;
  const size = () => { const d = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); }; new ResizeObserver(size).observe(cv); size();
  new IntersectionObserver(e => { vis = e[0].isIntersecting; if (vis) { last = performance.now(); requestAnimationFrame(frame); } }).observe(bath);
  const wave = (y, a, k, s, t, fill) => { g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 12; x += 12) g.lineTo(x, y + Math.sin(x * k + t * s) * a + Math.sin(x * k * 2.3 - t * s * 1.4) * a * .45); g.lineTo(W, H); g.fillStyle = fill; g.fill(); };
  let run = 0;
  function frame(t) {
    if (run === t) return; run = t; const dt = Math.min(.05, (t - last) / 1000); last = t; const open = 1 - turn / 100; level += open > .02 ? open * .014 * dt * (level < .34 ? 1 : 0) : -level * .55 * dt; level = Math.max(0, level); wasted += open * dt * .0031; lost.textContent = wasted.toFixed(2); stir *= .97;
    g.clearRect(0, 0, W, H); const y = H - level * H - (level > .004 ? 6 : -20), s = t / 1000, a = 5 + stir * 9; if (level > .003) { wave(y - 9, a, .008, 1.1, s, "#6aa8ff88"); wave(y, a, .011, -1.5, s, "#1f78ffd9"); }
    if (vis && !calm) requestAnimationFrame(frame);
  }
  if (calm) { level = .2; frame(performance.now()); }
  bath.addEventListener("pointermove", e => { const r = cv.getBoundingClientRect(); if (e.clientY > r.bottom - level * H - 60) stir = Math.min(2, stir + .12); }, { passive: true });
  const SAY = ["Turn it. Drag it round, or tap it.", "Keep going.", "Nearly.", "Dry. Now find yours: under the sink, or by the meter. Then call us."];
  const setTurn = v => { const was = turn; turn = Math.max(0, Math.min(100, v)); valve.style.setProperty("--turn", turn * 5.4); valve.setAttribute("aria-valuenow", Math.round(turn)); valve.setAttribute("aria-valuetext", turn >= 100 ? "Shut" : turn > 0 ? "Closing" : "Open"); const say = SAY[turn >= 100 ? 3 : turn > 60 ? 2 : turn > 4 ? 1 : 0]; if (hint.textContent !== say) hint.textContent = say; root.classList.toggle("off", turn >= 100); if (calm) { level = .2 * (1 - turn / 100); frame(performance.now()); } if (was < 100 && turn >= 100) stir = 2; };
  let grip = null, moved = 0, spin = 0; const ang = e => { const r = valve.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2); };
  valve.addEventListener("pointerdown", e => { grip = ang(e); moved = 0; valve.setPointerCapture(e.pointerId); cancelAnimationFrame(spin); });
  valve.addEventListener("pointermove", e => { if (grip === null) return; let a = ang(e), d = a - grip; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; grip = a; moved += Math.abs(d); setTurn(turn + d * 57.3 / 5.4); });
  valve.addEventListener("pointerup", () => { grip = null; });
  const auto = to => { if (calm) return setTurn(to); const go = () => { setTurn(turn + Math.sign(to - turn) * 2.6); if (Math.abs(to - turn) > 1.4) spin = requestAnimationFrame(go); else setTurn(to); }; go(); };
  valve.addEventListener("click", () => { if (moved < .12) auto(turn >= 50 ? 0 : 100); }); valve.addEventListener("keydown", e => { const k = { ArrowRight: 10, ArrowUp: 10, ArrowLeft: -10, ArrowDown: -10 }[e.key]; if (k) { e.preventDefault(); setTurn(turn + k); } });

  /* Kitchen: tap what's broken */
  const JOBS = [["The tap or the pipe under it", "$129 to $210", "Drips, leaks and that smell. Usually fixed in under an hour, with parts we already have in the van."], ["The disposal", "$165 to $390", "If it hums, it's stuck and cheap. If it's silent, it's dead and we fit a new one the same day."], ["The dishwasher", "$149 to $260", "Won't fill, won't drain, or it's crying on your floor. We check the hose before we blame the machine."], ["The fridge's water line", "$140 to $195", "No ice, no water, or a small lake behind the fridge. It's a thin tube, and it's a quick job."], ["I don't know, the cupboard is wet", "$95 to find out", "We find where it's coming from and show you. If we fix it, the $95 comes off the bill."]];
  const kit = $("#kit"), names = $("#names"), hits = $$(".hit", kit), job = $("#job"); names.innerHTML = JOBS.map((j, i) => `<button type="button" data-i="${i}">${j[0]}</button>`).join("");
  const pick = i => { hits.forEach(h => h.classList.toggle("on", +h.dataset.i === i)); press($$("button", names), names.children[i]); $("#ticket").innerHTML = `<b>${JOBS[i][1]}</b><p>${JOBS[i][2]}</p>`; if (!job.dataset.own) job.value = JOBS[i][0]; };
  [kit, names].forEach(b => b.addEventListener("click", e => { const t = e.target.closest("[data-i]"); if (t) pick(+t.dataset.i); })); job.addEventListener("input", () => { job.dataset.own = 1; }); pick(0);

  /* Basement: the heater rusts as you drag */
  const age = $("#age"), rust = $("#rust"), mix = (a, b, k) => "#" + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join("");
  rust.innerHTML = Array.from({ length: 26 }, (_, i) => `<ellipse cx="${52 + (i * 67) % 196}" cy="${120 + (i * 97) % 330}" rx="${7 + (i * 5) % 17}" ry="${10 + (i * 11) % 26}" fill="${i % 3 ? "#8a4218" : "#b45a22"}"/>`).join(""); const spots = [...rust.children];
  const old = () => { const n = +age.value, k = Math.max(0, (n - 5) / 15); $("#years").textContent = n; $("#tank").setAttribute("fill", mix("#e8edef", "#a08a78", k)); spots.forEach((s, i) => { s.style.opacity = Math.max(0, Math.min(.85, (k * 30 - i) * .2)); }); $("#puddle").setAttribute("rx", n > 12 ? (n - 12) * 22 : 0); $("#flame").style.opacity = n > 17 ? .25 : 1;
    $("#verdict").textContent = n < 4 ? "Basically a baby. Leave it alone and enjoy your showers." : n < 8 ? "Middle of its life. A flush once a year keeps it honest. That's $99 and takes 40 minutes." : n < 11 ? "Getting on. We'd check the anode rod, a $140 part that can buy you a few more years." : n < 14 ? "Living on borrowed time. Most tanks last 8 to 12 years. Plan a new one now, from $1,650 fitted, while you still get to choose the day." : "It's a museum piece, and museum pieces flood basements. Call before it does, not after."; };
  age.addEventListener("input", old); old();

  /* Drain camera: rings of pipe rush past, with something in the way at three places */
  const rings = $("#rings"), find = $("#find"), cable = $("#cable"), N = 11, rs = []; for (let i = 0; i < N; i++) { const c = document.createElementNS(NS, "circle"); c.setAttribute("cx", 300); c.setAttribute("cy", 300); c.setAttribute("fill", "none"); rings.append(c); rs.push(c); }
  const roots = Array.from({ length: 15 }, (_, i) => { const a = i / 15 * 6.283, r = 300, x = Math.cos(a) * r, y = Math.sin(a) * r, k = 60 + (i * 47) % 110, b = a + .5 * (i % 2 ? 1 : -1); return `<path d="M${x} ${y}Q${Math.cos(b) * 210} ${Math.sin(b) * 210} ${Math.cos(a + .2) * k} ${Math.sin(a + .2) * k}" stroke="#d9b98c" stroke-width="${7 + i % 4 * 3}" fill="none" stroke-linecap="round"/>`; }).join("");
  const FINDS = [[13, "Thirteen feet in: cooking fat. It goes down warm and turns into candle wax. We jet it clean for $165.", '<path d="M-250 130q60-70 130-30t120-20 130 40 110 0v170h-490z" fill="#efe2b8"/><path d="M-200 -210q80 60 150 20t170 30l60-100h-360z" fill="#e3d29b"/>'], [29, "Twenty-nine feet: a plastic dinosaur. Somebody small has questions to answer. $120, and you get him back.", '<g transform="translate(-10 60) scale(1.5)"><path d="M-110 60q-30-20-50-60 30 20 56 22 20-46 76-46 40 0 54-34 10-36 48-36 34 0 34 24 0 18-28 18-16 0-18 20-4 60-54 78v34h-24V56h-40v44h-24z" fill="#3fae5a" stroke="#0c2414" stroke-width="7" stroke-linejoin="round"/><circle cx="72" cy="-62" r="6" fill="#0c2414"/></g>'], [46, "Forty-six feet: tree roots. They found a crack and moved in. Cutting them back is $240. If the pipe is broken we show you before we talk about digging.", roots]];
  const push = () => { const v = +cable.value, z = v * .55; $("#feet").textContent = Math.round(v); rs.forEach((c, i) => { const d = ((i - z) % N + N) % N, r = 420 / (1 + d * .62), k = 1 - d / N; c.setAttribute("r", r); c.setAttribute("stroke-width", r * .42); c.setAttribute("stroke", `rgb(${Math.round(30 + k * 132)},${Math.round(20 + k * 92)},${Math.round(14 + k * 62)})`); }); rs.slice().sort((a, b) => b.getAttribute("r") - a.getAttribute("r")).forEach(c => rings.append(c));
    const f = FINDS.map(x => [x, x[0] - v]).sort((a, b) => Math.abs(a[1]) - Math.abs(b[1]))[0], near = Math.abs(f[1]) < 6.5; find.innerHTML = near ? f[0][2] : ""; const s = Math.max(.02, Math.min(2.4, 1 / (1 + f[1] * .45))); find.setAttribute("transform", `translate(300 300) scale(${f[1] < -1.8 ? 2.6 : s})`); find.style.opacity = f[1] < -1.8 ? Math.max(0, 1 + (f[1] + 1.8) * .8) : Math.min(1, 1.4 - f[1] * .18);
    $("#found").textContent = Math.abs(f[1]) < 3 ? f[0][1] : v < 1 ? "Drag the cable. Three things are hiding in this one." : v > 56 ? "And that's the city's pipe. Their problem, finally." : "Clear so far. Keep pushing."; };
  cable.addEventListener("input", push); push();

  /* The street */
  const eta = new Date(Date.now() + 75 * 6e4); eta.setMinutes(Math.ceil(eta.getMinutes() / 5) * 5); $("#eta").textContent = eta.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }).toLowerCase();
  $("#slots").innerHTML = days(3, [0]).map((d, i) => `<label><input type="radio" name="day" value="${day(d, { weekday: "long" })}"${i ? "" : " checked"}><span>${day(d)}</span></label>`).join("");
  form($("#form"), $("#note"), f => `Booked for ${f.get("day")} morning, ${f.get("name").split(" ")[0]}. Except it's a sample, so please don't wait in.`);
}
