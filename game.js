// Ekranlar, dokunmatik tuşlar, kamera ve ana döngü. Kurallar engine.js içinde.
(function () {
'use strict';
const A = Art, E = Engine, DT = 1 / 60, VH = 470;         // VH: ekranda görünen dünya yüksekliği
const cv = document.getElementById('c'), c0 = cv.getContext('2d'), dk = document.getElementById('d'), safeEl = document.getElementById('safe');
const DENE = new URLSearchParams(location.search).has('dene'), KEY = 'karateci-tavsan' + (DENE ? '-dene' : '');      // ?dene: her şeyi açık, ayrı kayıtlı deneme
let save = { belt: 0, gold: {}, mute: false, havuc: 0, up: {}, bow: 0, bows: {}, done: null, album: {}, kurtar: 0, fit: 0 };   // album: Şahsenem'in kurtarıldığı kıyafetler, kurtar: kaç kez, fit: sıradaki kıyafet; havuc: birikmiş havuç, up: öğrenilen hareketler, done: biten bölümler
try { save = Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
if (DENE && save.done) E.levels.forEach((f, i) => { save.done[i + 1] = 1; });      // sonradan eklenen bölümler de açık
if (DENE && !save.done) { save.done = Object.fromEntries(E.levels.map((f, i) => [i + 1, 1])); save.belt = 7; save.havuc = 900; save.kurtar = 1; for (let i = 0; i < Scenes.FITS; i++) save.album[i] = 1; }
if (!save.done) { save.done = {}; for (let i = 1; i <= Math.min(2, save.belt); i++) save.done[i] = 1; }              // v0.2 kaydından devam
const S = Scenes, LV = E.levels.map(f => { const { no, theme, belt } = f(); return { no, theme, belt }; });
const starN = () => LV.filter(L => L.no > 2 && L.no < 10 && save.done[L.no]).length, before = no => no > 1 ? LV[no - 2].belt : 0;
const BOW = [['#ff5f9a', 0], ['#9b6be0', 40], ['#4aa8f0', 40], ['#ffd23f', 40], ['#4fc79a', 40], [null, 120]];       // kurdele renkleri; sonuncu gökkuşağı
const WEAR = { gi: [0, 80, 120, 150, 200], hat: [0, 60, 80, 100, 180], back: [0, 90, 120, 200] };                    // dolaptaki giysilerin havuç fiyatı; 0 = çıkar
save.look = Object.assign({ gi: 0, hat: 0, back: 0 }, save.look); save.wear = save.wear || {}; A.look = save.look;
const open = no => no === 1 || !!save.done[no] || !!save.done[no - 1];                                              // bölümler oynadıkça açılır
const bowCol = i => BOW[i][0] || `hsl(${T * 90 % 360},85%,64%)`; A.bowCol = () => bowCol(save.bow);
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };
let c = c0, W, H, dpr, sc, VW, ins = { l: 0, r: 0, t: 0, b: 0 }, scr = 'menu', w = null, lvl = 0, paused = false, T = 0, acc = 0, last = 0;
let cam = { x: 0, y: 0 }, ear = 0, earV = 0, ph = 0, parts = [], shake = 0, px = 0, py = 0, pose = 'dur', hint = null, hintT = 0, winSaid = false, btns = [], stop = 0, paid = 0, noT = 0;
const canBuy = () => E.MOVES.some(m => !save.up[m.id] && !(m.abla && !save.done[15]) && save.havuc >= m.price);

function size() {
  const r = cv.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height); dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); sc = H / VH; VW = W / sc;
  const s = getComputedStyle(safeEl); ins = { l: parseFloat(s.paddingLeft) || 0, r: parseFloat(s.paddingRight) || 0, t: parseFloat(s.paddingTop) || 0, b: parseFloat(s.paddingBottom) || 0 };
}
addEventListener('resize', size); addEventListener('orientationchange', () => setTimeout(size, 250)); size();
const portrait = () => H > W;

/* ---------- girdi ---------- */
const keys = {}, touch = { l: 0, r: 0, j: 0, k: 0 }, latch = { j: 0, k: 0 }, ignore = new Set();
function pads() {
  const u = Math.max(58, Math.min(104, Math.min(W, H) * 0.21)), b = H - ins.b - u * 0.72;
  return { u, l: [ins.l + u * 0.78, b], r: [ins.l + u * 2.02, b], j: [W - ins.r - u * 0.78, b], k: [W - ins.r - u * 2.06, b - u * 0.1] };
}
const live = () => scr === 'oyun' && !paused && w.mode === 'play' && !portrait();
function hit(x, y) { return btns.find(b => Math.abs(x - b.x) < b.w / 2 + 6 && Math.abs(y - b.y) < b.h / 2 + 6); }
function readTouches(e) {
  const p = pads(), n = { l: 0, r: 0, j: 0, k: 0 };
  if (live()) for (const t of e.touches) {
    if (ignore.has(t.identifier)) continue;
    const x = t.clientX, y = t.clientY;
    if (x < W * 0.45) n[x < (p.l[0] + p.r[0]) / 2 ? 'l' : 'r'] = 1;
    else if (x > W * 0.52) n[Math.hypot(x - p.j[0], y - p.j[1]) <= Math.hypot(x - p.k[0], y - p.k[1]) ? 'j' : 'k'] = 1;
  }
  for (const q of ['j', 'k']) if (n[q] && !touch[q]) latch[q] = 1;
  Object.assign(touch, n);
}
function tap(x, y) { Sound.unlock(); if (portrait()) return; const b = hit(x, y); if (b) { Sound.FX.tap(); b.go(); } else if (scr === 'sahne' && show.t > 0.35) nextPanel(); }
dk.addEventListener('touchstart', e => { e.preventDefault(); Sound.unlock(); for (const t of e.changedTouches) if (hit(t.clientX, t.clientY)) ignore.add(t.identifier); readTouches(e); }, { passive: false });
dk.addEventListener('touchmove', e => { e.preventDefault(); readTouches(e); }, { passive: false });
dk.addEventListener('touchend', e => { e.preventDefault(); for (const t of e.changedTouches) { if (!live() || ignore.has(t.identifier)) tap(t.clientX, t.clientY); ignore.delete(t.identifier); } readTouches(e); }, { passive: false });
dk.addEventListener('touchcancel', e => { for (const t of e.changedTouches) ignore.delete(t.identifier); readTouches(e); });
dk.addEventListener('mouseup', e => tap(e.clientX, e.clientY));
for (const n of ['contextmenu', 'gesturestart', 'selectstart', 'dblclick']) document.addEventListener(n, e => e.preventDefault());
const KM = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'j', Space: 'j', KeyW: 'j', KeyX: 'k', KeyK: 'k', ShiftLeft: 'k' };
addEventListener('keydown', e => { const k = KM[e.code]; if (!k) return; e.preventDefault(); Sound.unlock(); if (!e.repeat) { keys[k] = 1; if (k in latch) latch[k] = 1; } });
addEventListener('keyup', e => { const k = KM[e.code]; if (k) keys[k] = 0; });
const clearInput = () => { for (const o of [keys, touch, latch]) for (const k in o) o[k] = 0; };
document.addEventListener('visibilitychange', () => { clearInput(); Sound.sleep(document.hidden); if (document.hidden && scr === 'oyun' && w.mode === 'play') paused = true; });
function full() {                                           // Android: tam ekran + yatay kilit. iPhone'da ana ekrana ekleyince tam ekran olur
  const d = document.documentElement; if (!document.fullscreenElement && d.requestFullscreen && matchMedia('(pointer:coarse)').matches) d.requestFullscreen().then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape')).catch(() => {});
}

/* ---------- akış ---------- */
/* hikâye sahnesi: panel panel, dokununca ya da konuşma bitince ilerler */
let show = null, lockT = 0, lockI = -1, lost = null;        // lost: darbeyle düşen havuç sayısı, sayacın yanında uçar
function play(id, end, again) { full(); if (id[0] !== 's') A.sisFit = save.fit; show = { list: S.scenes[id].filter(q => !(again && q.say === 'siyah' || q.say === 'a_7' && !(w && w.odul) || q.say === 'a_8' && !(w && w.toka))), i: -1, t: 0, end }; scr = 'sahne'; paused = false; parts = []; clearInput(); Sound.hush(); A.sceneBelt = save.belt; nextPanel(); }
function nextPanel() {
  if (++show.i >= show.list.length) return endShow(); const q = show.list[show.i]; show.t = 0; show.quiet = 0; if (show.th !== q.th) Sound.music(show.th = q.th); if (q.say === 'g_6' || q.say === 's3_3') Sound.FX.star(); Sound.list([q.say]);
}
function endShow() { const f = show.end; Sound.hush(); f(); }
function start(i, story) {
  if (story && !open(i + 1)) { lockT = 0.4; lockI = i; Sound.FX.no(); return Sound.list(['kilit']); }
  if (story && S.scenes['b' + (i + 1)] && !save.done[i + 1]) return play('b' + (i + 1), () => start(i));
  const abla = save.done[15] && !(i > 9 && i < 15); A.sisFit = abla ? giysi() : save.fit; full(); lvl = i; w = E.createWorld(E.levels[i](), save.up, { abla }); w.ilk = { bolum: i, up: { ...save.up }, abla: !!abla }; for (const d of [w.L.blocks, w.L.caves, w.L.plats]) d.forEach((o, j) => o.si = j); paid = 0; scr = 'oyun'; paused = false; parts = []; ear = earV = 0; pose = 'dur'; hint = null; winSaid = false; acc = 0; stop = 0; lost = null;
  px = w.p.x; py = w.p.y; cam.x = px - VW * 0.35; cam.y = py - VH * 0.6; clearInput(); Sound.hush(); Sound.music(w.L.theme); sozT = 0; seriler = []; if (abla) Sound.list([!sozde.ilk ? 'a_9' : SOZ.yer[i + 1] || 'a_9', ...(!sozde.ilk && SOZ.yer[i + 1] ? [SOZ.yer[i + 1]] : [])]); sozde.ilk = 1;
}
const giysi = () => save.album[save.giy] ? save.giy : +(Object.keys(save.album)[0] || 0);     // oyunda yanındayken giydiği, albümden seçilir
function giydir(i) { if (!save.album[i]) { noT = 0.4; return Sound.FX.no(); } save.giy = i; store(); Sound.FX.gold(); }
/* Şahsenem'i Kurtar: macera bir kez bitince sadece son iki bölüm, her seferinde başka kıyafet */
function kurtar() {
  if (!save.done[15]) { lockT = 0.4; lockI = 99; Sound.FX.no(); return Sound.list(['kilit']); }
  save.fit = S.nextFit(save.album, save.fit); store(); play('kacir', () => start(13));
}
function album() { menu(); scr = 'album'; Sound.say('album'); }
function rescued() {                                        // bölüm 15 kazanılınca: resim, bere, sonunda toka
  w.fit = A.sisFit; w.yeniResim = !save.album[w.fit]; save.album[w.fit] = 1; save.kurtar++;
  if (save.kurtar <= 3) { w.odul = 4 + save.kurtar; save.wear['hat' + w.odul] = 1; A.odul = w.odul - 5; A.odulHat = w.odul; }
  if (Object.keys(save.album).length === S.FITS && !save.wear.hat8) { save.wear.hat8 = 1; w.toka = true; }
  save.fit = S.nextFit(save.album, w.fit);
}
let page = save.done[15] ? 2 : save.done[10] ? 1 : 0;                                               // menü sayfası: 0 = Ay Feneri, 1 = Şahsenem
function menu() { page = save.done[15] ? 2 : save.done[10] ? 1 : 0; scr = 'menu'; w = null; paused = false; parts = []; clearInput(); Sound.hush(); Sound.music('kiraz'); }
function dojo() { menu(); scr = 'dojo'; Sound.say('dojo'); }
function dolap() { menu(); scr = 'dolap'; Sound.say('dolap'); }
function wear(slot, i) {
  const id = slot + i, price = WEAR[slot][i], neu = i && !save.wear[id];
  if (neu && price === undefined) { Sound.FX.no(); return; }                          // ödül: satılmaz, kurtararak kazanılır
  if (neu) { if (save.havuc < price) { noT = 0.4; Sound.FX.no(); return Sound.list(['az']); } save.havuc -= price; save.wear[id] = 1; Sound.FX.buy(); Sound.list(['giysi']); }
  save.look[slot] = save.look[slot] === i ? 0 : i; store();
}
function buy(m) {
  if (m.abla && !save.done[15]) { noT = 0.4; return Sound.FX.no(); }
  if (save.up[m.id]) return Sound.list([m.id]);
  if (save.havuc < m.price) { noT = 0.4; Sound.FX.no(); return Sound.list(['az']); }
  save.havuc -= m.price; save.up[m.id] = 1; store(); Sound.FX.buy(); Sound.list([m.id]);
}
function pickBow(i) {
  if (i && !save.bows[i]) { if (save.havuc < BOW[i][1]) { noT = 0.4; Sound.FX.no(); return Sound.list(['az']); } save.havuc -= BOW[i][1]; save.bows[i] = 1; Sound.FX.gold(); }
  if (save.bow !== i) { save.bow = i; Sound.list(['kurdele']); } store();
}
/* Şahsenem duruma göre konuşur. Bir gruptaki söz, öbürleri bitmeden tekrar gelmez */
const SOZ = { basla: ['a_9'], opucuk: ['a_10', 'a_o1', 'a_o2', 'a_o3'], firlat: ['a_11', 'a_c1', 'a_c2'], hurt: ['a_h1', 'a_h2', 'a_h3'], seri: ['a_s1', 'a_s2', 'a_s3'], gold: ['a_g1', 'a_g2'], bosshit: ['a_v1', 'a_v2', 'a_v3'], win: ['a_z1', 'a_z2', 'a_z3'], ninni: ['a_n1'], semsiye: ['a_n2'], kardes: ['a_k1', 'a_k2'], bekle: ['a_d1', 'a_d2', 'a_d3'], cozuldu: ['a_q1', 'a_q2', 'a_q3', 'a_q4'], yanlis: ['a_w1', 'a_w2'],
  tur: { top: 'a_p_top', kutu: 'a_p_kutu', melodi: 'a_p_melodi', ikiz: 'a_p_ikiz', topla: 'a_p_topla', tarif: 'a_p_tarif', agac: 'a_p_agac', canavar: 'a_p_canavar', ayna: 'a_p_ayna' }, yon: { r: 'a_yr', l: 'a_yl', u: 'a_yu', d: 'a_yd', i: 'a_yi' }, esya: { anahtar: 'a_e1', sus: 'a_e2' },
  yer: { 1: 'a_m1', 2: 'a_m2', 3: 'a_m3', 4: 'a_m4', 5: 'a_m5', 6: 'a_m6', 7: 'a_m7', 8: 'a_m8', 9: 'a_m9', 10: 'a_m10', 16: 'a_m16', 17: 'a_m17', 18: 'a_m18', 19: 'a_m19', 20: 'a_m20', 21: 'a_m21', 22: 'a_m22', 23: 'a_m23', 24: 'a_m24', 25: 'a_m25' }, boss: { 2: 'a_b2', 6: 'a_b6', 10: 'a_b10' } };
const sozde = {}; let sozT = 0;                             // sozde: grubun kaldığı yer, sozT: son sözden beri geçen süre
function soz(g) { const a = SOZ[g], i = sozde[g] = ((sozde[g] ?? (Math.random() * a.length | 0) - 1) + 1) % a.length; return a[i]; }
function yonSoyle() { const h = w && w.oda && w.oda.hedef; if (h) { sozT = 0; Sound.say(SOZ.yon[h.kapi ? h.yon : 'i']); } }
function soyle(e) {
  if (e.e === 'buradan') return yonSoyle(); if (e.e === 'oda' && e.tur) { sozT = 0; return Sound.say(SOZ.tur[e.tur]); } if (e.e === 'esya') { sozT = 0; return Sound.say(SOZ.esya[e.tur]); }
  const ara = { opucuk: 5, bosshit: 3, win: 0, cozuldu: 0, yanlis: 5 }[e.e] ?? 11; if (!SOZ[e.e] || e.e === 'win' && w.again === undefined || sozT < ara || Sound.current && e.e !== 'win') return;
  sozT = 0; if (e.e === 'win') return; Sound.say(soz(e.e));
}
const HINT = { ucus: 'j', ayna: 'k', yanlis: 'k', peler: 'k', salla: 'j', yaprak: 'j', ruzgar: 'j', jole: 'j', cikolata: 'j', kestane: 'k', kristal: 'k', kkapi: 'k', esne: 'k', sapla: 'k', kos: 'r', zipla: 'j', yuksek: 'j', suzul: 'j', duvar: 'j', yuvar: 'j', karate: 'k', fener: 'k', gong: 'k', catlak2: 'k', ejd: 'k', tahta: 'k', sersem: 'k' };
function puff(x, y, n, cols, v = 160, kind = 'top') { for (let i = 0; i < n && parts.length < 160; i++) { const a = Math.random() * A.TAU, s = v * (0.4 + Math.random()); parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - v * 0.4, t: 0, l: 0.45 + Math.random() * 0.4, r: 4 + Math.random() * 7, col: cols[i % cols.length], kind }); } }
const FIRST = { turp: 'turp', kostebek: 'k_1', karga: 'g_5', kont: 'n_5' };
const PR = ['aferin', 'harika', 'super'];
function handle(ev) {
  for (const e of ev) {
    if (Sound.FX[e.e] && !(e.e === 'land' && e.v < 260)) Sound.FX[e.e]();
    if (e.e === 'say') { Sound.say(e.id); if (HINT[e.id]) { hint = HINT[e.id]; hintT = 7; } }
    if (e.e === 'jump' || (e.e === 'land' && e.v > 300)) puff(e.x, e.y, 5, ['#ffffff'], 70);
    if (e.e === 'djump') puff(e.x, e.y, 9, ['#bff8ff', '#ffffff'], 110, 'yildiz');
    if (e.e === 'carrot') puff(e.x, e.y, 5, ['#ffd23f', '#ffffff'], 110, 'yildiz');
    if (e.e === 'nota') Sound.nota(e.n); if (e.e === 'oturdu') puff(e.x, e.y, 14, [A.RENK[e.renk], '#ffffff'], 220, 'yildiz'); if (e.e === 'esya' || e.e === 'kilitac') puff(e.x, e.y, 14, ['#ffd23f', '#ffffff'], 220, 'yildiz'); if (e.e === 'kulac') puff(e.x, e.y, 3, ['#dff7ff'], 60);
    if (e.e === 'cozuldu') { for (let i = 0; i < (e.tur === 'agac' ? 5 : 2); i++) puff(e.x + (i - 1) * 130, e.y - 90 - i % 2 * 60, 22, [A.RENK[i % 4], '#ffffff', A.RENK[(i + 1) % 4]], 330, 'yildiz'); shake = 6; }
    if (e.e === 'opucuk') puff(e.x, e.y, 16, ['#ff5f9a', '#ff9cc0', '#ffffff'], 210, 'kalp');
    if (w.abla) soyle(e);
    if (e.e === 'vurdu') { puff(e.x, e.y, 9, ['#ffffff', '#ffd23f'], 200, 'yildiz'); stop = 0.05; shake = 5; }
    if (e.e === 'ates') puff(e.x, e.y, 5, ['#ffffff'], 90); if (e.e === 'seker' || e.e === 'semsiye') { puff(e.x, e.y, 12, ['#ffd23f', '#ffffff'], 240, 'yildiz'); stop = 0.04; }
    if (e.e === 'kalkan') puff(e.x, e.y, 18, ['#8fdcff', '#ffffff'], 260); if (e.e === 'ninni') puff(e.x, e.y, 14, ['#c3aef5', '#ffffff', '#ffd23f'], 200, 'yildiz');
    if (e.e === 'kardes') { puff(e.x, e.y, 16, ['#ff9cc0', '#ffd23f'], 280, 'kalp'); shake = 8; } if (e.e === 'seri') { seriler = [{ n: e.n, x: e.x, y: e.y, t: 0 }]; }
    if (e.e === 'tani' && !(save.tani = save.tani || {})[e.kind]) { save.tani[e.kind] = 1; store(); const s = { misir: 'd_misir', patates: 'd_patates', ninja: 'd_ninja', sogan: 'd_sogan', balkabagi: 'd_guclu', sarimsak: 'd_sarim' }[e.kind]; if (s) Sound.say(s); }
    if (e.e === 'sersemledi') puff(e.x, e.y, 10, ['#ffffff', '#ffd23f'], 150, 'yildiz');
    if (e.e === 'dash') puff(e.x, e.y, 10, ['#bff8ff', '#ffffff'], 130);
    if (e.e === 'heli') puff(e.x, e.y, 8, ['#ffffff'], 120);
    if (e.e === 'hurt') { shake = 9; stop = 0.06; puff(e.x, e.y, 10, ['#ffffff', '#ffd23f'], 220, 'yildiz'); if (e.n) { lost = { n: e.n, t: 0 }; Sound.FX.drop(); if (!save.told) { save.told = 1; store(); Sound.say('dustu'); } } }
    if (e.e === 'gold') { puff(e.x, e.y, 18, ['#ffd23f', '#fff3a6'], 220, 'yildiz'); Sound.say('gizli'); }
    if (e.e === 'foe') { puff(e.x, e.y, 12, ['#ffffff', '#ffe3ec'], 190); stop = 0.05; shake = 5; if (e.how === 'kick') Sound.praise(PR[Math.random() * 3 | 0]); }
    if (e.e === 'lamp') { puff(e.x, e.y, 18, ['#ffd45e', '#fff3b8', '#ffb347'], 240, 'yildiz'); stop = 0.06; }
    if (e.e === 'spring') puff(e.x, e.y - 20, 8, ['#ff9cc0', '#ffffff'], 150);
    if (e.e === 'board') { puff(e.x, e.y, 14, ['#f0b877', '#c98d55'], 260, 'tahta'); shake = 9; stop = 0.07; }
    if (e.e === 'tink') puff(e.x, e.y, 6, ['#ffffff'], 130, 'yildiz');
    if (e.e === 'boom') { shake = 12; for (const d of [-40, 40]) puff(e.x + d, e.y, 7, ['#d8cbb8'], 130); }
    if (e.e === 'bosshit') { puff(e.x, e.y, 26, ['#ffffff', '#ffd23f', '#ff9cc0'], 320, 'yildiz'); shake = 14; stop = 0.12; }
    if (e.e === 'fall') Sound.praise('olsun');
    if (e.e === 'wjump') puff(e.x, e.y, 6, ['#ffffff'], 100);
    if (e.e === 'dolu') puff(w.p.x, w.p.y - 34, 10, ['#ffd23f', '#ff8a2a'], 200, 'yildiz');
    if (e.e === 'gong') { puff(e.x, e.y, 14, ['#ffd23f', '#fff3a6'], 260, 'yildiz'); shake = 7; }
    if (e.e === 'slam') { shake = 13; stop = 0.05; for (const d of [-50, -20, 20, 50]) puff(e.x + d, e.y, 4, ['#ffd23f', '#ffffff'], 170, 'yildiz'); }
    if (e.e === 'break') { puff(e.x, e.y, 26, ['#a7a4b8', '#d9a873', '#8b5f49'], 330, 'tahta'); shake = 16; stop = 0.1; }
    if (e.e === 'crumble') puff(e.x, e.y, 9, ['#d9a873', '#8b5f49'], 150, 'tahta');
    if (e.e === 'splash') puff(e.x, e.y, 14, w.L.liquid === 'cikolata' ? ['#b57a55', '#7a4630'] : ['#a9ecf5', '#ffffff'], 240);
    if (e.e === 'jole') puff(e.x, e.y, 7, ['#ffb3d6', '#ffffff'], 130);
    if (e.e === 'crystal') { puff(e.x, e.y, 18, ['#8ef0ff', '#e2fcff'], 240, 'yildiz'); stop = 0.05; }
    if (e.e === 'ride') puff(e.x, e.y - 20, 12, ['#ffffff', '#bff8ff'], 170);
    if (e.e === 'ayna') { puff(e.x, e.y, e.ok ? 24 : 12, e.ok ? ['#ffd23f', '#fff3a6', '#ffffff'] : ['#c49bff', '#ffffff'], 240, 'yildiz'); if (!e.ok) puff(w.p.x, w.p.y - 30, 10, ['#c49bff', '#ffffff'], 150); }
    if (e.e === 'puf') puff(e.x, e.y, 14, ['#c49bff', '#ffffff'], 200, 'yildiz');
    if (e.e === 'star') { puff(e.x, e.y, 30, ['#ffd23f', '#fff3a6', '#ffffff'], 330, 'yildiz'); shake = 8; stop = 0.12; }
    if (e.e === 'say' && w.boss && e.id === FIRST[w.boss.kind]) { Sound.music('boss'); if (w.abla && SOZ.boss[w.L.no]) setTimeout(() => { if (w && w.boss && w.boss.active && w.mode === 'play') Sound.say(SOZ.boss[w.L.no]); }, 300); }
    if (e.e === 'win') {
      w.again = !!save.done[w.L.no]; w.newBelt = w.L.belt > save.belt; save.done[w.L.no] = 1; if (w.boss) Sound.music(w.L.theme);
      const L = w.L, g = save.gold[L.no] || [0, 0, 0]; save.gold[L.no] = g.map((v, i) => v || w.golds[i]); save.belt = Math.max(save.belt, L.belt); if (L.no === 15) rescued(); store(); hint = null;
    }
  }
}
const wonAll = () => w.mode === 'win' && w.winT > 3.4 && (!Sound.current || w.winT > 16), outroDue = () => wonAll() && !w.outro;
function update(dt) {
  T += dt; sozT += dt; hintT -= dt; noT -= dt; lockT -= dt; if (lost && (lost.t += dt) > 1.6) lost = null; if (hintT <= 0) hint = null;
  if (scr === 'sahne' && !portrait()) { show.t += dt; show.quiet = Sound.current ? 0 : show.quiet + dt; if (show.t > 1.5 && show.quiet > 0.9) nextPanel(); return; }
  if (scr !== 'oyun' || paused || portrait()) return;
  if (outroDue()) { w.outro = true; if (S.scenes['s' + w.L.no] && (!w.again || [10, 15, 25].includes(w.L.no))) return play('s' + w.L.no, () => { scr = 'oyun'; Sound.music(w.L.theme); }, w.again); }   // tekrar oynayınca sahne yok, sadece final şenliği
  if (stop > 0) { stop -= dt; return; }
  acc = Math.min(acc + dt, 0.09);
  while (acc >= DT) {
    acc -= DT; px = w.p.x; py = w.p.y;
    const inp = { l: keys.l || touch.l, r: keys.r || touch.r, j: keys.j || touch.j || latch.j, k: keys.k || touch.k || latch.k }; latch.j = latch.k = 0;
    const src = G.bot ? G.bot(w) : inp;
    handle(E.step(w, src, DT)); const p = w.p;
    if (w.carrots !== paid) { save.havuc = Math.max(0, save.havuc + w.carrots - paid); paid = w.carrots; store(); }   // hemen kaydedilir, bölüm yarım kalsa da durur
    if (Math.hypot(p.x - px, p.y - py) > 90) { px = p.x; py = p.y; }
    if (hint === 'r' && src.r && Math.abs(p.gs) > 300 || hint === 'j' && !p.on || hint === 'k' && p.atk) hintT = Math.min(hintT, 0.4);
    if (p.on) ph += p.gs * p.face * DT / 17;
    const want = Math.max(-1.35, Math.min(1.35, -p.vx * p.face / 420 * 1.05)) + Math.max(-0.5, Math.min(0.5, p.vy / 1400)) * -1;
    earV += ((want - ear) * 90 - earV * 9) * DT; ear += earV * DT;
    if (p.on && Math.abs(p.gs) > 460 && Math.random() < 0.4) puff(p.x - p.face * 14, p.y - 4, 1, ['#ffffff'], 40);
    if (p.boost > 0 && Math.random() < 0.22) parts.push({ x: p.x - p.face * 12, y: p.y - 20 - Math.random() * 30, vx: -p.vx * 0.1, vy: -40, t: 0, l: 0.8, r: 6 + Math.random() * 5, col: ['#ff5f9a', '#ff9cc0'][Math.random() * 2 | 0], kind: 'kalp' });
    if (p.atk && Math.random() < 0.6) parts.push({ x: p.x + p.face * 26, y: p.y - 24, vx: 0, vy: 0, t: 0, l: 0.22, r: 13, col: '#ffffff', kind: 'top' });
    if (stop > 0) break;
  }
  const p = w.p;
  pose = p.hurt > 0 ? 'vur' : p.ride ? 'dus' : p.atk || (p.dash > 0 ? 'ucan' : !p.on ? (p.slide ? 'duvar' : p.heli > 0 ? 'heli' : p.glide ? 'suz' : p.vy < 0 ? 'zip' : 'dus') : Math.abs(p.gs) > 40 ? 'kos' : 'dur');
  for (const q of parts) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += (q.kind === 'tahta' || q.kind === 'konfeti' ? 700 : 120) * dt; if (q.kind === 'konfeti') { q.vy = Math.min(q.vy, 110); q.x += Math.sin(q.t * 6 + q.r) * 40 * dt; } }
  for (const q of seriler) q.t += dt; seriler = seriler.filter(q => q.t < 1.2); parts = parts.filter(q => q.t < q.l); shake *= Math.pow(0.001, dt);
  if (w.abla && w.mode === 'play' && p.on && Math.abs(p.gs) < 5) { if ((w.durT = (w.durT || 0) + dt) > 14 && sozT > 14 && !Sound.current) { w.durT = 0; sozT = 0; Sound.say(soz('bekle')); } } else w.durT = 0;
  const b = w.boss, arena = b && b.active, ab = w.L.abla && w.mode === 'win' && w.winT > 0.8, tx = ab ? (w.L.abla.x + Math.max(p.x, w.L.abla.x - VW * 0.7)) / 2 - VW / 2 : arena ? (b.a + b.b) / 2 - VW / 2 + (p.x - (b.a + b.b) / 2) * (b.kind === 'kont' ? Math.max(0.12, Math.min(0.5, 1 - VW / 1000)) : 0.35) : p.x - VW * (p.ride ? 0.36 : 0.42) + p.vx * 0.26, ty = arena && (b.kind === 'karga' || b.kind === 'kont') ? b.y0 - VH * 0.77 : p.ride ? p.ride.y - VH * 0.86 : p.y - VH * (w.oda ? 0.68 : 0.6);
  cam.x += (tx - cam.x) * (1 - Math.pow(0.004, dt)); const far = Math.abs(ty - cam.y) > 90; cam.y += (ty - cam.y) * (1 - Math.pow(p.on || far ? 0.01 : 0.25, dt));
  if (!Number.isFinite(cam.x + cam.y)) cam = { x: tx || 0, y: ty || 0 };
  cam.x = Math.max(0, Math.min(w.L.w - VW, cam.x));
  if (w.mode === 'win') {
    if (!winSaid && w.winT > 1) { winSaid = true; const say = [...(w.again ? ['yine'] : (S.after[w.L.no] || []).filter(q => w.newBelt || !S.belts.includes(q))), ...(w.abla ? [soz('win')] : []), ...(canBuy() ? ['yeter'] : [])]; if (say.length) Sound.list(say); }
    if (w.winT > 0.6 && w.winT < 6 && Math.random() < 0.5) parts.push({ x: cam.x + Math.random() * VW, y: cam.y - 10, vx: 0, vy: 60, t: 0, l: 5, r: 5 + Math.random() * 4, col: ['#ff6fa3', '#ffd23f', '#7fd3ff', '#fff'][Math.random() * 4 | 0], kind: 'konfeti' });
  }
}

/* ---------- çizim ---------- */
function text(s, x, y, px, col = '#fff', al = 'center', ink = A.INK, lw = 0.2) { c.font = `bold ${px}px ${A.FONT}`; c.textAlign = al; c.textBaseline = 'middle'; c.lineJoin = 'round'; if (ink) { c.lineWidth = px * lw; c.strokeStyle = ink; c.strokeText(s, x, y); } c.fillStyle = col; c.fillText(s, x, y); }
let seriler = [];                                           // art arda yenince çıkan yazı
function text2(c, s, x, y, px) { c.font = `bold ${px}px ${A.FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = px * 0.24; c.strokeStyle = A.INK; c.strokeText(s, x, y); c.fillStyle = '#ffd23f'; c.fillText(s, x, y); }
const goal = L => L.oda ? (c, x, y, s, t) => A.kusak(c, x, y, s, t) : L.no > 10 ? A.flower : A.piece;            // bölüm sonu: yıldız ya da Şahsenem'in çiçeği
/* Hareketler saklanan karelere yuvarlanır (gl.js kare): aynı duruş ikinci kez çizilmez, telefonda akıcılığın asıl kaynağı budur */
const adimNo = (t, per, n) => ((Math.floor(t / per * n) % n) + n) % n, PER = Math.PI * 2;
const SALLA = { kiraz: [0], kasaba: [0], gol: [0], gok: [1, 2], pazar: [0], firtina: [0, 2], tepe: [0], ruzgar: [2] };      // rüzgârda sallanan süsler
const KUTU = { b: [-73, -124, 64, 17], kayan: [-90, -109, 38, 43], vur: [-77, -115, 36, 34], ucan: [-74, -116, 46, 32], selam: [-73, -124, 83, 17],           // ölçülmüş sınırlar + 3 piksel
  domates: [-31, -66, 30, 6], biber: [-24, -62, 24, 6], patlican: [-37, -66, 36, 5], lahana: [-51, -61, 51, 6], kestane: [-38, -65, 38, 12], ninja: [-42, -83, 42, 6], balkabagi: [-42, -103, 42, 6] };
function tavsan(R, x, y, o) {                                // o: pose, ph, k, belt, ear, mood, rot, face
  const T0 = o.T ?? T, e = Math.round(o.ear / 0.2), L = A.look, po = o.pose; let t = 1, n = 0, ph = 0, k = 1;
  if (po === 'kos') { n = adimNo(o.ph, PER, 14); ph = n * PER / 14; t = 1 + ph / 13; }
  else if (po === 'dur') { n = T0 % 3.7 < 0.12 ? 0 : 1 + adimNo(T0, PER / 3, 12); t = n ? 1 + (n - 1) * PER / 36 : 0; }
  else if (po === 'heli') { n = adimNo(T, PER / 12, 6); t = 1 + n * PER / 72; } else if (po === 'suz') { n = adimNo(T, PER / 5, 16); t = 1 + n * PER / 80; } else if (po === 'sevin') { n = adimNo(T, PER / 12, 8); t = n * PER / 96 + PER / 6; }
  else if (po === 'selam' || po === 'yumruk') { n = Math.round(o.k * 8); k = n / 8; }
  const id = `b${po}${n}|${e}|${o.belt}${o.mood}|${L.gi},${L.hat},${L.back},${save.bow}${BOW[save.bow][0] ? '' : '/' + Math.floor(T0 / 2) % 6}`, d = { x: 0, y: 0, face: 1, pose: po, ph, k, belt: o.belt, ear: e * 0.2, t, mood: o.mood };
  const iste = o.onden || R.eksik('~' + id) ? () => R.onden('~' + id, 'tavsan', null, [KUTU[po] || KUTU.b, d, { ...L }, bowCol(save.bow)]) : null; if (o.onden) return iste();
  R.kare(tavsan, id, x, y, KUTU[po] || KUTU.b, c => A.bunny(c, d), { rot: o.rot, face: o.face }, iste);
}
const efO = {}, efA = {};
function efektArka(R, x, y, f, face, ch) {
  if (f === 'dash') R.kare(efA, 'dash', x, y, [-150, -90, 20, 10], c => A.fxBack(c, 0, 0, 'dash', 1, 0, 0), { face });
  if (f === 'gok') { const n = adimNo(T, PER / 40, 4); R.kare(efA, 'gok' + n, x, y, [-50, -150, 50, 10], c => A.fxBack(c, 0, 0, 'gok', 1, 0, n * PER / 160)); }
  if (ch > 0.12) { const k = Math.min(8, Math.round(ch * 16)), n = k > 7 ? adimNo(T, PER / 30, 5) : 0; R.kare(efA, 'sarj' + k + n, x, y, [-80, -120, 80, 50], c => A.fxBack(c, 0, 0, '', 1, k / 16, n * PER / 150)); }
}
function efektOn(R, x, y, f, face) {
  const [per, n, b] = { heli: [1 / 2.4, 10, [-70, -110, 70, 80]], donen: [PER / 26, 8, [-95, -65, 95, 10]], ejder: [PER / 30, 6, [-40, -80, 140, 20]] }[f] || []; if (!n) return;
  const i = adimNo(T, per, n); R.kare(efO, f + i, x, y, b, c => A.fxFront(c, 0, 0, f, 1, i * per / n), { face });
}
function yoldas(R, b, x, y, sevin, T0 = T, hazir) {
  const kos = b.on && Math.abs(b.hiz) > 40 && !['op', 'uc', 'kar'].includes(b.st), n = kos ? adimNo(b.ph, PER, 14) : ((i, m) => i < m ? i : m * 2 - 2 - i)(adimNo(T0, 2.75, 22), 12), t = 1 + (kos ? 0 : n / 8), st = ['op', 'uc', 'kar'].includes(b.st) ? b.st : '';
  const id = `s${A.sisFit}|${st}|${+!!sevin}${+!!b.on}${+!!kos}${+(b.semK > 0)}|${n}`; const kutu = [st === 'uc' ? -78 : -55, st === 'uc' ? -196 : -142, b.semK > 0 ? 80 : 70, 9], iste = hazir || R.eksik('~' + id) ? () => R.onden('~' + id, 'yoldas', null, [kutu, { ...yalin(b), st, face: 1, ph: n * PER / 14, hiz: kos ? 99 : 0 }, t, sevin, A.sisFit]) : null; if (hazir) return iste();
  R.kare(b, id, x, y, kutu, c => A.yoldas(c, { ...b, st, face: 1, ph: n * PER / 14, hiz: kos ? 99 : 0 }, 0, 0, t, sevin), { face: b.face }, iste);
}
/* ressama yalnız sayı ve yazılar gider */
const yalin = o => { const r = {}; for (const k in o) if (typeof o[k] !== 'object' && typeof o[k] !== 'function') r[k] = o[k]; return r; };
const YON = new Set(['balkabagi', 'kabakcik', 'bezelye']);
function dusman(R, f, hazir) {                                      // sağlam düşman: kısa bir yürüyüş döngüsü, aynı türden olanlar aynı resimleri kullanır
  const [hiz, say] = { patlican: [24, 6], lahana: [6, 10], ninja: [8, 10], bezelye: [7, 8], sogan: [7, 10], balkabagi: [7, 10], kabakcik: [7, 8], kestane: [7, 10], misir: [f.nis ? 60 : 7, f.nis ? 4 : 1], patates: [7, 1], sarimsak: [7, 1], biber: [9, 1] }[f.kind] || [9, 8], n = adimNo(f.t || 0, PER / hiz, say), ip = f.kind === 'sarimsak' && !f.dead; if (f.yok) return; if (ip && !hazir) { R.dot('r', f.x - 1.5, (f.ust - 260 + f.y - 54) / 2, 4, (f.y - 54 - f.ust + 260) / 2, A.INK); R.dot('r', f.x - 1.5, (f.ust - 260 + f.y - 54) / 2, 1.7, (f.y - 54 - f.ust + 260) / 2, '#c9a27a'); }
  if (f.dead) { if (hazir) return; const k = f.dead; return R.kare(f, 'o' + f.kind, f.x + f.kx * k * 255, f.y - 120 * Math.sin(k * 2.6), [-60, -110, 60, 30], c => A.foe(c, { ...f, x: 0, y: 0, dead: 1e-6, gaz: false, t: 0 }, 0), { rot: f.kx * k * 9, alpha: Math.max(0, 1 - k) }); }
  const ac = f.acit > 0, yeni = Dusman.YENI.includes(f.kind), id = `f${f.kind}|${yeni ? YON.has(f.kind) ? f.dir : f.look : f.dir + ',' + f.look + ',' + +(f.turn > 0.6)}|${f.can},${f.hp}|${+!!f.nis}${f.in || 0}${+(f.sers > 0)}${+ac}|${n}`, kutu = KUTU[f.kind] || [-34, -93, 34, 6];
  const iste = hazir || R.eksik('~' + id) ? () => R.onden('~' + id, 'dusman', null, [kutu, { ...yalin(f), x: 0, y: 0, ust: 206, acit: ac ? 1e-6 : 0, t: n * PER / hiz / say }, 0]) : null; if (hazir) return iste();
  R.kare(f, id, f.x + (ac ? Math.sin(f.acit * 60) * 5 : 0), f.y, kutu, c => A.foe(c, { ...f, x: 0, y: 0, ust: 206, acit: ac ? 1e-6 : 0, t: n * PER / hiz / say }, T), undefined, iste);
}
/* bölüm başlamadan hazırlanacak kareler: koşu, bekleme, zıplama ve karate duruşları */
let isKey = '', isSira = [];
function isit() {
  const belt = Math.max(save.belt, before(lvl + 1)), key = [belt, A.look.gi, A.look.hat, A.look.back, save.bow, A.sisFit, save.done[10]].join();
  if (key !== isKey) {
    isKey = key; const R = GL.pixi, s = isSira = [], bir = (pose, ears, o = {}) => { for (const e of ears) s.push(() => tavsan(R, 0, 0, { pose, ear: e * 0.2, belt, mood: '', k: 1, ph: 0, T: 1, onden: 1, ...o })); };
    for (let i = 0; i < 14; i++) for (const e of [-7, -6]) bir('kos', [e], { ph: (i + 0.5) * PER / 14 }); for (let i = 0; i < 12; i++) bir('dur', [0], { T: 1 + (i + 0.5) * PER / 36 });
    bir('zip', [-5, -4, -3, -2, -1, 0, 1, 2]); bir('dus', [-8, -7, -6, -5, -4, -3, -2, -1]); for (const q of ['ucan', 'kayan', 'gok', 'donen', 'yumruk']) bir(q, [-7, -5, -3, -1]);
    if (save.done[15]) { for (let i = 0; i < 14; i++) s.push(() => yoldas(R, { on: true, hiz: 99, ph: (i + 0.5) * PER / 14, face: 1, st: '' }, 0, 0, false, T, true)); for (let i = 0; i < 12; i++) s.push(() => yoldas(R, { on: true, hiz: 0, face: 1, st: '' }, 0, 0, false, (i + 0.5) / 8, true)); }
  }
  GL.pixi.isit(Math.min(2.2, sc * dpr), isSira);
}
/* su: bir dalga boyu genişliğinde tek resim yan yana dizilip kaydırılır */
function sivi(R, L, x0, x1) {
  const B = 26 * PER; for (const q of L.pits) if (q.x2 > x0 && q.x1 < x1) { const son = q.x2 + 8; for (let x = q.x1 - 8 - ((T * 62.4) % B); x < son; x += B) R.stamp('sivi', x, q.y + 34, 0, [0, -9, B + 1, 560], c => A.liquid(c, { liquid: L.liquid, pits: [{ x1: -30, x2: B + 30, y: -34 }] }, -99, 999, 600, 0)); }
}
function esinti(R, q) {
  const W = q.x2 - q.x1, H = q.y2 - q.y1, h = A.hash; R.dot('r', (q.x1 + q.x2) / 2, (q.y1 + q.y2) / 2, W / 2, H / 2, '#ffffff', 0.2);
  for (let i = 0; i < Math.round(W * H / 9000) + 4; i++) { const s = [44, 64, 84][i % 3], x = q.x1 + 14 + h(i) * (W - 28), y = q.y2 - ((T * (190 + h(i + 2) * 120) + h(i + 9) * H) % (H + s)) + s, a = Math.max(0, Math.min(1, (q.y2 - y) / 30 + 1, (y - s - q.y1 + 40) / 40)); if (y - s < cam.y + VH && y > cam.y) R.kare(q, 'esinti' + s, x, y, [-14, -100, 14, 6], c => { c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(9, -s * 0.3, -9, -s * 0.6, 0, -s); c.lineWidth = 3.6; c.strokeStyle = '#ffffff'; c.stroke(); }, { alpha: 0.75 * a });
    if (i % 3 === 0) R.dot('o', x + Math.sin(T * 4 + i) * 12, y - s * 0.5, 6, 3.4, '#8fd16e', a, T * 4 + i); }
}
/* bölümün i numaralı süsü (ağaç, çalı): yeri bir kez hesaplanır. Yoksa null */
function sus(i) {
  const D = w.susler || (w.susler = new Map()); let s = D.get(i); if (s !== undefined) return s;
  const L = w.L, th = L.theme, g = q => E.ground(L, q), q = i * 210 + A.hash(i) * 120, y1 = g(q), v = A.hash(i * 3.3), k = th === 'kiraz' ? (v < 0.42 ? 0 : 1) : v < 0.4 ? 0 : v < 0.72 ? 1 : 2;
  const olur = q > 40 && y1 === y1 && !L.caves.some(c => q > c.x1 - 40 && q < c.x2 + 40) && Math.abs(g(q - 26) - y1) < 24 && Math.abs(g(q + 26) - y1) < 24 && !(w.boss && q > w.boss.a - 60 && v < 0.4) && !(w.boards && Math.abs(q - w.boards.x - 80) < 220);
  s = olur ? { q, y1, id: 'p' + i, canli: th === 'ruzgar' && k === 0, salla: !!(SALLA[th] && SALLA[th].includes(k)) } : null; D.set(i, s); return s;
}
/* yakında görünecek değişmeyen resimler: yürünen yöne doğru, en yakından başlayarak, her seferinde bir tane istenir */
const isik = [], HAVK = [-30, -30, 30, 30], HAVC = c => A.carrot(c, 0, 0, 0.86, false, 0); let ondenN = 0; const OYNAR = new Set(['kat', 'sal', 'jole', 'kapak', 'ust']);
function onden(R) {
  if (++ondenN % 3 || !R.bosta()) return; const L = w.L, sag = w.p.face > 0, a = cam.x - VW * (sag ? 0.4 : 1.4), b = cam.x + VW * (sag ? 2.4 : 1.4), gor = (x1, x2) => x2 > a && x1 < b;
  if (w.oda) {
    const N = w.oda.now, O = L.oda; if (w.yakin !== N) { w.yakin = N; const uz = o => Math.abs(o.cx - N.cx) + Math.abs(o.cy - N.cy) * 1.1; w.yakinlar = Object.values(O.odalar).filter(o => uz(o) < 1.5).sort((o, u) => uz(o) - uz(u)); w.duvarlar = L.blocks.filter(q => q.type === 'duvar').map(q => [q, Tarif.duvarOda(w, q)]).filter(q => w.yakinlar.includes(q[1])); }
    for (const o of w.yakinlar) { const r = +Oda.renkli(w, o.id); if (R.onden('oda' + o.id + r, 'oda', w, [o.id, r])) return; }
    for (const [q, o] of w.duvarlar) { const r = +Oda.renkli(w, o.id); if (R.onden('duv' + q.si + '/' + r, 'duvar', w, [q.si, r])) return; }
    if (R.onden('oda' + N.id + 1, 'oda', w, [N.id, 1])) return; for (const [q, o] of w.duvarlar) if (o === N && R.onden('duv' + q.si + '/1', 'duvar', w, [q.si, 1])) return;      // bulmaca çözülünce oda renklenir
  }
  for (let i = Math.max(0, Math.floor(a / 512)); i <= b / 512 && i * 64 < L.g.length; i++) if (R.onden('z' + i, 'zemin', w, [i])) return;
  if (!w.oda) for (let i = Math.max(0, Math.floor(a / 210)); i < b / 210; i++) { const s = sus(i); if (s && !s.canli && R.onden(s.id, 'sus', w, [i])) return; }
  for (const q of L.plats) if (gor(q.x1, q.x2) && !OYNAR.has(q.kind) && !(q.st > 0 || q.sq > 0 || q.gone > 0) && R.onden('bas' + q.si, 'basamak', w, [q.si])) return;
  for (const q of L.caves) if (gor(q.x1, q.x2) && (R.onden('mag' + q.si, 'magara', w, [q.si]) || q.hide && R.onden('ort' + q.si, 'ort', w, [q.si]))) return;
  for (const q of L.blocks) if ((q.type === 'blok' || q.type === 'tas' && !q.gone) && gor(q.x1, q.x2) && R.onden('blk' + q.si, 'blok', w, [q.si])) return;
  for (const f of w.foes) if (!f.dead && !f.gaz && gor(f.x, f.x) && Math.abs(f.y - w.p.y) < 900 && dusman(R, f, true)) return;      // yaklaşan düşmanın adımları
}
function world() {
  const L = w.L, p = w.p, th = L.theme, a = stop > 0 ? 1 : acc / DT, x = px + (p.x - px) * a, y = py + (p.y - py) * a;
  const R = GL.on ? GL.pixi : GL.flat, night = !A.THEME[th].day && !w.oda; R.begin(c, { w, cam, T, sc, q: Math.min(2.2, sc * dpr), dpr, W, H, VW, VH }); const sars = () => { if (shake > 0.5) R.shake((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake); }; if (GL.on) sars(); R.fon((c, W, X) => A.backdrop(c, th, W, VH, X, GL.on ? 0 : cam.y, T), th, !!w.oda);
  if (!GL.on) sars();          // Pixi'de gökyüzü sarsılmaz, kenarı açılmaz
  R.world(); const x0 = cam.x - 140, x1 = cam.x + VW + 140, ya = cam.y - 200, yb = cam.y + VH + 270, see = o => o.x > x0 && o.x < x1 && o.y > ya && o.y < yb;      // ekranın dışındaki katlar çizilmez
  onden(R); const g = q => E.ground(L, q), caves = L.caves.filter(v => v.x2 > x0 && v.x1 < x1), blocks = L.blocks.filter(o => o.x2 > x0 && o.x1 < x1);
  const havuc = (x, y, t) => R.stamp('havuc', x, y, Math.sin(t * 2.4 + x) * 0.12, HAVK, HAVC);
  if (w.oda) A.odaCiz(R, w, x0, x1, T, 'arka', x, y, cam.y, cam.y + VH);
  for (const v of caves) R.sabit('mag' + v.si, 'magara', w, v.si);
  if (!w.oda) for (let i = Math.floor(x0 / 210); i < x1 / 210; i++) { const s = sus(i); if (s) { const { q, y1 } = s; if (s.canli) R.live(s.id, q, y1, [-300, -600, 300, 60], 15, c => A.prop(c, th, i, q, y1, T)); else R.stamp(s.id, q, y1, s.salla ? Math.sin(T * 1.4 + i) * 0.018 : 0, [-300, -600, 300, 60], c => A.prop(c, th, i, 0, 0, 0), true); } }
  for (const q of L.winds) if (q.x2 > x0 && q.x1 < x1) GL.on ? esinti(R, q) : R.view('w' + q.x1, 0.5, 20, c => A.wind(c, q, T));
  if (L.liquid && L.pits.some(q => q.x2 > x0 && q.x1 < x1)) GL.on ? sivi(R, L, x0, x1) : R.view('su', 0.5, 20, c => A.liquid(c, L, x0, x1, cam.y + VH + 130, T));
  if (w.boss) for (const q of [w.boss.a + 20, w.boss.b + 60]) if (q > x0 - 120 && q < x1 + 120) R.stamp('torii', q, w.boss.y0, 0, [-125, -215, 125, 20], c => A.gate(c, 0, 0));
  for (const o of blocks) if (o.type === 'kapi') R.live(o, o.x1, g(o.x1), [-120, -240, 150, 30], o.gone && w.t - o.openT < 0.9 ? 60 : 0.5, c => A.door(c, o, g(o.x1), th, w.t));
  for (const q of L.plats) if (q.kind !== 'kat' && q.x2 > x0 && q.x1 < x1 && (q.kind === 'sal' || q.y > ya && q.y < yb)) R.live('bas' + q.si, q.x1, q.y, [-60, q.kind === 'sal' ? -(q.mv.R + 200) : -170, q.x2 - q.x1 + 60, 190], q.st > 0 || q.sq > 0 ? 60 : q.kind === 'sal' ? 30 : q.kind === 'jole' ? 12 : 0, c => A.platform(c, q, th, T), !(q.kind === 'kapak' || q.kind === 'ust' || q.gone > 0 || q.st > 0));
  for (const o of blocks) if (o.type === 'blok') R.sabit('blk' + o.si, 'blok', w, o.si);
  w.gongs.filter(see).forEach(q => q.t < 1.3 ? R.live(q, q.x, q.y, [-90, -90, 90, 90], 60, c => A.gong(c, q, th, T), false) : R.dongu(q, q.x, q.y, [-90, -90, 90, 90], 12, 12, '', (c, t) => A.gong(c, q, th, t)));
  if (w.boards && w.boards.x > x0 - 300 && w.boards.x < x1) R.live(w.boards, w.boards.x, w.boards.y, [-60, -230, 270, 30], w.boards.t < 0.4 ? 60 : 4, c => A.boards(c, w.boards, T), false);
  R.zemin(w, x0, x1);
  w.crystals.filter(see).forEach(s => { s.on && s.t < 0.6 ? R.live(s, s.x, s.y, [-125, -125, 125, 125], 60, c => A.crystal(c, s, T), false) : R.dongu(s, s.x, s.y, [-90, -90, 90, 90], 8, 10, s.on, (c, t) => A.crystal(c, s, t)); if (s.on) R.glow(s.x, s.y, 170 + Math.sin(T * 3 + s.x) * 12, '#6fe8ff', 0.5); }); if (L.star && see(L.star) && w.mode === 'play') { R.glow(L.star.x, L.star.y, 190 + Math.sin(T * 4) * 14, '#ffd86a', night ? 0.5 : 0.2); R.live(L.star, L.star.x, L.star.y, [-110, -110, 110, 110], 15, c => goal(L)(c, L.star.x, L.star.y, 1.25, T), false); }
  if (w.oda) A.odaCiz(R, w, x0, x1, T, 'esya', x, y, cam.y, cam.y + VH);
  for (const q of L.rides) if (q.x2 > x0 && q.x1 < x1) for (const s of q.clouds) if (see(s)) R.kare(s, 'firtina', s.x + Math.sin(T * 1.4 + s.x) * 5, s.y, [-120, -120, 120, 170], c => A.storm(c, { x: 0, y: 0 }, 0));
  w.mirrors.filter(see).forEach(m => R.live(m, m.x, m.y, [-140, -240, 140, 140], m.t < 1.4 ? 30 : 8, c => A.mirror(c, m, T), false));
  if (L.abla && see(L.abla)) { const up = w.mode === 'win'; R.live(L.abla, L.abla.x, L.abla.y, [-130, -240, 130, 30], 60, c => { A.oval(c, L.abla.x, L.abla.y - 1, 62, 11, '#ff9cc0', A.INK, 3); A.sister(c, { x: L.abla.x, y: L.abla.y - 6 - (up ? Math.abs(Math.sin(T * 5)) * 8 : 0), s: 1.12, pose: up ? 'selam' : 'uyku', mood: up ? 'gulus' : 'uyku', face: -1, t: T }); }, false); }
  for (const o of blocks) if (o.type === 'tas' && !o.gone) R.sabit('blk' + o.si, 'blok', w, o.si);
  for (const q of L.plats) if (q.kind === 'kapak' && !q.gone && !q.cave.hide && q.x2 > x0 && q.x1 < x1) R.live(q.cover || (q.cover = {}), q.x1, q.y, [-20, -20, q.x2 - q.x1 + 20, 160], 0, c => A.cover(c, q, th), false);
  w.springs.filter(see).forEach(s => s.t < 0.8 ? R.live(s, s.x, s.y, [-90, -110, 90, 30], 60, c => A.spring(c, s, th, T), false) : R.dongu(s, s.x, s.y, [-90, -110, 90, 30], th === 'gol' ? 8 : 1, 8, '', (c, t) => A.spring(c, s, th, t))); w.lamps.filter(see).forEach(s => { R.glow(s.x, s.y, 150 + Math.sin(T * 4 + s.x) * 10, '#ffb84d', night ? 0.55 : 0.25); s.t < 0.7 ? R.live(s, s.x, s.y, [-95, -95, 95, 95], 60, c => A.lamp(c, s, T), false) : R.kare(s, 'fener', s.x, s.y + Math.sin(T * 2 + s.x) * 5, [-95, -95, 95, 95], c => A.lamp(c, { x: 0, y: 0, t: 9 }, 0)); });
  for (let i = 0, I = w.items; i < I.length; i++) { const q = I[i]; if (!q.got && see(q)) havuc(q.x, q.y + Math.sin(T * 3 + q.x * 0.02) * 3, T); }
  for (const q of w.gold) if (!q.got && see(q)) { R.glow(q.x, q.y, 120 + Math.sin(T * 5) * 10, '#ffd23f', night ? 0.6 : 0.4); R.kare(q, 'altin', q.x, q.y + Math.sin(T * 3) * 4, [-65, -65, 65, 65], c => A.carrot(c, 0, 0, 1.35, true, 0), { rot: Math.sin(T * 2.4 + q.x) * 0.12 }); }
  w.foes.filter(f => see(f) || f.kind === 'sarimsak' && f.x > x0 && f.x < x1 && f.y > ya && f.y < yb + 260).forEach(f => f.dead > 1.1 || (f.dead || !f.gaz ? dusman(R, f) : R.live(f, f.x, f.y, Dusman.YENI.includes(f.kind) ? [-120, f.kind === 'sarimsak' ? -470 : -130, 120, 40] : [-60, -110, 60, 30], 60, c => A.foe(c, f, T), false)));
  if (w.boss && w.boss.b > x0 - 400 && w.boss.a < x1 + 400) { const b = w.boss; if (b.kind === 'kont' && !GL.on) R.view('kont', 1, 60, c => A.boss(c, b, T, w.fakes)); else if (b.kind === 'kont') {
    const n = adimNo(T, PER / 6, 14), S = b.st === 'nisan' || b.st === 'acit' ? Math.sin(T * 50) * 3 : 0; if (b.st === 'nisan') for (const q of [...w.fakes, b]) R.dot('o', q.x, b.y0 + 1, 50, 9, '#ff9d5c', 0.28 + 0.14 * Math.sin(T * 16));
    for (const q of w.fakes) R.kare(q, 'kont' + n, q.x + S, b.y, [-130, -190, 130, 60], c => A.count(c, 0, 0, 0.78, n * PER / 84, { fly: 1, face: 1 }), { face: b.dir, alpha: 0.5 });
    R.live(b, b.x, b.y, [-140, -210, 140, 60], 30, c => A.boss(c, b, T, w.fakes.length ? { length: 1, *[Symbol.iterator]() {} } : []), false);
  } else R.live(b, b.x, b.y, [-230, -250, 230, 130], 30, c => A.boss(c, b, T, w.fakes), false); }
  for (const q of w.drops) R.stamp('cakil', q.x, q.y, 0, [-20, -20, 20, 20], c => A.pebble(c, { ...q, x: 0, y: 0 }));
  for (const q of w.mermi) if (see(q)) { if (q.tx != null) R.live('hedef' + (q.no ??= T), q.tx, q.ty, [-60, -30, 60, 40], 30, c => A.isaret(c, q.tx, q.ty, Math.min(1, q.t / 1.2)), false); R.live(q, q.x, q.y, [-34, -34, 34, 34], 30, c => A.mermi(c, q, T), false); }
  for (const q of w.waves) R.live(q, q.x, w.boss.y0, [-45, -55, 45, 15], 60, c => A.wave(c, q, w.boss.y0), false);
  for (const v of caves) if (v.hide) R.sabit('ort' + v.si, 'ort', w, v.si);
  for (const q of w.loose) if (q.t < 2.6 || Math.floor(T * 12) % 2) havuc(q.x, q.y, T * 3);
  if (w.abla) { const b = w.abla, bx = b.x0 + (b.x - b.x0) * a, by = b.y0 + (b.y - b.y0) * a; if (night && !L.dark) R.glow(bx, by - 40, 130, '#ffd0e4', 0.22); yoldas(R, b, bx, by, w.mode === 'win' && p.on); }
  for (const q of w.cicek || []) R.stamp('atilan', q.x, q.y, T * 9, [-26, -26, 26, 26], c => A.plumeria(c, 0, 0, 1.1, 0));
  for (const f of w.foes) if (f.sers > 0 && !f.dead && see(f)) for (let i = 0; i < 3; i++) { const k = T * 5 + i * A.TAU / 3; R.dot('s', f.x + Math.cos(k) * 24, f.y - 62 + Math.sin(k) * 7, 7, 7, '#ffd23f', 1, k); }
  if (w.up.kal && p.kalT <= 0 && w.mode === 'play') R.kare(efO, 'kalkan', x, y, [-70, -110, 70, 40], c => A.kalkan(c, 0, 0, 0));
  for (const q of seriler) { const k = q.t; R.live(q, q.x, q.y - k * 40, [-120, -50, 120, 40], 30, c => { c.globalAlpha = Math.min(1, (1.2 - k) * 2.5); const z = c.font; text2(c, `${q.n} vuruş!`, q.x, q.y - k * 40, 34 + Math.min(4, q.n) * 3); c.font = z; c.globalAlpha = 1; }, false); }
  if (p.boost > 0) R.glow(x, y - 34, 170 + Math.sin(T * 9) * 14, '#ff6fa8', Math.min(1, p.boost) * (night ? 0.55 : 0.35));
  const fxA = p.atk || (p.dash > 0 ? 'dash' : p.heli > 0 ? 'heli' : null); 
  if (night && !L.dark) R.glow(x, y - 36, 150, '#bff4ff', 0.28); if (fxA === 'gok' || fxA === 'ejder') R.glow(x + (fxA === 'ejder' ? p.face * 74 : 0), y - 34, 190, '#ff9a3a', 0.6); if (p.ch >= 0.5) R.glow(x, y - 34, 140 + Math.sin(T * 30) * 12, '#ff9a3a', 0.45);
  efektArka(R, x, y, fxA, p.face, p.ch);
  if (night && !L.dark && !GL.on) { c.globalAlpha = 0.13; A.oval(c, x, y - 36, 84, 84, '#dffcff', null); c.globalAlpha = 1; }
  if (p.ride) { const n = adimNo(T, 2, 30), j = n < 16 ? n : 30 - n; R.kare(efA, 'gaga' + j, x, y, [-140, -90, 140, 130], c => A.gagaRide(c, 0, 0, 1 + j / 15)); }
  if (!(p.inv > 0 && p.hurt <= 0 && p.dash <= 0 && w.mode === 'play' && Math.floor(T * 14) % 2)) {
    const wn = w.mode === 'win' && p.on, k = p.atk === 'yumruk' ? Math.min(1, (0.26 - p.atkT) / 0.07) : 1;
    let po = pose; if (wn) po = w.winT < 1 ? 'dur' : w.winT < 2.4 ? 'selam' : 'sevin';
    tavsan(R, x, y, { face: p.slide ? p.wall : p.atk === 'donen' && Math.sin(T * 26) < 0 ? -p.face : p.face, rot: p.on ? Math.atan(p.slope) * 0.75 : 0, pose: po, ph, k: po === 'selam' ? Math.sin(Math.min(1, (w.winT - 1) / 1.4) * Math.PI) : k, belt: w.mode === 'win' && w.winT > 2.4 ? save.belt : w.newBelt ? before(L.no) : Math.max(save.belt, before(L.no)), ear, mood: p.hurt > 0 ? 'ah' : wn || w.abla && w.abla.st === 'op' ? 'mutlu' : '' });
    efektOn(R, x, y, fxA, p.face);
  }
  if (L.star && w.mode === 'win') { R.glow(x, y - 122, 200, '#ffd86a', night ? 0.45 : 0.18); R.live('odul', x, y - 122, [-100, -100, 100, 100], 30, c => goal(L)(c, x, y - 122, 1.1, T), false); }
  for (const q of parts) { const k = 1 - q.t / q.l, a = Math.min(1, k * 1.6); if (q.kind === 'kalp') R.dot('k', q.x, q.y, q.r * (0.6 + k * 0.5), q.r * (0.6 + k * 0.5), q.col, a); else if (q.kind === 'yildiz') { R.dot('s', q.x, q.y, q.r * (0.6 + k), q.r * (0.6 + k), q.col, a, q.t * 5); if (night) R.glow(q.x, q.y, q.r * 2.4, q.col, a * 0.14); } else if (q.kind === 'tahta' || q.kind === 'konfeti') R.dot('r', q.x, q.y, q.r, q.r * 0.4, q.col, a, q.t * 7 + q.r); else R.dot('o', q.x, q.y, q.r * (0.4 + k * 0.6), q.r * (0.4 + k * 0.6), q.col, a); }
  if (w.oda) A.odaCiz(R, w, x0, x1, T, 'on', x, y, cam.y, cam.y + VH); if (L.su && !GL.on) R.screen('suortu', 0.5, c => A.suOrtu(c, VW, VH, cam.x, cam.y, T));
  else if (L.su) { R.dot('r', cam.x + VW / 2, cam.y + VH / 2, VW / 2 + 20, VH / 2 + 20, '#3fb0d8', 0.133); for (let i = 0; i < 14; i++) { const h = A.hash, r = 4 + h(i + 2) * 7, bx = cam.x + (h(i) * VW * 1.4 - cam.x * 0.6 % VW + VW * 2) % VW + Math.sin(T * 2 + i) * 6, by = cam.y + VH - (h(i + 4) * VH + T * (24 + i * 3)) % VH; R.kare(efO, 'baloncuk', bx, by, [-14, -14, 14, 14], c => A.oval(c, 0, 0, 8, 8, '#ffffff44', '#ffffffaa', 1.6), { boy: r / 8 }); } }
  if (th === 'firtina' && GL.on) for (let i = 0; i < 54; i++) R.dot('r', cam.x + ((A.hash(i) * VW * 1.3 - T * 210 - cam.x * 0.5) % (VW + 40) + VW + 40) % (VW + 40), cam.y + (A.hash(i + 7) * VH + T * 520) % (VH + 40) - 20, 1, 8.5, '#dfeaff', 0.35, 0.36);
  // yapraklar (gündüz) ve ateş böcekleri (gece): ekrana bağlı
  const fx = w.oda && A.THEME[th].fx !== 'snow' ? 'rain' : A.THEME[th].fx; if (fx === 'snow' || fx === 'sprinkle') flakes(R.dot, fx, cam.x, cam.y); else if (fx !== 'rain') for (let i = 0; i < 16; i++) { const s = 20 + A.hash(i) * 26, bx = cam.x + ((A.hash(i + 5) * VW * 1.2 - T * s - cam.x * 0.4) % (VW + 40) + VW + 40) % (VW + 40) - 20, by = cam.y + (A.hash(i + 9) * VH + T * (fx === 'petal' ? s : 4)) % VH;
    if (fx === 'petal') R.dot('o', bx, by, 5, 3, '#ff9fc0', 1, T * 2 + i); else { const k = 0.35 + 0.65 * Math.abs(Math.sin(T * 1.5 + i)); if (GL.on) isik.push(bx, by, k); else { R.dot('o', bx, by, 13, 13, '#d9ff8a', 0.2 * k); R.dot('o', bx, by, 2.8, 2.8, '#f2ffc4', k); } } }
  for (let i = 0; i < isik.length; i += 3) R.glow(isik[i], isik[i + 1], 34, '#c8ff6a', 0.55 * isik[i + 2]); for (let i = 0; i < isik.length; i += 3) R.dot('o', isik[i], isik[i + 1], 2.8, 2.8, '#f2ffc4', isik[i + 2]); isik.length = 0;      // önce bütün ışıklar, sonra bütün noktalar: ekran kartı 32 kez değil 2 kez iş alır
  if (L.dark) {
    const H = [[x - cam.x, y - 34 - cam.y, w.mode === 'win' ? 420 : 205]]; for (const s of w.crystals) if (s.on && s.x > x0 - 200 && s.x < x1 + 200) H.push([s.x - cam.x, s.y - cam.y, 330 * Math.min(1, 0.3 + s.t * 2)]); else if (see(s)) H.push([s.x - cam.x, s.y - cam.y, 62]);
    for (const o of [...w.lamps, ...w.gold.filter(q => !q.got)]) if (see(o)) H.push([o.x - cam.x, o.y - cam.y, 95]); if (w.boss && w.boss.active) H.push([w.boss.x - cam.x, w.boss.y0 - 60 - cam.y, 230]);
    R.screen('karanlik', 0.25, c => { c.save(); if (!GL.on) c.translate(cam.x, cam.y); A.dark(c, VW, VH, H); c.restore(); });
  }
  R.end();
}
function flakes(dot, fx, cx, cy) { for (let i = 0; i < 34; i++) { const s = 26 + A.hash(i) * 34, x = cx + ((A.hash(i + 5) * VW * 1.3 + Math.sin(T + i) * 14 - T * 14 - cx * 0.5) % (VW + 40) + VW + 40) % (VW + 40) - 20, y = cy + (A.hash(i + 9) * VH + T * s) % VH; if (fx === 'snow') dot('o', x, y, 2 + A.hash(i + 2) * 3, 2 + A.hash(i + 2) * 3, '#ffffff'); else if (i % 2) dot('r', x, y, 5, 1.8, ['#ff7fb0', '#7fd8c0', '#ffd23f', '#9b8cff'][i % 4], 1, T + i); } }
/* hikâye sahnesi */
function sceneScreen() {
  const q = show.list[show.i], th = q.th, F = A.THEME[th], gy = VH * 0.83, k = Math.min(1, VW / 860), m = VW / 2, who = S.who(q.say), talk = Sound.current === q.say;
  c.save(); c.scale(sc, sc); A.backdrop(c, th, VW, VH, 420, 0, T);
  c.beginPath(); c.moveTo(-9, VH + 9); c.lineTo(-9, gy + 6); c.quadraticCurveTo(m, gy - 22, VW + 9, gy + 6); c.lineTo(VW + 9, VH + 9); c.closePath(); c.fillStyle = F.grass; c.fill(); c.lineWidth = 4; c.strokeStyle = F.ink; c.stroke();
  if (th === 'magara') { c.globalAlpha = 0.25; A.oval(c, m, gy - 60, 330, 190, '#8ef0ff', null); c.globalAlpha = 1; }
  for (const [kind, x, o = {}] of [...q.cast].sort((a, b) => (b[0] === 'fener') - (a[0] === 'fener'))) A.actor(c, kind, m + x * k, gy + 2 + Math.abs(x) / 340 * 6, o, T, talk && kind === who);   // fenerin ışığı kimseyi örtmesin
  if (F.fx === 'snow' || F.fx === 'sprinkle') { GL.flat.begin(c, { cam: { x: 0, y: 0 }, T, sc: 1 }); flakes(GL.flat.dot, F.fx, 0, 0); GL.flat.end(); }
  if (q.party) for (let i = 0; i < 46; i++) { const y = (A.hash(i) * VH + T * (60 + A.hash(i + 3) * 60)) % VH, x = A.hash(i + 7) * VW + Math.sin(T * 2 + i) * 16; c.save(); c.translate(x, y); c.rotate(T * 3 + i); c.fillStyle = ['#ff6fa3', '#ffd23f', '#7fd3ff', '#fff'][i % 4]; c.fillRect(-6, -2.6, 12, 5); c.restore(); }
  c.restore();
  const n = show.list.length, r = 26; for (let i = 0; i < n && n > 1; i++) A.oval(c, W / 2 + (i - (n - 1) / 2) * 20, H - ins.b - 16, 5.5, 5.5, i <= show.i ? '#ffd23f' : '#ffffff88', A.INK, 2);
  round(W - ins.r - 30, ins.t + 30, 20, '#fff', 'ses', toggle); round(W - ins.r - 40, H - ins.b - 40, r * (1 + Math.sin(T * 5) * 0.04), '#ffd23f', 'git', nextPanel); round(ins.l + 30, ins.t + 30, 20, '#fff', 'atla', endShow);
}
function add(x, y, bw, bh, go) { btns.push({ x, y, w: bw, h: bh, go }); }
function round(x, y, r, col, icon, go) {
  A.oval(c, x, y, r, r, col, A.INK, r * 0.12); c.save(); c.translate(x, y); c.scale(r / 20, r / 20); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = c.fillStyle = A.INK; c.lineWidth = 3;
  c.beginPath();
  if (icon === 'ev') { c.moveTo(-10, 0); c.lineTo(0, -10); c.lineTo(10, 0); c.moveTo(-7, -1); c.lineTo(-7, 9); c.lineTo(7, 9); c.lineTo(7, -1); c.stroke(); }
  if (icon === 'dur') { c.lineWidth = 5; c.moveTo(-5, -7); c.lineTo(-5, 7); c.moveTo(5, -7); c.lineTo(5, 7); c.stroke(); }
  if (icon === 'git') { c.moveTo(-6, -9); c.lineTo(10, 0); c.lineTo(-6, 9); c.closePath(); c.fill(); c.stroke(); }
  if (icon === 'atla') { for (const d of [-9, 0]) { c.moveTo(d, -7); c.lineTo(d + 8, 0); c.lineTo(d, 7); } c.moveTo(11, -7); c.lineTo(11, 7); c.stroke(); }
  if (icon === 'yine') { c.arc(0, 0, 8, -0.6, 4.4); c.stroke(); c.beginPath(); c.moveTo(1, -12); c.lineTo(9, -5); c.lineTo(9, -13); c.closePath(); c.fill(); }
  if (icon === 'ses') { c.moveTo(-10, -4); c.lineTo(-5, -4); c.lineTo(1, -9); c.lineTo(1, 9); c.lineTo(-5, 4); c.lineTo(-10, 4); c.closePath(); c.fill(); c.beginPath(); if (save.mute) { c.moveTo(6, -4); c.lineTo(12, 4); c.moveTo(12, -4); c.lineTo(6, 4); } else c.arc(3, 0, 7, -0.9, 0.9); c.stroke(); }
  if (icon === 'geri') { c.moveTo(6, -9); c.lineTo(-10, 0); c.lineTo(6, 9); c.closePath(); c.fill(); c.stroke(); }
  if (icon === 'album') { c.moveTo(0, 10); c.bezierCurveTo(-17, -1, -8, -14, 0, -5); c.bezierCurveTo(8, -14, 17, -1, 0, 10); c.fillStyle = '#ff5f9a'; c.fill(); c.stroke(); }
  if (icon === 'dojo') { c.moveTo(-12, -7); c.quadraticCurveTo(0, -3, 12, -7); c.moveTo(-9, -1); c.lineTo(9, -1); c.moveTo(-7, -5); c.lineTo(-7, 11); c.moveTo(7, -5); c.lineTo(7, 11); c.stroke(); }
  if (icon === 'dolap') { c.moveTo(-5, -9); c.lineTo(-13, -4); c.lineTo(-10, 2); c.lineTo(-6, 0); c.lineTo(-6, 11); c.lineTo(6, 11); c.lineTo(6, 0); c.lineTo(10, 2); c.lineTo(13, -4); c.lineTo(5, -9); c.quadraticCurveTo(0, -4, -5, -9); c.stroke(); }
  c.restore(); add(x, y, r * 2, r * 2, go);
}
const pulse = () => canBuy() ? 1 + Math.sin(T * 6) * 0.05 : 1;
const toggle = () => { save.mute = !save.mute; Sound.mute(save.mute); store(); };
function pad(q, u, id, on) {
  const [x, y] = q, col = { l: '#fff', r: '#fff', j: '#ffd9e6', k: '#ffe8a3' }[id], pul = hint === id ? 0.5 + 0.5 * Math.sin(T * 9) : 0, r = u * (0.53 + pul * 0.05 - (on ? 0.04 : 0));
  if (pul) { c.globalAlpha = 0.55; A.oval(c, x, y, r + 10 + pul * 10, r + 10 + pul * 10, '#ffd23f', null); }
  c.globalAlpha = on || hint === id ? 0.95 : 0.66; A.oval(c, x, y, r, r, col, A.INK, 3.5);
  c.save(); c.translate(x, y); c.scale(u / 80, u / 80); c.strokeStyle = c.fillStyle = A.INK; c.lineCap = c.lineJoin = 'round'; c.lineWidth = 8; c.beginPath();
  if (id === 'l' || id === 'r') { const d = id === 'l' ? -1 : 1; c.moveTo(-14 * d, 0); c.lineTo(15 * d, 0); c.moveTo(3 * d, -13); c.lineTo(16 * d, 0); c.lineTo(3 * d, 13); c.stroke(); }
  if (id === 'j') { c.moveTo(0, 5); c.lineTo(0, -21); c.moveTo(-12, -10); c.lineTo(0, -22); c.lineTo(12, -10); c.stroke(); text('ZIPLA', 0, 21, 13, A.INK, 'center', null); }
  if (id === 'k') { A.star(c, 1, -9, 29, '#ffb04d', 9, null, 0.7); A.bunny(c, { x: -5, y: 9, s: 0.44, pose: 'ucan', belt: save.belt, ear: -0.9, t: 1 }); text('KARATE', 0, 25, 12, A.INK, 'center', null); }
  c.restore(); c.globalAlpha = 1;
}
function bubble(asama) {                                    // asama: 'kutu' yazı ve zemin, 'yuz' konuşan, boş: ikisi
  const id = Sound.current; if (!id || !Sound.LINES[id]) return; const s = Sound.LINES[id], dj = scr === 'dojo' || scr === 'dolap' || scr === 'album', f = dj ? Math.max(13, H * 0.038) : Math.max(14, Math.min(21, H * 0.05)); c.font = `bold ${f}px ${A.FONT}`;
  const max = W - ins.l - ins.r - (dj ? 120 : 400), tw = Math.min(c.measureText(s).width, max), rows = []; let r = '';
  for (const q of s.split(' ')) { if (r && c.measureText(r + ' ' + q).width > tw + 2) { rows.push(r); r = q; } else r = r ? r + ' ' + q : q; } rows.push(r);
  const bw = tw + f * 4.4, bh = Math.max(f * 2.6, rows.length * f * 1.3 + f), x = W / 2 - bw / 2, y = dj ? H - ins.b - bh - 3 : ins.t + 10;   // dojoda ve dolapta altta
  if (asama !== 'yuz') { A.rr(c, x, y, bw, bh, 18); c.fillStyle = '#fffdf6ee'; c.fill(); c.lineWidth = 3; c.strokeStyle = A.INK; c.stroke(); rows.forEach((q, i) => text(q, x + f * 3, y + bh / 2 + (i - (rows.length - 1) / 2) * f * 1.3, f, A.INK, 'left', null)); }
  balonYer = [x + f * 1.5, y + bh / 2]; if (asama === 'kutu') return;
  const who = S.who(id), ix = x + f * 1.5, iy = y + bh / 2 + f * 0.95;
  if (who === 'kont') A.count(c, ix - f * 0.3, iy + f * 0.35, f / 78, T, { talk: true }); else if (who === 'abla') A.sisHead(c, ix, y + bh / 2 + f * 0.4, f / 31, 'gulus', T); else if (who === 'karga') A.crow(c, { x: ix - f * 0.2, y: iy, st: 'dur', dir: 1, s: f / 44, t: 0 }, T, true); else if (who === 'kostebek') A.mole(c, { x: ix, y: iy, st: 'dur', dir: 1, s: f / 54, t: 0, calm: 1 }, T, true); else if (who === 'kurbaga') A.frog(c, ix, iy, f / 30, T, true); else if (who === 'turp') { A.oval(c, x + f * 1.5, y + bh / 2, f * 0.95, f * 0.95, '#ef6aa0', A.INK, 2.6); A.star(c, x + f * 1.5, y + bh / 2 - f, f * 0.5, '#58b65a', 5, A.INK); c.fillStyle = A.INK; for (const d of [-1, 1]) { c.beginPath(); c.arc(x + f * (1.5 + d * 0.35), y + bh / 2, f * 0.13, 0, 7); c.fill(); } } else A.turtle(c, x + f * 1.5, y + bh / 2 - 2, f / 23, T, true);
}
let balonYer = [0, 0];
function golds(x, y, g, s, gap) { for (let i = 0; i < 3; i++) { c.globalAlpha = g && g[i] ? 1 : 0.28; A.carrot(c, x + i * gap, y, s, !!(g && g[i]), 0); } c.globalAlpha = 1; }
/* ekranın bir köşesi: Pixi'de kendi küçük resmi olur ve yalnız iz'i değişince çizilir; düz çizimde doğrudan f() */
let parcaDug = {}, parcali = false, nokta = [0, 0];
function parca(id, x, y, w, h, iz, f) {
  if (!parcali) return f();
  GL.pixi.ust(id, x, y, w, h, iz, k => { const b = btns; c = k; btns = []; try { f(); parcaDug[id] = btns; } finally { c = c0; btns = b; } }); for (const b of parcaDug[id]) btns.push(b);
}
const vur = (hz, k) => k ? Math.floor(T * hz) : 0;
function hud() {
  const y = ins.t + 30, l = ins.l + 30, oyun = w.mode === 'play', g = w.golds, b = w.p.boost, dolu = w.kalp >= 1;
  parca('sol', ins.l, ins.t, 230, 125, `${w.mode}${w.carrots}|${vur(30, lost)}`, () => {
    round(l, y, 20, '#fff', 'dur', () => { paused = true; clearInput(); }); if (!oyun) return;
    A.carrot(c, l + 44, y, 1, false, 0); text(String(w.carrots), l + 62, y + 1, lost && lost.t < 0.5 ? 24 + Math.sin(lost.t * 40) * 5 : 24, lost && lost.t < 0.9 ? '#ffb05c' : '#fff', 'left'); if (lost) { c.globalAlpha = Math.min(1, (1.6 - lost.t) * 2); text('−' + lost.n, l + 74, y + 34 + lost.t * 14, 27, '#ff8a2a', 'left', '#fff', 0.24); c.globalAlpha = 1; }
  });
  if (w.abla && oyun) parca('kalp', l - 22, y + 18, 52, 52, vur(20, dolu || b > 0) || -Math.round(w.kalp * 24), () => {
    A.kalp(c, l + 4, y + 44, (15 + (dolu || b > 0 ? Math.sin(T * 9) * 1.8 : 0)), b > 0 ? b / (w.guc || Abla.GUC) : w.kalp, b > 0 ? '#ff9cc0' : '#ff5f9a');
  });
  parca('sag', W - ins.r - 165, ins.t, 165, 66, (oyun ? 16 : 0) + (save.mute ? 8 : 0) + (g[0] ? 1 : 0) + (g[1] ? 2 : 0) + (g[2] ? 4 : 0), () => { if (oyun) golds(W - ins.r - 122, y, g, 0.78, 28); round(W - ins.r - 30, y, 20, '#fff', 'ses', toggle); });
  if (w.oda && oyun) { const O = w.L.oda, u = Math.max(21, Math.min(30, 96 / O.sut)), x = W - ins.r - 18, en = O.sut * u + 28, boy = O.sat * u * 0.62 + 30; parca('mini', x - en + 14, y + 20, en, boy, w.oda.mt === (T * 6 | 0) ? w.oda.miz : (w.oda.mt = T * 6 | 0, w.oda.miz = w.oda.now.id + Object.keys(w.oda.gez).length + '|' + Object.keys(w.oda.cozuldu).length + '|' + Object.values(w.oda.var).join() + (w.oda.hedef && w.oda.ok ? w.oda.hedef.oda : '')), () => { const [mw, mh, nx, ny] = A.mini(c, w, x, y + 34, u, T, parcali); nokta = [nx, ny]; add(x - mw / 2 + 9, y + 34 + mh / 2 - 7, mw, mh, () => { Oda.goster(w); yonSoyle(); }); }); if (parcali) parca('nokta', nokta[0] - 9, nokta[1] - 9, 18, 18, vur(15, 1), () => A.oval(c, nokta[0], nokta[1], 5 + Math.sin(T * 6), 5 + Math.sin(T * 6), '#fff', A.INK, 2.4)); }
  if (oyun && !paused) { const p = pads(), R = p.u * 0.6 + 26; for (const q of TUS) { const on = keys[q] || touch[q]; parca('tus' + q, p[q][0] - R, p[q][1] - R, R * 2, R * 2, (on ? 1 : 0) + save.belt * 2 + 32 * vur(30, hint === q) + (hint === q ? 16 : 0), () => pad(p[q], p.u, q, on)); } }
  if (w.boss && w.boss.active && oyun) parca('can', W / 2 - 60, H - ins.b - 50, 120, 46, w.boss.hp, () => { for (let i = 0; i < 3; i++) A.star(c, W / 2 + (i - 1) * 34, H - ins.b - 26, 14, i < w.boss.hp ? '#ff8a2a' : '#ffffff55', 5, A.INK); });
}
const TUS = ['l', 'r', 'j', 'k'];
function panel(bw, bh) { c.fillStyle = '#3b2a4566'; c.fillRect(0, 0, W, H); const x = W / 2 - bw / 2, y = H / 2 - bh / 2; A.rr(c, x, y, bw, bh, 28); c.fillStyle = '#fffaf0'; c.fill(); c.lineWidth = 4; c.strokeStyle = A.INK; c.stroke(); return [x, y]; }
function winPanel() {
  const L = w.L, bw = Math.min(W - 60, 470), bh = Math.min(H - 24, 290), f = bh / 290; panel(bw, bh); const y = H / 2 - bh / 2; btns = [];
  const kz = L.no === 15, cic = L.no > 10 && !kz && !L.oda, neu = w.newBelt, bravo = !L.oda && !kz &&!neu && (w.again || !L.star && L.no !== 6); if (bravo) { for (const d of [-1, 0, 1]) A.star(c, W / 2 + d * 62 * f, y + (d ? 70 : 58) * f, (d ? 26 : 36) * f, '#ffd23f', 5, A.INK, 0.5, Math.sin(T * 3 + d) * 0.15); } else if (neu) A.beltIcon(c, W / 2, y + 62 * f, 1.25 * f, L.belt, T); else if (kz) { A.star(c, W / 2, y + 62 * f, 66 * f, '#ffe08a', 14, null, 0.78, T * 0.4); A.sisHead(c, W / 2, y + 74 * f, 1.35 * f, 'gulus', T); } else goal(L)(c, W / 2, y + 66 * f, 1.2 * f, T);
  text(kz ? (w.yeniResim ? 'YENİ RESİM!' : 'KURTARDIN!') : L.no === 25 ? 'GÖKKUŞAĞI KAHRAMANI!' : L.oda ? 'RENKLER GERİ GELDİ!' : bravo ? 'BRAVO!' : cic ? 'ÇİÇEĞİ BULDUN!' : neu ? ['', 'SARI', 'TURUNCU', 'YEŞİL', 'MAVİ', 'MOR', 'KAHVERENGİ', 'SİYAH'][L.belt] + ' KUŞAK!' : `${L.no - 2}. YILDIZ!`, W / 2, y + 138 * f, 30 * f, neu ? (L.belt === 7 ? '#fff' : A.BELT[L.belt]) : '#ffd23f');
  A.carrot(c, W / 2 - 128 * f, y + 180 * f, f, false, 0); text(`${w.carrots}`, W / 2 - 108 * f, y + 181 * f, 25 * f, A.INK, 'left', null); golds(W / 2 + 22 * f, y + 180 * f, w.golds, 1.05 * f, 40 * f);
  const by = y + bh - 46 * f, r = 30 * f; const nx = L.no < E.levels.length, n = nx || kz ? 4 : 3, at = i => W / 2 + (i - (n - 1) / 2) * 80 * f;
  round(at(0), by, r, '#fff', 'ev', menu); round(at(1), by, r, '#fff', 'yine', () => start(lvl)); round(at(2), by, r * pulse() * (canBuy() ? 1.08 : 1), canBuy() ? '#ff9cc0' : '#fff', 'dojo', dojo);
  if (nx) round(at(3), by, r * 1.12, '#ffd23f', 'git', () => start(lvl + 1, true)); else if (kz) round(at(3), by, r * 1.12, '#ffd23f', 'album', album);
}
/* Hoca'nın dojosu: havuçla hareket öğrenme */
function keycap(x, y, r, id, held) {                        // hangi tuşa nasıl basılacağını resimle anlatır
  A.oval(c, x, y, r, r, { j: '#ffd9e6', r: '#fff' }[id] || '#ffe8a3', A.INK, 2.6); c.strokeStyle = A.INK; c.lineCap = c.lineJoin = 'round';
  if (id === 'j') { c.lineWidth = r * 0.24; c.beginPath(); c.moveTo(x, y + r * 0.5); c.lineTo(x, y - r * 0.5); c.moveTo(x - r * 0.4, y - r * 0.1); c.lineTo(x, y - r * 0.5); c.lineTo(x + r * 0.4, y - r * 0.1); c.stroke(); }
  else if (id === 'r') { c.lineWidth = r * 0.24; c.beginPath(); c.moveTo(x - r * 0.5, y); c.lineTo(x + r * 0.5, y); c.moveTo(x + r * 0.1, y - r * 0.4); c.lineTo(x + r * 0.5, y); c.lineTo(x + r * 0.1, y + r * 0.4); c.stroke(); }
  else A.bunny(c, { x: x - r * 0.12, y: y + r * 0.62, s: r / 62, pose: 'ucan', belt: save.belt, ear: -0.9, t: 1 });
  if (held) { c.beginPath(); c.arc(x, y, r + 5, -Math.PI / 2, -Math.PI / 2 + A.TAU * Math.min(1, (T % 1.8) / 0.95)); c.lineWidth = 5; c.strokeStyle = '#ff8a2a'; c.stroke(); }
}
const NAME = { don: 'Dönen Tekme', ati: 'Rüzgâr Atılışı', gok: 'Göktaşı Tekmesi', uc: 'Kulak Uçuşu', ejd: 'Ejder Yumruğu', top: 'Top Vuruşu', sars: 'Yer Sarsıntısı', kal: 'Balon Kalkanı', kar: 'Kardeş Tekmesi', s_cic: 'Çifte Çiçek', s_op: 'Uzun Öpücük', s_sem: 'Çiçek Şemsiyesi', s_nin: 'Ninni' }, HOW = { top: 'k', sars: 'jkk', kal: '', kar: 'jk', s_cic: '', s_op: '', s_sem: '', s_nin: '', don: 'kk', ati: 'rr', gok: 'jkk', uc: 'jjJ', ejd: 'K' };   // büyük harf: basılı tut
function room() {                                           // dojonun ve dolabın ortak odası
  c.save(); c.scale(sc, sc); const g = VH * 0.8; c.fillStyle = '#ffe7c7'; c.fillRect(0, 0, VW, VH); c.strokeStyle = '#d9a873'; c.lineWidth = 5; c.fillStyle = '#fff8e6';
  for (let x = -30; x < VW; x += 128) { c.fillRect(x, 64, 116, g - 84); c.strokeRect(x, 64, 116, g - 84); c.lineWidth = 2.6; c.beginPath(); c.moveTo(x + 58, 64); c.lineTo(x + 58, g - 20); c.moveTo(x, 170); c.lineTo(x + 116, 170); c.moveTo(x, 270); c.lineTo(x + 116, 270); c.stroke(); c.lineWidth = 5; }
  c.fillStyle = '#c98d5b'; c.fillRect(0, 0, VW, 26); c.fillStyle = '#e2b27c'; c.fillRect(0, g, VW, VH - g); c.strokeStyle = A.INK; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 26); c.lineTo(VW, 26); c.moveTo(0, g); c.lineTo(VW, g); c.stroke(); c.restore();
}
function top(icon, go) { round(ins.l + 30, ins.t + 30, 20, '#fff', 'ev', menu); A.carrot(c, ins.l + 74, ins.t + 30, 1.1, false, 0); text(String(save.havuc), ins.l + 94, ins.t + 31, 26, '#fff', 'left'); round(W - ins.r - 30, ins.t + 30, 20, '#fff', 'ses', toggle); round(W - ins.r - 84, ins.t + 30, 24, '#ffd9e6', icon, go); }
function tick(x, y, r) { c.lineWidth = r * 0.45; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = A.INK; c.beginPath(); c.moveTo(x - r, y); c.lineTo(x - r * 0.25, y + r * 0.7); c.lineTo(x + r, y - r * 0.7); c.stroke(); }
const F0 = () => Math.min(H / 390, (W - ins.l - ins.r) / 800);
let dojoP = 0;                                             // dojo sayfası: 0 ve 1 Asya, 2 Şahsenem
function dojoScreen() {
  room(); const f = F0(), M = [E.MOVES.slice(0, 5), E.MOVES.slice(5, 9), E.MOVES.slice(9)][dojoP]; A.sisFit = giysi(); if (dojoP === 2) A.sister(c, { x: ins.l + 92 * f, y: H * 0.8, s: 1.9 * f, t: T, pose: 'selam', mood: 'gulus' }); else A.hoca(c, ins.l + 92 * f, H * 0.8, f, T, !!Sound.current); text(dojoP === 2 ? 'Şahsenem\'in Becerileri' : "Hoca'nın Dojosu", W / 2 + 40 * f, ins.t + 34 * f, 28 * f);
  const n = M.length, gap = 8 * f, x1 = ins.l + 182 * f, cw = Math.min(150 * f, (W - ins.r - 16 - x1 - gap * (n - 1)) / n), ch = 262 * f, x0 = (x1 + W - ins.r - 16) / 2 - (n - 1) / 2 * (cw + gap), cy = H * 0.525;
  M.forEach((m, i) => {
    const own = save.up[m.id], ok = save.havuc >= m.price, x = x0 + i * (cw + gap) + (noT > 0 && !own && !ok ? Math.sin(T * 60) * 3 : 0), y = cy - ch / 2, box = () => A.rr(c, x - cw / 2, y, cw, ch, 20);
    box(); c.fillStyle = own ? '#d9f3c9' : '#fffaf0'; c.fill(); c.save(); box(); c.clip(); A.demo(c, x, y + 158 * f, 0.8 * f, m.id, save.belt, T + i * 0.3); c.restore(); box(); c.lineWidth = 4; c.strokeStyle = A.INK; c.stroke();
    NAME[m.id].split(' ').forEach((q, j) => text(q, x, y + (18 + j * 18) * f, 16.5 * f, A.INK, 'center', null));
    const ks = [...HOW[m.id]], r = 14.5 * f; ks.forEach((q, j) => keycap(x + (j - (ks.length - 1) / 2) * 35 * f, y + 192 * f, r, q.toLowerCase(), q < 'a'));
    const by = y + ch - 26 * f, s = ok && !own ? 1 + Math.sin(T * 6) * 0.03 : 1, bw = 96 * f * s; A.rr(c, x - bw / 2, by - 17 * f * s, bw, 34 * f * s, 17 * f); c.fillStyle = own ? '#7ccf6a' : ok ? '#ffd23f' : '#ddd3dc'; c.fill(); c.lineWidth = 3; c.strokeStyle = A.INK; c.stroke();
    if (own) tick(x, by, 13 * f); else { A.carrot(c, x - 22 * f, by, 0.8 * f, false, 0); text(String(m.price), x - 5 * f, by + 1, 20 * f, A.INK, 'left', null); }
    add(x, cy, cw, ch, () => buy(m));
  });
  for (let i = 0; i < 3; i++) A.oval(c, W / 2 + (40 + (i - 1) * 24) * f, H - ins.b - 14 * f, 6 * f, 6 * f, i === dojoP ? '#ffd23f' : '#ffffff', A.INK, 2.4); top('dolap', dolap); if (dojoP) round(ins.l + 34 * f, H - ins.b - 26 * f, 20 * f, '#ffd23f', 'geri', () => dojoP--); if (dojoP < 2) round(W - ins.r - 34 * f, H - ins.b - 26 * f, 20 * f, '#ffd23f', 'git', () => dojoP++);
}
/* giysi dolabı: kurdele, kimono, şapka, sırt */
function dolapScreen() {
  room(); const f = F0(), k = T % 6, bx = ins.l + 108 * f;
  A.oval(c, bx, H * 0.8, 74 * f, 13 * f, '#ff9cc0', A.INK, 3); A.bunny(c, { x: bx, y: H * 0.8, s: 1.7 * f, face: 1, pose: k > 4 ? 'sevin' : k > 2 && k < 2.6 ? 'yumruk' : 'dur', k: Math.min(1, (k - 2) / 0.08), belt: save.belt, ear: Math.sin(T * 1.6) * 0.3 - 0.35, t: T });
  text('Giysi Dolabı', W / 2 + 40 * f, ins.t + 30 * f, 28 * f);
  const tile = (row, i, own, on, price, go, icon) => {
    const poor = !own && save.havuc < price, r = 31 * f, x = bx + (206 + i * 76) * f + (noT > 0 && poor ? Math.sin(T * 60) * 2.5 : 0), y = (88 + row * 71) * f, box = () => A.rr(c, x - r, y - r, r * 2, r * 2, 14 * f);
    box(); c.fillStyle = on ? '#d9f3c9' : '#fffaf0'; c.fill(); c.save(); box(); c.clip(); icon(x, y); c.restore(); box(); c.lineWidth = on ? 5.5 : 3; c.strokeStyle = A.INK; c.stroke();
    if (on) { A.oval(c, x + r * 0.82, y - r * 0.78, 10 * f, 10 * f, '#7ccf6a', A.INK, 2.4); tick(x + r * 0.82, y - r * 0.78, 5 * f); }
    if (!own) { A.rr(c, x - 24 * f, y + r - 11 * f, 48 * f, 18 * f, 9 * f); c.fillStyle = poor ? '#ddd3dc' : '#ffd23f'; c.fill(); c.lineWidth = 2.2; c.strokeStyle = A.INK; c.stroke(); A.carrot(c, x - 13 * f, y + r - 2 * f, 0.38 * f, false, 0); text(String(price), x + 5 * f, y + r - 1.5 * f, 13 * f, A.INK, 'center', null); }
    add(x, y, r * 2, r * 2, go);
  };
  ['Kurdele', 'Kimono', 'Şapka', 'Sırt'].forEach((q, i) => text(q, bx + 164 * f, (88 + i * 71) * f, 18 * f, '#fff', 'right'));
  BOW.forEach(([, price], i) => tile(0, i, !i || save.bows[i], save.bow === i, price, () => pickBow(i), (x, y) => A.bow(c, x, y - 2 * f, 1.15 * f, bowCol(i))));
  const mini = (o, dx, dy, s) => (x, y) => A.bunny(c, { x: x + dx * f, y: y + dy * f, s: s * f, belt: save.belt, t: T, look: { gi: 0, hat: 0, back: 0, ...o } });
  WEAR.gi.forEach((p, i) => tile(1, i, !i || save.wear['gi' + i], save.look.gi === i, p, () => wear('gi', i), mini({ gi: i }, 0, 26, 1.05)));
  WEAR.hat.forEach((p, i) => i && tile(2, i - 1, save.wear['hat' + i], save.look.hat === i, p, () => wear('hat', i), mini({ hat: i }, -1, 58, 0.92)));
  WEAR.back.forEach((p, i) => i && tile(3, i - 1, save.wear['back' + i], save.look.back === i, p, () => wear('back', i), mini({ back: i }, 11, 27, 0.92)));
  top('dojo', dojo);
}
/* Şahsenem Albümü: kurtarılan kıyafetler ve kazanılan şapkalar */
function albumScreen() {
  room(); const f = F0(), x0 = W / 2 - 266 * f, sut = 5, got = Object.keys(save.album).length; text(`Şahsenem Albümü  ${got}/${S.FITS}`, W / 2, ins.t + 30 * f, 27 * f);
  A.FITS.forEach((q, i) => {
    const on = save.album[i], cw = 106 * f, ch = 138 * f, x = x0 + (i % sut) * 115 * f, y = (132 + (i >= sut ? 147 : 0)) * f, z = () => A.rr(c, x - cw / 2, y - ch / 2, cw, ch, 16 * f);
    z(); c.fillStyle = on ? ['#dcebff', '#ffdfe9', '#fff3cf', '#e3f6e4'][(i + (i > 3)) % 4] : '#cfc6d6'; c.fill(); c.save(); z(); c.clip(); if (on) A.sister(c, { x, y: y + 48 * f, s: 0.84 * f, fit: i, mood: 'gulus', pose: i % 3 === 1 ? 'selam' : 'dur', t: T + i }); c.restore(); z(); c.lineWidth = 3.6; c.strokeStyle = A.INK; c.stroke();
    if (on && giysi() === i) { A.oval(c, x + cw * 0.4, y - ch * 0.42, 11 * f, 11 * f, '#7ccf6a', A.INK, 2.4); tick(x + cw * 0.4, y - ch * 0.42, 5.5 * f); } add(x, y, cw, ch, () => giydir(i));
    if (on) text(q.ad, x, y + 59 * f, 12.5 * f, A.INK, 'center', null); else text('?', x, y, 58 * f, '#fff');
  });
  const px = x0 + sut * 115 * f - 12 * f; [5, 6, 7, 8].forEach((n, i) => {
    const own = save.wear['hat' + n], on = save.look.hat === n, r = 31 * f, x = px, y = (92 + i * 74) * f, z = () => A.rr(c, x - r, y - r, r * 2, r * 2, 14 * f); z(); c.fillStyle = on ? '#d9f3c9' : own ? '#fffaf0' : '#cfc6d6'; c.fill();
    c.save(); z(); c.clip(); c.globalAlpha = own ? 1 : 0.35; A.bunny(c, { x: x - f, y: y + 58 * f, s: 0.92 * f, belt: save.belt, t: T, look: { gi: 0, hat: n, back: 0 } }); c.globalAlpha = 1; c.restore(); z(); c.lineWidth = on ? 5.5 : 3; c.strokeStyle = A.INK; c.stroke();
    if (on) { A.oval(c, x + r * 0.82, y - r * 0.78, 10 * f, 10 * f, '#7ccf6a', A.INK, 2.4); tick(x + r * 0.82, y - r * 0.78, 5 * f); } add(x, y, r * 2, r * 2, () => wear('hat', n));
  });
  round(ins.l + 30, ins.t + 30, 20, '#fff', 'ev', menu); round(W - ins.r - 30, ins.t + 30, 20, '#fff', 'ses', toggle);
}
function wide(x, y, bw, bh, col, t, size, go, draw) { const f = F0(); A.rr(c, x - bw / 2, y - bh / 2, bw, bh, 20 * f); c.fillStyle = col; c.fill(); c.save(); A.rr(c, x - bw / 2, y - bh / 2, bw, bh, 20 * f); c.clip(); draw(); c.restore(); A.rr(c, x - bw / 2, y - bh / 2, bw, bh, 20 * f); c.lineWidth = 4; c.strokeStyle = A.INK; c.stroke(); t.forEach((q, i) => text(q, x + bw * 0.14, y + (i - (t.length - 1) / 2) * size * 1.15, size, A.INK, 'center', null)); add(x, y, bw, bh, go); }
function menuScreen() {
  c.save(); c.scale(sc, sc); A.backdrop(c, 'kiraz', VW, VH, T * 30, 0, T);
  const gy = 392; c.fillStyle = '#8fd16e'; c.beginPath(); c.moveTo(-5, VH + 5); c.lineTo(-5, gy); c.quadraticCurveTo(VW / 2, gy - 36, VW + 5, gy); c.lineTo(VW + 5, VH + 5); c.closePath(); c.fill(); c.lineWidth = 4; c.strokeStyle = A.INK; c.stroke();
  drawTree(VW * 0.97, gy + 6);
  const k = T % 5; A.moonLamp(c, VW * 0.125, 116, 0.82, starN(), T, 1); A.bunny(c, { x: VW * 0.13, y: gy + 14, s: 1.75, face: 1, pose: k > 3.2 && k < 3.75 ? 'yumruk' : k > 4 && k < 4.6 ? 'sevin' : 'dur', k: Math.min(1, (k - 3.2) / 0.08), belt: save.belt, ear: Math.sin(T * 1.6) * 0.12 - 0.08, t: T });
  for (let i = 0; i < 14; i++) A.oval(c, (A.hash(i) * VW * 1.3 + T * 24) % (VW + 20), (A.hash(i + 4) * VH + T * (20 + i)) % VH, 5, 3, '#ff9fc0', null, 0, T * 2 + i);
  c.restore();
  const f = Math.min(H / 390, (W - ins.l - ins.r) / 800), cx = Math.max(W * 0.6, ins.l + 200 * f + 290 * f); text('Karateci Tavşan', cx - 58 * f, H * 0.12, 38 * f, '#fff', 'center', A.INK, 0.22); text('ASYA', cx + 162 * f, H * 0.12, 38 * f, '#ff6fa3', 'center', A.INK, 0.2);
  const nextL = LV.findIndex(L => !save.done[L.no]);                            // sıradaki bölüm hafifçe büyüyüp küçülür, sonrakiler kilitlidir
  LV.forEach((L, i) => {
    if ((i > 14 ? 2 : i > 9 ? 1 : 0) !== page) return; const sut = i > 14 ? i - 15 : i % 10;
    const z = i === nextL ? 1 + Math.sin(T * 5) * 0.03 : 1, bw = 104 * f * z, bh = 100 * f * z, x = cx + (i % 5 - 2) * 113 * f + (lockT > 0 && lockI === i ? Math.sin(T * 60) * 4 : 0), y = H * 0.36 + (sut > 4 ? 111 * f : 0), S0 = A.THEME[L.theme].sky;
    A.rr(c, x - bw / 2, y - bh / 2, bw, bh, 18 * f); c.fillStyle = S0[1]; c.fill(); c.save(); c.clip(); c.fillStyle = A.THEME[L.theme].grass; c.fillRect(x - bw / 2, y + bh * 0.22, bw, bh * 0.3); c.fillStyle = A.THEME[L.theme].edge; c.fillRect(x - bw / 2, y + bh * 0.2, bw, bh * 0.05); c.restore(); A.rr(c, x - bw / 2, y - bh / 2, bw, bh, 18 * f); c.lineWidth = i === nextL ? 6 : 3.6; c.strokeStyle = i === nextL ? '#ffd23f' : A.INK; c.stroke(); if (i === nextL) { A.rr(c, x - bw / 2 - 3, y - bh / 2 - 3, bw + 6, bh + 6, 20 * f); c.lineWidth = 2.6; c.strokeStyle = A.INK; c.stroke(); }
    text(String(L.no), x - bw * 0.2, y - bh * 0.12, 40 * f); if (L.belt > before(L.no)) A.beltIcon(c, x + bw * 0.22, y - bh * 0.16, 0.36 * f, L.belt, T); else if (i === 14) A.sisHead(c, x + bw * 0.24, y - bh * 0.06, 0.52 * f, 'dur', T); else if (i > 14) A.kusak(c, x + bw * 0.23, y - bh * 0.16, 0.42 * f, T); else if (i > 9) A.plumeria(c, x + bw * 0.25, y - bh * 0.12, 1.35 * f, 0.2); else A.star(c, x + bw * 0.23, y - bh * 0.12, 15 * f, '#ffd23f', 5, A.INK);
    golds(x - 22 * f, y + bh * 0.35, save.gold[L.no], 0.5 * f, 22 * f); if (save.done[L.no]) { A.oval(c, x + bw * 0.42, y - bh * 0.42, 12 * f, 12 * f, '#fff', A.INK, 2.6); c.beginPath(); c.moveTo(x + bw * 0.42 - 6 * f, y - bh * 0.42); c.lineTo(x + bw * 0.42 - 1 * f, y - bh * 0.42 + 5 * f); c.lineTo(x + bw * 0.42 + 6 * f, y - bh * 0.42 - 5 * f); c.lineWidth = 3.4 * f; c.strokeStyle = '#2f7d3a'; c.stroke(); }
    if (!open(L.no)) {                                       // kilit: gri örtü + asma kilit
      A.rr(c, x - bw / 2, y - bh / 2, bw, bh, 18 * f); c.fillStyle = '#6b6078b8'; c.fill(); c.lineWidth = 3.6; c.strokeStyle = A.INK; c.stroke();
      const q = 17 * f; c.lineWidth = 11 * f; c.beginPath(); c.moveTo(x - q * 0.62, y); c.lineTo(x - q * 0.62, y - q * 0.7); c.arc(x, y - q * 0.7, q * 0.62, Math.PI, 0); c.lineTo(x + q * 0.62, y); c.stroke(); c.lineWidth = 5 * f; c.strokeStyle = '#e9e4ee'; c.stroke();
      A.rr(c, x - q, y - q * 0.2, q * 2, q * 1.6, 5 * f); c.fillStyle = '#ffd23f'; c.fill(); c.lineWidth = 3; c.strokeStyle = A.INK; c.stroke(); A.oval(c, x, y + q * 0.45, 3.4 * f, 3.4 * f, A.INK, null); c.fillStyle = A.INK; c.fillRect(x - 1.6 * f, y + q * 0.45, 3.2 * f, 8 * f); text(String(L.no), x, y + bh * 0.37, 19 * f);
    }
    add(x, y, bw, bh, () => start(i, true));
  });
  round(W - ins.r - 30, ins.t + 30, 20, '#fff', 'ses', toggle);
  const btn = (x, col, t, go, z, draw) => { const bw = 272 * f * z, bh = 50 * f * z, y = H * 0.89; A.rr(c, x - bw / 2, y - bh / 2, bw, bh, 22); c.fillStyle = col; c.fill(); c.lineWidth = 4; c.strokeStyle = A.INK; c.stroke(); draw(x - 104 * f, y); text(t, x + 22 * f, y + 1, 22 * f, A.INK, 'center', null); add(x, y, bw, bh, go); };
  btn(cx - 143 * f, canBuy() ? '#ffd23f' : '#fff1d0', "Hoca'nın Dojosu", dojo, pulse(), (x, y) => A.turtle(c, x, y, 0.85 * f, T, false));
  btn(cx + 143 * f, '#ffd9e6', 'Giysi Dolabı', dolap, 1, (x, y) => A.bow(c, x + 14 * f, y, 1.2 * f, bowCol(save.bow)));
  A.carrot(c, ins.l + 28, ins.t + 30, 1.1, false, 0); text(String(save.havuc), ins.l + 48, ins.t + 31, 26, '#fff', 'left');
  if (page === 1) {
    const y = H * 0.36 + 111 * f, ok = !!save.done[15], sx = lockT > 0 && lockI === 99 ? Math.sin(T * 60) * 4 : 0, bh = 92 * f;
    wide(cx - 114 * f + sx, y, 330 * f, bh, ok ? '#c49bff' : '#b9b0c4', ["Şahsenem'i", 'Kurtar!'], 25 * f, kurtar, () => { const x = cx - 222 * f + sx; A.count(c, x - 22 * f, y + 52 * f, 0.6 * f, T, {}); A.sisFit = save.fit; A.sisHead(c, x + 40 * f, y + 14 * f, 0.95 * f, 'dur', T); });
    wide(cx + 171 * f, y, 220 * f, bh, '#ffd9e6', ['Albüm', `${Object.keys(save.album).length} / ${S.FITS}`], 24 * f, album, () => { const x = cx + 108 * f; c.save(); c.translate(x, y); c.rotate(-0.12); A.rr(c, -27 * f, -33 * f, 54 * f, 66 * f, 6 * f); c.fillStyle = '#fffaf0'; c.fill(); c.lineWidth = 3; c.strokeStyle = A.INK; c.stroke(); A.plumeria(c, 0, 0, 1.7 * f, 0.2); c.restore(); });
  }
  if (page < 2) round(Math.min(W - ins.r - 24, cx + 306 * f), H * 0.36 + 55 * f, 20 * f, '#ffd23f', 'git', () => page++); if (page) round(cx - 306 * f, H * 0.36 + 55 * f, 20 * f, '#ffd23f', 'geri', () => page--);
}
let treeI = 0; while (A.hash(treeI * 3.3) >= 0.42) treeI++; const drawTree = (x, y) => A.prop(c, 'kiraz', treeI, x, y, T);
function rotateScreen() {
  c.fillStyle = '#ffd9e4'; c.fillRect(0, 0, W, H); const k = Math.min(1, (T % 2.4) / 0.9), a = -(1 - Math.pow(1 - k, 3)) * Math.PI / 2; c.save(); c.translate(W / 2, H * 0.4); c.rotate(a); A.rr(c, -46, -82, 92, 164, 16); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 6; c.strokeStyle = A.INK; c.stroke(); A.rr(c, -36, -66, 72, 132, 6); c.fillStyle = '#ffb0cb'; c.fill(); c.restore();
  A.bunny(c, { x: W / 2, y: H * 0.8, s: 1.5, pose: 'sevin', belt: save.belt, t: T, ear: 0 }); text('Telefonu yan çevir', W / 2, H * 0.88, Math.min(30, W * 0.075));
}
let hudIz = '', gizli = false;
const gizle = v => { if (v !== gizli) { gizli = v; cv.style.visibility = v ? 'hidden' : 'visible'; } };
function draw() {
  const oyun = scr === 'oyun', gl = GL.on && oyun && !portrait(), son = oyun && wonAll() && w.outro; GL.show(gl); if (GL.on && !oyun) isit();
  if (gl && !GL.kademe && !paused && !son) {                 // düğmeler de Pixi'de: üstteki ekran boyu tuval kapalı
    gizle(true); hudIz = ''; btns.length = 0; parcali = true; const t0 = Olcer.acik ? Olcer.simdi() : 0; hud(); balon(); parcali = false; if (Olcer.acik) Olcer.ol('düğmeler', Olcer.simdi() - t0); world(); return;
  }
  gizle(false); c.setTransform(dpr, 0, 0, dpr, 0, 0); const iz = gl && !paused && !son ? [W, H, keys.l, keys.r, keys.j, keys.k, touch.l, touch.r, touch.j, touch.k, save.mute, hint, w.L.no, w.mode, w.carrots, String(w.golds), w.boss && w.boss.hp, w.kalp && Math.round(w.kalp * 20), Sound.current, Math.floor(T * (hint || lost || w.p.boost > 0 ? 20 : Sound.current ? 10 : w.oda ? 5 : w.kalp >= 1 ? 8 : 1))].join() : '';
  if (iz && iz === hudIz) { world(); return; } hudIz = iz; btns = []; if (GL.on) c.clearRect(0, 0, W, H);      // hafif çizim: düğmeler ve sayaçlar yalnız değişince çizilir
  if (portrait()) { rotateScreen(); return; }
  if (scr === 'menu') menuScreen(); else if (scr === 'sahne') sceneScreen(); else if (scr === 'dojo') dojoScreen(); else if (scr === 'dolap') dolapScreen(); else if (scr === 'album') albumScreen(); else { world(); hud(); if (paused) { btns = []; panel(Math.min(W - 60, 330), 150); round(W / 2 - 84, H / 2, 34, '#fff', 'ev', menu); round(W / 2, H / 2, 34, '#fff', 'yine', () => start(lvl)); round(W / 2 + 84, H / 2, 38, '#ffd23f', 'git', () => { paused = false; clearInput(); }); } else if (son) winPanel(); }
  if (!paused) bubble();
}
function balon() { const id = Sound.current; if (!id || !Sound.LINES[id]) return; const en = Math.min(W, Math.max(300, W - ins.l - ins.r - 240)), y = Math.max(0, ins.t - 14); parca('balon', (W - en) / 2, y, en, 150, id, () => bubble('kutu')); parca('yuz', balonYer[0] - 46, Math.max(0, balonYer[1] - 60), 92, 110, id + vur(12, 1), () => bubble('yuz')); }
const olcBilgi = () => { const g = GL.stats; return `resim ${g.dokuMB || 0} MB, ${g.sayfa || 0} sayfa · çizim çağrısı ${g.cagri || 0} · ressam ${g.ressam ? 'açık' : 'yok' + (GL.ressamHata ? ' (' + GL.ressamHata + ')' : '')} · ${GL.on ? ['tam', 'hafif', 'düz'][GL.kademe] : 'düz'}${GL.why ? ' (' + GL.why + ')' : ''} · s${SURUM}`; };
function frame(t) {
  const ham = (t - last) / 1000 || 0, dt = Math.min(0.1, ham), olculur = scr === 'oyun' && !paused; last = t;
  if (Olcer.acik) { Olcer.bas(ham * 1000, w ? `B${lvl + 1} ${w.t.toFixed(0)}. sn` : scr, olculur && w.t > 0.2, olcBilgi); const t0 = Olcer.simdi(); update(dt); Olcer.ol('kurallar', Olcer.simdi() - t0); } else update(dt);
  draw(); if (olculur && scr === 'oyun' && w.t > 2) GL.tempo(ham); Sound.tick(); requestAnimationFrame(frame);
}
const G = window.Oyun = { get w() { return w; }, get scr() { return scr; }, get btns() { return btns; }, get save() { return save; }, get show() { return show; }, start, play, menu, dojo, dolap, album, kurtar, pads, set page(v) { page = v; }, bot: null, draw, update };   // deneme için
Sound.mute(save.mute); Sound.music('kiraz'); GL.init(); requestAnimationFrame(frame);
})();
