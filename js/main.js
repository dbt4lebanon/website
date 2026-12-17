/* DBT4Lebanon — shared scripts */
(function () {
  "use strict";

  /* Mobile navigation */
  var toggle = document.querySelector(".nav-toggle");
  var links = document.querySelector(".nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Hero video: hide the element if the file is missing so the gradient shows */
  document.querySelectorAll(".hero video").forEach(function (v) {
    v.addEventListener("error", function () { v.style.display = "none"; }, true);
    var src = v.querySelector("source");
    if (src) src.addEventListener("error", function () { v.style.display = "none"; });
    if (reduceMotion) { v.removeAttribute("autoplay"); v.pause(); }
  });

  /* Reveal on scroll + animated counters */
  function animateCount(el) {
    var target = parseInt(el.getAttribute("data-count"), 10) || 0;
    var suffix = el.getAttribute("data-suffix") || "";
    if (reduceMotion) { el.textContent = target.toLocaleString() + suffix; return; }
    var start = null, dur = 2200;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased).toLocaleString() + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  var observed = document.querySelectorAll(".reveal, [data-count]");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        if (e.target.hasAttribute("data-count")) animateCount(e.target);
        e.target.classList.add("in");
        io.unobserve(e.target);
      });
    }, { threshold: 0.2 });
    observed.forEach(function (el) { io.observe(el); });
  } else {
    observed.forEach(function (el) {
      el.classList.add("in");
      if (el.hasAttribute("data-count")) animateCount(el);
    });
  }

  /* Footer year */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
