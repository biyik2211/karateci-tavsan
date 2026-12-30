// Bölüm 3-10 çizimleri: yerler, yeni platformlar, Gaga, Köstebek, Vırvır, Ay Feneri ve yıldızlar
(function () {
'use strict';
const A = Art, { INK, TAU, THEME, line, oval, star, rr, hash } = A;
const box = (c, x, y, w, h, r, f, s = INK, lw = 3) => { rr(c, x, y, w, h, r); c.fillStyle = f; c.fill(); if (s) { c.lineWidth = lw; c.strokeStyle = s; c.stroke(); } };
const glow = (c, x, y, r, col, a) => { c.globalAlpha = a; oval(c, x, y, r, r, col, null); c.globalAlpha = a * 1.4; oval(c, x, y, r * 0.62, r * 0.62, col, null); c.globalAlpha = 1; };

Object.assign(THEME.kiraz, { day: true, fx: 'petal' }); Object.assign(THEME.bambu, { fx: 'firefly' });
Object.assign(THEME, {
  kasaba: { sky: ['#1b1642', '#4a2f74', '#b5638f'], far: '#3a2a66', mid: '#33245c', near: '#2a1d4d', soil: '#5a4378', soil2: '#4b3768', grass: '#a57fc4', edge: '#e6c6ff', ink: '#1a1033', slab: ['#a8674a', '#d79468'], blok: ['#7d4f73', '#a06d93'], cave: ['#241a40', '#33265a'], fx: 'firefly' },
  gol: { sky: ['#8fdcd6', '#cdf3e4', '#fff3cf'], far: '#8ecfc4', mid: '#7cc4b4', near: '#5fae9b', soil: '#d9c08a', soil2: '#c7aa70', grass: '#6cc46a', edge: '#3f9a55', ink: INK, day: true, slab: ['#b98a5c', '#dcb184'], blok: ['#9a8a6a', '#bdab86'], cave: ['#8d7a55', '#7e6c4a'], fx: 'petal' },
  ruzgar: { sky: ['#6fb9f5', '#b4e0ff', '#f3fbff'], far: '#a9d3ee', mid: '#a7dcae', near: '#86cc86', soil: '#e2c290', soil2: '#d0ac76', grass: '#9ad95f', edge: '#5fae3f', ink: INK, day: true, slab: ['#c08a58', '#e3b583'], blok: ['#b48b6b', '#d3ab88'], cave: ['#9a7a55', '#8a6b48'], fx: 'petal' },
  magara: { sky: ['#1a1436', '#2b2254', '#3f2f6e'], far: '#2a2150', mid: '#2a2150', near: '#221a43', soil: '#4a3f70', soil2: '#3d3360', grass: '#7a6bb0', edge: '#b7a6ee', ink: '#120c26', slab: ['#6a5c98', '#8f80c0'], blok: ['#574a84', '#7566a6'], cave: ['#1c1538', '#2a2150'], fx: 'firefly' },
  kar: { sky: ['#a5cdf2', '#d6ebfb', '#ffffff'], far: '#b9cfe8', mid: '#cfe0f2', near: '#e4eef9', soil: '#a9bfda', soil2: '#96aecd', grass: '#ffffff', edge: '#d3e7fb', ink: '#34405f', day: true, slab: ['#a67f63', '#ffffff'], blok: ['#8fa8c8', '#b3c8e2'], cave: ['#6b82a6', '#7d94b6'], fx: 'snow' },
  tatli: { sky: ['#ffc4e3', '#ffe0ef', '#fff6dc'], far: '#f7b9dc', mid: '#ffd0e4', near: '#ffe2b8', soil: '#d79a66', soil2: '#c48553', grass: '#ffb3d6', edge: '#ffe1ef', ink: '#5a2f45', day: true, slab: ['#e8b56c', '#fff3dc'], blok: ['#c97f9e', '#f0adc6'], cave: ['#8a5636', '#9b6340'], kuru: ['#7a4630', '#935a3e'], fx: 'sprinkle' },
  gok: { sky: ['#ff9fb8', '#ffd0a8', '#fff2c9'], far: '#ffc3b8', mid: '#ffdccf', near: '#fff0e4', soil: '#fff4ea', soil2: '#ffe0d2', grass: '#ffffff', edge: '#ffd9e6', ink: '#6b4768', day: true, slab: ['#f2c14e', '#ffe9a8'], blok: ['#f0c9a0', '#ffe3c2'], cave: ['#e0b6b0', '#d3a49f'], fx: 'petal' },
  kule: { sky: ['#0f1238', '#2a2560', '#5b3f86'], far: '#231f52', mid: '#201b4a', near: '#1a163d', soil: '#4a4775', soil2: '#3d3a66', grass: '#6f6bb0', edge: '#b3b0f0', ink: '#0d0b26', slab: ['#7a5a80', '#a884ab'], blok: ['#55528a', '#7471ad'], cave: ['#191640', '#262255'], fx: 'firefly' },
});

/* ---------- gökyüzü ve uzaklar ---------- */
const skyC = {}, old = A.backdrop, oldProp = A.prop;
const rep = (c, par, sp, cx, W, f) => A.katta(c, par, () => { const o = cx * par, i0 = Math.floor(o / sp) - 1; for (let i = i0; i < i0 + W / sp + 3; i++) f(i, i * sp - o + hash(i + 3) * sp * 0.35); });
function cloud(c, x, y, s, col) { c.fillStyle = col; c.beginPath(); for (const [a, b, r] of [[-34, 4, 20], [-10, -8, 27], [20, -3, 24], [44, 6, 16]]) { c.moveTo(x + (a + r) * s, y + b * s); c.arc(x + a * s, y + b * s, r * s, 0, TAU); } c.rect(x - 40 * s, y + 4 * s, 90 * s, 18 * s); c.fill(); }
function moon(c, x, y, r) { glow(c, x, y, r * 2, '#fff6cf', 0.13); oval(c, x, y, r, r, '#fff3c9', null); c.globalAlpha = 0.35; for (const [a, b, q] of [[-0.35, -0.2, 0.2], [0.3, 0.25, 0.26], [0.1, -0.5, 0.13]]) oval(c, x + a * r, y + b * r, q * r, q * r, '#e6d29a', null); c.globalAlpha = 1; }
function stars(c, W, H, t) { c.fillStyle = '#fff'; for (let i = 0; i < 34; i++) { c.globalAlpha = 0.3 + 0.5 * Math.abs(Math.sin(t + i)); c.fillRect(hash(i) * W, hash(i + 50) * H * 0.55, 2.4, 2.4); } c.globalAlpha = 1; }
A.backdrop = (c, th, W, H, cx, cy, t) => {
  if (th === 'kiraz' || th === 'bambu') return old(c, th, W, H, cx, cy, t);
  const T = THEME[th], g = skyC[th + H] || (skyC[th + H] = (() => { const q = c.createLinearGradient(0, 0, 0, H); T.sky.forEach((s, i) => q.addColorStop(i / 2, s)); return q; })());
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  const lift = Math.max(-60, Math.min(60, cy * 0.04)), hills = (col, par, base, amp, wl) => A.katta(c, par, () => { const o = cx * par; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 24; x += 24) c.lineTo(x, base - lift * par * 4 - (Math.sin((x + o) / wl) + Math.sin((x + o) / wl * 0.43 + 2) * 0.8) * amp); c.lineTo(W + 24, H); c.fillStyle = col; c.fill(); });
  const peaks = (col, cap, par, base, sp, h) => rep(c, par, sp, cx, W, (i, x) => { const k = h * (0.7 + hash(i) * 0.5), b = base - lift * par * 4; c.beginPath(); c.moveTo(x - sp * 0.8, b + 40); c.lineTo(x, b - k); c.lineTo(x + sp * 0.8, b + 40); c.fillStyle = col; c.fill(); if (cap) { const m = 0.3, q = sp * 0.8 * k * m / (k + 40); c.beginPath(); c.moveTo(x, b - k); c.lineTo(x + q, b - k * (1 - m)); c.lineTo(x + q * 0.35, b - k * (1 - m * 0.7)); c.lineTo(x, b - k * (1 - m * 1.15)); c.lineTo(x - q * 0.4, b - k * (1 - m * 0.7)); c.lineTo(x - q, b - k * (1 - m)); c.closePath(); c.fillStyle = cap; c.fill(); } });
  if (th === 'kasaba') {
    stars(c, W, H, t); moon(c, W * 0.74, 96, 44);
    for (const [par, sp, col, base] of [[0.1, 120, '#3a2a66', H * 0.74], [0.22, 170, '#2d2054', H * 0.86]]) rep(c, par, sp, cx, W, (i, x) => { const h = 70 + hash(i) * 90, w = sp * 0.72, y = base - h - lift * par * 4; c.fillStyle = col; c.fillRect(x, y, w, H - y); c.beginPath(); c.moveTo(x - 18, y - 4); c.quadraticCurveTo(x + w * 0.25, y - 10, x + w / 2, y - 38); c.quadraticCurveTo(x + w * 0.75, y - 10, x + w + 18, y - 4); c.lineTo(x + w, y + 8); c.lineTo(x, y + 8); c.fill(); c.fillStyle = '#ffd27a'; for (let k = 0; k < 4; k++) if (hash(i * 7 + k) > 0.35) { c.globalAlpha = par > 0.2 ? 0.75 : 0.45; c.fillRect(x + 14 + (k % 2) * w * 0.42, y + 22 + (k >> 1) * 38, w * 0.24, 20); } c.globalAlpha = 1; });
    for (let k = 0; k < 2; k++) rep(c, 0.32 + k * 0.1, 86, cx, W, (i, x) => { const y = 50 + k * 46 + Math.sin(i * 1.3) * 12 + Math.sin(t * 1.5 + i) * 3; glow(c, x, y, 26, '#ff9d5c', 0.13); oval(c, x, y, 10, 11, ['#ff8a5c', '#ffd23f', '#ff7fa6'][((i % 3) + 3) % 3], null); c.fillStyle = '#5a2f45'; c.fillRect(x - 5, y - 13, 10, 3); c.fillRect(x - 5, y + 10, 10, 3); });
  }
  if (th === 'gol') { oval(c, W * 0.7, 104, 48, 48, '#fff6c9', null); hills(T.far, 0.08, H * 0.56, 30, 180); A.katta(c, 0.12, () => { c.fillStyle = '#7fd2d8'; c.fillRect(0, H * 0.62, W, H * 0.4); c.fillStyle = '#ffffff88'; for (let i = 0; i < 26; i++) c.fillRect((hash(i) * W * 1.4 - cx * 0.12 % W + t * 8 + W * 2) % (W + 60) - 60, H * (0.64 + hash(i + 30) * 0.3), 26 + hash(i + 8) * 40, 2.6); }); hills(T.near, 0.28, H * 0.93, 14, 130); }
  if (th === 'ruzgar') {
    oval(c, W * 0.18, 84, 40, 40, '#fff3b0', null); for (let k = 0; k < 6; k++) cloud(c, ((hash(k) * W * 1.6 + t * (14 + k * 4) - cx * 0.06) % (W + 200) + W + 200) % (W + 200) - 100, 50 + hash(k + 5) * 150, 0.8 + hash(k + 2) * 0.8, '#ffffffcc');
    hills(T.mid, 0.12, H * 0.7, 34, 190); rep(c, 0.12, 330, cx, W, (i, x) => { const y = H * 0.64 - lift * 0.5; c.beginPath(); c.moveTo(x - 13, y + 60); c.lineTo(x - 7, y - 52); c.lineTo(x + 7, y - 52); c.lineTo(x + 13, y + 60); c.fillStyle = '#fff'; c.fill(); for (let q = 0; q < 4; q++) { c.save(); c.translate(x, y - 52); c.rotate(t * 1.6 + i + q * TAU / 4); c.fillStyle = '#ff9d8a'; c.fillRect(3, -5, 50, 11); c.restore(); } oval(c, x, y - 52, 5, 5, '#6b4768', null); }); hills(T.near, 0.26, H * 0.84, 22, 130);
  }
  if (th === 'magara') {
    for (const [par, col, h, sp] of [[0.12, '#352a62', 130, 92], [0.26, '#241b48', 90, 74]]) rep(c, par, sp, cx, W, (i, x) => { const k = h * (0.4 + hash(i) * 0.8); c.fillStyle = col; c.beginPath(); c.moveTo(x - sp * 0.42, -4); c.quadraticCurveTo(x - 6, k * 0.5, x, k); c.quadraticCurveTo(x + 6, k * 0.5, x + sp * 0.42, -4); c.fill(); c.beginPath(); c.moveTo(x - sp * 0.4, H); c.quadraticCurveTo(x - 6, H - k * 0.9, x + 4, H - k * 1.4); c.quadraticCurveTo(x + 10, H - k * 0.9, x + sp * 0.5, H); c.fill(); });
    rep(c, 0.18, 210, cx, W, (i, x) => { const y = H * (0.3 + hash(i + 7) * 0.4); glow(c, x, y, 34, '#8ef0ff', 0.08 + 0.04 * Math.sin(t * 2 + i)); star(c, x, y, 9, '#9fe9ff', 4, null, 0.4); });
  }
  if (th === 'kar') { oval(c, W * 0.8, 80, 36, 36, '#fffbe2', null); peaks('#a9c4e2', '#fff', 0.06, H * 0.72, 210, 230); peaks('#bfd5ec', '#fff', 0.14, H * 0.82, 160, 140); hills(T.near, 0.26, H * 0.86, 18, 130); }
  if (th === 'tatli') {
    for (let k = 0; k < 4; k++) cloud(c, ((hash(k) * W * 1.5 + t * 7 - cx * 0.05) % (W + 200) + W + 200) % (W + 200) - 100, 60 + hash(k + 5) * 90, 1, '#fff6ffcc');
    rep(c, 0.1, 220, cx, W, (i, x) => { const b = H * 0.74 - lift * 0.4, h = 110 + hash(i) * 60; c.beginPath(); c.moveTo(x - 46, b - h * 0.5); c.lineTo(x, b + 60); c.lineTo(x + 46, b - h * 0.5); c.fillStyle = '#eab77c'; c.fill(); const col = ['#ffb0d0', '#c9f0dc', '#fff0b8'][((i % 3) + 3) % 3]; for (const [a, y, r] of [[-22, 0, 30], [22, 0, 30], [0, -32, 32]]) oval(c, x + a, b - h * 0.5 + y - 12, r, r, col, null); oval(c, x, b - h * 0.5 - 80, 9, 9, '#ff5f7f', null); });
    hills(T.mid, 0.18, H * 0.76, 24, 120); hills(T.near, 0.28, H * 0.88, 16, 100);
  }
  if (th === 'gok') {
    oval(c, W * 0.5, H * 0.42, 84, 84, '#fff6d6', null); rep(c, 0.07, 460, cx, W, (i, x) => { const b = H * 0.72 - lift * 0.3; c.fillStyle = '#ffb9ac'; for (const [a, w, h] of [[-70, 40, 80], [0, 60, 150], [66, 40, 96]]) { c.fillRect(x + a - w / 2, b - h, w, h + 40); for (let q = 0; q < 2; q++) { const y = b - h + q * 46; c.beginPath(); c.moveTo(x + a - w * 0.85, y); c.quadraticCurveTo(x + a - w * 0.3, y - 6, x + a, y - 28); c.quadraticCurveTo(x + a + w * 0.3, y - 6, x + a + w * 0.85, y); c.fill(); } } });
    for (const [par, y, s, col] of [[0.1, 0.72, 1.7, '#ffd6cb'], [0.2, 0.84, 2, '#ffe9de'], [0.32, 0.97, 2.3, '#fffaf4']]) rep(c, par, 118 * s * 0.6, cx, W, (i, x) => cloud(c, x, H * y + Math.sin(t * 0.6 + i) * 4 - lift * par * 3, s, col));
  }
  if (th === 'kule') {
    stars(c, W, H, t); moon(c, W * 0.62, 150, 92);
    rep(c, 0.1, 400, cx, W, (i, x) => { const b = H + 20; c.fillStyle = T.far; for (let q = 0; q < 6; q++) { const w = 100 - q * 11, y = b - 70 - q * 62; c.fillRect(x - w / 2, y, w, 70); c.beginPath(); c.moveTo(x - w * 0.85, y + 6); c.quadraticCurveTo(x - w * 0.4, y - 2, x, y - 20); c.quadraticCurveTo(x + w * 0.4, y - 2, x + w * 0.85, y + 6); c.fill(); if (hash(i + q) > 0.4) { c.fillStyle = '#ffd27a99'; c.fillRect(x - 8, y + 22, 16, 20); c.fillStyle = T.far; } } });
    hills(T.near, 0.26, H * 0.92, 20, 110); for (let k = 0; k < 4; k++) cloud(c, ((hash(k) * W * 1.5 - t * 10 - cx * 0.2) % (W + 200) + W + 200) % (W + 200) - 100, H * (0.55 + hash(k + 5) * 0.35), 1.3, '#6b5aa03d');
  }
};

/* ---------- süsler ---------- */
A.prop = (c, th, i, x, y, t) => {
  if (th === 'kiraz' || th === 'bambu') return oldProp(c, th, i, x, y, t);
  const h = hash(i * 3.3), s = 0.8 + hash(i + 77) * 0.5, K = THEME[th].ink, v = h < 0.4 ? 0 : h < 0.72 ? 1 : 2, sw = Math.sin(t * 1.5 + i) * 0.06;
  c.save(); c.translate(x, y + 4); c.scale(s, s);
  const bush = (col, r = 1) => { for (const [a, q] of [[-20, 17], [18, 19], [0, 25]]) oval(c, a * r, -q * 0.6 * r, q * r, q * r, col, K, 2.6); };
  if (th === 'kasaba') {
    if (v === 0) { line(c, [0, 0, 0, -118], 8, '#7a4a5c', K); line(c, [0, -112, 30, -112], 6, '#7a4a5c', K); c.save(); c.translate(30, -110); c.rotate(sw * 2); glow(c, 0, 26, 44, '#ffb45c', 0.2); oval(c, 0, 26, 17, 19, '#ff9a4d', K, 2.6); oval(c, 0, 26, 6, 11, '#fff0b0', null); c.restore(); }
    if (v === 1) { box(c, -22, -36, 44, 36, 8, '#8a5a44', K, 2.6); line(c, [-21, -26, 21, -26], 3, '#d7a07a', null); line(c, [-21, -11, 21, -11], 3, '#d7a07a', null); }
    if (v === 2) bush('#6c5aa0');
  }
  if (th === 'gol') {
    if (v === 0) for (const [a, H] of [[-16, 78], [-2, 104], [12, 86], [24, 64]]) { c.save(); c.translate(a, 0); c.rotate(sw + a * 0.004); line(c, [0, 0, 0, -H], 4, '#4f9f58', K, 3); oval(c, 0, -H, 5.5, 14, '#a8683f', K, 2.4); c.restore(); }
    if (v === 1) bush('#7fce74');
    if (v === 2) for (let k = 0; k < 6; k++) { c.save(); c.translate(0, -8); c.rotate((k - 2.5) * 0.42); oval(c, 0, -14, 7, 15, k % 2 ? '#ffb3d0' : '#ffd6e6', K, 2.2); c.restore(); }
  }
  if (th === 'ruzgar') {
    if (v === 0) { line(c, [0, 0, 0, -84], 5, '#fff', K, 4); for (let q = 0; q < 4; q++) { c.save(); c.translate(0, -84); c.rotate(t * 5 + i + q * TAU / 4); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(6, -30, 28, -24); c.closePath(); c.fillStyle = ['#ff8a2a', '#5aa9e6', '#ffd23f', '#ff7fb0'][q]; c.fill(); c.lineWidth = 2.4; c.strokeStyle = K; c.stroke(); c.restore(); } oval(c, 0, -84, 5, 5, '#fff', K, 2.2); }
    if (v === 1) bush('#b4e37c'); if (v === 2) for (let k = -2; k <= 2; k++) line(c, [k * 6, 0, k * 8 + 8 + sw * 60, -20, k * 9 + 22 + sw * 120, -32], 4, '#6fbf4a', K, 3);
  }
  if (th === 'magara') {
    if (v === 0) { c.beginPath(); c.moveTo(-24, 0); c.quadraticCurveTo(-8, -40, -2, -86); c.quadraticCurveTo(8, -40, 26, 0); c.closePath(); c.fillStyle = '#5b4e8c'; c.fill(); c.lineWidth = 3; c.strokeStyle = K; c.stroke(); }
    if (v === 1) for (const [a, k] of [[-14, 0.8], [10, 1.2]]) { glow(c, a, -24 * k, 30 * k, '#b48cff', 0.16); line(c, [a, 0, a, -18 * k], 7 * k, '#efe2ff', K); c.beginPath(); c.ellipse(a, -19 * k, 17 * k, 15 * k, 0, Math.PI, 0); c.closePath(); c.fillStyle = '#b48cff'; c.fill(); c.lineWidth = 2.6; c.strokeStyle = K; c.stroke(); }
    if (v === 2) { oval(c, -10, -9, 18, 13, '#5b4e8c', K, 2.6); oval(c, 14, -6, 12, 9, '#6d5fa3', K, 2.6); }
  }
  if (th === 'kar') {
    if (v < 2) { line(c, [0, 0, 0, -26], 11, '#8d6248', K); for (let q = 0; q < 3; q++) { const w = 44 - q * 11, b = -20 - q * 30; c.beginPath(); c.moveTo(-w, b); c.lineTo(0, b - 50); c.lineTo(w, b); c.quadraticCurveTo(0, b + 10, -w, b); c.fillStyle = '#5f9f8a'; c.fill(); c.lineWidth = 2.8; c.strokeStyle = K; c.stroke(); c.beginPath(); c.moveTo(-w * 0.45, b - 27); c.lineTo(0, b - 48); c.lineTo(w * 0.45, b - 27); c.quadraticCurveTo(0, b - 16, -w * 0.45, b - 27); c.fillStyle = '#fff'; c.fill(); } }
    else { oval(c, 0, -20, 24, 22, '#fff', K, 2.8); oval(c, 0, -52, 17, 16, '#fff', K, 2.8); c.fillStyle = K; for (const q of [-5, 7]) { c.beginPath(); c.arc(q, -55, 2.2, 0, TAU); c.fill(); } line(c, [2, -50, 16, -47], 4, '#ff9433', K, 2.6); line(c, [-14, -40, 14, -40], 6, '#5aa9e6', K, 3); }
  }
  if (th === 'tatli') {
    if (v === 0) { line(c, [0, 0, 0, -78], 6, '#fff', K, 4); const q = ['#ff7fb0', '#8fd9c4', '#ffd23f'][i % 3 < 0 ? 0 : i % 3]; oval(c, 0, -96, 29, 29, q, K, 3); c.beginPath(); for (let a = 0; a < 15; a += 0.3) c.lineTo(Math.cos(a) * a * 1.7, -96 + Math.sin(a) * a * 1.7); c.lineWidth = 4; c.strokeStyle = '#fff'; c.stroke(); }
    if (v === 1) { line(c, [0, 0, 0, -58], 11, '#fff', K); c.beginPath(); c.arc(16, -58, 16, Math.PI, 0); c.lineWidth = 16; c.strokeStyle = K; c.stroke(); c.lineWidth = 11; c.strokeStyle = '#fff'; c.stroke(); for (let q = 0; q < 5; q++) line(c, [-5, -6 - q * 13, 5, -12 - q * 13], 4, '#ff5f8f', null); }
    if (v === 2) { c.beginPath(); c.moveTo(-20, -24); c.lineTo(20, -24); c.lineTo(14, 0); c.lineTo(-14, 0); c.closePath(); c.fillStyle = '#c98a5a'; c.fill(); c.lineWidth = 2.8; c.strokeStyle = K; c.stroke(); for (const [a, b, r] of [[-11, -30, 13], [11, -30, 13], [0, -42, 13]]) oval(c, a, b, r, r, '#fff0f6', K, 2.4); oval(c, 0, -57, 6, 6, '#ff5f7f', K, 2.2); }
  }
  if (th === 'gok') { if (v === 0) { cloud(c, 0, -26, 1.1, K); cloud(c, 0, -25, 1.03, '#fff'); } if (v === 1) { line(c, [0, 0, sw * 80, -40], 4, '#e0a35c', K, 3); star(c, sw * 80, -52, 17, '#ffd23f', 5, K, 0.5, sw * 3); } if (v === 2) { line(c, [0, 0, 0, -96], 9, '#f2c14e', K); c.beginPath(); c.moveTo(4, -94); c.quadraticCurveTo(26, -100 + sw * 90, 46, -88); c.lineTo(40, -70); c.lineTo(46, -56); c.quadraticCurveTo(26, -64 + sw * 90, 4, -58); c.closePath(); c.fillStyle = '#ff8fb0'; c.fill(); c.lineWidth = 2.6; c.strokeStyle = K; c.stroke(); } }
  if (th === 'kule') {
    if (v === 0) { box(c, -18, -14, 36, 14, 4, '#7673a6', K, 2.6); box(c, -7, -46, 14, 32, 3, '#7673a6', K, 2.6); glow(c, 0, -60, 40, '#ffcf6e', 0.18); box(c, -15, -72, 30, 26, 5, '#ffcf6e', K, 2.6); c.beginPath(); c.moveTo(-28, -70); c.lineTo(0, -92); c.lineTo(28, -70); c.closePath(); c.fillStyle = '#55528a'; c.fill(); c.lineWidth = 2.8; c.strokeStyle = K; c.stroke(); }
    if (v === 1) bush('#4a468a'); if (v === 2) { line(c, [0, 0, 0, -104], 8, '#7a5a80', K); box(c, 4, -102, 34, 62, 4, '#5a4a9a', K, 2.8); star(c, 21, -72, 11, '#ffd23f', 5, null); }
  }
  c.restore();
};

/* ---------- platformlar ---------- */
const plat = A.platform; A.platform = (c, p, th, t) => {
  const T = THEME[th], K = T.ink, w = p.x2 - p.x1, m = (p.x1 + p.x2) / 2;
  if (p.gone > 0) return;
  if (p.kind === 'sal') {
    const q = p.mv, px = q.x + w / 2, py = q.y - q.R - 60; line(c, [px, py, p.x1 + 14, p.y + 4], 2.6, '#e8c890', K, 2.4); line(c, [px, py, p.x2 - 14, p.y + 4], 2.6, '#e8c890', K, 2.4); star(c, px, py, 12, '#ffd23f', 5, K);
    glow(c, m, p.y + 34, 52, '#ffb45c', 0.16); oval(c, m, p.y + 34, 22, 20, '#ff9a4d', K, 3); oval(c, m, p.y + 34, 8, 12, '#fff0b0', null); box(c, p.x1, p.y, w, 15, 7, '#c2553f', K, 3); line(c, [p.x1 + 8, p.y + 4, p.x2 - 8, p.y + 4], 3, '#ff9d8a', null); return;
  }
  if (p.kind === 'yaprak') { const y = p.y + 9; c.globalAlpha = 0.35; oval(c, m, y + 8, w * 0.56, 9, '#fff', null); c.globalAlpha = 1; oval(c, m, y, w * 0.53, 11, '#58b765', K, 3); c.beginPath(); c.ellipse(m, y - 2, w * 0.4, 6, 0, 0, TAU); c.fillStyle = '#83d67c'; c.fill(); for (let k = 0; k < 5; k++) { c.save(); c.translate(p.x2 - 20, y - 2); c.rotate((k - 2) * 0.5); oval(c, 0, -8, 4.4, 9, '#ffb3d0', K, 2); c.restore(); } return; }
  if (p.kind === 'jole') {
    const q = Math.max(0, p.sq || 0), s = Math.sin(q * 16) * q * 0.35 + Math.sin(t * 4 + p.x1) * 0.03, col = ['#ff7fb0', '#7fd8c0', '#c49bff'][Math.round(p.x1 / 90) % 3];
    c.save(); c.translate(m, p.y + 44); c.scale(1 + s * 0.4, 1 - s); c.beginPath(); c.moveTo(-w / 2, 0); c.bezierCurveTo(-w / 2 + 2, -34, -w / 2 + 6, -46, -w / 2 + 24, -46); c.lineTo(w / 2 - 24, -46); c.bezierCurveTo(w / 2 - 6, -46, w / 2 - 2, -34, w / 2, 0); c.closePath(); c.globalAlpha = 0.88; c.fillStyle = col; c.fill(); c.globalAlpha = 1; c.lineWidth = 3.4; c.strokeStyle = K; c.stroke(); line(c, [-w / 2 + 24, -36, -w / 2 + 56, -36], 6, '#ffffffaa', null); oval(c, w / 2 - 28, -20, 6, 6, '#ffffff66', null); c.restore();
    box(c, p.x1 - 8, p.y + 42, w + 16, 9, 5, '#fff', K, 2.8); return;
  }
  if (p.kind === 'buz') { box(c, p.x1, p.y, w, 20, 6, '#a9e2fb', K, 3); line(c, [p.x1 + 8, p.y + 5, p.x2 - 8, p.y + 5], 4, '#fff', null); for (let x = p.x1 + 14, i = 0; x < p.x2 - 8; x += 22, i++) { c.beginPath(); c.moveTo(x - 7, p.y + 20); c.lineTo(x, p.y + 32 + (i % 3) * 7); c.lineTo(x + 7, p.y + 20); c.fillStyle = '#d3f2ff'; c.fill(); c.lineWidth = 2.4; c.strokeStyle = K; c.stroke(); } return; }
  if (p.kind === 'dal' && T.slab) {
    const [a, b] = T.slab; box(c, p.x1, p.y, w, 20, 7, a, K, 3);
    if (th === 'tatli') { c.strokeStyle = '#c98f49'; c.lineWidth = 2; for (let x = p.x1 + 14; x < p.x2 - 6; x += 16) { c.beginPath(); c.moveTo(x, p.y + 8); c.lineTo(x, p.y + 18); c.stroke(); } }
    c.beginPath(); c.moveTo(p.x1, p.y + 6); c.lineTo(p.x1, p.y - 1); c.lineTo(p.x2, p.y - 1); c.lineTo(p.x2, p.y + 6); const n = Math.round(w / 26); for (let i = n; i > 0; i--) { const x = p.x1 + w * (i - 0.5) / n; c.quadraticCurveTo(x, p.y + (th === 'kar' || th === 'tatli' ? 9 + (i % 2) * 6 : 7), p.x1 + w * (i - 1) / n, p.y + 6); } c.closePath(); c.fillStyle = b; c.fill(); c.lineWidth = 2.6; c.strokeStyle = K; c.stroke(); return;
  }
  plat(c, p, th, t);
};
const spring = A.spring; A.spring = (c, s, th, t) => { if (th !== 'gol') return spring(c, s, th); const k = s.t < 0.5 ? Math.sin(s.t * 26) * Math.exp(-s.t * 7) : 0; A.frog(c, s.x, s.y + 3, 1.05, t, s.t < 0.6, k); };
A.wind = (c, q, t) => {
  const w = q.x2 - q.x1, h = q.y2 - q.y1; c.save(); c.beginPath(); c.rect(q.x1 - 10, q.y1 - 20, w + 20, h + 20); c.clip(); c.globalAlpha = 0.2; c.fillStyle = '#fff'; c.fillRect(q.x1, q.y1, w, h); c.lineCap = 'round';
  for (let i = 0; i < Math.round(w * h / 9000) + 4; i++) { const x = q.x1 + 14 + hash(i) * (w - 28), L = 40 + hash(i + 4) * 50, y = q.y2 - ((t * (190 + hash(i + 2) * 120) + hash(i + 9) * h) % (h + L)) + L; c.globalAlpha = 0.75; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 9, y - L * 0.3, x - 9, y - L * 0.6, x, y - L); c.lineWidth = 3.6; c.strokeStyle = '#ffffff'; c.stroke(); if (i % 3 === 0) oval(c, x + Math.sin(t * 4 + i) * 12, y - L * 0.5, 6, 3.4, '#8fd16e', null, 0, t * 4 + i); }
  c.restore(); c.globalAlpha = 1;
};
A.iceTop = (c, L, r, x0, x1) => { const a = Math.max(r[0], x0), z = Math.min(r[1], x1); if (z - a < 16) return; const pts = []; for (let x = a; x <= z; x += 8) { const y = Engine.ground(L, x); if (y === y) pts.push([x, y]); } const P = o => { c.beginPath(); for (const [x, y] of pts) c.lineTo(x, y + o); }; c.lineCap = 'butt'; c.lineJoin = 'round'; P(8); c.lineWidth = 13.5; c.strokeStyle = '#9fdcf8'; c.stroke(); P(4); c.lineWidth = 4; c.strokeStyle = '#ffffff'; c.stroke(); c.strokeStyle = '#ffffffbb'; c.lineWidth = 3; for (let x = Math.ceil(a / 62) * 62; x < z - 14; x += 62) { const y = Engine.ground(L, x); c.beginPath(); c.moveTo(x, y + 13); c.lineTo(x + 9, y + 7); c.stroke(); } };
A.liquid = (c, L, x0, x1, bottom, t) => {
  const [a, b] = L.liquid === 'su' ? ['#4fb7d1', '#a9ecf5'] : ['#7a4630', '#b57a55'];
  for (const q of L.pits) { if (q.x2 < x0 || q.x1 > x1) continue; const y = q.y + 34, W = x => y + Math.sin(x / 26 + t * 2.4) * 4; c.beginPath(); c.moveTo(q.x1 - 8, bottom); for (let x = q.x1 - 8; x <= q.x2 + 8; x += 12) c.lineTo(x, W(x)); c.lineTo(q.x2 + 8, bottom); c.closePath(); c.fillStyle = a; c.fill(); c.beginPath(); for (let x = q.x1 - 8; x <= q.x2 + 8; x += 12) c.lineTo(x, W(x) + 2); c.lineWidth = 6; c.strokeStyle = b; c.stroke(); }
};
A.crystal = (c, s, t) => {
  const on = s.on, k = on && s.t < 0.5 ? 1 + Math.sin(s.t * 22) * 0.25 * (1 - s.t * 2) : 1; if (on) glow(c, s.x, s.y, 74 + Math.sin(t * 3 + s.x) * 5, '#8ef0ff', 0.2); else { glow(c, s.x, s.y, 34 + Math.sin(t * 4) * 5, '#c9b8ff', 0.18); }
  c.save(); c.translate(s.x, s.y); c.scale(k, k); for (const [x, h, r] of [[-13, 26, -0.4], [14, 28, 0.42], [0, 40, 0]]) { c.save(); c.translate(x, 18); c.rotate(r); c.beginPath(); c.moveTo(-9, 0); c.lineTo(-10, -h * 0.65); c.lineTo(0, -h); c.lineTo(10, -h * 0.65); c.lineTo(9, 0); c.closePath(); c.fillStyle = on ? '#8ef0ff' : '#7a6cb8'; c.fill(); c.beginPath(); c.moveTo(-10, -h * 0.65); c.lineTo(0, -h); c.lineTo(0, 0); c.lineTo(-9, 0); c.fillStyle = on ? '#e2fcff' : '#9b8cd6'; c.fill(); c.beginPath(); c.moveTo(-9, 0); c.lineTo(-10, -h * 0.65); c.lineTo(0, -h); c.lineTo(10, -h * 0.65); c.lineTo(9, 0); c.closePath(); c.lineWidth = 2.8; c.strokeStyle = '#120c26'; c.stroke(); c.restore(); } c.restore();
};
let dk; A.dark = (c, W, H, holes) => {                      // karanlık: ışık olan yerler delinir. Küçük tuvalde çizilir, büyütülür
  const k = 0.25, w = Math.ceil(W * k), h = Math.ceil(H * k); if (!dk) dk = document.createElement('canvas'); if (dk.width !== w || dk.height !== h) { dk.width = w; dk.height = h; }
  const q = dk.getContext('2d'); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, w, h); q.fillStyle = '#080520e0'; q.fillRect(0, 0, w, h); q.globalCompositeOperation = 'destination-out';
  for (const [x, y, r] of holes) { const g = q.createRadialGradient(x * k, y * k, r * k * 0.35, x * k, y * k, r * k); g.addColorStop(0, '#000'); g.addColorStop(1, '#0000'); q.fillStyle = g; q.fillRect((x - r) * k, (y - r) * k, r * 2 * k, r * 2 * k); }
  c.drawImage(dk, 0, 0, W, H);
};

/* ---------- kestane, taş ---------- */
const foe = A.foe; A.foe = (c, f, t) => {
  if (f.kind !== 'kestane') return foe(c, f, t);
  c.save(); c.translate(f.x, f.y); const d = !!f.dead; if (d) { if (f.dead > 1.1) { c.restore(); return; } c.translate(f.kx * f.dead * 260, -120 * Math.sin(f.dead * 2.6)); c.rotate(f.kx * f.dead * 9); c.globalAlpha = Math.max(0, 1 - f.dead); } else c.scale(f.dir, 1);
  for (const q of [-1, 1]) oval(c, q * 9, -3 - Math.max(0, Math.sin(f.t * 7) * q) * 4, 8, 5, '#5a3a2c', INK, 2.4); star(c, 0, -26, 34, '#9ab84a', 14, INK, 0.72, Math.sin(f.t * 3) * 0.05); oval(c, 2, -24, 18, 16, '#b06a3c', INK, 2.6); c.fillStyle = '#ffffff66'; c.beginPath(); c.ellipse(-6, -32, 5, 3, -0.6, 0, TAU); c.fill(); eyes(c, 5, -26, 0.8, d ? 'ah' : 'kiz'); c.restore();
};
function eyes(c, x, y, s, m, t = 0) {                      // m: dur, kiz, mutlu, ah, uyku, uzgun
  c.strokeStyle = INK; c.lineCap = 'round'; for (const d of [-1, 1]) { const q = x + d * 8 * s; c.lineWidth = 2.8 * s; c.beginPath();
    if (m === 'mutlu') { c.arc(q, y + 2 * s, 4.4 * s, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); continue; } if (m === 'uyku') { c.arc(q, y - 1 * s, 4.4 * s, 0.2, Math.PI - 0.2); c.stroke(); continue; }
    if (m === 'ah') { c.moveTo(q - 4 * d * s, y - 4 * s); c.lineTo(q + 2 * d * s, y); c.lineTo(q - 4 * d * s, y + 4 * s); c.stroke(); continue; }
    oval(c, q, y, 5 * s, 6 * s, '#fff', INK, 2.2 * s); c.fillStyle = INK; c.beginPath(); c.arc(q + 1.2 * s, y + (m === 'uzgun' ? 1.6 : 0.6) * s, 2.8 * s, 0, TAU); c.fill(); if (m === 'kiz' || m === 'uzgun') { const e = m === 'kiz' ? 1 : -1; c.beginPath(); c.lineWidth = 3 * s; c.moveTo(q + d * 6 * s, y - (9 + e * 2) * s); c.lineTo(q - d * 5 * s, y - (9 - e * 2) * s); c.stroke(); } }
}
A.pebble = (c, q) => { oval(c, q.x, q.y, 15, 14, '#9a97b8', INK, 3); oval(c, q.x - 4, q.y - 5, 5, 3.4, '#c9c7de', null); };

/* ---------- arkadaşlar ---------- */
A.frog = (c, x, y, s, t, talk, k = 0) => {
  c.save(); c.translate(x, y); c.scale(s * (1 + k * 0.25), s * (1 - k * 0.4) * (1 + Math.sin(t * 3) * 0.015));
  for (const d of [-1, 1]) { oval(c, d * 25, -10, 13, 12, '#5fbf5a', INK, 2.8); oval(c, d * 27, -2, 13, 5, '#7ad66e', INK, 2.4); }
  oval(c, 0, -22, 31, 22, '#7ad66e', INK, 3); oval(c, 0, -14, 20, 12, '#e6f8c9', null); for (const d of [-1, 1]) { oval(c, d * 14, -41, 10.5, 10.5, '#7ad66e', INK, 2.8); oval(c, d * 14, -42, 6.4, 7, '#fff', INK, 2); oval(c, d * 14 + 1.4, -41, 3, 3.6, INK, null); }
  c.fillStyle = '#ffb0c4'; for (const d of [-1, 1]) { c.beginPath(); c.ellipse(d * 21, -25, 4, 2.6, 0, 0, TAU); c.fill(); } if (talk) oval(c, 0, -23, 9, 2.5 + Math.abs(Math.sin(t * 14)) * 5, '#a34b5e', INK, 2.4); else { c.beginPath(); c.arc(0, -30, 11, 0.35, Math.PI - 0.35); c.lineWidth = 2.6; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); }
  oval(c, 0, -46, 8, 4, '#ff8fb8', INK, 2.2); oval(c, 0, -46, 3, 2.4, '#ffd23f', null); c.restore();
};
A.mole = (c, b, t, talk) => {
  const st = b.st, y0 = b.y0 ?? b.y;
  if (st === 'kaz' || st === 'kabar') { const j = st === 'kabar' ? Math.sin(t * 60) * 4 : 0, h = st === 'kabar' ? 40 : 24; c.save(); c.translate(b.x + j, y0 + 4); c.beginPath(); c.moveTo(-54, 0); c.quadraticCurveTo(-26, -h * 1.3, 0, -h); c.quadraticCurveTo(26, -h * 1.3, 54, 0); c.closePath(); c.fillStyle = '#7d6ea8'; c.fill(); c.lineWidth = 3.4; c.strokeStyle = '#120c26'; c.stroke(); for (let i = 0; i < 5; i++) oval(c, -36 + i * 18, -h * 0.6 - Math.abs(Math.sin(t * 12 + i)) * 12, 5, 4, '#a394d0', '#120c26', 2); c.restore(); return; }
  const dz = st === 'sersem', sl = st === 'uyku', ok = st === 'yenildi'; c.save(); c.translate(b.x, b.y); c.scale(b.s || 1, b.s || 1); if (st === 'acit') c.rotate(Math.sin(b.t * 40) * 0.12); if (sl) c.scale(1, 0.95 + Math.sin(t * 2) * 0.03); const f = (b.dir || 1) * 5;
  for (const d of [-1, 1]) oval(c, d * 18, -4, 14, 7, '#ffb3a6', INK, 2.8); c.beginPath(); c.moveTo(0, -88); c.bezierCurveTo(46, -88, 48, -30, 40, -8); c.quadraticCurveTo(0, 4, -40, -8); c.bezierCurveTo(-48, -30, -46, -88, 0, -88); c.fillStyle = '#8a6a5c'; c.fill(); c.lineWidth = 3.4; c.strokeStyle = INK; c.stroke(); oval(c, f * 0.4, -26, 24, 20, '#c9a690', null);
  const up = st === 'cik' ? -34 : dz ? -20 : 0; for (const d of [-1, 1]) { oval(c, d * 41, -34 + up, 13, 11, '#ffb3a6', INK, 2.8, d * 0.4); for (const q of [-5, 1, 7]) line(c, [d * 41 + q, -42 + up, d * 41 + q + d, -49 + up], 3, '#fff', INK, 2); }
  eyes(c, f, -58, 0.95, dz || sl ? 'uyku' : ok || b.happy ? 'mutlu' : st === 'acit' ? 'ah' : b.calm ? 'dur' : 'kiz'); if (dz) oval(c, f, -33, 9, 8 + Math.abs(Math.sin(t * 3)) * 5, '#a34b5e', INK, 2.6); else if (talk) oval(c, f, -36, 6, 2 + Math.abs(Math.sin(t * 14)) * 5, '#a34b5e', INK, 2.4); oval(c, f, -47, 9, 7, '#ff8f9f', INK, 2.6); for (const d of [-1, 1]) for (const q of [-3, 3]) line(c, [f + d * 11, -45 + q, f + d * 24, -46 + q * 2], 1.8, INK, null);
  c.beginPath(); c.moveTo(-32, -74); c.quadraticCurveTo(0, -92, 32, -74); c.quadraticCurveTo(30, -112, 54, -100 + Math.sin(t * 3) * 4); c.quadraticCurveTo(4, -146, -32, -74); c.closePath(); c.fillStyle = '#5aa9e6'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); line(c, [-32, -74, 0, -90, 32, -74], 8, '#fff', INK, 4); oval(c, 56, -98 + Math.sin(t * 3) * 4, 8, 8, '#fff', INK, 2.6);
  if (dz || sl) { c.font = `bold 26px ${A.FONT}`; c.fillStyle = '#fff'; c.fillText('z', 52, -124 - (t * 14) % 24); c.fillText('Z', 70, -146 - (t * 14) % 24); } c.restore();
};
A.crow = (c, b, t, talk) => {
  const st = b.st, dz = st === 'sersem', fly = ['uc', 'nisan', 'dal', 'kalk', 'laf', 'acit'].includes(st) || b.fly, dir = b.dir || 1, sad = b.sad; c.save(); c.translate(b.x, b.y); c.scale(b.s || 1, b.s || 1); if (fly && b.fly) c.translate(0, -70 + Math.sin(t * 4) * 8);
  if (dz) { c.translate(0, -78); c.scale(1, -1); c.rotate(Math.sin(t * 8) * 0.06); c.translate(0, -8); } else if (st === 'dal') { c.translate(0, -36); c.rotate(dir * 0.9); c.translate(0, 36); } else if (st === 'nisan' || st === 'acit') c.translate(Math.sin(t * 50) * 4, 0); c.scale(dir, 1);
  const wing = (d, bk) => { const a = fly && !dz ? Math.sin(t * (st === 'dal' ? 30 : 14)) * 0.8 - 0.3 : sad ? 0.75 : 0.45; c.save(); c.translate(d * 20 - 4, -46); c.rotate(d * a); c.scale(d, 1); c.beginPath(); c.moveTo(0, -8); c.quadraticCurveTo(36, -20, 62, 2); c.lineTo(48, 6); c.lineTo(52, 16); c.lineTo(36, 14); c.lineTo(36, 24); c.quadraticCurveTo(12, 22, 0, 12); c.closePath(); c.fillStyle = bk ? '#383c70' : '#545aa0'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); c.restore(); };
  if (fly || dz) wing(-1, 1); c.beginPath(); c.moveTo(-24, -26); c.lineTo(-56, -14); c.lineTo(-46, -6); c.lineTo(-54, 2); c.lineTo(-20, -8); c.closePath(); c.fillStyle = '#383c70'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
  for (const d of [-7, 9]) line(c, [d, -8, d + (dz ? Math.sin(t * 14 + d) * 6 : 0), 2, d + 7, 2], 4, '#ff9d3c', INK, 3); oval(c, 0, -34, 31, 29, '#4a4f92', INK, 3.2); oval(c, 8, -26, 18, 17, '#7a80c4', null); oval(c, 12, -66, 24, 22, '#4a4f92', INK, 3.2); for (const a of [-0.5, 0, 0.5]) line(c, [8, -86, 8 + a * 14 - 4, -96, 8 + a * 26 - 8, -103], 4.4, '#4a4f92', INK, 3.4);
  const op = talk ? Math.abs(Math.sin(t * 14)) * 8 : st === 'dal' ? 0 : 2; c.fillStyle = '#ffa63c'; c.lineWidth = 3; c.beginPath(); c.moveTo(28, -62); c.lineTo(58, -54 + op); c.lineTo(28, -52); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(27, -72); c.quadraticCurveTo(48, -74, 62, -59 - op * 0.5); c.lineTo(28, -59); c.closePath(); c.fillStyle = '#ffb95c'; c.fill(); c.stroke();
  eyes(c, 16, -70, 0.95, dz || st === 'acit' ? 'ah' : sad ? 'uzgun' : b.happy || st === 'yenildi' ? 'mutlu' : 'kiz'); if (sad) oval(c, 4, -58 + (t * 16) % 22, 3.4, 5, '#9fe0ff', INK, 1.8); line(c, [-12, -50, 4, -44, 24, -48], 7, '#ff8a2a', INK, 4); if (fly) wing(1, 0); else wing(-0.75, 0);
  c.restore(); if (dz) for (let i = 0; i < 4; i++) { const a = t * 4 + i * TAU / 4; star(c, b.x + Math.cos(a) * 46, b.y - 122 + Math.sin(a) * 11, 10, '#ffd23f', 5, INK); }
};
A.hoca = (c, x, y, s, t, talk) => { oval(c, x, y - 44 * s, 58 * s, 50 * s, '#7fae5a', INK, 4 * s); oval(c, x, y - 40 * s, 38 * s, 40 * s, '#fff', INK, 3.4 * s); c.fillStyle = INK; rr(c, x - 38 * s, y - 36 * s, 76 * s, 13 * s, 5 * s); c.fill(); for (const d of [-1, 1]) oval(c, x + d * 28 * s, y + 2 * s, 19 * s, 9 * s, '#8ccf7e', INK, 3 * s); A.turtle(c, x, y - 112 * s, 1.85 * s, t, talk); };
A.boss = (c, b, t) => b.kind === 'kostebek' ? A.mole(c, b, t) : b.kind === 'karga' ? A.crow(c, b, t) : A.radish(c, b, t);

/* ---------- Ay Feneri ve yıldızlar ---------- */
A.piece = (c, x, y, s, t) => { c.save(); c.translate(x, y + Math.sin(t * 3) * 5); c.scale(s, s); glow(c, 0, 0, 58 + Math.sin(t * 4) * 5, '#fff0a0', 0.22); star(c, 0, 0, 34, '#ffd93d', 5, INK, 0.55, Math.sin(t * 2) * 0.12); eyes(c, 0, -1, 0.72, 'mutlu'); c.fillStyle = '#ffb08a'; for (const d of [-1, 1]) { c.beginPath(); c.ellipse(d * 13, 7, 3.4, 2.2, 0, 0, TAU); c.fill(); } c.beginPath(); c.arc(0, 5, 4, 0.2, Math.PI - 0.2); c.lineWidth = 2.2; c.strokeStyle = INK; c.stroke(); c.restore(); };
A.moonLamp = (c, x, y, s, n, t, big) => {                   // n: yanan yıldız sayısı (0-7)
  c.save(); c.translate(x, y); c.scale(s, s); if (n) glow(c, 0, 0, (big ? 120 : 62) + n * 5 + Math.sin(t * 3) * 4, '#ffe08a', 0.07 + n * 0.022); line(c, [0, -42, 0, -60], 4, '#8a3d52', INK, 3.4);
  oval(c, 0, 0, 44, 42, n === 7 ? '#ffe28a' : '#a9a3c4', INK, 3.6); c.globalAlpha = 0.35; for (const r of [16, 32]) oval(c, 0, 0, r, 41, null, INK, 2); c.globalAlpha = 1; c.beginPath(); c.arc(-2, 0, 20, 0.6, TAU - 0.6); c.quadraticCurveTo(-6, 0, -2 + 20 * Math.cos(0.6), 20 * Math.sin(0.6)); c.fillStyle = n ? '#fffbe0' : '#c9c4dc'; c.fill(); c.lineWidth = 2.8; c.strokeStyle = INK; c.stroke();
  for (const q of [-46, 37]) box(c, -20, q, 40, 10, 4, '#8a3d52', INK, 2.8); line(c, [0, 47, 0, 64], 4, '#ff8a5c', INK, 3); for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.62; star(c, Math.cos(a) * 72, Math.sin(a) * 72 + 6, 12, i < n ? '#ffd23f' : '#ffffff55', 5, INK, 0.5); } c.restore();
};
A.cake = (c, x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); box(c, -56, -6, 112, 10, 5, '#fff', INK, 3); box(c, -44, -44, 88, 40, 8, '#d9935a', INK, 3); c.beginPath(); c.moveTo(-46, -30); c.lineTo(-46, -46); c.quadraticCurveTo(0, -58, 46, -46); c.lineTo(46, -30); for (let i = 5; i > 0; i--) c.quadraticCurveTo(-46 + (i - 0.5) * 18.4, -14 - (i % 2) * 8, -46 + (i - 1) * 18.4, -30); c.fillStyle = '#fff3e6'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); for (const d of [-26, 0, 26]) A.carrot(c, d, -62, 0.7, false, 0); c.restore(); };
/* sahnede duran bir kişi ya da eşya */
A.actor = (c, kind, x, y, o, t, talk) => {
  const up = o.hop ? Math.abs(Math.sin(t * 5)) * 26 : 0, b = talk ? Math.abs(Math.sin(t * 7)) * 4 : 0; y -= up + b + (o.up || 0);
  if (kind === 'asya') A.bunny(c, { x, y, s: o.s || 1.7, face: o.face || 1, pose: o.pose || 'dur', belt: o.belt ?? A.sceneBelt, mood: o.mood || '', t, ear: o.pose === 'suz' ? 0 : Math.sin(t * 1.6) * 0.1, k: 1 });
  if (kind === 'hoca') A.hoca(c, x, y, 0.92, t, talk);
  if (kind === 'turp') { c.save(); c.translate(x + (o.cold ? Math.sin(t * 50) * 2 : 0), y); A.radish(c, { x: 0, y: 0, st: 'yenildi', dir: -0.6, t: 0, calm: 1 }, t); c.restore(); }
  if (kind === 'kurbaga') A.frog(c, x, y, 1.5, t, talk); if (kind === 'kostebek') A.mole(c, { x, y, st: o.sleep ? 'uyku' : 'dur', dir: -1, calm: 1, t: 0, happy: !talk, s: 1.1 }, t, talk);
  if (kind === 'karga') { A.crow(c, { x, y, st: 'dur', dir: -1, sad: o.sad, happy: !o.sad && !o.fly && !talk, fly: o.fly, t: 0, s: 1.2 }, t, talk); if (o.hold != null) A.moonLamp(c, o.fly ? x - 6 : x - 78, y - (o.fly ? 24 : 34) + (o.fly ? Math.sin(t * 4) * 8 : 0), o.fly ? 0.62 : 0.5, o.hold, t); }
  if (kind === 'fener') { line(c, [x, y - 250, x, y - 400], 4, '#8a3d52', INK, 3); A.moonLamp(c, x, y - 178, o.glow ? 1.5 : 1.25, o.n, t, 1); } if (kind === 'kristal') A.crystal(c, { x, y: y - 26, on: Math.sin(t * 1.5) > -0.3, t: 9 }, t); if (kind === 'kek') A.cake(c, x, y, 1); if (kind === 'kusak') A.beltIcon(c, x + 40, y - 120, 1.5, 7, t);
  if (kind === 'yildiz') A.piece(c, x, y - 130, 1.1, t); if (kind === 'yildizlar') for (let i = 0; i < 7; i++) { const a = i * TAU / 7 + t * 0.6, r = 60 + ((t * 40) % 60); A.piece(c, x + Math.cos(a) * r * 1.5, y - 170 + Math.sin(a) * r, 0.62, t + i); }
};
})();
