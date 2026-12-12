// Shared footer for all pages in /amal.
// Usage in a page:  <footer id="dua-footer"></footer>
//                   <script src="../js/dua-footer.js"></script>
(function () {
  var footer = document.getElementById("dua-footer");
  if (!footer) return;

  footer.innerHTML =
    '<div class="wrap">' +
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
