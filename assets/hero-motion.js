// Scroll-driven first screen: the name fades, the portrait slides left, the intro lights up word by word.
(function () {
  var $ = function (s) { return document.querySelector(s); };
  var track = $(".hero-track"), hero = $(".hero"), name = $(".wm"), cutout = $(".cutout"),
      read = $(".hero-read"), tick = $(".hero-tick"), bar = $(".hero-tick i"), bio = $("#heroBio");
  var sides = [$(".hero-l"), $(".hero-r"), $(".hero-foot")];

  bio.innerHTML = bio.textContent.trim().split(/\s+/).map(function (w) { return "<span>" + w + "</span>"; }).join(" ");
  var words = Array.prototype.slice.call(bio.children);

  // timeline, as a share of the scroll travel
  var MOVE_END = .55, NAME_OUT = .3, TEXT_IN = .35, READ_FROM = .45;
  var clamp = function (v) { return Math.min(1, Math.max(0, v)); };
  var part = function (p, from, len) { return clamp((p - from) / len); };
  var outCubic = function (t) { return 1 - Math.pow(1 - t, 3); };
  var outQuad = function (t) { return 1 - Math.pow(1 - t, 2); };

  var desktop = matchMedia("(min-width: 961px) and (prefers-reduced-motion: no-preference)");
  var shown = 0, last = 0, running = false;

  function target() {
    var travel = track.offsetHeight - hero.offsetHeight;
    return travel > 0 ? clamp((window.scrollY - track.offsetTop) / travel) : 0;
  }

  function draw(p) {
    var move = outCubic(clamp(p / MOVE_END));
    cutout.style.transform = "translateX(calc(-50% - " + (.22 * hero.offsetWidth * move) + "px)) scale(" + (1 - .22 * move) + ")";
    name.style.transform = "translateY(" + (-70 * move) + "px)";
    name.style.opacity = 1 - Math.pow(clamp(p / NAME_OUT), 2);

    var out = clamp(p / .16);
    sides.forEach(function (s) {
      s.style.opacity = 1 - out;
      s.style.transform = "translateY(" + (-40 * out) + "px)";
      s.style.visibility = out === 1 ? "hidden" : "";
    });

    var enter = outQuad(part(p, TEXT_IN, .1));
    read.style.opacity = enter;
    read.style.transform = "translateY(" + (28 * (1 - enter)) + "px)";

    var lit = part(p, READ_FROM, .48) * words.length;
    words.forEach(function (w, i) { w.style.opacity = .28 + .72 * clamp(lit - i); });

    tick.style.opacity = part(p, TEXT_IN, .2);
    bar.style.transform = "scaleX(" + p + ")";
  }

  // ease toward the scroll position (0.15s) so mouse-wheel steps do not look jumpy
  function frame(now) {
    var dt = last ? Math.min(.05, (now - last) / 1000) : 1 / 60;
    last = now;
    var goal = target();
    shown += (goal - shown) * (1 - Math.exp(-dt / .15));
    if (Math.abs(goal - shown) < .0005) shown = goal;
    draw(shown);
    if (shown !== goal && desktop.matches) requestAnimationFrame(frame); else { last = 0; running = false; }
  }
  function wake() {
    if (desktop.matches && !running) { running = true; requestAnimationFrame(frame); }
  }

  function setup() {
    document.documentElement.classList.toggle("motion", desktop.matches);
    if (desktop.matches) { shown = target(); draw(shown); return; }
    [cutout, name, read, tick].concat(sides).forEach(function (el) { el.removeAttribute("style"); });
  }

  addEventListener("scroll", wake, { passive: true });
  addEventListener("resize", function () { if (desktop.matches) { draw(shown); wake(); } });
  desktop.addEventListener("change", setup);
  setup();
})();
