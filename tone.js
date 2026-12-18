/* Spare Brain reference note (v324). One quiet sine note, only when tapped.
   No microphone, no recording, no scoring. Stops on Stop, on leaving the guide, and when the app is hidden. */
(() => {
  const NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  const SAY = { "C#": "C sharp", "D#": "D sharp", "F#": "F sharp", "G#": "G sharp", "A#": "A sharp" };
  const LO = 36, HI = 84; /* C2 to C6 */
  let midi = 60, ctx = null, cur = null, timer = 0;
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const name = (m) => NAMES[m % 12] + (Math.floor(m / 12) - 1);
  const spoken = (m) => (SAY[NAMES[m % 12]] || NAMES[m % 12]) + " " + (Math.floor(m / 12) - 1);

  function stop() {
    clearTimeout(timer);
    if (cur) {
      const { o, g } = cur; cur = null;
      try { const t = ctx.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + 0.08); o.stop(t + 0.1); } catch (e) { /* already stopped */ }
    }
    paint(false);
  }
  function play() {
    stop();
    try { window.NMHush?.(); } catch (e) { /* read-aloud may not exist */ }
    if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ctx = new AC(); }
    if (ctx.state === "suspended") ctx.resume();
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
    o.type = "sine"; o.frequency.value = hz(midi);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.12, t + 0.15); g.gain.setValueAtTime(0.12, t + 1.7); g.gain.linearRampToValueAtTime(0, t + 2.2);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 2.3);
    cur = { o, g }; o.onended = () => { if (cur && cur.o === o) { cur = null; paint(false); } };
    paint(true);
  }
  function paint(on) {
    const w = document.getElementById("tone-box"); if (!w) return;
    w.querySelector(".tone-n").textContent = name(midi);
    w.querySelector(".tone-live").textContent = on ? "Playing " + spoken(midi) : "Note: " + spoken(midi);
    w.querySelector("[data-tone=play]").textContent = on ? "Replay" : "Play note";
    w.querySelector("[data-tone=lo]").disabled = midi <= LO;
    w.querySelector("[data-tone=hi]").disabled = midi >= HI;
    w.dataset.on = on ? "1" : "0";
  }
  function html() {
    return `<aside class="box tone-box" id="tone-box" data-on="0" aria-label="Reference note">
      <p class="bx-h">Reference note</p>
      <p class="sm">Tap Play to hear one quiet note, then hum or sing it. It plays only when you tap. Turn your phone volume down first if you like.</p>
      <p class="tone-n" aria-hidden="true">${name(midi)}</p>
      <p class="tone-live sm" role="status" aria-live="polite">Note: ${spoken(midi)}</p>
      <div class="cta-row tone-row">
        <button class="btn primary" type="button" data-tone="play">Play note</button>
        <button class="btn ghost" type="button" data-tone="lo" aria-label="Lower note">Lower</button>
        <button class="btn ghost" type="button" data-tone="hi" aria-label="Higher note">Higher</button>
        <button class="btn ghost" type="button" data-tone="stop">Stop</button>
      </div>
      <p class="muted fine">This note only shows a pitch. It doesn't teach technique, listen to you, or check your voice. Nothing is recorded.</p>
    </aside>`;
  }
  document.addEventListener("click", (e) => {
    if (e.target.closest(".st-say, #g-say")) { stop(); return; } /* read-aloud starts: note stops */
    const b = e.target.closest("[data-tone]"); if (!b) return;
    const k = b.dataset.tone;
    if (k === "play") play();
    else if (k === "stop") stop();
    else if (k === "lo" || k === "hi") { midi = Math.max(LO, Math.min(HI, midi + (k === "lo" ? -1 : 1))); play(); }
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });
  window.addEventListener("pagehide", stop);
  window.NMTone = { html, stop, playing: () => !!cur, note: () => name(midi) };
})();
