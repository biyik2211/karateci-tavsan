// Oyunun kuralları: bölümler, fizik, düşmanlar. Çizim ve ses yoktur, Node ile test edilir.
// Birim: piksel ve saniye. y aşağı doğru artar. Oyuncunun (x, y) noktası ayaklarıdır.
(function (root) {
'use strict';
const S = 8;                 // zemin örnek aralığı
const STEP = 26;             // bundan yüksek fark duvardır
const K = { run: 400, acc: 1100, fric: 1500, skid: 2400, air: 950, g: 2000, gHold: 1400, jump: 700, fall: 900,
  spring: 1080, coyote: 0.12, buffer: 0.14, top: 640 };

/* ---------- bölüm kurucu ---------- */
function builder() {
  const L = { g: [], plats: [], carrots: [], golds: [], foes: [], springs: [], lamps: [], says: [], boards: null, boss: null, start: 120 };
  let y = 0;
  const X = () => L.g.length * S;
  const n = dx => Math.round(dx / S);
  const later = [];
  const b = {
    L,
    flat(dx) { for (let i = 0; i < n(dx); i++) L.g.push(y); return b; },
    hill(dx, dy) { const y0 = y, m = n(dx); for (let i = 1; i <= m; i++) L.g.push(y0 + dy * (1 - Math.cos(Math.PI * i / m)) / 2); y = y0 + dy; return b; },
    kick(dx, dy) { const y0 = y, m = n(dx); for (let i = 1; i <= m; i++) L.g.push(y0 + dy * (i / m) ** 2); y = y0 + dy; return b; },
    step(dy) { y += dy; return b; },
    pit(dx) { for (let i = 0; i < n(dx); i++) L.g.push(NaN); return b; },
    // Aşağıdakiler imlece göre konur: off = imleçten uzaklık, h = zeminden yükseklik
    row(k, off, h = 34, gap = 44) { const x = X() + off; for (let i = 0; i < k; i++) later.push([L.carrots, x + i * gap, h]); return b; },
    arc(k, off, w, h) { const x = X() + off, y0 = y; for (let i = 0; i < k; i++) { const t = i / (k - 1); L.carrots.push({ x: x + w * t, y: y0 - 40 - h * 4 * t * (1 - t), arc: 1 }); } return b; },
    gold(off, h, ramp) { L.golds.push({ x: X() + off, y: y - h, ramp }); return b; },
    plat(off, w, h, kind = 'bulut', k = 0) { const x = X() + off, p = { x1: x, x2: x + w, y: y - h, kind }; L.plats.push(p);
      for (let i = 0; i < k; i++) { const cx = x + w * (i + 0.5) / k; L.carrots.push({ x: cx, y: platY(p, cx) - 32 }); } return b; },
    foe(off, kind = 'domates', r = 90) { later.push([L.foes, X() + off, 0, { kind, r }]); return b; },
    spring(off) { later.push([L.springs, X() + off, 0]); return b; },
    lamp(off, h) { L.lamps.push({ x: X() + off, y: y - h }); return b; },
    say(id, off = 0) { L.says.push({ x: X() + off, id }); return b; },
    boards(off) { L.boards = { x: X() + off, hp: 3, y }; return b; },
    boss(off, w) { L.boss = { a: X(), b: X() + w, x: X() + off, y }; return b; },
    done(meta) {
      for (const [list, x, h, extra] of later) list.push(Object.assign({ x, y: ground(L, x) - h }, extra));
      return Object.assign(L, meta, { w: X() });
    },
  };
  return b;
}
function ground(L, x) {
  const f = x / S, i = Math.floor(f), a = L.g[i], c = L.g[i + 1];
  if (i < 0) return L.g[0];
  if (i + 1 >= L.g.length) return L.g[L.g.length - 1];
  const t = f - i;
  if (a !== a || c !== c || Math.abs(a - c) > STEP) return t < 0.5 ? a : c;
  return a + (c - a) * t;
}
function platY(p, x) {
  if (p.kind !== 'cati') return p.y;
  const t = (x - p.x1) / (p.x2 - p.x1) * 2 - 1;      // çatı: uçları yukarı kıvrık
  return p.y - 34 * t * t * t * t;
}

function level1() {
  return builder()
    .say('merhaba', 60).flat(560).say('kos', -60)
    .row(5, 0).say('havuc', 60).hill(320, -60).hill(320, 60)
    .say('zipla', 40).flat(240).step(-56).row(3, 40).flat(320)
    .arc(4, -30, 170, 70).pit(112).flat(400)
    .say('karate', -120).foe(160).flat(480)
    .say('yuksek', -100).plat(60, 200, 130, 'bulut', 4).plat(330, 180, 250, 'bulut', 3).plat(40, 150, 370, 'bulut').gold(115, 420).flat(620)
    .arc(5, -40, 230, 80).pit(152).flat(300)
    .say('rampa', -60).row(6, 40).hill(640, 230).flat(120).kick(240, -120).arc(6, 20, 330, 90).gold(190, 215, 1).step(110)
    .flat(520).foe(-60).foe(130, 'biber').flat(420)
    .hill(280, -110).row(4, 10).flat(240).hill(280, 110).foe(160).flat(320)
    .arc(4, -30, 170, 70).pit(120).flat(360).pit(120).arc(4, -145, 170, 70).flat(320)
    .plat(20, 160, 130, 'bulut', 3).plat(220, 160, 250, 'bulut', 3).gold(430, 330).plat(370, 120, 280, 'bulut').flat(640)
    .hill(560, 180).row(5, -420).flat(80).kick(200, -90).arc(5, 20, 260, 70).step(90)
    .flat(480).foe(-140, 'biber').foe(100).flat(420)
    // tepeler, bulut yolu ve ikinci büyük rampa
    .hill(320, -90).row(3, -20).hill(320, 90).hill(360, -130).hill(360, 130).foe(120).flat(360)
    .plat(60, 170, 120, 'bulut', 3).plat(290, 170, 230, 'bulut', 3).plat(520, 170, 330, 'bulut', 3).plat(750, 170, 230, 'bulut', 3).foe(360, 'biber').foe(620).flat(1000)
    .arc(4, -30, 190, 75).pit(136).flat(420).step(-60).flat(240).step(-60).row(3, 40).flat(320)
    .hill(720, 260).row(7, -560).flat(80).kick(240, -120).arc(6, 20, 340, 90).step(110).flat(520).foe(-80, 'biber').flat(380)
    .say('tahta', -60).boards(300).flat(700)
    .done({ no: 1, name: 'Kiraz çiçekli çayır', theme: 'kiraz', belt: 1 });
}
function level2() {
  return builder()
    .say('bambu', 60).flat(520).row(4, 0).foe(200).flat(440)
    .say('mantar', -60).spring(120).plat(200, 220, 230, 'dal', 4).plat(470, 200, 230, 'dal', 3).flat(720)
    .arc(4, -30, 200, 80).pit(144).flat(300).foe(40, 'patlican').flat(320)
    .hill(480, 160).row(5, -380).kick(224, -112).arc(6, 20, 320, 90).step(100).flat(440)
    .say('cati', -60).plat(60, 380, 120, 'cati', 5).plat(520, 380, 150, 'cati', 5).plat(980, 380, 120, 'cati', 5)
    .plat(620, 180, 300, 'bulut').gold(710, 350).foe(300).foe(760, 'biber').flat(1480)
    // Ori usulü: çift zıplama, kulakla süzülme, fenerden fırlama
    .say('suzul', -420).arc(7, 20, 380, 110).pit(400).flat(420)
    .say('fener', -200).lamp(150, 110).lamp(390, 190).arc(4, 190, 170, 170).plat(240, 150, 40, 'dal').pit(620).flat(460)
    .arc(4, -30, 200, 80).pit(152).flat(240).spring(100).plat(180, 160, 240, 'dal', 3).plat(380, 130, 350, 'dal').gold(445, 400).flat(560)
    .hill(400, -130).foe(120, 'patlican').row(4, 20).flat(280).hill(560, 230).row(6, -460).flat(80).kick(240, -130).arc(6, 20, 350, 100).gold(200, 230, 1).step(120)
    .flat(560).foe(-100, 'biber').foe(120).flat(360)
    .arc(4, -30, 200, 80).pit(136).flat(400).pit(136).arc(4, -165, 200, 80).flat(360)
    .plat(40, 380, 120, 'cati', 5).foe(240).flat(560)
    // çatı zinciri, uçan patlıcanlar ve uzun iniş
    .spring(80).plat(180, 420, 240, 'cati', 5).plat(720, 420, 240, 'cati', 5).plat(1260, 300, 200, 'dal', 4).foe(420).foe(900, 'biber').foe(1240).flat(1660)
    .arc(4, -30, 200, 80).pit(144).flat(440).foe(40, 'patlican').hill(360, -120).hill(360, 120).foe(60, 'patlican').flat(400)
    .step(-60).flat(260).step(-60).flat(320).hill(760, 280).row(7, -600).flat(80).kick(240, -130).arc(6, 20, 350, 100).step(120).flat(600)
    .row(5, 20).flat(300)
    .boss(620, 960).flat(960).flat(200)
    .done({ no: 2, name: 'Bambu ormanı', theme: 'bambu', belt: 2, skills: true });
}

/* ---------- dünya ---------- */
function createWorld(L) {
  const y = ground(L, L.start);
  return { L, t: 0, mode: 'play', winT: 0, ev: [], carrots: 0, golds: [0, 0, 0], falls: 0, hits: 0,
    p: { x: L.start, y, vx: 0, vy: 0, gs: 0, on: true, surf: null, slope: 0, face: 1, coy: 0, buf: 0, atk: null, atkT: 0, atkId: 0, airKick: true, dj: true, glide: false, spr: false, inv: 0, hurt: 0 },
    safe: { x: L.start, y }, prev: { j: false, k: false },
    items: L.carrots.map(c => ({ ...c })), gold: L.golds.map(c => ({ ...c })), says: L.says.map(s => ({ ...s })),
    foes: L.foes.map((f, i) => ({ ...f, x0: f.x, y0: f.y, dir: i % 2 ? 1 : -1, t: i * 0.7, dead: 0 })),
    springs: L.springs.map(s => ({ ...s, t: 9 })), lamps: L.lamps.map(s => ({ ...s, t: 9 })),
    boards: L.boards && { ...L.boards, hitId: -1, t: 9 },
    boss: L.boss && { ...L.boss, x0: L.boss.x, y0: L.boss.y, hp: 3, st: 'uyku', t: 0, n: 0, hitId: -1, active: false, dir: -1, told: false } };
}
const rad = f => f.kind === 'biber' ? 22 : 25;

function hurt(w, fromX) {
  const p = w.p; if (p.inv > 0 || w.mode !== 'play') return;
  const d = p.x < fromX ? -1 : 1;
  p.on = false; p.vx = d * 260; p.vy = -330; p.inv = 1.6; p.hurt = 0.45; p.atk = null; p.spr = false;
  w.hits++; w.carrots = Math.max(0, w.carrots - 2); w.ev.push({ e: 'hurt', x: p.x, y: p.y - 30 });
}
function win(w) { if (w.mode === 'play') { w.mode = 'win'; w.winT = 0; w.ev.push({ e: 'win' }); } }

function step(w, inp, dt) {
  const L = w.L, p = w.p, play = w.mode === 'play' && p.hurt <= 0;
  w.t += dt; w.ev.length = 0;
  if (w.mode === 'win') w.winT += dt;
  const dir = play ? (inp.r ? 1 : 0) - (inp.l ? 1 : 0) : 0;
  const jp = play && inp.j && !w.prev.j, kp = play && inp.k && !w.prev.k;
  w.prev.j = !!inp.j; w.prev.k = !!inp.k;
  p.inv = Math.max(0, p.inv - dt); p.hurt = Math.max(0, p.hurt - dt);
  p.buf = jp ? K.buffer : Math.max(0, p.buf - dt);
  p.coy = p.on ? K.coyote : Math.max(0, p.coy - dt);
  if (dir && !p.atk) p.face = dir;

  // karate
  if (p.atk && (p.atkT -= dt) <= 0) p.atk = null;
  if (kp && !p.atk) {
    if (!p.on) { if (p.airKick) { p.atk = 'ucan'; p.atkT = 0.38; p.airKick = false; p.vx = p.face * Math.max(Math.abs(p.vx), 440); p.vy = Math.min(p.vy, -90); } }
    else if (Math.abs(p.gs) > 200) { p.atk = 'kayan'; p.atkT = 0.42; p.gs = p.face * Math.max(Math.abs(p.gs), 470); }
    else { p.atk = 'yumruk'; p.atkT = 0.26; }
    if (p.atk) { p.atkId++; w.ev.push({ e: 'atk', k: p.atk }); }
  }
  // zıplama
  if (p.buf > 0 && p.coy > 0) {
    if (p.on) { const n = Math.hypot(1, p.slope); p.vx = p.gs / n; }
    p.vy = -K.jump + Math.min(0, p.on ? p.vx * p.slope * 0.4 : 0);
    p.on = false; p.coy = p.buf = 0; p.spr = false; p.surf = null; if (p.atk !== 'kayan') p.atk = null;
    w.ev.push({ e: 'jump', x: p.x, y: p.y });
  }

  else if (jp && L.skills && !p.on && p.dj) {
    p.vy = -620; p.dj = false; p.buf = 0; p.spr = p.fly = false; p.atk = null; w.ev.push({ e: 'djump', x: p.x, y: p.y });
  }
  if (p.on) p.dj = true;
  p.glide = !!(L.skills && !p.on && inp.j && p.vy > 60 && !p.atk && play);

  const ox = p.x, oy = p.y;
  if (p.on) {
    const n = Math.hypot(1, p.slope);
    let v = p.gs;
    if (p.atk !== 'kayan') {
      if (dir) { if (v * dir < 0) v += dir * K.skid * dt; else if (Math.abs(v) < K.run) v = dir * Math.min(K.run, Math.abs(v) + K.acc * dt); else v -= Math.sign(v) * 90 * dt; }
      else v -= Math.sign(v) * Math.min(Math.abs(v), K.fric * dt);
    }
    if (dir || p.atk === 'kayan' || Math.abs(v) > 60) v += p.slope / n * (p.slope * v > 0 ? 1250 : 520) * dt;   // yokuş aşağı hızlanır
    v = Math.max(-K.top, Math.min(K.top, v));
    p.gs = v; p.vx = v / n; p.vy = v * p.slope / n;
  } else {
    if (dir) { if (Math.abs(p.vx) < K.run || p.vx * dir < 0) p.vx += dir * K.air * dt; }
    else p.vx -= Math.sign(p.vx) * Math.min(Math.abs(p.vx), 260 * dt);
    const held = inp.j && p.vy < 0 && !p.spr;
    if (!inp.j && !p.spr && p.hurt <= 0 && p.vy < -260 && p.coy <= 0 && !p.fly) p.vy += 2600 * dt;   // tuşu erken bırakınca alçak zıplar
    p.vy = Math.min(p.glide ? 165 : K.fall, p.vy + (p.atk === 'ucan' ? 900 : held ? K.gHold : K.g) * dt);
  }
  p.x += p.vx * dt; p.y += p.vy * dt;

  // sınırlar ve duvarlar
  const lim = w.boss && w.boss.active && w.mode === 'play' ? [w.boss.a + 30, w.boss.b - 30] : [30, L.w - 30];
  if (p.x < lim[0]) { p.x = lim[0]; p.vx = p.gs = 0; } if (p.x > lim[1]) { p.x = lim[1]; p.vx = p.gs = 0; }
  const bd = w.boards;
  if (bd && bd.hp > 0 && p.x > bd.x - 34 && ox <= bd.x) { p.x = bd.x - 34; p.vx = p.gs = Math.min(0, p.vx); }
  const fw = Math.sign(p.x - ox) * 12;
  if (fw && !(p.on && p.surf)) {
    const gy = ground(L, p.x + fw), here = ground(L, ox);
    if (gy === gy && Math.min(p.y, oy) > gy + STEP && !(here === here && Math.abs(here - gy) < STEP)) { p.x = ox; p.vx = p.gs = 0; }
  }

  // zemin
  if (p.on) {
    let gy = p.surf ? (p.x >= p.surf.x1 && p.x <= p.surf.x2 ? platY(p.surf, p.x) : NaN) : ground(L, p.x);
    if (gy !== gy || gy - p.y > 5 + Math.abs(p.gs) * dt * 0.35) { p.on = false; p.surf = null; p.fly = true; if (p.slope < -0.4 && p.vx * p.slope < 0) p.vy = p.vx * p.slope * 1.4; w.ev.push({ e: 'launch', v: Math.abs(p.gs) }); }
    else { p.y = gy; if (p.surf || !tip(L, p.x)) p.slope = slopeAt(L, p.surf, p.x); }
  } else {
    let land = null, ly = NaN;
    const gy = ground(L, p.x);
    if (gy === gy && p.y >= gy && p.y < gy + 60 && p.vy >= p.vx * slopeAt(L, null, p.x) - 1) { land = 'g'; ly = gy; }
    if (p.vy >= 0) for (const q of L.plats) if (p.x >= q.x1 && p.x <= q.x2) {
      const py = platY(q, p.x), was = platY(q, Math.max(q.x1, Math.min(q.x2, ox)));
      if (oy <= was + 3 && p.y >= py && !(ly < py)) { land = q; ly = py; }
    }
    if (land) {
      p.surf = land === 'g' ? null : land; p.y = ly; p.slope = slopeAt(L, p.surf, p.x);
      const n = Math.hypot(1, p.slope); p.gs = (p.vx + p.vy * p.slope * 0.6) / n; p.gs = Math.max(-K.top, Math.min(K.top, p.gs));
      w.ev.push({ e: 'land', v: p.vy, x: p.x, y: p.y });
      p.on = true; p.vy = 0; p.airKick = true; p.spr = p.fly = false; if (p.atk === 'ucan') p.atk = null;
    } else if (gy === gy && p.y > gy && p.y < gy + 60) p.y = gy;
  }

  // güvenli yer ve düşme
  if (p.on && !p.surf && p.inv <= 0) {
    let ok = true;
    for (let d = -96; d <= 96; d += 32) { const g = ground(L, p.x + d); if (g !== g || Math.abs(g - p.y) > 90) ok = false; }
    if (ok) for (const f of w.foes) if (!f.dead && Math.abs(f.x0 - p.x) < f.r + 90) ok = false;
    if (ok) w.safe = { x: p.x, y: p.y };
  }
  if (p.y > lowest(L, p.x) + 420) {
    Object.assign(p, { x: w.safe.x, y: w.safe.y, vx: 0, vy: 0, gs: 0, on: true, surf: null, slope: slopeAt(L, null, w.safe.x), atk: null, inv: 1.5, hurt: 0, spr: false, fly: false, airKick: true });
    w.falls++; w.ev.push({ e: 'fall' });
  }

  // mantar
  for (const s of w.springs) {
    s.t += dt;
    if (Math.abs(p.x - s.x) < 40 && p.vy >= 0 && p.y > s.y - 34 && p.y < s.y + 8 && (!p.on || Math.abs(p.gs) > 30)) {
      p.on = false; p.surf = null; p.vx = p.on ? p.gs : p.vx; p.vy = -K.spring; p.spr = true; p.coy = 0; p.airKick = true; p.atk = null; s.t = 0;
      w.ev.push({ e: 'spring', x: s.x, y: s.y });
    }
  }
  // fenerler
  for (const s of w.lamps) {
    s.t += dt;
    if (p.atk && s.t > 0.5 && !p.on && Math.abs(s.x - p.x) < 84 && Math.abs(s.y - (p.y - 32)) < 84) {
      p.vy = -760; p.vx = p.face * 400; p.atk = null; p.spr = true; p.dj = p.airKick = true; s.t = 0;
      w.ev.push({ e: 'lamp', x: s.x, y: s.y });
    }
  }
  // toplananlar
  const near = (o, r) => Math.abs(o.x - p.x) < r && Math.abs(o.y - (p.y - 32)) < r + 14;
  for (const c of w.items) if (!c.got && near(c, 32)) { c.got = true; w.carrots++; w.ev.push({ e: 'carrot', x: c.x, y: c.y }); }
  w.gold.forEach((c, i) => { if (!c.got && near(c, 36)) { c.got = true; w.golds[i] = 1; w.ev.push({ e: 'gold', x: c.x, y: c.y }); } });
  for (const s of w.says) if (!s.done && p.x > s.x) { s.done = true; w.ev.push({ e: 'say', id: s.id }); }

  // düşmanlar
  const hitbox = (x, y, r) => p.atk && (x - p.x) * p.face > -18 && (x - p.x) * p.face < 62 + r && Math.abs(y - (p.y - 30)) < 40 + r;
  for (const f of w.foes) {
    if (f.dead) { f.dead += dt; continue; }
    f.t += dt;
    if (Math.abs(f.x - p.x) > 1500) continue;
    if (f.kind === 'patlican') { f.x = f.x0 + Math.sin(f.t * 1.1) * f.r; f.dir = Math.cos(f.t * 1.1) > 0 ? 1 : -1; f.y = f.y0 - 70 + Math.sin(f.t * 2.6) * 26; }
    else {
      f.x += f.dir * (f.kind === 'biber' ? 70 : 48) * dt;
      const a = ground(L, f.x + f.dir * 26);
      if (Math.abs(f.x - f.x0) > f.r && (f.x - f.x0) * f.dir > 0 || a !== a || Math.abs(a - ground(L, f.x)) > STEP) f.dir *= -1;
      f.y = ground(L, f.x) - (f.kind === 'biber' ? Math.abs(Math.sin(f.t * 3.6)) * 46 : 0);
    }
    const r = rad(f), cy = f.y - r;
    const foeOut = how => { f.dead = 0.001; f.kx = p.face; w.ev.push({ e: 'foe', how, x: f.x, y: cy }); };
    if (hitbox(f.x, cy, r)) { foeOut('kick'); continue; }
    if (Math.abs(f.x - p.x) < r + 14 && p.y > cy - r && p.y - 58 < cy + r && w.mode === 'play') {
      if (p.vy > 40 && !p.on && p.y < cy + 14) { foeOut('stomp'); p.vy = -560; p.spr = true; p.airKick = true; }
      else hurt(w, f.x);
    }
  }
  // tahtalar
  if (bd) {
    bd.t += dt;
    if (bd.hp > 0 && p.atk && bd.hitId !== p.atkId && bd.x - p.x < 78 && bd.x > p.x && p.face > 0) {
      bd.hitId = p.atkId; bd.hp--; bd.t = 0; w.ev.push({ e: 'board', hp: bd.hp, x: bd.x, y: bd.y - 50 });
      if (!bd.hp) win(w);
    }
  }
  if (w.boss) stepBoss(w, dt, hitbox);
  return w.ev;
}

function stepBoss(w, dt, hitbox) {
  const b = w.boss, p = w.p;
  b.t += dt;
  const go = st => { b.st = st; b.t = 0; };
  if (!b.active) { if (p.x > b.a + 110) { b.active = true; go('laf'); b.wait = 2.6; w.ev.push({ e: 'say', id: 'turp' }); } return; }
  if (b.st === 'yenildi') return;
  if (b.st !== 'acit') b.dir = p.x < b.x ? -1 : 1;
  const help = Math.min(3, w.hits * 0.5);                 // çok darbe alana daha uzun fırsat
  if (b.st === 'laf' && b.t > b.wait) { go('cok'); b.n = 0; }
  else if (b.st === 'cok' && b.t > 0.6) { b.fx = b.x; b.tx = Math.max(b.a + 90, Math.min(b.b - 90, p.x)); go('zipla'); }
  else if (b.st === 'zipla') {
    const t = Math.min(1, b.t / 0.95);
    b.x = b.fx + (b.tx - b.fx) * t; b.y = b.y0 - 190 * 4 * t * (1 - t);
    if (t >= 1) {
      b.y = b.y0; w.ev.push({ e: 'boom', x: b.x, y: b.y });
      if (++b.n >= 2) { go('sersem'); if (!b.told) { b.told = true; w.ev.push({ e: 'say', id: 'sersem' }); } } else go('cok');
    }
  }
  else if (b.st === 'sersem' && b.t > 3.6 + help) { go('laf'); b.wait = 0.5; }
  else if (b.st === 'acit') { b.x += b.dir * -150 * dt; b.x = Math.max(b.a + 90, Math.min(b.b - 90, b.x)); if (b.t > 1) { go('laf'); b.wait = 0.6; } }

  const cy = b.y - 60, open = b.st === 'sersem';
  const pop = () => {
    b.hp--; w.ev.push({ e: 'bosshit', hp: b.hp, x: b.x, y: cy });
    if (b.hp <= 0) { go('yenildi'); win(w); } else { b.dir = p.x < b.x ? -1 : 1; go('acit'); }
    p.inv = Math.max(p.inv, 0.8);
  };
  if (p.atk && b.hitId !== p.atkId && hitbox(b.x, cy, 46)) {
    b.hitId = p.atkId;
    if (open) { pop(); return; }
    if (b.st !== 'acit') { w.ev.push({ e: 'tink', x: (b.x + p.x) / 2, y: cy }); p.gs = p.vx = -p.face * 260; p.atk = null; p.inv = Math.max(p.inv, 0.35); }
  }
  if (Math.abs(b.x - p.x) < 58 && p.y > b.y - 112 && p.y - 58 < b.y) {
    if (!p.on && p.vy > 40 && p.y < b.y - 60) { p.vy = -600; p.spr = true; p.airKick = true; if (open) pop(); else w.ev.push({ e: 'tink', x: p.x, y: p.y }); }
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
  for (let k = Math.max(0, i - 60); k < Math.min(L.g.length, i + 60); k++) if (L.g[k] > m) m = L.g[k];
  return m;
}
const api = { S, K, ground, platY, levels: [level1, level2], createWorld, step, lowest };
if (typeof module !== 'undefined') module.exports = api; else root.Engine = api;
})(typeof window !== 'undefined' ? window : globalThis);
