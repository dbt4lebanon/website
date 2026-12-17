/* Donate page: amount picker, live button label, and hand-off to a payment provider */
(function () {
  "use strict";

  /*
   * PAYMENT SETUP
   * When a payment provider is ready, set PAYMENT_LINKS to the checkout URL for
   * each frequency (for example Stripe Payment Links or a PayPal donate URL).
   * "{amount}" in a URL is replaced with the chosen amount.
   * While both are empty, the form only shows a thank-you message and charges nothing.
   */
  var PAYMENT_LINKS = {
    monthly: "",
    once: ""
  };

  var form = document.getElementById("donate-form");
  if (!form) return;
  var otherWrap = document.getElementById("other-wrap");
  var otherInput = document.getElementById("other-amount");
  var btn = document.getElementById("submit-btn");
  var note = document.getElementById("impact-note");
  var err = document.getElementById("form-error");

  var impact = {
    10: "<b>$10</b> helps keep DBT skills resources available to the community.",
    25: "<b>$25</b> helps sustain the skills groups where people learn to heal together.",
    50: "<b>$50</b> helps someone who couldn't otherwise afford it continue their therapy.",
    100: "<b>$100</b> helps train and support the clinicians who bring DBT to more of Lebanon.",
    250: "<b>$250</b> helps the program say \"yes\" to the next person who needs care."
  };

  function selectAmount(v) {
    var r = form.querySelector('input[name="amount"][value="' + CSS.escape(String(v)) + '"]');
    if (r) r.checked = true;
    var m = form.querySelector('input[name="frequency"][value="monthly"]');
    if (m) m.checked = true;
  }

  // Preselect an amount passed in the URL, e.g. lovestream.html?amount=50#donate
  var pre = new URLSearchParams(location.search).get("amount");
  if (pre) selectAmount(pre);

  function freq() { return form.querySelector('input[name="frequency"]:checked').value; }
  function amount() {
    var v = form.querySelector('input[name="amount"]:checked').value;
    if (v === "other") return parseInt(otherInput.value, 10) || 0;
    return parseInt(v, 10);
  }

  function update() {
    var isOther = form.querySelector('input[name="amount"]:checked').value === "other";
    otherWrap.hidden = !isOther;
    var a = amount();
    var f = freq();
    btn.textContent = a ? "Donate $" + a + (f === "monthly" ? " monthly" : "") : "Donate";
    note.innerHTML = impact[a] ||
      "Every gift, whatever its size, adds a thread to the red string that holds someone up.";
    if (f === "monthly") note.innerHTML += " <br>Given monthly, it becomes steady support for the long journey of therapy.";
  }

  // Tier cards on the page pick their amount in the form before scrolling to it
  document.querySelectorAll("[data-amount]").forEach(function (card) {
    card.addEventListener("click", function () {
      selectAmount(card.getAttribute("data-amount"));
      update();
    });
  });

  form.addEventListener("change", update);
  otherInput.addEventListener("input", update);
  update();

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    err.textContent = "";
    var a = amount();
    var first = form.first.value.trim();
    var email = form.email.value.trim();
    if (!a || a < 1) { err.textContent = "Please choose or enter an amount."; return; }
    if (!first || !form.last.value.trim()) { err.textContent = "Please enter your name."; return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { err.textContent = "Please enter a valid email address."; return; }

    var link = PAYMENT_LINKS[freq()];
    if (link) {
      location.href = link.replace("{amount}", encodeURIComponent(a));
      return;
    }

    document.getElementById("form-body").style.display = "none";
    document.getElementById("thanks-name").textContent = first;
    document.getElementById("thanks-msg").textContent =
      "Your wish to give $" + a + (freq() === "monthly" ? " every month" : "") +
      " means a great deal to people in Lebanon who are fighting to build a life worth living. Online giving opens soon. Please come back to complete your gift.";
    var t = document.getElementById("thanks");
    t.classList.add("show");
    t.focus();
  });
})();
