// Bildschirmfotos: Einrichtung, Gruppen, KO, Dartcounter (node shot.js <Präfix>)
const {chromium}=require('playwright');const path=require('path');const pre=process.argv[2]||'s';
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1871,height:884}});
await ctx.addInitScript(()=>{try{sessionStorage.setItem('cvjm-pw','c6f476b9f0ff469c3b107f73957f5b4724b1be73ea9aebf2868c25be79aff172')}catch(e){}});
await ctx.route('**firebasedatabase**',r=>r.abort());
const p=await ctx.newPage();p.on('pageerror',e=>console.log('ERR',e.message));const O=n=>({path:path.join(process.argv[3]||'.',pre+'_'+n+'.png')});
await p.goto('file:///'+path.resolve(__dirname,'../dart-turnier.html').replace(/\\/g,'/'));
await p.locator('button',{hasText:'Dartturnier'}).first().click();
await p.evaluate(()=>{S.name='Fußball Weihnachtsdartturnier';S.players='Anna,Ben,Carla,David,Emil,Frieda,Gustav,Hanna,Guntr,Jonas,Klara,Leo,Mia,Noah,Olga,Paul'.split(',');save();render()});await p.waitForTimeout(400);
await p.screenshot(O('setup'));await p.setViewportSize({width:1180,height:820});await p.waitForTimeout(250);await p.screenshot(O('setup_ipad'));await p.setViewportSize({width:820,height:1180});await p.waitForTimeout(250);await p.screenshot(O('setup_hoch'));await p.setViewportSize({width:390,height:844});await p.waitForTimeout(250);await p.screenshot({...O('setup_handy'),fullPage:true});await p.setViewportSize({width:1871,height:884});
await p.evaluate(()=>{S.mode='free';render()});await p.screenshot(O('setup_frei'));await p.evaluate(()=>{S.mode='groups';startGroups();pending().slice(0,10).forEach((m,i)=>setRes(m.isG,m.key,2,i%2))});await p.waitForTimeout(1500);await p.screenshot(O('gruppen'));
await p.evaluate(()=>{openSet()});await p.waitForTimeout(300);await p.screenshot(O('einst'));
await p.evaluate(()=>{OV=null;drawModal();pending().forEach((m,i)=>setRes(m.isG,m.key,2,i%2));window.confirm=()=>true;startKO()});await p.waitForTimeout(1500);await p.screenshot(O('ko'));
const doc=await p.evaluate(()=>dcDoc({names:['Louis','Max'],start:170,legs:2,dout:true,key:'shot'},'x'));
for(const [n,w,h] of [['quer',1180,820],['hoch',820,1180]]){const q=await ctx.newPage();q.on('pageerror',e=>console.log('ERR',e.message));await q.setViewportSize({width:w,height:h});await q.setContent(doc);await q.evaluate(()=>{document.documentElement.classList.add('fit');document.getElementById('bull').hidden=true;document.getElementById('walk').hidden=true;G.bo=1;callout=()=>{};G.p[0].rem=170;G.cur=0;DB=[];render();addDart(mk(20,3));});await q.waitForTimeout(900);await q.screenshot(O('dc_'+n));}
await b.close()})();
