(() => {
"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const DAY = 864e5;
const KEY = "nextmove";
const GUIDES = window.GUIDES;
GUIDES.forEach((g) => { if (!g.cheese && g.shortcut) g.cheese = g.shortcut; });
const CATS = Object.assign(Object.create(null), window.CATS), IDEAS = window.IDEAS, KEYWORDS = window.KEYWORDS;
const TIMES = [[15, "15 min"], [30, "30 min"], [60, "1 hr"], [120, "2 hr"], [999, "All day"]];
const ENERGY = [[1, "Low"], [2, "OK"], [3, "High"]];
const LONG = 1440, MINS = [5, 15, 30, 60, 120, LONG], QMINS = MINS.slice(0, -1); // LONG = "1 day+": a project that takes more than one sitting. Not a due date.
const IMP = [[1, "Low"], [2, "Medium"], [3, "High"]];
const EFF = [[1, "Easy"], [2, "Medium"], [3, "Hard"]];
const fmtMins = (m) => (+m === LONG ? "1 day+" : m >= 60 ? (m % 60 ? `${Math.floor(m / 60)} hr ${m % 60} min` : `${m / 60} hr`) : `${m} min`);

/* ---------- state ---------- */
const fresh = () => ({ tasks: [], ctx: { time: 30, energy: 2, cat: "any", loc: null, est: ["time", "energy"] }, started: false, sitrep: null, lastSitrep: null });
const NM_OLD = !!(store.get(KEY, null) || store.get("wdidn", null));
let S = store.get(KEY, null) || store.get("wdidn", null) || fresh();
if (!NM_OLD) S.newU = 1;
/* v345: if the save itself, or one part of it, can't be read, keep a full copy, set that part aside, and open anyway. Nothing is thrown away without the copy. */
let dmgNote = null, erased = false;
const soon = (p) => Promise.race([p, new Promise((r) => setTimeout(() => r(null), 8000))]); // a photo store that never answers counts as not working
/* Second half of Erase everything: photos and safety copies. A window covers the app until it's done, and says so if it didn't work. */
async function eraseRest() {
  let d = $("#erasing"); if (!d) { d = document.createElement("dialog"); d.id = "erasing"; d.className = "mini"; d.setAttribute("aria-labelledby", "er-msg"); d.innerHTML = '<p id="er-msg" role="status"></p><div class="cf-b" hidden><button type="button" class="btn ghost" id="er-x">Close</button><button type="button" class="btn primary" id="er-go">Try again</button></div>'; d.oncancel = (e) => e.preventDefault(); document.body.append(d); $("#er-x", d).onclick = () => d.close(); d.onclose = () => { if ($(".cf-b", d).hidden) { d.showModal(); return; } store.del("nm_erase"); location.reload(); }; $("#er-go", d).onclick = eraseRest; }
  $("#er-msg", d).textContent = "Erasing..."; $(".cf-b", d).hidden = true; if (!d.open) d.showModal();
  if (await soon(photos.clear())) { store.del("nm_erase"); location.reload(); return; }
  $("#er-msg", d).textContent = "Your lists and records were erased, but photos and an older copy may still be on this phone. Try again, or clear this site's data in your browser settings."; $(".cf-b", d).hidden = false; $("#er-go", d).focus();
}
if (store.raw("nm_erase")) { erased = true; eraseRest(); } // the app closed before Erase finished
{ const raw = store.raw(KEY), lost = raw != null && (!S || typeof S !== "object" || Array.isArray(S) || store.get(KEY, undefined) === undefined);
  if (lost) S = fresh(); const parts = lost ? [] : NMGuard.boot(S);
  if (lost || parts.length) { dmgNote = lost ? "What was saved on this phone couldn't be read, so the app started empty." : `Part of what was saved was damaged and was set aside so the app could open: ${[...new Set(parts)].join(", ")}. Everything else is here.`; 
    /* The copy comes first. If it can't be written right away, nothing is saved over the old data until it can. */
    const e = store.get("nextmove_dmg", null), sync = store.set("nextmove_dmg", e && e !== raw ? `${e}\n\n${raw}` : raw) === "ok"; if (!sync) { if (e) store.set("nextmove_dmg", e); else store.del("nextmove_dmg"); store.hold(KEY); }
    S.dmg = { at: Date.now(), ok: sync }; }
  if (dmgNote || store.raw("nextmove_dmg")) (async () => { const had = await soon(photos.get("_damaged")), now = store.get("nextmove_dmg", null), L = [had, now, store.held(KEY) ? raw : null].filter(Boolean), all = L.filter((x, i) => !L.some((y, k) => k !== i && y.includes(x) && (y !== x || k < i))).join("\n\n");
    if (erased) return false; if (await soon(photos.set("_damaged", all)) && (await soon(photos.get("_damaged"))) === all) { store.del("nextmove_dmg"); return true; } return !store.held(KEY); })().then((ok) => { if (erased) return; S.dmg = { at: S.dmg?.at || Date.now(), ok }; if (ok) store.release(KEY); save(); if (!dmgNote) return; if (!ok) { holdNote(); if (view === "more") render(); return; }
    toast(`${dmgNote} A full copy of the old data is in Settings, under your backup.`); if (view === "more") render(); }); }
/* Stays on every screen while nothing can be saved, so new entries aren't lost without a word. */
function holdNote() {
  let n = $("#hold-note"); if (!store.held(KEY)) { n?.remove(); return; } if (n) return;
  n = document.createElement("div"); n.id = "hold-note"; n.className = "note"; n.setAttribute("role", "status");
  n.innerHTML = '<b>New changes aren\'t being saved.</b> <span></span> This phone has no room for a safety copy, so the old data was left as it is. Save the old data as a file, and saving starts again. <button type="button" class="btn ghost sm">Save the damaged copy as a file</button>';
  $("span", n).textContent = dmgNote || ""; $("button", n).onclick = dmgFile; $("#preview-note").after(n);
}
async function dmgFile() {
  const held = store.held(KEY), v = [...new Set([await soon(photos.get("_damaged")), store.get("nextmove_dmg", null), held ? store.raw(KEY) : null])].filter(Boolean).join("\n\n");
  if (!v) { delete S.dmg; save(); render(); toast("That copy isn't on this phone anymore."); return; }
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([v], { type: "text/plain" })); a.download = `spare-brain-damaged-copy-${isoOff(0)}.txt`; document.body.appendChild(a); a.click(); a.remove();
  if (!held) { toast("Copy sent to your downloads."); return; }
  if (!(await confirmBox("Did the file save? Check your downloads first. After you tap Yes, the app saves over the old data.", "Yes, I have the file", "Not yet"))) return;
  store.release(KEY); save(); holdNote(); render(); toast("New changes are being saved again.");
}
S.ctx ||= { time: 30, energy: 2, cat: "any", est: ["time", "energy"] }; /* v317: est = values nobody reported, so wording says they are a guess */
S.tasks.forEach((t) => { if (!Array.isArray(t.log)) t.log = []; t.where ||= "any"; });
/* v344: Your own List categories live in S.cats as { id, n: name, c: color number }. CATS is the lookup: the 8 built-in ones, then these. A damaged entry is skipped, never deleted. */
const CAT_COL = ["#E58FD0", "#7FA6FF", "#F2A65A", "#6FD0C0", "#C7B3FF", "#D7C95A", "#FF9A9A", "#9CCB6B"];
const catMine = (id) => typeof id === "string" && !(id in window.CATS) && id in CATS;
const catList = () => (Array.isArray(S.cats) ? S.cats : []).filter((c) => c && typeof c === "object" && /^c_[a-z0-9]{1,40}$/.test(c.id) && typeof c.n === "string" && c.n.trim());
function catSync() {
  Object.keys(CATS).forEach((k) => { if (!Object.hasOwn(window.CATS, k)) delete CATS[k]; });
  catList().forEach((c) => { CATS[c.id] = { label: c.n.trim().slice(0, 40), color: CAT_COL[c.c] || CAT_COL[0] }; });
  if (S.ctx.cat && S.ctx.cat !== "any" && !CATS[S.ctx.cat]) S.ctx.cat = "any";
}
catSync();
const txt = (v) => typeof v === "string" ? v.trim() : "";
const save = () => { PICQ.watch(); return store.set(KEY, S); }; // v302: returns "ok", "temp" (kept only until the app closes), or "fail"
/* Photo files are shared: Do again copies a task with the same picture. So nothing deletes a task's file directly. A key is put on a
   waiting list (kept beside the photos as "_pend", never in a backup) and its file goes only when no one needs it: not the entries in use,
   not the copy saved on this phone (so a failed save keeps the old picture), not an open or held edit, not the copy from before a restore.
   Only keys put on the list are ever looked at, so older leftovers are never guessed at. */
const PICQ = (() => {
  const q = new Set(), held = new Set(), bare = (o) => { const { pm, ...r } = o || {}; return JSON.stringify(r); }; // pm: marks are filed under the key, that isn't a use
  const text = (raw) => { if (!raw) return ""; try { return bare(JSON.parse(raw)); } catch (_) { return raw; } };
  const has = (t, k) => t.includes(JSON.stringify(k));
  const mine = () => new Set(S.tasks.flatMap((t) => [t?.photo?.kind === "idb" && t.photo.key, t?.dpic]).filter((k) => k && typeof k === "string"));
  let was = null, ready = null, run = Promise.resolve();
  const load = () => ready ||= photos.get("_pend").then((v) => { if (Array.isArray(v)) v.forEach((k) => typeof k === "string" && q.add(k)); }, () => {});
  const put = () => q.size ? photos.set("_pend", [...q]) : photos.del("_pend");
  const add = async (...ks) => { ks = ks.filter(Boolean); if (!ks.length) return; ks.forEach((k) => q.add(k)); await load(); await put(); };
  const sweep = () => run = run.then(async () => {
    await load(); if (!q.size) return 0; let bad = 0;
    const prev = text(store.raw("nextmove_prev")) + text(await photos.get("_prev"));
    for (const k of [...q]) {
      const now = has(bare(S), k), kept = !store.persistent ? now : has(text(store.raw(KEY)), k);
      if (now && kept) { q.delete(k); held.delete(k); continue; } // someone uses it, and that's saved
      if (now || kept || held.has(k) || has(prev, k) || (ed.open && E && has(JSON.stringify(E), k)) || (edHold && has(JSON.stringify(edHold.E), k))) continue;
      if (await photos.del(k) || !store.persistent) q.delete(k); else bad++;
    }
    await put(); return bad;
  }).catch(() => 1);
  return {
    add, sweep,
    // A task that leaves by any other way (a routine turned off, say) can offer Undo, so its file waits for the next start.
    watch() { const n = mine(); if (was) { const gone = [...was].filter((k) => !n.has(k)); if (gone.length) { gone.forEach((k) => held.add(k)); add(...gone); } } was = n; },
    // Let go of these pictures. Call it any time around the change: a file goes only once the change is saved.
    async drop(...ks) { ks.forEach((k) => held.delete(k)); await add(...ks); ks.forEach((k) => held.delete(k)); if (await sweep()) toast("This phone couldn't delete the photo file yet. Spare Brain tries again next time it opens."); },
    unused: () => { const t = bare(S); return [...q].filter((k) => !has(t, k)); }, ready: load, mine,
  };
})();
PICQ.watch(); setTimeout(() => PICQ.sweep(), 900);
const picsOf = (t) => t ? [t.photo?.kind === "idb" && t.photo.key, t.dpic].filter(Boolean) : [];
S.bak ||= { last: 0, base: Date.now(), snooze: 0, on: true };
const BAK_DAYS = 30;
const bakDue = () => S.bak.on && S.tasks.length > 0 && Date.now() - (S.bak.last || S.bak.base) > BAK_DAYS * 864e5 && Date.now() > (S.bak.snooze || 0);
const bakAgo = () => { if (!S.bak.last) return "never"; const d = Math.floor((Date.now() - S.bak.last) / 864e5); return d === 0 ? "today" : d === 1 ? "yesterday" : `${d} days ago`; };
const sessionSkip = new Set();
if (S.sitrep && Date.now() - (S.sitrep.at || 0) > 3 * 3600e3) S.sitrep = null; // a plan lasts 3 hours, then the next open starts fresh
if (S.ckUndo && S.ckUndo.at !== S.sitrep?.at) delete S.ckUndo; /* Undo for a check-in lasts as long as its plan */
let taskId = null, taskFrom = "list", taskPet = null; // v236: one task screen
let view = "sitrep", guideId = null, guideFrom = "guides", sq = 0, draftSR = null, lastUndo = null, stuckCat = null, stuckSeed = 0, snoozeOpen = false;
if (!store.persistent) $("#preview-note").hidden = false;
/* v302: say so plainly when this phone stops saving. One quiet line, gone after the next save that works. */
let saveBad = false;
window.addEventListener("nm-save", (e) => {
  if (!store.persistent) return; const bad = !e.detail.ok; if (bad === saveBad) return; saveBad = bad;
  let n = $("#save-note");
  if (!n) { n = document.createElement("div"); n.id = "save-note"; n.className = "note"; n.setAttribute("role", "status"); n.innerHTML = 'This phone didn\'t save your last change. It\'s here for now, but could be lost when the app closes. <button type="button" class="btn ghost sm" id="save-note-bak">Make a backup now</button>'; $("#preview-note").after(n); $("#save-note-bak", n).onclick = () => doBackup(); }
  n.hidden = !bad;
});

const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
const today0 = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); };
const isoOff = (days) => { const d = new Date(today0()); d.setDate(d.getDate() + days); /* by calendar day, so 23 and 25 hour days are right */ return d.toLocaleDateString("en-CA"); };
const dueDays = (iso) => { if (!iso) return null; const [y, m, d] = iso.split("-").map(Number); return Math.round((new Date(y, m - 1, d).getTime() - today0()) / DAY); };
const fmtAt = (at) => { if (!at) return ""; const [h, m] = at.split(":").map(Number); if (h === 12 && !m) return "noon"; const x = new Date(2000, 0, 1, h, m); return x.toLocaleTimeString(undefined, { hour: "numeric", minute: m ? "2-digit" : undefined }); };
// minutes from now until today's due time (negative = passed), or null
const atLeft = (t) => { if (!t.at || dueDays(t.due) !== 0) return null; const [h, m] = t.at.split(":").map(Number); const x = new Date(); x.setHours(h, m, 0, 0); return Math.round((x - Date.now()) / 6e4); };
const inMins = (n) => n < 60 ? `${n} min` : n < 120 && n % 60 ? `1 hr ${n % 60} min` : `${Math.round(n / 60)} hr`;
// v335: a saved-for-later entry shows its date plainly, never as due or overdue
const laterDate = (t) => { if (!t.due) return ""; const [y, m, d] = t.due.split("-").map(Number); return "Date set: " + new Date(y, m - 1, d).toLocaleDateString(undefined, { month: "short", day: "numeric" }) + (t.at ? " at " + fmtAt(t.at) : ""); };
const whenLabel = (iso, at) => { const d = dueDays(iso); if (d == null) return ""; const [y, m, dd] = iso.split("-").map(Number), x = new Date(y, m - 1, dd);
  return (d === 1 ? "tomorrow" : d < 7 ? x.toLocaleDateString(undefined, { weekday: "long" }) : x.toLocaleDateString(undefined, { month: "short", day: "numeric" })) + (at ? " at " + fmtAt(at) : ""); };
const dueLabel = (iso, at) => {
  const d = dueDays(iso); if (d == null) return "";
  const T = at ? " at " + fmtAt(at) : "";
  if (d < -1) return `${-d} days overdue`; if (d === -1) return "Overdue since yesterday";
  if (d === 0) { if (at) { const [h, m] = at.split(":").map(Number), x = new Date(); x.setHours(h, m, 0, 0); if (x < Date.now()) return `Was due at ${fmtAt(at)}`; } return "Due today" + T; }
  if (d === 1) return "Due tomorrow" + T;
  const [y, m, dd] = iso.split("-").map(Number);
  if (d < 7) return `Due in ${d} days` + (at ? ", " + fmtAt(at) : "");
  return "Due " + new Date(y, m - 1, dd).toLocaleDateString(undefined, { month: "short", day: "numeric" }) + T;
};
const ageDays = (t) => Math.floor((Date.now() - t.created) / DAY);

/* ---------- scoring ---------- */
const LOCMAP = { home: "home", bed: "home", work: "work", school: "school", car: "out", waiting: "out", out: "out", trapped: "none" };
const WHERE = [["any", "Anywhere"], ["home", "Home"], ["work", "Work"], ["school", "School"], ["out", "Out"]];
function stats(t) {
  const L = t.log || [], m = L.filter((x) => x?.a === "done" && x.mins > 0).map((x) => x.mins);
  return { done: L.filter((x) => x?.a === "done").length, skips: L.filter((x) => x?.a === "skip").length, avg: m.length && +t.mins !== LONG /* time spent on one part says nothing about the whole project */ ? Math.max(1, Math.round(m.reduce((a, b) => a + b, 0) / m.length)) : null };
}
const effMins = (t) => +stats(t).avg || +t.mins || (t.mins == null || +t.mins === 0 ? t.mins : 15); /* v341: a damaged number counts as 15 */
const isLong = (t) => +t.mins === LONG;
const calMins = (t) => isLong(t) ? 30 : effMins(t) || 15; // how long one calendar entry runs
const sessMins = (t) => isLong(t) && S.ctx.time && !(S.ctx.est || []).includes("time") ? Math.min(30, S.ctx.time) : calMins(t); // one timer. A long project never asks for more time than you said you have
const startLbl = (t) => isLong(t) ? `Work on it for ${fmtMins(sessMins(t))}` : `Start a ${fmtMins(sessMins(t))} timer`;
/* Dates on the List. t.ev = this entry was made from a date, so it's an event at a set time: it can't be done early, and once it has passed it isn't "overdue" work.
   commitment = anything linked to Dates that falls today. Low energy or little time doesn't hide it. */
const evLeft = (t) => { const l = atLeft(t); return l == null ? 0 : l; };
/* isEv: made from a date, or your own entry linked to a date with a set time (an appointment). Your own entry with no set time stays a task, so it can be overdue. */
const isEv = (t) => { if (t.ev) return true; const e = t.at && dtOfTask(t); return !!(e && e.at && e.kind !== "other"); };
const evPast = (t) => isEv(t) && !t.done && !!t.due && (dueDays(t.due) < 0 || (dueDays(t.due) === 0 && evLeft(t) < -60));
const commitment = (t) => dueDays(t.due) === 0 && !evPast(t) && !!(t.ev || dtOfTask(t));
const dueL = (t) => { if (!t.due || !isEv(t)) return dueLabel(t.due, t.at); const d = dueDays(t.due), l = atLeft(t);
  if (d < 0) return `Was ${d === -1 ? "yesterday" : dtFmt(t.due)}`; if (l != null && l < 0) return `Was at ${fmtAt(t.at)} today`;
  if (d === 0) return "Today" + (t.at ? " at " + fmtAt(t.at) : ""); return dueLabel(t.due, t.at).replace(/^Due (.)/, (_, c) => c.toUpperCase()); };
const spentL = (t, pre = "") => t.ev && !effMins(t) ? "" : pre + fmtMins(effMins(t)), effL = (t) => t.ev && !+t.mins ? "" : EFF[(t.eff || 2) - 1][1] + " effort"; // a date with no length given doesn't get a made-up one
function score(t, ctx = S.ctx) {
  const why = []; let s = 0, fits = true;
  const st = stats(t), mins = st.avg || t.mins;
  const d = dueDays(t.due);
  const past = evPast(t), com = commitment(t), long = isLong(t);
  if (past) { fits = false; s -= 40; why.push({ k: "due", up: false, txt: d < 0 ? "That day has passed" : `${dueL(t)}` }); }
  else if (d === 0 && isEv(t)) { s += 46; why.push({ k: "due", up: true, txt: "From your Dates: " + dueL(t).replace(/^T/, "t") }); }
  else if (d != null) {
    if (d < 0) { s += 40 + Math.min(-d * 3, 20); why.push({ k: "due", up: true, txt: d === -1 ? "Overdue since yesterday" : `Overdue by ${-d} days` }); }
    else if (d === 0) {
      const left = atLeft(t);
      if (left == null) { s += 36; why.push({ k: "due", up: true, txt: "Due today" }); }
      else if (left < 0) { s += 42; why.push({ k: "due", up: true, txt: `Was due at ${fmtAt(t.at)}` }); }
      else if (left <= 120) { s += 46; why.push({ k: "due", up: true, txt: `Due at ${fmtAt(t.at)}, in ${inMins(left)}` }); }
      else { s += 30; why.push({ k: "due", up: true, txt: `Due today at ${fmtAt(t.at)}` }); }
    }
    else if (d === 1) { s += 30; why.push({ k: "due", up: true, txt: "Due tomorrow" + (t.at ? " at " + fmtAt(t.at) : "") }); }
    else if (d <= 7) { s += 28 - d * 3; why.push({ k: "due", up: true, txt: `Due in ${d} days` }); }
    else s += Math.max(0, 8 - d * 0.25);
  }
  s += [0, 0, 12, 24][t.imp];
  if (t.imp === 3) why.push({ k: "imp", up: true, txt: "You marked it high importance" });
  const age = ageDays(t);
  s += Math.min(age * 1.2, 15);
  if (age >= 7) why.push({ k: "age", up: true, txt: `On your list ${age} days` });
  const took = st.avg ? `usually takes you ${fmtMins(mins)}` : fmtMins(mins);
  const gT = (ctx.est || []).includes("time"), gE = (ctx.est || []).includes("energy");
  if (long) {
    if (ctx.time && ctx.time < 30 && !com) { s -= 45; fits = false; why.push({ k: "time", up: false, txt: gT ? "Long project. Give it at least 30 minutes. You didn't say how much time you have, so I guessed less" : "Long project. Save it for when you have 30 minutes or more" }); }
    else why.push({ k: "time", up: true, txt: "Long project (1 day+). Working on one part counts. You don't have to finish it now" });
  }
  else if (t.ev && !mins) { /* no length given */ }
  else if (com && ctx.time && mins > ctx.time) why.push({ k: "time", up: true, txt: `${st.avg ? "Usually takes you" : "Takes"} ${fmtMins(mins)}. It's in your Dates for today, so it shows even though it's longer than the time you ${gT ? "may have" : "gave"}` });
  else if (ctx.time && mins > ctx.time) { s -= 45; fits = false; why.push({ k: "time", up: false, txt: gT ? `${st.avg ? "Usually takes you" : "Takes"} ${fmtMins(mins)}. You didn't say how much time you have, so I guessed ${ctx.time >= 999 ? "all day" : fmtMins(ctx.time)}` : `${st.avg ? "Usually takes you" : "Takes"} ${fmtMins(mins)}, you have ${ctx.time >= 999 ? "all day" : fmtMins(ctx.time)}` }); }
  else if (mins <= 15) { s += 8; why.push({ k: "time", up: true, txt: `Quick win: ${took}` }); }
  else why.push({ k: "time", up: true, txt: gT ? `Takes ${took}` : `Fits your time (${took})` });
  const here = ctx.loc ? LOCMAP[ctx.loc] : null;
  if (here && t.where && t.where !== "any" && t.where !== here) { s -= 60; fits = false; why.push({ k: "where", up: false, txt: `Needs you at ${(WHERE.find((w) => w[0] === t.where)?.[1] || String(t.where)).toLowerCase()}` }); }
  if (t.care) why.unshift({ k: "care", up: true, txt: t.mine ? `Added by your check-in (${t.careWhy || "how you're doing"}). You changed it, so it stays until you finish or delete it` : `Added by your check-in (${t.careWhy || "how you're doing"}). ${["cool", "meds", "wash", "teeth"].includes(t.care) ? "Stays until you mark it done, or clears by tomorrow" : "Clears when you check in better, or by tomorrow"}` });
  if (st.done >= 2) why.push({ k: "hist", up: true, txt: `You've done this ${st.done} times` });
  /* v338: ctx.pa = pain that lowered the effort level; ctx.fr = the energy you reported (0 = skipped). Say which one did it. */
  const byPain = ctx.pa && !(ctx.fr && t.eff > ctx.fr);
  if (com && t.eff > ctx.energy) why.push({ k: "eff", up: true, txt: "It's in your Dates for today, so it shows even on a low-energy day" });
  else if (t.eff > ctx.energy) { s -= 18 * (t.eff - ctx.energy); fits = false; why.push({ k: "eff", up: false, txt: byPain ? `Lighter tasks suggested because of your pain (${ctx.pa} of 10)${gE ? ". You didn't say your energy" : ""}` : gE ? "May need more energy than you have. You didn't say your energy, so I guessed" : "Needs more energy than you've got right now" }); }
  else if (ctx.energy === 1 && t.eff === 1 && !t.ev) { s += 6; why.push({ k: "eff", up: true, txt: gE ? "Easy effort" : ctx.pa && ctx.fr !== 1 ? "Easy effort, good with high pain" : "Easy on a low-energy day" }); }
  if (ctx.cat && ctx.cat !== "any" && t.cat !== ctx.cat) { s -= 100; fits = false; }
  if (t.rep > 0 && (t.lastDone || 0) >= today0() && (dueDays(t.due) ?? 1) > 0) { s -= 70; why.unshift({ k: "due", up: false, txt: "Already done today. Next one is " + dueLabel(t.due, t.at).replace(/^Due/, "due") }); }
  // Future-dated tasks and repeats already done today can't be done right now.
  const later = (d != null && d > 0) || (t.rep > 0 && (t.lastDone || 0) >= today0() && (dueDays(t.due) ?? 1) > 0);
  if (later) { fits = false; if (!why.some((w) => w.k === "due" && !w.up)) why.unshift({ k: "due", up: false, txt: "Not until " + whenLabel(t.due, t.at) }); }
  // Time of day: a "best time" window, or a repeating task with a set time later today (meds, routines).
  let notNow = false; const w = winOf(t);
  if (!later && w && !inWin(w)) { notNow = true; fits = false; s -= 30; why.unshift({ k: "tod", up: false, txt: `Best ${winLabel(w)}` }); }
  const lf = atLeft(t);
  if (!later && !notNow && t.rep > 0 && lf != null && lf > 90) { notNow = true; fits = false; s -= 30; why.unshift({ k: "tod", up: false, txt: `Not until ${fmtAt(t.at)}` }); }
  if (ctx.loc === "trapped") fits = false;
  return { s: Math.round(s), fits, why, later, notNow };
}
const TOD = [["any", "Any time"], ["am", "Morning"], ["pm", "Afternoon"], ["eve", "Evening"], ["night", "Night"]];
const TODW = { am: [5, 12], pm: [12, 17], eve: [17, 22], night: [20, 26] };
const winOf = (t) => t.win || TODW[t.tod] || null;
const nowH = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60; };
const inWin = ([a, b]) => { const h = nowH(); return (h >= a && h < b) || (h + 24 >= a && h + 24 < b); };
const hLbl = (h) => { h = h % 24; return h === 0 ? "midnight" : h === 12 ? "noon" : h < 12 ? h + " AM" : h - 12 + " PM"; };
const winLabel = (w) => { const k = Object.keys(TODW).find((x) => TODW[x][0] === w[0] && TODW[x][1] === w[1]); return k ? `in the ${TOD.find((x) => x[0] === k)[1].toLowerCase()}`.replace("in the night", "at night") + ` (${hLbl(w[0])} to ${hLbl(w[1])})` : `between ${hLbl(w[0])} and ${hLbl(w[1])}`; };
const active = () => S.tasks.filter((t) => !t.done && !t.later && !(t.snooze && t.snooze > Date.now())); // v335: Save for later stays out of every picker and plan
// v335: Save for later. Same entry, same id and type; only the flag goes. Its date, repeat and reminders count again from now on.
function makeActive(t) { if (!t || !t.later) return; delete t.later; save(); render(); toast(`"${t.title}" is active on your List now.`, () => { t.later = 1; save(); render(); }); }
const repResting = (t) => t.rep > 0 && !t.done && (t.lastDone || 0) > 0 && (dueDays(t.due) ?? 0) > 0 && !medLate(t); // repeat done, next one not due yet
const todayRanked = (ctx) => ranked(ctx || S.ctx).filter((r) => !repResting(r.t) && !RT.missed(r.t) && !evPast(r.t)); // missed routines sit on the routine card, not your Top 3 // Today screen: finished repeats live in the list's "Done for now" group
// v248: one shared Top 3 order (Today card, the bot, check-in). Today's tasks first, fit or not, then other days.
//  1 due today/overdue, fits, no time or its time has come   2 same, timed later today (earliest first)
//  3 due today/overdue that don't fit right now (shown with the reason)   4 no date, fits   5 another day, OK early, fits apart from the date
// The List keeps its own order. Skips this session still sink, as before.
const t3Mins = (t) => { if (!t.at) return -1; const [h, m] = t.at.split(":").map(Number); return h * 60 + m; };
const t3Late = (t) => dueDays(t.due) === 0 && t3Mins(t) > new Date().getHours() * 60 + new Date().getMinutes();
const t3Why = (r) => { const w = r.why.find((x) => !x.up); return w ? w.txt.replace(/ \(.*\)$/, "") : "Doesn't fit right now"; };
function top3List() {
  let out = t3Tiers(todayRanked()); const sk = (r) => sessionSkip.has(r.t.id);
  if (SLP.wind()) { // v253: wind-down hour. Bedtime routine first, hard tasks drop with a reason
    const bt = out.filter((r) => r.t.rt === "bedtime"), hd = out.filter((r) => r.t.eff === 3 && r.t.rt !== "bedtime");
    out = [...bt, ...out.filter((r) => !bt.includes(r) && !hd.includes(r)), ...hd.map((r) => ({ ...r, fits: false, why: [{ k: "wind", txt: "Close to bed time", up: false }, ...r.why] }))];
  }
  out = [...out.filter((r) => !sk(r)), ...out.filter(sk)];
  const ci = out.findIndex((r) => commitment(r.t) && !sk(r)); // the next thing in your Dates today always gets one of the three places
  if (ci > 2 && !out.slice(0, 3).some((r) => commitment(r.t))) out.splice(2, 0, ...out.splice(ci, 1));
  return out;
}
// v252: the List uses the same order: today's tiers by time, then everything else by date and time
function listOrder(L) {
  const o = t3Tiers(L, false).filter((r) => !((dueDays(r.t.due) ?? 0) > 0)), ids = new Set(o.map((r) => r.t.id));
  return [...o, ...L.filter((r) => !ids.has(r.t.id)).sort((a, b) => (a.t.due || "9999").localeCompare(b.t.due || "9999") || t3Mins(a.t) - t3Mins(b.t) || b.s - a.s)];
}
function t3Tiers(R, mapE = true) {
  const td = (r) => { const d = dueDays(r.t.due); return d != null && d <= 0; };
  const byT = (a, b) => t3Mins(a.t) - t3Mins(b.t) || b.s - a.s, sk = (r) => sessionSkip.has(r.t.id);
  const T = R.filter(td), A = T.filter((r) => r.fits && !t3Late(r.t)), B = T.filter((r) => r.fits && t3Late(r.t)).sort(byT);
  const C = T.filter((r) => !r.fits).sort((a, b) => t3Late(a.t) - t3Late(b.t) || (t3Late(a.t) ? byT(a, b) : b.s - a.s));
  const D = R.filter((r) => !r.t.due && r.fits);
  const E0 = R.filter((r) => (dueDays(r.t.due) ?? 0) > 0 && canEarly(r.t) && S.ctx.loc !== "trapped" && r.why.every((w) => w.up || w.k === "due")).sort((a, b) => (a.t.due || "").localeCompare(b.t.due || "") || t3Mins(a.t) - t3Mins(b.t) || b.s - a.s);
  const E = mapE ? E0.map((r) => ({ ...r, fits: true, early: true })) : E0;
  return [...A, ...B, ...C, ...D, ...E];
}
function ranked(ctx = S.ctx, useSkips = true) {
  return active().map((t) => ({ t, ...score(t, ctx) }))
    .sort((a, b) => (useSkips ? sessionSkip.has(a.t.id) - sessionSkip.has(b.t.id) : 0) || (b.fits - a.fits) || (b.s - a.s));
}

/* ---------- annotations ---------- */
function textW(s) { return String(s ?? "").length * 18.5 + 30; }
function shapeSVG(a, ar) {
  const H = 1000 * ar, X = (v) => v * 1000, Y = (v) => v * H, c = /^#[0-9a-f]{3,8}$/i.test(a.c || "") ? a.c : "#FFB547";
  const out = "stroke=\"rgba(0,0,0,.7)\" stroke-width=\"16\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"";
  const ink = `stroke="${c}" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"`;
  if (a.t === "arrow") {
    const x1 = X(a.x1), y1 = Y(a.y1), x2 = X(a.x2), y2 = Y(a.y2);
    const ang = Math.atan2(y2 - y1, x2 - x1), L = 38, sp = 0.5;
    const p1 = [x2 - L * Math.cos(ang - sp), y2 - L * Math.sin(ang - sp)], p2 = [x2 - L * Math.cos(ang + sp), y2 - L * Math.sin(ang + sp)];
    const bx = x2 - L * 0.7 * Math.cos(ang), by = y2 - L * 0.7 * Math.sin(ang);
    const head = `M${x2},${y2} L${p1} L${p2} Z`;
    return `<g><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" ${out}/><path d="${head}" fill="rgba(0,0,0,.7)" stroke="rgba(0,0,0,.7)" stroke-width="10" stroke-linejoin="round"/><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" ${ink}/><path d="${head}" fill="${c}" stroke="${c}" stroke-width="3" stroke-linejoin="round"/></g>`;
  }
  if (a.t === "circle") { const e = `cx="${X(a.x)}" cy="${Y(a.y)}" rx="${X(a.rx)}" ry="${Y(a.ry)}"`; return `<g><ellipse ${e} ${out}/><ellipse ${e} ${ink}/></g>`; }
  if (a.t === "box") { const r = `x="${X(a.x)}" y="${Y(a.y)}" width="${X(a.w)}" height="${Y(a.h)}" rx="6"`; return `<g><rect ${r} ${out}/><rect ${r} ${ink}/></g>`; }
  if (a.t === "num") return `<g><circle cx="${X(a.x)}" cy="${Y(a.y)}" r="30" fill="${c}" stroke="rgba(0,0,0,.75)" stroke-width="6"/><text x="${X(a.x)}" y="${Y(a.y) + 12}" text-anchor="middle" font-size="34" font-weight="800" fill="#111">${esc(String(a.n ?? ""))}</text></g>`;
  if (a.t === "dot") { /* v340: small open ring on the target, numbered dot beside it so a tiny thing is never covered. Dashed ring and "?" = suggested, not checked. */
    const x = X(a.x), y = Y(a.y), q = a.sg ? "?" : "", dx = x > 880 ? -64 : 64, dy = y < 110 ? 60 : -60, e = `cx="${x}" cy="${y}" r="22"`, ds = a.sg ? ' stroke-dasharray="9 7"' : "";
    return `<g><circle ${e} fill="none" stroke="rgba(0,0,0,.75)" stroke-width="11"/><circle ${e} fill="none" stroke="${c}" stroke-width="5"${ds}/><path d="M${x + Math.sign(dx) * 16},${y + Math.sign(dy) * 16} L${x + dx},${y + dy}" stroke="rgba(0,0,0,.75)" stroke-width="10"/><path d="M${x + Math.sign(dx) * 16},${y + Math.sign(dy) * 16} L${x + dx},${y + dy}" stroke="${c}" stroke-width="4"/><circle cx="${x + dx}" cy="${y + dy}" r="28" fill="${c}" stroke="rgba(0,0,0,.8)" stroke-width="6"/><text x="${x + dx}" y="${y + dy + 11}" text-anchor="middle" font-size="${q || a.n > 9 ? 28 : 32}" font-weight="800" fill="#111">${esc(String(a.n ?? ""))}${q}</text></g>`; }
  if (a.t === "text") { const w = textW(a.s); let x = X(a.x); x = Math.max(4, Math.min(x, 996 - w)); const y = Y(a.y); return `<g><rect x="${x}" y="${y - 28}" width="${w}" height="56" rx="12" fill="rgba(10,10,12,.82)" stroke="${c}" stroke-width="3"/><text x="${x + 15}" y="${y + 11}" font-size="32" font-weight="700" fill="${c}">${esc(a.s)}</text></g>`; }
  return "";
}
function annoHTML(t, opts = {}) {
  if (!t.photo) return "";
  const ar = t.ar || 0.75;
  const src = t.photo.kind === "url" ? `src="${esc(NMGuard.src(t.photo.src))}"` : `data-pkey="${esc(t.photo.key)}"`;
  const shapes = (t.anno || []).map((a) => shapeSVG(a, ar)).join("");
  return `<div class="anno ${opts.cls || ""}" style="aspect-ratio:${1 / ar}"${opts.btn ? ` role="button" tabindex="0" data-view-photo="${esc(t.id)}" aria-label="Enlarge reference photo"` : ""}><img ${src} alt="${esc(opts.alt || "Reference photo for " + t.title)}" loading="lazy" decoding="async"><svg viewBox="0 0 1000 ${1000 * ar}" preserveAspectRatio="none" aria-hidden="true">${shapes}</svg>${opts.btn ? '<span class="zoom">Tap to enlarge</span>' : ""}</div>`;
}
async function hydrate(root = document) {
  for (const img of $$("img[data-pkey]", root)) { const v = await photos.get(img.dataset.pkey); if (v) img.src = await PH.thumb(img, v); img.removeAttribute("data-pkey"); }
  await flatten(root);
}
// v260: bake the markup into the photo, so a long press "Save image" keeps the arrows and circles
async function flatPic(box) {
  const img = $("img", box), svg = $("svg", box); if (!img || !svg) return null;
  try { await img.decode(); } catch (_) { return null; }
  const vb = svg.viewBox.baseVal, W = 1400, H = Math.round(W * vb.height / vb.width), c = document.createElement("canvas"); c.width = W; c.height = H;
  const x = c.getContext("2d"), k = Math.max(W / img.naturalWidth, H / img.naturalHeight), dw = img.naturalWidth * k, dh = img.naturalHeight * k;
  x.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
  if (svg.childElementCount) { const cl = svg.cloneNode(true); cl.setAttribute("xmlns", "http://www.w3.org/2000/svg"); cl.setAttribute("width", W); cl.setAttribute("height", H); cl.setAttribute("font-family", "system-ui, sans-serif");
    const si = new Image(); si.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(cl)); try { await si.decode(); x.drawImage(si, 0, 0, W, H); } catch (_) {} }
  try { return c.toDataURL("image/jpeg", 0.9); } catch (_) { return null; }
}
const flatC = new Map();
async function flatten(root = document) {
  for (const box of $$(".anno", root)) { if (box.id === "mk-anno" || box.dataset.flat) continue; const svg = $("svg", box); if (!svg || !svg.childElementCount) continue;
    const im = $("img", box), key = svg.innerHTML + "|" + im.src.length + im.src.slice(-80); let u = flatC.get(key);
    if (!u) { u = await flatPic(box); if (!u) continue; if (flatC.size > 12) flatC.clear(); flatC.set(key, u); } $("img", box).src = u; svg.remove(); box.dataset.flat = "1"; }
}

/* ---------- shared UI bits ---------- */
const catChip = (c) => `<span class="cat" style="--cc:${CATS[c]?.color || "#999"}">${esc(CATS[c]?.label || (/^c_/.test(c) || !c ? "No category" : c))}</span>`;
function seg(name, opts, val, extra = "") {
  return `<div class="seg ${extra}" role="radiogroup" aria-label="${name}">${opts.map(([v, l]) => `<button type="button" role="radio" aria-checked="${v === val}" data-${name.toLowerCase().replace(/\W/g, "")}="${v}">${l}</button>`).join("")}</div>`;
}
function ctxBar(showCat = true) {
  const cats = [["any", "Anything"], ...Object.entries(CATS).map(([k, v]) => [k, esc(v.label)])];
  return `<section class="ctx" aria-label="Right now">
    <div class="ctx-i"><span class="lbl">Time I have</span>${seg("Time", TIMES, S.ctx.time)}</div>
    <div class="ctx-i"><span class="lbl">Energy</span>${seg("Energy", ENERGY, S.ctx.energy, "energy")}</div>
    ${showCat ? `<label class="ctx-i"><span class="lbl">Only</span><select id="ctx-cat">${cats.map(([k, l]) => `<option value="${k}" ${S.ctx.cat === k ? "selected" : ""}>${l}</option>`).join("")}</select></label>` : ""}
  </section>`;
}
function bindCtx(root) {
  $$("[data-time]", root).forEach((b) => b.onclick = () => { S.ctx.time = +b.dataset.time; S.ctx.est = (S.ctx.est || []).filter((k) => k !== "time"); save(); render(); });
  $$("[data-energy]", root).forEach((b) => b.onclick = () => { S.ctx.energy = +b.dataset.energy; S.ctx.est = (S.ctx.est || []).filter((k) => k !== "energy"); S.ctx.pa = 0; S.ctx.fr = +b.dataset.energy; save(); render(); });
  const c = $("#ctx-cat", root); if (c) c.onchange = () => { S.ctx.cat = c.value; save(); render(); };
}
// v299: meal links. MEAL_W = how close counts as the same meal.
const MEAL_W = 36e5, foodOn = () => !!S.food?.prof && (S.food.ask ?? !(S.food.prof.cond || []).includes("ed")); // off by default with eating disorder history
const foodNear = () => (S.food?.log || []).some((e) => Math.abs(Date.now() - e.at) < MEAL_W);
const mealKind = (t) => t.trk === "trk:eat" || (t.trk ? null : t.rt ? RT.akOf(t) : NMT.kindOf(t)) === "eat";
const minsNow = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
const hm = (s) => { const [h, m] = (s || "").split(":").map(Number); return h * 60 + (m || 0); };
function mealOpen() { // an eating task on today's List, not done yet, within 2 hours of its time (or untimed and due today or earlier)
  const d = isoOff(0), no = S.food?.mlNo || {}, now = minsNow();
  const L = S.tasks.filter((t) => !t.done && !t.later && mealKind(t) && no[t.id] !== d && (t.rt ? t.due === d && !RT.doneOn(t, d) : !t.due || t.due <= d))
    .map((t) => [t, t.at ? Math.abs(hm(t.at) - now) : 90]).filter(([, g]) => g <= 120).sort((a, b) => a[1] - b[1]);
  return L.length ? L[0][0] : null;
}
function mealOffer() { // shown on the Food screen after you log food today
  if (!foodNear()) return ""; // a meal checked off in the last hour already covers this food
  if (S.tasks.some((x) => mealKind(x) && (x.log || []).some((a) => a.a === "done" && Date.now() - a.at < MEAL_W))) return "";
  const t = mealOpen(); if (!t) return "";
  return `<section class="fd-card ml-card"><p><b>${esc(t.title)}</b> is on your List${t.at ? ` for ${esc(fmtAt(t.at))}` : ""}. Was the food you just logged your ${esc(t.title)}?</p>
    <div class="cta-row"><button class="btn primary" data-ml-done="${esc(t.id)}">Yes, check it off</button><button class="btn ghost" data-ml-no="${esc(t.id)}">No</button></div></section>`;
}
function mealAsk() { // shown on Today and the List after you check off a meal without logging food
  const a = S.mealAsk; if (!a || !foodOn() || Date.now() - a.at > 3 * 36e5 || foodNear()) return "";
  return `<section class="also ml-card"><h2>Log what you ate?</h2><p>You checked off <b>${esc(a.n)}</b>. Adding it in Food counts your protein for today. This is optional.</p>
    <div class="cta-row"><button class="btn primary" data-ml-food>Log food</button><button class="btn ghost" data-ml-skip>Not now</button><button class="lnk" data-ml-stop>Stop asking</button></div></section>`;
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-ml-done],[data-ml-no],[data-ml-food],[data-ml-skip],[data-ml-stop]"); if (!b) return;
  if (b.dataset.mlDone) { const t = S.tasks.find((x) => x.id === b.dataset.mlDone); if (t) { mealTie = true; try { complete(t); } finally { mealTie = false; } } save(); render(); return; }
  if (b.dataset.mlNo) { const f = (S.food ||= {}); (f.mlNo ||= {})[b.dataset.mlNo] = isoOff(0); save(); render(); return; }
  const mc = S.mealAsk?.cid; S.mealAsk = null;
  if (b.hasAttribute("data-ml-food")) { NMT.foodFor(mc || ""); save(); openFood(""); return; }
  if (b.hasAttribute("data-ml-stop")) { (S.food ||= {}).ask = false; save(); render(); toast("Stopped. To turn it back on: Health tab, Food, Change what I track."); return; }
  save(); render();
});
function toast(msg, undo, lab, ms) { /* v327: lab and ms let one toast offer a different button for longer */
  const el = $("#toast");
  el.innerHTML = `<span>${esc(msg)}</span>${undo ? `<button class="t-undo">${esc(lab || "Undo")}</button><button class="t-x" aria-label="Close message">×</button>` : ""}`;
  el.classList.add("on");
  /* v338: a message with Undo has no timer. It stays until you use it, close it, or do something else: a tap anywhere
     else (which still works as normal) or keyboard focus landing under it puts it away. It never blocks the screen:
     only its two buttons take taps. Undo for a finished task also stays in the List's Done group. */
  clearTimeout(toast._t); toast._off?.(); el.classList.toggle("t-keep", !!undo);
  if (!undo) { toast._t = setTimeout(() => el.classList.remove("on"), ms || 5000); return; }
  const hide = () => { el.classList.remove("on"); toast._off?.(); };
  const pd = (e) => { if (e.target.closest?.("#trk-same")) return; if (!el.contains(e.target) || !e.target.closest("button")) hide(); };
  const fi = (e) => { if (el.contains(e.target) || e.target.id === "main" || e.target.closest?.("#trk-same")) return; const a = e.target.getBoundingClientRect(), b = el.getBoundingClientRect(); if (a.bottom > b.top && a.top < b.bottom && a.right > b.left && a.left < b.right) hide(); };
  document.addEventListener("pointerdown", pd, true); document.addEventListener("focusin", fi, true);
  toast._off = () => { document.removeEventListener("pointerdown", pd, true); document.removeEventListener("focusin", fi, true); toast._off = null; };
  $(".t-x", el).onclick = hide;
  $(".t-undo", el).onclick = () => { hide(); undo(); };
}
function confirmBox(msg, yes = "Yes", no = "Cancel") {
  return new Promise((res) => {
    const d = $("#confirm"); $("#cf-msg").textContent = msg; $("#cf-yes").textContent = yes; $("#cf-no").textContent = no;
    $("#cf-yes").onclick = () => { d.close(); res(true); };
    $("#cf-no").onclick = () => { d.close(); res(false); };
    d.onclose = () => res(false);
    d.showModal();
  });
}

/* ---------- actions ---------- */
// Next due date for a repeating task, kept on its schedule: from the old due date
// (not the day you finished), months and years by the calendar, and never in the past.
function nextDue(t) {
  if (t.rep === 1 && t.dow?.length && t.dow.length < 7) { // daily on chosen weekdays: the next allowed day after today
    const [y, m, d] = (t.due && t.due > isoOff(0) ? t.due : isoOff(0)).split("-").map(Number);
    for (let i = 1; i < 9; i++) { const x = new Date(y, m - 1, d + i); if (t.dow.includes(x.getDay())) return x.toLocaleDateString("en-CA"); }
  }
  const base = t.due || isoOff(0), [y0, m0, d0] = base.split("-").map(Number);
  const anchor = t.dom || d0; if ([30, 90, 180, 365].includes(t.rep)) t.dom = anchor;
  const step = (k) => {
    if (t.rep === 30 || t.rep === 90 || t.rep === 180 || t.rep === 365) {
      const months = (t.rep === 30 ? 1 : t.rep === 90 ? 3 : t.rep === 180 ? 6 : 12) * k, x = new Date(y0, m0 - 1 + months, 1);
      const last = new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate(); x.setDate(Math.min(anchor, last)); return x;
    }
    return new Date(y0, m0 - 1, d0 + t.rep * k);
  };
  let k = 1, x = step(k);
  while (x.getTime() <= today0() && k < 5000) x = step(++k);
  return x.toLocaleDateString("en-CA");
}
/* v343: a meds check-off belongs to one scheduled dose (its date and time), not to the day you happened to record it.
   P = the last scheduled dose before today that's still open, T = today's. pick = the one this clearly is; ask = can't tell, so you choose.
   Clear means: from an hour before today's time to 4 hours after it, or within 4 hours after the earlier one and closer to it. */
const MED_RE = /\b(meds?|medications?|medicines?|pills?|dose)\b/i, MED_NOT = /\b(re-?fill|fill|order|pick ?up|sort|buy|call)\b/i;
const isMed = (t) => t.rep > 0 && (t.trk ? t.trk === "trk:meds" : MED_RE.test(t.title || "") && !MED_NOT.test(t.title || ""));
function medOcc(t) {
  const d = isoOff(0), due = t.due || d, L = t.log || []; let base = due;
  // Daily routines move a missed dose forward by themselves, so start from the last one marked missed, if nothing was checked off since
  if (t.rt && due >= d) { const m = [...L].reverse().find((x) => x.a === "miss"); if (m && m.d < d && m.d >= isoOff(-7) && !L.some((x) => x.a === "done" ? (x.o ? x.o >= m.d : x.at > m.at) : x.a === "rest" && x.d >= m.d)) base = m.d; }
  if (base >= d) return { pick: due };
  const days = (iso) => Math.round((new Date(iso + "T12:00") - new Date(base + "T12:00")) / 864e5), on = (iso) => t.rep === 1 && t.dow?.length ? t.dow.includes(new Date(iso + "T12:00").getDay()) : t.rep < 30 ? days(iso) % t.rep === 0 : iso === base;
  const T = due >= d ? due : on(d) ? d : null; let P = base; // P = the latest scheduled dose before today
  for (let i = 1; i <= 29 && isoOff(-i) > base; i++) if (on(isoOff(-i))) { P = isoOff(-i); break; }
  if (!P || !T) return { P, T, pick: P || T };
  const toP = -occMins(P, t.at), toT = occMins(T, t.at);
  if (due === d && (!t.at || toT <= 60)) return { P: null, T, pick: T };
  if (t.at && toT <= 60 && toT >= -240) return { P, T, pick: T };
  if (t.at && toT > 60 && toP <= 240 && toP < toT) return { P, T, pick: P };
  return { P, T, ask: true };
}
const medLate = (t) => !!t.rt && isMed(t) && t.due > isoOff(0) && medOcc(t).pick < isoOff(0); // last night's routine dose, after the routine already moved on to a later day
const occMins = (iso, at) => Math.round((new Date(`${iso}T${at || "12:00"}`).getTime() - Date.now()) / 6e4); // minutes until that dose, negative once it has passed
const occLbl = (iso, at) => { const n = dueDays(iso); return (n === 0 ? "today" : n === -1 ? "yesterday" : n === 1 ? "tomorrow" : new Date(iso + "T12:00").toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })) + (at ? ` ${fmtAt(at)}` : ""); };
function askOcc(t, W, then) {
  if (document.getElementById("occ-ask")) return;
  const d = document.createElement("dialog"), cap = (s) => s[0].toUpperCase() + s.slice(1); d.id = "occ-ask"; d.className = "mini"; d.setAttribute("aria-labelledby", "occ-ask-h");
  d.innerHTML = `<h2 id="occ-ask-h" tabindex="-1">Which one is this?</h2><p><b>${esc(t.title)}</b> is open for two times. If you pick the later one, ${esc(occLbl(W.P, t.at))} is left unmarked and comes off your List. Unmarked doesn't mean taken or missed. It means there's no record.</p><div class="cta-row"><button type="button" class="btn ghost" data-occ="${esc(W.P)}">${esc(cap(occLbl(W.P, t.at)))}</button><button type="button" class="btn ghost" data-occ="${esc(W.T)}">${esc(cap(occLbl(W.T, t.at)))}</button><button type="button" class="btn ghost" data-occ="">Cancel, don't check it off</button></div>`;
  const end = (o) => { d.close(); d.remove(); if (o && S.tasks.includes(t) && !t.done) then(o); else render(); $("#main")?.focus?.({ preventScroll: true }); };
  d.onclick = (e) => { const b = e.target.closest("[data-occ]"); if (b) end(b.dataset.occ); };
  d.addEventListener("cancel", (e) => { e.preventDefault(); end(""); });
  document.body.appendChild(d); d.showModal(); d.querySelector("h2").focus();
}
/* Which dose is this? Ask first when it isn't clear, then do whatever the screen does after a check-off. Cancel changes nothing and stays put. */
const lastDone = (t) => t && [...(t.log || [])].reverse().find((x) => x.a === "done"), lateOpen = (t, l) => !!(t && l?.o && l.o < isoOff(0) && t.due === isoOff(0)); // the last check-off was for an earlier dose and today's is still to do
function withOcc(t, go) { const W = t && isMed(t) ? medOcc(t) : null; if (W?.ask) askOcc(t, W, go); else go(""); }
function snapshot(t) { const copy = JSON.parse(JSON.stringify(t)); return () => { Object.assign(t, copy); save(); render(); }; }
/* v338: each completion gets an id (cid). Quick log and Exercise entries it creates carry the same id (lk), so Undo
   removes exactly those and nothing logged separately. Undo restores only the fields completing changed. */
let byLk = null, mealTie = false; /* v343: mealTie = you said the food you just logged is this meal */
function complete(t, mins = 0, quiet = false, occ = "") {
  const W = isMed(t) ? medOcc(t) : null; if (W?.ask && occ !== W.P && occ !== W.T) { if (!quiet) askOcc(t, W, (o) => complete(t, mins, false, o)); return null; }
  if (W && !quiet && !occ) { const l = [...(t.log || [])].reverse().find((x) => x.a === "done"); if (l?.o && l.o < W.pick && Date.now() - l.at < 5000) return null; } /* a double tap is one dose */
  const o = W ? (occ && (occ === W.P || occ === W.T) ? occ : W.pick) : "", late = !!(W?.P && W.T && o === W.P); /* v343: late = today's is still to do */
  const cid = uid(), at = Date.now(), pv = t.rep > 0 ? { due: t.due, created: t.created, skips: t.skips || 0, snooze: t.snooze || null } : null;
  const undo = () => { const r = undoDone(t, cid); render(); if (r) toast(r.kept ? `Undone. ${r.kept === 1 ? "One log was" : r.kept + " logs were"} kept because you added details to it.` : "Undone. It's back on your list."); };
  const same = !quiet && t.fit && NMF.counted(t.fit); if (t.fit && !quiet) { byLk = cid; try { fitTaskDone(t.fit, cid); } finally { byLk = null; } } /* v338: tasks the plan checks off in turn carry this completion's id */
  if (t.trk && !quiet && t.trk !== "trk:eat") NMT.fromTask(t.trk, cid); // v299: meal routines go through auto below, so one meal logs one Ate
  if (!quiet) { const rk = RT.akOf(t), k = t.trk === "trk:eat" ? "eat" : t.trk ? null : rk !== undefined ? rk : NMT.kindOf(t); if (k && !same && !(k === "eat" && mealTie && NMT.tieFood(cid))) NMT.auto(k, t.id, cid);
    if (k === "eat") S.mealAsk = foodOn() && !foodNear() ? { n: t.title, at, cid } : null; }
  const ent = { a: "done", at, mins: Math.round(mins) || 0, cid, ...(o ? { o } : {}), ...(W?.P && o === W.T && !t.rt ? { un: W.P } : {}), ...(byLk && quiet ? { by: byLk } : {}) }; (t.log ||= []).push(ent);
  if (t.rep > 0) {
    t.due = nextDue(t); if (late) t.due = W.T; t.created = Date.now(); t.skips = 0; t.snooze = null; t.lastDone = Date.now(); pv.nd = t.due; ent.pv = pv;
    const [y, mo, d] = t.due.split("-").map(Number), dd = dueDays(t.due);
    const when = dd === 0 ? "today" : dd === 1 ? "tomorrow" : new Date(y, mo - 1, d).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
    if (!quiet) toast(`${o && o !== isoOff(0) ? `Done for ${occLbl(o, t.at)}` : "Done"}. Next one is due ${when}${t.at ? " at " + fmtAt(t.at) : ""}.${W?.P && o === W.T && !t.rt ? ` The one for ${occLbl(W.P, t.at)} was left unmarked.` : ""}`, undo);
  } else { t.done = Date.now(); if (!quiet) toast(`Checked off: "${t.title}". Nice.`, undo); }
  sessionSkip.delete(t.id); snoozeOpen = false; save(); if (!quiet) render();
  return cid;
}
/* v338: undo one completion. Linked logs you added details to (answers, ratings, notes, photos) are kept and unlinked.
   Older completions without an id fall back to the earlier behavior; no historical links are guessed. */
function undoDone(t, cid) {
  if (!t) return null;
  const L = t.log || [], i = cid ? L.findIndex((x) => x.a === "done" && x.cid === cid) : L.map((x) => x.a).lastIndexOf("done");
  if (i < 0) return null;
  const d = L[i]; L.splice(i, 1); let kept = 0, back = true; // back = it's open again; false when a later dose was checked off since
  if (d.cid) { kept = NMT.unlink(d.cid) + (NMF.unlink?.(d.cid) || 0); if (S.mealAsk?.cid === d.cid) S.mealAsk = null;
    for (const x of S.tasks) for (const e of [...(x.log || [])]) if (e.a === "done" && e.by === d.cid) undoDone(x, e.cid); }
  if (t.rep > 0) {
    const pv = d.pv; if (pv) { if (t.due === pv.nd) { t.due = pv.due; t.created = pv.created; t.skips = pv.skips; t.snooze = pv.snooze; } else back = false; } else t.due = isoOff(0);
    t.lastDone = [...L].reverse().find((x) => x.a === "done")?.at || 0;
  } else t.done = null;
  save(); return { kept, back };
}
function skip(t) { t.skips = (t.skips || 0) + 1; (t.log ||= []).push({ a: "skip", at: Date.now() }); sessionSkip.add(t.id); snoozeOpen = false; save(); render(); }
function snooze(t, kind) {
  if (kind === "rest" && t.rt) { snoozeOpen = false; RT.rest(t); return; } // routines: rested, not missed, back next time
  const undo = snapshot(t);
  const now = new Date();
  let until;
  if (kind === "hour") until = Date.now() + 36e5;
  else if (kind === "tonight") { const d = new Date(now); d.setHours(18, 0, 0, 0); until = d.getTime() > Date.now() ? d.getTime() : Date.now() + 3 * 36e5; }
  else if (kind === "tomorrow") until = today0() + DAY + 8 * 36e5;
  else if (kind === "rest") { until = today0() + DAY + 5 * 36e5; (t.log ||= []).push({ a: "rest", at: Date.now(), d: isoOff(0) }); }
  else until = today0() + 7 * DAY + 8 * 36e5;
  (t.log ||= []).push({ a: "snooze", at: Date.now() });
  t.snooze = until; snoozeOpen = false; save();
  if (view === "task") { if (!navBack()) go("brief"); } else render(); // v251: leave the snoozed task's own page so the next pick shows
  if (kind === "rest") { toast(`"${t.title}": not today. It's back tomorrow.`, undo); return; }
  toast(`"${t.title}" snoozed until ${new Date(until).toLocaleString(undefined, { weekday: "short", hour: "numeric", minute: "2-digit" })}.`, undo);
}

/* ---------- views ---------- */
const TTS = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
const SAY_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/></svg>';
let sayBtn = null;
/* v330: live-filter boxes (data-keep) stay the same element while you type. A full redraw used to replace the box
   on every key, which can drop letters mid-word on phone keyboards, close/reopen the keyboard and lose a selection.
   Only kept when the box and its simple wrapper (the box itself or a <label>) come back unchanged; otherwise a normal redraw. */
function paintMain(m, html) {
  const a = document.activeElement;
  const keep = a && a.id && a.hasAttribute("data-keep") && m.contains(a) ? a : null;
  if (keep) {
    const t = document.createElement("template"); t.innerHTML = html;
    const nu = t.content.getElementById(keep.id);
    let A = keep; while (A.parentNode && A.parentNode !== m) A = A.parentNode;
    let B = nu; while (B && B.parentNode !== t.content) B = B.parentNode;
    const same = (x, f) => { const c = x.cloneNode(true), cf = c.id === f.id ? c : c.querySelector("#" + CSS.escape(f.id)); cf?.removeAttribute("value"); return c.outerHTML; };
    if (nu && A.parentNode === m && B && (A === keep || A.tagName === "LABEL") && same(A, keep) === same(B, nu)) {
      [...m.childNodes].forEach((n) => { if (n !== A) n.remove(); });
      const kids = [...t.content.childNodes], i = kids.indexOf(B);
      A.before(...kids.slice(0, i)); A.after(...kids.slice(i + 1));
      return;
    }
  }
  m.innerHTML = html;
}
/* v345: if something saved is damaged and one screen can't draw it, say so there. The tabs and every other screen keep working, and nothing is deleted.
   Right after a restore the error goes through instead, so store.js can put the old data back. */
function render() {
  if (store.get("nm_rs", null)) return draw();
  try { draw(); } catch (e) { console.error(e); stuck(); }
}
function stuck() {
  const m = $("#main"); document.querySelectorAll(".pt-float, .pt-dock").forEach((x) => x.remove()); document.body.dataset.view = view;
  m.innerHTML = `<section class="share-box" id="stuck"><div><h1 tabindex="-1">This screen can't open right now</h1><p>Something saved for it may be damaged. Nothing was deleted, and the rest of the app still works. A backup file keeps a copy of everything as it is now.</p></div><div class="cta-row">${view === "brief" ? `<button class="btn primary" data-stuck="list">Open my List</button>` : `<button class="btn primary" data-stuck="brief">Go to Today</button>`}<button class="btn ghost" data-stuck="more">Settings</button><button class="btn ghost" data-stuck="bak">Save a backup file</button></div></section>`;
  $$("[data-stuck]", m).forEach((b) => b.onclick = () => { if (b.dataset.stuck === "bak") doBackup().catch(() => toast("The backup file couldn't be made.")); else go(b.dataset.stuck); });
}
function draw() {
  try { CARE.tidy(); } catch (_) {}
  RT.tidy(); dtRoll();
  if (sayBtn && !document.getElementById("stepper").open) { speechSynthesis.cancel(); sayBtn = null; }
  $$(".tabs button").forEach((b) => b.dataset.view === tabOf(view) ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
  const m = $("#main");
  scrSave(m);
  const V = { setup: [vSetup, bSetup], lvmore: [vLvMore, bLvMore], rt: [RT.view, (m) => { m.querySelector(".wit")?.insertAdjacentHTML("afterend", SLP.rtBox()); RT.bView(m); bWit(m); }], sitrep: [vSitrep, bSitrep], brief: [vBrief, bBrief], list: [vList, bList], task: [vTask, bTask], guides: [vGuides, bGuides], guide: [vGuide, bGuide], gset: [vGset, bGset], dates: [vDates, bDates], spot: [vSpot, bSpot], skin: PH.skin, prog: PH.prog, ph: PH.home, phw: PH.flow, qs: [vQs, bQs], money: [vMoney, bMoney], fit: [vFit, bFit], hx: [NMHX.vHx, NMHX.bHx], more: [vMore, bMore], toys: [vToys, bToys], health: [vHealth, bHealth], tools: [vTools, bTools], sf: [NMSF.view, NMSF.bind], pain: [NMP.vPain, NMP.bPain], dc: [DC.view, DC.bind], food: [FOOD.view, (m) => FOOD.bind(m)], stim: [STIM.view, (m) => STIM.bind(m)], pf: [NMPF.view, NMPF.bind], nf: [NMNF.view, NMNF.bind], meds: [MEDS.view, MEDS.bind], night: [NIGHT.view, (m) => { NIGHT.bind(m); bindGuideLinks(m); }], per: [PER.view, PER.bind], bc: [BC.view, (m) => { bindGuideLinks(m); BC.bind(m); }], coach: [vCoachG, (m) => { COACH.bind(m); if ($(".co-g", m)) { bGuide(m); $$("[data-co-end]", m).forEach((b) => b.onclick = () => $("#co-done", m)?.click()); } }], trk: [NMT.view, NMT.bView], mv: [MVT.view, MVT.bind], pet: [PET.view, PET.bind], decide: [DH.view, DH.bind], shop: [() => SHOP.view(), (m) => SHOP.bind(m)], sl: [() => SL.view(), (m) => SL.bind(m)], rel: [() => REL.view(), (m) => REL.bind(m)] }[view];
  document.body.dataset.view = view;
  paintMain(m, V[0]());
  if (/^(sitrep|brief|health)$/.test(view) && !(view === "sitrep" && (sosView || triKey))) { const sc = lvCard("sl", SLP.card), ns = sc || NIGHT.strip(); if (ns) { m.insertAdjacentHTML("afterbegin", ns); NIGHT.bindStrip(m); } } // v185
  if (view === "brief") { const pc = PET.corner(); if (pc) m.insertAdjacentHTML("beforeend", pc); } // v220
  document.querySelector(".pt-float")?.remove(); if (petWith && view !== "pet" && view !== "setup") { const fb = PET.floatBtn(petWith.title); if (fb) document.body.insertAdjacentHTML("beforeend", fb); else petWith = null; } // v225
  document.querySelector(".pt-dock")?.remove(); { const dk = !petWith && view !== "pet" && view !== "setup" ? PET.dock() : ""; if (dk) { document.body.insertAdjacentHTML("beforeend", dk); dockPlace(); dockSoon(); } document.body.classList.toggle("has-dock", !!dk || !!petWith); } // v227
  bindCtx(m);
  V[1](m);
  if (view !== "fit") setTimeout(() => NMT.askDup()); // v343: not in the middle of a set
  SLP.bind(m); // v252 sleep window
  if (view === "sitrep" && !draftSR) { const dc = DRN.card(); if (dc) m.insertAdjacentHTML("afterbegin", dc); } DRN.bind(m); // v255 energy dip
  { const tdy = /^(sitrep|brief)$/.test(view), ln = PET.lifeTick(tdy); // v256: one unprompted bot line per open, wind-down first
    if (tdy && SLP.wind() && !SLP.said()) setTimeout(() => { if (PET.say(SLP.windLine())) SLP.markSaid(); }, 600);
    else if (ln) setTimeout(() => PET.say(`While you were away: ${ln}`), 600); }
  $$("[data-go-dates]", m).forEach((b) => b.onclick = () => go("dates"));
  $$("[data-go-money]", m).forEach((b) => b.onclick = () => go("money"));
  $$("[data-go-guides]", m).forEach((b) => b.onclick = () => { gOnly = ""; gPick = null; go("guides"); });
  $$("[data-go-hx]", m).forEach((b) => b.onclick = () => { NMHX.tab("hx"); openHx(); });
  $$("[data-go-meds]", m).forEach((b) => b.onclick = () => { MEDS.start(); go("meds"); });
  $$("[data-go-skin]", m).forEach((b) => b.onclick = () => go("skin"));
  $$("[data-go-bc]", m).forEach((b) => b.onclick = () => { BC.start(b.dataset.goBc); go("bc"); }); BC.line(m);
  $$("[data-go-per]", m).forEach((b) => b.onclick = () => { PER.start(); go("per"); });
  $$("[data-go-night]", m).forEach((b) => b.onclick = () => { NIGHT.start(true); go("night"); });
  $$("[data-go-night-rec]", m).forEach((b) => b.onclick = () => { NIGHT.start(false); go("night"); });
  $$("[data-go-pain]", m).forEach((b) => b.onclick = () => openPain());
  $$("[data-cnote-ok]", m).forEach((b) => b.onclick = () => { S.cnote = wkKey() + b.dataset.cnoteOk; save(); render(); });
  $$("[data-go-pf]", m).forEach((b) => b.onclick = () => openPF(b.dataset.goPf));
  $$("[data-go-pf-run]", m).forEach((b) => b.onclick = () => openPFRun(b.dataset.goPfRun));
  NMPF.bindOffer(m);
  NMPF.bindFollow(m);
  $$("[data-go-sf]", m).forEach((b) => b.onclick = () => openSF(b.dataset.goSf, b.dataset.sfSym));
  NMSF.bindFollow(m);
  $$("[data-go-nf]", m).forEach((b) => b.onclick = () => openNF());
  $$("[data-go-trk]", m).forEach((b) => b.onclick = () => go("trk"));
  NMT.bind(m);
  RT.bindRows(m);
  $$("[data-hc]", m).forEach((b) => b.onclick = () => go("health"));
  $$("[data-fit]", m).forEach((b) => b.onclick = () => openFitAt({ cat: b.dataset.fit || "" }));
  $$("[data-fitex]", m).forEach((b) => b.onclick = () => openFitAt({ ex: b.dataset.fitex }));
  $$("[data-fitplan]", m).forEach((b) => b.onclick = () => openFitAt({ plan: true, cat: "" }));
  if (view !== "fit") NMF.bCards(m);
  $$("[data-fitcheck]", m).forEach((b) => b.onclick = () => openFitAt({ check: true }));
  $$("[data-view-photo]", m).forEach((el) => { const open = () => openViewer(S.tasks.find((t) => t.id === el.dataset.viewPhoto)); el.onclick = open; el.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } }; });
  hydrate(m);
  if (view === "guide") { shownGuide = guideId; if (!Array.isArray(S.gRecent)) S.gRecent = []; if (guideId && S.gRecent[0] !== guideId) { S.gRecent = [guideId, ...S.gRecent.filter((x) => x !== guideId)].slice(0, 6); save(); } } /* v322: Recently opened, kept on this phone */
  navBtn();
  scrRestore(m); scrOnly = gOnly;
}
/* v192: Back returns you to where you were. Each screen remembers its scroll spot and open folds when you leave it;
   a back step (header Back, swipe back, or any in-page back button) puts them back. Forward moves still start at the top. */
const SCR = new Map(); let scrOnly = "", scrBack = false, scrBackT = 0;
try { history.scrollRestoration = "manual"; } catch (_) {}
function scrKey(m, v = view) { const h = m.querySelector("h1"), e = m.querySelector(".eyebrow"); return `${v}|${v === "guides" ? scrOnly : ""}|${h ? h.textContent.trim().slice(0, 60) : ""}|${e ? e.textContent.trim().slice(0, 40) : ""}`; }
function scrSave(m) { if (!m.firstElementChild) return; SCR.set(scrKey(m, document.body.dataset.view || view), { y: window.scrollY, open: [...m.querySelectorAll("details")].map((d) => d.open) }); if (SCR.size > 80) SCR.delete(SCR.keys().next().value); }
function scrRestore(m) {
  if (!scrBack) return; scrBack = false;
  const s = SCR.get(scrKey(m)); if (!s) return;
  const D = [...m.querySelectorAll("details")]; if (D.length === s.open.length) D.forEach((d, i) => { if (d.open !== s.open[i]) d.open = s.open[i]; });
  const y = s.y; setTimeout(() => window.scrollTo({ top: y }), 0); setTimeout(() => { if (Math.abs(window.scrollY - y) > 40) window.scrollTo({ top: y }); }, 120);
}
function scrMarkBack() { scrBack = true; clearTimeout(scrBackT); scrBackT = setTimeout(() => { scrBack = false; }, 400); }
document.addEventListener("click", (ev) => {
  const b = ev.target.closest && ev.target.closest("button, a"); if (!b || !b.closest("#main, header")) return;
  const t = b.textContent.trim(), id = b.id || "";
  if (id === "b-back" || /-(back|x|prev)$/.test(id) || id === "fx-list" || /^←/.test(t) || /^back$/i.test(t) || Object.values(b.dataset).includes("back")) scrMarkBack();
}, true);
let fitFrom = "sitrep";
let hxFrom = "health";
let painFrom = "health";
let pfFrom = "health";
let sfFrom = "health";
let nfFrom = "health";
function openNF() { if (view !== "nf") { nfFrom = view === "sitrep" ? (S.sitrep && planFresh() ? "brief" : "sitrep") : view === "pf" ? pfFrom : view; NMNF.start(); } window.scrollTo(0, 0); go("nf"); }
function openSF(mode, sym) { if (view !== "sf") sfFrom = view === "sitrep" ? (S.sitrep && planFresh() ? "brief" : "sitrep") : view === "pf" ? pfFrom : view; NMSF.start(mode || "", sym ? { sym: [sym] } : {}); window.scrollTo(0, 0); go("sf"); }
function openPF(o) { if (view !== "pf") { pfFrom = view === "sitrep" ? (S.sitrep && planFresh() ? "brief" : "sitrep") : view; NMPF.enter({ full: o === "full" }); if (o === "fam") NMPF.famStart(); } go("pf"); }
/* Back to one pain check by its id. Coming from a movement, it undoes that step, so Back afterwards goes where the plan was opened from. */
function openPFRun(id) {
  if (!NMPF.enter({ run: id })) { toast("That pain plan isn't there any more."); return openPF(); }
  const t = NAV[NAV.length - 1]; if (view !== "pf" && t && t.v === "pf") { NAV.pop(); go("pf", { back: 1 }); requestAnimationFrame(() => { window.scrollTo(0, t.y || 0); navFocusBack(t.f); }); return; }
  if (view !== "pf") pfFrom = view === "sitrep" ? (S.sitrep && planFresh() ? "brief" : "sitrep") : view === "fit" ? "health" : view; go("pf");
}
function openPain() { if (view !== "pain") { painFrom = view === "sitrep" ? "brief" : view; NMP.reset(); } go("pain"); }
function openHx() { if (view !== "hx") hxFrom = view === "sitrep" ? "brief" : view; go("hx"); }
function openFit(keep) { if (view !== "fit") fitFrom = view === "guide" ? "guides" : view; go("fit", { keep }); }
/* Navigation: an in-app back stack, one browser-history guard so a swipe-back steps back instead of closing the app, and a header Back button. */
const ROOTV = new Set(["sitrep", "brief"]);
const TAB_OF = { rel: "tools", sitrep: "brief", brief: "brief", coach: "brief", list: "list", toys: "toys", fit: "fit", health: "health", hx: "health", pain: "health", dc: "health", food: "health", stim: "health", pf: "health", sf: "health", nf: "health", meds: "health", per: "health", bc: "health", night: "health", trk: "health", mv: "health", pet: "toys", rt: "list", tools: "tools", shop: "tools", sl: "tools", guides: "tools", gset: "tools", dates: "tools", money: "tools", more: "tools", ph: "tools", phw: "tools", prog: "tools", qs: "brief", spot: "tools", skin: "health" };
function tabOf(v) { if (v === "decide") return DH.from() === "bot" ? tabOf("pet") : "tools"; if (v === "task") return taskFrom === "task" ? "list" : tabOf(taskFrom); if (v === "guide") return { health: "health", pf: "health", sf: "health", nf: "health", brief: "brief", sitrep: "brief", list: "list" }[guideFrom] || "tools"; return TAB_OF[v] || v; }
let NAV = [], shownGuide = null, navArmed = false, navExitT = 0;
function navArm() { if (navArmed) return; try { history.pushState({ nm: 1 }, ""); navArmed = true; } catch {} }
function navBack() {
  const mk = $("#marker"); if (mk?.open) { $("#mk-cancel").click(); return true; } /* v340: asks first if marks are unsaved */
  const d = $("#cats[open]") || document.querySelector("dialog[open]"); /* v344: categories open on top of the editor, so they close first */
  if (d) { if (d.id === "editor") { edAskClose(); return true; } /* v327: unsaved task edits are never dropped silently */ if (d.requestClose) d.requestClose(); else d.close(); if (d.open) d.close(); return true; }
  if (PH.back(view)) return true;
  scrMarkBack();
  if (view === "sitrep" && draftSR) { $("#sr-back")?.click(); return true; }
  if (view === "sitrep" && (sosView || triKey)) { ($("#tri-back") || $("#sos-back"))?.click(); return true; }
  if (view === "fit" && NMF.back?.()) return true;
  if (view === "dc" && DC.back()) return true;
  if (view === "food" && FOOD.back()) return true;
  if (view === "stim" && STIM.back()) return true;
  if (view === "mv" && MVT.back()) return true;
  if (view === "pet" && PET.back()) return true;
  if (view === "pf" && NMPF.back()) return true;
  if (view === "sf" && NMSF.back()) return true;
  if (view === "nf" && NMNF.back()) return true;
  if (view === "meds" && MEDS.back()) return true;
  if (view === "bc" && BC.back()) return true;
  if (view === "decide" && DH.back()) return true; // v318: a step back inside Compare two choices
  if (view === "hx" && $("#hx-back") && NAV.length === 0) { go("health", { back: 1 }); return true; }
  if (petWith && petWith.ext && view !== "pet") petWith = null; // v238: started from Today or Coach, so Back goes straight back there
  if (petWith && view !== "pet") { const w = petWith; petWith = null; const t = NAV[NAV.length - 1]; if (t && t.v === "pet") NAV.pop(); if (w.ext) PET.setStay(w); else PET.openStay(); go("pet", { back: 1 }); window.scrollTo(0, 0); return true; } // v230: Back after a task with the bot returns to side by side
  if (view === "task" && taskPet) { const w = taskPet, t = NAV[NAV.length - 1]; taskPet = null; if (t && t.v === "pet") NAV.pop(); PET.openStay(); go("pet", { back: 1 }); window.scrollTo(0, 0); return true; } // v237: back to "What are you working on?" // v236: back to side by side
  const e = NAV.pop();
  if (e) { if (e.v === "guide") guideId = e.g; if (e.v === "task" && e.k) taskId = e.k; if (e.v === "guides") { gOnly = e.o || ""; if (e.q != null) gq = e.q; } go(e.v, { back: 1 }); if (e.y) requestAnimationFrame(() => window.scrollTo(0, e.y)); /* v327: back to where you were on the page */ navFocusBack(e.f); edResume(); return true; }
  if (view === "guide" && guideFrom === "guides") { gOnly = ""; gq = ""; go("guides", { back: 1 }); return true; } /* v331: a guide opened from a shared link goes back to the library, not Today */
  if (!ROOTV.has(view)) { go(S.sitrep && planFresh() ? "brief" : "sitrep", { back: 1 }); return true; }
  return false;
}
addEventListener("popstate", () => {
  navArmed = false;
  if (navBack()) { navArm(); return; }
  toast("Swipe back again to close the app."); clearTimeout(navExitT); navExitT = setTimeout(navArm, 3500);
});
function sosLeave() { /* v327: close SOS and return to the exact place it was opened from */
  const h = sosHold; sosHold = null;
  if (h && h.v === "sitrep") { if (h.d) { draftSR = h.d; sq = h.q; } render(); window.scrollTo(0, h.y || 0); return; }
  const t = NAV[NAV.length - 1];
  if (h && t && t.v === h.v) { NAV.pop(); if (t.v === "guide") guideId = t.g; if (t.v === "task" && t.k) taskId = t.k; if (t.v === "guides") gOnly = t.o || ""; go(t.v, { back: 1 }); requestAnimationFrame(() => window.scrollTo(0, h.y || 0)); edResume(); return; }
  render(); window.scrollTo({ top: 0 });
}
/* v331: Back puts keyboard and screen-reader focus on the guide or button you used, not the top of the page */
function navFocusKey() { const a = document.activeElement; if (!a || !a.closest || !a.closest("#main")) return null; const g = a.closest("[data-guide]"), q = a.closest("[data-qs]"); if (q) return "q:" + q.dataset.qs; return g ? "g:" + g.dataset.guide : a.id ? "#" + a.id : null; }
function navFocusBack(k) { if (!k) return; const find = () => k.startsWith("q:") ? document.querySelector(`#main [data-qs="${CSS.escape(k.slice(2))}"]`) : k.startsWith("g:") ? document.querySelector(`#main [data-guide="${CSS.escape(k.slice(2))}"]`) : document.getElementById(k.slice(1));
  setTimeout(() => { const el = find(); if (el) el.focus({ preventScroll: true }); }, 140); }
/* v339: drop the app name from the header when it would overlap Back, the gear or SOS. Icon stays. */
function fitTop() { const t = $(".top"), br = $(".top .brand"), r = $(".top-r"), k = $("#b-back"); if (!t || !br || !r) return; t.classList.remove("tight", "tighter");
  const B = br.getBoundingClientRect(), R = r.getBoundingClientRect(), K = k && !k.hidden ? k.getBoundingClientRect() : null;
  const hit = (B) => B.right > R.left - 6 || (K && K.right > B.left - 6);
  t.classList.remove("tighter"); if (!hit(B)) return; t.classList.add("tight"); if (hit(br.getBoundingClientRect())) t.classList.add("tighter"); }
window.addEventListener("resize", () => fitTop()); if (window.ResizeObserver) { const ro = new ResizeObserver(() => fitTop()); [".top-r", "#b-back", ".top .brand img, .top .brand svg"].forEach(q => { const n = document.querySelector(q); if (n) ro.observe(n); }); }
function navBtn() { requestAnimationFrame(fitTop); const sb = $("#b-set"); if (sb) { if (view === "more") sb.setAttribute("aria-current", "page"); else sb.removeAttribute("aria-current"); } const b = $("#b-back"); if (b) b.hidden = ROOTV.has(view) && !NAV.length && !sosView && !triKey || (view === "sitrep" && !!draftSR); }
function go(v, o = {}) { if (v === "brief" && !S.sitrep) v = "sitrep"; window.NMTone?.stop(); /* v324: reference note never keeps playing after you move on */ if (view === "fit" && v !== "fit") fitLeave(); if (o.root || (view === "fit" ? o.back && v !== "fit" : v === "fit" && !o.back && !o.keep)) NMF.pfOff(); /* a move opened from a pain plan only leads back there on that visit */ if (view === "food" && v !== "food") FOOD.leave(); if (view === "shop" && v !== "shop") SHOP.leave(); if (view === "rel" && v !== "rel") REL.leave(); /* v327: camera off when leaving the list */ if (view === "mv" && v !== "mv") MVT.leave(); if (view === "pet" && v !== "pet") PET.leave();
  if (v !== view && !o.back) { PH.ser0(); spNow = null; qsSay = ""; }
  if (o.root) { NAV = []; edHold = null; }
  else if (!o.back && v !== view) { const t = NAV[NAV.length - 1]; if (t && t.v === v && (v !== "guide" || t.g === guideId) && !(v === "sitrep" && sosView)) { NAV.pop(); scrMarkBack(); } /* v339: opening SOS is never a Back step, so Back from SOS returns to the screen it was opened from */ else { NAV.push({ v: view, g: shownGuide, o: gOnly, q: gq, k: taskId, y: Math.round(window.scrollY) || 0, f: navFocusKey() }); if (NAV.length > 40) NAV.shift(); } }
  else if (!o.back && v === "guide" && shownGuide && shownGuide !== guideId) NAV.push({ v: "guide", g: shownGuide, y: Math.round(window.scrollY) || 0, f: navFocusKey() });
  navArm(); view = v; snoozeOpen = false; render(); $("#main").focus({ preventScroll: true }); window.scrollTo({ top: 0 }); }

/* Sitrep */
const SR = [
  { k: "time", q: "How much time do you have?", opts: [[15, "15 min"], [30, "30 min"], [60, "1 hour"], [120, "2 hours"], [999, "All day"]] },
  { k: "fuel", q: "How's your energy?", opts: [[1, "Low"], [2, "Some"], [3, "Good"]] },
  { k: "loc", q: "Where are you?", opts: [["home", "Home"], ["work", "Work"], ["school", "School"], ["car", "In the car"], ["waiting", "Waiting room or line"], ["out", "Out and about"], ["bed", "In bed"]] },
  { k: "body", q: "How's your body?", opts: [[1, "Feeling OK"], [2, "Some pain or symptoms"], [3, "Bad day"]] },
  { k: "head", q: "How are you feeling? Pick up to two.", multi: 2, opts: [["overwhelmed", "Overwhelmed"], ["cantstart", "Can't get started"], ["anxious", "Anxious"], ["bored", "Bored"], ["lonely", "Lonely"], ["scattered", "Scattered"], ["hungry", "Hungry"], ["sleep", "Can't sleep"], ["fine", "Fine"]] },
  { k: "fire", auto: true, q: "Anything urgent?", opts: [["today", "Something's due today"], ["overdue", "Something's overdue"], ["none", "Nothing urgent"]] },
  { k: "note", q: "Anything else you want to add? Optional.", text: true },
  { k: "pain", q: "Pain right now, 0 to 10", opts: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => [n, String(n)]) },
  { k: "sleep", q: "Sleep last night", opts: [[1, "Bad"], [2, "OK"], [3, "Good"]] },
  // v137: what kind of symptoms, so the plan can hand you to the right nurse check. Only asked on a pain-or-symptoms day.
  { k: "sym", q: "What kind of symptoms? Tap any that fit.", multi: 3, opts: [["pain", "Pain"], ["sick", "Sick: cold, flu, fever, stomach"], ["tired", "Wiped out"], ["dizzy", "Dizzy or woozy"], ["skin", "Cut, burn, bite, or rash"], ["flare", "Old symptoms flaring (like MS)"]] },
  // v173: what kind of tired. Only asked on a low-energy day, on the optional last screen.
  { k: "tt", q: "What kind of tired? Tap any.", multi: 3, opts: [["body", "Body tired: heavy, weak"], ["brain", "Brain tired: foggy, slow"], ["sleepy", "Sleepy: could nod off"], ["drained", "Drained by people or noise"], ["wired", "Wired but tired"], ["nowhere", "Out of nowhere, rest doesn't fix it"]] }
];
const SRQ = SR.slice(0, 4), SR_N = SRQ.length + 1; // four one-tap questions, then one optional "on your mind" screen
const PLAN_TTL = 3 * 3600e3; // a plan stays put for 3 hours
const planFresh = () => S.sitrep && Date.now() - (S.sitrep.at || 0) < PLAN_TTL;
let sosView = false, sosHold = null; /* v327: what to return to when SOS closes */
const LBL = (k, v) => SR.find((x) => x.k === k)?.opts?.find((o) => o[0] === v)?.[1] || "";
// ---- quick triage (start screen + SOS) ----
let triKey = null;
const TRI_E = [
  ["cpr", "Not breathing or collapsed"], ["choking", "Choking"], ["bleeding", "Bad bleeding"], ["stroke", "Face drooping, slurred speech"], ["isitheart", "Chest pain or pressure"],
  ["seizure", "Seizure"], ["breath", "Trouble breathing or allergic reaction", [["asthma", "Asthma attack, wheezing"], ["isitallergy", "Allergic reaction: swelling, hives, throat tight"], ["cpr", "Not breathing at all"]]],
  ["lowsugar", "Shaky, sweaty, confused (low blood sugar)"], ["burn", "Burn on the skin"],
  ["fire", "Fire or smoke", [["kitchenfire", "Fire in the house or kitchen"], ["wildfire", "Wildfire nearby"], ["burn", "Burn on the skin"]]],
  ["gas", "Gas smell or CO alarm"], ["fallen", "Someone fell, can't get up"],
  ["poison", "Poison or overdose", [["overdose", "Won't wake up, slow breathing (opioid overdose)"]], `<p><b>Not awake or not breathing? Call 911.</b> Otherwise call Poison Help. Free, 24/7, any language. Have the container in hand.</p><div class="cta-row"><a class="btn sos lg" href="tel:911">Call 911</a><a class="btn primary lg" href="tel:18002221222">Call Poison Help<span class="sm"> 1-800-222-1222</span></a></div>`],
  ["crisis", "Thoughts of suicide (you or someone else)", [["support", "Help someone who isn't OK"]], `<p><b>Call or text 988.</b> Suicide and Crisis Lifeline. Free, 24/7. If someone is in immediate danger, call 911.</p><div class="cta-row"><a class="btn primary lg" href="tel:988">Call 988</a><a class="btn ghost lg" href="sms:988">Text 988</a></div>`],
  ["person", "Danger from a person", [["intruder", "Someone broke in"], ["followed", "Being followed"], ["attacker", "Attacker or active threat"], ["grabbed", "Grabbed or held"]]],
  ["pet", "Pet emergency", [["petcpr", "Not breathing or collapsed"], ["petchoke", "Choking, pawing at mouth"], ["petbleed", "Hit by a car or bleeding"], ["petpoison", "Ate something bad"], ["petheat", "Overheated, panting hard"], ["petbloat", "Dog retching, belly swollen"], ["petpee", "Cat straining, can't pee"], ["petsnake", "Snakebite"], ["petseize", "Seizure"], ["peter", "Not sure if it's an emergency"]], `<p><b>Call your vet or the nearest emergency vet, and head there.</b> Call on the way so they're ready. 911 is for people, not pets.</p><div class=\"cta-row\"><a class=\"btn primary lg\" href=\"https://www.google.com/maps/search/emergency+vet+near+me\" target=\"_blank\" rel=\"noopener\">Find an emergency vet</a></div><p class=\"sm\"><b>Ate something toxic?</b> Animal poison lines, open 24/7. Both charge a fee:</p><div class=\"cta-row\"><a class=\"btn ghost\" href=\"tel:18884264435\">ASPCA <span class=\"sm\">(888) 426-4435</span></a><a class=\"btn ghost\" href=\"tel:18557647661\">Pet Poison Helpline <span class=\"sm\">(855) 764-7661</span></a></div>`],
  ["animal", "Dangerous animal", [["bear", "Bear"], ["lion", "Mountain lion"], ["dog", "Aggressive dog"], ["snake", "Snakebite"], ["bees", "Bees or wasps swarming"]]],
  ["wx", "Weather or disaster", [["tornado", "Tornado warning"], ["flood", "Flooding"], ["wildfire", "Wildfire"], ["heat", "Overheating"], ["hypothermia", "Too cold, shivering"], ["nuclear", "Nuclear or radiation alert"], ["power", "Power's out"]]],
  ["outside", "Lost or stranded", [["lost", "Lost outdoors"], ["water", "Need safe water"], ["hypothermia", "Getting too cold"], ["carbreak", "Car broke down"], ["trapped", "Trapped somewhere"]]],
];
const TRI_U = [
  ["car", "Car trouble", [["jump", "Battery dead"], ["flat", "Flat tire"], ["carbreak", "Broke down on the road"]]],
  ["home", "Leak, overflow, or power out at home", [["leak", "Leak or burst pipe"], ["toilet", "Toilet overflowing"], ["power", "Power's out"]]],
  ["money", "Scam or money trouble", [["scam", "Might be a scam"], ["lostwallet", "Lost wallet or phone"], ["medbill", "Bill looks wrong"]]],
  ["mind", "Panicking or overwhelmed", [["anxious", "Anxious, can't settle"], ["calm", "Angry, about to say something"], ["overwhelmed", "Too much at once"], ["feeling", "Don't know what I feel"]]],
  ["body", "In pain or worn out", [["pain", "Pain flare"], ["fatigue", "No energy"], ["hungry", "Haven't eaten"]]],
];
// ---- top 3 on the start screen ----
function dueTag(t) {
  if (!t.due) return "";
  if (isEv(t)) return esc(dueL(t));
  if (t.rep > 0 && (t.lastDone || 0) >= today0() && dueDays(t.due) > 0) return `<b class="plus">Done today</b> · next ${esc(dueLabel(t.due, t.at).replace(/^Due /, ""))}`;
  const d = Math.round((new Date(t.due + "T00:00") - today0()) / DAY), left = atLeft(t);
  if (left != null) return left < 0 ? `<b class="minus">Was due at ${esc(fmtAt(t.at))}</b>` : `<b class="plus">Due at ${esc(fmtAt(t.at))}</b>`;
  if (t.at && d === 1) return `Due tomorrow at ${esc(fmtAt(t.at))}`;
  return d < 0 ? `<b class="minus">${-d} day${d === -1 ? "" : "s"} overdue</b>` : d === 0 ? `<b class="plus">Due today</b>` : d === 1 ? "Due tomorrow" : d < 7 ? `Due in ${d} days` : "";
}
function vTop3(onList) {
  const FL = onList ? "" : `<button class="btn ghost sm" data-go="list">Full list</button>`;
  const R = todayRanked(), resting = active().filter(repResting).length;
  if (!R.length && resting) return `<section class="top3 empty3"><div><h2>Top 3 right now</h2><p class="muted sm">All caught up. ${resting} repeating task${resting === 1 ? " is" : "s are"} done for now and will come back on ${resting === 1 ? "its" : "their"} next date.</p></div><div class="cta-row"><button class="btn ghost sm" data-act="add">Add a task</button>${FL}</div></section>`;
  if (!R.length) return `<section class="top3 empty3"><div><h2>Top 3</h2><p class="muted sm">Your list is empty. Add what's on your plate and your top picks show up here.</p></div><div class="cta-row"><button class="btn ghost sm" data-act="add">Add a task</button><button class="btn ghost sm" id="t3-demo">Add examples</button></div></section>`;
  const top = top3List().slice(0, 3), inT = new Set(top.map((r) => r.t.id));
  const soon = R.filter((r) => r.notNow && !inT.has(r.t.id)).slice(0, 3), soonL = soon.length ? `<p class="t3-soon muted sm"><b>Later:</b> ${soon.map((r) => `${esc(r.t.title)} <span class="t3-when">(${esc(r.why.find((w) => w.k === "tod").txt.replace(/ \(.*\)$/, "").replace(/^Best /, "").replace(/^Not until /, "at "))})</span>`).join(", ")}. Not the right time yet, so they're not in your top 3.</p>` : "";
  if (!top.length) { const nx = R.filter((r) => r.later).sort((a, b) => (a.t.due || "").localeCompare(b.t.due || ""))[0];
    return `<section class="top3 empty3"><div><h2>Top 3 right now</h2><p class="muted sm">Nothing on your list can be done right now.${nx ? ` Next up: ${esc(nx.t.title)}, ${esc(whenLabel(nx.t.due, nx.t.at))}.` : ""} Rest counts.</p>${soonL}</div><div class="cta-row"><button class="btn ghost sm" data-act="add">Add a task</button>${FL}</div></section>`; }
  return `<section class="top3" aria-label="Top 3 tasks">
    <div class="t3-h"><h2>Top 3 right now</h2>${FL}</div>${PET.t3btn()}
    <ol class="t3">${top.map((r) => { const t = r.t, dt = dueTag(t);
      return `<li><button class="t3-main" data-act="open" data-id="${esc(t.id)}"><span class="t3-t">${esc(t.title)}</span><span class="t3-m">${[esc(spentL(t)), effL(t) && EFF[(t.eff || 2) - 1][1], dt].filter(Boolean).join(" · ")}${r.early ? (dt ? "" : " · " + esc(dueL(t))) + " · OK early" : ""}</span>${r.fits ? "" : `<span class="t3-why">${esc(t3Why(r))}</span>`}</button>
        <button class="btn ghost sm t3-b" data-act="start" data-id="${esc(t.id)}" aria-label="Start timer for ${esc(t.title)}">Start</button>
        <button class="btn ghost sm t3-b" data-act="done" data-id="${esc(t.id)}" aria-label="Mark ${esc(t.title)} done">Done</button></li>`; }).join("")}</ol>${soonL}${resting && !onList ? `<p class="muted sm t3-rest">${resting} repeating task${resting === 1 ? "" : "s"} done for now. <button class="linkish" data-go="list">See them</button></p>` : ""}
  </section>`;
}

function vTriage() {
  const all = [...TRI_E, ...TRI_U], k = all.find((x) => x[0] === triKey);
  if (k && (k[2] || k[3])) {
    const urgent = TRI_E.includes(k);
    return `<section class="tri ${urgent ? "e" : "u"}" aria-live="polite">
      <div class="tri-top"><button class="btn ghost sm" id="tri-back" hidden>← Back</button><h1>${esc(k[1])}</h1></div>
      ${k[3] ? `<div class="tri-act">${k[3]}</div>` : ""}
      ${urgent && !k[3] ? `<p class="muted sm">If anyone is hurt or in danger, call 911 first.</p>` : ""}
      ${k[2] ? `<p class="muted sm tri-lead">Or tap the button that matches what's happening to see step-by-step help.</p><div class="tri-grid">${k[2].map(([id, l]) => `<button class="tri-b ${urgent ? "e" : ""}" data-guide="${id}">${esc(l)}</button>`).join("")}</div>` : ""}
      ${urgent && !k[3] ? `<a class="btn sos lg tri-911" href="tel:911">Call 911</a>` : ""}
    </section>`;
  }
  const btn = ([key, l, kids, act], e) => `<button class="tri-b ${e ? "e" : ""}" ${kids || act ? `data-tri="${key}"` : `data-guide="${key}"`}>${esc(l)}${kids || act ? `<span aria-hidden="true">›</span>` : ""}</button>`;
  return `<section class="tri e">
      <div class="tri-head"><div><p class="eyebrow red">Need help now?</p><h1>Is anyone in danger?</h1></div><a class="btn sos" href="tel:911">Call 911</a></div>
      <p class="muted sm">Tap the button that matches what's happening to see step-by-step help.</p>
      <div class="tri-grid">${TRI_E.map((x) => btn(x, 1)).join("")}</div>
    </section>
    <section class="tri u">
      <h2>Something going wrong, but not an emergency?</h2>
      <div class="tri-grid">${TRI_U.map((x) => btn(x, 0)).join("")}</div>
    </section>`;
}
function bTriage(m) {
  $$("[data-guide]", m).forEach((b) => b.onclick = () => { guideFrom = "sitrep"; guideId = b.dataset.guide; go("guide"); });
  $$("[data-tri]", m).forEach((b) => b.onclick = () => { triKey = b.dataset.tri; render(); window.scrollTo({ top: 0 }); });
  const bk = $("#tri-back", m); if (bk) bk.onclick = () => { triKey = null; render(); };
}

/* v331: Get help now. Type what's going on, any time of day, before or after a check-in. Answers with matching guides only:
   no tasks, no chores, no health or Quick log entries. Nothing typed here is saved. "Start fresh" clears only this box and its help. */
let hpQ = "", hpTyped = "", hpLab = ""; /* hpLab: the choice tapped, when the request came from a tap */
let hpTap = null; /* open tap panel: { g: group or null, none: "none of these" shown } */
let planReq = null, hpFold = false; /* a request made before a check-in: kept in memory for that plan only, never saved */
const hpSaid = () => hpLab || hpQ;
/* v339 guided help: taps for people who would rather not type. Each choice is only a plain sentence handed to the same matcher as
   typed words. Nothing here is saved, and picking one records no feeling or symptom. */
const HP_TAPS = [
  ["Feelings or stress", [["Anxious or stressed", "I'm anxious and stressed"], ["Sad or down", "I feel sad and down"], ["Lonely", "I'm lonely"], ["Angry", "I'm angry"], ["Trouble with someone close", "I'm having trouble with someone close to me"], ["Grieving a loss", "I'm grieving a loss"]]],
  ["Body or pain", [["In pain", "I'm in pain"], ["Feeling sick", "I feel sick"], ["Dizzy or lightheaded", "I feel dizzy"], ["Too hot", "I'm too hot"], ["Hungry or haven't eaten", "I'm hungry and need something easy to eat"], ["A symptom that worries me", "A symptom is worrying me. Is it serious?"]]],
  ["Tired or can't sleep", [["Can't sleep", "I can't sleep"], ["Wiped out or low energy", "I'm wiped out and have low energy"], ["Slept badly", "I slept badly"], ["Foggy or can't focus", "I'm foggy and can't focus"]]],
  ["Stuck or deciding", [["Too much to do", "I have too much to do"], ["Can't get started", "I can't get started"], ["Can't decide between two things", "I can't decide between two choices"], ["A worry that keeps looping", "I keep thinking about the same worry"], ["Bills or money", "I need help with bills or money"], ["Paperwork, forms or calls", "I have paperwork, a phone call or an appointment to deal with"]]],
  ["Home, power or getting around", [["Power or lights are out", "The power or lights are out"], ["Lost or need a direction", "I'm lost and need to know which direction to go"], ["Something broke at home", "Something broke at home and needs fixing"], ["Internet is down", "My internet is down"], ["Car trouble", "I have car trouble"], ["Lost something", "I can't find something I lost"]]],
  ["Something to do", [["Bored", "I'm bored"], ["Something for my hands", "I want something to do with my hands"], ["Relax", "I want to relax"], ["Move or stretch", "I want to stretch or get moving"], ["News or fact check", "I want to check the news or a claim"], ["Plan a meal", "I need meal ideas for food at home"]]],
];
function hpTapHTML(top) {
  if (!hpTap) return "";
  const G = HP_TAPS[hpTap.g], b = (l, a) => `<button type="button" class="tri-b" ${a}>${esc(l)}</button>`;
  const h = hpTap.none ? "None of those fit? Try one of these" : G ? G[0] : "What kind of help?";
  const grid = hpTap.none ? b("Browse all guides", "data-tp-guides") + b("Open the Toolbox", "data-tp-tools") + b(top ? "Check in" : "Check in again", "data-tp-ck") + b("Type it instead", "data-tp-type")
    : G ? G[1].map(([l], i) => b(l, `data-tp-c="${i}"`)).join("") : HP_TAPS.map(([l], i) => b(l, `data-tp-g="${i}"`)).join("");
  return `<div class="hp-tap" role="group" aria-labelledby="hp-tap-h"><h3 id="hp-tap-h" tabindex="-1">${esc(h)}</h3>${G && !hpTap.none ? `<p class="muted sm">Pick the closest one. It only finds help. It isn't saved.</p>` : ""}<div class="tri-grid">${grid}</div>
    <div class="cta-row">${hpTap.none ? "" : `<button type="button" class="btn ghost sm" data-tp-none>None of these fit</button>`}<button type="button" class="btn ghost sm" data-tp-back>${G || hpTap.none ? "Back" : "Close"}</button></div></div>`;
}
// Real danger words keep the 911 / 988 line. Family, grief and loss words alone do not.
const HP_CRISIS = /\b(suicid\w*|kill(ed|ing)? (my ?self|(him|her|them)sel(f|ves))|end(ing)? (it all|(my|his|her|their)( own)? life)|(take|taking) (my|his|her|their) own life|want(s|ed)? to die|wanna die|(don ?t|do not) (want to|wanna) (live|be here|be alive|exist)|(feel like|thinking (about|of)|want to|wanna) end(ing)? it(?! with)|nothing (left )?to live for|no reason to live(?! in)|ready to die|(goodbye|suicide) (note|letter)|(jump|jumping) off (a|the) (bridge|roof|building)|sleep forever|never wake up|better off (dead|without me)|hurt(ing)? (my|him|her)self|self.?harm\w*|cut(ting)? myself|overdos\w*)\b/;
const HP_DANGER = /\b(cant breathe|can ?not breathe|(not|isnt|wasnt|arent|stopped) breathing|no pulse|unresponsive|lips are (turning )?blue|chest hurts|(drank|drunk|drinking) (bleach|antifreeze|cleaner|detergent)|strangl\w* me|(said|says|threatened|told me|threatening) (\w+ ){0,3}kill me|(he|she|they) (has|have|had) a gun|locks? me (in|inside)|(took|taken) (my|a|the) whole bottle|(took|taken|swallowed|taking) (too many|all (of )?(my|his|her|their|the)|a (whole )?(bottle|handful|bunch) of) (\w+ )?(pills?|meds|medicine|medication|tablets)|(hits?|beats?|chok(es|ed)|hurts?) me (except|besides|but)|chest (pain|pressure|tight\w*)|(pain|pressure|tightness) in (my|his|her|their) chest|heart attack|stroke|face (is )?droop\w*|slurr\w*|unconscious|passed out|wont wake|not waking|collaps\w*|seizure\w*|choking|bleeding (bad\w*|a lot|heavily|wont stop)|wont stop bleeding|on fire|house fire|smell gas|gas leak|carbon monoxide|broke in|break.?in|intruder|someone (is )?(following|in my house|hitting|threatening)|hitting me|still (hits?|beats?|chok(es|ed)|abuses?|hurts?) me|(he|she|they|partner|husband|wife|boyfriend|girlfriend|dad|mom|father|mother|son|daughter|brother|sister|caregiver) (hits?|beats?|chok(es|ed)|abuses?) me(?! up\b| (at|in) (a |the |our |every )?(chess|checkers|cards|poker|games?|board games?|video games?|races?|\w+ball|tennis|golf|pool|darts)\b)|abusing me|threaten\w* (me|to)|being followed|poison\w*|swallowed|tornado|drowning|allergic reaction|throat (is )?(closing|swelling)|anaphyla\w*|911)\b/;
/* Literal "stuck somewhere" words open the trapped guide. "I feel trapped in my job" does not. */
const HP_TRAP = /\b(trapped|stuck|locked|pinned|caught) (under|in|inside|beneath) (the |a |an |my |someones |some )?(porch|deck|house|basement|crawl ?space|rubble|debris|elevator|lift|car|trunk|closet|room|attic|shed|building|cave|well|ditch)\b/;
/* v331 follow-up: everyday people/work wording goes to the matching guides first. Fuzzy spelling matches
   ("trapped" ~ "tripped") and grief guides without loss words are dropped for these, so a talk with Mom is not grief
   and "trapped in my job" is not a breaker or an emergency. */
const HP_LOSS = /\b(died|dies|dying|death|dead|passed|passing|lost (my|our|a|him|her)|losing (my|our)|funeral|grie\w*|widow\w*|bereave\w*|laid off|fired|broke up|breakup|break up)\b/;
const HP_INT = [
  [/\b(mom|mum|mother|mommy|mummy|ma|dad|father|daddy|parents?|stepmom|stepdad|sister|brother|siblings?|family|aunt|uncle|grandma|grandpa|grandmother|grandfather|in laws?|son|daughter)\b/, /\b(talk\w*|conversations?|convo|discuss\w*|tell|confront\w*|fight\w*|argu\w*|crazy|frustrat\w*|angry|mad|yell\w*|tension|conflict|boundar\w*|difficult|hard|tough|upset|annoy\w*|trapped|stuck)\b/, ["hardfam", "hardperson", "voiceheard", "relfeel"]],
  [/\b(job|work|boss|manager|supervisor|coworkers?|co workers?|workplace|career)\b/, /\b(trapped|stuck|hate|frustrat\w*|angry|mad|stress\w*|burn\w*|quit\w*|miserable|dread\w*|unfair|talk\w*|conversations?|push back|overwhelm\w*)\b/, ["hardboss", "reswork", "ndburn", "interview"]],
  [/\b(marriage|married|relationship|partner|husband|wife|spouse|boyfriend|girlfriend)\b/, /\b(trapped|stuck|fight\w*|argu\w*|frustrat\w*|talk\w*|conversations?|tension|unhappy|distant|repair|hurt\w*)\b/, ["relfeel", "relpace", "relpause", "safedv"]],
];
/* v331 close-out: "lost" means a death for adults and pets ("I lost my mom") but can mean missing for a child.
   A missing person gets the 911 line; bereavement shows grief guides only; "I lost my son" alone shows grief plus a 911 note. */
const HP_KID = "(child|children|kid|kids|son|daughter|baby|toddler|boy|girl|grandson|granddaughter)";
const HP_ADULT = "(mom|mum|mother|dad|father|parents?|grandma|grandpa|grandmother|grandfather|husband|wife|partner|spouse|brother|sister|friend|aunt|uncle)";
const HP_PET = "(dog|cat|pet|puppy|kitten|bird|horse)";
const HP_WHO = `(${HP_KID.slice(1, -1)}|${HP_ADULT.slice(1, -1)})`;
const HP_MISSING = new RegExp(`\\b${HP_WHO} (is |has |has gone |went |was )?(missing|gone missing|wandered off|wandered away|ran away|ran off|not home|never came home)\\b|\\b(cant|can not|cannot) find (my|our|the) ${HP_WHO}\\b|\\blost (my|our|the) ${HP_WHO} (at|in|on) \\w+|\\bmissing (child|kid|person|son|daughter)\\b`);
const HP_BEREAVE = new RegExp(`\\b(lost|losing) (my|our) ${HP_ADULT}\\b|\\b(lost|losing) (my|our) ${HP_PET}\\b`);
const HP_KIDLOST = new RegExp(`\\b(lost|losing) (my|our) ${HP_KID}\\b`);
/* v339: danger words are read in context, one mention at a time. A mention is set aside only when the words right around it plainly say
   it isn't happening now ("no chest pain", "not suicidal"), it's from a story or a question someone asked, or it's long past.
   Everything else, including anything unclear, keeps the urgent line. "Dont want to be alive" and "cant breathe" are danger in themselves,
   not negations of it. Set-aside self-harm and abuse mentions still get a quiet support line. */
const hpRisk = (() => {
  const S1 = (t) => new Set(t.split(" ")), NEG = S1("no not never without isnt arent aint wasnt werent dont doesnt didnt havent hasnt hadnt wont wouldnt nobody neither nor");
  const FILL = S1("have having had has any a an the feeling feel feels felt thinking thoughts thought about considering contemplating planning trying intend intending going to gonna want wanting wanna in my really actually experiencing getting got showing signs sign symptoms of real active actively currently now is was be been being with even at all");
  const STOP = S1("but just only and then though although yet instead because i im ive ill it its is are was am he she they we you what when where how who if while since now still");
  const LIST = /^(or|nor|fever|cough|chills|headaches?|nausea|vomiting|dizz\w*|numb\w*|weak\w*|rash|swelling|pains?|breath|breathing|short\w*|trouble|sweat\w*|faint\w*|bleeding|injur\w*|trauma|droop\w*|slurr\w*|speech|face|chest|heart|attack|seizures?|stroke|suicid\w*|homicidal|sad|depressed|anxious|hopeless|scared|angry|danger|self|harm\w*|hurting|killing|myself)$/;
  const OWN = /^(cant|can not|cannot|not|isnt|wasnt|arent|wont|dont|don t|do not|nothing|no|stopped|better off)\b/, SUBJ = /^(someone|he|she|they|partner|husband|wife|boyfriend|girlfriend|dad|mom|father|mother|son|daughter|brother|sister|caregiver)\b/;
  const MEDIA = "(movies?|films?|shows?|series|episodes?|books?|novels?|stor(?:y|ies)|songs?|lyrics?|podcasts?|documentar(?:y|ies)|articles?|poems?)";
  const PAST_A = /^(\w+ ){0,3}((many |few |\w+ )?(years?|months|decades?) (ago|back)|last year|in (19|20)\d\d|as a (kid|child|teen\w*)|when i was (a |an )?(kid|child|teen\w*|little|young\w*|\d+))\b|^survivors?\b/;
  const PAST_B = /\b(history of|recover(ing|y|ed) from)( (a|my|an))?$|\b(ago|last year|in (19|20)\d\d|as a (kid|child|teen\w*)|when i was (a |an )?(kid|child|teen\w*|little|young\w*|\d+)) (i|he|she|my \w+) (had|was)( (a|an|very))?$/;
  const NOWISH = /\b(again|now|today|tonight|still|lately|this (morning|week)|coming|came back|is back|keeps?|happening|started|began|since|ever|constant\w*)\b/;
  /* what comes right after can take the "no" back */
  const BUT = /\b(but|and|except|yet|though) (i |im |it |part of me |sometimes |lately |maybe |yes )*((might|may|could|will|ill|would)( \w+)?( (hurt|kill|do|die|try|end|cut|be)\b|( ;|$))|(cant stop|keep\w*|almost|nearly|still|sometimes|want to|wanna|have (a plan|thoughts|pills|a gun)|did today)\b|(am|do|did)( ;|$))|\b(but|and|except) (now|last night|today|yesterday|tonight) (i|im|it|he|she)\b|\bnow (i|it|he|she) (am|do|is|does)\b|\b(yet|unless)\b|\bi (might|may) (do|try|be)\b|\bsaid yes\b/;
  /* after "not suicidal": any hint of doubt, a joke, a plan or "I am" keeps it urgent */
  const TAKE = /\b(lied|lying|lie|planning|plan|plans|planned|probably|maybe|perhaps|guess|think|hopefully|haha\w*|lol|jk|kidding|yes|yeah|yep|actually|honestly|for now|not sure|dont know|tried|trying|soon|later|tomorrow|pills|gun|goodbye|will|might|could do|promise|bought|rope|jump\w*|bridge|forever|wont be here|ready|knife|note|voices|do it|made me|alone tonight)\b|\b(i am|i do|i did|i have|i was|it is|im)( (so|it|them|though|again|now|really))?( ;|$)|\b(i am|i do|im|i have) ;/;
  const CALM = /^((at all|anymore|any more|today|right now|now|at the moment|this week|or anything|thoughts?|feelings?|ideation) ?)*($|; |(just|only|nor|or|i need|i want help|i just|but (could use|need|want help|just|im just)|and (feeling|have never|im just|just))\b)/;
  const HAVE = /^(\w+ )?(am i|is it|is this|or is it|or not)\b|\b(just had|had one|not true|wrong)\b|\b(until|till)\b|\bbefore (now|today|this|tonight|yesterday)\b|\b(is|its|it is|came|coming) back\b/, YES = /\b(yes|yeah|i (am|do|did|have|had)|have it|really bad|worse|hurts|its|help|made me|makes me|do it)\b/;
  const LIKE = /\bmore (like|of)\b|\b(but|just|though|its|it is) (\w+ ){0,3}(pressure|tight\w*|squeez\w*|heav\w*|crushing|numb\w*|jaw|arm|faint\w*|dizzy|cant|sweat\w*)\b/;
  const RX = [["crisis", HP_CRISIS], ["trap", HP_TRAP], ["missing", HP_MISSING], ["danger", HP_DANGER]].map(([k, r]) => [k, new RegExp(r.source, "g")]);
  const read = (q) => { /* same words as gqNorm, plus what stood between them: ";" ends a thought, "," a comma, "q" a quote mark */
    const s = String(q || "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/(^|[\s(,:])['\u2018]([^'\u2018\u2019]{3,}?)['\u2019](?=$|[\s.,!?;:)])/g, '$1"$2"').replace(/['\u2019]/g, "");
    const T = [], B = [""]; for (const m of s.matchAll(/([a-z0-9]+)|([^a-z0-9]+)/g)) { if (m[1]) { T.push(m[1]); B[T.length] = ""; } else B[T.length] = (B[T.length] || "") + (/[.;:!?\n\u2013\u2014]|\s-+\s/.test(m[2]) ? ";" : "") + (m[2].includes(",") ? "," : "") + (/["\u201c\u201d\u00ab\u00bb]/.test(m[2]) ? "q" : ""); }
    return { T, B }; };
  const negated = (T, B, a, b, term) => {
    if (OWN.test(term) || SUBJ.test(term)) return false;
    let k = a - 1; const ok = (i, w) => { /* the negating word itself: "not sure", "trying not to", "help me not", "no, my..." and a brand-new problem are not a clear no */
      const pre = T.slice(Math.max(0, i - 7), i).join(" "), mid = T.slice(i + 1, a).join(" "), after = T.slice(b, b + 8).join(" ");
      if (/\b(why|if|or|only|think|sure|know|certain|say|try|tries|trying|help|me|to|how|should|must|could|would|cant|not|never|dont)$/.test(pre) && !/[;,]/.test(B[i])) return false;
      if (/\b(lied|lying|lie|pretend\w*|faking|convince\w*|everyone|everybody)\b/.test(pre) || /\bwant(ing)?\b/.test(mid)) return false; /* "I don't want to hurt myself" is often said by someone at risk: unclear, so it counts */
      if (/\b(is|was|are) (this|it|that|he|she)$/.test(pre)) return false; /* "is this not a stroke" asks */
      if (w === "no" && /^(the|my|it|is|was|been|an?)\b/.test(mid)) return false;
      return !(/^(relief|medicine|meds?)\b/.test(after) || (/^(never|havent|hasnt|hadnt|not|didnt)$/.test(w) && /\b(like this|before|this bad|until|till)\b/.test(after)) || (/^(nobody|one)$/.test(w) && /^(except|but|besides|other than)\b/.test(after)) || /\b(except|besides)$/.test(T.slice(a, b).join(" ")) || (/^(wont|wouldnt)$/.test(w) && /\bagain\b/.test(after))); };
    const is = (i) => NEG.has(T[i]) || (T[i] === "one" && T[i - 1] === "no");
    for (; k >= 0 && !/[;q,]/.test(B[k + 1]); k--) { if (is(k)) return ok(T[k] === "one" ? k - 1 : k, T[k]); if (!FILL.has(T[k])) break; }
    if (k < 0 || B[k + 1].includes(";")) return false;
    /* lists: "no fever or chest pain", "no fever, chest pain, or slurred speech" */
    const last = /^(or|nor)$/.test(T[k]) && k === a - 1; let mid = false; if (!last && B[a].includes(",")) for (let i = b, n = 0; i < T.length && n < 7 && !B[i].includes(";"); i++, n++) { if (/^(or|nor)$/.test(T[i])) { mid = true; break; } if (STOP.has(T[i])) break; }
    if (!last && !mid) return false;
    for (let i = last ? k - 1 : a - 1, n = 0; i >= 0 && n < 9; i--, n++) { if (B[i + 1].includes(";")) return false; if (is(i)) return ok(T[i] === "one" ? i - 1 : i, T[i]); if (!FILL.has(T[i]) && !LIST.test(T[i])) return false; }
    return false; };
  const elsewhere = (T, B, a, b) => { /* a story, a song title, or a question someone asked */
    let L = a, R = b; while (L > 0 && !B[L].includes(";") && !(/^(but|because|so|and)$/.test(T[L - 1]) && /^(i|im|ive|now|he|she|my)$/.test(T[L]))) L--; while (R < T.length && !B[R].includes(";") && !/^(but|because|so|and)$/.test(T[R])) R++;
    const pre = T.slice(L, a).join(" "), post = T.slice(b, R).join(" "), quoted = B.slice(L, a + 1).join("").split("q").length % 2 === 0 && B.slice(b, R + 1).join("").includes("q");
    if (/^suicid/.test(T[a]) && /^(prevention|awareness|squad|doors?|statistics|rates?|research)\b/.test(post)) return true;
    const w = T.slice(a, b).join(" "), me = (x) => /\b(i|im|ive|me|my)\b/.test(x), told = /\b(wrote|writes|writing|written|posted|posts|texted)\b/.test(pre); /* a real person's own words are not a story */
    if (!told && !/\bmakes?\b/.test(pre)) {
      if (quoted && new RegExp(`\\b${MEDIA}\\b( \\w+){0,3}$`).test(pre)) return true;
      const M = new RegExp(`(\\b${MEDIA} (\\w+ )?(about|where|called|titled|named)|\\bcharacters?)( \\w+){0,5}$`).exec(pre); if (M && !me(M[0]) && !me(w)) return true;
      if (!me(pre) && !me(w) && new RegExp(`^(\\w+ ){0,2}(in|from) (a|an|the|this|that) (\\w+ )?${MEDIA}\\b(?! (theater|theatre|store|shop|club))`).test(post)) return true; }
    if (/\b(i|im|been|just) (ask|wonder)\w*\b/.test(pre)) return false; const med = !/suicid|kill|hurt|harm|die|life/.test(w);
    return (!med || /\b(doctor|nurse|therapist|dentist|form|survey|questionnaire)\b/.test(pre)) && /\b(ask(s|ed|ing)?|wonder(ed|s)|question\w*)( (me|us|him|her))?( (if|whether|about|are|do|did|have)\b|$)/.test(pre); };
  const longAgo = (T, B, a, b) => { let L = a, R = b; while (L > 0 && !/[;,]/.test(B[L]) && !/^(but|and)$/.test(T[L - 1])) L--; while (R < T.length && !B[R].includes(";") && !/^(but|and)$/.test(T[R])) R++;
    return (PAST_A.test(T.slice(b, R).join(" ")) || PAST_B.test(T.slice(L, a).join(" "))) && !NOWISH.test(T.slice(L, b + 10).join(" ")) && !OWN.test(T.slice(a, b).join(" ")); };
  const other = (T, B, a) => { const w = T.slice(Math.max(0, a - 7), a).join(" "), m = new RegExp(`\\b(friend|coworker|neighbor|roommate|child|kid|cousin|niece|nephew|student|girl|boy|he|she|they|someone|somebody|${HP_WHO.slice(1, -1)})\\b(?!.*\\b(makes?|made|with)\\b)(.*)$`).exec(w); return !!m && (!/\b(i|im|ive|me)\b/.test(m[m.length - 1]) || /\b(said|says|saying|texted|wrote|posted|told me)\b/.test(m[m.length - 1])); };
  return (q) => {
    const { T, B } = read(q), t = ` ${T.join(" ")} `, out = { crisis: false, trap: false, missing: false, danger: false, other: false, soft: "" }; let own = false;
    RX.forEach(([key, re]) => { for (const m of t.matchAll(re)) {
      const a = t.slice(0, m.index).split(" ").length - (/^\s/.test(m[0]) ? 0 : 2) , w = m[0].trim(), b = a + w.split(" ").length, rest = T.slice(b, b + 20).map((x, i) => (B[b + i].includes(";") && i ? "; " : "") + x).join(" ");
      const aside = key !== "missing" && !HAVE.test(rest) && !(key === "crisis" && TAKE.test(rest)) && !BUT.test(rest) && !(key === "danger" && LIKE.test(rest)) && ((negated(T, B, a, b, w) && (key !== "crisis" || CALM.test(rest))) || (key !== "trap" && !NOWISH.test(rest) && !YES.test(rest) && elsewhere(T, B, a, b)) || longAgo(T, B, a, b));
      if (aside) { if (key === "crisis") out.soft = "crisis"; else if (!out.soft && /\b(me|threaten\w*|following|followed)\b/.test(w)) out.soft = "abuse"; continue; }
      out[key] = true; if (key === "crisis") { if (other(T, B, a)) out.other = true; else own = true; } } });
    out.other = out.other && !own; out.danger = out.crisis || out.trap || out.missing || out.danger; return out; };
})();
function hpIntent(t) { const ids = []; HP_INT.forEach(([a, b, g]) => { if (a.test(t) && b.test(t)) ids.push(...g); }); return [...new Set(ids)]; }
/* v339 guided help: a few plain needs whose best guide has a name nobody would type. Used by typed help, taps and the check-in alike. */
const HP_TOPIC = [
  [/\b(angry|anger|furious|irritated|mad at|so mad|pissed)\b/, ["calm", "feeling"]], [/\b(overwhelm\w*|too (much|many)( \w+)? to do|too many (tasks|things)|too much going on)\b/, ["overwhelmed"]],
  [/\b(cant (start|get started|begin)|procrastinat\w*)\b/, ["cantstart", "carestuck"]], [/\b(wiped out|exhaust\w*|worn out|no energy|low energy|so tired|fatigued?)\b/, ["fatigue", "homefatigue"]],
  [/\b(in pain|pain|hurts|hurting|aching)\b/, ["pain"]], [/\b(hungry|havent eaten|not eaten|starving)\b/, ["hungry", "careeat"]], [/\b(no|dont have|out of)( any)? (food|groceries)\b/, ["pantry", "aidask"]],
  [/\b(foggy|brain fog|cant (focus|concentrate|think straight))\b/, ["coachmorning", "cantstart"]], [/\b(slept (badly|poorly|bad)|bad (night|sleep)|no sleep)\b/, ["fatigue", "sleep"]],
  [/\b(overheat\w*|too hot|im hot|burning up)\b/, ["tempcomfort"]], [/\b(symptom\w* (that )?worr\w*|worried about (a |my )?symptom\w*|is it serious)\b/, ["isitstart"]],
  [/\b(grie(f|v\w*)|mourning)\b/, ["grfstart"]], [/\b(appointment|refills?)\b/, ["meds"]], [/\b(phone calls?|make a call)\b/, ["call"]], [/\b(forms?|paperwork|important papers)\b/, ["papers"]],
  [/\b(bills?|pay rent|short on money)\b/, ["money", "moncut"]], [/\b(broke|broken|repair|fix (it|something)) .*\b(home|house)\b/, ["homecare", "diy"]], [/\b(car trouble|car (wont|died|broke)\w*)\b/, ["carbreak", "jump"]],
  [/\b(internet|wifi|wi fi) (is |went |wont |not )*(down|out|work\w*)\b/, ["netdown"]], [/\b(directions?|find my way|which way)\b/, ["navigate"]], [/\b(trouble with someone close|relationship trouble)\b/, ["hardtalk", "relfeel"]],
];
const HP_COND = { ms: /\b(ms|multiple sclerosis|lesions?|neurolog\w*|demyelinat\w*|optic neuritis|tysabri|ocrevus)\b/, fod: /\b(ibs|fodmap|irritable bowel)\b/, nd: /\b(autis\w*|adhd|audhd|neurodiverg\w*|masking|meltdowns?|shutdowns?|burn ?out|sensory)\b/ };
let HP_SOFT_ = null; const hpSoft = () => HP_SOFT_ ||= new Set(gqToks("have has had feel feeling felt want need just really like get got out way which help think through this that some something about very much right now today find check whether true somewhere"));
const hpCond = (g) => ME_SETS.find(([, , , v]) => (v.grp || []).includes(g.grp) || (v.ids || []).includes(g.id))?.[0];
function hpFind(q) {
  const t0 = " " + gqNorm(q) + " ", K = hpRisk(q), { crisis, trap } = K; let danger = K.danger;
  const q1 = danger ? q : hpPos(q), t = danger ? t0 : ` ${q1} `; /* safety is judged on every danger word in its own context; help is matched on what is actually asked for */
  const missing = HP_MISSING.test(t), bereave = !missing && (HP_BEREAVE.test(t) || HP_KIDLOST.test(t)), kidAmbig = !missing && HP_KIDLOST.test(t) && !/\b(died|death|passed|funeral|stillborn|miscarri\w*)\b/.test(t);
  if (missing) danger = true;
  const intent = hpIntent(t), loss = HP_LOSS.test(t), lossWho = loss && new RegExp(`\\b(${HP_WHO}|${HP_PET})\\b`).test(t), feelStuck = !trap && intent.length && /\b(trapped|stuck)\b/.test(t);
  const R = gSearch(q1), NS = noteScores({ note: q1 });
  const ok = (g) => g && (g.id !== "trapped" || trap) && !meHide(g) && (danger || !URGENT(g)); // emergency guides only when the words say danger
  /* Check-in keyword matches that fit only one of the words ("crash" in "car crash", "tired" in "caregiver tired") don't jump ahead of guides that fit the whole request. Danger wording keeps them all. */
  const hit = new Set((R.hits || []).map((g) => g.id)), nsFirst = ([id]) => danger || !(R.top || []).length || hit.has(id);
  const NSL = [...NS].filter(([, s]) => s >= 45).sort((a, b) => b[1] - a[1]), byId = ([id]) => GUIDES.find((g) => g.id === id);
  const ns = NSL.filter(nsFirst).map(byId), nsLater = NSL.filter((x) => !nsFirst(x) && x[1] >= 80).map(byId); /* strong one-word matches stay, after the whole-request matches */
  let list = [...new Set([...(trap ? [GUIDES.find((g) => g.id === "trapped")] : []), ...ns, ...(R.top || []), ...nsLater, ...(R.inside || [])])].filter(ok);
  if (!loss) list = list.filter((g) => g.grp !== "grief");
  if (bereave) { const gr = list.filter((g) => g.grp === "grief"); list = gr.length ? gr : [GUIDES.find((g) => g.id === "grfdeath")].filter(ok); }
  if (missing) { const kid = new RegExp(`\\b${HP_KID}\\b`).test(t), M = (kid ? ["safekids", "safeolder"] : ["safeolder", "safekids"]).map((id) => GUIDES.find((g) => g.id === id)).filter(ok); list = [...new Set([...M, ...list.filter((g) => g.grp === "safe" && !URGENT(g))])]; }
  else if (lossWho && !bereave) { let gr = list.filter((g) => g.grp === "grief"); if (!gr.length) gr = [GUIDES.find((g) => g.id === (new RegExp(`\\b${HP_PET}\\b`).test(t) ? "grfpet" : "grfdeath"))].filter(ok); list = [...gr, ...list.filter((g) => g.grp !== "grief")]; }
  if (intent.length && !danger && !lossWho) { const IG = intent.map((id) => GUIDES.find((g) => g.id === id)).filter(ok), grps = new Set(IG.map((g) => g.grp)); list = [...new Set([...IG, ...list.filter((g) => grps.has(g.grp))])]; }
  const more = [...new Set([...(R.top || []), ...(R.inside || [])])].filter((g) => URGENT(g) && !ok(g) && g.id !== "trapped" && !meHide(g));
  const topic = missing || crisis || bereave ? [] : [...new Set(HP_TOPIC.filter(([re]) => re.test(t)).flatMap(([, g]) => g))].map((id) => GUIDES.find((g) => g.id === id)).filter(ok);
  if (topic.length && !danger && !lossWho) list = [...new Set([...(intent.length ? list.slice(0, 2) : []), ...topic, ...list])];
  /* v339: guides for one condition (MS, IBS, autism/ADHD) are kept but go last, and never count as a close fit,
     unless the words name that condition. Sadness alone is not MS. */
  const condOK = (g) => !hpCond(g) || HP_COND[hpCond(g)].test(t) || intent.includes(g.id);
  list = danger ? list.filter(condOK) : [...list.filter(condOK), ...list.filter((g) => !condOK(g))]; /* beside urgent words, a condition guide shows only when the condition was named */
  const Q = gqToks(q1).filter((w) => !GQ_STOP.has(w));
  const broad = list.length > 6 && Q.length <= 1;
  /* v338: a guide counts as a close fit only when it was picked on purpose (danger, loss, people/work wording) or
     matches most of the words typed. One shared word ("bread" in "bake sourdough bread") is "might be related". */
  const sure = new Set([...(trap ? ["trapped"] : []), ...(missing || bereave || lossWho || danger ? list.map((g) => g.id) : []), ...intent, ...topic.map((g) => g.id), ...NSL.filter(([, s]) => s >= 80).map(([id]) => id)]);
  let strong = list.filter((g) => condOK(g) && (sure.has(g.id) || (!topic.length && (R.cov?.get(g.id) || 0) >= .6)));
  const ed = /\b(eating disorder|anorexi\w*|bulimi\w*|binge\w*|purg\w*)\b/.test(t); /* no food logging offered for eating-disorder wording */
  const tools = danger ? [] : hpRes(t, !loss && !bereave).filter((x) => !(ed && x[0] === "food")).slice(0, 4);
  /* v339: when an app tool fits plain wording, a guide counts as a fit only if that tool lists it as related or its title
     names a word typed. One-word overlaps ("election" in a family-planning guide) are not offered as answers. */
  const toolMode = tools.length && !danger && !loss && !intent.length && !missing && !bereave;
  if (toolMode) {
    const W = gqToks(t.replace(/\b(sick (of|and tired)|hurt my feelings)\b/g, " ")).filter((w) => !GQ_STOP.has(w) && !hpSoft().has(w) && w.length > 2), byT = (g) => { const T = new Set(gqToks(g.title)); return W.some((w) => T.has(w)); };
    const named = (g) => hpCond(g) && HP_COND[hpCond(g)].test(t);
    const linked = tools.slice(0, 2).flatMap((x) => x[5] || []).map((id) => GUIDES.find((g) => g.id === id)).filter((g) => ok(g) && condOK(g));
    strong = [...new Set([...topic, ...linked, ...strong.filter(named), ...(topic.length || linked.length || tools[0][0] === "sl" ? [] : list.filter((g) => condOK(g) && byT(g)))])];
    list = [...new Set([...strong, ...list])];
  }
  return { crisis, danger, soft: danger ? "" : K.soft, other: K.other, missing, loss: loss || bereave, kidAmbig, list, more, strong, tools, toolMode, broad: broad && !bereave && !missing, feelStuck, close: list.length ? [] : (R.close || []).filter((g) => ok(g) && (loss || g.grp !== "grief")) };
}
/* v338: one typed-help engine. It offers the app's own tools as well as guides. Each route below is the same one the
   Toolbox, Start shortcuts or tabs use. Tool words are kept narrow so a tool shows only when it plainly fits. */
/* v339: one shared list of the app's own tools, toys, helper bot and phone tools that typed help can offer.
   Each entry: key, name, what it does, "need" phrases, "ex" phrases that mean something else (dark spot on skin, North Korea,
   dark thoughts), an optional on/off check, and a weight for ranking. Words after "not", "never", "dont want" and similar are
   ignored ("not sad, just bored" is bored). Offering a tool never saves anything; it only opens the tool. */
const HP_RES = [
  { k: "coach", g: ["coachpick"], n: "Just tell me what to do", d: "Picks one thing from your List for right now.", w: 3, need: /\b(what (should|do) i do( next| now| first)?|where (do i|to) (start|begin)|too (much|many)( \w+)? to do|too many (tasks|things)|dont know (what to do|where to start)|not sure what to do|cant (get started|start|decide what to do))\b/ },
  { k: "money", n: "Money", d: "Bills, spending and a short money check.", w: 3, need: /\b(bills?|budget\w*|money|spending|overspen\w*|debt|rent|paycheck|savings?|(im |am |were |are |so |dead |flat )broke)\b/, on: () => pickOn("money") },
  { k: "dates", n: "Dates", d: "Birthdays and other dates to remember.", w: 2, need: /\b(birthday\w*|anniversar\w*|remember (a |the |important )?dates?|forget\w* (birthdays?|dates?))\b/ },
  { k: "food", n: "Food", d: "Log what you ate and get easy food ideas.", w: 2, need: /\b(eat\w*|food|meals?|protein|hungry|snacks?|nutrition)\b/, on: () => foodOn() },
  { k: "shop", n: "Shopping list", d: "Keep the list of what to buy.", w: 2, need: /\b(grocer\w*|shopping( list)?|buy list)\b/ },
  { k: "rt", n: "Routines", d: "Daily steps you can check off, like meds or teeth.", w: 2, need: /\b(routines?|habits?|forget\w* (to )?(take )?(my )?(meds|medicine|pills|brush\w*|teeth|shower\w*)|remember to (take|brush|shower))\b/ },
  { k: "spot", n: "Where I put it", d: "Note where you put things so you can find them later.", w: 2, need: /\b(where (did )?i (put|left|leave)|lost my (keys?|wallet|phone|glasses|remote|passport|charger)|cant find my (keys?|wallet|phone|glasses|remote|passport|charger)|misplac\w*|(cant find|lost) something)\b/ },
  ...[["", "Photo help", "Use a picture to find, understand or sort out something.", 2, /\b(photo help|(use|using|with|from|take) (a |my |this )?(photo|picture)s?( of (it|this|that|something))? to|(help|look) (me )?with (a|this|my) (photo|picture))\b/],
    ["find", "Needle in a Haystack", "Find a small item in a busy picture.", 3, /\b(needle in a haystack|(find|spot|see|locate) (it|this|that|something|\w+) in (a|this|my|the) (photo|picture|mess|pile|clutter))\b/],
    ["controls", "Explain these controls", "Understand a panel, remote or buttons from a picture.", 3, /\b((explain|understand|figure out|work|use|read) (these|this|the|my) (\w+ )?(controls|control panel|remote|buttons|dials?|knobs?)|what (does|do) (this|these) (buttons?|knobs?|dials?|symbols?) (do|mean))\b/],
    ["read", "Read and explain", "Make a letter or notice easier to understand.", 3, /\b((understand|explain|read) (this|a|my|the) (letter|notice|bill|form|instructions|paperwork)|what (does|do) (this|these) (letter|notice|form|instructions) (say|mean))\b/],
    ["problem", "Describe the problem", "Write up a problem for support or repair, from a picture.", 3, /\b((describe|explain) (the|this|a|my) problem to|(call|contact|email) (customer |tech )?(support|repair)|what (do i|to) tell (the )?(repair\w*|plumber|mechanic|landlord|support))\b/],
    ["pack", "Help me pack", "Check laid-out things against a trip or list.", 3, /\b(help me pack|(what|did) (do i |should i |to |i )pack|packing (list|for|a bag)|check my packing)\b/],
    ["belong", "Where does this belong?", "Find where a loose part goes.", 3, /\b(where (does|do) (this|these) (go|belong|come from)|what (is|does) this (part|piece|screw) (from|for|go to)|(mystery|loose|leftover|extra) (part|screw|piece))\b/],
    ["skin", "Skin, hair & nails", "Keep and compare dated photos of one concern.", 1, /\b((photo|picture|track|compare)\w* (\w+ ){0,3}(mole|rash|spot|nail|hairline|vitiligo|skin)|(mole|rash|nail|vitiligo) (photo|picture)s?)\b/]
  ].map(([k, n, d, w, need]) => ({ k: k ? "ph_" + k : "ph", n, d, w, need })),
  { k: "decide", g: ["coachpick"], n: "Compare two choices", d: "Weigh two options side by side.", w: 3, need: /\b(decid\w*|decision\w*|choose|choosing|choice\w*|torn between|pros and cons|which (one|option) (should|to)|make up my mind|weigh\w* (up )?(my |the )?options|think\w* (it|this|that|things) (all )?(through|over)|figure out what to do)\b|\bshould i( \w+){1,4} or\b/ },
  { k: "soc", g: ["socguide"], n: "Untangle a thought", d: "Questions that help you look at a worrying thought.", w: 2, need: /\b(cant stop thinking|keep thinking|overthink\w*|ruminat\w*|spiral\w*|racing thoughts|mind (is |keeps )?racing|stuck in my head|worst case|what if|worri\w*|untangle|sort (out )?my (thoughts|head)|think\w* (it|this|that|things) (all )?through|dark thoughts)\b/ },
  { k: "rel", g: ["feeling", "relfeel"], n: "Feelings and relationship journal", d: "Write down feelings and talks with someone close.", w: 3, need: /\b(journal\w*|write (it|this|my feelings) down|relationship|marriage|couples?|partner|argu\w* with|fight\w* with|sad\w*|feel\w* (down|low|blue|empty|awful|terrible|bad)|depress\w*|lonely|crying|cried|cry|tears|upset|heartbr\w*|feelings?|emotion\w*|unhappy|not (\w+ )?happy|miserable|angry|grie(f|v\w*)|trouble with someone close|hurt my feelings)\b/, ex: /\bnot (feeling|feel) (well|good|great|right|ok|okay)\b/ },
  { k: "sl", n: "News and fact check", d: "Builds a fact-check request for Perplexity.", w: 3, need: /\b(news|check (a|the|this) claim|headlines?|current events?|whats (going on|happening) in the world|world events|elections?|vote|voting|voters?|ballots?|candidates?|politic\w*|presidents?|presidential|congress|senate|campaign|primaries|breaking|fact ?check\w*|is (it|this|that) true|rumou?rs?|misinformation|disinformation|fake news|propaganda)\b/ },
  { k: "pf", n: "Pain finder", d: "Tap where it hurts for matching guides.", w: 2, need: /\b(pain|hurt(s|ing)?|aches?|aching|sore)\b/, ex: /\bhurt my feelings\b/, on: () => pickOn("health") },
  { k: "sf", n: "Feeling sick check", d: "A few taps to sort out how sick you feel.", w: 2, need: /\b(sick|fever|nause\w*|vomit\w*|throw\w* up|flu|dizzy|lightheaded|unwell|not (feeling|feel) (well|good|great|right|ok|okay))\b/, ex: /\bsick (of|and tired)\b/, on: () => pickOn("health") },
  { k: "tired", g: ["fatigue"], n: "Wiped out check", d: "A few taps to sort out what kind of tired, and what helps.", w: 2, need: /\b(wiped out|exhaust\w*|worn out|no energy|low energy|so tired|fatigued?|drained)\b/, on: () => pickOn("health") },
  { k: "breathe", g: ["anxious"], n: "Breathe", d: "A calm breathing pace to follow.", w: 3, need: /\b(anxious|anxiety|panic\w*|calm (down|myself)|breath(e|ing) (exercise|help)|angry|nervous|stress\w*|relax\w*|unwind|tense|wound up|on edge|overwhelm\w*|decompress|chill out)\b/ },
  { k: "garden", n: "Rock garden", d: "Rake the sand and move stones. Slow and quiet.", w: 1, need: /\b(relax\w*|unwind|calm\w*|stress\w*|zen|wind down|decompress|chill out|something soothing|quiet my mind)\b/ },
  { k: "pet", g: ["lonely"], n: "Helper bot", d: "Your bot can keep you company, breathe with you or give a heavy-blanket hug.", w: 1, need: /\b(lonely|alone|company|someone to talk to|need a friend|need a hug|hug|relax\w*|unwind|comfort\w*|(helper|my) bot)\b/ },
  { k: "bc_rescue", n: "Throat closed up", d: "Breathing steps for a throat spasm. Opens straight to them.", w: 4, need: /\b(laryngospasms?|throat (spasms?|(is |just |keeps? )?(clos\w*|seiz\w*|lock\w*))|(vocal cords?) (spasm|clos|lock)\w*)\b/ },
  { k: "bc_swallow", n: "Safer swallowing", d: "Sitting, small bites, and when to get checked.", w: 3, need: /\b((trouble|hard|difficulty|problems?) (with )?swallow\w*|dysphagia|swallowing (safely|problems?|trouble))\b/ },
  { k: "bc_bladder", n: "Bladder help", d: "Emptying more fully, slow starts, and timed trips.", w: 3, need: /\b(neurogenic bladder|(cant|trouble|hard to|not) (fully )?(empty\w*|start) (my )?(bladder|pee\w*|peeing)|trouble (peeing|urinating)|dribbl\w* (after )?(pee\w*)?|double void\w*|bladder (help|trouble|problems?))\b/ },
  { k: "bc_bowel", n: "Bowel help", d: "Timing, sitting position, massage, fiber and fluids.", w: 3, need: /\b(constipat\w*|neurogenic bowel|(cant|trouble|hard to) (poop\w*|go number two)|bowel (help|trouble|problems?|routine))\b/ },
  { k: "night", g: ["sleep"], n: "Can't sleep", d: "Quiet help for awake-at-night.", w: 3, need: /\b(cant (\w+ )?sleep|insomnia|(wide )?awake (at night|all night)|up all night|(cant|to) fall asleep|stay asleep|(not|never|barely|hardly) (\w+ )?sleep(ing)?|no sleep)\b/ },
  { k: "fit", n: "Exercise", d: "Gentle moves, stretches and plans.", w: 2, need: /\b(exercis\w*|stretch\w*|work ?out|get moving|move more|yoga|balance)\b/ },
  { k: "toys", g: ["bored", "stim"], n: "Fidget toys", d: "Something for your hands, or for slowing down.", w: 2, need: /\b(fidget\w*|bored|boredom|restless|stim\w*|distract\w*|something to do with my hands)\b/ },
  { k: "flash", g: ["power"], n: "Flashlight", d: "Turns your screen into a light. Red is easiest on night eyes.", w: 3, need: /\b(flashlight|torch|dark|darkness|pitch black|need (a |some )?light|(no |without (any |the |my )?)(light|lights|power|electricity)|power (is |went )?out|power outage|blackout|lights? (went|are|is) out|cant see (anything|in the dark)?)\b/,
    ex: /\b(dark (spots?|patch\w*|moles?|marks?|skin|circles?|urine|pee|poop|stools?|blood|thoughts?|mood|place|humor|chocolate|mode|theme|web|souls?|times?|past|side|lines?|bruis\w*|freckles?|areas?|colou?r\w*|nails?|stains?)|(spot|patch|mole|mark|area|freckle|skin|rash|bruise|nail|stool|urine|pee|poop)\w* (\w+ ){0,3}dark\w*|dark\w* (\w+ ){0,3}(skin|mole|rash|bruise))\b/ },
  { k: "comp", g: ["navigate"], n: "Compass", d: "Shows which way you're facing. Mark a direction and follow it.", w: 3, need: /\b(compass|north|south|east|west|which (way|direction) (is|am i|do i|to)|what direction|which direction|get my bearings|lost (in the woods|outside|on a trail|hiking)|find my way back|sense of direction)\b/,
    ex: /\b((north|south) (korea\w*|carolina\w*|dakota\w*|pole|america\w*|africa\w*|sudan\w*|sea|star|face|side|end|shore|county|london|texas)|(east|west) (coast|virginia|side|end|indies|bank|germany|africa|texas|london)|middle east|far east|(north|south|east|west)ern|true north|direction (in|for|with) (my )?life|life direction)\b/ },
];
/* v339 guided help: what the words actually ask for. Things a person says they do NOT have are dropped before matching, by meaning
   rather than by phrase: a negation covers its fillers ("in", "really", "any", "back"), the word it lands on, and any "or" list after it.
   It stops at commas, "but", "just" and similar. Kept: missing good things ("not sleeping", "not sure what to do", "no power",
   "dont have food"), "not just sad", and "dont want to be alone". Danger and crisis wording is read separately, in hpRisk. */
const NG = (() => {
  const S1 = (t) => new Set(t.split(" ")), NOT = S1("not never isnt arent wasnt werent aint no without neither nor cannot_be"), DONT = S1("dont doesnt didnt havent hasnt hadnt");
  const FILL = S1("mind really feeling feel feels felt very so that too much many at all in on to want wants wanted wanna need needs have having had has been be being get getting got a an any the my your this these of with under quite exactly actually even particularly currently going experiencing suffering from about more longer kind sort type because back neck knee hip leg foot arm hand shoulder head chest stomach belly tooth jaw joint muscle nerve body bad severe serious horrible awful terrible real physical mental emotional");
  const END = S1("but just only and so then though although yet instead still i im ive it its is are was he she they we you what where when how which if while since , ;"), WANT = S1("want wants wanted wanna"), HAVE = S1("have having had has get getting got");
  const GOOD = /^(sleep\w*|slept|asleep|eat|eating|eaten|ate|breath\w*|work|works|working|able|sure|enough|ok|okay|well|good|great|happy|safe|calm|fine|cop(e|ing)|relax\w*|know\w*|understand\w*|remember\w*|find\w*|focus\w*|motivated|allowed|showered|bathed|brushed|taken)$/;
  const LACK = /^(power|lights?|electric\w*|water|heat|heating|ac|air|internet|wifi|wi|signal|service|money|cash|food|groceries|sleep|energy|motivation|focus|one|idea|clue|friends?|gas|fuel|job|time|plan|way|ride|car|help|meds|medicine|insurance|home|place|phone|reason|hope)$/;
  const ST = "(pain|painful|hurt\\w*|ach(e|es|ing|y)|cramp\\w*|sore\\w*|sick|ill|fever\\w*|naus\\w*|vomit\\w*|dizz\\w*|sad\\w*|depress\\w*|lonely|alone|anxi\\w*|panic\\w*|stress\\w*|worr\\w*|nervous|overwhelm\\w*|angry|mad|upset|scared|afraid|tired|exhaust\\w*|fatigue\\w*|sleepy|bored|boredom|hungry|thirsty|hot|cold|numb\\w*|weak\\w*|tingl\\w*|bleeding|stuck|lost|restless|tense|down|crying|grie\\w*|symptoms?)", STR = new RegExp(`^${ST}$`);
  const POST = [new RegExp(`\\b${ST} (is |has |have |are |went |did |all )*(gone|away|over with|under control|not (the |a |an |my )?(problem|issue|reason))\\b`, "g"), new RegExp(`\\b${ST} (isnt|arent) (the |a |an |my )?(problem|issue|reason)\\b`, "g"), /\b(pain|symptom) free\b/g, /\bstopped (hurting|aching)\b/g, /\bnothing (hurts|aches)\b/g];
  return (q) => {
    const T0 = String(q || "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/['\u2019]/g, "").replace(/\bcan not\b|\bcannot\b/g, "cant").replace(/\b(do|does|did|is|are|was|were|have|has|had) not\b/g, "$1nt").replace(/\bcant\b/g, "cant").replace(/[.;:!?\n]+|\s[-\u2013\u2014]+\s|\u2014/g, " ; ").replace(/,/g, " , ").replace(/[^a-z0-9,;]+/g, " ").trim(), T = POST.reduce((x, re) => x.replace(re, " ; "), T0).split(" ").filter(Boolean);
    const drop = new Set(), at = (i) => T[i] ?? ";";
    for (let i = 0; i < T.length; i++) {
      const isDont = DONT.has(T[i]); if (!NOT.has(T[i]) && !isDont) continue;
      if (/^(why|if|or)$/.test(at(i - 1))) continue;
      let want = false, have = T[i] === "no" || T[i] === "without", got = false, j = i + 1, cut = -1;
      const head = () => { /* one thing being negated, from j; returns the index after it, or -1 to leave the words alone */
        let k = j, fills = 0;
        while (FILL.has(at(k)) && !END.has(at(k))) { if (WANT.has(at(k))) want = true; if (HAVE.has(at(k))) have = true; k++; fills++; }
        const w = at(k); if (END.has(w)) return fills && !isDont && !/^(just|only)$/.test(w) ? k : fills && isDont && (want || have) && END.has(w) ? k : -1;
        const st = STR.test(w); if (isDont && !fills && !st) return -1;
        if (!want && GOOD.test(w)) return -1; if (have && LACK.test(w)) return -1; if (want && st) return -1;
        k++; if (!st && have && STR.test(at(k))) k++; return k; };
      cut = head(); if (cut < 0) continue; got = true;
      for (let guard = 0; got && guard < 8; guard++) { got = false; let k = cut; if (at(k) === ",") k++;
        if (/^(or|nor)$/.test(at(k))) { j = k + 1; const e = head(); if (e > j) { cut = e; got = true; } }
        else if (at(cut) === "," && !END.has(at(k))) { /* "not sad, anxious, or lonely": only when an "or" really follows */
          let m = k, w = 0; while (m < T.length && w < 9 && !/^(or|nor|;)$/.test(at(m)) && (at(m) === "," || !END.has(at(m)))) { m++; w++; }
          if (/^(or|nor)$/.test(at(m))) { cut = m; got = true; } } }
      for (let x = i; x < cut; x++) drop.add(x); i = cut - 1;
    }
    const o = T.filter((w, i) => !drop.has(i) && w !== "," && w !== ";").join(" ");
    return o;
  };
})();
const hpPos = (q) => NG(q);
/* t is text already passed through hpPos. calm: false leaves out toys and the bot (grief wording). */
function hpRes(t, calm = true) {
  const sc = []; t = ` ${t} `;
  HP_RES.forEach((r, i) => {
    if (r.on && !r.on() || (!calm && HP_PLAY.has(r.k))) return;
    const n = ((r.ex ? t.replace(r.ex, " ") : t).match(new RegExp(r.need.source, "g")) || []).length;
    if (n) sc.push([r, r.w * 10 + Math.min(n, 3) * 4 - i * 0.01]);
  });
  /* A plain practical need comes first and alone: no garden or bot beside "stressed about money" unless asked for by name. */
  const work = sc.some(([r]) => HP_WORK.has(r.k)), named = /\b(garden|zen|bot|hug|lonely|alone|company|bored|boredom|fidget\w*|relax\w*|unwind)\b/.test(t);
  return sc.filter(([r]) => !work || named || !HP_PLAY.has(r.k)).sort((a, b) => b[1] - a[1]).map(([r]) => [r.k, r.k === "pet" && window.PET && PET.rawName && PET.rawName() ? PET.rawName() : r.n, r.d, r.need, r.on, r.g || []]);
}
const HP_PLAY = new Set(["toys", "garden", "pet"]), HP_WORK = new Set(["coach", "money", "dates", "food", "shop", "rt", "spot", "decide", "sl", "pf", "sf", "tired", "flash", "comp"]);
const hpToolBtn = ([k, n, d]) => { const at = k === "food" ? "data-food" : k === "soc" ? "data-soc" : k === "breathe" || k === "garden" ? `data-clk="${k}"` : k === "flash" || k === "comp" ? `data-hp-kit="${k}"` : `data-hp-tool="${k}"`;
  return `<button class="tool hp-tool" ${at}><span class="tool-t"><b>${esc(n)}</b><span class="muted sm">${esc(d)}</span></span></button>`; };
function hpRoute(k) {
  if (k === "coach") return COACH.open();
  if (k === "pf") return openPF(); if (k === "sf") return openSF(); if (k === "tired") return openSF("tired");
  if (k === "night") { NIGHT.start(true); return go("night"); }
  if (k.startsWith("bc")) { BC.start(k.slice(3)); return go("bc"); }
  if (k === "decide") DH.start("toolbox");
  if (k.startsWith("ph_")) return PH.open(k.slice(3));
  go(k);
}
/* v338: the request sent to Perplexity is built from the words typed, plus only the check-in answers the person ticks.
   Nothing else (health history, journal, records) is ever added. The full text is shown before it can be sent. */
let hpPick = new Set(), hpPickAt = 0, hpPickK = "";
/* v338: ticks belong to one check-in and one request (typed words or one guide). Anything new starts with nothing ticked. */
function hpPicks(k = hpQ) { const a = S.lastSitrep?.at || 0; if (a !== hpPickAt || k !== hpPickK) { hpPick = new Set(); hpPickAt = a; hpPickK = k; } return hpPick; }
function hpCtx() { const sr = S.lastSitrep; return sr && sr.at && !sr.blank && Date.now() - sr.at < 864e5 ? readPairs(sr) : []; }
function hpPrompt(q, k = hpQ) {
  const P = hpCtx().filter((_, i) => hpPicks(k).has(i)).map(([n, v]) => `${n}: ${v}`);
  return `${q.trim().replace(/[.?!]*$/, ".")}\n\nPlease help me with this. I'm a beginner. Give plain, short steps in order, starting with what to do first.${P.length ? `\nThings that may matter: ${P.join("; ")}.` : ""}\nIf something I didn't say would change the answer in an important way, ask me up to 2 short questions, but still give me a safe first step. Cite sources where useful. If anyone could be in danger, tell me to call 911 first.`;
}
function hpAsk(q, main, k = hpQ, label = "Ask Perplexity") {
  const C = hpCtx(), txt = hpPrompt(q, k);
  const ck = C.length ? `<fieldset class="hp-ctx"><legend class="sm">Add from your check-in? Off unless you tick it.</legend>${C.map(([n, v], i) => `<label class="ck"><input type="checkbox" data-hp-ctx="${i}"${hpPicks(k).has(i) ? " checked" : ""}> ${esc(n)}: ${esc(v)}</label>`).join("")}</fieldset>` : "";
  return `<div class="hp-ask">${ck}<details class="hp-prev"><summary>See exactly what Perplexity gets</summary><pre class="hp-txt">${esc(txt)}</pre></details>
    <p class="muted fine">Opens Perplexity in your browser with this text. Nothing is sent until you tap it.</p>
    ${askBtn(txt, label).replace("btn ghost ask", main ? "btn primary ask" : "btn ghost ask")}</div>`;
}
function hpOut(q) {
  /* v339: when an app tool fits and no guide fits closely, loosely related guides are not shown as answers. */
  const F = hpFind(q), weak = !F.strong.length, hideWeak = weak && F.tools.length && !F.broad && !F.danger, top = hideWeak ? [] : F.toolMode ? F.strong.slice(0, 3) : (weak ? F.list.slice(0, 2) : F.strong.concat(F.list.filter((g) => !F.strong.includes(g))).slice(0, F.broad ? 5 : 3));
  const sos = F.crisis ? `<div class="hp-sos" role="alert"><p><b>${F.other ? "If someone might hurt themselves, call or text 988 now." : "If you might hurt yourself, call or text 988 now."}</b> Danger right now: call 911.${F.other ? ` <button class="lnk" data-guide="support">Help a friend in crisis</button>` : ""}</p><div class="cta-row"><a class="btn sos sm" href="tel:988">Call 988</a><a class="btn ghost sm" href="sms:988">Text 988</a><a class="btn sos sm" href="tel:911">Call 911</a></div></div>`
    : F.missing ? `<div class="hp-sos" role="alert"><p><b>Someone missing right now? Call 911 now.</b> Have a recent photo and what they were wearing ready.</p><div class="cta-row"><a class="btn sos sm" href="tel:911">Call 911</a></div></div>`
    : F.danger ? `<div class="hp-sos" role="alert"><p><b>If anyone is in danger, call 911 now.</b></p><div class="cta-row"><a class="btn sos sm" href="tel:911">Call 911</a><button class="btn ghost sm" data-hp-sos>Emergency quick steps</button></div></div>` : "";
  const soft = F.soft === "crisis" ? `<p class="sm hp-soft">If thoughts of suicide or self-harm are part of this, for you or someone else, you can call or text <a href="tel:988">988</a> any time.</p>`
    : F.soft === "abuse" ? `<p class="sm hp-soft">If someone is hurting or scaring you, see <button class="lnk" data-guide="safedv">When the Danger Is Someone You Know</button>. In danger now: call <a href="tel:911">911</a>.</p>` : ""; /* mentioned, but not as happening now */
  const head = F.broad ? `<p class="sg-h">That could mean a few things. Pick the closest one, or add a few words about who or what.</p>`
    : top.length && weak ? `<p class="sg-h">No guide fits that closely. ${top.length === 1 ? "This one" : "These"} might be related. For a full answer, ask Perplexity.</p>`
    : top.length ? `<p class="sg-h">${top.length === 1 ? "This guide fits" : "These guides fit, best first"}. Works offline.</p>`
    : hideWeak ? "" : F.close.length ? `<p class="sg-h">Not sure what fits. Did you mean one of these?</p>` : `<p class="muted sm">No guide matches those words. Try other words, or search all the guides.</p>`;
  const tiles = (top.length ? top : hideWeak ? [] : F.close.slice(0, 4)).map(gTileC).join("");
  const kidNote = F.kidAmbig ? `<p class="muted fine">If your child is missing right now, not a death, call <a href="tel:911">911</a> now.</p>` : "";
  const stuck = F.feelStuck && !F.danger ? `<p class="muted fine">Feeling stuck, not physically trapped? These fit. If someone is keeping you there or hurting you, see <button class="lnk" data-guide="safedv">When the Danger Is Someone You Know</button>. If it ever feels like too much, you can call or text <a href="tel:988">988</a> any time.</p>` : "";
  const n = F.list.length, noFit = weak && !F.broad && !F.tools.length;
  const tools = F.tools.length ? `<p class="sg-h">${F.tools.length === 1 ? "This tool in the app fits" : "These tools in the app fit"}</p><div class="hp-tools">${F.tools.map(hpToolBtn).join("")}</div>` : "";
  const you = hpLab && q === hpQ ? `<p class="hp-you" id="hp-you" tabindex="-1"><span>You picked: <b>${esc(hpLab)}</b></span> <button type="button" class="btn ghost sm" data-tp-re>Pick something else</button></p>` : "";
  return `${you}${sos}${soft}${tools}${noFit && !F.danger ? hpAsk(q, true) : ""}${head}${tiles ? `<div class="g-grid g-list sm">${tiles}</div>` : ""}${stuck}${kidNote}
    ${F.more.length && !F.danger ? `<p class="muted fine">Emergency guides are left out because nothing you ${hpLab ? "picked" : "typed"} sounds like danger. <button class="lnk" data-hp-sos>See emergency steps anyway</button></p>` : ""}
    <div class="cta-row"><button class="btn ghost" data-hp-all>${n > top.length ? `See all ${n} matching guides` : "Search all guides"}</button></div>${noFit && !F.danger ? "" : hpAsk(q, false)}`;
}
function hpBindCtx(root, q, k) {
  $$("[data-hp-ctx]", root).forEach((c) => c.onchange = () => { const i = +c.dataset.hpCtx; if (c.checked) hpPicks(k).add(i); else hpPicks(k).delete(i);
    const a = $(".hp-ask a.ask", root), pre = $(".hp-txt", root), txt = hpPrompt(q, k); if (a) a.href = pplx(txt); if (pre) pre.textContent = txt; });
}
const gAskQ = (g) => `${g.title}: ${g.short}. What else should I know? Cite sources`; /* v338: no check-in unless ticked */
function hpBox(top) {
  /* v339: on Today the page heading "What's going on?" labels this box, so there is no second heading or long note here. */
  const has = !!(hpQ || hpTyped), fold = !top && hpFold && hpQ;
  return `<section class="hp-box${top ? " hp-top" : ""}" aria-labelledby="hp-h">${top ? "" : `<h2 id="hp-h">What do you need help with?</h2>`}
    <p class="muted sm hp-note">${top ? "Get matching tools and guides. Nothing typed or tapped here is saved." : "Type it in your own words, any time. You'll get matching tools and guides. Nothing here is saved, and it doesn't add tasks or health entries."}</p>
    <label class="fld"><span class="sr">${top ? "What's going on? Describe a problem or goal" : "What do you need help with?"}</span><input id="hp-q" data-keep type="text" enterkeyhint="search" autocomplete="off" placeholder="Describe a problem or goal…" value="${esc(hpTyped)}"></label>
    <div class="cta-row"><button class="btn primary" id="hp-go">Get help</button><button class="btn ghost" id="hp-tapb" aria-expanded="${!!hpTap}">Tap instead of typing</button>${has ? `<button class="btn ghost" id="hp-new">Start fresh</button>` : ""}</div>
    <div id="hp-tap">${hpTapHTML(top)}</div>
    <div id="hp-out" aria-live="polite"${hpTap && !hpBad(hpQ) ? " hidden" : ""}>${fold ? `<p class="hp-you"><span>You asked about: <b>${esc(hpSaid())}</b></span> <button type="button" class="btn ghost sm" data-hp-unfold>Show that help</button></p>` : hpQ ? hpOut(hpQ) : ""}</div></section>`;
}
function bHelp(m) {
  const i = $("#hp-q", m); if (!i) return; const out = $("#hp-out", m);
  const top = view === "sitrep", tp = $("#hp-tap", m), tb = $("#hp-tapb", m);
  const setQ = (v, lab) => { if (v !== hpQ) hpPick = new Set(); hpQ = v; hpLab = lab || ""; hpFold = false; out.innerHTML = hpOut(hpQ); bindOut(); paint(); };
  const tap = (st, foc = true) => { hpTap = st; tp.innerHTML = hpTapHTML(top); tb.setAttribute("aria-expanded", !!st); out.hidden = !!st && !hpBad(hpQ); /* older results wait while choices are open; danger lines never hide */ bindTap(); if (foc) (st ? $("#hp-tap-h", tp) : tb).focus(); };
  const bindTap = () => {
    $$("[data-tp-g]", tp).forEach((b) => b.onclick = () => tap({ g: +b.dataset.tpG }));
    $$("[data-tp-c]", tp).forEach((b) => b.onclick = () => { const g = hpTap.g, [l, q] = HP_TAPS[g][1][+b.dataset.tpC]; tap(null, false); setQ(q, l); hpLabG = g; $("#hp-you", out)?.focus({ preventScroll: true }); $("#hp-you", out)?.scrollIntoView({ block: "start" }); });
    const on = (a, f) => { const b = $(`[${a}]`, tp); if (b) b.onclick = f; };
    on("data-tp-none", () => tap({ ...hpTap, none: true })); on("data-tp-back", () => tap(hpTap.none ? { g: hpTap.g } : hpTap.g != null ? { g: null } : null));
    on("data-tp-guides", () => { gOnly = ""; gPick = null; gq = ""; go("guides"); }); on("data-tp-tools", () => go("tools"));
    on("data-tp-ck", () => { hpTap = null; draftSR = {}; sq = 0; if (view === "sitrep") render(); else go("sitrep"); }); on("data-tp-type", () => { tap(null, false); i.focus(); });
  };
  const bindOut = () => {
    const re = $("[data-tp-re]", out); if (re) re.onclick = () => tap({ g: hpLabG });
    const uf = $("[data-hp-unfold]", out); if (uf) uf.onclick = () => { hpFold = false; out.innerHTML = hpOut(hpQ); bindOut(); const f = $("button, a", out); if (f) f.focus({ preventScroll: true }); };
    $$("[data-guide]", out).forEach((b) => b.onclick = () => { b.focus({ preventScroll: true }); guideFrom = view; guideId = b.dataset.guide; go("guide"); });
    $$("[data-hp-tool]", out).forEach((b) => b.onclick = () => hpRoute(b.dataset.hpTool));
    $$("[data-hp-kit]", out).forEach((b) => b.onclick = () => NMK.open(b.dataset.hpKit));
    hpBindCtx(out, hpQ, hpQ);
    $$("[data-hp-all]", out).forEach((b) => b.onclick = () => { gq = hpQ; gOnly = ""; gPick = null; go("guides"); });
    $$("[data-hp-sos]", out).forEach((b) => b.onclick = () => { sosHold = { v: view, y: Math.round(window.scrollY) }; draftSR = null; triKey = null; sosView = true; if (view === "sitrep") render(); else go("sitrep"); window.scrollTo({ top: 0 }); });
  };
  const paint = () => { const has = !!(hpQ || hpTyped), nb = $("#hp-new", m); if (has && !nb) { $("#hp-tapb", m).insertAdjacentHTML("afterend", `<button class="btn ghost" id="hp-new">Start fresh</button>`); bNew(); } else if (!has && nb) nb.remove(); };
  const go2 = () => { const v = i.value.trim(); if (!v) { i.focus(); return; } hpTyped = i.value; if (hpTap) tap(null, false); setQ(v, ""); };
  const bNew = () => { const nb = $("#hp-new", m); if (nb) nb.onclick = () => {
    /* v339: clears at once, no question or pop-up. Only this box, its help and its ticked check-in answers. */
    const had = !!planReq; hpClear(); if (had && view === "brief") { render(); $("#hp-q")?.focus(); return; } if (tp.innerHTML) tap(null, false); i.value = ""; out.innerHTML = `<p class="sr">Cleared.</p>`; paint(); i.focus(); }; };
  $("#hp-go", m).onclick = go2;
  i.onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); go2(); } };
  i.oninput = () => { hpTyped = i.value; paint(); };
  tb.onclick = () => tap(hpTap ? null : { g: null });
  bindTap(); bindOut(); bNew();
}
let hpLabG = null;
function hpClear() { hpQ = ""; hpTyped = ""; hpLab = ""; hpTap = null; hpFold = false; planReq = null; hpPick = new Set(); hpPickK = ""; }
/* The app's own tools for a plan: the request first, then the check-in's own words. Things said not to be a problem are dropped by hpPos.
   Left out: tools this plan already shows, and everything when the words sound like danger. */
const hpBad = (q) => hpRisk(q).danger;
const hpLoss = (q) => { const t = ` ${hpPos(q)} `; return HP_LOSS.test(t) || HP_BEREAVE.test(t) || HP_KIDLOST.test(t); };
const reqOf = (sr) => planReq && planReq.at === sr.at ? planReq : null;
function planTools(sr, shown) {
  const q = reqOf(sr)?.q || "", note = sr.note || "", lab = (k) => [].concat(sr[k] || []).filter((x) => x !== "fine" && x !== "flare" && x !== "skin").map((x) => SR.find((y) => y.k === k).opts.find((o) => o[0] === x)?.[1] || "").join(", ");
  if (hpBad(q) || hpBad(note)) return [];
  const calm = !hpLoss(q) && !hpLoss(note), mine = [lab("head"), lab("sym"), (sr.pain || 0) >= 4 ? "in pain" : ""].filter(Boolean).join(", ").toLowerCase().replace(/'/g, "");
  const L = [...(q ? hpRes(hpPos(q), calm) : []), ...hpRes(`${hpPos(note)} , ${mine}`, calm)];
  return L.filter((x, i) => !shown.has(x[0]) && L.findIndex((y) => y[0] === x[0]) === i).slice(0, 4);
}

// v157: weekly coach note on Today. One honest pattern from the last 4 weeks, dismissed until next Monday.
const wkKey = () => { const d = new Date(today0()); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.toLocaleDateString("en-CA"); };
function coachNote() {
  let t = null; try { t = NMHX.weekNote(); } catch (_) {} if (!t || S.cnote === wkKey() + t.tier) return "";
  const k = t.n === 1 ? "day" : "days";
  const C = {
    full: ["Coach note · this week", "A pattern from your last 4 weeks, not proof. It could run either way.", "See all patterns"],
    early: ["Coach note · early look", `Based on just ${t.n} ${k} of check-ins, so it could flip. It gets sharper over the next few weeks, then you'll get real numbers.`, "See early looks"],
    start: ["Coach note · getting to know you", "I'm watching how sleep, heat, and moving line up with pain and energy. An early look usually shows up after about a week of check-ins. No rush. Checking in whenever you feel like it is plenty.", "See history"],
  }[t.tier];
  return `<section class="also cn-card cn-${t.tier}"><p class="eyebrow">${C[0]}</p><p>${esc(t.text)}</p><p class="muted sm">${C[1]}</p><div class="cta-row"><button class="btn ghost" data-cnote-ok="${esc(t.tier)}">Got it</button><button class="btn ghost" data-go-hx>${C[2]}</button></div></section>`;
}
// v241: quick links on Check in and the plan. Pain and sick checks come up from the check-in itself and live on Health.
const SOS_LINE = `<section class="sos-line" aria-label="Emergency"><p><b>Emergency?</b> Call 911, or get quick steps.</p><div class="cta-row"><a class="btn sos sm" href="tel:911">Call 911</a><button class="btn ghost sm" id="sos-open">Quick steps</button></div></section>`;
/* v340: shortcuts on Today. S.qs = the person's own list of feature IDs, in order. Missing = the usual four. An ID that is turned off
   or not in this version is skipped on screen but kept in the list, so nothing breaks and it comes back if turned on. */
const QS0 = ["guides", "food", "dates", "money"];
/* v341: more tools that already have their own screen. The rest of the choices come from the help box's tool list and Photo help. */
const QS_MORE = [
  { k: "trk", n: "Trackers", d: "Log sleep, mood, pain, meds and more.", on: () => pickOn("health"), go: () => go("trk") },
  { k: "meds", n: "My meds", d: "What you take and how much, for when someone asks.", on: () => pickOn("health"), go: () => { MEDS.start(); go("meds"); } },
  { k: "dc", n: "Health check", d: "A short daily check, one question at a time.", on: () => pickOn("health"), go: () => openDC() },
  { k: "hx", n: "How you've been", d: "Reports, every record and a summary for your doctor.", on: () => pickOn("health"), go: () => { NMHX.tab("hx"); openHx(); } },
  { k: "wt", n: "Weight log", d: "The same weight history as in Food.", hush: () => !FOOD.wtShow(), /* never named while weight is hidden */ on: () => pickOn("health") && FOOD.wtShow(), go: () => openFood("wt") },
  { k: "mv", n: "Movement", d: "Steps, walks and active minutes.", on: () => pickOn("health"), go: () => openMv() },
  ...[["click", "Clicker", "One big button to press."], ["wrap", "Bubble wrap", "A sheet of bubbles that never runs out."], ["spin", "Spinner", "Flick it and watch it turn."], ["game", "Tap game", "Tap a dot as it moves around."], ["focus", "Focus", "Follow a slow light with your eyes."]].map(([k, n, d]) => ({ k: "toy_" + k, n, d, on: () => pickOn("toys"), go: () => openClk(k) })),
  ...[["level", "Level", "See if something is level."], ["plumb", "Plumb bob", "See if a post or frame stands straight."], ["ruler", "Ruler", "Measure small things against the screen."], ["mag", "Magnifier", "Use the camera to make small print bigger."], ["snd", "Sound meter", "Estimate how loud it is."], ["shop", "Shop math", "Feet, inches, fractions and concrete bags."]].map(([k, n, d]) => ({ k: "kit_" + k, n, d, go: () => NMK.open(k) }))];
const QS_GRP = [["Everyday", null], ["Photo help", /^ph(_|$)/], ["Health and exercise", /^(trk|meds|dc|hx|wt|mv|pf|sf|tired|night|fit)$/], ["Calm and play", /^(breathe|garden|pet|toys|toy_.*)$/], ["Phone tools", /^(flash|comp|kit_.*)$/]];
const QS_CAT = () => { const L = [{ k: "guides", n: "Guides", d: "Step-by-step guides." }], seen = new Set(["guides"]); for (const r of HP_RES) if (!seen.has(r.k)) { seen.add(r.k); L.push({ k: r.k, n: r.k === "money" ? "Budget" : r.n, d: r.d, on: r.k === "food" ? null : r.on }); /* Food was always on Today: when it is off, it opens the turn-on screen */ }
  for (const [k, v] of Object.entries(PH.WFN)) if (k !== "spot" && !seen.has("ph_" + k)) L.push({ k: "ph_" + k, n: v.n, d: v.d });
  return L.concat(QS_MORE); };
const qsList = () => Array.isArray(S.qs) ? [...new Set(S.qs.filter((k) => typeof k === "string"))] : [...QS0];
/* v341: up to eight picks without turning anything on. S.qsMore = "Allow more than 8 shortcuts". A list that is already longer is kept whole and counts as on.
   Kept picks that are not showing (turned off in Settings, or not in this version) count too, so nothing pops back over the limit later. */
const QS_MAX = 8, qsMore = () => S.qsMore === 1 || qsList().length > QS_MAX;
const qsOn = (x) => !!x && (!x.on || x.on());
/* v341: the shortcuts and their Edit button are one group, so the control is always next to what it changes. */
const qBtns = (edit = true) => { if (!cardOn("qb")) return ""; const C = QS_CAT(), L = qsList().map((k) => C.find((x) => x.k === k)).filter(qsOn); if (!L.length && !edit) return "";
  return `<div class="qs-g" role="group" aria-labelledby="qs-gl"><div class="qs-gh"><span id="qs-gl">Shortcuts</span>${edit ? `<button class="btn ghost sm" data-qs-edit>Edit shortcuts</button>` : ""}</div>${L.length ? `<div class="q-btns">${L.map((x) => `<button class="btn ghost" ${{ guides: "data-go-guides", food: "data-food", dates: "data-go-dates", money: "data-go-money" }[x.k] || `data-qs="${esc(x.k)}"`}>${esc(x.n)}</button>`).join("")}</div>` : ""}</div>`; };
function qsGo(k) { const M = QS_MORE.find((x) => x.k === k); if (M) return M.go(); if (k === "soc") return openSoc(); if (k === "breathe" || k === "garden") return openClk(k); if (k === "flash" || k === "comp") return NMK.open(k); if (k === "guides") { gOnly = ""; gPick = null; } hpRoute(k); }
document.addEventListener("click", (e) => { const b = e.target.closest?.("[data-qs],[data-qs-edit]"); if (!b) return; e.preventDefault(); if (b.dataset.qs) { clkEl = b; qsGo(b.dataset.qs); clkEl = null; } else go("qs"); });
let qsSay = "", qsOrd = false;
function vQs() {
  const C = QS_CAT(), L = qsList(), at = (x) => { const i = QS_GRP.findIndex(([, r]) => r && r.test(x.k)); return i < 0 ? 0 : i; }, full = !qsMore() && L.length >= QS_MAX;
  const row = (x) => `<label class="pk-row"><input type="checkbox" data-qc="${esc(x.k)}"${L.includes(x.k) ? " checked" : full ? ' aria-disabled="true" aria-describedby="qs-cnt"' : ""}><span><b>${esc(x.n)}</b><span class="muted sm">${esc(x.d)}${qsOn(x) ? "" : " " + "Turned off in Settings, so it isn't showing on Today."}</span></span></label>`;
  return `<section class="list-h"><div><h1>Edit shortcuts</h1><p class="muted">Check the buttons you want on Today. Uncheck one to take it off. The tool and everything saved in it stay. Each change saves by itself.</p></div></section>
    <p class="sm" role="status" id="qs-say">${esc(qsSay || "Nothing changed yet.")}</p>
    <p class="sm" id="qs-cnt">${qsMore() ? `${L.length} picked.` : `${L.length} of ${QS_MAX} picked.${L.length === QS_MAX ? ` To add another, take one off or turn on "Allow more than ${QS_MAX} shortcuts".` : ""}`}</p>
    <label class="pk-row"><input type="checkbox" id="qs-more"${qsMore() ? " checked" : ""}><span><b>Allow more than ${QS_MAX} shortcuts</b><span class="muted sm">Pick as many as you like. The group on Today gets longer as you add more.</span></span></label>
    <div class="cta-row"><button type="button" class="btn primary" data-qs-done>Done</button>${Array.isArray(S.qs) ? `<button type="button" class="btn ghost" id="qs-reset">Put back Guides, Food, Dates and Budget</button>` : ""}</div>
    ${L.length ? `<details class="grp" id="qs-ord"${qsOrd ? " open" : ""}><summary>Change the order (${L.length})</summary><ol class="qs-list">${L.map((k, i) => { const x = C.find((y) => y.k === k), n = x?.hush?.() ? "A hidden shortcut" : x ? x.n : "A tool this version doesn't have", off = !qsOn(x); return `<li><span><b>${esc(n)}</b>${off ? `<span class="muted sm">${x && !x.hush?.() ? ("Turned off in Settings, so it isn't showing on Today.") : "Not showing on Today."}</span>` : ""}</span><span class="qs-b"><button type="button" class="btn ghost sm" data-qm="u" data-k="${esc(k)}" aria-label="Move up, ${esc(n)}"${i ? "" : " disabled"}>Move up</button><button type="button" class="btn ghost sm" data-qm="d" data-k="${esc(k)}" aria-label="Move down, ${esc(n)}"${i < L.length - 1 ? "" : " disabled"}>Move down</button><button type="button" class="btn ghost sm" data-qm="x" data-k="${esc(k)}" aria-label="Remove ${esc(n)}">Remove</button></span></li>`; }).join("")}</ol></details>` : `<p>No shortcuts picked. Everything is still in the tabs and Toolbox.</p>`}
    ${QS_GRP.map(([h], g) => { const R = C.filter((x) => at(x) === g && (qsOn(x) || (L.includes(x.k) && !x.hush?.()))); return R.length ? `<fieldset class="qs-f"><legend>${h}</legend>${R.map(row).join("")}</fieldset>` : ""; }).join("")}
    <div class="cta-row"><button type="button" class="btn primary" data-qs-done>Done</button></div>`;
}
function bQs(m) {
  const nm = (k) => { const x = QS_CAT().find((x) => x.k === k); return x && !x.hush?.() ? x.n : "That one"; };
  /* The row just tapped stays where it was on the screen, even when the list above it grows or shrinks. */
  const set = (L, say, f) => { const y0 = document.activeElement?.getBoundingClientRect().top; if (qsList().length > QS_MAX) S.qsMore = 1; /* a longer list keeps the option on while it is trimmed */ if (L) S.qs = L; else delete S.qs; qsSay = say; save(); const y = window.scrollY; render(); const b = f && [...$$("#main button, #main input")].find(f), e = b && !b.disabled ? b : $("#main h1"); e?.focus?.({ preventScroll: true }); window.scrollTo(0, b === e && y0 != null ? window.scrollY + e.getBoundingClientRect().top - y0 : y); };
  const od = $("#qs-ord", m); if (od) od.ontoggle = () => { qsOrd = od.open; };
  $$("[data-qs-done]", m).forEach((b) => b.onclick = () => navBack());
  $$("[data-qm]", m).forEach((b) => b.onclick = () => { const k = b.dataset.k, a = b.dataset.qm, L = qsList(), i = L.indexOf(k); if (i < 0) return;
    if (a === "x") { L.splice(i, 1); return set(L, `${nm(k)} is off Today. Saved.`, (x) => x.dataset.qc === k); }
    const j = i + (a === "u" ? -1 : 1); if (j < 0 || j >= L.length) return; [L[i], L[j]] = [L[j], L[i]]; set(L, `${nm(k)} is now ${j + 1} of ${L.length}. Saved.`, (x) => x.dataset.k === k && (j === 0 ? x.dataset.qm === "d" : j === L.length - 1 ? x.dataset.qm === "u" : x.dataset.qm === a)); });
  $$("[data-qc]", m).forEach((c) => c.onchange = () => { const k = c.dataset.qc, L = qsList().filter((x) => x !== k); if (c.checked && !qsMore() && L.length >= QS_MAX) { c.checked = false; const s = `You have ${QS_MAX} shortcuts. Take one off, or turn on "Allow more than ${QS_MAX} shortcuts" near the top.`; $("#qs-say").textContent = s; return toast(s); }
    if (c.checked) L.push(k); set(L, `${nm(k)} is ${c.checked ? "on" : "off"} Today. Saved.`, (x) => x.dataset.qc === k); });
  const mo = $("#qs-more", m); if (mo) mo.onchange = () => { const n = qsList().length, over = n - QS_MAX; if (!mo.checked && over > 0) { mo.checked = true; const s = `You have ${n} shortcuts. Take off ${over} first, then turn this off. Nothing was removed.`; $("#qs-say").textContent = s; return toast(s); }
    const y = window.scrollY; if (mo.checked) S.qsMore = 1; else delete S.qsMore; save(); qsSay = mo.checked ? `You can pick more than ${QS_MAX}. Saved.` : `The limit is ${QS_MAX}. Saved.`; render(); $("#qs-more")?.focus({ preventScroll: true }); window.scrollTo(0, y); };
  const r = $("#qs-reset", m); if (r) r.onclick = () => set(null, "The usual four are back. Saved.");
}
/* v340: Today before a check-in. Simple view after a check-in shows this same screen, with one line about what is saved. */
function vHomeT(strip = "") {
    const intro = `<section class="sr-intro card-next">
      <h1 id="hp-h">What's going on?</h1>
      ${hpBox(true)}
      <div class="cta-row stack sr-ways">
        <div class="hb"><button class="btn ghost xl" id="sr-new" aria-describedby="hb-sr-d">Check in</button><p class="muted sm hb-d" id="hb-sr-d">A few taps about time, energy and mood. Saves your answers to Health history.${S.care?.on === false ? "" : " May add care tasks."}</p></div>
        <div class="hb">${COACH.btn("primary", "hb-co-d")}<p class="muted sm hb-d" id="hb-co-d">One next step from your list. Nothing is saved.</p></div>
        ${qBtns()}
      </div>
      <p class="muted fine sr-priv">${PRIV_SHORT}</p>
    </section>`;
    return strip + picCard() + NMPF.followCard() + NMSF.followCard() + COACH.card() + (S.first === "list" ? vTop3(false) : "") + intro + PET.strip() + lvCard("ql", NMT.todayRow) + lvCard("rt", RT.todayCard) + fitCards() + NMHX.heatCard() + lvCard("dt", dtCard) + lvCard("cn", coachNote) + lvMoreBtn() + SOS_LINE;
}
function vSitrep() {
  if (!draftSR) {
    if (sosView || triKey) return `<div class="sos-top" hidden><button class="btn ghost sm" id="sos-back">← Back</button></div>` + vTriage();
    return vHomeT();
  }
  const req = hpQ ? `<p class="hp-you hp-req"><span>You asked about: <b>${esc(hpSaid())}</b>. Not saved.</span> <button type="button" class="btn ghost sm" id="hp-req-x" aria-label="Clear what you asked about">Clear</button></p>` : "";
  const top = (n) => `<div class="sr-top"><button class="btn ghost sm" id="sr-back">${sq ? "Back" : "Cancel"}</button><span class="muted sm">Step ${sq + 1} of ${SR_N}${sq >= SRQ.length ? " · optional" : ""}</span><button class="btn ghost sm" id="sr-skip">${sq < SRQ.length ? "Skip" : "Done"}</button></div>
    <div class="bar" aria-hidden="true"><i style="width:${Math.round((sq / SR_N) * 100)}%"></i></div>`;
  const chips = (Q, v, many) => `<div class="sr-opts ${many ? "many" : ""}" role="${Q.multi ? "group" : "radiogroup"}" aria-label="${esc(Q.q)}">${Q.opts.filter(([o]) => Q.k !== "sym" || o !== "flare" || meOn("ms")).map(([o, l]) => {
      const on = Q.multi ? (v || []).includes(o) : v === o;
      return `<button type="button" class="sr-o" data-k="${esc(Q.k)}" ${Q.multi ? `aria-pressed="${on}"` : `role="radio" aria-checked="${on}"`} data-o="${esc(o)}">${esc(l)}</button>`; }).join("")}</div>`;
  if (sq >= SRQ.length) {
    const H = SR.find((x) => x.k === "head");
    const T = draftSR.tags || [];
    const painQ = `<h2 class="sr-h2">Pain right now, 0 to 10</h2><p class="muted sm pn-tip">Rate it by what it stops you doing, not by how tough you are.</p>${NMP.scale(draftSR.pain, "srp", "Pain right now, 0 to 10")}`;
    return `<section class="sr-q sr-last" aria-live="polite">${top()}
      ${req}<h1 class="sr-h" tabindex="-1">Anything on your mind?</h1><p class="muted">All optional. Tap what fits, or go straight to your plan.</p>
      <p class="muted sm" id="sr-eff">Show my plan saves your answers on this phone${S.care?.on === false ? "" : " and may add or clear care tasks"}. You can undo it from the plan.</p>
      <div class="cta-row"><button class="btn primary lg" id="sr-finish">Show my plan</button></div>
      ${draftSR.body >= 2 ? `<h2 class="sr-h2">What kind of symptoms?</h2><p class="muted sm">Optional. Your plan will point you to the right nurse check.</p>${chips(SR.find((x) => x.k === "sym"), draftSR.sym, 1)}` + painQ : ""}
      <h2 class="sr-h2">${esc(H.q)}</h2>${chips(H, draftSR.head, 1)}
      ${draftSR.body >= 2 ? "" : painQ}
      <h2 class="sr-h2">Sleep last night</h2>${chips(SR.find((x) => x.k === "sleep"), draftSR.sleep, 0)}${NMT.sleepCk(draftSR.slp)}
      ${draftSR.fuel === 1 ? `<h2 class="sr-h2">What kind of tired? Tap any.</h2>${chips(SR.find((x) => x.k === "tt"), draftSR.tt, 1)}` : ""}
      <h2 class="sr-h2">What's going on? Tap any.</h2>
      <div class="sr-opts many" role="group" aria-label="What's going on">${sitList(draftSR).map((x) => `<button type="button" class="sr-o sr-t" aria-pressed="${T.includes(x)}" data-t="${esc(x)}">${esc(x)}</button>`).join("")}</div>
      <label class="fld sr-else"><span class="sr-h2">Something else?</span><span class="mic-row"><input id="sr-note" type="text" autocomplete="off" placeholder="Optional. A few words is plenty." value="${esc(draftSR.typed || "")}">${micBtn("sr-note")}</span></label>
      <div class="cta-row"><button class="btn primary lg" id="sr-finish2">Show my plan</button></div>
    </section>`;
  }
  const Q = SRQ[sq];
  return `<section class="sr-q" aria-live="polite">${top()}
    ${req}<h1 class="sr-h" tabindex="-1">${esc(Q.q)}</h1>
    ${chips(Q, draftSR[Q.k], Q.opts.length > 5)}
  </section>`;
}
/* v137: Nurse check. Reads the check-in (body, symptom kinds, pain, energy, sleep) and offers the one or two
   checks that fit: Pain finder, Feeling sick, Wiped out, or the flare guide. Each check starts with its own safety screen. */
function nurseCard(sr) {
  if (!sr || sr.loc === "trapped") return "";
  const sym = sr.sym || [], tags = sr.tags || [], B = [], why = [];
  const add = (html, w) => { if (B.length < 3) { B.push(html); if (w) why.push(w); } };
  if (sym.includes("flare") && meOn("ms")) add(`<button class="btn primary" data-guide="msrelapse">Flare or relapse?</button>`, "old symptoms flaring");
  if (sym.includes("sick")) add(`<button class="btn primary" data-go-sf="sick">Feeling sick check</button>`, "feeling sick");
  if (sym.includes("dizzy")) add(`<button class="btn ${B.length ? "ghost" : "primary"}" data-go-sf="sick" data-sf-sym="dizzy">Dizzy check</button>`, "dizzy");
  if (sym.includes("skin")) add(`<button class="btn ${B.length ? "ghost" : "primary"}" data-go-sf="sick">Skin and first aid</button>`, "a cut, burn, bite, or rash");
  /* pain has its own card with choices and Not now: NMPF.nudge */
  const tired = sym.includes("tired") || tags.includes("Wiped out") || (sr.fuel === 1 && (sr.sleep === 1 || (sr.body || 1) >= 2));
  if (tired) add(`<button class="btn ${B.length ? "ghost" : "primary"}" data-go-sf="tired">Wiped out check</button>`, sym.includes("tired") || tags.includes("Wiped out") ? "wiped out" : sr.sleep === 1 ? "low energy after a bad night" : "low energy");
  if (!B.length) return "";
  const lst = why.length > 1 ? why.slice(0, -1).join(", ") + " and " + why[why.length - 1] : why[0];
  return `<section class="share-box nurse-card" aria-label="Nurse check"><div><p class="eyebrow">Nurse check</p><h2>You checked in with ${esc(lst)}</h2><p class="muted sm">A few easy questions, starting with a safety check, then a step-by-step plan. Not medical advice.</p></div><div class="cta-row">${B.join("")}</div></section>`;
}
/* v173: kind of tired. One small tip per kind picked, a link to the Kinds of tired guide, and a one-time
   "there's a name for this" note once out-of-nowhere fatigue has come up on 3 or more days. */
const TT_TIP = { body: "Body tired: sit down for tasks and pick the lightest one.", brain: "Brain tired: fewer decisions. One simple task with written steps.", sleepy: "Sleepy: a 20-minute rest beats pushing, before 3 PM if you can.", drained: "Drained by people or noise: quiet and dim first. A calm toy helps.", wired: "Wired but tired: lie down with something boring. Screens down.", nowhere: "Out of nowhere and rest doesn't fix it: rest anyway, keep today tiny, and keep logging it." };
/* ---------- v255: energy dip helper. When energy drops during the day, list likely reasons from what's logged here, and what helps.
   Sources: Vancouver Coastal Health (MS fatigue: pacing, rest, heat), CDC (pacing, push and crash), MS News Today (real rest). Not medical advice. ---------- */
const DRN = (() => {
  const D = () => { const d = (S.drn ||= {}); d.R ||= []; return d; };
  const H6 = 6 * 36e5, nowMin = () => { const n = new Date(); return n.getHours() * 60 + n.getMinutes(); };
  const TAGS = [["think", "Lots of thinking or screens"], ["people", "People or noise"], ["heat", "Got hot"], ["pain", "Pain"], ["stress", "Stress or worry"]];
  const HELP = { think: "Brain break: 15 minutes with no screens and no decisions.", people: "Quiet and dim for a bit. A calm toy helps.", heat: "Cool down: fan, cool cloth on your neck, cool drink. Even a small rise in body heat can drain you.", pain: "Ease the pain first if you can (your usual plan), then rest.", stress: "Write the worry down somewhere, then let it sit there while you rest." };
  function doneMins(day0, cut) { // finished task minutes and medium or hard count, from day0 until day0 + cut minutes
    let m = 0, n = 0, hv = 0; const end = day0 + cut * 6e4;
    for (const t of S.tasks) for (const l of (t.log || [])) if (l.a === "done" && l.at >= day0 && l.at < end) { m += l.mins || (isLong(t) ? 0 : t.mins) || 0; n++; if ((t.eff || 1) >= 2) hv++; }
    return { m, n, hv };
  }
  function effort() { // today so far vs your usual by this time of day (last 14 days with something done)
    const t0 = today0(), cut = nowMin(), td = doneMins(t0, cut), B = [];
    for (let i = 1; i <= 14; i++) { const x = doneMins(t0 - i * 864e5, cut); if (x.n) B.push(x.m); }
    const base = B.length >= 3 ? Math.round(B.reduce((a, b) => a + b, 0) / B.length) : null;
    return { ...td, base, heavy: td.m >= 45 && (base == null ? td.m >= 90 : td.m >= Math.max(45, base * 1.5)) };
  }
  function sleep() { // v339: only what you reported about last night. In bed and Out of bed taps don't say how long you slept.
    const L = (S.trk?.log || []).filter((e) => e.k === "up" && e.at >= today0()).sort((a, b) => a.at - b.at);
    const mins = NMT.sleepMins(isoOff(0)), rate = (S.trk?.log || []).some((e) => e.k === "sleep" && !e.nap && e.d === isoOff(0) && e.v != null && e.v <= 2) || (S.hx || []).some((e) => e.d === isoOff(0) && e.sleep === 1);
    const up = L.pop()?.at || null;
    return { mins, rate, up, short: (mins != null && mins < 390) || rate };
  }
  function trig() { // latest low check-in in the last 6 hours, or a Crash tap
    const td = (S.hx || []).filter((e) => e.d === isoOff(0)), last = td[td.length - 1];
    const cr = (S.trk?.log || []).filter((e) => e.k === "crash" && e.d === isoOff(0) && Date.now() - e.at < H6).pop();
    if (last && last.fuel === 1 && Date.now() - last.at < H6) { const drop = td.slice(0, -1).some((e) => e.fuel >= 2); if (drop || cr || effort().heavy) return { at: last.at, drop }; }
    if (cr) return { at: cr.at, drop: td.some((e) => e.fuel >= 2 && e.at < cr.at) };
    return null;
  }
  function reasons(rec) {
    const e = effort(), sl = sleep(), R = [], F = [], uses = (k) => NMT.uses(k), tl = (S.trk?.log || []).filter((x) => x.d === isoOff(0));
    if (e.heavy) { R.push(`More tasks marked done than usual so far: ${e.n} task${e.n > 1 ? "s" : ""}, about ${esc(fmtMins(e.m))}${e.hv ? ` (${e.hv} medium or hard)` : ""}.${e.base != null ? ` By this time you usually mark about ${esc(fmtMins(e.base))} done.` : ""} The app only sees tasks you mark done.`); F.push("Rest 20 to 30 minutes: lie down or recline, eyes closed, somewhere quiet. Phone down, it doesn't count as rest."); }
    else if (e.n) R.push(`${e.n} task${e.n > 1 ? "s" : ""} marked done today, about ${esc(fmtMins(e.m))}. The app only sees tasks you mark done, not everything you did.`);
    if (sl.short) { R.push(sl.mins != null && sl.mins < 390 ? (sl.mins ? `Short sleep last night: ${NMT.durTxt(sl.mins)}, by your own estimate.` : "You said you didn't sleep last night.") : "You rated last night's sleep low."); F.push(e.heavy ? "Aim for your usual bed time tonight, so tomorrow starts fuller." : "A 20-minute rest, before 3 PM if you can. Aim for your usual bed time tonight."); }
    if (sl.up && (Date.now() - sl.up) / 36e5 >= 9) R.push(`It's been about ${Math.round((Date.now() - sl.up) / 36e5)} hours since you tapped Out of bed.`);
    const sinceUp = sl.up || today0() + 7 * 36e5;
    if (uses("eat") && !tl.some((x) => x.k === "eat" && x.at >= sinceUp) && Date.now() - sinceUp > 3 * 36e5) { R.push("No food logged since you got up."); F.push("Eat something with some protein."); }
    if (uses("water") && !tl.some((x) => x.k === "water" && x.at >= sinceUp) && Date.now() - sinceUp > 3 * 36e5) { R.push("No water logged since you got up."); F.push("Drink a glass of water."); }
    if (uses("meds") && !tl.some((x) => x.k === "meds")) R.push("Meds not logged yet today. Only matters if you take some in the morning.");
    const cf = (S.stim?.L || []).filter((x) => !x.med && x.at >= today0()).pop();
    if (cf && Date.now() - cf.at > 3 * 36e5 && Date.now() - cf.at < 8 * 36e5) R.push(`Caffeine from about ${Math.round((Date.now() - cf.at) / 36e5)} hours ago may be wearing off.`);
    const hl = NMHX.heatLine(); if (hl) { R.push(hl); F.push(HELP.heat); }
    (rec?.tags || []).forEach((k) => { if (HELP[k] && !F.includes(HELP[k])) F.push(HELP[k]); });
    if (!F.length) F.push("Rest 20 to 30 minutes: lie down or recline, eyes closed, somewhere quiet.");
    F.push("Easy tasks only for the rest of today. Your Top 3 already leans that way after a low check-in.");
    F.push("Next good day: rest before you feel tired, and split big tasks. That's pacing, and it's how good days stay good.");
    return { R, F, e, sl };
  }
  function pattern() {
    const R = D().R; if (R.length < 3) return "";
    const L = R.slice(-10), c = (f) => L.filter(f).length, parts = [];
    const hv = c((r) => r.heavy), low = (r) => NMT.lowSleep(r.d) || (S.hx || []).some((e) => e.d === r.d && e.sleep === 1), sh = c(low), shD = L.filter(low).map((r) => r.d); if (hv >= 2) parts.push(`${hv} came on days with more tasks marked done than usual`); if (sh >= 2) parts.push(`${sh} came on days ${NMT.lowSleepTxt(shD)}`);
    TAGS.forEach(([k, l]) => { const n = c((r) => (r.tags || []).includes(k)); if (n >= 2) parts.push(`${n} with ${l.toLowerCase()}`); });
    return parts.length ? `<p class="drn-pat"><b>Your pattern so far:</b> of your last ${L.length} dips, ${parts.join(", ")}. This shows what happened together, not what caused it. From ${L.length} times.</p>` : "";
  }
  function card() {
    const t = trig(), d = D(); if (!t || d.ok === t.at) return "";
    let rec = d.R.find((r) => r.at === t.at);
    const { R, F, e, sl } = reasons(rec);
    if (!rec) { rec = { at: t.at, d: isoOff(0), heavy: e.heavy, mins: e.m, short: !!sl.short, tags: [] }; d.R.push(rec); if (d.R.length > 60) d.R.splice(0, d.R.length - 60); save(); }
    return `<section class="share-box drn-card" aria-label="Energy dip"><div><p class="eyebrow">Energy dip</p><h2>${t.drop ? "Your energy dropped since earlier today" : "What might have drained you"}</h2>
      ${R.length ? `<h3>Likely reasons</h3><ul class="drn-l">${R.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : `<p class="muted sm">Nothing logged here stands out. That happens: the app can't see everything.</p>`}
      <p class="drn-q">Anything else today? Tap any that fit:</p>
      <div class="chips">${TAGS.map(([k, l]) => `<button class="chip${rec.tags.includes(k) ? " on" : ""}" data-drn-tag="${k}" aria-pressed="${rec.tags.includes(k)}">${l}</button>`).join("")}</div>
      <h3>What helps</h3><ul class="drn-f">${F.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>${pattern()}
      <p class="muted sm">These are guesses from what's logged in this app, not a diagnosis. It can't see what you didn't log. New symptoms that last, like vision changes, numbness, or weakness: call your doctor. More on pacing: <a href="https://www.vch.ca/en/fatigue-and-ms" target="_blank" rel="noopener">Vancouver Coastal Health</a>, <a href="https://portugues.cdc.gov/me-cfs/hcp/clinical-care/treating-the-most-disruptive-symptoms-first-and-preventing-worsening-of-symptoms.html" target="_blank" rel="noopener">CDC</a>.</p></div>
      <div class="cta-row"><button class="btn ghost" data-drn-ok="${esc(t.at)}">Got it</button></div></section>`;
  }
  function bind(m) {
    $$("[data-drn-tag]", m).forEach((b) => b.onclick = () => { const t = trig(); const r = t && D().R.find((x) => x.at === t.at); if (!r) return; const k = b.dataset.drnTag; r.tags = r.tags.includes(k) ? r.tags.filter((x) => x !== k) : [...r.tags, k]; save(); render(); });
    $$("[data-drn-ok]", m).forEach((b) => b.onclick = () => { D().ok = +b.dataset.drnOk; save(); render(); });
  }
  return { card, bind };
})();
function tiredCard(sr) {
  if (!sr || sr.fuel !== 1 || !(sr.tt || []).length || sr.loc === "trapped") return "";
  const nd = sr.tt.includes("nowhere") ? NMHX.ttDays("nowhere") : 0, name = nd >= 3 && !S.ttSeen;
  return `<section class="share-box tt-card" aria-label="Kind of tired"><div><p class="eyebrow">Low energy</p><h2>${name ? "There's a name for this" : "Tips for the kind of tired you picked"}</h2>
    ${name ? `<p>Tiredness that comes out of nowhere and isn't fixed by rest is a known symptom of some illnesses, like MS, Sjögren's, and lupus. It isn't laziness. You've picked it on ${nd} days. Worth telling a doctor in those words: "fatigue that rest doesn't fix." Not medical advice.</p>` : ""}
    <ul class="tt-tips">${sr.tt.map((k) => TT_TIP[k] ? `<li>${esc(TT_TIP[k])}</li>` : "").join("")}${sr.tt.includes("sleepy") ? `<li>${SLP.sleepyLine()}</li>` : ""}</ul></div>
    <div class="cta-row"><button class="btn ghost" data-guide="homefatigue">Guide: kinds of tired</button>${name ? `<button class="btn ghost" data-tt-ok>Got it</button>` : ""}</div></section>`;
}
/* ---------- v252: sleep window. One bed and wake time that the rest of the app reads. Phone-only. Not medical advice. ---------- */
const fmtAt0 = (at) => fmtAt(at);
const SLP = (() => {
  const D = () => (S.slp ||= {});
  const START = { bed: "22:30", wake: "06:30" }; // starter times: 8 hours. CDC: adults need 7 or more.
  const CDC = `<a href="https://www.cdc.gov/sleep/about/index.html" target="_blank" rel="noopener">CDC</a>`, MAYO = `<a href="https://www.mayoclinic.org/healthy-lifestyle/adult-health/in-depth/napping/art-20048319" target="_blank" rel="noopener">Mayo Clinic</a>`;
  const TIPS = [
    [`Going to bed and getting up at the same time every day, weekends too, helps sleep.`, CDC],
    [`Screens off at least 30 minutes before bed.`, CDC],
    [`No caffeine in the afternoon or evening.`, CDC],
    [`Skip big meals and alcohol close to bed time.`, CDC],
    [`Keep the bedroom quiet, relaxing, and cool.`, CDC],
    [`Naps: 20 to 30 minutes, before 3 PM. Longer or later naps can make the night harder.`, MAYO],
  ];
  const fmtAt = (at) => fmtAt0(at).replace(/ /g, "\u00a0");
  const mOf = (at) => { const [h, m] = at.split(":").map(Number); return h * 60 + m; };
  const atOf = (n) => { n = ((Math.round(n / 15) * 15) % 1440 + 1440) % 1440; return String(Math.floor(n / 60)).padStart(2, "0") + ":" + String(n % 60).padStart(2, "0"); };
  const hrsOf = (bed, wake) => ((mOf(wake) - mOf(bed) + 1440) % 1440) / 60;
  const hTxt = (h) => (Math.round(h * 2) / 2).toString().replace(/\.5$/, "½") + " hours";
  const av = (a) => a.reduce((s, x) => s + x, 0) / a.length;
  function taps(nDays = 14) { // Quick log In bed then Out of bed pairs (clear ones only)
    const from = Date.now() - nDays * 864e5, B = [], U = [], H = [];
    for (const x of NMT.bedPairs(from)) {
      const h = x.h, b = new Date(x.bed), u = new Date(x.up); let bm = b.getHours() * 60 + b.getMinutes(); if (bm < 720) bm += 1440;
      B.push(bm); U.push(u.getHours() * 60 + u.getMinutes()); H.push(h);
    }
    if (!B.length) return null;
    return { bed: atOf(av(B)), wake: atOf(av(U)), hrs: av(H), n: B.length, spread: (Math.max(...B) - Math.min(...B)) / 60 };
  }
  const rtAt = (k) => S.tasks.find((t) => t.rt === k && !t.done)?.at || null;
  function win() {
    const d = D(); if (d.bed && d.wake) return { bed: d.bed, wake: d.wake, src: "yours" };
    const tp = taps(); if (tp && tp.n >= 5) return { bed: tp.bed, wake: tp.wake, src: "taps", n: tp.n };
    const rb = rtAt("bedtime"), ru = rtAt("up"); if (rb && ru) return { bed: atOf(mOf(rb) + 30), wake: ru, src: "routines" };
    return { ...START, src: "starter" };
  }
  const SRCT = { yours: "Your times", taps: "From your In bed and Out of bed taps", routines: "From your bedtime and wake-up routines", starter: "These are starter times. Tap Change to set your own" };
  const nowM = () => { const n = new Date(); return n.getHours() * 60 + n.getMinutes(); };
  function past() { const w = win(), b = mOf(w.bed), len = (mOf(w.wake) - b + 1440) % 1440, d = (nowM() - b + 1440) % 1440; return d >= 30 && d < len - 60; }
  const nightKey = () => isoOff(new Date().getHours() < 12 ? -1 : 0);
  const nextDay = () => isoOff(new Date().getHours() < 12 ? 0 : 1);
  function heavy() { // tomorrow's hard or early tasks: the ones a short night costs most
    const nd = nextDay(), wk = mOf(win().wake);
    return S.tasks.filter((t) => !t.done && !t.later && !t.rt && t.due && t.due <= nd && !(t.snooze && t.snooze > Date.now() + 864e5) && (t.eff === 3 || (t.due === nd && t.at && mOf(t.at) < wk + 180)))
      .sort((a, b) => (a.at || "99").localeCompare(b.at || "99")).slice(0, 3);
  }
  const hvLi = (t) => `<li><b>${esc(t.title)}</b>${t.at ? " · " + esc(fmtAt(t.at)) : ""}${t.eff === 3 ? " · hard effort" : t.at ? " · early" : ""} <button class="lnk" data-slp-open="${esc(t.id)}">Open</button></li>`;
  function tip(i) { const T = TIPS[(i ?? Math.floor(Date.now() / 864e5)) % TIPS.length]; return `${T[0]} <span class="muted fine">(${T[1]})</span>`; }
  const WHY = [["weekend", "Weekend or day off"], ["visit", "Someone's visiting"], ["event", "Plans or an event"], ["me", "Me time"], ["cant", "Can't sleep"]];
  const WHYTIP = { weekend: "If the next day has work or an appointment, that's the night to protect.", visit: "Good company is worth it. Say your stop time early, so leaving later is easy.", event: "Eat something and drink water before you go. Plan the ride home.", me: "Me time counts. A set end time keeps it from eating tomorrow." };
  function plan(why) {
    const w = win(), hv = heavy();
    return `<ul class="slp-plan">
      <li>Pick a stop time now, while deciding is easy.</li>
      <li>Keep tomorrow's wake time close to ${esc(fmtAt(w.wake))}, within an hour if you can. The same wake time every day helps sleep (${CDC}).</li>
      <li>No more caffeine tonight. Go easy on alcohol and big meals (${CDC}).</li>
      <li>Tomorrow, a 20 to 30 minute nap before 3 PM can help. Longer or later naps can backfire (${MAYO}).</li>
      ${WHYTIP[why] ? `<li>${esc(WHYTIP[why])}</li>` : ""}
      ${hv.length ? `<li>Tomorrow's hard or early stuff. Plan around it, or make it smaller if you can:<ul>${hv.map(hvLi).join("")}</ul></li>` : "<li>Tomorrow looks light on hard tasks. Good night to pick.</li>"}
    </ul>`;
  }
  const ddBed = () => (nowM() - mOf(win().bed) + 1440) % 1440;
  function wind() { const d = D(); if (d.off || !S.started || win().src === "starter" || d.hide === nightKey() || (d.up && d.up.n === nightKey())) return false; const dd = ddBed(); return dd >= 1380 || dd < 30; }
  const minsTo = () => { const dd = ddBed(); return dd >= 1380 ? Math.max(5, Math.round((1440 - dd) / 5) * 5) : 0; };
  const bedT = () => S.tasks.find((t) => t.rt === "bedtime" && !t.done && !repResting(t));
  /* v339: a bed time worked out from taps or routines says so. It is when you tend to go to bed, never when you fell asleep. */
  const SRCS = { yours: "", taps: "Bed time here is the average of your In bed taps, not when you fell asleep. Change my times sets your own.", routines: "Bed time here comes from your bedtime routine. Change my times sets your own.", starter: "These are starter times (8 hours). Change my times sets yours." };
  const srcP = (w) => SRCS[w.src] ? `<p class="muted fine slp-src">${SRCS[w.src]}</p>` : "";
  function windLine() { if (!wind()) return ""; const m = minsTo(), s = win().src; if (s === "taps" || s === "routines") return `Your usual bed time, from your ${s === "taps" ? "In bed taps" : "bedtime routine"}, is ${m ? `in about ${m} minutes` : "about now"}. Want to start winding down?`; return m ? `Bed's in about ${m} minutes. Want to start winding down?` : "It's about bed time. Want to start winding down?"; }
  function windCard() {
    const w = win(), m = minsTo(), bt = bedT(), hv = heavy();
    return `<section class="share-box slp-card slp-wd" aria-label="Wind down"><div><p class="eyebrow">Wind down</p><h2>Bed at ${esc(fmtAt(w.bed))}${m ? ` (in about ${m} min)` : " (about now)"}</h2>
      <p class="muted sm">Lighter stuff only from here. Lights low, screens down if you can.${hv.length ? ` Tomorrow has ${hv.length} hard or early task${hv.length > 1 ? "s" : ""}, so tonight's sleep counts.` : ""}</p>${srcP(w)}</div>
      <div class="cta-row">${bt ? `<button class="btn primary" data-slp-open="${esc(bt.id)}">Start bedtime routine</button>` : ""}<button class="btn ghost" data-slp="up">Staying up on purpose</button></div>
      <div class="chips slp-why" hidden>${WHY.map(([k, l]) => `<button class="chip" data-slp-why="${k}">${l}</button>`).join("")}</div>
      <div class="cta-row slp-l"><button class="lnk" data-slp="set">Change my times</button><button class="lnk" data-slp="hide">Not tonight</button></div></section>`;
  }
  function card() {
    const d = D();
    if (wind()) return windCard();
    const upN = d.up && d.up.n === nightKey() && (ddBed() >= 1380 || ddBed() < 30); // v253: staying up chosen during wind-down
    if (d.off || !S.started || (!past() && !upN) || d.hide === nightKey()) return "";
    const w = win(), hv = heavy(), up = d.up && d.up.n === nightKey() ? d.up.why : null;
    if (w.src === "starter" && !d.asked) return `<section class="share-box slp-card slp-ask" aria-label="Sleep"><div><p class="eyebrow">Sleep</p><h2>When do you usually go to bed and get up?</h2>
      <p class="muted sm">So the app can plan around your energy and give a gentle nudge at your bed time, not someone else's. Night shifts are fine.</p>
      <div class="slp-f"><label class="fld"><span>Bed time</span><input type="time" id="slp-qb" value="${esc(w.bed)}"></label><label class="fld"><span>Wake time</span><input type="time" id="slp-qw" value="${esc(w.wake)}"></label></div></div>
      <div class="cta-row"><button class="btn primary" data-slp="qsave">Save</button><button class="btn ghost" data-slp="qok">These are fine</button><button class="lnk" data-slp="qoff">I don't want this card</button></div></section>`;
    if (up) return `<details class="share-box slp-card slp-up"><summary><b>Staying up tonight.</b> <span class="lnk">Staying up well</span></summary>${plan(up)}
      <div class="cta-row"><button class="btn ghost sm" data-slp="bed">Heading to bed now</button><button class="lnk" data-slp="hide">Hide for tonight</button></div></details>`;
    return `<section class="share-box slp-card" aria-label="Sleep"><div><p class="eyebrow">Sleep</p><h2>Past your bed time (${esc(fmtAt(w.bed))})</h2>
      <p class="muted sm">${hv.length ? "A short night costs most on hard or early tasks. Tomorrow has:" : "Tomorrow looks light, but every hour up tonight usually comes out of tomorrow's energy."}</p>
      ${hv.length ? `<ul class="slp-hv">${hv.map(hvLi).join("")}</ul>` : ""}
      ${srcP(w)}</div>
      <div class="cta-row"><button class="btn primary" data-slp="bed">Heading to bed</button><button class="btn ghost" data-slp="up">Staying up on purpose</button></div>
      <div class="chips slp-why" hidden>${WHY.map(([k, l]) => `<button class="chip" data-slp-why="${k}">${l}</button>`).join("")}</div>
      <div class="cta-row slp-l"><button class="lnk" data-slp="set">Change my times</button><button class="lnk" data-slp="hide">Not tonight</button></div></section>`;
  }
  const gap = (x, y) => { const g = Math.abs(mOf(x) - mOf(y)) % 1440; return Math.min(g, 1440 - g); };
  function drift() { const d = D(), tp = taps(); if (!d.bed || !tp || tp.n < 5 || (gap(d.bed, tp.bed) < 60 && gap(d.wake, tp.wake) < 60)) return null; return d.driftNo === tp.bed + tp.wake ? null : tp; }
  const driftKey = () => { const tp = taps(); return tp ? tp.bed + tp.wake : null; };
  const driftHtml = () => { const tp = drift(); return tp ? `<p class="sm slp-dr">Your In bed and Out of bed taps average ${esc(fmtAt(tp.bed))} to ${esc(fmtAt(tp.wake))}, an hour or more off from your set times. <button class="lnk" data-slp="dyes">Use these</button> <button class="lnk" data-slp="dno">Keep mine</button></p>` : ""; };
  function hrow() { const w = win(); return `<div class="hb-row"><div><b>Sleep window</b><p class="muted sm">${esc(fmtAt(w.bed))} to ${esc(fmtAt(w.wake))} (${hTxt(hrsOf(w.bed, w.wake))}). ${SRCT[w.src]}.</p>${driftHtml()}</div><button class="btn ghost" data-slp="set">Change</button></div>`; }
  function rtBox() { const w = win(); return `<section class="share-box slp-rt"><div><h2>Sleep window: ${esc(fmtAt(w.bed))} to ${esc(fmtAt(w.wake))}</h2><p class="muted sm">${SRCT[w.src]}. ${tip()}</p>${driftHtml()}</div><div class="cta-row"><button class="btn ghost sm" data-slp="set">Change</button><button class="btn ghost sm" data-guide="sleep">Sleep guide</button></div></section>`; }
  function sleepyLine() { const a = NMT.sleepAvg(14); return a && a.n >= 3 && a.mins < 420 ? `Your own estimates average ${NMT.durTxt(Math.round(a.mins))} of sleep over ${a.n} logs. Most adults need 7 or more hours of sleep (${CDC}).` : tip(); }
  function setD() {
    let dl = $("#slp-d"); if (!dl) { dl = document.createElement("dialog"); dl.id = "slp-d"; dl.className = "mini wit-d"; dl.setAttribute("aria-label", "Sleep window"); document.body.appendChild(dl); }
    const w = win(), tp = taps(), rb = rtAt("bedtime"), ru = rtAt("up"), nd = nextDay();
    const early = S.tasks.filter((t) => !t.done && !t.later && !t.rt && t.due === nd && t.at).sort((a, b) => a.at.localeCompare(b.at))[0];
    const S2 = [];
    if (tp) S2.push([tp.bed, tp.wake, `Your In bed and Out of bed taps: ${fmtAt(tp.bed)} to ${fmtAt(tp.wake)} on average, ${hTxt(tp.hrs)} apart, from ${tp.n} clear pair${tp.n > 1 ? "s" : ""}${tp.n < 5 ? " (a few more makes this surer)" : ""}. Not how long you slept.${tp.spread >= 2 ? ` Your In bed time varied by about ${hTxt(tp.spread)}.` : ""}`]);
    if (rb && ru) S2.push([atOf(mOf(rb) + 30), ru, `Your routines: bedtime routine at ${fmtAt(rb)}, up at ${fmtAt(ru)}.`]);
    if (early) S2.push([atOf(mOf(early.at) - 60 - 480), atOf(mOf(early.at) - 60), `Earliest timed task ${nd === isoOff(0) ? "today" : "tomorrow"}: ${early.title} at ${fmtAt(early.at)}. For 8 hours plus an hour to get going: bed by ${fmtAt(atOf(mOf(early.at) - 540))}.`]);
    S2.push([START.bed, START.wake, `Starter times: 10:30 PM to 6:30 AM. Adults need 7 or more hours (CDC).`]);
    dl.innerHTML = `<h2>Sleep window</h2><p class="muted sm">The bed and wake time the app plans around. Pick what fits your life, night shifts included. Stays on this phone. Not medical advice.</p>
      <div class="slp-f"><label class="fld"><span>Bed time</span><input type="time" id="slp-b" value="${esc(w.bed)}"></label><label class="fld"><span>Wake time</span><input type="time" id="slp-w" value="${esc(w.wake)}"></label></div>
      <p class="muted sm" id="slp-h"></p>
      <h3>Suggestions</h3><ul class="slp-sg">${S2.map(([b, k, t], i) => `<li>${esc(t)} <button class="lnk" data-sg="${i}">Use</button></li>`).join("")}</ul>
      <label class="dt-ck"><input type="checkbox" id="slp-on" ${D().off ? "" : "checked"}> Show a card on Today after my bed time</label>
      <p class="muted fine">${tip()}</p>
      <div class="cta-row"><button class="btn primary" data-sv>Save</button><button class="btn ghost" data-sx>Close</button></div>`;
    const hb = () => { const b = $("#slp-b").value, k = $("#slp-w").value; $("#slp-h").textContent = b && k ? `That's ${hTxt(hrsOf(b, k))} in bed.${hrsOf(b, k) < 7 ? " Under 7 hours, so expect it to cost some energy." : ""}` : ""; };
    $("#slp-b", dl).oninput = $("#slp-w", dl).oninput = hb; hb();
    $$("[data-sg]", dl).forEach((x) => x.onclick = () => { const s = S2[+x.dataset.sg]; $("#slp-b").value = s[0]; $("#slp-w").value = s[1]; hb(); });
    $("[data-sx]", dl).onclick = () => dl.close();
    $("[data-sv]", dl).onclick = () => { const b = $("#slp-b").value, k = $("#slp-w").value; if (b && k) { D().bed = b; D().wake = k; } D().asked = 1; D().off = !$("#slp-on").checked; save(); dl.close(); render(); toast(`Sleep window: ${fmtAt(D().bed || w.bed)} to ${fmtAt(D().wake || w.wake)}.`); };
    dl.showModal();
  }
  function bind(m) {
    $$("[data-slp]", m).forEach((b) => b.onclick = () => {
      const a = b.dataset.slp, d = D();
      if (a === "set") return setD();
      if (a === "hide") { d.hide = nightKey(); save(); render(); return; }
      if (a === "qsave" || a === "qok") { const b2 = a === "qsave" ? $("#slp-qb", m).value : START.bed, w2 = a === "qsave" ? $("#slp-qw", m).value : START.wake; if (b2 && w2) { d.bed = b2; d.wake = w2; } d.asked = 1; save(); render(); toast(`Sleep window: ${fmtAt(d.bed || START.bed)} to ${fmtAt(d.wake || START.wake)}. Change it anytime under Health or Daily routines.`); return; }
      if (a === "qoff") { d.asked = 1; d.off = true; save(); render(); toast("Okay. No bed time card. Turn it back on from Sleep window, under Health or Daily routines."); return; }
      if (a === "dyes") { const tp = taps(); if (tp) { d.bed = tp.bed; d.wake = tp.wake; } d.driftNo = null; save(); render(); toast(`Sleep window: ${fmtAt(d.bed)} to ${fmtAt(d.wake)}.`); return; }
      if (a === "dno") { d.driftNo = driftKey(); save(); render(); return; }
      if (a === "up") { $(".slp-why", m).hidden = false; b.setAttribute("aria-expanded", "true"); return; }
      if (a === "bed") { d.hide = nightKey(); let lg = false; if (NMT.uses("bed")) { NMT.log("bed"); lg = true; } save(); render(); toast(`Good night.${lg ? " In bed logged." : ""} Wake time ${fmtAt(win().wake)}.`); }
    });
    $$("[data-slp-why]", m).forEach((b) => b.onclick = () => { const k = b.dataset.slpWhy; if (k === "cant") { NIGHT.start(true); go("night"); return; } D().up = { n: nightKey(), why: k }; save(); render(); setTimeout(() => { const c = $(".slp-up"); if (c) c.open = true; }, 0); });
    $$("[data-slp-open]", m).forEach((b) => b.onclick = () => openTask(S.tasks.find((t) => t.id === b.dataset.slpOpen)));
    $$(".slp-rt [data-guide]", m).forEach((b) => b.onclick = () => { guideFrom = view; guideId = b.dataset.guide; go("guide"); });
  }
  return { card, hrow, rtBox, sleepyLine, bind, win, taps, wind, windLine, said: () => D().said === nightKey(), markSaid: () => { D().said = nightKey(); save(); } };
})();
function timeAgo(at) { const m = Math.round((Date.now() - at) / 6e4); return m < 1 ? "just now" : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} hr ago` : `${Math.round(m / 1440)} days ago`; }
const CARE = window.NMCare({ covered: (k) => RT.covers(k), S: () => S, save: () => save(), newTask: (o) => newTask(o), today: () => isoOff(0), esc: (s) => esc(s), rerender: () => render() });
function vCoachG() { // v239: the Coach shows the task's guide right under its buttons, like the task screen
  const h = COACH.view(), id = (h.match(/id="co-done" data-id="([^"]+)"/) || [])[1], t = id && S.tasks.find((x) => x.id === id), g = t && gOf(t);
  if (!g) return h; guideId = g.id; guideFrom = "coach";
  return h + `<div class="tk-g co-g ${g.title.trim().toLowerCase() === t.title.trim().toLowerCase() ? "same" : ""}">${vGuide()}</div><div class="tk-acts tk-end"><button class="btn good lg" data-co-end>Done, check it off</button></div>`;
}
const COACH = window.NMCoach({ inlineGuide: true, fit: (t) => !!t.fit, meta: (t) => taskMeta(t), edit: (t) => openEditor(t), hc: (t) => DC.isHc(t), S: () => S, save: () => save(), render: () => render(), go: (v) => go(v), esc: (s) => esc(s), ranked: (c) => todayRanked(c),
  // v304: a check-in under 3 hours old is current. Anything older is not treated as a fact: pick something short and easy, and say so.
  ctx: () => { const sr = S.sitrep; return sr && sr.at && !sr.blank && Date.now() - sr.at < 3 * 36e5 ? { fresh: true, ago: timeAgo(sr.at), ctx: S.ctx } : { fresh: false, ctx: { time: 15, energy: 1, cat: "any", loc: null, est: ["time", "energy"] } }; },
  checkin: () => { draftSR = {}; sq = 0; go("sitrep"); }, empty: () => !active().length, guides: () => { gOnly = ""; gPick = null; go("guides"); }, nowDate: (t) => commitment(t) && atLeft(t) != null && atLeft(t) <= 15 && atLeft(t) >= -60, isEv: (t) => isEv(t), anyTime: (t) => isEv(t) && !t.at, anyTimes: () => active().filter((t) => commitment(t) && isEv(t) && !t.at), workLbl: (t) => startLbl(t), long: (t) => isLong(t), worked: (t) => workedOn(t), dur: (t) => spentL(t), coming: (id) => active().filter((t) => t.id !== id && commitment(t) && evLeft(t) > 0).sort((a, b) => evLeft(a) - evLeft(b))[0] || null, left: (t) => atLeft(t), at: (t) => fmtAt(t.at), inMins: (n) => inMins(n), complete: (t, o) => complete(t, 0, false, o), withOcc: (t, f) => withOcc(t, f), focus: (t) => t && openFocus(t),
  task: (id) => S.tasks.find((t) => t.id === id), toy: (k) => openClk(k), guide: (id) => GUIDES.find((g) => g.id === id), fmtMins: (n) => fmtMins(n), effMins: (t) => effMins(t),
  bindGuides: (m) => $$("[data-guide]", m).forEach((b) => b.onclick = () => { guideFrom = view === "coach" || view === "sitrep" ? "brief" : view; guideId = b.dataset.guide; go("guide"); }) });
function finishSR(sr) {
  const slp = sr.slp; sr = { ...sr, at: Date.now() }; delete sr.slp; /* v339: sleep length goes to the sleep log only, never into the check-in or its Ask Perplexity text */
  if (sr.tags || sr.typed != null) { sr.note = [...(sr.tags || []), sr.typed || ""].filter(Boolean).map((x, i) => i ? x.charAt(0).toLowerCase() + x.slice(1) : x).join(", "); }
  if (sr.fire !== "emergency") { const open = S.tasks.filter((t) => !t.done && !t.later && t.due && !evPast(t)), dd = open.map((t) => dueDays(t.due)); sr.fire = dd.some((d) => d < 0) ? "overdue" : dd.some((d) => d === 0) ? "today" : "none"; }
  /* v331: a check-in with every question skipped saves nothing to Health history (it would count as a day "with a record").
     Whatever is saved is named on the plan: Health history, Felt off in Quick log, care tasks on the List. */
  const any = [sr.time, sr.fuel, sr.loc, sr.body, sr.pain, sr.sleep, sr.note].some((v) => v != null && v !== "") || [sr.head, sr.sym, sr.tt].some((v) => (v || []).length);
  const sv = [], cp = (x) => x === undefined ? undefined : JSON.parse(JSON.stringify(x));
  const U = { at: sr.at, pre: { sitrep: cp(S.sitrep || null), lastSitrep: cp(S.lastSitrep || null), started: !!S.started, ctx: cp(S.ctx) } }; /* what Undo needs: values before, and exactly what this check-in changed */
  if (any) { U.hx = NMHX.log(sr); sv.push("a check-in in Health history"); }
  NMP.adjust(sr); { const c = CARE.run(sr); if (c.undo) { U.add = c.undo.add; U.gone = c.undo.gone; delete c.undo; } sr.care = c; } if (sr.care?.gone?.length) sv.push(`${sr.care.gone.length} care ${sr.care.gone.length === 1 ? "task" : "tasks"} cleared from your List`); if (sr.care?.add?.length) sv.push(`${sr.care.add.length} care ${sr.care.add.length === 1 ? "task" : "tasks"} on your List`);
  { const sy = sr.sym || []; if (sy.includes("sick") || sy.includes("dizzy")) { const fo = NMT.offAdd(sy.includes("dizzy") ? ["dizzy"] : [], "sr"); if (fo && (fo.isNew || fo.added.length || fo.re?.length)) { U.off = { at: fo.at, isNew: fo.isNew, added: fo.added, snap: fo.snap, re: fo.re }; if (fo.isNew || fo.added.length) sv.push(fo.isNew ? "Felt off in Quick log" : "dizzy added to today's Felt off"); } } } // v179: Felt off logs itself
  { const x = slp?.p && NMT.sleepSave(slp.p, "ci"); if (x) { U.slp = x.rec; sv.push("how long you slept in Quick log"); } else if (slp?.p && NMT.sleepClash(slp.p)) sr.slpNo = 1; }
  sr.saved = sv; if (sv.length) S.ckUndo = U; else delete S.ckUndo;
  planReq = hpQ ? { at: sr.at, q: hpQ } : null; hpFold = !!hpQ && !hpBad(hpQ); hpTap = null;
  /* v338: an all-skipped check-in is not a check-in. The plan still opens, but the last real check-in, its context,
     the bot's day stamp, Today's move and the List's "ranked for your check-in" stay as they were. */
  if (!any) { sr.blank = 1; S.sitrep = sr; S.started = true; draftSR = null; sq = 0; sessionSkip.clear(); save(); go("brief"); return; }
  S.sitrep = sr; S.lastSitrep = sr; S.started = true;
  S.ctx.time = sr.time || S.ctx.time || 30; S.ctx.energy = Math.min(sr.fuel || 2, NMP.energyCap(sr.pain)); S.ctx.loc = sr.loc || null; S.ctx.cat = "any";
  S.ctx.fr = sr.fuel || 0; S.ctx.pa = NMP.energyCap(sr.pain) < (sr.fuel || 2) ? sr.pain : 0; /* v338: kept apart so wording can say pain, not energy */
  S.ctx.est = [...(sr.time ? [] : ["time"]), ...(sr.fuel ? [] : ["energy"])]; /* v317: skipped answers stay unknown; wording calls these a guess. v338: also when pain lowered the guess */
  U.ctx = cp(S.ctx); draftSR = null; sq = 0; sessionSkip.clear(); save(); go("brief");
}
/* v339: undo one check-in, the latest, while its plan is up. Every step compares with what the check-in wrote: anything changed since
   then stays and is named. Entries, tasks and sleep logs it didn't make are never touched. */
function ckUndo() {
  const U = S.ckUndo; if (!U || U.at !== S.sitrep?.at) return; const kept = [], same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
  if (!U.pre || typeof U.pre !== "object") U.pre = {}; if (!U.hx?.e) delete U.hx; if (!Array.isArray(U.off?.added)) delete U.off; if (!U.slp?.set) delete U.slp;
  if (U.hx && !NMHX.unlog(U.hx)) kept.push("the Health history entry");
  const arr = (x) => (Array.isArray(x) ? x : []).filter((v) => v && typeof v === "object"); /* damaged saves can't break Undo */
  arr(U.add).forEach((a) => { const t = S.tasks.find((x) => x.id === a.id); if (!t) return; if (same(t, a)) S.tasks = S.tasks.filter((x) => x !== t); else kept.push(`"${t.title}"${t.done ? " (done)" : ""}`); });
  arr(U.gone).filter((g) => g.t?.id).sort((a, b) => a.i - b.i).forEach(({ t, i }) => { if (!S.tasks.some((x) => x.id === t.id || (x.care === t.care && !x.done))) S.tasks.splice(Math.min(i, S.tasks.length), 0, t); });
  { const R = S.drn?.R, r = Array.isArray(R) && R.find((x) => x.at === U.hx?.e?.at); if (r) { if (r.tags?.length) kept.push("the energy dip reasons you picked"); else S.drn.R = R.filter((x) => x !== r); } } /* the dip card this check-in brought up */
  if (U.off && NMT.offUndo(U.off)) kept.push("Felt off");
  if (U.slp) { const r = NMT.sleepUndo(U.slp); if (r.kept) kept.push("the sleep log"); }
  if (U.ctx) { const C = S.ctx, P = U.pre.ctx || {}, was = (k) => (P.est || []).includes(k), now = (k) => (C.est || []).includes(k), back = new Set();
    ["time", "energy", "loc", "cat", "fr", "pa"].forEach((k) => { if (!same(C[k], U.ctx[k])) return; if (P[k] === undefined) delete C[k]; else C[k] = P[k]; back.add(k); });
    const est = ["time", "energy"].filter((k) => back.has(k) ? was(k) : now(k)); if (est.length || P.est || C.est) C.est = est; estFix();
    if (S.lastSitrep?.at === U.at) S.lastSitrep = U.pre.lastSitrep; }
  if (!U.pre.started && !S.tasks.length) S.started = false;
  S.sitrep = U.pre.sitrep; if (!planFresh()) S.sitrep = null; delete S.ckUndo; planReq = null; hpFold = false; save(); NAV = [];
  const to = S.sitrep ? "brief" : "sitrep"; if (view === to) render(); else go(to, { root: 1 }); window.scrollTo({ top: 0 });
  const h = $("main h1, main .eyebrow") || $("main"); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  toast(kept.length ? `Check-in undone, except what changed since. Kept: ${kept.join(", ")}.` : "Check-in undone. Everything it saved was taken back.", null, null, kept.length ? 12000 : 6000);
}
function bPic(m) {
  $$("[data-pic]", m).forEach((b) => b.onclick = () => { if (b.dataset.pic === "now") { picSaveNow(); toast("Saving the pictures. Keep the app open for a minute or two."); } else { S.picSave = "later"; save(); } render(); });
}
function bSitrep(m) {
  bNight(m);
  if (!draftSR) { bTriage(m); bindActs(m); bHelp(m); COACH.bindCard(m); const dm = $("#t3-demo", m); if (dm) dm.onclick = () => { loadDemo(); save(); render(); toast("Example tasks added."); }; }
  bPic(m);
  const so = $("#sos-open", m); if (so) so.onclick = () => { sosView = true; render(); window.scrollTo({ top: 0 }); };
  const sb = $("#sos-back", m); if (sb) sb.onclick = () => { if (triKey) { triKey = null; render(); window.scrollTo({ top: 0 }); return; } sosView = false; sosLeave(); };
  const n = $("#sr-new", m); if (n) n.onclick = () => { draftSR = {}; sq = 0; render(); };
  if (!draftSR) return;
  const last = sq >= SRQ.length;
  const keepNote = () => { const t = $("#sr-note", m); if (t) draftSR.typed = t.value.trim(); };
  $$(".sr-t", m).forEach((b) => b.onclick = () => { const v = b.dataset.t, T = draftSR.tags || []; draftSR.tags = T.includes(v) ? T.filter((x) => x !== v) : [...T, v]; b.setAttribute("aria-pressed", draftSR.tags.includes(v)); });
  const rx = $("#hp-req-x", m); if (rx) rx.onclick = () => { keepNote(); hpClear(); render(); $(".sr-h")?.focus({ preventScroll: true }); };
  const sn = $("#sr-note", m); if (sn) sn.onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); adv(); } };
  const adv = () => { if (sq < SRQ.length) { sq++; render(); window.scrollTo({ top: 0 }); } else { keepNote(); finishSR(draftSR); } };
  $("#sr-back", m).onclick = () => { keepNote(); if (sq) { sq--; render(); } else { draftSR = null; planFresh() ? go("brief") : render(); } };
  $("#sr-skip", m).onclick = adv;
  $$(".sr-o:not(.sr-t)", m).forEach((b) => b.onclick = () => {
    const Q = SR.find((x) => x.k === b.dataset.k), o = Q.opts.find((x) => String(x[0]) === b.dataset.o)[0];
    if (Q.multi) {
      let a = draftSR[Q.k] || [];
      if (a.includes(o)) a = a.filter((x) => x !== o); else { if (o === "fine") a = []; else a = a.filter((x) => x !== "fine"); a.push(o); if (a.length > Q.multi) a.shift(); }
      draftSR[Q.k] = a; $$(`.sr-o[data-k="${Q.k}"]`, m).forEach((x) => x.setAttribute("aria-pressed", a.map(String).includes(x.dataset.o)));
    } else if (last) {
      draftSR[Q.k] = draftSR[Q.k] === o ? undefined : o; $$(`.sr-o[data-k="${Q.k}"]`, m).forEach((x) => x.setAttribute("aria-checked", draftSR[Q.k] != null && String(draftSR[Q.k]) === x.dataset.o));
    } else { draftSR[Q.k] = o; b.setAttribute("aria-checked", "true"); setTimeout(adv, 140); }
  });
  const sl = $("#sr-slp", m), slBack = () => $("#sr-slp")?.focus({ preventScroll: true }); if (sl) sl.onclick = () => { keepNote(); NMT.sleepForm({ st: draftSR.slp?.st, ci: (x) => { if (x) draftSR.slp = x; else delete draftSR.slp; }, back: slBack }); };
  const slk = (k) => { const b = $(k, m); if (b) b.onclick = () => { keepNote(); const x = draftSR.slp, e = NMT.sleepClash(x.p); if (e) { if (k === "#sr-slps") { x.p.at = e.at; x.st.sel = "upd"; x.txt += " (changes the one already logged)"; } else { x.p.sep = 1; x.st.sel = "new"; x.txt += " (a separate sleep)"; } } render(); slBack(); }; }; slk("#sr-slps"); slk("#sr-slpn");
  const slx = $("#sr-slpx", m); if (slx) slx.onclick = () => { keepNote(); delete draftSR.slp; render(); slBack(); };
  $$("#sr-finish, #sr-finish2", m).forEach((b) => b.onclick = adv);
  NMP.bindScale(m, "srp", () => draftSR.pain, (v) => { draftSR.pain = v; });
}

/* Tap-to-fill suggestions: fewer keystrokes everywhere */
const STEP_BANK = {
  home: ["Grab the supplies first", "Clear the area", "Do the main part", "Put everything back"],
  errands: ["Check the hours", "Make a short list", "Grab keys, wallet, bags", "Go straight there and back"],
  money: ["Log in to the account", "Check the amount and due date", "Pay it or set up autopay", "Save the confirmation number"],
  medical: ["Find the insurance card", "Write down your questions", "Call the office or use the portal", "Put the date on the calendar"],
  work: ["Open the file", "Write a rough first line", "Fix it up", "Send or submit it"],
  social: ["Pick one person", "Write a short message", "Send it"],
  fun: ["Pick one thing", "Set an end time", "Enjoy it, no guilt"],
  selfcare: ["Drink some water", "Set a 10-minute timer", "Do the smallest version"],
};
const GENERIC_STEPS = ["Set a 10-minute timer", "Do the first tiny piece", "Take a short break", "Mark it done"];
const NOTE_SUGG = {
  sos: ["Someone collapsed", "Someone is choking", "Stroke signs", "Bad bleeding", "Something's on fire", "I smell gas", "I fell", "Overheating", "Tornado warning", "Flooded road"],
  surv: ["Bear nearby", "Aggressive dog", "Snakebite", "Bee swarm", "Lost on a trail", "Someone's following me", "Someone broke in", "Wildfire nearby"],
  prep: ["Power's out", "Pipe is leaking", "Car broke down", "Weird call, maybe a scam", "Lost my wallet"],
  life: ["Kitchen's a mess", "Meds not taken", "Haven't showered", "Teeth not brushed", "Can't make myself do basics", "Bills to pay", "Need to call someone", "Inbox is out of control", "Can't focus", "Haven't eaten", "In pain", "Can't sleep", "Big deadline", "Studying for a test", "Stuck waiting", "Angry, about to reply", "Need to apologize", "Hard conversation coming", "Friend is struggling", "Too many asks", "Medical bill looks wrong", "Car won't start", "Toilet's clogged"],
};
const SEARCH_SUGG = ["pain", "can't sleep", "bills", "fire", "bear", "hike", "birds", "flat tire", "apologize", "say no", "holidays", "halloween", "awkward", "paint", "drill"];
const LABEL_SUGG = ["This one", "Turn here", "Push", "Pull", "Off", "On", "Check this", "Don't touch", "Clean this", "Size is here"];
const suggRow = (items, target, mode, extraCls = "") => items.length ? `<div class="sugg ${extraCls}" role="group" aria-label="Suggestions">${items.map((it) => { const [label, val, meta] = Array.isArray(it) ? it : [it, it, ""]; return `<button type="button" class="sg" data-st="${target}" data-sm="${mode}" data-sv="${esc(val)}"${meta ? ` data-meta="${esc(meta)}"` : ""}>${mode === "line" || mode === "comma" ? "+ " : ""}${esc(label)}</button>`; }).join("")}</div>` : "";
function applySugg(b) {
  const el = document.getElementById(b.dataset.st); if (!el) return;
  const v = b.dataset.sv, mode = b.dataset.sm;
  if (mode === "line") el.value = el.value.trim() ? el.value.replace(/\s+$/, "") + "\n" + v : v;
  else if (mode === "comma") el.value = el.value.trim() ? el.value.replace(/[\s,.]+$/, "") + ", " + v.charAt(0).toLowerCase() + v.slice(1) : v;
  else el.value = v;
  el.dispatchEvent(new Event("input", { bubbles: true }));
  if (mode === "line" || mode === "comma") b.remove();
  if (b.dataset.meta) { try { sgMeta(JSON.parse(b.dataset.meta)); } catch (_) {} }
}
document.addEventListener("click", (e) => { const b = e.target.closest(".sg"); if (b) { e.preventDefault(); applySugg(b); } });
/* editor: title ideas by category, as-you-type matches, step ideas, due dates */
function titleSugg() {
  const q = ($("#f-title")?.value || "").trim().toLowerCase();
  const past = [...new Set(S.tasks.map((t) => t.title))];
  const ideas = Object.entries(IDEAS).flatMap(([c, L]) => L.map((x) => ({ ...x, c })));
  let pool;
  if (q.length >= 2) {
    const hit = (t) => t.toLowerCase().includes(q) && t.toLowerCase() !== q;
    pool = [...past.filter(hit).map((t) => [t, t, ""]), ...ideas.filter((x) => hit(x.t)).map((x) => [x.t, x.t, JSON.stringify({ c: x.c, m: x.m, e: x.e, tiny: x.tiny })]), ...GUIDES.filter((g) => g.id !== "trapped" && (hit(g.title) || [g.short, ...(g.m?.kw || [])].some((k) => k.toLowerCase().includes(q)))).map((g) => [g.title, g.title, JSON.stringify({ g: g.id })])];
  } else {
    pool = ideas.filter((x) => x.c === E.cat).slice(0, 6).map((x) => [x.t, x.t, JSON.stringify({ c: x.c, m: x.m, e: x.e, tiny: x.tiny })]);
  }
  $("#f-title-s").innerHTML = (q.length >= 2 ? (pool.length ? `<p class="sg-h">Similar ideas. Tap one to use it as the task name.</p>` : "") : `<p class="sg-h">Ideas for ${esc(CATS[E.cat]?.label || "this")}. Tap one, or type your own.</p>`) + suggRow(pool.slice(0, 6), "f-title", "set");
  if (q.length < 2 && !pool.length) $("#f-title-s").innerHTML = ""; /* your own categories have no idea bank */
}
// v151: emergency and safety guides never offer their steps for an everyday task ("Feed dog lunch" was getting the loose-dog steps).
const NO_STEP_GRP = new Set(["sos", "surv", "safe", "isit", "bump", "resist"]);
// Only specific keywords count (ones 2 or fewer guides share). "dog" is a search tag on 15 guides; "dog choking" is a match.
let KWN = null; const kwN = () => { if (!KWN) { KWN = {}; GUIDES.forEach((g) => (g.m?.kw || []).forEach((k) => { KWN[k] = (KWN[k] || 0) + 1; })); } return KWN; };
function stepSugg() {
  const title = ($("#f-title")?.value || "").toLowerCase(), have = ($("#f-notes")?.value || "").toLowerCase();
  const g = GUIDES.find((x) => !NO_STEP_GRP.has(x.grp) && (x.m?.kw || []).some((k) => kwN()[k] <= 2 && new RegExp("\\b" + k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b").test(title)));
  const guess = Object.entries(KEYWORDS).find(([, L]) => L.some((k) => new RegExp("\\b" + k + "\\b").test(title)))?.[0];
  const bank = [...(STEP_BANK[guess || E.cat] || []), ...GENERIC_STEPS].filter((x) => !have.includes(x.toLowerCase()));
  $("#f-notes-s").innerHTML = `<p class="sg-h">Tap a suggestion below to add it as the next step.</p>` + (g && !have ? `<div class="sugg"><button type="button" class="sg wide" data-st="f-notes" data-sm="set" data-sv="${esc(g.steps.join("\n"))}">Use the "${esc(g.title)}" guide steps</button></div>` : "") + suggRow([...new Set(bank)].slice(0, 7), "f-notes", "line");
}
function sgMeta(m) {
  if (m.g) { const g = GUIDES.find((x) => x.id === m.g); m = { m: g.mins, e: g.e, steps: g.steps, gid: g.id }; }
  if (m.c && CATS[m.c] && !catMine(E.cat)) { E.cat = m.c; $$("#f-cat button").forEach((x) => x.setAttribute("aria-checked", x.dataset.v === m.c)); }
  if (m.m) { const v = QMINS.find((x) => x >= m.m) || 120; E.mins = v; $$("#f-mins button").forEach((x) => x.setAttribute("aria-checked", x.dataset.v === String(v))); }
  if (m.e) { E.eff = m.e; $$("#f-eff button").forEach((x) => x.setAttribute("aria-checked", x.dataset.v === String(m.e))); }
  const n = $("#f-notes");
  if (n && !n.value.trim()) { if (m.steps) n.value = m.steps.join("\n"); else if (m.tiny) n.value = "Smallest version: " + m.tiny; }
  if (m.gid) { E.guide = m.gid; fGuide(); }
  stepSugg();
}
function dueSugg() {
  const d = (k) => { const x = new Date(); x.setHours(12); x.setDate(x.getDate() + k); return x.toISOString().slice(0, 10); };
  const wd = new Date().getDay(), toSat = (6 - wd + 7) % 7 || 7, toMon = (8 - wd) % 7 || 7;
  $("#f-due-s").innerHTML = suggRow([["Today", d(0)], ["Tomorrow", d(1)], ["This weekend", d(toSat)], ["Next week", d(toMon)], ["In a month", d(30)], ["No date", ""]], "f-due", "set", "tight");
}
function atSugg() {
  $("#f-at-s").innerHTML = suggRow([["9 AM", "09:00"], ["Noon", "12:00"], ["3 PM", "15:00"], ["6 PM", "18:00"], ["8 PM", "20:00"], ["No set time", ""]], "f-at", "set", "tight");
}
function nextAtDate(at) { const [h, m] = at.split(":").map(Number), x = new Date(); x.setHours(h, m, 0, 0); return isoOff(x > Date.now() ? 0 : 1); }
function sitList(sr) {
  let L = [...NOTE_SUGG.life, ...NOTE_SUGG.prep];
  if (sr.loc === "car" || sr.loc === "out") L = ["Car broke down", "Flooded road", "Overheating", "Stuck waiting", ...L];
  if (sr.body >= 2) L = ["In pain", "Too hot", ...L];
  if (sr.fuel === 1) L = ["Wiped out", ...L];
  L = L.filter((x) => !["Haven't eaten", "Can't sleep", "Can't focus"].includes(x)); // already in the feelings row
  const T = sr.tags || [];
  return [...new Set([...T, ...L])].slice(0, Math.max(14, T.length));
}

/* Ask Perplexity: opens a pre-filled search in a new tab */
const pplx = (q) => "https://www.perplexity.ai/search/new?q=" + encodeURIComponent(q.slice(0, 3000));
/* v310: one honest privacy line and one full list, used everywhere */
const PRIV_SHORT = "Your data is saved on this phone. No account. A few optional features use the internet. See Settings.";
const PRIV_LIST = `<ul class="muted sm priv-l"><li><b>Heat warnings:</b> the town you type, then its map location, go to a weather service for the forecast.</li><li><b>Online food search and barcodes:</b> the words or barcode number you look up go to two public food databases.</li><li><b>Ask Perplexity buttons:</b> when you tap one, your question goes to Perplexity. Some buttons also add your latest check-in, your top tasks, a short summary of your last 2 weeks of health and exercise, or the answers from that screen, to get better help.</li><li><b>Feedback:</b> only the email you choose to send.</li><li><b>Visit counter:</b> counts that the app was opened. No cookies, and nothing you type or track.</li></ul><p class="muted sm">Like any website, these services can see your internet address.</p>`;
/* v312: level lists live up here so the first render can use them */
const LVLS = [["few", "Just the basics", "Today, List and Toolbox, with big buttons. Everything else is one tap away under More things."], ["mine", "My picks", "The basics plus the parts you choose."], ["all", "Everything", "The full app, with every part and card showing."]];
const LV_CARDS = [["qb", "Quick buttons", "Your shortcut buttons on Today. Pick them with Edit shortcuts."], ["ql", "Quick log", "The one-tap tracker row on Today."], ["rt", "Daily routines card", "Today's routines, on Today."], ["dt", "Dates card", "Coming birthdays and holidays, on Today."], ["sl", "Sleep card", "Bed and wake times, on Today."], ["cn", "Weekly coach note", "A short note about your week, on Today."]];
const FIRSTS = [["step", "One next step for me", "The two help buttons come first on Today."], ["list", "My list", "Your Top 3 tasks come first, with the help buttons right under them."]];
const LV_HIDE = { few: ["qb", "ql", "rt", "dt", "sl", "cn"], mine: ["cn"] };
const LV_PARTS = [["health", "Health tab", "health"], ["fit", "Exercise tab", "fit"], ["toys", "Toys tab", "toys"], ["money", "Money", "money"]];
const askBtn = (q, label = "Ask Perplexity") => `<a class="btn ghost ask" href="${esc(pplx(q))}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>${esc(label)}</a>${navigator.onLine ? "" : `<p class="muted fine off-note">You're offline. Ask Perplexity needs internet. The guides here still work.</p>`}`;
// Curated "second opinion" prompt: every sitrep answer + top tasks + the guide we picked.
const SR_NAMES = { loc: "Where", time: "Time", fuel: "Energy", body: "Body", head: "Head", fire: "Urgent", who: "Who's around", note: "Notes" };
function srMissing(sr) { return SR.filter((q) => !q.auto).filter((q) => { const v = sr[q.k]; return (q.k === "body" && sr.bodyInf) || v == null || v === "" || (Array.isArray(v) && !v.length); }).map((q) => SR_NAMES[q.k]).filter(Boolean); }
function fullPrompt(sr) {
  const L = (k) => LBL(k, sr[k]);
  const line = (k, txt) => txt ? `- ${k}: ${txt}` : "";
  const R = (typeof ranked === "function" ? todayRanked() : []);
  const fits = R.filter((r) => r.fits).slice(0, 5), rest = fits.length ? [] : R.slice(0, 3);
  const tl = (r, i) => {
    const t = r.t, d = t.due ? Math.round((new Date(t.due + "T00:00") - today0()) / DAY) : null;
    const due = d == null ? "" : d < 0 ? `, ${-d} day${d === -1 ? "" : "s"} overdue` : d === 0 ? ", due today" : d === 1 ? ", due tomorrow" : `, due in ${d} days`;
    const due2 = due && t.at && d >= 0 ? due + " at " + fmtAt(t.at) : due;
    return `${i + 1}. ${t.title} (about ${fmtMins(effMins(t))}, ${EFF[(t.eff || 2) - 1][1].toLowerCase()}${due2})`;
  };
  const G = rankGuides(sr), g = G[0]?.g;
  const parts = [
    "Help me decide what to do next. Here's my situation right now:",
    line("Where", L("loc")),
    line("Time I have", L("time")),
    line("Energy", L("fuel")),
    line("Body (pain or symptoms)", sr.bodyInf ? "" : L("body")),
    line("How I feel", (sr.head || []).map((h) => LBL("head", h)).join(", ")),
    line("Anything urgent", L("fire")),
    line("Who's around", L("who")),
    line("Notes", (sr.note || "").trim()),
    sr.pain != null ? line("Pain (0-10, rated by what it stops me doing)", NMP.word(sr.pain)) : "",
    sr.sleep ? line("Sleep last night", ["", "bad", "OK", "good"][sr.sleep]) : "",
    fits.length ? "\nMy task list, best fits first:\n" + fits.map(tl).join("\n")
      : rest.length ? "\nNothing on my list fits right now. Closest tasks:\n" + rest.map(tl).join("\n")
      : "\nMy task list is empty.",
    g ? `\nThe app suggested this guide: ${g.title} (${g.short}).` : "",
    NMF.prompt(),
    NMHX.prompt(),
    "\nPlease answer in this format:",
    "1. The ONE thing to do first, and why, in two sentences.",
    "2. Three to five short numbered steps to do it, sized to my time and energy.",
    "3. What to do after that, if I still have time and energy.",
    "4. One thing I can skip or put off today without guilt.",
    "Keep it short, plain, and kind. No jargon. If anything here sounds like a safety or health emergency, tell me to call 911 first.",
  ];
  return parts.filter(Boolean).join("\n");
}
function secondOpinion(sr) {
  const miss = srMissing(sr).filter((x) => x !== "Notes");
  const q = fullPrompt(sr);
  return `<section class="second" aria-label="Second opinion">
    <p class="eyebrow">Optional</p>
    <h2>Want another opinion? Ask Perplexity.</h2>
    <p class="muted">Sends your check-in answers, your top tasks, and a short summary of your last 2 weeks of health and exercise to Perplexity as one ready-made question. You get a short plan back.</p>
    ${miss.length ? `<p class="muted sm">You skipped: ${esc(miss.join(", "))}. It still works. More answers give Perplexity more to go on.</p>` : `<p class="muted sm">You answered every check-in question.</p>`}
    <div class="cta-row">${askBtn(q, "Ask Perplexity with all of this")}</div>
    <details class="sent"><summary>See exactly what gets sent</summary><pre tabindex="0">${esc(q)}</pre></details>
    <p class="muted fine">This goes to Perplexity only if you tap. Needs internet.</p>
  </section>`;
}
function briefQuery(sr) { return fullPrompt(sr); }
const SOS_BANNER = `<section class="sos-ban" role="alert"><p><b>If anyone is in danger, call 911 now.</b> Then use a guide while you wait.</p><a class="btn sos lg" href="tel:911">Call 911</a></section>`;

/* Briefing */
/* ---- what the note says: loose word matching plus a few plain-language synonyms ---- */
const stemW = (w) => w.length > 5 && w.endsWith("ing") ? w.slice(0, -3) : w.length > 4 && w.endsWith("ed") ? w.slice(0, -2) : w.length > 4 && w.endsWith("es") ? w.slice(0, -2) : w.length > 3 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w;
const stemT = (t) => " " + String(t || "").toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]+/g, " ").trim().split(" ").filter(Boolean).map(stemW).join(" ") + " ";
const SPOOKY = /\b(supernatural|paranormal|ghost|ghosts|ghostly|haunt\w*|spirit|spirits|spook\w*|entity|entities|demon\w*|possess\w*|poltergeist|apparition|shadow (people|figure)|presence)\b/;
const NOTE_SYN = [
  [/\b(invad\w*|invasion|intruder|prowler|broke in|break in|breaking in|someone (is )?(in|inside) (my|the) (house|home))\b/, "intruder broke in", (t) => !SPOOKY.test(t)],
  [SPOOKY, "ghost paranormal haunted bump in the night"],
  [/\b(exhaust\w*|wiped out|worn out|tired|no energy)\b/, "fatigue tired no energy"],
  [/\b(sad|depress\w*|down|low mood|crying)\b/, "sad low mood"],
  [/\b(panic\w*|freaking out|scared|afraid|terrified)\b/, "anxious panic scared"],
  [/\b(hurt\w*|ache\w*|aching|sore)\b/, "pain"],
];
// plain words for the core guides, which have no keyword list of their own
const CORE_KW = {
  overwhelmed: ["overwhelmed", "too much", "so much to do", "swamped", "buried", "everything at once", "brain dump"],
  cantstart: ["cant start", "cant get started", "procrastinating", "procrastinate", "stuck", "unmotivated", "no motivation", "putting it off", "avoiding"],
  bored: ["bored", "boring", "nothing to do"],
  fatigue: ["tired", "exhausted", "no energy", "wiped out", "worn out", "fatigue", "drained", "sleepy", "low battery"],
  pain: ["pain", "hurt", "hurting", "ache", "aching", "sore", "flare", "flare up", "headache", "cramps"],
  anxious: ["anxious", "anxiety", "panic", "worried", "nervous", "scared", "freaking out", "racing thoughts"],
  sleep: ["cant sleep", "insomnia", "up all night", "wide awake"],
  waiting: ["waiting", "stuck waiting", "waiting room", "in line"],
  lonely: ["lonely", "isolated", "no one to talk to", "miss my"],
  hungry: ["hungry", "havent eaten", "starving", "need to eat", "snack"],
  weekly: ["plan the week", "week ahead", "weekly reset"],
  maint: ["home repair", "maintenance", "fix the house"],
  deadline: ["deadline", "due today", "big deadline"],
  mess: ["kitchen a mess", "place is a mess", "house is a mess", "dirty"],
};
const kwOf = (g) => [...(g.m?.kw || []), ...(CORE_KW[g.id] || [])];
/* v339: the check-in note is read the same way as typed help. Tapped lines are exact, so only the typed words are checked for "not". Danger wording keeps every word. */
function notePos(sr) { const n = String(sr.note || ""); if (!n.trim() || hpBad(n)) return n;
  return (sr.tags || []).length || sr.typed != null ? [...(sr.tags || []), hpPos(sr.typed || "")].filter(Boolean).join(", ") : hpPos(n); }
function noteText(sr) { const t = " " + notePos(sr).toLowerCase() + " "; return t + NOTE_SYN.filter(([re, , ok]) => re.test(t) && (!ok || ok(t))).map(([, add]) => add).join(" ") + " "; }
// points per guide from the note alone
function noteScores(sr) {
  const out = new Map(); if (!(sr.note || "").trim()) return out;
  const nt = stemT(noteText(sr));
  for (const g of GUIDES) {
    if (g.id === "trapped") continue;
    let s = 0;
    for (const k of kwOf(g)) { const ks = stemT(k); if (ks.trim().length > 1 && nt.includes(ks)) s += ks.trim().includes(" ") ? 45 : 35; }
    const tw = stemT(g.title).trim().split(" ").filter((w) => w.length >= 5);
    for (const w of tw) if (nt.includes(" " + w + " ")) s += 8;
    if (s) out.set(g.id, Math.min(s, 160));
  }
  // Numbness or weakness on its own is everyday MS. It only points to the stroke check with a real warning sign, or in an arm or hand
  // (sudden, one side, face, arm, speech, vision, worst headache). Otherwise it points to the relapse check.
  const raw = " " + notePos(sr).toLowerCase().replace(/[’']/g, "") + " ";
  if (/numb|weak|tingl|pins and needles|cant feel/.test(raw)) {
    const red = /sudden|out of nowhere|all at once|just started|came on fast|one side|whole side|left side|right side|face|droop|arm and leg|slur|speech|cant (speak|talk)|find (the )?words|vision|cant see|blind|double|worst headache|confus/.test(raw);
    // Arm, or hand numbness or weakness: be cautious, stroke check first, relapse check right after.
    // Hand or finger tingling alone is everyday MS: relapse check only.
    const tingOnly = !/numb|weak|cant feel|dropping|drop things/.test(raw);
    const arm = /\barms?\b/.test(raw) || (!tingOnly && /\bhands?\b|\bfingers?\b|\bgrip\b/.test(raw));
    if (red || arm) out.set("stroke", Math.max(out.get("stroke") || 0, 80));
    if (!red && GUIDES.some((x) => x.id === "msrelapse")) out.set("msrelapse", Math.max(out.get("msrelapse") || 0, 50));
  }
  return out;
}
const spookyNote = (sr) => SPOOKY.test(" " + String(sr.note || "").toLowerCase() + " ");
const invadeNote = (sr) => /\b(invad\w*|invasion|intruder|broke in|break in|breaking in)\b/.test(String(sr.note || "").toLowerCase());
function rankGuides(sr) {
  const NS = noteScores(sr);
  const head = sr.head || [], note = " " + (sr.note || "").toLowerCase() + " ";
  return GUIDES.map((g) => {
    const m = g.m || {}; let s = 0;
    if (meHide(g)) s -= 500;
    if (sr.loc === "trapped") s += g.id === "trapped" ? 1000 : -50;
    else if (g.id === "trapped") s -= 1000;
    if (sr.fire === "emergency") s += g.grp === "sos" ? 60 : g.grp === "surv" ? 45 : -40;
    else if (URGENT(g) && g.id !== "trapped") s -= 25;
    if (sr.body === 3 && g.id === "pain") s += 90;
    if (sr.fuel === 1 && g.id === "fatigue") s += 80;
    if (sr.fire === "today" && g.id === "deadline") s += 25;
    if (sr.fire === "overdue" && g.id === "overwhelmed") s += 12;
    head.forEach((h, i) => { if ((m.head || []).includes(h)) s += 50 - i * 6; });
    if (m.body && m.body.includes(sr.body)) s += 20;
    if (m.fuel && m.fuel.includes(sr.fuel)) s += 20;
    if (m.fire && m.fire.includes(sr.fire)) s += 15;
    const ns = NS.get(g.id) || 0; if (ns) s += URGENT(g) ? 200 + ns : 60 + ns * 2; // what you typed counts most
    if (sr.loc && (m.loc || []).includes(sr.loc)) s += 10;
    if (sr.who && (m.who || []).includes(sr.who)) s += 12;
    const fb = { car: "waiting", waiting: "waiting", out: "waiting", school: "study", work: "inbox", home: "mess", bed: "sleep" }[sr.loc];
    if (fb === g.id) s += 8;
    if (sr.time && g.mins > sr.time) s -= 15;
    if (sr.fuel && g.e > sr.fuel) s -= 10;
    return { g, s };
  }).sort((a, b) => b.s - a.s);
}
// v263: the recap repeats the person's own check-in answers, word for word, then names what's actually due.
function readPairs(sr) {
  const lab = (k) => { const q = SR.find((x) => x.k === k), o = q && q.opts.find((x) => x[0] === sr[k]); return o ? o[1] : ""; };
  const P = [], wl = lab("loc") || { trapped: "Trapped or stuck" }[sr.loc];
  if (wl) P.push(["Where", wl]);
  if (sr.time) P.push(["Time free", lab("time") || fmtMins(sr.time)]);
  if (sr.fuel) P.push(["Energy", lab("fuel")]);
  if (sr.body && !sr.bodyInf) P.push(["Body", lab("body")]); /* v338: a level guessed from pain is not an answer */
  const hq = SR.find((x) => x.k === "head"), h = (sr.head || []).map((x) => (hq.opts.find((o) => o[0] === x) || [0, ""])[1]).filter(Boolean);
  if (h.length) P.push(["Feeling", h.join(" and ")]);
  const nt = (sr.note || "").trim(); if (nt) P.push(["Your note", `"${nt.length > 90 ? nt.slice(0, 88) + "…" : nt}"`]);
  return P;
}
function readLine(sr) { const P = readPairs(sr); return P.length ? "You checked in. " + P.map(([k, v]) => `${k}: ${v}.`).join(" ") : "You skipped the check-in questions."; }
// v263: on the plan card each answer gets a light shaded chip so it stands out
function readHTML(sr) { const P = readPairs(sr); return P.length ? P.map(([k, v]) => `<span class="rc"><span class="rc-k">${esc(k)}:</span> <span class="rc-v">${esc(v)}</span></span>`).join(" ") : "You skipped the check-in questions."; }
// v263: real task names instead of "Something's due today"
function dueLine(sr) {
  if (sr.fire === "emergency") return "You picked Emergency.";
  const open = S.tasks.filter((t) => !t.done && !t.later && t.due), od = open.filter((t) => dueDays(t.due) < 0 && !evPast(t)).sort((a, b) => a.due.localeCompare(b.due)), td = open.filter((t) => dueDays(t.due) === 0 && !evPast(t)).sort((a, b) => (a.at || "99").localeCompare(b.at || "99"));
  const nm = (t, late) => `${t.title} (${late ? (-dueDays(t.due) === 1 ? "1 day late" : -dueDays(t.due) + " days late") : t.at ? fmtClock(t.at) : "any time today"})`;
  const lst = (L, late) => L.slice(0, 2).map((t) => nm(t, late)).join(", ") + (L.length > 2 ? `, and ${L.length - 2} more` : "");
  const out = [];
  if (od.length) out.push(`Overdue: ${lst(od, 1)}.`);
  if (td.length) out.push(`Due today: ${lst(td)}.`);
  return out.length ? out.join("\n") : "Nothing on your list is due today.";
}
const fmtClock = (hm) => { const [H, M] = hm.split(":").map(Number); return `${H % 12 || 12}${M ? ":" + String(M).padStart(2, "0") : ""} ${H < 12 ? "AM" : "PM"}`; };
// v263: why a guide was picked, in the person's own answer words
function whyGuide(sr) {
  const hq = SR.find((x) => x.k === "head"), h = (sr.head || []).filter((x) => x !== "fine").map((x) => (hq.opts.find((o) => o[0] === x) || [0, ""])[1]).filter(Boolean);
  if (sr.body === 3) return sr.bodyInf ? "Pain: " + sr.pain : "Body: Bad day"; if (sr.fuel === 1) return "Energy: Low"; if (h.length) return "Feeling: " + h[0]; return "";
}
function guideFirst(sr, top) {
  if (!top) return true;
  if (sr.loc === "trapped" || sr.fire === "emergency" || sr.body === 3 || sr.fuel === 1) return true;
  if ((sr.head || []).some((h) => ["overwhelmed", "anxious", "cantstart", "sleep", "hungry"].includes(h))) return !(sr.fire === "today" && dueDays(top.t.due) === 0);
  return false;
}
function guideCard(g, big) {
  return `<article class="gcard ${big ? "big" : ""}">
    ${g.noimg ? "" : `<div class="gc-img"><img src="img/g-${g.id}.webp" alt="Illustrated plate for ${esc(g.title)}" loading="lazy" decoding="async"></div>`}
    <div class="gc-b">
      <p class="eyebrow">${big ? "Start with this guide" : "Guide picked from your check-in"}</p>
      <h${big ? 1 : 2} class="gc-t">${esc(g.title)}</h${big ? 1 : 2}>
      <p class="voice">"${esc(g.voice)}"</p>
      <p class="meta">${g.ongoing ? `About ${g.read || 2} min to read · ${g.steps.length} steps` : `${fmtMins(g.mins)} · ${EFF[g.e - 1][1]} effort · ${g.steps.length} steps`}</p>
      <div class="cta-row"><button class="btn ${big ? "primary lg" : "ghost"}" data-guide="${esc(g.id)}">Open the guide</button>${big ? `<button class="btn ghost lg" data-gstart="${esc(g.id)}">Start ${fmtMins(g.mins)} timer</button>` : ""}</div>
    </div>
  </article>`;
}
/* Every issue from the check-in, in a sensible order: safety, eat, pain, energy, sleep, feelings, then the rest */
function needs(sr) {
  if (sr.loc === "trapped" || sr.fire === "emergency") return [];
  const NS = noteScores(sr), out = [], byId = (id) => GUIDES.find((x) => x.id === id);
  const add = (id) => { const g = byId(id); if (g && !meHide(g) && !out.some((x) => x.id === id)) out.push(g); };
  const core = ["hungry", "pain", "fatigue", "sleep"];
  const hits = [...NS].filter(([id, v]) => v >= 45 || (v >= 35 && core.includes(id))).sort((a, b) => b[1] - a[1]).map(([id]) => id);
  hits.filter((id) => URGENT(byId(id))).forEach(add);
  if (hits.includes("caremeds")) add("caremeds"); // meds are time-sensitive
  const head = sr.head || [];
  if (head.includes("hungry") || hits.includes("hungry")) add("hungry");
  if (sr.body === 3 || hits.includes("pain")) add("pain");
  if (sr.fuel === 1 || hits.includes("fatigue")) add("fatigue");
  if (head.includes("sleep") || hits.includes("sleep")) add("sleep");
  head.forEach((h) => add(h));
  hits.forEach(add);
  return out.slice(0, 4);
}
function bNight(m) { $$("[data-night]", m).forEach((b) => b.onclick = () => NMK.open("night")); }
// v331: what the check-in saved and where. Older plans without this note say nothing rather than guess.
const savedLine = (sr) => !Array.isArray(sr.saved) ? "" : `<p class="muted sm sv-line" role="status">${sr.saved.length ? `Saved on this phone: ${esc(sr.saved.join(", "))}.` : sr.slpNo ? "Nothing was saved." : "Nothing was saved: every question was skipped."}${sr.slpNo ? " How long you slept wasn't saved: Quick log already has a sleep for that day, and you hadn't said if it's the same one. You can change it in Quick log." : ""} Opening guides or using the help box saves nothing.</p>${S.ckUndo?.at === sr.at ? `<div class="ck-un"><button class="btn ghost sm" id="ck-undo" aria-describedby="ck-un-d">Undo this check-in</button><p class="muted sm" id="ck-un-d">Takes back only what this check-in saved. Anything you added or changed since stays. Only your latest check-in can be undone, for up to 3 hours. After that it stays in Health history. You can still change tasks on List and delete recent logs in Trackers.</p></div>` : ""}`;
function vBrief() {
  const sr = S.sitrep;
  const R = todayRanked();
  const T3 = top3List(); let top = T3.find((r) => r.fits);
  // v254: a head start on tomorrow says so, and names what's waiting today
  let nxNote = "", nxToday = "";
  if (top && top.early) {
    top = { ...top, why: [{ k: "due", up: true, txt: dueLabel(top.t.due, top.t.at) + ". Fine to do early." }, ...top.why.filter((w) => w.k !== "due")] };
    const wt = T3.find((r) => !r.fits && (dueDays(r.t.due) ?? 1) <= 0);
    // v259: what's next today gets its own full-size box above the head start, not small print
    nxNote = wt ? "" : `<p class="nx-note">Nothing else due today fits your time and energy right now.</p>`;
    if (wt) nxToday = `<section class="nx-today" aria-labelledby="nxt-t"><div class="next-h"><p class="eyebrow">Next for today</p>${catChip(wt.t.cat)}</div>
      <h2 id="nxt-t">${esc(wt.t.title)}</h2><p class="meta">${esc([t3Why(wt), /^Takes /.test(t3Why(wt)) ? "" : fmtMins(effMins(wt.t))].filter(Boolean).join(" · "))}</p>
      <div class="acts"><button class="btn good lg" data-act="done" data-id="${esc(wt.t.id)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5 9-11"/></svg>Done</button><button class="btn ghost lg" data-act="open" data-id="${esc(wt.t.id)}">Open it</button></div></section>`;
  }
  const G = rankGuides(sr), NL = needs(sr), g = NL.length >= 2 ? NL[0] : G[0].g;
  const NS = noteScores(sr), noteHit = NS.has(g.id), hasNote = !!(sr.note || "").trim();
  let g2 = G.map((x) => x.g).filter((x) => x.id !== g.id && !NL.includes(x)).slice(0, 2);
  const rq = reqOf(sr); /* guides that fit what was asked for come ahead of the check-in's looser ones */
  if (rq && !hpBad(rq.q)) g2 = [...new Set([...hpFind(rq.q).strong.filter((x) => !URGENT(x) && x.id !== g.id && !NL.includes(x)).slice(0, 2), ...g2])].slice(0, 3);
  const both = spookyNote(sr) && invadeNote(sr); // "invaded by ghosts": folklore first, but keep the real-intruder guide close
  if (both && g.id !== "intruder") g2 = [GUIDES.find((x) => x.id === "intruder"), ...g2.filter((x) => x.id !== "intruder")].slice(0, 3);
  const multi = NL.length >= 2;
  const gf = guideFirst(sr, top) || noteHit || multi;
  const said = hasNote && noteHit ? (URGENT(g) ? `Your note mentions something that could be dangerous. If anyone is in danger, call 911 first. Then open the "${g.title}" guide, just below.` : `Your note matches the "${g.title}" guide. Start there. It's in the "Help based on your check-in" box below.`) : "";
  const emerg = sr.fire === "emergency";
  const urg = NL.some(URGENT) || (noteHit && URGENT(g)) || both;
  const HB = `"Help based on your check-in"`, where1 = urg ? "It's the first card below." : `It's in the ${HB} box below.`, wy = whyGuide(sr);
  const thenT = top ? ` After that, do the task "${top.t.title}".` : "";
  const call = emerg ? "Pick what's happening from the emergency guides below. Everything else can wait." : sr.loc === "trapped" ? "Getting out comes first. Your list can wait."
    : multi ? (NL.some(URGENT) ? "If anyone is in danger, call 911 first. " : "") + `Your check-in matches ${NL.length} guides. Do them in this order: ${NL.map((x) => `"${x.title}"`).join(", then ")}. ${urg ? "They're listed just below." : `They're at the top of the ${HB} box below.`}${thenT}`
    : said ? said + (both ? " If a real person might be in the house, get out and call 911." : "") + (top && !URGENT(g) ? thenT : "")
    : gf && top ? `Start with the "${g.title}" guide${wy ? `, because you checked in with ${wy}` : ""}. ${where1}${thenT}`
    : gf ? `Nothing on your list fits your time and energy right now. Try the "${g.title}" guide${wy ? `, picked because you checked in with ${wy}` : ""}. ${where1}`
    : "";
  const listPart = sr.loc === "trapped" || emerg ? "" : !R.length
    ? `<section class="empty"><h2>${active().some(repResting) ? "All caught up. Your repeating tasks are done for now." : S.tasks.some((t) => !t.done && !t.later) ? "Everything on your list is snoozed." : S.tasks.some((t) => !t.done && t.later) ? "Nothing active. Your saved-for-later tasks wait on your List." : "Your list is empty."}</h2><p class="muted">Add what's on your plate and I'll rank it next time.</p><div class="cta-row"><button class="btn primary" data-act="add">Add a task</button><button class="btn ghost" id="b-demo">Load example tasks</button></div></section>`
    : top && top.early && S.hsMin === top.t.id ? nxToday + `<section class="nx-min"><p class="eyebrow">Head start on tomorrow</p><p class="nx-min-t">${esc(top.t.title)}</p><button class="btn ghost" data-hs="show" data-id="${esc(top.t.id)}">Show it</button></section>`
    : top ? nxToday + card(top, top.early ? "Head start on tomorrow" : multi ? "After the guides: your task" : gf ? "After the guide: your task" : "Suggested task", nxNote, top.early ? `<button class="btn ghost sm nx-hide" data-hs="min" data-id="${esc(top.t.id)}">Minimize</button>` : "")
    : `<section class="empty"><h2>Nothing on your list fits right now.</h2><p class="muted">Closest is <b>${esc(R[0].t.title)}</b> (${R[0].why.filter((w) => !w.up).map((w) => esc(w.txt.toLowerCase())).join("; ") || "can't do it from here"}).</p></section>`;
  const guidePart = guideCard(g, gf);
  const noMatch = hasNote && !noteHit && !NS.size ? `<p class="muted sm">Nothing in the guides matches your note exactly. Ask Perplexity below; your note is included.</p>` : "";
  const loop = sr.loc !== "trapped" && (sr.head || []).some((h) => ["anxious", "overwhelmed", "scattered"].includes(h));
  // v249: the check-in help (guides, nurse check, tired tips, trackers) sits in one box under your buttons and next task.
  // "Hide for now" lasts until the next check-in. Anything urgent stays up top and can't be hidden.
  const needsL = multi ? `<ol class="needs">${NL.map((x) => `<li><button class="nd" data-guide="${esc(x.id)}"><span class="nd-t">${esc(x.title)}</span><span class="nd-s">${esc(x.short)} · ${fmtMins(x.mins)}</span></button></li>`).join("")}</ol>` : "";
  const nc = nurseCard(sr), pn = urg || emerg ? "" : NMPF.nudge(sr), shown = new Set(["coach", ...(NMPF.inPain(sr) ? ["pf"] : []), ...(nc.includes("data-go-sf") ? ["sf", "tired"] : []), ...(loop ? ["soc", "toys"] : [])]);
  const PT = urg || emerg || sr.loc === "trapped" ? [] : planTools(sr, shown), quiet = hpLoss(sr.note || "") || (rq && hpLoss(rq.q));
  const HP = [urg ? "" : needsL, NMP.planNote(sr), pn, nc, PT.length ? `<section class="also pl-tools"><h2>Tools that fit</h2><div class="hp-tools">${PT.map(hpToolBtn).join("")}</div></section>` : "", tiredCard(sr), DRN.card(), NMT.planCard(sr), urg ? "" : guidePart,
    loop ? `<section class="also soc-loop"><h2>Stuck on the same worry?</h2>${SOC_CARD}${quiet ? "" : toyRow("Or give your hands something to do")}</section>` : "",
    sr.loc === "trapped" || !g2.length ? "" : `<section class="also"><h2>${rq ? "More guides that fit" : "More guides that match your check-in"}</h2><div class="g-grid sm">${g2.map(gTile).join("")}</div></section>`].filter((x) => x && x.trim());
  const hid = !urg && S.ckHide === sr.at;
  const helpBox = !HP.length ? "" : urg ? HP.join("") : `<details class="ck-help" id="ck-help"${hid ? "" : " open"}><summary><span class="ck-h">Help based on your check-in <b>(${HP.length} ${HP.length === 1 ? "item" : "items"})</b></span><span class="ck-s">${hid ? "Show" : "Hide for now"}</span></summary><div class="ck-b">${HP.join("")}</div></details>`;
  // v293: Simple view hides the suggestions until the next check-in. Full opens after every check-in. Urgent help always shows.
  const simple = !urg && !emerg && sr.loc !== "trapped" && S.ckSimple === sr.at;
  const vw = `<div class="vw-sw" role="group" aria-label="How much to show on this screen"><button class="vw-b" data-vw="s" aria-pressed="false">Simple</button><button class="vw-b on" data-vw="f" aria-pressed="true">Full</button></div>
      <p class="muted sm vw-n">Simple shows the usual Today screen. Your answers, plan and tasks stay saved.</p>`;
  if (simple) return vHomeT(`<section class="ck-strip" aria-label="Your last check-in"><p class="sm">${sr.blank ? "Your last check-in was" : "Checked in"} ${esc(timeAgo(sr.at))}. Your answers and plan are saved.</p><button class="btn ghost" data-vw="f">View check-in</button></section>${bakDue() ? bakNudge() : ""}`);
  if (emerg) return `${SOS_BANNER}<section class="read" aria-label="Your plan">
      <p class="eyebrow">Emergency mode</p><button class="btn resit" id="b-resit">Check in again</button>
      <p class="read-call">${esc(call)}</p>
    </section>
    <section class="also"><h2>Emergency guides</h2><div class="g-grid sm">${G.filter((x) => URGENT(x.g) && x.g.id !== "trapped").slice(0, 12).map((x) => gTile(x.g)).join("")}</div></section>`;
  return `<section class="read" aria-label="Your plan">
      <p class="eyebrow">Your plan · ${sr.blank ? "no check-in answers" : "checked in " + esc(timeAgo(sr.at))}</p><button class="btn resit" id="b-resit">Check in again</button>
      <p class="read-t rc-row">${readHTML(sr)}</p>
      ${savedLine(sr)}
      ${urg ? `<p class="read-call read-911">If anyone is in danger, call 911 first.</p>` : ""}${urg ? needsL : ""}${noMatch}
      ${urg ? "" : vw}
    </section>
    <div class="hp-wrap">${hpBox()}</div>
    <div class="co-row"><div class="hb">${COACH.btn("primary", "hb-co-d2")}<p class="muted sm hb-d" id="hb-co-d2">Skip the questions. Get one next step.</p></div>${qBtns(!urg && sr.loc !== "trapped")}</div>
    ${NMPF.followCard()}${NMSF.followCard()}
    ${COACH.card()}
    ${CARE.card(sr)}
    ${urg ? guidePart + listPart : listPart}
    ${top ? after(R.filter((r) => r.t.id !== top.t.id).slice(0, 4)) : ""}
    ${sr.loc === "trapped" ? "" : mealAsk() + lvCard("ql", NMT.todayRow) + lvCard("rt", RT.todayCard) + fitCards()}
    ${helpBox}
    ${bakDue() ? bakNudge() : ""}
    ${sr.loc === "trapped" ? "" : NMHX.heatCard() + lvCard("dt", dtCard) + lvCard("cn", coachNote)}
    ${secondOpinion(sr)}
    <button class="btn resit" id="b-resit2">Check in again</button>`;
}
function bBrief(m) {
  bNight(m);
  bindActs(m); bindGuideLinks(m); bHelp(m); bindBak(m); NMT.bindPlan(m, S.sitrep); COACH.bindCard(m); if ($(".nx-g", m)) bGuide(m);
  $$(".pl-tools [data-hp-tool]", m).forEach((b) => b.onclick = () => hpRoute(b.dataset.hpTool)); $$(".pl-tools [data-hp-kit]", m).forEach((b) => b.onclick = () => NMK.open(b.dataset.hpKit));
  const un = $("#ck-undo", m); if (un) un.onclick = ckUndo;
  const tk = $("[data-tt-ok]", m); if (tk) tk.onclick = () => { S.ttSeen = 1; save(); render(); };
  const ck = $("#ck-help", m); if (ck) ck.ontoggle = () => { S.ckHide = ck.open ? 0 : S.sitrep.at; save(); const l = $(".ck-s", ck); if (l) l.textContent = ck.open ? "Hide for now" : "Show"; };
  $$("[data-vw]", m).forEach((b) => b.onclick = () => { S.ckSimple = b.dataset.vw === "s" ? S.sitrep.at : 0; save(); render(); window.scrollTo({ top: 0 }); $(b.dataset.vw === "s" ? ".ck-strip [data-vw]" : ".vw-sw [data-vw=f]")?.focus({ preventScroll: true }); });
  bPic(m); $$("#sr-new", m).forEach((b) => b.onclick = () => { draftSR = {}; sq = 0; go("sitrep"); }); $$("#t3-demo", m).forEach((b) => b.onclick = () => { loadDemo(); save(); render(); toast("Example tasks added."); });
  const so = $("#sos-open", m); if (so) so.onclick = () => { sosHold = { v: view, y: Math.round(window.scrollY) || 0 }; draftSR = null; triKey = null; sosView = true; go("sitrep"); window.scrollTo({ top: 0 }); };
  $$("#b-resit, #b-resit2", m).forEach((b) => b.onclick = () => { draftSR = {}; sq = 0; go("sitrep"); });
  const d = $("#b-demo", m); if (d) d.onclick = () => { loadDemo(); save(); render(); toast("Example tasks added."); };
}
function bindGuideLinks(m) {
  $$("[data-guide]", m).forEach((b) => b.onclick = () => { b.focus({ preventScroll: true }); /* v331: so Back can return focus here, even on phones that don't focus on tap */ guideFrom = view; guideId = b.dataset.guide; go("guide"); });
  $$("[data-gstart]", m).forEach((b) => b.onclick = () => { const g = GUIDES.find((x) => x.id === b.dataset.gstart); openFocus({ id: "guide-" + g.id, title: g.title, mins: g.mins, guide: true }); });
}

/* Dates: countdown to holidays and personal dates, with prep reminders */
const NMD = window.NM_DATES;
const dtFix = () => { S.dt ||= { mine: [], hide: {}, done: {}, cats: { us: true, rel: true } }; S.dt.cats ||= { us: true, rel: true }; S.dt.hide ||= {}; S.dt.done ||= {}; S.dt.mine ||= []; };
dtFix();
/* v317: est only ever holds "time" or "energy". Clean it on load and restore so file data can't reach the page. */
function estFix() { if (S.ctx && S.ctx.est !== undefined) S.ctx.est = Array.isArray(S.ctx.est) ? S.ctx.est.filter((k) => k === "time" || k === "energy") : []; }
estFix();
// v151 one-time cleanup: clear safety-guide steps that got pasted onto an unrelated task.
if (!S.mig151) { S.tasks.forEach((t) => { const L = (t.notes || "").split("\n").map((s) => s.trim()).filter(Boolean); if (L.length < 2) return; const g = GUIDES.find((x) => (NO_STEP_GRP.has(x.grp) || x.grp === "pet") && x.steps?.length && L.every((s) => x.steps.includes(s))); if (g && t.guide !== g.id && !(t.title || "").toLowerCase().includes(g.title.toLowerCase())) t.notes = ""; }); S.mig151 = true; save(); }
let dtF = "all";
const dtTo = (iso) => Math.round((new Date(iso + "T12:00") - new Date(today0() + DAY / 2)) / DAY);
const dtFmt = (iso, long) => { const d = new Date(iso + "T12:00"); return d.toLocaleDateString(undefined, { weekday: long ? "long" : "short", month: "short", day: "numeric", ...(d.getFullYear() !== new Date().getFullYear() ? { year: "numeric" } : {}) }); };
const dtIn = (n) => n === 0 ? "Today" : n === 1 ? "Tomorrow" : n === -1 ? "Yesterday" : n < 0 ? `${-n} days ago` : `${n} days`;
const DT_KIND = [["birthday", "Birthday"], ["anniv", "Anniversary"], ["trip", "Trip"], ["event", "Event or appointment"], ["other", "Other"]];
const DT_PREP = [[14, "2 weeks"], [7, "1 week"], [3, "3 days"], [2, "2 days"], [1, "1 day"]];
function dtEvents(span = 366) {
  if (!NMD) return [];
  const t = isoOff(0), from = NMD.addD(t, -2), to = NMD.addD(t, span);
  const H = NMD.holidays(from, to).filter((h) => S.dt.cats[h.cat] !== false && !S.dt.hide[h.key]);
  const M = S.dt.mine.map((e) => {
    const date = NMD.nextMine(e, from), y = +date.slice(0, 4) - +e.date.slice(0, 4);
    const note = e.yearly && y > 0 && e.kind === "birthday" ? `Turns ${y}` : e.yearly && y > 0 && e.kind === "anniv" ? `${y} years` : e.note || "";
    return { id: e.id + ":" + date, mine: e, key: "mine", name: e.name, cat: "mine", date, end: date, days: 1, note: [e.at && fmtAt(e.at), note].filter(Boolean).join(" · "), prep: NMD.minePrep(e) };
  }).filter((e) => e.date >= from && e.date <= to);
  return H.concat(M).sort((a, b) => a.date.localeCompare(b.date) || (a.cat === "mine" ? -1 : 1));
}
function dtPreps(E) {
  const t = isoOff(0), out = [];
  for (const ev of E) for (const p of ev.prep || []) {
    const on = NMD.addD(ev.date, -p.d), k = ev.id + "|" + p.d;
    const live = p.d > 0 ? on <= t && ev.end >= t : on <= t && NMD.addD(on, 2) >= t;
    out.push({ ev, p, on, k, live, done: !!S.dt.done[k] });
  }
  return out.sort((a, b) => a.on.localeCompare(b.on));
}
function dtSoon() { // for the Briefing
  const E = dtEvents(30), t = isoOff(0);
  const next = E.find((e) => e.end >= t && dtTo(e.date) <= 7);
  const due = dtPreps(E).filter((r) => r.live && !r.done);
  return next || due.length ? { next, due } : null;
}
function dtRow(ev) {
  const n = dtTo(ev.date), on = n <= 0 && ev.end >= isoOff(0);
  const lab = on && ev.days > 1 ? `Day ${1 - n} of ${esc(ev.days)}` : dtIn(n);
  const pic = ev.mine?.pic ? `<button class="dt-ph" data-dt-pic="${esc(ev.mine.id)}" aria-label="See the photo for ${esc(ev.name)}"><img data-pkey="${esc(ev.mine.pic)}" alt=""></button>` : "";
  return `<li class="dt-row ${esc(ev.cat)}${pic ? " has-ph" : ""}"><span class="dt-n${n <= 7 ? " soon" : ""}">${esc(lab)}</span>${pic}<span class="dt-b"><b>${esc(ev.name)}</b><span class="muted sm">${esc(dtFmt(ev.date))}${ev.note ? " · " + esc(ev.note) : ""}${ev.mine && dtState(ev) ? ` · <span class="dt-onl">${dtState(ev)}</span>` : ""}</span></span>${ev.mine ? `<button class="btn ghost sm" data-dt-ed="${esc(ev.mine.id)}">Edit</button>` : ev.task ? `<button class="btn ghost sm" data-dt-open="${esc(ev.task.id)}">Open</button>` : ""}</li>`;
}
function dtPrepRow(r) {
  const g = r.p.g && GUIDES.find((x) => x.id === r.p.g), n = dtTo(r.ev.date);
  return `<li class="dt-prep${r.done ? " done" : ""}"><p><b>${esc(r.p.t)}</b><span class="muted sm">${esc(r.ev.name)} ${n > 0 ? "in " + dtIn(n).toLowerCase() : n === 0 ? "is today" : "started " + dtIn(n).toLowerCase()}</span></p>
    <div class="cta-row">${g ? `<button class="btn ghost sm" data-guide="${esc(g.id)}">Open guide</button>` : ""}<button class="btn ghost sm" data-dt-add="${esc(r.k)}">Add to list</button><button class="btn ghost sm" data-dt-done="${esc(r.k)}">${r.done ? "Undo" : "Done"}</button></div></li>`;
}
function bDtRows(m) {
  const P = () => dtPreps(dtEvents()), find = (k) => P().find((r) => r.k === k);
  $$("[data-dt-done]", m).forEach((b) => b.onclick = () => { const k = b.dataset.dtDone; if (S.dt.done[k]) delete S.dt.done[k]; else S.dt.done[k] = Date.now(); save(); render(); });
  $$("[data-dt-add]", m).forEach((b) => b.onclick = () => { const r = find(b.dataset.dtAdd); if (!r) return; dtTask(r); S.dt.done[r.k] = Date.now(); save(); render(); toast("On your list."); });
  $$("[data-go-dates]", m).forEach((b) => b.onclick = () => go("dates"));
}
// List tab: live get-ready reminders and today's dates. Shown only when something is due.
function dtListBox() {
  const E = dtEvents(), t = isoOff(0), now = dtPreps(E).filter((r) => r.live && !r.done), td = E.filter((e) => e.date <= t && e.end >= t && !dtShown(e)); /* linked ones are already in the List below */
  if (!now.length && !td.length) return "";
  return `<section class="also dt-lb"><div class="dt-lb-h"><h2>From your dates</h2><button class="lnk" data-go-dates>All dates</button></div>
    ${td.length ? `<p class="dt-lb-td">Today: <b>${td.map((e) => esc(e.name)).join(", ")}</b></p>` : ""}
    ${now.length ? `<ul class="dt-preps">${now.slice(0, 6).map(dtPrepRow).join("")}</ul>` : ""}</section>`;
}
// "What is this?" explainers for tools people miss
const WIT = {
  rt: ["Daily routines", "A checklist for the basics that slip on hard days.", ["Teeth, meds, meals, water, shower, pets, and chores. Turn on only the ones you need.", "Each one shows up on your List at its time, with a how-to guide attached.", "Check it off and it comes back on its next day. Miss one and it just comes back. No streaks."], "Example: turn on Morning meds at 8:00. Every morning at 8, it's on your List."],
  dates: ["Dates", "Birthdays, trips, appointments, and holidays, with get-ready reminders.", ["Add your own dates, and pick which holidays to show. All optional.", "Before each date, a get-ready reminder shows at the top of your List, like getting a card two weeks before a birthday.", "Tap Add to list to make a reminder a task, or Done to clear it. Tasks with a due date show here too.", "Turn on Show on my List and a date waits on your List for its day. It stays in Dates, even after you check it off."], "Example: add a birthday. Two weeks before, your List says Get a card or gift."],
};
const witBody = (k) => { const [, lead, pts, ex] = WIT[k]; return `<p>${esc(lead)}</p><ul>${pts.map((x) => `<li>${esc(x)}</li>`).join("")}</ul><p class="muted sm">${esc(ex)}</p>`; };
const WITO = {}; // "What is this?" boxes: closed unless opened this session
function witBox(k) { return `<details class="wit" data-wit="${k}" ${WITO[k] ? "open" : ""}><summary>What is this?</summary><div class="wit-b">${witBody(k)}</div></details>`; }
function bWit(m) {
  $$("details[data-wit]", m).forEach((d) => d.ontoggle = () => { WITO[d.dataset.wit] = d.open; });
  $$("[data-wit-pop]", m).forEach((b) => b.onclick = (ev) => { ev.stopPropagation(); witPop(b.dataset.witPop); });
}
function witPop(k) {
  if (k === "both") return witBoth();
  let d = $("#wit-d"); if (!d) { d = document.createElement("dialog"); d.id = "wit-d"; d.className = "mini wit-d"; d.setAttribute("aria-label", "What is this?"); document.body.appendChild(d); }
  d.innerHTML = `<h2>${esc(WIT[k][0])}</h2><div class="wit-b">${witBody(k)}</div><div class="cta-row"><button class="btn primary" data-wo>Open ${esc(WIT[k][0])}</button><button class="btn ghost" data-wx>Close</button></div>`;
  $("[data-wx]", d).onclick = () => d.close(); $("[data-wo]", d).onclick = () => { d.close(); go(k); };
  d.showModal();
}
function witBoth() {
  let d = $("#wit-d"); if (!d) { d = document.createElement("dialog"); d.id = "wit-d"; d.className = "mini wit-d"; d.setAttribute("aria-label", "What is this?"); document.body.appendChild(d); }
  d.innerHTML = `<h2>What are these?</h2><div class="wit-b"><p><b>Routines</b> are everyday basics, like meds, meals, and teeth. Each one shows up on your List at its time.</p><p><b>Dates</b> are birthdays, trips, and holidays. A reminder to get ready shows up at the top of your List.</p><p class="muted sm">Both are optional.</p></div><div class="cta-row"><button class="btn ghost" data-wo="rt">Open Routines</button><button class="btn ghost" data-wo="dates">Open Dates</button><button class="btn ghost" data-wx>Close</button></div>`;
  $("[data-wx]", d).onclick = () => d.close(); $$("[data-wo]", d).forEach((b) => b.onclick = () => { d.close(); go(b.dataset.wo); });
  d.showModal();
}
// Tasks with a due date, as Dates entries (one-time tasks only; repeats live in Daily routines and the list)
// v257: "Add to Dates" replaces "Remind me" (no phone calendar). Only one-off tasks get it; repeating ones already come back on the List.
const dtOfTask = (t) => S.dt.mine.find((e) => e.tid === t.id);
const dtBtn = (t, sz) => (t.rep && t.rep !== 365) || t.rt || t.done ? "" : `<button class="btn ghost ${sz}" data-act="todates" data-id="${esc(t.id)}">${dtOfTask(t) ? "Edit in Dates" : "Show in Dates"}</button>`;
function dtFromTask(t) {
  const e = dtOfTask(t); if (e) return dtEdit(e);
  dtEdit(null, { name: t.title.slice(0, 80), date: t.due && (t.due >= isoOff(0) || t.rep === 365) ? t.due : isoOff(1), at: t.at || null, kind: "event", yearly: t.rep === 365, prep: [1], tid: t.id });
}
/* Dates and List share one link: the date keeps its List entry's id (tid). Two records, one event: name, day, time, yearly and a matching note change together.
   Checking off, unlinking or deleting the List entry never removes the date. A yearly date is a yearly entry, so one check-off covers one year. */
const dtTaskOf = (e) => (e?.tid && S.tasks.find((t) => t.id === e.tid)) || null;
const dtOpenTask = (e) => { const t = dtTaskOf(e); return t && !t.done ? t : null; };
const dtDid = (ev) => { const t = dtTaskOf(ev.mine); return !!t && (!!t.done || (t.rep === 365 && t.due > ev.date)); };
const dtState = (ev) => { const t = dtTaskOf(ev.mine); return !t ? "" : dtDid(ev) ? "Checked off" : t.later ? "On your List, saved for later" : "On your List"; };
const dtShown = (ev) => { const t = dtTaskOf(ev.mine); return !!t && (dtDid(ev) || (!t.later && !(t.snooze > Date.now()))); };
const dtNorm = (x) => String(x || "").trim().toLowerCase().replace(/\s+/g, " ");
const dtNext = (e) => NMD.nextMine(e, isoOff(0)); // the coming one; a one-time date is just its day
// An open List entry that already looks like this date: same name, and the same day or no day yet
const dtTwin = (e) => S.tasks.find((t) => !t.done && !t.rt && !t.care && !t.hc && (!t.rep || (t.rep === 365 && e.yearly)) && !dtOfTask(t) && dtNorm(t.title) === dtNorm(e.name) && (!t.due || t.due === dtNext(e)));
const dtDom = (t, e) => { if (e.yearly) t.dom = +e.date.slice(8); else delete t.dom; };
function dtMakeTask(e) {
  const t = newTask({ title: e.name, cat: /^(birthday|anniv)$/.test(e.kind) && CATS.social ? "social" : "home", due: dtNext(e), at: e.at || null, rep: e.yearly ? 365 : 0, mins: 0, eff: 1, imp: 2, notes: e.note || "", early: false, ev: 1 });
  dtDom(t, e); S.tasks.push(t); e.tid = t.id; S.started = true; return t;
}
function dtJoin(e, t) { // link to an entry you already have; it keeps its own details and only gets a day, a time or a yearly repeat if it had none
  e.tid = t.id; if (!t.due) t.due = dtNext(e); if (!t.at && e.at) t.at = e.at; else if (t.at && !e.at) e.at = t.at;
  if (e.yearly && !t.rep) { t.rep = 365; dtDom(t, e); } return t;
}
// The date changed: carry only what changed over to its List entry
function dtToTask(o, e) {
  const t = dtOpenTask(e); if (!t) return;
  if (o.name !== e.name) t.title = e.name;
  if ((o.at || null) !== (e.at || null)) t.at = e.at || null;
  if ((o.note || "") !== (e.note || "") && (t.notes || "") === (o.note || "")) t.notes = e.note || "";
  if (!!o.yearly !== !!e.yearly) { t.rep = e.yearly ? 365 : 0; delete t.dow; }
  if (o.date !== e.date || !!o.yearly !== !!e.yearly) {
    const ahead = t.rep === 365 && !!o.yearly && t.due > dtNext(o), d = dtNext(e); // this year's is already checked off
    t.due = ahead ? NMD.nextMine(e, NMD.addD(d, 1)) : d; dtDom(t, e); t.snooze = null;
  }
}
// The List entry changed: same thing the other way. Returns a line to show when the link had to end.
function dtToDate(o, t) {
  const e = dtOfTask(t); if (!e || !o) return "";
  if (o.title !== t.title) e.name = t.title.slice(0, 80);
  if ((o.at || null) !== (t.at || null)) { if (t.at) e.at = t.at; else delete e.at; }
  if ((o.notes || "") !== (t.notes || "") && (e.note || "") === (o.notes || "") && !/\n/.test(t.notes || "") && (t.notes || "").length <= 120) e.note = t.notes || "";
  const un = !t.due ? "has no day now" : t.rep && t.rep !== 365 ? "repeats more often than yearly now" : "";
  if (un) { delete e.tid; delete t.ev; return ` It ${un}, so it isn't linked to Dates anymore. The date itself is still in Dates.`; }
  if ((o.rep || 0) !== (t.rep || 0)) e.yearly = t.rep === 365;
  if (o.due !== t.due) e.date = e.yearly && !(t.due < e.date) ? e.date.slice(0, 4) + t.due.slice(4) : t.due; // keep the first year, so ages stay right
  if (e.date.slice(5) === "02-29" && new Date(+e.date.slice(0, 4), 1, 29).getDate() !== 29) e.date = t.due;
  if (e.yearly) t.dom = +e.date.slice(8);
  return "";
}
// A yearly date that went by unchecked moves to its next year after two days. It's recorded as passed, not as done.
function dtRoll() {
  let ch = 0; for (const e of S.dt.mine) { const t = e.yearly && dtOpenTask(e); if (!t || t.rep !== 365 || !isEv(t) || !t.due || dueDays(t.due) >= -2) continue;
    (t.log ||= []).push({ a: "miss", at: Date.now(), d: t.due }); t.due = dtNext(e); t.snooze = null; dtDom(t, e); ch = 1; }
  if (ch) save();
}
function dtUnlink(e) { const t = dtTaskOf(e); delete e.tid; if (t?.ev && !t.done) { S.tasks = S.tasks.filter((x) => x !== t); PICQ.drop(...picsOf(t)); } return t; } // an entry made from the date leaves the List; one you made yourself stays
/* Put several dates on the List. Pick, look it over, then add. */
function dtBulk() {
  let d = $("#dt-bulk"); if (!d) { d = document.createElement("dialog"); d.id = "dt-bulk"; d.className = "sheet"; d.setAttribute("aria-labelledby", "dtb-h"); document.body.appendChild(d); }
  const t0 = isoOff(0), all = S.dt.mine.map((e) => ({ e, on: dtNext(e) })).filter((x) => x.on >= t0).sort((a, b) => a.on.localeCompare(b.on)), gone = S.dt.mine.length - all.length;
  const free = all.filter((x) => !dtTaskOf(x.e)), sel = new Set(), sep = new Set(); let step = 1;
  const line = (x) => esc([dtFmt(x.on), x.e.at && fmtAt(x.e.at), x.e.yearly && "every year"].filter(Boolean).join(" · "));
  const draw = (foc) => {
    const picked = free.filter((x) => sel.has(x.e.id));
    d.innerHTML = `<header class="sheet-h"><h2 id="dtb-h" tabindex="-1">${step === 1 ? "Put dates on my List" : "Look it over"}</h2><button type="button" class="icon-btn" data-bx aria-label="Close">&times;</button></header><div class="sheet-b">` +
      (step === 1 ? `<p class="muted">Pick the ones you want. Your dates stay in Dates just as they are.</p>${free.length > 1 ? `<button type="button" class="btn ghost sm" data-ball>${sel.size === free.length ? "Clear all" : "Pick all"}</button>` : ""}
        ${all.map((x) => { const was = dtTaskOf(x.e); return `<label class="dt-ck dtb-r"><input type="checkbox" data-bk="${esc(x.e.id)}" ${was ? "disabled" : sel.has(x.e.id) ? "checked" : ""}><span><b>${esc(x.e.name)}</b><span class="muted sm">${line(x)}${was ? ` · ${was.done ? "Checked off on your List" : "Already on your List"}` : ""}</span></span></label>`; }).join("") || `<p>No dates of your own are coming up.</p>`}
        ${gone ? `<p class="muted sm">${gone} one-time date${gone === 1 ? " has" : "s have"} already passed, so ${gone === 1 ? "it isn't" : "they aren't"} shown here. Still in Dates.</p>` : ""}`
      : picked.map((x) => { const tw = dtTwin(x.e); return `<div class="dtb-v"><b>${esc(x.e.name)}</b><span class="muted sm">${line(x)}${x.e.note ? " · " + esc(x.e.note) : ""}</span>${tw ? `<p class="sm">You already have this on your List${tw.due ? "" : ", with no day set"}.</p><label class="dt-ck"><input type="radio" name="bt-${esc(x.e.id)}" data-bt="0" data-id="${esc(x.e.id)}" ${sep.has(x.e.id) ? "" : "checked"}> Link to that one</label><label class="dt-ck"><input type="radio" name="bt-${esc(x.e.id)}" data-bt="1" data-id="${esc(x.e.id)}" ${sep.has(x.e.id) ? "checked" : ""}> Add a separate one</label>` : `<span class="sm">New List entry</span>`}</div>`; }).join("") + `<p class="muted sm">Each one waits for its day. Checking it off, or taking it off your List, never deletes the date.</p>`) +
      `</div><footer class="sheet-f">${step === 1 ? `<button type="button" class="btn ghost" data-bx>Cancel</button><button type="button" class="btn primary" data-bn ${picked.length ? "" : "disabled"}>Next: look over ${picked.length || ""}</button>` : `<button type="button" class="btn ghost" data-bb>Back</button><button type="button" class="btn primary" data-bg>Put ${picked.length} on my List</button>`}</footer>`;
    $$("[data-bx]", d).forEach((b) => b.onclick = () => d.close());
    $$("[data-bk]", d).forEach((c) => c.onchange = () => { c.checked ? sel.add(c.dataset.bk) : sel.delete(c.dataset.bk); draw(`[data-bk="${CSS.escape(c.dataset.bk)}"]`); });
    $$("[data-bt]", d).forEach((c) => c.onchange = () => { c.dataset.bt === "1" ? sep.add(c.dataset.id) : sep.delete(c.dataset.id); });
    const on = (q, f) => { const b = $(q, d); if (b) b.onclick = f; };
    on("[data-ball]", () => { sel.size === free.length ? sel.clear() : free.forEach((x) => sel.add(x.e.id)); draw("[data-ball]"); });
    on("[data-bn]", () => { step = 2; draw("#dtb-h"); d.querySelector(".sheet-b").scrollTop = 0; }); on("[data-bb]", () => { step = 1; draw("#dtb-h"); });
    on("[data-bg]", () => {
      const back = []; let nw = 0, ln = 0;
      for (const x of picked) { const e = S.dt.mine.find((y) => y.id === x.e.id); if (!e || dtTaskOf(e)) continue; const tw = !sep.has(e.id) && dtTwin(e), at0 = e.at, tid0 = e.tid;
        if (tw) { const w = { due: tw.due, at: tw.at, rep: tw.rep, dom: tw.dom }; dtJoin(e, tw); ln++; back.push(() => { Object.assign(tw, w); }); } else { const t = dtMakeTask(e); nw++; back.push(() => { S.tasks = S.tasks.filter((y) => y.id !== t.id); }); }
        back.push(() => { const y = S.dt.mine.find((z) => z.id === e.id); if (y) { if (tid0) y.tid = tid0; else delete y.tid; if (at0) y.at = at0; else delete y.at; } }); }
      const r = save(); d.close(); render(); toast(`${[nw && `${nw} added to your List`, ln && `${ln} linked to what you had`].filter(Boolean).join(", ")}.${r !== "ok" && store.persistent ? " This phone didn't save it. Make a backup soon." : ""}`, () => { back.forEach((f) => f()); save(); render(); });
    });
    if (foc) $(foc, d)?.focus();
  };
  draw(); d.showModal(); $("#dtb-h").focus();
}
const dtTasks = () => S.tasks.filter((x) => !x.done && !x.later && !x.rt && !x.rep && !dtOfTask(x) && x.due && x.due >= isoOff(0)).map((x) => ({ id: "t:" + x.id, key: "task", task: x, name: x.title, cat: "task", date: x.due, end: x.due, days: 1, note: (x.at ? fmtAt(x.at) + " · " : "") + "On your list" }));
function dtAgenda() {
  const td = isoOff(0), L = RT.todays(), dn = L.filter((x) => RT.doneOn(x, td)).length, nx = L.find((x) => !RT.doneOn(x, td) && !RT.missed(x));
  const T = S.tasks.filter((x) => !x.done && !x.later && !x.rt && x.due && x.due <= td && !repResting(x) && !(x.snooze && x.snooze > Date.now())).sort((a, b) => (a.due || "").localeCompare(b.due || "") || (a.at || "99").localeCompare(b.at || "99"));
  const row = (lab, b, sub, btn) => `<li class="dt-row task"><span class="dt-n soon">${esc(lab)}</span><span class="dt-b"><b>${esc(b)}</b>${sub ? `<span class="muted sm">${esc(sub)}</span>` : ""}</span>${btn}</li>`;
  const rows = [
    ...(L.length ? [row(nx ? fmtAt(nx.at) : "Routine", "Daily routine: " + dn + " of " + L.length + " done", nx ? "Next: " + nx.title : dn === L.length ? "All done" : "", `<button class="btn ghost sm" data-go-rt>Open</button>`)] : []),
    ...T.slice(0, 8).map((x) => row(x.due < td ? (isEv(x) ? "Passed" : "Overdue") : x.at ? fmtAt(x.at) : "Today", x.title, x.due < td ? dueL(x) : x.rep ? "Repeats" : "", `<button class="btn ghost sm" data-dt-tdone="${esc(x.id)}">Done</button>`)),
  ];
  return `<section class="also dt-today"><h2>Today</h2>${rows.length ? `<ul class="dt-list">${rows.join("")}</ul>` : `<p class="muted sm">Nothing due today. Tasks with a due date show up here and in the months below.</p>`}${!L.length ? `<p class="muted sm">Want teeth, meds, meals, and pets here every day? <button class="lnk" data-go-rt>Daily routines</button></p>` : ""}</section>`;
}
function vDates() {
  const E = dtEvents(), t = isoOff(0), up = E.filter((e) => e.end >= t), upT = up.concat(dtTasks()).sort((a, b) => a.date.localeCompare(b.date));
  const P = dtPreps(E), now = P.filter((r) => r.live && !r.done), soon = P.filter((r) => !r.live && r.on > t && dtTo(r.on) <= 14 && !r.done);
  const hero = up[0];
  const hn = hero ? dtTo(hero.date) : 0;
  const heroH = hero ? `<section class="dt-hero ${esc(hero.cat)}" aria-label="Next up"><p class="eyebrow">Next up</p>
      <p class="dt-big">${hn <= 0 ? (hero.days > 1 ? `Day ${1 - hn}<small> of ${esc(hero.days)}</small>` : "Today") : hn === 1 ? "Tomorrow" : `${hn}<small> days</small>`}</p>
      <h2 class="dt-hn">${esc(hero.name)}</h2><p class="muted">${esc(dtFmt(hero.date, true))}${hero.note ? " · " + esc(hero.note) : ""}</p></section>`
    : `<section class="empty"><h2>Nothing coming up.</h2><p class="muted">Add a date or turn some holidays on.</p></section>`;
  const F = { all: () => true, us: (e) => e.cat === "us", rel: (e) => e.cat === "rel", mine: (e) => e.cat === "mine", task: (e) => e.cat === "task" };
  const L = upT.filter(F[dtF] || F.all);
  const byM = []; for (const e of L) { const k = e.date.slice(0, 7); if (!byM.length || byM[byM.length - 1][0] !== k) byM.push([k, []]); byM[byM.length - 1][1].push(e); }
  const mName = (k) => new Date(k + "-15T12:00").toLocaleDateString(undefined, { month: "long", year: "numeric" });
  return `<div class="dt-top"><h1 class="h-sec">Dates</h1><button class="btn primary" id="dt-new">Add a date</button></div>
    ${S.dt.mine.length ? `<div class="cta-row"><button class="btn ghost" id="dt-bk">Put dates on my List</button></div>` : ""}
    ${witBox("dates")}
    ${dtAgenda()}
    ${heroH}
    ${now.length ? `<section class="also"><h2>Get ready now for these dates</h2><ul class="dt-preps">${now.map(dtPrepRow).join("")}</ul></section>` : ""}
    ${soon.length ? `<section class="also"><h2>Coming in the next two weeks</h2><ul class="dt-list sm">${soon.slice(0, 6).map((r) => `<li class="dt-row"><span class="dt-n">${esc(dtIn(dtTo(r.on)))}</span><span class="dt-b"><b>${esc(r.p.t)}</b><span class="muted sm">${esc(dtFmt(r.on))}</span></span></li>`).join("")}</ul></section>` : ""}
    <section class="also"><h2>The next 12 months</h2>
      <div class="chips" role="radiogroup" aria-label="Show">${[["all", "All"], ["us", "US holidays"], ["rel", "Religious & cultural"], ["mine", "Mine"], ["task", "Tasks"]].map(([k, n]) => `<button role="radio" aria-checked="${dtF === k}" data-dt-f="${k}">${n}</button>`).join("")}</div>
      ${byM.length ? byM.map(([k, es]) => `<h3 class="dt-m">${esc(mName(k))}</h3><ul class="dt-list">${es.map(dtRow).join("")}</ul>`).join("") : `<p class="muted">Nothing here yet.</p>`}
    </section>
    <section class="also"><h2>Settings</h2><div class="cta-row"><button class="btn ghost" id="dt-pick">Choose holidays</button></div>
      <p class="muted fine">Spare Brain can't buzz your phone. Get-ready reminders show at the top of your List on the right day, so you see them when you open the app. Jewish holidays start at sundown the night before. Moon-based dates (Islamic, Lunar New Year, Diwali) can shift by a day locally. Diwali shows the India date.</p></section>`;
}
function dtDue(r) { // next prep step for this event after today, else the event itself
  const t = isoOff(0), nx = (r.ev.prep || []).map((p) => NMD.addD(r.ev.date, -p.d)).filter((d) => d > t && d <= r.ev.date).sort()[0];
  return r.on > t ? r.on : nx || (r.ev.date >= t ? r.ev.date : t);
}
function dtTask(r) {
  const t = isoOff(0), g = r.p.g && GUIDES.find((x) => x.id === r.p.g);
  S.tasks.push(newTask({ title: r.p.t, cat: r.ev.cat === "mine" ? "social" : "home", mins: 30, eff: 2, imp: 2, due: dtDue(r), notes: `For ${r.ev.name}, ${dtFmt(r.ev.date)}.${g ? "\nGuide: " + g.title : ""}`, ...(g ? { guide: g.id, photo: { kind: "url", src: `img/g-${g.id}.webp` }, ar: 0.75 } : {}) }));
  S.started = true; save();
}
function bDates(m) {
  bindGuideLinks(m);
  const E = dtEvents(), P = dtPreps(E), find = (k) => P.find((r) => r.k === k);
  $("#dt-new", m).onclick = () => dtEdit(null); { const b = $("#dt-bk", m); if (b) b.onclick = dtBulk; }
  $$("[data-dt-ed]", m).forEach((b) => b.onclick = () => dtEdit(S.dt.mine.find((e) => e.id === b.dataset.dtEd)));
  $$("[data-dt-pic]", m).forEach((b) => b.onclick = () => { const e = S.dt.mine.find((x) => x.id === b.dataset.dtPic); if (e?.pic) openViewer({ id: "", title: e.name, photo: { kind: "idb", key: e.pic }, ar: e.ar || 1 }); });
  $$("[data-dt-f]", m).forEach((b) => b.onclick = () => { dtF = b.dataset.dtF; render(); });
  $$("[data-dt-open]", m).forEach((b) => b.onclick = () => { const t = S.tasks.find((x) => x.id === b.dataset.dtOpen); if (t) openEditor(t); });
  bDtRows(m);
  $("#dt-pick", m).onclick = dtPick;
  $$("[data-dt-tdone]", m).forEach((b) => b.onclick = () => { const x = S.tasks.find((y) => y.id === b.dataset.dtTdone); if (x) complete(x); });
  bWit(m);
}
function dtIcs() {
  const E = dtEvents(), t = isoOff(0), d8 = (s) => s.replace(/-/g, ""), stamp = icsDate(new Date());
  const L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Spare Brain//Dates//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH"];
  const ev = (uid, day, title, desc) => L.push("BEGIN:VEVENT", "UID:" + icsEsc(uid) + "@nextmove", "DTSTAMP:" + stamp, "DTSTART;VALUE=DATE:" + d8(day), "DTEND;VALUE=DATE:" + d8(NMD.addD(day, 1)),
    icsFold("SUMMARY:" + icsEsc(title)), icsFold("DESCRIPTION:" + icsEsc(desc)), "TRANSP:TRANSPARENT", "BEGIN:VALARM", "ACTION:DISPLAY", icsFold("DESCRIPTION:" + icsEsc(title)), "TRIGGER:PT9H", "END:VALARM", "END:VEVENT");
  for (const r of dtPreps(E)) if (r.on >= t && !r.done) { const g = r.p.g && GUIDES.find((x) => x.id === r.p.g); ev("p-" + r.k.replace(/[^\w-]/g, "-"), r.on, "Prep: " + r.p.t, `For ${r.ev.name}, ${dtFmt(r.ev.date)}.${g ? `\nGuide: ${g.title}\n${SHARE_URL}#g=${g.id}` : ""}\nOpen Spare Brain: ${SHARE_URL}`); }
  for (const e of E) if (e.cat === "mine" && e.date >= t) ev("m-" + e.id.replace(/[^\w-]/g, "-"), e.date, e.name, (e.note ? e.note + "\n" : "") + "From Spare Brain");
  for (const e of dtTasks()) { const x = e.task; if (x.at) { const [y, mo, d] = x.due.split("-").map(Number), [hh, mm] = x.at.split(":").map(Number); L.push(...icsEvent(x, new Date(y, mo - 1, d, hh, mm), "t-" + x.id).map(icsFold)); } else ev("t-" + x.id, x.due, x.title, "On your Spare Brain list.\nOpen Spare Brain: " + SHARE_URL); }
  for (const x of RT.tasks()) { L.push(...icsEvent(x, RT.startOf(x), "rt-" + x.rt.replace(/[^\w-]/g, "-")).map(icsFold)); x.rem = { k: RT.remKey(x), at: Date.now() }; }
  save(); L.push("END:VCALENDAR"); return L.join("\r\n");
}
let DTE = null;
function dtEdit(e, pre) {
  DTE = e ? { ...e, prep: [...(e.prep || NMD.MINE_PREP[e.kind] || [1])] } : pre ? { id: "", note: "", ...pre } : { id: "", name: "", date: isoOff(7), kind: "birthday", yearly: true, note: "", prep: [...NMD.MINE_PREP.birthday] };
  $("#dt-h").textContent = e ? "Edit date" : "Add a date";
  $("#dt-name").value = DTE.name; $("#dt-date").value = DTE.date; $("#dt-yearly").checked = DTE.yearly; $("#dt-note").value = DTE.note || ""; $("#dt-at").value = DTE.at || "";
  DTE.list0 = !!dtOpenTask(DTE); $("#dt-list").checked = DTE.list0; dtListNote();
  DTE.pic0 = e?.pic || null; DTE.pnew = null; DTE.prm = false; DTE.pdata = null; dtPic();
  if (e?.pic) photos.get(e.pic).then((v) => { if (v && DTE.id === e.id && !DTE.pnew) { DTE.pdata = v; dtPic(); } });
    $("#dt-del").hidden = !e; dtEdChips(); $("#dt-ed").showModal(); setTimeout(() => $("#dt-name").focus(), 50);
}
// v261: a photo on a date (take one or pick one). Stored on this phone like task photos.
function dtPic() {
  const el = $("#dt-pic"), d = DTE.pnew?.data || (DTE.pic0 && !DTE.prm ? DTE.pdata : null);
  el.innerHTML = d ? `<img src="${esc(d)}" alt="Photo for this date">` : "";
  $("#dt-unpic").hidden = !d; $("#dt-cam-lbl").textContent = d ? "Take a new photo" : "Take photo"; $("#dt-file-lbl").textContent = d ? "Choose a different photo" : "Choose a photo";
}
function dtListNote() {
  const t = dtTaskOf(DTE), on = $("#dt-list").checked;
  $("#dt-list-n").textContent = on ? (t && !t.done ? "Changes to the name, day or time show in both places." : "It waits on your List for its day. Checking it off never deletes the date.") : DTE.list0 ? (t.ev ? "Saving takes it off your List. The date stays here." : "Saving ends the link. Your List entry and the date both stay.") : t?.done ? "Checked off on your List. Turn this on to add it again." : "";
}
function dtEdChips() {
  $("#dt-kind").innerHTML = DT_KIND.map(([k, n]) => `<button type="button" role="radio" aria-checked="${DTE.kind === k}" data-k="${k}">${n}</button>`).join("");
  $("#dt-prep").innerHTML = DT_PREP.map(([d, n]) => `<button type="button" aria-pressed="${DTE.prep.includes(d)}" data-d="${d}">${n} before</button>`).join("");
  $$("#dt-kind button").forEach((b) => b.onclick = () => { const was = DTE.kind; DTE.kind = b.dataset.k; if (was !== DTE.kind) { DTE.prep = [...(NMD.MINE_PREP[DTE.kind] || [1])]; DTE.yearly = $("#dt-yearly").checked = ["birthday", "anniv"].includes(DTE.kind); } dtEdChips(); });
  $$("#dt-prep button").forEach((b) => b.onclick = () => { const d = +b.dataset.d; DTE.prep = DTE.prep.includes(d) ? DTE.prep.filter((x) => x !== d) : [...DTE.prep, d].sort((a, b) => b - a); dtEdChips(); });
}
function dtEdBind() {
  $("#dt-list").onchange = dtListNote;
  $("#dt-cam").onchange = $("#dt-file").onchange = async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try { DTE.pnew = await shrink(f); DTE.prm = false; dtPic(); } catch (_) { toast("Couldn't read that photo. Try a JPG or PNG."); }
    e.target.value = "";
  };
  $("#dt-unpic").onclick = () => { DTE.pnew = null; DTE.prm = true; dtPic(); };
  $("#dt-form").onsubmit = async (ev) => {
    ev.preventDefault();
    const name = $("#dt-name").value.trim(), date = $("#dt-date").value;
    if (!name || !/^\d{4}-\d\d-\d\d$/.test(date)) { toast(!name ? "Give it a name." : "Pick a date."); return; }
    const rec = { id: DTE.id || uid(), name, date, kind: DTE.kind, yearly: $("#dt-yearly").checked, note: $("#dt-note").value.trim(), prep: DTE.prep, ...($("#dt-at").value ? { at: $("#dt-at").value } : {}), ...(DTE.tid ? { tid: DTE.tid } : {}) };
    const want = $("#dt-list").checked, lt = dtOpenTask(DTE), at0 = DTE, old = S.dt.mine.find((x) => x.id === DTE.id) || (lt ? { name: lt.title.slice(0, 80), date: lt.due, at: lt.at, yearly: lt.rep === 365, note: "" } : null);
    if (DTE.list0 && !want && lt?.ev && ((lt.log || []).length || lt.photo || lt.dpic || (lt.notes || "") !== (old?.note || "")) && !(await confirmBox(`Take "${lt.title}" off your List? Its steps, photos and check-off history there go too. The date stays in Dates.`, "Take it off"))) return;
    if (DTE !== at0 || !$("#dt-ed").open) return;
    if (DTE.pnew) { const key = "d_" + rec.id; photos.set(key, DTE.pnew.data); PH.forget(key); /* the key is reused, so marks for the old picture go */ rec.pic = key; rec.ar = DTE.pnew.ar; }
    else if (DTE.pic0 && !DTE.prm) { rec.pic = DTE.pic0; if (DTE.ar) rec.ar = DTE.ar; }
    else if (DTE.pic0) NMPic.del(DTE.pic0);
    const i = S.dt.mine.findIndex((x) => x.id === rec.id); if (i >= 0) S.dt.mine[i] = rec; else S.dt.mine.push(rec);
    let say = i >= 0 ? "Saved in Dates." : "Added to Dates.";
    if (want && lt) { if (old) dtToTask(old, rec); say = i >= 0 ? "Saved in Dates and on your List." : "Added to Dates and linked to your List."; }
    else if (want) { const tw = dtTwin(rec); if (tw) dtJoin(rec, tw); else dtMakeTask(rec); say = tw ? "Saved, and linked to the one already on your List." : "Saved in Dates and on your List."; }
    else if (DTE.list0) { dtUnlink(rec); say = lt?.ev ? "Off your List. The date is still in Dates." : "Not linked anymore. Your List entry and the date both stay."; }
    save(); $("#dt-ed").close(); if (view === "dates" || view === "list" || lt || rec.tid) render(); toast(say);
  };
  $("#dt-del").onclick = async () => { const lt = dtOpenTask(DTE); if (!(await confirmBox(`Delete ${DTE.name}?${lt ? (lt.ev ? " It comes off your List too." : " The entry on your List stays.") : ""}`, "Delete"))) return; if (lt?.ev) dtUnlink(DTE); if (DTE.pic0) NMPic.del(DTE.pic0); S.dt.mine = S.dt.mine.filter((x) => x.id !== DTE.id); save(); $("#dt-ed").close(); render(); toast(`${DTE.name} deleted from Dates.`); };
}
function dtPick() {
  const grp = (c, n) => `<fieldset class="dt-fs"><legend><label class="dt-ck"><input type="checkbox" data-cat="${c}" ${S.dt.cats[c] !== false ? "checked" : ""}> <b>${n}</b></label></legend>
    ${NMD.HOLIDAYS.filter((h) => h.cat === c).filter((h, i, a) => a.findIndex((x) => x.key === h.key) === i).map((h) => `<label class="dt-ck"><input type="checkbox" data-key="${esc(h.key)}" ${!S.dt.hide[h.key] ? "checked" : ""} ${S.dt.cats[c] === false ? "disabled" : ""}> ${esc(h.name)}</label>`).join("")}</fieldset>`;
  $("#dtp-b").innerHTML = grp("us", "US holidays") + grp("rel", "Religious & cultural days");
  $$("#dtp-b [data-cat]").forEach((c) => c.onchange = () => { S.dt.cats[c.dataset.cat] = c.checked; save(); dtPick(); render(); });
  $$("#dtp-b [data-key]").forEach((c) => c.onchange = () => { if (c.checked) delete S.dt.hide[c.dataset.key]; else S.dt.hide[c.dataset.key] = 1; save(); render(); });
  if (!$("#dt-pk").open) $("#dt-pk").showModal();
}
function dtCard() {
  const s = dtSoon(); if (!s) return "";
  const n = s.next && dtTo(s.next.date);
  const line = s.next ? `${s.next.name} ${n <= 0 ? (s.next.days > 1 ? "is on now" : "is today") : n === 1 ? "is tomorrow" : `in ${n} days`}.` : "";
  const prep = s.due.length ? `Things to get ready now: ${s.due[0].p.t}${s.due[0].ev && s.due[0].ev.name ? ` (for ${s.due[0].ev.name})` : ""}${s.due.length > 1 ? `, and ${s.due.length - 1} more` : ""}.` : "";
  return `<section class="also dt-card"><h2>Holidays and dates coming up</h2><p>${esc([line, prep].filter(Boolean).join(" "))}</p><div class="cta-row"><button class="btn ghost" data-go-dates>Open Dates</button></div></section>`;
}

/* Stim clicker: a heavy, satisfying button. Counts clicks per day so busy-hands days stand out. */
const clkFix = () => { S.clk ||= {}; const c = S.clk; c.d ||= {}; c.h ||= {}; c.tag ||= {}; c.snd ||= "thock"; if (c.buzz === undefined) c.buzz = true; if (c.vol === undefined) c.vol = 0.8; c.skin ||= "auto"; if (c.snd === "theme") c.snd = "thock"; delete c.tsnd; };
clkFix();

/* Clicker looks. Pick one any time, or "auto" follows the calendar. */
const RG = (a, b, c, d) => `radial-gradient(circle at 38% 30%, ${a} 0%, ${b} 38%, ${c} 78%, ${d} 100%)`;
const DISH = (a, b) => `radial-gradient(circle at 50% 60%, ${a}, ${b})`;
const SHINE = "radial-gradient(circle at 36% 28%, rgba(255,255,255,.55), rgba(255,255,255,0) 42%)";
const W = (x) => `<svg viewBox="0 0 100 100" aria-hidden="true">${x}</svg>`;
const CLK_SKINS = [
  // [key, label, group, cap, dish|null, base, baseShadow, emblem]
  ["classic", "Classic amber", "any", RG("#FFD58A", "#FFB547", "#D9861C", "#A8620F"), DISH("#E39A2E", "#C77A14"), "#2A1C08", "#1A1105", ""],
  ["galaxy", "Galaxy", "any", RG("#9C8CFF", "#4A36B0", "#1E1652", "#0C0928"), null, "#120D30", "#08061A", W('<g fill="#fff"><circle cx="30" cy="40" r="2.2"/><circle cx="62" cy="28" r="1.6"/><circle cx="72" cy="58" r="2.6"/><circle cx="44" cy="70" r="1.4"/><circle cx="52" cy="48" r="1.2"/><circle cx="24" cy="62" r="1.3"/><path d="M60 72l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/></g>')],
  ["cookie", "Cookie", "any", RG("#F2C98A", "#D9A25C", "#B87C38", "#8A5A24"), null, "#3A2410", "#221508", W('<g fill="#4A2A14"><circle cx="34" cy="36" r="6"/><circle cx="62" cy="30" r="5"/><circle cx="70" cy="58" r="6.5"/><circle cx="44" cy="62" r="5.5"/><circle cx="30" cy="74" r="4"/><circle cx="58" cy="78" r="4"/><circle cx="50" cy="45" r="3"/></g>')],
  ["donut", "Sprinkle donut", "any", RG("#F3C58A", "#D99A52", "#B5732E", "#8A5220"), null, "#3A2410", "#221508", W('<circle cx="50" cy="50" r="38" fill="#FF8FC1"/><circle cx="50" cy="50" r="13" fill="#5A3412"/><g stroke-width="4" stroke-linecap="round"><path d="M30 36l5-3" stroke="#fff"/><path d="M64 28l4 4" stroke="#7FE3FF"/><path d="M72 60l-2 5" stroke="#FFE066"/><path d="M38 72l5 2" stroke="#9DFF8F"/><path d="M26 56l1 5" stroke="#7FE3FF"/><path d="M60 76l5-2" stroke="#fff"/><path d="M48 24l5 1" stroke="#FFE066"/></g>')],
  ["eye", "Googly eye", "any", RG("#FFFFFF", "#F4F4F4", "#D8D8D8", "#B4B4B4"), null, "#2A2A2E", "#141418", W('<g class="clk-pupil"><circle cx="54" cy="56" r="22" fill="#111"/><circle cx="46" cy="48" r="5" fill="#fff"/></g>')],
  ["slime", "Slime", "any", RG("#D4FF8A", "#8CE04A", "#4FA82A", "#2F7518"), DISH("#7AD040", "#4C9A28"), "#183A0C", "#0C2006", ""],
  ["moon", "Night moon", "any", RG("#5A6A9A", "#2C3866", "#18203E", "#0C1226"), null, "#0C1226", "#060914", W('<path d="M58 22a30 30 0 1 0 22 46A26 26 0 1 1 58 22z" fill="#FFF1C2"/><g fill="#fff"><circle cx="30" cy="30" r="1.6"/><circle cx="76" cy="34" r="1.2"/></g>')],
  ["peppermint", "Peppermint", "winter", `${SHINE}, repeating-conic-gradient(from 8deg, #D7263D 0 15deg, #FFF4F0 15deg 30deg)`, DISH("#FFFFFF", "#F2D6D6"), "#5A0E18", "#33070D", ""],
  ["ornament", "Ornament", "winter", RG("#FF7A7A", "#E02A2A", "#A81414", "#700A0A"), null, "#3A0606", "#200303", W('<g fill="#FFD66B"><path d="M50 26l5 15 16 1-12 10 4 16-13-9-13 9 4-16-12-10 16-1z"/></g><g fill="#FFE9A8"><circle cx="28" cy="34" r="2"/><circle cx="74" cy="68" r="2.4"/><circle cx="70" cy="30" r="1.5"/></g>')],
  ["evergreen", "Evergreen", "winter", RG("#7FD69A", "#2E9A52", "#1A6A34", "#0E4420"), null, "#0A2A14", "#05160A", W('<path d="M50 18l18 26h-9l14 18h-10l12 16H35l12-16H37l14-18h-9z" fill="#E9FFF0" opacity=".95"/><rect x="45" y="78" width="10" height="8" fill="#E9FFF0" opacity=".95"/><g fill="#FF5A5A"><circle cx="44" cy="52" r="2.5"/><circle cx="58" cy="66" r="2.5"/></g><circle cx="56" cy="40" r="2.5" fill="#FFD66B"/>')],
  ["snow", "Snowflake", "winter", RG("#E6F6FF", "#9DD3F2", "#5FA4D2", "#3A78A8"), null, "#12304A", "#08192A", W('<g stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"><path d="M50 20v60M24 35l52 30M24 65l52-30"/><path d="M42 24l8 8 8-8M42 76l8-8 8 8M20 44l11 3-3 11M80 56l-11-3 3-11M20 56l11-3-3-11M80 44l-11 3 3 11"/></g>')],
  ["confetti", "New Year confetti", "winter", RG("#3A3A4A", "#22222E", "#14141C", "#0A0A10"), null, "#0A0A10", "#040406", W('<g><rect x="28" y="30" width="7" height="4" fill="#FFD66B" transform="rotate(25 31 32)"/><rect x="60" y="26" width="7" height="4" fill="#7FE3FF" transform="rotate(-30 63 28)"/><rect x="70" y="56" width="7" height="4" fill="#FF8FC1" transform="rotate(40 73 58)"/><rect x="38" y="66" width="7" height="4" fill="#9DFF8F" transform="rotate(-15 41 68)"/><circle cx="50" cy="46" r="3" fill="#FFD66B"/><circle cx="26" cy="56" r="2.5" fill="#FF8FC1"/><circle cx="58" cy="74" r="2.5" fill="#7FE3FF"/><circle cx="74" cy="38" r="2" fill="#fff"/></g>')],
  ["pumpkin", "Pumpkin", "fall", RG("#FFB86B", "#FF8A1F", "#D9620A", "#A84506"), null, "#2A1404", "#170A02", W('<g fill="#3A1600"><path d="M28 42l12-8 4 14zM72 42l-12-8-4 14z"/><path d="M26 58q24 22 48 0l-6 4-4-5-6 6-6-6-6 6-6-6-4 5z"/></g>')],
  ["ghost", "Friendly ghost", "fall", RG("#A98BE0", "#6A47B8", "#45288A", "#2A165A"), null, "#1A0C36", "#0D061C", W('<path d="M30 80V46a20 20 0 0 1 40 0v34l-7-6-6 6-7-6-7 6-6-6z" fill="#F7F3FF"/><g fill="#2A165A"><ellipse cx="43" cy="48" rx="3.5" ry="5"/><ellipse cx="57" cy="48" rx="3.5" ry="5"/></g><path d="M45 60q5 4 10 0" stroke="#2A165A" stroke-width="3" fill="none" stroke-linecap="round"/>')],
  ["harvest", "Harvest leaf", "fall", RG("#F7C46A", "#E08A2A", "#B85A16", "#86380C"), null, "#2E1606", "#180B03", W('<path d="M50 18l6 14 12-6-2 14 14 2-10 10 8 8-14 2 2 12-12-8-4 14-4-14-12 8 2-12-14-2 8-8-10-10 14-2-2-14 12 6z" fill="#8A2A08" opacity=".85"/><path d="M50 40v46" stroke="#8A2A08" stroke-width="3"/>')],
  ["heart", "Valentine heart", "spring", RG("#FFC2D6", "#FF7AA6", "#E0447A", "#A82556"), null, "#3A0A1C", "#20050F", W('<path d="M50 78S22 60 22 40a14 14 0 0 1 28-4 14 14 0 0 1 28 4c0 20-28 38-28 38z" fill="#fff" opacity=".92"/>')],
  ["clover", "Four-leaf clover", "spring", RG("#B8F0A0", "#5CC458", "#2E8A36", "#1A5E22"), null, "#0C2A10", "#061608", W('<g fill="#E9FFE6"><circle cx="40" cy="38" r="11"/><circle cx="60" cy="38" r="11"/><circle cx="40" cy="58" r="11"/><circle cx="60" cy="58" r="11"/></g><path d="M50 50q4 18 14 28" stroke="#E9FFE6" stroke-width="4" fill="none" stroke-linecap="round"/>')],
  ["flower", "Spring flower", "spring", RG("#D8F2FF", "#9BD8F0", "#62B0D6", "#3C86AE"), null, "#123248", "#081A28", W('<g fill="#FFE3F0"><circle cx="50" cy="30" r="12"/><circle cx="69" cy="44" r="12"/><circle cx="62" cy="67" r="12"/><circle cx="38" cy="67" r="12"/><circle cx="31" cy="44" r="12"/></g><circle cx="50" cy="50" r="10" fill="#FFC94A"/>')],
  ["sun", "Summer sun", "spring", RG("#FFF0A0", "#FFD23A", "#F0A812", "#C07C06"), null, "#3A2804", "#201602", W('<g stroke="#B86A00" stroke-width="4" stroke-linecap="round"><path d="M50 16v10M50 74v10M16 50h10M74 50h10M26 26l7 7M67 67l7 7M26 74l7-7M67 33l7-7"/></g><circle cx="50" cy="50" r="16" fill="#FFF7D0"/>')],
  ["firework", "Fireworks", "spring", RG("#5A6AB8", "#2A3A8A", "#18225A", "#0C1236"), null, "#0C1236", "#060A1E", W('<g stroke-width="4" stroke-linecap="round"><g stroke="#FF6B6B"><path d="M50 30v-10M50 70v10M30 50h-10M70 50h10"/></g><g stroke="#fff"><path d="M36 36l-7-7M64 64l7 7M36 64l-7 7M64 36l7-7"/></g></g><circle cx="50" cy="50" r="6" fill="#FFD66B"/>')],
];
const CLK_SKG = [["any", "Anytime (for the Weird)"], ["winter", "Winter holidays"], ["fall", "Halloween and fall"], ["spring", "Spring and summer"]];
function clkAutoSkin(dt = new Date()) {
  const m = dt.getMonth() + 1, d = dt.getDate(), y = dt.getFullYear();
  const tg = (() => { const f = new Date(y, 10, 1).getDay(); return 1 + ((4 - f + 7) % 7) + 21; })(); // Thanksgiving day-of-month
  if (m === 10) return "pumpkin";
  if (m === 11) return d <= tg ? "harvest" : "ornament";
  if (m === 12) return d <= 14 ? "evergreen" : d <= 26 ? "peppermint" : "confetti";
  if (m === 1) return d <= 2 ? "confetti" : "snow";
  if (m === 2) return d <= 14 ? "heart" : "snow";
  if (m === 3) return d >= 10 && d <= 17 ? "clover" : d >= 20 ? "flower" : "classic";
  if (m === 4 || m === 5) return "flower";
  if ((m === 6 && d >= 28) || (m === 7 && d <= 5)) return "firework";
  if (m >= 6 && m <= 8) return "sun";
  return "classic";
}
const clkSkinKey = () => { const k = S.clk.skin === "auto" ? clkAutoSkin() : S.clk.skin; return CLK_SKINS.some((x) => x[0] === k) ? k : "classic"; };
function clkApplySkin() {
  const sk = CLK_SKINS.find((x) => x[0] === clkSkinKey()), [k, l, , cap, dish, base, bsh, em] = sk;
  const r = document.documentElement.style; r.setProperty("--clk-cap", cap); r.setProperty("--clk-base", base); r.setProperty("--clk-bsh", bsh);
  const b = $("#clk-btn"); if (!b) return;
  b.dataset.skin = k; b.style.setProperty("--clk-dish", dish || "none");
  const c = b.querySelector(".clk-cap"); c.classList.toggle("nodish", !dish); c.innerHTML = em ? `<span class="clk-em">${em}</span>` : "";
  const t = $("#clk-look"); if (t) t.innerHTML = `<span class="clk-sw" style="background:${cap}"></span>Look: ${esc(l)}${S.clk.skin === "auto" ? " (auto)" : ""}`;
}
function clkSkinPaint() {
  const box = $("#clk-skins"); if (!box) return; const cur = S.clk.skin;
  const chip = (k, l, cap) => `<button type="button" role="radio" aria-checked="${cur === k}" data-skin="${k}"><span class="clk-sw" style="background:${cap}"></span>${esc(l)}</button>`;
  box.innerHTML = `<p class="clk-note">Looks change the button only. Pick your sound under Sound.</p>
    <p class="clk-note">Auto changes with the season: pumpkin in October, a harvest leaf until Thanksgiving, then ornament, evergreen and peppermint through Christmas, confetti for New Year, hearts in early February, and so on. Pick any look to keep it all year.</p>
    <div class="chips clk-skg" role="radiogroup" aria-label="Button look">${chip("auto", "Auto: follows the season", CLK_SKINS.find((x) => x[0] === clkAutoSkin())[3])}</div>
    ${CLK_SKG.map(([g, gl]) => `<div class="fld"><span>${gl}</span><div class="chips clk-skg" role="radiogroup" aria-label="${gl}">${CLK_SKINS.filter((x) => x[2] === g).map((x) => chip(x[0], x[1], x[3])).join("")}</div></div>`).join("")}`;
  $$("#clk-skins [data-skin]").forEach((b) => b.onclick = () => { S.clk.skin = b.dataset.skin; save(); clkApplySkin(); clkSkinPaint(); });
}

const SFX = window.NMSfx();
const BOX = window.NMBox(); // music box tunes (v131)
const boxName = (k) => k === "box.season" ? `Music box: ${BOX.seasonName(BOX.season())} tunes` : "Music box: " + (BOX.tune(k.slice(4))?.name || "");
const sfxName = (k) => { if (k === "mix.all") return "Surprise me: every sound"; const [p, n] = k.split("."), P = SFX.PACKS.find((x) => x[0] === p); if (!P) return CLK_SND.find((x) => x[0] === k)?.[1] || ""; return p === "mix" ? "" : n ? (P[2].find((x) => x[0] === n)?.[1] || "") : P[1]; };
const sndLabel = (k) => { if (k && k.startsWith("box.")) return boxName(k); if (!k || !k.includes(".")) return CLK_SND.find((x) => x[0] === k)?.[1] || "Thock"; if (k === "mix.all") return "Surprise me"; if (k.startsWith("mix.")) return "Shuffle: " + (SFX.PACKS.find((x) => x[0] === k.slice(4))?.[1] || ""); const [p, n] = k.split("."), P = SFX.PACKS.find((x) => x[0] === p); return P ? `${P[1]}: ${P[2].find((x) => x[0] === n)?.[1] || ""}` : "Thock"; };
function clkBoardPaint() {
  const box = $("#clk-board"); if (!box) return; const cur = S.clk.snd;
  const ch = (k, l, cls = "") => `<button type="button" role="radio" class="${cls}" aria-checked="${cur === k}" data-sb="${k}">${esc(l)}</button>`;
  const bn = S.clk.boxn === "note" ? "note" : "phrase", sk = BOX.season();
  box.innerHTML = `<div class="clk-box"><h3 class="cr-h">Music box</h3><p class="clk-note">Each press plays the next bit of a tune. Old public-domain music, played like a little chiptune music box.</p>
    <div class="fld"><span>This season</span><div class="chips" role="radiogroup" aria-label="Season tunes">${ch("box.season", `${BOX.seasonName(sk)}: all ${BOX.seasonTunes(sk).length}, one after another`, "sb-mix")}</div></div>
    <div class="fld"><span>Each press plays</span><div class="chips" role="radiogroup" aria-label="Each press plays">${[["phrase", "A short phrase"], ["note", "One note"]].map(([k, l]) => `<button type="button" role="radio" aria-checked="${bn === k}" data-boxn="${k}">${l}</button>`).join("")}</div></div>
    ${BOX.SEAS.map(([g, gl]) => `<div class="fld"><span>${esc(gl)}</span><div class="chips" role="radiogroup" aria-label="${esc(gl)} tunes">${BOX.TUNES.filter((t) => t.seas[0] === g).map((t) => ch("box." + t.id, t.name)).join("")}</div></div>`).join("")}
    <p class="clk-note">This season changes on its own as the year goes. The tune name and composer show under the button as it plays.</p></div>
    <p class="clk-note">One sound per press. Tap a sound to hear it and keep it. Shuffle plays a random one from that pack each press. No voices.</p>
    <div class="fld"><span>Clicks</span><div class="chips" role="radiogroup" aria-label="Clicks">${CLK_SND.map(([k, l]) => ch(k, l)).join("")}</div></div>
    <div class="fld"><span>Random</span><div class="chips" role="radiogroup" aria-label="Random">${ch("mix.all", "Surprise me: every sound", "sb-mix")}</div></div>
    ${SFX.PACKS.map(([p, pl, list]) => `<div class="fld"><span>${esc(pl)}</span><div class="chips" role="radiogroup" aria-label="${esc(pl)}">${ch("mix." + p, "Shuffle", "sb-mix")}${list.map(([n, l]) => ch(p + "." + n, l)).join("")}</div></div>`).join("")}`;
  $$("#clk-board [data-sb]").forEach((b) => { const t = b.dataset.sb.startsWith("box.") && BOX.tune(b.dataset.sb.slice(4)); if (t) b.title = `${t.name}, ${t.by}`;
    b.onclick = () => { if (S.clk.snd !== b.dataset.sb) BOX.pos.list = ""; S.clk.snd = b.dataset.sb; save(); clkBoardPaint(); clkSndShow(); clkSound(true); setTimeout(() => clkSound(false), 120); }; });
  $$("#clk-board [data-boxn]").forEach((b) => b.onclick = () => { S.clk.boxn = b.dataset.boxn; save(); clkBoardPaint(); });
}
function clkBoardOpen(on) { const s = $("#clk-board"); s.hidden = !on; $("#clk-sb").setAttribute("aria-expanded", String(on)); if (on) { $("#clk-skins").hidden = true; $("#clk-look").setAttribute("aria-expanded", "false"); clkBoardPaint(); s.scrollIntoView({ block: "nearest", behavior: "smooth" }); } }
function clkSndShow() { const b = $("#clk-sb"); if (b) b.textContent = "Sound: " + sndLabel(S.clk.snd); const n = $("#clk-now"); if (n) n.textContent = ""; }
const CLK_SND = [["thock", "Thock"], ["clack", "Clack"], ["soft", "Soft"], ["pop", "Pop"], ["off", "Silent"]]; // one sound per press, no voices
const CLK_TAG = [["stressed", "Stressed"], ["excited", "Excited"], ["overwhelmed", "Overwhelmed"], ["bored", "Bored"], ["focused", "Focused"], ["unsure", "Not sure"]];
let clkAC = null, clkNoise = null, clkSaveT = 0, clkHap = null, clkDirty = false;
function clkAudio() {
  if (!clkAC) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; clkAC = new A();
    const n = clkAC.sampleRate * 0.05, b = clkAC.createBuffer(1, n, clkAC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; clkNoise = b; }
  if (clkAC.state === "suspended") clkAC.resume();
  return clkAC;
}
function clkSound(down, force) {
  const kind = force || S.clk.snd; if (S.clk.snd === "off" || kind === "off") return;
  const ac = clkAudio(); if (!ac) return;
  if (kind.startsWith("box.")) { if (!down) return; const r = BOX.play(ac, kind, S.clk.vol, S.clk.boxn); const n = $("#clk-now"); if (r && n) n.textContent = `${r.name} (${BOX.tune(r.id).by}), part ${r.part} of ${r.of}`; return; }
  if (kind.includes(".")) { if (!down) return; const k = SFX.play(ac, kind, S.clk.vol * 0.9); if (k && kind.startsWith("mix.")) { const n = $("#clk-now"); if (n) n.textContent = sfxName(k); } return; }
  const t = ac.currentTime, v = Math.max(0, Math.min(1, S.clk.vol)), out = ac.createGain(); out.gain.value = v; out.connect(ac.destination);
  if (kind === "pop") { // bubble pop: a bright snap plus a short falling body. Nothing on release.
    if (!down) return;
    const o = ac.createOscillator(), g = ac.createGain(); o.type = "sine"; o.frequency.setValueAtTime(520 + Math.random() * 120, t); o.frequency.exponentialRampToValueAtTime(110, t + 0.06);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.9, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.08); o.connect(g).connect(out); o.start(t); o.stop(t + 0.1);
    const n = ac.createBufferSource(), f = ac.createBiquadFilter(), ng = ac.createGain(); n.buffer = clkNoise; f.type = "bandpass"; f.frequency.value = 1700 + Math.random() * 600; f.Q.value = 1.1;
    ng.gain.setValueAtTime(1.1, t); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.025); n.connect(f).connect(ng).connect(out); n.start(t); n.stop(t + 0.05);
    return;
  }
  const P = { thock: { f0: 150, f1: 48, len: 0.16, body: 0.9, nf: 1600, ng: 0.55, q: 0.8 }, clack: { f0: 340, f1: 140, len: 0.09, body: 0.55, nf: 3800, ng: 0.8, q: 1.6 }, soft: { f0: 110, f1: 55, len: 0.12, body: 0.6, nf: 900, ng: 0.12, q: 0.7 } }[kind];
  const up = !down, body = ac.createOscillator(), bg = ac.createGain();
  body.type = "sine"; body.frequency.setValueAtTime(up ? P.f0 * 1.6 : P.f0, t); body.frequency.exponentialRampToValueAtTime(up ? P.f0 : P.f1, t + (up ? 0.03 : 0.07));
  bg.gain.setValueAtTime(0.0001, t); bg.gain.exponentialRampToValueAtTime(P.body * (up ? 0.18 : 1), t + 0.003); bg.gain.exponentialRampToValueAtTime(0.0001, t + (up ? 0.04 : P.len));
  body.connect(bg).connect(out); body.start(t); body.stop(t + P.len + 0.02);
  const ns = ac.createBufferSource(), nf = ac.createBiquadFilter(), ng = ac.createGain();
  ns.buffer = clkNoise; nf.type = "bandpass"; nf.frequency.value = up ? P.nf * 1.5 : P.nf; nf.Q.value = P.q;
  ng.gain.setValueAtTime(P.ng * (up ? 0.35 : 1), t); ng.gain.exponentialRampToValueAtTime(0.0001, t + (up ? 0.015 : 0.03));
  ns.connect(nf).connect(ng).connect(out); ns.start(t); ns.stop(t + 0.05);
}
// Bubble wrap pops (v105). Short, bright synth pops; "Classic" is the old rounder one.
const BW_POPS = [["snap", "Snap", "Bright and sharp"], ["crisp", "Crisp", "Like real bubble wrap"], ["bloop", "Bloop", "Rising water bubble"], ["cork", "Cork", "Little pop gun"], ["tiny", "Tiny", "High and light"], ["rand", "Random", "A different pop each time"], ["classic", "Classic", "The old rounder pop"]];
let bwLastPop = "";
function bwPopSound(force) {
  if (S.clk.snd === "off") return; const ac = clkAudio(); if (!ac) return;
  let k = force || S.clk.bwp || "snap";
  if (k === "classic") return clkSound(true, "pop");
  if (k === "rand") { const pool = ["snap", "crisp", "bloop", "cork", "tiny"].filter((x) => x !== bwLastPop); k = pool[Math.floor(Math.random() * pool.length)]; }
  bwLastPop = k;
  const t = ac.currentTime + 0.002, out = ac.createGain(), j = 0.92 + Math.random() * 0.16; out.gain.value = Math.max(0, Math.min(1, S.clk.vol)) * 0.6 * (bwAutoNow ? 0.5 : 1); out.connect(ac.destination);
  const osc = (type, f0, f1, at, len, peak) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0 * j, t + at); o.frequency.exponentialRampToValueAtTime(f1 * j, t + at + len); g.gain.setValueAtTime(0.0001, t + at); g.gain.exponentialRampToValueAtTime(peak, t + at + 0.0015); g.gain.exponentialRampToValueAtTime(0.0001, t + at + len); o.connect(g).connect(out); o.start(t + at); o.stop(t + at + len + 0.02); };
  const nz = (type, f, q, at, len, peak) => { const n = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = clkNoise; fl.type = type; fl.frequency.value = f * j; fl.Q.value = q; g.gain.setValueAtTime(peak, t + at); g.gain.exponentialRampToValueAtTime(0.0001, t + at + len); n.connect(fl).connect(g).connect(out); n.start(t + at); n.stop(t + at + len + 0.02); };
  if (k === "snap") { nz("highpass", 2600, 0.7, 0, 0.012, 1.5); osc("sine", 2400, 700, 0, 0.028, 0.5); osc("triangle", 1300, 380, 0, 0.04, 0.3); }
  else if (k === "crisp") { nz("bandpass", 4200, 0.9, 0, 0.007, 1.7); nz("bandpass", 2300, 3, 0.004, 0.02, 0.7); osc("sine", 1050, 460, 0.002, 0.035, 0.45); }
  else if (k === "bloop") { nz("highpass", 3200, 0.7, 0, 0.004, 0.5); osc("sine", 320, 1150, 0, 0.055, 0.75); osc("sine", 640, 2300, 0, 0.03, 0.15); }
  else if (k === "cork") { nz("bandpass", 1500, 1.4, 0, 0.022, 1.3); osc("sine", 950, 260, 0, 0.05, 0.6); nz("highpass", 4500, 0.7, 0, 0.005, 0.6); }
  else { nz("highpass", 5200, 0.7, 0, 0.004, 0.9); osc("sine", 3300, 2500, 0, 0.022, 0.45); }
}
function bwSndPaint() {
  const box = $("#bw-snd"); if (!box) return; const cur = S.clk.bwp || "snap";
  box.innerHTML = `<h3 class="cr-h">Pop sound</h3><p class="sm muted">Tap one to hear it. It's saved right away.${S.clk.snd === "off" ? " Sound is set to Silent in the Clicker, so pops are quiet." : ""}</p><div class="bw-pops" role="radiogroup" aria-label="Pop sound">${BW_POPS.map(([k, n, d]) => `<button type="button" class="bw-pop" role="radio" aria-checked="${k === cur}" data-bwp="${k}"><b>${n}</b><span class="sm muted">${d}</span></button>`).join("")}</div>
    <div class="fld"><span>Auto-pop sound</span><div class="chips" role="radiogroup" aria-label="Auto-pop sound">${[["soft", "Soft"], ["off", "Silent"]].map(([k, n]) => `<button type="button" role="radio" aria-checked="${(S.clk.bwas === "off" ? "off" : "soft") === k}" data-bwas="${k}">${n}</button>`).join("")}</div></div>
    <p class="sm muted">Soft plays auto pops at half volume. Your own taps stay full volume.</p>`;
  $$("#bw-snd [data-bwas]").forEach((b) => b.onclick = () => { S.clk.bwas = b.dataset.bwas; save(); bwSndPaint(); });
  $$("#bw-snd [data-bwp]").forEach((b) => b.onclick = () => { S.clk.bwp = b.dataset.bwp; save(); bwSndPaint(); bwPopSound(); bwSndBtn(); });
}
function bwSndBtn() { const b = $("#bw-sndb"); if (b) b.textContent = "Pop sound: " + (BW_POPS.find((x) => x[0] === (S.clk.bwp || "snap"))?.[1] || "Snap"); }
function clkBuzz(down) {
  if (!S.clk.buzz) return;
  if (navigator.vibrate) { navigator.vibrate(down ? 22 : 8); return; }
  if (IOS && down) { // iOS 18+: toggling a switch control gives a system haptic tick
    if (!clkHap) { clkHap = document.createElement("label"); clkHap.setAttribute("aria-hidden", "true"); clkHap.style.cssText = "position:fixed;left:-9999px;opacity:0"; const i = document.createElement("input"); i.type = "checkbox"; i.setAttribute("switch", ""); i.tabIndex = -1; clkHap.append(i); $("#clk").append(clkHap); }
    clkHap.click();
  }
}
const clkToday = () => S.clk.d[isoOff(0)] || 0;
function clkCount() {
  const k = isoOff(0), hr = new Date().getHours();
  S.clk.d[k] = (S.clk.d[k] || 0) + 1;
  (S.clk.h[k] ||= Array(24).fill(0))[hr]++; clkDirty = true;
  clearTimeout(clkSaveT); clkSaveT = setTimeout(clkSave, 800);
}
function clkSave() {
  clearTimeout(clkSaveT); if (!clkDirty) return; clkDirty = false;
  const cut = isoOff(-400), cutH = isoOff(-30);
  for (const k of Object.keys(S.clk.d)) if (k < cut) delete S.clk.d[k];
  for (const k of Object.keys(S.clk.h)) if (k < cutH) delete S.clk.h[k];
  save();
}
function clkBase() { // usual = median of the last 14 days that had any clicks (not counting today)
  const v = []; for (let i = 1; i <= 14; i++) { const n = S.clk.d[isoOff(-i)] || 0; if (n > 0) v.push(n); }
  if (v.length < 3) return null;
  v.sort((a, b) => a - b); const m = v.length >> 1; return v.length % 2 ? v[m] : Math.round((v[m - 1] + v[m]) / 2);
}
function clkHigh(n, base) { if (base == null || n < 30) return 0; const r = n / Math.max(base, 1); return n >= Math.max(2 * base, base + 50) ? (r >= 3 ? 2 : 1) : 0; }
function clkStats() {
  const k = isoOff(0), n = clkToday(), base = clkBase(), hi = clkHigh(n, base), tag = S.clk.tag[k];
  const days = []; for (let i = 13; i >= 0; i--) { const d = isoOff(-i); days.push([d, S.clk.d[d] || 0, S.clk.tag[d]]); }
  const max = Math.max(10, ...days.map((x) => x[1]));
  const H = S.clk.h[k]; let pk = -1; if (H) { const m = Math.max(...H); if (m >= 10) pk = H.indexOf(m); }
  const hrName = (h) => new Date(2000, 0, 1, h).toLocaleTimeString(undefined, { hour: "numeric" });
  const tagged = {}; for (const [d, t] of Object.entries(S.clk.tag)) if (t) tagged[t] = (tagged[t] || 0) + 1;
  const tagLine = Object.keys(tagged).length ? "Your tagged high days: " + Object.entries(tagged).sort((a, b) => b[1] - a[1]).map(([t, c]) => `${c} ${CLK_TAG.find((x) => x[0] === t)?.[1].toLowerCase() || t}`).join(", ") + "." : "";
  const read = base == null ? "After you use the clicker on a few different days, this shows how today compares to your usual." : hi ? `High-click day: about ${Math.round(n / Math.max(base, 1))}× your usual of ${base}.` : `Your usual is about ${base} a day.`;
  return `<p class="clk-read${hi ? " hi" : ""}">${esc(read)}${pk >= 0 ? ` Busiest hour: ${esc(hrName(pk))}.` : ""}</p>
    ${hi || tag ? `<div class="fld"><span>${tag ? "Tagged. Change it?" : "Stress or excitement? Tag it so the pattern means something later."}</span><div class="chips" role="radiogroup" aria-label="What kind of day">${CLK_TAG.map(([t, l]) => `<button role="radio" aria-checked="${tag === t}" data-clk-tag="${t}">${l}</button>`).join("")}</div></div>` : ""}
    <div class="clk-bars" role="img" aria-label="Clicks per day, last 14 days">${days.map(([d, c, t]) => `<span class="${clkHigh(c, base) ? "hi" : ""}${d === k ? " now" : ""}" title="${esc(dtFmt(d))}: ${esc(c)}${t ? ", " + esc(t) : ""}"><i style="height:${Math.round((c / max) * 100)}%"></i><b>${new Date(d + "T12:00").toLocaleDateString(undefined, { weekday: "narrow" })}</b></span>`).join("")}</div>
    ${tagLine ? `<p class="muted sm">${esc(tagLine)}</p>` : ""}
    <p class="muted fine">A count is a clue, not a diagnosis. High days can mean stress, excitement, boredom, or a long phone call. Counts stay on this device.</p>`;
}
function clkPaint() {
  $("#clk-n").textContent = clkToday().toLocaleString();
  $("#clk-stats").innerHTML = clkStats();
  $$("#clk-stats [data-clk-tag]").forEach((b) => b.onclick = () => { const k = isoOff(0); S.clk.tag[k] = S.clk.tag[k] === b.dataset.clkTag ? undefined : b.dataset.clkTag; if (!S.clk.tag[k]) delete S.clk.tag[k]; save(); clkPaint(); });
  $("#clk-snd").innerHTML = CLK_SND.map(([k, l]) => `<button type="button" role="radio" aria-checked="${S.clk.snd === k}" data-k="${k}">${l}</button>`).join("") + `<button type="button" class="sb-mix" data-k="board">Soundboard: ${esc(sndLabel(S.clk.snd).includes(":") || S.clk.snd.includes(".") ? sndLabel(S.clk.snd) : "49 more")}</button>`;
  $$("#clk-snd button").forEach((b) => b.onclick = () => { if (b.dataset.k === "board") { clkMode("click"); clkBoardOpen(true); return; } S.clk.snd = b.dataset.k; save(); clkPaint(); clkSndShow(); clkSound(true); setTimeout(() => clkSound(false), 120); });
  clkSndShow();
  $("#clk-buzz").checked = !!S.clk.buzz; $("#clk-vol").value = Math.round(S.clk.vol * 100);
}
let wakeL = null;
const T2 = window.NMToys2({ S: () => S, save, toast, isoOff, audio: () => clkAudio(),
  count: () => { clkCount(); $("#clk-n").textContent = clkToday().toLocaleString(); },
  hap: (ms) => { if (!S.clk.buzz) return; if (navigator.vibrate) navigator.vibrate(ms); else if (IOS) clkBuzz(true); },
  wake: async (on) => { try { if (on && navigator.wakeLock && !wakeL) wakeL = await navigator.wakeLock.request("screen"); else if (!on && wakeL) { wakeL.release(); wakeL = null; } } catch (e) { wakeL = null; } } });
const CLK_MODES = ["click", "wrap", "spin", "game", "breathe", "focus", "garden"];
// Once a season, offer the season's music box tunes. One tap, remembered. Never switches on its own.
function boxOffer() {
  const old = $("#clk-offer"); if (old) old.remove();
  const sk = BOX.season(), id = sk + "-" + (sk === "ny" && new Date().getMonth() === 0 ? new Date().getFullYear() - 1 : new Date().getFullYear());
  if (S.clk.mode !== "click" || S.clk.boxAsk === "never" || S.clk.boxSeen === id || S.clk.snd === "box.season" || S.clk.snd === "off") return;
  const el = document.createElement("div"); el.className = "clk-offer"; el.id = "clk-offer"; el.setAttribute("role", "group"); el.setAttribute("aria-label", "Season tunes");
  el.innerHTML = `<p><b>${esc(BOX.seasonName(sk))} tunes are in.</b> Each press plays the next bit of ${esc(BOX.seasonTunes(sk).map((t) => t.name).slice(0, 3).join(", "))}.</p><div class="clk-offer-b"><button type="button" class="btn primary sm" data-bo="yes">Play them</button><button type="button" class="btn ghost sm" data-bo="no">Not now</button><button type="button" class="btn ghost sm" data-bo="never">Stop asking</button></div>`;
  $("#clk-stage").append(el);
  el.querySelectorAll("[data-bo]").forEach((b) => b.onclick = () => { const k = b.dataset.bo; S.clk.boxSeen = id; if (k === "never") S.clk.boxAsk = "never";
    if (k === "yes") { S.clk.boxPrev = S.clk.snd; S.clk.snd = "box.season"; BOX.pos.list = ""; toast("Music box on. Change it any time under Sound."); }
    save(); el.remove(); clkPaint(); $("#clk-btn").focus(); });
}
/* v344: a toy opened from Today, a guide or another screen goes back there: same place on the page, same button. Toys opened from Toys, or from a link, go back to Toys as before. */
let clkEl = null, clkFrom = null;
function clkOrigin(link) { const a = clkEl || document.activeElement; clkEl = null; if (link || view === "toys") return null;
  const el = a?.closest?.("#main") ? a.closest("[data-qs],[data-clk],[id],button,a") : null, at = el?.dataset.qs ? `[data-qs="${CSS.escape(el.dataset.qs)}"]` : el?.dataset.clk ? `[data-clk="${CSS.escape(el.dataset.clk)}"]` : el?.id && el.id !== "main" ? "#" + CSS.escape(el.id) : "";
  return { v: view, y: window.scrollY, el, at, i: at ? [...$$("#main " + at)].indexOf(el) : -1 }; }
function clkTops() { const n = !clkFrom ? "Toys" : clkFrom.v === "brief" || clkFrom.v === "sitrep" ? "Today" : "Back"; $$("#clk .bwg-top [data-go-toys]").forEach((b) => { b.innerHTML = `<span aria-hidden="true">&larr;</span> ${n}`; b.setAttribute("aria-label", n === "Toys" ? "Back to all fidget toys" : n === "Today" ? "Back to Today" : "Back to the last screen"); }); }
function clkReturn() { const o = clkFrom; clkFrom = null; if (!o || o.v !== view) return; const L = o.at ? [...$$("#main " + o.at)] : [], el = o.el?.isConnected ? o.el : L[o.i] || L[0] || $("#main"); el?.focus({ preventScroll: true }); window.scrollTo(0, o.y); requestAnimationFrame(() => { if (o.v === view && !document.querySelector("dialog[open]")) window.scrollTo(0, o.y); }); }
function openClk(mode, link) { if (!$("#clk").open) clkFrom = clkOrigin(link); clkEl = null; clkAudio(); clkApplySkin(); clkPaint(); T2.begin(); clkMode(CLK_MODES.includes(mode) ? mode : CLK_MODES.includes(S.clk.mode) ? S.clk.mode : "click"); clkTops(); if (!$("#clk").open) $("#clk").showModal(); setTimeout(() => (S.clk.mode === "wrap" ? $("#bwg-ttl") : S.clk.mode === "garden" ? $("#g-ttl") : S.clk.mode === "click" ? $("#clk-btn") : $("#ts-ttl"))?.focus(), 30); }
function clkBind() {
  const b = $("#clk-btn"), dl = $("#clk"); let held = 0;
  const down = (e) => { e.preventDefault(); held++; b.classList.add("down"); clkSound(true); clkBuzz(true); clkCount(); $("#clk-n").textContent = clkToday().toLocaleString(); };
  const up = () => { if (!held) return; held = Math.max(0, held - 1); if (!held) b.classList.remove("down"); clkSound(false); clkBuzz(false); };
  b.addEventListener("pointerdown", (e) => { try { b.setPointerCapture(e.pointerId); } catch (x) {} down(e); });
  b.addEventListener("pointerup", up); b.addEventListener("pointercancel", up);
  b.addEventListener("keydown", (e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) down(e); else if (e.key === " " || e.key === "Enter") e.preventDefault(); });
  b.addEventListener("keyup", (e) => { if (e.key === " " || e.key === "Enter") up(); });
  b.addEventListener("contextmenu", (e) => e.preventDefault());
  b.addEventListener("click", (e) => e.preventDefault());
  $("#clk-close").onclick = () => dl.close(); clkModesBind();
  dl.addEventListener("close", () => { T2.stop(); bwAutoStop(); clkSave(); const tt = toyDone(); if (["brief", "more", "guide", "toys", "list"].includes(view) || (view === "sitrep" && (tt || $(".gn-card")))) render(); clkReturn(); });
  $("#clk-buzz").onchange = (e) => { S.clk.buzz = e.target.checked; save(); if (e.target.checked) clkBuzz(true); };
  $("#clk-vol").oninput = (e) => { S.clk.vol = +e.target.value / 100; };
  $("#clk-vol").onchange = () => { save(); clkSound(true); setTimeout(() => clkSound(false), 120); };
  $("#clk-sb").onclick = () => clkBoardOpen($("#clk-board").hidden);
  $("#clk-look").onclick = () => { $("#clk-board").hidden = true; $("#clk-sb").setAttribute("aria-expanded", "false"); const s = $("#clk-skins"); s.hidden = !s.hidden; $("#clk-look").setAttribute("aria-expanded", String(!s.hidden)); if (!s.hidden) { clkSkinPaint(); s.scrollIntoView({ block: "nearest", behavior: "smooth" }); } };
  $("#clk-more").onclick = () => { const s = $("#clk-panel"); s.hidden = !s.hidden; $("#clk-more").setAttribute("aria-expanded", String(!s.hidden)); };
  document.addEventListener("click", (e) => { const t = e.target.closest("[data-clk]"); if (t) { e.preventDefault(); clkEl = t; openClk(t.dataset.clk); return; } const sk = e.target.closest("[data-gn-skip]"); if (sk) { (S.t2 ||= {}).gn = isoOff(0); save(); const c = sk.closest(".gn-card"); if (c) c.remove(); return; } const g = e.target.closest("[data-go-toys]"); if (g) { e.preventDefault(); if ($("#clk").open && clkFrom && g.closest(".bwg-top")) { $("#clk").close(); return; } clkFrom = null; if ($("#clk").open) $("#clk").close(); toysFrom = view === "toys" ? toysFrom : view; go("toys"); } });
  $("#clk-link").onclick = () => toyCopy(S.clk.mode || "click");
  addEventListener("pagehide", clkSave);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") clkSave(); });
}
/* Stim toy modes: clicker, bubble wrap, tap game. Pops and hits count toward today's clicks. */
function clkMode(m) {
  S.clk.mode = m;
  $$("#clk [data-cm]").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.cm === m)));
  $("#clk-stage").hidden = m !== "click"; $("#clk-skins").hidden = true; $("#clk-look").setAttribute("aria-expanded", "false"); $("#clk-board").hidden = true; $("#clk-sb").setAttribute("aria-expanded", "false");
  $("#bw-stage").hidden = m !== "wrap"; $("#tg-stage").hidden = m !== "game";
  if (m === "wrap" && !$("#bw-grid").childElementCount) bwSheet();
  if (m === "wrap") { CR.show(); bwAutoSync(); bwAutoHint(); evHello(); evIntro(); } else bwAutoStop();
  if (m !== "game") tgStop(true); else tgPaint();
  $("#clk").classList.toggle("bwg", m === "wrap"); $("#clk").classList.toggle("gdn", m === "garden"); if (m === "wrap") { bwgMenu = false; bwgLay(); requestAnimationFrame(bwgFit); setTimeout(() => CR.wx?.(), 60); }
  if (m === "click") boxOffer(); else $("#clk-offer")?.remove();
  T2.show(m); $(".clk-today").hidden = ["breathe", "focus", "garden"].includes(m);
  tsSync(m);
}
/* v127: one big-button shell for Clicker, Spinner, Tap game, Breathe and Focus, same as bubble wrap and the garden.
   Top: Toys / title / ?. Bottom: the toy's main buttons + Menu. Settings live in the Menu sheet. */
const TS_MODES = ["click", "spin", "game", "breathe", "focus"];
const TS = {
  click: { t: "Clicker", bar: [["Look", "#clk-skins"], ["Sound", "#clk-board"]], x: [["Button look", "#clk-skins"], ["Soundboard", "#clk-board"], ["Stats and feel", "#clk-panel"]], how: "Press and hold the big button. It clicks down, then up when you let go. Every press counts toward today's total. To change the button's look or sound, tap Look or Sound at the bottom of the screen. More settings are in Menu at the bottom right." },
  spin: { t: "Spinner", bar: [["Spinner look", "#sp-skins"]], x: [["Spinner look", "#sp-skins"]], set: ["#sp-stage > .dt-ck"], how: "Flick the spinner with a finger to spin it. Tap the middle to stop it. It clicks as it turns. To pick a different spinner, tap Spinner look at the bottom of the screen." },
  game: { t: "Tap game", go: "#tg-go", set: ["#tg-stage .tg-foot .chips", "#tg-snd-o"], setH: "Round", how: "Press Start, then tap the dot as it moves. Misses don't count against you. To pick 30 seconds or No timer, or change the hit sound, tap Menu at the bottom right. With the Notes hit sound, each hit plays a slightly higher note." },
  breathe: { t: "Breathe", go: "#br-go", set: ["#br-stage .t2-opts"], how: "Press Start and follow the dot around the box: in, hold, out, hold. With Breath sounds on, you hear an inhale on the in-count, an exhale on the out-count, and a soft tap at each hold, so you can do it with your eyes closed. To change the count, how long it runs, the breath sounds, or the music, tap Menu at the bottom right. If you get light-headed, stop and breathe normally. Not medical advice." },
  focus: { t: "Focus", go: "#fo-go", set: ["#fo-len"], setH: "How long", how: "Press Start and follow the light with your eyes. When it turns gold, tap it. Missing one is fine. To pick how long it runs, tap Menu at the bottom right." },
};
const TS_OPEN = { "#clk-skins": () => { if ($("#clk-skins").hidden) $("#clk-look").click(); }, "#clk-board": () => clkBoardOpen(true), "#clk-panel": () => { $("#clk-panel").hidden = false; }, "#sp-skins": () => { if ($("#sp-skins").hidden) $("#sp-skin-b").click(); } };
const TS_PANELS = ["#clk-skins", "#clk-board", "#clk-panel", "#sp-skins", "#ts-how"];
let tsBuilt = false;
function tsBuild() {
  if (tsBuilt) return; tsBuilt = true;
  const body = $("#ts-body"); ["#clk-skins", "#clk-board", "#clk-panel"].forEach((q) => body.append($(q)));
  body.append($("#sp-skins"));
  $("#ts-hud").append($(".clk-today"));
  for (const m of TS_MODES) {
    const c = TS[m], bar = document.createElement("span"), set = document.createElement("div");
    bar.className = "ts-grp"; bar.dataset.tsm = m; set.className = "ts-grp"; set.dataset.tsm = m;
    (c.bar || []).forEach(([t, q]) => bar.insertAdjacentHTML("beforeend", `<button type="button" class="btn ghost bwg-big" data-tsp="${q}">${t}</button>`));
    if (c.go) { const g = $(c.go); g.className = "btn ghost bwg-big ts-go"; bar.append(g); }
    if (c.setH) set.insertAdjacentHTML("beforeend", `<p class="bwg-h ts-sh">${c.setH}</p>`);
    (c.set || []).forEach((q) => { const n = $(q); if (n) set.append(n); });
    $("#ts-slot").append(bar); $("#ts-set").append(set);
  }
  $("#ts-toys").innerHTML = [["wrap", "Bubble wrap"], ...BWG_TOYS].map(([k, t]) => `<button type="button" class="btn ghost bwg-tile" data-bwg-toy="${k}">${t}</button>`).join("") + `<button type="button" class="btn ghost bwg-tile g-wide" data-go-toys>All fidget toys</button>`;
  $("#clk").addEventListener("click", (e) => { const b = e.target.closest("[data-tsp]"); if (b) tsPanel(b.dataset.tsp, b.textContent.trim()); });
  $("#ts-menu").onclick = () => $("#ts-sheet").hidden ? tsSheet(true) : tsSheet(false);
  $("#ts-back").onclick = () => tsSheet(false);
  $("#ts-up").onclick = () => tsSheet(true);
  $("#clk").addEventListener("click", (e) => { if (e.target.closest("[data-ts-link]")) toyCopy(S.clk.mode || "click"); });
  $("#ts-help").onclick = () => tsPanel("#ts-how", "How to use");
  $("#clk").addEventListener("cancel", (e) => { if (!$("#ts-sheet").hidden) { e.preventDefault(); tsSheet(false); } });
}
function tsSheet(on) { // on: show the tile list; false: back to the toy
  const sh = $("#ts-sheet"); TS_PANELS.forEach((q) => $(q).hidden = true);
  $("#clk-look").setAttribute("aria-expanded", "false"); $("#clk-sb").setAttribute("aria-expanded", "false"); $("#sp-skin-b")?.setAttribute("aria-expanded", "false");
  sh.hidden = !on; $("#ts-tiles").hidden = false; $("#ts-up").hidden = true; $("#ts-sh-t").textContent = "Menu"; $("#ts-menu").setAttribute("aria-expanded", String(on));
  if (on) { $("#ts-body").scrollTop = 0; $("#ts-back").focus(); } else if ($("#clk").open) $("#ts-ttl").focus({ preventScroll: true });
}
function tsPanel(q, title) {
  tsSheet(true); $("#ts-tiles").hidden = true; $("#ts-up").hidden = false; $("#ts-sh-t").textContent = title;
  if (q === "#ts-how") $("#ts-how").innerHTML = `<p>${TS[S.clk.mode]?.how || ""}</p>`;
  (TS_OPEN[q] || (() => { $(q).hidden = false; }))(); $(q).hidden = false; $("#ts-body").scrollTop = 0; $("#ts-up").focus();
}
function tsSync(m) {
  tsBuild(); const on = TS_MODES.includes(m), d = $("#clk"); d.classList.toggle("tsh", on);
  if (!$("#ts-sheet").hidden) tsSheet(false);
  if (!on) return;
  const c = TS[m]; $("#ts-ttl").textContent = c.t;
  $$("#ts-slot .ts-grp, #ts-set .ts-grp").forEach((g) => g.hidden = g.dataset.tsm !== m);
  $("#ts-x").innerHTML = (c.x || []).map(([t, q]) => `<button type="button" class="btn ghost bwg-tile" data-tsp="${q}">${t}</button>`).join("") + `<button type="button" class="btn ghost bwg-tile" data-tsp="#ts-how">How to use</button><button type="button" class="btn ghost bwg-tile" data-ts-link>Copy link to this toy</button>`;
  $$("#ts-toys [data-bwg-toy]").forEach((b) => b.hidden = b.dataset.bwgToy === m);
  const snd = $(".t2-snd"); if (snd && snd.parentElement.id !== "g-snd-slot") $("#ts-snd").append(snd);
  $("#ts-snd").hidden = $("#ts-snd-h").hidden = !snd || snd.hidden || snd.parentElement.id !== "ts-snd";
}
const GOB = window.NMGob();
const BW_SZ = [["n", "Normal", 6, 48], ["b", "Big", 5, 35], ["h", "Huge", 4, 24]]; // v126: fewer, bigger bubbles for tired hands
const bwSz = () => BW_SZ.find((x) => x[0] === (S.clk.bwz || "n")) || BW_SZ[0];
window.NMVisitors?.(GOB, () => S.clk.gob?.hol !== false);
window.NMWing?.(GOB);
window.NMWings2?.(GOB);
window.NMWings3?.(GOB);
let bwGob = {};
const CR = window.NMCrawl({ petPop: (el) => { if (typeof PET !== "undefined" && PET && PET.pop) PET.pop(el); }, petVisit: (r, mx) => (typeof PET !== "undefined" && PET && PET.crawlVisit ? PET.crawlVisit(r, mx) : ""), lay: () => bwgLay(), S: () => S, save: () => save(), esc, $, $$, GOB, audio: () => clkAudio(), sheet: () => bwSheet(), left: () => bwLeft(), done: (ms) => bwDone(ms), popAt: (b, from) => bwPop(b, from), auto: () => bwAutoIv > 0, autoOff: () => { S.clk.bwa = "off"; save(); bwAutoSync(); } });
if (/[?&]qa\b/.test(location.search)) { window.__wx = () => CR.wxQa?.(); window.__wxF = (v, f) => CR.wxForce?.(v, f); }
const gobSt = () => (S.clk.gob ??= { odds: "rare", n: {} });
function bwSheet() {
  const [, , BW_C, BW_N] = bwSz(); $("#bw-grid").style.gridTemplateColumns = `repeat(${BW_C}, 1fr)`; $("#bw-grid").dataset.cols = BW_C;
  $("#bw-grid").innerHTML = Array.from({ length: BW_N }, (_, i) => `<button type="button" class="bw-b" data-bw="${i}" aria-label="Bubble"></button>`).join("");
  // Hide goblins. Rare: usually 1 to 3 a sheet. Lots: a small infestation.
  CR.reset(); if (CR.on()) { bwGob = CR.spawn(BW_N, gobSt().odds); bwLeft(); CR.hud(); return; }
  bwGob = {}; const o = gobSt().odds, n = o === "off" ? 0 : o === "lots" ? 5 + Math.floor(Math.random() * 4) : Math.floor(Math.random() * 3) + (Math.random() < 0.7 ? 1 : 0);
  while (Object.keys(bwGob).length < n) bwGob[Math.floor(Math.random() * BW_N)] = GOB.pick();
  bwLeft();
}
function gobCount() { return Object.values(gobSt().n).reduce((a, b) => a + b, 0); }
function gobBtn() { const b = $("#bw-gob"); if (b) b.textContent = `Goblins found: ${gobCount()}`; }
function gobLog() {
  const box = $("#bw-log"), G = gobSt(), ch = (v, l) => `<button type="button" role="radio" aria-checked="${G.odds === v}" data-godds="${v}">${l}</button>`;
  box.innerHTML = `<div class="fld"><span>Goblins</span><div class="chips" role="radiogroup" aria-label="Goblin odds">${ch("rare", "Now and then")}${ch("lots", "Infested")}${ch("off", "Off")}</div></div>
    <p class="clk-note">Some bubbles have a goblin inside. Pop one and it screams and splats goo. It's harmless, they respawn. Turn them off if a surprise scream is too much today.</p>
    ${gobHol(G)}
    <ul class="gob-log">${GOB.TYPES.map(([k, nm, , goo, blurb]) => { const c = G.n[k] || 0; return c ? `<li style="--goo:${goo}"><span class="gob-mini">${GOB.face(k)}</span><span><b>${esc(nm)}</b> <span class="muted sm">x${esc(c)}</span><br><span class="sm">${esc(blurb)}</span></span></li>` : `<li class="gob-un"><span class="gob-mini">?</span><span><b>???</b><br><span class="muted sm">Not found yet. Keep popping.</span></span></li>`; }).join("")}</ul>`;
  $$("[data-godds]", box).forEach((b) => b.onclick = () => { G.odds = b.dataset.godds; save(); gobLog(); bwSheet(); });
  $$("[data-ghol]", box).forEach((b) => b.onclick = () => { G.hol = b.dataset.ghol === "on"; save(); gobLog(); bwSheet(); });
}
// Holiday visitors: on/off chips, who's visiting now, and the ones found so far.
function gobHol(G) {
  if (!GOB.VIS) return "";
  const s = GOB.season(), on = G.hol !== false, ch = (v, l) => `<button type="button" role="radio" aria-checked="${on === (v === "on")}" data-ghol="${v}">${l}</button>`;
  const row = (v) => { const c = G.n[v[0]] || 0; return c ? `<li style="--goo:${v[3]}"><span class="gob-mini">${GOB.face(v[0])}</span><span><b>${esc(v[1])}</b> <span class="muted sm">x${esc(c)} · ${esc(GOB.SEASON_NAMES[v[6]])}</span><br><span class="sm">${esc(v[4])}</span></span></li>` : `<li class="gob-un"><span class="gob-mini">?</span><span><b>???</b><br><span class="muted sm">Visiting for ${esc(GOB.SEASON_NAMES[v[6]])}. Keep popping.</span></span></li>`; };
  const L = GOB.VIS.filter((v) => v[5] > 0 && (G.n[v[0]] || (s && v[6] === s.k)));
  const rest = GOB.VIS.filter((v) => v[5] > 0).length - L.length;
  return `<div class="fld"><span>Holiday visitors</span><div class="chips" role="radiogroup" aria-label="Holiday visitors">${ch("on", "On")}${ch("off", "Off")}</div></div>
    <p class="clk-note">${s ? `Visiting now for ${esc(s.name)}.${on ? "" : " They're switched off."}` : "Nobody's visiting right now. They show up around holidays: ghosts and skeletons for Halloween, angry turkeys for Thanksgiving, Krampus and his minions for Christmas, and more."}</p>
    ${L.length ? `<ul class="gob-log">${L.map(row).join("")}</ul>` : ""}${rest > 0 ? `<p class="sm muted">${rest} more visit at other holidays.</p>` : ""}<h3 class="cr-h">Goblins</h3>`;
}
const GOB_SAY = { grum: ["Grumbleguts is NOT pleased.", "Grumbleguts was eating. Was.", "A Grumbleguts. Damp and furious."], shriek: ["Shriekwick says hi. Loudly.", "That was a Shriekwick. Your ears know.", "Shriekwick! Rude, honestly."], squib: ["A Squibble. Eep eep eep.", "Tiny Squibble, huge opinions.", "Squibble evicted. It'll be back."], bog: ["Bogroot gargles in protest.", "A Bogroot. Smells like a pond.", "Bogroot! Mind the splash."], nan: ["Nan Snorkel was NAPPING.", "Nan Snorkel would like a word.", "You woke Nan Snorkel. Bold."], glitch: ["Glitchling.exe has stopped working.", "A Glitchling. Hear that dial-up?", "Glitchling! Rewind the tape."], gold: ["A Gilded Gubbin. That's the rare one.", "GOLD goblin. Make a wish, maybe.", "Gilded Gubbin! Shiny and shrieking."] };
function gobPop(b, k) {
  const t = GOB.by[k], G = gobSt(), first = !G.n[k]; G.n[k] = (G.n[k] || 0) + 1; save();
  b.classList.add("gob"); b.style.setProperty("--goo", t[3]); b.setAttribute("aria-label", `Popped bubble. A ${t[1]} jumped out.`);
  const drops = Array.from({ length: 9 }, () => { const a = Math.random() * Math.PI * 2, d = 30 + Math.random() * 40; return `<i style="--dx:${Math.round(Math.cos(a) * d)}px;--dy:${Math.round(Math.sin(a) * d)}px;--s:${(0.6 + Math.random() * 0.8).toFixed(2)}"></i>`; }).join("");
  b.insertAdjacentHTML("beforeend", `<span class="gb-splat"></span><span class="gb-drops">${drops}</span><span class="gb-face">${GOB.face(k)}</span>`);
  setTimeout(() => { b.querySelector(".gb-face")?.remove(); b.querySelector(".gb-drops")?.remove(); }, 1500);
  if (S.clk.snd !== "off" && G.odds !== "off" && !(bwAutoNow && S.clk.bwas === "off")) { const ac = clkAudio(); if (ac) GOB.scream(ac, k, S.clk.vol * (bwAutoNow ? 0.4 : 1)); }
  if (S.clk.buzz && navigator.vibrate && !bwAutoNow) navigator.vibrate([40, 50, 90]);
  const say = GOB_SAY[k] || t[7] || [t[1] + "!"]; $("#bw-say").textContent = (first ? (GOB.isVis?.(k) ? "New visitor! " : "New goblin! ") : "") + say[Math.floor(Math.random() * say.length)];
  gobBtn(); if (!$("#bw-log").hidden) gobLog();
}
function bwLeft() { const n = $$("#bw-grid .bw-b:not(.pp)").length; $("#bw-left").textContent = n ? `${n} left` : "All popped."; return n; }
/* Auto-pop (v109): the sheet pops itself at an easy pace for low-energy days. Pauses when the screen is off,
   the app is in the background, a panel is open, or a stairwell story is waiting. Goblins don't swing at auto pops,
   and auto pops don't count toward today's clicks. Nothing happens while the app is closed. */
const BW_AUTO = [["off", "Off", 0], ["slow", "Slow", 1600], ["steady", "Steady", 800]];
let bwAutoIv = 0, bwAutoNow = false;
const bwAutoK = () => (BW_AUTO.some((x) => x[0] === S.clk.bwa) ? S.clk.bwa : "off");
function bwAutoStop() { clearInterval(bwAutoIv); bwAutoIv = 0; }
function bwAutoBtn() { const b = $("#bw-auto"); if (!b) return; const k = bwAutoK(); b.innerHTML = `<span class="bwg-ak">Auto-pop<span class="bwg-c">:</span></span> <b>${BW_AUTO.find((x) => x[0] === k)[1]}</b>`; b.setAttribute("aria-pressed", String(k !== "off")); }
function bwAutoSync() {
  bwAutoStop(); bwAutoBtn(); const k = bwAutoK(); if (k === "off") return;
  bwAutoIv = setInterval(bwAutoTick, BW_AUTO.find((x) => x[0] === k)[2]);
}
function bwAutoTick() {
  if (!$("#clk")?.open || $("#bw-stage").hidden) return bwAutoStop();
  if (document.hidden || !$("#cr-ev").hidden || !$("#bwg-sheet").hidden || ["bw-log", "bw-snd", "cr-bty", "cr-bag", "cr-shop", "cr-ach", "cr-pr"].some((id) => !$("#" + id).hidden)) return;
  const n = $$("#bw-grid .bw-b:not(.pp)"), foe = $("#bw-grid .bw-b.foe");
  const b = n.length ? n[Math.floor(Math.random() * n.length)] : foe; if (!b) return;
  bwAutoNow = true; try { bwPop(b, "auto"); } finally { bwAutoNow = false; }
}
function bwAutoHint() {
  if (bwAutoK() !== "off" || (S.ctx?.energy || 2) !== 1) return;
  $("#bw-say").textContent = "Low-energy day? Tap Auto-pop and let the sheet pop itself. Join in whenever you feel like it.";
}
let bwT = 0;
function bwDone(ms) { clearTimeout(bwT); bwT = setTimeout(() => { if (CR.on()) CR.cleared(); bwSheet(); }, ms); }
function bwPop(b, from) {
  if (!b) return;
  if (b.classList.contains("foe")) { if (from === "auto") { if (S.clk.bwas !== "off") bwPopSound(); CR.tap(b, "auto"); return; } bwPopSound(); clkBuzz(true); setTimeout(() => clkBuzz(false), 30); clkCount(); $("#clk-n").textContent = clkToday().toLocaleString(); CR.tap(b); return; }
  if (b.classList.contains("pp")) return;
  b.classList.add("pp"); b.setAttribute("aria-label", "Popped bubble");
  if (from === "auto") { if (S.clk.bwas !== "off") bwPopSound(); }
  else { bwPopSound(); clkBuzz(true); setTimeout(() => clkBuzz(false), 30); clkCount(); $("#clk-n").textContent = clkToday().toLocaleString(); }
  const gk = bwGob[b.dataset.bw];
  if (CR.on()) { if (gk) { delete bwGob[b.dataset.bw]; CR.reveal(b, gk, gobPop, from); } else CR.onPop(b, from); if (!bwLeft() && !CR.busy()) bwDone(900); return; }
  if (gk) { delete bwGob[b.dataset.bw]; gobPop(b, gk); }
  if (!bwLeft()) bwDone(gk ? 1600 : 700);
}
let tg = { on: false, score: 0, end: 0, iv: 0, mode: 30 };
function tgPaint() {
  S.clk.tgm ??= 30; tg.mode = S.clk.tgm;
  $$("#tg-stage [data-tgm]").forEach((b) => b.setAttribute("aria-checked", String(+b.dataset.tgm === tg.mode)));
  $("#tg-best").textContent = (S.clk.best || 0).toLocaleString();
  $("#tg-tl").textContent = tg.mode ? "seconds" : "no timer"; if (!tg.on) $("#tg-time").textContent = tg.mode ? tg.mode : "–";
  $("#tg-score").textContent = tg.score;
  $("#tg-go").textContent = tg.on ? "Stop" : "Start";
  if (!tg.on && !$("#tg-msg").textContent) $("#tg-msg").textContent = "Tap the dot as it moves. Misses don't count against you.";
}
function tgMove() {
  const f = $("#tg-field"), d = $("#tg-dot"), W = f.clientWidth, H = f.clientHeight, s = d.offsetWidth || 72;
  d.style.left = Math.round(Math.random() * Math.max(0, W - s)) + "px"; d.style.top = Math.round(Math.random() * Math.max(0, H - s)) + "px";
}
function tgStart() {
  tg = { ...tg, on: true, score: 0, end: tg.mode ? Date.now() + tg.mode * 1000 : 0 };
  $("#tg-msg").textContent = ""; $("#tg-dot").hidden = false; tgMove(); tgPaint();
  clearInterval(tg.iv); tg.iv = setInterval(() => { if (!tg.end) return; const left = Math.max(0, Math.ceil((tg.end - Date.now()) / 1000)); $("#tg-time").textContent = left; if (left <= 0) tgStop(); }, 200);
}
function tgStop(quiet) {
  clearInterval(tg.iv); const was = tg.on; tg.on = false; const d = $("#tg-dot"); if (d) d.hidden = true;
  if (was && !quiet) { const best = S.clk.best || 0, nb = tg.score > best && tg.mode; if (nb) { S.clk.best = tg.score; save(); }
    $("#tg-msg").textContent = tg.mode ? (nb ? `New best: ${tg.score}.` : `${tg.score} hits. Best is ${best}.`) : `${tg.score} hits.`; }
  if ($("#tg-stage") && !$("#tg-stage").hidden) tgPaint();
}
// v165: the Tap game has its own hit sounds, separate from the Clicker. Volume is shared.
const TG_SND = [["ding", "Ding"], ["notes", "Notes"], ["wood", "Wood block"], ["boop", "Boop"], ["drum", "Drum"], ["clicker", "Clicker sound"], ["off", "Off"]];
const TG_SCALE = [392, 440, 523.25, 587.33, 659.25, 783.99, 880, 1046.5];
function tgSound(force) {
  const k = force || S.clk.tgs || "ding"; if (k === "off") return;
  if (k === "clicker") { clkSound(true); setTimeout(() => clkSound(false), 60); return; }
  const ac = clkAudio(); if (!ac) return;
  const t = ac.currentTime + 0.002, out = ac.createGain(); out.gain.value = Math.max(0, Math.min(1, S.clk.vol)) * 0.55; out.connect(ac.destination);
  const osc = (type, f0, f1, at, len, peak) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t + at); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + at + len * 0.6); g.gain.setValueAtTime(0.0001, t + at); g.gain.exponentialRampToValueAtTime(peak, t + at + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + at + len); o.connect(g).connect(out); o.start(t + at); o.stop(t + at + len + 0.02); };
  if (k === "ding") { osc("sine", 1318.5, 1318.5, 0, 0.5, 0.5); osc("sine", 2637, 2637, 0, 0.18, 0.12); osc("sine", 3950, 3950, 0, 0.08, 0.05); }
  else if (k === "notes") { const f = TG_SCALE[(Math.max(1, tg.score) - 1) % TG_SCALE.length]; osc("triangle", f, f, 0, 0.32, 0.55); osc("sine", f * 2, f * 2, 0, 0.14, 0.12); }
  else if (k === "wood") { osc("triangle", 1100, 900, 0, 0.07, 0.7); osc("sine", 640, 600, 0, 0.05, 0.4); const n = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = clkNoise; fl.type = "bandpass"; fl.frequency.value = 2500; fl.Q.value = 2; g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.015); n.connect(fl).connect(g).connect(out); n.start(t); n.stop(t + 0.04); }
  else if (k === "boop") { osc("sine", 300, 620, 0, 0.12, 0.7); }
  else if (k === "drum") { osc("sine", 180, 55, 0, 0.22, 0.95); const n = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = clkNoise; fl.type = "lowpass"; fl.frequency.value = 1200; g.gain.setValueAtTime(0.4, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.03); n.connect(fl).connect(g).connect(out); n.start(t); n.stop(t + 0.05); }
}
function tgSndPaint() { const b = $("#tg-snd"); if (!b) return; const cur = S.clk.tgs || "ding"; b.innerHTML = TG_SND.map(([k, l]) => `<button type="button" role="radio" aria-checked="${k === cur}" data-tgs="${k}">${l}</button>`).join(""); }
function tgHit(e) {
  e.preventDefault(); if (!tg.on) return;
  tg.score++; $("#tg-score").textContent = tg.score;
  tgSound(); clkBuzz(true); setTimeout(() => clkBuzz(false), 30); clkCount(); $("#clk-n").textContent = clkToday().toLocaleString();
  tgMove();
}
/* v125: Bubble wrap game mode. The play area is a fixed, full-screen frame that never scrolls.
   Big bottom bar (Auto-pop, Bag, Shop, Menu). Everything else lives in a Menu sheet with its own scroll. */
let bwgMenu = false;
const BWG_P = [["cr-bty", "Bounty board"], ["cr-bag", "Bag"], ["cr-shop", "Shop"], ["cr-ach", "Achievements"], ["cr-pr", "New dungeon"], ["bw-log", "Goblins found"], ["bw-snd", "Pop sound"], ["bwg-how", "How to play"], ["bw-cal", "Events calendar"], ["bw-mus", "Music"]];
const BWG_TOYS = [["click", "Clicker"], ["spin", "Spinner"], ["game", "Tap game"], ["breathe", "Breathe"], ["focus", "Focus"], ["garden", "Rock garden"]];
function bwgLay() {
  const h = $("#cr-hud"), slot = $("#bwg-slot"), grp = $("#bwg-crawl"); if (!h || !slot) return;
  const btns = $(".cr-btns", h);
  if (btns) { // HUD buttons move out of the play area: Bag + Shop to the bottom bar, the rest into the Menu
    slot.innerHTML = ""; grp.innerHTML = "";
    [...btns.children].forEach((b) => { b.classList.remove("sm"); const k = b.dataset.cr; if (k === "bag" || k === "shop") { b.classList.add("bwg-big"); slot.append(b); } else { b.classList.add("bwg-tile"); grp.append(b); } });
    btns.remove();
  } else if (!$(".cr-stats", h)) { slot.innerHTML = ""; grp.innerHTML = ""; }
  const on = !!$(".cr-stats", h), open = BWG_P.find(([id]) => $("#" + id) && !$("#" + id).hidden), show = bwgMenu || !!open;
  $("#bwg-sheet").hidden = !show; $("#bwg-tiles").hidden = !!open; $("#bwg-up").hidden = !open; $("#cr-back").hidden = !show;
  $("#bwg-sh-t").textContent = open ? open[1] : "Menu";
  $("#bwg-menu").setAttribute("aria-expanded", String(show));
  $("#bwg-menu").classList.toggle("dot", !!$(".btn.primary", grp));
  $("#bwg-ttl").textContent = on ? "Bubble Crawl" : "Bubble wrap";
  const bn = $(".cr-ban", h), f = $("#bwg-frame");
  f.classList.toggle("boss", !!bn?.classList.contains("boss")); f.classList.toggle("wing", !!bn?.classList.contains("wing"));
  bwgSwipeBtn(); requestAnimationFrame(bwgFit);
}
function bwgFit() { // size the sheet to the space left, so all 48 bubbles show at once
  const p = $("#bwg-play"), g = $("#bw-grid"); if (!p || !g || $("#bw-stage").hidden) return;
  const n = g.childElementCount || 48, cols = +g.dataset.cols || 6, rows = Math.ceil(n / cols), gap = 6, pad = 20, cap = ($(".bwg-cap", p)?.offsetHeight || 18) + 4;
  const w = p.clientWidth - 16, hh = p.clientHeight - 16 - cap; if (w <= 0 || hh <= 0) return;
  const cell = Math.max(16, Math.min((w - pad - gap * (cols - 1)) / cols, (hh - pad - gap * (rows - 1)) / rows));
  g.style.width = Math.floor(cell * cols + gap * (cols - 1) + pad) + "px";
}
function bwgSwipeBtn() { const z = $("#bwg-size"); if (z) z.textContent = "Bubble size: " + bwSz()[1]; const b = $("#bwg-swipe"); if (!b) return; const on = S.clk.bwsw !== false; b.textContent = "Swipe to pop: " + (on ? "On" : "Off"); b.setAttribute("aria-pressed", String(on)); }
function bwgHow() {
  return `<p>Tap a bubble to pop it. Slide a finger across to pop a row (if sliding pops bubbles by accident, open Menu and turn off Swipe to pop). Pop the whole sheet and a new one comes.</p>
  <h3>Bubble Crawl</h3>
  <ul class="bwg-leg">
    <li><b>Goblin</b> Hides under a bubble. Keep tapping it to beat it. It drops gold.</li>
    <li><b>Bounties</b> Menu, then Bounties. Three small jobs for extra gold. No timers. Swap any you don't like.</li>
    <li><b>Mastery</b> Beat one kind of goblin 10, 50, 250 times for +5% damage against it per rank.</li>
    <li><b>Auto helpers</b> Auto-buy and Auto-snack start off. If either is on, a strip above the bubbles says so, with a Turn off button.</li>
    <li><b>Health</b> Goblins hit back when Fight back is on (Bag). At 0 you get knocked out and start the floor over.</li>
    <li><b>Snack</b> The button next to Health. Heals half. 2 per floor. Eating is free time: goblins wait.</li>
    <li><b>Weak spot</b> A glowing goblin. Its guard is down for 3 pops: tap that goblin for triple damage.</li>
    <li><b>Wisp</b> A glowing blue bubble. Tap it, it hops. Follow it 5 times for a prize. It waits forever.</li>
    <li><b>Focus</b> Each bubble you pop yourself adds 1, up to 50. At 25: +25% damage and gold. At 50: +50%. It counts pops, never time.</li>
    <li><b>Floors</b> Clear a sheet to go down a floor. Every 10th floor has a boss.</li>
    <li><b>Bag</b> Weapons, treasures, and settings: Fight back, Auto-snack, warnings.</li>
    <li><b>Shop</b> Spend gold on weapons, armor, and upgrades.</li>
    <li><b>Auto-pop</b> Pops for you. Lets Focus drift down. Pauses while the Menu is open.</li>
  </ul>
  <p class="muted sm">Plain bubble wrap: open the Menu and pick Just pop. Want the goblins back: Play Bubble Crawl.</p>`;
}
/* v128: Events calendar. What's on now and what's coming, from the same dates the visitors use. */
const evDay = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const evIn = (d) => Math.round((evDay(d) - evDay(new Date())) / 864e5);
function evRange(a, b) {
  const f = (d, o) => d.toLocaleDateString(undefined, o);
  if (evDay(a).getTime() === evDay(b).getTime()) return f(a, { month: "short", day: "numeric" });
  return a.getMonth() === b.getMonth() ? `${f(a, { month: "short", day: "numeric" })}–${b.getDate()}` : `${f(a, { month: "short", day: "numeric" })} – ${f(b, { month: "short", day: "numeric" })}`;
}
function evWhen(e) {
  if (e.now) { const n = evIn(e.b); return n <= 0 ? "On now · last day today" : n === 1 ? "On now · ends tomorrow" : `On now · ${n} more days`; }
  const n = evIn(e.a); return n === 1 ? "Starts tomorrow" : n < 8 ? `Starts in ${n} days` : n < 60 ? `In ${Math.round(n / 7)} weeks` : `In about ${Math.round(n / 30)} months`;
}
function calBtn() {
  const b = $("#bw-calb"); if (!b || !GOB.schedule) return; const L = GOB.schedule(new Date(), 366), now = L.find((e) => e.now), nx = L.find((e) => !e.now);
  b.innerHTML = `Events calendar<br><span class="g-sub">${now ? esc(now.name) + " now" : nx ? `Next: ${esc(nx.name)}, ${evIn(nx.a) === 1 ? "tomorrow" : "in " + evIn(nx.a) + " days"}` : ""}</span>`;
}
function evHello() { // once a day, a quiet line when a holiday is on
  if (!GOB.schedule || gobSt().hol === false) return; const e = GOB.schedule(new Date(), 1).find((x) => x.now), d = isoOff(0); if (!e || S.clk.evd === d) return;
  S.clk.evd = d; save(); const n = evIn(e.b); $("#bw-say").textContent = `${e.name} visitors are around ${n <= 0 ? "today only" : n === 1 ? "until tomorrow" : "until " + e.b.toLocaleDateString(undefined, { month: "short", day: "numeric" })}. Menu, then Events calendar, shows what's next.`;
}
// v167: a one-time intro card the first time you play during each holiday event. Seen once per event per year.
// Re-read any time from Events calendar. Follows the Holiday visitors switch.
const evKey = (e) => e.k + "-" + e.a.toLocaleDateString("en-CA");
function evCardHtml(e) {
  const G = gobSt(), r = CR.st?.() || {}, crawl = !!r.on, V = GOB.VIS.filter((v) => v[6] === e.k && v[5] > 0), pic = r.pic !== false;
  const W = (GOB.WINGS2?.W || []).find((w) => w.season === e.k), halo = e.k === "halloween";
  const img = !pic ? "" : W ? `img/${W.door[2]}.webp` : halo ? "img/sc-haunt.webp" : "";
  const n = evIn(e.b), until = n <= 0 ? "Today is the last day." : `Around until ${e.b.toLocaleDateString(undefined, { month: "short", day: "numeric" })}${n === 1 ? " (tomorrow)" : `, ${n} more days`}.`;
  const li = [];
  if (V.length) li.push(`<li><b>${V.length} holiday visitors</b> mix in with the goblins. About 3 in 4 goblins you find will be visitors.<span class="cal-faces hc-faces">${V.map((v) => `<span class="gob-mini${G.n[v[0]] ? "" : " q"}">${G.n[v[0]] ? GOB.face(v[0]) : "?"}</span>`).join("")}</span><span class="sm muted">Faces show once you've met them.</span></li>`);
  if (crawl) {
    li.push(`<li><b>Holiday boss:</b> ${esc(e.boss[1])} takes over boss floors${e.alt ? ` ending in 10, 30, 50. ${esc(e.alt[1])} takes 20, 40, 60` : " ending in 0"}. Beat it for a trophy.</li>`);
    if (W) li.push(`<li><b>Holiday wing:</b> the ${esc(W.door[0].toLowerCase())} can show up between floors. Inside is the ${esc(W.name)}, with its own creatures and a boss, ${esc(W.boss[1])}.</li>`);
    if (halo) li.push(`<li><b>Haunted Wing:</b> the haunted stairway shows up more often during Halloween.</li>`);
    li.push(`<li><b>Stories:</b> Bramble, a goblin historian, may stop you on the stairs to tell this holiday's tale.</li>`);
  } else li.push(`<li>Turn on <b>Bubble Crawl</b> for a holiday boss${W ? ", a holiday wing" : ""} and stories on the stairs.</li>`);
  li.push(`<li>Nothing here is timed. You can't miss anything for good, and it all comes back next year.</li>`);
  return `<div class="hc-card" role="dialog" aria-modal="true" aria-labelledby="hc-t">${img ? `<img class="hc-art" src="${img}" alt="" decoding="async">` : `<div class="hc-boss">${GOB.face(e.boss[2])}</div>`}
    <p class="cr-ev-k">Holiday event</p><h3 id="hc-t">${esc(e.name)} is here</h3><p class="sm">${esc(until)}</p><ul class="hc-l">${li.join("")}</ul>
    <div class="hc-b"><button type="button" class="btn primary" data-hc="ok">Got it</button><button type="button" class="btn ghost" data-hc="cal">Events calendar</button></div>
    <p class="sm muted">Holiday visitors can be turned off in Events calendar. You can reread this card there too.</p></div>`;
}
function evIntro(force) {
  $("#hc-wrap")?.remove();
  if (!GOB.schedule || (!force && gobSt().hol === false)) return false;
  const G = gobSt(); G.intro ||= {};
  const e = force || GOB.schedule(new Date(), 1).find((x) => x.now && !G.intro[evKey(x)]); if (!e) return false; const k = evKey(e); // overlapping holidays: next unseen one, one card per visit
  const w = document.createElement("div"); w.id = "hc-wrap"; w.className = "hc-wrap"; w.innerHTML = evCardHtml(e); ($("#bw-stage") || $("#clk")).append(w);
  const done = (cal) => { G.intro[k] = Date.now(); save(); w.remove(); if (cal) $("#bw-calb")?.click(); else $("#bwg-ttl")?.focus({ preventScroll: true }); };
  w.querySelector('[data-hc="ok"]').onclick = () => done(false); w.querySelector('[data-hc="cal"]').onclick = () => done(true);
  w.addEventListener("keydown", (ev) => { if (ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); done(false); } });
  w.onclick = (ev) => { if (ev.target === w) done(false); };
  setTimeout(() => w.querySelector('[data-hc="ok"]')?.focus({ preventScroll: true }), 30);
  return true;
}
function bwCal() {
  if (!GOB.schedule) return "<p>No events found.</p>";
  const G = gobSt(), on = G.hol !== false, L = GOB.schedule(new Date(), 366), tro = (CR.st?.() || {}).tro || {};
  const vis = (k) => GOB.VIS.filter((v) => v[6] === k && v[5] > 0);
  const card = (e) => {
    const V = vis(e.k), met = V.filter((v) => G.n[v[0]]).length;
    const boss = (b) => { const c = tro["h_" + b[0]]; return `<span class="cal-row"><span class="gob-mini">${GOB.face(b[2])}</span><span><b>${esc(b[1])}</b><br><span class="muted sm">${c ? `Holiday boss · beaten ${esc(c)}x` : "Holiday boss · floors ending in 0"}</span></span></span>`; };
    return `<li class="cal-ev${e.now ? " now" : ""}"><div class="cal-d" aria-hidden="true"><span>${esc(e.a.toLocaleDateString(undefined, { month: "short" }))}</span><b>${e.a.getDate()}</b></div><div class="cal-b">
      <h4>${esc(e.name)}</h4><p class="cal-w"><b>${esc(evWhen(e))}</b><span class="muted">${esc(evRange(e.a, e.b))}</span></p>
      ${boss(e.boss)}${e.alt ? boss(e.alt) : ""}
      ${e.now ? `<button type="button" class="btn ghost sm cal-hc" data-cal-hc="${esc(e.k)}">Read the intro card</button>` : ""}
      ${V.length ? `<span class="cal-row"><span class="cal-faces">${V.map((v) => `<span class="gob-mini${G.n[v[0]] ? "" : " q"}">${G.n[v[0]] ? GOB.face(v[0]) : "?"}</span>`).join("")}</span></span><span class="muted sm">${met} of ${V.length} visitors met${e.now && on ? ". Pop away, they're around." : ""}</span>` : ""}
    </div></li>`;
  };
  const now = L.filter((e) => e.now), next = L.filter((e, i) => !e.now && !L.slice(0, i).some((x) => x.k === e.k));
  return `<p class="clk-note">Around each holiday, themed visitors mix in with the goblins, and in Bubble Crawl a holiday boss takes over floors ending in 0. Some holidays bring a story on the stairs too. Dates use your phone's calendar.</p>
    <button type="button" class="btn ghost bwg-tile g-wide" id="bw-cal-hol" aria-pressed="${on}">Holiday visitors: ${on ? "On" : "Off"}</button>
    <h3 class="cr-h">Happening now</h3>${now.length ? `<ul class="cal-list">${now.map(card).join("")}</ul>` : `<p class="sm">Nothing right now. Regular goblins only.${next[0] ? ` Next up: <b>${esc(next[0].name)}</b>, ${esc(evWhen(next[0]).toLowerCase())}.` : ""}</p>`}
    <h3 class="cr-h">Coming up</h3><ul class="cal-list">${next.map(card).join("")}</ul>`;
}
// v129: chiptunes. Off until you turn it on. Auto follows the floor, boss floors, the Haunted Wing, holidays, seasons and the time of day.
const BWM = window.NMChip ? window.NMChip(() => clkAudio(), () => S.clk.bwmv ?? 0.4, () => S.clk.bwmb || "soft") : null;
let bwmSig = "", bwmVT = 0;
const bwmNight = () => { const h = new Date().getHours(); return S.clk.bwmn !== "off" && (h >= 21 || h < 7); };
function bwmWant(any) {
  const m = S.clk.bwm || "off"; if (!BWM || m === "off") return null;
  const st = $("#bw-stage"); if (!any && (document.visibilityState === "hidden" || !st || st.hidden || !st.getClientRects().length)) return null;
  const night = bwmNight() ? 1 : 0;
  if (m !== "auto") return BWM.BY[m] ? { k: m, o: { boss: 0, night, shift: 0 } } : null;
  const hol = GOB.active?.(), H = hol && BWM.BY[hol.k] ? hol.k : null;
  if (CR.on()) { const r = CR.st();
    if (r.wg) { const wd = r.wg.id && GOB.WINGS2?.BY[r.wg.id], wk = wd && BWM.BY[wd.music] ? wd.music : "wing"; return { k: wk, o: { boss: r.wg.fl === 5 ? 1 : 0, night, shift: wd ? 2 : 0 } }; }
    const fl = r.fl, ai = Math.floor((fl - 1) / 10), inA = ((fl - 1) % 10) + 1, boss = fl % 10 === 0, area = BWM.TRACKS.filter((t) => t.g === "a")[ai % 10].k;
    return { k: H && (boss || inA >= 5) ? H : area, o: { boss: boss ? 1 : 0, night, shift: [0, 2, -2, 3, -3, 5][((r.pr || 0) + Math.floor(ai / 10)) % 6] } };
  }
  const mo = new Date().getMonth();
  return { k: H || (night ? "pop" : mo === 11 || mo < 2 ? "winter" : mo < 5 ? "spring" : mo < 8 ? "summer" : "fall"), o: { boss: 0, night, shift: 0 } };
}
const bwmName = (w) => w ? BWM.BY[w.k].n + (w.o.boss ? " (boss mix)" : "") + (w.o.night ? " · night" : "") : "";
function bwmTick() {
  if (!BWM) return; const w = bwmWant();
  if (!w) { if (BWM.now) BWM.stop(); if (bwmSig) { bwmSig = ""; bwmTile(); } return; }
  if (!clkAC || clkAC.state !== "running") { if (clkAC) clkAC.resume?.(); return; } // starts once a tap has woken the sound
  const sig = w.k + JSON.stringify(w.o); if (sig === bwmSig && BWM.now) return; bwmSig = sig; BWM.play(w.k, w.o); bwmTile();
  const n = $("#bw-mus-now"); if (n) n.textContent = bwmName(w);
}
function bwmTile() { const b = $("#bw-musb"); if (!b || !BWM) return; const m = S.clk.bwm || "off", w = bwmWant(true);
  b.innerHTML = `Music<br><span class="g-sub">${m === "off" ? "Off" : esc(bwmName(w)) || "On"}</span>`; }
function bwMus() {
  if (!BWM) return "<p>Music isn't available in this browser.</p>";
  const m = S.clk.bwm || "off", w = bwmWant(true), beat = S.clk.bwmb || "soft", v = Math.round((S.clk.bwmv ?? 0.4) * 100);
  const t = (attr, val, cur, label, sub) => `<button type="button" class="btn ghost bwg-tile" data-${attr}="${val}" aria-pressed="${cur === val}">${label}${sub ? `<br><span class="g-sub">${esc(sub)}</span>` : ""}</button>`;
  const G = [["a", "Dungeon areas"], ["s", "Special"], ["h", "Holidays"], ["w", "Seasons"]];
  return `<p class="clk-note">Chiptunes made live on your phone, nothing to download. On Auto, every dungeon area has its own song, boss floors get a boss mix, the Haunted Wing has a waltz, and holidays take over the back half of each area. Plain bubbles follow the season. After 9 pm it all slows down and goes soft.</p>
    <div class="bwg-grp">${t("bwm", "off", m, "Off")}${t("bwm", "auto", m, "Auto", "Follows the game")}</div>
    <p class="cal-w"><b>Now playing</b><span class="muted" id="bw-mus-now">${m === "off" ? "Nothing. Pick Auto or a song." : esc(bwmName(w))}</span></p>
    <label class="fld"><span>Music volume</span><input type="range" id="bw-mus-v" min="0" max="100" step="5" value="${v}" aria-label="Music volume"></label>
    <h3 class="cr-h">Beat</h3><div class="bwg-grp">${t("bwmb", "soft", beat, "Soft")}${t("bwmb", "on", beat, "Full")}${t("bwmb", "off", beat, "No drums")}</div>
    <h3 class="cr-h">Night</h3><div class="bwg-grp">${t("bwmn", "on", S.clk.bwmn === "off" ? "off" : "on", "Softer after 9 pm")}${t("bwmn", "off", S.clk.bwmn === "off" ? "off" : "on", "Same all day")}</div>
    <h3 class="cr-h">Jukebox</h3><p class="sm muted">Pick one to keep it playing. Auto puts it back to following the game.</p>
    ${G.map(([g, gl]) => `<h4 class="bwm-g">${gl}</h4><div class="bwg-grp">${BWM.TRACKS.filter((x) => x.g === g).map((x) => t("bwm", x.k, m, esc(x.n), x.b)).join("")}</div>`).join("")}`;
}
function bwgClose() { bwgMenu = false; $("#bwg-how").hidden = $("#bw-cal").hidden = $("#bw-mus").hidden = true; bwgLay(); $("#bwg-menu").focus(); }
function bwgBind() {
  $("#bwg-toys").innerHTML = BWG_TOYS.map(([k, t]) => `<button type="button" class="btn ghost bwg-tile" data-bwg-toy="${k}">${t}</button>`).join("") + `<button type="button" class="btn ghost bwg-tile" data-go-toys>All fidget toys</button>`;
  $("#clk").addEventListener("click", (e) => { const b = e.target.closest("[data-bwg-toy]"); if (!b) return; bwgMenu = false; CR.closeAll(); $("#bwg-how").hidden = $("#bw-cal").hidden = $("#bw-mus").hidden = true; clkMode(b.dataset.bwgToy); save(); });
  $("#bwg-menu").onclick = () => { if (!$("#bwg-sheet").hidden) return bwgClose(); calBtn(); bwgMenu = true; bwgLay(); $("#bwg-body").scrollTop = 0; $("#cr-back").focus(); };
  $("#cr-back").addEventListener("click", () => bwgClose());
  $("#bwg-up").onclick = () => { CR.closeAll(); $("#bwg-how").hidden = $("#bw-cal").hidden = $("#bw-mus").hidden = true; bwgMenu = true; bwgLay(); $("#bwg-body").scrollTop = 0; };
  $("#bw-calb").onclick = () => { CR.closeAll(); $("#bwg-how").hidden = $("#bw-mus").hidden = true; $("#bw-cal").innerHTML = bwCal(); $("#bw-cal").hidden = false; bwgLay(); $("#bwg-body").scrollTop = 0; $("#bwg-up").focus(); };
  $("#bw-cal").addEventListener("click", (e) => { const hc = e.target.closest("[data-cal-hc]"); if (hc) { const ev = GOB.schedule(new Date(), 1).find((x) => x.now && x.k === hc.dataset.calHc); if (ev) evIntro(ev); return; } if (!e.target.closest("#bw-cal-hol")) return; const G = gobSt(); G.hol = G.hol === false; save(); $("#bw-cal").innerHTML = bwCal(); calBtn(); });
  const how = () => { CR.closeAll(); $("#bw-cal").hidden = $("#bw-mus").hidden = true; $("#bwg-how").innerHTML = bwgHow(); $("#bwg-how").hidden = false; bwgLay(); $("#bwg-body").scrollTop = 0; $("#bwg-up").focus(); };
  $("#bwg-help").onclick = how; $("#bwg-help2").onclick = how;
  $("#bw-musb").onclick = () => { CR.closeAll(); $("#bwg-how").hidden = $("#bw-cal").hidden = true; clkAudio(); $("#bw-mus").innerHTML = bwMus(); $("#bw-mus").hidden = false; bwgLay(); $("#bwg-body").scrollTop = 0; $("#bwg-up").focus(); };
  $("#bw-mus").addEventListener("click", (e) => { const b = e.target.closest("[data-bwm],[data-bwmb],[data-bwmn]"); if (!b) return; clkAudio();
    if (b.dataset.bwm) S.clk.bwm = b.dataset.bwm; if (b.dataset.bwmb) S.clk.bwmb = b.dataset.bwmb; if (b.dataset.bwmn) S.clk.bwmn = b.dataset.bwmn;
    save(); bwmSig = ""; bwmTick(); const y = $("#bwg-body").scrollTop; $("#bw-mus").innerHTML = bwMus(); $("#bwg-body").scrollTop = y; });
  $("#bw-mus").addEventListener("input", (e) => { if (e.target.id !== "bw-mus-v") return; S.clk.bwmv = +e.target.value / 100; BWM?.setVol(); clearTimeout(bwmVT); bwmVT = setTimeout(save, 400); });
  setInterval(bwmTick, 800); bwmTile();
  if (/[?&]qa\b/.test(location.search)) window.__bwm = { BWM, want: bwmWant, CR, S: () => S, ac: () => clkAC, mode: clkMode };
  if (/[?&]qa\b/.test(location.search)) window.__box = { BOX, S: () => S, save, ac: () => clkAC, mode: clkMode, offer: boxOffer, snd: clkSound };
  $("#bwg-size").onclick = () => { const i = BW_SZ.findIndex((x) => x[0] === bwSz()[0]), z = BW_SZ[(i + 1) % BW_SZ.length]; S.clk.bwz = z[0]; save(); bwgSwipeBtn();
    if (!CR.on() || !$$("#bw-grid .bw-b.pp").length) { bwSheet(); bwgFit(); $("#bw-say").textContent = `${z[1]} bubbles: ${z[3]} a sheet.`; } else $("#bw-say").textContent = `${z[1]} bubbles (${z[3]} a sheet) start with the next sheet, so this floor isn't lost.`; };
  $("#bwg-swipe").onclick = () => { S.clk.bwsw = S.clk.bwsw === false; save(); bwgSwipeBtn(); };
  $("#clk").addEventListener("cancel", (e) => { if (!$("#bw-stage").hidden && !$("#bwg-sheet").hidden) { e.preventDefault(); CR.closeAll(); bwgClose(); } });
  if (window.ResizeObserver) new ResizeObserver(() => bwgFit()).observe($("#bwg-play")); else addEventListener("resize", bwgFit);
}
function clkModesBind() {
  $$("#clk [data-cm]").forEach((b) => b.onclick = () => { clkMode(b.dataset.cm); save(); });
  const g = $("#bw-grid");
  g.addEventListener("pointerdown", (e) => { const b = e.target.closest(".bw-b"); if (b) { e.preventDefault(); bwPop(b); } });
  g.addEventListener("pointerover", (e) => { if (e.buttons && e.pointerType !== "mouse" && S.clk.bwsw !== false) { const b = e.target.closest(".bw-b"); if (b && b !== e.relatedTarget?.closest?.(".bw-b")) bwPop(b); } }); // drag a finger across to pop a row. Moving around inside one foe's art only counts once.
  g.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") { const b = e.target.closest(".bw-b"); if (b) { e.preventDefault(); bwPop(b); } } });
  g.addEventListener("click", (e) => e.preventDefault());
  $("#bw-new").onclick = () => { $("#bw-say").textContent = ""; bwSheet(); };
  $("#bw-auto").onclick = () => { const i = BW_AUTO.findIndex((x) => x[0] === bwAutoK()), k = BW_AUTO[(i + 1) % BW_AUTO.length][0]; S.clk.bwa = k; save(); bwAutoSync();
    $("#bw-say").textContent = k === "off" ? "Auto-pop off. All yours." : `Auto-pop ${k}. Goblins still hit back, so turn on Auto-snack in the Bag. It pauses when your screen turns off or a panel is open, and stops if you keep getting knocked out.`; };
  $("#bw-gob").onclick = () => { const L = $("#bw-log"), o = L.hidden; L.hidden = !o; $("#cr-bty").hidden = $("#cr-bag").hidden = $("#cr-shop").hidden = $("#cr-ach").hidden = $("#cr-pr").hidden = $("#bw-snd").hidden = true; $("#bw-sndb").setAttribute("aria-expanded", "false"); $("#bw-gob").setAttribute("aria-expanded", String(o)); if (o) gobLog(); CR.hud(); CR.syncBack(); if (o) CR.center(L); else CR.toBubbles(); };
  gobBtn(); bwSndBtn(); bwgBind(); calBtn();
  $("#bw-sndb").onclick = () => { const P = $("#bw-snd"), o = P.hidden; ["bw-log", "cr-bty", "cr-bag", "cr-shop", "cr-ach", "cr-pr"].forEach((id) => $("#" + id).hidden = true); $("#bw-gob").setAttribute("aria-expanded", "false"); P.hidden = !o; $("#bw-sndb").setAttribute("aria-expanded", String(o)); if (o) bwSndPaint(); CR.hud(); CR.syncBack(); if (o) CR.center(P); else CR.toBubbles(); };
  $("#tg-dot").addEventListener("pointerdown", tgHit);
  $("#tg-dot").addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") tgHit(e); });
  $("#tg-go").onclick = () => tg.on ? tgStop() : tgStart();
  tgSndPaint(); $("#tg-snd").addEventListener("click", (e) => { const b = e.target.closest("[data-tgs]"); if (!b) return; S.clk.tgs = b.dataset.tgs; save(); tgSndPaint(); tgSound(); });
  $$("#tg-stage [data-tgm]").forEach((b) => b.onclick = () => { if (tg.on) tgStop(true); S.clk.tgm = +b.dataset.tgm; save(); $("#tg-msg").textContent = ""; tgPaint(); });
  $("#clk").addEventListener("close", () => tgStop(true));
}
function gnCard() { // Rock garden nudge: only when it needs tending, skippable for the day
  const i = T2.gInfo(); if (!i.n || (S.t2 && S.t2.gn === isoOff(0))) return "";
  const bits = [i.lf && (i.lf === 1 ? "a leaf" : `${i.lf} leaves`), i.mv && (i.mv === 1 ? "a stone out of place" : `${i.mv} stones out of place`), i.sg && (i.sg === 1 ? "a mark in the sand" : `${i.sg} marks in the sand`)].filter(Boolean);
  const what = bits.length ? `${bits.slice(0, -1).join(", ")}${bits.length > 1 ? " and " : ""}${bits[bits.length - 1]}${i.away ? ", and maybe more since you left" : ""}.` : i.night ? "Something may have stirred while you were away." : "The wind's been through while you were away.";
  return `<section class="also gn-card"><div class="gn-row">${TOY_IC.garden}<div><h2>Your rock garden shifted</h2><p class="muted sm">${what[0].toUpperCase() + what.slice(1)} A minute of raking settles it. No rush.</p></div></div><div class="cta-row"><a class="btn primary" href="#garden" data-clk="garden">Tend it</a><button class="btn ghost" data-gn-skip>Not today</button></div></section>`;
}
function clkCard() { // Briefing nudge: only on a high, untagged day
  const k = isoOff(0), n = clkToday(), hi = clkHigh(n, clkBase());
  if (!hi || S.clk.tag[k]) return "";
  return `<section class="also clk-card"><h2>Busy hands today</h2><p>${esc(n.toLocaleString())} clicks, about ${Math.round(n / Math.max(clkBase(), 1))}× your usual. Stress, excitement, or something else? A one-tap tag helps you spot the pattern.</p><div class="cta-row"><button class="btn ghost" data-clk>Open clicker and tag it</button></div></section>`;
}

/* Guides */
/* v331: pictures already shown once skip lazy loading, so going Back doesn't flash empty boxes. Nothing extra is downloaded. */
const G_SEEN = new Set();
document.addEventListener("load", (e) => { const m = e.target && e.target.tagName === "IMG" && (e.target.getAttribute("src") || "").match(/^img\/g-([\w-]+)\.webp/); if (m) G_SEEN.add(m[1]); }, true);
/* v331: picture sizes that aren't 1200 by 800, so the guide picture keeps its space while it loads */
const G_DIM = {"paint3":[1061,800],"halcane":[1061,800],"cook3":[1061,800],"bird1":[1061,800],"lnt":[1061,800],"maint":[1200,900],"trailmap":[1061,800],"halpump":[1059,800],"toilet":[1200,1097],"wood1":[1061,800],"faucet":[1061,800],"breaker":[1061,800],"diy":[1061,800],"halcool":[1061,800],"halgo":[1061,800],"call":[1200,900],"hallight":[1061,800],"anxious":[1200,900],"isitscreen":[1200,900],"ndmask":[1200,900],"isitmemory":[1200,900],"isitinfect":[1200,900],"trailbugs":[1061,800],"carbreak":[1200,900],"papssdi":[1200,900],"meds":[1200,900],"study":[1200,900],"stroke":[1200,900],"cook2":[1061,800],"trailwild":[1061,800],"seizure":[1200,900],"bored":[1200,900],"trailflood":[1061,800],"waiting":[1200,900],"lostwallet":[1200,900],"ndexplain":[1200,900],"grfhelp":[1200,900],"isitstart":[1200,900],"paint4":[1061,800],"trailpack":[1061,800],"paint1":[1061,800],"sinkclog":[1061,800],"fish1":[1061,800],"cpr":[1200,900],"gokit":[1200,900],"ndshut":[1200,900],"surge":[1200,900],"sleep":[1200,900],"power":[1200,900],"fodswap":[1200,900],"weekly":[1200,900],"grfheavy":[1200,900],"asthma":[1200,900],"support":[1200,1097],"mow":[1061,800],"overdose":[1200,900],"button":[1061,800],"isitaccess":[1200,900],"haldecor":[1061,800],"runtoilet":[1061,800],"flood":[1200,900],"grfdx":[1200,900],"overwhelmed":[1200,900],"bird2":[1061,800],"stars":[1061,800],"halhaunt":[1061,800],"papdeny":[1200,900],"paint5":[1061,800],"isitclot":[1200,900],"isitdue":[1200,900],"paint6":[1061,800],"carcheck":[1061,800],"deadline":[1200,900],"leak":[1200,900],"isitheart":[1200,900],"lion":[1200,1097],"grfpet":[1200,900],"lonely":[1200,900],"isitmole":[1200,900],"meddry":[1200,900],"cook4":[1061,800],"choking":[1200,900],"tools":[1061,800],"halparty":[1061,800],"hungry":[1200,900],"trailstorm":[1061,800],"isitchange":[1200,900],"acchome":[1200,900],"trail1":[1061,800],"fatigue":[1200,900],"burn":[1200,900],"scam":[1200,900],"isitbelly":[1200,900],"isitstrokems":[1200,900],"camp1":[1061,800],"fallen":[1200,900],"roompaint":[1061,800],"drywall":[1061,800],"halfx":[1061,800],"grffriend":[1200,900],"money":[1200,900],"kitchenfire":[1200,900],"cook1":[1061,800],"trailplants":[1061,800],"heat":[1200,900],"grfstart":[1200,900],"homecare":[1061,800],"lowsugar":[1200,900],"acccane":[1200,900],"inbox":[1200,900],"grfjob":[1200,900],"dog":[1200,1097],"techbak":[1200,900],"bird3":[1061,800],"haltot":[1061,800],"trailheat":[1061,800],"grfdeath":[1200,900],"gas":[1200,900],"mess":[1200,900],"bleeding":[1200,900],"isithead":[1200,900],"trapped":[1200,900],"halblood":[1061,800],"halfood":[1061,800],"cantstart":[1200,900],"halplan":[1061,800],"trailsnake":[1061,800],"papmeds":[1200,900],"pain":[1200,900],"grfafter":[1200,900],"grfbreak":[1200,900],"isitallergy":[1200,900],"halcos":[1061,800],"paint7":[1061,800],"tornado":[1200,900],"paint2":[1061,800],"trailpace":[1061,800],"halcraft":[1061,800]};
const gDim = (id) => G_DIM[id] || [1200, 800];
const gTile = (g) => `<button class="gtile ${g.grp === "sos" ? "sos" : g.grp === "surv" ? "surv" : ""}${g.noimg ? " noimg" : ""}" data-guide="${esc(g.id)}">${g.noimg ? "" : `<img src="img/g-${g.id}.webp" alt=""${G_SEEN.has(g.id) ? "" : ` loading="lazy"`} decoding="async">`}<span class="gt-t">${esc(g.title)}</span><span class="gt-s">${esc(g.short)}${g.ongoing ? "" : ` · ${fmtMins(g.mins)}`}</span></button>`;
let gq = "", gOnly = "", gqGrp = "", gqGrpFor = ""; /* v331: gqGrp narrows a broad search to one category */
const GRPS = [["rel", "Relationships and feelings", "Listening, processing time, overwhelm, pauses, repair, pain and fatigue in hard talks, patterns, and repeated reviewing. Options, not rules."], ["sos", "Emergency", "Act now. Call 911 first if anyone's in danger."], ["isit", "Is it...?", "Heart, stroke, moles, memory, belly, clots, infections, allergies, head bumps, checkups, and changes worth a cancer check. Each one sorts it: 911 now, today, this week, or keep an eye on it. Not medical advice, and not a diagnosis."], ["surv", "Survival", "Animals, wilderness, and staying safe around people. Read them before you need them."], ["safe", "Stay safe", "Awareness, gut feelings, talking it down, and self-defense for everyone. Avoid, escape, and fight only if you must."], ["home", "Home nurse", "Colds, flu, fever, sore throat, cough, stomach bugs, constipation, heartburn, allergies, cuts, burns, bites, rashes, dizziness, nosebleeds, and fatigue. Home care, what to watch, and when to call. Written with MS in mind. Not medical advice."], ["coach", "Nurse & coach", "Daily body check, crash recovery, foggy mornings, evening setup, and letting the app decide. Built for fatigue and slow processing. Not medical advice."], ["beard", "Facial hair", "Shaving, stubble, growing, trimming, beard care, and skin trouble underneath. Low-energy setups included. Skin tips mainly from the American Academy of Dermatology; not medical advice."], ["care", "Daily care", "Teeth, showers, food, water, meds, pets, laundry, dishes, bathroom, periods, and energy. Built for low-energy, neurodivergent, and disabled days. Not medical advice."], ["nd", "Autistic & ADHD", "Burnout, meltdowns, shutdowns, recovery, and masking. Words for when words are hard."], ["fod", "Low-FODMAP kitchen", "Swaps, groceries, easy meals, eating out, and flare days, based on Monash University's method. Not medical advice; a dietitian makes it easier."], ["ms", "Living with MS", "Relapses, heat, fatigue, pain, and the rest, mainly from the National MS Society. Not medical advice; bring it to your neurologist."], ["access", "Mobility & access", "Canes, rollators, the disabled parking placard, bathroom and fall-proofing, and gaming with tired hands."], ["meds", "Meds & side effects", "Nerve pain meds, GLP-1 gut trouble, dry mouth and eyes, and sorting out a new symptom. Not medical advice."], ["paper", "Benefits, insurance & papers", "Denials, prior auths, med costs, Medicare, SSDI, medical bills, complaints, wills, ID papers, small claims, and family plans. Where rules differ by state, each guide says how to find yours. Not legal or financial advice."], ["pet", "Pet health", "Choking, poison, heat, bloat, and the everyday stuff. First aid until you reach the vet."], ["prep", "Prep & problems", "Home, car, money, and scams. Better read on a calm day."], ["money", "Money", "Budgeting, cushions, debt, bills, spending less on food and utilities, benefits, investing, and retirement in plain English. Rules of thumb, not financial advice."], ["adult", "Adulting", "The stuff nobody teaches you: cars, renting, repairs."], ["eq", "People skills", "Feelings, conflict, apologies, boundaries, and showing up for others."], ["aid", "Mutual aid", "Asking, offering, meal trains, family care, neighbors, storm check-ins, swaps, money, and groups. Small asks, small offers, no guilt."], ["social", "Social survival", "Small talk, awkward moments, hard talks, and getting out alive. Lighthearted, but it works."], ["hol", "Holiday edition", "Family, food, gifts, noise, and the drive home. Survive the season, maybe even enjoy it."], ["hal", "Halloween", "Costumes, effects, parties, food, and haunts. Spooky, safe, and low-energy."], ["bump", "Things That Go Bump", "Ghosts, vampires, fae, and everything else that goes bump. Real folklore, handled with a straight face."], ["tech", "Home tech", "Wi-Fi, networks in plain words, router safety, passwords, backups, slow computers, printers, smart plugs, cables, and surge protection."], ["fix", "Fix it", "Plumbing, electrical, walls, car, yard, and the tools to do it."], ["handy", "Home skills", "Pantry cooking, small engines, bikes, light switches, the library, and other skills that save money and calls for help. Where rules differ by place, each guide says how to find yours."], ["grid", "Without the grid", "Power, water, food, and know-how for when the internet or the grid isn't there. Each guide has picture links for when you're online."], ["make", "Make", "Painting from color by numbers to a Mona Lisa copy, cooking, sewing, woodworking, and concrete."], ["out", "Outdoors", "Hiking, birding, camping, fishing, stargazing, and staying safe outside."], ["resist", "Quiet resistance", "Peaceful, legal ways to push back, adapted from a 1944 resistance manual. Nothing that hurts people or breaks things."], ["life", "Everyday", "Stuck, tired, sore, or scattered."], ["grief", "Grief & loss", "Death of someone you love, a pet, a job, a breakup, a friendship, or a diagnosis like MS. What's normal, what to do first, and when to get more help. Not medical advice."]];
/* v194: shelves. The 30 categories sit on 6 shelves. The emergency shelf keeps its urgent-first order; the rest are A to Z.
   Inside a category, guides go A to Z after its "start here" guide, except where order matters (emergencies, safety lessons). */
/* v322: nine shelves named for what's going on. Each shelf: [key, name, categories, examples].
   Adding guides: give each one a category (grp) from GRPS. New categories go on a shelf here.
   A category missing from every shelf still shows, on an automatic "More guides" shelf, so nothing gets lost. */
const SHELVES = [["now", "Emergency now", ["sos", "surv"], "Someone collapsed, fire, gas, storms, wild animals, break-ins."],
  ["health", "Health", ["isit", "home", "dig", "meds", "ms", "nd", "access"], "Is it serious? Sick at home, stomach and IBS, meds, MS, autism and ADHD, getting around."],
  ["daily", "Daily life", ["care", "life", "coach", "beard"], "Showers, teeth, meals, meds, low-energy days, feeling stuck."],
  ["money", "Money, papers and benefits", ["money", "paper"], "Bills, budgets, spending less, insurance, SSDI, wills, family plans."],
  ["home", "Home, car and tech", ["fix", "tech", "adult", "handy", "prep", "grid"], "Repairs, Wi-Fi, cars, renting, power outages, off-grid."],
  ["people", "People and staying safe", ["rel", "eq", "social", "aid", "grief", "hol", "safe", "resist"], "Hard talks, saying no, asking for help, grief, holidays, staying safe."],
  ["pets", "Pets", ["pet"], "Pet first aid, emergencies, checkups, giving pills."],
  ["fun", "Hobbies and fun", ["make", "out", "hal", "bump"], "Painting, cooking, woodworking, hiking, birding, Halloween, folklore."]];
/* v322: guides that were filed where nobody would look. Moved here so the guide files stay as they are. */
const G_MOVE = { papers: "paper", smallclaims: "paper", govpapers: "paper", medbill: "paper", complaint: "paper", budgetgrocery: "money", seasonfood: "money", stockup: "money", freezepeak: "money", offseason: "money", utilcut: "money", toilet: "fix" };
GUIDES.forEach((g) => { if (G_MOVE[g.id]) g.grp = G_MOVE[g.id]; });
/* v327: subgroups made from guides in other categories. A guide stays in its own category too; nothing is copied. */
const GSUB = { dig: { name: "Digestive and IBS", d: "Belly pain, stomach bugs, constipation, reflux, low-FODMAP food and IBS flare days. Start with the belly check if something feels wrong. These guides also live in their own sections.", grps: ["fod"], ids: ["isitbelly", "fodstart", "fodflare", "homestomach", "homeconst", "homereflux", "medglp", "fodswap", "fodmeals", "fodout", "msbladder", "caretoilet"] } };
const inSub = (k, g) => GSUB[k] ? GSUB[k].ids.includes(g.id) || GSUB[k].grps.includes(g.grp) : g.grp === k;
const subIx = (k, g) => { const i = GSUB[k].ids.indexOf(g.id); return i < 0 ? 999 : i; };
const gGrp = (k) => GSUB[k] ? [k, GSUB[k].name, GSUB[k].d] : GRPS.find((x) => x[0] === k) || [k, "More guides", ""];
function gShelves() { /* the nine shelves, plus "More guides" for any category not placed yet */
  const on = new Set(SHELVES.flatMap((x) => x[2].flatMap((k) => GSUB[k] ? [k, ...GSUB[k].grps] : [k]))), loose = [...new Set(GUIDES.map((g) => g.grp))].filter((k) => !on.has(k));
  return loose.length ? [...SHELVES, ["more", "More guides", loose, "Guides that don't have a shelf yet."]] : SHELVES;
}
const G_KEEP = new Set(["sos", "isit", "surv", "safe", "pet"]); // order matters here
const G_PIN = new Set(["isitstart", "msstart", "resstart", "carestart", "fodstart", "monstart", "awk", "hol1", "halplan", "bumpid", "safeloop", "coachpick", "beardpick", "aidwhat", "homekit", "maint", "tools", "trail1", "overwhelmed", "grfstart"]);
const gKey = (t) => t.replace(/^(the|a|an) /i, "");
function gSort(k, L) { if (G_KEEP.has(k)) return L; if (GSUB[k]) return L.slice().sort((a, b) => subIx(k, a) - subIx(k, b)); return L.slice().sort((a, b) => (G_PIN.has(b.id) - G_PIN.has(a.id)) || gKey(a.title).localeCompare(gKey(b.title), undefined, { numeric: true, sensitivity: "base" })); }
const shelfOf = (k) => gShelves().find((x) => x[2].includes(k)) || gShelves().find((x) => x[2].some((s) => GSUB[s]?.grps.includes(k)));
/* v138: About me. Hides sets of guides that only fit some people. Default: everything shown.
   Hidden guides still open from a direct link or a safety check. */
const ME_SETS = [
  ["ms", "MS (multiple sclerosis)", "MS guides, the MS flare button in the check-in, and tips about seeing a neurologist.", { grp: ["ms"], ids: ["homesickms"] }],
  ["fod", "IBS and low-FODMAP eating", "Low-FODMAP meal and flare guides.", { grp: ["fod"] }],
  ["nd", "Autism or ADHD", "Burnout, masking, and recovery guides.", { grp: ["nd"] }]];
function meOn(k) { return !S.me || S.me[k] !== false; }
function meHide(g) { if (!g || !S.me) return false; return ME_SETS.some(([k, , , v]) => S.me[k] === false && ((v.grp || []).includes(g.grp) || (v.ids || []).includes(g.id))); }
window.meOn = meOn;
const meBox = () => `<section class="share-box me-box"><div><h2>About me</h2><p class="muted sm">Turn off anything that doesn't apply to you, and the guides for that condition get hidden. Nothing leaves this phone.</p></div>
  <div class="me-list">${ME_SETS.map(([k, h, d]) => `<label class="me-row"><input type="checkbox" data-me="${k}" ${meOn(k) ? "checked" : ""}><span><b>${h}</b><span class="muted sm">${d}</span></span></label>`).join("")}</div></section>`;
function bindMe(m) { $$("[data-me]", m).forEach((b) => b.onchange = () => { S.me ||= {}; S.me[b.dataset.me] = b.checked; save(); toast(b.checked ? "Showing those guides." : "Hidden. Turn it back on anytime here."); }); }
const URGENT = (g) => g.grp === "sos" || g.grp === "surv" || !!g.urg;
function secNote(L) {
  const n = new Set(L.flatMap((g) => (g.sources || []).map((x) => x[1]))).size;
  return `<p class="sec-note">Based on documented folklore, history, and safety guidance: ${n} sources, from Britannica and national libraries to the EPA. <button class="lnk" data-sec-src>See all sources</button> or check the end of any guide.</p>`;
}
const CARDS = {
  sos: { rules: [["Danger now?", "Call 911 first. Read the guide after."], ["Swallowed, breathed, or splashed something?", "Call Poison Help even if they seem fine. Collapse, seizure, or can't breathe: 911."], ["Can't talk?", "Text 911 works in many places. Poison Help also has a free online tool."], ["Give your location first.", "Address, cross street, or what you can see."], ["Unlock the door", "and turn on a light for the crew if you can."]],
    nums: (tel) => [["Emergency", tel("911")], ["Poison Help (free, 24/7)", tel("1-800-222-1222") + `, or <a href="https://www.poison.org/" target="_blank" rel="noopener">poison.org online</a>`], ["Crisis or suicide", "Call or text " + tel("988") + " (Veterans: press 1)"], ["After a disaster", "Call or text " + tel("1-800-985-5990")], ["Local help: food, rent, shelter, rides", tel("211")]],
    note: "US numbers. Not medical advice." },
  grief: { rules: [["Thinking about ending your life?", "Call or text 988 now (U.S.). Danger right now: 911."], ["Basics first:", "rest, a few bites of food, water, and your regular meds."], ["Big decisions can wait.", "Moving, selling, or quitting can usually wait a few months."], ["Tell one person", "how you're really doing. One text is enough."]],
    nums: (tel) => [["Crisis or suicide (free, 24/7)", "Call or text " + tel("988")], ["Local help: low-cost counseling, food, rent", tel("211")], ["Pet loss support line (Cornell; call for hours)", tel("607-218-7457")], ["Unemployment help (CareerOneStop)", tel("1-877-872-5627")]],
    note: "U.S. numbers. Not medical advice." },
  home: { rules: [["911 now:", "trouble breathing, chest pain, confusion, a seizure, or they won't wake up."], ["Swallowed the wrong thing or double-dosed?", "Poison Help. Free, 24/7, they'll say if it's fine."], ["Not sure if it can wait?", "The nurse line on your insurance card is free."], ["Write it down:", "what, when, how bad, and what you took for it."]],
    nums: (tel) => [["Emergency", tel("911")], ["Poison Help", tel("1-800-222-1222")], ["Crisis or suicide", "Call or text " + tel("988")], ["Local help", tel("211")]],
    note: "Not medical advice." },
  pet: { rules: [["Ate something bad?", "Call your vet or an animal poison line now. Don't wait for symptoms."], ["Don't make them throw up", "unless a vet or poison line says to."], ["Bring the package", "or a photo of it."], ["After hours:", "find the nearest 24-hour emergency vet before you need one."]],
    nums: (tel) => [["Your vet", "Save it in your contacts"], ["ASPCA Animal Poison Control", tel("888-426-4435") + " (fee may apply)"], ["Pet Poison Helpline", tel("855-764-7661") + " (fee applies)"]],
    note: "Human Poison Help (1-800-222-1222) is free but some centers don't take pet calls." },
  safe: { rules: [["Avoid, escape, talk, then fight.", "Fighting is the last option, not the plan."], ["Gut says leave? Leave.", "You don't owe anyone a reason."], ["Notice, orient, decide, act.", "Decide early, then make them start over."], ["Two exits, every room.", "Keys in hand, phone away in parking lots."], ["Face them, step back, palms out.", "\"STOP. Back up.\" Loud."], ["Have to fight? Go all in.", "Palms, elbows, knees, eyes. Then run to people and light."], ["After: safe, 911, doctor.", "Write it down tonight. Few words to police until you've talked to a lawyer."]],
    nums: (tel) => [["Emergency", tel("911")], ["Domestic violence", tel("800-799-7233") + `, or <a href="sms:88788?&body=START">text START to 88788</a>`], ["Sexual assault (RAINN)", tel("800-656-4673")], ["Crisis or suicide", "Call or text " + tel("988")], ["Crime victim help", tel("855-484-2846")], ["Hate crime (FBI)", tel("1-800-225-5324", "1-800-CALL-FBI")], ["LGBTQ+ youth (Trevor)", tel("1-866-488-7386")], ["Trans Lifeline", tel("877-565-8860")], ["Child abuse (Childhelp)", "Call or text " + tel("1-800-422-4453")], ["Elder or disabled adult abuse", tel("1-800-677-1116") + " (Eldercare Locator finds your local adult protective services)"]] },
  isit: { rules: [["911 now:", "trouble breathing, chest pressure, face, arm, or speech changes, sudden vision or balance loss, passing out, a seizure, or new confusion."], ["Don't drive yourself", "if it might be heart or stroke. The ambulance starts care on the way."], ["Today:", "pain that keeps getting worse, fever with back or belly pain, can't keep fluids down, one swollen sore leg, a head bump on blood thinners."], ["This week:", "a changing mole, memory slips that worry you or family, belly changes that aren't your usual."], ["Watch it:", "mild, familiar, getting better. Write down what, when, and how bad."], ["Sudden beats slow.", "Seconds to minutes is 911. Hours to days is a call to your doctor."], ["Not sure?", "Call the nurse line on your insurance card. Nobody gets in trouble for a false alarm."]],
    nums: (tel) => [["Emergency", tel("911")], ["Poison help", tel("1-800-222-1222")], ["Crisis or suicide", "Call or text " + tel("988")], ["Medicare questions", tel("1-800-633-4227", "1-800-MEDICARE")]],
    note: "Not medical advice, and not a diagnosis." },
  paper: { rules: [["Get it in writing.", "The denial reason, the deadline, and who regulates the plan."], ["Every call:", "date, name, reference number."], ["Appeal deadlines:", "180 days for most plans, 120 for Original Medicare, 60 for Social Security."], ["Doctor's letter", "of medical necessity plus a peer-to-peer review fixes a lot of denials."], ["Prior auths expire.", "Calendar the renewal 30 days early."], ["Medicare help is free.", "SHIP counselors don't sell anything."]],
    nums: (tel) => [["Free Medicare counseling (SHIP)", tel("1-877-839-2675") + " connects you to your state's program"], ["Your state insurance department", `<a href="https://content.naic.org/state-insurance-departments" target="_blank" rel="noopener">Find it (NAIC map)</a>`], ["Medicare", tel("1-800-633-4227", "1-800-MEDICARE")], ["Social Security", tel("1-800-772-1213")], ["Patient Advocate Foundation", tel("866-512-3861")]],
    note: "Not legal or financial advice." },
  ms: { rules: [["911 now:", "sudden vision loss, sudden weakness on one side, slurred speech, trouble swallowing or breathing, chest pain or pressure, or fever with confusion."], ["Chest squeeze?", "Rule out your heart first, even if it feels like the MS hug."], ["Call your neurologist today:", "new or worse symptoms lasting over 24 hours, new eye pain or blur, or a fall with injury."], ["Check first:", "fever, UTI, heat, stress, bad sleep. They fake relapses."], ["Hot day?", "Pre-cool, outside before 10 am, ice water. Heat symptoms fade."], ["Energy:", "plan, sit, drop one thing, rest before you crash."], ["Never stop", "a DMT, baclofen, or nerve pain meds suddenly. Ask first."]],
    nums: (tel) => [["Emergency", tel("911")], ["MS Navigator (National MS Society)", tel("1-800-344-4867")], ["Crisis or suicide", "Call or text " + tel("988")], ["Quit smoking", tel("1-800-784-8669", "1-800-QUIT-NOW")], ["Poison control", tel("1-800-222-1222")]],
    note: "Not medical advice. Your neurologist's plan wins." }
};
function secCard(k) {
  const c = CARDS[k]; if (!c) return "";
  const tel = (n, t) => `<a href="tel:${n.replace(/[^0-9]/g, "")}">${t || n}</a>`;
  return `<details class="sec-card ${k}" open><summary><h3>Quick reference</h3><span class="muted sm">The whole section on one card</span></summary><ol class="qr-rules">${c.rules.map(([b, s]) => `<li><b>${b}</b> <span class="muted">${s}</span></li>`).join("")}</ol><h4>Numbers to save</h4><dl class="qr-nums">${c.nums(tel).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>${c.note ? `<p class="muted sm">${c.note}</p>` : ""}</details>`;
}
function secSrcs(L) {
  const seen = new Map();
  L.forEach((g) => (g.sources || []).forEach(([t, u]) => { if (!seen.has(u)) seen.set(u, { t, u, gs: [] }); seen.get(u).gs.push(g.title.split(":")[0]); }));
  const items = [...seen.values()].sort((a, b) => a.t.localeCompare(b.t));
  return `<details class="sec-srcs"><summary><h3>Sources</h3><span class="muted sm">${items.length} folklore, history, and safety references</span></summary><ul class="srcs">${items.map((x) => `<li><a href="${esc(x.u)}" target="_blank" rel="noopener">${esc(x.t)}</a><span class="muted sm"> · ${esc(x.gs.join(", "))}</span></li>`).join("")}</ul></details>`;
}
/* v322: forgiving guide search. Allows typos, skips small words, knows a few everyday words
   (mom = family), and puts the best matches first. Rebuilds itself when guides are added. */
const GQ_STOP = new Set("a an the my me i im ive to of for and or is it its in on at with how what whats do does did can could should would will i'll ill be am are was were get got just help need want about from when if so our your their his her they them this that there some any wont dont doesnt isnt arent didnt very really still keep make me myself".split(" "));
GQ_STOP.delete("will"); GQ_STOP.delete("make"); GQ_STOP.delete("ill");
const GQ_SYN = { mum: "family", mommy: "family", mummy: "family", ma: "family", conversation: "talk", conversations: "talk", discussion: "talk", discuss: "talk", convo: "talk", chat: "talk", difficult: "hard", tough: "hard", icy: "ice", slippery: "ice", sleet: "ice", snowy: "snow", foggy: "fog", rainy: "rain", mom: "family", mother: "family", dad: "family", father: "family", parent: "family", parents: "family", sister: "family", brother: "family", sibling: "family", grandma: "family", grandpa: "family", grandparent: "family", relative: "family", relatives: "family", spouse: "partner", wife: "partner", husband: "partner", boyfriend: "partner", girlfriend: "partner",
  will: "papers", wills: "papers", inheritance: "papers", estate: "papers", poa: "attorney", attorney: "papers", lawyer: "legal", ill: "sick", sick: "flu", puke: "vomit", throw: "vomit", vomiting: "stomach", poop: "bowel", pee: "bladder", insomnia: "sleep", sleepless: "sleep", tired: "fatigue", exhausted: "fatigue", sad: "grief", died: "death", dead: "death", passed: "death",
  anxiety: "anxious", panic: "anxious", worried: "anxious", scared: "anxious", angry: "calm", mad: "calm", cash: "money", broke: "money", bill: "bills", rent: "renting", landlord: "renting", apartment: "renting", job: "work", boss: "work", fired: "job", laid: "job", doctor: "appointment", neuro: "neurologist", meds: "med", medicine: "med", pills: "med", pill: "med",
  wifi: "wi", internet: "wi", router: "wi", car: "vehicle", truck: "car", dog: "pet", cat: "pet", puppy: "dog", kitten: "cat", snake: "snakebite", hurt: "pain", ache: "pain", sore: "pain", hurts: "pain", cry: "grief", lonely: "lonely", friend: "friendship", fight: "conflict", argue: "conflict", argument: "conflict" };
const gqNorm = (t) => String(t || "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/['\u2019]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
const gqStem = (w) => w.length > 5 && w.endsWith("ing") ? (/^[^aeiouy][aeiou][^aeiouwxy]$/.test(w.slice(0, -3)) ? w.slice(0, -3) + "e" : w.slice(0, -3)) : /* caring -> care, not car */ w.length > 4 && w.endsWith("ies") ? w.slice(0, -3) + "y" : w.length > 4 && w.endsWith("es") && /(sh|ch|x|s)es$/.test(w) ? w.slice(0, -2) : w.length > 3 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w.length > 4 && w.endsWith("ed") ? w.slice(0, -2) : w;
const gqToks = (t) => gqNorm(t).split(" ").filter(Boolean).map(gqStem);
function gqLev(a, b, max) { /* edit distance, stops early past max */
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const c = [i]; let lo = i; for (let j = 1; j <= b.length; j++) { c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); lo = Math.min(lo, c[j]); } if (lo > max) return max + 1; p = c; }
  return p[b.length];
}
let gqIdx = null, gqIdxN = -1;
/* v331: curated alternate words people use for a guide. Searched like keywords; nothing else changes. */
const G_KW = { drivebad: "driving drive road roads weather rain fog ice snow storm wind night glare truck drowsy slippery highway conditions visibility danger dangerous crash semi big rig 18-wheeler tractor-trailer", driveturn: "driving drive turn turning intersection visibility blind corner road",
  hardfam: "family mom mum mother dad father parent parents sibling relative talk conversation discussion", hardperson: "talk conversation discussion", hardboss: "talk conversation discussion work", hardtalk: "talk conversation discussion",
  flood: "driving road water flood", carbreak: "car broke down stalled breakdown roadside hazard", grfdeath: "mom mum mother dad father parent died death loss" };
let gqVocab = null;
function gqIndex() {
  if (gqIdx && gqIdxN === GUIDES.length) return gqIdx;
  const flat = (v) => typeof v === "string" ? v : Array.isArray(v) ? v.map(flat).join(" ") : v && typeof v === "object" ? Object.values(v).map(flat).join(" ") : "";
  gqIdx = GUIDES.map((g) => ({ g, tn: gqNorm(g.title), T: [...new Set(gqToks(g.title))], K: [...new Set(gqToks(g.short + " " + (g.m?.kw || []).join(" ") + " " + (g.m?.head || "") + " " + gGrp(g.grp)[1] + " " + (G_KW[g.id] || "")))], B: new Set(gqToks(flat([g.voice, g.steps, g.callouts, g.more, g.cheese, g.shortcut])).filter((w) => w.length > 2)) }));
  gqVocab = new Set(gqIdx.flatMap((x) => [...x.T, ...x.K, ...x.B]));
  gqIdxN = GUIDES.length; return gqIdx;
}
/* Word endings that keep the same word (car -> cars, drive -> driver, rain -> rainy). Used when the typed word is already a whole word in the guides, so "car" no longer matches "care" or "card". */
const GQ_ENDS = ["s", "es", "ed", "er", "ers", "ing", "ings", "y", "ly", "ous", "ness", "ful"], GQ_ENDS_E = ["s", "d", "r", "rs"];
const gqSameWord = (a, b) => b.startsWith(a) && (a.endsWith("e") ? GQ_ENDS_E : GQ_ENDS).includes(b.slice(a.length));
function gqTok(q, L, fuzzy) { /* how well one search word matches a list of words: 1 exact, less for partial or typo */
  const whole = !!gqVocab && gqVocab.has(q); /* typed word is a complete word somewhere in the guides */
  let best = 0;
  for (const w of L) {
    if (w === q) return 1;
    if (q.length >= 3 && w.startsWith(q)) { if (!whole || gqSameWord(q, w)) best = Math.max(best, .85); } /* partial typing ("clea") still works */
    else if (q.length >= 4 && w.length >= 4 && q.startsWith(w)) { if (!whole || gqSameWord(w, q)) best = Math.max(best, .6); }
    else if (fuzzy && !whole && q.length >= 5 && w.length >= 4 && q[0] === w[0]) { const k = q.length >= 8 ? 2 : 1, d = gqLev(q, w, k); if (d <= k) best = Math.max(best, .7); } /* typos only for words not found in any guide, on longer words, keeping the first letter: "crash" is a real word and never becomes "rash" */
  }
  return best;
}
function gSearch(raw) {
  const all = gqToks(raw), qn = gqNorm(raw);
  let Q = all.filter((w) => !GQ_STOP.has(w)); if (!Q.length) Q = all;
  if (!Q.length) return { hits: [], close: [] };
  const scored = gqIndex().filter((x) => !meHide(x.g)).map((x) => {
    let s = 0, m = 0, ms = 0, loose = 0;
    for (const q of Q) {
      const alt = GQ_SYN[q] ? gqStem(GQ_SYN[q]) : "";
      const t = Math.max(gqTok(q, x.T, true) * 4, gqTok(q, x.K, true) * 2.2, x.B.has(q) ? 1 : 0, alt ? Math.max(gqTok(alt, x.T, false) * 3, gqTok(alt, x.K, false) * 1.6, x.B.has(alt) ? .7 : 0) : 0);
      if (t >= 1) m++; if (t > 1) ms++; if (t > 0) loose++; s += t; /* ms: matched in the name or keywords, not only inside */
    }
    if (qn.length > 2 && x.tn.includes(qn)) s += 6; if (qn.length > 2 && x.tn.startsWith(qn)) s += 2;
    return { g: x.g, s, m, ms, loose };
  });
  const need = Q.length === 1 ? 1 : Math.ceil(Q.length * .6);
  const order = (a, b) => b.s - a.s || gKey(a.g.title).localeCompare(gKey(b.g.title));
  const H = scored.filter((x) => x.m >= need).sort(order);
  const hits = H.map((x) => x.g), top = H.filter((x) => x.ms >= need).map((x) => x.g), inside = H.filter((x) => x.ms < need).map((x) => x.g);
  const close = hits.length ? [] : scored.filter((x) => x.loose > 0).sort(order).slice(0, 5).map((x) => x.g);
  return { hits, top, inside, close, cov: new Map(scored.map((x) => [x.g.id, x.m / Q.length])) };
}
window.gSearch = gSearch; window.gShelves = gShelves;
const gTileC = (g) => gTile(g).replace('<span class="gt-s">', `<span class="gt-c">${esc(gGrp(g.grp)[1])}</span><span class="gt-s">`);
if (!Array.isArray(S.gRecent)) S.gRecent = [];
function gRecentRow() {
  const L = (S.gRecent || []).map((id) => GUIDES.find((g) => g.id === id)).filter((g) => g && !meHide(g)).slice(0, 4);
  if (!L.length) return "";
  return `<section class="g-recent"><div class="g-sec-h"><h2>Recently opened</h2><button class="btn ghost sm" id="g-recent-x">Clear</button></div><div class="g-grid g-list">${L.map(gTile).join("")}</div></section>`;
}
function gShelfBtns() {
  const vis = GUIDES.filter((g) => !meHide(g));
  return `<section class="g-shelves" aria-label="Guide shelves"><h2>Browse by shelf</h2><div class="g-shelf-grid">${gShelves().map(([sk, sh, ks, ex]) => { const n = vis.filter((g) => ks.some((k) => inSub(k, g))).length; return n ? `<button class="g-shelf-btn ${sk}" data-gf="@${sk}"><b>${esc(sh)}</b><span class="g-shelf-n">${n} ${n === 1 ? "guide" : "guides"}</span><span class="muted sm">${esc(ex)}</span></button>` : ""; }).join("")}</div>
    <button class="btn ghost g-az-btn" data-gf="@az">All ${vis.length} guides, A to Z</button></section>`;
}
function vGuides() {
  const vis = GUIDES.filter((g) => !meHide(g));
  const q = gq.trim(), R = q ? gSearch(q) : null;
  const one = (k, list) => { const [, h, d] = gGrp(k); const L = gSort(k, list.filter((g) => inSub(k, g))); return L.length ? `<section class="g-sec ${k}"><div class="g-sec-h"><h2>${h}</h2>${gPick ? `<button class="btn ghost sm" data-gpick-all="${k}">${L.every((g) => gPick.has(g.id)) ? "Unpick all" : "Pick all"}</button>` : GSUB[k] ? "" : `<button class="btn ghost sm g-sec-sh" data-gshare-c="${k}" aria-label="Share all ${h} guides"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/></svg>Share</button>`}</div>${d ? `<p class="muted">${d}</p>` : ""}${k === "bump" ? secNote(L) : ""}${k === "care" && !gPick ? RT.gCard() : ""}${secCard(k)}<div class="g-grid${S.gView === "list" ? " g-list" : ""}">${L.map(gTile).join("")}</div>${k === "bump" ? secSrcs(L) : ""}</section>` : ""; };
  const SH = gShelves();
  const az = gOnly === "@az", shOn = az ? "" : gOnly.startsWith("@") ? gOnly.slice(1).replace(/\*$/, "") : gOnly ? shelfOf(gOnly)?.[0] || "" : "";
  const shelf = SH.find((x) => x[0] === shOn);
  const browse = !q && !gOnly && !gPick; /* the front page: search, recent, shelves */
  const viewSw = `<div class="chips g-view" role="group" aria-label="Show guides as"><button class="chip" data-gview="pic" aria-pressed="${S.gView !== "list"}">Pictures</button><button class="chip" data-gview="list" aria-pressed="${S.gView === "list"}">List</button></div>`;
  const tools = `<div class="gs-tools">${gPick ? `<p class="gs-hint">Tap guides to pick them. Mix any categories.</p>` : `<button class="btn ghost sm" id="gs-pick"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>Pick guides to share</button>${gOnly && !gOnly.startsWith("@") && !GSUB[gOnly] ? `<button class="btn primary sm" data-gshare-c="${gOnly}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/></svg>Share all ${GUIDES.filter((g) => g.grp === gOnly).length} ${esc(gGrp(gOnly)[1])} guides</button>` : ""}`}</div>`;
  let body = "";
  if (q) {
    const H = R.hits;
    if (gqGrpFor !== q) { gqGrp = ""; gqGrpFor = q; }
    const A0 = R.top.length ? R.top : R.inside, B0 = R.top.length ? R.inside : [];
    /* v331: a broad search (more than 12 matches) offers its biggest categories to narrow it down */
    const cats = {}; A0.forEach((g) => { cats[g.grp] = (cats[g.grp] || 0) + 1; });
    const catL = A0.length > 12 ? Object.entries(cats).sort((a, b) => b[1] - a[1]).slice(0, 6) : [];
    const A = gqGrp ? A0.filter((g) => g.grp === gqGrp) : A0, B = gqGrp ? B0.filter((g) => g.grp === gqGrp) : B0;
    const narrow = catL.length > 1 ? `<div class="chips g-narrow" role="group" aria-label="Narrow these results"><span class="muted sm">That's a lot. Narrow it down:</span> <button class="chip" data-gnarrow="" aria-pressed="${!gqGrp}">All ${A0.length}</button>${catL.map(([k, n]) => `<button class="chip" data-gnarrow="${esc(k)}" aria-pressed="${gqGrp === k}">${esc(gGrp(k)[1])} (${n})</button>`).join("")}</div>` : "";
    body = `<p class="g-count" role="status">${H.length ? `${A.length} ${A.length === 1 ? "guide matches" : "guides match"}${gqGrp ? ` in ${esc(gGrp(gqGrp)[1])}` : ""}, best first.${B.length ? ` ${B.length} more mention it inside.` : ""}` : `No guide matches "${esc(q)}".${R.close.length ? " These are the closest:" : ""}`}</p>
      ${TOY_Q.test(gq) ? TOY_CARD() : ""}${/exercis|work ?out|stretch|yoga|kettle|balance|strength|fitness|gym|squat|push.?up|rep|sets?\b|chair|seated|walk|move/i.test(gq) ? FIT_CARD : ""}${/socrat|claim|logic|argu|stoic|think|philos|belie|true|fallac|reason/i.test(gq) ? SOC_CARD : ""}
      ${narrow}<div class="g-grid g-list g-results">${(H.length ? A : R.close).map(gTileC).join("")}</div>
      ${B.length ? `<details class="g-inside"><summary>Also mentioned inside ${B.length} more ${B.length === 1 ? "guide" : "guides"}</summary><div class="g-grid g-list g-results">${B.map(gTileC).join("")}</div></details>` : ""}
      ${H.length ? "" : `<p class="muted sm">Try one or two words, like "bills" or "sleep". Or browse the shelves.</p>${askBtn(gq + " — what should I do? Short steps.", "Ask Perplexity instead")}`}
      <button class="btn ghost g-clear" id="g-q-x">Clear search</button>`;
  } else if (browse) {
    body = `${gRecentRow()}${gsCols()}${gShelfBtns()}${SOC_CARD}${viewSw}${tools}<div class="g-sugg"><h2 class="sm-h">Popular searches</h2>${suggRow(SEARCH_SUGG, "g-q", "set", "tight")}</div>`;
  } else {
    const allBack = `<button class="btn ghost sm g-allsh" data-gf="">← All shelves</button>`;
    let inner;
    if (az) inner = `<h2 class="g-shelf-h">All guides, A to Z</h2><div class="g-grid g-list g-az">${vis.slice().sort((a, b) => gKey(a.title).localeCompare(gKey(b.title), undefined, { numeric: true, sensitivity: "base" })).map(gTileC).join("")}</div>`;
    else if (gPick && !gOnly) inner = SH.map(([sk, sh, ks]) => { const x = ks.filter((k) => !GSUB[k]).map((k) => one(k, vis)).join(""); return x ? `<div class="g-shelf-wrap"><div class="g-shelf" role="heading" aria-level="2">${esc(sh)}</div>${x}</div>` : ""; }).join("");
    else {
      const ks = shelf ? shelf[2] : [gOnly], live = ks.filter((k) => vis.some((g) => inSub(k, g)));
      const land = shelf && live.length > 1 && gOnly === "@" + shOn && !gPick; /* v327: a family page lists its subgroups first */
      const all = gOnly === "@" + shOn + "*" || (!!gPick && gOnly.startsWith("@")), sub = !gOnly.startsWith("@");
      const chips = shelf && live.length > 1 && !land ? `<div class="g-filt g-filt2 chips" role="group" aria-label="Sections in ${esc(shelf[1])}"><button class="chip" aria-pressed="${all}" data-gf="@${shOn}*">All ${esc(shelf[1])}</button>${live.map((k) => `<button class="chip ${k}" aria-pressed="${gOnly === k}" data-gf="${k}">${esc(gGrp(k)[1])}</button>`).join("")}</div>` : "";
      const urg = shOn === "health" ? `<p class="g-urg muted sm">Danger right now? Call 911. <button class="btn ghost sm" data-gf="@now">Emergency guides</button></p>` : "";
      const up = shelf && live.length > 1 && !land ? `<button class="btn ghost sm g-allsh g-up" data-gf="@${shOn}">← ${esc(shelf[1])}</button>` : "";
      if (land) inner = `<h2 class="g-shelf-h">${esc(shelf[1])}</h2>${urg}<div class="g-shelf-grid g-subs">${live.map((k) => { const n = vis.filter((g) => inSub(k, g)).length, d = (gGrp(k)[2] || "").split(/(?<=\.) /)[0]; return `<button class="g-shelf-btn g-sub ${k}" data-gf="${k}"><b>${esc(gGrp(k)[1])}</b><span class="g-shelf-n">${n} ${n === 1 ? "guide" : "guides"}</span>${d ? `<span class="muted sm">${esc(d)}</span>` : ""}</button>`; }).join("")}</div><button class="btn ghost g-az-btn" data-gf="@${shOn}*">Show all ${vis.filter((g) => live.flatMap((k) => GSUB[k] ? GSUB[k].grps : [k]).includes(g.grp)).length} ${esc(shelf[1])} guides in one list</button>`;
      else inner = `${up}<h2 class="g-shelf-h">${esc(shelf ? shelf[1] : gGrp(gOnly)[1])}</h2>${chips}${sub ? "" : urg}${gOnly === "sos" ? SOS_BANNER : ""}${(sub ? [gOnly] : live.flatMap((k) => GSUB[k] ? GSUB[k].grps : [k])).map((k) => one(k, vis)).join("") || `<p class="muted">No guides here right now.</p>`}`;
    }
    body = `${gPick || inner.includes("g-up") ? "" : allBack}${inner}${viewSw}${tools}`;
  }
  return `<section class="list-h"><div><h1>Field guides</h1><p class="muted">${vis.length} guides with pictures, steps, and sources. Search, or pick a shelf.</p></div></section>
    <label class="fld g-search"><span class="sr">Search guides</span><input id="g-q" data-keep type="search" enterkeyhint="search" autocomplete="off" placeholder="Type a word or a name" value="${esc(gq)}"></label>
    ${body}
    ${gsPickBar()}`;
}

const FIT_CARD = `<section class="share-box fx-gcard"><div><h2>Exercise</h2><p class="muted sm">Seated, balance, bodyweight, kettlebell, bands, yoga, and easy cardio. Starter plans, sets, reps, and a rep timer.</p></div><button class="btn primary" data-fit>Open Exercise</button></section>`;
// Guides that point at the Exercise screen: [button label, category to open]
const GUIDE_FIT = { msmove: ["Try seated and balance moves", "seat"], msfatigue: ["Gentle seated moves", "seat"], mspain: ["Gentle stretches", "yoga"], msspasm: ["Gentle stretches", "yoga"], pain: ["Gentle stretches", "yoga"], fatigue: ["Gentle seated moves", "seat"], carepace: ["Gentle seated moves", "seat"], caredip: ["Gentle seated moves", "seat"], msheat: ["Cool, seated moves", "seat"], sleep: ["Easy evening stretches", "yoga"], anxious: ["Move it out: easy cardio", "cardio"], bored: ["Try a 4-week starter plan", ""] };
/* Sharing guides: whole categories (#c=grp) and curated sets (#s=id.id.id&n=name&t=note) */
S.cols ||= [];
let gPick = null, gSet = null; // gPick: Set of ids while picking; gSet: { id?, name, note, ids, incoming }
const GS_MAX = 40;
const gsClean = (ids) => [...new Set(ids)].filter((id) => GUIDES.some((g) => g.id === id)).slice(0, GS_MAX);
const gsUrl = (c) => { const p = new URLSearchParams(); p.set("s", c.ids.join(".")); if (c.name) p.set("n", c.name); if (c.note) p.set("t", c.note); return `${SHARE_URL}#${p.toString()}`; };
function gsList(ids, cap = 12) {
  const T = ids.map((id) => GUIDES.find((g) => g.id === id)?.title).filter(Boolean);
  return T.slice(0, cap).map((t) => "• " + t).join("\n") + (T.length > cap ? `\n…and ${T.length - cap} more` : "");
}
function shareCat(k) {
  const G = GRPS.find((x) => x[0] === k); if (!G) return;
  const ids = GUIDES.filter((g) => g.grp === k).map((g) => g.id);
  shareLink(`Spare Brain: ${G[1]} guides`, `${G[1]}: ${ids.length} illustrated field guides from Spare Brain. ${G[2]}\n\n${gsList(ids, 8)}\n\nFree, no account, works offline.`, `${SHARE_URL}#c=${k}`);
}
function shareSet(c) {
  const name = c.name || "Guides I picked for you";
  shareLink(`Spare Brain: ${name}`, `${name}: ${c.ids.length} field ${c.ids.length === 1 ? "guide" : "guides"} from Spare Brain.${c.note ? "\n" + c.note : ""}\n\n${gsList(c.ids)}\n\nFree, no account, works offline.`, gsUrl(c));
}
function gsSave(c) {
  const i = c.id ? S.cols.findIndex((x) => x.id === c.id) : -1;
  const rec = { id: c.id || uid(), name: (c.name || "My picks").slice(0, 60), note: (c.note || "").slice(0, 200), ids: gsClean(c.ids), at: Date.now() };
  if (i >= 0) S.cols[i] = rec; else S.cols.unshift(rec);
  save(); return rec;
}
function gsCols() {
  if (!S.cols.length) return "";
  return `<section class="gs-cols"><h2>Your collections</h2><ul>${S.cols.map((c) => `<li><button class="gs-open" data-gs-open="${esc(c.id)}"><b>${esc(c.name)}</b><span class="muted sm">${+c.ids?.length || 0} ${c.ids?.length === 1 ? "guide" : "guides"}</span></button><button class="btn ghost sm" data-gs-share="${esc(c.id)}">Share</button></li>`).join("")}</ul></section>`;
}
function gsPickBar() {
  if (!gPick) return "";
  const n = gPick.size;
  return `<div class="gs-bar" role="region" aria-label="Picked guides"><span><b>${n}</b> picked</span><button class="btn ghost sm" id="gs-cancel">Cancel</button><button class="btn primary sm" id="gs-go" ${n ? "" : "disabled"}>Share ${n || ""}</button></div>`;
}
function gsEdit(c) {
  gSet = { ...c };
  $("#gs-h").textContent = c.id ? "Edit collection" : `Share ${c.ids.length} ${c.ids.length === 1 ? "guide" : "guides"}`;
  $("#gs-name").value = c.name || ""; $("#gs-note").value = c.note || "";
  $("#gs-list").textContent = gsList(c.ids, 40);
  $("#gs-del").hidden = !c.id;
  $("#gs-ed form").onsubmit = () => false; // Enter in the name box keeps the sheet open
  $("#gs-ed").showModal(); setTimeout(() => $("#gs-name").focus(), 50);
}
function gsEdBind() {
  const read = () => ({ ...gSet, name: $("#gs-name").value.trim().slice(0, 60), note: $("#gs-note").value.trim().slice(0, 200) });
  $("#gs-share").onclick = () => { const c = gsSave(read()); $("#gs-ed").close(); gPick = null; shareSet(c); if (view === "guides" || view === "gset") { gSet = { ...c }; render(); } };
  $("#gs-save").onclick = () => { const c = gsSave(read()); $("#gs-ed").close(); gPick = null; toast("Saved to Your collections."); if (view === "gset") gSet = { ...c }; render(); };
  $("#gs-del").onclick = async () => { if (!(await confirmBox(`Delete "${gSet.name}"? The guides stay. Only the collection goes.`, "Delete"))) return; S.cols = S.cols.filter((x) => x.id !== gSet.id); save(); $("#gs-ed").close(); gSet = null; go("guides"); toast("Collection deleted."); };
}
function vGset() {
  const c = gSet; if (!c) return vGuides();
  const saved = c.id && S.cols.some((x) => x.id === c.id);
  const G = c.ids.map((id) => GUIDES.find((g) => g.id === id)).filter(Boolean);
  return `<div class="g-toprow"><button class="btn ghost sm" id="gs-back" hidden>← All guides</button></div>
    <section class="list-h"><div><p class="eyebrow">${c.incoming ? "Shared with you" : "Your collection"} · ${G.length} ${G.length === 1 ? "guide" : "guides"}</p><h1>${esc(c.name || "Guides picked for you")}</h1>${c.note ? `<p class="gs-note">${esc(c.note)}</p>` : ""}</div></section>
    <div class="cta-row">${saved ? `<button class="btn ghost" id="gs-edit">Edit</button>` : `<button class="btn primary" id="gs-keep">Save to my collections</button>`}<button class="btn ${saved ? "primary" : "ghost"}" id="gs-sh">Share</button></div>
    <div class="g-grid gs-grid${S.gView === "list" ? " g-list" : ""}">${G.map(gTile).join("")}</div>`;
}
function bGset(m) {
  bindGuideLinks(m);
  $("#gs-back", m).onclick = () => { gSet = null; go("guides"); };
  $("#gs-sh", m).onclick = () => shareSet(gSet);
  const k = $("#gs-keep", m); if (k) k.onclick = () => { gSet = { ...gsSave(gSet), incoming: gSet.incoming }; render(); toast("Saved. It's at the top of the Guides tab."); };
  const e = $("#gs-edit", m); if (e) e.onclick = () => gsEdit(gSet);
}
function gsFromHash() {
  const p = new URLSearchParams(location.hash.slice(1));
  if (p.has("c")) { const k = p.get("c"); if (GRPS.some((x) => x[0] === k)) { gOnly = k; gq = ""; view = "guides"; return true; } return false; }
  if (p.has("s")) {
    const ids = gsClean((p.get("s") || "").split(/[.,]/)); if (!ids.length) return false;
    gSet = { name: (p.get("n") || "").slice(0, 60), note: (p.get("t") || "").slice(0, 200), ids, incoming: true };
    view = "gset"; return true;
  }
  return false;
}
function gsRepaint(m) {
  $$(".gtile.pick", m).forEach((b) => b.setAttribute("aria-pressed", String(gPick.has(b.dataset.guide))));
  $$("[data-gpick-all]", m).forEach((b) => { const L = GUIDES.filter((g) => g.grp === b.dataset.gpickAll); b.textContent = L.every((g) => gPick.has(g.id)) ? "Unpick all" : "Pick all"; });
  const n = gPick.size, go = $("#gs-go", m); $(".gs-bar b", m).textContent = n; go.textContent = "Share " + (n || ""); go.disabled = !n;
}
function bGuides(m) {
  bindGuideLinks(m);
  if (gPick) {
    $$(".gtile", m).forEach((b) => { const id = b.dataset.guide; b.classList.add("pick"); b.setAttribute("aria-pressed", String(gPick.has(id))); b.onclick = () => { gPick.has(id) ? gPick.delete(id) : gPick.add(id); gsRepaint(m); }; });
    $$("[data-gpick-all]", m).forEach((b) => b.onclick = () => { const L = GUIDES.filter((g) => g.grp === b.dataset.gpickAll).map((g) => g.id); const all = L.every((id) => gPick.has(id)); L.forEach((id) => all ? gPick.delete(id) : gPick.add(id)); render(); });
    $("#gs-cancel", m).onclick = () => { gPick = null; render(); };
    $("#gs-go", m).onclick = () => gsEdit({ name: "", note: "", ids: [...gPick] });
  } else {
    const pk = $("#gs-pick", m); if (pk) pk.onclick = () => { gPick = new Set(); render(); };
  }
  $$("[data-gshare-c]", m).forEach((b) => b.onclick = () => shareCat(b.dataset.gshareC));
  $$("[data-sec-src]", m).forEach((b) => b.onclick = () => { const d = b.closest(".g-sec")?.querySelector(".sec-srcs"); if (!d) return; d.open = true; d.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }); d.querySelector("summary")?.focus({ preventScroll: true }); });
  $$("[data-gs-open]", m).forEach((b) => b.onclick = () => { const c = S.cols.find((x) => x.id === b.dataset.gsOpen); if (c) { gSet = { ...c }; go("gset"); } });
  $$("[data-gs-share]", m).forEach((b) => b.onclick = () => { const c = S.cols.find((x) => x.id === b.dataset.gsShare); if (c) shareSet(c); });
  $$("[data-gf]", m).forEach((b) => b.onclick = () => { /* v322: opening a shelf from the front page is a step Back can undo */
    const v = b.dataset.gf, top = NAV[NAV.length - 1];
    if (top && top.v === "guides" && (top.o || "") === v) NAV.pop(); /* v327: going back up to the page you came from */
    else if (!v) { while (NAV.length && NAV[NAV.length - 1].v === "guides") NAV.pop(); }
    else if (!gOnly || /^@[a-z]+$/.test(gOnly) && gOnly !== "@az") NAV.push({ v: "guides", o: gOnly, q: gq, y: window.scrollY, f: navFocusKey() }); /* front page or a family page: Back returns here */
    gOnly = v; render(); window.scrollTo({ top: 0 }); const h = $("#main .g-shelf-h") || $("#main .g-shelves h2"); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } /* v327: keyboard and screen reader land on the new heading */ });
  $$("[data-gnarrow]", m).forEach((b) => b.onclick = () => { gqGrp = b.dataset.gnarrow; render(); $(`[data-gnarrow="${CSS.escape(gqGrp)}"]`)?.focus(); });
  const qx = $("#g-q-x", m); if (qx) qx.onclick = () => { gq = ""; render(); $("#g-q")?.focus(); };
  const rx = $("#g-recent-x", m); if (rx) rx.onclick = () => { S.gRecent = []; save(); render(); toast("Cleared. The guides are still here."); };
  $$("[data-gview]", m).forEach((b) => b.onclick = () => { if ((S.gView === "list") === (b.dataset.gview === "list")) return; S.gView = b.dataset.gview; save(); render(); }); // v194: pictures or list
  const i = $("#g-q", m); i.oninput = () => { gq = i.value; const a0 = i.selectionStart, b0 = i.selectionEnd, dir = i.selectionDirection; render(); const n = $("#g-q"); if (n && n !== document.activeElement) { n.focus(); try { n.setSelectionRange(a0, b0, dir); } catch (_) {} } };
}
/* v78: "When to call 911" note on every Is it...? guide */
const CALL911 = `<aside class="box c911" aria-label="When to call 911"><p class="bx-h">When to call 911</p><ul>
  <li>Chest pain, pressure, or squeezing, even if it comes and goes.</li>
  <li>Trouble breathing, or throat or tongue swelling.</li>
  <li>Stroke signs: face drooping, arm weak, speech slurred, sudden vision or balance loss.</li>
  <li>Passed out, or can't be woken up.</li>
  <li>Sudden confusion with fever, clammy skin, or a racing heart.</li>
  <li>Bleeding that won't stop with firm pressure.</li>
  <li>A seizure in someone who doesn't have them, or one lasting over 5 minutes.</li>
</ul><p class="sm"><b>Not sure? Call anyway.</b> Dispatchers would rather come and not be needed. Don't drive yourself.</p><div class="cta-row"><a class="btn sos" href="tel:911">Call 911</a></div></aside>`;
/* v78: mole photo checker. Photo stays on this device. Never says "it's fine". */
const MOLE_Q = [["a", "A: The two halves don't match"], ["b", "B: The edge is ragged, notched, or blurry"], ["c", "C: More than one color"], ["d", "D: Bigger than a pencil eraser (6 mm)"], ["e", "E: It's changed in size, shape, color, or height"], ["o", "It looks different from my other moles"], ["x", "It itches, bleeds, crusts, or won't heal"]];
let moleDraft = null; // { img, ans:{}, where }
if (!Array.isArray(S.moles)) S.moles = [];
function moleVerdict(ans) {
  const yes = MOLE_Q.filter(([k]) => ans[k] === "y").map(([k]) => k), uns = MOLE_Q.some(([k]) => ans[k] === "u");
  if (yes.includes("x") || yes.includes("e")) return ["soon", "Book a skin check in the next week or two.", "Changing, bleeding, or not healing are the strongest reasons to get it looked at. Tell them which boxes you checked."];
  if (yes.length) return ["book", "Worth a skin check. Book with a dermatologist or your primary doctor.", `You checked ${yes.map((k) => k === "o" ? "odd one out" : k.toUpperCase()).join(", ")}. Not an emergency. Don't let it slide past a few weeks.`];
  if (uns) return ["unsure", "Not sure is a fair answer. Ask someone to look, or book a check.", "Hard-to-see spots, like your back or scalp, are what a skin check is for."];
  return ["watch", "Nothing on the checklist. Keep watching it.", "That doesn't clear it. Recheck in a month, same light, coin next to it, and compare the photos."];
}
function moleTool() {
  if (!Array.isArray(S.moles)) S.moles = [];
  const d = moleDraft, done = d && MOLE_Q.every(([k]) => d.ans[k]), v = done ? moleVerdict(d.ans) : null;
  const past = S.moles.filter((x) => x && typeof x === "object").reverse();
  return `<section class="mole-tool" id="mole-tool" aria-label="Check a mole photo">
    <h2>Check my mole photo</h2>
    <p class="muted sm">Take a photo with a coin or pencil eraser next to it, in good light. Then answer the checklist. The photo stays on this phone. Not medical advice, and not a diagnosis.</p>
    ${d ? `<div class="mole-pic"><img src="${esc(d.img)}" alt="Your mole photo"></div>
      <label class="fld"><span>Where is it? (optional)</span><input id="mole-where" type="text" maxlength="40" placeholder="Left forearm" value="${esc(d.where || "")}"></label>
      <ol class="mole-q">${MOLE_Q.map(([k, l]) => `<li><span>${esc(l)}</span><div class="mq-b" role="group" aria-label="${esc(l)}">${[["y", "Yes"], ["n", "No"], ["u", "Not sure"]].map(([a, t]) => `<button class="chip" data-mq="${k}" data-a="${a}" aria-pressed="${d.ans[k] === a}">${t}</button>`).join("")}</div></li>`).join("")}</ol>
      ${v ? `<div class="mole-v ${v[0]}" aria-live="polite"><p><b>${esc(v[1])}</b></p><p class="sm">${esc(v[2])}</p></div>` : `<p class="muted sm">${MOLE_Q.filter(([k]) => !d.ans[k]).length} left to answer.</p>`}
      <div class="cta-row">${v ? `<button class="btn primary" id="mole-save">Save to compare later</button>` : ""}<button class="btn ghost" id="mole-clear">Start over</button></div>
      <aside class="box dig"><p class="bx-h">Want a second look?</p><p class="sm">This opens Perplexity with the checklist filled in. Attach your photo there. It can describe the photo against ABCDE, but it can't clear a mole.</p>${askBtn(`I'm attaching a photo of a mole${d.where ? " on my " + d.where : ""}. Describe it against the ABCDE melanoma checklist (asymmetry, border, color, diameter, evolving) and say which points look concerning. My own answers: ${MOLE_Q.map(([k, l]) => l.split(":")[0].replace(/^It /, "") + "=" + ({ y: "yes", n: "no", u: "unsure" }[d.ans[k]] || "?")).join(", ")}. Don't diagnose. Tell me how soon to see a dermatologist.`, "Describe my photo on Perplexity")}</aside>`
    : `<label class="btn primary lg mole-pick"><input id="mole-file" type="file" accept="image/*" class="sr">Take or pick a photo</label>`}
    ${past.length ? `<h3>Saved checks</h3><p class="muted sm">Side by side makes changes easier to spot. That's the E.</p><ul class="mole-past">${past.map((x) => `<li><img ${x.pic ? `data-pkey="${esc(x.pic)}"` : `src="${esc(x.img)}"`} alt="Mole photo from ${esc(new Date(x.at).toLocaleDateString())}"><div><b>${esc(x.where || "Mole")}</b><span class="muted sm">${esc(new Date(x.at).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }))}</span><span class="sm">${esc(moleVerdict(x.ans || {})[1])}</span><button class="linkish sm" data-mdel="${esc(x.at)}">Delete</button></div></li>`).join("")}</ul>` : ""}
    <p class="sm">To keep dated photos of one mole, rash, nail mark or other concern and see them side by side, use Skin, hair & nails.</p><button type="button" class="btn ghost" data-go-skin>Open Skin, hair & nails</button>
  </section>`;
}
function moleRedraw() { const el = $("#mole-tool"); if (!el) return; el.outerHTML = moleTool(); bMole($("#main")); hydrate($("#mole-tool")); }
// Mutual aid tools (v132): a help-message builder and a people map. Everything stays on this phone.
const AID_H = [["ride", "Rides", "a ride to an appointment", "a ride"], ["meal", "Meals", "a meal or some groceries", "dropping off a meal or groceries"], ["errand", "Errands", "a quick pickup or drop-off", "an errand while I'm out"], ["talk", "Talking", "a phone call or a short visit", "a call or a visit"], ["chore", "Chores", "a chore at my place", "a chore at your place"], ["pet", "Pets", "help with my pet", "pet care"], ["paper", "Money and paperwork", "sorting out a bill or form", "a bill or form"], ["tech", "Tech", "a tech problem", "a tech problem"], ["sos", "Emergencies", "being on call for me", "being on call for you"]];
const AID_W = [["today", "Today", "today"], ["week", "This week", "this week"], ["soon", "Whenever", "sometime soon"]];
let aidD = { mode: "ask", what: "ride", when: "week", out: true }, aidAdd = { n: "", h: [], in: false };
function aidMsg() {
  const h = AID_H.find((x) => x[0] === aidD.what) || AID_H[0], w = AID_W.find((x) => x[0] === aidD.when)[2];
  return aidD.mode === "offer" ? `Hey, I could help with ${h[3]} ${w}. Want me to? No pressure either way.` : `Hey, could you help me with ${h[2]} ${w}?${aidD.out ? " Totally fine if not." : ""}`;
}
function aidBuilder() {
  const pod = S.pod || [], who = pod.filter((p) => p.h.includes(aidD.what)).map((p) => p.n);
  const chip = (attr, k, l, on) => `<button type="button" class="chip" data-${attr}="${k}" aria-pressed="${on}">${esc(l)}</button>`;
  return `<section class="aid-tool" id="aid-b" aria-label="Help message builder"><h2>Write the text for me</h2>
    <p class="muted sm">Pick a few things and it writes a short message. Nothing is sent until you send it.</p>
    <div class="chips" role="group" aria-label="Ask or offer">${chip("aidm", "ask", "I'm asking", aidD.mode === "ask")}${chip("aidm", "offer", "I'm offering", aidD.mode === "offer")}</div>
    <div class="fld"><span>For</span><div class="chips" role="group" aria-label="What kind of help">${AID_H.map(([k, l]) => chip("aidw", k, l, aidD.what === k)).join("")}</div></div>
    <div class="fld"><span>When</span><div class="chips" role="group" aria-label="When">${AID_W.map(([k, l]) => chip("aidt", k, l, aidD.when === k)).join("")}</div></div>
    ${aidD.mode === "ask" ? `<label class="aid-out"><input type="checkbox" id="aid-out" ${aidD.out ? "checked" : ""}> Add "Totally fine if not."</label>` : ""}
    <p class="aid-msg" id="aid-msg" aria-live="polite">${esc(aidMsg())}</p>
    ${who.length ? `<p class="sm">On your people map for ${esc(AID_H.find((x) => x[0] === aidD.what)[1].toLowerCase())}: <b>${esc(who.join(", "))}</b></p>` : `<p class="muted sm">Tip: add people in Map Your People, and it'll show who's good for this.</p>`}
    <div class="cta-row"><button type="button" class="btn primary" id="aid-share">Send it</button><button type="button" class="btn ghost" id="aid-copy">Copy</button></div></section>`;
}
function aidMap() {
  const pod = S.pod || [], inner = pod.filter((p) => p.in), outer = pod.filter((p) => !p.in);
  const row = (p, i) => `<li><div><b>${esc(p.n)}</b><span class="muted sm">${p.h.length ? esc(p.h.map((k) => AID_H.find((x) => x[0] === k)?.[1]).filter(Boolean).join(", ")) : "Not sure yet"}</span></div><button type="button" class="btn ghost sm" data-aidrm="${i}" aria-label="Remove ${esc(p.n)}">Remove</button></li>`;
  const list = (L, h, empty) => `<h3>${h}</h3>${L.length ? `<ul class="aid-pod">${L.map((p) => row(p, pod.indexOf(p))).join("")}</ul>` : `<p class="muted sm">${empty}</p>`}`;
  return `<section class="aid-tool" id="aid-map" aria-label="Your people map"><h2>Your people map</h2>
    <p class="muted sm">Names stay on this phone. Add as many or as few as you like.</p>
    ${list(inner, "Inner ring: I'd call them in a crisis", "Empty for now. One person is a great start.")}
    ${list(outer, "Outer ring: good for one kind of help", "Neighbors, cousins, the friend with a truck.")}
    <div class="aid-add"><label class="fld"><span>Add someone</span><input id="aid-n" type="text" maxlength="30" placeholder="First name or nickname" value="${esc(aidAdd.n)}"></label>
      <div class="fld"><span>Good for</span><div class="chips" role="group" aria-label="Good for">${AID_H.map(([k, l]) => `<button type="button" class="chip" data-aidh="${k}" aria-pressed="${aidAdd.h.includes(k)}">${esc(l)}</button>`).join("")}</div></div>
      <label class="aid-out"><input type="checkbox" id="aid-in" ${aidAdd.in ? "checked" : ""}> I'd call them in a crisis</label>
      <div class="cta-row"><button type="button" class="btn primary" id="aid-addb">Add to my map</button></div></div></section>`;
}
function aidRedraw(m) { const b = $("#aid-b", m), p = $("#aid-map", m); if (b) b.outerHTML = aidBuilder(); if (p) p.outerHTML = aidMap(); bAid(m); }
function bAid(m) {
  $$("[data-aidm]", m).forEach((b) => b.onclick = () => { aidD.mode = b.dataset.aidm; aidRedraw(m); });
  $$("[data-aidw]", m).forEach((b) => b.onclick = () => { aidD.what = b.dataset.aidw; aidRedraw(m); });
  $$("[data-aidt]", m).forEach((b) => b.onclick = () => { aidD.when = b.dataset.aidt; aidRedraw(m); });
  const o = $("#aid-out", m); if (o) o.onchange = () => { aidD.out = o.checked; aidRedraw(m); };
  const sh = $("#aid-share", m); if (sh) sh.onclick = async () => { const t = aidMsg(); if (navigator.share) { try { await navigator.share({ text: t }); return; } catch (e) { if (e && e.name === "AbortError") return; } } try { await navigator.clipboard.writeText(t); toast("Copied. Paste it into a text."); } catch (e) { toast("Couldn't copy. Long-press the message to copy it."); } };
  const cp = $("#aid-copy", m); if (cp) cp.onclick = async () => { try { await navigator.clipboard.writeText(aidMsg()); toast("Copied. Paste it into a text."); } catch (e) { toast("Couldn't copy. Long-press the message to copy it."); } };
  const n = $("#aid-n", m); if (n) n.oninput = () => { aidAdd.n = n.value; };
  $$("[data-aidh]", m).forEach((b) => b.onclick = () => { const k = b.dataset.aidh; aidAdd.h = aidAdd.h.includes(k) ? aidAdd.h.filter((x) => x !== k) : [...aidAdd.h, k]; b.setAttribute("aria-pressed", String(aidAdd.h.includes(k))); });
  const ib = $("#aid-in", m); if (ib) ib.onchange = () => { aidAdd.in = ib.checked; };
  const ad = $("#aid-addb", m); if (ad) ad.onclick = () => { const nm = (aidAdd.n || "").trim().slice(0, 30); if (!nm) { toast("Add a name first."); $("#aid-n", m)?.focus(); return; }
    S.pod ||= []; if (S.pod.length >= 40) { toast("Your people map is full at 40 people. Remove someone to add another."); return; }
    S.pod.push({ n: nm, h: aidAdd.h.filter((k) => AID_H.some((x) => x[0] === k)), in: !!aidAdd.in }); save(); aidAdd = { n: "", h: [], in: false }; aidRedraw(m); toast(`${nm} added.`); };
  $$("[data-aidrm]", m).forEach((b) => b.onclick = () => { const i = +b.dataset.aidrm, p = S.pod[i]; if (!p) return; S.pod.splice(i, 1); save(); aidRedraw(m); toast(`${p.n} removed.`, () => { S.pod.splice(i, 0, p); save(); aidRedraw(m); }); });
}
if (/[?&]qa\b/.test(location.search)) window.__aid = { S: () => S, GRPS: () => GRPS, ver: () => APP_VER, done: (id) => complete(S.tasks.find((t) => t.id === id)), why: (id) => score(S.tasks.find((t) => t.id === id)).why.map((w) => w.txt), hp: (q) => { const F = hpFind(q); return { soft: F.soft, tools: F.tools.map((x) => x[0]), list: F.list.map((g) => g.id), strong: F.strong.map((g) => g.id), cov: F.strong.slice(0, 4).map((g) => g.id + ":" + g.title.slice(0, 40)), danger: F.danger, crisis: F.crisis, pos: hpPos(q) }; } }; /* v338: test-only read of the ranking reasons (?qa) */
function bMole(m) {
  $$("#mole-tool [data-go-skin]", m).forEach((b) => b.onclick = () => go("skin"));
  const f = $("#mole-file", m);
  if (f) f.onchange = () => { const file = f.files && f.files[0]; if (!file) return;
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => { const k = Math.min(1, 480 / Math.max(img.width, img.height)), c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      moleDraft = { img: c.toDataURL("image/jpeg", 0.72), ans: {}, where: "" }; moleRedraw(); };
    img.onerror = () => { URL.revokeObjectURL(url); toast("Couldn't read that photo. Try another."); };
    img.src = url; };
  const w = $("#mole-where", m); if (w) w.oninput = () => { moleDraft.where = w.value.trim(); };
  $$("[data-mq]", m).forEach((b) => b.onclick = () => { moleDraft.ans[b.dataset.mq] = b.dataset.a; const y = window.scrollY; moleRedraw(); window.scrollTo({ top: y }); });
  const sv = $("#mole-save", m); if (sv) sv.onclick = () => { (async () => { const D = moleDraft, key = NMPic.key("mole"), v = moleVerdict(D.ans)[0]; sv.disabled = true;
    if (!(await photos.set(key, D.img))) { sv.disabled = false; return toast("This phone couldn't save that photo. It may be full."); }
    S.moles.push({ at: Date.now(), pic: key, ans: { ...D.ans }, where: D.where || "" }); moleDraft = null; /* v340: photos live with the other photos, so old checks are no longer dropped after 8 */
    save(); toast(v === "watch" ? "Saved. This doesn't clear it. If it changes, itches or bleeds, get it looked at." : "Saved. Don't wait to take more photos. Book the check."); moleRedraw(); })(); };
  const cl = $("#mole-clear", m); if (cl) cl.onclick = () => { moleDraft = null; moleRedraw(); };
  $$("[data-mdel]", m).forEach((b) => b.onclick = () => { if (!confirm("Delete this skin photo?")) return; NMPic.del(S.moles.find((x) => String(x?.at) === b.dataset.mdel)?.pic); S.moles = S.moles.filter((x) => String(x?.at) !== b.dataset.mdel); save(); moleRedraw(); });
}
/* v331: where this guide lives in the library. These open the shelf; they are not the way you came (that's Back). */
/* v331: related guides, grouped only where the label is true. A family's starter guide is "Before you begin".
   Links back from guides that point here are added, so a pair links both ways. No self, missing or repeat links. */
let G_BACKREL = null;
function gRelHTML(g) {
  if (!G_BACKREL) { G_BACKREL = {}; GUIDES.forEach((x) => (x.rel || []).forEach(([id]) => { (G_BACKREL[id] = G_BACKREL[id] || []).push([x.id, x.title]); })); }
  const seen = new Set([g.id]), out = { before: [], rel: [] };
  [...(g.rel || []), ...(G_BACKREL[g.id] || [])].forEach(([id, l]) => { const t = GUIDES.find((x) => x.id === id); if (!t || seen.has(id)) return; seen.add(id); (G_PIN.has(id) && /start|pick|what/.test(id) && t.grp === g.grp ? out.before : out.rel).push(`<button class="btn ghost" data-guide="${id}">${esc(l || t.title)}</button>`); });
  return (out.before.length ? `<h2>Before you begin</h2><div class="cta-row g-rel">${out.before.join("")}</div>` : "") + (out.rel.length ? `<h2>Related guides</h2><div class="cta-row g-rel">${out.rel.join("")}</div>` : "");
}
function gLoc(g) {
  const sh = shelfOf(g.grp), gr = gGrp(g.grp), subs = Object.keys(GSUB).filter((k) => inSub(k, g) && k !== g.grp);
  if (!sh) return "";
  const b = (k, t) => `<button class="g-loc-b" data-gloc="${esc(k)}">${esc(t)}</button>`;
  return `<p class="g-loc"><span class="g-loc-l">In the library:</span> ${b("@" + sh[0], sh[1])}${gr[1] !== sh[1] ? ` <span aria-hidden="true">›</span> ${b(gr[0], gr[1])}` : ""}${subs.map((k) => ` <span class="g-loc-l">· Also in</span> ${b(k, GSUB[k].name)}`).join("")}</p>`;
}
function vGuide() {
  const g = GUIDES.find((x) => x.id === guideId) || GUIDES[0], n = GUIDES.indexOf(g) + 1;
  return `<article class="guide ${URGENT(g) ? "sos" : ""}">${URGENT(g) && !["trapped", "water", "lost"].includes(g.id) ? SOS_BANNER : ""}
    <div class="g-toprow"><button class="btn ghost sm" id="g-back" hidden>← ${guideFrom === "pet" && petWith ? `${esc(PET.rawName() || "Back")}, to check it off` : guideFrom === "health" ? "Health" : guideFrom === "pf" ? "Pain finder" : guideFrom === "sf" ? "Back to my plan" : guideFrom === "nf" ? "Nerve and skin check" : guideFrom === "brief" ? "Your plan" : guideFrom === "sitrep" ? "Back" : guideFrom === "list" ? "My list" : guideFrom === "dates" ? "Dates" : guideFrom === "money" ? "Money" : guideFrom === "gset" && gSet ? esc((gSet.name || "Collection").slice(0, 28)) : "All guides"}</button><button class="btn ghost sm share" id="g-share"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/></svg>Share this guide</button></div>
    <p class="eyebrow">Field guide ${String(n).padStart(2, "0")} · ${esc(g.short)}</p>
    <h1>${esc(g.title)}</h1>${gLoc(g)}
    <p class="voice big">"${esc(g.voice)}"</p>
    <p class="meta">${g.ongoing ? `About ${g.read || 2} minutes to read. Waiting for help can take much longer.` /* v331: an emergency doesn't end in a set time */ : `${fmtMins(g.mins)} · ${EFF[g.e - 1][1]} effort`}${lastRun(g.id) ? ` · Your last run: ${fmtSecs(lastRun(g.id).total)}` : ""}</p>
    ${g.noimg ? `<aside class="box tip g-keys"><p class="bx-h">Key points</p><ul>${g.callouts.map((c) => `<li>${esc(c)}</li>`).join("")}</ul></aside>` /* v328: guides without a picture yet show the points as text */ : `<figure class="plate">
      <img src="img/g-${g.id}.webp" width="${gDim(g.id)[0]}" height="${gDim(g.id)[1]}" alt="Picture for ${esc(g.title)}. The numbers on the picture match the numbered list under it.">
      <figcaption><ol class="legend">${g.callouts.map((c) => `<li>${esc(c)}</li>`).join("")}</ol></figcaption>
    </figure>`}
    <div class="cta-row">${g.grp === "rel" ? `<button class="btn ghost" data-go-rel>Open the feelings and relationship journal</button>` : ""}${g.id === "nursecheck" ? `<button class="btn primary lg" data-dc>Walk me through it</button>` : ""}${g.id === "socguide" ? `<button class="btn primary lg" data-soc>Open Untangle a thought</button>` : ""}${g.id === "stim" ? `<button class="btn primary lg" data-clk>Open the stim clicker</button>` : ""}${TOY_BR.has(g.id) ? `<a class="btn primary lg" href="#breathe" data-clk="breathe">Breathe with me</a>` : ""}${TOY_G.has(g.id) || TOY_BR.has(g.id) ? `</div>${toyRow(g.id === "stim" ? "All three toys" : "Something for your hands")}<div class="cta-row">` : ""}${g.bud ? `<button class="btn primary lg" data-gbud="${esc(g.bud[1])}">${esc(g.bud[0])}</button>` : ""}${GUIDE_FIT[g.id] ? `<button class="btn ghost lg" ${GUIDE_FIT[g.id][1] ? `data-fit="${esc(GUIDE_FIT[g.id][1])}"` : "data-fitplan"}>${esc(GUIDE_FIT[g.id][0])}</button>` : ""}<button class="btn ${g.id === "socguide" || g.id === "stim" || g.id === "nursecheck" || g.bud ? "ghost" : "primary"} lg" id="g-steps">Step by step</button><button class="btn ghost lg" data-gstart="${esc(g.id)}">Start ${fmtMins(g.mins)} timer</button><button class="btn ghost lg" id="g-add">Add to my list</button></div>
    ${g.grp === "isit" ? CALL911 : ""}${g.id === "isitmole" ? moleTool() : ""}${g.id === "aidask" || g.id === "aidoffer" ? (aidD.mode = g.id === "aidoffer" ? "offer" : "ask", aidBuilder()) : ""}${g.id === "aidpod" ? aidMap() : ""}
    ${RT.guideBox(g.id)}
    ${g.tone && window.NMTone ? NMTone.html() : ""}
    <div class="wt-h"><h2>Walkthrough</h2>${TTS ? `<button class="btn ghost sm st-say" id="g-say" aria-pressed="false">${SAY_ICON}<span>Read aloud</span></button>` : ""}</div>
    <ol class="steps big">${g.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>
    ${g.copy ? `<aside class="box tip g-copy"><p class="bx-h">Message to copy</p>${g.copy.split("\n").map((l) => `<p>${esc(l)}</p>`).join("")}<div class="cta-row"><button class="btn primary" id="g-copy">Copy message</button></div></aside>` : ""}
    ${g.more ? `<h2>More detail</h2><p class="muted sm">Optional. Open only the parts you need. The checklists are for reading. Nothing here gets saved or ticked off.</p>${g.more.map((s, i) => `<details class="fold g-more"><summary><b>${i + 1}. ${esc(s.h)}</b></summary>${s.p.map((x) => `<p>${esc(x)}</p>`).join("")}${s.ck?.length ? `<p class="bx-h">${esc(s.ckh || "Checklist")}</p><ul class="trip-ck">${s.ck.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}</details>`).join("")}` : ""}
    ${g.vcare ? `<aside class="box warn g-vcare" aria-label="Look after your voice"><p class="bx-h">Look after your voice</p><ul>${g.vcare.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></aside>` : ""}
    <aside class="box tip"><p class="bx-h">Shortcut</p><p>${esc(g.cheese)}</p></aside>
    ${gRelHTML(g)}
    <aside class="box warn"><p class="bx-h">Don't</p><ul>${g.avoid.map((a) => `<li>${esc(a)}</li>`).join("")}</ul></aside>
    <h2>Sources</h2>
    ${g.sources.length ? "" : `<p class="muted sm">No outside source. This is Spare Brain's own reflection prompt.</p>`}<ul class="srcs">${g.sources.map(([t, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join("")}</ul>
    ${g.checked ? `<p class="muted fine">${g.checkNote ? esc(g.checkNote) : `Sources checked ${esc(g.checked)}. Rules change, so check the official sites before you book.`}</p>` : ""}
    <aside class="box dig g-dig"><p class="bx-h">Dig deeper</p><p>Opens a Perplexity search about this guide's topic. Nothing from your check-in goes unless you tick it.</p>${hpAsk(gAskQ(g), false, "g:" + g.id, "Dig deeper on Perplexity")}</aside>
    ${URGENT(g) || g.id === "support" ? `<p class="muted fine">Field guides are a memory aid, not training or medical advice. A CPR or Stop the Bleed class is the real upgrade.</p>` : ""}
  </article>`;
}
function bGuide(m) {
  bindGuideLinks(m);
  { const g = GUIDES.find((x) => x.id === guideId) || GUIDES[0], d = $(".g-dig", m); if (d) hpBindCtx(d, gAskQ(g), "g:" + g.id); }
  $$("[data-gloc]", m).forEach((b) => b.onclick = () => { b.focus({ preventScroll: true }); gq = ""; gOnly = b.dataset.gloc; go("guides"); }); /* v331: opens that shelf; Back still returns to this guide */
  if ($("#mole-tool", m)) bMole(m);
  if ($("#aid-b", m) || $("#aid-map", m)) bAid(m);
  $("#g-back", m).onclick = () => { if (guideFrom === "pet" && petWith) { const w = petWith; petWith = null; PET.setStay(w); go("pet"); return; } go(["brief", "sitrep", "list", "dates", "money", "health", "pf", "sf", "nf"].includes(guideFrom) || (guideFrom === "gset" && gSet) ? guideFrom : "guides"); };
  const g = GUIDES.find((x) => x.id === guideId) || GUIDES[0];
  $("#g-share", m).onclick = () => shareLink(`Spare Brain: ${g.title}`, `${g.title}. Quick steps with a picture, from Spare Brain. Works offline.`, `${SHARE_URL}#g=${g.id}`);
  $("#g-steps", m).onclick = () => openSteps(g);
  const gc = $("#g-copy", m); if (gc) gc.onclick = async () => { try { await navigator.clipboard.writeText(g.copy); toast(/\[|_{2,}/.test(g.copy) ? "Copied. Fill in the blanks, then paste it into a message." : "Copied. Paste it into a message."); } catch (e) { toast("Couldn't copy. Long-press the message to copy it."); } };
  $$("[data-gbud]", m).forEach((b) => b.onclick = () => { const a = b.dataset.gbud; go("money"); if (a !== "open") setTimeout(() => bAct(a), 60); });
  const gs = $("#g-say", m);
  if (gs) gs.onclick = () => {
    if (gs.getAttribute("aria-pressed") === "true") { hush(); return; }
    const parts = [g.title + ".", ...g.steps.map((x, i) => `Step ${i + 1}. ${x}`), "Shortcut. " + g.cheese];
    sayAll(parts, gs);
  };
  $("#g-add", m).onclick = (e) => {
    const cat = { pain: "medical", meds: "medical", fatigue: "selfcare", anxious: "selfcare", sleep: "selfcare", hungry: "selfcare", lonely: "social", money: "money", inbox: "work", deadline: "work", study: "work", call: "errands", waiting: "errands", bored: "fun", mess: "home", maint: "home", leak: "home", power: "home", gokit: "home", lostwallet: "money", scam: "money", carbreak: "errands", budget: "money", credit: "money", medbill: "money", complaint: "errands", jump: "errands", flat: "errands", toilet: "home", lease: "home", water: "home", hardtalk: "social", apology: "social", listen: "social", support: "social", boundary: "selfcare" }[g.id] || (g.grp === "money" || g.grp === "paper" ? "money" : g.grp === "meds" ? "medical" : g.grp === "make" ? "fun" : g.grp === "tech" ? "home" : "selfcare");
    S.tasks.push(newTask({ title: g.title, cat, mins: QMINS.find((x) => x >= g.mins) || 120, eff: g.e, imp: 2, notes: g.steps.join("\n"), photo: g.noimg ? undefined : { kind: "url", src: `img/g-${g.id}.webp` }, ar: 0.75, guide: g.id }));
    S.started = true; save(); e.target.textContent = "On your list"; e.target.disabled = true; toast("Added, steps and all.");
  };
}

/* v236: one task screen. Tapping a task anywhere opens this: details and Done / Edit / Break up top, the guide or steps below. */
function openTask(t) { if (!t) return; if (view !== "pet") taskPet = null; if (view !== "task") taskFrom = view; taskId = t.id; go("task"); }
/* What this task's record does and doesn't say. A dose left unmarked isn't shown as taken, and a meds task with no Meds link never adds a dose. */
function medNote(t) {
  if (!isMed(t)) return ""; const l = lastDone(t), N = [];
  if (l?.un) N.push(`When you checked off ${occLbl(l.o, t.at)}, ${occLbl(l.un, t.at)} was left unmarked. There's no record of whether it was taken.`);
  if (!t.trk && NMT.uses("meds")) N.push("This task isn't linked to Meds in Quick log. Checking it off marks the task done, but doesn't log a dose.");
  return N.map((x) => `<p class="muted sm tk-med">${esc(x)}</p>`).join("");
}
function vTask() {
  const t = S.tasks.find((x) => x.id === taskId); if (!t) return `<p class="muted">That task isn't on your List anymore. It may have been deleted or finished.</p>`;
  const g = gOf(t), steps = (t.notes || "").split("\n").map((x) => x.trim()).filter(Boolean), mini = !!S.tkMin, bn = PET.hb() === "around" && PET.rawName();
  const start = DC.isHc(t) ? "Walk me through it" : t.fit ? "Open the exercise" : t.toy ? "Open a toy" : startLbl(t);
  let body = "";
  if (g) { guideId = g.id; guideFrom = "task"; body = `${RT.cmfHas(t) ? `<aside class="box tip tk-cmf"><p><b>${esc(RT.CMF[0])}</b></p><p class="sm">${esc(RT.CMF[1])}</p></aside>` : ""}<div class="tk-g ${g.title.trim().toLowerCase() === t.title.trim().toLowerCase() ? "same" : ""}">${vGuide()}</div>`; }
  else body = `${t.photo ? `<div class="next-photo">${annoHTML(t, { btn: true })}</div>` : ""}${steps.length ? `<h2>Steps</h2><ol class="steps big">${steps.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>` : ""}`;
  if (t.dpic) body = `<div class="dn-row tk-dn"><h2>Done looks like this</h2>${NMPic.thumb(t.dpic, "Done looks like this: " + t.title, t.dar, "xl")}<span class="muted sm">Tap the picture to see it bigger.</span></div>` + body;
  const pd = [["For", txt(t.who)], ["How far along", txt(t.prog)]].filter((x) => x[1]);
  return `<article class="next tk ${mini ? "mini" : ""}" aria-labelledby="tk-t">
    <div class="next-h"><p class="eyebrow">Your task</p><button class="linkish tk-sz" id="tk-sz" aria-expanded="${!mini}">${mini ? "Show details" : "Hide details"}</button></div>
    <h1 id="tk-t">${esc(t.title)}</h1>
    ${medNote(t)}
    ${mini ? "" : `<p class="meta tk-m">${taskMeta(t)}</p>${pd.length ? `<dl class="tk-pd">${pd.map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl>` : ""}${bn ? `<p class="muted sm">${esc(PET.rawName())} is right here with you.</p>` : ""}`}
    ${t.later && !t.done ? `<div class="box tip tk-later" role="status"><p><b>Saved for later.</b> It stays out of your Top 3, Just tell me what to do, and daily plans.</p><button class="btn primary sm" data-unlater="${esc(t.id)}">Make active</button></div>` : ""}
    <div class="tk-acts"><button class="btn good lg" data-tk-done><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5 9-11"/></svg>${isLong(t) ? "Whole project done" : "Done"}</button><button class="btn ghost lg" data-act="edit" data-id="${esc(t.id)}">Edit details</button><button class="btn ghost lg" data-tk-brk>Take a break</button></div>
    ${mini ? "" : `<div class="tk-acts2">${g && !DC.isHc(t) && !t.fit && !t.toy ? "" : `<button class="btn primary" data-act="start" data-id="${esc(t.id)}">${esc(start)}</button>`}${t.later ? "" : `<button class="btn ghost sm" data-act="snooze" data-id="${esc(t.id)}" aria-expanded="${snoozeOpen}">Snooze</button>${dtBtn(t, "sm")}`}</div>
    <div class="snooze" ${snoozeOpen ? "" : "hidden"}><button class="btn ghost sm" data-sn="rest" data-id="${esc(t.id)}">Skip today</button><span class="lbl">Snooze until</span><button class="btn ghost sm" data-sn="hour" data-id="${esc(t.id)}">1 hour</button><button class="btn ghost sm" data-sn="tonight" data-id="${esc(t.id)}">Tonight</button><button class="btn ghost sm" data-sn="tomorrow" data-id="${esc(t.id)}">Tomorrow</button><button class="btn ghost sm" data-sn="week" data-id="${esc(t.id)}">Next week</button></div>`}
  </article>
  ${body}
  ${g || steps.length > 3 ? `<div class="tk-acts tk-end"><button class="btn good lg" data-tk-done>Done, check it off</button><button class="btn ghost lg" data-tk-brk>Take a break</button></div>` : ""}`;
}
function bTask(m) {
  const t = S.tasks.find((x) => x.id === taskId);
  $$("[data-unlater]", m).forEach((b) => b.onclick = () => makeActive(S.tasks.find((x) => x.id === b.dataset.unlater)));
  if (t && gOf(t)) bGuide(m);
  bindActs(m);
  $$("[data-tk-done]", m).forEach((b) => b.onclick = () => { if (!t) return; withOcc(t, (o) => { complete(t, 0, false, o); if (taskPet) { const w = taskPet, n = NAV[NAV.length - 1]; taskPet = null; if (n && n.v === "pet") NAV.pop(); PET.setStay(w); go("pet", { back: 1 }); window.scrollTo(0, 0); return; } navBack(); }); });
  $$("[data-tk-brk]", m).forEach((b) => b.onclick = () => { taskPet = null; petWith = null; toast("Opening Toys for your break. This task is still on your List."); go("toys", { root: 1 }); }); // v237: a break lands on Toys
  const sz = $("#tk-sz", m); if (sz) sz.onclick = () => { S.tkMin = !S.tkMin; save(); render(); };
}

/* Task card */
function card(r, label = "Your next move", note = "", hdr = "") {
  const t = r.t, G = gOf(t), nb = RT.cmfStrip(t.notes), steps = (G && nb.trim() === G.steps.join("\n").trim() ? (RT.cmfHas(t) ? RT.CMF.join("\n") : "") : (t.notes || "")).split("\n").map((s) => s.trim()).filter(Boolean); /* v324: the comfort check still shows when the guide's own steps are skipped */ // v240: the guide sits in the card, so skip steps it already shows
  const nag = (t.skips || 0) >= 3 ? `<div class="nag"><b>You've passed on this ${esc(t.skips)} times.</b> Make it smaller, snooze it, or delete it. All fine answers. <button class="linkish" data-act="edit" data-id="${esc(t.id)}">Edit it</button></div>` : "";
  return `<article class="next" aria-live="polite" aria-labelledby="nx-t">
    <div class="next-h"><p class="eyebrow">${esc(label)}</p>${catChip(t.cat)}${hdr}</div>
    ${note}<h1 id="nx-t">${esc(t.title)}</h1>
    <p class="meta">${[dueL(t), spentL(t, stats(t).avg ? "Usually " : ""), effL(t), t.rep ? "Repeats" : ""].filter(Boolean).map(esc).join(" · ")}</p>
    ${nag}
    <div class="next-grid ${t.photo && !G ? "" : "nophoto"}">
      ${G ? "" : t.photo ? `<div class="next-photo">${annoHTML(t, { btn: true })}${gOf(t) ? `<button class="btn ghost sm" data-guide="${esc(t.guide)}">Open the full guide</button>` : ""}</div>` : gOf(t) ? `<div class="next-photo"><button class="btn ghost sm" data-guide="${esc(t.guide)}">Open the full guide</button></div>` : ""}
      <div class="next-side">
        ${(() => { const ei = steps.findIndex((s) => /^easier way:?$/i.test(s)), main = ei < 0 ? steps : steps.slice(0, ei), ez = ei < 0 ? [] : steps.slice(ei + 1); // v259: "Easier way" is a heading, not a step
          return (main.length ? `<h2>Steps</h2><ol class="steps">${main.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>` : "") + (ez.length ? `<h2>Easier way</h2><ul class="steps ez">${ez.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>` : ""); })()}
        ${t.dpic ? `<h2>Done looks like this</h2><div class="dn-row">${NMPic.thumb(t.dpic, "Done looks like this: " + t.title, t.dar, "xl")}<span class="muted sm">Tap to see it big.</span></div>` : ""}
        <h2>Why this one</h2>
        <ul class="why">${r.why.map((w) => `<li class="${w.up ? "up" : "down"}">${esc(w.txt)}</li>`).join("")}</ul>
      </div>
    </div>
    <div class="acts">
      <button class="btn primary lg" data-act="start" data-id="${esc(t.id)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5v14l12-7z"/></svg>${DC.isHc(t) ? "Walk me through it" : t.toy ? "Open a toy" : esc(startLbl(t))}</button>
      <button class="btn good lg" data-act="done" data-id="${esc(t.id)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5 9-11"/></svg>${isLong(t) ? "Whole project done" : "Done"}</button>
      <button class="btn ghost lg" data-act="skip" data-id="${esc(t.id)}">Not now</button>
      <button class="btn ghost lg" data-act="edit" data-id="${esc(t.id)}">Edit details</button>
      <button class="btn ghost lg" data-act="snooze" data-id="${esc(t.id)}" aria-expanded="${snoozeOpen}">Snooze</button>
      ${dtBtn(t, "lg")}
    </div>
    <div class="snooze" ${snoozeOpen ? "" : "hidden"}>
      <button class="btn ghost sm" data-sn="rest" data-id="${esc(t.id)}">Skip today</button>
      <span class="lbl">Snooze until</span>
      <button class="btn ghost sm" data-sn="hour" data-id="${esc(t.id)}">1 hour</button>
      <button class="btn ghost sm" data-sn="tonight" data-id="${esc(t.id)}">Tonight</button>
      <button class="btn ghost sm" data-sn="tomorrow" data-id="${esc(t.id)}">Tomorrow</button>
      <button class="btn ghost sm" data-sn="week" data-id="${esc(t.id)}">Next week</button>
    </div>
  ${G ? (guideId = G.id, guideFrom = "brief", `<div class="tk-g nx-g ${G.title.trim().toLowerCase() === t.title.trim().toLowerCase() ? "same" : ""}">${vGuide()}</div><div class="tk-acts tk-end"><button class="btn good lg" data-act="done" data-id="${esc(t.id)}">Done, check it off</button></div>`) : ""}
  </article>`;
}
function after(list) {
  if (!list.length) return "";
  return `<section class="after"><h2>Also on your list, in order</h2><ol class="rank">${list.map((r) => `<li class="${r.fits ? "" : "nofit"}">
    <button class="row" data-act="open" data-id="${esc(r.t.id)}"><span class="r-t">${esc(r.t.title)}</span><span class="r-m">${catChip(r.t.cat)}<span>${esc([dueL(r.t), spentL(r.t)].filter(Boolean).join(" · "))}</span>${r.fits ? "" : `<span class="tag">${esc(r.why.find((w) => !w.up && w.k !== "cat")?.txt.split(",")[0] || "Not now")}</span>`}</span></button></li>`).join("")}</ol>
    <p class="muted sm">Ranked by due date, importance, how long it's waited, and whether it fits your time and energy. <button class="linkish" data-go="more" data-open="m-pts">How the app picks your next task</button></p></section>`;
}
function bindActs(m) {
  const find = (id) => S.tasks.find((t) => t.id === id);
  $$("[data-act]", m).forEach((b) => b.onclick = () => {
    const t = find(b.dataset.id), a = b.dataset.act;
    if (a === "add") openEditor();
    if (a === "adddate") dtEdit(null);
    else if (a === "edit") openEditor(t);
    else if (a === "open") openTask(t);
    else if (a === "done") complete(t);
    else if (a === "skip") skip(t);
    else if (a === "start" && (DC.isHc(t) || t.fit)) walkIn(t);
    else if (a === "start" && t.toy) toyStart(t);
    else if (a === "start") openFocus(t);
    else if (a === "remind") openRemind(t);
    else if (a === "todates") dtFromTask(t);
    else if (a === "snooze") { snoozeOpen = !snoozeOpen; render(); }
      });
  $$("[data-sn]", m).forEach((b) => b.onclick = () => snooze(find(b.dataset.id), b.dataset.sn));
  $$("[data-hs]", m).forEach((b) => b.onclick = () => { if (b.dataset.hs === "min") S.hsMin = b.dataset.id; else delete S.hsMin; save(); render(); }); // v259: minimize the head start card (stays minimized for that task)
  $$("[data-go]", m).forEach((b) => b.onclick = () => { go(b.dataset.go); const o = b.dataset.open && document.getElementById(b.dataset.open); if (o) { o.open = true; M_OPEN.add(o.id); setTimeout(() => o.scrollIntoView({ block: "start" }), 0); } }); /* v327: a link can open its folded section */
}

/* List */
// v246: List filters. Availability (Any day / Can do today) AND categories (any of the picked ones).
// Kept in memory only. Filtering never touches task data.
let listAv = "any", listCats = new Set();
// Can this task be done before its date? Set per task (t.early), or a careful guess when unset:
// repeats, timed tasks, and medical tasks wait for their day (appointments, scheduled repeats). Other one-off tasks can be done early.
const earlyGuess = (t) => !(t.rep > 0 || t.rt || t.at || t.cat === "medical");
const canEarly = (t) => typeof t.early === "boolean" ? t.early : earlyGuess(t);
// Can do today: whole-day view. Ignores the clock, energy, and place. Future-dated tasks only count if they can be done early.
// Done, snoozed ("Not today"), and finished repeats are already off the main list.
const avToday = (t) => { const d = dueDays(t.due); return d == null || d <= 0 || canEarly(t); };
// v247 Due today: dated today or overdue, repeating or not. Ignores the clock. No-date and future tasks stay out.
const dueTodayT = (t) => { const d = dueDays(t.due); return d != null && d <= 0; };
const AVF = { today: avToday, due: dueTodayT };
function vList() {
  // v337: List browsing shows saved-for-later entries as normal rows. Only this view adds them; ranked() and every picker still leave them out.
  const lx = { ...S.ctx, cat: "any" }, sv = S.tasks.filter((t) => !t.done && t.later && !(t.snooze && t.snooze > Date.now())).map((t) => ({ t, ...score(t, lx) }));
  const R0 = [...ranked(lx, false), ...sv].sort((a, b) => (b.fits - a.fits) || (b.s - a.s)), rest = R0.filter((r) => repResting(r.t)).sort((a, b) => (a.t.due || "").localeCompare(b.t.due || "")), R = R0.filter((r) => !repResting(r.t));
  [...listCats].forEach((k) => { if (!CATS[k]) listCats.delete(k); });
  const RA = AVF[listAv] ? R.filter((r) => AVF[listAv](r.t)) : R;
  const shown = listOrder(RA.filter((r) => !listCats.size || listCats.has(r.t.cat)));
  const counts = {}; RA.forEach((r) => counts[r.t.cat] = (counts[r.t.cat] || 0) + 1);
  const hasCat = {}; R.forEach((r) => hasCat[r.t.cat] = 1);
  const nAct = R.filter((r) => !r.t.later).length, nToday = R.filter((r) => avToday(r.t)).length, nDue = R.filter((r) => dueTodayT(r.t)).length, filt = listAv !== "any" || listCats.size > 0;
  const snoozed = S.tasks.filter((t) => !t.done && t.snooze && t.snooze > Date.now());
  const done = S.tasks.filter((t) => t.done).sort((a, b) => b.done - a.done);
  const doneToday = done.filter((t) => t.done >= today0()).length + S.tasks.filter((t) => !t.done && t.rep > 0 && (t.lastDone || 0) >= today0()).length;
  const emptyF = listCats.size ? "No tasks match these filters." : listAv === "today" ? "Nothing on your list is available to do today." : listAv === "due" ? "Nothing on your list is due today or overdue." : "No tasks match these filters.";
  return `<section class="list-h">
      <div><h1>Your list</h1><p class="muted">${nAct} to do${doneToday ? ` · ${doneToday} done today` : ""}. ${S.lastSitrep ? "Ranked for your last check-in." : "No check-in yet, so time and energy are a guess."}</p></div>
      <div class="cta-row"><button class="btn ghost" data-go-rt>Routines</button><button class="btn ghost" data-act="adddate">Add a date</button><button class="lnk wit-l" data-wit-pop="both">What are these?</button><button class="btn primary" data-act="add"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>Add task</button></div>
    </section>
    ${mealAsk()}${dtListBox()}
    ${vTop3(true)}
    ${R.length || filt ? `<div class="lf" role="group" aria-label="Filters">
    <div class="lf-r"><div class="chips lf-av" role="radiogroup" aria-label="When">
      <button role="radio" aria-checked="${listAv === "any"}" data-lav="any">Any day</button>
      <button role="radio" aria-checked="${listAv === "due"}" data-lav="due">Due today <b>${nDue}</b></button>
      <button role="radio" aria-checked="${listAv === "today"}" data-lav="today">Can do today <b>${nToday}</b></button>
    </div></div>
    <div class="chips filt" role="group" aria-label="Categories. Pick one or more.">
      <button aria-pressed="${!listCats.size}" data-lc="all">All <b>${RA.length}</b></button>
      ${Object.entries(CATS).filter(([k]) => hasCat[k] || listCats.has(k) || catMine(k)).map(([k, v]) => `<button aria-pressed="${listCats.has(k)}" data-lc="${k}" style="--cc:${v.color}"><i></i>${esc(v.label)} <b>${counts[k] || 0}</b></button>`).join("")}
    </div>
    <button type="button" class="lnk lf-cats" data-cats>Add or change categories</button>
    ${filt ? `<div class="lf-r"><p class="muted sm lf-n" aria-live="polite">Showing ${shown.length} of ${R.length}.</p><button class="lnk lf-clr" data-lf-clr>Clear filters</button></div>` : ""}</div>` : ""}
    ${shown.length ? `<ol class="tasks">${shown.map((r, i) => taskRow(r.t, i + 1, r)).join("")}</ol>`
      : filt && R.length ? `<div class="empty sm lf-empty"><p>${emptyF}</p><div class="cta-row">${listAv !== "any" ? `<button class="btn ghost" data-lav="any">Show any day</button>` : ""}<button class="btn ghost" data-lf-clr>Clear filters</button></div></div>`
      : `<div class="empty sm"><p class="muted">Nothing here.</p><div class="cta-row"><button class="btn ghost" data-act="add">Add one</button></div></div>`}
    ${rest.length ? `<details class="grp" id="rep-rest"><summary>Done for now (${rest.length})</summary><p class="muted sm grp-n">Repeating tasks you finished. Each one comes back on its next date.</p><ol class="tasks">${rest.map((r) => taskRow(r.t, null, null, "resting")).join("")}</ol></details>` : ""}
    ${snoozed.length ? `<details class="grp"><summary>Snoozed (${snoozed.length})</summary><ol class="tasks">${snoozed.map((t) => taskRow(t, null, null, "snoozed")).join("")}</ol></details>` : ""}
    ${done.length ? `<details class="grp"><summary>Done (${done.length})</summary><ol class="tasks">${done.slice(0, 30).map((t) => taskRow(t, null, null, "done")).join("")}</ol><button class="btn ghost sm" id="clear-done">Clear done tasks</button></details>` : ""}`;
}
const gOf = (t) => (t.guide && GUIDES.find((x) => x.id === t.guide)) || null;
function taskRow(t, rank, r, state = "") {
  const st = stats(t);
  const meta = [state === "resting" ? ((t.lastDone || 0) >= today0() ? "Done today · back " : "Back ") + whenLabel(t.due, t.at) : t.later ? laterDate(t) : dueL(t), spentL(t, st.avg ? "Usually " : ""), t.where && t.where !== "any" ? (WHERE.find((w) => w[0] === t.where)?.[1] || String(t.where)) : "", st.done ? `Done ${st.done}×` : "", t.imp === 3 ? "High importance" : "", dtOfTask(t) ? "In Dates" : "", !t.ev && !state && (dueDays(t.due) ?? 0) > 0 ? (canEarly(t) ? "OK to do early" : "Waits for its date") : "", t.rep === 1 && t.dow?.length ? RT.daysTxt(t.dow) : t.rep ? "Repeats" : "", RT.listTag(t), txt(t.who) && "For " + txt(t.who), txt(t.prog)].filter(Boolean);
  const overdue = !isEv(t) && dueDays(t.due) != null && dueDays(t.due) < 0 && !t.done && !t.later;
  return `<li class="task ${state} ${overdue ? "overdue" : ""}">
    ${state === "resting" ? `<button class="chk on" data-repundo="${esc(t.id)}" aria-label="Undo: mark ${esc(t.title)} not done"><svg viewBox="0 0 24 24"><path d="m5 12 5 5 9-11"/></svg></button>`
      : state === "done" ? `<button class="chk on" data-undone="${esc(t.id)}" aria-label="Mark ${esc(t.title)} not done"><svg viewBox="0 0 24 24"><path d="m5 12 5 5 9-11"/></svg></button>`
      : `<button class="chk" data-done="${esc(t.id)}" aria-label="Mark ${esc(t.title)} done"><svg viewBox="0 0 24 24"><path d="m5 12 5 5 9-11"/></svg></button>`}
    <button class="task-b" data-act="open" data-id="${esc(t.id)}">
      <span class="task-t">${rank ? `<span class="rk">${rank}</span>` : ""}${esc(t.title)}</span>
      <span class="task-m">${catChip(t.cat)}${meta.map((x) => `<span>${esc(x)}</span>`).join("")}${state === "snoozed" ? `<span>Back ${esc(new Date(t.snooze).toLocaleString(undefined, { weekday: "short", hour: "numeric" }))}</span>` : ""}${r && !r.fits && !(r.later && canEarly(t)) ? `<span class="tag">${r.later ? "Not yet" : "Doesn't fit now"}</span>` : ""}</span>
    </button>
    ${gOf(t) ? `<button class="g-link" data-guide="${esc(t.guide)}" aria-label="Open guide: ${esc(gOf(t).title)}">${t.photo ? `<span class="thumb">${annoHTML(t, { cls: "sm" })}</span>` : `<span class="g-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 4h10a4 4 0 0 1 4 4v12H9a4 4 0 0 1-4-4z"/><path d="M9 4v12"/></svg></span>`}<span class="g-lt">Open guide</span></button>`
      : t.photo ? `<div class="thumb" aria-hidden="true">${annoHTML(t, { cls: "sm" })}</div>` : ""}
    ${state === "snoozed" ? `<button class="btn ghost sm" data-unsnooze="${esc(t.id)}">Wake up</button>` : ""}
    ${state === "done" ? `<button class="btn ghost sm" data-again="${esc(t.id)}">Do again</button>` : ""}
  </li>`;
}
function bList(m) {
  const dm3 = $("#t3-demo", m); if (dm3) dm3.onclick = () => { loadDemo(); save(); render(); toast("Example tasks added."); };
  bindActs(m); bindGuideLinks(m); bDtRows(m); bWit(m);
  $$("[data-cats]", m).forEach((b) => b.onclick = () => catOpen());
  const lfKeep = (sel) => { render(); requestAnimationFrame(() => document.querySelector(sel)?.focus({ preventScroll: true })); };
  $$("[data-lc]", m).forEach((b) => b.onclick = () => { const k = b.dataset.lc; if (k === "all") listCats.clear(); else if (listCats.has(k)) listCats.delete(k); else listCats.add(k); lfKeep(`[data-lc="${k}"]`); });
  $$("[data-lav]", m).forEach((b) => b.onclick = () => { listAv = b.dataset.lav; lfKeep(`.lf-av [data-lav="${listAv}"]`); });
  $$("[data-lf-clr]", m).forEach((b) => b.onclick = () => { listAv = "any"; listCats.clear(); lfKeep('.lf-av [data-lav="any"]'); });
  $$("[data-done]", m).forEach((b) => b.onclick = () => complete(S.tasks.find((t) => t.id === b.dataset.done)));
  $$("[data-undone]", m).forEach((b) => b.onclick = () => { const t = S.tasks.find((x) => x.id === b.dataset.undone); if (!t) return; const d = [...(t.log || [])].reverse().find((x) => x.a === "done"); if (!undoDone(t, d?.cid)) t.done = null; save(); render(); toast("Back on your list."); });
  $$("[data-again]", m).forEach((b) => b.onclick = () => {
    const o = S.tasks.find((x) => x.id === b.dataset.again);
    const t = newTask({ ...JSON.parse(JSON.stringify(o)), id: uid(), created: Date.now(), done: null, snooze: null, skips: 0, due: null });
    delete t.ev; if (o.ev) delete t.early; delete t.prog; /* v344: a new copy starts its own progress */
    if (o.photo?.kind === "idb") t.photo = { ...o.photo };
    delete t.later; // v335: Do again puts the new copy on the active list
    S.tasks.push(t); o.again = true; save(); render(); toast(`Back on your list. ${stats(t).avg ? `Usually takes you ${fmtMins(stats(t).avg)}.` : ""}`);
  });
  $$("[data-repundo]", m).forEach((b) => b.onclick = () => {
    const t = S.tasks.find((x) => x.id === b.dataset.repundo); if (!t) return;
    const d = [...(t.log || [])].reverse().find((x) => x.a === "done"); if (d?.cid) { undoDone(t, d.cid); render(); toast("Undone. It's back on your list."); return; }
    const L = t.log || [], i = L.map((x) => x.a).lastIndexOf("done"); if (i >= 0) L.splice(i, 1);
    t.due = isoOff(0); t.lastDone = [...L].reverse().find((x) => x.a === "done")?.at || 0;
    save(); render(); toast("Back on your list for today.");
  });
  $$("[data-unsnooze]", m).forEach((b) => b.onclick = () => { const t = S.tasks.find((x) => x.id === b.dataset.unsnooze); t.snooze = null; save(); render(); });
  const cd = $("#clear-done", m);
  if (cd) cd.onclick = async () => { if (await confirmBox("Clear all done tasks? Repeating tasks aren't affected.", "Clear")) { const gone = S.tasks.filter((t) => t.done); S.tasks = S.tasks.filter((t) => !t.done); const sv = save(); render(); if (sv !== "ok" && store.persistent) toast("Cleared, but this phone didn't save it. Make a backup soon."); PICQ.drop(...gone.flatMap(picsOf)); } };
}

/* More */
const M_OPEN = new Set(); document.addEventListener("toggle", (e) => { const d = e.target; if (d.matches?.("details.m-fold")) d.open ? M_OPEN.add(d.id) : M_OPEN.delete(d.id); }, true); /* v327: Settings rows stay open across re-renders */
const mFold = (id, t, n, body) => `<details class="fold m-fold" id="${id}"${M_OPEN.has(id) ? " open" : ""}><summary><b>${t}</b><span class="muted sm">${n}</span></summary><div class="m-fold-b">${body}</div></details>`;
function vMore() {
  return `<section class="more">
    <h1 tabindex="-1">Settings and backup</h1>
    ${aboutBox()}
    ${pickBox()}
    <h2>Appearance</h2>
    ${mFold("m-cth", "Color theme", `Now: <span id="th-n">${cth()[1]}</span>`, cthBox())}
    <div id="m-look">${lookBox()}</div>
    ${tsBox()}
    <h2>Your data</h2>
    <p class="muted">Your data is saved on this phone. No account. A few optional features use the internet, and only if you use them:</p>${PRIV_LIST}<p class="muted">Back up if you switch phones or clear your browser. The backup file has everything: tasks, trackers, settings, photos, and your Bubble Crawl game. For just the game, use Bag > Game save code inside Bubble Crawl.</p>
    ${S.rel?.e?.length || S.rel?.draft?.txt ? `<p class="bak-warn sm" role="note"><b>Your backup includes your relationship and feelings journal.</b> That's sensitive personal data, saved as plain unencrypted text (a JSON file). Anyone who opens the file can read it. Deleting an entry in the app doesn't erase copies in backups or exports you already saved.</p>` : ""}
    <p class="keep-line muted sm" id="m-keep">${keepLine()}</p>
    <p class="bak-line">Last backup file made: <b>${esc(bakAgo())}</b></p>
    <label class="bak-tog"><input type="checkbox" id="m-bak-on" ${S.bak.on ? "checked" : ""}> Remind me to back up once a month</label>
    <div class="cta-row">
      <button class="btn ghost" id="m-export" data-bak="now">Download backup</button>
      <a class="btn ghost" id="m-bak-cal" target="_blank" rel="noopener">Add a monthly backup reminder to my calendar</a>
      <label class="btn ghost"><input type="file" accept="application/json,.json" id="m-import" hidden>Restore backup</label>
      <label class="btn ghost"><input type="file" accept="application/json,.json" id="m-check" hidden>Check a backup file</label>
      ${S.rsPrev ? `<button class="btn ghost" id="m-unrestore">Put back what was here before the restore (${esc(new Date(S.rsPrev.at).toLocaleDateString())})</button>` : ""}
      ${S.dmg ? `<p class="sub">Some saved data was damaged and set aside on ${esc(new Date(S.dmg.at).toLocaleDateString())}.${store.held(KEY) ? " <b>New changes aren't being saved until you save this copy.</b>" : ""}</p><button class="btn ghost" id="m-dmg">Save the damaged copy as a file</button>` : ""}
      <a class="btn ghost" id="m-allcal" href="#" download="spare-brain-timed-tasks.ics">Add tasks with an exact time to my calendar</a>
      <button class="btn ghost" id="m-demo">Add example tasks</button>
      <button class="btn ghost danger" id="m-reset">Erase everything</button>
    </div>
    ${PET.hbBox()}
    <h2>More settings and info</h2>
    <p class="muted sm">Open only the parts you need.</p>
    ${mFold("m-me", "About me", "Optional facts the app can use", `${meBox()}`)}
    ${mFold("m-care", "Auto care from check-in", "Care tasks your check-in can add", `${CARE.settings()}`)}
    ${mFold("m-pts", "How the app picks your next task", "The points behind Top 3", `<p class="muted">Your check-in sets your time, energy, and location. Every task gets points from the list below. The task with the most points that fits your time, energy, and location goes first. If you're in rough shape (bad body day, low energy, anxious, overwhelmed), the matching field guide goes first.</p>
    <table class="pts"><caption class="sr">Scoring</caption><thead><tr><th scope="col">What counts</th><th scope="col">Points</th></tr></thead><tbody>
      <tr><td>Overdue</td><td><b class="plus">+40 to +60</b>, more the longer it's late</td></tr>
      <tr><td>Due today / tomorrow</td><td><b class="plus">+36</b> / <b class="plus">+30</b></td></tr>
      <tr><td>Due this week</td><td><b class="plus">+7 to +25</b></td></tr>
      <tr><td>Importance high / medium</td><td><b class="plus">+24</b> / <b class="plus">+12</b></td></tr>
      <tr><td>Time on the list</td><td><b class="plus">+1.2 per day</b>, up to +15. Tasks that have waited longer move up.</td></tr>
      <tr><td>Short task (15 min or less)</td><td><b class="plus">+8</b></td></tr>
      <tr><td>Easy task on a low-energy day</td><td><b class="plus">+6</b></td></tr>
      <tr><td>A date that falls today</td><td><b class="plus">Always shown</b>, even with low energy or little time</td></tr>
      <tr><td>A long project (1 day+)</td><td><b>0</b>. Offered as one part to work on when you have 30 minutes or more</td></tr>
      <tr><td>Longer than the time you have</td><td><b class="minus">−45</b>, and it won't be picked</td></tr>
      <tr><td>Takes more energy than you have</td><td><b class="minus">−18 for each energy level over</b>, and it won't be picked</td></tr>
      <tr><td>Can't be done where you are</td><td>Won't be picked. Set "Where" on a task.</td></tr>
      <tr><td>Not its time of day</td><td>Won't be picked. Set "Best time" on a task. Repeating tasks with an exact time wait until 90 minutes before that time. Until then they show under Top 3 as "Later".</td></tr>
      <tr><td>Auto care</td><td>Your check-in can add care tasks, like drinking water. They count as high importance and due today. A later check-in that shows you feel better removes them.</td></tr>
      <tr><td>How long tasks really take you</td><td>When you finish a task using its timer, the app saves how long it took and uses that time next.</td></tr>
    </tbody></table>
    <p class="muted sm">Every time you tap Done, Not now, or Snooze, it's saved in that task's history. Finished tasks stay under Done with a "Do again" button that keeps their history. "Not now" moves a task to the back of the line until you close and reopen the app. "Edit details" opens the task so you can fix its importance, due date, time, or category. Tap Not now on the same task three times, and the app asks if the task should be made smaller. Repeating tasks come back on schedule when you finish them.</p>

`)}
    ${mFold("m-offf", "Works offline", "Install, and save pictures for no signal", `<div class="off-box" id="m-off">${offStatus()}</div>`)}
    ${mFold("m-photo", "Photos with arrows", "Mark up a task photo", `<p class="muted">Open any task, add a photo, then tap <b>Draw on photo</b>. Arrow: drag tail to tip. Circle and Box: drag across. Step #: tap. Label: type, then tap. Good for "which filter," "which bottle," "which breaker."</p>`)}
    ${mFold("m-shr", "Share Spare Brain", "Send the link or the one-page overview", `<div class="share-box"><div><h2>Share Spare Brain</h2><p class="muted sm">Sends the link only. Your tasks stay on your phone. For a therapist, doctor, or group, the one-page overview explains it and prints with a QR code.</p></div><div class="cta-row"><button class="btn primary" id="m-share"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/></svg>Share the app</button><button class="btn ghost" id="m-share-ov">Share the overview</button><a class="btn ghost" href="about/index.html" target="_blank" rel="noopener">See the overview</a></div></div>`)}
    ${mFold("m-fb", "Something confusing or broken?", "Tell the app maker", `${fbBox()}`)}
    ${mFold("m-sup", "Visit counts", "Counted anonymously", `<p class="muted sm">Visits are counted anonymously: no cookies, and nothing you type or track.</p>`)}
    ${mFold("m-terms", "Terms", "Not advice, as is, sharing", `<ul class="muted terms">
      <li><b>Not a substitute for help.</b> Guides are general information, not medical, legal, or financial advice. In danger, call 911. In a mental health crisis, call or text 988.</li>
      <li><b>As is.</b> Spare Brain is free and comes with no guarantees. Use your own judgment.</li>
      <li><b>Your stuff stays yours.</b> Your data is saved only on this phone. Nothing is collected or sold. A few optional features use the internet, only if you use them. Your data, above, lists exactly what each one sends.</li>
      <li><b>Sharing is welcome.</b> Send people the link. Please don't copy, resell, or republish the app or its guides without permission.</li>
      <li><b>Outside links</b> go to other sites with their own rules.</li>
    </ul>`)}
    <details class="muted fine"><summary>Sound credits</summary><p>Clicker sounds from Wikimedia Commons: wild turkey by Jonathon Jongsma via xeno-canto (<a href="https://commons.wikimedia.org/wiki/File:Meleagris_gallopavo_-_Wild_Turkey_XC136045.ogg" target="_blank" rel="noopener">CC BY-SA 3.0</a>); crickets by Rickjpelleg (<a href="https://commons.wikimedia.org/wiki/File:Cricket_Gryllus_bimaculatus_Chirps.oga" target="_blank" rel="noopener">CC BY-SA 4.0</a>); heartbeat by EmilyHopeS (<a href="https://commons.wikimedia.org/wiki/File:Laura%27s_heartbeat_after_exercise.wav" target="_blank" rel="noopener">CC BY-SA 4.0</a>); sea waves by Ganesh Mohan T (<a href="https://commons.wikimedia.org/wiki/File:Sea_waves.wav" target="_blank" rel="noopener">CC BY-SA 4.0</a>); bee by Spanac, Free Sounds Library (<a href="https://commons.wikimedia.org/wiki/File:Bee_buzzing_sound_(animal_noises).opus" target="_blank" rel="noopener">CC BY 3.0</a>); barred owl by the National Park Service, fireworks by stephan, party horn by Flo Sorg (public domain); sleigh bells by The Midnite Wolf and wind by Tvabutzku1234 (CC0). Clips were trimmed and leveled. Voice lines are synthesized speech; the other effects are generated in the app.</p></details>
    <p class="muted fine copy">&copy; 2026 Neoprastrism. Spare Brain. All rights reserved.</p>
  </section>`;
}
function bMore(m) {
  bindPick(m); PET.hbBind(m); CARE.bind(m); bindMe(m); bindLook(m); bindCth(m);
  const mov = $("#m-share-ov", m); if (mov) mov.onclick = () => shareLink("What is Spare Brain?", "A one-page overview of Spare Brain: what it does, who it's for, the optional helper bot, and how private it is. Free, no account, works offline. Printable, with a QR code.", SHARE_URL + "about/index.html");
  const msh = $("#m-share", m); if (msh) msh.onclick = () => shareLink("Spare Brain: for days when your brain needs backup", `Spare Brain is backup for your brain. It keeps track of your tasks, health, sleep, meds, and money, and on rough days it picks the one thing you can actually do right now.\n\nPlus ${GUIDES.length} plain-language field guides, including answers doctors often don't volunteer, and emergency help for the bad days. They work with no signal.\n\nThere's also an optional helper bot you name yourself. It keeps you company through tasks, plays a soft radio, and gives hugs you can feel.\n\nFree. No account. Works offline. Your list stays on your phone.`, SHARE_URL);
  const sv = $("#m-save", m); if (sv) sv.onclick = () => { picSaveNow(); $("#m-off").innerHTML = offStatus(); };
  const ins = $("#m-install", m); if (ins) ins.onclick = async () => { OFF.prompt.prompt(); await OFF.prompt.userChoice; OFF.prompt = null; $("#m-off").innerHTML = offStatus(); bMore(m); };
  bindBak(m);
  $$("[data-ts]", m).forEach((b) => b.onclick = () => { S.ts = +b.dataset.ts; save(); applyTs(); render(); });
  const ac = $("#m-allcal", m); if (ac) ac.onclick = () => { const n = allTimedIcs(ac); if (!n) { toast("No tasks with a due date and time of day yet."); return false; } toast(`${n} timed task${n === 1 ? "" : "s"} in the file. Open it to add them to your calendar.`); };
  const bo = $("#m-bak-on", m); bo.onchange = () => { S.bak.on = bo.checked; save(); toast(bo.checked ? "Monthly backup reminder on." : "Backup reminder off."); };
  bakCal($("#m-bak-cal", m));
  $("#m-import", m).onchange = async (e) => {
    const f = e.target.files[0]; e.target.value = ""; if (!f) return;
    const c = await readBackup(f); if (!c.ok) { toast(c.why); return; }
    const d = c.d, bf = d.state.clk?.rpg?.best, bw = d.saved ? new Date(d.saved).toLocaleDateString() : "";
    if (!(await confirmBox(`Replace everything on this phone with this backup${bw ? ` from ${bw}` : ""}? It has ${d.state.tasks.length} task${d.state.tasks.length === 1 ? "" : "s"}${bf ? `, and your Bubble Crawl game (best floor ${bf})` : ""}.${(() => { const nb = Array.isArray(d.state.rel?.e) ? d.state.rel.e.length : 0, nh = Array.isArray(S.rel?.e) ? S.rel.e.length : 0; return nh && !nb ? ` This backup has no journal entries, so your ${nh} journal entr${nh === 1 ? "y" : "ies"} here would be replaced too.` : nb || nh ? ` Journal entries: ${nb} in the backup, ${nh} here now.` : ""; })()}${c.said} You can put back what's here now from Settings afterward.`, "Replace"))) return;
    await doRestore(c);
  };
  $("#m-check", m).onchange = async (e) => {
    const f = e.target.files[0]; e.target.value = ""; if (!f) return;
    const c = await readBackup(f); if (!c.ok) { toast(c.why); return; }
    const n = c.d.state.tasks.length, bw = c.d.saved ? ` from ${new Date(c.d.saved).toLocaleDateString()}` : "";
    toast(`This backup${bw} can be restored: ${n} task${n === 1 ? "" : "s"}, ${c.np} photo${c.np === 1 ? "" : "s"}.${c.said} Nothing was changed.`);
  };
  const ur = $("#m-unrestore", m); if (ur) ur.onclick = unRestore;
  const dg = $("#m-dmg", m); if (dg) dg.onclick = dmgFile;
  $("#m-demo", m).onclick = () => { loadDemo(); S.started = true; save(); toast("Example tasks added to your List."); go("brief"); };
  $("#m-reset", m).onclick = async () => {
    if (!(await confirmBox("Erase every task and photo on this device? This can't be undone.", "Erase"))) return;
    /* Saved text goes first, with no waiting, so closing the app or a stuck photo store can't leave it behind. Photos and safety copies go next, and only a clear that worked counts as finished. */
    erased = true;
    store.release(KEY); for (const k of [KEY, "wdidn", "nextmove_dmg", "nextmove_prev", "nm_rs", "sb-decide", "nm-steps"]) store.del(k);
    S = fresh(); draftSR = null; save(); store.set("nm_erase", 1); eraseRest(); // nm_erase: finish the photos at the next start if the app closes now
  };
}

/* ---------- tasks ---------- */
function newTask(o) { return { id: uid(), title: "", cat: "home", due: null, at: null, rep: 0, mins: 15, imp: 2, eff: 1, notes: "", photo: null, ar: 0.75, anno: [], created: Date.now(), done: null, skips: 0, snooze: null, where: "any", log: [], ...o }; }
function loadDemo() {
  const A = "#FFB547", R = "#FF4D4D", W = "#FFFFFF";
  const ago = (d) => Date.now() - d * DAY;
  S.tasks.push(
    newTask({ title: "Refill the weekly pill organizer", where: "home", cat: "medical", due: isoOff(0), at: "20:00", rep: 7, mins: 10, imp: 3, eff: 1, created: ago(6), log: [{ a: "done", at: ago(14), mins: 7 }, { a: "done", at: ago(7), mins: 6 }],
      notes: "Fill the empty days first\nCount what's left in each bottle\nUnder a week left? Call in the refill",
      photo: { kind: "url", src: "img/pills.webp" }, ar: 0.75,
      anno: [{ t: "circle", x: .26, y: .62, rx: .075, ry: .14, c: A }, { t: "circle", x: .503, y: .62, rx: .075, ry: .14, c: A },
        { t: "arrow", x1: .36, y1: .88, x2: .29, y2: .79, c: A }, { t: "arrow", x1: .44, y1: .88, x2: .49, y2: .79, c: A },
        { t: "text", x: .27, y: .925, s: "Fill the empty days", c: A },
        { t: "arrow", x1: .66, y1: .43, x2: .49, y2: .3, c: R }, { t: "text", x: .6, y: .48, s: "Count what's left", c: R }] }),
    newTask({ title: "Swap the AC filter", where: "home", cat: "home", due: isoOff(1), rep: 90, mins: 10, imp: 2, eff: 1, created: ago(12),
      notes: "Slide the old filter straight out\nBuy the size printed on the frame\nNew one in, airflow arrow pointing up into the unit\nWrite the date on the frame",
      photo: { kind: "url", src: "img/hvac.webp" }, ar: 0.75,
      anno: [{ t: "box", x: .245, y: .655, w: .51, h: .105, c: A }, { t: "num", x: .205, y: .71, n: 1, c: A },
        { t: "arrow", x1: .37, y1: .885, x2: .455, y2: .765, c: R }, { t: "text", x: .12, y: .935, s: "Size is printed here", c: R },
        { t: "arrow", x1: .83, y1: .88, x2: .83, y2: .68, c: W }, { t: "text", x: .72, y: .935, s: "Airflow: up", c: W }] }),
    newTask({ title: "Clean the dryer lint screen", where: "home", cat: "home", mins: 5, imp: 2, eff: 1, created: ago(20),
      notes: "Pull the screen up out of the slot\nRoll the lint off with your fingers\nSlide it back until it seats",
      photo: { kind: "url", src: "img/dryer.webp" }, ar: 0.753,
      anno: [{ t: "circle", x: .5, y: .62, rx: .4, ry: .17, c: A }, { t: "arrow", x1: .5, y1: .9, x2: .5, y2: .81, c: A },
        { t: "text", x: .29, y: .945, s: "Peel lint off every load", c: A }, { t: "text", x: .03, y: .06, s: "Lint = fire risk", c: R }] }),
    newTask({ title: "Call to book the overdue dentist cleaning", cat: "medical", due: isoOff(-2), mins: 15, imp: 3, eff: 2, created: ago(15), notes: "Have the insurance card out\nAsk for a morning slot" }),
    newTask({ title: "Pay the electric bill", cat: "money", due: isoOff(3), rep: 30, mins: 10, imp: 3, eff: 1, created: ago(2) }),
    newTask({ title: "Text an old friend back", cat: "social", mins: 5, imp: 1, eff: 1, created: ago(9), notes: "A meme counts" }),
    newTask({ title: "Clear one garage shelf", where: "home", cat: "home", mins: 120, imp: 1, eff: 3, created: ago(30), notes: "Keep / donate / trash piles\nOne shelf only. Not the garage." }),
    newTask({ title: "Finish the chapter you started", cat: "fun", mins: 30, imp: 1, eff: 1, created: ago(4) })
  );
}

/* ---------- editor ---------- */
let E = null;
const ed = $("#editor");
function chipRadios(el, opts, val, onPick) {
  el.innerHTML = opts.map(([v, l, color]) => `<button type="button" role="radio" aria-checked="${v === val}" data-v="${v}" ${color ? `style="--cc:${color}"` : ""}>${color ? "<i></i>" : ""}${l}</button>`).join("");
  $$("button", el).forEach((b) => b.onclick = () => { $$("button", el).forEach((x) => x.setAttribute("aria-checked", x === b)); onPick(b.dataset.v); });
}
function edPhoto() {
  const slot = $("#f-photo");
  if (E.photo) {
    slot.innerHTML = annoHTML({ ...E, title: E.title || "task" });
    if (E.photo.kind === "data") $("img", slot).src = E.photo.data;
    hydrate(slot);
  } else slot.innerHTML = `<p class="muted sm">A photo with arrows on it is great for anything you'll forget how to do.</p>`;
  $("#f-mark").hidden = $("#f-unphoto").hidden = !E.photo;
  $("#f-file-lbl").textContent = E.photo ? "Choose a different photo" : "Choose a photo";
  // v262: "What done looks like" photo, separate from the reference photo
  const dn = $("#f-done"); if (dn) { dn.innerHTML = NMPic.field("done", E.dpic, "What done looks like <em>(optional)</em>") + `<p class="muted sm">A photo of the finished task, like the kitchen clean enough. A clear finish line, so you know when to stop.</p>`; hydrate(dn);
    const at = E; NMPic.bind(dn, (_, key, ar) => { if (E !== at || !ed.open) { PICQ.drop(key); return; } /* the editor closed while the picture was loading */ E.dpic = key || undefined; E.dar = ar || undefined; edPhoto(); }, "done"); } $("#f-cam-lbl").textContent = E.photo ? "Take a new photo" : "Take photo";
}
function fGuide() {
  const el = $("#f-guide"), g = gOf(E);
  el.hidden = !g; if (!g) return;
  el.innerHTML = `<button type="button" class="btn ghost sm" id="f-gopen">Open the guide: ${esc(g.title)}</button>`;
  $("#f-gopen").onclick = () => { if (edDirty()) edHold = { E: JSON.parse(JSON.stringify(edRead())), E0, v: view, k: taskId }; ed.close(); guideFrom = view === "guide" ? guideFrom : view; guideId = g.id; go("guide"); };
}
/* v327: unsaved task edits. Leaving for a guide keeps them (they come back when you return). Close asks only when changes would be lost. Nothing here saves or completes a task. */
let E0 = "", edHold = null;
function edRead() { if (!E) return null; E.title = $("#f-title").value; E.due = $("#f-due").value || null; E.at = $("#f-at").value || null; E.rep = +$("#f-rep").value || 0; E.notes = $("#f-notes").value; edPd(); return E; }
function edSig() { const x = edRead(); if (!x) return ""; const { _isNew, ...r } = x; return JSON.stringify(r); }
function edDirty() { return !!E && ed.open && edSig() !== E0; }
async function edAskClose() { if (!edDirty()) { ed.close(); return; } if (await confirmBox(E._isNew ? "Throw away this new task?" : "Throw away your changes to this task?", "Throw away", "Keep editing")) ed.close(); else setTimeout(() => $("#f-title").focus(), 30); }
function edResume() { const h = edHold; if (!h || view !== h.v || (h.k && taskId !== h.k)) return; edHold = null; const live = h.E.id && S.tasks.find((x) => x.id === h.E.id); openEditor(live || null, null, h); toast("Your unsaved task changes are back."); }
ed.addEventListener("close", () => PICQ.sweep()); // a picture picked and then not saved goes, unless the edit is only on hold
ed.addEventListener("cancel", (e) => { if (edDirty()) { e.preventDefault(); edAskClose(); } });
// Routines, the daily health check and automatic care tasks have their own rules, so they stay active.
const laterOk = (t) => !t.rt && !t.hc && !(t.care && !t.mine);
function laterNote() {
  const n = $("#f-later-n"); if (!n || !E) return; const due = $("#f-due").value, past = due && dueDays(due) < 0;
  n.textContent = E.later ? "Stays on your List, out of your Top 3, Just tell me what to do, and daily plans. Its date stays as it is."
    : past && S.tasks.find((x) => x.id === E.id)?.later ? "Its date has passed, so making it active shows it as overdue. Change the date first if you like." : "";
  n.hidden = !n.textContent;
}
$("#f-due").addEventListener("input", () => laterNote());
/* v344: optional project details. Offered with your own categories, and kept in view on any entry that already has them. */
function edPd() { for (const [k, id] of [["who", "#f-who"], ["prog", "#f-prog"]]) { const v = $(id).value.trim(); if (v) E[k] = v; else delete E[k]; } }
function edMore() { const d = $("#f-more"); d.hidden = !(catMine(E.cat) || $("#f-who").value.trim() || $("#f-prog").value.trim()); }
function edCats() { chipRadios($("#f-cat"), Object.entries(CATS).map(([k, v]) => [k, esc(v.label), v.color]), E.cat, (v) => { E.cat = v; titleSugg(); stepSugg(); edMore(); }); edMore(); }
$("#f-catm").onclick = () => catOpen(true);
/* v344: add, rename and delete your own categories. Deleting always moves the entries first; no entry is ever deleted. */
let catEd = false, catMode = null;
const catN = (id) => S.tasks.filter((t) => t.cat === id).length, nEnt = (n) => `${n} ${n === 1 ? "entry" : "entries"}`;
function catOpen(fromEd) { catEd = !!fromEd; catMode = null; catDraw(); $("#cats").showModal(); $("#cats-h").focus(); }
function catSay(t) { const e = $("#cats-err"); if (e) { e.textContent = t; const i = $("#cats-b [aria-describedby]"); if (i) { i.setAttribute("aria-invalid", "true"); i.focus(); } } }
function catBad(n, id) { if (!n) return "Type a name first."; const x = n.toLowerCase(); return Object.entries(CATS).some(([k, v]) => k !== id && v.label.toLowerCase() === x) ? "You already have a category with that name." : ""; }
function catDraw(foc) {
  const L = catList(), b = $("#cats-b"), m = catMode, c = m && L.find((x) => x.id === m.id);
  if (m && c && m.k === "ren") b.innerHTML = `<label class="fld"><span>New name for ${esc(c.n)}</span><input id="cats-n" maxlength="30" autocomplete="off" aria-describedby="cats-err" value="${esc(c.n)}"></label><p class="cats-err" id="cats-err" role="alert"></p><div class="cta-row"><button class="btn primary" type="submit">Save name</button><button class="btn ghost" type="button" data-cc="no">Cancel</button></div>`;
  else if (m && c && m.k === "del") { const n = catN(c.id); b.innerHTML = `<p><b>Delete the category ${esc(c.n)}?</b></p>${n ? `<p>${nEnt(n)} in it, counting finished ones. ${n === 1 ? "It moves" : "They move"} to the category you pick and ${n === 1 ? "keeps its" : "keep their"} notes, photos and details.</p><label class="fld"><span>Move ${n === 1 ? "it" : "them"} to</span><select id="cats-to" aria-describedby="cats-err"><option value="">Pick a category</option>${Object.entries(CATS).filter(([k]) => k !== c.id).map(([k, v]) => `<option value="${esc(k)}">${esc(v.label)}</option>`).join("")}</select></label>` : `<p>Nothing is in it.</p>`}<p class="cats-err" id="cats-err" role="alert"></p><div class="cta-row"><button class="btn primary" type="submit">${n ? "Move and delete" : "Delete category"}</button><button class="btn ghost" type="button" data-cc="no">Cancel</button></div>`; }
  else { catMode = null; b.innerHTML = `<p class="muted">Make your own, like Paintings. Each entry in it can hold notes, a photo, who it's for and how far along it is.</p><label class="fld"><span>New category name</span><input id="cats-n" maxlength="30" autocomplete="off" aria-describedby="cats-err"></label><p class="cats-err" id="cats-err" role="alert"></p><button class="btn primary" type="submit">Add category</button>${L.length ? `<ul class="cats-l">${L.map((x) => `<li><span>${catChip(x.id)}<span class="muted sm">${nEnt(catN(x.id))}</span></span><span class="cats-a"><button type="button" class="btn ghost sm" data-cc="ren" data-id="${x.id}" aria-label="Rename ${esc(x.n)}">Rename</button><button type="button" class="btn ghost sm" data-cc="del" data-id="${x.id}" aria-label="Delete ${esc(x.n)}">Delete</button></span></li>`).join("")}</ul>` : ""}<p class="muted sm">The 8 built-in categories stay as they are.</p>`; }
  $$("[data-cc]", b).forEach((x) => x.onclick = () => { const k = x.dataset.cc; if (k === "no") { const w = catMode; catMode = null; catDraw(`[data-cc="${w.k}"][data-id="${w.id}"]`); } else { catMode = { k, id: x.dataset.id }; catDraw(k === "ren" ? "#cats-n" : "#cats-to, [data-cc=no]"); } });
  if (foc) ($(foc, b) || $("#cats-h")).focus();
}
$("#cats-form").onsubmit = (e) => {
  e.preventDefault(); const m = catMode, was = JSON.stringify(S.cats ?? null), n = ($("#cats-n")?.value || "").replace(/\s+/g, " ").trim(); let msg = "", foc = "#cats-h", newId = "";
  const L = Array.isArray(S.cats) ? S.cats : [];
  if (!m) { const bad = catBad(n) || (catList().length >= 30 ? "That's 30 categories, which is the most this holds." : ""); if (bad) return catSay(bad);
    const used = catList().map((c) => c.c), c = CAT_COL.map((_, i) => [used.filter((u) => u === i).length, i]).sort((a, b) => a[0] - b[0] || a[1] - b[1])[0][1];
    newId = "c_" + uid(); S.cats = [...L, { id: newId, n, c }]; msg = `${n} added.`; }
  else if (m.k === "ren") { const bad = catBad(n, m.id); if (bad) return catSay(bad); S.cats = L.map((c) => c?.id === m.id ? { ...c, n } : c); msg = `Renamed to ${n}.`; foc = `[data-cc="ren"][data-id="${m.id}"]`; }
  else { const k = catN(m.id), to = $("#cats-to")?.value || "", old = CATS[m.id]?.label; if (k && !(to && to !== m.id && CATS[to])) return catSay("Pick where the entries go first.");
    const inEd = E && ed.open && E.cat === m.id, dest = to || "home";
    S.tasks.forEach((t) => { if (t.cat === m.id) t.cat = dest; });
    const mv = (x) => { const o = JSON.parse(x); if (o.cat === m.id) o.cat = dest; return JSON.stringify(o); };
    if (inEd) E.cat = dest; if (ed.open && E0) E0 = mv(E0); if (edHold) { if (edHold.E.cat === m.id) edHold.E.cat = dest; edHold.E0 = mv(edHold.E0); }
    S.cats = L.filter((c) => c?.id !== m.id); listCats.delete(m.id); msg = `${old} deleted.${k ? ` ${nEnt(k)} moved to ${CATS[dest].label}.` : ""}`; }
  const r = save(); catSync(); catMode = null;
  if (r === "fail") msg += " This phone didn't save it. Make a backup soon.";
  if (catEd && E && ed.open) { if (newId) E.cat = newId; edCats(); titleSugg(); stepSugg(); }
  else render();
  if (newId && catEd) { $("#cats").close(); toast(`${msg} It's picked for this entry.`); $("#f-cat [aria-checked=true]")?.focus(); return; }
  catDraw(foc); $("#cats-say").textContent = msg; toast(msg);
};
$("#cats").addEventListener("close", () => { if (catEd) { if (!$("#ed-form").contains(document.activeElement)) $("#f-catm").focus(); } else { render(); $("[data-cats]")?.focus({ preventScroll: true }); } });
function openEditor(t, pre, hold) {
  E = hold ? JSON.parse(JSON.stringify(hold.E)) : t ? JSON.parse(JSON.stringify(t)) : newTask(pre || {});
  E._isNew = hold ? hold.E._isNew : !t;
  $("#ed-title").textContent = t ? "Edit task" : "New task";
  $("#f-title").value = E.title; $("#f-due").value = E.due || ""; $("#f-at").value = E.at || ""; $("#f-rep").value = String(E.rep || 0); $("#f-notes").value = E.notes || "";
  $("#f-who").value = txt(E.who); $("#f-prog").value = txt(E.prog); $("#f-more").open = !!(txt(E.who) || txt(E.prog)); $("#f-prog-s").innerHTML = suggRow(["Not started", "In progress", "Almost done", "Ready to give"], "f-prog", "set"); edCats();
  // v335 repair: Active or Save for later, either way, on ordinary List entries. Active stays the default.
  $("#f-later-w").hidden = !laterOk(E);
  chipRadios($("#f-later"), [["0", "Active"], ["1", "Save for later"]], E.later ? "1" : "0", (v) => { if (v === "1") E.later = 1; else delete E.later; laterNote(); });
  laterNote();
  chipRadios($("#f-mins"), MINS.map((m) => [String(m), fmtMins(m)]), String(E.mins), (v) => E.mins = +v);
  chipRadios($("#f-imp"), IMP.map(([v, l]) => [String(v), l]), String(E.imp), (v) => E.imp = +v);
  chipRadios($("#f-eff"), EFF.map(([v, l]) => [String(v), l]), String(E.eff), (v) => E.eff = +v);
  chipRadios($("#f-where"), WHERE, E.where || "any", (v) => E.where = v);
  chipRadios($("#f-early"), [["1", "Yes, early is fine"], ["0", "No, only on that day"]], canEarly(E) ? "1" : "0", (v) => E.early = v === "1");
  chipRadios($("#f-tod"), TOD, E.win ? "" : E.tod || "any", (v) => { E.tod = v === "any" ? null : v; E.win = null; });
  const st = stats(E), h = $("#f-hist");
  h.hidden = !(st.done || st.skips);
  h.textContent = [st.done ? `Done ${st.done} time${st.done > 1 ? "s" : ""}` : "", st.avg ? `usually takes you ${fmtMins(st.avg)}` : "", st.skips ? `passed on ${st.skips} time${st.skips > 1 ? "s" : ""}` : ""].filter(Boolean).join(" · ").replace(/^./, (c) => c.toUpperCase()) + ".";
  $("#f-del").hidden = !t;
  fGuide();
  edPhoto(); titleSugg(); stepSugg(); dueSugg(); atSugg();
  ed.showModal(); E0 = hold ? hold.E0 : edSig();
  setTimeout(() => $("#f-title").focus(), 30);
}
$$("[data-close]").forEach((b) => b.onclick = () => { const d = b.closest("dialog"); if (d === ed) edAskClose(); else d.close(); });
$("#f-file").onchange = $("#f-cam").onchange = async (e) => { // v260: Take photo opens the camera; both save the picture in the task
  const f = e.target.files[0]; if (!f) return;
  const at = E; try { const { data, ar } = await shrink(f); if (E !== at || !ed.open) return; E.photo = { kind: "data", data }; E.ar = ar; E.anno = []; edPhoto(); }
  catch (_) { toast("Couldn't read that photo. Try a JPG or PNG."); }
  e.target.value = "";
};
$("#f-unphoto").onclick = () => { E.photo = null; E.anno = []; edPhoto(); };
$("#f-mark").onclick = () => openMarker();
$("#f-del").onclick = async () => {
  if (!(await confirmBox(`Delete "${E.title}"?${dtOfTask(E) ? " The date stays in Dates." : ""}`, "Delete"))) return;
  const t = S.tasks.find((x) => x.id === E.id);
  S.tasks = S.tasks.filter((x) => x.id !== E.id); const sv = save(); ed.close(); render(); toast(sv !== "ok" && store.persistent ? "Deleted, but this phone didn't save it. Make a backup soon." : "Task deleted.");
  PICQ.drop(...picsOf(t));
};
$("#ed-form").onsubmit = async (e) => {
  e.preventDefault();
  const title = $("#f-title").value.trim();
  if (!title) { $("#f-title").focus(); return; }
  if (($("#f-due").value || null) !== E.due) delete E.dom;
  E.title = title; E.due = $("#f-due").value || null; E.at = $("#f-at").value || null;
  if (E.at && !E.due) E.due = nextAtDate(E.at); // a time with no date means the next time that clock comes around
  E.rep = +$("#f-rep").value; if (E.rep !== 1) delete E.dow; E.notes = $("#f-notes").value.trim(); edPd();
  // New pictures get a new file, never the old one's name: another task, or this one if saving fails, may still need the old file.
  const at = E, live = S.tasks.find((x) => x.id === E.id), full = () => toast("This phone couldn't save that photo, so nothing was changed. It may be full.");
  if (E.dpic && E.dpic !== live?.dpic) { const v = await photos.get(E.dpic); if (E !== at) return; if (!v || (!(await photos.set(E.dpic, v)) && store.persistent)) { full(); return; } }
  if (E.photo?.kind === "data") { const key = NMPic.key("p"); await PICQ.add(key); if (!(await photos.set(key, E.photo.data)) && store.persistent) { await PICQ.drop(key); full(); return; } if (E !== at || !ed.open) { PICQ.drop(key); return; } E.photo = { kind: "idb", key }; }
  const isNew = E._isNew; delete E._isNew;
  // v303: changing an automatic care task in any way except its due date or time makes it yours, so the app stops clearing it.
  let madeMine = false;
  if (E.care && !E.mine && !isNew) { const o = S.tasks.find((x) => x.id === E.id); const K = ["title", "notes", "cat", "mins", "imp", "eff", "rep", "where", "photo", "anno", "dpic", "guide", "dow", "who", "prog"];
    if (o && K.some((k) => JSON.stringify(o[k] ?? null) !== JSON.stringify(E[k] ?? null))) { E.mine = Date.now(); madeMine = true; } }
  if (!E.dpic) { delete E.dpic; delete E.dar; }
  const was = picsOf(S.tasks.find((x) => x.id === E.id)), i = S.tasks.findIndex((x) => x.id === E.id), laterWas = i >= 0 && !!S.tasks[i].later;
  const oldT = i >= 0 ? S.tasks[i] : null; if (i >= 0) S.tasks[i] = E; else S.tasks.push(E);
  const dtSay = dtToDate(oldT, E); if (dtSay) setTimeout(() => toast("Saved." + dtSay), 0);
  S.started = true; store.last = save(); const nowP = picsOf(E); PICQ.drop(...was.filter((k) => !nowP.includes(k))); ed.close(); render(); toast(store.last !== "ok" && store.persistent ? "Changed, but this phone didn't save it. Make a backup soon." : isNew ? (E.later ? "Saved for later on your List." : "Added to your List.") : laterWas !== !!E.later ? (E.later ? "Saved for later. It stays on your List." : "Active on your List now.") : madeMine ? "Task saved. You changed it, so it's yours now. The app won't clear it." : "Task saved.");
};
// v262: one shared photo piece for meds, Where I put it, Felt off, and "done looks like". Take or choose, saved on this phone.
const NMPic = window.NMPic = {
  key: (p) => (p || "x") + "_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
  async store(file, pre) { const { data, ar } = await shrink(file); const key = NMPic.key(pre); if (pre === "done") await PICQ.add(key); /* chosen, not saved yet */ if (!(await photos.set(key, data)) && store.persistent) { await photos.del(key); throw new Error("full"); } return { key, ar }; },
  btns: (name, has) => `<label class="btn ghost sm"><input type="file" accept="image/*" capture="environment" data-pic-in="${name}" class="sr">${has ? "Take a new photo" : "Take photo"}</label><label class="btn ghost sm"><input type="file" accept="image/*" data-pic-in="${name}" class="sr">${has ? "Choose a different photo" : "Choose a photo"}</label>${has ? `<button type="button" class="btn ghost sm danger" data-pic-rm="${name}">Remove photo</button>` : ""}`,
  field: (name, key, label) => `<div class="fld pic-f"><span>${label}</span>${key ? `<img class="pic-prev" data-pkey="${esc(key)}" alt="">` : ""}<div class="photo-actions">${NMPic.btns(name, !!key)}</div></div>`,
  thumb: (key, title, ar, cls = "", ask = "") => key ? `<button type="button" class="pic-th ${cls}"${ask ? ` data-pic-ask="${esc(ask)}"` : ""} data-pic-v="${esc(key)}" data-pic-t="${esc(title || "photo")}" data-pic-ar="${+ar || 1}" aria-label="See the photo: ${esc(title || "photo")}"><img data-pkey="${esc(key)}" alt=""></button>` : "",
  bind(root, onSet, pre) {
    $$("[data-pic-in]", root).forEach((inp) => inp.onchange = async () => { const f = inp.files[0]; if (!f) return; try { const r = await NMPic.store(f, pre); onSet(inp.dataset.picIn, r.key, r.ar, inp.hasAttribute("capture")); } catch (x) { toast(x?.message === "full" ? "This phone couldn't save that photo. It may be full." : "Couldn't read that photo. Try a JPG or PNG."); } inp.value = ""; });
    $$("[data-pic-rm]", root).forEach((b) => b.onclick = () => onSet(b.dataset.picRm, null, null));
  },
  del: (key) => { if (key) PICQ.drop(key); }, // goes once nothing uses it and that change is saved
  /* v340: Felt off photos go through the same "Check what will be sent" screen as every other photo */
  ask: (key) => PH.askOff(key),
  hydrate: (root) => hydrate(root),
};
document.addEventListener("click", (ev) => { const b = ev.target.closest?.("[data-pic-v]"); if (!b) return; ev.preventDefault(); ev.stopPropagation(); openViewer({ id: "", title: b.dataset.picT, photo: { kind: "idb", key: b.dataset.picV }, ar: +b.dataset.picAr || 1 }, b.dataset.picAsk); }, true);
function shrink(file) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const k = Math.min(1, 1400 / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.round(img.naturalWidth * k), h = Math.round(img.naturalHeight * k);
      const c = document.createElement("canvas"); c.width = w; c.height = h;
      c.getContext("2d").drawImage(img, 0, 0, w, h); URL.revokeObjectURL(url);
      try { res({ data: c.toDataURL("image/jpeg", 0.8), ar: h / w }); }
      catch (_) { const fr = new FileReader(); fr.onload = () => res({ data: fr.result, ar: h / w }); fr.onerror = rej; fr.readAsDataURL(file); }
    };
    img.onerror = rej; img.src = url;
  });
}

/* ---------- markup and viewer: see photo.js (v340). One editor and one viewer for every photo. ---------- */
const PH = window.NMPhoto({ $, $$, esc, toast, confirmBox, save, uid, shapeSVG, askUrl: pplx, labels: () => suggRow(LABEL_SUGG, "mk-text", "set", "tight"), S: () => S, go: (v) => go(v), render: () => { if (ed.open) { if (E) edPhoto(); } else render(); },
  guideLinks: (m) => $$("[data-guide]", m).forEach((b) => b.onclick = () => { guideFrom = view; guideId = b.dataset.guide; go("guide"); }) });
{ const del = photos.del; photos.del = (k) => { PH.forget(k); return del(k); }; } // marks go when their picture goes
const openMarker = () => PH.mark({ src: E.photo.kind === "data" ? E.photo.data : E.photo.kind === "url" ? E.photo.src : "", key: E.photo.key, ar: E.ar || 0.75, marks: E.anno, onSave: (L) => { E.anno = L; edPhoto(); } });
const VW_SKIN = "Ask Perplexity shows you what would be sent first. It goes outside Spare Brain and can't diagnose from a photo. A spot that's changing, itching or bleeding, a new dark band on a nail, or a rash with fever or that spreads fast: see a doctor.";
function openViewer(t, kind = "") {
  if (!t) return; const live = t.id && S.tasks.find((x) => x.id === t.id);
  const o = { ...t, orig: kind === "skin" || kind === "prog", ...(live ? { onMarks: (L) => { live.anno = L; save(); } } : {}) };
  PH.view(o, kind === "off" ? () => NMPic.ask(t.photo.key) : kind ? () => PH.askSkin(t.photo.key) : null, kind === "skin" ? VW_SKIN : kind === "off" ? "Ask Perplexity sends this photo to the Perplexity app, outside Spare Brain. It can't diagnose from a photo. A mole that's changing or bleeding, or a rash with fever or that spreads fast: see a doctor." : "");
}

/* ---------- focus timer ---------- */
const fo = $("#focus"); let foT = null, foTask = null, foLeft = 0, foTotal = 0, foPaused = false;
// Time spent on a long project. Logged, but the project stays open; only Whole project done finishes it.
function workedOn(t, m = 0) {
  if (!t) return; const e = { a: "work", at: Date.now(), mins: Math.max(0, Math.round(m)) }; (t.log ||= []).push(e); sessionSkip.add(t.id); save(); render();
  toast(`${e.mins ? `${fmtMins(e.mins)} on` : "You worked on"} "${t.title}". It's still on your List.`, () => { t.log = (t.log || []).filter((x) => x !== e && x.at !== e.at); sessionSkip.delete(t.id); save(); render(); });
}
function openFocus(t) {
  foTask = t; foTotal = foLeft = sessMins(t) * 60; $("#fo-done").textContent = isLong(t) ? "Done for now" : "Done"; foPaused = false;
  $("#fo-title").textContent = t.title; $("#fo-pause").textContent = "Pause";
  tick(); clearInterval(foT); foT = setInterval(() => { if (!foPaused) { foLeft--; tick(); } }, 1000);
  fo.querySelector(".pt-fobot")?.remove(); const tb = PET.timerBot(); if (tb) $("#fo-sub").insertAdjacentHTML("afterend", tb);
  fo.showModal();
}
function tick() {
  const over = foLeft < 0, a = Math.abs(foLeft);
  $("#fo-time").textContent = (over ? "+" : "") + Math.floor(a / 60) + ":" + String(a % 60).padStart(2, "0");
  const C = 2 * Math.PI * 52, p = over ? 1 : 1 - foLeft / foTotal;
  const ring = $("#fo-ring"); ring.style.strokeDasharray = C; ring.style.strokeDashoffset = C * (1 - p); ring.classList.toggle("over", over);
  $("#fo-sub").textContent = over ? "Time's up. Done, or keep going? Both count." : foPaused ? "Paused." : "Just this. Nothing else.";
}
$("#fo-pause").onclick = () => { foPaused = !foPaused; $("#fo-pause").textContent = foPaused ? "Resume" : "Pause"; tick(); };
$("#fo-done").onclick = () => { const end = () => { clearInterval(foT); fo.close(); }; if (foTask.guide === true) { end(); toast("Guide run done. Good."); } else if (isLong(foTask)) { end(); workedOn(foTask, (foTotal - foLeft) / 60); } else withOcc(foTask, (o) => { end(); complete(foTask, (foTotal - foLeft) / 60, false, o); }); };
$("#fo-stop").onclick = () => { clearInterval(foT); fo.close(); toast("Timer stopped. The task is still on your List."); };
fo.onclose = () => clearInterval(foT);


/* ---------- Pocket Socrates ---------- */
const SOC_Q = {
  define: { lens: "Socrates", q: "What exactly do the key words mean?", hint: "Pick the fuzziest word in the claim, like \"always,\" \"failure,\" \"everyone,\" or \"dangerous.\" Define it so a stranger would agree.",
    quote: "...the unexamined life is not worth living...", cite: ["Plato, Apology 38a, trans. Benjamin Jowett", "https://standardebooks.org/ebooks/plato/dialogues/benjamin-jowett/text/apology"] },
  epictetus: { lens: "Epictetus", q: "Is this the event, or my judgment of the event?", hint: "Split it in two. What happened, the part a camera could record? And what's the story you're telling about it?",
    quote: "Men are disturbed not by the things which happen, but by the opinions about the things.", cite: ["Epictetus, Enchiridion 5, 19th-century translation", "https://www.perseus.tufts.edu/hopper/text?doc=Perseus:text:1999.01.0236:text=enc:chapter=5"] },
  evidence: { lens: "The ladder", q: "What's the evidence?", hint: "Make two piles: what you've seen yourself, and what you heard, read, or assumed. Which pile is bigger?" },
  marcus: { lens: "Marcus Aurelius", q: "What is this, in itself?", hint: "Strip off the labels and the drama. Describe it in plain, boring words. What's left?",
    quote: "This thing, what is it in itself, in its own constitution?", cite: ["Marcus Aurelius, Meditations 8.11, trans. George Long", "https://standardebooks.org/ebooks/marcus-aurelius/meditations/george-long/text/book-8"] },
  seneca: { lens: "Seneca", q: "Am I suffering more in imagination than in reality?", hint: "Is this about something happening now, or something you fear might happen? What has actually happened so far?",
    quote: "There are more things, Lucilius, likely to frighten us than there are to crush us; we suffer more often in imagination than in reality.", cite: ["Seneca, Letter 13, trans. Richard M. Gummere", "https://standardebooks.org/ebooks/seneca/moral-letters-to-lucilius/richard-m-gummere/text/letter-13"] },
  assume: { lens: "The ladder", q: "What has to be true for this to hold?", hint: "List the hidden assumptions underneath it. Which one is the weakest?" },
  diogenes: { lens: "Diogenes", q: "Who benefits if I believe this?", hint: "Who's saying it, and what do they gain? Would it still sound true without the title, the uniform, or the crowd behind it?",
    quote: "He lit a lamp in broad daylight and said, as he went about, \"I am looking for a man.\"", cite: ["Diogenes Laërtius, Lives VI.41, trans. R. D. Hicks", "https://en.wikisource.org/wiki/Lives_of_the_Eminent_Philosophers/Book_VI"] },
  occam: { lens: "Occam", q: "Is there a simpler explanation?", hint: "Count how many things must all be true for this claim to work. Is there an explanation that needs fewer?",
    quote: "Plurality should not be posited without necessity.", cite: ["William of Ockham, as usually translated", "https://en.wikipedia.org/wiki/Occam%27s_razor"] },
  counter: { lens: "The ladder", q: "Can you find one counterexample?", hint: "One clear case where it isn't true. If you find one, the claim needs a \"sometimes\" or \"usually\" in it." },
  hume: { lens: "Hume", q: "Am I jumping from \"is\" to \"ought\"?", hint: "Facts tell you what is. On their own, they don't tell you what you should do. What value is sneaking in?",
    quote: "...I meet with no proposition that is not connected with an ought, or an ought not.", cite: ["David Hume, A Treatise of Human Nature, 3.1.1", "https://en.wikipedia.org/wiki/Is%E2%80%93ought_problem"] },
  conseq: { lens: "The ladder", q: "If it's true, what follows?", hint: "Follow it two steps out. Do the results make sense, or do they clash with something else you believe? A clash means something has to give." },
  camus: { lens: "Camus", q: "Does this promise more certainty than the world can give?", hint: "Some claims comfort us because they make life feel tidy. Could you live with the honest answer being \"we don't know\"?",
    para: "Camus argued that the world never answers our demand for meaning, and that we can keep going anyway, clear-eyed. (Paraphrase.)", cite: ["Stanford Encyclopedia of Philosophy: Albert Camus", "https://plato.stanford.edu/entries/camus/"] },
  steel: { lens: "The ladder", q: "What's the strongest case against it?", hint: "Argue the other side as well as its smartest fan would. No straw men." },
};
const SOC_ORDER = ["define", "epictetus", "evidence", "marcus", "seneca", "assume", "diogenes", "occam", "counter", "hume", "conseq", "camus", "steel"];
const SOC_CORE = ["define", "evidence", "assume", "counter", "conseq", "steel"];
const SOC_LENS = [["epictetus", "Epictetus"], ["marcus", "Marcus Aurelius"], ["seneca", "Seneca"], ["diogenes", "Diogenes"], ["camus", "Camus"], ["occam", "Occam"], ["hume", "Hume"]];
const SOC_DEF = { self: ["epictetus", "marcus", "seneca", "camus"], world: ["diogenes", "occam", "hume", "marcus"] };
S.soc ||= [];
const so = $("#soc"); let SC = null, socView = null;
const socNew = () => ({ id: uid(), at: Date.now(), claim: "", kind: "world", mode: "full", lenses: SOC_DEF.world.slice(), before: 50, after: null, ans: {} });
function socQs(r) {
  if (r.mode === "quick") return ["define", r.kind === "self" ? "epictetus" : "diogenes", "evidence"];
  return SOC_ORDER.filter((k) => SOC_CORE.includes(k) || r.lenses.includes(k));
}
const socSteps = (r) => ["claim", "before", ...socQs(r), "after", "end"];
function openSoc() {
  SC = S.socDraft ? { r: S.socDraft, i: 0 } : { r: socNew(), i: 0 };
  socView = null; socDraw(); so.showModal();
}
const socSure = (v) => (v <= 10 ? "Not at all sure" : v <= 35 ? "Doubtful" : v <= 65 ? "Coin flip" : v <= 90 ? "Pretty sure" : "Certain");
function socMove(r) {
  const d = (r.after ?? r.before) - r.before, n = Math.abs(d);
  return d <= -20 ? `Down ${n} points. The questions found something. That's the method working.`
    : d <= -5 ? `Down ${n} points. Worth holding a little more loosely.`
    : d < 5 ? "About the same. Either it's solid, or it's worth another look on a fresh day."
    : d < 20 ? `Up ${n} points. It held up.` : `Up ${n} points. It survived the questioning.`;
}
function socPrompt(r) {
  const qa = socQs(r).filter((k) => (r.ans[k] || "").trim()).map((k) => `- ${SOC_Q[k].q} ${r.ans[k].trim().slice(0, 280)}`).join("\n");
  return `Check this claim for logical consistency and facts, Socratic style. Name any fallacies, hidden assumptions, or contradictions, and what evidence would settle it. Be brief and plain.\n\nClaim: "${r.claim.trim().slice(0, 400)}"\nAbout: ${r.kind === "self" ? "myself" : "the world"}\nMy confidence: ${esc(r.before)}% before questioning, ${esc(r.after ?? r.before)}% after.${qa ? "\nMy answers:\n" + qa : ""}`.slice(0, 1900);
}
function socSlider(id, v, label) {
  return `<p class="st-big">${label}</p>
    <div class="soc-conf"><output id="${id}-o" class="soc-num">${v}%</output><p class="muted" id="${id}-w">${socSure(v)}</p>
    <input type="range" id="${id}" min="0" max="100" step="5" value="${v}" aria-label="${esc(label)}">
    <div class="soc-ends"><span>Not at all</span><span>Certain</span></div></div>`;
}
function socSummary(r, saved) {
  const qs = socQs(r).filter((k) => (r.ans[k] || "").trim());
  return `<div class="st-card"><p class="eyebrow" id="soc-title">${saved ? esc(new Date(r.at).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })) : "Untangle a thought"}</p>
    <p class="soc-claim">"${esc(r.claim)}"</p>
    <div class="soc-move"><span class="soc-num sm">${esc(r.before)}%</span><span aria-hidden="true">&rarr;</span><span class="soc-num sm">${esc(r.after ?? r.before)}%</span></div>
    <p>${esc(socMove(r))}</p>
    ${qs.length ? `<ol class="soc-qa">${qs.map((k) => `<li><p class="eyebrow">${esc(SOC_Q[k].lens)}</p><p class="q">${esc(SOC_Q[k].q)}</p><p>${esc(r.ans[k])}</p></li>`).join("")}</ol>` : `<p class="muted">No written answers this time. Thinking it through still counts.</p>`}
    <div class="cta-row">${askBtn(socPrompt(r), "Ask Perplexity to check it")}</div>
    ${saved ? `<button class="linkish soc-del" id="soc-del">Delete this one</button>` : ""}</div>`;
}
function socDraw() {
  const body = $("#soc-body"), nx = $("#soc-next"), pv = $("#soc-prev");
  hush(); sayMark($("#soc-say"), false); $("#soc-say").hidden = !TTS;
  if (socView) { // reading a saved one from the journal
    $("#soc-count").textContent = "Claims journal"; $("#soc-fill").style.width = "100%";
    body.innerHTML = socSummary(socView, true); pv.disabled = false; pv.textContent = "Back"; nx.textContent = "Close";
    $("#soc-del").onclick = async () => { if (!(await confirmBox("Delete this claim from your journal?", "Delete"))) return; S.soc = S.soc.filter((x) => x.id !== socView.id); save(); socView = null; socDraw(); };
    body.scrollTop = 0; return;
  }
  const r = SC.r, steps = socSteps(r), k = steps[SC.i], nq = socQs(r).length, qi = SC.i - 2;
  $("#soc-count").textContent = k === "claim" ? "Untangle a thought" : k === "before" || k === "after" ? "Confidence" : k === "end" ? "Done" : `Question ${qi + 1} of ${nq}`;
  $("#soc-fill").style.width = `${Math.round((SC.i / (steps.length - 1)) * 100)}%`;
  pv.disabled = SC.i === 0; pv.textContent = "Back";
  if (k === "claim") {
    const past = S.soc.slice().reverse().slice(0, 20);
    body.innerHTML = `<div class="st-card"><p class="eyebrow" id="soc-title">Untangle a thought</p>
      <p class="muted">Type a thought you want to test, like "I always mess things up." Famous philosophers ask questions about the thought, one at a time, and you answer.</p>
      ${S.socDraft && S.socDraft.claim ? `<p class="soc-resume">Picked up where you left off. <button class="linkish" id="soc-fresh">Start a new one</button></p>` : ""}
      <label class="fld big"><span>What thought do you want to test?</span><textarea id="soc-claim" rows="3" placeholder="e.g. &quot;I always mess things up&quot; or &quot;This diet works for everyone&quot;">${esc(r.claim)}</textarea></label>
      <div class="soc-opt"><p class="soc-lbl">The thought is about</p><div class="chips" role="group" aria-label="What it's about">
        <button class="chip" data-kind="self" aria-pressed="${r.kind === "self"}">Me</button><button class="chip" data-kind="world" aria-pressed="${r.kind === "world"}">The world</button></div></div>
      <div class="soc-opt"><p class="soc-lbl">How many questions</p><div class="chips" role="group" aria-label="How many questions">
        <button class="chip" data-mode="quick" aria-pressed="${r.mode === "quick"}">Quick: 3 questions</button><button class="chip" data-mode="full" aria-pressed="${r.mode === "full"}">Full: ${socQs({ ...r, mode: "full" }).length} questions</button></div></div>
      ${r.mode === "full" ? `<div class="soc-opt"><p class="soc-lbl">Philosophers who ask questions <span class="muted">(Socrates is always included)</span></p><div class="chips" role="group" aria-label="Philosopher lenses">
        ${SOC_LENS.map(([id, nm]) => `<button class="chip" data-lens="${id}" aria-pressed="${r.lenses.includes(id)}">${nm}</button>`).join("")}
        <button class="chip" data-lens="all" aria-pressed="${r.lenses.length === SOC_LENS.length}">All of them</button></div></div>` : ""}
      ${past.length ? `<section class="soc-jr"><h2>Claims journal</h2><ul>${past.map((x) => `<li><button data-socv="${esc(x.id)}"><span>${esc(x.claim.slice(0, 70))}${x.claim.length > 70 ? "…" : ""}</span><b>${esc(x.before)}% &rarr; ${esc(x.after ?? x.before)}%</b></button></li>`).join("")}</ul></section>` : ""}
    </div>`;
    const ta = $("#soc-claim"); ta.oninput = () => { r.claim = ta.value; };
    $$("[data-kind]", body).forEach((b) => b.onclick = () => { r.kind = b.dataset.kind; r.lenses = SOC_DEF[r.kind].slice(); socDraw(); });
    $$("[data-mode]", body).forEach((b) => b.onclick = () => { r.mode = b.dataset.mode; socDraw(); });
    $$("[data-lens]", body).forEach((b) => b.onclick = () => {
      const id = b.dataset.lens;
      if (id === "all") r.lenses = r.lenses.length === SOC_LENS.length ? SOC_DEF[r.kind].slice() : SOC_LENS.map((x) => x[0]);
      else r.lenses = r.lenses.includes(id) ? r.lenses.filter((x) => x !== id) : [...r.lenses, id];
      socDraw();
    });
    $$("[data-socv]", body).forEach((b) => b.onclick = () => { socView = S.soc.find((x) => x.id === b.dataset.socv); socDraw(); });
    const fr = $("#soc-fresh"); if (fr) fr.onclick = () => { S.socDraft = null; save(); SC = { r: socNew(), i: 0 }; socDraw(); };
    nx.textContent = "Start";
  } else if (k === "before" || k === "after") {
    if (k === "after" && r.after == null) r.after = r.before;
    body.innerHTML = `<div class="st-card"><p class="eyebrow" id="soc-title">${k === "before" ? "Before we start" : "After the questions"}</p>
      <p class="soc-claim">"${esc(r.claim)}"</p>
      ${socSlider("soc-r", k === "before" ? r.before : r.after, k === "before" ? "How sure are you that it's true?" : "Now how sure are you?")}
      ${k === "after" ? `<p class="muted">You started at ${esc(r.before)}%. Moving is fine. Not moving is fine too.</p>` : ""}</div>`;
    const sl = $("#soc-r"); sl.oninput = () => { const v = +sl.value; if (k === "before") r.before = v; else r.after = v; $("#soc-r-o").textContent = v + "%"; $("#soc-r-w").textContent = socSure(v); };
    nx.textContent = k === "before" ? "Start questions" : "See the result";
  } else if (k === "end") {
    body.innerHTML = socSummary(r, false); nx.textContent = "Save to journal";
  } else {
    const Q = SOC_Q[k];
    body.innerHTML = `<div class="st-card"><p class="eyebrow" id="soc-title">${esc(Q.lens)}${Q.lens === "The ladder" ? "" : " lens"}</p>
      <p class="soc-claim sm">"${esc(r.claim)}"</p>
      <p class="st-big">${esc(Q.q)}</p><p class="muted">${esc(Q.hint)}</p>
      ${Q.quote || Q.para ? `<figure class="soc-quote"><blockquote>${esc(Q.quote || Q.para)}</blockquote><figcaption>— <a href="${esc(Q.cite[1])}" target="_blank" rel="noopener">${esc(Q.cite[0])}</a></figcaption></figure>` : ""}
      <label class="fld"><span>Your answer <em>(optional)</em></span><textarea id="soc-a" rows="4" placeholder="A few words is plenty.">${esc(r.ans[k] || "")}</textarea></label></div>`;
    const ta = $("#soc-a"); ta.oninput = () => { r.ans[k] = ta.value; };
    nx.textContent = qi === nq - 1 ? "Done questioning" : "Next question";
  }
  body.scrollTop = 0;
}
function socGo(d) {
  if (socView) { if (d > 0) so.close(); else { socView = null; socDraw(); } return; }
  const r = SC.r, steps = socSteps(r), k = steps[SC.i];
  if (d > 0 && k === "claim" && !r.claim.trim()) { toast("Type the claim first. One sentence is plenty."); $("#soc-claim")?.focus(); return; }
  if (d > 0 && k === "end") {
    r.at = Date.now(); S.soc.push(r); S.soc = S.soc.slice(-50); S.socDraft = null; save();
    toast("Saved to your claims journal."); SC = { r: socNew(), i: 0 }; so.close(); return;
  }
  SC.i = Math.max(0, Math.min(steps.length - 1, SC.i + d));
  S.socDraft = r.claim.trim() ? r : null; save();
  socDraw();
}
$("#soc-next").onclick = () => socGo(1);
$("#soc-prev").onclick = () => socGo(-1);
$("#soc-close").onclick = () => so.close();
so.onclose = () => { hush(); if (SC && SC.r.claim.trim() && !S.soc.includes(SC.r)) { S.socDraft = SC.r; save(); } };
$("#soc-say").onclick = () => {
  const b = $("#soc-say"); if (b.getAttribute("aria-pressed") === "true") { hush(); return; }
  const card = $("#soc-body .st-card"); if (!card) return;
  const parts = [...card.querySelectorAll(".eyebrow, .soc-claim, .st-big, .muted, blockquote, .q, .soc-qa p:not(.eyebrow):not(.q)")].map((e) => e.textContent.trim()).filter(Boolean);
  sayAll(parts, b);
};
document.addEventListener("click", (e) => { const b = e.target.closest("[data-soc]"); if (b) { e.preventDefault(); openSoc(); } });
const SOC_CARD = `<button class="soc-card" data-soc><span class="soc-ic" aria-hidden="true">?</span><span><b>Untangle a thought</b><span class="muted">Test a thought or claim, one question at a time. With Socrates, the Stoics, Diogenes, and friends.</span></span></button>`;

/* ---------- monthly backup reminder ---------- */
function bakNudge() {
  return `<section class="bak-nudge" aria-label="Backup reminder">
    <p class="eyebrow">Monthly backup</p>
    <p><b>Your list only lives on this phone.</b> Last backup: ${esc(bakAgo())}. One tap sends a copy to your downloads.</p>
    <div class="cta-row"><button class="btn primary" data-bak="now">Back up now</button><button class="btn ghost" data-bak="later">Remind me in a week</button></div>
  </section>`;
}
async function doBackup() {
  await PICQ.ready(); const pics = await photos.all(); PICQ.unused().forEach((k) => delete pics[k]); // files waiting to be deleted stay out of backups
  const data = { app: "spare-brain", v: 1, saved: new Date().toISOString(), state: { ...S, rsPrev: undefined, ckUndo: undefined, dmg: undefined }, photos: pics };
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: "application/json" }));
  a.download = `spare-brain-backup-${isoOff(0)}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  S.bak.last = Date.now(); S.bak.snooze = 0; save();
  toast("Backup file sent to your downloads. To make sure it works, use Check a backup file in Settings. Next reminder in a month.");
}
/* v302: restore checks the file and tries it on a copy first, keeps what's here now so it can be put back,
   and only replaces anything once every photo and the new data are saved on this phone. */
const BAK_APPS = ["spare-brain", "next-move", "what-do-i-do-next"];
const isObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
async function readBackup(f) {
  if (f.size > NMGuard.LIM.file) return { ok: false, why: "That file is far bigger than any real backup, so it wasn't opened. Nothing was changed." };
  let d; try { d = JSON.parse(await f.text()); } catch (_) { return { ok: false, why: "That file can't be read. It may be damaged, or it isn't a backup." }; }
  if (!isObj(d) || !BAK_APPS.includes(d.app)) return { ok: false, why: "That file isn't a backup from this app." };
  if (d.v != null && !(d.v === 1)) return { ok: false, why: "That backup is from a newer version of Spare Brain. Update the app, then try again." };
  if (!isObj(d.state) || !Array.isArray(d.state.tasks) || !d.state.tasks.every(isObj)) return { ok: false, why: "That backup is damaged: its task list can't be read. Nothing was changed." };
  if (d.photos != null && (!isObj(d.photos) || !Object.entries(d.photos).every(([k, v]) => NMGuard.pic(v) && !k.startsWith("_")))) return { ok: false, why: "That backup is damaged: some photos can't be read. Nothing was changed." };
  const chk = NMGuard.check(d.state); if (!chk.ok) return chk;
  const cand = chk.state, keep = S;
  try { S = cand; S.ctx ||= { time: 30, energy: 2, cat: "any", est: ["time", "energy"] }; S.tasks.forEach((t) => { if (!Array.isArray(t.log)) t.log = []; t.where ||= "any"; }); dtFix(); clkFix(); estFix(); S.cols ||= []; S.bak ||= { last: 0, base: Date.now(), snooze: 0, on: true }; }
  catch (_) { return { ok: false, why: "That backup couldn't be opened by this version of the app. Nothing was changed." }; }
  finally { S = keep; }
  delete cand.rsPrev; delete cand.ckUndo; delete cand.dmg; if (S.dmg) cand.dmg = S.dmg;
  return { ok: true, d: { ...d, state: cand }, cand, said: NMGuard.say(chk), np: Object.keys(d.photos || {}).length };
}
async function doRestore(c) {
  const { d, cand } = c, ph = Object.entries(d.photos || {});
  if (!store.persistent) { S = cand; for (const [k, v] of ph) await photos.set(k, v); catSync(); toast("Backup restored for now. This browser doesn't save, so it resets when you leave."); applyTheme(); go("brief"); return; }
  // 1. Keep what's here now.
  const prev = JSON.stringify({ ...S, rsPrev: undefined });
  let kept = await photos.set("_prev", prev);
  if (kept) store.del("nextmove_prev"); else kept = store.set("nextmove_prev", JSON.parse(prev)) === "ok";
  if (!kept && !(await confirmBox("This phone couldn't keep a copy of what's here now, so you won't be able to put it back. Replace it anyway?", "Replace anyway"))) return;
  // 2. Photos first. If any fail, stop before touching the data.
  let bad = 0; for (const [k, v] of ph) if (!(await photos.set(k, v))) bad++;
  if (bad) { toast(`${bad} of ${ph.length} photos couldn't be saved on this phone, so nothing was replaced. The phone may be full.`); return; }
  // 3. The new data.
  cand.bak.last = Date.now(); if (kept) cand.rsPrev = { at: Date.now() };
  if (store.set(KEY, cand) !== "ok") { store.set(KEY, S); toast("This phone couldn't save the backup, so nothing was replaced. The phone may be full."); return; }
  // 4. Restart so every start-up fix runs. If start-up fails, store.js puts the old data back.
  store.set("nm_rs", { n: cand.tasks.length, p: ph.length });
  location.reload();
}
async function unRestore() {
  const x = store.get("nextmove_prev", null); let prev = x && JSON.stringify(x); if (!prev) prev = await photos.get("_prev");
  if (!prev) { toast("The copy from before the restore isn't on this phone anymore."); delete S.rsPrev; save(); render(); return; }
  if (!(await confirmBox("Put back what was on this phone before the restore? What's here now will be replaced.", "Put it back"))) return;
  let p; try { p = JSON.parse(prev); } catch (_) { toast("The copy from before the restore is damaged. Nothing was changed."); return; }
  delete p.rsPrev; await PICQ.add(...PICQ.mine()); // pictures only the restored list used go at the next start
  if (store.set(KEY, p) !== "ok") { store.set(KEY, S); toast("This phone couldn't save, so nothing was changed. The phone may be full."); return; }
  await photos.del("_prev"); store.del("nextmove_prev"); location.reload();
}
function bindBak(m) {
  $$("[data-bak]", m).forEach((b) => b.onclick = async () => {
    if (b.dataset.bak === "now") await doBackup();
    else { S.bak.snooze = Date.now() + 7 * 864e5; save(); toast("Okay. The backup reminder will come back in a week."); }
    render();
  });
}
function bakCal(el) {
  if (!el) return;
  const st = new Date(); st.setDate(st.getDate() + 1); st.setHours(10, 0, 0, 0);
  const en = new Date(st.getTime() + 5 * 6e4), title = "Spare Brain: back up my list";
  const details = "Open Spare Brain > More > Download backup. Takes one tap. Keep the file somewhere safe, like cloud storage, or email it to yourself.\n" + SHARE_URL;
  const gq = new URLSearchParams({ action: "TEMPLATE", text: title, dates: icsDate(st) + "/" + icsDate(en), details, recur: "RRULE:FREQ=MONTHLY" });
  const gUrl = "https://calendar.google.com/calendar/render?" + gq.toString(), E2 = encodeURIComponent;
  el.href = IS_ANDROID ? `intent:#Intent;action=android.intent.action.INSERT;type=vnd.android.cursor.item/event;S.title=${E2(title)};S.description=${E2(details)};l.beginTime=${st.getTime()};l.endTime=${en.getTime()};S.rrule=${E2("FREQ=MONTHLY")};S.browser_fallback_url=${E2(gUrl)};end` : gUrl;
}

/* ---------- read aloud ---------- */
function sayMark(btn, on) { if (!btn) return; btn.setAttribute("aria-pressed", on ? "true" : "false"); const l = btn.querySelector("span"); if (l) l.textContent = on ? "Stop reading" : "Read aloud"; }
function hush() { if (!TTS) return; speechSynthesis.cancel(); sayMark(sayBtn, false); sayBtn = null; }
window.NMHush = hush; /* v324: the reference note can quiet read-aloud */
function pickVoice() { const v = speechSynthesis.getVoices(); const lang = (navigator.language || "en-US").slice(0, 2); return v.find((x) => x.lang.startsWith(lang) && x.localService && x.default) || v.find((x) => x.lang.startsWith(lang) && x.localService) || v.find((x) => x.lang.startsWith(lang)) || null; }
function sayAll(parts, btn, onEnd) {
  if (!TTS) return;
  speechSynthesis.cancel(); if (sayBtn && sayBtn !== btn) sayMark(sayBtn, false);
  sayBtn = btn; sayMark(btn, true);
  const voice = pickVoice();
  parts.forEach((p, i) => {
    const u = new SpeechSynthesisUtterance(p); u.rate = 0.92; u.pitch = 1; if (voice) u.voice = voice;
    if (i === parts.length - 1) u.onend = () => { if (sayBtn === btn && !btn.dataset.keep) sayMark(btn, false); onEnd && onEnd(); };
    speechSynthesis.speak(u);
  });
}

/* ---------- step-by-step mode ---------- */
const st = $("#stepper"); let stG = null, stI = 0, stLock = null, stAuto = false, stT0 = 0;
S.glive ||= {}; S.glog ||= {};
const fmtSecs = (x) => { x = Math.round(x); if (x < 60) return `${Math.max(1, x)} sec`; if (x < 600) { const m = Math.floor(x / 60), r = x % 60; return r ? `${m} min ${r} sec` : `${m} min`; } const m = Math.round(x / 60); return m < 60 ? `${m} min` : fmtMins(m); };
const stLive = () => (S.glive[stG.id] ||= { at: Date.now(), secs: [] });
function stClock() { // add time on the current step since it was shown (paused while the app is hidden)
  if (!stG || !stT0 || stI >= stG.steps.length) { stT0 = 0; return; }
  const ms = Math.min(Date.now() - stT0, 2 * 3600e3); stT0 = 0;
  const L = stLive(); L.secs[stI] = (L.secs[stI] || 0) + ms / 1000; save();
}
const stStart = () => { stT0 = document.visibilityState === "hidden" ? 0 : Date.now(); };
const lastRun = (id) => { const r = S.glog[id]; return r && r.length ? r[r.length - 1] : null; };
const stPos = () => { try { return JSON.parse(localStorage.getItem("nm-steps") || "{}"); } catch (e) { return {}; } };
const stSave = (id, i) => { const p = stPos(); if (i == null) delete p[id]; else p[id] = i; try { localStorage.setItem("nm-steps", JSON.stringify(p)); } catch (e) {} };
async function stWake() { try { if ("wakeLock" in navigator && !stLock) { stLock = await navigator.wakeLock.request("screen"); stLock.addEventListener("release", () => { stLock = null; }); } } catch (e) {} }
function openSteps(g) {
  stG = g; const saved = stPos()[g.id]; stI = Number.isInteger(saved) && saved < g.steps.length ? saved : 0;
  try { stAuto = localStorage.getItem("nm-tts") === "1"; } catch (e) { stAuto = false; }
  $("#st-say").hidden = !TTS; $("#st-say").dataset.keep = "1";
  if (stI === 0) delete S.glive[g.id];
  stDraw(stI > 0); st.showModal(); stWake();
}
function stText(i) { const g = stG; return i < g.steps.length ? `Step ${i + 1}. ${g.steps[i]}` : `All done. Shortcut: ${g.cheese}`; }
function stDraw(resumed) {
  const g = stG, n = g.steps.length, end = stI >= n;
  $("#st-count").textContent = end ? "Done" : `Step ${stI + 1} of ${n}`;
  $("#st-fill").style.width = `${Math.round((Math.min(stI + (end ? 0 : 1), n) / n) * 100)}%`;
  $("#st-body").innerHTML = end
    ? `<div class="st-card end"><p class="eyebrow" id="st-title">${esc(g.title)}</p><p class="st-big">Done. That counts.</p>
       ${stTimes(g)}
       <aside class="box tip"><p class="bx-h">Shortcut</p><p>${esc(g.cheese)}</p></aside>
       <aside class="box warn"><p class="bx-h">Don't</p><ul>${g.avoid.map((a) => `<li>${esc(a)}</li>`).join("")}</ul></aside></div>`
    : `<div class="st-card"><p class="eyebrow" id="st-title">${esc(g.title)}</p>
       ${g.noimg ? "" : `<button class="st-pic" id="st-pic" aria-label="Show the picture bigger"><img src="img/g-${g.id}.webp" alt=""></button>`}
       <p class="st-num" aria-hidden="true">${stI + 1}</p><p class="st-big">${esc(g.steps[stI])}</p>
       ${lastRun(g.id)?.secs?.[stI] ? `<p class="muted st-last">Last time this step took ${fmtSecs(lastRun(g.id).secs[stI])}. No rush.</p>` : ""}
       ${resumed ? `<p class="muted st-resume">Picked up where you left off. <button class="linkish" id="st-over">Start over</button></p>` : ""}</div>`;
  $("#st-prev").disabled = stI === 0;
  $("#st-prev").textContent = "Back";
  $("#st-next").textContent = end ? "Finish" : "Done with this step";
  sayMark($("#st-say"), stAuto);
  const pic = $("#st-pic"); if (pic) pic.onclick = () => pic.classList.toggle("big");
  const ov = $("#st-over"); if (ov) ov.onclick = () => { stI = 0; stSave(g.id, null); delete S.glive[g.id]; save(); stDraw(); };
  stStart();
  $("#st-body").scrollTop = 0;
  if (stAuto && TTS) sayAll([stText(stI)], $("#st-say"));
}
function stGo(d) {
  const n = stG.steps.length;
  if (d > 0 && stI >= n) {
    const L = S.glive[stG.id], secs = L ? Array.from({ length: n }, (_, i) => Math.round(L.secs[i] || 0)) : [];
    if (L) { (S.glog[stG.id] ||= []).push({ at: Date.now(), secs, total: secs.reduce((a, b) => a + b, 0) }); S.glog[stG.id] = S.glog[stG.id].slice(-10); delete S.glive[stG.id]; save(); }
    stSave(stG.id, null); st.close(); toast(L ? `Guide done in ${fmtSecs(secs.reduce((a, b) => a + b, 0))}. Saved.` : "Guide done. Good."); render(); return;
  }
  stClock();
  stI = Math.max(0, Math.min(n, stI + d)); stSave(stG.id, stI < n ? stI : null); stDraw();
}
$("#st-next").onclick = () => stGo(1);
$("#st-prev").onclick = () => stGo(-1);
$("#st-close").onclick = () => { stClock(); st.close(); };
st.addEventListener("cancel", () => stClock());
$("#st-say").onclick = () => {
  stAuto = !stAuto; try { localStorage.setItem("nm-tts", stAuto ? "1" : "0"); } catch (e) {}
  if (stAuto) sayAll([stText(stI)], $("#st-say")); else hush();
  sayMark($("#st-say"), stAuto);
};
st.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") { e.preventDefault(); stGo(1); } else if (e.key === "ArrowLeft") { e.preventDefault(); stGo(-1); } });
let stX = null, stY = null;
$("#st-body").addEventListener("pointerdown", (e) => { stX = e.clientX; stY = e.clientY; });
$("#st-body").addEventListener("pointerup", (e) => { if (stX == null) return; const dx = e.clientX - stX, dy = e.clientY - stY; stX = null; if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) stGo(dx < 0 ? 1 : -1); });
st.onclose = () => { stClock(); hush(); if (stLock) { stLock.release().catch(() => {}); stLock = null; } };
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && st.open) { stWake(); if (!stT0) stStart(); } if (document.visibilityState === "hidden") { hush(); if (st.open) stClock(); } });
const stShort = (x) => { x = x.split(/[.:!?]/)[0]; if (x.length <= 36) return x; const c = x.slice(0, 36); return c.slice(0, c.lastIndexOf(" ")) + "…"; };
function stTimes(g) {
  const L = S.glive[g.id]; if (!L || !L.secs.some(Boolean)) return "";
  const secs = g.steps.map((_, i) => L.secs[i] || 0), tot = secs.reduce((a, b) => a + b, 0), prev = lastRun(g.id);
  const slow = secs.indexOf(Math.max(...secs));
  return `<section class="st-times" aria-label="Time on each step"><p class="bx-h">Your times</p>
    <ol>${secs.map((x, i) => `<li${i === slow && secs.length > 2 ? ' class="slow"' : ""}><span>${esc(stShort(g.steps[i]))}</span><b>${x ? fmtSecs(x) : "skipped"}</b></li>`).join("")}</ol>
    <p class="st-tot">Total <b>${fmtSecs(tot)}</b>${prev ? ` · last time ${fmtSecs(prev.total)}` : ""}</p></section>`;
}

/* ---------- nav ---------- */
// Fresh start: Briefing tab, app open, and coming back to the app all land on a clean start screen.
// The last sitrep is kept only for the "Same as last time" button.
function freshStart() {
  S.sitrep = null; save();
  draftSR = null; sq = 0; triKey = null; sosView = false; gq = ""; gOnly = ""; snoozeOpen = false; sessionSkip.clear();
  NAV = []; view = "sitrep"; render(); window.scrollTo({ top: 0 });
}
let hiddenAt = 0;
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") { hiddenAt = Date.now(); return; }
  if (!hiddenAt || Date.now() - hiddenAt < 30000 || document.querySelector("dialog[open]")) return;
  if (view === "brief") planFresh() ? render() : freshStart(); // plan stays for 3 hours
  else if (view === "sitrep" && !draftSR && !sosView && !triKey) freshStart();
});
$$(".tabs button").forEach((b) => b.onclick = () => { const v = b.dataset.view; if (sosHold && sosHold.v === "sitrep" && sosHold.d && !draftSR) { draftSR = sosHold.d; sq = sosHold.q; } sosHold = null; sosView = false; triKey = null;
  if (v === "brief") { NAV = []; if (planFresh()) return go("brief", { root: 1 }); return freshStart(); }
  if (v === "fit" && view === "fit") { if (NMF.back()) return; }
  if (v === "toys") toysFrom = view; if (v === "fit") fitFrom = view;
  go(v, { root: 1 }); });
$("#b-back").onclick = () => { navBack(); };
$("#b-set").onclick = () => { /* v339: opens Settings itself, not the Toolbox. Back returns to the screen you were on. */ if (view === "more") { $("main h1")?.focus?.(); return; } go("more"); };
$("#b-sos").onclick = () => { /* v327: SOS opens at once. A check-in in progress and the screen you were on are kept, and Back returns to them. */
  if (sosView || triKey) { triKey = null; sosView = true; render(); window.scrollTo({ top: 0 }); return; }
  sosHold = { v: view, d: draftSR, q: sq, y: Math.round(window.scrollY) || 0 }; draftSR = null; triKey = null; sosView = true;
  if (view === "sitrep") { render(); window.scrollTo({ top: 0 }); } else go("sitrep"); };
$("#f-title").addEventListener("input", () => { titleSugg(); stepSugg(); });
$("#f-notes").addEventListener("input", () => { clearTimeout(window._sgT); window._sgT = setTimeout(stepSugg, 250); });
// ---- calendar reminders ----
const REP_NAME = { 1: "Daily", 7: "Weekly", 14: "Every 2 weeks", 30: "Monthly", 90: "Every 3 months", 180: "Every 6 months", 365: "Yearly" };
const RRULE = { 1: "FREQ=DAILY", 7: "FREQ=WEEKLY", 14: "FREQ=WEEKLY;INTERVAL=2", 30: "FREQ=MONTHLY", 90: "FREQ=MONTHLY;INTERVAL=3", 180: "FREQ=MONTHLY;INTERVAL=6", 365: "FREQ=YEARLY" };
const IS_ANDROID = /android/i.test(navigator.userAgent);
let RM = null; // { t, day, time, date, clock }
function remindDetails(t) {
  const fmtD = (iso) => { const [y, m, d] = iso.split("-").map(Number); return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" }); };
  const steps = (t.notes || "").split("\n").map((x) => x.trim()).filter(Boolean);
  const g = t.guide && GUIDES.find((x) => x.id === t.guide);
  const L = [
    t.title,
    [t.due ? "Due " + fmtD(t.due) + (t.at ? " at " + fmtAt(t.at) : "") : "", t.rep === 1 && t.dow?.length ? "Repeats " + RT.daysTxt(t.dow).toLowerCase() : REP_NAME[t.rep] ? "Repeats " + REP_NAME[t.rep].toLowerCase() : ""].filter(Boolean).join(" · "),
    [spentL(t, "About "), effL(t), `${IMP[(t.imp || 2) - 1][1]} importance`, t.where && t.where !== "any" ? "Where: " + (WHERE.find((w) => w[0] === t.where)?.[1] || t.where) : "", CATS[t.cat] ? "Category: " + CATS[t.cat].label : ""].filter(Boolean).join(" · "),
    steps.length ? "\nSteps and notes:\n" + steps.map((x, i) => `${i + 1}. ${x}`).join("\n") : "",
    g ? `\nField guide: ${g.title}\n${SHARE_URL}#g=${g.id}` : "",
    `\nOpen Spare Brain: ${SHARE_URL}`,
  ];
  return L.filter(Boolean).join("\n");
}
function rmStart() {
  const d = new Date();
  let day;
  if (RM.day === "today") day = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  else if (RM.day === "tomorrow") day = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
  else { const iso = RM.day === "due" ? RM.t.due : RM.day === "before" ? isoShift(RM.t.due, -1) : RM.date; if (!iso) return null; const [y, m, dd] = iso.split("-").map(Number); day = new Date(y, m - 1, dd); }
  const [hh, mm] = (RM.time === "custom" ? RM.clock : RM.time).split(":").map(Number);
  day.setHours(hh, mm || 0, 0, 0);
  return day;
}
function isoShift(iso, n) { const [y, m, d] = iso.split("-").map(Number); return new Date(y, m - 1, d + n).toLocaleDateString("en-CA"); }
const icsDate = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const icsEsc = (x) => String(x ?? "").replace(/\r\n?/g, "\n").replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
function icsFold(line) { // fold at 73 bytes, never inside a character
  const enc = new TextEncoder(), out = []; let cur = "", n = 0;
  for (const ch of line) { const b = enc.encode(ch).length; if (n + b > 73) { out.push(cur); cur = " "; n = 1; } cur += ch; n += b; }
  out.push(cur); return out.join("\r\n");
}
const BYDAY = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];
const rruleOf = (t) => t.rep === 1 && t.dow?.length && t.dow.length < 7 ? "FREQ=WEEKLY;BYDAY=" + t.dow.map((d) => BYDAY[d]).join(",") : RRULE[t.rep];
// Calendar pieces for one task starting at st: Google link and Android insert intent
function calPieces(t, st) {
  const details = remindDetails(t), title = "Spare Brain: " + t.title, en = new Date(st.getTime() + Math.max(5, calMins(t)) * 6e4), rr = rruleOf(t);
  const gq = new URLSearchParams({ action: "TEMPLATE", text: title, dates: icsDate(st) + "/" + icsDate(en), details });
  if (rr) gq.set("recur", "RRULE:" + rr);
  const gUrl = "https://calendar.google.com/calendar/render?" + gq.toString(), E2 = (x) => encodeURIComponent(x);
  const intent = `intent:#Intent;action=android.intent.action.INSERT;type=vnd.android.cursor.item/event;S.title=${E2(title)};S.description=${E2(details)};l.beginTime=${st.getTime()};l.endTime=${en.getTime()};${rr ? "S.rrule=" + E2(rr) + ";" : ""}S.browser_fallback_url=${E2(gUrl)};end`;
  return { title, details, en, rr, gUrl, intent };
}
// One VEVENT (unfolded lines) with an alert at the time. A stable uid means re-importing updates instead of duplicating.
function icsEvent(t, st, uidv) {
  const c = calPieces(t, st);
  return ["BEGIN:VEVENT", `UID:${icsEsc(uidv)}@mynextmove`, `DTSTAMP:${icsDate(new Date())}`, `DTSTART:${icsDate(st)}`, `DTEND:${icsDate(c.en)}`, `SUMMARY:${icsEsc(c.title)}`, `DESCRIPTION:${icsEsc(c.details)}`, `URL:${SHARE_URL}`, c.rr ? `RRULE:${c.rr}` : "",
    "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${icsEsc(t.title)}`, "TRIGGER:PT0M", "END:VALARM", "END:VEVENT"].filter(Boolean);
}
function rmLinks() {
  const t = RM.t, st = rmStart();
  const ok = st && !isNaN(st);
  $("#rm-when").innerHTML = ok ? `Reminder: <b>${esc(st.toLocaleString(undefined, { weekday: "long", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }))}</b>${t.rep === 1 && t.dow?.length ? ", repeats " + esc(RT.daysTxt(t.dow).toLowerCase()) : REP_NAME[t.rep] ? ", repeats " + esc(REP_NAME[t.rep].toLowerCase()) : ""}.${st < Date.now() ? " <b class='minus'>That time has passed.</b>" : ""}` : "Pick a date.";
  const details = remindDetails(t), title = "Spare Brain: " + t.title;
  $("#rm-prev").textContent = details;
  ["rm-android", "rm-ics", "rm-google"].forEach((id) => $("#" + id).classList.toggle("off", !ok));
  if (!ok) return;
  const en = new Date(st.getTime() + Math.max(5, calMins(t)) * 6e4), rr = rruleOf(t);
  // Google Calendar (web or app)
  const gq = new URLSearchParams({ action: "TEMPLATE", text: title, dates: icsDate(st) + "/" + icsDate(en), details });
  if (rr) gq.set("recur", "RRULE:" + rr);
  const gUrl = "https://calendar.google.com/calendar/render?" + gq.toString();
  $("#rm-google").href = gUrl;
  // Android calendar app: insert-event intent, falls back to Google Calendar
  const E2 = (x) => encodeURIComponent(x);
  $("#rm-android").href = `intent:#Intent;action=android.intent.action.INSERT;type=vnd.android.cursor.item/event;S.title=${E2(title)};S.description=${E2(details)};l.beginTime=${st.getTime()};l.endTime=${en.getTime()};${rr ? "S.rrule=" + E2(rr) + ";" : ""}S.browser_fallback_url=${E2(gUrl)};end`;
  $("#rm-android").hidden = !IS_ANDROID;
  $("#rm-android").classList.toggle("primary", IS_ANDROID); $("#rm-ics").classList.toggle("primary", !IS_ANDROID); $("#rm-ics").classList.toggle("ghost", IS_ANDROID);
  // .ics with two alerts: 10 minutes before and at the time
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Spare Brain//EN", "CALSCALE:GREGORIAN", "BEGIN:VEVENT",
    `UID:${icsEsc(t.id)}-${st.getTime()}@mynextmove`, `DTSTAMP:${icsDate(new Date())}`, `DTSTART:${icsDate(st)}`, `DTEND:${icsDate(en)}`,
    `SUMMARY:${icsEsc(title)}`, `DESCRIPTION:${icsEsc(details)}`, `URL:${SHARE_URL}`, rr ? `RRULE:${rr}` : "",
    "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${icsEsc(t.title)}`, "TRIGGER:-PT10M", "END:VALARM",
    "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${icsEsc(t.title)}`, "TRIGGER:PT0M", "END:VALARM",
    "END:VEVENT", "END:VCALENDAR"].filter(Boolean).map(icsFold).join("\r\n");
  const old = $("#rm-ics").href; if (old.startsWith("blob:")) URL.revokeObjectURL(old);
  $("#rm-ics").href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  $("#rm-ics").download = (t.title.replace(/[^\w ]+/g, "").trim().slice(0, 40) || "reminder").replace(/ +/g, "-") + ".ics";
}
function openRemind(t) {
  if (!t || !t.title) { toast("Give the task a name first."); return; }
  const now = new Date(), H = now.getHours();
  const days = [["today", "Today"], ["tomorrow", "Tomorrow"]];
  if (t.due) { const dd = Math.round((new Date(t.due + "T00:00") - today0()) / DAY); if (dd >= 1) { days.push(["due", "On the due date"]); if (dd >= 2) days.push(["before", "Day before it's due"]); } }
  days.push(["pick", "Pick a date"]);
  const times = [["08:00", "8 AM"], ["09:00", "9 AM"], ["12:00", "Noon"], ["15:00", "3 PM"], ["18:00", "6 PM"], ["20:00", "8 PM"], ["custom", "Other time"]];
  const firstFuture = times.find(([v]) => v !== "custom" && +v.slice(0, 2) > H);
  const day0 = days.some((d) => d[0] === "due") ? "due" : firstFuture ? "today" : "tomorrow";
  RM = { t, day: day0, time: day0 === "today" ? firstFuture[0] : "09:00", date: t.due && t.due > isoOff(0) ? t.due : isoOff(1), clock: "09:00" };
  if (t.at) { // task has a time of day: remind at that time, on the due date if it's still ahead
    const preset = times.find(([v]) => v === t.at);
    const dd = t.due ? dueDays(t.due) : null, [h, m] = t.at.split(":").map(Number), x = new Date(); x.setHours(h, m, 0, 0);
    RM.day = dd >= 1 ? "due" : dd === 0 && x > Date.now() ? "today" : dd === 0 ? "tomorrow" : RM.day;
    if (RM.day === "today" && !(x > Date.now())) RM.day = "tomorrow";
    if (preset) RM.time = t.at; else { RM.time = "custom"; RM.clock = t.at; }
  }
  $("#rm-task").textContent = t.title;
  $("#rm-date").value = RM.date;
  chipRadios($("#rm-day"), days, RM.day, (v) => { RM.day = v; $("#rm-date-w").hidden = v !== "pick"; rmLinks(); });
  chipRadios($("#rm-time"), times, RM.time, (v) => { RM.time = v; $("#rm-clock-w").hidden = v !== "custom"; rmLinks(); });
  $("#rm-date-w").hidden = true; $("#rm-clock").value = RM.clock; $("#rm-clock-w").hidden = RM.time !== "custom";
  rmLinks(); $("#remind").showModal();
}
$("#rm-date").oninput = () => { RM.date = $("#rm-date").value; rmLinks(); };
$("#rm-clock").oninput = () => { RM.clock = $("#rm-clock").value || "09:00"; rmLinks(); };
["rm-android", "rm-ics", "rm-google"].forEach((id) => $("#" + id).addEventListener("click", (e) => {
  if ($("#" + id).classList.contains("off")) { e.preventDefault(); return; }
  const real = RM && S.tasks.find((x) => x.id === RM.t.id); if (real) { real.rem = { k: RT.remKey(RM.t), at: Date.now() }; save(); }
  setTimeout(() => { $("#remind").close(); toast("Opening your calendar. Tap Save there."); if (real) render(); }, 300);
}));
$("#f-remind").onclick = () => {
  const snap = { ...E, title: $("#f-title").value.trim(), due: $("#f-due").value || null, at: $("#f-at").value || null, rep: +$("#f-rep").value, notes: $("#f-notes").value.trim() };
  if (snap.at && !snap.due) snap.due = nextAtDate(snap.at);
  openRemind(snap);
};


// ---- add from calendar: paste, .ics file, or share from another app ----
const MON = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const WDAY = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const pad2 = (n) => String(n).padStart(2, "0");
const isoOf = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
function catGuess(title) {
  const t = title.toLowerCase();
  const extra = { medical: ["dentist", "dental", "dr", "appt", "doctor", "doctors", "md", "nurse", "neurology", "eye exam", "optometrist", "clinic", "therapy", "therapist", "infusion", "neuro", "neurologist", "mri", "lab", "labs", "pharmacy", "checkup", "physical therapy", "pt"], money: ["bill", "rent", "pay", "payment", "bank", "tax", "taxes", "insurance"], errands: ["pick up", "pickup", "drop off", "store", "grocery", "groceries", "post office", "oil change", "dmv"], social: ["birthday", "party", "dinner with", "lunch with", "visit"] };
  const hit = (L) => L.some((k) => new RegExp("\\b" + k + "\\b").test(t));
  for (const [c, L] of Object.entries(extra)) if (CATS[c] && hit(L)) return c;
  return Object.entries(KEYWORDS).find(([c, L]) => CATS[c] && hit(L))?.[0] || "home";
}
function fixYear(m, d, y) { // no year given: this year, or next year if that's well in the past
  if (y) return new Date(y < 100 ? 2000 + y : y, m, d);
  const now = new Date(), x = new Date(now.getFullYear(), m, d);
  if (x.getTime() < today0() - 60 * DAY) x.setFullYear(x.getFullYear() + 1);
  return x;
}
// Pull a title, date, time and notes out of copied or shared event text.
function parseEventText(raw, givenTitle) {
  const text = String(raw || "").replace(/\r/g, "").replace(/[\u202f\u00a0]/g, " ");
  let date = null, at = null, hits = [];
  const mN = "(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\\.?";
  let m;
  if ((m = text.match(new RegExp("\\b" + mN + "\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b(?:,?\\s*(\\d{4}))?", "i")))) { date = fixYear(MON.indexOf(m[1].slice(0, 3).toLowerCase()), +m[2], m[3] && +m[3]); hits.push(m[0]); }
  else if ((m = text.match(new RegExp("\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?" + mN + "(?:,?\\s*(\\d{4}))?", "i")))) { date = fixYear(MON.indexOf(m[2].slice(0, 3).toLowerCase()), +m[1], m[3] && +m[3]); hits.push(m[0]); }
  else if ((m = text.match(/\b(\d{4})-(\d{2})-(\d{2})\b/))) { date = new Date(+m[1], +m[2] - 1, +m[3]); hits.push(m[0]); }
  else if ((m = text.match(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/))) { date = fixYear(+m[1] - 1, +m[2], m[3] && +m[3]); hits.push(m[0]); }
  else if ((m = text.match(/\b(today|tonight|tomorrow)\b/i))) { date = new Date(today0() + (/tomorrow/i.test(m[1]) ? DAY : 0)); hits.push(m[0]); }
  else if ((m = text.match(/\b(sun|mon|tue|wed|thu|fri|sat)[a-z]*\b/i)) && /^(sun|mon|tues?|wed|thu|thurs|fri|sat)(day|nesday|rsday|urday)?$/i.test(m[0])) { const w = WDAY.indexOf(m[1].toLowerCase()), d0 = new Date(today0()); d0.setDate(d0.getDate() + ((w - d0.getDay() + 7) % 7)); date = d0; hits.push(m[0]); }
  if (date) { const w = text.match(/\b(sun|mon|tue|wed|thu|fri|sat)[a-z]*,?\s/i); if (w) hits.push(w[0]); }
  const ap = (h, a) => { h = h % 12; return /p/i.test(a) ? h + 12 : h; };
  if (/\ball[- ]day\b/i.test(text)) { at = null; }
  else if ((m = text.match(/\b(\d{1,2})(?::(\d{2}))?\s*([ap]\.?\s?m\.?)?\s*(?:[–—-]|to|until)\s*(\d{1,2})(?::(\d{2}))?\s*([ap])\.?\s?m\.?/i))) {
    let h = +m[1], mi = +(m[2] || 0);
    if (m[3]) h = ap(h, m[3]); else { const eh = ap(+m[4], m[6]); h = ap(h, m[6]); if (h > eh) h -= 12; }
    if (h >= 0 && h < 24 && mi < 60) at = pad2(h) + ":" + pad2(mi); hits.push(m[0]);
  }
  else if ((m = text.match(/\b(\d{1,2})(?::(\d{2}))?\s*([ap])\.?\s?m\b\.?/i))) { const h = ap(+m[1], m[3]), mi = +(m[2] || 0); if (h < 24 && mi < 60) at = pad2(h) + ":" + pad2(mi); hits.push(m[0]); }
  else if ((m = text.match(/\bnoon\b/i))) { at = "12:00"; hits.push(m[0]); }
  else if ((m = text.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/))) { at = pad2(+m[1]) + ":" + m[2]; hits.push(m[0]); }
  // strip the date/time bits to find the title
  const strip = (line) => { let x = line; for (const h of hits) x = x.replace(h, " "); return x.replace(/\b(at|on|from)\s*$/i, "").replace(/^[\s,·•|–—:-]+|[\s,·•|–—:-]+$/g, "").replace(/\s{2,}/g, " ").trim(); };
  const lines = text.split("\n").map((x) => x.trim()).filter(Boolean);
  const isUrl = (x) => /^https?:\/\/\S+$/i.test(x);
  let title = (givenTitle || "").trim(), ti = -1;
  if (!title) for (let i = 0; i < lines.length; i++) { if (isUrl(lines[i])) continue; const st = strip(lines[i]); if (st.length >= 2 && /[a-z]/i.test(st)) { title = st; ti = i; break; } }
  const notes = lines.filter((x, i) => i !== ti && strip(x).length > 1 && strip(x) !== title && !/^all[- ]day$/i.test(strip(x))).join("\n");
  title = title.replace(/^(event|invitation|invite|updated invitation):\s*/i, "").slice(0, 120);
  return { title, due: date && !isNaN(date) ? isoOf(date) : null, at, notes: notes.slice(0, 1500) };
}
// .ics → events
function parseICS(txt) {
  const L = String(txt).replace(/\r\n?/g, "\n").replace(/\n[ \t]/g, "").split("\n");
  const out = []; let ev = null;
  const un = (v) => v.replace(/\\n/gi, "\n").replace(/\\([,;\\])/g, "$1").trim();
  for (const line of L) {
    if (/^BEGIN:VEVENT/i.test(line)) { ev = {}; continue; }
    if (/^END:VEVENT/i.test(line)) { if (ev && ev.title) out.push(ev); ev = null; continue; }
    if (!ev) continue;
    const i = line.indexOf(":"); if (i < 0) continue;
    const key = line.slice(0, i), val = line.slice(i + 1), name = key.split(";")[0].toUpperCase();
    if (name === "SUMMARY") ev.title = un(val).slice(0, 120);
    else if (name === "DESCRIPTION") ev.desc = un(val);
    else if (name === "LOCATION") ev.loc = un(val);
    else if (name === "STATUS") ev.status = val.trim().toUpperCase();
    else if (name === "RRULE") ev.rr = val.toUpperCase();
    else if (name === "DTSTART") {
      const v = val.trim(), dm = v.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?/);
      if (!dm || !NMGuard.day(`${dm[1]}-${dm[2]}-${dm[3]}`) || (dm[4] && !NMGuard.time(`${dm[4]}:${dm[5]}`))) continue; /* v345: a date that isn't real is left out, not turned into another day */
      if (!dm[4] || /VALUE=DATE(?!-)/i.test(key)) { ev.due = `${dm[1]}-${dm[2]}-${dm[3]}`; ev.at = null; ev.ts = new Date(+dm[1], +dm[2] - 1, +dm[3]).getTime(); }
      else {
        // UTC times convert to this phone's time; zoned times are read as local clock time
        const d = dm[7] ? new Date(Date.UTC(+dm[1], +dm[2] - 1, +dm[3], +dm[4], +dm[5])) : new Date(+dm[1], +dm[2] - 1, +dm[3], +dm[4], +dm[5]);
        ev.due = isoOf(d); ev.at = pad2(d.getHours()) + ":" + pad2(d.getMinutes()); ev.ts = d.getTime();
      }
    }
  }
  const repOf = (rr) => { if (!rr) return 0; const f = (rr.match(/FREQ=(\w+)/) || [])[1], n = +((rr.match(/INTERVAL=(\d+)/) || [])[1] || 1); return f === "DAILY" && n === 1 ? 1 : f === "WEEKLY" ? (n === 2 ? 14 : n === 1 ? 7 : 0) : f === "MONTHLY" ? (n === 3 ? 90 : n === 1 ? 30 : 0) : f === "YEARLY" ? 365 : 0; };
  return out.filter((e) => e.status !== "CANCELLED").map((e) => ({ title: e.title, due: e.due || null, at: e.at || null, ts: e.ts || 0, rep: repOf(e.rr), rr: !!e.rr,
    notes: [e.loc ? "Where: " + e.loc : "", (e.desc || "").slice(0, 1200)].filter(Boolean).join("\n") }));
}
let CAL = null; // events in the picker
const evToTask = (e) => ({ title: e.title, due: e.due, at: e.at, rep: e.rep || 0, notes: e.notes || "", cat: catGuess(e.title) });
const isDupe = (e) => S.tasks.some((t) => !t.done && t.title.trim().toLowerCase() === e.title.trim().toLowerCase() && (t.due || null) === (e.due || null));
function calWhen(e) { if (!e.due) return "No date"; const [y, m, d] = e.due.split("-").map(Number); return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric", year: y !== new Date().getFullYear() ? "numeric" : undefined }) + (e.at ? " at " + fmtAt(e.at) : ""); }
function openCal() {
  $("#cal-start").hidden = false; $("#cal-pick").hidden = true; $("#cal-f").hidden = true; $("#cal-text").value = "";
  $("#cal-clip").hidden = !(navigator.clipboard && navigator.clipboard.readText);
  const d = $("#cal"); if (!d.open) d.showModal();
}
function pasteToEditor(raw, title) {
  const r = parseEventText(raw, title);
  if (!r.title) { toast("Couldn't find a title in that. Type one in."); }
  if ($("#cal").open) $("#cal").close();
  openEditor(null, { title: r.title, due: r.due, at: r.at, notes: r.notes, cat: catGuess(r.title || "") });
  toast(r.due ? `Found ${calWhen(r)}. Check it, then Save.` : "No date found. Add one if it has one, then Save.");
}
function showPicker(evs, srcName) {
  const today = today0(), up = evs.filter((e) => e.rr || !e.ts || e.ts >= today).sort((a, b) => a.ts - b.ts), past = evs.length - up.length;
  CAL = up.slice(0, 200);
  if (!CAL.length) { toast(evs.length ? "Everything in that file is in the past." : "No events found in that file."); return; }
  $("#cal-pick-h").textContent = `${CAL.length} upcoming event${CAL.length > 1 ? "s" : ""}${srcName ? " in " + srcName : ""}${past ? `. Skipped ${past} past one${past > 1 ? "s" : ""}` : ""}. Tick the ones you want on your list.`;
  const few = CAL.length <= 5;
  $("#cal-list").innerHTML = CAL.map((e, i) => { const dup = isDupe(e); return `<li><label class="${dup ? "dupe" : ""}"><input type="checkbox" data-ci="${i}" ${few && !dup ? "checked" : ""}><span><b>${esc(e.title)}</b><span class="muted sm">${esc(calWhen(e))}${e.rep ? " · Repeats " + esc(REP_NAME[e.rep].toLowerCase()) : e.rr ? " · Repeats (set it in the task)" : ""}${dup ? " · Already on your list" : ""}</span></span></label></li>`; }).join("");
  $("#cal-start").hidden = true; $("#cal-pick").hidden = false; $("#cal-f").hidden = false;
  calCount();
  const d = $("#cal"); if (!d.open) d.showModal();
}
function calCount() { const n = $$("#cal-list input:checked").length; $("#cal-add").textContent = n ? `Add ${n} task${n > 1 ? "s" : ""}` : "Add"; $("#cal-add").disabled = !n; }
$("#cal-list").addEventListener("change", calCount);
$("#cal-all").onclick = () => { $$("#cal-list input").forEach((x) => x.checked = true); calCount(); };
$("#cal-none").onclick = () => { $$("#cal-list input").forEach((x) => x.checked = false); calCount(); };
$("#cal-back").onclick = () => openCal();
$("#cal-add").onclick = () => {
  const pick = $$("#cal-list input:checked").map((x) => CAL[+x.dataset.ci]);
  if (!pick.length) return;
  pick.forEach((e) => S.tasks.push(newTask({ ...evToTask(e), created: Date.now() })));
  S.started = true; save(); $("#cal").close(); render();
  toast(`Added ${pick.length} task${pick.length > 1 ? "s" : ""} from your calendar.`);
};
$("#cal-paste-go").onclick = () => { const v = $("#cal-text").value.trim(); if (!v) { $("#cal-text").focus(); return; } if (/BEGIN:VCALENDAR/i.test(v)) showPicker(parseICS(v)); else pasteToEditor(v); };
$("#cal-clip").onclick = async () => { try { const v = await navigator.clipboard.readText(); if (v) { $("#cal-text").value = v; } else toast("Clipboard is empty."); } catch (e) { toast("Couldn't read the clipboard. Long-press the box and tap Paste."); } };
$("#cal-file").onchange = async (e) => {
  const f = e.target.files[0]; e.target.value = ""; if (!f) return;
  try { const t = await f.text(); if (!/BEGIN:VCALENDAR|BEGIN:VEVENT/i.test(t)) { toast("That doesn't look like a calendar file."); return; } showPicker(parseICS(t), f.name); }
  catch (_) { toast("Couldn't read that file."); }
};
// Arrived from the Android share menu
async function takeShared() {
  if (!/[?&]shared=1/.test(location.search)) return;
  history.replaceState(null, "", location.pathname + location.hash);
  let data = null;
  try { const c = await caches.open("nm-share"), r = await c.match("shared.json"); if (r) { data = await r.json(); await c.delete("shared.json"); } } catch (e) {}
  if (!data) { toast("Nothing came through from the share. Try copy and paste instead."); openCal(); return; }
  const ics = (data.files || []).find((x) => /BEGIN:VCALENDAR|BEGIN:VEVENT/i.test(x)) || (/BEGIN:VCALENDAR/i.test(data.text) ? data.text : "");
  if (ics) { showPicker(parseICS(ics)); return; }
  const body = [data.text, ...(data.files || []), data.url && !String(data.text).includes(data.url) ? data.url : ""].filter(Boolean).join("\n");
  pasteToEditor(body, data.title && !/^https?:/i.test(data.title) ? data.title : "");
}

// ---- fidget toys: one page, direct links (#click #wrap #tap #toys) ----
const TOY_IC = {
  click: `<span class="clk-ic toy-ic" aria-hidden="true"></span>`,
  wrap: `<svg class="toy-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="7" cy="7" r="4"/><circle cx="17" cy="7" r="4"/><circle cx="7" cy="17" r="4"/><circle cx="17" cy="17" r="4" class="pp"/></svg>`,
  game: `<svg class="toy-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.6" class="dot"/></svg>`,
  spin: `<svg class="toy-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><circle cx="12" cy="4.5" r="2.6"/><circle cx="5.5" cy="16" r="2.6"/><circle cx="18.5" cy="16" r="2.6"/><path d="M10.5 9.6 11 6.8M13.5 9.6 13 6.8M9.6 13.4 7.4 14.6M14.4 13.4 16.6 14.6"/></svg>`,
  breathe: `<svg class="toy-ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3"/><rect x="8.5" y="8.5" width="7" height="7" rx="1.5" class="pp"/><circle cx="4" cy="20" r="1.8" class="dot"/></svg>`,
  focus: `<svg class="toy-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" class="dot"/><circle cx="12" cy="12" r="8" class="pp"/></svg>`,
  garden: `<svg class="toy-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 8c3-1.5 5-1.5 8 0s5 1.5 8 0 3-1 4-1M2 19c3-1.5 5-1.5 8 0s5 1.5 8 0 3-1 4-1"/><ellipse cx="9" cy="13.5" rx="3.6" ry="2.6" class="dot"/><ellipse cx="17" cy="13" rx="2" ry="1.5" class="dot"/></svg>`,
};
const TOYS = [
  { k: "click", n: "Clicker", h: "click", d: "One big button. Hold it, mash it, change the sound and the look." },
  { k: "wrap", n: "Bubble wrap", h: "wrap", d: "A sheet that never runs out. Drag a finger across to pop a whole row." },
  { k: "spin", n: "Spinner", h: "spin", d: "Flick the spinner with a finger. It clicks as it turns, and your phone buzzes on each click if it can vibrate. Keeps your longest spin." },
  { k: "game", n: "Tap game", h: "tap", d: "Tap a dot as it moves around. Play for 30 seconds or with no timer. Keeps your best score." },
  { k: "breathe", n: "Breathe", h: "breathe", d: "Box breathing: breathe in, hold, breathe out, hold. Follow a dot around a square to keep the count.", calm: 1 },
  { k: "focus", n: "Focus", h: "focus", d: "Follow a slow light with your eyes. Tap it when it turns gold. No losing.", calm: 1 },
  { k: "garden", n: "Rock garden", h: "garden", d: "Rake the sand and move stones. While you're away, leaves fall and stones move a little, so there's something to tidy when you come back.", calm: 1 },
];
const TOY_H = { click: "click", clicker: "click", stim: "click", wrap: "wrap", bubble: "wrap", bubbles: "wrap", bubblewrap: "wrap", pop: "wrap", tap: "game", game: "game", tapgame: "game",
  spin: "spin", spinner: "spin", fidgetspinner: "spin", breathe: "breathe", breath: "breathe", box: "breathe", boxbreathing: "breathe", focus: "focus", light: "focus", garden: "garden", rocks: "garden", rockgarden: "garden", zen: "garden", sand: "garden" };
const TOY_BR = new Set(["calm", "criticism", "holoverload", "mspain", "mspainflare", "msmood", "caresense", "feeling", "stim", "safetalk", "lost", "msrelapse", "mssleep", "msstart"]);
const TOY_G = new Set(["stim", "caresense", "calm", "feeling", "criticism", "msmood", "mscog", "carestuck", "carestart", "msappt", "anxious", "overwhelmed", "scattered", "bored", "panic", "meltdown", "waiting", "wait"]);
const TOY_Q = /fidget|stim|bubble|wrap|clicker|click|pop|toy|restless|antsy|fidgety|bored|tap game|busy hands|hands|spinner|spin|breath|box|calm down|focus|zen|rock garden|garden|sand|meditat/i;
let toysFrom = "more", toyTask = null, toyN0 = 0;
function toyRow(h) {
  return `<nav class="toy-row" aria-label="Fidget toys">${h ? `<span class="toy-h">${esc(h)}</span>` : ""}<div class="toy-chips">${TOYS.map((t) => `<a class="toy-chip${t.k === "garden" && T2.gPending() ? " need" : ""}" href="#${t.h}" data-clk="${esc(t.k)}">${TOY_IC[t.k]}<span>${t.n}</span>${t.k === "garden" && T2.gPending() ? `<i class="sr"> (needs tending)</i>` : ""}</a>`).join("")}<a class="toy-chip all" href="#toys" data-go-toys><svg class="toy-ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg><span>All toys</span></a></div></nav>`;
}
const TOY_CARD = () => `<section class="share-box toy-gcard"><div><h2>Fidget toys</h2><p class="muted sm">Not a guide, but maybe what you were after.</p></div>${toyRow("")}</section>`;
function toyBrief() {
  const sr = S.sitrep || {}, hd = [].concat(sr.head || []);
  return hd.some((h) => ["anxious", "overwhelmed", "scattered", "bored"].includes(h)) || /fidget|restless|antsy|stim|wired|can'?t sit still|bored|panic|breath|on edge/i.test(sr.note || "");
}
async function toyCopy(k) {
  const t = TOYS.find((x) => x.k === k), url = SHARE_URL + "#" + (t ? t.h : "toys");
  try { await navigator.clipboard.writeText(url); toast(`Link copied: ${url.replace(/^https:\/\//, "")}`); }
  catch (e) { window.prompt("Copy this link:", url); }
}
const toyListed = () => S.tasks.find((t) => t.toy && !t.done);
function toyStart(t) { toyTask = t.id; toyN0 = clkToday(); openClk(t.toy === "any" ? undefined : t.toy); }
function toyDone() {
  if (!toyTask) return false;
  const t = S.tasks.find((x) => x.id === toyTask); toyTask = null;
  if (!t || t.done || (clkToday() - toyN0 < 10 && !T2.took())) return false;
  complete(t, 0, true); toast("Fidget break done. Checked off."); return true;
}
function toyTile(t) {
  const x = T2.stats(), extra = { breathe: x.br ? `${esc(x.br)} round${x.br === 1 ? "" : "s"} today` : "", focus: x.fo ? `${esc(x.fo)} min today` : "", spin: x.sp ? `Longest spin: ${Math.round(x.sp)}s` : "", garden: x.g ? "Needs tending" : x.days > 1 ? `Tended ${esc(x.days)} days running` : "" }[t.k];
  return `<article class="toy-tile ${t.k}${t.k === "garden" && x.g ? " need" : ""}"><a class="toy-big" href="#${t.h}" data-clk="${esc(t.k)}">${TOY_IC[t.k]}<span class="toy-txt"><b>${t.n}</b><span class="muted sm">${t.d}</span>${extra ? `<span class="toy-x">${extra}</span>` : ""}</span></a><button class="btn ghost sm" data-toy-link="${esc(t.k)}">Copy link</button></article>`;
}
const tsBox = () => `<div class="share-box"><div><h2>Text size</h2><p class="muted sm">Large and Larger make all text and buttons bigger.</p></div><div class="chips" role="radiogroup" aria-label="Text size">${[[1, "Normal"], [1.12, "Large"], [1.25, "Larger"]].map(([v, l]) => `<button role="radio" aria-checked="${(S.ts || 1) === v}" data-ts="${v}">${l}</button>`).join("")}</div></div>`;
/* Health and Toolbox tabs */
// v157: two cards instead of five, and the guide lists fold, with a few picks for this time of year up top
var hFold = {};
const HN_SEASON = [[[11, 0, 1], ["homeflu", "homecold", "homesickms"]], [[2, 3, 4], ["homeallergy", "homebites", "homecold"]], [[5, 6, 7, 8], ["homedizzy", "homerash", "homebites"]], [[9, 10], ["homeflu", "homeallergy", "homesickms"]]];
function vHealth() {
  const H = GUIDES.filter((g) => g.grp === "isit" && !meHide(g));
  const HN = GUIDES.filter((g) => g.grp === "home" && !meHide(g));
  const li = (g) => `<li><button class="nd" data-guide="${esc(g.id)}"><span class="nd-t">${esc(g.title)}</span><span class="nd-s">${esc(g.short)}</span></button></li>`;
  const mo = new Date().getMonth(), want = (HN_SEASON.find(([M]) => M.includes(mo)) || [, []])[1];
  const pick = want.map((id) => HN.find((g) => g.id === id)).filter(Boolean), restN = HN.filter((g) => !pick.includes(g));
  const h0 = H.filter((g) => g.id === "isitstart"), restH = H.filter((g) => g.id !== "isitstart");
  const fold = (id, t, n, L) => L.length ? `<details class="fold hc-fold" id="${id}"${hFold[id] ? " open" : ""}><summary><b>${t}</b><span class="muted sm">${n}</span></summary><ul class="hc-list">${L.map(li).join("")}</ul></details>` : "";
  const hub = NMSF.hub((S.pf || []).filter((e) => !e.flag && e.d >= isoOff(-6)).length).replace(/<\/section>\s*$/, `${NMP.row()}${NMNF.row()}</section>`);
  return `<section class="list-h"><div><h1>Health</h1><p class="muted">Check symptoms, keep health logs, and get a summary for your doctor. Not medical advice.</p></div></section>
    ${NMSF.followCard()}
    ${hub}
    <section class="share-box hb-rec"><div><p class="eyebrow">Your record</p><h2>Logs and history</h2></div>
      ${DC.row()}
      ${FOOD.wtRow()}
      ${FOOD.row()}
      ${NMT.hrow()}
      ${SLP.hrow()}
      ${MEDS.row()}
      <div class="hb-row"><div><b>Skin, hair & nails</b><p class="muted sm">${(S.skin || []).length ? `${esc(S.skin.length)} photo${S.skin.length === 1 ? "" : "s"}. ` : ""}Dated photos of one concern, like a mole, rash or nail mark, to compare or ask Perplexity about. Saved on this phone only.</p></div><button class="btn ghost" data-go-skin>Open</button></div>
      ${BC.row()}
      ${PER.row()}
      ${NIGHT.row()}
      ${STIM.row()}
      ${MVT.row()}
      <div class="hb-row"><div><b>Daily routines</b><p class="muted sm">Teeth, meds, meals, water, shower, pets. Checking one off also logs it in your trackers.</p></div><button class="btn ghost" data-go-rt>Open</button></div>
      <div class="hb-row"><div><b>How you've been</b><p class="muted sm">Health and exercise reports, every record, and a summary for your doctor.</p></div><button class="btn ghost" data-go-hx>Open</button></div>
    </section>
    ${NMHX.heatCard()}
    ${HN.length ? `<section class="g-sec home"><div class="g-sec-h"><h2>Home nurse guides</h2></div><p class="muted sm">Sick-day care: what to do, what to watch, when to call.${pick.length ? " Picks for this time of year:" : ""}</p><ul class="hc-list">${pick.map(li).join("")}</ul>${fold("hf-home", "All home nurse guides", `${HN.length} guides, cold to nosebleed`, restN)}</section>` : ""}
    <section class="g-sec isit"><div class="g-sec-h"><h2>Health check: is it serious?</h2></div><p class="muted sm">Each check tells you whether to call 911 now, get seen today, get seen this week, or watch it at home.</p><ul class="hc-list">${h0.map(li).join("")}</ul>${fold("hf-isit", "All health checks", `${H.length} checks, heart to head injury`, restH)}</section>
    <section class="sos-line" aria-label="Emergency"><p><b>Emergency?</b> Call 911 first.</p><div class="cta-row"><a class="btn sos sm" href="tel:911">Call 911</a></div></section>`;
}
function bHealth(m) { bindGuideLinks(m); $$(".hc-fold", m).forEach((d) => d.ontoggle = () => { hFold[d.id] = d.open; }); }
// v262: Where I put it. Phone only. v340: two uses, where it's stored and how it should look (kd "look"). A saved photo needs no reminder and no AI.
let spEd = null, spNow = null; // spNow = a photo of now, only for looking side by side. Never saved.
const SP = () => (S.spots ||= []);
function vSpot() {
  const L = [...SP()].sort((a, b) => (a.n || "").localeCompare(b.n || "")), d = spEd, lk = d?.kd === "look";
  const form = d ? `<form class="fx-sec sp-form" id="sp-f" autocomplete="off"><h2>${d.old ? "Edit" : lk ? "How it should look" : "Where I stored it"}</h2>
      <label class="fld"><span>What is it?</span><input id="sp-n" maxlength="60" value="${esc(d.n || "")}" placeholder="${lk ? "Like: kitchen cupboard, tidy" : "Like: spare car key"}"></label>
      <label class="fld"><span>Where is it? <em>(optional)</em></span><input id="sp-w" maxlength="120" value="${esc(d.w || "")}" placeholder="${lk ? "Like: left of the stove" : "Like: blue tin, top shelf of the hall closet"}"></label>
      <div class="fld pic-f"><span>${lk ? "Photo of how it should look" : "Photo of the spot"} <em>(optional)</em></span>${d.pic ? NMPic.thumb(d.pic, d.n || "your photo", d.ar, "xl") + `<p class="muted sm">Tap the photo to add arrows, circles or labels.</p>` : ""}<div class="photo-actions">${NMPic.btns("sp", !!d.pic)}</div></div>
      <label class="fld"><span>Note <em>(optional)</em></span><textarea id="sp-t" maxlength="400" rows="2" placeholder="${lk ? "Like: cans in front, big pots at the bottom" : "Like: the tin sticks, twist the lid"}">${esc(d.nt || "")}</textarea></label>
      <div class="pf-nav"><button class="btn ghost" type="button" data-sp="cancel">Cancel</button><button class="btn primary lg" type="submit">Save</button></div>
      ${d.old ? `<div class="cta-row"><button class="btn ghost sm danger" type="button" data-sp="del">Delete</button></div>` : ""}</form>`
    : `<div class="cta-row"><button class="btn primary" data-sp="add">Add where I stored it</button><button class="btn ghost" data-sp="look">Add how it should look</button></div>`;
  const it = (x) => `<li class="sp-it sp-wr" data-sp-s="${esc(((x.n || "") + " " + (x.w || "") + " " + (x.nt || "")).toLowerCase())}">${x.pic ? NMPic.thumb(x.pic, x.n, x.ar, "lg") : `<span class="pic-th lg none" aria-hidden="true"></span>`}<div><b>${esc(x.n)}</b>${x.w ? `<span class="sm">${esc(x.w)}</span>` : ""}${x.nt ? `<span class="sm">${esc(x.nt)}</span>` : ""}<span class="muted sm">Saved ${esc(new Date(x.at).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }))}</span></div><div class="cta-row sp-acts"><button class="btn ghost sm" data-sp-ed="${esc(x.id)}" aria-label="Edit ${esc(x.n)}">Edit</button>${x.kd === "look" && x.pic ? `<label class="btn ghost sm"><input type="file" accept="image/*" capture="environment" class="sr" data-sp-now="${esc(x.id)}" aria-label="Compare ${esc(x.n)} with a photo of now">Compare with now</label>` : ""}</div>${spNow?.id === x.id ? `<div class="sp-cmp" id="sp-cmp" tabindex="-1"><div class="ph-side"><figure>${NMPic.thumb(x.pic, x.n + ", how it should look", x.ar, "ph-big")}<figcaption class="sm">How it should look</figcaption></figure><figure><img class="ph-now" src="${esc(spNow.data)}" alt="${esc(x.n)}, how it is now"><figcaption class="sm">Now. This photo isn't saved.</figcaption></figure></div><button type="button" class="btn ghost sm" data-sp="done">Close comparison</button></div>` : ""}</li>`;
  const A = L.filter((x) => x.kd !== "look"), B = L.filter((x) => x.kd === "look"), ul = (h, X) => X.length ? `<section class="sp-sec"><h2>${h}</h2><ul class="sp-list">${X.map(it).join("")}</ul></section>` : "";
  return `<section class="list-h"><div><h1>Where I put it</h1><p class="muted">Keep a photo of where something is stored, or of how something should look. Give it a name so you can search for it later. Saved on this phone only.</p></div></section>
    ${form}
    ${L.length && !d ? `<label class="fld sp-q"><span>Search</span><input id="sp-q" type="search" placeholder="Like: key, passport, cupboard" autocomplete="off"></label>
    ${ul("Where I stored it", A)}${ul("How it should look", B)}
    <p class="muted sm sp-none" role="status"></p>` : !d ? `<p class="muted sm">Nothing yet. Good first ones: spare keys, passport, the good scissors, or a shelf the way you like it.</p>` : ""}`;
}
function bSpot(m) {
  const re = () => { render(); };
  const rd = () => { if (!spEd || !$("#sp-n", m)) return; spEd.n = $("#sp-n", m).value; spEd.w = $("#sp-w", m).value; spEd.nt = $("#sp-t", m).value; };
  $$("[data-sp]", m).forEach((b) => b.onclick = async () => {
    const a = b.dataset.sp;
    if (a === "add" || a === "look") { spNow = null; spEd = { id: uid(), n: "", w: "", ...(a === "look" ? { kd: "look" } : {}) }; re(); setTimeout(() => $("#sp-n")?.focus(), 50); }
    else if (a === "cancel") { if (spEd?.pic && spEd.pic !== spEd.old?.pic) NMPic.del(spEd.pic); spEd = null; re(); }
    else if (a === "done") { const id = spNow?.id; spNow = null; re(); setTimeout(() => $(`[data-sp-now="${id}"]`)?.focus(), 0); }
    else if (a === "del") { if (!(await confirmBox(`Delete ${spEd.n || "this"}?`, "Delete"))) return; NMPic.del(spEd.old?.pic); if (spEd.pic !== spEd.old?.pic) NMPic.del(spEd.pic); S.spots = SP().filter((x) => x.id !== spEd.id); spEd = null; save(); re(); toast("Deleted from Where I put it."); }
  });
  $$("[data-sp-now]", m).forEach((i) => i.onchange = async () => { const f = i.files[0]; if (!f) return; try { spNow = { id: i.dataset.spNow, data: (await shrink(f)).data }; re(); setTimeout(() => { const c = $("#sp-cmp"); c?.focus({ preventScroll: true }); c?.scrollIntoView({ block: "nearest" }); }, 60); } catch (_) { toast("Couldn't read that photo. Try a JPG or PNG."); } });
  $$("[data-sp-ed]", m).forEach((b) => b.onclick = () => { const x = SP().find((y) => y.id === b.dataset.spEd); if (!x) return; spNow = null; spEd = { ...x, old: x }; re(); window.scrollTo(0, 0); });
  const f = $("#sp-f", m);
  if (f) {
    $$("#sp-n, #sp-w, #sp-t", f).forEach((i) => i.oninput = rd);
    NMPic.bind(f, (_, key, ar) => { rd(); if (spEd.pic && spEd.pic !== spEd.old?.pic) NMPic.del(spEd.pic); spEd.pic = key || undefined; spEd.ar = ar || undefined; re(); }, "spot");
    f.onsubmit = (e) => { e.preventDefault(); rd(); const n = (spEd.n || "").trim(); if (!n) { toast("Give it a name first, like spare car key."); $("#sp-n", m).focus(); return; }
      const { old, ...x } = spEd, rec = { ...old, ...x, n, w: (spEd.w || "").trim(), at: old?.at || Date.now() }, nt = (spEd.nt || "").trim(); if (nt) rec.nt = nt; else delete rec.nt; if (!spEd.pic) { delete rec.pic; delete rec.ar; }
      if (old?.pic && old.pic !== rec.pic) NMPic.del(old.pic);
      const i = SP().findIndex((y) => y.id === rec.id); if (i >= 0) SP()[i] = rec; else SP().push(rec); const was = !!old; spEd = null; save(); re(); toast(was ? "Changes saved." : `${n} saved.`); };
  }
  const q = $("#sp-q", m); if (q) q.oninput = () => { const v = q.value.trim().toLowerCase(); let n = 0; $$(".sp-it", m).forEach((li) => { const hit = !v || li.dataset.spS.includes(v); li.hidden = !hit; n += hit; }); $$(".sp-sec", m).forEach((x) => { x.hidden = !$(".sp-it:not([hidden])", x); }); $(".sp-none", m).textContent = n ? "" : "Nothing matches. Try another word."; };
}
/* v338: Toolbox tiles in groups by what they help with. Same tiles, routes and "What is this?" boxes as before. */
const TOOL_GRP = [["Find help", ["guides", "ph", "sl", "bc"]], ["Feelings and decisions", ["rel", "soc", "decide"]], ["Plan and remember", ["rt", "dates", "shop", "money", "spot"]]];
const tTile = ([k, h, d, ic]) => { const b = `<button class="tool" ${k === "soc" ? "data-soc" : `data-tool="${k}"`}><svg viewBox="0 0 24 24" aria-hidden="true">${ic}</svg><span><b>${h}</b><span class="muted sm">${d}</span></span></button>`; return WIT[k] ? `<div class="tool-w">${b}<button class="lnk wit-l" data-wit-pop="${k}">What is this?</button></div>` : b; };
function vTools() {
  const T = [["guides", "Field guides", `${GUIDES.length} step-by-step guides for everyday problems and emergencies, with sources.`, '<path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2zM4 5v16M8 7h6"/>'],
    ["rt", "Daily routines", "Repeating tasks like brushing teeth, meds, meals, and pet care. Each one you turn on shows up on your List at its set time.", '<path d="M9 6h11M9 12h11M9 18h11"/><path d="m3.5 6 1.5 1.5L7.5 5M3.5 12l1.5 1.5L7.5 11M3.5 18l1.5 1.5 2.5-2.5"/>'],
    ["dates", "Dates", "Birthdays and holidays. Adds reminders to your List ahead of time so you can get ready.", '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'],
    ["spot", "Where I put it", "Keep a photo of where you stored something, or how it should look.", '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'],
    ["money", "Money", "Bills, budgets, and money guides. Rules of thumb, not financial advice.", '<path d="M12 3v18M16.5 7.5C16 6 14.3 5 12 5 9.2 5 7.5 6.4 7.5 8.3c0 4.4 9 2.6 9 7.2 0 2-1.9 3.5-4.5 3.5-2.4 0-4.2-1-4.8-2.7"/>'],
    ["soc", "Untangle a thought", "A thought keeps repeating, or a claim sounds off? Answer one question at a time to test whether it's true.", '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/>'],
    ["decide", "Compare two choices", "Stuck between two options? Say what matters, rate each one, and see which fits your answers.", '<path d="M4 7h7M4 17h7M15 7l3 3 3-3M18 10V4M15 17l3-3 3 3M18 14v6"/>'],
    ["ph", "Photo help", "Use a picture to find something, understand it or work out what to do next.", '<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M8 6l1.5-2h5L16 6"/><circle cx="12" cy="13" r="3.5"/>'],
    ["sl", "News and fact check", "News, commentary, weather, or a claim to check. Pick a few choices and it opens a careful request in Perplexity.", '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m20 20-4.8-4.8M8 10.5h5M10.5 8v5"/>'],
    ["bc", "Body care", "Throat, swallowing, bladder, and bowel help you can open when you need it.", '<path d="M12 3a4 4 0 0 1 4 4v3c0 3 3 4 3 8v3M12 3a4 4 0 0 0-4 4v3c0 3-3 4-3 8v3M9 15c1 1 5 1 6 0"/>'],
    ["shop", "Shopping list", "Quick list for the store. Saved on this phone. Optional notes for the people you shop for.", '<path d="M3 4h2l2.4 11h10.2L20 7H6.2"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/>'],
    ["rel", "Feelings and relationship journal", "Write down moments and feelings, add what happens later, and review or share it your way. Kept on this phone.", '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>'],
    ["more", "Settings and backup", "Backups, turning parts of the app on or off, sharing the app, and how the app picks your next task.", '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>']];
  return `<section class="list-h"><div><h1>Toolbox</h1><p class="muted">Help, journals, lists, phone tools, and settings.</p></div></section>
    ${TOOL_GRP.map(([h, ks]) => `<h2 class="toy-gh">${h}</h2><div class="tool-grid">${ks.map((k) => T.find((x) => x[0] === k)).filter((x) => x && (x[0] !== "money" || pickOn("money"))).map(tTile).join("")}</div>`).join("")}
    <h2 class="toy-gh">Phone tools</h2>${NMK.tiles()}
    <h2 class="toy-gh">Settings</h2><div class="tool-grid">${tTile(T.find((x) => x[0] === "more"))}</div>
    ${lvMoreBtn()}
    ${lookBox()}
    ${tsBox()}
    ${fbBox()}`;
}
function bTools(m) {
  bindLook(m); bWit(m);
  $$("[data-tool]", m).forEach((b) => b.onclick = () => { const k = b.dataset.tool; if (k === "guides") { gOnly = ""; gPick = null; } if (k === "decide") DH.start("toolbox"); if (k === "bc") BC.start(); go(k); });
  $$("[data-ts]", m).forEach((b) => b.onclick = () => { S.ts = +b.dataset.ts; save(); applyTs(); render(); });
  NMK.bindTiles(m);
}
function vToys() {
  const n = clkToday(), best = S.clk.best || 0, on = toyListed();
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
  return `<section class="list-h"><div><h1>Fidget toys</h1><p class="muted">Something for your hands, or for slowing down. Your scores and settings stay on this phone.</p></div></section>
    ${PET.tile()}
    <p class="toy-stat"><span><b>${esc(n.toLocaleString())}</b> clicks, pops, and taps today</span><span><b>${esc(best.toLocaleString())}</b> best Tap game score</span></p>
    ${[["Busy hands", 0], ["Slow down", 1]].map(([h, c]) => `<h2 class="toy-gh">${h}</h2><div class="toy-grid">${TOYS.filter((t) => !!t.calm === !!c).map(toyTile).join("")}</div>`).join("")}
    <section class="share-box"><div><h2>Fidget break task for your List</h2><p class="muted sm">Adds a 5-minute task called Fidget break to your List. Tapping Start on the task opens a toy. The task checks itself off after about 10 clicks, a minute of breathing, or a little raking.</p></div><button class="btn primary" id="toy-add" ${on ? "disabled" : ""}>${on ? "Already on your List" : "Add to my List"}</button></section>
    <section class="share-box"><div><h2>Open a toy from your home screen</h2><p class="muted sm">${ios ? "iPhone doesn't offer icon shortcuts for web apps. The fastest way is the Toys tab at the bottom of the screen. Or bookmark one of the toy links below in Safari." : "If Spare Brain is on your home screen, press and hold the Spare Brain icon. A menu pops up with Clicker, Bubble wrap, Breathe, and Rock garden."}</p></div></section>
    <p class="muted sm toy-urls">Links that open each toy directly: ${TOYS.map((t) => `<a href="#${t.h}" data-clk="${esc(t.k)}">/#${t.h}</a>`).join(" · ")} · <a href="#toys" data-go-toys>/#toys</a></p>`;
}
function bToys(m) {
  $$("[data-toy-link]", m).forEach((b) => b.onclick = () => toyCopy(b.dataset.toyLink));
  const a = $("#toy-add", m); if (a) a.onclick = () => { if (toyListed()) return; const t = newTask({ title: "Fidget break", cat: "selfcare", imp: 1, mins: 5, eff: 1, due: isoOff(0), toy: "any", notes: "Any toy: clicker, bubble wrap, spinner, breathing, focus, or the rock garden. Checks itself off once you've used one for a bit." }); S.tasks.push(t); save(); render(); toast("Added to your list.", () => { S.tasks = S.tasks.filter((x) => x !== t); save(); render(); }); };
}

// ---- sharing + deep links ----
const SHARE_URL = "https://jamesroy2584-max.github.io/spare-brain/";
async function shareLink(title, textMsg, url) {
  if (navigator.share) { try { await navigator.share({ title, text: textMsg, url }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
  try { await navigator.clipboard.writeText(url); toast("Link copied. Paste it anywhere."); }
  catch (e) { window.prompt("Copy this link:", url); }
}
let pfInit = false, pfReady = false, sfInit = null;
const KIT_H = { nightlight: "night", redlight: "night", flashlight: "flash", torch: "flash", level: "level", plumb: "plumb", plumbbob: "plumb", ruler: "ruler", magnifier: "mag", magnify: "mag", compass: "comp", sound: "snd", decibel: "snd", decibels: "snd", shopmath: "shop", tapemath: "shop", concrete: "shop" };
function openFromHash() {
  if (/^#join=/.test(location.hash)) { history.replaceState(null, "", location.pathname + location.search); return false; } // old shared-list invite links (feature removed in v314) just open the app
  const th = location.hash.toLowerCase().replace(/^#\/?/, "");
  if (TOY_H[th]) { history.replaceState(null, "", location.pathname + location.search); setTimeout(() => openClk(TOY_H[th], true), 0); return false; }
  if (window.NMKit && /^[a-z]+$/.test(th) && KIT_H[th]) { history.replaceState(null, "", location.pathname + location.search); setTimeout(() => NMK.open(KIT_H[th]), 0); return false; }
  if (th === "toys" || th === "fidget" || th === "fidgets") { view = "toys"; history.replaceState(null, "", location.pathname + location.search); return true; }
  if (location.hash === "#move") { view = "fit"; history.replaceState(null, "", location.pathname + location.search); return true; }
  if (/^(hurt|pain-?finder|ouch)$/.test(th)) { view = "pf"; pfFrom = "health"; pfInit = true; if (pfReady) NMPF.enter(); history.replaceState(null, "", location.pathname + location.search); return true; }
  if (/^(sick|ill|unwell|tired|fatigue|wiped)$/.test(th)) { view = "sf"; sfFrom = "health"; sfInit = /^(tired|fatigue|wiped)$/.test(th) ? "tired" : th === "unwell" ? "" : "sick"; history.replaceState(null, "", location.pathname + location.search); return true; }
  if (/^(cantsleep|cant-sleep|insomnia|awake|sleepless)$/.test(th)) { NIGHT.start(true); view = "night"; history.replaceState(null, "", location.pathname + location.search); return true; }
  if (/^(period|periods|cycle|menstrual)$/.test(th)) { view = "per"; history.replaceState(null, "", location.pathname + location.search); return true; }
  if (/^(meds|medications?|medicines?|allerg(y|ies))$/.test(th)) { view = "meds"; history.replaceState(null, "", location.pathname + location.search); return true; }
  if (/^(nerve|nerves|tingle|numb|rls)$/.test(th)) { view = "nf"; nfFrom = "health"; history.replaceState(null, "", location.pathname + location.search); return true; }
  if (location.hash === "#hx") { view = "hx"; history.replaceState(null, "", location.pathname + location.search); return true; }
  if (/^(routines?|daily)$/.test(th)) { view = "rt"; history.replaceState(null, "", location.pathname + location.search); return true; }
  if (/^photo-?help$/.test(th)) { view = "ph"; history.replaceState(null, "", location.pathname + location.search); return true; }
  if (location.hash === "#dates") { view = "dates"; history.replaceState(null, "", location.pathname + location.search); return true; }
  if (/^#(c|s)=/.test(location.hash)) { const ok = gsFromHash(); history.replaceState(null, "", location.pathname + location.search); return ok; }
  if (/^#add=/.test(location.hash)) { const ok = addFromHash(); history.replaceState(null, "", location.pathname + location.search); return ok; }
  const h = (location.hash.match(/^#g=([\w-]+)/) || [])[1];
  if (h && GUIDES.some((g) => g.id === h)) { guideId = h; guideFrom = "guides"; view = "guide"; history.replaceState(null, "", location.pathname + location.search); return true; }
  return false;
}
// #add=<guide>&rep=7&dow=0&tod=pm : one-tap "put this guide on my list as a repeat" (dow 0 = Sunday)
const DOWN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
function addFromHash() {
  const p = new URLSearchParams(location.hash.slice(1)), g = GUIDES.find((x) => x.id === p.get("add")); if (!g) return false;
  const rep = [0, 1, 7, 14, 30, 90, 365].includes(+p.get("rep")) ? +p.get("rep") : 0, dw = p.has("dow") ? Math.min(6, Math.max(0, +p.get("dow") | 0)) : null;
  const tod = Object.prototype.hasOwnProperty.call(TODW, p.get("tod") || "") ? p.get("tod") : null, due = dw == null ? isoOff(0) : isoOff((dw - new Date().getDay() + 7) % 7);
  const o = { title: g.title, cat: "selfcare", mins: QMINS.find((x) => x >= g.mins) || 120, eff: g.e, imp: 2, notes: g.steps.join("\n"), photo: g.noimg ? undefined : { kind: "url", src: `img/g-${g.id}.webp` }, ar: 0.75, guide: g.id, rep, due, ...(tod ? { tod } : {}) };
  const old = S.tasks.find((t) => t.guide === g.id && !t.done);
  if (old) Object.assign(old, { rep, due, ...(tod ? { tod } : {}) }); else S.tasks.push(newTask(o));
  S.started = true; save(); view = "list";
  const when = rep === 7 && dw != null ? `every ${DOWN[dw]}` : rep ? REP_NAME[rep].toLowerCase() : "today";
  setTimeout(() => toast(`${old ? "Updated" : "Added"}: ${g.title}, ${when}${tod ? " " + TOD.find((x) => x[0] === tod)[1].toLowerCase() : ""}. First one ${dueDays(due) === 0 ? "today" : dueDays(due) === 1 ? "tomorrow" : DOWN[dw]}.`), 300);
  return true;
}
addEventListener("hashchange", () => { if (openFromHash()) render(); });
openFromHash();

// ---- offline / install ----
const APP_VER = "Dec 30, 2026 (352)";
const APP_HOME = /github\.io$/.test(location.hostname) ? "GitHub copy" : /pplx\.app$/.test(location.hostname) ? "pplx.app copy" : location.hostname || "local copy";
const OFF = { n: 0, of: 0, ok: "serviceWorker" in navigator, prompt: null, busy: false };
const IOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
const STANDALONE = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
function offStatus() {
  if (!OFF.ok) return `<p class="muted">This browser can't save the app for offline use. Try Chrome, Edge, or Safari.</p>`;
  const full = OFF.of && OFF.n >= OFF.of;
  const line = full ? `<p class="off-ok"><b>Ready offline.</b> All ${G_ALL()} guides and pictures are saved on this device. Works with no signal.</p>`
    : S.picSave !== "now" && !OFF.busy ? `<p class="muted"><b>Pictures not saved on this phone yet.</b> Guides work while you're online. Saving all the pictures uses about ${PIC_MB} MB: free on Wi-Fi, or that much of your monthly data on a phone plan. Tap Save now to save them.</p>`
    : OFF.of ? `<p class="muted"><b>Saving for offline…</b> ${OFF.n} of ${OFF.of} pictures and sounds saved. Keep the app open on Wi-Fi for a minute.</p>`
    : `<p class="muted"><b>Not saved for offline yet.</b> Open Spare Brain once while connected to the internet, and the app saves a copy on this phone.</p>`;
  const install = STANDALONE ? `<p class="muted sm">Installed on this device.</p>`
    : OFF.prompt ? `<button class="btn" id="m-install">Add to home screen</button>`
    : IOS ? `<p class="muted sm">To add it to your home screen: tap Share, then <b>Add to Home Screen</b>.</p>`
    : `<p class="muted sm">To add it to your home screen, use your browser's menu: <b>Install app</b> or <b>Add to Home screen</b>.</p>`;
  return `${line}<p class="muted sm">Version ${APP_VER} · ${APP_HOME}. Your tasks always stay on this device. Calling 911 works without data. Ask Perplexity needs internet.</p><div class="cta-row">${install}${full || (!OFF.of && S.picSave === "now") ? "" : `<button class="btn ghost" id="m-save">Save now</button>`}</div>`;
}
const G_ALL = () => (window.GUIDES || []).length;
// v286: ask before saving about 64 MB of pictures, so nobody burns phone data by surprise.
const PIC_MB = 105; /* v327: real size of every guide picture */
/* v327: a guide picture that can't load (offline, not saved yet) shows a plain note instead of a broken box. The written steps carry the same instructions. */
document.addEventListener("error", (e) => { const im = e.target; if (!(im instanceof HTMLImageElement) || !/img\/g-/.test(im.getAttribute("src") || "") || im.dataset.fb) return; im.dataset.fb = "1";
  if (im.closest(".gtile, [data-guide]") && !im.closest(".g-hero, figure")) { im.hidden = true; im.closest(".gtile, [data-guide]")?.classList.add("noimg"); return; }
  const n = document.createElement("p"); n.className = "img-fb muted"; n.setAttribute("role", "note"); n.textContent = navigator.onLine ? "This picture didn't load. The steps below have the same instructions." : "This picture isn't saved on this phone yet, so it can't show offline. The steps below have the same instructions."; im.hidden = true; im.after(n); }, true);
const picSaveNow = () => { S.picSave = "now"; save(); navigator.serviceWorker?.controller?.postMessage("save"); OFF.busy = true; };
const picCard = () => (!OFF.ok || !OFF.picChecked || S.picSave !== undefined || location.protocol === "file:") ? "" : `<section class="share-box slp-card slp-ask pic-ask"><div><p class="eyebrow">Works with no signal</p><h2>Save the guide pictures on this phone?</h2>
  <p>The guides have about ${PIC_MB} MB of pictures. Saving them now means every guide shows its pictures even with no signal, like in a storm or a dead zone.</p>
  <p class="muted sm">On Wi-Fi this costs nothing. On a phone data plan it uses about ${PIC_MB} MB of your monthly data. If you tap Not now, guides still work while you're online, and each picture downloads when you open its guide. To save them later: Toolbox tab at the bottom right, then Settings and backup, then the Works offline section.</p></div>
  <div class="cta-row"><button class="btn primary" data-pic="now">Save now</button><button class="btn ghost" data-pic="later">Not now</button></div></section>`;
function offRefresh() { const b = $("#m-off"); if (b) { b.innerHTML = offStatus(); const m = b.closest("main") || document; bMore(m); } }
if (OFF.ok && location.protocol !== "file:") {
  const hadSW = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then((reg) => {
    // Android keeps installed apps paused, so check for updates whenever the app comes back to the screen.
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") reg?.update?.().catch?.(() => {}); });
    return navigator.serviceWorker.ready;
  }).then(async (r) => {
    // v286: people who already saved the pictures keep saving updates. Everyone else is asked first (about 64 MB).
    if (S.picSave === undefined) { try { const n = (await (await caches.open("nm-img")).keys()).length; if (n > 100) { S.picSave = "now"; save(); } } catch (e) {} }
    OFF.picChecked = true;
    if (S.picSave === "now") r.active?.postMessage("save"); else if (view === "sitrep") render();
  }).catch(() => { OFF.ok = false; offRefresh(); });
  let reloaded = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!hadSW || reloaded) return;
    /* v327: never reload on its own while someone is looking. Offer it; otherwise it applies the next time the app opens. */
    const busy = () => draftSR || edDirty() || document.querySelector("dialog[open], #main form.sh-p, #main .sh-ed, #main form:focus-within") || /input|textarea|select/i.test(document.activeElement?.tagName || "");
    if (document.visibilityState === "hidden" && !busy()) { reloaded = true; location.reload(); return; }
    toast(busy() ? "Update ready. It applies next time you open the app. Your unsaved changes are kept." : "Update ready. It applies next time you open the app.", busy() ? null : () => { if (busy()) { toast("Finish or save what you're doing first. Nothing was reloaded."); return; } reloaded = true; location.reload(); }, "Update now", 12000);
  });
  navigator.serviceWorker.addEventListener("message", (e) => { if (e.data?.t === "offline") { OFF.n = e.data.n; OFF.of = e.data.of; OFF.busy = false; offRefresh(); } });
}
addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); OFF.prompt = e; offRefresh(); });
addEventListener("offline", () => { document.body.classList.add("is-off"); toast("You're offline. Guides and your list still work."); });
addEventListener("online", () => { document.body.classList.remove("is-off"); });
if (!navigator.onLine) document.body.classList.add("is-off");
const fitTask = (key) => S.tasks.find((t) => t.fit === key && !t.done);
function addLinked(o, quiet) {
  if (fitTask(o.fit)) { if (!quiet) toast("Already on your list."); return; }
  const t = newTask({ cat: "selfcare", imp: 2, due: isoOff(0), ...o }); S.tasks.push(t); save(); if (quiet) return;
  toast(`Added to your list${o.rep ? `, repeating every ${o.rep} days` : ""}.`, () => { S.tasks = S.tasks.filter((x) => x !== t); save(); render(); });
}
function unlink(key) { const gone = S.tasks.filter((t) => t.fit === key && !t.done); S.tasks = S.tasks.filter((t) => !gone.includes(t)); save(); return gone; }
const fitOpenOf = (k) => k.startsWith("day:") ? { day: k.slice(4) } : k === "plan" ? { plan: true, cat: "" } : k === "check" ? { check: true } : k === "week" ? { week: true } : k === "move" ? {} : { ex: k.slice(3) };
function linkDone(key, at) { const t = fitTask(key); if (!t || repResting(t) || (t.due && dueDays(t.due) > 0)) return false; const od = t.due; if (at && od && od > new Date(at).toLocaleDateString("en-CA")) return false; const c = complete(t, 0, true);
  if (at && c) { const e = t.log.find((x) => x.cid === c); e.at = at; if (t.rep > 0) { t.lastDone = at; if (t.rep === 1 && (!t.dow?.length || t.dow.includes(new Date().getDay()))) { t.due = isoOff(0); if (e.pv) e.pv.nd = t.due; } } save(); } return c; } /* at = done before midnight: it counts for that day, and today's stays open. */ /* v338: returns the completion id (truthy) so Exercise's Undo can take it back */
function undoLinked(cid) { const t = cid && S.tasks.find((x) => (x.log || []).some((e) => e.a === "done" && e.cid === cid)); if (t) undoDone(t, cid); }
const NMP = window.NMPain({ $, $$, esc, isoOff, save, toast, S: () => S, back: () => go(painFrom) });
const NMPF = window.NMPainFind({ $, $$, esc, isoOff, save, toast, S: () => S, render: () => render(), back: () => { navBack(); }, NMP, toy: (k) => openClk(k), guide: (id) => { guideFrom = "pf"; guideId = id; go("guide"); }, fit: (c, run) => openFitAt({ cat: c, pf: run }), fitEx: (id, run) => openFitAt({ ex: id, pf: run }), browse: (a, run) => openFitAt({ find: a || "", pf: run }), exName: (id) => (NMF.EX.find((e) => e.id === id) || {}).name || "", helped: () => NMF.helped(), fitSets: (run) => NMF.pfSets(run), fitAns: (run) => NMF.pfRecs(run), sick: () => openSF(""), nf: () => openNF() });
pfReady = true; if (pfInit) NMPF.enter();
const NMSF = window.NMSickFind({ pfCont: () => NMPF.cont(), $, $$, esc, isoOff, save, toast, S: () => S, offLog: (sy) => NMT.offFrom(sy, "sf"), render: () => render(), back: () => { navBack(); }, toy: (k) => openClk(k), guide: (id) => { guideFrom = "sf"; guideId = id; go("guide"); }, fit: (c) => openFitAt({ cat: c }), open: (fn) => { if (view !== "sf") sfFrom = view; fn(); window.scrollTo(0, 0); go("sf"); } });
if (sfInit != null) NMSF.start(sfInit);
if (/[?&]qa\b/.test(location.search)) window.__sf = NMSF.qa;
if (/[?&]qa\b/.test(location.search)) window.__go = (v) => go(v); /* v327 tests: open a view directly */
const NMNF = window.NMNerveFind({ $, $$, esc, isoOff, save, toast, S: () => S, render: () => render(), back: () => { navBack(); }, toy: (k) => openClk(k), guide: (id) => { guideFrom = "nf"; guideId = id; go("guide"); }, fit: (c) => openFitAt({ cat: c }) });
if (/[?&]qa\b/.test(location.search)) window.__nf = NMNF.qa;
const MEDS = window.NMMeds({ $, $$, esc, isoOff, save, toast, S: () => S, render: () => render() });
if (/[?&]qa\b/.test(location.search)) window.__meds = MEDS.qa;
const BC = window.NMBody({ $, $$, esc, isoOff, save, toast, S: () => S, render: () => render(), has: (id) => GUIDES.some((g) => g.id === id), onToday: () => /^(sitrep|brief)$/.test(view) && !draftSR && !sosView && !triKey });
const PER = window.NMPeriod({ $, $$, esc, isoOff, save, toast, S: () => S, render: () => render() });
if (/[?&]qa\b/.test(location.search)) { window.__per = PER.qa; window.__bc = BC; }
const NIGHT = window.NMNight({ $, $$, esc, isoOff, save, toast, S: () => S, render: () => render(), stimNote: () => STIM.nightNote(), home: () => go("brief", { root: 1 }),
  park: (t) => { S.tasks.push(newTask({ title: t, due: isoOff(new Date().getHours() < 12 ? 0 : 1), notes: "Parked at night." })); save(); toast("Parked on your list for the morning."); } });
if (/[?&]qa\b/.test(location.search)) window.__nt = NIGHT.qa;
if (/[?&]qa\b/.test(location.search)) window.__sl = { iso: (k) => isoOff(k), nmt: () => NMT, hx: () => NMHX, openHx: () => openHx(), go: (v) => { draftSR = null; go(v); }, ci: (d) => { draftSR = d; sq = SRQ.length; go("sitrep"); } }; // v339 test hook
if (/[?&]qa\b/.test(location.search)) window.__fin = (sr) => finishSR(sr); // v179 test hook
const NMK = window.NMKit({ $, $$, esc, save, toast, S: () => S });
const NMHX = window.NMHealth({ durTxt: (m) => NMT.durTxt(m), $, $$, esc, isoOff, save, render, toast, S: () => S, RP: window.NMReport({ esc }), exName: (id) => (NMF.EX.find((e) => e.id === id) || {}).name, fxProg: (k) => NMF.progName(k), fxSes: (id) => NMF.sesOf(id), fxRec: (Ds) => NMF.recRep(Ds), fxVer: (l) => NMF.verTxt(l), dcHist: () => DC.hist() + FOOD.hist() + STIM.hist(), dcLines: (f) => [...DC.lines(f), ...FOOD.lines(f), ...STIM.lines(f), ...MVT.lines(f)], back: () => go(hxFrom), painInter: (f) => NMP.inter(f), painAreas: (f) => NMPF.areas(f), painHeat: (c) => NMPF.heatFig(c), painRL: () => NMPF.RNAME, painLines: (f) => [...NMP.lines(f), ...NMPF.lines(f), ...NMSF.lines(f), ...NMNF.lines(f)], pfPick: (f) => NMPF.docPick(f) + NMSF.docPick(f) + MEDS.docPick() + PER.docPick() + BC.docPick(), pfBind: (m, c) => { NMPF.bindPick(m, c); NMSF.bindPick(m, c); MEDS.bindPick(m, c); PER.bindPick(m, c); BC.bindPick(m, c); }, perLines: () => [...PER.lines(), ...BC.lines()], medLines: (f) => MEDS.lines(f), trkLines: (f) => [...NMT.lines(f), ...RT.lines(f)], painDays: (f) => NMP.days(f) });
const NMF = window.NMFit({ pfHas: (id) => NMPF.has(id), pfBack: (id) => openPFRun(id), pfCovers: (id, l, w) => NMPF.covers(id, l, w), pfAns: (id, ids) => NMPF.answer(id, ids), pfNow: (id, ids) => NMPF.nowFor(id, ids), report: () => { NMHX.tab("fx"); openHx(); }, checkin: () => { draftSR = {}; sq = 0; go("sitrep"); }, heat: () => NMHX.heatLine(), pain: () => NMP.fitLine(), $, $$, esc, uid, isoOff, save, render, toast, S: () => S, back: () => go(fitFrom), addLinked, hasLinked: (k) => !!fitTask(k), linkDone, undoLinked, unlink, isoOff, moved: (lk, at) => NMT.auto("move", "fx", lk, at), hasTrk: (lk) => S.trk.log.some((e) => e.lk === lk), relink: (a, b) => { if (!a) return null; const L = S.trk.log.filter((e) => e.lk === a), M = S.tasks.flatMap((t) => (t.log || []).filter((e) => e.by === a)); L.forEach((e) => { e.lk = b; }); M.forEach((e) => { delete e.by; }); return () => { L.forEach((e) => { e.lk = a; }); M.forEach((e) => { e.by = a; }); }; }, unlinkTrk: (lk) => NMT.unlink(lk), openAt: (o) => { if (o) openFitAt(o); else openFit(); } });
// v196: guided daily health check
const DC = window.NMDaily({ $, $$, esc, isoOff, save, toast, S: () => S, render: () => render(), meOn: (k) => meOn(k), foodLine: () => FOOD.dcLine() + STIM.dcLine(), wtDue: () => FOOD.wtDue(),
  painScale: (sel, a, l) => NMP.scale(sel, a, l), bindPain: (m, a, g, st) => NMP.bindScale(m, a, g, st), painHelp: (k, p) => NMPF.offer(k, p), painAdd: (p) => NMP.add(p, "dc"), painWord: (n) => NMP.desc(n),
  trkObs: (k, v) => NMT.obs(k, v), trkLog: (k) => NMT.log(k), trkToday: (k) => NMT.todays(k), offUndo: (r) => NMT.offUndo(r), undoTask: (id, cid) => { const t = S.tasks.find((x) => x.id === id); return !!(t && undoDone(t, cid)); }, confirmBox, trkOn: (k) => NMT.uses(k), offLog: (sy) => { const r = NMT.offAdd(sy, "dc"); return r ? { at: r.at, isNew: r.isNew, added: r.added, snap: r.snap, re: r.re } : null; },
  hasTask: () => S.tasks.some((t) => !t.done && DC.isHc(t)),
  addTask: () => { if (S.tasks.some((t) => !t.done && DC.isHc(t))) { toast("Already on your list."); return; } const t = newTask({ hc: 1, title: "Daily health check", rep: 1, mins: 2, eff: 1, imp: 2, cat: "medical", due: isoOff(0), guide: "nursecheck", notes: "Meds, food, pain, anything new, skin, mood\nAbout 2 minutes, one question at a time" }); S.tasks.push(t); save(); toast("Added to your list, every day.", () => { S.tasks = S.tasks.filter((x) => x !== t); save(); render(); }); },
  taskDone: () => { const t = S.tasks.find((x) => !x.done && DC.isHc(x) && !repResting(x) && !(x.due && dueDays(x.due) > 0)); return t ? [t.id, complete(t, 0, true)] : null; },
  petName: () => PET.rawName(), exit: (f) => { if (f === "pet") { const w = petWith; petWith = null; if (w) PET.setStay(w); } go(f === "brief" ? "brief" : f || "health"); } });
function openDC() { DC.start(/^(coach|brief|sitrep)$/.test(view) ? "brief" : view === "hx" ? "hx" : "health"); go("dc"); window.scrollTo(0, 0); }
document.addEventListener("click", (e) => { const b = e.target.closest("[data-dc]"); if (b) { e.preventDefault(); const t = b.dataset.id && S.tasks.find((x) => x.id === b.dataset.id); if (t) walkIn(t); else openDC(); } });
// v198: food tracker and weight log
// v299: meals tie together. Food entries log Ate (one per meal). Checking off a meal can offer Food; logging food can offer to check off the meal.
var FOOD = window.NMFood({ $, $$, esc, isoOff, save, toast, S: () => S,
  ate: () => { S.mealAsk = null; const e = NMT.auto("eat", "food"); return e ? e.at : 0; },
  mealCard: () => mealOffer(), 
  unate: (at) => at ? NMT.unauto("food", at) : null,
  render: () => render(), navBack: () => navBack(), exit: (f) => go(f === "brief" ? "brief" : f === "hx" ? "hx" : f === "dc" ? "dc" : "health") });
if (/[?&]qa\b/.test(location.search)) window.__fd = FOOD.qa;
function openFood(sub) { const f = view === "dc" ? "dc" : /^(coach|brief|sitrep)$/.test(view) ? "brief" : view === "hx" ? "hx" : "health"; FOOD.open(f, sub); go("food"); window.scrollTo(0, 0); }
document.addEventListener("click", (e) => { const b = e.target.closest("[data-food],[data-food-wt]"); if (b) { e.preventDefault(); openFood(b.hasAttribute("data-food-wt") ? "wt" : ""); } });
// v199: caffeine and stimulants vs sleep
var STIM = window.NMStim({ $, $$, esc, isoOff, save, toast, S: () => S, render: () => render(), exit: (f) => go(/^(brief|hx|dc|food|night)$/.test(f) ? f : "health") });
if (/[?&]qa\b/.test(location.search)) window.__stim = STIM.qa;
function openStim() { const f = view === "dc" ? "dc" : /^(coach|brief|sitrep)$/.test(view) ? "brief" : /^(hx|food|night)$/.test(view) ? view : "health"; STIM.open(f); go("stim"); window.scrollTo(0, 0); }
document.addEventListener("click", (e) => { const b = e.target.closest("[data-stim]"); if (b) { e.preventDefault(); openStim(); } });
// v219: Movement (steps typed in, walk mode while open, stand-ups, active minutes)
var MVT = window.NMSteps({ $, $$, esc, isoOff, save, toast, S: () => S, render: () => render(), exit: (f) => go(/^(brief|hx|fit)$/.test(f) ? f : "health"), goFit: () => openFit(), moved: () => NMT.auto("move", "fx") });
if (/[?&]qa\b/.test(location.search)) window.__mv = MVT.qa;
// v220: pocket radio buddy (phase 1)
let petFrom = "toys";
const taskMeta = (t) => `${t.cat && CATS[t.cat] ? catChip(t.cat) : ""}<span>${[t.later ? laterDate(t) : dueL(t), spentL(t, "About "), effL(t), t.rep ? "Repeats" : ""].filter(Boolean).map(esc).join(" · ")}</span>`; // v226
let petWith = null; // v225: doing a list task "with" the helper bot on its own screen
const petStart = (id, title) => { const t = S.tasks.find((x) => x.id === id); if (!petCan(t)) return false; petWith = { id, title: title || t.title, t0: Date.now() };
    if (DC.isHc(t)) { DC.start("pet"); go("dc"); }
    else if (t.fit) openFitAt(fitOpenOf(t.fit));
    else { taskPet = petWith; petWith = null; openTask(t); }
    window.scrollTo(0, 0); return true; };
function walkIn(t) { // v228: open a health check or exercise task; the bot follows if it's set to With me
  if (!t) return; if (PET.hb() === "around" && PET.rawName()) { const f = view; if (petStart(t.id, t.title)) { petFrom = f; petWith.ext = true; return; } }
  if (DC.isHc(t)) openDC(); else if (t.fit) openFitAt(fitOpenOf(t.fit)); }
const petCan = (t) => !!t && (DC.isHc(t) || !!t.fit || !!gOf(t));
/* v318: Compare two choices. Leaving pops the back stack directly so the tool's own step-back doesn't run again. */
var REL = window.NMRel({ esc, toast, confirmBox, save, S: () => S, render: () => render(), go: (v) => go(v), RP: window.NMReport({ esc }), guides: () => { gOnly = "rel"; gPick = null; go("guides"); } }); /* v328: feelings and relationship journal */
document.addEventListener("click", (e) => { const b = e.target.closest?.("[data-go-rel]"); if (b) { e.preventDefault(); REL.open("rec"); } });
var SL = window.NMSecondLook({ esc, toast, confirmBox, save, S: () => S, render: () => render() }); /* Second Look: builds a request, opens Perplexity */
var SHOP = window.NMShop({ esc, toast, confirmBox, save, S: () => S, render: () => render(), product: (c) => FOOD.product(c), scan: FOOD.scan }); /* v327 review: shopping list, Toolbox and Food */
document.addEventListener("click", (e) => { const b = e.target.closest?.("[data-shop-open]"); if (b) { e.preventDefault(); go("shop"); } });
var DH = window.NMDecide({ esc, toast, render: () => render(), botName: () => PET.rawName(), botOn: () => !!PET.rawName(),
  leave: () => { const e = NAV.pop(); if (e) { if (e.v === "guide") guideId = e.g; if (e.v === "task" && e.k) taskId = e.k; if (e.v === "guides") gOnly = e.o || ""; go(e.v, { back: 1 }); } else go("tools", { back: 1 }); } });
var PET = window.NMPet({ crisis: (t) => hpRisk(t).crisis, softCrisis: (t) => hpRisk(t).soft === "crisis", $, $$, esc, isoOff, save, toast, S: () => S, wind: () => SLP.windLine(), sleep: () => SLP.taps(), lowSleepTxt: (ds) => NMT.lowSleepTxt(ds), lowSleep: (d) => NMT.lowSleep(d) || (S.hx || []).some((e) => e.d === d && e.sleep === 1),
  decide: () => { petWith = null; DH.start("bot"); go("decide"); }, // v318
  toys: () => { petWith = null; go("toys"); window.scrollTo(0, 0); },
  meta: (id) => { const t = S.tasks.find((x) => x.id === id); return t ? taskMeta(t) : ""; },
  title: (id) => S.tasks.find((x) => x.id === id)?.title || "",
  inTop: (id) => top3List().slice(0, 3).some((r) => r.t.id === id),
  edit: (id) => { const t = S.tasks.find((x) => x.id === id); if (!t) return; openEditor(t); ed.querySelector(".pt-edtag")?.remove(); const tg = PET.edTag(); if (tg) { $("#ed-title").parentElement.insertAdjacentHTML("afterend", tg); ed.addEventListener("close", () => ed.querySelector(".pt-edtag")?.remove(), { once: true }); } },
  /* since = when this side-by-side started. An earlier dose recorded late counts as done here only for the sitting you recorded it in (10 minutes at most), because today's is still open. */
  isDone: (id, since = 0) => { const t = S.tasks.find((x) => x.id === id), l = lastDone(t); return !t || !!t.done || ((t.lastDone || 0) >= today0() && !(lateOpen(t, l) && (l.at < since || Date.now() - l.at > 6e5))); }, // done today, not just moved later
  lateFor: (id) => { const t = S.tasks.find((x) => x.id === id), l = lastDone(t); return lateOpen(t, l) ? occLbl(l.o, t.at) : ""; },
  canOpen: (id) => petCan(S.tasks.find((x) => x.id === id)),
  startWith: (id, title) => petStart(id, title), render: () => render(), exit: () => go(petFrom || "toys"), logTrk: (k) => NMT.auto(k, "pet"), ac: () => clkAudio(), routines: () => { const d = isoOff(0); return RT.todays().filter((t) => !RT.doneOn(t, d) && !RT.restOn(t, d)).map((t) => ({ id: t.id, title: t.title, sub: t.at ? fmtAt(t.at) : "" })); }, top3: () => top3List().slice(0, 3).map((r) => ({ id: r.t.id, title: r.t.title, sub: [dueLabel(r.t.due, r.t.at) || "No due date", fmtMins(effMins(r.t))].filter(Boolean).join(" · ") })), doneTask: (id, f) => { const t = S.tasks.find((x) => x.id === id); if (t) withOcc(t, (o) => { f?.(); complete(t, 0, false, o); }); else f?.(); }, nav: (a) => { if (a === "sos") { draftSR = null; triKey = null; sosView = true; go("sitrep"); window.scrollTo(0, 0); } else if (a === "checkin") { draftSR = {}; sq = 0; go("sitrep"); } else if (a === "mv") openMv(); } });
if (/[?&]qa\b/.test(location.search)) { window.__nav = () => [NAV.map((e) => e.v), !!taskPet, taskFrom]; window.__pet = PET.qa; window.__petcv = PET.crawlVisit; window.__petpop = PET.pop; window.__petstay = (id) => { const t = S.tasks.find((x) => x.id === id); PET.setStay({ id, title: t.title }); go("pet"); }; window.__top = () => todayRanked().slice(0, 3).map((r) => r.t.id); }
document.addEventListener("click", (e) => { const f = e.target.closest("[data-pt-float]"); if (f) { e.preventDefault(); const w = petWith; petWith = null; if (w) PET.setStay(w); go("pet"); window.scrollTo(0, 0); } });
/* v289: slide the bot button up or down the right edge; the spot is saved */
const dockMax = (el) => Math.max(dockMin(), innerHeight - 84 - (el ? el.offsetHeight : 76));
const dockMin = () => (document.querySelector(".tabs")?.offsetHeight || 64) + 8;
const dockClamp = (b, el) => Math.round(Math.min(Math.max(b, dockMin()), dockMax(el)));
function dockPlace() { const el = document.querySelector(".pt-dock"); if (el && typeof S.dockB === "number") el.style.bottom = dockClamp(S.dockB, el) + "px"; }
/* v327: the floating bot never sits on top of words, buttons or the focused control. When it would, it slides aside to a small tab at the screen edge. Tap the tab to bring it back for a few seconds. */
let dockHold = 0, dockT = 0;
function dockAvoid() {
  const el = document.querySelector(".pt-dock"); if (!el || el.classList.contains("drag")) return;
  if (Date.now() < dockHold || el.contains(document.activeElement)) { el.classList.remove("peek"); return; }
  const r = el.getBoundingClientRect(), top = r.top - 4, bot = r.bottom + 4, left = innerWidth - el.offsetWidth - 4;
  const hit = (n) => { const b = n.getBoundingClientRect(); return b.width && b.height && b.bottom > top && b.top < bot && b.right > left; };
  const m = $("#main"), f = document.activeElement;
  const over = (f && f !== document.body && !el.contains(f) && hit(f)) || (m && [...m.querySelectorAll("button,a[href],input,select,textarea,label,[role=button],.chip,h1,h2,h3,p,li,summary,img,canvas")].some((n) => n.offsetParent && hit(n)));
  el.classList.toggle("peek", !!over);
}
/* v339: with large text the tabs are wider than the screen. An arrow at the edge shows there are more; tapping it moves along. Hidden from screen readers and Tab, since every tab is already reachable there. */
{ const nav = document.querySelector(".top .tabs"), mk = (d) => { const b = document.createElement("span"); b.className = "tab-more " + d; b.setAttribute("aria-hidden", "true"); b.textContent = d === "l" ? "\u2039" : "\u203a"; b.onclick = () => nav.scrollBy({ left: (d === "l" ? -1 : 1) * nav.clientWidth * .6 }); nav.after(b); return b; };
  if (nav) { const L = mk("l"), R = mk("r"); let cur = null;
    const upd = () => { const x = nav.scrollWidth - nav.clientWidth, on = x > 4; L.classList.toggle("on", on && nav.scrollLeft > 4); R.classList.toggle("on", on && nav.scrollLeft < x - 4); };
    const show = (b) => { if (!b || nav.scrollWidth - nav.clientWidth <= 4) return; const n = nav.getBoundingClientRect(), c = b.getBoundingClientRect(), g = 44; if (c.left < n.left + g) nav.scrollLeft -= n.left + g - c.left; else if (c.right > n.right - g) nav.scrollLeft += c.right - n.right + g; };
    const sync = () => { const b = nav.querySelector("[aria-current]"); if (b !== cur) { cur = b; show(b); } upd(); };
    nav.addEventListener("scroll", upd, { passive: true }); nav.addEventListener("focusin", (e) => { show(e.target.closest("button")); upd(); });
    new MutationObserver(sync).observe(nav, { subtree: true, attributes: true, attributeFilter: ["aria-current"] }); addEventListener("resize", () => { show(cur); upd(); }); if (window.ResizeObserver) new ResizeObserver(upd).observe(nav); sync(); } }
const dockSoon = () => { clearTimeout(dockT); dockT = setTimeout(dockAvoid, 140); };
addEventListener("scroll", dockSoon, { passive: true }); addEventListener("resize", dockSoon); document.addEventListener("focusin", dockSoon);
document.addEventListener("click", (e) => { const el = e.target.closest(".pt-dock.peek"); if (!el) return; e.preventDefault(); e.stopPropagation(); if (el.classList.contains("tk")) { el.classList.remove("peek"); dockHold = Date.now() + 4000; setTimeout(dockAvoid, 4100); return; } petFrom = view === "pet" ? petFrom : view; go("pet"); window.scrollTo(0, 0); }, true); /* the edge tab opens the bot in one tap */
document.addEventListener("focusin", (e) => { const el = e.target.closest?.(".pt-dock"); if (el) { dockHold = Date.now() + 6000; el.classList.remove("peek"); } }); /* keyboard focus always sees the whole dock */
let dockDrag = null, dockEat = 0;
document.addEventListener("pointerdown", (e) => { const el = e.target.closest(".pt-dock"); if (!el) return; dockDrag = { el, y: e.clientY, b: innerHeight - el.getBoundingClientRect().bottom, on: false, nb: 0 }; });
document.addEventListener("pointermove", (e) => { const d = dockDrag; if (!d) return; const dy = e.clientY - d.y; if (!d.on && Math.abs(dy) < 10) return; if (!d.on) { d.on = true; d.el.classList.add("drag"); } e.preventDefault(); d.nb = dockClamp(d.b - dy, d.el); d.el.style.bottom = d.nb + "px"; }, { passive: false });
const dockEnd = () => { const d = dockDrag; dockDrag = null; if (!d || !d.on) return; d.el.classList.remove("drag"); S.dockB = d.nb; save(); dockEat = Date.now(); };
document.addEventListener("pointerup", dockEnd); document.addEventListener("pointercancel", dockEnd);
document.addEventListener("click", (e) => { if (Date.now() - dockEat < 500 && e.target.closest(".pt-dock")) { e.preventDefault(); e.stopPropagation(); } }, true);
window.addEventListener("resize", dockPlace);
document.addEventListener("click", (e) => { const d = e.target.closest("[data-pt-dock]"); if (!d) return; e.preventDefault(); const k = d.dataset.ptDock; if (k === "go") { petFrom = view === "pet" ? petFrom : view; go("pet"); window.scrollTo(0, 0); } else { PET.tuck(k === "in"); render(); if (k === "in") toast(`Tucked away. Tap the little tab on the right to bring ${PET.rawName()} back.`); } }); // v227
document.addEventListener("click", (e) => { const s = e.target.closest("[data-pet-stay]"); if (s) { e.preventDefault(); petFrom = view === "pet" ? petFrom : view; PET.openStay(); go("pet"); window.scrollTo(0, 0); } });
document.addEventListener("click", (e) => { const b = e.target.closest("[data-pet]"); if (b) { e.preventDefault(); petFrom = view === "pet" ? petFrom : view; go("pet"); window.scrollTo(0, 0); } });
function openMv() { const f = /^(coach|brief|sitrep)$/.test(view) ? "brief" : /^(hx|fit)$/.test(view) ? view : "health"; MVT.open(f); go("mv"); window.scrollTo(0, 0); }
document.addEventListener("click", (e) => { const b = e.target.closest("[data-mv]"); if (b) { e.preventDefault(); openMv(); } });
const NMT = window.NMTrack({ go: (v) => go(v), relMood: (at) => REL.fromMood(at), foodBtn: () => !(S.food?.prof?.cond || []).includes("ed") || S.food.ask === true, food: () => { S.mealAsk = null; openFood(""); }, hOn: () => pickOn("health"), $, $$, esc, isoOff, save, toast, render: () => render(), S: () => S, medPick: () => MEDS.pick(), sick: () => openSF("sick"), hxDays: (f) => NMHX.days(f), nightLine: (n) => NIGHT.line(n), 
  taskFor: (k) => { // the open one due now: today's, closest to this time (morning vs evening meds)
    const L = S.tasks.filter((t) => !t.done && !t.later && t.trk === k && !repResting(t) && !(t.due && dueDays(t.due) > 0)), nm = new Date().getHours() * 60 + new Date().getMinutes();
    const dist = (t) => { if (!t.at) return 720; const [h, mm] = t.at.split(":").map(Number); return Math.abs(h * 60 + mm - nm); };
    return L.sort((a, b) => dist(a) - dist(b))[0] || S.tasks.find((t) => !t.done && !t.later && t.trk === k); },
  /* v343: every task this log could be for. due = its time has come (or is within an hour), it's late, or it has no time. */
  taskOpts: (k) => { const d = isoOff(0); return S.tasks.filter((t) => !t.done && !t.later && t.trk === k && !repResting(t) && (!(t.due && t.due > d) || medLate(t))).sort((a, b) => (a.at || "").localeCompare(b.at || "")).flatMap((t) => { // v343: o = which scheduled dose. Two entries (amb) when it can't be told
    const W = isMed(t) ? medOcc(t) : { pick: t.due || d }, one = (o, amb) => ({ k: amb ? t.id + "|" + o : t.id, id: t.id, o, amb, l: t.title + (amb || o !== d ? ` · ${occLbl(o, t.at)}` : t.at ? ` · ${fmtAt(t.at)}` : ""), due: o < d || (!amb && (!t.at || occMins(o, t.at) <= 60)), far: t.at ? Math.abs(occMins(o, t.at)) : Infinity });
    return W.ask || (W.P && W.pick === W.T && !t.rt) /* never pass over an open dose from a tap */ ? [one(W.P, true), one(W.T, true)] : [one(W.pick)]; }); },
  doneId: (id, o) => { const t = S.tasks.find((x) => x.id === id); return t && !t.done && !repResting(t) && (!(t.due && dueDays(t.due) > 0) || medLate(t)) ? complete(t, 0, true, o) : null; },
  taskBy: (cid) => S.tasks.find((t) => (t.log || []).some((x) => x.cid === cid))?.title,
  doneTask: (t) => (!repResting(t) && !(t.due && dueDays(t.due) > 0)) ? complete(t, 0, true) : null,
  undoTask: (id, cid) => { const t = S.tasks.find((x) => x.id === id); return !!(t && cid && undoDone(t, cid)?.back); }, // true = it's open again
  addTask: (o) => { const t = newTask({ imp: 2, due: isoOff(0), ...o }); S.tasks.push(t); save(); toast("Added to your list, every day.", () => { S.tasks = S.tasks.filter((x) => x !== t); save(); render(); }); } });
const RT = window.NMRoutines({ wit: (k) => witBox(k), $, $$, esc, isoOff, save, toast, render: () => render(), go: (v) => go(v), S: () => S, GUIDES, newTask: (o) => newTask(o), complete: (t) => complete(t), fmtAt, confirmBox, trkOn: () => NMT.on(), undoDone: (t, cid) => undoDone(t, cid), medLate: (t) => medLate(t), unauto: (id, at) => NMT.unauto(id, at),
  bindGuideLinks: (m) => bindGuideLinks(m), openGuide: (id) => { guideFrom = view; guideId = id; go("guide"); }, openRemind: (t) => openRemind(t), exView: () => NMF.rtView(), exBind: (m) => NMF.rtBind(m), cal: (t, st) => calPieces(t, st), icsEvent, icsFold, IS_ANDROID });
const { vFit, bFit, leave: fitLeave } = NMF, fitTaskDone = (k, lk) => NMF.taskDone(k, lk);
function fitCards() { return pickOn("fit") ? NMF.todayCards() : ""; } // optional workout, recovery question, plan check: only what you turned on
function openFitAt(o) { NMF.open(o); openFit(true); }
const { vMoney, bMoney, bdCard, bEdBind, bAct } = window.NMBudget({ $, $$, esc, uid, isoOff, save, render, toast, confirmBox, S: () => S, rt: () => RT, guide: (id) => { guideFrom = "money"; guideId = id; go("guide"); } });
bEdBind(); dtEdBind(); clkBind(); gsEdBind(); clkApplySkin();
if (view === "sitrep" && planFresh()) view = "brief";
/* These must stay above the start-up line below: it uses them. (Auto used to stop the app from opening because darkMQ came later.) */
const darkMQ = window.matchMedia ? matchMedia("(prefers-color-scheme: light)") : null;
/* Color themes: [id, name, what it looks like, "dark" or "light", page color]. Saved as S.cth; nothing saved, or a name not listed here, means Original Amber.
   Only Original Amber uses the Dark, Light and Auto choice. The colors are at the end of app.css. If this list changes, change the start-up script in index.html too. */
const CTH = [["amber", "Original Amber", "Yellow accents, warm brown and charcoal", "", ""], ["ocean", "Ocean Blue", "Sky-blue accents, navy and slate panels", "dark", "#0B1420"], ["teal", "Teal", "Turquoise accents, deep teal panels", "dark", "#101314"], ["plum", "Plum", "Lavender accents, deep plum panels", "dark", "#131115"], ["forest", "Forest", "Sage accents, dark forest panels", "dark", "#101412"], ["paper", "Paper", "Light: white and pale gray with deep blue", "light", "#F3F4F6"], ["cream", "Warm Cream", "Light: cream and warm gray with dark teal", "light", "#FAF4E6"]];
const cth = () => CTH.find((t) => t[0] === S.cth) || CTH[0];
const amberLight = () => S.theme === "light" || (S.theme === "auto" && !!darkMQ && darkMQ.matches);
applyTs(); applyTheme(); render(); keepAsk(); NMHX.wxFetch();
document.addEventListener("visibilitychange", () => { if (!document.hidden) NMHX.wxFetch(); });
/* v68: storage protection, text size, voice input, timed-task calendar export */
var KEEP = null; // true = browser promised to keep data
async function keepAsk() {
  try { if (!navigator.storage?.persist) return; KEEP = await navigator.storage.persisted(); if (!KEEP && S.tasks.length + (S.hx?.length || 0) > 0) KEEP = await navigator.storage.persist(); } catch (_) {}
  const k = document.getElementById("m-keep"); if (k) k.innerHTML = keepLine();
}
function keepLine() {
  if (KEEP === true) return `Saved data: <b>locked in</b>. Your browser won't delete it on its own.`;
  const ios = /iP(hone|ad|od)/.test(navigator.userAgent), app = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  return `Saved data: <b>not locked in yet</b>. ${ios && !app ? "On iPhone, Safari can clear sites you haven't opened in a week. Add Spare Brain to your Home Screen to keep it safe, and" : "Your browser could delete your saved data if the phone runs low on space, so"} keep backups on.`;
}
/* v138: Light or dark look. "auto" follows the phone. */
const cthBox = () => `<p class="muted sm">Changes colors only. Your choice shows right away and is saved on this phone.</p><fieldset class="pk-set th-set"><legend class="sr">Color theme</legend>${CTH.map(([k, n, d]) => `<label class="pk-row th-row"><input type="radio" name="st-cth" value="${k}" ${cth()[0] === k ? "checked" : ""}><span><b>${n}<span class="th-now">✓ Current</span></b><span class="muted sm">${d}</span><span class="th-s" data-cs="${k === "amber" && amberLight() ? "amber-light" : k}" aria-hidden="true">Sample text <span class="b">Button</span> <span class="p">✓ Selected</span></span></span></label>`).join("")}</fieldset>`;
function bindCth(m) { $$('input[name="st-cth"]', m).forEach((c) => c.onchange = () => { if (c.value === "amber") delete S.cth; else S.cth = c.value; save(); applyTheme(); $("#th-n", m).textContent = cth()[1]; const l = $("#m-look", m); l.innerHTML = lookBox(); bindLook(l); }); } // no full redraw, so the arrow keys keep their place
const lookBox = () => cth()[3] ? `<div class="share-box"><div><h2>Dark or light screen</h2><p class="muted sm">${cth()[1]} is always ${cth()[3]}. To choose dark, light or auto, pick Original Amber under Color theme in Settings and backup.</p></div></div>` : `<div class="share-box"><div><h2>Dark or light screen</h2><p class="muted sm">Light can be easier to read in daylight. Auto matches your phone's setting.</p></div><div class="chips" role="radiogroup" aria-label="Look">${[["dark", "Dark"], ["light", "Light"], ["auto", "Auto"]].map(([v, l]) => `<button role="radio" aria-checked="${(S.theme || "dark") === v}" data-look="${v}">${l}</button>`).join("")}</div></div>`;
function bindLook(m) { $$("[data-look]", m).forEach((b) => b.onclick = () => { S.theme = b.dataset.look; save(); applyTheme(); render(); }); }
function applyTheme() {
  const c = cth(), light = c[3] ? c[3] === "light" : amberLight(), h = document.documentElement;
  h.dataset.theme = light ? "light" : "dark"; if (c[3]) h.dataset.color = c[0]; else delete h.dataset.color;
  const mt = document.querySelector('meta[name="theme-color"]'); if (mt) mt.content = c[4] || (light ? "#F6F3EC" : "#0E0F11");
}
darkMQ?.addEventListener?.("change", () => { if (S.theme === "auto") applyTheme(); });
function applyTs() { const z = S.ts || 1, h = document.documentElement; h.style.zoom = z === 1 ? "" : String(z); h.classList.toggle("ts-l", z > 1 && z < 1.2); h.classList.toggle("ts-xl", z >= 1.2); } // v319: classes let the header make room at larger text
var SRec = window.SpeechRecognition || window.webkitSpeechRecognition;
function micBtn(id) { return SRec ? `<button type="button" class="mic" data-mic="${id}" aria-label="Speak instead of typing"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></button>` : ""; }
var recOn = null;
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-mic]"); if (!b || !SRec) return; e.preventDefault();
  if (recOn) { recOn.stop(); return; }
  const inp = document.getElementById(b.dataset.mic); if (!inp) return;
  const r = new SRec(); r.lang = navigator.language || "en-US"; r.interimResults = false; r.maxAlternatives = 1; recOn = r; b.classList.add("on"); b.setAttribute("aria-label", "Listening. Tap to stop.");
  r.onresult = (ev) => { const t = ev.results[0][0].transcript.trim(); if (!t) return; inp.value = (inp.value ? inp.value.trim() + " " : "") + t.charAt(0).toUpperCase() + t.slice(1); inp.dispatchEvent(new Event("input", { bubbles: true })); };
  r.onerror = (ev) => { if (ev.error === "not-allowed") toast("Microphone is blocked. Allow it in your browser settings, or use the keyboard's mic."); else if (ev.error !== "aborted" && ev.error !== "no-speech") toast("Couldn't hear that. Try again."); };
  r.onend = () => { recOn = null; b.classList.remove("on"); b.setAttribute("aria-label", "Speak instead of typing"); };
  try { r.start(); } catch (_) { recOn = null; b.classList.remove("on"); }
});
(function micTitle() { const i = document.getElementById("f-title"); if (!i || !SRec || i.parentElement.classList.contains("mic-row")) return; const w = document.createElement("span"); w.className = "mic-row"; i.parentNode.insertBefore(w, i); w.appendChild(i); w.insertAdjacentHTML("beforeend", micBtn("f-title")); })();
function allTimedIcs(aEl) {
  const T = S.tasks.filter((t) => !t.done && !t.later && t.due && t.at && !isNaN(new Date(t.due + "T00:00")) && /^\d{1,2}:\d{2}$/.test(t.at)); /* v341: a damaged date or time is left out instead of stopping the whole file */
  if (!T.length) { aEl.removeAttribute("href"); return 0; }
  const L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Spare Brain//Tasks//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH"];
  for (const t of T) { const [h, mi] = t.at.split(":").map(Number), st = new Date(t.due + "T00:00"); st.setHours(h, mi, 0, 0); const en = new Date(st.getTime() + Math.max(15, calMins(t)) * 6e4);
    L.push("BEGIN:VEVENT", `UID:${icsEsc(t.id)}-all@mynextmove`, `DTSTAMP:${icsDate(new Date())}`, `DTSTART:${icsDate(st)}`, `DTEND:${icsDate(en)}`, `SUMMARY:${icsEsc(t.title)}`, `DESCRIPTION:${icsEsc(String(t.notes || "").slice(0, 300))}`, t.rep > 0 ? `RRULE:FREQ=DAILY;INTERVAL=${t.rep}` : "",
      "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${icsEsc(t.title)}`, "TRIGGER:-PT10M", "END:VALARM", "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${icsEsc(t.title)}`, "TRIGGER:PT0M", "END:VALARM", "END:VEVENT"); }
  L.push("END:VCALENDAR");
  const old = aEl.href; if (old && old.startsWith("blob:")) URL.revokeObjectURL(old);
  aEl.href = URL.createObjectURL(new Blob([L.filter(Boolean).map(icsFold).join("\r\n")], { type: "text/calendar" })); return T.length;
}
/* v201: first-run "what do you want help with" setup, plus feedback */
const PICKS = [["health", "Health and sleep", "Symptoms, pain, sleep, meds, food, and summaries for the doctor."], ["fit", "Exercise", "Plans from lying-down gentle to athletic, with moving pictures."], ["money", "Money", "Budget, bills, a monthly money check, and plain-English money guides."], ["toys", "Calm toys and games", "Fidget clicker, bubble wrap, breathing, rock garden, and a cozy dungeon game."]];
function pickOn(k) { return !S.pick || S.pick[k] !== 0; }
function applyPick() { document.body.classList.toggle("lvl-few", S.lvl === "few"); for (const k of ["health", "fit", "toys"]) { const b = document.querySelector(`.tabs [data-view="${k}"]`); if (b) b.hidden = !pickOn(k); } }
function pickRows(pre) { return PICKS.map(([k, h, d]) => `<label class="pk-row"><input type="checkbox" data-pk="${k}" ${pre(k) ? "checked" : ""}><span><b>${h}</b><span class="muted sm">${d}</span></span></label>`).join(""); }
/* v312: how much is on screen. One settings system: a choice writes the same S.pick boxes, plus S.lvl for which Today
   cards show. No S.lvl (existing users, or setup skipped) = everything, exactly as before. S.lvShow keeps a card the person turned back on. */
function lvHide() { return typeof S.lvl === "string" && Object.prototype.hasOwnProperty.call(LV_HIDE, S.lvl) ? LV_HIDE[S.lvl] : null; } /* safe with odd values from a hand-edited backup */
function cardOn(k) { const h = lvHide(); return !h || !h.includes(k) || !!S.lvShow?.[k]; }
function lvCard(k, f) { return cardOn(k) ? f() : ""; }
function lvHidden() { return { parts: LV_PARTS.filter(([k]) => !pickOn(k)), cards: LV_CARDS.filter(([k]) => !cardOn(k) && (k !== "ql" || pickOn("health"))) } /* Quick log lives with Health */; }
function lvMoreBtn() { const h = lvHidden(); if (!h.parts.length && !h.cards.length) return ""; return `<div class="cta-row lv-more"><button class="btn ghost" data-lvmore>More things Spare Brain can do</button></div>`; }
function setLvl(v, picks) { /* picks: setup answers for My picks; null keeps the boxes as they are */
  S.lvl = v; S.lvShow = {};
  if (v === "few") { S.pick = {}; for (const [k] of PICKS) S.pick[k] = 0; }
  else if (v === "all") S.pick = {};
  else if (picks) S.pick = picks;
  else if (S.pick && PICKS.every(([k]) => S.pick[k] === 0)) S.pick = {}; /* coming from Just the basics: show the parts again, then fine-tune */
  save(); applyPick();
}
function vLvMore() {
  const h = lvHidden();
  const part = ([k, t, v]) => `<li class="lv-row"><span><b>${t}</b></span><span class="cta-row"><button class="btn primary sm" data-lvopen="${v}">Open</button><button class="btn ghost sm" data-lvkeep="${k}">Keep it on my screen</button></span></li>`;
  const card = ([k, t, d]) => `<li class="lv-row"><span><b>${t}</b><span class="muted sm">${d}</span></span><span class="cta-row"><button class="btn primary sm" data-lvshow="${k}">Show it on Today</button></span></li>`;
  return `<section class="list-h"><div><h1>More things Spare Brain can do</h1><p class="muted">These are hidden to keep your screen simple. Nothing was deleted.</p></div></section>
    ${h.parts.length ? `<h2>Parts of the app</h2><p class="muted sm">Open one just this time, or keep it on your screen.</p><ul class="lv-l">${h.parts.map(part).join("")}</ul>` : ""}
    ${h.cards.length ? `<h2>Cards for Today</h2><ul class="lv-l">${h.cards.map(card).join("")}</ul>` : ""}
    ${!h.parts.length && !h.cards.length ? `<p>Everything is showing now.</p>` : ""}
    <p class="muted sm">To change how much is on screen, go to Toolbox, then Settings and backup.</p>`;
}
function bLvMore(m) {
  $$("[data-lvopen]", m).forEach((b) => b.onclick = () => go(b.dataset.lvopen));
  $$("[data-lvkeep]", m).forEach((b) => b.onclick = () => { S.pick = S.pick || {}; for (const [k] of PICKS) if (S.pick[k] == null) S.pick[k] = 1; S.pick[b.dataset.lvkeep] = 1; save(); applyPick(); toast("It's on your screen now."); render(); });
  $$("[data-lvshow]", m).forEach((b) => b.onclick = () => { (S.lvShow ||= {})[b.dataset.lvshow] = 1; save(); toast("Turned on. It shows on Today when it has something for you."); render(); });
}
document.addEventListener("click", (e) => { if (e.target.closest?.("[data-lvmore]")) go("lvmore"); });
function firstRows(cur, nm) { return FIRSTS.map(([k, h, d]) => `<label class="pk-row"><input type="radio" name="${nm}" value="${k}" ${cur === k ? "checked" : ""}><span><b>${h}</b><span class="muted sm">${d}</span></span></label>`).join(""); }
function lvRows(cur, nm) { return LVLS.map(([k, h, d]) => `<label class="pk-row"><input type="radio" name="${nm}" value="${k}" ${cur === k ? "checked" : ""}><span><b>${h}</b><span class="muted sm">${d}</span></span></label>`).join(""); }
/* v306: setup asks one question per screen, and every screen can be skipped. A skipped question stores nothing:
   no boxes checked keeps every part showing, and a skipped bot question leaves the app's normal default. */
let pkStep = 0, pkSel = {}, pkHb = null, pkLvl = null, pkFirst = null;
const pkSteps = () => ["lvl", ...(pkLvl === "mine" ? ["parts"] : []), "first", "read", "bot"];
function vSetup() {
  const ST = pkSteps(), PK_N = ST.length, kind = ST[pkStep];
  const top = `<div class="sr-top"><button class="btn ghost sm" id="pk-back" ${pkStep ? "" : "hidden"}>Back</button><span class="muted sm">Step ${pkStep + 1} of ${PK_N}</span><span></span></div>
    <div class="bar" aria-hidden="true"><i style="width:${Math.round((pkStep / PK_N) * 100)}%"></i></div>`;
  const skip = `<p class="pk-skip"><button class="linkish" id="pk-skip">Skip, I'll try the app first</button></p><p class="muted fine">You can change all of this later: Toolbox tab, then Settings and backup. ${PRIV_SHORT}</p>`;
  let body;
  if (kind === "lvl") body = `<p class="eyebrow">Welcome to Spare Brain</p>
    <h1>How much do you want on screen?</h1>
    <p class="muted">Pick what feels comfortable. You can change it any time, and nothing gets deleted.</p>
    <fieldset class="pk-set"><legend class="sr">How much is on screen</legend>${lvRows(pkLvl, "pk-lv")}</fieldset>
    <p class="muted sm">Always shown: Check in, Just tell me what to do, your List, and the red SOS button at the top right.</p>
    <div class="cta-row pk-go"><button class="btn primary" id="pk-next">Next</button></div>`;
  else if (kind === "parts") body = `<h1>What do you want help with?</h1>
    <p class="muted">Check the parts you want to see. If you leave them all unchecked, everything stays on.</p>
    <fieldset class="pk-set"><legend class="sr">Parts of the app to show</legend>${pickRows((k) => !!pkSel[k])}</fieldset>
    <p class="muted sm">Always shown: your List, the daily check-in, field guides, and the red SOS button at the top right.</p>
    <div class="cta-row pk-go"><button class="btn primary" id="pk-next">Next</button></div>`;
  else if (kind === "first") body = `<h1>When you open the app, what should come first?</h1>
    <p class="muted">Either way, everything else stays on Today, just lower down.</p>
    <fieldset class="pk-set"><legend class="sr">What comes first on Today</legend>${firstRows(pkFirst, "pk-first")}</fieldset>
    <div class="cta-row pk-go"><button class="btn primary" id="pk-next">Next</button></div>`;
  else if (kind === "read") body = `<h1>Easier to read?</h1>
    <p class="muted">Pick what's comfortable. You'll see the change right away. Leave it alone if it already looks fine.</p>
    ${tsBox()}${lookBox()}
    <div class="cta-row pk-go"><button class="btn primary" id="pk-next">Next</button></div>`;
  else body = `<h1>Want a little helper bot?</h1>
    <p class="muted">A small cartoon pocket radio. It can sit at the edge of the screen and stay with you while you do a task. Everything in the app works without it.</p>
    <div class="pk-set" role="radiogroup" aria-label="Helper bot"><label class="pk-row"><input type="radio" name="pk-hb" value="around" ${pkHb === "around" ? "checked" : ""}><span><b>Yes, turn on the helper bot</b></span></label><label class="pk-row"><input type="radio" name="pk-hb" value="off" ${pkHb === "off" ? "checked" : ""}><span><b>No thanks</b><span class="muted sm">The helper bot stays hidden everywhere.</span></span></label></div>
    <div class="cta-row pk-go"><button class="btn primary" id="pk-done">Start using Spare Brain</button></div>`;
  return `<section class="pk" aria-live="polite">${top}${body}${skip}</section>`;
}
function bSetup(m) {
  const keep = () => { $$("[data-pk]", m).forEach((c) => { pkSel[c.dataset.pk] = c.checked; }); const r = $('input[name="pk-hb"]:checked', m); if (r) pkHb = r.value; const l = $('input[name="pk-lv"]:checked', m); if (l) pkLvl = l.value; const f = $('input[name="pk-first"]:checked', m); if (f) pkFirst = f.value; };
  const fin = () => {
    keep();
    const any = PICKS.some(([k]) => pkSel[k]), picks = {}; if (any) for (const [k] of PICKS) picks[k] = pkSel[k] ? 1 : 0; /* nothing checked = nothing hidden */
    if (pkLvl) setLvl(pkLvl, pkLvl === "mine" ? picks : null); else S.pick = {}; /* skipped = everything, as before; no S.lvl stored */
    if (pkFirst) S.first = pkFirst; /* skipped = Today as it is now, nothing stored */
    if (pkHb) { S.pet = S.pet || {}; S.pet.hb = pkHb; } /* skipped = the app's normal default, nothing stored */
    pkStep = 0; pkSel = {}; pkHb = null; pkLvl = null; pkFirst = null;
    save(); applyPick(); go("sitrep", { root: true }); window.scrollTo(0, 0);
  };
  const step = (d) => { keep(); pkStep = Math.max(0, Math.min(pkSteps().length - 1, pkStep + d)); render(); window.scrollTo(0, 0); };
  $("#pk-next", m)?.addEventListener("click", () => step(1));
  $("#pk-back", m)?.addEventListener("click", () => step(-1));
  $("#pk-done", m)?.addEventListener("click", fin);
  $("#pk-skip", m)?.addEventListener("click", fin);
  $$("[data-pk]", m).forEach((c) => c.onchange = () => { pkSel[c.dataset.pk] = c.checked; });
  $$('input[name="pk-lv"]', m).forEach((c) => c.onchange = () => { pkLvl = c.value; render(); });
  $$("[data-ts]", m).forEach((b) => b.onclick = () => { keep(); S.ts = +b.dataset.ts; save(); applyTs(); render(); });
  $$("[data-look]", m).forEach((b) => b.onclick = () => { keep(); S.theme = b.dataset.look; save(); applyTheme(); render(); });
}
function pickBox() {
  const cards = lvHide() ? `<h3>Cards on Today</h3><fieldset class="pk-set"><legend class="sr">Cards on Today</legend>${LV_CARDS.filter(([k]) => lvHide().includes(k)).map(([k, h, d]) => `<label class="pk-row"><input type="checkbox" data-lvc="${k}" ${cardOn(k) ? "checked" : ""}><span><b>${h}</b><span class="muted sm">${d}</span></span></label>`).join("")}</fieldset>` : "";
  return `<h2>What you see</h2><h3>How much is on screen</h3><p class="muted sm">Changing this only changes what shows. Nothing is deleted.</p><fieldset class="pk-set"><legend class="sr">How much is on screen</legend>${lvRows(S.lvl || "all", "st-lv")}</fieldset>
    <h3>What comes first on Today</h3><fieldset class="pk-set"><legend class="sr">What comes first on Today</legend>${firstRows(S.first || "step", "st-first")}</fieldset>
    <h3>Parts of the app</h3><p class="muted sm">Turn parts on or off. Hiding something keeps its data.</p><fieldset class="pk-set"><legend class="sr">Parts of the app to show</legend>${pickRows(pickOn)}</fieldset>${cards}`;
}
function bindPick(m) {
  $$('input[name="st-lv"]', m).forEach((c) => c.onchange = () => { setLvl(c.value, null); toast("Changed what's on screen. Nothing was deleted."); render(); });
  $$('input[name="st-first"]', m).forEach((c) => c.onchange = () => { S.first = c.value; save(); toast("Changed what comes first on Today."); });
  $$("[data-lvc]", m).forEach((c) => c.onchange = () => { (S.lvShow ||= {})[c.dataset.lvc] = c.checked ? 1 : 0; save(); toast(c.checked ? "It's on Today now." : "Hidden from Today."); });
  $$("[data-pk]", m).forEach((c) => c.onchange = () => { S.pick = S.pick || {}; for (const [k] of PICKS) if (S.pick[k] == null) S.pick[k] = 1; S.pick[c.dataset.pk] = c.checked ? 1 : 0; save(); applyPick(); toast(c.checked ? "Turned on." : "Hidden. Your data is kept."); });
}
const FEEDBACK_TO = "sparebrain.feedback@gmail.com";
function fbHref() {
  const body = `Type your answers under each question. Skip any you want.\n\nWhat were you trying to do?\n\n\nWhat happened instead, or what was confusing?\n\n\nWhat kind of phone are you using? (optional)\n\n\n(App version: ${APP_VER}. The app added this line. Nothing else from the app is included.)`;
  return `mailto:${FEEDBACK_TO}?subject=${encodeURIComponent("Spare Brain feedback")}&body=${encodeURIComponent(body)}`;
}
function fbBox() {
  if (!FEEDBACK_TO) return "";
  return `<section class="share-box fb-box"><div><h2>Something confusing or broken?</h2><p class="muted sm">Tell the person who makes Spare Brain. Tap Send feedback to open your email app with a new email that has 3 short questions. Only what you type and the app's version number get sent. The person who reads it will see your email address and may reply to it. If no email opens, write to ${FEEDBACK_TO} yourself.</p></div><a class="btn ghost" href="${fbHref()}">Send feedback</a></section>`;
}
const SUPPORT_URL = "https://ko-fi.com/sparebrainapp";
/* v339: who made this, and the optional Ko-fi link, at the top of Settings. Never needed to use anything. */
function aboutBox() {
  return `<section class="share-box set-about" aria-label="About Spare Brain"><div><p>Spare Brain is designed by a disabled person, shaped by lived experience of needing support that is easier to find, understand and use.</p>${SUPPORT_URL ? `<p class="muted sm">It's free and stays free. If you want to, you can chip in. Totally optional.</p>` : ""}</div>${SUPPORT_URL ? `<a class="btn ghost" href="${SUPPORT_URL}" target="_blank" rel="noopener">Support on Ko-fi</a>` : ""}</section>`;
}
function supBox() {
  if (!SUPPORT_URL) return "";
  return `<section class="share-box sup-box"><div><h2>Support Spare Brain</h2><p class="muted sm">Spare Brain is free and stays free. If it helps and you want to, you can chip in on Ko-fi. Totally optional.</p></div><a class="btn ghost" href="${SUPPORT_URL}" target="_blank" rel="noopener">Support</a></section>`;
}
takeShared();
applyPick();
if (S.newU && !S.pick && !location.hash && ((!/[?&]qa\b/.test(location.search) && !navigator.webdriver) || /[?&]setup\b/.test(location.search))) { view = "setup"; render(); }
{ const rs = store.get("nm_rs", null); if (rs) { store.del("nm_rs"); setTimeout(() => toast(`Backup restored: ${rs.n} task${rs.n === 1 ? "" : "s"}, ${rs.p} photo${rs.p === 1 ? "" : "s"}. To undo, go to Settings.`), 600); }
  if (store.get("nm_rsfail", null)) { store.del("nm_rsfail"); setTimeout(() => toast("That backup couldn't be opened, so what was here before was put back."), 600); } }
if (!S.rn200) { S.rn200 = 1; save(); if (NM_OLD && !dmgNote) setTimeout(() => toast("Next Move is now called Spare Brain. Same app, same lists, nothing lost."), 1500); }
})();


