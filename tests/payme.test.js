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
const re = new Function(src.match(/const GACHA_AVM = .*;/)[0].replace('const GACHA_AVM =', 'return'))();
ok('รูปแมว m1–m24 เท่านั้น', ['m1', 'm9', 'm10', 'm24'].every(x => re.test(x)) && !['m0', 'm25', 'm1x', '<img>', 'm', ''].some(x => re.test(x)));
ok('จำนวนรูปหน้าเว็บ = หลังบ้าน', (() => { const m = fs.readFileSync(path.join(__dirname, '../mkcat.js'), 'utf8'), a = m.indexOf('const AVD = ['), b = m.indexOf('const AVC = {}', a); return (m.slice(a + 12, b).match(/\[('|\])/g) || []).length === 24; })());
console.log(bad ? `ไม่ผ่าน ${bad}/${n}` : `ผ่าน ${n} ข้อ`); process.exit(bad ? 1 : 0);
