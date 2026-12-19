/* Second Look (Toolbox). Simple choices build one complete, self-contained prompt and open Perplexity.
   Answers and follow-ups stay in Perplexity. No API, no backend, no answer storage, no automatic searches.
   Saved on this phone in S.sl (rides along in the normal backup): ZIP codes the person typed, defaults, named setups.
   Never saved: topics, questions, claims, trip details, answers. Never included: check-ins, journals, health data. */
window.NMSecondLook = function (H) {
  "use strict";
  const $ = (s, m = document) => m.querySelector(s), $$ = (s, m = document) => [...m.querySelectorAll(s)];
  const esc = H.esc;
  const ZIP = /^\d{5}$/;
  /* saved values may come from a restored backup file: keep only well-formed ZIPs and setup ids */
  const D = () => { const S = H.S(); S.sl ||= {}; const d = S.sl; d.zips = (Array.isArray(d.zips) ? d.zips : []).filter((z) => ZIP.test(z)); d.setups = (Array.isArray(d.setups) ? d.setups : []).filter((x) => x && /^s[0-9a-z]+$/.test(x.id)); d.setups.forEach((x) => { x.zips = (Array.isArray(x.zips) ? x.zips : []).filter((z) => ZIP.test(z)); x.name = String(x.name || "Setup"); }); return d; };
  const MAXURL = 16000; /* links longer than this are not sent; the person copies the whole prompt instead (never cut) */

  /* ---------- choices ---------- */
  const TASKS = [["briefing", "Briefing"], ["commentary", "Commentary"], ["investigation", "Investigation"], ["weather", "Weather & travel"]];
  const FOCUS = [["full", "Full mix"], ["world", "World"], ["local", "Local"], ["other", "Choose an area"]];
  const LENS = [["tldr", "TL;DR"], ["standard", "Standard"], ["deep", "In depth"]];
  const VOICES = [["plain", "Plainspoken"], ["pundit", "Conversational pundit"], ["calm", "Calm explainer"]];
  const CMODES = [["take", "Give me a take"], ["debate", "Review the debate"]];
  const WHEN = [["today", "Today"], ["tonight", "Tonight"], ["tomorrow", "Tomorrow"], ["days", "Next few days"]];
  const BASE = { task: "briefing", focus: "full", area: "", len: "standard", voice: "plain", satire: false, cmode: "take", breaking: false, low: false, zips: [] };
  const PRESETS = [
    ["full", "Full Briefing", "World news first, plus any area you pick", {}],
    ["low", "Low Energy", "Up to 4 items, 80 to 120 words", { low: true }],
    ["com", "Commentary", "A take on the biggest issues", { task: "commentary" }],
    ["local", "Local Update", "Your area's news; needs a ZIP or place", { focus: "local" }],
    ["wx", "Weather & Travel", "Conditions and roads for your places", { task: "weather" }],
    ["inv", "Investigation", "Check a claim or research a question", { task: "investigation" }]];
  const MORE = [
    ["world", "World", "", { focus: "world" }],
    ["breaking", "Breaking News", "", { breaking: true }]];
  const ALLP = [...PRESETS, ...MORE];
  const KEEP = ["task", "focus", "area", "len", "voice", "satire", "cmode", "breaking", "low", "zips"]; /* what defaults and setups remember */
  const pick = (o) => { const r = {}; KEEP.forEach((k) => { r[k] = k === "zips" ? [...(o.zips || [])] : o[k] ?? BASE[k]; }); if (!FOCUS.some((f) => f[0] === r.focus)) r.focus = "full"; return r; };
  const fromPreset = (id) => { const p = ALLP.find((x) => x[0] === id); return { ...pick(BASE), ...(p ? p[3] : {}) }; };

  /* run state lives only in memory: one-run edits never change saved defaults or setups */
  let cfg = null, preset = "", setupId = "", inp = { topic: "", question: "", oneoff: "", places: "", when: "today", whenTxt: "", trip: false, from: "", to: "", route: "" };
  let naming = false, zipErr = "", showFull = false;
  const fresh = () => { inp = { topic: "", question: "", oneoff: "", places: "", when: "today", whenTxt: "", trip: false, from: "", to: "", route: "" }; };
  const start = () => { const d = D(); if (d.defaults) { cfg = pick(d.defaults); preset = ""; } else { cfg = fromPreset("full"); preset = "full"; } setupId = ""; cfg.zips = cfg.zips.filter((z) => d.zips.includes(z)); };

  /* ---------- prompt ---------- */
  const oneoffList = () => inp.oneoff.split(/[\s,;]+/).filter(Boolean);
  const oneoffBad = () => oneoffList().filter((z) => !ZIP.test(z));
  const zipsOut = () => [...new Set([...cfg.zips.filter((z) => D().zips.includes(z)), ...oneoffList().filter((z) => ZIP.test(z))])]; /* deleted ZIPs can never be sent */
  const usesZips = () => cfg.task === "weather" || (!cfg.low && cfg.focus === "local") || (cfg.task === "briefing" && (cfg.low || cfg.focus === "full"));
  const role = () => cfg.task === "briefing" ? (cfg.low ? "low" : cfg.breaking ? "breaking" : cfg.focus) : cfg.task;
  const areaOn = () => !!cfg.area.trim() && (cfg.focus === "other" ? cfg.task !== "weather" && cfg.task !== "investigation" && !cfg.low : usesZips() && cfg.task !== "weather"); /* a typed area is sent only where it is shown */
  const focusName = () => cfg.focus === "other" ? (cfg.area.trim() || "another area") : (FOCUS.find((f) => f[0] === cfg.focus) || [])[1];
  const now = () => { const d = new Date(); let tz = ""; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (_) {} return { at: d.toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" }), tz }; };

  const CORE = `Treat this message as complete instructions. Assume no knowledge of any project, earlier coverage, or previous answers.

RESEARCH AND RANKING
- Research current sources now. State your information cutoff and the timezone you use.
- For general news, scan regions and subjects before ranking. Rank by consequences, not popularity: reach, irreversibility, power shifts, ripple effects, strength of evidence, recency. Explain any unusual single-event dominance and point out undercovered stories. Label inference. No stale or weak filler.

SOURCES AND EVIDENCE
- Use primary records, independent reporting, accessible AP/Reuters, and relevant fact-checks. Scrutinize official claims.
- Read the sources for consequential claims and cite them beside the claims. Disclose excerpt or access limits. Never imply you checked unread or paywalled material. Repeated reporting from one origin is not independent confirmation.
- Distinguish fact, inference, opinion, prediction, values, and uncertainty; proposals vs. adoption; announcements vs. agreements vs. implementation; allegations vs. findings. Missing evidence is not evidence of absence. Attribute reports and estimates. Give missing responses a time ("had not responded as of ...").
- Lead corrections with the error, the evidence, and the impact. Distinguish corrections, new events, newly covered details, and continuing stories. Repeat essential background. Compare with prior coverage only when it is available to you.

TONE
- Be candid, kind, and challenging, without flattery. Treat people respectfully across political and social viewpoints. Evaluate claims by evidence, challenge unsupported claims consistently, and avoid contempt or false balance. Personalize relevance, never factual conclusions.
- No people search. Public arguments and accountability checks of public figures are fine.
- Suggested actions must be realistic, verified, and jurisdiction-aware. Waiting may be reasonable.

FORMAT
- Plain language, short sections, white space, and a one-line subject summary for each item. No dense tables or jargon.
- Story card: headline; factual status; what changed; why it matters and who benefits.
- Helpful sourced pictures are optional. Never use unverified imagery as proof.
- If I reply "Less", shorten. If I reply "More on [item]", expand only that item.
- Length and voice never override evidence, uncertainty, or safety.`;

  const LOC = `LOCATION RULES
- ZIP codes are approximate. Verify the actual jurisdictions (county, district, or local equivalent). Never infer city limits, districts, utility providers, eligibility, politics, exact warning boundaries, or a commute route from a ZIP. Distinguish rules that apply directly, city-only rules, and indirect effects. If precision is needed, ask for a nearby landmark or intersection, never a private address.
- ZIP codes are US-only. Places outside the US are given by name; use that jurisdiction's own official sources and never assume US agencies or rules apply.
- Several locations are separate places to cover. They do not imply a trip or commute.
- If an optional location is missing, skip the local coverage it would need. If an essential detail is missing, ask.`;

  const ROLES = {
    full: "ROLE: FULL BRIEFING\nWorld first: top three world stories plus one undercovered story. Then add consequential regional or local items only for the areas I selected below, where the location is specific enough. If I selected no area, give the world briefing only and do not invent local or regional context. Merge overlapping items. No geographic quotas.",
    world: "ROLE: WORLD BRIEFING\nWorld top three plus one undercovered story. Mention close-to-home effects briefly, only when consequential.",
    local: "ROLE: LOCAL BRIEFING\nStart with relevant weather and road conditions only when the place is specific enough (no commute is assumed), then consequential local news. Roughly 120 to 180 words. Priorities: taxes, utilities and water, roads and drainage, land use, health, benefits, elections and accountability. Check agendas, meeting packets, minutes, budgets, and public notices. An agenda item is not an approval.",
    other: (a) => `ROLE: REGIONAL BRIEFING (${a})\nConsequential news for this area: impacts, jurisdiction-appropriate deadlines, and upcoming decisions, using that jurisdiction's own official sources. Up to three items plus one undercovered story when supported.`,
    low: "ROLE: LOW ENERGY BRIEFING\n80 to 120 words. Up to four items TOTAL, mostly world. Add one regional or local item only for an area I selected, and only when meaningful and supported. Never add filler.",
    breaking: "ROLE: BREAKING NEWS\nUp to three consequential developing events; one is enough. Important details beat brevity.",
    investigation: "ROLE: INVESTIGATION\nResearch my actual question or check my claim (below), audit the evidence, and identify material uncertainty. If a clarification would change the answer, ask before concluding.",
    commentary: "ROLE: COMMENTARY\nUp to three topics. For each: the gist, an evidence-led take, the most credible opposition, and a takeaway or action: what matters and why. Explain power and incentives without inventing motives or conspiracies. Say which claims are better supported and why; no forced winner. Challenge inconsistent standards, including mine.",
    weather: "ROLE: WEATHER & TRAVEL\nSections: bottom line, weather, roads, action, critical unknowns. Roughly 100 to 180 words. For each place, use the official national or regional weather service and its alerts (for example, the National Weather Service in the US) plus that jurisdiction's official transportation and emergency sources. Never assume US agencies apply elsewhere. Check issue and expiry times and the timezone. Distinguish forecasts, warnings, scheduled work, observed conditions, and active incidents. When a route is given, check each segment. Say when live traffic, radar, or road data is unavailable to you; no reports is not an all-clear. Never guarantee safe driving, invent travel times, suggest unverified detours, or suggest crossing floodwater. Separate official instructions from your assessment. Area conditions do not establish any person's safety. Urgent safety details beat brevity. This is a one-time check, not continuous alerts or navigation.",
  };
  const STD = { full: "Target 250 to 350 words; a Full Briefing may run longer when it matters.", world: "Target 250 to 350 words.", other: "Target 250 to 350 words.", breaking: "Target 250 to 350 words, longer if important details need it.", local: "Keep to roughly 120 to 180 words.", commentary: "Usually 250 to 400 words.", investigation: "As long as the evidence needs, in short sections.", weather: "Keep to roughly 100 to 180 words." };

  function lengthLine(r) {
    if (r === "low") return "LENGTH: Low Energy, 80 to 120 words total.";
    if (cfg.len === "tldr") return "LENGTH: TL;DR, 80 to 120 words total, overriding the usual target. Keep citations, evidence labels, and uncertainty.";
    if (cfg.len === "deep") return "LENGTH: In depth. Go beyond the usual target where the evidence supports it, still in short sections.";
    return "LENGTH: Standard. " + STD[r];
  }
  function voiceLines() {
    const v = { plain: "VOICE: Plainspoken.", pundit: "VOICE: Conversational pundit: an original spoken-commentary style. Never imitate a real host.", calm: "VOICE: Calm explainer." }[cfg.voice];
    const s = cfg.satire ? "Light satire is on: original humor aimed at power and hypocrisy, never at victims. No fabricated accusations. No jokes that obscure danger." : "No satire.";
    return v + "\n" + s;
  }
  /* what the person sees, line by line, and what is sent: the same lines */
  function details() {
    const r = role(), L = [], t = now();
    const name = { full: "Full Briefing", world: "World briefing", local: "Local briefing", other: `Briefing on ${focusName()}`, low: "Low Energy briefing", breaking: "Breaking news" + (cfg.focus !== "full" ? ` (${focusName()})` : ""), commentary: `Commentary (${focusName()})`, investigation: "Investigation", weather: "Weather & travel" }[r];
    L.push(["Request", name]);
    if (cfg.task === "commentary") L.push(["Commentary style", (CMODES.find((c) => c[0] === cfg.cmode) || [])[1]]);
    if (r !== "low") L.push(["Length", (LENS.find((l) => l[0] === cfg.len) || [])[1]]);
    L.push(["Voice", (VOICES.find((v) => v[0] === cfg.voice) || [])[1] + (cfg.satire ? ", light satire on" : "")]);
    const z = usesZips() ? zipsOut() : [];
    if (z.length) L.push(["ZIP codes (approximate)", z.join(", ")]);
    if (areaOn() && cfg.focus !== "other") L.push([cfg.focus === "local" && !cfg.low ? "Place" : "Also covering", cfg.area.trim()]);
    if (cfg.task === "weather") {
      if (inp.places.trim()) L.push(["Other places", inp.places.trim()]);
      L.push(["When", inp.whenTxt.trim() || (WHEN.find((w) => w[0] === inp.when) || [])[1]]);
      if (inp.trip) { if (inp.from.trim()) L.push(["Trip from", inp.from.trim()]); if (inp.to.trim()) L.push(["Trip to", inp.to.trim()]); if (inp.route.trim()) L.push(["Route", inp.route.trim()]); }
    }
    if ((cfg.task === "briefing" || cfg.task === "commentary") && inp.topic.trim()) L.push([r === "breaking" ? "Event to follow" : "Topic", inp.topic.trim()]);
    if (cfg.task === "investigation" && inp.question.trim()) L.push(["Question or claim", inp.question.trim()]);
    L.push(["Sent", t.at + (t.tz ? ` (${t.tz} time, from this phone)` : "")]);
    return L;
  }
  function build() {
    const r = role(), P = ["SECOND LOOK REQUEST", CORE];
    const compact = r === "low" || r === "weather" || cfg.len === "tldr";
    P.push(compact ? "SOURCE DIET: In this compact format you may leave out the two source-diet lines, but never the evidence standards." : "SOURCE DIET: End with two short lines: (1) the evidence and perspective mix; (2) the named sources by role. Keep political lean and reliability separate. Invent no ratings.");
    let R = typeof ROLES[r] === "function" ? ROLES[r](focusName()) : ROLES[r];
    if (r === "breaking") { R += cfg.focus !== "full" ? `\nScope: ${focusName()}.` : ""; R += inp.topic.trim() ? "\nA named event is given below: cover only that event. If I say \"back to scan\", return to broad coverage." : "\nScan broadly. If I name an event later, narrow to it; \"back to scan\" restores broad coverage."; }
    if (r === "commentary") {
      R += cfg.cmode === "debate" ? "\nSTYLE: Review the debate. Research the actual public arguments and check the original arguments, not summaries. Distinguish sampled pundits, polling, expert consensus, and facts." : "\nSTYLE: Give me a take: your own evidence-led take on each topic.";
      R += cfg.focus === "full" ? "\nTopics: the most consequential current topics across the full mix." : `\nTopics: focus on ${focusName()}.`;
      if (cfg.focus === "local") R += " Use the locations below.";
      if (inp.topic.trim()) R += " Start with the topic I give below.";
    }
    if (r === "investigation") R += "\nUse the full question or claim exactly as I wrote it below.";
    if (r === "weather") R += inp.trip ? "\nA trip or commute is described below; check its segments only as far as the details allow." : "\nNo trip or commute is planned: report each place separately.";
    P.push(R, lengthLine(r), voiceLines());
    if (usesZips() || cfg.task === "weather" || areaOn()) P.push(LOC);
    if (usesZips() && !zipsOut().length && !areaOn() && cfg.task !== "weather") P.push("No area was selected: leave out regional and local coverage. Do not invent local context.");
    P.push("MY REQUEST (everything I chose, nothing else)\n" + details().map(([k, v]) => `- ${k}: ${k === "Question or claim" ? `\n<<<\n${v}\n>>>` : v}`).join("\n"));
    return P.join("\n\n");
  }
  const url = (text) => "https://www.perplexity.ai/search/new?q=" + encodeURIComponent(text);
  /* something essential is missing: say what, and don't open */
  function missing() {
    const bad = oneoffBad();
    if (bad.length) return `Fix the ZIP code${bad.length > 1 ? "s" : ""} first: ${bad.join(", ")}. A ZIP code is 5 numbers.`;
    if (cfg.task === "investigation" && !inp.question.trim()) return "Type or paste the question or claim to check.";
    if (cfg.task === "weather" && !zipsOut().length && !inp.places.trim() && !(inp.trip && (inp.from.trim() || inp.to.trim()))) return "Pick a ZIP code, type one, or name a place.";
    if (cfg.task !== "weather" && !cfg.low && cfg.focus === "local" && !zipsOut().length && !cfg.area.trim()) return "A local update needs a place. Pick a ZIP code or name the place.";
    if (cfg.focus === "other" && !cfg.low && cfg.task !== "investigation" && cfg.task !== "weather" && !cfg.area.trim()) return "Type the area you want covered.";
    return "";
  }

  /* ---------- view ---------- */
  const grp = (id, label, opts, val, attr) => `<div class="sl-g" role="group" aria-labelledby="slg-${id}"><p class="sl-gh" id="slg-${id}">${label}</p><div class="chips">${opts.map(([k, l]) => `<button type="button" class="chip" ${attr}="${k}" aria-pressed="${val === k}">${l}</button>`).join("")}</div></div>`;
  const tile = ([id, h, d]) => `<button type="button" class="sl-p" data-sl-preset="${id}" aria-pressed="${preset === id}"><b>${h}</b>${d ? `<span class="muted sm">${d}</span>` : ""}</button>`;
  function view() {
    if (!cfg) start();
    const d = D(), miss = missing(), text = build(), u = url(text), long = u.length > MAXURL, su = d.setups.find((s) => s.id === setupId);
    const task = cfg.task, briefLike = task === "briefing" || task === "commentary";
    const zipBox = usesZips() ? `<section class="sl-sec" aria-labelledby="slh-zip"><h2 id="slh-zip">${task === "weather" ? "Places" : "Location"}</h2>
      <p class="muted sm">${task === "weather" ? "Pick one or more. Several places are covered one by one; they don't mean a trip." : cfg.focus === "local" && !cfg.low ? "Pick a ZIP code or name the place." : "Optional. Without an area, you get world news only."} ZIP codes are approximate and work for US places only; anywhere else, type the place. No street address needed.</p>
      ${d.zips.length ? `<div class="sl-zips" role="group" aria-label="Saved ZIP codes">${d.zips.map((z) => `<span class="sl-z"><button type="button" class="chip" data-sl-zip="${z}" aria-pressed="${cfg.zips.includes(z)}">Use ${z}</button><button type="button" class="lnk sl-zx" data-sl-zdel="${z}" aria-label="Delete saved ZIP ${z}">Delete</button></span>`).join("")}</div>` : `<p class="muted sm">No saved ZIP codes yet.</p>`}
      <form class="sl-row" id="sl-zadd" novalidate><label class="fld"><span>Save a ZIP code</span><input name="z" inputmode="numeric" maxlength="5" pattern="[0-9]{5}" autocomplete="off" placeholder="5 numbers"></label><button class="btn ghost sm">Save</button></form>
      ${zipErr ? `<p class="sl-err" role="alert">${esc(zipErr)}</p>` : ""}
      <p class="muted fine">Saving a ZIP doesn't send it. Only ZIPs you tap Use on are sent.</p>
      <label class="fld"><span>Use a ZIP just this once (not saved)</span><input id="sl-oneoff" inputmode="numeric" autocomplete="off" value="${esc(inp.oneoff)}" placeholder="One or more, like 12345, 23456"></label>
      ${task !== "weather" ? `<label class="fld"><span>${cfg.focus === "local" && !cfg.low ? "Or name the place (any country)" : "Also cover an area (optional)"}</span><input id="sl-area" autocomplete="off" value="${esc(cfg.area)}" placeholder="Any city, state, region, or country"></label>` : ""}
      ${task === "weather" ? `<label class="fld"><span>Other places, if any (city, landmark, or any country)</span><input id="sl-places" autocomplete="off" value="${esc(inp.places)}"></label>` : ""}</section>` : "";
    const wx = task === "weather" ? `<section class="sl-sec" aria-labelledby="slh-wx"><h2 id="slh-wx">When</h2>${grp("when", "Time", WHEN, inp.whenTxt.trim() ? "" : inp.when, "data-sl-when")}
      <label class="fld"><span>Or say when (optional)</span><input id="sl-whentxt" autocomplete="off" value="${esc(inp.whenTxt)}" placeholder="Like Saturday morning"></label>
      <label class="sl-chk"><input type="checkbox" id="sl-trip" ${inp.trip ? "checked" : ""}> This is a trip or commute</label>
      ${inp.trip ? `<div class="sl-trip"><label class="fld"><span>From (approximate)</span><input id="sl-from" autocomplete="off" value="${esc(inp.from)}"></label><label class="fld"><span>To (approximate)</span><input id="sl-to" autocomplete="off" value="${esc(inp.to)}"></label><label class="fld"><span>Route, if you know it (optional)</span><input id="sl-route" autocomplete="off" value="${esc(inp.route)}" placeholder="Like I-35 north"></label></div>` : ""}</section>` : "";
    const sent = details();
    return `<section class="list-h"><div><h1>Second Look</h1><p class="muted">Pick what you want. Spare Brain writes a careful news or research request and opens it in Perplexity. The answer and any follow-up stay there. Come back here when you're done.</p></div></section>
    <section class="sl-sec" aria-labelledby="slh-start"><h2 id="slh-start">Start with</h2><p class="muted sm">These fill in the choices below. Nothing runs until you tap Open in Perplexity.</p>
      <div class="sl-ps">${PRESETS.map(tile).join("")}</div>
      <p class="sl-gh">More starting points</p><div class="sl-ps sl-ps2">${MORE.map(tile).join("")}</div>
      ${d.setups.length ? `<p class="sl-gh">Your saved setups</p><ul class="sl-setups">${d.setups.map((s) => `<li><button type="button" class="chip" data-sl-load="${s.id}" aria-pressed="${setupId === s.id}">${esc(s.name)}</button><button type="button" class="lnk" data-sl-sdel="${s.id}" aria-label="Delete setup ${esc(s.name)}">Delete</button></li>`).join("")}</ul>` : ""}</section>
    <section class="sl-sec" aria-labelledby="slh-ch"><h2 id="slh-ch">Your choices</h2>
      ${grp("task", "What kind", TASKS, task, "data-sl-task")}
      ${task === "briefing" && cfg.low ? `<p class="sl-note">Low Energy: up to 4 items, 80 to 120 words, mostly world, plus any area you pick. Pick a length below to switch to a regular briefing.</p>` : ""}
      ${briefLike && !cfg.low ? grp("focus", "Focus", FOCUS, cfg.focus, "data-sl-focus") : ""}
      ${briefLike && !cfg.low && cfg.focus === "other" ? `<label class="fld"><span>Which area?</span><input id="sl-area" autocomplete="off" value="${esc(cfg.area)}" placeholder="Any state, region, or country"></label>` : ""}
      ${task === "briefing" && !cfg.low ? grp("mode", "Mode", [["scan", "Regular"], ["breaking", "Breaking news"]], cfg.breaking ? "breaking" : "scan", "data-sl-mode") : ""}
      ${task === "commentary" ? grp("cm", "Commentary", CMODES, cfg.cmode, "data-sl-cm") : ""}
      ${grp("len", "Length", LENS, cfg.low ? "" : cfg.len, "data-sl-len")}
      <details class="sl-adj" ${cfg.voice !== "plain" || cfg.satire ? "open" : ""}><summary>Adjust options</summary>
        ${grp("voice", "Voice", VOICES, cfg.voice, "data-sl-voice")}
        <p class="muted fine">Conversational pundit is an original talk-show style. It never imitates a real host.</p>
        <label class="sl-chk"><input type="checkbox" id="sl-sat" ${cfg.satire ? "checked" : ""}> Light satire (aimed at power, never at victims)</label></details>
      ${briefLike ? `<label class="fld"><span>${task === "briefing" && cfg.breaking && !cfg.low ? "Event to follow (optional)" : "Topic (optional)"}</span><input id="sl-topic" autocomplete="off" value="${esc(inp.topic)}"></label>` : ""}
      ${task === "investigation" ? `<label class="fld"><span>Question, claim, or topic to check (you can paste)</span><textarea id="sl-q" rows="5">${esc(inp.question)}</textarea></label>` : ""}</section>
    ${zipBox}${wx}
    <section class="sl-sec sl-send" aria-labelledby="slh-send"><h2 id="slh-send">What will be sent</h2>
      <p class="muted sm">Opening Perplexity sends the prepared request with exactly these details. Nothing else from Spare Brain: no check-ins, journal, or health records.</p>
      <dl class="sl-dl">${sent.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
      <details class="sl-full" ${showFull ? "open" : ""}><summary>See the full request (${text.length.toLocaleString()} characters)</summary><pre class="sl-pre" tabindex="0">${esc(text)}</pre></details>
      ${miss ? `<p class="sl-err" role="status">${esc(miss)}</p>` : ""}
      ${long && !miss ? `<p class="sl-note" role="status">This request is too long to send as a link. Tap Copy complete request, then open Perplexity and paste it.</p>` : ""}
      <div class="cta-row">${miss ? `<button type="button" class="btn" disabled aria-disabled="true">Open in Perplexity</button>` : long ? `<a class="btn" href="https://www.perplexity.ai/" target="_blank" rel="noopener">Open Perplexity (paste there)</a>` : `<a class="btn" id="sl-go" href="${esc(u)}" target="_blank" rel="noopener">Open in Perplexity</a>`}
        <button type="button" class="btn ghost" id="sl-copy" ${miss ? "disabled" : ""}>Copy complete request</button></div>
      <p class="muted fine">If Perplexity opens without the full request, come back, tap Copy complete request, and paste it there.</p></section>
    <section class="sl-sec" aria-labelledby="slh-save"><h2 id="slh-save">Keep these choices</h2>
      <p class="muted sm">Saves the kind, focus, length, voice, and picked ZIP codes. Topics, questions, claims, and trip details are never saved.</p>
      <div class="cta-row"><button type="button" class="btn ghost sm" id="sl-def">Save as defaults</button>${su ? `<button type="button" class="btn ghost sm" id="sl-upd">Update "${esc(su.name)}"</button>` : ""}<button type="button" class="btn ghost sm" id="sl-new">Save this setup</button>${d.defaults ? `<button type="button" class="lnk" id="sl-undef">Clear defaults</button>` : ""}</div>
      ${naming ? `<form class="sl-row" id="sl-name"><label class="fld"><span>Name this setup</span><input name="n" maxlength="40" autocomplete="off" required></label><button class="btn sm">Save</button><button type="button" class="btn ghost sm" id="sl-name-x">Cancel</button></form>` : ""}
      <p class="muted fine">Saved ZIP codes, defaults, and setups stay on this phone in Spare Brain and go into your backup file. They don't sync to other phones or browsers.</p>
      <button type="button" class="lnk" id="sl-fresh">Start fresh</button></section>`;
  }

  /* ---------- actions ---------- */
  const keepFocus = (sel) => { H.render(); const el = sel && $(sel); if (el) el.focus(); };
  const adjust = (fn, sel) => { fn(); preset = ""; keepFocus(sel); }; /* any change makes this a one-run edit; saved things don't change */
  function copyText(t) {
    const done = () => H.toast("Copied the complete request. Paste it in Perplexity.");
    if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(t).then(done, () => fallback(t, done));
    fallback(t, done);
  }
  function fallback(t, done) { const a = document.createElement("textarea"); a.value = t; a.setAttribute("readonly", ""); a.style.position = "fixed"; a.style.opacity = "0"; document.body.appendChild(a); a.select(); let ok = false; try { ok = document.execCommand("copy"); } catch (_) {} a.remove(); if (ok) done(); else { showFull = true; H.render(); H.toast("Couldn't copy. Select the full request and copy it."); } }
  function bind(m) {
    $$("[data-sl-preset]", m).forEach((b) => b.onclick = () => { const id = b.dataset.slPreset, keep = cfg.zips; cfg = fromPreset(id); cfg.zips = keep.filter((z) => D().zips.includes(z)); preset = id; setupId = ""; keepFocus(`[data-sl-preset="${id}"]`); });
    $$("[data-sl-task]", m).forEach((b) => b.onclick = () => adjust(() => { cfg.task = b.dataset.slTask; if (cfg.task !== "briefing") { cfg.low = false; cfg.breaking = false; } }, `[data-sl-task="${b.dataset.slTask}"]`));
    $$("[data-sl-focus]", m).forEach((b) => b.onclick = () => adjust(() => { cfg.focus = b.dataset.slFocus; }, `[data-sl-focus="${b.dataset.slFocus}"]`));
    $$("[data-sl-mode]", m).forEach((b) => b.onclick = () => adjust(() => { cfg.breaking = b.dataset.slMode === "breaking"; }, `[data-sl-mode="${b.dataset.slMode}"]`));
    $$("[data-sl-cm]", m).forEach((b) => b.onclick = () => adjust(() => { cfg.cmode = b.dataset.slCm; }, `[data-sl-cm="${b.dataset.slCm}"]`));
    $$("[data-sl-len]", m).forEach((b) => b.onclick = () => adjust(() => { cfg.len = b.dataset.slLen; cfg.low = false; }, `[data-sl-len="${b.dataset.slLen}"]`));
    $$("[data-sl-voice]", m).forEach((b) => b.onclick = () => adjust(() => { cfg.voice = b.dataset.slVoice; }, `[data-sl-voice="${b.dataset.slVoice}"]`));
    $$("[data-sl-when]", m).forEach((b) => b.onclick = () => { inp.when = b.dataset.slWhen; inp.whenTxt = ""; keepFocus(`[data-sl-when="${b.dataset.slWhen}"]`); });
    $$("[data-sl-zip]", m).forEach((b) => b.onclick = () => adjust(() => { const z = b.dataset.slZip; cfg.zips = cfg.zips.includes(z) ? cfg.zips.filter((x) => x !== z) : [...cfg.zips, z]; }, `[data-sl-zip="${b.dataset.slZip}"]`));
    const sat = $("#sl-sat", m); if (sat) sat.onchange = () => adjust(() => { cfg.satire = sat.checked; }, "#sl-sat");
    const trip = $("#sl-trip", m); if (trip) trip.onchange = () => { inp.trip = trip.checked; keepFocus("#sl-trip"); };
    /* typing boxes: update the request without rebuilding the box you're typing in (v330 rule) */
    const live = (sel, set) => { const el = $(sel, m); if (el) el.oninput = () => { set(el.value); refresh(m); }; };
    live("#sl-topic", (v) => inp.topic = v); live("#sl-q", (v) => inp.question = v); live("#sl-oneoff", (v) => inp.oneoff = v); live("#sl-places", (v) => inp.places = v);
    live("#sl-whentxt", (v) => inp.whenTxt = v); live("#sl-from", (v) => inp.from = v); live("#sl-to", (v) => inp.to = v); live("#sl-route", (v) => inp.route = v);
    live("#sl-area", (v) => { cfg.area = v; preset = ""; });
    const za = $("#sl-zadd", m); if (za) za.onsubmit = (e) => { e.preventDefault(); const z = String(new FormData(za).get("z") || "").trim(), d = D();
      zipErr = !ZIP.test(z) ? "A ZIP code is 5 numbers." : d.zips.includes(z) ? `${z} is already saved.` : "";
      if (!zipErr) { d.zips.push(z); H.save(); H.toast(`Saved ${z}. Tap Use ${z} to include it.`); } keepFocus(zipErr ? "#sl-zadd input" : `[data-sl-zip="${z}"]`); };
    $$("[data-sl-zdel]", m).forEach((b) => b.onclick = async () => { const z = b.dataset.slZdel, d = D(), used = d.setups.filter((s) => s.zips.includes(z)).map((s) => s.name);
      if (!(await H.confirmBox(`Delete saved ZIP ${z}?${used.length ? ` It will also be removed from: ${used.join(", ")}.` : ""}${d.defaults?.zips?.includes(z) ? " It will be removed from your defaults." : ""}`, "Delete", "Keep"))) return;
      d.zips = d.zips.filter((x) => x !== z); d.setups.forEach((s) => s.zips = s.zips.filter((x) => x !== z)); if (d.defaults) d.defaults.zips = (d.defaults.zips || []).filter((x) => x !== z); cfg.zips = cfg.zips.filter((x) => x !== z);
      H.save(); H.toast(`Deleted ${z}.`); keepFocus("#sl-zadd input"); });
    $$("[data-sl-load]", m).forEach((b) => b.onclick = () => { const s = D().setups.find((x) => x.id === b.dataset.slLoad); if (!s) return; cfg = pick(s); cfg.zips = cfg.zips.filter((z) => D().zips.includes(z)); setupId = s.id; preset = ""; keepFocus(`[data-sl-load="${s.id}"]`); });
    $$("[data-sl-sdel]", m).forEach((b) => b.onclick = async () => { const d = D(), s = d.setups.find((x) => x.id === b.dataset.slSdel); if (!s) return; if (!(await H.confirmBox(`Delete the setup "${s.name}"?`, "Delete", "Keep"))) return;
      d.setups = d.setups.filter((x) => x !== s); if (setupId === s.id) setupId = ""; H.save(); H.toast("Setup deleted."); keepFocus("#sl-new"); });
    const def = $("#sl-def", m); if (def) def.onclick = () => { D().defaults = pick(cfg); H.save(); H.toast("Saved as your defaults. Second Look opens with these."); keepFocus("#sl-def"); };
    const und = $("#sl-undef", m); if (und) und.onclick = () => { delete D().defaults; H.save(); H.toast("Defaults cleared. Second Look opens with Full Briefing."); keepFocus("#sl-def"); };
    const upd = $("#sl-upd", m); if (upd) upd.onclick = () => { const s = D().setups.find((x) => x.id === setupId); if (!s) return; Object.assign(s, pick(cfg)); H.save(); H.toast(`Updated "${s.name}".`); keepFocus("#sl-upd"); };
    const nw = $("#sl-new", m); if (nw) nw.onclick = () => { naming = true; keepFocus("#sl-name input"); };
    const nx = $("#sl-name-x", m); if (nx) nx.onclick = () => { naming = false; keepFocus("#sl-new"); };
    const nf = $("#sl-name", m); if (nf) nf.onsubmit = (e) => { e.preventDefault(); const n = String(new FormData(nf).get("n") || "").trim(); if (!n) return; const s = { id: "s" + Date.now().toString(36), name: n, ...pick(cfg) }; D().setups.push(s); setupId = s.id; naming = false; H.save(); H.toast(`Saved "${n}".`); keepFocus(`[data-sl-load="${s.id}"]`); };
    const cp = $("#sl-copy", m); if (cp) cp.onclick = () => copyText(build());
    const fr = $("#sl-fresh", m); if (fr) fr.onclick = () => { fresh(); start(); naming = false; zipErr = ""; keepFocus("#slh-start"); };
    const fd = $(".sl-full", m); if (fd) fd.ontoggle = () => { showFull = fd.open; };
  }
  /* refresh only the send box while typing, so focus and the keyboard stay put */
  function refresh(m) {
    const tmp = document.createElement("div"); tmp.innerHTML = view();
    const a = $(".sl-send", m), b = $(".sl-send", tmp); if (!a || !b) return;
    a.replaceWith(b); const cp = $("#sl-copy", b); if (cp) cp.onclick = () => copyText(build()); const fd = $(".sl-full", b); if (fd) fd.ontoggle = () => { showFull = fd.open; };
  }
  return { view, bind, build, details, missing, url, leave: () => { naming = false; zipErr = ""; }, reset: () => { cfg = null; fresh(); } };
};
