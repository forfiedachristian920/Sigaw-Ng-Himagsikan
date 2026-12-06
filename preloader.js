/* =====================================================================
   preloader.js — ilagay agad pagkatapos ng <body>.  Vanilla JS, walang library.
   Opsyonal na setting (ilagay bago ang <script src="preloader.js">):
     <script>window.PRELOADER = { title: "Group 2", subtitle: "…", once: true };</script>
   ===================================================================== */
(function () {
  "use strict";
  var cfg = Object.assign({
    title: "Sigaw ng Himagsikan",
    subtitle: "Isang Paglalakbay sa Kasaysayan ng Himagsikan.",
    once: false            // true = isang beses lang kada tab (hindi uulit kapag bumalik sa homepage)
  }, window.PRELOADER || {});

  if (cfg.once) { try { if (sessionStorage.getItem("preloaderSeen")) return; sessionStorage.setItem("preloaderSeen", "1"); } catch (e) {} }

  var root = document.documentElement;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var timers = [], finished = false, inerted = [];
  var wait = function (ms) { return new Promise(function (r) { timers.push(setTimeout(r, ms)); }); };
  var rnd = function (a, b) { return a + Math.random() * (b - a); };

  /* ---------- selyo (SVG): iregular na gilid, may emboss na araw na may 8 sinag ---------- */
  function sealSVG() {
    var dots = "", maj = "", min = "", i, a;
    for (i = 0; i < 30; i++) { a = i * 12 * Math.PI / 180; dots += '<circle cx="' + (110 + Math.sin(a) * 57).toFixed(2) + '" cy="' + (110 - Math.cos(a) * 57).toFixed(2) + '" r="1.7"/>'; }
    for (i = 0; i < 8; i++) {
      maj += '<polygon points="110,62 114.6,94 105.4,94" transform="rotate(' + i * 45 + ' 110 110)"/>';
      min += '<polygon points="110,76 112.6,94 107.4,94" transform="rotate(' + (i * 45 + 22.5) + ' 110 110)"/>';
    }
    var emblem = '<circle cx="110" cy="110" r="13"/><circle cx="110" cy="110" r="21" fill="none" stroke-width="2.4"/>' + maj + min;
    return '<svg viewBox="0 0 220 220" role="img" aria-label="Pulang selyong yari sa pagkit">' +
      '<defs>' +
      '<filter id="preloader-edge" x="-15%" y="-15%" width="130%" height="130%"><feTurbulence type="fractalNoise" baseFrequency=".034" numOctaves="3" seed="14" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="17" xChannelSelector="R" yChannelSelector="G"/></filter>' +
      '<filter id="preloader-grain" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="2" seed="3" result="t"/><feColorMatrix in="t" values="0 0 0 0 .18  0 0 0 0 .03  0 0 0 0 .02  0 0 0 .55 -.12" result="g"/><feComposite in="g" in2="SourceAlpha" operator="in" result="gc"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="gc"/></feMerge></filter>' +
      '<radialGradient id="preloader-wax" gradientUnits="userSpaceOnUse" cx="82" cy="76" r="170"><stop offset="0" stop-color="#c64d41"/><stop offset=".3" stop-color="#9d342d"/><stop offset=".65" stop-color="#74211f"/><stop offset="1" stop-color="#4b1311"/></radialGradient>' +
      '<radialGradient id="preloader-disc" gradientUnits="userSpaceOnUse" cx="100" cy="96" r="90"><stop offset="0" stop-color="#912d27"/><stop offset="1" stop-color="#611a19"/></radialGradient>' +
      '<radialGradient id="preloader-gloss" gradientUnits="userSpaceOnUse" cx="78" cy="68" r="70"><stop offset="0" stop-color="#ffd6c4" stop-opacity=".5"/><stop offset="1" stop-color="#ffd6c4" stop-opacity="0"/></radialGradient>' +
      '</defs>' +
      '<g filter="url(#preloader-grain)">' +
        '<g filter="url(#preloader-edge)" fill="url(#preloader-wax)"><circle cx="110" cy="110" r="84"/><circle cx="46" cy="138" r="17"/><circle cx="168" cy="52" r="15"/><circle cx="176" cy="150" r="14"/><circle cx="62" cy="48" r="12"/></g>' +
        '<circle cx="110" cy="110" r="70" fill="url(#preloader-disc)"/>' +
        '<circle cx="111.6" cy="111.6" r="70" fill="none" stroke="rgba(28,4,3,.55)" stroke-width="3"/>' +
        '<circle cx="108.4" cy="108.4" r="70" fill="none" stroke="rgba(255,176,150,.36)" stroke-width="2.6"/>' +
        '<circle cx="110" cy="110" r="70" fill="none" stroke="#7d2522" stroke-width="2"/>' +
        '<g fill="rgba(25,4,3,.55)" transform="translate(1.1 1.1)">' + dots + '</g>' +
        '<g fill="rgba(255,176,150,.34)" transform="translate(-.9 -.9)">' + dots + '</g>' +
        '<g fill="#7a2320">' + dots + '</g>' +
        '<g fill="rgba(25,4,3,.6)" stroke="rgba(25,4,3,.6)" transform="translate(1.3 1.3)">' + emblem + '</g>' +
        '<g fill="rgba(255,176,150,.4)" stroke="rgba(255,176,150,.4)" transform="translate(-1.1 -1.1)">' + emblem + '</g>' +
        '<g fill="#7a2320" stroke="#7a2320">' + emblem + '</g>' +
        '<ellipse cx="84" cy="72" rx="54" ry="34" transform="rotate(-32 84 72)" fill="url(#preloader-gloss)"/>' +
      '</g></svg>';
  }

  /* ---------- buuin ang DOM ---------- */
  var ov = document.createElement("div");
  ov.className = "preloader"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-label", "Panimulang animasyon"); ov.setAttribute("aria-live", "polite");
  ov.innerHTML =
    '<div class="preloader__parchment"></div>' +
    '<div class="preloader__content">' +
      '<div class="preloader__seal">' + sealSVG() + '</div>' +
      '<h1 class="preloader__title"></h1>' +
      '<p class="preloader__subtitle" aria-label=""></p>' +
      '<div class="preloader__rule" aria-hidden="true"><i></i><i></i></div>' +
    '</div>' +
    '<button type="button" class="preloader__skip">Laktawan</button>';
  ov.querySelector(".preloader__title").textContent = cfg.title;
  var sub = ov.querySelector(".preloader__subtitle");
  sub.setAttribute("aria-label", cfg.subtitle);

  // hatiin ang subtitle sa salita > letra (para walang paglipat ng layout habang tina-type)
  var chars = [];
  cfg.subtitle.split(" ").forEach(function (word, wi, arr) {
    var w = document.createElement("span"); w.className = "preloader__word"; w.setAttribute("aria-hidden", "true");
    word.split("").forEach(function (c) { var s = document.createElement("span"); s.className = "preloader__ch"; s.textContent = c; w.appendChild(s); chars.push(s); });
    sub.appendChild(w); if (wi < arr.length - 1) sub.appendChild(document.createTextNode(" "));
  });

  var host = document.body || root;
  host.insertBefore(ov, host.firstChild);
  root.classList.add("preloader-lock");
  // habang aktibo, hindi maaabot ng Tab/screen reader ang pahina sa likod (ibabalik pagkatapos)
  Array.prototype.forEach.call(document.body ? document.body.children : [], function (el) {
    if (el !== ov && el.tagName !== "SCRIPT" && !el.inert) { el.inert = true; inerted.push(el); }
  });

  /* ---------- tapusin / laktawan ---------- */
  function cleanup() {
    root.classList.remove("preloader-lock");
    inerted.forEach(function (el) { el.inert = false; });
    if (ov.parentNode) ov.parentNode.removeChild(ov);
    document.dispatchEvent(new Event("preloader-done"));
  }
  function out(fast) {
    if (finished) return; finished = true; timers.forEach(clearTimeout);
    if (fast) ov.style.transitionDuration = ".45s";
    ov.classList.add("preloader--out");
    var t = setTimeout(cleanup, fast ? 520 : 980);
    ov.addEventListener("transitionend", function h(e) { if (e.target === ov && e.propertyName === "opacity") { clearTimeout(t); ov.removeEventListener("transitionend", h); cleanup(); } });
  }
  ov.querySelector(".preloader__skip").addEventListener("click", function () { out(true); });
  window.addEventListener("keydown", function esc(e) { if (finished) { window.removeEventListener("keydown", esc); return; } if (e.key === "Escape") out(true); });

  /* ---------- typewriter ---------- */
  function type() {
    return new Promise(function (resolve) {
      var i = 0, prev = null;
      (function next() {
        if (finished) return resolve();
        if (prev) prev.classList.remove("preloader--last");
        if (i >= chars.length) return resolve();
        var c = chars[i++]; c.classList.add("preloader--typed", "preloader--last"); prev = c;
        var t = c.textContent, d = rnd(20, 38);
        if (t === ",") d += 130; else if (t === ".") d += 60;
        timers.push(setTimeout(next, d));
      })();
    });
  }

  /* ---------- pagkakasunod-sunod (~4.7 segundo) ---------- */
  var fontsReady = Promise.race([
    (document.fonts && document.fonts.load) ? Promise.all([document.fonts.load('700 1em "UnifrakturCook"'), document.fonts.load('italic 1em "IM Fell English"')]) : Promise.resolve(),
    new Promise(function (r) { setTimeout(r, 1600); })
  ]);
  var add = function (n) { ov.classList.add("preloader--" + n); };

  (async function () {
    if (reduce) {                                  // walang galaw: ipakita lang ang tapos na eksena sandali
      add("parchment"); add("seal"); add("title"); add("rule");
      chars.forEach(function (c) { c.classList.add("preloader--typed"); });
      await wait(1500); return out(false);
    }
    await wait(150);  add("parchment");            // 2) lumilitaw ang pergamino
    await wait(850);  add("seal");                 // 3) selyo: fade-in + scale
    await Promise.all([wait(850), fontsReady]);
    if (finished) return; add("title");            // 4) titulo (UnifrakturCook)
    await wait(550);
    if (finished) return;
    var typing = type();                           // 5) typewriter
    await wait(chars.length * 25 + 250);
    if (finished) return; add("rule");             // 6) gumuguhit ang linya
    await typing; if (finished) return;
    await wait(1250);                              // sandaling hinto
    out(false);                                    // 7) kumukupas ang buong preloader
  })();
})();
