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
const ok=(c,m)=>{ if(!c) global.__fail=1; console.log((c?'✅':'❌')+' '+m); };
const run=s=>vm.runInContext(s,ctx);
const me={uid:'Uowner',disp:'นิติ'}, grp={gid:'G1',g:{}};
// 1) owner creates bill 300 with jo + am (round-up)
const sp=run('hkSpread_')(30000,[{k:'me'},{k:'a'},{k:'b'}],null,()=>1);
let r=run('hkCreate_')(me,grp,{title:'ข้าว',totalS:30000,mode:'equal',payerShareS:10000,members:[{uid:'Ujo',amtS:10000},{uid:'Uam',amtS:10000}],rid:'rid12345abc'});
const bid=r.bill.id; ok(O.filter(d=>d.kind==='debt').length===2,'สร้างบิล: ค้างกัน 2 รายการ');
let r2=run('hkCreate_')(me,grp,{title:'ข้าว',totalS:30000,mode:'equal',payerShareS:10000,members:[{uid:'Ujo',amtS:10000},{uid:'Uam',amtS:10000}],rid:'rid12345abc'});
ok(r2.dup && Object.keys(B).length===1,'rid เดิม = ไม่สร้างบิลซ้ำ');
// 2) jo tells paid -> owner debt not closed
let b=run('grpBill_')(bid); const jo=b.members.find(m=>m.uid==='Ujo');
run('grpSetSt_')(b,[jo],'told');
const dj=()=>O.find(d=>d.kind==='debt'&&d.title==='ข้าว'&&d.person==='จอ');
ok(dj().status==='open','เพื่อนแค่แจ้งจ่าย = ค้างกันในแอปยังเปิด');
b=run('grpBill_')(bid); run('grpSetSt_')(b,b.members.filter(m=>m.uid==='Ujo'),'ok');
ok(dj().status==='done','กดได้เงินแล้ว = ปิด');
b=run('grpBill_')(bid); run('grpSetSt_')(b,b.members.filter(m=>m.uid==='Ujo'),'wait');
ok(dj().status==='open' && dj().payments.length===0,'ยกเลิก = เปิดกลับ ไม่มีรายการคืนค้าง');
b=run('grpBill_')(bid); run('grpSetSt_')(b,b.members.filter(m=>m.uid==='Ujo'),'ok');
// 3) edit bill: total 330 → jo amount same keeps ok, am changes
const old=run('grpBill_')(bid);
run('hkCreate_')(me,grp,{title:'ข้าว',totalS:33000,mode:'custom',payerShareS:12000,members:[{uid:'Ujo',amtS:10000},{uid:'Uam',amtS:11000}]},old);
ok(dj() && dj().status==='done','แก้บิล: จอ (จ่ายแล้ว ยอดเดิม) ยังปิดอยู่');
ok(O.filter(d=>d.kind==='debt'&&/บิลถูกลบ/.test(d.title||'')).length===0,'แก้บิล: ไม่มีรายการ "(บิลถูกลบ)" งอก');
const da=O.find(d=>d.kind==='debt'&&d.person==='แอม');  ok(da && da.amount===110 && da.status==='open','แก้บิล: แอมยอดใหม่ 110 ค้างอยู่');
// 4) invalid edit must not wipe owe
const nBefore=O.length, old2=run('grpBill_')(bid);
try{ run('hkCreate_')(me,grp,{title:'ข้าว',totalS:33000,mode:'custom',payerShareS:1,members:[{uid:'Ujo',amtS:10000}]},old2); }catch(e){}
ok(O.length===nBefore,'แก้บิลผิด (ยอดไม่ตรง) = ค้างกันในแอปไม่หาย');
// 5) friend request
run('frRoute_')('add',{uid:'Uaaa1'},{uid:'Ubbb2'});
ok(L.some(x=>x.kind==='freq') && !L.some(x=>x.kind==='fr'),'ขอเป็นเพื่อน = ยังไม่เป็นเพื่อน');
const h=run('frRoute_')('friends',{uid:'Ubbb2'},{}); ok(h.fr.reqIn.length===1,'อีกฝ่ายเห็นคำขอ');
run('frRoute_')('accept',{uid:'Ubbb2'},{uid:'Uaaa1'}); ok(L.some(x=>x.kind==='fr') && !L.some(x=>x.kind==='freq'),'กดรับ = เป็นเพื่อน');
for(let i=0;i<10;i++) run('frNotify_'); 
// 6) slip verdict strict
const v=run('hkSlipVerdict_');
ok(!v({kind:'slip',amount:100,date:'2026-12-03',ref:''},10000,'2026-12-02').ok,'สลิปไม่มีเลขอ้างอิง = ไม่ติ๊ก');
ok(!v({kind:'slip',amount:100,ref:'ABC123456'},10000,'2026-12-02').ok,'สลิปไม่มีวันที่ = ไม่ติ๊ก');
ok(!v({kind:'slip',amount:100,date:'2026-12-03',ref:'ABC123456',bank:'กสิกร',payee:'สมชาย'},10000,'2026-12-02','h1').ok,'ไม่รู้ชื่อบัญชีคนจ่ายก่อน = ไม่ติ๊กเอง (รอยืนยัน)');
// 7) rounding
const sp2=run('hkSpread_'); const list=[{k:'p'},{k:'a'},{k:'b'}]; sp2(10000,list,list[0],()=>1);
ok(list[1].amtS===3400&&list[2].amtS===3400&&list[0].amtS===3200,'หาร 100/3 = 34/34/32 ('+list.map(x=>x.amtS)+')');
const l2=[{k:'p'},{k:'a'},{k:'b'}]; sp2(200,l2,l2[0],()=>1); ok(l2.reduce((s,x)=>s+x.amtS,0)===200 && l2[0].amtS>=0,'บิล 2 บาท/3 รวมครบ ไม่ติดลบ ('+l2.map(x=>x.amtS)+')');
process.on('exit',()=>{ if(global.__fail) process.exitCode=1; });
// 8) ประวัติการส่ง: ขอเพื่อน→รับ แล้วส่ง/ยืนยัน = มีประวัติทั้งสองฝั่ง
run('frRoute_')('share',{uid:'Uaaa1'},{with:'Ubbb2',items:[{src:{id:'s1',doc:{id:'s1',kind:'debt',person:'ข',dir:'they',amount:50,payments:[]}},dir:'they',amtS:5000,title:'ข้าว',date:'2026-12-01',paid:[]}]});
const lgA=run('frRoute_')('friends',{uid:'Uaaa1'},{}).fr.log, lgB=run('frRoute_')('friends',{uid:'Ubbb2'},{}).fr.log;
ok(lgA.some(x=>x.ev==='sent'&&x.byMe) && lgB.some(x=>x.ev==='sent'&&!x.byMe),'ประวัติส่ง: ผู้ส่งเห็น "ส่งให้" ผู้รับเห็น "ส่งมา"');
const pid=L.find(x=>x.kind==='debt'&&x.d.src).id; run('frRoute_')('ack',{uid:'Ubbb2'},{ids:[pid]});
ok(run('frRoute_')('friends',{uid:'Uaaa1'},{}).fr.log.some(x=>x.ev==='ack'&&!x.byMe),'ผู้รับยืนยัน = ผู้ส่งเห็น "ยืนยันแล้ว"');
// 8.1) โอนคืนเพื่อน: คนค้างเห็นบัญชีเจ้าหนี้ · เจ้าหนี้/คนนอกดูไม่ได้
ok(!!run('frRoute_')('payto',{uid:'Ubbb2'},{id:pid}).pay,'คนค้างเห็นช่องทางรับเงินของเพื่อน');
for (const u of ['Uaaa1','Uzzz9']) { let e=''; try { run('frRoute_')('payto',{uid:u},{id:pid}); } catch (x) { e=x.message; } ok(!!e,'payto: '+u+' ดูไม่ได้'); }
// 8.2) จดเองว่าเราค้างเพื่อน = ไม่ได้เลขบัญชีเพื่อน
run('frRoute_')('new',{uid:'Uaaa1'},{with:'Ubbb2',dir:'me',amtS:1,notify:false});
{ const D=u=>run('frRoute_')('friends',{uid:u},{}).fr.debts.find(x=>x.amtS===1), P=()=>run('frRoute_')('payto',{uid:'Uaaa1'},{id:D('Uaaa1').id});
  let q=P(); ok(q.wait===true&&!Object.keys(q.pay).length&&D('Ubbb2').ask===1&&!D('Uaaa1').ask,'payto: ลูกหนี้จดเองฝ่ายเดียว = รอเจ้าหนี้กดก่อน');
  run('frRoute_')('ack',{uid:'Uaaa1'},{ids:[D('Uaaa1').id]}); ok(P().wait===true,'ลูกหนี้กดยืนยันแทนไม่ได้');
  run('frRoute_')('ack',{uid:'Ubbb2'},{ids:[D('Uaaa1').id]}); q=P(); ok(!q.wait&&!!q.pay&&!D('Ubbb2').ask,'เจ้าหนี้กดถูกต้อง = เห็นบัญชี');
  run('frRoute_')('new',{uid:'Uaaa1'},{with:'Ubbb2',dir:'me',amtS:2,notify:false}); const z=run('frRoute_')('friends',{uid:'Uaaa1'},{}).fr.debts.find(x=>x.amtS===2);
  ok(!run('frRoute_')('payto',{uid:'Uaaa1'},{id:z.id}).wait,'ครั้งต่อไปไม่ต้องรออีก'); }
// 9) ทวงแบบประหยัด: คิวรายกลุ่ม ใช้ได้ครั้งเดียวต่อวัน
store.GRP_NAGQ=JSON.stringify({G1:'2026-12-03'});
ok(run('grpNagTake_')('G1')===true && run('grpNagTake_')('G1')===false,'ทวงรอตอบกลับ: ใช้ได้ครั้งเดียว');
// 10) จดว่าเพื่อนค้างเรา = รอเพื่อนยืนยัน · ยังไม่ยืนยันปฏิเสธได้เสมอ · ส่งยอดคืนมาเองไม่ได้
const nv=run('frRoute_')('new',{uid:'Uaaa1'},{with:'Ubbb2',dir:'they',amtS:500000,paid:[{amtS:100}],notify:false});
const vd=run('frRoute_')('friends',{uid:'Ubbb2'},{}).fr.debts.find(x=>x.amtS===500000);
ok(vd && vd.ack===false && vd.leftS===500000,'จดหนี้ให้เพื่อน = รอยืนยัน และไม่รับยอดคืนที่ส่งมาเอง');
let blocked=false; try{ run('frRoute_')('pay',{uid:'Uaaa1'},{id:vd.id,amtS:100}); }catch(e){ blocked=true; }
ok(blocked,'เจ้าหนี้บันทึกรับคืนไม่ได้ จนกว่าเพื่อนยืนยัน');
run('frRoute_')('reject',{uid:'Ubbb2'},{id:vd.id});
ok(L.find(x=>x.id===vd.id).d.status==='reject','ยังไม่ยืนยัน = กด "ไม่ใช่ของฉัน" ได้');
// 11) แก้บิล: แถวที่จ่ายแล้วห้ามเปลี่ยนยอด
let eb=false; try{ const o3=run('grpBill_')(bid); run('hkCreate_')(me,grp,{title:'ข้าว',totalS:33000,mode:'custom',payerShareS:11000,members:[{uid:'Ujo',amtS:11000},{uid:'Uam',amtS:11000}]},o3); }catch(e){ eb=/แจ้งจ่ายแล้ว/.test(e.message); }
ok(eb,'แก้ยอดแถวที่จ่ายแล้ว = ไม่ยอม (ต้องยกเลิกสถานะก่อน)');
// 12) owe_save จากแอปฉบับเก่า ไม่ลบรายการคืนที่ระบบใส่ (gk)
// 13) สลิป: ผู้รับต้องเป็นคนจ่ายก่อน
const pv=run('hkSlipVerdict_'), base={kind:'slip',amount:100,date:'2026-12-03',ref:'REF7654321',bank:'กสิกรไทย'};
ok(pv(Object.assign({payee:'นาย สมชาย ใ***'},base),10000,'2026-12-02','hx1',{names:['สมชาย ใจดี','นิติ'],label:'นิติ'}).ok,'สลิปผู้รับตรงคนจ่ายก่อน = ติ๊ก');
ok(!pv(Object.assign({payee:'ร้านข้าวมันไก่'},base,{ref:'REF7654322'}),10000,'2026-12-02','hx2',{names:['สมชาย ใจดี'],label:'นิติ'}).ok,'สลิปโอนให้คนอื่น = ไม่ติ๊ก');
ok(!pv(Object.assign({payee:''},base,{ref:'REF7654323'}),10000,'2026-12-02','hx3',{names:['สมชาย'],label:'นิติ'}).ok,'อ่านชื่อผู้รับไม่ได้ = ไม่ติ๊ก');
// 13b) 🔁 ส่งสลิปเดิมซ้ำในบิลเดิม ≠ สลิปซ้ำ (จอ 20 ธ.ค. 2569) · บิลอื่น/คนอื่นยังกันเหมือนเดิม
{ const r=run('hkCreate_')(me,grp,{title:'ส่งซ้ำ',totalS:20000,mode:'custom',payerShareS:10000,members:[{uid:'Ujo',amtS:10000}],rid:'rid13bxxxxx'});
  const b=run('grpBill_')(r.bill.id); b.members[0].st='told'; b.members[0].slipHash='hSELF'; b.members[0].slipRef='REFSELF99'; run('grpSave_')(b);
  const sl=Object.assign({payee:'นาย สมชาย ใ***'},base,{ref:'REFSELF99'}), pay={names:['สมชาย ใจดี'],label:'นิติ'};
  ok(pv(sl,10000,'2026-12-02','hSELF',pay,null,{bid:b.id,uid:'Ujo'}).ok,'ส่งสลิปเดิมซ้ำในบิลเดิม = ตรวจผ่าน (ไม่ชนแถวตัวเอง)');
  ok(/เคยส่งมาแล้ว/.test(pv(sl,10000,'2026-12-02','hSELF',pay,null,{bid:b.id,uid:'Uam'}).why),'คนอื่นใช้สลิปเดียวกัน = ยังกันซ้ำ');
  ok(/เคยส่งมาแล้ว/.test(pv(sl,10000,'2026-12-02','hSELF',pay,null,null).why),'ไม่รู้ว่าใครส่ง = กันซ้ำเหมือนเดิม'); }
// 13c) 🧾 คนจ่ายก่อนไม่ได้ใส่ชื่อบัญชี = บอกตรงๆ + ยืนยันครั้งเดียวแล้วแมวจำ
{ const sl=Object.assign({payee:'นาย อนุชา ก***'},base,{ref:'REFAG00001'});
  const v1=pv(sl,10000,'2026-12-02','hAG1',{names:['AG🦁'],label:'AG🦁',real:false});
  ok(!v1.ok && /ยังไม่ได้ใส่ชื่อบัญชีรับเงิน/.test(v1.why) && v1.to==='นาย อนุชา ก***','ไม่รู้ชื่อบัญชีคนจ่ายก่อน = บอกว่ายังไม่ได้ใส่ + จำชื่อผู้รับในสลิป');
  ok(/ไม่ตรงกับ/.test(pv(sl,10000,'2026-12-02','hAG2',{names:['สมชาย ใจดี'],label:'นิติ',real:true}).why),'รู้ชื่อบัญชีแล้วแต่ไม่ตรง = ไม่ตรงเหมือนเดิม'); }
// 14) แอปจดรับคืนครบ (ค้างกันจากบิลกลุ่ม) → ในบิลเป็น "ได้เงินแล้ว"
const r14=run('hkCreate_')(me,grp,{title:'ชาบู',totalS:20000,mode:'custom',payerShareS:10000,members:[{uid:'Uam',amtS:10000}],rid:'rid14xxxxxx'});
const d14=O.find(d=>d.kind==='debt'&&d.gbill===r14.bill.id); d14.payments=[{id:'p14',date:'2026-12-03',amount:100,via:'เงินสด'}]; d14.status='done';
run('oweSyncGroup_')([d14]);
ok(run('grpBill_')(r14.bill.id).members[0].st==='ok','แอปรับคืนครบ = บิลกลุ่มติ๊กได้เงินแล้ว');
// 15) ✋ นี่คือฉัน = คำขอ รอคนจ่ายก่อนยืนยัน · ตั้งชื่อเล่นซ้ำคนอื่นไม่ผูกอัตโนมัติ
const r15=run('hkCreate_')(me,grp,{title:'หมูกระทะ',totalS:20000,mode:'custom',payerShareS:10000,members:[{name:'เอ',amtS:10000}],rid:'rid15xxxxxx'});
const b15=run('grpBill_')(r15.bill.id), k15=b15.members[0].k;
run('hkClaimOne_')({uid:'Ubbb2',disp:'ข'},grp,{b:b15.id,k:k15});
ok(!run('grpBill_')(b15.id).members[0].uid && run('grpBill_')(b15.id).members[0].claimReq,'นี่คือฉัน = ยังไม่ผูก รอยืนยัน');
run('hkClaimOk_')(me,run('grpBill_')(b15.id),{k:k15,ok:true});
ok(run('grpBill_')(b15.id).members[0].uid==='Ubbb2','คนจ่ายก่อนยืนยัน = ผูกแล้ว');
ok(run('hkClaim_')('G1','Uaaa1','จอ','')==='','ตั้งชื่อเล่นซ้ำคนในกลุ่ม = ไม่ผูกอัตโนมัติ');
// 16) 🕹 ตู้เกมแมวทอนเงิน: เหรียญ · ตรวจคำตอบที่หลังบ้าน · แต้มตามเกณฑ์ · ไม่มีเพดานรายวัน
const ga=(op,b)=>run('gachaApi_')('Ugame',op,b||{});
let g16=ga('album');
ok(g16.album.gc.c===3 && g16.album.gc.cap===5 && g16.album.gc.daily===1,'ตู้เกม: คนใหม่เริ่มมี 3 เหรียญ · ฟรีวันละ 1 เติมถึง 5');
const qs16=run('gameQs_')(12345,60,'mart');
ok(['mala','mart','chow','veg','tea','fair'].every(k=>['2026-04-13','2026-07-01','2026-11-24'].every(d=>run('gameQs_')(7,60,k,d).every(q=>q.y>q.p && q.p===q.it.reduce((t,a)=>t+Math.round(run('GAME_CAT').shopDef(k,d).it[a[0]][2]*100)*a[1],0)))),'โจทย์ทุกร้าน: ราคารวมตรงของ · จ่ายมากกว่าราคาเสมอ');
ok(qs16.slice(0,5).every(q=>q.it.length===1),'ลูกค้า 5 คนแรกซื้อของอย่างเดียว');
ok(run('GAME_CAT').shopDef('fair','2026-04-13').name==='ซุ้มสงกรานต์' && run('GAME_CAT').shopDef('fair','2026-01-01').name==='ซุ้มปีใหม่' && run('GAME_CAT').shopDef('fair','2026-07-01').name==='ซุ้มงานวัด' && run('GAME_CAT').shopDef('fair','2026-06-15').name==='ซุ้มเดือนไพรด์' && run('GAME_CAT').shopDef('fair','2026-11-24').name==='ซุ้มลอยกระทง' && run('GAME_CAT').shopDef('fair','2027-02-06').name==='ซุ้มตรุษจีน','ซุ้มงานวัดเปลี่ยนของตามเทศกาล (ลอยกระทง/ตรุษจีนตามดวงจันทร์)');
{ const g={}, seen=[]; for(let k=0;k<5;k++) seen.push(run('gameShop_')(g,()=>0.5)); ok(new Set(seen).size===5 && !seen.includes('fair'),'ร้านเปลี่ยนทุกรอบ ไม่ซ้ำจนครบ 5 ร้าน'); ok(run('gameShop_')({},()=>0.05)==='fair','ซุ้มงานวัดโผล่นานๆ ที'); }
const giveOf=x=>{ const g={}; [100000,50000,10000,5000,2000,1000,500,200,100,50,25].forEach(v=>{ const n=Math.floor(x/v); if(n){g[v]=n; x-=n*v;} }); return g; };
const sc16=run('gameScore_')(qs16, qs16.slice(0,12).map((q,i)=>({g:giveOf(q.y-q.p),t:(i+1)*1000})));
ok(sc16.ok===12 && sc16.tips===12,'ตรวจคำตอบ: ทอนถูก 12 คน + ทิปทอนน้อยสุด');
ok(run('gameScore_')(qs16,[{g:{25:1},t:1000}]).ok===0,'ทอนผิด = ไม่นับ');
ok(run('gameScore_')(qs16, qs16.slice(0,5).map((q,i)=>({g:giveOf(q.y-q.p),t:(i+1)*1000}))).end===60000+5*3000+3000,'คอมโบครบ 5 คน ได้เวลาเพิ่มพิเศษ +3 วิ');
ok(['mart'].some(k=>run('gameQs_')(9,60,k).slice(5).some(q=>q.p%100)) && ['mala','mart','chow','veg','tea','fair'].every(k=>run('gameQs_')(9,60,k).slice(0,5).every(q=>q.it.length===1 && q.p<=10000)),'มีเศษสตางค์ (มินิมาร์ท หลังลูกค้าคนที่ 5) · 5 คนแรกของอย่างเดียวไม่เกิน 100 บาท');
ok(['mala','mart','chow','veg','tea','fair'].every(k=>run('gameQs_')(9,60,k).every(q=>(q.y-q.p)%50===0)) && ['veg','chow'].every(k=>run('gameQs_')(11,60,k).every(q=>q.y<100000)),'เงินทอนทอนด้วยเหรียญ 50 สต. ได้เสมอ · ตลาด/โชห่วยไม่มีแบงก์พัน');
{ const T=run('GAME_CAT').shopDef('tea'); ok(run('gameQs_')(5,60,'tea').every(q=>{ let cups=0,tp=0; q.it.forEach(a=>{ if(T.it[a[0]][3]==='+') tp+=a[1]; else cups+=a[1]; }); return cups>=1 && tp<=cups; }),'ชานม: ท็อปปิ้งไม่เกินจำนวนแก้ว ไม่มีบิลท็อปปิ้งล้วน'); }
{ const C=run('GAME_CAT').shopDef('chow'), egg=C.it.findIndex(x=>x[1]==='ไข่ไก่'); ok(run('gameQs_')(3,60,'chow').every(q=>q.it.every(a=>a[0]!==egg || [1,2,3,4,5,6,10].includes(a[1]))) && ['mala','mart','chow','veg'].every(k=>run('gameQs_')(4,60,k).every(q=>q.it.every(a=>a[1]<=(run('GAME_CAT').shopDef(k).it[a[0]][5]||3)))),'จำนวนต่อชิ้นสมจริง (ไข่ 1–6/10 ฟอง · ไม่เกินจำนวนสูงสุดของชิ้นนั้น)'); }
{ // หน้าเว็บสร้างโจทย์เหมือนหลังบ้านทุกตัว (mkcast.js + mkgame.js)
  const vm2=require('vm'), c2={console,Math,JSON,Date,Object,Array,String,Number,RegExp,Error}; c2.window=c2; c2.document={querySelector:()=>null,scripts:[]};
  vm2.createContext(c2); ['mkcast.js','mkgame.js'].forEach(f=>vm2.runInContext(fs.readFileSync(require('path').join(__dirname,'..',f),'utf8'),c2));
  ok(['mala','mart','chow','veg','tea','fair'].every(k=>['2026-12-04','2026-07-01'].every(d=>JSON.stringify(c2.MKGame.genQs(60,k,run('gameRnd_')(99),d))===JSON.stringify(run('gameQs_')(99,60,k,d)))),'โจทย์หน้าเว็บ = หลังบ้าน ทุกร้าน');
}
ok(run('gameScore_')(qs16,[{g:giveOf(qs16[0].y-qs16[0].p),t:1000},{g:giveOf(qs16[1].y-qs16[1].p),t:1100}]).ok===1,'ตอบเร็วผิดคน (<250ms) = หยุดนับ');
ok(run('gameScore_')(qs16,[{g:giveOf(qs16[0].y-qs16[0].p),t:61000}]).ok===0,'เลยเวลา 60 วิ = ไม่นับ');
{ const f=run('gameScore_')(qs16,[{g:giveOf(qs16[0].y-qs16[0].p),t:3000}],'add'), s2=run('gameScore_')(qs16,[{g:giveOf(qs16[0].y-qs16[0].p),t:9000}],'add'), s3=run('gameScore_')(qs16,[{g:giveOf(qs16[0].y-qs16[0].p),t:15000}],'add');
  ok(f.br.speed===5 && s2.br.speed===2 && s3.br.speed===0 && f.score-s3.score===5,'ตอบไว +5 (≤6 วิ) · +2 (≤10 วิ) · ช้า 0 (ร้านบวกเอง)'); }
ok(run('gameMedalOf')(69,'add')==='' && run('gameMedalOf')(70,'add')==='bronze' && run('gameMedalOf')(190,'add')==='silver' && run('gameMedalOf')(320,'add')==='gold' && run('gameMedalOf')(260,'mala')==='gold' && run('gameMedalOf')(259,'mala')==='silver' && run('gameMedalOf')(359,'pos')==='silver','เกณฑ์เหรียญแยกตามร้าน');
let plays=0, pts0=g16.album.pt, ptsGot=0;
const aged=ms=>L.forEach(x=>{ const g=x.d&&x.d.gc; if(g&&g.run) g.run.at-=ms; });   // เหมือนเล่นไปแล้ว ms (หลังบ้านกันส่งผลเร็วเกินจริง)
for(let k=0;k<3;k++){ const st=ga('gstart'); plays++; const q=st.run.qs; const ans=q.slice(0,10).map((x,i)=>({g:giveOf(x.y-x.p),t:(i+1)*700})); aged(8000); const e=ga('gend',{id:st.run.id,ans}); const md=run('gameMedalOf')(e.result.score,st.run.kind), fx=st.run.shop.k==='fair'?2:1; ok(e.result.ok===10 && e.result.medal===md && e.result.pt===(md?run('GAME_MEDAL_PT')[md]*fx:0),'รอบ '+plays+': ทอนถูก 10 · เหรียญตามคะแนน ('+st.run.kind+' '+e.result.score+' → '+md+')'); pts0+= -0; ptsGot=(typeof ptsGot==='number'?ptsGot:0)+e.result.pt+((e.result.week||{}).pt||0); }   // ⭐ ดาวรายสัปดาห์ครบขั้น = แต้มเพิ่ม
g16=ga('album'); ok(g16.album.pt===pts0+ptsGot && g16.album.gc.c===0,'เล่นรวด 3 รอบ ได้แต้มครบทุกรอบ (ไม่มีเพดาน) · เหรียญหมด');
let err16=''; try{ ga('gstart'); }catch(e){ err16=e.message; } ok(/หมด/.test(err16),'เหรียญหมด = เล่นไม่ได้');
const st16b=(()=>{ const r=run('gachaRow_')('Ugame'); r.d.gc.sc=2; run('lnkSave_')(r); return ga('gstart'); })();
ok(st16b.album.gc.sc===1,'เหรียญธรรมดาหมด = ใช้เหรียญพิเศษ');
let e16=ga('gend',{id:st16b.run.id,ans:[{g:giveOf(st16b.run.qs[0].y-st16b.run.qs[0].p),t:9000}]});
ok(e16.result.void && e16.result.pt===0,'อ้างเวลาเกินเวลาจริง = รอบนี้ไม่นับ');
{ const p0=run('gachaRow_')('Ugame').d.pt, z=ga('gend',{id:st16b.run.id,ans:[]}); ok(z.result.void && run('gachaRow_')('Ugame').d.pt===p0,'ส่งผลรอบเดิมซ้ำ = ได้ผลเดิม ไม่บวกแต้มซ้ำ'); let e=''; try{ ga('gend',{id:'nope'}); }catch(x){ e=x.message; } ok(/จบไปแล้ว/.test(e),'รอบที่ไม่มีจริง = ไม่รับ'); }
// 17) ×1–×3: ใช้เหรียญเท่าตัวคูณ แต้มคูณตาม
{ const r=run('gachaRow_')('Ugame'); r.d.gc.c=2; r.d.gc.sc=2; run('lnkSave_')(r); }
{ const old=JSON.stringify(run('gachaRow_')('Ugame').d), r=run('gachaRow_')('Ugame'), t0=r.d.t||0, wk=run('gameWeek_')();
  r.d.gc.ws={w:wk,n:21,got:[0,1,2]}; run('lnkSave_')(r);
  ok(ga('album').album.t===t0+1,'ครบ 20 ดาวก่อนรุ่น 115 = ได้ตั๋วย้อนหลัง'); const q=run('gachaRow_')('Ugame'); run('lnkSave_')(q); ga('album'); ok((run('gachaRow_')('Ugame').d.t||0)===t0+1,'ตั๋วย้อนหลังได้ครั้งเดียว');
  const w=run('gachaRow_')('Ugame'); w.d.gc.ws={w:wk,n:19,got:[0,1]}; run('gameWeekStar_')(w,'Ugame','gold'); run('lnkSave_')(w); ga('album'); ok((run('gachaRow_')('Ugame').d.t||0)===t0+2,'ครบ 20 ดาวรุ่นใหม่ = ได้ใบเดียว ไม่บวกซ้ำ');
  const z=run('gachaRow_')('Ugame'); z.d=JSON.parse(old); run('lnkSave_')(z); }
const pt17=ga('album').album.pt, st17=ga('gstart',{x:3});
ok(st17.album.gc.c===0 && st17.album.gc.sc===1 && st17.run.x===3,'×3 = ใช้เหรียญธรรมดาก่อน 2 + พิเศษ 1');
aged(8000); const e17=ga('gend',{id:st17.run.id,ans:st17.run.qs.slice(0,10).map((q,i)=>({g:giveOf(q.y-q.p),t:(i+1)*700}))});
{ const md=run('gameMedalOf')(e17.result.score,st17.run.kind), fx=st17.run.shop.k==='fair'?2:1, ex=md?run('GAME_MEDAL_PT')[md]*3*fx:0; ok(e17.result.pt===ex && e17.album.pt===pt17+ex && ex>0,'×3 แต้มคูณ 3 ('+md+' = '+ex+' แต้ม)'); }
{ const bd=ga('gboard').board; ok(bd && bd.list[0].me && bd.list[0].sc>0 && bd.list[0].ok>=10 && !('uid' in bd.list[0]),'อันดับสัปดาห์: มีคะแนนดีสุดของฉัน ไม่ส่ง uid'); }
{ const bd=ga('gboard').board, sk=st17.run.shop.k; ok(bd.shops.length>=5 && bd.list[0].by[sk] && bd.list[0].by[sk][0]>0,'อันดับแยกร้าน: คะแนนอยู่ในร้านที่ได้เล่น');
  const fr=ga('friends').friends; ok(fr.me && fr.me.me && fr.me.have>=0 && Array.isArray(fr.list) && !('uid' in fr.me) && !('pt' in fr.me) && typeof fr.url==='string' && fr.url && Array.isArray(fr.reqIn),'เพื่อน: ดูการ์ด/ตู้เกม + ลิงก์ชวน/คำขอ ไม่ส่งแต้ม');
  run("var __U={}; hkUserSave_=(u,p)=>{__U[u]=Object.assign({uid:u,name:'',nick:''},__U[u]||{},p);}; hkUser_=u=>__U[u]||{uid:u,name:'',nick:''};");
  const pf=ga('profile',{nick:'แมว<ส้ม>  ซ่า',av:'🐯',avc:3}).profile; ok(pf.nick==='แมวส้ม ซ่า' && pf.av==='🐯' && pf.avc===3 && ga('profile').profile.nick==='แมวส้ม ซ่า','โปรไฟล์: ตั้งชื่อที่เพื่อนเห็น + รูปแทนตัว (กรองอักษรพิเศษ)');
  ok(ga('profile',{av:'💣'}).profile.av==='','รูปแทนตัวต้องอยู่ในชุดที่ให้เลือก');
  { const B=b=>ga('profile',{bd:b}).profile, E=b=>{try{B(b);return ''}catch(e){return e.message}}; let q=B({d:15,m:2,y:1998,show:true}); ok(q.bd==='02-15'&&q.bdy===1998&&q.bds===1,'ตั้งวันเกิด');
    ok(!!E({d:31,m:2})&&!!E({d:29,m:2,y:2023})&&!!E({d:1,m:1,y:2999})&&!!E({d:5,m:0}),'วันเกิดผิด = ไม่รับ'); const js=JSON.stringify(ga('friends',{})); ok(!/bdy|1998/.test(js),'ปีเกิดไม่หลุดไปในรายชื่อเพื่อน');
    ok(B({d:0,m:0}).bd==='','ลบวันเกิดได้'); }
  let ea=''; try{ ga('alias',{uid:'Unobody',name:'x'}); }catch(e){ ea=e.message; } ok(/เฉพาะเพื่อน/.test(ea),'ชื่อเรียกตั้งได้เฉพาะเพื่อน');
  let ef=''; try{ ga('fr',{fop:'new'}); }catch(e){ ef=e.message; } ok(/ไม่มีคำสั่ง/.test(ef),'หน้ากิจกรรมจัดการเพื่อนได้ แต่จดเงินกับเพื่อนไม่ได้');
  const g0=ga('album').album, cost=(g0.shop.find(x=>x.id==='ticket')||{}).cost; const r0=run('gachaRow_')('Ugame'); r0.d.pt=cost*3; run('lnkSave_')(r0); const t0=ga('album').album.t;
  const b3=ga('buy',{item:'ticket',n:3}); ok(b3.bought.n===3 && b3.album.pt===0 && b3.album.t===t0+3,'แลกทีละหลายชิ้น: ตั๋ว 3 ใบ ใช้แต้ม 3 เท่า'); }
let err17=''; try{ ga('gstart',{x:2}); }catch(e){ err17=e.message; } ok(/ไม่พอ/.test(err17),'เหรียญไม่พอตัวคูณ = เล่นไม่ได้');
// 18) 🗂 หมวด 2 ชั้น: กลุ่ม · งบรวมหมวดย่อย · ชื่อเดิม · รายการประจำยอดเปลี่ยน
{ const G=run('moneyCatGroup_');
  ok(G('out','ค่าไฟ')==='ค่าบิล' && G('out','ค่าน้ำไฟ/โทรศัพท์')==='ค่าบิล' && G('out','ขนมแมวเอง')==='ขนมแมวเอง','กลุ่มของหมวด (ย่อย/ชื่อเดิม/ตั้งเอง)');
  const L18=[{type:'out',cat:'ค่าไฟ',amount:'800'},{type:'out',cat:'ค่าน้ำ',amount:'150'},{type:'out',cat:'ค่าบิล',amount:'50'},{type:'out',cat:'กาแฟ',amount:'60'}];
  const u=run('moneyBudUsed_')(L18,['ค่าบิล','ค่าไฟ','กาแฟ','เครื่องดื่ม']);
  ok(u['ค่าบิล']===1000 && u['ค่าไฟ']===800 && u['เครื่องดื่ม']===60 && u['กาแฟ']===60,'งบที่กลุ่ม = รวมหมวดย่อย · งบหมวดย่อยแยกได้');
  M.length=0; M.push({id:'o1',type:'out',cat:'ค่าน้ำไฟ/โทรศัพท์',note:'ค่าไฟ',amount:'700',date:'2026-11-05'});
  ok(run('moneyGuessCat_')('out','ค่าไฟ',M)==='ค่าไฟ' && run('moneyGuessCat_')('out','ค่าทรู',[{type:'out',cat:'ค่าน้ำไฟ/โทรศัพท์',note:'ค่าทรู'}])==='ค่าบิล','เคยจดหมวดเดิม = เดาหมวดใหม่ (ย่อยในกลุ่มเดียวกัน หรือชื่อกลุ่ม)');
  const P18=run('moneyRecPaid_');
  ok(P18({note:'ค่าไฟบ้าน',cat:'ค่าไฟ',vary:true,type:'out'},[{type:'out',cat:'ค่าไฟ',note:'บิลไฟ',amount:'913'}]) && !P18({note:'ค่าเน็ต',cat:'ค่าเน็ต',amount:599,type:'out'},[{type:'out',cat:'ค่าเน็ต',note:'x',amount:'600'}]),'รายการประจำ: ยอดเปลี่ยน = หมวดตรงพอ · ยอดเท่าเดิม = ต้องยอดตรง');
  ok(!P18({note:'ค่าน้ำ',cat:'ค่าน้ำ',vary:true,type:'out'},[{type:'out',cat:'น้ำมัน',note:'ค่าน้ำมัน',amount:'500'}]) && !P18({note:'ค่าน้ำ',cat:'ค่าน้ำไฟ/โทรศัพท์',vary:true,type:'out'},[{type:'out',cat:'ค่าน้ำไฟ/โทรศัพท์',note:'ค่าไฟ',amount:'800'}]),'รายการประจำ: ค่าน้ำ ≠ ค่าน้ำมัน · หมวดเดิมกว้างไม่นับว่าจ่ายแล้ว');
  const c18=run('moneyCfgSet_')({recur:[{note:'ค่าไฟ',cat:'ค่าไฟ',vary:true,auto:true,day:10},{note:'ค่าเน็ต',amount:599,day:5,auto:true},{note:'ไม่มียอด',day:3}]});
  ok(c18.recur.length===2 && c18.recur[0].vary && !c18.recur[0].auto && c18.recur[1].auto,'ยอดเปลี่ยน = ไม่ต้องมียอด และจดให้เองไม่ได้');
}
// 19) 🛡 ตั้งค่าส่งมาทั้งชุดจากเครื่องเก่า: last/nag ไม่ย้อน · เป้าออมบวกเฉพาะส่วนต่าง (สองเครื่องเก็บพร้อมกัน)
{ const set=run('moneyCfgSet_');
  const a=set({recur:[{id:'r1',note:'ค่าเน็ต',amount:599,day:5,auto:true,last:'2026-12',nag:'2026-12'}],goals:[{id:'g1',name:'ทริป',target:10000,saved:1000,log:[{d:'2026-12-01',a:1000}]}]});
  const b=set({recur:[{id:'r1',note:'ค่าเน็ต',amount:650,day:5,auto:true,last:'2026-11',nag:''}]});
  ok(b.recur[0].last==='2026-12' && b.recur[0].nag==='2026-12' && b.recur[0].amount===650,'แก้รายการประจำจากเครื่องที่เปิดค้าง = last/nag ไม่ย้อน (ไม่จดซ้ำ)');
  set({goals:[{id:'g1',name:'ทริป',target:10000,saved:1500,_b:1000,_bl:1,log:[{d:'2026-12-01',a:1000},{d:'2026-12-08',a:500}]}]});   // เครื่อง A +500
  const c=set({goals:[{id:'g1',name:'ทริป',target:10000,saved:1300,_b:1000,_bl:1,log:[{d:'2026-12-01',a:1000},{d:'2026-12-08',a:300}]}]});   // เครื่อง B +300 (ฐานเก่า)
  ok(c.goals[0].saved===1800 && c.goals[0].log.length===3,'เป้าออม: สองเครื่องเก็บพร้อมกัน = รวม 1,800 ไม่ทับกัน');
  const d=set({goals:[{id:'g1',name:'ทริปใหม่',target:12000,saved:500}]});
  ok(d.goals[0].saved===500 && d.goals[0].target===12000,'เป้าออมไม่มีฐาน (_b) = ใช้ค่าที่ส่งมา');
}
// 20) 🔢 ตัวนับโควตา: เกินเพดาน = false ไม่นับเพิ่ม
{ const T=run('aiTake_'); const k='t20:'+Math.random(); let n=0; for(let i=0;i<5;i++) if(T(k,3)) n++; ok(n===3,'ตัวนับโควตา AI หยุดที่เพดาน'); }
// 21) 🔍 ตรวจสลิปละเอียด: ผู้โอนต้องเป็นคนที่จ่าย · ต้องอ่านธนาคารได้
{ const b21={kind:'slip',amount:100,date:'2026-12-03',bank:'SCB',payee:'น.ส. สมหญิง ร***',payer:'นาย ต้นกล้า ม***'}, P={names:['สมหญิง รักดี'],label:'หญิง'};
  ok(pv(Object.assign({},b21,{ref:'R21AAAA01'}),10000,'2026-12-02','h21a',P,{names:['ต้นกล้า มีสุข','ต้น'],label:'ต้น'}).ok,'ผู้รับ+ผู้โอนตรง ธนาคารอ่านได้ = ติ๊กให้');
  ok(!pv(Object.assign({},b21,{ref:'R21AAAA02',payer:'นาย มานะ ข***'}),10000,'2026-12-02','h21b',P,{names:['ต้นกล้า มีสุข'],label:'ต้น'}).ok,'ผู้โอนเป็นคนอื่น = รอยืนยัน');
  ok(!pv(Object.assign({},b21,{ref:'R21AAAA03',bank:''}),10000,'2026-12-02','h21c',P,{names:['ต้นกล้า มีสุข'],label:'ต้น'}).ok,'อ่านธนาคารไม่ได้ = รอยืนยัน');
  ok(!pv(Object.assign({},b21,{ref:'R21AAAA04',payee:'สม'}),10000,'2026-12-02','h21d',P,null).ok,'ชื่อผู้รับสั้น/กำกวม = รอยืนยัน');
}
// 22) 🤝 จ่ายเผื่อเพื่อนในกลุ่ม: สร้างบิลตั้งไว้ + กดจ่ายเผื่อตอนจ่าย + ยกเลิกแล้วคืนเจ้าของ
{ const r22=run('hkCreate_')(me,grp,{title:'ชาบู22',totalS:30000,mode:'equal',payerShareS:10000,members:[{uid:'Ujo',amtS:10000},{uid:'Uam',amtS:10000,byUid:'Ujo'}],rid:'rid22xxxxxxx'});
  let b22=run('grpBill_')(r22.bill.id);
  ok(run('grpMine_')(b22,'Ujo','').length===2 && run('grpMine_')(b22,'Uam','').length===0,'ตั้งให้จอจ่ายแทนแอม = ยอดไปรวมที่จอ แอมไม่ถูกทวง');
  const r22b=run('hkCreate_')(me,grp,{title:'ชาบู22b',totalS:30000,mode:'equal',payerShareS:10000,members:[{uid:'Ujo',amtS:10000},{uid:'Uam',amtS:10000}],rid:'rid22yyyyyyy'});
  let b=run('grpBill_')(r22b.bill.id); const jo={uid:'Ujo',disp:'จอ'};
  const v=run('hkView_')(b,jo); ok(v.cover.length===1 && v.cover[0].amtS===10000,'หน้าจ่ายของจอเห็นแอมให้จ่ายเผื่อได้');
  const am=b.members.find(m=>m.uid==='Uam');
  const p=run('hkPaid_')(jo,b,{via:'cash',for:[am.k]}); run('grpSave_')(b);
  ok(b.members.filter(m=>m.st==='told').length===2 && /จ่ายเผื่อ แอม/.test(p.text),'จอจ่ายเผื่อแอม = แจ้งจ่ายทั้งสองแถว ข้อความบอกจ่ายเผื่อ');
  run('hkPaid_')(jo,b,{undo:true});
  ok(b.members.find(m=>m.uid==='Uam').st==='wait' && !b.members.find(m=>m.uid==='Uam').by,'ยกเลิกแจ้งจ่าย = แถวแอมกลับเป็นของแอม');
  let e=''; try{ run('hkCreate_')(me,grp,{title:'ซ้อน',totalS:40000,mode:'equal',payerShareS:10000,members:[{uid:'Ujo',amtS:10000,byUid:'Uam'},{uid:'Uam',amtS:10000,byUid:'Uaaa1'},{uid:'Uaaa1',amtS:10000}],rid:'rid22zzzzzzz'}); }catch(x){ e=x.message; }
  ok(/มีคนจ่ายแทนอยู่แล้ว/.test(e),'จ่ายแทนซ้อนสองชั้น = ไม่ให้สร้าง');
}
// 23) 🗓 รายการประจำรายสัปดาห์/รายปี
{ const P=run('moneyRecPer_'), D=run('moneyRecDue_');
  const w={freq:'w',wd:5}; // ศุกร์
  ok(P(w,'2026-12-09').from==='2026-12-07' && P(w,'2026-12-09').to==='2026-12-13' && D(w,'2026-12-09')==='2026-12-11','รายสัปดาห์: รอบจันทร์–อาทิตย์ · ครบกำหนดวันศุกร์');
  ok(D({freq:'w',wd:0},'2026-12-09')==='2026-12-13','รายสัปดาห์วันอาทิตย์ = ท้ายรอบ');
  ok(P({freq:'y'},'2026-12-09').key==='2026' && D({freq:'y',mon:2,day:31},'2026-03-01')==='2026-02-28','รายปี: 31 ก.พ. = วันสุดท้ายของเดือน');
  ok(D({day:31},'2026-11-05')==='2026-11-30' && P({},'2026-11-05').key==='2026-11','รายเดือนเหมือนเดิม');
  const set=run('moneyCfgSet_'); const c=set({recur:[{id:'rw',note:'ค่าแม่บ้าน',amount:500,freq:'w',wd:6,until:'2027-03-31'}]});
  ok(c.recur[0].freq==='w' && c.recur[0].wd===6 && c.recur[0].until==='2027-03-31','บันทึกความถี่และวันสิ้นสุด');
}
// 24) 🗄 ย้ายบิลเก่าไปแท็บเก็บ: เฉพาะบิลจ่ายครบ/ยกเลิกที่เก่าเกิน 60 วัน (กองกลาง/บิลเปิด/บิลใหม่ไม่ย้าย)
{ run(`var __AR=[], __DEL=[]; grpRaw_=()=>[
  ['b1','G1','t',JSON.stringify({status:'done',date:'2026-08-01'}),'2026-08-02T10:00:00'],
  ['b2','G1','t',JSON.stringify({status:'open',date:'2026-08-01'}),'2026-08-02T10:00:00'],
  ['b3','G1','t',JSON.stringify({status:'done',date:'2026-11-20'}),'2026-11-21T10:00:00'],
  ['p1','G1','t',JSON.stringify({kind:'pool',status:'done',date:'2026-01-01'}),'2026-01-02T10:00:00'],
  ['b4','G1','t',JSON.stringify({status:'void',date:'2026-07-01'}),'2026-11-30T10:00:00'],
  ['b5','G1','t',JSON.stringify({status:'void',date:'2026-07-01'}),'2026-07-02T10:00:00']];
  grpSheet_=()=>({deleteRow:n=>__DEL.push(n)}); grpArcSheet_=()=>({getLastRow:()=>1,getRange:()=>({setNumberFormat(){return this},setValues:v=>{__AR.push(...v)}})});`);
  const n=run('grpArchive_')(true);
  ok(n===2 && run('__AR').map(r=>r[0]).join()==='b1,b5' && run('__DEL').join()==='7,2','ย้ายเฉพาะบิลจบแล้วเก่าเกิน 60 วัน (ลบจากล่างขึ้นบน)');
}
// 25) 💬 แจ้งปัญหา / เสนอแนะ: บันทึก + การ์ดขอบคุณ + จำกัด 5/วัน + สรุป 20:00 + แก้แล้วแจ้งกลับครั้งเดียว
{ run(`var __FB=[], __PUSH=[], __OWN=[];
  var __fbSh={appendRow:r=>__FB.push(r.slice()),getLastRow:()=>__FB.length+1,setFrozenRows(){},getRange:(r,c,nr,nc)=>({setNumberFormat(){return this},
    getValues:()=>__FB.map(x=>x.slice(0,nc)),getValue:()=>r===1?'dup':(__FB[r-2]||[])[c-1],setValue:v=>{ if(r>1) __FB[r-2][c-1]=v; }})};
  ss_=()=>({getSheetByName:n=>n==='Feedback'&&__FB.length?__fbSh:null,insertSheet:()=>{__FB.length=0;return {appendRow(){},setFrozenRows(){},getRange:()=>({setNumberFormat(){}})};}});
  fbSheet_=()=>__fbSh; line_=(p,b)=>__PUSH.push(b); push_=t=>__OWN.push(t); pushCard_=m=>__OWN.push(JSON.stringify(m)); pushFunOk_=()=>true; var __GS=[], __GT=[]; gachaStat_=(u,i)=>__GS.push([u,i]); gachaGrant_=(u,n,w)=>__GT.push([u,n,w]);`);
  const save=run('fbSave_'), who={src:'web',uid:'Ujo1234567890',name:'จอ'};
  const r=save({kind:'bug',text:'  กดจ่ายแล้วค้าง  ',page:'hk',cv:'v185',errs:['e1','e2','e3','e4']},who);
  const row=run('__FB')[0];
  ok(/^F/.test(r.id) && row[5]==='bug' && row[6]==='กดจ่ายแล้วค้าง' && row[12]==='new' && JSON.parse(row[10]).errs.length===3,'บันทึกเรื่อง: ตัดช่องว่าง เก็บ error ไม่เกิน 3');
  const ack=run('__PUSH')[0];
  ok(r.thanked && ack.to==='Ujo1234567890' && /ขอบคุณที่แจ้งปัญหา/.test(ack.messages[0].altText),'ผู้แจ้งได้การ์ดขอบคุณทันที');
  save({kind:'idea',text:'อยากให้มีโหมดทริป'},who);
  ok(/ขอบคุณสำหรับคำแนะนำ/.test(run('__PUSH')[1].messages[0].altText),'คำแนะนำได้การ์ดอีกแบบ');
  let e=''; try{ save({kind:'bug',text:'ab'},who); }catch(x){ e=x.message; } ok(/สักนิด/.test(e),'ข้อความสั้นเกิน = ไม่รับ');
  save({text:'สาม'},who); save({text:'สี่ๆ'},who); save({text:'ห้าๆ'},who);
  e=''; try{ save({text:'หกๆๆ'},who); }catch(x){ e=x.message; } ok(/ครบ 5 เรื่อง/.test(e),'คนละไม่เกิน 5 เรื่องต่อวัน');
  const nOwnPush=run('__PUSH').length; save({text:'เจ้าของลอง'},{src:'owner',uid:'Uowner',name:'คุณ'});
  ok(run('__PUSH').length===nOwnPush,'เจ้าของแจ้งเอง = ไม่ส่งการ์ดหาตัวเอง');
  const n=run('fbDigest_')(true);
  ok(n===6 && /🐞 ปัญหา 5 · 💡 คำแนะนำ 1/.test(run('__OWN')[0]) && /admin\.html#fb/.test(run('__OWN')[0]),'สรุปให้เจ้าของรวมทุกเรื่อง + ลิงก์หน้าผู้ดูแล');
  ok(run('fbDigest_')(true)===0 && run('__OWN').length===1,'ไม่มีเรื่องใหม่ = ไม่ส่งสรุป');
  const set=run('fbSet_'), id=r.id, before=run('__PUSH').length;
  ok(set({id,status:'doing'}).told===false && run('__FB')[0][12]==='doing','เปลี่ยนเป็นกำลังแก้ ไม่ส่งอะไร');
  ok(set({id,status:'done',tell:true,note:'แก้ใน v186'}).told===true && /แก้ไขเรียบร้อยแล้ว/.test(run('__PUSH')[before].messages[0].altText) && run('__FB')[0][13]==='แก้ใน v186','แก้แล้ว + แจ้งเขา = การ์ดแก้แล้ว + เก็บโน้ต');
  ok(set({id,status:'done',tell:true}).told===false && run('__PUSH').length===before+1,'แจ้งซ้ำไม่ได้ (ส่งครั้งเดียว)');
  ok(run('__GS').length===1 && run('__GS')[0][1].bugfix===1 && run('__FB')[0][16],'แก้แล้ว = นับภารกิจแจ้งปัญหาที่แก้แล้ว ครั้งเดียว');
  ok(/รับรางวัล/.test(JSON.stringify(run('__PUSH')[before])),'การ์ดแก้แล้วมีปุ่มรับรางวัล');
  const ideaRow=run('__FB').find(x=>x[5]==='idea'); set({id:ideaRow[0],status:'skip'}); ok(run('__GS').length===1,'ไม่ทำ = ไม่ได้รางวัล');
  const pn=run('__PUSH').length; set({id:ideaRow[0],status:'doing',tell:true}); set({id:ideaRow[0],status:'doing',tell:true});
  ok(run('__PUSH').length===pn+1 && /เข้าชิงรางวัลเหมียวเบล/.test(run('__PUSH')[pn].altText||run('__PUSH')[pn].messages[0].altText),'อนุมัติไอเดีย = การ์ดเข้าชิงเหมียวเบล ส่งครั้งเดียว');
  ok(!/เข้าชิง/.test(run('__PUSH')[1].messages[0].altText),'ตอนส่งไอเดีย = ขอบคุณอย่างเดียว ยังไม่เข้าชิง');
  ok(run('__GS')[1][1].meowbel===1 && run('__GT').length===2 && run('__GT')[0][1]===1 && run('__GT')[1][1]===2,'แก้แล้ว = ตั๋ว 1 · อนุมัติไอเดีย = ตั๋ว 2 + ภารกิจทันที');
  ok(/ตั๋วสุ่มการ์ดแมว 2 ใบ/.test(JSON.stringify(run('__PUSH')[pn])),'การ์ดเข้าชิงบอกรางวัล');
  const pd=run('__PUSH').length; set({id:ideaRow[0],status:'done',tell:true}); ok(run('__GT').length===2 && run('__GS').length===2 && run('__PUSH').length===pd+1 && !/ตั๋วสุ่มการ์ดแมว/.test(JSON.stringify(run('__PUSH')[pd])),'ไอเดียทำเสร็จ = การ์ดแจ้งข่าว ไม่ให้รางวัลซ้ำ');
  // 🔁 เรื่องซ้ำ: แจ้งก่อนต้นทางเสร็จ = เดินตามต้นทาง ได้รางวัล · แจ้งหลังต้นทางเสร็จ = ไม่ทำ ไม่มีรางวัล
  const bugs=run('__FB').filter(x=>x[5]!=='idea'&&x[0]!==id), d1=bugs[0][0], d2=bugs[1][0];
  run("__FB.forEach(x=>{ if(x[0]==='"+d1+"') x[1]='2026-12-01T09:00:00'; })");
  const o2=bugs[2][0]; set({id:o2,status:'doing'}); set({id:d1,dup:o2}); ok(run('__FB').find(x=>x[0]===d1)[12]==='doing' && run('__FB').find(x=>x[0]===d1)[19]===o2,'ผูกเรื่องซ้ำ = สถานะตามต้นทาง');
  const g0=run('__GT').length; set({id:o2,status:'done'}); ok(run('__FB').find(x=>x[0]===d1)[12]==='done' && run('__GT').length===g0+2,'ต้นทางแก้แล้ว = เรื่องซ้ำได้รางวัลด้วย');
  run("__FB.forEach(x=>{ if(x[0]==='"+d2+"') x[1]='2099-01-01T09:00:00'; })");
  const g1=run('__GT').length, rr=set({id:d2,dup:o2}); ok(rr.dupLate && run('__FB').find(x=>x[0]===d2)[12]==='skip' && run('__GT').length===g1,'แจ้งซ้ำหลังต้นทางเสร็จ = ไม่ทำ ไม่มีรางวัล');
  const mine=run('fbMine_')('Ujo1234567890').mine; ok(mine.length===5 && mine.find(x=>x.id===id).status==='done' && mine.find(x=>x.id===id).note==='แก้ใน v186' && !mine.some(x=>x.text==='เจ้าของลอง'),'เรื่องที่ฉันแจ้ง: เห็นเฉพาะของตัวเอง พร้อมสถานะ/สิ่งที่แก้');
  const L=run('fbList_')(); ok(L[0].text==='เจ้าของลอง' && L[0].canTell===false && L.find(x=>x.id===id).told,'รายการในหน้าผู้ดูแล: ใหม่สุดก่อน เจ้าของแจ้งกลับไม่ได้');
}
// 26) 🤖 AI คัดเรื่องที่แจ้ง: เขียนผลลงแถว + สรุปรวม + ใส่ในสรุป 20:00
{ run(`__FB.length=0; aiJson_=(b,m,prompt)=>{ const L=JSON.parse(prompt.split('เรื่องที่ต้องคัด: ')[1]); return { items: L.map((x,i)=>({id:x.id,type:i?'ไอเดียดี':'บั๊กจริง',worth:i?3:9,verdict:i?'ควรทำ':'ทำเลย',severity:'สูง',effort:'เล็ก',summary:'สรุป '+x.text,why:'เพราะ'})), overview: 'ทำบั๊กจ่ายเงินก่อน' }; };`);
  ctx.__store = null; run("props.setProperty('GEMINI_API_KEY','k'); props.deleteProperty('FB_DIGEST'); props.deleteProperty('FB_SINCE');");
  const who={src:'web',uid:'Uam1234567890x',name:'แอม'};
  run(`CacheService.getScriptCache().remove('fb:'+'Uam1234567890x'.slice(-16)+todayStr_())`);
  run('fbSave_')({kind:'bug',text:'จ่ายเงินแล้วยอดไม่หาย'},who); run('fbSave_')({kind:'idea',text:'อยากได้โหมดมืด'},who);
  const n=run('fbDigest_')(true), L=run('fbList_')();
  ok(L.every(x=>x.ai) && L.find(x=>x.kind==='bug').ai.worth===5 && L.find(x=>x.kind==='bug').ai.verdict==='ทำเลย','AI คัดแล้วเขียนผลลงทุกแถว คะแนนบีบให้อยู่ 1-5');
  ok(/AI สรุป: ทำบั๊กจ่ายเงินก่อน/.test(run('__OWN').slice(-1)[0]) && /🤖 ทำเลย/.test(run('__OWN').slice(-1)[0]),'สรุป 20:00 มีบทสรุป AI และคำตัดสินรายเรื่อง');
  const again=run('fbTriage_')(); ok(again.items.length===0,'เรื่องที่คัดแล้วไม่คัดซ้ำ (ประหยัดโควตา AI)');
  run("props.deleteProperty('GEMINI_API_KEY')");
}
// 27) 💸 สลิปจ่ายขาด/เกิน: ขาด = จดบางส่วน · โอนเพิ่มครบ = ติ๊ก · เกิน = ถามคนจ่ายก่อน · เก็บไว้ = หักบิลหน้า · ลบบิล = คืนเงินเก็บ
{ run('for(const k in __B) delete __B[k]'); run(`(()=>{ const C={G1:{seen:{Uowner:'นิติ',Ujo:'จอ',Uam:'แอม'},name:'แก๊ง'}}; grpCfg_=()=>C; grpCfgSave_=()=>{}; hkFolder_=()=>({createFile:()=>({getId:()=>'F'+Math.random()})}); })()`);
  const am={uid:'Uam',disp:'แอม'};
  const mk=t=>run('grpBill_')(run('hkCreate_')(me,grp,{title:t,totalS:60000,mode:'equal',payerShareS:30000,members:[{uid:'Uam',amtS:30000}]}).bill.id);
  let b=mk('ปิ้งย่าง27');
  const slip=(a,ref)=>({kind:'slip',amount:a,date:'2026-12-03',ref:ref,bank:'SCB',payee:'นิติ',payer:'แอม'});
  let r=run('hkPaid_')(am,b,{slip:'x',__bytes:Buffer.from('a'),__hash:'h27a',__slip:slip(250,'R27AAAAA1')});
  b=run('grpBill_')(b.id);
  ok(r.part && b.members[0].st==='wait' && run('grpDueS_')(b,'Uam')===5000 && /ขาดอีก ฿50/.test(r.why),'โอน 250 จาก 300 = จดจ่ายบางส่วน ยังขาด 50 ไม่ติ๊ก');
  ok(run('hkView_')(b,am).dueS===5000 && run('hkView_')(b,am).partS===25000,'หน้าจ่ายเห็นยอดที่ขาด 50 (QR ใส่ 50)');
  let e=run('hkPaid_')(am,b,{slip:'x',__bytes:Buffer.from('b'),__hash:'h27a',__slip:slip(50,'R27AAAAA2')});
  ok(!e.auto && /เคยส่งมาแล้ว/.test(e.why||''),'รูปสลิปเดิมส่งซ้ำ = ไม่นับ');
  b=run('grpBill_')(b.id); b.members.forEach(m=>{m.st='wait';}); run('grpSave_')(b);
  r=run('hkPaid_')(am,b,{slip:'x',__bytes:Buffer.from('c'),__hash:'h27c',__slip:slip(50,'R27AAAAA3')});
  b=run('grpBill_')(b.id);
  ok(r.auto && b.members[0].st==='ok','โอนเพิ่ม 50 = ครบ 300 ติ๊กจ่ายให้');
  let b2=mk('หมูกระทะ27');
  r=run('hkPaid_')(am,b2,{slip:'x',__bytes:Buffer.from('d'),__hash:'h27d',__slip:slip(330,'R27AAAAA4')});
  b2=run('grpBill_')(b2.id);
  ok(r.over===3000 && b2.members[0].st==='ok' && b2.over.Uam.st==='ask','โอน 330 จาก 300 = ติ๊กครบ + จดเงินเกิน 30 รอเลือก');
  let x=''; try{ run('grpOverSet_')(b2,'Uowner','Uam','keep'); }catch(q){ x=q.message; } ok(/เฉพาะ/.test(x),'คนได้เงินเลือกแทนไม่ได้ ต้องคนโอนเกินเลือก');
  run('grpOverSet_')(b2,'Uam','Uam','keep');
  ok(run('grpCreditOf_')('G1','Uowner','Uam')===3000,'เก็บไว้หักบิลหน้า = มีเงินเก็บ 30');
  let b3=mk('ข้าวมันไก่27');
  ok(run('grpDueS_')(b3,'Uam')===27000 && run('grpCreditOf_')('G1','Uowner','Uam')===0,'บิลใหม่ของคนจ่ายก่อนคนเดิม = หัก 30 ให้เอง เหลือ 270');
  run('hkVoidBill_')(b3);
  ok(run('grpCreditOf_')('G1','Uowner','Uam')===3000,'ลบบิลที่หักไปแล้ว = เงินเก็บ 30 กลับคืน');
  b2=run('grpBill_')(b2.id); run('grpOverSet_')(b2,'Uam','Uam','refund');
  ok(b2.over.Uam.st==='refund' && b2.over.Uam.rs===3000 && run('grpCreditOf_')('G1','Uowner','Uam')===0,'เปลี่ยนใจจากเก็บไว้ → ขอเงินคืน 30 (เอาออกจากเงินเก็บ)');
  const home=run('hkHome_')(me,null); ok(home.over.some(o=>!o.mine && o.st==='refund' && o.s===3000),'หน้าแรกคนได้เงินเห็น "ต้องคืนแอม ฿30"');
  run('grpOverSet_')(b2,'Uowner','Uam','sent'); ok(b2.over.Uam.rst==='told','คนได้เงินกดโอนคืนแล้ว = รอแอมยืนยัน');
  run('grpOverSet_')(b2,'Uam','Uam','got'); ok(b2.over.Uam.rst==='ok' && !run('hkHome_')(me,null).over.length,'แอมกดได้คืนแล้ว = จบ หายจากหน้าแรก');
  let b4=mk('ไอติม27'); run('grpPay_')(b4,'Uam',31000,{r:'X'},'แอม'); b4=run('grpBill_')(b4.id); run('grpOverSet_')(b4,'Uam','Uam','gift');
  ok(b4.over.Uam.st==='gift' && run('grpCreditOf_')('G1','Uowner','Uam')===0,'ไม่ต้องคืน = จบ ไม่มีเงินเก็บ');
}
// 28) 💸 สลิปในกลุ่ม: ขาด → การ์ดบอกยอดที่ขาด · ส่งเพิ่มครบ → ติ๊ก · เกิน → การ์ดมีปุ่มให้คนจ่ายก่อน
{ run('for(const k in __B) delete __B[k]'); run("delete grpCfg_().G1.credit");
  run(`__R=[]; UrlFetchApp={fetch:()=>({getResponseCode:()=>200,getBlob:()=>({getBytes:()=>[Math.floor(Math.random()*999)]})})}; Utilities.DigestAlgorithm={SHA_256:1}; Utilities.computeDigest=(a,b)=>String(Math.random()).split('').map(c=>c.charCodeAt(0)); Utilities.newBlob=(x)=>({getBytes:()=>Buffer.from(String(x))});
    grpLocked_=(t,f)=>f(); reply_=(t,m)=>__R.push(typeof m==='string'?m:JSON.stringify(m)); grpReplyMsgs_=(t,m)=>__R.push(JSON.stringify(m)); grpName_=()=>'แอม';`);
  const b=run('grpBill_')(run('hkCreate_')(me,grp,{title:'ส้มตำ28',totalS:60000,mode:'equal',payerShareS:30000,members:[{uid:'Uam',amtS:30000}]}).bill.id);
  let n=0; const send=a=>{ run(`hkSlipRead_=()=>({kind:'slip',amount:${a},date:'2026-12-03',ref:'R28XXXX${++n}',bank:'SCB',payee:'นิติ',payer:'แอม'})`); run(`grpSlipImage_({replyToken:'t',message:{id:'m'}},'G1','Uam',{})`); return run('__R').slice(-1)[0]; };
  let out=send(200);
  ok(/ยังขาดอีก ฿100/.test(out) && run('grpBill_')(b.id).members[0].st==='wait','สลิปในกลุ่ม 200 จาก 300 = การ์ด "ยังขาดอีก ฿100"');
  out=send(100);
  ok(/โอนเพิ่มครบแล้ว/.test(out) && run('grpBill_')(b.id).members[0].st==='ok','ส่งสลิปเพิ่ม 100 = ครบ ติ๊กจ่ายให้');
  const b2=run('grpBill_')(run('hkCreate_')(me,grp,{title:'ลาบ28',totalS:20000,mode:'equal',payerShareS:10000,members:[{uid:'Uam',amtS:10000}]}).bill.id);
  out=send(150);
  ok(/โอนเกินมา ฿50/.test(out) && /gov\|/.test(out) && run('grpBill_')(b2.id).members[0].st==='ok','สลิปเกิน 50 = ติ๊กครบ + การ์ดปุ่มโอนคืน/เก็บไว้');
}

// 🧾 สลิปที่ดูไม่ออกว่าโอนให้ใคร (ค้าง 2 คน ชื่อผู้รับไม่ตรงใคร): เก็บไว้ + ปุ่มเปิดเว็บ · คนอื่นกด = ปุ่มนี้สำหรับ X · คนส่งเลือก = ตรวจกับบิลคนนั้น
{ run('for(const k in __B) delete __B[k]'); run("delete __store_dummy");
  run(`globalThis.__SQ=[['id','data','at']]; { const _gt = grpTab_; grpTab_ = (n, h) => n !== 'SlipQ' ? _gt(n, h) : ({ getLastRow: () => __SQ.length,
    getRange: (r, c, n2, m) => ({ getValues: () => __SQ.slice(r - 1, r - 1 + n2).map(x => x.slice(0, m)), clearContent() { __SQ.length = 1; return this; }, setNumberFormat() { return this; }, setValues(v) { v.forEach((x, i) => { __SQ[r - 1 + i] = x; }); return this; } }) }); } SLIPQ_MEMO = null;`);
  run(`hkFolder_=()=>({createFile:()=>({getId:()=>'FQ'})}); DriveApp={getFileById:()=>({getBlob:()=>({getBytes:()=>[1,2,3]})})}; Utilities.base64Encode=()=>'AAA'; grpEnsureTok_=()=>'TOK'; oaUriOnly_=m=>m;`);
  const jo={uid:'Ujo',disp:'จอ'}, am={uid:'Uam',disp:'แอม'};
  const b1=run('grpBill_')(run('hkCreate_')(me,grp,{title:'ข้าวQ',totalS:60000,mode:'equal',payerShareS:30000,members:[{uid:'Uam',amtS:30000}]}).bill.id);
  const b2=run('grpBill_')(run('hkCreate_')(jo,grp,{title:'หนังQ',totalS:40000,mode:'equal',payerShareS:20000,members:[{uid:'Uam',amtS:20000}]}).bill.id);
  run(`hkSlipRead_=()=>({kind:'slip',amount:300,date:'2026-12-03',ref:'RQQQ00001',bank:'SCB',payee:'ใครไม่รู้',payer:'แอม'})`);
  run(`grpSlipImage_({replyToken:'t',message:{id:'m'}},'G1','Uam',{})`);
  const out=run('__R').slice(-1)[0], q=(run('SLIPQ_MEMO=null'),run('grpSlipQ_')()), id=Object.keys(q)[0];
  ok(id && /sq=/.test(out) && /โอนให้ นิติ/.test(out) && /โอนให้ จอ/.test(out) && q[id].u==='Uam','ค้าง 2 คน ดูไม่ออก = เก็บสลิป + ปุ่ม "โอนให้ X" ทุกคนที่ค้าง');
  const vj=run('hkSlipQView_')(jo,grp,{sq:id}); ok(vj.st==='notyou' && vj.who==='แอม' && !vj.thumb,'คนอื่นเปิด = ปุ่มนี้สำหรับแอม (ไม่เห็นรูปสลิป)');
  let bad=''; try{ run('hkSlipQTo_')(jo,grp,{sq:id,to:0}); }catch(e){ bad=e.message; } ok(/ปุ่มนี้สำหรับ แอม/.test(bad),'คนอื่นยืนยันแทนไม่ได้');
  const va=run('hkSlipQView_')(am,grp,{sq:id}); ok(va.st==='mine' && va.payers.join()==='นิติ,จอ' && va.thumb==='AAA','แอมเปิด = เลือกผู้รับได้ + เห็นรูปสลิป');
  const i=va.payers.indexOf('นิติ'), r=run('hkSlipQTo_')(am,grp,{sq:id,to:i,inChat:true});
  const m1=run('grpBill_')(b1.id).members[0], m2=run('grpBill_')(b2.id).members[0];
  ok(r.res==='told' && m1.st==='told' && m1.slipWhy && m2.st==='wait' && r.msgs.length===1,'เลือกนิติ (ชื่อผู้รับไม่ตรง) = แจ้งจ่ายบิลนิติพร้อมสลิป รอนิติยืนยัน · บิลจอไม่โดน');
  const again=run('hkSlipQTo_')(am,grp,{sq:id,to:1}); ok(again.again && run('grpBill_')(b2.id).members[0].st==='wait','กดซ้ำ = ไม่ทำซ้ำ');
  ok(run('hkSlipQView_')(am,grp,{sq:id}).st==='done' && run('hkSlipQView_')(am,grp,{sq:'nope'}).st==='gone','เลือกแล้ว = หน้าเลือกแล้ว · ไม่มี = หมดเวลา');
}
// ❌ คนจ่ายก่อนตีกลับการแจ้งจ่าย: แถวกลับเป็นยังไม่จ่าย + เหตุผลขึ้นให้เจ้าของแถว + สลิปเดิมถูกจำไว้
{ run('for(const k in __B) delete __B[k]');
  const jo={uid:'Ujo',disp:'จอ'};
  let b=run('grpBill_')(run('hkCreate_')(me,grp,{title:'ตีกลับ',totalS:20000,mode:'equal',payerShareS:10000,members:[{uid:'Ujo',amtS:10000}]}).bill.id);
  const m=b.members[0]; m.slipHash='hrej1'; m.slipRef='REJ0001'; run('grpSetSt_')(b,[m],'told');
  b=run('grpBill_')(b.id);
  let r=run('hkOk_')(me,b,{k:b.members[0].k,reject:'fake'});
  b=run('grpBill_')(b.id);
  ok(b.members[0].st==='wait' && b.members[0].rej.w==='fake' && !b.members[0].slipHash && b.members[0].rejSlips[0].h==='hrej1','ตีกลับ = ยังไม่จ่าย + จำสลิปที่ไม่ผ่าน');
  const v=run('hkView_')(b,jo); ok(v.mine[0].rej==='fake','เจ้าของแถวเห็นเหตุผลที่ถูกตีกลับ');
  let bad=false; try{ run('hkOk_')(me,run('grpBill_')(b.id),{k:b.members[0].k,reject:'fake'}); }catch(e){ bad=true; } ok(bad,'แถวที่ยังไม่แจ้งจ่าย ตีกลับซ้ำไม่ได้');
}
// ภาพหัวขยับ: #29/#32/#20/#25 ใช้ oa2a-*.png + animated · ใบอื่นภาพนิ่ง
{
  const a = ctx.oa2Hero_('32'), b = ctx.oa2Hero_('x');
  ok(a.animated === true && /oa2a-32\.png/.test(a.url), 'ภาพหัวขยับ #32 = APNG animated');
  ok(!b.animated && /oa2-x\.png/.test(b.url), 'ใบที่ไม่อยู่ใน OA2_ANIM ไม่มี animated');
  ok(['28','28-1','28-2','10','10-1','36'].every(k => { const h = ctx.oa2Hero_(k); return h.animated === true && h.url.indexOf('oa2a-' + k + '.png') > 0; }), 'ชุด 4 (#28 #10 #36) = APNG animated');
  ok(['24','26','30','30-1','30-2','30-3','30-4','6','6-1','5','5-1','5-2','5-3','5-4','4','4-1'].every(k => { const h = ctx.oa2Hero_(k); return h.animated === true && h.url.indexOf('oa2a-' + k + '.png') > 0; }), 'ชุด 5–6 (#24 #26 #30 #6 #5 #4) = APNG animated');
  ok(['40','40-1','40-2','40-3','40-4','40-5','34','34-1','34-2'].every(k => { const h = ctx.oa2Hero_(k); return h.animated === true && h.url.indexOf('oa2a-' + k + '.png') > 0; }), 'ชุด 7 (#40 #34) = APNG animated');
  ok(['2','3','8','22','16','19','37','31','33','39','38','38-1'].every(k => { const h = ctx.oa2Hero_(k); return h.animated === true && h.url.indexOf('oa2a-' + k + '.png') > 0; }), 'ชุด 8 (การ์ดเจอไม่บ่อย) = APNG animated');
  ok(ctx.oa2Hero_('18').animated === true && ctx.oa2Hero_('18').url.indexOf('oa2a-18.png') > 0, '#18 สรุปแจ้งปัญหา = APNG animated');
}

// ✋ คนจ่ายก่อนเลือกยืนยันสลิปเองทุกใบ: สลิปผ่านการตรวจก็ยังเป็นแจ้งจ่าย (told) + ป้ายแมวดูสลิปแล้ว · ยอดไม่ตรงก็ไม่จดจ่ายบางส่วนแทน
{ run('for(const k in __B) delete __B[k]'); run(`(()=>{ const C={G1:{seen:{Uowner:'นิติ',Uam:'แอม'},name:'แก๊ง'}}; grpCfg_=()=>C; grpCfgSave_=()=>{}; hkFolder_=()=>({createFile:()=>({getId:()=>'F'+Math.random()})}); })()`);
  const keepMan = run('hkManual_'); run("hkManual_=u=>u==='Uowner'");
  const am={uid:'Uam',disp:'แอม'};
  const mk=t=>run('grpBill_')(run('hkCreate_')(me,grp,{title:t,totalS:60000,mode:'equal',payerShareS:30000,members:[{uid:'Uam',amtS:30000}]}).bill.id);
  const slip=(a,ref)=>({kind:'slip',amount:a,date:'2026-12-03',ref:ref,bank:'SCB',payee:'นิติ',payer:'แอม'});
  let b=mk('ยืนยันเอง1'), r=run('hkPaid_')(am,b,{slip:'x',__bytes:Buffer.from('m1'),__hash:'hm1',__slip:slip(300,'RMAN00001')});
  b=run('grpBill_')(b.id);
  ok(!r.auto && b.members[0].st==='told' && b.members[0].auto && /รอ/.test(r.why),'โหมดยืนยันเอง: สลิปถูกต้องก็ยังรอคนจ่ายก่อนกด ✓');
  ok(/แจ้งจ่ายแล้ว/.test(JSON.stringify(r.msg)) && !/ตรวจสลิปแล้ว/.test(JSON.stringify(r.msg)),'การ์ดในกลุ่ม = ตราน้ำเงิน แจ้งจ่ายแล้ว');
  let b2=mk('ยืนยันเอง2'); r=run('hkPaid_')(am,b2,{slip:'x',__bytes:Buffer.from('m2'),__hash:'hm2',__slip:slip(250,'RMAN00002')});
  b2=run('grpBill_')(b2.id);
  ok(!r.part && b2.members[0].st==='told' && b2.members[0].slipAmt===25000 && !(b2.part||{}).Uam,'ยอดสลิปไม่ตรง: ไม่จดจ่ายบางส่วนแทน เก็บยอดที่อ่านได้ไว้ให้คนจ่ายก่อนดู');
  ctx.hkManual_ = keepMan;
}
// 🧾 ชื่อผู้โอนในสลิป: ชื่อจริงต่างจากชื่อ LINE → คนรับยืนยัน = แมวจำ · คำต่อคำ/ซ่อนนามสกุล
{
  const hit = run('hkNameHit_');
  ok(!hit(['จอ'], 'นาย ติณณภพ สมใจ'), 'ชื่อ LINE "จอ" ไม่ตรงชื่อจริงในสลิป (ยังไม่จำ)');
  ok(hit(['ติณณภพ สมใจ'], 'นาย ติณณภพ ส***'), 'สลิปซ่อนนามสกุล ยังตรง');
  ok(hit(['Tinnapop Somjai'], 'MR. TINNAPOP S'), 'ชื่ออังกฤษตัวพิมพ์ต่างกัน ยังตรง');
  ok(!hit(['ติณณภพ สมใจ'], 'นาย สมชาย ใจดี'), 'คนละคน ไม่ตรง');
  ok(!hit(['ติณณภพ สมใจ'], 'นาย ธนา สมใจ'), 'นามสกุลเดียวกัน (พี่น้อง) ไม่นับว่าตรง');
  ok(hit(['ติณณภพ สมใจ'], 'ติณณ***'), 'ชื่อถูกซ่อนท้าย ยังตรง');
  run(`globalThis.__U={Ujo:{uid:"Ujo",name:"จอ",snd:hkSndParse_('')},Uben:{uid:"Uben",name:"เบน",snd:hkSndParse_('')}};
    hkUsers_=()=>globalThis.__U; hkUser_=u=>globalThis.__U[u]; hkUserSave_=(u,p)=>{globalThis.__U[u]=Object.assign({uid:u},globalThis.__U[u]||{},p); return globalThis.__U[u];};`);
  run('hkSndLearn_')('Ujo', 'นาย ติณณภพ สมใจ', 'G1');
  const bG1 = { gid: 'G1', members: [{ uid: 'Ujo', name: 'จอ' }, { uid: 'Uben', name: 'เบน' }] }, bG2 = { gid: 'G2', members: [{ uid: 'Ujo', name: 'จอ' }] };
  ok(hit(run('hkSenderOf_')('Ujo', 'จอ', 'Uowner', bG1).names, 'นาย ติณณภพ สมใจ'), 'ยืนยันครั้งเดียว จำทั้งกลุ่ม G1');
  ok(!hit(run('hkSenderOf_')('Ujo', 'จอ', 'Uowner', bG2).names, 'นาย ติณณภพ สมใจ'), 'กลุ่มอื่น (G2) ยังไม่จำ ต้องยืนยันเอง');
  run('hkSndLearn_')('Ujo', 'ติณณภพ ส.', 'G1'); ok(run('globalThis.__U.Ujo.snd.by.G1.length') === 1, 'ชื่อเดิมไม่จำซ้ำ');
  const slip = { kind: 'slip', amount: 250, date: '2026-12-03', ref: 'REF1234567', bank: 'KBANK', payee: 'นิติ', payer: 'นาย ติณณภพ สมใจ' };
  run('grpArcRows_=()=>[];');
  const pay = { names: ['นิติ'], label: 'นิติ' };
  const vBen = run('hkSlipVerdict_')(slip, null, '2026-12-03', 'h1', pay, run('hkSenderOf_')('Uben', 'เบน', 'Uowner', bG1));
  ok(!vBen.ok, 'เบนเอาสลิปของจอมาแจ้ง = ไม่ติ๊ก');
  run('globalThis.__U.Uben.snd = {s:["ติณณภพ"], at:"", by:{}}');
  const vTwin = run('hkSlipVerdict_')(slip, null, '2026-12-03', 'h1', pay, run('hkSenderOf_')('Uben', 'เบน', 'Uowner', bG1));
  ok(!vTwin.ok && /จอ/.test(vTwin.why), 'ชื่อในสลิปตรงกับเพื่อนอีกคนในบิล = ไม่ติ๊ก');
  ok(run('hkSlipVerdict_')(slip, null, '2026-12-03', 'h1', pay, run('hkSenderOf_')('Ujo', 'จอ', 'Uowner', bG2)).from, 'กลุ่มที่ยังไม่จำ = เก็บชื่อในสลิปไว้ให้ยืนยัน');
  // ชื่อที่ใส่เอง: ห้ามซ้ำคนอื่น + เปลี่ยนได้ทุก 30 วัน
  run('globalThis.__U.Uben.snd = hkSndParse_("")');
  let err = ''; try { run('hkMeSet_')({ uid: 'Uben', name: 'เบน' }, { snd: { thF: 'ติณณภพ', thL: 'สมใจ' } }, {}); } catch (e) { err = e.message; }
  ok(/มีคนอื่นใช้แล้ว/.test(err), 'ใส่ชื่อจริงของเพื่อนเป็นชื่อตัวเองไม่ได้');
  run('globalThis.__U.Uben.snd = {s:["เบญจ ใจดี"], at:"2026-11-20", chg:["2026-11-20","2026-11-25","2026-11-28"], by:{}}');
  err = ''; try { run('hkMeSet_')({ uid: 'Uben', name: 'เบน' }, { snd: { thF: 'เบญจมาศ', thL: 'ใจดี' } }, {}); } catch (e) { err = e.message; }
  ok(/เปลี่ยนได้อีกครั้ง/.test(err), 'เปลี่ยนชื่อที่ใส่เองได้ 3 ครั้งใน 30 วัน (ครบแล้ว = รอ)');
  run('globalThis.__U.Uben.snd = hkSndParse_("")');
  err = ''; try { run('hkMeSet_')({ uid: 'Uben', name: 'เบน' }, { snd: { thF: 'เบญจ' } }, {}); } catch (e) { err = e.message; }
  ok(/นามสกุล/.test(err), 'ต้องใส่นามสกุลด้วย');
  err = ''; try { run('hkMeSet_')({ uid: 'Uben', name: 'เบน' }, { snd: { enF: 'เบญ', enL: 'ใจ' } }, {}); } catch (e) { err = e.message; }
  ok(/A–Z/.test(err), 'ช่องอังกฤษต้องเป็นตัว A–Z');
  run('hkMeSet_')({ uid: 'Uben', name: 'เบน' }, { snd: { thF: 'สมใจ', thL: 'รักดี', enF: 'Somjai', enL: 'Rakdee' } }, {});
// 8.3) 💳 แก้บัญชีในเว็บกลุ่ม = รายการในแอปตรงกัน
{ const me={uid:'Uweb1',name:'เว็บ'}, S=p=>run('hkMeSet_')(me,p,null), _0=run("hkUserSave_('Uweb1',{name:'เว็บ',nick:'',pp:'',qr:'',qrFile:'',acct:'',bank:'',acctName:'',hide:'',pays:'',snd:{}})"), A=()=>run('hkAccts_')('Uweb1'), T=n=>'08'+String(n).padStart(8,'0');
  S({acct:'1112223334',bank:'kbank',acctName:'ก ข'}); S({acct:'5556667778',bank:'scb',acctName:'ก ข'});
  ok(A().length===2&&A().filter(x=>x.on).length===1&&A().find(x=>x.on).v==='5556667778','เปลี่ยนธนาคารในเว็บ = อันเก่ายังอยู่ในแอป');
  S({pp:T(1)}); run('hkAcctSet_')('Uweb1','edit',{id:A().find(x=>x.t==='pp').id,v:'',n:'ชื่อพร้อมเพย์'});
  ok(A().find(x=>x.t==='pp').n==='ชื่อพร้อมเพย์'&&A().find(x=>x.v==='5556667778').n==='ก ข','เปิดสองช่องทาง = ชื่อไม่ทับกัน');
  S({acct:''}); ok(!A().some(x=>x.v==='5556667778')&&A().some(x=>x.t==='pp'&&x.on),'ลบธนาคารในเว็บ = หายจากแอป');
  S({clearPay:true}); ok(A().length===1&&A()[0].v==='1112223334'&&!A()[0].on,'ลบพร้อมเพย์ในเว็บ = หายจากแอป'); }
  ok(run('JSON.stringify(globalThis.__U.Uben.snd.s)') === '["สมใจ รักดี","Somjai Rakdee"]', 'บันทึกชื่อไทย+อังกฤษ');
  ok(run('hkNameHit_')(run('hkSenderOf_')('Uben', 'เบน', 'Uowner', { gid: 'G9', members: [] }).names, 'MR. SOMJAI R'), 'สลิปชื่ออังกฤษตรงกับที่ใส่')
}
// 🛡 ตั๋วกันปั่น: ≥฿20 ต่อคน · คู่เดียวกัน (ไป+กลับ) ≤3 ใบ/วัน · host นับตอนบิลจบ ≥2 คนจ่ายจริง
{
  const fn = n => { const i = src.indexOf('function ' + n + '('); let d = 0, j = src.indexOf('{', i); for (; j < src.length; j++) { if (src[j] === '{') d++; else if (src[j] === '}' && !--d) break; } return src.slice(i, j + 1); };
  run(fn('gachaPayEvent_') + ';' + fn('gachaHostDone_') + `;
    globalThis.__G={}; globalThis.__ST=[]; gachaRow_=u=>(globalThis.__G[u]=globalThis.__G[u]||{d:{t:0}}); gachaGrant_=(u,n,w,r)=>{r.d.t+=n;}; gachaStat_=(u,o)=>globalThis.__ST.push([u,o]); grpPayMs_=()=>0;`);
  const bill = (payer, uid, amtS) => ({ id: 'b' + Math.random(), payer: { uid: payer }, members: [{ uid: uid, amtS: amtS, paidAt: '1' }] });
  const pe = (b) => run('gachaPayEvent_')(b, b.members);
  ok(pe(bill('Ua', 'Ub', 1900)).length === 0, 'บิลต่ำกว่า ฿20 ต่อคน = ไม่ได้ตั๋ว');
  ok(pe(bill('Ua', 'Ub', 2000)).length === 1, 'บิล ฿20 = ได้ตั๋ว');
  pe(bill('Ub', 'Ua', 2000)); pe(bill('Ua', 'Ub', 2000));
  ok(pe(bill('Ub', 'Ua', 2000)).length === 0, 'คู่เดิม ไป+กลับ ครบ 3 ใบแล้ววันนี้ = ไม่ได้เพิ่ม');
  ok(pe(bill('Uc', 'Ub', 2000)).length === 1, 'คู่อื่นยังได้ตั๋ว');
  const hb = { payer: { uid: 'Ua' }, members: [{ uid: 'Ub', amtS: 2000, st: 'ok' }, { uid: 'Uc', amtS: 500, st: 'ok' }] };
  run('gachaHostDone_')(hb); ok(!run('globalThis.__ST.length'), 'บิลจบแต่จ่ายจริง ≥฿20 แค่คนเดียว = ไม่นับเปิดบิล');
  hb.members[1].amtS = 2500; run('gachaHostDone_')(hb); run('gachaHostDone_')(hb);
  ok(run('globalThis.__ST.length') === 1, 'บิลจบ ≥2 คนจ่ายจริง = นับเปิดบิลครั้งเดียว');
}
// 🗂 ที่พักสลิปเก็บในแท็บ SlipQ: 50 ใบไม่หาย (เดิม Script Property เต็มที่ ~13)
{
  run('SLIPQ_MEMO=null'); const q = run('grpSlipQ_')();
  for (let i = 0; i < 50; i++) q['s' + i] = { g: 'G1', u: 'U' + i, a: 100, o: { payer: 'ชื่อยาวพอสมควร นามสกุลยาวพอสมควร', payee: 'ผู้รับเงินชื่อยาวพอสมควร' }, p: ['นิติ', 'จอ'], at: Date.now() };
  run('grpSlipQSave_')(q); run('SLIPQ_MEMO=null');
  ok(Object.keys(run('grpSlipQ_')()).length >= 50, 'ที่พักสลิป 50 ใบ ยังอยู่ครบ');
}
// 🔁 ID token หมดอายุ → ใช้ access token ของ LIFF (ต้องเป็นของช่องเรา)
{
  run(`props.setProperty('LIFF_CHANNEL','2012774388'); globalThis.__AT = '2012774388';
    CacheService = { getScriptCache: () => ({ get: () => null, put() {} }) };
    Utilities.computeDigest = () => [1,2,3]; Utilities.base64EncodeWebSafe = () => 'abcdefghijklmnopqrstuvwxyz0123456789ABCDEFG'; Utilities.DigestAlgorithm = { SHA_256: 1 };
    UrlFetchApp = { fetch: (u) => /verify\\?access_token/.test(u) ? { getResponseCode: () => 200, getContentText: () => JSON.stringify({ client_id: globalThis.__AT, expires_in: 3600 }) }
      : /v2\\/profile/.test(u) ? { getResponseCode: () => 200, getContentText: () => JSON.stringify({ userId: 'U' + 'a'.repeat(32), displayName: 'จอ' }) }
      : { getResponseCode: () => 400, getContentText: () => '{}' } };`);
  const at = 'eyJhbGciOiJIUzI1NiJ9.accesstokenvalue';
  ok(run('hkAuth_')('expiredidtoken', at).uid === 'U' + 'a'.repeat(32), 'ID token หมดอายุ + access token ของช่องเรา = เข้าได้');
  run('globalThis.__AT = "9999999999"'); let bad = '';
  try { run('hkAuth_')('expiredidtoken', at); } catch (e) { bad = e.message; }
  ok(/หมดอายุ/.test(bad), 'access token ของช่องอื่น = ไม่รับ');
  bad = ''; try { run('hkAuth_')('expiredidtoken', ''); } catch (e) { bad = e.message; }
  ok(/หมดอายุ/.test(bad), 'ไม่มี access token = บอกให้เปิดใหม่');
}
// 🧾 ลบชื่อที่แมวจำ: เจ้าตัว/แอดมิน/คนจ่ายก่อนของบิล · คนอื่นลบไม่ได้
{
  run(`globalThis.__U = { Ujo: { uid: 'Ujo', snd: { s: [], at: '', by: { G1: ['ติณณภพ สมใจ'] } } } };
    hkUsers_=()=>globalThis.__U; hkUser_=u=>globalThis.__U[u]||{uid:u}; hkUserSave_=(u,p)=>{globalThis.__U[u]=Object.assign({uid:u},globalThis.__U[u]||{},p); return globalThis.__U[u];};`);
  const g = { gid: 'G1', g: {} };
  let bad = ''; try { run('hkSndDel_')({ uid: 'Uben' }, g, { u: 'Ujo', n: 'ติณณภพ สมใจ' }); } catch (e) { bad = e.message; }
  ok(/ลบได้เฉพาะ/.test(bad), 'คนอื่นลบชื่อที่แมวจำไม่ได้');
  run('hkSndDel_')({ uid: 'Ujo' }, g, { u: 'Ujo', n: 'ติณณภพ สมใจ' });
  ok(!run('globalThis.__U.Ujo.snd.by.G1'), 'เจ้าตัวลบชื่อที่แมวจำได้');
  run(`globalThis.__U.Ujo.snd.by.G1 = ['ติณณภพ สมใจ']`);
  run('hkSndDel_')({ uid: 'Uadm' }, { gid: 'G1', g: { admin: 'Uadm' } }, { u: 'Ujo', n: 'ติณณภพ สมใจ' });
  ok(!run('globalThis.__U.Ujo.snd.by.G1'), 'แอดมินกลุ่มลบได้');
}
// 🍀 รางวัลดวงดี: ต้องมีจ่ายบิลจริงที่ยืนยันแล้วใน 7 วัน
{
  const fn = n => { const i = src.indexOf('function ' + n + '('); let d = 0, j = src.indexOf('{', i); for (; j < src.length; j++) { if (src[j] === '{') d++; else if (src[j] === '}' && !--d) break; } return src.slice(i, j + 1); };
  run(fn('gachaLucky_') + '; lnkSave_=()=>{}; gachaGrant_=(u,n,w,r)=>{r.d.t=(r.d.t||0)+n;};');
  const r1 = { d: {} }; ok(run('gachaLucky_')('Ux', r1).reward === 0, 'ไม่เคยจ่ายบิลจริง = เจอของ 1% แต่ไม่ได้ตั๋ว');
  const r2 = { d: { lp: run('todayStr_()') } }; ok(run('gachaLucky_')('Uy', r2).reward > 0, 'จ่ายบิลจริงในสัปดาห์ = ได้รางวัลดวงดี');
}
// 🧾 ใส่ชื่อจริงแล้วตรวจสลิปที่ค้างเพราะชื่อซ้ำให้ (ติ๊กเฉพาะที่ชื่อตรง ไม่ชนคนอื่น)
{
  const B = { id: 'rb1', gid: 'G1', status: 'open', title: 'ข้าวมันไก่', payer: { uid: 'Upay', name: 'นิติ' },
    members: [{ k: 'Ujo', uid: 'Ujo', name: 'จอ', st: 'told', slipFrom: 'นาย ติณณภพ ใจดี', slipRefP: 'REFX12345', amtS: 5000 },
              { k: 'Uben', uid: 'Uben', name: 'เบน', st: 'wait', amtS: 5000 }] };
  run(`globalThis.__U = { Ujo: { uid: 'Ujo', name: 'จอ', snd: { s: ['ติณณภพ ใจดี'], at: '', by: {} } }, Upay: { uid: 'Upay' }, Uben: { uid: 'Uben', name: 'เบน', snd: { s: [], at: '', by: {} } } };
    hkUsers_=()=>globalThis.__U; hkUser_=u=>globalThis.__U[u]||{uid:u}; hkManual_=()=>false;
    globalThis.__RB = ${JSON.stringify(B)}; grpRows_=()=>[globalThis.__RB]; grpSetSt_=(b,l,st)=>l.forEach(m=>{m.st=st;}); grpSave_=()=>{};`);
  const r = run('hkSndRecheck_')({ uid: 'Ujo', disp: 'จอ' });
  const m = run('globalThis.__RB.members[0]');
  ok(r.length === 1 && r[0].ok && m.st === 'ok' && m.slipRef === 'REFX12345' && !m.slipFrom, 'ใส่ชื่อจริงแล้ว สลิปที่ค้างเพราะชื่อ = ติ๊กให้');
  run(`globalThis.__RB.members[0].st='told'; globalThis.__RB.members[0].slipFrom='สมชาย รักดี'`);
  ok(!run('hkSndRecheck_')({ uid: 'Ujo', disp: 'จอ' }).length && run('globalThis.__RB.members[0].st') === 'told', 'ชื่อในสลิปเป็นคนอื่น = ยังไม่ติ๊ก');
}
// 🔄 ติดชื่อผู้รับ (คนจ่ายก่อนอัป QR อย่างเดียว) → คนจ่ายก่อนใส่ชื่อจริง = ตรวจใหม่ติ๊กให้ · ทั้งสองฝั่งต้องตรงจึงผ่าน
{
  const B = { id: 'rb2', gid: 'G1', status: 'open', title: 'ชาบู', payer: { uid: 'Uag', name: 'AG🦁' },
    members: [{ k: 'Ujo', uid: 'Ujo', name: 'จอ', st: 'told', slipTo: 'นาย อนุชา ก***', slipO: { to: 'นาย อนุชา ก***', fr: 'MR. TINNAPOP J', ref: 'REFAG7777' }, amtS: 5000 },
              { k: 'Uben', uid: 'Uben', name: 'เบน', st: 'told', slipO: { to: 'นาย อนุชา ก***', fr: 'นาย สมศักดิ์ ม***', ref: 'REFAG8888' }, amtS: 5000 }] };
  run(`globalThis.__U = { Ujo: { uid: 'Ujo', name: 'จอ', snd: { s: ['ติณณภพ อาทิตย์กวิน', 'Tinnapop Arthitkawin'], at: '', by: {} } }, Uag: { uid: 'Uag', name: 'AG🦁', snd: { s: [], by: {} } }, Uben: { uid: 'Uben', name: 'เบน', snd: { s: ['เบญจ ใจดี'], at: '', by: {} } } };
    hkUsers_=()=>globalThis.__U; hkUser_=u=>globalThis.__U[u]||{uid:u}; hkManual_=()=>false;
    globalThis.__RB = ${JSON.stringify(B)}; grpRows_=()=>[globalThis.__RB]; grpSetSt_=(b,l,st)=>l.forEach(m=>{m.st=st;}); grpSave_=()=>{};`);
  ok(!run('hkSndRecheck_')({ uid: 'Ujo', disp: 'จอ' }).length, 'คนจ่ายก่อนยังไม่ใส่ชื่อ = ตรวจใหม่ก็ยังไม่ผ่าน');
  run(`globalThis.__U.Uag.acctName = 'อนุชา กล้าหาญ'`);
  const r = run('hkSndRecheck_')({ uid: 'Uag', disp: 'AG🦁' });
  ok(r.length === 1 && run('globalThis.__RB.members[0].st') === 'ok' && run('globalThis.__RB.members[0].slipRef') === 'REFAG7777', 'คนจ่ายก่อนใส่ชื่อจริงแล้ว = สลิปที่ค้าง (ผู้โอนตรง) ติ๊กให้');
  ok(run('globalThis.__RB.members[1].st') === 'told', 'ผู้รับตรงแต่ชื่อผู้โอนไม่ตรง = ยังไม่ติ๊ก');
  run(`globalThis.__U.Uben.snd.s = ['สมศักดิ์ มั่นคง']`);
  ok(run('hkSndRecheck_')({ uid: 'Uben', disp: 'เบน' }).length === 1 && run('globalThis.__RB.members[1].st') === 'ok', 'แล้วคนโอนแก้ชื่อตัวเอง = ติ๊กให้');
}
// ✅ คนรับเงินกดยืนยัน = มีการ์ด "จ่ายแล้ว ✓" ส่งเข้ากลุ่ม (ในแชท: เว็บส่งเอง · นอกแชท: push)
{
  const fn = n => { const i = src.indexOf('function ' + n + '('); let d = 0, j = src.indexOf('{', i); for (; j < src.length; j++) { if (src[j] === '{') d++; else if (src[j] === '}' && !--d) break; } return src.slice(i, j + 1); };
  run(fn('hkOk_') + ';' + fn('grpPaidMsg_') + `; globalThis.__PUSH=[]; line_=(p,o)=>globalThis.__PUSH.push(o); hkView_=b=>({id:b.id}); grpSetSt_=(b,l,st)=>l.forEach(m=>m.st=st); hkSndLearn_=()=>{};
    oaCard_=o=>({card:o.title, sub:o.sub, hero:o.hero}); props.setProperty('QUOTA_PCT','0.1');`);
  const mk = () => ({ id: 'ok1', gid: 'G1', title: 'ค่าคอร์ท', status: 'open', payer: { uid: 'Up', name: 'EZP' }, members: [{ k: 'a', uid: 'Ua', name: 'จอ', st: 'told' }, { k: 'b', uid: 'Ub', name: 'Tin.', st: 'wait' }] });
  const r1 = run('hkOk_')({ uid: 'Up' }, mk(), { k: 'a', inChat: true });
  ok(r1.okMsg && /จอ จ่ายแล้ว/.test(r1.okMsg.card) && r1.okMsg.hero === '29-1' && /เหลืออีก 1 คน/.test(r1.okMsg.sub), 'ยืนยันในแชท = ได้การ์ดจ่ายแล้วให้เว็บส่งเข้ากลุ่ม');
  const r2 = run('hkOk_')({ uid: 'Up' }, mk(), { k: 'a' });
  ok(!r2.okMsg && run('globalThis.__PUSH.length') === 1, 'ยืนยันนอกแชท = push การ์ดเข้ากลุ่ม');
  ok(!/จ่ายแล้ว ✓/.test(JSON.stringify(run('hkOk_')({ uid: 'Up', disp: 'EZP' }, mk(), { k: 'a', undo: true, inChat: true }).okMsg || '')), 'ยกเลิกยืนยัน = ไม่ส่งการ์ด "จ่ายแล้ว ✓" (ส่งข้อความยกเลิกแทน)');
}
// ⏱ เวลาจ่ายในโพเดียม = ตอนเขาแจ้งจ่าย ไม่ใช่ตอนคนจ่ายก่อนยืนยัน (แก้บิลแล้วเวลาต้องไม่หาย)
{
  const fn = n => { const i = src.indexOf('function ' + n + '('); let d = 0, j = src.indexOf('{', i); for (; j < src.length; j++) { if (src[j] === '{') d++; else if (src[j] === '}' && !--d) break; } return src.slice(i, j + 1); };
  run(fn('grpSetSt_') + `; grpOwePay_=()=>{}; grpOweUnpay_=()=>{}; gachaPayEvent_=()=>[]; grpSave_=()=>{}; grpPodiumPush_=()=>{}; gachaPodium_=()=>{}; stamp_=()=>'2026-12-11T20:44:00';`);
  const b = { id: 'pt1', payer: { uid: 'Up' }, members: [{ k: 'a', uid: 'Ua', st: 'told', at: '2026-12-11T00:17:00' }] };
  run('grpSetSt_')(b, b.members, 'ok');
  ok(b.members[0].paidAt === '2026-12-11T00:17:00', 'แจ้งจ่ายไว้แต่ไม่มีเวลา (บิลที่แก้แล้ว) = ใช้เวลาแจ้งจ่าย 00:17 ไม่ใช่ตอนยืนยัน 20:44');
  const b2 = { id: 'pt2', payer: { uid: 'Up' }, members: [{ k: 'a', uid: 'Ua', st: 'told', at: '2026-12-11T00:17:00', paidAt: '2026-12-11T00:17:00' }] };
  run('grpSetSt_')(b2, b2.members, 'ok'); ok(b2.members[0].paidAt === '2026-12-11T00:17:00', 'มีเวลาแจ้งจ่ายอยู่แล้ว = คงเดิม');
  ok(/HK_EDIT_KEEP\.forEach/.test(src) && /'paidAt'/.test(src.slice(src.indexOf('HK_EDIT_KEEP'), src.indexOf('HK_EDIT_KEEP') + 80)), 'แก้บิลคงเวลาแจ้งจ่าย (paidAt) ไว้');
}
// 🏆 ทั้งเรื่องเวลา: แจ้งจ่าย → ยืนยัน → ยกเลิกยืนยัน → ยืนยันใหม่ = เวลาแจ้งจ่ายเดิม · แก้เวลาแล้วส่งโพเดียมใหม่
{
  const fn = n => { const i = src.indexOf('function ' + n + '('); let d = 0, j = src.indexOf('{', i); for (; j < src.length; j++) { if (src[j] === '{') d++; else if (src[j] === '}' && !--d) break; } return src.slice(i, j + 1); };
  let clock = '2026-12-11T00:17:00';
  run(['grpSetSt_', 'hkOk_', 'hkPodiumFix_', 'hkPodiumTimes_', 'grpRank_', 'grpPayMs_', 'grpPodiumFlex_', 'hkSlipTime_'].map(fn).join(';') + `; grpOwePay_=()=>{}; grpOweUnpay_=()=>{}; gachaPayEvent_=()=>[]; grpSave_=()=>{}; grpPodiumPush_=()=>{}; gachaPodium_=()=>{}; hkSndLearn_=()=>{}; hkView_=b=>({id:b.id});
    grpHall_=()=>[]; grpEnsureTok_=()=>'t'; hkUrl_=()=>'u'; oaCard_=o=>o; globalThis.__P=[]; line_=(a,o)=>globalThis.__P.push(o); props.setProperty('QUOTA_PCT','0.1'); grpCfg_=()=>({G1:{name:'แก๊ง'}});`);
  run('globalThis.__CLK = "2026-12-11T00:17:00"; stamp_ = () => globalThis.__CLK;');
  const b = { id: 'pz', gid: 'G1', title: 'ค่าคอร์ท', created: '2026-12-11T00:14:00', status: 'open', payer: { uid: 'Up', name: 'EZP' },
    members: [{ k: 'a', uid: 'Ua', name: 'จอ', st: 'wait' }, { k: 'b', uid: 'Ub', name: 'บอส', st: 'wait' }] };
  run('grpSetSt_')(b, [b.members[0]], 'told'); b.members[0].via = 'transfer'; b.members[0].slip = 'F1';
  run('globalThis.__CLK = "2026-12-11T20:30:00"'); run('hkOk_')({ uid: 'Up' }, b, { k: 'a' });
  run('globalThis.__CLK = "2026-12-11T20:31:00"'); run('hkOk_')({ uid: 'Up' }, b, { k: 'a', undo: true });
  ok(b.members[0].st === 'told' && b.members[0].paidAt === '2026-12-11T00:17:00', 'คนจ่ายก่อนยกเลิกยืนยัน = กลับเป็นแจ้งจ่ายแล้ว เวลาแจ้งจ่ายยังอยู่');
  run('globalThis.__CLK = "2026-12-11T20:40:00"'); run('hkOk_')({ uid: 'Up' }, b, { k: 'a' }); run('hkOk_')({ uid: 'Up' }, b, { k: 'b' });
  ok(b.members[0].paidAt === '2026-12-11T00:17:00', 'ยืนยันใหม่ = ยังนับเวลาแจ้งจ่าย 00:17');
  ok((b.hist || []).length >= 4, 'มีประวัติสำรองทุกการเปลี่ยนสถานะ');
  ok(b.status === 'done', 'จ่ายครบ');
  const t = run('hkPodiumTimes_')({ uid: 'Up' }, b);
  ok(t.rows.find(r => r.k === 'a').best === '2026-12-11T00:17:00', 'หน้าแก้เวลา เติมเวลาแจ้งจ่ายจากประวัติให้');
  run('globalThis.__CLK = "2026-12-11T20:50:00"');
  const r = run('hkPodiumFix_')({ uid: 'Up' }, b, { times: { b: '2026-12-11T15:31' }, inChat: true });
  const rows = JSON.stringify(r.msg.body);
  ok(/ฉบับแก้ไข/.test(r.msg.kicker) && rows.indexOf('จอ') < rows.indexOf('บอส') && /15\.3 ชม/.test(rows), 'โพเดียมใหม่: จอที่ 1 · บอส 15:31 (15.3 ชม.)');
  let bad = ''; try { run('hkPodiumFix_')({ uid: 'Ua' }, b, { times: {} }); } catch (e) { bad = e.message; }
  ok(/เฉพาะ/.test(bad), 'แก้เวลาโพเดียมได้เฉพาะคนจ่ายก่อน');
  bad = ''; try { run('hkPodiumFix_')({ uid: 'Up' }, b, { times: { b: '2099-01-01T00:00' } }); } catch (e) { bad = e.message; }
  ok(/ไม่เกินตอนนี้/.test(bad), 'ใส่เวลาในอนาคตไม่ได้');
}
// ✍️ คนจ่ายก่อนใส่ชื่อจริงให้เพื่อนในบิล (ไม่มีสลิปในระบบ) = จำในกลุ่มนี้ · คนอื่นใส่ไม่ได้
{
  run(`globalThis.__U = { Ubew: { uid: 'Ubew', name: 'พี่บิว', snd: hkSndParse_('') } }; hkUsers_=()=>globalThis.__U; hkUser_=u=>globalThis.__U[u]||{uid:u,snd:hkSndParse_('')}; hkUserSave_=(u,p)=>{globalThis.__U[u]=Object.assign({uid:u},globalThis.__U[u]||{},p);return globalThis.__U[u];};`);
  run(`globalThis.__B.sa1 = { id: 'sa1', gid: 'G1', title: 'ค่าคอร์ท', status: 'done', payer: { uid: 'Up', name: 'EZP' }, members: [{ k: 'w', uid: 'Ubew', name: 'พี่บิว', st: 'ok', amtS: 6000 }] }; hkView_=b=>({id:b.id});`);
  let bad = ''; try { ctx.hkApi_ ? 0 : 0; } catch (e) {}
  const api = (uid, body) => { try { return run('(me,grp,body)=>{ switch(body.action){' + src.slice(src.indexOf("case 'hk_snd_add': {"), src.indexOf("case 'hk_snd_slip': {")) + '} }')({ uid: uid }, { gid: 'G1' }, body); } catch (e) { return { err: e.message }; } };
  run('hkGet_=(id)=>globalThis.__B[id]');
  { const i = src.indexOf('function hkSndLearn_('); let d = 0, j = src.indexOf('{', i); for (; j < src.length; j++) { if (src[j] === '{') d++; else if (src[j] === '}' && !--d) break; } run(src.slice(i, j + 1)); }
  const r = api('Up', { action: 'hk_snd_add', b: 'sa1', k: 'w', n: 'นางสาว ชุติกาญจน์ ส.' });
  ok(r.ok && run('globalThis.__U.Ubew.snd.by.G1[0]') === 'นางสาว ชุติกาญจน์ ส.', 'คนจ่ายก่อนใส่ชื่อจริงให้พี่บิว = แมวจำในกลุ่มนี้');
  ok(/เฉพาะ/.test(api('Ux', { action: 'hk_snd_add', b: 'sa1', k: 'w', n: 'ชื่ออื่น' }).err || ''), 'คนอื่นใส่ชื่อให้ไม่ได้');
}
// 📣 ทุกการกดที่เปลี่ยนสถานะเงิน ต้องมีข้อความบอกกลุ่ม (ในแชท = คืนให้เว็บส่ง · นอกแชท = push)
{
  const fn = n => { const i = src.indexOf('function ' + n + '('); let d = 0, j = src.indexOf('{', i); for (; j < src.length; j++) { if (src[j] === '{') d++; else if (src[j] === '}' && !--d) break; } return src.slice(i, j + 1); };
  run(['hkTell_', 'hkSettleOk_', 'hkOk_', 'hkPaid_', 'hkUnits_', 'poolOk_', 'grpSetSt_', 'grpPaidMsg_'].map(fn).join(';') + `;
    globalThis.__PUSH=[]; line_=(a,o)=>globalThis.__PUSH.push(o); props.setProperty('QUOTA_PCT','0.1'); oaCard_=o=>({card:o.title,sub:o.sub});
    grpOwePay_=()=>{}; grpOweUnpay_=()=>{}; gachaPayEvent_=()=>[]; grpSave_=()=>{}; grpPodiumPush_=()=>{}; gachaPodium_=()=>{}; gachaHostDone_=()=>{}; hkView_=b=>({id:b.id}); hkSndLearn_=()=>{};
    grpMine_=(b,uid)=>b.members.filter(m=>m.uid===uid); hkUnitsOpen_=()=>true; hkUnitsRecalc_=b=>{ b.members.forEach(m=>{ m.amtS = (m.units||1)*3000; }); }; stamp_=()=>'2026-12-11T23:00:00';`);
  const mk = () => ({ id: 'tl', gid: 'G1', title: 'ค่าคอร์ท', status: 'open', payer: { uid: 'Up', name: 'EZP' }, members: [{ k: 'a', uid: 'Ua', name: 'จอ', st: 'told', paidAt: '2026-12-11T00:17:00', via: 'transfer', slip: 'F', amtS: 6000, units: 2 }, { k: 'b', uid: 'Ub', name: 'บิว', st: 'wait', amtS: 6000, units: 2 }] });
  // ยืนยันแบบหักลบ
  run('grpNetBills_ = () => [globalThis.__NB]'); run('globalThis.__NB = ' + JSON.stringify(mk()));
  const s1 = run('hkSettleOk_')({ uid: 'Up', disp: 'EZP' }, { gid: 'G1' }, { with: 'Ua', inChat: true });
  ok(s1.msg && /จอ จ่ายแล้ว/.test(s1.msg.card), 'ยืนยันแบบหักลบ = มีการ์ดจ่ายแล้วเข้ากลุ่ม');
  // คนจ่ายก่อนยกเลิกยืนยัน
  const b2 = mk(); b2.members[0].st = 'ok';
  const u1 = run('hkOk_')({ uid: 'Up', disp: 'EZP' }, b2, { k: 'a', undo: true, inChat: true });
  ok(u1.okMsg && /ยกเลิกการยืนยันของ จอ/.test(u1.okMsg.text) && b2.members[0].st === 'told', 'ยกเลิกยืนยัน = บอกกลุ่ม + กลับเป็นแจ้งจ่ายแล้ว');
  // เพื่อนยกเลิกแจ้งจ่าย
  const b3 = mk(); const u2 = run('hkPaid_')({ uid: 'Ua', disp: 'จอ' }, b3, { undo: true, inChat: true });
  ok(u2.msg && /จอ ยกเลิกการแจ้งจ่าย/.test(u2.msg.text), 'เพื่อนยกเลิกแจ้งจ่าย = บอกกลุ่ม');
  // แก้ชั่วโมง
  const b4 = mk(); const u3 = run('hkUnits_')({ uid: 'Ub', disp: 'บิว' }, b4, { units: 3, inChat: true });
  ok(u3.msg && /ยอดใหม่: บิว ฿90/.test(u3.msg.text), 'แก้ชั่วโมง = บอกยอดใหม่ในกลุ่ม');
  // ลงกองยืนยัน
  run(`poolView_ = p => ({ id: 'pool' }); grpRows_ = () => [globalThis.__PB]; globalThis.__PB = { id: 'pc1', gid: 'G1', status: 'open', payer: { uid: 'Up' }, members: [{ k: 'a', uid: 'Ua', name: 'จอ', st: 'told', amtS: 10000 }] };`);
  const u4 = run('poolOk_')({ uid: 'Up', disp: 'EZP' }, { gid: 'G1', name: 'ทริป', status: 'open', holder: { uid: 'Up' }, contribs: ['pc1'] }, { k: 'Ua', inChat: true });
  ok(u4.msg && /จอ ลงกองแล้ว/.test(u4.msg.card), 'คนถือกองยืนยันลงกอง = บอกกลุ่ม');
  // นอกแชท = push
  run('globalThis.__PUSH = []'); const b5 = mk(); b5.members[0].st = 'ok';
  const u5 = run('hkOk_')({ uid: 'Up', disp: 'EZP' }, b5, { k: 'a', undo: true });
  ok(!u5.okMsg && run('globalThis.__PUSH.length') === 1, 'กดนอกแชท = แมว push เข้ากลุ่มให้');
  ok(/hkTell_\(b\.gid, body, grpText_\('🗑 '/.test(src), 'ลบบิล = บอกกลุ่มว่าไม่ต้องจ่าย');
}
// ✏️ พิมพ์ชื่อผิดแก้ได้ (3 ครั้งใน 30 วัน)
{
  run(`globalThis.__U = { Uben: { uid: 'Uben', name: 'เบน', snd: hkSndParse_('') } }; hkUsers_=()=>globalThis.__U; hkUser_=u=>globalThis.__U[u]||{uid:u,snd:hkSndParse_('')}; hkUserSave_=(u,p)=>{globalThis.__U[u]=Object.assign({uid:u},globalThis.__U[u]||{},p);return globalThis.__U[u];}; hkSndRecheck_=()=>[];`);
  run('hkMeSet_')({ uid: 'Uben', name: 'เบน' }, { snd: { thF: 'เบญจ', thL: 'ใจด' } }, {});
  let err = ''; try { run('hkMeSet_')({ uid: 'Uben', name: 'เบน' }, { snd: { thF: 'เบญจ', thL: 'ใจดี' } }, {}); } catch (e) { err = e.message; }
  ok(!err && run('globalThis.__U.Uben.snd.s[0]') === 'เบญจ ใจดี', 'พิมพ์ชื่อผิดแล้วแก้ได้ทันที');
}
