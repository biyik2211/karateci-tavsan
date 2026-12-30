// Sesler: Hoca'nın mp3 replikleri, kodla üretilen efektler ve müzik. İlk dokunuştan sonra açılır (telefon kuralı).
(function () {
'use strict';
let ac, master, music, sfx, voiceG, muted = false, cur = null, queue = [], lastPraise = -99, theme = null, next = 0, beat = 0;
const raw = {}, buf = {}, LINES = {}, VER = '?v=' + SURUM;
const ready = fetch('lines.json' + VER).then(r => r.json()).then(l => { Object.assign(LINES, l); for (const k in l) raw[k] = fetch(`audio/${k}.mp3${VER}`).then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).catch(() => null); }).catch(() => {});
async function load(k) { await ready; if (buf[k] || !raw[k]) return buf[k]; const a = await raw[k]; if (!a) return; try { buf[k] = await ac.decodeAudioData(a.slice(0)); } catch (e) {} return buf[k]; }
function unlock() {
  if (!ac) {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    ac = new C(); master = ac.createGain(); master.gain.value = muted ? 0 : 1; master.connect(ac.destination);
    const g = v => { const q = ac.createGain(); q.gain.value = v; q.connect(master); return q; };
    music = g(0.5); sfx = g(0.55); voiceG = g(1.0);
    ready.then(() => { for (const k in raw) load(k); });
  }
  if (ac.state !== 'running') ac.resume().catch(() => {});
}
function tone(f, d, o = {}) {
  if (!ac) return; const t = (o.at || ac.currentTime) + (o.wait || 0), q = ac.createOscillator(), g = ac.createGain(), v = o.v || 0.3;
  q.type = o.type || 'triangle'; q.frequency.setValueAtTime(f, t); if (o.to) q.frequency.exponentialRampToValueAtTime(o.to, t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  q.connect(g); g.connect(o.out || sfx); q.start(t); q.stop(t + d + 0.03);
}
let nb; function noise(d, f, v = 0.3, to) {
  if (!ac) return; if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const a = nb.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; }
  const t = ac.currentTime, s = ac.createBufferSource(), l = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nb; l.type = 'bandpass'; l.Q.value = 0.8; l.frequency.setValueAtTime(f, t); if (to) l.frequency.exponentialRampToValueAtTime(to, t + d);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(l); l.connect(g); g.connect(sfx); s.start(t); s.stop(t + d);
}
let cn = 0, ct = 0;
const FX = {
  jump: () => tone(330, 0.16, { to: 720, v: 0.22 }), djump: () => { tone(520, 0.16, { to: 1040, v: 0.2 }); noise(0.2, 900, 0.12, 2400); },
  atk: () => noise(0.16, 700, 0.4, 2600), launch: () => noise(0.4, 500, 0.2, 1800), land: () => tone(140, 0.08, { to: 70, v: 0.18, type: 'sine' }),
  carrot: () => { const n = performance.now(); cn = n - ct < 900 ? Math.min(cn + 1, 9) : 0; ct = n; tone([659, 740, 880, 988, 1109, 1319, 1480, 1760, 1976, 2217][cn], 0.17, { v: 0.2 }); },
  gold: () => [784, 988, 1175, 1568, 1976].forEach((f, i) => tone(f, 0.35, { wait: i * 0.07, v: 0.25 })),
  foe: () => { noise(0.18, 1200, 0.4, 300); tone(260, 0.3, { to: 780, v: 0.2, wait: 0.04 }); }, hurt: () => tone(420, 0.3, { to: 170, v: 0.25, type: 'square' }),
  spring: () => { tone(170, 0.45, { to: 900, v: 0.35, type: 'sine' }); tone(340, 0.4, { to: 1400, v: 0.12 }); }, lamp: () => { [880, 1320, 1760].forEach((f, i) => tone(f, 0.5, { wait: i * 0.05, v: 0.2, type: 'sine' })); noise(0.3, 600, 0.25, 3000); },
  board: () => { noise(0.13, 1500, 0.7, 350); tone(190, 0.12, { to: 80, v: 0.5, type: 'square' }); }, tink: () => tone(1500, 0.1, { v: 0.2, type: 'square' }),
  boom: () => { tone(110, 0.35, { to: 38, v: 0.7, type: 'sine' }); noise(0.25, 200, 0.5, 90); }, bosshit: () => { FX.foe(); FX.boom(); }, fall: () => tone(700, 0.5, { to: 160, v: 0.2, type: 'sine' }),
  win: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => { tone(f, 0.4, { wait: i * 0.13, v: 0.3 }); tone(f / 2, 0.4, { wait: i * 0.13, v: 0.15, type: 'sine' }); }), tap: () => tone(700, 0.08, { to: 1000, v: 0.2 }),
  wjump: () => { tone(300, 0.14, { to: 800, v: 0.22 }); noise(0.08, 500, 0.3); }, dolu: () => [660, 990].forEach((f, i) => tone(f, 0.18, { wait: i * 0.06, v: 0.2 })),
  slam: () => { FX.boom(); noise(0.2, 900, 0.4, 200); }, break: () => { FX.board(); FX.boom(); noise(0.5, 700, 0.6, 120); }, crumble: () => noise(0.35, 900, 0.4, 200),
  gong: () => [196, 293, 392, 523, 587].forEach((f, i) => tone(f, 2.2, { v: 0.32 / (i + 1), type: 'sine' })), buy: () => { FX.gold(); FX.win(); }, no: () => tone(240, 0.18, { to: 180, v: 0.25, type: 'square' }),
};
Object.assign(FX, {
  dash: () => noise(0.24, 500, 0.5, 3600), heli: () => { for (let i = 0; i < 9; i++) tone(300 + i * 34, 0.07, { wait: i * 0.075, v: 0.14 }); noise(0.7, 500, 0.16, 1600); },
  drop: () => { for (let i = 0; i < 7; i++) tone(1500 - i * 130, 0.1, { wait: i * 0.045, v: 0.15 }); },
  tada: () => { [784, 988, 1175, 1568].forEach((f, i) => tone(f, i === 3 ? 0.5 : 0.14, { wait: i * 0.075, v: 0.17 })); },   // övgüye eşlik eder
  splash: () => { noise(0.4, 1400, 0.5, 300); tone(300, 0.25, { to: 90, v: 0.25, type: 'sine' }); }, jole: () => { tone(200, 0.3, { to: 640, v: 0.35, type: 'sine' }); tone(420, 0.22, { to: 900, v: 0.12, wait: 0.05 }); },
  crystal: () => [1047, 1319, 1568, 2093].forEach((f, i) => tone(f, 0.7, { wait: i * 0.06, v: 0.18, type: 'sine' })), star: () => [784, 1047, 1319, 1568, 2093, 2637].forEach((f, i) => tone(f, 0.6, { wait: i * 0.08, v: 0.22, type: 'sine' })),
});
Object.assign(FX, {
  topvur: () => { noise(0.08, 700, 0.35, 300); tone(260, 0.16, { to: 420, v: 0.25 }); }, oturdu: () => [659, 988].forEach((f, i) => tone(f, 0.2, { wait: i * 0.08, v: 0.24 })), yanlis: () => tone(330, 0.22, { to: 247, v: 0.18, type: 'sine' }), itme: () => noise(0.18, 260, 0.2, 180), cevir: () => { FX.tink(); tone(700, 0.18, { to: 900, v: 0.14 }); }, kulac: () => noise(0.22, 500, 0.22, 1400),
  esya: () => FX.gold(), kilitac: () => { noise(0.3, 300, 0.35, 900); tone(392, 0.3, { to: 784, v: 0.2 }); }, cozuldu: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.28, { wait: i * 0.08, v: 0.22 })),
  vurdu: () => { noise(0.1, 900, 0.4, 300); tone(200, 0.14, { to: 120, v: 0.3, type: 'square' }); }, ates: () => { noise(0.1, 1500, 0.35, 500); tone(420, 0.1, { to: 200, v: 0.2 }); }, seker: () => { FX.tink(); noise(0.14, 700, 0.35, 2800); }, semsiye: () => FX.seker(),
  kalkan: () => { tone(500, 0.3, { to: 1500, v: 0.25, type: 'sine' }); noise(0.2, 2000, 0.2, 5000); }, ninni: () => [659, 587, 494, 587, 659].forEach((f, i) => tone(f, 0.5, { wait: i * 0.18, v: 0.16, type: 'sine' })), kardes: () => { noise(0.4, 500, 0.5, 3000); [523, 784, 1047].forEach((f, i) => tone(f, 0.3, { wait: i * 0.07, v: 0.22 })); }, gaz: () => noise(0.6, 500, 0.2, 250),
  seri: () => [784, 988, 1319].forEach((f, i) => tone(f, 0.16, { wait: i * 0.05, v: 0.16 })),
  opucuk: () => { tone(900, 0.09, { to: 1700, v: 0.3, type: 'sine' }); [1047, 1319, 1568, 2093].forEach((f, i) => tone(f, 0.4, { wait: 0.1 + i * 0.07, v: 0.18, type: 'sine' })); }, firlat: () => noise(0.18, 900, 0.25, 2600), sersemledi: () => [1200, 1000, 1200].forEach((f, i) => tone(f, 0.1, { wait: i * 0.08, v: 0.14 })),
  ride: () => { noise(0.6, 400, 0.4, 2600); [523, 659, 784].forEach((f, i) => tone(f, 0.25, { wait: i * 0.09, v: 0.2 })); }, puf: () => noise(0.25, 1800, 0.3, 400),
  ayna: () => { [988, 1319, 1568].forEach((f, i) => tone(f, 0.5, { wait: i * 0.05, v: 0.16, type: 'sine' })); },
});
// yer: [gece mi, vuruş süresi, perde, ezgi]
const MUS = { pazar: [1, 0.19, 1.26, 1], orman: [1, 0.29, 1.0, 0], firtina: [1, 0.17, 0.94, 1], sato: [1, 0.23, 1.189, 0], tepe: [1, 0.18, 1.06, 1], kiraz: [0, 0.2, 1, 0], bambu: [1, 0.27, 1, 0], kasaba: [1, 0.22, 1.122, 1], gol: [0, 0.24, 0.89, 1], ruzgar: [0, 0.18, 1.122, 1], magara: [1, 0.3, 0.84, 0], kar: [0, 0.22, 1.26, 0], tatli: [0, 0.17, 1.189, 0], gok: [0, 0.23, 1.0, 1], kule: [1, 0.2, 0.89, 1], boss: [1, 0.15, 1, 2] };
/* konuşma: aynı anda tek replik; yeni ipucu bekleyen eski ipucunun yerine geçer */
async function speak(id) {
  const me = cur = { id, t: performance.now(), src: null };
  let b; if (ac) b = await Promise.race([load(id), new Promise(r => setTimeout(r, 1500))]);
  if (cur !== me) return;
  if (['aferin', 'harika', 'super', 'yine', 'gizli', 'kapi'].includes(id)) FX.tada();
  const end = () => { if (cur === me) { cur = null; if (queue.length) speak(queue.shift()); } };
  me.t = performance.now();
  if (!b) { setTimeout(end, 2600); return; }
  const s = ac.createBufferSource(); s.buffer = b; s.connect(voiceG); s.onended = end; s.start(); me.src = s;
}
const V = {
  LINES, FX, unlock, get current() { return cur && cur.id; }, get state() { return ac ? ac.state : 'yok'; }, get loaded() { return Object.keys(buf).length; },
  say(id) { if (!cur) speak(id); else queue = [id]; },
  list(ids) { V.hush(); queue = ids.slice(1); speak(ids[0]); },
  praise(id) { const n = performance.now() / 1000; if (cur || queue.length || n - lastPraise < 7) return; lastPraise = n; speak(id); },
  hush() { queue = []; const c = cur; cur = null; if (c && c.src) try { c.src.stop(); } catch (e) {} },
  nota(n) { tone([523, 659, 784, 988][n % 4], 0.7, { v: 0.34, type: 'triangle' }); tone([523, 659, 784, 988][n % 4] * 2, 0.4, { v: 0.1, type: 'sine' }); },
  mute(m) { muted = m; if (master) master.gain.value = m ? 0 : 1; },
  sleep(on) { if (ac) on ? ac.suspend().catch(() => {}) : ac.resume().catch(() => {}); },
  music(t) { theme = t; beat = 0; next = 0; },
  tick() {                                                  // müzik: beş sesli Japon dizisi, konuşurken kısılır
    if (!ac || ac.state !== 'running' || !theme) return; const t = ac.currentTime;
    music.gain.setTargetAtTime(cur ? 0.16 : 0.5, t, 0.12);
    const [night, st, key, alt] = MUS[theme] || MUS.kiraz; if (next < t) next = t + 0.05;
    const sc = (night ? [220, 247, 262, 330, 349, 440, 494, 523] : [294, 330, 370, 440, 494, 587, 659, 740]).map(f => f * key);
    const mel = alt === 1 ? (night ? [0, , 3, , 5, , 4, 3, 2, , 3, , 1, , , , 0, , 3, , 6, , 5, 4, 3, , 1, , 0, , , ,] : [0, 1, 3, , 5, , 3, , 4, , 3, 1, 0, , , , 3, 4, 5, , 7, , 5, , 6, 5, 3, , 1, , , ,]) : alt === 2 ? [0, 0, , 0, 3, , 2, , 0, 0, , 0, 5, , 4, , 0, 0, , 0, 3, , 2, , 5, 4, 3, 2, 0, , , ,] : night ? [5, , 4, , 3, , 1, , 2, , 3, , 0, , , , 3, , 5, , 7, , 6, , 5, , 3, , 4, , , ,] : [3, , 5, 4, 3, , 1, , 2, , 3, , 5, , , , 6, , 5, 3, 4, , 3, , 2, 1, 0, , 1, , , ,];
    while (next < t + 0.25) {
      const i = beat % 32, n = mel[i], v = Math.floor(beat / 32) % 3 === 2 ? 2 : 1;
      if (n !== undefined) { tone(sc[n] * v, night ? 0.9 : 0.42, { at: next, v: night ? 0.13 : 0.14, out: music }); if (night) tone(sc[n] * v * 2, 1.2, { at: next + st, v: 0.03, type: 'sine', out: music }); }
      if (i % 8 === 0) tone(sc[[0, 3, 2, 0][i / 8]] / 2, night ? 1.6 : 0.5, { at: next, v: 0.17, type: 'sine', out: music }); else if (!night && i % 4 === 0) tone(sc[3] / 2, 0.2, { at: next, v: 0.08, out: music });
      next += st; beat++;
    }
  },
};
window.Sound = V;
})();
