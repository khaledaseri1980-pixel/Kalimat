const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const issues=new Set();
for(const seed of ['new','used']){
 const p=await b.newPage({viewport:{width:390,height:800}});let cur='';
 p.on('pageerror',x=>issues.add(seed+' JS ['+cur+'] '+x.message.slice(0,160)));
 p.on('console',m=>{if(m.type()==='error'&&!/firebase|net::|Failed to load/.test(m.text()))issues.add(seed+' console ['+cur+'] '+m.text().slice(0,150))});
 p.on('dialog',d=>d.dismiss());
 await p.goto('http://localhost:8765/');await p.waitForTimeout(800);
 await p.evaluate(seed=>{S.onb=1;if(seed==='used'){LESSONS.slice(0,30).forEach(l=>S.done[l.id]={acc:96,best:96,at:Date.now()});['water','house','travel','quickly','borrow','decide'].forEach(w=>{S.boxes[w]='learn';S.added[w]=Date.now()-9e8});S.gems=25}save(true)},seed);
 await p.reload();await p.waitForTimeout(1200);
 for(const v of ['home','lessons','learn','stats','settings']){
  await p.evaluate(v=>{closeSheet&&closeSheet();go(v)},v).catch(()=>{});await p.waitForTimeout(300);
  const acts=await p.evaluate(()=>[...new Set([...document.querySelectorAll('[data-act]')].filter(e=>e.offsetParent).map(e=>e.dataset.act))]);
  for(const a of acts){if(/del|reset|wipe|out|logout|sbx|devnew|signin|google|share|buy|pay|offaud|exp|imp/i.test(a))continue;
   cur=v+':'+a;
   await p.evaluate(([v,a])=>{try{closeSheet()}catch(e){}go(v);const e=[...document.querySelectorAll('[data-act="'+a+'"]')].find(e=>e.offsetParent);if(e)e.click()},[v,a]).catch(x=>issues.add(seed+' eval '+cur+' '+x.message.slice(0,100)));
   await p.waitForTimeout(250);
   // click sub-buttons inside opened sheet once
   const sub=await p.evaluate(()=>[...document.querySelectorAll('#sheet [data-act],.sheet [data-act]')].filter(e=>e.offsetParent).map(e=>e.dataset.act).filter(a=>!/del|reset|wipe|out|share|buy|pay|google|signin|exp|imp/i.test(a)).slice(0,8));
   for(const s of sub){cur=v+':'+a+'>'+s;await p.evaluate(s=>{const e=[...document.querySelectorAll('[data-act="'+s+'"]')].find(e=>e.offsetParent);if(e)e.click()},s).catch(()=>{});await p.waitForTimeout(120)}
   const t=await p.evaluate(()=>[...document.querySelectorAll('body *')].filter(e=>e.offsetParent&&e.children.length===0&&/\bundefined\b|\bNaN\b|\[object|\bnull\b/.test(e.textContent)).slice(0,2).map(e=>e.textContent.slice(0,60)));
   if(t.length)issues.add(seed+' text ['+cur+'] '+JSON.stringify(t));
  }}
 await p.close()}
console.log([...issues].join('\n')||'none');await b.close()})();
