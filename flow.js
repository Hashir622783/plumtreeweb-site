// Movement shared by every page: a gliding mouse wheel, and blocks that rise in softly as you reach them.
// Options on the script tag: data-rise="css selectors" (blocks to animate), data-drift="photo frames", data-glide="speed".
(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var opt = document.currentScript.dataset, root = document.documentElement;

  /* 1. Mouse wheel: each notch becomes one long glide. Trackpads and phones already glide, so they are left alone. */
  if (matchMedia("(pointer: fine)").matches) {
    var speed = +opt.glide || 13, goal = 0, pos = 0, vel = 0, end = 0, last = 0, moving = false, padUntil = 0;
    var room = function () { return root.scrollHeight - innerHeight; };
    var stop = function () { moving = false; };
    var step = function (now) {
      if (!moving) return;
      var dt = Math.min(50, now - last) / 1000; last = now;
      // a spring without any bounce: it speeds up softly and slows down softly, so notches melt into one movement
      for (var h = dt / 4, i = 0; i < 4; i++) { vel += ((goal - pos) * speed * speed - 2 * speed * vel) * h; pos += vel * h; }
      if (Math.abs(goal - pos) < .4 && Math.abs(vel) < 12) { pos = goal; vel = 0; moving = false; }
      scrollTo({ top: pos, behavior: "instant" });
      if (moving) requestAnimationFrame(step);
    };
    var inner = function (el, dy) {
      for (; el && el !== document.body && el !== root; el = el.parentElement) {
        if (el.scrollHeight > el.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(el).overflowY) &&
          (dy < 0 ? el.scrollTop > 0 : el.scrollTop + el.clientHeight < el.scrollHeight - 1)) return true;
      }
    };
    addEventListener("wheel", function (e) {
      if (e.defaultPrevented || e.ctrlKey || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      var now = performance.now(), dy = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? innerHeight : 1);
      if (now < padUntil || Math.abs(dy) < 50 || (e.wheelDeltaY && e.wheelDeltaY % 120)) { padUntil = now + 250; stop(); return; }
      if (inner(e.target, dy)) return;
      var from = moving ? goal : scrollY;
      if (dy < 0 ? from <= 0 : from >= room() - 1) { if (!moving) return; }
      e.preventDefault();
      if (!moving) { pos = goal = scrollY; vel = 0; last = now; moving = true; requestAnimationFrame(step); }
      goal = Math.max(0, Math.min(end = room(), goal + dy));
    }, { passive: false });
    ["pointerdown", "keydown", "touchstart"].forEach(function (n) { addEventListener(n, stop, { passive: true }); });
  }

  /* 2. Blocks rise in, one after the other. Only what is still below the screen is hidden, so nothing blinks on load. */
  if (opt.rise && "IntersectionObserver" in window) {
    var list = [];
    document.querySelectorAll(opt.rise).forEach(function (el) {
      if (el.closest(".fl-wait, .rv") || el.parentElement.closest(".swipe") || el.getBoundingClientRect().top < innerHeight * .92) return;
      el.classList.add("fl-wait"); list.push(el);
    });
    var show = new IntersectionObserver(function (seen) {
      var n = 0;
      seen.forEach(function (x) {
        if (!x.isIntersecting) return;
        var el = x.target; show.unobserve(el); el.classList.remove("fl-wait");
        if (x.boundingClientRect.bottom > 0) el.animate([{ opacity: 0, translate: "0 38px" }, { opacity: 1, translate: "0 0" }],
          { duration: 1100, delay: Math.min(n++, 5) * 90, easing: "cubic-bezier(.16,1,.3,1)", fill: "backwards" });
      });
    }, { rootMargin: "99999px 99999px -7% 99999px" });
    // the huge margins count everything already scrolled past, so a fast jump never leaves a gap
    list.forEach(function (el) { show.observe(el); });
    addEventListener("beforeprint", function () { list.forEach(function (el) { el.classList.remove("fl-wait"); }); });
  }

  /* 3. Big photos drift a little slower than the page */
  if (opt.drift) document.querySelectorAll(opt.drift).forEach(function (el) { el.classList.add("fl-drift"); });

  /* 4. Panels that change when you tap something fade to the new text */
  document.querySelectorAll('[aria-live="polite"]').forEach(function (box) {
    var h = box.querySelector("h2, h3"); if (!h) return;
    var was = h.textContent;
    new MutationObserver(function () {
      if (h.textContent === was) return; was = h.textContent;
      [].forEach.call(box.children, function (c, i) {
        c.animate([{ opacity: .15, translate: "0 10px" }, { opacity: 1, translate: "0 0" }], { duration: 520, delay: i * 35, easing: "cubic-bezier(.16,1,.3,1)", fill: "backwards" });
      });
    }).observe(h, { childList: true, characterData: true, subtree: true });
  });
})();
