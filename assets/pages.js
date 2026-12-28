// Draws each project page exactly as laid out in the Figma portfolio (1440px screen, 1312px content column).
(function () {
  "use strict";
  var F = window.FIGMA, IMG = F.img;
  var WEIGHT = { "Regular": 400, "Medium": 500, "Semi Bold": 600, "Bold": 700 };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var u = function (n) { return "calc(var(--u)*" + +n.toFixed(3) + ")"; };
  var rgba = function (hex, a) {
    var n = parseInt(hex.slice(1), 16);
    return "rgba(" + (n >> 16) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")";
  };

  // one picture filling its box, cropped the way Figma crops it: [width share, height share, left, top]
  function picture(hash, crop, fit, full, alt) {
    var m = IMG[hash], css;
    if (crop) {
      var a = crop[0], d = crop[1];
      css = "position:absolute;object-fit:fill;max-width:none;width:" + (100 / a) + "%;height:" + (100 / d) + "%;left:" + (-crop[2] / a * 100) + "%;top:" + (-crop[3] / d * 100) + "%";
    } else css = "width:100%;height:100%;object-fit:" + (fit ? "contain" : "cover");
    return '<img src="' + (full ? m.f : m.t) + '" alt="' + esc(alt || "") + '" loading="lazy" draggable="false" style="' + css + '">';
  }

  function canvas(p, title) {
    var W = 1312;
    var pct = function (v, of) { return +(v / of * 100).toFixed(4) + "%"; };
    var box = function (x, y, w, h) {
      return "left:" + pct(x - 64, W) + ";top:" + pct(y - p.top, p.h) + ";width:max(1px," + pct(w, W) + ");height:max(1px," + pct(h, p.h) + ")";
    };
    var sections = {};
    p.items.forEach(function (it) { if (it[0] === "T" && it[5][0][1] >= 30) sections[it[5][0][0]] = 1; });

    var html = p.items.map(function (it) {
      var kind = it[0], x = it[1], y = it[2], w = it[3], h = it[4];
      if (kind === "I") {
        var hash = it[5], at = p.images.indexOf(hash), radius = it[6] ? ";border-radius:" + u(it[6]) : "";
        var inner = picture(hash, it[7], it[8], w > 500, at < 0 ? "" : title + " — image " + (at + 1));
        return at < 0 ? '<div class="fg-el fg-clear" style="' + box(x, y, w, h) + radius + '">' + inner + "</div>"
          : '<button class="fg-el fg-i" data-i="' + at + '" aria-label="View image ' + (at + 1) + '" style="' + box(x, y, w, h) + radius + '">' + inner + "</button>";
      }
      if (kind === "V") {
        var clip = "assets/video/" + it[5];
        return '<button class="fg-el fg-v" aria-label="Invitation video: turn sound on or off" style="' + box(x, y, w, h) + '">' +
          '<video src="' + clip + '.mp4" poster="' + clip + '.jpg" muted loop playsinline preload="metadata"></video><span aria-hidden="true">Sound off</span></button>';
      }
      if (kind === "R") {
        var fill = it[5], alpha = it[6], rad = it[7], stroke = it[8], sw = it[9], so = it[10];
        var css = box(x, y, w, h) + (fill ? ";background:" + rgba(fill, alpha) : "") +
          (rad ? ";border-radius:" + (rad > 500 ? "999px" : u(rad)) : "") +
          (stroke ? ";border:max(1px," + u(sw) + ") solid " + rgba(stroke, so) : "");
        // a pill that names a section further down jumps to it
        var label = rad > 500 && p.items.filter(function (t) { return t[0] === "T" && t[1] >= x && t[1] < x + w && t[2] >= y && t[2] < y + h; })[0];
        if (label && sections[label[5][0][0]]) return '<button class="fg-el fg-chip" data-jump="' + esc(label[5][0][0]) + '" aria-label="Go to ' + esc(label[5][0][0]) + '" style="' + css + '"></button>';
        return '<div class="fg-el" style="' + css + '"></div>';
      }
      if (kind === "P") {
        return '<svg class="fg-el" viewBox="0 0 ' + w + " " + h + '" preserveAspectRatio="none" aria-hidden="true" style="' + box(x, y, w, h) + ';overflow:visible"><path fill="' + rgba(it[5], it[6]) + '" d="' + it[7] + '"/></svg>';
      }
      // text
      var segs = it[5], align = it[6], opacity = it[7], auto = it[8], first = segs[0];
      var line = first[5] ? u(first[5]) : (first[4] === "Libre Caslon Display" ? "normal" : "1.21");
      var style = "left:" + pct(x - 64, W) + ";top:" + pct(y - p.top, p.h) + ";font-size:" + u(first[1]) + ";line-height:" + line +
        (auto && align === "L" ? ";white-space:pre" : ";white-space:pre-wrap;width:" + pct(w + 2, W)) +
        (align === "C" ? ";text-align:center" : align === "R" ? ";text-align:right" : "") + (opacity < 1 ? ";opacity:" + opacity : "");
      var spans = segs.map(function (s) {
        return '<span style="font-size:' + u(s[1]) + ";font-weight:" + (WEIGHT[s[2]] || 400) + ";color:" + s[3] +
          (s[4] ? ";font-family:'" + s[4] + "',serif" : "") + (s[6] ? ";letter-spacing:" + u(s[6]) : "") + '">' + esc(s[0]) + "</span>";
      }).join("");
      var heading = first[1] >= 30 ? ' data-sec="' + esc(first[0]) + '"' : "";
      return '<div class="fg-el fg-t"' + heading + ' style="' + style + '">' + spans + "</div>";
    }).join("");
    return '<div class="fg" style="aspect-ratio:' + W + "/" + p.h + '">' + html + "</div>";
  }

  // full-screen photo with the title sliding up, as on the Figma project pages
  function hero(p, title, sub, role) {
    var h = p.hero;
    return '<div class="fg-hero"><img src="' + IMG[h[0]].f + '" alt="" style="object-position:' + h[1] + "% " + h[2] + '%">' +
      '<div class="fg-hero-txt"><p class="mask"><span class="t">' + esc(title) + '</span></p><p class="s">' + esc(sub) + "</p>" +
      '<p class="r"><span>' + esc(role) + "</span><em>NARC STUDIO</em></p></div></div>";
  }

  window.FGView = { canvas: canvas, hero: hero, picture: picture };
})();
