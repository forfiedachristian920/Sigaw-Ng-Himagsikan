/* interactive.js — ilagay PAGKATAPOS ng orihinal na <script> sa dulo ng <body> */
(() => {
  const main = document.querySelector("main.newspaper");
  if (!main) return;

  // Ang orihinal na reveal effect ay nagtatago ng mga seksyong wala sa screen; ipakita lahat.
  main.querySelectorAll(".article-section, .front-grid").forEach((e) => e.classList.add("is-visible"));

  const stage = document.createElement("div");
  stage.className = "gz-stage";
  const sources = [...main.querySelectorAll(":scope > section")];
  const pages = [];
  const flat = [];

  sources.forEach((el, pi) => {
    const front = true; // blangkong pahina
    const page = front ? document.createElement("div") : el;
    const head = front ? null : el.querySelector(":scope > .section-heading");
    const nodes = front ? [el] : [...el.children].filter((n) => n !== head);
    page.classList.add("gz-page");

    // Hatiin sa "slides" tuwing may H3, at bigyan ng sariling slide ang mga kahon.
    const boxSel = ".history-takeaway, .concepcion-box";
    const groups = [];
    let cur = [];
    nodes.forEach((n) => {
      const isBox = n.matches(boxSel);
      if ((n.tagName === "H3" || isBox) && cur.length) { groups.push(cur); cur = []; }
      cur.push(n);
      if (isBox) { groups.push(cur); cur = []; }
    });
    if (cur.length) groups.push(cur);
    if (!groups.length) groups.push([]);

    const box = document.createElement("div");
    box.className = "gz-slides";
    const slides = groups.map((g) => {
      const s = document.createElement("div");
      s.className = "gz-slide";
      const inn = document.createElement("div");
      inn.className = "gz-slide-in";
      g.forEach((n) => inn.append(n));
      if (!front && g.every((n) => /^(P|H3|UL|OL)$/.test(n.tagName))) inn.classList.add("cols");
      s.append(inn);
      box.append(s);
      return { el: s, inn };
    });
    page.append(box);
    stage.append(page);
    pages.push({ el: page, slides });
    slides.forEach((_, si) => flat.push({ p: pi, s: si }));
  });
  main.prepend(stage);

  // ---------- Page indicators (walang nav bar) ----------
  const dots = document.createElement("div");
  dots.className = "gz-dots";
  dots.innerHTML = pages.map((_, i) => `<i data-p="${i}" aria-label="Pahina ${i + 1}"></i>`).join("");
  main.append(dots);

  // Arrow buttons sa magkabilang sulok
  const mkArrow = (cls, label, d) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "gz-arrow " + cls; b.setAttribute("aria-label", label);
    b.innerHTML = "<i></i>"; b.addEventListener("click", () => step(d)); main.append(b); return b;
  };
  const prevB = mkArrow("l", "Nakaraang pahina", -1), nextB = mkArrow("r", "Susunod na pahina", 1);

  // Timeline: hover sa diamond -> lalabas ang kayumangging overlay (85%) sa loob lang ng papel
  const ov = document.getElementById("tlOverlay");
  if (ov) {
    const show_ = (pt) => { ov.innerHTML = '<div class="tl-card">' + pt.querySelector(".tl-info").innerHTML + "</div>"; ov.classList.add("on"); };
    const hide_ = () => ov.classList.remove("on");
    main.querySelectorAll(".tl-pt").forEach((pt) => {
      pt.addEventListener("mouseenter", () => show_(pt));
      pt.addEventListener("mouseleave", hide_);
      pt.addEventListener("focus", () => show_(pt));
      pt.addEventListener("blur", hide_);
      pt.addEventListener("click", (e) => { e.stopPropagation(); ov.classList.contains("on") && ov.dataset.cur === pt.getAttribute("aria-label") ? (hide_(), ov.dataset.cur = "") : (show_(pt), ov.dataset.cur = pt.getAttribute("aria-label")); });
    });
    main.addEventListener("click", () => { hide_(); ov.dataset.cur = ""; });
  }

  // ---------- Pagpapakita ----------
  let state = { p: 0, s: 0 };
  const fit = (sl) => {
    let z = 1;
    sl.inn.style.zoom = 1;
    while (z > 0.6 && sl.el.scrollHeight > sl.el.clientHeight + 1) { z -= 0.03; sl.inn.style.zoom = z.toFixed(2); }
  };

  function show(pi, si) {
    pi = Math.max(0, Math.min(pages.length - 1, pi));
    si = Math.max(0, Math.min(pages[pi].slides.length - 1, si));
    state = { p: pi, s: si };
    pages.forEach((pg, i) => {
      pg.el.classList.toggle("on", i === pi);
      pg.el.classList.toggle("past", i < pi);
      pg.el.querySelectorAll("video").forEach((v) => (i === pi ? v.play().catch(() => {}) : v.pause()));
      pg.slides.forEach((sl, j) => {
        sl.el.classList.toggle("on", i === pi && j === si);
        sl.el.classList.toggle("before", i === pi && j < si);
      });
    });
    const sl = pages[pi].slides[si];
    sl.el.scrollTop = 0;
    fit(sl);
    [...dots.children].forEach((d, i) => d.classList.toggle("on", i === pi));
    const idx = flat.findIndex((f) => f.p === pi && f.s === si);
    prevB.disabled = idx === 0; nextB.disabled = idx === flat.length - 1;
    document.documentElement.style.setProperty("--gz-progress", ((idx + 1) / flat.length) * 100 + "%");
  }

  const step = (d) => {
    const idx = flat.findIndex((f) => f.p === state.p && f.s === state.s) + d;
    if (idx >= 0 && idx < flat.length) show(flat[idx].p, flat[idx].s);
  };

  dots.addEventListener("click", (e) => {
    const d = e.target.closest("i");
    if (d) show(+d.dataset.p, 0);
  });

  // ---------- Swipe pakaliwa / pakanan (touch, mouse drag, trackpad) ----------
  let sx = 0, sy = 0, dx = 0, down = false, lock = null;
  main.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button, a, video, input, .gz-dots")) return;
    down = true; sx = e.clientX; sy = e.clientY; dx = 0; lock = null;
  });
  window.addEventListener("pointermove", (e) => {
    if (!down) return;
    dx = e.clientX - sx;
    const dy = e.clientY - sy;
    if (lock === null && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
      lock = Math.abs(dx) > Math.abs(dy) * 1.3;
      if (lock) { getSelection().removeAllRanges(); main.classList.add("swiping"); }
    }
  });
  const endSwipe = () => {
    if (!down) return;
    down = false;
    main.classList.remove("swiping");
    if (lock && Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
  };
  window.addEventListener("pointerup", endSwipe);
  window.addEventListener("pointercancel", endSwipe);
  let wheelLock = false;
  main.addEventListener("wheel", (e) => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.5 && Math.abs(e.deltaX) > 40) {
      e.preventDefault();
      if (wheelLock) return;
      wheelLock = true; step(e.deltaX > 0 ? 1 : -1);
      setTimeout(() => (wheelLock = false), 700);
    }
  }, { passive: false });

  document.addEventListener("keydown", (e) => {
    if (["ArrowRight", "ArrowDown", "PageDown", " "].includes(e.key)) { e.preventDefault(); step(1); }
    else if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)) { e.preventDefault(); step(-1); }
    else if (e.key === "Home") show(0, 0);
    else if (e.key === "End") show(pages.length - 1, 0);
  });

  // Palitan ang smooth-scroll ng orihinal na script (hal. "Sa Loob ng Edisyon") ng page-jump.
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute("href") === "#") return;
    let t = null;
    try { t = document.querySelector(a.getAttribute("href")); } catch (_) {}
    if (!t) return;
    e.preventDefault();
    e.stopPropagation();
    const pi = pages.findIndex((pg) => pg.el.contains(t) || pg.el === t);
    if (pi >= 0) show(pi, 0);
  }, true);

  window.addEventListener("resize", () => fit(pages[state.p].slides[state.s]));
  window.addEventListener("load", () => fit(pages[state.p].slides[state.s]));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => fit(pages[state.p].slides[state.s]));
  show(0, 0);

  // ---------- Top nav: gumagalaw ang linya ayon sa hover / active ----------
  const tn = document.getElementById("gzTopnav"), line = document.getElementById("gzTopnavLine");
  if (tn && line) {
    const tl = [...tn.querySelectorAll("a")];
    let act = tn.querySelector("a.active") || tl[0];
    const place = (a) => { line.style.left = a.offsetLeft + a.offsetWidth * 0.15 + "px"; line.style.width = a.offsetWidth * 0.7 + "px"; };
    tl.forEach((a) => {
      a.addEventListener("mouseenter", () => place(a));
      a.addEventListener("focus", () => place(a));
      a.addEventListener("click", (e) => {
        e.preventDefault();
        if (a === act) return;
        place(a);
        tl.forEach((l) => l.classList.remove("active"));
        a.classList.add("active"); act = a;
        setTimeout(() => (location.href = a.getAttribute("href")), 380);
      });
    });
    tn.addEventListener("mouseleave", () => place(act));
    window.addEventListener("resize", () => place(act));
    line.style.transition = "none"; place(act);
    requestAnimationFrame(() => (line.style.transition = ""));
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => place(act));
  }
})();
