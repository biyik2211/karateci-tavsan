// Güncelleme: oyun açılınca ve arka plandan dönünce sunucudaki surum.json'a bakar, yeni sürüm varsa sayfayı yeniler. Kayıt (localStorage) etkilenmez.
(function () {
'use strict';
let yeni = 0, son = -1e9;
function bak() {
  if (performance.now() - son < 5000) return; son = performance.now();
  fetch('surum.json?t=' + Date.now(), { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(d => { if (d && d.surum > SURUM) { yeni = d.surum; gec(); } }).catch(() => {});      // internet yoksa eldeki sürümle devam
}
function gec() {                                            // bölümün ortasında yenilemez, menüyü bekler; aynı sürüm için bir kez dener
  if (!yeni || Oyun.scr !== 'menu' || new URLSearchParams(location.search).get('s') === String(yeni)) return;
  const s = yeni; yeni = 0; location.replace('./?s=' + s + ['dene', 'hiz'].filter(q => new URLSearchParams(location.search).has(q)).map(q => '&' + q).join(''));  // adres değişince telefon eski sayfayı hafızasından açamaz
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) bak(); }); addEventListener('pageshow', e => { if (e.persisted) bak(); });
setInterval(gec, 1000); bak();
})();
