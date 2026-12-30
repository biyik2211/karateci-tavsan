// Bölüm 16-25: oda oda gezilen haritalar. Bir harf bir odadır, üst satır üst kattır. Yeni harita: tanım yaz, testi çalıştır.
// yol: 'ab' a ile b arası açık, 'ab*P1' P1 çözülünce ya da K1 bulununca açılır. Alttan çıkılan yerde basamak, üstte delik olur.
// Kural: yerde yürüyen bulmacanın (top, kutu, canavar, ikiz) odasının tabanında delik olmaz, yani o odaya yandan girilir ya da yukarıdan inilir.
(function (root) {
'use strict';
const S = 8, EN = 960, BOY = 440, DUV = 40, KAPI = 150;      // oda eni, kat yüksekliği, duvar kalınlığı, kapı boyu
const TANIM = [
  { no: 16, name: 'Boya Bahçesi', theme: 'kiraz', ic: 'bahce', harita: ['bcd.', 'aefg'], bas: 'a', son: 'g', yol: ['ab', 'ae', 'bc', 'cd*P1', 'df*K1', 'ef*K1', 'fg*P2'],
    bul: { P1: ['c', 'top', { renk: [0, 1] }], P2: ['f', 'top', { renk: [1, 2, 0] }] }, esya: { K1: 'd' },
    dus: { a: ['domates'], b: ['bezelye', 'domates'], d: ['balkabagi', 'biber'], e: ['misir', 'bezelye', 'domates'], g: ['domates', 'domates'] }, altin: 'bde' },
  { no: 17, name: 'Oyuncak Fabrikası', theme: 'tatli', ic: 'fabrika', harita: ['def', 'abc', '..g'], bas: 'a', son: 'g', yol: ['ab', 'bc*P1', 'cf', 'fe', 'ed*P2', 'da*K1', 'cg*K1'],
    bul: { P1: ['b', 'kutu', { n: 1 }], P2: ['e', 'kutu', { n: 2 }] }, esya: { K1: 'd' },
    dus: { a: ['domates', 'biber'], c: ['misir', 'balkabagi', 'domates'], f: ['ninja', 'bezelye'], d: ['patates', 'domates'], g: ['bezelye'] }, altin: 'cfd' },
  { no: 18, name: 'Müzik Vadisi', theme: 'ruzgar', ic: 'muzik', harita: ['.cd', 'abe', '.fg'], bas: 'a', son: 'g', yol: ['ab', 'bc*P1', 'cd', 'de*P2', 'be*K1', 'bf*K1', 'fg*P3'],
    bul: { P1: ['b', 'melodi', { can: 3, sira: [0, 1, 2] }], P2: ['d', 'melodi', { can: 3, sira: [2, 0, 1, 0] }], P3: ['f', 'melodi', { can: 4, sira: [0, 2, 1, 3] }] }, esya: { K1: 'e' },
    dus: { a: ['bezelye'], c: ['sogan', 'misir', 'domates'], e: ['patates', 'sarimsak', 'domates'], g: ['ninja', 'biber'] }, altin: 'ace' },
  { no: 19, name: 'İkiz Köprüler', theme: 'gok', ic: 'kopru', harita: ['efgh', 'bcd.', 'a...'], bas: 'a', son: 'h', yol: ['ab', 'bc', 'cd*P1', 'cf*P1', 'fe', 'eb*K1', 'fg*K1', 'gh*P2'],
    bul: { P1: ['c', 'ikiz', { h: 150 }], P2: ['g', 'ikiz', { h: 225 }] }, esya: { K1: 'e' },
    dus: { a: ['domates', 'bezelye'], b: ['misir', 'biber'], d: ['patates', 'balkabagi'], f: ['ninja', 'sogan', 'domates'], e: ['bezelye', 'misir'], h: ['domates'] }, altin: 'bde' },
  { no: 20, name: 'Boya Canavarı', theme: 'orman', ic: 'atolye', harita: ['bcd.', 'a.ef'], bas: 'a', son: 'f', yol: ['ab', 'bc', 'cd*P1', 'de', 'ef*P2'],
    bul: { P1: ['c', 'top', { renk: [2, 0, 1] }], P2: ['e', 'canavar', { can: 3 }] }, esya: {},
    dus: { a: ['domates', 'misir'], b: ['balkabagi', 'bezelye'], d: ['ninja', 'patates'] }, altin: 'abd' },
  { no: 21, name: 'Sualtı Bahçesi', theme: 'gol', ic: 'su', su: 1, harita: ['ab', 'cd', 'ef', 'gh'], bas: 'a', son: 'g', yol: ['ab', 'bd*P1', 'dc', 'ce*K1', 'ef*P2', 'fh', 'hg*P3'],
    bul: { P1: ['b', 'topla', { n: 3 }], P2: ['e', 'topla', { n: 5 }], P3: ['h', 'melodi', { can: 3, sira: [1, 0, 2, 1] }] }, esya: { K1: 'c' },
    dus: { a: ['bezelye'], d: ['misir', 'domates', 'sogan'], c: ['balkabagi', 'domates'], f: ['patates', 'ninja', 'domates'] }, altin: 'dcf' },
  { no: 22, name: 'Işık Tapınağı', theme: 'magara', ic: 'tapinak', harita: ['bcd.', 'aefg'], bas: 'a', son: 'g', yol: ['ab', 'bc*P1', 'cd', 'df*P2', 'fe', 'ea*P3', 'fg*P3'],
    bul: { P1: ['b', 'ayna', { n: 1 }], P2: ['d', 'ayna', { n: 2 }], P3: ['e', 'ayna', { n: 3 }] }, esya: {},
    dus: { a: ['domates', 'sarimsak'], c: ['ninja', 'misir', 'bezelye'], f: ['patates', 'sogan', 'balkabagi'], g: ['domates'] }, altin: 'acf' },
  { no: 23, name: 'Dev Mutfak', theme: 'pazar', ic: 'mutfak', harita: ['cde', 'abf', '.hg'], bas: 'a', son: 'h', yol: ['ab', 'bf*P1', 'ac*K1', 'cd', 'de*P2', 'ef*P3', 'fg*P3', 'gh'],
    bul: { P1: ['b', 'tarif', { sira: [0, 1, 2] }], P2: ['d', 'tarif', { sira: [2, 0, 3, 1] }], P3: ['e', 'topla', { n: 4 }] }, esya: { K1: 'f' },
    dus: { a: ['domates', 'bezelye'], f: ['misir', 'patates', 'sogan'], c: ['balkabagi', 'biber', 'sarimsak'], g: ['ninja', 'misir', 'bezelye'], h: ['domates'] }, altin: 'fcg' },
  { no: 24, name: 'Yılbaşı Gecesi', theme: 'kar', ic: 'yilbasi', harita: ['.s.', 'cde', 'bax'], bas: 'a', son: 's', yol: ['ab', 'ax', 'bc', 'cd*P1', 'da*P1', 'xe*P2', 'ds*P3'],
    bul: { P1: ['c', 'melodi', { can: 3, sira: [0, 1, 2, 1] }], P2: ['x', 'kutu', { n: 2 }], P3: ['a', 'agac', { renk: [0, 1, 2] }] }, esya: { S0: 'b', S1: 'd', S2: 'e' },
    dus: { b: ['misir', 'balkabagi', 'domates'], d: ['ninja', 'bezelye'], e: ['patates', 'sogan', 'domates'], s: ['bezelye'] }, altin: 'bde' },
  { no: 25, name: 'Gökkuşağı Makinesi', theme: 'tepe', ic: 'makine', harita: ['efgh', 'dcba', 'ijkl'], bas: 'a', son: 'i', yol: ['ab', 'bc*P1', 'cd*P2', 'de', 'ef*P3', 'fg*P4', 'gh', 'ha*K1', 'al*K1', 'lk', 'kj*P5', 'ji*P6'],
    bul: { P1: ['b', 'top', { renk: [0, 2, 1] }], P2: ['c', 'tarif', { sira: [1, 3, 0, 2] }], P3: ['e', 'melodi', { can: 4, sira: [3, 1, 0, 2] }], P4: ['f', 'ayna', { n: 2 }], P5: ['k', 'canavar', { can: 4 }], P6: ['j', 'ikiz', { h: 225 }] }, esya: { K1: 'h' },
    dus: { a: ['domates', 'bezelye'], d: ['misir', 'balkabagi', 'domates'], g: ['ninja', 'patates', 'sogan'], h: ['sarimsak', 'biber'], l: ['ninja', 'misir', 'balkabagi', 'bezelye'] }, altin: 'dgl' },
];
function kur(t) {
  const sat = t.harita.length, sut = t.harita[0].length, w = sut * EN, L = { g: Array(w / S).fill(0), plats: [], blocks: [], caves: [], gongs: [], carrots: [], golds: [], foes: [], springs: [], lamps: [], says: [], pits: [], winds: [], ices: [], crystals: [], rides: [], mirrors: [], star: null, boards: null, boss: null, no: t.no, name: t.name, theme: t.theme, belt: 7, skills: true, w };
  const odalar = {}, yollar = [], duvar = (x1, x2, y1, y2, type = 'duvar', o = {}) => { const b = { x1, x2, y1, y2, type, ...o }; L.blocks.push(b); return b; }, kat = (x1, x2, y, o = {}) => { const q = { x1, x2, y, kind: 'kat', ...o }; L.plats.push(q); return q; };
  t.harita.forEach((r, cy) => [...r].forEach((id, cx) => { if (id !== '.') odalar[id] = { id, cx, cy, x: cx * EN, y: -(sat - 1 - cy) * BOY }; }));      // y: odanın tabanı
  for (const q of t.yol) { const [[a, b], kilit] = q.split('*'), A = odalar[a], B = odalar[b], dik = A.cx === B.cx, alt = A.cy > B.cy ? A : B, ust = alt === A ? B : A; yollar.push(dik ? { a, b, kilit, dik, alt: alt.id, ust: ust.id, x: alt.x + (alt.cy % 2 ? 160 : 800), y: ust.y } : { a, b, kilit, x: Math.max(A.x, B.x), y: A.y }); }
  // duvarlar: kapı olan yerde yukarıda kısa, olmayanda boydan boya
  t.harita.forEach((r, cy) => { const y = -(sat - 1 - cy) * BOY; for (let cx = 0; cx <= sut; cx++) { const a = r[cx - 1], b = r[cx], q = yollar.find(q => !q.dik && q.y === y && q.x === cx * EN); if ((a || '.') === '.' && (b || '.') === '.') continue; if (cx % sut || q) duvar(cx * EN - DUV / 2, cx * EN + DUV / 2, y - BOY, q ? y - KAPI : y); if (q && q.kilit) q.blok = duvar(cx * EN - 16, cx * EN + 16, y - KAPI, y, 'kilit', { kilit: q.kilit }); } });
  // katlar: her odanın tabanı, en üstün tavanı
  for (const o of Object.values(odalar)) {
    const ust = Object.values(odalar).some(u => u.cx === o.cx && u.cy === o.cy - 1), d = yollar.find(q => q.dik && q.ust === o.id); if (!ust) duvar(o.x, o.x + EN, o.y - BOY, o.y - BOY + DUV, 'duvar', { tavan: 1 });
    if (o.cy === sat - 1) continue;
    for (const [a, b] of d ? [[o.x, d.x - 80], [d.x + 80, o.x + EN]] : [[o.x, o.x + EN]]) { duvar(a, b, o.y, o.y + DUV); kat(a, b, o.y); }
    if (d) { for (const h of [110, 220, 330]) L.plats.push({ x1: d.x - 48, x2: d.x + 48, y: o.y + BOY - h, kind: 'bulut', basamak: 1 }); if (d.kilit) { d.blok = duvar(d.x - 80, d.x + 80, o.y, o.y + DUV, 'kilit', { kilit: d.kilit, yatay: 1 }); d.kat = kat(d.x - 80, d.x + 80, o.y); } }
  }
  const B = odalar[t.bas]; L.start = B.x + 380; L.basY = B.y;
  const delik = id => yollar.filter(q => q.dik && q.ust === id).map(q => q.x);
  for (const id in t.dus) { const o = odalar[id], k = t.dus[id], bas = id === t.bas ? 560 : 330; k.forEach((kind, i) => { const x = o.x + bas + (k.length > 1 ? i * (690 - bas) / (k.length - 1) : 100), f = { kind, x, y: o.y, r: 60, kat: 1 }; if (kind === 'bezelye') for (let j = 0; j < 3; j++) L.foes.push({ ...f, x: x + (j - 1) * 36, sira: j }); else L.foes.push(f); }); }
  for (const id of t.altin) { const o = odalar[id]; L.plats.push({ x1: o.x + 420, x2: o.x + 540, y: o.y - 130, kind: 'dal' }); L.golds.push({ x: o.x + 480, y: o.y - 270 }); }
  for (const o of Object.values(odalar)) { const b = Object.values(t.bul).find(q => q[0] === o.id); if (b) for (let i = 0; i < 6; i++) L.carrots.push({ x: o.x + 290 + i * 76, y: o.y - 292, arc: 1 }); else for (let i = 0; i < 7; i++) { const x = o.x + 250 + i * 76; if (!delik(o.id).some(d => Math.abs(d - x) < 90)) L.carrots.push({ x, y: o.y - 34 }); if (i < 4) L.carrots.push({ x: o.x + 366 + i * 76, y: o.y - 180 - (i % 3 ? 26 : 0), arc: 1 }); } }
  const s = odalar[t.son], girdi = yollar.find(q => q.a === t.son || q.b === t.son); L.star = { x: girdi.dik ? s.x + 480 : girdi.x > s.x ? s.x + 220 : s.x + 740, y: s.y - 60 };
  const bos = []; t.harita.forEach((r, cy) => [...r].forEach((id, cx) => { if (id === '.') bos.push({ x: cx * EN, y: -(sat - 1 - cy) * BOY }); }));
  L.su = t.su; L.oda = { t, bos, odalar, yollar, sat, sut, EN, BOY, ic: t.ic }; return L;
}
const api = { TANIM, EN, BOY, DUV, KAPI, kur, levels: TANIM.map(t => () => kur(t)) };
if (typeof module !== 'undefined') module.exports = api; else root.Odalar = api;
})(typeof window !== 'undefined' ? window : globalThis);
