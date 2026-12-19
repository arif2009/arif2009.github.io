/*
 * Tap counter for zikr cards, shared by the amal/ pages.
 * Usage: <script src="../js/dua-counter.js" data-key="zikir-counts"></script>
 * Every .zikr card that has a <button class="counter"> gets counting;
 * cards without one are skipped. data-target on the button sets the goal.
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

  document.querySelectorAll(".zikr").forEach(function (card) {
    var btn = card.querySelector(".counter");
    if (!btn) return;
    var id = card.id;
    var target = parseInt(btn.getAttribute("data-target") || "0", 10);

    var reset = document.createElement("button");
    reset.type = "button";
    reset.className = "counter-reset";
    reset.setAttribute("aria-label", "গণনা শূন্য করুন");
    reset.textContent = "↺";
    btn.parentNode.insertBefore(reset, btn);

    function render() {
      var c = store.counts[id] || 0;
      btn.textContent = target
        ? "গুনুন · " + bn(c) + " / " + bn(target)
        : "গুনুন · " + bn(c);
      btn.setAttribute("aria-label", target
        ? "গণনা " + bn(c) + ", লক্ষ্য " + bn(target)
        : "গণনা " + bn(c));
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
