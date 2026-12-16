/* Theme toggle. The site always opens dark; the toggle switches to light.
   Without JavaScript the site stays dark and the button stays hidden.
   The choice lasts for this browser session only, so every new visit is dark. */
(function () {
  "use strict";
  var root = document.documentElement;
  var button = document.querySelector(".theme-toggle");
  if (!button) { return; }
  function current() {
    return root.getAttribute("data-theme") === "light" ? "light" : "dark";
  }
  function sync() {
    var isDark = current() === "dark";
    button.setAttribute("aria-pressed", isDark ? "true" : "false");
    button.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
    button.querySelector(".theme-toggle__label").textContent = isDark ? "Light" : "Dark";
  }
  button.addEventListener("click", function () {
    var next = current() === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try { window.sessionStorage.setItem("theme", next); } catch (e) {}
    sync();
  });
  button.hidden = false;
  sync();
})();

/* Header: more opaque once the page scrolls; on narrow screens the nav
   folds into a menu button. Without JavaScript the nav stays visible. */
(function () {
  "use strict";
  var header = document.querySelector("[data-header]");
  if (!header) { return; }
  function onScroll() { header.classList.toggle("is-scrolled", window.scrollY > 12); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  var btn = header.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (!btn || !nav) { return; }
  function setOpen(open) {
    header.classList.toggle("nav-open", open);
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  btn.hidden = false;
  btn.addEventListener("click", function () { setOpen(!header.classList.contains("nav-open")); });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) { setOpen(false); } });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && header.classList.contains("nav-open")) { setOpen(false); btn.focus(); }
  });
})();

/* Shared helper: report which of a list of targets is currently being read. */
function watchActive(targets, onChange) {
  "use strict";
  if (!("IntersectionObserver" in window) || !targets.length) { return; }
  var visible = {};
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { visible[e.target.id] = e.isIntersecting; });
    var active = null;
    for (var i = 0; i < targets.length; i++) { if (visible[targets[i].id]) { active = targets[i].id; break; } }
    if (active) { onChange(active); }
  }, { rootMargin: "-30% 0px -55% 0px" });
  targets.forEach(function (t) { io.observe(t); });
}

/* Home: a rail of module markers on wide screens, shown once past the hero. */
(function () {
  "use strict";
  var rail = document.querySelector("[data-rail-nav]");
  if (!rail) { return; }
  var mods = Array.prototype.slice.call(document.querySelectorAll("[data-rail][id]"));
  if (!mods.length) { return; }
  var ol = document.createElement("ol");
  mods.forEach(function (m, i) {
    var li = document.createElement("li");
    var a = document.createElement("a");
    a.href = "#" + m.id;
    a.innerHTML = '<span class="rail__dot" aria-hidden="true"></span><span class="rail__label"></span>';
    a.querySelector(".rail__label").textContent = (i < 9 ? "0" : "") + (i + 1) + " " + m.getAttribute("data-rail");
    li.appendChild(a);
    ol.appendChild(li);
  });
  rail.appendChild(ol);
  rail.hidden = false;
  var links = rail.querySelectorAll("a");
  watchActive(mods, function (id) {
    Array.prototype.forEach.call(links, function (a) {
      var on = a.getAttribute("href") === "#" + id;
      a.classList.toggle("is-active", on);
      if (on) { a.setAttribute("aria-current", "true"); } else { a.removeAttribute("aria-current"); }
    });
  });
  var stage = document.querySelector(".stage");
  function onScroll() {
    var past = !stage || stage.getBoundingClientRect().bottom < window.innerHeight * 0.5;
    rail.classList.toggle("is-visible", past);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
})();

/* Inner pages: an "On this page" index built from the sheet's headings. */
(function () {
  "use strict";
  var toc = document.querySelector("[data-doc-toc]");
  var sheet = document.querySelector(".doc-sheet");
  if (!toc || !sheet) { return; }
  var heads = Array.prototype.filter.call(sheet.querySelectorAll("h2[id]"), function (h) {
    return !h.classList.contains("visually-hidden") && !h.closest("details");
  });
  if (heads.length < 3) { return; }
  var title = document.createElement("p");
  title.className = "doc-toc__title";
  title.textContent = "On this page";
  var ol = document.createElement("ol");
  heads.forEach(function (h, i) {
    var li = document.createElement("li");
    var a = document.createElement("a");
    a.href = "#" + h.id;
    var n = document.createElement("span");
    n.className = "doc-toc__n";
    n.textContent = (i < 9 ? "0" : "") + (i + 1);
    var t = document.createElement("span");
    t.textContent = h.getAttribute("data-toc") || h.textContent.replace(/\s+\d+$/, "").trim();
    a.appendChild(n);
    a.appendChild(t);
    li.appendChild(a);
    ol.appendChild(li);
  });
  toc.appendChild(title);
  toc.appendChild(ol);
  toc.hidden = false;
  toc.parentNode.classList.add("doc--toc");
  var links = toc.querySelectorAll("a");
  watchActive(heads, function (id) {
    Array.prototype.forEach.call(links, function (a) { a.classList.toggle("is-active", a.getAttribute("href") === "#" + id); });
  });
})();

/* Cards: a soft spotlight that follows the pointer. */
(function () {
  "use strict";
  if (window.matchMedia && !window.matchMedia("(hover: hover)").matches) { return; }
  var cards = document.querySelectorAll(".result-card, .theme-card, .soft");
  Array.prototype.forEach.call(cards, function (c) {
    c.classList.add("spot");
    c.addEventListener("pointermove", function (e) {
      var r = c.getBoundingClientRect();
      c.style.setProperty("--mx", (e.clientX - r.left) + "px");
      c.style.setProperty("--my", (e.clientY - r.top) + "px");
    });
  });
})();

/* Reveal-on-scroll for modules and cards. Content stays visible without
   JavaScript, without IntersectionObserver, and under reduced motion. */
(function () {
  "use strict";
  if (!("IntersectionObserver" in window)) { return; }
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { return; }
  var els = document.querySelectorAll(".result-card, .theme-card, .doc-sheet .project, .doc-sheet .pub-group, .doc-sheet .cv-section, .doc-sheet .direction, .talk");
  if (!els.length) { return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
    });
  }, { rootMargin: "0px 0px -6% 0px", threshold: 0.04 });
  var vh = window.innerHeight;
  Array.prototype.forEach.call(els, function (el) {
    if (el.getBoundingClientRect().top < vh) { return; } // already on screen: no flash
    el.classList.add("reveal");
    io.observe(el);
  });
})();
