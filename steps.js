/* v219: Movement. Steps typed in from the phone's own counter, a walk mode that counts while this screen is open,
   stand-ups, and active minutes (for wheelchairs, seated moves, or when steps undercount). Your own goal from your
   own recent days, a lighter one on low-energy days, and a gentle pacing note on big days. No streaks.
   Browsers stop the motion sensor when the screen is off or the app is in the background, so walk mode only counts
   while this screen is open. Saved on this phone only. Not medical advice. */
window.NMSteps = function (H) {
"use strict";
const { $, $$, esc, isoOff, save, toast } = H;
const S = () => H.S();
const MV = () => { const s = (S().mv ||= {}); s.d ||= {}; if (s.sens == null) s.sens = 0; return s; };
const DAYS_KEEP = 400;
let from = "health", dOff = 0, walk = null, wl = null;
const dayIso = () => isoOff(dOff);
const rec = (d, mk) => { const D = MV().d; if (!D[d] && mk) D[d] = {}; return D[d] || {}; };
const fmt = (n) => Math.round(n).toLocaleString();
const stepsOf = (r) => r.n != null ? r.n : (r.w || 0); // typed phone count already includes pocket steps, so it wins
const has = (r) => r && (r.n != null || r.w || r.su || r.am);
function prune() { const D = MV().d, ks = Object.keys(D).sort(); while (ks.length > DAYS_KEEP) delete D[ks.shift()]; }

// ---- your own goal ----
function base(d) { // average steps over the 14 days before d, days with a number only
  const v = []; for (let i = 1; i <= 14; i++) { const x = new Date(d + "T12:00"); x.setDate(x.getDate() - i); const r = MV().d[x.toLocaleDateString("en-CA")]; if (r && stepsOf(r) > 0) v.push(stepsOf(r)); }
  return v.length >= 3 ? v.reduce((a, b) => a + b, 0) / v.length : 0;
}
function lowDay(d) { // check-in said wiped out, or a crash or flare got logged today
  if (d !== isoOff(0)) return false;
  const sr = S().lastSitrep; if (sr && sr.fuel === 1 && Date.now() - (sr.at || 0) < 16 * 36e5) return true;
  return (S().trk?.log || []).some((e) => e.d === d && (e.k === "crash" || e.k === "flare"));
}
const r50 = (n) => Math.max(50, Math.round(n / 50) * 50);
function goal(d) { const b = base(d); if (!b) return null; return lowDay(d) ? { n: r50(b * 0.7), low: 1, b } : { n: r50(b * 1.05), b }; }
function note(d) {
  const g = goal(d), n = stepsOf(rec(d)); if (!g) return "";
  if (n > g.b * 1.5 && n > 1000) return "Big day, well above your usual. Nice work. If you're prone to crashes, this is a good spot to bank some for tomorrow.";
  if (n >= g.n) return "You hit today's aim. Anything more is a bonus, not a requirement.";
  return "";
}

// ---- walk mode: counts while this screen is open ----
const SENS = [["Standard", 1.1], ["Slow or cane walking", 0.6]];
function wStart() {
  if (walk) return;
  const go = () => {
    walk = { t0: Date.now(), n: 0, buf: 0, lastPk: 0, f: 9.8, avg: 9.8, up: false, pkv: 0, hid: 0 };
    window.addEventListener("devicemotion", onMo);
    document.addEventListener("visibilitychange", onVis);
    try { navigator.wakeLock?.request("screen").then((l) => { wl = l; }).catch(() => {}); } catch (e) {}
    H.render(); tick();
  };
  const DME = window.DeviceMotionEvent;
  if (!DME) { toast("This device doesn't share motion with apps in the browser. Type in your phone's step count instead."); return; }
  if (typeof DME.requestPermission === "function") DME.requestPermission().then((r) => r === "granted" ? go() : toast("Motion access was turned down. You can still type in steps.")).catch(() => toast("Couldn't get motion access. You can still type in steps."));
  else go();
}
function onMo(ev) {
  const a = ev.accelerationIncludingGravity; if (!walk || !a || a.x == null) return;
  const w = walk, now = ev.timeStamp || performance.now();
  const m = Math.sqrt(a.x * a.x + a.y * a.y + a.z * a.z);
  w.f += (m - w.f) * 0.35; // smooth out jitter
  w.avg += (w.f - w.avg) * 0.02; // slow-moving middle line
  const th = SENS[MV().sens]?.[1] || 1.1;
  if (!w.up && w.f > w.avg + th) { w.up = true; w.pkv = w.f; }
  else if (w.up) {
    if (w.f > w.pkv) w.pkv = w.f;
    if (w.f < w.avg) { w.up = false; const gap = now - w.lastPk;
      if (gap > 280) { // one step
        if (gap > 2500) w.buf = 0; // long pause: start a fresh run
        w.lastPk = now; w.buf++;
        if (w.buf === 4) w.n += 4; else if (w.buf > 4) w.n++; // 4 in a row before counting, so picking up the phone doesn't count
      } } }
}
let tT = 0;
function tick() { clearTimeout(tT); if (!walk) return; const el = $("#mv-live"); if (el) el.textContent = fmt(walk.n); const tm = $("#mv-tm"); if (tm) { const s = Math.floor((Date.now() - walk.t0) / 1000); tm.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; } tT = setTimeout(tick, 500); }
function onVis() { if (document.hidden && walk) walk.hid = 1; if (!document.hidden && wl === null && walk) { try { navigator.wakeLock?.request("screen").then((l) => { wl = l; }).catch(() => {}); } catch (e) {} } }
function wStop(keep) {
  if (!walk) return; const w = walk; walk = null; clearTimeout(tT);
  window.removeEventListener("devicemotion", onMo); document.removeEventListener("visibilitychange", onVis);
  try { wl?.release(); } catch (e) {} wl = null;
  if (!keep) { H.render(); toast("Walk canceled. Nothing saved."); return; }
  const mins = Math.max(0, Math.round((Date.now() - w.t0) / 60000));
  const r = rec(isoOff(0), 1); r.w = (r.w || 0) + w.n; if (mins) r.am = (r.am || 0) + mins; r.wk = (r.wk || 0) + 1;
  prune(); save(); H.moved?.(); H.render();
  toast(w.n ? `Saved: ${fmt(w.n)} steps${mins ? ` and ${mins} active minute${mins === 1 ? "" : "s"}` : ""}.${w.hid ? " Counting paused while the screen was off." : ""}` : `Saved ${mins} active minute${mins === 1 ? "" : "s"}. No steps picked up; try the slow walking setting.`);
}

// ---- screens ----
function open(f) { from = f || "health"; dOff = 0; }
function back() { if (walk) { wStop(true); return true; } return false; }
function leave() { if (walk) wStop(true); }
const backLbl = () => from === "brief" ? "Today" : from === "hx" ? "History" : from === "fit" ? "Exercise" : "Health";
function week(d) {
  const L = []; for (let i = 6; i >= 0; i--) { const x = new Date(d + "T12:00"); x.setDate(x.getDate() - i); const k = x.toLocaleDateString("en-CA"); L.push([k, MV().d[k] || {}]); }
  const top = Math.max(1, ...L.map(([, r]) => stepsOf(r)));
  return `<div class="mv-wk" role="img" aria-label="Steps, last 7 days">${L.map(([k, r]) => { const n = stepsOf(r); return `<div class="mv-bar"><div class="mv-tr"><span style="height:${n ? Math.max(4, Math.round(n / top * 100)) : 0}%"></span></div><b>${n ? (n >= 1000 ? (n / 1000).toFixed(1) + "k" : esc(n)) : ""}</b><i>${new Date(k + "T12:00").toLocaleDateString(undefined, { weekday: "narrow" })}</i></div>`; }).join("")}</div>`;
}
function view() {
  const d = dayIso(), r = rec(d), g = goal(d), n = stepsOf(r), nt = note(d);
  const dl = dOff === 0 ? "Today" : dOff === -1 ? "Yesterday" : new Date(d + "T12:00").toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" });
  const top = `<section class="fd-card mv-today">
      ${n ? `<p class="mv-big"><b>${fmt(n)}</b> steps</p>` : `<p class="muted">No steps ${dOff === 0 ? "yet" : "logged"}.</p>`}
      ${r.n != null && r.w ? `<p class="muted sm">From your phone's count. Walk mode picked up ${fmt(r.w)} of those while open.</p>` : r.w && r.n == null ? `<p class="muted sm">From walk mode only.</p>` : ""}
      ${r.su || r.am ? `<p class="sm">${r.su ? `stood up ${esc(r.su)} time${r.su === 1 ? "" : "s"}` : ""}${r.su && r.am ? " · " : ""}${r.am ? `${esc(r.am)} active minute${r.am === 1 ? "" : "s"}` : ""}</p>` : ""}
      ${g ? `<p class="sm">${g.low ? "Low-energy day, so today's aim is lighter: " : "Today's aim, from your own recent days: "}<b>${fmt(g.n)}</b>. <span class="muted">Optional.</span></p>` : `<p class="muted sm">Log a few days and it'll suggest an aim based on your own usual, not 10,000.</p>`}
      ${nt ? `<p class="sm mv-nt">${esc(nt)}</p>` : ""}</section>`;
  const wk = walk ? `<section class="fd-card mv-walk on" aria-live="polite"><p class="eyebrow">Walk mode</p><p class="mv-big"><b id="mv-live">${fmt(walk.n)}</b> steps <span class="muted sm" id="mv-tm">0:00</span></p>
      <p class="muted sm">Keep this screen open. If it locks or you leave, counting stops.</p>
      <div class="cta-row"><button type="button" class="btn primary lg" data-mvstop>Done, save it</button><button type="button" class="btn ghost" data-mvcancel>Cancel</button></div></section>`
    : dOff === 0 ? `<section class="fd-card mv-walk"><p class="eyebrow">Walk mode</p><p class="muted sm">Only counts while this screen is open. Good for one walk, like around the block or the store.</p>
      <div class="cta-row"><button type="button" class="btn ghost lg" data-mvwalk>Start a walk</button></div>
      <p class="sm">Counting for: <span class="chips mv-sens">${SENS.map(([l], i) => `<button type="button" aria-pressed="${MV().sens === i}" data-mvsens="${i}">${esc(l)}</button>`).join("")}</span></p></section>` : "";
  return `<section class="fx-day fd mv"><div class="dy-top"><button type="button" class="btn ghost sm" data-mvback hidden>← ${esc(backLbl())}</button></div>
    <p class="eyebrow">Health</p><h1>Movement</h1>
    <div class="mv-how"><p><b>Your phone already counts your steps all day.</b> Type that number in below.</p><p><b>Walk mode only counts while this screen is open.</b> If the screen locks or you leave, it stops.</p></div>
    <div class="fd-day"><button type="button" class="btn ghost sm" data-mvday="-1" aria-label="Day before"${dOff <= -6 || walk ? " disabled" : ""}>‹</button><b>${esc(dl)}</b><button type="button" class="btn ghost sm" data-mvday="1" aria-label="Day after"${dOff >= 0 || walk ? " disabled" : ""}>›</button></div>
    ${top}
    <h2 class="fd-h2">Steps from your phone</h2>
    <p class="muted sm">Most phones count steps all day on their own, in the health or fitness app. Copy ${dOff === 0 ? "today's" : "that day's"} number here whenever you think of it.</p>
    <div class="mv-in"><input id="mv-n" aria-label="Steps" type="number" inputmode="numeric" min="0" max="200000" placeholder="Steps" value="${r.n != null ? esc(r.n) : ""}"><button type="button" class="btn ghost" data-mvsave>Save</button>${r.n != null ? `<button type="button" class="btn ghost sm" data-mvclr>Clear</button>` : ""}</div>
    ${wk}
    <h2 class="fd-h2">Other movement</h2>
    <p class="muted sm">Getting up from a chair is strength work. Active minutes cover wheelchair pushing, seated exercise, and days when steps undercount.</p>
    <div class="mv-q"><button type="button" class="btn ghost lg" data-mvsu="1">I stood up${r.su ? ` <b>${esc(r.su)}</b>` : ""}</button>${r.su ? `<button type="button" class="btn ghost sm" data-mvsu="-1" aria-label="Take one stand-up off">−1</button>` : ""}</div>
    <div class="mv-q"><span class="sm">Active minutes${r.am ? `: <b>${esc(r.am)}</b>` : ""}</span><button type="button" class="btn ghost sm" data-mvam="5">+5</button><button type="button" class="btn ghost sm" data-mvam="10">+10</button>${r.am ? `<button type="button" class="btn ghost sm" data-mvam="-5" aria-label="Take 5 minutes off">−5</button>` : ""}</div>
    <h2 class="fd-h2">Last 7 days</h2>${week(d)}
    <p class="muted sm">Rest days show as rest. Your own trend matters more than any number.</p>
    <details class="fold"><summary><b>About the counts</b></summary><p class="sm">Phones often miss slow, shuffling steps, and steps taken with a cane, walker, or rollator. The slow walking setting helps in walk mode. Active minutes count any way you move.</p><p class="sm">Walk mode stops counting if the screen turns off or you switch apps; that's a browser rule. Everything stays on this phone.</p><p class="muted fine">Rules of thumb. Not medical advice.</p></details>
    <div class="cta-row"><button type="button" class="btn ghost" data-mvfit>Want a short routine? Exercise</button></div></section>`;
}
function bind(m) {
  $$("[data-mvback]", m).forEach((b) => b.onclick = () => { leave(); H.exit(from); });
  $$("[data-mvday]", m).forEach((b) => b.onclick = () => { dOff = Math.min(0, Math.max(-6, dOff + +b.dataset.mvday)); H.render(); });
  const inp = $("#mv-n", m);
  const sv = () => { const v = Math.round(+inp.value); if (!inp.value.trim() || !(v >= 0) || v > 200000) { toast("Type a number of steps."); return; } rec(dayIso(), 1).n = v; prune(); save(); H.render(); toast(`Saved ${fmt(v)} steps.`); };
  $$("[data-mvsave]", m).forEach((b) => b.onclick = sv);
  if (inp) inp.onkeydown = (e) => { if (e.key === "Enter") sv(); };
  $$("[data-mvclr]", m).forEach((b) => b.onclick = () => { const r = rec(dayIso()); delete r.n; save(); H.render(); toast("Today's step count cleared."); });
  $$("[data-mvsu]", m).forEach((b) => b.onclick = () => { const r = rec(dayIso(), 1), by = +b.dataset.mvsu; r.su = Math.max(0, (r.su || 0) + by); save(); if (by > 0) H.moved?.(); H.render(); });
  $$("[data-mvam]", m).forEach((b) => b.onclick = () => { const r = rec(dayIso(), 1), by = +b.dataset.mvam; r.am = Math.max(0, (r.am || 0) + by); save(); if (by > 0) H.moved?.(); H.render(); });
  $$("[data-mvsens]", m).forEach((b) => b.onclick = () => { MV().sens = +b.dataset.mvsens; save(); H.render(); });
  $$("[data-mvwalk]", m).forEach((b) => b.onclick = wStart);
  $$("[data-mvstop]", m).forEach((b) => b.onclick = () => wStop(true));
  $$("[data-mvcancel]", m).forEach((b) => b.onclick = () => wStop(false));
  $$("[data-mvfit]", m).forEach((b) => b.onclick = () => { leave(); H.goFit(); });
  if (walk) tick();
}
function row() {
  const r = rec(isoOff(0)), n = stepsOf(r);
  const t = has(r) ? [n ? `${fmt(n)} steps today` : "", r.su ? `stood up ${esc(r.su)} time${r.su === 1 ? "" : "s"}` : "", r.am ? `${esc(r.am)} active min` : ""].filter(Boolean).join(" · ") + "." : "Steps, times you stood up, and active minutes. Your own pace, no streaks.";
  return `<div class="hb-row"><div><b>Movement</b><p class="muted sm">${esc(t)}</p></div><button class="btn ghost" data-mv>${Object.keys(MV().d).length ? "Open" : "Start"}</button></div>`;
}
function lines(fromD) { // for history and the doctor summary
  const D = MV().d, ks = Object.keys(D).filter((k) => k >= fromD && has(D[k])); if (!ks.length) return [];
  const st = ks.map((k) => stepsOf(D[k])).filter((n) => n > 0), su = ks.reduce((a, k) => a + (D[k].su || 0), 0), am = ks.reduce((a, k) => a + (D[k].am || 0), 0);
  return [`Movement: ${ks.length} day${ks.length === 1 ? "" : "s"} logged${st.length ? `, average ${fmt(st.reduce((a, b) => a + b, 0) / st.length)} steps on days with a count` : ""}${su ? `, stood up ${su} times` : ""}${am ? `, ${am} active minutes` : ""}. (Self-logged; phones undercount slow or cane-assisted steps.)`];
}
const qa = { goal, base, lowDay, note, rec, onMo, wStart, wStop, get walk() { return walk; } };
return { view, bind, open, back, leave, row, lines, qa };
};
