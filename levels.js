// Bölümler ve zemin. Yeni bölüm: level3() yaz, en alttaki listeye ekle, testi çalıştır.
(function (root) {
'use strict';
const S = 8, STEP = 26, TH = 34;      // zemin örnek aralığı, duvar sayılan fark, tünel tavanı kalınlığı

function builder() {
  const L = { g: [], plats: [], blocks: [], caves: [], gongs: [], carrots: [], golds: [], foes: [], springs: [], lamps: [], says: [], boards: null, boss: null, start: 120 };
  let y = 0; const later = [], X = () => L.g.length * S, n = dx => Math.round(dx / S);
  const b = {
    /* zemin */
    flat(dx) { for (let i = 0; i < n(dx); i++) L.g.push(y); return b; },
    hill(dx, dy) { const y0 = y, m = n(dx); for (let i = 1; i <= m; i++) L.g.push(y0 + dy * (1 - Math.cos(Math.PI * i / m)) / 2); y = y0 + dy; return b; },
    kick(dx, dy) { const y0 = y, m = n(dx); for (let i = 1; i <= m; i++) L.g.push(y0 + dy * (i / m) ** 2); y = y0 + dy; return b; },
    step(dy) { y += dy; return b; },
    pit(dx) { for (let i = 0; i < n(dx); i++) L.g.push(NaN); return b; },
    // tünel: segs = [[baş, son, 'sert' | 'catlak']], arada kalan yerler açıktır. gizli: kırılana kadar içi görünmez
    tunnel(w, depth, segs, gizli) {
      const cave = { x1: X(), x2: X() + w, y, depth, hide: !!gizli }; L.caves.push(cave);
      for (const [a, z, t] of segs) L.plats.push({ x1: X() + a, x2: X() + z, y, kind: 'kapak', catlak: t === 'catlak', cave });
      for (let i = 0; i < n(w); i++) L.g.push(y + depth); return b;
    },
    /* imlece göre konanlar: off = uzaklık, h = yükseklik. row ve foe en alttaki zemine oturur */
    row(k, off, h = 34, gap = 44) { const x = X() + off; for (let i = 0; i < k; i++) later.push([L.carrots, x + i * gap, h]); return b; },
    top(k, off, h = 34, gap = 44) { for (let i = 0; i < k; i++) L.carrots.push({ x: X() + off + i * gap, y: y - h }); return b; },
    col(k, off, h, gap = 60) { for (let i = 0; i < k; i++) L.carrots.push({ x: X() + off, y: y - h - i * gap, arc: 1 }); return b; },
    arc(k, off, w, h) { const x = X() + off, y0 = y; for (let i = 0; i < k; i++) { const t = i / (k - 1); L.carrots.push({ x: x + w * t, y: y0 - 40 - h * 4 * t * (1 - t), arc: 1 }); } return b; },
    gold(off, h, ramp) { L.golds.push({ x: X() + off, y: y - h, ramp }); return b; },
    plat(off, w, h, kind = 'bulut', k = 0) { const x = X() + off, p = { x1: x, x2: x + w, y: y - h, kind }; L.plats.push(p);
      for (let i = 0; i < k; i++) { const cx = x + w * (i + 0.5) / k; L.carrots.push({ x: cx, y: platY(p, cx) - 32 }); } return b; },
    move(off, w, h, dx, dy, T = 4) { b.plat(off, w, h, 'bulut'); const q = L.plats[L.plats.length - 1]; q.mv = { x: q.x1, y: q.y, dx, dy, T }; return b; },
    block(off, w, h0, h1, type = 'blok') { const o = { x1: X() + off, x2: X() + off + w, y1: y - h1, y2: y - h0, type }; L.blocks.push(o); if (type === 'blok') L.plats.push({ x1: o.x1, x2: o.x2, y: o.y1, kind: 'ust' }); return b; },
    tower(off, h) { return b.block(off, 44, 110, h).block(off + 178, 44, 110, h).col(Math.floor((h - 190) / 70), off + 111, 170, 70); },
    gong(off, h) { L.gongs.push({ x: X() + off, y: y - h }); return b; },
    gate(off) { return b.block(off, 34, 0, 900, 'kapi'); },
    foe(off, kind = 'domates', r = 90) { later.push([L.foes, X() + off, 0, { kind, r }]); return b; },
    spring(off) { later.push([L.springs, X() + off, 0]); return b; },
    lamp(off, h) { L.lamps.push({ x: X() + off, y: y - h }); return b; },
    say(id, off = 0) { L.says.push({ x: X() + off, id }); return b; },
    boards(off) { L.boards = { x: X() + off, hp: 3, y }; return b; },
    boss(off, w) { L.boss = { a: X(), b: X() + w, x: X() + off, y }; return b; },
    done(meta) { for (const [list, x, h, extra] of later) list.push(Object.assign({ x, y: ground(L, x) - h }, extra)); return Object.assign(L, meta, { w: X() }); },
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
    // bulut yolu: hareketli bulutla altın havuca
    .say('yuksek', -100).plat(60, 200, 130, 'bulut', 4).plat(330, 160, 250, 'bulut', 3).move(590, 130, 320, 80, 0, 4).plat(840, 170, 400, 'bulut', 3).gold(925, 510).foe(420, 'biber').foe(760).flat(1080)
    .arc(5, -40, 230, 80).pit(152).flat(300)
    .say('rampa', -60).row(6, 40).hill(640, 230).flat(120).kick(240, -120).arc(6, 20, 330, 90).gold(190, 215, 1).step(110)
    .flat(520).foe(-60).foe(130, 'biber').flat(420)
    // üç katlı yol: bulutlar, düz yol, tünel
    .plat(330, 150, 130, 'bulut', 3).plat(560, 150, 250, 'bulut', 3).top(4, 300).top(3, 700).row(7, 230).foe(640, 'biber').foe(820).row(3, 860).spring(1050).tunnel(1120, 216, [[168, 952, 'sert']]).flat(300)
    .say('lahana', -120).foe(200, 'lahana', 60).flat(520)
    // duvardan sekme kulesi
    .say('duvar', 40).tower(280, 470).plat(500, 180, 440, 'bulut', 4).plat(740, 150, 320, 'bulut', 3).plat(950, 150, 190, 'bulut', 3).foe(700).flat(1160)
    .hill(280, -110).row(4, 10).flat(240).hill(280, 110).foe(160).flat(320)
    // çürük bulutlar
    .plat(50, 130, 40, 'kuru').plat(240, 130, 50, 'kuru').arc(6, 20, 380, 70).pit(420).flat(360)
    // çatlak zemin: gizli mağara, taşın arkasında altın
    .say('catlak', 120).flat(240).plat(110, 66, -112, 'dal').row(4, 230).block(430, 56, -230, -TH, 'tas').row(4, 520).gold(620, -140).tunnel(720, 230, [[0, 176, 'catlak'], [176, 720, 'sert']], 1).flat(260)
    .hill(560, 180).row(5, -420).flat(80).kick(200, -90).arc(5, 20, 260, 70).step(90)
    .flat(480).foe(-140, 'biber').foe(100, 'lahana', 60).flat(420)
    // gong ve kapı
    .say('gong', 40).plat(80, 150, 125, 'bulut', 2).plat(270, 120, 235, 'kuru').plat(440, 170, 330, 'bulut', 2).gong(560, 385).gate(740).flat(960)
    .hill(320, -90).row(3, -20).hill(320, 90).hill(360, -130).hill(360, 130).foe(120).flat(360)
    .plat(60, 150, 120, 'bulut', 3).move(300, 130, 220, 0, 60, 3.6).plat(500, 150, 330, 'bulut', 3).plat(740, 170, 230, 'bulut', 3).foe(360, 'biber').foe(660, 'lahana', 60).flat(1000)
    .arc(4, -30, 190, 75).pit(136).flat(420).step(-60).flat(240).step(-60).row(3, 40).flat(320)
    .hill(720, 260).row(7, -560).flat(80).kick(240, -120).arc(6, 20, 340, 90).step(110).flat(520).foe(-80, 'biber').flat(380)
    .say('tahta', -60).boards(300).flat(700)
    .done({ no: 1, name: 'Kiraz çiçekli çayır', theme: 'kiraz', belt: 1 });
}
function level2() {
  return builder()
    .say('bambu', 60).flat(520).row(4, 0).foe(200).flat(440)
    .say('mantar', -60).spring(120).plat(200, 220, 230, 'dal', 4).plat(470, 200, 230, 'dal', 3).move(720, 130, 330, 70, 0, 4).plat(930, 170, 430, 'dal', 4).foe(560, 'lahana', 60).flat(1160)
    .arc(4, -30, 200, 80).pit(144).flat(300).foe(40, 'patlican').flat(320)
    .hill(480, 160).row(5, -380).kick(224, -112).arc(6, 20, 320, 90).step(100).flat(440)
    // çatılar, sonunda gong
    .say('cati', -60).plat(60, 380, 120, 'cati', 5).plat(520, 380, 150, 'cati', 5).plat(980, 380, 120, 'cati', 5)
    .plat(620, 180, 300, 'bulut').gold(710, 350).foe(300).foe(760, 'biber').foe(1120, 'lahana', 60).say('gong', 1100).plat(1420, 110, 240, 'kuru').plat(1580, 150, 330, 'dal').gong(1680, 385).gate(1860).flat(2060)
    // Ori usulü: çift zıplama, kulakla süzülme, fenerden fırlama
    .say('suzul', -140).arc(7, 20, 380, 110).pit(400).flat(420)
    .say('fener', -200).lamp(150, 110).lamp(390, 190).arc(4, 190, 170, 170).plat(240, 150, 40, 'dal').pit(620).flat(460)
    // mağara yolu ve üstünde çatı
    .plat(260, 380, 125, 'cati', 5).plat(700, 200, 220, 'cati', 3).row(6, 220).foe(520, 'patlican').row(4, 640).foe(840, 'biber').spring(1130).tunnel(1200, 230, [[168, 1032, 'sert']]).flat(340)
    .foe(-60, 'lahana', 60).arc(4, -30, 200, 80).pit(152).flat(240).spring(100).plat(180, 160, 240, 'dal', 3).plat(380, 130, 350, 'dal', 3).plat(580, 130, 350, 'kuru', 2).plat(780, 160, 300, 'dal', 4).foe(420).foe(700, 'biber').flat(1000)
    .hill(400, -130).foe(120, 'patlican').row(4, 20).flat(280).hill(560, 230).row(6, -460).flat(80).kick(240, -130).arc(6, 20, 350, 100).gold(200, 230, 1).step(120)
    .flat(560).foe(-100, 'biber').foe(120).flat(360)
    // fener kulesi
    .tower(260, 560).lamp(371, 620).plat(490, 200, 560, 'dal', 5).plat(760, 160, 420, 'dal', 3).plat(960, 160, 270, 'dal', 3).foe(640, 'lahana', 60).flat(1160)
    .say('catlak', 60).flat(200).plat(110, 66, -112, 'dal').foe(330, 'domates', 50).row(3, 230).block(470, 56, -230, -TH, 'tas').row(6, 560).gold(700, -140).tunnel(840, 230, [[0, 176, 'catlak'], [176, 840, 'sert']], 1).flat(300)
    .plat(60, 120, 40, 'kuru').plat(260, 120, 80, 'kuru').lamp(440, 150).arc(7, 20, 520, 110).pit(560).flat(400)
    // çatı zinciri, uçan patlıcanlar ve uzun iniş
    .spring(80).plat(180, 420, 240, 'cati', 5).plat(720, 420, 240, 'cati', 5).plat(1260, 300, 200, 'dal', 4).foe(420).foe(900, 'biber').foe(1240, 'lahana', 60).flat(1660)
    .arc(4, -30, 200, 80).pit(144).flat(440).foe(40, 'patlican').hill(360, -120).hill(360, 120).foe(60, 'patlican').flat(400)
    .step(-60).flat(260).step(-60).flat(320).hill(760, 280).row(7, -600).flat(80).kick(240, -130).arc(6, 20, 350, 100).step(120).flat(600)
    .row(5, 20).flat(300)
    .boss(620, 960).flat(960).flat(200)
    .done({ no: 2, name: 'Bambu ormanı', theme: 'bambu', belt: 2, skills: true });
}
const api = { S, STEP, TH, ground, platY, levels: [level1, level2] };
if (typeof module !== 'undefined') module.exports = api; else root.Levels = api;
})(typeof window !== 'undefined' ? window : globalThis);
