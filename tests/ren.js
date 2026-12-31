// Spieler im laufenden Turnier umbenennen
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1366,height:900}});
await ctx.addInitScript(()=>sessionStorage.setItem('cvjm-pw','c6f476b9f0ff469c3b107f73957f5b4724b1be73ea9aebf2868c25be79aff172'));
let bad=0;const ok=(n,c,x)=>{console.log((c?'  ✓ ':'  ✗ ')+n+(x?' '+x:''));if(!c)bad++};
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///'+path.resolve(__dirname,'../dart-turnier.html').replace(/\\/g,'/'));await p.evaluate(()=>localStorage.clear());await p.reload();
await p.locator('[data-sp=dart]').first().click(); await p.evaluate(() => toTab('tour'));
for(const n of ['Anna','Ben','Carl','Dora','Emil','Finn']){await p.locator('input[placeholder="Name des Spielers"]').fill(n);await p.locator('button',{hasText:/^Hinzufü/}).first().click();}
await p.evaluate(()=>{startGroups()});
ok('Gruppen laufen',await p.evaluate(()=>S.phase==='groups'));
await p.evaluate(()=>{const m=pending()[0];S.mst[m.id]={p:m.p,st:[{t:300,n:10},{t:200,n:10}]};arcGame(m.id,m.p,[2,0],S.mst[m.id].st);setRes(m.isG,m.key,2,0);window._p=m.p});
const old=await p.evaluate(()=>_p[0]);
await p.evaluate(()=>openSet());ok('Feld in Einstellungen',await p.isVisible('#rnsel'));
await p.selectOption('#rnsel',old);await p.fill('#rnnew','Ben');p.once('dialog',d=>{ok('doppelter Name abgelehnt',/gibt es schon/.test(d.message()));d.accept()});await p.click('[data-d="ren"]');await p.waitForTimeout(200);
ok('nichts geändert',await p.evaluate(o=>S.players.includes(o),old));
if(old==='Ben'){} 
await p.selectOption('#rnsel',old);await p.fill('#rnnew','Zorro');await p.click('[data-d="ren"]');await p.waitForTimeout(200);
const r=await p.evaluate(o=>{const j=JSON.stringify(S),a=JSON.stringify(arcGet());return{gone:!j.includes('"'+o+'"')&&!a.includes('"'+o+'"'),inP:S.players.includes('Zorro'),inG:S.groups.flat().includes('Zorro'),mst:Object.values(S.mst).some(m=>m.p.includes('Zorro')),arc:Object.values(arcGet().g).some(g=>g.p.includes('Zorro'))}},old);
ok('überall ersetzt',r.gone&&r.inP&&r.inG&&r.mst&&r.arc,JSON.stringify(r));
ok('Tabelle zeigt neuen Namen',(await p.textContent('body')).includes('Zorro'));
ok('Ergebnis bleibt',await p.evaluate(()=>Object.keys(S.gres).length===1));
await p.reload();ok('nach Neuladen gespeichert',await p.evaluate(()=>S.players.includes('Zorro')));
ok('keine Fehler',!errs.length,errs.join('|'));console.log(bad?'FEHLER':'Alles OK');await b.close()})();
