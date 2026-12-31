/* Pain finder (v115): for when you can't tell what hurts, what kind of pain it is, or what to do about it.
   One question per screen, big buttons, every step skippable. Safety check first. Then where (tap a list, or do a
   slow body scan), what it feels like (plain words with examples), what set it off, and how bad. It names the most
   likely kind, says why, and gives 3 to 5 small things to try in order. It remembers what helped last time and asks
   "how is it now?" later on the Today screen. No timers. Saved on this phone only. Not medical advice.
   Pain support build: S.pfd = the one check you're in the middle of, so a movement, a guide, a toy or a reload never loses it.
   Its id becomes the id of the saved entry, and each set logged from the plan carries it (fit.log pf), so nothing is matched by date or name. */
window.NMPainFind = function (H) {
"use strict";
const { $, $$, esc, save, toast, isoOff } = H;
const S = () => H.S();
const log = () => (S().pf ||= []);
const PF_MAX = 300;

// ---- Body regions: [key, label, scan prompt] ----
const REG = [
  ["head", "Head", "Top, sides, back of your head. Behind your eyes."],
  ["face", "Face, jaw, or teeth", "Jaw hinge by your ears. Teeth. Cheeks. Are your teeth pressed together?"],
  ["neck", "Neck", "Front and back of your neck. Turn it a little, slowly."],
  ["shoulders", "Shoulders", "Are they up by your ears? Let them drop and notice what changes."],
  ["arms", "Arms, wrists, or hands", "Upper arms, elbows, wrists, fingers. Any tingling or numb spots?"],
  ["chest", "Chest or ribs", "Front of your chest and around your ribs. Is breathing comfortable?"],
  ["belly", "Belly", "Upper and lower belly. Full, crampy, gassy, or tight?"],
  ["upback", "Upper or mid back", "Between and below your shoulder blades. Around your bra line or ribs in back."],
  ["lowback", "Low back", "Above your belt line. Notice it while you sit, then shift your weight."],
  ["hips", "Hips or butt", "Hip joints, the sides of your hips, where you sit."],
  ["legs", "Legs or knees", "Thighs, knees, shins, calves. Tight, heavy, jumpy, or achy?"],
  ["feet", "Feet or ankles", "Soles, toes, ankles. Burning, cold, numb, or sore?"],
  ["skin", "All over, or my skin", "Is your skin sensitive to clothes or touch? Does everything ache a little?"],
];
const RL = Object.fromEntries(REG.map((r) => [r[0], r[1]]));
const RS = { head: "head", face: "jaw or face", neck: "neck", shoulders: "shoulders", arms: "arms, wrists, or hands", chest: "chest", belly: "belly", upback: "upper back", lowback: "low back", hips: "hips", legs: "legs", feet: "feet", skin: "skin" };
const FS = { ache: "achy", tight: "tight or crampy", nerve: "burning or zingy", sharp: "sharp", throb: "throbbing", stiff: "stiff", hug: "squeezing", press: "bloated" };
const andL = (a) => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
const places = (w) => andL(w.map((k) => RS[k] || k));
const lc = (s) => s.charAt(0).toLowerCase() + s.slice(1);

// ---- How it feels: [key, label, plain example] ----
const FEEL = [
  ["ache", "Ache or sore", "Dull. Like a bruise, or a muscle the day after a workout."],
  ["tight", "Tight, cramping, or pulling", "Like a knot or a charley horse. The muscle might feel hard."],
  ["nerve", "Burning, electric, buzzing, or pins and needles", "Zings, tingles, or burns. Clothes or touch might feel wrong on the skin."],
  ["sharp", "Sharp or stabbing", "Sudden and pointy. Often when you move a certain way."],
  ["throb", "Throbbing or pounding", "Pulses, like it's keeping time with your heartbeat."],
  ["stiff", "Stiff", "Hard to get moving. Often eases once you get going."],
  ["hug", "Squeezing band", "Like a belt or a too-tight hug around your chest, ribs, or belly."],
  ["press", "Pressure, bloated, or crampy belly", "Full, gassy, or waves of cramping."],
  ["dunno", "I don't have words for it", "That's fine. I'll work from where it is and what set it off."],
];
const FL = Object.fromEntries(FEEL.map((f) => [f[0], f[1]]));

// ---- What set it off: [key, label] ----
const CLUE = [
  ["moved", "Moved, lifted, or twisted wrong"], ["fell", "Fell or bumped it"], ["sat", "Sat or lay in one spot too long"],
  ["hot", "Got hot or overheated"], ["cold", "Got cold"], ["stress", "Stressed, tense, or upset"],
  ["food", "Haven't eaten or had water in a while"], ["sleep", "Slept badly"], ["potty", "Need the bathroom, or haven't gone in a while"],
  ["meds", "Meds late or missed"], ["meal", "Started after eating"], ["screen", "Long time on a screen"],
  ["device", "Used phone, mouse, or controller too long"],
  ["new", "This is new. Never felt it like this"],
];
const CL = Object.fromEntries(CLUE.map((c) => [c[0], c[1]]));

// ---- Pain that doesn't feel like pain ----
const HIDE = [
  ["cranky", "Cranky or snappy"], ["focus", "Can't focus"], ["restless", "Can't get comfortable, keep shifting"],
  ["clench", "Jaw or fists clenched"], ["breath", "Holding my breath or breathing shallow"], ["ears", "Shoulders up by my ears"],
  ["slow", "Moving slower or limping more than usual"], ["tired", "More wiped out than usual"], ["touch", "Don't want to be touched"],
];

// ---- Safety first: [key, text, level] 911 = call now, doc = call your doctor today ----
const FLAGS = [
  ["chest", "Chest pain, pressure, or squeezing with shortness of breath, sweating, nausea, or pain in the arm, jaw, or back", "911"],
  ["stroke", "Face drooping, arm or leg suddenly weak on one side, slurred speech, or sudden confusion", "911"],
  ["head", "Sudden, worst headache of your life, or a headache after hitting your head", "911"],
  ["bladder", "Back pain with new trouble controlling your bladder or bowels, or numbness between your legs", "911"],
  ["fever", "Fever with a stiff neck, or fever with bad back pain", "doc"],
  ["belly", "Belly pain that's severe and constant, with vomiting, blood, black stool, or a hard belly", "doc"],
  ["hurt", "You fell or got hurt and can't put weight on it, or something looks bent or very swollen", "doc"],
  ["ms", "New or worse MS symptoms (vision, weakness, numbness, balance) lasting more than a day", "neuro"],
];

// ---- Kinds of pain. Each: name, what it is, steps [title, detail, action?], when to call ----
// action: ["toy", mode] | ["guide", id] | ["fit", cat] | ["tel", "911"]
const KIND = {
  heat: { n: "Heat flare", what: "With MS, getting warm can make nerve pain, weakness, and fatigue flare up. It usually eases once you cool down.", steps: [
    ["Cool down first", "Cold drink, fan or AC, and a cool damp cloth on your neck and wrists.", ["guide", "msheat"]],
    ["Rest somewhere cool for 15 to 20 minutes", "Lie down if you can. Let your body temperature come down."],
    ["Check again once you're cool", "If the pain eases as you cool, heat may have been part of it. That's useful to know."]],
    call: "If it doesn't ease once you're cool, or you have new weakness or vision changes, call your neurologist." },
  nerve: { n: "Nerve pain", what: "Burning, zinging, or pins and needles often comes from nerves, though other things can feel like this. It's common with MS. Stretching and heat often don't help it much.", steps: [
    ["Take your nerve pain medicine if it's due", "Only as prescribed. Don't double up if you missed one; ask your pharmacist."],
    ["Cool, not hot", "Wrap a cool pack in a towel, 10 to 15 minutes. Skip it if cold makes it worse."],
    ["Change the feeling", "Firm pressure with your hand, a snug sock or sleeve, or rub the area. Some textures calm nerve pain better than ice does."],
    ["Give your brain something else for 5 minutes", "Nerve pain gets louder when you watch it.", ["toy", "wrap"]],
    ["Read up on MS pain types", "Nerve pain, the MS hug, and face pain each have their own fixes.", ["guide", "mspain"]]],
    call: "New, spreading, or lasting more than a day? Call your neurologist. An electric zing down your back when you bend your neck is worth mentioning at your next visit." },
  hug: { n: "MS hug", what: "A squeezing band around the chest, ribs, or belly. People with MS can get this from changed nerve signals, tight muscles between the ribs, or both. Your answers can't show which, and they can't rule out other causes, even if you already have MS. Chest pain needs ruling out first.", steps: [
    ["Slow breaths: in for 4, out for 6", "Long breaths out relax the muscles between your ribs.", ["toy", "breathe"]],
    ["Loosen anything tight", "Bra, waistband, belt, compression shirt."],
    ["Try pressure, or try loose", "Some people feel better with firm, even pressure from a flat hand or a wrap. Others need nothing touching. Try both."],
    ["Cool down if you're warm", "Heat can set it off."]],
    call: "Chest pressure with shortness of breath, sweating, nausea, or pain in your arm or jaw: call 911. You can't tell a hug from your heart on your own.", tel: true },
  spasm: { n: "Muscle spasm or tightness", what: "It can feel like a muscle clamped down and won't let go. With MS this can be spasticity: stiff, tight, or jumpy muscles.", steps: [
    ["Slow stretch, 30 seconds, no bouncing", "Stretch the tight muscle to a mild pull, never pain. Breathe out as you ease in.", ["fit", "yoga"]],
    ["Change position", "If you've been sitting, stand or lie down. If you've been lying, sit up."],
    ["Mild warmth for 10 minutes, if heat is OK for you", "Warm, not hot. Skip it if heat makes your MS worse."],
    ["Drink a glass of water", "Low fluids make cramps worse."],
    ["Read the spasticity guide", "Triggers and what helps.", ["guide", "msspasm"]]],
    call: "Spasms getting stronger or more frequent? Tell your neurologist. There are treatments for spasticity." },
  strain: { n: "Strain or sprain", what: "This could be a sore or strained muscle or joint. A mild one often gets better on its own in a few days to a couple of weeks.", steps: [
    ["Rest it", "Skip the move that hurts. Don't push through it today."],
    ["Cold pack, 15 minutes", "Wrapped in a towel. OK to repeat every couple of hours for the first 2 days."],
    ["Gentle movement after a day", "Move it in the range that doesn't hurt. Total rest makes it stiff."],
    ["Cane on the other side", "If a leg or hip is sore, hold your cane in the hand opposite the sore side."]],
    call: "Can't put weight on it, it's very swollen or looks wrong, or you hit your head: get seen today." },
  stiff: { n: "Stiffness", what: "Joints and muscles get stiff from staying still, bad sleep, or MS. Gentle movement helps some people.", steps: [
    ["Move slowly for 2 to 5 minutes", "Ankle circles, shoulder rolls, a seated march.", ["fit", "seat"]],
    ["Warm shower or warm cloth, if heat is OK for you", "Warm, not hot."],
    ["Shift position whenever you notice", "No timer needed. Just change it up when you catch yourself frozen."]],
    call: "Stiffness with a hot, red, swollen joint, or stiffness that's suddenly much worse: call your doctor." },
  tension: { n: "Tension headache or neck tension", what: "Tight muscles in your neck, shoulders, scalp, and jaw. Stress, screens, hunger, and bad sleep set it off.", steps: [
    ["Glass of water and a small snack", "Hunger and thirst can bring on headaches."],
    ["Drop your shoulders, unclench your jaw", "Teeth apart, tongue resting, shoulders down. Do it 3 times."],
    ["Cool cloth on your forehead or the back of your neck", "5 to 10 minutes."],
    ["Rest your eyes off screens for 10 minutes", "Look at something far away, or close your eyes."]],
    call: "Sudden worst headache of your life, headache with fever and a stiff neck, or after hitting your head: 911 or the ER.", tel: true },
  throbhead: { n: "Pounding headache", what: "A throbbing headache, sometimes with light or sound bothering you. Can be a migraine-type headache.", steps: [
    ["Dark, quiet room. Lie down", "Cut light and noise as much as you can."],
    ["Cool cloth on your forehead or neck", "10 minutes."],
    ["Water", "Small sips if you feel queasy."],
    ["Your usual headache medicine, as directed", "Follow the label or your doctor's plan."]],
    call: "Sudden worst headache of your life, with fever and a stiff neck, vision loss, weakness, or after a head bump: 911 or the ER.", tel: true },
  jaw: { n: "Jaw clenching", what: "Clenching or grinding tires out your jaw muscles. Stress and focus make it worse. You often don't notice you're doing it.", steps: [
    ["Lips together, teeth apart", "Tongue resting on the floor of your mouth. Check a few times today."],
    ["Warm cloth on your jaw", "5 to 10 minutes, if heat is OK for you."],
    ["Soft foods today", "Skip gum, jerky, and tough stuff."]],
    call: "Tooth pain, swelling, or fever: see a dentist soon, same day if your face is swelling. Jaw pain with chest pressure or shortness of breath: call 911." },
  belly: { n: "Belly cramps (IBS-type)", what: "Gut cramps, gas, and bloating. Food, stress, and bathroom timing are the usual triggers.", steps: [
    ["Bathroom first, if you need it", "Don't rush it."],
    ["Warm pack on your belly, 10 to 15 minutes", "Warm, not hot."],
    ["Peppermint tea, or small sips of water", "Peppermint is low-FODMAP and calms gut cramps for many people."],
    ["Loosen your waistband. Lie on your left side or walk slowly", "Either can help gas move."],
    ["Think back: anything high-FODMAP today?", "Jot it in your notes so you can spot the pattern later.", ["guide", "isitbelly"]]],
    call: "Severe pain that won't let up, fever, vomiting, blood, black stool, or a hard belly: get seen today, or call 911 if it's bad." },
  basics: { n: "Running on empty", what: "Hunger, thirst, missed meds, and bad sleep all turn up the pain volume. The basics are worth a look first. They may or may not be what's behind it.", steps: [
    ["Eat something with protein", "Even a few bites."],
    ["Drink a glass of water", ""],
    ["Missed meds? Take them if it's OK to", "Don't double up unless your pharmacist says to."],
    ["Bathroom, then rest 15 minutes", "Lie down somewhere cool."]],
    call: "If fixing the basics doesn't help and it's getting worse, call your doctor." },
  fam: { n: "Familiar pain", what: "You said this is a pain you know, with nothing new about it. These are choices, not a treatment plan, and they don't say what's causing it. If a doctor or therapist gave you a plan, that comes first.", steps: [
    ["Change position", "Sit if you're standing, lie down if you're sitting, or the other way around."],
    ["Warm or cool, whichever you usually like", "Wrapped in a towel, 10 to 15 minutes. Skip heat if it makes your MS worse, and skip both on skin that can't feel well."],
    ["Your usual pain medicine, if it's due", "Only as prescribed or as the label says. Don't double up."],
    ["Do the painful job in smaller pieces, or leave it", "Break it up, or let it wait."],
    ["Slow breathing", "In for 4, out for 6, a few times.", ["toy", "breathe"]],
    ["Rest, and do nothing else about it", "That's a real choice too."]],
    call: "If it changes, spreads, gets worse, or stops you doing things you could do before, call your doctor or run the full check." },
  general: { n: "Not sure yet", what: "That's OK. Not knowing is normal, especially if pain is hard for you to read. These are general things to try. They may help some.", steps: [
    ["Cool down if you're warm", "Heat makes most things worse with MS."],
    ["Water and a small snack", ""],
    ["Change position", "Sit if you're standing, lie down if you're sitting, or the other way around."],
    ["Six slow breaths", "In for 4, out for 6.", ["toy", "breathe"]],
    ["Check again in a while", "I'll ask how it's going on the Today screen."]],
    call: "If it's getting worse, it's new and strong, or something feels wrong, call your doctor. Trust that feeling even if you can't name it." },
};

// ---- Guessing engine: plain scores, so the "why" is easy to say ----
function guess(d) {
  const w = new Set(d.where), f = new Set(d.feel), c = new Set(d.clue), sc = {}, why = {};
  const add = (k, n, r) => { sc[k] = (sc[k] || 0) + n; (why[k] ||= []).push(r); };
  const any = (set, keys) => keys.some((k) => set.has(k));
  const headish = any(w, ["head", "neck", "shoulders", "face"]);
  if (c.has("hot")) add("heat", 4, "You got hot. MS symptoms flare with heat.");
  if (f.has("nerve")) add("nerve", 4, "Burning, zinging, or tingling sounds like nerves.");
  if (f.has("nerve") && any(w, ["arms", "legs", "feet", "face", "skin"])) add("nerve", 1, `It's in your ${w.has("feet") ? "feet" : w.has("legs") ? "legs" : w.has("arms") ? "arms, wrists, or hands" : w.has("face") ? "face" : "skin"}, a common spot for nerve pain.`);
  if (f.has("nerve") && c.has("hot")) add("heat", 1, "You said nerve-type pain and heat together. Heat can bring that on with MS.");
  if (f.has("hug")) add("hug", 5, "You said it squeezes like a band. People with MS often describe the hug that way.");
  if (f.has("hug") && any(w, ["chest", "belly", "upback"])) add("hug", 1, "It's around your chest or ribs, where people often feel it. Other causes can be felt there too.");
  if (f.has("tight")) add("spasm", 3, "Tight or cramping can be a muscle clamping down.");
  if (f.has("tight") && any(w, ["legs", "lowback", "upback", "neck", "shoulders", "feet"])) add("spasm", 1, "That's a common spot for spasms.");
  if (f.has("tight") && (c.has("sat") || c.has("cold"))) add("spasm", 1, "Sitting still or getting cold tightens muscles.");
  if (f.has("tight") && c.has("food")) add("spasm", 1, "Low fluids make cramps worse.");
  if (c.has("moved")) add("strain", 4, "It started after moving, lifting, or twisting.");
  if (c.has("fell")) add("strain", 4, "You fell or bumped it.");
  if (f.has("sharp")) add("strain", 2, "Sharp pain with movement can happen with a strain.");
  if (f.has("ache") && !headish && !w.has("belly")) add("strain", 1, "Achy and sore can be a tired or strained muscle.");
  if (f.has("stiff")) add("stiff", 4, "You said stiff.");
  if (c.has("device") && w.has("arms")) add("stiff", 2, "Hours of the same small hand movements can leave hands, wrists, and forearms sore or stiff.");
  if (c.has("sat")) add("stiff", 2, "You've been in one spot too long.");
  if (c.has("sleep") && !headish) add("stiff", 1, "Bad sleep leaves you stiff.");
  if (headish && (f.has("ache") || f.has("tight") || f.has("press") || f.has("dunno") || !f.size)) add("tension", 3, "Head, neck, or shoulders with an ache or tightness can be tension.");
  if (headish && c.has("stress")) add("tension", 2, "Stress tightens neck and jaw muscles.");
  if (headish && c.has("screen")) add("tension", 2, "Long screen time strains your neck and eyes.");
  if (headish && c.has("device") && !c.has("screen")) add("tension", 2, "Looking down at a phone or holding still at a screen can tire your neck.");
  if (headish && c.has("food")) add("tension", 1, "Hunger and thirst cause headaches.");
  if (w.has("head") && f.has("throb")) add("throbhead", 5, "Pounding in your head.");
  if (w.has("face") && (f.has("ache") || f.has("tight") || f.has("dunno") || !f.size)) add("jaw", 3, "Jaw or face ache can come from clenching.");
  if (w.has("face") && (c.has("stress") || (d.hide || []).includes("clench"))) add("jaw", 2, "Stress or a clenched jaw.");
  if (w.has("belly")) add("belly", 2, "It's in your belly.");
  if (f.has("press")) add("belly", 3, "Bloated or crampy belly.");
  if (w.has("belly") && f.has("tight")) add("belly", 1, "Crampy belly.");
  if (c.has("meal")) add("belly", 2, "It started after eating.");
  if (c.has("potty")) add("belly", 2, "Bathroom timing is off.");
  if (c.has("food")) add("basics", 2, "You haven't eaten or had water in a while.");
  if (c.has("meds")) add("basics", 3, "Meds are late or missed.");
  if (c.has("sleep")) add("basics", 1, "Bad sleep turns up pain.");
  const R = Object.entries(sc).sort((a, b) => b[1] - a[1]).map(([k, s]) => ({ k, s, why: why[k] }));
  if (!R.length || R[0].s < 2) R.unshift({ k: "general", s: 0, why: [d.where.length || d.feel.length ? "Not enough clues to say for sure." : "You couldn't pin it down yet. That's OK."] });
  return R;
}

// ---- "Did it help?" memory: what worked last time for the same kind or the same spot ----
function helpedBefore(k, where) {
  const L = log().filter((e) => e.res === "better" && (e.tried || []).length && (e.k === k || (e.where || []).some((x) => where.includes(x))));
  const e = L[L.length - 1]; if (!e) return null;
  const K = KIND[e.k]; return { e, steps: (e.tried || []).map((i) => K?.steps[i]?.[0]).filter(Boolean) };
}

// ---- Draft and steps ----
const STEPS = ["safe", "where", "feel", "clue", "num", "plan"];
let d = null;
const obj = (x) => !!x && typeof x === "object" && !Array.isArray(x), okT = (t) => typeof t === "number" && isFinite(t) && t > 0;
const clock = (t) => { const x = new Date(t), same = x.toLocaleDateString("en-CA") === isoOff(0), tm = x.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }); return same ? tm : `${x.toLocaleDateString(undefined, { month: "short", day: "numeric" })}, ${tm}`; };
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
function start(o = {}) { d = { id: newId(), t: Date.now(), step: "safe", where: [], feel: [], clue: [], hide: [], p: undefined, flag: null, scan: -1, alt: null, ticks: {}, saved: false, doc: false, note: "", ...o }; }
// Ticks are kept for each possibility, by step number. Looking at another one and coming back doesn't clear them.
const ticks = (k) => { const T = Object.hasOwn(d.ticks, k) ? d.ticks[k] : null; return Array.isArray(T) ? T : (d.ticks[k] = []); };
/* The check in progress. It's written once you've answered something, so opening the finder and leaving never replaces an unfinished one. */
const LIVE = ["where", "feel", "clue", "num", "plan"];
function keep() {
  if (!d || d.flag || !LIVE.includes(d.step)) return;
  if (d.saved) keepPl(); if (d.saved && other()) return save(); // a saved plan has its own entry, so it never takes the place of a different unfinished one
  const x = { id: d.id, t: d.t, u: Date.now(), step: d.step }; for (const k of ["where", "feel", "clue", "hide", "poss"]) if (d[k]?.length) x[k] = d[k].slice();
  for (const k of ["p", "alt", "st", "im", "ims", "pr", "fam"]) if (d[k] != null) x[k] = d[k]; if (Object.keys(d.ticks).length) x.ticks = d.ticks; if (d.saved) x.saved = 1; if (d.doc) x.doc = 1; if (d.note) x.note = d.note;
  S().pfd = JSON.parse(JSON.stringify(x)); save();
}
/* A saved entry's k and tried are what it reports, and stay with the later answer. pl is the plan page itself: the possibilities it was given, the one chosen, and the ticks for each, so it can be opened again without the draft copy. */
function plOf(c) {
  const x = { poss: c.fam ? ["fam"] : c.poss, ticks: {} }; for (const [k, T] of Object.entries(c.ticks)) if (T.length) x.ticks[k] = T;
  for (const k of ["alt", "st", "p", "pr"]) if (c[k] != null) x[k] = c[k]; if (c.note && !c.doc) x.note = c.note; return JSON.stringify(x);
}
function keepPl() { const e = mine(); if (!e || d.step !== "plan") return; ranked(); const x = plOf(d), o = fromRec(e); if (!o || plOf(o) !== x) e.pl = JSON.parse(x); } // looking at an entry without changing it writes nothing
function read(x) { // saved data is checked before it's used. Anything that doesn't fit is left out, never guessed
  if (!obj(x) || typeof x.id !== "string" || !/^[\w-]{1,40}$/.test(x.id) || !LIVE.includes(x.step)) return null;
  const L = (v, O) => Array.isArray(v) ? [...new Set(v.filter((k) => typeof k === "string" && Object.hasOwn(O, k)))] : [], HL = Object.fromEntries(HIDE), o = { id: x.id, t: okT(x.t) ? x.t : 0, u: okT(x.u) ? x.u : 0, step: x.step, where: L(x.where, RL), feel: L(x.feel, FL), clue: L(x.clue, CL), hide: L(x.hide, HL), poss: L(x.poss, KIND), ticks: {}, doc: !!x.doc, note: typeof x.note === "string" ? x.note.slice(0, 200) : "", flag: null, scan: -1 };
  o.p = Number.isInteger(x.p) && x.p >= 0 && x.p <= 10 ? x.p : undefined; o.alt = typeof x.alt === "string" && Object.hasOwn(KIND, x.alt) ? x.alt : null; if (okT(x.st)) o.st = x.st; if (x.fam) o.fam = 1; if (okT(x.pr) && o.p != null) o.pr = x.pr; if (!o.poss.length) delete o.poss;
  if (obj(x.ticks)) for (const k of Object.keys(x.ticks)) if (Object.hasOwn(KIND, k) && Array.isArray(x.ticks[k])) o.ticks[k] = [...new Set(x.ticks[k].filter((i) => Number.isInteger(i) && i >= 0 && i < KIND[k].steps.length))];
  o.im = readIm(x.im); if (!o.im) delete o.im; o.ims = readL(x.ims); if (!o.ims.length) delete o.ims; o.saved = !!log().find((e) => e.id === o.id); if (x.saved && !o.saved && o.step === "plan") o.gone = 1; // its saved entry was removed, so it's a draft again
  return o;
}
const readIm = (m) => obj(m) && ["better", "same", "worse", "idk"].includes(m.a) ? { a: m.a, at: okT(m.at) ? m.at : 0, ...(Array.isArray(m.s) ? { s: m.s.filter((q) => typeof q === "string").slice(0, 300) } : {}), ...(["less", "same", "more", "idk"].includes(m.fa) ? { fa: m.fa } : {}), ...(["yes", "some", "no", "idk"].includes(m.fn) ? { fn: m.fn } : {}) } : null;
const readL = (L) => Array.isArray(L) ? L.map(readIm).filter(Boolean) : [];
const open = () => read(S().pfd); // the one you can go back to
const other = () => { const x = open(); return x && !x.saved && x.id !== d?.id ? x : null; }; // a different one that isn't finished
const otherNote = () => { const x = !d.saved && other(); return x ? `<p class="muted sm pf-other">You have an unfinished ${x.step === "plan" ? "pain plan" : "check"}${x.where.length ? ` for your ${esc(places(x.where))}` : ""}${x.u ? ` from ${esc(clock(x.u))}` : ""}. Going on here starts a new one in its place. <button type="button" class="linkbtn" data-pf="cont">Go back to the unfinished one</button></p>` : ""; };
const fromRec = (e) => { if (!e || e.flag || !e.id) return null; const k = Object.hasOwn(KIND, e.k) ? e.k : "general", pl = obj(e.pl) ? e.pl : {}, poss = Array.isArray(pl.poss) ? pl.poss.filter((q) => typeof q === "string" && Object.hasOwn(KIND, q)) : []; /* an entry from before pl knows only k */ return read({ id: e.id, t: e.at, u: e.at, step: "plan", where: e.where, feel: e.feel, clue: e.clue, hide: e.hide, p: pl.p ?? e.p, pr: pl.pr, poss: poss.length ? poss : [k], alt: pl.alt, ticks: { ...(poss.length ? {} : { [k]: e.tried }), ...(obj(pl.ticks) ? pl.ticks : {}) }, doc: e.doc, note: e.note ?? pl.note, st: pl.st ?? e.at, im: e.im, ims: e.ims, fam: k === "fam" ? 1 : 0, saved: 1 }); };
/* o.full = the detailed finder. o.run = go back to one check by its id. Anything else opens the choices. Returns false if that check can't be found. */
function enter(o = {}) {
  if (o.full) { start(o.where ? { where: o.where.filter((k) => Object.hasOwn(RL, k)) } : {}); return true; }
  if (o.run) { if (d && d.id === o.run) return true; const x = open(), y = x && x.id === o.run ? x : fromRec(log().find((e) => e.id === o.run)); if (!y) return false; d = y; return true; }
  start({ step: "home" }); return true;
}
const has = (id) => !!id && ((d && d.id === id && LIVE.includes(d.step)) || open()?.id === id || log().some((e) => e.id === id && !e.flag));
function back() { // in-app back: one step at a time
  if (!d) return false;
  if (d.flag) { d.flag = null; H.render(); return true; }
  if (d.step === "where" && d.scan >= 0) { d.scan = d.scan === 0 ? -2 : d.scan - 1; H.render(); return true; }
  if (d.step === "where" && d.scan === -2) { d.scan = -1; H.render(); return true; }
  if (d.step === "home") return false;
  if (d.step === "fam") { d.step = "home"; H.render(); return true; }
  if (d.step === "famc") { d.step = "fam"; H.render(); return true; }
  if (d.saved || d.back0) return false;
  if (d.fam) { d.step = "famc"; H.render(); return true; }
  const i = STEPS.indexOf(d.step); if (i < 0) return false; if (i === 0) { start({ step: "home" }); H.render(); return true; }
  d.step = STEPS[i - 1]; H.render(); keep(); return true;
}
const nav = (n, label = "Next") => `<div class="pf-nav">${n > 0 ? `<button class="btn ghost" data-pf="back">Back</button>` : ""}<button class="btn primary lg" data-pf="next">${label}</button></div>`;
const head = (n, h, sub) => `<section class="list-h pf-h"><div><p class="eyebrow">Pain finder · ${n + 1} of 6</p><h1>${h}</h1>${sub ? `<p class="muted">${sub}</p>` : ""}</div></section>`;
const chk = (attr, k, label, on, sub) => `<button type="button" class="pf-opt${on ? " on" : ""}" role="checkbox" aria-checked="${on}" data-${attr}="${k}"><span class="pf-box" aria-hidden="true"></span><span><b>${esc(label)}</b>${sub ? `<span class="muted sm">${esc(sub)}</span>` : ""}</span></button>`;

// Body figure, front and back. Shows what you've picked; the buttons do the picking.
function fig(sel) {
  const on0 = (k) => (sel.includes(k) || sel.includes("skin") ? " on" : "");
  return figW((k) => `class="pf-z${on0(k)}"`, `Body outline, front and back${sel.length ? ". Marked: " + esc(sel.map((k) => RL[k]).join(", ")) : ""}`, "pf-fig");
}
// z(k) returns the attributes for zone k. Shared by the picker figure and the doctor-summary heat map.
function figW(z, label, cls) {
  const body = (ox, back) => `
    <circle ${z("head")} cx="${ox}" cy="22" r="16"/>${back ? "" : `<ellipse ${z("face")} cx="${ox}" cy="29" rx="10" ry="7"/>`}
    <rect ${z("neck")} x="${ox - 6}" y="37" width="12" height="10" rx="3"/>
    <rect ${z(back ? "upback" : "chest")} x="${ox - 20}" y="46" width="40" height="40" rx="9"/>
    <rect ${z(back ? "lowback" : "belly")} x="${ox - 18}" y="87" width="36" height="28" rx="7"/>
    <ellipse ${z("shoulders")} cx="${ox - 25}" cy="52" rx="9" ry="7"/><ellipse ${z("shoulders")} cx="${ox + 25}" cy="52" rx="9" ry="7"/>
    <rect ${z("arms")} x="${ox - 37}" y="59" width="11" height="58" rx="5.5"/><rect ${z("arms")} x="${ox + 26}" y="59" width="11" height="58" rx="5.5"/>
    <circle ${z("arms")} cx="${ox - 31.5}" cy="124" r="6"/><circle ${z("arms")} cx="${ox + 31.5}" cy="124" r="6"/>
    <rect ${z("hips")} x="${ox - 20}" y="116" width="40" height="22" rx="8"/>
    <rect ${z("legs")} x="${ox - 18}" y="139" width="15" height="84" rx="7"/><rect ${z("legs")} x="${ox + 3}" y="139" width="15" height="84" rx="7"/>
    <ellipse ${z("feet")} cx="${ox - 11}" cy="229" rx="9" ry="5"/><ellipse ${z("feet")} cx="${ox + 11}" cy="229" rx="9" ry="5"/>
    <text x="${ox}" y="250" text-anchor="middle" class="pf-fl">${back ? "Back" : "Front"}</text>`;
  return `<svg class="${cls}" viewBox="0 0 240 258" role="img" aria-label="${label}">${body(60, false)}${body(180, true)}</svg>`;
}

function vSafe() {
  return `${head(0, "Something hurts", "First, a quick safety check. Then we figure out what kind of pain it is and what to try.")}
    ${otherNote()}
    <section class="pf-wrap"><h2>Any of these right now?</h2><p class="muted sm">Tap one if it fits. If none do, tap "None of these."</p>
    <div class="pf-opts">${FLAGS.map(([k, t]) => `<button type="button" class="pf-opt flag" data-pff="${k}"><span><b>${esc(t)}</b></span></button>`).join("")}</div></section>
    <div class="pf-nav"><button class="btn primary lg" data-pf="next">None of these</button></div>
    ${H.sick ? `<p class="muted sm">Not really pain? <button class="linkbtn" data-pf="sick">Feeling sick or wiped out instead</button></p>` : ""}
    ${H.nf ? `<p class="muted sm">Numb, tingling, or weird skin feelings? <button class="linkbtn" data-pf="nf">Nerve and skin check</button></p>` : ""}
    <p class="muted fine">Not medical advice. If something feels seriously wrong, trust that and call.</p>`;
}
function vFlag() {
  const f = FLAGS.find((x) => x[0] === d.flag), lv = f[2];
  const t = lv === "911" ? ["Call 911 now", "Don't drive yourself. Unlock the door if you can, and sit or lie down. If you're alone, call first, then text someone close."]
    : lv === "doc" ? ["Get seen today", "Call your doctor's office now and tell them exactly what you tapped. If they're closed or you can't reach them, go to urgent care or the ER. If it gets worse fast, call 911."]
    : ["Call your neurologist today", "New or worse MS symptoms lasting over a day can be a relapse. Call your neurologist's office today. Sudden vision loss, sudden weakness on one side, or trouble speaking: call 911."];
  return `<section class="list-h"><div><p class="eyebrow">Safety check</p><h1>${t[0]}</h1></div></section>
    <section class="pf-wrap pf-flag ${lv}"><p><b>You tapped:</b> ${esc(f[1])}.</p><p>${esc(t[1])}</p>
    <div class="cta-row">${lv === "911" || lv === "doc" ? `<a class="btn sos" href="tel:911">Call 911</a>` : ""}${d.flag === "ms" ? `<button class="btn ghost" data-pfg="msrelapse">Is it a relapse?</button>` : ""}${d.flag === "chest" ? `<button class="btn ghost" data-pfg="isitheart">Is it a heart attack?</button>` : ""}${d.flag === "stroke" ? `<button class="btn ghost" data-pfg="isitstrokems">Is it a stroke?</button>` : ""}${d.flag === "head" ? `<button class="btn ghost" data-pfg="isithead">Hit my head</button>` : ""}${d.flag === "belly" ? `<button class="btn ghost" data-pfg="isitbelly">IBS or something else?</button>` : ""}</div></section>
    <div class="pf-nav"><button class="btn ghost" data-pf="unflag">I tapped that by mistake</button></div>`;
}
function vWhere() {
  if (d.scan === -2) return `${head(1, "Pain can hide", "If you can't feel pain clearly, your body may still be showing it. Any of these going on?")}
    <section class="pf-wrap"><div class="pf-opts">${HIDE.map(([k, t]) => chk("pfh", k, t, d.hide.includes(k))).join("")}</div>
    <p class="muted sm">Did you tap two or more? Then something is probably bothering your body. Next, the app checks one body area at a time.</p></section>
    <div class="pf-nav"><button class="btn ghost" data-pf="scanoff">Back to the list</button><button class="btn primary lg" data-pf="scan0">Start the body scan</button></div>`;
  if (d.scan >= 0) {
    const r = REG[d.scan], has = d.where.includes(r[0]);
    return `<section class="list-h pf-h"><div><p class="eyebrow">Body scan · ${d.scan + 1} of ${REG.length}</p><h1>${esc(r[1])}</h1><p class="muted">${esc(r[2])}</p></div></section>
      <section class="pf-wrap pf-scan"><p class="muted sm">Take 2 slow breaths and just notice. No right answer.</p>
      <div class="pf-opts"><button class="pf-opt${has ? " on" : ""}" data-pfs="yes"><span><b>Something's there</b><span class="muted sm">Hurts, or feels off or weird</span></span></button>
      <button class="pf-opt" data-pfs="no"><span><b>Nothing here</b></span></button><button class="pf-opt" data-pfs="unsure"><span><b>Not sure</b><span class="muted sm">Skip it for now</span></span></button></div>
      ${d.where.length ? `<p class="muted sm">Marked so far: ${esc(d.where.map((k) => RL[k]).join(", "))}.</p>` : ""}</section>
      <div class="pf-nav"><button class="btn ghost" data-pf="back">Back</button><button class="btn ghost" data-pf="scandone">Done scanning</button></div>`;
  }
  return `${head(1, "Where is it?", "Tap every spot that hurts or feels off. Can't tell? Try the slow body scan.")}
    <section class="pf-wrap pf-where">${fig(d.where)}
      <div class="pf-opts two">${REG.map(([k, l]) => chk("pfw", k, l, d.where.includes(k))).join("")}</div>
      <button class="btn ghost pf-scanbtn" data-pf="hide">I can't tell. Help me check</button></section>${nav(1)}`;
}
function vFeel() {
  return `${head(2, "What's it like?", `Tap any that fit. Pick more than one if it's mixed.${d.where.length ? ` Thinking about: your ${esc(places(d.where))}.` : ""}`)}
    <section class="pf-wrap"><div class="pf-opts">${FEEL.map(([k, l, s]) => chk("pfe", k, l, d.feel.includes(k), s)).join("")}</div></section>${nav(2)}`;
}
function vClue() {
  return `${head(3, "What might have set it off?", "Tap any that happened today. Skip if none.")}
    <section class="pf-wrap"><div class="pf-opts two">${CLUE.map(([k, l]) => chk("pfc", k, l, d.clue.includes(k))).join("")}</div></section>${nav(3)}`;
}
function vNum() {
  return `${head(4, "How much is it getting in the way?", "Rate it by what it stops you doing, not by how tough you are. Optional.")}
    ${d.p == null && recent() ? `<section class="pf-wrap pf-reuse"><p>You put pain at <b>${esc(recent().p)}</b> at ${esc(clock(recent().at))}, ${esc(recent().src)}. Still about right?</p><div class="cta-row"><button class="btn ghost" data-pf="usep">Yes, use ${esc(recent().p)}</button></div><p class="muted sm">It won't be logged a second time.</p></section>` : ""}
    <section class="pf-wrap">${H.NMP.scale(d.p, "pfp", "Pain right now, 0 to 10")}</section>${nav(4, d.p == null ? "Skip" : "Next")}`;
}
function actBtn(a, i) {
  if (!a) return "";
  const [t, v] = a;
  if (t === "toy") return `<button class="btn ghost sm" id="pfa-${i}" data-pft="${v}">${v === "breathe" ? "Breathe with me" : v === "wrap" ? "Bubble wrap" : "Open a toy"}</button>`;
  if (t === "guide") return `<button class="btn ghost sm" id="pfa-${i}" data-pfg="${v}">Open guide</button>`;
  if (t === "fit") return `<button class="btn ghost sm" id="pfa-${i}" data-pfx="${v}">${v === "yoga" ? "Gentle stretches" : "Seated moves"}</button>`;
  return "";
}
/* A pain number you gave in the last 3 hours, with where it came from. It's offered, never assumed to still be true. */
function recent() {
  const now = Date.now(), ok = (e) => okT(e?.at) && now - e.at >= 0 && now - e.at < 3 * 36e5, n = (v) => Number.isInteger(+v) && v != null && v !== "" && +v >= 0 && +v <= 10;
  const A = [...(S().pc || []).filter((e) => ok(e) && n(e.p) && e.src !== "pf").map((e) => ({ p: +e.p, at: e.at, src: e.src === "dc" ? "in your health check" : "on the pain scale" })), ...[S().sitrep].filter((e) => ok(e) && n(e.pain)).map((e) => ({ p: +e.pain, at: e.at, src: "in your check-in" }))].sort((a, b) => a.at - b.at);
  return A[A.length - 1] || null;
}
function ranked() { // the possibilities this check was given. A later app version can't quietly change them
  const R = guess(d); if (d.fam) return [{ k: "fam", s: 9, why: [] }]; if (!d.poss) d.poss = R.filter((x, i) => !i || (x.s >= 2 && x.k !== "general")).slice(0, 4).map((x) => x.k);
  return d.poss.map((k) => R.find((x) => x.k === k) || { k, s: 2, why: [] });
}
const kNow = () => d.alt || ranked()[0].k;
function vPlan() {
  const R = ranked(), k = d.alt || R[0].k, K = KIND[k], top = R.find((x) => x.k === k) || { k, why: [] }, others = R.filter((x) => x.k !== k && x.k !== "general").slice(0, 2), T = ticks(k);
  const hb = helpedBefore(k, d.where), p = d.p;
  const sum = [d.where.length ? `Where: ${places(d.where)}` : "", d.feel.filter((x) => x !== "dunno").length ? `Feels: ${andL(d.feel.filter((x) => x !== "dunno").map((x) => FS[x]))}` : "", p != null ? `Pain ${p}${d.pr ? ` (from ${clock(d.pr)})` : ""}` : ""].filter(Boolean).join(" · ");
  const hiNote = p != null && p >= 7 ? `<p class="pf-warn"><b>Pain at ${esc(p)} is severe.</b> Resting is fine, and so is calling your doctor. If it's new, sudden, or keeps climbing, call your doctor now.</p>` : "";
  const newNote = d.clue.includes("new") ? `<p class="pf-warn"><b>New pain you've never had before</b> is worth a call to your doctor, even if it's not severe.</p>` : "";
  return `<section class="list-h pf-h"><div><p class="eyebrow">${d.fam ? "Familiar pain · choices" : "Pain finder · your plan"}</p><h1>${d.fam ? `Choices for your ${esc(d.where.length ? places(d.where) : "familiar pain")}` : k === "general" ? "Things you could try" : `One possibility: ${esc(K.n)}`}</h1>${sum ? `<p class="muted sm">${esc(sum)}</p>` : ""}</div></section>
    <p class="muted sm pf-asof">${d.st ? `Safety questions answered ${esc(clock(d.st))}. ` : ""}Coming back to this page isn't a new safety check. <button type="button" class="linkbtn" data-pf="again">Something changed? Check again</button></p>
    ${hiNote}${newNote}
    ${hb ? `<section class="pf-wrap pf-hb"><h2>What you did last time</h2><p>${esc(fmtAgo(hb.e.at))}, for ${esc(hb.e.where?.length ? "your " + places(hb.e.where) : KIND[hb.e.k]?.n.toLowerCase() || "this")}, you ticked: ${esc(hb.steps.join("; "))}. Later you said you felt better.</p><p class="muted sm">That doesn't show which step, if any, made the difference. It's a reminder, not proof.</p></section>` : ""}
    <section class="pf-wrap"><p>${esc(K.what)}</p>${!["general", "fam"].includes(k) ? `<p class="muted sm">This comes from the words you picked, not an exam. It could be something else.</p>` : ""}${k !== "general" && top.why.length ? `<details class="pf-why"><summary>What you said that fits</summary><ul>${top.why.map((w) => `<li>${esc(w)}</li>`).join("")}</ul></details>` : ""}</section>
    <section class="pf-wrap"><h2>${d.fam ? "Other than exercise" : "Things you could try"}</h2><p class="muted sm">Any order, any number, or none. Tap one if you did it. These may or may not help.</p>
      <ol class="pf-steps">${K.steps.map(([t, s, a], i) => `<li class="${T.includes(i) ? "done" : ""}"><button type="button" class="pf-step" role="checkbox" aria-checked="${T.includes(i)}" data-pfd="${i}"><span class="pf-box" aria-hidden="true"></span><span><b>${esc(t)}</b>${s ? `<span class="sm">${esc(s)}</span>` : ""}</span></button>${actBtn(a, i)}</li>`).join("")}</ol></section>
    ${handBox(k)}${moveBox(k, "arms")}
    ${didBox()}
    ${others.length || (d.alt && d.alt !== R[0].k) ? `<section class="pf-wrap"><h2>Doesn't sound right?</h2>${others.length ? `<p class="muted sm">It could also be:</p>` : ""}<div class="cta-row">${others.map((o) => `<button class="btn ghost sm" data-pfk="${esc(o.k)}">${esc(KIND[o.k].n)}</button>`).join("")}${d.alt ? `<button class="btn ghost sm" data-pfk="">Back to the first possibility</button>` : ""}</div></section>` : ""}
    ${H.nf && (k === "nerve" || d.feel.includes("nerve") || d.where.includes("skin")) ? `<section class="pf-wrap"><p class="muted sm">Burning, tingling, numb or muffled skin, touch that hurts, or restless legs? The nerve and skin check sorts those out in more detail.</p><div class="cta-row"><button class="btn ghost sm" data-pf="nf">Nerve and skin check</button></div></section>` : ""}
    ${docBox()}
    <section class="pf-wrap pf-call"><h2>When to call</h2><p>${esc(K.call)}</p>${d.fam ? areaWarn() : ""}${K.tel ? `<div class="cta-row"><a class="btn sos sm" href="tel:911">Call 911</a></div>` : ""}</section>
    ${d.saved ? "" : `<p class="muted sm">Not saved to your pain history yet. You can leave and come back to it from Something hurts?</p>`}
    <div class="pf-nav">${d.saved ? `<button class="btn primary lg" data-pf="done">Done</button>` : `${d.back0 ? "" : `<button class="btn ghost" data-pf="back">Back</button>`}<button class="btn primary lg" data-pf="save">Save. Ask me later how it is</button>`}</div>
    <p class="muted fine">Saved on this phone only. Not medical advice.</p>`;
}
/* Movements to look at, by area. m = moving gently, s = strength and control. Links only: they aren't steps and never tick one. */
const MV = {
  shoulders: { m: [["sroll", "small and done sitting"], ["tabslide", "the table holds your arms"], ["pend", "the arm just hangs and swings"]], s: [["sblade", "small and done sitting"], ["isoer", "a still press, nothing moves"], ["wallslide", "hands slide up a wall"]] },
  upback: { m: [["wallang", "slow arm slides with the wall behind you"], ["scatcow", "slow bending while sitting"], ["twist", "a slow turn while sitting"]], s: [["sblade", "small and done sitting"], ["bdrow", "pulling against a light band"]] },
  neck: { m: [["sroll", "small and done sitting"], ["nturn", "a slow turn each way"], ["neck", "a gentle side tip"], ["chin", "sliding the head back, not nodding"]], s: [["sblade", "works the muscles below the neck"]] },
  lowback: { m: [["ptilt", "a small tilt lying down"], ["kneerock", "done lying down"], ["scatcow", "slow bending while sitting"]], s: [["abset", "a light belly tighten while you breathe"], ["bridge", "lifting your hips, lying down"]] },
  hips: { m: [["fig4", "done sitting"], ["kneerock", "done lying down"], ["kneechest", "done lying down"]], s: [["clam", "done lying on your side"], ["bridge", "lifting your hips, lying down"], ["sideab", "done lying on your side"]] },
  legs: { m: [["heelslide", "bends and straightens the knee, lying down"], ["ham", "done sitting"]], s: [["quadset", "tightens the thigh without moving the knee"], ["slegext", "straightens the knee, sitting"], ["calf", "standing, holding the counter"]] },
  feet: { m: [["apump", "foot up and down, no weight on it"], ["ainout", "sole in and out, no weight on it"], ["sankle", "small and done sitting"]], s: [["sheel", "heels up, sitting"], ["stoe", "toes up, sitting"], ["calf", "standing, holding the counter"]] },
  arms: { m: [["fglide", "straight, tabletop, hook, fist"], ["wflex", "stretches the inside of the forearm"], ["wext", "stretches the top of the forearm"], ["mglide", "slow hand positions, never forced"], ["thumbop", "a light touch, one finger at a time"], ["wbend", "the forearm rests on a table"], ["wside", "the forearm rests on a table"], ["frot", "the forearm turns, the wrist stays straight"]], s: [["shand", "a light squeeze, sitting"]] },
};
const AK = { shoulders: "sh", upback: "sh", neck: "neck", lowback: "back", hips: "hip", legs: "leg", feet: "foot", arms: "hand" };
/* Arms, wrists, or hands always gets its own section, whatever the plan is called. What changes is the note on top, and whether the moves start folded away. */
function handBox(k) {
  if (!d.where.includes("arms") || !H.fitEx) return "";
  const name = H.exName || (() => ""), p = d.p != null ? d.p : recent()?.p ?? 0, c = (x) => d.clue.includes(x), hl = H.helped?.() || [], one = moveBox(k, "arms") === "";
  const wait = d.where.includes("chest") || d.feel.includes("hug") ? "You also marked your chest or a band-like squeeze. Sort that out first. Arm pain with chest pressure, shortness of breath, sweating, or nausea means call 911."
    : c("fell") ? "You fell or bumped it. If it's swollen, bent, numb, or you can't use it, get it looked at before trying any of these."
    : p >= 7 ? "With pain this high, rest comes first. These can wait until it eases."
    : c("new") ? "This is new for you. If you don't know why it started, ask a doctor or therapist before trying these." : "";
  const note = wait || (c("moved") ? "If you strained it today, rest it first and come back to these in a day or so." : k === "nerve" ? "Go gently with tingling or burning. Stop if it builds or stays after you stop." : "");
  const li = ([id, why]) => `<li><button type="button" class="btn ghost sm" id="pfmv-${id}" data-pfmv="${id}">${esc(name(id))}</button> <span class="sm">${hl.includes(id) ? "You marked this as helped before. " : ""}${esc(why.charAt(0).toUpperCase() + why.slice(1))}.</span></li>`;
  const M = MV.arms.m.filter(([id]) => name(id)).sort((a, b) => hl.includes(b[0]) - hl.includes(a[0])), Q = MV.arms.s.filter(([id]) => name(id));
  const list = `<h3>Opening and gliding</h3><ul>${M.slice(0, 4).map(li).join("")}</ul>
    <details class="pf-more"${d.more ? " open" : ""}><summary>See ${M.length - 4 + Q.length} more</summary><ul>${M.slice(4).map(li).join("")}</ul><h3>Optional: gripping</h3><p class="sm">If this came from hours of holding or clicking, squeezing repeats the gripping. The opening and gliding moves are the better place to start.</p><ul>${Q.map(li).join("")}</ul></details>`;
  return `<section class="pf-wrap pf-mv" id="pf-hand"><h2>Exercises for this area</h2>${note ? `<p class="sm pf-hnote"><b>${esc(note)}</b></p>` : ""}<p class="muted sm">For arms, wrists, and hands. They may or may not help, and I can't tell if they suit you. If a therapist gave you a program, follow that. Opening one doesn't start or record anything.</p>
    ${wait ? `<details class="pf-hwait"${d.hmore ? " open" : ""}><summary>Show the exercises anyway</summary>${list}</details>` : list}
    ${c("device") ? `<p class="sm">Take short breaks from the phone, mouse, or controller, and change your grip or hand when you go back.</p>` : ""}
    ${one ? `<div class="cta-row"><button type="button" class="btn ghost sm" id="pfmv-all" data-pfall="hand">Browse all moves</button></div>` : ""}
    <p class="sm">Stop one that hurts more or feels wrong. Numbness, weakness, or tingling that keeps getting worse needs a doctor.</p></section>`;
}
const noMoves = (k) => !H.fitEx || (d.p != null ? d.p : recent()?.p ?? 0) >= 7 || !["stiff", "spasm", "tension", "fam"].includes(k) || ["fell", "new"].some((c) => d.clue.includes(c)) || d.where.includes("chest") || d.feel.includes("hug");
function moveBox(k, skip) {
  const hot = (d.p != null ? d.p : recent()?.p ?? 0) >= 7; if (skip && d.where.includes(skip) && !d.where.some((w) => w !== skip)) return ""; if (noMoves(k)) return hot && d.fam && H.fitEx ? `<section class="pf-wrap pf-mv"><h2>Movements</h2><p class="sm">No movements are suggested here with pain this high. The whole list is still there if you want it.</p><div class="cta-row"><button type="button" class="btn ghost sm" id="pfmv-all" data-pfall>Browse all moves</button></div></section>` : "";
  const W = d.where.filter((w) => w !== skip && Object.hasOwn(MV, w)), seen = new Set(), name = H.exName || (() => ""), hl = H.helped?.() || [];
  const pick = (g) => { const out = [], L = W.map((w) => MV[w][g]); for (let i = 0; i < 6; i++) for (const A of L) { const x = A[i]; if (x && name(x[0]) && !seen.has(x[0])) { seen.add(x[0]); out.push(x); } } return out; };
  const all = pick("m"), str = pick("s"), H0 = [...all, ...str].filter(([id]) => hl.includes(id)); if (!all.length && !str.length) return "";
  const li = ([id, why]) => `<li><button type="button" class="btn ghost sm" id="pfmv-${id}" data-pfmv="${id}">${esc(name(id))}</button> <span class="sm">${esc(why.charAt(0).toUpperCase() + why.slice(1))}.</span></li>`, rest = (L) => L.filter((x) => !H0.includes(x)), A = rest(all), B = rest(str), more = [...A.slice(3), ...B.slice(2)];
  const grp = (h, L) => L.length ? `<h3>${h}</h3><ul>${L.map(li).join("")}</ul>` : "", ak = AK[W[0]] || "";
  return `<section class="pf-wrap pf-mv" id="pf-mv"><h2>Movements you could look at</h2><p class="muted sm">Picked only by the area you marked. They may or may not help, and I can't tell if they suit you. If a therapist gave you a program, follow that. Opening one doesn't start or record anything.</p>
    ${grp("You marked these as helped before", H0)}${grp("Moving gently", A.slice(0, 3))}${grp("Strength and control", B.slice(0, 2))}
    ${more.length ? `<details class="pf-more"${d.more ? " open" : ""}><summary>See ${more.length} more</summary><ul>${more.map(li).join("")}</ul></details>` : ""}
    <div class="cta-row"><button type="button" class="btn ghost sm" id="pfmv-all" data-pfall="${ak}">Browse all moves</button></div>
    <p class="sm">Stop one that hurts more or feels wrong. Resting, changing position, or asking a physical therapist are fine choices too.</p></section>`;
}
/* What was really logged from this plan, read from the exercise log by this plan's id. It never ticks a step. */
const LV = { better: "Better", same: "About the same", worse: "Worse", idk: "Not sure" };
/* Every answer about one plan, oldest first. Each is one observation with its own time and the sets it was about (s).
   w = now (right after) or later (asked later that day), or an Exercise recovery time. k = where it's kept: im, ims, res, lts here, fx = answered in Exercise.
   An older answer has no s. What it covered isn't known, so it's never guessed: it only counts as asked for sets logged before it. */
const AW = { better: "better", same: "no change", bit: "a bit worse", lot: "much worse", worse: "worse", idk: "not sure" }, WW = { now: "right after", later: "later that day" };
function answers(id, e = log().find((x) => x.id === id && !x.flag)) {
  const o = S().pfd?.id === id ? open() : null, P = d && d.id === id && LIVE.includes(d.step) ? d : o || e, A = [], im = readIm(P?.im); if (im) A.push({ ...im, w: "now", k: "im" });
  readL(P?.ims).forEach((m, i) => A.push({ ...m, w: "now", k: "ims", i })); const r = e && readIm({ a: e.res, at: e.resAt, s: e.rs }); if (r) A.push({ ...r, w: "later", k: "res" }); readL(e?.lts).forEach((m) => A.push({ ...m, w: "later", k: "lts" }));
  for (const x of H.fitAns?.(id) || []) A.push({ ...x, k: "fx" }); return A.sort((a, b) => a.at - b.at);
}
const hit = (o, l) => o.s ? o.s.includes(l.id) : !okT(l.t) || (okT(o.at) && l.t <= o.at);
const asked = (o) => o.k !== "fx" || o.w === "now"; // Exercise's next-day answers compare with your usual, which is a different question
const setsOf = (id) => (H.fitSets?.(id) || []).flatMap((x) => x.L), unc = (id, A) => setsOf(id).filter((l) => !A.some((o) => asked(o) && hit(o, l)));
const nset = (n) => `${n} ${n === 1 ? "set" : "sets"}`, names = (id, ids) => (H.fitSets?.(id) || []).map((x) => [x.name.toLowerCase(), x.ids.filter((i) => ids.includes(i)).length]).filter(([, n]) => n).map(([l, n]) => `${l}, ${nset(n)}`).join(" + ");
const about = (id, o) => { if (!o.s) return "which sets it was about wasn't recorded"; const all = setsOf(id).map((l) => l.id), g = o.s.filter((i) => !all.includes(i)).length, n = names(id, o.s); return [n && `about ${n}`, g && `${nset(g)} it was about ${g === 1 ? "isn't" : "aren't"} on this plan now`].filter(Boolean).join("; "); };
const own = (o) => o.k === "im" || o.k === "ims";
function didNow() { const A = answers(d.id), U = unc(d.id, A), L = A.filter(own); return { A, U, cur: U.length ? null : L[L.length - 1] || null }; } // cur = the answer the buttons change. With sets no answer covers, the buttons give a new one for those
function didBox() {
  const L = H.fitSets?.(d.id) || [], { A, U, cur: im } = didNow(); if (!L.length && !A.length) return ""; const one = (k, q, O) => `<div class="fld"><span id="pfi-l-${k}">${q}</span><div class="chips" role="group" aria-labelledby="pfi-l-${k}">${O.map(([v, l]) => `<button type="button" data-pfi="${k}" data-v="${v}" aria-pressed="${im?.[k] === v}">${l}</button>`).join("")}</div></div>`;
  const past = A.filter((o) => !im || o.k !== im.k || o.i !== im.i), all = im?.s && setsOf(d.id).every((l) => im.s.includes(l.id)), cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  return `<section class="pf-wrap pf-did" id="pf-did"><h2>Logged from this plan</h2>${L.length ? `<ul>${L.map((x) => `<li><b>${esc(x.name)}</b>: ${nset(x.n)} (${esc(x.txt)})${x.at ? `, last at ${esc(clock(x.at))}` : ""}</li>`).join("")}</ul><p class="muted sm">Already in your exercise log. No need to log it again. It shows what you did, not whether it helped.</p>` : `<p class="muted sm">No sets are logged from this plan now. Your answer is kept.</p>`}
    ${past.length ? `<h3>${im ? "Your other answers" : "Your answers"}</h3><ul class="pf-past">${past.map((o) => `<li><b>${esc(cap(WW[o.w] || o.wn))}: ${AW[o.a]}</b>${o.usual ? " compared with your usual" : ""}. ${esc(cap([o.at ? clock(o.at) : "Time not recorded", o.k === "fx" ? "answered in Exercise" : "", about(d.id, o)].filter(Boolean).join(", ")))}.${own(o) ? ` <button type="button" class="linkbtn" data-pfi="x" data-k="${o.k}" data-i="${o.i ?? ""}" aria-label="Remove this answer: ${AW[o.a]}">Remove</button>` : ""}</li>`).join("")}</ul>` : ""}
    ${A.length && U.length ? `<p class="sm pf-unc">No answer covers this yet: ${esc(names(d.id, U.map((l) => l.id)))}.</p>` : ""}
    ${im || U.length ? one("a", "How is it now, compared with before? Optional.", Object.entries(LV)) : ""}
    ${im ? one("fa", "Tiredness since then? Optional.", [["less", "Less"], ["same", "Same"], ["more", "More"], ["idk", "Not sure"]]) + one("fn", "Can you do what you need to do? Optional.", [["yes", "Yes"], ["some", "Some of it"], ["no", "No"], ["idk", "Not sure"]]) + `<p class="muted sm">${im.at ? `Answered ${esc(clock(im.at))}. ` : ""}${all && L.length > 1 ? "One answer for everything above together. It can't show which one, if any, made a difference. " : !all && L.length && about(d.id, im) ? `${esc(cap(about(d.id, im)))}. ` : ""}<button type="button" class="linkbtn" data-pfi="x" data-k="${im.k}" data-i="${im.i ?? ""}">Remove this answer</button></p>` : ""}</section>`;
}
function setAns(k, v, b) {
  const { U, cur } = didNow(), drop = (o) => { if (o.k === "im") delete d.im; else { d.ims.splice(o.i, 1); if (!d.ims.length) delete d.ims; } }, real = cur && (cur.k === "im" ? d.im : d.ims[cur.i]);
  if (k === "x") return drop({ k: b.dataset.k, i: +b.dataset.i });
  if (k !== "a") { if (real) { if (real[k] === v) delete real[k]; else real[k] = v; } return; }
  if (real && real.a === v) return drop(cur); if (real) return void Object.assign(real, { a: v, at: Date.now(), s: real.s || setsOf(d.id).map((l) => l.id) });
  if (!U.length) return; const n = { a: v, at: Date.now(), s: U.map((l) => l.id) }; if (d.im) (d.ims ||= []).push(n); else d.im = n; // only the sets with no answer yet. Earlier answers stay as they were
}
/* ---- Choices when something hurts ---- */
const AREAW = {
  legs: "Knee: it's truly stuck and won't bend or straighten, it gives way, it's badly swollen or a new shape, or it's hot and red with a fever. That's different from a knee that hurts when you straighten it. Never force or pop a stuck joint. One calf that's newly swollen, warm or sore also needs a call today.",
  feet: "You can't put weight on it, it's badly swollen or a new shape, or it's hot and red with a fever.", arms: "A new numb or weak hand, a joint that's hot, red and very swollen, or one that's a new shape.",
  lowback: "New trouble controlling your bladder or bowels, numbness between your legs, or new weakness in a leg: call 911.", upback: "Pain with chest pressure, sweating or trouble breathing, or a new squeezing band you haven't had checked: call 911.",
  neck: "New weakness, numbness or clumsiness in your arms or legs, a fever with a stiff neck, or neck pain after a fall or crash.", hips: "You can't put weight on it, or it came on after a fall.", shoulders: "It came on with chest pressure or trouble breathing (call 911), or after a fall and you can't lift your arm.", belly: "Severe pain that won't let up, vomiting, blood, black stool, or a hard belly.", head: "The worst headache of your life, or one that came on suddenly: call 911.", face: "Face swelling with a fever, or jaw pain with chest pressure (call 911).",
};
const areaWarn = () => d.where.filter((w) => AREAW[w]).map((w) => `<p class="sm"><b>${esc(RL[w])}:</b> ${esc(AREAW[w])}</p>`).join("");
function usual() { const c = {}; for (const e of log()) if (!e.flag && Array.isArray(e.where)) for (const w of e.where) if (Object.hasOwn(RL, w)) (c[w] ||= { n: 0, at: 0 }, c[w].n++, c[w].at = Math.max(c[w].at, okT(e.at) ? e.at : 0)); return Object.entries(c).sort((a, b) => b[1].at - a[1].at).slice(0, 4); }
function vHome() {
  const x = open(), r = recent(), what = x && (x.where.length ? places(x.where) : x.fam ? "familiar pain" : "a pain check");
  const row = (h, s, b) => `<div class="pf-way"><div><h2>${h}</h2><p class="muted sm">${s}</p></div>${b}</div>`;
  return `<section class="list-h pf-h"><div><p class="eyebrow">Something hurts</p><h1>What would help right now?</h1>${r ? `<p class="muted sm">You put pain at ${esc(r.p)} at ${esc(clock(r.at))}, ${esc(r.src)}. No need to log it again.</p>` : ""}</div></section>
    <p class="pf-warn"><b>Chest pain, trouble breathing, a face or arm that's suddenly weak, or the worst headache of your life?</b> <a class="btn sos sm" href="tel:911">Call 911</a></p>
    <section class="pf-wrap pf-ways">
    ${x ? row(x.step === "plan" ? "Continue your pain plan" : "Finish the check you started", `${esc(what.charAt(0).toUpperCase() + what.slice(1))}${x.u ? `, from ${esc(clock(x.u))}` : ""}. Your answers and ticks are still there.`, `<button class="btn primary" data-pf="cont">Continue</button>`) : ""}
    ${row("Help with familiar pain", "A pain you know. One quick check, then choices.", `<button class="btn ${x ? "ghost" : "primary"}" data-pf="fam">Show choices</button>`)}
    ${row("Help me work it out", "The full Pain finder: safety check, where, what it feels like, and a body scan if you can't tell.", `<button class="btn ghost" data-pf="full">Pain finder</button>`)}
    ${H.browse ? row("Browse movements", "The whole exercise list. No questions first.", `<button class="btn ghost" data-pf="browse">Browse</button>`) : ""}
    </section>${x && !x.saved ? `<p class="muted sm">Starting a new check replaces the unfinished one once you answer something.</p>` : ""}
    ${history()}
    <div class="pf-nav"><button class="btn ghost" data-pf="leave">Not now</button></div>
    <p class="muted fine">Saved on this phone only. Not medical advice.</p>`;
}
function vFam() {
  const U = usual();
  return `<section class="list-h pf-h"><div><p class="eyebrow">Familiar pain · 1 of 2</p><h1>Which area is it now?</h1><p class="muted">Tap any that fit. Nothing is picked for you.</p></div></section>
    ${otherNote()}
    ${U.length ? `<section class="pf-wrap"><h2>Areas you've marked before</h2><div class="pf-opts two">${U.map(([k, c]) => chk("pfw", k, RL[k], d.where.includes(k), c.at ? `last marked ${clock(c.at)}` : "")).join("")}</div></section>` : ""}
    <section class="pf-wrap">${U.length ? `<details class="pf-more"><summary>Other areas</summary>` : ""}<div class="pf-opts two">${REG.filter(([k]) => !U.some(([u]) => u === k)).map(([k, l]) => chk("pfw", k, l, d.where.includes(k))).join("")}</div>${U.length ? "</details>" : ""}</section>
    <div class="pf-nav"><button class="btn ghost" data-pf="back">Back</button><button class="btn primary lg" data-pf="famgo">Next</button></div>`;
}
function vFamc() {
  return `<section class="list-h pf-h"><div><p class="eyebrow">Familiar pain · 2 of 2</p><h1>Is anything different this time?</h1><p class="muted">For your ${esc(places(d.where))}. Knowing a pain doesn't make it safe, so this is asked each time.</p></div></section>
    <section class="pf-wrap pf-warn2"><h2>Any of these right now?</h2><ul class="sm"><li>Chest pain or pressure, trouble breathing, a drooping face, or sudden weakness on one side</li><li>New trouble with your bladder or bowels, or numbness between your legs</li><li>Fever with it, or it started after a fall or injury</li><li>New weakness or numbness, or MS symptoms that are new or worse for more than a day</li></ul>${areaWarn()}
    <div class="pf-opts"><button type="button" class="pf-opt flag" data-pf="famflag"><span><b>Yes, one of these fits</b><span class="muted sm">Opens the full safety list</span></span></button>
    <button type="button" class="pf-opt" data-pf="famnew"><span><b>It's new, different or worse than I know</b><span class="muted sm">Opens the full check with your area filled in</span></span></button>
    <button type="button" class="pf-opt" data-pf="famsure"><span><b>I'm not sure</b><span class="muted sm">Opens the full check too</span></span></button>
    <button type="button" class="pf-opt" data-pf="famok"><span><b>None of these. It's the pain I know</b><span class="muted sm">Shows choices</span></span></button></div></section>
    <div class="pf-nav"><button class="btn ghost" data-pf="back">Back</button></div>`;
}
/* Looking back: counts of what was answered, by area and by movement. Nothing is scored, and no answer stays unknown. */
const W1 = { better: "better", same: "no change", worse: "worse", idk: "not sure" };
const later = (o) => o.k === "res" || o.k === "lts";
const tally = (A) => { const c = {}; A.forEach((a) => c[a] = (c[a] || 0) + 1); return Object.entries(AW).filter(([k]) => c[k]).map(([k, l]) => `${l} ${c[k]}`).join(", "); };
function history() {
  const E = log().filter((e) => !e.flag && e.id && Array.isArray(e.where)); if (!E.length) return "";
  const AN = new Map(E.map((e) => [e, answers(e.id, e)])); // each answer is counted once for its plan, however many sets it was about
  const areas = [...new Set(E.flatMap((e) => e.where))].filter((w) => Object.hasOwn(RL, w)).map((w) => { const L = E.filter((e) => e.where.includes(w)), A = L.map((e) => AN.get(e)), im = A.flatMap((a) => a.filter((o) => o.w === "now")).map((o) => o.a), la = A.flatMap((a) => a.filter(later)).map((o) => o.a), un = A.filter((a) => !a.some((o) => o.w === "now" || later(o))).length; return { w, n: L.length, t: `${L.length} saved ${L.length === 1 ? "check" : "checks"}.${im.length ? ` Right after: ${tally(im)}.` : ""}${la.length ? ` Asked later that day: ${tally(la)}.` : ""}${un ? ` No answer: ${un}.` : ""}` }; }).sort((a, b) => b.n - a.n).slice(0, 6);
  const mv = {}; for (const e of E) { const F = H.fitSets?.(e.id) || [], A = AN.get(e); for (const x of F) { const m = mv[x.ex] ||= { name: x.name, n: 0, im: [], la: [], mix: 0, un: 0 }, C = A.filter((o) => o.s?.some((i) => x.ids.includes(i))); m.n++; if (F.length > 1) m.mix++; m.im.push(...C.filter((o) => o.w === "now").map((o) => o.a)); m.la.push(...C.filter(later).map((o) => o.a)); m.un += x.ids.filter((i) => !C.some((o) => asked(o) && o.s.includes(i))).length; } }
  const ml = Object.values(mv).sort((a, b) => b.n - a.n).slice(0, 8);
  return `<details class="pf-wrap pf-hist"><summary><b>What you've noted before</b></summary><h3>By area</h3><ul>${areas.map((a) => `<li><b>${esc(RL[a.w])}</b>: ${esc(a.t)}</li>`).join("")}</ul>${ml.length ? `<h3>By movement</h3><ul>${ml.map((m) => `<li><b>${esc(m.name)}</b>: logged in ${m.n} ${m.n === 1 ? "plan" : "plans"}${m.mix ? `, ${m.mix} of them along with other movements` : ""}.${m.im.length ? ` Right after: ${esc(tally(m.im))}.` : ""}${m.la.length ? ` Later that day: ${esc(tally(m.la))}.` : ""}${!m.im.length && !m.la.length ? " No answers." : m.un ? ` No answer covers ${nset(m.un)}.` : ""}</li>`).join("")}</ul>` : ""}<p class="muted sm">Counts of what you answered, at those times only. One answer can cover several things, so it doesn't show what helped or what happens over weeks.</p></details>`;
}
function docBox() {
  return `<section class="pf-wrap pf-doc"><h2>For your doctor</h2>
    <button type="button" class="pf-step pf-docchk${d.doc ? " on" : ""}" role="checkbox" aria-checked="${esc(d.doc)}" data-pfdoc><span class="pf-box" aria-hidden="true"></span><span><b>Add this to my doctor summary</b><span class="sm">It shows up dated, with where, what it felt like, and what you tried. Find it under Health, For your doctor.</span></span></button>
    ${d.doc ? `<label class="fld"><span>Anything else for the doctor? <em>(optional)</em></span><textarea id="pf-note" rows="2" maxlength="200" placeholder="Like: woke me up twice, or started after the new med">${esc(d.note)}</textarea></label>` : ""}</section>`;
}
function fmtAgo(t) { const h = (Date.now() - t) / 36e5; return h < 1 ? "Earlier today" : h < 24 ? `${Math.round(h)} hours ago` : h < 48 ? "Yesterday" : `${Math.round(h / 24)} days ago`; }

function view() {
  if (!d) enter();
  if (d.flag) return vFlag();
  return { home: vHome, fam: vFam, famc: vFamc, safe: vSafe, where: vWhere, feel: vFeel, clue: vClue, num: vNum, plan: vPlan }[d.step]();
}
function toggle(arr, k) { const i = arr.indexOf(k); if (i >= 0) arr.splice(i, 1); else arr.push(k); }
function bind(m) {
  const re = () => { keep(); H.render(); }, top = () => { re(); window.scrollTo(0, 0); $("#main")?.focus({ preventScroll: true }); };
  const tog = (attr, arr, excl) => $$(`[data-${attr}]`, m).forEach((b) => b.onclick = () => {
    const k = b.getAttribute("data-" + attr); toggle(arr, k);
    if (excl && k === excl && arr.includes(k)) arr.splice(0, arr.length, k); else if (excl && k !== excl) { const j = arr.indexOf(excl); if (j >= 0) arr.splice(j, 1); }
    if (attr === "pfw") { const f = $(".pf-fig", m); if (f) f.outerHTML = fig(d.where); }
    $$(`[data-${attr}]`, m).forEach((x) => { const on = arr.includes(x.getAttribute("data-" + attr)); x.classList.toggle("on", on); x.setAttribute("aria-checked", on); }); if (d.step !== "fam") { delete d.poss; keep(); }
  });
  tog("pfw", d.where); tog("pfe", d.feel, "dunno"); tog("pfc", d.clue); tog("pfh", d.hide);
  $$("[data-pff]", m).forEach((b) => b.onclick = () => { d.flag = b.dataset.pff; d.st = 0; logFlag(d.flag); re(); });
  $$("[data-pfs]", m).forEach((b) => b.onclick = () => { const r = REG[d.scan][0], v = b.dataset.pfs; if (v === "yes") { if (!d.where.includes(r)) d.where.push(r); } else { const i = d.where.indexOf(r); if (i >= 0 && v === "no") d.where.splice(i, 1); }
    if (d.scan < REG.length - 1) d.scan++; else { d.scan = -1; d.step = "feel"; } re(); });
  $$("[data-pfd]", m).forEach((b) => b.onclick = () => { const T = ticks(kNow()); toggle(T, +b.dataset.pfd); if (d.saved) persistTried(); keep(); const li = b.closest("li"), on = T.includes(+b.dataset.pfd); li.classList.toggle("done", on); b.setAttribute("aria-checked", on); });
  $$("[data-pfk]", m).forEach((b) => b.onclick = () => { d.alt = b.dataset.pfk || null; if (d.saved) persistTried(); top(); });
  const dc = $("[data-pfdoc]", m); if (dc) dc.onclick = () => { d.doc = !d.doc; if (d.saved) persistDoc(); re(); if (d.doc) $("#pf-note")?.focus(); else $("[data-pfdoc]")?.focus(); };
  const nt = $("#pf-note", m); if (nt) nt.oninput = () => { d.note = nt.value.slice(0, 200); if (d.saved) persistDoc(); keep(); };
  $$("[data-pft]", m).forEach((b) => b.onclick = () => H.toy(b.dataset.pft));
  $$("[data-pfg]", m).forEach((b) => b.onclick = () => H.guide(b.dataset.pfg));
  const off = (b, f) => { keep(); b.focus({ preventScroll: true }); f(); }; // the button you left from gets focus again when you return
  $$("[data-pfmv]", m).forEach((b) => b.onclick = () => off(b, () => H.fitEx(b.dataset.pfmv, d.id)));
  $$("[data-pfall]", m).forEach((b) => b.onclick = () => off(b, () => H.browse(b.dataset.pfall, d.id)));
  $$("[data-pfx]", m).forEach((b) => b.onclick = () => off(b, () => H.fit(b.dataset.pfx, d.id)));
  $$(".pf-mv .pf-more", m).forEach((mo) => mo.ontoggle = () => { d.more = mo.open; }); const hw = $(".pf-hwait", m); if (hw) hw.ontoggle = () => { d.hmore = hw.open; };
  $$("[data-pfi]", m).forEach((b) => b.onclick = () => { const k = b.dataset.pfi, v = b.dataset.v; setAns(k, v, b);
    if (d.saved) persistIm(); re(); ($(`[data-pfi="${k}"][data-v="${v}"]`) || $('[data-pfi="a"]'))?.focus({ preventScroll: true }); });
  if ($(".pn-scale", m)) H.NMP.bindScale(m, "pfp", () => d.p, (v) => { d.p = v; delete d.pr; keep(); const n = $('[data-pf="next"]', m); if (n) n.textContent = v == null ? "Skip" : "Next"; });
  $$("[data-pf]", m).forEach((b) => b.onclick = () => {
    const a = b.dataset.pf, i = STEPS.indexOf(d.step);
    if (a === "cont") { const x = open(); if (x) { d = x; d.back0 = d.step === "plan" ? 1 : 0; } else { toast("That check can't be opened. You can start a new one."); } return top(); }
    if (a === "fam") { d.step = "fam"; return top(); }
    if (a === "full") { start(); return top(); }
    if (a === "browse") { d = null; return H.browse(""); }
    if (a === "leave") { d = null; return H.back(); }
    if (a === "famgo") { if (!d.where.length) return toast("Tap an area first, or go back and use the Pain finder."); d.step = "famc"; return top(); }
    if (a === "famflag") { start({ where: d.where }); return top(); }
    if (a === "famnew" || a === "famsure") { start({ where: d.where, ...(a === "famnew" ? { clue: [] } : {}) }); return top(); }
    if (a === "famok") { const w = d.where; if (!d.fam) start({ where: w, step: "plan", fam: 1 }); d.step = "plan"; d.st = Date.now(); return top(); }
    if (a === "again") { start({ where: d.where.slice(), feel: d.feel.slice() }); return top(); }
    if (a === "usep") { const r = recent(); if (r) { d.p = r.p; d.pr = r.at; d.step = "plan"; } return top(); }
    if (a === "next") { if (d.step === "safe") d.st = Date.now(); if (d.step === "num") delete d.poss; d.step = STEPS[Math.min(STEPS.length - 1, i + 1)]; d.scan = -1; return re(); }
    if (a === "back") return back() || H.back();
    if (a === "unflag") { d.flag = null; return re(); }
    if (a === "hide") { d.scan = -2; return re(); }
    if (a === "scanoff") { d.scan = -1; return re(); }
    if (a === "scan0") { d.scan = 0; return re(); }
    if (a === "scandone") { d.scan = -1; d.step = "feel"; return re(); }
    if (a === "save") return saveIt();
    if (a === "sick") return H.sick();
    if (a === "nf") return H.nf();
    if (a === "done") { if (S().pfd?.id === d.id) { delete S().pfd; save(); } d = null; H.back(); }
  });
}
function logFlag(f) { const L = log(); L.push({ d: isoOff(0), at: Date.now(), flag: f }); trim(); save(); }
function trim() { const L = log(); if (L.length > PF_MAX) L.splice(0, L.length - PF_MAX); }
const mine = () => log().find((x) => x.id === d.id);
function saveIt() { // one check is one entry, however many times you come back to it
  const k = kNow(), had = mine(), now = Date.now();
  const e = had || { id: d.id, d: isoOff(0), at: now, where: d.where.slice(), feel: d.feel.slice(), clue: d.clue.slice(), hide: d.hide.slice(), k, tried: ticks(k).slice() };
  if (d.doc) { e.doc = 1; if (d.note.trim()) e.note = d.note.trim().slice(0, 200); }
  putIm(e);
  if (!had) { if (d.p != null) { e.p = d.p; if (!d.pr) (S().pc ||= []).push({ d: e.d, at: e.at, p: d.p, src: "pf" }); /* pr = a number already in your history */ } log().push(e); trim(); }
  d.saved = true; keep(); save();
  toast(d.doc ? "Saved and added to your doctor summary. I'll check on you later." : "Saved. I'll ask how it's going on the Today screen in a bit."); H.render();
}
function persistDoc() { const e = mine(); if (!e) return; if (d.doc) { e.doc = 1; const n = d.note.trim().slice(0, 200); if (n) e.note = n; else delete e.note; } else { delete e.doc; delete e.note; } save(); }
function persistTried() { const e = mine(), k = kNow(); if (!e) return; if (e.k !== k) { if (e.res) return; /* you already answered about the first one, so that entry keeps its own steps */ e.k = k; } e.tried = ticks(k).slice(); save(); }
function putIm(e) { for (const k of ["im", "ims"]) if (d[k]) e[k] = JSON.parse(JSON.stringify(d[k])); else delete e[k]; }
function persistIm() { const e = mine(); if (!e) return; putIm(e); save(); }

// ---- Follow-up on Today: 20 minutes to 8 hours after a save, one question ----
/* fuL = the sets this later question is about. After one later answer, it's asked again only for sets logged from the plan since then. */
const fuL = (e) => { const A = answers(e.id, e).filter(later); return setsOf(e.id).filter((l) => !A.some((o) => hit(o, l))); };
const pending = () => { const L = log(); for (let i = L.length - 1; i >= 0; i--) { const e = L[i]; if (e.flag) continue; if (e.skip || (e.res && !Object.hasOwn(W1, e.res))) return null; const N = e.res ? fuL(e) : []; if (e.res && !N.length) return null; if (Date.now() - e.at > 8 * 36e5) return null;
  const age = Date.now() - Math.max(okT(e.at) ? e.at : 0, ...answers(e.id, e).map((o) => o.at), ...N.map((l) => okT(l.t) ? l.t : 0)); /* an answer you just gave isn't asked for again right away */ return age >= 20 * 6e4 && age <= 8 * 36e5 ? e : null; } return null; };
let fu = null; // { id, ans }
const fuDid = (e) => { const ids = fuL(e).map((l) => l.id), L = [...(e.res ? [] : e.tried || []).map((i) => KIND[e.k]?.steps[i]?.[0]).filter(Boolean).map(lc), ...(H.fitSets?.(e.id) || []).filter((x) => x.ids.some((q) => ids.includes(q))).map((x) => x.name.toLowerCase())]; return L.length ? `${e.res ? "Logged since your last answer" : "Noted with it"}: ${L.join("; ")}. One answer covers all of it. ` : ""; };
function followCard() {
  const e = pending(); if (!e && !fu) return "";
  if (fu && fu.ans) {
    const x = log().find((y) => y.id === fu.id), K = KIND[x?.k] || KIND.general;
    if (fu.ans === "better") return `<section class="share-box pf-fu"><div><h2>Noted that you feel better</h2><p class="muted sm">${x?.tried?.length ? `Next time this shows up, I'll show what you ticked: ${esc(x.tried.map((i) => K.steps[i]?.[0]).filter(Boolean).join("; "))}.` : "Next time, tap the steps you do so I can show them to you."} This doesn't show what made the difference.</p></div><button class="btn ghost" data-pfu="ok">Got it</button></section>`;
    if (fu.ans === "same" || fu.ans === "idk") { const left = K.steps.map((s, i) => [s, i]).filter(([, i]) => !(x?.tried || []).includes(i));
      return `<section class="share-box pf-fu"><div><h2>${fu.ans === "idk" ? "Not sure is a fine answer" : "Still there. Another thing you could try"}</h2>${left.length ? `<p><b>${esc(left[0][0][0])}.</b> ${esc(left[0][0][1] || "")}</p>` : `<p>You've tried the whole list for ${esc(K.n.toLowerCase())}. It may be a different kind of pain. Run the full check again, and consider calling your doctor if it's sticking around.</p>`}</div><div class="cta-row"><button class="btn primary" data-go-pf="full">Run the full check</button><button class="btn ghost" data-pfu="ok">OK</button></div></section>`; }
    return `<section class="share-box pf-fu worse"><div><h2>Getting worse</h2><p>${esc(K.call)}</p><p class="muted sm">Worse and you can't explain why? Call your doctor's office today. Severe, sudden, or with chest pain, weakness, numbness, fever, or a head injury: call 911.</p></div><div class="cta-row"><a class="btn sos sm" href="tel:911">Call 911</a><button class="btn ghost" data-go-pf="full">Run the full check</button><button class="btn ghost" data-pfu="ok">OK</button></div></section>`;
  }
  const K = KIND[e.k] || KIND.general;
  return `<section class="share-box pf-fu"><div><p class="eyebrow">Checking on you</p><h2>${esc(e.where?.length ? `Your ${places(e.where)}` : "That pain")} from ${esc(fmtAgo(e.at).toLowerCase())}</h2><p class="muted sm">${esc(fuDid(e))}How is it now, compared with then?</p></div>
    <div class="cta-row"><button class="btn ghost" data-pfu="better">Better</button><button class="btn ghost" data-pfu="same">Same</button><button class="btn ghost" data-pfu="worse">Worse</button><button class="btn ghost" data-pfu="idk">Not sure</button><button class="btn ghost sm" data-go-pf-run="${esc(e.id)}">Open that plan</button><button class="btn ghost sm" data-pfu="skip">Skip</button></div></section>`;
}
function bindFollow(m) {
  $$("[data-pfu]", m).forEach((b) => b.onclick = () => {
    const a = b.dataset.pfu;
    if (a === "ok") { fu = null; return H.render(); }
    const e = pending(); if (!e) { fu = null; return H.render(); }
    if (a === "skip") { e.skip = 1; save(); fu = null; return H.render(); }
    const o = { a, at: Date.now(), s: fuL(e).map((l) => l.id) }; if (e.res) (Array.isArray(e.lts) ? e.lts : (e.lts = [])).push(o); else { e.res = a; e.resAt = o.at; e.rs = o.s; } save(); fu = { id: e.id, ans: a }; H.render();
  });
}

// ---- Health tab card, Today button, doctor summary ----
function card() {
  const L = log().filter((e) => !e.flag && e.d >= isoOff(-6)), x = open();
  return `<section class="share-box pf-card"><div><h2>Something hurts?</h2><p class="muted sm">Choices for a pain you know, or the full Pain finder with a slow body scan for when you can't tell.${L.length ? ` Used ${L.length} time${L.length === 1 ? "" : "s"} this week.` : ""}</p></div><div class="cta-row">${x ? `<button class="btn primary" data-go-pf-run="${esc(x.id)}">${x.step === "plan" ? "Continue your pain plan" : "Finish the check you started"}</button>` : ""}<button class="btn ${x ? "ghost" : "primary"}" data-go-pf>See choices</button></div></section>`;
}
const cont = () => { const x = open(); return x ? `<div class="cta-row"><button class="btn primary" data-go-pf-run="${esc(x.id)}">${x.step === "plan" ? "Continue your pain plan" : "Finish the pain check you started"}</button></div>` : ""; };
const btn = (cls = "ghost") => `<button class="btn ${cls}" data-go-pf>Something hurts?</button>`;
// v172: where it hurt, counted, for the doctor-summary body map
function areas(from) { const c = {}, E = log().filter((e) => !e.flag && e.d >= from && (e.where || []).length); E.forEach((e) => e.where.forEach((k) => c[k] = (c[k] || 0) + 1)); return { c, n: E.length }; }
function heatFig(c) {
  const mx = Math.max(1, ...Object.entries(c).filter(([k]) => k !== "skin").map(([, n]) => n));
  const z = (k) => c[k] ? `class="hv-z on" style="fill-opacity:${(0.3 + 0.7 * c[k] / mx).toFixed(2)}"` : `class="hv-z"`;
  const list = Object.entries(c).filter(([k]) => k !== "skin").sort((a, b) => b[1] - a[1]).map(([k, n]) => `${RL[k] || k} ${n}`).join(", ");
  return figW(z, esc(`Where it hurt: ${list || "none marked"}${c.skin ? `. All over or skin ${c.skin}` : ""}`), "hv-fig");
}
const RNAME = RL;
function lines(from) {
  const E = log().filter((e) => !e.flag && e.d >= from); if (!E.length) return [];
  const cnt = (key, map) => { const c = {}; E.forEach((e) => (e[key] || []).forEach((k) => c[k] = (c[k] || 0) + 1)); return Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, n]) => `${(map === RL ? RS[k] : FS[k]) || lc(map[k] || k)} ${n}`).join(", "); };
  const kc = {}; E.forEach((e) => kc[e.k] = (kc[e.k] || 0) + 1);
  const kinds = Object.entries(kc).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, n]) => `${KIND[k]?.n.toLowerCase() || k} ${n}`).join(", ");
  const ans = E.flatMap((e) => answers(e.id, e).filter(later)), nA = (k) => ans.filter((o) => o.a === k).length;
  const F = log().filter((e) => e.flag && e.d >= from);
  return [`Pain finder uses: ${E.length}. Most common areas: ${cnt("where", RL) || "not marked"}. Described as: ${cnt("feel", FL) || "no words"}. Possibility shown: ${kinds}.${ans.length ? ` Asked later how it was going: better ${nA("better")}, no change ${nA("same")}, worse ${nA("worse")}${nA("idk") ? `, not sure ${nA("idk")}` : ""} (${ans.length} answered). This is what was reported later; it doesn't show that any step caused it.` : ""}`,
    ...docLines(from),
    F.length ? `Safety flags tapped in the pain finder: ${F.map((e) => `${e.d} ${FLAGS.find((x) => x[0] === e.flag)?.[1].split(",")[0].toLowerCase() || e.flag}`).join("; ")}.` : ""].filter(Boolean);
}
// One dated line per entry the user marked for the doctor
function entryLine(e) {
  const K = KIND[e.k], f = (e.feel || []).filter((x) => x !== "dunno"), c = (e.clue || []).map((k) => lc(CLUE.find((x) => x[0] === k)?.[1] || k));
  const t = (e.tried || []).map((i) => K?.steps[i]?.[0]).filter(Boolean);
  const day = new Date(e.d + "T12:00").toLocaleDateString(undefined, { month: "short", day: "numeric" }), did = H.fitSets?.(e.id) || [], A = answers(e.id, e), U = A.length ? unc(e.id, A) : [];
  const say = (o) => `${later(o) ? "said later" : o.wn ? `${o.wn}, compared with usual` : "right after"}: ${AW[o.a]}${did.length || o.s?.length ? ` (${[o.at ? clock(o.at) : "time not recorded", about(e.id, o)].filter(Boolean).join(", ")})` : ""}`;
  return `- ${day}: ${[e.where?.length ? places(e.where) : "place not marked", f.length ? `felt ${andL(f.map((x) => FS[x] || x))}` : "", e.p != null ? `pain ${e.p}/10` : "", c.length ? `set off by: ${c.join(" / ")}` : "", K && !["general", "fam"].includes(e.k) ? `possibility the app showed: ${K.n.toLowerCase()}` : "", t.length ? `ticked as done (self-report): ${t.map(lc).join(" + ")}` : "", ...A.map(say), did.length ? `logged from this plan: ${did.map((x) => `${x.name.toLowerCase()}, ${nset(x.n)}`).join(" + ")}` : "", U.length ? `no answer covers: ${names(e.id, U.map((l) => l.id))}` : ""].filter(Boolean).join("; ")}.${e.note ? ` Note: ${e.note}` : ""}`;
}
function docLines(from) {
  const E = log().filter((e) => !e.flag && e.doc && e.d >= from).slice(-15);
  return E.length ? ["Pain entries I picked for this visit:", ...E.map(entryLine)] : [];
}
// Picker on the doctor summary screen: add or remove recent pain finder entries
function docPick(from) {
  const E = log().filter((e) => !e.flag && e.d >= from).slice(-10).reverse();
  if (!E.length) return "";
  return `<div class="pf-pick"><p class="sm"><b>Pain finder entries</b> <span class="muted">Tap to add or remove from the summary.</span></p><div class="pf-opts">${E.map((e) => { const K = KIND[e.k]; const day = new Date(e.d + "T12:00").toLocaleDateString(undefined, { month: "short", day: "numeric" });
    return `<button type="button" class="pf-step${e.doc ? " on" : ""}" role="checkbox" aria-checked="${!!e.doc}" data-pfdk="${esc(e.id)}"><span class="pf-box" aria-hidden="true"></span><span><b>${esc(day)}: ${esc(e.where?.length ? places(e.where) : "place not marked")}</b><span class="sm">${esc([K && e.k !== "general" ? K.n : "", e.p != null ? `pain ${e.p}` : ""].filter(Boolean).join(" · "))}</span></span></button>`; }).join("")}</div></div>`;
}
function bindPick(m, changed) {
  $$("[data-pfdk]", m).forEach((b) => b.onclick = () => { const e = log().find((x) => x.id === b.dataset.pfdk); if (!e) return; if (e.doc) { delete e.doc; } else e.doc = 1; save();
    b.classList.toggle("on", !!e.doc); b.setAttribute("aria-checked", !!e.doc); changed?.(); });
}
/* Help offered after you've just told the app about pain. key = which check-in it belongs to. Not now is kept for that one, so it isn't offered again when the screen redraws. */
function offer(key, p) {
  if (!key || S().pfno === key) return ""; const x = open();
  return `<section class="share-box pf-card pf-offer"><div><h2>Want help with the pain?</h2><p class="muted sm">${p != null && p !== "" ? `You put it at ${esc(p)}. It's saved, so you won't be asked again. ` : ""}Optional. Nothing starts or gets logged by looking.</p></div><div class="cta-row">${x ? `<button class="btn primary" data-go-pf-run="${esc(x.id)}">${x.step === "plan" ? "Continue your pain plan" : "Finish the check you started"}</button>` : ""}<button class="btn ${x ? "ghost" : "primary"}" data-go-pf="fam">See choices</button><button class="btn ghost" data-go-pf="full">Full check</button><button class="btn ghost" data-pfno="${esc(key)}">Not now</button></div></section>`;
}
const inPain = (sr) => !!sr && ((sr.sym || []).includes("pain") || (sr.pain != null && sr.pain >= 3) || (sr.tags || []).includes("In pain"));
const nudge = (sr) => inPain(sr) && sr.loc !== "trapped" ? offer("ci" + (sr.at || ""), sr.pain) : "";
const bindOffer = (m) => $$("[data-pfno]", m).forEach((b) => b.onclick = () => { S().pfno = b.dataset.pfno; save(); b.closest(".pf-offer").remove(); toast("OK. It's under Health if you want it later."); $("#main")?.focus({ preventScroll: true }); });
const famStart = () => { start({ step: "fam" }); };
// For Exercise: does an answer given on this plan cover this set, and what were the answers about these sets?
const covers = (id, l, w) => answers(id).some((o) => o.k !== "fx" && (!w || o.w === w) && hit(o, l));
const about1 = (id, ids) => answers(id).filter((o) => o.k !== "fx" && o.s?.some((i) => ids.includes(i)));
const answer = (id, ids) => about1(id, ids).map((o) => `${WW[o.w]}: ${AW[o.a]}, ${about(id, o)}`);
const nowFor = (id, ids) => about1(id, ids).filter((o) => o.w === "now").map((o) => ({ sy: o.a, at: o.at }));

return { cont, view, bind, start, enter, has, famStart, back, card, btn, lines, areas, heatFig, RNAME, docPick, bindPick, nudge, offer, bindOffer, inPain, covers, answer, nowFor, followCard, bindFollow, guess, KIND };
};
