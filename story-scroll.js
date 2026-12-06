/* story-scroll.js — typewriter na sumusunod sa scroll.
   Pababa ng scroll: nagta-type ang teksto pagpasok sa screen.
   Pataas / paglabas sa screen: nagba-backspace (binubura mula sa dulo). Walang pin, tuloy-tuloy ang scroll. */
(function () {
  "use strict";
  function init() {
    // sariling minimal na style, para gumana kahit wala ang sroll.css
    var st = document.createElement("style");
    st.textContent = ".tc{opacity:0}.tc.is-typed{opacity:1}.tc.is-current{position:relative}" +
      ".tc.is-current::after{content:'';position:absolute;right:-2px;top:.15em;width:2px;height:1em;background:currentColor;pointer-events:none;animation:sst-caret 1s steps(1) infinite}" +
      "@keyframes sst-caret{50%{opacity:0}}";
    document.head.appendChild(st);

    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var seg = (typeof Intl !== "undefined" && Intl.Segmenter) ? new Intl.Segmenter("en", { granularity: "grapheme" }) : null;
    var graphemes = function (s) { return seg ? Array.from(seg.segment(s), function (x) { return x.segment; }) : Array.from(s); };
    var sel = ".head h2, .head h3, .t, .rt, p, .cen, .cry, figcaption, .foot em, .sig";
    var root = document.querySelector(".paper") || document.body;

    /* 1) hatiin sa letra (inline span, walang pagbabago sa layout) */
    var items = [];
    Array.prototype.slice.call(root.querySelectorAll(sel)).filter(function (el) { return !el.closest(".btn"); }).forEach(function (el) {
      if (!el.textContent.trim()) return;
      var chars = [], nodes = [], w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), n;
      while ((n = w.nextNode())) if (n.nodeValue) nodes.push(n);
      nodes.forEach(function (node) {
        var frag = document.createDocumentFragment();
        node.nodeValue.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          graphemes(part).forEach(function (g) {
            var sp = document.createElement("span"); sp.className = "tc"; sp.textContent = g;
            frag.appendChild(sp); chars.push(sp);
          });
        });
        node.parentNode.replaceChild(frag, node);
      });
      items.push({ el: el, chars: chars, shown: 0, target: 0 });
    });

    if (reduce) { items.forEach(function (it) { it.chars.forEach(function (c) { c.classList.add("is-typed"); }); }); return; }

    var clamp = function (v) { return Math.max(0, Math.min(1, v)); };
    var active = false, looping = false, caretEl = null;

    /* 2) kalkulahin ang target na bilang ng letra mula sa posisyon sa screen */
    function computeTargets() {
      var vh = window.innerHeight;
      items.forEach(function (it) {
        var r = it.el.getBoundingClientRect();
        var pin = (vh * 0.92 - r.top) / (vh * 0.30);      // pumapasok: nagta-type
        var pout = (r.bottom - vh * 0.04) / (vh * 0.25);   // lumalabas sa itaas: nagba-backspace
        it.target = Math.round(clamp(Math.min(pin, pout)) * it.chars.length);
      });
    }

    /* 3) lumapit nang dahan-dahan sa target (kaya may typing/backspace feel kahit mabilis ang scroll) */
    function step() {
      var moving = false, caretCand = null;
      items.forEach(function (it) {
        var diff = it.target - it.shown;
        if (diff !== 0) {
          moving = true;
          var s = Math.max(1, Math.ceil(Math.abs(diff) * 0.18));
          if (Math.abs(diff) < s) s = Math.abs(diff);
          if (diff > 0) { for (var i = 0; i < s; i++) it.chars[it.shown + i].classList.add("is-typed"); it.shown += s; }
          else { for (var j = 0; j < s; j++) it.chars[it.shown - 1 - j].classList.remove("is-typed"); it.shown -= s; }
        }
        if (it.shown > 0 && it.shown < it.chars.length && !caretCand) caretCand = it.chars[it.shown - 1];
      });
      if (caretEl !== caretCand) {
        if (caretEl) caretEl.classList.remove("is-current");
        if (caretCand) caretCand.classList.add("is-current");
        caretEl = caretCand;
      }
      if (moving) requestAnimationFrame(step); else looping = false;
    }
    function update() {
      if (!active) return;
      computeTargets();
      if (!looping) { looping = true; requestAnimationFrame(step); }
    }
    var ticking = false;
    function req() { if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; update(); }); } }
    window.addEventListener("scroll", req, { passive: true });
    window.addEventListener("resize", req);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(req);

    function start() { active = true; update(); }
    if (document.querySelector(".preloader")) document.addEventListener("preloader-done", start, { once: true });
    else start();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
