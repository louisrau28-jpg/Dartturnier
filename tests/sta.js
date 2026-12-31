// Statistik zu einzelnen Spielen: nach dem Spiel, später in der Liste, gegen den Dartbot, Spaßmodus, Turnier, Scheibe
const {chromium}=require('playwright');const path=require('path');const OUT=process.argv[2];
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1180,height:820}});
await ctx.addInitScript(()=>sessionStorage.setItem('cvjm-pw','c6f476b9f0ff469c3b107f73957f5b4724b1be73ea9aebf2868c25be79aff172'));
let bad=0;const ok=(n,c,x)=>{console.log((c?'  ✓ ':'  ✗ ')+n+(x?' '+x:''));if(!c)bad++};
const errs=[];ctx.on('page',q=>q.on('pageerror',e=>{if(!/sessionStorage/.test(e.message))errs.push(e.message)})); // kommt nur vom Test-Passwort in leeren Fenstern
const url='file:///'+path.resolve(__dirname,'../dart-turnier.html').replace(/\\/g,'/');
await ctx.route(/firebase/,r=>r.abort());
const h=await ctx.newPage();await h.goto(url);await h.evaluate(()=>localStorage.clear());await h.reload();
await h.locator('[data-sp=dart]').first().click(); await h.evaluate(() => toTab('tour'));
for(const n of ['Louis','Max','Anna']){await h.locator('input[placeholder="Name des Spielers"]').fill(n);await h.locator('button',{hasText:/^Hinzufü/}).first().click();}
await h.evaluate(() => toTab('play'));
const start=async(sel,gm,bot)=>{await h.click(`[data-sf="gm"][data-v="${gm}"]`);if(bot!=null){const on=h.locator('[data-sf="bot"][aria-pressed="true"]'),v=await on.count()?await on.getAttribute('data-v'):'0';if(v!==String(bot))await h.click(`[data-sf="bot"][data-v="${bot||v}"]`);}for(const i of sel)await h.check(`[data-sp="${i}"]`);
  const [p]=await Promise.all([ctx.waitForEvent('page'),h.click('#sgo')]);await p.waitForSelector('#bull [data-b]');await p.click('#bull [data-b="0"]');return p};
// gegen den Dartbot
await h.click('[data-sf="legs"][data-v="1"]');
let p=await start([0],'x01',3);
await p.evaluate(()=>{callout=()=>{};document.getElementById('walk').hidden=true;submit(180,{n:3});});
await p.waitForFunction(()=>G.cur===0&&G.p[1].turns===1);await p.evaluate(()=>submit(180,{n:3}));
await p.waitForFunction(()=>G.cur===0&&G.p[1].turns===2);await p.evaluate(()=>submit(141,{n:3,dbl:true,da:1}));
await p.waitForSelector('#wst',{state:'visible'});await p.waitForTimeout(4300);await p.click('#wst');
const t=await p.textContent('#stv');ok('Bot-Spiel: Statistik direkt nach dem Spiel',/Louis/.test(t)&&/Gina/.test(t)&&/167\.0/.test(t));
if(OUT)await p.screenshot({path:OUT+'/sta1.png'});await p.click('#stx');ok('Schließen',!(await p.isVisible('#stv')));await p.close();
ok('Archiv enthält das Bot-Spiel',await h.evaluate(()=>Object.keys(arcGet().g).length===1));
await h.click('#shist [data-ms]');let m=await h.textContent('#mstat');ok('Bot-Spiel: Statistik später in der Liste',/Gina/.test(m)&&/167\.0/.test(m)&&/141/.test(m));
if(OUT)await h.screenshot({path:OUT+'/sta2.png'});await h.click('#mstat [data-x="1"]');
await h.reload();if(await h.evaluate(()=>H.view==='hub'))await h.locator('[data-sp=dart]').first().click();await h.evaluate(()=>toTab('play'));
await h.click('#shist [data-ms]');ok('nach dem Neuladen noch da',await h.isVisible('#mstat'));
await h.goBack().catch(()=>{});ok('Browser-Zurück schließt nur die Statistik',await h.locator('#mstat').count()===0&&await h.isVisible('#shist'));
// drei Spieler
p=await start([0,1,2],'x01',0);await p.evaluate(()=>{callout=()=>{};[180,60,45,180,60,45].forEach(s=>submit(s,{n:3}));submit(141,{n:3,dbl:true,da:1})});await p.waitForTimeout(4300);await p.click('#wst');
ok('3 Spieler',await p.locator('#stv th').count()===4);await p.close();
// Spaßmodi
for(const gm of ['shanghai','cricket','atc']){p=await start([0,1],gm);await p.evaluate(()=>{callout=()=>{};let i=0;while(F.done===null&&i++<900){const q=F.p[F.cur];F.gm==='atc'?fdart(F.cur?0:q.t>20?25:q.t,1):F.gm==='shanghai'?fdart(F.cur?0:F.r,F.d+1):fdart(F.cur?0:CN.find(c=>!fclosed(q,c)),1)}});
  await p.waitForTimeout(4200);await p.click('#fst');ok(gm+': Statistik nach dem Spiel',/100 %/.test(await p.textContent('#stv')));await p.close();
  await h.locator('#shist [data-ms]').first().click();ok(gm+': Statistik später',/100 %/.test(await h.textContent('#mstat')));await h.click('#mstat [data-x="1"]');}
// große Statistik
await h.evaluate(()=>showStats());ok('Große Statistik: einzelne Spiele',await h.locator('#statp .mslist [data-ms]').count()===5);
ok('Dartbot nicht in der Spielerliste',!/Dartbot|Gina/.test(await h.textContent('#statp .stt')));
await h.selectOption('#statp [data-st="tr"]','bot');ok('Filter gegen den Dartbot',await h.locator('#statp .mslist [data-ms]').count()===1);
await h.click('#statp .mslist [data-ms]');ok('Einzelspiel über der großen Statistik',await h.evaluate(()=>!!document.elementFromPoint(590,410).closest('#mstat')));
await h.click('#mstat [data-x="1"]');await h.evaluate(()=>document.getElementById('statp').remove());
// Turnier
await h.evaluate(()=>{const st=[{t:501,n:5,d:15,ca:2,ch:1,h:40,l:15},{t:400,n:5,d:15}];H.tab='tour';S.mode='groups';S.phase='groups';S.groups=[['Louis','Max','Anna']];S.mst={};S.gres={'0:0:1':{a:2,b:0}};gameStats('g:0:0:1',['Louis','Max'],{st,a:2,b:0});save();render()});
await h.locator('.leg[data-key="0:0:1"]').first().click();m=await h.textContent('#mstat');ok('Turnier: Ergebnis antippen zeigt Statistik',/100\.2/.test(m)&&/korrigieren/.test(m));
if(OUT)await h.screenshot({path:OUT+'/sta3.png'});
const [q]=await Promise.all([ctx.waitForEvent('page'),h.click('#mstat [data-x="again"]')]);ok('Korrigieren öffnet das Spiel',!!q);await q.close();
ok('Turnier: Liste der Spiele',await h.locator('#groups .statbox [data-ms]').count()===1);
// Scheibe
const s=await ctx.newPage();await s.goto(url+'#board');
await s.evaluate(()=>{BR={code:'1234',cur:{id:'s:1',tid:1,p:['Louis','Dartbot 3']}};rsafe=()=>{};BL={title:'x',items:[]};BVIEW='game';
  const f=document.getElementById('bfr'),send=x=>window.dispatchEvent(new MessageEvent('message',{data:x,source:f.contentWindow}));
  send({dc:'done',a:1,b:0,ls:[1,0],st:[{t:501,n:3,d:9,ca:1,ch:1},{t:90,n:2,d:6}]});window._t=BTIMER;send({dc:'stats'});send({dc:'next'})});
await s.click('#blist .bhist [data-ms]');ok('Scheibe: letzte Spiele mit Statistik',/Gina/.test(await s.textContent('#mstat'))&&/167\.0/.test(await s.textContent('#mstat')));
if(OUT)await s.screenshot({path:OUT+'/sta4.png'});
ok('keine Fehler',!errs.length,errs.join('|'));console.log(bad?'FEHLER':'Alles OK');await b.close();process.exit(bad?1:0)})().catch(e=>{console.error(e);process.exit(1)});
