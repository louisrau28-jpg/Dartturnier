// Tippen auf dem iPad: schnelle, verrutschte und knapp danebenliegende Tipps, Rest sofort, Finishwege
const pw=require('playwright');const path=require('path');
(async()=>{let bad=0;const ok=(n,c,x)=>{console.log((c?'  ✓ ':'  ✗ ')+n+(x!==undefined?' '+x:''));if(!c)bad++};
for(const eng of ['chromium','webkit']){let b;try{b=await pw[eng].launch()}catch(e){console.log('  – '+eng+' nicht installiert');continue}console.log(eng);
const ctx=await b.newContext({viewport:{width:1180,height:820},hasTouch:true});await ctx.addInitScript(()=>{try{sessionStorage.setItem('cvjm-pw','c6f476b9f0ff469c3b107f73957f5b4724b1be73ea9aebf2868c25be79aff172')}catch(e){}});await ctx.route('**firebasedatabase**',r=>r.abort());
const h=await ctx.newPage();await h.goto('file:///'+path.resolve(__dirname,'../dart-turnier.html').replace(/\\/g,'/'));await h.locator('[data-sp=dart]').first().click(); await h.evaluate(() => toTab('tour'));
const doc=await h.evaluate(()=>dcDoc({names:['Louis','Max'],start:501,legs:2,dout:true,key:'tap'},'x'));
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.setContent(doc);
await p.evaluate(()=>{document.documentElement.classList.add('fit');callout=()=>{}});await p.tap('#bull [data-b="0"]');await p.evaluate(()=>{document.getElementById('walk').hidden=true});
const c=async n=>{const r=await p.locator('#dgrid [data-n="'+n+'"]').boundingBox();return[r.x+r.width/2,r.y+r.height/2,r]};
const [x,y,r]=await c(20);const st=()=>p.evaluate(()=>({cur:G.cur,db:DB.length,r0:G.p[0].rem,t0:G.p[0].turns}));
await p.touchscreen.tap(x,y);ok('ein Tipp = ein Dart',(await st()).db===1);await p.waitForTimeout(350);
ok('Kreis zeigt sofort 481',(await p.textContent('#sp0 .rem'))==='481');
await p.touchscreen.tap(x,y);await p.touchscreen.tap(x,y);await p.waitForTimeout(700);let s=await st();
ok('3× schnell die 20 = 60 Punkte, Max dran',s.r0===441&&s.cur===1&&s.db===0,JSON.stringify(s));
await p.touchscreen.tap(r.x-3,y);ok('Tipp in die Lücke zählt',(await st()).db===1);await p.tap('#dundo');ok('Dart zurück',(await st()).db===0);
ok('Kreis wieder 501',await p.evaluate(()=>+document.querySelector('#sp1 .rem').dataset.v===501));
// Finger rutscht vor dem Loslassen von der Taste: zählt trotzdem
await p.evaluate(()=>document.querySelector('#dgrid [data-n="5"]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerType:'touch',button:0})));ok('verrutschter Tipp zählt',(await st()).db===1);
// zwei Finger gleichzeitig
await p.evaluate(()=>['1','7'].forEach((n,i)=>document.querySelector('#dgrid [data-n="'+n+'"]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerType:'touch',button:0,pointerId:i+5}))));s=await p.evaluate(()=>({cur:G.cur,r:G.p[1].rem}));ok('zwei Finger gleichzeitig',s.cur===0&&s.r===488,JSON.stringify(s));
await p.waitForTimeout(1300);await p.tap('#mult [data-m="3"]');ok('Triple: Tasten zeigen T20',(await p.textContent('#dgrid [data-n="20"]'))==='T20');
await p.evaluate(()=>{G.p[0].rem=141;render()});await p.touchscreen.tap(x,y);await p.waitForTimeout(300);
ok('141 nach T20: Kreis 81, Weg T19 D12',await p.evaluate(()=>document.querySelector('#sp0 .rem').textContent==='81'&&document.querySelector('#sp0 .cko').textContent==='T19 D12'));
ok('Triple ist danach wieder aus',(await p.textContent('#dgrid [data-n="20"]'))==='20');
for(const [m,n] of [[3,19],[2,12]]){await p.tap('#mult [data-m="'+m+'"]');await p.tap('#dgrid [data-n="'+n+'"]')}
ok('141 gecheckt',await p.evaluate(()=>G.p[0].legs===1&&G.p[0].hf===141));
await p.evaluate(()=>{G.cur=0;G.p[0].rem=20;render()});await p.tap('#dgrid [data-n="19"]');await p.waitForTimeout(700);ok('Bust: Rest wieder 20',(await p.textContent('#sp0 .rem'))==='20'&&await p.evaluate(()=>G.cur===1));
await p.evaluate(()=>{[...document.querySelectorAll('#imode button')][1].click()});await p.evaluate(()=>{G.p[1].rem=501;render()});for(const k of '100')await p.tap('#kpad [data-k="'+k+'"]');ok('Ziffernblock 100',(await p.inputValue('#pts'))==='100');await p.tap('#ok');ok('Summe einmal eingetragen',await p.evaluate(()=>G.p[1].rem===401&&G.cur===0));
ok('keine Fehler',!errs.length,errs.join('|'));await b.close()}
console.log(bad?'FEHLER':'Alles OK')})();
