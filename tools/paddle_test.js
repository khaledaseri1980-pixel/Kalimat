/* Paddle notifications against a fake Google and Firestore. Runs the real server code; no network. */
const fs=require('fs'),path=require('path'),crypto=require('crypto');
(async()=>{const W=await import('data:text/javascript,'+encodeURIComponent(fs.readFileSync(path.join(__dirname,'../server/worker.js'),'utf8')));
let n=0,bad=0;const ok=(label,c)=>{n++;if(!c){bad++;console.log('FAIL',label)}};
const DB=new Map();let ver=0,failWrite=false;
const res=(status,j)=>({ok:status<300,status,json:async()=>j,text:async()=>JSON.stringify(j)});
global.fetch=async(url,o={})=>{if(url.includes('oauth2'))return res(200,{access_token:'x',expires_in:3600});
  const p=url.split('/documents')[1];
  if(p===':commit'){if(failWrite)return res(503,{});const {writes}=JSON.parse(o.body);
    for(const w of writes){const cur=DB.get(w.update.name),c=w.currentDocument;if(c.exists===false?cur:!cur||cur.updateTime!==c.updateTime)return res(409,{error:'ABORTED'})}
    for(const w of writes){const cur=DB.get(w.update.name);DB.set(w.update.name,{fields:{...(w.updateMask&&cur?cur.fields:{}),...w.update.fields},updateTime:'v'+(++ver)})}return res(200,{})}
  const d=DB.get('projects/test/databases/(default)/documents'+p);return d?res(200,d):res(404,{})};
const {privateKey}=crypto.generateKeyPairSync('rsa',{modulusLength:2048,privateKeyEncoding:{type:'pkcs8',format:'pem'},publicKeyEncoding:{type:'spki',format:'pem'}});
const env={PADDLE_WEBHOOK_SECRET:'test_secret',FIREBASE_SA:JSON.stringify({project_id:'test',client_email:'a@b.c',private_key:privateKey})};
const doc=p=>{const d=DB.get('projects/test/databases/(default)/documents/'+p);return d&&Object.fromEntries(Object.entries(d.fields).map(([k,v])=>[k,v.integerValue!==undefined?+v.integerValue:v.booleanValue!==undefined?v.booleanValue:v.stringValue]))};
const DAY=864e5,iso=t=>new Date(t).toISOString(),T=Date.now();let e=0;
const ONE='pri_01mb4qqgwemr2sdzqyrt07xsjt',FAM='pri_01mb4qt0bs816grxpdz1n7xpvq';
const ev=(type,data,at=T)=>({event_id:'evt_test'+(++e),event_type:type,occurred_at:iso(at),data});
const sub=(id,uid,status,start,end,x={},price=ONE)=>({id:'sub_'+id.padEnd(12,'0'),status,custom_data:{uid,plan:'one-m'},items:[{price:{id:price}}],current_billing_period:{starts_at:iso(start),ends_at:iso(end)},...x});
const send=async(event,o={})=>{const body=JSON.stringify(event),ts=Math.floor((o.time||Date.now())/1000),sig=crypto.createHmac('sha256',o.secret||'test_secret').update(ts+':'+body).digest('hex');
  const r=await W.default.fetch(new Request('https://x/paddle/webhook',{method:'POST',body:o.body||body,headers:o.nosig?{}:{'paddle-signature':'ts='+ts+';h1='+sig}}),o.env||env);return [r.status,await r.text()]};
const on=u=>{const d=doc('ent/'+u);return !!d&&d.until>Date.now()};
const A='userAAAAAAAAAA',B='userBBBBBBBBBB',C='userCCCCCCCCCC',D='userDDDDDDDDDD',F='userFFFFFFFFFF';

/* 1: trial starts */
let first=ev('subscription.created',sub('a',A,'trialing',T,T+7*DAY),T-1000);
let r=await send(first);ok('trial starts',r[1]==='on'&&on(A)&&doc('ent/'+A).fam===false);
const u1=doc('ent/'+A).until;r=await send(first);ok('same notice twice',r[1]==='duplicate'&&doc('ent/'+A).until===u1);
/* 2: trial cancelled: stays to the end of the trial, then stops */
r=await send(ev('subscription.updated',sub('a',A,'trialing',T,T+7*DAY,{scheduled_change:{action:'cancel',effective_at:iso(T+7*DAY)}})));ok('cancel keeps the trial days',on(A)&&doc('ent/'+A).until===Date.parse(iso(T+7*DAY)));
r=await send(ev('subscription.canceled',sub('a',A,'canceled',T,T+7*DAY,{canceled_at:iso(T+2000)}),T+2000));ok('cancelled at once stops',doc('ent/'+A).until<=T+2000);
r=await send(ev('subscription.updated',sub('a',A,'active',T,T+30*DAY),T-500));ok('late old notice ignored',r[1]==='old'&&doc('ent/'+A).until<=T+2000);
/* 3: trial ends and the charge succeeds */
await send(ev('subscription.created',sub('b',B,'trialing',T-7*DAY,T),T-7*DAY));
r=await send(ev('transaction.completed',{subscription_id:'sub_b00000000000'}));ok('payment is logged',r[1]==='logged');
r=await send(ev('subscription.updated',sub('b',B,'active',T,T+30*DAY)));ok('charged after trial',on(B)&&doc('ent/'+B).until===Date.parse(iso(T+30*DAY))+DAY);
r=await send(ev('subscription.updated',sub('b',B,'active',T,T+30*DAY,{scheduled_change:{action:'cancel',effective_at:iso(T+30*DAY)}}),T+10));ok('paid then cancelled keeps the month',doc('ent/'+B).until===Date.parse(iso(T+30*DAY)));
/* 4: the charge fails, also when "active" with the new period arrived first */
await send(ev('subscription.created',sub('c',C,'trialing',T-9*DAY,T-2*DAY),T-9*DAY));
await send(ev('subscription.updated',sub('c',C,'active',T-2*DAY,T+28*DAY),T-2*DAY));
r=await send(ev('transaction.payment_failed',{subscription_id:'sub_c00000000000'}));
r=await send(ev('subscription.past_due',sub('c',C,'past_due',T-2*DAY,T+28*DAY),T-2*DAY+1000));ok('failed charge stops',r[1]==='off'&&!on(C));
r=await send(ev('subscription.updated',sub('c',C,'active',T-2*DAY,T+28*DAY)));ok('paid on retry comes back',on(C));
/* failed charge while paid time remains */
await send(ev('subscription.created',sub('d',D,'active',T-29*DAY,T+DAY),T-29*DAY));
await send(ev('subscription.past_due',sub('d',D,'past_due',T+DAY,T+31*DAY)));ok('no cut while paid days remain',on(D)&&doc('ent/'+D).until<=Date.parse(iso(T+DAY))+DAY);
/* family plan, then a full refund */
await send(ev('subscription.created',sub('f',F,'active',T,T+30*DAY,{},FAM),T-100));ok('family plan',on(F)&&doc('ent/'+F).fam===true);
DB.set('projects/test/databases/(default)/documents/fam/'+F,{fields:{until:{integerValue:String(T+30*DAY)}},updateTime:'f1'});
r=await send(ev('adjustment.updated',{subscription_id:'sub_f00000000000',action:'refund',type:'full',status:'approved'}));ok('refund stops, family too',!on(F)&&doc('fam/'+F).until<=Date.now());
await send(ev('subscription.updated',sub('f',F,'active',T,T+30*DAY,{},FAM),T+50));ok('refunded period stays off',!on(F));
/* no account, unknown price */
const before=[...DB.keys()].filter(k=>k.includes('/ent/')).length;
r=await send(ev('subscription.created',sub('g','','active',T,T+30*DAY)));ok('no account',r[1]==='no-account');
r=await send(ev('subscription.created',sub('h','userHHHHHHHHHH','active',T,T+30*DAY,{},'pri_other')));ok('unknown price',r[1]==='unknown-price'&&[...DB.keys()].filter(k=>k.includes('/ent/')).length===before);
/* forged, old and unsigned notices */
const forged=ev('subscription.created',sub('i','userIIIIIIIIII','active',T,T+30*DAY)),size=DB.size;
ok('wrong secret',(await send(forged,{secret:'nope'}))[0]===401);ok('no signature',(await send(forged,{nosig:true}))[0]===401);
ok('changed body',(await send(forged,{body:JSON.stringify(forged).replace('userIIIIIIIIII','userZZZZZZZZZZ')}))[0]===401);
ok('old signature',(await send(forged,{time:Date.now()-36e5}))[0]===401);ok('nothing written by them',DB.size===size);
ok('no secrets set',(await send(forged,{env:{}}))[0]===503);
/* the database is down: Paddle is asked to send again, then it works */
failWrite=true;ok('asks to resend',(await send(forged))[0]===500);failWrite=false;ok('resent works',(await send(forged))[1]==='on');
/* the same notice arriving twice at the same moment */
const twin=ev('subscription.created',sub('j','userJJJJJJJJJJ','active',T,T+30*DAY));
const both=(await Promise.all([send(twin),send(twin)])).map(x=>x[1]).sort();ok('twins count once',both.join()==='duplicate,on');
const ready=async en=>(await W.default.fetch(new Request('https://x/paddle/ready',{method:'POST'}),en)).status;
ok('closed without secrets',await ready({})===503);ok('closed without the stop key',await ready(env)===503);ok('open when set',await ready({...env,PADDLE_API_KEY:'k'})===200);
/* a refund stays refunded even if the person deletes their own record */
const R='userRRRRRRRRRR';await send(ev('subscription.created',sub('r',R,'active',T,T+30*DAY),T-100));
let calls=[],stopOK=true;const base=global.fetch;const kp=await crypto.webcrypto.subtle.generateKey({name:'RSASSA-PKCS1-v1_5',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['sign','verify']);
const jwk={...await crypto.webcrypto.subtle.exportKey('jwk',kp.publicKey),kid:'k1'};
global.fetch=async(url,o={})=>{if(url.includes('securetoken@'))return res(200,{keys:[jwk]});
  if(url.includes('api.paddle.com')){calls.push(url);return url.endsWith('/cancel')?res(stopOK?200:400,{}):res(200,{data:{status:'active'}})}
  if(url.endsWith(':runQuery')){const u=JSON.parse(o.body).structuredQuery.where.fieldFilter.value.stringValue;return res(200,[...DB].filter(([k,v])=>k.includes('/paddle_subs/')&&v.fields.uid.stringValue===u).map(([k])=>({document:{name:k}})))}
  return base(url,o)};
env.PADDLE_API_KEY='key';env.OWNER_EMAIL='boss@x.y';
const back=ev('adjustment.updated',{subscription_id:'sub_r00000000000',action:'refund',type:'full',status:'approved'});
stopOK=false;ok('refund: stop fails, sent again',(await send(back))[0]===500);stopOK=true;r=await send(back);ok('refund stops the charges',!on(R)&&calls.some(c=>c.endsWith('sub_r00000000000/cancel')));
DB.delete('projects/test/databases/(default)/documents/ent/'+R);await send(ev('subscription.updated',sub('r',R,'active',T,T+30*DAY),T+50));ok('refunded stays off after own record is deleted',!on(R));
/* deleting an account */
const b=x=>Buffer.from(JSON.stringify(x)).toString('base64url');
const tok=async(uid,x={})=>{const s=Math.floor(Date.now()/1000),h=b({alg:'RS256',kid:'k1'})+'.'+b({aud:'test',iss:'https://securetoken.google.com/test',sub:uid,iat:s,exp:s+3600,...x});
  return h+'.'+Buffer.from(await crypto.webcrypto.subtle.sign('RSASSA-PKCS1-v1_5',kp.privateKey,Buffer.from(h))).toString('base64url')};
const del=async(t,q='')=>{calls=[];const x=await W.default.fetch(new Request('https://x/paddle/cancel'+q,{method:'POST',headers:t?{authorization:'Bearer '+t}:{}}),env);return [x.status,await x.text()]};
ok('no token',(await del())[0]===401);ok('forged token',(await del((await tok(B)).slice(0,-8)+'AAAAAAAA'))[0]===401);ok('expired token',(await del(await tok(B,{exp:1})))[0]===401);
r=await del(await tok(B));ok('own subscription stopped',r[1]==='stopped'&&calls.length===1&&calls[0].includes('sub_b'));
r=await del(await tok(B),'?uid='+C);ok('not someone else',r[0]===403&&!calls.length);
r=await del(await tok('ownerOOOOOOOO',{email:'boss@x.y',email_verified:true}),'?uid='+C);ok('owner may',r[1]==='stopped'&&calls[0].includes('sub_c'));
r=await del(await tok('userNNNNNNNNNN'));ok('nothing to stop',r[1]==='none');
stopOK=false;ok('stop fails, account kept',(await del(await tok(B)))[0]===502);delete env.PADDLE_API_KEY;ok('no key, account kept',(await del(await tok(B)))[0]===502);
const man=async h=>(await W.default.fetch(new Request('https://x/paddle/manage',{method:'POST',headers:h}),{...env,PADDLE_API_KEY:'k'})).status;
ok('manage needs sign-in',await man({})===401&&await man({authorization:'Bearer a.b.c'})===401);
{const U='userRENEW00001',S1=T+DAY;
await send(ev('subscription.created',sub('renew9',U,'active',T-29*DAY,S1,{},FAM),T-29*DAY));
DB.set('projects/test/databases/(default)/documents/fam/'+U,{fields:{until:{integerValue:String(S1+DAY)}},updateTime:'r1'});
await send(ev('subscription.updated',sub('renew9',U,'active',S1,S1+30*DAY,{},FAM),T+100));ok('renewal extends the family',doc('fam/'+U).until===doc('ent/'+U).until&&doc('fam/'+U).until>T+30*DAY);ok('renews',doc('ent/'+U).ends===false);
await send(ev('subscription.updated',sub('renew9',U,'active',S1,S1+30*DAY,{scheduled_change:{action:'cancel',effective_at:iso(S1+30*DAY)}},FAM),T+200));ok('cancelled is marked ending',doc('ent/'+U).ends===true)}
console.log(n+' checks, '+bad+' failed');process.exit(bad?1:0)})();
