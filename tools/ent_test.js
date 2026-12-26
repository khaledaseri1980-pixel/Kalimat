/* a paid subscription: the learner gets Premium after paying, keeps it offline, and loses it when it ends or is refunded. Needs a server on 8765. */
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const b=await chromium.launch();let bad=0,n=0;const er=[];
const mock=fs.readFileSync(__dirname+'/fb_mock.js','utf8'),src=fs.readFileSync(__dirname+'/../index.html','utf8');
if(!src.includes('const PAYLIVE=false')&&!src.includes('const PAYLIVE=true'))throw Error('PAYLIVE not found');
const html=src.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/,'').replace('const PAYLIVE=false','const PAYLIVE=true');
const c=await b.newContext({serviceWorkers:'block',viewport:{width:360,height:740}});await c.route(u=>u.hostname!=='localhost',r=>r.abort());await c.route('**/vendor/*',r=>r.fulfill({contentType:'text/javascript',body:/app-compat/.test(r.request().url())?mock:''}));
await c.route(u=>u.pathname==='/',r=>r.fulfill({contentType:'text/html',body:html}));
const p=await c.newPage();p.on('pageerror',e=>er.push(e.message.slice(0,120)));await p.goto('http://localhost:8765/manifest.json');
/* what the server wrote for this account; the hourly and daily waits are skipped */
const server=ent=>p.evaluate(ent=>{const d=JSON.parse(localStorage.getItem('_db')||'{}');if(ent)d['ent/me0000000000']=ent;else delete d['ent/me0000000000'];localStorage.setItem('_db',JSON.stringify(d));localStorage.setItem('lf.acc','1');const e=JSON.parse(localStorage.getItem('lf.ent')||'null');if(e){e.t=0;localStorage.setItem('lf.ent',JSON.stringify(e))}},ent);
const open=async()=>{await p.goto('http://localhost:8765/');await p.waitForTimeout(3000)};
const is=async(label,pro,fam)=>{n++;const r=await p.evaluate(()=>[isPro(),!!S.famPlan]);if(r[0]!==pro||(fam!==undefined&&r[1]!==fam)){bad++;console.log('FAIL',label,r)}};
const day=864e5,now=Date.now();
await server(null);await open();await is('never paid',false,false);
await server({until:now+30*day,fam:false});await open();await is('paid',true,false);
await open();await is('paid, reopened',true,false);
await server({until:now+30*day,fam:true});await open();await is('family plan',true,true);
await server({until:now-1000,fam:false});await open();await is('ended or refunded',false,false);
await server({until:now+30*day,fam:false});await open();await is('renewed',true,false);
/* the copy kept on the phone belongs to one account only */
await p.evaluate(()=>localStorage.setItem('lf.own','other0000000'));n++;if(await p.evaluate(()=>entOn())){bad++;console.log('FAIL another account kept the subscription')}
console.log(n+' checks, '+bad+' failed',er);await b.close();process.exit(bad||er.length?1:0)})().catch(e=>{console.log('CRASH',e.message.slice(0,200));process.exit(1)});
