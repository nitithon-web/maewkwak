const fs=require('fs'), vm=require('vm');
const src=fs.readFileSync(process.argv[2] || require('path').join(__dirname,'..','out','รหัส.gs'),'utf8');
const store={LINE_USER_ID:'Uowner'}, cache={};
const ctx={console, Math, JSON, Date, Object, Array, String, Number, RegExp, Error, Set, Map, Buffer,
 PropertiesService:{getScriptProperties:()=>({getProperty:k=>store[k]??null,setProperty:(k,v)=>store[k]=v,deleteProperty:k=>delete store[k],getProperties:()=>({...store})})},
 CacheService:{getScriptCache:()=>({get:k=>cache[k]??null,getAll:()=>({}),put:(k,v)=>cache[k]=v,putAll:()=>{},remove:k=>delete cache[k]})},
 Utilities:{getUuid:()=>Math.random().toString(16).slice(2)+Math.random().toString(16).slice(2),formatDate:(d,tz,f)=>tz==='UTC'&&f==='yyyy-MM-dd'?d.toISOString().slice(0,10):'2026-12-03',newBlob:s=>({getBytes:()=>Buffer.from(s)})},
 LockService:{getScriptLock:()=>({hasLock:()=>false,tryLock:()=>true,releaseLock(){}}),getUserLock:()=>({tryLock:()=>true,releaseLock(){}})}, SpreadsheetApp:{}, DriveApp:{}, UrlFetchApp:{}, ContentService:{}, ScriptApp:{}, Session:{}, Logger:{log(){}}};
vm.createContext(ctx); vm.runInContext(src, ctx);
const L=[],O=[],M=[],P=[],B={};
Object.assign(ctx,{__L:L,__O:O,__M:M,__P:P,__B:B});
vm.runInContext(`
lnkRows_=()=>__L.map((r,i)=>Object.assign(JSON.parse(JSON.stringify(r)),{_row:i+2}));
lnkSave_=(x)=>{ if(!x.id) x.id='L'+Math.random().toString(36).slice(2,10); const i=__L.findIndex(r=>r.id===x.id); const c=JSON.parse(JSON.stringify(x)); delete c._row; if(i>-1) __L[i]=c; else __L.push(c); return x; };
lnkDel_=x=>{ const i=__L.findIndex(r=>r.id===x.id); if(i>-1) __L.splice(i,1); };
oweAll_=()=>JSON.parse(JSON.stringify(__O)); oweDelete_=ids=>{ for(const id of [].concat(ids)){const i=__O.findIndex(d=>d.id===id); if(i>-1)__O.splice(i,1);} };
oweSave_=docs=>{ [].concat(docs).forEach(d=>{const i=__O.findIndex(x=>x.id===d.id); if(i>-1)__O[i]=JSON.parse(JSON.stringify(d)); else __O.push(JSON.parse(JSON.stringify(d)));}); return docs; };
moneySave_=t=>{ const m=Object.assign({id:t.id||('m'+__M.length)},t); const i=__M.findIndex(x=>x.id===m.id); if(i>-1)__M[i]=m; else __M.push(m); return m; };
moneyDelete_=id=>{const i=__M.findIndex(x=>x.id===id); if(i>-1)__M.splice(i,1);}; moneyAll_=()=>__M;
frNotify_=(u,t)=>__P.push([u,t]); frOa_=()=>({}); frCode_=()=>'c'; frUrl_=()=>'u';
hkUsers_=()=>({Uowner:{name:'นิติ'},Ujo:{name:'จอ'},Uam:{name:'แอม'}}); todayStr_=()=>'2026-12-03'; stamp_=()=>'2026-12-03 10:00';
grpCfg_=()=>({G1:{seen:{Uowner:'นิติ',Ujo:'จอ',Uam:'แอม',Uaaa1:'ก',Ubbb2:'ข'},name:'แก๊ง'}});
grpSave_=b=>{__B[b.id]=JSON.parse(JSON.stringify(b));}; grpBill_=id=>__B[id]?JSON.parse(JSON.stringify(__B[id])):null; grpRows_=()=>Object.values(__B);
grpHistAdd_=()=>{}; grpPodiumPush_=()=>{}; gachaPodium_=()=>{}; gachaPayEvent_=()=>[]; gachaStat_=()=>{}; gachaChance_=()=>null; hkCardFlex_=()=>({});
`, ctx);
vm.runInContext("var __mc=0; moneySave_=t=>{ const m=Object.assign({id:t.id||('m'+(++__mc))},t); const i=__M.findIndex(x=>x.id===m.id); if(i>-1)__M[i]=m; else __M.push(m); return m; };", ctx);
// 🎲 สุ่มลำดับการใช้งานบิลกลุ่มหลายพันแบบ แล้วเช็กว่าค้างกัน/รายจ่ายในแอปเจ้าของตรงกับบิลเสมอ
vm.runInContext(`hkView_=()=>({}); grpCreditBack_=()=>{}; grpCreditOf_=()=>0; hkUser_=()=>({}); hkPayInfo_=()=>({}); pushCard_=()=>{}; oaCard_=()=>({}); grpHall_=()=>[];`, ctx);
const run=s=>vm.runInContext(s,ctx);
let seed=+(process.argv[3]||1); const rnd=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;}; const pick=a=>a[Math.floor(rnd()*a.length)];
const OWN='Uowner', PEOPLE=['Ujo','Uam','Uaaa1'], NAME={Uowner:'นิติ',Ujo:'จอ',Uam:'แอม',Uaaa1:'ก'};
const errs=[]; let steps=0;
const meOf=u=>({uid:u,disp:NAME[u],name:NAME[u]}), grp={gid:'G1',g:{}};
function check(tag){
  const bills=Object.values(B), oweIds=new Set(O.map(d=>d.id));
  for(const b of bills){
    if(b.status==='void'){ const live=O.filter(d=>d.gbill===b.id&&d.status!=='void'); if(live.length) errs.push(tag+' บิลลบแล้วแต่ยังมีค้างกัน '+b.id); continue; }
    if(!b.owe){ if(b.payer.uid===OWN||b.members.some(m=>m.uid===OWN)) errs.push(tag+' บิลไม่มี owe '+b.id); continue; }
    if(b.payer.uid===OWN){
      for(const m of b.members){ const id=b.owe.debts[m.k]; const d=O.find(x=>x.id===id);
        if(!d){ errs.push(tag+' ไม่มีค้างกันของ '+m.name+' '+b.id); continue; }
        if(Math.round(d.amount*100)!==m.amtS) errs.push(tag+' ยอดไม่ตรง '+m.name+' '+d.amount+' vs '+m.amtS);
        const left=Math.round(d.amount*100)-Math.round((d.payments||[]).reduce((t,p)=>t+p.amount,0)*100);
        if((m.st==='ok')!==(d.status==='done')) errs.push(tag+' สถานะไม่ตรง '+m.name+' st='+m.st+' doc='+d.status+' left='+left+' '+b.id);
        if(left<0) errs.push(tag+' คืนเกิน '+m.name);
      }
      const ms=M.filter(x=>[].concat(b.owe.money||[]).includes(x.id)); const sum=ms.reduce((t,x)=>t+Math.round(x.amount*100),0);
      if(sum!==(b.payer.shareS||0)) errs.push(tag+' รายจ่ายส่วนเรา '+sum+' vs '+b.payer.shareS+' '+b.id);
      const sp=O.find(x=>x.id===b.owe.split); if(!sp) errs.push(tag+' ไม่มี split');
    } else {
      const mine=b.members.filter(m=>m.uid===OWN); const id=mine.length&&b.owe.debts[mine[0].k], d=O.find(x=>x.id===id);
      if(!d){ errs.push(tag+' ไม่มีค้างกันฝั่งเราค้างเขา'); continue; }
      const due=mine.some(m=>m.st==='wait'); if(due===(d.status==='done')) errs.push(tag+' เราค้างเขา สถานะไม่ตรง st='+mine.map(m=>m.st)+' doc='+d.status);
    }
  }
  // ค้างกันลอย: อ้างบิลที่ไม่มีอยู่ หรือมีหลายใบซ้ำแถวเดียว
  const ref={}; O.filter(d=>d.kind==='debt'&&d.gbill&&d.status!=='void').forEach(d=>{ const b=B[d.gbill]; if(!b){errs.push(tag+' ค้างกันลอย');return;} if(!b.owe||!Object.values(b.owe.debts||{}).concat(Object.values(b.owe.cover||{})).includes(d.id)) errs.push(tag+' ค้างกันไม่ผูกกับบิล '+d.person+' '+d.title+' '+d.status); });
  // รายจ่ายจากกลุ่มที่ไม่ผูกบิลใดเลย
  const used=new Set(); bills.forEach(b=>b.owe&&[].concat(b.owe.money||[]).forEach(id=>used.add(id)));
  M.filter(x=>/\(กลุ่ม\)/.test(x.note)&&!used.has(x.id)&&!x.keepPaid).forEach(x=>{ const b=bills.find(y=>x.note.startsWith(y.title+' ')); if(!(b&&b.status==='void'&&b.members.some(m=>m.uid===OWN))) errs.push(tag+' รายจ่ายลอย '+x.note+' '+x.amount); });
}
function members(payer){ const ps=[OWN].concat(PEOPLE).filter(u=>u!==payer); const n=1+Math.floor(rnd()*ps.length); return ps.sort(()=>rnd()-.5).slice(0,n); }
function build(payer, list){ const R=100*Math.floor(rnd()*3000)+ (rnd()<.5?Math.floor(rnd()*100):0)+100; const arr=[{k:payer}].concat(list.map(u=>({k:u}))); arr.forEach(x=>x.w=1+Math.floor(rnd()*3)); run('hkSpread_')(R,arr,arr[0],x=>x.w); return {totalS:R,payerShareS:arr[0].amtS,members:arr.slice(1).map(x=>({uid:x.k,amtS:x.amtS})).filter(x=>x.amtS>0)}; }
let nb=0;
for(let iter=0; iter<+(process.argv[4]||4000); iter++){
  const live=Object.values(B).filter(b=>b.status!=='void');
  const op=live.length<2?'create':pick(['create','told','ok','undoOk','undoPaid','reject','edit','void','appPay','appUnpay','told','ok']);
  const tag='#'+iter+' '+op; global.__hist=global.__hist||[];
  try{
    if(op==='create'){ const payer=rnd()<.6?OWN:pick(PEOPLE); const p=build(payer,members(payer)); if(!p.members.length) continue; run('hkCreate_')(meOf(payer),grp,Object.assign({title:'บิล'+(++nb),mode:'custom'},p)); }
    else { const b=run('grpBill_')(pick(live).id); const m=pick(b.members); __hist.push([iter,op,b.id,m.name,m.st,m.owePay||'']);
      if(op==='told'&&m.st==='wait'){ run('grpSetSt_')(b,[m],'told'); }
      else if(op==='ok'&&m.st!=='ok'){ run('grpSetSt_')(b,[m],'ok'); }
      else if(op==='undoOk'&&m.st==='ok'){ try{ run('hkOk_')(meOf(b.payer.uid),b,{k:m.k,undo:1}); }catch(e){ if(!/จดรับคืน/.test(e.message)) throw e; } }
      else if(op==='undoPaid'&&m.st==='told'&&m.uid){ run('hkPaid_')(meOf(m.uid),b,{undo:1}); }
      else if(op==='reject'&&m.st!=='wait'){ try{ run('hkOk_')(meOf(b.payer.uid),b,{k:m.k,reject:pick(['none','fake'])}); }catch(e){ if(!/จดรับคืน/.test(e.message)) throw e; } }
      else if(op==='appUnpay'&&b.payer.uid===OWN&&b.owe){ const d=O.find(x=>x.id===b.owe.debts[m.k]); const man=d&&(d.payments||[]).filter(p=>!p.gk); if(man&&man.length){ d.payments=d.payments.filter(p=>p!==man[man.length-1]); d.status=Math.round(d.amount*100)-Math.round(d.payments.reduce((t,p)=>t+p.amount,0)*100)>0?'open':'done'; run('oweSave_')([d]); run('oweSyncGroup_')([d]); } else continue; }
      else if(op==='void'){ run('hkVoidBill_')(b); }
      else if(op==='edit'){ const p=build(b.payer.uid,b.members.map(x=>x.uid)); p.members.forEach(x=>{const pm=b.members.find(y=>y.uid===x.uid); if(pm&&pm.st!=='wait') x.amtS=pm.amtS;}); try{ run('hkCreate_')(meOf(b.payer.uid),null,Object.assign({title:b.title,mode:'custom'},p,{totalS:p.payerShareS+p.members.reduce((t,x)=>t+x.amtS,0)}),b);}catch(e){ if(!/แจ้งจ่ายแล้ว|คืนแล้ว|ยอด|อย่างน้อย 1 คน/.test(e.message)) throw e; } }
      else if(op==='appPay'&&b.payer.uid===OWN&&b.owe&&m.st!=='ok'){ // เจ้าของจดรับคืนครบในแอป
        const d=O.find(x=>x.id===b.owe.debts[m.k]); if(d){ const left=Math.round(d.amount*100)-Math.round((d.payments||[]).reduce((t,p)=>t+p.amount,0)*100); if(left>0){ d.payments=(d.payments||[]).concat([{id:'p'+iter,date:'2026-12-03',amount:left/100}]); d.status='done'; run('oweSave_')([d]); run('oweSyncGroup_')([d]); } } }
      else continue;
    }
    steps++; if(op!=='create'&&typeof b!=='undefined'){} 
  }catch(e){ errs.push(tag+' โยน error: '+e.message); }
  check(tag); if(errs.length) break;
}
if(errs.length&&process.env.DBG){ const id=errs[0].split(' ').pop(); console.log(__hist.filter(h=>h[2]===id).map(h=>h.join(' ')).join('\n')); }
console.log((errs.length?'❌ ':'✅ ')+'สุ่ม '+steps+' ขั้น บิล '+nb+' ใบ (seed '+(process.argv[3]||1)+')'+(errs.length?'\n'+errs.slice(0,5).join('\n'):''));
process.exitCode=errs.length?1:0;
