/* v198: Food tracker. Protein only, calories + protein, or full macros.
   Built-in foods use USDA FoodData Central (SR Legacy, public domain) values.
   Barcodes look up Open Food Facts (open data, no key). v217: Search online asks USDA FoodData Central
   and Open Food Facts by name; only the search words leave the phone. Everything you log stays on this phone.
   Guidance uses accepted adult standards, adjusted with what you tell it. Not medical advice. */
window.NMFood = function (H) {
"use strict";
const { $, $$, esc, isoOff, save, toast } = H;
const S = () => H.S();
const F = () => { const s = S(); s.food ||= {}; const f = s.food; f.log ||= []; f.wt ||= []; f.my ||= []; f.use ||= {}; return f; };
// name, portion, grams, kcal, protein, carbs, fat, fiber (per portion)
const RAW = [["Egg, large, cooked","1 large",50.0,78,6.3,0.6,5.3,0.0],
["Egg, scrambled","1 large",61.0,91,6.1,1.0,6.7,0.0],
["Egg whites","1 large",33.0,17,3.6,0.2,0.1,0.0],
["Chicken breast, cooked","1 cup",140.0,231,43.4,0.0,5.0,0.0],
["Chicken thigh, cooked","1 thigh",116.0,208,28.7,0.0,9.5,0.0],
["Rotisserie chicken","1 cup",140.0,266,40.5,0.0,10.4,0.0],
["Turkey breast, deli","2 slices",32,34,4.7,0.7,1.2,0.0],
["Ground beef 85% lean, cooked","3 oz",85.0,212,22.0,0.0,13.1,0.0],
["Ground beef 93% lean, cooked","3 oz",85.0,164,22.3,0.0,7.6,0.0],
["Steak, sirloin, cooked","3 oz",85.0,151,25.0,0.0,5.0,0.0],
["Pork chop, cooked","1 chop",146,263,39.1,0.0,10.6,0.0],
["Bacon, cooked","1 slice",8.1,44,2.9,0.1,3.5,0.0],
["Ham, sliced","1 slice",28.0,46,4.6,1.0,2.5,0.4],
["Hot dog","1 hot dog",49.0,154,5.7,1.5,13.8,0.0],
["Salmon, cooked","3 oz",85.0,175,18.8,0.0,10.5,0.0],
["Tuna, canned in water","3 oz",85,73,16.5,0.0,0.8,0.0],
["Tilapia, cooked","1 fillet",87.0,111,22.8,0.0,2.3,0.0],
["Shrimp, cooked","3 oz",85.0,84,20.4,0.2,0.2,0.0],
["Sardines, canned","1 can",92.0,191,22.7,0.0,10.5,0.0],
["Milk, 2%","1 cup",244.0,122,8.1,11.7,4.8,0.0],
["Milk, whole","1 cup",244.0,149,7.7,11.7,7.9,0.0],
["Milk, skim","1 cup",245.0,83,8.3,12.2,0.2,0.0],
["Greek yogurt, plain nonfat","1 container",170.0,100,17.3,6.1,0.7,0.0],
["Yogurt, plain low-fat","1 container",170.0,107,8.9,12.0,2.6,0.0],
["Cottage cheese, low-fat","1 cup",226.0,183,23.6,10.8,5.1,0.0],
["Cheddar cheese","1 oz",28.4,114,6.5,1.0,9.4,0.0],
["Mozzarella, part-skim","1 oz",28.4,72,6.9,0.8,4.5,0.0],
["String cheese","1 oz",28.4,84,6.7,1.6,5.6,0.0],
["American cheese slice","1 oz",28.4,104,5.1,1.4,8.7,0.0],
["Parmesan, grated","1 tbsp",5.0,21,1.4,0.7,1.4,0.0],
["Butter","1 pat",5.0,36,0.0,0.0,4.1,0.0],
["Cream cheese","1 tbsp",14.5,51,0.9,0.8,5.0,0.0],
["Whey protein powder","1 scoop",28.7,103,16.7,8.3,0.3,0.0],
["Tofu, firm","1/2 cup",126,181,21.8,3.5,11.0,2.9],
["Black beans, canned","1 cup",240.0,218,14.5,39.7,0.7,16.6],
["Pinto beans, cooked","1 cup",171.0,245,15.4,44.8,1.1,15.4],
["Lentils, cooked","1 cup",198.0,230,17.9,39.9,0.8,15.6],
["Chickpeas, canned","1 cup",152.0,210,10.7,34.8,3.8,9.6],
["Refried beans","1 cup",238.0,214,11.9,32.2,4.8,8.8],
["Hummus","2 tbsp",30,71,2.3,4.5,5.3,1.6],
["Edamame","1 cup",155.0,188,18.5,13.8,8.1,8.1],
["Peanut butter","2 tbsp",32.0,191,7.1,7.1,16.4,1.6],
["Almonds","1 oz",28.4,164,6.0,6.1,14.2,3.5],
["Peanuts","1 oz",28.4,166,6.9,6.0,14.1,2.4],
["Walnuts","1 oz",28.4,185,4.3,3.9,18.5,1.9],
["Cashews","1 oz",28.4,163,4.3,9.3,13.1,0.9],
["Sunflower seeds","1 oz",28.4,165,5.5,6.8,14.1,3.1],
["Chia seeds","1 oz",28.4,138,4.7,11.9,8.7,9.8],
["Oatmeal, cooked","1 cup",234,166,5.9,28.1,3.6,4.0],
["White rice, cooked","1 cup",158.0,205,4.3,44.5,0.4,0.6],
["Brown rice, cooked","1 cup",202.0,248,5.5,51.7,2.0,3.2],
["Pasta, cooked","1 cup",124.0,196,7.2,38.3,1.2,2.2],
["Whole wheat bread","1 slice",32.0,81,4.0,13.7,1.1,1.9],
["White bread","1 slice",29.0,77,2.6,14.3,1.0,0.8],
["Bagel, plain","1 bagel",99.0,261,10.5,51.9,1.3,1.6],
["English muffin","1 muffin",57.0,134,4.4,26.2,1.0,1.5],
["Flour tortilla","1 tortilla",48.0,147,3.9,23.7,3.8,1.7],
["Corn tortilla","1 tortilla",24.0,52,1.4,10.7,0.7,1.5],
["Oat O's cereal","1 cup",28.0,104,3.5,20.5,1.8,2.8],
["Granola","1/2 cup",61,298,8.3,32.9,14.8,5.4],
["Crackers, saltine","5 crackers",14.9,62,1.4,11.0,1.3,0.4],
["Potato, baked","1 medium",173,161,4.3,36.6,0.2,3.8],
["Sweet potato, baked","1 medium",114.0,103,2.3,23.6,0.2,3.8],
["French fries, small, fast food","1 small order",71.0,222,2.4,29.4,10.5,2.7],
["Mashed potatoes","1 cup",210.0,237,3.9,35.3,8.9,3.1],
["Banana","1 medium",118.0,105,1.3,27.0,0.4,3.1],
["Apple","1 medium",182.0,95,0.5,25.1,0.3,4.4],
["Orange","1 fruit",131.0,62,1.2,15.4,0.2,3.1],
["Grapes","1 cup",151.0,104,1.1,27.3,0.2,1.4],
["Strawberries","1 cup",152.0,49,1.0,11.7,0.5,3.0],
["Blueberries","1 cup",148.0,84,1.1,21.4,0.5,3.6],
["Raisins","1 small box",43,129,1.4,34.1,0.1,1.9],
["Avocado","1/2 avocado",100,160,2.0,8.5,14.7,6.7],
["Watermelon","1 cup",154.0,46,0.9,11.6,0.2,0.6],
["Peaches, canned","1 cup",251.0,136,1.1,36.5,0.1,3.3],
["Applesauce, unsweetened","1 cup",244.0,102,0.4,27.5,0.2,2.7],
["Orange juice","1 cup",249.0,122,1.7,28.7,0.3,0.7],
["Broccoli, cooked","1 cup",156,55,3.7,11.2,0.6,5.1],
["Carrots, raw","1 cup",128.0,52,1.2,12.3,0.3,3.6],
["Baby carrots","about 8",85,30,0.5,7.0,0.1,2.4],
["Green beans, cooked","1 cup",125.0,44,2.4,9.8,0.3,4.0],
["Corn, sweet","1 small ear",89.0,85,3.0,18.7,1.3,2.1],
["Peas, green","1 cup",160,125,8.2,22.8,0.4,7.2],
["Spinach, raw","1 cup",30.0,7,0.9,1.1,0.1,0.7],
["Lettuce, romaine","1 cup",47.0,8,0.6,1.5,0.1,1.0],
["Tomato","1 medium",123.0,22,1.1,4.8,0.2,1.5],
["Cucumber","1/2 cup",52,8,0.3,1.9,0.1,0.3],
["Bell pepper","1 cup",149.0,39,1.5,9.0,0.4,3.1],
["Onion","1 cup",160.0,64,1.8,14.9,0.2,2.7],
["Mixed vegetables, frozen","1/2 cup",91,59,2.6,11.9,0.1,4.0],
["Olive oil","1 tbsp",13.5,119,0.0,0.0,13.5,0.0],
["Mayonnaise","1 tbsp",13.8,94,0.1,0.1,10.3,0.0],
["Ranch dressing","1 tbsp",15.0,64,0.2,0.9,6.7,0.0],
["Ketchup","1 tbsp",17.0,17,0.2,4.7,0.0,0.1],
["Sugar","1 tsp",4.2,16,0.0,4.2,0.0,0.0],
["Honey","1 tbsp",21.0,64,0.1,17.3,0.0,0.0],
["Jelly","1 tbsp",21.0,56,0.0,14.7,0.0,0.2],
["Coffee, black","1 cup",237.0,2,0.3,0.0,0.0,0.0],
["Cola","12 fl oz can",368,155,0.0,38.1,0,0.0],
["Beer","12 fl oz can",356,153,1.6,12.6,0.0,0.0],
["Wine, red","5 fl oz glass",147,125,0.1,3.8,0.0,0.0],
["Pizza, cheese, slice","1 slice",107.0,285,12.2,35.7,10.4,2.5],
["Cheeseburger, fast food","1 sandwich",91.0,280,15.0,25.5,13.4,1.8],
["Hamburger, fast food","1 sandwich",78.0,232,12.9,24.6,9.4,1.3],
["Chicken tenders, fast food","1 serving",184,499,35.4,31.7,25.7,2.2],
["Fried chicken breast, fast food","1 breast",203.0,467,47.7,12.2,25.3,0.2],
["Bean burrito, fast food","1 burrito",108.5,224,7.0,35.7,6.7,0.0],
["Beef taco, fast food","1 taco",69.0,156,6.1,13.7,8.8,2.7],
["Mac and cheese, boxed","1 cup",198.0,376,9.7,47.4,16.4,2.4],
["Spaghetti with meat sauce","1 serving",283.0,255,14.3,43.1,2.9,5.1],
["Chicken noodle soup","1 cup",248.0,60,2.9,7.4,1.9,1.2],
["Chili with beans","1 cup",242.0,259,14.0,31.7,8.4,8.0],
["Ice cream, vanilla","1/2 cup",66.0,137,2.3,15.6,7.3,0.5],
["Chocolate chip cookie","1 cookie",12.9,63,0.7,8.4,3.2,0.3],
["Potato chips","1 oz",28.0,149,1.8,15.1,9.5,0.9],
["Popcorn, air-popped","3 cups",24,93,3.1,18.7,1.1,3.5],
["Pretzels","1 oz",28.4,109,2.8,22.8,0.8,1.0],
["Chocolate bar, milk","1 bar",44.0,235,3.4,26.1,13.1,1.5],
["Granola bar","1 bar",21.0,99,2.1,13.5,4.2,1.1],
["Doughnut, glazed","1 medium",64.0,269,3.9,30.7,14.5,1.3],
["Pancakes","1 pancake",38.0,86,2.4,10.8,3.7,0.0],
["Waffle, frozen","1 waffle",35.0,100,2.3,15.0,3.4,0.8],
["Sausage patty, pork","1 patty",27.0,88,5.0,0.4,7.4,0.0],
["Soy milk","1 cup",243.0,131,7.9,15.3,4.3,1.5],
["Almond milk","1 cup",262.0,39,1.0,3.4,2.5,0.5],
["Quinoa, cooked","1 cup",185.0,222,8.1,39.4,3.6,5.2],
["Beef jerky","1 oz",28.4,116,9.4,3.1,7.3,0.5],
["Rice cake","1 cake",9.0,35,0.7,7.3,0.3,0.4]];
const FOODS = RAW.map(([name, por, g, k, p, c, f, fi]) => ({ name, por, g, k, p, c, f, fi, src: "usda" }));
const MAXLOG = 3000;

const SRC = {
  rda: ["NCOA: how much protein adults need", "https://www.ncoa.org/article/how-much-protein-do-older-adults-need/"],
  protage: ["PROT-AGE study group, protein for older adults", "https://www.sciencedirect.com/science/article/pii/S1525861013003265"],
  espen: ["ESPEN expert group, protein in aging and illness", "https://pmc.ncbi.nlm.nih.gov/articles/PMC4208946/"],
  glp: ["Joint advisory: nutrition with GLP-1 medicines", "https://pmc.ncbi.nlm.nih.gov/articles/PMC12125019/"],
  glpc: ["Consensus: protein during GLP-1 weight loss", "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12768930/"],
  nhlbi: ["NHLBI: practical guide to weight loss", "https://www.nhlbi.nih.gov/sites/default/files/publications/05-5213.pdf"],
  niddk: ["NIDDK: eating plan basics", "https://www.niddk.nih.gov/health-information/diabetes/overview/preventing-type-2-diabetes/game-plan"],
  medl: ["MedlinePlus: low-calorie diets", "https://medlineplus.gov/ency/patientinstructions/000885.htm"],
  amdr: ["National Academies: healthy ranges for carbs, fat, protein", "https://www.ncbi.nlm.nih.gov/sites/books/NBK545442/table/appJ_tab5/"],
  fiber: ["Health Canada: fiber reference values", "https://www.canada.ca/en/health-canada/services/food-nutrition/healthy-eating/dietary-reference-intakes/tables/reference-values-macronutrients.html"],
  msj: ["Review: which calorie formula is most accurate", "https://www.ncbi.nlm.nih.gov/entrez/query.fcgi?cmd=Retrieve&db=PubMed&list_uids=15883556&dopt=Abstract"],
  bmi: ["CDC: adult BMI categories", "https://www.cdc.gov/bmi/adult-calculator/bmi-categories.html"],
  bmi2: ["CDC: what BMI can and can't tell you", "https://www.cdc.gov/bmi/about/index.html"],
  waist: ["NHLBI: waist size and health", "https://www.nhlbi.nih.gov/health/heart-healthy-living/healthy-weight"],
  ckd: ["NIDDK: eating with kidney disease", "https://www.niddk.nih.gov/health-information/kidney-disease/chronic-kidney-disease-ckd/healthy-eating-adults-chronic-kidney-disease"],
  ms: ["National MS Society: diet and nutrition", "https://www.va.gov/MS/RESOURCES/Brochures/nmss_flyer_diet_nutrition.pdf"],
  ms2: ["Weill Cornell MS Center: food and MS research", "https://mscenter.weillcornell.org/news-and-updates/food-and-multiple-sclerosis-what-does-research-say"],
  usda: ["USDA FoodData Central", "https://fdc.nal.usda.gov/"],
  off: ["Open Food Facts", "https://world.openfoodfacts.org/"],
};
const a = (k) => `<a href="${esc(SRC[k][1])}" target="_blank" rel="noopener">${esc(SRC[k][0])}</a>`;

const MODES = [["protein", "Protein only", "One number a day. Simple, and the one that matters most for keeping muscle."],
  ["cal", "Calories and protein", "For losing, gaining, or holding weight on purpose."],
  ["macro", "Full macros", "Calories, protein, carbs, and fat."]];
const ACTS = [["sit", "Mostly sitting", "Little walking. Includes most wheelchair users."], ["light", "Lightly active", "Some walking, chores, or easy exercise most days."], ["mod", "Moderately active", "Exercise 3 to 5 days a week."], ["high", "Very active", "Hard exercise or a physical job most days."]];
const CONDS = [["chair", "Use a wheelchair"], ["walk", "Cane or limited walking"], ["ms", "MS or a fatigue condition"], ["kid", "Kidney disease"], ["dia", "Diabetes"], ["glp", "On a GLP-1 weight-loss medicine"], ["preg", "Pregnant or breastfeeding"], ["ed", "History of an eating disorder"]];
const GOALS = [["keep", "Hold steady"], ["lose", "Lose weight"], ["gain", "Gain weight"]];

/* v307: a missing nutrient stays null (unknown), never 0. kN/gN keep null. */
const kN = (x) => x == null || isNaN(+x) ? null : Math.round(+x), gN = (x) => x == null || isNaN(+x) ? null : +(+x).toFixed(1);
const r0 = (x) => Math.round(x || 0), r5 = (x) => Math.round((x || 0) / 5) * 5, r10 = (x) => Math.round((x || 0) / 10) * 10;
const num = (x) => r0(x).toLocaleString();
const today = () => isoOff(0);
const cset = () => new Set(F().prof?.cond || []);
const minor = () => { const a = +F().prof?.age; return a > 0 && a < 18; };
const noCal = () => cset().has("ed") || minor(); /* hide calorie, BMI and weight numbers (eating disorder history, or under 18: v309) */
const mode = () => noCal() ? "protein" : (F().mode || "protein");

/* ---------- guidance ---------- */
function calc() {
  const p = F().prof; if (!p || !p.ht || !p.wt || !p.age) return null;
  const c = cset(), kg = p.wt * 0.45359237, cm = p.ht * 2.54, m = cm / 100, bmi = kg / (m * m);
  const adult = p.age >= 18;
  const base = 10 * kg + 6.25 * cm - 5 * p.age, bmr = p.sex === "m" ? base + 5 : p.sex === "f" ? base - 161 : base - 78;
  const actK = p.act || "sit"; /* v309: keep the activity the person picked, wheelchair or not */
  const af = { sit: 1.2, light: 1.375, mod: 1.55, high: 1.725 }[actK];
  const keep = r10(bmr * af), floor = p.sex === "m" ? 1500 : p.sex === "f" ? 1200 : 1350;
  const noLose = c.has("preg") || c.has("ed") || bmi < 18.5 || !adult;
  const goal = p.goal === "lose" && noLose ? "keep" : (p.goal || "keep");
  let kcal = keep, floored = false;
  if (goal === "lose") { kcal = keep - 500; if (kcal < floor) { kcal = floor; floored = true; } }
  if (goal === "gain") kcal = keep + 300;
  kcal = r10(kcal);
  /* Protein: g per kg. v308: at BMI 30 and up, count the weight at BMI 30 plus 40% of the weight above it, so the target rises smoothly (no drop at BMI 30). */
  const w30 = 30 * m * m, ref = bmi >= 30 ? w30 + 0.4 * (kg - w30) : kg, refUsed = bmi >= 30;
  let lo = 0.8, hi = 0.8, why = "rda";
  if (p.age >= 65) { lo = 1.0; hi = 1.2; why = "older"; if (c.has("ms")) { lo = 1.2; hi = 1.5; why = "olderill"; } }
  if (c.has("glp") && goal === "lose") { lo = Math.max(lo, 1.2); hi = Math.max(hi, 1.5); why = "glp"; }
  if (c.has("kid")) { lo = 0.8; hi = 0.8; why = "kid"; }
  const pLo = r5(ref * lo), pHi = r5(ref * hi);
  const cLo = r5(kcal * 0.45 / 4), cHi = r5(kcal * 0.65 / 4), fLo = r5(kcal * 0.20 / 9), fHi = r5(kcal * 0.35 / 9);
  const pSug = pLo; let fatSug = r5(kcal * 0.30 / 9), carbSug = r5((kcal - pSug * 4 - fatSug * 9) / 4);
  /* v308: if carbs would fall under their usual minimum, lower fat first (not under its own minimum), so protein + carbs + fat stay at the calorie goal */
  if (carbSug < cLo) { fatSug = Math.max(fLo, r5((kcal - pSug * 4 - cLo * 4) / 9)); carbSug = Math.max(0, r5((kcal - pSug * 4 - fatSug * 9) / 4)); }
  const cat = bmi < 18.5 ? "underweight" : bmi < 25 ? "healthy weight" : bmi < 30 ? "overweight" : bmi < 35 ? "obesity, class 1" : bmi < 40 ? "obesity, class 2" : "obesity, class 3";
  return { p, c, kg, bmi, cat, keep, kcal, goal, floor, floored, noLose, adult, actK, af, ref, refUsed, lo, hi, why, pLo, pHi, cLo, cHi, fLo, fHi, fiber: r0(kcal / 1000 * 14), sug: { p: pSug, kcal, c: carbSug, f: fatSug } };
}
function goals() { const G = calc(), o = F().goals || {}; const s = G ? G.sug : { p: 60, kcal: 2000, c: 250, f: 65 }; return { p: +o.p || s.p, kcal: +o.kcal || s.kcal, c: +o.c || s.c, f: +o.f || s.f }; }

/* ---------- state ---------- */
let onl = null, lastOnl = 0;
let wtFrom = "", sub = "home", from = "health", dOff = 0, q = "", pick = null, mult = 1, found = null, lastLook = 0, scanSt = "", stream = null, det = null, scanT = 0, sd = null, lb = null;
function open(f, s) { from = f || "health"; sub = !F().prof ? "intro" : s === "wt" && noCal() ? "home" : s || "home"; wtFrom = sub === "wt" ? from : ""; dOff = 0; pick = null; found = null; q = ""; sd = null; lb = null; }
function leave() { camStop(); }
function go(s) { wtFrom = ""; if (sub === "scan" && s !== "scan") camStop(); sub = s; pick = null; H.render(); window.scrollTo(0, 0); }
function back() {
  if (pick) { pick = null; H.render(); return true; }
  if (sub === "wt" && wtFrom) return false; /* v344: opened straight from Today, Health or the health check, so Back goes there */
  if (sub !== "home" && sub !== "intro" && F().prof) { go("home"); return true; }
  if (sub === "setup" && !F().prof) { go("intro"); return true; }
  return false;
}
const dayIso = () => isoOff(dOff);
const dayLog = (d) => F().log.filter((e) => e.d === d);
const tot = (L) => { const T = { k: 0, p: 0, c: 0, f: 0, fi: 0, miss: {} }; for (const e of L) for (const k of ["k", "p", "c", "f", "fi"]) { if (e[k] == null) T.miss[k] = true; else T[k] += e[k]; } return T; }; /* v307: totals of known numbers, plus which ones had gaps */

function unTa(e) { // v299: the Quick log Ate made by this entry goes too, unless another item from the same meal is still logged
  if (!e.ta || !H.unate) return null; const ta = e.ta, o = F().log.find((x) => x !== e && !x.ta && x.d === e.d && Math.abs(x.at - e.ta) < 36e5);
  if (o) { o.ta = ta; delete e.ta; return () => { delete o.ta; e.ta = ta; }; } const re = H.unate(ta); delete e.ta; return () => { re?.(); e.ta = ta; }; // v343: returns its own undo
}
function add(it, n, quiet) {
  n = +n || 1; const f = F();
  const e = { d: dayIso(), at: Date.now(), name: it.name, por: it.por, n, k: it.k == null ? null : kN(it.k * n), p: it.p == null ? null : gN(it.p * n), c: it.c == null ? null : gN(it.c * n), f: it.f == null ? null : gN(it.f * n), fi: it.fi == null ? null : gN(it.fi * n), src: it.src || "me" };
  if (quiet) ["k", "p", "c", "f", "fi"].forEach((x) => { e[x] = quiet[x] ?? null; }); /* a past meal: the exact totals logged then */
  f.log.push(e); if (f.log.length > MAXLOG) f.log.splice(0, f.log.length - MAXLOG);
  const was = f.use[it.name] ? { ...f.use[it.name] } : null, u = f.use[it.name] ||= { n: 0 }; u.n++; if (!quiet || !u.it) u.it = { name: it.name, por: it.por, k: it.k, p: it.p, c: it.c, f: it.f, fi: it.fi, src: it.src }; u.last = Date.now();
  if (dOff === 0 && H.ate) { const ta = H.ate(); if (ta) e.ta = ta; }
  save();
  const undo = () => { const L = F().log, j = L.indexOf(e); if (j >= 0) L.splice(j, 1); if (u.n > 0) u.n--; if (quiet) { if (was) Object.assign(u, { last: was.last, it: was.it }); else delete f.use[it.name]; } unTa(e); save(); }; if (quiet) return undo;
  toast(`Added ${it.name}${n !== 1 ? ` ×${n}` : ""}. ${e.p == null ? "Protein unknown" : `${r0(e.p)} g protein`}.${e.ta ? " Ate logged in Quick log." : ""}`, () => { undo(); H.render(); });
}
const sugOn = () => { const f = F(); return f.sug === undefined ? !(f.prof?.cond || []).includes("ed") : !!f.sug; };
let sgL = [];
const GEN = { p: "Foods high in protein include eggs, chicken, turkey, fish, tuna, Greek yogurt, cottage cheese, milk, tofu, beans, lentils, and protein shakes.", fi: "Foods high in fiber include beans, lentils, berries, apples, pears, oatmeal, whole-grain bread, popcorn, nuts, and most vegetables.", fill: "A normal meal or snack works here, such as a sandwich, yogurt with fruit, rice with beans, eggs with toast, or a handful of nuts." };
const STEPS = [0.25, 0.5, 0.75, 1, 1.5, 2];
const amtW = (x) => ({ 0.25: "A quarter of a serving", 0.5: "Half a serving", 0.75: "Three quarters of a serving", 1: "1 serving", 1.5: "1 and a half servings", 2: "2 servings" })[x];
const numW = (v) => { const w = Math.floor(v), fr = Math.round((v - w) * 4) / 4, fw = { 0.25: "a quarter", 0.5: "a half", 0.75: "three quarters" }[fr]; return !fw ? String(w || 0) : w ? `${w} and ${fw}` : fw; };
function amtD(it, x) {
  const por = String(it.por || ""), gm = por.match(/(\d+(?:\.\d+)?)\s*g\b/i), lead = por.match(/^(\d+(?:\.\d+)?)\s+([a-z][a-z' -]*?)\s*(\(|$)/i);
  if (gm) return `about ${Math.round(+gm[1] * x)} g`;
  if (lead && !/serving/i.test(lead[2])) { const v = +lead[1] * x, w = lead[2].trim(); return `${numW(v)} ${v > 1 && !/s$/i.test(w) ? w + "s" : w}`; }
  return "";
}
/* Decide what to do next from the person's goal, conditions, and what is left today. */
function nextPlan(T, g, md) {
  const G = calc(), goal = G?.goal || "keep", ed = !!G?.c?.has("ed"), preg = !!G?.c?.has("preg"), glp = !!G?.c?.has("glp"), cal = md !== "protein" && !!g.kcal;
  const pL = (g.p || 0) - T.p, kL = cal ? g.kcal - T.k : null, fiG = G?.fiber || 0, fiL = fiG ? fiG - T.fi : 0, floor = G?.floor || 0, late = new Date().getHours() >= 18, mk = T.miss || {};
  const P = { focus: "", head: "", say: [] };
  /* v307: unknown numbers are disclosed, never read as 0 */
  const gapK = cal && mk.k ? "Some foods today don't list calories, so you have probably eaten more than this shows." : "";
  const gapP = mk.p ? "Some foods today don't list protein, so you may be closer than this shows." : "";
  /* v307: protein-only mode still gets the low-eating check (no numbers shown), only when every food today lists calories */
  const lowNote = !cal && goal === "lose" && !ed && floor && late && !mk.k && T.k < floor ? `Check that you have eaten enough today. When losing weight, eating very little is not advised without a doctor watching${glp ? ". A GLP-1 can hide hunger, so this is easy to miss" : ""}.` : "";
  const fin = () => { [gapK, lowNote].forEach((t) => t && P.say.push(t)); return P; };
  /* v307: at or past the calorie goal. Protein is still mentioned, and hunger is never forbidden. */
  /* v309: pregnancy or breastfeeding: never say "past your goal" */
  if (cal && kL <= 0 && preg && !ed) { P.head = "You have reached today's calorie number."; P.say.push("During pregnancy or breastfeeding, needs go up and change. Eat when you are hungry. Your care team can set your numbers."); if (pL > 0.5) P.say.push(`You are still about ${r0(pL)} g short on protein. A food with protein is a good choice.`); return fin(); }
  if (cal && kL <= 0 && !ed) {
    P.head = kL < 0 ? `You are past today's calorie goal by ${num(Math.round(-kL))}.` : "You have reached today's calorie goal.";
    P.say.push(goal === "lose" ? "You don't need to eat more to meet today's plan. One day over does not undo your progress. Tomorrow starts fresh, and you do not need to eat less tomorrow to make up for it." : "You have eaten enough to meet today's plan.");
    if (pL > 0.5) P.say.push(`You are still about ${r0(pL)} g short on protein. If you are hungry, a food with protein is the most useful choice. Being a little short for one day is fine.${mk.p ? " " + gapP : ""}`);
    P.say.push("If you are hungry, it is OK to eat. The plan is a guide, not a rule.");
    return fin();
  }
  /* v340: close to protein with a real amount of calories left, or calories not tracked: a normal meal comes first and small top-ups stay below.
     The 400 is only a starting point for what to show first. It is not medical guidance. */
  if (pL > 0.5 && pL <= nearP(g) && (!cal || kL >= 400)) {
    P.focus = "p"; P.near = true; P.head = `You're close on protein: about ${r0(pL)} g to go.`;
    P.say.push(`${cal ? `Today's estimate has about ${num(Math.round(kL))} calories left. ` : ""}If you want a meal, a normal one is a fine choice. You don't have to chase the last few grams.`);
    if (cal && goal === "lose" && !ed && !(floor && T.k < floor)) P.say.push("When losing weight, the calorie goal is a limit, not something you have to reach.");
    if (cal && goal === "lose" && !ed && floor && T.k < floor) P.say.push(`You are at ${num(Math.round(T.k))} calories so far. Eating under ${num(floor)} a day is not advised without a doctor watching${glp ? ". A GLP-1 can hide hunger, so this is easy to miss" : ""}.`);
    if (gapP) P.say.push(gapP); return fin();
  }
  if (pL > 0.5) { P.focus = "p"; P.head = `Next: protein. You need about ${r0(pL)} g more.`; P.say.push(cal ? `Pick foods that add protein. Today's estimate has about ${num(Math.round(kL))} calories left.` : "Pick foods that add the most protein."); if (gapP) P.say.push(gapP); return fin(); }
  if (!cal) { P.head = "You reached your protein goal for today."; P.say.push("In protein-only mode, that is the main goal."); if (fiL > 2) { P.focus = "fi"; P.say.push(`If you are hungry, fiber is the most useful thing to add. You are about ${r0(fiL)} g short.`); } return fin(); }
  if (goal === "lose" && !ed) {
    if (floor && T.k < floor) { P.focus = "fill"; P.need = floor - T.k; P.head = "You reached protein, but you have not eaten enough yet today."; P.say.push(`You are at ${num(Math.round(T.k))} calories. Eating under ${num(floor)} a day is not advised without a doctor watching${glp ? ". A GLP-1 can hide hunger, so this is easy to miss" : ""}.`); P.say.push(late ? `Before bed, try to eat about ${num(Math.round(P.need))} more calories.` : `Keep eating your normal meals today. You need about ${num(Math.round(P.need))} more calories to reach the minimum.`); return fin(); }
    /* v307: "done" describes the plan, it does not tell anyone to stop eating */
    P.head = late ? "You have met today's plan." : `You reached protein. For the rest of today, eat when you are hungry and stay under ${num(Math.round(kL))} more calories.`;
    P.say.push(`${late ? `You reached protein and you are ${num(Math.round(kL))} calories under your goal. ` : ""}When losing weight, the calorie goal is a limit, not something you have to reach. Carbs and fat do not need to be filled.`);
    if (fiL > 2) { P.focus = "fi"; P.room = Math.min(kL, 200); P.say.push(`If you are hungry, add fiber. You are about ${r0(fiL)} g short.`); }
    else P.say.push(`If you are hungry, a snack under ${num(Math.round(kL))} calories is fine.`);
    return fin();
  }
  if (kL < 50) { P.head = "You reached today's goals."; P.say.push("You don't need to eat more to meet today's plan. Eat if you are hungry."); return fin(); }
  P.focus = "fill"; P.need = kL; P.head = `You reached protein. ${goal === "gain" ? "To gain weight" : "To hold your weight steady"}, eat about ${num(Math.round(kL))} more calories today.`;
  P.say.push(md === "macro" ? "Pick foods that fill what is left of your calories, carbs, and fat." : "Pick foods that fill what is left of your calories.");
  return fin();
}
function sugList(P, T, g, md) {
  if (!P.focus) return [];
  const cal = md !== "protein" && !!g.kcal, room = cal ? (P.room ?? (g.kcal - T.k)) : Infinity, pL = (g.p || 0) - T.p, G = calc(), fiL = (G?.fiber || 0) - T.fi;
  const cL = md === "macro" && g.c ? g.c - T.c : null, fL = md === "macro" && g.f ? g.f - T.f : null, hid = F().sgHide || [];
  const tol = cal && P.focus === "p" && P.room == null ? room * 0.1 + 20 : 0; /* v340: a little over the estimate is labelled, not hidden */
  const out = [];
  Object.values(F().use).filter((u) => u.n > 0 && u.it && !hid.includes(u.it.name)).forEach((u) => {
    const it = u.it; let best = null;
    /* v307: skip a food when a number this suggestion depends on is unknown */
    const need = P.focus === "fill" ? ["k", ...(cL !== null ? ["c", "f"] : [])] : [P.focus === "p" ? "p" : "fi", ...(cal ? ["k"] : [])];
    if (need.some((k) => it[k] == null)) return;
    STEPS.forEach((x) => {
      if (P.near && (x > 1 || (it.k || 0) * x > 250)) return; /* top-ups stay small */
      const k = (it.k || 0) * x, pp = (it.p || 0) * x, fi = (it.fi || 0) * x, c = (it.c || 0) * x, f = (it.f || 0) * x; let sc;
      if (P.focus === "fill") { const need = P.need; if (k > need * 1.1 + 20) return; sc = 1 - Math.abs(need - k) / need; if (cL !== null) sc -= Math.max(0, c - Math.max(0, cL)) / (g.c || 1) + Math.max(0, f - Math.max(0, fL)) / (g.f || 1); }
      else { if (k > room + tol) return; if (P.focus === "p") { if (it.k != null && pp * 4 < k * 0.2) return; sc = Math.min(pp, pL) / pL - 0.5 * k / Math.max(room === Infinity ? 600 : room, 300); } else { if (fi < 1) return; sc = Math.min(fi, fiL) / Math.max(fiL, 1) - 0.3 * k / Math.max(room === Infinity ? 600 : room, 100); } }
      if (!best || sc > best.sc + 1e-9) best = { it, x, sc };
    });
    if (best && best.sc > 0.05) out.push(best);
  });
  return out.sort((a, b) => b.sc - a.sc).slice(0, 3);
}
const nearP = (g) => Math.max(10, (g.p || 0) * 0.1);
/* v340: meals the person has already logged: two or more different foods entered within an hour of the first, on the day they were eaten,
   250 calories or more together. Amounts are the ones they logged. Entries added later for another day say nothing about what was one meal, so they are left out. */
function pastMeals() {
  const L = F().log.filter((e) => e.at && new Date(e.at).toLocaleDateString("en-CA") === e.d).sort((a, b) => a.at - b.at), hid = F().sgHide || [], G = [], by = {};
  for (const e of L) { const c = G[G.length - 1]; if (c && c.d === e.d && e.at - c.at < 36e5) c.L.push(e); else G.push({ d: e.d, at: e.at, L: [e] }); }
  for (const c of G) {
    const names = [...new Set(c.L.map((e) => e.name))].sort(); if (names.length < 2 || c.L.length > 8) continue;
    const key = "meal:" + JSON.stringify(names), s = tot(c.L), m = (k) => s.miss[k] ? null : s[k]; if (s.miss.k || s.k < 250 || hid.includes(key) || names.some((n) => hid.includes(n))) continue;
    const o = by[key] ||= { key, n: 0 }; o.n++; Object.assign(o, { L: c.L, k: s.k, p: m("p"), c: m("c"), f: m("f"), at: c.at });
  }
  return Object.values(by);
}
/* What to show first when a meal is wanted: past meals, or if there are none, single foods at one serving, named as parts of a meal. */
function mealList(T, g, md) {
  const cal = md !== "protein" && !!g.kcal, room = cal ? g.kcal - T.k : 0, pL = Math.max((g.p || 0) - T.p, 1), want = cal ? Math.min(room, 500) : 500, hid = F().sgHide || [];
  const sc = (k, p, n) => Math.min(k, want) / want - (cal ? Math.max(0, k - room) / room : 0) + 0.3 * Math.min(p || 0, pL) / pL + 0.1 * Math.min(n, 3);
  const fits = (k) => !cal || k <= room + Math.max(250, room / 2); /* modestly over is shown and labelled; far over is left out */
  const M = pastMeals().filter((o) => fits(o.k)).map((o) => ({ ...o, sc: sc(o.k, o.p, o.n) })).sort((a, b) => b.sc - a.sc || b.at - a.at).slice(0, 2); if (M.length) return { M, B: [] };
  const B = Object.values(F().use).filter((u) => u.n > 0 && u.it && u.it.k != null && u.it.p != null && u.it.k >= 80 && fits(u.it.k) && !hid.includes(u.it.name)).map((u) => ({ it: u.it, x: 1, sc: sc(u.it.k, u.it.p, u.n) })).sort((a, b) => b.sc - a.sc).slice(0, 3); return { M, B };
}
function addMeal(o) {
  const U = o.L.map((e) => { const n = e.n || 1, u = F().use[e.name]?.it, per = (v, f) => v == null ? null : f(v / n), same = u && u.por === e.por && u.k != null && Math.abs(u.k * n - e.k) <= 1;
    return add(same ? u : { name: e.name, por: e.por, k: per(e.k, kN), p: per(e.p, gN), c: per(e.c, gN), f: per(e.f, gN), fi: per(e.fi, gN), src: e.src }, n, e); });
  toast(`Added ${U.length} foods as you logged them before.`, () => { U.reverse().forEach((f) => f()); H.render(); });
}
let sgM = [], sgB = [];
function mealBox(T, g, md, line) {
  const { M, B } = mealList(T, g, md); sgM = M; sgB = B; const cal = md !== "protein" && !!g.kcal, room = g.kcal - T.k, over = (k) => cal && k > room + 0.5 ? ` About ${num(Math.round(k - room))} calories over today's estimate.` : "";
  const nT = (e) => { const n = e.n || 1, d = amtD(e, n); return `${n === 1 ? e.por : `${+n.toFixed(2)} × ${e.por}`}${n !== 1 && d ? `, ${d}` : ""}`; };
  return `<h3 class="fd-h3">If you want a meal</h3>${M.length ? `<p class="muted sm"><b>Possible past combinations.</b> You logged these foods within an hour of each other, so they may have been one meal. That is a guess, not a meal you saved. Amounts are the ones you logged. The app does not know what you have today.</p>${M.map((o, i) => `<div class="fd-sgr"><div><b>${esc([...new Set(o.L.map((e) => e.name))].join(" + "))}</b><ul class="fd-ml sm">${o.L.map((e) => `<li>${esc(e.name)}: ${esc(nT(e))}</li>`).join("")}</ul><p class="muted sm">Together: ${line(o, 1)}.${over(o.k)}</p></div><div class="fd-sgb"><button type="button" class="btn ghost sm" data-fdml="${i}">Add these foods</button><button type="button" class="btn ghost sm" data-fdmlh="${i}">Never suggest this combination</button></div></div>`).join("")}`
    : B.length ? `<p class="muted sm"><b>Meal-building options.</b> Each one is part of a meal, not a whole meal. Put together what sounds good. The app does not know what you have today.</p>${B.map((o, i) => `<div class="fd-sgr"><div><b>${esc(o.it.name)}</b><p class="sm">${esc(amtW(o.x))}: ${esc(o.it.por)}</p><p class="muted sm">That amount: ${line(o.it, o.x)}.${over(o.it.k * o.x)}</p></div><div class="fd-sgb"><button type="button" class="btn ghost sm" data-fdbl="${i}">Add this amount</button><button type="button" class="btn ghost sm" data-fdblh="${i}">Never suggest this</button></div></div>`).join("")}`
    : `<p class="muted sm">After you log foods that go together, they may show up here as possible past combinations.</p>`}`;
}
function sugCard(T, g, md) {
  if (dOff !== 0 || !sugOn()) { sgL = []; return ""; }
  const P = nextPlan(T, g, md); sgL = sugList(P, T, g, md);
  if (!P.head) return "";
  const gx = (v, x, u) => v == null ? `${u} unknown` : `${r0(v * x)} g ${u}`, line = (it, x) => [gx(it.p, x, "protein"), md !== "protein" ? (it.k == null ? "calories unknown" : `${num(Math.round(it.k * x))} cal`) : "", md === "macro" ? gx(it.c, x, "carbs") : "", md === "macro" ? gx(it.f, x, "fat") : "", P.focus === "fi" ? gx(it.fi, x, "fiber") : ""].filter(Boolean).join(", ");
  return `<section class="fd-card fd-sg"><h2 class="fd-h2">What to do next</h2><p><b>${esc(P.head)}</b></p>${P.say.map((t) => `<p class="sm">${esc(t)}</p>`).join("")}${P.focus ? `<p class="sm"><b>General ideas:</b> ${esc(GEN[P.near ? "fill" : P.focus])}</p><p class="muted sm">These are general food types with no amounts. Pick only ones you can eat, and check the label for serving size.</p>` : ""}${P.near ? mealBox(T, g, md, line) : ""}${sgL.length ? `<h3 class="fd-h3">${P.near ? "Just a top-up" : "From foods you have logged before"}</h3><p class="muted sm">The amount is worked out for you. The app does not know what is in your kitchen or what you can eat today. Skip any that do not fit. Each one is a separate choice, not one meal.</p>${sgL.map((o, i) => { const d = amtD(o.it, o.x); return `<div class="fd-sgr"><div><b>${esc(o.it.name)}</b><p class="sm">Eat: <b>${esc(amtW(o.x))}</b>${d ? ` (${esc(d)})` : ""}</p><p class="muted sm">That amount: ${line(o.it, o.x)}.${md !== "protein" && g.kcal && o.it.k != null && o.it.k * o.x > g.kcal - T.k + 0.5 ? ` About ${num(Math.round(o.it.k * o.x - (g.kcal - T.k)))} calories over today's estimate.` : ""}</p></div><div class="fd-sgb"><button type="button" class="btn ghost sm" data-fdsg="${i}">Add this amount</button><button type="button" class="btn ghost sm" data-fdsgh="${i}">Never suggest this</button></div></div>`; }).join("")}` : P.focus && !P.near ? `<p class="muted sm">${Object.keys(F().use).length ? "None of the foods you have logged before fit this well yet." : "After you log a few foods, ideas from your own foods, with amounts worked out for you, will show up here."}</p>` : ""}<p class="muted fine">To hide this card, <button type="button" class="linkish" data-fdsgoff>turn it off</button>. To turn it back on later, tap Change what I track at the bottom of this screen.</p>${NOTMED}</section>`;
}
function usual() { return Object.values(F().use).filter((u) => u.n > 0 && u.it).sort((x, y) => y.n - x.n || y.last - x.last).slice(0, 6).map((u) => u.it); }
function saveMy(it) { const my = F().my, j = my.findIndex((x) => (it.bc && x.bc === it.bc) || x.name === it.name); if (j >= 0) my.splice(j, 1); my.unshift(it); if (my.length > 200) my.length = 200; save(); }

/* ---------- pieces ---------- */
const topBar = (lbl) => `<div class="dy-top"><button type="button" class="btn ghost sm" data-fdback hidden>← ${esc(lbl)}</button></div>`;
const NOTMED = `<p class="fd-nm sm"><b>Not medical advice.</b> General standards for adults, adjusted with what you told the app. Check with your doctor or a registered dietitian before changing how you eat.</p>`;
function bar(label, v, goal, unit, range, miss) {
  const pct = goal ? Math.min(100, (v / goal) * 100) : 0;
  return `<div class="fd-bar"><div class="fd-bl"><b>${esc(label)}</b><span><b>${num(v)}</b> of ${num(goal)} ${unit}</span></div><div class="fd-tr" role="img" aria-label="${esc(label)}: ${num(v)} of ${num(goal)} ${unit}"><i style="width:${pct.toFixed(1)}%"></i></div>${goal ? `<p class="fd-left sm">${v < goal ? `<b>${num(Math.round(goal - v))}${unit ? " " + unit : " cal"}</b> left` : v === goal ? "Goal reached" : `<b>${num(Math.round(v - goal))}${unit ? " " + unit : " cal"}</b> ${!unit && cset().has("preg") ? "past the starting number" : "over the goal"}`}</p>` : ""}${range ? `<p class="muted fine">${esc(range)}</p>` : ""}${miss ? `<p class="muted fine">Some foods today don't list ${esc(label.toLowerCase())}, so the real total is probably higher than this.</p>` : ""}</div>`;
}
function amt(it) { const md = mode(), g = (v, u) => v == null ? `${u} unknown` : `${r0(v)} g ${u}`, bits = [g(it.p, "protein")]; if (md !== "protein") bits.unshift(it.k == null ? "calories unknown" : `${num(it.k)} cal`); if (md === "macro") bits.push(g(it.c, "carbs"), g(it.f, "fat")); return bits.join(" · "); }
const foodBtn = (it, i, tag) => `<li><button type="button" class="nd" data-fdpick="${tag}:${i}"><span class="nd-t">${esc(it.name)}</span><span class="nd-s">${esc(it.por)} · ${esc(amt(it))}</span></button></li>`;

/* ---------- views ---------- */
function view() {
  let b;
  if (pick) b = vPick();
  else if (sub === "intro" || !F().prof && sub === "home") b = vIntro();
  else if (sub === "setup") b = vSetup();
  else if (sub === "guide") b = vGuide();
  else if (sub === "find") b = vFind();
  else if (sub === "label") b = vLabel();
  else if (sub === "scan") b = vScan();
  else if (sub === "wt") b = vWt();
  else b = vHome();
  return `<section class="fx-day fd">${b}</section>`;
}
const backLbl = () => from === "brief" ? "Today" : from === "hx" ? "History" : "Health";

function vIntro() {
  return `${topBar(backLbl())}<p class="eyebrow">Health</p><h1>Food</h1>
    <p class="lead">Track what you eat, as much or as little as you want. Pick a way to start. You can change it any time.</p>
    <div class="dc-ans">${MODES.map(([k, t, d], i) => `<button type="button" class="btn ${i ? "ghost" : "primary"} lg fd-mode" data-fdmode="${k}"><b>${esc(t)}</b><span>${esc(d)}</span></button>`).join("")}</div>
    <p class="muted sm">Scan barcodes, pick from ${FOODS.length} everyday foods, search restaurant and brand foods online, or type numbers from a label. It stays on this phone. No streaks, no red numbers.</p>${NOTMED}
    <p class="muted sm">Just need a list for the store? <button type="button" class="linkish" data-shop-open>Open the shopping list</button>. It doesn't track food.</p>`;
}

function vSetup() {
  const p = sd || (sd = { ...(F().prof || { sex: "", act: "sit", goal: "keep", cond: [] }), cond: [...(F().prof?.cond || [])], mode: F().mode || "protein", wtOn: F().wtOn !== false, ask: F().ask ?? !(F().prof?.cond || []).includes("ed") });
  const ft = p.ht ? Math.floor(p.ht / 12) : "", inch = p.ht ? r0(p.ht % 12) : "";
  const rad = (k, L, cur) => `<div class="chips" role="radiogroup">${L.map(([v, l]) => `<button type="button" role="radio" aria-checked="${cur === v}" data-fdr="${k}" data-v="${v}">${esc(l)}</button>`).join("")}</div>`;
  const ed = p.cond.includes("ed"), noLose = p.cond.includes("preg") || ed;
  const actD = (ACTS.find((x) => x[0] === p.act) || ACTS[0])[2];
  return `${topBar(F().prof ? "Food" : "Back")}<p class="eyebrow">Food · setup</p><h1>About you</h1>
    <p class="muted">Used only to estimate your numbers, on this phone. Skip what you'd rather not say; the estimates just get rougher.</p>
    <h2 class="fd-h2">What to track</h2>${rad("mode", MODES.map(([k, t]) => [k, t]), p.mode)}
    ${ed ? `<p class="muted sm">With an eating disorder history, the app keeps to protein only and hides calories and weight numbers. A dietitian who knows your history can tell you more.</p>` : p.age > 0 && p.age < 18 ? `<p class="muted sm">Under 18, the app keeps to protein only and hides calories and weight numbers. A doctor or dietitian can tell you more.</p>` : ""}
    <h2 class="fd-h2">Body</h2>
    <div class="fd-grid">
      <label class="fld"><span>Height, feet</span><input id="fd-ft" type="number" inputmode="numeric" min="3" max="8" value="${ft}"></label>
      <label class="fld"><span>Inches</span><input id="fd-in" type="number" inputmode="numeric" min="0" max="11" value="${inch}"></label>
      <label class="fld"><span>Weight, lb</span><input id="fd-wt" type="number" inputmode="decimal" min="60" max="800" value="${esc(p.wt || "")}"></label>
      <label class="fld"><span>Age</span><input id="fd-age" type="number" inputmode="numeric" min="10" max="110" value="${esc(p.age || "")}"></label>
      <label class="fld fd-wide"><span>Waist, inches <em>(optional)</em></span><input id="fd-waist" type="number" inputmode="decimal" min="20" max="80" value="${esc(p.waist || "")}" placeholder="Around your belly, just above the hip bones"></label>
    </div>
    <h2 class="fd-h2">Body type for the formula</h2><p class="muted sm">The calorie formula differs by sex. Pick "not sure" to use the middle.</p>${rad("sex", [["m", "Male"], ["f", "Female"], ["", "Not sure or skip"]], p.sex || "")}
    <h2 class="fd-h2">How active, most days</h2>${rad("act", ACTS.map(([k, t]) => [k, t]), p.act || "sit")}<p class="muted sm" id="fd-actd">${esc(actD)}</p>
    ${ed ? "" : `<h2 class="fd-h2">Goal</h2>${rad("goal", GOALS.filter(([k]) => !(k === "lose" && noLose)), noLose && p.goal === "lose" ? "keep" : p.goal || "keep")}${noLose ? `<p class="muted sm">Weight loss is left out ${p.cond.includes("preg") ? "during pregnancy or breastfeeding; ask your OB or midwife about your needs" : ""}.</p>` : ""}`}
    <h2 class="fd-h2">Anything that changes the advice?</h2><p class="muted sm">Tap any that fit.</p>
    <div class="chips">${CONDS.map(([k, l]) => `<button type="button" aria-pressed="${p.cond.includes(k)}" data-fdc="${k}">${esc(l)}</button>`).join("")}</div>
    ${ed ? "" : `<label class="fd-chk"><input type="checkbox" id="fd-wton"${p.wtOn ? " checked" : ""}> Once a week, offer the Weight log in the daily health check</label>`}
    <label class="fd-chk"><input type="checkbox" id="fd-ask"${p.ask ? " checked" : ""}> After I check off a meal on my List, ask if I want to log the food</label>
    <label class="fd-chk"><input type="checkbox" id="fd-sug"${(p.sug ?? sugOn()) ? " checked" : ""}> On the Food screen, show a What to do next card, with foods I have logged before and how much of each to eat</label>
    <div class="dc-nav"><button type="button" class="btn primary lg" data-fdsave>See my numbers</button></div>${NOTMED}`;
}

function vGuide() {
  const G = calc(), f = F(), md = mode(), g = goals();
  if (!G) return `${topBar("Food")}<p class="eyebrow">Food</p><h1>Your numbers</h1><p class="muted">Add your height, weight, and age to get estimates.</p><div class="dc-nav"><button type="button" class="btn primary lg" data-fdgo="setup">Set up</button></div>${NOTMED}`;
  const N = [], c = G.c;
  if (!G.adult) N.push(`These standards are for adults. For anyone under 18, growth changes everything; ask a pediatrician or dietitian. Protein only is shown.`);
  if (c.has("chair")) N.push(`Wheelchair users usually burn fewer calories than standard tables assume, so the estimate may run high. If you are active in your chair, pick the activity level that matches. Watch your weight trend and adjust.`);
  if (c.has("walk")) N.push(`Limited walking lowers daily burn too. Seated strength work helps protect muscle; see the Exercise tab.`);
  if (c.has("ms")) N.push(`There's no proven MS diet. General healthy eating, lean protein, fruit and vegetables, and fiber are what MS groups recommend. ${a("ms")}, ${a("ms2")}.`);
  if (c.has("kid")) N.push(`<b>Kidney disease:</b> protein needs depend on your stage and treatment, and too much can strain the kidneys. The app shows the general adult amount and won't raise it. Ask your doctor or a kidney dietitian for your number. ${a("ckd")}.`);
  if (c.has("dia")) N.push(`<b>Diabetes:</b> carbs move blood sugar the most. Spreading them evenly through the day usually helps. Your care team can set your carb target.`);
  if (c.has("glp")) N.push(`<b>GLP-1 medicine:</b> appetite can drop so far it's easy to undereat. Experts put protein first so weight lost is mostly fat, not muscle, and pair it with strength work. Many people aim for 80 to 120 g a day. ${a("glp")}.`);
  if (c.has("preg")) N.push(`<b>Pregnancy or breastfeeding:</b> calorie and protein needs go up. Your OB, midwife, or dietitian should set them. Weight-loss targets are off.`);
  if (c.has("ed")) N.push(`<b>Eating disorder history:</b> calories, BMI, and weight numbers are hidden. Protein only. If tracking starts to feel bad, stop; that matters more than any number.`);
  const whyP = { rda: `The general adult amount is 0.8 g per kg of body weight a day. ${a("rda")}.`, older: `At 65 and up, experts suggest 1.0 to 1.2 g per kg to protect muscle. ${a("protage")}.`, olderill: `At 65+ with a chronic illness, experts suggest 1.2 to 1.5 g per kg. ${a("espen")}.`, glp: `While losing weight on a GLP-1, a consensus statement suggests 1.2 to 1.5 g per kg. ${a("glpc")}.`, kid: `General adult amount, not raised because of kidney disease. ${a("ckd")}.` }[G.why];
  const kcalL = noCal() || !G.adult ? "" : `<section class="fd-card"><h2>Calories</h2>
      <p>About <b>${num(G.keep)}</b> a day to hold steady.${G.goal === "lose" ? ` To lose about 1 lb a week: <b>${num(G.kcal)}</b>.` : G.goal === "gain" ? ` To gain slowly: about <b>${num(G.kcal)}</b>.` : ""}</p>
      ${G.goal === "lose" ? `<p class="muted sm">Cutting about 500 a day loses roughly 1 lb a week; 1 to 2 lb a week is the usual safe pace. ${a("nhlbi")}. ${G.floored ? `Your estimate hit the floor: eating under ${num(G.floor)} a day isn't advised without a doctor's supervision${c.has("glp") ? "; the GLP-1 consensus puts the minimum at 1,000 to 1,200" : ""}. ${a("medl")}, ${a("niddk")}.` : `Eating under ${num(G.floor)} a day isn't advised without medical supervision. ${a("medl")}.`}</p>` : ""}
      ${G.goal === "gain" ? `<p class="muted sm">A rough starting point. Weigh in weekly and adjust.</p>` : ""}
      <p class="muted fine">Estimated with the Mifflin-St Jeor formula (×${G.af} for ${(ACTS.find((x) => x[0] === G.actK) || ACTS[0])[1].toLowerCase()}), the one dietitians' groups recommend. It lands within about 10% for most people, so treat it as a starting guess. ${a("msj")}.</p></section>`;
  const bodyL = noCal() ? "" : `<section class="fd-card"><h2>Body</h2>
      <p>BMI <b>${G.bmi.toFixed(1)}</b>, in the CDC's "${esc(G.cat)}" range. ${a("bmi")}.</p>
      <p class="muted sm">BMI is a rough screen. It can't tell muscle from fat and can mislead for athletes, older adults, and some bodies. ${a("bmi2")}.</p>
      ${G.p.waist ? `<p>Waist <b>${esc(G.p.waist)} in</b>. ${((w, sx) => sx ? (w > (sx === "f" ? 35 : 40) ? `That's above the ${sx === "f" ? 35 : 40} in mark where health risks start to climb.` : `Under the ${sx === "f" ? 35 : 40} in risk mark.`) : w > 40 ? "That's above both risk marks (35 in for women, 40 in for men) where health risks start to climb." : w > 35 ? "That's between the risk marks (35 in for women, 40 in for men) where health risks start to climb." : "Under both risk marks (35 in for women, 40 in for men).")(G.p.waist, G.p.sex)} ${a("waist")}.</p>` : ""}</section>`;
  const macroL = md === "macro" && !noCal() ? `<section class="fd-card"><h2>Carbs and fat</h2><p>Carbs <b>${esc(G.cLo)} to ${esc(G.cHi)} g</b> (45 to 65% of calories). Fat <b>${esc(G.fLo)} to ${esc(G.fHi)} g</b> (20 to 35%). Protein can be 10 to 35%. ${a("amdr")}.</p></section>` : "";
  return `${topBar("Food")}<p class="eyebrow">Food</p><h1>Your numbers</h1>
    <p class="muted">Estimates from accepted standards, adjusted with your answers.</p>
    <section class="fd-card"><h2>Protein</h2><p><b>${G.pLo === G.pHi ? G.pLo : `${esc(G.pLo)} to ${esc(G.pHi)}`} g a day.</b> ${whyP}</p>
      ${G.refUsed ? `<p class="muted sm">For higher BMIs this counts the weight at BMI 30 for your height plus part of the weight above it (${r0(G.ref / 0.45359237)} lb in all), so the target rises with your weight but is not inflated by body fat.</p>` : ""}
      <p class="muted sm">Spread it out: a palm-sized portion of meat, fish, eggs, dairy, tofu, or beans at each meal gets most people there.</p></section>
    ${kcalL}${macroL}
    <section class="fd-card"><h2>Fiber</h2><p>About <b>${esc(G.fiber)} g</b> a day (14 g per 1,000 calories). ${a("fiber")}.</p></section>
    ${bodyL}
    ${N.length ? `<section class="fd-card"><h2>Because of what you told me</h2><ul class="fd-ul">${N.map((x) => `<li>${x}</li>`).join("")}</ul></section>` : ""}
    <section class="fd-card"><h2>Targets in use</h2><p class="muted sm">Numbers you type in replace the estimates. Leave a box blank to use the estimate.</p>
      <div class="fd-grid">
        <label class="fld"><span>Protein, g</span><input id="fd-gp" type="number" inputmode="numeric" min="0" max="400" value="${esc(f.goals?.p || "")}" placeholder="${esc(G.sug.p)}"></label>
        ${md !== "protein" ? `<label class="fld"><span>Calories</span><input id="fd-gk" type="number" inputmode="numeric" min="0" max="8000" value="${esc(f.goals?.kcal || "")}" placeholder="${esc(G.sug.kcal)}"></label>` : ""}
        ${md === "macro" ? `<label class="fld"><span>Carbs, g</span><input id="fd-gc" type="number" inputmode="numeric" min="0" max="900" value="${esc(f.goals?.c || "")}" placeholder="${esc(G.sug.c)}"></label><label class="fld"><span>Fat, g</span><input id="fd-gf" type="number" inputmode="numeric" min="0" max="400" value="${esc(f.goals?.f || "")}" placeholder="${esc(G.sug.f)}"></label>` : ""}
      </div>
      ${tgtNotes(G, true)}
      <div class="dc-nav"><button type="button" class="btn primary lg" data-fdgsave>Save and start logging</button><button type="button" class="btn ghost lg" data-fdgo="setup">Change my answers</button></div></section>
    ${NOTMED}
    <details class="fold fd-src"><summary><b>Sources</b><span class="muted sm">Standards and studies used</span></summary><ul class="fd-ul sm">${Object.keys(SRC).filter((k) => k !== "usda" && k !== "off" && !(noCal() && /^(bmi|bmi2|waist|nhlbi|niddk|medl|msj|amdr)$/.test(k))).map((k) => `<li>${a(k)}</li>`).join("")}</ul></details>`;
}

/* v309: gentle notes about typed-in targets and pregnancy. No new numbers. */
function tgtNotes(G, src) {
  const f = F(), o = f.goals || {}, c = G.c, out = [];
  if (mode() !== "protein" && +o.kcal && +o.kcal < G.floor) out.push(`Your calorie target is under ${num(G.floor)} a day. That is usually only done with a doctor watching.${src ? ` ${a("niddk")}.` : ""}`);
  if (c.has("kid") && +o.p && +o.p > G.pHi) out.push(`With kidney disease, check this protein target with your kidney doctor or dietitian.${src ? ` ${a("ckd")}.` : ""}`);
  if (c.has("preg") && !src) out.push("During pregnancy or breastfeeding, needs go up. These numbers are a starting point. Your care team can set yours.");
  return out.map((t) => `<p class="fd-note sm">${t}</p>`).join("");
}
function vHome() {
  const f = F(), md = mode(), g = goals(), L = dayLog(dayIso()), T = tot(L), U = usual();
  const dl = dOff === 0 ? "Today" : dOff === -1 ? "Yesterday" : new Date(dayIso() + "T12:00").toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" });
  const G = calc();
  const pR = G && G.pLo !== G.pHi ? `Suggested range ${esc(G.pLo)} to ${esc(G.pHi)} g` : "";
  return `${topBar(backLbl())}<p class="eyebrow">Health</p><h1>Food</h1>
    <div class="fd-day"><button type="button" class="btn ghost sm" data-fdday="-1" aria-label="Day before"${dOff <= -6 ? " disabled" : ""}>‹</button><b>${esc(dl)}</b><button type="button" class="btn ghost sm" data-fdday="1" aria-label="Day after"${dOff >= 0 ? " disabled" : ""}>›</button></div>
    ${dOff === 0 && H.mealCard ? H.mealCard() : ""}
    <section class="fd-card fd-tot">
      ${bar("Protein", T.p, g.p, "g", pR, T.miss.p)}
      ${md !== "protein" ? bar("Calories", T.k, g.kcal, "", "", T.miss.k) : ""}
      ${md === "macro" ? bar("Carbs", T.c, g.c, "g", "", T.miss.c) + bar("Fat", T.f, g.f, "g", "", T.miss.f) : ""}
      ${G ? tgtNotes(G, false) : ""}
      ${L.length ? `<p class="muted fine">Fiber so far: ${r0(T.fi)} g${G ? ` of about ${esc(G.fiber)}` : ""}.${T.miss.fi ? " Some foods don't list fiber." : ""}</p>` : ""}
    </section>
    ${sugCard(T, g, md)}
    <div class="fd-add"><button type="button" class="btn primary" data-fdgo="scan">Scan a barcode</button><button type="button" class="btn ghost" data-fdgo="find">Find a food</button><button type="button" class="btn ghost" data-fdgo="label">From a label</button><button type="button" class="btn ghost" data-shop-open>Shopping list</button></div>
    ${U.length ? `<h2 class="fd-h2">Your usual</h2><p class="muted sm">One tap adds one serving.</p><div class="chips fd-us">${U.map((it, i) => `<button type="button" data-fdus="${i}">${esc(it.name)}</button>`).join("")}</div>` : ""}
    <h2 class="fd-h2">${esc(dl)}'s food</h2>
    ${L.length ? `<ul class="fd-log">${L.map((e) => `<li><div><b>${esc(e.name)}</b><span class="muted sm">${e.n !== 1 ? `${esc(e.n)} × ` : ""}${esc(e.por || "")} · ${esc(amt(e))}</span></div><button type="button" class="btn ghost sm" data-fddel="${esc(e.at)}" aria-label="Remove ${esc(e.name)}">Remove</button></li>`).join("")}</ul>` : `<p class="muted sm">Nothing logged ${dOff === 0 ? "yet today" : "that day"}. Anything counts; a rough guess beats nothing.</p>`}
    ${noCal() ? "" : wtCard()}
    <div class="dc-nav"><button type="button" class="btn ghost lg" data-fdgo="guide">Your numbers and why</button><button type="button" class="btn ghost lg" data-fdgo="setup">Change what I track</button><button type="button" class="btn ghost lg" data-stim>Caffeine and stimulants</button></div>
    <p class="muted fine">Built-in foods: ${a("usda")}. Barcodes and online search: ${a("off")}, a free shared database, so check the numbers against the label. Online search also uses ${a("usda")}.</p>${NOTMED}`;
}

function wtCard() {
  const W = F().wt, last = W[W.length - 1], tr = trend();
  return `<section class="fd-card fd-wtc"><div class="hb-row fd-wtr"><div><b>Weight log</b><p class="muted sm">${last ? `Last: ${esc(last.lb)} lb, ${esc(rel(last.d))}.${tr ? " " + esc(tr.txt) : ""}` : "Log it as often as you like. Same scale, same time of day works best."}</p></div><button type="button" class="btn ghost" data-fdgo="wt" aria-label="Open Weight log">Open</button></div></section>`;
}
const rel = (d) => { const n = Math.round((new Date(today() + "T12:00") - new Date(d + "T12:00")) / 864e5); return n === 0 ? "today" : n === 1 ? "yesterday" : `${n} days ago`; };
function trend() { // lb per week over the last 5 weeks, by least squares
  const W = F().wt.filter((w) => w.d >= isoOff(-35)); if (W.length < 3) return null;
  const t0 = new Date(W[0].d + "T12:00").getTime(), X = W.map((w) => (new Date(w.d + "T12:00").getTime() - t0) / 6048e5), Y = W.map((w) => +w.lb);
  if (X[X.length - 1] < 2) return null;
  const n = X.length, mx = X.reduce((s, x) => s + x, 0) / n, my = Y.reduce((s, y) => s + y, 0) / n;
  const sl = X.reduce((s, x, i) => s + (x - mx) * (Y[i] - my), 0) / X.reduce((s, x) => s + (x - mx) ** 2, 0);
  const v = Math.abs(sl) < 0.25 ? "about steady" : `${sl < 0 ? "down" : "up"} about ${Math.abs(sl).toFixed(1)} lb a week`;
  return { sl, txt: `Trend: ${v}.`, fast: sl < -2 && X[X.length - 1] >= 3 };
}
function chart() {
  const W = F().wt.slice(-16); if (W.length < 2) return "";
  const w = 320, h = 120, ys = W.map((x) => +x.lb), lo = Math.min(...ys) - 2, hi = Math.max(...ys) + 2;
  const t0 = new Date(W[0].d + "T12:00").getTime(), t1 = new Date(W[W.length - 1].d + "T12:00").getTime() || t0 + 1;
  const px = (d) => 12 + ((new Date(d + "T12:00").getTime() - t0) / Math.max(1, t1 - t0)) * (w - 24), py = (v) => 10 + (1 - (v - lo) / (hi - lo)) * (h - 28);
  // smoothed line: running average of up to 3 weigh-ins
  const sm = W.map((x, i) => { const s = W.slice(Math.max(0, i - 2), i + 1); return [px(x.d), py(s.reduce((a2, b) => a2 + +b.lb, 0) / s.length)]; });
  return `<svg class="fd-ch" viewBox="0 0 ${w} ${h}" role="img" aria-label="Weight from ${esc(W[0].lb)} to ${esc(W[W.length - 1].lb)} lb">
    <polyline fill="none" stroke="var(--acc)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" points="${sm.map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" ")}"/>
    <text x="${(px(W[0].d) + 8).toFixed(1)}" y="${(py(+W[0].lb) - 6).toFixed(1)}" class="fd-cht">${esc(W[0].lb)}</text><text x="${(px(W[W.length - 1].d) - 8).toFixed(1)}" y="${Math.min(h - 18, py(+W[W.length - 1].lb) + 16).toFixed(1)}" text-anchor="end" class="fd-cht">${esc(W[W.length - 1].lb)}</text>
    ${W.map((x) => `<circle cx="${px(x.d).toFixed(1)}" cy="${py(+x.lb).toFixed(1)}" r="3.5" fill="var(--mu)"/>`).join("")}
    <text x="12" y="${h - 4}" class="fd-cht">${esc(new Date(W[0].d + "T12:00").toLocaleDateString(undefined, { month: "short", day: "numeric" }))}</text>
    <text x="${w - 12}" y="${h - 4}" text-anchor="end" class="fd-cht">${esc(new Date(W[W.length - 1].d + "T12:00").toLocaleDateString(undefined, { month: "short", day: "numeric" }))}</text></svg>`;
}

function vWt() {
  const W = F().wt, last = W[W.length - 1], tr = trend(), G = calc(), mine = W.find((w) => w.d === today());
  return `${topBar({ dc: "Health check", brief: "Today", health: "Health", hx: "How you've been" }[wtFrom] || "Food")}<p class="eyebrow">Food</p><h1>Weight log</h1>
    <p class="muted">Weight bounces 2 to 4 lb day to day from water and salt. The trend over weeks is what counts.</p>
    <div class="fd-grid"><label class="fld"><span>Weight today, lb</span><input id="fd-lb" type="number" inputmode="decimal" min="60" max="800" step="0.1" value="${mine ? esc(mine.lb) : ""}" placeholder="${last ? esc(last.lb) : ""}"></label>
      <label class="fld"><span>Waist, in <em>(optional)</em></span><input id="fd-wa" type="number" inputmode="decimal" min="20" max="80" step="0.5" value="${esc(mine?.waist || "")}"></label></div>
    <div class="dc-nav"><button type="button" class="btn primary lg" data-fdwsave>${mine ? "Update today's" : "Save"}</button></div>
    ${W.length >= 2 ? `<section class="fd-card"><h2>Your trend</h2>${chart()}<p>${tr ? esc(tr.txt) : "A few more weigh-ins over a couple of weeks and a trend shows here."}</p>
      ${tr && tr.fast ? `<p class="fd-note sm">That's faster than the 1 to 2 lb a week usually advised. Mention it to your doctor${G?.c.has("glp") ? ", especially on a GLP-1, and keep protein up" : ""}. ${a("nhlbi")}.</p>` : ""}</section>` : ""}
    ${W.length ? `<ul class="hx-list">${W.slice(-6).reverse().map((w) => `<li><b>${esc(new Date(w.d + "T12:00").toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" }))}</b><span>${esc(w.lb)} lb${w.waist ? ` · waist ${esc(w.waist)} in` : ""}</span></li>`).join("")}</ul>` : ""}
    <p class="muted fine">Saving updates the weight your numbers are based on.</p>${NOTMED}`;
}

function vFind() {
  const s = q.trim().toLowerCase(), my = F().my;
  const words = s.split(/\s+/).filter(Boolean), hit = (it) => words.every((w) => it.name.toLowerCase().includes(w));
  const M = s ? my.filter(hit) : my.slice(0, 8), B = s ? FOODS.filter(hit) : [];
  return `${topBar("Food")}<p class="eyebrow">Food</p><h1>Find a food</h1>
    <label class="fld"><span>Search</span><input id="fd-q" type="search" autocomplete="off" value="${esc(q)}" placeholder="egg, chicken, yogurt…"></label>
    <div id="fd-res">${resHtml(M, B, s)}</div>
    <div id="fd-onl">${onlHtml()}</div>
    <div class="dc-nav"><button type="button" class="btn ghost lg" data-fdgo="label">Not here? Type it from the label</button></div>`;
}
function resHtml(M, B, s) {
  return `${M.length ? `<h2 class="fd-h2">${s ? "Your foods" : "Your recent foods"}</h2><ul class="hc-list fd-list">${M.slice(0, 20).map((it) => foodBtn(it, F().my.indexOf(it), "m")).join("")}</ul>` : ""}
    ${s ? (B.length ? `<h2 class="fd-h2">Everyday foods</h2><ul class="hc-list fd-list">${B.slice(0, 30).map((it) => foodBtn(it, FOODS.indexOf(it), "b")).join("")}</ul>` : M.length ? "" : `<p class="muted sm">No match in the built-in list. Search online below, try one word, or type it from the label.</p>`)
      : `<p class="muted sm">Type a word. ${FOODS.length} everyday foods with USDA values, and anything you've scanned or typed before.</p>`}`;
}

/* ---------- v217: search online (USDA FoodData Central + Open Food Facts) ---------- */
const FDC_KEY = "mk9Qbg7TktRDzJKWTMRtqBwJJQLqfhTc9N8RfCdB"; // free public api.data.gov key, rate-limited, no billing
const FDC = "https://api.nal.usda.gov/fdc/v1/";
const tc1 = (t) => t.toLowerCase().replace(/(^|[\s(/-])([a-z])/g, (m, p, c) => p + c.toUpperCase());
const tcase = (t) => t === t.toUpperCase() ? tc1(t) : t.split(",").map((x) => /[a-z]/.test(x) || !/[A-Z]{2}/.test(x) ? x : tc1(x)).join(",");
function onlHtml() {
  const s = q.trim();
  if (!onl || onl.q !== s) return s.length >= 2 ? `<div class="cta-row"><button type="button" class="btn ghost" data-fdon>Search online for “${esc(s.slice(0, 40))}”</button></div><p class="muted fine">Restaurant and brand-name foods. Only the search words are sent, to ${a("usda")} and ${a("off")}.</p>` : "";
  const web = `<p class="muted sm">Not right? <a href="https://www.google.com/search?q=${encodeURIComponent(s + " nutrition facts")}" target="_blank" rel="noopener">Search the web for its nutrition</a>, then type it from the label.</p>`;
  if (onl.st === "busy") return `<p class="fd-note" role="status">Searching online…</p>`;
  if (onl.st === "off") return `<p class="fd-note" role="status">You're offline, so online search can't run right now.</p>`;
  if (onl.st === "err") return `<p class="fd-note" role="status">Couldn't reach the food databases. Try again in a minute.</p><div class="cta-row"><button type="button" class="btn ghost" data-fdon>Try again</button></div>${web}`;
  const R = onl.items;
  return `<h2 class="fd-h2">Online</h2>${R.length ? `<ul class="hc-list fd-list">${R.map((it, i) => `<li><button type="button" class="nd" data-fdonp="${i}"><span class="nd-t">${esc(it.name)}</span><span class="nd-s">${it.fdc ? "Per 100 g (tap for a serving)" : esc(it.por)} · ${esc(amt(it))} · ${it.src === "off" ? "Open Food Facts" : "USDA"}</span></button></li>`).join("")}</ul>` : `<p class="muted sm">Nothing found online. Try fewer words, like just the restaurant and the item.</p>`}${web}`;
}
const fdcNum = (f, id) => { const n = (f.foodNutrients || []).find((x) => String(x.nutrientNumber) === id); return n ? +n.value || 0 : null; };
function fromFdc(f) {
  const br = f.dataType === "Branded", ss = br && /^(g|grm|ml|mlt)$/i.test(f.servingSizeUnit || "") ? +f.servingSize : 0, x = ss ? ss / 100 : 1;
  const k = fdcNum(f, "208"), p = fdcNum(f, "203"); if (k == null && p == null) return null;
  let name = tcase(String(f.description || "").trim()); const bn = tcase(String(f.brandName || f.brandOwner || "").trim());
  if (br && bn && !name.toLowerCase().includes(bn.toLowerCase())) name = `${bn} ${name}`;
  const hh = String(f.householdServingFullText || "").trim();
  return { name: name.slice(0, 60), por: (ss ? (hh ? `${hh} (${r0(ss)} g)` : `${r0(ss)} g`) : "100 g").slice(0, 40), k: k == null ? null : kN(k * x), p: p == null ? null : gN(p * x), c: ((v) => v == null ? null : gN(v * x))(fdcNum(f, "205")), f: ((v) => v == null ? null : gN(v * x))(fdcNum(f, "204")), fi: ((v) => v == null ? null : gN(v * x))(fdcNum(f, "291")), src: "fdc", fdc: ss ? 0 : f.fdcId };
}
/* v307: one basis per product. If the product lists per-serving numbers, every nutrient is per serving
   (converted from per-100 g only when the serving weight is known), otherwise every nutrient is per 100 g.
   A nutrient that can't be put on that basis is unknown (null), never mixed in from the other basis. */
function offItem(P, code) {
  const n = P.nutriments || {}, sq = nv(P.serving_quantity);
  const anyServ = ["energy-kcal", "energy", "proteins"].some((k) => nv(n[k + "_serving"]) != null);
  const serv = anyServ || (!!sq && ["energy-kcal", "energy", "proteins"].some((k) => nv(n[k + "_100g"]) != null));
  const per = (k) => { if (!serv) return nv(n[k + "_100g"]); const v = nv(n[k + "_serving"]); if (v != null) return v; const h = nv(n[k + "_100g"]); return h != null && sq ? h * sq / 100 : null; };
  let kcal = per("energy-kcal"); if (kcal == null) { const kj = per("energy"); if (kj != null) kcal = kj / 4.184; }
  const brand = String(P.brands || "").split(",")[0].trim(), pn = String(P.product_name || "").trim();
  const name = (pn && brand && !pn.toLowerCase().includes(brand.toLowerCase()) ? `${brand} ${pn}` : pn || brand).slice(0, 60);
  const it = { name, por: serv ? String(P.serving_size || (sq ? sq + " g" : "1 serving")).slice(0, 40) : "100 g", k: kN(kcal), p: gN(per("proteins")), c: gN(per("carbohydrates")), f: gN(per("fat")), fi: gN(per("fiber")), src: "off", ...(code || P.code ? { bc: String(code || P.code) } : {}) };
  return it;
}
function fromOff(P) { const it = offItem(P); if (!it.name || (it.k == null && it.p == null)) return null; return it; }
const fdcGet = async (u) => { for (let i = 0; i < 2; i++) { const r = await fetch(u); if (r.ok) return r.json(); if (r.status === 429) break; } throw 0; };
async function searchOnl(m) {
  const s = q.trim(); if (s.length < 2) return;
  if (navigator.onLine === false) { onl = { q: s, st: "off" }; drawOnl(m); return; }
  if (Date.now() - lastOnl < 3000) { toast("Wait a few seconds, then try the search again."); return; }
  lastOnl = Date.now(); onl = { q: s, st: "busy" }; drawOnl(m);
  const qq = encodeURIComponent(s);
  const tm = (p) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error("t")), 12000))]);
  const [u, o] = await Promise.allSettled([
    tm(fdcGet(`${FDC}foods/search?api_key=${FDC_KEY}&query=${qq}&pageSize=15&dataType=Branded,SR%20Legacy`)),
    tm(fetch(`https://world.openfoodfacts.org/cgi/search.pl?search_terms=${qq}&json=1&page_size=10&fields=code,product_name,brands,nutriments,serving_size,serving_quantity`).then((r) => { if (!r.ok) throw 0; return r.json(); })),
  ]);
  if (onl.q !== s) return;
  if (u.status === "rejected" && o.status === "rejected") { onl = { q: s, st: "err" }; drawOnl(m); return; }
  const A = u.status === "fulfilled" ? (u.value.foods || []).map(fromFdc).filter(Boolean) : [];
  const B = o.status === "fulfilled" ? (o.value.products || []).map(fromOff).filter(Boolean) : [];
  const seen = new Set(), items = [];
  for (const it of [...A.slice(0, 12), ...B.slice(0, 8)]) { const k = it.name.toLowerCase() + "|" + it.k; if (!seen.has(k)) { seen.add(k); items.push(it); } }
  onl = { q: s, st: "ok", items }; drawOnl(m);
}
function drawOnl(m) { const d = $("#fd-onl", m); if (!d) return; d.innerHTML = onlHtml(); bindOnl(m); }
function bindOnl(m) {
  $$("[data-fdon]", m).forEach((b) => b.onclick = () => searchOnl(m));
  $$("[data-fdonp]", m).forEach((b) => b.onclick = async () => {
    const it0 = onl?.items?.[+b.dataset.fdonp]; if (!it0) return;
    let it = { ...it0 };
    if (it.fdc) { // per 100 g: try to get a real portion (1 sandwich, 1 cup...)
      b.disabled = true;
      try {
        const r = await fetch(`${FDC}food/${it.fdc}?api_key=${FDC_KEY}`); const j = await r.json();
        const P = (j.foodPortions || []).find((x) => +x.gramWeight > 0);
        if (P) { const g = +P.gramWeight, x = g / 100, lab = String(P.portionDescription && !/^quantity not/i.test(P.portionDescription) ? P.portionDescription : `${P.amount || 1} ${P.modifier || (P.measureUnit && P.measureUnit.name !== "undetermined" ? P.measureUnit.name : "serving")}`).trim();
          it = { ...it, por: `${lab} (${r0(g)} g)`.slice(0, 40), k: r0(it.k * x), p: +(it.p * x).toFixed(1), c: +(it.c * x).toFixed(1), f: +(it.f * x).toFixed(1), fi: +(it.fi * x).toFixed(1) }; }
      } catch (_) {}
      b.disabled = false;
    }
    delete it.fdc; saveMy(it); setPick(it);
  });
}

function vPick() {
  const it = pick, m = mult;
  return `<div class="dy-top"><button type="button" class="btn ghost sm" data-fdunpick>← Back</button></div><p class="eyebrow">Food</p><h1>${esc(it.name)}</h1>
    <p class="muted">Per ${esc(it.por)}: ${esc(amt(it))}.${it.src === "off" ? " From Open Food Facts; check it against the label." : it.src === "fdc" ? " From USDA FoodData Central. Restaurant and brand numbers can be a few years old." : ""}</p>
    <h2 class="fd-h2">How much?</h2>
    <div class="chips" role="radiogroup" aria-label="Servings">${[0.5, 1, 1.5, 2, 3].map((v) => `<button type="button" role="radio" aria-checked="${m === v}" data-fdm="${v}">${v === 0.5 ? "½" : v === 1.5 ? "1½" : v}</button>`).join("")}</div>
    <label class="fld fd-mx"><span>Or servings</span><input id="fd-mx" type="number" inputmode="decimal" min="0.1" max="20" step="0.1" value="${m}"></label>
    <p class="fd-will" id="fd-will">${esc(amt(scale(it, m)))}</p>
    <div class="dc-nav"><button type="button" class="btn primary lg" data-fdadd>Add to ${dOff === 0 ? "today" : "that day"}</button></div>`;
}
const scale = (it, n) => { const o = {}; for (const k of ["k", "p", "c", "f"]) o[k] = it[k] == null ? null : it[k] * n; return o; };

function vLabel() {
  const d = lb || (lb = { name: "", por: "1 serving", k: "", p: "", c: "", f: "", bc: found?.code || "" });
  const md = mode();
  return `${topBar("Food")}<p class="eyebrow">Food</p><h1>From a label</h1>
    <p class="muted">Copy the numbers for one serving. It's saved to your foods for next time.</p>
    <div class="fd-grid">
      <label class="fld fd-wide"><span>Name</span><input id="fd-ln" maxlength="60" autocomplete="off" value="${esc(d.name)}" placeholder="Protein bar"></label>
      <label class="fld fd-wide"><span>Serving</span><input id="fd-lp" maxlength="40" autocomplete="off" value="${esc(d.por)}"></label>
      <label class="fld"><span>Protein, g</span><input id="fd-lpr" type="number" inputmode="decimal" min="0" max="300" step="0.1" value="${esc(String(d.p))}"></label>
      <label class="fld"><span>Calories${md === "protein" ? " (optional)" : ""}</span><input id="fd-lk" type="number" inputmode="numeric" min="0" max="5000" value="${esc(String(d.k))}"></label>
      <label class="fld"><span>Carbs, g <em>(optional)</em></span><input id="fd-lc" type="number" inputmode="decimal" min="0" max="500" step="0.1" value="${esc(String(d.c))}"></label>
      <label class="fld"><span>Fat, g <em>(optional)</em></span><input id="fd-lf" type="number" inputmode="decimal" min="0" max="300" step="0.1" value="${esc(String(d.f))}"></label>
    </div>
    ${d.bc ? `<p class="muted sm">Barcode ${esc(d.bc)} will remember this.</p>` : ""}
    <div class="dc-nav"><button type="button" class="btn primary lg" data-fdlsave>Next: how much</button></div>`;
}

function vScan() {
  const can = "BarcodeDetector" in window && !!navigator.mediaDevices?.getUserMedia;
  const st = found?.st;
  const msg = st === "busy" ? `Looking up ${found.code}…` : st === "none" ? `${found.code} isn't in Open Food Facts yet.` : st === "off" ? `You're offline. ${found.code} hasn't been scanned before, so it can't be looked up right now.` : st === "err" ? `Couldn't reach Open Food Facts. Try again in a minute.` : st === "empty" ? `Found ${esc(found.name || found.code)}, but it has no nutrition numbers.` : "";
  return `${topBar("Food")}<p class="eyebrow">Food</p><h1>Scan a barcode</h1>
    ${can ? (scanSt === "on" ? `<div class="fd-cam"><video id="fd-vid" playsinline muted autoplay></video><i aria-hidden="true"></i></div><p class="muted sm">Hold the barcode flat, about a hand's length away. It reads by itself.</p><div class="cta-row"><button type="button" class="btn ghost" data-fdcamx>Stop camera</button></div>`
      : `<p class="muted">Uses your phone's camera. Nothing is recorded or sent; only the barcode number is looked up.</p>${scanSt === "denied" ? `<p class="fd-note sm">The camera is blocked for this site. Allow it in your browser's site settings, or type the number below.</p>` : ""}<div class="dc-nav"><button type="button" class="btn primary lg" data-fdcam>Start camera</button></div>`)
      : `<p class="muted">This browser can't read barcodes with the camera. Chrome on Android can. You can type the number under the bars instead.</p>`}
    ${msg ? `<p class="fd-note" role="status">${msg}</p>${st === "none" || st === "empty" || st === "off" ? `<div class="cta-row"><button type="button" class="btn primary" data-fdgo="label">Type it from the label</button></div>` : ""}` : ""}
    <h2 class="fd-h2">Or type the number</h2>
    <div class="fd-bc"><label class="fld"><span>Barcode number</span><input id="fd-bc" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="14" autocomplete="off" value="${esc(found?.code || "")}"></label><button type="button" class="btn ghost" data-fdlook>Look up</button></div>
    <p class="muted fine">Looks up ${a("off")}, a free shared database. Good for big brands, patchier for store brands. Check the numbers against the label.</p>`;
}

/* ---------- camera + lookup ---------- */
function camStop() { clearTimeout(scanT); scanT = 0; if (stream) { stream.getTracks().forEach((t) => t.stop()); stream = null; } if (scanSt === "on") scanSt = ""; }
async function camStart() {
  try {
    det ||= new window.BarcodeDetector({ formats: ["ean_13", "ean_8", "upc_a", "upc_e"] });
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
    scanSt = "on"; found = null; H.render(); tick();
  } catch (e) { camStop(); scanSt = e && e.name === "NotAllowedError" ? "denied" : ""; if (!scanSt) toast("Couldn't start the camera. Type the number instead."); H.render(); }
}
function tick() {
  clearTimeout(scanT);
  scanT = setTimeout(async () => {
    const v = document.getElementById("fd-vid"); if (!v || !stream || sub !== "scan") return;
    try { if (v.readyState >= 2) { const r = await det.detect(v); if (r && r[0] && r[0].rawValue) { const code = r[0].rawValue; camStop(); try { navigator.vibrate?.(40); } catch (_) {} look(code); return; } } } catch (_) {}
    tick();
  }, 350);
}
const nv = (x) => x == null || x === "" || isNaN(+x) ? null : +x;
async function look(code) {
  code = String(code || "").replace(/\D/g, "");
  if (code.length < 8) { toast("That number looks short. It's usually 8, 12, or 13 digits."); return; }
  const my = F().my.find((x) => x.bc === code); if (my) { found = null; setPick(my); return; }
  if (navigator.onLine === false) { found = { st: "off", code }; lb = null; H.render(); return; }
  if (Date.now() - lastLook < 4000) { toast("Wait a few seconds, then try the search again."); return; }
  lastLook = Date.now(); found = { st: "busy", code }; H.render();
  try {
    const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=product_name,brands,nutriments,serving_size,serving_quantity`);
    const j = await r.json();
    if (!j || j.status !== 1 || !j.product) { found = { st: "none", code }; lb = null; H.render(); return; }
    const it = offItem(j.product, code); it.name ||= "Scanned food"; const name = it.name;
    if (it.k == null && it.p == null) { found = { st: "empty", code, name }; lb = { name, por: "1 serving", k: "", p: "", c: "", f: "", bc: code }; H.render(); return; }
    saveMy(it); found = null; setPick(it);
  } catch (_) { found = { st: "err", code }; H.render(); }
}
function setPick(it) { pick = it; mult = 1; H.render(); window.scrollTo(0, 0); }
/* v327: the same Open Food Facts barcode lookup, for the shopping list. Sends only the barcode number.
   Returns the raw facts; it never logs food. st: short | off | wait | none | err | ok */
async function product(code) {
  code = String(code || "").replace(/\D/g, "");
  if (code.length < 8) return { st: "short", code };
  if (navigator.onLine === false) return { st: "off", code };
  if (Date.now() - lastLook < 4000) return { st: "wait", code };
  lastLook = Date.now();
  try {
    const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=product_name,brands,ingredients_text,allergens_tags,traces_tags,nutriments,serving_size`);
    const j = await r.json();
    if (!j || j.status !== 1 || !j.product) return { st: "none", code };
    return { st: "ok", code, p: j.product };
  } catch (_) { return { st: "err", code }; }
}

/* v327: the same camera barcode reader, lent to the shopping list. Uses the phone's built-in reader only.
   Its own stream, so Food's scan screen is untouched. Stops when the video leaves the screen or the app is hidden. */
let sS = null, sT = 0, sCb = null, sEnd = null, sVid = null;
const canScan = () => "BarcodeDetector" in window && !!navigator.mediaDevices?.getUserMedia;
function scanStop() { clearTimeout(sT); sT = 0; if (sS) { sS.getTracks().forEach((t) => t.stop()); sS = null; } sCb = null; }
function scanAttach(v) { if (v && sS) { v.srcObject = sS; v.play().catch(() => {}); } }
async function scanStart(getVid, onCode, onEnd) {
  scanStop(); if (!canScan()) return "nosup";
  try {
    det ||= new window.BarcodeDetector({ formats: ["ean_13", "ean_8", "upc_a", "upc_e"] });
    sS = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
    sCb = onCode; sEnd = onEnd; sVid = getVid; scanAttach(getVid()); sLoop(); return "on";
  } catch (e) { scanStop(); const n = e && e.name; return n === "NotAllowedError" || n === "SecurityError" ? "denied" : /NotFound|Overconstrained|NotReadable/.test(n || "") ? "nocam" : "err"; }
}
function sLoop() {
  clearTimeout(sT);
  sT = setTimeout(async () => {
    if (!sS) return; const v = sVid && sVid();
    if (!v || document.hidden) { const e = sEnd; scanStop(); e && e(); return; }
    try { if (v.readyState >= 2) { const r = await det.detect(v); if (r && r[0] && r[0].rawValue && sS) { const cb = sCb, code = r[0].rawValue; scanStop(); try { navigator.vibrate?.(40); } catch (_) {} cb && cb(code); return; } } } catch (_) {}
    sLoop();
  }, 350);
}
const scan = { can: canScan, start: scanStart, stop: scanStop, attach: scanAttach, on: () => !!sS };

/* ---------- bind ---------- */
function bind(m) {
  $$("[data-fdback]", m).forEach((b) => b.onclick = () => { if (!back()) { camStop(); if (wtFrom && H.navBack) H.navBack(); else H.exit(from); } });
  $$("[data-fdgo]", m).forEach((b) => b.onclick = () => { const s = b.dataset.fdgo; if (s === "setup") sd = null; if (s === "label" && !found?.code) lb = null; if (s === "find") q = ""; if (s === "scan") found = null; go(s); });
  $$("[data-fdmode]", m).forEach((b) => b.onclick = () => { sd = null; vSetup(); sd.mode = b.dataset.fdmode; go("setup"); });
  // setup
  const rd = () => { if (!sd) return; const ft = +($("#fd-ft", m)?.value || 0), inch = +($("#fd-in", m)?.value || 0); sd.ht = ft ? ft * 12 + inch : 0; sd.wt = +($("#fd-wt", m)?.value || 0) || 0; sd.age = +($("#fd-age", m)?.value || 0) || 0; sd.waist = +($("#fd-waist", m)?.value || 0) || 0; const w = $("#fd-wton", m); if (w) sd.wtOn = w.checked; const ak = $("#fd-ask", m); if (ak) sd.ask = ak.checked; const sg = $("#fd-sug", m); if (sg) sd.sug = sg.checked; };
  $$("[data-fdr]", m).forEach((b) => b.onclick = () => { rd(); sd[b.dataset.fdr] = b.dataset.v; H.render(); });
  $$("[data-fdc]", m).forEach((b) => b.onclick = () => { rd(); const k = b.dataset.fdc, j = sd.cond.indexOf(k); if (j >= 0) sd.cond.splice(j, 1); else sd.cond.push(k); H.render(); });
  $$("[data-fdsave]", m).forEach((b) => b.onclick = () => {
    rd(); const f = F(), p = sd;
    if (p.ht && (p.ht < 36 || p.ht > 96)) { toast("That height looks wrong. Check the feet and inches."); return; }
    if (p.wt && (p.wt < 60 || p.wt > 800)) { toast("That weight looks wrong. Type it in pounds."); return; }
    if (p.age && (p.age < 10 || p.age > 110)) { toast("That age looks wrong. Type your age in years."); return; }
    f.prof = { ht: p.ht || 0, wt: p.wt || 0, age: p.age || 0, waist: p.waist || 0, sex: p.sex || "", act: p.act || "sit", goal: p.cond.includes("ed") ? "keep" : p.goal || "keep", cond: [...p.cond] };
    f.mode = p.mode || "protein"; f.wtOn = p.cond.includes("ed") ? false : !!p.wtOn; f.ask = !!p.ask; if (p.sug !== undefined) f.sug = !!p.sug;
    if (p.wt && !f.wt.some((w) => w.d === today()) && !p.cond.includes("ed") && !(p.age > 0 && p.age < 18)) f.wt.push({ d: today(), lb: p.wt, ...(p.waist ? { waist: p.waist } : {}) });
    save(); sd = null; go("guide");
  });
  // guide targets
  $$("[data-fdgsave]", m).forEach((b) => b.onclick = () => { const f = F(), v = (id) => { const x = $(id, m); return x && x.value !== "" ? Math.max(0, Math.round(+x.value)) : 0; }; f.goals = { p: v("#fd-gp"), kcal: v("#fd-gk") || (f.goals?.kcal && mode() === "protein" ? f.goals.kcal : 0), c: v("#fd-gc"), f: v("#fd-gf") }; save(); toast("Goals saved."); go("home"); });
  // home
  $$("[data-fdday]", m).forEach((b) => b.onclick = () => { dOff = Math.max(-6, Math.min(0, dOff + +b.dataset.fdday)); H.render(); });
  $$("[data-fdus]", m).forEach((b) => b.onclick = () => { const it = usual()[+b.dataset.fdus]; if (it) { add(it, 1); H.render(); } });
  const never = (k, nm) => { const f = F(); (f.sgHide = f.sgHide || []).push(k); save(); H.render(); toast(`${nm} will not be suggested again.`, () => { f.sgHide = f.sgHide.filter((n) => n !== k); save(); H.render(); }); };
  $$("[data-fdml]", m).forEach((b) => b.onclick = () => { const o = sgM[+b.dataset.fdml]; if (o) { addMeal(o); H.render(); } });
  $$("[data-fdmlh]", m).forEach((b) => b.onclick = () => { const o = sgM[+b.dataset.fdmlh]; if (o) never(o.key, "That combination"); });
  $$("[data-fdbl]", m).forEach((b) => b.onclick = () => { const o = sgB[+b.dataset.fdbl]; if (o) { add(o.it, o.x); H.render(); } });
  $$("[data-fdblh]", m).forEach((b) => b.onclick = () => { const o = sgB[+b.dataset.fdblh]; if (o) never(o.it.name, o.it.name); });
  $$("[data-fdsg]", m).forEach((b) => b.onclick = () => { const o = sgL[+b.dataset.fdsg]; if (o) { add(o.it, o.x); H.render(); } });
  $$("[data-fdsgh]", m).forEach((b) => b.onclick = () => { const it = sgL[+b.dataset.fdsgh]?.it; if (!it) return; const f = F(); (f.sgHide = f.sgHide || []).push(it.name); save(); H.render(); toast(`${it.name} will not be suggested again.`, () => { f.sgHide = f.sgHide.filter((n) => n !== it.name); save(); H.render(); }); });
  $$("[data-fdsgoff]", m).forEach((b) => b.onclick = () => { const f = F(); f.sug = false; save(); H.render(); toast("What to do next card turned off.", () => { f.sug = true; save(); H.render(); }); });
  $$("[data-fddel]", m).forEach((b) => b.onclick = () => { const L = F().log, j = L.findIndex((e) => String(e.at) === b.dataset.fddel); if (j < 0) return; const [e] = L.splice(j, 1); const re = unTa(e); save(); H.render(); toast(`Removed ${e.name}.`, () => { re?.(); L.push(e); L.sort((x, y) => x.at - y.at); save(); H.render(); }); });
  // find
  const qi = $("#fd-q", m);
  if (qi) { qi.oninput = () => { q = qi.value; const s = q.trim().toLowerCase(), words = s.split(/\s+/).filter(Boolean), hit = (it) => words.every((w) => it.name.toLowerCase().includes(w)); const my = F().my; $("#fd-res", m).innerHTML = resHtml(s ? my.filter(hit) : my.slice(0, 8), s ? FOODS.filter(hit) : [], s); bindPicks(m); if (!onl || onl.q !== q.trim()) drawOnl(m); }; if (sub === "find" && !pick) setTimeout(() => qi.focus(), 30); }
  bindPicks(m); bindOnl(m);
  // pick
  $$("[data-fdunpick]", m).forEach((b) => b.onclick = () => { pick = null; H.render(); });
  const will = () => { const w = $("#fd-will", m); if (w && pick) w.textContent = amt(scale(pick, mult)); };
  $$("[data-fdm]", m).forEach((b) => b.onclick = () => { mult = +b.dataset.fdm; $$("[data-fdm]", m).forEach((x) => x.setAttribute("aria-checked", String(+x.dataset.fdm === mult))); const mx = $("#fd-mx", m); if (mx) mx.value = mult; will(); });
  const mx = $("#fd-mx", m); if (mx) mx.oninput = () => { const v = +mx.value; if (v > 0 && v <= 20) { mult = v; $$("[data-fdm]", m).forEach((x) => x.setAttribute("aria-checked", String(+x.dataset.fdm === mult))); will(); } };
  $$("[data-fdadd]", m).forEach((b) => b.onclick = () => { const it = pick; pick = null; if (it.src === "me" || it.src === "off" || it.src === "fdc") saveMy(it); add(it, mult); found = null; lb = null; sub = "home"; H.render(); window.scrollTo(0, 0); });
  // label
  $$("[data-fdlsave]", m).forEach((b) => b.onclick = () => {
    const v = (id) => ($(id, m)?.value || "").trim(), n = (id) => { const x = v(id); return x === "" ? null : Math.max(0, +x || 0); }; /* v307: a blank box is unknown, not 0 */
    const name = v("#fd-ln"); if (!name) { toast("Type a name for this food first."); $("#fd-ln", m)?.focus(); return; }
    if (v("#fd-lpr") === "" && v("#fd-lk") === "") { toast("Add protein or calories."); return; }
    const it = { name: name.slice(0, 60), por: (v("#fd-lp") || "1 serving").slice(0, 40), k: kN(n("#fd-lk")), p: gN(n("#fd-lpr")), c: gN(n("#fd-lc")), f: gN(n("#fd-lf")), fi: null, src: "me", ...(lb?.bc ? { bc: lb.bc } : {}) };
    saveMy(it); lb = null; found = null; setPick(it);
  });
  // scan
  $$("[data-fdcam]", m).forEach((b) => b.onclick = () => camStart());
  $$("[data-fdcamx]", m).forEach((b) => b.onclick = () => { camStop(); H.render(); });
  const vid = $("#fd-vid", m); if (vid && stream) { vid.srcObject = stream; vid.play().catch(() => {}); if (!scanT) tick(); }
  $$("[data-fdlook]", m).forEach((b) => b.onclick = () => look($("#fd-bc", m)?.value));
  const bc = $("#fd-bc", m); if (bc) bc.onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); look(bc.value); } };
  // weigh-in
  $$("[data-fdwsave]", m).forEach((b) => b.onclick = () => {
    const lbv = +($("#fd-lb", m)?.value || 0), wa = +($("#fd-wa", m)?.value || 0);
    if (!(lbv >= 60 && lbv <= 800)) { toast("Enter your weight in pounds."); return; }
    const f = F(), W = f.wt, j = W.findIndex((w) => w.d === today()), e = { d: today(), lb: +lbv.toFixed(1), ...(wa ? { waist: +wa.toFixed(1) } : {}) };
    if (j >= 0) W[j] = e; else W.push(e); W.sort((x, y) => x.d < y.d ? -1 : 1); if (W.length > 400) W.splice(0, W.length - 400);
    if (f.prof) { f.prof.wt = e.lb; if (wa) f.prof.waist = e.waist; }
    save(); toast("Saved. Your suggested goals now use these numbers."); H.render();
  });
}
function bindPicks(m) { $$("[data-fdpick]", m).forEach((b) => b.onclick = () => { const [t, i] = b.dataset.fdpick.split(":"); const it = t === "m" ? F().my[+i] : FOODS[+i]; if (it) setPick(it); }); }

/* ---------- hooks for Health, the daily check, and history ---------- */
const on = () => !!F().prof;
const row = () => `<div class="hb-row"><div><b>Food</b><p class="muted sm">${on() ? (() => { const T = tot(dayLog(today())); return `Today: ${r0(T.p)} of ${esc(goals().p)} g protein${mode() !== "protein" ? `, ${num(T.k)} cal` : ""}.`; })() : "Track protein, or calories, protein, carbs, and fat. Scan barcodes. Optional weight log."}</p></div><button class="btn ghost" data-food>${on() ? "Open" : "Set up"}</button></div>`;
/* v344: same history as Food, opened directly. Hidden with the other weight numbers. */
const wtShow = () => !noCal();
const wtRow = () => { if (!wtShow()) return ""; const W = F().wt, l = W[W.length - 1]; return `<div class="hb-row"><div><b>Weight log</b><p class="muted sm">${!on() ? "Kept with Food. Food asks a few setup questions first, including whether to hide weight." : l ? `Last: ${esc(l.lb)} lb, ${esc(rel(l.d))}.` : "Nothing logged yet. Log it as often as you like."}</p></div><button class="btn ghost" id="hb-wt" data-food-wt aria-label="${on() ? "Open" : "Set up"} Weight log">${on() ? "Open" : "Set up"}</button></div>`; };
function dcLine() { if (!on()) return ""; const T = tot(dayLog(today())); return `<p class="muted sm fd-dcl">Protein logged so far today: <b>${r0(T.p)} of ${esc(goals().p)} g</b>. <button type="button" class="linkish" data-food>Log food</button></p>`; }
function wtDue() { const f = F(); if (!on() || !f.wtOn || noCal()) return false; const l = f.wt[f.wt.length - 1]; return !l || l.d <= isoOff(-7); }
const fmtD = (iso) => new Date(iso + "T12:00").toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
function stats(fromD) {
  const L = F().log.filter((e) => e.d >= fromD), D = {}; L.forEach((e) => { (D[e.d] ||= []).push(e); });
  const days = Object.keys(D).sort(), T = days.map((d) => tot(D[d])), avg = (k) => T.length ? T.reduce((s, t) => s + t[k], 0) / T.length : 0;
  const W = F().wt.filter((w) => w.d >= fromD);
  return { days, n: days.length, p: avg("p"), k: avg("k"), hit: T.filter((t) => t.p >= goals().p).length, W };
}
function hist() {
  if (!on()) return "";
  const s = stats(isoOff(-29)), tr = trend(), W = F().wt, md = mode();
  return `<section class="fx-sec fd-hx"><h2>Food and weight</h2>
    ${s.n ? `<p class="muted sm">Logged food on ${s.n} of the last 30 days. Missed days are fine.</p>
    <ul class="hx-stats"><li><b>${r0(s.p)}</b><span>avg g protein, logged days</span></li><li><b>${s.hit}</b><span>days at your current protein target</span></li>${md !== "protein" ? `<li><b>${num(s.k)}</b><span>avg calories, logged days</span></li>` : ""}</ul>` : `<p class="muted sm">No food logged in the last 30 days.</p>`}
    ${!noCal() && W.length ? `<p class="muted sm">Weight: ${esc(W[W.length - 1].lb)} lb on ${esc(fmtD(W[W.length - 1].d))}.${tr ? " " + esc(tr.txt) : ""}</p>${W.length >= 2 ? chart() : ""}` : ""}
    <div class="cta-row"><button class="btn ghost" data-food>Open food</button></div></section>`;
}
function lines(fromD) {
  if (!on()) return [];
  const s = stats(fromD), L = [], md = mode();
  if (s.n) L.push(`Food log: ${s.n} day${s.n === 1 ? "" : "s"} logged. Average protein ${r0(s.p)} g a day (current target ${esc(goals().p)} g)${md !== "protein" ? `, average ${num(s.k)} calories` : ""}, on logged days.`);
  if (!noCal() && s.W.length) { const a0 = s.W[0], a1 = s.W[s.W.length - 1], dl = +(a1.lb - a0.lb).toFixed(1); L.push(`Weight: ${a1.lb} lb on ${a1.d}${s.W.length > 1 ? ` (${dl > 0 ? "+" : ""}${dl} lb since ${a0.d}, ${s.W.length} weigh-ins)` : ""}.${a1.waist ? ` Waist ${a1.waist} in.` : ""}`); }
  return L;
}
const qa = { calc, goals, FOODS, look, offItem, fromOff, fromFdc, tot, nextPlan, sugList, mealList, mode, dayLog, today, amt, add: (n, k) => { const it = FOODS.find((x) => x.name === n); if (it) add(it, k || 1); } };
return { view, bind, open, back, leave, row, wtRow, wtShow, hist, lines, dcLine, wtDue, qa, product, scan };
};
