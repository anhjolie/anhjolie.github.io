(function () {
  "use strict";
  document.documentElement.classList.add("js");

  var S = window.SITE, P = window.PROJECTS, C = window.CATEGORIES;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var bySlug = {}; P.forEach(function (p) { bySlug[p.slug] = p; });
  var cover = function (p) { return p.images[p.cover]; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var INITIAL = 6;

  /* ── personal details from config ── */
  document.title = S.name + " — Web & Graphic Designer";
  var copy = "© " + S.name + " " + S.year;
  $("#copy").textContent = copy; $("#footName").textContent = copy;
  // giant hero title: one block per line, © after the last one
  $("#wordmark").innerHTML = S.heroLines.map(function (l, i) {
    return '<span class="ln">' + esc(l) + (i === S.heroLines.length - 1 ? '<span class="c">©</span>' : "") + "</span>";
  }).join("");
  $("#wordmark").setAttribute("aria-label", "I’m " + S.name);
  $("#bigWord").innerHTML = '<span>' + esc(S.footWord) + '</span>';
  var aboutName = $("#aboutName"); if (aboutName) aboutName.textContent = S.name;
  var aboutNick = $("#aboutNick"); if (aboutNick) aboutNick.textContent = S.nickname;
  var mail = $("#mailBtn");
  if (S.email) { mail.hidden = false; mail.href = "mailto:" + S.email; mail.textContent = S.email; }
  var soc = [];
  if (S.instagram) soc.push(["Instagram", S.instagram]);
  if (S.behance) soc.push(["Behance", S.behance]);
  $("#socials").innerHTML = soc.map(function (s) { return '<li><a href="' + esc(s[1]) + '" target="_blank" rel="noopener">' + esc(s[0]) + "</a></li>"; }).join("");

  /* ── brands: typographic list ── */
  $("#clients").innerHTML = S.brands.map(function (b) {
    return bySlug[b[1]] ? '<a href="#project/' + b[1] + '" data-open="' + b[1] + '">' + esc(b[0]) + "</a>" : "<span>" + esc(b[0]) + "</span>";
  }).join("");

  /* ── expertise: four cards, each opening its page ── */
  var view = window.FGView;
  function cardPicture(e) {
    if (e.cover) return '<div class="pic">' + view.picture(e.cover, 0, false, true, "") + "</div>";
    var c = e.comp;
    var boxes = c.boxes.map(function (b) {
      return '<span style="left:' + (b[1] / c.w * 100) + "%;top:" + (b[2] / c.h * 100) + "%;width:" + (b[3] / c.w * 100) + "%;height:" + (b[4] / c.h * 100) + '%">' + view.picture(b[0], 0, false, b[3] > 180, "") + "</span>";
    }).join("");
    var welcome = !c.welcome ? "" : '<svg viewBox="0 0 616 616" aria-hidden="true"><rect width="616" height="616" fill="#000" opacity=".2"/><g fill="#fff" font-family="Instrument Sans, sans-serif" font-weight="500">' +
      '<text x="96" y="37" font-size="17">.studios</text><text x="24" y="236" font-size="11">(Welcome)</text><text x="22" y="288" font-size="48">Welcome to</text><text x="150" y="340" font-size="48">LABID.studios</text></g></svg>';
    return '<div class="pic"><div class="comp" style="aspect-ratio:' + c.w + "/" + c.h + '">' + boxes + welcome + "</div></div>";
  }
  $("#expertise").innerHTML = S.expertise.map(function (e) {
    return '<a class="card-x reveal" href="#project/' + e.open + '" data-open="' + e.open + '">' + cardPicture(e) +
      '<div class="txt"><p class="short">' + esc(e.short) + "</p><h3>" + esc(e.t) + "</h3><p>" + esc(e.d) + '</p><span class="more-link">View selected work →</span></div></a>';
  }).join("");

  /* ── scroll reveal + nav spy ── */
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -8% 0px", threshold: .06 }) : null;
  function observe() { $$(".reveal:not(.in)").forEach(function (el) { io ? io.observe(el) : el.classList.add("in"); }); }

  var links = $$("#pill a"), spyIds = ["top", "work", "about", "contact"];
  function spy() {
    var y = window.scrollY + window.innerHeight * .35, cur = "top";
    spyIds.forEach(function (id) { var el = document.getElementById(id); if (el && el.offsetTop <= y) cur = id; });
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4) cur = "contact";
    links.forEach(function (a) { a.classList.toggle("active", a.dataset.s === cur); });
  }
  addEventListener("scroll", spy, { passive: true }); spy();

  /* ── project dialog ── */
  var dlg = $("#proj"), cur = null, pushed = false, wide = matchMedia("(min-width: 961px)");
  function openProject(slug, pushHash) {
    var p = bySlug[slug]; if (!p) return;
    cur = p;
    var page = p.page, full = wide.matches;
    dlg.classList.toggle("fg-on", full);
    dlg.classList.toggle("has-hero", full && !!page.hero);
    $("#projTags").textContent = p.tags.join(" · ");
    $("#projTitle").textContent = p.title;
    $("#projBlurb").textContent = p.blurb;
    $("#fgHero").innerHTML = full && page.hero ? view.hero(page, p.title, p.sub, p.role) : "";
    $("#gal").className = full ? "fg-wrap" : "gal";
    $("#gal").innerHTML = full ? view.canvas(page, p.title) : p.images.map(function (im, i) {
      return '<button class="g-item" data-i="' + i + '" aria-label="View image ' + (i + 1) + '"><img src="' + im.t + '" width="' + im.w + '" height="' + im.h + '" alt="' + esc(p.title) + " — image " + (i + 1) + '" loading="lazy"></button>';
    }).join("");
    var prev = bySlug[page.prev], next = bySlug[page.next];
    $("#projNav").innerHTML = '<button data-open="' + prev.slug + '"><small>← Previous</small><b>' + esc(prev.title) + '</b></button><button data-open="' + next.slug + '"><small>Next →</small><b>' + esc(next.title) + "</b></button>";
    watchVideos();
    if (!dlg.open) { dlg.showModal(); document.documentElement.style.overflow = "hidden"; }
    dlg.scrollTop = 0;
    if (pushHash !== false) {
      // first open pushes a history entry (so the browser Back button closes the project);
      // moving between projects inside the dialog just replaces it
      if (location.hash.indexOf("#project/") === 0) history.replaceState({ proj: 1 }, "", "#project/" + slug);
      else { history.pushState({ proj: 1 }, "", "#project/" + slug); pushed = true; }
    }
  }
  dlg.addEventListener("close", function () {
    document.documentElement.style.overflow = "";
    cur = null;
    if (location.hash.indexOf("#project/") === 0) {
      if (pushed) history.back();                       // return to exactly where the visitor was
      else history.replaceState(null, "", location.pathname + location.search);
    }
    pushed = false;
  });
  $("#projBack").addEventListener("click", function () { if (dlg.open) dlg.close(); });
  document.addEventListener("click", function (e) {
    var o = e.target.closest("[data-open]");
    if (o) { e.preventDefault(); openProject(o.dataset.open); }
  });
  $("#gal").addEventListener("click", function (e) {
    var b = e.target.closest("[data-i]"); if (b) return openViewer(+b.dataset.i);
    var j = e.target.closest("[data-jump]");
    if (j) {
      var to = Array.prototype.filter.call($("#gal").querySelectorAll("[data-sec]"), function (el) { return el.dataset.sec === j.dataset.jump; })[0];
      if (to) dlg.scrollTo({ top: dlg.scrollTop + to.getBoundingClientRect().top - 96, behavior: "smooth" });
    }
  });

  /* ── menu inside the project and All Projects pages: close them, then go to the section ── */
  $$(".pill-in a").forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      pushed = false;
      history.replaceState(null, "", location.pathname + location.search);
      $$("dialog[open]").forEach(function (d) { d.close(); });
      document.documentElement.style.overflow = "";
      if (a.dataset.go === "top") scrollTo({ top: 0, behavior: "smooth" });
      else document.getElementById(a.dataset.go).scrollIntoView({ behavior: "smooth" });
    });
  });

  /* ── video: silent while on screen, sound only after a click ── */
  var seen = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) e.target.play().catch(function () {});
      else { quiet(e.target); e.target.pause(); }
    });
  }, { root: dlg, threshold: .35 }) : null;
  function quiet(v) { v.muted = true; v.parentNode.querySelector("span").textContent = "Sound off"; }
  function watchVideos() {
    if (seen) seen.disconnect();
    $$("#gal video").forEach(function (v) { v.muted = true; if (seen) seen.observe(v); });
  }
  $("#gal").addEventListener("click", function (e) {
    var b = e.target.closest(".fg-v"); if (!b) return;
    var v = b.querySelector("video");
    v.muted = !v.muted;
    b.querySelector("span").textContent = v.muted ? "Sound off" : "Sound on";
    v.play().catch(function () {});
  });
  dlg.addEventListener("close", function () { $$("#gal video").forEach(function (v) { quiet(v); v.pause(); }); });

  /* ── image viewer ── */
  var vw = $("#viewer"), vi = 0;
  function showV() {
    var im = cur.images[vi];
    $("#vImg").src = im.f; $("#vImg").alt = cur.title + " — image " + (vi + 1);
    $("#vCount").textContent = (vi + 1) + " / " + cur.images.length;
    [1, -1].forEach(function (d) { (new Image()).src = cur.images[(vi + d + cur.images.length) % cur.images.length].f; });
  }
  function openViewer(i) { vi = i; showV(); if (!vw.open) vw.showModal(); }
  function step(d) { vi = (vi + d + cur.images.length) % cur.images.length; showV(); }
  $("#vClose").addEventListener("click", function () { vw.close(); });
  $("#vPrev").addEventListener("click", function () { step(-1); });
  $("#vNext").addEventListener("click", function () { step(1); });
  vw.addEventListener("click", function (e) { if (e.target === vw) vw.close(); });
  vw.addEventListener("keydown", function (e) { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); });
  var tx = 0;
  vw.addEventListener("touchstart", function (e) { tx = e.changedTouches[0].clientX; }, { passive: true });
  vw.addEventListener("touchend", function (e) { var dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1); });

  /* ── deep link ── */
  function fromHash() {
    var m = location.hash.match(/^#project\/([\w-]+)/);
    if (m && bySlug[m[1]]) openProject(m[1], false);
  }
  addEventListener("popstate", function () {
    if (location.hash.indexOf("#project/") === 0) fromHash();
    else if (dlg.open) { pushed = false; dlg.close(); }   // browser Back closes the project
  });

  observe(); fromHash();
})();
