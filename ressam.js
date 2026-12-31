// Ressam: ayrı bir işlemci kolunda (Web Worker) resim çizer, oyun beklemez. gl.js açar; telefon desteklemiyorsa oyun resimleri kendisi çizer.
'use strict';
self.window = self; const V = self.location.search;
importScripts(...['levels', 'dusman', 'odalar', 'oda', 'abla', 'engine', 'art', 'art2', 'art3', 'art4', 'art5', 'art6', 'tarif'].map(q => q + '.js' + V));
let w = null, cag = -1;
const k = new OffscreenCanvas(1, 1), c = k.getContext('2d'), m = new OffscreenCanvas(1, 1), mc = m.getContext('2d', { willReadFrequently: true });
const tuval = (en, boy) => { k.width = en; k.height = boy; return c; };
{ const t = tuval(8, 8); t.fillStyle = 'rgba(255,0,0,0.5)'; t.fillRect(0, 0, 8, 4); t.fillStyle = 'rgba(0,0,255,0.5)'; t.fillRect(0, 4, 8, 4); const b = k.transferToImageBitmap(); postMessage({ deneme: b }, [b]); }      // yarı saydam deneme resmi: gl.js renkler doğru mu diye bakar
onmessage = e => {
  const d = e.data;
  if (d.bolum !== undefined) { cag = d.cag; w = Engine.createWorld(Engine.levels[d.bolum](), d.up, { abla: d.abla }); return; }
  let q = null, resim = null, b = null; try {
    if ((d.cag === cag && w || d.serbest) && (q = Tarif[d.ad](w, ...d.a))) {
      b = q.auto || q.siki ? Tarif.kirp(m, mc, q.x, q.y, q.box, q.f, q.siki) : q.box; const en = Math.ceil((b[2] - b[0]) * d.res), boy = Math.ceil((b[3] - b[1]) * d.res), p = Tarif.kenar(en, boy);
      const t = tuval(en + p * 2, boy + p * 2); t.setTransform(d.res, 0, 0, d.res, p - (q.x + b[0]) * d.res, p - (q.y + b[1]) * d.res); q.f(t); resim = k.transferToImageBitmap();
    }
  } catch (err) { postMessage({ id: d.id, cag: d.cag, hata: String(err && err.message || err) }); return; }
  postMessage({ id: d.id, ad: d.ad, cag: d.cag, serbest: d.serbest, res: d.res, resim, b, x: q && q.x, y: q && q.y }, resim ? [resim] : []);
};
