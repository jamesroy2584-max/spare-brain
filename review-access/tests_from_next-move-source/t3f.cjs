const { chromium } = require('/home/user/node_modules/playwright');
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8777/'); await p.waitForTimeout(700);
  await p.click('#t3-demo'); await p.waitForTimeout(300);
  const iso = (k) => { const x = new Date(); x.setDate(x.getDate() + k); return x.toLocaleDateString('en-CA'); };
  const setDues = async (fn) => { await p.evaluate(([src, d]) => { const k = Object.keys(localStorage).find(k => (localStorage.getItem(k) || '').includes('"tasks"')); const S = JSON.parse(localStorage.getItem(k)); const f = eval(src); S.tasks.forEach((t, i) => f(t, i, d)); localStorage.setItem(k, JSON.stringify(S)); }, [fn, { tom: iso(1), wk: iso(5), td: iso(0) }]); await p.reload(); await p.waitForTimeout(600); };
  // all but first future, future ones high importance
  await setDues(`(t,i,d)=>{ if(i===0){t.due=d.td;t.imp=1;} else {t.due=i%2?d.tom:d.wk; t.imp=3;} t.eff=1; t.where='any'; }`);
  const titles = await p.$$eval('.t3 .t3-t', x => x.map(e => e.textContent));
  const all = await p.evaluate(() => { const k = Object.keys(localStorage).find(k => (localStorage.getItem(k) || '').includes('"tasks"')); return JSON.parse(localStorage.getItem(k)).tasks.map(t => [t.title, t.due]); });
  console.log('top3', titles, 'first', all[0]);
  const ok1 = titles.length === 1 && titles[0] === all[0][0];
  await setDues(`(t,i,d)=>{ t.due=i%2?d.tom:d.wk; }`);
  const empty = await p.textContent('.top3'); console.log('empty', empty.replace(/\s+/g, ' ').trim());
  await p.screenshot({ path: '/tmp/wq3/t3f.png' });
  console.log('errs', errs);
  if (errs.length || !ok1 || !/can be done right now/.test(empty) || !/Next up/.test(empty)) process.exit(1); await b.close();
})();
