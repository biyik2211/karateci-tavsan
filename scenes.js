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
};
const after = { 1: ['sari'], 2: ['dost', 'turuncu', 'davet'], 3: ['yesil'], 5: ['mavi'], 7: ['mor'], 9: ['kahve'] };      // bölüm bitince oyunun içinde söylenenler
const who = id => ({ g: 'karga', k: 'kostebek', t: 'turp', f: 'kurbaga' })[/^([gktf])_/.test(id) ? id[0] : ''] || (id === 'turp' || id === 'dost' ? 'turp' : 'hoca');
const api = { scenes, after, who };
if (typeof module !== 'undefined') module.exports = api; else root.Scenes = api;
})(typeof window !== 'undefined' ? window : globalThis);
