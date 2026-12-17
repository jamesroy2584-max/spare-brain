const { chromium } = require('/home/user/node_modules/playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const out=[];for(const cs of ['dark','light']){const p=await (await b.newContext({viewport:{width:412,height:917},colorScheme:cs})).newPage();
await p.goto('http://localhost:8777/about/');await p.addScriptTag({content:fs.readFileSync('/home/user/node_modules/axe-core/axe.min.js','utf8')});
const r=await p.evaluate(()=>axe.run({runOnly:['wcag2a','wcag2aa','wcag21aa','wcag22aa','best-practice']}));out.push(cs+':'+r.violations.map(v=>v.id+'('+v.nodes.length+')').join(','));}
console.log(out.join(' | '));await b.close();})();
