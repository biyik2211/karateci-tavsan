// Hikâye: Ay Feneri'nin Işığı. b3 = bölüm 3'ten önce, s3 = bölüm 3'ten sonra.
// cast: [kim, x, seçenekler]; x sahnenin ortasından uzaklık. Konuşan, repliğin adından bulunur (who).
(function (root) {
'use strict';
const H = ['hoca', -250], A = ['asya', -120], T = ['turp', 170], F = ['kurbaga', 60], K = ['kostebek', 270], G = ['karga', 230];
const scenes = {
  b3: [
    { th: 'kasaba', say: 's3_1', cast: [H, A, T, ['fener', 20, { n: 7 }]] },
    { th: 'kasaba', say: 's3_2', cast: [H, A, ['fener', 20, { n: 7 }], ['karga', 280, { fly: 1 }]] },
    { th: 'kasaba', say: 'g_1', cast: [H, ['asya', -120, { mood: 'ah' }], ['karga', 150, { fly: 1, hold: 7 }]] },
    { th: 'kasaba', say: 's3_3', cast: [H, ['asya', -120, { mood: 'ah' }], ['yildizlar', 100], ['karga', 290, { fly: 1, hold: 0 }]] },
    { th: 'kasaba', say: 's3_4', cast: [['hoca', -40], ['asya', 120, { pose: 'yumruk', face: -1 }], ['turp', 270]] },
  ],
  s3: [{ th: 'kasaba', say: 's3_son', cast: [H, ['asya', -60, { pose: 'sevin' }], ['yildiz', 80, { n: 1 }]] }],
  b4: [{ th: 'gol', say: 's4_1', cast: [H, A] }, { th: 'gol', say: 'f_1', cast: [A, ['kurbaga', 120]] }],
  s4: [{ th: 'gol', say: 'f_2', cast: [['asya', -120, { pose: 'sevin' }], ['yildiz', 0, { n: 2 }], ['kurbaga', 140]] }, { th: 'gol', say: 's4_son', cast: [H, A, ['kurbaga', 140]] }],
  b5: [{ th: 'ruzgar', say: 's5_1', cast: [H, ['asya', -60, { pose: 'suz', up: 60 }]] }, { th: 'ruzgar', say: 't_1', cast: [A, T] }],
  s5: [{ th: 'ruzgar', say: 's5_son', cast: [H, ['asya', -60, { pose: 'sevin' }], ['yildiz', 80, { n: 3 }]] }, { th: 'ruzgar', say: 'g_2', cast: [A, ['karga', 180, { fly: 1, hold: 0 }]] }],
  b6: [{ th: 'magara', say: 's6_1', cast: [H, A, ['kristal', 120]] }, { th: 'magara', say: 's6_2', cast: [H, A, ['kostebek', 180, { sleep: 1 }]] }],
  s6: [{ th: 'magara', say: 'k_2', cast: [A, ['yildiz', 30, { n: 4 }], ['kostebek', 180]] }, { th: 'magara', say: 's6_son', cast: [H, ['asya', -90, { pose: 'sevin' }], ['kostebek', 160]] }],
  b7: [{ th: 'kar', say: 's7_1', cast: [H, A] }, { th: 'kar', say: 't_2', cast: [A, ['turp', 150, { cold: 1 }]] }],
  s7: [{ th: 'kar', say: 's7_son', cast: [H, A, ['yildiz', 0, { n: 5 }], ['karga', 220, { hold: 0, sad: 1 }]] }, { th: 'kar', say: 'g_3', cast: [A, ['karga', 160, { hold: 0, sad: 1 }]] }],
  b8: [{ th: 'tatli', say: 's8_1', cast: [H, A] }, { th: 'tatli', say: 'f_3', cast: [A, ['kurbaga', 120, { hop: 1 }]] }],
  s8: [{ th: 'tatli', say: 's8_son', cast: [H, ['asya', -110, { pose: 'sevin' }], ['yildiz', 0, { n: 6 }], ['kek', 130]] }, { th: 'tatli', say: 'k_3', cast: [A, ['kek', 40], ['kostebek', 190], ['kurbaga', 310]] }],
  b9: [{ th: 'gok', say: 's9_1', cast: [H, A] }, { th: 'gok', say: 'f_4', cast: [A, ['kurbaga', 40], ['turp', 170], ['kostebek', 300]] }],
  s9: [{ th: 'gok', say: 's9_son', cast: [H, ['asya', -60, { pose: 'sevin' }], ['yildiz', 80, { n: 7 }]] }, { th: 'gok', say: 's9_2', cast: [H, A, ['karga', 240, { fly: 1, hold: 0 }]] }],
  b10: [{ th: 'kule', say: 's10_1', cast: [H, A] }, { th: 'kule', say: 'g_4', cast: [A, ['karga', 160, { fly: 1, hold: 0 }]] }],
  s10: [
    { th: 'kule', say: 'g_6', cast: [A, ['karga', 120, { sad: 1 }]] },
    { th: 'kule', say: 's10_2', cast: [H, A, ['karga', 60, { sad: 1 }]] },
    { th: 'kule', say: 'g_7', cast: [H, A, ['karga', 90, { hold: 0 }]] },
    { th: 'kasaba', say: 's10_3', cast: [H, A, ['fener', 20, { n: 7, glow: 1 }], ['karga', 180]] },
    { th: 'kasaba', say: 't_3', party: 1, cast: [['hoca', -310], ['asya', -200, { pose: 'sevin' }], ['kurbaga', -90, { hop: 1 }], ['fener', 20, { n: 7, glow: 1 }], ['karga', 120], ['turp', 230], ['kostebek', 340]] },
    { th: 'kasaba', say: 'siyah', party: 1, cast: [H, ['asya', -40, { pose: 'sevin', belt: 7, s: 2.1 }], ['kusak', 130]] },
    { th: 'kasaba', say: 'son', party: 1, cast: [['hoca', -310], ['asya', -200, { pose: 'sevin', belt: 7 }], ['kurbaga', -90, { hop: 1 }], ['fener', 20, { n: 7, glow: 1 }], ['karga', 120], ['turp', 230], ['kostebek', 340]] },
  ],
  /* devam hikâyesi: Kont Karakanat, Asya'nın ablası Şahsenem'i kaçırır */
  b11: [
    { th: 'pazar', say: 's11_1', cast: [H, A, ['abla', 60, { pose: 'selam', mood: 'gulus' }]] },
    { th: 'pazar', say: 'a_1', cast: [['asya', -90, { pose: 'sevin' }], ['abla', 40, { mood: 'gulus' }], ['kurbaga', 250]] },
    { th: 'pazar', say: 'n_1', cast: [['asya', -170, { mood: 'ah' }], ['abla', -30, { mood: 'saskin' }], ['kont', 190]] },
    { th: 'pazar', say: 'a_2', cast: [['asya', -200, { mood: 'ah' }], ['kacir', 110]] },
    { th: 'pazar', say: 's11_2', cast: [H, ['asya', -90, { pose: 'yumruk' }], ['cicek', 70]] },
  ],
  s11: [{ th: 'pazar', say: 's11_son', cast: [H, ['asya', -60, { pose: 'sevin' }], ['cicek', 80]] }],
  b12: [{ th: 'orman', say: 's12_1', cast: [H, A, ['kristal', 100]] }, { th: 'orman', say: 'g_8', cast: [A, ['karga', 130]] }],
  s12: [{ th: 'orman', say: 'g_9', cast: [['asya', -120, { pose: 'sevin' }], ['cicek', 0], ['karga', 150]] }],
  b13: [{ th: 'firtina', say: 's13_1', cast: [H, A, ['karga', 170]] }],
  s13: [{ th: 'sato', say: 'n_2', cast: [['kont', 40], ['abla', 230, { mood: 'gulus' }]] }],
  b14: [{ th: 'sato', say: 's14_1', cast: [H, A, ['ayna', 60, { ok: 1 }], ['ayna', 180]] }, { th: 'sato', say: 'n_3', cast: [['asya', -190], ['ayna', -40], ['kont', 160]] }],
  s14: [{ th: 'sato', say: 'a_3', cast: [['abla', -80, { mood: 'gulus', cay: 1 }], ['kont', 150, { cay: 1 }]] }, { th: 'sato', say: 'n_4', cast: [['abla', -80, { mood: 'kirp', cay: 1 }], ['kont', 150, { cay: 1 }]] }],
  b15: [{ th: 'tepe', say: 's15_1', cast: [H, A, ['karga', 190]] }, { th: 'tepe', say: 'a_4', cast: [['abla', -60, { pose: 'uyku', mood: 'uyku' }], ['kont', 170]] }],
  s15: [
    { th: 'tepe', say: 'n_6', cast: [['asya', -170], ['kont', 110, { sad: 1 }]] },
    { th: 'tepe', say: 'a_5', cast: [['asya', -220], ['abla', -80], ['kont', 130, { sad: 1 }]] },
    { th: 'tepe', say: 'n_7', cast: [['asya', -220], ['abla', -80, { mood: 'gulus' }], ['kont', 130]] },
    { th: 'tepe', say: 'a_6', cast: [['asya', -75, { pose: 'sevin' }], ['abla', 55, { mood: 'gulus', face: -1 }]] },
    { th: 'pazar', say: 'a_7', cast: [['asya', -110, { bere: 1, pose: 'sevin' }], ['bere', 0], ['abla', 110, { mood: 'gulus', face: -1 }]] },
    { th: 'pazar', say: 'a_8', cast: [['asya', -110, { bere: 1, pose: 'sevin' }], ['cicek', 0], ['abla', 110, { mood: 'kirp', face: -1 }]] },
    { th: 'pazar', say: 's15_son', party: 1, cast: [['hoca', -330], ['kurbaga', -215, { hop: 1 }], ['asya', -120, { pose: 'sevin' }], ['abla', -15, { pose: 'selam', mood: 'gulus' }], ['kont', 120], ['karga', 235], ['turp', 335]] },
  ],
  /* Kayıp Renkler: Kont'un makinesi bozulur, renkler kaçar */
  b16: [{ th: 'pazar', say: 'n_8', cast: [A, ['abla', -10, { mood: 'gulus' }], ['kont', 120], ['makine', 260]] }, { th: 'pazar', say: 'n_9', cast: [['asya', -170, { mood: 'ah' }], ['abla', -50, { mood: 'saskin' }], ['kont', 90, { sad: 1 }], ['makine', 260]] }, { th: 'pazar', say: 'a_12', cast: [A, ['abla', 0, { pose: 'selam', mood: 'gulus' }], ['kont', 150, { sad: 1 }]] }, { th: 'kiraz', say: 's16_1', cast: [H, A, ['toplar', 100]] }],
  s16: [{ th: 'kiraz', say: 's16_son', cast: [H, ['asya', -60, { pose: 'sevin' }], ['kusak2', 130]] }],
  b17: [{ th: 'tatli', say: 'a_13', cast: [A, ['abla', 10, { mood: 'gulus' }], T] }], s17: [{ th: 'tatli', say: 't_4', cast: [['asya', -120, { pose: 'sevin' }], ['kusak2', 20], T] }],
  b18: [{ th: 'ruzgar', say: 'f_5', cast: [A, ['kurbaga', 0], ['canlar', 200]] }], s18: [{ th: 'ruzgar', say: 'f_6', cast: [['asya', -120, { pose: 'sevin' }], ['kurbaga', 20, { hop: 1 }], ['kusak2', 190]] }],
  b19: [{ th: 'gok', say: 'a_14', cast: [A, ['abla', 60, { mood: 'gulus', face: -1 }]] }], s19: [{ th: 'gok', say: 'a_15', cast: [['asya', -110, { pose: 'sevin' }], ['abla', 20, { pose: 'selam', mood: 'gulus' }], ['kusak2', 190]] }],
  b20: [{ th: 'orman', say: 'n_10', cast: [A, ['kont', 40, { sad: 1 }], ['canavar', 240]] }], s20: [{ th: 'orman', say: 'a_16', cast: [A, ['abla', 10, { mood: 'gulus' }], ['canavar', 190, { mutlu: 1, renk: 3 }]] }, { th: 'orman', say: 'n_11', cast: [['asya', -170, { pose: 'sevin' }], ['canavar', 0, { mutlu: 1, renk: 3 }], ['kont', 190]] }],
  b21: [{ th: 'gol', say: 'f_7', cast: [A, ['kurbaga', 110]] }], s21: [{ th: 'gol', say: 's21_son', cast: [H, ['asya', -60, { pose: 'sevin' }], ['kusak2', 130]] }],
  b22: [{ th: 'magara', say: 'k_4', cast: [A, ['kostebek', 130]] }], s22: [{ th: 'magara', say: 'k_5', cast: [['asya', -120, { pose: 'sevin' }], ['kusak2', 10], ['kostebek', 180]] }],
  b23: [{ th: 'pazar', say: 'g_10', cast: [A, ['kek', 30], ['karga', 190]] }], s23: [{ th: 'pazar', say: 'g_11', cast: [['asya', -120, { pose: 'sevin' }], ['kek', 20], ['karga', 170]] }],
  b24: [{ th: 'kar', say: 'a_17', cast: [A, ['abla', 10, { mood: 'gulus' }], ['agac', 200]] }], s24: [{ th: 'kar', say: 'a_18', party: 1, cast: [['asya', -170, { pose: 'sevin' }], ['abla', -40, { pose: 'selam', mood: 'gulus' }], ['agac', 130, { on: 1 }], ['kont', 290]] }],
  b25: [{ th: 'tepe', say: 'n_12', cast: [A, ['abla', 0, { mood: 'gulus' }], ['kont', 130], ['makine', 280]] }],
  s25: [{ th: 'pazar', say: 'n_13', party: 1, cast: [['asya', -200, { pose: 'sevin' }], ['kont', -40], ['makine', 150, { on: 1 }]] }, { th: 'pazar', say: 's25_son', party: 1, cast: [['hoca', -330], ['kurbaga', -220, { hop: 1 }], ['asya', -120, { pose: 'sevin' }], ['abla', -10, { pose: 'selam', mood: 'gulus' }], ['kusak2', 110], ['kont', 200], ['karga', 310]] }],
  kacir: [
    { th: 'pazar', say: 'n_1', cast: [['asya', -170, { mood: 'ah' }], ['abla', -30, { mood: 'saskin' }], ['kont', 190]] },
    { th: 'pazar', say: 'a_2', cast: [['asya', -200, { mood: 'ah' }], ['kacir', 110]] },
  ],
};
const FITS = 9;                                             // Şahsenem'in kıyafet sayısı (çizimleri art4.js)
function nextFit(album, last) {                             // önce albümde olmayanlar, aynısı üst üste gelmez
  const all = [...Array(FITS).keys()].filter(i => i !== last), neu = all.filter(i => !album[i]), a = neu.length ? neu : all; return a[Math.random() * a.length | 0];
}
const after = { 1: ['sari'], 2: ['dost', 'turuncu', 'davet'], 3: ['yesil'], 5: ['mavi'], 7: ['mor'], 9: ['kahve'] };      // bölüm bitince oyunun içinde söylenenler
const who = id => ({ g: 'karga', k: 'kostebek', t: 'turp', f: 'kurbaga', n: 'kont', a: 'abla' })[/^([gktfna])_/.test(id) ? id[0] : ''] || (id === 'turp' || id === 'dost' ? 'turp' : 'hoca');
const belts = ['sari', 'turuncu', 'yesil', 'mavi', 'mor', 'kahve'];      // kuşak bir kez verilir, tekrar oynayınca söylenmez
const api = { scenes, after, who, belts, FITS, nextFit };
if (typeof module !== 'undefined') module.exports = api; else root.Scenes = api;
})(typeof window !== 'undefined' ? window : globalThis);
