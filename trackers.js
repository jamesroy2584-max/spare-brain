/* Trackers: opt-in one-tap logs (bed, bathroom, meals, meds...) with optional yes/no follow-ups,
   plus yes/no "what's behind it" questions after a rough check-in. Off until you turn it on. Not medical advice. */
window.NMTrack = function (H) {
"use strict";
const { $, $$, esc, isoOff, save, toast } = H;
const S = () => H.S();
const T = () => { const t = (S().trk ||= {}); t.use ||= {}; t.custom ||= []; t.log ||= []; t.ans ||= []; if (t.today == null) t.today = true; if (t.ask == null) t.ask = true; if (!t.v90) { t.v90 = 1; if (t.on) { t.use.mood ??= true; t.use.stress ??= true; } } if (!t.v91) { t.v91 = 1; if (t.on) t.use.sleep ??= true; } if (!t.v140) { t.v140 = 1; mig140(t); } return t; };
// v140: Move and Tidy became built-in. Fold matching homemade trackers into them, logs and all.
function mig140(t) {
  const to = (n) => /exercis|workout|work out|walk|move|moving|movement|activ|stretch/i.test(n) ? "move" : /tidy|tidi|clean|chore|declutter|house/i.test(n) ? "tidy" : null;
  t.custom = t.custom.filter((c) => { const k = to(c.name || ""); if (!k) return true; t.log.forEach((e) => { if (e.k === c.k) e.k = k; }); if (t.use[c.k]) t.use[k] = true; delete t.use[c.k]; return false; });
  if (t.on) { t.use.move ??= true; t.use.tidy ??= true; }
}
const LOG_MAX = 3000, ANS_MAX = 600;
const today = () => isoOff(0);
const dOf = (at) => new Date(at).toLocaleDateString("en-CA");
const tm = (at) => new Date(at).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
const I = {
  bed: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  up: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  meds: '<rect x="3" y="9" width="18" height="6" rx="3" transform="rotate(-35 12 12)"/><path d="M9.5 8.5l5 7"/>',
  eat: '<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 0-3 2.5-3 6h3v12"/>',
  bath: '<path d="M4 12h16v2a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6zM6 12V6a2 2 0 0 1 4 0"/>',
  water: '<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/>',
  flare: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  crash: '<rect x="2" y="8" width="17" height="8" rx="2"/><path d="M22 11v2M5 11v2"/>',
  mood: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5s1.2 2 3.5 2 3.5-2 3.5-2M9 9.5h.01M15 9.5h.01"/>',
  sleep: '<path d="M4 8h6l-6 8h6M14 4h6l-6 8h6"/>',
  stress: '<path d="M3 12h3l2-6 3 12 3-9 2 3h5"/>',
  teeth: '<path d="M7 3c-2 0-3.5 1.6-3.5 4 0 3 1.5 4 2 7 .4 2.6.8 7 2.3 7 1.6 0 1.4-5 4.2-5s2.6 5 4.2 5c1.5 0 1.9-4.4 2.3-7 .5-3 2-4 2-7 0-2.4-1.5-4-3.5-4-2 0-3 1-5 1S9 3 7 3z"/>',
  wash: '<path d="M4 4h4M6 4v3M6 7c4 0 8 2 8 6M3 14v1M7 16v1M11 17v1M5 19v1M9 20v1"/>',
  move: '<circle cx="13" cy="4" r="2"/><path d="M9 21l2-6 3 3v3M7 12l3-4 4 1 2 4 3 1M10 8l1 7"/>',
  tidy: '<path d="M14 3l-4 9M7 12h9l1 9H6zM9 16v3M12 16v3M15 16v3"/>',
  off: '<path d="M14 14.8V5a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0z"/><path d="M12 9v7"/>',
  dot: '<circle cx="12" cy="12" r="5"/>'
};
// key, button label, log name, follow-up yes/no questions, daily list task
const PRE = [
  ["bed", "In bed", "Got in bed", [], "Get ready for bed"],
  ["up", "Out of bed", "Got out of bed", [["rest", "Feel rested?"]], ""],
  ["sleep", "Sleep", "Sleep", [["wake", "Woke up a lot?"], ["pain", "Pain kept you up?"], ["bath", "Up to pee?"]], "", ["Awful", "Poor", "OK", "Good", "Great"]],
  ["meds", "Meds", "Took meds", [], "Take meds"],
  ["eat", "Ate", "Ate", [["trig", "Possible trigger food?"]], ""],
  ["bath", "Bathroom", "Bathroom", [["urg", "Urgent?"], ["pain", "Pain or cramping?"]], ""],
  ["water", "Water", "Water", [], "Drink some water"],
  ["teeth", "Teeth", "Brushed teeth", [], ""],
  ["wash", "Wash", "Washed up", [], ""],
  ["move", "Move", "Moved", [], ""],
  ["tidy", "Tidy", "Tidied up", [], ""],
  ["flare", "Pain flare", "Pain flare", [["new", "New spot or new kind?"], ["worse", "Worse than usual?"]], ""],
  ["crash", "Crash", "Energy crash", [["heat", "Overheated?"], ["meal", "Skipped a meal?"]], ""],
  ["off", "Felt off", "Felt off", [], ""],
  ["mood", "Mood", "Mood", [["trig", "Something set it off?"], ["pain", "Pain dragging it down?"]], "", ["Awful", "Low", "OK", "Good", "Great"]],
  ["stress", "Stress", "Stress", [["pain", "Pain adding to it?"], ["body", "Feel it in your body?"]], "", ["None", "A little", "Some", "A lot", "Too much"]]
];
// v179: Felt off. Symptom chips + 3-step severity. Keys match the Feeling sick check so its saves can log here too.
const OFF = [["head", "Headache"], ["nausea", "Queasy"], ["vomit", "Throwing up"], ["dizzy", "Dizzy"], ["fever", "Fever or chills"], ["throat", "Sore throat"], ["cough", "Cough"], ["nose", "Stuffy or runny nose"], ["belly", "Stomach ache"], ["diarr", "Diarrhea"], ["aches", "Body aches"], ["wiped", "Wiped out"], ["itch", "Rash or itchy"], ["sleep", "Can't sleep"]];
const OL = Object.fromEntries(OFF), SEV = ["Mild", "Rough", "Bad"], SEVL = ["can still do things", "slowed me down", "can't do much"];
const SAFE = "Trouble breathing, chest pain, the worst headache of your life, a stiff neck with fever, or face drooping: call 911.";
const DEF_ON = ["bed", "up", "sleep", "meds", "eat", "bath", "mood", "stress", "move", "tidy"];
const all = () => [...PRE, ...T().custom.map((c) => [c.k, c.name, c.name, [], ""])];
const def = (k) => all().find((p) => p[0] === k);
const on = () => !!T().on;
const used = () => all().filter((p) => T().use[p[0]]);

// ---- logging ----
let pop = null, popT = 0, popK = null;
// v186: forgiving taps. The count on the button updates right away, a second tap on the same one within a few seconds
// is treated as a fat-finger (no double count), and the pop has Cancel plus a -/+ to fix today's count.
const cnt = (k) => T().log.filter((e) => e.k === k && enteredOn(e) === today()).length; /* v339: a late sleep entry counts on the day you logged it */
const cntH = (n) => `<span class="sr">, today: </span>${n}`;
function badge(k) {
  const n = cnt(k);
  $$(`[data-trk="${k}"]`).forEach((b) => { let i = b.querySelector("i"); if (!n) { i?.remove(); return; } if (!i) { i = document.createElement("i"); b.appendChild(i); } i.innerHTML = cntH(n); });
  $$(`[data-tfix-n="${k}"]`).forEach((x) => x.textContent = n); $$(`[data-tfix="${k}"][data-by="-1"]`).forEach((x) => x.disabled = !n);
}
function hit(k) { $$(`[data-trk="${k}"]`).forEach((b) => { b.classList.remove("hit"); void b.offsetWidth; b.classList.add("hit"); }); }
/* v343: one event, counted once. Links on a log entry:
   lk = made by that task completion; tk + tc = a task this log checked off; tl = a task checked off separately that you said is the same event;
   fx = an Exercise session you said is the same event; fd = food you logged for it; tap = a Quick log tap you said is the same event;
   q = "is this the same as one of the ones at these times?" not answered yet. Times close together only raise the question. They never answer it. */
const DUPW = { meds: 4 * 36e5, eat: 2 * 36e5, move: 2 * 36e5 }; // how far back an earlier log is worth asking about
const tied = (e) => !!(e.tc || e.tl || (e.lk && e.auto !== "fx"));
const nears = (k, at, ok, w = DUPW[k]) => w ? [...T().log].reverse().filter((x) => x.k === k && okAt(x.at) && x.at <= at && at - x.at < w && (!ok || ok(x))) : [], near = (...a) => nears(...a)[0] || null;
const medNames = (e) => { const P = e.mi?.length ? H.medPick?.() || [] : []; return (e.mi || []).map((id) => P.find((x) => x.id === id)?.l).filter(Boolean).join(", "); };
const srcTxt = (e) => { const c = e.tc || e.tl || (e.auto !== "fx" && e.lk), t = c && H.taskBy?.(c); return [t ? `from "${t}" on your List` : e.auto === "food" ? "from Food" : e.auto === "fx" ? "from Exercise or Movement" : e.auto === "dc" ? "from a health check answer" : e.auto ? "added automatically" : "from Quick log", medNames(e)].filter(Boolean).join(", "); };
function mergeSame(e, X) { // you said e and X are one event: keep X, move e's links and details onto it. "back" when a task e checked off is open again
  const L = T().log, i = L.indexOf(e); if (i < 0 || !L.includes(X)) return false; L.splice(i, 1); let back = false;
  if (X.auto === "dc") delete X.auto; // an old check answer you now say was this event: count it as the log it is
  if (e.mi?.length) X.mi = [...new Set([...(X.mi || []), ...e.mi])];
  Object.entries(e.a || {}).forEach(([q, v]) => { if (v != null && X.a?.[q] == null) (X.a ||= {})[q] = v; });
  if (e.tc) { if (tied(X)) back = !!H.undoTask?.(e.tk, e.tc); else { X.tk = e.tk; X.tc = e.tc; } }
  if (e.lk && e.auto !== "fx" && !tied(X)) X.tl = e.lk;
  if (e.auto === "fx") X.fx = 1; else if (e.auto === "food") X.fd = Date.now(); else if (!e.auto && !e.lk) X.tap = 1;
  save(); badge(e.k); return back ? "back" : true;
}
/* Taking a log away also puts back a task that log checked off (today's logs only). A task you checked off yourself stays done. */
function dropLog(e) { const L = T().log, i = L.indexOf(e); if (i < 0) return false; L.splice(i, 1); return !!(e.tc && e.d === today() && H.undoTask?.(e.tk, e.tc)); }
function tieTask(e, id, o) { if (e.tc) { H.undoTask?.(e.tk, e.tc); delete e.tk; delete e.tc; } const tc = id && H.doneId?.(id, o); if (tc) { e.tk = id; e.tc = tc; } save(); return !!tc; }
/* Asked once, after a task, Food, or Exercise adds a log that may repeat an earlier one. Both stay unless you say they're the same. */
function askDup() {
  if (!on() || pop || document.querySelector("dialog[open]")) return;
  const L = T().log, e = L.find((x) => x.q != null); if (!e) return;
  const Q = [].concat(e.q), XS = L.filter((x) => x !== e && x.k === e.k && Q.includes(x.at)).reverse(), X = XS[0], p = def(e.k);
  if (!X || !p) { /* v345: no day limit. A question you didn't get to is asked next time, and both logs stay until you answer. */ delete e.q; save(); askDup(); return; }
  const wh = (at) => tm(at) + (dOf(at) === today() ? "" : ` on ${new Date(at).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}`);
  const d = document.createElement("dialog"); d.id = "trk-same"; d.className = "mini"; d.setAttribute("aria-labelledby", "trk-same-h");
  d.innerHTML = `<h2 id="trk-same-h" tabindex="-1">Same one, or separate?</h2><p><b>${esc(p[2])}</b> is already recorded${XS.length > 1 ? ` ${XS.length} times` : ` at ${esc(wh(X.at))}, ${esc(srcTxt(X))}`}. ${dOf(e.at) === today() ? "Now there's" : "There's also"} one at ${esc(wh(e.at))}, ${esc(srcTxt(e))}.${dOf(e.at) === today() ? "" : " If you aren't sure, keep both."}</p><div class="cta-row">${XS.length > 1 ? XS.map((x, i) => `<button type="button" class="btn ghost" data-same="${i + 1}">Same as ${esc(wh(x.at))}, ${esc(srcTxt(x))}</button>`).join("") : `<button type="button" class="btn primary" data-same="1">Same one, already recorded</button>`}<button type="button" class="btn ghost" data-same="0">Separate, keep ${XS.length > 1 ? "them all" : "both"}</button></div>`;
  const end = (same) => { delete e.q; if (same) mergeSame(e, XS[same - 1]); else save(); d.close(); d.remove(); H.render(); $("#main")?.focus?.({ preventScroll: true }); };
  d.onclick = (ev) => { const b = ev.target.closest("[data-same]"); if (b) end(+b.dataset.same); };
  d.addEventListener("cancel", (ev) => { ev.preventDefault(); end(0); });
  document.body.appendChild(d); d.showModal(); d.querySelector("h2").focus();
}
/* Food you add for one certain meal (from its Log food button) belongs to that Ate. */
let foodAt = null;
function foodFor(ref) { const e = T().log.find((x) => x === ref || (x.k === "eat" && typeof ref === "string" && [x.lk, x.tl, x.tc].includes(ref))); foodAt = e ? { e: e.at, t: Date.now() } : null; }
function tieFood(cid) { const e = near("eat", Date.now(), (x) => x.auto === "food" || x.fd, 36e5); if (!e) return false; if (!tied(e)) e.tl = cid; save(); return true; }
const todays = (k) => T().log.filter((e) => e.k === k && e.d === today()).map((e) => `${tm(e.at)}${medNames(e) ? ` (${medNames(e)})` : ""}`);
function obs(k, v) { if (!uses(k)) return null; const L = T().log, e = { k, at: Date.now(), d: today(), a: {}, auto: "dc", v }; L.push(e); if (L.length > LOG_MAX) L.splice(0, L.length - LOG_MAX); save(); return e; } // a mood rating from the daily check: always its own observation

function bump(k, by) { // fix today's count: + adds one now, - removes today's latest. True when that also put a task back.
  const L = T().log; let back = false;
  if (by > 0) { L.push({ k, at: Date.now(), d: today(), a: {}, fix: 1 }); }
  else { for (let i = L.length - 1; i >= 0; i--) if (L[i].k === k && enteredOn(L[i]) === today()) { back = dropLog(L[i]); break; } }
  save(); badge(k); return back;
}
function log(k) {
  const p = def(k); if (!p) return;
  if (k === "sleep") { sleepForm(); return; } /* v339: composed first, saved once with Save */
  const L0 = T().log, last = L0[L0.length - 1];
  if (last && last.k === k && !last.auto && Date.now() - last.at < 3000) { hit(k); showPop(last, true); return; } // double tap: don't count twice
  const e = { k, at: Date.now(), d: today(), a: {} };
  /* v339: Mood and Stress need a rating (Sleep has its own form). Opening one saves nothing, changes no count and checks off no task.
     The rating tap saves it once (commit below). Cancel, Escape or a tap outside before that leaves no record. */
  if (p[5]) { showPop(e, false, true); return; }
  commit(e); hit(k); showPop(e);
}
function commit(e) {
  const L = T().log; e.at = Date.now(); e.d = today(); L.push(e); if (L.length > LOG_MAX) L.splice(0, L.length - LOG_MAX);
  /* v343: check a task off only when it's the one task due by now and nothing was just recorded. Otherwise the pop asks. Never the next one by guess.
     v338: tk and tc let Cancel put that task back. */
  const opts = H.taskOpts?.("trk:" + e.k) || [], due = opts.filter((t) => t.due); // a later task at least as close in time makes it unclear too
  if (due.length === 1 && !due[0].amb && opts.every((t) => t === due[0] || t.far > due[0].far) && !near(e.k, e.at, (x) => x !== e)) tieTask(e, due[0].id, due[0].o);
  save(); badge(e.k);
}
function showPop(e, dup, pend) {
  const p = def(e.k);
 hidePop(); document.getElementById("toast")?.classList.remove("on");
  const mi = e.k === "meds" ? H.medPick?.() || [] : []; // v178: tap which meds, from My meds
  popK = e.k; pop = document.createElement("dialog"); pop.className = "trk-pop"; pop.setAttribute("aria-labelledby", "trk-pop-h");
  const sc = p[5] ? `<div class="trk-sc" role="radiogroup" aria-label="${esc(p[2])}, 1 to 5">${p[5].map((l, i) => `<button type="button" role="radio" aria-checked="false" data-tv="${i + 1}" class="tv${p[0] === "stress" ? " st" : ""}" style="--tv:${i}"><b>${i + 1}</b><span>${esc(l)}</span></button>`).join("")}</div>` : "";
  const isOff = e.k === "off";
  const offH = isOff ? `<div class="trk-mi trk-off"><span class="sm">What's off? <span class="muted">Tap any. Optional.</span></span><div class="chips">${OFF.map(([k, l]) => `<button type="button" aria-pressed="${!!e.s?.includes(k)}" data-toff="${k}">${esc(l)}</button>`).join("")}</div><span class="sm">How bad?</span><div class="chips trk-sev" role="radiogroup" aria-label="How bad">${SEV.map((l, i) => `<button type="button" role="radio" aria-checked="${e.sev === i + 1}" data-tsev="${i + 1}"><b>${l}</b><span>${SEVL[i]}</span></button>`).join("")}</div><div class="trk-offpic"></div><p class="trk-flag sm" aria-live="polite"></p></div>` : "";
  pop.innerHTML = `<p id="trk-pop-h" tabindex="-1"><b>${esc(p[2])}</b> ${p[5] ? "right now?" : `logged, ${esc(tm(e.at))}.`}${p[5] ? ` <span class="sm muted" data-tst>${pend ? "Pick one to save it. Nothing is saved until you do." : `Saved, ${esc(tm(e.at))}.`}</span>` : ""}</p>${sc}${p[3].map(([q, l]) => `<div class="trk-q"><span>${esc(l)}</span><span class="yn">${yn("tq-" + q, e.a[q] ?? null)}</span></div>`).join("")}${offH}${mi.length ? `<div class="trk-mi"><span class="sm">Which ones? <span class="muted">Optional.</span></span><div class="chips">${mi.map((x) => `<button type="button" aria-pressed="${!!e.mi?.includes(x.id)}" data-tmi="${esc(x.id)}">${esc(x.l)}</button>`).join("")}</div></div>` : ""}${dup ? `<p class="sm trk-dup">Already counted a second ago, so that tap didn't add another.</p>` : ""}<div class="trk-lnk"></div><div class="trk-cnt"${pend ? " hidden" : ""}><span class="sm">Today: <b data-tfix-n="${esc(e.k)}">${cnt(e.k)}</b></span><button type="button" class="btn ghost" data-tp="minus" aria-label="One fewer today">−</button>${p[5] ? "" : `<button type="button" class="btn ghost" data-tp="plus" aria-label="One more today">+</button>`}</div>${e.k === "eat" && H.foodBtn?.() ? `<div class="trk-q trk-food"><span>Want to log what you ate?</span><button type="button" class="btn ghost sm" data-tfood>Log food</button></div>` : ""}${e.k === "mood" && H.relMood ? `<div class="trk-q trk-rel"${pend ? " hidden" : ""}><span>Want to add feelings or a note? <span class="muted">Optional. Your mood rating stays as it is.</span></span><button type="button" class="btn ghost sm" data-tp="rel">Add feelings or a note</button></div>` : ""}<div class="cta-row"><button class="btn ghost" data-tp="undo">${pend ? "Cancel" : dup ? "Cancel the first one too" : "Cancel, tapped by mistake"}</button><button class="btn primary" data-tp="ok"${pend ? " hidden" : ""}>${p[3].length ? "Done" : "OK"}</button></div><p class="sr" aria-live="polite" data-tlive></p>`;
  document.body.appendChild(pop);
  /* v343: what this log checks off, and whether it's the same as one already there. */
  const XS = nears(e.k, e.at, (x) => x !== e), seen = []; let cur = ""; // seen keeps the chips in one order while you switch; cur = the one picked
  const lnk = () => { const el = pop?.querySelector(".trk-lnk"); if (!el) return; const TK = H.taskOpts?.("trk:" + e.k) || []; if (e.tk && !seen.some((t) => t.id === e.tk)) seen.push({ k: e.tk, id: e.tk, l: H.taskBy?.(e.tc) || "Your task" }); if (e.tk && !seen.some((t) => t.k === cur && t.id === e.tk)) cur = seen.find((t) => t.id === e.tk).k; /* once this log checked a task off, its next dose isn't offered for the same log */ TK.forEach((t) => { if (t.id === e.tk) return; const s = seen.find((x) => x.k === t.k); if (s) Object.assign(s, t); else seen.push(t); }); const O = seen.filter((s) => s.id === e.tk || TK.some((t) => t.k === s.k)), X = XS.filter((x) => T().log.includes(x)), gone = !T().log.includes(e);
    el.innerHTML = pend || gone ? "" : `${X.length && !dup ? `<div class="trk-mi"><span class="sm">Already recorded${X.length > 1 ? ` ${X.length} times. Is this one of them?` : ` at ${esc(tm(X[0].at))}, ${esc(srcTxt(X[0]))}. Is this the same one?`}</span>${X.map((x) => `<div><button type="button" class="btn ghost" data-tsame="${XS.indexOf(x)}">${X.length > 1 ? `Same as ${esc(tm(x.at))}, ${esc(srcTxt(x))}` : "Same one, don't count it twice"}</button></div>`).join("")}</div>` : ""}${O.length ? `<div class="trk-mi" role="group" aria-label="Task this checks off"><span class="sm">${e.tc ? "Checked off on your List. Wrong one? Tap to change it." : "Does this check off a task? <span class=\"muted\">Tap it if so.</span>"}</span><div class="chips">${O.map((t) => `<button type="button" aria-pressed="${e.tk === t.id && cur === t.k}" data-ttk="${esc(t.k)}">${esc(t.l)}</button>`).join("")}</div></div>` : ""}`; };
  lnk();
  const drop = () => { closeKeep(); toast("Not saved."); }; /* v339: closing before the rating leaves nothing behind */
  const close = () => pend ? drop() : closeKeep();
  pop.onclick = (ev) => {
    clearTimeout(popT); const b = ev.target.closest("button"); if (!b) return;
    if (b.dataset.tp === "undo" && pend) { drop(); return; }
    if (b.dataset.tp === "undo") { const L = T().log, i = L.indexOf(e); if (i >= 0) L.splice(i, 1); const un = e.tk && H.undoTask ? H.undoTask(e.tk, e.tc) : false; save(); closeKeep(); toast(un ? "Canceled. Not counted, and the linked task is back on your List." : "Canceled. Not counted."); return; }
    if (b.hasAttribute("data-tsame")) { const X = XS[+b.dataset.tsame], at = tm(X.at), t = e.tc && H.taskBy?.(e.tc), ok = mergeSame(e, X); closeKeep(); toast(ok ? `Already recorded at ${at}. Counted once.${ok === "back" ? ` "${t || "The other task"}" is back on your List.` : ""}` : "That one is already gone."); return; }
    if (b.dataset.ttk) { if (!T().log.includes(e)) return; const id = b.dataset.ttk, c = seen.find((x) => x.k === id), off = e.tk === c?.id && cur === id; tieTask(e, off ? null : c?.id, c?.o); cur = e.tk ? id : ""; lnk(); pop.querySelector(`[data-ttk="${CSS.escape(id)}"]`)?.focus(); const lv = pop.querySelector("[data-tlive]"); if (lv) lv.textContent = e.tc ? "Checked off." : "Not checked off."; return; }
    if (b.dataset.tp === "minus" || b.dataset.tp === "plus") { const bk = bump(e.k, b.dataset.tp === "plus" ? 1 : -1), lv = pop.querySelector("[data-tlive]"); if (bk && lv) lv.textContent = "The linked task is back on your List."; lnk(); if (!T().log.includes(e)) { const u = pop.querySelector('[data-tp="undo"]'); if (u) u.disabled = true; } return; }
    if (b.dataset.tp === "ok") { close(); return; }
    if (b.dataset.tp === "rel") { if (pend) return; hidePop(); H.relMood(e.at); return; } /* v328: journal entry linked to this check-in; the check-in itself is untouched */
    if (b.dataset.toff) { const k = b.dataset.toff; e.s ||= []; const j = e.s.indexOf(k); if (j >= 0) e.s.splice(j, 1); else e.s.push(k); save(); b.setAttribute("aria-pressed", j < 0); offNote(e); return; }
    if (b.dataset.tsev) { const v = +b.dataset.tsev; e.sev = e.sev === v ? undefined : v; save(); $$("[data-tsev]", pop).forEach((x) => x.setAttribute("aria-checked", e.sev === +x.dataset.tsev)); offNote(e); return; }
    if (b.dataset.tsick) { hidePop(); H.sick?.(); return; }
    if (b.hasAttribute("data-tfood")) { foodFor(e); hidePop(); H.food?.(); return; } // v299: Ate opens the food log
    if (b.dataset.tmi) { const id = b.dataset.tmi; e.mi ||= []; const j = e.mi.indexOf(id); if (j >= 0) e.mi.splice(j, 1); else e.mi.push(id); save(); b.setAttribute("aria-pressed", j < 0); return; }
    if (b.dataset.tv) { const v = +b.dataset.tv; e.v = v; /* v339: a rating is set, never cleared to unrated */
      if (pend) { pend = false; commit(e); lnk(); hit(e.k); const u = pop.querySelector('[data-tp="undo"]'); if (u) u.textContent = "Cancel, tapped by mistake"; pop.querySelectorAll('[data-tp="ok"], .trk-cnt, .trk-rel').forEach((x) => x.hidden = false); $$(`[data-tfix-n="${e.k}"]`, pop).forEach((x) => x.textContent = cnt(e.k)); }
      else save();
      const st = pop.querySelector("[data-tst]"); if (st) st.textContent = `Saved, ${tm(e.at)}.`; const lv = pop.querySelector("[data-tlive]"); if (lv) lv.textContent = `${p[2]} saved: ${p[5][v - 1]}.`;
      $$("[data-tv]", pop).forEach((x) => x.setAttribute("aria-checked", e.v === +x.dataset.tv)); return; }
    if (b.dataset.yn) { const q = b.dataset.yn.slice(3), v = +b.dataset.v; e.a[q] = e.a[q] === v ? undefined : v; save(); $$(`[data-yn="${b.dataset.yn}"]`, pop).forEach((x) => x.setAttribute("aria-pressed", e.a[q] === +x.dataset.v)); }
  };
  if (isOff) { offNote(e); offPic(e); }
  /* v338: the pop stays until Done, Cancel, Escape or a tap outside it. It is a modal dialog, so a tap can't fall
     through to the Quick log buttons underneath, and a second Quick log tap can't silently replace it. */
  pop.addEventListener("cancel", (ev) => { ev.preventDefault(); close(); });
  /* v338: close on the finished tap (click) on the dimmed area, not on finger-down, so the same tap can't land on a button underneath */
  pop.addEventListener("click", (ev) => { if (ev.target !== pop) return; const r = pop.getBoundingClientRect(); if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom) { ev.preventDefault(); ev.stopPropagation(); close(); } });
  if (pop.showModal) pop.showModal(); else pop.setAttribute("open", ""); pop.querySelector("#trk-pop-h")?.focus(); /* v338: older browsers without <dialog> */
}
/* ---- v339 sleep reports. In bed and Out of bed are events only. How long and how well someone slept comes from them,
   never from those taps. A report is a normal "sleep" log entry with optional fields, so older entries still work:
   v = 1 to 5 rating, dur = their own estimate in minutes (0 = said they didn't sleep, missing = not sure), nap = 1,
   d = the day that sleep ended, at = when it was entered, f = when and where v and dur were last set (ql, or ci = check-in). */
const dayAdd = (d, n) => { const x = new Date(d + "T12:00"); x.setDate(x.getDate() + n); return x.toLocaleDateString("en-CA"); };
const okAt = (x) => typeof x === "number" && !isNaN(new Date(x)); /* a damaged time from a backup: show it as unknown, allow delete, not edit */
const okDur = (x) => Number.isInteger(x) && x >= 0 && x <= 1440; /* a damaged backup value counts as unknown */
const enteredOn = (e) => e.k === "sleep" ? dOf(e.at) : e.d;
const durTxt = (m) => m === 0 ? "no sleep" : m < 60 ? `about ${m} min` : `about ${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ""}`;
/* v340: w = "HH:MM", about when they woke up, if they say so. Separate from getting out of bed and never used to work out hours slept. */
const okW = (x) => typeof x === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(x);
const wTxt = (w) => new Date("2000-01-01T" + w).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
const sleepAns = (e) => e.v != null || e.dur != null || okW(e.w) || Object.values(e.a || {}).some((x) => x != null);
const SLW = () => PRE.find((p) => p[0] === "sleep")[5];
const sleepTxt = (e) => [e.nap ? "Nap" : "Main sleep", okDur(e.dur) ? durTxt(e.dur) + (e.dur ? " (your estimate)" : " (you said)") : "", SLW()[e.v - 1] ? "rated " + SLW()[e.v - 1] : "", okW(e.w) ? "woke up around " + wTxt(e.w) : ""].filter(Boolean).join(", ");
const sleepOn = (d, nap) => [...T().log].reverse().find((e) => e.k === "sleep" && okAt(e.at) && e.d === d && !e.nap === !nap && sleepAns(e)) || null;
const mainDurs = (from, to) => T().log.filter((e) => e.k === "sleep" && !e.nap && okDur(e.dur) && e.d >= from && e.d <= (to || today()));
const sleepMins = (d) => { const L = mainDurs(d, d); return L.length ? L.reduce((s, e) => s + e.dur, 0) : null; };
const sleepAvg = (nDays) => { const L = mainDurs(isoOff(-nDays + 1)); return L.length ? { mins: L.reduce((s, e) => s + e.dur, 0) / L.length, n: L.length } : null; };
/* v339: says only what was reported. Hours are mentioned only when an estimate of hours was low; a rating alone is called a rating. */
const lowSleepTxt = (ds) => { const m = (d) => { const x = sleepMins(d); return x != null && x < 390; }, q = (d) => T().log.some((e) => e.k === "sleep" && !e.nap && e.d === d && e.v != null && e.v <= 2) || (S().hx || []).some((e) => e.d === d && e.sleep === 1);
  const D = ds.some(m), Q = ds.some((d) => q(d)); return D && Q ? "you rated your sleep low or put it under 6 and a half hours" : D ? "you put your sleep under 6 and a half hours" : "you rated your sleep low"; };
const lowSleep = (d) => { const m = sleepMins(d); return (m != null && m < 390) || T().log.some((e) => e.k === "sleep" && !e.nap && e.d === d && e.v != null && e.v <= 2); };
function parseDur(h, m) { // text in, minutes out. Blank is unknown (null), typed 0 is zero, anything unclear is an error, never a guess
  h = String(h || "").trim().replace(",", "."); m = String(m || "").trim(); if (!h && !m) return { mins: null };
  if (h && !/^(\d{1,2}(\.\d{1,2})?|\.\d{1,2})$/.test(h)) return { err: "Hours should be a number from 0 to 24, like 6 or 6.5.", at: "h" };
  if (m && !/^\d{1,3}$/.test(m)) return { err: "Minutes should be a whole number, like 30.", at: "m" };
  if (h.includes(".") && +m) return { err: "Use minutes or a decimal like 6.5, not both.", at: "m" };
  if (h && +m > 59) return { err: "Minutes should be 0 to 59 when you also put hours.", at: "m" };
  const t = Math.round(+(h || 0) * 60) + +(m || 0); return t > 1440 ? { err: "That's more than 24 hours. Check the numbers.", at: h ? "h" : "m" } : { mins: t };
}
const okDay = (d) => /^\d{4}-\d\d-\d\d$/.test(d || "") && !isNaN(new Date(d + "T12:00")) && d <= today() && d >= "2000-01-01";
/* A length waiting in a check-in when Quick log already has a sleep for that day, and you haven't said if it's the same one. Never guessed:
   the check-in asks, and until it's answered neither one is changed. Naps always ask, since there can be more than one. */
const ciRef = (p) => !!p.at && T().log.some((x) => x.k === "sleep" && x.at === p.at);
function sleepClash(p) { if (!p || ciRef(p) || p.sep) return null; const m = sleepOn(p.d || today(), p.nap); return m && (p.nap || (m.dur != null && m.dur !== p.dur)) ? m : null; }
/* The one place a sleep report is written, for Quick log and the check-in. p holds only what changed; p.at names the entry
   to update. Returns null (and writes nothing) unless the result is valid and has at least one answer. */
const SF = ["d", "nap", "v", "dur", "a.wake", "a.pain", "a.bath", "w"], sfG = (e, k) => (k.startsWith("a.") ? e.a?.[k.slice(2)] : e[k]) ?? null;
const sfS = (e, k, x) => { const o = k.startsWith("a.") ? (e.a ||= {}) : e, q = k.replace("a.", ""); if (x == null || (k === "nap" && !x)) delete o[q]; else o[q] = x; };
function sleepSave(p, src = "ql") {
  if (src === "ci" && !ciRef(p) && !p.sep) { if (sleepClash(p)) return null; const m = !p.nap && sleepOn(p.d || today(), 0); if (m) p = { ...p, at: m.at }; } /* rated in Quick log while the check-in was open: the length is added to that main sleep, nothing is replaced */
  const L = T().log, now = Date.now(), old = p.at ? L.find((x) => x.k === "sleep" && x.at === p.at) : null, was = old ? JSON.parse(JSON.stringify(old)) : null;
  const n = was ? JSON.parse(JSON.stringify(was)) : { k: "sleep", at: now, d: today(), a: {} };
  SF.forEach((k) => { if (!(k in p) || p[k] === sfG(n, k)) return; sfS(n, k, p[k]); if (k === "v" || k === "dur") { n.f ||= {}; if (p[k] == null) delete n.f[k]; else n.f[k] = { at: now, s: src }; } });
  const int = (x, a, b) => x == null || (Number.isInteger(x) && x >= a && x <= b);
  if (!okDay(n.d) || !int(n.v, 1, 5) || !int(n.dur, 0, 1440) || (n.w != null && !okW(n.w)) || !sleepAns(n)) return null;
  const e = old || n; if (old) { Object.keys(old).forEach((k) => delete old[k]); Object.assign(old, n); } else { while (L.some((x) => x.at === n.at)) n.at++; L.push(n); if (L.length > LOG_MAX) L.splice(0, L.length - LOG_MAX); }
  if (!old && !e.nap && e.d === today()) { const tk = H.taskFor("trk:sleep"), tc = tk && H.doneTask(tk); if (tc) { e.tk = tk.id; e.tc = tc; } }
  save(); badge("sleep"); const set = JSON.parse(JSON.stringify(e));
  const rec = { at: e.at, set, was, tk: e.tk || null, tc: e.tc || null };
  return { e, isNew: !old, rec, undo: () => sleepUndo(rec).msg };
}
/* Undo one sleep save, for the form and for a check-in. Only what that save did: anything changed since then stays. */
function sleepUndo({ at, set, was, tk, tc }) {
  const L = T().log, i = L.findIndex((x) => x.k === "sleep" && x.at === at), e = L[i]; if (!e) return { msg: "That sleep log is already gone." };
  const same = (k) => sfG(e, k) === sfG(set, k); let msg = "Undone.", kept = false;
  if (!was) { if (!SF.every(same)) return { msg: "Kept, because you changed it after saving.", kept: true }; L.splice(i, 1); if (tk && H.undoTask?.(tk, tc)) msg = "Undone. The linked task is back on your List."; }
  else SF.forEach((k) => { if (sfG(was, k) === sfG(set, k)) return; if (!same(k)) { msg = "Undone, except what you changed after saving."; kept = true; return; } sfS(e, k, sfG(was, k)); if (k === "v" || k === "dur") { e.f ||= {}; if (was.f?.[k]) e.f[k] = was.f[k]; else delete e.f[k]; if (!Object.keys(e.f).length) delete e.f; } });
  save(); badge("sleep"); return { msg, kept };
}
/* A tap that closes the form can be the first of a fast double tap. Swallow the second for a moment so it can't land on what's underneath. */
function shield() { const f = (ev) => { ev.preventDefault(); ev.stopImmediatePropagation(); }; document.addEventListener("click", f, true); setTimeout(() => document.removeEventListener("click", f, true), 350); }
const dayName = (d) => new Date(d + "T12:00").toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric", ...(d.slice(0, 4) === today().slice(0, 4) ? {} : { year: "numeric" }) });
/* Log sleep. o.edit = an entry to change (from Recent). o.ci = opened inside a check-in: it hands the answers back and saves nothing. */
function sleepForm(o = {}) {
  const ci = !!o.ci, ed = o.edit || null, st = o.st ? JSON.parse(JSON.stringify(o.st)) : { d: ed ? ed.d : today(), nap: ed?.nap ? 1 : 0, h: "", m: "", w: "", none: false, v: null, a: {}, t: {}, sel: null, oth: false };
  const D = ["wake", "pain", "bath"], p = def("sleep"); let base = null, err = null;
  const load = (e) => { // fill the answers you haven't touched
    const x = e || {}; if (!st.t.dur) { st.none = x.dur === 0; st.h = x.dur ? String(Math.floor(x.dur / 60)) : ""; st.m = x.dur % 60 ? String(x.dur % 60) : ""; } if (!st.t.v) st.v = x.v ?? null; if (!st.t.w) st.w = okW(x.w) ? x.w : ""; D.forEach((q) => { if (!st.t[q]) st.a[q] = x.a?.[q] ?? null; });
  };
  const hit1 = () => ed ? null : sleepOn(st.d, st.nap);
  const pick = (sel) => { st.sel = sel; const m = hit1(); base = ed || (sel === "upd" ? m : null); load(base); };
  const rematch = () => { const m = hit1(); pick(!m ? null : Object.keys(st.t).length ? null : st.nap ? "new" : "upd"); };
  if (ed) pick(null); else if (o.st) pick(st.sel); else rematch();
  hidePop(); document.getElementById("toast")?.classList.remove("on");
  popK = "sleep"; const me = pop = document.createElement("dialog"); pop.className = "trk-pop slf"; pop.setAttribute("aria-labelledby", "trk-pop-h");
  const yd = dayAdd(today(), -1), ck = !ci && (S().hx || []).filter((e) => e.d === st.d && e.sleep).pop();
  /* v340: a half-typed time never replaces the time already there. Only a finished time or a fully cleared box counts. */
  const syncW = () => { const i = $("#slf-w", me); if (i && st.t.w && !i.validity.badInput) st.w = i.value; };
  function paint() {
    syncW(); const m = hit1(), fid = document.activeElement && me.contains(document.activeElement) ? document.activeElement.id : "", oth = st.oth || (st.d !== today() && st.d !== yd), r = (on, at, l) => `<button type="button" role="radio" id="slf-${at.replace(/\W/g, "")}" aria-checked="${on}" data-sf="${at}">${l}</button>`;
    const by = (k) => base?.f?.[k] ? ` ${base.f[k].s === "ci" ? "Added in a check-in" : "Set in Quick log"}, ${dOf(base.f[k].at) === today() ? tm(base.f[k].at) : dayName(dOf(base.f[k].at))}.` : "";
    me.innerHTML = `<h2 id="trk-pop-h" tabindex="-1">${ed ? "Change this sleep" : ci ? "About how long did you sleep?" : "Log sleep"}</h2>
      <p class="sm muted">${ci ? "Optional. This saves when you finish the check-in." : "Add what you know, now or later. A best guess is fine. Nothing saves until you tap Save."}</p>
      <div class="slf-g"><span class="slf-l" id="slf-dl">${st.nap ? "Nap ended" : "This sleep ended"}: <b>${okDay(st.d) ? esc(dayName(st.d)) : "pick a day"}</b></span><div class="chips" role="radiogroup" aria-labelledby="slf-dl">${r(!oth && st.d === today(), "d:0", "Today")}${r(!oth && st.d === yd, "d:1", "Yesterday")}${r(oth, "d:x", "Other day")}</div>${oth ? `<label class="fld slf-date"><span class="sm">Day it ended</span><input type="date" id="slf-date" max="${today()}" value="${esc(st.d)}"></label>` : ""}</div>
      <div class="chips" role="radiogroup" aria-label="Kind of sleep">${r(!st.nap, "k:0", "Main sleep")}${r(!!st.nap, "k:1", "Nap")}</div>
      ${m ? `<div class="slf-dup" role="group" aria-label="Already logged"><p class="sm"><b>Already logged for ${esc(st.d === today() ? "today" : dayName(st.d))}:</b> ${esc(sleepTxt(m))}.</p><div class="chips" role="radiogroup" aria-label="Change that one or add another">${r(st.sel === "upd", "s:upd", "Change that one")}${r(st.sel === "new", "s:new", "Add a separate one")}</div></div>` : ""}
      <fieldset class="slf-g"><legend class="slf-l">${ci ? "Your best guess" : "About how long did you sleep?"}</legend><div class="slf-hm"><label><input type="text" inputmode="decimal" autocomplete="off" maxlength="5" id="slf-h" value="${esc(st.h)}" aria-describedby="slf-hint slf-err"><span>hours</span></label><label><input type="text" inputmode="numeric" autocomplete="off" maxlength="3" id="slf-m" value="${esc(st.m)}" aria-describedby="slf-hint slf-err"><span>minutes</span></label><button type="button" class="slf-no" id="slf-none" aria-pressed="${esc(st.none)}" data-sf="none">No sleep</button></div><p class="sm muted" id="slf-hint">Your own estimate, not measured. Not sure? Leave it blank.${esc(by("dur"))}</p></fieldset>
      ${ci ? "" : `<div class="slf-g"><label class="slf-w"><span class="slf-l">Woke up around <span class="muted">(optional)</span></span><input type="time" id="slf-w" value="${esc(st.w)}" aria-describedby="slf-wd slf-err"></label><p class="sm muted" id="slf-wd">When you woke up, not when you got out of bed. A rough time is fine.</p>${bedRef(st.d)}</div>`}
      ${ci ? "" : `<div class="slf-g"><span class="slf-l" id="slf-ql">How well did you sleep?</span><div class="trk-sc" role="radiogroup" aria-labelledby="slf-ql">${p[5].map((l, i) => `<button type="button" role="radio" id="slf-v${i + 1}" aria-checked="${st.v === i + 1}" data-tv="${i + 1}" class="tv" style="--tv:${i}"><b>${i + 1}</b><span>${esc(l)}</span></button>`).join("")}</div>${by("v") || ck ? `<p class="sm muted">${esc(by("v").trim())}${ck && !st.nap ? ` Your check-in that day said ${["bad", "OK", "good"][ck.sleep - 1]}.` : ""}</p>` : ""}</div>
      ${p[3].map(([q, l]) => `<div class="trk-q"><span id="slf-q-${q}">${esc(l)}</span><span class="yn" role="group" aria-labelledby="slf-q-${q}">${[[1, "Yes"], [0, "No"]].map(([x, t]) => `<button type="button" id="slf-${q}${x}" data-yn="tq-${q}" data-v="${x}" aria-pressed="${st.a[q] === x}">${t}</button>`).join("")}</span></div>`).join("")}`}
      <p class="slf-err" id="slf-err" role="alert">${err ? esc(err.err) : ""}</p>
      <div class="cta-row"><button type="button" class="btn ghost" data-tp="undo">Cancel</button><button type="button" class="btn primary" data-tp="ok">${ci ? "Use this" : base ? "Save changes" : "Save"}</button></div>`;
    if (err) { const i = err.at && $("#slf-" + err.at, me), g = i ? i.closest(".slf-g") : $(".slf-dup", me); i?.setAttribute("aria-invalid", "true"); g?.append($("#slf-err", me)); } /* next to what needs fixing */
    ["h", "m"].forEach((k) => { const i = $("#slf-" + k, me); i.oninput = () => { st[k] = i.value; st.t.dur = 1; if (st.none) { st.none = false; $("#slf-none", me).setAttribute("aria-pressed", "false"); } clr(); }; i.onkeydown = (ev) => { if (ev.key === "Enter") { ev.preventDefault(); go(); } }; });
    const wi = $("#slf-w", me); if (wi) wi.oninput = () => { st.t.w = 1; syncW(); clr(); };
    const dt = $("#slf-date", me); if (dt) dt.onchange = () => { st.d = dt.value; clr(); if (okDay(st.d)) rematch(); else if (!ed) { st.sel = null; base = null; } paint(); };
    if (fid) document.getElementById(fid)?.focus({ preventScroll: true });
  }
  const clr = () => { err = null; const x = $("#slf-err", me); if (x) x.textContent = ""; $$("[aria-invalid]", me).forEach((i) => i.removeAttribute("aria-invalid")); };
  const fail = (msg, at, foc) => { err = { err: msg, at }; paint(); $(foc || "#slf-" + at, me)?.focus(); };
  const done = () => { if (ci || ed) { hidePop(); H.render(); o.back?.(); } else closeKeep(); };
  const drop = () => { done(); if (!ci) toast("Not saved."); };
  function go() {
    if (!okDay(st.d)) { st.oth = true; return fail("Pick a day that isn't in the future.", "date"); }
    const u = st.none ? { mins: 0 } : parseDur(st.h, st.m); if (u.err) return fail(u.err, u.at);
    if ($("#slf-w", me)?.validity?.badInput) return fail(`Finish the wake-up time, or clear it.${st.w ? " The time from before was put back for now." : ""}`, "w"); syncW();
    if (hit1() && !st.sel) return fail("There's already one for that day. Pick: change that one, or add a separate one.", null, '[data-sf="s:upd"]');
    if (ci ? u.mins == null && !base : !base && u.mins == null && st.v == null && !st.w && !D.some((q) => st.t[q] && st.a[q] != null)) return fail(ci ? "Add about how long, or tap Cancel." : "Add how long or how well you slept, when you woke up, or answer one question. Or tap Cancel.", "h");
    if (!ci && st.w && st.d === today() && new Date(st.d + "T" + st.w).getTime() > Date.now() + 6e4) return fail("That wake-up time hasn't happened yet today. Check the time or the day.", "w");
    const now = { d: st.d, nap: st.nap || null, dur: u.mins, ...(ci ? {} : { v: st.v, "a.wake": st.a.wake ?? null, "a.pain": st.a.pain ?? null, "a.bath": st.a.bath ?? null, w: st.w || null }) }, ch = base ? { at: base.at } : {};
    Object.keys(now).forEach((k) => { if (!base ? now[k] != null : now[k] !== sfG(base, k)) ch[k] = now[k]; });
    if (base && Object.keys(ch).length === 1) { shield(); if (ci) o.ci(null); done(); if (!ci) toast("Nothing changed."); return; }
    if (base && !["v", "dur", "a.wake", "a.pain", "a.bath", "w"].some((k) => (k in ch ? ch[k] : sfG(base, k)) != null)) return fail("Keep at least one answer. To remove this sleep, use Recent in Trackers.", "h");
    if (base) { ch.d = st.d; ch.nap = st.nap || null; } /* so it still lands on the right day if that entry was deleted meanwhile */
    if (ci && st.sel === "new") ch.sep = 1; if (ci) { shield(); o.ci({ p: ch, st, txt: `${st.nap ? "Nap, " : ""}${u.mins == null ? "length removed" : durTxt(u.mins)}${st.d === today() ? "" : ", ended " + dayName(st.d)}${base ? " (changes the one already logged)" : ""}` }); done(); return; }
    const R = sleepSave(ch); if (!R) return fail("That didn't save. Check the numbers.", "h");
    shield(); done(); toast(`${R.isNew ? "Saved" : "Changed"}: ${sleepTxt(R.e)}${R.e.d === today() ? "" : ", ended " + dayName(R.e.d)}.`, () => { const t = R.undo(); H.render(); toast(t); });
  }
  me.onclick = (ev) => {
    if (ev.target === me) { const r = me.getBoundingClientRect(); if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom) { ev.preventDefault(); ev.stopPropagation(); shield(); drop(); } return; }
    const b = ev.target.closest("button"); if (!b) return;
    if (b.dataset.tp === "undo") { shield(); drop(); return; } if (b.dataset.tp === "ok") { go(); return; }
    clr(); const f = b.dataset.sf;
    if (b.dataset.tv) { const v = +b.dataset.tv; st.v = st.v === v ? null : v; st.t.v = 1; }
    else if (b.dataset.yn) { const q = b.dataset.yn.slice(3), v = +b.dataset.v; st.a[q] = st.a[q] === v ? null : v; st.t[q] = 1; }
    else if (f === "none") { st.none = !st.none; st.h = st.m = ""; st.t.dur = 1; }
    else if (f === "d:x") st.oth = true;
    else if (f?.startsWith("d:")) { st.oth = false; st.d = f === "d:0" ? today() : yd; rematch(); }
    else if (f?.startsWith("k:")) { st.nap = +f.slice(2); rematch(); }
    else if (f?.startsWith("s:")) pick(f.slice(2));
    paint(); if (f === "d:x") $("#slf-date", me)?.focus();
  };
  me.addEventListener("cancel", (ev) => { ev.preventDefault(); drop(); });
  paint(); document.body.appendChild(me); if (me.showModal) me.showModal(); else me.setAttribute("open", ""); $("#trk-pop-h", me).focus();
}
/* The check-in's sleep length. pend is held by the check-in and written by sleepSave only when it finishes. */
function sleepCk(pend) {
  if (!uses("sleep")) return ""; const e = sleepOn(today(), 0), cl = pend && sleepClash(pend.p);
  return `<div class="slf-ck">${e ? `<p class="sm">Already in Quick log for today: ${esc(sleepTxt(e))}.</p>` : ""}${pend ? `<p class="sm" role="status">Added here: <b>${esc(pend.txt)}</b>. ${cl ? `But Quick log has ${esc(sleepTxt(cl))} for that day. Is it the same sleep?` : "Saves when you finish."}</p>${cl ? `<button type="button" class="btn ghost sm" id="sr-slps">Same sleep, use this length</button><button type="button" class="btn ghost sm" id="sr-slpn">A separate sleep</button>` : ""}` : ""}<button type="button" class="btn ghost sm" id="sr-slp">${pend ? "Change how long" : e?.dur != null ? "Change how long I slept" : "Add about how long"}</button>${pend ? `<button type="button" class="btn ghost sm" id="sr-slpx">Take it off</button>` : ""}</div>`;
}
/* In bed to Out of bed intervals. Only a clean pair counts: no second In bed or Out of bed nearby that hints at a missing
   tap, no counts added by hand, 1 to 16 hours. It is the time between two taps, not sleep. */
/* Clean pairs whose Out of bed was on that day, as plain reference times in Log sleep. No clean pair, no line. Nothing is filled in from them. */
function bedRef(d) {
  if (!okDay(d)) return ""; const P = bedPairs(new Date(d + "T00:00").getTime() - 864e5).filter((x) => dOf(x.up) === d), t = (at) => tm(at) + (dOf(at) === d ? "" : ", " + dayName(dOf(at)));
  return P.length ? `<p class="sm slf-ref">Your taps: ${P.map((x) => `In bed ${esc(t(x.bed))}. Out of bed ${esc(t(x.up))}.`).join(" ")} <span class="muted">These are taps, not time asleep.</span></p>` : "";
}
function bedPairs(from) {
  const L = T().log.filter((e) => (e.k === "bed" || e.k === "up") && !e.fix && e.at >= from - 864e5).sort((a, b) => a.at - b.at), out = [];
  const again = (x, y, h) => x && y && x.k === y.k && y.at - x.at > 6e5 && y.at - x.at < h * 36e5;
  for (let i = 0; i < L.length - 1; i++) { const b = L[i], u = L[i + 1]; if (b.at < from || b.k !== "bed" || u.k !== "up" || again(L[i - 1], b, 16) || again(u, L[i + 2], 6)) continue; const h = (u.at - b.at) / 36e5; if (h > 1 && h < 16) out.push({ bed: b.at, up: u.at, h }); }
  return out;
}
// v262: a photo with a Felt off log (a rash, swelling, a flare). Shows in Recent and the doctor summary.
function offPic(e) {
  const el = pop && $(".trk-offpic", pop), P = window.NMPic; if (!el || !P) return;
  el.innerHTML = `<span class="sm">Photo? <span class="muted">Optional. Like a rash or swelling.</span></span>${e.pic ? `<span class="sm"><b>Photo added.</b></span>` : ""}<div class="photo-actions">${P.btns("off", !!e.pic)}${e.pic ? `<button type="button" class="btn ghost sm" data-pic-askb>Ask Perplexity about it</button>` : ""}</div>${e.pic ? `<p class="muted sm trk-askn">Ask Perplexity sends this photo to the Perplexity app, outside Spare Brain, only when you tap it. It can't diagnose from a photo.</p>` : ""}`;
  const ab = $("[data-pic-askb]", el); if (ab) ab.onclick = () => { clearTimeout(popT); P.ask(e.pic); };
  P.bind(el, (_, key, ar) => { if (e.pic) P.del(e.pic); if (key) { e.pic = key; e.par = ar; } else { delete e.pic; delete e.par; } save(); offPic(e); clearTimeout(popT); }, "off");
}
function offNote(e) { // the 911 line when it's bad, plus any gentle flag this log just tipped over
  const el = pop && $(".trk-flag", pop); if (!el) return;
  const F = offFlags(30, e.s);
  el.innerHTML = [e.sev === 3 ? `<b>${esc(SAFE)}</b> <button type="button" class="btn ghost sm" data-tsick>Feeling sick check</button>` : "", ...F.map(esc)].filter(Boolean).join("<br>");
}
function hidePop() { clearTimeout(popT); if (pop) { try { pop.close(); } catch (_) {} pop.remove(); } pop = null; }
// v338: closing keeps the log (it saved on the tap) and puts focus back on the button that opened it
function closeKeep() { const k = popK; hidePop(); H.render(); const b = k && document.querySelector(`[data-trk="${k}"], [data-dclog="${k}"]`); if (b) b.focus({ preventScroll: true }); }
const yn = (id, v) => `<button type="button" data-yn="${id}" data-v="1" aria-pressed="${v === 1}">Yes</button><button type="button" data-yn="${id}" data-v="0" aria-pressed="${v === 0}">No</button>`;
// Called when a linked list task is checked off
// Auto-logs from finished list items, routines, and Exercise sets. Only for trackers you use.
const NOT = /^(work|money|medical)$/;
const MOVE_RE = /\b(walk(s|ed|ing)?|stroll\w*|exercis\w*|work ?outs?|stretch\w*|yoga|tai chi|pilates|swim\w*|bike|biking|cycl(e|ing)|jog\w*|treadmill|danc(e|ing)|weights|strength|hik(e|es|ing)|gym|mow\w*|rak(e|ing)|physical therapy|pt exercises|chair stands?|balance practice|march in place)\b/i;
const TIDY_RE = /\b(tidy\w*|tidi\w*|clean\w*|clean-up|declutter\w*|dish(es|washer)|laundry|vacuum\w*|sweep\w*|mop(ping)?|dust(ing)?|wipe\w*|put away|trash|garbage|recycling|organi[sz]\w*|straighten\w*|fold\w*|make the bed|sheets|chores?)\b/i;
// v299: eating tasks ("Eat lunch", "Dinner") log Ate. Getting food ready (cook, prep, shop, order) doesn't.
const EAT_RE = /\b(eat|breakfast|brunch|lunch|dinner|supper|snack|meal)\b/i, EAT_NOT = /\b(cook\w*|prep\w*|plan\w*|shop\w*|grocer\w*|buy|order\w*|recipe\w*|make|pack\w*|bake\w*|defrost|thaw)\b/i;
function kindOf(t) { if (!t || t.trk) return null; if (t.fit) return t.fit === "week" ? null : "move"; /* v306: the weekly fitness check-in is three questions, not movement */ if (NOT.test(t.cat || "")) return null; const s = t.title || ""; return MOVE_RE.test(s) ? "move" : TIDY_RE.test(s) ? "tidy" : EAT_RE.test(s) && !EAT_NOT.test(s) ? "eat" : null; }
function auto(k, src, lk, at) {
  if (!k || !on() || !T().use[k]) return null; const now = Date.now();
  /* v306: one Move per session, not per set. A session ends after 30 quiet minutes, so a walk and a later
     stretch count as two moves instead of being merged by a fixed 2-hour window. */
  if (src === "fx") { const last = T().fxAt || 0; T().fxAt = now; if (now - last < 30 * 6e4 && T().log.some((e) => e.k === k && (e.auto === "fx" || e.fx) && now - e.at < 6 * 36e5)) { save(); return null; } }
  if (src === "food") { // foods added within an hour of each other are one meal
    const F = foodAt && Date.now() - foodAt.t < 18e5 && T().log.find((e) => e.k === k && e.at === foodAt.e); foodAt = null; if (F) { F.fd = now; save(); return null; }
    if (T().log.some((e) => e.k === k && (e.auto === "food" || e.fd) && Math.abs(now - Math.max(e.at, e.fd || 0)) < 36e5)) return null;
  }
  const e = { k, at: at || now, d: at ? new Date(at).toLocaleDateString("en-CA") : today(), a: {}, auto: src }; if (lk) e.lk = lk; wonder(e); T().log.push(e); save(); return e;
}
/* v343: could this be one you already recorded? Two different tasks are two events, and so is a checked-off walk and a later Exercise set, so those don't ask. */
function wonder(e) {
  if (!uses(e.k)) return; const X = nears(e.k, e.at, e.auto === "food" ? (x) => x.auto !== "food" : e.auto === "pet" ? null : e.auto === "fx" ? (x) => !tied(x) && x.auto !== "fx" : (x) => !tied(x)); if (X.length) e.q = X.map((x) => x.at);
}
const offFrom = (syms, src) => { const r = offAdd(syms, src); return r && r.isNew ? r.e : null; };
/* v339: undo for a check-in's Felt off. True when something was kept because it changed since. */
function offUndo({ at, isNew, added, snap, re }) { // v343: re, rs = symptoms reported again somewhere else. Undoing one report keeps those.
  const L = T().log, i = L.findIndex((x) => x.k === "off" && x.at === at), e = L[i]; if (!e) return false; let kept = false;
  (re || []).forEach((k) => { const j = (e.rs || []).indexOf(k); if (j >= 0) e.rs.splice(j, 1); }); if (e.rs && !e.rs.length) delete e.rs;
  if (isNew && JSON.stringify(e) === snap) L.splice(i, 1);
  else { if (isNew) kept = true; e.s = (e.s || []).filter((k) => !added.includes(k) || e.rs?.includes(k)); if (isNew) e.og = 1; /* its first report was undone; it goes when the last one is */
    if (e.og && !e.rs && !e.s.length && !Object.keys(e.a || {}).length && Object.keys(e).every((k) => ["k", "at", "d", "a", "auto", "s", "og"].includes(k))) L.splice(i, 1); }
  save(); badge("off"); return kept;
}
function offAdd(syms, src) { // v179: check-in "Sick"/"Dizzy" and Feeling sick saves. One Felt off per day; later ones add symptoms.
  if (!on() || !T().use.off) return null;
  const AL = { spin: "dizzy", sneeze: "nose", sinus: "nose", itcheye: "nose", phlegm: "cough", fog: "wiped" }, S2 = [...new Set((syms || []).map((k) => AL[k] || k).filter((k) => OL[k]))], d = today(), L = T().log;
  let e = [...L].reverse().find((x) => x.k === "off" && x.d === d);
  if (e) { e.s ||= []; const added = S2.filter((k) => !e.s.includes(k)); const re = S2.length ? S2.filter((k) => !added.includes(k)) : ["_"]; /* "_" = just "sick", no symptom named */ if (re.length) (e.rs ||= []).push(...re); e.s.push(...added); save(); return { e, at: e.at, isNew: false, added, re }; }
  e = { k: "off", at: Date.now(), d, a: {}, auto: src, s: S2 }; L.push(e); save(); return { e, at: e.at, isNew: true, added: S2.slice(), snap: JSON.stringify(e) };
}
function unauto(src, at) {
  const L = T().log, j = L.findIndex((e) => e.auto === src && Math.abs(e.at - at) < 5000), e = L[j]; if (!e) return null; const tl = e.tl;
  /* v343: taking the food off removes only what Food added. A tap, a checked-off meal, or details you added to it stay. */
  if (src === "food" && e.tl) { e.lk = e.tl; delete e.tl; e.auto = "list"; } else if (src === "food" && (e.tc || e.tap || touched(e))) delete e.auto; else { L.splice(j, 1); save(); return () => { const n = L.findIndex((x) => x.at > e.at); T().log.splice(n < 0 ? T().log.length : n, 0, e); save(); }; }
  save(); return () => { if (!T().log.includes(e)) return; e.auto = src; if (tl && e.lk === tl) { delete e.lk; e.tl = tl; } save(); };
}
function fromTask(key, lk) { const k = key.replace(/^trk:/, ""); if (def(k)) { const e = { k, at: Date.now(), d: today(), a: {} }; if (lk) e.lk = lk; wonder(e); T().log.push(e); save(); } }
/* v338: Undo of a task completion removes only the entries that completion made (same lk). An entry you added details to
   stays, unlinked. Returns how many were kept. */
const touched = (e) => Object.values(e.a || {}).some((v) => v != null) || e.v != null || e.dur != null || (e.mi || []).length || (e.s || []).length || e.sev != null || !!e.pic || !!e.fd || !!e.tap;
function unlink(lk) { if (!lk) return 0; const L = T().log; let kept = 0; for (let i = L.length - 1; i >= 0; i--) if (L[i].tl === lk) delete L[i].tl; else if (L[i].tc === lk) { delete L[i].tk; delete L[i].tc; } else if (L[i].lk === lk) { if (touched(L[i])) { delete L[i].lk; kept++; } else L.splice(i, 1); } save(); return kept; }

// v241: what each button means, for the Quick log legend
const MEAN = { bed: "Tap when you get in bed, even if you're not sleeping yet.", up: "Tap when you get out of bed. That may not be when you woke up.", sleep: "Add about how long and how well you slept, now or later.", meds: "Tap when you take your meds.", eat: "Tap when you eat.", bath: "Tap after a bathroom trip.", water: "Tap after a glass of water.", teeth: "Tap after you brush.", wash: "Tap after a shower or wash.", move: "Tap after a walk, stretch, or exercise.", tidy: "Tap after cleaning or chores.", flare: "Tap when pain spikes.", crash: "Tap when your energy suddenly drops.", off: "Tap when you feel sick or off, then pick what's wrong.", mood: "Rate your mood.", stress: "Rate your stress." };
const legend = (L) => `<ul class="trk-leg">${L.map((p) => `<li><span class="trk-li"><svg viewBox="0 0 24 24" aria-hidden="true">${I[p[0]] || I.dot}</svg></span><span><b>${esc(p[1])}</b> <span class="muted">${esc(MEAN[p[0]] || "Tap when it happens.")}</span></span></li>`).join("")}</ul>`;
const witTop = `<p>Tap a button when something happens. It saves the time. That's all.</p><ul><li>In bed and Out of bed save those times only. They don't say when you fell asleep, so the app never turns them into hours slept.</li><li>Some buttons ask a quick yes-or-no question or two after. You can skip them.</li><li>A small number on a button is how many times you logged it today.</li><li>Patterns shows what lines up over days, like sleep and pain. A clue, not proof.</li></ul>`;
function witPop() {
  let d = document.getElementById("trk-wit"); if (!d) { d = document.createElement("dialog"); d.id = "trk-wit"; d.className = "mini wit-d"; d.setAttribute("aria-label", "What is Quick log?"); document.body.appendChild(d); }
  d.innerHTML = `<h2 tabindex="-1">What is Quick log?</h2><div class="wit-b">${witTop}<h3 class="trk-lh">What the buttons mean</h3>${legend(used())}</div><div class="cta-row"><button class="btn ghost" data-tw-go>See patterns</button><button class="btn ghost" data-tw-x>Close</button></div>`;
  d.querySelector("[data-tw-x]").onclick = () => d.close(); d.querySelector("[data-tw-go]").onclick = () => { d.close(); H.go ? H.go("trk") : document.querySelector("[data-go-trk]")?.click(); };
  d.showModal(); d.querySelector("h2").focus(); d.scrollTop = 0;
}

// ---- buttons ----
function row(cls) {
  const U = used(); if (!U.length) return "";
  const n = cnt;
  return `<div class="trk-row ${cls || ""}">${U.map((p) => `<button class="trk-b" data-trk="${esc(p[0])}"><svg viewBox="0 0 24 24" aria-hidden="true">${I[p[0]] || I.dot}</svg><span>${esc(p[1])}</span><span class="sr">, log ${esc(p[2])}</span>${n(p[0]) ? `<i>${cntH(n(p[0]))}</i>` : ""}</button>`).join("")}</div>`;
}
function todayRow() {
  const t0 = T();
  if (!t0.on) return t0.offerNo || t0.log.length || !S().started || (H.hOn && !H.hOn()) ? "" : `<section class="share-box rt-offer trk-offer"><div><h2>Quick log</h2><p class="muted sm">One tap when you sleep, eat, take meds, or use the bathroom. Over time it shows patterns. Stays on this phone.</p></div><div class="cta-row"><button class="btn primary" data-trk-on>Turn on</button><button class="btn ghost sm" data-trk-offno>No thanks</button></div></section>`;
  if (!t0.today || !used().length) return "";
  return `<section class="trk-today" aria-label="Quick log"><div class="t3-h"><h2>Quick log</h2><button class="lnk wit-l" data-trk-wit>What is this?</button><button class="btn ghost sm" data-go-trk>Patterns</button></div>${row()}</section>`;
}
function bind(m) { $$("[data-trk-on]", m).forEach((b) => b.onclick = () => { const t = T(); t.on = true; t.offerNo = 1; if (!used().length) DEF_ON.forEach((k) => t.use[k] = true); save(); H.render(); toast("Quick log is on. Change it anytime in Health, Trackers."); }); $$("[data-trk-offno]", m).forEach((b) => b.onclick = () => { T().offerNo = 1; save(); H.render(); toast("OK. You can turn it on later in Health, Trackers."); }); $$("[data-trk-wit]", m).forEach((b) => b.onclick = () => witPop()); $$("[data-trk]", m).forEach((b) => b.onclick = () => log(b.dataset.trk)); $$("[data-tfix]", m).forEach((b) => b.onclick = () => { const k = b.dataset.tfix; const bk = bump(k, +b.dataset.by); toast(+b.dataset.by > 0 ? "Added one." : bk ? "Took one off. The linked task is back on your List." : "Took one off."); if (m.querySelector(".trk-fixf")) { H.render(); document.querySelector(`[data-tfix="${k}"][data-by="${b.dataset.by}"]:not([disabled])`)?.focus({ preventScroll: true }); } }); $$(".trk-fixf", m).forEach((d) => d.ontoggle = () => { fixOpen = d.open; }); }

// ---- yes/no questions after a rough check-in ----
const SETS = {
  pain: { h: "About your pain", when: (sr) => (sr.pain ?? 0) >= 5 || sr.body >= 2, qs: [
    ["worse", "Worse than yesterday?", (v) => v ? "Climbing. Note what changed: activity, sleep, weather, meds." : ""],
    ["new", "New spot or new kind of pain?", (v) => v ? "New pain is worth a call to your doctor. Sooner if it's sudden or severe." : ""],
    ["sleep", "Kept you up or woke you?", (v) => v ? "Pain that breaks sleep is worth telling your doctor about." : ""],
    ["meds", "Took something for it, and it didn't help?", (v) => v ? "Not working is useful information. Tell your doctor; don't double up on your own." : ""]] },
  tired: { h: "About your energy", when: (sr) => sr.fuel === 1, qs: [
    ["ate", "Nothing to eat in 4+ hours?", (v) => v ? "Eat something small first. Low fuel feels a lot like fatigue." : ""],
    ["hot", "Hot or overheated today?", (v) => v ? "Cool down first: cold drink, fan, shade. Heat makes fatigue worse for many people, especially with MS." : ""],
    ["slept", "Less than 6 hours of sleep?", (v) => v ? "Sleep debt. A 20-minute lie-down may beat pushing through." : ""],
    ["drowsy", "Took meds that make you drowsy in the last few hours?", (v) => v ? "Could be the meds. If it's every day around the same time, ask your doctor about timing." : ""],
    ["did", "Did more than usual yesterday?", (v) => v ? "Could be payback from yesterday. Pace today and count rest as a task." : ""]] },
  belly: { h: "About your belly", when: (sr) => /belly|stomach|ibs|cramp|bathroom|diarrh|constip|bloat|nause/i.test((sr.note || "") + " " + (sr.tags || []).join(" ")), qs: [
    ["food", "Ate a possible trigger food?", (v) => v ? "Log it with the Ate button next time. Patterns show up after a couple of weeks." : ""],
    ["urg", "Urgent bathroom trips today?", (v) => v ? "Stay close to a bathroom and drink water." : ""],
    ["blood", "Any blood, black stool, or a fever?", (v) => v ? "Call your doctor today. Heavy bleeding, fainting, or severe pain: call 911." : ""]] }
};
const setsFor = (sr) => Object.entries(SETS).filter(([, s]) => s.when(sr)).map(([k]) => k);
const ansFor = (sr) => T().ans.find((a) => a.at0 === sr.at);
function planCard(sr) {
  if (!sr || sr.fire === "emergency" || sr.loc === "trapped") return "";
  const ks = setsFor(sr); if (!ks.length) return "";
  if (!on()) {
    if (T().offerNo) return "";
    return `<section class="also trk-offer"><h2>Track what might be causing pain or low energy</h2><p class="muted sm">Turn on Trackers for a few yes/no questions when pain or energy is off, plus one-tap logs for sleep, meals, meds, and bathroom trips. Off until you say so. You can shut it off anytime.</p><div class="cta-row"><button class="btn primary" data-trk-yes>Turn on</button><button class="btn ghost" data-trk-no>No thanks</button></div></section>`;
  }
  if (!T().ask) return "";
  const A = ansFor(sr)?.a || {};
  return `<section class="also trk-ask"><h2>Quick yes or no</h2><p class="muted sm">Tap what fits. Skip any. Answers go in your history so patterns can show up.</p>
    ${ks.map((k, i) => { const body = SETS[k].qs.map(([q, l, hint]) => { const v = A[k + "." + q]; const h = v != null ? hint(v) : ""; return `<div class="trk-q"><span>${esc(l)}</span><span class="yn">${yn("aq-" + k + "." + q, v)}</span></div>${h ? `<p class="trk-hint sm">${esc(h)}</p>` : ""}`; }).join("");
      const touched = SETS[k].qs.some(([q]) => A[k + "." + q] != null);
      return i === 0 ? `<h3>${esc(SETS[k].h)}</h3>${body}` : `<details class="trk-more"${touched ? " open" : ""}><summary>${esc(SETS[k].h)} (${SETS[k].qs.length})</summary>${body}</details>`; }).join("")}
    <p class="muted fine">Rules of thumb. Not medical advice.</p></section>`;
}
function bindPlan(m, sr) {
  const y = $("[data-trk-yes]", m); if (y) y.onclick = () => { const t = T(); t.on = true; DEF_ON.forEach((k) => t.use[k] ??= true); save(); H.render(); toast("Trackers on. Change what's tracked under Health.", () => { t.on = false; save(); H.render(); }); };
  const n = $("[data-trk-no]", m); if (n) n.onclick = () => { T().offerNo = true; save(); H.render(); toast("OK. You can turn Trackers on under Health anytime."); };
  $$("[data-yn^='aq-']", m).forEach((b) => b.onclick = () => {
    const id = b.dataset.yn.slice(3), v = +b.dataset.v; let a = ansFor(sr);
    if (!a) { a = { at0: sr.at, d: today(), a: {} }; const L = T().ans; L.push(a); if (L.length > ANS_MAX) L.splice(0, L.length - ANS_MAX); }
    a.a[id] = a.a[id] === v ? undefined : v; save(); const y = scrollY; H.render(); scrollTo(0, y);
  });
}

// ---- patterns ----
const mins = (at) => { const d = new Date(at); return d.getHours() * 60 + d.getMinutes(); };
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : null; };
const hm = (m) => { m = ((Math.round(m) % 1440) + 1440) % 1440; const d = new Date(2000, 0, 1, Math.floor(m / 60), m % 60); return d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }); };
function stats(k, nDays) {
  /* v343: before v343 a daily check answer ("taken", "had it") was also saved as a log. Those can't be told apart from repeats now, so they're counted separately. */
  const from = isoOff(-nDays + 1), A = T().log.filter((e) => e.k === k && e.d >= from && !e.nap), L = /^(meds|eat|water)$/.test(k) ? A.filter((e) => e.auto !== "dc") : A; if (!A.length) return null;
  const first = A.reduce((m, e) => e.d < m ? e.d : m, A[0].d), span = Math.max(1, Math.round((new Date(today() + "T00:00") - new Date(first + "T00:00")) / 864e5) + 1);
  const byD = {}; L.forEach((e) => byD[e.d] = (byD[e.d] || 0) + 1);
  const out = { n: L.length, perDay: L.length / span, days: Object.keys(byD).length, span, byD, chk: A.length - L.length };
  if (L.length && ["bed", "up", "meds"].includes(k)) { const t = L.map((e) => { const m = mins(e.at); return k === "bed" && m < 720 ? m + 1440 : m; }); out.usual = hm(med(t)); }
  if (k === "meds") { out.missed = span - new Set(A.map((e) => e.d)).size; out.named = L.filter((e) => e.mi?.length).length; }
  const pd = def(k); if (pd?.[5]) { const V = L.filter((e) => e.v != null).map((e) => e.v); if (V.length) { out.avg = V.reduce((s, x) => s + x, 0) / V.length; out.rated = V.length; out.hi = V.filter((v) => k === "stress" ? v >= 4 : v <= 2).length; out.vpain = valPain(k, L); } }
  const p = def(k); if (p) out.q = p[3].map(([q, l]) => { const v = L.filter((e) => e.a?.[q] != null); return v.length ? `${l.replace(/\?$/, "").toLowerCase()} ${v.filter((e) => e.a[q] === 1).length} of ${v.length}` : ""; }).filter(Boolean);
  return out;
}
function sleepHours(nDays) {
  const hrs = bedPairs(Date.now() - nDays * 864e5).map((x) => x.h);
  return hrs.length ? { avg: hrs.reduce((s, x) => s + x, 0) / hrs.length, n: hrs.length } : null;
}
const bedLine = (sh) => `Between In bed and Out of bed taps: about ${sh.avg.toFixed(1)} hours on average, from ${sh.n} clear pair${sh.n === 1 ? "" : "s"}. That can include phone time or lying awake. It isn't how long you slept`;
function napLine(from) { const N = T().log.filter((e) => e.k === "sleep" && e.nap && e.d >= from), D = N.filter((e) => okDur(e.dur)); return N.length ? `naps logged: ${N.length}${D.length ? `, ${durTxt(Math.round(D.reduce((s, e) => s + e.dur, 0) / D.length))} on average (my estimate, ${D.length} with a length)` : ""}` : ""; }
function durLine(from) { const L = mainDurs(from).map((e) => e.dur); if (!L.length) return ""; const z = L.filter((x) => !x).length; return `how long, my own estimate, not measured: ${L.length > 1 ? `${durTxt(Math.round(L.reduce((s, x) => s + x, 0) / L.length))} on average over ${L.length} (${durTxt(Math.min(...L)).replace("about ", "")} to ${durTxt(Math.max(...L)).replace("about ", "")})` : `${durTxt(L[0])}, logged once`}${z && L.length > 1 ? `, no sleep ${z === 1 ? "once" : z + " times"}` : ""}`; }
// Rated trackers vs pain: average rating on higher-pain days (5+) vs lower, only with 4+ days each way and a real gap
function valPain(k, L) {
  const D = H.hxDays?.() || [], P = {}; D.forEach((d) => { if (d.pain != null) P[d.d] = d.pain; });
  const by = {}; L.forEach((e) => { if (e.v != null && P[e.d] != null) (by[e.d] ||= []).push(e.v); });
  const hi = [], lo = []; Object.entries(by).forEach(([d, v]) => (P[d] >= 5 ? hi : lo).push(v.reduce((s, x) => s + x, 0) / v.length));
  if (hi.length < 4 || lo.length < 4) return "";
  const a = hi.reduce((s, x) => s + x, 0) / hi.length, b = lo.reduce((s, x) => s + x, 0) / lo.length;
  return Math.abs(a - b) >= 1 ? `averaged ${a.toFixed(1)} on days pain was 5+, ${b.toFixed(1)} on lower-pain days` : "";
}
// Honest and small: only when there are at least 4 days each way and the gap is real-sized
function painLink(k, nDays) {
  const D = (H.hxDays?.(isoOff(-nDays + 1)) || []).filter((d) => d.pain != null); if (D.length < 8) return "";
  const has = new Set(T().log.filter((e) => e.k === k).map((e) => e.d));
  const a = D.filter((d) => has.has(d.d)).map((d) => d.pain), b = D.filter((d) => !has.has(d.d)).map((d) => d.pain);
  if (a.length < 4 || b.length < 4) return "";
  const ma = a.reduce((s, x) => s + x, 0) / a.length, mb = b.reduce((s, x) => s + x, 0) / b.length;
  return Math.abs(ma - mb) >= 1.5 ? `pain averaged ${ma.toFixed(1)} on days with this logged, ${mb.toFixed(1)} on days without` : "";
}
function offDays(k, from) { const D = new Set(); T().log.forEach((e) => { if (e.k === "off" && e.d >= from && (!k || e.s?.includes(k))) D.add(e.d); }); return D; }
function run(k) { // span of days in a row (one skipped day allowed) ending today or yesterday
  const D = offDays(k, isoOff(-40)), st = D.has(isoOff(0)) ? 0 : 1; if (!D.has(isoOff(-st))) return 0;
  let last = st; for (let i = st + 1; i <= 40 && i - last <= 2; i++) if (D.has(isoOff(-i))) last = i;
  return last - st + 1;
}
function offLine(nDays) {
  const from = isoOff(-nDays + 1), L = T().log.filter((e) => e.k === "off" && e.d >= from); if (!L.length) return "";
  const days = new Set(L.map((e) => e.d)).size, c = {};
  L.forEach((e) => new Set(e.s || []).forEach((k) => { (c[k] ||= new Set()).add(e.d); }));
  const top = Object.entries(c).sort((a, b) => b[1].size - a[1].size).slice(0, 4).map(([k, v]) => `${(OL[k] || k).toLowerCase()} ${v.size} day${v.size > 1 ? "s" : ""}`);
  const sv = [0, 0, 0]; L.forEach((e) => { if (e.sev) sv[e.sev - 1]++; });
  const sb = sv.some(Boolean) ? sv.map((n, i) => n ? `${SEV[i].toLowerCase()} ${n}` : "").filter(Boolean).join(", ") : "";
  return `Felt off: logged on ${days} of the last ${nDays} calendar days (days with nothing logged are unknown)${top.length ? `. Most: ${top.join(", ")}` : ""}${sb ? `. How bad: ${sb}` : ""}.`;
}
// Gentle "worth a call" flags. Thresholds: fever over 3 days, vomiting over 2, diarrhea over 7 (same as the Feeling sick check);
// cough over 3 weeks (NHS); headache on 15+ days a month, painkillers on 10 to 15+ days can cause rebound headaches (ICHD-3).
function offFlags(nDays, only) {
  const F = [], has = (k) => !only || only.includes(k), from30 = isoOff(-29), from14 = isoOff(-13);
  if (has("fever") && run("fever") > 3) F.push(`Fever logged ${run("fever")} days running. A fever that lasts more than 3 days is worth a call to your doctor.`);
  if (has("vomit") && run("vomit") > 2) F.push(`Throwing up ${run("vomit")} days running. Over 2 days is worth a call to your doctor today, sooner if you can't keep fluids down.`);
  if (has("diarr") && run("diarr") > 7) F.push(`Diarrhea ${run("diarr")} days running. Over a week is worth a call to your doctor.`);
  const cg = [...offDays("cough", isoOff(-34))].sort();
  if (has("cough") && cg.length >= 5 && cg[cg.length - 1] >= isoOff(-3) && (new Date(cg[cg.length - 1]) - new Date(cg[0])) / 864e5 >= 21) F.push("Cough on and off for over 3 weeks. That's worth a regular doctor visit.");
  const hd = offDays("head", from30).size;
  if (has("head") && hd >= 15) F.push(`Headache on ${hd} of the last 30 days. Headaches on 15 or more days a month are worth a doctor visit. If you take a painkiller for most of them, say so: using them on 10 to 15 or more days a month can cause rebound headaches.`);
  const dz = offDays("dizzy", from14).size;
  if (has("dizzy") && dz >= 4) F.push(`Dizzy on ${dz} of the last 14 days. Dizzy spells that keep coming back are worth telling your doctor, especially with falls or near-falls.`);
  const all14 = offDays(null, from14).size;
  if (!only && all14 >= 10) F.push(`Felt off on ${all14} of the last 14 days. Feeling off most days for 2 weeks is worth a regular doctor visit, even if each day seems minor.`);
  return F;
}
function lineFor(p, nDays) {
  if (p[0] === "off") return offLine(nDays);
  const sf = isoOff(-nDays + 1), nap = p[0] === "sleep" ? napLine(sf) : "", s = stats(p[0], nDays); if (!s) return nap ? `Sleep: ${nap}.` : "";
  const dl = (d) => new Date(d + "T12:00").toLocaleDateString(undefined, { month: "short", day: "numeric" }); const base = `${s.span} calendar day${s.span === 1 ? "" : "s"}, ${dl(isoOff(-s.span + 1))} to ${dl(today())}, counted from the first log`; /* v328: say what the rate is out of */
  const tms = (n) => `${n} time${n === 1 ? "" : "s"}`;
  const bits = p[0] === "meds" && s.n ? [`logged ${tms(s.n)}, on ${s.days} of ${base}`, `each one is a time I logged taking meds, not a count of doses${s.named ? `; I marked which meds on ${s.named} of ${s.n}` : ""}`] : !s.n ? [`no direct logs over ${base}`] : [`${s.perDay >= 1 ? `about ${s.perDay.toFixed(1)} a day (${s.n} log${s.n === 1 ? "" : "s"} over ${base})` : `logged on ${s.days} of ${base}`}`];
  if (p[0] === "sleep") { const d = durLine(sf); if (d) bits.push(d); }
  if (s.avg != null) { bits.push(`${p[0] === "sleep" ? "how well: " : ""}average ${s.avg.toFixed(1)} of 5 (1 ${p[5][0].toLowerCase()}, 5 ${p[5][4].toLowerCase()})`); if (s.hi) bits.push(`${p[0] === "stress" ? "a lot or more" : (p[5][1] + " or " + p[5][0]).toLowerCase()} ${s.hi} of ${s.rated} times`); if (s.vpain) bits.push(s.vpain); }
  if (s.usual) bits.push(`usually around ${s.usual}`);
  if (s.chk) bits.push(`separately, ${s.chk} daily health check answer${s.chk === 1 ? "" : "s"} saved here by an older version, which may repeat other logs`);
  if (s.missed) bits.push(`${s.missed} day${s.missed === 1 ? "" : "s"} with none logged`);
  if (s.q?.length) bits.push(...s.q);
  if (nap) bits.push(nap);
  const pl = p[5] ? "" : painLink(p[0], nDays); if (pl) bits.push(pl);
  return `${p[2]}: ${bits.join("; ")}.`;
}
function ansLines(nDays) {
  const from = isoOff(-nDays + 1), A = T().ans.filter((a) => a.d >= from), out = [];
  for (const [k, s] of Object.entries(SETS)) {
    const R = s.qs.map(([q, l]) => { const v = A.map((a) => a.a[k + "." + q]).filter((x) => x != null); return v.length ? `${l.replace(/\?$/, "").toLowerCase()} ${v.filter((x) => x === 1).length} of ${v.length}` : ""; }).filter(Boolean);
    if (R.length) out.push(`${s.h.replace(/^About your /, "")[0].toUpperCase() + s.h.replace(/^About your /, "").slice(1)} questions: ${R.join("; ")}.`);
  }
  return out;
}
function lines(from) { // doctor summary
  const nDays = Math.round((new Date(today() + "T00:00") - new Date(from + "T00:00")) / 864e5) + 1;
  const L = all().map((p) => lineFor(p, nDays)).filter(Boolean), sh = sleepHours(nDays), A = ansLines(nDays);
  if (!L.length && !A.length && !H.nightLine?.(nDays)) return [];
  const OF = T().use.off || T().log.some((e) => e.k === "off") ? offFlags(nDays) : [];
  return ["", "Tracked with one-tap logs (self-reported):", ...L.map((x) => "- " + x), ...OF.map((x) => "- Noted: " + x.split(". ")[0] + "."), ...(sh ? [`- ${bedLine(sh)}.`] : []), ...(H.nightLine?.(nDays) ? ["- " + H.nightLine(nDays)] : []), ...A.map((x) => "- " + x)];
}

// ---- Trackers screen ----
let recL = [], addOpen = false, fixOpen = false;
function view() {
  const t = T(), sh = sleepHours(14);
  const chip = (id, v, l) => `<button role="radio" aria-checked="${v}" data-tset="${id}">${l}</button>`;
  const head = `<section class="list-h"><div><p class="eyebrow">Health</p><h1>Trackers</h1><p class="muted">One tap when you get in bed, eat, take meds, or hit the bathroom. Add yes/no questions when pain or energy is off. Over a couple of weeks, patterns show up. Everything stays on this phone.</p></div></section>
    <div class="fld"><span>Trackers</span><div class="chips" role="radiogroup" aria-label="Trackers">${chip("on", !!t.on, "On")}${chip("off", !t.on, "Off")}</div></div>`;
  if (!t.on) return head + `<p class="muted sm">Off. Nothing is tracked and nothing shows up anywhere else.${t.log.length ? ` Your ${t.log.length} earlier logs are kept until you delete them.` : ""}</p>${t.log.length ? `<button class="btn ghost sm" id="trk-del">Delete tracker data</button>` : ""}`;
  const U = used(), recent = recL = [...t.log.slice(-8).reverse(), ...t.log.slice(0, -8).filter((e) => e.k === "sleep" && !okAt(e.at)).slice(-12)]; /* damaged sleep times stay in reach however many logs come after */
  return head + `
    ${U.length ? `<details class="wit trk-wit"><summary>What the buttons mean</summary><div class="wit-b">${witTop}${legend(U)}</div></details>` : ""}
    <section class="pn-wrap"><h2>What to track</h2><p class="muted sm">Pick only what helps. Fewer is better. Felt off is for sick days, headaches, nausea, and other small stuff; a check-in that says sick or dizzy logs it for you. Move and Tidy also log themselves when you check off a walk, exercise, or chore on your list, a routine like the 10-minute reset, or a set on the Exercise screen.</p>
      <div class="trk-pick">${all().map((p) => `<button class="trk-b sm" aria-pressed="${!!t.use[p[0]]}" data-tuse="${esc(p[0])}"><svg viewBox="0 0 24 24" aria-hidden="true">${I[p[0]] || I.dot}</svg><span>${esc(p[1])}</span></button>`).join("")}<button class="trk-b sm add" id="trk-add" aria-expanded="${addOpen}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg><span>Your own</span></button></div>
      ${addOpen ? `<form class="mic-row trk-addf" id="trk-addf"><input id="trk-name" maxlength="20" placeholder="Like: Headache, Spasm, Pregabalin" autocomplete="off"><button class="btn primary">Add</button></form>` : ""}
    </section>
    ${U.length ? `<section class="pn-wrap"><h2>Log it</h2>${row()}</section>
    <details class="fold trk-fixf"${fixOpen ? " open" : ""}><summary><b>Fix today's counts</b><span class="muted sm">Counted something by accident? Take it off here.</span></summary><ul class="trk-fix">${U.map((p) => `<li><span>${esc(p[1])}</span><b data-tfix-n="${esc(p[0])}">${cnt(p[0])}</b><button type="button" class="btn ghost" data-tfix="${esc(p[0])}" data-by="-1"${cnt(p[0]) ? "" : " disabled"} aria-label="One fewer ${esc(p[1])} today">−</button>${p[5] ? "" : `<button type="button" class="btn ghost" data-tfix="${esc(p[0])}" data-by="1" aria-label="One more ${esc(p[1])} today">+</button>`}</li>`).join("")}</ul></details>` : ""}
    <div class="fld"><span>Show Quick log on Today</span><div class="chips" role="radiogroup" aria-label="Show on Today">${chip("today1", !!t.today, "Yes")}${chip("today0", !t.today, "No")}</div></div>
    <div class="fld"><span>Yes/no questions after a rough check-in</span><div class="chips" role="radiogroup" aria-label="Yes/no questions">${chip("ask1", !!t.ask, "Yes")}${chip("ask0", !t.ask, "No")}</div></div>
    ${U.some((p) => p[4]) ? `<section class="pn-wrap"><h2>Link to your list</h2><p class="muted sm">Adds a daily task. Checking it off logs the tracker, and logging the tracker checks it off.</p><div class="cta-row">${U.filter((p) => p[4]).map((p) => H.taskFor("trk:" + p[0]) ? `<span class="muted sm">${esc(p[4])}: on your list</span>` : `<button class="btn ghost sm" data-tlink="${esc(p[0])}">Add "${esc(p[4])}"</button>`).join("")}</div></section>` : ""}
    <section class="fx-sec"><h2>Patterns, last 14 days</h2>${(() => { const L = [...all().map((p) => lineFor(p, 14)), H.nightLine?.(14) || ""].filter(Boolean), A = ansLines(14); return L.length || A.length || sh ? `<ul class="hx-pat">${L.map((x) => `<li>${esc(x)}</li>`).join("")}${sh ? `<li>${esc(bedLine(sh))}.</li>` : ""}${A.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>${(() => { const F = offFlags(30); return F.length ? `<div class="trk-worth"><h3>Worth mentioning</h3><ul class="hx-pat">${F.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>` : ""; })()}<p class="muted fine">From your own taps. A hint worth mentioning to your doctor, not proof. These also go in the doctor summary.</p>` : `<p class="muted sm">Nothing yet. Tap a few logs and check back in a few days.</p>`; })()}</section>
    ${recent.length ? `<section class="fx-sec"><h2>Recent</h2><ul class="trk-recent">${recent.map((e, ri) => { const p = def(e.k), at = okAt(e.at); return `<li>${e.pic && window.NMPic ? window.NMPic.thumb(e.pic, "Felt off " + (e.d === today() ? "today" : e.d), e.par, "", "off") : ""}<span><b>${esc(p ? p[2] : e.k)}</b> <span class="muted sm">${!at ? `${esc(okDay(e.d) ? e.d : "day unknown")} · time damaged, so it can only be deleted` : e.k === "sleep" && e.d !== dOf(e.at) ? `ended ${esc(e.d)} · logged ${esc(dOf(e.at) === today() ? "today" : dOf(e.at))}` : esc(e.d === today() ? "Today" : e.d)} ${at ? esc(tm(e.at)) : ""}${e.nap ? " · nap" : ""}${okDur(e.dur) ? ` · ${durTxt(e.dur)}${e.dur ? " (your estimate)" : ""}` : ""}${e.k === "sleep" && okW(e.w) ? ` · woke up around ${esc(wTxt(e.w))}` : ""}${e.auto === "dc" && e.k !== "mood" ? " · from a health check answer" : e.auto ? " · auto" : ""}${medNames(e) ? ` · ${esc(medNames(e))}` : ""}${e.k === "off" && e.s?.length ? ` · ${esc(e.s.map((k) => OL[k]?.toLowerCase() || k).join(", "))}` : ""}${e.k === "off" && e.sev ? ` · ${SEV[e.sev - 1].toLowerCase()}` : ""}${p?.[5]?.[e.v - 1] ? ` · ${+e.v} ${esc(p[5][e.v - 1].toLowerCase())}` : ""}${Object.entries(e.a || {}).filter(([, v]) => v != null).map(([q, v]) => ` · ${esc((p?.[3].find((x) => x[0] === q)?.[1] || q).replace(/\?$/, "").toLowerCase())}: ${v ? "yes" : "no"}`).join("")}</span></span>${e.k === "sleep" && at ? `<button type="button" class="btn ghost sm" data-tsl="${+e.at}" aria-label="Change this sleep log">Change</button>` : ""}<button class="icon-btn" data-tdel="${ri}" aria-label="Delete this log">&times;</button></li>`; }).join("")}</ul></section>` : ""}
    <button class="btn ghost sm" id="trk-del">Delete tracker data</button>`;
}
function bView(m) {
  const t = T(); bind(m);
  $$("[data-tset]", m).forEach((b) => b.onclick = () => { const v = b.dataset.tset; t.offerNo = 1; if (v === "on") { t.on = true; if (!used().length) DEF_ON.forEach((k) => t.use[k] = true); } else if (v === "off") { t.on = false; hidePop(); } else if (v.startsWith("today")) t.today = v === "today1"; else if (v.startsWith("ask")) t.ask = v === "ask1"; save(); H.render(); });
  $$("[data-tuse]", m).forEach((b) => b.onclick = () => { const k = b.dataset.tuse; t.use[k] = !t.use[k]; save(); H.render(); });
  const a = $("#trk-add", m); if (a) a.onclick = () => { addOpen = !addOpen; H.render(); if (addOpen) $("#trk-name")?.focus(); };
  const f = $("#trk-addf", m); if (f) f.onsubmit = (e) => { e.preventDefault(); const n = $("#trk-name", m).value.trim(); if (!n) return; const k = "c" + Date.now().toString(36); t.custom.push({ k, name: n.slice(0, 20) }); t.use[k] = true; addOpen = false; save(); H.render(); toast(`Tracking ${n}.`); };
  $$("[data-tlink]", m).forEach((b) => b.onclick = () => { const p = def(b.dataset.tlink); H.addTask({ title: p[4], trk: "trk:" + p[0], rep: 1, cat: "selfcare", mins: 5, eff: 1 }); H.render(); });
  $$("[data-tsl]", m).forEach((b) => b.onclick = () => { const at = +b.dataset.tsl, e = t.log.find((x) => x.k === "sleep" && x.at === at); if (e) sleepForm({ edit: e, back: () => document.querySelector(`[data-tsl="${at}"]`)?.focus({ preventScroll: true }) }); });
  /* by the record itself, not its time: a damaged or shared time can't block the delete or take another log with it */
  $$("[data-tdel]", m).forEach((b) => b.onclick = () => { const i = +b.dataset.tdel, x = recL[i]; if (!x || !t.log.includes(x)) { H.render(); return; } const bk = dropLog(x); if (bk) toast("Deleted. The linked task is back on your List."); if (x.pic && !t.log.some((e) => e.pic === x.pic)) window.NMPic?.del(x.pic); save(); H.render(); ($(`[data-tdel="${Math.min(i, recL.length - 1)}"]`) || $("#trk-del"))?.focus({ preventScroll: true }); });
  const d = $("#trk-del", m); if (d) d.onclick = () => { if (!confirm("Delete all tracker logs and yes/no answers? Your settings stay.")) return; t.log = []; t.ans = []; save(); H.render(); toast("Tracker data deleted."); };
}
function card() {
  const t = T(), n = t.log.filter((e) => enteredOn(e) === today()).length;
  return `<section class="share-box"><div><h2>Trackers</h2><p class="muted sm">${t.on ? `On. ${used().length} tracked${n ? `, ${n} logged today` : ""}.` : "Off. One-tap logs for sleep, meals, meds, and bathroom trips, plus yes/no questions to find what's behind pain or fatigue."}</p></div><button class="btn primary" data-go-trk>${t.on ? "Open" : "Set up"}</button></section>`;
}
function hrow() { // v157: one row inside the Health tab's "Your record" card
  const t = T(), n = t.log.filter((e) => enteredOn(e) === today()).length;
  return `<div class="hb-row"><div><b>Trackers</b><p class="muted sm">${t.on ? `On. ${used().length} tracked${n ? `, ${n} logged today` : ""}.` : "Off right now. Turn on for one-tap logs of sleep, meals, meds, and bathroom trips."}</p></div><button class="btn ghost" data-go-trk>${t.on ? "Open" : "Set up"}</button></div>`;
}
const uses = (k) => on() && !!T().use[k];
return { askDup, foodFor, tieFood, todays, obs, sleepForm, sleepClash, sleepCk, sleepSave, sleepMins, sleepAvg, lowSleep, lowSleepTxt, bedPairs, parseDur, durTxt, uses, log, fromTask, auto, offFrom, offAdd, offUndo, sleepUndo, unauto, unlink, kindOf, todayRow, bind, planCard, bindPlan, view, bView, card, hrow, lines, on, hidePop };
};
