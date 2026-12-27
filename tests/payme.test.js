// 💳 การรับ-จ่ายเงินในแอป (op payme): หลายบัญชี เลือกใช้ทีละอัน · เชื่อมกับเว็บกลุ่ม · แก้ได้เฉพาะของตัวเอง + 🙋 รูปแทนตัวตรงกันสองฝั่ง
const fs = require('fs'), path = require('path'), R = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const ga = R('../apps-script/Gacha.gs'), gr = R('../apps-script/Group.gs'), cut = (s, a, b) => { const i = s.indexOf(a); return s.slice(i, s.indexOf(b, i)); };
let n = 0, bad = 0; const ok = (t, c) => { n++; if (!c) { bad++; console.log('❌', t); } }, err = f => { try { f(); return ''; } catch (e) { return e.message; } };
const N = x => '0' + String(x).padStart(9, '0');   // เบอร์สมมติ
const DB = {}, trash = [], cfg = { pp: '' }, set = { last: null };
const U = u => Object.assign({ uid: u, name: '', nick: '', pp: '', qr: '', qrFile: '', bank: '', acct: '', acctName: '', hide: '', pays: '', snd: {} }, DB[u]);
const lib = new Function('hkUser_', 'hkUserSave_', 'props', 'moneyCfg_', 'grpMask_', 'DriveApp', 'hkSndRecheck_', 'hkMeView_', 'hkMeSet_', 'HK_BANKS',
  cut(gr, 'const HK_PAYS_MAX', 'function hkCrcOk_(') + ';const P=(uid,op,body)=>{' + cut(ga, "  if (op === 'payme') {", "  if (op === 'alias') {") + '};return P;')(
  U, (u, p) => { DB[u] = Object.assign(U(u), p); }, { getProperty: () => 'OWN' }, () => cfg, v => v.slice(0, 3) + '-xxx-' + v.slice(-4), { getFileById: id => ({ setTrashed: () => trash.push(id) }) }, () => [{ ok: true }],
  me => ({ uid: me.uid, pp: U(me.uid).pp }), (me, p) => { set.last = { me, p }; return { rechk: [] }; }, { kbank: 'กสิกรไทย', scb: 'ไทยพาณิชย์' });
const go = (u, a) => lib(u, 'payme', a ? { acct: a } : {}), L = u => go(u).pay.accts;
ok('ว่าง', L('A').length === 0);
go('A', { op: 'add', t: 'bank', v: '123-4-56789-0', b: 'kbank', n: 'สมชาย ใจดี' }); ok('อันแรก = ใช้เลย', L('A')[0].on && DB.A.acct === '1234567890' && DB.A.bank === 'kbank' && DB.A.acctName === 'สมชาย ใจดี');
let r = go('A', { op: 'add', t: 'pp', v: N(812345678), n: 'สมชาย ใจดี' }); ok('อันที่สอง = เก็บไว้ ยังไม่ใช้', L('A').length === 2 && !L('A')[1].on && DB.A.pp === '' && r.ppUse === N(812345678));
ok('พร้อมเพย์ปิดเลข', L('A')[1].v === '081-xxx-5678');
r = go('A', { op: 'use', id: L('A')[1].id }); ok('เลือกใช้ = เหลืออันเดียว', DB.A.pp === N(812345678) && DB.A.acct === '' && L('A').filter(x => x.on).length === 1 && L('A').length === 2 && r.ppUse === N(812345678));
const oldId = L('A')[1].id; go('A', { op: 'edit', id: oldId, v: '', n: 'ชื่อใหม่' }); ok('แก้ชื่อโดยไม่พิมพ์เลขใหม่', DB.A.pp === N(812345678) && DB.A.acctName === 'ชื่อใหม่' && L('A')[1].id === oldId);
ok('ซ้ำ', /อยู่แล้ว/.test(err(() => go('A', { op: 'add', t: 'pp', v: N(812345678), n: 'x' })))); ok('เลขผิด', !!err(() => go('A', { op: 'add', t: 'bank', v: '12', b: 'kbank', n: 'x' }))); ok('ธนาคารผิด', !!err(() => go('A', { op: 'add', t: 'bank', v: '1234567899', b: 'zz', n: 'x' }))); ok('ไม่มีชื่อ', !!err(() => go('A', { op: 'add', t: 'pp', v: N(899999999), n: ' ' })));
ok('id คนอื่น/มั่ว', !!err(() => go('B', { op: 'use', id: oldId })) && !!err(() => go('A', { op: 'del', id: 'zz' })) && !!err(() => go('A', { op: 'zap', id: oldId })));
r = go('A', { op: 'del', id: oldId }); ok('ลบอันที่ใช้ = อันถัดไปแทน + ล้างเบอร์ในแอป', DB.A.pp === '' && DB.A.acct === '1234567890' && L('A').length === 1 && r.ppUse === '');
go('A', { op: 'del', id: L('A')[0].id }); ok('ลบหมด', L('A').length === 0 && DB.A.acct === '');
DB.W = { pp: N(800000001), acct: '9999999999', bank: 'scb', acctName: 'เว็บ' }; ok('ตั้งจากเว็บสองช่องทาง = เห็นครบ ✓ สองอัน', L('W').length === 2 && L('W').every(x => x.on && x.n === 'เว็บ'));
go('W', { op: 'use', id: L('W')[1].id }); ok('เลือกในแอป = เหลืออันเดียว อีกอันยังเก็บ', DB.W.pp === '' && DB.W.acct === '9999999999' && L('W').length === 2);
DB.W.pp = N(800000002); ok('เว็บตั้งเบอร์ใหม่ทีหลัง = เข้ารายการเอง', L('W').length === 3);
DB.Q = { qrFile: 'F1', acctName: 'q' }; go('Q', { op: 'del', id: L('Q')[0].id }); ok('ลบรูป QR = ทิ้งไฟล์', trash.join() === 'F1' && DB.Q.qrFile === '');
cfg.pp = N(877777777); ok('เบอร์เดิมในแอปของเจ้าของ = เข้ารายการ', L('OWN').length === 1 && L('OWN')[0].on && L('A').length === 0);
for (let i = 0; i < 6; i++) go('M', { op: 'add', t: 'pp', v: N(810000000 + i), n: 'ม' }); ok('ไม่เกิน 6', /ไม่เกิน/.test(err(() => go('M', { op: 'add', t: 'pp', v: N(810000009), n: 'ม' })))); ok('รายการยังอยู่ครบ', L('M').length === 6 && L('M').filter(x => x.on).length === 1);
ok('ชื่ออันตรายถูกตัด', (go('X', { op: 'add', t: 'pp', v: N(811111111), n: '<b>ก"' }), DB.X.acctName === 'bก' || DB.X.acctName === 'b>ก' || !/[<>"]/.test(DB.X.acctName)));
lib('A', 'payme', { set: { man: true, snd: {}, nick: 'ปลอม', pp: '1', uid: 'B', inChat: 1 } }); ok('set รับแค่ชื่อในสลิปกับวิธีตรวจ ของตัวเอง', set.last.me.uid === 'A' && Object.keys(set.last.p).sort().join() === 'man,snd');
const mk0 = R('../mkcat.js'), A = new Function(cut(mk0, 'const AVG = [', 'const avId') + ';return AVF')(), GB = ga.match(/const GACHA_AVF = '([^']+)'/)[1].split(' '), av = A.map(x => x + '.webp').sort().join();
ok('ตัวละครหน้าเว็บ = หลังบ้าน', A.join() === GB.join() && new Set(A).size === A.length); ok('มีไฟล์ภาพครบพอดี', av === fs.readdirSync(path.join(__dirname, '../av')).sort().join());
// เบอร์ที่ QR ทวงเงินใช้ · ซ่อน · เบอร์เดิมของเจ้าของไม่โผล่กลับ
r = go('P', { op: 'add', t: 'pp', v: N(820000001), n: 'ป' }); go('P', { op: 'add', t: 'bank', v: '1112223334', b: 'scb', n: 'ป' }); go('P', { op: 'use', id: L('P')[1].id });
r = go('P', { op: 'edit', id: L('P')[0].id, v: N(820000002), n: 'ป' }); ok('แก้พร้อมเพย์ที่ไม่ได้เลือก = เบอร์ทวงเปลี่ยนตาม', r.ppUse === N(820000002) && go('P').ppUse === N(820000002) && DB.P.pp === '');
r = go('P', { op: 'del', id: L('P')[0].id }); ok('ลบพร้อมเพย์ที่ไม่ได้เลือก = ล้างเบอร์ทวง', r.ppUse === '' && go('P').ppUse === undefined);
DB.H = { pp: N(830000001), acct: '9999999999', bank: 'scb', acctName: 'ซ่อน', hide: 'qr' }; go('H', { op: 'add', t: 'bank', v: '1112223335', b: 'kbank', n: 'ซ่อน' }); ok('เพิ่มบัญชี = ที่ซ่อนไว้ยังซ่อน', DB.H.hide === 'qr'); go('H', { op: 'use', id: L('H')[0].id }); ok('เลือกใช้ = เลิกซ่อน', DB.H.hide === '');
go('OWN', { op: 'del', id: L('OWN')[0].id }); ok('เจ้าของลบจนหมด = เบอร์เดิมไม่กลับมา', L('OWN').length === 0);
{ const ac = R('../acct.js'), J = new Function(cut(ac, 'function cfgJoin(', 'let syncing') + ';return cfgJoin')(), cl = { budgets: { อาหาร: 5 }, goals: [{ id: 'g' }], pp: '' };
  let j = J(cl, { pp: '1', budgets: {}, goals: [] }, ['pp'], true); ok('เครื่องใหม่ตั้งพร้อมเพย์ก่อนต่อไดรฟ์ = งบ/เป้าออมไม่หาย', j.pp === '1' && j.budgets.อาหาร === 5 && j.goals.length === 1);
  j = J(cl, { goals: [{ id: 'n' }] }, ['goals'], true); ok('เครื่องใหม่จดเป้าก่อน = รวมกัน', j.goals.length === 2);
  j = J(cl, { goals: [] }, ['goals'], false); ok('ลบเป้าในเครื่องที่เคยดึงแล้ว = ลบจริง', j.goals.length === 0); }
console.log(bad ? `ไม่ผ่าน ${bad}/${n}` : `ผ่าน ${n} ข้อ`); process.exit(bad ? 1 : 0);
