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
hkUsers_=()=>({Uowner:{name:'นิติ'},Ujo:{name:'จอ'},Uam:{name:'แอม'}}); aiSt_=()=>'1'; todayStr_=()=>'2026-12-03'; stamp_=()=>'2026-12-03 10:00';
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
// 🪙 เหรียญตู้ใหม่ (16 ธ.ค. 2569): ฟรีวันละ 1 เติมเฉพาะ <5 · กิจกรรมเกิน 5 ได้ · ครั้งเดียว/วัน · ดาวรายสัปดาห์
{ const r={a:'Ucoin',d:{gc:{c:4,sc:0,day:'2026-11-20'}}};
  run('gameRefill_')(r); ok(r.d.gc.c===5,'ขาดหลายวัน เติมได้ถึง 5 เท่านั้น');
  r.d.gc.c=7; r.d.gc.day='2026-11-20'; run('gameRefill_')(r); ok(r.d.gc.c===7,'มีเกิน 5 จากกิจกรรม = ไม่ตัด ไม่เติม');
  ok(run('gameEarn_')(r,'jod')===1 && run('gameEarn_')(r,'jod')===0 && r.d.gc.c===8,'จดครบ 3 รายการ +1 ได้ครั้งเดียวต่อวัน (เกิน 5 ได้)');
  ok(run('gameEarn_')(r,'pay')===1 && run('gameEarn_')(r,'streak')===2 && run('gameEarn_')(r,'xx')===0 && r.d.gc.c===11,'จ่ายบิล +1 · ติดกัน 7 วัน +2 · ชนิดอื่นไม่ได้');
  r.d.pt=0; let w=null; for(let i=0;i<2;i++) w=run('gameWeekStar_')(r,'Ucoin','gold'); ok(w&&w.pt===3&&r.d.pt===3,'ดาวครบ 6 ในสัปดาห์ = +3 แต้ม');
  for(let i=0;i<2;i++) run('gameWeekStar_')(r,'Ucoin','g'); ok(r.d.pt===8 && r.d.gc.ws.got.length===2,'ครบ 12 = +5 แต้ม (เหรียญทองจับคู่นับด้วย)');
  run('gameWeekStar_')(r,'Ucoin','gold'); ok(r.d.pt===8,'ขั้นที่ได้แล้วไม่ได้ซ้ำ'); }
// 🧩 จับคู่แมว: กระดานจาก seed เหมือนกันทุกครั้ง · เล่นซ้ำตรวจคะแนน · ผิดกติกา = โมฆะ
{ const a=run('pairNew')(12345).g, b=run('pairNew')(12345).g; ok(a.join()===b.join() && a.length===54,'seed เดียวกัน = กระดานเดียวกัน (54 ไพ่)');
  ok([0,1,2].every(k=>a.filter(x=>x===k).length===6) && [3,4,11].every(k=>a.filter(x=>x===k).length===4),'หน้า 0–2 มีละ 6 · 3–11 มีละ 4');
  const play=(seed,gap)=>{ const s=run('pairNew')(seed), log=[]; let t=0; for(let i=0;i<27;i++){ const p=run('pairFind')(s.g); if(!p) break; t+=gap; log.push({a:p[0],b:p[1],t}); s.g[p[0]]=null; s.g[p[1]]=null; if(s.g.some(x=>x!==null)&&!run('pairFind')(s.g)) run('pairShuffle')(s.g,s.r); } return log; };
  const log=play(777,1500), res=run('pairReplay')(777,log);
  ok(res.ok && res.clear && res.pairs===27 && res.medal==='g' && res.maxC===27,'เก็บหมดไว ต่อคอมโบ = ทอง ('+res.score+' คะแนน)');
  const slow=run('pairReplay')(777,play(777,4200)); ok(slow.ok && slow.clear && slow.maxC===1 && slow.medal==='s' && slow.score<550,'ช้าเกิน 4 วิ/คู่ = ไม่มีคอมโบ · เก็บหมดได้เงิน แต่ไม่ถึงทอง ('+slow.score+')');
  const part=play(777,4200).slice(0,20); const pr=run('pairReplay')(777,part); ok(pr.ok && !pr.clear && pr.score===200 && pr.medal==='','เก็บไม่หมด 20 คู่ ไม่มีคอมโบ = 200 คะแนน ไม่ได้เหรียญ');
  const bad=log.slice(0,3).concat([{a:log[3].a,b:log[5].b,t:log[3].t}]); ok(!run('pairReplay')(777,bad).ok,'ส่งคู่ที่ไม่ใช่คู่ = โมฆะ');
  ok(!run('pairReplay')(777,[{h:1,t:1},{h:1,t:2},{h:1,t:3},{h:1,t:4}]).ok,'ใบ้เกิน 3 = โมฆะ');
  ok(!run('pairReplay')(777,[{a:log[1].a,b:log[1].b,t:5000},{a:log[0].a,b:log[0].b,t:4000}]).ok,'เวลาย้อน = โมฆะ'); }
// 🧩 ธีมจับคู่: วันเทศกาลจริงรอบแรก = แน่นอน · ช่วงเทศกาล 25% · นอกเทศกาล 10% งานวัด · ปกติหมุน 5 แบบไม่ซ้ำ
{ run("todayStr_=()=>'2026-12-25'"); const g={}; ok(run('pairTheme_')(g,()=>0.9).k==='xmas' && run('pairTheme_')(g,()=>0.9).x2===false,'วันคริสต์มาส: รอบแรกได้ธีมคริสต์มาสแน่นอน รอบถัดไปสุ่ม');
  ok(run('pairTheme_')(g,()=>0.2).k==='xmas','ช่วงเทศกาล สุ่มต่ำกว่า 25% = ธีมเทศกาล');
  run("todayStr_=()=>'2027-03-10'"); ok(run('pairTheme_')({},()=>0.05).k==='fair' && run('pairTheme_')({},()=>0.5).x2===false,'นอกเทศกาล <10% = งานวัด ×2 · ที่เหลือธีมปกติ');
  const g2={}, seen=[]; for(let i=0;i<5;i++) seen.push(run('pairTheme_')(g2,()=>0.5).k); ok(new Set(seen).size===5,'ธีมปกติหมุนครบ 5 แบบไม่ซ้ำ');
  run("todayStr_=()=>'2027-02-06'"); ok(run('pairTheme_')({},()=>0.9).k==='cny','ตรุษจีน 2570 (6 ก.พ.) ได้ธีมตรุษจีน');
  run("todayStr_=()=>'2027-09-14'"); ok(run('pairFestNow_')().k==='moon','ไหว้พระจันทร์ช่วงก่อนวันจริงนับเป็นเทศกาล');
  run("todayStr_=()=>'2026-12-03'"); }
// 🧩 จับคู่แมวผ่าน API จริง: หักเหรียญ · เล่นซ้ำตรวจ · ได้แต้ม/ดาว · ตั้งวันจันทรคติ
{ run("todayStr_=()=>'2027-03-10'"); run("gameBoard_=()=>[]"); const ga=(op,b)=>run('gachaApi_')('Upair',op,b||{});
  let al=ga('album').album; const c0=al.gc.c, p0=al.pt||0;
  const st=ga('gstart',{game:'pair',x:1}); ok(st.run.game==='pair' && st.run.seed>0 && st.album.gc.c===c0-1,'เริ่มจับคู่ = หัก 1 เหรียญ ได้ seed + ธีม ('+st.run.theme+')');
  const s=run('pairNew')(st.run.seed), log=[]; let t=0; for(let i=0;i<27;i++){ const p=run('pairFind')(s.g); if(!p) break; t+=1200; log.push({a:p[0],b:p[1],t}); s.g[p[0]]=null; s.g[p[1]]=null; if(s.g.some(x=>x!==null)&&!run('pairFind')(s.g)) run('pairShuffle')(s.g,s.r); }
  ctx.__T=Date.now(); run("Date.now=()=>__T+40000");
  const e=ga('gend',{id:st.run.id,log}); ok(e.result.clear && e.result.medal==='gold' && e.result.pt===(st.run.x2?6:3) && e.album.pt===p0+e.result.pt+((e.result.week||{}).pt||0),'เก็บหมดไว = ทอง ได้แต้ม (×2 ถ้าธีมพิเศษ)');
  const st2=ga('gstart',{game:'pair',x:1}); const g2=run('pairNew')(st2.run.seed).g, bad=g2.findIndex((v,i)=>i&&v!==g2[0]); const e2=ga('gend',{id:st2.run.id,log:[{a:0,b:bad,t:500}]}); ok(e2.result.void && e2.result.pt===0,'บันทึกปลอม = โมฆะ ไม่ได้แต้ม');
  run("Date.now=()=>__T"); run('adminSet_')({pairLunar:{2027:{krathong:'2027-11-14'}}}); ok(run('pairLunar_')()['2027'].krathong==='2027-11-14' && run('pairLunar_')()['2027'].cny==='2027-02-06','ผู้ดูแลแก้วันลอยกระทงได้ (ค่าอื่นยังอยู่)');
  let er=''; try{ run('adminSet_')({pairLunar:{2027:{krathong:'2028-01-01'}}}); }catch(x){ er=x.message; } ok(/วันที่ต้องเป็น/.test(er),'ใส่ปีไม่ตรง = ไม่รับ');
  run("todayStr_=()=>'2026-12-03'"); }
// 🎉 ลูกค้าเกมทอนเงินแต่งตัวตามเทศกาล: ปฏิทินใน mkcast.js ต้องตรงกับหลังบ้าน + แต่งตัวถูกเทศกาล
{ const w={}; const c2=vm.createContext({window:w,document:undefined,localStorage:{getItem:()=>null},Math,Date,JSON,console});
  vm.runInContext(fs.readFileSync(require('path').join(__dirname,'..','mkcast.js'),'utf8'),c2); const C=w.MKCast;
  ok(JSON.stringify(C.FEST_FIX)===JSON.stringify(run('PAIR_FEST_FIX')) && JSON.stringify(C.FEST_LUNAR)===JSON.stringify(run('PAIR_LUNAR')) && JSON.stringify(C.FEST_WIN)===JSON.stringify(run('PAIR_LUNAR_WIN')),'ปฏิทินเทศกาลแต่งตัวลูกค้า (mkcast.js) = ปฏิทินเกมจับคู่ (Gacha.gs)');
  const same=['2026-12-25','2027-01-02','2027-02-06','2027-09-14','2026-11-24','2026-06-15','2026-03-10','2026-07-20','2027-11-12'].every(d=>{ run("todayStr_=()=>'"+d+"'"); const f=run('pairFestNow_')(); return (f?f.k:'')===C.festNow(d); });
  ok(same,'วันเทศกาลตรงกันทุกวันที่ทดสอบ (รวม มี.ค./ก.ค. ไม่มีเทศกาล)');
  const base={breed:'orange',body:'mid',outfit:'office',acc:['cap'],pose:'none',id:1};
  const x=C.dress(base,'xmas',()=>0.1); ok(x.outfit==='fknit' && x.acc.indexOf('fsanta')>-1 && x.acc.indexOf('cap')<0 && base.outfit==='office','คริสต์มาส: เสื้อไหมพรม + หมวกซานต้า (ถอดแก๊ป · ตัวเดิมไม่เปลี่ยน)');
  ok(C.dress(Object.assign({},base,{acc:['hijab']}),'halloween',()=>0.1).fest===undefined && C.dress(Object.assign({},base,{breed:'sphynx'}),'catday',()=>0.1).fest===undefined,'ฮิญาบ/สฟิงซ์ ไม่ใส่หมวก = แต่งปกติ');
  ok(C.dress(base,'cny',()=>0.9).fest===undefined && C.dress(base,'',()=>0.1)===base,'ไม่ใช่ทุกคนแต่ง (1 ใน 4 แต่งปกติ) · นอกเทศกาลไม่แต่ง');
  ok(/svg/.test(C.cat(C.dress(base,'krathong',()=>0.1),'')) && /svg/.test(C.catFull(C.dress(base,'labour',()=>0.1))),'วาดแมวแต่งตัวได้ทั้งแบบครึ่งตัวและเต็มตัว');
  run("todayStr_=()=>'2026-12-03'"); }
// 🏆 อันดับจับคู่ + วันจันทรคติที่ผู้ดูแลแก้ ส่งไปกับ gboard
{ run("todayStr_=()=>'2027-03-10'"); const ga=(op,b)=>run('gachaApi_')('Upair',op,b||{});
  ctx.__T=Date.now(); const st=ga('gstart',{game:'pair',x:1}); const s=run('pairNew')(st.run.seed), log=[]; let t=0;
  for(let i=0;i<10;i++){ const p=run('pairFind')(s.g); if(!p) break; t+=1500; log.push({a:p[0],b:p[1],t}); s.g[p[0]]=null; s.g[p[1]]=null; }
  run("Date.now=()=>__T+125000"); const e=ga('gend',{id:st.run.id,log}); run("Date.now=()=>__T");
  run("gameBoard_=undefined"); const src2=fs.readFileSync(require('path').join(__dirname,'..','out','รหัส.gs'),'utf8'); const m=src2.match(/function gameBoard_\(uid\) \{[\s\S]*?\n\}\n/); vm.runInContext(m[0],ctx);
  const b=ga('gboard').board, me=b.list.find(x=>x.me);
  ok(me && me.pair[0]>e.result.score && me.pair[1]===27 && e.result.score>0,'อันดับจับคู่: เก็บคะแนนดีสุดสัปดาห์ (รอบหลังได้น้อยกว่า ไม่ทับ) + จำนวนคู่ ('+(me&&me.pair)+')');
  ok(b.lunar && b.lunar['2027'] && b.lunar['2027'].cny==='2027-02-06','gboard ส่งวันจันทรคติ (รวมที่ผู้ดูแลแก้) ไปให้ชุดลูกค้า');
  run("todayStr_=()=>'2026-12-03'"); }
