// Devam hikâyesi çizimleri: Şahsenem ve kıyafetleri, Kont Karakanat, bölüm 11-15'in yerleri, aynalar, bereler, albüm resimleri
(function () {
'use strict';
const A = Art, { INK, TAU, THEME, line, oval, star, rr, hash } = A;
const HAIR = '#2f2742', HK = '#171121', SHEEN = '#6d62a3', FUR = '#fff6f2', DR = '#8fb8f0', DR2 = '#6f9ade', GOLD = '#ffcf4a';
const shape = (c, f, col, ink = INK, w = 2.6) => { c.beginPath(); f(c); c.closePath(); c.fillStyle = col; c.fill(); if (ink) { c.lineWidth = w; c.lineJoin = 'round'; c.strokeStyle = ink; c.stroke(); } };
const curve = (c, f, col, w) => { c.beginPath(); f(c); c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = col; c.stroke(); };

A.plumeria = (c, x, y, s, rot = 0) => {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  for (let i = 0; i < 5; i++) { c.save(); c.rotate(i * TAU / 5); oval(c, 0, -6.2, 4.3, 6.2, '#fffdf2', INK, 1.7, 0.25); oval(c, 0.2, -3.4, 2.2, 3.6, '#ffd84a', null); c.restore(); }
  oval(c, 0, 0, 2, 2, '#ffae34', null); c.restore();
};

/* örgü bere, baş merkezine göre */
A.beanie = (c, col = '#3f8f6b', hi = '#8fd0ae') => {
  shape(c, c => { c.moveTo(-27, -5); c.bezierCurveTo(-31, -34, 30, -36, 27, -6); c.quadraticCurveTo(0, -20, -27, -5); }, col, INK, 2.8);
  for (const [y, n, w] of [[-13.5, 6, 19], [-20, 5, 14.5]]) for (let i = 0; i < n; i++) { const q = -1 + 2 * (i + 0.5) / n; curve(c, c => c.arc(q * w, y - (1 - q * q) * 3, 2.7, Math.PI * 1.05, Math.PI * 1.95), hi, 1.7); }
  curve(c, c => { c.moveTo(-26, -7); c.quadraticCurveTo(0, -21.5, 26, -8); }, INK, 7); curve(c, c => { c.moveTo(-26, -7); c.quadraticCurveTo(0, -21.5, 26, -8); }, hi, 3.6);
  A.plumeria(c, 17, -14, 0.7, 0.3);
};

/* altın boynuzlu taç, baş merkezine göre */
function horns(c) {
  for (const d of [-1, 1]) {
    const m = d > 0 ? 2 : 0;
    shape(c, c => { c.moveTo(d * 15 + m, -19); c.bezierCurveTo(d * 27 + m, -19, d * 33 + m, -29, d * 32 + m, -40); c.quadraticCurveTo(d * 31.5 + m, -51, d * 24 + m, -60); c.bezierCurveTo(d * 45 + m, -50, d * 48 + m, -14, d * 21 + m, -8); }, '#d9a531', INK, 2.6);
    curve(c, c => { c.moveTo(d * 24 + m, -14.5); c.bezierCurveTo(d * 37 + m, -20, d * 39 + m, -38, d * 32.5 + m, -50); }, '#ffe59a', 2.3);
  }
  shape(c, c => { c.moveTo(-26, -8); c.quadraticCurveTo(-24, -19, -12, -21); c.lineTo(3, -25); c.lineTo(17, -21); c.quadraticCurveTo(26, -18, 27, -8); c.quadraticCurveTo(18, -14, 11, -13); c.lineTo(4, -5); c.lineTo(-3, -13); c.quadraticCurveTo(-16, -15, -26, -8); }, '#eebb44', INK, 2.6);
  curve(c, c => { c.moveTo(-20, -14); c.quadraticCurveTo(-10, -18, -1, -16.5); c.lineTo(4, -11); c.lineTo(9, -16.5); c.quadraticCurveTo(17, -17, 22, -13.5); }, '#fff0b8', 2);
}

/* baş, merkezine göre. m: dur gulus kirp saskin kizgin uyku */
function head(c, m, t, sw, back, x = {}) {
  if (back && x.orgu) {                                     // iki örgü
    shape(c, c => { c.moveTo(2, -22); c.bezierCurveTo(-30, -24, -30, 2, -27, 14); c.quadraticCurveTo(0, 24, 27, 14); c.bezierCurveTo(30, -4, 26, -24, 2, -22); }, HAIR, HK, 2.8);
    return;
  }
  if (back) {                                               // arkadaki saç
    shape(c, c => { c.moveTo(2, -22); c.bezierCurveTo(-30, -24, -31, 2, -29, 16); c.bezierCurveTo(-29, 26, -33 + sw, 32, -36 + sw * 1.6, 38); c.quadraticCurveTo(-24 + sw, 42, -15 + sw, 36); c.quadraticCurveTo(2, 42, 17 + sw, 36); c.quadraticCurveTo(26 + sw, 41, 33 + sw * 1.6, 36); c.bezierCurveTo(28 + sw, 28, 29, 20, 29, 12); c.bezierCurveTo(31, -4, 26, -24, 2, -22); }, HAIR, HK, 2.8);
    curve(c, c => { c.moveTo(-24, 14); c.quadraticCurveTo(-24, 26, -27 + sw, 34); c.moveTo(25, 14); c.quadraticCurveTo(24, 26, 26 + sw, 33); }, SHEEN, 1.7); return;
  }
  const e = Math.sin(t * 2.2) * 0.04, tilt = m === 'uyku' ? 0.5 : m === 'kizgin' ? -0.25 : 0;
  for (const [x, a] of [[-10, e - 0.17 - tilt], [10, e + 0.17 + tilt]]) {
    const l = 41, mx = x + Math.sin(a * 0.4) * l * 0.55, my = -14 - Math.cos(a * 0.4) * l * 0.55, ex = x + Math.sin(a) * l, ey = -14 - Math.cos(a) * l;
    line(c, [x, -12, mx, my, ex, ey], 11.5, FUR); line(c, [x + (mx - x) * 0.5, -13 + (my + 13) * 0.5, mx, my, x + (ex - x) * 0.92, -14 + (ey + 14) * 0.92], 4.4, '#ffb3c9', null);
  }
  oval(c, 0, 0, 23.5, 20, FUR, INK, 2.8);
  c.fillStyle = '#ffb4c8'; c.beginPath(); c.ellipse(-9, 8, 5, 2.9, 0, 0, TAU); c.ellipse(19, 8, 3.8, 2.8, 0, 0, TAU); c.fill();
  // gözler
  const ex = [-3, 13.5];
  ex.forEach((x, i) => {
    const o = i ? 1 : -1, shut = m === 'uyku' || m === 'gulus' || (m === 'kirp' && !i) || (m === 'dur' && t % 3.9 < 0.12);
    if (shut) { curve(c, c => m === 'uyku' ? c.arc(x, 0, 4.4, 0.15, Math.PI - 0.15) : c.arc(x, 4, 4.4, Math.PI * 1.08, Math.PI * 1.92), INK, 2.5); const y = m === 'uyku' ? 2 : 2.2; curve(c, c => { c.moveTo(x + o * 4, y); c.lineTo(x + o * 7.2, y + (m === 'uyku' ? 2 : -1.8)); }, INK, 1.9); }
    else {
      const r = m === 'saskin' ? 1.14 : 1; oval(c, x, 1, 4.3 * r, 5.9 * r, INK, null);
      oval(c, x, 2, 3.3 * r, 4.5 * r, '#6fb79f', null); oval(c, x, 3.8, 2.3 * r, 2.3 * r, '#b5e6cf', null); oval(c, x, 1, 1.8, 2.8, INK, null);
      oval(c, x + 1.4, -1.7, 1.6, 1.9, '#fff', null); oval(c, x - 1.4, 3.7, 0.8, 0.9, '#fff', null);
      curve(c, c => { c.moveTo(x - o * 4.4, -2.6); c.quadraticCurveTo(x, -7.4 * (r > 1 ? 1.1 : 1), x + o * 4.8, -2.4); c.lineTo(x + o * 7.8, -4.8); c.moveTo(x + o * 4, -4); c.lineTo(x + o * 6, -7); }, INK, 2.1);
      if (m === 'kizgin') curve(c, c => { c.moveTo(x - 4.6, -3.4 - o); c.lineTo(x + 4.6, -3.4 + o * -1); }, INK, 2.6);
    }
    const by = m === 'saskin' ? -12.5 : m === 'kizgin' ? -8.6 : -10; const k = m === 'kizgin' ? 2.4 : 0;
    curve(c, c => { c.moveTo(x - o * 4, by + k); c.quadraticCurveTo(x + o * 1.4, by - 2.6 + k * 0.4, x + o * 5.4, by + 0.4 - k * 0.6); }, HAIR, 2.3);
  });
  oval(c, 5.6, 6, 2.2, 1.5, '#ff7fa6', null);
  if (m === 'saskin') oval(c, 5.6, 12, 2.5, 3.2, '#c2436b', INK, 1.8);
  else if (m === 'gulus' || m === 'kirp') shape(c, c => { c.moveTo(0.6, 9.4); c.quadraticCurveTo(5.6, 11, 10.6, 9.4); c.quadraticCurveTo(9.6, 16.2, 5.6, 16.2); c.quadraticCurveTo(1.6, 16.2, 0.6, 9.4); }, '#d4476f', INK, 1.8);
  else if (m === 'uyku') oval(c, 5.6, 11.8, 1.8, 1.7 + Math.sin(t * 2) * 0.5, '#c2436b', INK, 1.6);
  else if (m === 'kizgin') curve(c, c => { c.moveTo(1.6, 12.4); c.quadraticCurveTo(5.4, 9.6, 9.8, 12); }, '#b63a62', 2.3);
  else curve(c, c => { c.moveTo(1, 9.8); c.quadraticCurveTo(5.8, 14, 10.8, 9.4); }, '#b63a62', 2.3);
  // öndeki saç: ortadan ayrık iki tutam
  shape(c, c => { c.moveTo(5, -20.5); c.bezierCurveTo(-16, -27, -29, -14, -28.5, 4); c.bezierCurveTo(-28.5, 14, -30 + sw * 0.4, 20, -27 + sw * 0.6, 26); c.bezierCurveTo(-20 + sw * 0.4, 20, -18, 12, -18, 5); c.bezierCurveTo(-16, -5, -6, -10, 5, -20.5); }, HAIR, HK, 2.4);
  shape(c, c => { c.moveTo(4, -20.5); c.bezierCurveTo(19, -26, 29, -13, 28, 4); c.bezierCurveTo(28, 14, 30 + sw * 0.4, 18, 28 + sw * 0.6, 24); c.bezierCurveTo(22 + sw * 0.4, 18, 22.5, 10, 22, 3); c.bezierCurveTo(20, -7, 13, -11, 4, -20.5); }, HAIR, HK, 2.4);
  curve(c, c => { c.moveTo(-21, -9); c.quadraticCurveTo(-14, -18, -5, -19); c.moveTo(-24.5, -1); c.quadraticCurveTo(-24, -5, -22.5, -7); c.moveTo(14, -18.5); c.quadraticCurveTo(21, -14, 23.5, -6); }, SHEEN, 2.2);
  for (const x of [-20.5, 24.5]) { c.beginPath(); c.arc(x, 15 , 3.5, 0, TAU); c.lineWidth = 3.8; c.strokeStyle = INK; c.stroke(); c.lineWidth = 1.9; c.strokeStyle = GOLD; c.stroke(); }
  if (x.orgu) for (const d of [-1, 1]) { for (let i = 0; i < 4; i++) { const px = d * (26 + i * 0.8) + sw * i * 0.25, py = 17 + i * 6.6; oval(c, px, py, 5.6 - i * 0.4, 4.9, HAIR, HK, 2.2, d * 0.35); curve(c, c => { c.moveTo(px - 2.4, py - 1.6); c.lineTo(px + 0.6, py + 0.6); }, SHEEN, 1.4); } const ex = d * 29 + sw, ey = 43; shape(c, c => { c.moveTo(ex - 3, ey - 1); c.lineTo(ex - 4 + d, ey + 8); c.lineTo(ex + 4 + d, ey + 8); c.lineTo(ex + 3, ey - 1); }, HAIR, HK, 2); oval(c, ex, ey - 1, 3.6, 2.2, '#ff5f9a', INK, 1.6); }
  if (x.gozluk) { for (const q of [-4.5, 13.5]) { A.rr(c, q - 7.6, -5, 15.2, 12, 4.6); c.fillStyle = '#2a2140'; c.fill(); c.lineWidth = 2.6; c.strokeStyle = INK; c.stroke(); curve(c, c => { c.moveTo(q - 4, 2); c.lineTo(q, -2.4); c.moveTo(q - 0.4, 3); c.lineTo(q + 2.6, -0.4); }, '#a79be0', 1.7); } curve(c, c => { c.moveTo(2.4, -1); c.lineTo(6.6, -1); }, INK, 3); }
  if (x.tac) horns(c); else if (x.bere) A.beanie(c, x.bere[0], x.bere[1]); else if (!x.nof) A.plumeria(c, -17, -14, 0.92, -0.3);
}
function cup(c, x, y, t) { c.save(); c.translate(x, y); c.scale(1.5, 1.5); c.translate(-x, -y); oval(c, x, y + 7, 8, 2.6, '#fff', INK, 1.8); shape(c, c => { c.moveTo(x - 4.6, y - 5); c.quadraticCurveTo(x - 1.6, y, x - 4.4, y + 5); c.lineTo(x + 4.4, y + 5); c.quadraticCurveTo(x + 1.6, y, x + 4.6, y - 5); }, '#c8452a', INK, 1.8); curve(c, c => { c.moveTo(x, y - 8); c.quadraticCurveTo(x + 3 * Math.sin(t * 3), y - 13, x, y - 18); }, '#ffffffbb', 1.8); c.restore(); }
A.dovme = true;                                             // koldaki yunus
A.sisHead = (c, x, y, s, m, t) => { c.save(); c.translate(x, y); c.scale(s, s); const w = Math.sin(t * 1.8) * 1.4; const Q = A.FITS[A.sisFit], X = { orgu: Q.orgu, gozluk: Q.gozluk, bere: Q.bere, tac: Q.tac }; head(c, m, t, w, 1, X); head(c, m, t, w, 0, X); c.restore(); };

/* kıyafetler, sırası kayıtta durur: araya ekleme, sona ekle */
A.FITS = [{ ad: 'Mavi elbise', fit: 'mavi' }, { ad: 'Krem elbise', fit: 'krem' }, { ad: 'Örgülü saç', fit: 'macera', orgu: 1, ust: '#ffffff', alt: '#d9c19a', kemer: 1 }, { ad: 'Güneş gözlüğü', fit: 'macera', orgu: 1, gozluk: 1, ust: '#c3aef5', alt: '#5a6f9e', kemer: 1 },
  { ad: 'Kırmızı kazak', fit: 'macera', ust: '#e8485a', kol: '#e8485a', alt: '#5a6f9e', dik: 1 }, { ad: 'Turkuaz etek', fit: 'macera', ust: '#8fd6e8', alt: '#5fa3b8', etek: 1 }, { ad: 'Sarı bluz', fit: 'macera', ust: '#ffd95c', alt: '#3a3450', orgu: 1, bere: ['#efe6d6', '#c9b48e'] }, { ad: 'Gri kapüşonlu', fit: 'macera', ust: '#b9bcc9', kol: '#b9bcc9', alt: '#3a3450', kapson: 1, bere: ['#3f8f6b', '#8fd0ae'] },
  { ad: 'Boynuzlu taç', fit: 'macera', ust: '#3d3a4c', kol: '#3d3a4c', alt: '#2a2836', tac: 1, yaka: 1, pelerin: '#2f9e6a' }];
A.BERE = [['#3f8f6b', '#8fd0ae'], ['#3fa9d6', '#b4e6fa'], ['#efe6d6', '#c9b48e']];
A.sisFit = 0;

/* tam boy; ayak hizası y. o.fit: A.FITS sırası; pose: dur selam baris uyku asili */
A.sister = (c, o) => {
  const { pose = 'dur', t = 0, s = 1 } = o, talk = o.talk, m = o.mood || 'dur', hang = pose === 'asili', Q = A.FITS[o.fit ?? A.sisFit], fit = Q.fit, mac = fit === 'macera', X = { nof: hang, orgu: Q.orgu, gozluk: Q.gozluk && m !== 'uyku', bere: Q.bere, tac: Q.tac }, br = Math.sin(t * 2.4) * 0.7, sw = Math.sin(t * 1.8) * 1.4 + (o.wind || 0);
  c.save(); c.translate(o.x, o.y); c.scale(s * (o.face || 1), s); if (hang) c.rotate(Math.sin(t * 2.5) * 0.05); const kos = pose === 'kos', zip = pose === 'zip', ph = o.ph || 0; if (kos) { c.translate(0, -Math.abs(Math.sin(ph)) * 3); c.rotate(0.09); } if (pose === 'op') c.rotate(0.17);
  c.save(); c.translate(1, -73 - br); if (pose === 'uyku') c.rotate(0.16); head(c, m, t, sw, 1, X); c.restore();
  const k = hang ? Math.sin(t * 5) * 3 : 0;
  if (Q.pelerin) { const e = sw * 1.4; shape(c, c => { c.moveTo(-9, -53); c.bezierCurveTo(-20, -44, -22, -24, -28 + e, -5); c.quadraticCurveTo(-14 + e, 0, 0 + e, -4); c.quadraticCurveTo(14 + e, 0, 27 + e, -6); c.bezierCurveTo(21, -26, 20, -44, 10, -53); }, Q.pelerin); curve(c, c => { c.moveTo(-15, -36); c.quadraticCurveTo(-18, -20, -20 + e, -7); c.moveTo(15, -36); c.quadraticCurveTo(18, -20, 19 + e, -8); }, '#227a50', 2); }
  for (const [x, fx0, i] of [[-6, -7 - k, 0], [6, 7 + k, 1]]) { const a = ph + i * Math.PI, fx = kos ? Math.sin(a) * 15 : zip ? fx0 * (i ? 1.5 : 1.8) : fx0, up = kos ? Math.max(0, Math.cos(a)) * 9 : zip ? 5 + i * 5 : 0; c.save(); c.translate(0, -up * 0.5); line(c, [x, -22, x + (kos ? fx * 0.35 : 0), -11, fx, -5 + (hang ? 4 : 0) - up * 0.5], mac && !Q.etek ? 9 : 7.5, mac && !Q.etek ? Q.alt : FUR); oval(c, fx + 3.5, -3.6 + (hang ? 4 : 0) - up * 0.5, 8, 4.6, FUR, INK, 2.4); c.restore(); }
  oval(c, -17, -28, 5.5, 5.5, FUR, INK, 2.4);
  const arm = (x, p, nails = 1) => { line(c, [x, -48, p[0], p[1], p[2], p[3]], Q.kol ? 7.2 : 6.4, Q.kol || FUR, INK, 4.8); oval(c, p[2], p[3], 4.9, 4.7, FUR, INK, 2.2); if (nails) for (const d of [-2.6, 0, 2.6]) oval(c, p[2] + d, p[3] + (p[3] < -55 ? -3.4 : 3.2), 1.05, 1.5, '#e8304f', null); };
  const wave = Math.sin(t * 7) * 4;
  arm(-9, hang ? [-19, -42, -9, -38] : pose === 'uyku' ? [-17, -40, -8, -36] : kos ? [-19, -41, -19 + Math.sin(ph) * 9, -31] : zip ? [-23, -46, -30, -58] : [-21, -40, -20, -27]);
  if (A.dovme && !Q.kol && !hang && !kos && !zip && pose !== 'uyku') { c.save(); c.translate(-18.4, -37.5); c.rotate(-0.25); shape(c, c => { c.moveTo(3.4, 0.6); c.quadraticCurveTo(1.6, -2.2, -0.2, -1.9); c.lineTo(-1.2, -3.2); c.lineTo(-1.5, -1.5); c.quadraticCurveTo(-3, -0.6, -3.4, 1.2); c.lineTo(-4.6, 2.4); c.lineTo(-2.9, 2.2); c.lineTo(-2, 3.2); c.quadraticCurveTo(-2, 0.6, 0.6, 0.7); c.quadraticCurveTo(2, 1, 3.4, 0.6); }, '#5f74a8', null); c.restore(); }   // yunus dövmesi
  // elbise
  const h = Math.sin(t * 2.6) * 1.2 + (o.wind || 0) * 0.5;
  if (fit === 'krem') {
    const CR = '#f0dfc0', C2 = '#cfb48a';
    for (const [a, b] of [[-7, -6], [8.6, 7.6]]) curve(c, c => { c.moveTo(a, -47); c.lineTo(b, -54); }, INK, 4.2);
    shape(c, c => { c.moveTo(-10, -48); c.quadraticCurveTo(-10.5, -41, -8.5, -36); c.quadraticCurveTo(-14, -26, -14, -16); c.quadraticCurveTo(-14, -11, -17 + h, -6); c.quadraticCurveTo(-4 + h, -2, 7 + h, -5); c.lineTo(9, -19); c.lineTo(13 + h, -6); c.lineTo(17 + h, -7); c.quadraticCurveTo(14.5, -14, 14.5, -20); c.quadraticCurveTo(14, -29, 9.5, -36); c.quadraticCurveTo(11.5, -41, 11, -48); c.quadraticCurveTo(0.5, -44.5, -10, -48); }, CR);
    for (const [a, b] of [[-7, -6], [8.6, 7.6]]) curve(c, c => { c.moveTo(a, -46.5); c.lineTo(b, -53.6); }, CR, 1.9);
    curve(c, c => { for (const q of [-5, 0.5, 6]) { c.moveTo(q, -43.5); c.lineTo(q * 0.8, -37.5); } c.moveTo(-8, -27); c.quadraticCurveTo(-10, -18, -10, -10); c.moveTo(-2, -26); c.quadraticCurveTo(-3, -18, -2.6, -8); }, C2, 1.7);
    curve(c, c => { c.moveTo(-8, -35.4); c.quadraticCurveTo(0.5, -32.6, 9, -35.4); }, GOLD, 2.4); oval(c, 0.6, -33.8, 2.9, 2.6, GOLD, INK, 1.6);
  } else if (mac) {
    if (Q.etek) { shape(c, c => { c.moveTo(-9, -36); c.quadraticCurveTo(-14, -22, -17 + h, -7); c.quadraticCurveTo(0, -2, 18 + h, -7); c.quadraticCurveTo(15, -22, 10, -36); }, Q.alt); curve(c, c => { c.moveTo(-6, -29); c.quadraticCurveTo(-9, -20, -9 + h, -11); c.moveTo(3, -29); c.quadraticCurveTo(4, -20, 4 + h, -9); }, '#8cc7d8', 1.8); }
    else shape(c, c => { c.moveTo(-9, -36); c.quadraticCurveTo(-14, -26, -12, -15); c.lineTo(-1, -15); c.lineTo(0.5, -20); c.lineTo(2, -15); c.lineTo(13, -15); c.quadraticCurveTo(15, -26, 10, -36); }, Q.alt);
    if (Q.kapson) oval(c, 0.5, -52, 13.5, 5.4, Q.ust, INK, 2.4);
    shape(c, c => { c.moveTo(-9, -53); c.quadraticCurveTo(-11, -43, -10.4, -32); c.quadraticCurveTo(0.5, -29, 11.4, -32); c.quadraticCurveTo(12, -43, 10, -53); if (Q.dik || Q.kapson || Q.yaka) c.quadraticCurveTo(1, -49, -9, -53); else { c.lineTo(6, -53); c.quadraticCurveTo(1, -43.5, -4, -53); } }, Q.ust);
    if (Q.kapson) curve(c, c => { c.moveTo(-3, -50); c.lineTo(-3.6, -43); c.moveTo(4.4, -50); c.lineTo(5, -43); c.moveTo(-5, -33); c.lineTo(-3, -38); c.lineTo(4.6, -38); c.lineTo(6.6, -33); }, '#ffffff', 1.7);
    if (Q.dik) { c.fillStyle = '#fff'; c.save(); c.translate(1, -40); c.beginPath(); c.moveTo(0, 4); c.bezierCurveTo(-7, -1, -3, -6, 0, -2); c.bezierCurveTo(3, -6, 7, -1, 0, 4); c.fill(); c.restore(); }
    if (Q.kemer) { line(c, [-10, -32, 0.5, -29.6, 11, -32], 3, '#8a5a3c', INK, 3); A.rr(c, -2.6, -32.6, 6.4, 5.4, 1.4); c.fillStyle = GOLD; c.fill(); c.lineWidth = 1.6; c.strokeStyle = INK; c.stroke(); }
  } else {
  shape(c, c => { c.moveTo(-10, -52); c.quadraticCurveTo(-11, -43, -8.5, -36); c.quadraticCurveTo(-15, -25, -23 + h, -13); for (let i = 0; i < 4; i++) c.quadraticCurveTo(-23 + 11.5 * (i + 0.5) + h, -7, -23 + 11.5 * (i + 1) + h, -13); c.quadraticCurveTo(16, -25, 9.5, -36); c.quadraticCurveTo(12, -43, 11, -52); c.lineTo(6, -53); c.lineTo(1.5, -45); c.lineTo(-4, -53); }, DR);
  curve(c, c => { c.moveTo(-8, -30); c.quadraticCurveTo(-11, -22, -13 + h, -15); c.moveTo(8, -30); c.quadraticCurveTo(11, -22, 13 + h, -15); }, DR2, 2);
  for (const y of [-41, -28.5, -23, -17.5]) oval(c, 1.4 + h * (y > -30 ? 0.4 : 0), y, 1.3, 1.3, '#fff', INK, 0.9);
  line(c, [-8, -35, 1, -33.5, 9, -35], 3.4, DR2, INK, 3);
  line(c, [8, -34, 13 + h, -30, 14 + h * 2, -22], 2.6, DR2, INK, 3); line(c, [8, -34, 10 + h, -29, 9 + h * 2, -23], 2.6, DR2, INK, 3); oval(c, 8, -34.6, 3, 2.7, DR2, INK, 1.9);
  shape(c, c => { c.moveTo(-4, -53); c.lineTo(1.5, -45); c.lineTo(6, -53); }, FUR, INK, 1.8);
  }
  if (Q.yaka) { A.rr(c, -5.6, -56.5, 13, 6.4, 3); c.fillStyle = Q.ust; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); curve(c, c => { c.moveTo(-3.6, -50); c.lineTo(0.6, -43.5); c.lineTo(4.8, -50); }, '#dfe3f2', 1.3); star(c, 0.6, -40.6, 4.4, '#f4f6ff', 8, null, 0.4); }
  if (!Q.kapson && !Q.dik && !Q.yaka) curve(c, c => { c.moveTo(-3.6, -52); c.quadraticCurveTo(1.5, -46.4, 5.8, -52); }, '#e0a21c', 1.5);
  const P = pose === 'selam' ? [27, -40, 38 + wave, -60] : pose === 'baris' ? [27, -40, 37, -58] : hang ? [20, -42, 7, -40] : pose === 'uyku' ? [19, -40, 9, -38] : pose === 'op' ? [20, -44, 27, -48] : kos ? [20, -41, 20 - Math.sin(ph) * 9, -31] : zip ? [25, -47, 32, -59] : [21, -41, 19, -27];
  const front = () => {
  if (pose === 'baris') for (const d of [-3, 3.4]) line(c, [P[2] + d * 0.5, P[3] - 2, P[2] + d * 1.5, P[3] - 11], 3.2, FUR, INK, 3.4);
  arm(9, P, pose !== 'baris');
  if (pose === 'baris') for (const d of [-3, 3.4]) oval(c, P[2] + d * 1.5, P[3] - 11.4, 1.2, 1.7, '#e8304f', null);
  };
  const up = pose === 'selam' || pose === 'baris'; if (!up) front();
  c.save(); c.translate(1, -73 - br); if (pose === 'uyku') c.rotate(0.16); head(c, m, t, sw, 0, X); if (talk) oval(c, 5.6, 11.6, 3.4, 1.4 + Math.abs(Math.sin(t * 14)) * 3.4, '#d4476f', INK, 1.8); c.restore(); if (up) front(); if (o.cay) cup(c, 25, -35, t);
  if (pose === 'uyku') { c.fillStyle = '#7a6bb0'; [[-34, -92, 11], [-42, -104, 15], [-50, -119, 20]].forEach(([x, y, q], i) => { c.font = `bold ${q}px ${A.FONT}`; c.fillText('z', x + Math.sin(t * 2 + i) * 2, y); }); }
  c.restore();
};

/* kalp: dolu 0-1 arası alttan dolar; oyunda yanındaki Şahsenem */
A.kalpYol = (c, x, y, r) => { c.beginPath(); c.moveTo(x, y + r); c.bezierCurveTo(x - r * 1.75, y - r * 0.1, x - r * 0.85, y - r * 1.35, x, y - r * 0.45); c.bezierCurveTo(x + r * 0.85, y - r * 1.35, x + r * 1.75, y - r * 0.1, x, y + r); c.closePath(); };
A.kalp = (c, x, y, r, dolu = 1, col = '#ff5f9a') => { A.kalpYol(c, x, y, r); c.fillStyle = '#fffaf0'; c.fill(); if (dolu > 0) { c.save(); c.clip(); c.fillStyle = col; c.fillRect(x - r * 1.5, y + r - r * 2 * dolu, r * 3, r * 2 * dolu + 2); c.restore(); } A.kalpYol(c, x, y, r); c.lineWidth = r * 0.22; c.lineJoin = 'round'; c.strokeStyle = INK; c.stroke(); };
A.yoldas = (c, a, x, y, t, sevin) => {
  const op = a.st === 'op', yeni = a.st === 'uc', yur = a.on && Math.abs(a.hiz) > 40;
  if (yeni) A.crow(c, { x, y: y - 96, st: 'uc', dir: a.face, happy: 1, s: 0.9, t: 0 }, t, false);
  A.sister(c, { x, y, s: 1.0, face: a.face, t, ph: a.ph, pose: yeni ? 'asili' : op ? 'op' : sevin ? 'selam' : !a.on ? 'zip' : yur ? 'kos' : 'dur', mood: op ? 'uyku' : sevin || yur ? 'gulus' : 'dur', wind: yur ? -5 : 0 });
};

/* Yeni kötü: Kont Karakanat */
A.count = (c, x, y, s, t, o = {}) => {
  const B = '#33264d', B2 = '#4b3a70', CP = '#a3265c', CP2 = '#6d1742'; c.save(); c.translate(x, y); c.scale(s * (o.face || 1), s); const fl = o.fly;
  const flap = fl ? Math.sin(t * 6) * 0.3 : 0;
  if (!fl) shape(c, c => { c.moveTo(-20, -104); c.quadraticCurveTo(-62, -56, -58 + Math.sin(t * 2) * 3, -2); c.lineTo(-40, -12); c.lineTo(-24, 0); c.lineTo(-4, -12); c.lineTo(14, 0); c.lineTo(32, -12); c.lineTo(46, -4); c.quadraticCurveTo(46, -60, 22, -104); }, CP, INK, 3.4);
  const wing = d => { c.save(); c.translate(d * 18, -72); c.rotate(d * (flap - 0.25)); c.scale(d, 1); shape(c, c => { c.moveTo(-6, -14); c.quadraticCurveTo(46, -62, 124, -40); c.lineTo(104, -26); c.lineTo(116, -10); c.lineTo(90, -8); c.lineTo(96, 10); c.lineTo(70, 4); c.lineTo(70, 22); c.lineTo(46, 12); c.quadraticCurveTo(20, 24, -6, 16); }, B2, INK, 3.4); curve(c, c => { c.moveTo(18, -14); c.quadraticCurveTo(54, -36, 96, -32); c.moveTo(20, 0); c.quadraticCurveTo(50, -14, 84, -12); }, '#6b569b', 3); c.restore(); };
  if (fl) { wing(-1); wing(1); shape(c, c => { c.moveTo(-14, -98); c.quadraticCurveTo(-48, -60, -78, -44 + Math.sin(t * 5) * 6); c.lineTo(-62, -34); c.lineTo(-66, -18); c.quadraticCurveTo(-30, -34, -8, -56); }, CP, INK, 3); }
  for (const d of [-10, 12]) { line(c, [d, -16, d, fl ? 6 : 0], 5, '#e8a23a', INK, 3.4); for (const q of [-7, 0, 7]) line(c, [d, fl ? 6 : -1, d + q, fl ? 13 : 3], 3.4, '#e8a23a', INK, 3); }
  shape(c, c => { c.moveTo(-18, -100); c.bezierCurveTo(-36, -70, -34, -20, -8, -12); c.quadraticCurveTo(2, -4, 12, -12); c.bezierCurveTo(36, -24, 36, -72, 20, -100); }, B, INK, 3.4);
  for (const [px, py] of [[2, -62], [12, -50], [-4, -48], [6, -36]]) curve(c, c => { c.moveTo(px - 6, py); c.lineTo(px, py + 6); c.lineTo(px + 6, py); }, '#6b569b', 2.6);
  if (!fl) { shape(c, c => { c.moveTo(-20, -96); c.quadraticCurveTo(-46, -74, -40, -34); c.lineTo(-30, -42); c.lineTo(-24, -28); c.quadraticCurveTo(-12, -60, -14, -90); }, B2, INK, 3); shape(c, c => { c.moveTo(22, -92); c.quadraticCurveTo(48, -78, 34, -48); c.lineTo(30, -56); c.lineTo(20, -46); c.lineTo(18, -60); c.quadraticCurveTo(22, -72, 14, -84); }, B2, INK, 3); }
  oval(c, 4, -116, 25, 23, B, INK, 3.4);
  for (const [a, b] of [[-26, -134], [-32, -122], [-28, -110]]) shape(c, c => { c.moveTo(-14, b + 2); c.lineTo(a, b); c.lineTo(-16, b + 12); }, B, INK, 2.8);
  oval(c, 4, -116, 23, 21, B, null);
  shape(c, c => { c.moveTo(-26, -82); c.lineTo(-38, -122); c.quadraticCurveTo(-18, -106, 2, -94); c.quadraticCurveTo(22, -100, 40, -114); c.lineTo(28, -82); c.quadraticCurveTo(0, -70, -26, -82); }, CP, INK, 3.2);
  shape(c, c => { c.moveTo(-22, -84); c.lineTo(-28, -106); c.quadraticCurveTo(-14, -96, 2, -88); c.quadraticCurveTo(18, -92, 30, -101); c.lineTo(24, -84); c.quadraticCurveTo(0, -76, -22, -84); }, CP2, null); star(c, 2, -82, 8, GOLD, 5, INK);
  const op = o.talk ? 3 + Math.abs(Math.sin(t * 8)) * 6 : 3;
  shape(c, c => { c.moveTo(22, -110); c.lineTo(56, -100 + op); c.lineTo(20, -101); }, '#e08a2a', INK, 2.8);
  shape(c, c => { c.moveTo(18, -124); c.quadraticCurveTo(52, -128, 72, -98); c.quadraticCurveTo(50, -108, 20, -108); }, '#ffb340', INK, 3);
  if (o.dz) for (const x of [-3, 15]) { const d = x < 5 ? 1 : -1; curve(c, c => { c.moveTo(x - 5 * d, -125); c.lineTo(x + 3 * d, -120); c.lineTo(x - 5 * d, -115); }, '#ffe37a', 3.4); }
  else for (const x of [-3, 15]) { oval(c, x, -120, 7, 8, '#ffe37a', INK, 2.4); oval(c, x + 2, -118, 2.6, 3.8, INK, null); oval(c, x + 3, -120, 1, 1, '#fff', null); }
  if (!o.sad && !o.dz) { shape(c, c => { c.moveTo(-13, -131); c.lineTo(5, -122); c.lineTo(5, -129); c.lineTo(-10, -137); }, B, INK, 2); shape(c, c => { c.moveTo(25, -131); c.lineTo(8, -122); c.lineTo(8, -129); c.lineTo(22, -137); }, B, INK, 2); }
  if (o.sad) { curve(c, c => { c.moveTo(-11, -128); c.lineTo(2, -133); c.moveTo(24, -128); c.lineTo(11, -133); }, '#8b74bd', 3.4); oval(c, -8, -106 + (t * 16) % 20, 3.4, 5, '#9fe0ff', INK, 1.8); }
  c.beginPath(); c.arc(15, -119, 10, 0, TAU); c.lineWidth = 4.4; c.strokeStyle = INK; c.stroke(); c.lineWidth = 2.2; c.strokeStyle = GOLD; c.stroke(); curve(c, c => { c.moveTo(24, -115); c.quadraticCurveTo(30, -100, 24, -88); }, GOLD, 1.8);
  c.save(); c.translate(-2, -136); c.rotate(-0.16); A.rr(c, -15, -36, 30, 36, 3); c.fillStyle = '#241a38'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); A.rr(c, -15, -11, 30, 8, 1); c.fillStyle = CP; c.fill(); c.stroke(); A.rr(c, -25, -4, 50, 7, 3.5); c.fillStyle = '#241a38'; c.fill(); c.stroke(); c.restore();
  c.restore();
};

/* ---------- Kont karşılaşmada ---------- */
A.kont = (c, b, t, fakes = []) => {
  const st = b.st, up = ['laf', 'nisan', 'dal', 'acit'].includes(st), S = 0.78, sh = st === 'nisan' || st === 'acit' ? Math.sin(t * 50) * 3 : 0;
  const tel = x => { if (st === 'nisan') { c.globalAlpha = 0.28 + 0.14 * Math.sin(t * 16); oval(c, x, b.y0 + 1, 50, 9, '#ff9d5c', null); c.globalAlpha = 1; } };
  for (const q of fakes) { tel(q.x); c.globalAlpha = 0.5; A.count(c, q.x + sh, b.y, S, t, { fly: 1, face: b.dir }); c.globalAlpha = 1; }
  if (st === 'gizlen') { const k = Math.min(1, b.t / 0.6); c.globalAlpha = 1 - k; A.count(c, b.x, b.y, S * (1 - k * 0.6), t, { face: b.dir }); c.globalAlpha = 1; for (let i = 0; i < 6; i++) star(c, b.x + Math.cos(i + t * 5) * 60 * k, b.y - 70 + Math.sin(i * 2 + t * 5) * 50 * k, 9 * (1 - k * 0.5), '#c49bff', 4, null, 0.4); return; }
  if (up) tel(b.x);
  c.save(); if (st === 'sersem') { c.translate(b.x, b.y); c.rotate(Math.sin(t * 7) * 0.07); c.translate(-b.x, -b.y); }
  A.count(c, b.x + sh, b.y, S, t, { fly: up, face: b.dir, talk: st === 'laf', dz: st === 'sersem' || st === 'acit', sad: st === 'yenildi' }); c.restore();
  if (st === 'nisan' && fakes.length) star(c, b.x, b.y - 142, 13 + Math.sin(t * 14) * 2, GOLD, 5, INK);
  if (st === 'sersem') for (let i = 0; i < 4; i++) { const a = t * 4 + i * TAU / 4; star(c, b.x + Math.cos(a) * 46, b.y - 140 + Math.sin(a) * 10, 9, GOLD, 5, INK); }
};
const boss = A.boss; A.boss = (c, b, t, fakes) => b.kind === 'kont' ? A.kont(c, b, t, fakes) : boss(c, b, t);

/* ---------- eşyalar: çiçek, ayna, bulut, bere, toka ---------- */
const glow = (c, x, y, r, col, a) => { c.globalAlpha = a; oval(c, x, y, r, r, col, null); c.globalAlpha = a * 1.4; oval(c, x, y, r * 0.62, r * 0.62, col, null); c.globalAlpha = 1; };
A.flower = (c, x, y, s, t) => { y += Math.sin(t * 3) * 5; glow(c, x, y, (52 + Math.sin(t * 4) * 5) * s, '#fff0a0', 0.24); A.plumeria(c, x, y, 2.5 * s, Math.sin(t * 1.4) * 0.3); };
A.mirror = (c, m, t) => {
  const j = m.t < 0.5 && !m.ok ? Math.sin(m.t * 40) * 4 : 0, K = '#5a2f55', y = m.y; c.save(); c.translate(m.x + j, y);
  shape(c, c => { c.moveTo(-26, 2); c.lineTo(-16, -12); c.lineTo(16, -12); c.lineTo(26, 2); }, '#c98b2f', K, 3); oval(c, 0, -62, 37, 52, '#ffcf4a', K, 3.4); oval(c, 0, -62, 28, 43, '#bfe6f7', K, 2.6);
  c.save(); c.beginPath(); c.ellipse(0, -62, 27, 42, 0, 0, TAU); c.clip(); if (m.t < 1.4 && !m.ok) A.count(c, -3, 0, 0.62, t, { talk: 1 }); c.globalAlpha = 0.55; c.fillStyle = '#fff'; for (const [a, w] of [[-8, 9], [8, 4]]) { const o = a + ((t * 14 + m.x) % 110) - 50; c.beginPath(); c.moveTo(o, -110); c.lineTo(o + w, -110); c.lineTo(o + w - 26, -10); c.lineTo(o - 26, -10); c.fill(); } c.restore(); c.globalAlpha = 1;
  for (const d of [-1, 1]) oval(c, d * 36, -62, 5, 5, '#ff8fb0', K, 2); if (m.ok) { glow(c, 0, -116, 30, '#fff0a0', 0.25); A.plumeria(c, 0, -115, 1.5, Math.sin(t * 2) * 0.12); } else oval(c, 0, -115, 7, 7, '#ff8fb0', K, 2.4); c.restore();
};
A.storm = (c, q, t) => { const x = q.x + Math.sin(t * 1.4 + q.x) * 5, y = q.y; for (const [col, g] of [[INK, 3.4], ['#6b6a94', 0]]) for (const [a, b, r] of [[-30, 6, 22], [-8, -10, 28], [22, -4, 25], [40, 10, 17], [4, 12, 24]]) oval(c, x + a, y + b, r + g, r * 0.94 + g, col, null); for (const [a, b, r] of [[-12, -16, 15], [20, -12, 12]]) oval(c, x + a, y + b, r, r * 0.7, '#8b8ab5', null); for (const d of [-7, 11]) { oval(c, x + d, y + 2, 3, 4.4, INK, null); curve(c, c => { c.moveTo(x + d - 5, y - 7 + (d > 0 ? 3 : -1)); c.lineTo(x + d + 5, y - 7 + (d > 0 ? -1 : 3)); }, INK, 2.6); } curve(c, c => { c.arc(x + 2, y + 16, 5, Math.PI * 1.15, Math.PI * 1.85); }, INK, 2.6); shape(c, c => { const k = y + 34; c.moveTo(x - 4, k); c.lineTo(x - 13, k + 19); c.lineTo(x - 4, k + 17); c.lineTo(x - 9, k + 33); c.lineTo(x + 9, k + 11); c.lineTo(x, k + 12); c.lineTo(x + 6, k); }, '#ffd23f', INK, 2.4); };
A.gagaRide = (c, x, y, t) => A.crow(c, { x: x - 6, y: y + 56, st: 'uc', dir: 1, happy: 1, s: 1.08, t: 0 }, t, false);

/* ödül şapkaları: 5-7 örgü bere, 8 çiçek toka */
A.hatPlus = (c, n, t) => { if (n >= 5 && n <= 7) { c.save(); c.translate(0, 0.5); c.scale(0.97, 0.97); A.beanie(c, ...A.BERE[n - 5]); c.restore(); } if (n === 8) A.plumeria(c, -13, -14, 1.05, -0.3 + Math.sin(t * 2) * 0.05); };

/* ---------- sahnedekiler ---------- */
const actor = A.actor; A.actor = (c, kind, x, y, o, t, talk) => {
  if (kind === 'abla') return A.sister(c, { x, y, s: o.s || 1.5, face: o.face, pose: o.pose, mood: o.mood, talk: talk && o.pose !== 'uyku', cay: o.cay, t });
  if (kind === 'kont') { A.count(c, x, y, 1.25, t, { face: o.face || -1, talk, sad: o.sad }); if (o.cay) cup(c, x - 58, y - 66, t); return; }
  if (kind === 'kacir') { const f = Math.sin(t * 2) * 6; A.sister(c, { x: x - 2, y: y - 12 + f, s: 1.1, pose: 'asili', mood: 'dur', talk, t }); A.count(c, x, y - 131 + f, 0.89, t, { fly: 1 }); return; }
  if (kind === 'cicek') return A.flower(c, x, y - 110, 1.3, t); if (kind === 'ayna') { c.save(); c.translate(x, y); c.scale(1.4, 1.4); A.mirror(c, { x: 0, y: 0, ok: o.ok, t: 9 }, t); c.restore(); return; }
  if (kind === 'bere') { glow(c, x, y - 118, 62, '#fff0a0', 0.25); c.save(); c.translate(x, y - 100 + Math.sin(t * 3) * 5); c.scale(1.7, 1.7); A.beanie(c, ...A.BERE[A.odul || 0]); c.restore(); return; }
  if (kind === 'asya' && o.bere) { const L = A.look; A.look = { ...L, hat: A.odulHat || 5 }; actor(c, kind, x, y, o, t, talk); A.look = L; return; }
  actor(c, kind, x, y, o, t, talk);
};

/* ---------- yerler ---------- */
Object.assign(THEME, {
  pazar: { sky: ['#1d1850', '#6a3a7e', '#e08a7a'], far: '#4a2f66', mid: '#3b2558', near: '#2f1d4a', soil: '#7a4a5e', soil2: '#693d50', grass: '#e0a070', edge: '#ffd9a0', ink: '#23112e', slab: ['#a8674a', '#e0a070'], blok: ['#8a5470', '#b07792'], cave: ['#33203f', '#432a50'], fx: 'firefly' },
  orman: { sky: ['#0d2a3a', '#175053', '#3f8a6e'], far: '#123c44', mid: '#0f3339', near: '#0b272d', soil: '#3a4a48', soil2: '#2f3e3d', grass: '#4fa37a', edge: '#9ae6b4', ink: '#071a1f', slab: ['#6b5a4a', '#6cc08a'], blok: ['#3f5f58', '#5b8478'], cave: ['#10262b', '#173439'], fx: 'firefly' },
  firtina: { sky: ['#3a4468', '#6b7898', '#aab4c4'], far: '#56617f', mid: '#4b5572', near: '#3f4862', soil: '#7d7f92', soil2: '#6b6d82', grass: '#8fb58c', edge: '#cfe8bf', ink: '#222840', day: true, slab: ['#8a7a78', '#b9a9a2'], blok: ['#6d7390', '#8d94b0'], cave: ['#3d4460', '#4a5270'], fx: 'rain' },
  sato: { sky: ['#4a2a5e', '#6d3f78', '#8d5a8c'], far: '#5a3468', mid: '#5a3468', near: '#4a2a5e', soil: '#6b4a7a', soil2: '#5a3d69', grass: '#d8476a', edge: '#ffcf4a', ink: '#2a1236', slab: ['#9a6b3f', '#ffcf4a'], blok: ['#7d5a94', '#a07db6'], cave: ['#2f1a3f', '#3f2452'], fx: 'firefly' },
  tepe: { sky: ['#1a1238', '#5a2a5e', '#d0607a'], far: '#3a1e4a', mid: '#31193f', near: '#281434', soil: '#5a4668', soil2: '#4b3a58', grass: '#a07db6', edge: '#e8c9f5', ink: '#170a22', slab: ['#8a5a70', '#c08aa0'], blok: ['#664f7a', '#866c9c'], cave: ['#22132e', '#2f1b3e'], fx: 'firefly' },
});
const skyC = {}, back = A.backdrop, oldProp = A.prop, plat = A.platform;
const rep = (c, par, sp, cx, W, f) => A.katta(c, par, () => { const o = cx * par, i0 = Math.floor(o / sp) - 1; for (let i = i0; i < i0 + W / sp + 3; i++) f(i, i * sp - o + hash(i + 3) * sp * 0.35); });
const moon = (c, x, y, r) => { glow(c, x, y, r * 1.7, '#fff6cf', 0.13); oval(c, x, y, r, r, '#fff0b5', null); c.globalAlpha = 0.4; for (const [a, b, q] of [[-0.35, -0.2, 0.2], [0.3, 0.25, 0.26]]) oval(c, x + a * r, y + b * r, q * r, q * r, '#e6cf8a', null); c.globalAlpha = 1; };
const stars = (c, W, H, t) => { c.fillStyle = '#fff'; for (let i = 0; i < 30; i++) { c.globalAlpha = 0.3 + 0.5 * Math.abs(Math.sin(t + i)); c.fillRect(hash(i) * W, hash(i + 50) * H * 0.5, 2.4, 2.4); } c.globalAlpha = 1; };
A.backdrop = (c, th, W, H, cx, cy, t) => {
  if (!['pazar', 'orman', 'firtina', 'sato', 'tepe'].includes(th)) return back(c, th, W, H, cx, cy, t);
  const T = THEME[th], g = skyC[th + H] || (skyC[th + H] = (() => { const q = c.createLinearGradient(0, 0, 0, H); T.sky.forEach((s, i) => q.addColorStop(i / 2, s)); return q; })()), L = Math.max(-60, Math.min(60, cy * 0.04));
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  const hills = (col, par, base, amp, wl) => A.katta(c, par, () => { const o = cx * par; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 24; x += 24) c.lineTo(x, base - L * par * 4 - (Math.sin((x + o) / wl) + Math.sin((x + o) / wl * 0.43 + 2) * 0.8) * amp); c.lineTo(W + 24, H); c.fillStyle = col; c.fill(); });
  if (th === 'pazar') {
    stars(c, W, H, t); moon(c, W * 0.3, 92, 40); hills(T.far, 0.08, H * 0.62, 24, 170);
    for (const [par, sp, y, cols] of [[0.12, 190, 0.72, ['#6b3a6a', '#58406f']], [0.24, 230, 0.86, ['#7f3550', '#5b4a86', '#8a5a3f']]]) rep(c, par, sp, cx, W, (i, x) => { const w = sp * 0.74, b = H * y - L * par * 4, h = 60 + hash(i) * 24, col = cols[((i % cols.length) + cols.length) % cols.length]; c.fillStyle = T.near; c.fillRect(x + 6, b - h, w - 12, H); c.fillStyle = '#ffc46a'; c.globalAlpha = 0.5; c.fillRect(x + 16, b - h + 26, w - 32, 34); c.globalAlpha = 1; c.beginPath(); c.moveTo(x - 6, b - h + 20); c.lineTo(x + w * 0.16, b - h - 22); c.lineTo(x + w * 0.84, b - h - 22); c.lineTo(x + w + 6, b - h + 20); c.closePath(); c.fillStyle = col; c.fill(); c.save(); c.clip(); c.fillStyle = '#ffffff30'; for (let k = 0; k < 4; k++) c.fillRect(x + k * w / 4, b - h - 24, w / 8, 50); c.restore(); });
    for (let k = 0; k < 2; k++) rep(c, 0.3 + k * 0.1, 78, cx, W, (i, x) => { const y = 44 + k * 44 + Math.sin(i * 0.9) * 14 + Math.sin(t * 1.5 + i) * 3; glow(c, x, y, 24, '#ffb45c', 0.14); oval(c, x, y, 8.5, 10, ['#ffd23f', '#ff8a5c', '#7fd3ff', '#ff9cc0'][((i % 4) + 4) % 4], null); });
  }
  if (th === 'orman') {
    glow(c, W * 0.7, 70, 150, '#c9ffe0', 0.07);
    for (const [par, sp, col, w] of [[0.08, 96, '#1a5050', 20], [0.17, 130, T.far, 30], [0.28, 190, T.near, 42]]) rep(c, par, sp, cx, W, (i, x) => { const k = (hash(i + 4) - 0.5) * 50; c.fillStyle = col; c.beginPath(); c.moveTo(x - w * 0.9, H); c.quadraticCurveTo(x - w * 0.3 + k, H * 0.6, x - w * 0.4, -6); c.lineTo(x + w * 0.4, -6); c.quadraticCurveTo(x + w * 0.4 + k, H * 0.6, x + w, H); c.fill(); for (const d of [-1, 1]) { const y = H * (0.18 + hash(i * 3 + d) * 0.3); c.beginPath(); c.moveTo(x, y + 22); c.quadraticCurveTo(x + d * w, y + 10, x + d * w * 2.2, y - 22); c.quadraticCurveTo(x + d * w, y - 4, x, y); c.fill(); }
      if (par > 0.1 && hash(i + 9) > 0.45 && Math.sin(t * 0.7 + i * 2) > -0.6) for (const d of [-6, 6]) oval(c, x + k * 0.5 + d, H * (0.36 + hash(i + 2) * 0.2), 3, Math.sin(t * 0.9 + i) > 0.96 ? 0.6 : 4, '#d9ff9a', null); });
    c.fillStyle = '#9ae6b418'; for (let i = 0; i < 4; i++) { const x = ((i * 260 - cx * 0.1 + t * 8) % (W + 300) + W + 300) % (W + 300) - 150; c.beginPath(); c.ellipse(x, H * (0.62 + i * 0.08), 190, 22, 0, 0, TAU); c.fill(); }
  }
  if (th === 'firtina') {
    const lit = Math.max(0, Math.sin(t * 0.9) - 0.9) * 4; c.fillStyle = `rgba(255,250,220,${lit * 0.5})`; c.fillRect(0, 0, W, H);          // yumuşak parlama, yanıp sönme yok
    for (let k = 0; k < 9; k++) { const x = ((hash(k) * W * 1.7 - t * (26 + k * 4) - cx * 0.08) % (W + 260) + W + 260) % (W + 260) - 130, y = 34 + hash(k + 5) * 110; for (const [a, b, r] of [[-50, 6, 34], [-10, -8, 44], [36, 2, 38], [72, 10, 26]]) oval(c, x + a, y + b, r, r * 0.8, k % 2 ? '#4d5878' : '#5f6b8a', null); }
    for (const [col, par, base, sp, h] of [[T.far, 0.07, 0.74, 200, 210], [T.mid, 0.15, 0.86, 170, 150]]) rep(c, par, sp, cx, W, (i, x) => { const k = h * (0.7 + hash(i) * 0.5), b = H * base - L * par * 4; c.beginPath(); c.moveTo(x - sp * 0.8, H); c.lineTo(x - sp * 0.2, b - k * 0.7); c.lineTo(x, b - k); c.lineTo(x + sp * 0.24, b - k * 0.62); c.lineTo(x + sp * 0.8, H); c.fillStyle = col; c.fill(); }); hills(T.near, 0.26, H * 0.93, 18, 120);
    if (A.kat == null) { c.strokeStyle = '#dfeaff66'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 54; i++) { const x = ((hash(i) * W * 1.3 - t * 210 - cx * 0.5) % (W + 40) + W + 40) % (W + 40), y = (hash(i + 7) * H + t * 520) % (H + 40) - 20; c.moveTo(x, y); c.lineTo(x - 6, y + 16); } c.stroke(); }          // katmanlı çizimde yağmuru game.js çizer
  }
  if (th === 'sato') {
    rep(c, 0.14, 250, cx, W, (i, x) => { const y = 66 - L * 0.4; c.beginPath(); c.moveTo(x, y + 200); c.lineTo(x, y + 60); c.quadraticCurveTo(x, y, x + 50, y - 14); c.quadraticCurveTo(x + 100, y, x + 100, y + 60); c.lineTo(x + 100, y + 200); c.closePath(); c.fillStyle = '#251a52'; c.fill(); c.save(); c.clip(); if (((i % 3) + 3) % 3 === 1) moon(c, x + 58, y + 66, 26); c.fillStyle = '#fff'; for (let k = 0; k < 5; k++) c.fillRect(x + hash(i + k) * 96, y + hash(i * 2 + k) * 180, 2.4, 2.4); c.restore(); c.lineWidth = 7; c.strokeStyle = '#c98b2f'; c.stroke(); c.lineWidth = 3; c.beginPath(); c.moveTo(x + 50, y - 12); c.lineTo(x + 50, y + 200); c.moveTo(x, y + 96); c.lineTo(x + 100, y + 96); c.stroke(); for (const d of [0, 1]) { c.beginPath(); const e = x + d * 100; c.moveTo(e - (d ? -16 : 16), y - 24); c.lineTo(e + (d ? -34 : 34), y - 24); c.quadraticCurveTo(e + (d ? -22 : 22), y + 90, e - (d ? -12 : 12), y + 214); c.closePath(); c.fillStyle = '#a3265c'; c.fill(); } });
    rep(c, 0.26, 330, cx, W, (i, x) => { c.fillStyle = '#7d4f8c'; c.fillRect(x, 0, 40, H); c.fillStyle = '#9468a4'; c.fillRect(x + 7, 0, 8, H); c.fillStyle = '#c98b2f'; c.fillRect(x - 7, 26 - L * 0.5, 54, 13); c.fillRect(x - 7, H * 0.86, 54, 14); }); A.katta(c, 0.26, () => { c.fillStyle = '#3f2350'; c.fillRect(0, 0, W, 18); c.fillStyle = '#c98b2f'; c.fillRect(0, 18, W, 5); });
  }
  if (th === 'tepe') {
    stars(c, W, H, t); moon(c, W * 0.6, 160, 100);
    rep(c, 0.1, 330, cx, W, (i, x) => { for (const [a, w, h] of [[-66, 40, 190], [0, 58, 290], [62, 36, 220]]) { const y = H - h - L * 0.5; c.fillStyle = T.far; c.fillRect(x + a - w / 2, y, w, h + 40); c.beginPath(); c.moveTo(x + a - w * 0.72, y + 3); c.lineTo(x + a, y - w * 1.5); c.lineTo(x + a + w * 0.72, y + 3); c.fill(); c.fillStyle = '#ffd27a'; c.globalAlpha = 0.6; oval(c, x + a, y + 38, 6, 10, '#ffd27a', null); c.globalAlpha = 1; } });
    for (let k = 0; k < 5; k++) { const x = ((hash(k) * W * 1.5 + t * (20 + k * 5) - cx * 0.1) % (W + 80) + W + 80) % (W + 80) - 40, y = 60 + hash(k + 3) * 130, f = Math.sin(t * 6 + k) * 6; curve(c, c => { c.moveTo(x - 11, y - f); c.quadraticCurveTo(x - 4, y - 5, x, y); c.quadraticCurveTo(x + 4, y - 5, x + 11, y - f); }, '#2a1438', 3.4); } hills(T.near, 0.26, H * 0.95, 14, 110);
  }
};
const box = (c, x, y, w, h, r, f, s = INK, lw = 3) => { rr(c, x, y, w, h, r); c.fillStyle = f; c.fill(); if (s) { c.lineWidth = lw; c.strokeStyle = s; c.stroke(); } };
A.prop = (c, th, i, x, y, t) => {
  if (!['pazar', 'orman', 'firtina', 'sato', 'tepe'].includes(th)) return oldProp(c, th, i, x, y, t);
  const h = hash(i * 3.3), s = 0.8 + hash(i + 77) * 0.45, K = THEME[th].ink, v = h < 0.4 ? 0 : h < 0.72 ? 1 : 2, sw = Math.sin(t * 1.5 + i) * 0.06; c.save(); c.translate(x, y + 4); c.scale(s, s);
  const bush = col => { for (const [a, q] of [[-20, 17], [18, 19], [0, 25]]) oval(c, a, -q * 0.6, q, q, col, K, 2.6); };
  if (th === 'pazar') {
    if (v === 0) { line(c, [0, 0, 0, -112], 7, '#8a5a44', K); c.save(); c.translate(0, -112); c.rotate(sw); shape(c, c => { c.moveTo(-46, 10); c.quadraticCurveTo(0, -44, 46, 10); for (let k = 3; k >= 0; k--) c.quadraticCurveTo(-46 + 23 * (k + 0.5), 18, -46 + 23 * k, 10); }, ['#ff8a5c', '#5aa9e6', '#ffd23f'][((i % 3) + 3) % 3], K, 3); c.restore(); }
    if (v === 1) { box(c, -28, -28, 56, 28, 5, '#a8674a', K, 2.8); for (const [a, b, q] of [[-15, -32, '#ff8a2a'], [2, -35, '#ffd23f'], [17, -32, '#8fd16e'], [-6, -44, '#ff8a2a'], [9, -45, '#ff9cc0']]) oval(c, a, b, 9.5, 9.5, q, K, 2.4); }
    if (v === 2) { for (const [a, q] of [[-13, '#c2553f'], [13, '#5b6fb0']]) { oval(c, a, -20, 14, 20, q, K, 2.8); oval(c, a, -40, 8, 4, '#ffe3b0', K, 2.4); } }
  }
  if (th === 'orman') {
    if (v === 0) { shape(c, c => { c.moveTo(-26, 0); c.quadraticCurveTo(-12, -40, -14, -84); c.lineTo(14, -84); c.quadraticCurveTo(12, -40, 28, 0); }, '#4a5a50', K, 3); oval(c, 0, -84, 15, 5, '#7d9484', K, 2.4); const bl = Math.sin(t + i) > 0.95 ? 0.8 : 5; for (const d of [-6, 6]) { oval(c, d, -52, 4.4, bl, '#e8ffb0', K, 1.8); if (bl > 1) oval(c, d + 1, -51, 1.8, 2.4, K, null); } curve(c, c => c.arc(0, -40, 5, 0.3, Math.PI - 0.3), K, 2.2); }
    if (v === 1) for (const [a, k] of [[-14, 0.8], [10, 1.2]]) { glow(c, a, -24 * k, 28 * k, '#8effc0', 0.16); line(c, [a, 0, a, -18 * k], 6 * k, '#e8fff0', K); c.beginPath(); c.ellipse(a, -19 * k, 16 * k, 14 * k, 0, Math.PI, 0); c.closePath(); c.fillStyle = '#5fd6a0'; c.fill(); c.lineWidth = 2.6; c.strokeStyle = K; c.stroke(); } if (v === 2) bush('#3f8a68');
  }
  if (th === 'firtina') { if (v === 0) { line(c, [0, 0, 8, -50, 34, -88], 9, '#6b5a54', K); for (const [a, b] of [[34, -88], [52, -74], [18, -78]]) oval(c, a + sw * 60, b, 20, 14, '#7fa883', K, 2.6); } if (v === 1) { oval(c, -10, -12, 22, 17, '#8d90a6', K, 2.8); oval(c, 16, -7, 14, 10, '#a6a9bd', K, 2.6); } if (v === 2) for (let k = -2; k <= 2; k++) line(c, [k * 6, 0, k * 8 - 10, -18, k * 9 - 28 + sw * 120, -26], 4, '#8fb58c', K, 3); }
  if (th === 'sato') {
    if (v === 0) { line(c, [0, 0, 0, -74], 6, '#c98b2f', K); line(c, [-22, -88, -18, -72, 0, -70], 5, '#c98b2f', K); line(c, [22, -88, 18, -72, 0, -70], 5, '#c98b2f', K); for (const a of [-22, 0, 22]) { const b = a ? -88 : -78; line(c, [a, b, a, b - 14], 7, '#fff6e6', K, 3); glow(c, a, b - 25, 20, '#ffcf6e', 0.2); oval(c, a, b - 25 + Math.sin(t * 9 + a) * 0.8, 4, 7.5, '#ffb52e', K, 1.8); } }
    if (v === 1) { shape(c, c => { c.moveTo(-15, -30); c.lineTo(15, -30); c.lineTo(10, 0); c.lineTo(-10, 0); }, '#5b6fb0', K, 2.8); for (const [a, b, q] of [[-13, -44, '#ff8fb0'], [12, -46, '#ff8fb0'], [0, -58, '#ffd6e6']]) { line(c, [a * 0.4, -30, a, b], 3, '#5fbf5a', K, 2.4); oval(c, a, b, 10, 10, q, K, 2.4); oval(c, a, b, 3.4, 3.4, '#ffd23f', null); } }
    if (v === 2) { box(c, -20, -50, 40, 50, 4, '#8a5a7a', K, 2.8); shape(c, c => { c.moveTo(-14, -52); c.lineTo(-10, -84); c.quadraticCurveTo(0, -100, 10, -84); c.lineTo(14, -52); }, '#4b3a70', K, 2.8); shape(c, c => { c.moveTo(6, -88); c.lineTo(26, -80); c.lineTo(6, -76); }, '#ffb340', K, 2.2); oval(c, 3, -86, 2.6, 2.6, '#ffe37a', null); }
  }
  if (th === 'tepe') { if (v === 0) { line(c, [0, 0, 0, -110], 7, '#c98b2f', K); shape(c, c => { c.moveTo(4, -108); c.quadraticCurveTo(28, -112 + sw * 80, 50, -100); c.lineTo(38, -84); c.lineTo(50, -68); c.quadraticCurveTo(26, -74 + sw * 80, 4, -66); }, '#a3265c', K, 2.8); star(c, 22, -88, 9, '#ffd23f', 5, null); } if (v === 1) { for (const a of [-24, 0, 24]) box(c, a - 10, -34 - (a ? 0 : 8), 20, 36 + (a ? 0 : 8), 3, '#7d6690', K, 2.8); } if (v === 2) bush('#6b4a80'); }
  c.restore();
};
A.platform = (c, p, th, t) => {
  if (p.kind === 'tezgah') {                                // çizgili tente: üstünde koşulur
    const K = THEME[th].ink, w = p.x2 - p.x1, n = Math.round(w / 26), col = ['#e8604f', '#4aa0d8', '#f0a93a'][Math.round(p.x1 / 97) % 3], g = Engine.ground(Oyun.w.L, (p.x1 + p.x2) / 2), b = Math.min(g === g ? g : p.y + 90, p.y + 340);
    for (const x of [p.x1 + 16, p.x2 - 16]) line(c, [x, p.y + 20, x, b], 6, '#8a5a44', K, 4); c.fillStyle = '#ffc46a22'; c.fillRect(p.x1 + 16, p.y + 26, w - 32, Math.min(60, b - p.y - 26));
    for (let i = 0; i < n; i++) { const x = p.x1 + w * i / n, q = w / n; c.beginPath(); c.moveTo(x, p.y); c.lineTo(x + q, p.y); c.lineTo(x + q, p.y + 24); c.arc(x + q / 2, p.y + 24, q / 2, 0, Math.PI); c.closePath(); c.fillStyle = i % 2 ? '#fff6e6' : col; c.fill(); c.lineWidth = 2.6; c.strokeStyle = K; c.stroke(); } line(c, [p.x1, p.y + 2, p.x2, p.y + 2], 6, '#ffe3b0', K, 5); return;
  }
  plat(c, p, th, t);
};
})();
