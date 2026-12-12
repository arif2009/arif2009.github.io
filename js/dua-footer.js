// Shared footer and "back to top" button for all pages in /amal.
// Usage in a page:  <footer id="dua-footer"></footer>
//                   <script src="../js/dua-footer.js"></script>
(function () {
  var footer = document.getElementById("dua-footer");
  if (!footer) return;

  // On every page except the section index, point readers who arrived
  // directly (e.g. from a search engine) to the rest of the collection.
  var isIndex = /\/(index\.html)?$/.test(location.pathname);
  var more = isIndex ? '' :
    '<div class="more-topics">' +
      '<p>এই সংকলনে আরও দোয়া ও আমল আছে।</p>' +
      '<a href="./">সব বিষয় দেখুন <span aria-hidden="true">→</span></a>' +
    '</div>';

  footer.innerHTML =
    '<div class="wrap">' + more +
      '<div class="ar" lang="ar" dir="rtl">رَبَّنَا تَقَبَّلْ مِنَّا إِنَّكَ أَنْتَ السَّمِيعُ الْعَلِيمُ</div>' +
      '<p class="meaning">' +
        'হে আমাদের রব, আমাদের পক্ষ থেকে কবুল করুন। নিশ্চয়ই আপনি সর্বশ্রোতা, সর্বজ্ঞ। ' +
        '<a class="source" href="https://quran.com/2/127" target="_blank" rel="noopener">আল-বাকারা ২:১২৭</a>' +
      '</p>' +
      '<div class="corrections">' +
        '<p>এই সংকলনে কোনো ভুল চোখে পড়লে, অনুগ্রহ করে সংশ্লিষ্ট অংশ ও দলিলসহ আমাকে ইমেইল করুন। দলিল যাচাই করে প্রয়োজন অনুযায়ী সংশোধন করব অথবা সেই অংশটি সরিয়ে দেব।</p>' +
        '<a href="mailto:arif.rahman2009@gmail.com">arif.rahman2009@gmail.com</a>' +
      '</div>' +
    '</div>';
})();

// "Back to top" button. It returns to the quick-jump bar (দ্রুত যান) when the
// page has one, so the reader can pick another section; otherwise to the top.
// It appears once the jump bar has scrolled out of view, or, on pages without
// one, after the reader has scrolled down one screen.
(function () {
  var jump = document.querySelector(".zikr-jump");

  var btn = document.createElement("button");
  btn.type = "button";
  btn.className = "to-top";
  btn.setAttribute("aria-label", jump ? "দ্রুত যান তালিকায় ফিরুন" : "পাতার শুরুতে যান");
  btn.innerHTML =
    '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>' +
    '<span>উপরে</span>';
  document.body.appendChild(btn);

  function setVisible(on) { btn.classList.toggle("is-visible", on); }

  if (jump && "IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      var e = entries[0];
      // Show only when the bar has gone off the top of the screen, not below it.
      setVisible(!e.isIntersecting && e.boundingClientRect.top < 0);
    }).observe(jump);
  } else {
    var onScroll = function () { setVisible(window.scrollY > window.innerHeight); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  btn.addEventListener("click", function () {
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var behavior = reduce ? "auto" : "smooth";
    if (jump) {
      jump.scrollIntoView({ behavior: behavior, block: "start" });
      var first = jump.querySelector("a");
      if (first) first.focus({ preventScroll: true });
    } else {
      window.scrollTo({ top: 0, behavior: behavior });
    }
  });
})();
