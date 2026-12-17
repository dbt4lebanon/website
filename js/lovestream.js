/* LoveStream: a row of human figures whose hearts are joined by one red string */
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
  svg.setAttribute("aria-label", "A row of people whose hearts are connected by a single red string");

  function el(name, attrs, parent) {
    var n = document.createElementNS(NS, name);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }

  // Definitions: glow for the string and hearts
  var defs = el("defs", {}, svg);
  var glow = el("filter", { id: "glow", x: "-50%", y: "-50%", width: "200%", height: "200%" }, defs);
  el("feGaussianBlur", { stdDeviation: "4", result: "b" }, glow);
  var merge = el("feMerge", {}, glow);
  el("feMergeNode", { in: "b" }, merge);
  el("feMergeNode", { in: "SourceGraphic" }, merge);
  var grad = el("linearGradient", { id: "body", x1: "0", y1: "0", x2: "0", y2: "1" }, defs);
  el("stop", { offset: "0", "stop-color": "#ffffff", "stop-opacity": ".22" }, grad);
  el("stop", { offset: "1", "stop-color": "#ffffff", "stop-opacity": ".06" }, grad);

  // People: scale (height), so the row mixes adults, teens and children
  var scales = [1, .82, 1.06, .7, .96, 1.1, .88, 1.02, .74, .98, 1.04];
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

  scales.forEach(function (s, i) {
    var x = gap * (i + 1);
    var h = 250 * s;            // figure height
    var top = GROUND - h;
    var headR = 21 * s;
    var g = el("g", { class: "person" }, people);

    // head
    el("circle", { cx: x, cy: top + headR, r: headR, fill: "url(#body)", stroke: "rgba(255,255,255,.4)", "stroke-width": 1.5 }, g);
    // torso
    var sh = top + headR * 2 + 8 * s;       // shoulder line
    var hip = top + h * .58;
    var w = 34 * s;
    el("path", {
      d: "M" + (x - w) + " " + (sh + 14 * s) +
         " Q" + (x - w) + " " + sh + " " + (x - w + 14 * s) + " " + sh +
         " L" + (x + w - 14 * s) + " " + sh +
         " Q" + (x + w) + " " + sh + " " + (x + w) + " " + (sh + 14 * s) +
         " L" + (x + w * .78) + " " + hip + " L" + (x - w * .78) + " " + hip + "Z",
      fill: "url(#body)", stroke: "rgba(255,255,255,.4)", "stroke-width": 1.5
    }, g);
    // legs
    var lw = 11 * s;
    el("rect", { x: x - w * .62, y: hip - 2, width: lw * 1.6, height: GROUND - hip, rx: lw * .8, fill: "url(#body)", stroke: "rgba(255,255,255,.3)", "stroke-width": 1.2 }, g);
    el("rect", { x: x + w * .62 - lw * 1.6, y: hip - 2, width: lw * 1.6, height: GROUND - hip, rx: lw * .8, fill: "url(#body)", stroke: "rgba(255,255,255,.3)", "stroke-width": 1.2 }, g);
    // arms, angled slightly outward toward the neighbours
    var armLen = h * .36;
    el("path", { d: "M" + (x - w + 4) + " " + (sh + 10 * s) + " L" + (x - w - 14 * s) + " " + (sh + armLen), stroke: "rgba(255,255,255,.35)", "stroke-width": 13 * s, "stroke-linecap": "round", fill: "none" }, g);
    el("path", { d: "M" + (x + w - 4) + " " + (sh + 10 * s) + " L" + (x + w + 14 * s) + " " + (sh + armLen), stroke: "rgba(255,255,255,.35)", "stroke-width": 13 * s, "stroke-linecap": "round", fill: "none" }, g);

    // heart on the chest, a little left of centre
    var hx = x - 6 * s, hy = sh + 30 * s;
    hearts.push({ x: hx, y: hy, s: s });
    // drawn at the origin inside a translated group, so the heartbeat scales around its centre
    var hg = el("g", { transform: "translate(" + hx + " " + hy + ")" }, heartLayer);
    var hp = el("path", { d: heartPath(0, 0, 1.15 * s), fill: "#ff3b4e", filter: "url(#glow)" }, hg);
    if (!reduceMotion) {
      el("animateTransform", {
        attributeName: "transform", type: "scale",
        values: "1;1.18;1;1.1;1", dur: "1.6s", begin: (i * 0.12) + "s", repeatCount: "indefinite"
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
    el("circle", { cx: h.x, cy: h.y, r: 13 * h.s, fill: "none", stroke: "#ff3b4e", "stroke-width": 1.6, "stroke-opacity": .8 }, stringLayer);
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
