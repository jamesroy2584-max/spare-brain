/* v328: Feelings and relationship journal. Opened from Toolbox, from a mood check-in, and from the Relationships guides.
   Lives in S.rel on this phone: { e: [entries], q: "own question or goal", draft, fd: follow-up draft, cd: correction draft }.
   Entry: { id, at (written, automatic), kind?, tone?, fe: [feelings], fc: [own words], int? (1-5, absent = not rated),
            cir: [circumstances], cc: [own words], txt, ev? { p: "day"|"month"|"year", v, t?, ap? }, mood? (at of a mood check-in),
            st? (need|prog|done|unk, set only by the person), hid? (archived), pk? (picked for export), edits?: [{ at, txt }],
            fu: [{ id, at, ev?, txt, x? (left out of export) }] }
   Nothing here is sent anywhere, and nothing here goes into health summaries, the coach, the bot or Ask links.
   Leaves the phone only by the person's own Copy, Share, Download or full backup. No scores, no causes, no diagnosis. */
window.NMRel = function (H) {
  "use strict";
  const $ = (s, m = document) => m.querySelector(s), $$ = (s, m = document) => [...m.querySelectorAll(s)];
  const esc = H.esc, RP = H.RP;
  const FE = [["anger", "Anger"], ["sad", "Sadness"], ["fear", "Fear"], ["anx", "Anxiety"], ["frus", "Frustration"], ["hurt", "Hurt"], ["over", "Overwhelm"], ["lone", "Loneliness"], ["guilt", "Guilt"], ["shame", "Shame"], ["relief", "Relief"], ["calm", "Calm"], ["joy", "Joy"], ["conn", "Connection"], ["numb", "Numbness"], ["mixed", "Mixed"], ["unsure", "Unsure"]];
  const CI = [["noise", "Noise"], ["intr", "Interruptions"], ["time", "Time pressure"], ["change", "Change"], ["pain", "Pain"], ["fat", "Fatigue"], ["resp", "Responsibilities"], ["other", "Other"]];
  const KD = [["moment", "A moment"], ["feeling", "A feeling"], ["writing", "Just writing"]];
  const TN = [["hard", "Difficult"], ["good", "Positive"], ["mixed", "Mixed"]];
  const INT = ["Barely there", "Mild", "Medium", "Strong", "Overwhelming"];
  const ST = [["need", "!", "Needs attention"], ["prog", "…", "In progress"], ["done", "✓", "Addressed for now"], ["unk", "?", "Unknown"]];
  const ML = ["Awful", "Low", "OK", "Good", "Great"];
  const lab = (L, k) => (L.find((x) => x[0] === k) || [k, k])[1];
  let mode = "rec", cur = null, rng = 30, flt = "open", xm = "brief", xf = null, xq = true, xe = false, xtxt = null, xok = false;
  const A = (v) => Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  const N = (v) => Number.isFinite(+v) ? +v : 0;
  function fix(e) { /* security review: imported backups can hold any shape. Coerce to safe types; nothing is dropped */
    e.id = String(e.id ?? uid()); e.at = N(e.at) || Date.now(); ["fe", "fc", "cir", "cc"].forEach((k) => e[k] = A(e[k])); e.txt = typeof e.txt === "string" ? e.txt : "";
    if (e.int != null && !(Number.isInteger(e.int) && e.int >= 1 && e.int <= 5)) delete e.int; if (e.mood != null) e.mood = N(e.mood) || undefined;
    e.fu = Array.isArray(e.fu) ? e.fu.filter((f) => f && typeof f === "object") : []; e.fu.forEach((f) => { f.id = String(f.id ?? uid()); f.at = N(f.at); f.txt = typeof f.txt === "string" ? f.txt : ""; });
    if (e.edits != null) e.edits = Array.isArray(e.edits) ? e.edits.filter((x) => x && typeof x === "object").map((x) => ({ at: N(x.at), txt: typeof x.txt === "string" ? x.txt : "" })) : undefined; return e; }
  const R = () => { const S = H.S(); if (!S.rel || typeof S.rel !== "object") S.rel = { e: [] }; if (!Array.isArray(S.rel.e)) S.rel.e = []; S.rel.e = S.rel.e.filter((e) => e && typeof e === "object"); S.rel.e.forEach(fix); if (S.rel.q != null && typeof S.rel.q !== "string") delete S.rel.q; return S.rel; };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const blank = () => ({ fe: [], fc: [], cir: [], cc: [], txt: "" });
  const D = () => { const r = R(), d = r.draft && typeof r.draft === "object" ? r.draft : (r.draft = blank()); ["fe", "fc", "cir", "cc"].forEach((k) => d[k] = A(d[k])); if (typeof d.txt !== "string") d.txt = ""; if (d.int != null && !(Number.isInteger(d.int) && d.int >= 1 && d.int <= 5)) delete d.int; if (d.mood != null) d.mood = N(d.mood) || undefined; return d; };
  const has = (d) => !!(d.txt?.trim() || d.fe?.length || d.fc?.length || d.cir?.length || d.cc?.length || d.tone || d.int);
  const tm = (at) => new Date(at).toLocaleString(undefined, { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });
  const iso = (at) => { const d = new Date(at); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const evTxt = (ev) => { if (!ev || typeof ev.v !== "string" || !ev.v) return ""; const r = ev.ap ? "around " : "";
    if (ev.p === "year") return `${r}${ev.v}`;
    if (ev.p === "month") { const [y, m] = ev.v.split("-"); return r + new Date(+y, +m - 1, 1).toLocaleDateString(undefined, { month: "long", year: "numeric" }); }
    return r + new Date(ev.v + "T12:00").toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }) + (ev.t ? `, ${new Date(ev.v + "T" + ev.t).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}` : ""); };
  const moods = () => (Array.isArray(H.S().trk?.log) ? H.S().trk.log : []).filter((x) => x && x.k === "mood" && Number.isFinite(+x.at));
  const moodOf = (at) => moods().find((x) => x.at === at);
  const moodTxt = (at) => { const m = moodOf(at); if (!m) return "That mood check-in is no longer stored on this phone."; return `${tm(m.at)}, ${ML[m.v - 1] ? `rated ${ML[m.v - 1]} (${+m.v} of 5)` : "no rating given"}`; };
  const stB = (k) => { const s = ST.find((x) => x[0] === k); return s ? `<span class="rl-st rl-${s[0]}"><b aria-hidden="true">${s[1]}</b> ${esc(s[2])}</span>` : `<span class="rl-st rl-none">Status not set</span>`; };
  const feels = (e) => [...(e.fe || []).map((k) => lab(FE, k)), ...(e.fc || [])];
  const circs = (e) => [...(e.cir || []).filter((k) => k !== "other").map((k) => lab(CI, k)), ...(e.cc || []), ...((e.cir || []).includes("other") && !(e.cc || []).length ? ["Other"] : [])];
  const kindTxt = (e) => [e.kind ? lab(KD, e.kind) : "Entry", e.tone ? lab(TN, e.tone).toLowerCase() : ""].filter(Boolean).join(", ");
  const chip = (attr, k, l, on) => `<button type="button" ${attr}="${esc(k)}" aria-pressed="${!!on}">${esc(l)}</button>`;
  const radio = (attr, k, l, on, sub) => `<button type="button" role="radio" ${attr}="${esc(k)}" aria-checked="${!!on}">${esc(l)}${sub ? `<span class="sm muted"> ${esc(sub)}</span>` : ""}</button>`;
  const tabs = () => `<nav class="rl-tabs" aria-label="Journal sections">${[["rec", "Write"], ["rev", "Review"], ["gd", "Guides"]].map(([k, l]) => `<button type="button" class="btn ${mode === k || (k === "rev" && (mode === "det" || mode === "exp")) ? "primary" : "ghost"}" data-rl-tab="${k}"${mode === k ? ' aria-current="page"' : ""}>${l}</button>`).join("")}</nav>`;
  const privNote = `<details class="fold rl-priv"><summary>Where this is kept</summary><p>Only on this phone. Nothing here is sent anywhere, and it isn't used in health summaries, the coach, the bot or Ask links.</p><p>Archiving hides an entry from Review. It isn't a lock: anyone who can use this phone while it's unlocked can open the journal. There's no PIN in this version.</p><p>Full backups include the journal as plain unencrypted text. Deleting here doesn't erase copies in backups or exports you already saved.</p></details>`;

  let moreOpen = null; // v329: Add details fold. null = decide from the draft; then follows the person's own toggle
  const nDet = (d) => [d.kind, d.int, d.cir?.length || d.cc?.length, d.evp && d.evv, d.mood, d.st].filter(Boolean).length;
  function vRec() {
    const d = D(), mlist = moods().slice(-30).reverse(), nd = nDet(d);
    const open = moreOpen === null ? !!(d.mood || nd) : moreOpen;
    const saveRow = (k) => `<div class="cta-row rl-saverow"><button type="button" class="btn primary lg" data-rsave="${k}">Save entry</button>${k === "top" && (has(d) || d.mood || d.kind) ? `<button type="button" class="btn ghost" data-rdisc>Discard draft</button>` : ""}</div>`;
    return `<section class="rl-form" aria-labelledby="rl-rh"><h2 id="rl-rh">New entry</h2><p class="muted sm">Write a few words, pick a feeling, or both. Then save. Everything else is optional. The time you write it is added for you.</p>
      <label class="rl-q" for="rl-txt">What's on your mind?</label><textarea id="rl-txt" rows="5">${esc(d.txt || "")}</textarea>
      <h3 class="rl-q">Feelings <span class="muted sm">(pick any, or none)</span></h3><div class="chips">${FE.map(([k, l]) => chip("data-rf", k, l, d.fe.includes(k))).join("")}${d.fc.map((w, i) => `<button type="button" data-rfx="${i}" aria-label="Remove ${esc(w)}">${esc(w)} ✕</button>`).join("")}</div>
      <div class="rl-add"><label for="rl-fc">Your own word</label><input id="rl-fc" maxlength="40" autocomplete="off"><button type="button" class="btn ghost sm" data-radd="fc">Add</button></div>
      ${d.mood ? `<p class="muted sm rl-mlink">Linked to a mood check-in: ${esc(moodOf(d.mood) ? `${tm(d.mood)}${ML[moodOf(d.mood).v - 1] ? `, ${ML[moodOf(d.mood).v - 1]}` : ""}` : "a check-in no longer stored")}. Change it under Add details.</p>` : ""}
      ${saveRow("top")}
      ${has(d) ? `<p class="muted sm" role="status">Draft kept on this phone until you save or discard it.</p>` : ""}
      <details class="fold rl-more" id="rl-more"${open ? " open" : ""}><summary><b>Add details</b> <span class="muted sm">(optional${nd ? `, ${nd} added` : ""})</span></summary>
      <p class="muted sm">Kind of entry, how strong, what was going on, when it happened, a mood link and status. Closing this keeps anything you picked.</p>
      <h3 class="rl-q" id="rl-kq">What is it?</h3><div class="chips" role="radiogroup" aria-labelledby="rl-kq">${KD.map(([k, l]) => radio("data-rk", k, l, d.kind === k)).join("")}</div>
      ${d.kind === "moment" ? `<h3 class="rl-q" id="rl-tq">How did it feel overall?</h3><div class="chips" role="radiogroup" aria-labelledby="rl-tq">${TN.map(([k, l]) => radio("data-rt", k, l, d.tone === k)).join("")}</div>` : ""}
      <h3 class="rl-q" id="rl-iq">How strong?</h3><div class="chips rl-int" role="radiogroup" aria-labelledby="rl-iq">${INT.map((l, i) => `<button type="button" role="radio" data-ri="${i + 1}" aria-checked="${d.int === i + 1}"><b class="rl-n">${i + 1}</b><span>${esc(l)}</span></button>`).join("")}</div><p class="muted sm">${d.int ? `Picked: ${esc(d.int)}, ${INT[d.int - 1].toLowerCase()}. Tap it again to clear.` : "Not rated. That's fine."}</p>
      <h3 class="rl-q">What was going on? <span class="muted sm">(not a cause)</span></h3><div class="chips">${CI.map(([k, l]) => chip("data-rc", k, l, d.cir.includes(k))).join("")}${d.cc.map((w, i) => `<button type="button" data-rcx="${i}" aria-label="Remove ${esc(w)}">${esc(w)} ✕</button>`).join("")}</div>
      <div class="rl-add"><label for="rl-cc">Something else</label><input id="rl-cc" maxlength="60" autocomplete="off"><button type="button" class="btn ghost sm" data-radd="cc">Add</button></div>
      <h3 class="rl-q">When did it happen?</h3>
      <p class="muted sm">${d.evp ? "Pick the date, or leave it blank." : "Not given. The entry will only show when you wrote it, not when it happened."}</p>
      <div class="rl-when"><label for="rl-evp">How exact</label><select id="rl-evp"><option value="">Not given</option><option value="day"${d.evp === "day" ? " selected" : ""}>A day</option><option value="month"${d.evp === "month" ? " selected" : ""}>A month</option><option value="year"${d.evp === "year" ? " selected" : ""}>A year</option></select>
      ${d.evp === "day" ? `<label for="rl-evv">Day</label><input id="rl-evv" type="date" value="${esc(d.evv || "")}"><label for="rl-evt">Time (optional)</label><input id="rl-evt" type="time" value="${esc(d.evt || "")}">` : d.evp === "month" ? `<label for="rl-evv">Month</label><input id="rl-evv" type="month" value="${esc(d.evv || "")}">` : d.evp === "year" ? `<label for="rl-evv">Year</label><input id="rl-evv" type="number" inputmode="numeric" min="1900" max="2100" value="${esc(d.evv || "")}">` : ""}
      ${d.evp ? `<label class="rl-ck"><input type="checkbox" id="rl-evap"${d.evap ? " checked" : ""}> Roughly, not exact</label>` : ""}</div>
      ${d.evp && !d.evv ? `<p class="muted sm">No ${esc(d.evp)} picked yet, so the entry will only show when you wrote it.</p>` : ""}
      <label class="rl-q" for="rl-mood">Link to a mood check-in</label><select id="rl-mood"><option value="">No link</option>${mlist.map((m) => `<option value="${+m.at}"${d.mood === +m.at ? " selected" : ""}>${esc(tm(m.at))}${ML[m.v - 1] ? `, ${ML[m.v - 1]}` : ", no rating"}</option>`).join("")}${d.mood && !moodOf(d.mood) ? `<option value="${+d.mood}" selected>A check-in no longer stored</option>` : ""}</select>
      <p class="muted sm">Linking keeps the check-in as it is. Its rating isn't copied, and your entry isn't added to mood counts.</p>
      <label class="rl-q" for="rl-st">Status <span class="muted sm">(only you set it)</span></label><select id="rl-st"><option value="">Not set</option>${ST.map(([k, , l]) => `<option value="${k}"${d.st === k ? " selected" : ""}>${l}</option>`).join("")}</select>
      ${saveRow("bot")}</details></section>`;
  }
  /* v329: keep a focused journal field clear of the fixed top bar, the tab bar and an open keyboard. Journal only. */
  function keepVis(el) {
    if (!el || !el.closest || !el.closest(".rl-body")) return;
    const hd = document.querySelector("header.top"), nv = document.querySelector("nav.tabs"), vv = window.visualViewport;
    const top = (hd ? hd.getBoundingClientRect().bottom : 0) + 8;
    const vb = vv ? vv.offsetTop + vv.height : window.innerHeight, nt = nv && nv.offsetHeight ? nv.getBoundingClientRect().top : vb;
    const bot = Math.min(vb, nt) - 8, r = el.getBoundingClientRect();
    if (r.top < top) window.scrollBy(0, r.top - top);
    else if (r.bottom > bot) window.scrollBy(0, Math.min(r.bottom - bot, r.top - top));
  }
  let kvOn = false;
  function kvInit() {
    if (kvOn) return; kvOn = true;
    document.addEventListener("focusin", (ev) => setTimeout(() => keepVis(ev.target), 60));
    if (window.visualViewport) window.visualViewport.addEventListener("resize", () => setTimeout(() => keepVis(document.activeElement), 60));
  }
  function inRange(e) { return rng === 0 || e.at >= Date.now() - rng * 864e5; }
  function pool() { return R().e.filter((e) => !e.hid && inRange(e)); }
  function facts(L) {
    const n = L.length, mo = L.filter((e) => e.kind === "moment"), out = {};
    const tc = TN.map(([k, l]) => [l.toLowerCase(), mo.filter((e) => e.tone === k).length]).filter((x) => x[1]);
    out.tone = mo.length ? `Moments: ${mo.length} of ${n} entries (${tc.map(([l, v]) => `${v} ${l}`).join(", ") || "none said how they felt overall"}${mo.length - tc.reduce((a, x) => a + x[1], 0) ? `, ${mo.length - tc.reduce((a, x) => a + x[1], 0)} not said` : ""}).` : "";
    const sc = ST.map(([k, , l]) => [l, L.filter((e) => e.st === k).length]).filter((x) => x[1]), ns = L.filter((e) => !e.st).length;
    out.st = n ? `Status: ${[...sc.map(([l, v]) => `${l.toLowerCase()} ${v}`), ns ? `not set ${ns}` : ""].filter(Boolean).join(", ")}.` : "";
    const fr = fRows(L).slice(0, 3); out.fe = fr.length ? `Feelings named most: ${fr.map(([l, v]) => `${l.toLowerCase()} in ${v}`).join(", ")} of ${n} entries. One entry can name several.` : "";
    const cr = cRows(L).slice(0, 3); out.ci = cr.length ? `Going on most often: ${cr.map(([l, v]) => `${l.toLowerCase()} in ${v}`).join(", ")} of ${n} entries. Not causes.` : "";
    const lk = L.filter((e) => e.mood).length; out.mo = lk ? `${lk} of ${n} entries are linked to a mood check-in. Check-ins are counted in Trackers, not here.` : "";
    const fu = L.reduce((a, e) => a + (e.fu || []).length, 0); out.fu = `${fu} follow-up${fu === 1 ? "" : "s"} added to these entries.`;
    return out;
  }
  function rowsOf(L, get) { const c = {}; L.forEach((e) => new Set(get(e)).forEach((w) => c[w] = (c[w] || 0) + 1)); return Object.entries(c).sort((a, b) => b[1] - a[1]); }
  const fRows = (L) => rowsOf(L, feels), cRows = (L) => rowsOf(L, circs);
  function cov(L) {
    if (!L.length) return "No entries in this range. Days with nothing written are unknown.";
    const a = Math.min(...L.map((e) => e.at)), b = Math.max(...L.map((e) => e.at)), ar = R().e.filter((e) => e.hid).length;
    return `Based on ${L.length} entr${L.length === 1 ? "y" : "ies"} written ${RP.dl(iso(a))} to ${RP.dl(iso(b))}${ar ? `. ${ar} archived not counted` : ""}. Days with nothing written are unknown, not calm or fine.`;
  }
  function chartFor(L) {
    const n = rng || Math.max(7, Math.min(365, Math.ceil((Date.now() - Math.min(...L.map((e) => e.at), Date.now())) / 864e5) + 1));
    const days = Array.from({ length: n }, (_, i) => iso(Date.now() - (n - 1 - i) * 864e5)), byD = {};
    L.forEach((e) => { const d = iso(e.at); byD[d] = (byD[d] || 0) + 1; });
    return RP.dots({ days, byD, label: `Entries by the day they were written, last ${n} days`, one: "entry", many: "entries" });
  }
  function vRev() {
    const L = pool(), F = facts(L), r = R();
    const show = r.e.filter((e) => inRange(e) && (flt === "arch" ? e.hid : !e.hid) && (flt === "open" || flt === "arch" || (flt === "none" ? !e.st : e.st === flt))).sort((a, b) => b.at - a.at);
    const ints = INT.map((l, i) => [`${i + 1} ${l.toLowerCase()}`, L.filter((e) => e.int === i + 1).length]).filter((x) => x[1]), nr = L.filter((e) => !e.int).length;
    const understand = `<p>These counts show what you wrote down. They don't show causes, and they aren't scores.</p>
      <h3>Feelings named</h3>${RP.bars(fRows(L), L.length, "entries")}<p class="muted sm">One entry can name several feelings, so these don't add up to ${L.length}.</p>
      <h3>What was going on</h3>${RP.bars(cRows(L), L.length, "entries")}
      <h3>How strong</h3>${RP.bars(ints, L.length, "entries")}<p class="muted sm">Not rated: ${nr} of ${L.length}. Not rated is unknown, not low.</p>
      <h3>Status</h3>${RP.bars(ST.map(([k, , l]) => [l, L.filter((e) => e.st === k).length]).filter((x) => x[1]).concat(L.some((e) => !e.st) ? [["Not set", L.filter((e) => !e.st).length]] : []), L.length, "entries")}<p class="muted sm">Status only changes when you change it. A follow-up never changes it.</p>
      <p class="muted sm">${esc(F.mo || "No entries here are linked to a mood check-in.")} ${esc(F.fu)}</p>`;
    const evidence = `<div class="rl-flt"><label for="rl-flt">Show</label><select id="rl-flt">${[["open", "All (not archived)"], ...ST.map(([k, , l]) => [k, l]), ["none", "Status not set"], ["arch", "Archived"]].map(([k, l]) => `<option value="${k}"${flt === k ? " selected" : ""}>${l}</option>`).join("")}</select></div>
      ${show.length ? `<ul class="rl-list">${show.map((e) => `<li class="rl-item"><label class="rl-pk"><input type="checkbox" data-rpk="${esc(e.id)}"${e.pk ? " checked" : ""}> <span class="sr">Pick for export</span></label><button type="button" class="rl-open" data-ropen="${esc(e.id)}"><span class="rl-meta">${stB(e.st)} <span class="muted sm">${esc(tm(e.at))}</span></span><b>${esc(kindTxt(e))}</b>${feels(e).length ? `<span class="sm">${esc(feels(e).join(", "))}</span>` : ""}${e.txt ? `<span class="sm muted rl-snip">${esc(e.txt.slice(0, 90))}${e.txt.length > 90 ? "…" : ""}</span>` : ""}<span class="sm muted">${(e.fu || []).length ? `${e.fu.length} follow-up${e.fu.length === 1 ? "" : "s"}` : "No follow-ups yet"}${e.mood ? " · linked mood check-in" : ""}</span></button></li>`).join("")}</ul>` : `<p class="muted">Nothing to show here.</p>`}
      <div class="cta-row"><button type="button" class="btn primary" data-rexp>Export picked entries (${r.e.filter((e) => e.pk).length})</button>${show.length ? `<button type="button" class="btn ghost" data-rpkall>Pick all shown</button>` : ""}</div>`;
    return `<div class="rl-rng"><label for="rl-rng">Time range</label><select id="rl-rng">${[[30, "Last 30 days"], [90, "Last 90 days"], [0, "All time"]].map(([k, l]) => `<option value="${k}"${rng === k ? " selected" : ""}>${l}</option>`).join("")}</select></div>
      ${RP.glance({ head: L.length ? `${L.length} entr${L.length === 1 ? "y" : "ies"} ${rng ? `in the last ${rng} days` : "in all"}` : "No entries in this range yet", chart: L.length ? chartFor(L) : "", facts: [F.tone, F.st, F.fe].filter(Boolean), q: r.q, cov: cov(L) })}
      <div class="rl-add"><label for="rl-goal">Your question or goal for this review (optional)</label><input id="rl-goal" maxlength="160" value="${esc(r.q || "")}"><button type="button" class="btn ghost sm" data-rgoal>Save</button></div>
      ${RP.block("rl-und", "Understand", understand, false)}${RP.block("rl-evi", "Evidence: entries and follow-ups", evidence, true)}`;
  }
  function vDet() {
    const e = R().e.find((x) => x.id === cur); if (!e) { mode = "rev"; return vRev(); }
    const fd = R().fd?.id === e.id ? R().fd : {}, cd = R().cd?.id === e.id ? R().cd : null;
    return `<button type="button" class="btn ghost sm" data-rl-tab="rev">← Back to Review</button>
      <article class="rl-det"><h2>${esc(kindTxt(e))}</h2><p>${stB(e.st)}</p>
      <dl class="rl-dl"><dt>Written</dt><dd>${esc(tm(e.at))}</dd>${e.ev?.v ? `<dt>Happened</dt><dd>${esc(evTxt(e.ev))}</dd>` : ""}
      <dt>Feelings</dt><dd>${esc(feels(e).join(", ") || "None marked")}</dd><dt>How strong</dt><dd>${e.int ? `${esc(e.int)}, ${INT[e.int - 1].toLowerCase()}` : "Not rated"}</dd>
      <dt>Going on</dt><dd>${esc(circs(e).join(", ") || "None marked")}</dd>${e.mood ? `<dt>Mood check-in</dt><dd>${esc(moodTxt(e.mood))}</dd>` : ""}</dl>
      ${cd ? `<label for="rl-cd">Correct the wording</label><textarea id="rl-cd" rows="5">${esc(cd.txt)}</textarea><p class="muted sm">A correction fixes what you wrote. For something that happened later, add a follow-up instead.</p><div class="cta-row"><button type="button" class="btn primary" data-rcsave>Save correction</button><button type="button" class="btn ghost" data-rccan>Cancel</button></div>`
        : `${e.txt ? `<div class="rl-txt">${esc(e.txt).replace(/\n/g, "<br>")}</div>` : `<p class="muted">No written text.</p>`}<button type="button" class="btn ghost sm" data-rcor>Correct the wording</button>`}
      ${e.edits?.length ? `<details class="fold"><summary>Earlier wording (${e.edits.length})</summary><p class="muted sm">Kept with this entry so you can see what changed, and included in full backups. Remove it whenever you like.</p>${e.edits.map((x) => `<p class="sm"><b>Before ${esc(tm(x.at))}:</b> ${esc(x.txt || "(empty)")}</p>`).join("")}<button type="button" class="btn ghost sm" data-redclr>Remove earlier wording</button></details>` : ""}
      <label class="rl-q" for="rl-dst">Status (only you change it)</label><select id="rl-dst"><option value="">Not set</option>${ST.map(([k, , l]) => `<option value="${k}"${e.st === k ? " selected" : ""}>${l}</option>`).join("")}</select>
      <h3>Follow-ups</h3>${(e.fu || []).length ? `<ol class="rl-fu">${e.fu.map((f) => `<li><p class="sm"><b>${esc(tm(f.at))}</b>${f.ev?.v ? ` · happened ${esc(evTxt(f.ev))}` : ""}</p><p>${esc(f.txt).replace(/\n/g, "<br>")}</p><label class="rl-ck sm"><input type="checkbox" data-rfux="${esc(f.id)}"${f.x ? "" : " checked"}> Include in export</label> <button type="button" class="btn ghost sm" data-rfudel="${esc(f.id)}">Remove</button></li>`).join("")}</ol>` : `<p class="muted sm">No follow-ups yet.</p>`}
      <label class="rl-q" for="rl-fu">Add a follow-up</label><textarea id="rl-fu" rows="3" placeholder="What happened next, or what you understand now">${esc(fd.txt || "")}</textarea>
      <label for="rl-fud" class="sm">When did it happen? (optional)</label><input id="rl-fud" type="date" value="${esc(fd.d || "")}">
      <div class="cta-row"><button type="button" class="btn primary" data-rfuadd>Add follow-up</button></div>
      <h3>Keep or remove</h3><p class="muted sm">${e.hid ? "Archived: hidden from Review, still on this phone and in backups." : "Archiving hides it from Review. It's not a lock."}</p>
      <div class="cta-row"><button type="button" class="btn ghost" data-rhide>${e.hid ? "Unarchive" : "Archive"}</button><button type="button" class="btn ghost rl-del" data-rdel>Delete</button></div></article>`;
  }
  function picked() { return R().e.filter((e) => e.pk).sort((a, b) => a.at - b.at); }
  function briefTxt(L) {
    const F = facts(L), keys = xf || ["tone", "st", "fe"].filter((k) => F[k]);
    return [`Feelings and relationship journal: ${L.length} picked entr${L.length === 1 ? "y" : "ies"}.`, ...keys.filter((k) => F[k]).slice(0, 3).map((k) => "- " + F[k]), xq && R().q ? `My question or goal: ${R().q}` : "", `Coverage: ${cov(L)} Only the entries I picked are included.`].filter(Boolean).join("\n");
  }
  function fullTxt(L) {
    return [`Feelings and relationship journal: full detail of ${L.length} picked entr${L.length === 1 ? "y" : "ies"}.`, ...L.map((e, i) => { const fu = e.fu || [], inc = fu.filter((f) => !f.x), out = fu.length - inc.length;
      return [`${i + 1}. ${kindTxt(e)}. Written ${tm(e.at)}.${e.ev?.v ? ` Happened ${evTxt(e.ev)}.` : ""}`, `   Status: ${(ST.find((s) => s[0] === e.st) || [, , "not set"])[2]}.`, `   Feelings: ${feels(e).join(", ") || "none marked"}. How strong: ${e.int ? `${esc(e.int)} of 5, ${INT[e.int - 1].toLowerCase()}` : "not rated"}.`, circs(e).length ? `   Going on: ${circs(e).join(", ")}.` : "", e.mood ? `   Mood check-in: ${moodTxt(e.mood)}` : "", e.txt ? `   ${e.txt.replace(/\n/g, "\n   ")}` : "",
        xe && e.edits?.length ? `   Earlier wording: ${e.edits.map((x) => `"${x.txt}" (before ${tm(x.at)})`).join("; ")}` : "",
        ...inc.map((f) => `   - Follow-up ${tm(f.at)}${f.ev?.v ? `, happened ${evTxt(f.ev)}` : ""}: ${f.txt.replace(/\n/g, " ")}`),
        !fu.length ? "   No follow-ups added." : out ? `   ${out} follow-up${out === 1 ? "" : "s"} left out of this export by choice.` : ""].filter(Boolean).join("\n"); })].join("\n\n");
  }
  function vExp() {
    const L = picked(); if (!L.length) return `<button type="button" class="btn ghost sm" data-rl-tab="rev">← Back to Review</button><h2>Export</h2><p>No entries picked yet. In Review, tick the entries you want to share.</p>`;
    const F = facts(L), keys = xf || ["tone", "st", "fe"].filter((k) => F[k]), txt = xtxt ?? (xm === "brief" ? briefTxt(L) : fullTxt(L));
    const days = [...new Set(L.map((e) => iso(e.at)))].sort(), byD = {}; L.forEach((e) => { const d = iso(e.at); byD[d] = (byD[d] || 0) + 1; });
    return `<button type="button" class="btn ghost sm" data-rl-tab="rev">← Back to Review</button><h2>Export ${L.length} picked entr${L.length === 1 ? "y" : "ies"}</h2>
      <p class="muted sm">Nothing is sent automatically. It leaves this phone only if you copy, share or download it. Read it first.</p>
      <div class="chips" role="radiogroup" aria-label="Export type">${radio("data-rxm", "brief", "Short briefing", xm === "brief")}${radio("data-rxm", "full", "Full detail", xm === "full")}</div>
      ${xm === "brief" ? `${RP.glance({ head: `${L.length} picked entr${L.length === 1 ? "y" : "ies"}`, chart: RP.dots({ days, byD, label: "Picked entries by the day they were written (only days with picked entries shown)", one: "entry", many: "entries" }), facts: keys.map((k) => F[k]).filter(Boolean), q: xq ? R().q : "", cov: cov(L) })}
        <fieldset class="rl-fs"><legend>Pick up to 3 facts to stress</legend>${[["tone", "Moments"], ["st", "Status"], ["fe", "Feelings"], ["ci", "What was going on"], ["mo", "Mood links"], ["fu", "Follow-ups"]].filter(([k]) => F[k]).map(([k, l]) => `<label class="rl-ck"><input type="checkbox" data-rxf="${k}"${keys.includes(k) ? " checked" : ""}> ${l}</label>`).join("")}${R().q ? `<label class="rl-ck"><input type="checkbox" id="rl-xq"${xq ? " checked" : ""}> Include my question or goal</label>` : ""}</fieldset>`
        : `<label class="rl-ck"><input type="checkbox" id="rl-xe"${xe ? " checked" : ""}> Include earlier wording from corrections</label><p class="muted sm">Follow-ups you unticked on an entry are left out and marked as left out, not as "no follow-up".</p>`}
      <label class="rl-q" for="rl-xt">Text to copy or share (you can edit it)</label><textarea id="rl-xt" rows="12">${esc(txt)}</textarea>
      <div class="cta-row"><button type="button" class="btn primary" data-rxc>Copy</button>${navigator.share ? `<button type="button" class="btn ghost" data-rxs>Share</button>` : ""}<button type="button" class="btn ghost" data-rxd>Download text file</button>${xtxt != null ? `<button type="button" class="btn ghost" data-rxr>Undo my edits</button>` : ""}</div>`;
  }
  function view() {
    const body = mode === "rec" ? vRec() : mode === "det" ? vDet() : mode === "exp" ? vExp() : vRev();
    return `<section class="list-h"><div><h1>Feelings and relationship journal</h1><p class="muted">Record moments and feelings, add what happens later, and review it your way. Options, not tasks.</p></div></section>${tabs()}${privNote}<div class="rl-body">${body}</div>`;
  }
  function saveDraft() { H.save(); }
  function bind(m) {
    const r = R(), d = D(), rr = () => { const y = window.scrollY; H.render(); window.scrollTo(0, y); };
    $$("[data-rl-tab]", m).forEach((b) => b.onclick = () => { const k = b.dataset.rlTab; if (k === "gd") { H.guides(); return; } mode = k; xtxt = null; H.render(); window.scrollTo(0, 0); });
    $$("[data-rk]", m).forEach((b) => b.onclick = () => { d.kind = d.kind === b.dataset.rk ? undefined : b.dataset.rk; if (d.kind !== "moment") delete d.tone; saveDraft(); rr(); });
    $$("[data-rt]", m).forEach((b) => b.onclick = () => { d.tone = d.tone === b.dataset.rt ? undefined : b.dataset.rt; saveDraft(); rr(); });
    $$("[data-rf]", m).forEach((b) => b.onclick = () => { const k = b.dataset.rf, i = d.fe.indexOf(k); i >= 0 ? d.fe.splice(i, 1) : d.fe.push(k); saveDraft(); b.setAttribute("aria-pressed", i < 0); });
    $$("[data-rc]", m).forEach((b) => b.onclick = () => { const k = b.dataset.rc, i = d.cir.indexOf(k); i >= 0 ? d.cir.splice(i, 1) : d.cir.push(k); saveDraft(); b.setAttribute("aria-pressed", i < 0); });
    $$("[data-rfx]", m).forEach((b) => b.onclick = () => { d.fc.splice(+b.dataset.rfx, 1); saveDraft(); rr(); });
    $$("[data-rcx]", m).forEach((b) => b.onclick = () => { d.cc.splice(+b.dataset.rcx, 1); saveDraft(); rr(); });
    $$("[data-radd]", m).forEach((b) => b.onclick = () => { const k = b.dataset.radd, inp = $(`#rl-${k}`, m), w = inp.value.trim(); if (!w) { inp.focus(); return; } if (!d[k].includes(w)) d[k].push(w); saveDraft(); rr(); $(`#rl-${k}`)?.focus(); });
    $$("[data-ri]", m).forEach((b) => b.onclick = () => { const v = +b.dataset.ri; d.int = d.int === v ? undefined : v; saveDraft(); rr(); });
    const tx = $("#rl-txt", m); if (tx) tx.oninput = () => { d.txt = tx.value; saveDraft(); };
    const evp = $("#rl-evp", m); if (evp) evp.onchange = () => { d.evp = evp.value || undefined; d.evv = ""; delete d.evt; saveDraft(); rr(); };
    const evv = $("#rl-evv", m); if (evv) evv.onchange = evv.oninput = () => { d.evv = evv.value; saveDraft(); };
    const evt = $("#rl-evt", m); if (evt) evt.onchange = () => { d.evt = evt.value; saveDraft(); };
    const eva = $("#rl-evap", m); if (eva) eva.onchange = () => { d.evap = eva.checked; saveDraft(); };
    const md = $("#rl-mood", m); if (md) md.onchange = () => { d.mood = +md.value || undefined; saveDraft(); };
    const st = $("#rl-st", m); if (st) st.onchange = () => { d.st = st.value || undefined; saveDraft(); };
    kvInit();
    const mo = $("#rl-more", m); if (mo) mo.ontoggle = () => { moreOpen = mo.open; };
    $$("[data-rsave]", m).forEach((sv) => sv.onclick = () => {
      if (!has(d)) { H.toast("Add a few words, a feeling, or anything else first. Everything is optional, but an entry needs something in it."); return; }
      const e = { id: uid(), at: Date.now(), fe: [...d.fe], fc: [...d.fc], cir: [...d.cir], cc: [...d.cc], txt: (d.txt || "").trim(), fu: [] };
      ["kind", "tone", "int", "mood", "st"].forEach((k) => { if (d[k]) e[k] = d[k]; });
      if (d.evp && d.evv) e.ev = { p: d.evp, v: String(d.evv), ...(d.evt ? { t: d.evt } : {}), ...(d.evap ? { ap: 1 } : {}) };
      r.e.push(e); r.draft = blank(); moreOpen = null; H.save(); cur = e.id; mode = "det"; H.render(); window.scrollTo(0, 0); H.toast("Saved on this phone.");
    });
    const dc = $("[data-rdisc]", m); if (dc) dc.onclick = async () => { if (!(await H.confirmBox("Discard this draft? It can't be brought back.", "Discard"))) return; r.draft = blank(); moreOpen = null; H.save(); H.render(); };
    // Review
    const rg = $("#rl-rng", m); if (rg) rg.onchange = () => { rng = +rg.value; H.render(); };
    const fl = $("#rl-flt", m); if (fl) fl.onchange = () => { flt = fl.value; rr(); };
    const gl = $("[data-rgoal]", m); if (gl) gl.onclick = () => { const v = $("#rl-goal", m).value.trim(); if (v) r.q = v; else delete r.q; H.save(); rr(); H.toast(v ? "Question or goal saved." : "Question or goal cleared."); };
    $$("[data-ropen]", m).forEach((b) => b.onclick = () => { cur = b.dataset.ropen; mode = "det"; H.render(); window.scrollTo(0, 0); });
    $$("[data-rpk]", m).forEach((c) => c.onchange = () => { const e = r.e.find((x) => x.id === c.dataset.rpk); if (c.checked) e.pk = 1; else delete e.pk; H.save(); const b = $("[data-rexp]", m); if (b) b.textContent = `Export picked entries (${r.e.filter((x) => x.pk).length})`; });
    const pa = $("[data-rpkall]", m); if (pa) pa.onclick = () => { $$("[data-rpk]", m).forEach((c) => { r.e.find((x) => x.id === c.dataset.rpk).pk = 1; }); H.save(); rr(); };
    const ex = $("[data-rexp]", m); if (ex) ex.onclick = () => { mode = "exp"; xtxt = null; xf = null; H.render(); window.scrollTo(0, 0); };
    // Detail
    const e = r.e.find((x) => x.id === cur);
    if (e && mode === "det") {
      const ds = $("#rl-dst", m); if (ds) ds.onchange = () => { if (ds.value) e.st = ds.value; else delete e.st; H.save(); rr(); };
      const cor = $("[data-rcor]", m); if (cor) cor.onclick = () => { r.cd = { id: e.id, txt: e.txt || "" }; H.save(); rr(); $("#rl-cd")?.focus(); };
      const cdt = $("#rl-cd", m); if (cdt) cdt.oninput = () => { r.cd.txt = cdt.value; H.save(); };
      const cs = $("[data-rcsave]", m); if (cs) cs.onclick = () => { const v = cdt.value.trim(); if (v !== (e.txt || "")) { (e.edits ||= []).push({ at: Date.now(), txt: e.txt || "" }); e.txt = v; } delete r.cd; H.save(); rr(); H.toast("Corrected. The earlier wording is kept with the entry until you remove it."); };
      const cc = $("[data-rccan]", m); if (cc) cc.onclick = () => { delete r.cd; H.save(); rr(); };
      const ec = $("[data-redclr]", m); if (ec) ec.onclick = async () => { if (!(await H.confirmBox("Remove the earlier wording from this entry? Copies in backups or exports you already saved aren't affected.", "Remove"))) return; delete e.edits; H.save(); rr(); };
      const fu = $("#rl-fu", m), fud = $("#rl-fud", m);
      const fdS = () => { r.fd = { id: e.id, txt: fu.value, d: fud.value }; H.save(); }; if (fu) { fu.oninput = fdS; fud.onchange = fdS; }
      const fa = $("[data-rfuadd]", m); if (fa) fa.onclick = () => { const v = fu.value.trim(); if (!v) { H.toast("Write the follow-up first."); fu.focus(); return; } (e.fu ||= []).push({ id: uid(), at: Date.now(), txt: v, ...(fud.value ? { ev: { p: "day", v: fud.value } } : {}) }); delete r.fd; H.save(); rr(); H.toast("Follow-up added. The original entry is unchanged."); };
      $$("[data-rfux]", m).forEach((c) => c.onchange = () => { const f = e.fu.find((x) => x.id === c.dataset.rfux); if (c.checked) delete f.x; else f.x = 1; H.save(); });
      $$("[data-rfudel]", m).forEach((b) => b.onclick = async () => { if (!(await H.confirmBox("Remove this follow-up?", "Remove"))) return; const i = e.fu.findIndex((x) => x.id === b.dataset.rfudel), [f] = e.fu.splice(i, 1); H.save(); rr(); H.toast("Follow-up removed.", () => { e.fu.splice(i, 0, f); H.save(); H.render(); }, "Undo"); });
      const hd = $("[data-rhide]", m); if (hd) hd.onclick = () => { if (e.hid) delete e.hid; else e.hid = 1; H.save(); rr(); H.toast(e.hid ? "Archived. Find it under Show: Archived in Review." : "Back in Review."); };
      const dl = $("[data-rdel]", m); if (dl) dl.onclick = async () => {
        const n = (e.fu || []).length;
        if (!(await H.confirmBox(`Delete this entry${n ? `, its ${n} follow-up${n === 1 ? "" : "s"}` : ""} and any earlier wording? Copies in backups or exports you already saved aren't erased.`, "Delete"))) return;
        const i = r.e.indexOf(e); r.e.splice(i, 1); if (r.fd?.id === e.id) delete r.fd; if (r.cd?.id === e.id) delete r.cd; H.save(); mode = "rev"; cur = null; H.render();
        H.toast("Entry deleted.", () => { r.e.splice(i, 0, e); H.save(); H.render(); }, "Undo");
      };
    }
    // Export
    $$("[data-rxm]", m).forEach((b) => b.onclick = () => { xm = b.dataset.rxm; xtxt = null; rr(); });
    $$("[data-rxf]", m).forEach((c) => c.onchange = () => { const F = facts(picked()); let k = xf || ["tone", "st", "fe"].filter((x) => F[x]); k = c.checked ? [...k, c.dataset.rxf] : k.filter((x) => x !== c.dataset.rxf); if (k.length > 3) { c.checked = false; H.toast("Up to 3 facts. Untick one first."); return; } xf = k; xtxt = null; rr(); });
    const xqc = $("#rl-xq", m); if (xqc) xqc.onchange = () => { xq = xqc.checked; xtxt = null; rr(); };
    const xec = $("#rl-xe", m); if (xec) xec.onchange = () => { xe = xec.checked; xtxt = null; rr(); };
    const xt = $("#rl-xt", m); if (xt) xt.oninput = () => { xtxt = xt.value; };
    const xr = $("[data-rxr]", m); if (xr) xr.onclick = () => { xtxt = null; rr(); };
    const xc = $("[data-rxc]", m); if (xc) xc.onclick = async () => { try { await navigator.clipboard.writeText(xt.value); H.toast("Copied. Check it before you send it."); } catch (_) { xt.select(); H.toast("Text selected. Tap Copy in the menu that pops up."); } };
    const xs = $("[data-rxs]", m); if (xs) xs.onclick = async () => { try { await navigator.share({ title: "Journal entries", text: xt.value }); } catch (_) {} };
    const xd = $("[data-rxd]", m); if (xd) xd.onclick = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([xt.value], { type: "text/plain" })); a.download = `journal-${iso(Date.now())}.txt`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); H.toast("Saved as a text file. Anyone who opens it can read it."); };
  }
  function fromMood(at) { const d = D(); d.mood = at; if (!d.kind) d.kind = "feeling"; H.save(); mode = "rec"; H.go("rel"); H.toast("Linked to that mood check-in. Its rating stays as it is."); }
  function open(m) { mode = m || "rec"; H.go("rel"); }
  return { view, bind, fromMood, open, leave: () => { xtxt = null; } };
};
