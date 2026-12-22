/* Community sign-up: sends the form to a Google Apps Script web app that adds a row to the "community" sheet */
(function () {
  "use strict";

  /*
   * Paste the Web app URL from Apps Script here (Deploy > New deployment > Web app).
   * It looks like https://script.google.com/macros/s/AKfy.../exec
   */
  var SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwGbMu1TXm_MCVryOg7kYkzE3sUlyiNp5dBvAi4jgRHbs1TLRY4du1oJB0YniOAR8C9/exec";

  var form = document.getElementById("community-form");
  if (!form) return;
  var err = document.getElementById("community-error");
  var btn = document.getElementById("community-submit");

  function fail(msg) {
    err.textContent = msg;
    btn.disabled = false;
    btn.textContent = "Join the Community";
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    err.textContent = "";

    var data = {
      name: form.name.value.trim(),
      email: form.email.value.trim(),
      occupation: form.occupation.value.trim(),
      phone: form.phone.value.trim(),
      website: form.website.value // honeypot: real people leave this empty
    };

    if (!data.name) return fail("Please enter your name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return fail("Please enter a valid email address.");
    if (data.phone && !/^[+\d][\d\s().-]{5,}$/.test(data.phone)) return fail("Please check your phone number, or leave it empty.");
    if (!document.getElementById("c-consent").checked) return fail("Please tick the box to agree to receive updates.");
    if (!SCRIPT_URL) return fail("Sign-ups aren't connected yet. Please try again soon.");

    btn.disabled = true;
    btn.textContent = "Joining…";

    // A form-encoded POST is a "simple" request, so the browser sends it to Apps Script without a CORS preflight
    fetch(SCRIPT_URL, { method: "POST", body: new URLSearchParams(data) })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (!res || !res.ok) throw new Error(res && res.error ? res.error : "Unknown error");
        document.getElementById("community-body").style.display = "none";
        document.getElementById("community-name").textContent = data.name.split(" ")[0];
        var t = document.getElementById("community-thanks");
        t.classList.add("show");
        t.focus();
      })
      .catch(function () {
        fail("Sorry, something went wrong. Please check your connection and try again.");
      });
  });
})();
