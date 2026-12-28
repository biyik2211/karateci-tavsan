// v0.2 çizimleri: tüneller, taş, gong, kapı, lahana, Koca Turp'un yeni hareketleri, karate efektleri, dojo
(function () {
'use strict';
const A = Art, { INK, TAU, THEME, line, oval, star, rr, hash } = A, TH = Engine.TH;
const ink = th => THEME[th].ink, box = (c, x, y, w, h, r, f, s, lw = 3) => { rr(c, x, y, w, h, r); c.fillStyle = f; c.fill(); if (s) { c.lineWidth = lw; c.strokeStyle = s; c.stroke(); } };

A.caveBack = (c, v, th) => {
  const [k0, k1] = THEME[th].cave || (th === 'kiraz' ? ['#a9805f', '#9a7253'] : ['#0e2233', '#12304a']); c.fillStyle = k0; c.fillRect(v.x1, v.y, v.x2 - v.x1, v.depth + 10);
  c.fillStyle = k1; for (let x = v.x1 + 40; x < v.x2 - 30; x += 74) { const h = hash(x); c.beginPath(); c.ellipse(x + h * 20, v.y + 70 + h * 90, 24 + h * 14, 15 + h * 10, 0, 0, TAU); c.fill(); }
  for (let x = v.x1 + 90; x < v.x2 - 60; x += 210) { c.globalAlpha = 0.25; oval(c, x, v.y + v.depth - 88, 40, 40, '#ffe08a', null); c.globalAlpha = 1; line(c, [x, v.y + v.depth - 58, x, v.y + v.depth - 78], 5, '#8a5a3c', INK, 3); oval(c, x, v.y + v.depth - 90, 7, 11, '#ffb52e', INK, 2.4); }
};
A.cover = (c, q, th) => {
  const T = THEME[th], w = q.x2 - q.x1;
  c.fillStyle = T.soil; c.fillRect(q.x1, q.y, w, TH); c.lineWidth = 3.4; c.strokeStyle = T.ink; c.strokeRect(q.x1, q.y, w, TH);
  line(c, [q.x1, q.y + 8, q.x2, q.y + 8], 13.5, T.grass, T.ink, 5.5); line(c, [q.x1, q.y + 3.5, q.x2, q.y + 3.5], 3.4, T.edge, null);
  if (q.catlak) A.cracks(c, q);
};
A.cracks = (c, q) => {
  c.strokeStyle = INK; c.lineWidth = 3.4; c.lineCap = c.lineJoin = 'round'; const m = (q.x1 + q.x2) / 2;
  for (const [a, h] of [[-58, 30], [-6, 58], [46, 36]]) { c.beginPath(); c.moveTo(m + a, q.y - 1); c.lineTo(m + a + 8, q.y + h * 0.3); c.lineTo(m + a - 4, q.y + h * 0.55); c.lineTo(m + a + 6, q.y + h); c.moveTo(m + a - 4, q.y + h * 0.55); c.lineTo(m + a - 18, q.y + h * 0.75); c.moveTo(m + a + 8, q.y + h * 0.3); c.lineTo(m + a + 24, q.y + h * 0.5); c.stroke(); }
};
A.hidden = (c, v, th, crack) => {                          // kırılmamış gizli mağara: dolu toprak gibi görünür
  const T = THEME[th], w = v.x2 - v.x1; c.fillStyle = T.soil; c.fillRect(v.x1 - 7, v.y + 14, w + 14, v.depth + 330); c.fillStyle = T.soil2;
  for (let x = v.x1 + 24; x < v.x2 - 20; x += 46) { const h = hash(x); c.beginPath(); c.ellipse(x, v.y + 66 + h * 190, 15 + h * 14, 7 + h * 5, 0, 0, TAU); c.fill(); }
  line(c, [v.x1 - 3, v.y + 8, v.x2 + 3, v.y + 8], 13.5, T.grass, T.ink, 5.5); line(c, [v.x1 - 5, v.y + 3.5, v.x2 + 5, v.y + 3.5], 3.4, T.edge, null); if (crack) A.cracks(c, crack);
};
A.block = (c, o, th, t) => {
  const w = o.x2 - o.x1, h = o.y2 - o.y1, K = ink(th);
  if (o.type === 'blok') { const col = THEME[th].blok || (th === 'kiraz') && ['#c98d6b', '#e0ab88'] || ['#3a8a78', '#58b79c']; box(c, o.x1, o.y1, w, h, 12, col[0], K, 3.4); c.fillStyle = col[1]; for (let y = o.y1 + 12, i = 0; y < o.y2 - 16; y += 30, i++) { rr(c, o.x1 + 6 + (i % 2) * 10, y, w - 22, 16, 6); c.fill(); } line(c, [o.x1 + 5, o.y1 + 3, o.x2 - 5, o.y1 + 3], 8, THEME[th].grass, K, 5); }
  if (o.type === 'tas') { box(c, o.x1 - 4, o.y1, w + 8, h + 4, 20, '#a7a4b8', K, 3.6); c.fillStyle = '#c9c7d8'; rr(c, o.x1 + 5, o.y1 + 12, w * 0.4, h * 0.5, 10); c.fill(); const m = (o.x1 + o.x2) / 2, y = (o.y1 + o.y2) / 2; oval(c, m, y, 19, 19, '#ff8a2a', K, 3); c.strokeStyle = '#fff'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(m - 9, y + 6); c.quadraticCurveTo(m - 6, y - 10, m + 2, y - 3); c.quadraticCurveTo(m + 9, y + 3, m + 9, y - 8); c.stroke(); }
};
A.door = (c, o, floor, th, t) => {                         // kapı: gong çalınca yukarı kayar
  const K = ink(th), up = o.gone ? Math.min(1, (t - o.openT) / 0.7) * 168 : 0, m = (o.x1 + o.x2) / 2;
  c.save(); c.beginPath(); c.rect(m - 60, floor - 184, 120, 190); c.clip(); box(c, o.x1 - 4, floor - 172 - up, 42, 176, 6, '#c2553f', K, 3.4); for (let y = floor - 156; y < floor; y += 34) for (const x of [o.x1 + 8, o.x2 - 8]) oval(c, x, y - up, 4, 4, '#ffd23f', K, 2); c.restore();
  for (const d of [-32, 32]) line(c, [m + d, floor + 2, m + d, floor - 176], 13, '#8a3d52', K); c.beginPath(); c.moveTo(m - 84, floor - 170); c.quadraticCurveTo(m - 40, floor - 184, m, floor - 214); c.quadraticCurveTo(m + 40, floor - 184, m + 84, floor - 170); c.lineTo(m + 60, floor - 158); c.lineTo(m - 60, floor - 158); c.closePath(); c.fillStyle = '#5a6fc0'; c.fill(); c.lineWidth = 3.4; c.strokeStyle = K; c.stroke();
};
A.gong = (c, g, th, t) => {
  const s = g.t < 1.2 ? Math.sin(g.t * 26) * 0.3 * (1.2 - g.t) : 0, K = ink(th);
  if (!g.done) { c.globalAlpha = 0.2 + 0.12 * Math.sin(t * 5); oval(c, g.x, g.y, 58, 58, '#ffe08a', null); c.globalAlpha = 1; }
  for (const d of [-40, 40]) line(c, [g.x + d, g.y + 54, g.x + d, g.y - 44], 8, '#8a3d52', K); line(c, [g.x - 50, g.y - 44, g.x + 50, g.y - 44], 9, '#8a3d52', K);
  c.save(); c.translate(g.x, g.y - 42); c.rotate(s); line(c, [-13, 0, -13, 20], 2, '#fff3c4', K, 2); line(c, [13, 0, 13, 20], 2, '#fff3c4', K, 2); oval(c, 0, 42, 30, 30, '#ffc83a', K, 3.4); oval(c, 0, 42, 20, 20, null, '#d9932b', 3); oval(c, 0, 42, 8, 8, '#ffe79a', '#d9932b', 2.4); c.restore();
};
A.wave = (c, q, floor) => { const k = 1 + Math.sin(q.t * 20) * 0.1; c.save(); c.translate(q.x, floor); c.scale(q.d * k, k); c.beginPath(); c.moveTo(-26, 2); c.quadraticCurveTo(-6, -8, 2, -36); c.quadraticCurveTo(24, -26, 12, -14); c.quadraticCurveTo(22, -8, 26, 2); c.closePath(); c.fillStyle = '#ffd23f'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); c.restore(); };

const plat = A.platform; A.platform = (c, p, th, t) => {
  if (p.kind === 'kapak' || p.kind === 'ust' || p.gone > 0) return;
  if (p.kind !== 'kuru') { plat(c, p, th); if (p.mv) { c.globalAlpha = 0.5; const m = (p.x1 + p.x2) / 2, v = p.mv.dy ? 1 : 0; for (const d of [-1, 1]) { c.save(); c.translate(m + (v ? 0 : d * 20), p.y + 15 + (v ? d * 8 : 0)); c.rotate(v ? (d > 0 ? Math.PI / 2 : -Math.PI / 2) : d > 0 ? 0 : Math.PI); c.beginPath(); c.moveTo(-4, -6); c.lineTo(5, 0); c.lineTo(-4, 6); c.closePath(); c.fillStyle = INK; c.fill(); c.restore(); } c.globalAlpha = 1; } return; }
  const sh = p.st > 0 ? Math.sin(t * 60) * 3 : 0, w = p.x2 - p.x1, n = 4;                                     // çürük: kırık tahtalar
  for (let i = 0; i < n; i++) box(c, p.x1 + w * i / n + 1 + sh * (i % 2 ? 1 : -1), p.y + (p.st > 0 ? Math.abs(sh) * (i % 2) : 0), w / n - 3, 15, 4, (THEME[th].kuru || ['#c8925e', '#d9a873'])[i % 2], ink(th), 2.8);
  line(c, [p.x1 + 6, p.y + 20, p.x2 - 6, p.y + 20], 2.4, '#8b5f49', null);
};
const foe = A.foe; A.foe = (c, f, t) => {
  if (f.kind !== 'lahana') return foe(c, f, t);
  c.save(); c.translate(f.x, f.y); const d = !!f.dead;
  if (d) { if (f.dead > 1.1) { c.restore(); return; } c.translate(f.kx * f.dead * 240, -120 * Math.sin(f.dead * 2.6)); c.rotate(f.kx * f.dead * 9); c.globalAlpha = Math.max(0, 1 - f.dead); } else c.scale(f.look * (f.turn > 0.6 ? 0.75 : 1), 1);
  for (const q of [-1, 1]) oval(c, q * 10, -3 - Math.max(0, Math.sin(f.t * 6) * q) * 4, 9, 5, '#7a4b3a', INK, 2.4);
  oval(c, 0, -28, 28, 25, '#9fdc7c', INK, 2.8); c.strokeStyle = '#6fb653'; c.lineWidth = 3; for (const a of [-16, 0, 14]) { c.beginPath(); c.moveTo(a * 0.4, -52); c.quadraticCurveTo(a * 1.6, -34, a, -8); c.stroke(); }
  c.beginPath(); c.moveTo(-27, -34); c.quadraticCurveTo(-34, -56, -12, -50); c.quadraticCurveTo(0, -62, 14, -50); c.quadraticCurveTo(32, -54, 26, -34); c.quadraticCurveTo(0, -46, -27, -34); c.fillStyle = '#c4ef9f'; c.fill(); c.lineWidth = 2.8; c.strokeStyle = INK; c.stroke();
  c.fillStyle = INK; for (const q of [2, 16]) { oval(c, q, -28, 4.4, 5, d ? null : '#fff', INK, 2); if (!d) { c.fillStyle = INK; c.beginPath(); c.arc(q + 1.4, -27, 2.2, 0, TAU); c.fill(); } } line(c, [-4, -38, 5, -34], 2.6, INK, null); line(c, [22, -38, 14, -34], 2.6, INK, null);
  if (!d) { c.beginPath(); c.moveTo(24, -50); c.quadraticCurveTo(36, -56, 46, -50); c.quadraticCurveTo(48, -20, 35, -4); c.quadraticCurveTo(22, -20, 24, -50); c.fillStyle = '#9fb3d9'; c.fill(); c.lineWidth = 3; c.stroke(); star(c, 35, -32, 8, '#ffd23f', 5, INK); }
  c.restore();
};
const radish = A.radish; A.radish = (c, b, t) => {
  if (b.st !== 'yuvar') return radish(c, b, t);
  c.save(); c.translate(b.x, b.y - 48); c.scale(0.86, 0.86); c.rotate(b.dir * b.t * 9); c.translate(0, 58); radish(c, { ...b, x: 0, y: 0, dir: 0 }, t); c.restore();
  for (let i = 1; i < 4; i++) line(c, [b.x - b.dir * (50 + i * 12), b.y - 20 * i, b.x - b.dir * (80 + i * 16), b.y - 20 * i], 4, '#ffffffaa', null);
};
/* karate efektleri: tavşanın çevresinde. x, y ayak noktası */
A.fxBack = (c, x, y, atk, face, ch, t) => {
  if (atk === 'dash') for (let i = 0; i < 5; i++) { const q = 26 + (i % 2) * 22, h = y - 12 - i * 13; line(c, [x - face * q, h, x - face * (q + 58 + (i * 37 % 30)), h], 6 - (i % 3), i % 2 ? '#bff8ff' : '#ffffff', null); }
  if (atk === 'gok') { for (let i = 0; i < 4; i++) { c.globalAlpha = 0.6 - i * 0.13; oval(c, x + Math.sin(t * 40 + i) * 4, y - 40 - i * 24, 26 - i * 4, 30 - i * 3, i % 2 ? '#ffd23f' : '#ff8a2a', null); } c.globalAlpha = 1; }
  if (ch > 0.12) { const k = Math.min(1, ch / 0.5); c.globalAlpha = 0.25 + 0.3 * k; oval(c, x, y - 34, 26 + 34 * k + Math.sin(t * 30) * 3 * k, 30 + 34 * k, k >= 1 ? '#ff8a2a' : '#ffe08a', null); c.globalAlpha = 1; if (k >= 1) for (let i = 0; i < 5; i++) { const a = t * 6 + i * TAU / 5; star(c, x + Math.cos(a) * 54, y - 34 + Math.sin(a) * 50, 7, '#ffd23f', 4, null); } }
};
A.fxFront = (c, x, y, atk, face, t) => {
  if (atk === 'heli') {                                    // kulaklar pervane gibi döner
    const a = Math.cos(t * 34) * 50; c.globalAlpha = 0.5; oval(c, x, y - 84, 54, 11, '#ffffff', '#ffb3c9', 3); c.globalAlpha = 1; line(c, [x - a, y - 84 - Math.sin(t * 34) * 5, x + a, y - 84 + Math.sin(t * 34) * 5], 9, '#fff6f2'); oval(c, x, y - 84, 6, 5, '#ffb3c9', INK, 2.4);
    for (let i = 0; i < 3; i++) { const k = (t * 2.4 + i / 3) % 1; c.globalAlpha = 0.8 * (1 - k); line(c, [x - 16 + i * 16, y + 8 + k * 40, x - 16 + i * 16, y + 24 + k * 40], 4, '#ffffff', null); } c.globalAlpha = 1;
  }
  if (atk === 'donen') { c.lineCap = 'round'; for (const [r, w, col] of [[78, 9, '#ffffffcc'], [64, 5, '#ffd23fcc']]) { c.beginPath(); c.ellipse(x, y - 28, r, r * 0.27, 0, t * 26 % TAU, t * 26 % TAU + 4.2); c.lineWidth = w; c.strokeStyle = col; c.stroke(); } }
  if (atk === 'ejder') { c.save(); c.translate(x + face * 74, y - 32); c.scale(face, 1); for (let i = 5; i > 0; i--) oval(c, -i * 13, Math.sin(t * 30 + i) * 7, 15 - i * 1.4, 14 - i * 1.4, i % 2 ? '#ffb347' : '#ff8a2a', INK, 2.6); oval(c, 8, 0, 25, 20, '#ff8a2a', INK, 3); c.beginPath(); c.moveTo(24, -4); c.lineTo(48, -13); c.lineTo(38, 0); c.lineTo(48, 12); c.lineTo(22, 9); c.closePath(); c.fillStyle = '#ffd23f'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); for (const q of [-6, 6]) line(c, [q, -17, q - 9, -31], 4, '#ffd23f', INK, 3); oval(c, 11, -5, 5, 5, '#fff', INK, 2.2); oval(c, 12.5, -5, 2, 2, INK, null); c.restore(); }
};
/* dojo kartındaki canlı gösterim */
A.demo = (c, x, y, s, id, belt, t) => {
  c.save(); c.translate(x, y); c.scale(s, s); const k = t % 1.8, B = (o, at, ch = 0) => { A.fxBack(c, o.x || 0, o.y, at, 1, ch, t); A.bunny(c, { x: 0, face: 1, belt, ear: -0.3, t, ...o }); A.fxFront(c, o.x || 0, o.y, at, 1, t); };
  if (id === 'don') { const on = k < 1.1; B({ y: 0, pose: on ? 'donen' : 'dur', face: on && Math.sin(t * 26) < 0 ? -1 : 1 }, on && 'donen'); }
  if (id === 'ati') { const d = k > 0.7 && k < 1.05, q = k < 0.7 ? 0 : d ? (k - 0.7) / 0.35 : 1; B({ x: -34 + 68 * q, y: 0, pose: d ? 'ucan' : 'dur' }, d && 'dash'); }
  if (id === 'uc') { const j = k < 0.35, h = k >= 0.35 && k < 1.35, yy = j ? -k / 0.35 * 10 : h ? -10 - (k - 0.35) * 26 : -36 * (1 - (k - 1.35) / 0.45); B({ y: yy, pose: h ? 'heli' : k > 1.35 ? 'suz' : 'zip' }, h && 'heli'); }
  if (id === 'gok') { const j = k < 0.6, d = k > 0.6 && k < 0.85, yy = j ? -Math.sin(k / 0.6 * Math.PI / 2) * 26 : d ? -26 + (k - 0.6) / 0.25 * 26 : 0; B({ y: yy, pose: j ? 'zip' : d ? 'gok' : 'dur' }, d && 'gok'); if (k > 0.85 && k < 1.15) for (const q of [-1, 1]) star(c, q * (30 + (k - 0.85) * 90), -4, 10, '#ffd23f', 5, INK); }
  if (id === 'ejd') { const ch = k < 0.95, p = k >= 0.95 && k < 1.45; B({ x: -22, y: 0, pose: p ? 'ejder' : 'dur' }, p && 'ejder', ch ? k : 0); }
  c.restore();
};
})();
