/* v318: "Compare two choices". Agreed design: mock revision 3.
   Two entrances: Toolbox (works with the bot off) and the bot screen's "Other things to do together".
   The draft lives under its own key, "sb-decide", on this phone only. It is never in backups, never sent anywhere,
   and never reads check-in, health, or task data. "Finish and clear answers" removes the key. Undo for Start over lives in memory only. */
window.NMDecide = function (H) {
"use strict";
  const KEY = "sb-decide";
  const $ = (s, m = document) => m.querySelector(s);
  const esc = H.esc;
  const { W, R, wName, rName } = window.DHCalc;
  const SUG = ["Cost", "Comfort", "Time", "Effort", "Taste", "Fun"];
  let D = null, from = "toolbox", editing = false, undo = null, mode = null;
  /* v319: a saved draft is rebuilt field by field, so a damaged or edited one can't crash the screens. Same limits as the screens: 3 must-haves, 4 things that matter. */
  const str = (v, n) => (typeof v === "string" ? v.slice(0, n) : "");
  const yn = (v) => (v === "y" || v === "n" || v === "u" ? v : null);
  const num = (v, lo, hi) => (v === "u" ? "u" : Number.isInteger(v) && v >= lo && v <= hi ? v : null);
  function clean(d) {
    if (!d || typeof d !== "object" || Array.isArray(d)) return null;
    const reqs = (Array.isArray(d.reqs) ? d.reqs : []).filter((r) => r && typeof r === "object" && str(r.t, 40).trim()).slice(0, 3).map((r) => ({ t: str(r.t, 40).trim(), a: yn(r.a), b: yn(r.b) }));
    const seenT = new Set();
    const facs = (Array.isArray(d.facs) ? d.facs : []).filter((f) => { if (!f || typeof f !== "object") return false; const t = str(f.t, 30).trim().toLowerCase(); if (!t || seenT.has(t)) return false; seenT.add(t); return true; })
      .slice(0, 4).map((f) => ({ t: str(f.t, 30).trim(), w: num(f.w, 1, 3), ra: num(f.ra, 0, 4), rb: num(f.rb, 0, 4), want: str(f.want, 40), seen: f.seen !== false }));
    return { a: str(d.a, 40), b: str(d.b, 40), reqs, facs, step: typeof d.step === "string" ? d.step : "names", t: Number.isFinite(d.t) ? d.t : Date.now() };
  }
  const load = () => { try { return clean(JSON.parse(localStorage.getItem(KEY))); } catch (_) { return null; } };
  /* v319: saving and clearing report whether they worked, so the screens never claim a save or clear that didn't happen. */
  let warned = false;
  const save = (quiet) => { try { localStorage.setItem(KEY, JSON.stringify(D)); return true; } catch (_) { if (!warned && !quiet) { warned = true; H.toast("This phone didn't let Spare Brain save. Your answers are here for now, but may not be kept."); } return false; } };
  const clear = () => { try { localStorage.removeItem(KEY); } catch (_) {} try { return localStorage.getItem(KEY) === null; } catch (_) { return false; } };
  const blank = () => ({ a: "", b: "", reqs: [], facs: [], step: "names", t: Date.now() });
  const Nr = (k) => D[k] || (k === "a" ? "Choice 1" : "Choice 2"); /* v319: raw name for labels that seg() escapes itself */
  const N = (k) => esc(Nr(k));
  const steps = () => ["names", "reqs", ...D.reqs.map((_, i) => "req:" + i), "facs", ...D.facs.map((_, i) => "fac:" + i), "result"];
  const okStep = (s) => steps().includes(s);
  const top = () => { window.scrollTo(0, 0); const h = $("#dh h1"); if (h) h.focus({ preventScroll: true }); };
  const draw = () => H.render();
  const go = (s) => { D.step = okStep(s) ? s : "names"; if (D.step.startsWith("fac:")) D.facs[+D.step.slice(4)].seen = true; save(); draw(); top(); };
  const next = () => { const L = steps(); let t = editing ? "result" : L[Math.min(L.indexOf(D.step) + 1, L.length - 1)];
    if (!editing && D.step === "facs") { const u = D.facs.findIndex((f) => f.seen === false); t = u >= 0 ? "fac:" + u : D.facs.length ? "fac:0" : "result"; }
    editing = false; go(t); };
  const botLine = (t) => from === "bot" ? `<p class="dh-bot"><span><b>${esc(H.botName() || "The bot")}:</b> ${t}</span></p>` : "";
  const seg = (name, opts, val, k = "") => `<div class="seg dh-seg" role="radiogroup" aria-label="${esc(name)}" data-k="${k}">${opts.map(([v, l]) => `<button type="button" role="radio" aria-checked="${v === val}" data-v="${v}">${l}</button>`).join("")}</div>`;
  const unsure = (val, key) => `<button type="button" class="chip dh-ns" aria-pressed="${val === "u"}" data-ns="${key}">Not sure</button>`;
  const foot = (nextLbl = "Next", extra = "") => `<div class="dh-foot"><div class="cta-row"><button class="btn ghost lg" data-dh="back">Back</button><button class="btn primary lg" data-dh="next">${editing ? "Back to the result" : nextLbl}</button></div>${extra}
    <p class="dh-stop"><button class="lnk" data-dh="stop">Stop for now</button></p></div>`;
  const prog = () => { const s = D.step, part = s === "names" ? "Your two choices" : s === "reqs" || s.startsWith("req:") ? "Must&#8209;haves" : "What matters"; return `<p class="eyebrow">Compare two choices · ${part}</p>`; };

  function vNames() {
    return `${botLine("Tell me your two choices. I'll lay them out side by side. Your answers decide, not me.")}${prog()}
    <h1 tabindex="-1">What are your two choices?</h1>
    <label class="fld"><span>First choice</span><input id="dh-a" maxlength="40" autocomplete="off" value="${esc(D.a)}" placeholder="For example: Train"></label>
    <label class="fld"><span>Second choice</span><input id="dh-b" maxlength="40" autocomplete="off" value="${esc(D.b)}" placeholder="For example: Bus"></label>
    <p class="muted sm">This stays on this phone. It doesn't use your check-in, health, or tasks.</p>${foot()}`;
  }
  function vReqs() {
    return `${prog()}<h1 tabindex="-1">Is there anything a choice must have?</h1>
    <p>A must-have is a deal-breaker. If a choice doesn't have it, that choice is out. Most choices don't need one.</p>
    ${D.reqs.length ? `<ul class="dh-list">${D.reqs.map((r, i) => `<li><span>${esc(r.t)}</span><button class="lnk" data-rq-x="${i}" aria-label="Remove ${esc(r.t)}">Remove</button></li>`).join("")}</ul>` : ""}
    ${D.reqs.length < 3 ? `<label class="fld"><span>Add a must-have (optional)</span><input id="dh-rq" maxlength="40" autocomplete="off" placeholder="For example: Step-free"></label><div class="cta-row"><button class="btn ghost" data-dh="addrq">Add it</button></div>` : ""}
    ${foot(D.reqs.length ? "Next" : "No must-haves. Next")}`;
  }
  function vReq(i) {
    const r = D.reqs[i];
    return `${prog()}<h1 tabindex="-1">${esc(r.t)}</h1><p>Does each choice have this?</p>
    ${["a", "b"].map((k) => `<div class="dh-box"><h2>${N(k)}</h2>${seg(Nr(k) + ": " + r.t, [["y", "Yes"], ["n", "No"], ["u", "Not sure"]], r[k], k)}</div>`).join("")}
    <p class="muted sm">Not sure is fine. It stays not sure. It never counts as a yes.</p>${foot()}`;
  }
  function vFacs() {
    const on = D.facs.map((f) => f.t.toLowerCase());
    return `${prog()}<h1 tabindex="-1">What matters to you in this choice?</h1>
    <p>Pick up to 4. One is enough to start, and you can add more later. Keep them separate. If two mean the same thing, like price and cost, keep one.</p>
    <div class="chips" role="group" aria-label="Ideas">${SUG.map((s) => `<button type="button" aria-pressed="${on.includes(s.toLowerCase())}" data-sug="${s}">${s}</button>`).join("")}</div>
    ${D.facs.length ? `<ul class="dh-list">${D.facs.map((f, i) => `<li><span>${esc(f.t)}</span><button class="lnk" data-fc-x="${i}" aria-label="Remove ${esc(f.t)}">Remove</button></li>`).join("")}</ul>` : ""}
    ${D.facs.length < 4 ? `<label class="fld"><span>Or type your own</span><input id="dh-fc" maxlength="30" autocomplete="off" placeholder="For example: Goes with pie"></label><div class="cta-row"><button class="btn ghost" data-dh="addfc">Add it</button></div>` : `<p class="muted sm">That's 4, the most for now.</p>`}
    ${foot()}`;
  }
  function vFac(i) {
    const f = D.facs[i], lc = esc(f.t); /* factor names keep the capitals the person typed, everywhere */
    const more = !editing && D.facs.some((x, j) => j !== i && x.seen === false);
    const ask = f.want ? `How well does each choice meet "${esc(f.want)}"?` : `How well does each choice meet what you want for ${lc}?`;
    return `${prog()}<h1 tabindex="-1">${esc(f.t)}</h1>
    <div class="dh-box dh-w"><p class="eyebrow">Part 1 · About you</p><h2>How much does ${lc} matter to you?</h2>
      ${seg("How much it matters", W, f.w, "w")}<div class="chips dh-nsr">${unsure(f.w, "w")}</div></div>
    <div class="dh-box"><p class="eyebrow">Part 2 · About the choices</p>
      <label class="fld"><span>What do you want from ${lc}? (optional)</span><input id="dh-want" maxlength="40" autocomplete="off" value="${esc(f.want || "")}" placeholder="For example: quiet"></label>
      <h2>${ask}</h2>
      ${["a", "b"].map((k) => `<h3>${N(k)}</h3>${seg(Nr(k) + ": " + f.t, R, f["r" + k], "r" + k).replace("dh-seg", "dh-seg r5")}<div class="chips dh-nsr">${unsure(f["r" + k], "r" + k)}</div>`).join("")}</div>
    ${foot("Next", more ? `<div class="cta-row stack"><button class="btn ghost lg dh-peek" data-dh="peek">See where this stands</button></div>` : "")}`;
  }
  function vResult() {
    const r = window.DHCalc.evaluate(D, esc), blank = (f) => typeof f.w !== "number" && typeof f.ra !== "number" && typeof f.rb !== "number";
    const unseen = D.facs.filter((f) => f.seen === false || blank(f)), counted = D.facs.filter((f) => !unseen.includes(f));
    const work = counted.length && !["neither", "only", "only-if"].includes(r.kind) ? `<details class="fold dh-work"><summary><b>How this was worked out</b></summary>
      <p class="muted sm">Each thing: how much it matters (A little 1, Some 2, A lot 3) times how well the choice meets it (Not at all 0 up to Very well 4). Then add them up.</p>
      <ul class="dh-tbl">${counted.map((f) => `<li><b>${esc(f.t)}</b>${f.want ? ` (${esc(f.want)})` : ""}, matters ${wName(f.w).toLowerCase()}: ${N("a")} ${rName(f.ra).toLowerCase()}, ${N("b")} ${rName(f.rb).toLowerCase()}</li>`).join("")}</ul>
      ${r.totals ? `<p class="sm">Totals: ${N("a")} ${r.totals.a}, ${N("b")} ${r.totals.b}.</p>` : `<p class="muted sm">Some answers are not sure, so there's no single total.</p>`}</details>` : "";
    return `${botLine("Here's what your answers point to.")}<p class="eyebrow">Compare two choices · result</p>
    <h1 tabindex="-1">${r.head}</h1>${r.sub ? `<p>${r.sub}</p>` : ""}
    ${r.why.length ? `<ul class="dh-why">${r.why.map((w) => `<li>${w}</li>`).join("")}</ul>` : ""}
    ${r.check.length ? `<div class="dh-box dh-un"><h2>Still to check</h2><ul>${r.check.map((c) => `<li>${c}</li>`).join("")}</ul></div>` : ""}
    ${unseen.length ? `<div class="cta-row stack"><button class="btn ghost" data-edit2="fac:${D.facs.indexOf(unseen[0])}">Rate ${esc(unseen[0].t)}</button></div>` : ""}
    ${D.facs.length < 4 && !unseen.length && !["neither", "only", "only-if"].includes(r.kind) ? `<div class="cta-row stack"><button class="btn ghost" data-edit="facs">Add another thing that matters</button></div>` : ""}
    ${work}
    <p class="muted fine">This compares the answers you gave. It can't check the facts or include things you haven't added.</p>
    <details class="fold"><summary><b>Change an answer</b></summary><ul class="dh-ed">${steps().filter((s) => s !== "result" && s !== "reqs" && s !== "facs").map((s) => `<li><button class="lnk" data-edit="${s}">${s === "names" ? "The two choices" : s.startsWith("req:") ? "Must-have: " + esc(D.reqs[+s.slice(4)].t) : esc(D.facs[+s.slice(4)].t)}</button></li>`).join("")}
      <li><button class="lnk" data-edit="reqs">Add or remove a must-have</button></li><li><button class="lnk" data-edit="facs">Add or remove what matters</button></li></ul></details>
    <div class="cta-row stack"><button class="btn primary lg" data-dh="done">Finish and clear answers</button></div>
    <p class="muted sm dh-donenote">This removes this comparison from your phone. To keep it for later, tap Stop for now.</p>
    <div class="cta-row stack"><button class="btn ghost" data-dh="over">Start over</button></div>
    <p class="dh-stop"><button class="lnk" data-dh="stop">Stop for now</button></p>`;
  }
  function vStopped() {
    return `<p class="eyebrow">Compare two choices</p><h1 tabindex="-1">Saved for later</h1>
    <p>Your answers so far are saved on this phone. Nothing else was changed.</p><p>To pick up again, tap <b>Compare two choices</b> in the Toolbox${H.botOn() ? ", or <b>Help me decide</b> on the bot screen" : ""}.</p>
    <div class="cta-row stack"><button class="btn primary lg" data-dh="leave">Back to where I was</button></div>`;
  }
  function vResume() {
    return `<p class="eyebrow">Compare two choices</p><h1 tabindex="-1">You have one in progress</h1>
    <p><b>${N("a")}</b> or <b>${N("b")}</b>.</p><p class="muted sm">Saved on this phone.</p>
    <div class="cta-row stack"><button class="btn primary lg" data-dh="resume">Pick up where I left off</button><button class="btn ghost lg" data-dh="over">Start over</button></div>`;
  }
  function vOver() {
    return `<p class="eyebrow">Compare two choices</p><h1 tabindex="-1">Start over?</h1>
    <p>This clears <b>${N("a")}</b> or <b>${N("b")}</b> and starts fresh. You can undo it right after.</p>
    <div class="cta-row stack"><button class="btn primary lg" data-dh="overyes">Start over</button><button class="btn ghost lg" data-dh="overno">Keep it</button></div>`;
  }
  function view() {
    if (!D) start(from);
    if (!okStep(D.step)) D.step = "names";
    const s = D.step, V = mode === "stopped" ? vStopped() : mode === "resume" ? vResume() : mode === "over" ? vOver()
      : s === "names" ? vNames() : s === "reqs" ? vReqs() : s.startsWith("req:") ? vReq(+s.slice(4)) : s === "facs" ? vFacs() : s.startsWith("fac:") ? vFac(+s.slice(4)) : vResult();
    return `<section id="dh" class="dh">${V}</section>`;
  }
  function grab() {
    const a = $("#dh-a"), b = $("#dh-b"); if (a) D.a = a.value.trim(); if (b) D.b = b.value.trim();
    const w = $("#dh-want"); if (w && D.step.startsWith("fac:")) D.facs[+D.step.slice(4)].want = w.value.trim();
  }
  function leave() { mode = null; editing = false; H.leave(); }
  /* Header Back and swipe back: one step back inside the tool. Returns false at the first screen so the app goes back to where you came from. */
  function back() {
    if (!D) return false;
    if (mode === "over") { mode = "resume"; draw(); top(); return true; }
    if (mode) { mode = null; editing = false; return false; }
    grab(); save();
    if (editing) { editing = false; go("result"); return true; }
    const L = steps(), i = L.indexOf(D.step); if (i <= 0) return false;
    go(L[i - 1]); return true;
  }
  function click(e) {
    const t = e.target.closest("button"); if (!t || !t.closest("#dh")) return;
    const segB = t.closest(".dh-seg"); const s = D.step;
    if (segB && t.dataset.v != null) { grab();
      const v = isNaN(+t.dataset.v) ? t.dataset.v : +t.dataset.v, lbl = segB.getAttribute("aria-label");
      const k = segB.dataset.k; if (s.startsWith("req:")) D.reqs[+s.slice(4)][k] = v; if (s.startsWith("fac:")) D.facs[+s.slice(4)][k] = v;
      save(); draw(); const again = [...document.querySelectorAll(".dh-seg")].find((x) => x.getAttribute("aria-label") === lbl); again?.querySelector('[aria-checked="true"]')?.focus(); return;
    }
    if (t.dataset.ns) { grab(); const f = D.facs[+s.slice(4)], k = t.dataset.ns; f[k] = f[k] === "u" ? null : "u"; save(); draw(); $(`#dh [data-ns="${k}"]`)?.focus(); return; }
    if (t.dataset.sug) { const i = D.facs.findIndex((f) => f.t.toLowerCase() === t.dataset.sug.toLowerCase()); if (i >= 0) D.facs.splice(i, 1); else if (D.facs.length < 4) D.facs.push({ t: t.dataset.sug, w: null, ra: null, rb: null, seen: false }); save(); draw(); $(`#dh [data-sug="${t.dataset.sug}"]`)?.focus(); return; }
    if (t.dataset.rqX != null) { D.reqs.splice(+t.dataset.rqX, 1); save(); draw(); return; }
    if (t.dataset.fcX != null) { D.facs.splice(+t.dataset.fcX, 1); save(); draw(); return; }
    if (t.dataset.edit2) { editing = false; go(t.dataset.edit2); return; }
    if (t.dataset.edit) { editing = !["reqs", "facs"].includes(t.dataset.edit); go(t.dataset.edit); return; }
    const a = t.dataset.dh; if (!a) return;
    if (a === "next") { grab(); if (s === "names" && (!D.a || !D.b)) { H.toast("Type both choices first."); return; } next(); }
    else if (a === "back") { grab(); if (!back()) leave(); }
    else if (a === "stop") { grab(); if (!save(true)) { H.toast("This phone didn't let Spare Brain save, so this can't be kept for later. Your answers are still on screen."); return; } mode = "stopped"; draw(); top(); }
    else if (a === "peek") { grab(); go("result"); }
    else if (a === "leave") leave();
    else if (a === "done") { if (!clear()) { H.toast("Spare Brain couldn't clear this from your phone. Try again."); return; } D = null; undo = null; leave(); H.toast("Cleared. Nothing from this comparison is left on your phone."); }
    else if (a === "resume") { mode = null; draw(); top(); }
    else if (a === "over") { mode = "over"; draw(); top(); }
    else if (a === "overno") { mode = load() ? "resume" : null; if (!load()) save(); draw(); top(); }
    else if (a === "overyes") { undo = JSON.parse(JSON.stringify(D)); D = blank(); save(); mode = null; editing = false; draw(); top(); H.toast("Started over.", () => { if (!undo) return; D = undo; undo = null; save(); draw(); }); }
    else if (a === "addrq") { const v = $("#dh-rq").value.trim(); if (v) { D.reqs.push({ t: v, a: null, b: null }); save(); draw(); $("#dh-rq")?.focus(); } }
    else if (a === "addfc") { const v = $("#dh-fc").value.trim(); if (v && !D.facs.some((f) => f.t.toLowerCase() === v.toLowerCase())) { D.facs.push({ t: v, w: null, ra: null, rb: null, seen: false }); save(); draw(); $("#dh-fc")?.focus(); } else if (v) H.toast("That one's already on the list."); }
  }
  function bind(m) {
    const sec = $("#dh", m); if (!sec) return;
    sec.addEventListener("click", click);
    sec.addEventListener("keydown", (e) => { if (e.key !== "Enter" || e.target.tagName !== "INPUT") return; e.preventDefault(); const id = e.target.id;
      if (id === "dh-rq") $('[data-dh="addrq"]', sec)?.click(); else if (id === "dh-fc") $('[data-dh="addfc"]', sec)?.click(); else if (id === "dh-a") $("#dh-b", sec)?.focus(); else $('[data-dh="next"]', sec)?.click(); });
  }
  function start(f) { from = f === "bot" ? "bot" : "toolbox"; editing = false; undo = null; const d = load(); D = d || blank(); mode = d && d.step !== "names" ? "resume" : null; }
  return { view, bind, back, start, from: () => from, KEY };
};
