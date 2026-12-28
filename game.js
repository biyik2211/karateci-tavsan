// Ekranlar, dokunmatik tuşlar, kamera ve ana döngü. Kurallar engine.js içinde.
(function () {
'use strict';
const A = Art, E = Engine, DT = 1 / 60, VH = 470;         // VH: ekranda görünen dünya yüksekliği
const cv = document.getElementById('c'), c = cv.getContext('2d', { alpha: false }), safeEl = document.getElementById('safe');
const KEY = 'karateci-tavsan';
let save = { belt: 0, gold: {}, mute: false, havuc: 0, up: {}, bow: 0, bows: {}, done: null };   // havuc: birikmiş havuç, up: öğrenilen hareketler, done: biten bölümler
try { save = Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
if (!save.done) { save.done = {}; for (let i = 1; i <= Math.min(2, save.belt); i++) save.done[i] = 1; }              // v0.2 kaydından devam
const S = Scenes, LV = E.levels.map(f => { const { no, theme, belt } = f(); return { no, theme, belt }; });
const starN = () => LV.filter(L => L.no > 2 && L.no < 10 && save.done[L.no]).length, before = no => no > 1 ? LV[no - 2].belt : 0;
const BOW = [['#ff5f9a', 0], ['#9b6be0', 40], ['#4aa8f0', 40], ['#ffd23f', 40], ['#4fc79a', 40], [null, 120]];       // kurdele renkleri; sonuncu gökkuşağı
const bowCol = i => BOW[i][0] || `hsl(${T * 90 % 360},85%,64%)`; A.bowCol = () => bowCol(save.bow);
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };
let W, H, dpr, sc, VW, ins = { l: 0, r: 0, t: 0, b: 0 }, scr = 'menu', w = null, lvl = 0, paused = false, T = 0, acc = 0, last = 0;
let cam = { x: 0, y: 0 }, ear = 0, earV = 0, ph = 0, parts = [], shake = 0, px = 0, py = 0, pose = 'dur', hint = null, hintT = 0, winSaid = false, btns = [], stop = 0, paid = 0, noT = 0;
const canBuy = () => E.MOVES.some(m => !save.up[m.id] && save.havuc >= m.price);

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
cv.addEventListener('touchstart', e => { e.preventDefault(); Sound.unlock(); for (const t of e.changedTouches) if (hit(t.clientX, t.clientY)) ignore.add(t.identifier); readTouches(e); }, { passive: false });
cv.addEventListener('touchmove', e => { e.preventDefault(); readTouches(e); }, { passive: false });
cv.addEventListener('touchend', e => { e.preventDefault(); for (const t of e.changedTouches) { if (!live() || ignore.has(t.identifier)) tap(t.clientX, t.clientY); ignore.delete(t.identifier); } readTouches(e); }, { passive: false });
cv.addEventListener('touchcancel', e => { for (const t of e.changedTouches) ignore.delete(t.identifier); readTouches(e); });
cv.addEventListener('mouseup', e => tap(e.clientX, e.clientY));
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
let show = null;
function play(id, end) { full(); show = { list: S.scenes[id], i: -1, t: 0, end }; scr = 'sahne'; paused = false; parts = []; clearInput(); Sound.hush(); A.sceneBelt = save.belt; nextPanel(); }
function nextPanel() {
  if (++show.i >= show.list.length) return endShow(); const q = show.list[show.i]; show.t = 0; show.quiet = 0; if (show.th !== q.th) Sound.music(show.th = q.th); if (q.say === 'g_6' || q.say === 's3_3') Sound.FX.star(); Sound.list([q.say]);
}
function endShow() { const f = show.end; Sound.hush(); f(); }
function start(i, story) {
  if (story && S.scenes['b' + (i + 1)]) return play('b' + (i + 1), () => start(i));
  full(); lvl = i; w = E.createWorld(E.levels[i](), save.up); paid = 0; scr = 'oyun'; paused = false; parts = []; ear = earV = 0; pose = 'dur'; hint = null; winSaid = false; acc = 0; stop = 0;
  px = w.p.x; py = w.p.y; cam.x = px - VW * 0.35; cam.y = py - VH * 0.6; clearInput(); Sound.hush(); Sound.music(w.L.theme);
}
function menu() { scr = 'menu'; w = null; paused = false; parts = []; clearInput(); Sound.hush(); Sound.music('kiraz'); }
function dojo() { menu(); scr = 'dojo'; Sound.say('dojo'); }
function buy(m) {
  if (save.up[m.id]) return Sound.list([m.id]);
  if (save.havuc < m.price) { noT = 0.4; Sound.FX.no(); return Sound.list(['az']); }
  save.havuc -= m.price; save.up[m.id] = 1; store(); Sound.FX.buy(); Sound.list([m.id]);
}
function pickBow(i) {
  if (i && !save.bows[i]) { if (save.havuc < BOW[i][1]) { noT = 0.4; Sound.FX.no(); return Sound.list(['az']); } save.havuc -= BOW[i][1]; save.bows[i] = 1; Sound.FX.gold(); }
  if (save.bow !== i) { save.bow = i; Sound.list(['kurdele']); } store();
}
const HINT = { salla: 'j', yaprak: 'j', ruzgar: 'j', jole: 'j', cikolata: 'j', kestane: 'k', kristal: 'k', kkapi: 'k', esne: 'k', sapla: 'k', kos: 'r', zipla: 'j', yuksek: 'j', suzul: 'j', duvar: 'j', yuvar: 'j', karate: 'k', fener: 'k', gong: 'k', catlak2: 'k', ejd: 'k', tahta: 'k', sersem: 'k' };
function puff(x, y, n, cols, v = 160, kind = 'top') { for (let i = 0; i < n && parts.length < 160; i++) { const a = Math.random() * A.TAU, s = v * (0.4 + Math.random()); parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - v * 0.4, t: 0, l: 0.45 + Math.random() * 0.4, r: 4 + Math.random() * 7, col: cols[i % cols.length], kind }); } }
const FIRST = { turp: 'turp', kostebek: 'k_1', karga: 'g_5' };
const PR = ['aferin', 'harika', 'super'];
function handle(ev) {
  for (const e of ev) {
    if (Sound.FX[e.e] && !(e.e === 'land' && e.v < 260)) Sound.FX[e.e]();
    if (e.e === 'say') { Sound.say(e.id); if (HINT[e.id]) { hint = HINT[e.id]; hintT = 7; } }
    if (e.e === 'jump' || (e.e === 'land' && e.v > 300)) puff(e.x, e.y, 5, ['#ffffff'], 70);
    if (e.e === 'djump') puff(e.x, e.y, 9, ['#bff8ff', '#ffffff'], 110, 'yildiz');
    if (e.e === 'carrot') puff(e.x, e.y, 5, ['#ffd23f', '#ffffff'], 110, 'yildiz');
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
    if (e.e === 'star') { puff(e.x, e.y, 30, ['#ffd23f', '#fff3a6', '#ffffff'], 330, 'yildiz'); shake = 8; stop = 0.12; }
    if (e.e === 'say' && w.boss && e.id === FIRST[w.boss.kind]) Sound.music('boss');
    if (e.e === 'win') {
      save.done[w.L.no] = 1; if (w.boss) Sound.music(w.L.theme);
      const L = w.L, g = save.gold[L.no] || [0, 0, 0]; save.gold[L.no] = g.map((v, i) => v || w.golds[i]); w.oldBelt = save.belt; save.belt = Math.max(save.belt, L.belt); store(); hint = null;
    }
  }
}
const wonAll = () => w.mode === 'win' && w.winT > 3.4 && (!Sound.current || w.winT > 16), outroDue = () => wonAll() && !w.outro;
function update(dt) {
  T += dt; hintT -= dt; noT -= dt; if (hintT <= 0) hint = null;
  if (scr === 'sahne' && !portrait()) { show.t += dt; show.quiet = Sound.current ? 0 : show.quiet + dt; if (show.t > 1.5 && show.quiet > 0.9) nextPanel(); return; }
  if (scr !== 'oyun' || paused || portrait()) return;
  if (outroDue()) { w.outro = true; if (S.scenes['s' + w.L.no]) return play('s' + w.L.no, () => { scr = 'oyun'; Sound.music(w.L.theme); }); }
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
    if (p.atk && Math.random() < 0.6) parts.push({ x: p.x + p.face * 26, y: p.y - 24, vx: 0, vy: 0, t: 0, l: 0.22, r: 13, col: '#ffffff', kind: 'top' });
    if (stop > 0) break;
  }
  const p = w.p;
  pose = p.hurt > 0 ? 'vur' : p.atk || (!p.on ? (p.slide ? 'duvar' : p.glide ? 'suz' : p.vy < 0 ? 'zip' : 'dus') : Math.abs(p.gs) > 40 ? 'kos' : 'dur');
  for (const q of parts) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += (q.kind === 'tahta' || q.kind === 'konfeti' ? 700 : 120) * dt; if (q.kind === 'konfeti') { q.vy = Math.min(q.vy, 110); q.x += Math.sin(q.t * 6 + q.r) * 40 * dt; } }
  parts = parts.filter(q => q.t < q.l); shake *= Math.pow(0.001, dt);
  const b = w.boss, arena = b && b.active, tx = arena ? (b.a + b.b) / 2 - VW / 2 + (p.x - (b.a + b.b) / 2) * 0.35 : p.x - VW * 0.42 + p.vx * 0.26, ty = arena && b.kind === 'karga' ? b.y0 - VH * 0.77 : p.y - VH * 0.6;
  cam.x += (tx - cam.x) * (1 - Math.pow(0.004, dt)); const far = Math.abs(ty - cam.y) > 90; cam.y += (ty - cam.y) * (1 - Math.pow(p.on || far ? 0.01 : 0.25, dt));
  if (!Number.isFinite(cam.x + cam.y)) cam = { x: tx || 0, y: ty || 0 };
  cam.x = Math.max(0, Math.min(w.L.w - VW, cam.x));
  if (w.mode === 'win') {
    if (!winSaid && w.winT > 1) { winSaid = true; const say = [...(S.after[w.L.no] || []), ...(canBuy() ? ['yeter'] : [])]; if (say.length) Sound.list(say); }
    if (w.winT > 0.6 && w.winT < 6 && Math.random() < 0.5) parts.push({ x: cam.x + Math.random() * VW, y: cam.y - 10, vx: 0, vy: 60, t: 0, l: 5, r: 5 + Math.random() * 4, col: ['#ff6fa3', '#ffd23f', '#7fd3ff', '#fff'][Math.random() * 4 | 0], kind: 'konfeti' });
  }
}

/* ---------- çizim ---------- */
function text(s, x, y, px, col = '#fff', al = 'center', ink = A.INK, lw = 0.2) { c.font = `bold ${px}px ${A.FONT}`; c.textAlign = al; c.textBaseline = 'middle'; c.lineJoin = 'round'; if (ink) { c.lineWidth = px * lw; c.strokeStyle = ink; c.strokeText(s, x, y); } c.fillStyle = col; c.fillText(s, x, y); }
function world() {
  const L = w.L, p = w.p, th = L.theme, a = stop > 0 ? 1 : acc / DT, x = px + (p.x - px) * a, y = py + (p.y - py) * a;
  c.save(); c.scale(sc, sc); A.backdrop(c, th, VW, VH, cam.x, cam.y, T);
  if (shake > 0.5) c.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
  c.translate(-cam.x, -cam.y); const x0 = cam.x - 140, x1 = cam.x + VW + 140, see = o => o.x > x0 && o.x < x1;
  const g = q => E.ground(L, q), caves = L.caves.filter(v => v.x2 > x0 && v.x1 < x1), inCave = q => caves.some(v => q > v.x1 - 40 && q < v.x2 + 40), blocks = L.blocks.filter(o => o.x2 > x0 && o.x1 < x1);
  for (const v of caves) A.caveBack(c, v, th);
  for (let i = Math.floor(x0 / 210); i < x1 / 210; i++) { const q = i * 210 + A.hash(i) * 120, y1 = g(q); if (q > 40 && y1 === y1 && !inCave(q) && Math.abs(g(q - 26) - y1) < 24 && Math.abs(g(q + 26) - y1) < 24 && !(w.boss && q > w.boss.a - 60 && A.hash(i * 3.3) < 0.4) && !(w.boards && Math.abs(q - w.boards.x - 80) < 220)) A.prop(c, th, i, q, y1, T); }
  for (const q of L.winds) if (q.x2 > x0 && q.x1 < x1) A.wind(c, q, T);
  if (L.liquid) A.liquid(c, L, x0, x1, cam.y + VH + 30, T);
  if (w.boss) { A.gate(c, w.boss.a + 20, w.boss.y0); A.gate(c, w.boss.b + 60, w.boss.y0); }
  for (const o of blocks) if (o.type === 'kapi') A.door(c, o, g(o.x1), th, w.t);
  for (const q of L.plats) if (q.x2 > x0 && q.x1 < x1) A.platform(c, q, th, T);
  for (const o of blocks) if (o.type === 'blok') A.block(c, o, th, T);
  w.gongs.filter(see).forEach(q => A.gong(c, q, th, T));
  if (w.boards && w.boards.x > x0 - 300 && w.boards.x < x1) A.boards(c, w.boards, T);
  A.ground(c, L, x0, x1, cam.y + VH + 30, th); for (const r of L.ices) if (r[1] > x0 && r[0] < x1) A.iceTop(c, L, r, x0, x1);
  w.crystals.filter(see).forEach(s => A.crystal(c, s, T)); if (L.star && see(L.star) && w.mode === 'play') A.piece(c, L.star.x, L.star.y, 1.25, T);
  for (const o of blocks) if (o.type === 'tas' && !o.gone) A.block(c, o, th, T);
  for (const q of L.plats) if (q.kind === 'kapak' && !q.gone && !q.cave.hide && q.x2 > x0 && q.x1 < x1) A.cover(c, q, th);
  w.springs.filter(see).forEach(s => A.spring(c, s, th, T)); w.lamps.filter(see).forEach(s => A.lamp(c, s, T));
  for (const q of w.items) if (!q.got && see(q)) A.carrot(c, q.x, q.y + Math.sin(T * 3 + q.x * 0.02) * 3, 0.86, false, T);
  for (const q of w.gold) if (!q.got && see(q)) A.carrot(c, q.x, q.y + Math.sin(T * 3) * 4, 1.35, true, T);
  w.foes.filter(see).forEach(f => A.foe(c, f, T)); if (w.boss) A.boss(c, w.boss, T);
  for (const q of w.drops) A.pebble(c, q);
  for (const q of w.waves) A.wave(c, q, w.boss.y0);
  for (const v of caves) if (v.hide) A.hidden(c, v, th, L.plats.find(q => q.cave === v && q.catlak));
  A.fxBack(c, x, y, p.atk, p.face, p.ch, T);
  if (!A.THEME[th].day && !L.dark) { c.globalAlpha = 0.13; A.oval(c, x, y - 36, 84, 84, '#dffcff', null); c.globalAlpha = 1; }
  if (!(p.inv > 0 && p.hurt <= 0 && w.mode === 'play' && Math.floor(T * 14) % 2)) {
    const wn = w.mode === 'win' && p.on, k = p.atk === 'yumruk' ? Math.min(1, (0.26 - p.atkT) / 0.07) : 1;
    let po = pose; if (wn) po = w.winT < 1 ? 'dur' : w.winT < 2.4 ? 'selam' : 'sevin';
    A.bunny(c, { x, y, face: p.slide ? p.wall : p.atk === 'donen' && Math.sin(T * 26) < 0 ? -p.face : p.face, rot: p.on ? Math.atan(p.slope) * 0.75 : 0, pose: po, ph, k: po === 'selam' ? Math.sin(Math.min(1, (w.winT - 1) / 1.4) * Math.PI) : k, belt: w.mode === 'win' && w.winT > 2.4 ? L.belt : before(L.no), ear, t: T, mood: p.hurt > 0 ? 'ah' : wn ? 'mutlu' : '' });
    A.fxFront(c, x, y, p.atk, p.face, T);
  }
  if (L.star && w.mode === 'win') A.piece(c, x, y - 122, 1.1, T);
  for (const q of parts) { const k = 1 - q.t / q.l; c.globalAlpha = Math.min(1, k * 1.6); if (q.kind === 'yildiz') A.star(c, q.x, q.y, q.r * (0.6 + k), q.col, 5, null, 0.45, q.t * 5); else if (q.kind === 'tahta' || q.kind === 'konfeti') { c.save(); c.translate(q.x, q.y); c.rotate(q.t * 7 + q.r); c.fillStyle = q.col; c.fillRect(-q.r, -q.r * 0.4, q.r * 2, q.r * 0.8); c.restore(); } else A.oval(c, q.x, q.y, q.r * (0.4 + k * 0.6), q.r * (0.4 + k * 0.6), q.col, null); } c.globalAlpha = 1;
  // yapraklar (gündüz) ve ateş böcekleri (gece): ekrana bağlı
  const fx = A.THEME[th].fx; if (fx === 'snow' || fx === 'sprinkle') flakes(fx, cam.x, cam.y); else for (let i = 0; i < 16; i++) { const s = 20 + A.hash(i) * 26, bx = cam.x + ((A.hash(i + 5) * VW * 1.2 - T * s - cam.x * 0.4) % (VW + 40) + VW + 40) % (VW + 40) - 20, by = cam.y + (A.hash(i + 9) * VH + T * (fx === 'petal' ? s : 4)) % VH;
    if (fx === 'petal') A.oval(c, bx, by, 5, 3, '#ff9fc0', null, 0, T * 2 + i); else { const k = 0.35 + 0.65 * Math.abs(Math.sin(T * 1.5 + i)); c.globalAlpha = 0.2 * k; A.oval(c, bx, by, 13, 13, '#d9ff8a', null); c.globalAlpha = k; A.oval(c, bx, by, 2.8, 2.8, '#f2ffc4', null); c.globalAlpha = 1; } }
  if (L.dark) {
    const H = [[x - cam.x, y - 34 - cam.y, w.mode === 'win' ? 420 : 205]]; for (const s of w.crystals) if (s.on && s.x > x0 - 200 && s.x < x1 + 200) H.push([s.x - cam.x, s.y - cam.y, 330 * Math.min(1, 0.3 + s.t * 2)]); else if (see(s)) H.push([s.x - cam.x, s.y - cam.y, 62]);
    for (const o of [...w.lamps, ...w.gold.filter(q => !q.got)]) if (see(o)) H.push([o.x - cam.x, o.y - cam.y, 95]); if (w.boss && w.boss.active) H.push([w.boss.x - cam.x, w.boss.y0 - 60 - cam.y, 230]);
    c.translate(cam.x, cam.y); A.dark(c, VW, VH, H);
  }
  c.restore();
}
function flakes(fx, cx, cy) { for (let i = 0; i < 34; i++) { const s = 26 + A.hash(i) * 34, x = cx + ((A.hash(i + 5) * VW * 1.3 + Math.sin(T + i) * 14 - T * 14 - cx * 0.5) % (VW + 40) + VW + 40) % (VW + 40) - 20, y = cy + (A.hash(i + 9) * VH + T * s) % VH; if (fx === 'snow') A.oval(c, x, y, 2 + A.hash(i + 2) * 3, 2 + A.hash(i + 2) * 3, '#ffffff', null); else if (i % 2) { c.save(); c.translate(x, y); c.rotate(T + i); c.fillStyle = ['#ff7fb0', '#7fd8c0', '#ffd23f', '#9b8cff'][i % 4]; c.fillRect(-5, -1.8, 10, 3.6); c.restore(); } } }
/* hikâye sahnesi */
function sceneScreen() {
  const q = show.list[show.i], th = q.th, F = A.THEME[th], gy = VH * 0.83, k = Math.min(1, VW / 860), m = VW / 2, who = S.who(q.say), talk = Sound.current === q.say;
  c.save(); c.scale(sc, sc); A.backdrop(c, th, VW, VH, 420, 0, T);
  c.beginPath(); c.moveTo(-9, VH + 9); c.lineTo(-9, gy + 6); c.quadraticCurveTo(m, gy - 22, VW + 9, gy + 6); c.lineTo(VW + 9, VH + 9); c.closePath(); c.fillStyle = F.grass; c.fill(); c.lineWidth = 4; c.strokeStyle = F.ink; c.stroke();
  if (th === 'magara') { c.globalAlpha = 0.25; A.oval(c, m, gy - 60, 330, 190, '#8ef0ff', null); c.globalAlpha = 1; }
  for (const [kind, x, o = {}] of [...q.cast].sort((a, b) => (b[0] === 'fener') - (a[0] === 'fener'))) A.actor(c, kind, m + x * k, gy + 2 + Math.abs(x) / 340 * 6, o, T, talk && kind === who);   // fenerin ışığı kimseyi örtmesin
  if (F.fx === 'snow' || F.fx === 'sprinkle') flakes(F.fx, 0, 0);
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
  if (icon === 'dojo') { c.moveTo(-12, -7); c.quadraticCurveTo(0, -3, 12, -7); c.moveTo(-9, -1); c.lineTo(9, -1); c.moveTo(-7, -5); c.lineTo(-7, 11); c.moveTo(7, -5); c.lineTo(7, 11); c.stroke(); }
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
function bubble() {
  const id = Sound.current; if (!id || !Sound.LINES[id]) return; const s = Sound.LINES[id], dj = scr === 'dojo', f = dj ? Math.max(13, H * 0.038) : Math.max(14, Math.min(21, H * 0.05)); c.font = `bold ${f}px ${A.FONT}`;
  const max = W - ins.l - ins.r - (dj ? 120 : 400), tw = Math.min(c.measureText(s).width, max), rows = []; let r = '';
  for (const q of s.split(' ')) { if (r && c.measureText(r + ' ' + q).width > tw + 2) { rows.push(r); r = q; } else r = r ? r + ' ' + q : q; } rows.push(r);
  const bw = tw + f * 4.4, bh = Math.max(f * 2.6, rows.length * f * 1.3 + f), x = W / 2 - bw / 2, y = dj ? H - ins.b - bh - 3 : ins.t + 10;   // dojoda altta: üstte kurdeleler var
  A.rr(c, x, y, bw, bh, 18); c.fillStyle = '#fffdf6ee'; c.fill(); c.lineWidth = 3; c.strokeStyle = A.INK; c.stroke();
  const who = S.who(id), ix = x + f * 1.5, iy = y + bh / 2 + f * 0.95;
  if (who === 'karga') A.crow(c, { x: ix - f * 0.2, y: iy, st: 'dur', dir: 1, s: f / 44, t: 0 }, T, true); else if (who === 'kostebek') A.mole(c, { x: ix, y: iy, st: 'dur', dir: 1, s: f / 54, t: 0, calm: 1 }, T, true); else if (who === 'kurbaga') A.frog(c, ix, iy, f / 30, T, true); else if (who === 'turp') { A.oval(c, x + f * 1.5, y + bh / 2, f * 0.95, f * 0.95, '#ef6aa0', A.INK, 2.6); A.star(c, x + f * 1.5, y + bh / 2 - f, f * 0.5, '#58b65a', 5, A.INK); c.fillStyle = A.INK; for (const d of [-1, 1]) { c.beginPath(); c.arc(x + f * (1.5 + d * 0.35), y + bh / 2, f * 0.13, 0, 7); c.fill(); } } else A.turtle(c, x + f * 1.5, y + bh / 2 - 2, f / 23, T, true);
  rows.forEach((q, i) => text(q, x + f * 3, y + bh / 2 + (i - (rows.length - 1) / 2) * f * 1.3, f, A.INK, 'left', null));
}
function golds(x, y, g, s, gap) { for (let i = 0; i < 3; i++) { c.globalAlpha = g && g[i] ? 1 : 0.28; A.carrot(c, x + i * gap, y, s, !!(g && g[i]), 0); } c.globalAlpha = 1; }
function hud() {
  const y = ins.t + 30, l = ins.l + 30; round(l, y, 20, '#fff', 'dur', () => { paused = true; clearInput(); });
  if (w.mode === 'play') { A.carrot(c, l + 44, y, 1, false, 0); text(String(w.carrots), l + 62, y + 1, 24, '#fff', 'left'); golds(W - ins.r - 122, y, w.golds, 0.78, 28); }
  round(W - ins.r - 30, y, 20, '#fff', 'ses', toggle);
  if (w.mode === 'play' && !paused) { const p = pads(), on = q => keys[q] || touch[q]; for (const q of ['l', 'r', 'j', 'k']) pad(p[q], p.u, q, on(q)); }
  if (w.boss && w.boss.active && w.mode === 'play') for (let i = 0; i < 3; i++) A.star(c, W / 2 + (i - 1) * 34, H - ins.b - 26, 14, i < w.boss.hp ? '#ff8a2a' : '#ffffff55', 5, A.INK);
}
function panel(bw, bh) { c.fillStyle = '#3b2a4566'; c.fillRect(0, 0, W, H); const x = W / 2 - bw / 2, y = H / 2 - bh / 2; A.rr(c, x, y, bw, bh, 28); c.fillStyle = '#fffaf0'; c.fill(); c.lineWidth = 4; c.strokeStyle = A.INK; c.stroke(); return [x, y]; }
function winPanel() {
  const L = w.L, bw = Math.min(W - 60, 470), bh = Math.min(H - 24, 290), f = bh / 290; panel(bw, bh); const y = H / 2 - bh / 2; btns = [];
  const neu = L.belt > before(L.no); if (neu) A.beltIcon(c, W / 2, y + 62 * f, 1.25 * f, L.belt, T); else A.piece(c, W / 2, y + 66 * f, 1.2 * f, T);
  text(neu ? ['', 'SARI', 'TURUNCU', 'YEŞİL', 'MAVİ', 'MOR', 'KAHVERENGİ', 'SİYAH'][L.belt] + ' KUŞAK!' : `${L.no - 2}. YILDIZ!`, W / 2, y + 138 * f, 30 * f, neu ? (L.belt === 7 ? '#fff' : A.BELT[L.belt]) : '#ffd23f');
  A.carrot(c, W / 2 - 128 * f, y + 180 * f, f, false, 0); text(`${w.carrots}`, W / 2 - 108 * f, y + 181 * f, 25 * f, A.INK, 'left', null); golds(W / 2 + 22 * f, y + 180 * f, w.golds, 1.05 * f, 40 * f);
  const by = y + bh - 46 * f, r = 30 * f; const nx = L.no < E.levels.length, n = nx ? 4 : 3, at = i => W / 2 + (i - (n - 1) / 2) * 80 * f;
  round(at(0), by, r, '#fff', 'ev', menu); round(at(1), by, r, '#fff', 'yine', () => start(lvl)); round(at(2), by, r * pulse() * (canBuy() ? 1.08 : 1), canBuy() ? '#ff9cc0' : '#fff', 'dojo', dojo);
  if (nx) round(at(3), by, r * 1.12, '#ffd23f', 'git', () => start(lvl + 1, true));
}
/* Hoca'nın dojosu: havuçla hareket öğrenme */
function keycap(x, y, r, id, held) {                        // hangi tuşa nasıl basılacağını resimle anlatır
  A.oval(c, x, y, r, r, id === 'j' ? '#ffd9e6' : '#ffe8a3', A.INK, 2.6); c.strokeStyle = A.INK; c.lineCap = c.lineJoin = 'round';
  if (id === 'j') { c.lineWidth = r * 0.24; c.beginPath(); c.moveTo(x, y + r * 0.5); c.lineTo(x, y - r * 0.5); c.moveTo(x - r * 0.4, y - r * 0.1); c.lineTo(x, y - r * 0.5); c.lineTo(x + r * 0.4, y - r * 0.1); c.stroke(); }
  else A.bunny(c, { x: x - r * 0.12, y: y + r * 0.62, s: r / 62, pose: 'ucan', belt: save.belt, ear: -0.9, t: 1 });
  if (held) { c.beginPath(); c.arc(x, y, r + 5, -Math.PI / 2, -Math.PI / 2 + A.TAU * Math.min(1, (T % 1.8) / 0.95)); c.lineWidth = 5; c.strokeStyle = '#ff8a2a'; c.stroke(); }
}
const NAME = { don: 'Dönen Tekme', gok: 'Göktaşı Tekmesi', ejd: 'Ejder Yumruğu' };
function dojoScreen() {
  c.save(); c.scale(sc, sc); const g = VH * 0.8; c.fillStyle = '#ffe7c7'; c.fillRect(0, 0, VW, VH); c.strokeStyle = '#d9a873'; c.lineWidth = 5; c.fillStyle = '#fff8e6';
  for (let x = -30; x < VW; x += 128) { c.fillRect(x, 64, 116, g - 84); c.strokeRect(x, 64, 116, g - 84); c.lineWidth = 2.6; c.beginPath(); c.moveTo(x + 58, 64); c.lineTo(x + 58, g - 20); c.moveTo(x, 170); c.lineTo(x + 116, 170); c.moveTo(x, 270); c.lineTo(x + 116, 270); c.stroke(); c.lineWidth = 5; }
  c.fillStyle = '#c98d5b'; c.fillRect(0, 0, VW, 26); c.fillStyle = '#e2b27c'; c.fillRect(0, g, VW, VH - g); c.strokeStyle = A.INK; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 26); c.lineTo(VW, 26); c.moveTo(0, g); c.lineTo(VW, g); c.stroke(); c.restore();
  const f = Math.min(H / 390, (W - ins.l - ins.r) / 800), tx = ins.l + 92 * f, ty = H * 0.8;
  A.hoca(c, tx, ty, f, T, !!Sound.current);
  const cw = 176 * f, ch = 262 * f, x0 = ins.l + 186 * f + cw / 2, cy = H * 0.575, gap = Math.min(20 * f, (W - ins.r - 24 - (ins.l + 186 * f) - 3 * cw) / 2);
  E.MOVES.forEach((m, i) => {
    const own = save.up[m.id], ok = save.havuc >= m.price, x = x0 + i * (cw + gap) + (noT > 0 && !own && !ok ? Math.sin(T * 60) * 3 : 0), top = cy - ch / 2;
    A.rr(c, x - cw / 2, top, cw, ch, 22); c.fillStyle = own ? '#d9f3c9' : '#fffaf0'; c.fill(); c.lineWidth = 4; c.strokeStyle = A.INK; c.stroke();
    text(NAME[m.id], x, top + 22 * f, 18 * f, A.INK, 'center', null); A.demo(c, x, top + 146 * f, 0.88 * f, m.id, save.belt, T + i * 0.3);
    const ky = top + 184 * f, r = 17 * f; if (m.id === 'don') { keycap(x - 21 * f, ky, r, 'k'); keycap(x + 21 * f, ky, r, 'k'); } if (m.id === 'gok') for (const [d, q] of [[-42, 'j'], [0, 'k'], [42, 'k']]) keycap(x + d * f, ky, r, q); if (m.id === 'ejd') keycap(x, ky, r, 'k', true);
    const by = top + ch - 28 * f, s = ok && !own ? 1 + Math.sin(T * 6) * 0.03 : 1; A.rr(c, x - 62 * f * s, by - 18 * f * s, 124 * f * s, 36 * f * s, 18 * f); c.fillStyle = own ? '#7ccf6a' : ok ? '#ffd23f' : '#ddd3dc'; c.fill(); c.lineWidth = 3; c.strokeStyle = A.INK; c.stroke();
    if (own) { c.lineWidth = 6 * f; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - 12 * f, by); c.lineTo(x - 3 * f, by + 9 * f); c.lineTo(x + 14 * f, by - 9 * f); c.stroke(); } else { A.carrot(c, x - 24 * f, by, 0.85 * f, false, 0); text(String(m.price), x - 4 * f, by + 1, 22 * f, A.INK, 'left', null); }
    add(x, cy, cw, ch, () => buy(m));
  });
  BOW.forEach(([, price], i) => {                            // kurdele renkleri
    const own = !i || save.bows[i], r = 19 * f, x = W / 2 + (i - 2.1) * 58 * f, y = ins.t + 27 * f; A.oval(c, x, y, r, r, save.bow === i ? '#fff3b8' : '#fffaf0', A.INK, save.bow === i ? 5 : 2.6); A.bow(c, x, y, 0.85 * f, bowCol(i));
    if (!own) { A.rr(c, x - 21 * f, y + 13 * f, 42 * f, 17 * f, 8 * f); c.fillStyle = save.havuc >= price ? '#ffd23f' : '#ddd3dc'; c.fill(); c.lineWidth = 2.2; c.strokeStyle = A.INK; c.stroke(); A.carrot(c, x - 11 * f, y + 21 * f, 0.36 * f, false, 0); text(String(price), x + 5 * f, y + 22 * f, 12 * f, A.INK, 'center', null); }
    add(x, y, 46 * f, 46 * f, () => pickBow(i));
  });
  round(ins.l + 30, ins.t + 30, 20, '#fff', 'ev', menu); A.carrot(c, ins.l + 74, ins.t + 30, 1.1, false, 0); text(String(save.havuc), ins.l + 94, ins.t + 31, 26, '#fff', 'left'); round(W - ins.r - 30, ins.t + 30, 20, '#fff', 'ses', toggle);
}
function menuScreen() {
  c.save(); c.scale(sc, sc); A.backdrop(c, 'kiraz', VW, VH, T * 30, 0, T);
  const gy = 392; c.fillStyle = '#8fd16e'; c.beginPath(); c.moveTo(-5, VH + 5); c.lineTo(-5, gy); c.quadraticCurveTo(VW / 2, gy - 36, VW + 5, gy); c.lineTo(VW + 5, VH + 5); c.closePath(); c.fill(); c.lineWidth = 4; c.strokeStyle = A.INK; c.stroke();
  drawTree(VW * 0.97, gy + 6);
  const k = T % 5; A.moonLamp(c, VW * 0.125, 116, 0.82, starN(), T, 1); A.bunny(c, { x: VW * 0.13, y: gy + 14, s: 1.75, face: 1, pose: k > 3.2 && k < 3.75 ? 'yumruk' : k > 4 && k < 4.6 ? 'sevin' : 'dur', k: Math.min(1, (k - 3.2) / 0.08), belt: save.belt, ear: Math.sin(T * 1.6) * 0.12 - 0.08, t: T });
  for (let i = 0; i < 14; i++) A.oval(c, (A.hash(i) * VW * 1.3 + T * 24) % (VW + 20), (A.hash(i + 4) * VH + T * (20 + i)) % VH, 5, 3, '#ff9fc0', null, 0, T * 2 + i);
  c.restore();
  const f = Math.min(H / 390, (W - ins.l - ins.r) / 800), cx = Math.max(W * 0.6, ins.l + 200 * f + 290 * f); text('Karateci Tavşan', cx - 58 * f, H * 0.12, 38 * f, '#fff', 'center', A.INK, 0.22); text('ASYA', cx + 162 * f, H * 0.12, 38 * f, '#ff6fa3', 'center', A.INK, 0.2);
  const nextL = LV.findIndex(L => !save.done[L.no]);                            // sıradaki bölüm hafifçe büyüyüp küçülür; hiçbiri kilitli değildir
  LV.forEach((L, i) => {
    const z = i === nextL ? 1 + Math.sin(T * 5) * 0.03 : 1, bw = 104 * f * z, bh = 100 * f * z, x = cx + (i % 5 - 2) * 113 * f, y = H * 0.36 + (i > 4 ? 111 * f : 0), S0 = A.THEME[L.theme].sky;
    A.rr(c, x - bw / 2, y - bh / 2, bw, bh, 18 * f); c.fillStyle = S0[1]; c.fill(); c.save(); c.clip(); c.fillStyle = A.THEME[L.theme].grass; c.fillRect(x - bw / 2, y + bh * 0.22, bw, bh * 0.3); c.fillStyle = A.THEME[L.theme].edge; c.fillRect(x - bw / 2, y + bh * 0.2, bw, bh * 0.05); c.restore(); A.rr(c, x - bw / 2, y - bh / 2, bw, bh, 18 * f); c.lineWidth = i === nextL ? 6 : 3.6; c.strokeStyle = i === nextL ? '#ffd23f' : A.INK; c.stroke(); if (i === nextL) { A.rr(c, x - bw / 2 - 3, y - bh / 2 - 3, bw + 6, bh + 6, 20 * f); c.lineWidth = 2.6; c.strokeStyle = A.INK; c.stroke(); }
    text(String(L.no), x - bw * 0.2, y - bh * 0.12, 40 * f); if (L.belt > before(L.no)) A.beltIcon(c, x + bw * 0.22, y - bh * 0.16, 0.36 * f, L.belt, T); else A.star(c, x + bw * 0.23, y - bh * 0.12, 15 * f, '#ffd23f', 5, A.INK);
    golds(x - 22 * f, y + bh * 0.35, save.gold[L.no], 0.5 * f, 22 * f); if (save.done[L.no]) { A.oval(c, x + bw * 0.42, y - bh * 0.42, 12 * f, 12 * f, '#fff', A.INK, 2.6); c.beginPath(); c.moveTo(x + bw * 0.42 - 6 * f, y - bh * 0.42); c.lineTo(x + bw * 0.42 - 1 * f, y - bh * 0.42 + 5 * f); c.lineTo(x + bw * 0.42 + 6 * f, y - bh * 0.42 - 5 * f); c.lineWidth = 3.4 * f; c.strokeStyle = '#2f7d3a'; c.stroke(); }
    add(x, y, bw, bh, () => start(i, true));
  });
  round(W - ins.r - 30, ins.t + 30, 20, '#fff', 'ses', toggle);
  const s = pulse(), dw = 366 * f * s, dh = 50 * f * s, dy = H * 0.89; A.rr(c, cx - dw / 2, dy - dh / 2, dw, dh, 22); c.fillStyle = canBuy() ? '#ffd23f' : '#fff1d0'; c.fill(); c.lineWidth = 4; c.strokeStyle = A.INK; c.stroke();
  A.turtle(c, cx - 142 * f, dy, 0.85 * f, T, false); text("Hoca'nın Dojosu", cx - 14 * f, dy + 1, 23 * f, A.INK, 'center', null); A.carrot(c, cx + 112 * f, dy, 0.95 * f, false, 0); text(String(save.havuc), cx + 128 * f, dy + 1, 22 * f, A.INK, 'left', null); add(cx, dy, dw, dh, dojo);
}
let treeI = 0; while (A.hash(treeI * 3.3) >= 0.42) treeI++; const drawTree = (x, y) => A.prop(c, 'kiraz', treeI, x, y, T);
function rotateScreen() {
  c.fillStyle = '#ffd9e4'; c.fillRect(0, 0, W, H); const k = Math.min(1, (T % 2.4) / 0.9), a = -(1 - Math.pow(1 - k, 3)) * Math.PI / 2; c.save(); c.translate(W / 2, H * 0.4); c.rotate(a); A.rr(c, -46, -82, 92, 164, 16); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 6; c.strokeStyle = A.INK; c.stroke(); A.rr(c, -36, -66, 72, 132, 6); c.fillStyle = '#ffb0cb'; c.fill(); c.restore();
  A.bunny(c, { x: W / 2, y: H * 0.8, s: 1.5, pose: 'sevin', belt: save.belt, t: T, ear: 0 }); text('Telefonu yan çevir', W / 2, H * 0.88, Math.min(30, W * 0.075));
}
function draw() {
  c.setTransform(dpr, 0, 0, dpr, 0, 0); btns = [];
  if (portrait()) { rotateScreen(); return; }
  if (scr === 'menu') menuScreen(); else if (scr === 'sahne') sceneScreen(); else if (scr === 'dojo') dojoScreen(); else { world(); hud(); if (paused) { btns = []; panel(Math.min(W - 60, 330), 150); round(W / 2 - 84, H / 2, 34, '#fff', 'ev', menu); round(W / 2, H / 2, 34, '#fff', 'yine', () => start(lvl)); round(W / 2 + 84, H / 2, 38, '#ffd23f', 'git', () => { paused = false; clearInput(); }); } else if (wonAll() && w.outro) winPanel(); }
  if (!paused) bubble();
}
function frame(t) { const dt = Math.min(0.1, (t - last) / 1000 || 0); last = t; update(dt); draw(); Sound.tick(); requestAnimationFrame(frame); }
const G = window.Oyun = { get w() { return w; }, get scr() { return scr; }, get btns() { return btns; }, get save() { return save; }, get show() { return show; }, start, play, menu, dojo, pads, bot: null, draw, update };   // deneme için
Sound.mute(save.mute); Sound.music('kiraz'); requestAnimationFrame(frame);
})();
