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
await h.selectOption('[data-sf="bot"]','3');ok('mit Bot Stufe 3 startklar',!(await h.isDisabled('#sgo')));
await h.evaluate(()=>{window.askStart=()=>{}});await h.click('#sgo');
const doc=await h.evaluate(()=>dcDoc(matchInfo('s',Object.keys(S.sgs)[0]).cfg,'x'));
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.setContent(doc);
ok('Bot im Spiel',(await p.textContent('#players')).includes('Dartbot 3'));
await p.click('#bull [data-b="1"]');await p.evaluate(()=>{document.getElementById('walk').hidden=true;callout=()=>{}});
ok('Bot beginnt und Eingabe gesperrt',await p.evaluate(()=>document.documentElement.classList.contains('botturn')));
await p.waitForTimeout(2600);ok('Bot hat geworfen',await p.evaluate(()=>G.p[1].turns===1&&G.cur===0),await p.evaluate(()=>G.p[1].rem));
await p.locator('#dgrid button',{hasText:/^20$/}).click();for(let i=0;i<2;i++)await p.locator('#dgrid button',{hasText:/^20$/}).click();
ok('Mensch wirft 60',await p.evaluate(()=>G.p[0].rem===441));
await p.waitForTimeout(2600);ok('Bot wirft wieder',await p.evaluate(()=>G.p[1].turns===2));
await p.click('#undo');ok('Zurück nimmt Bot-Wurf mit',await p.evaluate(()=>G.cur===0&&G.p[0].rem===501&&G.p[1].turns===1),await p.evaluate(()=>JSON.stringify([G.cur,G.p[0].rem,G.p[1].turns])));
ok('keine Fehler',!errs.length,errs.join());console.log(bad?'FEHLER':'Alles OK');await b.close()})();
