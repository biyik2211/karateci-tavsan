// Hız göstergesi: yalnız adreste ?hiz ya da ?dene varken görünür (?olcersiz gizler). Kare sayısını, takılmaları ve takılmanın sebebini yazar.
(function () {
'use strict';
const S = new URLSearchParams(location.search), simdi = () => performance.now();
const O = window.Olcer = { acik: S.has('hiz') || S.has('dene') && !S.has('olcersiz'), simdi, ol() {}, bas() {}, rapor: null };
if (!O.acik) return;
let is = {}, sureler = [], isler = {}, n = 0, kotu = [], takilma = 0, toplam = 0, son = 0, kutu = null, bilgi = () => '';
O.sifirla = () => { sureler = []; isler = {}; n = 0; kotu = []; takilma = toplam = 0; };
/* bir karenin içinde ad işine ms harcandı */
O.ol = (ad, ms) => { is[ad] = (is[ad] || 0) + ms; };
/* kare başı: önceki kare ham ms sürdü. yer: oyundaki yer, oyunda: ölçülsün mü, ek: resim sayısı gibi bilgiler */
O.bas = (ham, yer, oyunda, ek) => {
  const onceki = is; is = {}; bilgi = ek; if (!oyunda || ham <= 0 || ham > 1000) return;
  sureler.push(ham); if (sureler.length > 300) sureler.shift(); n++; toplam++; for (const k in onceki) isler[k] = (isler[k] || 0) + onceki[k];
  if (ham > 25) {
    takilma++; const p = Object.entries(onceki).filter(q => q[1] >= 1).sort((a, b) => b[1] - a[1]), bizim = p.reduce((t, q) => t + q[1], 0), disari = ham - 16.7 - bizim; if (disari > 4) p.push(['tarayıcı', disari]);
    kotu.push({ ms: ham, yer, neden: p.sort((a, b) => b[1] - a[1]).slice(0, 3).map(q => `${q[0]} ${q[1].toFixed(0)}`).join(', ') }); kotu.sort((a, b) => b.ms - a.ms); kotu.length = Math.min(kotu.length, 4);
  }
  const t = simdi(); if (t - son > 700) { son = t; yaz(); }
};
function yaz() {
  const g = [...sureler].sort((a, b) => a - b), top = g.reduce((a, b) => a + b, 0), ort = Object.entries(isler).map(([k, v]) => [k, v / n]).sort((a, b) => b[1] - a[1]);
  O.rapor = { kare: +(1000 * g.length / top).toFixed(1), p95: +g[g.length * 0.95 | 0].toFixed(1), enUzun: +g[g.length - 1].toFixed(0), takilma, toplam, is: Object.fromEntries(ort.map(([k, v]) => [k, +v.toFixed(2)])), kotu: kotu.map(q => ({ ...q, ms: +q.ms.toFixed(0) })), bilgi: bilgi() };
  const r = O.rapor; if (!kutu) { kutu = document.createElement('div'); kutu.id = 'olcer'; kutu.style.cssText = 'position:fixed;left:50%;bottom:max(4px,env(safe-area-inset-bottom));transform:translateX(-50%);font:11px/1.35 ui-monospace,Menlo,Consolas,monospace;color:#fff;background:#1b2340cc;padding:4px 8px;border-radius:8px;white-space:pre;pointer-events:none;z-index:9'; document.body.appendChild(kutu); }
  kutu.textContent = `${r.kare} kare/sn · en uzun ${r.enUzun} ms · takılma ${takilma}/${toplam}\n` + ort.slice(0, 4).map(([k, v]) => `${k} ${v.toFixed(1)}`).join(' · ') + `\n${r.bilgi}` + r.kotu.slice(0, 3).map(q => `\n${q.ms} ms ${q.yer}: ${q.neden}`).join('');
}
})();
