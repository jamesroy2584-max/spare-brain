/* v345: one check for saved data before it's used. A backup file, or a damaged save, is data from outside: it's checked here once, and screens still escape it when they draw it.
   check(state) never changes what it's given. It returns { ok, why } or { ok, state, left, blank, reset }:
     left  = damaged entries left out of a list (always said out loud before anything is replaced)
     blank = dates, times, or details inside an entry that can't be read, removed so the rest of the entry stays
     reset = names of game or display parts that start over
   Unknown keys and odd text are kept exactly. Nothing is guessed: a date that can't be read is removed, never replaced with another one.
   When you add or change saved data: add its lists here, and a round-trip case to tests/sec/data.cjs. */
window.NMGuard = (() => {
  const LIM = { depth: 40, nodes: 3e6, text: 2e6, tasks: 2e4, rows: 2e5, file: 600e6 };
  const obj = (x) => !!x && typeof x === "object" && !Array.isArray(x), scal = (x) => x == null || typeof x !== "object";
  const day = (x) => { if (typeof x !== "string" || !/^\d{4}-\d\d-\d\d$/.test(x)) return false; const d = new Date(x + "T12:00:00Z"); return !isNaN(d) && d.toISOString().slice(0, 10) === x; };
  const time = (x) => typeof x === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(x), ms = (x) => typeof x === "number" && isFinite(x) && x >= 0 && x < 4102444800000; // up to the year 2100
  const PIC = new Set(["skin", "prog", "moles"]); // an old scanned photo can be from before 1970
  const BAD_KEYS = ["__proto__", "constructor", "prototype"];
  /* Records: [where, name, day fields, time-of-day fields, moment fields, list fields inside each entry]. A wrong shape here refuses the whole file, because leaving it out would lose records. */
  const REC = [
    ["tasks", "task list", "due", "at", "created snooze lastDone", "log anno dow"], ["cats", "categories", "", "", "", ""],
    ["hx", "health history", "d", "", "at", "head tt"], ["pc", "pain entries", "d", "", "at", "sp"], ["dc", "health checks", "d", "", "at", "nw"],
    ["trk.log", "tracker logs", "d", "", "", "mi s"], ["trk.ans", "tracker answers", "d", "", "at0", ""], ["trk.custom", "your own trackers", "", "", "", ""],
    ["food.log", "food log", "d", "", "at ta", ""], ["food.wt", "weights", "d", "", "", ""], ["food.my", "your foods", "", "", "", ""],
    ["meds.list", "medicine list", "", "", "", ""], ["meds.allg", "allergy list", "", "", "", ""],
    ["sf", "sick and fatigue entries", "d", "", "at", "tried sym feel clue"], ["sfd", "sick-day log", "d", "", "", "t med"], ["pf", "pain finder entries", "d", "", "at", "where feel clue hide tried"], ["ns", "nerve and skin checks", "d", "", "at", "where feel k"],
    ["nt.L", "night notes", "n", "", "at", "why"], ["stim.L", "caffeine and stimulant log", "d", "", "at", ""], ["drn.R", "energy dips", "d", "", "at", ""],
    ["fit.log", "exercise log", "d", "", "t", ""], ["fit.checks", "fitness checks", "d", "", "", ""], ["fit.wk", "weekly fitness check-ins", "d", "", "", ""],
    ["fit.ses", "exercise sessions", "d", "", "t", "s did sk st"], ["fit.rec", "recovery answers", "d", "", "at", "for"], ["fit.ch", "workout changes", "d", "", "t", ""], ["fit.past", "earlier exercise plans", "start end", "", "", "hist done"],
    ["bud.acct", "money accounts", "", "", "", ""], ["bud.inc", "income", "next", "", "", ""], ["bud.bills", "bills", "next end", "", "", ""], ["bud.pots", "spending plans", "", "", "", ""], ["bud.goals", "money goals", "by", "", "", ""], ["bud.log", "money log", "d", "", "", ""],
    ["bud.wk.snaps", "money check-ins", "d", "", "", "own owe"], ["bud.wk.own", "things you own", "", "", "", ""], ["bud.wk.owe", "debts", "", "", "", ""],
    ["shop.items", "shopping list", "", "", "", ""], ["shop.people", "people you shop for", "", "", "", ""],
    ["dt.mine", "dates", "date", "at", "", "prep"], ["rt.pets", "pets", "", "", "", ""], ["cols", "guide collections", "", "", "at", "ids"], ["spots", "where things are", "", "", "at", ""],
    ["moles", "mole photos", "", "", "at", ""], ["skin", "skin photos", "", "", "at", ""], ["skinG", "skin photo groups", "", "", "", ""], ["prog", "progress photos", "", "", "at", ""], ["progG", "progress photo groups", "", "", "", ""],
    ["soc", "Think it through entries", "", "", "at", "lenses"], ["rel.e", "journal", "", "", "at", "fe fc cir cc edits fu"], ["pod", "people who help", "", "", "", "h"], ["bc.log", "body care notes", "d", "", "at", ""],
    ["pet.notes", "helper bot notes", "", "", "at", ""], ["pet.dump", "things you told the bot", "", "", "at", ""],
  ].map(([p, n, d, t, m, l]) => ({ p: p.split("."), n, d: d.split(" ").filter(Boolean), t: t.split(" ").filter(Boolean), m: m.split(" ").filter(Boolean), l: l.split(" ").filter(Boolean) }));
  const MAPS = [["per.d", "period days"], ["mv.d", "movement days"]].map(([p, n]) => [p.split("."), n]);
  /* Sections that hold records, so a wrong type refuses the file too. */
  const SECT = { trk: "trackers", food: "food", meds: "medicines", nt: "night notes", per: "period tracker", bc: "body care", stim: "caffeine and stimulants", drn: "energy dips", fit: "exercise", mv: "movement", bud: "money", shop: "shopping list", dt: "dates", rt: "routines", rel: "journal" };
  /* Games, looks, and unfinished drafts: start over instead of refusing your whole backup. */
  const SOFT = { clk: "clicker games", t2: "calm toys", kit: "tools", pet: "helper bot", ctx: "last time and energy picks", sitrep: "last check-in", lastSitrep: "last check-in", bak: "backup reminder", wx: "weather", glive: "guide places", glog: "guide history", care: "daily care", pick: "today's picks", me: "about you", sl: "Second Look", ph: "photo drafts", pm: "photo marks", nurse: "check result", map: "saved places", socDraft: "unfinished draft", pfd: "unfinished pain check" };
  const SOFTL = { gRecent: "recent guides", qs: "Today shortcuts" };
  const STR = ["pfno", "theme", "cth", "lvl", "first", "gView", "cnote", "hxQ"];
  /* Shapes nested deeper. L = list of words or numbers, O = list of entries, M = group of settings, T = words, N = number. * = every one in a list or group.
     A part with another shape is removed (its screen starts that part over) and counted. */
  const DEEP = Object.entries({
    L: "ctx.est sitrep.head sitrep.tt lastSitrep.head lastSitrep.tt hx.*.head hx.*.tt trk.log.*.s trk.log.*.mi dc.*.nw sf.*.tried sf.*.sym sf.*.feel sf.*.clue sfd.*.med pf.*.where pf.*.feel pf.*.clue pf.*.hide pf.*.tried pf.*.im.s pf.*.ims.*.s pf.*.rs pf.*.lts.*.s pf.*.pl.poss pf.*.pl.ticks.* pfd.ims.*.s fit.rec.*.for.*.l pfd.where pfd.feel pfd.clue pfd.hide pfd.poss pfd.ticks.* pfd.im.s ns.*.where ns.*.feel ns.*.k nt.L.*.why food.prof.cond per.d.*.s fit.fav fit.hlp fit.prog.done fit.ses.*.s fit.ses.*.did fit.ses.*.sk fit.ses.*.st fit.past.*.done fit.rcv.w care.off pet.acc pet.deco pet.own.* pet.cv.care shop.items.*.who dt.mine.*.prep cols.*.ids tasks.*.dow",
    O: "pf.*.ims pf.*.lts pfd.ims glog.* fit.prog.hist fit.past.*.hist fit.rec.*.for fit.opt.m fit.opt.tmp.f.m fit.now.m pet.fun.L tasks.*.anno ph.*.p bud.wk.snaps.*.own bud.wk.snaps.*.owe",
    M: "bc.hide bc.rem pf.*.im pf.*.pl pf.*.pl.ticks pfd.ticks pfd.im trk.use trk.log.*.a trk.log.*.f trk.ans.*.a food.prof food.use food.use.* fit.set fit.prog fit.pb fit.part fit.checks.*.a fit.checks.*.lv fit.wk.*.a fit.opt fit.opt.tmp fit.opt.tmp.f fit.rcv fit.pf fit.now fit.now.ans fit.now.act fit.wkp fit.ses.*.pl fit.ses.*.act per.d.* stim.mg dt.hide dt.done dt.cats ph.* ph.*.f clk.d clk.h clk.tag clk.wrap clk.rpg t2.br t2.fo t2.sp t2.d t2.musBy pet.nd pet.got pet.own pet.stp pet.fun pet.fun.on pet.hg pet.room pet.cv kit.fl kit.ru kit.lv kit.mg kit.snd kit.sm glive.*",
    T: "bc.log.*.note pfd.note pf.*.pl.note fit.log.*.pf fit.rec.*.for.*.pf sitrep.note lastSitrep.note hx.*.note dc.*.note sf.*.flag pf.*.flag stim.bed pet.stpTo food.log.*.name food.my.*.name meds.list.*.n shop.items.*.name shop.people.*.name dt.mine.*.name cols.*.name spots.*.n rt.pets.*.name trk.custom.*.name tasks.*.anno.*.s",
    N: "pfd.p sitrep.pain lastSitrep.pain hx.*.pain pc.*.p dc.*.pain dc.*.mood trk.log.*.at per.d.*.f clk.rpg.fl clk.rpg.gold",
  }).flatMap(([y, l]) => l.split(" ").map((p) => [y, p.split(".")]));
  const NEED = [["pc", "p", "pain entries"], ["dt.mine", "date", "dates"]]; // an entry that means nothing without this one detail
  const FITS = { L: (v) => Array.isArray(v), O: (v) => Array.isArray(v), M: obj, T: (v) => !v || typeof v === "string" || typeof v === "number", N: (v) => v == null || v === "" || (typeof v !== "object" && isFinite(v)) };
  const KEEP = new Set("trk.ans.*.a fit.prog.hist fit.prog.done fit.past.*.hist fit.checks.*.a cols.*.ids ph.*.p ph.*.f".split(" ")), none = (y) => y === "M" ? {} : []; // screens expect these to be there, so they stay, but empty
  const RNG = { "pfd.p": 10, "pc.*.p": 10, "sitrep.pain": 10, "lastSitrep.pain": 10, "hx.*.pain": 10, "dc.*.pain": 10, "per.d.*.f": 4 }; // whole numbers from 0 to this
  function deep(s, bad) {
    const go = (o, p, i, y) => {
      if (!o || typeof o !== "object") return; const k = p[i], K = k === "*" ? Object.keys(o) : k in o ? [k] : [];
      for (const q of K) {
        const v = o[q]; if (i < p.length - 1) { go(v, p, i + 1, y); continue; }
        if (v == null && y !== "T" && y !== "N") { if (KEEP.has(p.join("."))) o[q] = none(y); else delete o[q]; continue; }
        const top = y === "N" && v != null && v !== "" && RNG[p.join(".")]; if (!FITS[y](v) || (top && !(Number.isInteger(+v) && +v >= 0 && +v <= top))) { if (KEEP.has(p.join("."))) o[q] = none(y); else delete o[q]; bad(p); continue; }
        if (y === "L" && v.some((x) => x == null || typeof x === "object")) { o[q] = v.filter((x) => x != null && typeof x !== "object"); bad(p); }
        if (y === "O" && v.some((x) => !obj(x)) && p[0] !== "ph") { o[q] = v.filter(obj); bad(p); }
      }
    };
    for (const [y, p] of DEEP) go(s, p, 0, y);
    for (const k of Object.keys(obj(s.glive) ? s.glive : {})) if (!Array.isArray(s.glive[k].secs)) { delete s.glive[k]; bad(["glive"]); }
    for (const e of Array.isArray(s.sfd) ? s.sfd : []) if (obj(e) && Array.isArray(e.t) && e.t.some((x) => !Array.isArray(x))) { e.t = e.t.filter(Array.isArray); bad(["sfd"]); }
  }
  const at = (o, p) => p.reduce((a, k) => (a == null ? a : a[k]), o);

  function limits(s) { // walks the whole thing once, without recursion, so a huge or very deep file can't freeze the check
    const Q = [[s, 0]]; let n = 0;
    while (Q.length) {
      const [o, d] = Q.pop(); if (d > LIM.depth) return "it's nested far deeper than any real backup";
      if (Array.isArray(o) && o.length > LIM.rows) return "one of its lists is far longer than any real backup";
      for (const k of Object.keys(o)) {
        if (++n > LIM.nodes) return "it holds far more than any real backup";
        if (BAD_KEYS.includes(k)) { delete o[k]; continue; }
        const v = o[k]; if (typeof v === "string") { if (v.length > LIM.text) return "one of its notes is far longer than any real backup"; } else if (v && typeof v === "object") Q.push([v, d + 1]);
      }
    }
    return "";
  }
  /* Rock garden: keep every piece that makes sense, drop the ones that don't. g comes back null when nothing is usable, so a fresh one starts. */
  function garden(g) {
    if (!obj(g)) return { g: null, n: 1 };
    let n = 0; const num = (x) => typeof x === "number" && isFinite(x), pos = (o) => obj(o) && num(o.x) && num(o.y) && Math.abs(o.x) < 3 && Math.abs(o.y) < 3;
    const list = (k, ok, max) => { const L = g[k]; if (!Array.isArray(L)) { if (L !== undefined) n++; g[k] = k === "st" ? [{ x: 0.3, y: 0.42, r: 0.075, k: 1 }, { x: 0.68, y: 0.78, r: 0.058, k: 2 }, { x: 0.74, y: 0.3, r: 0.042, k: 3 }] : []; return; } const K = L.filter(ok).slice(0, max); if (K.length !== L.length) { n += L.length - K.length; g[k] = K; } };
    list("st", (s) => pos(s) && num(s.r) && s.r > 0 && s.r < 0.5, 60); list("lf", pos, 200); list("sg", pos, 60); list("dc", (d) => pos(d) && typeof d.k === "string", 60);
    list("rk", (r) => obj(r) && (Array.isArray(r.p) ? r.p.length >= 2 && r.p.length < 2e4 && r.p.every(num) : Array.isArray(r.c) && r.c.length === 3 && r.c.every(num) && r.c[2] >= 0), 70);
    for (const k of ["own", "met", "tend"]) if (g[k] !== undefined && !obj(g[k])) { n++; g[k] = {}; }
    for (const k of ["cm", "eye"]) if (g[k] != null && !num(g[k])) { n++; g[k] = 0; }
    if (g.last != null && !num(g.last)) { n++; g.last = Date.now(); }
    for (const k of ["th", "sky"]) if (g[k] != null && typeof g[k] !== "string") { n++; delete g[k]; }
    return { g, n };
  }
  function check(input) {
    const no = (what) => ({ ok: false, why: `That backup is damaged: ${what}. Nothing was changed.` });
    if (!obj(input)) return no("its main part can't be read");
    if (!Array.isArray(input.tasks) || (input.tasks.length && !input.tasks.some(obj))) return no("its task list can't be read");
    if (input.tasks.length > LIM.tasks) return no("it has far more tasks than any real backup");
    let s; try { s = JSON.parse(JSON.stringify(input)); } catch (_) { return no("it can't be read"); }
    const big = limits(s); if (big) return no(big);
    let left = 0, blank = 0; const reset = new Set(), where = new Set();
    for (const k of [...Object.keys(SECT), ...Object.keys(SOFT), ...Object.keys(SOFTL)]) if (s[k] === null) delete s[k]; // empty is the same as not there
    for (const R of REC) { const o = at(s, R.p.slice(0, -1)), k = R.p[R.p.length - 1]; if (obj(o) && o[k] === null) delete o[k]; }
    for (const [k, n] of Object.entries(SECT)) if (s[k] != null && !obj(s[k])) return no(`its ${n} part can't be read`);
    for (const [k, n] of Object.entries(SOFT)) if (s[k] != null && !obj(s[k])) { delete s[k]; reset.add(n); }
    for (const [k, n] of Object.entries(SOFTL)) if (s[k] != null) { if (!Array.isArray(s[k])) { delete s[k]; reset.add(n); } else s[k] = s[k].filter((x) => typeof x === "string"); }
    for (const k of STR) if (s[k] != null && typeof s[k] !== "string") { delete s[k]; blank++; }
    if (s.t2?.g != null) { const r = garden(s.t2.g); if (r.n) reset.add(r.g ? "damaged pieces of the rock garden" : "the rock garden"); if (r.g) s.t2.g = r.g; else delete s.t2.g; }
    if (s.bud && s.bud.wk != null && !obj(s.bud.wk)) return no("its money check-ins can't be read");
    for (const R of REC) {
      const L = at(s, R.p); if (L == null) continue;
      if (!Array.isArray(L)) return no(`its ${R.n} can't be read`);
      const K = L.filter(obj); if (R.p[0] === "cats" || R.p[0] === "rel") { /* these screens already skip a damaged entry and keep it, so it isn't taken out here */ } else if (K.length !== L.length) { if (L.length && !K.length) return no(`its ${R.n} can't be read`); left += L.length - K.length; where.add(R.n); at(s, R.p.slice(0, -1))[R.p[R.p.length - 1]] = K; }
      const drop = (e, k) => { delete e[k]; blank++; where.add(R.n); };
      for (const e of K) {
        for (const k of R.d) if (e[k] != null && e[k] !== "" && !day(e[k])) drop(e, k);
        for (const k of R.t) if (e[k] != null && e[k] !== "" && !time(e[k])) drop(e, k);
        for (const k of R.m) if (e[k] && !(PIC.has(R.p[0]) ? typeof e[k] === "number" && ms(Math.abs(e[k])) : ms(e[k]))) { drop(e, k); if (PIC.has(R.p[0])) e.nd = 1; }
        for (const k of R.l) if (e[k] != null && !Array.isArray(e[k])) { drop(e, k); if (k === "ids") e[k] = []; }
      }
    }
    for (const [p, n] of MAPS) { const M = at(s, p); if (M == null) continue; if (!obj(M)) return no(`its ${n} can't be read`); for (const k of Object.keys(M)) if (!day(k) || !(obj(M[k]) || scal(M[k]))) { delete M[k]; left++; where.add(n); } }
    deep(s, (p) => { if (SOFT[p[0]]) reset.add(`part of ${SOFT[p[0]]}`); else { blank++; where.add(SECT[p[0]] || (REC.find((R) => R.p[0] === p[0]) || { n: "settings" }).n); } });
    for (const [q, k, n] of NEED) { const p = q.split("."), L = at(s, p); if (!Array.isArray(L)) continue; const K = L.filter((e) => e && e[k] != null && e[k] !== ""); if (K.length !== L.length) { left += L.length - K.length; where.add(n); at(s, p.slice(0, -1))[p[p.length - 1]] = K; } }
    /* Tasks: the name must be words, the repeat a number, and each check-off keeps its dose date and its real time apart. */
    for (const t of s.tasks) {
      for (const k of ["id", "title", "notes", "cat", "where", "who", "prog", "guide", "trk", "rt", "care", "careWhy", "fit", "ev"]) if (t[k] != null && !scal(t[k])) { delete t[k]; blank++; where.add("task list"); }
      for (const k of ["rep", "mins", "eff", "imp"]) if (t[k] != null && !isFinite(t[k])) { delete t[k]; blank++; where.add("task list"); }
      if (t.photo != null && !obj(t.photo)) { delete t.photo; blank++; }
      if (Array.isArray(t.log)) { const L = t.log.filter(obj); if (L.length !== t.log.length) { left += t.log.length - L.length; where.add("check-off history"); t.log = L; }
        for (const e of L) { for (const k of ["o", "d"]) if (e[k] != null && e[k] !== "" && !day(e[k])) { delete e[k]; blank++; where.add("check-off history"); } if (e.pv != null && !obj(e.pv)) { delete e.pv; blank++; where.add("check-off history"); } if (e.pv) for (const k of ["due", "nd"]) if (e.pv[k] != null && !day(e.pv[k])) { delete e.pv; blank++; where.add("check-off history"); break; } } }
      if (Array.isArray(t.dow)) t.dow = t.dow.filter((x) => x >= 0 && x <= 6);
    }
    for (const e of at(s, ["dt", "mine"]) || []) if (e && e.tid != null && typeof e.tid !== "string") { delete e.tid; blank++; where.add("dates"); } // the link to a List entry
    return { ok: true, state: s, left, blank, reset: [...reset], where: [...where] };
  }
  /* Start-up: only what would keep the app from opening. A part with the wrong shape is set aside by name (the app keeps a full copy first). Entries and their details aren't touched. */
  function boot(s) {
    const out = [], aside = (o, k, n) => { delete o[k]; out.push(n); };
    for (const [k, n] of [...Object.entries(SECT), ...Object.entries(SOFT)]) if (s[k] != null && !obj(s[k])) aside(s, k, n);
    for (const [k, n] of Object.entries(SOFTL)) if (s[k] != null && !Array.isArray(s[k])) aside(s, k, n);
    if (s.bud?.wk != null && !obj(s.bud.wk)) aside(s.bud, "wk", "money check-ins");
    for (const R of REC) {
      const L = at(s, R.p); if (L == null || R.p[0] === "cats") continue; const o = at(s, R.p.slice(0, -1)), k = R.p[R.p.length - 1];
      if (!Array.isArray(L)) aside(o, k, R.n); else if (R.p[0] !== "rel" && L.some((x) => !obj(x))) { o[k] = L.filter(obj); out.push(`some of ${R.n}`); }
    }
    for (const [p, n] of MAPS) { const M = at(s, p); if (M != null && !obj(M)) aside(at(s, p.slice(0, -1)), p[p.length - 1], n); }
    for (const k of STR) if (s[k] != null && typeof s[k] !== "string") delete s[k];
    if (!Array.isArray(s.tasks)) s.tasks = [];
    return out;
  }
  /* One sentence for the confirm box. Empty when nothing was wrong. */
  function say(r) {
    const N = []; if (r.left) N.push(`${r.left} damaged entr${r.left === 1 ? "y" : "ies"} can't be read and will be left out`);
    if (r.blank) N.push(`${r.blank} damaged detail${r.blank === 1 ? "" : "s"}, like a date or time, will be left blank`);
    let o = N.length ? ` Some of this backup is damaged. ${N.join(", and ")} (${r.where.slice(0, 4).join(", ") || "settings"}${r.where.length > 4 ? ", and more" : ""}).` : "";
    if (r.reset.length) o += ` These will start over: ${r.reset.join(", ")}.`;
    return o;
  }
  const pic = (v) => typeof v === "string" && /^data:(image\/[a-z0-9.+-]+|application\/octet-stream)[;,][^\s"'<>]*$/i.test(v); // a photo is picture data, never a web address. octet-stream: a photo the phone gave no type for
  const src = (v) => (typeof v === "string" && (/^(\.\/)?img\/[\w./-]+$/.test(v) && !v.includes("..") || pic(v) || /^blob:/.test(v)) ? v : ""); // task pictures come from the app or this phone
  return { check, boot, say, garden, pic, src, day, time, ms, LIM };
})();
