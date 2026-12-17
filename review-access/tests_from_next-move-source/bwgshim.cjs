// v125 test shim: old crawl tests click HUD buttons directly. In game mode those live in the Menu sheet
// or the bottom bar. Before each click, open or close the sheet the way a person would.
const { Page } = require('/home/user/node_modules/playwright-core/lib/client/page.js');
const orig = Page.prototype.click;
Page.prototype.click = async function (sel, opt) {
  // v167: dismiss the once-per-holiday intro card first, like a person would
  if (!/data-hc/.test(sel)) { try { if (await this.evaluate(() => !!document.querySelector('#hc-wrap'))) await orig.call(this, '#hc-wrap [data-hc="ok"]'); } catch (e) {} }
  sel = sel.replace(/#cr-hud \[data-cr=/g, '[data-cr=');
  if (sel === '#clk-close' && await this.evaluate(() => /\b(gdn|bwg|tsh)\b/.test(document.querySelector('#clk')?.className))) sel = '#clk.tsh #ts-top [data-go-toys], #clk[open] .t2-stage:not([hidden]) .bwg-top [data-go-toys], #bw-stage:not([hidden]) .bwg-top [data-go-toys]';
  // v127 toy shell
  if (await this.evaluate(() => document.querySelector('#clk')?.classList.contains('tsh'))) {
    const mm = sel.match(/data-cm=["']?(\w+)/);
    if (mm) { if (await this.evaluate((k) => document.querySelector(`#ts-toys [data-bwg-toy="${k}"]`)?.hidden, mm[1])) return; await orig.call(this, '#ts-menu'); sel = `#ts-toys [data-bwg-toy="${mm[1]}"]`; }
    const map = { '#clk-look': '#ts-bar [data-tsp="#clk-skins"]', '#clk-sb': '#ts-bar [data-tsp="#clk-board"]', '#sp-skin-b': '#ts-bar [data-tsp="#sp-skins"]' };
    if (map[sel]) { const open = await this.evaluate((q) => !document.querySelector(q).hidden, { '#clk-look': '#clk-skins', '#clk-sb': '#clk-board', '#sp-skin-b': '#sp-skins' }[sel]); if (open) { sel = '#ts-back'; } else sel = map[sel]; }
    if (sel === '#clk-more') { await orig.call(this, '#ts-menu'); sel = '#ts-x [data-tsp="#clk-panel"]'; }
    try { const need = await this.evaluate((q) => { const el = document.querySelector(q), sh = document.querySelector('#ts-sheet'); if (!el || !sh) return ''; if (sh.contains(el) && sh.hidden) return 'open'; if (!sh.contains(el) && !sh.hidden && el.closest('#clk')) return 'close'; return ''; }, sel);
      if (need === 'open') await orig.call(this, '#ts-menu'); else if (need === 'close') await orig.call(this, '#ts-back'); } catch (e) {}
    return orig.call(this, sel, opt);
  }
  const m = sel.match(/data-cm=["']?(\w+)/);
  if (m && await this.evaluate(() => document.querySelector('#clk')?.classList.contains('bwg'))) {
    if (m[1] === 'wrap') return; // already there
    sel = `[data-bwg-toy="${m[1]}"]`;
  }
  try {
    await this.waitForSelector(sel, { state: 'attached', timeout: 8000 });
    const need = await this.evaluate((s) => {
      const el = document.querySelector(s); if (!el) return '';
      const sh = document.querySelector('#bwg-sheet'); if (!sh || document.querySelector('#bw-stage')?.hidden) return '';
      const inSheet = sh.contains(el);
      if (inSheet && sh.hidden) return 'open';
      if (inSheet && !sh.hidden && el.closest('#bwg-tiles') && document.querySelector('#bwg-tiles').hidden) return 'up';
      if (!inSheet && !sh.hidden && el.closest('#bw-stage') && !el.closest('#cr-hud .cr-stats') ) return 'close';
      if (!inSheet && !sh.hidden && el.closest('#cr-hud')) return 'close';
      return '';
    }, sel);
    if (need === 'open') await orig.call(this, '#bwg-menu');
    else if (need === 'up') await orig.call(this, '#bwg-up');
    else if (need === 'close') await orig.call(this, '#cr-back');
  } catch (e) {}
  return orig.call(this, sel, opt);
};
