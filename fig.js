/* Spare Brain: animated how-to figures for every exercise. Simple drawn people, no photos, works offline.
   A figure is a list of key poses; the loop eases between them. Tap a figure to pause. Not medical advice. */
window.NMFig = (function () {
"use strict";
const R = Math.PI / 180, LT = 40, LN = 10, UA = 20, FA = 20, TH = 28, SH = 28, FT = 9;
const D = (a) => [Math.sin(a * R), Math.cos(a * R)];
const ang = (dx, dy) => Math.atan2(dx, dy) / R;
const add = (p, v, k) => [p[0] + v[0] * k, p[1] + v[1] * k];
const lerp = (a, b, t) => a + (b - a) * t;
const unwrap = (x, ref) => { while (x - ref > 180) x -= 360; while (ref - x > 180) x += 360; return x; };

// Base poses. v: s = side view facing right, f = front view.
const BASE = {
  st: { v: "s", p: [100, 94], t: 0, a: [4, 6], b: [-3, -2], l: [0, 0, 0], m: [0, 0, 0] },
  se: { v: "s", p: [86, 120], t: -4, A: [106, 116], B: [104, 117], l: [88, 0, 0], m: [86, 0, 0] },
  sf: { v: "f", p: [100, 118], t: 0, A: [116, 120], B: [84, 120], l: [40, -3, 0], m: [40, -3, 0], lf: 0.3, mf: 0.3 },
  ff: { v: "f", p: [100, 94], t: 0, a: [6, 3], b: [6, 3], l: [2, 0, 0], m: [2, 0, 0] },
  lb: { v: "s", p: [104, 116], t: -90, h: 0, a: [90, 90], b: [90, 90], l: [138, 42, -42], m: [134, 46, -46] },
  af: { v: "s", p: [94, 122], t: 70, h: 18, A: [134, 149], B: [132, 149], l: [2, -90, 90], m: [0, -90, 90] },
  sl: { v: "s", p: [112, 142], t: -90, h: 0, a: [92, 92], b: [-90, -90], l: [108.5, 64.9, -60], m: [96.8, 69.4, -60], lf: 1, mf: 1 }, // v193 legs fixed; v187: side-lying, seen from the front
  pr: { v: "s", p: [96, 144], t: 90, h: 0, A: [122, 150], B: [120, 150], ae: -1, be: -1, l: [-90, -90, 90], m: [-90, -90, 90] },
};
const SL = (o) => ["sl", o];
const C = (o) => ["se", o], S = (o) => ["st", o], F = (o) => ["ff", o], SF = (o) => ["sf", o], LB = (o) => ["lb", o], AF = (o) => ["af", o], PR = (o) => ["pr", o];
const CTR = [124, 90]; // a hand on the counter top
const ctr = (o) => S(Object.assign({ A: [124, 90], B: [122, 90] }, o));
const rail = (o) => F(Object.assign({ A: [122, 96], B: [78, 96] }, o));

// Exercise specs: [view props, key poses [pose, hold ms], moving props]. Hold "H" = long hold for timed holds.
const H = 1800;
const SPEC = {
  smarch: ["chair", [[C({A: [97, 122], B: [95, 122], L: 0, M: 0, t: 0.8, h: 1.5, a: [6.8, 61.9], b: [2.4, 54.4], l: [85.1, -4.6, 0], m: [83.2, -3.6, -5.4], p: [86, 120]}), 150], [C({A: [97, 122], B: [95, 122], L: 0, M: 0, t: -2.2, h: 4.2, a: [-5, 8.7], b: [-6.8, 12.9], l: [111.6, 2, -8.2], m: [83.2, -3.6, -5.4], p: [86, 120]}), 150], [C({A: [97, 122], B: [95, 122], L: 0, M: 0, t: 0.8, h: 1.5, a: [6.8, 61.9], b: [2.4, 54.4], l: [85.1, -4.6, 0], m: [83.2, -3.6, -5.4], p: [86, 120]}), 150], [C({A: [97, 122], B: [95, 122], L: 0, M: 0, t: -2.2, h: 4.2, a: [-5, 8.7], b: [-6.8, 12.9], l: [83.2, -3.6, -5.4], m: [111.6, 2, -8.2], p: [86, 120]}), 150]]],
  slegext: ["chair", [[C({}), 400], [C({ l: [88, 86, 0] }), 900]]],
  sarm: ["chair", [[C({}), 300], [C({ a: [92, 92], b: [90, 90], A: 0, B: 0 }), 100], [C({ a: [174, 178], b: [170, 176], A: 0, B: 0 }), 700], [C({ a: [92, 92], b: [90, 90], A: 0, B: 0 }), 100]]],
  spunch: ["chair", [[C({ a: [90, 90], A: 0, B: [96, 92] }), 150], [C({ b: [90, 90], B: 0, A: [98, 92] }), 150]]],
  scatcow: ["chair", [[C({ t: 4, c: -6, h: -14 }), 700], [C({ t: -10, c: 8, h: 28 }), 700]]],
  sankle: ["chair", [[C({ l: [100, 22, -10] }), 0], [C({ l: [100, 22, 30] }), 0], [C({ l: [100, 18, 10] }), 0], [C({ l: [100, 22, -30] }), 0]]],
  shand: ["chair", [[C({ A: [118, 98], q: 1 }), 500], [C({ A: [118, 98], q: 0.55 }), 900]], ["ball"]],
  sroll: ["chair", [[C({ sh: [0, -6] }), 0], [C({ sh: [-4, -3] }), 0], [C({ sh: [-3, 2] }), 0], [C({ sh: [1, 0] }), 300]]],
  slean: ["chair", [[C({A: 0, B: 0, L: 0, M: 0, t: 2.5, h: -6.1, a: [53.2, -148.1], b: [51.7, -135.1], l: [83.7, -7.3, 2.6], m: [83, -5.7, -3.1], p: [92, 120]}), 400], [C({A: 0, B: 0, L: 0, M: 0, t: -14, h: 7.7, a: [61.5, -142.8], b: [60.2, -128.6], l: [81.2, -7.3, -1.3], m: [76.4, -4.8, -6.8], p: [92, 120]}), H]]],
  sdip: ["chairA", [[C({A: [95, 110], B: [93, 110], L: 0, M: 0, t: 2.8, h: 4.1, a: [-21.7, 64.9], b: [-16.4, 55.2], l: [85.9, -1.4, -2], m: [91.1, 5.3, -17.4], p: [83, 120]}), 400], [C({A: [95, 110], B: [93, 110], L: [113.2, 150], M: [111, 150], t: -6, h: 11.7, a: [-10.9, -3.4], b: [-7.7, 1.8], l: [72, -7.7, -1.6], m: [69.8, -5.4, -6.2], p: [82, 110], l3: 0, m3: 0}), 700]]],
  shover: ["chair", [[C({ p: [86, 120], t: 30, a: [60, 70], b: [58, 66], A: 0, B: 0, L: [110, 149], M: [108, 149] }), 400], [C({ p: [89, 115], t: 36, a: [62, 72], b: [60, 68], A: 0, B: 0, L: [110, 149], M: [108, 149] }), 900]]],
  stoe: ["chair", [[C({}), 400], [C({ l: [88, 0, 32], m: [86, 0, 32] }), 700]]],
  sheel: ["chair", [[C({}), 400], [C({ l: [97, 0, -42], m: [95, 0, -42] }), 700]]],
  spalm: ["chairF", [[SF({ A: [103, 84], B: [97, 84] }), 500], [SF({ A: [101, 82], B: [99, 82], sh: [0, 1] }), H]]],
  sknee: ["chairF", [[SF({ l: [18, -4, 0], m: [18, -4, 0] }), 500], [SF({ l: [5, -4, 0], m: [5, -4, 0] }), H]], ["pillow"]],
  sblade: ["chair", [[C({ a: [8, 92], b: [6, 90], A: 0, B: 0 }), 400], [C({ a: [-28, 70], b: [-30, 68], A: 0, B: 0, sh: [-3, 0], t: -1 }), 900]]],
  spress: ["chair", [[C({ A: [96, 82], B: [94, 82], ae: -1 }), 400], [C({ a: [176, 180], b: [174, 178], A: 0, B: 0 }), 600]], ["btl"]],
  heelslide: ["bed", [[LB({ l: [92, 90, -90] }), 400], [LB({ l: [138, 42, -42] }), 600]]],

  bstand: ["bal", [[ctr({}), 600], [ctr({ A: [124, 86], B: [122, 86] }), H]]],
  bone: ["bal", [[ctr({}), 500], [ctr({ l: [10, -58, 0] }), H]]],
  bheel: ["bal", [[ctr({ l: [9, 3, 0], m: [-7, -3, 0] }), 200], [ctr({ l: [-7, -3, 0], m: [9, 3, 0] }), 200]]],
  bside: ["balF", [[rail({}), 400], [rail({ l: [26, 26, 0] }), 700]]],
  bback: ["balS", [[S({ A: [126, 90], B: [124, 90] }), 400], [S({ A: [126, 90], B: [124, 90], l: [-26, -26, 0], t: 2 }), 700]]],
  bshift: ["railF", [[rail({ p: [94, 94], l: [6, 6, 0], m: [-6, -6, 0] }), 600], [rail({ p: [106, 94], l: [-6, -6, 0], m: [6, 6, 0] }), 600]]],
  btandem: ["bal", [[ctr({ l: [6, 6, 0], m: [-5, -5, 0] }), 600], [ctr({ l: [6, 6, 0], m: [-5, -5, 0], A: [124, 84], B: [122, 84] }), H]]],

  wallpush: ["wall", [[S({ p: [100, 95], t: 14, l: [-13, -13, 0], m: [-13, -13, 0], A: [139, 58], B: [139, 60] }), 300], [S({ p: [104, 95], t: 22, l: [-17, -17, 0], m: [-17, -17, 0], A: [139, 58], B: [139, 60], ae: -1 }), 500]]],
  cpush: ["counterL", [[S({ p: [96, 99], t: 34, l: [-26, -26, 0], m: [-26, -26, 0], A: [134, 90], B: [132, 90] }), 300], [S({ p: [102, 99], t: 46, l: [-31, -31, 0], m: [-31, -31, 0], A: [134, 90], B: [132, 90] }), 500]]],
  pushup: ["mat", [[S({ p: [92, 124], t: 76, h: 14, l: [-104, -104, 60], m: [-104, -104, 60], A: [132, 149], B: [130, 149] }), 300], [S({ p: [92, 136], t: 82, h: 12, l: [-98, -98, 60], m: [-98, -98, 60], A: [132, 149], B: [130, 149], ae: -1 }), 500]]],
  sit2stand: ["chairW", [[C({ t: 6, a: [10, 20], b: [8, 18], A: 0, B: 0, l: [80, -6, 0], m: [78, -6, 0] }), 300], [C({ p: [92, 116], t: 40, a: [50, 60], b: [48, 58], A: 0, B: 0, L: [108, 149], M: [106, 149] }), 0], [S({ p: [104, 94], a: [6, 8], b: [4, 6] }), 600], [C({ p: [92, 116], t: 40, a: [50, 60], b: [48, 58], A: 0, B: 0, L: [108, 149], M: [106, 149] }), 0]]],
  squat: ["counter", [[ctr({A: [124, 90], B: [122, 90], L: 0, M: 0, t: 0, h: 4.3, a: [7.6, 42.2], b: [8.8, 42.2], l: [-6.1, -4, 0.7], m: [-6.8, -5.1, -1.1], p: [100, 94]}), 300], [ctr({A: [124, 90], B: [122, 90], L: 0, M: 0, t: 27.8, h: -26.3, a: [67, 87.5], b: [66.3, 84.5], l: [80.9, -20.6, 17.3], m: [77.7, -18.5, 10.5], p: [77.3, 119.1]}), 600]]],
  split: ["balS", [[S({ p: [98, 96], A: [126, 90], B: [124, 90], L: [114, 150], M: [78, 148], m3: -25, me: 1 }), 300], [S({ p: [96, 110], A: [126, 92], B: [124, 92], L: [116, 150], M: [76, 146], m3: -50, me: 1 }), 600]]],
  bridge: ["bed", [[LB({A: 0, B: 0, L: 0, M: 0, t: -92.7, h: 5.1, a: [73.5, 88.4], b: [78.7, 87.6], l: [150, 17.4, -21], m: [146.3, 18.2, -29.3], p: [104, 116]}), 400], [LB({A: 0, B: 0, L: 0, M: 0, t: -115.8, h: 24.2, a: [77.5, 87.4], b: [78.7, 79.7], l: [114.1, 9.1, -15.1], m: [112.2, 8.7, -16.3], p: [96.4, 102.3]}), 900]]],
  calf: ["counter", [[ctr({}), 300], [ctr({ p: [100, 87], l: [0, 0, -52], m: [0, 0, -52] }), 700]]],
  stepup: ["stair", [[S({ p: [92, 94], A: [120, 92], L: [120, 131], M: [92, 150] }), 300], [S({ p: [120, 76], t: 4, A: [128, 92], L: [124, 131], M: [118, 131] }), 600]]],
  plank: ["mat", [[AF({}), 400], [S({ p: [92, 128], t: 82, h: 12, l: [-100, -100, 64], m: [-100, -100, 64], a: [0, 90], b: [0, 90], A: 0, B: 0 }), H]]],
  deadbug: ["bed", [[LB({ a: [178, 180], b: [178, 180], l: [178, 90, -30], m: [178, 90, -30] }), 300], [LB({ a: [-96, -92], b: [178, 180], l: [178, 90, -30], m: [92, 90, -90] }), 400], [LB({ a: [178, 180], b: [178, 180], l: [178, 90, -30], m: [178, 90, -30] }), 300], [LB({ a: [178, 180], b: [-96, -92], m: [178, 90, -30], l: [92, 90, -90] }), 400]]],

  kbdead: ["floor", [[S({ p: [90, 100], t: 70, h: -30, l: [26, -10, 0], m: [24, -10, 0], A: [124, 136], B: [122, 136] }), 300], [S({ a: [2, 2], b: [0, 0] }), 600]], ["kbm"]],
  kbgob: ["floor", [[S({ A: [114, 74], B: [112, 74], ae: -1 }), 300], [S({ p: [88, 116], t: 26, A: [118, 92], B: [116, 92], L: [102, 150], M: [100, 150] }), 600]], ["kbm"]],
  kbswing: ["floor", [[S({ p: [92, 98], t: 58, h: -30, l: [22, -8, 0], m: [20, -8, 0], a: [-18, -18], b: [-20, -20] }), 0], [S({ a: [92, 92], b: [90, 90] }), 250]], ["kbm"]],
  kbrow: ["chairR", [[S({ p: [90, 96], t: 72, h: -20, B: [136, 124], l: [8, -2, 0], m: [-8, -2, 0], a: [2, 2] }), 300], [S({ p: [90, 96], t: 72, h: -20, B: [136, 124], l: [8, -2, 0], m: [-8, -2, 0], a: [-62, 30] }), 600]], ["kba"]],
  kbpress: ["floor", [[S({ A: [104, 60], ae: -1 }), 300], [S({ a: [178, 180] }), 600]], ["kbu"]],
  kbspress: ["chair", [[C({ A: [92, 84], ae: -1 }), 300], [C({ a: [176, 180], A: 0 }), 600]], ["kbu"]],
  kbcurl: ["chair", [[C({ a: [2, 40], b: [0, 38], A: 0, B: 0 }), 300], [C({ a: [2, 160], b: [0, 158], A: 0, B: 0 }), 500]], ["kbm"]],
  kbhold: ["floor", [[S({ a: [1, 1], l: [8, 4, 0], m: [-6, -2, 0] }), 200], [S({ a: [1, 1], l: [-6, -2, 0], m: [8, 4, 0] }), 200]], ["kba"]],
  kbhalo: ["chairF", [[SF({ A: [120, 44], B: [114, 44] }), 0], [SF({ A: [103, 24], B: [97, 24] }), 0], [SF({ A: [86, 44], B: [80, 44] }), 0], [SF({ A: [103, 58], B: [97, 58] }), 0]], ["kbm"]],

  bdrow: ["chair", [[C({A: 0, B: 0, L: 0, M: 0, t: -2.7, h: -3.4, a: [72.8, 87.3], b: [69.7, 86.4], l: [60, 59, 30], m: [58, 57, 30], p: [86, 120]}), 300], [C({A: 0, B: 0, L: 0, M: 0, t: -2.6, h: 5.6, a: [-36.4, 86.2], b: [-29.5, 72.7], l: [60, 59, 30], m: [58, 57, 30], p: [86, 120]}), 600]], ["bandF"]],
  bdpull: ["chairF", [[SF({ A: [108, 72], B: [92, 72] }), 300], [SF({ a: [90, 90], b: [90, 90], A: 0, B: 0, sh: [0, 0] }), 600]], ["band2"]],
  bdpress: ["chair", [[C({ A: [96, 90], B: [94, 90] }), 300], [C({ a: [86, 88], b: [84, 86], A: 0, B: 0 }), 600]], ["bandB"]],
  bdcurl: ["chair", [[C({ A: [104, 116], B: [102, 116] }), 300], [C({ a: [4, 162], b: [2, 160], A: 0, B: 0 }), 500]], ["bandF"]],
  bdleg: ["chair", [[C({ l: [128, 12, 0], A: [102, 96], B: [100, 96] }), 300], [C({ l: [92, 90, 0], A: [102, 96], B: [100, 96] }), 600]], ["bandF"]],
  bdside: ["railF", [[rail({ l: [3, 3, 0], m: [3, 3, 0] }), 300], [rail({ p: [104, 94], l: [14, 14, 0], m: [-2, -2, 0] }), 300], [rail({ p: [108, 94], l: [3, 3, 0], m: [3, 3, 0] }), 300], [rail({ p: [104, 94], l: [3, 3, 0], m: [3, 3, 0] }), 0]], ["bandK"]],

  catcow: ["mat", [[AF({A: 0, B: 0, L: 0, M: 0, t: 73.3, h: -51.7, a: [-3.3, 2.7], b: [-2.3, 1.9], l: [0.4, -90, 90], m: [-2.1, -90, 90], c: -12, p: [94, 122]}), 700], [AF({A: 0, B: 0, L: 0, M: 0, t: 74.2, h: 33.6, a: [-0.5, 5.7], b: [-0.5, 9], l: [-1.7, -90, 90], m: [-2, -90, 90], c: 12, p: [95, 122]}), 700]]],
  child: ["mat", [[AF({}), 400], [AF({ p: [78, 132], t: 100, h: 6, A: [162, 148], B: [160, 148], ae: 1, be: 1, l: [56, -90, 90], m: [54, -90, 90] }), H]]],
  downdog: ["mat", [[AF({}), 400], [S({ p: [100, 86], t: 135, h: 10, A: [140, 149], B: [138, 149], L: [66, 148], M: [64, 148], l3: 30, le: -1, me: -1 }), H]]],
  mountain: ["floorF", [[F({}), 800], [F({ a: [12, 12], b: [12, 12], sh: [0, -1] }), H]]],
  warrior: ["floorF", [[F({ L: [128, 150], M: [72, 150] }), 400], [F({ p: [100, 104], L: [134, 150], M: [66, 150], a: [90, 90], b: [90, 90], h: 0 }), H]]],
  cobra: ["mat", [[PR({}), 400], [PR({ p: [96, 144], t: 68, h: -16, A: [126, 149], B: [124, 149], ae: -1, be: -1 }), H]]],
  ham: ["chair", [[C({ l: [62, 62, -90] }), 400], [C({ t: 30, l: [62, 62, -90], A: [124, 132], B: [122, 132] }), H]]],
  fig4: ["chair", [[C({ L: [112, 118], l3: 30 }), 400], [C({ t: 26, L: [112, 118], l3: 30, A: [114, 112], B: [116, 118] }), H]]],
  chest: ["door", [[S({ p: [100, 94], A: [118, 38], B: [116, 40], ae: -1, be: -1 }), 400], [S({ p: [110, 94], A: [118, 38], B: [116, 40], ae: -1, be: -1, l: [10, 0, 0], m: [-8, 0, 0] }), H]]],
  neck: ["chairF", [[SF({}), 500], [SF({ h: 36 }), H]]],
  sfold: ["chair", [[C({}), 400], [C({ t: 62, h: 10, A: [118, 140], B: [116, 140] }), H]]],
  sbend: ["chairF", [[SF({ B: [87, 118] }), 400], [SF({ t: -14, A: [78, 32], ae: 1, B: [87, 118] }), H]]],
  twist: ["chair", [[C({}), 400], [C({ A: [66, 92], B: [108, 116], ae: 1, h: -18, sh: [-3, 0] }), H]]],

  cmarch: ["counter", [[ctr({ l: [62, -12, 0], A: 0, a: [30, 60] }), 100], [ctr({ m: [62, -12, 0], A: 0, a: [-24, 0] }), 100]]],
  cside: ["floorF", [[F({ p: [92, 94], l: [-2, -2, 0], m: [12, 12, 0], a: [30, 20], b: [6, 4] }), 150], [F({ p: [108, 94], l: [12, 12, 0], m: [-2, -2, 0], a: [6, 4], b: [30, 20] }), 150]]],
  cbox: ["chair", [[C({ a: [90, 90], A: 0, B: [96, 92] }), 0], [C({ b: [140, 150], B: 0, A: [98, 92] }), 0], [C({ a: [80, 84], A: 0, B: [96, 92], t: 4 }), 0], [C({ b: [90, 90], B: 0, A: [98, 92] }), 0]]],
  carms: ["chairF", [[SF({ a: [86, 86], b: [86, 86], A: 0, B: 0 }), 0], [SF({ a: [94, 96], b: [94, 96], A: 0, B: 0 }), 0], [SF({ a: [98, 100], b: [98, 100], A: 0, B: 0 }), 0], [SF({ a: [90, 88], b: [90, 88], A: 0, B: 0 }), 0]]],
  pbreath: ["bed", [[LB({ a: [75, 130], af: 0.7, b: [60, 170], bf: 0.45 }), 900], [LB({ c: -5, a: [72, 140], af: 0.7, b: [60, 172], bf: 0.45 }), 1800]]],
  clam: ["mat", [[SL({}), 400], [SL({ l: [129.5, 53.1, -60] }), 900]]],
  sideer: ["mat", [[SL({ l: [80, 92, 0], lf: 0.3 }), 400], [SL({ l: [80, 140, 0], lf: 0.3 }), 900]]],
  sideab: ["mat", [[SL({A: 0, B: 0, L: 0, M: 0, t: -88.3, h: -5.9, a: [92, 92], b: [-79.6, 144], l: [91, 91, -90], m: [96.8, 69.4, -60], lf: 1, mf: 1, p: [112, 142.5]}), 400], [SL({A: 0, B: 0, L: 0, M: 0, t: -86.1, h: 6, a: [92, 92], b: [-72.5, 156.8], l: [105.6, 111.8, -90.3], m: [96.8, 69.4, -60], lf: 0.97, mf: 1, p: [112, 142.5]}), 900]]],
  pretract: ["mat", [[PR({ a: [-90, -90], b: [-90, -90], A: 0, B: 0 }), 500], [PR({ a: [-90, -90], b: [-90, -90], A: 0, B: 0, sh: [-4, -1] }), 900]], ["blade"]],
  proneY: ["mat", [[PR({ a: [90, 90], b: [90, 90], A: 0, B: 0 }), 400], [PR({ a: [103, 103], b: [103, 103], A: 0, B: 0 }), 900]]],
  proneT: ["mat", [[PR({ a: [0, 0], b: [0, 0], A: 0, B: 0, af: 0.22, bf: 0.22 }), 400], [PR({ a: [180, 180], b: [180, 180], A: 0, B: 0, af: 0.4, bf: 0.4 }), 900]]],
  proneI: ["mat", [[PR({ a: [-90, -90], b: [-90, -90], A: 0, B: 0 }), 400], [PR({ a: [-100, -100], b: [-100, -100], A: 0, B: 0, sh: [-2, 0] }), 900]]],
  curlup: ["bed", [[LB({A: [111.4, 105.8], B: [109.4, 106.8], L: 0, M: 0, t: -92.6, h: 2.3, a: [107.3, 123.4], b: [102.2, 120.6], l: [143.9, 11.1, -15.3], m: [141.9, 11.4, -19.8], p: [104, 116]}), 400], [LB({A: [118.9, 97.5], B: [116.9, 98.5], L: 0, M: 0, t: -75.8, h: 36.6, a: [101.5, 114.5], b: [98.1, 111], l: [141.2, 20.6, -25.9], m: [140.5, 19.9, -31], p: [104, 116]}), 700]]],
  lunge: ["floor", [[S({}), 300], [S({ p: [96, 110], L: [116, 150], M: [76, 146], m3: -50, me: 1 }), 600]]],
  sideplank: ["mat", [[S({ p: [92, 128], t: 82, h: 12, l: [-100, -100, 64], m: [-100, -100, 64], a: [0, 90], b: [0, 90], A: 0, B: 0 }), 400], [S({ p: [92, 122], t: 76, h: 10, l: [-104, -104, 60], m: [-104, -104, 60], a: [0, 90], A: 0, b: [176, 178], B: 0 }), H]]],
  brisk: ["floor", [[S({ a: [26, 70], b: [-24, 40], l: [22, 6, 0], m: [-20, -6, 0] }), 0], [S({ a: [-24, 40], b: [26, 70], l: [-20, -6, 0], m: [22, 6, 0] }), 0]]],
  runwalk: ["floor", [[S({ p: [100, 92], t: 8, a: [40, 110], b: [-30, 80], l: [50, -40, 0], m: [-24, -60, 0] }), 0], [S({ p: [100, 92], t: 8, a: [-30, 80], b: [40, 110], l: [-24, -60, 0], m: [50, -40, 0] }), 0]]],
  cwalk: ["floor", [[S({ a: [14, 10], b: [-14, -8], l: [16, 4, 0], m: [-14, -4, 0] }), 0], [S({ a: [-14, -8], b: [14, 10], l: [-14, -4, 0], m: [16, 4, 0] }), 0]], ["cane"]],
};
const CAP = {
"smarch": "Sitting tall, lift one knee, then the other.",
"slegext": "Straighten one knee until the leg is level, then lower.",
"sarm": "Both arms go out front, up overhead, then back down.",
"spunch": "Fists start at the chest. Punch forward, one arm at a time.",
"scatcow": "Arch with chest forward, then round your back, head down.",
"sankle": "One foot lifted. Toes trace slow circles.",
"reach": "Lying down, arms sweep overhead. Reach long, then relax.",
"kneechest": "Lying down, hug one knee gently to your chest.",
"kneerock": "Lying down, knees together tip side to side.",
"shand": "Arm out, squeeze the ball, then open your hand.",
"sroll": "Follow the dot: shoulders roll up, back, then down, in a slow circle.",
"slean": "Arms crossed. Lean back a few inches and hold.",
"sdip": "Hands on the armrests. Press down to lift your seat a little.",
"shover": "Lean forward and lift your seat an inch off the chair.",
"stoe": "Heels stay down. Lift the front of your feet.",
"sheel": "Balls of the feet stay down. Lift your heels.",
"spalm": "Palms together at the chest. Press and hold.",
"sknee": "Pillow between your knees. Press both knees in and hold, then relax. The right side is a close-up.",
"sblade": "Elbows pull back and shoulder blades squeeze.",
"spress": "Hands start at the shoulders and press straight up.",
"heelslide": "Lying down, slide one heel in toward you, then back out.",
"bstand": "Feet together, hands on the counter, stand tall and hold.",
"bone": "Hold the counter. Bring one knee forward so the foot is a few inches up, then hold.",
"bheel": "One hand on the counter the whole way. Each step, the front heel lands right against the back toes. The other arm hangs at your side.",
"bside": "Hold the chair back. One leg lifts out to the side.",
"bback": "Hold the chair back. One straight leg lifts behind you.",
"bshift": "Shift your weight onto one foot, then the other.",
"btandem": "One foot right in front of the other. Hold the counter.",
"wallpush": "Lean in to the wall with bent elbows, then push back.",
"cpush": "Hands on the counter, body straight. Lower, then push back.",
"pushup": "Body straight. Lower your chest, then push up.",
"sit2stand": "Nose over toes, stand all the way up, sit down slow.",
"squat": "Hold the counter. Hips go back and down, then stand.",
"split": "One foot ahead, one behind. Back knee drops a little.",
"bridge": "Lying down, knees bent. Lift your hips, then lower.",
"calf": "Hold the counter. Rise onto your toes, then lower.",
"stepup": "One hand stays on the rail (blue ring). One foot up, bring the other up, then step back down one foot at a time.",
"plank": "From hands and knees, go to your forearms and toes. Hold.",
"deadbug": "Arms up, knees up. Opposite arm and leg reach out.",
"kbdead": "Flat back, hips back to the bell, then stand tall.",
"kbgob": "Bell at the chest. Squat down, then stand.",
"kbswing": "Bell swings back between the legs, then hips float it forward.",
"kbrow": "One hand on the chair. Pull the bell up to your hip.",
"kbpress": "Bell at the shoulder. Press it straight up, then lower it to the shoulder.",
"kbspress": "Sitting, bell at the shoulder. Press it straight up.",
"kbcurl": "One hand on each side of the handle. Start with the bell just above your lap, elbows at your sides. Curl it to your chest, then lower.",
"kbhold": "Bell hangs at your side. Stand tall without leaning, and hold.",
"kbhalo": "Bell circles slowly around your head.",
"bdrow": "Band around the feet. Pull the handles to your ribs.",
"bdpull": "Arms out front. Pull the band apart across your chest.",
"bdpress": "Band behind the back. Press both hands forward.",
"bdcurl": "One band under both feet, one end in each hand. Elbows stay at your sides while your hands curl to your shoulders.",
"bdleg": "Middle of the band under one foot, both ends held at your waist. Start with the knee bent, push the foot out, then bend slowly.",
"bdside": "Band above the knees. Hands on the counter, small steps sideways.",
"quadset": "Toes up. The back of the knee presses down, then relaxes.",
"ptilt": "Lower back flattens down, then arches up a little.",
"abset": "Lower belly draws in gently. Keep breathing.",
"fglide": "Straight, tabletop, hook, fist.",
"wflex": "Arm out, hand bent back, the other hand draws it back a little.",
"wext": "Arm out, hand hangs down, the other hand draws it in a little.",
"mglide": "Loose fist, open hand, wrist back, thumb out. Turning the palm up comes last and isn't pictured.",
"thumbop": "Thumb to each fingertip, one at a time.",
"wbend": "Forearm stays down. The hand bends down, then up.",
"wside": "Forearm stays down. The hand tilts one way, then the other.",
"frot": "Seen from above. The forearm turns the palm down, then up.",
"chin": "The head slides straight back. The face stays level.",
"nturn": "Slow turn to one side, back through the middle, then the other.",
"apump": "Toes up toward you, then foot points away.",
"ainout": "The leg stays still. One edge of the foot lifts, then the other.",
"wallang": "Backs of the hands stay on the wall. Slide up, then down.",
"wallslide": "Little-finger edge on the wall, thumbs toward you. Slide up, then down.",
"tabslide": "Hands on the towel. Lean and slide away, then back.",
"pend": "One hand holds the counter. The other arm hangs and swings.",
"isoer": "Seen from the front. Back of the hand against the wall, elbow at your side. Press outward and hold. Nothing moves.",
"bander": "Elbow stays at your side. Only the forearm turns out.",
"monster": "Seen from the front. Band above the knees. Step forward and out with one foot, then the other.",
"wpass": "On one leg, pass the ball around your waist.",
"catcow": "On hands and knees. Belly drops, then back rounds up.",
"child": "From hands and knees, sit back toward your heels, arms long.",
"downdog": "Hold this shape: hips high, like an upside-down V. Knees can stay bent.",
"mountain": "Hold this shape: feet hip-width, arms at your sides. Stand tall and breathe.",
"warrior": "Hold this shape: wide stance, front knee bent over the ankle, arms out long.",
"cobra": "Lying face down, lift your chest a little.",
"ham": "One leg straight, heel down. Lean forward with a flat back.",
"fig4": "Legs make a 4 shape. Lean in until you feel the hip.",
"chest": "Both forearms stay on the door frame (blue rings). Step one foot through until your chest opens, then hold.",
"neck": "Tip your ear toward your shoulder and hold.",
"sfold": "Fold forward from the hips, hands sliding down the shins.",
"sbend": "One arm reaches up and over to the side.",
"twist": "Turn from the waist and reach for the chair back.",
"cmarch": "Hold the counter and march, knees to a comfy height.",
"cside": "Step side to side, arms swinging.",
"cbox": "Keep the punches coming the whole time.",
"carms": "Arms out to the sides, small circles.",
"pbreath": "Hands on chest and belly. The belly rises, the chest stays still.",
"clam": "On your side, feet together. The top knee opens like a shell.",
"sideer": "Bottom leg only: the leg on the mat, with its knee bent in front of you. That knee and thigh stay down (ringed) while the foot lifts toward the ceiling, then lowers. The straight top leg rests.",
"sideab": "On your side. The straight top leg lifts a little, then lowers.",
"pretract": "Face down, arms at your sides. Shoulder blades squeeze together.",
"proneY": "Top: seen from above, arms make a Y, thumbs up. Bottom: seen from the side, lift both arms a few inches. Forehead stays on the towel.",
"proneT": "Top: seen from above, arms straight out like a T, palms down. Bottom: seen from your head end, lift both arms a few inches. Forehead stays on the towel.",
"proneI": "Top: seen from above, arms by your sides, palms up. Bottom: seen from the side, lift both hands a few inches. Forehead stays on the towel.",
"cwalk": "Easy walk at a pace you can still talk at. Cane if you use one: it moves with the opposite leg.",
"curlup": "Knees bent. Curl your head and shoulders up, hands slide to your knees.",
"lunge": "Step one foot back and lower. Push through the front heel to stand.",
"sideplank": "On your side, elbow under shoulder. Lift your hips and hold.",
"brisk": "Walk fast. Each arm swings forward with the opposite leg. One foot is always on the ground.",
"runwalk": "Easy jog with small, low steps for the timer, then walk during the rest."
};
// Fitness check steps reuse an exercise figure.
const CHKFIG = { legs: "sit2stand", bal: "btandem", reach: "ham", end: "smarch" };
// v193: a second camera angle for moves that are hard to read from one side. Top views are a front-view body turned 90 degrees.
Object.assign(SPEC, {
  "pretract@top": ["matT", [[F({ a: [4, 2], b: [4, 2] }), 500], [F({ a: [4, 2], b: [4, 2], sh: [-4, 0] }), 900]], [], 90],
  "deadbug@top": ["bedT", [[F({ a: [180, 180], b: [180, 180], af: 0.2, bf: 0.2, lf: 0.15, mf: 0.15 }), 300], [F({ a: [180, 180], b: [180, 180], bf: 0.2, lf: 0.15, m: [3, 0, 0] }), 400], [F({ a: [180, 180], b: [180, 180], af: 0.2, bf: 0.2, lf: 0.15, mf: 0.15 }), 300], [F({ a: [180, 180], b: [180, 180], af: 0.2, mf: 0.15, l: [3, 0, 0] }), 400]], [], -90],
  "clam@top": ["matT", [[LB({ p: [104, 92], a: [90, 90], b: [-90, -90] }), 400], [LB({ p: [104, 92], a: [90, 90], b: [-90, -90], lf: 0.7 }), 900]]],
  "squat@front": ["floor", [[F({}), 300], [F({ p: [100, 112], l: [25, 0, 0], m: [25, 0, 0], lf: 0.4, mf: 0.4, a: [14, 10], b: [14, 10], af: 0.55, bf: 0.55 }), 600]]],
  "sit2stand@front": ["chairF", [[SF({}), 400], [F({}), 600]]],
});
// Which moves get a second angle: [label for the usual picture, other id, its label].
const ALT = { pretract: ["Side", "pretract@top", "From above"], deadbug: ["Side", "deadbug@top", "From above"], clam: ["Front", "clam@top", "From above"], squat: ["Side", "squat@front", "Front"], sit2stand: ["Side", "sit2stand@front", "Front"] };
Object.assign(CAP, {
"pretract@top": "From above: shoulder blades slide toward each other.",
"deadbug@top": "From above: one arm and the opposite leg reach out, then switch.",
"clam@top": "From above: hips and knees bent, feet in line with your back.",
"squat@front": "From the front: knees point the same way as your toes.",
"sit2stand@front": "From the front: knees stay over your feet as you stand.",
});
const VSEL = {}; // picked angle per move, for this visit
// v195: drawn flip-book pictures in img/x-<id>-<n>.webp. [width, height, frame order, ms per step, file name, frames to show when motion is off (1 = all four, or a list), own small picture, frame for the small picture]
// An order of one frame is a still picture: no movement and no pause button. Use it for holds.
const FB_PP = [[0, 1, 2, 3, 2, 1], [1100, 420, 420, 1100, 420, 420]];
const FLIP = {
  // Drawn people with arrows for the last 7 line-figure moves. [6] = 1: own small list picture, img/x-<name>-t.webp
  proneY: [640, 558, [0, 3], [1300, 1300], "proney7", 0, 1], proneT: [640, 630, [0, 3], [1300, 1300], "pronet7", 0, 1], proneI: [640, 713, [0, 1], [1500, 1500], "pronei10", 0, 1],
  chest: [600, 748, [0, 3], [1500, 2600], "chest7", 0, 1], stepup: [640, 640, [0, 1, 2, 3, 2, 1], [1300, 800, 700, 1300, 700, 800], "stepup7", 1, 1],
  sknee: [640, 544, [0, 1], [1200, 2600], "sknee8", 0, 1], sideer: [640, 317, [0, 1, 3, 2], [1300, 600, 1300, 600], "sideer8", [0, 1, 3, 2], 1],
  clam: [480, 314], sideab: [480, 314], slean: [480, 480], sdip: [480, 437], curlup: [480, 315],
  squat: [480, 430, null, null, "squat4"], bridge: [480, 313], bdrow: [480, 314], catcow: [480, 314],
  smarch: [480, 480, [0, 1, 2, 3], [600, 800, 600, 800], "smarch2"],
  // batch 2
  slegext: [480, 480], sarm: [480, 568, null, null, "sarm2"], scatcow: [480, 479], sit2stand: [480, 480, null, null, "sit2stand2"], wallpush: [480, 480],
  calf: [480, 447], bside: [480, 479], heelslide: [480, 354],
  spunch: [480, 480, [0, 1, 2, 3], [500, 700, 500, 700], "spunch2"],
  sroll: [480, 480, [0, 1, 2, 3], [800, 800, 800, 800], "sroll2"],
  // batch 3
  shand: [480, 479, [0, 1, 3, 1], [1100, 450, 2000, 450], "shand8"], ham: [480, 479], stoe: [480, 480], sheel: [480, 480], bback: [480, 480], shover: [480, 480],
  sankle: [480, 479, [0, 1, 2, 3], [800, 800, 800, 800]],
  bshift: [480, 480, [0, 1, 2, 3], [600, 1000, 600, 1000]],
  cmarch: [480, 480, [0, 1, 2, 3], [500, 700, 500, 700], "cmarch2"],
  bheel: [480, 400, [...Array(25).keys()], Array.from({ length: 25 }, (_, i) => i === 24 ? 1100 : i % 6 ? 170 : 700), "bheel10", [0, 3, 6, 9], 0, 12], // four steps along the counter, then back to the start
  // v196: daily stretch, in bed
  reach: [480, 314, [0, 1, 2, 3], [1000, 500, 1400, 500], "reach2"],
  kneechest: [480, 313, [0, 1, 2, 1], [900, 500, 1400, 500], "kneechest2"],
  kneerock: [480, 313, [0, 1, 2, 3], [700, 1000, 700, 1000]],
  // v204: the rest of the morning and night stretch
  neck: [480, 480, [0, 1, 2, 3], [800, 1600, 800, 1600]],
  twist: [480, 480, [0, 1, 2, 3], [800, 1600, 800, 1600]],
  sbend: [480, 480, [0, 1, 2, 3], [800, 900, 1600, 900]],
  fig4: [480, 480, [0, 1, 2, 3], [900, 800, 1400, 800], "fig4b"],
  sfold: [480, 480, [0, 1, 2, 3], [900, 800, 1600, 800]],
  pbreath: [480, 313, [0, 1, 2, 1], [1400, 1000, 1600, 1000], "pbreath5"],
  // v211: standing balance, body weight, kettlebell
  mountain: [480, 480, [0], [1000], "mountain8", 0, 0, 0], bstand: [480, 480], bone: [480, 480, [0, 1], [1500, 3000], "bone8", 0, 0, 1], btandem: [480, 480], lunge: [480, 480],
  pushup: [480, 313], plank: [480, 313], kbdead: [480, 480], kbgob: [480, 480],
  // v212: seated, split squat, more kettlebell, warrior
  spalm: [480, 480], sblade: [480, 480], spress: [480, 480], split: [480, 480], kbspress: [480, 480], warrior: [480, 480, [0], [1000], "warrior8", 0, 0, 0],
  kbrow: [480, 480, [0, 2, 3, 2], [900, 500, 900, 500]],
  kbcurl: [480, 480, [0, 1, 2, 1], [1200, 500, 1200, 500], "kbcurl8", [0, 1, 2], 0, 2],
  kbhold: [480, 480, [0], [1000], "kbhold8", 0, 0, 0],
  // v213: floor and bed core, counter push-up, step-up, swing, press, halo, band
  pretract: [480, 317], sideplank: [480, 317], cpush: [480, 480], kbpress: [480, 480, [0, 1, 2, 1], [1200, 550, 1200, 550], "kbpress9", [0, 1, 2], 0, 2], bdpull: [480, 480],
  deadbug: [480, 317, [0, 1], [1200, 1400], "deadbug3"],
  kbswing: [480, 480, [0, 1, 2, 3], [600, 400, 700, 400]],
  kbhalo: [480, 480, [0, 1, 2, 3], [800, 800, 800, 800]],
  // v215: band, yoga floor poses, seated cardio
  // Pain support: slow, distinct positions rather than in-between frames. A 1 at the end = show all four when motion is off
  quadset: [480, 480, [0, 3], [1500, 1500]], ptilt: [480, 480, [0, 1, 2, 3], [1300, 1300, 1300, 1300], null, 1], abset: [480, 480, [0, 3], [1500, 1500]], fglide: [480, 480, [0, 1, 2, 3], [1300, 1300, 1300, 1300], null, 1], thumbop: [480, 480, [0, 1, 2, 3], [1300, 1300, 1300, 1300], null, 1], wbend: [480, 480, [0, 3], [1500, 1500]], wflex: [480, 480, [0, 1, 2], [1400, 1400, 2600], null, [0, 1, 2], 0, 2], wext: [480, 480, [0, 1, 2], [1400, 1400, 2600], null, [0, 1, 2], 0, 2], mglide: [480, 480, [0, 1, 2, 3], [1800, 1800, 1800, 1800], null, 1], wside: [480, 480, [0, 3], [1500, 1500]], frot: [480, 480, [0, 1, 3, 1], [1100, 700, 1100, 700], "frot2"], chin: [480, 480, [0, 3], [1500, 1500]], nturn: [480, 480, [0, 3], [1500, 1500]], apump: [480, 480, [0, 3], [1500, 1500]], ainout: [480, 480, [0, 1, 3, 1], [1100, 700, 1100, 700]],
  bdpress: [480, 480], bdcurl: [480, 480, [0, 1, 2, 1], [1200, 550, 1200, 550], "bdcurl9", [0, 1, 2], 0, 2], bdleg: [480, 480, [0, 1], [1500, 1500], "bdleg9", 0, 0, 1], bdside: [480, 480, null, null, "bdside2"], wallang: [480, 480], wallslide: [480, 480], tabslide: [480, 480], pend: [480, 480, [...Array(13).keys(), 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1], Array(24).fill(85), "pend9", [0, 6, 12], 0, 0], isoer: [480, 480, [0], [1000], "isoer8", 0, 0, 0], bander: [480, 480], monster: [480, 480, [0, 1, 2, 3], [900, 700, 900, 700], "monster2", 1], wpass: [480, 480, [0, 1, 2, 3], [900, 900, 900, 900]],
  child: [480, 317], downdog: [480, 317, [0], [1000], "downdog8", 0, 0, 0], cobra: [480, 317, [0, 1, 2, 1], [1100, 450, 2000, 450], "cobra8", [0, 1, 2], 0, 2],
  cside: [480, 479, [0, 1], [900, 900]],
  cbox: [480, 480, [0, 1, 2, 3], [700, 500, 700, 500]],
  carms: [480, 480, [0, 1, 2, 3], [600, 600, 600, 600]],
  // v216: walks
  cwalk: [480, 480, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], Array(12).fill(120), "cwalk10", [0, 3, 6, 9], 0, 0],
  brisk: [480, 480, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], Array(12).fill(90), "brisk8", [0, 3, 6, 9], 0, 0],
  runwalk: [480, 480, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], Array(12).fill(70), "runwalk8", [0, 3, 6, 9], 0, 0],
};
const fbSrc = (id, n) => `img/x-${FLIP[id][4] || id}-${n}.webp`; // [4] = file name when redrawn
const fbN = (id) => [...new Set(FLIP[id][2] || [0, 1, 2, 3])].sort((a, b) => a - b); // the frames a move really uses
const fbSeq = (id) => { const f = FLIP[id]; return f[2] ? [f[2], f[3]] : FB_PP; };
function fbAt(id, ms) { const [q, d] = fbSeq(id), tot = d.reduce((a, b) => a + b, 0); let t = ms % tot, i = 0; while (t >= d[i]) { t -= d[i]; i++; } return q[i]; }
function fbHtml(id, fl, vw) {
  const f = FLIP[id], ar = `aspect-ratio:${f[0]} / ${f[1]}`;
  if (f[2] && f[2].length === 1) return `<figure class="fig fig-still" data-figl="${fl}"><img class="fb-one" src="${fbSrc(id, f[2][0])}" alt="${fl}" style="${ar}" decoding="async"><figcaption>${vw}${CAP[id] ? `<span class="fig-cap">${CAP[id]}</span>` : ""}</figcaption></figure>`;
  if (reduce()) {
    const pick = Array.isArray(f[5]) ? f[5] : f[5] ? [0, 1, 2, 3] : f[2] && f[2].length === 2 ? f[2] : f[2] ? [0, 1, 3] : [0, 3];
    return `<figure class="fig fig-steps" data-figl="${fl}" aria-label="${fl}">${pick.map((n, i) => `<div><img class="fb-one" src="${fbSrc(id, n)}" alt="" style="${ar}" decoding="async"><span>${i + 1}</span></div>`).join("")}<figcaption>${vw}${CAP[id] ? `<span class="fig-cap">${CAP[id]}</span> ` : ""}Steps 1 to ${pick.length}, then repeat.</figcaption></figure>`;
  }
  return `<figure class="fig" data-fb="${id}" data-figl="${fl}"><button type="button" class="fig-btn" aria-label="${fl ? fl + ". " : ""}Pause or play the how-to picture"><span class="fb-st" style="${ar}">${fbN(id).map((n) => `<img class="fb-f${n === fbSeq(id)[0][0] ? " on" : ""}" data-n="${n}" src="${fbSrc(id, n)}" alt="" decoding="sync">`).join("")}</span><span class="fig-st">Tap to pause</span></button>${vw}${CAP[id] ? `<figcaption class="fig-cap">${CAP[id]}</figcaption>` : ""}</figure>`;
}

const PROPS = {
  floor: "", floorF: "",
  chair: `<path class="fp" d="M62 125H102M64 125L60 72M65 125V151M99 125V151"/>`,
  chairA: `<path class="fp" d="M62 125H102M64 125L60 72M65 125V151M99 125V151M64 112H96M96 112V125"/>`,
  chairW: `<rect class="fw" x="40" y="20" width="8" height="131"/><path class="fp" d="M62 125H102M64 125L52 72M65 125V151M99 125V151"/>`,
  chairR: `<path class="fp" d="M118 125H160M158 125L162 72M121 125V151M157 125V151"/>`,
  chairF: `<path class="fp fb" d="M74 122V68H126V122"/><path class="fp" d="M68 125H132M73 125V151M127 125V151"/>`,
  counter: `<rect class="fc" x="122" y="90" width="70" height="61"/>`,
  counterL: `<rect class="fc" x="132" y="90" width="60" height="61"/>`,
  bal: `<rect class="fc" x="122" y="90" width="70" height="61"/><path class="fp" d="M38 125H74M40 125L36 72M41 125V151M72 125V151"/>`,
  balS: `<path class="fp" d="M126 151V88M126 125H160M158 125V151"/>`,
  balF: `<path class="fp fb" d="M64 96H136M66 96V151M134 96V151"/>`,
  railF: `<path class="fp fb" d="M58 96H142M60 96V151M140 96V151"/>`,
  wall: `<rect class="fw" x="140" y="18" width="10" height="133"/>`,
  bed: `<rect class="fc" x="12" y="122" width="176" height="11" rx="3"/><path class="fp" d="M18 133V151M182 133V151"/>`,
  mat: `<path class="fm" d="M16 151H184"/>`,
  matT: `<rect class="fmt" x="24" y="30" width="162" height="106" rx="6"/>`,
  bedT: `<rect class="fc" x="16" y="28" width="172" height="110" rx="6"/>`,
  stair: `<rect class="fc" x="112" y="132" width="76" height="19"/><path class="fp" d="M184 132V92M110 92H186"/>`,
  door: `<rect class="fw" x="118" y="18" width="8" height="133"/>`,
};

function ik(s, t, u, f, sign) {
  const dx = t[0] - s[0], dy = t[1] - s[1];
  let d = Math.hypot(dx, dy); d = Math.min(Math.max(d, 1), u + f - 0.01);
  const th = ang(dx, dy), al = Math.acos((u * u + d * d - f * f) / (2 * u * d)) / R;
  const up = th + sign * al, e = add(s, D(up), u);
  return [up, ang(t[0] - e[0], t[1] - e[1])];
}
function frame(P) { // torso geometry
  const t = P.t || 0, td = [Math.sin(t * R), -Math.cos(t * R)], pp = [Math.cos(t * R), Math.sin(t * R)];
  const nk = add(P.p, td, LT), sh = P.sh || [0, 0];
  if (P.v === "f") {
    const s0 = add(nk, td, -3);
    return { td, pp, nk, sa: [s0[0] + pp[0] * 11 + sh[0], s0[1] + pp[1] * 11 + sh[1]], sb: [s0[0] - pp[0] * 11 - sh[0], s0[1] - pp[1] * 11 + sh[1]], ha: add(P.p, pp, 6), hb: add(P.p, pp, -6) };
  }
  const s = add(nk, td, -3);
  return { td, pp, nk, sa: [s[0] + sh[0], s[1] + sh[1]], sb: [s[0] + sh[0], s[1] + sh[1]], ha: P.p, hb: P.p };
}
// Turn a key pose into plain numbers (angles), solving hand and foot targets.
function resolve(key, prev) {
  const [bn, o] = key, P = Object.assign({}, BASE[bn], o), f = frame(P), fr = P.v === "f";
  const mir = (x, far) => (fr && far ? -x : x);
  const out = { v: P.v, p: P.p.slice(), t: P.t || 0, h: P.h || 0, c: P.c || 0, sh: (P.sh || [0, 0]).slice(), q: P.q == null ? 1 : P.q, lf: P.lf || 1, mf: P.mf || 1, af: P.af || 1, bf: P.bf || 1 };
  [["a", "A", "ae", UA, FA, false, -1, 1], ["b", "B", "be", UA, FA, true, -1, -1], ["l", "L", "le", TH, SH, false, 1, 1], ["m", "M", "me", TH, SH, true, 1, -1]].forEach(([k, T, e, u, w, far, sd, fd]) => {
    const leg = k === "l" || k === "m", root = leg ? (far ? f.hb : f.ha) : (far ? f.sb : f.sa);
    let v;
    if (P[T]) { const sg = P[e] != null ? P[e] : fr ? fd : sd; v = ik(root, P[T], u, w, sg); if (leg) v.push(P[k + "3"] != null ? P[k + "3"] : (P[k] && P[k][2]) || 0); }
    else { const a = P[k] || [0, 0, 0]; v = [mir(a[0], far), mir(a[1], far)]; if (leg) v.push(a[2] || 0); }
    if (prev) { v[0] = unwrap(v[0], prev[k][0]); v[1] = unwrap(v[1], prev[k][1]); }
    out[k] = v;
  });
  return out;
}
function mix(A, B, t) {
  const o = { v: A.v, p: [lerp(A.p[0], B.p[0], t), lerp(A.p[1], B.p[1], t)], sh: [lerp(A.sh[0], B.sh[0], t), lerp(A.sh[1], B.sh[1], t)] };
  ["t", "h", "c", "q", "lf", "mf", "af", "bf"].forEach((k) => (o[k] = lerp(A[k], B[k], t)));
  ["a", "b", "l", "m"].forEach((k) => (o[k] = A[k].map((x, i) => lerp(x, B[k][i], t))));
  return o;
}
const pt = (p) => p[0].toFixed(1) + " " + p[1].toFixed(1);
function geom(P) {
  const f = frame(P), fr = P.v === "f", g = { f };
  g.head = add(f.nk, D(180 - (P.t + P.h)), LN);
  const arm = (s, a, k = 1) => { const e = add(s, D(a[0]), UA * k); return [s, e, add(e, D(a[1]), FA * k)]; };
  const leg = (hp, a, fs, far) => {
    const k = add(hp, D(a[0]), TH * fs), an = add(k, D(a[1]), SH);
    const toe = fr ? [an[0] + (far ? -6 : 6), an[1] + 1] : add(an, D(a[1] + 90 + a[2]), FT);
    return [hp, k, an, toe];
  };
  g.A = arm(f.sa, P.a, P.af || 1); g.B = arm(f.sb, P.b, P.bf || 1); g.L = leg(f.ha, P.l, P.lf, false); g.M = leg(f.hb, P.m, P.mf, true);
  return g;
}
function bodySvg(P, dyn) {
  const g = geom(P), f = g.f, fr = P.v === "f";
  const line = (pts, cls) => `<path class="${cls}" d="M${pts.map(pt).join("L")}"/>`;
  let torso;
  if (fr) torso = `<path class="ft" d="M${pt(f.sa)}L${pt(f.sb)}L${pt(f.hb)}L${pt(f.ha)}Z"/>`;
  else { const m = [(f.nk[0] + P.p[0]) / 2 - f.pp[0] * P.c, (f.nk[1] + P.p[1]) / 2 - f.pp[1] * P.c]; torso = `<path class="fs" d="M${pt(f.nk)}Q${pt(m)} ${pt(P.p)}"/>`; }
  const far = fr ? "fl" : "fl fz", near = "fl";
  const hm = [(g.A[2][0] + g.B[2][0]) / 2, (g.A[2][1] + g.B[2][1]) / 2];
  let back = "", front = "";
  (dyn || []).forEach((d) => {
    if (d === "ball") front += `<circle class="fq" cx="${g.A[2][0].toFixed(1)}" cy="${g.A[2][1].toFixed(1)}" r="${(5.5 * P.q).toFixed(1)}"/>`;
    if (d === "btl") [g.A[2], g.B[2]].forEach((h) => (front += `<rect class="fq" x="${(h[0] - 2.5).toFixed(1)}" y="${(h[1] - 9).toFixed(1)}" width="5" height="12" rx="2"/>`));
    if (d === "kbm" || d === "kba" || d === "kbu") {
      const h = d === "kba" ? g.A[2] : hm, up = d === "kbu";
      const cy = up ? h[1] - 8 : h[1] + 8;
      front += `<g class="fk"><circle cx="${h[0].toFixed(1)}" cy="${cy.toFixed(1)}" r="7"/><path d="M${(h[0] - 4).toFixed(1)} ${(cy + (up ? 5 : -5)).toFixed(1)}L${pt(h)}L${(h[0] + 4).toFixed(1)} ${(cy + (up ? 5 : -5)).toFixed(1)}"/></g>`;
    }
    if (d === "bandF") back += `<path class="fbd" d="M${pt(g.A[2])}L${pt(g.L[3])}M${pt(g.B[2])}L${pt(g.M[3])}"/>`;
    if (d === "band2") front += `<path class="fbd" d="M${pt(g.A[2])}L${pt(g.B[2])}"/>`;
    if (d === "bandB") back += `<path class="fbd" d="M${pt(g.A[2])}Q${pt([f.nk[0] - 18, f.nk[1] + 14])} ${pt(g.B[2])}"/>`;
    if (d === "bandK") front += `<path class="fbd" d="M${pt(add(g.L[0], [g.L[1][0] - g.L[0][0], g.L[1][1] - g.L[0][1]], 0.8))}L${pt(add(g.M[0], [g.M[1][0] - g.M[0][0], g.M[1][1] - g.M[0][1]], 0.8))}"/>`;
    if (d === "pillow") { const c = [(g.L[1][0] + g.M[1][0]) / 2, (g.L[1][1] + g.M[1][1]) / 2]; front += `<ellipse class="fq" cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" rx="${Math.max(3, Math.abs(g.L[1][0] - g.M[1][0]) / 2 - 3).toFixed(1)}" ry="6"/>`; }
    if (d === "blade") { const o = Math.min(1, Math.abs(P.sh[0]) / 4), x = f.nk[0] - 12, y = f.nk[1] - 7; if (o > 0.05) front += `<path class="fbd" style="opacity:${o.toFixed(2)}" d="M${(x - 7).toFixed(1)} ${(y - 3).toFixed(1)}l5 3l-5 3M${(x + 7).toFixed(1)} ${(y - 3).toFixed(1)}l-5 3l5 3"/>`; }
    if (d === "cane") front += `<path class="fcn" d="M${pt(g.A[2])}L${pt([g.A[2][0] + 6, 151])}M${pt(g.A[2])}l-6 0"/>`;
  });
  return back + line(g.M, far) + line(g.B, far) + torso + `<circle class="fh" cx="${g.head[0].toFixed(1)}" cy="${g.head[1].toFixed(1)}" r="8"/>` + line(g.L, near) + line(g.A, near) + front;
}

const cache = {};
function build(id) {
  if (cache[id]) return cache[id];
  const s = SPEC[id]; if (!s) return null;
  const keys = []; let prev = null;
  s[1].forEach(([k, hold]) => { const r = resolve(k, prev); keys.push([r, hold]); prev = r; });
  return (cache[id] = { props: s[0], keys, dyn: s[2] || [], rot: s[3] || 0 });
}
const TR = 1000;
function poseAt(B, ms) {
  const n = B.keys.length, seg = B.keys.map(([, h]) => h + TR), tot = seg.reduce((a, b) => a + b, 0);
  let t = ms % tot, i = 0;
  while (t >= seg[i]) { t -= seg[i]; i++; }
  const [A, hold] = B.keys[i], N = B.keys[(i + 1) % n][0];
  if (t < hold) return A;
  const x = (t - hold) / TR, e = x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
  return mix(A, N, e);
}
const reduce = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
function svg(id, P, cls) {
  const B = build(id);
  return `<svg class="${cls}" viewBox="0 0 200 160" role="img" aria-hidden="true">${B.rot || /T$/.test(B.props) ? "" : '<path class="fg" d="M6 151.5H194"/>'}${PROPS[B.props] || ""}<g class="fbody"${B.rot ? ` transform="rotate(${B.rot} 100 82)"` : ""}>${bodySvg(P, B.dyn)}</g></svg>`;
}
// Big animated figure for the exercise screen. Reduced motion shows the key poses side by side instead.
function html(base, label) {
  const al = ALT[base], id = (al && VSEL[base]) || base, B = build(id); if (!B && !FLIP[id]) return "";
  const fl = String(label || "").replace(/"/g, "&quot;");
  const vw = al ? `<div class="chips fig-vw" role="group" aria-label="Picture angle">${[[base, al[0]], [al[1], al[2]]].map(([v, l]) => `<button type="button" class="chip" data-figv="${v}" data-figb="${base}" aria-pressed="${v === id}">${l}</button>`).join("")}</div>` : "";
  if (FLIP[id]) return fbHtml(id, fl, vw);
  if (reduce()) {
    return `<figure class="fig fig-steps" data-figl="${fl}" aria-label="${fl}">${B.keys.slice(0, 4).map(([k], i) => `<div>${svg(id, k, "fig-svg")}<span>${i + 1}</span></div>`).join("")}<figcaption>${vw}${CAP[id] ? `<span class="fig-cap">${CAP[id]}</span> ` : ""}Steps 1 to ${Math.min(4, B.keys.length)}, then repeat.</figcaption></figure>`;
  }
  return `<figure class="fig" data-fig="${id}" data-figl="${fl}"><button type="button" class="fig-btn" aria-label="${fl ? fl + ". " : ""}Pause or play the how-to picture">${svg(id, B.keys[0][0], "fig-svg")}<span class="fig-st">Tap to pause</span></button>${vw}${CAP[id] ? `<figcaption class="fig-cap">${CAP[id]}</figcaption>` : ""}</figure>`;
}
if (typeof document !== "undefined" && document.addEventListener) document.addEventListener("click", (e) => {
  const b = e.target && e.target.closest && e.target.closest("[data-figv]"); if (!b) return;
  const base = b.dataset.figb, fg = b.closest("figure"); if (!fg || !ALT[base]) return;
  VSEL[base] = b.dataset.figv === base ? null : b.dataset.figv;
  const w = document.createElement("div"); w.innerHTML = html(base, fg.dataset.figl || ""); const nf = w.firstElementChild;
  fg.replaceWith(nf); const nb = nf.querySelector(`[data-figv="${b.dataset.figv}"]`); if (nb) nb.focus();
});
function thumb(id) { if (FLIP[id]) return `<img class="fig-th fb-th" src="${fbSrc(id, FLIP[id][6] ? "t" : FLIP[id][7] ?? 3)}" alt="" loading="lazy" decoding="async">`; const B = build(id); return B ? svg(id, B.keys[B.keys.length > 1 ? 1 : 0][0], "fig-th").replace('viewBox="0 0 200 160"', 'viewBox="20 14 164 140"') : ""; }
const live = {}; let raf = 0; // one clock per exercise, so a re-render doesn't restart the picture
function tick(now) {
  raf = 0; let any = false;
  document.querySelectorAll("figure[data-fig]").forEach((fg) => {
    const id = fg.dataset.fig, B = build(id); if (!B) return;
    const st = live[id] || (live[id] = { t0: now, paused: false, at: 0 });
    const fresh = !fg._w; if (fresh) { fg._w = 1; wire(fg, st); }
    any = true; if (st.paused && !fresh) return;
    if (!st.paused) st.at = now - st.t0;
    const g = fg.querySelector(".fbody"); if (g) g.innerHTML = bodySvg(poseAt(B, st.at), B.dyn);
  });
  document.querySelectorAll("figure[data-fb]").forEach((fg) => {
    const id = fg.dataset.fb; if (!FLIP[id]) return;
    const st = live["fb:" + id] || (live["fb:" + id] = { t0: now, paused: false, at: 0 });
    const fresh = !fg._w; if (fresh) { fg._w = 1; wire(fg, st); }
    any = true; if (st.paused && fg._n) return;
    if (!st.paused) st.at = now - st.t0;
    const n = String(fbAt(id, st.at));
    // Keep the picture on screen until the next one is loaded, and decode it in step (decoding="sync"), or the card blinks empty.
    const nx = fg._n !== n && fg.querySelector(`.fb-f[data-n="${n}"]`);
    if (nx && nx.complete) { fg._n = n; fg.querySelectorAll(".fb-f").forEach((im) => im.classList.toggle("on", im.dataset.n === n)); }
  });
  if (any) raf = requestAnimationFrame(tick);
}
function wire(fg, st) {
  const b = fg.querySelector(".fig-btn"); if (!b) return;
  const show = () => { b.querySelector(".fig-st").textContent = st.paused ? "Paused. Tap to play" : "Tap to pause"; fg.classList.toggle("paused", st.paused); b.setAttribute("aria-pressed", String(st.paused)); };
  show();
  b.onclick = () => { st.paused = !st.paused; if (!st.paused) st.t0 = performance.now() - st.at; show(); };
}
function start() { if (!raf && document.querySelector("figure[data-fig],figure[data-fb]")) raf = requestAnimationFrame(tick); }
if (typeof MutationObserver !== "undefined") new MutationObserver(() => start()).observe(document.documentElement, { childList: true, subtree: true });
document.addEventListener("visibilitychange", () => { if (!document.hidden) start(); });
return { html, thumb, start, cap: (id) => CAP[id] || "", has: (id) => !!SPEC[id] || !!FLIP[id], flips: () => Object.keys(FLIP), fbSrc, chk: (k) => CHKFIG[k], ids: () => Object.keys(SPEC).filter((k) => !k.includes("@")), alts: () => Object.keys(SPEC).filter((k) => k.includes("@")), build, poseAt, svg };
})();
