// Trainingsmodus: Auswahl, Sets im Dartzähler (2 und 3 Spieler), Rückgängig, Statistik, Archiv
const {chromium}=require('playwright');const path=require('path');const OUT=process.argv[2];
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1180,height:820}});
await ctx.addInitScript(()=>{try{sessionStorage.setItem('cvjm-pw','c6f476b9f0ff469c3b107f73957f5b4724b1be73ea9aebf2868c25be79aff172')}catch(e){}});
let bad=0;const ok=(n,c,x)=>{console.log((c?'  ✓ ':'  ✗ ')+n+(x!=null?' '+x:''));if(!c)bad++};const errs=[];ctx.on('page',q=>q.on('pageerror',e=>errs.push(e.message)));
await ctx.route(/firebase/,r=>r.abort());
const h=await ctx.newPage();await h.goto('file:///'+path.resolve(__dirname,'../dart-turnier.html').replace(/\\/g,'/'));await h.evaluate(()=>localStorage.clear());await h.reload();
await h.locator('button',{hasText:'Dartturnier'}).first().click();
for(const n of ['Louis','Max','Anna','Ben','Carla']){await h.fill('input[placeholder="Name des Spielers"]',n);await h.locator('button',{hasText:/^Hinzufü/}).first().click()}
ok('heißt Trainingsmodus',!/Freies Spiel/.test(await h.evaluate(()=>document.body.innerText))&&/Trainingsmodus/.test(await h.evaluate(()=>document.body.innerText)));
await h.check('input[name=mode][value=free]');await h.click('#go');
const pick=(k,v)=>h.click(`[data-sf="${k}"][data-v="${v}"]`);
const start=async sel=>{for(const i of sel)await h.check(`[data-sp="${i}"]`);const [p]=await Promise.all([ctx.waitForEvent('page'),h.click('#sgo')]);await p.waitForSelector('#bull [data-b]');await p.evaluate(()=>{window._c=[];callout=P=>_c.push(P.map(x=>x[0]).join(' '))});await p.click('#bull [data-b="0"]');await p.evaluate(()=>{document.getElementById('walk').hidden=true;
  window.win=w=>{const l=G.p.map(q=>q.lt).join(),d=G.done;let i=0;while(G.done===null&&G.p.map(q=>q.lt).join()===l&&i++<99){const q=G.p[G.cur];G.cur===w?(q.rem>170?submit(q.rem>350?180:q.rem-141>180?180:q.rem-141,{n:3}):submit(q.rem,{n:3,dbl:true,da:1})):submit(1,{n:3})}}});return p};
await pick('sets',2);await pick('legs',2);ok('Erklärung',/2 Legs hat, gewinnt das Set.*2 Sets hat/.test(await h.textContent('.tinfo')));
if(OUT)await h.screenshot({path:OUT+'/tr1.png',fullPage:true});
let p=await start([0,1]);const st=()=>p.evaluate(()=>[G.set,G.leg,G.starter,G.p.map(q=>q.sets).join(':'),G.p.map(q=>q.legs).join(':')].join(' '));
ok('Anfang',await st()==='1 1 0 0:0 0:0',await st());
await p.evaluate(()=>win(0));ok('Leg 1',await st()==='1 2 1 0:0 1:0',await st());
await p.evaluate(()=>win(1));ok('Leg 2',await st()==='1 3 0 0:0 1:1',await st());
if(OUT){await p.waitForTimeout(2500);await p.screenshot({path:OUT+'/tr2.png'})}
await p.evaluate(()=>win(0));ok('Set 1 gewonnen, Legs wieder 0, anderer beginnt',await st()==='2 1 1 1:0 0:0',await st());
ok('Ansage',await p.evaluate(()=>_c.some(t=>/Game shot! and the first set!/.test(t))&&_c.some(t=>/and the second leg!/.test(t))));
await p.click('#undo');ok('Zurück über die Set-Grenze',await st()==='1 3 0 0:0 1:1',await st());await p.evaluate(()=>win(0));
await p.evaluate(()=>{win(1);win(1)});ok('Set 2, Anfänger wechselt weiter',await st()==='3 1 0 1:1 0:0',await st());
await p.reload().catch(()=>{});
if(await p.evaluate(()=>typeof G==='undefined'))ok('Fenster nach Neuladen leer (wie bisher)',true);
else await p.evaluate(()=>{win(0);win(0)});
if(await h.evaluate(()=>!Object.values(S.sgs)[0].done)){await p.close();const [q]=await Promise.all([ctx.waitForEvent('page'),h.evaluate(()=>openDC('s',Object.keys(S.sgs)[0]))]);p=q;await p.waitForFunction(()=>typeof G!=='undefined'&&!!G);
  ok('Spielstand mit Sets bleibt erhalten',await st()==='3 1 0 1:1 0:0',await st());
  await p.evaluate(()=>{callout=()=>{};const f=()=>{let i=0;const n=G.leg;while(G.done===null&&G.leg===n&&i++<99){const q=G.p[G.cur];G.cur===0?submit(q.rem>170?Math.min(180,q.rem-141>180?180:q.rem-141):q.rem,q.rem>170?{n:3}:{n:3,dbl:true,da:1}):submit(1,{n:3})}};f();f()})}
ok('Sieg',/Louis 2, Max 1 Sets · Legs 4 : 3/.test(await p.textContent('#ws')),await p.textContent('#ws'));
await p.evaluate(()=>showSt());const t=await p.textContent('#stv');ok('Statistik im Zähler',/SETS21/.test(t)&&/LEGS43/.test(t));
if(OUT){await p.waitForTimeout(4300);await p.screenshot({path:OUT+'/tr3.png'})}await p.close();
const g=await h.evaluate(()=>{const g=Object.values(S.sgs)[0];return JSON.stringify([g.done,g.ls,g.st.map(x=>x.lg)])});ok('Ergebnis gespeichert',g==='[true,[2,1],[4,3]]',g);
await h.click('#shist [data-ms]');const m=await h.textContent('#mstat');ok('Statistik später: Sets und Legs',/Sets21/.test(m)&&/Legs43/.test(m)&&/Best of 3 Sets/.test(m));if(OUT)await h.screenshot({path:OUT+'/tr4.png'});await h.click('#mstat [data-x="1"]');
// drei Spieler
await pick('sets',2);await pick('legs',1);p=await start([0,1,2]);
const r=await p.evaluate(()=>{const s=[G.starter];win(2);s.push(G.starter);win(1);s.push(G.starter);return s.join()+' '+G.p.map(q=>q.sets).join()});ok('3 Spieler: Anfänger reihum',r==='0,1,2 0,1,1',r);
if(OUT){await p.waitForTimeout(2500);await p.screenshot({path:OUT+'/tr5.png'})}await p.evaluate(()=>win(2));ok('3 Spieler: Sieg nach Sets',await p.evaluate(()=>G.done===2));await p.close();
// ohne Sets wie bisher
await pick('sets',1);await pick('legs',2);p=await start([0,1]);await p.evaluate(()=>{win(0);win(0)});ok('ohne Sets',/Louis 2, Max 0 Legs/.test(await p.textContent('#ws'))&&await p.locator('#se0').count()===0);await p.close();
ok('ohne Sets: keine Set-Werte',await h.evaluate(()=>!Object.values(S.sgs).pop().st.some(x=>'lg' in x)));
await h.evaluate(()=>{const a=arcGet();Object.values(a.g)[0].tn='Freies Spiel';arcPut(a);showStats()});ok('alte Einträge zeigen neuen Namen',!/Freies Spiel/.test(await h.textContent('#statp')));await h.evaluate(()=>document.getElementById('statp').remove());
await pick('gm','cricket');ok('Spaßmodus ohne Set-Auswahl',await h.locator('[data-sf="sets"]').count()===0);await pick('gm','x01');await pick('sets',3);
await h.setViewportSize({width:390,height:844});ok('Handy: nichts ragt raus',await h.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),await h.evaluate(()=>document.documentElement.scrollWidth));if(OUT)await h.screenshot({path:OUT+'/tr6.png',fullPage:true});
ok('keine Fehler',!errs.length,errs.join('|'));console.log(bad?'FEHLER':'Alles OK');await b.close();process.exit(bad?1:0)})().catch(e=>{console.error(e);process.exit(1)});
