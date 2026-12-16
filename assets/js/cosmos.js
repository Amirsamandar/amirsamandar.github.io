/* =============================================================================
   Animated site background: "Who pulls the strings?" (cosmic timeline)

   On the left, the Big Bang flash and the CMB last-scattering surface
   (z ~ 1100) open an expanding funnel of spacetime, after the familiar WMAP
   timeline figure: dark ages, first stars, then more and more galaxies. Inside
   the late universe a black-hole binary inspirals, merges and rings down,
   bending the grid and sending gravitational waves through it. On the right an
   AI puppeteer holds the strings of the binary and turns the CMB. LISA and a
   CMB satellite record only the data and never look at the puppeteer.

   No words are drawn on the scene; the HUD card explains it. Illustrative
   only (not a physical simulation). Plain Canvas 2D, no libraries. Honours
   prefers-reduced-motion and has a pause control ([data-cosmos-toggle]).
   The static JPG backdrop remains the no-JavaScript fallback.
   ========================================================================== */
(function () {
  "use strict";

  var canvas = document.getElementById("cosmos");
  if (!canvas || !canvas.getContext) { return; }
  var ctx = canvas.getContext("2d");
  if (!ctx) { return; }

  var root = document.documentElement;
  var isHome = document.body.classList.contains("home");
  var reduceMQ = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  var TAU = Math.PI * 2;
  var headerEl = document.querySelector(".site-header");
  var stageEl = document.querySelector(".stage");
  var copyEl = document.querySelector(".stage__copy");
  var hudEl = document.querySelector(".hud");

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rgba(c, a) { return "rgba(" + (c[0] | 0) + "," + (c[1] | 0) + "," + (c[2] | 0) + "," + clamp(a, 0, 1).toFixed(3) + ")"; }
  function rr(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  }
  function rng(seed) { // mulberry32: the same stars and galaxies on every load
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  /* ---------------------------------------------------------------------------
     Palettes (dark is the default; light follows the theme toggle)
     ------------------------------------------------------------------------ */
  var PAL = {
    dark: {
      sky0: "#05060f", sky1: "#0a0a1c", star: [230, 230, 255], starA: 0.55,
      neb1: [70, 90, 200], neb2: [150, 110, 255], nebA: 0.15,
      grid: [190, 220, 255], gridFront: 0.42, gridBack: 0.13, rim: 0.75,
      fill: ["rgba(150,190,255,0.12)", "rgba(40,40,90,0.30)", "rgba(90,90,170,0.10)", "rgba(150,170,255,0.06)"],
      gal: [[255, 255, 255], [190, 215, 255], [255, 236, 190], [255, 200, 230], [160, 230, 255]], galA: 1,
      flash: [[255, 255, 255, 0.95], [220, 240, 255, 0.7], [120, 170, 255, 0.18], [80, 120, 255, 0]], ray: [255, 255, 255],
      stars1: [200, 225, 255], discRim: [220, 240, 255], discGlow: [120, 200, 255],
      bhGlow: [255, 190, 110], robot: [22, 20, 44], line: [185, 162, 255], visor: [8, 12, 34], eye: [114, 228, 255],
      gold: [246, 198, 112], wood: [150, 110, 70], laser: [255, 92, 160], node: [225, 230, 255],
      shield: [200, 205, 230], body: [60, 64, 96], scope: [225, 230, 255], mid: [222, 226, 255]
    },
    light: {
      sky0: "#f4f4fb", sky1: "#e7e6f5", star: [90, 90, 150], starA: 0.35,
      neb1: [110, 140, 255], neb2: [150, 110, 255], nebA: 0.12,
      grid: [60, 70, 150], gridFront: 0.38, gridBack: 0.12, rim: 0.65,
      fill: ["rgba(90,120,230,0.14)", "rgba(60,60,140,0.10)", "rgba(110,110,200,0.06)", "rgba(110,130,230,0.05)"],
      gal: [[60, 70, 140], [70, 110, 200], [190, 120, 50], [170, 70, 140], [30, 130, 170]], galA: 0.9,
      flash: [[255, 255, 255, 1], [190, 215, 255, 0.85], [120, 150, 255, 0.28], [120, 150, 255, 0]], ray: [110, 140, 230],
      stars1: [120, 150, 230], discRim: [60, 70, 150], discGlow: [90, 140, 255],
      bhGlow: [230, 140, 50], robot: [250, 249, 255], line: [91, 55, 201], visor: [28, 30, 60], eye: [8, 126, 166],
      gold: [176, 120, 30], wood: [130, 90, 50], laser: [214, 51, 132], node: [60, 70, 150],
      shield: [150, 155, 190], body: [70, 74, 110], scope: [120, 125, 170], mid: [40, 40, 80]
    }
  };
  var P = PAL.dark;
  function readPalette() { P = root.getAttribute("data-theme") === "light" ? PAL.light : PAL.dark; }

  /* ---------------------------------------------------------------------------
     CMB texture: multi-octave value noise in a Planck-like colour map
     ------------------------------------------------------------------------ */
  var TEX = 320, tex = document.createElement("canvas"), texR = document.createElement("canvas");
  tex.width = tex.height = texR.width = texR.height = TEX;
  (function () {
    var g = tex.getContext("2d"), img = g.createImageData(TEX, TEX), d = img.data;
    function h(i, j, s) { var x = Math.sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453; return x - Math.floor(x); }
    function noise(x, y, s) {
      var i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
      var ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
      var a = h(i, j, s), b = h(i + 1, j, s), c = h(i, j + 1, s), e = h(i + 1, j + 1, s);
      return a + (b - a) * ux + (c - a) * uy + (a - b - c + e) * ux * uy;
    }
    var stops = [[0, [8, 18, 110]], [0.24, [24, 92, 205]], [0.4, [92, 192, 232]], [0.5, [236, 240, 222]],
      [0.6, [250, 214, 96]], [0.78, [236, 112, 40]], [1, [168, 22, 22]]];
    function cmap(v) {
      v = clamp(v, 0, 1);
      for (var k = 1; k < stops.length; k++) {
        if (v <= stops[k][0]) {
          var a = stops[k - 1], b = stops[k], t = (v - a[0]) / (b[0] - a[0]);
          return [a[1][0] + (b[1][0] - a[1][0]) * t, a[1][1] + (b[1][1] - a[1][1]) * t, a[1][2] + (b[1][2] - a[1][2]) * t];
        }
      }
      return stops[stops.length - 1][1];
    }
    var oct = [[5, 0.42], [10, 0.27], [20, 0.16], [40, 0.09], [80, 0.06]];
    for (var y = 0; y < TEX; y++) {
      for (var x = 0; x < TEX; x++) {
        var v = 0;
        for (var o = 0; o < oct.length; o++) { v += oct[o][1] * noise(x * oct[o][0] / TEX, y * oct[o][0] / TEX, o + 1); }
        var c = cmap(0.5 + (v - 0.5) * 2.1), p = (y * TEX + x) * 4;
        d[p] = c[0]; d[p + 1] = c[1]; d[p + 2] = c[2]; d[p + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);
  })();

  /* ---------------------------------------------------------------------------
     Simulation: inspiral, merger and ringdown on a 22 s loop. The waveform is
     kept in a ring buffer so every grid point can read its retarded time.
     ------------------------------------------------------------------------ */
  var DT = 1 / 60, CYCLE = 22, T_INSP = 16.5, W0 = TAU / 3.2, WMAX = W0 * Math.pow(0.015, -3 / 8);
  var NBUF = 960, bufA = new Float32Array(NBUF), bufP = new Float32Array(NBUF), head = 0;
  var S = { t: 2, psi: 0, w: W0, a: 1, amp: 0, stage: 0, flash: 0, time: 0 };
  function step() {
    S.t += DT; S.time += DT;
    if (S.t > CYCLE) { S.t -= CYCLE; }
    var t = S.t;
    if (t < T_INSP) {
      var tau = 1 - (t / T_INSP) * 0.985;
      S.w = W0 * Math.pow(tau, -3 / 8);
      S.a = Math.pow(W0 / S.w, 2 / 3);
      S.amp = Math.pow(S.w / WMAX, 0.35) * Math.min(1, t / 1.5);
      S.stage = t < T_INSP - 2.5 ? 0 : 1;
      S.flash = 0;
    } else {
      var tr = t - T_INSP;
      S.w = WMAX * 1.15; S.a = 0;
      S.amp = Math.exp(-tr / 0.9);
      S.stage = 2;
      S.flash = Math.exp(-tr / 0.35);
    }
    S.psi += S.w * DT;
    head = (head + 1) % NBUF;
    bufA[head] = S.amp; bufP[head] = 2 * S.psi;
  }
  function strain(d, th) {
    var lag = Math.round(d / L.c / DT);
    if (lag >= NBUF - 1) { return 0; }
    var k = (head - lag + NBUF) % NBUF;
    return bufA[k] * Math.cos(bufP[k] - 2 * th);
  }
  // Displace a point: a potential well around the binary plus the outgoing wave.
  function disp(x, y, out) {
    var dx = x - L.bx, dy = (y - L.by) / 0.8, d = Math.sqrt(dx * dx + dy * dy) + 1e-3;
    var ex = dx / d, ey = dy / d;
    var well = -L.well * Math.exp(-(d * d) / (L.sig * L.sig));
    var rip = L.rip * strain(d, Math.atan2(dy, dx)) / Math.sqrt(1 + d / L.sig);
    rip *= clamp((d - 0.4 * L.sig) / L.sig, 0, 1);
    out[0] = x + (well + rip) * ex;
    out[1] = y + (well + rip) * ey * 0.8;
  }

  /* ---------------------------------------------------------------------------
     Geometry and layout
     ------------------------------------------------------------------------ */
  var W = 0, H = 0, DPR = 1, L = {}, bg = document.createElement("canvas");
  function R(u) { return L.r0 + (L.r1 - L.r0) * (0.6 * (1 - Math.exp(-4.5 * u)) + 0.4 * Math.pow(u, 2.6)); }
  function X(u) { return L.xa + (L.xb - L.xa) * u; }
  function proj(u, ph, rho, out) {
    var r = R(u) * rho;
    out[0] = X(u) + L.kx * r * Math.sin(ph);
    out[1] = L.yc - r * Math.cos(ph);
  }
  var NR = 15, NL = 18, NS = 110, NP = 90, gal = [];
  (function () {
    var r = rng(7);
    for (var i = 0; i < 620; i++) {
      var u = 0.12 + 0.88 * Math.sqrt(r());
      gal.push({ u: u, ph: r() * TAU, rho: Math.sqrt(r()) * 0.93, s: 0.5 + r() * (0.8 + 2.2 * u),
        c: Math.floor(r() * 5), a: 0.35 + 0.6 * r(), spiral: r() < 0.04 * u, tw: r() * TAU });
    }
  })();

  function docTop(el) { return el.getBoundingClientRect().top + (window.pageYOffset || 0); }

  function layout() {
    W = window.innerWidth; H = window.innerHeight;
    DPR = Math.min(window.devicePixelRatio || 1, isHome ? 1.5 : 1);
    canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
    var top = headerEl ? headerEl.offsetHeight : 0;
    var wide = W >= 1000;
    var U = clamp(Math.min(W * 1.25, H * 1.5) / 58, 7.5, 19);
    L.U = U; L.kx = 0.4;
    if (isHome) {
      // Cinematic: the timeline fills the space above the intro and HUD card.
      var limit = H * 0.64;
      if (copyEl) { limit = Math.min(limit, docTop(copyEl) - 18); }
      if (wide && hudEl) { limit = Math.min(limit, docTop(hudEl) - 18); }
      var bandTop = top + (wide ? 0.11 : 0.09) * H;
      var bandBot = Math.max(limit, bandTop + 0.2 * H);
      L.yc = (bandTop + bandBot) / 2;
      L.r1 = (bandBot - bandTop) / 2;
      L.r0 = L.r1 * 0.5;
      L.xa = (wide ? 0.13 : 0.17) * W; L.xb = (wide ? 0.8 : 0.78) * W;
      L.rx = (wide ? 0.885 : 0.87) * W; L.ry = top + 0.035 * H + 2.4 * U;
      L.lisa = wide ? [0.895 * W, Math.min(bandBot - 1.5 * U, 0.6 * H)] : [0.9 * W, bandBot - 2.6 * U];
      L.sat = wide ? [0.045 * W + 2 * U, top + 0.11 * H] : [0.06 * W + 2 * U, bandTop - 0.5 * U];
    } else {
      // Inner pages: a smaller timeline on the right, beside the page title.
      L.yc = top + (wide ? 0.25 : 0.16) * H;
      L.r1 = (wide ? 0.14 : 0.09) * H; L.r0 = L.r1 * 0.5;
      L.xa = (wide ? 0.6 : 0.18) * W; L.xb = (wide ? 0.92 : 0.8) * W;
      L.rx = (wide ? 0.95 : 0.88) * W; L.ry = top + 0.02 * H + 2.4 * U;
      L.lisa = [(wide ? 0.66 : 0.5) * W, L.yc + L.r1 + 3 * U];
      L.sat = [L.xa - 3.5 * U, L.yc - L.r1 - 1.5 * U];
    }
    L.ub = 0.6;
    L.bx = X(L.ub); L.by = L.yc;
    L.sig = 0.32 * (L.xb - L.xa) * 0.42;
    L.well = 0.17 * L.r1; L.rip = 0.16 * L.r1;
    L.c = (L.xb - L.xa) / 3.2;
    L.sep = 0.4 * L.r1;
    L.bhR = clamp(0.09 * L.r1, 4, 1.1 * U);
    buildBackground();
  }

  function buildBackground() {
    bg.width = canvas.width; bg.height = canvas.height;
    var g = bg.getContext("2d");
    g.setTransform(DPR, 0, 0, DPR, 0, 0);
    var sky = g.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, P.sky0); sky.addColorStop(1, P.sky1);
    g.fillStyle = sky; g.fillRect(0, 0, W, H);
    var n1 = g.createRadialGradient(L.xa, L.yc, 0, L.xa, L.yc, 0.6 * Math.max(W, 600));
    n1.addColorStop(0, rgba(P.neb1, P.nebA)); n1.addColorStop(1, rgba(P.neb1, 0));
    g.fillStyle = n1; g.fillRect(0, 0, W, H);
    var n2 = g.createRadialGradient(L.rx, L.ry, 0, L.rx, L.ry, 0.4 * Math.max(W, 600));
    n2.addColorStop(0, rgba(P.neb2, P.nebA * 0.8)); n2.addColorStop(1, rgba(P.neb2, 0));
    g.fillStyle = n2; g.fillRect(0, 0, W, H);
    var r = rng(3);
    for (var i = 0; i < Math.round(W * H / 2600); i++) {
      g.fillStyle = rgba(P.star, 0.12 + P.starA * r() * r());
      var s = r() < 0.05 ? 1.6 : 0.9;
      g.fillRect(r() * W, r() * H, s, s);
    }
  }

  /* ---------------------------------------------------------------------------
     Drawing
     ------------------------------------------------------------------------ */
  var tmp = [0, 0], tmp2 = [0, 0];
  function strokePts(pts, col, a, w) {
    ctx.beginPath();
    for (var i = 0; i < pts.length; i += 2) { if (i) { ctx.lineTo(pts[i], pts[i + 1]); } else { ctx.moveTo(pts[i], pts[i + 1]); } }
    ctx.strokeStyle = rgba(col, a); ctx.lineWidth = w; ctx.stroke();
  }

  function drawFlash() {
    var fx = L.xa - 0.95 * L.r0, fy = L.yc, r = 1.5 * L.r0 * (1 + 0.04 * Math.sin(S.time * 1.7));
    var g = ctx.createRadialGradient(fx, fy, 0, fx, fy, r), f = P.flash;
    g.addColorStop(0, rgba(f[0], f[0][3])); g.addColorStop(0.12, rgba(f[1], f[1][3]));
    g.addColorStop(0.45, rgba(f[2], f[2][3])); g.addColorStop(1, rgba(f[3], 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(fx, fy, r, 0, TAU); ctx.fill();
    ctx.save(); ctx.translate(fx, fy);
    for (var k = 0; k < 12; k++) {
      var an = k * TAU / 12 + S.time * 0.03, len = r * (k % 2 ? 0.75 : 1.15);
      var lg = ctx.createLinearGradient(0, 0, Math.cos(an) * len, Math.sin(an) * len);
      lg.addColorStop(0, rgba(P.ray, 0.35)); lg.addColorStop(1, rgba(P.ray, 0));
      ctx.strokeStyle = lg; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(an) * len, Math.sin(an) * len); ctx.stroke();
    }
    ctx.restore();
    return [fx, fy];
  }

  function drawSilhouette() {
    var i, top = [], bot = [];
    for (i = 0; i <= NS; i++) {
      var u = i / NS;
      proj(u, 0, 1, tmp); disp(tmp[0], tmp[1], tmp2); top.push(tmp2[0], tmp2[1]);
      proj(u, Math.PI, 1, tmp); disp(tmp[0], tmp[1], tmp2); bot.push(tmp2[0], tmp2[1]);
    }
    ctx.beginPath();
    ctx.moveTo(top[0], top[1]);
    for (i = 2; i < top.length; i += 2) { ctx.lineTo(top[i], top[i + 1]); }
    for (i = bot.length - 2; i >= 0; i -= 2) { ctx.lineTo(bot[i], bot[i + 1]); }
    ctx.closePath();
    var g = ctx.createLinearGradient(L.xa, 0, L.xb, 0);
    g.addColorStop(0, P.fill[0]); g.addColorStop(0.15, P.fill[1]); g.addColorStop(0.5, P.fill[2]); g.addColorStop(1, P.fill[3]);
    ctx.fillStyle = g; ctx.fill();
    strokePts(top, P.grid, P.rim, 1.4);
    strokePts(bot, P.grid, P.rim, 1.4);
  }

  function drawFunnel(front) {
    var i, j, pts;
    for (j = 0; j < NL; j++) {
      var ph = j * TAU / NL + 0.5 * TAU / NL;
      if ((Math.sin(ph) > 0) !== front) { continue; }
      pts = [];
      for (i = 0; i <= NS; i++) { proj(i / NS, ph, 1, tmp); disp(tmp[0], tmp[1], tmp2); pts.push(tmp2[0], tmp2[1]); }
      strokePts(pts, P.grid, front ? P.gridFront : P.gridBack, front ? 1.05 : 0.8);
    }
    for (i = 1; i <= NR; i++) {
      var u = i / NR;
      pts = [];
      for (j = 0; j <= NP; j++) {
        proj(u, (front ? 0 : Math.PI) + j * Math.PI / NP, 1, tmp); disp(tmp[0], tmp[1], tmp2); pts.push(tmp2[0], tmp2[1]);
      }
      strokePts(pts, P.grid, front ? (i === NR ? P.rim : P.gridFront * 0.9) : P.gridBack, front ? 1.05 : 0.8);
    }
  }

  function drawFirstStars() {
    var x = X(0.1), r = R(0.1);
    ctx.save(); ctx.translate(x, L.yc); ctx.scale(L.kx * 0.9, 1);
    var g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
    g.addColorStop(0, rgba(P.stars1, 0.32)); g.addColorStop(0.7, rgba(P.stars1, 0.14)); g.addColorStop(1, rgba(P.stars1, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
    ctx.restore();
  }

  function drawGalaxies() {
    var scale = clamp(L.r1 / 190, 0.55, 1.2);
    for (var i = 0; i < gal.length; i++) {
      var q = gal[i], col = P.gal[q.c];
      proj(q.u, q.ph, q.rho, tmp); disp(tmp[0], tmp[1], tmp2);
      if (q.spiral) {
        var s = q.s * 3 * scale;
        ctx.save(); ctx.translate(tmp2[0], tmp2[1]); ctx.rotate(q.ph); ctx.scale(1, 0.45);
        var g = ctx.createRadialGradient(0, 0, 0, 0, 0, s);
        g.addColorStop(0, rgba(col, 0.9 * P.galA)); g.addColorStop(0.35, rgba(P.stars1, 0.35)); g.addColorStop(1, rgba(P.stars1, 0));
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, s, 0, TAU); ctx.fill();
        ctx.restore();
      } else {
        ctx.fillStyle = rgba(col, q.a * P.galA * (0.75 + 0.25 * Math.sin(S.time * 1.3 + q.tw)));
        ctx.beginPath(); ctx.arc(tmp2[0], tmp2[1], q.s * 0.75 * scale, 0, TAU); ctx.fill();
      }
    }
  }

  function drawDisc() {
    var rx = L.kx * L.r0 * 1.12, ry = L.r0, cx = L.xa, cy = L.yc;
    // the puppeteer slowly turns the last-scattering surface
    var rot = S.time * 0.04 + 0.06 * Math.sin(S.time * 0.55);
    var g = texR.getContext("2d");
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, TEX, TEX);
    g.translate(TEX / 2, TEX / 2); g.rotate(rot); g.drawImage(tex, -TEX / 2, -TEX / 2);
    var gl = ctx.createRadialGradient(cx, cy, ry * 0.6, cx, cy, ry * 1.5);
    gl.addColorStop(0, rgba(P.discGlow, 0.25)); gl.addColorStop(1, rgba(P.discGlow, 0));
    ctx.fillStyle = gl; ctx.beginPath(); ctx.ellipse(cx, cy, rx * 2.2, ry * 1.5, 0, 0, TAU); ctx.fill();
    ctx.save();
    ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU); ctx.clip();
    ctx.drawImage(texR, cx - rx, cy - ry, 2 * rx, 2 * ry);
    var sh = ctx.createLinearGradient(cx - rx, 0, cx + rx, 0);
    sh.addColorStop(0, "rgba(255,255,255,0.18)"); sh.addColorStop(0.5, "rgba(0,0,0,0)"); sh.addColorStop(1, "rgba(0,0,20,0.35)");
    ctx.fillStyle = sh; ctx.fillRect(cx - rx, cy - ry, 2 * rx, 2 * ry);
    ctx.restore();
    ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU);
    ctx.strokeStyle = rgba(P.discRim, 0.9); ctx.lineWidth = 1.6; ctx.stroke();
    return { x: cx, y: cy, rx: rx, ry: ry };
  }

  function drawNeck(f, disc) {
    for (var j = 0; j < NL; j++) {
      var ph = j * TAU / NL + 0.5 * TAU / NL;
      var x = disc.x + disc.rx * Math.sin(ph), y = disc.y - disc.ry * Math.cos(ph);
      var g = ctx.createLinearGradient(f[0], f[1], x, y);
      g.addColorStop(0, rgba(P.grid, 0)); g.addColorStop(1, rgba(P.grid, 0.45));
      ctx.strokeStyle = g; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(f[0] + 0.25 * (x - f[0]), f[1] + 0.25 * (y - f[1]));
      ctx.quadraticCurveTo(f[0] + 0.7 * (x - f[0]), y, x, y); ctx.stroke();
    }
  }

  var bh = [];
  function drawBinary() {
    var co = Math.cos(S.psi), si = Math.sin(S.psi), br = L.bhR;
    bh.length = 0;
    if (S.stage < 2) {
      var M = 1.7, sep = L.sep * S.a;
      bh.push({ x: L.bx + sep * 0.7 / M * co, y: L.by + sep * 0.7 / M * si * 0.42, r: br, z: si });
      bh.push({ x: L.bx - sep * 1.0 / M * co, y: L.by - sep * 1.0 / M * si * 0.42, r: br * 0.84, z: -si });
      bh.sort(function (a, b) { return a.z - b.z; });
    } else {
      bh.push({ x: L.bx, y: L.by, r: br * 1.25, z: 0 });
    }
    var gr = 5.5 * br;
    var gl = ctx.createRadialGradient(L.bx, L.by, 0, L.bx, L.by, gr);
    gl.addColorStop(0, rgba(P.bhGlow, 0.28 + 0.3 * S.amp)); gl.addColorStop(1, rgba(P.bhGlow, 0));
    ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(L.bx, L.by, gr, 0, TAU); ctx.fill();
    for (var i = 0; i < bh.length; i++) {
      var b = bh[i];
      var rg = ctx.createRadialGradient(b.x, b.y, b.r * 0.9, b.x, b.y, b.r * 2.1);
      rg.addColorStop(0, "rgba(255,210,140,0.95)"); rg.addColorStop(0.35, "rgba(255,150,60,0.45)"); rg.addColorStop(1, "rgba(255,120,40,0)");
      ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(b.x, b.y, b.r * 2.1, 0, TAU); ctx.fill();
      ctx.fillStyle = "#000"; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, TAU); ctx.fill();
    }
    if (S.flash > 0.01) {
      var fr = (2 + 9 * (1 - S.flash)) * br;
      var fg = ctx.createRadialGradient(L.bx, L.by, 0, L.bx, L.by, fr);
      fg.addColorStop(0, "rgba(255,255,255," + (0.9 * S.flash).toFixed(3) + ")"); fg.addColorStop(1, "rgba(180,220,255,0)");
      ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(L.bx, L.by, fr, 0, TAU); ctx.fill();
    }
  }

  function quad(x0, y0, x1, y1, sag) { return [x0, y0, (x0 + x1) / 2, (y0 + y1) / 2 + sag, x1, y1]; }
  function drawString(q, k) {
    var wob = Math.sin(S.time * 2.2 + k * 5) * 2;
    ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.quadraticCurveTo(q[2] + wob, q[3], q[4], q[5]);
    ctx.strokeStyle = rgba(P.gold, 0.75); ctx.lineWidth = 1.2; ctx.stroke();
    ctx.beginPath(); ctx.arc(q[4], q[5], 2, 0, TAU); ctx.fillStyle = rgba(P.gold, 0.85); ctx.fill();
  }
  function arm(x0, y0, x1, y1, bend) {
    var u = L.U, mx = (x0 + x1) / 2, my = (y0 + y1) / 2, dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy) || 1;
    var ex = mx - dy / d * bend * u, ey = my + dx / d * bend * u;
    ctx.lineCap = "round";
    ctx.strokeStyle = rgba(P.line, 1); ctx.lineWidth = 0.55 * u;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(ex, ey, x1, y1); ctx.stroke();
    ctx.strokeStyle = rgba(P.robot, 1); ctx.lineWidth = 0.32 * u; ctx.stroke();
    ctx.fillStyle = rgba(P.robot, 1); ctx.strokeStyle = rgba(P.line, 1); ctx.lineWidth = Math.max(1, 0.09 * u);
    ctx.beginPath(); ctx.arc(x1, y1, 0.36 * u, 0, TAU); ctx.fill(); ctx.stroke();
  }

  function drawPuppeteer(disc) {
    var u = L.U, t = S.time, hx = L.rx, hy = L.ry + Math.sin(t * 0.9) * 0.18 * u;
    var lw = Math.max(1, 0.09 * u);
    var ag = ctx.createRadialGradient(hx, hy + 1.6 * u, 0, hx, hy + 1.6 * u, 8 * u);
    ag.addColorStop(0, rgba(P.eye, 0.16)); ag.addColorStop(1, rgba(P.eye, 0));
    ctx.fillStyle = ag; ctx.beginPath(); ctx.arc(hx, hy + 1.6 * u, 8 * u, 0, TAU); ctx.fill();

    // control cross for the binary, turning with the orbit
    var bx = hx - 2.2 * u, by = hy + 5.6 * u + Math.sin(t * 0.9) * 0.18 * u;
    var co = Math.cos(S.psi), si = Math.sin(S.psi), L1 = 2.1 * u;
    var t1 = [bx + L1 * co, by - L1 * 0.35 * si], t2 = [bx - L1 * co, by + L1 * 0.35 * si];
    var s1 = [bx - 1.2 * u * si, by - 1.2 * u * 0.35 * co], s2 = [bx + 1.2 * u * si, by + 1.2 * u * 0.35 * co];
    var b1 = bh[0], b2 = bh.length > 1 ? bh[1] : bh[0];
    drawString(quad(t1[0], t1[1], b1.x, b1.y - b1.r, 10), 0);
    drawString(quad(t2[0], t2[1], b2.x, b2.y - b2.r, 10), 0.5);
    // long strings from the raised hand to the CMB disc: they turn the surface
    var lh = [hx - 4.4 * u, hy + 0.4 * u + Math.sin(t * 0.55) * 0.5 * u];
    var anchors = [[disc.x, disc.y - disc.ry], [disc.x + disc.rx * 0.78, disc.y - disc.ry * 0.62]];
    for (var k = 0; k < anchors.length; k++) {
      var len = Math.hypot(anchors[k][0] - lh[0], anchors[k][1] - lh[1]);
      drawString(quad(lh[0], lh[1], anchors[k][0], anchors[k][1], len * 0.05), 0.2 + k * 0.3);
      var pg = ctx.createRadialGradient(anchors[k][0], anchors[k][1], 0, anchors[k][0], anchors[k][1], 18);
      pg.addColorStop(0, rgba(P.gold, 0.5)); pg.addColorStop(1, rgba(P.gold, 0));
      ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(anchors[k][0], anchors[k][1], 18, 0, TAU); ctx.fill();
    }
    ctx.lineCap = "round"; ctx.strokeStyle = rgba(P.wood, 1);
    ctx.lineWidth = 0.28 * u; ctx.beginPath(); ctx.moveTo(t1[0], t1[1]); ctx.lineTo(t2[0], t2[1]); ctx.stroke();
    ctx.lineWidth = 0.22 * u; ctx.beginPath(); ctx.moveTo(s1[0], s1[1]); ctx.lineTo(s2[0], s2[1]); ctx.stroke();
    ctx.lineWidth = 0.2 * u; ctx.beginPath(); ctx.moveTo(bx, by - 1.1 * u); ctx.lineTo(bx, by + 0.2 * u); ctx.stroke();

    // body
    ctx.lineWidth = lw; ctx.strokeStyle = rgba(P.line, 1);
    var flick = 0.8 + 0.2 * Math.sin(t * 23) * Math.sin(t * 7.3);
    var tg = ctx.createRadialGradient(hx, hy + 4.1 * u, 0, hx, hy + 4.1 * u, 1.7 * u * flick);
    tg.addColorStop(0, rgba(P.eye, 0.55)); tg.addColorStop(1, rgba(P.eye, 0));
    ctx.fillStyle = tg; ctx.beginPath(); ctx.arc(hx, hy + 4.1 * u, 1.7 * u * flick, 0, TAU); ctx.fill();
    ctx.fillStyle = rgba(P.robot, 1);
    rr(ctx, hx - 1.3 * u, hy + 1.4 * u, 2.6 * u, 2.5 * u, 0.6 * u); ctx.fill(); ctx.stroke();
    var pulse = 0.35 + 0.65 * (0.5 + 0.5 * Math.cos(2 * S.psi)) * Math.max(0.25, S.amp);
    var cg = ctx.createRadialGradient(hx, hy + 2.45 * u, 0, hx, hy + 2.45 * u, u);
    cg.addColorStop(0, rgba(P.eye, 0.7 * pulse)); cg.addColorStop(1, rgba(P.eye, 0));
    ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(hx, hy + 2.45 * u, u, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(hx, hy + 2.45 * u, 0.34 * u, 0, TAU); ctx.fillStyle = rgba(P.eye, 0.5 + 0.5 * pulse); ctx.fill();
    ctx.fillStyle = rgba(P.robot, 1);
    rr(ctx, hx - 0.35 * u, hy + 1.0 * u, 0.7 * u, 0.45 * u, 0.12 * u); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(hx, hy - 1.05 * u); ctx.lineTo(hx + 0.2 * u, hy - 1.95 * u); ctx.stroke();
    var bl = 0.5 + 0.5 * Math.sin(t * 3.1);
    ctx.beginPath(); ctx.arc(hx + 0.2 * u, hy - 2.05 * u, 0.22 * u, 0, TAU); ctx.fillStyle = rgba(P.laser, 0.4 + 0.6 * bl); ctx.fill();
    ctx.fillStyle = rgba(P.robot, 1);
    rr(ctx, hx - 1.68 * u, hy - 0.38 * u, 0.3 * u, 0.76 * u, 0.12 * u); ctx.fill(); ctx.stroke();
    rr(ctx, hx + 1.38 * u, hy - 0.38 * u, 0.3 * u, 0.76 * u, 0.12 * u); ctx.fill(); ctx.stroke();
    rr(ctx, hx - 1.4 * u, hy - 1.05 * u, 2.8 * u, 2.1 * u, 0.55 * u); ctx.fill(); ctx.stroke();
    ctx.fillStyle = rgba(P.visor, 1);
    rr(ctx, hx - 1.1 * u, hy - 0.62 * u, 2.2 * u, 1.0 * u, 0.42 * u); ctx.fill();
    var blink = (t % 4.7) < 0.13 ? 0.12 : 1;
    for (var e = -1; e <= 1; e += 2) {
      var ex = hx + e * 0.45 * u - 0.15 * u, ey = hy - 0.08 * u;
      var eg = ctx.createRadialGradient(ex, ey, 0, ex, ey, 0.6 * u);
      eg.addColorStop(0, rgba(P.eye, 0.6)); eg.addColorStop(1, rgba(P.eye, 0));
      ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(ex, ey, 0.6 * u, 0, TAU); ctx.fill();
      ctx.fillStyle = rgba(P.eye, 1); ctx.beginPath(); ctx.ellipse(ex, ey, 0.2 * u, 0.2 * u * blink, 0, 0, TAU); ctx.fill();
    }
    ctx.beginPath(); ctx.arc(hx, hy + 0.42 * u, 0.36 * u, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.strokeStyle = rgba(P.line, 1); ctx.lineWidth = lw; ctx.stroke();
    arm(hx - 1.3 * u, hy + 1.85 * u, lh[0], lh[1], -0.8);
    arm(hx + 1.3 * u, hy + 1.85 * u, bx, by - 1.1 * u, -1.1);
  }

  function drawLISA() {
    var u = L.U, cx = L.lisa[0], cy = L.lisa[1], s = 2.4 * u, rot = S.time * 0.05;
    var d = Math.hypot(cx - L.bx, (cy - L.by) / 0.8), h = strain(d, Math.atan2((cy - L.by) / 0.8, cx - L.bx));
    var pts = [];
    for (var k = 0; k < 3; k++) {
      var a = rot + k * TAU / 3, f = 1 + 0.08 * h * Math.cos(2 * a);
      pts.push([cx + s * f * Math.cos(a), cy + s * f * Math.sin(a) * 0.7]);
    }
    // its view cone points at the binary, never at the puppeteer
    var ang = Math.atan2(L.by - cy, L.bx - cx), dl = Math.hypot(L.bx - cx, L.by - cy);
    var vg = ctx.createLinearGradient(cx, cy, L.bx, L.by);
    vg.addColorStop(0, rgba(P.laser, 0.1)); vg.addColorStop(1, rgba(P.laser, 0));
    ctx.fillStyle = vg; ctx.beginPath(); ctx.moveTo(cx, cy);
    ctx.lineTo(cx + dl * Math.cos(ang - 0.08), cy + dl * Math.sin(ang - 0.08));
    ctx.lineTo(cx + dl * Math.cos(ang + 0.08), cy + dl * Math.sin(ang + 0.08)); ctx.closePath(); ctx.fill();
    ctx.setLineDash([4, 4]); ctx.lineDashOffset = -S.time * 20;
    ctx.strokeStyle = rgba(P.laser, 0.75); ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); ctx.lineTo(pts[1][0], pts[1][1]); ctx.lineTo(pts[2][0], pts[2][1]); ctx.closePath(); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = rgba(P.node, 1);
    for (k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(pts[k][0], pts[k][1], 0.35 * u, 0, TAU); ctx.fill(); }
  }

  function drawSatellite(disc) {
    var u = L.U, x = L.sat[0], y = L.sat[1];
    var ang = Math.atan2(disc.y - y, disc.x - x), dl = Math.hypot(disc.x - x, disc.y - y) * 0.92;
    var cg = ctx.createLinearGradient(x, y, disc.x, disc.y);
    cg.addColorStop(0, rgba(P.eye, 0.18)); cg.addColorStop(1, rgba(P.eye, 0.02));
    ctx.fillStyle = cg; ctx.beginPath(); ctx.moveTo(x, y);
    ctx.lineTo(x + dl * Math.cos(ang - 0.12), y + dl * Math.sin(ang - 0.12));
    ctx.lineTo(x + dl * Math.cos(ang + 0.12), y + dl * Math.sin(ang + 0.12)); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang - Math.PI / 2);
    ctx.fillStyle = rgba(P.shield, 0.9);
    ctx.beginPath(); ctx.ellipse(0, -1.4 * u, 2.4 * u, 0.5 * u, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = rgba(P.body, 1); rr(ctx, -0.8 * u, -1.2 * u, 1.6 * u, 1.6 * u, 0.25 * u); ctx.fill();
    ctx.fillStyle = rgba(P.scope, 1); ctx.beginPath(); ctx.moveTo(-0.5 * u, 0.4 * u); ctx.lineTo(0.5 * u, 0.4 * u);
    ctx.lineTo(0.8 * u, 1.5 * u); ctx.lineTo(-0.8 * u, 1.5 * u); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function draw() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(bg, 0, 0);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    var f = drawFlash();
    drawSilhouette();
    drawFunnel(false);
    drawFirstStars();
    drawGalaxies();
    var disc = drawDisc();
    drawNeck(f, disc);
    drawBinary();
    drawFunnel(true);
    drawLISA();
    drawSatellite(disc);
    drawPuppeteer(disc);
    drawHud();
  }

  /* ---------------------------------------------------------------------------
     HUD: phase pills and the strain trace "recorded by LISA"
     ------------------------------------------------------------------------ */
  var traceEl = document.getElementById("cosmosTrace"), tctx = traceEl && traceEl.getContext ? traceEl.getContext("2d") : null;
  var phaseEls = document.querySelectorAll("[data-cosmos-phase]"), lastStage = -1;
  function drawHud() {
    if (S.stage !== lastStage) {
      lastStage = S.stage;
      for (var i = 0; i < phaseEls.length; i++) {
        phaseEls[i].classList.toggle("is-on", +phaseEls[i].getAttribute("data-cosmos-phase") === S.stage);
      }
    }
    if (!tctx) { return; }
    var w = traceEl.clientWidth, h = traceEl.clientHeight, td = Math.min(window.devicePixelRatio || 1, 2);
    if (!w || !h) { return; }
    if (traceEl.width !== Math.round(w * td)) { traceEl.width = Math.round(w * td); traceEl.height = Math.round(h * td); }
    tctx.setTransform(td, 0, 0, td, 0, 0); tctx.clearRect(0, 0, w, h);
    tctx.strokeStyle = rgba(P.mid, 0.18); tctx.lineWidth = 1;
    tctx.beginPath(); tctx.moveTo(0, h / 2); tctx.lineTo(w, h / 2); tctx.stroke();
    tctx.beginPath();
    var n = 300;
    for (var k = 0; k < n; k++) {
      var idx = (head - (n - 1 - k) + NBUF) % NBUF;
      var yv = h / 2 - bufA[idx] * Math.cos(bufP[idx]) * h * 0.42;
      if (k) { tctx.lineTo(k / (n - 1) * w, yv); } else { tctx.moveTo(0, yv); }
    }
    tctx.strokeStyle = rgba(P.laser, 0.95); tctx.lineWidth = 1.4; tctx.stroke();
  }

  /* ---------------------------------------------------------------------------
     Animation loop, pause control, reduced motion, theme and resize
     ------------------------------------------------------------------------ */
  var raf = 0, lastNow = 0, acc = 0;
  var stored = null;
  try { stored = window.localStorage.getItem("cosmos-motion"); } catch (e) {}
  var paused = stored ? stored === "paused" : reduceMQ.matches;

  function fastMode() {
    if (!isHome || !stageEl) { return false; }
    return stageEl.getBoundingClientRect().bottom > H * 0.25;
  }
  function frame(now) {
    raf = window.requestAnimationFrame(frame);
    var minGap = fastMode() ? 0 : 1000 / 30 - 2;
    if (lastNow && now - lastNow < minGap) { return; }
    var dt = lastNow ? Math.min(0.1, (now - lastNow) / 1000) : DT;
    lastNow = now;
    acc += dt;
    var n = 0;
    while (acc >= DT && n++ < 8) { step(); acc -= DT; }
    draw();
  }
  function start() { if (!raf) { lastNow = 0; acc = 0; raf = window.requestAnimationFrame(frame); } }
  function stop() { if (raf) { window.cancelAnimationFrame(raf); raf = 0; } }

  var toggles = document.querySelectorAll("[data-cosmos-toggle]");
  function syncToggles() {
    root.classList.toggle("cosmos-paused", paused);
    for (var i = 0; i < toggles.length; i++) {
      var b = toggles[i];
      b.hidden = false;
      b.classList.toggle("is-paused", paused);
      b.setAttribute("aria-label", paused ? "Play background animation" : "Pause background animation");
      var lab = b.querySelector("[data-cosmos-label]");
      if (lab) { lab.textContent = paused ? "Play" : "Pause"; }
    }
  }
  function setPaused(p, remember) {
    paused = p;
    if (remember) { try { window.localStorage.setItem("cosmos-motion", p ? "paused" : "play"); } catch (e) {} }
    syncToggles();
    if (p) { stop(); draw(); } else { start(); }
  }
  for (var ti = 0; ti < toggles.length; ti++) {
    toggles[ti].addEventListener("click", function () { setPaused(!paused, true); });
  }
  var onReduce = function () { if (!stored) { setPaused(reduceMQ.matches, false); } };
  if (reduceMQ.addEventListener) { reduceMQ.addEventListener("change", onReduce); }
  else if (reduceMQ.addListener) { reduceMQ.addListener(onReduce); }

  var resizeT = 0, lastW = 0, lastH = 0;
  window.addEventListener("resize", function () {
    window.clearTimeout(resizeT);
    resizeT = window.setTimeout(function () {
      // phones resize the viewport when the address bar hides; ignore small height changes
      if (window.innerWidth === lastW && Math.abs(window.innerHeight - lastH) < 120) { return; }
      lastW = window.innerWidth; lastH = window.innerHeight;
      layout(); draw();
    }, 120);
  });
  if (window.MutationObserver) {
    new MutationObserver(function () { readPalette(); buildBackground(); draw(); })
      .observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  }

  // Start mid-inspiral, with waves already running through the funnel.
  readPalette();
  for (var w = 0; w < (paused ? 14.6 : 9) / DT; w++) { step(); }
  layout();
  lastW = W; lastH = H;
  root.classList.add("has-cosmos");
  syncToggles();
  draw();
  if (!paused) { start(); }
})();
