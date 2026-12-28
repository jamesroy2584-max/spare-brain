/* v327 (review): Shopping list. One tool, opened from Toolbox and from Food.
   Lives in S.shop on this phone, so it rides along in the normal backup. Nothing is sent anywhere.
   It never logs food, never changes food totals, and never checks products or says anything is safe.
   Household notes are optional and kept word for word in five separate boxes. A blank box means
   "not written down", never "none". The app makes no guesses from them (gluten is not wheat, and so on). */
window.NMShop = function (H) {
  "use strict";
  const $ = (s, m = document) => m.querySelector(s), $$ = (s, m = document) => [...m.querySelectorAll(s)];
  const esc = H.esc;
  const KINDS = [["allergy", "Allergies", "Write them the way the person or their doctor says them."], ["intol", "Intolerance triggers", "Foods that cause trouble but aren't an allergy."], ["diet", "Dietary requirements", "Medical, religious, or other must-follow rules."], ["pref", "Preferences", "Likes and dislikes."], ["nutr", "Nutrition interests", "Things they're trying to get more or less of."]];
  let edit = null, pEdit = null, showPeople = false, look = null, scan = null; /* scan: { id, st } camera state for one item. look: { id, st } while a barcode lookup runs or after it fails */
  /* v327 Stage B: a short, fixed table. Only the database's own allergen lists are compared, never guessed from ingredients.
     [plain name, words that name it exactly, related words that only make a "possible match"] */
  const AL = { "en:milk": ["milk", ["milk", "dairy"], ["lactose", "casein", "whey", "cheese", "butter"]], "en:eggs": ["eggs", ["egg", "eggs"], []],
    "en:peanuts": ["peanuts", ["peanut", "peanuts"], ["nut", "nuts"]], "en:nuts": ["tree nuts", ["tree nut", "tree nuts", "nut", "nuts"], ["almond", "almonds", "cashew", "cashews", "walnut", "walnuts", "pecan", "pecans", "hazelnut", "hazelnuts", "pistachio", "pistachios", "macadamia", "brazil nut"]],
    "en:soybeans": ["soy", ["soy", "soya", "soybean", "soybeans"], []], "en:fish": ["fish", ["fish"], []], "en:crustaceans": ["shellfish (crustaceans)", ["shellfish", "crustacean", "crustaceans", "shrimp", "prawn", "prawns", "crab", "lobster"], []],
    "en:molluscs": ["shellfish (molluscs)", ["mollusc", "molluscs", "mollusk", "mollusks", "clam", "clams", "oyster", "oysters", "mussel", "mussels", "scallop", "scallops", "squid"], ["shellfish"]],
    "en:sesame-seeds": ["sesame", ["sesame"], []], "en:gluten": ["gluten", ["gluten", "celiac", "coeliac"], ["wheat", "barley", "rye"]], "en:celery": ["celery", ["celery"], []], "en:mustard": ["mustard", ["mustard"], []],
    "en:lupin": ["lupin", ["lupin", "lupine"], []], "en:sulphur-dioxide-and-sulphites": ["sulfites", ["sulfite", "sulfites", "sulphite", "sulphites"], []] };
  const NOTE = [["allergy", "allergy"], ["intol", "trigger"], ["diet", "diet"]];
  const tagName = (t) => AL[t]?.[0] || String(t).replace(/^[a-z]{2}:/, "").replace(/-/g, " ");
  const has = (txt, w) => new RegExp(`(^|[^a-z])${w.replace(/ /g, "\\s+")}($|[^a-z])`, "i").test(txt);
  function finds(it) { /* every finding names the person, the allergen, the note word, and where the fact came from */
    const P = it.prod, out = [], unk = []; if (!P) return { out, unk };
    (it.who || []).forEach((id) => { const p = D().people.find((x) => x.id === id); if (!p) return; let n = 0, notes = 0;
      NOTE.forEach(([k, kl]) => { const txt = p.n?.[k]; if (!txt) return; notes++;
        [["c", P.al || []], ["m", P.tr || []]].forEach(([lv, tags]) => tags.forEach((t) => { const d = AL[t]; if (!d) return;
          const ex = d[1].find((w) => has(txt, w)), rel = ex ? null : d[2].find((w) => has(txt, w)); if (!ex && !rel) return; n++;
          out.push({ lv: ex ? lv : "p", who: p.name, al: d[0], kl, w: ex || rel, src: lv, t }); })); });
      if (!notes) unk.push(`Nothing is written in ${p.name}'s allergy, trigger or diet notes, so nothing was compared.`);
      else if (!n) unk.push(`Unknown for ${p.name}: nothing on this product's allergen lists matched their notes. That is not the same as safe.`); });
    return { out, unk };
  }
  function prodBox(it) {
    const P = it.prod; if (!P) return "";
    const pr = (v) => v == null || v === "" || isNaN(+v) ? null : Math.round(+v * 10) / 10;
    const p100 = pr(P.p100), pS = pr(P.pS);
    const prot = p100 == null && pS == null ? `<span class="muted">Not listed. Unknown, not zero.</span>` : [p100 != null ? `${p100} g per 100 g (or 100 ml for drinks)` : "", pS != null ? `${pS} g per serving${P.srv ? ` (the database's serving: ${esc(P.srv)})` : ""}` : ""].filter(Boolean).join("; ");
    const tl = (L, none) => L && L.length ? esc(L.map(tagName).join(", ")) : `<span class="muted">${none}</span>`;
    const F = finds(it), LV = { c: "Contains", m: "May contain", p: "Possible match" };
    const fx = F.out.map((f) => `<li class="sh-f ${f.lv}"><b>${LV[f.lv]}${f.lv === "p" ? "" : `: ${esc(f.al)}`}.</b> ${f.lv === "p" ? `The product's ${f.src === "c" ? "allergen" : "\u201cmay contain\u201d"} list has ${esc(f.al)}. ` : ""}${esc(f.who)}'s ${f.kl} note says \u201c${esc(f.w)}\u201d. <span class="muted">Basis: ${f.src === "c" ? "allergen list" : "\u201cmay contain\u201d list"} in Open Food Facts.${f.lv === "p" ? f.t === "en:gluten" ? " Gluten can come from wheat, barley or rye, and the list doesn't say which. Gluten-free is not the same as a wheat allergy. Read the ingredients." : " These are related but not the same thing. Read the ingredients." : ""}</span></li>`).join("");
    const noAl = !(P.al || []).length && !(P.tr || []).length;
    return `<details class="sh-prod"><summary>Product facts${F.out.length ? `: ${F.out.length} to check` : ""}</summary>
      <dl class="sh-dl"><dt>Product</dt><dd>${esc([P.name, P.brand].filter(Boolean).join(" · ") || "No name in the database")}</dd><dt>Barcode</dt><dd>${esc(it.bc)}</dd>
      <dt>Protein</dt><dd>${prot}</dd><dt>Allergens listed</dt><dd>${tl(P.al, "None listed. That doesn't mean none.")}</dd><dt>May contain</dt><dd>${tl(P.tr, "Nothing listed. That doesn't mean no cross-contact.")}</dd>
      <dt>Ingredients</dt><dd>${P.ing ? esc(P.ing) : `<span class="muted">Not listed. Unknown.</span>`}</dd></dl>
      <h3 class="sh-h3">Compared with who it's for</h3>
      ${(it.who || []).length ? `${fx ? `<ul class="sh-fs">${fx}</ul>` : ""}${F.unk.map((u) => `<p class="sm">${esc(u)}</p>`).join("")}${noAl ? `<p class="sm">The database has no allergen or \u201cmay contain\u201d lists for this product. Missing data is unknown.</p>` : ""}<p class="muted fine">Only allergy, trigger and diet notes are compared, and only against the database's allergen lists. Preferences and nutrition notes aren't compared. None of this is a safety clearance.</p>` : `<p class="sm">No one is picked for this item, so nothing was compared. Tap Edit to pick who it's for.</p>`}
      <p class="muted fine">From Open Food Facts, a free shared database, looked up ${new Date(P.at).toLocaleDateString()}. It can be wrong or out of date. Check the current package label.</p>
      <button class="btn ghost sm" type="button" data-sh-look="${esc(it.id)}">Look it up again</button></details>`;
  }
  const D = () => { const S = H.S(); S.shop ||= { items: [], people: [] }; S.shop.items ||= []; S.shop.people ||= []; return S.shop; };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const save = () => H.save();
  const pName = (id) => D().people.find((p) => p.id === id)?.name || "";
  function watch(it) { /* the person's own allergy and intolerance words, shown as written */
    const out = []; (it.who || []).forEach((id) => { const p = D().people.find((x) => x.id === id); if (!p) return;
      if (p.n?.allergy) out.push(`<b>${esc(p.name)}</b>, allergies: ${esc(p.n.allergy)}`);
      if (p.n?.intol) out.push(`<b>${esc(p.name)}</b>, triggers: ${esc(p.n.intol)}`); });
    return out.length ? `<p class="sh-watch sm"><b>Household notes \u2014 not checked against this product.</b> ${out.join("; ")}.</p>` : "";
  }
  function row(it) {
    if (edit === it.id) return `<li class="sh-it sh-ed"><form data-sh-save="${esc(it.id)}">
      <label class="fld"><span>Item</span><input name="nm" value="${esc(it.name)}" maxlength="80" required autocomplete="off"></label>
      <label class="fld"><span>How many <em>(optional)</em></span><input name="qty" value="${esc(it.qty || "")}" maxlength="20" autocomplete="off" placeholder="2, or 1 bag"></label>
      <label class="fld"><span>Barcode <em>(optional)</em></span><input name="bc" value="${esc(it.bc || "")}" inputmode="numeric" maxlength="14" autocomplete="off" placeholder="The number under the bars"><span class="muted fine">Only this number is sent to Open Food Facts, and only when you tap Look up or scan it. Household notes never leave the phone.</span></label>
      <label class="fld"><span>Note <em>(optional)</em></span><input name="note" value="${esc(it.note || "")}" maxlength="120" autocomplete="off" placeholder="Brand, size, where in the store"></label>
      ${D().people.length ? `<fieldset class="sh-who"><legend>Who it's for <em>(optional)</em></legend>${D().people.map((p) => `<label class="pt-chk"><input type="checkbox" name="who" value="${esc(p.id)}" ${(it.who || []).includes(p.id) ? "checked" : ""}> ${esc(p.name)}</label>`).join("")}</fieldset>` : ""}
      <div class="cta-row"><button class="btn primary sm" type="submit">Save</button><button class="btn ghost sm" type="button" data-sh-cancel>Cancel</button><button class="btn ghost sm danger" type="button" data-sh-del="${esc(it.id)}">Remove</button></div></form></li>`;
    const fo = (it.who || []).map(pName).filter(Boolean).join(", ");
    const meta = [it.qty, it.note, fo ? `For: ${fo}` : D().people.length ? "For: no one picked" : ""].filter(Boolean).map(esc).join(" · ");
    const ls = look && look.id === it.id ? { busy: "Looking it up\u2026", off: "You're offline. The list still works. Look it up later.", wait: "Wait a few seconds, then try again.", none: "That barcode isn't in Open Food Facts yet.", err: "Couldn't reach Open Food Facts. Try again in a minute.", short: "That number looks short. It's usually 8, 12, or 13 digits." }[look.st] : "";
    const sc = scan && scan.id === it.id ? scan.st : "", cam = H.scan && H.scan.can() && !it.got && !it.prod;
    const sm = { denied: "The camera is blocked for this site. Allow it in your browser settings, or type the number in Edit.", nocam: "No camera was found. Type the number in Edit.", err: "Couldn't start the camera. Type the number in Edit.", nosup: "This browser can't read barcodes. Type the number in Edit." }[sc] || "";
    const sb = sc === "on" ? `<div class="sh-cam"><video id="sh-vid" playsinline muted autoplay aria-label="Camera view"></video><p class="muted sm" role="status">Hold the barcode flat, about a hand's length away.</p><button class="btn ghost sm" type="button" data-sh-scanx>Stop camera</button></div>`
      : `${cam ? `<button class="btn ghost sm" type="button" data-sh-scan="${esc(it.id)}">Scan barcode</button>` : ""}${sm ? `<p class="sh-ls sm" role="status">${sm}</p>` : ""}`;
    const lk = (it.bc && !it.got ? `${it.prod ? "" : `<button class="btn ghost sm" type="button" data-sh-look="${esc(it.id)}">Look up barcode</button>`}${ls ? `<p class="sh-ls sm" role="status">${ls}</p>` : ""}${prodBox(it)}` : "") + (it.got ? "" : sb);
    return `<li class="sh-it${it.got ? " got" : ""}"><label class="sh-chk"><input type="checkbox" data-sh-got="${esc(it.id)}" ${it.got ? "checked" : ""}><span><b>${esc(it.name)}</b>${meta ? `<span class="muted sm">${meta}</span>` : ""}</span></label>
      <button class="btn ghost sm" data-sh-edit="${esc(it.id)}" aria-label="Edit ${esc(it.name)}">Edit</button>${lk}${it.got ? "" : watch(it)}</li>`;
  }
  function people() {
    const P = D().people;
    return `<details class="fold" id="sh-ppl"${showPeople ? " open" : ""}><summary><b>Household notes</b><span class="muted sm">${P.length ? `${P.length} ${P.length === 1 ? "person" : "people"}` : "Optional"}</span></summary>
      <p class="muted sm">Optional. Add people you shop for, and write down what matters for each one. A blank box means nothing is written down, not "none". The app shows these words beside items; it doesn't guess from them.</p>
      ${P.map((p) => pEdit === p.id ? `<form class="sh-p" data-sh-psave="${esc(p.id)}"><label class="fld"><span>Name or nickname</span><input name="name" value="${esc(p.name)}" maxlength="30" required autocomplete="off"></label>
        ${KINDS.map(([k, t, h]) => `<label class="fld"><span>${t} <em>(optional)</em></span><textarea name="${k}" rows="2" maxlength="300">${esc(p.n?.[k] || "")}</textarea><span class="muted fine">${h}</span></label>`).join("")}
        <div class="cta-row"><button class="btn primary sm" type="submit">Save</button><button class="btn ghost sm" type="button" data-sh-pcancel>Cancel</button><button class="btn ghost sm danger" type="button" data-sh-pdel="${esc(p.id)}">Remove person</button></div></form>`
        : `<div class="sh-p"><p><b>${esc(p.name)}</b></p><dl class="sh-dl">${KINDS.map(([k, t]) => `<dt>${t}</dt><dd>${p.n?.[k] ? esc(p.n[k]) : `<span class="muted">Not written down</span>`}</dd>`).join("")}</dl><button class="btn ghost sm" data-sh-pedit="${esc(p.id)}">Edit ${esc(p.name)}</button></div>`).join("")}
      <button class="btn ghost sm" data-sh-padd>Add a person</button></details>`;
  }
  function view() {
    const I = D().items, need = I.filter((x) => !x.got), got = I.filter((x) => x.got);
    return `<section class="sh"><p class="eyebrow">Toolbox and Food</p><h1>Shopping list</h1>
      <p class="muted">Saved on this phone. Works with no signal. Checking things off doesn't log any food.</p>
      <form class="sh-add" data-sh-add><label class="fld"><span>Add an item</span><input id="sh-new" maxlength="80" autocomplete="off" placeholder="Milk, batteries, dog food"></label><button class="btn primary" type="submit">Add</button></form>
      <h2>To get <span class="muted sm">${need.length}</span></h2>
      ${need.length ? `<ul class="sh-list">${need.map(row).join("")}</ul>` : `<p class="muted sm">Nothing on the list yet. Type an item above and tap Add.</p>`}
      ${got.length ? `<h2>Got it <span class="muted sm">${got.length}</span></h2><p class="muted sm">Uncheck anything you didn't get after all.</p><ul class="sh-list">${got.map(row).join("")}</ul><button class="btn ghost sm" data-sh-clear>Remove the ${got.length} checked item${got.length === 1 ? "" : "s"}</button>` : ""}
      ${people()}
      <p class="sh-na muted sm"><b>About product facts.</b> Add a barcode to an item to see facts from Open Food Facts and compare its allergen lists with who it's for. The app never says a product is safe. Always read the current package label.</p></section>`;
  }
  function bind(m) {
    const f = $("[data-sh-add]", m); if (f) f.onsubmit = (e) => { e.preventDefault(); const v = $("#sh-new", m).value.trim(); if (!v) { $("#sh-new", m).focus(); return; } D().items.unshift({ id: uid(), name: v, at: Date.now() }); save(); H.render(); setTimeout(() => $("#sh-new")?.focus(), 0); };
    $$("[data-sh-got]", m).forEach((b) => b.onchange = () => { const it = D().items.find((x) => x.id === b.dataset.shGot); if (!it) return; it.got = b.checked; save(); H.render();
      if (b.checked) H.toast(`Checked off ${it.name}.`, () => { it.got = false; save(); H.render(); }); });
    $$("[data-sh-edit]", m).forEach((b) => b.onclick = () => { edit = b.dataset.shEdit; H.render(); setTimeout(() => $(".sh-ed input")?.focus(), 0); });
    $$("[data-sh-save]", m).forEach((fm) => fm.onsubmit = (e) => { e.preventDefault(); const it = D().items.find((x) => x.id === fm.dataset.shSave); if (!it) return; const d = new FormData(fm), nm = String(d.get("nm") || "").trim(); if (!nm) return;
      it.name = nm; it.qty = String(d.get("qty") || "").trim() || undefined; it.note = String(d.get("note") || "").trim() || undefined; const bc = String(d.get("bc") || "").replace(/\D/g, "") || undefined; if (bc !== it.bc) { delete it.prod; look = null; } it.bc = bc; if (!bc) delete it.bc; it.who = d.getAll("who").map(String); if (!it.who.length) delete it.who; edit = null; save(); H.render(); });
    $$("[data-sh-look]", m).forEach((b) => b.onclick = () => doLook(D().items.find((x) => x.id === b.dataset.shLook)));
    $$("[data-sh-scan]", m).forEach((b) => b.onclick = async () => { const id = b.dataset.shScan; if (!H.scan) return; scan = { id, st: "busy" };
      const st = await H.scan.start(() => document.getElementById("sh-vid"), (code) => { scan = null; const it = D().items.find((x) => x.id === id); if (!it) { H.render(); return; } const c = String(code).replace(/\D/g, ""); if (c !== it.bc) delete it.prod; it.bc = c; save(); doLook(it); }, () => { scan = null; H.render(); });
      scan = { id, st }; H.render(); setTimeout(() => { const f = document.querySelector("[data-sh-scanx]") || document.querySelector(`[data-sh-scan="${id}"]`)?.closest("li")?.querySelector(".sh-ls"); if (f) { f.tabIndex = f.tabIndex < 0 ? -1 : f.tabIndex; f.focus(); } }, 0); });
    $$("[data-sh-scanx]", m).forEach((b) => b.onclick = () => { const id = scan && scan.id; H.scan?.stop(); scan = null; H.render(); setTimeout(() => document.querySelector(`[data-sh-scan="${id}"]`)?.focus(), 0); });
    if (scan && scan.st === "on") H.scan?.attach($("#sh-vid", m));
  }
  async function doLook(it) { if (!it || !it.bc || !H.product) return;
      look = { id: it.id, st: "busy" }; H.render(); const r = await H.product(it.bc);
      if (r.st === "ok") { const P = r.p, N = P.nutriments || {}; it.prod = { at: Date.now(), name: P.product_name || "", brand: P.brands || "", ing: P.ingredients_text || "", al: P.allergens_tags || [], tr: P.traces_tags || [], p100: N.proteins_100g ?? null, pS: N.proteins_serving ?? null, srv: P.serving_size || "" }; look = null; save(); }
      else look = { id: it.id, st: r.st };
      H.render(); setTimeout(() => { const d = document.querySelector(`[data-sh-look="${it.id}"]`)?.closest("li")?.querySelector(".sh-prod"); if (d) { d.open = true; d.querySelector("summary").focus(); } else document.querySelector(`[data-sh-look="${it.id}"]`)?.focus(); }, 0);
  }
  function bind2(m) {
    $$("[data-sh-cancel]", m).forEach((b) => b.onclick = () => { edit = null; H.render(); });
    $$("[data-sh-del]", m).forEach((b) => b.onclick = () => { const L = D().items, i = L.findIndex((x) => x.id === b.dataset.shDel); if (i < 0) return; const [it] = L.splice(i, 1); edit = null; save(); H.render(); H.toast(`Removed ${it.name}.`, () => { L.splice(Math.min(i, L.length), 0, it); save(); H.render(); }); });
    const cl = $("[data-sh-clear]", m); if (cl) cl.onclick = async () => { const L = D().items, was = L.slice(), n = L.filter((x) => x.got).length;
      if (!(await H.confirmBox(`Remove the ${n} checked item${n === 1 ? "" : "s"} from the list?`, "Remove", "Keep them"))) return;
      D().items = L.filter((x) => !x.got); save(); H.render(); H.toast(`Removed ${n}.`, () => { D().items = was; save(); H.render(); }); };
    const pp = $("#sh-ppl", m); if (pp) pp.ontoggle = () => { showPeople = pp.open; };
    const pa = $("[data-sh-padd]", m); if (pa) pa.onclick = () => { const p = { id: uid(), name: `Person ${D().people.length + 1}`, n: {} }; D().people.push(p); pEdit = p.id; showPeople = true; save(); H.render(); setTimeout(() => $(`[data-sh-psave="${p.id}"] input`)?.select(), 0); };
    $$("[data-sh-pedit]", m).forEach((b) => b.onclick = () => { pEdit = b.dataset.shPedit; H.render(); });
    $$("[data-sh-pcancel]", m).forEach((b) => b.onclick = () => { pEdit = null; H.render(); });
    $$("[data-sh-psave]", m).forEach((fm) => fm.onsubmit = (e) => { e.preventDefault(); const p = D().people.find((x) => x.id === fm.dataset.shPsave); if (!p) return; const d = new FormData(fm), nm = String(d.get("name") || "").trim(); if (!nm) return;
      p.name = nm; p.n = {}; KINDS.forEach(([k]) => { const v = String(d.get(k) || "").trim(); if (v) p.n[k] = v; }); pEdit = null; save(); H.render(); });
    $$("[data-sh-pdel]", m).forEach((b) => b.onclick = async () => { const p = D().people.find((x) => x.id === b.dataset.shPdel); if (!p) return;
      if (!(await H.confirmBox(`Remove ${p.name} and their notes? Items stay on the list.`, "Remove", "Keep"))) return;
      const was = JSON.parse(JSON.stringify(D())); D().people = D().people.filter((x) => x !== p); D().items.forEach((it) => { if (it.who) { it.who = it.who.filter((id) => id !== p.id); if (!it.who.length) delete it.who; } }); pEdit = null; save(); H.render();
      H.toast(`Removed ${p.name}.`, () => { H.S().shop = was; save(); H.render(); }); });
  }
  return { view, bind: (m) => { bind(m); bind2(m); }, leave: () => { H.scan?.stop(); edit = null; pEdit = null; look = null; scan = null; } };
};
