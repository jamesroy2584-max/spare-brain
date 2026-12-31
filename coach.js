/* Coach and nurse (v107). Two jobs, both about making the choice for you:
   1. "Tell me what to do": one task on screen, picked for you. Done, Not now, Edit details, or Break.
      Rest is opt-in (v317): "I need a break" on every task. No automatic rest screen after a set number of tasks, and rest lasts until "I'm back".
   2. "Checking on you": 90 minutes to 10 hours after a rough check-in, one question: better, same, or worse?
      Better clears the matching care tasks. Same gives the next thing to try. Worse shows when to call.
   Not medical advice. */
window.NMCoach = function (C) {
  const $ = (s, m = document) => m.querySelector(s), esc = (s) => C.esc(s);
  let skip = new Set(), brk = false, nDone = 0, pin = null;
  const cx = () => (C.ctx ? C.ctx() : { fresh: true, ctx: C.S().ctx });
  const LINES = ["One thing. That's the whole job right now.", "Small counts. Start it badly if you have to.", "Not now is always fine.", "This one's picked. No deciding needed."];
  const line = () => LINES[(nDone + skip.size) % LINES.length];
  // v151: a task with a set time today waits until 15 minutes before it. "Just tell me what to do" means now, not soon.
  const EARLY = 15, tooSoon = (t) => { const l = C.left(t); return l != null && l > EARLY; };
  // v294: after Edit details, the same task stays on screen even if the edit means it no longer fits right now. It says why, instead of quietly swapping in a different task.
  function pick() { if (pin) { const P = C.ranked(cx().ctx).find((r) => r.t.id === pin && !r.t.done); if (P) return P; pin = null; }
    const L = C.ranked(cx().ctx).filter((r) => r.fits && !skip.has(r.t.id) && !tooSoon(r.t) && !C.anyTime?.(r.t)); return L.find((r) => C.nowDate?.(r.t)) || L.find((r) => r.t.care) || L[0] || null; } // a timed date that is about to start comes before anything else
  // a date with no set time gets a line, not a "do this now": the app can't know when it starts, and it would come back first every time
  const anyLine = () => { const L = C.anyTimes?.() || []; return L.length ? `<p class="co-meta co-next"><b>Also today, no set time:</b> ${esc(L.slice(0, 3).map((t) => t.title).join(", "))}${L.length > 3 ? `, and ${L.length - 3} more` : ""}.</p>` : ""; };
  function nextTimed() { return C.ranked(cx().ctx).filter((r) => r.fits && !skip.has(r.t.id) && tooSoon(r.t)).map((r) => r.t).sort((a, b) => C.left(a) - C.left(b))[0] || null; }
  function view() {
    const head = `<p class="muted sm co-n">${nDone ? `${nDone} done this round` : "Coach"}</p>`;
    if (brk) {
      return `<section class="coach">${head}<p class="eyebrow">Break</p><h1 class="co-t">Resting</h1>
        <p class="co-why">Rest as long as you like. Lie down or sit somewhere comfortable. Put the screen down if that helps. Tap I'm back when you're ready.</p>
        <div class="co-acts"><button class="btn primary xl" id="co-back">I'm back</button><button class="btn ghost lg" id="co-breathe">Breathe with me</button></div></section>`;
    }
    const r = pick();
    const nx = r ? null : nextTimed(), X = cx();
    const basis = `<p class="co-meta co-basis">${X.fresh ? `Based on your check-in ${esc(X.ago)}.${(X.ctx?.est || []).length ? ` You skipped ${X.ctx.est.length > 1 ? "time and energy" : esc(X.ctx.est[0])}, so I guessed ${X.ctx.est.length > 1 ? "those" : "that"}.` : ""}` : "No recent check-in, so I looked for something short and easy."} <button class="linkish" id="co-upd">Update</button></p>`;
    if (!r && C.empty?.()) return `<section class="coach">${head}<p class="eyebrow">Your List is empty</p><h1 class="co-t">Nothing to do on your List</h1>
      <p class="co-why">That's allowed. If you want something, rest counts, and so does a slow breath.</p>
      <div class="co-acts"><button class="btn primary xl" id="co-breathe">Breathe with me</button><button class="btn ghost lg" id="co-guides">Browse guides</button><button class="btn ghost lg" id="co-upd2">Check in</button><button class="btn ghost lg" id="co-stop">Done for now</button></div></section>`;
    if (!r) return `<section class="coach">${head}<p class="eyebrow">All set</p><h1 class="co-t">Nothing else fits right now</h1>
      ${nx ? `<p class="co-meta">Next up at ${esc(C.at(nx))}: ${esc(nx.title)}, in ${esc(C.inMins(C.left(nx)))}. I'll hand it to you when it's time.</p>` : ""}${anyLine()}
      <p class="co-why">${nDone ? `You did ${nDone}. That's the day handled. ` : ""}Rest counts as doing something. Nothing was skipped or marked late.</p>${basis}
      <div class="co-acts"><button class="btn primary xl" id="co-stop">Done for now</button><button class="btn ghost lg" id="co-breathe">Breathe with me</button>${skip.size ? `<button class="btn ghost lg" id="co-reset">Show the ones I passed on</button>` : ""}</div></section>`;
    const t = r.t, steps = (t.notes || "").split("\n").map((s) => s.trim()).filter(Boolean).slice(0, 4), g = t.guide && C.guide(t.guide);
    const pinNo = pin === t.id && (!r.fits || tooSoon(t)) ? [...r.why.filter((w) => !w.up).map((w) => w.txt), ...(tooSoon(t) ? [`It has a set time of ${C.at(t)}. This screen hands you timed tasks 15 minutes before their time`] : [])] : [];
    const why = r.why.find((w) => w.up && w.k === "care") || r.why.find((w) => w.up && w.k === "due") || r.why.find((w) => w.up);
    return `<section class="coach">${head}<p class="eyebrow">${C.isEv?.(t) ? "In your Dates today" : C.long?.(t) ? "Work on part of this" : "Do this one"}</p>
      <h1 class="co-t">${esc(t.title)}</h1>
      ${C.meta ? `<p class="co-meta co-meta2">${C.meta(t)}</p>${why && why.k !== "due" ? `<p class="co-meta co-why2">${esc(why.txt.replace(/\. (Clears|You changed).*$/, ""))}</p>` : ""}` : `<p class="co-meta">${esc(C.fmtMins(C.effMins(t)))}${why ? " · " + esc(why.txt.replace(/\. (Clears|You changed).*$/, "")) : ""}</p>`}
      ${pinNo.length ? `<div class="co-pin"><p><b>Saved. After your changes, this task doesn't fit your check-in right now:</b> ${esc([...new Set(pinNo)].join(". "))}.</p><p>It's still on your List. Tap Done if you do it anyway, or Not now to see a task that fits.</p></div>` : ""}
      ${steps.length ? `<ol class="co-steps">${steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>` : ""}
      ${(() => { const c = C.coming?.(t.id); return c ? `<p class="co-meta co-next"><b>Later today:</b> ${esc(c.title)} at ${esc(C.at(c))}, in ${esc(C.inMins(C.left(c)))}.</p>` : ""; })()}${anyLine()}
      <p class="co-why muted">${esc(line())}</p>${pin === t.id ? "" : basis}
      ${C.hc?.(t) && !steps.length ? `<p class="co-why">One question at a time: meds, food, pain, anything new, skin, mood. About 2 minutes.</p>` : ""}
      <div class="co-acts">${C.hc?.(t) ? `<button class="btn primary xl" data-dc data-id="${esc(t.id)}">Walk me through it</button><button class="btn ghost lg" id="co-done" data-id="${esc(t.id)}">Already did it</button>` : C.long?.(t) ? `<button class="btn primary xl" id="co-start" data-id="${esc(t.id)}">${esc(C.workLbl(t))}</button><button class="btn ghost lg" id="co-work" data-id="${esc(t.id)}">I worked on it</button><button class="btn ghost lg" id="co-done" data-id="${esc(t.id)}">Whole project done</button>` : `<button class="btn primary xl" id="co-done" data-id="${esc(t.id)}">Done</button>`}
        ${C.fit?.(t) ? `<button class="btn ghost lg" data-dc data-id="${esc(t.id)}">Open the exercise</button>` : ""}${C.hc?.(t) || C.long?.(t) || t.ev ? "" : `<button class="btn ghost lg" id="co-start" data-id="${esc(t.id)}">Start a timer</button>`}
        ${g && !C.inlineGuide ? `<button class="btn ghost lg" data-guide="${esc(g.id)}">How to: ${esc(g.title)}</button>` : ""}
        <button class="btn ghost lg" id="co-skip" data-id="${esc(t.id)}">Not now</button>${C.edit ? `<button class="btn ghost lg" id="co-edit" data-id="${esc(t.id)}">Edit details</button>` : ""}
        <button class="btn ghost lg" id="co-brk">I need a break</button></div></section>`;
  }
  function bind(m) {
    const on = (id, f) => { const b = $("#" + id, m); if (b) b.onclick = () => f(b); };
    on("co-stop", () => { pin = null; nDone = 0; C.go("brief"); });
    on("co-reset", () => { skip.clear(); C.render(); });
    on("co-back", () => { brk = false; C.render(); });
    on("co-breathe", () => C.toy("breathe"));
    on("co-upd", () => { pin = null; C.checkin?.(); }); on("co-upd2", () => { pin = null; C.checkin?.(); }); on("co-guides", () => C.guides?.());
    on("co-brk", () => { brk = true; C.render(); });
    on("co-skip", (b) => { pin = null; skip.add(b.dataset.id); C.render(); });
    on("co-edit", (b) => { const t = C.task(b.dataset.id); if (t && C.edit) { pin = t.id; C.edit(t); } });
    on("co-work", (b) => { pin = null; skip.add(b.dataset.id); C.worked(C.task(b.dataset.id)); });
    on("co-start", (b) => C.focus(C.task(b.dataset.id)));
    on("co-done", (b) => { const t = C.task(b.dataset.id); if (!t) return; const go = (o) => { pin = null; nDone++; if (!C.complete(t, o)) nDone--; }; if (C.withOcc) C.withOcc(t, go); else go(); });
    C.bindGuides(m);
  }
  function open() { skip = new Set(); pin = null; C.go("coach"); }
  const btn = (cls = "primary", d) => `<button class="btn ${cls} xl co-open" data-coach${d ? ` aria-describedby="${d}"` : ""}>Just tell me what to do</button>`;

  // ---- nurse follow-up ----
  const ISSUE = (sr) => sr.pain >= 6 || sr.body === 3 ? "pain" : (sr.head || []).includes("anxious") ? "anx" : (sr.head || []).includes("overwhelmed") ? "over" : sr.fuel === 1 ? "tired" : null;
  const Q = { pain: ["How's the pain now?", ["pain", "water", "rest", "cool"], "mspainflare"], anx: ["How's the anxiety now?", ["breathe"], "anxious"], over: ["How's your head now?", ["dump", "breathe"], "overwhelmed"], tired: ["How's your energy now?", ["rest", "water"], "msfatigue"] };
  function due() {
    const S = C.S(), sr = S.lastSitrep; if (!sr || !sr.at) return null;
    const age = Date.now() - sr.at, k = ISSUE(sr); if (!k || age < 90 * 6e4 || age > 10 * 3600e3) return null;
    const n = S.nurse || {}; if (n.for === sr.at && (n.ans === "better" || n.ans === "worse" || (n.snooze || 0) > Date.now())) return null;
    return { sr, k };
  }
  function card() {
    const S = C.S(), n = S.nurse || {};
    if (n.show && n.ans && n.for === S.lastSitrep?.at && !(n.ans === "same" && (n.snooze || 0) <= Date.now()) && Date.now() - (n.t || 0) < 12 * 3600e3) return result(n);
    const d = due(); if (!d) return "";
    const ago = Math.round((Date.now() - d.sr.at) / 36e5 * 2) / 2;
    return `<section class="nurse" aria-label="Checking on you"><p class="eyebrow">Checking on you</p>
      <h2>${esc(Q[d.k][0])}</h2><p class="muted sm">You checked in rough about ${ago} hour${ago === 1 ? "" : "s"} ago.</p>
      <div class="nurse-b"><button class="btn primary lg" data-nu="better">Better</button><button class="btn ghost lg" data-nu="same">About the same</button><button class="btn ghost lg" data-nu="worse">Worse</button></div></section>`;
  }
  function result(n) {
    const x = `<button class="btn ghost sm" data-nu="ok">Got it</button>`;
    if (n.ans === "better") return `<section class="nurse good"><p class="eyebrow">Checking on you</p><h2>Good. Keep it easy anyway.</h2>
      <p class="sm">${n.cleared ? `Cleared from your list: ${esc(n.cleared)}. ` : ""}Feeling better is when people overdo it and pay tomorrow. Pick one thing, then rest.</p><div class="nurse-b">${btn("ghost")}${x}</div></section>`;
    if (n.ans === "same") { const g = C.guide(Q[n.k][2]);
      return `<section class="nurse"><p class="eyebrow">Checking on you</p><h2>Same is OK. Try the next thing.</h2>
      <p class="sm">I'll ask again in 2 hours.${g ? ` Next step: the guide below.` : ""}</p><div class="nurse-b">${g ? `<button class="btn primary lg" data-guide="${esc(g.id)}">${esc(g.title)}</button>` : ""}${x}</div></section>`; }
    return `<section class="nurse bad" role="alert"><p class="eyebrow">Checking on you</p><h2>Worse. Here's when to call.</h2>
      <ul class="nurse-l"><li><b>Call 911 now</b> for sudden weakness or numbness on one side, face drooping, trouble speaking, sudden vision loss, the worst headache of your life, chest pain, or trouble breathing.</li>
      ${window.meOn && !window.meOn("ms") ? `<li><b>Call your doctor today</b> if a new symptom, or an old one clearly worse, has lasted more than 24 hours.</li>` : `<li><b>Call your neurologist today</b> if a new symptom, or an old one clearly worse, has lasted more than 24 hours with no fever or infection. That can be a relapse.</li>`}
      <li><b>Hot, sick, or have an infection?</b> Old symptoms can flare and fade once you cool down or get treated. Cool off first, then recheck.</li>
      <li><b>Pain 8 or more and nothing helps?</b> Call your doctor's after-hours line.</li></ul>
      <div class="nurse-b"><a class="btn sos lg" href="tel:911">Call 911</a>${window.meOn && !window.meOn("ms") ? "" : `<button class="btn ghost lg" data-guide="msrelapse">Relapse or not?</button>`}<button class="btn ghost lg" data-guide="stroke">Stroke check</button>${x}</div>
      <p class="muted sm">Not medical advice. If you're unsure, calling is the right call.</p></section>`;
  }
  function bindCard(m) {
    m.querySelectorAll("[data-nu]").forEach((b) => b.onclick = () => {
      const S = C.S(), sr = S.lastSitrep, a = b.dataset.nu;
      if (a === "ok") { S.nurse = { ...(S.nurse || {}), show: false }; C.save(); C.render(); return; }
      const k = ISSUE(sr), n = { for: sr.at, k, t: Date.now(), show: true };
      if (a === "better") { const ids = Q[k][1], gone = S.tasks.filter((t) => t.care && !t.done && !t.mine && ids.includes(t.care)); /* v303: keep care tasks the person changed */ S.tasks = S.tasks.filter((t) => !gone.includes(t)); n.ans = "better"; n.cleared = gone.map((t) => t.title).join(", "); }
      else if (a === "same") { n.ans = "same"; n.snooze = Date.now() + 2 * 3600e3; }
      else n.ans = "worse";
      S.nurse = n; C.save(); C.render();
    });
    m.querySelectorAll("[data-coach]").forEach((b) => b.onclick = open);
    C.bindGuides(m);
  }
  return { view, bind, open, btn, card, bindCard, due, _reset: () => { skip = new Set(); pin = null; brk = false; nDone = 0; } };
};
