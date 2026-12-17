const { chromium } = require('/home/user/node_modules/playwright');
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8777/'); await p.waitForTimeout(700);
  await p.click('#t3-demo'); 
  const C = [['left leg numb', 'no'], ['legs feel weak and tingly today', 'no'], ['numb feet again', 'no'], ['sudden numbness in my left leg', 'yes'], ['face feels numb and droopy', 'yes'], ['numb on one side, words coming out wrong', 'yes'], ['I think I am having a stroke', 'yes'], ['slurred speech', 'yes'], ['my arm is numb', 'yes', 'rel'], ['right hand tingling and weak', 'yes', 'rel'], ['fingers numb', 'yes', 'rel'], ['hand tingling', 'no', 'rel'], ['pins and needles in my fingers', 'no', 'rel'], ['tingly hands today', 'no', 'rel'], ['arm tingling', 'yes', 'rel'], ['sudden tingling in my hand', 'yes', 'norel'], ['sudden numb arm', 'yes', 'norel'], ['left leg numb', 'no', 'rel'], ['kitchen is a mess', 'no']];
  const out = []; let bad = 0;
  for (const [n, want, rw] of C) {
    await p.goto('http://localhost:8777/'); await p.waitForTimeout(400);
    await p.click('#b-resit').catch(async () => { await p.click('#sr-new'); }); await p.waitForTimeout(250);
    for (let i = 0; i < 4; i++) { await p.click('#sr-skip').catch(() => {}); await p.waitForTimeout(60); }
    await p.fill('#sr-note', n); await p.keyboard.press('Enter'); await p.waitForTimeout(400);
    const txt = await p.textContent('main');
    const stroke = /Stroke Check/.test(txt), sFirst = txt.indexOf('Stroke Check') < (txt.indexOf('Relapse or Pseudo') + 1 || 1e9), rel = /Relapse or Pseudo-Relapse/.test(txt);
    const ok = (want === 'yes') === stroke && (!rw || (rw === 'rel') === rel); if (!ok) bad++;
    out.push([n, stroke ? (sFirst ? 'STROKE 1st' : 'STROKE') : '-', rel ? 'relapse' : '-', ok ? 'ok' : 'WRONG']);
  }
  console.table(out); console.log('errs', errs, bad ? 'FAIL' : 'PASS'); await b.close(); if (bad) process.exit(1);
})();
