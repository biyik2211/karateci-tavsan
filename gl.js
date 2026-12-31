// Dünyayı PixiJS (WebGL) ile çizer. Nesneler art*.js ile küçük dokulara çizilir, Pixi onları ekran kartında birleştirir.
// game.js içindeki world() her nesneyi R.* ile verir. R iki türlüdür: GL.flat düz Canvas'a çizer (WebGL yoksa yedek), GL.pixi dokulara.
(function () {
'use strict';
const PX = window.PIXI, TAU = Math.PI * 2, GL = window.GL = { hiz: 30, sinir: 80, on: false, why: '', stats: {} };
let c0 = null, sc = 1, dpr = 1, q = 1, VW = 0, VH = 0, cam = { x: 0, y: 0 }, T = 0;
const oids = new WeakMap(); let on = 0; const idOf = o => typeof o === 'object' ? oids.get(o) || (oids.set(o, 'o' + ++on), oids.get(o)) : o;

/* ---------- düz Canvas ---------- */
GL.flat = {
  begin(c, o) { c0 = c; cam = o.cam; T = o.T; c.save(); c.scale(o.sc, o.sc); this.o = o; }, shake(x, y) { c0.translate(x, y); }, world() { c0.translate(-cam.x, -cam.y); },
  screen(id, res, f) { f(c0); }, fon(f) { f(c0, this.o.VW, cam.x); }, dongu(o, x, y, box, n, hz, durum, f) { f(c0, T); }, live(o, x, y, box, fps, f) { f(c0); }, view(id, res, fps, f) { f(c0); },
  stamp(key, x, y, rot, box, f) { c0.save(); c0.translate(x, y); c0.rotate(rot); f(c0); c0.restore(); },
  zemin(w, x0, x1) { const L = w.L; Art.ground(c0, L, x0, x1, cam.y + this.o.VH + 30, L.theme); for (const r of L.ices) if (r[1] > x0 && r[0] < x1) Art.iceTop(c0, L, r, x0, x1); },
  sabit(id, ad, w, a, b) { Tarif[ad](w, a, b).f(c0); }, eksik() { return false; }, bosta() { return false; }, onden() { return false; },
  dot(k, x, y, rx, ry, col, a = 1, rot = 0) { const c = c0; c.globalAlpha = a; if (k === 'o') Art.oval(c, x, y, rx, ry, col, null, 0, rot); else if (k === 's') Art.star(c, x, y, rx, col, 5, null, 0.45, rot); else if (k === 'k') { Art.kalpYol(c, x, y, rx); c.fillStyle = col; c.fill(); } else { c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = col; c.fillRect(-rx, -ry, rx * 2, ry * 2); c.restore(); } c.globalAlpha = 1; },
  kare(o, key, x, y, box, f, z = {}) { const c = c0; c.save(); c.translate(x, y); if (z.rot) c.rotate(z.rot); if (z.face < 0) c.scale(-1, 1); f(c); c.restore(); },
  glow() {}, end() { c0.restore(); },
};

/* ---------- Pixi ---------- */
const GOK = { ruzgar: 12, tatli: 8, firtina: 12, tepe: 12, kule: 8, gok: 4, kasaba: 4, pazar: 4, bambu: 4, orman: 6 };      // gökyüzünün saniyedeki yenilenmesi: bulutlu olanlar sık, yıldızlılar seyrek, diğerleri yalnız yürüyünce
let r = null, stage, root, tus, pool = [], n = 0, texs = new Map(), frame = 0, budget = 0, lastW = null, shapes = null, cvs, upl = 0;
const mk = (w, h) => { const k = document.createElement('canvas'); k.width = Math.max(1, w); k.height = Math.max(1, h); return k; };
const tex = k => { const t = new PX.Texture({ source: new PX.CanvasSource({ resource: k, resolution: 1 }) }); t.source.autoGarbageCollect = false; return t; };
function shape(f) { const k = mk(128, 128), c = k.getContext('2d'); c.translate(64, 64); f(c); return tex(k); }
let son = new WeakMap(), katlar = null, isI = {}, cag = 0;

/* Sayfalar: hiç değişmeyen küçük resimler 1024x1024'lük ortak sayfalara yan yana konur, ekran kartı resim değiştirmeden çizer. Büyükler tek başına durur.
   Karakter kareleri ('~') bölüm değişince de kaldığı için ayrı sayfalardadır. */
let sayfa = []; const SB = 1024;
const kaynak = (w, h) => new PX.TextureSource({ width: w, height: h, resolution: 1, format: 'rgba8unorm', autoGarbageCollect: false });
function yer(e, id) {
  const p = Tarif.kenar(e.w, e.h), W = e.w + p * 2, H = e.h + p * 2, grup = id[0] === '~'; let s, q = null;
  if (!p) s = { src: kaynak(e.w, e.h), w: e.w, h: e.h, tek: true, n: 0 }, sayfa.push(s), q = { x: 0, y: 0 };
  else {
    for (s of sayfa) if (!s.tek && s.grup === grup && (q = sigdir(s, W, H))) break;
    if (!q) { s = { src: kaynak(SB, SB), w: SB, h: SB, grup, n: 0, raf: [], bos: [], y: 0 }; sayfa.push(s); q = sigdir(s, W, H); }
  }
  s.n++; Object.assign(e, { s, q, p, t: new PX.Texture({ source: s.src, frame: new PX.Rectangle(q.x + p, q.y + p, e.w, e.h) }) });
}
function sigdir(s, W, H) {                                  // önce silinenlerin yeri, sonra raflar
  let i = s.bos.findIndex(q => q.w >= W && q.h >= H && q.w * q.h < W * H * 1.5); if (i >= 0) return s.bos.splice(i, 1)[0];
  let f = s.raf.find(f => f.h >= H && f.h <= H * 1.3 && f.x + W <= SB); if (!f) { if (s.y + H > SB) return null; s.raf.push(f = { x: 0, y: s.y, h: H }); s.y += H; }
  const q = { x: f.x, y: f.y, w: W, h: H }; f.x += W; return q;
}
/* resmi ekran kartındaki yerine koyar. carp: saydamlık yüklenirken çarpılsın mı (tuvalde evet) */
function koy(e, img, carp) {
  const T = r.texture, g = r.gl; T.bindSource(e.s.src, 0); T._activateLocation(0); if (T._premultiplyAlpha !== carp) { T._premultiplyAlpha = carp; g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, carp); }
  g.texSubImage2D(g.TEXTURE_2D, 0, e.q.x, e.q.y, g.RGBA, g.UNSIGNED_BYTE, img); upl += e.w * e.h;
}
function kill(e) {
  if (!e.s) { e.t.destroy(true); e.k.width = e.k.height = 0; return; }
  const s = e.s; if (s.tek) { e.t.destroy(true); sayfa.splice(sayfa.indexOf(s), 1); return; }
  e.t.destroy(false); if (--s.n) s.bos.push(e.q); else { s.raf = []; s.bos = []; s.y = 0; }
}
function sil(id) { const e = texs.get(id); if (e) { kill(e); texs.delete(id); } }
function clear(kalici) {
  for (const id of [...texs.keys()]) if (!kalici || id[0] !== '~') sil(id);
  sayfa = sayfa.filter(s => s.n || (s.src.destroy(), false)); son = new WeakMap(); katlar = null; cag++; for (const q of gelen.values()) q.resim.close(); gelen.clear(); istenen.clear(); beklenen.clear(); yok.clear(); tarifW = null;
}
/* renk yazısı bir kez sayıya çevrilir, renk değişmediyse Pixi'ye dokunulmaz */
const renkler = new Map(), renk = q => { let v = renkler.get(q); if (v === undefined) renkler.set(q, v = new PX.Color(q).toNumber()); return v; };
function boya(s, col) { if (s.boyasi !== col) { s.boyasi = col; s.tint = col === null ? 0xffffff : renk(col); } }
function sprite() { let s = pool[n]; if (!s) { s = pool[n] = new PX.Sprite(shapes.o); root.addChild(s); } n++; s.visible = true; s.alpha = 1; s.rotation = 0; s.blendMode = 'normal'; s.anchor.set(0); return s; }

/* Süre sınırı: bir karede çizime 4 ms'den çok harcanmaz; acelesi olmayan çizimler sonraki karelere kalır, nesne o arada bir önceki resmini gösterir */
const SINIR = 4; let harc = 0, yeniK = 0; const simdi = () => performance.now(), dolu = () => harc >= SINIR || yeniK >= 8;
function olc(t0, f, id, alan, yeni) { const ms = simdi() - t0; harc += ms; if (yeni) yeniK++; if (GL.olc) GL.olc(f, alan, ms); const O = window.Olcer; if (O && O.acik) O.ol(ms > 2 ? 'çizim ' + ((String(f).match(/A\.\w+/) || [id.replace(/[~#]?o?[\d.|/,-].*/, '') || 'döngü'])[0]) : 'çizim', ms); }

const meas = mk(4, 4), mc = meas.getContext('2d', { willReadFrequently: true }), ck = mk(1, 1), cc = ck.getContext('2d');
/* hiç değişmeyen resim: ortak tuvalde bir kez çizilir, sayfasına konur */
function sabit(id, x, y, box, res, f, auto) {
  const t0 = simdi(), b = auto ? Tarif.kirp(meas, mc, x, y, box, f) : box, e = { b, w: Math.max(1, Math.ceil((b[2] - b[0]) * res)), h: Math.max(1, Math.ceil((b[3] - b[1]) * res)), res, dn: 0, son: frame, seen: frame }; yer(e, id);
  ck.width = e.w + e.p * 2; ck.height = e.h + e.p * 2; cc.setTransform(res, 0, 0, res, e.p - (x + b[0]) * res, e.p - (y + b[1]) * res); f(cc); koy(e, ck, true); texs.set(id, e); olc(t0, f, id, e.w * e.h, true); return e;
}

/* Ressam: değişmeyen resimleri ayrı işlemci kolunda önceden çizer. Desteklenmiyorsa ya da renkleri yanlış geliyorsa aynı işler boş karelerde burada yapılır */
let ressam = null, carpB = false, ucan = 0, belle = 0, cagri = 0; const usts = new Map(), beklenen = new Map(), yok = new Set(); const gelen = new Map(), istenen = new Map(); let tarifW = null;
function ressamKur() {
  if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined' || !OffscreenCanvas.prototype.transferToImageBitmap || new URLSearchParams(location.search).has('ressamsiz')) return;
  try {
    const z = new Worker('ressam.js?v=' + SURUM); z.onerror = e => { GL.ressamHata = e.message || 'açılmadı'; ressam = null; ucan = 0; istenen.clear(); };
    z.onmessage = ({ data: d }) => {
      if (d.deneme) { const k = dene(d.deneme); d.deneme.close(); if (k === null) { GL.ressamHata = 'renkler yanlış'; z.terminate(); } else { carpB = k; ressam = z; tarifW = null; } return; }
      ucan = Math.max(0, ucan - 1); if (istenen.get(d.id) !== d.cag) { if (d.resim) d.resim.close(); return; }
      if (d.resim && GL.on && (d.res === q || d.res === q * 0.6)) { istenen.delete(d.id); gelen.set(d.id, d); } else { if (d.resim) d.resim.close(); istenen.set(d.id, -1); if (d.hata) GL.ressamHata = d.hata; }      // -1: çizilecek bir şey yok, yeniden istenmez
    };
  } catch (e) { GL.ressamHata = String(e.message || e); }
}
/* yarı saydam deneme resmini ekran kartına koyup geri okur: doğru yükleme ayarını bulur, bulamazsa null */
function dene(b) {
  const g = document.createElement('canvas').getContext('webgl2') || document.createElement('canvas').getContext('webgl'); if (!g) return null; let iyi = null; const o = new Uint8Array(4), yak = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 6);
  for (const carp of [false, true]) {
    const t = g.createTexture(), f = g.createFramebuffer(); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, carp); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 8, 8, 0, g.RGBA, g.UNSIGNED_BYTE, null); g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, g.RGBA, g.UNSIGNED_BYTE, b);
    g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); g.readPixels(2, 1, 1, 1, g.RGBA, g.UNSIGNED_BYTE, o); const ust = yak([...o], [128, 0, 0, 128]); g.readPixels(2, 6, 1, 1, g.RGBA, g.UNSIGNED_BYTE, o);
    if (ust && yak([...o], [0, 0, 128, 128])) { iyi = carp; break; }
  }
  const x = g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); return iyi;
}
function al(id, d) {                                        // ressamdan gelen resmi yerine koyar
  gelen.delete(id); const t0 = simdi(), b = d.b, e = { b, w: Math.max(1, Math.ceil((b[2] - b[0]) * d.res)), h: Math.max(1, Math.ceil((b[3] - b[1]) * d.res)), res: d.res, dn: 0, son: frame, seen: frame }; yer(e, id); koy(e, d.resim, carpB); d.resim.close(); texs.set(id, e); if (!d.serbest && d.ad !== 'sus') { e.x = d.x; e.y = d.y; }
  const ms = simdi() - t0; harc += ms; const O = window.Olcer; if (O && O.acik) O.ol('hazır resim', ms); return e;
}
/* gelen resimler: karede süre sınırı kadar, büyüklerden bir tane */
function topla() { for (const [id, d] of gelen) { if (texs.has(id)) { gelen.delete(id); d.resim.close(); continue; } const e = al(id, d); if (e.s.tek || dolu()) break; } }
/* resim belleği sınırı aşarsa en uzun süredir görünmeyenler silinir: önce tek duranlar, yetmezse bütün bir sayfa */
function bellek() {
  let px = 0; const alt = GL.sinir * 262144 * 0.8; for (const s of sayfa) px += s.w * s.h; for (const e of texs.values()) if (!e.s) px += e.w * e.h;
  if (px > GL.sinir * 262144) {
    const eski = px > GL.sinir * 262144 * 1.3 ? 4 : 60;
    for (const [id, e] of [...texs].filter(([, e]) => (!e.s || e.s.tek) && frame - e.seen > eski).sort((a, b) => a[1].seen - b[1].seen)) { if (px <= alt) break; px -= e.w * e.h; sil(id); }
    if (px > alt) { for (const s of sayfa) s.seen = -1; for (const e of texs.values()) if (e.s) e.s.seen = Math.max(e.s.seen, e.seen); for (const s of sayfa.filter(s => !s.tek && frame - s.seen > eski).sort((a, b) => a.seen - b.seen)) { if (px <= alt) break; for (const [id, e] of [...texs]) if (e.s === s) sil(id); s.src.destroy(); sayfa.splice(sayfa.indexOf(s), 1); px -= s.w * s.h; } }
  }
  belle = px; GL.stats = { doku: texs.size, sayfa: sayfa.length, dokuMB: +(px * 4 / 1048576).toFixed(1), sprite: n, cagri, yuklemeMB: +(upl * 4 / 1048576).toFixed(2), ressam: !!ressam };
}
/* id: doku kimliği, res: çözünürlük, dn: yeniden çizilme numarası (aynıysa doku olduğu gibi kullanılır) */
function put(id, x, y, box, res, dn, f, auto, acil) {
  let e = texs.get(id);
  if (dn === 0) { if (e && !e.s) { box = e.b; auto = false; sil(id); e = null; } if (!e) { const d = gelen.get(id); e = d ? al(id, d) : sabit(id, x, y, box, res, f, auto); } e.seen = frame; const s = sprite(); boya(s, null); s.texture = e.t; s.position.set(x + e.b[0], y + e.b[1]); s.scale.set(1 / e.res); return s; }
  if (e && e.s) { box = e.b; auto = false; sil(id); e = null; }      // sabit resim hareketlendi: kendi tuvaline geçer
  if (!e) { const b = auto ? Tarif.kirp(meas, mc, x, y, box, f) : box, k = mk(Math.ceil((b[2] - b[0]) * res), Math.ceil((b[3] - b[1]) * res)); e = { b, k, w: k.width, h: k.height, c: k.getContext('2d'), t: tex(k), dn: null, res }; texs.set(id, e); }
  /* her yenileme ekran kartına yükleme demek, en pahalı iş bu: bir nesne iki karede birden sık yenilenmez, acelesi olmayanlar kare başına 2 olmak üzere sıraya girer */
  if (e.dn === null || !GL.don && e.dn !== dn && (dn === frame || frame - e.seen > 1 || frame - e.son > 1 && (acil || !dolu() && budget-- > 0))) {
    const t0 = simdi(), c = e.c; if (e.dn !== null) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, e.w, e.h); }
    c.setTransform(e.res, 0, 0, e.res, -(x + e.b[0]) * e.res, -(y + e.b[1]) * e.res); c.globalAlpha = 1; f(c); if (e.dn !== null) e.t.source.update(); e.dn = dn; e.son = frame; upl += e.w * e.h; olc(t0, f, id, e.w * e.h);
  }
  e.seen = frame; const s = sprite(); boya(s, null); s.texture = e.t; s.position.set(x + e.b[0], y + e.b[1]); s.scale.set(1 / e.res); return s;
}
GL.pixi = {
  begin(c, o) {
    if (GL.kademe) o = { ...o, q: o.q * 0.7, dpr: Math.min(o.dpr, 1.35) };
    if (o.q !== q) clear(); else if (o.w !== lastW) clear(true); lastW = o.w;
    cam = o.cam; T = o.T; sc = o.sc; q = o.q; VW = o.VW; VH = o.VH; n = 0; frame++; upl = 0; budget = 2; harc = yeniK = 0; topla();
    if (o.W !== r.screen.width || o.H !== r.screen.height || o.dpr !== r.resolution) r.resize(o.W, o.H, o.dpr);
    root.scale.set(sc); root.position.set(0);
  },
  shake(x, y) { this.sx = x; this.sy = y; },
  world() { this.back = n; root.position.set(0); },
  screen(id, res, f, fps) { const s = put(id, 0, 0, [0, 0, VW, VH], q * res, fps ? Math.floor(T * fps) : frame, f, false, true); s.position.set(cam.x - (this.sx || 0), cam.y - (this.sy || 0)); },
  /* fon: gökyüzü saniyede 15 kez çizilir. Dağ, tepe, ev katmanları ekrandan geniş çizilip kendi hızında kaydırılır, kenarı görünecekken yenilenir.
     f(c, en, kamera): Art.backdrop. gizli: odalarda fon neredeyse hiç görünmez, tek parça ve seyrek çizilir */
  fon(f, th, gizli) {
    const X = cam.x - (this.sx || 0), Y = cam.y - (this.sy || 0), A = Art, M = 120;
    const kat = (id, par, m, hz, ciz) => {
      const e = texs.get(id), dn = hz ? Math.floor(T * hz) : 1, kay = e ? (e.x - cam.x) * par : 0, yeni = !e || e.dn !== dn && frame - e.son > 2 || Math.abs(kay) > m, s = put(id, 0, 0, [0, 0, VW + m * 2, VH], q * 0.6, yeni ? frame : e.dn, ciz), z = texs.get(id);
      if (yeni) { z.x = cam.x; z.dn = dn; } s.position.set(X - m + (yeni ? 0 : kay), Y);
    };
    if (gizli) return kat('gok', 0.17, 60, 0, c => f(c, VW + 120, cam.x));
    if (!katlar) { A.katlar = katlar = []; f(mc, VW, 0); A.katlar = null; }
    const g = texs.get('gok0'), hz = GOK[th] || 0, dn = hz ? Math.floor(T * hz) : 1, yeni = !g || g.dn !== dn && frame - g.son > 2 || Math.abs(g.x - cam.x) > (hz ? 1e9 : 60), s = put('gok0', 0, 0, [0, 0, VW, VH], q * 0.6, yeni ? frame : g.dn, c => A.katCiz(c, 0, c => f(c, VW, cam.x))), z = texs.get('gok0');
    if (yeni) { z.dn = dn; z.x = cam.x; } s.position.set(X, Y);
    for (const p of katlar) {
      if (p === 0.12 && (th === 'ruzgar' || th === 'gol')) { kat('gok' + p, p, M, th === 'ruzgar' ? 15 : 8, c => A.katCiz(c, p, c => f(c, VW + M * 2, cam.x - M / p))); continue; }      // kıpırdayan katman
      const o = cam.x * p, k = Math.round(o / (M * 2)), y = k + (o > k * M * 2 ? 1 : -1), id = 'gok' + p + '|'; const s = put(id + k, 0, 0, [0, 0, VW + M * 2, VH], q * 0.6, 0, c => A.katCiz(c, p, c => f(c, VW + M * 2, (k * 2 - 1) * M / p))); s.position.set(s.x + X - M + k * M * 2 - o, s.y + Y);
      if (!(frame & 7) && this.bosta()) this.onden(id + y, 'fon', null, [th, VW + M * 2, VH, (y * 2 - 1) * M / p, p], 0.6);
    }
  },
  /* kısa döngü: nesnenin n karesi bir kez çizilir, ileri geri oynatılır. durum değişince yeni kareler çizilir */
  dongu(o, x, y, box, n, hz, durum, f, ortak) {             // ortak: aynı görünen nesneler aynı resimleri kullanır, sıraları kayık olur
    const i = n > 1 ? (Math.floor(T * hz) + (ortak ? +idOf(o).slice(1) * 5 : 0)) % (n * 2 - 2) : 0, j = i < n ? i : n * 2 - 2 - i, k = '#' + (ortak || idOf(o)) + '|' + durum + '|'; let id = k + j;
    if (!texs.has(id)) { const eski = son.get(o); if (dolu() && eski && eski.startsWith(k) && texs.has(eski)) id = eski; } son.set(o, id); put(id, x, y, box, q, 0, c => f(c, 1 + j / hz), n < 2);
  },
  /* yeri her karede kayar, resmi en çok saniyede GL.hiz kez yenilenir; ekrana yeni giren nesne bayat görünmez */
  live(o, x, y, box, fps, f, auto = true) { const id = idOf(o), ph = (id.charCodeAt(id.length - 1) % 7) / 7; const hz = Math.min(fps, GL.hiz); put(id, x, y, box, q, hz ? Math.floor(T * hz + ph) : 0, f, auto, fps >= 60); },
  view(id, res, fps, f) { const e = texs.get(id), m = 90, dn = fps >= 60 ? frame : Math.floor(T * fps); if (!e || e.dn !== dn && frame - e.son > 1 || frame - e.seen > 1 || Math.abs(e.x - cam.x) > m || Math.abs(e.y - cam.y) > m) { put(id, cam.x, cam.y, [-m, -m, VW + m, VH + m], q * res, frame, f); const z = texs.get(id); z.dn = dn; z.x = cam.x; z.y = cam.y; } else put(id, e.x, e.y, null, 0, e.dn, f); },
  /* saklanan kare: aynı anahtar hep aynı resimdir, bir kez yüklenir. Bir karede en çok 3 yeni resim çizilir, sırası gelmeyen nesne bir önceki resmini gösterir */
  /* eksik kareyi ressam çizer, en çok 5 kare beklenir; o arada nesne bir önceki resmiyle durur */
  eksik(id) { return !!ressam && !texs.has(id); },
  kare(o, key, x, y, box, f, z = {}, iste) {
    let id = '~' + key; if (!texs.has(id)) { const eski = son.get(o); if (eski && texs.has(eski)) { if (iste && ressam && !gelen.has(id)) { let b = beklenen.get(id); if (b === undefined && ucan < 6) { iste(); beklenen.set(id, b = frame); } if (b !== undefined && frame - b < 5) id = eski; } if (dolu()) id = eski; } if (id !== eski) beklenen.delete(id); } son.set(o, id);
    const s = put(id, 0, 0, box, q, 0, f), e = texs.get(id), g = e.b[2] - e.b[0], h = e.b[3] - e.b[1], y0 = z.face < 0 ? -1 : 1;
    s.anchor.set(-e.b[0] / g, -e.b[1] / h); s.position.set(x, y); s.rotation = z.rot || 0; s.scale.set(y0 / e.res * (z.boy || 1), (z.boy || 1) / e.res); if (z.alpha !== undefined) s.alpha = z.alpha;
  },
  /* menüde ve sahnelerde, oyun başlamadan karakter karelerini hazırlar. sira: onden() çağıran işlevler */
  isit(o, sira) {
    if (GL.kademe) o = o * 0.7; if (o !== q) { clear(); q = o; } if (isI.sira !== sira) isI = { sira, i: 0 }; n = 0; frame++; upl = 0; harc = yeniK = 0; topla();
    for (let k = 0; isI.i < sira.length && k < 6; k++) { if (ressam ? ucan >= 4 || gelen.size > 5 : k >= 2 || dolu()) break; sira[isI.i++](); }
  },
  /* işe yer var mı: sıra dolu değil, resim belleği bitmemiş */
  bosta() { return GL.on && ucan < 2 && gelen.size < 3 && !(ressam ? 0 : harc || frame % 6) && belle < GL.sinir * 0.8 * 262144; },
  /* yakında görünecek resmi önceden ister. ad, a: Tarif adı ve değerleri. w yoksa bölümden bağımsızdır. İş verildiyse true */
  onden(id, ad, w, a, olcek = 1) {
    const e = texs.get(id); if (e) { e.seen = frame; return false; } if (gelen.has(id) || istenen.has(id)) return false;
    if (ressam) { if (w && tarifW !== w) { tarifW = w; ressam.postMessage({ ...w.ilk, cag }); } ressam.postMessage({ id, ad, a, cag, res: q * olcek, serbest: !w }); istenen.set(id, cag); ucan++; return true; }
    const t = Tarif[ad](w, ...a); if (t) sabit(id, t.x, t.y, t.box, q * olcek, t.f, t.auto); else istenen.set(id, -1); return true;
  },
  /* düğme ve sayaç parçaları: her parça yalnız iz'i değişince çizilir, ekran boyu saydam katman gerekmez. x, y, w, h ekran noktası */
  ust(id, x, y, w, h, iz, f) {
    const o = r.resolution; let e = usts.get(id); if (e && (e.w !== w || e.h !== h || e.o !== o)) { e.s.destroy(); e.t.destroy(true); e = null; }
    if (!e) { const k = mk(Math.ceil(w * o), Math.ceil(h * o)); e = { k, c: k.getContext('2d'), t: tex(k), w, h, o, iz: null }; e.s = new PX.Sprite(e.t); e.s.scale.set(1 / o); tus.addChild(e.s); usts.set(id, e); }
    x = Math.round(x * o) / o; y = Math.round(y * o) / o; if (e.iz !== iz) { const c = e.c; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, e.k.width, e.k.height); c.setTransform(o, 0, 0, o, -x * o, -y * o); c.globalAlpha = 1; f(c); e.t.source.update(); e.iz = iz; upl += e.k.width * e.k.height; } e.s.position.set(x, y); e.var = true;
  },
  stamp(key, x, y, rot, box, f, auto) { const s = put(key, 0, 0, box, q, 0, f, auto), e = texs.get(key); s.anchor.set(-e.b[0] / (e.b[2] - e.b[0]), -e.b[1] / (e.b[3] - e.b[1])); s.position.set(x, y); s.rotation = rot; },
  zemin(w, x0, x1) {                                         // zemin 512'lik parçalar hâlinde bir kez çizilir
    for (let i = Math.floor(x0 / 512); i <= Math.floor(x1 / 512); i++) { const id = 'z' + i, e = texs.get(id); if (e) e.y > cam.y + VH + 20 || e.y + e.h / e.res < cam.y - 20 ? e.seen = frame : put(id, e.x, e.y, null, q, 0); else if (!yok.has(i)) { const t = Tarif.zemin(w, i); if (t) { put(id, t.x, t.y, t.box, q, 0, t.f); const z = texs.get(id); z.x = t.x; z.y = t.y; } else yok.add(i); } }
  },
  /* tarifli sabit resim: ilk çizimden sonra tarif yeniden kurulmaz */
  sabit(id, ad, w, a, b) { const e = texs.get(id); if (e && e.s && e.x !== undefined) return void put(id, e.x, e.y, null, q, 0); const t = Tarif[ad](w, a, b); put(id, t.x, t.y, t.box, q, 0, t.f, t.auto); const z = texs.get(id); z.x = t.x; z.y = t.y; },
  dot(k, x, y, rx, ry, col, a = 1, rot = 0) { if (a <= 0 || rx <= 0) return; const s = sprite(); s.texture = shapes[k]; s.anchor.set(0.5); s.position.set(x, y); s.scale.set(rx / 60, ry / 60); boya(s, col); s.alpha = a; s.rotation = rot; },
  glow(x, y, rad, col, a) { const s = sprite(); s.texture = shapes.g; s.anchor.set(0.5); s.position.set(x, y); s.scale.set(rad / 64); boya(s, col); s.alpha = a; s.blendMode = 'add'; },
  end() {
    for (let i = n; i < pool.length && pool[i].visible; i++) pool[i].visible = false;
    for (const e of usts.values()) { e.s.visible = !!e.var; e.var = false; }
    root.position.set((-cam.x + (this.sx || 0)) * sc, (-cam.y + (this.sy || 0)) * sc); this.sx = this.sy = 0; const t0 = simdi(); cagri = 0; r.render(stage); const O = window.Olcer; if (O && O.acik) O.ol('ekran', simdi() - t0);
    if (frame % 15 === 0) bellek();
  },
};
/* zayıf telefon: üst üste iki kez 3 saniye 50 karenin (ya da bir kez 40'ın) altında kalan çizim yolu bırakılıp sıradaki denenir (0 tam, 1 hafif: düşük çözünürlük, 2 düz Canvas).
   Üçü de yetmezse en hızlısında kalınır; fark %10'dan azsa güzel olanı seçilir (ör. pil tasarrufunda her yol 30 karedir). */
let sure = 0, kare = 0, bekle = 0, kotu = 0; GL.auto = true; GL.kademe = 0; GL.olcum = [];
GL.sec = m => { const en = Math.max(...m); return m.findIndex(f => f >= en * 0.9); };
GL.gec = k => { GL.kademe = k; GL.on = k < 2; GL.hiz = k ? 20 : 30; GL.why = k ? 'yavaş: ' + GL.olcum.map(f => f.toFixed(0)).join('/') + ' kare' : ''; GL.show(GL.on); clear(); bekle = 1; sure = kare = 0; };
GL.tempo = dt => {
  if (!GL.auto || !r || GL.koptu || GL.olcum.length > 2 || dt <= 0 || dt > 0.4) return; if ((bekle -= dt) > 0) return; sure += dt; kare++; if (sure < 3) return;
  const fps = kare / sure; sure = kare = 0; if (fps >= 50) { kotu = 0; return; } if (++kotu < 2 && fps >= 40) return; kotu = 0; GL.olcum.push(fps); GL.gec(GL.olcum.length < 3 ? GL.olcum.length : GL.sec(GL.olcum));
};
GL.show = v => { if (cvs) cvs.style.visibility = v ? 'visible' : 'hidden'; };
GL.reset = clear; GL.dokum = () => { const Y = {}; for (const s of sayfa) if (!s.tek) (Y['sayfa' + (s.grup ? '~' : '')] ??= [0, 0], Y['sayfa' + (s.grup ? '~' : '')][0]++, Y['sayfa' + (s.grup ? '~' : '')][1] += 4); for (const [id, e] of texs) if (!e.s || e.s.tek) { const k = (e.s ? '' : '*') + id.replace(/[\d.|/#-].*/, ''); (Y[k] ??= [0, 0])[0]++; Y[k][1] += e.w * e.h / 262144; } return Object.entries(Y).sort((a, b) => b[1][1] - a[1][1]).map(([k, v]) => `${k} ${v[0]} adet ${v[1].toFixed(1)} MB`).join(', '); };      // * hareketli
GL.init = async () => {
  if (new URLSearchParams(location.search).has('duz')) { GL.why = 'adreste ?duz var'; return; }
  try {
    if (!PX) throw new Error('pixi yüklenmedi'); cvs = document.getElementById('g'); const z = new PX.WebGLRenderer();
    await z.init({ canvas: cvs, width: innerWidth, height: innerHeight, resolution: Math.min(2, devicePixelRatio || 1), antialias: false, background: '#1b2340', powerPreference: 'high-performance' });
    stage = new PX.Container(); root = new PX.Container(); tus = new PX.Container(); stage.addChild(root, tus); r = z; if (window.Olcer && Olcer.acik) { const g = z.gl, f = g.drawElements; g.drawElements = function (...a) { cagri++; return f.apply(g, a); }; }
    shapes = { o: shape(c => { c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, 60, 0, TAU); c.fill(); }), s: shape(c => Art.star(c, 0, 0, 60, '#fff', 5, null, 0.45, 0)), r: shape(c => { c.fillStyle = '#fff'; c.fillRect(-60, -60, 120, 120); }),
      k: shape(c => { Art.kalpYol(c, 0, 0, 42); c.fillStyle = '#fff'; c.fill(); }),
      g: shape(c => { const g = c.createRadialGradient(0, 0, 0, 0, 0, 64); g.addColorStop(0, '#fff'); g.addColorStop(0.35, '#ffffff66'); g.addColorStop(1, '#fff0'); c.fillStyle = g; c.fillRect(-64, -64, 128, 128); }) };
    cvs.addEventListener('webglcontextlost', () => { GL.on = false; GL.koptu = true; GL.show(false); GL.why = 'ekran kartı bağlantısı koptu'; });      // düz çizimle devam
    cvs.addEventListener('webglcontextrestored', () => { clear(); GL.koptu = false; if (GL.kademe < 2) { GL.on = true; GL.why = ''; } });
    for (const [k, b] of [['o', 'normal'], ['g', 'add'], ['s', 'normal'], ['r', 'normal']]) { const s = sprite(); s.texture = shapes[k]; s.blendMode = b; } r.render(stage); n = 0;      // ısınma: ilk bölümde takılmasın
    GL.on = true; ressamKur();
  } catch (e) { GL.why = String(e && e.message || e); r = null; }
};
})();
