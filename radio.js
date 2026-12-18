/* v220: Pocket radio stations. Soft lo-fi made live with Web Audio: no audio files, no licenses, works offline.
   Stations: hop (lo-fi beats), vapor (slow wobbly pads), rock (soft lo-fi rock), jazz (late-night jazz).
   NMRadio(getCtx) -> { play(st), stop(), on(), st(), setVol(v), songs(opt), skip(), songOpt(o), songNow() } */
window.NMRadio = function (getCtx) {
"use strict";
let ac = null, out = null, lp = null, crk = null, timer = 0, next = 0, step = 0, bar = 0, cur = null, vol = 0.5, NB = null, wob = null;
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
const ST = {
  hop: { bpm: 78, sw: 0.18, ch: [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59]] },
  vapor: { bpm: 64, sw: 0, ch: [[49, 53, 56, 60], [48, 51, 55, 58], [46, 49, 53, 56], [44, 48, 51, 55]] },
  rock: { bpm: 92, sw: 0, ch: [[48, 55, 60, 64], [43, 50, 55, 59], [45, 52, 57, 60], [41, 48, 53, 57]] },
  jazz: { bpm: 84, sw: 0.22, ch: [[50, 53, 57, 60, 64], [43, 47, 53, 57, 64], [48, 52, 55, 59, 62], [45, 49, 55, 58, 61]] },
};
function noise() { if (NB) return NB; const n = ac.sampleRate * 2, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return (NB = b); }
function env(g, t, a, peak, len) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + len); }
function tone(f, t, len, peak, type, cut, a = 0.01, det = 0) {
  const o = ac.createOscillator(), g = ac.createGain(), fl = ac.createBiquadFilter();
  o.type = type; o.frequency.value = f; o.detune.value = det; if (wob && cur === "vapor") wob.connect(o.detune);
  fl.type = "lowpass"; fl.frequency.value = cut; o.connect(fl).connect(g).connect(lp); env(g, t, a, peak, len); o.start(t); o.stop(t + len + 0.05);
}
function hit(t, kind) {
  if (kind === "kick") { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.14); o.connect(g).connect(lp); env(g, t, 0.005, 0.55, 0.22); o.start(t); o.stop(t + 0.3); return; }
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise();
  const P = { snare: ["bandpass", 1800, 0.2, 0.16], brush: ["lowpass", 2600, 0.08, 0.28], hat: ["highpass", 7000, 0.045, 0.04], ride: ["highpass", 5000, 0.035, 0.32] }[kind];
  f.type = P[0]; f.frequency.value = P[1]; s.connect(f).connect(g).connect(lp); env(g, t, 0.003, P[2], P[3]); s.start(t, Math.random()); s.stop(t + P[3] + 0.05);
}
function keys(ch, t, len, peak) { ch.forEach((m, i) => { tone(mtof(m + 12), t + i * 0.012, len, peak, "sine", 2200, 0.02); tone(mtof(m + 12), t + i * 0.012, len * 0.6, peak * 0.35, "triangle", 1600, 0.02, 6); }); }
function sched(t, dur) {
  const S = ST[cur], c = S.ch[bar % 4], s = step, sw = (s % 4 === 2) ? S.sw * dur * 2 : 0, tt = t + sw;
  if (cur === "hop") {
    if (s === 0 || s === 7 || s === 10) hit(tt, "kick"); if (s === 4 || s === 12) hit(tt, "snare"); if (s % 2 === 0) hit(tt, "hat");
    if (s === 0) keys(c, tt, dur * 14, 0.05); if (s === 0 || s === 10) tone(mtof(c[0] - 12), tt, dur * 5, 0.22, "sine", 400);
  } else if (cur === "vapor") {
    if (s === 0 && bar % 2 === 0) c.forEach((m) => { tone(mtof(m), t, dur * 30, 0.035, "sawtooth", 900, 0.9, -9); tone(mtof(m), t, dur * 30, 0.035, "sawtooth", 900, 0.9, 9); });
    if (s === 0 || s === 8) hit(t, "kick"); if (s === 4 || s === 12) hit(t, "brush");
    if (s === 0 || s === 8) tone(mtof(c[0] - 12), t, dur * 7, 0.2, "sine", 300);
    if (s === 6 || s === 14) tone(mtof(c[2 + (bar % 2)] + 12), t, dur * 4, 0.03, "triangle", 1800, 0.05);
  } else if (cur === "rock") {
    if (s === 0 || s === 8 || s === 10) hit(t, "kick"); if (s === 4 || s === 12) hit(t, "snare"); if (s % 2 === 0) hit(t, "hat");
    if (s % 2 === 0) c.slice(0, 3).forEach((m, i) => tone(mtof(m), t + i * 0.008, dur * 1.8, s % 4 === 0 ? 0.05 : 0.03, "sawtooth", 1300, 0.004));
    if (s % 2 === 0) tone(mtof(c[0] - 12), t, dur * 1.8, 0.18, "triangle", 500);
  } else {
    if ([0, 4, 6, 8, 12, 14].includes(s)) hit(tt, "ride"); if (s === 4 || s === 12) hit(tt, "brush");
    if (s % 4 === 0) { const w = [c[0], c[0] + 4, c[0] + 7, c[0] + 5][s / 4]; tone(mtof(w - 12), t, dur * 3.6, 0.2, "triangle", 600); }
    if (s === 2 || s === 11) keys(c.slice(1), tt, dur * 5, 0.04);
  }
}
function loop() {
  const S = ST[cur]; if (!S) return; const dur = 60 / S.bpm / 4;
  while (next < ac.currentTime + 0.25) { sched(next, dur); next += dur; step = (step + 1) % 16; if (step === 0) bar++; }
}
function crackle() { // quiet vinyl dust
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise(); s.loop = true; f.type = "highpass"; f.frequency.value = 3000; g.gain.value = 0.012; s.connect(f).connect(g).connect(out); s.start(); return s;
}
function play(st) {
  ac = getCtx(); if (!ac || !ST[st]) return; stop(); cur = st;
  out = ac.createGain(); out.gain.value = 0.0001; out.gain.linearRampToValueAtTime(vol * 0.9, ac.currentTime + 1.2); out.connect(ac.destination);
  lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = st === "vapor" ? 2600 : 4200; lp.connect(out);
  { const o = ac.createOscillator(), wg = ac.createGain(); o.frequency.value = 0.35; wg.gain.value = 9; o.connect(wg); o.start(); wob = wg; wob._src = o; }
  crk = crackle(); next = ac.currentTime + 0.1; step = 0; bar = 0; timer = setInterval(loop, 90); loop();
}
function stop() {
  clearInterval(timer); timer = 0;
  if (out) { const o = out; try { o.gain.cancelScheduledValues(ac.currentTime); o.gain.setValueAtTime(o.gain.value, ac.currentTime); o.gain.linearRampToValueAtTime(0.0001, ac.currentTime + 0.4); } catch (e) {} setTimeout(() => { try { o.disconnect(); } catch (e) {} }, 600); }
  try { crk && crk.stop(); } catch (e) {} try { wob && wob._src && wob._src.stop(); } catch (e) {}
  sg = null;
  out = null; crk = null; wob = null; cur = null;
}
/* v325: seasonal songs. Finite tracks written for this app (original melodies, no samples), played with the same soft synth palette.
   Melody tokens "offset.len": semitones above the track root, length in 16th notes ("-" is a rest). Chords "root:quality", one per bar. */
const Q = { M: [0, 4, 7], m: [0, 3, 7], M7: [0, 4, 7, 11], m7: [0, 3, 7, 10], 7: [0, 4, 7, 10] };
const TRACKS = [
  { id: "frost", t: "Frost on the Window", s: "winter", bpm: 92, bpb: 3, sw: 0, root: 62, lead: "bell", comp: "waltz", bass: "waltz", drum: "", cut: 3600,
    sec: { i: ["0:M 7:M", "-.24"], a: ["0:M 9:m 5:M 7:M 0:M 9:m 2:m7 7:M", "7.4 12.4 11.2 9.2 7.6 4.2 2.4 2.4 5.4 9.4 7.8 -.4 7.4 12.4 14.2 12.2 11.4 9.4 7.4 5.4 4.4 2.4 4.4 2.4 -.4"],
      b: ["5:M 7:M 4:m 9:m 5:M 7:M 0:M 0:M", "14.6 12.2 9.4 11.6 9.2 7.4 4.4 7.4 11.4 9.8 7.4 7.4 9.4 12.4 14.6 12.2 11.4 12.12 -.8 9.2 11.2"], o: ["0:M 0:M", "12.12 -.12"] } },
  { id: "puddle", t: "Puddle Hop", s: "spring", bpm: 108, bpb: 4, sw: 0, root: 65, lead: "pluck", comp: "stab", bass: "bounce", drum: "light", cut: 4200,
    sec: { i: ["0:M 7:M", "-.32"], a: ["0:M 7:M 9:m 5:M 0:M 7:M 5:M 7:M", "0.2 4.2 7.2 4.2 9.4 7.4 7.2 9.2 7.4 4.4 2.4 2.2 4.2 5.2 4.2 2.4 -.4 5.6 2.2 0.8 0.2 4.2 7.2 12.2 9.4 7.4 14.4 12.2 9.2 7.8 5.2 9.2 12.4 9.4 7.4 11.4 7.4 -.8"],
      b: ["5:M 7:M 4:m 9:m 5:M 7:M 0:M 0:M", "9.8 5.8 7.8 11.8 16.8 11.8 9.12 -.4 9.4 12.4 14.4 12.4 11.4 7.4 14.8 12.16 -.12 7.2 9.2"], o: ["0:M 0:M", "12.4 7.4 4.4 0.4 0.16"] } },
  { id: "porch", t: "Porch Fan", s: "summer", bpm: 82, bpb: 4, sw: 0.2, root: 57, lead: "flute", comp: "rhodes", bass: "round", drum: "shaker", cut: 3800,
    sec: { i: ["0:m7 5:7", "-.32"], a: ["0:m7 5:7 0:m7 5:7 8:M7 7:7 0:m7 0:m7", "-.4 12.4 10.2 7.6 9.6 7.2 5.8 -.4 12.2 15.2 14.4 12.4 9.12 -.4 15.4 12.4 7.8 14.4 11.4 7.8 12.8 7.4 10.4 12.12 -.4"],
      b: ["5:m7 10:7 3:M7 8:M7 5:m7 7:7 0:m7 0:m7", "17.6 15.2 12.8 14.4 10.4 5.8 7.4 10.4 14.8 12.12 -.4 17.4 15.4 12.4 10.4 11.8 14.8 12.16 -.16"], o: ["0:m7 0:m7", "19.8 12.8 12.16"] } },
  { id: "leaf", t: "Leaf Pile", s: "autumn", bpm: 72, bpb: 4, sw: 0.12, root: 64, lead: "sq", comp: "pad", bass: "walk", drum: "brush", cut: 3000,
    sec: { i: ["0:m 8:M", "-.32"], a: ["0:m 8:M 3:M 10:M 0:m 8:M 5:m7 7:7", "7.6 10.2 12.4 10.4 8.8 7.8 7.4 10.4 15.4 14.4 14.8 12.4 -.4 7.4 12.4 15.6 14.2 12.8 15.4 12.4 12.4 10.4 7.4 5.4 7.4 11.4 14.8"],
      b: ["5:m7 10:M 3:M 8:M 5:m7 7:7 0:m 0:m", "17.6 15.2 12.8 14.8 10.8 15.4 14.4 10.8 12.12 -.4 12.4 15.4 17.4 19.4 14.8 11.8 12.16 -.16"], o: ["8:M 0:m", "15.8 14.8 12.16"] } },
];
const FORM = ["i", "a", "a2", "b", "a", "o"];
function parseT(T) { /* returns bars [{ch, notes:[[step, off, len]]}] for the whole song */
  const bars = [], spb = T.bpb * 4;
  FORM.forEach((k) => { const [cs, ms] = T.sec[k.replace("2", "")], ch = cs.split(" ").map((c) => { const [r, q] = c.split(":"); return Q[q].map((x) => x + +r); }), b0 = bars.length;
    ch.forEach((c) => bars.push({ ch: c, n: [], v: k }));
    let at = 0; ms.split(" ").forEach((tok) => { const [o, l] = tok.split("."), len = +l; if (o !== "-") { const bi = b0 + Math.floor(at / spb); if (bars[bi]) bars[bi].n.push([at % spb, +o, len]); } at += len; }); });
  return bars;
}
function lead(T, f, t, len, two) {
  const pk = two ? 0.035 : 0.06;
  if (T.lead === "bell") { tone(f, t, Math.max(len, 0.9), pk * 1.4, "sine", 5000, 0.004); tone(f * 3, t, 0.35, pk * 0.25, "sine", 6000, 0.002); }
  else if (T.lead === "pluck") { tone(f, t, Math.min(len, 0.5), pk * 1.2, "triangle", 3000, 0.004); tone(f * 2, t, 0.12, pk * 0.25, "sine", 4000, 0.002); }
  else if (T.lead === "flute") { const o = ac.createOscillator(), g = ac.createGain(), v = ac.createOscillator(), vg = ac.createGain(); o.type = "sine"; o.frequency.value = f; v.frequency.value = 5; vg.gain.value = f * 0.006; v.connect(vg).connect(o.frequency); o.connect(g).connect(lp); env(g, t, 0.06, pk * 1.1, len + 0.15); o.start(t); v.start(t); o.stop(t + len + 0.25); v.stop(t + len + 0.25); }
  else { tone(f, t, len + 0.1, pk * 0.55, "square", 1100, 0.03); tone(f, t, len + 0.1, pk * 0.5, "sine", 2000, 0.03); }
}
function songBar(T, bar, t, dur, last) {
  const spb = T.bpb * 4, c = bar.ch, bt = (st) => t + st * dur + ((st % 4 === 2) ? T.sw * dur * 2 : 0), R = T.root, full = bar.v === "a2" || bar.v === "b";
  bar.n.forEach(([st, o, l]) => { const f = mtof(R + o); lead(T, f, bt(st), l * dur, false); if (bar.v === "a2") lead(T, f / 2, bt(st), l * dur, true); });
  const B = (m) => mtof(R - 24 + (m % 12)), bassT = T.bass;
  if (last) { c.forEach((m, i) => tone(mtof(R - 12 + m), t + i * 0.09, spb * dur * 2.2, 0.045, "sine", 2400, 0.02)); tone(B(c[0]), t, spb * dur * 2.2, 0.16, "sine", 400); return; }
  if (bassT === "waltz") { tone(B(c[0]), t, dur * 4, 0.18, "sine", 400); }
  else if (bassT === "bounce") { [[0, 0], [6, 2], [8, 0], [14, 1]].forEach(([st, i]) => tone(B(c[i]), bt(st), dur * 2, 0.17, "triangle", 500)); }
  else if (bassT === "round") { tone(B(c[0]), t, dur * 6, 0.2, "sine", 350); tone(B(c[2]), bt(10), dur * 4, 0.15, "sine", 350); }
  else { [c[0], c[1], c[2], c[0] + 11].forEach((m, i) => tone(B(m), t + i * 4 * dur, dur * 3.6, 0.17, "triangle", 550)); }
  if (T.comp === "waltz") [4, 8].forEach((st) => c.forEach((m, i) => tone(mtof(R - 12 + m), t + st * dur + i * 0.01, dur * 3, 0.022, "triangle", 2000, 0.006)));
  else if (T.comp === "stab") [2, 6, 10, 14].forEach((st) => c.forEach((m) => tone(mtof(R - 12 + m), bt(st), dur * 1.2, full ? 0.02 : 0.014, "triangle", 2200, 0.004)));
  else if (T.comp === "rhodes") { keys(c.map((m) => R - 24 + m), bt(0), dur * 7, 0.035); if (full) keys(c.slice(1).map((m) => R - 24 + m), bt(10), dur * 4, 0.025); }
  else c.forEach((m) => { tone(mtof(R - 12 + m), t, spb * dur * 1.05, 0.022, "sawtooth", 800, 0.6, -8); tone(mtof(R - 12 + m), t, spb * dur * 1.05, 0.022, "sawtooth", 800, 0.6, 8); });
  if (bar.v === "i" || !T.drum) return;
  for (let st = 0; st < spb; st++) {
    if (T.drum === "light") { if (st === 0 || st === 8) hit(bt(st), "kick"); if (full && (st === 4 || st === 12)) hit(bt(st), "brush"); if (st % 2 === 0) hit(bt(st), "hat"); }
    else if (T.drum === "shaker") { if (st === 0 || st === 10) hit(bt(st), "kick"); if (st === 4 || st === 12) hit(bt(st), "snare"); if (full && st % 2 === 1) hit(bt(st), "hat"); }
    else { if (st === 0) hit(bt(st), "kick"); if (st === 4 || st === 12) hit(bt(st), "brush"); if (full && (st === 6 || st === 14)) hit(bt(st), "ride"); }
  }
}
/* Radio creature: 1-2 seconds of made-up syllables. A buzzy tone through two vowel filters. No words, no recordings. */
const VOW = [[730, 1090], [530, 1840], [300, 2250], [570, 840], [350, 900], [660, 1700]];
const PAT = [(i, n) => 1 + i / n * 0.35, (i, n) => 1.3 - i / n * 0.35, (i) => 1 + (i % 2) * 0.22, (i, n) => 1 + Math.sin(i / n * Math.PI) * 0.3];
function babble(t, dst) {
  const pat = PAT[Math.floor(Math.random() * PAT.length)], n = 5 + Math.floor(Math.random() * 4), f0 = 300 + Math.random() * 160, g = ac.createGain(); g.gain.value = 0.55; g.connect(dst); let at = t;
  for (let i = 0; i < n; i++) {
    const len = 0.08 + Math.random() * 0.07, [f1, f2] = VOW[Math.floor(Math.random() * VOW.length)], o = ac.createOscillator(), e = ac.createGain(), a = ac.createBiquadFilter(), b = ac.createBiquadFilter(), m = ac.createGain();
    o.type = "sawtooth"; const p = f0 * pat(i, n); o.frequency.setValueAtTime(p, at); o.frequency.linearRampToValueAtTime(p * (1 + (Math.random() - 0.5) * 0.16), at + len);
    a.type = b.type = "bandpass"; a.frequency.value = f1; b.frequency.value = f2; a.Q.value = 7; b.Q.value = 9; m.gain.value = 0.6;
    o.connect(a).connect(e); o.connect(b).connect(m).connect(e); e.connect(g); env(e, at, 0.015, 0.5, len); o.start(at); o.stop(at + len + 0.05); at += len + 0.03 + Math.random() * 0.03;
  }
  return at - t;
}
let sg = null; /* song state: { T, ev, i, end, tg, opt, phase, at } */
function trackBy(id) { return TRACKS.find((x) => x.id === id) || TRACKS[0]; }
function startTrack(T, t0) {
  const bars = parseT(T), dur = 60 / T.bpm / 4, bd = T.bpb * 4 * dur, ev = [];
  lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = T.cut; const tg = ac.createGain(); tg.gain.setValueAtTime(0.0001, t0); tg.gain.linearRampToValueAtTime(1, t0 + 0.8); lp.connect(tg).connect(out);
  bars.forEach((b, i) => ev.push([t0 + i * bd, i, b, i === bars.length - 1]));
  sg.T = T; sg.ev = ev; sg.i = 0; sg.bd = bd; sg.dur = dur; sg.tg = tg; sg.lp = lp; sg.end = t0 + bars.length * bd + bd * 1.3; sg.phase = "play"; sg.opt.on && sg.opt.on(T);
}
function dropTrack(fade) { if (!sg || !sg.tg) return; const g = sg.tg, now = ac.currentTime; try { g.gain.cancelScheduledValues(now); g.gain.setValueAtTime(g.gain.value, now); g.gain.linearRampToValueAtTime(0.0001, now + fade); } catch (e) {} setTimeout(() => { try { g.disconnect(); } catch (e) {} }, fade * 1000 + 300); sg.tg = null; sg.ev = []; }
function nextId(cur) { const k = TRACKS.findIndex((x) => x.id === cur); return TRACKS[(k + 1) % TRACKS.length].id; }
function firstId() { const o = sg.opt; return o.trk === "auto" ? (TRACKS.find((x) => x.s === o.seas()) || TRACKS[0]).id : trackBy(o.trk).id; }
function songLoop() {
  if (!sg || !ac) return; const now = ac.currentTime, look = document.hidden ? 1.6 : 0.3;
  if (sg.phase === "play") {
    while (sg.i < sg.ev.length && sg.ev[sg.i][0] < now + look) { const [t, , b, last] = sg.ev[sg.i++]; if (t > now - 0.08) songBar(sg.T, b, t, sg.dur, last); /* skip anything too late: no catch-up bursts */ }
    if (now > sg.end) { const o = sg.opt, cur = sg.T.id; dropTrack(0.6);
      if (!o.rot) { sg.nx = o.trk === "auto" ? firstId() : cur; sg.phase = "gap"; sg.at = now + 1.4; }
      else { sg.nx = nextId(cur); if (o.dj && Math.random() < 0.5 && sg.dj) { sg.phase = "dj"; sg.at = now + 0.5 + babble(now + 0.5, sg.dj) + 0.5; } else { sg.phase = "gap"; sg.at = now + 1.4; } } }
  } else if (now > sg.at) startTrack(trackBy(sg.nx), now + 0.15);
}
function songs(opt) {
  ac = getCtx(); if (!ac) return; stop(); cur = "songs"; sg = { opt: Object.assign({ trk: "auto", rot: false, dj: false, seas: () => "winter" }, opt) };
  out = ac.createGain(); out.gain.value = 0.0001; out.gain.linearRampToValueAtTime(vol * 0.9, ac.currentTime + 1.2); out.connect(ac.destination);
  const dj = ac.createGain(); dj.gain.value = 0.9; dj.connect(out); sg.dj = dj; /* the creature shares the radio volume and sits under the music */
  crk = crackle(); startTrack(trackBy(firstId()), ac.currentTime + 0.15); timer = setInterval(songLoop, 120); songLoop();
}
function skip() { if (!sg || !ac || cur !== "songs") return; const id = sg.phase === "play" ? nextId(sg.T.id) : sg.nx; dropTrack(0.5); startTrack(trackBy(id), ac.currentTime + 0.55); }
function songOpt(o) { if (sg) Object.assign(sg.opt, o); }
function songNow() { return sg && cur === "songs" && sg.T ? sg.T : null; }
function setVol(v) { vol = Math.max(0, Math.min(1, +v || 0)); if (out && ac) out.gain.setTargetAtTime(vol * 0.9, ac.currentTime, 0.1); }
return { play, stop, setVol, on: () => !!cur, st: () => cur, songs, skip, songOpt, songNow, TRACKS,
  _all: (id, t0 = 0) => { ac = getCtx(); out = ac.createGain(); out.gain.value = vol * 0.9; out.connect(ac.destination); sg = { opt: {} }; const T = trackBy(id); startTrack(T, t0); sg.tg.gain.cancelScheduledValues(0); sg.tg.gain.value = 1; sg.ev.forEach(([t, , b, l]) => songBar(T, b, t, sg.dur, l)); return sg.end; },
  _end: () => { if (sg && sg.phase === "play") sg.end = 0; },
  _bab: (t) => { ac = getCtx(); const g = ac.createGain(); g.gain.value = 0.9 * vol * 0.9; g.connect(ac.destination); return babble(t, g); } };
};
