// Offline-Ausgang: Ergebnis bei WLAN-Ausfall speichern und nachsenden
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext();
await ctx.addInitScript(()=>sessionStorage.setItem('cvjm-pw','c6f476b9f0ff469c3b107f73957f5b4724b1be73ea9aebf2868c25be79aff172'));
let bad=0;const ok=(n,c,x)=>{console.log((c?'  ✓ ':'  ✗ ')+n+(x?' '+x:''));if(!c)bad++};
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///'+path.resolve(__dirname,'../dart-turnier.html').replace(/\\/g,'/'));
const sent=[];await p.exposeFunction('logSent',u=>sent.push(u));
await p.evaluate(()=>{window._f=window.fetch;window.fetch=()=>Promise.reject(new Error('offline'));rsafe('9999',{t:'done',id:'x'})});
await p.waitForTimeout(300);
ok('offline: Ergebnis gespeichert',await p.evaluate(()=>OBX.length===1&&JSON.parse(localStorage.getItem('cvjm-outbox')).length===1));
await p.reload();ok('nach Neuladen noch da',await p.evaluate(()=>OBX.length===1));
await p.evaluate(()=>{window.fetch=(u,o)=>{logSent(u);return Promise.resolve({ok:true})}});
await p.waitForTimeout(4500);
ok('online: nachgesendet',await p.evaluate(()=>OBX.length===0&&JSON.parse(localStorage.getItem('cvjm-outbox')).length===0)&&sent.some(u=>u.includes('9999')));
ok('keine Fehler',!errs.length,errs.join('|'));console.log(bad?'FEHLER':'Alles OK');await b.close()})();
