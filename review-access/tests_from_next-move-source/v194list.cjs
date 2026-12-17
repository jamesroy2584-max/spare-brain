const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2,serviceWorkers:'block'})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.setDefaultTimeout(4000);const r={};
await p.goto('http://localhost:8777/');await p.waitForTimeout(700);await p.click('#hc-wrap [data-hc="ok"]',{timeout:1500}).catch(()=>{});
await p.click('.tabs [data-view="tools"]');await p.waitForTimeout(300);await p.click('[data-tool="guides"]');await p.waitForTimeout(600);
await p.click('[data-gf="@health"]');await p.waitForTimeout(300);await p.click('[data-gview="list"]');await p.waitForTimeout(400);
r.list=await p.locator('.g-grid.g-list').count();
const s=p.locator('.g-sec').first();await s.scrollIntoViewIfNeeded();await p.waitForTimeout(400);await p.screenshot({path:'/tmp/v191/v194_list.png'});
// open a guide and back
const t=p.locator('.g-list .gtile').nth(12);await t.scrollIntoViewIfNeeded();const y0=await p.evaluate(()=>Math.round(scrollY));await t.click();await p.waitForTimeout(400);await p.click('#b-back');await p.waitForTimeout(500);r.back=[y0,await p.evaluate(()=>Math.round(scrollY))];
await p.reload();await p.waitForTimeout(700);await p.click('#hc-wrap [data-hc="ok"]',{timeout:1500}).catch(()=>{});await p.click('.tabs [data-view="tools"]');await p.waitForTimeout(300);await p.click('[data-tool="guides"]');await p.waitForTimeout(500);
r.kept=await p.locator('.g-grid.g-list').count();await p.click('#gs-pick');await p.waitForTimeout(300);await p.locator('.g-list .gtile').first().click();r.picked=await p.locator('.g-list .gtile[aria-pressed="true"]').count();
await p.click('#gs-cancel').catch(()=>{});await p.waitForTimeout(200);await p.click('[data-gview="pic"]');await p.waitForTimeout(300);r.pic=await p.locator('.g-grid.g-list').count();
console.log(JSON.stringify(r),'errs',JSON.stringify(errs));await b.close();})();
