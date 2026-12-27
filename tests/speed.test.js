// ⚡ นับการเรียกบริการ Google ต่อหนึ่งคำขอของเว็บหารในกลุ่ม (ชีตจำลองในเครื่อง โค้ดหลังบ้านตัวจริงทั้งชุด)
//   node tests/speed.test.js [ไฟล์รวม .gs] [--dump]   · --dump = พิมพ์ผลตอบทุกคำขอ ไว้เทียบกับรุ่นก่อน (คำตอบต้องเหมือนเดิมทุกตัวอักษร)
const fs = require('fs'), vm = require('vm'), path = require('path');
const DUMP = process.argv.includes('--dump'), srcF = process.argv.slice(2).find(a => a !== '--dump');
const DIR = path.join(__dirname, '..', 'apps-script'), ORDER = 'Code Slip Money Chat Owe Ai Group Line Friend Admin Account Gacha Push'.split(' ');
const src = srcF ? fs.readFileSync(srcF, 'utf8') : ORDER.map(f => fs.readFileSync(path.join(DIR, f + '.gs'), 'utf8')).join('\n');
const uid = n => 'U' + String(n).padStart(32, '0'), OWNER = uid(1), GID = 'C' + '9'.repeat(32), TOK = 'tok1234567890abcdef';
let cnt = {}; const hit = k => { cnt[k] = (cnt[k] || 0) + 1; };
const NOW = Date.parse('2026-12-20T05:00:00Z'); let seq = 0;
class D extends Date { constructor(...a) { a.length ? super(...a) : super(NOW); } static now() { return NOW; } }
const store = { LINE_USER_ID: OWNER, SHEET_ID: 'S', LIFF_CHANNEL: '1234567890', LINE_TOKEN: 't', API_KEY: 'k', MONEY_VER: 'v1' }, cache = {};
const tabs = {};
const sheet = name => { const t = tabs[name]; const s = {
  getLastRow: () => { hit('meta'); return t.length; }, getLastColumn: () => { hit('meta'); return t[0] ? t[0].length : 0; }, getMaxRows: () => 1000, setFrozenRows() {}, getName: () => name,
  appendRow: r => { hit('write'); t.push(r.map(String)); }, deleteRow: n => { hit('write'); t.splice(n - 1, 1); }, clearContents: () => { t.length = 0; }, deleteRows: (n, c) => t.splice(n - 1, c),
  getRange: (r, c, h = 1, w = 1) => { const read = () => { hit('read'); hit('read:' + name); return Array.from({ length: h }, (_, i) => Array.from({ length: w }, (_, j) => (t[r - 1 + i] || [])[c - 1 + j] ?? '')); }; const o = {
    getValues: read, getDisplayValues: read, getValue: () => read()[0][0], getDisplayValue: () => String(read()[0][0]), setNumberFormat: () => o, setFontWeight: () => o,
    setValues: v => { hit('write'); v.forEach((x, i) => { while (t.length < r + i) t.push([]); x.forEach((y, j) => { t[r - 1 + i][c - 1 + j] = String(y); }); }); return o; }, setValue: v => o.setValues([[v]]) }; return o; } }; return s; };
const ss = { getSheetByName: n => { hit('meta'); return tabs[n] ? sheet(n) : null; }, insertSheet: n => { tabs[n] = []; return sheet(n); }, getSheets: () => Object.keys(tabs).map(sheet), getId: () => 'S' };
let held = false; const lock = { hasLock: () => held, tryLock: () => { hit('lock'); held = true; return true; }, releaseLock: () => { held = false; } };
const ctx = { console: { log() {}, warn() {}, error(...a) { if (process.env.V) console.log(...a); } }, Math: Object.assign(Object.create(Math), { random: () => ((seq = (seq * 9301 + 49297) % 233280) / 233280) }), Date: D, Buffer,
  PropertiesService: { getScriptProperties: () => ({ getProperty: k => { hit('prop'); return store[k] ?? null; }, setProperty: (k, v) => { hit('prop'); store[k] = String(v); }, deleteProperty: k => { hit('prop'); delete store[k]; }, getProperties: () => { hit('props'); return { ...store }; } }) },
  CacheService: { getScriptCache: () => ({ get: k => { hit('cache'); return cache[k] ?? null; }, getAll: () => ({}), put: (k, v) => { hit('cache'); cache[k] = String(v); }, putAll() {}, remove: k => { delete cache[k]; } }) },
  Utilities: { getUuid: () => 'uuid' + String(++seq).padStart(28, '0'), DigestAlgorithm: { SHA_256: 1 }, computeDigest: (_a, s) => [...require('crypto').createHash('sha256').update(typeof s === 'string' ? s : Buffer.from(s)).digest()], base64EncodeWebSafe: b => Buffer.from(b).toString('base64url'), base64Encode: b => Buffer.from(b).toString('base64'), base64Decode: s => [...Buffer.from(s, 'base64')],
    formatDate: (d, tz, f) => { const x = new Date(d.getTime() + (tz === 'UTC' ? 0 : 7 * 36e5)).toISOString(); return f.replace('yyyy', x.slice(0, 4)).replace('MM', x.slice(5, 7)).replace('dd', x.slice(8, 10)).replace('HH', x.slice(11, 13)).replace('mm', x.slice(14, 16)).replace('ss', x.slice(17, 19)); }, newBlob: s => ({ getBytes: () => [...Buffer.from(String(s))] }), sleep() {} },
  LockService: { getScriptLock: () => lock, getUserLock: () => lock }, SpreadsheetApp: { openById: () => { hit('open'); return ss; }, getActiveSpreadsheet: () => ss, flush() { hit('flush'); } }, DriveApp: {}, ScriptApp: {}, Session: { getEffectiveUser: () => ({ getEmail: () => 'x' }) }, Logger: { log() {} },
  UrlFetchApp: { fetch: (u, o) => { hit('fetch'); const j = b => ({ getResponseCode: () => 200, getContentText: () => JSON.stringify(b), getHeaders: () => ({}) }); if (/oauth2\/v2.1\/verify/.test(u)) return j({ sub: o.payload.id_token.slice(3), name: 'LN' + Number(o.payload.id_token.slice(4)), exp: NOW / 1000 + 3600 }); const m = /member\/(U\d+)/.exec(u); return j(m ? { userId: m[1], displayName: 'LN' + Number(m[1].slice(1)) } : { memberIds: [] }); }, fetchAll: a => a.map(() => { hit('fetch'); return { getResponseCode: () => 200, getContentText: () => '{}' }; }) },
  ContentService: { MimeType: { JSON: 1 }, createTextOutput: s => ({ setMimeType: () => s, toString: () => s }) } };
vm.createContext(ctx); vm.runInContext(src, ctx);
const run = s => vm.runInContext(s, ctx);
// แต่ละคำขอของ Apps Script เริ่มตัวแปรใหม่เสมอ → ล้างของที่จำไว้เหมือนเปิดโปรแกรมใหม่
const fresh = () => { run('SS_MEMO=null; memoReset_();'); held = false; };
const api = (n, action, p) => { fresh(); cnt = {}; const out = run('doPost')({ postData: { contents: JSON.stringify(Object.assign({ action, idt: 'id.' + uid(n), g: TOK }, p || {})) }, parameter: {} }); const j = JSON.parse(String(out)); return Object.assign(j, { _c: cnt }); };
// ข้อมูลตั้งต้น: กลุ่ม 8 คน บิล 60 ใบ (ค้างทุกคน) + ผู้ใช้อื่น 40 คน
const seen = {}; for (let i = 1; i <= 8; i++) seen[uid(i)] = 'คน' + i;
store['LG_' + GID] = JSON.stringify({ on: true, tok: TOK, name: 'แก๊ง', type: 'group', admin: OWNER, seen });
run('SS_MEMO=null;memoReset_();'); for (let i = 1; i <= 48; i++) run('hkUserSave_')(uid(i), { name: 'LN' + i, nick: 'คน' + i, pp: '08' + String(10000000 + i) });
for (let b = 0; b < 60; b++) { const p = b % 8 + 1, ms = [1, 2, 3, 4, 5, 6, 7, 8].filter(x => x !== p).slice(0, 5);
  run('grpSave_')({ id: 'b' + b, gid: GID, token: 't' + b, title: 'มื้อ ' + b, date: '2026-12-' + String(b % 19 + 1).padStart(2, '0'), created: '2026-12-01 10:00', status: 'open', mode: 'equal', totalS: 60000, payer: { uid: uid(p), name: 'คน' + p, shareS: 10000 }, members: ms.map(m => ({ k: uid(m), uid: uid(m), name: 'คน' + m, amtS: 10000, st: b % 7 === m ? 'told' : 'wait' })) }); }
for (let i = 1; i <= 8; i++) api(i, 'hk_home');   // เคยเปิดแล้ว (แคชรายชื่อกลุ่มอุ่น)
let fail = 0; const ok = (c, t, x) => { if (!DUMP) console.log((c ? '✅ ' : '❌ ') + t + (c ? '' : ' ' + (x || ''))); if (!c) fail++; };
const show = c => `อ่านชีต ${c.read || 0} · ถามขนาด/แท็บ ${c.meta || 0} · เขียน ${c.write || 0} · ค่าตั้ง ${(c.props || 0) + (c.prop || 0)} · แคช ${c.cache || 0} · ล็อก ${c.lock || 0}`;
const steps = [['หน้าแรก', 2, 'hk_home'], ['เปิดบิล (คนจ่าย)', 2, 'hk_bill', { b: 'b0' }], ['เปิดบิล (คนออกก่อน)', 1, 'hk_bill', { b: 'b0' }], ['สร้างบิล', 3, 'hk_create', { title: 'ข้าว', totalS: 30000, mode: 'equal', payerShareS: 10000, members: [{ uid: uid(1), amtS: 10000 }, { uid: uid(2), amtS: 10000 }], rid: 'rid12345abc' }], ['แจ้งจ่ายแล้ว', 2, 'hk_paid', { b: 'b0', via: 'cash' }], ['ยืนยันได้เงิน', 1, 'hk_ok', { b: 'b0', k: uid(2) }], ['เปลี่ยนชื่อเล่น', 4, 'hk_me_set', { nick: 'ใหม่' }], ['หน้าแรกหลังเปลี่ยนชื่อ', 4, 'hk_home'], ['สรุปเดือน', 5, 'hk_gsum', { ym: '2026-12' }]];
const out = {};
for (const [t, n, a, p] of steps) { const r = api(n, a, p), c = r._c; delete r._c; out[t] = r; ok(r.ok, t + ' · ' + show(c), r.error); if (process.env.V) console.log(JSON.stringify(c)); if (!srcF) ok((c['read:HkUsers'] || 0) <= (c.lock ? 2 : 1) && (c.read || 0) <= 9, t + ': อ่านแท็บผู้ใช้ไม่เกินที่ควร', JSON.stringify(c)); }
if (DUMP) console.log(JSON.stringify({ out, tabs }));
else console.log(fail ? `ไม่ผ่าน ${fail}` : 'ผ่านหมด'); process.exit(fail && !DUMP ? 1 : 0);
