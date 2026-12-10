/* v220: Pocket radio stations. Soft lo-fi made live with Web Audio: no audio files, no licenses, works offline.
   Stations: hop (lo-fi beats), vapor (slow wobbly pads), rock (soft lo-fi rock), jazz (late-night jazz).
   NMRadio(getCtx) -> { play(st), stop(), on(), st(), setVol(v) } */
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
  out = null; crk = null; wob = null; cur = null;
}
function setVol(v) { vol = Math.max(0, Math.min(1, +v || 0)); if (out && ac) out.gain.setTargetAtTime(vol * 0.9, ac.currentTime, 0.1); }
return { play, stop, setVol, on: () => !!cur, st: () => cur };
};
