// 💳 op payme (แอป → ตั้งค่า → การรับ-จ่ายเงิน): อ่าน/แก้ชุดเดียวกับเว็บกลุ่ม · แก้ได้เฉพาะของตัวเอง · ช่องอื่นไม่หลุดเข้าไป
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '../apps-script/Gacha.gs'), 'utf8');
const i = src.indexOf("  if (op === 'payme') {"), j = src.indexOf("  if (op === 'alias') {", i);
let n = 0, bad = 0; const ok = (t, c) => { n++; if (!c) { bad++; console.log('❌', t); } };
let got = null, DB = { U1: { name: 'เอ', nick: 'A', acct: '1' }, U2: { name: 'บี', acct: '2' } };
const f = new Function('uid', 'op', 'body', 'hkUser_', 'hkMeView_', 'hkMeSet_', 'HK_BANKS', src.slice(i, j));
const run = (uid, body) => f(uid, 'payme', body, u => DB[u], me => ({ uid: me.uid, acct: DB[me.uid].acct }), (me, p, g) => { got = { me, p, g }; Object.assign(DB[me.uid], p); return { rechk: [{ ok: true }, { ok: false }] }; }, { kbank: 'ก' });
let r = run('U1', {}); ok('อ่านอย่างเดียว ไม่เขียน', r.pay.acct === '1' && got === null && r.banks.kbank);
r = run('U1', { uid: 'U2', set: { acct: '99', bank: 'kbank', uid: 'U2', nick: 'ปลอม', qrImg: 'x', inChat: true } });
ok('แก้ของตัวเองเท่านั้น', got.me.uid === 'U1' && DB.U2.acct === '2' && r.pay.uid === 'U1');
ok('รับเฉพาะช่องเรื่องเงิน', Object.keys(got.p).sort().join() === 'acct,bank');
ok('ไม่ผูกกลุ่ม', got.g === null); ok('บอกจำนวนสลิปที่ผ่านอย่างเดียว', r.okN === 1 && !r.rechk);
const num = (f, k) => fs.readFileSync(path.join(__dirname, f), 'utf8').match(new RegExp('const ' + k + ' = \\[([\\d, ]+)\\]'))[1];
const A = num('../mkcat.js', 'AVF'), av = A.split(',').map(x => x.trim().padStart(3, '0') + '.webp').sort().join();
ok('ตัวละครหน้าเว็บ = หลังบ้าน', A === num('../apps-script/Gacha.gs', 'GACHA_AVF')); ok('มีไฟล์ภาพครบพอดี', av === fs.readdirSync(path.join(__dirname, '../av')).sort().join());
console.log(bad ? `ไม่ผ่าน ${bad}/${n}` : `ผ่าน ${n} ข้อ`); process.exit(bad ? 1 : 0);
