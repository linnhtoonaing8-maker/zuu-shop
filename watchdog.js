/* Watchdog: CDN / လိုင်း ကြောင့် app မပွင့်ရင် spinner ကပ်မနေအောင်
   ၁၅ စက္ကန့်ကြာရင် error + ပြန်ဖွင့်ခလုတ် ပြမယ်။
   App ပွင့်ပြီးသားဆို (window.__zuuReady) ဘာမှ မလုပ်ဘူး။
   CSP ကြောင့် inline script မသုံးဘဲ ဖိုင်ခွဲထားတယ် (2026-12-31)။ */
setTimeout(function () {
  if (window.__zuuReady) return;
  var app = document.getElementById('app');
  if (!app) return;
  app.innerHTML = '<div class="page"><div class="alert err">' +
    'ချိတ်ဆက်မှု မရပါ — အင်တာနက် စစ်ပြီး ပြန်ဖွင့်ပေးပါ။<br>' +
    '<button class="btn btn-sm mt" id="watchdogReload">ပြန်ဖွင့်မယ်</button></div></div>';
  var btn = document.getElementById('watchdogReload');
  if (btn) btn.addEventListener('click', function () { location.reload(); });
}, 15000);
