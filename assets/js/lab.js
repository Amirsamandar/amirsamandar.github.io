/* Detectability lab (home page, section 04).
   Known signal in Gaussian noise: the log-likelihood ratio ln L is Gaussian
   with mean -D under H0 and +D under H1, variance 2D in both, where D is the
   KL divergence. A global false-positive rate alpha over N independent places
   gives a per-place rate 1 - (1 - alpha)^(1/N) (Sidak). The detection
   probability is then Phi(sqrt(2D) - z), with z the one-sided threshold.
   Illustrative only; no libraries, no network. */
(function () {
  "use strict";
  var form = document.getElementById("labForm");
  var canvas = document.getElementById("labCanvas");
  if (!form || !canvas || !canvas.getContext) { return; }
  var ctx = canvas.getContext("2d");
  var elD = document.getElementById("labD");
  var elN = document.getElementById("labN");
  var outD = document.getElementById("labDout");
  var outN = document.getElementById("labNout");
  var outP = document.getElementById("labP");
  var outE = document.getElementById("labE");

  // Standard normal CDF (erfc via Numerical Recipes erfcc fit, relative error < 1.2e-7).
  function erfc(x) {
    var z = Math.abs(x), t = 1 / (1 + 0.5 * z);
    var r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 +
      t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 +
      t * (-0.82215223 + t * 0.17087277)))))))));
    return x >= 0 ? r : 2 - r;
  }
  function Phi(x) { return 0.5 * erfc(-x / Math.SQRT2); }
  // Inverse normal CDF (Acklam), refined with one Halley step.
  function invPhi(p) {
    var a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.3577518672690, -30.66479806614716, 2.506628277459239];
    var b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572];
    var c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
    var d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
    var q, r, x;
    if (p < 0.02425) {
      q = Math.sqrt(-2 * Math.log(p));
      x = (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
    } else if (p > 1 - 0.02425) {
      q = Math.sqrt(-2 * Math.log(1 - p));
      x = -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
    } else {
      q = p - 0.5; r = q * q;
      x = (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
    }
    var e = Phi(x) - p, u = e * Math.sqrt(2 * Math.PI) * Math.exp(x * x / 2);
    return x - u / (1 + x * u / 2);
  }

  function readD() { return 0.1 * Math.pow(500, +elD.value / 100); }      // 0.1 ... 50
  function readN() { return Math.round(Math.pow(10, +elN.value / 10)); }   // 1 ... 10^4
  function readA() {
    var r = form.querySelector('input[name="labA"]:checked');
    return r ? +r.value : 0.00135;
  }
  function fmtD(D) { return D < 1 ? D.toFixed(2) : D < 10 ? D.toFixed(1) : D.toFixed(0); }
  function fmtP(p) {
    if (p >= 0.9995) { return "> 99.9%"; }
    if (p < 0.001) { return "< 0.1%"; }
    return (100 * p).toFixed(p < 0.1 ? 1 : 0) + "%";
  }

  function css(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || "#888"; }
  function alpha(col, a) {
    var cv = document.createElement("canvas").getContext("2d");
    cv.fillStyle = col;
    var h = cv.fillStyle; // normalized #rrggbb or rgba()
    if (h.charAt(0) === "#") {
      return "rgba(" + parseInt(h.substr(1, 2), 16) + "," + parseInt(h.substr(3, 2), 16) + "," + parseInt(h.substr(5, 2), 16) + "," + a + ")";
    }
    return h.replace(/rgba?\(([^,]+),([^,]+),([^,)]+).*\)/, "rgba($1,$2,$3," + a + ")");
  }

  function draw(D, t) {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = canvas.clientWidth, H = canvas.clientHeight;
    if (!W || !H) { return; }
    if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    var cH0 = css("--accent"), cH1 = css("--accent-2"), cT = css("--gold"), cM = css("--muted"), cL = css("--line-2");
    var s = Math.sqrt(2 * D);
    var x0 = Math.min(-D - 3.6 * s, t - s), x1 = Math.max(D + 3.6 * s, t + s);
    var pad = { l: 8, r: 8, t: 14, b: 24 };
    var pw = W - pad.l - pad.r, ph = H - pad.t - pad.b;
    var peak = 1 / (s * Math.sqrt(2 * Math.PI));
    function X(v) { return pad.l + (v - x0) / (x1 - x0) * pw; }
    function Y(p) { return pad.t + ph - p / peak * ph * 0.92; }
    function pdf(v, m) { var z = (v - m) / s; return peak * Math.exp(-0.5 * z * z); }

    // axis and ticks
    ctx.strokeStyle = cL; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(pad.l, pad.t + ph + 0.5); ctx.lineTo(W - pad.r, pad.t + ph + 0.5); ctx.stroke();
    ctx.fillStyle = cM; ctx.font = "11px ui-monospace, SFMono-Regular, Menlo, monospace"; ctx.textAlign = "center";
    var span = x1 - x0, step = Math.pow(10, Math.floor(Math.log(span / 4) / Math.LN10));
    if (span / step > 10) { step *= 5; } else if (span / step > 5) { step *= 2; }
    for (var v = Math.ceil(x0 / step) * step; v <= x1; v += step) {
      var xv = X(v);
      ctx.fillRect(Math.round(xv), pad.t + ph, 1, 4);
      ctx.fillText(Math.abs(v) < 1e-9 ? "0" : String(+v.toPrecision(3)), xv, H - 6);
    }

    var N = 220;
    function curve(m, col, from) {
      // filled tail beyond the threshold
      ctx.beginPath();
      var started = false;
      for (var i = 0; i <= N; i++) {
        var xv = x0 + (x1 - x0) * i / N;
        if (xv < from) { continue; }
        if (!started) { ctx.moveTo(X(from), Y(0)); ctx.lineTo(X(from), Y(pdf(from, m))); started = true; }
        ctx.lineTo(X(xv), Y(pdf(xv, m)));
      }
      if (started) { ctx.lineTo(X(x1), Y(0)); ctx.closePath(); ctx.fillStyle = alpha(col, 0.32); ctx.fill(); }
      // whole curve, lightly filled, then stroked
      ctx.beginPath();
      ctx.moveTo(X(x0), Y(0));
      for (var j = 0; j <= N; j++) { var xw = x0 + (x1 - x0) * j / N; ctx.lineTo(X(xw), Y(pdf(xw, m))); }
      ctx.lineTo(X(x1), Y(0));
      ctx.fillStyle = alpha(col, 0.08); ctx.fill();
      ctx.beginPath();
      for (var k = 0; k <= N; k++) { var xk = x0 + (x1 - x0) * k / N; if (k) { ctx.lineTo(X(xk), Y(pdf(xk, m))); } else { ctx.moveTo(X(xk), Y(pdf(xk, m))); } }
      ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke();
    }
    curve(-D, cH0, t);
    curve(D, cH1, t);

    // threshold
    var xt = X(t);
    ctx.strokeStyle = cT; ctx.lineWidth = 2; ctx.setLineDash([5, 4]);
    ctx.beginPath(); ctx.moveTo(xt, pad.t - 4); ctx.lineTo(xt, pad.t + ph); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = cT; ctx.textAlign = xt > W - 90 ? "right" : "left";
    ctx.fillText("detect →", xt + (xt > W - 90 ? -6 : 6), pad.t + 6);
  }

  var frame = 0;
  function update() {
    frame = 0;
    var D = readD(), Nn = readN(), A = readA();
    var aLocal = Nn > 1 ? -Math.expm1(Math.log1p(-A) / Nn) : A;
    var z = -invPhi(aLocal);
    var s = Math.sqrt(2 * D);
    var t = -D + s * z;
    var P = Phi(s - z);
    outD.textContent = fmtD(D);
    outN.textContent = Nn.toLocaleString("en-US");
    outP.textContent = fmtP(P);
    outE.textContent = "+" + fmtD(D);
    elD.setAttribute("aria-valuetext", "D = " + fmtD(D));
    elN.setAttribute("aria-valuetext", Nn.toLocaleString("en-US") + " places");
    draw(D, t);
  }
  function schedule() { if (!frame) { frame = requestAnimationFrame(update); } }

  form.addEventListener("input", schedule);
  form.addEventListener("change", schedule);
  form.addEventListener("submit", function (e) { e.preventDefault(); });
  window.addEventListener("resize", schedule);
  new MutationObserver(schedule).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  update();
})();
