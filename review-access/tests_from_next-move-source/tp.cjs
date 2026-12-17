global.window={};global.navigator={userAgent:'x',platform:'x',maxTouchPoints:0};global.document={addEventListener(){}};
eval(require('fs').readFileSync('/home/user/workspace/wdidn/public/kit.js','utf8'));const K=window.NMKit({$:()=>null,$$:()=>[],esc:x=>x,save(){},toast(){},S:()=>({})});
const C=[["5' 3 7/16 + 2 1/8",65.5625],['3/4',.75],['2 1/8 + 3/4',2.875],["8' - 3 5/8",92.375],['96 / 3',32],['96/3',32],["2' 4 1/2 x 3",85.5],['(10 + 2) / 4',3],['1/2 x 3',1.5],['10 - 3/4',9.25],['7/16"+1/16"',.5],['-3 + 1',-2],["6'",72],["5'3\"",63]];
let bad=0;for(const [e,v] of C){let r;try{r=K.tapeParse(e)}catch(x){r='ERR '+x.message}const ok=Math.abs(r-v)<1e-9;if(!ok)bad++;console.log(ok?'ok ':'BAD',e,'=>',r,K.ftIn&&typeof r=='number'?K.ftIn(r):'')}
for(const e of ['2 3','5 +','abc','1/0']){try{const r=K.tapeParse(e);console.log('noerr?',e,r)}catch(x){console.log('err ok',e)}}
console.log(K.morseSteps('sos').map(x=>x.join(':')).join(' '));console.log('bad',bad)
