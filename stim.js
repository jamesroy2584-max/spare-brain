/* v199: Caffeine and stimulants. Log coffee, tea, energy drinks, and stimulant meds (modafinil and friends) with a time,
   then compare against the sleep the app already knows about: check-in sleep, the Sleep tracker rating, bed/up taps,
   and Can't sleep wake-ups. Links only show with enough nights each way and a real gap. Saved on this phone only.
   Standards: FDA (400 mg a day for most adults), Drake et al. 2013 (caffeine 6 hours before bed), drug labels. Not medical advice. */
window.NMStim = function (H) {
"use strict";
const { $, $$, esc, isoOff, save, toast } = H;
const S = () => H.S();
const ST = () => { const s = (S().stim ||= {}); s.L ||= []; s.mg ||= {}; return s; };
const MAX = 3000;
const iso = (d) => d.toLocaleDateString("en-CA");
// Caffeine at 1 AM belongs to the day before: before 4 AM counts toward the previous day's night.
const dayOf = (ts) => { const d = new Date(ts); if (d.getHours() < 4) d.setDate(d.getDate() - 1); return iso(d); };
const minsOf = (ts) => { const d = new Date(ts); const m = d.getHours() * 60 + d.getMinutes(); return d.getHours() < 4 ? m + 1440 : m; };
const nextIso = (dIso) => { const d = new Date(dIso + "T12:00"); d.setDate(d.getDate() + 1); return iso(d); };
const fmtT = (m) => { const d = new Date(2000, 0, 1, 0, Math.round(m) % 1440); return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }); };
const fmtD = (x) => new Date(x + "T12:00").toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
const L = (k) => `<a href="${SRC[k][1]}" target="_blank" rel="noopener">${esc(SRC[k][0])}</a>`;
const SRC = {
  fda: ["FDA: how much caffeine is too much", "https://www.fda.gov/consumers/consumer-updates/spilling-beans-how-much-caffeine-too-much"],
  drake: ["Drake et al. 2013, J Clin Sleep Med", "https://pmc.ncbi.nlm.nih.gov/articles/PMC3805807/"],
  aasm: ["AASM on afternoon caffeine", "https://aasm.org/late-afternoon-and-early-evening-caffeine-can-disrupt-sleep-at-night/"],
  moda: ["MedlinePlus: modafinil", "https://medlineplus.gov/druginfo/meds/a602016.html"],
  modl: ["Modafinil label (DailyMed)", "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=299a585f-fed1-49f2-8750-657b1c5e0c70"],
  mph: ["MedlinePlus: methylphenidate", "https://medlineplus.gov/druginfo/meds/a682188.html"],
  mphl: ["Methylphenidate label (DailyMed)", "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=1bf37f9f-29cf-4b09-9c81-eb369e35a042"],
};
// Typical amounts. FDA gives 12 oz figures; 8 and 16 oz coffee are scaled from them. Real drinks vary a lot.
const CAF = [
  ["c8", "Coffee, 8 oz", 100], ["c12", "Coffee, 12 oz", 150], ["c16", "Coffee, 16 oz", 200], ["esp", "Espresso shot", 65],
  ["bt", "Black tea, 12 oz", 71], ["gt", "Green tea, 12 oz", 37], ["soda", "Soda, 12 oz can", 40], ["en", "Energy drink, 16 oz", 160],
  ["pre", "Pre-workout scoop", 200], ["pill", "Caffeine pill", 200], ["oth", "Other caffeine", 0],
];
const CK = Object.fromEntries(CAF.map((c) => [c[0], c]));
const MEDRX = /modafinil|armodafinil|methylphenidate|amphetamine|lisdexamfetamine|solriamfetol|pitolisant|provigil|nuvigil|ritalin|concerta|adderall|vyvanse|focalin|sunosi|wakix|dexedrine|mydayis|jornay|azstarys|quillichew|daytrana/i;
const GEN = ["Modafinil", "Armodafinil", "Methylphenidate", "Amphetamine"];
const NOTMED = `<p class="fd-nm sm"><b>Not medical advice.</b> Patterns here are hints, not proof, and they can't tell you why. Don't change when or how much of a medicine you take without talking to your prescriber.</p>`;

let from = "health", pend = null, when = "now", pickT = "", dOff = 0;
function open(f) { from = f || "health"; pend = null; when = "now"; pickT = ""; dOff = 0; }
function back() { if (pend) { pend = null; H.render(); return true; } return false; }
const backLbl = () => from === "brief" ? "Today" : from === "hx" ? "History" : from === "food" ? "Food" : from === "night" ? "Can't sleep" : "Health";

function myMeds() { const l = (S().meds?.list || []).filter((x) => !x.off && x.n && MEDRX.test(x.n)); return l.map((x) => ({ name: x.n, ds: x.ds || "" })); }
function medChips() {
  const mine = myMeds(), seen = new Set(mine.map((m) => m.name.toLowerCase()));
  ST().L.filter((e) => e.med).slice(-60).forEach((e) => { const k = e.name.toLowerCase(); if (!seen.has(k)) { seen.add(k); mine.push({ name: e.name, ds: "" }); } });
  if (!mine.length) GEN.forEach((g) => mine.push({ name: g, ds: "", gen: 1 }));
  return mine;
}

// Usual bedtime in minutes after midnight (late values over 1440 for after-midnight bedtimes).
function bedMin() {
  const set = ST().bed; if (set) { const [h, m] = set.split(":").map(Number); return h * 60 + m + (h < 12 ? 1440 : 0); }
  const from30 = Date.now() - 30 * 864e5, B = (S().trk?.log || []).filter((e) => e.k === "bed" && e.at >= from30).map((e) => { const d = new Date(e.at), m = d.getHours() * 60 + d.getMinutes(); return d.getHours() < 12 ? m + 1440 : m; }).sort((a, b) => a - b);
  return B.length >= 3 ? B[B.length >> 1] : 23 * 60;
}
const bedSrc = () => ST().bed ? "you set" : (S().trk?.log || []).filter((e) => e.k === "bed" && e.at >= Date.now() - 30 * 864e5).length >= 3 ? "from your Sleep tracker" : "a default until you set one";
const cutoff = () => bedMin() - 360;

// What the app knows about the night after day d. Rough = bad or poor rating, under 6 hours, or Can't sleep used.
function night(d) {
  const nx = nextIso(d), why = []; let rough = null;
  const mark = (r, w) => { if (r) { rough = true; why.push(w); } else if (rough == null) rough = false; };
  const hx = (S().hx || []).filter((e) => e.d === nx && e.sleep); if (hx.length) { const s = hx[hx.length - 1].sleep; mark(s === 1, "check-in sleep: bad"); }
  const tr = (S().trk?.log || []).filter((e) => e.k === "sleep" && e.d === nx && e.v != null); if (tr.length) { const v = tr[tr.length - 1].v; mark(v <= 2, "sleep rated poor"); }
  const t0 = new Date(d + "T18:00").getTime(), t1 = t0 + 12 * 36e5, BU = (S().trk?.log || []).filter((e) => (e.k === "bed" || e.k === "up") && e.at >= t0 && e.at <= t1 + 16 * 36e5).sort((a, b) => a.at - b.at);
  for (let i = 0; i < BU.length - 1; i++) if (BU[i].k === "bed" && BU[i].at <= t1 && BU[i + 1].k === "up") { const h = (BU[i + 1].at - BU[i].at) / 36e5; if (h > 1 && h < 16) { mark(h < 6, "under 6 hours"); break; } }
  const nt = (S().nt?.L || []).filter((e) => e.n === d).length; if (nt) mark(true, "used Can't sleep"); 
  return { rough, why };
}
function day(d) {
  const E = ST().L.filter((e) => e.d === d), C = E.filter((e) => !e.med && e.k !== "none"), M = E.filter((e) => e.med);
  const mg = C.reduce((s, e) => s + (+e.mg || 0), 0), last = C.length ? Math.max(...C.map((e) => minsOf(e.at))) : null;
  const medLast = M.length ? Math.max(...M.map((e) => minsOf(e.at))) : null;
  return { E, C, M, mg, last, medLast, logged: E.length > 0 };
}
const pct = (a) => a.length ? Math.round(100 * a.filter(Boolean).length / a.length) : 0;
// Compare rough-night rates. Real link: 4+ nights each way and a 20-point gap. Early look: 2+ each way and a 30-point gap.
function cmp(A, B, aLbl, bLbl) {
  const a = pct(A), b = pct(B), gap = a - b, n = Math.min(A.length, B.length);
  const ok = n >= 4 ? Math.abs(gap) >= 20 : n >= 2 ? Math.abs(gap) >= 30 : null;
  if (ok == null) return { need: 1 };
  const txt = `Rough nights after ${aLbl}: ${A.filter(Boolean).length} of ${A.length} (${a}%). After ${bLbl}: ${B.filter(Boolean).length} of ${B.length} (${b}%).`;
  return { ok, early: n < 4, gap, txt, worse: gap > 0 };
}
function links(fromD = isoOff(-59)) {
  const D = [...new Set(ST().L.filter((e) => e.d >= fromD && e.d < isoOff(0)).map((e) => e.d))].sort(), co = cutoff();
  const R = D.map((d) => ({ d, x: day(d), n: night(d) })).filter((r) => r.n.rough != null);
  const out = [], lateA = [], lateB = [], hiA = [], hiB = [], mA = [], mB = [];
  R.forEach(({ x, n }) => {
    (x.last != null && x.last >= co ? lateA : lateB).push(n.rough);
    (x.mg > 400 ? hiA : hiB).push(n.rough);
    if (x.medLast != null) (x.medLast >= 12 * 60 ? mA : mB).push(n.rough);
  });
  const add = (k, A, B, a, b, lbl) => { const c = cmp(A, B, a, b); out.push({ k, lbl, ...c }); };
  add("late", lateA, lateB, `days with caffeine after ${fmtT(co)}`, "days with earlier or no caffeine", `Caffeine within 6 hours of bed (after ${fmtT(co)})`);
  add("hi", hiA, hiB, "days over 400 mg of caffeine", "days at 400 mg or less", "More than 400 mg in a day");
  if (mA.length + mB.length) add("med", mA, mB, "days with a stimulant med at noon or later", "morning-dose days", "Stimulant med at noon or later");
  return { nights: R.length, days: D.length, out };
}
function findings() { return links().out.filter((o) => o.ok && o.worse); }
const fLine = (o) => `${o.early ? "Early look, only a few nights" : "Possible link"}: ${o.txt}`;

function stats(fromD) {
  const D = [...new Set(ST().L.filter((e) => e.d >= fromD).map((e) => e.d))].sort(), X = D.map(day);
  const C = X.filter((x) => x.C.length || x.E.some((e) => e.k === "none")), mg = C.length ? C.reduce((s, x) => s + x.mg, 0) / C.length : 0;
  const lasts = X.map((x) => x.last).filter((v) => v != null).sort((a, b) => a - b);
  const over = X.filter((x) => x.mg > 400).length, late = X.filter((x) => x.last != null && x.last >= cutoff()).length;
  const meds = {}; ST().L.filter((e) => e.med && e.d >= fromD).forEach((e) => { (meds[e.name] ||= []).push(minsOf(e.at)); });
  const medTxt = Object.entries(meds).map(([n, t]) => { t.sort((a, b) => a - b); return `${n} ${t.length}×, usually about ${fmtT(t[t.length >> 1])}`; });
  return { n: D.length, cn: C.length, mg, last: lasts.length ? lasts[lasts.length >> 1] : null, over, late, medTxt };
}

function addEntry(o, at) {
  const s = ST(), e = { at, d: dayOf(at), k: o.k, name: o.name, ...(o.med ? { med: 1 } : {}), ...(o.mg ? { mg: o.mg } : {}) };
  s.L.push(e); s.L.sort((a, b) => a.at - b.at); if (s.L.length > MAX) s.L.splice(0, s.L.length - MAX);
  if (!o.med && o.k !== "oth" && o.k !== "none" && CK[o.k] && o.mg !== CK[o.k][2]) s.mg[o.k] = o.mg; else if (CK[o.k] && o.mg === CK[o.k][2]) delete s.mg[o.k];
  save();
}
const mgOf = (k) => ST().mg[k] ?? CK[k][2];

function view() {
  const d = isoOff(dOff), x = day(d), co = cutoff(), bm = bedMin(), lk = links(), F = lk.out.filter((o) => o.ok && o.worse), none = lk.out.filter((o) => o.ok === false);
  const dl = dOff === 0 ? "Today" : dOff === -1 ? "Yesterday" : new Date(d + "T12:00").toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" });
  const caf = x.C.length ? `<p><b>${x.mg} mg</b> caffeine${x.mg > 400 ? `, over the 400 mg the FDA cites for most adults` : ""}. Last at ${esc(fmtT(x.last))}${x.last >= co ? `, within 6 hours of your usual bedtime` : ""}.</p>` : x.E.some((e) => e.k === "none") ? `<p>No caffeine.</p>` : `<p class="muted">No caffeine logged${dOff === 0 ? " yet" : ""}.</p>`;
  const med = x.M.length ? `<p>${x.M.map((e) => `${esc(e.name)} at ${esc(fmtT(minsOf(e.at)))}`).join(", ")}.</p>` : "";
  const MC = medChips();
  return `<section class="fx-day fd st"><div class="dy-top"><button type="button" class="btn ghost sm" data-stback hidden>← ${esc(backLbl())}</button></div>
    <p class="eyebrow">Health</p><h1>Caffeine and stimulants</h1>
    <p class="muted sm">Log what you have and when. The app checks it against your sleep and points out possible links.</p>
    <div class="fd-day"><button type="button" class="btn ghost sm" data-stday="-1" aria-label="Day before"${dOff <= -6 ? " disabled" : ""}>‹</button><b>${esc(dl)}</b><button type="button" class="btn ghost sm" data-stday="1" aria-label="Day after"${dOff >= 0 ? " disabled" : ""}>›</button></div>
    <section class="fd-card st-today">${caf}${med}</section>
    ${pend ? vPend() : `<h2 class="fd-h2">Caffeine</h2><p class="muted sm">Typical amounts. Tap one to check the amount and time.</p>
    <div class="chips st-ch">${CAF.map(([k, n]) => `<button type="button" data-stadd="${k}">${esc(n)}${k !== "oth" ? ` <b>${mgOf(k)}</b>` : ""}</button>`).join("")}${x.E.length ? "" : `<button type="button" data-stnone>None ${dOff === 0 ? "today" : "that day"}</button>`}</div>
    <h2 class="fd-h2">Stimulant meds</h2><p class="muted sm">${myMeds().length ? "From My meds." : "Common ones. Add yours to My meds and they show here."} Logging the time is what matters.</p>
    <div class="chips st-ch">${MC.map((m, i) => `<button type="button" data-stmed="${i}">${esc(m.name)}${m.ds ? ` <b>${esc(m.ds)}</b>` : ""}</button>`).join("")}<button type="button" data-stmed="o">Other med</button></div>`}
    <h2 class="fd-h2">${esc(dl)}'s log</h2>
    ${x.E.length ? `<ul class="fd-log">${x.E.map((e) => `<li><div><b>${esc(e.k === "none" ? "No caffeine" : e.name)}</b><span class="muted sm">${e.k === "none" ? "" : esc(fmtT(minsOf(e.at)))}${e.mg ? ` · ${e.mg} mg` : ""}</span></div><button type="button" class="btn ghost sm" data-stdel="${e.at}" aria-label="Remove ${esc(e.name || "entry")}">Remove</button></li>`).join("")}</ul>` : `<p class="muted sm">Nothing logged ${dOff === 0 ? "yet today" : "that day"}.</p>`}
    <section class="fd-card st-links"><h2>Sleep links</h2>
      ${F.length ? F.map((o) => `<p class="st-f"><b>${esc(o.lbl)}.</b> ${esc(fLine(o))}</p>`).join("") : ""}
      ${none.length ? none.map((o) => `<p class="muted sm">${esc(o.lbl)}: no clear difference so far.${o.early ? " Early look." : ""}</p>`).join("") : ""}
      ${!F.length && !none.length ? `<p class="muted sm">Not enough yet. It needs a few days of logs plus how you slept the next morning, from the daily health check, the Sleep tracker, bed and up taps, or Can't sleep. To show a real link, it needs about 4 nights with late caffeine and 4 nights without.</p>` : ""}
      <p class="muted fine">${lk.days} logged day${lk.days === 1 ? "" : "s"} in the last 60, ${lk.nights} with sleep info the next morning. A rough night means sleep rated bad or poor, under 6 hours, or you used Can't sleep.</p>
      ${F.length ? `<p class="muted sm">Worth bringing to your doctor or prescriber, especially for med timing. It shows on your doctor summary.</p>` : ""}
    </section>
    <section class="fd-card st-bed"><h2>Your usual bedtime</h2><p class="muted sm">About <b>${esc(fmtT(bm))}</b> (${esc(bedSrc())}). Caffeine after ${esc(fmtT(co))} counts as within 6 hours.</p>
      <label class="fld"><span>Set it yourself <em>(optional)</em></span><input type="time" id="st-bed" value="${esc(ST().bed || "")}"></label></section>
    <section class="fx-sec st-std"><h2>What the standards say</h2><ul>
      <li>About 400 mg of caffeine a day isn't generally linked to bad effects for most adults. People vary a lot in how sensitive they are and how fast they clear it. ${L("fda")}</li>
      <li>In a sleep study, 400 mg of caffeine taken even 6 hours before bed cut sleep by over an hour, and people didn't notice. ${L("drake")} · ${L("aasm")}</li>
      <li>Modafinil is usually taken once, in the morning. Its half-life is about 15 hours, and taken too close to bedtime it can make sleep harder. Armodafinil is similar. ${L("moda")} · ${L("modl")}</li>
      <li>Trouble sleeping is a common side effect of ADHD stimulants. The methylphenidate label says people who can't sleep should take the last dose before 6 PM. ${L("mph")} · ${L("mphl")}</li>
      <li>Drink amounts are typical, not exact. Coffee from a shop can run much higher. Check the label when there is one.</li>
    </ul></section>${NOTMED}
    <p class="muted fine">Saved on this phone only.</p></section>`;
}
function vPend() {
  const p = pend, now = new Date(), isMed = p.med;
  const W = dOff === 0 ? [["now", "Now"], ["1", "1 hr ago"], ["3", "3 hr ago"], ["pick", "Pick a time"]] : [["pick", "Pick a time"]];
  return `<section class="fd-card st-pend"><h2>${esc(p.k === "oth" ? "Other caffeine" : p.k === "omed" ? "Other stimulant med" : p.name)}</h2>
    ${p.k === "omed" ? `<label class="fld"><span>Name</span><input type="text" id="st-nm" maxlength="40" value="${esc(p.name || "")}" placeholder="Generic name if you know it"></label>` : ""}
    ${isMed ? "" : `<label class="fld"><span>Caffeine, mg</span><input type="number" inputmode="numeric" id="st-mg" min="0" max="1500" value="${p.mg || ""}"></label>${p.k !== "oth" ? `<p class="muted fine">Typical amount. Change it if yours is bigger or the label says otherwise. It remembers.</p>` : ""}`}
    <p class="sm"><b>When</b></p><div class="chips st-when">${W.map(([k, n]) => `<button type="button" data-stwhen="${k}" aria-pressed="${when === k}">${n}</button>`).join("")}</div>
    ${when === "pick" ? `<label class="fld"><span>Time</span><input type="time" id="st-t" value="${esc(pickT || (dOff === 0 ? now.toTimeString().slice(0, 5) : "08:00"))}"></label>` : ""}
    <div class="cta-row"><button type="button" class="btn primary" data-stok>Add</button><button type="button" class="btn ghost" data-stcancel>Cancel</button></div></section>`;
}
function bind(m) {
  $$("[data-stback]", m).forEach((b) => b.onclick = () => H.exit(from));
  $$("[data-stday]", m).forEach((b) => b.onclick = () => { dOff = Math.min(0, Math.max(-6, dOff + +b.dataset.stday)); pend = null; when = dOff === 0 ? "now" : "pick"; H.render(); });
  $$("[data-stadd]", m).forEach((b) => b.onclick = () => { const c = CK[b.dataset.stadd]; pend = { k: c[0], name: c[1], mg: c[0] === "oth" ? 0 : mgOf(c[0]) }; when = dOff === 0 ? "now" : "pick"; pickT = ""; H.render(); });
  $$("[data-stmed]", m).forEach((b) => b.onclick = () => { const i = b.dataset.stmed, mc = medChips()[+i]; pend = i === "o" ? { k: "omed", name: "", med: 1 } : { k: "med", name: mc.name, med: 1 }; when = dOff === 0 ? "now" : "pick"; pickT = ""; H.render(); });
  $$("[data-stnone]", m).forEach((b) => b.onclick = () => { const at = dOff === 0 ? Date.now() : new Date(isoOff(dOff) + "T12:00").getTime(); addEntry({ k: "none", name: "No caffeine" }, at); H.render(); toast("Logged: no caffeine."); });
  $$("[data-stwhen]", m).forEach((b) => b.onclick = () => { const mg = $("#st-mg", m), nm = $("#st-nm", m); if (mg) pend.mg = +mg.value || 0; if (nm) pend.name = nm.value; when = b.dataset.stwhen; H.render(); });
  const t = $("#st-t", m); if (t) t.oninput = () => { pickT = t.value; };
  $$("[data-stcancel]", m).forEach((b) => b.onclick = () => { pend = null; H.render(); });
  $$("[data-stok]", m).forEach((b) => b.onclick = () => {
    const p = { ...pend }, mg = $("#st-mg", m), nm = $("#st-nm", m);
    if (mg) p.mg = Math.max(0, Math.min(1500, Math.round(+mg.value || 0)));
    if (nm) { p.name = nm.value.trim().slice(0, 40); if (!p.name) { toast("Add a name first."); nm.focus(); return; } }
    if (!p.med && !p.mg) { toast("Add the caffeine amount in mg."); mg?.focus(); return; }
    let at;
    if (when === "pick") { const v = ($("#st-t", m)?.value || pickT || "08:00").split(":").map(Number), base = new Date(isoOff(dOff) + "T12:00"); base.setHours(v[0], v[1] || 0, 0, 0); if (v[0] < 4) base.setDate(base.getDate() + 1); at = base.getTime(); }
    else at = Date.now() - (when === "1" ? 36e5 : when === "3" ? 3 * 36e5 : 0);
    if (at > Date.now() + 6e4) { toast("That time hasn't happened yet."); return; }
    const k = p.k === "omed" ? "med" : p.k; addEntry({ ...p, k }, at); pend = null; H.render(); toast(`Logged ${p.name}${p.mg ? `, ${p.mg} mg` : ""}.`);
  });
  $$("[data-stdel]", m).forEach((b) => b.onclick = () => { const s = ST(), j = s.L.findIndex((e) => String(e.at) === b.dataset.stdel); if (j >= 0) s.L.splice(j, 1); save(); H.render(); toast("Caffeine entry removed."); });
  const bd = $("#st-bed", m); if (bd) bd.onchange = () => { if (bd.value) ST().bed = bd.value; else delete ST().bed; save(); H.render(); };
}

const used = () => ST().L.length > 0;
function row() {
  const x = day(isoOff(0)), F = used() ? findings() : [];
  const t = !used() ? "Coffee, tea, energy drinks, and meds like modafinil. Shows how they line up with your sleep." : F.length ? `Possible sleep link found. ${x.C.length ? `Today: ${x.mg} mg caffeine.` : ""}` : x.C.length || x.M.length ? `Today: ${x.mg} mg caffeine${x.C.length ? `, last at ${fmtT(x.last)}` : ""}${x.M.length ? `. ${x.M.map((e) => e.name).join(", ")}` : ""}.` : "Nothing logged yet today.";
  return `<div class="hb-row"><div><b>Caffeine and stimulants</b><p class="muted sm">${esc(t)}</p></div><button class="btn ghost" data-stim>${used() ? "Open" : "Start"}</button></div>`;
}
// One line for the daily health check's food step, only for people already logging.
function dcLine() { if (!used()) return ""; const x = day(isoOff(0)); return `<p class="muted sm fd-dcl">Caffeine so far today: <b>${x.mg} mg</b>${x.C.length ? `, last at ${esc(fmtT(x.last))}` : ""}. <button type="button" class="linkish" data-stim>Log caffeine or meds</button></p>`; }
// Can't sleep record: only when there's an actual link to point at.
function nightNote() { if (!used()) return ""; const F = findings(); return F.length ? `<p class="sm st-nn">${esc(fLine(F[0]))} <button type="button" class="linkish" data-stim>See caffeine and stimulants</button></p>` : ""; }
function hist() {
  if (!used()) return "";
  const s = stats(isoOff(-29)), F = findings();
  return `<section class="fx-sec st-hx"><h2>Caffeine, stimulants, and sleep</h2>
    <p class="muted sm">Logged on ${s.n} of the last 30 days.</p>
    ${s.cn ? `<ul class="hx-stats"><li><b>${Math.round(s.mg)}</b><span>avg mg caffeine, logged days</span></li><li><b>${s.over}</b><span>days over 400 mg</span></li><li><b>${s.late}</b><span>days with caffeine within 6 hours of bed</span></li></ul>` : ""}
    ${s.last != null ? `<p class="muted sm">Last caffeine is usually around ${esc(fmtT(s.last))}.</p>` : ""}
    ${s.medTxt.length ? `<p class="muted sm">Stimulant meds: ${esc(s.medTxt.join("; "))}.</p>` : ""}
    ${F.map((o) => `<p class="sm st-f">${esc(fLine(o))}</p>`).join("")}
    <div class="cta-row"><button class="btn ghost" data-stim>Open caffeine and stimulants</button></div></section>`;
}
function lines(fromD) {
  if (!used()) return [];
  const s = stats(fromD), out = [];
  if (!s.n) return out;
  if (s.cn) out.push(`Caffeine: ${s.cn} day${s.cn === 1 ? "" : "s"} logged, average ${Math.round(s.mg)} mg a day; ${s.over} day${s.over === 1 ? "" : "s"} over 400 mg; ${s.late} with caffeine within 6 hours of usual bedtime (about ${fmtT(bedMin())})${s.last != null ? `; last caffeine usually around ${fmtT(s.last)}` : ""}.`);
  if (s.medTxt.length) out.push(`Stimulant meds taken: ${s.medTxt.join("; ")}.`);
  findings().forEach((o) => out.push(`${fLine(o)} (Self-logged pattern, not proof.)`));
  return out;
}
const qa = { night, day, links, findings, cutoff, bedMin, addEntry, dayOf };
return { view, bind, open, back, row, dcLine, nightNote, hist, lines, qa };
};
