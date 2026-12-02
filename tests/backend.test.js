const fs=require('fs'), vm=require('vm');
const src=fs.readFileSync(process.argv[2] || require('path').join(__dirname,'..','out','รหัส.gs'),'utf8');
const store={LINE_USER_ID:'Uowner'}, cache={};
const ctx={console, Math, JSON, Date, Object, Array, String, Number, RegExp, Error, Set, Map, Buffer,
 PropertiesService:{getScriptProperties:()=>({getProperty:k=>store[k]??null,setProperty:(k,v)=>store[k]=v,deleteProperty:k=>delete store[k],getProperties:()=>({...store})})},
 CacheService:{getScriptCache:()=>({get:k=>cache[k]??null,getAll:()=>({}),put:(k,v)=>cache[k]=v,putAll:()=>{},remove:k=>delete cache[k]})},
 Utilities:{getUuid:()=>Math.random().toString(16).slice(2)+Math.random().toString(16).slice(2),formatDate:()=>'2026-12-03',newBlob:s=>({getBytes:()=>Buffer.from(s)})},
 LockService:{getScriptLock:()=>({hasLock:()=>false,tryLock:()=>true,releaseLock(){}})}, SpreadsheetApp:{}, DriveApp:{}, UrlFetchApp:{}, ContentService:{}, ScriptApp:{}, Session:{}, Logger:{log(){}}};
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
ok(v({kind:'slip',amount:100,date:'2026-12-03',ref:'ABC123456'},10000,'2026-12-02','h1').ok,'สลิปครบ = ติ๊ก');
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
const pv=run('hkSlipVerdict_'), base={kind:'slip',amount:100,date:'2026-12-03',ref:'REF7654321'};
ok(pv(Object.assign({payee:'นาย สมชาย ใ***'},base),10000,'2026-12-02','hx1',{names:['สมชาย ใจดี','นิติ'],label:'นิติ'}).ok,'สลิปผู้รับตรงคนจ่ายก่อน = ติ๊ก');
ok(!pv(Object.assign({payee:'ร้านข้าวมันไก่'},base,{ref:'REF7654322'}),10000,'2026-12-02','hx2',{names:['สมชาย ใจดี'],label:'นิติ'}).ok,'สลิปโอนให้คนอื่น = ไม่ติ๊ก');
ok(!pv(Object.assign({payee:''},base,{ref:'REF7654323'}),10000,'2026-12-02','hx3',{names:['สมชาย'],label:'นิติ'}).ok,'อ่านชื่อผู้รับไม่ได้ = ไม่ติ๊ก');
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
