const {chromium} = require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:820,height:1100}});
await ctx.addInitScript(()=>sessionStorage.setItem('cvjm-pw','c6f476b9f0ff469c3b107f73957f5b4724b1be73ea9aebf2868c25be79aff172'));
const h=await ctx.newPage();await h.goto('file:///'+path.resolve(__dirname,'../dart-turnier.html').replace(/\\/g,'/'));
let bad=0;const ok=(n,c,x)=>{console.log((c?'  ✓ ':'  ✗ ')+n+(x?' '+x:''));if(!c)bad++};
for(const gm of ['atc','cricket','shanghai']){
 const doc=await h.evaluate(gm=>dcDoc({names:['Anna','Ben','Carl','Dora','Emil'],start:501,legs:1,dout:true,gm,key:'t'+gm},'x'),gm);
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.setContent(doc);
 ok(gm+': Ausbullen sichtbar',await p.isVisible('#bull'));await p.click('#bull [data-b="1"]');
 ok(gm+': Ben beginnt',/Ben/i.test(await p.textContent('#ftab tr.cur')));
 const tap=async s=>p.click('#fbtn '+s);
 await tap('[data-f="0"]');p.once('dialog',d=>d.accept());await p.click('#fback');ok(gm+': Anderes Spiel → neu starten',await p.isVisible('#bull'));await p.click('#bull [data-b="1"]');
 if(gm==='atc'){for(let i=0;i<500&&!(await p.$('#fnx'));i++)await tap('[data-f="hit"]');}
 if(gm==='cricket'){await p.click('[data-fm="3"]');for(let i=0;i<300&&!(await p.$('#fnx'));i++){const c=[20,19,18,17,16,15][i%6];await p.click('[data-fm="3"]');await tap('[data-f="'+c+'"]');if(i%7==6){await tap('[data-f="25"]');}}}
 if(gm==='shanghai'){for(let i=0;i<200&&!(await p.$('#fnx'));i++)await tap('[data-m="1"]');}
 ok(gm+': Sieger',await p.$('#fnx')!==null,await p.textContent('#ftg'));
 ok(gm+': Game Shot',await p.$('.o180.gs')!==null);
 await p.waitForTimeout(400);await p.screenshot({path:process.argv[2]+'/fun_'+gm+'.png'});
 ok(gm+': keine Fehler',!errs.length,errs.join());await p.close();}
console.log(bad?'FEHLER':'Alles OK');await b.close();})();
