/* 🛡 BACKEND 93: ปุ่มได้รับเงินแล้ว · จ่ายแล้วหลายบิล = ถาม · ทวงซ้ำ · เลขที่ไม่ใช่เงิน */
const fs = require('fs'), vm = require('vm'), path = require('path');
const dir = path.join(__dirname, '..', 'apps-script');
const src = 'Code Slip Money Chat Owe Ai Group Line Friend Admin Account Gacha Push'.split(' ').map(f => fs.readFileSync(path.join(dir, f + '.gs'), 'utf8')).join('\n');
let pass = 0, fail = 0; const ok = (n, c, x) => { c ? pass++ : fail++; if (!c) console.log('❌ ' + n, x === undefined ? '' : JSON.stringify(x)); };
const P = { LINE_USER_ID: 'Uown' }, K = {}; let NOW = Date.parse('2026-12-25T09:00:00Z');
class D extends Date { constructor(...a) { a.length ? super(...a) : super(NOW); } static now() { return NOW; } }
const ctx = { console, Date: D, PropertiesService: { getScriptProperties: () => ({ getProperty: k => P[k] || null, setProperty: (k, v) => { P[k] = v; }, getProperties: () => P, deleteProperty: k => { delete P[k]; } }) },
  Utilities: { getUuid: () => 'abcdef-1234-5678', formatDate: () => '2026-12-25' }, CacheService: { getScriptCache: () => ({ get: k => K[k] && K[k].x > NOW ? K[k].v : null, put(k, v, s) { K[k] = { v, x: NOW + s * 1000 }; }, remove(k) { delete K[k]; }, getAll: () => ({}) }) }, LockService: { getScriptLock: () => ({ hasLock: () => false, tryLock: () => true, releaseLock() {} }) }, DriveApp: {}, SpreadsheetApp: {}, UrlFetchApp: {}, ContentService: {}, HtmlService: {}, Session: {}, ScriptApp: {}, Logger: { log() {} } };
vm.createContext(ctx); vm.runInContext(src, ctx); const run = s => vm.runInContext(s, ctx);
const cfg = { G1: { on: true, admin: 'Ua', seen: { Ua: 'เอ', Ub: 'บี', Uc: 'ซี' } } }; let out = null, bills, okd;
const m = (u, n, st) => ({ k: u, uid: u, name: n, st: st || 'wait', amtS: 10000 });
const mk = () => { bills = [{ id: 'B1', gid: 'G1', title: 'ชาบู', date: '2026-12-22', payer: { uid: 'Ua', name: 'เอ' }, members: [m('Ub', 'บี'), m('Uc', 'ซี')] }, { id: 'B2', gid: 'G1', title: 'แท็กซี่', date: '2026-12-24', payer: { uid: 'Uc', name: 'ซี' }, members: [m('Ub', 'บี')] }]; };
Object.assign(ctx, { grpCfg_: () => cfg, grpCfgSave_: () => {}, memoReset_: () => {}, grpName_: (s, u) => cfg.G1.seen[u] || 'เพื่อน', grpReplyMsgs_: (t, x) => { out = [].concat(x); }, reply_: (t, x) => { out = [x]; }, grpBills_: () => bills, grpBill_: id => bills.find(b => b.id === id) || null,
  grpSetSt_: (b, l, st) => l.forEach(x => { x.st = st; }), grpEnsureTok_: () => 'TOK', todayStr_: () => '2026-12-25', gachaStat_: () => {}, grpLearn_: () => {}, grpNagTake_: () => false, grpPendTake_: () => [], hkPdNag_: () => [], eatDue_: () => [], hkOk_: (p, me) => { okd = [p, me]; return { okMsg: { n: 'OK' } }; } });
const ev = x => Object.assign({ replyToken: 'r', source: { type: 'group', groupId: 'G1', userId: 'Ub' } }, x), H = run('grpHandle_');
const tap = (d, u) => { out = null; H(ev({ type: 'postback', postback: { data: d }, source: { type: 'group', groupId: 'G1', userId: u || 'Ub' } })); return JSON.stringify(out); };
const say = (t, u) => { out = null; H(ev({ type: 'message', message: { type: 'text', id: '1', text: t }, source: { type: 'group', groupId: 'G1', userId: u || 'Ub' } })); return JSON.stringify(out); };
const st = () => bills.map(b => b.members.map(x => x.st).join()).join('|');
mk(); bills[0].members[0].st = 'told'; ok('ปุ่มได้รับเงินแล้วใช้ได้', !/Cannot access|🐱/.test(tap('gok|B1|Ub', 'Ua')) && /OK/.test(JSON.stringify(out)), out);
mk(); let r = say('จ่ายแล้ว'); ok('ค้าง 2 บิล = ถาม ไม่แจ้งเอง', st() === 'wait,wait|wait' && /gp\|B1/.test(r) && /gp\|B2/.test(r) && /gpaid\|all\|Ub/.test(r), [st(), r]);
ok('การ์ดเลือกบิลไม่โชว์ยอด', !/100|฿/.test(r.replace(/#[0-9a-f]{6}/gi, '').replace(/https?:[^"]+/g, '').replace(/"\d+px"/g, '')));
tap('gp|B2'); ok('แตะบิลเดียว = แจ้งบิลนั้นบิลเดียว', st() === 'wait,wait|told', st());
r = say('จ่ายแล้ว'); ok('เหลือบิลเดียว = แจ้งเลย', st() === 'told,wait|told' && /แจ้งจ่ายแล้ว/.test(r), st());
ok('ไม่มียอดค้าง พิมพ์ = เงียบ', say('จ่ายแล้ว') === 'null'); ok('ไม่มียอดค้าง กดปุ่ม = บอก', /ไม่มียอดค้าง/.test(tap('gpaid')));
mk(); tap('gpaid'); ok('ปุ่มการ์ดทวง ค้าง 2 บิล = ถาม', st() === 'wait,wait|wait');
tap('gpaid|all|Ub', 'Uc'); ok('คนอื่นกดปุ่มทุกบิล = ไม่กระทบเจ้าของการ์ด', bills[0].members[0].st === 'wait' && bills[1].members[0].st === 'wait', st());
mk(); tap('gpaid|all|Ub'); ok('กดจ่ายครบทุกบิล = แจ้งทุกบิลของตัวเอง', st() === 'told,wait|told', st());
mk(); r = say('ทวง'); ok('ทวงครั้งแรก = แท็ก + การ์ด', /textV2/.test(r) && /28/.test(r) && /3 วัน/.test(r), r);
ok('ทวงซ้ำ = บอกเวลา ไม่แท็ก', /อีก 15 นาที/.test(r = say('ทวง')) && !/textV2/.test(r), r); ok('ทวงซ้ำอีก = เงียบ', say('ทวงหน่อย ชาบู') === 'null');
NOW += 16 * 60000; ok('ครบ 15 นาที = ทวงได้', /textV2/.test(say('ทวง')));
NOW += 16 * 60000; run('grpAutoNag_')('G1'); ok('เพิ่งทวงอัตโนมัติ = พิมพ์ทวงไม่แท็กซ้ำ', !/textV2/.test(say('ทวง')));
// 5) เลขที่ไม่ใช่เงิน
const A = run('hasAmount_');
['ข้าว 60', 'กาแฟ 45.50', 'ค่าเช่า 5000 เดือนนี้', 'ข้าว 60 วันนี้', 'ข้าว 60บาท', 'ข้าว 2 จาน 120', '25 ธ.ค. ข้าว 60', 'ค่าห้อง 3500', 'ค่าโทร 300', 'iphone 29900', 'เคส iphone 16 290', 'ตั๋วหนัง 18.30 220', 'แท็กซี่ 85', '120 ข้าว', 'น้ำ 15', 'ของ 1,250', 'จองห้อง 1500', 'น้ำมัน 500 ปตท', 'ขนม 20 น้ำ 15', 'สายชาร์จ 199', 'กาแฟ 12.50 บาท', 'ข้าวมันไก่ 50 คนแน่น', 'ข้าว 555'].forEach(t => ok('เป็นเงิน: ' + t, A(t)));
['เลขห้อง 304', 'ห้อง 304', 'โทร 08' + '12345678', '08' + '1-234-5678', 'พรุ่งนี้ 2 ทุ่ม', '25 ธ.ค. ไปกินข้าว', '25 ธันวาคม 2569', 'iphone 16', 'รถเมล์สาย 8', 'เจอกัน 18.00', 'ประชุม 9:30', 'วันที่ 25', '25/12/2569', 'อายุ 30', 'อีก 3 วัน', 'น้ำ 2 ขวด', '5555', 'ชั้น 12', 'คืนนี้ 2 ทุ่ม', 'ไปกัน 4 คน'].forEach(t => ok('ไม่ใช่เงิน: ' + t, !A(t)));
let sv = null, ln = null; Object.assign(ctx, { moneyAll_: () => [], moneySave_: x => (sv = Object.assign({ id: 'i' }, x)), moneyGuessCat_: () => 'อาหาร', moneySavedFlex_: () => ({}), line_: (k, o) => { ln = o; }, oweLineText_: () => { ln = 'OWE'; return 'OWE'; } });
const T = t => { sv = null; ln = null; out = null; run('moneyLineText_')({ replyToken: 'r', source: { userId: 'Uown' } }, t); return sv && sv.amount; };
[['ข้าว 60', 60], ['25 ธ.ค. ข้าว 60', 60], ['ข้าว 2 จาน 120', 120], ['จ่าย 120 ข้าว', 120], ['เคส iphone 16 290', 290], ['จ่าย 2 จาน', 2], ['ของ 1,250', 1250], ['รับ 5000 เงินเดือน', 5000], ['จ่าย ข้าว 80', 80]].forEach(([t, w]) => ok('ยอดของ "' + t + '" = ' + w, T(t) === w, sv));
ok('เลขห้อง 304 = ไม่จด แต่ถาม', T('เลขห้อง 304') === null && /as\|mo\|/.test(JSON.stringify(ln)) && /as\|mi\|/.test(JSON.stringify(ln)), ln);
const id = JSON.stringify(ln).match(/as\|mo\|(\w+)/)[1]; run('routePostback_')({ replyToken: 'r', postback: { data: 'as|mo|' + id } }); ok('กดจดเป็นรายจ่าย = จด 304', sv && sv.amount === 304, sv);
ok('คืน 25 ธ.ค. ไปเที่ยว = ไม่ใช่คืนเงิน', T('คืน 25 ธ.ค. ไปเที่ยว') === null && !/OWE/.test(JSON.stringify([out, ln]))); T('ต้นคืน 200'); ok('ต้นคืน 200 = ค้างกัน', /OWE/.test(JSON.stringify([out, ln]))); T('ต้นยืม 20'); ok('ต้นยืม 20 = ค้างกัน', /OWE/.test(JSON.stringify([out, ln])));
console.log(pass + ' ผ่าน / ' + fail + ' ไม่ผ่าน'); process.exit(fail ? 1 : 0);
