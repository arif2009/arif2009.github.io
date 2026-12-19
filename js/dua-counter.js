/*
 * Tap counter for zikr cards, shared by the amal/ pages.
 * Usage: <script src="../js/dua-counter.js" data-key="zikir-counts"></script>
 * Every .zikr card that has a <button class="counter"> gets counting;
 * cards without one are skipped. data-target on the button sets the goal.
 * Counts are kept per local day in localStorage. data-counter-scope="sitting"
 * keeps the count in the open page, with a button to start a new sitting.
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
  function loadDay(date, key) {
    try {
      var saved = JSON.parse(localStorage.getItem(key) || "null");
      if (saved && saved.date === date && saved.counts) return saved;
    } catch (e) { }
    return { date: date, counts: {} };
  }

  var store = loadDay(localDateKey(), KEY);
  var sittingCounts = {};
  var dailyRenderers = [];

  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { } }

  function refreshDay() {
    var today = localDateKey();
    if (store.date === today) return;
    store = loadDay(today, KEY);
    dailyRenderers.forEach(function (render) { render(); });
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
    var perSitting = btn.getAttribute("data-counter-scope") === "sitting";
    var previousKey = btn.getAttribute("data-previous-counter-key");

    function counts() {
      return perSitting ? sittingCounts : store.counts;
    }

    function currentCount() {
      var count = counts()[id];
      if (count === undefined && previousKey) {
        return loadDay(store.date, previousKey).counts[id] || 0;
      }
      return count || 0;
    }
    var reset = document.createElement("button");
    reset.type = "button";
    reset.className = "counter-reset";
    if (perSitting) {
      reset.classList.add("counter-new-sitting");
      reset.textContent = "নতুন বৈঠক";
    } else {
      reset.setAttribute("aria-label", "গণনা শূন্য করুন");
      reset.textContent = "↺";
    }
    btn.parentNode.insertBefore(reset, btn);

    function render() {
      var c = currentCount();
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
      var c = currentCount() + 1;
      counts()[id] = c;
      if (!perSitting) save();
      render();
      if (navigator.vibrate) navigator.vibrate(target && c === target ? [40, 60, 40] : 12);
    });
    reset.addEventListener("click", function () {
      refreshDay();
      if (previousKey) {
        // Keep the reset so the previous page's saved count does not reappear.
        counts()[id] = 0;
      } else {
        delete counts()[id];
      }
      if (!perSitting) save();
      btn.focus();
      render();
    });
    if (!perSitting) dailyRenderers.push(render);
    render();
  });
  scheduleDayChange();
})();
