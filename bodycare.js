/* Body care: throat, swallowing, bladder, and bowel guides. Opened only by you, never from the pain questions.
   Nothing is saved until you tap Save. The bathroom reminder is off until you turn it on, and it's only a quiet line in the app: no sound, no notification.
   In the doctor summary only if you check the box. Saved on this phone only. Not medical advice. */
window.NMBody = function (H) {
"use strict";
const { $, $$, esc, save, toast } = H;
const plain = (o) => !!o && typeof o === "object" && !Array.isArray(o);
const B = () => { const s = H.S(); if (!plain(s.bc)) s.bc = {}; return s.bc; };
const LOG = () => { const b = B(); if (!Array.isArray(b.log)) b.log = []; return b.log; };
const peek = () => plain(H.S().bc) ? H.S().bc : {}; // looking never creates anything
const list = () => (Array.isArray(peek().log) ? peek().log : []).filter((e) => plain(e) && NAME[e.k]);
const EVERY = [150, 180], OKT = (v) => typeof v === "number" && v > 0 && v <= Date.now() + 6e4;
const rem = () => { const r = peek().rem; return plain(r) && r.on === true && OKT(r.last) ? { every: EVERY.includes(r.every) ? r.every : 180, last: r.last } : null; };
const NAME = { spasm: "Throat spasm", swallow: "Swallowing trouble", bladder: "Bladder", bowel: "Bowel" };
const MOD = [
  ["throat", "Throat and swallowing", "A throat spasm helper, plus safer eating and drinking."],
  ["bladder", "Bladder", "Emptying more fully, slow starts, drips after, and timed trips."],
  ["bowel", "Bowel", "Timing, sitting position, belly massage, fiber and fluids."],
];
const shown = (k) => !(plain(peek().hide) && peek().hide[k] === true);
const src = (L) => `<details class="fold bc-src"><summary><b>Where this comes from</b></summary><ul>${L.map(([n, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${n}</a></li>`).join("")}</ul><p class="muted sm">Links need internet. Everything else here works offline.</p></details>`;
const sec = (h, body, o) => `<details class="fold bc-sec"${o ? " open" : ""}><summary><b>${h}</b></summary><div class="bc-in">${body}</div></details>`;
const ol = (L) => `<ol>${L.map((x) => `<li>${x}</li>`).join("")}</ol>`, ul = (L) => `<ul>${L.map((x) => `<li>${x}</li>`).join("")}</ul>`;
const head = (h, p) => `<section class="list-h"><div><h1>${h}</h1><p class="muted">${p}</p></div></section>`;
const call = (t) => `<section class="bc-911" aria-label="When to call 911"><p>${t}</p><a class="btn sos sm" href="tel:911">Call 911</a></section>`;
const foot = `<p class="muted fine">Saved on this phone only. General information, not medical advice. If your own doctor, nurse, or therapist told you something different, follow that.</p>`;

let at = "hub", direct = false, draft = null, way = "nose", tick = 0, on = false, ph = 0, round = 1, pend = 0;

// ---- throat spasm helper: opens straight to breathing, asks nothing ----
const WAY = {
  nose: { n: "Nose in, lips out", s: ["Close your mouth. Breathe in slowly through your nose.", "Round your lips like you're blowing out a candle. Let the air out slowly."], p: [["In through your nose", 3000, "in"], ["Out slowly, lips rounded", 5000, "out"]] },
  straw: { n: "Through a straw", s: ["Seal your lips around the straw.", "Breathe in and out through it, slowly.", "No straw? Round your lips small and breathe in and out through that gap."], p: [["In through the straw", 3000, "in"], ["Out through the straw", 5000, "out"]] },
  sniff: { n: "Sniff and puff", s: ["One short, sharp sniff in through your nose.", "Two short, gentle puffs out through rounded lips. Make the second one a little longer.", "Pause. Do it 5 times, slowing down as you go. Then go back to slow breathing."], p: [["Quick sniff in", 900, "in"], ["Short puff out", 900, "out"], ["Longer puff out", 1700, "out"], ["Pause", 1000, "rest"]] },
};
function stop() { on = false; clearTimeout(pend); pend = 0; tick++; }
function beat() {
  const me = ++tick; clearTimeout(pend); const W = WAY[way];
  const step = () => {
    const el = $("#bc-word"), c = $("#bc-ring"); if (!on || me !== tick) return; if (!el) return stop(); // left the page
    const [w, ms, k] = W.p[ph], slow = way === "sniff" ? 1 + (round - 1) * .15 : 1;
    el.textContent = w; c.dataset.k = k; c.style.transitionDuration = ms * slow + "ms"; const r = $("#bc-round"); if (r) r.textContent = way === "sniff" ? `Round ${round} of 5` : "";
    pend = setTimeout(() => { if (++ph >= W.p.length) { ph = 0; round++; if (way === "sniff" && round > 5) { way = "nose"; round = 1; if ($("#bc-word")) H.render(); return; } } step(); }, ms * slow);
  };
  step();
}
function vRescue() {
  const W = WAY[way];
  return `<section class="list-h"><div><h1>Throat closed up</h1></div></section>
    <p class="bc-lead"><b>Try not to gasp.</b> Sit up and let your shoulders drop. A throat spasm usually lets go on its own, often in about 20 seconds.</p>
    <section class="bc-breath" aria-label="Breathing guide"><div class="bc-ring" id="bc-ring" data-k="rest" aria-hidden="true"></div><p class="bc-word" id="bc-word">${W.p[0][0]}</p><p class="muted sm" id="bc-round"></p><button class="btn ghost" data-bc-play>${on ? "Pause" : "Start"}</button></section>
    <div class="chips bc-ways" role="group" aria-label="Way to breathe">${Object.entries(WAY).map(([k, w]) => `<button class="chip${k === way ? " on" : ""}" aria-pressed="${k === way}" data-bc-way="${k}">${w.n}</button>`).join("")}</div>
    ${ol(W.s)}
    <p class="muted sm">The timing on screen is only a guide. Go at the speed that works. If one way doesn't help, try another.</p>
    ${call("<b>Call 911</b> if you still can't breathe or speak after trying this, your lips turn blue or gray, you feel like passing out, or your lips, tongue, or face are swelling.")}
    <p class="sm"><b>Food or an object stuck?</b> That's choking, and it needs different help. <button class="linkbtn" data-guide="choking">Open the choking guide</button></p>
    ${sec("Once it passes", `<p>Take small sips of water. Rest your voice for a bit.</p><p>Practice these when you're calm, so they feel familiar if it happens again.</p><p>If it keeps happening, tell your doctor. Reflux, allergies, and other things that can set it off can be checked and treated.</p>${noteBox("spasm")}`)}
    ${src([["Frimley Health NHS, laryngospasm", "https://www.fhft.nhs.uk/patients-and-visitors/patient-information-library/laryngospasm"], ["Royal Berkshire NHS, laryngospasm", "https://www.royalberkshire.nhs.uk/media/e5nbuxwx/laryngospasm_nov26.pdf"], ["NHS Fife, rescue breathing (sniff and puff)", "https://www.nhsfife.org/services/all-services/patient-advice/rescue-breathing/"], ["Cleveland Clinic, laryngospasm", "https://my.clevelandclinic.org/health/diseases/22406-laryngospasm"]])}
    ${foot}`;
}

// ---- guides ----
function vSwallow() {
  return `${head("Safer swallowing", "For when food, pills, or drinks don't go down easily.")}
    ${sec("Before you eat", ul(["Sit fully upright, hips and knees bent like in a dining chair. Not leaning back, not in bed if you can help it.", "Turn off the TV and put the phone down. Just eat.", "Tired? Rest first, or eat your bigger meal at the time of day you have more energy."]), 1)}
    ${sec("While you eat", ul(["Small bites. Small sips. One at a time.", "Finish swallowing before you talk or take more.", "Swallow twice for each bite: once for the food, then once more with nothing in your mouth.", "Switch between a bite and a sip to help clear what's left.", "Keep your head level. Don't tip it back, even for pills."]), 1)}
    ${sec("After you eat", ul(["Check that your mouth is clear.", "Stay upright for about 30 minutes."]))}
    ${sec("Chin tuck: only if you were told to", `<p>Tucking your chin toward your chest as you swallow helps some people and makes swallowing less safe for others. Use it only if a speech and swallowing therapist checked you and told you to. The same goes for straws and thickened drinks.</p>`)}
    ${sec("When to get help", `${ul(["New trouble swallowing, coughing or choking at meals, food sticking, a wet or gurgly voice after eating, or lots of chest infections: call your doctor soon. Ask about a swallowing check. These tips don't replace one.", "Get seen the same day if you have a fever or are short of breath after food or drink went down the wrong way.", "Suddenly can't swallow, or it comes with a drooping face, weak arm, or slurred speech: call 911."])}<p class="sm"><button class="linkbtn" data-guide="choking">Open the choking guide</button></p>`)}
    ${noteBox("swallow")}
    ${src([["American Stroke Association, swallowing trouble", "https://www.stroke.org/en/about-stroke/effects-of-stroke/physical-effects/dysphagia/what-you-should-know-about-dysphagia"], ["Kent Community Health NHS, safer swallowing", "https://www.kentcht.nhs.uk/leaflet/top-tips-for-safer-swallowing/"], ["NHS, swallowing problems", "https://www.nhs.uk/conditions/swallowing-problems-dysphagia/"], ["Humber NHS, safe swallowing leaflet", "https://connect.humber.nhs.uk/wp-content/uploads/2024/09/safe-swallowing-leaflet.pdf"], ["Research review: chin tuck helps some, not all", "https://pmc.ncbi.nlm.nih.gov/articles/PMC8702847/"]])}
    ${foot}`;
}
const ago = (ms) => { const m = Math.max(0, Math.round(ms / 6e4)); return m < 1 ? "just now" : m < 60 ? `${m} min ago` : `${Math.floor(m / 60)} hr${m % 60 ? ` ${m % 60} min` : ""} ago`; };
function remBox() {
  const r = rem();
  return `<p>Going by the clock, before it's urgent, helps some people. Every 2 to 3 hours while you're awake is common.</p>
    <button type="button" class="pf-step${r ? " on" : ""}" role="checkbox" aria-checked="${!!r}" data-bc-rem><span class="pf-box" aria-hidden="true"></span><span><b>Show me a quiet line when it's time</b><span class="sm">Shows on your Today screen as "Timed break". No sound, no notification.</span></span></button>
    ${r ? `<div class="chips" role="group" aria-label="How often">${EVERY.map((v) => `<button class="chip${v === r.every ? " on" : ""}" aria-pressed="${v === r.every}" data-bc-ev="${v}">Every ${v / 60} hours</button>`).join("")}</div><p class="sm">Last trip marked: ${ago(Date.now() - r.last)}.</p><button class="btn ghost" data-bc-went>I just went</button>` : ""}`;
}
function vBladder() {
  return `${head("Bladder", "Ways to empty more fully without straining. Pick what fits.")}
    ${sec("Empty twice", `<p>Useful if you still feel full, or go again soon after.</p>${ol(["Sit down with your feet flat and your knees apart. Sit even if you usually stand.", "Pee without pushing or straining.", "When it stops, stay put. Rest your hands on your knees, lean forward a little, and breathe slowly for up to a minute.", "Rock gently side to side or forward and back.", "Try again. Then you're done, whether or not more came."])}`, 1)}
    ${sec("Slow to start", `${ul(["Sit. Drop your shoulders, unclench your jaw, and let your belly go soft.", "Breathe in low, so your belly rises. Breathe out long. Do that a few times.", "Give it a minute or two. Don't push. If nothing comes, get up and try later."])}<p><b>Tapping below the belly button:</b> only if your bladder doctor or nurse has said it's safe for you. If the muscle that should open tightens instead (dyssynergia), tapping can raise the pressure in your bladder, and that can hurt your kidneys.</p>`)}
    ${sec("Drips after you zip up", `<p>For people with a penis. A little pee can stay in the tube behind the scrotum.</p>${ol(["Finish, then wait a few seconds.", "Put your fingertips about three finger widths behind your scrotum.", "Press up gently and stroke forward, toward the base of the penis.", "Shake or squeeze out what's left. Repeat twice."])}`)}
    ${sec("Timed trips", remBox(), !!rem())}
    ${sec("When to get help", ul(["You can't pee at all and your lower belly is swollen or hurts: call 911 or go to the ER.", "New trouble controlling your bladder or bowels with back pain, or numbness between your legs: call 911.", "Fever, shivering, pain in your side or back, blood in your pee, or no pee all day: call your doctor today.", "Often can't empty, or keep getting infections: ask about a bladder scan. It shows how much is left behind."]))}
    ${noteBox("bladder")}
    ${H.has("msbladder") ? `<p class="sm">If you have MS: <button class="linkbtn" data-guide="msbladder">open the MS bladder and bowel guide</button></p>` : ""}
    ${src([["Urology Care Foundation, nerve-related bladder trouble", "https://www.urologyhealth.org/urology-a-z/n/neurogenic-bladder"], ["Royal Berkshire NHS, bladder not emptying fully", "https://www.royalberkshire.nhs.uk/media/1wiayeqk/incomplete-emptying-of-the-bladder_jun26.pdf"], ["MS Society UK, managing your bladder", "https://onlineshop.mssociety.org.uk/download/sample/282"], ["Royal Devon NHS, drips after peeing", "https://www.royaldevon.nhs.uk/media/fhvbfkqf/what-is-post-micturition-dribble-pmd-794-v4.pdf"], ["European urology guideline, why tapping needs a check first", "https://uroweb.org/guidelines/neuro-urology/chapter/the-guideline"], ["Can Do MS, timed trips", "https://cando-ms.org/resource/ms-and-bladder-spasms/"], ["NHS, kidney infection warning signs", "https://www.nhs.uk/conditions/kidney-infection/"]])}
    ${foot}`;
}
function vBowel() {
  return `${head("Bowel", "Ways to help things move, without straining.")}
    ${sec("Use your body's timing", ul(["Eating wakes up your bowel. That's strongest after breakfast, and about half an hour after a meal is a good time to sit.", "A warm drink with the meal can help it along.", "Same time each day works better than waiting for the urge.", "Give it up to 10 minutes. Nothing? Get up and try after your next meal."]), 1)}
    ${sec("Sit like this", ul(["Feet on a footstool so your knees are higher than your hips. Use a steady one, and hold something as you sit and stand.", "Lean forward with your elbows on your knees.", "Let your belly go soft and breathe out. Don't hold your breath and push."]), 1)}
    ${sec("Belly massage", `<p>It may help some people. The research isn't strong. About 10 minutes, lying back with your head and shoulders propped up.</p>${ol(["Start low on your right side. Stroke up toward your ribs.", "Stroke across, right to left, above your belly button.", "Stroke down your left side.", "Keep circling that way, clockwise as you look down at it. Gentle, steady pressure. It shouldn't hurt."])}<p><b>Skip it</b> if you're pregnant, or have a blocked bowel, a bowel growth, inflammatory bowel disease, a spine injury that isn't stable, or belly surgery in the last 6 weeks. Ask first if you have a hernia or IBS with cramping. A nurse can show you how.</p>`)}
    ${sec("Fiber and fluids", ul(["Most people need about 6 to 8 glasses of fluid a day. If you were told to limit fluids, follow that.", "Add fiber a little at a time, and drink with it. Too much too fast brings gas and bloating.", "Soluble fiber, like psyllium, has the best evidence.", "If your bowel moves slowly or you have IBS, ask your doctor before adding a lot. More isn't always better."]))}
    ${sec("When to get help", ul(["Bad belly pain with vomiting, or a hard, swollen belly and no gas or stool: go to the ER.", "A lot of blood, or black stool like tar: go to the ER.", "New trouble controlling your bowels or bladder with back pain, or numbness between your legs: call 911.", "Blood in your stool, losing weight without trying, a sudden change in your habits, or constipation that doesn't get better: call your doctor."]))}
    ${noteBox("bowel")}
    ${H.has("msbladder") ? `<p class="sm">If you have MS: <button class="linkbtn" data-guide="msbladder">open the MS bladder and bowel guide</button></p>` : ""}
    ${src([["MS Trust, constipation", "https://mstrust.org.uk/a-z/constipation"], ["NHS, constipation", "https://www.nhs.uk/conditions/constipation/"], ["Leicester Hospitals NHS, belly massage", "https://yourhealth.leicestershospitals.nhs.uk/library/chuggs/general-surgery/pelvic-floor-and-bowel-function/2193-massaging-your-tummy-to-help-ease-constipation/file"], ["Leeds Community NHS, who should skip massage", "https://leedscommunityhealthcare.nhs.uk/our-services-a-z/continence-urology-and-colorectal-cucs/bowel-problems-cucs/abdominal-massage-cucs/"], ["MS Society UK, managing constipation", "https://www.mssociety.org.uk/about-ms/signs-and-symptoms/bowel/managing-constipation"], ["NSW Health, planning a bowel routine", "https://aci.health.nsw.gov.au/publications/neurogenic-bowel/management/developing-a-program"], ["Research review: which fiber helps", "https://pmc.ncbi.nlm.nih.gov/articles/PMC13524496/"]])}
    ${foot}`;
}

// ---- notes for an appointment ----
const when = (e) => { const D = new Date(OKT(e.at) ? e.at : e.d + "T12:00"); return D.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }) + (OKT(e.at) ? ", " + D.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }) : ""); };
function noteBox(k) {
  if (draft?.k === k) return `<form class="bc-note" data-bc-form><label class="fld"><span>${NAME[k]} note <em>(optional)</em></span><textarea id="bc-t" maxlength="300" rows="2" placeholder="What happened, or what you want to ask">${esc(draft.t)}</textarea></label><p class="muted sm">Saves today's date and time with it.</p><div class="cta-row"><button class="btn primary" type="submit">Save note</button><button class="btn ghost" type="button" data-bc-x>Cancel</button></div></form>`;
  return `<div class="cta-row"><button class="btn ghost" data-bc-note="${k}">Add a note for my doctor</button></div>`;
}
const docBtn = () => `<button type="button" class="pf-step${peek().doc === true ? " on" : ""}" role="checkbox" aria-checked="${peek().doc === true}" data-bc-doc><span class="pf-box" aria-hidden="true"></span><span><b>Add my body care notes</b><span class="sm">Throat, swallowing, bladder, and bowel notes you saved</span></span></button>`;
function vHub() {
  const L = [...list()].sort((a, b) => (b.at || 0) - (a.at || 0)), row = (k, n, d, b = "Open") => `<div class="hb-row"><div><b>${n}</b><p class="muted sm">${d}</p></div><button class="btn ghost" data-bc-go="${k}" aria-label="${b}: ${n}">${b}</button></div>`;
  return `${head("Body care", "Throat, swallowing, bladder, and bowel help. Open one when you want it.")}
    ${shown("throat") ? `<button class="btn primary lg bc-now" data-bc-go="rescue">My throat closed up. Help me breathe</button>` : ""}
    <section class="share-box hb-rec">${shown("throat") ? row("swallow", "Safer swallowing", "Sitting, small bites, swallowing twice, and when to get checked.") : ""}${MOD.slice(1).filter(([k]) => shown(k)).map(([k, n, d]) => row(k, n, d)).join("")}${MOD.some(([k]) => shown(k)) ? "" : `<p class="muted sm">All of these are hidden. Turn any back on below.</p>`}</section>
    ${L.length ? `<section class="share-box"><h2>Your notes</h2><ul class="bc-log">${L.map((e) => `<li><div><b>${NAME[e.k]}</b><span class="muted sm">${esc(when(e))}</span>${e.note ? `<p class="sm">${esc(e.note)}</p>` : ""}</div><button class="btn ghost sm" data-bc-del="${esc(e.id)}" aria-label="Delete ${NAME[e.k]} note from ${esc(when(e))}">Delete</button></li>`).join("")}</ul><p class="sm muted">Only added to your doctor summary if you check this box.</p>${docBtn()}</section>` : ""}
    <details class="fold bc-pick"><summary><b>Choose what shows here</b></summary><div class="bc-in">${MOD.map(([k, n, d]) => `<button type="button" class="pf-step${shown(k) ? " on" : ""}" role="checkbox" aria-checked="${shown(k)}" data-bc-show="${k}"><span class="pf-box" aria-hidden="true"></span><span><b>${n}</b><span class="sm">${d}</span></span></button>`).join("")}<p class="muted sm">Hiding one keeps its notes.</p></div></details>
    ${foot}`;
}
const PAGE = { hub: vHub, rescue: vRescue, swallow: vSwallow, bladder: vBladder, bowel: vBowel };
const view = () => (PAGE[at] || vHub)();
function open(k) { stop(); at = PAGE[k] ? k : "hub"; draft = null; opened = {}; if (at === "rescue") { way = "nose"; ph = 0; round = 1; on = true; } }
function start(k) { open(k || "hub"); direct = at !== "hub"; }
function back() { stop(); if (draft) { draft = null; H.render(); return true; } if (at !== "hub" && !direct) { const f = at; open("hub"); H.render(); scrollTo(0, 0); $(`[data-bc-go="${f}"]`)?.focus({ preventScroll: true }); return true; } return false; }
let opened = {};
function bind(m) {
  const re = (sel) => { H.render(); if (sel) $(sel)?.focus({ preventScroll: true }); };
  $$(".bc-sec, .bc-pick, .bc-src", m).forEach((d, i) => { const k = at + i; if (k in opened) d.open = opened[k]; d.ontoggle = () => { opened[k] = d.open; }; });
  $$("[data-bc-go]", m).forEach((b) => b.onclick = () => { open(b.dataset.bcGo); direct = false; H.render(); scrollTo(0, 0); const h = $("#main h1"); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } });
  if (at === "rescue") {
    $$("[data-bc-way]", m).forEach((b) => b.onclick = () => { way = b.dataset.bcWay; ph = 0; round = 1; on = true; re(`[data-bc-way="${way}"]`); });
    $("[data-bc-play]", m).onclick = () => { if (on) stop(); else { on = true; ph = 0; } re("[data-bc-play]"); };
    if (on) beat();
  }
  $$("[data-bc-note]", m).forEach((b) => b.onclick = () => { draft = { k: b.dataset.bcNote, t: "" }; re("#bc-t"); });
  const t = $("#bc-t", m); if (t) t.oninput = () => { draft.t = t.value; };
  $$("[data-bc-x]", m).forEach((b) => b.onclick = () => { const k = draft.k; draft = null; re(`[data-bc-note="${k}"]`); });
  $$("[data-bc-form]", m).forEach((f) => f.onsubmit = (e) => { e.preventDefault(); const k = draft.k, now = Date.now(), n = draft.t.trim().slice(0, 300); LOG().push({ id: "bc" + now.toString(36) + Math.random().toString(36).slice(2, 6), d: H.isoOff(0), at: now, k, ...(n ? { note: n } : {}) }); draft = null; save(); re(`[data-bc-note="${k}"]`); toast("Note saved. It's on the Body care page."); });
  $$("[data-bc-del]", m).forEach((b) => b.onclick = () => { const L = LOG(), i = L.findIndex((x) => x?.id === b.dataset.bcDel); if (i < 0) return; const [x] = L.splice(i, 1); save(); re(); toast("Note deleted.", () => { LOG().splice(i, 0, x); save(); H.render(); }); });
  $$("[data-bc-show]", m).forEach((b) => b.onclick = () => { const k = b.dataset.bcShow, h = plain(B().hide) ? B().hide : (B().hide = {}); if (h[k] === true) delete h[k]; else h[k] = true; if (k === "bladder" && h[k]) delete B().rem; save(); re(`[data-bc-show="${k}"]`); });
  $$("[data-bc-rem]", m).forEach((b) => b.onclick = () => { if (rem()) delete B().rem; else B().rem = { on: true, every: 180, last: Date.now() }; save(); re("[data-bc-rem]"); });
  $$("[data-bc-ev]", m).forEach((b) => b.onclick = () => { const r = rem(); if (!r) return; B().rem = { on: true, last: r.last, every: +b.dataset.bcEv }; save(); re(`[data-bc-ev="${b.dataset.bcEv}"]`); });
  $$("[data-bc-went]", m).forEach((b) => b.onclick = () => { went(); re("[data-bc-went]"); });
  bindPick(m, () => {});
}
function went() { const r = rem(); if (r) { B().rem = { on: true, every: r.every, last: Date.now() }; save(); } }

// ---- quiet line on Today, only when turned on and due ----
const due = () => { const r = rem(); return !!r && Date.now() - r.last >= r.every * 6e4; };
function line(m) {
  const now = $(".bc-due", m), want = !!m && H.onToday() && due(); if (!want) { now?.remove(); return; } if (now) return;
  m.insertAdjacentHTML("afterbegin", `<div class="bc-due"><span>Timed break</span><button class="btn ghost sm" data-bc-done>Done</button></div>`);
  $("[data-bc-done]", m).onclick = () => { went(); $(".bc-due", m)?.remove(); };
}
setInterval(() => { if (!document.hidden) line($("#main")); }, 30000);

// ---- hooks: Health row, doctor summary ----
const row = () => `<div class="hb-row"><div><b>Body care</b><p class="muted sm">Throat, swallowing, bladder, and bowel help. Nothing is saved unless you add a note.</p>${shown("throat") ? `<button class="btn ghost sm bc-quick" data-go-bc="rescue">Throat closed up? Help now</button>` : ""}</div><button class="btn ghost" data-go-bc="" aria-label="Open body care">Open</button></div>`;
const docPick = () => list().length ? `<div class="pf-pick"><p class="sm"><b>Body care</b> <span class="muted">Only added to your doctor summary if you check this box.</span></p><div class="pf-opts">${docBtn()}</div></div>` : "";
function bindPick(m, changed) { $$("[data-bc-doc]", m).forEach((b) => b.onclick = () => { const v = B().doc !== true; if (v) B().doc = true; else delete B().doc; save(); b.classList.toggle("on", v); b.setAttribute("aria-checked", v); changed(); }); }
function lines() {
  if (peek().doc !== true) return []; const yr = H.isoOff(-364), L = list().filter((e) => e.d >= yr).sort((a, b) => (b.at || 0) - (a.at || 0)); if (!L.length) return [];
  return ["", "Body care notes (self-reported, last 12 months):", ...L.slice(0, 20).map((e) => `- ${when(e)}: ${NAME[e.k]}.${e.note ? " " + String(e.note).replace(/\s+/g, " ") : ""}`), ...(L.length > 20 ? [`- ${L.length - 20} earlier note${L.length === 21 ? "" : "s"} not listed.`] : [])];
}
return { view, bind, start, back, stop, row, docPick, bindPick, lines, line };
};
