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
// ชุดทดสอบแยก (harness สด ไม่โดน stub ของ backend.test.js)
const ok=(c,m)=>{ if(!c) global.__fail=1; console.log((c?'✅':'❌')+' '+m); };
const run=s=>vm.runInContext(s,ctx);
vm.runInContext("var __mc=0; moneySave_=t=>{ const m=Object.assign({id:t.id||('m'+(++__mc))},t); const i=__M.findIndex(x=>x.id===m.id); if(i>-1)__M[i]=m; else __M.push(m); return m; };", ctx);
// 🐞 เว็บหารในกลุ่มส่ง error ได้ (ไม่ต้องล็อกอิน · จำกัดจำนวน)
{ ctx.__cache=cache; run("CacheService={getScriptCache:()=>({get:k=>__cache[k]??null,getAll:()=>({}),put:(k,v)=>__cache[k]=v,putAll:()=>{},remove:k=>delete __cache[k]})}"); const got=[]; ctx.__CE=got; run('clientErr_=(b,w)=>{__CE.push([w,b.msg]);return {};}');
  run('hkApi_')({action:'hk_err',msg:'boom',page:'hk'}); ok(got.length===1&&got[0][0]==='w:?'&&got[0][1]==='boom','เว็บ: error ถูกส่งเข้า ErrLog แม้ยังไม่ล็อกอิน');
  for(let i=0;i<150;i++) run('hkApi_')({action:'hk_err',msg:'x'+i}); ok(got.length===100,'เว็บ: error แบบไม่ล็อกอิน ไม่เกิน 100/วัน ('+got.length+')'); }
// ↩️ จดรับคืนในแอปแล้ว: เว็บยกเลิก/ตีกลับไม่ได้ · ลบรายการรับคืนในแอป = แถวกลับเป็นยังไม่จ่าย
{ run("grpCfg_=()=>({G1:{seen:{Uowner:'นิติ',Ujo:'จอ'},name:'แก๊ง'}})"); const me2={uid:'Uowner',disp:'นิติ'}; const r=run('hkCreate_')(me2,{gid:'G1',g:{}},{title:'ชาบูแอป',totalS:20000,mode:'custom',payerShareS:10000,members:[{uid:'Ujo',amtS:10000}]});
  run('hkView_=()=>({})'); r.bill={id:Object.values(B).find(x=>x.title==='ชาบูแอป').id};
  let b=run('grpBill_')(r.bill.id); const d=O.find(x=>x.id===b.owe.debts.Ujo); d.payments=[{id:'pa',date:'2026-12-03',amount:100}]; d.status='done'; run('oweSave_')([d]); run('oweSyncGroup_')([d]);
  b=run('grpBill_')(r.bill.id); ok(b.members[0].st==='ok'&&b.members[0].owePay==='app','แอปจดรับคืนครบ = บิลติ๊กได้เงินแล้ว');
  let err=''; try{ run('hkOk_')(me2,b,{k:'Ujo',undo:1}); }catch(e){ err=e.message; } ok(/จดรับคืน/.test(err),'เว็บยกเลิกได้เงินไม่ได้ ถ้าจดรับคืนในแอปแล้ว');
  err=''; try{ run('hkOk_')(me2,run('grpBill_')(r.bill.id),{k:'Ujo',reject:'none'}); }catch(e){ err=e.message; } ok(/จดรับคืน/.test(err),'เว็บตีกลับไม่ได้ ถ้าจดรับคืนในแอปแล้ว');
  const d2=O.find(x=>x.id===d.id); d2.payments=[]; d2.status='open'; run('oweSave_')([d2]); run('oweSyncGroup_')([d2]);
  ok(run('grpBill_')(r.bill.id).members[0].st==='wait','ลบรายการรับคืนในแอป = บิลกลับเป็นยังไม่จ่าย'); }
// 🔐 คนนอกบิลกดจ่ายเผื่อแถวคนอื่นไม่ได้
{ run("grpCfg_=()=>({G1:{seen:{Uowner:'นิติ',Ujo:'จอ',Uam:'แอม'},name:'แก๊ง'}})"); const r0=run('hkCreate_')({uid:'Uowner',disp:'นิติ'},{gid:'G1',g:{}},{title:'นอกบิล',totalS:20000,mode:'custom',payerShareS:10000,members:[{uid:'Ujo',amtS:10000}]}); const r={bill:{id:Object.values(B).find(b=>b.title==='นอกบิล').id}};
  let err=''; try{ run('hkPaid_')({uid:'Uam',disp:'แอม'},run('grpBill_')(r.bill.id),{for:['Ujo']}); }catch(e){ err=e.message; }
  ok(/ไม่ได้อยู่ในบิล/.test(err) && run('grpBill_')(r.bill.id).members[0].st==='wait','คนนอกบิลจ่ายเผื่อไม่ได้'); }
// 📨 ส่งเข้ากลุ่มแบบประหยัดโควตา: กลุ่มใหญ่ = รอตอบกลับ · กลุ่มเล็กไม่เกินวันละ 2 ครั้ง · นับข้อความตามจำนวนคน
{ const sent=[]; ctx.__SENT=sent; run("grpCfg_=()=>({G1:{seen:{},name:'แก๊ง',on:true},G2:{seen:{},name:'เล็ก',on:true}}); line_=(p,x)=>{ __SENT.push([p,x.to]); }; grpSize_=g=>g==='G1'?20:5;");
  for(const k in cache) delete cache[k]; delete store.GRP_PENDQ;
  ok(run('grpPush_')('G1',[{type:'text',text:'บิลประจำ'}],'rec')===false && sent.length===0,'กลุ่ม 20 คน: ไม่ส่งเอง');
  ok(run('grpPendQ_')().G1.length===1,'กลุ่ม 20 คน: เก็บเข้าคิวรอตอบกลับ');
  ok(run('grpPush_')('G2',[{type:'text',text:'a'}],'nag')&&run('grpPush_')('G2',[{type:'text',text:'b'}],'nag')&&!run('grpPush_')('G2',[{type:'text',text:'c'}],'podium'),'กลุ่มเล็ก: ส่งเองได้วันละ 2 ครั้ง ครั้งที่ 3 รอตอบกลับ');
  ok(run('grpPendTake_')('G1').length===1 && !run('grpPendQ_')().G1,'มีคนพิมพ์ในกลุ่ม = ดึงข้อความที่รอออกไปตอบ');
  delete store.PUSH_USE; run('pushUse_')('nag','G1',20); run('pushUse_')('friend','',1); const u=JSON.parse(store.PUSH_USE);
  ok(u.t===21 && u.g.G1.n===20 && u.k.nag===20 && u.k.friend===1,'นับข้อความ: กลุ่ม 20 คน = 20 · รายคน = 1'); }

process.on('exit',()=>{ if(global.__fail) process.exitCode=1; });
// 🤝 จ่ายแทนคนอื่น (เจ้าของสั่ง 14 ธ.ค. 2569): รายจ่ายในแอป = แค่ส่วนของเรา · ที่จ่ายแทน = เขาค้างเรา ติดหมวดของบิล
{ run("grpCfg_=()=>({G1:{seen:{Uowner:'นิติ',Ujo:'จอ',Upay:'CH'},name:'แก๊ง'}}); hkView_=()=>({});");
  const own='Uowner';
  // ก) เพื่อนจ่ายก่อน เราอยู่ในบิล + จ่ายแทน P nut (คนนอกกลุ่ม) — แบบบิลค่าคอร์ทจริง
  const m0=M.length, o0=O.length;
  run('hkCreate_')({uid:'Upay',disp:'CH'},{gid:'G1',g:{}},{title:'ค่าคอร์ทจริง',cat:'sport',totalS:72000,mode:'custom',payerShareS:24000,members:[{uid:own,amtS:24000},{name:'P nut',amtS:17500,byUid:own},{uid:'Ujo',amtS:6500}]});
  const b=Object.values(B).find(x=>x.title==='ค่าคอร์ทจริง');
  const cov=b.members.find(m=>m.name==='P nut');
  ok(cov && cov.by && cov.by.uid===own,'บิลตั้ง "เราจ่ายแทน P nut" ได้ (by = เรา)');
  const exp=M.slice(m0).filter(x=>/ค่าคอร์ทจริง/.test(x.note));
  ok(exp.length===1 && Math.round(exp[0].amount*100)===24000 && exp[0].cat==='ออกกำลังกาย','รายจ่ายในแอป = ส่วนของเรา 240 เท่านั้น หมวด ออกกำลังกาย ('+exp.map(x=>x.amount+' '+x.cat)+')');
  const ds=O.slice(o0).filter(d=>d.gbill===b.id);
  const toPayer=ds.find(d=>d.dir==='me'), pnut=ds.find(d=>d.dir==='they');
  ok(toPayer && Math.round(toPayer.amount*100)===41500,'เราค้างคนจ่ายก่อนเต็มยอดที่เราดูแล 415');
  ok(pnut && pnut.person==='P nut' && Math.round(pnut.amount*100)===17500 && pnut.cat==='ออกกำลังกาย','P nut ค้างเรา 175 ติดหมวด ออกกำลังกาย');
  // ข) เราจ่ายก่อน + จ่ายแทนจอ
  const m1=M.length, o1=O.length;
  run('hkCreate_')({uid:own,disp:'นิติ'},{gid:'G1',g:{}},{title:'ชาบูจ่ายแทน',cat:'food',totalS:60000,mode:'custom',payerShareS:20000,members:[{uid:'Ujo',amtS:20000,byUid:own},{name:'บอส',amtS:20000}]});
  const b2=Object.values(B).find(x=>x.title==='ชาบูจ่ายแทน');
  const e2=M.slice(m1).filter(x=>/ชาบูจ่ายแทน/.test(x.note));
  ok(e2.length===1 && Math.round(e2[0].amount*100)===20000 && e2[0].cat==='อาหาร','เราจ่ายก่อน: รายจ่าย = ส่วนของเรา 200 หมวด อาหาร');
  const jo=O.slice(o1).find(d=>d.gbill===b2.id && d.person==='จอ');
  ok(jo && jo.dir==='they' && Math.round(jo.amount*100)===20000 && /จ่ายแทน/.test(jo.title),'จอ (ที่เราจ่ายแทน) ค้างเรา 200');
  // ค) ลบบิล = ค้างกันที่จ่ายแทนหายด้วย
  run('hkVoidBill_')(run('grpBill_')(b2.id));
  ok(!O.some(d=>d.gbill===b2.id && d.status!=='void' && d.dir==='they' && d.person==='จอ'),'ลบบิล = ค้างกันจ่ายแทนหายตาม');
}
// 👁 เลือกช่องทางรับเงินที่ให้เพื่อนเห็น (เรื่องที่ผู้ใช้แจ้ง · 14 ธ.ค. 2569)
{ const pay=(u)=>run('hkPayHide_')({qr:'000201x',pp:'',qrImg:false,bank:{code:'kbank',acct:'1234567890'}},u);
  ok(pay('').qr && pay('').bank,'ไม่ซ่อน = เห็นทั้ง QR และบัญชี');
  ok(!pay('qr').qr && pay('qr').bank,'ซ่อน QR = เห็นแค่บัญชี');
  ok(pay('bank').qr && !pay('bank').bank,'ซ่อนบัญชี = เห็นแค่ QR');
  const only=run('hkPayHide_')({qr:'000201x',pp:'',qrImg:false,bank:null},'qr'); ok(only.qr,'มีช่องทางเดียว = ซ่อนไม่ได้ (เพื่อนต้องมีทางโอน)'); }
// 📣 ข่าวเรื่องที่แจ้ง: ไม่ต้องแอดเพื่อน เห็นในเว็บครั้งถัดไป · ยังไม่แอด = ไม่ส่งการ์ด + ชวนแอด
{ delete store.FB_NEWS;
  run('fbNewsAdd_')('Ufb1',{id:'F1',kind:'bug',st:'done',n:1}); run('fbNewsAdd_')('Ufb1',{id:'F1',kind:'bug',st:'done',n:1});
  ok(run('fbNewsOf_')('Ufb1').length===1 && run('fbNewsOf_')('Ufb1')[0].n===1,'แก้แล้ว = มีข่าว 1 เรื่อง (กดซ้ำไม่ซ้ำ) พร้อมจำนวนตั๋ว');
  run('fbNewsSeen_')('Ufb1'); ok(!run('fbNewsOf_')('Ufb1').length,'เปิดดูแล้ว = ป้ายหาย');
  ctx.__OAF=false; run("oaFriend_=u=>__OAF; pushFunOk_=()=>true; aiTake_=()=>true; fbSheet_=()=>({appendRow(){}}); hkFolder_=()=>null; line_=()=>{ throw new Error('ไม่ควรส่ง'); };");
  const r=run('fbSave_')({kind:'bug',text:'ปุ่มค้าง'},{src:'web',uid:'Ufb2',name:'ต้น'});
  ok(!r.thanked && /912spdex/.test(r.oaAdd||''),'ยังไม่แอดเพื่อน = ไม่ส่งการ์ด (ไม่หลอกว่าจะบอกใน LINE) + ปุ่มชวนแอด'); }
