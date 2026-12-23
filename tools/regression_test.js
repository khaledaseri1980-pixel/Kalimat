const {chromium}=require('playwright');const SP='/tmp/';
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:420,height:860}});const errs=[];p.on('pageerror',e=>errs.push(e.stack.split('\n').slice(0,2).join('|')));
await p.addInitScript(()=>{const store={};const sample=async()=>({text:''});window.__prompts=[];
  sample.json=async x=>{__prompts.push(x);await new Promise(r=>setTimeout(r,100));
   if(x.startsWith('Turn this English text'))return{title_en:'Coffee History',title_ar:'تاريخ القهوة',level:'B1',topic:'hist',sentences:[['Coffee was first found in Ethiopia.','اكتُشفت القهوة أولًا في إثيوبيا.'],['A goat herder noticed his energetic goats.','لاحظ راعي ماعز نشاط ماعزه.'],['Later, traders carried it to Yemen.','لاحقًا، نقلها التجار إلى اليمن.']],focus:['herder','energetic','traders']};
   if(x.startsWith('For each English word')){const ws=x.match(/Words: (.*)/)[1].split(', ');const o={};ws.forEach(w=>o[w]=['معنى','نطق','اسم',2]);return o}
   return{}};
  window.lfHost={use:async n=>n==='db'?{doc:k=>({get:async()=>({exists:!!store[k],data:()=>store[k],metadata:{fromCache:false}}),set:async v=>{store[k]=v}})}:n==='sample'?sample:null}});
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(400);
await p.evaluate(()=>{learnTab='lessons';go('learn')});await p.click('[data-act=genmode][data-v=paste]');
await p.fill('#pastetxt','Coffee was first discovered in Ethiopia, where a goat herder noticed his goats became energetic after eating the berries. Later traders carried it to Yemen.');
await p.click('[data-act=pastelv][data-v=B2]');console.log('kept text',(await p.inputValue('#pastetxt')).length);await p.click('[data-act=pastelv][data-v=auto]');
await p.screenshot({path:SP+'f1.png'});
await p.click('[data-act=paste]');await p.waitForTimeout(800);console.log('paste',await p.evaluate(()=>[V,LESSONS[L.li].en,LESSONS[L.li].lv,LESSONS[L.li].mine,DICT.herder]));
for(let k=0;k<5;k++){if(await p.evaluate(()=>V)!=='lesson')break;const t=await p.evaluate(()=>T.target);await p.keyboard.type(t);await p.waitForTimeout(60);await p.keyboard.press('Enter');await p.waitForTimeout(80)}
console.log('typed',await p.evaluate(()=>V));
// conf
await p.evaluate(()=>{learnTab='test';go('learn')});await p.click('[data-act=conf]');await p.click('[data-act=confgo][data-v=makedo]');await p.screenshot({path:SP+'f2.png'});
await p.click('[data-act=confstart]');for(let i=0;i<5;i++){const k=await p.evaluate(()=>{const q=CF.list[CF.i];return q.opts.indexOf(q.ans)});await p.keyboard.press(String(i===1?(k===0?2:1):k+1));await p.waitForTimeout(60);if(i===1)await p.screenshot({path:SP+'f3.png'});await p.keyboard.press('Enter');await p.waitForTimeout(60)}
console.log('conf',await p.evaluate(()=>[CF.ok,S.conf]));
await p.click('[data-act=confback]');await p.click('[data-act=confgo][data-v=mix]');console.log('mix',await p.evaluate(()=>CF.list.length));
// verb forms, notes
await p.evaluate(()=>{S.boxes.carry='learn';S.boxes.stop='learn';S.boxes.write='learn';wordSheet('write')});await p.evaluate(()=>{document.querySelector('#wnote').closest('details').open=true});await p.fill('#wnote','write a letter');await p.waitForTimeout(700);await p.screenshot({path:SP+'f4.png'});
console.log('forms',await p.evaluate(()=>['stop','carry','write','die','visit','make','begin','fix','open'].map(w=>JSON.stringify(verbForms(w))).join('\n')));
console.log('note',await p.evaluate(()=>S.notes));await p.click('[data-act=closeSheet]');
// phrases
await p.evaluate(()=>{learnTab='boxes';boxTab='phr';go('learn')});console.log('phrases',await p.$$eval('.phr',e=>e.length));await p.screenshot({path:SP+'f5.png'});
await p.evaluate(()=>{boxTab='learn';render()});console.log('notemark',await p.$$eval('.nmark',e=>e.length));
// coins and shields survive a reload
await p.evaluate(()=>{S.shields=3;S.gems=7;save(true)});await p.reload();await p.waitForTimeout(800);{const v=await p.evaluate(()=>[S.shields,S.gems]);if(v[0]!==3||v[1]!==7)errs.push('coins or shields lost on reload '+v)}
console.log('errors',errs);await b.close()})();
