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
  return { dots, bars, glance, block, dl };
};
