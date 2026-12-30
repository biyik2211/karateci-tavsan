// Bütün çizimler koddan yapılır, resim dosyası yoktur. c = canvas 2D context.
(function () {
'use strict';
const INK = '#3b2a45', TAU = Math.PI * 2;
const BELT = ['#ffffff', '#ffd23f', '#ff8a2a', '#5fbf5a', '#4a90e2', '#9b6be0', '#8a5a3c', '#2b2433'];
const FONT = '"Trebuchet MS","Arial Rounded MT Bold",Verdana,sans-serif';
const hash = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

function line(c, pts, w, col, ink = INK, o = 5) {        // konturlu yumuşak çizgi: kol, bacak, kulak
  c.lineCap = c.lineJoin = 'round';
  const path = () => { c.beginPath(); c.moveTo(pts[0], pts[1]); if (pts.length === 6) c.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); else for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); };
  if (ink) { path(); c.lineWidth = w + o; c.strokeStyle = ink; c.stroke(); }
  path(); c.lineWidth = w; c.strokeStyle = col; c.stroke();
}
function oval(c, x, y, rx, ry, col, ink = INK, w = 2.6, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); if (col) { c.fillStyle = col; c.fill(); } if (ink) { c.lineWidth = w; c.strokeStyle = ink; c.stroke(); }
}
function star(c, x, y, r, col, n = 5, ink = null, k = 0.45, rot = 0) {
  c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = rot - Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r * k : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
  c.closePath(); c.fillStyle = col; c.fill(); if (ink) { c.lineWidth = 2.4; c.lineJoin = 'round'; c.strokeStyle = ink; c.stroke(); }
}
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function bow(c, x, y, s, col = '#ff6fa3', rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  for (const d of [-1, 1]) { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(d * 6, -11, d * 17, -11, d * 15, 0); c.bezierCurveTo(d * 17, 10, d * 6, 10, 0, 0); c.fillStyle = col; c.fill(); c.lineWidth = 2.4; c.strokeStyle = INK; c.stroke(); }
  oval(c, 0, 0, 4.5, 4.5, '#ff9cc0', INK, 2.2); c.restore();
}

/* Giysiler. look: { gi, hat, back } sıra numaraları, 0 = düz */
const GI = ['#ffffff', '#ffc2da', '#4b5aa8', '#ffd95c', '#c3aef5'];
function giPattern(c, n) {                                  // gövdedeki desen
  if (n === 1) for (const [x, y] of [[-6, -13], [7, -28]]) { c.fillStyle = '#ff5f9a'; c.beginPath(); c.moveTo(x, y + 4); c.bezierCurveTo(x - 7, y - 1, x - 3, y - 6, x, y - 2); c.bezierCurveTo(x + 3, y - 6, x + 7, y - 1, x, y + 4); c.fill(); }
  if (n === 2) star(c, -5, -28, 5.5, '#ffd23f', 5, null);
  if (n === 3) for (const [x, y] of [[-8, -29], [8, -27], [-7, -13], [4, -12], [0, -31]]) oval(c, x, y, 2.7, 2.7, '#3b2a45', null);
}
function skirt(c, t) { const s = Math.sin(t * 5) * 1.5; c.beginPath(); c.moveTo(-14, -17); c.quadraticCurveTo(-20, -10, -25 + s, -4); for (let i = 0; i < 4; i++) c.quadraticCurveTo(-25 + 12.5 * (i + 0.5) + s, 3, -25 + 12.5 * (i + 1) + s, -4); c.quadraticCurveTo(20, -10, 14, -17); c.closePath(); c.fillStyle = '#d9caff'; c.fill(); c.lineWidth = 2.4; c.strokeStyle = INK; c.stroke(); for (const x of [-12, 1, 13]) star(c, x + s, -8, 3.4, '#ffd23f', 5, null); }
function backItem(c, n, ear, t) {
  const w = Math.sin(t * 7) * 3, d = Math.min(1.2, Math.abs(ear)) * 16;
  if (n === 1) { c.beginPath(); c.moveTo(4, -40); c.lineTo(-10, -38); c.quadraticCurveTo(-22 - d, -26 - d * 0.6, -32 - d * 1.4, -4 - d * 1.3 + w); c.quadraticCurveTo(-20 - d, 1 - d, -10 - d * 0.6, -3 - w); c.quadraticCurveTo(-4, -20, 4, -34); c.closePath(); c.fillStyle = '#ff5f7f'; c.fill(); c.lineWidth = 2.6; c.strokeStyle = INK; c.stroke(); star(c, -19 - d * 0.7, -16 - d * 0.6, 5, '#ffd23f', 5, null); }
  if (n === 2) { c.save(); c.translate(-19, -28); c.rotate(-0.1); oval(c, 0, 0, 12, 15, '#ff9433', INK, 2.6); leavesTop(c); c.restore(); }
  if (n === 3) for (const [a, l, h, col] of [[-0.75, 32, 14, '#8fd3ff'], [0.35, 23, 10, '#c49bff']]) { c.save(); c.translate(-10, -30); c.rotate(-(a * -1) + Math.sin(t * 13) * 0.22 + 0.25); oval(c, -l * 0.95, 0, l, h, col, INK, 2.6); oval(c, -l * 1.2, 0, l * 0.36, h * 0.42, '#fff8', null); c.restore(); }
}
function leavesTop(c) { for (const a of [-0.5, 0, 0.5]) line(c, [0, -14, Math.sin(a) * 13, -25], 4, '#58b65a', INK, 3); }
function hatItem(c, n, t) {                                 // kafanın merkezine göre
  if (n === 1) for (let i = 0; i < 5; i++) { const x = -18 + i * 9.5, y = -12 - Math.sin((i + 0.5) / 5 * Math.PI) * 8; for (let q = 0; q < 5; q++) oval(c, x + Math.cos(q * TAU / 5) * 3.6, y + Math.sin(q * TAU / 5) * 3.6, 3.2, 3.2, ['#fff', '#ffd23f', '#ff9cc0', '#bfe6ff', '#fff'][i], INK, 1.2); oval(c, x, y, 2.4, 2.4, '#ffb52e', null); }
  if (n === 2) { c.beginPath(); c.moveTo(-13, -17); c.quadraticCurveTo(-2, -23, 11, -18); c.lineTo(-3, -50); c.closePath(); c.fillStyle = '#6fd0c0'; c.fill(); c.lineWidth = 2.6; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); for (const [x, y] of [[-6, -25], [3, -26], [-3, -36]]) oval(c, x, y, 2.4, 2.4, '#fff', null); star(c, -3, -52, 7, '#ffd23f', 5, INK); }
  if (n === 3) { line(c, [-22, -2, -8, 0], 3, '#ff5f9a', INK, 2.6); for (const x of [-1, 15]) { star(c, x, 1, 10.5, '#ff5f9a', 5, INK, 0.62); star(c, x, 1, 6.2, '#4b2f63', 5, null, 0.62); oval(c, x - 1.6, -1.4, 1.4, 1.4, '#fff', null); } }
  if (n === 4) { c.beginPath(); c.moveTo(-15, -14); c.lineTo(-18, -32); c.lineTo(-8, -24); c.lineTo(-1, -37); c.lineTo(6, -24); c.lineTo(16, -32); c.lineTo(12, -15); c.quadraticCurveTo(-1, -21, -15, -14); c.closePath(); c.fillStyle = '#ffd23f'; c.fill(); c.lineWidth = 2.6; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); for (const [x, y, q] of [[-9, -21, '#ff5f9a'], [-1, -24, '#5ab8ff'], [7, -21, '#ff5f9a']]) oval(c, x, y, 2.6, 2.6, q, INK, 1.4); }
}

/* Tavşan. o: x,y,face,rot,pose,ph,k(0-1),belt,ear(açı),t,s,mood */
function bunny(c, o) {
  const { pose = 'dur', ph = 0, k = 1, ear = 0, t = 0, mood = '' } = o;
  c.save(); c.translate(o.x, o.y); c.scale((o.face || 1) * (o.s || 1), o.s || 1);
  let rot = (o.rot || 0) * (o.face || 1), br = Math.sin(t * 3) * 1.2;
  let F = [8, 0], B = [-8, 0], HF = [15, -27], HB = [8, -23], up = 0;
  if (pose === 'kos') { F = [Math.cos(ph) * 17, -Math.max(0, Math.sin(ph)) * 13]; B = [-Math.cos(ph) * 17, -Math.max(0, -Math.sin(ph)) * 13]; HF = [-Math.cos(ph) * 14 + 4, -29 - Math.sin(ph) * 3]; HB = [Math.cos(ph) * 14, -28]; up = Math.abs(Math.sin(ph)) * 4; rot += 0.1; br = 0; }
  if (pose === 'zip') { F = [10, -9]; B = [-11, -3]; HF = [18, -44]; HB = [-15, -34]; br = 0; }
  if (pose === 'dus') { F = [9, -5]; B = [-8, -1]; HF = [20, -42]; HB = [-18, -42]; br = 0; }
  if (pose === 'heli') { F = [9 + Math.sin(t * 12) * 4, -3]; B = [-9 - Math.sin(t * 12) * 4, -3]; HF = [20, -44]; HB = [-19, -44]; br = 0; }
  if (pose === 'suz') { F =[6 + Math.sin(t * 5) * 2, -1]; B = [-6 + Math.sin(t * 5 + 1) * 2, -2]; HF = [20, -31]; HB = [-19, -31]; br = 0; }
  if (pose === 'yumruk') { F = [15, 0]; B = [-15, 0]; HF = [16 + 27 * k, -29]; HB = [-9, -26]; rot += 0.08; }
  if (pose === 'kayan') { rot -= 0.55; F = [38, -13]; B = [2, -6]; HF = [2, -38]; HB = [-17, -24]; }
  if (pose === 'ucan') { rot -= 0.3; F = [40, -21]; B = [-1, -12]; HF = [6, -36]; HB = [-18, -36]; }
  if (pose === 'donen') { F = [40, -27]; B = [0, 0]; HF = [10, -38]; HB = [-17, -34]; }
  if (pose === 'gok') { rot += 0.12; F = [5, 6]; B = [-7, -15]; HF = [17, -46]; HB = [-17, -46]; }
  if (pose === 'ejder') { F = [19, 0]; B = [-18, 0]; HF = [46, -30]; HB = [-12, -26]; rot += 0.12; }
  if (pose === 'duvar') { rot += 0.1; F = [11, -10]; B = [7, 0]; HF = [16, -42]; HB = [-13, -30]; }
  if (pose === 'vur') { rot -= 0.35; F = [12, -8]; B = [-6, -10]; HF = [19, -40]; HB = [-17, -40]; }
  if (pose === 'sevin') { HF = [20, -54 - Math.abs(Math.sin(t * 6)) * 6]; HB = [-18, -54 - Math.abs(Math.sin(t * 6)) * 6]; up = Math.abs(Math.sin(t * 6)) * 9; F[1] = B[1] = -up; }
  const nod = pose === 'selam' ? 0.55 * k : 0;
  c.rotate(rot); c.translate(0, -up);
  const look = o.look || window.Art.look, gi = GI[look.gi], fur = '#fff6f2';
  if (look.back) backItem(c, look.back, ear, t);
  const leg = (x, f) => { line(c, [x, -17, (x + f[0]) / 2 + 3, -9 + f[1] / 2, f[0], f[1] - 5 + up], 9, gi); oval(c, f[0] + 4, f[1] - 4 + up, 8.5, 5, fur, INK, 2.4); };
  const arm = (x, h) => { line(c, [x, -31, (x + h[0]) / 2, (h[1] - 31) / 2 + 2, h[0], h[1]], 8, gi); oval(c, h[0], h[1], 5.6, 5.4, fur, INK, 2.4); };
  leg(-5, B);
  c.save(); if (nod) { c.translate(0, -18); c.rotate(nod); c.translate(0, 18); }
  arm(-7, nod ? [-4, -16] : HB);
  oval(c, -15, -19, 6, 6, fur, INK, 2.4);                         // kuyruk
  // kuşak uçları kulaklarla aynı savrulur
  const bc = BELT[o.belt || 0], tl = -1.2 - Math.min(0.9, Math.max(-0.9, -ear * 0.9)), wob = Math.sin(t * 9) * 0.12;
  for (const d of [0, 0.35]) { const a = tl + d + wob; line(c, [-11, -19, -11 + Math.sin(a) * 9, -14, -11 + Math.sin(a) * 19, -19 + Math.cos(a) * 19], 4.6, bc, INK, 4); }
  c.beginPath(); c.moveTo(-10, -37 - br); c.quadraticCurveTo(-17, -22, -14, -9); c.quadraticCurveTo(0, -4, 14, -9); c.quadraticCurveTo(17, -22, 11, -37 - br); c.closePath(); c.fillStyle = gi; c.fill(); c.lineWidth = 2.8; c.strokeStyle = INK; c.stroke();
  giPattern(c, look.gi);
  c.beginPath(); c.moveTo(-5, -36); c.lineTo(6, -21); c.moveTo(11, -35); c.lineTo(3, -25); c.lineWidth = 2; c.stroke();
  rr(c, -16, -22, 32, 6.5, 3); c.fillStyle = bc; c.fill(); c.lineWidth = 2.2; c.stroke(); oval(c, 6, -18.6, 4, 4, bc, INK, 2);
  // kafa
  c.save(); c.translate(3, -52 - br); if (nod) c.rotate(0.2);
  const e = ear + Math.sin(t * 2.2) * 0.04;
  const earD = (x, a, l) => { const mx = x + Math.sin(a * 0.45) * l * 0.55, my = -14 - Math.cos(a * 0.45) * l * 0.55, ex = x + Math.sin(a) * l, ey = -14 - Math.cos(a) * l;
    line(c, [x, -13, mx, my, ex, ey], 12, fur); line(c, [x + (mx - x) * .5, -13 + (my + 13) * .5, mx, my, x + (ex - x) * .92, -14 + (ey + 14) * .92], 4.6, '#ffb3c9', null); };
  if (pose === 'suz') { const f = Math.sin(t * 16) * 0.22; earD(-9, -1.35 + f, 42); earD(9, 1.35 - f, 42); }
  else if (pose !== 'heli') { earD(-9, e - 0.14, 38); earD(7, e + 0.12, 38); }       // uçarken kulakları fxFront çizer
  oval(c, 0, 0, 24, 20, fur, INK, 2.8);
  bow(c, 11, -17, 0.72, window.Art.bowCol(t), 0.28);
  c.fillStyle = '#ffc0d0'; c.beginPath(); c.ellipse(-7, 7.5, 5, 3, 0, 0, TAU); c.ellipse(19.5, 7.5, 3.6, 3, 0, 0, TAU); c.fill();
  c.strokeStyle = INK; c.fillStyle = INK; c.lineWidth = 2.6; c.lineCap = 'round';
  const blink = (t % 3.7) < 0.12;
  for (const x of [-1, 15]) {
    c.beginPath();
    if (mood === 'mutlu' || pose === 'sevin') { c.arc(x, 2.5, 3.6, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
    else if (mood === 'ah') { const d = x < 5 ? 1 : -1; c.moveTo(x - 3 * d, -2); c.lineTo(x + 2 * d, 1); c.lineTo(x - 3 * d, 4); c.stroke(); }
    else if (blink || nod) { c.moveTo(x - 3, 1); c.lineTo(x + 3, 1); c.stroke(); }
    else { c.ellipse(x, 0.5, 2.9, 4.2, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x + 1, -1.2, 1.2, 0, TAU); c.fill(); c.fillStyle = INK; }
  }
  c.beginPath(); c.ellipse(7.5, 5, 2.4, 1.7, 0, 0, TAU); c.fillStyle = '#ff7fa6'; c.fill();
  c.lineWidth = 1.9; c.beginPath();
  if (['yumruk', 'ucan', 'kayan', 'donen', 'gok', 'ejder', 'sevin'].includes(pose)) { c.ellipse(7.5, 10.5, 3.2, 3.6, 0, 0, TAU); c.fillStyle = '#c2436b'; c.fill(); }
  else { c.arc(5, 8, 2.6, 0.1, Math.PI - 0.1); c.moveTo(12.6, 8.2); c.arc(10, 8, 2.6, 0.1, Math.PI - 0.1); }
  c.stroke(); if (look.hat > 4) window.Art.hatPlus(c, look.hat, t); else if (look.hat) hatItem(c, look.hat, t); c.restore();
  c.restore();
  leg(5, F); if (look.gi === 4) skirt(c, t);
  if (nod) { c.save(); c.translate(0, -18); c.rotate(nod); c.translate(0, 18); arm(6, [10, -16]); c.restore(); } else arm(6, HF);
  c.restore();
}

function carrot(c, x, y, s, gold, t = 0) {
  c.save(); c.translate(x, y); c.rotate(0.35 + Math.sin(t * 2.4 + x) * 0.12); c.scale(s, s);
  if (gold) { c.globalAlpha *= 0.35; star(c, 0, 0, 34, '#fff3a6', 8, null, 0.6, t); c.globalAlpha /= 0.35; }
  for (const a of [-0.5, 0, 0.5]) line(c, [0, -10, Math.sin(a) * 6, -16, Math.sin(a) * 13, -21], 4, '#58b65a', INK, 3.4);
  c.beginPath(); c.moveTo(-8, -9); c.quadraticCurveTo(0, -15, 8, -9); c.quadraticCurveTo(8, 6, 0, 17); c.quadraticCurveTo(-8, 6, -8, -9);
  c.fillStyle = gold ? '#ffd02e' : '#ff9433'; c.fill(); c.lineWidth = 2.6; c.strokeStyle = INK; c.stroke();
  c.beginPath(); c.moveTo(-6, -4); c.lineTo(-1, -3); c.moveTo(6, 2); c.lineTo(1, 3); c.lineWidth = 1.8; c.stroke();
  if (gold) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(-3, -6, 1.6, 3.4, 0.3, 0, TAU); c.fill(); }
  c.restore();
}
function face(c, x, y, s, angry, dizzy, t) {
  c.strokeStyle = c.fillStyle = INK; c.lineWidth = 2.6 * s; c.lineCap = 'round';
  for (const d of [-1, 1]) {
    if (dizzy) { c.beginPath(); for (let a = 0; a < 9; a += 0.5) c.lineTo(x + d * 8 * s + Math.cos(a + t * 6) * a * 0.6 * s, y + Math.sin(a + t * 6) * a * 0.6 * s); c.lineWidth = 1.6 * s; c.stroke(); continue; }
    oval(c, x + d * 8 * s, y, 4.6 * s, 5.4 * s, '#fff', INK, 2 * s); c.fillStyle = INK; c.beginPath(); c.arc(x + d * 8 * s + 1.4 * s, y + 0.6 * s, 2.3 * s, 0, TAU); c.fill();
    if (angry) { c.beginPath(); c.lineWidth = 3 * s; c.moveTo(x + d * 14 * s, y - 10 * s); c.lineTo(x + d * 3 * s, y - 6 * s); c.stroke(); }
  }
  c.beginPath(); c.lineWidth = 2.2 * s;
  if (dizzy) c.ellipse(x, y + 12 * s, 4 * s, 3 * s, 0, 0, TAU); else if (angry) c.arc(x, y + 15 * s, 5 * s, Math.PI * 1.15, Math.PI * 1.85); else c.arc(x, y + 8 * s, 5 * s, 0.2, Math.PI - 0.2);
  c.stroke();
}
function leaves(c, x, y, s, n = 3, col = '#5dbb5f') { for (let i = 0; i < n; i++) { const a = (i / (n - 1) - 0.5) * 1.9; c.save(); c.translate(x, y); c.rotate(a); oval(c, 0, -9 * s, 4.6 * s, 10 * s, col, INK, 2.2); c.restore(); } }
function foe(c, f, t) {
  c.save(); c.translate(f.x, f.y);
  if (f.dead) {                                            // pofuduk bulut olup kaçar
    const k = f.dead; if (k > 1.1) { c.restore(); return; }
    c.translate(f.kx * k * 260, -120 * Math.sin(k * 2.6)); c.rotate(f.kx * k * 9); c.globalAlpha = Math.max(0, 1 - k); c.scale(1 - k * 0.3, 1 - k * 0.3);
  } else c.scale(f.dir, 1);
  const w = Math.sin(f.t * 9), d = !!f.dead;
  if (f.kind === 'patlican') {
    for (const q of [-1, 1]) oval(c, q * 20, -36, 13, 7, '#ffffffcc', INK, 2, q * (0.4 + Math.sin(f.t * 24) * 0.5));
    oval(c, 0, -24, 18, 25, '#8d63c9', INK, 2.8); leaves(c, 0, -46, 0.8); face(c, 3, -26, 0.9, !d, d, f.t);
  } else {
    const hop = f.kind === 'biber';
    for (const q of [-1, 1]) oval(c, q * 9 + (hop ? 0 : w * q * 3), -3 - (hop ? 0 : Math.max(0, w * q) * 4), 8, 5, '#7a4b3a', INK, 2.4);
    if (hop) { c.beginPath(); c.moveTo(-15, -38); c.bezierCurveTo(-24, -14, -14, -2, 0, -3); c.bezierCurveTo(14, -2, 24, -14, 15, -38); c.bezierCurveTo(8, -48, -8, -48, -15, -38); c.fillStyle = '#ffd44a'; c.fill(); c.lineWidth = 2.8; c.strokeStyle = INK; c.stroke(); line(c, [0, -44, 2, -52, 8, -54], 5, '#5dbb5f'); }
    else { oval(c, 0, -26, 26, 23, '#ff6b5e', INK, 2.8); c.fillStyle = '#ffffff88'; c.beginPath(); c.ellipse(-12, -36, 6, 4, -0.6, 0, TAU); c.fill(); leaves(c, 0, -46, 0.8, 5); }
    face(c, 5, hop ? -26 : -27, 1, !d, d, f.t);
  }
  c.restore();
}
function radish(c, b, t) {
  c.save(); c.translate(b.x, b.y); const dz = b.st === 'sersem', sl = b.st === 'uyku', ok = b.st === 'yenildi';
  let sx = 1, sy = 1; if (b.st === 'cok') { sx = 1.14; sy = 0.84; } if (b.st === 'zipla') { sx = 0.94; sy = 1.07; } if (sl) sy = 0.95 + Math.sin(t * 2) * 0.03;
  c.scale(sx, sy); c.rotate(dz ? Math.sin(t * 5) * 0.1 : b.st === 'acit' ? Math.sin(b.t * 40) * 0.12 : 0);
  for (const q of [-1, 1]) oval(c, q * 26, -7, 18, 9, '#7a4b3a', INK, 3);
  leaves(c, 0, -112, 2.4, 5, '#58b65a');
  c.beginPath(); c.moveTo(0, -118); c.bezierCurveTo(70, -118, 72, -40, 34, -10); c.quadraticCurveTo(0, 2, -34, -10); c.bezierCurveTo(-72, -40, -70, -118, 0, -118); c.fillStyle = '#fff4f7'; c.fill();
  c.save(); c.clip(); c.fillStyle = '#ef6aa0'; c.beginPath(); c.moveTo(-80, -130); c.lineTo(80, -130); c.lineTo(80, -52); for (let i = 0; i <= 8; i++) c.quadraticCurveTo(70 - i * 20, -34 - (i % 2) * 14, 60 - i * 20, -46); c.closePath(); c.fill(); c.fillStyle = '#ffffff66'; c.beginPath(); c.ellipse(-34, -90, 9, 16, 0.5, 0, TAU); c.fill(); c.restore();
  c.lineWidth = 3.4; c.strokeStyle = INK; c.beginPath(); c.moveTo(0, -118); c.bezierCurveTo(70, -118, 72, -40, 34, -10); c.quadraticCurveTo(0, 2, -34, -10); c.bezierCurveTo(-72, -40, -70, -118, 0, -118); c.stroke();
  c.beginPath(); c.moveTo(-50, -91); c.quadraticCurveTo(0, -102, 50, -91); c.lineTo(53, -80); c.quadraticCurveTo(0, -91, -53, -80); c.closePath(); c.fillStyle = '#2f3f73'; c.fill(); c.stroke();
  const d = b.dir * 8;
  if (sl) { c.lineWidth = 4; for (const q of [-1, 1]) { c.beginPath(); c.arc(q * 17, -62, 7, 0.2, Math.PI - 0.2); c.stroke(); } c.font = `bold 26px ${FONT}`; c.fillStyle = '#fff'; c.fillText('z', 52, -124 - (t * 14) % 24); c.fillText('Z', 70, -146 - (t * 14) % 24); }
  else if (ok) { c.lineWidth = 4; for (const q of [-1, 1]) { c.beginPath(); c.arc(q * 17, -58, 7, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); } c.beginPath(); c.arc(0, -46, 9, 0.2, Math.PI - 0.2); c.stroke(); }
  else face(c, d, -62, 1.9, !dz, dz, t);
  c.restore();
  if (dz) for (let i = 0; i < 4; i++) { const a = t * 4 + i * TAU / 4; star(c, b.x + Math.cos(a) * 52, b.y - 146 + Math.sin(a) * 12, 11, '#ffd23f', 5, INK); }
}
function turtle(c, x, y, s, t, talk) {
  c.save(); c.translate(x, y); c.scale(s, s);
  oval(c, 0, 6, 24, 21, '#8ccf7e', INK, 3);
  c.beginPath(); c.moveTo(-23, -2); c.quadraticCurveTo(0, -12, 23, -2); c.lineTo(22, -9); c.quadraticCurveTo(0, -19, -22, -9); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 2.4; c.strokeStyle = INK; c.stroke();
  c.fillStyle = '#ffb0c4'; for (const q of [-1, 1]) { c.beginPath(); c.ellipse(q * 15, 12, 4, 2.6, 0, 0, TAU); c.fill(); }
  c.lineCap = 'round'; for (const q of [-1, 1]) { c.fillStyle = c.strokeStyle = INK; c.beginPath(); c.ellipse(q * 9, 5, 3.6, 4.6, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(q * 9 + 1.2, 3.2, 1.5, 0, TAU); c.fill(); }
  const m = talk ? 2 + Math.abs(Math.sin(t * 14)) * 5 : 1.5; oval(c, 0, 15, 5, m, '#a34b5e', INK, 2);
  for (let q = 0; q < 5; q++) oval(c, 17 + Math.cos(q * TAU / 5) * 5, -11 + Math.sin(q * TAU / 5) * 5, 4.2, 4.2, '#ff8fb8', INK, 1.6); oval(c, 17, -11, 3, 3, '#ffd23f', null); c.restore();
}

/* ---------- mekân ---------- */
const THEME = {
  kiraz: { sky: ['#ffd3e2', '#ffeef0', '#fff9e6'], far: '#dcc8ea', mid: '#f6bfd3', near: '#cfe9b8', soil: '#f3d3a4', soil2: '#e6bd86', grass: '#8fd16e', edge: '#5da84c', ink: INK },
  bambu: { sky: ['#141d3f', '#23546b', '#69b9a4'], far: '#2b5b74', mid: '#1f4a5c', near: '#1a3c4c', soil: '#24485a', soil2: '#1c3a4b', grass: '#3fae8a', edge: '#8df5c4', ink: '#0f1a30' },
};
let skyC = {};
/* Arka plan katmanları. Art.kat boşsa backdrop() her şeyi çizer. Art.katlar verilirse yalnız katman uzaklıklarını toplar.
   Art.kat 0 ise gökyüzü ve sabitler, sayıysa yalnız o uzaklıktaki katman çizilir (kalan çizimler boş kırpmayla atılır). */
function katta(c, par, f) {
  const A = window.Art; if (A.katlar) { if (!A.katlar.includes(par)) A.katlar.push(par); return; } if (A.kat == null) return f(); if (A.kat !== par) return;
  c.restore(); f(); c.save(); c.beginPath(); c.rect(-9999, -9999, 1, 1); c.clip();
}
function katCiz(c, kat, f) { const A = window.Art; A.kat = kat; c.save(); if (kat) { c.beginPath(); c.rect(-9999, -9999, 1, 1); c.clip(); } f(c); c.restore(); A.kat = null; }
function backdrop(c, th, W, H, cx, cy, t) {
  const T = THEME[th], g = skyC[th + H] || (skyC[th + H] = (() => { const q = c.createLinearGradient(0, 0, 0, H); T.sky.forEach((s, i) => q.addColorStop(i / 2, s)); return q; })());
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  if (th === 'kiraz') {
    oval(c, W * 0.76, 92, 46, 46, '#ffb8a8', null); 
    const mx = W * 0.42 - cx * 0.02, my = H * 0.72 - cy * 0.05;
    c.beginPath(); c.moveTo(mx - 330, my); c.quadraticCurveTo(mx - 90, my - 60, mx - 44, my - 205); c.lineTo(mx + 44, my - 205); c.quadraticCurveTo(mx + 90, my - 60, mx + 330, my); c.fillStyle = T.far; c.fill();
    c.beginPath(); c.moveTo(mx - 44, my - 205); c.lineTo(mx + 44, my - 205); c.lineTo(mx + 66, my - 150); c.lineTo(mx + 34, my - 166); c.lineTo(mx + 8, my - 140); c.lineTo(mx - 22, my - 166); c.lineTo(mx - 64, my - 150); c.closePath(); c.fillStyle = '#fff'; c.fill();
  } else {
    c.save(); c.globalAlpha = 0.16; oval(c, W * 0.7, 110, 120, 120, '#dffcff', null); oval(c, W * 0.7, 110, 86, 86, '#dffcff', null); c.restore(); oval(c, W * 0.7, 110, 54, 54, '#f4fdf0', null);
    for (let i = 0; i < 26; i++) { c.globalAlpha = 0.3 + 0.5 * Math.abs(Math.sin(t + i)); c.fillStyle = '#fff'; c.fillRect(hash(i) * W, hash(i + 50) * H * 0.45, 2.4, 2.4); } c.globalAlpha = 1;
  }
  const hills = (col, par, base, amp, wl) => katta(c, par, () => { const o = cx * par, b = base - Math.max(-60, Math.min(60, cy * par * 0.35)); c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 24; x += 24) c.lineTo(x, b - (Math.sin((x + o) / wl) + Math.sin((x + o) / wl * 0.43 + 2) * 0.8) * amp); c.lineTo(W + 24, H); c.fillStyle = col; c.fill(); });
  hills(T.mid, 0.1, H * 0.66, 26, 170);
  if (th === 'bambu') for (const [par, w, a, sp] of [[0.18, 9, 0.35, 74], [0.34, 15, 0.6, 128]]) katta(c, par, () => {
    const o = cx * par, i0 = Math.floor(o / sp) - 1; c.fillStyle = par < 0.3 ? '#2d7480' : '#1b4e5c'; c.globalAlpha = a;
    for (let i = i0; i < i0 + W / sp + 3; i++) { const x = i * sp + hash(i) * sp * 0.6 - o, lean = (hash(i + 9) - 0.5) * 30; c.beginPath(); c.moveTo(x, H); c.lineTo(x + lean, 0); c.lineTo(x + lean + w, 0); c.lineTo(x + w, H); c.fill(); for (let y = 30 + hash(i + 3) * 60; y < H; y += 84) c.fillRect(x + lean * (1 - y / H) - 3, y, w + 6, 4); }
    c.globalAlpha = 1;
  });
  hills(T.near, 0.26, H * 0.8, 20, 120);
}
function prop(c, th, i, x, y, t) {
  const h = hash(i * 3.3), s = 0.8 + hash(i + 77) * 0.5;
  c.save(); c.translate(x, y + 4); c.scale(s, s);
  if (th === 'kiraz') {
    if (h < 0.42) {
      line(c, [0, 0, -8, -50, 6, -96], 15, '#a8725c'); line(c, [-2, -58, 18, -78, 34, -96], 9, '#a8725c');
      const bl = [[-34, -112, 34], [30, -118, 36], [0, -146, 40], [48, -98, 24], [-12, -106, 30]], sw = Math.sin(t * 1.2 + i) * 2;
      for (const [a, b, r] of bl) oval(c, a + sw, b, r, r * 0.88, null, INK, 6); for (const [a, b, r] of bl) oval(c, a + sw, b, r, r * 0.88, '#ffb0cb', null);
      for (const [a, b, r] of bl) oval(c, a + sw - r * 0.25, b - r * 0.3, r * 0.5, r * 0.36, '#ffcfdf', null);
    } else if (h < 0.7) { for (const [a, r] of [[-20, 17], [18, 19], [0, 25]]) oval(c, a, -r * 0.6, r, r, '#a5dc86', INK, 2.6); }
    else for (let k = 0; k < 3; k++) { const a = (k - 1) * 18; line(c, [a, 0, a + Math.sin(t * 2 + k) * 2, -20], 3, '#5da84c', null); for (let q = 0; q < 5; q++) oval(c, a + Math.cos(q * TAU / 5) * 5, -22 + Math.sin(q * TAU / 5) * 5, 4, 4, ['#fff', '#ffe27a', '#ff9cc0'][k], null); oval(c, a, -22, 3, 3, '#ffb52e', null); }
  } else {
    if (h < 0.4) { for (const [a, l, H] of [[-22, -8, 330], [4, 6, 400], [26, 18, 300]]) { line(c, [a, 0, a + l, -H], 13, '#2f8f7c', '#0f2a3a'); for (let y = 40; y < H; y += 56) line(c, [a + l * y / H - 7, -y, a + l * y / H + 7, -y], 3, '#7fe0b8', null); } }
    else if (h < 0.72) { for (const [a, k] of [[-16, 0.8], [10, 1.2]]) { c.globalAlpha = 0.18 + 0.08 * Math.sin(t * 2 + i); oval(c, a, -26 * k, 34 * k, 30 * k, '#7ff6ff', null); c.globalAlpha = 1; line(c, [a, 0, a, -20 * k], 7 * k, '#d9fbff', '#0f2a3a'); c.beginPath(); c.ellipse(a, -21 * k, 18 * k, 15 * k, 0, Math.PI, 0); c.closePath(); c.fillStyle = '#5fd8ea'; c.fill(); c.lineWidth = 2.6; c.strokeStyle = '#0f2a3a'; c.stroke(); oval(c, a - 5 * k, -28 * k, 3, 2.4, '#e8ffff', null); } }
    else for (let k = -2; k <= 2; k++) line(c, [0, 0, k * 7, -16, k * 15, -22 + Math.abs(k) * 5], 5, '#2fa07f', '#0f2a3a', 3);
  }
  c.restore();
}
function ground(c, L, x0, x1, bottom, th) {
  const T = THEME[th], S = 8, i0 = Math.max(0, Math.floor(x0 / S)), i1 = Math.min(L.g.length - 1, Math.ceil(x1 / S));
  let run = [];
  const flush = () => {
    if (run.length < 2) { run = []; return; }
    const a = run[0], z = run[run.length - 1];
    c.beginPath(); c.moveTo(a[0], bottom); for (const p of run) c.lineTo(p[0], p[1]); c.lineTo(z[0], bottom); c.closePath(); c.fillStyle = T.soil; c.fill();
    c.save(); c.clip(); c.fillStyle = T.soil2;
    for (let i = Math.floor(a[0] / 90); i <= z[0] / 90; i++) { const px = i * 90 + hash(i) * 60, gi = Math.max(0, Math.min(L.g.length - 1, Math.round(px / S))), gy = L.g[gi]; if (gy === gy) for (let k = 0; k < 3; k++) { c.beginPath(); c.ellipse(px + k * 31, gy + 70 + hash(i + k * 9) * 190, 15 + hash(i + k) * 15, 7 + hash(k + i * 2) * 6, 0, 0, TAU); c.fill(); } }
    c.restore();
    c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(a[0], bottom); for (const p of run) c.lineTo(p[0], p[1]); c.lineTo(z[0], bottom); c.lineWidth = 3.4; c.strokeStyle = T.ink; c.stroke();
    const top = o => { c.beginPath(); run.forEach((p, i) => { const q = p[1] + o; i ? c.lineTo(p[0], q) : c.moveTo(p[0], q); }); };
    top(8); c.lineWidth = 19; c.strokeStyle = T.ink; c.stroke(); top(8); c.lineWidth = 13.5; c.strokeStyle = T.grass; c.stroke(); top(3.5); c.lineWidth = 3.4; c.strokeStyle = T.edge; c.stroke();
    run = [];
  };
  for (let i = i0; i <= i1; i++) {
    const y = L.g[i];
    if (y !== y) { flush(); continue; }
    if (run.length && Math.abs(run[run.length - 1][1] - y) > 26) { run.push([i * S - 4, run[run.length - 1][1]]); flush(); run.push([i * S - 4, y]); }
    if (i === 0) run.push([-200, y]);
    run.push([i * S, y]);
    if (i === L.g.length - 1) run.push([i * S + 300, y]);
  }
  flush();
}
function platform(c, p, th) {
  const w = p.x2 - p.x1, m = (p.x1 + p.x2) / 2, ink = THEME[th].ink;
  if (p.kind === 'bulut') {
    const n = Math.max(3, Math.round(w / 42)), dr = (ex, col) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < n; i++) { const x = p.x1 + w * (i + 0.5) / n, r = w / n * 0.62 + (i % 2) * 4; c.moveTo(x + r + ex, p.y + 14); c.ellipse(x, p.y + 16, r + ex, 17 + (i % 2) * 5 + ex, 0, 0, TAU); } c.rect(p.x1 - ex + 4, p.y - ex, w - 8 + ex * 2, 18 + ex); c.fill(); };
    dr(3, ink); dr(0, th === 'bambu' ? '#cfeef5' : '#ffffff'); c.fillStyle = th === 'bambu' ? '#a9d6e4' : '#ffe3ec'; for (let i = 0; i < n; i++) { c.beginPath(); c.ellipse(p.x1 + w * (i + 0.5) / n, p.y + 26, w / n * 0.36, 6, 0, 0, TAU); c.fill(); }
  } else if (p.kind === 'dal') {
    line(c, [p.x1 + 6, p.y + 9, m, p.y + 9, p.x2 - 6, p.y + 9], 13, '#4aa583', ink); for (let x = p.x1 + 30; x < p.x2; x += 48) line(c, [x, p.y + 4, x, p.y + 14], 3, '#8df5c4', null);
    for (const q of [p.x1 + 20, p.x2 - 24]) for (const a of [-0.5, 0.4]) { c.save(); c.translate(q, p.y + 14); c.rotate(a); oval(c, 0, 13, 5, 13, '#6fe0ab', ink, 2.2); c.restore(); }
  } else {
    const Y = x => Engine.platY(p, x), pts = []; for (let i = 0; i <= 24; i++) pts.push(p.x1 + w * i / 24);
    c.fillStyle = '#e9d3b1'; c.strokeStyle = ink; c.lineWidth = 3; c.fillRect(p.x1 + 48, p.y + 20, w - 96, 74); c.strokeRect(p.x1 + 48, p.y + 20, w - 96, 74);
    const k = Math.round((w - 96) / 62); for (let i = 0; i < k; i++) { const x = p.x1 + 48 + (w - 96) * (i + 0.5) / k; c.fillStyle = i % 2 ? '#ffe9a8' : '#fff6d6'; c.fillRect(x - 21, p.y + 42, 42, 44); c.strokeRect(x - 21, p.y + 42, 42, 44); c.beginPath(); c.moveTo(x, p.y + 42); c.lineTo(x, p.y + 86); c.moveTo(x - 21, p.y + 64); c.lineTo(x + 21, p.y + 64); c.lineWidth = 2; c.stroke(); c.lineWidth = 3; }
    c.beginPath(); pts.forEach(x => c.lineTo(x, Y(x))); c.lineTo(p.x2 - 14, p.y + 24); c.lineTo(p.x1 + 14, p.y + 24); c.closePath(); c.fillStyle = '#5a6fc0'; c.fill(); c.stroke();
    c.lineWidth = 2; for (let x = p.x1 + 34; x < p.x2 - 20; x += 26) { c.beginPath(); c.moveTo(x, Y(x) + 3); c.lineTo(x, p.y + 23); c.strokeStyle = '#3d4f94'; c.stroke(); }
    c.beginPath(); pts.forEach(x => c.lineTo(x, Y(x) + 2)); c.lineWidth = 5; c.strokeStyle = '#a9b9ff'; c.stroke();
  }
}
function spring(c, s, th) {
  const k = s.t < 0.5 ? Math.sin(s.t * 26) * Math.exp(-s.t * 7) : 0; c.save(); c.translate(s.x, s.y + 3); c.scale(1 + k * 0.25, 1 - k * 0.4);
  line(c, [0, 0, 0, -14], 18, '#fff1dc'); c.beginPath(); c.ellipse(0, -15, 40, 25, 0, Math.PI, 0); c.quadraticCurveTo(0, -4, -40, -15); c.fillStyle = '#ff6fa3'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
  for (const [a, b, r] of [[-18, -22, 6], [3, -30, 7], [21, -21, 5]]) oval(c, a, b, r, r * 0.75, '#fff', null); c.restore();
}
function lamp(c, s, t) {
  const k = s.t < 0.6 ? 1 + Math.sin(s.t * 20) * 0.2 * (1 - s.t / 0.6) : 1; c.save(); c.translate(s.x, s.y + Math.sin(t * 2 + s.x) * 5); c.scale(k, k);
  c.globalAlpha = 0.16; oval(c, 0, 0, 74 + Math.sin(t * 4) * 5, 74, '#ffe08a', null); c.globalAlpha = 0.22; oval(c, 0, 0, 48, 48, '#ffd45e', null); c.globalAlpha = 1;
  line(c, [0, -24, 0, -40], 3, '#ffe08a', INK, 3); oval(c, 0, 0, 25, 24, '#ffb347', INK, 3); c.lineWidth = 2; c.strokeStyle = '#d9772b'; for (const r of [9, 18]) { c.beginPath(); c.ellipse(0, 0, r, 23, 0, 0, TAU); c.stroke(); }
  oval(c, 0, 0, 9, 13, '#fff3b8', null); rr(c, -12, -28, 24, 8, 3); c.fillStyle = '#8a3d52'; c.fill(); c.lineWidth = 2.4; c.strokeStyle = INK; c.stroke(); rr(c, -10, 20, 20, 7, 3); c.fill(); c.stroke(); line(c, [0, 27, 0, 38], 3, '#ff6fa3', INK, 2.6); c.restore();
}
function gate(c, x, y) {                                    // torii kapısı
  for (const d of [-70, 70]) line(c, [x + d, y + 3, x + d * 0.94, y - 176], 15, '#ff7a59'); line(c, [x - 88, y - 140, x + 88, y - 140], 11, '#ff7a59');
  line(c, [x - 104, y - 186, x, y - 174, x + 104, y - 186], 19, '#ff7a59'); line(c, [x - 104, y - 192, x, y - 180, x + 104, y - 192], 6, '#4a3a63', null);
}
function boards(c, b, t) {
  gate(c, b.x + 130, b.y); const sh = b.t < 0.25 ? Math.sin(b.t * 80) * 4 : 0;
  for (const q of [-1, 1]) line(c, [b.x + q * 4 + 6, b.y, b.x + q * 4 + 6, b.y - 112], 7, '#8b5f49');
  for (let i = 0; i < 3; i++) { const y = b.y - 32 - i * 34; if (i < b.hp) { rr(c, b.x - 14 + (i === b.hp - 1 ? sh : 0), y - 13, 34, 27, 4); c.fillStyle = '#f0b877'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); c.beginPath(); c.moveTo(b.x - 8, y - 3); c.quadraticCurveTo(b.x + 4, y - 8, b.x + 14, y - 3); c.moveTo(b.x - 8, y + 6); c.quadraticCurveTo(b.x + 4, y + 1, b.x + 14, y + 6); c.lineWidth = 1.8; c.stroke(); } }
}
function beltIcon(c, x, y, s, n, t = 0) {
  c.save(); c.translate(x, y); c.scale(s, s); const col = BELT[n], w = Math.sin(t * 3) * 3, INK = n === 7 ? '#ffd76a' : '#3b2a45';   // siyah kuşak altın kenarlı: gecede de görünsün
  line(c, [-4, 4, -12, 20, -18 + w, 38], 13, col, INK); line(c, [4, 4, 12, 20, 18 + w, 38], 13, col, INK); line(c, [-56, -5, 0, 5, 56, -5], 14, col, INK); rr(c, -12, -9, 24, 22, 7); c.fillStyle = col; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); c.restore();
}
window.Art = { kat: null, katlar: null, katta, katCiz, look: { gi: 0, hat: 0, back: 0 }, bowCol: () => '#ff5f9a', INK, FONT, BELT, TAU, THEME, hash, line, oval, star, rr, bow, bunny, carrot, foe, radish, turtle, backdrop, prop, ground, platform, spring, lamp, gate, boards, beltIcon };
})();
