// Şahsenem oynanışta: Asya'nın geçtiği yolu biraz arkadan izler (o nereden geçerse o da geçer), kalp dolunca öper,
// çiçek atıp düşman sersemletir, saçılan havuçları toplar. Çizimsiz, Node ile test edilir. Canı yanmaz, yolu kapatmaz, düşman yenmez.
(function (root) {
'use strict';
const ARA = 78, GUC = 8;                                    // Asya'nın arkasında bıraktığı yol, öpücüğün kaç saniye sürdüğü
const DOLUM = { carrot: 1 / 22, foe: 1 / 7, gold: 0.35 };
const nokta = (p, d) => ({ x: p.x, y: p.y, on: p.on, face: p.face, s: p.surf, sx: p.surf ? p.surf.x1 : 0, sy: p.surf ? p.surf.y : 0, d });

function create(w) {
  const p = w.p; w.kalp = 0; w.cicek = [];
  return { x: p.x - 60, y: p.y, x0: p.x - 60, y0: p.y, face: 1, st: 'kos', t: 0, hiz: 0, ph: 0, on: true, iz: [{ ...nokta(p, 0), x: p.x - 60 }, nokta(p, 60)], i: 0, ox: 0, oy: 0, px: p.x, py: p.y, bekle: 0, cd: 3, hak: 0, semT: 0, semK: 0, ninT: 6 };
}
function yol(w, a) {                                        // izi baştan kur: şu an durduğu yerden Asya'ya
  const p = w.p, u = Math.hypot(p.x - a.x, p.y - a.y); a.iz = [nokta(p, 0), nokta(p, u)]; a.i = 0; a.ox = a.x - p.x; a.oy = a.y - p.y; a.st = 'kos'; a.t = 0;
}
function step(w, dt) {
  const a = w.abla, p = w.p, eski = a.x; a.t += dt; a.x0 = a.x; a.y0 = a.y; a.cd -= dt;
  const atla = Math.hypot(p.x - a.px, p.y - a.py); a.px = p.x; a.py = p.y;
  for (const e of w.ev) { if (DOLUM[e.e] && p.boost <= 0) w.kalp = Math.min(1, w.kalp + DOLUM[e.e]); if (e.e === 'hurt') a.hak = Math.ceil(e.n / 2); }

  // iz: Asya kıpırdadıkça uzar
  const son = a.iz[a.iz.length - 1]; if (atla > 0.01 || son.on !== p.on) a.iz.push(nokta(p, son.d + atla));
  if (a.st !== 'uc' && (atla > 90 || p.ride || Math.hypot(p.x - a.x, p.y - a.y) > 800)) { a.st = 'uc'; a.t = 0; }

  if (a.st === 'uc') {                                      // Gaga taşır: Asya'nın yanına uçar, o yere basınca iner
    const tx = p.x - p.face * (p.ride ? 100 : 46), ty = p.y - (p.on ? 0 : 20), u = Math.hypot(tx - a.x, ty - a.y), v = Math.min(u, Math.max(520, u * 3.2) * dt);
    if (u > 1) { a.x += (tx - a.x) / u * v; a.y += (ty - a.y) / u * v; } a.face = p.x < a.x ? -1 : 1; a.on = false;
    if (u < 30 && p.on && !p.ride && a.t > 0.6) yol(w, a);
  } else if (a.gorev) {                                     // bulmaca: öteki düğmeye gider, Asya inene kadar bekler
    const dx = a.gorev.x - a.x, dy = a.gorev.y - a.y, v = Math.min(Math.abs(dx), 330 * dt); if (a.st !== 'gor') { a.st = 'gor'; a.t = 0; } a.x += Math.sign(dx) * v; a.y += (Math.abs(dx) < 90 || dy > 0 ? dy : 0) * Math.min(1, dt * 9); a.on = Math.abs(dy) < 6; if (Math.abs(dx) > 2) a.face = Math.sign(dx);
  } else if (a.st === 'gor') yol(w, a);
  else if (p.atk === 'kardes') {                          // kardeş tekmesi: yan yana uçar
    const k = Math.min(1, dt * 22); a.st = 'kar'; a.x += (p.x - p.face * 34 - a.x) * k; a.y += (p.y - 4 - a.y) * k; a.face = p.face; a.on = false;
  } else if (a.st === 'kar') yol(w, a);
  else if (a.st === 'op') {
    const k = Math.min(1, dt * 14); a.x += (p.x - p.face * 40 - a.x) * k; a.y += (p.y - a.y) * k; a.face = p.face; a.on = p.on;
    if (!a.optu && a.t > 0.3) { a.optu = true; p.boost = w.guc = w.up.s_op ? 12 : GUC; w.kalp = 0; w.ev.push({ e: 'opucuk', x: p.x, y: p.y - 60 }); }
    if (a.t > 0.95) yol(w, a);
  } else {
    const uz = a.iz[a.iz.length - 1].d, lag = a.iz.length - 1 - a.i;
    for (let n = lag > 90 ? 3 : lag > 40 ? 2 : 1; n > 0 && a.i < a.iz.length - 1; n--) { const q = a.iz[a.i]; if (q.on && uz - q.d < ARA && !(q.s && q.s.gone > 0)) break; a.i++; }
    const q = a.iz[a.i]; if (q.s && q.s.gone > 0 && p.surf !== q.s) { a.st = 'uc'; a.t = 0; }
    if (q.s) { a.ox += (q.s.x1 - q.sx - a.ox) * Math.min(1, dt * 20); a.oy += (q.s.y - q.sy - a.oy) * Math.min(1, dt * 20); }      // hareketli platformla birlikte gider
    else { const k = Math.min(1, dt * 9); a.ox -= a.ox * k; a.oy -= a.oy * k; }
    a.x = q.x + a.ox; a.y = q.y + a.oy; a.on = q.on;
    if (a.i > 200) { a.iz.splice(0, a.i); a.i = 0; }
    // öpücük: Asya yavaşlayınca, uzun sürerse koşarken
    a.bekle = w.kalp >= 1 ? a.bekle + dt : 0;
    if (w.kalp >= 1 && w.mode === 'play' && p.on && p.hurt <= 0 && !p.atk && Math.hypot(p.x - a.x, p.y - a.y) < 170 && (Math.abs(p.gs) < 120 || a.bekle > 5)) { a.st = 'op'; a.t = 0; a.optu = false; }
  }
  a.hiz = (a.x - eski) / dt; if (a.st === 'kos') { if (Math.abs(a.hiz) > 25) a.face = a.hiz < 0 ? -1 : 1; else a.face = p.x < a.x - 4 ? -1 : 1; } if (a.on) a.ph += Math.abs(a.x - eski) / 17;
  yardim(w, a, dt);
}
function yardim(w, a, dt) {
  const p = w.p; a.semT -= dt; a.semK -= dt; a.ninT -= dt;
  if (w.up.s_sem && a.semT <= 0) { const q = w.mermi.find(q => !q.iyi && Math.hypot(q.x - p.x, q.y - p.y + 34) < 105 && (p.x - q.x) * q.vx > 0); if (q) { Object.assign(q, { iyi: true, vx: -Math.sign(q.vx || 1) * 480, vy: -40, g: 60, t: 0, tx: null }); a.semT = 10; a.semK = 0.8; a.face = q.x < a.x ? -1 : 1; w.ev.push({ e: 'semsiye', x: q.x, y: q.y }); } }
  if (w.up.s_nin && a.ninT <= 0 && w.mode === 'play') { const k = w.foes.filter(f => !f.dead && !f.yok && Math.abs(f.x - p.x) < 440 && Math.abs(f.y - p.y) < 180); a.ninT = 0.5; if (k.length > 2) { for (const f of k) f.sers = 4; a.ninT = 25; w.ev.push({ e: 'ninni', x: a.x, y: a.y - 70 }); } }
  if (a.cd <= 0 && a.st === 'kos' && w.mode === 'play' && !(w.boss && w.boss.active)) {          // düşman çoksa birine çiçek atar, yenmek Asya'ya kalır
    const yakin = w.foes.filter(f => !f.dead && !(f.sers > 0) && Math.abs(f.x - p.x) < 420 && Math.abs(f.y - p.y) < 150); a.cd = 0.4;
    if (yakin.length > 1 || yakin.length && p.inv > 0) { for (const f of yakin.sort((m, n) => Math.abs(m.x - p.x) - Math.abs(n.x - p.x)).slice(0, w.up.s_cic ? 2 : 1)) w.cicek.push({ x: a.x, y: a.y - 46, x0: a.x, y0: a.y - 46, f, t: 0 }); a.cd = 8; w.ev.push({ e: 'firlat', x: a.x, y: a.y - 46 }); }
  }
  for (const q of w.cicek) { q.t += dt * 2.4; const k = Math.min(1, q.t); q.x = q.x0 + (q.f.x - q.x0) * k; q.y = q.y0 + (q.f.y - 26 - q.y0) * k - Math.sin(k * Math.PI) * 60; if (k >= 1 && !q.f.dead) { q.f.sers = 3.5; w.ev.push({ e: 'sersemledi', x: q.f.x, y: q.f.y - 30 }); } }
  w.cicek = w.cicek.filter(q => q.t < 1 && !q.f.dead);
  if (a.hak > 0 && w.mode === 'play') for (const c of w.loose) if (c.t > 0.9 && c.t < 4) {        // düşen havuçların yarısını toplar
    const dx = a.x - c.x, dy = a.y - 36 - c.y, u = Math.hypot(dx, dy); if (u > 260) continue;
    c.x += dx / (u || 1) * Math.min(u, 520 * dt); c.y += dy / (u || 1) * Math.min(u, 520 * dt); c.vx = c.vy = 0;
    if (u < 34) { c.t = 99; w.carrots++; w.ev.push({ e: 'carrot', x: c.x, y: c.y }); if (--a.hak <= 0) break; }
  }
}
const api = { create, step, GUC, ARA };
if (typeof module !== 'undefined') module.exports = api; else root.Abla = api;
})(typeof window !== 'undefined' ? window : globalThis);
