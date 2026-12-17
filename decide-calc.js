/* v318: the math for "Compare two choices" (agreed design: mock revision 3, short headline). Pure: takes the answers, returns the result. No storage, no network.
   Answers: { a, b, reqs: [{ t, a, b }], facs: [{ t, w, ra, rb, want, seen }] }
   reqs a/b: "y" | "n" | anything else = not sure.   w: 1-3, ra/rb: 0-4, anything else = not sure.
   seen === false means the person hasn't reached that factor's screen yet (they tapped "See where this stands"). */
(function (root) {
  const W = [[1, "A little"], [2, "Some"], [3, "A lot"]];
  const R = [[0, "Not at all"], [1, "A little"], [2, "Somewhat"], [3, "Well"], [4, "Very well"]];
  const known = (v) => typeof v === "number";
  const wName = (w) => (W.find((x) => x[0] === w) || [0, "Not sure"])[1];
  const rName = (r) => (R.find((x) => x[0] === r) || [0, "Not sure"])[1];
  const jn = (L) => (L.length > 1 ? L.slice(0, -1).join(", ") + " or " + L[L.length - 1] : L[0]);
  const jnAnd = (L) => (L.length > 1 ? L.slice(0, -1).join(", ") + " and " + L[L.length - 1] : L[0]);

  /* Difference A minus B. Each factor adds w x (ra - rb). The weight is ONE value per factor, shared by both choices.
     Every unknown appears once and only multiplies other values, so the lowest and highest possible difference
     are always at a corner (each unknown at its lowest or highest). Checking every corner is exact. */
  function range(facs) {
    const U = [];
    facs.forEach((f, i) => { if (!known(f.w)) U.push([i, "w"]); if (!known(f.ra)) U.push([i, "ra"]); if (!known(f.rb)) U.push([i, "rb"]); });
    let lo = Infinity, hi = -Infinity;
    for (let m = 0; m < 1 << U.length; m++) {
      let d = 0;
      facs.forEach((f, i) => {
        const pick = (key, a, b) => { const j = U.findIndex(([x, y]) => x === i && y === key); return j < 0 ? f[key] : (m >> j) & 1 ? b : a; };
        d += pick("w", 1, 3) * (pick("ra", 0, 4) - pick("rb", 0, 4));
      });
      lo = Math.min(lo, d); hi = Math.max(hi, d);
    }
    if (!facs.length) lo = hi = 0;
    return { lo, hi, U };
  }

  function evaluate(D, esc = (s) => String(s)) {
    const N = (k) => esc(D[k] || (k === "a" ? "Choice 1" : "Choice 2"));
    const T = (s) => esc(s);
    const st = (k) => ({ out: D.reqs.filter((r) => r[k] === "n"), unsure: D.reqs.filter((r) => r[k] !== "y" && r[k] !== "n") });
    const S = { a: st("a"), b: st("b") };
        const res = { kind: "", w: null, head: "", sub: "", why: [], check: [], soFar: false, totals: null, lo: null, hi: null };
    const noLine = (k, r) => `${N(k)}: you said no to "${T(r.t)}".`;
    const reqList = (L) => jnAnd(L.map((r) => `"${T(r.t)}"`));
    const checkLines = (skip) => ["a", "b"].forEach((k) => { if (k === skip || S[k].out.length) return; S[k].unsure.forEach((r) => res.check.push(`Does ${N(k)} have "${T(r.t)}"? You said not sure.`)); });

    /* 1. Must-haves come first */
    if (S.a.out.length && S.b.out.length) {
      res.kind = "neither";
      res.head = "Neither choice has all your must-haves.";
      res.why = [...S.a.out.map((r) => noLine("a", r)), ...S.b.out.map((r) => noLine("b", r))];
      res.sub = "You could look for a third option, or check whether each must-have really is one.";
      return res;
    }
    if (S.a.out.length || S.b.out.length) {
      const l = S.a.out.length ? "a" : "b", w = l === "a" ? "b" : "a";
      res.w = w; res.why = S[l].out.map((r) => noLine(l, r));
      const mc = "Must-haves come first, so your ratings didn't decide this.";
      res.head = `${N(l)} is ruled out.`; /* short headline; the must-have detail goes underneath */
      if (!S[w].unsure.length) { res.kind = "only"; res.sub = `${N(w)} has all your must-haves. ${mc}`; }
      else {
        res.kind = "only-if"; res.sub = `${N(w)} still needs ${reqList(S[w].unsure)} checked. ${mc}`;
        res.why.push(`If ${N(w)} doesn't have ${S[w].unsure.length > 1 ? "all of these" : "it"}, neither choice works.`);
        checkLines(l);
      }
      return res;
    }

    /* 2. Preferences, only between choices that are still in.
       "Not rated yet" = the person hasn't reached that factor (See where this stands) or gave it no answers at all.
       Rated factors decide the headline. Unrated ones are then tested at every corner: if they could flip it,
       the headline says "So far" and names them. If they can't, the answer stands. */
    const blank = (f) => !known(f.w) && !known(f.ra) && !known(f.rb);
    const rated = D.facs.filter((f) => f.seen !== false && !blank(f)), unrated = D.facs.filter((f) => f.seen === false || blank(f));
    res.soFar = false;
    if (!rated.length) {
      res.kind = "none"; res.head = "Nothing to compare yet.";
      res.sub = unrated.length ? "Rate at least one thing that matters to get an answer." : "Add one thing that matters to get an answer.";
      checkLines(); return res;
    }
    const g = range(rated), gAll = range(D.facs); res.lo = g.lo; res.hi = g.hi; res.loAll = gAll.lo; res.hiAll = gAll.hi;
    const decided = (x) => x.lo > 0 || x.hi < 0;
    const canFlip = unrated.length > 0 && !(decided(gAll) || (gAll.lo === 0 && gAll.hi === 0));
    const unratedLine = (flip) => { if (!unrated.length) return; const n = jnAnd(unrated.map((f) => T(f.t))), many = unrated.length > 1;
      res.why.push(flip ? `Not rated yet: ${n}. ${many ? "They" : "It"} could change this.` : `Not rated yet: ${n}. Whatever you pick for ${many ? "them" : "it"}, the answer stays the same.`); };
    if (!g.U.length) res.totals = { a: rated.reduce((s, f) => s + f.w * f.ra, 0), b: rated.reduce((s, f) => s + f.w * f.rb, 0) };
    const C = rated.map((f) => ({ f, ok: known(f.w) && known(f.ra) && known(f.rb), c: known(f.w) && known(f.ra) && known(f.rb) ? f.w * (f.ra - f.rb) : 0 }));
    const diffWord = (d) => (d >= 3 ? "much better" : d === 2 ? "better" : "a little better");

    if (decided(g)) {
      const w = g.lo > 0 ? "a" : "b", l = w === "a" ? "b" : "a", s = w === "a" ? 1 : -1;
      res.w = w; res.soFar = canFlip;
      const pre = res.soFar ? "So far, by your answers" : "By your answers";
      if (!S[w].unsure.length) { res.kind = "win"; res.head = `${pre}: ${N(w)}.`; }
      else {
        res.kind = "win-if"; res.head = `${pre}: ${N(w)}.`; /* short headline; the must-have detail goes underneath */
        res.sub = `This depends on ${N(w)} having ${reqList(S[w].unsure)}. ` + (S[l].unsure.length ? `If it doesn't, check ${N(l)}'s must-haves too. You weren't sure about those either.` : `If it doesn't, ${N(l)} is the one with all your must-haves.`);
      }
      const pro = C.filter((x) => x.ok && x.c * s > 0).sort((x, y) => Math.abs(y.c) - Math.abs(x.c));
      pro.slice(0, 2).forEach((x) => res.why.push(`${T(x.f.t)} matters ${wName(x.f.w).toLowerCase()} to you, and ${N(w)} meets it ${diffWord(Math.abs(x.f.ra - x.f.rb))} (${rName(x.f["r" + w])} vs ${rName(x.f["r" + l])}).`));
      C.filter((x) => x.ok && x.c * s < 0).forEach((x) => res.why.push(`${N(l)} meets ${T(x.f.t)} better, but ${x.f.w === 1 ? "that matters a little to you, so it counted less" : "not by enough to change the answer"}.`));
      C.filter((x) => x.ok && x.c === 0 && x.f.w >= 2).forEach((x) => res.why.push(`${T(x.f.t)} matters ${wName(x.f.w).toLowerCase()}, but you rated both the same, so it didn't change anything.`));
      if (g.U.length) res.why.push(`You weren't sure about ${g.U.length === 1 ? "one answer" : "some answers"}. Whatever ${g.U.length === 1 ? "it turns out to be" : "they turn out to be"}, the answer stays the same.`);
      unratedLine(canFlip);
      /* Must-have checks only when the answer could depend on them: the winner's own are in the headline;
         the other choice's matter only if the winner might drop out. */
      if (res.kind === "win-if") checkLines(w);
      return res;
    }
    if (g.lo === 0 && g.hi === 0) {
      res.kind = "tie"; res.soFar = canFlip;
      res.head = canFlip ? "So far, your ratings give these the same total." : "Your ratings give these the same total.";
      res.sub = "Either may work based on these answers.";
      C.filter((x) => x.ok && x.c).forEach((x) => res.why.push(`${T(x.f.t)} matters ${wName(x.f.w).toLowerCase()} to you, and ${N(x.c > 0 ? "a" : "b")} meets it better.`));
      const ua = S.a.unsure.length, ub = S.b.unsure.length;
      if (ua && !ub) res.why.push(`Only ${N("b")} has every must-have confirmed.`);
      if (ub && !ua) res.why.push(`Only ${N("a")} has every must-have confirmed.`);
      unratedLine(canFlip); checkLines(); return res;
    }
    /* 3. Not settled: answers marked Not sure can push it either way (or to a tie) */
    res.kind = "open"; res.head = "Not settled yet.";
    const qOf = ([i, k]) => { const f = rated[i]; return k === "w" ? `how much ${T(f.t)} matters to you` : `how well ${N(k === "ra" ? "a" : "b")} meets ${T(f.t)}`; };
    if (g.U.length === 1 && !unrated.length) {
      const [i, k] = g.U[0], f = rated[i], opts = k === "w" ? W : R, by = { a: [], b: [], t: [] };
      opts.forEach(([v, lab]) => {
        const d = rated.reduce((s2, x, j) => { const w = j === i && k === "w" ? v : x.w, ra = j === i && k === "ra" ? v : x.ra, rb = j === i && k === "rb" ? v : x.rb; return s2 + w * (ra - rb); }, 0);
        by[d > 0 ? "a" : d < 0 ? "b" : "t"].push(lab.toLowerCase());
      });
      res.sub = `It depends on one answer you weren't sure about: ${qOf(g.U[0])}.`;
      const cond = (L) => (k === "w" ? `If ${T(f.t)} matters ${jn(L)} to you` : `If ${N(k === "ra" ? "a" : "b")} meets it ${jn(L)}`);
      const order = []; opts.forEach(([, lab]) => { const k2 = ["a", "b", "t"].find((x) => by[x].includes(lab.toLowerCase())); if (!order.includes(k2)) order.push(k2); }); /* lowest value first */
      order.forEach((k2) => res.why.push(k2 === "t" ? `${cond(by.t)}, they tie.` : `${cond(by[k2])}, ${N(k2)} comes out ahead.`));
      res.split = by;
    } else {
      res.sub = "It depends on answers you weren't sure about. Finding these out could settle it, but one answer alone may not be enough.";
      g.U.forEach((u) => res.why.push(`Not sure: ${qOf(u)}.`));
    }
    C.filter((x) => x.ok && x.c).forEach((x) => res.why.push(`What you do know: ${N(x.c > 0 ? "a" : "b")} meets ${T(x.f.t)} better.`));
    unratedLine(true); checkLines(); return res;
  }
  const api = { W, R, wName, rName, range, evaluate };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.DHCalc = api;
})(typeof window !== "undefined" ? window : globalThis);
