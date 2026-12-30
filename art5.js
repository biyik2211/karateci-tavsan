// v0.7 çizimleri: yeni düşmanlar ve mermileri, yeni hareketlerin gösterimi, Şahsenem'in becerileri
(function () {
'use strict';
const A = Art, { INK, TAU, line, oval, star, rr, plumeria } = A;
const yol = (c, f, col, lw = 2.8) => { c.beginPath(); f(c); c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = lw; c.lineJoin = 'round'; c.strokeStyle = INK; c.stroke(); };
const goz = (c, x, y, s, m) => { for (const d of [-1, 1]) { const q = x + d * 7.5 * s; c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 2.6 * s; c.beginPath();
  if (m === 'ah') { c.moveTo(q - 4 * d * s, y - 4 * s); c.lineTo(q + 2 * d * s, y); c.lineTo(q - 4 * d * s, y + 4 * s); c.stroke(); continue; } if (m === 'uyku') { c.arc(q, y, 4 * s, 0.2, Math.PI - 0.2); c.stroke(); continue; }
  oval(c, q, y, 4.8 * s, 5.6 * s, '#fff', INK, 2 * s); oval(c, q + 1.2 * s, y + 0.6 * s, 2.6 * s, 3 * s, INK, null); c.beginPath(); c.lineWidth = 3 * s; c.moveTo(q + d * 6 * s, y - 10.5 * s); c.lineTo(q - d * 5 * s, y - 6.5 * s); c.stroke(); } };
const ayak = (c, t, w, col) => { for (const q of [-1, 1]) oval(c, q * w, -3 - Math.max(0, Math.sin(t * 7) * q) * 4, 8, 5, col, INK, 2.4); };
const GOVDE = {
  misir(c, f, m) {
    ayak(c, 0, 9, '#4c8a3a'); const n = f.nis ? Math.sin(f.t * 60) * 1.6 : 0; rr(c, -16 + n, -62, 32, 56, 16); c.fillStyle = '#ffd23f'; c.fill(); c.save(); c.clip(); c.fillStyle = '#ffe98a'; for (let y = -58; y < -6; y += 9) for (let x = -13; x < 16; x += 9) { rr(c, x + n, y, 7, 7, 2.6); c.fill(); } c.restore(); rr(c, -16 + n, -62, 32, 56, 16); c.lineWidth = 2.8; c.strokeStyle = INK; c.stroke();
    for (const d of [-1, 1]) yol(c, c => { c.moveTo(d * 4, -2); c.quadraticCurveTo(d * 30, -10, d * 24, -42); c.quadraticCurveTo(d * 16, -22, d * 2, -16); }, '#6fb653'); for (const d of [-6, 0, 6]) line(c, [d * 0.5, -61, d + 3, -73], 2.6, '#c98b3f', INK, 2.4); goz(c, 4, -42, 0.9, m); oval(c, 9, -29, f.nis ? 6 : 3.4, f.nis ? 6 : 2.4, '#a34b2e', INK, 2.2);
  },
  patates(c, f, m) {
    ayak(c, 0, 13, '#7a5238'); yol(c, c => { c.moveTo(-28, -20); c.bezierCurveTo(-34, -56, -8, -62, 8, -54); c.bezierCurveTo(34, -50, 34, -8, 14, -5); c.bezierCurveTo(-4, 0, -24, 0, -28, -20); }, '#d2a06a'); for (const [x, y] of [[-18, -18], [-12, -44], [20, -20]]) oval(c, x, y, 3, 2.2, '#a87645', null);
    c.save(); c.translate(2, -56); c.rotate(0.5 - (f.nis ? 0.35 : 0)); rr(c, -11, -18, 22, 24, 5); c.fillStyle = '#6f7fae'; c.fill(); c.lineWidth = 2.8; c.strokeStyle = INK; c.stroke(); oval(c, 0, -18, 12, 5, f.nis ? '#ffb347' : '#2f3550', INK, 2.6); c.restore(); line(c, [-24, -46, 26, -42], 6, '#e8604f', INK, 3); goz(c, 7, -31, 0.95, m); line(c, [2, -17, 13, -17], 2.6, INK, null);
  },
  ninja(c, f, m) {
    ayak(c, f.t, 9, '#2f3560'); yol(c, c => { c.moveTo(-22, -26); c.bezierCurveTo(-26, -58, 26, -58, 22, -26); c.bezierCurveTo(20, -10, 6, -4, 0, -2); c.bezierCurveTo(-6, -4, -20, -10, -22, -26); }, '#3d4680'); rr(c, -17, -42, 34, 15, 7); c.fillStyle = '#ffe9f1'; c.fill(); c.lineWidth = 2.2; c.strokeStyle = INK; c.stroke();
    for (const [a, b] of [[-34, -44], [-36, -33]]) yol(c, c => { c.moveTo(-20, -40); c.quadraticCurveTo(-28, b - 6 + Math.sin(f.t * 8) * 3, a, b); c.lineTo(-20, -34); }, '#ff8a2a', 2.2); for (const d of [-7, 0, 7]) yol(c, c => { c.moveTo(d * 0.4, -49); c.quadraticCurveTo(d - 4, -60, d * 1.6, -66); c.quadraticCurveTo(d + 5, -58, d * 0.4 + 2, -49); }, '#6fb653', 2.2); goz(c, 3, -34, 0.85, m); if (f.nis) { c.save(); c.translate(26, -30); c.rotate(f.t * 20); star(c, 0, 0, 11, '#bfe6ff', 4, INK, 0.4); c.restore(); }
  },
  sogan(c, f, m) {
    ayak(c, f.t, 10, '#8a5a78'); yol(c, c => { c.moveTo(0, -62); c.bezierCurveTo(6, -46, 27, -44, 25, -22); c.bezierCurveTo(22, 0, -22, 0, -25, -22); c.bezierCurveTo(-27, -44, -6, -46, 0, -62); }, '#d8a5d0'); c.lineWidth = 2; c.strokeStyle = '#b57bad'; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * 2, -54); c.bezierCurveTo(d * 8, -42, d * 17, -30, d * 12, -6); c.stroke(); } goz(c, 3, -26, 0.95, m); c.beginPath(); c.arc(4, -10, 5, Math.PI * 1.1, Math.PI * 1.9); c.lineWidth = 2.6; c.strokeStyle = INK; c.stroke();
  },
  balkabagi(c, f, m) { ayak(c, f.t, 16, '#6b4a30'); for (const [x, r] of [[-20, 17], [20, 17], [-10, 21], [10, 21], [0, 20]]) oval(c, x, -32, r, 30, '#ff9a3d', INK, 2.8); oval(c, 0, -32, 17, 28, '#ffab58', null); yol(c, c => { c.moveTo(-5, -60); c.quadraticCurveTo(-4, -72, 6, -75); c.lineTo(10, -69); c.quadraticCurveTo(4, -66, 6, -59); }, '#6fb653'); goz(c, 5, -38, 1.15, m); yol(c, c => { c.moveTo(-10, -22); c.lineTo(-3, -18); c.lineTo(3, -22); c.lineTo(9, -18); c.lineTo(20, -23); c.quadraticCurveTo(6, -6, -10, -22); }, '#7a2f1c', 2.4); },
  kabakcik(c, f, m) { c.scale(0.5, 0.5); GOVDE.balkabagi(c, f, m); },
  bezelye(c, f, m) { ayak(c, f.t, 6, '#4c8a3a'); oval(c, 0, -17, 15, 15, '#8fd16e', INK, 2.6); oval(c, -5, -24, 4, 2.6, '#d6f5b8', null); yol(c, c => { c.moveTo(-1, -31); c.quadraticCurveTo(4, -42, 13, -38); c.quadraticCurveTo(8, -30, -1, -31); }, '#5fa84a', 2.2); goz(c, 3, -18, 0.65, m); },
  sarimsak(c, f, m) { yol(c, c => { c.moveTo(-2, -58); c.bezierCurveTo(2, -44, 24, -38, 22, -18); c.bezierCurveTo(18, 1, -18, 1, -22, -18); c.bezierCurveTo(-24, -38, -8, -44, -6, -58); }, '#fdf4e6'); c.lineWidth = 2; c.strokeStyle = '#d9c2d9'; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(-3 + d * 2, -48); c.bezierCurveTo(d * 5, -36, d * 13, -26, d * 9, -4); c.stroke(); } goz(c, 0, -22, 0.9, m); oval(c, 0, -9, 4, f.in === 2 ? 6 : 2.4, '#a34b5e', INK, 2.2); },
};
const foe = A.foe; A.foe = (c, f, t) => {
  if (!GOVDE[f.kind]) return foe(c, f, t); if (f.dead > 1.1) return; const d = !!f.dead, uy = f.sers > 0;
  if (f.yok) return; if (f.kind === 'sarimsak' && !d) line(c, [f.x, f.ust - 260, f.x - 3, f.y - 54], 3.4, '#c9a27a', INK, 2.6);
  c.save(); c.translate(f.x + (f.acit > 0 ? Math.sin(f.acit * 60) * 5 : 0), f.y); if (d) { c.translate(f.kx * f.dead * 250, -120 * Math.sin(f.dead * 2.6)); c.rotate(f.kx * f.dead * 9); c.globalAlpha = Math.max(0, 1 - f.dead); } else c.scale(['balkabagi', 'kabakcik', 'bezelye'].includes(f.kind) ? f.dir : f.look, 1);
  GOVDE[f.kind](c, f, d || f.acit > 0 ? 'ah' : uy ? 'uyku' : 'kiz'); c.restore(); if (d) return;
  if (f.gaz) { const k = Math.min(1, f.gazT * 4) * Math.min(1, (1.5 - f.gazT) * 4); c.globalAlpha = 0.5 * k; for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + t; oval(c, f.x + Math.cos(a) * 40 * k, f.y - 28 + Math.sin(a) * 30 * k, 25, 21, i % 2 ? '#d9f0a0' : '#b8e07a', null); } c.globalAlpha = 1; }
  if (f.can > 1) for (let i = 0; i < f.can; i++) A.kalp(c, f.x + (i - (f.can - 1) / 2) * 17, f.y - 2 * (Dusman.BOY[f.kind] || 25) - 26, 6.4, i < f.hp ? 1 : 0, '#ff8a2a');
};
A.mermi = (c, q, t) => {
  if (q.kind === 'yildiz') { c.save(); c.translate(q.x, q.y); c.rotate(t * 18); star(c, 0, 0, 15, q.iyi ? '#ffd23f' : '#bfe6ff', 4, INK, 0.4); oval(c, 0, 0, 3, 3, INK, null); c.restore(); return; }
  if (q.kind === 'gulle') { c.save(); c.translate(q.x, q.y); c.rotate(q.t * 6); oval(c, 0, 0, 17, 14, '#d2a06a', INK, 2.8); oval(c, -5, -4, 3, 2, '#a87645', null); oval(c, 6, 3, 2.4, 2, '#a87645', null); c.restore(); return; }
  c.save(); c.translate(q.x, q.y); c.rotate(q.t * 7); for (const [a, b, r] of [[-6, -3, 8], [6, -4, 8], [0, 6, 8], [0, -1, 7]]) oval(c, a, b, r, r, '#fffaf0', INK, 2.4); oval(c, 0, 0, 7, 7, '#fffaf0', null); oval(c, 1, 1, 3.4, 3, '#ffcf6e', null); c.restore();
};
A.isaret = (c, x, y, k) => { c.globalAlpha = 0.35 + k * 0.4; c.lineWidth = 4; c.strokeStyle = '#ff8a2a'; c.beginPath(); c.ellipse(x, y + 6, 40 - k * 16, 10 - k * 3, 0, 0, TAU); c.stroke(); oval(c, x, y + 6, 12, 4, '#ff8a2a', null); c.globalAlpha = 1; };      // patates topunun düşeceği yer
A.kalkan = (c, x, y, t) => { c.globalAlpha = 0.2; oval(c, x, y - 36, 50, 54, '#8fdcff', null); c.globalAlpha = 0.8; c.lineWidth = 3; c.strokeStyle = '#dff7ff'; c.beginPath(); c.ellipse(x, y - 36, 50 + Math.sin(t * 3) * 1.5, 54 - Math.sin(t * 3) * 1.5, 0, 0, TAU); c.stroke(); oval(c, x - 22, y - 62, 9, 5, '#ffffff', null, 0, -0.7); c.globalAlpha = 1; };
A.semsiye = (c, x, y, face) => { line(c, [x + face * 20, y - 34, x + face * 44, y - 74], 5, '#a86a4a', INK, 3); c.save(); c.translate(x + face * 46, y - 74); c.rotate(face * 0.55); yol(c, c => { c.moveTo(-40, 8); c.quadraticCurveTo(0, -50, 40, 8); for (let k = 3; k >= 0; k--) c.quadraticCurveTo(-40 + 20 * (k + 0.5), 16, -40 + 20 * k, 8); }, '#ff9cc0', 3); plumeria(c, 0, -16, 1, 0.2); c.restore(); };

/* dojo gösterimleri */
const demo = A.demo; A.demo = (c, x, y, s, id, belt, t) => {
  if (!['top', 'sars', 'kal', 'kar', 's_cic', 's_op', 's_sem', 's_nin'].includes(id)) return demo(c, x, y, s, id, belt, t); const k = t % 1.8; c.save(); c.translate(x, y); c.scale(s, s); const B = (x, o = {}) => A.bunny(c, { x, y: 0, face: 1, belt, ear: -0.3, t, pose: 'dur', ...o }), S = (x, o = {}) => A.sister(c, { x, y: 0, s: 1, t, fit: A.sisFit, ...o });
  if (id === 'top') { const v = k > 0.5; B(-28, { pose: v && k < 0.9 ? 'ucan' : 'dur' }); const q = v ? (k - 0.5) * 70 : 0; oval(c, 14 + q, -18 - Math.sin(Math.min(1, q / 80) * Math.PI) * 50, 15, 15, '#5aa9e6', INK, 3); }
  if (id === 'sars') { const d = k > 0.5; B(0, { y: d ? 0 : -30, pose: d ? 'dur' : 'gok' }); if (d) for (const q of [-1, 1]) { c.globalAlpha = Math.max(0, 1 - (k - 0.5)); c.lineWidth = 5; c.strokeStyle = '#ffd23f'; c.beginPath(); c.arc(0, 0, 20 + (k - 0.5) * 60, q > 0 ? -0.6 : Math.PI - 0.1, q > 0 ? 0.1 : Math.PI + 0.6); c.stroke(); c.globalAlpha = 1; } }
  if (id === 'kal') { B(0); if (k < 1.2) A.kalkan(c, 0, 0, t); else for (let i = 0; i < 6; i++) star(c, Math.cos(i) * (40 + k * 10), -36 + Math.sin(i) * 45, 6, '#dff7ff', 4, null); }
  if (id === 'kar') { const u = k > 0.5 && k < 1.3; S(-24, { pose: u ? 'zip' : 'dur', s: 0.92, y: u ? -8 : 0 }); B(14, { pose: u ? 'ucan' : 'dur', y: u ? -8 : 0 }); if (u) star(c, 56, -40, 15, '#ffd23f', 8, INK, 0.6, t * 6); }
  if (id === 's_cic') { S(-22, { pose: 'selam' }); for (const d of [0, 1]) plumeria(c, 0 + k * 34, -46 - d * 24 - Math.sin(k * 1.7) * 14, 0.9, t * 6); }
  if (id === 's_op') { S(-26, { pose: 'op', mood: 'uyku' }); B(16, { mood: 'mutlu' }); for (let i = 0; i < 3; i++) A.kalp(c, -4 + i * 14, -84 - ((k * 30 + i * 12) % 36), 7); }
  if (id === 's_sem') { S(-8); A.semsiye(c, -8, 0, 1); }
  if (id === 's_nin') { S(-6, { mood: 'gulus' }); c.fillStyle = '#7a6bb0'; for (let i = 0; i < 3; i++) { c.font = `bold ${15 + i * 5}px ${A.FONT}`; c.fillText(['♪', 'z', 'Z'][i], 18 + i * 14, -60 - ((k * 20 + i * 10) % 30)); } }
  c.restore();
};
/* yanındaki Şahsenem: şemsiye ve kardeş tekmesi */
const yoldas = A.yoldas; A.yoldas = (c, a, x, y, t, s) => { if (a.st === 'kar') A.sister(c, { x, y, s: 1, face: a.face, t, pose: 'zip', mood: 'gulus', wind: -8 }); else yoldas(c, a, x, y, t, s); if (a.semK > 0) A.semsiye(c, x, y, a.face); };
})();
