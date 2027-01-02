/* the subscribe button, with a stand-in for Paddle: sign-in first, closed until the server is ready. Needs a server on 8765. */
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const b=await chromium.launch();let bad=0,n=0;const er=[];const ok=(l,c)=>{n++;if(!c){bad++;console.log('FAIL',l)}};
const mock=fs.readFileSync(__dirname+'/fb_mock.js','utf8');let ready=false;
const run=async(signed,url)=>{const c=await b.newContext({serviceWorkers:'block',viewport:{width:360,height:740}});await c.route(u=>u.hostname!=='localhost',r=>r.abort());
  await c.route('**/vendor/*',r=>r.fulfill({contentType:'text/javascript',body:/app-compat/.test(r.request().url())?mock:''}));
  await c.route('**/paddle/ready',r=>r.fulfill({status:ready?200:503,body:''}));
  await c.route('https://cdn.paddle.com/**',r=>r.fulfill({contentType:'text/javascript',body:'window.OPENED=[];window.Paddle={Initialize:o=>window.PCB=o.eventCallback,Checkout:{open:o=>OPENED.push(o)}}'}));
  const p=await c.newPage();p.on('pageerror',e=>er.push(e.message.slice(0,150)));p.on('console',m=>{if(/Content Security/.test(m.text())&&/paddle/.test(m.text()))er.push(m.text().slice(0,150))});
  await p.goto('http://localhost:8765/manifest.json');await p.evaluate(s=>{localStorage.clear();if(s)localStorage.setItem('lf.acc','1')},signed);
  await p.goto('http://localhost:8765/index.html'+(url||''));await p.waitForTimeout(4000);return p};
const c0=async p=>{await p.context().route('**/paddle/manage',r=>r.fulfill({contentType:'application/json',body:JSON.stringify({list:[{cancel:'https://customer-portal.paddle.com/c',card:'https://evil.example/x'}]})}));
  await p.evaluate(()=>{ACC.user.getIdToken=async()=>'t';proSheet()});ok('subscriber sees manage',await p.$('[data-act=submanage]')!==null);await p.click('[data-act=submanage]');await p.waitForTimeout(600);
  ok('only Paddle links shown',await p.$$eval('#host a.btn',e=>e.map(a=>a.href).join())==='https://customer-portal.paddle.com/c');
  await p.evaluate(()=>{S.disc={c:'X',pct:50};paywall()});ok('no discount promised',!/كود خصم/.test(await text(p)))};
const text=p=>p.evaluate(()=>document.body.innerText),opened=p=>p.evaluate(()=>window.OPENED||[]);
const press=async p=>{await p.evaluate(()=>act('prosoon',{dataset:{}}));await p.waitForTimeout(600)};
let p=await run(false,'?buy=fam-q');ok('prices page link opens the chosen plan',await p.evaluate(()=>sheetOpen&&PLFAM==='fam'&&PLSEL==='q'&&!location.search));
await p.evaluate(()=>{Object.defineProperty(ACC,'user',{get:()=>null,configurable:true})});await press(p);ok('signed out: asked to sign in',/سجّل الدخول أولًا/.test(await text(p))&&!(await opened(p)).length);
p=await run(true);await p.evaluate(()=>{PLFAM='one';PLSEL='m';paywall()});await press(p);ok('server not ready: nothing opens',/يتوفر قريبًا/.test(await text(p))&&!(await opened(p)).length);
ready=true;let subsNow=[];await p.context().route('**/paddle/manage',r=>r.fulfill({contentType:'application/json',body:JSON.stringify({list:subsNow})}));await p.evaluate(()=>{ACC.user.getIdToken=async()=>'t'});
subsNow=[{cancel:'https://customer-portal.paddle.com/c',card:''}];await p.evaluate(()=>{PLFAM='one';PLSEL='m';paywall()});await press(p);ok('failed charge: no second subscription',/اشتراك قائم/.test(await text(p))&&!(await opened(p)).length);subsNow=[];
await p.evaluate(()=>{PLFAM='fam';PLSEL='y';paywall()});await press(p);const o=(await opened(p))[0];
ok('checkout carries the account and plan',!!o&&o.items[0].priceId==='pri_01mb4qvqw9f4cez3nhmn1bxht6'&&o.customData.uid===await p.evaluate(()=>ACC.user.uid)&&o.customData.plan==='fam-y');
/* what the server writes after the payment appears in the app */
await p.evaluate(()=>{const d=JSON.parse(localStorage.getItem('_db')||'{}');d['ent/'+ACC.user.uid]={until:Date.now()+864e6,fam:false};localStorage.setItem('_db',JSON.stringify(d));PCB({name:'checkout.completed'})});
await p.waitForTimeout(4500);ok('Premium appears after paying',await p.evaluate(()=>entOn()&&isPro()));
await p.evaluate(()=>{window.OPENED.length=0;paywall()});await press(p);ok('no second purchase',!(await opened(p)).length);
await c0(p);
await p.evaluate(()=>{localStorage.setItem('lf.ent',JSON.stringify({u:ACC.user.uid,until:Date.now()+864e6,fam:false,ends:true,t:Date.now()}));S.proUntil=0;S.trial=0;CFG.freeUntil=0;proSheet()});await p.waitForTimeout(500);ok('cancelled shows an end date',/ألغيت التجديد/.test(await text(p))&&!/يتجدد تلقائيًا/.test(await text(p)));
await p.evaluate(()=>{window.OPENED=[];PLFAM='fam';PLSEL='m';paywall()});await press(p);ok('individual to family is explained',/تغيير الخطة/.test(await text(p))&&!(await opened(p)).length);
ok('family group asks only for paid days',await p.evaluate(async()=>{const paid=Date.now()+5*864e5;localStorage.setItem('lf.ent',JSON.stringify({u:ACC.user.uid,until:paid,fam:true,t:Date.now()}));S.famPlan=1;S.pro=1;S.famOf='';S.proUntil=Date.now()+40*864e5;S.famSync=0;let got=0;ACC.famOpen=async u=>{got=u};await famTick(true);return got===paid}));
for(const w of [320,360,412]){await p.setViewportSize({width:w,height:700});await p.goto('http://localhost:8765/pricing.html');ok('prices fit '+w,await p.evaluate(()=>{const b=document.querySelector('.why').getBoundingClientRect();return [...document.querySelectorAll('.pl div,.buy')].every(e=>{const r=e.getBoundingClientRect();return r.left>=b.left&&r.right<=b.right})}))}
console.log(n+' checks, '+bad+' failed',er);await b.close();process.exit(bad||er.length?1:0)})().catch(e=>{console.log('CRASH',e.message.slice(0,300));process.exit(1)});
