// Small helpers every sample website shares: the visitor's own business name, real upcoming dates and demo forms.
window.Kit = (() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const given = (new URLSearchParams(location.search).get("name") || "").replace(/\s+/g, " ").trim().slice(0, 32);
  if (given) {
    const own = $("[data-name]"), old = own ? own.textContent : "";
    $$("[data-name]").forEach(e => { e.textContent = given; });
    document.title = document.title.replace(old, given);
    const bar = $("#demo"); if (bar) { bar.textContent = ""; bar.append("A sample for " + given + ". ", Object.assign(document.createElement("a"), { href: "../../index.html#contact", textContent: "Get yours designed by hand, free" })); }
  }
  const press = (all, on) => all.forEach(b => b.setAttribute("aria-pressed", b === on));
  // the next n days this business is open; closed = weekday numbers, Sunday is 0
  const days = (n, closed = [0, 6]) => { const out = [], d = new Date(); d.setHours(12, 0, 0, 0); while (out.length < n) { d.setDate(d.getDate() + 1); if (!closed.includes(d.getDay())) out.push(new Date(d)); } return out; };
  const day = (d, o = { weekday: "short", month: "short", day: "numeric" }) => d.toLocaleDateString("en-US", o);
  const seen = (e, fn, o = { threshold: .3 }) => e && new IntersectionObserver((x, io) => { if (x[0].isIntersecting) { io.disconnect(); fn(); } }, o).observe(e);
  const form = (f, note, say) => f.addEventListener("submit", e => { e.preventDefault(); note.textContent = say(new FormData(f)); note.scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" }); });
  const money = n => "$" + Math.round(n).toLocaleString("en-US");
  return { $, $$, calm, given, press, days, day, seen, form, money };
})();
