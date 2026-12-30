// Yeni düşmanlar (v0.7): can, uzaktan vuranlar, mermiler. Çizimsiz. Eski düşmanlar engine.js içindeki foes() ile yürür.
(function (root) {
'use strict';
const CAN = { misir: 2, ninja: 2, patates: 3, sogan: 2, balkabagi: 3 }, BOY = { biber: 22, lahana: 27, balkabagi: 34, kabakcik: 17, bezelye: 15, misir: 27, patates: 29, sogan: 24, sarimsak: 22, ninja: 24 };
const VUR = { donen: 2, gok: 3, ejder: 3, kardes: 5 };      // hareketlerin götürdüğü can, diğerleri 1
const YENI = ['misir', 'ninja', 'patates', 'sogan', 'balkabagi', 'kabakcik', 'bezelye', 'sarimsak'];
const guc = (w, f, d) => d + (f.sers > 0 ? 1 : 0) + (w.p.boost > 0 ? 1 : 0);       // Şahsenem'in çiçeği ve öpücüğü birer can fazla götürür

/* yer: düşmanın bastığı yükseklik (oda katlarında sabit), out: düşman yenildi */
function adim(w, f, dt, yer) {
  const p = w.p, dx = p.x - f.x, near = Math.abs(dx) < 620 && Math.abs(p.y - f.y) < 260 && w.mode === 'play', at = (o) => w.mermi.push({ t: 0, r: 13, g: 0, iyi: false, ...o });
  if (f.kind !== 'kabakcik' && f.kind !== 'bezelye' && f.kind !== 'balkabagi') f.look = dx < 0 ? -1 : 1;
  const yuru = v => { f.x += f.dir * v * dt; const a = yer(f.x + f.dir * 26); if (Math.abs(f.x - f.x0) > f.r && (f.x - f.x0) * f.dir > 0 || a !== a || Math.abs(a - yer(f.x)) > 26) f.dir *= -1; f.y = yer(f.x); };
  f.a = near ? (f.a || 0) + dt : Math.min(f.a || 0, 0.6);
  if (f.kind === 'misir') { f.y = yer(f.x); f.nis = f.a > 1.7; if (f.a > 2.3) { f.a = 0; at({ kind: 'patlak', x: f.x + f.look * 24, y: f.y - 34, vx: f.look * 270, vy: -70, g: 110 }); w.ev.push({ e: 'ates', x: f.x, y: f.y - 34 }); } }
  else if (f.kind === 'patates') { f.y = yer(f.x); f.nis = f.a > 2.3; if (f.a > 3) { f.a = 0; const T = 1.25, g = 900, ty = p.on ? p.y - 8 : Math.max(p.y, f.y) - 8; at({ kind: 'gulle', x: f.x, y: f.y - 58, vx: dx / T, vy: (ty - f.y + 58) / T - g * T / 2, g, r: 17, tx: p.x, ty }); w.ev.push({ e: 'ates', x: f.x, y: f.y - 58 }); } }
  else if (f.kind === 'ninja') {
    f.y = yer(f.x); if (f.yok) { if (f.a > 0.8) { const x = p.x + (f.x < p.x ? 1 : -1) * 190; f.x = Math.max(f.x0 - f.r, Math.min(f.x0 + f.r, x)); f.y = yer(f.x); f.yok = false; f.a = 0; f.atti = false; w.ev.push({ e: 'puf', x: f.x, y: f.y - 26 }); } }
    else { f.nis = f.a > 0.7 && !f.atti; if (f.a > 1.2 && !f.atti) { f.atti = true; at({ kind: 'yildiz', x: f.x + f.look * 20, y: f.y - 28, vx: f.look * 330, vy: 0 }); w.ev.push({ e: 'ates', x: f.x, y: f.y - 28 }); } if (f.a > 2.6) { f.yok = true; f.a = 0; w.ev.push({ e: 'puf', x: f.x, y: f.y - 26 }); } }
  }
  else if (f.kind === 'sogan') { f.gazT = (f.gazT ?? 9) + dt; if (f.gazT > 3.6 && Math.abs(dx) < 170 && near) { f.gazT = 0; w.ev.push({ e: 'gaz', x: f.x, y: f.y - 24 }); } f.gaz = f.gazT < 1.5; if (!f.gaz) yuru(34); if (f.gaz && f.gazT > 0.25 && Math.abs(dx) < 66 && Math.abs(p.y - 30 - f.y + 26) < 62) return 'gaz'; }
  else if (f.kind === 'balkabagi') yuru(36);
  else if (f.kind === 'kabakcik') { yuru(92); f.y -= Math.abs(Math.sin(f.t * 6)) * 14; }
  else if (f.kind === 'bezelye') { yuru(58); f.y -= Math.max(0, Math.sin(f.t * 4.4 + (f.sira || 0) * 0.9)) * 58; }
  else if (f.kind === 'sarimsak') {                         // tavandan iner: altından geçilirken düşer, sonra ağır ağır çıkar
    const ust = yer(f.x0) - 190, alt = yer(f.x0); f.ust = ust; if (!f.in) { f.in = 1; f.y = ust; }
    if (f.in === 1) { f.y += (ust - f.y) * Math.min(1, dt * 2); if (Math.abs(dx) < 84 && near && f.y < ust + 12) { f.in = 2; f.a = 0; } } else if (f.in === 2) { if (f.a > 0.32) f.y = Math.min(alt, f.y + 560 * dt); if (f.y >= alt) { f.in = 3; f.a = 0; w.ev.push({ e: 'land', v: 300, x: f.x, y: f.y }); } } else if (f.a > 1.7) f.in = 1;
  }
}
function mermiler(w, dt, hits, hurt, vur, zemin) {
  const p = w.p;
  for (const q of w.mermi) {
    q.t += dt; q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; const bit = e => { q.t = 99; w.ev.push({ e: e || 'puf', x: q.x, y: q.y }); };
    if (q.t > 5) continue;
    if (!q.iyi && hits(p, q.x, q.y, q.r + 6)) { Object.assign(q, { iyi: true, vx: p.face * 560, vy: -40, g: 60, t: 0, tx: null }); w.ev.push({ e: 'seker', x: q.x, y: q.y }); continue; }      // tekmeyle geri
    if (!q.iyi && Math.abs(q.x - p.x) < q.r + 14 && q.y > p.y - 62 - q.r * 0.4 && q.y < p.y + q.r * 0.4 && w.mode === 'play') { if (p.inv <= 0) hurt(w, q.x); bit(); continue; }
    if (q.iyi) { const f = w.foes.find(f => !f.dead && !f.yok && Math.abs(f.x - q.x) < (BOY[f.kind] || 25) + q.r && Math.abs(f.y - (BOY[f.kind] || 25) - q.y) < (BOY[f.kind] || 25) + q.r); if (f) { vur(w, f, w.up.top ? 4 : 2); bit(); continue; } }
    if (zemin(q)) bit();
  }
  w.mermi = w.mermi.filter(q => q.t < 5);
}
/* 6-15: boş ve düz yerlere serpiştirir. Kapı, gong, kristal, çukur ve başka düşman yakınına koymaz */
const EK = { 6: ['bezelye', 'misir', 'balkabagi'], 7: ['misir', 'bezelye', 'sarimsak'], 8: ['misir', 'balkabagi', 'bezelye'], 9: ['patates', 'misir', 'ninja', 'bezelye'], 10: ['ninja', 'patates', 'sogan', 'misir'],
  11: ['sogan', 'misir', 'bezelye', 'patates', 'balkabagi'], 12: ['sarimsak', 'ninja', 'sogan', 'balkabagi', 'sarimsak'], 13: ['misir', 'patates', 'bezelye', 'sogan', 'balkabagi'], 14: ['ninja', 'sarimsak', 'patates', 'sogan', 'ninja'], 15: ['patates', 'ninja', 'balkabagi', 'misir', 'sogan'] };
function serp(L, ground) {
  const k = EK[L.no]; if (!k) return L; const yakin = (a, x, r) => a.some(o => Math.abs((o.x ?? (x < o.x1 ? o.x1 : x > o.x2 ? o.x2 : x)) - x) < r), xs = [];
  for (let x = 1300; x < L.w - 1100; x += 40) {
    const g = ground(L, x); let duz = g === g; for (let d = -136; d <= 136 && duz; d += 34) { const q = ground(L, x + d); duz = q === q && Math.abs(q - g) < 5; }
    if (duz && !yakin(L.foes, x, 190) && !yakin(L.gongs, x, 260) && !yakin(L.crystals, x, 130) && !yakin(L.springs, x, 150) && !yakin(L.mirrors, x, 260) && !yakin(L.blocks, x, 150) && !yakin(L.pits, x, 140) && !yakin(L.caves, x, 200) && !yakin(L.rides, x, 420) && !(L.boss && x > L.boss.a - 260) && !(L.star && Math.abs(L.star.x - x) < 520)) xs.push(x);
  }
  let son = -9e9; k.forEach((kind, i) => { const hedef = L.w * (i + 0.7) / (k.length + 0.4), x = xs.filter(x => x > son + 260).sort((a, b) => Math.abs(a - hedef) - Math.abs(b - hedef))[0]; if (x === undefined) return; son = x; koy(L.foes, kind, x, ground(L, x), 90); });
  return L;
}
function koy(list, kind, x, y, r, extra) { if (kind === 'bezelye') for (let i = 0; i < 3; i++) list.push({ kind, x: x + (i - 1) * 40, y, r, sira: i, ...extra }); else list.push({ kind, x, y, r: kind === 'ninja' ? Math.max(r, 150) : r, ...extra }); }
const api = { CAN, BOY, VUR, YENI, guc, adim, mermiler, serp, koy };
if (typeof module !== 'undefined') module.exports = api; else root.Dusman = api;
})(typeof window !== 'undefined' ? window : globalThis);
