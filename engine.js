// Oyunun kuralları: fizik, karate, düşmanlar. Çizim ve ses yoktur, Node ile test edilir. Bölümler levels.js içinde.
// Birim: piksel ve saniye. y aşağı doğru artar. Oyuncunun (x, y) noktası ayaklarıdır.
(function (root) {
'use strict';
const { S, STEP, TH, ground, platY, levels: hamlar } = typeof module !== 'undefined' ? require('./levels.js') : root.Levels, Abla = typeof module !== 'undefined' ? require('./abla.js') : root.Abla, Dusman = typeof module !== 'undefined' ? require('./dusman.js') : root.Dusman, Oda = typeof module !== 'undefined' ? require('./oda.js') : root.Oda, Odalar = typeof module !== 'undefined' ? require('./odalar.js') : root.Odalar;
const levels = [...hamlar.map(f => () => Dusman.serp(f(), ground)), ...Odalar.levels];
const taban = (w, x, y) => { if (!w.L.oda) return ground(w.L, x); const o = Oda.odada(w, x, y); return o ? o.y : 0; };      // o yerin zemini: odalı bölümde kat kat
const K = { run: 400, acc: 1100, fric: 1500, skid: 2400, air: 950, g: 2000, gHold: 1400, jump: 700, fall: 900,
  spring: 1080, coyote: 0.12, buffer: 0.14, top: 640, charge: 0.5, gold: 25 };
// Dojoda öğrenilen hareketler
const MOVES = [{ id: 'don', price: 60 }, { id: 'ati', price: 90 }, { id: 'gok', price: 120 }, { id: 'uc', price: 160 }, { id: 'ejd', price: 200 },
  { id: 'top', price: 80 }, { id: 'sars', price: 100 }, { id: 'kal', price: 110 }, { id: 'kar', price: 140 },
  { id: 's_cic', price: 70, abla: 1 }, { id: 's_op', price: 80, abla: 1 }, { id: 's_sem', price: 90, abla: 1 }, { id: 's_nin', price: 120, abla: 1 }];      // s_: Şahsenem'in becerileri
const DASH = 780, FLY = 1.3;          // atılış hızı, kulakla uçuş süresi

function createWorld(L, up = {}, { abla = false } = {}) {
  const y = ground(L, L.start), cp = a => a.map(o => ({ ...o }));
  const w = { L, up, abla: null, t: 0, mode: 'play', winT: 0, ev: [], carrots: 0, golds: [0, 0, 0], falls: 0, hits: 0, waves: [], loose: [], mermi: [], seri: { n: 0, t: 0 },
    p: { x: L.start, y, vx: 0, vy: 0, gs: 0, on: true, surf: null, slope: 0, face: 1, coy: 0, buf: 0, atk: null, atkT: 0, atkId: 0, airKick: true, dj: true, glide: false, spr: false, inv: 0, hurt: 0, ch: 0, wall: 0, wallT: 0, slide: false, lock: 0, dash: 0, dashWait: 0, airDash: true, ride: null, heli: 0, flyOk: true, tapD: 0, tapT: -9, lastD: 0, boost: 0, kalT: 0, karT: 0, jt: -9 },
    safe: { x: L.start, y }, prev: { j: false, k: false },
    items: cp(L.carrots), gold: cp(L.golds), says: cp(L.says), gongs: L.gongs.map(g => ({ ...g, t: 9 })),
    foes: L.foes.map((f, i) => ({ ...f, x0: f.x, y0: f.y, dir: i % 2 ? 1 : -1, look: -1, turn: 0, t: i * 0.7, dead: 0, hp: Dusman.CAN[f.kind] || 1, can: Dusman.CAN[f.kind] || 1 })),
    springs: L.springs.map(s => ({ ...s, t: 9 })), lamps: L.lamps.map(s => ({ ...s, t: 9 })), crystals: L.crystals.map(s => ({ ...s, t: 9 })), mirrors: L.mirrors.map(s => ({ ...s, t: 9 })), drops: [], fakes: [],
    boards: L.boards && { ...L.boards, hitId: -1, t: 9 },
    boss: L.boss && { ...L.boss, x0: L.boss.x, y0: L.boss.y, hp: 3, st: 'uyku', t: 0, n: 0, hitId: -1, active: false, dir: -1, told: {} } };
  if (L.oda) Oda.create(w); if (abla) w.abla = Abla.create(w); return w;
}
const rad = f => Dusman.BOY[f.kind] || 25;

function hurt(w, fromX) {
  const p = w.p; if (p.inv > 0 || w.mode !== 'play') return;
  if (w.up.kal && p.kalT <= 0) { p.kalT = 18; p.inv = 1.2; w.ev.push({ e: 'kalkan', x: p.x, y: p.y - 34 }); return; }      // balon kalkanı bir darbeyi karşılar, 18 saniyede dolar
  const d = p.x < fromX ? -1 : 1;
  p.on = false; p.surf = null; p.vx = d * 260; p.vy = -330; p.dash = p.heli = 0; p.inv = 1.6; p.hurt = 0.45; p.atk = null; p.spr = false; p.ch = 0;
  const n = Math.min(w.carrots, 15, Math.max(6, Math.ceil(w.carrots * 0.2)));       // havuçların beşte biri (en az 6, en çok 15) etrafa saçılır
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.2, s = 380 + (i % 3) * 90; w.loose.push({ x: p.x, y: p.y - 34, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 0 }); }
  w.hits++; w.carrots -= n; w.ev.push({ e: 'hurt', x: p.x, y: p.y - 30, n });
}
function looseStep(w, dt) {                                 // düşen havuçlar zıplar, 4 saniyede kaybolur, yetişilirse geri alınır
  const p = w.p;
  for (const c of w.loose) {
    c.t += dt; c.vy += 1300 * dt; c.x += c.vx * dt; c.y += c.vy * dt; const g = taban(w, c.x, c.y - 20) - 14;
    if (c.vy > 0 && c.y > g && c.y < g + 60) { c.y = g; c.vy *= -0.62; c.vx *= 0.75; }
    if (c.t > 0.5 && w.mode === 'play' && Math.abs(c.x - p.x) < 40 && Math.abs(c.y - p.y + 32) < 48) { c.t = 99; w.carrots++; w.ev.push({ e: 'carrot', x: c.x, y: c.y }); }
  }
  w.loose = w.loose.filter(c => c.t < 4);
}
function win(w) { if (w.mode === 'play') { w.mode = 'win'; w.winT = 0; w.ev.push({ e: 'win' }); } }

function karate(w, inp, kp, play, dt) {
  const p = w.p, L = w.L, up = w.up;
  if (p.atk && (p.atkT -= dt) <= 0) p.atk = null;
  const go = (k, t) => { p.atk = k; p.atkT = t; p.atkId++; w.ev.push({ e: 'atk', k }); };
  if (kp && up.kar && w.abla && p.karT <= 0 && w.t - p.jt < 0.15 && (p.buf > 0 || !p.on)) {      // zıpla ve karate birlikte: Şahsenem'le dev tekme
    p.karT = 9; p.on = false; p.surf = null; p.buf = p.coy = 0; p.vx = p.face * 640; p.vy = -150; p.airKick = false; p.inv = Math.max(p.inv, 0.75); go('kardes', 0.6); w.ev.push({ e: 'kardes', x: p.x, y: p.y - 30 });
  } else if (kp) {
    if (!p.on) {
      if (p.airKick) { p.airKick = false; p.vx = p.face * Math.max(Math.abs(p.vx), 440); p.vy = Math.min(p.vy, -90); go('ucan', 0.38); }
      else if (up.gok && p.atk !== 'gok') { const g = ground(L, p.x); if (g === g) { p.vx *= 0.3; p.vy = K.fall; p.spr = p.fly = false; go('gok', 2); } }   // altı boşsa dalmaz
    }
    else if (p.atk && p.atk !== 'donen' && up.don) go('donen', 0.45);
    else if (!p.atk) {
      if (Math.abs(p.gs) > 200) { p.gs = p.face * Math.max(Math.abs(p.gs), 470); go('kayan', 0.42); } else go('yumruk', 0.26);
    }
  }
  if (up.ejd && play && inp.k) { const o = p.ch; p.ch += dt; if (o < K.charge && p.ch >= K.charge) w.ev.push({ e: 'dolu' }); }
  else { if (p.ch >= K.charge && play) { go('ejder', 0.4); if (p.on) p.gs = p.face * 520; else { p.vx = p.face * 520; p.vy = Math.min(p.vy, -60); } } p.ch = 0; }
}
// Karate vuruşu (x, y) merkezli, r yarıçaplı şeye değiyor mu
function hits(p, x, y, r) {
  if (!p.atk) return false;
  const dx = (x - p.x) * p.face, dy = y - (p.y - 30);
  if (p.atk === 'donen') return Math.abs(dx) < 92 + r && Math.abs(dy) < 46 + r;
  if (p.atk === 'kardes') return dx > -60 && dx < 128 + r && Math.abs(dy) < 66 + r;
  if (p.atk === 'gok') return Math.abs(dx) < 26 + r && dy > -30 && dy < 50 + r;
  if (p.atk === 'ejder') return dx > -18 && dx < 122 + r && Math.abs(dy) < 48 + r;
  return dx > -18 && dx < 62 + r && Math.abs(dy) < 40 + r;
}

function step(w, inp, dt) { const p = w.p; p.boost = Math.max(0, p.boost - dt); p.kalT = Math.max(0, p.kalT - dt); p.karT = Math.max(0, p.karT - dt); adim(w, inp, dt); if (w.oda) Oda.step(w, inp, dt, hits, hurt); if (w.abla) Abla.step(w, dt); return w.ev; }
function adim(w, inp, dt) {
  const L = w.L, p = w.p, play = w.mode === 'play' && p.hurt <= 0, guc = p.boost > 0, su = !!L.su, RUN = K.run * (guc ? 1.3 : 1) * (su ? 0.78 : 1), TOP = K.top * (guc ? 1.2 : 1);      // guc: öpücükten sonra
  w.t += dt; w.ev.length = 0;
  if (w.mode === 'win') w.winT += dt;
  const dir = play ? (inp.r ? 1 : 0) - (inp.l ? 1 : 0) : 0;
  const jp = play && inp.j && !w.prev.j, kp = play && inp.k && !w.prev.k;
  w.prev.j = !!inp.j; w.prev.k = !!inp.k;
  p.inv = Math.max(0, p.inv - dt); p.hurt = Math.max(0, p.hurt - dt); p.lock = Math.max(0, p.lock - dt); p.wallT = Math.max(0, p.wallT - dt);
  if (jp && p.on) p.jt = w.t;
  p.buf = jp ? K.buffer : Math.max(0, p.buf - dt);
  p.coy = p.on ? K.coyote : Math.max(0, p.coy - dt);
  if (dir && !p.atk && p.lock <= 0) p.face = dir;

  if (play && !p.ride) { const r = L.rides.find(r => !r.done && p.x > r.x1 - 70 && p.x < r.x2); if (r) { r.done = true; p.ride = r; p.rideT = 0; w.ev.push({ e: 'ride', x: p.x, y: p.y }); } }
  if (p.ride) return rideStep(w, inp, dt);

  // hareketli ve çürük platformlar
  for (const q of L.plats) {
    if (q.mv) { const m = q.mv, a = Math.sin(w.t * Math.PI * 2 / m.T), nx = m.R ? m.x + Math.sin(a * 0.75) * m.R : m.x + m.dx * a, ny = m.R ? m.y + (Math.cos(a * 0.75) - 1) * m.R : m.y + m.dy * a, dx = nx - q.x1, dy = ny - q.y; q.x1 += dx; q.x2 += dx; q.y = ny; q.dy = dy; if (p.surf === q) { p.x += dx; p.y += dy; } }
    if (q.sq > 0) q.sq -= dt * 2;
    if (q.kind === 'yaprak') {                              // nilüfer: üstünde durdukça batar, boşken yükselir
      q.y0 ??= q.y; const on = p.surf === q, old = q.y;
      if (q.gone > 0) { q.gone -= dt; q.y = q.y0; q.dy = 0; }
      else { q.y = on ? q.y + 52 * dt : Math.max(q.y0, q.y - 70 * dt); q.dy = q.y - old; if (on) p.y = q.y; if (q.y > q.y0 + 62) { q.gone = 1.6; w.ev.push({ e: 'splash', x: (q.x1 + q.x2) / 2, y: q.y }); if (on) { p.on = false; p.surf = null; } } }
    }
    if (q.kind === 'kuru') {
      if (q.gone > 0) { q.gone -= dt; q.st = 0; } else if (p.surf === q || q.st > 0) { q.st = (q.st || 0) + dt; if (q.st > 0.6) { q.gone = 2.4; q.st = 0; w.ev.push({ e: 'crumble', x: (q.x1 + q.x2) / 2, y: q.y }); if (p.surf === q) { p.on = false; p.surf = null; } } }
    }
  }
  karate(w, inp, kp, play, dt);

  // zıplama: yerden, duvardan, havada ikinci kez. Suda her basış bir kulaç
  if (su && jp && !p.on) { p.vy = -390 * (guc ? 1.15 : 1); p.buf = 0; p.spr = true; w.ev.push({ e: 'kulac', x: p.x, y: p.y - 30 }); }
  else if (p.buf > 0 && p.coy > 0) {
    if (p.on) { const n = Math.hypot(1, p.slope); p.vx = p.gs / n; }
    p.vy = -K.jump * (guc ? 1.15 : 1) + Math.min(0, p.on ? p.vx * p.slope * 0.4 : 0);
    p.on = false; p.coy = p.buf = 0; p.spr = p.fly = false; p.surf = null; if (p.atk !== 'kayan' && p.atk !== 'donen') p.atk = null;
    w.ev.push({ e: 'jump', x: p.x, y: p.y });
  } else if (p.buf > 0 && !p.on && p.wallT > 0) {
    p.vx = -p.wall * 390; p.vy = -690; p.face = -p.wall; p.lock = 0.2; p.buf = p.wallT = 0; p.spr = p.fly = false; p.atk = null; p.airKick = p.dj = true;
    w.ev.push({ e: 'wjump', x: p.x + p.wall * 14, y: p.y - 20 });
  } else if (jp && p.atk !== 'kardes' && L.skills && !p.on && p.dj) {
    p.vy = -620; p.dj = false; p.buf = 0; p.spr = p.fly = false; p.atk = null; w.ev.push({ e: 'djump', x: p.x, y: p.y });
  } else if (jp && p.atk !== 'kardes' && w.up.uc && !p.on && p.flyOk) {           // kulakla uçuş: zıplamalar bitince bir kez daha basılı tut
    p.heli = FLY; p.flyOk = false; p.buf = 0; p.spr = p.fly = false; p.atk = null; w.ev.push({ e: 'heli', x: p.x, y: p.y });
  }
  if (p.on) p.dj = p.flyOk = p.airDash = true;
  if (p.on || !inp.j || p.atk) p.heli = 0; else p.heli = Math.max(0, p.heli - dt);
  // rüzgâr atılışı: aynı yöne iki kez hızlıca basınca
  p.dash = Math.max(0, p.dash - dt); p.dashWait = Math.max(0, p.dashWait - dt);
  if (dir && dir !== p.lastD) {
    if (w.up.ati && p.tapD === dir && w.t - p.tapT < 0.3 && p.dashWait <= 0 && (p.on || p.airDash)) { p.dash = 0.2; p.dashWait = 0.55; p.face = dir; p.airDash = p.on; p.atk = null; p.heli = p.lock = 0; p.spr = p.fly = false; p.inv = Math.max(p.inv, 0.28); p.tapD = 0; w.ev.push({ e: 'dash', x: p.x, y: p.y - 30 }); }
    else { p.tapD = dir; p.tapT = w.t; }
  }
  p.lastD = dir;
  const wind = L.winds.find(q => p.x > q.x1 && p.x < q.x2 && p.y > q.y1 && p.y < q.y2);
  p.glide = !!(L.skills && !p.on && inp.j && (p.vy > 60 || wind && p.vy > -380) && !p.atk && play);
  p.slide = false;

  const ox = p.x, oy = p.y;
  if (p.on) {
    const n = Math.hypot(1, p.slope), free = p.atk === 'kayan' || p.atk === 'ejder' || p.atk === 'kardes';
    const ice = p.surf ? p.surf.kind === 'buz' : L.ices.some(r => p.x > r[0] && p.x < r[1]), [acc, skid, fric] = ice ? [650, 620, 210] : [K.acc, K.skid, K.fric];
    let v = p.gs; p.ice = ice;
    if (!free) {
      if (dir) { if (v * dir < 0) v += dir * skid * dt; else if (Math.abs(v) < RUN) v = dir * Math.min(RUN, Math.abs(v) + acc * dt); else v -= Math.sign(v) * (ice ? 25 : 90) * dt; }
      else v -= Math.sign(v) * Math.min(Math.abs(v), fric * dt);
    }
    if (dir || free || Math.abs(v) > 60) v += p.slope / n * (p.slope * v > 0 ? 1250 : 520) * dt;   // yokuş aşağı hızlanır
    v = p.dash > 0 ? p.face * DASH : Math.max(-TOP, Math.min(TOP, v));
    p.gs = v; p.vx = v / n; p.vy = v * p.slope / n;
  } else {
    if (p.dash > 0) p.vx = p.face * DASH; else if (Math.abs(p.vx) > TOP) p.vx = Math.sign(p.vx) * 470;
    if (p.dash > 0 || p.lock > 0) { /* duvardan sekerken kısa süre yön değişmez */ }
    else if (dir) { if (Math.abs(p.vx) < RUN || p.vx * dir < 0) p.vx += dir * K.air * dt; }
    else p.vx -= Math.sign(p.vx) * Math.min(Math.abs(p.vx), 260 * dt);
    const held = inp.j && p.vy < 0 && !p.spr;
    if (!inp.j && !p.spr && p.hurt <= 0 && p.vy < -260 && p.coy <= 0 && !p.fly) p.vy += 2600 * dt;   // tuşu erken bırakınca alçak zıplar
    if (p.dash > 0) p.vy = 0;
    else if (p.heli > 0) p.vy += (-235 - p.vy) * Math.min(1, dt * 9);
    else if (p.glide && wind) p.vy += (-360 - p.vy) * Math.min(1, dt * 6);
    else if (p.wallT > 0.05 && dir === p.wall && p.vy > 120 && !p.atk) { p.slide = true; p.vy = 120; }
    else p.vy = Math.min(su ? 190 : p.glide ? 165 : K.fall, p.vy + (su ? 620 : p.atk === 'ucan' || p.atk === 'kardes' ? 900 : held ? K.gHold : K.g) * dt);
  }
  p.x += p.vx * dt; p.y += p.vy * dt;

  // sınırlar ve duvarlar
  const lim = w.boss && w.boss.active && w.mode === 'play' ? [w.boss.a + 30, w.boss.b - 30] : [30, L.w - 30], halt = () => { p.vx = p.gs = 0; };
  if (p.x < lim[0]) { p.x = lim[0]; halt(); } if (p.x > lim[1]) { p.x = lim[1]; halt(); }
  const bd = w.boards;
  if (bd && bd.hp > 0 && p.x > bd.x - 34 && ox <= bd.x) { p.x = bd.x - 34; p.vx = p.gs = Math.min(0, p.vx); }
  const solid = (x1, x2, y1, y2, wall, kutu) => {
    if (p.x < x1 - 30 || p.x > x2 + 30 || p.y <= y1 + 10 || p.y - 58 >= y2 || L.oda && p.vy >= 0 && oy <= y1 + 4) return;
    const l = x1 - 14, r = x2 + 14;
    if (ox <= l + 2 && p.x > l) { p.x = l; halt(); } else if (ox >= r - 2 && p.x < r) { p.x = r; halt(); }
    else if (p.x > l && p.x < r) { if (p.vy < 0 && oy - 58 >= y2 - 8) { p.y = y2 + 58; p.vy = 0; } else if (!p.on || !p.surf || kutu) p.x = p.x < (x1 + x2) / 2 ? l : r; }
    if (wall && !p.on && (Math.abs(p.x - l) < 7 || Math.abs(p.x - r) < 7)) { p.wall = p.x < x1 ? 1 : -1; p.wallT = 0.12; }
  };
  for (const o of L.blocks) if (!o.gone) solid(o.x1, o.x2, o.y1, o.y2, o.type === 'blok', o.type === 'kutu');
  for (const q of L.plats) if (q.kind === 'kapak' && !q.gone && p.surf !== q && p.y > q.y + 10) solid(q.x1 + 10, q.x2 - 10, q.y, q.y + TH, false);
  const fw = Math.sign(p.x - ox) * 12;
  if (fw && !(p.on && p.surf)) {
    const gy = ground(L, p.x + fw), here = ground(L, ox);
    if (gy === gy && Math.min(p.y, oy) > gy + STEP && !(here === here && Math.abs(here - gy) < STEP)) { p.x = ox; halt(); }
  }

  // zemin
  const usable = q => !(q.gone > 0);
  if (p.on) {
    let gy = p.surf ? (usable(p.surf) && p.x >= p.surf.x1 && p.x <= p.surf.x2 ? platY(p.surf, p.x) : NaN) : ground(L, p.x);
    if (gy !== gy || gy - p.y > 5 + Math.abs(p.gs) * dt * 0.35) {        // bitti: aynı hizada başka yüzey var mı
      const g = ground(L, p.x), q = L.plats.find(q => q !== p.surf && usable(q) && p.x >= q.x1 && p.x <= q.x2 && Math.abs(platY(q, p.x) - p.y) < 9);
      if (q) { p.surf = q; gy = platY(q, p.x); } else if (p.surf && g === g && Math.abs(g - p.y) < 9) { p.surf = null; gy = g; } else gy = NaN;
    }
    if (gy !== gy) { p.on = false; p.surf = null; p.fly = true; if (p.slope < -0.4 && p.vx * p.slope < 0) p.vy = p.vx * p.slope * 1.4; w.ev.push({ e: 'launch', v: Math.abs(p.gs) }); }
    else { p.y = gy; if (p.surf || !tip(L, p.x)) p.slope = slopeAt(L, p.surf, p.x); }
  } else {
    let land = null, ly = NaN;
    const gy = ground(L, p.x);
    if (gy === gy && p.y >= gy && p.y < gy + 60 && p.vy >= p.vx * slopeAt(L, null, p.x) - 1) { land = 'g'; ly = gy; }
    if (p.vy >= 0) for (const q of L.plats) if (usable(q) && p.x >= q.x1 && p.x <= q.x2) {
      const py = platY(q, p.x), was = platY(q, Math.max(q.x1, Math.min(q.x2, ox))) - (q.dy || 0);
      if (oy <= was + 4 && p.y >= py && !(ly < py)) { land = q; ly = py; }
    }
    if (land && land.catlak && p.atk === 'gok') {          // göktaşı tekmesi çatlak zemini kırar
      land.gone = Infinity; land.cave.hide = false; p.atk = null; p.airKick = true; p.vy = 200; w.ev.push({ e: 'break', x: p.x, y: ly });
    } else if (land && land.kind === 'jole') {
      p.y = ly; p.vy = inp.j ? -980 : -720; p.spr = true; p.fly = false; p.airKick = p.dj = true; p.atk = null; land.sq = 1; w.ev.push({ e: 'jole', x: p.x, y: ly });
    } else if (land) {
      p.surf = land === 'g' ? null : land; p.y = ly; p.slope = slopeAt(L, p.surf, p.x);
      const n = Math.hypot(1, p.slope); p.gs = (p.vx + p.vy * p.slope * 0.6) / n; p.gs = Math.max(-TOP, Math.min(TOP, p.gs));
      w.ev.push({ e: 'land', v: p.vy, x: p.x, y: p.y });
      if (p.atk === 'gok') { w.ev.push({ e: 'slam', x: p.x, y: p.y }); const R = w.up.sars ? 280 : 135; for (const f of [...w.foes]) if (!f.dead && !f.yok && Math.abs(f.x - p.x) < R && Math.abs(f.y - p.y) < 70) { if (Math.abs(f.x - p.x) < 135) vur(w, f, 3); if (!f.dead && w.up.sars) f.sers = 3; } p.gs = 0; }
      p.on = true; p.vy = 0; p.airKick = true; p.spr = p.fly = false; if (p.atk === 'ucan' || p.atk === 'gok') p.atk = null;
    } else if (gy === gy && p.y > gy && p.y < gy + 60) p.y = gy;
  }

  // güvenli yer ve düşme
  if (p.on && !p.surf && p.inv <= 0) {
    let ok = true;
    for (let d = -96; d <= 96; d += 32) { const g = ground(L, p.x + d); if (g !== g || Math.abs(g - p.y) > 90) ok = false; }
    if (ok) for (const f of w.foes) if (!f.dead && Math.abs(f.x0 - p.x) < f.r + 90) ok = false;
    if (ok) w.safe = { x: p.x, y: p.y };
  }
  const wet = L.liquid && L.pits.some(q => p.x > q.x1 && p.x < q.x2 && p.y > q.y + 95);      // göl ve çikolata: hemen sıçrayıp çıkar
  if (wet) w.ev.push({ e: 'splash', x: p.x, y: p.y - 20 });
  if (wet || p.y > lowest(L, p.x) + 420) {
    Object.assign(p, { x: w.safe.x, y: w.safe.y, vx: 0, vy: 0, gs: 0, on: true, surf: null, slope: slopeAt(L, null, w.safe.x), atk: null, inv: 1.5, hurt: 0, spr: false, fly: false, airKick: true, dash: 0, heli: 0, ch: 0, wallT: 0, lock: 0 });
    w.falls++; w.ev.push({ e: 'fall' });
  }

  // mantar, fener, gong, taş
  for (const s of w.springs) {
    s.t += dt;
    if (Math.abs(p.x - s.x) < 40 && p.vy >= 0 && p.y > s.y - 34 && p.y < s.y + 8 && (!p.on || Math.abs(p.gs) > 30)) {
      if (p.on) p.vx = p.gs; p.on = false; p.surf = null; p.vy = -K.spring; p.spr = true; p.coy = 0; p.airKick = p.dj = true; p.atk = null; s.t = 0;
      w.ev.push({ e: 'spring', x: s.x, y: s.y });
    }
  }
  for (const s of w.lamps) {
    s.t += dt;
    if (p.atk && p.atk !== 'gok' && s.t > 0.5 && !p.on && Math.abs(s.x - p.x) < 84 && Math.abs(s.y - (p.y - 32)) < 84) {
      p.vy = -760; p.vx = p.face * 400; p.atk = null; p.spr = true; p.dj = p.airKick = true; s.t = 0;
      w.ev.push({ e: 'lamp', x: s.x, y: s.y });
    }
  }
  for (const s of w.gongs) {
    s.t += dt;
    if (s.t > 0.6 && hits(p, s.x, s.y, 30)) {
      s.t = 0; w.ev.push({ e: 'gong', x: s.x, y: s.y });
      const d = L.blocks.filter(o => o.type === 'kapi' && !o.kr && !o.ay && !o.gone && o.x1 > s.x).sort((a, b) => a.x1 - b.x1)[0];
      if (d && !s.done) { s.done = true; d.gone = true; d.openT = w.t; w.ev.push({ e: 'say', id: 'kapi' }); }
    }
  }
  for (const s of w.crystals) {                             // kristal yanar; kapıdan öncekilerin hepsi yanınca kapı açılır
    s.t += dt; if (s.on || !hits(p, s.x, s.y, 28)) continue;
    s.on = true; s.t = 0; w.ev.push({ e: 'crystal', x: s.x, y: s.y }); let from = -1;
    for (const d of L.blocks.filter(o => o.kr)) { if (!d.gone && w.crystals.every(q => q.on || q.x < from || q.x > d.x1)) { d.gone = true; d.openT = w.t; w.ev.push({ e: 'say', id: 'kapi' }); } from = d.x1; }
  }
  for (const m of w.mirrors) {                              // aynalar: çiçekli olan kapıyı açar, öbürü şaka yapıp başa gönderir
    m.t += dt; if (m.t < 0.6 || m.d.gone || !hits(p, m.x, m.y - 58, 34)) continue;
    m.t = 0; w.ev.push({ e: 'ayna', ok: m.ok, x: m.x, y: m.y - 60 });
    if (m.ok) { m.d.gone = true; m.d.openT = w.t; w.ev.push({ e: 'say', id: 'kapi' }); }
    else { Object.assign(p, { x: m.x0, y: ground(L, m.x0), vx: 0, vy: 0, gs: 0, on: true, surf: null, slope: slopeAt(L, null, m.x0), face: 1, atk: null, inv: 0.8, spr: false, fly: false, airKick: true }); w.ev.push({ e: 'say', id: 'yanlis' }); }
    break;
  }
  if (L.star && w.mode === 'play' && Math.abs(L.star.x - p.x) < 44 && p.y > L.star.y - 60 && p.y - 60 < L.star.y + 20) { w.starT = w.t; w.ev.push({ e: 'star', x: L.star.x, y: L.star.y }); win(w); }
  for (const o of L.blocks) if (o.type === 'tas' && !o.gone) {
    const x = (o.x1 + o.x2) / 2;
    if (p.atk === 'ejder' && hits(p, x, Math.max(o.y1, Math.min(o.y2, p.y - 30)), 28)) { o.gone = true; w.ev.push({ e: 'break', x, y: (o.y1 + o.y2) / 2 }); }
    else if (!o.told && Math.abs(x - p.x) < 110 && p.y > o.y1 && p.y < o.y2 + 20) { o.told = true; w.ev.push({ e: 'say', id: w.up.ejd ? 'ejd' : 'tas' }); }
  }

  collect(w); foes(w, dt); Dusman.mermiler(w, dt, hits, hurt, vur, q => { const g = ground(L, q.x); return g === g && q.y > g || L.blocks.some(o => !o.gone && q.x > o.x1 && q.x < o.x2 && q.y > o.y1 && q.y < o.y2); }); looseStep(w, dt); if ((w.seri.t -= dt) <= 0) w.seri.n = 0;
  if (bd) {
    bd.t += dt;
    if (bd.hp > 0 && p.atk && bd.hitId !== p.atkId && bd.x - p.x < 78 && bd.x > p.x && p.face > 0) {
      bd.hitId = p.atkId; bd.hp--; bd.t = 0; w.ev.push({ e: 'board', hp: bd.hp, x: bd.x, y: bd.y - 50 });
      if (!bd.hp) win(w);
    }
  }
  if (w.boss) stepBoss(w, dt);
  return w.ev;
}

function collect(w) {                                       // toplananlar ve Hoca'nın sözleri
  const p = w.p;
  const near = (o, r) => Math.abs(o.x - p.x) < r && Math.abs(o.y - (p.y - 32)) < r + 14;
  for (let i = 0, I = w.items; i < I.length; i++) { const c = I[i]; if (!c.got && near(c, 32)) { c.got = true; w.carrots++; w.ev.push({ e: 'carrot', x: c.x, y: c.y }); } }
  w.gold.forEach((c, i) => { if (!c.got && near(c, 36)) { c.got = true; w.golds[i] = 1; w.carrots += K.gold; w.ev.push({ e: 'gold', x: c.x, y: c.y }); } });
  for (const s of w.says) if (!s.done && p.x > s.x) { s.done = true; w.ev.push({ e: 'say', id: s.id === 'catlak' && w.up.gok ? 'catlak2' : s.id }); }
}
function foeOut(w, f, how) {
  f.dead = 0.001; f.kx = w.p.face; w.ev.push({ e: 'foe', how, x: f.x, y: f.y - rad(f) }); w.seri.n++; w.seri.t = 2.6; if (w.seri.n > 2) w.ev.push({ e: 'seri', n: w.seri.n, x: f.x, y: f.y - 60 });
  if (f.kind === 'balkabagi') for (const d of [-1, 1]) w.foes.push({ kind: 'kabakcik', x: f.x + d * 22, y: f.y, x0: f.x + d * 22, y0: f.y0, kat: f.kat, r: Math.max(f.r, 80), dir: d, look: d, turn: 0, t: d > 0 ? 0.3 : 0, dead: 0, hp: 1, can: 1, dog: 0.45 });      // ikiye bölünür
  if (f.can > 1) for (let i = 0; i < f.can; i++) w.loose.push({ x: f.x, y: f.y - 30, vx: (i - (f.can - 1) / 2) * 120, vy: -360, t: 0 });      // güçlü düşman havuç bırakır
}
function vur(w, f, d, how = 'kick') {                        // canı biterse yenilir, bitmezse sarsılır
  f.hp = (f.hp || 1) - Dusman.guc(w, f, d); if (f.hp <= 0) return foeOut(w, f, how);
  f.acit = 0.35; f.a = 0; w.ev.push({ e: 'vurdu', x: f.x, y: f.y - rad(f) }); if (f.kind === 'ninja') f.a = 2.4;
}
function foes(w, dt) {
  const p = w.p, L = w.L;
  for (const f of w.foes) {
    if (f.dead) { f.dead += dt; continue; }
    f.t += dt; f.acit = Math.max(0, (f.acit || 0) - dt); f.dog = Math.max(0, (f.dog || 0) - dt); const yer = x => f.kat ? f.y0 : ground(L, x); let gaz = false;
    if (Math.abs(f.x - p.x) > 1500) continue;
    if (f.sers > 0) { f.sers -= dt; f.t -= dt; }                                     // Şahsenem'in çiçeği: yerinde kalır, çarpmaz
    else if (Dusman.YENI.includes(f.kind)) { if (!f.tani && Math.abs(f.x - p.x) < 430) { f.tani = 1; w.ev.push({ e: 'tani', kind: f.kind, can: f.can }); } if (!f.acit) gaz = Dusman.adim(w, f, dt, yer); if (gaz) { hurt(w, f.x); continue; } if (f.yok || f.dog) continue; }
    else if (f.kind === 'patlican') { f.x = f.x0 + Math.sin(f.t * 1.1) * f.r; f.dir = Math.cos(f.t * 1.1) > 0 ? 1 : -1; f.y = f.y0 - 70 + Math.sin(f.t * 2.6) * 26; }
    else {
      const sh = f.kind === 'lahana';
      f.x += f.dir * (f.kind === 'biber' ? 70 : sh ? 26 : 48) * dt;
      const a = yer(f.x + f.dir * 26);
      if (Math.abs(f.x - f.x0) > f.r && (f.x - f.x0) * f.dir > 0 || a !== a || Math.abs(a - yer(f.x)) > STEP) f.dir *= -1;
      f.y = yer(f.x) - (f.kind === 'biber' ? Math.abs(Math.sin(f.t * 3.6)) * 46 : 0);
      if (sh) { const to = p.x < f.x ? -1 : 1; f.turn = to === f.look ? 0 : f.turn + dt; if (f.turn > 0.9) { f.look = to; f.turn = 0; } }   // yavaş döner: arkasına geçmek için süre var
    }
    const r = rad(f), cy = f.y - r;
    if (hits(p, f.x, cy, r)) {
      const strong = p.atk === 'donen' || p.atk === 'ejder' || p.atk === 'gok' || p.atk === 'kardes';
      if (f.can > 1 && f.kind !== 'lahana') {
        if (f.gaz && !strong) { if (f.hitId !== p.atkId) { f.hitId = p.atkId; w.ev.push({ e: 'tink', x: f.x, y: cy }); } }
        else if (f.hitId !== p.atkId) { f.hitId = p.atkId; vur(w, f, Dusman.VUR[p.atk] || 1); if (!f.dead && p.atk !== 'gok' && p.atk !== 'kardes') { p.vx = p.gs = -p.face * 200; if (p.atk !== 'donen') p.atk = null; } p.inv = Math.max(p.inv, 0.5); }
        continue;
      }
      if (f.kind !== 'lahana' || strong || f.sers > 0 || (p.x - f.x) * f.look < 0) { foeOut(w, f, 'kick'); continue; }
      if (f.hitId !== p.atkId) { f.hitId = p.atkId; w.ev.push({ e: 'tink', x: f.x + f.look * 26, y: cy }); p.vx = p.gs = f.look * 240; p.atk = null; p.inv = Math.max(p.inv, 0.35); }
      continue;
    }
    if (Math.abs(f.x - p.x) < r + 14 && p.y > cy - r && p.y - 58 < cy + r && w.mode === 'play') {
      if (f.kind !== 'kestane' && p.vy > 40 && !p.on && p.y < cy + 14) { if (f.can > 1) { vur(w, f, 1, 'stomp'); p.inv = Math.max(p.inv, 0.3); } else foeOut(w, f, 'stomp'); p.vy = -560; p.spr = true; p.airKick = true; }
      else if (!(f.sers > 0)) hurt(w, f.x);
    }
  }
}

const FIRST = { turp: 'turp', kostebek: 'k_1', karga: 'g_5', kont: 'n_5' };
// Hepsinin 3 canı var, sadece sersemken canı gider.
// Koca Turp: 1. tur zıplar, 2. turda yere vurunca dalga çıkarır, 3. turda yuvarlanıp duvara çarpar
function stepBoss(w, dt) {
  const b = w.boss, p = w.p;
  b.t += dt;
  for (const q of w.drops) { q.vy = Math.min(340, q.vy + 700 * dt); q.y += q.vy * dt; if (Math.abs(q.x - p.x) < 28 && Math.abs(q.y - (p.y - 30)) < 40) { q.y = 1e9; hurt(w, q.x); } }
  w.drops = w.drops.filter(q => q.y < b.y0 && w.mode === 'play');
  for (const q of w.waves) { q.x += q.d * 270 * dt; q.t += dt; if (Math.abs(q.x - p.x) < 24 && p.y > b.y0 - 30) hurt(w, q.x); }
  w.waves = w.waves.filter(q => q.x > b.a + 10 && q.x < b.b - 10 && w.mode === 'play');
  const go = st => { b.st = st; b.t = 0; }, say = id => { if (!b.told[id]) { b.told[id] = 1; w.ev.push({ e: 'say', id }); } };
  if (!b.active) { if (p.x > b.a + 110) { b.active = true; go('laf'); b.wait = 2.6; w.ev.push({ e: 'say', id: FIRST[b.kind] }); } return; }
  if (b.st === 'yenildi') return;
  if (b.kind === 'kostebek') return mole(w, b, p, dt, go, say);
  if (b.kind === 'karga') return crow(w, b, p, dt, go, say);
  if (b.kind === 'kont') return kont(w, b, p, dt, go, say);
  if (b.st !== 'acit' && b.st !== 'yuvar') b.dir = p.x < b.x ? -1 : 1;
  const help = Math.min(3, w.hits * 0.4), lo = b.a + 90, hi = b.b - 90;                 // çok darbe alana daha uzun fırsat
  if (b.st === 'laf' && b.t > b.wait) { go('cok'); b.n = 0; }
  else if (b.st === 'cok' && b.t > (b.hp === 1 ? 0.8 : 0.6)) {
    if (b.hp === 1 && b.n >= 1) { b.dir = p.x < b.x ? -1 : 1; go('yuvar'); say('yuvar'); }
    else { b.fx = b.x; b.tx = Math.max(lo, Math.min(hi, p.x)); go('zipla'); }
  }
  else if (b.st === 'zipla') {
    const t = Math.min(1, b.t / 0.95);
    b.x = b.fx + (b.tx - b.fx) * t; b.y = b.y0 - 190 * 4 * t * (1 - t);
    if (t >= 1) {
      b.y = b.y0; w.ev.push({ e: 'boom', x: b.x, y: b.y }); b.n++;
      if (b.hp <= 2) for (const d of [-1, 1]) w.waves.push({ x: b.x + d * 60, d, t: 0 });
      if (b.hp > 1 && b.n >= (b.hp === 2 ? 3 : 2)) { go('sersem'); say('sersem'); } else go('cok');
    }
  }
  else if (b.st === 'yuvar') { b.x += b.dir * 400 * dt; if (b.x < lo || b.x > hi) { b.x = Math.max(lo, Math.min(hi, b.x)); w.ev.push({ e: 'boom', x: b.x, y: b.y }); go('sersem'); } }
  else if (b.st === 'sersem' && b.t > 3.4 + help) { go('laf'); b.wait = 0.5; }
  else if (b.st === 'acit') { b.x = Math.max(lo, Math.min(hi, b.x + b.dir * -150 * dt)); if (b.t > 1) { go('laf'); b.wait = 0.6; } }

  const roll = b.st === 'yuvar'; bossBody(w, b, p, go, roll ? 84 : 112, roll ? 50 : 58);
}
// Uykucu Köstebek: toprağın altından gelir, kabarıp fırlar, sonra esner. Her turda bir kez daha fazla fırlar
function mole(w, b, p, dt, go, say) {
  const lo = b.a + 90, hi = b.b - 90, clamp = x => Math.max(lo, Math.min(hi, x));
  if (b.st !== 'acit') b.dir = p.x < b.x ? -1 : 1;
  if (b.st === 'laf' && b.t > b.wait) { go('kaz'); b.n = 0; say('kabar'); }
  else if (b.st === 'kaz') { b.y = b.y0 + 130; b.x = clamp(b.x + Math.sign(p.x - b.x) * Math.min(330 * dt, Math.abs(p.x - b.x))); if (b.t > 1.3 && (Math.abs(p.x - b.x) < 60 || b.t > 2.4)) go('kabar'); }
  else if (b.st === 'kabar' && b.t > (b.hp === 1 ? 0.5 : 0.65)) { go('cik'); w.ev.push({ e: 'boom', x: b.x, y: b.y0 }); }
  else if (b.st === 'cik') {
    const t = Math.min(1, b.t / 0.75); b.y = b.y0 + 130 * Math.max(0, 1 - t * 5) - 150 * 4 * t * (1 - t);
    if (t >= 1) {
      b.y = b.y0; b.n++; w.ev.push({ e: 'boom', x: b.x, y: b.y });
      if (b.hp === 1) for (const d of [-1, 1]) w.waves.push({ x: b.x + d * 60, d, t: 0 });
      if (b.n >= 4 - b.hp) { go('sersem'); say('esne'); } else go('kaz');
    }
  }
  else if (b.st === 'sersem' && b.t > 3.2 + Math.min(3, w.hits * 0.4)) { go('laf'); b.wait = 0.4; }
  else if (b.st === 'acit') { b.x = clamp(b.x - b.dir * 150 * dt); if (b.t > 1) { go('laf'); b.wait = 0.4; } }
  if (b.st !== 'kaz' && b.st !== 'kabar') bossBody(w, b, p, go, 92, 52);
}
// Karga Gaga: tepeden dalar, gagası yere saplanır. 2. turda taş bırakır, 3. turda iki kez dalar ve dalga çıkarır
function crow(w, b, p, dt, go, say) {
  const lo = b.a + 90, hi = b.b - 90, clamp = x => Math.max(lo, Math.min(hi, x)), top = b.y0 - 225;
  if (b.st !== 'acit' && b.st !== 'dal' && b.st !== 'sersem') b.dir = p.x < b.x ? -1 : 1;
  if (b.st === 'laf') { b.y += (top - b.y) * Math.min(1, dt * 4); if (b.t > b.wait) { go('uc'); b.n = 0; b.drop = 0.4; } }
  else if (b.st === 'uc') {
    b.y = top + Math.sin(b.t * 5) * 14; b.x = clamp(b.x + Math.sign(p.x - b.x) * Math.min(270 * dt, Math.abs(p.x - b.x)));
    if (b.hp <= 2 && (b.drop -= dt) <= 0) { b.drop = 0.62; w.drops.push({ x: b.x, y: b.y - 10, vy: 0 }); }
    if (b.t > (b.hp === 3 ? 1.7 : 2.3)) { go('nisan'); say('dalis'); }
  }
  else if (b.st === 'nisan' && b.t > 0.55) { b.fx = b.x; b.fy = b.y; b.tx = clamp(p.x); b.dir = b.tx < b.x ? -1 : 1; go('dal'); }
  else if (b.st === 'dal') {
    const t = Math.min(1, b.t / 0.5); b.x = b.fx + (b.tx - b.fx) * t; b.y = b.fy + (b.y0 - b.fy) * t * t;
    if (t >= 1) {
      b.n++; w.ev.push({ e: 'boom', x: b.x, y: b.y0 });
      if (b.hp === 1) for (const d of [-1, 1]) w.waves.push({ x: b.x + d * 60, d, t: 0 });
      if (b.n >= (b.hp === 1 ? 2 : 1)) { go('sersem'); say('sapla'); } else go('kalk');
    }
  }
  else if (b.st === 'kalk') { b.y += (top - b.y) * Math.min(1, dt * 5); if (b.t > 0.7) { go('uc'); b.drop = 0.4; } }
  else if (b.st === 'sersem' && b.t > 3.2 + Math.min(3, w.hits * 0.4)) { b.n = 0; go('kalk'); }
  else if (b.st === 'acit') { b.y += (top - b.y) * Math.min(1, dt * 2); if (b.t > 0.9) { go('laf'); b.wait = 0.4; } }
  bossBody(w, b, p, go, 78, 48);
}
// Kont Karakanat: pelerinine sarılıp kaybolur, tepede belirir, dalar. Her turda yanında bir hayal daha dalar; hayaller yere değince söner
function kont(w, b, p, dt, go, say) {
  const lo = b.a + 90, hi = b.b - 90, top = b.y0 - 160, n = 4 - b.hp, gap = 230;
  if (b.st === 'laf') { b.y += (top - b.y) * Math.min(1, dt * 4); b.dir = p.x < b.x ? -1 : 1; if (b.t > b.wait) go('gizlen'); }
  else if (b.st === 'gizlen' && b.t > 0.8) {
    const h = (n - 1) / 2 * gap, m = Math.max(lo + h, Math.min(hi - h, p.x)); b.k = (b.k || 0) + 1; const real = b.k * 2 % n;
    w.fakes = []; for (let i = 0; i < n; i++) { const x = m - h + i * gap; if (i === real) b.x = x; else w.fakes.push({ x }); }
    b.y = top; b.dir = p.x < b.x ? -1 : 1; go('nisan'); say(n > 1 ? 'hayal' : 'dalis2');
  }
  else if (b.st === 'nisan' && b.t > (b.hp === 1 ? 0.8 : 0.95)) go('dal');
  else if (b.st === 'dal') {
    const t = Math.min(1, b.t / 0.5); b.y = top + (b.y0 - top) * t * t;
    for (const q of w.fakes) if (Math.abs(q.x - p.x) < 44 && p.y > b.y - 84 && p.y - 58 < b.y) hurt(w, q.x);
    if (t >= 1) { for (const q of w.fakes) w.ev.push({ e: 'puf', x: q.x, y: b.y0 - 40 }); w.fakes = []; w.ev.push({ e: 'boom', x: b.x, y: b.y0 }); if (b.hp === 1) for (const d of [-1, 1]) w.waves.push({ x: b.x + d * 60, d, t: 0 }); go('sersem'); say('peler'); }
  }
  else if (b.st === 'sersem' && b.t > 3.2 + Math.min(3, w.hits * 0.4)) go('gizlen');
  else if (b.st === 'acit') { b.y += (top - b.y) * Math.min(1, dt * 2); if (b.t > 0.9) { go('laf'); b.wait = 0.4; } }
  if (b.st !== 'gizlen') bossBody(w, b, p, go, 84, 46);
}
// Gaga'nın sırtında: kendi ilerler, zıpla basılıyken yükselir, bırakınca alçalır. Fırtına bulutu havuç düşürür
function rideStep(w, inp, dt) {
  const p = w.p, r = p.ride; p.rideT += dt; p.on = false; p.surf = null; p.atk = null; p.face = 1; p.hurt = Math.min(p.hurt, 0.3); p.dash = p.heli = p.ch = p.buf = p.coy = 0; p.glide = p.slide = false;
  p.vx = 330; p.vy += ((inp.j || p.rideT < 0.6 ? -290 : 260) - p.vy) * Math.min(1, dt * 7); p.x += p.vx * dt; p.y += p.vy * dt;
  if (p.y < r.y - 300) { p.y = r.y - 300; p.vy = 0; } if (p.y > r.y - 40) { p.y = Math.max(r.y - 40, p.y - 500 * dt); p.vy = Math.min(0, p.vy); }
  for (const q of r.clouds) if (Math.abs(q.x - p.x) < q.r + 16 && Math.abs(q.y - (p.y - 28)) < q.r + 18) hurt(w, q.x);
  collect(w); looseStep(w, dt);
  if (p.x > r.x2 + 70) { Object.assign(p, { ride: null, vx: 330, vy: 0, dj: true, flyOk: true, airKick: true, spr: true, inv: Math.max(p.inv, 0.5) }); w.safe = { x: r.x2 + 130, y: ground(w.L, r.x2 + 130) }; w.ev.push({ e: 'ridden' }); }
  return w.ev;
}
function bossBody(w, b, p, go, hgt, wid) {
  const cy = b.y - hgt / 2, open = b.st === 'sersem';
  const pop = () => {
    b.hp--; w.ev.push({ e: 'bosshit', hp: b.hp, x: b.x, y: cy });
    if (b.hp <= 0) { go('yenildi'); b.y = b.y0; win(w); } else { b.dir = p.x < b.x ? -1 : 1; go('acit'); }
    p.inv = Math.max(p.inv, 0.8);
  };
  if (p.atk && b.hitId !== p.atkId && hits(p, b.x, cy, 46)) {
    b.hitId = p.atkId;
    if (open) { pop(); return; }
    if (b.st !== 'acit') { w.ev.push({ e: 'tink', x: (b.x + p.x) / 2, y: cy }); p.gs = p.vx = -p.face * 260; p.atk = null; p.inv = Math.max(p.inv, 0.35); }
  }
  if (Math.abs(b.x - p.x) < wid && p.y > b.y - hgt && p.y - 58 < b.y) {
    if (!p.on && p.vy > 40 && p.y < b.y - hgt / 2) { p.vy = -600; p.spr = true; p.airKick = p.dj = true; if (open) pop(); else w.ev.push({ e: 'tink', x: p.x, y: p.y }); }
    else if (!open && b.st !== 'acit') hurt(w, b.x);
  }
}
function tip(L, x) {                // zeminin bittiği ya da basamak olan hücre
  const i = Math.floor(x / S), a = L.g[i], c = L.g[i + 1];
  return a !== a || c !== c || Math.abs(a - c) > STEP;
}
function slopeAt(L, s, x) {
  const f = s ? q => platY(s, Math.max(s.x1, Math.min(s.x2, q))) : q => ground(L, q);
  const a = f(x - 4), m = f(x), c = f(x + 4), ok = (u, v) => u === u && v === v && Math.abs(u - v) < STEP / 2;
  const ta = !s && tip(L, x - 4), tc = !s && tip(L, x + 4);
  if (!ta && !tc && ok(a, m) && ok(m, c)) return (c - a) / 8;
  return ok(a, m) && !ta ? (m - a) / 4 : ok(m, c) && !tc ? (c - m) / 4 : 0;      // rampa ucu ve çukur kenarı: tek taraftan
}
function lowest(L, x) {             // yakındaki en alçak zemin
  let m = -1e9; const i = Math.floor(x / S);
  for (let r = 60; m < -1e8 && r < 4000; r *= 2) for (let k = Math.max(0, i - r); k < Math.min(L.g.length, i + r); k++) if (L.g[k] > m) m = L.g[k];
  return m;
}
const api = { S, K, TH, MOVES, ground, platY, levels, createWorld, step, lowest };
if (typeof module !== 'undefined') module.exports = api; else root.Engine = api;
})(typeof window !== 'undefined' ? window : globalThis);
