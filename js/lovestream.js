/* LoveStream: a row of cardboard cutout figures whose hearts are joined by one red string */
(function () {
  "use strict";
  var svg = document.getElementById("strings");
  if (!svg) return;

  var NS = "http://www.w3.org/2000/svg";
  var W = 1200, H = 440, GROUND = 400;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  svg.setAttribute("viewBox", "0 0 " + W + " " + H);
  svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", "A row of cardboard cutout figures whose hearts are connected by a single red string");

  function el(name, attrs, parent) {
    var n = document.createElementNS(NS, name);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }

  // Definitions: glow for the string and hearts, kraft-paper texture for the cutouts
  var defs = el("defs", {}, svg);
  var glow = el("filter", { id: "glow", x: "-50%", y: "-50%", width: "200%", height: "200%" }, defs);
  el("feGaussianBlur", { stdDeviation: "4", result: "b" }, glow);
  var merge = el("feMerge", {}, glow);
  el("feMergeNode", { in: "b" }, merge);
  el("feMergeNode", { in: "SourceGraphic" }, merge);

  // Fibrous cardboard: fine noise multiplied into the fill, clipped to the shape
  var kraft = el("filter", { id: "kraft", x: "0", y: "0", width: "100%", height: "100%" }, defs);
  el("feTurbulence", { type: "fractalNoise", baseFrequency: "0.9 0.35", numOctaves: "3", seed: "7", result: "noise" }, kraft);
  el("feColorMatrix", { in: "noise", type: "matrix", values: "0 0 0 0 0.45  0 0 0 0 0.32  0 0 0 0 0.2  0 0 0 0.55 0", result: "fibres" }, kraft);
  el("feComposite", { in: "fibres", in2: "SourceGraphic", operator: "in", result: "fibresIn" }, kraft);
  el("feBlend", { in: "fibresIn", in2: "SourceGraphic", mode: "multiply" }, kraft);

  var ground = el("radialGradient", { id: "shadow" }, defs);
  el("stop", { offset: "0", "stop-color": "#000", "stop-opacity": ".45" }, ground);
  el("stop", { offset: "1", "stop-color": "#000", "stop-opacity": "0" }, ground);

  // Cutouts: height and a slight lean for each, so the row feels hand-placed
  var scales = [1, .82, 1.06, .7, .96, 1.1, .88, 1.02, .74, .98, 1.04];
  var tilts = [-2, 1.5, -1, 2.5, -1.5, 0.5, 2, -2.5, 1, -0.5, 1.8];
  var tones = ["#c99a68", "#c08f5e", "#d1a575", "#bd8b5a", "#c99a68", "#c4945f"];
  var n = scales.length;
  var gap = W / (n + 1);
  var hearts = [];

  var people = el("g", {}, svg);
  var heartLayer = el("g", {}, svg);
  var stringLayer = el("g", {}, svg);

  function heartPath(cx, cy, s) {
    // A small heart centred at cx, cy
    return "M" + cx + " " + (cy + 7 * s) +
      " C" + (cx - 12 * s) + " " + (cy - 1 * s) + " " + (cx - 9 * s) + " " + (cy - 11 * s) + " " + cx + " " + (cy - 5 * s) +
      " C" + (cx + 9 * s) + " " + (cy - 11 * s) + " " + (cx + 12 * s) + " " + (cy - 1 * s) + " " + cx + " " + (cy + 7 * s) + "Z";
  }

  // Rotate a point around the cutout's base, to find where its heart ends up
  function rotate(px, py, cx, cy, deg) {
    var r = deg * Math.PI / 180, dx = px - cx, dy = py - cy;
    return { x: cx + dx * Math.cos(r) - dy * Math.sin(r), y: cy + dx * Math.sin(r) + dy * Math.cos(r) };
  }

  scales.forEach(function (s, i) {
    var x = gap * (i + 1);
    var h = 240 * s;                 // cutout height
    var top = GROUND - h;
    var headR = 24 * s;
    var w = 40 * s;                  // half-width of the body
    var bodyTop = top + headR * 2 + 7 * s;

    // One abstract silhouette: a round head over an arch, flat at the bottom
    var shape =
      "M" + (x - w) + " " + GROUND +
      " L" + (x - w) + " " + (bodyTop + w) +
      " A" + w + " " + w + " 0 0 1 " + (x + w) + " " + (bodyTop + w) +
      " L" + (x + w) + " " + GROUND + "Z" +
      " M" + (x - headR) + " " + (top + headR) +
      " a" + headR + " " + headR + " 0 1 0 " + (headR * 2) + " 0" +
      " a" + headR + " " + headR + " 0 1 0 " + (-headR * 2) + " 0Z";

    el("ellipse", { cx: x, cy: GROUND + 2, rx: w * 1.5, ry: 9 * s, fill: "url(#shadow)" }, people);
    var g = el("g", { transform: "rotate(" + tilts[i] + " " + x + " " + GROUND + ")" }, people);
    // the board's thickness, seen as a darker edge behind the face
    el("path", { d: shape, fill: "#6e4c2c", transform: "translate(3.5 2.5)" }, g);
    el("path", { d: shape, fill: tones[i % tones.length], filter: "url(#kraft)" }, g);
    el("path", { d: shape, fill: "none", stroke: "#8a6239", "stroke-width": 1.2, "stroke-opacity": .7 }, g);

    // where the heart sits on the chest, after the lean
    var hp0 = rotate(x, bodyTop + w * .9, x, GROUND, tilts[i]);
    hearts.push({ x: hp0.x, y: hp0.y, s: s });
    // drawn at the origin inside a translated group, so the heartbeat scales around its centre
    var hg = el("g", { transform: "translate(" + hp0.x + " " + hp0.y + ")" }, heartLayer);
    var hp = el("path", { d: heartPath(0, 0, 1.25 * s), fill: "#e02a3c" }, hg);
    if (!reduceMotion) {
      el("animateTransform", {
        attributeName: "transform", type: "scale",
        values: "1;1.15;1;1.08;1", dur: "1.6s", begin: (i * 0.12) + "s", repeatCount: "indefinite"
      }, hp);
    }
  });

  // The red string: enters from the left edge, sags between hearts, leaves at the right edge
  var d = "M0 " + (hearts[0].y + 30);
  var prev = { x: 0, y: hearts[0].y + 30 };
  hearts.concat([{ x: W, y: hearts[n - 1].y + 30 }]).forEach(function (p) {
    var mx = (prev.x + p.x) / 2;
    var my = Math.max(prev.y, p.y) + 38;
    d += " Q" + mx + " " + my + " " + p.x + " " + p.y;
    prev = p;
  });

  var halo = el("path", { d: d, fill: "none", stroke: "#ff3b4e", "stroke-width": 6, "stroke-opacity": .25, filter: "url(#glow)" }, stringLayer);
  var str = el("path", { d: d, fill: "none", stroke: "#ff3b4e", "stroke-width": 2.6, "stroke-linecap": "round" }, stringLayer);
  // knots: a small loop around each heart
  hearts.forEach(function (h) {
    el("circle", { cx: h.x, cy: h.y, r: 3 * h.s, fill: "#ff3b4e" }, stringLayer);
  });

  if (!reduceMotion) {
    // draw the string in when it scrolls into view
    var len = str.getTotalLength();
    [str, halo].forEach(function (p) {
      p.style.strokeDasharray = len;
      p.style.strokeDashoffset = len;
      p.style.transition = "stroke-dashoffset 3.2s ease-in-out";
    });
    var drawn = false;
    function draw() {
      if (drawn) return;
      drawn = true;
      [str, halo].forEach(function (p) { p.style.strokeDashoffset = 0; });
      // a pulse of light that travels along the string, like love flowing from person to person
      setTimeout(function () {
        var pulse = el("circle", { r: 6, fill: "#ffd1d6", filter: "url(#glow)" }, stringLayer);
        var mo = el("animateMotion", { dur: "6s", repeatCount: "indefinite", path: d }, pulse);
        mo.beginElement && mo.beginElement();
      }, 3200);
    }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es, o) {
        if (es[0].isIntersecting) { draw(); o.disconnect(); }
      }, { threshold: .3 }).observe(svg);
    } else { draw(); }
  }
})();
