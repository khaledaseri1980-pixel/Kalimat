/* text written by someone else (friends, challengers, support messages) or kept in storage must show as text, never become part of the page.
   Every such value carries a marker; the pages are opened and their buttons pressed, as a learner and as the owner. Needs a server on 8765. */
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const b=await chromium.launch();const er=new Set(),hit=new Set();let pressed=0,seen=0;
const mock=fs.readFileSync(__dirname+'/fb_mock.js','utf8'),src=fs.readFileSync(__dirname+'/../index.html','utf8').replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/,'');
const run=async(owner,P)=>{const c=await b.newContext({serviceWorkers:'block',viewport:{width:360,height:740}});await c.route(u=>u.hostname!=='localhost',r=>r.abort());await c.route('**/vendor/*',r=>r.fulfill({contentType:'text/javascript',body:/app-compat/.test(r.request().url())?mock:''}));
 const html=owner?src.replace(/const isAdm=\(\)=>[^\n]*;\n/,'const isAdm=()=>!!ACC.user;\n'):src;await c.route(u=>u.pathname==='/',r=>r.fulfill({contentType:'text/html',body:html}));
 const p=await c.newPage();p.on('pageerror',e=>er.add(e.message.slice(0,140)));p.on('dialog',d=>d.dismiss());p.on('popup',w=>w.close());await p.goto('http://localhost:8765/manifest.json');await p.evaluate(()=>localStorage.setItem('lf.acc','1'));await p.goto('http://localhost:8765/');await p.waitForTimeout(3000);
 await p.evaluate(P=>{const me='me0000000000',F='friend000000',G='friend111111',n=Date.now(),t=k=>P.replace('K',k),d=JSON.parse(localStorage.getItem('_db')||'{}'),wk=weekKey();
  for(const [u,k] of [[F,'f'],[G,'g']])d['pub/'+u]={name:t(k+'name'),u:t(k+'user'),xp:900,st:3,ls:dayKey(),wd:9,tr:2,fr:t('frame'),gd:t('garden'),wk,wx:500,t:n,on:n,av:t('av')};
  d['frq/x1_'+me]={from:'stranger0000',fromName:t('req'),to:me,st:'pending',t:n};d['frq/'+me+'_'+G]={from:me,to:G,fromName:t('mine'),st:'ok',t:n};
  d['gifts/g1']={from:F,fromName:t('gift'),to:me,gm:5,sh:0,t:n,wk:1};d['famInv/'+F+'_'+me]={from:F,fromName:t('faminv'),to:me,t:n};
  d['fam/'+me]={owner:me,name:t('famown'),until:n+9e8,members:[F],names:{[F]:t('member')},t:n};
  const q=[{k:'mc',w:t('cw'),m:t('cm'),e:t('ce'),c:[t('c1'),t('c2'),'a','b'],a:0}];
  d['challenges/c1']={by:F,to:me,name:t('chname'),toName:t('chto'),st:'pending',s1:-1,s2:-1,t:n,n:1,kind:t('ckind'),q};d['challenges/c2']={by:me,to:F,name:t('n2'),toName:t('to2'),st:'done',s1:1,s2:0,t:n,n:1,q};
  d['tickets/t1']={uid:me,name:t('tkname'),email:t('tkmail'),type:t('tktype'),text:t('tktext'),reply:t('tkreply'),ts:n,rts:n};
  d['ustats/'+F]={name:t('usname'),email:t('usmail'),min:5,les:2,at:n,first:n};d['admlog/a1']={t:n,a:t('loga'),d:t('logd'),who:t('logw'),u:F,name:t('logn')};
  d['codes/ABC']={c:t('code'),days:3,max:5,n:1,t:n,note:t('cnote'),kind:t('codek')};d['ban/'+F]={t:n,name:t('ban')};
  d['grants/'+me+'/g/1']={t:n,gm:1,days:1,note:t('grant'),msg:t('grantm')};
  for(const k of [wk,lbGK()]){d['leaderboard/'+k+'/users/'+F]={name:t('lb'),xp:800,t:n,pro:1,av:1};d['leaderboard/'+k+'/users/'+me]={name:'Sara',xp:10,t:n,pro:0}}
  d['cfg/app']={msg:t('cfgmsg'),ann:{t:t('ann'),id:'a1'},note:t('cfgnote')};localStorage.setItem('_db',JSON.stringify(d));
  Object.assign(S,{onb:1,agr:n,signAsk:1,remAsk:1,uname:'sara_1',nmO:t('nm'),lbOn:1,friends:[{uid:F,name:t('fr')},{uid:G,name:t('fr2')}],msgs:[{t:n,msg:t('msg'),name:t('msgn'),from:F,gm:1,r:0}],
   notes:{the:t('note'),remember:t('note2')},mydict:{zorble:[t('def'),t('defar'),t('pos'),0]},boxes:{zorble:'learn',the:'learn',remember:'know'},added:{zorble:n,the:n,remember:n},groups:[{id:'g1',n:t('group'),w:['the','zorble']}],
   famName:t('famname'),famList:[{uid:F,name:t('famlist')}],disc:{c:t('disc'),pct:10,plan:'all',until:n+9e8},conf:{[t('confw')]:{n:3,ok:0}},mist:{[t('mistw')]:{n:2,t:n}}});save(true);closeSheet()},P);
 await p.reload();await p.waitForTimeout(3500);
 const check=async where=>{const r=await p.evaluate(()=>({h:[...document.querySelectorAll('*')].flatMap(e=>[...e.attributes].filter(a=>a.name==='data-inj').map(a=>e.tagName+' '+a.value+' '+((e.parentElement||{}).className||''))),s:(document.body.innerText.match(/data-inj/g)||[]).length}));seen+=r.s;r.h.forEach(x=>hit.add(where+': '+x.slice(0,90)))};
 const list=sel=>p.evaluate(sel=>[...new Set([...document.querySelectorAll(sel)].filter(e=>e.offsetParent!==null).map(e=>e.dataset.act))],sel).then(a=>a.filter(x=>!/^(accout|accin|wipe|reset|del|reload|update|install|share|export|import|mic|notif|remon|pic|avfile)/i.test(x)));
 const press=(sel,a)=>p.evaluate(([sel,a])=>{const e=[...document.querySelectorAll(sel.replace('[data-act]','[data-act="'+a+'"]'))].find(e=>e.offsetParent!==null);if(!e)return 0;e.click();return 1},[sel,a]).catch(()=>0);
 const end=Date.now()+45000;
 for(const v of ['home','settings','stats','learn','lessons']){if(Date.now()>end)break;const base=async()=>{await p.evaluate(v=>{try{document.querySelectorAll('.cfm-bg').forEach(e=>e.remove());closeSheet();go(v)}catch(e){}},v);await p.waitForTimeout(90)};
  await base();await check(v);
  for(const a of await list('main [data-act],header [data-act]')){if(Date.now()>end)break;await base();if(!await press('main [data-act],header [data-act]',a))continue;pressed++;await p.waitForTimeout(220);await check(v+'>'+a);
   for(const a2 of await list('#host [data-act]')){if(Date.now()>end)break;if(!await press('#host [data-act]',a2))continue;pressed++;await p.waitForTimeout(120);await check(v+'>'+a+'>'+a2);await base();await press('main [data-act],header [data-act]',a);await p.waitForTimeout(120)}}}
 console.log(owner?'owner':'learner',P,'done',Date.now()>end?'(time limit)':'');await c.close()};
await Promise.all([run(false,'"\'><i data-inj=K>'),run(true,'"\'><i data-inj=K>'),run(false,'" data-inj="K'),run(true,'" data-inj="K')]);
console.log(pressed+' buttons pressed, marker shown as text '+seen+' times, '+hit.size+' injections',[...hit].slice(0,25),[...er].slice(0,8));await b.close();process.exit(hit.size?1:0)})().catch(e=>{console.log('CRASH',e.message.slice(0,200));process.exit(1)});
