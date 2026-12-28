/* 🤝 ด่านยินยอมก่อนส่งรูป/เสียงให้ AI (BACKEND 116) · รัน: node tests/ai_consent.test.js */
const fs = require('fs'), vm = require('vm'), path = require('path');
const dir = path.join(__dirname, '..', 'apps-script');
const src = 'Code Slip Money Chat Owe Ai Group Line Friend Admin Account Gacha Push'.split(' ').map(f => fs.readFileSync(path.join(dir, f + '.gs'), 'utf8')).join('\n');
let pass = 0, fail = 0; const ok = (n, c, x) => { c ? pass++ : fail++; if (!c) console.log('❌ ' + n, x === undefined ? '' : JSON.stringify(x)); };
const P = { LINE_USER_ID: 'UO', LINE_TOKEN: 't' }, cache = {};
const ctx = { console: { log() {}, warn() {}, error() {} }, Buffer,
  PropertiesService: { getScriptProperties: () => ({ getProperty: k => P[k] || null, setProperty() {}, getProperties: () => P, deleteProperty() {} }) },
  Utilities: { base64Decode: s => [...Buffer.from(s, 'base64')], newBlob: b => b, getUuid: () => 'abcdef0123456789', DigestAlgorithm: {}, computeDigest: () => [1, 2, 3], formatDate: () => '2026-12-28' },
  CacheService: { getScriptCache: () => ({ get: k => cache[k] || null, put: (k, v) => { cache[k] = v; }, remove: k => { delete cache[k]; } }) },
  LockService: { getScriptLock: () => ({ tryLock: () => true, hasLock: () => true, releaseLock() {} }), getUserLock: () => ({ tryLock: () => true, releaseLock() {} }) },
  UrlFetchApp: { fetch: () => { fetched++; return { getResponseCode: () => 200, getHeaders: () => ({ 'Content-Type': 'image/jpeg' }), getBlob: () => ({ getBytes: () => [1] }) }; } },
  DriveApp: { getFileById: () => ({ getBlob: () => ({ getBytes: () => [1] }) }) }, SpreadsheetApp: {}, ContentService: {}, HtmlService: {}, Session: {}, ScriptApp: {}, Logger: { log() {} } };
let fetched = 0, ai = 0, out = [], U = {}, day = '2026-12-28', bill;
vm.createContext(ctx); vm.runInContext(src, ctx);
const F = n => vm.runInContext(n, ctx);
const B = { id: 'b1', gid: 'G', title: 'ชาบู', status: 'open', payer: { uid: 'UP', name: 'พี' }, members: [{ k: 'U2', uid: 'U2', name: 'บี', st: 'wait', amtS: 100 }, { k: 'x1', name: 'ใหม่', out: true, st: 'wait', amtS: 200 }] };
Object.assign(ctx, { hkUsers_: () => U, hkUser_: u => U[u] || { uid: u, name: '', ai: '', snd: { s: [], by: {} } }, hkUserSave_: (u, p) => { U[u] = Object.assign({ uid: u, name: '', ai: '', snd: { s: [], by: {} } }, U[u], p); }, todayStr_: () => day, grpLocked_: (t, f) => f(), adminSeen_() {}, adminOff_: () => false, adminAiDay_: () => 9, adminAiCount_() {}, aiReserveOk_() {},
  hkAuth_: () => ({ uid: 'U2', name: 'บี' }), hkGroup_: () => ({ gid: 'G', g: { seen: {} } }), hkGet_: () => B, grpBills_: () => [B], grpBill_: () => B, grpName_: () => 'บี', grpEnsureTok_: () => 'tok', grpReplyMsgs_: (t, m) => out.push([].concat(m)), oaCard_: o => o, hkSummonFlex_: () => ({}), grpText_: t => ({ text: t }),
  aiRead_: () => { ai++; return { kind: 'other' }; }, aiVoice_: () => { ai++; return {}; }, hkRoute_: (a, me, g, b) => b, sessUser_: () => ({ uid: 'U2' }) });
const err = f => { try { f(); return ''; } catch (e) { return e.message; } };
const reset = v => { U = { U2: { uid: 'U2', name: 'บี', ai: v, snd: { s: [], by: {} } } }; ai = fetched = 0; out = []; };
const img = Buffer.from('x').toString('base64');
for (const v of ['', '0:2026-12-01', 'q:2026-12-01']) {
  reset(v);
  ok('เว็บอ่านใบเสร็จถูกกัน ' + v, /ยังไม่ได้อนุญาต/.test(err(() => F('hkApi_')({ action: 'hk_read', data: img }))) && !ai);
  ['app_snap', 'ai_read', 'ai_voice'].forEach(a => ok(a + ' ถูกกัน ' + v, /ยังไม่ได้อนุญาต/.test(err(() => F('appApi_')({ action: a, data: img, mime: 'image/jpeg' }))) && !ai));
  const r = F('hkApi_')({ action: 'hk_paid', b: 'b1', g: 'tok', slip: img, __noai: 0 });
  ok('แนบสลิป = ส่งต่อได้แต่ไม่อ่าน AI ' + v, r && r.__noai === 1 && !r.__slip && !ai, r);
}
reset('1:2026-12-01'); F('hkApi_')({ action: 'hk_paid', b: 'b1', g: 'tok', slip: img }); ok('อนุญาตแล้ว = อ่านสลิป', ai === 1);
F('appApi_')({ action: 'ai_voice' }); ok('อนุญาตแล้ว = ฟังเสียง', ai === 2);
ok('เจ้าของไม่ต้องขอ', F('aiOk_')('UO') && !F('aiOk_')('U9') && !F('aiOk_')(''));
/* ในกลุ่ม */
const ev = { replyToken: 'r', message: { id: 'M1' } }, S = () => F('grpSlipImage_')(ev, 'G', 'U2', {});
reset(''); S(); ok('สลิปในกลุ่ม: ถามก่อน ไม่โหลดรูป ไม่อ่าน', out.length === 1 && !fetched && !ai && /^gai\|s\|M1\|U2$/.test(out[0][0].btns[0].action.data), out);
S(); ok('ถามแล้วไม่ถามซ้ำใน 7 วัน', out.length === 1); day = '2027-01-05'; S(); ok('ครบ 7 วันถามใหม่', out.length === 2); day = '2026-12-28';
reset('0:2026-01-01'); S(); ok('เคยไม่อนุญาต = เงียบ', !out.length && !ai);
const btn = (d, u) => F('grpAiBtn_')({ replyToken: 'r', postback: { data: d } }, 'G', u || 'U2', {});
reset(''); btn('gai|s|M1|U2', 'U3'); ok('คนอื่นกดปุ่มแทนไม่ได้', !U.U3 && !U.U2.ai && !out.length);
btn('gai|s|M1|U2'); ok('กดอนุญาต = จำ + อ่านรูปเดิม + ตอบผล', /^1:/.test(U.U2.ai) && ai === 1 && out.length === 1 && /ไม่ใช่สลิป/.test(out[0][0].text), out);
reset(''); btn('gai|n|M1|U2'); ok('กดไม่ใช้ = จำ ไม่อ่าน', /^0:/.test(U.U2.ai) && !ai && out.length === 1);
reset('0:2026-12-01'); F('grpRcptDo_')(ev, 'G', 'U2', {}, 'M2', false); ok('พิมพ์ หาร = ขออนุญาตแม้เคยปิด', out.length === 1 && !ai && /^gai\|r\|M2/.test(out[0][0].btns[0].action.data), out);
/* สลิปของคนอื่น */
reset(''); B.payer.uid = 'U2'; B.members[0] = { k: 'U7', uid: 'U7', st: 'told', slip: 'F' }; U.U2.ai = '1:x';
ok('จำชื่อจากสลิปของคนที่ไม่อนุญาต = ไม่ได้', /เจ้าของสลิป/.test(err(() => F('hkApi_')({ action: 'hk_snd_slip', b: 'b1', k: 'U7', g: 't' }))) && !ai);
/* เปิดบิลที่ไม่มีชื่อเรา */
B.payer.uid = 'UP'; let j = F('hkJoin_')(B, { uid: 'U9' }); ok('เห็นชื่อที่ยังไม่มีเจ้าของ', j.rows.length === 1 && j.rows[0].amtS === 200 && !j.req, j);
B.hideOthers = true; ok('ซ่อนยอดเพื่อน = ไม่ส่งยอด', F('hkJoin_')(B, { uid: 'U9' }).rows[0].amtS === 0);
B.members[1].claimReq = { uid: 'U9' }; ok('ขอไปแล้ว = รอยืนยัน', F('hkJoin_')(B, { uid: 'U9' }).req === 'ใหม่'); B.status = 'done'; ok('บิลปิด = ไม่มีให้เลือก', !F('hkJoin_')(B, { uid: 'U9' }).rows.length);
console.log(`ผ่าน ${pass} ข้อ`); process.exit(fail ? 1 : 0);
