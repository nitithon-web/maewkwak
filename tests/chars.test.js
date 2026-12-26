// 🎭 คลังตัวละคร: เจ้าของเท่านั้น · แก้ข้อความแล้วภาพไม่หาย · กันสคริปต์ในภาพ
const fs=require('fs'),vm=require('vm');let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log((c?'✅':'❌')+' '+m);};
const src=fs.readFileSync(process.argv[2],'utf8');
const store={API_KEY:'K',LINE_USER_ID:'Uo'},files={};
const mk=n=>({setContent:t=>{files[n].t=t;},getBlob:()=>({getDataAsString:()=>files[n].t}),setTrashed:()=>{delete files[n];}});
const folder={getId:()=>'F',isTrashed:()=>false,getFilesByName:n=>{let d=!!files[n];return{hasNext:()=>d,next:()=>{d=false;return mk(n);}}},createFile:(n,t)=>{files[n]={t};return mk(n);}};
const ctx={console,PropertiesService:{getScriptProperties:()=>({getProperty:k=>store[k]??null,setProperty:(k,v)=>store[k]=v,deleteProperty:k=>delete store[k],getProperties:()=>({...store})})},CacheService:{getScriptCache:()=>({get:()=>null,put(){},remove(){},getAll:()=>({}),putAll(){}})},Utilities:{formatDate:()=>'2026-12-25 19:00',getUuid:()=>'u'},LockService:{getScriptLock:()=>({hasLock:()=>false,tryLock:()=>true,releaseLock(){}}),getUserLock:()=>({tryLock:()=>true,releaseLock(){}})},SpreadsheetApp:{},DriveApp:{getFolderById:()=>folder,createFolder:()=>folder},UrlFetchApp:{},Session:{getScriptTimeZone:()=>'Asia/Bangkok'},Logger:{log(){}},
 ContentService:{createTextOutput:t=>({setMimeType:()=>t}),MimeType:{JSON:1}}};
vm.createContext(ctx);vm.runInContext(src,ctx);
const post=b=>JSON.parse(ctx.doPost({postData:{contents:JSON.stringify(b)},parameter:{}}));
const svg='<svg xmlns="x" viewBox="0 0 1 1"><g/></svg>';
ok(!post({action:'money_chars',op:'list'}).ok,'ไม่มี key = เปิดไม่ได้');
ok(!post({action:'money_chars',op:'list',key:'ผิด'}).ok,'key ผิด = เปิดไม่ได้');
ok(!post({action:'money_chars',op:'list',sess:'abc'}).ok,'session ผู้ใช้ทั่วไป = เปิดไม่ได้');
let r=post({action:'money_chars',op:'list',key:'K'});ok(r.ok&&r.chars.length===0,'เริ่มว่าง');
const c={id:'cash',no:1,name:'แคช',cm:177,trait:['ใจป้ำ'],color:'#2467b8',art:{views:[['หน้า',svg],['ร้าย','<svg><script>1</script></svg>']],faces:[['ดีใจ',svg]],items:[svg]}};
r=post({action:'money_chars',op:'save',key:'K',char:c});ok(r.ok&&r.char.art.views.length===1,'บันทึกได้ · ภาพที่มีสคริปต์ถูกตัดทิ้ง');
r=post({action:'money_chars',op:'save',key:'K',char:{id:'cash',job:'สไตลิสต์',note:'ตอน 1'}});ok(r.ok&&r.char.art.views.length===1&&r.char.name==='แคช'&&r.char.job==='สไตลิสต์','แก้ข้อความอย่างเดียว ภาพและชื่อไม่หาย');
r=post({action:'money_chars',op:'save',key:'K',char:c});ok(r.char.note==='ตอน 1','นำเข้าทับ โน้ตไม่หาย');
r=post({action:'money_chars',op:'list',key:'K'});ok(r.chars.length===1&&r.chars[0].front===svg&&!r.chars[0].art,'รายการย่อมีภาพหน้าตรง ไม่ส่งภาพทั้งชุด');
ok(!post({action:'money_chars',op:'get',key:'K',id:'../x'}).ok,'รหัสแปลก = ไม่รับ');
r=post({action:'money_chars',op:'save',key:'K',char:{id:'cash',bio:'ข'.repeat(2000),born:'1 มกราคม 2543',edu:['ประถม'],links:[['lira','รัก','หัวข้อ','เล่า'],['../x','รัก','ก','ข'],'พัง']}});ok(r.char.bio.length===1500&&r.char.links.length===1&&r.char.edu.length===1&&r.char.born,'ประวัติ วันเกิด ผัง เก็บได้ · รหัสแปลกในผังถูกตัด');
r=post({action:'money_chars',op:'list',key:'K'});ok(!r.chars[0].bio&&!r.chars[0].links&&r.chars[0].edu.length===1,'รายการย่อไม่พกประวัติกับผัง');
r=post({action:'money_chars',op:'del',key:'K',id:'cash'});ok(r.ok&&r.chars.length===0&&!files['cash.json'],'ลบแล้วหายจากรายการ');
console.log(bad?bad+' ไม่ผ่าน':'ผ่านหมด');process.exit(bad?1:0);
