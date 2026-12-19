/*
 * Tap counter for zikr cards, shared by the amal/ pages.
 * Usage: <script src="../js/dua-counter.js" data-key="zikir-counts"></script>
 * Buttons use their card's ID by default. Give buttons their own IDs when
 * a card needs multiple counts or the button is outside a card (wrap it in
 * .counter-row); a counter with no ID to save under is skipped.
 * Counts are kept per local day in localStorage (under data-key) and
 * start again from zero after midnight, even if the page stays open.
 * Pages with counters also get a "গোনার শব্দ" switch under the header for an
 * optional tick on each tap. It is off by default and remembered on the device.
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

  // Tick sound: a short burst of filtered noise, a soft click like a hand
  // counter rather than a musical note. Made in code, so nothing to download.
  var SOUND_KEY = "amal-counter-sound";   // shared by all pages
  var soundOn = false;
  try { soundOn = localStorage.getItem(SOUND_KEY) === "on"; } catch (e) { }
  var audio = null, noise = null;

  function playClick(at, freq) {
    var src = audio.createBufferSource();
    var band = audio.createBiquadFilter();
    var gain = audio.createGain();
    src.buffer = noise;
    band.type = "bandpass";
    band.frequency.value = freq;
    gain.gain.value = 0.6;
    src.connect(band);
    band.connect(gain);
    gain.connect(audio.destination);
    src.start(at);
  }

  // One click per tap; two (tick-tock) when the target is reached.
  function playTick(done) {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      if (!audio) {
        audio = new AC();
        var len = Math.round(audio.sampleRate * 0.025);
        noise = audio.createBuffer(1, len, audio.sampleRate);
        var data = noise.getChannelData(0);
        for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 4);
      }
      if (audio.state === "suspended") audio.resume();
      playClick(audio.currentTime, 2000);
      if (done) playClick(audio.currentTime + 0.09, 1400);
    } catch (e) { }
  }

  function addSoundSwitch() {
    var hero = document.querySelector(".hero");
    if (!hero || !renderers.length) return;
    var sw = document.createElement("button");
    sw.type = "button";
    sw.className = "sound-switch";
    sw.setAttribute("role", "switch");
    sw.innerHTML = '<span>গোনার শব্দ</span><span class="track" aria-hidden="true"></span>';
    function show() { sw.setAttribute("aria-checked", soundOn ? "true" : "false"); }
    sw.addEventListener("click", function () {
      soundOn = !soundOn;
      try {
        if (soundOn) localStorage.setItem(SOUND_KEY, "on");
        else localStorage.removeItem(SOUND_KEY);
      } catch (e) { }
      show();
      if (soundOn) playTick(false);   // a sample; this tap also unlocks audio on iPhone
    });
    show();
    hero.appendChild(sw);
  }

  document.querySelectorAll(".zikr .counter, .counter-row .counter").forEach(function (btn) {
    var card = btn.closest(".zikr");
    var id = btn.id || (card && card.id);
    if (!id) return;
    var target = parseInt(btn.getAttribute("data-target") || "0", 10);

    var reset = document.createElement("button");
    reset.type = "button";
    reset.className = "counter-reset";
    reset.setAttribute("aria-label", "গণনা শূন্য করুন");
    reset.textContent = "↺";
    btn.parentNode.insertBefore(reset, btn);

    function render() {
      var c = store.counts[id] || 0;
      btn.textContent = "গুনুন · " + (target ? bn(c) + " / " + bn(target) : bn(c));
      btn.setAttribute("aria-label", "গণনা " + bn(c) + (target ? ", লক্ষ্য " + bn(target) : ""));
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
      if (soundOn) playTick(target > 0 && c === target);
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
  addSoundSwitch();
  scheduleDayChange();
})();
