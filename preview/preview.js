// Instant previews. preview/?for=salon&name=Juniper opens one full screen.
// The homepage embeds this page (?embed=1) and calls showSite(kind, name) and nameSite(name).
{
  const offer = (title, items, visit) => ({ title, items, visit });
  const KINDS = {
    food: { label: "Restaurant", name: "Copper Spoon", nav: ["Menu", "Private dinners", "Find us"], cta: "Book a table",
      top: s => `<div class="pic"></div>${s.nav}<div class="say"><h1>Supper, from five until late.</h1><p>A short menu that changes with the market. Walk in, or hold a table now.</p><a class="b" href="#visit">Book a table</a></div>
        <div class="tonight"><b>Tonight</b><span>Duck breast, plum and rosemary <b>$28</b></span><span>Clams, garlic, linguine <b>$22</b></span><span>Warm olive oil cake <b>$9</b></span></div>`,
      offer: offer("The menu this week", [["Charred leeks, egg, mustard", "To start", "$11"], ["Duck breast, plum and rosemary", "Served pink, with greens", "$28"], ["Clams, garlic, linguine", "Enough for two if you're polite", "$22"], ["Warm olive oil cake", "With whipped cream", "$9"]], ["Come and eat", "room", "Tuesday to Sunday", "5 pm until late"]) },
    salon: { label: "Salon", name: "Juniper & Co", nav: ["Services", "Our stylists", "Gift cards"], cta: "Book",
      top: s => `${s.nav}<div class="split"><div><div class="say"><h1>Hair you don't have to fight every morning.</h1><p>Cuts and colour planned around how much time you really spend on it.</p></div>${s.slots("Chairs free this week", ["Tue 10:15", "Wed 1:30", "Thu 5:45", "Sat 9:00"])}</div><div class="ph"></div></div>`,
      offer: offer("Services and prices", [["Cut and finish", "45 minutes, with a proper chat first", "$65"], ["Colour", "Roots, full colour or a big change", "from $110"], ["Blow dry", "In and out in half an hour", "$40"], ["First visit", "Bring photos. Bring opinions.", "free consult"]], ["Take a seat", "salon", "Tuesday to Saturday", "9 am to 7 pm"]) },
    shop: { label: "Shop", name: "Kiln & Kettle", nav: ["New in", "Bowls", "Gifts"], cta: "Bag (0)",
      top: s => `${s.nav}<div class="say"><h1>Bowls worth washing by hand.</h1><p>Small batches, posted within two days. Free returns if it isn't love.</p></div>
        <div class="goods">${[["pot1", "The stack", "$84"], ["pot2", "Drip bowl", "$46"], ["pot3", "Everyday bowl", "$28"], ["pot4", "Ribbed set", "$62"]].map(g => `<article><div class="im" style="background-image:url(img/${g[0]}.webp)"></div><div class="ln"><span><b>${g[1]}</b><small>${g[2]}</small></span><button type="button" data-add aria-label="Add ${g[1]} to the bag">+</button></div></article>`).join("")}</div>`,
      offer: offer("How it works", [["Order before noon", "We pack it the same day", "free over $60"], ["Two-day delivery", "Tracked, in a box that survives stairs", "$6"], ["Change your mind", "Send it back within 30 days", "free"]], ["Say hello", "pot1", "Online", "Always open"]) },
    build: { label: "Builder", name: "Northgate Homes", nav: ["Projects", "How we price", "Areas"], cta: "Get an estimate",
      top: s => `${s.nav}<div class="shot"><div class="say"><h1>The kitchen you keep drawing on napkins.</h1><div class="pick" role="group" aria-label="Pick a project">${["Kitchen", "Extension", "Bathroom", "Whole house"].map((x, i) => `<button type="button" aria-pressed="${!i}" data-t="${["About 5 weeks, start to finish.", "About 12 weeks, plans included.", "About 3 weeks, one crew.", "We'll walk the house with you first."][i]}">${x}</button>`).join("")}</div><output>About 5 weeks, start to finish.</output></div></div>`,
      offer: offer("What we take on", [["Kitchens", "Drawn, built and fitted by one crew", "5 weeks"], ["Extensions", "Plans, permits and the messy part", "12 weeks"], ["Bathrooms", "You keep one working toilet, always", "3 weeks"]], ["Walk us through it", "builder", "Monday to Friday", "7 am to 5 pm"]) },
    clinic: { label: "Clinic", name: "Willow Dental", nav: ["Treatments", "Prices", "New patients"], cta: "Book a visit",
      top: s => `${s.nav}<div class="split"><div class="say"><h1>A dentist who explains things first.</h1><p>You see what we see on the screen, you hear the price, and then you decide.</p><a class="b" href="#visit">Book a visit</a></div><div class="ph"><div class="next"><b>Next free visits</b><div>${["Mon 8:40", "Mon 2:00", "Tue 11:20"].map((t, i) => `<button type="button" aria-pressed="${i === 1}">${t}</button>`).join("")}</div></div></div></div>`,
      offer: offer("What it costs", [["Check-up and clean", "X-rays included on a first visit", "$120"], ["Filling", "We show you why before we start", "from $160"], ["Nervous patients", "Longer slots, no rushing", "no extra"]], ["Come and see us", "clinic", "Monday to Friday", "8 am to 6 pm"]) },
    law: { label: "Law firm", name: "Hale & Partners", nav: ["What we do", "People", "Fees"], cta: "Call us",
      top: s => `${s.nav}<div class="split"><div class="ph"></div><div class="say"><h1>Someone on your side by tomorrow morning.</h1><p>Tell us what happened in plain words. A lawyer reads it, not a call centre, and calls you back within one working day.</p><a class="b" href="#visit">Tell us what happened</a><div class="areas"><span>Family</span><span>Property</span><span>Work</span><span>Wills</span></div></div></div>`,
      offer: offer("What we help with", [["Family", "Divorce, children, moving out", "fixed fee"], ["Property", "Buying, selling, arguing with landlords", "fixed fee"], ["Work", "Contracts, dismissal, unpaid wages", "hourly"], ["Wills", "One meeting, done properly", "fixed fee"]], ["Talk to a person", "law", "Monday to Friday", "9 am to 5:30 pm"]) },
    gym: { label: "Gym", name: "Ironside", nav: ["Classes", "Coaches", "Prices"], cta: "Free first week",
      top: s => `${s.nav}<div class="say"><h1>Show up. We'll do the rest.</h1><div class="row"><a class="b" href="#visit">Try a week free</a><p>Coached classes for people who haven't been in years, and people who never left.</p></div></div>
        <div class="cls"><span><b>6:00 am</b>Strength</span><span><b>12:15 pm</b>Lunch 45</span><span><b>5:30 pm</b>Beginners</span><span><b>7:00 pm</b>Engine</span></div>`,
      offer: offer("Prices, no small print", [["Pay as you go", "One class, no signup", "$18"], ["Three a week", "Any class, any coach", "$95 / month"], ["Unlimited", "Live here if you like", "$130 / month"]], ["Start on Monday", "gym", "Every day", "6 am to 9 pm"]) },
    home: { label: "Home repair", name: "Riverside Repairs", nav: ["What we fix", "Prices", "Areas"], cta: "Call now",
      top: s => `${s.nav}<div class="split"><div class="say"><h1>Leaking right now? Call right now.</h1><p>You get the price before we open the toolbox. Evenings and weekends included.</p><a class="b" href="#visit">(555) 010-0177</a></div><div class="ph"></div></div>`,
      offer: offer("What we fix", [["Leaks and burst pipes", "Shut off, fixed, dried out", "from $129"], ["Blocked drains", "Cleared the same day", "from $99"], ["Water heaters", "Repaired, or replaced in a day", "from $189"]], ["Call, any hour", "../../samples/plumbing/img/sink", "Every day", "Day and night"]) }
  };
  const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const tidy = s => (s || "").replace(/\s+/g, " ").trim().slice(0, 32);
  const N = '<span data-n></span>';
  const siteHTML = k => {
    const d = KINDS[k], [vt, img, days, hours] = d.offer.visit;
    const s = { nav: `<div class="nav"><span class="nm">${N}</span>${d.nav.map(x => `<a href="#offer">${x}</a>`).join("")}<a class="b" href="#visit" data-cta>${d.cta}</a></div>`,
      slots: (t, a) => `<div class="slots"><b>${t}</b><div>${a.map((x, i) => `<button type="button" aria-pressed="${i === 2}">${x}</button>`).join("")}</div></div>` };
    return `<div class="top">${d.top(s)}</div>
      <section class="offer" id="offer"><h2>${d.offer.title}</h2><ul>${d.offer.items.map(i => `<li><b>${i[0]}</b><i>${i[2]}</i><span>${i[1]}</span></li>`).join("")}</ul></section>
      <section class="visit" id="visit"><img src="img/${img}.webp" alt="" loading="lazy"><div><h2>${vt}</h2><dl><dt>Open</dt><dd>${days}, ${hours}</dd><dt>Where</dt><dd>Your address goes here</dd><dt>Reviews</dt><dd>Your real ones go here</dd></dl><a class="b" href="#offer">${d.cta.replace(" (0)", "")}</a></div></section>
      <footer class="foot"><span>${N}</span><span>A concept page. The prices, times and dishes are made up.</span></footer>`;
  };
  const OLD = `<div class="oh"><b>${N}</b><small>~*~ Welcome to our Website!!! ~*~</small></div><div class="on"><a>Home</a>|<a>About Us</a>|<a>Services</a>|<a>Links</a>|<a>Contact Us</a></div>
    <div class="ob"><div class="oi">[ image not found ]</div><div><h1>Serving You Since 1998</h1><p>We are a family owned business. Quality and service is our number one goal. Please see our Contact Us page for our phone number.</p><p class="uc">Site under construction!</p><p>You are visitor # <span class="ctr">004127</span></p></div></div><div class="of">Best viewed in Internet Explorer 6 at 800x600 &nbsp; (c) 2009</div>`;

  const stage = document.getElementById("stage"), q = new URLSearchParams(location.search), calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let now = null, kind = "", given = "";
  const put = (el, k) => el.querySelectorAll("[data-n]").forEach(x => { x.textContent = given || (k === "old" ? "Your Business Inc." : KINDS[k].name); });
  const make = k => { const el = document.createElement("div"); el.className = "site k-" + k; el.dataset.k = k; el.innerHTML = k === "old" ? OLD : siteHTML(k); put(el, k); return el; };

  window.nameSite = n => { given = tidy(n); if (now) put(now, kind); if (window.barUp) barUp(); };
  // wipe = true sweeps the new site in from the top behind a gold line; returns when it lands
  window.showSite = (k, n, wipe) => {
    if (n !== undefined) given = tidy(n);
    if (!KINDS[k] && k !== "old") k = "food";
    const el = make(k), was = now; now = el; kind = k;
    if (window.barUp) barUp();
    if (!was || !wipe || calm) { stage.replaceChildren(el); return Promise.resolve(); }
    el.classList.add("over"); stage.append(el);
    const line = document.createElement("div"); line.className = "sweep"; stage.append(line);
    const o = { duration: 1250, easing: "cubic-bezier(.65,.02,.2,1)", fill: "both" }, h = innerHeight;
    line.animate([{ transform: "translateY(-10px)" }, { transform: `translateY(${h + 60}px)` }], o);
    return el.animate([{ clipPath: "inset(0 0 100% 0)" }, { clipPath: `inset(0 0 calc(100% - ${h + 60}px) 0)` }], o).finished.catch(() => {}).then(() => { line.remove(); if (now === el) { stage.replaceChildren(el); el.classList.remove("over"); el.getAnimations().forEach(a => a.cancel()); } else el.remove(); });
  };
  window.siteKinds = Object.fromEntries(Object.entries(KINDS).map(([k, d]) => [k, { label: d.label, name: d.name }]));

  // The small things inside each site really work
  stage.addEventListener("click", e => {
    const a = e.target.closest("a"), b = e.target.closest("button");
    if (a) { e.preventDefault(); const h = a.getAttribute("href"); if (h && !document.documentElement.classList.contains("embed")) { const t = stage.querySelector(h); if (t) t.scrollIntoView(); } }
    if (!b) return;
    if (b.hasAttribute("data-add")) { const c = now.querySelector("[data-cta]"); c.textContent = `Bag (${(+c.textContent.match(/\d+/) || 0) + 1})`; return; }
    b.parentNode.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b));
    const out = now.querySelector("output"); if (out && b.dataset.t) out.textContent = b.dataset.t;
  });

  if (q.get("embed")) { document.documentElement.classList.add("embed"); showSite(q.get("for") || "old", q.get("name") || "");
    addEventListener("message", e => { if (e.source !== parent || !e.data) return; const d = e.data; if (d.show) showSite(d.show, d.name, d.wipe); else if (typeof d.name === "string") nameSite(d.name); });
    parent.postMessage("site-ready", "*"); }
  else if (q.get("bare")) { document.documentElement.classList.add("bare"); showSite(q.get("for") || "food", q.get("name") || ""); }
  else {
    const sel = document.getElementById("barKind"), go = document.getElementById("barGo");
    sel.innerHTML = Object.entries(KINDS).map(([k, d]) => `<option value="${k}">${esc(d.label)}</option>`).join("");
    window.barUp = () => { const nm = given || KINDS[kind].name; document.getElementById("barName").textContent = nm; sel.value = kind; go.href = `../index.html?for=${kind}&name=${encodeURIComponent(given)}#contact`; document.title = `${nm}: website preview | Plumtree Web`; };
    sel.addEventListener("change", () => { showSite(sel.value); scrollTo(0, 0); history.replaceState(null, "", `?for=${kind}&name=${encodeURIComponent(given)}`); });
    showSite(q.get("for") || "food", q.get("name") || "");
  }
}
