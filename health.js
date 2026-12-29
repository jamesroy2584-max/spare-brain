/* Health: check-in history, simple patterns, a doctor-visit summary, and opt-in heat warnings. */
window.NMHealth = function (H) {
"use strict";
const { $, $$, esc, isoOff, save, render, toast } = H;
const RP = H.RP;
const today = () => isoOff(0);
const S = () => H.S();
const hx = () => (S().hx ||= []);
const HX_MAX = 800; // about a year of 2 check-ins a day
const BODYW = ["", "OK", "Some symptoms", "Bad day"], FUELW = ["", "Low", "Some", "Good"], SLEEPW = ["", "Bad", "OK", "Good"];
const HEADW = { overwhelmed: "overwhelmed", cantstart: "can't get started", anxious: "anxious", bored: "bored", lonely: "lonely", scattered: "scattered", hungry: "hungry", sleepy: "sleepy", sad: "sad", angry: "angry", fine: "fine" };
const SYM = /numb|tingl|vision|blur|double|dizz|vertigo|fall|fell|trip|spasm|stiff|weak|bladder|bowel|heat|fatigue|tired|pain|burn|balance|walk|speech|swallow|headache|migraine|memory|fog|tremor|flare|relapse|infusion|med|dose|side effect/i;

// ---- logging ----
function log(sr) {
  const w = wxToday();
  const e = { d: today(), at: sr.at || Date.now(), time: sr.time, fuel: sr.fuel, loc: sr.loc, body: sr.body, head: sr.head || [], ...(sr.pain != null ? { pain: sr.pain } : {}), ...(sr.sleep ? { sleep: sr.sleep } : {}), ...(sr.sym && sr.sym.length ? { sym: sr.sym.slice(0, 6) } : {}), ...(sr.fuel === 1 && sr.tt && sr.tt.length ? { tt: sr.tt.slice(0, 6) } : {}), ...(sr.note ? { note: String(sr.note).slice(0, 200) } : {}), ...(w ? { feels: w.max } : {}) };
  const L = hx(); L.push(e); const cut = L.length > HX_MAX ? L.splice(0, L.length - HX_MAX) : []; save();
  return JSON.parse(JSON.stringify({ e, cut }));
}
/* v339: take back one check-in's entry. False (and nothing removed) if the entry was changed since. Anything the size limit pushed out comes back. */
function unlog(r) {
  const L = hx(), i = L.findIndex((x) => x.at === r.e.at && x.d === r.e.d); if (i < 0) return true;
  if (JSON.stringify(L[i]) !== JSON.stringify(r.e)) return false;
  L.splice(i, 1); (r.cut || []).slice().reverse().forEach((x) => { if (L.length < HX_MAX) L.unshift(x); }); save(); return true;
}
// One row per day: worst body, lowest energy, highest pain, worst sleep
function days(from) {
  const by = {};
  for (const e of hx()) { if (from && e.d < from) continue; const x = (by[e.d] ||= { d: e.d, n: 0, head: new Set(), notes: [] }); x.n++;
    if (e.body) x.body = Math.max(x.body || 0, e.body); if (e.fuel) x.fuel = Math.min(x.fuel || 9, e.fuel); if (e.pain != null) x.pain = Math.max(x.pain ?? -1, e.pain);
    if (e.sleep) x.sleep = Math.min(x.sleep || 9, e.sleep); if (e.feels != null) x.feels = Math.max(x.feels ?? -99, e.feels); (e.head || []).forEach((h) => x.head.add(h)); (e.tt || []).forEach((t) => (x.tt ||= new Set()).add(t)); if (e.note) x.notes.push(e.note); }
  for (const e of (H.painDays?.(from) || [])) { const x = (by[e.d] ||= { d: e.d, n: 0, head: new Set(), notes: [] }); x.pain = Math.max(x.pain ?? -1, e.p); }
  // Quick-log sleep ratings (1-5) fold into the same bad/OK/good scale: 1-2 bad, 3 OK, 4-5 good. Worst of the day wins.
  const okDur = (x) => Number.isInteger(x) && x >= 0 && x <= 1440;
  for (const e of (S().trk?.log || [])) { if (e.k !== "sleep" || (e.v == null && !okDur(e.dur)) || (from && e.d < from)) continue; const x = (by[e.d] ||= { d: e.d, n: 0, head: new Set(), notes: [] });
    /* v339: naps and estimated lengths are kept apart from how the main sleep was rated. No length is ever turned into a rating, or the other way around. */
    if (okDur(e.dur)) (e.nap ? (x.nl ||= []) : (x.sl ||= [])).push(e.dur); if (e.nap || e.v == null) continue;
    x.sleep = Math.min(x.sleep || 9, e.v <= 2 ? 1 : e.v === 3 ? 2 : 3); x.s5 = Math.min(x.s5 || 9, e.v); }
  // v173: energy crashes from the one-tap tracker, per day
  for (const e of (S().trk?.log || [])) { if (e.k !== "crash" || (from && e.d < from)) continue; const x = (by[e.d] ||= { d: e.d, n: 0, head: new Set(), notes: [] }); x.crash = (x.crash || 0) + 1; }
  return Object.values(by).sort((a, b) => a.d < b.d ? -1 : 1);
}
const TTW = { body: "body tired", brain: "brain tired", sleepy: "sleepy", drained: "drained by people or noise", wired: "wired but tired", nowhere: "out of nowhere, rest doesn't fix it" };
const TTS = { body: "Body", brain: "Brain", sleepy: "Sleepy", drained: "Drained", wired: "Wired", nowhere: "Rest won't fix" };
const ttCount = (D) => { const c = {}; D.forEach((d) => d.tt && d.tt.forEach((t) => c[t] = (c[t] || 0) + 1)); return Object.entries(c).sort((a, b) => b[1] - a[1]); };
const ttDays = (k) => days().filter((d) => d.tt && d.tt.has(k)).length;
// v173: tasks done per day, for the payback pattern
function doneByDay() { const c = {}; for (const t of (S().tasks || [])) { const L = (t.log || []).filter((l) => l.a === "done"); if (L.length) L.forEach((l) => { const d = new Date(l.at).toLocaleDateString("en-CA"); c[d] = (c[d] || 0) + 1; }); else if (t.done) { const d = new Date(t.done).toLocaleDateString("en-CA"); c[d] = (c[d] || 0) + 1; } } return c; }
/* v306: days you moved counts every kind of movement: Exercise, the starter plan, and Move logs (walks, list tasks, taps). */
const planHist = () => { const f = S().fit || {}; return [...(Array.isArray(f.past) ? f.past : []), f.prog].flatMap((p) => Array.isArray(p?.hist) ? p.hist.filter(Boolean).map((h) => ({ ...h, tr: p.track })) : []); }; // the plan you're on and earlier ones
const fitDays = () => new Set([...(S().fit?.log || []).map((l) => l.d), ...planHist().map((h) => h.d), ...(S().trk?.log || []).filter((e) => e.k === "move").map((e) => e.d)]);

// ---- patterns: honest and simple, only with enough data ----
// early (v157): 2+ of each instead of 3+, but a bigger gap (25 points / 2 pain points), and direction-only wording, no numbers
function patterns(D, early) {
  const out = [], pct = (a) => Math.round(100 * a.filter((x) => x.body === 3).length / a.length);
  const N = early ? 2 : 3, G = early ? 25 : 15, GP = early ? 2 : 1, ok = (A, B) => A.length >= N && B.length >= N;
  const mo = (a, b) => a > b ? "more" : "less";
  const cmp = (lbl, A, B, aw, bw, ew) => { if (!ok(A, B)) return; const a = pct(A), b = pct(B); if (Math.abs(a - b) < G) return; out.push(early ? `Bad body days have come up ${mo(a, b)} often ${ew}, so far.` : `${lbl}: bad body days ${a}% of the time ${aw}, ${b}% ${bw}.`); };
  const prevSleep = (d) => d.sleep; // sleep is asked about last night, so same-day row
  const withB = D.filter((d) => d.body);
  cmp("Sleep", withB.filter((d) => prevSleep(d) === 1), withB.filter((d) => prevSleep(d) >= 2), "after bad sleep", "after OK or good sleep", "after a bad night's sleep");
  cmp("Heat", withB.filter((d) => d.feels >= 90), withB.filter((d) => d.feels != null && d.feels < 90), "when it felt 90°F or hotter", "on cooler days", "on days that felt 90°F or hotter");
  const F = fitDays(), next = (d) => { const x = new Date(d + "T12:00"); x.setDate(x.getDate() + 1); return x.toLocaleDateString("en-CA"); };
  const byD = Object.fromEntries(D.map((d) => [d.d, d])), after = (act) => D.filter((d) => byD[next(d.d)]?.fuel && F.has(d.d) === act).map((d) => byD[next(d.d)]);
  const A = after(true), B = after(false);
  if (ok(A, B)) { const lo = (a) => Math.round(100 * a.filter((x) => x.fuel === 1).length / a.length), a = lo(A), b = lo(B); if (Math.abs(a - b) >= G) out.push(early ? `Low energy the next day has come up ${mo(a, b)} often after days you moved, so far.` : `Moving: low energy the next day ${a}% of the time after you moved, ${b}% after you didn't.`); }
  // v157: pain on days you moved vs days you didn't (same day)
  const wp = D.filter((d) => d.pain != null), PM = wp.filter((d) => F.has(d.d)), PN = wp.filter((d) => !F.has(d.d));
  // v173: payback. Low energy or a crash the day after a busy day (4+ tasks done) vs a lighter day.
  const DN = doneByDay(), rough = (x) => x.fuel === 1 || x.crash > 0, hasE = (x) => x && (x.fuel || x.crash);
  const nxt = (busy) => D.filter((d) => hasE(byD[next(d.d)]) && ((DN[d.d] || 0) >= 4) === busy).map((d) => byD[next(d.d)]);
  const PB = nxt(true), PL = nxt(false);
  if (ok(PB, PL)) { const r = (a) => Math.round(100 * a.filter(rough).length / a.length), a = r(PB), b = r(PL); if (Math.abs(a - b) >= G) out.push(early ? `Low energy or a crash the next day has come up ${mo(a, b)} often after busy days, so far.` : `Day after a busy day: low energy or a crash the next day ${a}% of the time after busy days (4+ tasks done), ${b}% after lighter days.`); }
  if (ok(PM, PN)) { const av = (a) => a.reduce((s, x) => s + x.pain, 0) / a.length, a = av(PM), b = av(PN); if (Math.abs(a - b) >= GP) out.push(early ? `Pain has run ${a < b ? "lower" : "higher"} on days you moved, so far.` : `Pain: averaged ${a.toFixed(1)} on days you moved, ${b.toFixed(1)} on days you didn't.`); }
  return out;
}

// ---- doctor summary text ----
const chk = (c) => !c ? "" : [c.a.legs ? (c.a.legs.cant ? "needs help to stand" : `${c.a.legs.n} chair stands in 30 sec${c.a.legs.hands ? " (used hands)" : ""}`) : "", c.a.squat ? `${c.a.squat.n} squats in 60 sec` : "", c.a.push ? `${c.a.push.n} ${({ chair: "chair", wall: "wall", knee: "knee", full: "full" })[c.a.push.v] || ""} push-ups in 60 sec` : "", c.a.core ? `${c.a.core.n} ${({ lean: "seated lean-backs", bug: "dead bugs", curl: "curl-ups" })[c.a.core.v] || "core reps"} in 60 sec` : "", c.a.bal != null ? ["can't stand unsupported", "balance: feet side by side", "balance: half step", "balance: heel to toe", "balance: one foot", "balance: one foot, eyes closed"][c.a.bal] : "", c.a.end != null ? `seated march ${c.a.end >= 120 ? "2 min" : c.a.end + " sec"}` : "", c.a.step != null ? `step test ${c.a.step >= 180 ? "3 min" : c.a.step + " sec"}` : "", c.body && c.body.wt ? `weight ${c.body.wt} lb` : "", c.hr && c.hr.rest ? `resting pulse ${c.hr.rest}` : "", c.hr && c.hr.post && c.hr.rec ? `pulse ${c.hr.post} after stamina test, ${c.hr.rec} a minute later` : ""].filter(Boolean).join(", ");
function planSum(from) { const by = {}; planHist().filter((h) => h.d >= from).forEach((h) => { const k = H.fxProg?.(h.tr) || "Starter plan", x = (by[k] ||= { f: 0, p: 0, u: 0 }); h.end === "full" ? x.f++ : h.end ? x.p++ : x.u++; }); return Object.entries(by).map(([k, x]) => ` Starter plan, ${k.toLowerCase()}: ${[x.f ? pl(x.f, "whole session") : "", x.p ? pl(x.p, "partial session") : "", x.u ? `${pl(x.u, "session")} with the amount done not recorded` : ""].filter(Boolean).join(", ")}.`).join(""); }
function summary(sinceDays) {
  const from = isoOff(-sinceDays + 1), D = days(from), n = D.length, E = hx().filter((e) => e.d >= from);
  const f = S().fit || {}, F = fitDays(), act = [...F].filter((d) => d >= from).length;
  const cnt = (k, v) => D.filter((d) => d[k] === v).length;
  const P = D.filter((d) => d.pain != null).map((d) => d.pain);
  const heads = {}; E.forEach((e) => (e.head || []).forEach((h) => { if (h !== "fine") heads[h] = (heads[h] || 0) + 1; }));
  const topH = Object.entries(heads).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([h, c]) => `${HEADW[h] || h} (${c})`);
  const notes = E.filter((e) => e.note && SYM.test(e.note)).slice(-12).map((e) => `- ${e.d}: ${e.note}`);
  const C = (f.checks || []).filter((c) => c.d >= from), c0 = (f.checks || []).filter((c) => c.d < from).pop() || C[0], c1 = C[C.length - 1];
  const L = [
    `Symptom summary, ${fmt(from)} to ${fmt(today())} (${sinceDays} days)`,
    `Self-reported in the Spare Brain app. ${E.length} check-ins on ${n} days.`,
    ...(H.medLines?.(from) || []),
    "",
    `Body (days): ${cnt("body", 3)} bad, ${cnt("body", 2)} with some pain or symptoms, ${cnt("body", 1)} OK.`,
    P.length ? `Pain (0-10, worst of the day): average ${(P.reduce((s, x) => s + x, 0) / P.length).toFixed(1)}, highest ${Math.max(...P)}, on ${P.length} days rated.` : "",
    ...(H.painLines?.(from) || []),
    `Energy: low on ${cnt("fuel", 1)} days, some on ${cnt("fuel", 2)}, good on ${cnt("fuel", 3)}.`,
    ...(() => { const T = ttCount(D), nw = (T.find(([k]) => k === "nowhere") || [0, 0])[1]; return T.length ? [`Kind of tired, on low-energy days: ${T.map(([k, c]) => `${TTW[k] || k} ${c}`).join(", ")}.`, ...(nw ? [`Fatigue that came on without exertion and wasn't relieved by rest: ${nw} day${nw === 1 ? "" : "s"}.`] : [])] : []; })(),
    D.some((d) => d.sleep) ? `Sleep: bad ${cnt("sleep", 1)} nights, OK ${cnt("sleep", 2)}, good ${cnt("sleep", 3)}${D.some((d) => d.s5) ? " (check-ins plus quick-log 1-5 ratings: 1-2 bad, 3 OK, 4-5 good)" : ""}.` : "",
    topH.length ? `Most common feelings: ${topH.join(", ")}.` : "",
    `Exercise: activity recorded on ${act} of ${sinceDays} days. Days with nothing recorded are unknown, not counted as inactive.${planSum(from)}`,
    ...(() => { const q = H.fxRec?.(dList(sinceDays)); return q?.counts.length ? [`Recovery after ${q.mix ? "exercise" : "workouts"}, from my own answers. ${q.counts.join(" ")} Not proof of a cause.`] : []; })(),
    c1 ? `Fitness check: ${c0 && c0 !== c1 ? `${fmt(c0.d)}: ${chk(c0)}. Latest ${fmt(c1.d)}: ${chk(c1)}.` : `${fmt(c1.d)}: ${chk(c1)}.`}` : "",
    ...(H.trkLines?.(from) || []),
    ...(H.perLines?.(from) || []),
    ...(H.dcLines?.(from) || []),
    ...(patterns(D).length ? ["", "Patterns (from my own check-ins, not proof):", ...patterns(D).map((p) => "- " + p)] : []),
    ...(notes.length ? ["", "Notes I wrote that mention symptoms:", ...notes] : []),
    ...((S().hxQ || "").trim() ? ["", "Questions for this visit:", ...S().hxQ.trim().split(/\n+/).map((q) => "- " + q.trim())] : []),
  ];
  return L.filter((x, i) => x !== "" || (L[i - 1] !== "" && i)).join("\n").replace(/\n{3,}/g, "\n\n");
}
const fmt = (d) => new Date(d + "T12:00").toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });


// ---- v172: doctor summary at a glance (charts). Static SVG, calm colors, prints in black and white. ----
// v262: Felt off and Skin photos in the range, with dates. Shows here and prints after the summary.
function hxPics(n) {
  const P = window.NMPic, from = isoOff(-n + 1), d0 = new Date(from + "T00:00").getTime(); if (!P) return "";
  const A = [...(S().trk?.log || []).filter((e) => e.k === "off" && e.pic && e.d >= from).map((e) => ({ at: e.at, pic: e.pic, ar: e.par, l: "Felt off" })),
    ...(S().skin || []).filter((x) => !x.nd && x.at >= d0) /* v340: a photo with no known date is left out, never given one */ .map((x) => ({ at: x.at, pic: x.pic, ar: x.ar, sk: "skin", l: "Skin photo" + (x.n ? ": " + x.n : "") }))].sort((a, b) => a.at - b.at);
  if (!A.length) return "";
  return `<div class="hx-pics"><h3>Photos</h3><p class="muted sm">From your Felt off logs and Skin photos. Tap one to see it big. They print after the summary.</p><ul>${A.map((x) => { const dl = new Date(x.at).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }); return `<li>${P.thumb(x.pic, x.l + ", " + dl, x.ar, "xl", x.sk || "off")}<span class="sm"><b>${esc(dl)}</b> ${esc(x.l)}</span></li>`; }).join("")}</ul></div>`;
}
function viz(sinceDays) {
  const from = isoOff(-sinceDays + 1), D = days(from), P = D.filter((d) => d.pain != null), I = H.painInter?.(from) || [];
  const nb = [3, 2, 1].map((v) => D.filter((d) => d.body === v).length), nB = nb[0] + nb[1] + nb[2];
  const A = H.painAreas?.(from) || { c: {}, n: 0 };
  const DE = D.filter((d) => d.fuel || d.crash), TC = ttCount(D);
  if (!P.length && !nB && !I.length && !A.n && !DE.length) return "";
  const out = [], t0 = new Date(from + "T12:00").getTime(), span = Math.max(1, sinceDays - 1);
  const dayIx = (d) => Math.round((new Date(d + "T12:00").getTime() - t0) / 864e5);
  const sd = (d) => new Date(d + "T12:00").toLocaleDateString(undefined, { month: "short", day: "numeric" });
  const thin = (n, w) => `<p class="hv-n">Based on ${n} ${w}${n === 1 ? "" : "s"}${n < 8 ? ". Too few to read much into yet" : ""}.</p>`;
  if (P.length) {
    const W = 340, Ht = 150, L = 26, R = 44, T = 12, B = 22, x = (d) => L + (W - L - R) * dayIx(d) / span, y = (v) => T + (Ht - T - B) * (1 - v / 10);
    const avg = P.reduce((s, d) => s + d.pain, 0) / P.length, hi = Math.max(...P.map((d) => d.pain));
    const grid = [0, 5, 10].map((v) => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" class="hv-grid"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end" class="hv-t">${v}</text>`).join("");
    const dots = P.map((d) => `<circle cx="${x(d.d).toFixed(1)}" cy="${y(d.pain).toFixed(1)}" r="4" class="hv-dot"><title>${esc(sd(d.d))}: ${esc(d.pain)}</title></circle>`).join("");
    const ay = y(avg);
    out.push(`<figure class="hv-c hv-wide"><figcaption><b>Pain, worst of each day</b><span>Average ${avg.toFixed(1)}, highest ${hi}, out of 10</span></figcaption>
      <svg viewBox="0 0 ${W} ${Ht}" role="img" aria-label="Pain by day: ${P.length} days rated, average ${avg.toFixed(1)}, highest ${hi}">${grid}
      <line x1="${L}" x2="${W - R}" y1="${ay}" y2="${ay}" class="hv-avg"/><text x="${W - R + 6}" y="${ay + 4}" class="hv-t hv-at">avg ${avg.toFixed(1)}</text>${dots}
      <text x="${L}" y="${Ht - 6}" class="hv-t">${esc(sd(from))}</text><text x="${W - R}" y="${Ht - 6}" text-anchor="end" class="hv-t">${esc(sd(today()))}</text></svg>
      ${thin(P.length, "day")}<p class="hv-n">Days you didn't rate are left blank.</p></figure>`);
  }
  // v173: energy and crashes on the same timeline as pain
  if (DE.length) {
    const W = 340, Ht = 84, L = 26, R = 44, x = (d) => L + (W - L - R) * dayIx(d) / span, bw = Math.max(2.5, Math.min(10, (W - L - R) / (span + 1) * 0.8));
    const nf = [1, 2, 3].map((v) => D.filter((d) => d.fuel === v).length), nc = D.reduce((s, d) => s + (d.crash || 0), 0), ncd = D.filter((d) => d.crash).length;
    const cells = D.filter((d) => d.fuel).map((d) => `<rect x="${(x(d.d) - bw / 2).toFixed(1)}" y="24" width="${bw.toFixed(1)}" height="26" rx="1.5" class="hv-e f${esc(d.fuel)}"><title>${esc(sd(d.d))}: energy ${FUELW[d.fuel].toLowerCase()}</title></rect>`).join("");
    const cr = D.filter((d) => d.crash).map((d) => { const cx = x(d.d); return `<path d="M${(cx - 5).toFixed(1)} 8h10l-5 9z" class="hv-cr"><title>${esc(sd(d.d))}: ${d.crash} crash${d.crash > 1 ? "es" : ""} logged</title></path>`; }).join("");
    out.push(`<figure class="hv-c hv-wide"><figcaption><b>Energy and crashes</b><span>Low on ${nf[0]}, some on ${nf[1]}, good on ${nf[2]} days${nc ? `. ${nc} crash${nc > 1 ? "es" : ""} on ${ncd} day${ncd > 1 ? "s" : ""}` : ""}</span></figcaption>
      <svg viewBox="0 0 ${W} ${Ht}" role="img" aria-label="Energy by day: low ${nf[0]}, some ${nf[1]}, good ${nf[2]}${nc ? `, ${nc} crashes logged` : ""}"><line x1="${L}" x2="${W - R}" y1="50.5" y2="50.5" class="hv-grid"/>${cells}${cr}
      <text x="${L}" y="${Ht - 8}" class="hv-t">${esc(sd(from))}</text><text x="${W - R}" y="${Ht - 8}" text-anchor="end" class="hv-t">${esc(sd(today()))}</text></svg>
      <p class="hv-key"><span><i class="hv-sw f1"></i>Low</span><span><i class="hv-sw f2"></i>Some</span><span><i class="hv-sw f3"></i>Good</span>${nc ? `<span><i class="hv-tri" aria-hidden="true">▼</i>Crash logged</span>` : ""}</p>
      ${thin(DE.length, "day")}<p class="hv-n">Days without a check-in are left blank.</p></figure>`);
  }
  if (nB) {
    const segs = [["b3", "Bad", nb[0]], ["b2", "Some symptoms", nb[1]], ["b1", "OK", nb[2]]].filter((s) => s[2]);
    out.push(`<figure class="hv-c"><figcaption><b>Body, day by day</b><span>${nB} of ${sinceDays} days logged</span></figcaption>
      <div class="hv-stack" role="img" aria-label="${segs.map((s) => `${s[1]} ${s[2]}`).join(", ")}">${segs.map((s) => `<i class="${esc(s[0])}" style="flex:${s[2]}">${s[2]}</i>`).join("")}</div>
      <p class="hv-key">${segs.map((s) => `<span><i class="hv-sw ${s[0]}"></i>${s[1]} ${s[2]}</span>`).join("")}</p>${thin(nB, "day")}</figure>`);
  }
  if (I.length) {
    const n = Math.max(...I.map((r) => r.n));
    out.push(`<figure class="hv-c"><figcaption><b>What pain got in the way of</b><span>Average, 0 = not at all, 10 = completely</span></figcaption>
      <div class="hv-bars">${I.map((r) => `<div class="hv-bar"><span>${esc(r.l[0].toUpperCase() + r.l.slice(1))}</span><div class="hv-track"><i style="width:${(r.v * 10).toFixed(0)}%"></i></div><b>${r.v.toFixed(1)}</b></div>`).join("")}</div>
      ${thin(n, "pain check")}</figure>`);
  }
  if (TC.length) {
    const mx = TC[0][1], nT = D.filter((d) => d.tt).length;
    out.push(`<figure class="hv-c"><figcaption><b>What kind of tired</b><span>Days each was picked, on low-energy check-ins</span></figcaption>
      <div class="hv-bars">${TC.map(([k, c]) => `<div class="hv-bar"><span>${esc(TTS[k] || k)}</span><div class="hv-track"><i style="width:${(100 * c / mx).toFixed(0)}%"></i></div><b>${c}</b></div>`).join("")}</div>
      ${TC.some(([k]) => k === "nowhere") ? `<p class="hv-n">Rest won't fix = came on out of nowhere, not relieved by rest.</p>` : ""}${thin(nT, "day")}</figure>`);
  }
  if (A.n) {
    const RL = H.painRL?.() || {}, rk = Object.entries(A.c).sort((a, b) => b[1] - a[1]);
    out.push(`<figure class="hv-c hv-wide"><figcaption><b>Where it hurt</b><span>Areas marked in the pain finder. Darker = more often</span></figcaption>
      <div class="hv-map">${H.painHeat(A.c)}<ol class="hv-rank">${rk.map(([k, n]) => `<li><span>${esc(RL[k] || k)}</span><b>${n}</b></li>`).join("")}</ol></div>
      ${thin(A.n, "pain finder use")}</figure>`);
  }
  return `<div class="hx-viz" id="hx-viz"><h3>At a glance</h3><p class="hv-n hv-pr">Symptom summary at a glance, ${esc(fmt(from))} to ${esc(fmt(today()))}. Self-reported in the Spare Brain app. Full details on the next page.</p>${out.join("")}</div>`;
}

// ---- v174: share the charts as a picture. Drawn on the phone: HTML in an SVG, onto a canvas, out as a PNG. Nothing is uploaded.
// White background, black text. Color only where it carries meaning: body, energy, and the body map. Plain marks and bars stay gray.
const PIC_W = 720;
const PIC_CSS = `.shp{box-sizing:border-box;width:${PIC_W}px;padding:24px;background:#fff;color:#111;font:15px/1.4 Arial,Helvetica,sans-serif}
.shp *{box-sizing:border-box;font-family:Arial,Helvetica,sans-serif}.shp h1{margin:0 0 2px;font-size:21px}.shp .sub{margin:0 0 14px;color:#444;font-size:13px}
.shp .hx-viz{display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:start;margin:0}.shp .hx-viz h3,.shp .hv-pr{display:none}
.shp .hv-c{margin:0;padding:12px;border:1px solid #bbb;border-radius:8px;background:#fff}.shp .hv-wide{grid-column:1/-1}
.shp figcaption{display:flex;flex-direction:column;margin-bottom:6px}.shp figcaption b{font-size:15px}.shp figcaption span{color:#444;font-size:13px}
.shp svg{display:block;width:100%;height:auto}.shp .hv-wide svg{max-width:520px}.shp .hv-grid{stroke:#ccc;stroke-width:1}.shp .hv-t{fill:#444;font-size:11px}.shp .hv-at{fill:#111}
.shp .hv-avg{stroke:#333;stroke-width:1.5;stroke-dasharray:5 4}.shp .hv-dot{fill:#222;stroke:#fff;stroke-width:1.5}.shp .hv-cr{fill:#111}
.shp .hv-n{margin:6px 0 0;color:#555;font-size:12px}.shp .hv-key{display:flex;flex-wrap:wrap;gap:4px 14px;margin:8px 0 0;font-size:13px}
.shp .hv-key span{display:inline-flex;align-items:center;gap:6px}.shp .hv-sw{display:inline-block;width:12px;height:12px;border-radius:3px}.shp .hv-tri{font-style:normal;font-size:11px}
.shp .hv-stack{display:flex;height:28px;border-radius:6px;overflow:hidden;gap:2px}.shp .hv-stack i{display:flex;align-items:center;justify-content:center;font-style:normal;font-weight:700;font-size:13px;color:#fff;min-width:22px}
.shp .b1{background:#2F7A55}.shp .b2{background:#A07A22}.shp .b3{background:#A8383D}
.shp .hv-e.f1{fill:#A8383D}.shp .hv-e.f2{fill:#A07A22}.shp .hv-e.f3{fill:#2F7A55}.shp .hv-sw.f1{background:#A8383D}.shp .hv-sw.f2{background:#A07A22}.shp .hv-sw.f3{background:#2F7A55}
.shp .hv-bars{display:grid;gap:8px}.shp .hv-bar{display:grid;grid-template-columns:7.2em 1fr 2.4em;align-items:center;gap:8px;font-size:13px}.shp .hv-bar b{text-align:right}
.shp .hv-track{height:12px;border-radius:6px;background:#eee;border:1px solid #bbb;overflow:hidden}.shp .hv-track i{display:block;height:100%;background:#555}
.shp .hv-map{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:12px;align-items:center}.shp .hv-fig{width:100%;height:auto}
.shp .hv-z{fill:#fff;stroke:#999;stroke-width:1.5}.shp .hv-z.on{fill:#C2410C;stroke:#7c2d12}.shp .pf-fl{fill:#444;font-size:11px}
.shp .hv-rank{list-style:none;margin:0;padding:0;display:grid;gap:6px;font-size:13px}.shp .hv-rank li{display:flex;justify-content:space-between;gap:8px;border-bottom:1px solid #ddd;padding-bottom:4px}
.shp .foot{margin:14px 0 0;color:#555;font-size:12px}`;
async function vizPic() {
  const html = viz(hxRange); if (!html) return;
  const from = isoOff(-hxRange + 1);
  const inner = `<div class="shp"><h1>Symptom summary at a glance</h1><p class="sub">${esc(fmt(from))} to ${esc(fmt(today()))} (${hxRange} days). Self-reported in the Spare Brain app.</p>${html}<p class="foot">Self-reported, not a diagnosis. The full text summary can be copied or printed from the app.</p></div>`;
  // measure in a clean frame that has only the picture's styles, so the size matches what gets drawn
  const fr = document.createElement("iframe"); fr.setAttribute("aria-hidden", "true"); fr.tabIndex = -1;
  fr.style.cssText = `position:fixed;left:-${PIC_W + 200}px;top:0;width:${PIC_W}px;height:400px;border:0;visibility:hidden`;
  document.body.appendChild(fr);
  try {
    const d = fr.contentDocument; d.open(); d.write(`<!doctype html><html><head><style>html,body{margin:0;background:#fff}${PIC_CSS}</style></head><body>${inner}</body></html>`); d.close();
    const el = d.querySelector(".shp"), Hh = Math.ceil(el.getBoundingClientRect().height);
    const xml = new XMLSerializer().serializeToString(el), css = new XMLSerializer().serializeToString(Object.assign(d.createElement("style"), { textContent: PIC_CSS }));
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${PIC_W}" height="${Hh}"><foreignObject x="0" y="0" width="${PIC_W}" height="${Hh}"><div xmlns="http://www.w3.org/1999/xhtml">${css}${xml}</div></foreignObject></svg>`;
    const img = new Image(); img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); await img.decode();
    const k = 2, c = document.createElement("canvas"); c.width = PIC_W * k; c.height = Hh * k;
    const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.scale(k, k); g.drawImage(img, 0, 0);
    const blob = await new Promise((ok, no) => c.toBlob((b) => b ? ok(b) : no(new Error("blob")), "image/png"));
    const file = new File([blob], `symptom-summary-${today()}.png`, { type: "image/png" });
    if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], title: "Symptom summary at a glance" }); } catch (e) { if (e?.name !== "AbortError") throw e; } }
    else { const u = URL.createObjectURL(blob), a = Object.assign(document.createElement("a"), { href: u, download: file.name }); document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); toast("Picture saved to your downloads."); }
  } finally { fr.remove(); }
}

// ---- heat (opt-in, Open-Meteo) ----
const wx = () => S().wx || null; // {on, name, lat, lon, day, max, hrs:[...], got}
function wxToday() { const w = wx(); return w && w.on && w.day === today() && w.max != null ? w : null; }
async function wxFetch(force) {
  const w = wx(); if (!w || !w.on || !w.lat || !navigator.onLine) return;
  if (!force && w.day === today() && Date.now() - (w.got || 0) < 3 * 3600e3) return;
  try {
    const u = `https://api.open-meteo.com/v1/forecast?latitude=${w.lat}&longitude=${w.lon}&daily=apparent_temperature_max&hourly=apparent_temperature&temperature_unit=fahrenheit&timezone=auto&forecast_days=1`;
    const r = await fetch(u); if (!r.ok) return; const j = await r.json();
    w.day = (j.daily?.time || [])[0] || today(); w.max = Math.round(j.daily.apparent_temperature_max[0]); w.hrs = (j.hourly?.apparent_temperature || []).map((x) => Math.round(x)); w.got = Date.now(); save();
    if (["brief", "more", "fit", "hx"].includes(document.body.dataset.view)) render();
  } catch (_) {}
}
function hr12(h) { return h === 0 ? "midnight" : h === 12 ? "noon" : h < 12 ? `${h} AM` : `${h - 12} PM`; }
function heatCard() {
  const w = wxToday(); if (!w || w.max < 88) return "";
  const hrs = w.hrs || [], now = new Date().getHours(), top = Math.max(...hrs.slice(7, 21)), hot = []; for (let h = 7; h <= 21; h++) if (hrs[h] >= top - 2) hot.push(h);
  const peakT = hot.length ? (hot.length > 1 ? `, hottest ${hr12(hot[0])} to ${hr12(hot[hot.length - 1] + 1)}` : ` around ${hr12(hot[0])}`) : "";
  const cool = []; for (let h = Math.max(6, now); h <= 21; h++) if (hrs[h] != null && hrs[h] < 85) cool.push(h);
  const am = cool.filter((h) => h < 12), pm = cool.filter((h) => h >= 17);
  const win = am.length ? `Cooler until about ${hr12(am[am.length - 1] + 1)}.` : pm.length ? `Cools off after about ${hr12(pm[0])}.` : "No cool window today.";
  const lvl = w.max >= 103 ? ["Dangerous heat", "Stay in the cool if you can."] : w.max >= 95 ? ["Hot day", "Errands and moving early or late."] : ["Warm day", "Heat can bring MS symptoms up."];
  return `<section class="also hx-heat ${w.max >= 103 ? "hot" : ""}"><h2>${lvl[0]}: feels like ${esc(w.max)}°F${peakT}</h2><p>${lvl[1]} ${win} Cold water, fan, cooling towel. If symptoms flare from heat, cool down; they usually ease once you do.</p></section>`;
}
function heatLine() { const w = wxToday(); return w && w.max >= 88 ? `It feels like ${esc(w.max)}°F today in ${w.name}.` : ""; }

// ---- view ----
let hxRange = 90, wxRes = null;
function grid() {
  const D = Object.fromEntries(days(isoOff(-41)).map((d) => [d.d, d])), t0 = new Date(today() + "T12:00"), dow = (t0.getDay() + 6) % 7, cells = [];
  for (let i = dow + 28; i >= -(6 - dow); i--) { const d = isoOff(-i), x = D[d], fut = i < 0;
    cells.push(`<i class="${fut ? "fut" : x?.body ? "b" + x.body : ""}${d === today() ? " now" : ""}" title="${esc(fmt(d))}${x?.body ? ": " + BODYW[x.body] : ""}${x?.pain != null ? ", pain " + esc(x.pain) : ""}">${+d.slice(8)}</i>`); }
  return `<div class="fx-calg hx-g" aria-label="Body by day, last 5 weeks"><b>M</b><b>T</b><b>W</b><b>T</b><b>F</b><b>S</b><b>S</b>${cells.join("")}</div><p class="muted sm hx-key"><span class="hx-k b1"></span> OK <span class="hx-k b2"></span> some symptoms <span class="hx-k b3"></span> bad day</p>`;
}

// ---- v329: Health and Exercise reports. Glance, Understand, Evidence, built on the shared report pieces (report.js).
// Unknown stays unknown: a day with no record is a gap, never zero, never "inactive", never "fine". Comparisons give both
// counts and what they're out of, and never say why. No scores, no targets. Relationship journal data is never read here.
let rpTab = "hx", rpR = 30, xMode = "brief", xScope = "range", xInc = { hx: true, fx: true }; const rpPk = new Set();
const RPN = [[14, "2 weeks"], [30, "30 days"], [90, "3 months"], [180, "6 months"], [365, "1 year"]];
const dList = (n, endOff = 0) => { const r = []; for (let i = n - 1 + endOff; i >= endOff; i--) r.push(isoOff(-i)); return r; };
const pl = (n, w, ws) => `${n} ${n === 1 ? w : ws || w + "s"}`;
const avg = (a) => a.reduce((x, y) => x + y, 0) / a.length, f1 = (v) => (Math.round(v * 10) / 10).toFixed(1);
const rq = () => { const q = S().rpq; return q && typeof q === "object" ? q : (S().rpq = {}); };
const qOf = (k) => typeof rq()[k] === "string" ? rq()[k] : "";
const TTN = { body: "Body tired", brain: "Brain tired", sleepy: "Sleepy", drained: "Drained by people or noise", wired: "Wired but tired", nowhere: "Out of nowhere, rest doesn't fix it" };
function hDays(Ds) { const set = new Set(Ds), m = {}; days(Ds[0]).forEach((d) => { if (set.has(d.d)) m[d.d] = d; }); return m; }
function hLine(d) {
  return [d.body ? `body ${BODYW[d.body].toLowerCase()}` : "", d.pain != null ? `pain ${esc(d.pain)} of 10 (worst of the day)` : "", d.fuel ? `energy ${FUELW[d.fuel].toLowerCase()}` : "",
    d.sleep ? `sleep ${SLEEPW[d.sleep].toLowerCase()}${d.s5 ? ` (${d.s5} of 5)` : ""}` : "", d.sl ? `slept ${d.sl.map((x) => H.durTxt(x)).join(" and ").replace(/^no sleep$/, "none")} (my estimate)` : "", d.nl ? `nap ${d.nl.map((x) => H.durTxt(x)).join(" and ")} (my estimate)` : "", d.tt && d.tt.size ? `tired: ${[...d.tt].map((t) => (TTN[t] || t).toLowerCase()).join(", ")}` : "",
    d.head && d.head.size ? `feeling: ${[...d.head].map((h) => HEADW[h] || h).join(", ")}` : "", d.crash ? `energy crash logged ${pl(d.crash, "time")}` : "", d.feels != null ? `felt like ${d.feels}°F` : ""].filter(Boolean).join("; ");
}
const exN = (id) => (H.exName?.(id) || String(id || "exercise"));
function fDays(Ds) {
  const set = new Set(Ds), m = {}, g = (d) => (m[d] ||= { d, sets: [], rt: [], plan: [], tap: 0, chk: [] }), f = S().fit || {};
  (Array.isArray(f.log) ? f.log : []).forEach((l) => { if (!l || !set.has(l.d)) return; if (typeof l.ex === "string" && l.ex.startsWith("day:")) g(l.d).rt.push({ k: l.ex.slice(4), short: !!l.short, x: H.fxSes?.(l.ss) }); else g(l.d).sets.push(l); });
  planHist().forEach((h) => { if (set.has(h.d)) g(h.d).plan.push(h); });
  (Array.isArray(f.ses) ? f.ses : []).forEach((x) => { if (x && x.end === "said" && set.has(x.d)) g(x.d).said = 1; });
  (Array.isArray(f.checks) ? f.checks : []).forEach((c) => { if (c && set.has(c.d) && c.a) g(c.d).chk.push(c); });
  (Array.isArray(S().trk?.log) ? S().trk.log : []).forEach((e) => { if (e && e.k === "move" && !e.auto && !e.fx && set.has(e.d)) g(e.d).tap++; });
  const mv = S().mv?.d && typeof S().mv.d === "object" ? S().mv.d : {};
  Ds.forEach((d) => { const r = mv[d]; if (r && (r.n != null || r.w || r.su || r.am)) g(d).mv = r; });
  return m;
}
const nRec = (x) => x.sets.length + x.rt.length + x.plan.length + x.tap;
const stp = (r) => r ? (r.n != null ? +r.n : (+r.w || 0)) : 0;
function setTxt(l) { return `${exN(l.ex)}${l.set ? `, set ${l.set}` : ""}: ${l.secs != null ? `${l.secs} sec` : l.reps != null ? pl(+l.reps, "rep") : "done"}${l.wt ? `, ${l.wt} lb` : ""}${H.fxVer?.(l) ? `, ${H.fxVer(l)}` : ""}`; }
function amtTxt(x) { if (!x || !Array.isArray(x.did)) return "amount not recorded"; const act = x.act && typeof x.act === "object" ? Object.entries(x.act) : []; return `${x.did.length} of ${x.s?.length || 0} ${x.k === "opt" ? "movements" : "steps"} done${x.st?.length ? `, ${x.st.length} partly` : ""}${x.sk?.length ? `, ${x.sk.length} skipped` : ""}${x.end === "stop" ? (x.auto ? ", not finished" : ", stopped early") : ""}${act.length ? ` (amounts entered: ${act.map(([k, v]) => `${H.exName?.(k) || k} ${v?.[0]} x ${v?.[1]}`).join(", ")})` : ""}`; }
function fLine(x) {
  const by = {}; x.sets.forEach((l) => { const k = exN(l.ex); (by[k] ||= []).push(l.secs != null ? `${l.secs} sec` : l.reps != null ? `${l.reps}` : "done"); });
  return [...x.rt.map((r) => `${r.k === "am" ? "morning" : r.k === "pm" ? "night" : r.k === "opt" ? "optional workout" : r.k}${r.k === "opt" ? "" : " stretch"}${r.short ? " (short version)" : ""}, ${amtTxt(r.x)}`), ...x.plan.map((h) => `starter plan session ${+h.n + 1}, ${h.of ? `${h.moves} of ${h.of} movements done${h.end === "full" ? "" : ", stopped early"}` : +h.moves ? pl(+h.moves, "move") : "amount not recorded"}`), x.said ? "starter plan checked off on the List, movements not recorded" : "",
    ...Object.entries(by).map(([k, v]) => `${k} ${pl(v.length, "set")} (${v.join(", ")}${x.sets.find((l) => exN(l.ex) === k && l.reps != null) ? " reps" : ""})`), x.tap ? `Move tapped ${pl(x.tap, "time")}` : "",
    x.mv ? [stp(x.mv) ? `${stp(x.mv).toLocaleString()} steps${x.mv.n != null ? " (typed in)" : " (counted in walk mode)"}` : "", x.mv.su ? `stood up ${pl(+x.mv.su, "time")}` : "", x.mv.am ? `${x.mv.am} active minutes` : ""].filter(Boolean).join(", ") : "",
    ...x.chk.map((c) => `fitness check: ${chk(c) || "started, no results saved"}`)].filter(Boolean).join("; ");
}
function cmpRow(lab, a, b, fmtv) { return `<tr><th scope="row">${esc(lab)}</th><td>${a}</td><td>${b}</td></tr>`; }
function rangeCtl() { return `<div class="chips rp-rng" role="radiogroup" aria-label="How far back">${RPN.map(([v, l]) => `<button type="button" role="radio" aria-checked="${rpR === v}" data-rpr="${v}">${l}</button>`).join("")}</div>`; }
function qBox(k, ph) { const v = qOf(k); return `<details class="fold"${v ? "" : ""}><summary>${v ? "Change your question or goal" : "Add your own question or goal (optional)"}</summary><label class="fld"><span>What do you want this report to help with?</span><input id="rp-q" maxlength="140" value="${esc(v)}" placeholder="${esc(ph)}"></label><div class="cta-row"><button type="button" class="btn ghost sm" data-rpq="${k}">Save</button></div><p class="muted sm">Kept on this phone. Shown on this report and in the full records. It doesn't change any numbers.</p></details>`; }
const jump = `<nav class="rp-jump" aria-label="Report sections"><button type="button" class="btn ghost sm" data-rpj="und">Understand: details</button><button type="button" class="btn ghost sm" data-rpj="evi">Evidence: records</button><button type="button" class="btn ghost sm" data-rpj="exp">Summary or full records</button></nav>`;
function pickRow(d, body) { return `<li><input type="checkbox" data-rppk="${esc(d)}" aria-label="Pick ${esc(fmt(d))} for full records"${rpPk.has(d) ? " checked" : ""}><div class="rp-dd"><b>${esc(fmt(d))}</b><br>${body}</div></li>`; }
function evList(Ds, m, line) {
  const out = [], R = [...Ds].reverse(); let gap = [];
  const flush = () => { if (gap.length) { out.push(`<li class="rp-none">${esc(gap.length === 1 ? fmt(gap[0]) : `${fmt(gap[gap.length - 1])} to ${fmt(gap[0])}`)}: no record${gap.length > 1 ? ` (${gap.length} days)` : ""}. Unknown, not zero.</li>`); gap = []; } };
  R.forEach((d) => { if (m[d]) { flush(); out.push(pickRow(d, esc(line(m[d])) + (m[d].notes?.length ? `<br><span class="sm">Notes: ${esc(m[d].notes.join("; "))}</span>` : ""))); } else gap.push(d); }); flush();
  return `<ul class="rp-days">${out.join("")}</ul>`;
}
function hxGlance(Ds, m) {
  const R = Object.values(m), n = R.length, P = R.filter((d) => d.pain != null), Bd = R.filter((d) => d.body), F = R.filter((d) => d.fuel);
  const pv = {}; P.forEach((d) => pv[d.d] = d.pain); const bv = {}; Bd.forEach((d) => bv[d.d] = d.body);
  const chart = !n ? "" : P.length ? RP.series({ days: Ds, val: pv, max: 10, label: "Pain, worst of each day, 0 to 10", agg: "max" }) : Bd.length ? RP.series({ days: Ds, val: bv, max: 3, label: "Body answer by day: 1 OK, 2 some symptoms, 3 bad day", agg: "max", bar: true }) : "";
  const facts = !n ? [] : [P.length ? `Pain rated on ${P.length} of ${Ds.length} days: average ${f1(avg(P.map((d) => d.pain)))} of 10, highest ${Math.max(...P.map((d) => d.pain))}.` : "Pain wasn't rated in this range.",
    Bd.length ? `Bad body days: ${Bd.filter((d) => d.body === 3).length} of the ${pl(Bd.length, "day")} with a body answer.` : "No body answers in this range.",
    F.length ? `Low energy: ${F.filter((d) => d.fuel === 1).length} of the ${pl(F.length, "day")} with an energy answer.` : "No energy answers in this range."];
  return RP.glance({ head: n ? `Health, last ${RPN.find((r) => r[0] === rpR)[1]}` : "No health records in this range yet", chart, facts, q: qOf("hx"),
    cov: `Records on ${n} of ${Ds.length} days (${fmt(Ds[0])} to ${fmt(Ds[Ds.length - 1])}). ${Ds.length - n ? `${pl(Ds.length - n, "day")} with no record: unknown, not fine and not zero.` : "Every day has a record."}` });
}
function hxUnd(Ds, m) {
  const R = Object.values(m), n = R.length; if (!n) return `<p class="muted sm">Nothing recorded in this range.</p>`;
  const Bd = R.filter((d) => d.body), F = R.filter((d) => d.fuel), Sl = R.filter((d) => d.sleep), P = R.filter((d) => d.pain != null);
  const fv = {}; F.forEach((d) => fv[d.d] = d.fuel); const sv = {}; R.filter((d) => d.s5).forEach((d) => sv[d.d] = d.s5);
  const heads = {}; R.forEach((d) => d.head.forEach((h) => { if (h !== "fine") heads[h] = (heads[h] || 0) + 1; }));
  const prev = hDays(dList(rpR, rpR)), PR = Object.values(prev);
  const cm = (lab, cur, pre, ok) => cmpRow(lab, cur, ok ? pre : `<span class="muted">Too few records to compare</span>`);
  const bP = PR.filter((d) => d.body), fP = PR.filter((d) => d.fuel), pP = PR.filter((d) => d.pain != null);
  const pct = (a, b) => b ? ` (${Math.round(a / b * 100)}%)` : "";
  return `<h3>Body</h3>${RP.bars([["Bad day", Bd.filter((d) => d.body === 3).length], ["Some symptoms", Bd.filter((d) => d.body === 2).length], ["OK", Bd.filter((d) => d.body === 1).length]], Bd.length, "days")}<p class="muted sm">Out of ${pl(Bd.length, "day")} with a body answer.</p><p class="muted sm">No body answer on ${Ds.length - Bd.length} of ${Ds.length} days. Those are left out, not counted as OK.</p>
    <h3>Pain</h3>${P.length ? `<p class="sm">Rated on ${P.length} of ${Ds.length} days. Average ${f1(avg(P.map((d) => d.pain)))}, lowest ${Math.min(...P.map((d) => d.pain))}, highest ${Math.max(...P.map((d) => d.pain))}, on a 0 to 10 scale (worst of each day).</p>` : `<p class="muted sm">Not rated in this range.</p>`}
    <h3>Energy</h3>${F.length ? RP.series({ days: Ds, val: fv, max: 3, label: "Energy answer by day: 1 low, 2 some, 3 good", agg: "avg", aggW: "average", bar: true }) + RP.bars([["Low", F.filter((d) => d.fuel === 1).length], ["Some", F.filter((d) => d.fuel === 2).length], ["Good", F.filter((d) => d.fuel === 3).length]], F.length, "days") + `<p class="muted sm">Out of ${pl(F.length, "day")} with an energy answer.</p>` : `<p class="muted sm">No energy answers in this range.</p>`}
    ${(() => { const T = ttCount(R); return T.length ? `<h4>Kind of tired</h4>${RP.bars(T.map(([k, c]) => [TTN[k] || k, c]), F.filter((d) => d.fuel === 1).length || n, "days")}<p class="muted sm">Out of ${F.filter((d) => d.fuel === 1).length ? pl(F.filter((d) => d.fuel === 1).length, "low-energy day") : pl(n, "day") + " with a record"}.</p><p class="muted sm">One day can have more than one kind.</p>` : ""; })()}
    <h3>Sleep</h3>${Sl.length ? (Object.keys(sv).length ? RP.series({ days: Ds, val: sv, max: 5, label: "Sleep rating by day, 1 to 5 (quick log)", agg: "avg", aggW: "average" }) : "") + RP.bars([["Bad", Sl.filter((d) => d.sleep === 1).length], ["OK", Sl.filter((d) => d.sleep === 2).length], ["Good", Sl.filter((d) => d.sleep === 3).length]], Sl.length, "nights") + `<p class="muted sm">Out of ${pl(Sl.length, "night")} with a sleep answer. Quick-log 1 to 5 ratings are grouped as 1-2 bad, 3 OK, 4-5 good.</p>` : `<p class="muted sm">No sleep ratings in this range.</p>`}${(() => { const E = R.filter((d) => d.sl).map((d) => d.sl.reduce((a, x) => a + x, 0)); return E.length ? `<p class="sm">How long, by your own estimate (not measured), on ${E.length} of ${Ds.length} days: ${H.durTxt(Math.round(avg(E)))} on average, from ${H.durTxt(Math.min(...E)).replace("about ", "")} to ${H.durTxt(Math.max(...E)).replace("about ", "")}. Naps aren't counted here.</p>` : ""; })()}
    ${Object.keys(heads).length ? `<h3>Feelings named in check-ins</h3>${RP.bars(Object.entries(heads).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([h, c]) => [HEADW[h] || h, c]), n, "days")}<p class="muted sm">Out of ${pl(n, "day")} with a record.</p>` : ""}
    <h3>Compared with the ${RPN.find((r) => r[0] === rpR)[1]} before</h3><table class="rp-cmp"><thead><tr><th scope="col">Measure</th><th scope="col">This range</th><th scope="col">Before</th></tr></thead><tbody>
      ${cm("Bad body days", `${Bd.filter((d) => d.body === 3).length} of ${Bd.length}${pct(Bd.filter((d) => d.body === 3).length, Bd.length)}`, `${bP.filter((d) => d.body === 3).length} of ${bP.length}${pct(bP.filter((d) => d.body === 3).length, bP.length)}`, Bd.length >= 7 && bP.length >= 7)}
      ${cm("Low-energy days", `${F.filter((d) => d.fuel === 1).length} of ${F.length}${pct(F.filter((d) => d.fuel === 1).length, F.length)}`, `${fP.filter((d) => d.fuel === 1).length} of ${fP.length}${pct(fP.filter((d) => d.fuel === 1).length, fP.length)}`, F.length >= 7 && fP.length >= 7)}
      ${cm("Average pain (0-10)", P.length ? `${f1(avg(P.map((d) => d.pain)))} over ${pl(P.length, "day")}` : "not rated", pP.length ? `${f1(avg(pP.map((d) => d.pain)))} over ${pl(pP.length, "day")}` : "", P.length >= 7 && pP.length >= 7)}
      ${cmpRow("Days with a record", `${n} of ${Ds.length}`, `${PR.length} of ${rpR}`)}</tbody></table>
    <p class="muted sm">Shown only when both ranges have at least 7 days with that answer. A difference doesn't show why it happened, and fewer records can change these numbers.</p>
    <h3>Patterns</h3>${(() => { const pa = patterns(days()); return pa.length ? `<ul class="hx-pat">${pa.map((p) => `<li>${esc(p)}</li>`).join("")}</ul><p class="muted fine">From all your check-ins and quick logs. Things that showed up together, not proof that one causes the other.</p>` : (() => { const ea = patterns(days(), true); return ea.length ? `<p class="eyebrow">Early look</p><ul class="hx-pat">${ea.map((p) => `<li>${esc(p)}</li>`).join("")}</ul><p class="muted fine">Based on only a few check-ins, so these could flip. Left out of the summary until there's more data. Showing up together is not proof of a cause.</p>` : `<p class="muted sm">Nothing big enough to show yet. These need about two weeks of check-ins with sleep or heat info.</p>`; })(); })()}
    <h3>Body by day, last 5 weeks</h3>${grid()}`;
}
function fxGlance(Ds, m) {
  const R = Object.values(m), n = R.length, rv = {}; R.forEach((x) => { const k = nRec(x); if (k) rv[x.d] = k; });
  const St = R.filter((x) => stp(x.mv) > 0), C = R.flatMap((x) => x.chk);
  const recD = Object.keys(rv).length;
  const chart = recD ? RP.series({ days: Ds, val: rv, label: "Exercise records per day: sets, stretch routines, plan sessions and Move taps", agg: "sum", aggW: "total", bar: true })
    : St.length ? RP.series({ days: Ds, val: Object.fromEntries(St.map((x) => [x.d, stp(x.mv)])), label: "Steps per day", unit: " steps", agg: "avg", aggW: "average", bar: true }) : "";
  const facts = !n ? [] : [recD ? `Exercise recorded on ${recD} of ${Ds.length} days: ${pl(R.reduce((a, x) => a + x.sets.length, 0), "set")}, ${pl(R.reduce((a, x) => a + x.rt.length, 0), "routine")}, ${pl(R.reduce((a, x) => a + x.plan.length, 0), "plan session")}.` : "No exercise records in this range.",
    St.length ? `Steps on ${St.length} of ${Ds.length} days: average ${Math.round(avg(St.map((x) => stp(x.mv)))).toLocaleString()} on days with a count.` : "No step counts in this range.",
    C.length ? `Fitness check on ${fmt(C[C.length - 1].d)}. Results are under Understand.` : "No fitness check in this range."];
  return RP.glance({ head: n ? `Exercise, last ${RPN.find((r) => r[0] === rpR)[1]}` : "No exercise records in this range yet", chart, facts, q: qOf("fx"),
    cov: `Something recorded on ${n} of ${Ds.length} days (${fmt(Ds[0])} to ${fmt(Ds[Ds.length - 1])}). ${Ds.length - n ? `${pl(Ds.length - n, "day")} with nothing recorded: unknown, not inactive.` : "Every day has a record."}` });
}
function fxUnd(Ds, m) {
  const R = Object.values(m), n = R.length; if (!n) return `<p class="muted sm">Nothing recorded in this range.</p>`;
  const kinds = [["Single exercises", R.filter((x) => x.sets.length).length], ["Stretch routines", R.filter((x) => x.rt.some((q) => q.k !== "opt")).length], ["Optional workout", R.filter((x) => x.rt.some((q) => q.k === "opt")).length], ["Starter plan sessions", R.filter((x) => x.plan.length).length], ["Move taps", R.filter((x) => x.tap).length], ["Steps, stand-ups or active minutes", R.filter((x) => x.mv).length], ["Fitness check", R.filter((x) => x.chk.length).length]].filter((k) => k[1]);
  const ex = {}; R.forEach((x) => x.sets.forEach((l) => { const k = exN(l.ex), e = (ex[k] ||= { s: 0, r: 0, t: 0, d: new Set(), w: 0 }); e.s++; e.d.add(x.d); if (l.reps != null) e.r += +l.reps || 0; if (l.secs != null) e.t += +l.secs || 0; if (l.wt) e.w = Math.max(e.w, +l.wt); }));
  const St = R.filter((x) => stp(x.mv) > 0).map((x) => stp(x.mv)), SU = R.filter((x) => x.mv?.su), AM = R.filter((x) => x.mv?.am);
  const C = R.flatMap((x) => x.chk), prev = fDays(dList(rpR, rpR)), pn = Object.values(prev).filter((x) => nRec(x)).length, cn = R.filter((x) => nRec(x)).length;
  return `<h3>Kinds of activity</h3>${RP.bars(kinds, n, "days")}<p class="muted sm">Out of ${pl(n, "day")} with a record. One day can have several kinds, so these don't add up to ${n}.</p>
    ${Object.keys(ex).length ? `<h3>Exercises logged</h3><table class="rp-cmp"><thead><tr><th scope="col">Exercise</th><th scope="col">Sets</th><th scope="col">Totals</th></tr></thead><tbody>${Object.entries(ex).sort((a, b) => b[1].s - a[1].s).map(([k, e]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(e.s)} on ${pl(e.d.size, "day")}</td><td>${[e.r ? pl(e.r, "rep") : "", e.t ? `${esc(e.t)} sec held` : "", e.w ? `up to ${esc(e.w)} lb` : ""].filter(Boolean).join(", ") || "done"}</td></tr>`).join("")}</tbody></table>` : ""}
    ${(() => { const q = H.fxRec?.(Ds); return q ? `<h3>Recovery after ${q.mix ? "exercise" : "workouts"}</h3><ul>${q.counts.map((c) => `<li>${esc(c)}</li>`).join("")}</ul><details class="fold"><summary>Each ${q.mix ? "session" : "workout"} and what followed</summary><ul>${q.rows.map((c) => `<li>${esc(c)}</li>`).join("")}</ul></details><p class="muted sm">${esc(q.note)}</p>` : ""; })()}
    <h3>Steps and moving around</h3>${St.length ? `<p class="sm">Steps on ${St.length} of ${Ds.length} days: average ${Math.round(avg(St)).toLocaleString()}, lowest ${Math.min(...St).toLocaleString()}, highest ${Math.max(...St).toLocaleString()} on days with a count.</p>${RP.series({ days: Ds, val: Object.fromEntries(R.filter((x) => stp(x.mv) > 0).map((x) => [x.d, stp(x.mv)])), label: "Steps per day", unit: " steps", agg: "avg", aggW: "average", bar: true })}` : `<p class="muted sm">No step counts in this range.</p>`}
    ${SU.length ? `<p class="sm">Stand-ups on ${SU.length} days, ${SU.reduce((a, x) => a + (+x.mv.su || 0), 0)} in all.</p>` : ""}${AM.length ? `<p class="sm">Active minutes on ${AM.length} days, ${AM.reduce((a, x) => a + (+x.mv.am || 0), 0)} in all.</p>` : ""}
    <p class="muted sm">Steps are typed in from the phone or counted in walk mode. Phones often undercount slow or cane-assisted steps.</p>
    <h3>Fitness checks</h3>${C.length ? `<ul>${C.map((c) => `<li><b>${esc(fmt(c.d))}:</b> ${esc(chk(c) || "started, no results saved")}</li>`).join("")}</ul>${C.length > 1 ? `<p class="muted sm">Side by side as recorded. Tests skipped on one day are left out, not counted as zero.</p>` : ""}` : `<p class="muted sm">No fitness check in this range.</p>`}
    <h3>Compared with the ${RPN.find((r) => r[0] === rpR)[1]} before</h3><table class="rp-cmp"><thead><tr><th scope="col">Measure</th><th scope="col">This range</th><th scope="col">Before</th></tr></thead><tbody>${cmpRow("Days with exercise recorded", `${cn} of ${Ds.length}`, `${pn} of ${rpR}`)}</tbody></table>
    <p class="muted sm">This counts what was recorded, and recording habits change too. There's no target here.</p>`;
}
// Full records: every recorded day in the range (or only the days picked under Evidence), health and exercise, with the person's choices.
function fullTxt() {
  const from = isoOff(-hxRange + 1), Ds = xScope === "pick" && rpPk.size ? [...rpPk].sort() : dList(hxRange), mh = hDays(Ds), mf = fDays(Ds);
  const head = [`Full records, ${xCover()}`, ...(xPick() ? [`Medicine, pain, one-tap log and doctor-chart lists below cover the whole range, ${fmt(from)} to ${fmt(today())}, not just the picked days.`] : []), "Self-reported in the Spare Brain app. Days with no record are left out and are unknown, not zero or fine."];
  const L = [...head, ...(H.medLines?.(from) || [])];
  if (qOf("hx") && xInc.hx) L.push(`My health question or goal: ${qOf("hx")}`); if (qOf("fx") && xInc.fx) L.push(`My exercise question or goal: ${qOf("fx")}`);
  if (xInc.hx) { const ks = Ds.filter((d) => mh[d]); L.push("", `HEALTH (${ks.length} of ${Ds.length} days with a record)`, ...ks.map((d) => `${fmt(d)}: ${hLine(mh[d]) || "check-in with no ratings"}${mh[d].notes.length ? `\n   Notes: ${mh[d].notes.join("; ")}` : ""}`), ...(H.painLines?.(from) || []), ...(H.trkLines?.(from) || []), ...(H.dcLines?.(from) || [])); }
  if (xInc.fx) { const ks = Ds.filter((d) => mf[d]); L.push("", `EXERCISE (${ks.length} of ${Ds.length} days with a record)`, ...ks.map((d) => `${fmt(d)}: ${fLine(mf[d])}`), ...mfSets(Ds, mf), ...(() => { const q = H.fxRec?.(Ds); return q ? ["", `Recovery after ${q.mix ? "exercise" : "workouts"}, from my own answers:`, ...q.counts, ...q.rows.map((x) => `   ${x}`), q.note] : []; })()); }
  if (!xInc.hx && !xInc.fx) L.push("", "Nothing picked to include.");
  return L.filter((x, i) => x !== "" || (L[i - 1] !== "" && i)).join("\n");
}
function mfSets(Ds, mf) { const S2 = Ds.flatMap((d) => (mf[d]?.sets || []).map((l) => `   ${fmt(d)} ${l.t ? new Date(l.t).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }) : ""}: ${setTxt(l)}`)); return S2.length ? ["", "Every set, as logged:", ...S2] : []; }
const xText = () => xMode === "full" ? fullTxt() : summary(hxRange);
/* v329: the export says which dates it covers, since its range is separate from the report range */
function xPick() { return xMode === "full" && xScope === "pick" && rpPk.size > 0; }
function xCover() { const Ds = [...rpPk].sort(); return xPick() ? `${pl(Ds.length, "picked day")} only: ${Ds.map(fmt).join(", ")}. Other days are left out.` : `${fmt(isoOff(-hxRange + 1))} to ${fmt(today())} (${hxRange} days).`; }
function rpView() {
  const Ds = dList(rpR), hx_ = rpTab === "hx", m = hx_ ? hDays(Ds) : fDays(Ds);
  return `<div class="chips" role="radiogroup" aria-label="Which report">${[["hx", "Health"], ["fx", "Exercise"]].map(([k, l]) => `<button type="button" role="radio" aria-checked="${rpTab === k}" data-rpt="${k}">${l}</button>`).join("")}</div>
    ${rangeCtl()}${hx_ ? hxGlance(Ds, m) : fxGlance(Ds, m)}${qBox(rpTab, hx_ ? "For example: is pain worse after bad sleep?" : "For example: am I keeping up the morning stretch?")}${jump}
    ${RP.block("rp-und", hx_ ? "Understand: health details" : "Understand: exercise details", hx_ ? hxUnd(Ds, m) : fxUnd(Ds, m), false)}
    ${RP.block("rp-evi", hx_ ? "Evidence: every health record" : "Evidence: every exercise record", `<p class="muted sm">Newest first. Tick days to put only those in the full records below.</p>${evList(Ds, m, hx_ ? hLine : fLine)}<div class="cta-row"><button type="button" class="btn ghost sm" data-rppkgo><span data-rppkn>Full records for picked days (${rpPk.size})</span></button>${rpPk.size ? `<button type="button" class="btn ghost sm" data-rppkclr>Clear picks</button>` : ""}</div>`, false)}`;
}
function expView() {
  return `<div class="chips" role="radiogroup" aria-label="What to make">${[["brief", "Short summary"], ["full", "Full records"]].map(([k, l]) => `<button type="button" role="radio" aria-checked="${xMode === k}" data-xm="${k}">${l}</button>`).join("")}</div>
    <p class="muted sm">${xMode === "brief" ? "A one-page summary for a visit: counts, averages, patterns and your questions." : "Every recorded day, line by line, with notes and every exercise set. Nothing is sent. You choose to copy, share or print."}</p>
    ${xMode === "full" ? `<fieldset class="rl-fs"><legend>Include</legend><label class="rl-ck"><input type="checkbox" id="xi-hx"${xInc.hx ? " checked" : ""}> Health records</label><label class="rl-ck"><input type="checkbox" id="xi-fx"${xInc.fx ? " checked" : ""}> Exercise records</label>
      <div class="chips" role="radiogroup" aria-label="Which days">${[["range", "All days in the range"], ["pick", `Picked days only (${rpPk.size})`]].map(([k, l]) => `<button type="button" role="radio" aria-checked="${xScope === k}" data-xs="${k}"${k === "pick" && !rpPk.size ? " disabled" : ""}>${l}</button>`).join("")}</div>${!rpPk.size ? `<p class="muted sm">To pick days, tick them under Evidence above.</p>` : ""}</fieldset>` : ""}`;
}
function vHx() {
  const D = days(isoOff(-29)), all = days(), pats = patterns(all), early = pats.length ? [] : patterns(all, true), w = wx(), last = all.slice(-7).reverse();
  const P = D.filter((d) => d.pain != null).map((d) => d.pain);
  return `<section class="hx">
    <div class="g-toprow"><button class="btn ghost sm" id="hx-back" hidden>← Back</button></div>
    <p class="eyebrow">You</p><h1>How you've been</h1>
    <p class="muted">Every check-in is saved here, on this phone only. ${all.length ? "" : "Nothing yet. Do a check-in and it starts filling in."}</p>
    <section class="fx-sec hx-rep" id="hx-rep">${rpView()}</section>
    ${H.dcHist?.() || ""}
    <section class="fx-sec hx-doc" id="hx-doc"><h2>Summary or full records</h2><p class="muted sm">For a doctor visit or your own records. Pick what to make, check the preview, then copy, share or print it. Nothing leaves this phone unless you do.</p>
      ${expView()}
      <h3 id="hx-rh">How far back</h3><div class="chips" role="radiogroup" aria-labelledby="hx-rh">${[[30, "30 days"], [90, "3 months"], [180, "6 months"]].map(([v, l]) => `<button role="radio" aria-checked="${hxRange === v}" data-hxr="${v}">${l}</button>`).join("")}</div>
      <label class="fld"><span>Questions for the visit <em>(optional)</em></span><textarea id="hx-q" rows="3" placeholder="One per line">${esc(S().hxQ || "")}</textarea></label>
      ${H.pfPick?.(isoOff(-hxRange + 1)) || ""}
      ${viz(hxRange)}
      <h3>Preview</h3><p class="muted sm" id="hx-cover"><b>This preview covers:</b> ${esc(xCover())} Set by How far back in this section. The report above uses its own range (${rpR} days).</p><pre class="hx-sum" id="hx-sum" tabindex="0" aria-label="Preview of what will be copied, shared or printed">${esc(xText())}</pre>
      ${hxPics(hxRange)}
      <div class="cta-row"><button class="btn primary" id="hx-copy">Copy</button>${navigator.share ? `<button class="btn ghost" id="hx-share">Share</button>` : ""}<button class="btn ghost" id="hx-print">Print</button>${viz(hxRange) ? `<button class="btn ghost" id="hx-pic">${navigator.share ? "Share as picture" : "Save as picture"}</button>` : ""}</div></section>
    <section class="fx-sec"><h2>Heat warnings</h2>
      ${w && w.on ? `<p class="sm">On for <b>${esc(w.name)}</b>. ${wxToday() ? `Today feels like up to ${esc(w.max)}°F.` : "Checking the forecast when you're online."}</p><div class="cta-row"><button class="btn ghost sm" id="wx-off">Turn off</button><button class="btn ghost sm" id="wx-chg">Change town</button></div>`
      : `<p class="muted sm">Shows a warning on the Today tab when it will feel 88°F or hotter, plus the cooler hours of the day. Heat makes symptoms worse for many people, including people with MS. Off unless you turn it on. Turning it on sends only your town's location (latitude and longitude) to <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a>, a free weather service, a few times a day.</p>`}
      ${!w || !w.on || wxRes ? `<form class="wx-f" id="wx-f"><label class="fld"><span>Your town</span><input id="wx-q" autocomplete="off" placeholder="City or ZIP" value="${esc(w?.name?.split(",")[0] || "")}"></label><button class="btn primary" type="submit">Find</button></form>
      ${wxRes ? (wxRes.length ? `<div class="fx-tracks">${wxRes.map((r, i) => `<button class="fx-track" data-wxp="${i}"><b>${esc(r.name)}</b><span>${esc([r.admin1, r.country_code].filter(Boolean).join(", "))}</span></button>`).join("")}</div>` : `<p class="muted sm">No match. Try just the town name.</p>`) : ""}` : ""}
    </section>
  </section>`;
}
function bHx(m) {
  $("#hx-back", m).onclick = () => H.back();
  $$("[data-hxr]", m).forEach((b) => b.onclick = () => { hxRange = +b.dataset.hxr; render(); $(".hx-doc")?.scrollIntoView({ block: "start" }); });
  const q = $("#hx-q", m); if (q) q.oninput = () => { S().hxQ = q.value; save(); $("#hx-sum").textContent = xText(); };
  H.pfBind?.(m, () => { $("#hx-sum").textContent = xText(); });
  const txt = () => xText();
  rpBind(m);
  $("#hx-copy", m).onclick = async () => { try { await navigator.clipboard.writeText(txt()); toast("Copied. Paste it into a portal message or email."); } catch (_) { const r = document.createRange(); r.selectNodeContents($("#hx-sum")); getSelection().removeAllRanges(); getSelection().addRange(r); toast("Summary selected. Tap Copy in the menu that pops up."); } };
  const sh = $("#hx-share", m); if (sh) sh.onclick = async () => { try { await navigator.share({ title: xMode === "full" ? "Full records" : "Symptom summary", text: txt() }); } catch (_) {} };
  const pc = $("#hx-pic", m); if (pc) pc.onclick = async () => { if (pc.disabled) return; pc.disabled = true; try { await vizPic(); } catch (_) { toast("Couldn't make the picture here. Print works instead."); } pc.disabled = false; };
  $("#hx-print", m).onclick = () => { document.body.classList.add("print-hx"); setTimeout(() => { print(); document.body.classList.remove("print-hx"); }, 50); };
  const f = $("#wx-f", m); if (f) f.onsubmit = async (e) => { e.preventDefault(); const v = $("#wx-q", m).value.trim(); if (!v) return; if (!navigator.onLine) { toast("You're offline. Try again with a connection."); return; }
    try { const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(v)}&count=5&language=en&format=json`); const j = await r.json(); wxRes = (j.results || []).map((x) => ({ name: x.name, admin1: x.admin1, country_code: x.country_code, lat: +x.latitude.toFixed(2), lon: +x.longitude.toFixed(2) })); } catch (_) { wxRes = null; toast("Couldn't reach the weather service."); } render(); $(".wx-f")?.scrollIntoView({ block: "center" }); };
  $$("[data-wxp]", m).forEach((b) => b.onclick = () => { const r = wxRes[+b.dataset.wxp]; S().wx = { on: true, name: `${r.name}${r.admin1 ? ", " + r.admin1 : ""}`, lat: r.lat, lon: r.lon }; wxRes = null; save(); render(); toast(`Heat warnings on for ${r.name}.`); wxFetch(true); });
  const off = $("#wx-off", m); if (off) off.onclick = () => { const w = wx(); w.on = false; save(); render(); toast("Heat warnings off. Nothing gets sent."); };
  const chg = $("#wx-chg", m); if (chg) chg.onclick = () => { wxRes = []; render(); };
}
function rpBind(m) {
  const keep = (sel) => { const el = $(sel); if (el) el.scrollIntoView({ block: "start" }); };
  $$("[data-rpt]", m).forEach((b) => b.onclick = () => { rpTab = b.dataset.rpt; render(); keep("#hx-rep"); });
  $$("[data-rpr]", m).forEach((b) => b.onclick = () => { rpR = +b.dataset.rpr; render(); keep("#hx-rep"); });
  const qb = $("[data-rpq]", m); if (qb) qb.onclick = () => { const v = $("#rp-q", m).value.trim(); if (v) rq()[qb.dataset.rpq] = v; else delete rq()[qb.dataset.rpq]; save(); render(); keep("#hx-rep"); toast(v ? "Question or goal saved." : "Question or goal cleared."); };
  $$("[data-rpj]", m).forEach((b) => b.onclick = () => { const id = { und: "rp-und", evi: "rp-evi", exp: "hx-doc" }[b.dataset.rpj], el = $("#" + id); if (!el) return; if (el.tagName === "DETAILS") el.open = true; el.scrollIntoView({ block: "start" }); (el.querySelector("summary") || el.querySelector("h2"))?.focus?.(); });
  $$("[data-rppk]", m).forEach((c) => c.onchange = () => { c.checked ? rpPk.add(c.dataset.rppk) : rpPk.delete(c.dataset.rppk); $$("[data-rppkn]").forEach((x) => x.textContent = `Full records for picked days (${rpPk.size})`); const ps = $("#hx-sum"), pc2 = $("#hx-cover b"); if (ps) ps.textContent = xText(); if (pc2) pc2.nextSibling.textContent = ` ${xCover()} Set by How far back in this section. The report above uses its own range (${rpR} days).`; });
  const pg = $("[data-rppkgo]", m); if (pg) pg.onclick = () => { if (!rpPk.size) { toast("Tick one or more days first."); return; } xMode = "full"; xScope = "pick"; xInc[rpTab] = true; render(); keep("#hx-doc"); };
  const pc = $("[data-rppkclr]", m); if (pc) pc.onclick = () => { rpPk.clear(); if (xScope === "pick") xScope = "range"; render(); keep("#rp-evi"); const e = $("#rp-evi"); if (e) e.open = true; };
  $$("[data-xm]", m).forEach((b) => b.onclick = () => { xMode = b.dataset.xm; render(); keep("#hx-doc"); });
  $$("[data-xs]", m).forEach((b) => b.onclick = () => { if (b.disabled) return; xScope = b.dataset.xs; render(); keep("#hx-doc"); });
  ["hx", "fx"].forEach((k) => { const c = $("#xi-" + k, m); if (c) c.onchange = () => { xInc[k] = c.checked; $("#hx-sum").textContent = xText(); }; });
}
function tab(k) { if (k === "hx" || k === "fx") rpTab = k; }
function prompt() {
  const D = days(isoOff(-13)); if (!D.length) return "";
  const P = D.filter((d) => d.pain != null).map((d) => d.pain);
  return `\nLast 2 weeks: ${D.filter((d) => d.body === 3).length} bad body days, ${D.filter((d) => d.fuel === 1).length} low-energy days${P.length ? `, average pain ${(P.reduce((s, x) => s + x, 0) / P.length).toFixed(1)}/10` : ""}.${heatLine() ? " " + heatLine() : ""}`;
}
function card() { // small Today card
  const D = days(isoOff(-6)); if (hx().length < 3) return "";
  return `<section class="also hx-card"><h2>How you've been</h2><p>Last 7 days: ${D.filter((d) => d.body === 3).length} bad, ${D.filter((d) => d.body === 2).length} so-so, ${D.filter((d) => d.body === 1).length} OK.</p><div class="cta-row"><button class="btn ghost" data-go-hx>See history and doctor summary</button></div></section>`;
}
// v157: one pattern a week for the Today screen. Rotates if there's more than one. Null until there's enough data.
function weekNote() {
  const D = days(isoOff(-27)), wk = Math.floor(new Date(isoOff(0) + "T12:00").getTime() / 6048e5), n = D.length;
  let P = patterns(D); if (P.length) return { tier: "full", text: P[wk % P.length], n };
  P = patterns(D, true); if (P.length) return { tier: "early", text: P[wk % P.length], n };
  if (!n) return null;
  const pn = D.filter((d) => d.pain != null).map((d) => d.pain), mv = D.filter((d) => fitDays().has(d.d)).length;
  const bits = [`${n} day${n === 1 ? "" : "s"} checked in`]; if (mv) bits.push(`${mv} day${mv === 1 ? "" : "s"} you moved`); if (pn.length) bits.push(`pain rated ${pn.length} time${pn.length === 1 ? "" : "s"}`);
  return { tier: "start", text: `So far: ${bits.join(", ")}.`, n };
}
return { unlog, tab, log, vHx, bHx, heatCard, heatLine, wxFetch, prompt, card, summary, days, weekNote, ttDays };
};
