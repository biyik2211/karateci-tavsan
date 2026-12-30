// Odalı bölümlerin kuralları: bulmacalar, anahtarlar, kapılar, yol gösterme. Çizimsiz, Node ile test edilir. Yanlış yapmanın cezası yoktur.
(function (root) {
'use strict';
const EN = 960, BOY = 440;
const sirala = (n, f) => Array.from({ length: n }, (_, i) => f(i)), arada = (n, a, b) => i => n > 1 ? a + (b - a) * i / (n - 1) : (a + b) / 2;
/* bulmaca parçalarının odadaki yerleri */
const KUR = {
  top(q, o, v) { const n = v.renk.length, yer = arada(n, 300, 660); q.yuva = v.renk.map((r, i) => ({ renk: r, x: o.x + yer(i), y: o.y })); q.top = [...v.renk].reverse().map((r, i) => ({ renk: r, x: o.x + (i % 2 ? 730 : 215) + (i > 1 ? 45 : 0), y: o.y, vx: 0, vy: 0 })); },
  kutu(q, o, v, w) { q.dugme = sirala(v.n, i => ({ x: o.x + (v.n > 1 ? [270, 690][i] : 640), y: o.y, renk: i })); q.kutu = sirala(v.n, i => { const x = o.x + (v.n > 1 ? [400, 560][i] : 330), b = { x1: x - 34, x2: x + 34, y1: o.y - 64, y2: o.y, type: 'kutu', renk: i }, k = { x1: x - 34, x2: x + 34, y: o.y - 64, kind: 'kat' }; w.L.blocks.push(b); w.L.plats.push(k); return { b, k, renk: i }; }); },
  melodi(q, o, v) { const yer = arada(v.can, 330, 640); q.can = sirala(v.can, i => ({ renk: i, x: o.x + yer(i), y: o.y - 78, t: 9 })); q.sira = v.sira; q.k = 0; q.yanlis = 0; q.demo = -1; },
  ikiz(q, o, v, w) { q.plaka = [{ x: o.x + 330, y: o.y }, { x: o.x + 630, y: o.y - v.h }]; if (v.h > 160) w.L.plats.push({ x1: o.x + 420, x2: o.x + 520, y: o.y - 130, kind: 'dal' }); w.L.plats.push({ x1: o.x + 545, x2: o.x + 715, y: o.y - v.h, kind: 'dal' }); q.t = 0; },
  topla(q, o, v) { q.inci = sirala(v.n, i => ({ x: o.x + arada(v.n, 260, 700)(i), y: o.y - (i % 2 ? 250 : 120) })); },
  tarif(q, o, v) { const yer = arada(v.sira.length, 310, 660); q.malz = sirala(v.sira.length, i => ({ ad: i, x: o.x + yer(i), y: o.y - (i % 2 ? 150 : 70), t: 9 })); q.sira = v.sira; q.k = 0; q.yanlis = 0; },
  agac(q, o, v) { q.x = o.x + 480; q.y = o.y; q.sus = v.renk.map(r => ({ renk: r })); },
  canavar(q, o, v) { Object.assign(q, { x: o.x + 640, y: o.y, hp: v.can, can: v.can, renk: 0, t: 0, st: 'dur', zy: 0 }); q.top = sirala(3, i => ({ renk: i, x: o.x + 260 + i * 200, y: o.y, vx: 0, vy: 0, serbest: 1 })); },
  /* ışık: kaynaktan çıkar, her aynada yön değiştirir. a: 0 '/', 1 '\\' */
  ayna(q, o, v, w) {
    const P = { 1: { k: [250, 60, 1, 0], m: [[560, 60, 0]], l: [560, 290] }, 2: { k: [250, 60, 1, 0], m: [[400, 60, 0], [400, 250, 0]], l: [660, 250] }, 3: { k: [250, 60, 1, 0], m: [[380, 60, 0], [380, 250, 0], [620, 250, 1]], l: [620, 70] } }[v.n];
    const nok = (x, h) => ({ x: o.x + x, y: o.y - h }); q.kaynak = { ...nok(P.k[0], P.k[1]), dx: P.k[2], dy: P.k[3] }; q.ayna = P.m.map(([x, h, a]) => ({ ...nok(x, h), a: 1 - a, dogru: a, t: 9 })); q.lamba = nok(...P.l); for (const m of q.ayna) if (o.y - m.y > 150) w.L.plats.push({ x1: m.x - 90, x2: m.x + 90, y: m.y + 62, kind: 'dal' }); q.isin = isin(q, o);
  },
};
function isin(q, o) {
  let x = q.kaynak.x, y = q.kaynak.y, dx = q.kaynak.dx, dy = q.kaynak.dy; const n = [[x, y]]; q.yandi = false;
  for (let i = 0; i < 8; i++) {
    const h = [...q.ayna, { ...q.lamba, son: 1 }].map(m => ({ m, u: (m.x - x) * dx + (m.y - y) * dy, s: Math.abs((m.x - x) * dy) + Math.abs((m.y - y) * dx) })).filter(k => k.u > 5 && k.s < 4).sort((a, b) => a.u - b.u)[0];
    if (!h) { n.push([dx ? (dx > 0 ? o.x + EN - 20 : o.x + 20) : x, dy ? (dy > 0 ? o.y : o.y - BOY + 40) : y]); break; }
    x = h.m.x; y = h.m.y; n.push([x, y]); if (h.m.son) { q.yandi = true; break; } [dx, dy] = h.m.a ? [dy, dx] : [-dy, -dx];
  }
  return n;
}
function create(w) {
  const L = w.L, O = L.oda, t = O.t; Object.assign(w.p, { y: L.basY }); w.safe.y = L.basY;
  const R = w.oda = { su: 0, gez: {}, cozuldu: {}, var: {}, bul: {}, esya: [], bosT: 0, uzak: 0, ok: false, iste: 0, now: null };
  for (const id in t.bul) { const [oda, tur, v] = t.bul[id], q = { id, oda, tur, ...v }; KUR[tur](q, O.odalar[oda], v, w); R.bul[id] = q; }
  for (const id in t.esya) { const o = O.odalar[t.esya[id]]; R.esya.push({ id, oda: o.id, tur: id[0] === 'S' ? 'sus' : 'anahtar', renk: +id[1], x: o.x + 480 + (t.altin.includes(o.id) ? 150 : 0), y: o.y - 60 }); }
  R.now = O.odalar[t.bas]; R.gez[t.bas] = 1; R.hedef = rehber(w);
}
const odada = (w, x, y) => { const O = w.L.oda, cx = Math.max(0, Math.min(O.sut - 1, Math.floor(x / EN))), cy = Math.max(0, Math.min(O.sat - 1, O.sat - 1 - Math.floor((-y + 2) / BOY))); return Object.values(O.odalar).find(o => o.cx === cx && o.cy === cy); };
const acik = (w, q) => !q.kilit || !!w.oda.cozuldu[q.kilit] || !!w.oda.var[q.kilit];

/* yol gösterme: gidilebilen odalar arasından en yakın iş, oraya giden ilk kapı */
function rehber(w) {
  const O = w.L.oda, R = w.oda, bas = R.now.id, uz = { [bas]: 0 }, ilk = {}, sira = [bas];
  while (sira.length) { const a = sira.shift(); for (const q of O.yollar) { if (q.a !== a && q.b !== a || !acik(w, q)) continue; const b = q.a === a ? q.b : q.a; if (uz[b] !== undefined) continue; uz[b] = uz[a] + 1; ilk[b] = a === bas ? q : ilk[a]; sira.push(b); } }
  const is = []; for (const q of Object.values(R.bul)) if (!R.cozuldu[q.id] && uz[q.oda] !== undefined && !(q.tur === 'agac' && !q.sus.some(s => !s.asili && R.var['S' + s.renk]))) is.push({ oda: q.oda, q, u: uz[q.oda] - 0.5 }); for (const e of R.esya) if (!e.alindi && uz[e.oda] !== undefined) is.push({ oda: e.oda, e, u: uz[e.oda] });
  if (uz[O.t.son] !== undefined) is.push({ oda: O.t.son, son: 1, u: uz[O.t.son] + (is.length ? 50 : 0) });
  is.sort((a, b) => a.u - b.u); const s = is[0]; if (!s) return null;
  if (s.oda !== bas) { const q = ilk[s.oda], yon = !q.dik ? (O.odalar[q.a === bas ? q.b : q.a].cx > R.now.cx ? 'r' : 'l') : q.alt === bas ? 'u' : 'd'; return { ...s, kapi: q, yon, x: q.x, y: q.dik ? (yon === 'u' ? R.now.y - BOY + 60 : R.now.y - 20) : q.y - 70 }; }
  const n = s.son ? w.L.star : s.e || siradaki(w, s.q); return { ...s, x: n.x, y: n.y };
}
function siradaki(w, q) {
  if (q.tur === 'top') return q.top.find(b => !b.ok) || q.yuva[0]; if (q.tur === 'kutu') { const k = q.kutu.find(k => !k.ok) || q.kutu[0]; return { x: (k.b.x1 + k.b.x2) / 2, y: k.b.y1 }; }
  if (q.tur === 'melodi') return q.can[q.sira[q.k]] || q.can[0]; if (q.tur === 'ikiz') return q.plaka[1]; if (q.tur === 'topla') return q.inci.find(i => !i.ok) || q.inci[0]; if (q.tur === 'tarif') return q.malz[q.sira[q.k]] || q.malz[0];
  if (q.tur === 'ayna') return q.ayna.find(m => m.a !== m.dogru) || q.ayna[0]; if (q.tur === 'canavar') return q.top.find(b => b.renk === q.renk); return { x: q.x, y: q.y - 60 };
}
function coz(w, q) { const R = w.oda; if (R.cozuldu[q.id]) return; R.cozuldu[q.id] = 1; ilerle(w); w.ev.push({ e: 'cozuldu', id: q.id, tur: q.tur, x: w.p.x, y: w.p.y - 40 }); for (let i = 0; i < 6; i++) w.loose.push({ x: w.p.x + (i - 2.5) * 10, y: w.p.y - 60, vx: (i - 2.5) * 90, vy: -420, t: 0 }); }
function ilerle(w) { const R = w.oda; R.bosT = 0; R.ok = false; R.iste = 0; R.hedef = null; }

function topFizik(w, b, o, dt, vurus) {
  const p = w.p, R = 17; if (b.ok) return;
  if (vurus(p, b.x, b.y - R, R) && b.hitId !== p.atkId) { b.hitId = p.atkId; b.vx = p.face * (w.up.top ? 520 : 390) * (p.atk === 'donen' && (b.x - p.x) * p.face < 0 ? -1 : 1); b.vy = -190; w.ev.push({ e: 'topvur', x: b.x, y: b.y - R }); }
  else if (p.on && Math.abs(p.x - b.x) < 32 && Math.abs(p.y - b.y) < 40 && b.y > o.y - 40) { const d = b.x < p.x ? -1 : 1; b.x = p.x + d * 32; if (p.vx * d > 0) b.vx = p.vx * 1.04; }
  b.vy += 1300 * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.y > o.y) { b.y = o.y; b.vy = b.vy > 90 ? -b.vy * 0.45 : 0; } if (b.y === o.y) b.vx -= Math.sign(b.vx) * Math.min(Math.abs(b.vx), 190 * dt);
  if (b.x < o.x + 100) { b.x = o.x + 100; b.vx = Math.abs(b.vx) * 0.6; } if (b.x > o.x + 860) { b.x = o.x + 860; b.vx = -Math.abs(b.vx) * 0.6; }
}
function mermi(w, o, x, y, vx, vy, renk) { w.mermi.push({ t: 0, r: 15, g: 500, iyi: false, kind: 'boya', renk, x, y, vx, vy }); }
const ISLE = {
  top(w, q, o, dt, vurus) {
    for (const b of q.top) { topFizik(w, b, o, dt, vurus); if (b.ok || b.y < o.y - 6 || Math.abs(b.vx) > 560) continue;
      for (const s of q.yuva) if (!s.dolu && Math.abs(b.x - s.x) < 17) { if (s.renk === b.renk) { b.ok = s.dolu = true; b.x = s.x; b.vx = b.vy = 0; ilerle(w); w.ev.push({ e: 'oturdu', x: s.x, y: s.y - 20, renk: s.renk }); } else if (Math.abs(b.vx) < 70) { b.vy = -230; b.vx = b.x < o.x + 480 ? 190 : -190; w.ev.push({ e: 'yanlis', x: b.x, y: b.y - 30 }); } } }
    if (q.top.every(b => b.ok)) coz(w, q);
  },
  kutu(w, q, o, dt) {
    const p = w.p, dir = (w.inp.r ? 1 : 0) - (w.inp.l ? 1 : 0);
    for (const k of q.kutu) { const b = k.b; k.itil = false;
      if (dir && p.on && Math.abs(p.y - o.y) < 6 && !k.ok && Math.abs(p.x - (dir > 0 ? b.x1 - 14 : b.x2 + 14)) < 5) { const v = dir * 135 * dt, x1 = b.x1 + v, x2 = b.x2 + v; if (x1 > o.x + 90 && x2 < o.x + 870 && !q.kutu.some(m => m !== k && x2 > m.b.x1 - 76 && x1 < m.b.x2 + 76)) { b.x1 = k.k.x1 = x1; b.x2 = k.k.x2 = x2; p.x += v; k.itil = true; if ((k.ses = (k.ses || 0) + dt) > 0.35) { k.ses = 0; w.ev.push({ e: 'itme', x: x1, y: o.y }); } } }
      const m = (b.x1 + b.x2) / 2, d = q.dugme.find(d => !d.bas && d.renk === k.renk && Math.abs(d.x - m) < 13); if (d && !k.ok) { d.bas = k.ok = true; const v = d.x - m; b.x1 += v; b.x2 += v; k.k.x1 += v; k.k.x2 += v; ilerle(w); w.ev.push({ e: 'oturdu', x: d.x, y: o.y - 60, renk: k.renk }); } }
    if (q.dugme.every(d => d.bas)) coz(w, q);
  },
  melodi(w, q, o, dt, vurus) {
    const p = w.p; for (const b of q.can) b.t += dt;
    if (q.demo === -1) q.demo = 0; if (q.demo < 90) { const once = q.demo; q.demo += dt; q.sira.forEach((n, i) => { const z = 1 + i * 0.75; if (once < z && q.demo >= z) { q.can[n].t = 0; w.ev.push({ e: 'nota', n, x: q.can[n].x, y: q.can[n].y }); } }); if (q.demo > 1 + q.sira.length * 0.75) q.demo = 99; }
    if (q.hitId !== p.atkId) for (const [i, b] of q.can.entries()) if (vurus(p, b.x, b.y, 24)) {      // bir vuruş tek çan çalar
      q.hitId = p.atkId; b.t = 0; q.demo = 99; w.ev.push({ e: 'nota', n: i, x: b.x, y: b.y });
      if (q.sira[q.k] === i) { if (++q.k === q.sira.length) return coz(w, q); ilerle(w); } else { q.k = q.sira[0] === i ? 1 : 0; q.yanlis++; q.demo = 0; w.ev.push({ e: 'yanlis', x: b.x, y: b.y - 40 }); }
      break;
    }
  },
  ikiz(w, q, o, dt) {
    const p = w.p, a = w.abla, ust = q.plaka.findIndex(s => p.on && Math.abs(p.x - s.x) < 46 && Math.abs(p.y - s.y) < 8), b = ust < 0 ? null : q.plaka[1 - ust]; if (a) a.gorev = b && a.st !== 'uc' ? b : null;
    q.plaka.forEach((s, i) => { s.bas = i === ust || !!(a && a.st === 'gor' && Math.abs(a.x - s.x) < 10 && Math.abs(a.y - s.y) < 10); }); q.t = q.plaka.every(s => s.bas) ? q.t + dt : 0; if (q.t > 0.35) { if (a) a.gorev = null; coz(w, q); }
  },
  topla(w, q) { const p = w.p; for (const i of q.inci) if (!i.ok && Math.abs(i.x - p.x) < 40 && Math.abs(i.y - p.y + 30) < 52) { i.ok = true; ilerle(w); w.ev.push({ e: 'oturdu', x: i.x, y: i.y, renk: 1 }); } if (q.inci.every(i => i.ok)) coz(w, q); },
  tarif(w, q, o, dt) {
    const p = w.p; for (const m of q.malz) { m.t += dt; const deg = !m.ok && Math.abs(m.x - p.x) < 34 && Math.abs(m.y - p.y + 30) < 46;
      if (deg && !m.deg) { if (q.sira[q.k] === m.ad) { m.ok = true; q.k++; ilerle(w); w.ev.push({ e: 'oturdu', x: m.x, y: m.y, renk: 1 }); } else { m.t = 0; q.yanlis++; w.ev.push({ e: 'yanlis', x: m.x, y: m.y }); } } m.deg = deg; }
    if (q.k === q.sira.length) coz(w, q);
  },
  agac(w, q) { const p = w.p, s = q.sus.find(s => !s.asili && w.oda.var['S' + s.renk]); q.bek = (q.bek || 0) - 1 / 60; if (s && Math.abs(p.x - q.x) < 90 && p.on && q.bek <= 0) { s.asili = true; q.bek = 0.5; ilerle(w); w.ev.push({ e: 'oturdu', x: q.x, y: q.y - 120, renk: s.renk }); } if (q.sus.every(s => s.asili)) coz(w, q); },
  ayna(w, q, o, dt, vurus) { const p = w.p; for (const m of q.ayna) { m.t += dt; if (m.hitId !== p.atkId && vurus(p, m.x, m.y, 24)) { m.hitId = p.atkId; m.a = 1 - m.a; m.t = 0; q.isin = isin(q, o); w.ev.push({ e: 'cevir', x: m.x, y: m.y }); if (m.a === m.dogru) ilerle(w); } } if (q.yandi) coz(w, q); },
  canavar(w, q, o, dt, vurus, hurt) {
    const p = w.p, dx = p.x - q.x; q.t += dt; q.acit = Math.max(0, (q.acit || 0) - dt); q.zv = (q.zv || 0) + 1500 * dt; q.zy = Math.min(0, q.zy + q.zv * dt); if (q.zy === 0) q.zv = 0;
    if (q.st === 'sersem') { if (q.t > 1.8) { q.st = 'dur'; q.t = 0; } }
    else { q.dir = dx < 0 ? -1 : 1; if (q.zy < 0) q.x = Math.max(o.x + 190, Math.min(o.x + 770, q.x + q.dir * 110 * dt)); if (q.t > 2.2) { q.t = 0; q.n = (q.n || 0) + 1; if (q.n % 2) { q.zv = -520; q.zy = -1; w.ev.push({ e: 'jump', x: q.x, y: q.y }); } else { mermi(w, o, q.x, q.y - 90, Math.max(-330, Math.min(330, dx / 0.9)), -300, q.renk); w.ev.push({ e: 'ates', x: q.x, y: q.y - 90 }); } }
      if (Math.abs(dx) < 62 && p.y > q.y + q.zy - 100 && p.y - 60 < q.y + q.zy) hurt(w, q.x); }
    for (const b of q.top) { topFizik(w, b, o, dt, vurus); if (Math.hypot(b.vx, b.vy) > 90 && Math.abs(b.x - q.x) < 66 && b.y > q.y + q.zy - 110 && (b.cd = (b.cd || 0) - dt) <= 0) { b.cd = 0.5; const d = b.x < q.x ? -1 : 1; b.vx = d * 230; b.vy = -260;
      if (b.renk === q.renk && q.st !== 'sersem') { q.hp--; q.st = 'sersem'; q.t = 0; q.acit = 0.5; ilerle(w); w.ev.push({ e: 'bosshit', x: q.x, y: q.y - 60 }); if (q.hp <= 0) return coz(w, q); q.renk = (q.renk + 1 + (q.hp % 2)) % 3; } else if (b.renk !== q.renk) w.ev.push({ e: 'yanlis', x: b.x, y: b.y - 40 }); } else if (b.cd > 0) b.cd -= dt; }
  },
};
function step(w, inp, dt, vurus, hurt) {
  const R = w.oda, O = w.L.oda, p = w.p, o = odada(w, p.x, p.y); w.inp = inp;
  if (o && o !== R.now) { R.now = o; R.hedef = null; const q = Object.values(R.bul).find(q => q.oda === o.id && !R.cozuldu[q.id]); if (!R.gez[o.id]) { R.gez[o.id] = 1; ilerle(w); w.ev.push({ e: 'oda', id: o.id, tur: q && q.tur, son: o.id === O.t.son }); } }
  if (w.mode !== 'play') return;
  if (w.abla && !Object.values(R.bul).some(q => q.tur === 'ikiz' && q.oda === R.now.id && !R.cozuldu[q.id])) w.abla.gorev = null;
  for (const q of Object.values(R.bul)) if (q.oda === R.now.id && !R.cozuldu[q.id]) ISLE[q.tur](w, q, O.odalar[q.oda], dt, vurus, hurt);
  for (const e of R.esya) if (!e.alindi && Math.abs(e.x - p.x) < 40 && Math.abs(e.y - p.y + 30) < 56) { e.alindi = true; R.var[e.id] = 1; ilerle(w); w.ev.push({ e: 'esya', tur: e.tur, x: e.x, y: e.y }); }
  for (const q of O.yollar) if (q.blok && !q.blok.gone && acik(w, q)) { q.blok.gone = true; q.blok.openT = w.t; if (q.kat) q.kat.gone = Infinity; if (q.kat && p.surf === q.kat) { p.on = false; p.surf = null; } w.ev.push({ e: 'kilitac', x: q.x, y: q.y - 60 }); }
  // yol gösterme: ilerledikçe susar; 15 saniye boşta Şahsenem söyler, 30 saniyede ok ve çiçek izi çıkar
  R.say = (R.say || 0) + dt; if (!R.hedef || R.say > 0.25) { R.say = 0; R.hedef = rehber(w); }
  const eski = R.bosT; R.bosT += dt; if (eski < 15 && R.bosT >= 15) w.ev.push({ e: 'buradan', x: p.x, y: p.y }); R.ok = R.bosT > 30 || R.iste > 0; R.iste = Math.max(0, R.iste - dt);
}
const goster = w => { w.oda.iste = 12; w.oda.ok = true; };
const renkli = (w, id) => !!w.oda.gez[id] && !Object.values(w.oda.bul).some(q => q.oda === id && !w.oda.cozuldu[q.id]);
const api = { create, step, rehber, goster, renkli, odada, acik, isin };
if (typeof module !== 'undefined') module.exports = api; else root.Oda = api;
})(typeof window !== 'undefined' ? window : globalThis);
