// v206: scoring matrix for Feeling sick and Wiped out. Pure logic, no browser. Pass a month (0-11) as argv[2] to test seasons.
const fs = require("fs"), src = fs.readFileSync(__dirname + "/../public/sickfind.js", "utf8");
const M0 = process.argv[2] != null ? +process.argv[2] : 11;
const RealDate = Date; global.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [2026, M0, 8, 12])); } };
const a = src.indexOf("const SYM = ["), b = src.indexOf("const guess = (x)");
const lib = new Function("let d = null; const lc = (s) => s.charAt(0).toLowerCase() + s.slice(1);\n" + src.slice(a, b) + "\nreturn { guessSick, guessTired, escalate: typeof escalate === 'function' ? escalate : null, KIND };")();
const e2 = src.indexOf("function escalate"), e3 = src.indexOf("// ---------- Draft and steps");
const escalate = new Function(src.slice(e2, e3) + "\nreturn escalate;")();
// [name, symptoms, more, acceptable top picks, must-not-be-top]
const S = [
  ["Risa: nose, eyes, scratchy throat, phlegm, fog, wiped", ["nose", "sneeze", "throat", "phlegm", "fog", "wiped"], { dur: "today" }, ["cold"], ["allergy"]],
  ["nose, sneezing/watery eyes, throat (first run)", ["nose", "sneeze", "throat"], { dur: "today" }, ["cold"], ["allergy"]],
  ["nose, itchy eyes, throat", ["nose", "itcheye", "throat"], { dur: "today" }, ["cold", "throat"], ["allergy"]],
  ["classic allergy: itchy eyes, sneeze, nose, 1-3 weeks steady", ["nose", "sneeze", "itcheye"], { dur: "1w", dir: "same" }, ["allergy"], []],
  ["itchy eyes + sneezing only, today", ["sneeze", "itcheye"], { dur: "today" }, ["allergy"], []],
  ["runny nose only", ["nose"], {}, ["cold"], []],
  ["flu, no fever: aches, wiped, head, cough, today", ["aches", "wiped", "head", "cough"], { dur: "today" }, ["flu"], ["allergy"]],
  ["flu with fever", ["fever", "aches", "cough"], { fev: "f2" }, ["flu"], []],
  ["fever + nose + throat", ["fever", "nose", "throat"], { fev: "f1" }, ["flu"], ["allergy"]],
  ["strep-like: throat + fever, no cough", ["throat", "fever"], { fev: "f1" }, ["throat", "flu"], []],
  ["sinus: pressure, phlegm, nose, 1 week", ["sinus", "phlegm", "nose"], { dur: "1w" }, ["sinus", "cold"], ["allergy"]],
  ["long cough 3 weeks", ["cough"], { dur: "3w" }, ["cough"], []],
  ["night cough + reflux", ["cough", "reflux"], {}, ["reflux", "cough"], []],
  ["stomach bug", ["vomit", "diarr", "nausea"], {}, ["stomach"], []],
  ["just queasy", ["nausea"], {}, ["nausea"], []],
  ["UTI", ["pee"], {}, ["uti"], []],
  ["UTI + fever", ["pee", "fever"], { fev: "f1" }, ["uti"], []],
  ["dizzy only", ["dizzy"], {}, ["dizzy"], []],
  ["spinning + queasy", ["spin", "nausea"], {}, ["dizzy"], []],
  ["headache only", ["head"], {}, ["headache"], []],
  ["rash + fever", ["itch", "fever"], { fev: "f1" }, ["itch", "flu"], []],
  ["brain fog only", ["fog"], {}, ["general"], []],
  ["wiped only", ["wiped"], {}, ["general"], []],
  ["constipated", ["const"], {}, ["const"], []],
  ["cut", ["cut"], {}, ["cut"], []],
];
let bad = [];
for (const [n, sym, more, ok, no] of S) {
  const R = lib.guessSick({ sym, more }), top = R[0].k;
  const line = `${ok.includes(top) && !no.includes(top) ? "ok " : "BAD"} ${n} -> ${top}${R.close ? " (close: " + R.close + ")" : ""}  [${R.filter((r) => r.k !== "general").slice(0, 4).map((r) => r.k + ":" + r.s).join(" ")}]`;
  console.log(line); if (line.startsWith("BAD")) bad.push(n);
}
const T = [
  ["getting sick: sickish + fog + heavy", ["sickish", "fog", "heavy"], [], ["sick"]],
  ["fighting a bug clue", ["dunno"], ["sick"], ["sick"]],
  ["MS fatigue pm", ["heavy", "weak"], ["pm"], ["msfat"]],
  ["heat", ["heavy"], ["hot"], ["heat"]],
  ["sleep debt", ["sleepy"], ["sleep"], ["sleepd"]],
  ["crash", ["heavy"], ["did"], ["crash"]],
  ["meds", ["sleepy"], ["meds"], ["meds"]],
  ["low mood", ["flat"], ["mood", "weeks"], ["mood"]],
  ["standing", ["stand"], [], ["stand"]],
  ["overload", ["wired"], ["people"], ["over"]],
];
for (const [n, feel, clue, ok] of T) { const R = lib.guessTired({ feel, clue }), top = R[0].k; const l = `${ok.includes(top) ? "ok " : "BAD"} tired: ${n} -> ${top} [${R.slice(0, 3).map((r) => r.k + ":" + r.s).join(" ")}]`; console.log(l); if (l.startsWith("BAD")) bad.push(n); }
const esc = escalate({ sym: ["pee", "fever"], more: {} }); if (!esc.some((x) => /kidney/.test(x))) bad.push("escalate kidney");
const esc2 = escalate({ sym: ["throat", "fever"], more: {} }); if (!esc2.some((x) => /strep/.test(x))) bad.push("escalate strep");
console.log("month", M0, "bad", JSON.stringify(bad));
