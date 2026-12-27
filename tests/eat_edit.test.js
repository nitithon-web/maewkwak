/* ✏️ กินไหนดี: แก้ชื่อ ลบ จำกัด 12 (BACKEND 91) */
const fs = require('fs'), vm = require('vm'), path = require('path'), crypto = require('crypto');
const dir = path.join(__dirname, '..', 'apps-script');
const src = 'Code Slip Money Chat Owe Ai Group Line Friend Admin Account Gacha Push'.split(' ').map(f => fs.readFileSync(path.join(dir, f + '.gs'), 'utf8')).join('\n');
let pass = 0, fail = 0; const ok = (n, c, x) => { c ? pass++ : fail++; if (!c) console.log('❌ ' + n, x === undefined ? '' : JSON.stringify(x)); };
const P = {}; let Q = {}; const svc = { console, PropertiesService: { getScriptProperties: () => ({ getProperty: k => P[k] || null, setProperty: (k, v) => { P[k] = v; }, getProperties: () => P, deleteProperty: k => { delete P[k]; } }) },
  Utilities: { getUuid: () => crypto.randomUUID() }, CacheService: { getScriptCache: () => ({ get: () => null, put() {}, remove() {} }) }, LockService: {}, DriveApp: {}, SpreadsheetApp: {}, UrlFetchApp: {}, ContentService: {}, HtmlService: {}, Session: {}, ScriptApp: {}, Logger: { log() {} } };
vm.createContext(svc); vm.runInContext(src, svc); Object.assign(svc, { grpLocked_: (t, f) => f(), hkTell_: () => null, eatCard_: () => ({}), grpSlipQ_: () => JSON.parse(JSON.stringify(Q)), grpSlipQSave_: q => { Q = q; } });
const A = { uid: 'A', disp: 'เอ' }, B = { uid: 'B', disp: 'บี' }, C = { uid: 'C', disp: 'ซี' }, G = { gid: 'G1' };
const E = (m, p) => vm.runInContext('hkEat_', svc)(m, G, p).eat, bad = (n, m, p, re) => { try { E(m, p); ok(n, false); } catch (e) { ok(n, re.test(e.message), e.message); } };
let e = E(A, { op: 'new', kind: 'shop', opts: ['ก', 'ข', 'ค'] }); const id = e.id, names = x => x.opts.map(o => o.n).join();
ok('คนเปิดแก้ได้ทุกอัน', e.opts.every(o => o.ed)); e = E(B, { op: 'view', id }); ok('คนอื่นแก้ไม่ได้', !e.opts.some(o => o.ed));
bad('บีแก้ของเอ', B, { op: 'edit', id, n: 'ก', name: 'x' }, /เฉพาะคนที่เสนอ/); bad('บีลบของเอ', B, { op: 'del', id, n: 'ก' }, /เฉพาะ/);
e = E(B, { op: 'add', id, name: 'งู', vote: 1 }); ok('บีแก้ของตัวเองได้ แม้โหวตเอง', e.opts[3].ed && !e.opts[0].ed);
e = E(B, { op: 'edit', id, n: 'งู', name: ' ง  ใหม่ ' }); ok('แก้ชื่อ เสียงอยู่ครบ', names(e) === 'ก,ข,ค,ง ใหม่' && e.my === 3 && e.opts[3].c === 1, e);
bad('ชื่อซ้ำ', B, { op: 'edit', id, n: 'ง ใหม่', name: 'ก' }, /ในรายการแล้ว/); bad('ชื่อว่าง', B, { op: 'edit', id, n: 'ง ใหม่', name: ' ' }, /พิมพ์/); bad('ไม่มีแล้ว', B, { op: 'edit', id, n: 'งู', name: 'z' }, /ไปแล้ว/);
E(C, { op: 'vote', id, n: 'ง ใหม่', i: 3 }); bad('มีคนอื่นโหวตแล้ว คนเสนอแก้ไม่ได้', B, { op: 'edit', id, n: 'ง ใหม่', name: 'q' }, /โหวตรายการนี้แล้ว/);
E(A, { op: 'vote', id, n: 'ก' }); e = E(A, { op: 'del', id, n: 'ก' }); ok('ลบแล้วเสียงคนอื่นไม่เลื่อน', names(e) === 'ข,ค,ง ใหม่' && e.my === -1 && e.opts[2].c === 2 && e.voters === 2, e);
e = E(C, { op: 'vote', id, n: 'ข', i: 1 }); ok('ลำดับค้างในเครื่อง = ยึดชื่อ', e.opts[0].c === 1 && e.my === 0, e); bad('โหวตอันที่ถูกลบ', C, { op: 'vote', id, n: 'ก', i: 0 }, /ลองเลือกใหม่/);
e = E(C, { op: 'vote', id, i: 1 }); ok('หน้าเก่าส่งแต่ลำดับยังใช้ได้', e.my === 1);
e = E(A, { op: 'title', id, name: 'มื้อเย็น' }); ok('แก้หัวข้อ', e.title === 'มื้อเย็น'); bad('คนอื่นแก้หัวข้อ', B, { op: 'title', id, name: 'x' }, /คนเปิด/);
for (let i = 0; i < 9; i++) E(B, { op: 'add', id, name: 'ร้าน' + i }); bad('เกิน 12', B, { op: 'add', id, name: 'อีก' }, /ครบ 12/);
ok('เปิดด้วย 20 = เหลือ 12', E(A, { op: 'new', kind: 'shop', opts: Array.from({ length: 20 }, (_, i) => 'r' + i) }).opts.length === 12);
e = E(A, { op: 'edit', id, n: 'ข', name: 'ข้าวมันไก่' }); e = E(A, { op: 'spin', id }); ok('ผลใช้ชื่อที่แก้แล้ว', e.st === 'done' && e.opts[e.win] && names(e).indexOf('ข้าวมันไก่') === 0 && !e.opts.some(o => o.ed)); bad('ได้ผลแล้วแก้ไม่ได้', A, { op: 'edit', id, n: 'ค', name: 'x' }, /ได้ผลแล้ว/);
console.log(pass + ' ผ่าน / ' + fail + ' ไม่ผ่าน'); process.exit(fail ? 1 : 0);
