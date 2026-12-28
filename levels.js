// Bölümler ve zemin. Yeni bölüm: level3() yaz, en alttaki listeye ekle, testi çalıştır.
(function (root) {
'use strict';
const S = 8, STEP = 26, TH = 34;      // zemin örnek aralığı, duvar sayılan fark, tünel tavanı kalınlığı

function builder() {
  const L = { g: [], plats: [], blocks: [], caves: [], gongs: [], carrots: [], golds: [], foes: [], springs: [], lamps: [], says: [], pits: [], winds: [], ices: [], crystals: [], rides: [], mirrors: [], star: null, boards: null, boss: null, start: 120 };
  let y = 0; const later = [], X = () => L.g.length * S, n = dx => Math.round(dx / S);
  const b = {
    /* zemin */
    flat(dx) { for (let i = 0; i < n(dx); i++) L.g.push(y); return b; },
    hill(dx, dy) { const y0 = y, m = n(dx); for (let i = 1; i <= m; i++) L.g.push(y0 + dy * (1 - Math.cos(Math.PI * i / m)) / 2); y = y0 + dy; return b; },
    kick(dx, dy) { const y0 = y, m = n(dx); for (let i = 1; i <= m; i++) L.g.push(y0 + dy * (i / m) ** 2); y = y0 + dy; return b; },
    step(dy) { y += dy; return b; },
    pit(dx) { L.pits.push({ x1: X(), x2: X() + n(dx) * S, y }); for (let i = 0; i < n(dx); i++) L.g.push(NaN); return b; },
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
    gate(off) { return b.block(off, 34, 0, 1500, 'kapi'); },   // uçarak da üstünden geçilmez
    foe(off, kind = 'domates', r = 90) { later.push([L.foes, X() + off, 0, { kind, r }]); return b; },
    spring(off) { later.push([L.springs, X() + off, 0]); return b; },
    lamp(off, h) { L.lamps.push({ x: X() + off, y: y - h }); return b; },
    say(id, off = 0) { L.says.push({ x: X() + off, id }); return b; },
    boards(off) { L.boards = { x: X() + off, hp: 3, y }; return b; },
    boss(off, w, kind = 'turp') { L.boss = { a: X(), b: X() + w, x: X() + off, y, kind }; return b; },
    /* bölüm 3 ve sonrası */
    swing(off, w, h, R, T = 3.4) { b.plat(off, w, h, 'sal', 2); const q = L.plats[L.plats.length - 1]; q.mv = { x: q.x1, y: q.y, R, T }; return b; },   // ipe asılı, sallanır
    wind(off, w, h0, h1) { L.winds.push({ x1: X() + off, x2: X() + off + w, y1: y - h1, y2: y - h0 }); return b; },
    updraft(h) { return b.wind(90, 225, -20, h + 110).col(Math.floor(h / 90), 210, 130, 90).flat(304).step(-h); },          // rüzgârla çıkılan uçurum
    ice(off, w) { L.ices.push([X() + off, X() + off + w]); return b; },
    crystal(off, h = 46) { L.crystals.push({ x: X() + off, y: y - h }); return b; },
    kgate(off) { b.gate(off); L.blocks[L.blocks.length - 1].kr = true; return b; },
    lily(k, w = 116, gap = 92) { for (let i = 0; i < k; i++) b.plat(gap + i * (w + gap), w, 4, 'yaprak', 2); return b.pit(gap + k * (w + gap)); },
    jelly(k, w = 132, gap = 120) { for (let i = 0; i < k; i++) b.plat(gap + i * (w + gap), w, 4, 'jole').col(1, gap + i * (w + gap) + w / 2, 130); return b.pit(gap + k * (w + gap)); },
    ramp(gold) { b.hill(640, 230).row(6, -520).flat(80).kick(240, -130).arc(6, 20, 350, 100); if (gold) b.gold(200, 230, 1); return b.step(120); },
    gongs(k = 'dal') { return b.say('gong', 40).plat(80, 150, 125, k, 2).plat(270, 120, 235, 'kuru').plat(440, 170, 330, k, 2).gong(560, 385).gate(740).flat(960); },
    secret() { return b.say('catlak', 120).flat(240).plat(110, 66, -112, 'dal').row(4, 230).block(430, 56, -230, -TH, 'tas').row(4, 520).gold(620, -140).tunnel(720, 230, [[0, 176, 'catlak'], [176, 720, 'sert']], 1).flat(260); },
    /* bölüm 11 ve sonrası */
    ride(w) {                                               // Gaga'nın sırtında geçilen uçurum: bulutlar sırayla altta ve üstte, havuçlar boş tarafta
      const r = { x1: X(), x2: X() + n(w) * S, y, clouds: [] }; L.rides.push(r);
      for (let x = 640, i = 0; x < w - 380; x += 430, i++) { const lo = i % 2; r.clouds.push({ x: r.x1 + x, y: y - (lo ? 100 : 290), r: 44 }); for (let k = -1; k < 2; k++) L.carrots.push({ x: r.x1 + x + k * 52, y: y - (lo ? 290 : 110), arc: 1 }); }
      for (let i = 0; i < n(w); i++) L.g.push(NaN); return b;
    },
    aynalar(xs, ok, door, hs = []) {                        // çiçekli aynaya vurunca kapı açılır, öbürleri başa gönderir
      b.gate(door); const d = L.blocks[L.blocks.length - 1]; d.ay = true;
      xs.forEach((x, i) => L.mirrors.push({ x: X() + x, y: y - (hs[i] || 0), ok: i === ok, x0: X() + xs[0] - 170, d })); return b;
    },
    star(off) { L.star = { x: X() + off, y: y - 62 }; return b; },
    abla(off) { L.abla = { x: X() + off, y }; return b; },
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
/* ---------- Hikâye: Ay Feneri'nin Işığı ---------- */
function level3() {                    // Fener Kasabası: çatılar, sallanan fenerler
  return builder()
    .say('kasaba', 60).flat(560).row(5, 0).flat(260)
    .foe(120).foe(620, 'biber').foe(980).plat(80, 380, 120, 'cati', 5).plat(560, 420, 170, 'cati', 5).plat(300, 170, 290, 'bulut', 3).flat(1140)
    .say('salla', -200).swing(150, 130, 20, 150).arc(5, 20, 380, 110).pit(424).flat(420)
    .say('kestane', -220).foe(40, 'kestane').foe(300, 'kestane', 60).row(3, 420).flat(560)
    .ramp(1).flat(520).foe(-120, 'biber').foe(120, 'lahana', 60).flat(360)
    // çatı yolu yukarıda, sokak aşağıda; fenerlerden sallanarak altına
    .spring(60).plat(170, 360, 230, 'cati', 5).swing(620, 120, 280, 130).plat(850, 360, 330, 'cati', 5).swing(1290, 120, 390, 120).gold(1500, 520).plat(1440, 150, 420, 'bulut', 2).foe(420).foe(760, 'kestane').foe(1160, 'biber').row(4, 900).flat(1640)
    .arc(4, -30, 200, 80).pit(152).flat(380).foe(20, 'patlican').flat(280)
    .gongs()
    .swing(130, 130, 10, 120).pit(400).flat(240).swing(140, 130, 20, 140, 3).arc(5, 20, 400, 100).pit(440).flat(420)
    .secret()
    .hill(420, -150).row(4, -260).foe(100, 'kestane', 50).flat(280).hill(420, 150).flat(200)
    .tower(260, 470).plat(490, 200, 440, 'bulut', 4).plat(740, 150, 300, 'bulut', 3).foe(700, 'lahana', 60).foe(1000).flat(1160)
    .arc(6, 20, 380, 110).pit(400).flat(420).ramp().flat(560).foe(-60, 'biber').row(5, 40).flat(520)
    .say('yildiz', -120).star(120).flat(480)
    .done({ no: 3, name: 'Fener Kasabası', theme: 'kasaba', belt: 3, skills: true });
}
function level4() {                    // Nilüfer Gölü: batan yapraklar, kurbağalar
  return builder()
    .say('gol', 60).flat(520).row(4, 0).foe(140).flat(400)
    .say('yaprak', -200).lily(2).flat(380).foe(0, 'patlican').flat(260)
    .spring(100).plat(210, 200, 230, 'dal', 4).plat(470, 160, 340, 'dal', 3).move(700, 130, 400, 90, 0, 4).gold(960, 560).plat(900, 160, 470, 'dal', 2).foe(420).foe(800, 'kestane').foe(1000, 'biber').flat(1180)
    .lily(3).flat(300).foe(-40, 'biber').flat(280)
    .hill(400, -120).row(4, 20).foe(140, 'lahana', 60).flat(320).hill(400, 120).flat(180)
    .move(140, 140, 20, 60, 0, 3.6).plat(420, 116, 4, 'yaprak', 2).pit(640).flat(360)
    .ramp(1).flat(480).foe(-80, 'kestane').flat(260)
    // iskele yolu: üstte tahtalar, altta tünel
    .plat(240, 200, 130, 'dal', 3).plat(520, 200, 240, 'dal', 4).plat(800, 130, 240, 'kuru', 2).plat(1000, 200, 150, 'dal', 3).foe(700, 'biber').row(5, 260).foe(440).spring(1050).tunnel(1120, 216, [[168, 952, 'sert']]).flat(340)
    .lily(2, 116, 100).flat(260).lily(2, 104, 110).flat(320).foe(-60, 'patlican').flat(300)
    .gongs()
    .say('fener', -80).lamp(150, 110).lamp(390, 190).arc(4, 190, 170, 170).plat(240, 150, 30, 'dal').pit(620).flat(400)
    .spring(140).plat(240, 180, 250, 'dal', 3).plat(480, 160, 370, 'kuru', 2).plat(700, 200, 470, 'dal', 4).gold(800, 580).foe(380, 'lahana', 60).foe(760, 'kestane').flat(1080)
    .lily(4, 124, 84).flat(420).hill(360, -110).foe(80).flat(200).hill(360, 110).row(5, -300).flat(300)
    .ramp().flat(520).foe(-40, 'biber').flat(400)
    .say('yildiz', -120).star(140).flat(500)
    .done({ no: 4, name: 'Nilüfer Gölü', theme: 'gol', belt: 3, skills: true, liquid: 'su' });
}
function level5() {                    // Rüzgâr Tepesi: kulakla süzülünce rüzgâr yükseltir
  return builder()
    .say('tepe', 60).flat(560).row(5, 0).foe(120).flat(420)
    .say('ruzgar', -140).updraft(230).flat(360).foe(0, 'biber').flat(320)
    .wind(190, 180, -80, 260).col(3, 280, 100, 70).pit(560).flat(360)
    .ramp(1).flat(480).foe(-60, 'kestane').foe(160).flat(400)
    .updraft(330).flat(260).row(4, -80).foe(80, 'lahana', 60).flat(360)
    // bulutların üstünde uzun süzülüş
    .wind(100, 170, -20, 470).plat(320, 160, 330, 'bulut', 3).move(620, 130, 370, 90, 0, 4).plat(860, 160, 430, 'bulut', 3).wind(1060, 150, 0, 560).plat(1240, 170, 540, 'bulut', 3).gold(1325, 640).foe(520).foe(900, 'biber').foe(1180, 'kestane').flat(1480)
    .hill(480, 200).row(5, -400).flat(240).wind(160, 160, -80, 240).wind(480, 160, -80, 300).col(3, 560, 100, 70).pit(800).flat(380)
    .gongs('bulut')
    .tower(260, 470).plat(490, 200, 440, 'bulut', 4).plat(740, 150, 300, 'bulut', 3).foe(700, 'biber').foe(960, 'lahana', 60).flat(1160)
    .hill(400, 160).flat(200).foe(60, 'patlican').flat(260)
    .plat(60, 130, 30, 'kuru').plat(260, 130, 50, 'kuru').arc(6, 20, 400, 90).pit(440).flat(360)
    .secret()
    .updraft(280).flat(240).updraft(280).row(4, 40).flat(420).foe(-40, 'biber').flat(300)
    .ramp().flat(480).ramp().flat(520).foe(-80, 'kestane').flat(340)
    .say('yildiz', -120).star(140).flat(500)
    .done({ no: 5, name: 'Rüzgâr Tepesi', theme: 'ruzgar', belt: 4, skills: true });
}
function level6() {                    // Kristal Mağara: karanlık, vurunca yanan kristaller, Uykucu Köstebek
  return builder()
    .say('magara', 60).crystal(420).say('kristal', 260).flat(560).row(4, 0).foe(200).flat(420)
    .say('kkapi', -60).crystal(140).plat(300, 180, 130, 'dal', 3).crystal(390, 190).foe(520, 'biber').kgate(760).flat(960)
    .crystal(-40).arc(4, -30, 200, 80).pit(152).flat(360).foe(40, 'patlican').crystal(200).flat(320)
    .hill(420, 160).crystal(60).foe(200, 'kestane').flat(420).step(-56).row(3, 40).flat(240).step(-56).crystal(80).flat(300)
    .plat(80, 130, 40, 'kuru').plat(290, 130, 40, 'dal', 2).crystal(355, 110).plat(500, 120, 40, 'kuru').pit(680).crystal(60).flat(420)
    // üç kristalli kapı, biri kulede
    .crystal(120).tower(320, 440).crystal(431, 330).plat(560, 200, 400, 'dal', 4).gold(660, 480).plat(820, 160, 280, 'dal', 3).crystal(900, 340).foe(760).foe(980, 'lahana', 60).kgate(1240).flat(1440)
    .ramp(1).crystal(80).flat(480).foe(-60, 'biber').flat(300)
    .lamp(160, 110).lamp(400, 190).arc(4, 200, 170, 170).plat(250, 150, 30, 'dal').pit(620).crystal(80).flat(420)
    .plat(120, 160, 130, 'dal', 2).plat(340, 150, 250, 'dal', 2).crystal(415, 310).plat(560, 160, 370, 'dal', 2).gold(640, 460).crystal(700).foe(520, 'kestane').foe(860, 'biber').kgate(1060).flat(1280)
    .foe(100, 'patlican').hill(420, -140).crystal(60).flat(240).hill(420, 140).crystal(120).flat(360).row(5, -260)
    .crystal(300).flat(420)
    .crystal(120, 120).crystal(840, 120).boss(560, 960, 'kostebek').flat(960).flat(200)
    .done({ no: 6, name: 'Kristal Mağara', theme: 'magara', belt: 4, skills: true, dark: true });
}
function level7() {                    // Karlı Dağ: kaygan buz, uzun kayışlar
  return builder()
    .say('dag', 60).flat(560).row(4, 0).foe(140).flat(420)
    .say('buz', -160).ice(0, 700).foe(420, 'biber').flat(700).flat(200)
    .say('kay', -40).ice(0, 1500).hill(1300, 420).row(12, -1200).flat(200).kick(240, -130).arc(6, 20, 380, 100).gold(200, 235, 1).step(120).flat(520)
    .foe(-60, 'lahana', 60).flat(260)
    .plat(120, 140, 20, 'buz', 2).plat(360, 140, 40, 'buz', 2).pit(600).flat(380)
    .spring(60).plat(170, 190, 230, 'dal', 3).plat(440, 160, 330, 'buz', 3).plat(700, 160, 430, 'buz', 3).plat(940, 130, 330, 'kuru', 2).gold(780, 530).foe(420).foe(760, 'kestane').foe(1040, 'biber').flat(1220)
    .arc(4, -30, 200, 80).pit(152).ice(0, 500).flat(500).foe(40, 'patlican').flat(200)
    .tower(260, 470).plat(490, 200, 440, 'dal', 4).plat(740, 150, 300, 'buz', 3).foe(700, 'biber').foe(980, 'lahana', 60).flat(1160)
    .gongs()
    .ice(0, 1240).hill(500, 180).hill(240, -60).hill(500, 200).row(8, -900).flat(240)
    .plat(60, 130, 30, 'kuru').plat(260, 130, 50, 'buz').arc(6, 20, 400, 90).pit(440).flat(400)
    .updraft(260).ice(100, 420).flat(620).foe(-60, 'kestane').flat(240)
    .move(150, 140, 20, 80, 0, 3.6).plat(470, 140, 30, 'buz', 2).pit(720).flat(360)
    .hill(360, -120).foe(100, 'biber').flat(300).hill(360, 120).spring(100).plat(200, 170, 250, 'dal', 3).plat(440, 160, 370, 'buz', 2).gold(520, 470).foe(560, 'kestane').flat(900)
    .ice(0, 2100).hill(1900, 620).row(14, -1700).flat(200).kick(240, -130).arc(7, 20, 420, 110).step(120).flat(700).row(4, -300).flat(240)
    .say('yildiz', -120).star(140).flat(500)
    .done({ no: 7, name: 'Karlı Dağ', theme: 'kar', belt: 5, skills: true });
}
function level8() {                    // Tatlı Diyarı: jöleler, eriyen çikolata
  return builder()
    .say('tatli', 60).flat(560).row(5, 0).foe(140).flat(420)
    .say('jole', -160).plat(80, 140, 44, 'jole').col(2, 150, 160, 70).plat(320, 180, 230, 'dal', 3).foe(500, 'biber').flat(720)
    .jelly(2).flat(380).foe(20, 'patlican').flat(260)
    .say('cikolata', -120).plat(70, 120, 20, 'kuru', 1).plat(240, 120, 40, 'kuru', 1).plat(410, 120, 20, 'kuru', 1).pit(600).flat(360)
    // jöle merdiveni
    .plat(60, 130, 44, 'jole').plat(280, 130, 190, 'jole').plat(500, 130, 330, 'jole').plat(720, 180, 470, 'dal', 4).gold(810, 580).plat(960, 160, 330, 'dal', 3).foe(480).foe(860, 'kestane').foe(1060, 'lahana', 60).flat(1220)
    .ramp(1).flat(460).foe(-60, 'biber').flat(300)
    .jelly(3).flat(340).foe(-20).flat(240)
    .gongs()
    .hill(400, -140).foe(100, 'kestane', 50).row(4, 20).flat(300).hill(400, 140).flat(180)
    .plat(80, 120, 20, 'kuru', 1).plat(260, 130, 10, 'jole').plat(480, 120, 60, 'kuru', 1).pit(680).flat(360)
    .secret()
    .tower(260, 520).plat(490, 200, 500, 'dal', 4).plat(760, 130, 330, 'jole').foe(660, 'lahana', 60).foe(960, 'biber').flat(1160)
    .lamp(150, 110).lamp(400, 190).arc(4, 190, 170, 170).plat(240, 150, 30, 'jole').pit(640).flat(400)
    .updraft(280).flat(320).foe(-20, 'patlican').row(4, 0).flat(260)
    .jelly(2, 120, 130).flat(260).jelly(2, 120, 130).flat(400)
    .ramp().flat(520).foe(-60, 'kestane').row(6, 40).flat(440)
    .say('yildiz', -120).star(140).flat(500)
    .done({ no: 8, name: 'Tatlı Diyarı', theme: 'tatli', belt: 5, skills: true, liquid: 'cikolata' });
}
function level9() {                    // Bulut Sarayı: öğrenilen her şey bir arada
  return builder()
    .say('saray', 60).flat(520).row(4, 0).foe(140, 'kestane').flat(420)
    .updraft(280).flat(300).swing(150, 130, 20, 150).arc(5, 20, 420, 110).pit(464).flat(360)
    .foe(-40, 'lahana', 60).flat(260).jelly(2).flat(360)
    .ice(0, 1100).hill(900, 300).row(8, -760).flat(200).kick(240, -130).arc(6, 20, 360, 100).gold(200, 235, 1).step(120).flat(480).foe(-40, 'biber').flat(240)
    .wind(100, 170, -20, 420).plat(320, 160, 300, 'bulut', 3).swing(620, 120, 330, 120).plat(860, 150, 380, 'kuru', 2).plat(1060, 170, 470, 'bulut', 3).gold(1145, 570).foe(480).foe(820, 'kestane').foe(1120, 'biber').flat(1340)
    .lily(3).flat(320).foe(-20, 'patlican').flat(260)
    .crystal(140).plat(300, 180, 130, 'bulut', 3).crystal(390, 190).plat(540, 160, 250, 'bulut', 3).crystal(620, 310).foe(560, 'lahana', 60).kgate(840).flat(1040)
    .plat(70, 120, 20, 'kuru', 1).wind(260, 170, -80, 300).plat(520, 130, 60, 'buz', 2).pit(760).flat(380)
    .tower(260, 560).lamp(371, 620).plat(490, 200, 560, 'bulut', 5).plat(760, 160, 420, 'bulut', 3).plat(960, 160, 270, 'bulut', 3).gold(840, 540).foe(640, 'biber').foe(980, 'kestane').flat(1200)
    .lamp(150, 110).lamp(390, 190).arc(4, 190, 170, 170).plat(240, 150, 30, 'bulut').pit(620).flat(380)
    .gongs('bulut')
    .updraft(300).flat(240).updraft(300).flat(360).foe(-40, 'kestane').flat(260)
    .jelly(1).flat(240).swing(140, 130, 20, 140, 3).pit(440).flat(240).lily(2).flat(420)
    .ramp().flat(520).foe(-60, 'lahana', 60).foe(140, 'biber').row(5, 40).flat(460)
    .say('yildiz', -120).star(140).flat(500)
    .done({ no: 9, name: 'Bulut Sarayı', theme: 'gok', belt: 6, skills: true });
}
function level10() {                   // Gaga'nın Kulesi: hep yukarı, en tepede Karga Gaga
  return builder()
    .say('kule', 60).flat(560).row(4, 0).foe(140, 'biber').flat(420)
    .updraft(300).flat(260).foe(-20, 'kestane').flat(300)
    .swing(150, 130, 20, 150).pit(440).flat(260).step(-56).flat(240).step(-56).row(3, 40).flat(300)
    .spring(100).plat(200, 180, 240, 'dal', 3).swing(500, 120, 330, 120).plat(720, 180, 420, 'dal', 4).gold(810, 530).foe(420, 'lahana', 60).foe(800, 'biber').flat(1060)
    .updraft(360).crystal(200).plat(320, 180, 130, 'dal', 3).crystal(410, 190).foe(560, 'kestane').kgate(760).flat(960)
    .plat(70, 120, 20, 'kuru', 1).plat(270, 120, 60, 'kuru', 1).plat(470, 130, 30, 'jole').pit(720).flat(340)
    .tower(260, 560).plat(490, 200, 520, 'dal', 4).plat(740, 160, 640, 'dal', 3).wind(600, 130, 500, 760).gold(820, 750).foe(640).foe(940, 'lahana', 60).flat(1160)
    .updraft(300).flat(300).foe(-20, 'patlican').flat(240)
    .lamp(150, 110).lamp(390, 190).arc(4, 190, 170, 170).plat(240, 150, 30, 'dal').pit(620).flat(360)
    .gongs()
    .hill(400, -160).row(4, 20).foe(140, 'kestane', 50).flat(320).hill(500, -200).flat(260)
    .swing(140, 130, 10, 130).wind(480, 160, -80, 280).pit(760).flat(380)
    .updraft(340).flat(260).updraft(300).flat(200).ramp(1).flat(420).foe(-60, 'biber').flat(300)
    .updraft(320).row(6, 40).flat(520)
    .boss(620, 1000, 'karga').flat(1000).flat(260)
    .done({ no: 10, name: "Gaga'nın Kulesi", theme: 'kule', belt: 7, skills: true });
}
/* ---------- Devam hikâyesi: Şahsenem'i Kurtar ---------- */
function level11() {                   // Gece Pazarı: tezgâhlar, sallanan fenerler
  return builder()
    .say('pazar', 60).flat(560).row(5, 0).foe(120).flat(420)
    .plat(80, 260, 120, 'tezgah', 4).plat(460, 260, 150, 'tezgah', 4).plat(840, 260, 120, 'tezgah', 4).plat(640, 150, 290, 'bulut', 3).foe(300).foe(700, 'biber').foe(1100, 'kestane').flat(1260)
    .swing(150, 130, 20, 150).arc(5, 20, 380, 110).pit(424).flat(420)
    .ramp(1).flat(520).foe(-120, 'biber').foe(120, 'lahana', 60).flat(360)
    .spring(60).plat(170, 300, 230, 'tezgah', 4).swing(560, 120, 280, 130).plat(800, 300, 330, 'tezgah', 4).move(1180, 130, 420, 70, 0, 4).plat(1370, 160, 500, 'bulut', 2).gold(1450, 600).foe(420).foe(760, 'kestane').foe(1120, 'biber').row(4, 900).flat(1600)
    .arc(4, -30, 200, 80).pit(152).flat(380).foe(20, 'patlican').flat(280)
    .gongs()
    .swing(140, 130, 20, 140, 3).pit(440).flat(300)
    .tower(260, 470).plat(490, 200, 440, 'bulut', 4).plat(740, 200, 300, 'tezgah', 3).foe(700, 'lahana', 60).foe(1000).flat(1160)
    .secret()
    .plat(60, 130, 30, 'kuru').plat(260, 130, 50, 'kuru').arc(6, 20, 400, 90).pit(440).flat(360)
    .ramp().flat(560).foe(-60, 'biber').row(5, 40).flat(520)
    .say('cicek', -120).star(140).flat(500)
    .done({ no: 11, name: 'Gece Pazarı', theme: 'pazar', belt: 7, skills: true });
}
function level12() {                   // Fısıltı Ormanı: karanlık, kristaller
  return builder()
    .say('orman', 60).crystal(420).flat(560).row(4, 0).foe(200).flat(420)
    .crystal(140).plat(300, 180, 130, 'dal', 3).crystal(390, 190).foe(520, 'biber').kgate(760).flat(960)
    .lamp(160, 110).lamp(400, 190).arc(4, 200, 170, 170).plat(250, 150, 30, 'dal').pit(620).crystal(80).flat(420)
    .hill(420, -150).foe(100, 'kestane', 50).crystal(60).flat(280).hill(420, 150).flat(200)
    .spring(100).plat(200, 200, 230, 'dal', 4).plat(470, 160, 340, 'dal', 3).plat(720, 170, 470, 'dal', 3).gold(805, 580).foe(560, 'lahana', 60).foe(900, 'biber').crystal(1000).flat(1160)
    .swing(150, 130, 20, 150).pit(424).crystal(80).flat(400)
    .ramp(1).crystal(80).flat(480).foe(-60, 'biber').flat(300)
    .crystal(120).tower(320, 440).crystal(431, 330).plat(560, 200, 400, 'dal', 4).plat(820, 160, 280, 'dal', 3).crystal(900, 340).foe(760).foe(980, 'lahana', 60).kgate(1240).flat(1440)
    .plat(70, 130, 30, 'kuru').plat(270, 130, 50, 'dal').pit(470).crystal(60).flat(400)
    .secret()
    .updraft(280).crystal(100).flat(420).foe(-40, 'kestane').flat(300)
    .say('cicek', -120).crystal(60).star(180).flat(520)
    .done({ no: 12, name: 'Fısıltı Ormanı', theme: 'orman', belt: 7, skills: true, dark: true });
}
function level13() {                   // Fırtına Geçidi: Gaga'nın sırtında uçuş
  return builder()
    .say('firtina', 60).flat(560).row(4, 0).foe(140, 'biber').flat(420)
    .updraft(260).flat(360).foe(0, 'kestane').flat(320)
    .say('ucus', -300).ride(3600).flat(560)
    .ramp(1).flat(480).foe(-60, 'kestane').foe(160).flat(400)
    .wind(100, 170, -20, 470).plat(320, 160, 330, 'bulut', 3).move(620, 130, 370, 90, 0, 4).plat(860, 160, 430, 'bulut', 3).plat(1090, 170, 540, 'bulut', 3).gold(1175, 640).foe(520).foe(900, 'biber').flat(1300)
    .gongs('bulut')
    .wind(190, 180, -80, 260).col(3, 280, 100, 70).pit(560).flat(360)
    .secret()
    .foe(-40, 'lahana', 60).flat(300).ride(4300).flat(520)
    .updraft(300).flat(260).row(4, -60).foe(80, 'biber').flat(400)
    .ramp().flat(520).foe(-60, 'kestane').row(5, 40).flat(460)
    .say('cicek', -120).star(140).flat(500)
    .done({ no: 13, name: 'Fırtına Geçidi', theme: 'firtina', belt: 7, skills: true });
}
function level14() {                   // Aynalı Şato: cilalı zemin, avizeler, minderler, şakacı aynalar
  return builder()
    .say('sato', 60).flat(560).row(4, 0).foe(140).flat(420)
    .say('ayna', 0).aynalar([240, 400, 560], 1, 800).flat(1000)
    .ice(0, 760).foe(420, 'biber').flat(760).flat(200)
    .swing(150, 130, 20, 150).arc(5, 20, 380, 110).pit(424).flat(380)
    .plat(60, 130, 44, 'jole').plat(280, 130, 190, 'jole').plat(500, 130, 330, 'jole').plat(720, 180, 470, 'dal', 4).gold(810, 580).plat(960, 160, 330, 'dal', 3).foe(480).foe(860, 'kestane').foe(1060, 'lahana', 60).flat(1220)
    .plat(380, 170, 130, 'dal').aynalar([240, 465, 690], 1, 960, [0, 130, 0]).flat(1160)
    .ramp(1).flat(480).foe(-60, 'biber').flat(300)
    .plat(80, 120, 20, 'kuru', 1).plat(260, 130, 10, 'jole').plat(480, 120, 60, 'kuru', 1).pit(680).flat(360)
    .gongs()
    .secret()
    .aynalar([220, 370, 520, 670], 3, 920).flat(1120)
    .updraft(300).ice(60, 420).flat(560).foe(-60, 'kestane').row(5, 40).flat(460)
    .say('cicek', -120).star(140).flat(500)
    .done({ no: 14, name: 'Aynalı Şato', theme: 'sato', belt: 7, skills: true });
}
function level15() {                   // Şatonun Tepesi: yukarı tırmanış, Kont Karakanat, Şahsenem
  return builder()
    .say('zirve', 60).flat(560).row(4, 0).foe(140, 'biber').flat(420)
    .updraft(320).flat(280).foe(-20, 'kestane').flat(280)
    .swing(150, 130, 20, 150).pit(440).flat(320)
    .aynalar([220, 380, 540], 2, 780).flat(960)
    .spring(100).plat(200, 180, 240, 'dal', 3).swing(500, 120, 330, 120).plat(720, 180, 420, 'dal', 4).gold(810, 530).foe(420, 'lahana', 60).foe(800, 'biber').flat(1060)
    .flat(200).ride(3000).flat(520)
    .tower(260, 560).plat(490, 200, 520, 'dal', 4).plat(740, 160, 640, 'dal', 3).wind(600, 130, 500, 760).gold(820, 750).foe(640).foe(940, 'lahana', 60).flat(1160)
    .updraft(340).flat(260).ramp(1).flat(420).foe(-60, 'biber').flat(300)
    .gongs()
    .updraft(320).row(6, 40).flat(520)
    .boss(620, 1000, 'kont').flat(1000).abla(200).flat(460)
    .done({ no: 15, name: "Şatonun Tepesi", theme: 'tepe', belt: 7, skills: true });
}
const api = { S, STEP, TH, ground, platY, levels: [level1, level2, level3, level4, level5, level6, level7, level8, level9, level10, level11, level12, level13, level14, level15] };
if (typeof module !== 'undefined') module.exports = api; else root.Levels = api;
})(typeof window !== 'undefined' ? window : globalThis);
