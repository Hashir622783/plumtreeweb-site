{
  const { $, $$, calm, days, day, form, money } = Kit;

  /* The lease: tap a clause, it gets struck out and explained. All five fixed = ready to sign */
  const lease = $("#lease"), traps = $$("mark", lease), count = $("#count"), LEFT = ["", "One more. It's always the last one.", "Two left.", "Three left. Keep going.", "That was one. Four more."];
  const cut = b => {
    if (b.classList.contains("cut")) return; b.classList.add("cut"); b.setAttribute("aria-label", b.textContent + ". Struck out. " + b.dataset.n + " Better: " + b.dataset.fix);
    const m = document.createElement("span"), f = document.createElement("span"); m.className = "margin"; m.append(b.dataset.n + " "); f.textContent = "Make it: " + b.dataset.fix; m.append(f); b.closest("p").append(m);
    const n = traps.filter(t => !t.classList.contains("cut")).length; count.textContent = n ? LEFT[n] : "Five for five. That took you a minute, and it takes us a morning.";
    if (!n) { lease.classList.add("done"); $("#signed").textContent = "You"; }
  };
  traps.forEach(b => { b.addEventListener("click", () => cut(b)); b.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); cut(b); } }); });

  /* One sentence, two choices, a plan */
  const CASES = [
    ["signing a lease", "Ruth reads it and marks it up, usually the same day. You get two pages back, not twenty.", "The lease, even as phone photos, and what the landlord promised out loud.", "$350, fixed", "Ruth Hale"],
    ["buying a house", "We check the title, the survey and the seller's promises, then sit next to you at the closing.", "The offer, the inspection and your lender's phone number.", "$950, fixed", "Ruth Hale"],
    ["starting a business", "Daniel sets up the company and writes the one contract you'll use every week.", "A name you like, a second one in case, and who owns what.", "$700, fixed", "Daniel Okafor"],
    ["splitting from my business partner", "We read what you both signed, if anything. Then one meeting, one number and one agreement.", "Any agreement, last year's accounts, and a list of what you built together.", "$280 an hour, capped", "Daniel Okafor"],
    ["getting divorced", "A long talk first. We work out the children, the house and the money, in that order.", "Nothing the first time. Just come in.", "From $1,400", "Mae Lindqvist"],
    ["writing a will", "One meeting, about an hour. We draft it, you read it, two people watch you sign it.", "A list of what you own and who should get it. A napkin is fine.", "$600, fixed", "Mae Lindqvist"],
    ["being sued", "We read the papers and answer the court before the deadline. Then we plan.", "Every page you were handed, and the date it happened.", "$280 an hour, capped", "Daniel Okafor"]
  ];
  const what = $("#what"), when = $("#when"), plan = $("#plan"), SOON = [" today, before 5:30.", " within one working day.", " this week, when it suits you."];
  CASES.forEach((c, i) => what.add(new Option(c[0], i)));
  const show = () => { const c = CASES[what.value]; ["first", "bring", "cost"].forEach((k, i) => { $(`[data-p=${k}]`).textContent = c[i + 1]; }); $("[data-p=who]").textContent = c[4] + "," + SOON[when.value]; plan.classList.remove("flip"); void plan.offsetWidth; plan.classList.add("flip"); const s = $("[name=story]"); s.placeholder = `I'm ${c[0]} and...`; };
  // the select is only as wide as the words in it
  const fit = s => { const g = document.createElement("canvas").getContext("2d"), cs = getComputedStyle(s); g.font = `800 ${cs.fontSize} Schibsted`; const em = parseFloat(cs.fontSize); s.style.width = Math.ceil(g.measureText(s.selectedOptions[0].text).width - s.selectedOptions[0].text.length * em * .034 + em * .62) + "px"; };
  const fitAll = () => [what, when].forEach(fit); [what, when].forEach(s => s.addEventListener("change", () => { show(); fit(s); })); show(); document.fonts.ready.then(fitAll); addEventListener("resize", fitAll);

  /* Court clock: 30 days from the day the papers arrived */
  const served = $("#served"), ticks = $("#ticks"), iso = d => new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10), noon = d => { d.setHours(12, 0, 0, 0); return d; };
  ticks.innerHTML = Array.from({ length: 30 }, (_, i) => `<i style="--i:${i}">${i + 1}</i>`).join("");
  const start = noon(new Date()); start.setDate(start.getDate() - 12); served.value = iso(start); served.max = iso(new Date());
  const tick = () => {
    if (!served.value) return; const from = noon(new Date(served.value + "T12:00")), due = new Date(from); due.setDate(due.getDate() + 30); if (due.getDay() === 6) due.setDate(due.getDate() + 2); if (due.getDay() === 0) due.setDate(due.getDate() + 1);
    const gone = Math.round((noon(new Date()) - from) / 864e5), left = Math.round((due - noon(new Date())) / 864e5), on = day(due, { weekday: "long", month: "long", day: "numeric" });
    $("#left").textContent = Math.max(0, left); $("#due").textContent = left < 0 ? "That date has passed. Call us now, some doors are still open." : left === 0 ? "Today is the last day. Stop reading and call us." : `days left. Your answer is due ${on}.`;
    [...ticks.children].forEach((t, i) => { t.className = i < gone ? "gone" : i === 29 ? "end" : ""; });
  };
  served.addEventListener("input", tick); tick();

  /* The bill adds itself up */
  const FEES = [["Reading a lease", 350, 1], ["Reading any other contract", 450], ["Writing one for you", 700], ["Setting up a company", 700], ["Buying or selling a house", 950], ["A will", 600], ["Divorce, when you both agree", 1400]], items = $("#items"), sum = $("#sum"); let shown = 0, run = 0;
  items.innerHTML = FEES.map((f, i) => `<li><label><input type="checkbox" value="${f[1]}"${f[2] ? " checked" : ""}><span>${f[0]}</span><b>${money(f[1])}</b></label></li>`).join("");
  const add = () => { const goal = $$("input:checked", items).reduce((a, b) => a + +b.value, 0); cancelAnimationFrame(run); if (calm) { sum.textContent = money(goal); return; } const from = shown, t0 = performance.now(), step = t => { const k = Math.min(1, (t - t0) / 450); shown = from + (goal - from) * (1 - (1 - k) ** 3); sum.textContent = money(shown); if (k < 1) run = requestAnimationFrame(step); }; run = requestAnimationFrame(step); };
  items.addEventListener("change", add); add();

  const slots = days(3).flatMap((d, i) => [["10:30 am", "2:00 pm"], ["9:15 am", "4:30 pm"], ["11:00 am"]][i].map(t => `${day(d)}, ${t}`));
  $("#slots").innerHTML = slots.map((s, i) => `<label><input type="radio" name="slot" value="${s}"${i ? "" : " checked"}><span>${s}</span></label>`).join("");
  form($("#form"), $("#note"), d => `This is a sample, so nothing was sent. A real one would call ${d.get("name").split(" ")[0]} on ${d.get("slot")}.`);

  const band = $(".worse"); if (!calm) addEventListener("scroll", () => { const r = band.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) band.style.setProperty("--p", ((r.top + r.height / 2) / innerHeight - .5).toFixed(3)); }, { passive: true });
}
