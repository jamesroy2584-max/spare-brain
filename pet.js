/* v220: Pocket radio buddy (Toby, Tori, Tobi, or your own name). Phases 1-3: care glow, together modes, outfits, radio, crawl visits.
   Glows from what you've already logged today, measured against your own normal. Never dies, never drains,
   never guilts. Resting counts on low days. Everything stays on this phone. Not medical advice. */
window.NMPet = function (H) {
"use strict";
const { $, $$, esc, isoOff, save, toast } = H;
const ltBtn = (x) => `<button class="btn ghost pt-lt" data-pt-lt="${esc(x.id)}"><span>${esc(x.title)}</span>${x.sub ? `<small>${esc(x.sub)}</small>` : ""}</button>`; // v244: due and time under each pick
const S = () => H.S();
const P = () => { const s = S(); s.pet ||= {}; const p = s.pet; p.pb ||= 0; p.nd ||= {}; p.got ||= {}; p.notes ||= []; if (p.corner == null) p.corner = true; return p; };
const today = () => isoOff(0);
const dOf = (at) => new Date(at).toLocaleDateString("en-CA");
const NAMES = ["Toby", "Tori", "Tobi"];
const LOOKS = [["g", "Sage"], ["y", "Sunny"], ["c", "Coral"], ["l", "Lavender"]];
const nm = () => esc(P().name || "Your bot");

// ---- drawing: one body per look, a screen face, and a light that glows warmer with care ----
const SCR = { g: [100, 106], y: [100, 112], c: [100, 138], l: [100, 124] };
function face(f, cx, cy) {
  const c = 'stroke="#4a3b2f" stroke-width="3" stroke-linecap="round" fill="none"', d = 'fill="#4a3b2f"';
  if (f === "sleepy") return `<path ${c} d="M${cx - 15} ${cy - 3}h8M${cx + 7} ${cy - 3}h8"/><circle ${d} cx="${cx}" cy="${cy + 8}" r="2.4"/>`;
  if (f === "proud") return `<path ${c} d="M${cx - 15} ${cy}l4-5 4 5M${cx + 7} ${cy}l4-5 4 5"/><path ${d} d="M${cx - 9} ${cy + 4}Q${cx} ${cy + 15} ${cx + 9} ${cy + 4}z"/>`;
  if (f === "calm") return `<path ${c} d="M${cx - 15} ${cy - 4}q4 4 8 0M${cx + 7} ${cy - 4}q4 4 8 0M${cx - 5} ${cy + 6}q5 3 10 0"/>`;
  // v296: breathing faces. In: eyes closed, mouth shut (breathing in through the nose). Out: eyes closed, round mouth with two puffs.
  if (f === "none") return "";
  if (f === "brin") return `<path ${c} d="M${cx - 15} ${cy - 4}q4 4 8 0M${cx + 7} ${cy - 4}q4 4 8 0M${cx - 4} ${cy + 8}h8"/>`;
  if (f === "brout") return `<path ${c} d="M${cx - 15} ${cy - 4}q4 4 8 0M${cx + 7} ${cy - 4}q4 4 8 0"/><ellipse ${c} cx="${cx}" cy="${cy + 8}" rx="3.2" ry="4"/><path stroke="#4a3b2f" stroke-width="2" stroke-linecap="round" fill="none" opacity=".55" d="M${cx + 8} ${cy + 5}q3 3 0 6M${cx + 13} ${cy + 3}q4 5 0 10"/>`;
  // v296: hang-out faces. Open eyes blink now and then.
  const eyes = (dx, dy, r = 3.4) => `<g class="pt-eyes"><circle ${d} cx="${cx - 11 + dx}" cy="${cy - 3 + dy}" r="${r}"/><circle ${d} cx="${cx + 11 + dx}" cy="${cy - 3 + dy}" r="${r}"/></g>`;
  if (f === "down") return eyes(0, 4) + `<path ${c} d="M${cx - 5} ${cy + 9}q5 3 10 0"/>`;
  if (f === "up") return eyes(0, -4) + `<path ${c} d="M${cx - 5} ${cy + 8}q5 3 10 0"/>`;
  if (f === "side") return eyes(5, 3) + `<path ${c} d="M${cx - 4} ${cy + 8}q5 3 10 0"/>`;
  if (f === "hum") return `<path ${c} d="M${cx - 15} ${cy - 2}q4 -5 8 0M${cx + 7} ${cy - 2}q4 -5 8 0"/><ellipse ${c} cx="${cx}" cy="${cy + 8}" rx="2.6" ry="3"/>`;
  if (f === "listen") return `<circle ${d} cx="${cx - 11}" cy="${cy - 3}" r="4"/><circle ${d} cx="${cx + 11}" cy="${cy - 3}" r="4"/><circle ${c} cx="${cx}" cy="${cy + 8}" r="3"/>`;
  return `<circle ${d} cx="${cx - 11}" cy="${cy - 3}" r="3.4"/><circle ${d} cx="${cx + 11}" cy="${cy - 3}" r="3.4"/><path ${c} d="M${cx - 7} ${cy + 5}Q${cx} ${cy + 11} ${cx + 7} ${cy + 5}"/>`;
}
function grille(x0, y0, cols, rows, gap) { let o = ""; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) o += `<circle cx="${x0 + c * gap}" cy="${y0 + r * gap}" r="2.3"/>`; return `<g fill="#3d3a33" opacity=".75">${o}</g>`; }
const knob = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#CDBB92" stroke="#7d6c4c" stroke-width="2"/><circle cx="${x}" cy="${y}" r="${r * .55}" fill="none" stroke="#a8956d" stroke-width="1.5"/>`;
function glow(x, y, lv, id) {
  const op = [0, .35, .65, 1][lv] || .35, rr = [0, 14, 20, 27][lv] || 14;
  return `<circle cx="${x}" cy="${y}" r="${rr}" fill="url(#${id})" opacity="${op}"/><circle cx="${x}" cy="${y}" r="6.5" fill="#FFD27A" stroke="#c99a3a" stroke-width="1.5" opacity="${.55 + op * .45}"/>`;
}
function draw(look, f, lv, cls = "", w = "", extra = "") {
  const id = "pg" + Math.random().toString(36).slice(2, 7), [cx, cy] = SCR[look] || SCR.g;
  const defs = `<defs><radialGradient id="${id}"><stop offset="0" stop-color="#FFE3A0"/><stop offset=".45" stop-color="#FFD27A" stop-opacity=".7"/><stop offset="1" stop-color="#FFD27A" stop-opacity="0"/></radialGradient><linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE7A3"/><stop offset=".55" stop-color="#FFB547"/><stop offset="1" stop-color="#F07B3F" stop-opacity=".15"/></linearGradient></defs>`;
  const ln = 'stroke="#5a5448" stroke-width="2.5"';
  let b = "";
  if (look === "y") b = `<ellipse cx="100" cy="222" rx="48" ry="6" fill="#000" opacity=".18"/><circle cx="76" cy="210" r="10" fill="#8a6a3a"/><circle cx="124" cy="210" r="10" fill="#8a6a3a"/>
    <line x1="124" y1="84" x2="124" y2="54" ${ln}/>${glow(124, 50, lv, id)}
    <rect x="55" y="82" width="90" height="124" rx="20" fill="#E3B341" stroke="#9c7a26" stroke-width="2.5"/><rect x="70" y="92" width="60" height="42" rx="9" fill="#F7EDCF" stroke="#9c7a26" stroke-width="2"/>${grille(72, 152, 5, 5, 8)}${knob(124, 168, 12)}`;
  else if (look === "c") b = `<ellipse cx="100" cy="212" rx="62" ry="6" fill="#000" opacity=".18"/>
    <path d="M62 108Q100 52 138 108" fill="none" stroke="#7c5236" stroke-width="7" stroke-linecap="round"/><circle cx="62" cy="107" r="4" fill="#b08a4c"/><circle cx="138" cy="107" r="4" fill="#b08a4c"/>
    <rect x="38" y="104" width="124" height="102" rx="42" fill="#E07A5F" stroke="#9b4a35" stroke-width="2.5"/><rect x="62" y="118" width="76" height="40" rx="9" fill="#F7EDCF" stroke="#9b4a35" stroke-width="2"/>${grille(62, 172, 7, 3, 8)}${knob(136, 180, 11)}${glow(148, 140, lv, id).replace(/r="6.5"/, 'r="5"')}`;
  else if (look === "l") { const wh = (x) => { let t = ""; for (let k = 0; k < 10; k++) { const a = k * 36; t += `<rect x="${x - 3.5}" y="193" width="7" height="8" rx="1.5" fill="#3a3632" transform="rotate(${a} ${x} 214)"/>`; } return `${t}<circle cx="${x}" cy="214" r="18" fill="#4a4540" stroke="#2e2b28" stroke-width="2"/><circle cx="${x}" cy="214" r="8" fill="#B98552" stroke="#7a5432" stroke-width="2"/><circle cx="${x}" cy="214" r="2.5" fill="#7a5432"/>`; };
    b = `<ellipse cx="100" cy="236" rx="62" ry="6" fill="#000" opacity=".18"/>
    <rect x="48" y="90" width="104" height="112" rx="36" fill="#A58FC4" stroke="#6c5a8a" stroke-width="2.5"/><rect x="68" y="104" width="64" height="40" rx="9" fill="#F7EDCF" stroke="#6c5a8a" stroke-width="2"/>${grille(70, 160, 4, 4, 8)}
    ${wh(68)}${wh(132)}
    ${knob(122, 172, 12)}${glow(122, 172, lv, id).replace(/<circle cx="122" cy="172" r="6.5"[^>]*\/>/, "")}<circle cx="122" cy="172" r="5.5" fill="#FFE08F" opacity="${[0, .6, .8, 1][lv] || .6}"/>`; }
  else b = `<ellipse cx="100" cy="250" rx="18" ry="2" fill="#000" opacity=".15"/><g class="pt-jet"><path d="M91 218Q100 278 109 218Z" fill="url(#${id}f)"/><path d="M95 218Q100 252 105 218Z" fill="#FFF1C4" opacity=".9"/></g><path d="M84 204h32l-6 15h-20z" fill="#6b7a5e" stroke="#4d5a43" stroke-width="2" stroke-linejoin="round"/>
    <line x1="100" y1="72" x2="100" y2="30" ${ln}/>${glow(100, 26, lv, id)}
    <rect x="62" y="70" width="76" height="138" rx="22" fill="#9DB08A" stroke="#5f7350" stroke-width="2.5"/><rect x="72" y="84" width="56" height="44" rx="9" fill="#F7EDCF" stroke="#5f7350" stroke-width="2"/>${grille(76, 150, 4, 6, 8)}${knob(120, 168, 11)}`;
  return `<svg class="pt-bot ${cls}" viewBox="0 0 200 252" role="img" aria-label="${nm()}, a small pocket radio with a screen face">${defs}${b}${face(f, cx, cy)}${w ? accSvg(w, look) : ""}${extra}</svg>`;
}

// ---- care: things already logged today. Nothing ever drains. ----
const CARE = [
  ["checkin", "did a check-in", "Check in"], ["meds", "took your meds", "Took them"], ["water", "drank water", "Had some"], ["eat", "ate something", "I ate"],
  ["move", "moved", "Moved a bit"], ["clean", "did a care thing", ""], ["task", "got something done", ""], ["calm", "breathed with me", ""], ["rest", "rested", ""],
  ["hang", "hung out with me", ""], ["stay", "did a task with me", ""], ["swap", "helped me out", ""], ["tell", "told me about something", ""], ["hug", "took a hug", ""]];
const CN = Object.fromEntries(CARE.map(([k, t]) => [k, t]));
function lowDay() {
  const sr = S().lastSitrep, d = today();
  if (sr && sr.fuel === 1 && Date.now() - (sr.at || 0) < 16 * 3600e3) return true;
  return ((S().trk || {}).log || []).some((e) => e.d === d && (e.k === "flare" || e.k === "crash"));
}
function doneOn(d) {
  const s = S(), out = new Set(), L = ((s.trk || {}).log || []).filter((e) => e.d === d), has = (k) => L.some((e) => e.k === k);
  if (s.lastSitrep && s.lastSitrep.at && dOf(s.lastSitrep.at) === d) out.add("checkin");
  const own = (P().own || {})[d] || []; own.forEach((k) => out.add(k));
  if (has("meds")) out.add("meds");
  if (has("water")) out.add("water");
  if (has("eat") || ((s.food || {}).log || []).some((e) => e.d === d)) out.add("eat");
  const mv = ((s.mv || {}).d || {})[d];
  if (has("move") || (mv && (mv.n || mv.w || mv.su || mv.am))) out.add("move");
  if (has("teeth") || has("bath") || has("tidy")) out.add("clean");
  if ((s.tasks || []).some((t) => t.done && dOf(t.done) === d)) out.add("task");
  if ((P().calm || "") === d) out.add("calm");
  return out;
}
function usual() { // your own normal: average over days you used the app in the last two weeks
  const n = []; for (let i = 1; i <= 14; i++) { const c = doneOn(isoOff(-i)).size; if (c) n.push(c); }
  if (n.length < 3) return 2;
  return Math.max(1, Math.min(4, Math.round(n.reduce((a, b) => a + b, 0) / n.length)));
}
function state() {
  const low = lowDay(), got = doneOn(today()); if (low) got.add("rest");
  const aim = low ? 1 : usual(), n = got.size, lv = n >= aim ? 3 : n * 2 >= aim ? 2 : 1;
  return { low, got, aim, n, lv };
}
const NOTES = ["A smooth gray one. Reminded me of you.", "This one has a tiny white stripe.", "Found it by the bubble wrap.", "It's warm from my little light.",
  "Flat enough to skip, but I kept it for you.", "A little speckled one.", "It's shaped kind of like a heart if you squint.", "Round and boring, in a good way.",
  "This one fits right in a pocket.", "Picked it up on a slow day. Still counts.", "It hums if you hold it close. Or that's me.", "Sparkly in the light."];
function award(st) { // one pebble per new care thing, up to 3 a day
  const p = P(), d = today(); if (p.got.d !== d) p.got = { d, k: [] };
  let n = 0;
  for (const k of st.got) { if (p.got.k.includes(k) || p.got.k.length >= 3) continue; p.got.k.push(k); p.pb++; n++; p.notes.unshift({ d, t: NOTES[(p.pb * 7) % NOTES.length], k }); }
  if (p.notes.length > 30) p.notes.length = 30;
  if (n) { p.fresh = Date.now(); save(); }
  return n;
}
function mood(st, brk) {
  if (brk) return "calm";
  const h = new Date().getHours();
  if (P().fresh && Date.now() - P().fresh < 8000) return "proud";
  if (h >= 22 || h < 6) return "sleepy";
  if (st.low && st.n <= 1) return "sleepy";
  return "happy";
}
function line(st) {
  { const wl = H.wind?.(); if (wl) return wl; } // v253 wind-down hour
  const h = new Date().getHours(), g = [...st.got].filter((k) => k !== "rest");
  if (h >= 22 || h < 6) return "It's late. I'll keep a soft light on.";
  if (st.low) return g.length ? `Low battery day, and you still ${CN[g[0]]}. I'm proud of you.` : "Low battery day? Same. Resting counts. My light's on anyway.";
  if (st.lv === 3) return g.length > 1 ? "That's a good day for you. I'm all lit up." : `You ${CN[g[0]]}. That's your kind of day. Full signal.`;
  if (g.length) { const x = CN[g[g.length - 1]]; return [`Picked up a signal: you ${x}.`, `Coming in loud and clear: you ${x}.`, `My light came on. You ${x}.`][(g.length + new Date().getDate()) % 3]; }
  return "Hi. I'm here whenever. No rush.";
}
function nudges(st) {
  if (st.low) return [];
  const p = P(), h = new Date().getHours(), L = [];
  const want = [["checkin", "No check-in yet today. Want to?", "Check in", "checkin"], ["meds", "Meds aren't logged yet. Took them already?", "Took them", "trk:meds"],
    ["water", "Had some water lately?", "Had some", "trk:water"], ["eat", "Eaten anything yet?", h < 11 ? "Not yet" : "I ate", h < 11 ? "" : "trk:eat"], ["move", "Want to log some movement?", "Open Movement", "mv"]];
  for (const [k, q, b, act] of want) { if (p.nd[k] === false || st.got.has(k)) continue; if (k === "eat" && h < 11) continue; L.push({ k, q, b, act }); if (L.length >= 2) break; }
  return L;
}

// ---- v256: the bot's life. Scrapbook, postcards, stamps, notes from while you were away, things it noticed, little good things, quiet days.
// Rules: the bot gives and remembers. Nothing decays, nothing is lost, nothing can be missed. Rest counts the same as work.
const LIFE = (() => {
  const WD = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const dObj = (d) => { const [y, m, dd] = d.split("-").map(Number); return new Date(y, m - 1, dd); };
  const dLbl = (d) => dObj(d).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  const F = () => { const p = P(); p.fun ||= {}; p.fun.on ||= { smile: true, laugh: true, bird: false, book: false }; p.fun.L ||= []; return p.fun; };
  const FUN = [["smile", "Something made me smile", "Something made you smile"], ["laugh", "I laughed", "You laughed"], ["bird", "Saw a bird", "You saw a bird"], ["book", "Finished a book", "You finished a book"]];
  const dones = () => { const o = []; for (const t of (S().tasks || [])) for (const l of (t.log || [])) if (l.a === "done") o.push({ t, at: l.at, m: l.mins || (+t.mins === 1440 ? 0 : t.mins) || 0 }); return o.sort((a, b) => a.at - b.at); };
  const low = (d) => ((S().trk || {}).log || []).some((e) => e.d === d && (e.k === "crash" || e.k === "flare")) || (S().hx || []).some((e) => e.d === d && e.fuel === 1);
  function day(d, D = dones()) { // what happened on day d, from what's already logged
    const td = D.filter((x) => dOf(x.at) === d), care = [...doneOn(d)].filter((k) => k !== "task" && CN[k]);
    const firsts = td.filter((x) => (x.t.rep || 0) !== 1 && !D.some((y) => y.t.id === x.t.id && y.at < x.at && x.at - y.at < 25 * 864e5)).filter((x) => D.some((y) => y.t.id === x.t.id && y.at < x.at) || (x.t.created || 0) < x.at - 25 * 864e5);
    const dips = (S().drn?.R || []).filter((r) => r.d === d).length, fun = F().L.filter((e) => e.d === d), lw = low(d);
    return { d, n: td.length, m: td.reduce((s, x) => s + x.m, 0), names: td.slice(-3).map((x) => x.t.title), care, firsts: firsts.map((x) => x.t.title), dips, fun, low: lw };
  }
  const list = (a) => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
  function lines(x) {
    const L = [];
    if (x.n) L.push(`Did ${x.n} task${x.n > 1 ? "s" : ""}${x.m ? ` (about ${x.m >= 60 ? Math.round(x.m / 6) / 10 + " hours" : x.m + " minutes"})` : ""}: ${list(x.names)}${x.n > 3 ? " and more" : ""}.`);
    if (x.care.length) L.push(`You ${list(x.care.slice(0, 5).map((k) => CN[k]))}.`);
    x.firsts.slice(0, 2).forEach((t) => L.push(`First time in a while: ${t}.`));
    if (x.dips) L.push(x.dips > 1 ? `Got through ${x.dips} energy dips. That counts.` : "Got through an energy dip. That counts.");
    if (x.low && (x.n || x.care.length)) L.push("Low battery day, and you still showed up.");
    x.fun.forEach((e) => { const f = FUN.find((z) => z[0] === e.k); if (f) L.push(f[2] + (e.note ? `: ${e.note}` : ".")); });
    return L;
  }
  // ---- stamps: added, never taken away ----
  const STAMPS = [["rest", "Couch Knight", "Rested on a low-battery day", "#7FB8E6"], ["meds", "Pill Pilot", "Logged your meds", "#E89BB5"], ["water", "Water Wizard", "Logged some water", "#56CCF2"],
    ["eat", "Snack Captain", "Ate something", "#F2A65A"], ["move", "On the Move", "Moved a bit", "#7BD389"], ["checkin", "Signal Sent", "Did a check-in", "#FFB547"],
    ["clean", "Fresh Start", "Teeth, bath, or tidying", "#9AD0C2"], ["task", "Got One Done", "Finished a task", "#FFD27A"], ["five", "Busy Bee", "Finished 5 tasks in one day", "#F4C542"],
    ["first", "Long Time No See", "Did a task you hadn't done in a while", "#C49BE8"], ["dip", "Rode the Dip", "Got through an energy dip", "#8FA8FF"], ["calm", "Slow Breather", "Breathed with your bot", "#A6E3E9"],
    ["hang", "Good Company", "Hung out with your bot", "#F7B2A1"], ["hug", "Hug Received", "Took a hug from your bot", "#F59CA9"], ["swap", "Lent a Hand", "Helped your bot out", "#B5D99C"],
    ["tell", "Said It Out Loud", "Told your bot about something", "#D7B4F3"], ["smile", "Smile Spotter", "Noted something that made you smile", "#FFE08A"], ["laugh", "Good Laugh", "Noted a laugh", "#FFC48A"],
    ["bird", "Bird Watcher", "Saw a bird", "#9CCB86"], ["book", "Page Turner", "Finished a book", "#C9A27E"]];
  function earned(x) { const s = new Set(x.care); if (x.n) s.add("task"); if (x.n >= 5) s.add("five"); if (x.firsts.length) s.add("first"); if (x.dips) s.add("dip"); if (x.low && (x.care.includes("rest") || x.care.includes("hang") || x.dips)) s.add("rest"); x.fun.forEach((e) => s.add(e.k)); return s; }
  function stampsUp() { // count each stamp once per day. Looks back up to 30 days the first time.
    const p = P(), T = (p.stp ||= {}), D = dones(); let from = p.stpTo ? Math.max(0, Math.round((dObj(today()) - dObj(p.stpTo)) / 864e5)) : 30;
    from = Math.min(from, 30); let ch = false;
    for (let i = from; i >= 0; i--) { const d = isoOff(-i), x = day(d, D); if (!x.low && x.care.includes("rest")) x.care = x.care.filter((k) => k !== "rest");
      for (const k of earned(x)) { const r = (T[k] ||= { n: 0, f: d, l: "" }); if (r.l === d || !STAMPS.some((z) => z[0] === k)) continue; r.n++; r.l = d; ch = true; } }
    p.stpTo = today(); if (ch) save(); return T;
  }
  const stampSvg = (s, on) => `<svg viewBox="0 0 60 60" class="lf-stamp${on ? "" : " off"}" aria-hidden="true"><rect x="4" y="4" width="52" height="52" rx="6" fill="${on ? s[3] : "none"}" stroke="${on ? "#2a2114" : "currentColor"}" stroke-width="3" stroke-dasharray="${on ? "0" : "4 4"}"/>${on ? `<rect x="10" y="10" width="40" height="40" rx="3" fill="none" stroke="#2a2114" stroke-width="1.5" stroke-dasharray="3 3"/><text x="30" y="36" text-anchor="middle" font-size="16" font-weight="800" fill="#2a2114">${s[1].split(" ").filter((w) => /^[A-Z]/.test(w)).map((w) => w[0]).join("").slice(0, 2)}</text>` : ""}</svg>`;
  // ---- notes from while you were away ----
  const AWAY = ["I tuned my radio to a station that only plays rain sounds.", "I sorted my pebbles by color. Then by size. Then I gave up and admired them.", "I practiced blinking my light in slow waves.",
    "I found a dust bunny and named it. It left without saying goodbye.", "I polished my antenna. Very shiny now.", "I listened to the fridge hum. Good rhythm.", "I counted ceiling dots. Lost count at 40, so I started over. Fun.",
    "I doodled a cloud that looks like a sock.", "I organized my static into neat little piles.", "I watched a sunbeam move across the floor. Slow show, good ending.", "I hummed the same three notes for a while. Still working on the fourth.",
    "I tried to whistle. Radios can't whistle. Still tried.", "I picked a favorite pebble. Then a new favorite. Then the first one again.", "I rested my light for a bit. Resting counts for radios too.",
    "I wrote a very short poem. It goes: beep.", "I made a list of nice sounds. Rain is on top.", "I practiced my welcome-back face. How's this one?", "I dusted my dials. One of them squeaks now. I like it.",
    "I listened for you. Here you are.", "I stacked two pebbles. Then three. Then two again.", "I found a station that plays only crickets. Very calming."];
  function tick(isToday) { // returns a note when you come back after 3 or more hours, once per return
    const p = P(), now = Date.now(); if (!p.name || hb() === "off") return "";
    const gone = p.seen && now - p.seen >= 3 * 36e5; p.seen = now;
    if (!gone || p.away === false) return "";
    p.lifeN = { at: now, t: AWAY[Math.floor(now / 6e5) % AWAY.length] }; save();
    return isToday && hb() === "around" ? p.lifeN.t : "";
  }
  // ---- things it noticed (plain words, with how much data it's based on) ----
  function noticed() {
    const D = dones().filter((x) => x.at > Date.now() - 21 * 864e5), out = [], hh = (h) => h === 0 ? "midnight" : h === 12 ? "noon" : h < 12 ? `${h} AM` : `${h - 12} PM`;
    if (D.length >= 12) { const W = [6, 9, 12, 15, 18, 21], c = W.map((a) => D.filter((x) => { const h = new Date(x.at).getHours(); return h >= a && h < a + 3; }).length), mi = c.indexOf(Math.max(...c));
      if (c[mi] / D.length >= .4) out.push(`You get the most done between ${hh(W[mi])} and ${hh((W[mi] + 3) % 24)}. If you have a hard task, that may be the easiest time to try it. (From ${D.length} finished tasks in the last 3 weeks.)`); }
    const sl = H.sleep?.(); if (sl && sl.n >= 5) out.push(`There are about ${Math.round(sl.hrs * 10) / 10} hours between your In bed and Out of bed taps on average. That isn't how long you slept. (From ${sl.n} clear pairs.)`); /* v327: no sleep verdict from Bed/Up taps */
    const R = (S().drn?.R || []).slice(-10); if (R.length >= 3) { const hv = R.filter((r) => r.heavy).length, sh = R.filter((r) => H.lowSleep?.(r.d)).length;
      if (hv >= 2) out.push(`${hv} of your last ${R.length} energy dips came on days when you marked more tasks done than usual. That's a pattern, not proof of a cause.`); else if (sh >= 2) out.push(`${sh} of your last ${R.length} energy dips came on days ${H.lowSleepTxt?.(R.filter((r) => H.lowSleep?.(r.d)).map((r) => r.d)) || "you slept badly"}. That's a pattern, not proof of a cause.`); }
    const A = dones().filter((x) => x.at > Date.now() - 28 * 864e5); if (A.length >= 20) { const c = [0, 0, 0, 0, 0, 0, 0]; A.forEach((x) => c[new Date(x.at).getDay()]++); const mi = c.indexOf(Math.max(...c)); if (c[mi] / A.length >= .25) out.push(`${WD[mi]}s are when you mark the most tasks done. (From the last 4 weeks.)`); }
    return out.slice(0, 3);
  }
  // ---- home sections ----
  function home(st, part) { /* v327: part "good" = away note + Little good things; "rest" = noticed + scrapbook */
    const p = P(), f = F(), T = stampsUp(), got = STAMPS.filter((s) => T[s[0]]), dl = (p.lifeN && Date.now() - p.lifeN.at < 12 * 36e5) ? p.lifeN.t : "";
    /* v327: a low-energy day no longer hides anything here. Your Little good things choices are kept as you set them. */
    const N = noticed(), on = FUN.filter((z) => f.on[z[0]]), tdF = f.L.filter((e) => e.d === today());
    const good = `${dl ? `<p class="lf-away"><b>While you were away:</b> ${esc(dl)}</p>` : ""}
    ${on.length ? `<section class="lf-sec"><h2 class="pt-h2">Little good things</h2><p class="muted sm">Tap a button below when one of these happens. This is optional. Each tap is saved in your scrapbook.</p>
      <div class="pt-acts">${on.map((z) => `<button class="btn ghost sm" data-lf-fun="${esc(z[0])}">${z[1]}</button>`).join("")}</div>
      <div class="lf-note" hidden><label>Want to say what? (optional) <input id="lf-note" maxlength="80" autocomplete="off"></label><button class="btn primary sm" data-lf-save>Save</button></div>
      ${tdF.length ? `<p class="muted sm">Today: ${tdF.length} little good thing${tdF.length > 1 ? "s" : ""}.</p>` : ""}</section>` : ""}`;
    const rest = `
    <section class="lf-sec"><h2 class="pt-h2">Things I've noticed</h2>${N.length ? `<ul class="lf-n">${N.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : `<p class="muted sm">I'm still getting to know you. After a couple of weeks of use, I'll share what I notice here.</p>`}</section>
    <section class="lf-sec"><h2 class="pt-h2">Scrapbook, postcards, and stamps</h2><p class="muted sm">I keep the good stuff from each day, so you don't have to. Make a postcard from any day to send to someone.</p>
      <div class="lf-row">${got.slice(0, 6).map((s) => stampSvg(s, true)).join("")}</div>
      <div class="pt-acts"><button class="btn ghost sm" data-pt-m="book">Scrapbook</button><button class="btn ghost sm" data-pt-m="stamps">Stamps (${got.length} of ${STAMPS.length})</button><button class="btn ghost sm" data-lf-card="${today()}">Make a postcard</button></div></section>`;
    return part === "good" ? good : part === "rest" ? rest : good + rest;
  }
  function settings() { const p = P(), f = F();
    return `<h2 class="pt-h2">Little good things</h2>${FUN.map((z) => `<label class="pt-chk"><input type="checkbox" data-lf-on="${esc(z[0])}" ${f.on[z[0]] ? "checked" : ""}> ${z[1]}</label>`).join("")}
      <label class="pt-chk"><input type="checkbox" id="lf-away" ${p.away === false ? "" : "checked"}> A short note from ${nm()} when you come back after a few hours</label>`; }
  // ---- full screens ----
  let page = 0, cardD = null, cardI = 0, cardTxt = "";
  function opts(d) { const x = day(d), w = WD[dObj(d).getDay()], O = [];
    if (x.low && (x.n || x.care.length)) O.push(`We got through a rough ${w}. Rest counted.`);
    if (x.n >= 3) O.push(`We got ${x.n} things done on ${w}. I'm all lit up.`);
    if (x.fun.some((e) => e.k === "smile")) O.push(`Something made us smile on ${w}.`);
    if (x.dips) O.push(`We rode out an energy dip on ${w}. Still here.`);
    O.push(`Checking in from ${w}. All good here.`, `Just saying hi. Hope your ${w} is kind to you.`);
    return O.slice(0, 4); }
  function modeV(md, top) {
    const p = P();
    if (md === "book") { const D = dones(), days = []; for (let i = 0; i < 60 && days.length < (page + 1) * 7; i++) { const d = isoOff(-i), L = lines(day(d, D)); if (L.length) days.push([d, L]); }
      const shown = days.slice(page * 7, page * 7 + 7);
      return `<section class="pt">${top}<p class="eyebrow">${nm()}'s scrapbook</p><h1>The good stuff</h1><p class="muted sm">The app fills this in from things you already logged. You don't need to write anything. Saved on this phone only.</p>
        ${shown.length ? shown.map(([d, L]) => `<article class="lf-day"><h2>${esc(d === today() ? "Today" : dLbl(d))}</h2><ul>${L.map((x) => `<li>${esc(x)}</li>`).join("")}</ul><button class="btn ghost sm" data-lf-card="${d}">Make a postcard</button></article>`).join("") : `<p>Nothing here yet. Finish a task, log some water, or tap a little good thing, and I'll keep it here.</p>`}
        <div class="pt-acts">${page ? `<button class="btn ghost sm" data-lf-pg="-1">Newer</button>` : ""}${days.length > (page + 1) * 7 - 1 && shown.length === 7 ? `<button class="btn ghost sm" data-lf-pg="1">Older</button>` : ""}</div>
        <button class="btn ghost pt-go" data-pt-mx>Back to ${nm()}</button></section>`; }
    if (md === "stamps") { const T = stampsUp();
      return `<section class="pt">${top}<p class="eyebrow">Stamps</p><h1>Your stamp book</h1><p class="muted sm">Stamps get added, never taken away. Rest earns them the same as work. Nothing expires.</p>
        <div class="lf-grid">${STAMPS.map((s) => { const r = T[s[0]]; return `<div class="lf-st">${stampSvg(s, !!r)}<b>${esc(s[1])}</b><span class="muted sm">${esc(s[2])}${r ? ` · ${esc(r.n)}×` : ""}</span></div>`; }).join("")}</div>
        <button class="btn ghost pt-go" data-pt-mx>Back to ${nm()}</button></section>`; }
    if (md === "card") { const d = cardD || today(), O = opts(d), msg = cardI < 0 ? cardTxt : O[cardI] || O[0];
      return `<section class="pt">${top}<p class="eyebrow">Postcard</p><h1>From ${nm()}, ${esc(d === today() ? "today" : dLbl(d))}</h1>
        <canvas id="lf-cv" width="1080" height="1080" class="lf-cv" aria-label="Postcard preview"></canvas>
        <h2 class="pt-h2">Pick a message</h2><div class="lf-opts">${O.map((o, i) => `<button class="chip${cardI === i ? " on" : ""}" data-lf-o="${i}" aria-pressed="${cardI === i}">${esc(o)}</button>`).join("")}</div>
        <label class="lf-own">Or write your own: <input id="lf-own" maxlength="90" autocomplete="off" value="${esc(cardTxt)}"></label>
        <div class="pt-acts"><button class="btn primary" data-lf-share>Share postcard</button><button class="btn ghost" data-pt-mx>Back</button></div>
        <p class="muted fine">Nothing leaves your phone unless you share it. The card shows only the message above, ${nm()}, and the app's name. No health details.</p></section>`; }
    return "";
  }
  function paint(m) { const cv = $("#lf-cv", m); if (!cv) return; const c = cv.getContext("2d"), d = cardD || today(), O = opts(d), msg = (cardI < 0 ? cardTxt : O[cardI] || O[0]) || O[0], p = P();
    c.fillStyle = "#2a2114"; c.fillRect(0, 0, 1080, 1080); c.strokeStyle = "#FFB547"; c.lineWidth = 14; c.setLineDash([]); c.strokeRect(40, 40, 1000, 1000); c.lineWidth = 4; c.setLineDash([18, 14]); c.strokeRect(70, 70, 940, 940); c.setLineDash([]);
    const svg = draw(p.look || "g", "happy", 3, "", wear()).replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="504" ');
    const im = new Image(); im.onload = () => { c.drawImage(im, 340, 110, 400, 504); text(); }; im.onerror = text; im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    function text() { c.fillStyle = "#FFB547"; c.font = "700 46px system-ui, sans-serif"; c.textAlign = "center"; c.fillText(`${p.name || "Your bot"} says:`, 540, 690);
      c.fillStyle = "#F3ECDF"; c.font = "600 52px system-ui, sans-serif"; const W = msg.split(" "), L = []; let s = ""; for (const w of W) { const t = s ? s + " " + w : w; if (c.measureText(t).width > 860) { L.push(s); s = w; } else s = t; } if (s) L.push(s);
      L.slice(0, 4).forEach((l, i) => c.fillText(l, 540, 770 + i * 66)); c.fillStyle = "#b8b0a0"; c.font = "500 32px system-ui, sans-serif"; c.fillText("Made with Spare Brain, a free app", 540, 990); }
  }
  function bind(m) {
    const f = F(); let funK = null;
    $$("[data-lf-fun]", m).forEach((b) => b.onclick = () => { funK = b.dataset.lfFun; const box = $(".lf-note", m); if (funK === "smile" && box) { box.hidden = false; $("#lf-note", m).focus(); return; } add(); });
    const add = (note) => { f.L.push({ k: funK, d: today(), at: Date.now(), ...(note ? { note } : {}) }); if (f.L.length > 400) f.L.splice(0, f.L.length - 400); save(); toast("Saved to your scrapbook."); H.render(); };
    const sv = $("[data-lf-save]", m); if (sv) sv.onclick = () => add(($("#lf-note", m).value || "").trim().slice(0, 80));
    $$("[data-lf-on]", m).forEach((b) => b.onchange = () => { f.on[b.dataset.lfOn] = b.checked; save(); });
    const aw = $("#lf-away", m); if (aw) aw.onchange = () => { P().away = aw.checked; save(); };
    $$("[data-lf-pg]", m).forEach((b) => b.onclick = () => { page = Math.max(0, page + +b.dataset.lfPg); H.render(); window.scrollTo(0, 0); });
    $$("[data-lf-card]", m).forEach((b) => b.onclick = () => { cardD = b.dataset.lfCard; cardI = 0; cardTxt = ""; openMode("card"); });
    $$("[data-lf-o]", m).forEach((b) => b.onclick = () => { cardI = +b.dataset.lfO; cardTxt = ""; H.render(); });
    const own = $("#lf-own", m); if (own) own.oninput = () => { cardTxt = own.value.slice(0, 90); cardI = cardTxt.trim() ? -1 : 0; $$("[data-lf-o]", m).forEach((x) => { x.classList.toggle("on", cardI === +x.dataset.lfO); x.setAttribute("aria-pressed", String(cardI === +x.dataset.lfO)); }); paint(m); };
    const sh = $("[data-lf-share]", m); if (sh) sh.onclick = () => { const cv = $("#lf-cv", m); cv.toBlob(async (bl) => { const file = new File([bl], `postcard-${cardD || today()}.png`, { type: "image/png" });
      try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file] }); return; } } catch (e) { if (e && e.name === "AbortError") return; }
      const a = document.createElement("a"); a.href = URL.createObjectURL(bl); a.download = file.name; document.body.appendChild(a); a.click(); a.remove(); toast("Postcard saved as a picture."); }, "image/png"); };
    paint(m);
  }
  return { home, settings, modeV, bind, tick, stampsUp, reset: () => { page = 0; } };
})();

// ---- views ----
// ---- v220 phase 2/3: outfits. Hats sit beside the antenna; nothing covers the light. ----
const AN = { g: { h: [80, 71, 1], b: [100, 136], s: [126, 194] }, y: { h: [82, 83, 1], b: [100, 141], s: [130, 192] }, c: { h: [100, 104, .55], b: [100, 163, .72], s: [53, 153, .75] }, l: { h: [100, 91, 1], b: [100, 151], s: [58, 156] } };
function accSvg(k, look) {
  const a = AN[look] || AN.g, [hx, hy, sc] = a.h, [cx, cy] = SCR[look] || SCR.g, ln = 'stroke="#4a3b2f" stroke-width="1.6"';
  const hat = (inner) => `<g transform="translate(${hx} ${hy}) scale(${sc}) rotate(${look === "c" || look === "l" ? 0 : -10})">${inner}</g>`;
  if (k === "beanie") return hat(`<path d="M-17 0Q-17-22 0-23Q17-22 17 0Z" fill="#5B7DB1" ${ln}/><rect x="-18" y="-4" width="36" height="8" rx="3" fill="#EDE6D3" ${ln}/><circle cx="0" cy="-25" r="5" fill="#EDE6D3" ${ln}/>`);
  if (k === "party") return hat(`<path d="M-13 0L0-32L13 0Z" fill="#E58FB0" ${ln}/><path d="M-8-11L8-11M-4.5-21L4.5-21" stroke="#FFF1C4" stroke-width="3"/><circle cx="0" cy="-33" r="4" fill="#FFD27A" ${ln}/>`);
  if (k === "crown") return hat(`<path d="M-15 0V-17L-7.5-8L0-20L7.5-8L15-17V0Z" fill="#F2C14E" ${ln}/><circle cx="0" cy="-6" r="2.6" fill="#D9534F"/>`);
  if (k === "pumpkin") return hat(`<ellipse cx="0" cy="-9" rx="13" ry="10" fill="#E8833A" ${ln}/><path d="M-4-17Q0-4 4-17M0-18V-9" stroke="#b8601f" stroke-width="1.4" fill="none"/><path d="M0-19q1-6 5-7" stroke="#5c7a3a" stroke-width="3" fill="none" stroke-linecap="round"/>`);
  if (k === "flower") return hat(`<g transform="translate(0 -8)">${[0, 72, 144, 216, 288].map((r) => `<ellipse cx="0" cy="-6.5" rx="4.2" ry="6.2" fill="#F6A6C1" ${ln} transform="rotate(${r})"/>`).join("")}<circle r="4" fill="#FFD27A" ${ln}/></g>`);
  if (k === "glasses" || k === "shades") { const f = k === "shades" ? 'fill="#2b2b2b" fill-opacity=".88"' : 'fill="#fff" fill-opacity=".15"'; return `<g ${ln.replace("1.6", "2.2")}><circle cx="${cx - 11}" cy="${cy - 3}" r="8.5" ${f}/><circle cx="${cx + 11}" cy="${cy - 3}" r="8.5" ${f}/><path d="M${cx - 2.5} ${cy - 4}q2.5-2 5 0" fill="none"/></g>`; }
  if (k === "bow") { const [x, y, bs = 1] = a.b; return `<g ${ln} transform="translate(${x} ${y}) scale(${bs}) translate(${-x} ${-y})"><path d="M${x} ${y}l-13-7v14z" fill="#D9534F"/><path d="M${x} ${y}l13-7v14z" fill="#D9534F"/><circle cx="${x}" cy="${y}" r="3.6" fill="#b63c38"/></g>`; }
  if (k === "star" || k === "leaf") { const [x, y, ss = 1] = a.s, inner = accSt(k, x, y); return ss === 1 ? inner : `<g transform="translate(${x} ${y}) scale(${ss}) translate(${-x} ${-y})">${inner}</g>`; }
  return "";
}
function accSt(k, x, y) { const ln = 'stroke="#4a3b2f" stroke-width="1.6"';
  if (k === "star") { let d = ""; for (let i = 0; i < 10; i++) { const r = i % 2 ? 3.4 : 8, t = Math.PI / 5 * i - Math.PI / 2; d += (i ? "L" : "M") + (x + r * Math.cos(t)).toFixed(1) + " " + (y + r * Math.sin(t)).toFixed(1); } return `<path d="${d}Z" fill="#FFD27A" ${ln}/>`; }
  return `<g transform="rotate(-25 ${x} ${y})"><path d="M${x} ${y - 9}Q${x + 9} ${y} ${x} ${y + 9}Q${x - 9} ${y} ${x} ${y - 9}Z" fill="#D9822B" ${ln}/><path d="M${x} ${y - 8}V${y + 11}" stroke="#8a4f17" stroke-width="1.3"/></g>`;
  return "";
}
const SHOP = [["bow", "Bow tie", 4], ["star", "Star sticker", 4], ["glasses", "Round glasses", 6], ["flower", "Flower", 6], ["party", "Party hat", 8], ["crown", "Little crown", 12]];
const SEAS_N = { beanie: "Winter beanie", pumpkin: "Tiny pumpkin", flower: "Spring flower", shades: "Summer shades", leaf: "Autumn leaf" };
function season() { const n = new Date(), m = n.getMonth(), d = n.getDate(); if (m === 9 && d >= 20) return "pumpkin"; if (m === 11 || m < 2) return "beanie"; if (m < 5) return "flower"; if (m < 8) return "shades"; return "leaf"; }
function wear() { const p = P(); if (p.wear === "none") return ""; if (p.wear && (p.acc || []).includes(p.wear)) return p.wear; return p.season === false ? "" : season(); }

// ---- care helpers ----
function mark(k) { const p = P(), d = today(); p.own ||= {}; (p.own[d] ||= []).includes(k) || p.own[d].push(k); Object.keys(p.own).sort().slice(0, -21).forEach((x) => delete p.own[x]); save(); }
let wl = null;
async function wake() { try { if (navigator.wakeLock && !wl) { wl = await navigator.wakeLock.request("screen"); wl.addEventListener?.("release", () => { wl = null; }); } } catch (e) { wl = null; } }
function unwake() { try { wl && wl.release(); } catch (e) {} wl = null; }

// ---- modes: hang out, stay with me, doodle, tell, hug, shop ----
let mode = null, mt = 0, mt2 = 0, mT0 = 0, mLine = "", stayK = "", crisis = false, quiet988 = false, said = "";
const HOBBY = ["I'm reading a tiny book. You do your thing.", "Tuning my dial to a quiet station.", "Counting the stripes on a pebble.", "Humming along to nothing in particular.", "Watching dust float in my light.", "Organizing my pebbles by color. Again."];
const TASKS = [["dishes", "Dishes", "washing my tiny cup"], ["laundry", "Laundry", "folding my little cloth"], ["paper", "Paperwork", "sorting my sticky notes"], ["tidy", "Tidying", "dusting my dial"], ["email", "Email", "clearing static off my screen"], ["ready", "Getting ready", "polishing my antenna"], ["study", "Studying", "reading my manual"], ["other", "Something else", "doing a small chore of my own"]];
const CHORE = [[/dish|wash|cup|plate|kitchen/i, "washing my tiny cup"], [/laundr|cloth|fold|sheet/i, "folding my little cloth"], [/e-?mail|inbox|message|text|call/i, "clearing static off my screen"], [/paper|bill|form|tax|mail|budget/i, "sorting my sticky notes"], [/tidy|clean|vacuum|sweep|trash|declutter/i, "dusting my dial"], [/shower|bath|teeth|dress|ready|shave/i, "polishing my antenna"], [/study|read|homework|learn|class/i, "reading my manual"], [/cook|meal|food|eat/i, "stirring a pretend pot"]];
const choreFor = (t) => (CHORE.find(([r]) => r.test(t)) || [0, "doing a small chore of my own"])[1];
let stayT = null, stayEd = false;
const CARE_ST = [["checkin", "Check-in"], ["meds", "Take meds"], ["water", "Drink water"], ["eat", "Eat something"], ["move", "Move a little"]];
const CARE_CH = { meds: "checking my battery", water: "topping off my coolant", eat: "having a tiny snack of static", move: "rolling around my corner" };
const HEARD = ["Tell me everything. I've got all day.", "I could listen to this forever.", "Static-free reception. I got all of it.", "That's interesting. Thank you for telling me.", "I love when you tell me about stuff."];
const CRISIS = { test: (t) => H.crisis(t) }; /* v339: same in-context reading as the help box, so "not suicidal" isn't treated as a crisis and "dont want to be alive" is */
const ASKS = [["water", "My battery's low. Drink some water with me?"], ["stand", "Stand up and stretch with me? Sitting up tall counts too."], ["window", "Look out a window with me for a minute?"], ["tidy", "Help me tidy one tiny thing? Anything at all."], ["breath", "Three slow breaths with me?"]];
const askNow = () => ASKS[Math.floor(Date.now() / 864e5) % ASKS.length];
function stopMode() { clearInterval(mt); clearInterval(mt2); mt = mt2 = 0; unwake(); humOff(); buzzOff(); if (hugRad) { hugRad = false; radResume(); } }
let hugRad = false; // v233: radio paused for the hug
const HG = () => (P().hg ||= { hum: false, bz: false, keep: false, rad: "keep" });
function hugStart() { const g = HG(); if (g.hum) humOn(); if (g.bz) buzzOn(); const r = rad(); if (g.rad === "pause" && r && r.on()) { r.stop(); hugRad = true; } }
function openMode(m) { stopMode(); mode = m; if (m === "book") LIFE.reset(); mT0 = Date.now(); crisis = quiet988 = false; said = ""; stayK = ""; stayT = null; if (m === "hug") { H.render(); hugStart(); window.scrollTo(0, 0); return; } if (m === "hang") { mLine = hobPick(); wake(); mt = setInterval(hangTick, 20000); } H.render(); window.scrollTo(0, 0); }
// v296: a small, slow animation for each hang-out line, so the bot visibly does what it says.
const KNOB = { g: [120, 168, 11], y: [124, 168, 12], c: [136, 180, 11], l: [122, 172, 12] }, LIGHT = { g: [100, 26], y: [124, 50], c: [148, 140], l: [122, 172] }, NOTE = { g: [150, 150], y: [156, 140], c: [172, 150], l: [164, 130] }, PROPY = { g: -4, y: -20, c: -44, l: -14 };
const peb = (x, fill, cls = "") => `<ellipse class="${cls}" cx="${x}" cy="30" rx="11" ry="7.5" fill="${fill}" stroke="#5a5448" stroke-width="1.5"/>`;
// v296: seasonal hang-out activities, by date window (month*100+day). They show up more often than the everyday ones while in season.
const PROP = (inner) => `<svg class="pt-prop" viewBox="0 0 120 44" aria-hidden="true">${inner}</svg>`;
const SEAS = [
  [1001, 1031, "Carving a tiny pumpkin.", "down", () => "", () => PROP(`<path d="M60 9q-1-5 3-7" stroke="#5f7350" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="60" cy="27" rx="20" ry="15" fill="#E8833A" stroke="#a5531c" stroke-width="1.5"/><path d="M52 14q-3 13 0 26M68 14q3 13 0 26" stroke="#c96a26" stroke-width="1.3" fill="none"/><g fill="#5a2d0c"><path class="pt-cv pt-cv1" d="M50 25l4-6 4 6z"/><path class="pt-cv pt-cv2" d="M62 25l4-6 4 6z"/><path class="pt-cv pt-cv3" d="M49 31q11 8 22 0l-4 2-3-2-4 3-4-3-3 2z"/></g>`)],
  [922, 1130, "Raking up a little pile of leaves.", "down", () => "", () => PROP(`<path d="M38 40q22-16 44 0z" fill="#B5652E"/><path d="M44 40q16-10 32 0z" fill="#D9862F"/>${[[30, "#D9862F", 1], [60, "#C0472D", 2], [86, "#E3B341", 3]].map(([x, c, k]) => `<ellipse class="pt-leaf pt-leaf${k}" cx="${x}" cy="4" rx="4.5" ry="2.6" fill="${c}"/>`).join("")}`)],
  [1201, 1231, "Putting tinsel on a tiny tree.", "down", () => "", () => PROP(`<rect x="56" y="36" width="8" height="7" fill="#7c5236"/><path d="M60 2L40 37h40z" fill="#4E8A5A" stroke="#2f5e3a" stroke-width="1.5" stroke-linejoin="round"/><path class="pt-tin" d="M51 18q9 5 18 0M46 27q14 6 28 0" stroke="#E6E9EE" stroke-width="2" fill="none" stroke-linecap="round" stroke-dasharray="40" stroke-dashoffset="40"/><g fill="#FFD27A"><circle class="pt-tw pt-tw1" cx="60" cy="3" r="2.4"/><circle class="pt-tw pt-tw2" cx="53" cy="31" r="1.8"/><circle class="pt-tw pt-tw3" cx="67" cy="22" r="1.8"/></g>`)],
  [1201, 131, "Hanging a string of tiny lights.", "down", () => "", () => PROP(`<path d="M14 10q23 14 46 0t46 0" stroke="#5a5448" stroke-width="1.5" fill="none"/>${[[24, 15, "#F07B6B"], [42, 17, "#FFD27A"], [60, 10, "#8FD1A8"], [78, 15, "#8FA8FF"], [96, 17, "#F59CA9"]].map(([x, y, c], k) => `<ellipse class="pt-bulb pt-bulb${k + 1}" cx="${x}" cy="${y + 4}" rx="3.2" ry="4.4" fill="${c}"/>`).join("")}`)],
  [1215, 228, "Watching snow fall past my window.", "up", (lk) => [[24, 1], [62, 2], [150, 3], [180, 4], [108, 5], [40, 6], [168, 7]].map(([x, k]) => `<circle class="pt-snow pt-snow${k}" cx="${x}" cy="6" r="3.8" fill="#F3F1EA"/>`).join(""), () => ""],
  [201, 214, "Folding a little paper heart.", "down", () => "", () => PROP(`<path class="pt-heart" d="M60 38C40 26 44 10 54 12q5 1 6 6 1-5 6-6c10-2 14 14-6 26z" fill="#F59CA9" stroke="#b5596b" stroke-width="1.5" style="transform-origin:60px 25px"/>`)],
  [320, 531, "Watering a tiny flower.", "down", () => "", () => PROP(`<path d="M60 40V20" stroke="#5f7350" stroke-width="2.5"/><path d="M60 30q-8-2-9-8 7 0 9 8" fill="#7FB069"/>${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="60" cy="11" rx="3.4" ry="5.5" fill="#F59CA9" transform="rotate(${a} 60 16)"/>`).join("")}<circle cx="60" cy="16" r="3.2" fill="#FFD27A"/><g fill="#8FA8FF"><ellipse class="pt-drop pt-drop1" cx="48" cy="2" rx="1.6" ry="2.4"/><ellipse class="pt-drop pt-drop2" cx="72" cy="2" rx="1.6" ry="2.4"/></g>`)],
  [601, 831, "Watching a firefly blink.", "up", (lk) => `<g class="pt-fly"><circle cx="34" cy="70" r="10" fill="#FFF1A6" opacity=".3"/><circle cx="34" cy="70" r="3.4" fill="#FFF1A6"/></g>`, () => ""],
];
const md = () => { const d = new Date(); return (d.getMonth() + 1) * 100 + d.getDate(); };
const inWin = (a, b, m) => a <= b ? m >= a && m <= b : m >= a || m <= b;
const seasNow = () => { const m = md(); return SEAS.filter(([a, b]) => inWin(a, b, m)); };
function hobPick() { const sz = seasNow().map((x) => x[2]), pool = [...HOBBY, ...sz, ...sz]; return pool[Math.floor(Math.random() * pool.length)]; }
function hangArt(lk) {
  const sx = SEAS.find((x) => x[2] === mLine); if (sx) return [sx[3], sx[4](lk), sx[5](lk)];
  const i = Math.max(0, HOBBY.indexOf(mLine)), [kx, ky, kr] = KNOB[lk] || KNOB.g, [lx, ly] = LIGHT[lk] || LIGHT.g, [gx, gy] = NOTE[lk] || NOTE.g;
  const note = (x, y, k) => `<g class="pt-note pt-note${k}"><ellipse cx="${x}" cy="${y}" rx="5" ry="4" fill="#FFD27A"/><path d="M${x + 4.5} ${y}v-16l7 3" stroke="#FFD27A" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  const A = [
    ["down", "", `<svg class="pt-prop" viewBox="0 0 120 44" aria-hidden="true"><path d="M60 14L30 10v26l30 4z" fill="#F7EDCF" stroke="#7d6c4c" stroke-width="1.5"/><path d="M60 14l30-4v26l-30 4z" fill="#EFE3C0" stroke="#7d6c4c" stroke-width="1.5"/><path class="pt-page" d="M60 14l28-3.5v25l-28 4z" fill="#FBF4DE" stroke="#7d6c4c" stroke-width="1" style="transform-origin:60px 27px"/><path d="M36 18h18M36 23h18M36 28h14M66 18h18M66 23h18" stroke="#b8a982" stroke-width="1.3"/></svg>`],
    ["side", `<g class="pt-knob" style="transform-origin:${kx}px ${ky}px"><line x1="${kx}" y1="${ky}" x2="${kx}" y2="${ky - kr * .85}" stroke="#6b5a3c" stroke-width="2.6" stroke-linecap="round"/></g>`, ""],
    ["down", "", `<svg class="pt-prop" viewBox="0 0 120 44" aria-hidden="true">${peb(60, "#9a9488")}<path d="M53 25q0 5 1 10M60 23v14M67 25q0 5-1 10" stroke="#e8e2d2" stroke-width="1.8" fill="none" stroke-linecap="round"/><g fill="#FFB547"><circle class="pt-cnt pt-cnt1" cx="80" cy="12" r="3"/><circle class="pt-cnt pt-cnt2" cx="89" cy="12" r="3"/><circle class="pt-cnt pt-cnt3" cx="98" cy="12" r="3"/></g></svg>`],
    ["hum", note(gx, gy, 1) + note(gx, gy, 2), ""],
    ["up", [[-20, 8, 1], [14, -10, 2], [24, 12, 3], [-8, -20, 4], [30, -4, 2]].map(([dx, dy, k]) => `<circle class="pt-dust pt-dust${k}" cx="${lx + dx}" cy="${ly + dy}" r="2.6" fill="#FFF1C4"/>`).join(""), ""],
    ["down", "", `<svg class="pt-prop" viewBox="0 0 120 44" aria-hidden="true">${peb(36, "#C98B6B", "pt-pa")}${peb(60, "#8FA8C9")}${peb(84, "#B5C98F", "pt-pc")}</svg>`],
  ][i];
  return A;
}
function hangStage(lk, w) { const [f, ex, prop] = hangArt(lk); return `${draw(lk, f, 2, "", w, ex)}${prop.replace('class="pt-prop"', `class="pt-prop" style="margin-top:${PROPY[lk] ?? -14}px"`)}`; }
function hangTick() {
  const el = document.getElementById("pt-hl"); if (!el) { stopMode(); return; }
  if (Math.random() < .5) { const was = mLine; mLine = hobPick(); el.textContent = "“" + mLine + "”"; const hs = document.getElementById("pt-hs"); if (hs && was !== mLine) hs.innerHTML = hangStage(P().look || "g", wear()); }
  if (Date.now() - mT0 >= 5 * 60e3 && !doneOn(today()).has("hang")) { mark("hang"); const n = document.getElementById("pt-hn"); if (n) n.textContent = "That counts as hanging out today. Stay as long as you like."; }
}
// hug: low hum and Android-only slow buzz
let hum = null, bz = 0;
function humOn() { const ac = H.ac && H.ac(); if (!ac || hum) return; const n = ac.sampleRate * 3, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < n; i++) { l = (l + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = l * 3.5; }
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; s.loop = true; f.type = "lowpass"; f.frequency.value = 220; g.gain.value = 0.0001; g.gain.linearRampToValueAtTime(0.5, ac.currentTime + 2.5); s.connect(f).connect(g).connect(ac.destination); s.start(); hum = { s, g, ac }; }
function humOff() { if (!hum) return; const { s, g, ac } = hum; hum = null; try { g.gain.cancelScheduledValues(ac.currentTime); g.gain.setValueAtTime(g.gain.value, ac.currentTime); g.gain.linearRampToValueAtTime(0.0001, ac.currentTime + 1); setTimeout(() => { try { s.stop(); } catch (e) {} }, 1200); } catch (e) {} }
const canBuzz = () => typeof navigator.vibrate === "function";
function buzzOn() { if (!canBuzz() || bz) return; const t0 = Date.now(), go = () => { if (!HG().keep && Date.now() - t0 > 120e3) { HG().bz = false; save(); buzzOff(); const c = document.getElementById("pt-bz"); if (c) c.checked = false; return; } try { navigator.vibrate(1200); } catch (e) {} }; go(); bz = setInterval(go, 3200); }
function buzzOff() { if (bz) { clearInterval(bz); bz = 0; try { navigator.vibrate(0); } catch (e) {} } }
// doodle: Tobi adds small shapes now and then. Nothing is saved.
function dood(ctx, w, h, at) {
  const x = at ? at[0] : 50 + Math.random() * (w - 100), y = at ? at[1] : 50 + Math.random() * (h - 100), k = Math.floor(Math.random() * 4), col = ["#9DB08A", "#E3B341", "#E07A5F", "#A58FC4"][Math.floor(Math.random() * 4)];
  ctx.save(); ctx.translate(x, y); ctx.scale(1.7, 1.7); ctx.translate(-x, -y); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 3; ctx.lineCap = "round"; ctx.beginPath();
  if (k === 0) { for (let i = 0; i < 10; i++) { const r = i % 2 ? 5 : 12, t = Math.PI / 5 * i - Math.PI / 2; ctx[i ? "lineTo" : "moveTo"](x + r * Math.cos(t), y + r * Math.sin(t)); } ctx.closePath(); ctx.fill(); }
  else if (k === 1) { ctx.moveTo(x, y + 8); ctx.bezierCurveTo(x - 16, y - 4, x - 6, y - 14, x, y - 5); ctx.bezierCurveTo(x + 6, y - 14, x + 16, y - 4, x, y + 8); ctx.fill(); }
  else if (k === 2) { for (let t = 0; t < 14; t += .2) ctx[t ? "lineTo" : "moveTo"](x + Math.cos(t) * t * 1.1, y + Math.sin(t) * t * 1.1); ctx.stroke(); }
  else { ctx.arc(x, y, 7, 0, 7); ctx.fill(); for (let i = 0; i < 8; i++) { const t = i * Math.PI / 4; ctx.moveTo(x + Math.cos(t) * 10, y + Math.sin(t) * 10); ctx.lineTo(x + Math.cos(t) * 15, y + Math.sin(t) * 15); } ctx.stroke(); }
  ctx.restore(); return ["a little star", "a heart", "a swirl", "a tiny sun"][k];
}
// radio
let RAD = null; const STN = [["hop", "Lo-fi beats"], ["vapor", "Vapor wave"], ["rock", "Soft rock"], ["jazz", "Late jazz"]];
const rad = () => RAD || (RAD = window.NMRadio && H.ac ? window.NMRadio(H.ac) : null);
function radPlay(r) { const p = P(); r.setVol(p.vol ?? .5); /* v325: seasonal songs or the old endless stations */
  if (p.st === "songs") r.songs({ trk: p.trk || "auto", rot: !!p.rot, dj: p.dj === "some", seas: () => (window.NMRoom ? NMRoom.seas(new Date(), p.hem) : "winter"), on: (T) => { const n = document.getElementById("pt-now"); if (n) n.textContent = `Now playing: ${T.t}`; } });
  else r.play(p.st || "hop"); }
function radResume() { const p = P(), r = rad(); if (!r || !p.ron || hb() === "off" || r.on() || hugRad || toyRad) return; radPlay(r); }
let toyRad = false; // v233: radio paused while a toy is open
function radBoot() { // resume after reopening, at the first tap (phones block sound before that)
  const once = () => { document.removeEventListener("pointerdown", once, true); setTimeout(radResume, 50); }; if (P().ron) document.addEventListener("pointerdown", once, true);
  setInterval(() => { const r = rad(); if (!r) return; const toy = !!document.querySelector("dialog.clk[open]"); if (toy && r.on()) { r.stop(); toyRad = true; } else if (!toy && toyRad) { toyRad = false; radResume(); } }, 800); }
function songsV(on) { const p = P(), r = rad(); if (!r || !r.TRACKS) return ""; const sel = p.st === "songs", k = p.trk === "auto" ? `auto-${p.hem}` : p.trk, T = sel && on ? r.songNow() : null;
  const O = [...r.TRACKS.map((x) => [x.id, `${x.t} (${x.s})`]), ["auto-n", "Follow the season: northern half"], ["auto-s", "Follow the season: southern half"]];
  const rg = (lab, key, cur, opts) => `<div class="chips pt-sg pt-sgo" role="radiogroup" aria-label="${lab}"><span class="muted sm">${lab}:</span>${opts.map(([v, n]) => `<button class="chip${cur === v ? " on" : ""}" role="radio" aria-checked="${cur === v}" data-pt-so="${key}:${v}">${n}</button>`).join("")}</div>`;
  return `<h3 class="pt-h3">Seasonal songs</h3><p class="muted sm">Four short songs made for this app. Each one has an ending. Not a live broadcast.</p>
    <div class="chips pt-sg" role="radiogroup" aria-label="Seasonal song">${O.map(([v, n]) => `<button class="chip${sel && k === v ? " on" : ""}" role="radio" aria-checked="${sel && k === v}" data-pt-trk="${v}">${n}</button>`).join("")}</div>
    ${sel ? `${T ? `<div class="pt-rrow"><p class="sm pt-now" id="pt-now" aria-live="polite">Now playing: ${esc(T.t)}</p><button class="btn ghost sm" data-pt-nx>Next song</button></div>` : ""}
    ${rg("When a song ends", "rot", p.rot ? "1" : "0", [["0", "Play it again"], ["1", "Play a different one"]])}
    ${p.rot ? rg("Radio creature between songs", "dj", p.dj === "some" ? "some" : "off", [["off", "Off"], ["some", "Sometimes"]]) : ""}
    ${p.rot && p.dj === "some" ? `<p class="muted fine">Now and then, a second or two of quiet made-up babble between songs. No real words. Softer than the music.</p>` : ""}` : ""}
    <p class="muted fine">Sound may stop when the screen turns off. That depends on your phone.</p>`; }
let radFold = false; document.addEventListener("toggle", (e) => { if (e.target.matches?.('details[data-fold="pt-rad"]')) radFold = e.target.open; }, true); /* v327: stays open while picking songs */
function radioV() {
  const p = P(), r = rad(); if (!r) return ""; const on = r.on(), cur = r.st() || p.st || "hop";
  /* v327: Play/Stop and volume stay right here. Stations, songs and the details sit under one Show row. */
  return `<section class="pt-rad"><h2 class="pt-h2">Radio</h2><p class="muted sm">Soft music ${nm()} makes up as it goes. It keeps playing until you press Stop.</p>
    <div class="pt-rrow"><button class="btn ${on ? "ghost" : "primary"} sm" data-pt-play>${on ? "Stop" : "Play"}</button><label class="pt-vol">Volume <input type="range" id="pt-vol" min="0" max="100" value="${Math.round((p.vol ?? .5) * 100)}" aria-label="Radio volume"></label></div>
    <details class="fold" data-fold="pt-rad"${radFold ? " open" : ""}><summary><b>Stations and songs</b><span class="muted sm">Pick what plays. Now: ${esc((STN.find((x) => x[0] === cur) || [0, "Station"])[1])}</span></summary>
    <p class="muted sm">Once it's on, it plays all through the app and stays on next time, until you press Stop. After you reopen the app, it starts again at your first tap. It pauses while a toy is open.</p>
    <h3 class="pt-h3">Stations</h3><div class="chips pt-dial" role="radiogroup" aria-label="Station">${STN.map(([k, n]) => `<button class="chip${cur === k ? " on" : ""}" role="radio" aria-checked="${cur === k}" data-pt-st="${k}">${n}</button>`).join("")}</div>
    ${songsV(on)}</details></section>`;
}
function modeV() {
  const p = P(), lk = p.look || "g", w = wear(), top = `<div class="g-toprow"><button class="btn ghost sm" data-pt-mx hidden>← ${nm()}</button></div>`;
  if (mode === "book" || mode === "stamps" || mode === "card") return LIFE.modeV(mode, top);
  if (mode === "hang") return `<section class="pt">${top}<p class="eyebrow">Hang out</p><h1>Just hanging out</h1>
    <div class="pt-stage hg" id="pt-hs">${hangStage(lk, w)}</div><p class="pt-say" id="pt-hl" aria-live="polite">“${esc(mLine)}”</p>
    <p class="mv-how">Keep this screen open. After about 5 minutes, it counts as hanging out for today. There's nothing you need to do here, and you can leave any time.</p>
    <p class="muted sm" id="pt-hn">${doneOn(today()).has("hang") ? "You already hung out today. Stay as long as you like." : "Do whatever you like while this screen stays open. You can set your phone down face-up."}</p>
    <button class="btn ghost pt-go" data-pt-mx>Done</button></section>`;
  if (mode === "stay" && stayEd && stayT && stayT.id) { stayEd = false; // v226: after "Change it"
    if (!H.isDone(stayT.id, stayT.t0)) { if (stayT.top && H.inTop && !H.inTop(stayT.id)) { const old = H.title(stayT.id) || stayT.title; stayT = null; setTimeout(() => toast(`“${old}” is no longer in your Top 3, so here's your next task.`), 80); } else if (H.title) stayT = { ...stayT, title: H.title(stayT.id) || stayT.title }; } }
  if (mode === "stay") { const t = stayT ? [stayT.id, stayT.title, stayT.care ? CARE_CH[stayT.care] : choreFor(stayT.title)] : TASKS.find((x) => x[0] === stayK), L = stayT ? [] : (H.top3 ? H.top3() : []), ids = new Set(L.map((x) => x.id)), RL = stayT ? [] : (H.routines ? H.routines() : []).filter((x) => !ids.has(x.id)).slice(0, 6), gotC = doneOn(today()), CL = stayT ? [] : CARE_ST.filter(([k]) => p.nd[k] !== false);
    return `<section class="pt">${top}<p class="eyebrow">${t ? "Side by side" : "Do a task together"}</p><h1 class="${t ? "pt-tt" : ""}">${t ? esc(t[1]) : "What are you working on?"}</h1>${t && stayT && stayT.id && H.meta ? `<p class="pt-meta">${H.meta(stayT.id)}</p>` : ""}
    <div class="pt-stage">${draw(lk, t ? "happy" : "listen", 2, "", w)}</div>
    ${t && stayT && stayT.id && H.isDone && H.isDone(stayT.id, stayT.t0) ? `<p class="pt-say" aria-live="polite">“You did it: ${esc(t[1].toLowerCase())}. ${H.lateFor?.(stayT.id) ? `It's checked off for ${esc(H.lateFor(stayT.id))}. Today's is still to do.` : "It's checked off."}”</p><p class="mv-how">Pick the next one, or take a break. Either is fine.</p>
      <div class="pt-acts"><button class="btn primary" data-pt-next>Pick the next one</button><button class="btn ghost" data-pt-brk>Take a break</button></div>`
    : t ? `<p class="pt-say" aria-live="polite">“You: ${esc(t[1].toLowerCase())}. Me: ${t[2]}. Side by side.”</p>${stayT && stayT.id && H.canOpen && H.canOpen(stayT.id) ? `<p><button class="btn ghost" data-pt-open>Open the task screen again</button></p>` : ""}<p class="mv-how">Keep this screen open while you work. ${stayT && stayT.care ? "Tap “Done, log it” when you finish. It logs it for today." : stayT ? "Tap “Done, check it off” when you finish. It checks it off your List." : "Tap “I'm done” when you're done."} Or take a break. No timer.</p>
      <div class="pt-acts">${stayT && stayT.care ? `<button class="btn primary" data-pt-done="care">Done, log it</button>` : stayT ? `<button class="btn primary" data-pt-done="list">Done, check it off</button><button class="btn ghost" data-pt-edit>Edit details</button>` : `<button class="btn primary" data-pt-done>I'm done</button>`}<button class="btn ghost" data-pt-brk>Take a break</button></div>`
    : `${L.length ? `<h2 class="pt-h2">From your Top 3</h2><div class="pt-t3">${L.map(ltBtn).join("")}</div>` : ""}${RL.length ? `<h2 class="pt-h2">Today's routines</h2><div class="pt-t3">${RL.map(ltBtn).join("")}</div>` : ""}${stayT ? "" : `<h2 class="pt-h2">Daily care</h2>${CL.length ? `<div class="chips pt-tasks">${CL.map(([k, n]) => gotC.has(k) ? `<button class="chip pt-cdone" disabled aria-label="${n}, done today">✓ ${n}</button>` : `<button class="chip" data-pt-ct="${k}">${n}</button>`).join("")}</div><p class="muted fine">✓ means it's already logged today. Choose which ones show up in ${nm()}'s Settings, under Daily care nudges.</p>` : `<p class="muted sm">All turned off. Turn them on in ${nm()}'s Settings, under Daily care nudges.</p>`}`}<h2 class="pt-h2">Or pick a kind of task</h2><p class="muted">Pick one. ${nm()} does a little chore of its own next to you.</p><div class="chips pt-tasks">${TASKS.map(([k, n]) => `<button class="chip" data-pt-tk="${k}">${n}</button>`).join("")}</div>`}</section>`; }
  if (mode === "doodle") return `<section class="pt">${top}<p class="eyebrow">Doodle together</p><h1>Doodle together</h1>
    <div class="pt-drow">${draw(lk, "happy", 2, "sm", w)}<p class="pt-say sm" id="pt-dl" aria-live="polite">“Draw anything. Once you get going, I'll add a little bit in the empty spots.”</p></div>
    <div class="chips pt-dlv" role="radiogroup" aria-label="How much ${nm()} adds to your drawing"><span class="muted sm">How much ${nm()} adds to your drawing:</span>${[["little", "A little"], ["more", "More"], ["watch", "Just watch"]].map(([k, n]) => `<button class="chip${(p.dl || "little") === k ? " on" : ""}" role="radio" aria-checked="${(p.dl || "little") === k}" data-pt-dlv="${k}">${n}</button>`).join("")}</div>
    <div class="pt-cvw"><canvas id="pt-cvb" class="pt-cvl" width="680" height="760" aria-hidden="true"></canvas><canvas id="pt-cv" class="pt-cvl" width="680" height="760" aria-label="Drawing space"></canvas></div>
    <div class="pt-acts"><button class="btn ghost sm" data-pt-clr>Clear</button><button class="btn ghost sm" data-pt-mx>Done</button></div>
    <p class="muted fine">This drawing isn't saved. It's gone when you leave this screen.</p></section>`;
  if (mode === "tell") { const D = p.dump || [];
    return `<section class="pt">${top}<p class="eyebrow">Tell ${nm()}</p><h1>Tell me about it</h1>
    <div class="pt-drow">${draw(lk, said ? "happy" : "listen", 2, "sm", w)}<p class="pt-say sm" aria-live="polite">“${esc(said || "Your favorite thing, a big idea, a bad day. Go as long as you want.")}”</p></div>
    ${quiet988 && !crisis ? `<p class="sm">If thoughts of suicide or self-harm are part of this, for you or someone else, you can call or text <a href="tel:988">988</a> any time.</p>` : ""}${crisis ? `<div class="pt-cri" role="alert"><p><b>That sounds really heavy. You deserve a real person right now.</b></p><p>If you're in danger right now, call your local emergency number. In the US, you can also call or text 988, the Suicide and Crisis Lifeline, any time, for free.</p>
      <div class="pt-acts"><a class="btn primary sm" href="tel:988">Call 988</a><a class="btn ghost sm" href="sms:988">Text 988</a><button class="btn ghost sm" data-pt-sos>Open SOS</button></div></div>` : ""}
    <label class="pt-own">Topic (optional) <input id="pt-tp" maxlength="40" autocomplete="off"></label>
    <textarea id="pt-tx" class="pt-tx" rows="7" maxlength="4000" aria-label="What's on your mind" placeholder="Type away..."></textarea>
    <button class="btn primary pt-go" data-pt-tell>Tell ${nm()}</button>
    <p class="muted fine">Saved on this phone only. Nobody else sees it. ${nm()} doesn't judge and doesn't give advice.</p>
    ${D.length ? `<details class="fold"><summary><b>Things you told me</b> <span class="muted sm">(${D.length})</span></summary>${D.map((e, i) => `<div class="pt-dump"><p class="sm"><b>${esc(e.tp || "No topic")}</b> <span class="muted">${new Date(e.at).toLocaleDateString()}</span></p><p class="sm">${esc(e.t)}</p><button class="btn ghost sm" data-pt-del="${i}">Delete</button></div>`).join("")}</details>` : ""}</section>`; }
  if (mode === "hug") return `<section class="pt">${top}<p class="eyebrow">Hug</p><h1>Heavy blanket hug</h1>
    <div class="pt-stage pt-hug">${draw(lk, "calm", 2, "", w)}<div class="pt-blk" aria-hidden="true"></div></div>
    <p class="pt-say">“Settle in. Stay as long as you like.”</p>
    <p class="pt-hugtip"><b>Hug ${nm()} close to your chest.</b> Wrap your hands around the phone and squeeze gently.${canBuzz() ? ` Turn on the slow buzz below to feel ${nm()} hug you back.` : ""}</p>
    <label class="pt-chk"><input type="checkbox" id="pt-hum" ${HG().hum ? "checked" : ""}> Low hum</label>
    ${canBuzz() ? `<label class="pt-chk"><input type="checkbox" id="pt-bz" ${HG().bz ? "checked" : ""}> Slow buzz</label>
    <label class="pt-chk pt-sub"><input type="checkbox" id="pt-bzk" ${HG().keep ? "checked" : ""}> Keep buzzing until I turn it off</label>
    <p class="muted fine pt-sub">${HG().keep ? "Buzzing nonstop uses more battery." : "Stops on its own after 2 minutes. Keeping it on uses more battery."}</p>` : ""}
    ${(rad() && (rad().on() || hugRad)) || HG().rad === "pause" ? `<div class="chips pt-hgr" role="radiogroup" aria-label="Radio during the hug"><span class="muted sm">Radio during the hug:</span>${[["keep", "Keep playing"], ["pause", "Pause"]].map(([k, n]) => `<button class="chip${HG().rad === k ? " on" : ""}" role="radio" aria-checked="${HG().rad === k}" data-pt-hgr="${k}">${n}</button>`).join("")}</div>` : ""}
    <p class="muted fine pt-hgsv">These choices are saved until you change them.</p>
    <p class="muted sm"><b>Real pressure on your body helps more than a picture on a screen.</b> Try a heavy blanket, a pillow on your lap, wrapping your arms around yourself and squeezing, or leaning your back against a wall.</p>
    <button class="btn ghost pt-go" data-pt-hugd>Done</button></section>`;
  if (mode === "shop") { const own = p.acc || [], s = season();
    return `<section class="pt">${top}<p class="eyebrow">Closet</p><h1>Pebble shop</h1>
    <div class="pt-stage">${room(draw(lk, "happy", 2, "", w))}</div><p class="muted">You have <b>${esc(p.pb)}</b> pebbles to spend. Anything you buy is yours to keep. Nothing ever goes away.</p>
    <h2 class="pt-h2">Wear</h2><div class="chips">
      <button class="chip" aria-pressed="${!p.wear && p.season !== false}" data-pt-wr="">Season: ${SEAS_N[s]}</button>
      ${own.map((k) => `<button class="chip" aria-pressed="${p.wear === k}" data-pt-wr="${k}">${SHOP.find((x) => x[0] === k)[1]}</button>`).join("")}
      <button class="chip" aria-pressed="${p.wear === "none" || (!p.wear && p.season === false)}" data-pt-wr="none">Nothing</button></div>
    <label class="pt-chk"><input type="checkbox" id="pt-sea" ${p.season === false ? "" : "checked"}> Switch to a seasonal outfit on its own when the season changes</label>
    <h2 class="pt-h2">Shop</h2><div class="pt-shop">${SHOP.filter(([k]) => !own.includes(k)).map(([k, n, c]) => `<div class="pt-item"><svg viewBox="0 0 200 252" class="pt-bot sm" aria-hidden="true">${accPreview(k)}</svg><span><b>${n}</b><span class="muted sm">${c} pebbles</span></span><button class="btn ghost sm" data-pt-buy="${k}" ${p.pb < c ? "disabled" : ""}>${p.pb < c ? `Need ${c - p.pb} more` : "Get it"}</button></div>`).join("") || `<p class="muted sm">You have everything. Nice closet.</p>`}</div>${roomShop()}</section>`; }
  return "";
}
// v325: room, shelf and decorations. Uses the same pebbles and the same keep-forever rule as outfits.
const room = (b) => (window.NMRoom ? NMRoom.html(P(), b) : b);
const RM = () => (P().room ||= {});
function roomShop() { const R = window.NMRoom; if (!R) return ""; const p = P(), r = RM(), own = (p.deco || []).filter((k) => R.DECO.some((d) => d[0] === k)), sh = R.shelf(p), fs = R.seas(new Date(), r.hem === "s" ? "s" : "n");
  const bgk = r.bg === "auto" ? `auto-${r.hem}` : r.bg && r.bg !== "plain" ? r.bg : "plain";
  const BGO = [["plain", "Plain (how it looks now)"], ["auto-n", "Change with the seasons: northern half of the world"], ["auto-s", "Change with the seasons: southern half of the world"], ...R.BG.map(([k, n]) => [k, `Always ${n.toLowerCase()}`])];
  const nm2 = (k) => R.DECO.find((d) => d[0] === k)[1];
  const list = R.DECO.filter(([k]) => !own.includes(k)).sort((a, b) => (b[3] === fs) - (a[3] === fs));
  return `<h2 class="pt-h2">Room</h2><p class="muted sm">A background for ${nm()}'s screen. It only shows here and on ${nm()}'s main screen.</p>
    <div class="chips pt-rmb" role="radiogroup" aria-label="Room background">${BGO.map(([k, n]) => `<button class="chip${bgk === k ? " on" : ""}" role="radio" aria-checked="${bgk === k}" data-pt-rbg="${k}">${n}</button>`).join("")}</div>
    <p class="muted fine">Seasons switch on the first of December, March, June and September. Nothing is looked up. You pick the half of the world.</p>
    <label class="pt-chk"><input type="checkbox" id="pt-rlt" ${r.lt ? "checked" : ""}> Festive lights</label>
    <label class="pt-chk"><input type="checkbox" id="pt-rpk" ${r.pk ? "checked" : ""}> Autumn pumpkins</label>
    <p class="muted fine">These stay off unless you turn them on. They show any time of year while on.</p>
    <h2 class="pt-h2">Shelf</h2><p class="muted sm">Three spots. Pick what sits in each one.</p>
    ${own.length ? `<div class="pt-shelf">${["Left spot", "Middle spot", "Right spot"].map((lb, i) => `<label class="pt-own">${lb} <select data-pt-sh="${i}"><option value="">Empty</option>${own.map((k) => `<option value="${k}"${sh[i] === k ? " selected" : ""}>${esc(nm2(k))}</option>`).join("")}</select></label>`).join("")}</div>` : `<p class="muted sm">Get a decoration below and it goes on the shelf.</p>`}
    <h2 class="pt-h2">Decorations</h2><p class="muted sm">On sale all year. Anything you buy stays yours.</p>
    <div class="pt-shop">${list.map(([k, n, c, se]) => `<div class="pt-item"><svg viewBox="0 0 40 40" class="pt-deco" aria-hidden="true">${R.decoSvg(k)}</svg><span><b>${n}</b><span class="muted sm">${c} pebble${c === 1 ? "" : "s"}${se && se === fs ? ` · Featured for ${se}` : ""}</span></span><button class="btn ghost sm" data-pt-dbuy="${k}" ${p.pb < c ? "disabled" : ""}>${p.pb < c ? `Need ${c - p.pb} more` : "Get it"}</button></div>`).join("") || `<p class="muted sm">You have every decoration. Cozy.</p>`}</div>`;
}
function roomBind(m) { const R = window.NMRoom; if (!R) return; const p = P();
  $$("[data-pt-rbg]", m).forEach((b) => b.onclick = () => { const v = b.dataset.ptRbg, r = RM(); if (v.startsWith("auto-")) { r.bg = "auto"; r.hem = v.slice(5); p.hem = r.hem; } else r.bg = v; save(); H.render(); });
  const lt = $("#pt-rlt", m); if (lt) lt.onchange = () => { RM().lt = lt.checked; save(); H.render(); };
  const pk = $("#pt-rpk", m); if (pk) pk.onchange = () => { RM().pk = pk.checked; save(); H.render(); };
  $$("[data-pt-sh]", m).forEach((sel) => sel.onchange = () => { const i = +sel.dataset.ptSh, v = sel.value, sh = [0, 1, 2].map((j) => (p.shelf || [])[j] || ""); if (v) sh.forEach((x, j) => { if (x === v) sh[j] = ""; }); sh[i] = (p.deco || []).includes(v) ? v : ""; p.shelf = sh; save(); H.render(); });
  $$("[data-pt-dbuy]", m).forEach((b) => b.onclick = () => { const it = R.DECO.find((x) => x[0] === b.dataset.ptDbuy); p.deco ||= []; const pb = Number(p.pb) || 0;
    if (!it || p.deco.includes(it[0]) || pb < it[2]) return; /* checked every time: no double charge, never below zero */
    b.disabled = true; p.pb = pb - it[2]; p.deco.push(it[0]); const sh = [0, 1, 2].map((j) => (p.shelf || [])[j] || ""), e = sh.indexOf(""); if (e >= 0) sh[e] = it[0]; p.shelf = sh; save(); toast(`${it[1]}: yours to keep.${e >= 0 ? " It's on the shelf." : ""}`); H.render(); });
}
function accPreview(k) { return draw(P().look || "g", "happy", 2, "", k).replace(/^<svg[^>]*>|<\/svg>$/g, ""); }
function modeBind(m) {
  const p = P();
  $$("[data-pt-mx]", m).forEach((b) => b.onclick = () => { stopMode(); mode = null; stayT = null; H.render(); window.scrollTo(0, 0); });
  if (mode === "book" || mode === "stamps" || mode === "card") LIFE.bind(m);
  $$("[data-pt-tk]", m).forEach((b) => b.onclick = () => { stayK = b.dataset.ptTk; wake(); H.render(); });
  $$("[data-pt-ct]", m).forEach((b) => b.onclick = () => { const k = b.dataset.ptCt; if (k === "checkin") { stopMode(); mode = null; H.nav("checkin"); return; } stayT = { care: k, title: CARE_ST.find((x) => x[0] === k)[1] }; wake(); H.render(); });
  $$("[data-pt-lt]", m).forEach((b) => b.onclick = () => { const x = [...(H.top3 ? H.top3() : []), ...(H.routines ? H.routines() : [])].find((y) => y.id === b.dataset.ptLt); if (!x) return; stayT = { ...x, t0: Date.now(), top: (H.top3 ? H.top3() : []).some((y) => y.id === x.id) }; if (H.startWith && H.startWith(x.id, x.title)) return; wake(); H.render(); });
  const dn = $("[data-pt-done]", m); if (dn) dn.onclick = () => { if (dn.dataset.ptDone === "care" && stayT) { const k = stayT.care; stayT = null; H.logTrk(k); mark(k); mark("stay"); toast("Logged. Nice work. What's next?"); H.render(); window.scrollTo(0, 0); return; }
    if (dn.dataset.ptDone === "list" && stayT) { const id = stayT.id; H.doneTask(id, () => { stayT = null; mark("stay"); setTimeout(() => window.scrollTo(0, 0)); }); return; } mark("stay"); stayK = ""; toast("Nice work. That counts. What's next?"); H.render(); window.scrollTo(0, 0); };
  const nx = $("[data-pt-next]", m); if (nx) nx.onclick = () => { stayT = null; stayK = ""; H.render(); window.scrollTo(0, 0); };
  const pe = $("[data-pt-edit]", m); if (pe) pe.onclick = () => { if (!stayT || !stayT.id || !H.edit) return; stayEd = true; H.edit(stayT.id); };
  const op = $("[data-pt-open]", m); if (op) op.onclick = () => { if (stayT && H.startWith) H.startWith(stayT.id, stayT.title); };
  const bk = $("[data-pt-brk]", m); if (bk) bk.onclick = () => { stopMode(); mode = null; stayT = null; toast("Opening Toys for your break. Breaks count too."); if (H.toys) H.toys(); else H.render(); };
  const cv = $("#pt-cv", m); if (cv) { const ctx = cv.getContext("2d"); let dr = false, lx = 0, ly = 0; ctx.lineWidth = 6; ctx.lineCap = ctx.lineJoin = "round"; ctx.strokeStyle = "#4a3b2f";
    const pt = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; };
    cv.onpointerdown = (e) => { dr = true; [lx, ly] = pt(e); cv.setPointerCapture?.(e.pointerId); e.preventDefault(); };
    cv.onpointermove = (e) => { if (!dr) return; const [x, y] = pt(e); ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(x, y); ctx.stroke(); lx = x; ly = y; };
    // v232: the bot follows your lead, draws underneath your lines, in empty space, at a calm pace
    const cb = $("#pt-cvb", m), bx = cb.getContext("2d"), spots = []; let nS = 0, lastUp = 0, lastAdd = Date.now(), nAdd = 0;
    const PACE = { little: [3, 4000, 20000, 15], more: [1, 2500, 10000, 30] };
    const empty = () => { let best = null, bs = 1e9; let img; try { img = ctx.getImageData(0, 0, cv.width, cv.height).data; } catch (e) { img = null; }
      for (let i = 0; i < 30; i++) { const x = 50 + Math.random() * (cv.width - 100), y = 50 + Math.random() * (cv.height - 100); let sc = 0;
        if (img) for (let dy = -40; dy <= 40; dy += 8) for (let dx = -40; dx <= 40; dx += 8) { const px = Math.round(x + dx), py = Math.round(y + dy); if (img[(py * cv.width + px) * 4 + 3] > 0) sc++; }
        for (const [sx, sy] of spots) if (Math.hypot(sx - x, sy - y) < 70) sc += 50;
        if (sc < bs) { bs = sc; best = [x, y]; } if (sc === 0) break; }
      return bs < 6 ? best : null; };
    cv.onpointerup = cv.onpointercancel = () => { if (dr) { nS++; lastUp = Date.now(); } dr = false; };
    clearInterval(mt); mt = setInterval(() => { if (!document.getElementById("pt-cv")) { stopMode(); return; } const P2 = PACE[P().dl || "little"]; if (!P2 || dr) return;
      const now = Date.now(); if (nS < P2[0] || now - lastUp < P2[1] || now - lastAdd < P2[2] || nAdd >= P2[3]) return;
      const at = empty(); if (!at) return; spots.push(at); nS = 0; lastAdd = now; nAdd++; const w = dood(bx, cb.width, cb.height, at), el = document.getElementById("pt-dl"); if (el) el.textContent = `“I added ${w}.”`; }, 1000);
    $$("[data-pt-dlv]", m).forEach((b) => b.onclick = () => { P().dl = b.dataset.ptDlv; save(); $$("[data-pt-dlv]", m).forEach((c) => { const on = c === b; c.classList.toggle("on", on); c.setAttribute("aria-checked", on); }); const el = document.getElementById("pt-dl"); if (el) el.textContent = b.dataset.ptDlv === "watch" ? "“I'll just watch. This is all yours.”" : b.dataset.ptDlv === "more" ? "“Ooh, okay. I'll join in more.”" : "“I'll add a little bit now and then.”"; });
    const cl = $("[data-pt-clr]", m); if (cl) cl.onclick = () => { ctx.clearRect(0, 0, cv.width, cv.height); bx.clearRect(0, 0, cb.width, cb.height); spots.length = 0; nAdd = 0; nS = 0; lastAdd = Date.now(); }; }
  const tl = $("[data-pt-tell]", m); if (tl) tl.onclick = () => { const t = $("#pt-tx", m).value.trim(), tp = $("#pt-tp", m).value.trim(); if (!t) return; p.dump ||= []; p.dump.unshift({ at: Date.now(), tp: tp.slice(0, 40), t: t.slice(0, 4000) }); if (p.dump.length > 50) p.dump.length = 50;
    crisis = CRISIS.test(t + ". " + tp); quiet988 = !crisis && H.softCrisis(t + ". " + tp); said = crisis ? "I'm really glad you told me. Please reach a person too." : HEARD[Math.floor(Math.random() * HEARD.length)]; mark("tell"); H.render(); window.scrollTo(0, 0); };
  const tx = $("#pt-tx", m); if (tx) tx.oninput = () => { if (CRISIS.test(tx.value) && !crisis) { crisis = true; said = "I'm here. Please reach a person too."; /* v330: show the crisis help in place; the text box is not rebuilt, so typing, the caret and phone keyboards are undisturbed */
    const t = document.createElement("template"); t.innerHTML = view(); const nd = $(".pt-drow", t.content), od = $(".pt-drow", m), cri = $(".pt-cri", t.content), own = $(".pt-own", m);
    if (nd && od) od.replaceWith(nd); if (cri && own && !$(".pt-cri", m)) { own.before(cri); const so = $("[data-pt-sos]", m); if (so) so.onclick = () => { stopMode(); mode = null; H.nav("sos"); }; } } };
  $$("[data-pt-del]", m).forEach((b) => b.onclick = () => { if (!confirm("Delete this note?")) return; p.dump.splice(+b.dataset.ptDel, 1); save(); H.render(); });
  const so = $("[data-pt-sos]", m); if (so) so.onclick = () => { stopMode(); mode = null; H.nav("sos"); };
  const hm = $("#pt-hum", m); if (hm) hm.onchange = () => { HG().hum = hm.checked; save(); hm.checked ? humOn() : humOff(); };
  const bzc = $("#pt-bz", m); if (bzc) bzc.onchange = () => { HG().bz = bzc.checked; save(); bzc.checked ? buzzOn() : buzzOff(); };
  const bzk = $("#pt-bzk", m); if (bzk) bzk.onchange = () => { HG().keep = bzk.checked; save(); if (bzk.checked && HG().bz) { buzzOff(); buzzOn(); } const n = bzk.closest("label").nextElementSibling; if (n) n.textContent = bzk.checked ? "Buzzing nonstop uses more battery." : "Stops on its own after 2 minutes. Keeping it on uses more battery."; };
  $$("[data-pt-hgr]", m).forEach((b) => b.onclick = () => { const v = b.dataset.ptHgr; HG().rad = v; save(); const r = rad(); if (v === "pause" && r && r.on()) { r.stop(); hugRad = true; } else if (v === "keep" && hugRad) { hugRad = false; radResume(); } $$("[data-pt-hgr]", m).forEach((c) => { const on = c === b; c.classList.toggle("on", on); c.setAttribute("aria-checked", on); }); });
  const hd = $("[data-pt-hugd]", m); if (hd) hd.onclick = () => { mark("hug"); stopMode(); mode = null; H.render(); };
  $$("[data-pt-wr]", m).forEach((b) => b.onclick = () => { const k = b.dataset.ptWr; p.wear = k || undefined; if (!k) p.season = true; save(); H.render(); });
  const se = $("#pt-sea", m); if (se) se.onchange = () => { p.season = se.checked; save(); H.render(); };
  roomBind(m);
  $$("[data-pt-buy]", m).forEach((b) => b.onclick = () => { const it = SHOP.find((x) => x[0] === b.dataset.ptBuy); if (!it || !(p.pb >= it[2]) || (p.acc || []).includes(it[0])) return; p.pb -= it[2]; p.acc ||= []; p.acc.push(it[0]); p.wear = it[0]; save(); toast(`${it[1]}: yours to keep.`); H.render(); });
}
// ---- Helper bot mode: off (gone everywhere), quiet (Toys only), around (small spots on main screens) ----
const hb = () => (P().hb || "around");
// ---- Bubble Crawl visits: small perks now and then, a rare big one, care perks once each a day, and a welcome-back treat after a break ----
function crawlVisit(r, mx) {
  const p = P(); if (!p.name || p.crawl === false || hb() === "off" || !r) return "";
  const now = Date.now(), d = today(), G = 20 * Math.pow(1.12, Math.max(0, (r.fl || 1) - 1)), fmt = (n) => Math.round(n).toLocaleString(), nmx = P().name;
  if (!p.cv || p.cv.d !== d) p.cv = { d, n: 0, care: [], f: 0 };
  p.cv.care ||= []; const gap = p.cl ? now - p.cl : 0; p.cl = now;
  bigV = false; lastV = null;
  const say = (why, rew) => { lastV = { why, rew }; return `${nmx} beeps in: “${why}” ${rew}`; };
  if (gap >= 30 * 60e3 && gap < 8 * 36e5) { // breaks of 8+ hours already get the welcome-back chest
    const h = gap / 36e5, g = Math.round(G * (1.5 + Math.min(h, 8) * 1.5)); r.gold = (r.gold || 0) + g; r.hp = mx; p.ses = now; p.brk = 0; bigV = true; save();
    return say("Welcome back. While you were away I went exploring on my own, and look what I saved for you.", `+${fmt(g)} gold, health refilled.`); }
  if (!p.ses || gap >= 30 * 60e3) { p.ses = now; p.brk = 0; }
  if (!p.brk && now - p.ses > 45 * 60e3) { p.brk = 1; save(); return say("We've been at it a while. If you take a break, I'll save up a treat for when you're back. No rush.", ""); }
  if (p.cv.f > 0) { p.cv.f--; save(); return ""; }
  if (Math.random() > (p.__qaVisit ? 1 : .25)) return "";
  p.cv.f = 2; p.cv.n++;
  const st = state(), bfBusy = r.bf && r.bf.fl === r.fl;
  let out;
  if (Math.random() < .06) { const g = Math.round(G * 5); r.gold = (r.gold || 0) + g; r.hp = mx; const bf = !bfBusy; if (bf) r.bf = { k: "dmg", fl: r.fl };
    bigV = true; out = say("Ooh, I found something shiny!", `+${fmt(g)} gold, health refilled${bf ? ", and +50% damage this floor" : ""}.`); }
  else {
    const order = st.low ? ["rest"] : ["water", "meds", "move", "eat", "checkin", "task", "clean", "calm", "stay", "hang", "tell", "hug", "swap"];
    const k = order.find((x) => st.got.has(x) && !p.cv.care.includes(x)) || (st.low && !p.cv.care.includes("rest") ? "rest" : "");
    if (k) { p.cv.care.push(k);
      const P2 = { rest: ["Low battery day. Here's a cozy blanket.", "blanket"], water: ["You drank water today. Here's a sip for you.", "heal"], meds: ["You took your meds today. I'll keep the goblins calm.", "calm"], move: ["You moved today. Borrow some of my energy.", "dmg"], eat: ["You ate today. Lucky snack.", "gold"] }[k] || ["You took care of yourself today. Sharp eyes.", "weak"];
      let [why, kk] = P2; if (["calm", "dmg", "gold", "weak"].includes(kk) && bfBusy) kk = "heal";
      const REW = { heal: "Health refilled.", calm: "Goblins won't swing this floor.", dmg: "+50% damage this floor.", gold: "+50% gold this floor.", weak: "More weak spots this floor.", blanket: "Health refilled, and goblins won't swing this floor." };
      if (kk === "heal") r.hp = mx; else if (kk === "blanket") { r.hp = mx; if (!bfBusy) r.bf = { k: "calm", fl: r.fl }; } else r.bf = { k: kk, fl: r.fl };
      out = say(why, REW[kk]); }
    else { const g = Math.max(2, Math.round(G * (.3 + Math.random() * .3))); r.gold = (r.gold || 0) + g; out = say(["I went poking around on my own and scrounged up a few coins.", "Found these behind a loose brick while I was exploring.", "I wandered down a side tunnel. Came back with pocket change.", "Look what I dug out of a bubble while you weren't looking.", "Just stopping by. Oh, and I found these."][Math.floor(Math.random() * 5)], `+${fmt(g)} gold.`); }
  }
  save(); return out;
}
// small spots used in Around mode
let lastV = null, bigV = false;
function pop(anchor) { // v223: the helper bot pops in during Bubble Crawl
  const v = lastV; lastV = null; const big = bigV; bigV = false; if (!v || hb() === "off") return;
  const host = (anchor && (anchor.closest(".bw-stage") || anchor.closest("dialog"))) || document.body; host.querySelector(".pt-pop")?.remove();
  const el = document.createElement("button"); el.type = "button"; el.className = "pt-pop" + (big ? " big" : ""); el.setAttribute("aria-label", `${nm()} visit. Tap to close.`);
  el.innerHTML = `${big ? '<span class="pt-pop-sp" aria-hidden="true">✦ ✧ ✦</span>' : ""}${draw(P().look || "g", "happy", state().lv, "sm", wear())}<span class="pt-pop-b"><b class="pt-pop-n">${nm()} says:</b>“${esc(v.why)}”<span class="pt-pop-r">${esc(v.rew)}</span><span class="pt-pop-x">Tap to close</span></span>`;
  host.appendChild(el); requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add("in")));
  const bye = () => { el.classList.remove("in"); el.classList.add("out"); setTimeout(() => el.remove(), 450); };
  el.onclick = bye; } // v231: stays until tapped, so slow readers can finish
let saidOpen = false;
function say(why, rew = "", once = false) { if (hb() !== "around" || !P().name || (once && saidOpen)) return false; if (once) saidOpen = true; lastV = { why, rew }; pop(); return true; } // v253: one-off line, tap to close. v256: only lines you did not ask for (once) are limited to one per open; game visits are not
function strip() {
  const p = P(); if (hb() !== "around") return "";
  if (!p.name) return `<button class="pt-strip" data-pet>${draw("g", "happy", 2, "xxs")}<span>Want company? <b>Meet your helper bot.</b></span><span class="pt-tgo">Meet</span></button>`;
  return ""; // v229: the docked bot already shows; only new users get the strip
  const st = state();
  return `<button class="pt-strip" data-pet>${draw(p.look || "g", mood(st), st.lv, "xxs", wear())}<span><b>${nm()}</b> is here if you want company.</span><span class="pt-tgo">Open</span></button>`;
}
function t3btn() { const p = P(); return hb() === "around" && p.name ? `<button class="btn ghost sm pt-t3b" data-pet-stay>Do one with ${nm()}</button>` : ""; }
let stayExt = false;
function setStay(x) { stopBr(); stopMode(); mode = "stay"; stayK = ""; stayT = x ? { t0: Date.now(), ...x } : x; stayExt = !!(x && x.ext); crisis = quiet988 = false; said = ""; mT0 = Date.now(); }
function floatBtn(title) { const p = P(); if (hb() === "off" || !p.name) return "";
  return `<button class="pt-float" data-pt-float aria-label="Back to ${nm()} to check off ${esc(title)}">${draw(p.look || "g", "happy", state().lv, "xs", wear())}<span>With ${nm()}<small>Tap here when you're done</small></span></button>`; }
function edTag() { const p = P(); if (hb() === "off" || !p.name) return ""; return `<div class="pt-edtag">${draw(p.look || "g", "happy", state().lv, "xxs", wear())}<span>${nm()} is waiting right here. Save and you're back together.</span></div>`; }
function dock() { const p = P(); if (hb() !== "around" || !p.name) return ""; // v227: with you on every screen
  if (p.tk) return `<button class="pt-dock tk" data-pt-dock="out" aria-label="Bring ${nm()} back">${draw(p.look || "g", "happy", state().lv, "xxs", wear())}<span class="pt-dk-a" aria-hidden="true">‹</span></button>`;
  return `<div class="pt-dock"><button class="pt-dk-b" data-pt-dock="go" aria-label="Open ${nm()}">${draw(p.look || "g", "happy", state().lv, "xs", wear())}</button><button class="pt-dk-x" data-pt-dock="in" aria-label="Tuck ${nm()} away">›</button></div>`; }
function timerBot() { const p = P(); if (hb() !== "around" || !p.name) return ""; // v228: keeps you company in the timer window
  return `<div class="pt-fobot">${draw(p.look || "g", "happy", state().lv, "xs", wear())}<span>${nm()} is right here with you.</span></div>`; }
function tuck(v) { P().tk = !!v; save(); }
function rawName() { return P().name || ""; }
function openStay() { stopBr(); stopMode(); mode = "stay"; stayK = ""; stayT = null; crisis = quiet988 = false; said = ""; mT0 = Date.now(); }
function hbBox() { const v = hb(), O = [["around", "With me", "On every screen, parked at the right edge, and it follows you into tasks. Tap the › arrow next to the bot to tuck it away. Tap the small tab on the right edge of the screen to bring it back."], ["quiet", "Quiet", "Shows only on the Toys tab."], ["off", "Off", "Completely hidden everywhere, including Bubble Crawl."]];
  return `<h2>Helper bot</h2><p class="muted sm">The little pocket radio that keeps you company. Pick how much you want to see it.</p><div class="pk-set" role="radiogroup" aria-label="Helper bot">${O.map(([k, n, d]) => `<label class="pk-row"><input type="radio" name="hb-mode" data-hb="${k}" ${v === k ? "checked" : ""}><span><b>${n}</b><span class="muted sm">${d}</span></span></label>`).join("")}</div>`; }
function hbBind(m) { $$("[data-hb]", m).forEach((c) => c.onchange = () => { if (!c.checked) return; P().hb = c.dataset.hb; if (c.dataset.hb === "off") { stopMode(); const r = rad(); if (r && r.on()) r.stop(); } save(); toast(c.dataset.hb === "off" ? "Helper bot turned off. To turn it back on, go to Settings and pick With me or Quiet under Helper bot." : "Helper bot setting saved."); H.render(); }); }

let brk = null, brN = 0;
function setupV() {
  const p = P(), pick = p.draftName || "", look = p.draftLook || "g";
  return `<section class="pt pt-set"><div class="g-toprow"><button class="btn ghost sm" data-pt-x hidden>← Toys</button></div>
    <p class="eyebrow">New friend</p><h1>Meet your pocket radio</h1>
    <div class="pt-stage">${draw(look, "happy", 2)}</div>
    <p class="muted">A little buddy that glows when you take care of yourself, in whatever way you can today. It never gets sick, never runs out, and rest counts.</p>
    <h2 class="pt-h2">Pick a name</h2>
    <div class="chips pt-names">${NAMES.map((n) => `<button class="chip${pick === n ? " on" : ""}" data-pt-nm="${n}" aria-pressed="${pick === n}">${n}</button>`).join("")}</div>
    <label class="pt-own">Or your own: <input id="pt-own" maxlength="16" autocomplete="off" value="${NAMES.includes(pick) ? "" : esc(pick)}" aria-label="Your own name"></label>
    <h2 class="pt-h2">Pick a look</h2>
    <div class="pt-looks">${LOOKS.map(([k, n]) => `<button class="pt-look${look === k ? " on" : ""}" data-pt-lk="${k}" aria-pressed="${look === k}">${draw(k, "happy", 2, "sm")}<span>${n}</span></button>`).join("")}</div>
    <button class="btn primary pt-go" data-pt-start ${pick ? "" : "disabled"}>Say hello</button>
    <p class="muted fine">You can change the name or look any time. Saved on this phone only.</p></section>`;
}
function view() {
  const p = P(); if (!p.name) return setupV();
  if (mode) return modeV();
  const st = state(), nw = award(st), f = mood(st, brk), N = nudges(st), g = [...st.got];
  return `<section class="pt"><div class="g-toprow"><button class="btn ghost sm" data-pt-x hidden>← Back</button></div>
    <p class="eyebrow">Your pocket radio</p><h1>${nm()}</h1>
    <div class="pt-stage${brk ? " br bout" : ""}" id="pt-bst"${brk ? ` style="--bi:${brP()[0]}s;--bo:${brP()[1]}s"` : ""}>${room(brk ? brDraw(p.look || "g") : draw(p.look || "g", f, st.lv, "", wear()))}</div>
    ${brk ? `<p class="pt-say pt-br" id="pt-br" aria-live="polite">Breathe in…</p>${brPick()}<button class="btn ghost pt-go" data-pt-brx>Done</button>` : `<p class="pt-say" aria-live="polite">“${esc(line(st))}”</p>`}
    ${brk ? "" : `
    ${g.length ? `<p class="muted sm pt-got">Today: ${g.map((k) => CN[k]).join(", ")}.</p>` : ""}
    ${st.low ? `<div class="pt-main lf-quiet"><p class="muted sm">Low-energy day, so I'll talk less today.</p><button class="btn primary pt-big" data-pt-m="hang">Just sit with me</button></div>` : ""}
    <div class="pt-main"><button class="btn ${st.low ? "ghost" : "primary"} pt-big" data-pt-m="stay">Do a task together</button><p class="muted sm">Pick something from your list, a routine, or daily care. ${nm()} keeps you company while you do it.</p></div>
    ${N.length ? `<div class="pt-nd">${N.map((x) => `<div class="hb-row"><p>${esc(x.q)}</p>${x.act ? `<button class="btn ghost sm" data-pt-do="${esc(x.act)}">${esc(x.b)}</button>` : ""}</div>`).join("")}</div>` : ""}
    ${!st.low && P().ask !== today() ? `<div class="pt-ask"><p><b>${nm()} could use a hand</b></p><p>“${esc(askNow()[1])}”</p><div class="pt-acts"><button class="btn primary sm" data-pt-ask>Let's do it</button><button class="btn ghost sm" data-pt-askno>Not today</button></div></div>` : ""}
    <h2 class="pt-h2">Other things to do together</h2>
    <div class="pt-grid"><button class="btn ghost" data-pt-br>Breathe with me</button><button class="btn ghost" data-pt-m="hang">Hang out</button><button class="btn ghost" data-pt-m="doodle">Doodle together</button><button class="btn ghost" data-pt-m="tell">Tell me about it</button><button class="btn ghost" data-pt-m="hug">Hug</button><button class="btn ghost" data-pt-dh>Help me decide</button></div>
    ${LIFE.home(st, "good")}
    ${radioV()}
    <section class="pt-peb"><h2 class="pt-h2">Pebbles <span class="pt-pbn">${esc(p.pb)}</span></h2>
      ${p.notes.length ? `<p class="sm">“${esc(p.notes[0].t)}”${nw ? " <b>New.</b>" : ""}</p>` : `<p class="muted sm">${nm()} brings you a pebble when you take care of yourself. Up to 3 a day.</p>`}<button class="btn ghost sm" data-pt-m="shop">Pebble shop</button></section>
    ${LIFE.home(st, "rest")}
    <details class="fold pt-set2"><summary><b>Settings</b></summary>
      <h2 class="pt-h2">Name</h2><div class="chips">${NAMES.map((n) => `<button class="chip${p.name === n ? " on" : ""}" data-pt-rn="${n}" aria-pressed="${p.name === n}">${n}</button>`).join("")}</div>
      <label class="pt-own">Or your own: <input id="pt-own2" maxlength="16" autocomplete="off" value="${NAMES.includes(p.name) ? "" : esc(p.name)}" aria-label="Your own name"> <button class="btn ghost sm" data-pt-rn2>Save</button></label>
      <h2 class="pt-h2">Look</h2><div class="pt-looks">${LOOKS.map(([k, n]) => `<button class="pt-look${(p.look || "g") === k ? " on" : ""}" data-pt-lk2="${k}" aria-pressed="${(p.look || "g") === k}">${draw(k, "happy", 2, "sm")}<span>${n}</span></button>`).join("")}</div>
      <label class="pt-chk"><input type="checkbox" id="pt-cw" ${p.crawl === false ? "" : "checked"}> Visit me in Bubble Crawl. Now and then I bring something small, like refilled health or a few coins. Once in a while it's something bigger. If you come back after a break, I bring a welcome-back treat.</label>
      <div class="pt-hb">${hbBox()}</div>
      ${LIFE.settings()}
      <h2 class="pt-h2">Daily care nudges</h2><p class="muted sm">Checked items show up in two places: as gentle reminders on this screen, under ${nm()}\'s message (never on low days), and as choices in Do a task together. Only while the app is open.</p>
      ${[["checkin", "Check-in"], ["meds", "Meds"], ["water", "Water"], ["eat", "Food"], ["move", "Movement"]].map(([k, n]) => `<label class="pt-chk"><input type="checkbox" data-pt-nd="${k}" ${p.nd[k] === false ? "" : "checked"}> ${n}</label>`).join("")}
      <p class="muted fine">${nm()} reads what you've already logged in this app, on this phone. Your own normal sets the glow, so a quiet day can still be a full one. Not medical advice.</p>
    </details>`}</section>`;
}
function stopBr() { if (brk) { clearInterval(brk); brk = null; } }
function bind(m) {
  const p = P();
  if (mode) { modeBind(m); return; }
  $$("[data-pt-x]", m).forEach((b) => b.onclick = () => { stopBr(); H.exit(); });
  $$("[data-pt-nm]", m).forEach((b) => b.onclick = () => { p.draftName = b.dataset.ptNm; H.render(); });
  const own = $("#pt-own", m); if (own) own.oninput = () => { const v = own.value.trim(); p.draftName = v; $$("[data-pt-nm]", m).forEach((b) => { b.classList.remove("on"); b.setAttribute("aria-pressed", "false"); }); const g = $("[data-pt-start]", m); if (g) g.disabled = !v; };
  $$("[data-pt-lk]", m).forEach((b) => b.onclick = () => { const v = own && own.value.trim(); if (v) p.draftName = v; p.draftLook = b.dataset.ptLk; H.render(); });
  const go = $("[data-pt-start]", m); if (go) go.onclick = () => { const v = (own && own.value.trim()) || p.draftName; if (!v) return; p.name = v.slice(0, 16); p.look = p.draftLook || "g"; p.corner = !!($("#pt-corner", m) || {}).checked; p.born = Date.now(); delete p.draftName; delete p.draftLook; save(); H.render(); window.scrollTo(0, 0); };
  $$("[data-pt-rn]", m).forEach((b) => b.onclick = () => { p.name = b.dataset.ptRn; save(); H.render(); });
  const rn2 = $("[data-pt-rn2]", m); if (rn2) rn2.onclick = () => { const v = $("#pt-own2", m).value.trim(); if (!v) return; p.name = v.slice(0, 16); save(); toast("Name saved."); H.render(); };
  $$("[data-pt-lk2]", m).forEach((b) => b.onclick = () => { p.look = b.dataset.ptLk2; save(); H.render(); });
  const c2 = $("#pt-c2", m); if (c2) c2.onchange = () => { p.corner = c2.checked; save(); };
  hbBind(m); LIFE.bind(m);
  $$("[data-pt-nd]", m).forEach((b) => b.onchange = () => { p.nd[b.dataset.ptNd] = b.checked; save(); });
  $$("[data-pt-do]", m).forEach((b) => b.onclick = () => { const a = b.dataset.ptDo; if (a.startsWith("trk:")) { const k = a.slice(4), d = today(); H.logTrk(k); p.own ||= {}; (p.own[d] ||= []).includes(k) || p.own[d].push(k); Object.keys(p.own).sort().slice(0, -21).forEach((x) => delete p.own[x]); save(); toast("Logged. Thanks for telling me."); H.render(); } else H.nav(a); });
  const dh = $("[data-pt-dh]", m); if (dh) dh.onclick = () => H.decide(); // v318: Compare two choices
  const br = $("[data-pt-br]", m); if (br) br.onclick = () => { stopBr(); brN = 0; brk = setInterval(tick, 1000); brT = 0; H.render(); window.scrollTo(0, 0); };
  $$("[data-pt-m]", m).forEach((b) => b.onclick = () => openMode(b.dataset.ptM));
  const cw = $("#pt-cw", m); if (cw) cw.onchange = () => { p.crawl = cw.checked; save(); };
  const ak = $("[data-pt-ask]", m); if (ak) ak.onclick = () => { const k = askNow()[0]; p.ask = today(); mark("swap"); if (k === "water" || k === "tidy") { H.logTrk(k); mark(k === "water" ? "water" : "clean"); } if (k === "stand") mark("move"); if (k === "window") mark("calm");
    if (k === "breath") { save(); stopBr(); brN = 0; brT = 0; brk = setInterval(tick, 1000); H.render(); window.scrollTo(0, 0); return; } save(); toast("Thanks. I feel better. You helped me out."); H.render(); };
  const an = $("[data-pt-askno]", m); if (an) an.onclick = () => { p.ask = today(); save(); toast("No problem. Maybe another day."); H.render(); };
  $$("[data-pt-st]", m).forEach((b) => b.onclick = () => { p.st = b.dataset.ptSt; save(); const r = rad(); if (r && r.on()) radPlay(r); H.render(); });
  $$("[data-pt-trk]", m).forEach((b) => b.onclick = () => { const v = b.dataset.ptTrk; p.st = "songs"; if (v.startsWith("auto-")) { p.trk = "auto"; p.hem = v.slice(5); } else p.trk = v; save(); const r = rad(); if (r && r.on()) radPlay(r); H.render(); });
  $$("[data-pt-so]", m).forEach((b) => b.onclick = () => { const [k, v] = b.dataset.ptSo.split(":"); if (k === "rot") p.rot = v === "1"; else p.dj = v; save(); const r = rad(); if (r) r.songOpt({ rot: !!p.rot, dj: p.dj === "some" }); H.render(); });
  const nx = $("[data-pt-nx]", m); if (nx) nx.onclick = () => { const r = rad(); if (r) r.skip(); };
  const pl = $("[data-pt-play]", m); if (pl) pl.onclick = () => { const r = rad(); if (!r) return; if (r.on()) { r.stop(); p.ron = false; } else { radPlay(r); p.ron = true; } save(); H.render(); };
  const vo = $("#pt-vol", m); if (vo) vo.oninput = () => { p.vol = vo.value / 100; const r = rad(); if (r) r.setVol(p.vol); }; if (vo) vo.onchange = () => save();
  if (brk && $("#pt-bst", m)) setTimeout(brPhase, 60);
  const bx = $("[data-pt-brx]", m); if (bx) bx.onclick = () => { stopBr(); H.render(); };
  $$("[data-pt-brp]", m).forEach((b) => b.onclick = () => { P().brp = +b.dataset.ptBrp; save(); stopBr(); brT = 0; brk = setInterval(tick, 1000); H.render(); });
}
let brT = 0;
// v295: pick the pace. Seconds in, seconds out. Slower (5 in, 7 out) is the default; Quicker is the old 4 and 6.
const BRP = { 4: [4, 6, "Quicker"], 5: [5, 7, "Slower"], 6: [6, 8, "Slowest"] };
const brP = () => BRP[P().brp] || BRP[5];
function brPick() { const c = brP()[0];
  return `<p class="muted sm pt-brl">Breathing pace (tap one to change it):</p><div class="pt-brp" role="radiogroup" aria-label="Breathing pace">${Object.values(BRP).map(([i, o, l]) => `<button class="btn ghost sm${i === c ? " on" : ""}" role="radio" aria-checked="${i === c}" data-pt-brp="${i}">${l}<span class="muted sm">In ${i} sec</span><span class="muted sm">Out ${o} sec</span></button>`).join("")}</div>`; }
// v296: both faces sit in the drawing and swap with the phase. Close on the in-breath, farther and a few shades darker on the out-breath.
function brDraw(lk) { const [cx, cy] = SCR[lk] || SCR.g; return draw(lk, "none", 2, "", wear(), `<g class="pf-in">${face("brin", cx, cy)}</g><g class="pf-out">${face("brout", cx, cy)}</g>`); }
function brPhase() { const s = document.getElementById("pt-bst"); if (!s) return; const inn = brT < brP()[0]; s.classList.toggle("bin", inn); s.classList.toggle("bout", !inn); }
function tick() { // gentle, no count shown
  const el = document.getElementById("pt-br"); if (!el) { stopBr(); return; }
  const [i, o] = brP();
  brT = (brT + 1) % (i + o); if (brT === 0) { brN++; if (brN === 3) { P().calm = today(); save(); } }
  el.textContent = brT < i ? "Breathe in…" : "Breathe out…"; brPhase();
}
function leave() { stopBr(); stopMode(); mode = null; }
function corner() { // small hello on the Today screen
  return ""; // v229: the docked bot on every screen replaces this hello
  const p = P(); if (!p.name || !p.corner || hb() !== "around") return "";
  const st = state(); award(st);
  return `<section class="pt-corner"><button class="pt-cbtn" data-pet aria-label="Visit ${nm()}">${draw(p.look || "g", mood(st), st.lv, "xs", wear())}<span><b>${nm()}</b><span class="muted sm">${esc(line(st))}</span></span></button></section>`;
}
function tile() {
  if (hb() === "off" || (hb() === "around" && P().name)) return ""; // v229: docked bot covers this
  const p = P(), st = p.name ? state() : null;
  return `<button class="pt-tile" data-pet>${draw(p.look || "g", st ? mood(st) : "happy", st ? st.lv : 2, "xs", p.name ? wear() : "")}<span><b>${p.name ? nm() : "Pocket radio buddy"}</b><span class="muted sm">${p.name ? esc(line(st)) : "A little friend that glows when you take care of yourself. Rest counts."}</span></span><span class="pt-tgo">${p.name ? "Visit" : "Meet"}</span></button>`;
}
radBoot();
return { say: (w, r = "") => say(w, r, true), lifeTick: (t) => LIFE.tick(t), view, bind, leave, dock, tuck, timerBot, corner, tile, crawlVisit, pop, strip, setStay, floatBtn, rawName, edTag, t3btn, openStay, hbBox, hbBind, hb, back: () => { if (brk) { stopBr(); H.render(); return true; } if (mode) { const ext = mode === "stay" && stayExt; stopMode(); mode = null; stayExt = false; if (ext) return false; H.render(); return true; } return false; }, qa: { rad: () => rad(), radOn: () => !!(rad() && rad().on()), state, doneOn, usual, draw, P, season, accSvg, crisis: (t) => CRISIS.test(t) } };
};
