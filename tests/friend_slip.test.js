/* 🔍 สลิปแจ้งคืนเพื่อน (BACKEND 90) + ⭐ ร้านประจำ */
const fs = require('fs'), vm = require('vm'), path = require('path'), crypto = require('crypto');
const dir = path.join(__dirname, '..', 'apps-script');
const src = 'Code Slip Money Chat Owe Ai Group Line Friend Admin Account Gacha Push'.split(' ').map(f => fs.readFileSync(path.join(dir, f + '.gs'), 'utf8')).join('\n');
let pass = 0, fail = 0; const ok = (n, c, x) => { c ? pass++ : fail++; if (!c) console.log('❌ ' + n, x === undefined ? '' : JSON.stringify(x)); };
const P = { LINE_USER_ID: 'UOWNER' }, today = new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10);
const ctx = { console: { log() {}, warn() {}, error() {} },
  PropertiesService: { getScriptProperties: () => ({ getProperty: k => P[k] || null, setProperty: (k, v) => { P[k] = v; }, getProperties: () => P, deleteProperty: k => { delete P[k]; } }) },
  Utilities: { base64Decode: s => [...Buffer.from(s, 'base64')], base64Encode: b => Buffer.from(b).toString('base64'), newBlob: b => b, getUuid: () => crypto.randomUUID(), DigestAlgorithm: {}, computeDigest: (a, b) => [...crypto.createHash('sha256').update(Buffer.from(b)).digest()].map(x => x > 127 ? x - 256 : x),
    formatDate: (d, tz, f) => { const s = new Date(+d + 7 * 36e5).toISOString(); return f === 'yyyy-MM-dd' ? s.slice(0, 10) : s.slice(0, 19); } },
  CacheService: { getScriptCache: () => ({ get: () => null, put() {}, remove() {} }) },
  LockService: { getScriptLock: () => ({ tryLock: () => true, hasLock: () => true, releaseLock() {} }), getUserLock: () => ({ tryLock: () => true, releaseLock() {} }) },
  DriveApp: {}, SpreadsheetApp: {}, UrlFetchApp: {}, ContentService: {}, HtmlService: {}, Session: {}, ScriptApp: {}, Logger: { log() {} } };
vm.createContext(ctx); vm.runInContext(src, ctx);
const F = n => vm.runInContext(n, ctx);
let users, rows, bills, read, cards, aiN, full;
const reset = () => {
  users = { UA: { uid: 'UA', name: 'เอ', acctName: 'นาย สมชาย ใจดี', snd: { s: [], by: {} } }, UB: { uid: 'UB', name: 'บี', acctName: '', snd: { s: ['ติณณภพ อาทิตย์กวิน'], by: {} } } };
  rows = [{ kind: 'fr', id: 'f', a: 'UA', b: 'UB', d: {} }, { id: 'D1', kind: 'debt', a: 'UA', b: 'UB', d: { amtS: 10000, title: 'ยืม', status: 'open', by: 'UA', date: today, pays: [] } }];
  bills = []; cards = []; aiN = 0; full = false;
  read = { kind: 'slip', amount: 40, date: today, ref: 'REF123456', bank: 'SCB', payer: 'นาย ติณณภพ อ', payee: 'นาย สมชาย ใ' };
};
Object.assign(ctx, { lnkRows_: () => rows, lnkSave_: r => r, grpAllRows_: () => bills, grpRows_: () => bills, grpArcRows_: () => [], hkUsers_: () => users, frName_: u => (users[u] || {}).name || u, aiSt_: () => '1', hkFolder_: () => ({ createFile: () => ({ getId: () => 'F1' }) }),
  frNotifyCard_: (u, c) => cards.push([u, c]), fdCard_: (e, o) => ({ e, o }), gachaChance_: () => null, gachaStat_: () => {}, aiReserveOk_: () => { if (full) throw new Error('เต็ม'); }, aiTake_: () => true, hkSlipRead_: () => { aiN++; return read; },
  hkUserSave_: (u, p) => Object.assign(users[u], p), grpLocked_: (t, f) => f() });
let n = 0; const pay = (o, me) => { const b = Object.assign({ op: 'pay', id: 'D1', amtS: 4000, via: 'transfer', slip: Buffer.from('img' + (o && o.img || ++n)).toString('base64') }, o); const m = { uid: me || 'UB' }; F('fdPrep_')(m, b); return F('fdPay_')(m, b); };
const last = () => rows[1].d.pays.slice(-1)[0], left = () => F('fdLeft_')(rows[1]);

reset(); let r = pay(); ok('สลิปตรงทุกข้อ = ปิดยอดให้', r.auto && last().st === 'ok' && left() === 6000, [r, last()]); ok('แจ้งคนให้ยืมแบบ auto', cards[0][0] === 'UA' && cards[0][1].e === 'auto');
F('fdOk_')({ uid: 'UA' }, { id: 'D1', pid: last().id, no: true }); ok('คนให้ยืมบอกยังไม่ได้รับ = ยอดกลับมา', left() === 10000 && !rows[1].d.pays.length);
r = pay({}); ok('สลิปที่ถูกตีกลับส่งซ้ำ = ไม่ปิดเอง', !r.auto && last().st === 'told' && /เคย/.test(r.why), r);
reset(); pay({ img: 'x' }); r = pay({ img: 'x' }); ok('สลิปเดิมสองครั้ง = ไม่ปิดเอง', !r.auto && left() === 6000, r);
reset(); pay(); const v = F('hkSlipVerdict_')(read, 4000, today, 'zz', { names: ['สมชาย ใจดี'], label: 'เอ' }, null); ok('สลิปที่ใช้คืนเพื่อน ใช้กับบิลกลุ่มไม่ได้', !v.ok && /เพื่อน/.test(v.why), v);
reset(); bills = [{ id: 'B', members: [{ k: '1', uid: 'UB', st: 'ok', slipRef: 'REF123456' }] }]; r = pay(); ok('สลิปที่ใช้ในกลุ่มแล้ว ใช้คืนเพื่อนไม่ได้', !r.auto, r);
reset(); r = pay({ amtS: 5000 }); ok('ยอดไม่ตรง', !r.auto && /ยอดที่แจ้งคืน/.test(r.why), r);
reset(); read.payee = 'นาย คนอื่น จ'; r = pay(); ok('ชื่อผู้รับไม่ตรง', !r.auto && /ผู้รับ/.test(r.why), r);
F('fdOk_')({ uid: 'UA' }, { id: 'D1' }); ok('ยืนยันแล้วจำชื่อผู้รับ', last().st === 'ok' && (users.UA.snd.by['*'] || []).length === 1, users.UA.snd);
reset(); read.payer = 'นาง แม่ของบี'; r = pay(); ok('ชื่อผู้โอนไม่ตรง', !r.auto && /ผู้โอน/.test(r.why), r); F('fdOk_')({ uid: 'UA' }, { id: 'D1' }); read.ref = 'REF999999'; r = pay({ amtS: 4000 }); ok('ยืนยันครั้งเดียว ครั้งหน้าผ่านเอง', r.auto, r);
reset(); users.UA.acctName = ''; read.payee = 'นาย สมชาย ใ'; r = pay(); ok('คนให้ยืมยังไม่ใส่ชื่อบัญชี = รอยืนยัน', !r.auto && /ชื่อบัญชี/.test(r.why), r);
reset(); users.UA.man = '1'; r = pay(); ok('โหมดยืนยันเองทุกใบ = ไม่ปิดเอง แต่บอกว่าสลิปตรง', !r.auto && last().chk === 1, last());
reset(); full = true; r = pay(); ok('โควตา AI เต็ม = แนบได้ รอยืนยัน', !r.auto && last().slip && /ครบแล้ว/.test(r.why) && !aiN, r);
reset(); read = null; r = pay(); ok('อ่านสลิปไม่ออก = รอยืนยัน', !r.auto && last().st === 'told', r);
reset(); r = pay({ via: 'cash' }); ok('เงินสด = ไม่เรียก AI', !r.auto && !aiN && !last().slip);
reset(); try { pay({}, 'UX'); ok('คนนอก', false); } catch (e) { ok('คนนอกส่งไม่ได้ + ไม่เรียก AI', !aiN); }
reset(); pay({ amtS: 10000 }); reset(); read.amount = 100; r = pay({ amtS: 10000 }); ok('คืนครบ = จบรายการ', r.auto && left() === 0 && rows[1].d.closed); F('fdOk_')({ uid: 'UA' }, { id: 'D1', pid: last().id, no: true }); ok('ตีกลับหลังจบ = เปิดใหม่', left() === 10000 && !rows[1].d.closed);
try { F('fdOk_')({ uid: 'UB' }, { id: 'D1', no: true, pid: 'x' }); ok('คนยืมตีกลับเอง', false); } catch (e) { ok('คนยืมกดแทนไม่ได้', true); }
// ⭐
F('eatFavSet_')('G1', 'shop', 'เจ๊ไฝ', true); F('eatFavSet_')('G1', 'shop', 'เจ๊ไฝ', true); F('eatFavSet_')('G1', 'type', 'ข้าวมันไก่', true);
let f = F('eatFavs_')('G1'); ok('จำร้าน/ประเภท ไม่ซ้ำ', f.shop.length === 1 && f.type[0] === 'ข้าวมันไก่', f); ok('แยกกลุ่ม', !F('eatFavs_')('G2').shop.length);
f = F('eatFavSet_')('G1', 'shop', 'เจ๊ไฝ', false); ok('เอาดาวออก', !f.shop.length);
console.log(pass + ' ผ่าน / ' + fail + ' ไม่ผ่าน'); process.exit(fail ? 1 : 0);
