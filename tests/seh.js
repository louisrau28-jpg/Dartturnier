// Bildschirmfotos der wichtigsten Ansichten (zum Ansehen, kein Test):  node seh.js <Ordner>
const pw=require('playwright'),path=require('path');
(async()=>{const out=process.argv[2]||'.',b=await pw.chromium.launch(),U='file:///'+path.resolve(__dirname,'../dart-turnier.html').replace(/\\/g,'/');
for(const [n,w,h,m] of [['pc',1440,900,false],['handy',390,844,true],['ipad',1180,820,true]]){const c=await b.newContext({viewport:{width:w,height:h},isMobile:m,hasTouch:m,deviceScaleFactor:1});
 await c.addInitScript(()=>{try{sessionStorage.setItem('cvjm-pw','c6f476b9f0ff469c3b107f73957f5b4724b1be73ea9aebf2868c25be79aff172')}catch(e){}});await c.route('**firebasedatabase**',r=>r.abort());
 const p=await c.newPage(),snap=async(k,full)=>{await p.waitForTimeout(350);await p.screenshot({path:out+'/'+n+'-'+k+'.png',fullPage:!!full})};p.on('pageerror',e=>console.log('FEHLER',n,e.message));await p.goto(U);await snap('hub');
 await p.locator('[data-sp=dart]').first().click();await snap('start-leer',m);
 await p.evaluate(()=>{const now=Date.now();S.players=['Anna','Ben','Carla','David','Emil','Finn','Louis1893'];S.demo=1;const st=(t,d)=>({t,n:Math.ceil(d/3),m:0,h:40,l:18,d,f:200,fd:9,ca:5,ch:2,c4:1,c1:3});
  const a={g:{},t:{}};[['Anna','Ben',2,1,1002,51,980,54],['Louis1893','Finn',2,0,1002,42,700,45],['Carla','David',0,2,800,60,1002,57]].forEach((x,i)=>{a.g['0|s:'+(now-i*1e7)]={ts:now-i*1e7,tid:0,fr:1,tn:'Trainingsmodus',p:[x[0],x[1]],ls:[x[2],x[3]],st:[st(x[4],x[5]),st(x[6],x[7])]}});localStorage.setItem(ARK(),JSON.stringify(a));
  PR={id:'abcdef1234',n:'Triple-Tom',e:'🦊',c:'#c2540a',g:4,w:3,t:4000,d:200};[['Bullseye-Bea','🦉','#7a35e0',0,12,7],['Max180','🤖','#0b8646',0,3,1],['Der Hai','🦈','#07838c',9e6,20,11]].forEach(([n,e,c,ag,g,w],i)=>{ON['spieler'+i]={id:'spieler'+i,n,e,c,g,w,t:g*600,d:g*40,b:i===1,at:now-ag}});
  SES['0417']={st:'run',mi:null,name:'Scheibe 1',seen:now,list:'',es:null,fix:true,ad:now,run:'s:1',rp:['Anna','Ben'],vp:['Anna','Ben'],v:{b:false,c:0,e:null,d:['T20','20'],s:0,p:[{r:221,l:1,s:0},{r:301,l:0,s:0}]}};save();render()});await snap('start',true);
 await p.evaluate(()=>{OV={k:'rc',c:'0417'};RCM=3;drawModal()});await snap('rc');await p.evaluate(()=>{OV=null;SES['0417'].run='';SES['0417'].st='idle';SES['0417'].v=null;S.sel=[0,1];toTab('play')});await snap('spielen',true);
 await p.evaluate(()=>toTab('online'));await snap('online',true);await p.evaluate(()=>{onlineClick('prof',{dataset:{}})});await snap('profil');await p.evaluate(()=>{INV={st:'new',tid:'spieler0',n:'Bullseye-Bea',e:'🦉',start:501,legs:2,sets:1,dout:true};OV={k:'inv'};drawModal()});await snap('fordern');
 await p.evaluate(()=>{OV={k:'brd'};drawModal()});await snap('verbinden');await p.evaluate(()=>{OV=null;toTab('tour')});await snap('turnier',true);await p.evaluate(()=>{openSet()});await snap('einst');
 await p.evaluate(()=>{OV=null;S.name='Sommerturnier 2026';startGroups();pending().slice(0,4).forEach((x,i)=>setRes(x.isG,x.key,2,i%2))});await p.waitForTimeout(1500);await snap('gruppen');
 const q=await c.newPage();q.on('pageerror',e=>console.log('FEHLER',n,e.message));await q.goto(U+'#board=0417');await q.waitForTimeout(500);await q.screenshot({path:out+'/'+n+'-scheibe.png'});await c.close()}
await b.close()})();
