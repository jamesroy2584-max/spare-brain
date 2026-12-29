/* v196: Daily health check, walked through one question per screen.
   Same checks as the Daily Nurse Check guide: meds, food and water, pain, anything new, skin, mood.
   v343: pain and mood answers are new readings and go in those histories. Meds and food answers are a status only.
   Phone-only, like the rest of Health. Not medical advice. */
window.NMDaily = function (H) {
"use strict";
const { $, $$, esc, isoOff, save, toast } = H;
const S = () => H.S();
const log = () => (S().dc ||= []);
const today = () => isoOff(0);
const MAX = 400;
const RE = /\b(daily )?(health|nurse|body) ?check(-| )?(in|up)?\b/i;
const isHc = (t) => !!t && (t.hc === 1 || (RE.test(t.title || "") && !/\bis it\b/i.test(t.title || "")));

const NEW = [["numb", "Numbness or tingling"], ["weak", "Weakness"], ["vision", "Vision change"], ["balance", "Balance worse"], ["bladder", "Bladder or bowel change"], ["fever", "Fever or chills"], ["headache", "Bad headache"], ["other", "Something else new"]];
const NL = Object.fromEntries(NEW);
const NEURO = ["numb", "weak", "vision", "balance", "bladder"];
const MOOD = ["Awful", "Low", "OK", "Good", "Great"];
const SAFE = "Call 911 for sudden weakness or numbness on one side, face drooping, trouble speaking, the worst headache of your life, chest pain, or trouble breathing.";
const STEPS = ["intro", "meds", "food", "pain", "new", "skin", "mood", "done"];
const QN = STEPS.length - 2; // questions, not counting intro and done

let d = null, i = 0, tip = null, from = "health", cur = null, ed = null; // v343: cur = the check just saved, ed = the check being changed
function start(fromView) { from = fromView || "health"; d = { nw: [] }; i = 0; tip = null; cur = ed = null; }
const last = () => log().filter((e) => e.d === today() && e.ln).pop() || null; // only checks that know which pain and mood logs are theirs can be changed
function change(e) { const { d: _d, at: _a, ln: _l, ...a } = e; d = JSON.parse(JSON.stringify(a)); d.nw ||= []; ed = e; cur = null; i = 1; tip = null; H.render(); window.scrollTo(0, 0); }
function back() { // true if handled inside the check
  if (tip) { tip = null; H.render(); return true; }
  if (i > 0 && STEPS[i] !== "done") { i--; H.render(); return true; }
  return false;
}
const next = () => { if (ed && !i) { d = { nw: [] }; ed = null; } /* v343: "Start a new check" after backing out of a change is a new check */ tip = null; i = Math.min(i + 1, STEPS.length - 1); if (STEPS[i] === "done") finish(); H.render(); window.scrollTo(0, 0); };
const ans = (k, v, lbl, cls = "") => `<button type="button" class="btn ${cls || "ghost"} lg dc-a" data-dca="${k}" data-v="${esc(String(v))}"${d && d[k] === v ? ' aria-pressed="true"' : ""}>${esc(lbl)}</button>`;
const tipBox = (html) => `<div class="dc-tip" role="status">${html}</div><div class="dc-nav"><button type="button" class="btn primary lg" data-dcnext>Got it, next</button></div>`;

function head(eyebrow) {
  const n = STEPS[i] === "intro" || STEPS[i] === "done" ? "" : ` · ${i} of ${QN}`;
  return `<div class="dy-top"><button type="button" class="btn ghost sm" data-dcback${i > 0 && STEPS[i] !== "done" ? "" : " hidden"}>← ${i > 0 && STEPS[i] !== "done" ? "Back" : esc(from === "brief" ? "Today" : from === "pet" ? (H.petName && H.petName()) || "Back" : "Health")}</button></div><p class="eyebrow">Daily health check${n}</p>${eyebrow ? `<p class="dy-sec">${esc(eyebrow)}</p>` : ""}`;
}

function view() {
  if (!d) start(from);
  const k = STEPS[i];
  let b = "";
  if (k === "intro") {
    b = `${head()}<h1>Daily health check</h1>
      <p class="lead">About 2 minutes. One question at a time. Tap an answer and it moves on.</p>
      <ol class="dy-ol dc-list"><li><b>Meds</b> taken?</li><li><b>Food and water</b> in?</li><li><b>Pain</b> number</li><li><b>Anything new</b> in your body?</li><li><b>Skin</b> check</li><li><b>Mood</b></li></ol>
      <p class="muted sm">Skip any question. Your answers save with the check. They don't mark meds as taken or check off meds tasks. Compare to your normal, not your best day. Not medical advice.</p>
      ${last() ? `<p role="note"><b>You did this today at ${esc(tmA(last().at))}.</b> Change those answers, or start a new check to add a new pain and mood reading.</p>` : ""}
      <div class="dc-nav">${last() ? `<button type="button" class="btn primary xl" data-dcchg>Change today's answers</button><button type="button" class="btn ghost lg" data-dcnext>Start a new check</button>` : `<button type="button" class="btn primary xl" data-dcnext>Start</button>`}${H.hasTask() ? "" : `<button type="button" class="btn ghost lg" data-dcadd>Add to my list, daily</button>`}</div>`;
  } else if (k === "meds") {
    b = `${head("Meds")}<h1>Taken today's meds?</h1><p class="muted">The ones due by now.</p>
      ${tip === "meds" ? tipBox(`<p><b>Take them now if it's time.</b></p><p>Missed one? Check the label or call your pharmacist. Don't double up unless they say to.</p><button type="button" class="btn ghost" data-dcnow>I took them just now${H.trkOn("meds") ? ", log it" : ""}</button>`)
      : `<div class="dc-ans">${ans("meds", "yes", "Yes, taken", "primary")}${ans("meds", "no", "Not yet")}${ans("meds", "none", "No meds today")}</div>${skip()}`}`;
  } else if (k === "food") {
    b = `${head("Food and water")}<h1>Had a drink and something to eat?</h1><p class="muted">In the last few hours.</p>${H.foodLine?.() || ""}
      ${tip === "food" ? tipBox(`<p><b>${d.food === "drink" ? "Grab a small snack." : d.food === "food" ? "Grab a glass of water." : "Grab a glass of water and a small snack."}</b> Crackers, fruit, toast, anything easy.</p><p class="muted sm">Dark pee means drink more.</p>`)
      : `<div class="dc-ans">${ans("food", "both", "Both", "primary")}${ans("food", "drink", "Just a drink")}${ans("food", "food", "Just food")}${ans("food", "neither", "Neither yet")}</div>${skip()}`}`;
  } else if (k === "pain") {
    if (d.pain == null || d.pchg) b = `${head("Pain")}<h1>Pain right now, 0 to 10?</h1><p class="muted">Pick by what it stops you doing. Tap a row.</p>${H.painScale(d.pain, "dcp", "Pain right now, 0 to 10")}${skip()}`;
    else b = `${head("Pain")}<h1>Pain: ${esc(d.pain)}</h1><p class="muted">${esc(H.painWord(d.pain))} <button type="button" class="linkish" data-dcpchg>Change</button></p>
      ${d.pain > 0 ? `<h2 class="dc-h2">Compared to your normal?</h2><div class="dc-ans">${ans("usual", "same", "About usual", "primary")}${ans("usual", "worse", "Worse than usual")}${ans("usual", "better", "Better than usual")}</div>${skip()}` : `<div class="dc-nav"><button type="button" class="btn primary lg" data-dcnext>Next</button></div>`}`;
  } else if (k === "new") {
    b = `${head("Anything new")}<h1>Anything new or worse in your body?</h1><p class="muted">Since yesterday. Tap any, then Next.</p>
      <div class="chips dc-chips">${NEW.map(([x, l]) => `<button type="button" aria-pressed="${d.nw.includes(x)}" data-dcnew="${x}">${esc(l)}</button>`).join("")}</div>
      <p class="dc-911 sm"><b>Sudden or severe?</b> Weakness or numbness on one side, face drooping, trouble speaking, the worst headache of your life, chest pain, or trouble breathing: call 911. <a class="btn sos sm" href="tel:911">Call 911</a></p>
      <div class="dc-nav"><button type="button" class="btn primary lg" data-dcnext>${d.nw.length ? "Next" : "Nothing new, next"}</button></div>`;
  } else if (k === "skin") {
    b = `${head("Skin")}<h1>Any red spot that stays red?</h1><p class="muted">Press it with a finger. Look where you sit or lie the most: tailbone, hips, heels.</p>
      ${tip === "skin" ? tipBox(`<p><b>Take the pressure off it.</b> Shift position more often, use a cushion, and keep the skin clean and dry.</p><p>Doesn't fade in a day or two, opens up, or looks infected: tell your doctor.</p>`)
      : `<div class="dc-ans">${ans("skin", "ok", "No, skin's fine", "primary")}${ans("skin", "red", "Yes, there's a spot")}${ans("skin", "skip", "Can't check today")}</div>`}`;
  } else if (k === "mood") {
    b = `${head("Mood")}<h1>How are your mood and thinking today?</h1><p class="muted">Mood, fog, worry. Rough guess is fine.</p>
      <div class="trk-sc dc-mood" role="radiogroup" aria-label="Mood, 1 to 5">${MOOD.map((l, j) => `<button type="button" role="radio" aria-checked="${d.mood === j + 1}" data-dcmood="${j + 1}" class="tv" style="--tv:${j}"><b>${j + 1}</b><span>${esc(l)}</span></button>`).join("")}</div>${skip()}`;
  } else b = done();
  return `<section class="fx-day dc">${b}</section>`;
}
const skip = () => `<p class="dc-skip"><button type="button" class="linkish" data-dcnext>${ed ? "Leave this one as it is" : "Skip this one"}</button></p>`;

const MEDW = { yes: "taken", no: "not yet", none: "none today" }, FOODW = { both: "both in", drink: "drink, no food yet", food: "food, no drink yet", neither: "not yet" }, USUALW = { same: "about usual", worse: "worse than usual", better: "better than usual" }, SKINW = { ok: "fine", red: "a red spot", skip: "not checked" };
function sumL(d) {
  const L = [], nw = d.nw || [];
  if (d.meds) L.push(["Meds", MEDW[d.meds]]);
  if (d.food) L.push(["Food and water", FOODW[d.food]]);
  if (d.pain != null) L.push(["Pain", `${esc(d.pain)}${d.usual ? ", " + USUALW[d.usual] : ""}`]);
  L.push(["Anything new", nw.length ? nw.map((x) => (NL[x] || String(x)).toLowerCase()).join(", ") : "nothing new"]);
  if (d.skin) L.push(["Skin", SKINW[d.skin]]);
  if (d.mood) L.push(["Mood", MOOD[d.mood - 1].toLowerCase()]);
  return L;
}
// v197: history for How you've been. Latest check per day.
const perDay = (f) => { const m = {}; days(f).forEach((e) => { m[e.d] = e; }); return Object.values(m).sort((a, b) => a.d < b.d ? -1 : 1); };
const fmtD = (iso) => new Date(iso + "T12:00").toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
function hist() {
  const D = perDay(isoOff(-29)), last = perDay().slice(-10).reverse(), did = D.some((e) => e.d === today());
  const flag = (e) => [(e.nw || []).length ? "New: " + e.nw.map((x) => (NL[x] || String(x)).toLowerCase()).join(", ") : "", e.skin === "red" ? "red skin spot" : "", e.usual === "worse" ? "pain worse than usual" : ""].filter(Boolean).join("; ");
  const line = (e) => [e.meds ? "meds " + MEDW[e.meds] : "", e.food ? { both: "ate and drank", drink: "drink only", food: "food only", neither: "no food or drink yet" }[e.food] : "", e.pain != null ? "pain " + e.pain : "", e.skin && e.skin !== "red" ? "skin " + SKINW[e.skin] : "", e.mood ? "mood " + (MOOD[e.mood - 1] || String(e.mood)).toLowerCase() : ""].filter(Boolean).join(" · ");
  return `<section class="fx-sec dc-hx"><h2>Daily health checks</h2>
    ${last.length ? `<p class="muted sm">Done on ${D.length} of the last 30 days. Missed days are fine; this is just a record.</p>
    <ul class="hx-list">${last.map((e) => `<li><b>${esc(fmtD(e.d))}</b><span>${esc(line(e) || "answered, mostly skipped")}</span>${flag(e) ? `<em>${esc(flag(e))}</em>` : ""}</li>`).join("")}</ul>`
    : `<p class="muted sm">Two minutes, one question at a time. Your answers show up here.</p>`}
    ${did ? "" : `<div class="cta-row"><button class="btn ghost" data-dc>${last.length ? "Do today's check" : "Start one"}</button></div>`}</section>`;
}
function lines(f) {
  const D = perDay(f); if (!D.length) return [];
  const c = (fn) => D.filter(fn).length, F = D.filter((e) => (e.nw || []).length || e.skin === "red");
  const pl = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`, mn = c((e) => e.meds === "no"), my = c((e) => e.meds === "yes"), pw = c((e) => e.usual === "worse");
  return [`Daily health check: done on ${pl(D.length, "day")}.${my ? ` Answered "meds taken" on ${pl(my, "day")} (an answer, not a dose log).` : ""}${mn ? ` Meds not yet taken at check time on ${pl(mn, "day")}.` : ""}${pw ? ` Pain worse than usual on ${pl(pw, "day")}.` : ""}`,
    ...(F.length ? ["New or worse things I flagged:", ...F.slice(-12).map((e) => `- ${e.d}: ${[...(e.nw || []).map((x) => (NL[x] || String(x)).toLowerCase()), e.skin === "red" ? "red skin spot" : ""].filter(Boolean).join(", ")}`)] : [])];
}

function done() {
  const A = [], nw = d.nw, worse = d.usual === "worse", L = sumL(d);
  if (nw.includes("fever")) A.push(`<button class="btn primary" data-go-sf="sick">Feeling sick check</button>`);
  if (nw.some((x) => NEURO.includes(x)) && H.meOn("ms")) A.push(`<button class="btn ${A.length ? "ghost" : "primary"}" data-guide="msrelapse">Flare or relapse?</button>`);
  if (worse || (d.pain != null && d.pain >= 6)) A.push(`<button class="btn ${A.length ? "ghost" : "primary"}" data-go-pf>Pain finder</button>`);
  if (H.wtDue?.()) A.push(`<button class="btn ${A.length ? "ghost" : "primary"}" data-food-wt>Weight log</button>`);
  if (d.mood && d.mood <= 2) A.push(`<a class="btn ${A.length ? "ghost" : "primary"}" href="#breathe" data-clk="breathe">Breathe with me</a>`);
  const call = nw.length ? `<div class="dc-tip warn"><p><b>New or clearly worse for 24 hours or more?</b> Call your doctor today. If you have a fever or burning when you pee, say so; infections can make old symptoms flare.</p><p class="sm">${esc(SAFE)}</p></div>` : "";
  const fix = d.mood && d.mood <= 2 ? `<p><b>One small fix:</b> rest 15 minutes, eat something, breathe, or text someone. Pick one, not all.</p>` : "";
  const saved = [d.pain != null && "pain", d.mood && H.trkOn("mood") && "mood"].filter(Boolean);
  return `${head()}<h1>Done.</h1><p class="lead">${nw.length || worse ? "Thanks. A couple of things worth a look below." : "That's today's check. Nice work."}</p>
    <ul class="dc-sum">${L.map(([a, b]) => `<li><b>${esc(a)}</b> ${esc(b)}</li>`).join("")}</ul>
    ${call}${fix}${logRows()}
    ${A.length ? `<div class="cta-row">${A.join("")}</div>` : ""}
    <p class="muted sm">${saved.length ? `Also in your ${saved.join(" and ")} history. ` : ""}Same time tomorrow works best. Not medical advice.</p>
    <div class="dc-nav"><button type="button" class="btn primary lg" data-dcend>${from === "pet" ? `Back to ${esc((H.petName && H.petName()) || "your helper bot")} to check it off` : `Back to ${from === "brief" ? "Today" : from === "hx" ? "history" : "Health"}`}</button>${H.hasTask() ? "" : `<button type="button" class="btn ghost lg" data-dcadd>Add to my list, daily</button>`}</div>
    ${cur ? `<div class="cta-row"><button type="button" class="btn ghost" data-dcchg>Change answers</button><button type="button" class="btn ghost" data-dcundo>Undo this check</button></div>` : ""}`;
}
/* v343: an answer is a status. It never adds a meds, water, or food log and never checks off a meds task. These rows show what's already
   recorded and let you log a new one on purpose, with Quick log's own choices and Cancel. */
const tmA = (at) => new Date(at).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
function logRows() {
  const K = [d.meds === "yes" && ["meds", "Meds"], (d.food === "both" || d.food === "drink") && ["water", "Water"], (d.food === "both" || d.food === "food") && ["eat", "Ate"]].filter((x) => x && H.trkOn(x[0])); if (!K.length) return "";
  return `<section class="dc-logs"><h2 class="dc-h2">Quick log</h2><p class="muted sm">Your answers are saved. They don't add anything here. If something is missing, log it.</p>${K.map(([k, l]) => { const L = H.trkToday(k); return `<div class="trk-q"><span><b>${l}</b><br><span class="sm muted">${L.length ? `Already recorded today: ${esc(L.slice(-4).join(", "))}` : "Nothing recorded today"}</span></span><button type="button" class="btn ghost" data-dclog="${k}" aria-label="${L.length ? `Log another: ${l}` : `Log it now: ${l}`}">${L.length ? "Log another" : "Log it now"}</button></div>`; }).join("")}</section>`;
}
/* The pain, mood, and fever logs a check wrote. ln keeps their ids so changing or undoing the check touches only those. */
function sync(e, was) {
  const N = e.ln ||= {}, P = (S().pc || []).find((x) => N.pc && x.at === N.pc), M = (S().trk?.log || []).find((x) => N.md && x.k === "mood" && x.at === N.md);
  if (e.pain != null) { if (P) { if (P.p === was?.pain) P.p = e.pain; } else if (!N.pc || e.pain !== was?.pain) N.pc = H.painAdd(e.pain)?.at; }
  if (e.mood) { if (M) { if (M.v === was?.mood) M.v = e.mood; } else if (!N.md || e.mood !== was?.mood) N.md = H.trkObs("mood", e.mood)?.at; }
  const f = (e.nw || []).includes("fever"); if (f && !N.off) N.off = H.offLog(["fever"]); else if (!f && N.off) { H.offUndo(N.off); delete N.off; }
}
async function undoCheck() {
  const e = cur; if (!e || !await H.confirmBox("Undo this check? The pain and mood it added go too. Anything you logged yourself stays.", "Undo it", "Keep it")) return;
  const L = log(), j = L.indexOf(e), N = e.ln || {}, pc = S().pc || [], tl = S().trk?.log || []; if (j >= 0) L.splice(j, 1);
  const a = pc.findIndex((x) => N.pc && x.at === N.pc && x.p === e.pain); if (a >= 0) pc.splice(a, 1);
  const b = tl.findIndex((x) => N.md && x.k === "mood" && x.at === N.md && x.v === e.mood); if (b >= 0) tl.splice(b, 1);
  if (N.off) H.offUndo(N.off); if (N.tk) H.undoTask(N.tk[0], N.tk[1]);
  save(); d = null; cur = null; H.exit(from); toast("Undone. That check is gone.");
}

function finish() {
  if (d.saved) return; d.saved = true;
  const a = { ...d }, L = log(); delete a.saved; delete a.pchg;
  if (ed && L.includes(ed)) { const was = { ...ed }; Object.keys(ed).forEach((k) => { if (!/^(d|at|ln)$/.test(k)) delete ed[k]; }); Object.assign(ed, a); sync(ed, was); cur = ed; }
  else { const e = { d: today(), at: Date.now(), ...a, ln: {} }; L.push(e); if (L.length > MAX) L.splice(0, L.length - MAX); sync(e); const t = H.taskDone(); if (t) e.ln.tk = t; cur = e; }
  ed = null; save();
}

function bind(m) {
  $$("[data-dcback]", m).forEach((b) => b.onclick = () => { if (!back()) H.exit(from); });
  $$("[data-dcnext]", m).forEach((b) => b.onclick = next);
  $$("[data-dcend]", m).forEach((b) => b.onclick = () => { d = null; H.exit(from); });
  $$("[data-dcchg]", m).forEach((b) => b.onclick = () => { const e = cur || last(); if (e) change(e); });
  $$("[data-dcundo]", m).forEach((b) => b.onclick = undoCheck);
  $$("[data-dclog]", m).forEach((b) => b.onclick = () => H.trkLog(b.dataset.dclog));
  $$("[data-dcnow]", m).forEach((b) => b.onclick = () => { d.meds = "yes"; next(); if (H.trkOn("meds")) H.trkLog("meds"); }); // you said you took them now: that's a new event
  $$("[data-dcadd]", m).forEach((b) => b.onclick = () => { H.addTask(); H.render(); });
  $$("[data-dca]", m).forEach((b) => b.onclick = () => {
    const k = b.dataset.dca, v = b.dataset.v; d[k] = v;
    if ((k === "meds" && v === "no") || (k === "food" && v !== "both") || (k === "skin" && v === "red")) { if (tip !== k) { tip = k; H.render(); return; } }
    next();
  });
  H.bindPain(m, "dcp", () => d.pain, (v) => { if (v != null) { d.pain = v; d.usual = undefined; } d.pchg = false; /* v343: tapping the number you already had keeps it */ H.render(); window.scrollTo(0, 0); });
  $$("[data-dcpchg]", m).forEach((b) => b.onclick = () => { d.pchg = true; H.render(); });
  $$("[data-dcnew]", m).forEach((b) => b.onclick = () => {
    const x = b.dataset.dcnew, j = d.nw.indexOf(x); if (j >= 0) d.nw.splice(j, 1); else d.nw.push(x);
    b.setAttribute("aria-pressed", j < 0); const n = $("[data-dcnext]", m); if (n) n.textContent = d.nw.length ? "Next" : "Nothing new, next";
  });
  $$("[data-dcmood]", m).forEach((b) => b.onclick = () => { d.mood = +b.dataset.dcmood; next(); });
}

const row = () => `<div class="hb-row"><div><b>Daily health check</b><p class="muted sm">About 2 minutes. One question at a time about meds, food, pain, skin, mood, and anything new.</p></div><button class="btn ghost" data-dc>Start</button></div>`;
const days = (f) => log().filter((e) => !f || e.d >= f);
return { view, bind, start, back, row, isHc, days, RE, hist, lines };
};
