// Dünyayı PixiJS (WebGL) ile çizer. Nesneler art*.js ile küçük dokulara çizilir, Pixi onları ekran kartında birleştirir.
// game.js içindeki world() her nesneyi R.* ile verir. R iki türlüdür: GL.flat düz Canvas'a çizer (WebGL yoksa yedek), GL.pixi dokulara.
(function () {
'use strict';
const PX = window.PIXI, TAU = Math.PI * 2, GL = window.GL = { on: false, why: '', stats: {} };
let c0 = null, sc = 1, dpr = 1, q = 1, VW = 0, VH = 0, cam = { x: 0, y: 0 }, T = 0;
const oids = new WeakMap(); let on = 0; const idOf = o => typeof o === 'object' ? oids.get(o) || (oids.set(o, 'o' + ++on), oids.get(o)) : o;

/* ---------- düz Canvas ---------- */
GL.flat = {
  begin(c, o) { c0 = c; cam = o.cam; T = o.T; c.save(); c.scale(o.sc, o.sc); this.o = o; }, shake(x, y) { c0.translate(x, y); }, world() { c0.translate(-cam.x, -cam.y); },
  screen(id, res, f) { f(c0); }, live(o, x, y, box, fps, f) { f(c0); }, view(id, res, fps, f) { f(c0); },
  stamp(key, x, y, rot, box, f) { c0.save(); c0.translate(x, y); c0.rotate(rot); f(c0); c0.restore(); },
  chunks(L, x0, x1, f) { f(c0, x0, x1, cam.y + this.o.VH + 30); },
  dot(k, x, y, rx, ry, col, a = 1, rot = 0) { const c = c0; c.globalAlpha = a; if (k === 'o') Art.oval(c, x, y, rx, ry, col, null, 0, rot); else if (k === 's') Art.star(c, x, y, rx, col, 5, null, 0.45, rot); else if (k === 'k') { Art.kalpYol(c, x, y, rx); c.fillStyle = col; c.fill(); } else { c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = col; c.fillRect(-rx, -ry, rx * 2, ry * 2); c.restore(); } c.globalAlpha = 1; },
  glow() {}, end() { c0.restore(); },
};

/* ---------- Pixi ---------- */
let r = null, stage, root, shaker, pool = [], n = 0, texs = new Map(), frame = 0, budget = 0, lastW = null, shapes = null, cvs, upl = 0;
const mk = (w, h) => { const k = document.createElement('canvas'); k.width = Math.max(1, w); k.height = Math.max(1, h); return k; };
const tex = k => new PX.Texture({ source: new PX.CanvasSource({ resource: k, resolution: 1 }) });
function shape(f) { const k = mk(128, 128), c = k.getContext('2d'); c.translate(64, 64); f(c); return tex(k); }
function kill(e) { e.t.destroy(true); e.k.width = e.k.height = 0; }
function clear() { for (const e of texs.values()) kill(e); texs.clear(); }
function sprite() { let s = pool[n]; if (!s) { s = pool[n] = new PX.Sprite(shapes.o); root.addChild(s); } n++; s.visible = true; s.tint = 0xffffff; s.alpha = 1; s.rotation = 0; s.blendMode = 'normal'; s.anchor.set(0); return s; }
const meas = mk(4, 4), mc = meas.getContext('2d', { willReadFrequently: true });
function trim(x, y, b, f) {                                  // nesnenin gerçekten kapladığı kutu: küçük doku yeter
  const k = 0.25, w = Math.ceil((b[2] - b[0]) * k), h = Math.ceil((b[3] - b[1]) * k); meas.width = w; meas.height = h; mc.setTransform(k, 0, 0, k, -(x + b[0]) * k, -(y + b[1]) * k); f(mc);
  const d = mc.getImageData(0, 0, w, h).data; let l = w, t = h, r = -1, m = -1; for (let j = 0, i = 3; j < h; j++) for (let e = 0; e < w; e++, i += 4) if (d[i] > 2) { if (e < l) l = e; if (e > r) r = e; if (j < t) t = j; if (j > m) m = j; }
  return r < 0 ? [0, 0, 1, 1] : [b[0] + l / k - 14, b[1] + t / k - 14, b[0] + (r + 1) / k + 14, b[1] + (m + 1) / k + 14];
}
/* id: doku kimliği, res: çözünürlük, dn: yeniden çizilme numarası (aynıysa doku olduğu gibi kullanılır) */
function put(id, x, y, box, res, dn, f, auto) {
  let e = texs.get(id);
  if (!e) { const b = auto ? trim(x, y, box, f) : box, k = mk(Math.ceil((b[2] - b[0]) * res), Math.ceil((b[3] - b[1]) * res)); e = { b, k, c: k.getContext('2d'), t: tex(k), dn: null, res }; texs.set(id, e); }
  if (e.dn !== dn && (e.dn === null || dn === frame || budget-- > 0)) {      // acele olmayan yenilemeler karelere yayılır
    const c = e.c; if (e.dn !== null) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, e.k.width, e.k.height); }
    c.setTransform(e.res, 0, 0, e.res, -(x + e.b[0]) * e.res, -(y + e.b[1]) * e.res); c.globalAlpha = 1; f(c); if (e.dn !== null) e.t.source.update(); e.dn = dn; upl += e.k.width * e.k.height;
  }
  e.seen = frame; const s = sprite(); s.texture = e.t; s.position.set(x + e.b[0], y + e.b[1]); s.scale.set(1 / e.res); return s;
}
GL.pixi = {
  begin(c, o) {
    if (o.w !== lastW || o.q !== q) { clear(); lastW = o.w; }
    cam = o.cam; T = o.T; sc = o.sc; q = o.q; VW = o.VW; VH = o.VH; n = 0; frame++; upl = 0; budget = 3;
    if (o.W !== r.screen.width || o.H !== r.screen.height || o.dpr !== r.resolution) r.resize(o.W, o.H, o.dpr);
    root.scale.set(sc); root.position.set(0);
  },
  shake(x, y) { this.sx = x; this.sy = y; },
  world() { this.back = n; root.position.set(0); },
  screen(id, res, f) { const s = put(id, 0, 0, [0, 0, VW, VH], q * res, frame, f); s.position.set(cam.x - (this.sx || 0), cam.y - (this.sy || 0)); },
  live(o, x, y, box, fps, f, auto = true) { const id = idOf(o), ph = (id.charCodeAt(id.length - 1) % 7) / 7; put(id, x, y, box, q, fps >= 60 ? frame : fps ? Math.floor(T * fps + ph) : 0, f, auto); },
  view(id, res, fps, f) { const e = texs.get(id), m = 90, dn = fps >= 60 ? frame : Math.floor(T * fps); if (!e || e.dn !== dn || Math.abs(e.x - cam.x) > m || Math.abs(e.y - cam.y) > m) { put(id, cam.x, cam.y, [-m, -m, VW + m, VH + m], q * res, frame, f); const z = texs.get(id); z.dn = dn; z.x = cam.x; z.y = cam.y; } else put(id, e.x, e.y, null, 0, dn, f); },
  stamp(key, x, y, rot, box, f) { const s = put(key, 0, 0, box, q, 0, f), e = texs.get(key); s.anchor.set(-e.b[0] / (e.b[2] - e.b[0]), -e.b[1] / (e.b[3] - e.b[1])); s.position.set(x, y); s.rotation = rot; },
  chunks(L, x0, x1, f) {                                     // zemin 512'lik parçalar hâlinde bir kez çizilir; sıradaki parça önceden hazırlanır
    const S = 512, son = Math.floor(x1 / S); for (let i = Math.floor(x0 / S); i <= son + 1; i++) {
      if (i > son && (frame % 5 || i * 64 > L.g.length)) break;
      const id = 'z' + i; if (!texs.get(id)) { let t = 1e9, b = -1e9, pit = false; for (let k = Math.max(0, i * 64 - 2); k <= i * 64 + 66 && k < L.g.length; k++) { const y = L.g[k]; if (y === y) { t = Math.min(t, y); b = Math.max(b, y); } else pit = true; } this.z = t > b ? null : [t - 40, b + (pit ? 640 : 330)]; } else this.z = [0, 0];
      if (this.z) { const [t, b] = this.z; put(id, i * S, t, [-1, 0, S + 1, b - t], q, 0, c => f(c, i * S - 170, i * S + S + 170, b + 60)); const e = texs.get(id); if (e.y0 === undefined) e.y0 = t; pool[n - 1].y = e.y0; }
    }
  },
  dot(k, x, y, rx, ry, col, a = 1, rot = 0) { if (a <= 0 || rx <= 0) return; const s = sprite(); s.texture = shapes[k]; s.anchor.set(0.5); s.position.set(x, y); s.scale.set(rx / 60, ry / 60); s.tint = col; s.alpha = a; s.rotation = rot; },
  glow(x, y, rad, col, a) { const s = sprite(); s.texture = shapes.g; s.anchor.set(0.5); s.position.set(x, y); s.scale.set(rad / 64); s.tint = col; s.alpha = a; s.blendMode = 'add'; },
  end() {
    for (let i = n; i < pool.length; i++) pool[i].visible = false;
    root.position.set((-cam.x + (this.sx || 0)) * sc, (-cam.y + (this.sy || 0)) * sc); this.sx = this.sy = 0; r.render(stage);
    if (frame % 60 === 0) for (const [id, e] of texs) if (frame - e.seen > 200) { kill(e); texs.delete(id); }
    let px = 0; if (frame % 30 === 0) { for (const e of texs.values()) px += e.k.width * e.k.height; GL.stats = { doku: texs.size, dokuMB: +(px * 4 / 1048576).toFixed(1), sprite: n, yuklemeMB: +(upl * 4 / 1048576).toFixed(2) }; }
  },
};
/* zayıf telefon: Pixi 3 saniye boyunca 40 karenin altında kalırsa oyun kapanana kadar düz çizime geçilir */
let sure = 0, kare = 0; GL.auto = true;
GL.tempo = dt => { if (!GL.on || !GL.auto || dt <= 0 || dt >= 0.1) return; sure += dt; kare++; if (sure < 3) return; const fps = kare / sure; sure = kare = 0; if (fps < 40) { GL.on = false; GL.why = 'yavaş: ' + fps.toFixed(0) + ' kare'; GL.show(false); clear(); } };
GL.show = v => { if (cvs) cvs.style.visibility = v ? 'visible' : 'hidden'; };
GL.reset = clear;
GL.init = async () => {
  if (new URLSearchParams(location.search).has('duz')) { GL.why = 'adreste ?duz var'; return; }
  try {
    if (!PX) throw new Error('pixi yüklenmedi'); cvs = document.getElementById('g'); const z = new PX.WebGLRenderer();
    await z.init({ canvas: cvs, width: innerWidth, height: innerHeight, resolution: Math.min(2, devicePixelRatio || 1), antialias: false, background: '#1b2340', powerPreference: 'high-performance' });
    stage = new PX.Container(); root = new PX.Container(); stage.addChild(root); r = z;
    shapes = { o: shape(c => { c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, 60, 0, TAU); c.fill(); }), s: shape(c => Art.star(c, 0, 0, 60, '#fff', 5, null, 0.45, 0)), r: shape(c => { c.fillStyle = '#fff'; c.fillRect(-60, -60, 120, 120); }),
      k: shape(c => { Art.kalpYol(c, 0, 0, 42); c.fillStyle = '#fff'; c.fill(); }),
      g: shape(c => { const g = c.createRadialGradient(0, 0, 0, 0, 0, 64); g.addColorStop(0, '#fff'); g.addColorStop(0.35, '#ffffff66'); g.addColorStop(1, '#fff0'); c.fillStyle = g; c.fillRect(-64, -64, 128, 128); }) };
    cvs.addEventListener('webglcontextlost', () => { GL.on = false; GL.show(false); GL.why = 'ekran kartı bağlantısı koptu'; });      // düz çizimle devam
    cvs.addEventListener('webglcontextrestored', () => { clear(); if (!GL.why.startsWith('yavaş')) { GL.on = true; GL.why = ''; } });
    for (const [k, b] of [['o', 'normal'], ['g', 'add'], ['s', 'normal'], ['r', 'normal']]) { const s = sprite(); s.texture = shapes[k]; s.blendMode = b; } r.render(stage); n = 0;      // ısınma: ilk bölümde takılmasın
    GL.on = true;
  } catch (e) { GL.why = String(e && e.message || e); r = null; }
};
})();
