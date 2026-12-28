// E2E: สลิปจริงผ่าน hkPaid_ → ค้าง → ใส่ชื่อ (hkMeSet_) → ตรวจใหม่อัตโนมัติ / ส่งซ้ำ / ยืนยันแล้วจำชื่อ
const fs=require('fs'),vm=require('vm');
const src=fs.readFileSync(process.argv[2]||'out/รหัส.gs','utf8');
const store={LINE_USER_ID:'Uowner'};
const ctx={console,Math,JSON,Date,Object,Array,String,Number,RegExp,Error,Set,Map,Buffer,
 PropertiesService:{getScriptProperties:()=>({getProperty:k=>store[k]??null,setProperty:(k,v)=>store[k]=v,deleteProperty:k=>delete store[k],getProperties:()=>({...store})})},
 CacheService:{getScriptCache:()=>({get:()=>null,getAll:()=>({}),put(){},putAll(){},remove(){}})},
 Utilities:{getUuid:()=>Math.random().toString(16).slice(2)+Math.random().toString(16).slice(2),formatDate:()=>'2026-12-21',newBlob:(b,t,n)=>({b,t,n})},
 LockService:{getScriptLock:()=>({hasLock:()=>false,tryLock:()=>true,releaseLock(){}}),getUserLock:()=>({tryLock:()=>true,releaseLock(){}})},
 SpreadsheetApp:{},DriveApp:{},UrlFetchApp:{},ContentService:{},ScriptApp:{},Session:{},Logger:{log(){}}};
vm.createContext(ctx); vm.runInContext(src,ctx);
const run=s=>vm.runInContext(s,ctx);
run(`
globalThis.__B={}; globalThis.__POST=[];
globalThis.__U={Uag:{uid:'Uag',name:'AG🦁',qrFile:'Q',snd:hkSndParse_('')},Ujo:{uid:'Ujo',name:'จอ',snd:hkSndParse_('')},Uez:{uid:'Uez',name:'EZP',snd:hkSndParse_('')}};
hkUsers_=()=>globalThis.__U; hkUser_=u=>globalThis.__U[u]||{uid:u,snd:hkSndParse_('')}; hkUserSave_=(u,p)=>{globalThis.__U[u]=Object.assign({uid:u},globalThis.__U[u]||{},p);return globalThis.__U[u];};
globalThis.__CFG={G1:{seen:{Uag:'AG🦁',Ujo:'จอ',Uez:'EZP'},name:'แก๊ง',type:'group',admin:'Uag'}};
grpCfg_=()=>globalThis.__CFG; grpCfgSave_=()=>{}; adminSeen_=()=>{}; grpLocked_=(t,f)=>f(); grpArcRows_=()=>[];
grpSave_=b=>{__B[b.id]=JSON.parse(JSON.stringify(b));}; grpBill_=id=>__B[id]?JSON.parse(JSON.stringify(__B[id])):null; grpRows_=()=>Object.values(__B);
aiSt_=()=>'1'; todayStr_=()=>'2026-12-21'; stamp_=()=>'2026-12-21 10:00';
hkFolder_=()=>({createFile:()=>({getId:()=>'F'+Math.random().toString(36).slice(2,8)})});
line_=()=>{}; pushFunOk_=()=>false; grpHistAdd_=()=>{}; grpPodiumPush_=()=>{}; gachaPodium_=()=>{}; gachaPayEvent_=()=>[]; gachaStat_=()=>{}; gachaChance_=()=>null; hkCardFlex_=()=>({});
oweAll_=()=>[]; oweSave_=d=>d; oweDelete_=()=>{}; moneySave_=t=>t; moneyDelete_=()=>{}; moneyAll_=()=>[]; frNotify_=()=>{}; lnkRows_=()=>[]; lnkSave_=x=>x;
`);
let pass=0,fail=0; const ok=(c,t)=>{console.log((c?'✅ ':'❌ ')+t); c?pass++:fail++;};
const grp={gid:'G1',g:ctx.__CFG.G1}, P=u=>({uid:u,disp:ctx.__U[u].name});
const bill=()=>run('hkCreate_')(P('Uag'),grp,{title:'ชาบู',totalS:30000,mode:'custom',payerShareS:10000,members:[{uid:'Ujo',amtS:10000},{uid:'Uez',amtS:10000}],cat:'food'}).bill.id;
const slip=(fr,to,ref)=>({kind:'slip',amount:100,date:'2026-12-21',time:'09:40',ref,bank:'SCB',payer:fr,payee:to});
const pay=(u,id,o,h)=>run('hkPaid_')(P(u),run('grpBill_')(id),{b:id,via:'transfer',__bytes:Buffer.from('x'+h),__hash:h,__slip:o,inChat:true});
const row=(id,u)=>run('grpBill_')(id).members.find(m=>m.uid===u);

// 1) คนจ่ายก่อน (AG) อัป QR อย่างเดียว ไม่มีชื่อจริง · ทุกคนตั้งชื่อจริงแล้ว
run(`hkMeSet_({uid:'Ujo',disp:'จอ'},{snd:{thF:'ติณณภพ',thL:'อาทิตย์กวิน',enF:'Tinnapop',enL:'Arthitkawin'}},{gid:'G1',g:__CFG.G1})`);
run(`hkMeSet_({uid:'Uez',disp:'EZP'},{snd:{thF:'นิติธร',thL:'สีดำ'}},{gid:'G1',g:__CFG.G1})`);
const b1=bill();
pay('Ujo',b1,slip('MR. TINNAPOP A','นาย อนุชา ก***','SCB0001112'),'h1');
pay('Uez',b1,slip('นาย นิติธร ส','นาย อนุชา ก***','KB00022233'),'h2');
let r=row(b1,'Ujo'); ok(r.st==='told' && /ยังไม่ได้ใส่ชื่อบัญชีรับเงิน/.test(r.slipWhy||''),'AG ไม่มีชื่อจริง: สลิปค้าง + เหตุผลบอกตรงๆ ('+r.slipWhy+')');
// 2) คนโอนกดตรวจใหม่ตอน AG ยังไม่ใส่ชื่อ = ยังไม่ผ่าน (ถูกต้อง)
ok(!run('hkSndRecheck_')(P('Ujo'),{}).length,'คนโอนกดตรวจใหม่ ตอน AG ยังไม่ใส่ชื่อ = ยังไม่ผ่าน');
// 3) AG ใส่ชื่อจริงในแผ่นสั้น (snd + holder) → สลิปที่ค้างทั้งบิลติ๊กเอง
const res=run('hkMeSet_')({uid:'Uag',disp:'AG🦁'},{snd:{thF:'อนุชา',thL:'กล้าหาญ'},holder:'อนุชา กล้าหาญ'},{gid:'G1',g:ctx.__CFG.G1});
ok((res.rechk||[]).length===1 && row(b1,'Ujo').st==='ok' && row(b1,'Uez').st==='ok','AG ใส่ชื่อจริง → สลิปที่ค้างของจอ+EZP ติ๊กเองทั้งคู่');
// 4) บิลใหม่หลังจากนี้ = ผ่านทันที (สลิปไทย/อังกฤษ)
const b2=bill();
pay('Ujo',b2,slip('MR. TINNAPOP A','MR. ANUCHA K','SCB0003334'),'h3'); pay('Uez',b2,slip('นาย นิติธร ส***','นาย อนุชา ก***','KB00044455'),'h4');
ok(row(b2,'Ujo').st==='told','สลิปขึ้นชื่อผู้รับเป็นอังกฤษ แต่ AG ใส่แค่ไทย = ค้าง ('+row(b2,'Ujo').slipWhy+')');
run('hkOk_')(P('Uag'),run('grpBill_')(b2),{k:row(b2,'Ujo').k,inChat:true});
const b2b=bill(); pay('Ujo',b2b,slip('MR. TINNAPOP A','MR. ANUCHA K','SCB0003399'),'h3b');
ok(row(b2b,'Ujo').st==='ok','AG กด ✓ ครั้งเดียว → สลิปชื่ออังกฤษใบถัดไปผ่านเอง ('+row(b2b,'Ujo').slipWhy+')');
ok(JSON.stringify((ctx.__U.Uag.snd.by||{})['*']||[]).includes('ANUCHA'),'ชื่ออังกฤษที่จำได้ เก็บแบบใช้ทุกกลุ่ม');
ok(run('hkPayeeOf_')({gid:'G_OTHER',payer:{uid:'Uag',name:'AG🦁'}}).names.some(n=>/ANUCHA/.test(n)),'กลุ่มอื่นของ AG ก็รู้ชื่ออังกฤษนี้'); ok(row(b2,'Uez').st==='ok','บิลใหม่: สลิปไทย (EZP) ผ่านทันที ('+row(b2,'Uez').slipWhy+')');
// 5) ชื่อผู้โอนตั้งผิด → แก้ชื่อ → ตรวจใหม่ผ่าน
const b3=bill();
run(`globalThis.__U.Uez.snd = hkSndParse_(JSON.stringify({s:['นิติพล สีขาว'],at:'2026-12-21',chg:['2026-12-21'],by:{}}))`);
pay('Uez',b3,slip('นาย นิติธร ส','นาย อนุชา ก***','KB00066677'),'h5');
ok(row(b3,'Uez').st==='told','ตั้งชื่อตัวเองผิด = ค้าง ('+row(b3,'Uez').slipWhy+')');
const r5=run('hkMeSet_')({uid:'Uez',disp:'EZP'},{snd:{thF:'นิติธร',thL:'สีดำ'}},{gid:'G1',g:ctx.__CFG.G1});
ok(row(b3,'Uez').st==='ok','แก้ชื่อเป็นชื่อจริง → ตรวจใหม่ติ๊กเอง');
// 6) จอส่งสลิปเดิมซ้ำในบิลเดิม (ตอนยังค้าง) = ไม่โดน "เคยส่งมาแล้ว"
const b4=bill();
run(`globalThis.__U.Ujo.snd = hkSndParse_(JSON.stringify({s:['ติณณ ผิด'],at:'2026-12-21',chg:['2026-12-21'],by:{}}))`);
pay('Ujo',b4,slip('นาย ติณณภพ อ','นาย อนุชา ก***','SCB0007778'),'h6'); const w1=row(b4,'Ujo').slipWhy;
run(`globalThis.__U.Ujo.snd = hkSndParse_(JSON.stringify({s:['ติณณภพ อาทิตย์กวิน'],at:'2026-12-21',chg:['2026-12-21'],by:{}}))`);
pay('Ujo',b4,slip('นาย ติณณภพ อ','นาย อนุชา ก***','SCB0007778'),'h6');
ok(row(b4,'Ujo').st==='ok','ส่งสลิปเดิมซ้ำหลังแก้ชื่อ = ผ่าน (รอบแรก: '+w1+')');
// 7) คนอื่นเอาสลิปใบเดียวกันไปใช้ = โดนกัน
const b5=bill(); pay('Uez',b5,slip('นาย ติณณภพ อ','นาย อนุชา ก***','SCB0007778'),'h6');
ok(row(b5,'Uez').st==='told' && /เคยส่งมาแล้ว|เคยใช้/.test(row(b5,'Uez').slipWhy||''),'คนอื่นใช้สลิปซ้ำ = โดนกัน ('+row(b5,'Uez').slipWhy+')');
// 8) ยอดไม่ตรง = ไม่ผ่าน แม้ชื่อตรง
const b6=bill(); pay('Ujo',b6,Object.assign(slip('นาย ติณณภพ อ','นาย อนุชา ก***','SCB0009990'),{amount:90}),'h7');
ok(row(b6,'Ujo').st!=='ok','ยอดไม่ตรง = ไม่ติ๊กให้ แม้ชื่อตรง');
// 9) ไม่ใส่ชื่อ แต่คนจ่ายก่อนกด ✓ → แมวจำชื่อบัญชีคนจ่ายก่อนเอง
run(`globalThis.__U.Unew={uid:'Unew',name:'BB',qrFile:'Q',snd:hkSndParse_('')}; __CFG.G1.seen.Unew='BB'`);
const b7=run('hkCreate_')(P('Unew'),grp,{title:'ข้าว',totalS:20000,mode:'custom',payerShareS:10000,members:[{uid:'Ujo',amtS:10000}],cat:'food'}).bill.id;
pay('Ujo',b7,slip('นาย ติณณภพ อ','น.ส. บุษบา ร***','SCB0001239'),'h8');
const k7=row(b7,'Ujo').k; run('hkOk_')(P('Unew'),run('grpBill_')(b7),{k:k7,inChat:true});
ok(/บุษบา/.test(ctx.__U.Unew.acctName||''),'คนจ่ายก่อนกด ✓ ครั้งเดียว → จำชื่อบัญชี ('+ctx.__U.Unew.acctName+')');
const b8=run('hkCreate_')(P('Unew'),grp,{title:'ข้าว2',totalS:20000,mode:'custom',payerShareS:10000,members:[{uid:'Ujo',amtS:10000}],cat:'food'}).bill.id;
pay('Ujo',b8,slip('นาย ติณณภพ อ','น.ส. บุษบา ร***','SCB0004561'),'h9');
ok(row(b8,'Ujo').st==='ok','บิลถัดไปของคนจ่ายก่อนคนนั้น = ผ่านเอง');
// 10) ✅ ปุ่ม "ได้รับเงินแล้ว" บนการ์ดแจ้งจ่าย (postback gok)
run(`globalThis.__RP=[]; grpReplyMsgs_=(t,m)=>{__RP.push(m)}; reply_=(t,x)=>{__RP.push([{type:'text',text:x}])};`);
const b9=bill(); pay('Ujo',b9,slip('นาย ใครไม่รู้ ก','นาย อนุชา ก***','SCB0005550'),'h10');
const card=run('hkPaid_')(P('Uez'),run('grpBill_')(b9),{b:b9,via:'transfer',inChat:true});
const ev=d=>({replyToken:'rt',postback:{data:d}});
ok(row(b9,'Ujo').st==='told','บิลทดสอบปุ่ม: จอแจ้งจ่ายค้างอยู่');
const msg=run('grpPaidMsg_')('🧾 จอ แจ้งจ่ายแล้ว','x',false,{bid:b9,who:'Ujo'});
const btn=JSON.stringify(msg).match(/"data":"(gok\|[^"]+)"/); ok(!!btn,'การ์ดแจ้งจ่ายมีปุ่ม ได้รับเงินแล้ว');
run('grpOkBtn_')(ev(btn[1]),'G1','Ujo','จอ',btn[1]); ok(/ปุ่มนี้สำหรับ AG/.test(JSON.stringify(ctx.__RP.pop())) && row(b9,'Ujo').st==='told','คนอื่นกด = บอกว่าปุ่มของคนจ่ายก่อน ไม่เปลี่ยนสถานะ');
run('grpOkBtn_')(ev(btn[1]),'G1','Uag','AG🦁',btn[1]); const rp=JSON.stringify(ctx.__RP.pop());
ok(row(b9,'Ujo').st==='ok' && /จ่ายแล้ว ✓/.test(rp),'คนจ่ายก่อนกด = ยืนยัน + ตอบการ์ด "จ่ายแล้ว ✓" ในแชท');
ok(row(b9,'Uez').st!=='ok','กดแล้วยืนยันเฉพาะคนในการ์ด (EZP ไม่ถูกติ๊กไปด้วย)');
run('grpOkBtn_')(ev(btn[1]),'G1','Uag','AG🦁',btn[1]); ok(/ยืนยันไปแล้ว/.test(JSON.stringify(ctx.__RP.pop())),'กดซ้ำ = บอกว่ายืนยันไปแล้ว');
ok(!/gok/.test(JSON.stringify(run('grpPaidMsg_')('✅ จอ จ่ายแล้ว','x',true,{bid:b9,who:'Ujo'}))),'การ์ดจ่ายแล้ว (ติ๊กแล้ว) ไม่มีปุ่ม');
// 11) การ์ดที่เว็บส่งผ่าน liff = ปุ่มเป็นลิงก์ ?ok=<uid> (postback ใช้ไม่ได้) และรอด oaUriOnly_
run(`grpEnsureTok_=()=>'TOK'; props.getProperty=k=>k==='LIFF_ID'?'1234-abc':null;`);
const m2=run('oaUriOnly_')(run('grpPaidMsg_')('🧾 จอ แจ้งจ่ายแล้ว','x',false,{bid:'B1',who:'Ujo',gid:'G1'}));
ok(/liff\.line\.me\/1234-abc\?g=TOK&b=B1&ok=Ujo/.test(JSON.stringify(m2)),'การ์ดจากเว็บ: ปุ่มได้รับเงินแล้วเป็นลิงก์ และไม่ถูกตัดทิ้ง');
// 12) 🤝 จ่ายแทนเพื่อน: จอโอนรวมของ EZP ด้วยสลิปเดียว → ตรวจชื่อจอ (คนโอน) ทั้งสองแถว · ปุ่มได้รับเงินยืนยันทั้งสองแถว
const b12=bill(); const kEz=row(b12,'Uez').k;
run('hkPaid_')(P('Ujo'),run('grpBill_')(b12),{b:b12,via:'transfer',for:[kEz],__bytes:Buffer.from('x12'),__hash:'h12',__slip:Object.assign(slip('นาย ติณณภพ อ','MR. ANUCHA K','SCB0012121'),{amount:200}),inChat:true});
ok(row(b12,'Ujo').st==='ok' && row(b12,'Uez').st==='ok','จ่ายแทนเพื่อน: สลิปยอดรวม ชื่อตรง = ติ๊กให้ทั้งของตัวเองและของเพื่อน');
const b13=bill(); const k13=row(b13,'Uez').k;
run('hkPaid_')(P('Ujo'),run('grpBill_')(b13),{b:b13,via:'transfer',for:[k13],__bytes:Buffer.from('x13'),__hash:'h13',__slip:Object.assign(slip('นาย คนอื่น ข','MR. ANUCHA K','SCB0013131'),{amount:200}),inChat:true});
ok(row(b13,'Ujo').st==='told' && row(b13,'Uez').st==='told','จ่ายแทนเพื่อน: ชื่อไม่ตรง = ค้างทั้งสองแถว');
run('grpOkBtn_')(ev('gok|'+b13+'|Ujo'),'G1','Uag','AG🦁','gok|'+b13+'|Ujo');
ok(row(b13,'Ujo').st==='ok' && row(b13,'Uez').st==='ok','ปุ่มได้รับเงินแล้ว (การ์ดของจอ) ยืนยันแถวที่จอจ่ายแทนด้วย');
// 13) 🧾 ส่งรูปใบเสร็จในกลุ่ม (คนที่ไม่ได้ค้างใคร) → การ์ด หารบิลนี้ (เฉพาะคนส่ง) → hk_rcq คืนผลอ่าน
run(`UrlFetchApp.fetch=()=>({getResponseCode:()=>200,getHeaders:()=>({'Content-Type':'image/jpeg'}),getBlob:()=>({getBytes:()=>[1,2,3]})}); aiReserveOk_=()=>true; aiTake_=()=>true; adminAiDay_=()=>20;
  hkSlipRead_=()=>({kind:'receipt',amount:1240}); aiRead_=()=>({kind:'receipt',amount:1240,vendor:'ร้านชาบู',items:[{name:'หมู',price:240,qty:1},{name:'ผัก',price:1000,qty:1}]});
  hkFolder_=()=>({createFile:()=>({getId:()=>'FRC123'})}); __CFG.G1.on=true; __RP=[]; globalThis.__SQ={}; grpSlipQ_=()=>__SQ; grpSlipQSave_=q=>{__SQ=q;};`);
run('grpRcptImage_')({replyToken:'rt',message:{id:'m1'}},'G1','Unew',{type:'group',groupId:'G1',userId:'Unew'});
const rc=JSON.stringify(ctx.__RP.pop()||''), rid=(rc.match(/rc=(rc[0-9a-f]+)/)||[])[1];
ok(!!rid && /ร้านชาบู/.test(rc) && /หารบิลนี้/.test(rc),'ใบเสร็จในกลุ่ม: แมวตอบการ์ด หารบิลนี้ ('+(rid||'ไม่มีลิงก์')+')');
ok(run('hkRcq_')(P('Ujo'),{id:rid}).notyou===true,'คนอื่นกดการ์ดใบเสร็จ = บอกว่าเป็นของคนส่ง');
const rq=run('hkRcq_')(P('Unew'),{id:rid});
ok(rq.r && rq.r.amount===1240 && rq.r.items.length===2 && rq.r.rcpt==='FRC123','คนส่งกด = ได้ยอด รายการ และรูปใบเสร็จไปกรอกให้');
run(`hkSlipRead_=()=>({kind:'other',amount:0}); __RP=[];`);
run('grpRcptImage_')({replyToken:'rt',message:{id:'m2'}},'G1','Unew',{type:'group',groupId:'G1',userId:'Unew'});
ok(!ctx.__RP.length,'รูปทั่วไป (ไม่ใช่ใบเสร็จ) = แมวเงียบ');
let ex=''; try { run('hkRcq_')(P('Unew'),{id:'rcnope'}); } catch(e){ ex=e.message; } ok(/หมดเวลา/.test(ex),'ลิงก์หมดอายุ = บอกให้ส่งใหม่');
// 14) 🙋 เปิดบิลแทนเพื่อน: จอเปิดบิลที่ AG จ่ายก่อน → ยังไม่ใช่บิล → AG ยืนยัน = บิลในนาม AG
run(`__RP=[]; globalThis.__SQ={}; grpSlipQ_=()=>__SQ; grpSlipQSave_=q=>{__SQ=q;};`);
const pr=run('hkPropose_')(P('Ujo'),grp,{forUid:'Uag',title:'หมูกระทะ',totalS:30000,mode:'equal',payerIn:true,payerShareS:10000,members:[{uid:'Uag',amtS:10000},{uid:'Uez',amtS:10000}],items:[],cat:'food'});
ok(pr.pd && /รอยืนยัน/.test(JSON.stringify(pr.msg)) && /pd=pd/.test(JSON.stringify(pr.msg)),'เปิดแทน: ได้การ์ด รอยืนยัน + ลิงก์ให้คนจ่ายก่อน');
const nb=Object.keys(ctx.__B).length;
let e1=''; try { run('hkPd_')(P('Uez'),grp,{id:pr.pd,op:'ok'}); } catch(e){ e1=e.message; } ok(/เฉพาะ AG/.test(e1),'คนอื่นกดยืนยันแทนไม่ได้');
const vw=run('hkPd_')(P('Uag'),grp,{id:pr.pd,op:'view'}).pd;
ok(vw.mine && vw.payerShareS===10000 && vw.rows.length===2,'คนจ่ายก่อนเปิดดู: เห็นยอดของตัวเองและของทุกคน');
const ok1=run('hkPd_')(P('Uag'),grp,{id:pr.pd,op:'ok',inChat:true});
const nbill=run('grpBill_')(ok1.bill.id);
ok(nbill.payer.uid==='Uag' && nbill.members.some(m=>m.uid==='Ujo'&&m.amtS===10000) && nbill.members.some(m=>m.uid==='Uez'&&m.amtS===10000) && nbill.payer.shareS===10000,'ยืนยันแล้ว: บิลในนาม AG · จอ+EZP ค้าง AG คนละ 100');
let e2=''; try { run('hkPd_')(P('Uag'),grp,{id:pr.pd,op:'ok'}); } catch(e){ e2=e.message; } ok(/หมดเวลา|จัดการไปแล้ว/.test(e2),'ยืนยันซ้ำไม่ได้ (ไม่เกิดบิลซ้ำ)');
const pr3=run('hkPropose_')(P('Ujo'),grp,{forUid:'Uag',title:'ไม่ใช่ของฉัน',totalS:20000,mode:'equal',payerIn:true,payerShareS:10000,members:[{uid:'Uag',amtS:10000}],items:[]});
ok(/อย่างน้อย 1 คน/.test((()=>{try{run('hkPropose_')(P('Ujo'),grp,{forUid:'Uag',title:'x',totalS:10000,payerIn:false,payerShareS:0,members:[{uid:'Uag',amtS:10000}]});return ''}catch(e){return e.message}})()),'เปิดแทนแต่ไม่มีใครต้องจ่าย = ไม่ให้ส่ง');
const no3=run('hkPd_')(P('Uag'),grp,{id:pr3.pd,op:'no',inChat:true});
ok(no3.done==='no' && /ไม่ใช่บิลที่ตัวเองจ่ายก่อน/.test(JSON.stringify(no3.msg)),'คนจ่ายก่อนกด ไม่ใช่บิลของฉัน = ทิ้ง + บอกกลุ่ม');
// 15) ✏️ แก้ข้อเสนอก่อนยืนยัน + ⏰ เตือนข้อเสนอค้างเกิน 1 วัน
const pr5=run('hkPropose_')(P('Ujo'),grp,{forUid:'Uag',title:'แก้ก่อน',totalS:30000,mode:'equal',payerIn:true,payerShareS:10000,members:[{uid:'Uag',amtS:10000},{uid:'Uez',amtS:10000}],items:[]});
const ed=run('hkPd_')(P('Uag'),grp,{id:pr5.pd,op:'view'}).pd.edit;
ok(ed && ed.payerShareS===10000 && ed.members.length===2,'คนจ่ายก่อนได้ข้อมูลไปแก้ (ยอดของตัวเอง + คนอื่น)');
const okE=run('hkPd_')(P('Uag'),grp,{id:pr5.pd,op:'ok',inChat:true,edit:{title:'แก้ก่อน',totalS:36000,mode:'custom',payerIn:true,payerShareS:12000,members:[{uid:'Ujo',amtS:12000},{uid:'Uez',amtS:12000}],items:[]}});
const eb2=run('grpBill_')(okE.bill.id);
ok(eb2.totalS===36000 && eb2.payer.uid==='Uag' && eb2.members.every(m=>m.amtS===12000),'ยืนยันด้วยยอดที่แก้ = บิลใช้ยอดใหม่');
const pr6=run('hkPropose_')(P('Ujo'),grp,{forUid:'Uag',title:'ลืมยืนยัน',totalS:20000,mode:'equal',payerIn:true,payerShareS:10000,members:[{uid:'Uag',amtS:10000}],items:[]});
ctx.__SQ[pr6.pd].at=Date.now()-2*864e5;
const ng=run('hkPdNag_')('G1');
ok(ng.length===1 && /ยังรอ AG/.test(JSON.stringify(ng[0])),'ข้อเสนอค้างเกิน 1 วัน = แทรกการ์ดเตือนตอนมีคนพิมพ์');
// 16) 💬 แชท LINE: ชิปลัด · การ์ดยืนยันรวม · ค้างใครบ้าง
run(`globalThis.__LR=[]; line_=(k,o)=>{__LR.push([k,o])};`);
vm.runInContext(src.match(/function grpReplyMsgs_\(token, msgs\) \{[\s\S]*?\n\}/)[0].replace('function grpReplyMsgs_','globalThis.__realReply = function'),ctx); run('__realReply')('rt',[{type:'text',text:'x'}]);
ok(JSON.stringify(ctx.__LR.pop()).includes('ใครค้าง'),'ตอบในกลุ่มมีชิปลัด ใครยังค้าง/สร้างบิล/สรุปกลุ่ม/วิธีใช้');
run(`__CFG.G1.seen.Unew='BB'`); const b16=run('hkCreate_')(P('Uag'),grp,{title:'สามคน',totalS:40000,mode:'custom',payerShareS:10000,members:[{uid:'Ujo',amtS:10000},{uid:'Uez',amtS:10000},{uid:'Unew',amtS:10000}],cat:'food'}).bill.id;
const bb16=run('grpBill_')(b16); bb16.members.forEach(m=>{m.st='told'}); run('grpSave_')(bb16);
const k1=row(b16,'Ujo').k, k2=row(b16,'Uez').k;
run('hkOk_')(P('Uag'),run('grpBill_')(b16),{k:k1,inChat:true});
const o2=run('hkOk_')(P('Uag'),run('grpBill_')(b16),{k:k2,inChat:true});
console.log('OKMSG', JSON.stringify(o2.okMsg||'').match(/"text":"[^"]*จ่ายแล้ว[^"]*"/g), 'status', run('grpBill_')(b16).status); ok(/จอ, EZP|EZP, จอ/.test(JSON.stringify(o2.okMsg||'')),'ยืนยันติดกัน 2 คน = การ์ดใบหลังมีชื่อทั้ง 2 คน');
const mf=JSON.stringify(run('hkMyFlex_')('Ujo'));
ok(/ยอดของฉัน/.test(mf),'แชทส่วนตัว ค้างใครบ้าง = การ์ดสรุปยอดทุกกลุ่ม');
// 17) ⏰ เวลาทวงรายกลุ่ม
run(`globalThis.__HR='10'; Utilities.formatDate=(d,tz,f)=>f==='H'?__HR:'2026-12-21'; globalThis.__P={}; props.getProperty=k=>__P[k]??null; props.setProperty=(k,v)=>{__P[k]=v}; grpNagTop_=()=>1; globalThis.__NP=0; grpNagPush_=()=>{__NP++;return true}; __CFG.G1.on=true; __CFG.G1.nag=true; __CFG.G1.nagH=18;`);
run('grpDaily_')(); ok(!JSON.parse(ctx.__P.GRP_NAGQ||'{}').G1,'ตั้งทวงตอนเย็น: 10 โมงยังไม่ทวง');
run(`__HR='18'`); run('grpDaily_')(); ok(JSON.parse(ctx.__P.GRP_NAGQ||'{}').G1==='2026-12-21' && ctx.__NP===0,'18:00 เข้าคิวรอตอบกลับ (ยังไม่ push)');
run(`__HR='21'`); run('grpDaily_')(); ok(ctx.__NP===1 && !JSON.parse(ctx.__P.GRP_NAGQ||'{}').G1,'21:00 ยังเงียบ = ทวงเอง 1 ครั้ง');
run(`__HR='21'`); run('grpDaily_')(); ok(ctx.__NP===1,'ไม่ทวงซ้ำในวันเดียวกัน');
// 18) 🍜 กินไหนดี: โหวต/สุ่ม + เปลี่ยนใจ + ปิดเอง
run(`__RP=[]; globalThis.__SQ={}; grpSlipQ_=()=>__SQ; grpSlipQSave_=q=>{__SQ=q;}; hkTell_=(g,p,m)=>m;`);
const ev1=run('hkEat_')(P('Ujo'),grp,{op:'new',kind:'shop',mode:'vote',opts:['ชาบูชิ','สุกี้ตี๋น้อย']}).eat;
ok(ev1.opts.length===2 && ev1.mode==='vote','เปิดโหวตร้าน: มีตัวเลือกเริ่มต้น');
run('hkEat_')(P('Uez'),grp,{op:'add',id:ev1.id,name:'หมูกระทะ ลาดพร้าว',vote:1});
run('hkEat_')(P('Uag'),grp,{op:'vote',id:ev1.id,i:2});
let e5=''; try{ run('hkEat_')(P('Uez'),grp,{op:'close',id:ev1.id}); }catch(e){ e5=e.message; } ok(/เฉพาะ จอ/.test(e5),'คนอื่นปิดโหวตไม่ได้');
const cl=run('hkEat_')(P('Ujo'),grp,{op:'close',id:ev1.id});
ok(cl.eat.st==='done' && cl.eat.opts[cl.eat.win].n==='หมูกระทะ ลาดพร้าว' && cl.eat.how==='vote' && cl.msg,'ปิดโหวต = ร้านที่ได้ 2 เสียงชนะ + การ์ดประกาศผล');
const ev2=run('hkEat_')(P('Ujo'),grp,{op:'new',kind:'type',mode:'spin'}).eat;
ok(ev2.opts.length>=8 && ev2.mode==='spin','เปิดแบบสุ่มประเภท: มีประเภทตั้งต้นให้');
let e6=''; try{ run('hkEat_')(P('Uez'),grp,{op:'vote',id:ev2.id,i:0}); }catch(e){ e6=e.message; } ok(/แบบสุ่ม/.test(e6),'แบบสุ่ม = โหวตไม่ได้ (เสนอได้)');
run('hkEat_')(P('Ujo'),grp,{op:'mode',id:ev2.id,mode:'vote'}); ok(run('hkEat_')(P('Uez'),grp,{op:'vote',id:ev2.id,i:3}).eat.my===3,'เปลี่ยนใจเป็นโหวต = โหวตได้ ตัวเลือกเดิมอยู่ครบ');
const sp2=run('hkEat_')(P('Ujo'),grp,{op:'spin',id:ev2.id,sty:'wheel'});
ok(sp2.eat.st==='done' && sp2.eat.how==='spin' && sp2.eat.sty==='wheel','สุ่ม = ได้ผล + ทุกคนเห็นฉากเดียวกัน (wheel)');
const ev3=run('hkEat_')(P('Ujo'),grp,{op:'new',kind:'type',mode:'spin',mins:10}).eat; ctx.__SQ[ev3.id].end=Date.now()-1000;
const v3=run('hkEat_')(P('Uez'),grp,{op:'view',id:ev3.id});
ok(v3.eat.st==='done' && v3.eat.how==='spin' && v3.msg,'แบบสุ่มหมดเวลา = แมวสุ่มให้เองตอนมีคนเปิด');
// 19) ข้อความในกลุ่ม "หาร" ตอบกลับรูป / ตอบกลับข้อความ (ผ่าน grpHandle_ จริง)
run(`grpName_=(s,u)=>({Ujo:'จอ',Unew:'BB'}[u]||'เพื่อน'); __RP=[]; globalThis.__CT='image/jpeg';
  UrlFetchApp.fetch=()=>({getResponseCode:()=>200,getHeaders:()=>({'Content-Type':__CT}),getBlob:()=>({getBytes:()=>[1,2,3]}),getContentText:()=>'{}'});
  hkSlipRead_=()=>({kind:'receipt',amount:500}); aiRead_=()=>({kind:'receipt',amount:500,vendor:'ร้านข้าวมันไก่',items:[]});`);
const gev=(t,q)=>({type:'message',replyToken:'rt',source:{type:'group',groupId:'G1',userId:'Unew'},message:{type:'text',id:'x1',text:t,quotedMessageId:q}});
let ex1=''; try { run('grpHandle_')(gev('หาร','IMG1')); } catch(e){ ex1=e.message; }
ok(!ex1 && /หารบิลนี้/.test(JSON.stringify(ctx.__RP.pop()||'')),'ตอบกลับรูปใบเสร็จด้วย หาร = การ์ด หารบิลนี้'+(ex1?' ('+ex1+')':''));
run(`__CT='text/plain'; __RP=[];`);
let ex2=''; try { run('grpHandle_')(gev('หาร','TXT1')); } catch(e){ ex2=e.message; }
const r2=JSON.stringify(ctx.__RP.pop()||'');
ok(!ex2 && !/เปิดรูปนี้ไม่ได้/.test(r2) && r2.length>10,'ตอบกลับข้อความ (ไม่ใช่รูป) ด้วย หาร = การ์ดเรียกใช้ปกติ'+(ex2?' ('+ex2+')':''));
// 20) กินไหนดี / สุ่มทันที / ปุ่มได้รับเงิน ผ่าน grpHandle_
run(`__RP=[]`);
run('grpHandle_')(gev('กินไหนดี'));
const kk1=JSON.stringify(ctx.__RP.pop()||''); ok(/สุ่มประเภททันที/.test(kk1) && /eat=new/.test(kk1),'พิมพ์ กินไหนดี = การ์ด 3 ปุ่ม');
const pb=d=>({type:'postback',replyToken:'rt',source:{type:'group',groupId:'G1',userId:'Unew'},postback:{data:d}});
run('grpHandle_')(pb('eatr')); const kk2=JSON.stringify(ctx.__RP.pop()||''); ok(/วันนี้กิน/.test(kk2) && /สุ่มใหม่/.test(kk2),'กดสุ่มประเภททันที = ตอบผลในแชท + สุ่มใหม่');
const b20=bill(); pay('Ujo',b20,slip('นาย ใครไม่รู้ ก','นาย อนุชา ก***','SCB0020200'),'h20');
run('grpHandle_')({type:'postback',replyToken:'rt',source:{type:'group',groupId:'G1',userId:'Uag'},postback:{data:'gok|'+b20+'|Ujo'}});
ok(row(b20,'Ujo').st==='ok','ปุ่มได้รับเงินแล้ว ผ่าน grpHandle_ จริง = ยืนยัน');
// 21) แชทส่วนตัว ค้างใครบ้าง ผ่าน frWelcome_ จริง
run(`__LR=[]; line_=(k,o)=>{__LR.push([k,o])};`);
run('frWelcome_')('rt','ค้างใครบ้าง','Ujo'); ok(/ยอดของฉัน/.test(JSON.stringify(ctx.__LR.pop()||'')),'แชทส่วนตัวพิมพ์ ค้างใครบ้าง = การ์ดยอดของฉัน');
run('frWelcome_')('rt','สวัสดี','Ujo'); ok(!/ยอดของฉัน · ทุกกลุ่ม/.test(JSON.stringify(ctx.__LR.pop()||'')),'ทักทายปกติ = การ์ดต้อนรับเดิม');
console.log(`\n${pass} ผ่าน / ${fail} ไม่ผ่าน`);
