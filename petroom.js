/* v325: the bot's room. Optional seasonal backgrounds, two optional holiday overlays, and a three-spot shelf for pebble-shop decorations.
   Original SVG, static. Only used on the bot's own screen and in the pebble shop. Default is the plain look the app already had.
   NMRoom -> { seas(date, hem), active(p), html(p, botSvg), DECO, decoSvg(k), BG } */
window.NMRoom = (function () {
"use strict";
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
/* Seasons by month, no location lookup. Northern half: Dec-Feb winter, Mar-May spring, Jun-Aug summer, Sep-Nov autumn. Southern half is flipped. */
function seas(d, hem) {
  const m = (d || new Date()).getMonth(), n = m === 11 || m < 2 ? "winter" : m < 5 ? "spring" : m < 8 ? "summer" : "autumn";
  return hem === "s" ? { winter: "summer", summer: "winter", spring: "autumn", autumn: "spring" }[n] : n;
}
const BG = [["winter", "Winter"], ["spring", "Spring"], ["summer", "Summer"], ["autumn", "Autumn"]];
const hill = (y, c) => `<path d="M0 ${y}q60-26 120-6t110-4 110-10V350H0z" fill="${c}"/>`;
const SCN = {
  winter: `<defs><linearGradient id="rmw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D7E4F0"/><stop offset="1" stop-color="#EEF3F8"/></linearGradient></defs><rect width="340" height="350" fill="url(#rmw)"/>
    ${[[28, 120], [300, 112]].map(([x, y]) => `<path d="M${x} ${y}l-14 34h28z M${x} ${y + 18}l-17 36h34z" fill="#9DB6A6"/><rect x="${x - 3}" y="${y + 54}" width="6" height="8" fill="#8a7563"/>`).join("")}
    ${hill(200, "#E3ECF4")}${hill(222, "#FBFDFF")}${[[40, 40], [90, 70], [150, 30], [250, 50], [310, 80], [200, 90], [60, 150], [280, 150]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="#fff"/>`).join("")}`,
  spring: `<rect width="340" height="350" fill="#E5F1EC"/><g fill="#fff" opacity=".9"><ellipse cx="62" cy="44" rx="30" ry="11"/><ellipse cx="80" cy="36" rx="18" ry="11"/><ellipse cx="282" cy="70" rx="24" ry="8"/></g>
    ${hill(204, "#C9E2BF")}${hill(226, "#B5D7A8")}${[[30, 236, "#F5A3B5"], [70, 248, "#FFD46B"], [270, 240, "#F5A3B5"], [312, 250, "#FFD46B"], [118, 238, "#C9A6E8"], [226, 236, "#FFD46B"]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="3.4" fill="${c}"/><circle cx="${x}" cy="${y}" r="1.2" fill="#fff"/>`).join("")}`,
  summer: `<rect width="340" height="350" fill="#FBEFD5"/><circle cx="286" cy="52" r="26" fill="#FFD98A"/><circle cx="286" cy="52" r="36" fill="#FFD98A" opacity=".3"/>
    <path d="M0 196q85-10 170 0t170 0V350H0z" fill="#A9D4E2"/><path d="M0 206q85-6 170 0t170 0" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>${hill(226, "#EBD8A8")}`,
  autumn: `<rect width="340" height="350" fill="#F7E3D2"/><path d="M34 210V120M34 150l-16-18M34 138l14-20M34 172l12-10" stroke="#8b6a52" stroke-width="5" stroke-linecap="round" fill="none"/>
    ${hill(204, "#E7B98C")}${hill(226, "#D89A66")}${[[90, 60, "#D9862F", 20], [150, 110, "#C0472D", -30], [250, 40, "#E0A43A", 40], [300, 130, "#C0472D", 10], [200, 160, "#D9862F", -15], [64, 170, "#E0A43A", 60]].map(([x, y, c, r]) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="3.4" fill="${c}" transform="rotate(${r} ${x} ${y})"/>`).join("")}`,
};
const LIGHTS = `<path d="M6 10q56 24 110 6t110 4 110-8" stroke="#5a5448" stroke-width="1.6" fill="none"/>${[[22, 16, "#F07B6B"], [52, 24, "#FFD27A"], [84, 24, "#7FC8A9"], [116, 17, "#8FB3F0"], [148, 15, "#F07B6B"], [180, 18, "#FFD27A"], [212, 20, "#7FC8A9"], [244, 18, "#8FB3F0"], [276, 15, "#F07B6B"], [308, 13, "#FFD27A"]].map(([x, y, c]) => `<rect x="${x - 1.5}" y="${y - 2}" width="3" height="3" fill="#5a5448"/><ellipse cx="${x}" cy="${y + 5}" rx="4" ry="5.5" fill="${c}"/>`).join("")}`;
const pump = (x, s) => `<g transform="translate(${x} 292) scale(${s})"><path d="M0-20q-1-5 3-7" stroke="#5f7350" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="-7" cy="-9" rx="9" ry="10" fill="#D9792E"/><ellipse cx="7" cy="-9" rx="9" ry="10" fill="#D9792E"/><ellipse cx="0" cy="-9" rx="8" ry="11" fill="#E8893A" stroke="#b5622a" stroke-width="1"/></g>`;
const PUMPKINS = pump(22, 1) + pump(318, 0.85);
/* Decorations: [key, name, price, season it's featured in]. All on sale all year. */
const DECO = [["rock", "Ordinary rock", 2, ""], ["duck", "Duck", 3, "summer"], ["teacup", "Teacup", 3, ""], ["plant", "Tiny plant", 4, "spring"], ["star", "Wonky star", 4, ""], ["lamp", "Mushroom lamp", 6, "autumn"], ["moon", "Moon globe", 8, ""], ["snow", "Snow globe", 8, "winter"]];
const ln = 'stroke="#4a3b2f" stroke-width="1.4"';
const DS = { /* each fits a 40x40 box, standing on y=38 */
  rock: `<path d="M7 38q-2-9 6-13 6-4 14-1 8 3 7 14z" fill="#9a9488" ${ln}/><path d="M14 28q4-2 8-1" stroke="#c9c3b6" stroke-width="2" fill="none" stroke-linecap="round"/>`,
  duck: `<path d="M6 30q0 8 14 8h10q6 0 6-7-4 2-10 0z" fill="#F6CF4A" ${ln}/><circle cx="25" cy="21" r="7" fill="#F6CF4A" ${ln}/><path d="M31 21l6 1.5-6 2z" fill="#E8893A" ${ln}/><circle cx="27" cy="19.5" r="1.3" fill="#3d3a33"/><path d="M11 30q5-4 10 0" stroke="#d9ac2a" stroke-width="1.6" fill="none"/>`,
  teacup: `<ellipse cx="19" cy="37" rx="15" ry="2.6" fill="#E8E2D2" ${ln}/><path d="M8 22h22q0 13-11 13T8 22z" fill="#F3ECDF" ${ln}/><path d="M30 25q6 0 5 5t-6 3" stroke="#4a3b2f" stroke-width="1.6" fill="none"/><path d="M12 27h14" stroke="#9DB6A6" stroke-width="2"/><path d="M16 18q-2-4 1-7M22 18q-2-4 1-7" stroke="#a9a196" stroke-width="1.4" fill="none" stroke-linecap="round"/>`,
  plant: `<path d="M12 28h16l-2.5 10h-11z" fill="#C9734E" ${ln}/><path d="M20 28v-8" stroke="#5f7350" stroke-width="2"/><path d="M20 22q-9-1-10-9 8 0 10 9zM20 20q8-2 9-10-8 1-9 10z" fill="#7FB069" ${ln}/>`,
  star: `<path d="M21 6l3.6 9.8 10.6.4-8.6 6.4 3.4 10.6-9.4-6.6-8.8 6.2 3-10.4L6 15.6l10.8-.2z" fill="#F2C14E" ${ln} transform="rotate(-9 20 20)"/>`,
  lamp: `<circle cx="20" cy="18" r="15" fill="#FFE7A8" opacity=".35"/><rect x="16" y="22" width="8" height="15" rx="3" fill="#F3ECDF" ${ln}/><path d="M6 23q0-14 14-14t14 14z" fill="#D9534F" ${ln}/><circle cx="14" cy="17" r="2" fill="#fff"/><circle cx="23" cy="13.5" r="1.7" fill="#fff"/><circle cx="27" cy="19" r="1.5" fill="#fff"/><ellipse cx="20" cy="38" rx="9" ry="1.6" fill="#8a7563"/>`,
  moon: `<path d="M13 38h14l-2-5h-10z" fill="#8a7563" ${ln}/><path d="M20 33v-3" stroke="#4a3b2f" stroke-width="1.6"/><circle cx="20" cy="17" r="12" fill="#EDE8D6" ${ln}/><circle cx="15" cy="14" r="2.6" fill="#d6cfb8"/><circle cx="24" cy="20" r="3.2" fill="#d6cfb8"/><circle cx="22" cy="11" r="1.5" fill="#d6cfb8"/>`,
  snow: `<path d="M9 38h22l-3-7H12z" fill="#8a5a3c" ${ln}/><circle cx="20" cy="19" r="12" fill="#DCEBF5" ${ln}/><path d="M20 12l-6 12h12z" fill="#4E8A5A"/><rect x="18.5" y="24" width="3" height="3" fill="#7c5236"/>${[[13, 15], [26, 13], [16, 25], [27, 23], [21, 9]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1" fill="#fff"/>`).join("")}`,
};
const decoSvg = (k) => DS[k] || "";
const SPOT = [55, 170, 285];
function bgOf(p) { const r = p.room || {}; if (r.bg === "auto") return r.hem === "n" || r.hem === "s" ? seas(new Date(), r.hem) : ""; return SCN[r.bg] ? r.bg : ""; }
function shelf(p) { const own = new Set(p.deco || []); return (p.shelf || []).slice(0, 3).map((k) => (k && own.has(k) && DS[k] ? k : "")); }
function active(p) { const r = p.room || {}; return !!(bgOf(p) || r.lt || r.pk || shelf(p).some(Boolean)); }
function html(p, bot) {
  if (!active(p)) return bot; /* default: exactly the old look */
  const r = p.room || {}, bg = bgOf(p), sh = shelf(p), names = sh.filter(Boolean).map((k) => DECO.find((d) => d[0] === k)[1]);
  const lab = [bg ? `${BG.find((x) => x[0] === bg)[1]} scene` : "", r.lt ? "Festive lights" : "", r.pk ? "Pumpkins" : "", names.length ? `Shelf: ${names.join(", ")}` : ""].filter(Boolean).join(". ");
  const art = `${bg ? SCN[bg] : ""}${r.lt ? LIGHTS : ""}${sh.some(Boolean) || r.pk ? `<rect x="6" y="292" width="328" height="9" rx="3" fill="#A97C56" stroke="#6e4f36" stroke-width="1.4"/>` : ""}${sh.map((k, i) => (k ? `<g transform="translate(${SPOT[i] - 24} 244) scale(1.2)">${DS[k]}</g>` : "")).join("")}${r.pk ? PUMPKINS : ""}`;
  return `<div class="pt-room${bg ? " bg" : ""}"><svg class="pt-rbg" viewBox="0 0 340 350" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(lab)}.">${art}</svg>${bot}</div>`;
}
return { seas, active, html, DECO, decoSvg, BG, shelf, bgOf };
})();
