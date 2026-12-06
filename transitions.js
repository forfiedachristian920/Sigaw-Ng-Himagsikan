/* =====================================================================
   transitions.js — add-on lang. Walang binabago sa mga file mo.
   Ilagay sa <head> ng LAHAT ng pahina:  <script src="transitions.js"></script>

   • Nav buttons + mga arrow/dots/swipe/keys sa loob ng contents  →  "PAGPUNIT NG SEDULA"
     (pumipikit ang dalawang pirasong punit na papel, tapos pumupunit paalis para ilantad ang susunod na pahina)
   • "Tuklasin" button (papunta sa contents)  →  "SELYONG PULA"
     (tinatatak ang selyo, kumakalat ang pulang pagkit, kumukunot pabalik sa selyo, at inaalis ang selyo)
   ===================================================================== */
(function () {
  "use strict";
  var doc = document, root = doc.documentElement;
  var CAN = typeof Element !== "undefined" && !!Element.prototype.animate;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var KEY = "gzTx", busy = false, bypass = false, wheelLock = false;
  var ORDER = ["home", "kronolohiya", "salaysay", "lokasyon", "hatol", "sanggunian"];
  var LABELS = { home: "Panimulang Pahina", kronolohiya: "Kronolohiya", salaysay: "Mga Salaysay", lokasyon: "Lokasyon", hatol: "Hatol", sanggunian: "Mga Sanggunian" };
  var BR1 = "52% 48% 47% 53% / 55% 50% 50% 45%", BR2 = "47% 53% 55% 45% / 48% 54% 46% 52%";

  /* ---------------------------------------------------------------- CSS */
  var NOISE = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='260' height='260'><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' seed='2'/><feColorMatrix values='0 0 0 0 .3  0 0 0 0 .2  0 0 0 0 .1  0 0 0 .42 0'/></filter><rect width='260' height='260' filter='url(%23g)'/></svg>\")";
  var NOISE_RED = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='260' height='260'><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' seed='5'/><feColorMatrix values='0 0 0 0 .12  0 0 0 0 .02  0 0 0 0 .02  0 0 0 .5 0'/></filter><rect width='260' height='260' filter='url(%23g)'/></svg>\")";
  var css =
    ".gz-tx{position:fixed;inset:0;z-index:2147483200;overflow:hidden;pointer-events:auto;--paper:#d9c49f;--seal:clamp(130px,27vmin,250px)}" +
    ".gz-tx--inner{--paper:#eadfc2}" +
    ".gz-tx *{box-sizing:border-box}" +
    ".gz-tx-half{position:absolute;inset:0;will-change:transform}" +
    ".gz-tx-half.L{transform-origin:0 100%}.gz-tx-half.R{transform-origin:100% 100%}" +
    ".gz-tx.is-open .gz-tx-half{filter:drop-shadow(0 0 1.3vmin rgba(20,8,0,.6))}" +
    ".gz-tx-fib,.gz-tx-sheet{position:absolute;inset:0}" +
    ".gz-tx-fib{background:#f6ecd2}" +
    ".gz-tx-sheet{background-color:var(--paper);background-image:radial-gradient(ellipse at 50% 44%,rgba(255,244,214,.55),transparent 62%),radial-gradient(ellipse at 10% 14%,rgba(120,76,30,.28),transparent 40%),radial-gradient(ellipse at 92% 86%,rgba(110,66,26,.30),transparent 44%)," + NOISE + "}" +
    ".gz-tx--page .gz-tx-sheet{box-shadow:inset 0 0 14vmin rgba(48,24,8,.55)}" +
    ".gz-tx--inner .gz-tx-sheet{box-shadow:inset 0 0 60px rgba(120,85,35,.4)}" +
    ".gz-tx-shards i{position:absolute;display:block}" +
    ".gz-tx-mid{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;text-align:center;pointer-events:none;color:#2e1c0e}" +
    ".gz-tx-name{font:700 clamp(34px,8.5vmin,90px)/1 'UnifrakturCook','IM Fell English',Georgia,serif;letter-spacing:.03em;text-shadow:0 1px 0 rgba(255,240,205,.55),0 .4vmin 1vmin rgba(60,35,10,.28)}" +
    ".gz-tx-rule{position:relative;width:min(360px,60vw);height:2px;margin:1.8vmin auto 0;background:linear-gradient(90deg,transparent,#3a2410 18%,#3a2410 82%,transparent)}" +
    ".gz-tx-rule::after{content:'';position:absolute;left:0;right:0;top:5px;height:1px;background:inherit;opacity:.7}" +
    ".gz-tx-sub{margin-top:1.6vmin;font:400 clamp(10px,1.8vmin,16px)/1 'IM Fell English SC','IM Fell English',Georgia,serif;letter-spacing:.34em;text-indent:.34em;text-transform:uppercase;color:#4a3320}" +
    ".gz-tx-dia{display:none;width:16px;height:16px;border:1px solid #1d130a;background:#4a331d;transform:rotate(45deg)}" +
    ".gz-tx--inner .gz-tx-dia{display:block}.gz-tx--inner .gz-tx-name,.gz-tx--inner .gz-tx-rule,.gz-tx--inner .gz-tx-sub{display:none}" +
    /* seal */
    ".gz-tx--seal{background:transparent}" +
    ".gz-tx-pool{position:absolute;left:50%;top:50%;width:200px;height:200px;margin:-100px 0 0 -100px;border-radius:" + BR1 + ";will-change:transform,border-radius}" +
    ".gz-tx-pool.a{background:radial-gradient(circle at 38% 34%,#c64d41,#9d342d 50%,#6a1d1a)}" +
    ".gz-tx-pool.b{background:radial-gradient(circle at 40% 36%,#8f2d28,#6a1d1a 55%,#3a0e0c)}" +
    ".gz-tx-fx{position:absolute;inset:0;opacity:0;pointer-events:none;background:radial-gradient(ellipse at center,transparent 42%,rgba(20,4,2,.6) 100%)," + NOISE_RED + "}" +
    ".gz-tx-ring{position:absolute;left:50%;top:50%;width:var(--seal);height:var(--seal);margin:calc(var(--seal)/-2) 0 0 calc(var(--seal)/-2);border:3px solid rgba(198,77,65,.85);border-radius:50%;opacity:0;pointer-events:none}" +
    ".gz-tx-seal{position:absolute;left:50%;top:50%;width:var(--seal);height:var(--seal);margin:calc(var(--seal)/-2) 0 0 calc(var(--seal)/-2);opacity:0;filter:drop-shadow(0 .9vmin 1.4vmin rgba(20,4,2,.6))}" +
    ".gz-tx-seal svg{display:block;width:100%;height:100%;overflow:visible}" +
    ".gz-tx-slabel{position:absolute;left:0;right:0;top:calc(50% + var(--seal)/2 + 3.2vmin);text-align:center;color:#f1dfbd;opacity:0;font:700 clamp(30px,7vmin,72px)/1 'UnifrakturCook','IM Fell English',Georgia,serif;letter-spacing:.03em;text-shadow:0 2px 0 rgba(20,4,2,.7),0 .5vmin 1.2vmin rgba(0,0,0,.5)}" +
    /* habang may transition, huwag munang galawin ang sariling animation ng pahina mo */
    "html.gz-tx-busy main.newspaper .gz-page,html.gz-tx-busy .gz-slide{transition:none!important}";
  var st = doc.createElement("style"); st.id = "gz-tx-style"; st.textContent = css;
  (doc.head || root).appendChild(st);

  /* ---------------------------------------------------------------- utils */
  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var q = function (el, s) { return el.querySelector(s); };
  function anim(el, kf, o) { return el.animate(kf, o).finished; }

  /* punit na gilid: iisang hugis para sa pagsara at pagbukas (parehong seed) */
  function mkTear(seed) {
    var r = rng(seed), N = 48, ph = r() * 6.28, ph2 = r() * 6.28, xs = [], of = [], i, y, x;
    for (i = 0; i <= N; i++) {
      y = i / N * 100; x = 50 + 2.4 * Math.sin(y * .105 + ph) + 1.3 * Math.sin(y * .43 + ph2) + (r() - .5) * 1.2;
      if (r() < .12) x += (r() - .5) * 3.2;
      xs.push(x); of.push(.5 + r() * .7);
    }
    function poly(side, fib) {
      var s = [], k, xx;
      for (k = 0; k <= N; k++) { xx = xs[k] + (fib ? (side < 0 ? of[k] : -of[k]) : 0); s.push(xx.toFixed(2) + "% " + (k / N * 100).toFixed(2) + "%"); }
      return side < 0 ? "polygon(0% 0%," + s.join(",") + ",0% 100%)" : "polygon(100% 0%," + s.join(",") + ",100% 100%)";
    }
    return { l: poly(-1), lf: poly(-1, 1), r: poly(1), rf: poly(1, 1), seed: seed };
  }

  /* selyo (kapareho ng preloader) */
  function sealSVG() {
    var dots = "", maj = "", min = "", i, a;
    for (i = 0; i < 30; i++) { a = i * 12 * Math.PI / 180; dots += '<circle cx="' + (110 + Math.sin(a) * 57).toFixed(2) + '" cy="' + (110 - Math.cos(a) * 57).toFixed(2) + '" r="1.7"/>'; }
    for (i = 0; i < 8; i++) {
      maj += '<polygon points="110,62 114.6,94 105.4,94" transform="rotate(' + i * 45 + ' 110 110)"/>';
      min += '<polygon points="110,76 112.6,94 107.4,94" transform="rotate(' + (i * 45 + 22.5) + ' 110 110)"/>';
    }
    var em = '<circle cx="110" cy="110" r="13"/><circle cx="110" cy="110" r="21" fill="none" stroke-width="2.4"/>' + maj + min;
    return '<svg viewBox="0 0 220 220"><defs>' +
      '<filter id="gz-tx-sedge" x="-15%" y="-15%" width="130%" height="130%"><feTurbulence type="fractalNoise" baseFrequency=".034" numOctaves="3" seed="14" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="17" xChannelSelector="R" yChannelSelector="G"/></filter>' +
      '<filter id="gz-tx-sgrain" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="2" seed="3" result="t"/><feColorMatrix in="t" values="0 0 0 0 .18  0 0 0 0 .03  0 0 0 0 .02  0 0 0 .55 -.12" result="g"/><feComposite in="g" in2="SourceAlpha" operator="in" result="gc"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="gc"/></feMerge></filter>' +
      '<radialGradient id="gz-tx-swax" gradientUnits="userSpaceOnUse" cx="82" cy="76" r="170"><stop offset="0" stop-color="#c64d41"/><stop offset=".3" stop-color="#9d342d"/><stop offset=".65" stop-color="#74211f"/><stop offset="1" stop-color="#4b1311"/></radialGradient>' +
      '<radialGradient id="gz-tx-sdisc" gradientUnits="userSpaceOnUse" cx="100" cy="96" r="90"><stop offset="0" stop-color="#912d27"/><stop offset="1" stop-color="#611a19"/></radialGradient>' +
      '<radialGradient id="gz-tx-sgloss" gradientUnits="userSpaceOnUse" cx="78" cy="68" r="70"><stop offset="0" stop-color="#ffd6c4" stop-opacity=".5"/><stop offset="1" stop-color="#ffd6c4" stop-opacity="0"/></radialGradient></defs>' +
      '<g filter="url(#gz-tx-sgrain)"><g filter="url(#gz-tx-sedge)" fill="url(#gz-tx-swax)"><circle cx="110" cy="110" r="84"/><circle cx="46" cy="138" r="17"/><circle cx="168" cy="52" r="15"/><circle cx="176" cy="150" r="14"/><circle cx="62" cy="48" r="12"/></g>' +
      '<circle cx="110" cy="110" r="70" fill="url(#gz-tx-sdisc)"/>' +
      '<circle cx="111.6" cy="111.6" r="70" fill="none" stroke="rgba(28,4,3,.55)" stroke-width="3"/><circle cx="108.4" cy="108.4" r="70" fill="none" stroke="rgba(255,176,150,.36)" stroke-width="2.6"/><circle cx="110" cy="110" r="70" fill="none" stroke="#7d2522" stroke-width="2"/>' +
      '<g fill="rgba(25,4,3,.55)" transform="translate(1.1 1.1)">' + dots + '</g><g fill="rgba(255,176,150,.34)" transform="translate(-.9 -.9)">' + dots + '</g><g fill="#7a2320">' + dots + '</g>' +
      '<g fill="rgba(25,4,3,.6)" stroke="rgba(25,4,3,.6)" transform="translate(1.3 1.3)">' + em + '</g><g fill="rgba(255,176,150,.4)" stroke="rgba(255,176,150,.4)" transform="translate(-1.1 -1.1)">' + em + '</g><g fill="#7a2320" stroke="#7a2320">' + em + '</g>' +
      '<ellipse cx="84" cy="72" rx="54" ry="34" transform="rotate(-32 84 72)" fill="url(#gz-tx-sgloss)"/></g></svg>';
  }

  /* ---------------------------------------------------------------- buuin ang overlay */
  function build(kind, o) {
    var el = doc.createElement("div");
    el.className = "gz-tx gz-tx--" + kind + (o.inner ? " gz-tx--inner" : " gz-tx--page");
    el.setAttribute("aria-hidden", "true");
    if (o.rect) { var s = el.style; s.inset = "auto"; s.left = o.rect.left + "px"; s.top = o.rect.top + "px"; s.width = o.rect.width + "px"; s.height = o.rect.height + "px"; }
    if (kind === "tear") {
      var t = mkTear(o.seed);
      el.innerHTML =
        '<div class="gz-tx-half L"><div class="gz-tx-fib" style="clip-path:' + t.lf + '"></div><div class="gz-tx-sheet" style="clip-path:' + t.l + '"></div></div>' +
        '<div class="gz-tx-half R"><div class="gz-tx-fib" style="clip-path:' + t.rf + '"></div><div class="gz-tx-sheet" style="clip-path:' + t.r + '"></div></div>' +
        '<div class="gz-tx-shards"></div>' +
        '<div class="gz-tx-mid"><span class="gz-tx-dia"></span><div class="gz-tx-name"></div><div class="gz-tx-rule"></div><div class="gz-tx-sub">Sigaw ng Himagsikan</div></div>';
      q(el, ".gz-tx-name").textContent = o.label || "";
    } else {
      el.innerHTML = '<i class="gz-tx-pool a"></i><i class="gz-tx-pool b"></i><i class="gz-tx-fx"></i><i class="gz-tx-ring"></i><div class="gz-tx-seal">' + sealSVG() + '</div><div class="gz-tx-slabel"></div>';
      q(el, ".gz-tx-slabel").textContent = o.label || "";
    }
    return el;
  }
  function geom(ov) {
    var w = ov.clientWidth, h = ov.clientHeight, m = Math.min(w, h), sp = Math.min(Math.max(130, .27 * m), 250);
    return { sS: sp * .3 / 100, eS: (Math.hypot(w, h) / 2 + 180) / 80 };
  }
  function closedSeal(ov) {
    var g = geom(ov);
    q(ov, ".a").style.transform = "scale(" + g.eS * 1.05 + ")"; q(ov, ".b").style.transform = "scale(" + g.eS + ")";
    q(ov, ".gz-tx-fx").style.opacity = 1; q(ov, ".gz-tx-seal").style.opacity = 1; q(ov, ".gz-tx-slabel").style.opacity = 1;
  }

  /* ---------------------------------------------------------------- PAGPUNIT NG SEDULA */
  function tearClose(ov, o) {
    var L = q(ov, ".L"), R = q(ov, ".R"), mid = q(ov, ".gz-tx-mid"), inner = ov.classList.contains("gz-tx--inner");
    var dur = inner ? 430 : 650, rot = inner ? 3 : 5, ease = "cubic-bezier(.72,0,.18,1)", dl = o.dir < 0 ? 0 : 50, dr = o.dir < 0 ? 50 : 0;
    var fl = "translateX(-104%) rotate(-" + rot + "deg)", fr = "translateX(104%) rotate(" + rot + "deg)";
    L.style.transform = fl; R.style.transform = fr; mid.style.opacity = 0;
    anim(mid, [{ opacity: 0, transform: "scale(.94)" }, { opacity: 1, transform: "none" }], { duration: 260, delay: dur * .6, easing: "ease-out", fill: "forwards" });
    return Promise.all([
      anim(L, [{ transform: fl }, { transform: "none" }], { duration: dur, delay: dl, easing: ease, fill: "forwards" }),
      anim(R, [{ transform: fr }, { transform: "none" }], { duration: dur, delay: dr, easing: ease, fill: "forwards" })
    ]).then(function () {
      return anim(ov, [{ transform: "scale(1)" }, { transform: "scale(1.012)" }, { transform: "scale(1)" }], { duration: 220, easing: "ease-out" });
    });
  }
  function shards(ov, seed, inner) {
    var box = q(ov, ".gz-tx-shards"), r = rng(seed + 7), n = inner ? 10 : 18, W = ov.clientWidth, H = ov.clientHeight, i, s, side, size, y;
    for (i = 0; i < n; i++) {
      s = doc.createElement("i"); side = r() < .5 ? -1 : 1; size = 6 + r() * (inner ? 14 : 22); y = 8 + r() * 84;
      s.style.cssText = "left:" + (50 + side * .6) + "%;top:" + y + "%;width:" + size + "px;height:" + size * (.6 + r() * .8) + "px;background:" + (r() < .5 ? "#f6ecd2" : "#d9c49f") +
        ";clip-path:polygon(0 0," + "100% " + (r() * 60).toFixed(0) + "%," + (30 + r() * 50).toFixed(0) + "% 100%)";
      box.appendChild(s);
      s.animate([{ transform: "translate(0,0) rotate(0deg)", opacity: 1 }, { transform: "translate(" + side * (60 + r() * W * .28) + "px," + (30 + r() * H * .35) + "px) rotate(" + ((r() - .5) * 540).toFixed(0) + "deg)", opacity: 0 }],
        { duration: 700 + r() * 500, delay: 150 + r() * 180, easing: "cubic-bezier(.2,.6,.4,1)", fill: "both" });
    }
  }
  function tearOpen(ov, o) {
    var L = q(ov, ".L"), R = q(ov, ".R"), mid = q(ov, ".gz-tx-mid"), inner = ov.classList.contains("gz-tx--inner");
    var dur = inner ? 720 : 1050, rot = inner ? 3.5 : 7, off = inner ? 108 : 112, dl = 120 + (o.dir < 0 ? 0 : 45), dr = 120 + (o.dir < 0 ? 45 : 0);
    ov.classList.add("is-open");
    anim(mid, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(1.06)" }], { duration: 240, easing: "ease-in", fill: "forwards" });
    function kf(sign) {
      return [{ transform: "none", offset: 0, easing: "cubic-bezier(.3,0,.6,1)" },
              { transform: "translateX(" + sign * .7 + "%) rotate(" + sign * .35 + "deg)", offset: .1, easing: "cubic-bezier(.6,0,.2,1)" },
              { transform: "translateX(" + sign * off + "%) rotate(" + sign * rot + "deg)", offset: 1 }];
    }
    shards(ov, o.seed || 1, inner);
    return Promise.all([
      anim(L, kf(-1), { duration: dur, delay: dl, easing: "linear", fill: "forwards" }),
      anim(R, kf(1), { duration: dur, delay: dr, easing: "linear", fill: "forwards" })
    ]).then(function () { ov.remove(); });
  }

  /* ---------------------------------------------------------------- SELYONG PULA */
  function sealClose(ov) {
    var g = geom(ov), pa = q(ov, ".a"), pb = q(ov, ".b"), fx = q(ov, ".gz-tx-fx"), seal = q(ov, ".gz-tx-seal"), ring = q(ov, ".gz-tx-ring"), lab = q(ov, ".gz-tx-slabel"), E = "cubic-bezier(.65,0,.2,1)";
    pa.style.transform = pb.style.transform = "scale(0)";
    return Promise.all([
      anim(seal, [{ opacity: 0, transform: "scale(1.5) translateY(-14px)" }, { opacity: 1, transform: "scale(.95)", offset: .55 }, { transform: "scale(1.015)", offset: .78 }, { opacity: 1, transform: "scale(1)" }], { duration: 520, easing: "cubic-bezier(.2,.8,.25,1)", fill: "both" }),
      anim(ring, [{ opacity: .85, transform: "scale(.7)" }, { opacity: 0, transform: "scale(2.4)" }], { duration: 640, delay: 300, easing: "ease-out", fill: "forwards" }),
      anim(pa, [{ transform: "scale(" + g.sS + ")", borderRadius: BR1 }, { transform: "scale(" + g.eS * 1.05 + ")", borderRadius: BR2 }], { duration: 820, delay: 300, easing: E, fill: "forwards" }),
      anim(pb, [{ transform: "scale(" + g.sS + ")", borderRadius: BR2 }, { transform: "scale(" + g.eS + ")", borderRadius: BR1 }], { duration: 760, delay: 400, easing: E, fill: "forwards" }),
      anim(fx, [{ opacity: 0 }, { opacity: 1 }], { duration: 600, delay: 420, fill: "forwards" }),
      anim(lab, [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 320, delay: 860, easing: "ease-out", fill: "forwards" })
    ]);
  }
  function sealOpen(ov) {
    var g = geom(ov), pa = q(ov, ".a"), pb = q(ov, ".b"), fx = q(ov, ".gz-tx-fx"), seal = q(ov, ".gz-tx-seal"), lab = q(ov, ".gz-tx-slabel"), E = "cubic-bezier(.7,0,.2,1)";
    anim(lab, [{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: "forwards" });
    anim(fx, [{ opacity: 1 }, { opacity: 0 }], { duration: 560, delay: 140, fill: "forwards" });
    return Promise.all([
      anim(pb, [{ transform: "scale(" + g.eS + ")", borderRadius: BR2 }, { transform: "scale(" + g.sS * 1.2 + ")", borderRadius: BR1 }], { duration: 640, delay: 140, easing: E, fill: "forwards" }),
      anim(pa, [{ transform: "scale(" + g.eS * 1.05 + ")", borderRadius: BR1 }, { transform: "scale(" + g.sS * 1.45 + ")", borderRadius: BR2 }], { duration: 640, delay: 230, easing: E, fill: "forwards" })
    ]).then(function () {
      anim(pa, [{ opacity: 1 }, { opacity: 0 }], { duration: 380, fill: "forwards" }); anim(pb, [{ opacity: 1 }, { opacity: 0 }], { duration: 380, fill: "forwards" });
      return anim(seal, [{ opacity: 1, transform: "none", filter: "drop-shadow(0 .9vmin 1.4vmin rgba(20,4,2,.6))" }, { opacity: 0, transform: "translateY(-26px) scale(1.4) rotate(-6deg)", filter: "drop-shadow(0 3vmin 3vmin rgba(20,4,2,.2))" }], { duration: 440, easing: "cubic-bezier(.3,0,.4,1)", fill: "forwards" });
    }).then(function () { ov.remove(); });
  }

  /* reduced-motion: simpleng fade lang */
  function fadeIn(ov, kind) { if (kind === "seal") closedSeal(ov); return anim(ov, [{ opacity: 0 }, { opacity: 1 }], { duration: 140, fill: "forwards" }); }
  function fadeOut(ov) { return anim(ov, [{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: "forwards" }).then(function () { ov.remove(); }); }
  function closeAnim(ov, kind, o) { return reduce ? fadeIn(ov, kind) : (kind === "seal" ? sealClose(ov) : tearClose(ov, o)); }
  function openAnim(ov, kind, o) { return reduce ? fadeOut(ov) : (kind === "seal" ? sealOpen(ov) : tearOpen(ov, o)); }

  function setBusy(on) { busy = on; root.classList.toggle("gz-tx-busy", on); }
  function fire(fn) { bypass = true; try { fn(); } finally { bypass = false; } }
  function block(e) { e.preventDefault(); e.stopImmediatePropagation(); }

  /* ---------------------------------------------------------------- PAGLIPAT NG PAHINA (nav / Tuklasin) */
  function go(url, kind, label, dir) {
    if (!CAN) { location.href = url; return; }
    setBusy(true);
    var seed = (Math.random() * 1e9) | 0, ov = build(kind, { label: label, seed: seed });
    root.appendChild(ov);
    closeAnim(ov, kind, { dir: dir }).then(function () {
      try { sessionStorage.setItem(KEY, JSON.stringify({ k: kind, label: label, seed: seed, dir: dir, t: Date.now() })); } catch (e) {}
      return wait(110);
    }).then(function () { location.href = url; });
    setTimeout(function () { if (ov.parentNode) { ov.remove(); setBusy(false); try { sessionStorage.removeItem(KEY); } catch (e) {} } }, 5000); // safety
  }

  /* ---------------------------------------------------------------- PAGLIPAT SA LOOB NG CONTENTS (arrows / dots / swipe / keys) */
  function inner(action, dir) {
    var main = doc.querySelector("main.newspaper");
    if (!main || !CAN) { fire(action); return; }
    setBusy(true);
    var seed = (Math.random() * 1e9) | 0, ov = build("tear", { inner: true, rect: main.getBoundingClientRect(), seed: seed });
    root.appendChild(ov);
    var done = function () { if (ov.parentNode) ov.remove(); setBusy(false); };
    closeAnim(ov, "tear", { dir: dir }).then(function () { fire(action); return wait(60); })
      .then(function () { return openAnim(ov, "tear", { dir: dir, seed: seed }); }).then(done, done);
  }
  function trigger(dir) {
    var btn = doc.querySelector(".gz-arrow." + (dir > 0 ? "r" : "l"));
    if (!btn || btn.disabled || busy) return;
    inner(function () { btn.click(); }, dir);
  }

  /* ---------------------------------------------------------------- mga event */
  function sameSite(a) { return a.protocol === location.protocol && a.host === location.host; }
  function base(a) { return a.pathname.split("/").pop().replace(/\.html?$/i, "").toLowerCase() || "home"; }

  window.addEventListener("click", function (e) {
    if (bypass || !e.target || !e.target.closest) return;
    var t = e.target, a = t.closest("a[href]"), arr, dot;

    if (a) {
      var href = a.getAttribute("href") || "";
      if (!href || href.charAt(0) === "#" || /^(javascript|mailto|tel):/i.test(href) || a.target === "_blank" || a.hasAttribute("download") ||
          e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0 || !sameSite(a)) return;
      block(e);
      if (busy) return;
      var nav = a.closest(".gz-topnav"), same = a.pathname === location.pathname;
      if (same) return;                       // kapareho ng dating ugali: walang gagawin kapag active na
      if (nav) {                              // ilipat ang linya at "active" gaya ng interactive.js
        var line = doc.getElementById("gzTopnavLine");
        if (line) { line.style.left = a.offsetLeft + a.offsetWidth * .15 + "px"; line.style.width = a.offsetWidth * .7 + "px"; }
        [].forEach.call(nav.querySelectorAll("a"), function (l) { l.classList.remove("active"); });
        a.classList.add("active");
      }
      var b = base(a), cur = ORDER.indexOf(base(location)), nx = ORDER.indexOf(b);
var kind = a.classList.contains("btn") ? "seal" : "tear";

// ⬇ NEW: kapag "Tuklasin" (class .btn), i-set ang playContentMusic
if (a.classList.contains("btn")) {
  try {
    sessionStorage.setItem("playContentMusic", "true");
    sessionStorage.removeItem("contentMusicTime");
    sessionStorage.removeItem("contentMusicSavedAt");
    sessionStorage.removeItem("contentMusicPlaying");
  } catch (err) {}
}

go(a.href, kind, LABELS[b] || a.textContent.trim(), nx >= cur ? 1 : -1);
      return;
    }
    if ((arr = t.closest(".gz-arrow"))) {
      if (arr.disabled) return;
      block(e); if (!busy) inner(function () { arr.click(); }, arr.classList.contains("r") ? 1 : -1);
      return;
    }
    if ((dot = t.closest(".gz-dots i"))) {
      if (dot.classList.contains("on")) return;
      block(e); if (busy) return;
      var all = [].slice.call(dot.parentNode.children), curI = all.findIndex(function (d) { return d.classList.contains("on"); });
      inner(function () { dot.click(); }, all.indexOf(dot) > curI ? 1 : -1);
    }
  }, true);

  window.addEventListener("keydown", function (e) {
    if (bypass || e.ctrlKey || e.metaKey || e.altKey) return;
    var tag = (e.target && e.target.tagName) || ""; if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;
    var next = ["ArrowRight", "ArrowDown", "PageDown", " "].indexOf(e.key) > -1, prev = ["ArrowLeft", "ArrowUp", "PageUp"].indexOf(e.key) > -1;
    if (!next && !prev) return;
    var btn = doc.querySelector(".gz-arrow." + (next ? "r" : "l")); if (!btn) return;
    if (busy) { block(e); return; }
    if (btn.disabled) return;
    block(e); trigger(next ? 1 : -1);
  }, true);

  window.addEventListener("wheel", function (e) {
    var main = doc.querySelector("main.newspaper"); if (!main || !main.contains(e.target)) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.5 && Math.abs(e.deltaX) > 40) {
      block(e);
      if (busy || wheelLock) return;
      wheelLock = true; setTimeout(function () { wheelLock = false; }, 900);
      trigger(e.deltaX > 0 ? 1 : -1);
    }
  }, { capture: true, passive: false });

  var sw = null;                               // swipe: kinukuha natin para may animation
  window.addEventListener("pointerdown", function (e) {
    var main = doc.querySelector("main.newspaper"); if (!main || !main.contains(e.target) || !doc.querySelector(".gz-arrow")) return;
    if (e.target.closest("button, a, video, input, .gz-dots")) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.stopImmediatePropagation();
    if (busy) return;
    sw = { x: e.clientX, y: e.clientY, dx: 0, lock: null };
  }, true);
  window.addEventListener("pointermove", function (e) {
    if (!sw) return;
    sw.dx = e.clientX - sw.x; var dy = e.clientY - sw.y;
    if (sw.lock === null && (Math.abs(sw.dx) > 8 || Math.abs(dy) > 8)) {
      sw.lock = Math.abs(sw.dx) > Math.abs(dy) * 1.3;
      if (sw.lock) { try { getSelection().removeAllRanges(); } catch (_) {} var m = doc.querySelector("main.newspaper"); if (m) m.classList.add("swiping"); }
    }
  }, true);
  function swEnd() {
    if (!sw) return; var s = sw; sw = null;
    var m = doc.querySelector("main.newspaper"); if (m) m.classList.remove("swiping");
    if (s.lock && Math.abs(s.dx) > 50) trigger(s.dx < 0 ? 1 : -1);
  }
  window.addEventListener("pointerup", swEnd, true);
  window.addEventListener("pointercancel", swEnd, true);

  // huwag hayaang bumalik ang linya ng nav habang may transition
  window.addEventListener("mouseleave", function (e) { if (busy && e.target && e.target.id === "gzTopnav") e.stopImmediatePropagation(); }, true);

  /* ---------------------------------------------------------------- PAGDATING SA BAGONG PAHINA */
  function arrive() {
    var d = null;
    try { d = JSON.parse(sessionStorage.getItem(KEY)); sessionStorage.removeItem(KEY); } catch (e) {}
    if (!d || !CAN || Date.now() - d.t > 9000) return;
    setBusy(true);
    var ov = build(d.k, { label: d.label, seed: d.seed });
    if (d.k === "seal") { root.appendChild(ov); closedSeal(ov); } else root.appendChild(ov);   // nakasara na agad bago pa makita ang pahina
    new Promise(function (res) {
      var fin = false, f = function () { if (fin) return; fin = true; setTimeout(res, 140); };
      if (doc.readyState === "complete") f(); else window.addEventListener("load", f, { once: true });
      setTimeout(f, 2600);
    }).then(function () { return openAnim(ov, d.k, { dir: d.dir || 1, seed: d.seed }); })
      .then(function () { setBusy(false); }, function () { if (ov.parentNode) ov.remove(); setBusy(false); });
  }
  arrive();

  // pag bumalik gamit ang Back (bfcache): linisin ang naiwang overlay
  window.addEventListener("pageshow", function (e) {
    if (!e.persisted) return;
    [].forEach.call(doc.querySelectorAll(".gz-tx"), function (n) { n.remove(); });
    setBusy(false);
  });
})();
