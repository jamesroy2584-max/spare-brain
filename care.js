/* Auto care (v106). Check-in answers add small care tasks to the list, and a later check-in that
   shows improvement removes them. Hysteresis: a rule adds at one level and only clears at a better one,
   so a borderline answer keeps what's there instead of flip-flopping. Unknown or skipped answers never clear. */
window.NMCare = function (C) {
  const H = (sr, x) => (sr.head || []).includes(x), T = (sr, x) => (sr.tags || []).includes(x);
  /* v305: the head question and the tap-any list are on the optional last screen. A skipped screen is not
     an answer. Head rules clear only when the head question was answered; tap-any rules never clear from a
     check-in, because not tapping something doesn't mean it's done. */
  const HA = (sr) => (sr.head || []).length > 0;
  // [id, title, mins, eff, imp, cat, guide, window [startHour, endHour) or null, add(sr) -> reason|null, clear(sr) -> reason|null, steps]
  const R = [
    ["pain", "Pain care: heat or ice, then lie down 20 min", 20, 1, 3, "selfcare", "pain", null,
      (s) => s.pain >= 6 ? `pain ${s.pain}` : s.body === 3 ? "a bad body day" : null,
      (s) => s.pain != null && s.pain <= 4 && s.body != null && s.body < 3 ? `pain down to ${s.pain}` : s.pain == null && s.body === 1 ? "body feeling OK" : null,
      "Heat or ice, whichever usually helps\nMeds if they're due\nLie down 20 minutes, phone face down"],
    ["cool", "Cool down: cold drink, fan, cool cloth", 10, 1, 3, "selfcare", "msheat", null,
      (s) => T(s, "Too hot") || T(s, "Overheating") ? "too hot" : null, () => null,
      "Cold drink, sip it\nFan on you, or AC\nCool wet cloth on neck and wrists\nOld symptoms flaring in heat usually ease once you cool"],
    ["meds", "Take your meds", 2, 1, 3, "medical", "meds", null,
      (s) => T(s, "Meds not taken") ? "meds not taken" : null, () => null, ""],
    ["rest", "Rest 20 minutes, lying down", 20, 1, 3, "selfcare", "fatigue", null,
      (s) => s.fuel === 1 ? "low energy" : T(s, "Wiped out") ? "wiped out" : null,
      (s) => s.fuel >= 2 && !T(s, "Wiped out") ? "energy back up" : null,
      "Somewhere cool\nTimer for 20 minutes\nNo screens if you can stand it"],
    ["eat", "Eat something easy", 10, 1, 3, "selfcare", "hungry", null,
      (s) => H(s, "hungry") || T(s, "Haven't eaten") ? "haven't eaten" : null,
      (s) => HA(s) && !H(s, "hungry") && !T(s, "Haven't eaten") ? "not hungry now" : null, "Something gentle on your stomach\nGlass of water with it"],
    ["water", "Drink a glass of water", 2, 1, 2, "selfcare", null, null,
      (s) => s.body >= 2 || s.fuel === 1 ? (s.body >= 2 ? "pain or symptoms" : "low energy") : null,
      (s) => s.body === 1 && (s.fuel == null || s.fuel >= 2) ? "body feeling OK" : null, ""],
    ["breathe", "Breathe slow for 2 minutes", 3, 1, 3, "selfcare", "anxious", null,
      (s) => H(s, "anxious") ? "anxious" : null, (s) => HA(s) && !H(s, "anxious") ? "not anxious now" : null, "In for 4, out for 6\nOr open Breathe in Toys"],
    ["dump", "Write down everything on your mind, then circle one thing", 5, 1, 3, "selfcare", "overwhelmed", null,
      (s) => H(s, "overwhelmed") || H(s, "scattered") ? (H(s, "overwhelmed") ? "overwhelmed" : "scattered") : null,
      (s) => HA(s) && !H(s, "overwhelmed") && !H(s, "scattered") ? "head clearer" : null, "Everything on paper or in a note\nCircle the one that matters most\nThat's it"],
    ["start", "Spend two minutes on the smallest task", 2, 1, 2, "selfcare", "cantstart", null,
      (s) => H(s, "cantstart") ? "can't get started" : null, (s) => HA(s) && !H(s, "cantstart") ? "got moving" : null, "Pick the smallest piece\nSet 2 minutes\nStopping after is allowed"],
    ["nap", "Short rest or nap, 20 min", 20, 1, 2, "selfcare", "fatigue", [9, 15],
      (s) => s.sleep === 1 ? "bad sleep" : null, (s) => s.sleep >= 2 ? "slept better" : null, "Before 3 PM so tonight isn't wrecked\nSet an alarm"],
    ["wind", "Wind down: screens off, lights low", 15, 1, 2, "selfcare", "sleep", [20, 29],
      (s) => s.sleep === 1 || H(s, "sleep") ? (H(s, "sleep") ? "can't sleep" : "bad sleep") : null,
      (s) => s.sleep >= 2 && HA(s) && !H(s, "sleep") ? "sleep back on track" : null, "Phone across the room\nCool room\nSame time as last night"],
    ["reach", "Message someone you like", 5, 1, 2, "social", "lonely", null,
      (s) => H(s, "lonely") ? "lonely" : null, (s) => HA(s) && !H(s, "lonely") ? "less lonely" : null, "One line is plenty"],
    ["wash", "Quick wash-up, sitting is fine", 10, 2, 2, "selfcare", null, null,
      (s) => T(s, "Haven't showered") ? "haven't showered" : null, () => null, "Washcloth counts\nShower chair counts"],
    ["teeth", "Brush your teeth", 3, 1, 2, "selfcare", null, null,
      (s) => T(s, "Teeth not brushed") ? "teeth not brushed" : null, () => null, ""],
  ];
  const MAX = 4, LIFE = 16 * 3600e3, REDO = 3 * 3600e3;
  const st = () => { const S = C.S(); S.care = Object.assign({ on: true, off: [] }, S.care || {}); return S.care; };
  const name = (id) => R.find((r) => r[0] === id)?.[1] || id;
  // Drop care tasks that are stale (open too long, or finished a while ago). Called on render.
  function tidy() {
    const S = C.S(), now = Date.now(), n = S.tasks.length;
    let ch = false;
    /* v305: a finished care task the person changed becomes a normal finished task, kept like their own
       tasks until they use Clear done. Nothing is deleted. */
    for (const t of S.tasks) if (t.care && t.mine && t.done && now - t.done >= LIFE) { delete t.care; delete t.careWhy; ch = true; }
    S.tasks = S.tasks.filter((t) => !t.care || t.mine || (t.done ? now - t.done < LIFE : now - t.created < LIFE)); /* v303: never clear a care task the person changed */
    if (ch || S.tasks.length !== n) C.save();
  }
  function run(sr) {
    const S = C.S(), c = st(), out = { add: [], keep: [], gone: [] }; if (!c.on) return out;
    tidy(); const U = { add: [], gone: [] }, at0 = S.tasks.slice(); /* v339: what Undo needs, kept out of the check-in itself */
    const open = () => S.tasks.filter((t) => t.care && !t.done);
    for (const t of open()) { const r = R.find((x) => x[0] === t.care); if (!r) continue; const why = r[9](sr);
      if (why && !r[8](sr) && !t.mine) { U.gone.push({ t: JSON.parse(JSON.stringify(t)), i: at0.indexOf(t) }); S.tasks = S.tasks.filter((x) => x !== t); out.gone.push([r[1], why]); } else out.keep.push(t.mine ? `${t.title} (you changed it, so it stays)` : r[1]); }
    for (const r of R) {
      if (c.off.includes(r[0]) || open().length >= MAX) continue;
      if (["meds", "eat", "water", "wash", "teeth"].includes(r[0]) && C.covered?.(r[0])) continue; // a daily routine already has it
      const why = r[8](sr); if (!why || open().some((t) => t.care === r[0])) continue;
      if (S.tasks.some((t) => t.care === r[0] && t.done && Date.now() - t.done < REDO)) continue; // just did it
      S.tasks.unshift(C.newTask({ title: r[1], mins: r[2], eff: r[3], imp: r[4], cat: r[5], guide: r[6] || null, win: r[7], due: C.today(), care: r[0],
        notes: r[10], careWhy: why }));
      U.add.push(S.tasks[0]);
      out.add.push([r[1], why]);
    }
    U.add = JSON.parse(JSON.stringify(U.add)); C.save(); out.undo = U; return out;
  }
  const li = (a) => a.map(([t, w]) => `<li><b>${C.esc(t)}</b> <span class="muted sm">(${C.esc(w)})</span></li>`).join("");
  function card(sr) {
    const o = sr.care; if (!o || !(o.add.length || o.gone.length || o.keep.length)) return "";
    return `<section class="care-box" aria-label="Auto care"><h2>Taken care of</h2>
      ${o.add.length ? `<p class="sm">Added to your list:</p><ul class="care-l">${li(o.add)}</ul>` : ""}
      ${o.gone.length ? `<p class="sm">Cleared, you're doing better:</p><ul class="care-l">${li(o.gone)}</ul>` : ""}
      ${o.keep.length ? `<p class="sm muted">Still on your list: ${o.keep.map(C.esc).join(", ")}.</p>` : ""}
      <p class="sm muted">Change what gets added in Settings. Not medical advice.</p></section>`;
  }
  function settings() {
    const c = st();
    return `<h2>Auto care from check-in</h2>
      <p class="muted">Your check-in answers add small care tasks, like water when you're hurting or a wind-down when sleep was bad. A later check-in that shows you're better clears them. Skipped questions never count as better. Things you tapped, like meds or a shower, stay until you mark them done. Anything left clears itself by tomorrow, unless you changed it. Not medical advice.</p>
      <label class="bak-tog"><input type="checkbox" id="care-on" ${c.on ? "checked" : ""}> Add care tasks for me</label>
      ${c.on ? `<div class="care-set">${R.map((r) => `<label class="bak-tog"><input type="checkbox" data-care="${C.esc(r[0])}" ${c.off.includes(r[0]) ? "" : "checked"}> ${C.esc(r[1])}</label>`).join("")}</div>` : ""}`;
  }
  function bind(m) {
    const on = m.querySelector("#care-on"); if (on) on.onchange = () => { st().on = on.checked; C.save(); C.rerender(); };
    m.querySelectorAll("[data-care]").forEach((b) => b.onchange = () => { const c = st(), k = b.dataset.care; c.off = b.checked ? c.off.filter((x) => x !== k) : [...new Set([...c.off, k])]; C.save(); });
  }
  return { run, tidy, card, settings, bind, R, name };
};
