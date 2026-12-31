// Tarifler: bölümün hiç değişmeyen resimleri nasıl çizilir. Hem oyun hem arka plandaki ressam (ressam.js) aynı tarifi kullanır, iki resim aynı çıkar.
// Her tarif { x, y, box, f, auto } verir: nesnenin yeri, kapladığı kutu, çizimi; auto: kutu boş kenarlardan kırpılsın; siki: ressam çizerse bu payla daha da kırpar (bellek).
(function () {
'use strict';
const A = window.Art, EN = 960, BOY = 440, S = 512;
const duvarOda = (w, b) => b.odasi !== undefined ? b.odasi : b.odasi = Oda.odada(w, Math.min(w.L.w - 1, Math.max(b.x1 + 25, 1)), b.tavan ? b.y1 + BOY : b.x2 - b.x1 > 50 ? b.y1 : b.y1 + BOY) || null;
const T = window.Tarif = {
  duvarOda,
  kenar: (en, boy) => en <= 400 && boy <= 400 ? 1 : 0,      // küçük resimler ortak sayfada yan yana durur, aralarında 1 piksel boşluk kalır
  /* nesnenin gerçekten kapladığı kutu: küçük resim yeter */
  kirp(m, mc, x, y, b, f, pay = 14) {
    const k = 0.25, w = Math.ceil((b[2] - b[0]) * k), h = Math.ceil((b[3] - b[1]) * k); m.width = w; m.height = h; mc.setTransform(k, 0, 0, k, -(x + b[0]) * k, -(y + b[1]) * k); f(mc);
    const d = mc.getImageData(0, 0, w, h).data; let l = w, t = h, r = -1, a = -1; for (let j = 0, i = 3; j < h; j++) for (let e = 0; e < w; e++, i += 4) if (d[i] > 2) { if (e < l) l = e; if (e > r) r = e; if (j < t) t = j; if (j > a) a = j; }
    return r < 0 ? [0, 0, 1, 1] : pay === 14 ? [b[0] + l / k - 14, b[1] + t / k - 14, b[0] + (r + 1) / k + 14, b[1] + (a + 1) / k + 14] : [Math.max(b[0], b[0] + l / k - pay), Math.max(b[1], b[1] + t / k - pay), Math.min(b[2], b[0] + (r + 1) / k + pay), Math.min(b[3], b[1] + (a + 1) / k + pay)];
  },
  /* zeminin i numaralı parçası; zemin yoksa null */
  zemin(w, i) {
    const L = w.L; let t = 1e9, b = -1e9, pit = false; for (let k = Math.max(0, i * 64 - 2); k <= i * 64 + 66 && k < L.g.length; k++) { const y = L.g[k]; if (y === y) { t = Math.min(t, y); b = Math.max(b, y); } else pit = true; }
    if (t > b) return null; t -= 40; b += pit ? 640 : 330; const x0 = i * S - 170, x1 = i * S + S + 170;
    return { x: i * S, y: t, box: [-1, 0, S + 1, b - t], f: c => { A.ground(c, L, x0, x1, b + 60, L.theme); for (const r of L.ices) if (r[1] > x0 && r[0] < x1) A.iceTop(c, L, r, x0, x1); } };
  },
  sus: (w, i) => ({ x: 0, y: 0, box: [-300, -600, 300, 60], auto: true, f: c => A.prop(c, w.L.theme, i, 0, 0, 0) }),
  magara: (w, i) => { const v = w.L.caves[i]; return { x: v.x1, y: v.y, box: [-20, -20, v.x2 - v.x1 + 20, v.depth + 30], f: c => A.caveBack(c, v, w.L.theme) }; },
  ort: (w, i) => { const v = w.L.caves[i]; return { x: v.x1, y: v.y, box: [-20, -10, v.x2 - v.x1 + 20, v.depth + 344], f: c => A.hidden(c, v, w.L.theme, w.L.plats.find(q => q.cave === v && q.catlak)) }; },
  blok: (w, i) => { const o = w.L.blocks[i]; return { x: o.x1, y: o.y1, box: [-16, -16, o.x2 - o.x1 + 16, o.y2 - o.y1 + 16], f: c => A.block(c, o, w.L.theme, 0) }; },
  bos: (w, i) => { const o = w.L.oda.bos[i], ic = w.L.oda.ic; return { x: o.x, y: o.y, box: [0, -BOY, EN, 0], f: c => { c.fillStyle = A.IC[ic][2]; c.fillRect(o.x, o.y - BOY, EN, BOY); c.fillStyle = '#3b2a4540'; c.fillRect(o.x, o.y - BOY, EN, BOY); c.strokeStyle = '#3b2a4538'; c.lineWidth = 3; for (let j = 0; j < 11; j++) for (let i = 0; i < 13; i++) c.strokeRect(o.x + i * 80 - j % 2 * 40, o.y - BOY + j * 40, 80, 40); } }; },
  oda: (w, id, r) => { const O = w.L.oda, o = O.odalar[id]; return { x: o.x, y: o.y, box: [0, -BOY, EN, 0], f: c => A.odaArka(c, o, O.ic, !!r) }; },
  duvar: (w, i, r) => { const b = w.L.blocks[i]; return { x: b.x1, y: b.y1, box: [-4, -4, b.x2 - b.x1 + 4, b.y2 - b.y1 + 4], f: c => A.duvar(c, b, w.L.oda.ic, !!r) }; },
  basamak: (w, i) => { const q = w.L.plats[i]; return { x: q.x1, y: q.y, box: [-60, -170, q.x2 - q.x1 + 60, 190], auto: true, f: c => A.platform(c, q, w.L.theme, 0) }; },
  fon: (w, th, W, H, X, p) => ({ x: 0, y: 0, box: [0, 0, W, H], siki: 8, f: c => A.katCiz(c, p, c => A.backdrop(c, th, W, H, X, 0, 0)) }),
  /* karakter kareleri: bölümden bağımsız */
  tavsan: (w, box, o, look, bow) => ({ x: 0, y: 0, box, siki: 6, f: c => { A.look = look; A.bowCol = () => bow; A.bunny(c, o); } }),
  dusman: (w, box, f, T) => ({ x: 0, y: 0, box, siki: 6, f: c => A.foe(c, f, T) }),
  yoldas: (w, box, b, t, sevin, fit) => ({ x: 0, y: 0, box, siki: 6, f: c => { A.sisFit = fit; A.yoldas(c, b, 0, 0, t, sevin); } }),
};
})();
