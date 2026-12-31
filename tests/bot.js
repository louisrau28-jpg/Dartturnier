// Dartbot: Trainingsmodus allein gegen Stufe 3, Bot wirft selbst, Statistik ohne Bot
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1366,height:900}});
await ctx.addInitScript(()=>sessionStorage.setItem('cvjm-pw','c6f476b9f0ff469c3b107f73957f5b4724b1be73ea9aebf2868c25be79aff172'));
let bad=0;const ok=(n,c,x)=>{console.log((c?'  ✓ ':'  ✗ ')+n+(x?' '+x:''));if(!c)bad++};
const h=await ctx.newPage();const errs=[];h.on('pageerror',e=>errs.push(e.message));
await h.goto('file:///'+path.resolve(__dirname,'../dart-turnier.html').replace(/\\/g,'/'));await h.evaluate(()=>localStorage.clear());await h.reload();
await h.locator('[data-sp=dart]').first().click(); await h.evaluate(() => toTab('tour'));
await h.locator('input[placeholder="Name des Spielers"]').fill('Louis');await h.locator('button',{hasText:/^Hinzufü/}).first().click();
await h.evaluate(() => toTab('play'));

await h.check('[data-sp="0"]');ok('ohne Bot gesperrt',await h.isDisabled('#sgo'));
await h.click('[data-sf="bot"][data-v="3"]');ok('mit Bot Stufe 3 startklar',!(await h.isDisabled('#sgo')));
await h.evaluate(()=>{window.askStart=()=>{}});await h.click('#sgo');
const doc=await h.evaluate(()=>dcDoc(matchInfo('s',Object.keys(S.sgs)[0]).cfg,'x'));
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.setContent(doc);
ok('Bot im Spiel',(await p.textContent('#players')).includes('Gina'));
await p.click('#bull [data-b="1"]');await p.evaluate(()=>{document.getElementById('walk').hidden=true;callout=()=>{}});
ok('Bot beginnt und Eingabe gesperrt',await p.evaluate(()=>document.documentElement.classList.contains('botturn')));
const T0=Date.now();await p.waitForTimeout(3200);ok('nach 3 s steckt ein Dart',await p.evaluate(()=>DB.length===1&&G.cur===1));await p.waitForFunction(()=>G.cur===0,null,{timeout:12000});const TT=(Date.now()-T0)/1000;ok('drei Darts dauern rund 8 s',TT>7&&TT<9,TT.toFixed(1));ok('Treffer des Bots stehen auf der Scheibe',await p.evaluate(()=>brOk(HB[1])&&brRead(HB[1]).flat().length===3&&brRead(HB[1]).flat().reduce((a,d)=>a+brP(d.f),0)===501-G.p[1].rem));ok('Bot hat geworfen',await p.evaluate(()=>G.p[1].turns===1&&G.cur===0),await p.evaluate(()=>G.p[1].rem));
await p.locator('#dgrid button',{hasText:/^20$/}).click();for(let i=0;i<2;i++)await p.locator('#dgrid button',{hasText:/^20$/}).click();
ok('Mensch wirft 60',await p.evaluate(()=>G.p[0].rem===441));
await p.waitForTimeout(3200);await p.click('#undo');ok('Zurück während der Bot wirft: wieder der Spieler',await p.evaluate(()=>G.cur===0&&G.p[0].rem===501&&!DB.length));for(let i=0;i<3;i++)await p.locator('#dgrid button',{hasText:/^20$/}).click();await p.evaluate(()=>{BOTMS=150;botCheck()});await p.waitForTimeout(900);ok('Bot wirft wieder',await p.evaluate(()=>G.p[1].turns===2));
await p.click('#undo');ok('Zurück nimmt Bot-Wurf mit',await p.evaluate(()=>G.cur===0&&G.p[0].rem===501&&G.p[1].turns===1),await p.evaluate(()=>JSON.stringify([G.cur,G.p[0].rem,G.p[1].turns])));

for(const gm of ['cricket','atc','shanghai'])for(const n of [['Louis','Dartbot 10'],['Dartbot 1','Louis','Dartbot 5']]){
  await h.evaluate(([gm,n])=>{const o=document.getElementById('tf');if(o)o.remove();window.DN=null;window.onmessage=e=>{if(e.data&&e.data.dc==='done')window.DN=e.data};const f=document.createElement('iframe');f.id='tf';f.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;z-index:9999';document.body.appendChild(f);f.srcdoc=dcDoc({names:n,gm,first:0,key:'b'+Math.random(),start:501,legs:1},'x')},[gm,n]);
  let f;for(let i=0;i<50;i++){f=await(await h.$('#tf')).contentFrame();if(f&&await f.evaluate(()=>typeof botDran==='function'&&!!F&&!!F.bo).catch(()=>false))break;await h.waitForTimeout(100)}
  await f.evaluate(()=>{callout=()=>{};document.getElementById('walk').hidden=true;BOTMS=5;botCheck()});
  const L=n.indexOf('Louis');await f.waitForFunction(L=>F.cur===L,L);
  const a=await f.evaluate(()=>[document.documentElement.classList.contains('botturn'),document.getElementById('ftab').textContent.includes('Dartbot')]);ok(gm+': Spieler dran, Namen der Crew',!a[0]&&!a[1]);
  if(n.length===2){await f.evaluate(()=>{BOTMS=400;for(let i=0;i<3;i++)document.querySelector('#fbtn [data-f="0"]').click()});await h.waitForTimeout(600);
    ok(gm+': Bot ist dran, Eingabe gesperrt',await f.evaluate(()=>{const d=F.p[1].n,c=F.cur;fdart(20,3);return c===1&&d===1&&F.p[1].n===1}));
    await f.evaluate(()=>document.getElementById('fundo').click());ok(gm+': Zurück geht zum Spieler',await f.evaluate(()=>F.cur===0&&F.d===2&&!F.p[1].n));await f.evaluate(()=>{BOTMS=5})}
  await f.evaluate(()=>{window.IV=setInterval(()=>{if(F.done===null&&!botDran())document.querySelector('#fbtn [data-f="0"]').click()},5)});
  const w=await f.waitForFunction(()=>F.done!==null,null,{timeout:60000}).then(()=>1).catch(()=>0);await h.waitForTimeout(200);const d=await h.evaluate(()=>window.DN);
  ok(gm+' mit '+n.length+': Spiel geht zu Ende, der Bot gewinnt',w&&d&&d.gm===gm&&d.ls[L]===0,d&&JSON.stringify(d.fs))}
ok('keine Fehler',!errs.length,errs.join());console.log(bad?'FEHLER':'Alles OK');await b.close()})();
