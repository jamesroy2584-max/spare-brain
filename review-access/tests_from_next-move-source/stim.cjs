const { chromium } = require('/home/user/node_modules/playwright');
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'block' })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://localhost:8777/'); await p.waitForTimeout(700);
  await p.click('.tabs [data-view=toys]').then(()=>p.click('[data-clk]')); await p.waitForTimeout(300);
  await p.click('#clk-more'); const snd = await p.$$eval('#clk-snd button', x => x.map(e => e.textContent)); await p.click('#clk-more');
  await p.click('#clk-look'); const look = await p.textContent('#clk-skins'); await p.click('#clk-look');
  console.log('snd', snd, 'theme ui gone', !/Theme sounds|Ho ho|Greetings/.test(look));
  await p.screenshot({ path: '/tmp/wq3/stim_click.png' });
  const n0 = +(await p.textContent('#clk-n')).replace(/,/g, '');
  await p.click('[data-cm="wrap"]'); await p.waitForTimeout(200);
  for (let i = 0; i < 5; i++) await p.tap(`.bw-b[data-bw="${i * 7}"]`);
  const left = await p.textContent('#bw-left'); const pp = await p.$$eval('.bw-b.pp', x => x.length);
  await p.screenshot({ path: '/tmp/wq3/stim_wrap.png' });
  await p.click('[data-cm="game"]'); await p.waitForTimeout(200);
  await p.screenshot({ path: '/tmp/wq3/stim_game0.png' });
  await p.click('#tg-go'); await p.waitForTimeout(200);
  for (let i = 0; i < 4; i++) { await p.tap('#tg-dot'); await p.waitForTimeout(220); }
  const sc = await p.textContent('#tg-score');
  await p.screenshot({ path: '/tmp/wq3/stim_game.png' });
  await p.click('#tg-go'); const msg = await p.textContent('#tg-msg');
  await p.click('[data-tgm="0"]'); await p.click('#tg-go'); await p.tap('#tg-dot'); await p.waitForTimeout(150); await p.click('#tg-go');
  const n1 = +(await p.textContent('#clk-n')).replace(/,/g, '');
  console.log({ left, pp, sc, msg, n0, n1, errs });
  if (errs.length || snd.length !== 5 || !snd.includes('Pop') || /Theme sounds/.test(look) || pp !== 5 || sc !== '4' || n1 - n0 !== 10) process.exit(1); await b.close();
})();
