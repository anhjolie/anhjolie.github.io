// Category chips, sliding project strip, "All Projects" view and skill cards, as in the Figma portfolio.
(function () {
  "use strict";
  var S = window.SITE, UX = window.UX, IMG = window.IMG;
  var $ = function (s) { return document.querySelector(s); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var by = {};
  window.PROJECTS.forEach(function (p) { by[p.slug] = p; });

  function tile(slug, big) {
    var p = by[slug], im = p.images[p.cover] || p.images[0];
    return '<a class="tile' + (big ? " big" : "") + (slug === "branding" ? " logo" : "") + '" href="#project/' + slug + '" data-open="' + slug + '">' +
      '<span class="ph">' + (big && slug === "tonny-show" ? p.images.slice(1, 4) : [im]).map(function (m) {
        return '<img src="' + (big ? m.f : m.t) + '" alt="' + esc(p.title) + '" loading="lazy">';
      }).join("") + "</span>" +
      '<span class="meta"><span><b>' + esc(p.title) + "</b><small>" + esc(p.sub) + "</small></span>" +
      '<span><b>' + esc(p.role) + '</b><em>NARC STUDIO</em></span></span></a>';
  }

  /* ── category pop-ups ── */
  var cat = $("#cat"), all = $("#all");
  function lock() { document.documentElement.style.overflow = cat.open || all.open || $("#proj").open ? "hidden" : ""; }
  $("#filters").innerHTML = UX.categories.map(function (c, i) { return '<button data-cat="' + i + '">' + esc(c[0]) + "</button>"; }).join("");
  $("#filters").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    var c = UX.categories[+b.dataset.cat];
    $("#catTitle").textContent = c[0];
    $("#catList").innerHTML = c[1].map(function (s) { return tile(s); }).join("");
    $("#catList").dataset.n = c[1].length;
    cat.showModal(); lock();
  });
  $("#catClose").addEventListener("click", function () { cat.close(); });
  cat.addEventListener("click", function (e) { if (e.target === cat) cat.close(); });
  cat.addEventListener("close", lock);

  /* ── all projects ── */
  $("#allList").innerHTML = UX.groups.map(function (g, n) {
    var hero = n === 0 || n === 1 || n === 4;
    return '<section class="group"><div class="group-head"><h3>0' + (n + 1) + " — " + esc(g[0]) + "</h3><p>" + esc(g[1]) + "</p></div>" +
      '<div class="group-grid">' + g[2].map(function (s, i) { return tile(s, hero && i === 0); }).join("") + "</div></section>";
  }).join("");
  $("#moreBtn").addEventListener("click", function () { all.showModal(); all.scrollTop = 0; lock(); });
  $("#allBack").addEventListener("click", function () { all.close(); });
  all.addEventListener("close", lock);
  $("#proj").addEventListener("close", lock);

  /* ── sliding strip: moves on its own, stops under the pointer, can be dragged ── */
  var strip = $("#strip"), rail = $("#rail");
  var cards = UX.featured.map(function (f) {
    var p = by[f[0]];
    return '<a class="slide" href="#project/' + p.slug + '" data-open="' + p.slug + '" draggable="false">' +
      '<span class="shot">' + f[1].map(function (im) { return '<img src="' + (f[1].length === 1 ? im.f : im.t) + '" alt="" draggable="false">'; }).join("") +
      '<span class="count">' + p.images.length + (p.slug === "labid" ? " screens" : " images") + "</span></span>" +
      "<h3>" + esc(p.title) + '</h3><p class="cat">' + esc(f[2]) + "</p></a>";
  }).join("");
  rail.innerHTML = cards + cards + cards;

  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var x = 0, goal = null, over = false, drag = null, moved = false, last = 0;
  function set() { var w = rail.scrollWidth / 3; return w || 1; }
  function step() { var s = rail.querySelector(".slide"); return s.offsetWidth + 20; }
  function draw() {
    var w = set();
    while (x <= -2 * w) { x += w; if (goal !== null) goal += w; if (drag) drag.from += w; }
    while (x > -w) { x -= w; if (goal !== null) goal -= w; if (drag) drag.from -= w; }
    rail.style.transform = "translate3d(" + x + "px,0,0)";
  }
  function frame(t) {
    var dt = Math.min(50, t - last || 16); last = t;
    if (goal !== null) {
      x += (goal - x) * (1 - Math.exp(-dt / 110));
      if (Math.abs(goal - x) < .5) { x = goal; goal = null; }
      draw();
    } else if (!over && !drag && !calm && !document.querySelector("dialog[open]")) {
      x -= dt * .04; draw();
    }
    requestAnimationFrame(frame);
  }
  strip.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") over = true; });
  strip.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") over = false; });
  // keyboard focus pauses it too; focus left behind by a click must not
  strip.addEventListener("focusin", function (e) { if (e.target.matches(":focus-visible")) over = true; });
  strip.addEventListener("focusout", function () { over = false; });
  strip.addEventListener("pointerdown", function (e) { if (e.button) return; goal = null; moved = false; drag = { at: e.clientX, from: x }; });
  addEventListener("pointermove", function (e) {
    if (!drag) return;
    var d = e.clientX - drag.at;
    if (Math.abs(d) > 6) moved = true;
    if (moved) { x = drag.from + d; draw(); }
  });
  addEventListener("pointerup", function () { drag = null; });
  addEventListener("pointercancel", function () { drag = null; });
  strip.addEventListener("click", function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  $("#prevCard").addEventListener("click", function () { goal = (goal === null ? x : goal) + step(); });
  $("#nextCard").addEventListener("click", function () { goal = (goal === null ? x : goal) - step(); });
  requestAnimationFrame(frame);

  /* ── skill cards: the one under the pointer opens wide ── */
  var list = Array.prototype.slice.call(document.querySelectorAll("#expertise .card-x")), on = 0;
  function open(i) { on = (i + list.length) % list.length; list.forEach(function (c, k) { c.classList.toggle("on", k === on); }); }
  list.forEach(function (c, i) {
    c.addEventListener("pointerenter", function () { open(i); });
    c.addEventListener("focus", function () { open(i); });
  });
  $("#prevSkill").addEventListener("click", function () { open(on - 1); });
  $("#nextSkill").addEventListener("click", function () { open(on + 1); });
  open(0);

  /* ── contact block inside About ── */
  var rows = [];
  if (S.phone) rows.push(["Phone", "tel:" + S.phone.replace(/\s/g, ""), S.phone]);
  if (S.email) rows.push(["Email", "mailto:" + S.email, S.email]);
  if (S.behance) rows.push(["Behance", S.behance, S.behance.replace(/^https?:\/\/(www\.)?/, "")]);
  $("#aboutContact").innerHTML = rows.map(function (r) {
    return "<dt>" + r[0] + '</dt><dd><a href="' + esc(r[1]) + '" target="_blank" rel="noopener">' + esc(r[2]) + "</a></dd>";
  }).join("");
})();
