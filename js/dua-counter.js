/*
 * Tap counter for zikr cards, shared by the amal/ pages.
 * Usage: <script src="../js/dua-counter.js" data-key="zikir-counts"></script>
 * Buttons use their card's ID by default. Give buttons their own IDs when
 * a card needs multiple counts or the button is outside a card; a counter
 * with no ID to save under is skipped. data-period labels a morning/evening count.
 * Counts are kept per local day in localStorage (under data-key) and
 * start again from zero after midnight, even if the page stays open.
 */
(function () {
  var script = document.currentScript;
  var KEY = (script && script.getAttribute("data-key")) || "zikir-counts";

  var BN = "০১২৩৪৫৬৭৮৯";
  function bn(n) { return String(n).replace(/\d/g, function (d) { return BN[d]; }); }

  function localDateKey() {
    var now = new Date();
    return [now.getFullYear(), now.getMonth() + 1, now.getDate()].join("-");
  }
  function loadDay(date) {
    try {
      var saved = JSON.parse(localStorage.getItem(KEY) || "null");
      if (saved && saved.date === date && saved.counts) return saved;
    } catch (e) { }
    return { date: date, counts: {} };
  }

  var store = loadDay(localDateKey());
  var renderers = [];

  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { } }

  function refreshDay() {
    var today = localDateKey();
    if (store.date === today) return;
    store = loadDay(today);
    renderers.forEach(function (render) { render(); });
  }

  function scheduleDayChange() {
    var midnight = new Date();
    midnight.setHours(24, 0, 0, 0);
    setTimeout(function () {
      refreshDay();
      scheduleDayChange();
    }, midnight - Date.now());
  }

  document.querySelectorAll(".zikr .counter, .period-counters .counter").forEach(function (btn) {
    var card = btn.closest(".zikr");
    var id = btn.id || (card && card.id);
    if (!id) return;
    var target = parseInt(btn.getAttribute("data-target") || "0", 10);
    var period = btn.getAttribute("data-period");
    var periodPrefix = period ? period + " · " : "";

    var reset = document.createElement("button");
    reset.type = "button";
    reset.className = "counter-reset";
    reset.setAttribute("aria-label", periodPrefix + "গণনা শূন্য করুন");
    reset.textContent = "↺";
    btn.parentNode.insertBefore(reset, btn);

    function render() {
      var c = store.counts[id] || 0;
      var label = period || "গুনুন";
      btn.textContent = label + " · " + (target ? bn(c) + " / " + bn(target) : bn(c));
      btn.setAttribute("aria-label", periodPrefix + "গণনা " + bn(c) + (target ? ", লক্ষ্য " + bn(target) : ""));
      btn.classList.toggle("done", target > 0 && c >= target);
      reset.hidden = c === 0;
    }

    btn.addEventListener("click", function () {
      refreshDay();
      var c = (store.counts[id] || 0) + 1;
      store.counts[id] = c;
      save();
      render();
      if (navigator.vibrate) navigator.vibrate(target && c === target ? [40, 60, 40] : 12);
    });
    reset.addEventListener("click", function () {
      refreshDay();
      delete store.counts[id];
      save();
      btn.focus();
      render();
    });
    renderers.push(render);
    render();
  });
  scheduleDayChange();
})();
