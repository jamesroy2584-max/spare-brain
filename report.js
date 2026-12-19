/* v328: shared report pieces: Glance, Understand, Evidence.
   Rules: unknown is never drawn as zero; days with no record are gaps, not zeros; every chart has a text version;
   counts always say what they're out of. Bars are for categories that can overlap. No pies here. */
window.NMReport = function (H) {
  "use strict";
  const esc = H.esc;
  const dl = (d) => new Date(d + "T12:00").toLocaleDateString(undefined, { month: "short", day: "numeric" });
  /* Dots over time. o: { days: [iso, ...] oldest first, byD: { iso: n }, label, one, many }. Days missing from byD get no dot. */
  function dots(o) {
    const D = o.days, n = D.length, mx = Math.max(1, ...D.map((d) => o.byD[d] || 0)), W = 320, Hh = 110, L = 22, B = 92, T = 14;
    const x = (i) => L + (n <= 1 ? (W - L - 10) / 2 : i * (W - L - 10) / (n - 1)), y = (v) => B - (v / mx) * (B - T);
    const pts = D.map((d, i) => o.byD[d] ? `<circle cx="${x(i).toFixed(1)}" cy="${y(o.byD[d]).toFixed(1)}" r="4.5" class="rp-dot"><title>${esc(dl(d))}: ${o.byD[d]} ${o.byD[d] === 1 ? o.one : o.many}</title></circle>` : "").join("");
    const withN = D.filter((d) => o.byD[d]), gap = n - withN.length;
    const svg = `<svg class="rp-chart" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="${esc(o.label)}. ${withN.length} of ${n} days have at least one. Text version follows.">
      <line x1="${L}" y1="${B}" x2="${W - 6}" y2="${B}" class="rp-ax"/><line x1="${L}" y1="${T}" x2="${L}" y2="${B}" class="rp-ax"/>
      <text x="${L - 4}" y="${T + 4}" text-anchor="end" class="rp-t">${mx}</text><text x="${L - 4}" y="${B}" text-anchor="end" class="rp-t">0</text>
      ${n ? `<text x="${L}" y="${Hh - 4}" class="rp-t">${esc(dl(D[0]))}</text><text x="${W - 6}" y="${Hh - 4}" text-anchor="end" class="rp-t">${esc(dl(D[n - 1]))}</text>` : ""}${pts}</svg>`;
    const txt = `<details class="fold rp-txt"><summary>Text version of the chart</summary><ul>${withN.map((d) => `<li>${esc(dl(d))}: ${o.byD[d]} ${o.byD[d] === 1 ? o.one : o.many}</li>`).join("") || "<li>Nothing in this range.</li>"}</ul><p class="muted sm">${gap} of ${n} days have no dot because nothing was written those days. That's unknown, not zero.</p></details>`;
    return `<figure class="rp-fig">${svg}<figcaption class="muted sm">${esc(o.label)}. Height = how many that day. No dot = nothing written that day (unknown).</figcaption>${txt}</figure>`;
  }
  /* Bars for categories that can overlap. rows: [[label, n]], of: the denominator, noun: "entries". Already readable as text. */
  function bars(rows, of, noun) {
    if (!rows.length) return `<p class="muted sm">None marked.</p>`;
    return `<ul class="rp-bars">${rows.map(([l, v]) => `<li><span class="rp-bl">${esc(l)}</span><span class="rp-bt" aria-hidden="true"><i style="width:${of ? Math.round(v / of * 100) : 0}%"></i></span><span class="rp-bn">${v} of ${of} ${esc(noun)}</span></li>`).join("")}</ul>`;
  }
  /* o: { head, chart, facts (up to 3), q (the person's own question or goal, optional), cov } */
  function glance(o) {
    return `<section class="rp-glance" aria-labelledby="rp-gh"><p class="eyebrow">At a glance</p><h2 id="rp-gh">${esc(o.head)}</h2>${o.chart || ""}
      ${o.facts?.length ? `<ul class="rp-facts">${o.facts.slice(0, 3).map((f) => `<li>${esc(f)}</li>`).join("")}</ul>` : ""}
      ${o.q ? `<p class="rp-q"><b>Your question or goal:</b> ${esc(o.q)}</p>` : ""}<p class="rp-cov muted sm">${esc(o.cov)}</p></section>`;
  }
  const block = (id, title, html, open) => `<details class="fold rp-block" id="${id}"${open ? " open" : ""}><summary><b>${esc(title)}</b></summary>${html}</details>`;
  /* v329: values over time with real dates and visible gaps. o: { days: [iso oldest first], val: { iso: number }, max (fixed top, optional),
     label, unit ("" or " steps"), agg: "max" | "avg" | "sum" (how a week is summed up when the range is long), aggW (words for it), bar (draw bars) }.
     Days missing from val are shaded as "no record". A recorded 0 is drawn on the zero line, so it never looks like a gap. Over 45 days: one mark per week. */
  let sid = 0;
  const runs = (D, has) => { const R = []; let a = -1; D.forEach((d, i) => { if (!has(d)) { if (a < 0) a = i; } else if (a >= 0) { R.push([a, i - 1]); a = -1; } }); if (a >= 0) R.push([a, D.length - 1]); return R; };
  const nf = (v) => Math.round(v * 10) / 10;
  function series(o) {
    const D = o.days, id = "rph" + (++sid), wk = D.length > 45, has = (d) => o.val[d] != null && Number.isFinite(+o.val[d]);
    const B = wk ? (() => { const r = []; for (let i = 0; i < D.length; i += 7) { const ds = D.slice(i, i + 7), vs = ds.filter(has).map((d) => +o.val[d]);
      r.push({ d: ds[0], e: ds[ds.length - 1], n: ds.length, k: vs.length, v: vs.length ? (o.agg === "sum" ? vs.reduce((a, b) => a + b, 0) : o.agg === "avg" ? vs.reduce((a, b) => a + b, 0) / vs.length : Math.max(...vs)) : null }); } return r; })()
      : D.map((d) => ({ d, e: d, n: 1, k: has(d) ? 1 : 0, v: has(d) ? +o.val[d] : null }));
    const n = B.length, rec = B.filter((b) => b.k), top = o.max || Math.max(1, ...rec.map((b) => b.v)), W = 340, Hh = wk ? 168 : 150, L = 34, R = 8, T = 12, Bt = 112;
    const sw = (W - L - R) / Math.max(1, n), cx = (i) => L + sw * (i + .5), y = (v) => Bt - (v / top) * (Bt - T);
    const gaps = runs(B.map((_, i) => i), (i) => B[i].k);
    const gapR = gaps.map(([a, b]) => `<rect x="${(L + sw * a).toFixed(1)}" y="${T}" width="${(sw * (b - a + 1)).toFixed(1)}" height="${Bt - T}" fill="url(#${id})" class="rp-gap"/>`).join("");
    const mk = rec.length ? B.map((b, i) => !b.k ? "" : o.bar ? `<rect x="${(cx(i) - Math.max(1, sw * .35)).toFixed(1)}" y="${y(b.v).toFixed(1)}" width="${Math.max(2, sw * .7).toFixed(1)}" height="${Math.max(1.5, Bt - y(b.v)).toFixed(1)}" class="rp-bar"><title>${esc(dl(b.d))}: ${nf(b.v)}</title></rect>`
      : `<circle cx="${cx(i).toFixed(1)}" cy="${y(b.v).toFixed(1)}" r="${n > 60 ? 2.5 : 4}" class="rp-dot"><title>${esc(dl(b.d))}: ${nf(b.v)}</title></circle>`).join("") : "";
    const lab = [...new Set([0, Math.round((n - 1) / 3), Math.round(2 * (n - 1) / 3), n - 1])].filter((i) => i >= 0 && i < n);
    const xl = lab.map((i, j) => `<text x="${cx(i).toFixed(1)}" y="${Bt + 14}" text-anchor="${j === 0 && lab.length > 1 ? "start" : j === lab.length - 1 && lab.length > 1 ? "end" : "middle"}" class="rp-t">${esc(dl(B[i].d))}</text>`).join("");
    const cov = wk ? `<text x="${L - 4}" y="${Bt + 40}" text-anchor="end" class="rp-t">days</text>${B.map((b, i) => `<rect x="${(cx(i) - sw * .4).toFixed(1)}" y="${(Bt + 44 - 16 * b.k / 7).toFixed(1)}" width="${(sw * .8).toFixed(1)}" height="${(16 * b.k / 7 || 0).toFixed(1)}" class="rp-cvf"/><rect x="${(cx(i) - sw * .4).toFixed(1)}" y="${Bt + 28}" width="${(sw * .8).toFixed(1)}" height="16" class="rp-cvb"/>`).join("")}` : "";
    const aw = o.aggW || (o.agg === "sum" ? "total" : o.agg === "avg" ? "average" : "highest");
    const svg = `<svg class="rp-chart" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="${esc(o.label)}. ${wk ? `One mark per week, the ${aw} of recorded days.` : "One mark per day."} ${D.filter(has).length} of ${D.length} days have a record. Shaded = no record. Text version follows.">
      <defs><pattern id="${id}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" class="rp-hl"/></pattern></defs>
      ${gapR}<line x1="${L}" y1="${Bt}" x2="${W - R}" y2="${Bt}" class="rp-ax"/><line x1="${L}" y1="${T}" x2="${L}" y2="${Bt}" class="rp-ax"/>
      <text x="${L - 4}" y="${T + 4}" text-anchor="end" class="rp-t">${nf(top)}</text><text x="${L - 4}" y="${Bt}" text-anchor="end" class="rp-t">0</text>${xl}${mk}${cov}</svg>`;
    const gl = runs(D, has).map(([a, b]) => a === b ? dl(D[a]) : `${dl(D[a])} to ${dl(D[b])} (${b - a + 1} days)`);
    const tl = wk ? B.map((b) => `<li>Week of ${esc(dl(b.d))}: ${b.k ? `${b.k} of ${b.n} days recorded, ${aw} ${nf(b.v)}${esc(o.unit || "")}` : `no record on any of ${b.n} days`}</li>`).join("")
      : rec.map((b) => `<li>${esc(dl(b.d))}: ${nf(b.v)}${esc(o.unit || "")}</li>`).join("");
    const txt = `<details class="fold rp-txt"><summary>Text version of the chart</summary><ul>${tl || "<li>No records in this range.</li>"}</ul>${gl.length ? `<p class="sm"><b>No record:</b> ${esc(gl.join("; "))}. Unknown, not zero.</p>` : ""}</details>`;
    return `<figure class="rp-fig">${svg}<figcaption class="muted sm">${esc(o.label)}. ${wk ? `One mark per week (the ${aw} of the days recorded); the strip under it shows how many of the 7 days have a record.` : "One mark per day."} Shaded = no record that day, which is unknown, not zero.</figcaption>${txt}</figure>`;
  }
  return { dots, bars, glance, block, dl, series };
};
