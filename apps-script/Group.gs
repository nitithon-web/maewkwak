/**
 * แมวกวัก — 👥 หารกันในกลุ่ม LINE (แบบขุนทอง ในแบบของเรา)
 *
 * ใช้งานหลัก = แอปเล็กในไลน์ (LIFF, หน้า hk.html):
 *   ในกลุ่มพิมพ์ "หาร" หรือแท็กบอท → การ์ดมีปุ่ม สร้างบิลใหม่ / ยอดของฉัน
 *   โหมดคนจ่ายก่อน: ตั้งยอดทุกคน (เท่ากัน/ตามชั่วโมง/ตามเมนู/ใส่เอง) + คนนอกกลุ่ม + ใครจ่ายแทน → ส่งการ์ดบิลเข้ากลุ่ม → ติดตาม ยืนยันได้เงิน ทวง
 *   โหมดคนที่ต้องจ่าย: เห็นเฉพาะยอดของตัวเอง + QR ใส่ยอด + แนบสลิป + ฉันโอนแล้ว
 * คำสั่งพิมพ์เหลือเฉพาะที่จำเป็น ต้องพิมพ์ตรงคำทั้งข้อความ (grpIsCmd_) · ตั้งชื่อ/พร้อมเพย์/ลบบิล/ตั้งค่ากลุ่ม = ในเว็บเท่านั้น (เจ้าของสั่ง 25 ธ.ค. 2569)
 *
 * ความเป็นส่วนตัว
 *   - เปิดทีละกลุ่ม: เจ้าของพิมพ์ "เปิดหาร" · กลุ่มที่ยังไม่เปิด บอทเงียบ
 *   - เก็บเฉพาะ userId + ชื่อของคนที่พิมพ์ในกลุ่ม/เปิดแอป (ไว้ให้เลือกตอนหาร) ไม่เก็บข้อความแชท
 *   - ในกลุ่มไม่โชว์ยอดของใคร (การ์ด/ทวง โชว์แค่ชื่อและสถานะ) ยอดดูในแอปได้เฉพาะของตัวเอง คนจ่ายก่อนเห็นทุกคน
 *   - แอปยืนยันตัวตนด้วย ID token ของ LINE (ตรวจกับ LINE แคช ≤50 นาที) ไม่มี key ใดอยู่ในหน้าเว็บ
 * ตอบด้วย reply (ไม่กินโควตา) · การ์ดบิล/ข้อความโอนแล้ว ส่งจากแอปในชื่อผู้ใช้เอง (liff.sendMessages ไม่กินโควตา)
 * ทวงอัตโนมัติ 09:00 ทุกกลุ่ม (แอดมินกลุ่มปิด/เปลี่ยนเวลาในเว็บ หน้าสรุปกลุ่ม) · ระดับตามวันที่ค้าง 1 / 3 / 5,7 แล้วทุก 7 วัน (push = นับโควตาตามจำนวนคนในกลุ่ม)
 *
 * Script Properties: LIFF_ID, LIFF_CHANNEL (Channel ID ของ LINE Login ใน provider เดียวกับบอท), LG_<gid> (ตั้งค่ารายกลุ่ม, เดิม LINE_GROUPS), HK_FOLDER_ID, GRP_DAILY_SENT
 * แท็บ: Group (id, gid, token, data, updated) · HkUsers (uid, name, nick, pp, qr, qrFile, updated)
 */

const GRP_SHEET = 'Group';
const GRP_HEADERS = ['id', 'gid', 'token', 'data', 'updated'];
const HKU_SHEET = 'HkUsers';
const HKU_HEADERS = ['uid', 'name', 'nick', 'pp', 'qr', 'qrFile', 'updated', 'bank', 'acct', 'acctName', 'ttl', 'man', 'snd', 'hide', 'pays', 'ai'];   // hide = ช่องทางรับเงินที่ไม่ให้เพื่อนเห็น ('qr' / 'bank' · คั่นด้วย ,)   // snd = ชื่อบัญชีที่ใช้โอน (JSON ≤6 ชื่อ · เจ้าตัวใส่เอง หรือคนรับเงินยืนยันสลิปแล้วแมวจำ) · ttl = ฉายาที่ติดไว้ (Gacha.gs) · man = '1' ยืนยันสลิปเองทุกใบ (ไม่ให้แมวติ๊กให้)
/** ธนาคารที่เลือกได้ (รหัสสั้น → ชื่อ) ต้องตรงกับ BANKS ใน hk.js */
const HK_BANKS = { kbank: 'กสิกรไทย', scb: 'ไทยพาณิชย์', bbl: 'กรุงเทพ', ktb: 'กรุงไทย', bay: 'กรุงศรีอยุธยา', ttb: 'ทหารไทยธนชาต', gsb: 'ออมสิน', baac: 'ธ.ก.ส.', ghb: 'อาคารสงเคราะห์', uob: 'ยูโอบี', cimb: 'ซีไอเอ็มบี', kkp: 'เกียรตินาคินภัทร', lhb: 'แลนด์ แอนด์ เฮ้าส์', tisco: 'ทิสโก้', icbc: 'ไอซีบีซี', other: 'อื่นๆ' };
const HK_WEB = 'https://nitithon-web.github.io/maewkwak/';   // แอปเล็ก + รูปมาสคอต อยู่รีโปแมวกวัก
const HK_FOLDER = 'แมวกวัก - หารกลุ่ม';
// 🏷 หมวดของบิลในเว็บ (แอปเล็ก) → หมวดรายจ่ายส่วนของเจ้าของ · ตรงกับ SCATS ในแอป
const HK_CAT_MONEY = { food: 'อาหาร', mart: 'อาหาร', sport: 'ออกกำลังกาย', play: 'บันเทิง', karaoke: 'หนัง/คอนเสิร์ต', drink: 'เหล้า/เบียร์', ride: 'เดินทาง', trip: 'เที่ยว/ที่พัก', movie: 'หนัง/คอนเสิร์ต', sub: 'สตรีมมิ่ง/แอป', home: 'ค่าบิล', buy: 'ของใช้', gift: 'ของขวัญ' };
/** ⌨ คีย์ลัดในกลุ่ม: ต้องตรงคำทั้งข้อความ (คุยกันธรรมดาที่ขึ้นต้นเหมือนคำสั่ง = แมวเงียบ) */
const GRP_CMD = /^(แมวกวัก|น้องแมว|หาร|หารบิล|หารกัน|ค้าง|ใครค้าง|ทวง|ทวงหน่อย|จ่ายแล้ว|โอนแล้ว|กินไหนดี|สรุปกลุ่ม|วิธีใช้|เปิดหาร|ปิดหาร)$/;
function grpIsCmd_(ev, text, gid) {
  if (GRP_CMD.test(text)) return true;
  if (/^หาร\s/.test(text)) return /(^|[\s@])[\d,]*\d{2}[\d,]*(\.\d{1,2})?(\s|บ|$)/.test(text.replace(/^หาร/, ''));   // หาร 1200 ชาบู @เอ (ต้องมียอด)
  if (/^ทวงหน่อย\s/.test(text)) { const t = text.replace(/^ทวงหน่อย\s+/, ''); return grpBills_(gid).some(b => String(b.title).trim() === t); }   // ปุ่มทวงในเว็บส่ง "ทวงหน่อย <ชื่อบิล>"
  return false;
}

const GRP_HELP = [
  '👥 หารกันในกลุ่ม',
  'พิมพ์ แมวกวัก หรือ หาร (หรือแท็กบอท) แล้วกดปุ่มในการ์ด',
  '• สร้างบิลใหม่ = เราจ่ายก่อน ตั้งยอดให้ทุกคน',
  '• ยอดของฉัน = ดูว่าต้องจ่ายใคร / รอรับคืนจากใคร',
  '',
  'ทางลัดแบบพิมพ์',
  '• หาร 1200 ชาบู @เอ @บี (+ชื่อ = คนนอกกลุ่ม, +ต้น@เอ = เอจ่ายแทนต้น)',
  '• ค้าง · ทวง · จ่ายแล้ว · สรุปกลุ่ม · กินไหนดี',
  '• ส่งรูปใบเสร็จแล้วพิมพ์ หาร = แมวอ่านแล้วกรอกบิลให้ · เปิดบิลแทนคนที่จ่ายก่อนได้ (เจ้าตัวกดยืนยัน)',
  '• ชื่อ พร้อมเพย์ ลบบิล กองกลาง เวลาทวง = ตั้งในเว็บ (พิมพ์ แมวกวัก แล้วกดปุ่ม)',
].join('\n');

/* ===================== ที่เก็บ ===================== */
function grpSS_() { return ss_(); }
let TAB_MEMO = null;   // ⚡ แท็บที่เปิดแล้วในคำขอนี้ (ผูกกับไฟล์ชีตที่เปิดอยู่) ไม่ต้องหาใหม่ทุกครั้ง
function grpTab_(name, headers) {
  if (TAB_MEMO && TAB_MEMO.ss === SS_MEMO && TAB_MEMO[name]) return TAB_MEMO[name];
  const ss = grpSS_();
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.getRange(1, 1, sh.getMaxRows(), headers.length).setNumberFormat('@');
    sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  if (!TAB_MEMO || TAB_MEMO.ss !== SS_MEMO) TAB_MEMO = { ss: SS_MEMO };
  TAB_MEMO[name] = sh;
  return sh;
}
function grpSheet_() { return grpTab_(GRP_SHEET, GRP_HEADERS); }

// ⚡ อ่านแท็บ Group ครั้งเดียวต่อคำขอ (เดิมอ่านซ้ำทุกครั้งที่เรียก) · grpSave_ อัปเดตที่จำไว้ตรงแถว · คืนออบเจกต์ใหม่ทุกครั้ง
let GRP_MEMO = null;
function grpRaw_() {
  if (!GRP_MEMO) { const sh = grpSheet_(), last = sh.getLastRow(); GRP_MEMO = last < 2 ? [] : sh.getRange(2, 1, last - 1, GRP_HEADERS.length).getDisplayValues(); }
  return GRP_MEMO;
}
function grpRows_(withPools) {   // 🏦 กองกลาง (kind:'pool') + ประวัติกลุ่ม (kind:'ghist') อยู่แท็บเดียวกัน แต่ไม่ใช่บิล → กรองออก เว้นแต่ขอ (true = รวมกอง, 'all' = ทุกแถว)
  return grpRaw_().map(r => {
    if (!r[0]) return null;
    try { return grpUp_(Object.assign(JSON.parse(r[3] || '{}'), { id: r[0], gid: r[1], token: r[2] })); } catch (e) { return null; }
  }).filter(b => b && (withPools === 'all' || !b.kind || (withPools && b.kind === 'pool')));   // แถวอื่น (ghist ประวัติ, grec บิลประจำเดือน) ไม่ใช่บิล
}
/** บิลรุ่นแรก (paid true/false) → สถานะ wait/told/ok */
function grpUp_(b) {
  (b.members || []).forEach(m => {
    if (!m.st) m.st = m.paid ? 'told' : 'wait';
    if (!m.k) m.k = m.uid || 'o:' + m.name;
  });
  if (b.payer && b.payer.shareS == null) b.payer.shareS = 0;
  return b;
}
function grpBills_(gid, all) { return grpRows_().filter(b => b.gid === gid && (all || b.status === 'open')); }
function grpBill_(id) { return grpRows_().find(b => b.id === id) || grpArcRows_().find(b => b.id === id); }   // บิลเก่าที่ย้ายไปแท็บเก็บ = ยังเปิดดูได้

/* 🗄 บิลเก่า (จ่ายครบ/ยกเลิก เกิน 60 วัน) ย้ายไปแท็บ GroupArc วันละครั้ง (checkReminders) · ทุกคำขอ hk_* อ่านแค่แท็บ Group ที่เล็กลง
 * ใช้แท็บเก็บเฉพาะที่ต้องดูย้อนหลัง: เปิดบิลเก่าด้วยไอดี · สลิปซ้ำ · สรุปเดือน/ปี · ทำเนียบ · บิลเก่าถูกแก้ = ย้ายกลับแท็บหลักเอง */
const GRP_ARC = 'GroupArc', GRP_ARC_DAYS = 60;
let GRP_ARC_MEMO = null;
function grpArcSheet_() { return grpTab_(GRP_ARC, GRP_HEADERS); }
function grpArcRows_() {
  if (!GRP_ARC_MEMO) {
    let raw = [];
    try { const ss = ss_(), sh = ss.getSheetByName(GRP_ARC); if (sh && sh.getLastRow() > 1) raw = sh.getRange(2, 1, sh.getLastRow() - 1, GRP_HEADERS.length).getDisplayValues(); } catch (e) { raw = []; }
    GRP_ARC_MEMO = raw.map(r => { if (!r[0]) return null; try { return grpUp_(Object.assign(JSON.parse(r[3] || '{}'), { id: r[0], gid: r[1], token: r[2], _arc: true })); } catch (e) { return null; } }).filter(Boolean);
  }
  return GRP_ARC_MEMO;
}
const grpAllRows_ = () => grpRows_().concat(grpArcRows_());
function grpArcDel_(id) {
  const sh = grpArcSheet_(), last = sh.getLastRow(); if (last < 2) return;
  const ids = sh.getRange(2, 1, last - 1, 1).getDisplayValues().map(r => r[0]), i = ids.indexOf(id);
  if (i > -1) sh.deleteRow(i + 2);
  GRP_ARC_MEMO = null;
}
function grpArchive_(force) {
  const d = todayStr_();
  if (!force && props.getProperty('GRP_ARC_AT') === d) return 0;
  props.setProperty('GRP_ARC_AT', d);
  const cut = addDays_(d, -GRP_ARC_DAYS), sh = grpSheet_(), raw = grpRaw_(), move = [], rowsDel = [];
  raw.forEach((r, i) => {
    if (!r[0] || move.length >= 300) return;
    let b; try { b = JSON.parse(r[3] || '{}'); } catch (e) { return; }
    if (b.kind || b.poolRole || (b.status !== 'done' && b.status !== 'void')) return;
    if (String(b.date || '') >= cut || String(r[4] || '').slice(0, 10) >= cut) return;   // วันที่บิล และแก้ล่าสุด ต้องเก่ากว่า 60 วันทั้งคู่
    move.push(r); rowsDel.push(i + 2);
  });
  if (!move.length) return 0;
  const arc = grpArcSheet_();
  arc.getRange(arc.getLastRow() + 1, 1, move.length, GRP_HEADERS.length).setNumberFormat('@').setValues(move);   // เขียนแท็บเก็บก่อน แล้วค่อยลบ (พังกลางทาง = ซ้ำ ไม่หาย)
  rowsDel.sort((a, b) => b - a).forEach(n => sh.deleteRow(n));
  GRP_MEMO = null; GRP_ARC_MEMO = null;
  return move.length;
}
function grpSave_(b) {
  if (b._arc) { grpArcDel_(b.id); delete b._arc; }   // บิลเก่าถูกแก้ = ย้ายกลับแท็บหลัก (ไม่ให้มีสองแถว)
  const sh = grpSheet_();
  const doc = Object.assign({}, b); delete doc.id; delete doc.gid; delete doc.token; delete doc._arc;
  (doc.members || []).forEach(m => { delete m.paid; });
  const json = JSON.stringify(doc);
  if (json.length > 45000) throw new Error('บิลยาวเกินไป');
  let row = 0;
  const last = sh.getLastRow();
  const ids = GRP_MEMO && GRP_MEMO.length === last - 1 ? GRP_MEMO.map(r => r[0]) : last >= 2 ? sh.getRange(2, 1, last - 1, 1).getDisplayValues().map(r => r[0]) : [];
  { const i = ids.indexOf(b.id); if (i > -1) row = i + 2; }
  const vals = [b.id, b.gid, b.token, json, stamp_()];
  sh.getRange(row || last + 1, 1, 1, GRP_HEADERS.length).setNumberFormat('@').setValues([vals]);
  if (GRP_MEMO) { const k = (row || last + 1) - 2; if (k < GRP_MEMO.length) GRP_MEMO[k] = vals.map(String); else if (k === GRP_MEMO.length) GRP_MEMO.push(vals.map(String)); else GRP_MEMO = null; }
  return b;
}

/* ตั้งค่ากลุ่ม: 1 Script Property ต่อกลุ่ม `LG_<gid>` (เดิมรวมทุกกลุ่มใน LINE_GROUPS ค่าเดียว จำกัด 9 KB = เต็มที่ 3–5 กลุ่ม)
 * อ่านครั้งแรกหลังอัปเดต = ย้าย LINE_GROUPS เดิมมาเป็นรายกลุ่มให้เอง · ขนาดต่อค่านับเป็นไบต์ (ชื่อไทย 3 ไบต์/ตัว) */
const GRP_PROP_MAX = 8800;   // ไบต์ต่อกลุ่ม (เพดานจริงของ Script Property 9 KB)
let LG_MEMO = null;   // ⚡ ค่าตั้งของทุกกลุ่ม (ข้อความดิบ) อ่านครั้งเดียวต่อคำขอ · คืนออบเจกต์ใหม่ทุกครั้งเหมือนเดิม
function grpCfg_() {
  const P = LG_MEMO || props.getProperties(), c = {};
  if (!LG_MEMO && !P.LINE_GROUPS) { LG_MEMO = {}; Object.keys(P).forEach(k => { if (k.indexOf('LG_') === 0) LG_MEMO[k] = P[k]; }); }
  Object.keys(P).forEach(k => { if (k.indexOf('LG_') === 0) { try { c[k.slice(3)] = JSON.parse(P[k]); } catch (e) {} } });
  if (P.LINE_GROUPS) {   // 🔁 ย้ายของเดิมครั้งเดียว
    let old = {}; try { old = JSON.parse(P.LINE_GROUPS) || {}; } catch (e) {}
    Object.keys(old).forEach(g => { if (!c[g]) c[g] = old[g]; });
    try { grpCfgSave_(c); props.deleteProperty('LINE_GROUPS'); } catch (e) { console.error('ย้าย LINE_GROUPS: ' + e); }
  }
  Object.defineProperty(c, '__snap', { value: {}, enumerable: false });
  Object.keys(c).forEach(g => { c.__snap[g] = JSON.stringify(c[g]); });
  return c;
}
function grpBytes_(s) { return Utilities.newBlob(s).getBytes().length; }
function grpCfgSave_(c) {
  const snap = c.__snap || {};
  Object.keys(c).forEach(g => {
    const o = c[g], s = o.seen || {};
    let k = Object.keys(s); if (k.length > 40) k.slice(0, k.length - 40).forEach(x => delete s[x]);
    let json = JSON.stringify(o);
    while (grpBytes_(json) > GRP_PROP_MAX && (k = Object.keys(o.seen || {})).length) { delete o.seen[k[0]]; json = JSON.stringify(o); }   // เกิน = ลืมชื่อเก่าสุดก่อน ไม่ให้ทั้งระบบพัง
    if (grpBytes_(json) > GRP_PROP_MAX) throw new Error('ตั้งค่ากลุ่มนี้ใหญ่เกิน');
    if (snap[g] !== json) { props.setProperty('LG_' + g, json); snap[g] = json; if (LG_MEMO) LG_MEMO['LG_' + g] = json; }
  });
  Object.keys(snap).forEach(g => { if (!(g in c)) { props.deleteProperty('LG_' + g); delete snap[g]; if (LG_MEMO) delete LG_MEMO['LG_' + g]; } });
}

/* ---------- ผู้ใช้ (ชื่อเล่น, พร้อมเพย์, QR) ---------- */
function hkuSheet_() {
  const had = !!(TAB_MEMO && TAB_MEMO.ss === SS_MEMO && TAB_MEMO[HKU_SHEET]), sh = grpTab_(HKU_SHEET, HKU_HEADERS);
  if (had) return sh;   // เช็กหัวตารางครั้งเดียวต่อคำขอ
  if (sh.getLastColumn() < HKU_HEADERS.length) sh.getRange(1, 1, 1, HKU_HEADERS.length).setValues([HKU_HEADERS]).setFontWeight('bold');   // เพิ่มคอลัมน์บัญชีธนาคาร
  return sh;
}
// ⚡ อ่านแท็บ HkUsers ครั้งเดียวต่อคำขอ (เดิมอ่านใหม่ทุกครั้งที่ถามชื่อ/ช่องทางรับเงิน = 5–8 รอบต่อคำขอ) · hkUserSave_ อัปเดตที่จำไว้ · ได้ล็อก = อ่านใหม่ (memoReset_)
let HKU_MEMO = null;
function hkUsers_() {
  const out = {};
  if (!HKU_MEMO) { const sh = hkuSheet_(), last = sh.getLastRow(); HKU_MEMO = last < 2 ? [] : sh.getRange(2, 1, last - 1, HKU_HEADERS.length).getDisplayValues(); }
  HKU_MEMO.forEach((r, i) => {
    if (r[0]) out[r[0]] = { uid: r[0], name: r[1], nick: r[2], pp: r[3], qr: r[4], qrFile: r[5], bank: r[7] || '', acct: r[8] || '', acctName: r[9] || '', ttl: r[10] || '', man: r[11] || '', snd: hkSndParse_(r[12]), hide: r[13] || '', pays: r[14] || '', ai: r[15] || '', _row: i + 2 };
  });
  return out;
}
function hkUser_(uid) { return hkUsers_()[uid] || { uid: uid, name: '', nick: '', pp: '', qr: '', qrFile: '', bank: '', acct: '', acctName: '', ttl: '', man: '', snd: hkSndParse_(''), hide: '', pays: '', ai: '' }; }
/* 🧾 ชื่อบัญชีที่ใช้โอน (เจ้าของตัดสิน 11 ธ.ค. 2569):
   s = ชื่อที่เจ้าตัวใส่เอง (เปลี่ยนได้ทุก 30 วัน `at` · ห้ามซ้ำชื่อที่คนอื่นใช้) · by[gid] = ชื่อที่คนรับเงินในกลุ่มนั้นกด ✓ ยืนยันแล้ว (ยืนยันครั้งเดียว ใช้ได้ทั้งกลุ่ม · เจ้าของตัดสิน)
   ชื่อใน by ใช้ได้เฉพาะกลุ่มนั้น (กันสมคบกันในกลุ่มหนึ่งแล้วเอาไปใช้กลุ่มอื่น) */
const HK_SND_DAYS = 30, HK_SND_CHG = 3;   // เปลี่ยนชื่อที่ใส่เองได้ 3 ครั้งใน 30 วัน (เดิม 1 ครั้ง = พิมพ์ผิดแล้วติด 30 วัน · เจ้าของแจ้ง 21 ธ.ค. 2569)
function hkSndChg_(snd) { const t = todayStr_(); return (snd.chg || (snd.at ? [snd.at] : [])).filter(d => daysBetween_(d, t) < HK_SND_DAYS); }
function hkSndParse_(v) {
  let o; try { o = JSON.parse(v || '{}'); } catch (e) { o = {}; }
  if (Array.isArray(o)) o = { s: o };   // v193 เก็บเป็น array
  const arr = a => (Array.isArray(a) ? a : []).filter(x => typeof x === 'string').slice(0, 6);
  const by = {}; Object.keys(o && o.by || {}).slice(-40).forEach(k => { by[k] = arr(o.by[k]); });
  return { s: arr(o && o.s), at: String(o && o.at || ''), chg: (Array.isArray(o && o.chg) ? o.chg : []).filter(x => typeof x === 'string').slice(-HK_SND_CHG), by: by };
}
function hkSndClean_(x) { return String(x || '').replace(/[<>"'`\u0000-\u001f​-‏‪-‮]/g, '').replace(/\s+/g, ' ').trim().slice(0, 60); }
/** คนรับเงินในกลุ่ม gid ยืนยันสลิปแล้ว = ชื่อในสลิปเป็นของ uid ในกลุ่มนั้น */
function hkSndLearn_(uid, name, gid) {
  const n = hkSndClean_(name);
  if (!uid || !gid || n.length < 2) return;
  const snd = hkUser_(uid).snd || hkSndParse_(''), cur = snd.by[gid] || [];
  if (cur.some(x => hkNameHit_([x], n))) return;
  const by = Object.assign({}, snd.by); delete by[gid]; by[gid] = [n].concat(cur).slice(0, 6);   // กลุ่มล่าสุดไว้ท้าย (ตัดกลุ่มเก่าสุดเกิน 40)
  hkUserSave_(uid, { snd: Object.assign({}, snd, { by: by }) });
}
/** ชื่อเหมือนกันจริง (ไว้กันใส่ชื่อซ้ำคนอื่น): ชื่อเต็มเท่ากัน หรือชื่อต้นเท่ากันแล้วฝั่งใดฝั่งหนึ่งไม่มีนามสกุล */
function hkSameName_(a, b) {
  const ta = hkNameToks_(a), tb = hkNameToks_(b);
  if (!ta.length || !tb.length) return false;
  if (ta.join(' ') === tb.join(' ')) return true;
  return ta[0] === tb[0] && (ta.length === 1 || tb.length === 1);
}
/** ✋ คนจ่ายก่อนเลือกยืนยันสลิปเองทุกใบ (แมวยังอ่านสลิปให้ แต่ไม่ติ๊กแทน) */
function hkManual_(uid) { return !!(uid && hkUser_(uid).man); }
function hkUserSave_(uid, patch) {
  const sh = hkuSheet_(), all = hkUsers_(), cur = Object.assign({ uid: uid, name: '', nick: '', pp: '', qr: '', qrFile: '', bank: '', acct: '', acctName: '', ttl: '', man: '', snd: hkSndParse_(''), hide: '', pays: '', ai: '' }, all[uid] || {}, patch);
  const row = (all[uid] && all[uid]._row) || sh.getLastRow() + 1;
  HKU_MEMO = null;   // เขียนแล้ว = ครั้งต่อไปอ่านใหม่
  sh.getRange(row, 1, 1, HKU_HEADERS.length).setNumberFormat('@').setValues([[uid, cur.name, cur.nick, cur.pp, cur.qr, cur.qrFile, stamp_(), cur.bank, cur.acct, cur.acctName, cur.ttl, cur.man ? '1' : '', JSON.stringify(cur.snd || {}), cur.hide || '', cur.pays || '', cur.ai || '']]);
  CacheService.getScriptCache().remove('gn:' + uid);
  return cur;
}

/* ===================== ช่วยเหลือ ===================== */
const grpS_ = v => Math.round(Number(String(v == null ? '' : v).replace(/[,\s฿]/g, '')) * 100) || 0;
const grpB_ = s => fmtBaht_(s / 100);
const grpTok_ = () => (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '').slice(0, 24);
const grpResp_ = m => (m.by && m.by.uid) || m.uid || '';
const grpMask_ = id => id ? String(id).replace(/^(\d{3})\d+(\d{4})$/, '$1-xxx-$2') : '';
const grpSum_ = list => list.reduce((s, m) => s + m.amtS, 0);

/** ชื่อที่เพื่อนเห็น: ชื่อเล่นที่ตั้งไว้ > ชื่อ LINE (แคช 6 ชม.) */
function grpName_(src, uid) {
  if (!uid) return '';
  const cache = CacheService.getScriptCache(), key = 'gn:' + uid;
  const hit = cache.get(key);
  if (hit) return hit;
  let name = '';
  try { const u = hkUsers_()[uid]; if (u && u.nick) name = u.nick; } catch (e) {}
  if (!name && src) {
    const p = grpProfile_(src.groupId || src.roomId, src.groupId ? 'group' : 'room', uid);
    if (p) name = p.displayName;
  }
  if (name) cache.put(key, name, 21600);
  return name || 'เพื่อน';
}
/** โปรไฟล์ในกลุ่ม (null = ไม่ได้อยู่ในกลุ่ม) */
function grpProfile_(gid, kind, uid) {
  try {
    const res = UrlFetchApp.fetch('https://api.line.me/v2/bot/' + (kind || 'group') + '/' + gid + '/member/' + uid, { headers: { Authorization: 'Bearer ' + props.getProperty('LINE_TOKEN') }, muteHttpExceptions: true });
    if (res.getResponseCode() !== 200) return null;
    return { displayName: String(JSON.parse(res.getContentText()).displayName || '').slice(0, 40) };
  } catch (e) { return null; }
}
function grpSummary_(gid) {
  try {
    const res = UrlFetchApp.fetch('https://api.line.me/v2/bot/group/' + gid + '/summary', { headers: { Authorization: 'Bearer ' + props.getProperty('LINE_TOKEN') }, muteHttpExceptions: true });
    if (res.getResponseCode() === 200) return String(JSON.parse(res.getContentText()).groupName || '').slice(0, 50);
  } catch (e) {}
  return '';
}

function grpPP_(uid) {
  const u = hkUsers_()[uid];
  if (u && u.pp) return u.pp;
  if (uid && !(u && u.pays) && uid === props.getProperty('LINE_USER_ID')) { try { return moneyCfg_().pp || ''; } catch (e) {} }
  return '';
}
function hkPayInfo_(uid) {
  const u = hkUsers_()[uid] || {};
  let pp = u.pp || '';
  if (!pp && !u.qr && !u.qrFile && !u.acct && !u.pays && uid === props.getProperty('LINE_USER_ID')) { try { pp = moneyCfg_().pp || ''; } catch (e) {} }
  const out = { qr: u.qr || '', pp: pp, qrImg: !!u.qrFile, bank: u.acct ? { code: u.bank || 'other', name: HK_BANKS[u.bank] || 'ธนาคาร', acct: u.acct, holder: u.acctName || '' } : null };
  return hkPayHide_(out, u.hide);
}
/** 👁 ช่องทางรับเงินที่เจ้าของบัญชีเลือกไม่โชว์ (เจ้าของสั่ง 14 ธ.ค. 2569 จากเรื่องที่ผู้ใช้แจ้ง) · ซ่อนได้แต่ต้องเหลืออย่างน้อย 1 ช่องทาง */
function hkPayHide_(pay, hide) {
  const h = String(hide || '').split(','), hasQ = !!(pay.qr || pay.pp || pay.qrImg), hasB = !!pay.bank;
  if (h.indexOf('qr') > -1 && hasQ && hasB) { pay.qr = ''; pay.pp = ''; pay.qrImg = false; }
  else if (h.indexOf('bank') > -1 && hasB && hasQ) pay.bank = null;
  return pay;
}
function hkUrl_(gtok, bid, extra) {
  const id = props.getProperty('LIFF_ID');
  const q = [gtok ? 'g=' + gtok : '', bid ? 'b=' + bid : '', extra || ''].filter(Boolean).join('&');
  return (id ? 'https://liff.line.me/' + id : HK_WEB + 'hk.html') + (q ? '?' + q : '');
}
function grpEnsureTok_(gid) {
  const c = grpCfg_();
  if (!c[gid]) return '';
  if (!c[gid].tok) { c[gid].tok = grpTok_(); grpCfgSave_(c); }
  return c[gid].tok;
}

let GRP_REPLY_QR = true;
const GRP_QR = [['📋 ใครยังค้าง', 'ใครค้าง'], ['🧾 สร้างบิล', 'หาร'], ['🍜 กินไหนดี', 'กินไหนดี'], ['📊 สรุปกลุ่ม', 'สรุปกลุ่ม'], ['❔ วิธีใช้', 'วิธีใช้']];
/** ตอบกลับในกลุ่ม + ชิปลัดใต้ข้อความสุดท้าย (คนจำคำสั่งไม่ได้ก็แตะได้ · ไม่กินโควตา) */
function grpReplyMsgs_(token, msgs) {
  const ms = [].concat(msgs).filter(Boolean).slice(0, 5), last = ms[ms.length - 1];
  if (last && !last.quickReply && /^(text|flex)$/.test(last.type) && GRP_REPLY_QR) ms[ms.length - 1] = Object.assign({}, last, { quickReply: { items: GRP_QR.map(x => ({ type: 'action', action: { type: 'message', label: x[0], text: x[1] } })) } });
  line_('reply', { replyToken: token, messages: ms });
}
function grpText_(t, items) { const m = { type: 'text', text: String(t).slice(0, 4900) }; if (items && items.length) m.quickReply = { items: items.slice(0, 13) }; return m; }
/** ข้อความที่แท็กคนได้ (textV2) · parts = [string | {uid, name}] */
function grpMention_(parts) {
  let text = '', n = 0;
  const sub = {};
  parts.forEach(p => {
    if (typeof p === 'string') { text += p.replace(/[{}]/g, ''); return; }
    if (p.uid && n < 20) { const k = 'm' + (n++); sub[k] = { type: 'mention', mentionee: { type: 'user', userId: p.uid } }; text += '{' + k + '}'; }
    else text += '@' + String(p.name || 'เพื่อน').replace(/[{}]/g, '');
  });
  return n ? { type: 'textV2', text: text.slice(0, 4900), substitution: sub } : { type: 'text', text: text.slice(0, 4900) };
}

/* ===================== การ์ด ===================== */
/** 📖 คำสั่งในกลุ่ม (การ์ดแบบ Flaggy · ข้อความเดิม GRP_HELP ยังใช้เป็น altText) */
function grpHelpFlex_() {   // #22 โต๊ะพูล อุ้งเท้ากดไม้คิวเล็งลูก หาร
  return Object.assign(oaCard_({ theme: 'night', hero: '22', alt: 'คำสั่งแมวกวักในกลุ่ม', kicker: 'แทงลูกไหนดี', title: 'คำสั่งเรียงพร้อม แทงลูกไหนก็ลง', sub: 'พิมพ์ในกลุ่มนี้ได้เลย หรือกดปุ่มในการ์ด',
    body: [{ t: 'rows', r: [['หาร · แมวกวัก', 'สร้างบิล / ยอดฉัน'], ['หาร 1200 ชาบู @เอ @บี', 'หารเร็วแบบพิมพ์'], ['ค้าง', 'ใครยังไม่จ่าย'], ['ทวง', 'ทวงตอนนี้เลย'], ['จ่ายแล้ว', 'แจ้งโอน · ส่งสลิปได้'], ['กินไหนดี', 'โหวต/สุ่มร้าน'], ['สรุปกลุ่ม', 'เดือนนี้ใช้ไปเท่าไร'], ['ชื่อ · พร้อมเพย์ · ลบบิล', 'กดในเว็บ']] }],
    btns: [] }), { sender: HK_SENDER });
}
const HK_INK = '#1c1f1c', HK_MUTE = '#5f645e';
/** 🐱 แมวตอบตามเหตุการณ์ (การ์ดเล็ก): mood '' cheer flex angry sleep gold */
function grpCatMsg_(mood, title, sub) {
  return { type: 'flex', altText: cut_(title + (sub ? ' · ' + sub : ''), 380),
    contents: { type: 'bubble', size: 'kilo', body: { type: 'box', layout: 'horizontal', spacing: 'md', alignItems: 'center', paddingAll: '12px', contents: [
      { type: 'image', url: HK_WEB + (mood ? 'jod-' + mood : 'jod') + '.png?v=261', size: '56px', aspectRatio: '1:1', flex: 0 },
      { type: 'box', layout: 'vertical', contents: [
        { type: 'text', text: cut_(title, 80), weight: 'bold', size: 'sm', color: HK_INK, wrap: true },
        ...(sub ? [{ type: 'text', text: cut_(sub, 300), size: 'xs', color: HK_MUTE, wrap: true }] : [])] }] } } };
}
/** ✅ แจ้งจ่ายแล้ว / ตรวจสลิปผ่าน (#29 ตราอุ้งเท้าแมวปั๊มสลิป: หมึกน้ำเงิน แจ้งจ่ายแล้ว รอยืนยัน · หมึกแดง จ่ายแล้ว) */
function grpPaidMsg_(title, sub, okForce, okBtn) {
  const ok = okForce || /ตรวจสลิป/.test(title);
  // ✅ ปุ่ม "ได้รับเงินแล้ว" ให้คนจ่ายก่อนกดยืนยันในแชทได้เลย (v BACKEND 86 · เจ้าของสั่ง 21 ธ.ค. 2569) · data สั้น: gok|บิล|uid คนแจ้งจ่าย
  // การ์ดที่เว็บส่งเองผ่าน liff ใส่ปุ่ม postback ไม่ได้ (oaUriOnly_) → okBtn.gid = ลิงก์เปิดบิลแล้วถามยืนยันครั้งเดียว (?ok=<uid>)
  const btns = !ok && okBtn && okBtn.bid && okBtn.who ? [{ label: '✅ ได้รับเงินแล้ว', action: okBtn.gid
    ? { type: 'uri', uri: hkUrl_(grpEnsureTok_(okBtn.gid) || '', okBtn.bid, 'ok=' + okBtn.who) }
    : { type: 'postback', data: ('gok|' + okBtn.bid + '|' + okBtn.who).slice(0, 290), displayText: '✅ ได้รับเงินแล้ว' } }] : undefined;
  return oaCard_({ theme: 'pop', hero: ok ? '29-1' : '29', alt: title + (sub ? ' · ' + sub : ''), kicker: ok ? 'จ่ายแล้ว ✓' : 'แจ้งจ่ายแล้ว · รอยืนยัน', title: title, sub: sub || '', btns: btns });
}
/** ✅ คนจ่ายก่อนกด "ได้รับเงินแล้ว" บนการ์ดแจ้งจ่าย = ยืนยันแถวที่แจ้งจ่ายของคนนั้นในบิลนั้น · คนอื่นกด = บอกว่าปุ่มนี้ของใคร · ตอบกลับ (ไม่ใช้โควตา) พร้อมโพเดียมถ้าครบ */
function grpOkBtn_(ev, gid, uid, name, data) {
  const q = String(data).split('|'), b = grpBill_(q[1]);
  if (!b || b.gid !== gid) return reply_(ev.replyToken, 'ไม่พบบิลนี้แล้ว');
  if (b.payer.uid !== uid) return grpReplyMsgs_(ev.replyToken, [grpText_('🐱 ปุ่มนี้สำหรับ ' + b.payer.name + ' (คนจ่ายก่อน) กดเมื่อเช็กแล้วว่าเงินเข้าครับ')]);
  const rows = b.members.filter(m => grpResp_(m) === q[2] && m.st === 'told');
  if (!rows.length) {
    const any = b.members.filter(m => grpResp_(m) === q[2]);
    return grpReplyMsgs_(ev.replyToken, [grpText_(any.length && any.every(m => m.st === 'ok') ? '✓ ยืนยันไปแล้วครับ · ' + b.title : '🐱 ' + ((any[0] && any[0].name) || 'เพื่อน') + ' ยกเลิกการแจ้งจ่ายแล้ว หรือยังไม่ได้แจ้งจ่าย · ' + b.title)]);
  }
  PODIUM_DEFER = true; PODIUM_OUT = null;
  try {
    const r = hkOk_({ uid: uid, disp: name || b.payer.name }, b, { ks: rows.map(m => m.k), inChat: true });
    const msgs = [r.okMsg, PODIUM_OUT].filter(Boolean);
    grpReplyMsgs_(ev.replyToken, msgs.length ? msgs : [grpText_('✓ ยืนยันแล้ว · ' + b.title)]);
  } finally { PODIUM_DEFER = false; PODIUM_OUT = null; }
}
/** มาสคอตแมวกวักกล้ามใหญ่: wave = ปกติ, flex = ตอนทวง, cheer = จ่ายครบ */
function hkMascot_(size, mood) { return { type: 'image', url: HK_WEB + (mood ? 'jod-' + mood : 'jod') + '.png?v=261', size: size || '40px', aspectRatio: '1:1', flex: 0 }; }

/** การ์ดเรียกใช้ (ตอบเมื่อพิมพ์ หาร / แท็กบอท) · #23 สัญญาณไฟแมวบนฟ้า */
function hkSummonFlex_(gid, mood) {
  const tok = grpEnsureTok_(gid);
  return oaCard_({ theme: 'night', hero: '23', alt: 'หารกันในกลุ่มนี้ แตะเพื่อเปิด', kicker: 'มีคนเรียกแมว', title: 'ได้รับสัญญาณแล้ว แมวกวักมา!', sub: 'แตะเพื่อเปิด ไม่ต้องพิมพ์คำสั่ง',
    btns: [{ label: 'สร้างบิลใหม่ (ฉันจ่ายก่อน)', action: { type: 'uri', uri: hkUrl_(tok, '', 'v=new') } }, { label: 'ยอดของฉัน', action: { type: 'uri', uri: hkUrl_(tok) } },
      { label: '✋ ฉันอยู่ในกลุ่มนี้', action: { type: 'postback', data: 'gjoin', displayText: '✋ ขอเข้าร่วมหาร' } }] });
}

/** การ์ดบิล: ชื่อ + สถานะ ไม่โชว์ยอดของใคร */
function hkCardFlex_(b, label) {
  const rec = /บิลประจำ/.test(label || ''), quick = label === 'หารเร็ว';   // #25 นาฬิกากุ๊กกู · #26 แตงโมผ่าแบ่ง (หารเร็วแบบพิมพ์)
  const tok = grpEnsureTok_(b.gid) || '';
  const resp = {};
  b.members.forEach(m => {
    const k = grpResp_(m) || m.k;
    if (k === b.payer.uid) return;   // คนจ่ายก่อนจ่ายแทนเอง
    const r = resp[k] = resp[k] || { name: m.by ? m.by.name : m.name, extra: [], st: [] };
    if (m.by) r.extra.push(m.name);
    r.st.push(m.st);
  });
  const stTxt = a => a.every(s => s === 'ok') ? ['ได้รับแล้ว', '#2f6b3e'] : a.every(s => s !== 'wait') ? ['จ่ายแล้ว', '#2f6b3e'] : ['ยังไม่จ่าย', '#8a4b1f'];
  const rows = Object.keys(resp).slice(0, 25).map(k => {
    const r = resp[k], s = stTxt(r.st);
    return { type: 'box', layout: 'horizontal', contents: [
      { type: 'text', text: r.name + (r.extra.length ? ' + ' + r.extra.join(', ') : ''), size: 'sm', color: HK_INK, flex: 5, wrap: true },
      { type: 'text', text: s[0], size: 'xs', color: s[1], align: 'end', flex: 3 }] };
  });
  // #24 โพยแปะโต๊ะ · ไม่โชว์ยอดของใคร (ยอดรวมโชว์เฉพาะบิลที่ไม่ได้ซ่อนยอด)
  // 💬 การ์ดในแชทแก้ทีหลังไม่ได้ (LINE ไม่ให้แก้ข้อความที่ส่งแล้ว) → ไม่เขียน "ยังไม่จ่าย" ที่จะค้างผิด · ยังไม่จ่าย = โชว์ยอด (หรือ "รอจ่าย" ถ้าซ่อนยอด) จ่ายแล้วค่อยโชว์สถานะ + บอกเวลาที่ส่ง (เจ้าของถาม 11 ธ.ค. 2569)
  b.members.forEach(m => { const k = grpResp_(m) || m.k; if (resp[k]) resp[k].amtS = (resp[k].amtS || 0) + (m.amtS || 0); });
  const ppl = Object.keys(resp).slice(0, 12).map(k => { const r = resp[k], st = r.st; return [r.name + (r.extra.length ? ' + ' + r.extra.join(', ') : ''), st.every(x => x === 'ok') ? 'ได้รับแล้ว ✓' : st.every(x => x !== 'wait') ? 'แจ้งจ่ายแล้ว' : (b.hideOthers ? 'รอจ่าย' : grpB_(r.amtS || 0)), st.every(x => x !== 'wait') ? 'in' : 'warn']; });
  const anyPaid = Object.keys(resp).some(k => resp[k].st.some(x => x !== 'wait'));
  const more = Object.keys(resp).length - ppl.length;
  const extra = [b.parts ? cut_(b.parts.map(pt => pt.name).join(' + '), 120) : '', b.fx ? '💱 ' + b.fx.code + ' ' + (b.fx.origS / 100).toLocaleString('en-US') + ' · 1 ' + b.fx.code + ' = ' + b.fx.rate + ' บาท' : ''].filter(Boolean).join('\n');
  return oaCard_({ theme: rec ? 'shop' : quick ? 'peach' : 'paper', hero: rec ? '25' : quick ? '26' : grpBillHero_(b), alt: (label || 'บิล') + ': ' + cut_(b.title, 40) + ' · ' + b.payer.name + ' จ่ายก่อน', kicker: rec ? 'กุ๊กกู! ถึงรอบ' : quick ? 'แบ่งเสร็จใน 1 วิ' : label || 'บิล',
    title: (b.title || 'หารกัน') + (b.hideOthers ? '' : ' ' + grpB_(b.totalS)), sub: b.payer.name + ' จ่ายก่อน · ' + 'หาร ' + (b.members.length + (b.payerIn !== false && b.payer.shareS ? 1 : 0)) + ' คน · ' + (b.hideOthers ? 'ยอดของแต่ละคนดูได้เฉพาะตัวเอง' : 'แตะดูยอดของฉัน'),
    body: [...(extra ? [{ t: 'note', x: extra }] : []), ppl.length ? { t: 'people', r: ppl } : { t: 'note', x: 'ไม่มีใครต้องจ่าย' }, ...(more > 0 ? [{ t: 'note', x: 'และอีก ' + more + ' คน' }] : []), ...(ppl.length ? [{ t: 'note', x: (anyPaid ? 'สถานะ ณ ' + Utilities.formatDate(new Date(), TZ, 'HH:mm') + ' น. · ' : '') + 'ใครจ่ายแล้วล่าสุด กด "ดูยอดและสแกนจ่าย"' }] : [])],
    btns: [{ label: 'ดูยอดและสแกนจ่าย', action: { type: 'uri', uri: hkUrl_(tok, b.id) } }, { label: '✅ ฉันจ่ายแล้ว', action: { type: 'postback', data: 'gpaid', displayText: '✅ ฉันจ่ายแล้ว' } }] });
}

/** ภาพหัวการ์ดเปิดบิล #24 ตามชนิดบิล: คำในชื่อบิลก่อน → หมวด → สลับ 24 / 24-1 ตามเลขบิล (บิลเดิมได้ภาพเดิมเสมอ · เปลี่ยนแค่ภาพ ไม่ใช้โควตาเพิ่ม) */
const BILL_HERO = [
  /* 24-99..110 เฉพาะเจาะจงที่สุด จึงดูก่อน */
  ['24-99', /^(?!.*(ค่ารถ|ที่พัก|ทริป|รถตู้|ทางด่วน)).*(น้ำมัน(?!พืช|หอย|มวย|นวด|เครื่อง|เบรก|เกียร์|มะกอก|มะพร้าว|งา|ทอด|หมู|ปลา|พริก|หอม)|แก๊สโซฮอล|เบนซิน)/i],
  ['24-100', /แท็กซี่|แท๊กซี่|แทกซี่|taxi|ค่ามิเตอร์รถ/i],
  ['24-101', /ทำเล็บ|ต่อเล็บ|ทาเล็บ|เพ้นท์เล็บ|เล็บเจล|ร้านเล็บ|manicure|pedicure/i],
  ['24-102', /(?<!ชุด|กางเกง|แว่น)ว่ายน้ำ|swimming/i],
  ['24-103', /ต่อยมวย|มวยไทย|(ค่าย|เรียน|ซ้อม|นวม|ค่า)มวย|boxing/i],
  ['24-104', /ธนู|archery/i],
  ['24-105', /แลก(เงิน|ตังค์นอก|สกุลเงิน)|เงินตราต่างประเทศ|currency exchange/i],
  ['24-106', /(ห้อง|เช่าที่|สถานที่)ประชุม|ห้องสัมมนา|โคเวิร์ก|co-?working|meeting room/i],
  ['24-107', /ปีนผา|หน้าผาจำลอง|climbing|boulder/i],
  ['24-108', /(ตัด|ซ่อม|ค่า|ร้าน|กรอบ|เลนส์)แว่น|แว่น(ตา|กันแดด|สายตา)|คอนแทคเลนส์|วัดสายตา/i],
  ['24-109', /ขนมไทย|ทองหยิบ|ทองหยอด|ฝอยทอง|ลอดช่อง|บัวลอย|ขนมชั้น|ขนมครก|ขนมเบื้อง|ขนมตาล/i],
  ['24-110', /พิมพ์(ป้าย|สติ[กค]เกอร์|โปสเตอร์|เสื้อ|นามบัตร|โบรชัวร์|งาน)|สติ[กค]เกอร์(?!ไลน์)|นามบัตร|โปสเตอร์|ไวนิล|ทำป้าย/i],
  /* 24-79..98 เฉพาะเจาะจงกว่า จึงดูก่อน */
  ['24-92', /พายเรือ|คายัค|kayak|ซับบอร์ด|sup board|เช่าเรือ|ล่องแก่ง/i],
  ['24-91', /โกคาร์|go ?kart|รถบัมพ์/i],
  ['24-90', /escape ?room|ห้องปริศนา|เกมไขปริศนา|บ้านผีสิง|เลเซอร์แท็ก/i],
  ['24-93', /เวิร์กชอป|เวิร์คช็อป|เวิร์กช็อป|เวิร์คชอป|workshop|ปั้นดิน|เซรามิก|เพ้นท์(?!เล็บ|บอล)|ร้อยลูกปัด/i],
  ['24-85', /ตกปลา|บ่อปลา|ตกกุ้ง|ตกหมึก|เหยื่อปลอม/i],
  ['24-84', /สเก็ต|สเกต|skate|เซิร์ฟ(?!เวอร์)|\bsurf\b/i],
  ['24-83', /วอลเลย์|วอลเล่ย์|volleyball|ตะกร้อ/i],
  ['24-82', /ปิงปอง|เทเบิลเทนนิส|table tennis/i],
  ['24-81', /จักรยาน(?!ยนต์)|ปั่นจัก|bicycle|bike(?!r)/i],
  ['24-80', /มาราธอน|marathon|(ค่า|สมัคร|งาน)วิ่ง|เทรล|fun ?run|trail run/i],
  ['24-79', /สัตว์เลี้ยง|สัตวแพทย์|หาหมอ(หมา|แมว)|(อาหาร|ทราย|ขนม|ของ|อาบน้ำ|ตัดขน|วัคซีน|ฝาก|โรงแรม)(หมา|แมว|สุนัข|ปลาทอง|กระต่าย)|หมาแมว|ตู้ปลา/i],
  ['24-89', /ตรุษจีน|ไหว้เจ้า|อั่งเปา|สารทจีน|ขนมเข่ง|ไหว้พระจันทร์/i],
  ['24-88', /ฮาโลวีน|ฮัลโลวีน|halloween/i],
  ['24-87', /ลอยกระทง|(^|ค่า|ซื้อ)กระทง(?!ทอง)/i],
  ['24-86', /สงกรานต์|songkran|เล่นน้ำสาด|ปืนฉีดน้ำ/i],
  ['24-97', /กุ้งเผา|ปูเผา|ปลาเผา|หอยเผา|กุ้งถัง|ปูถัง|ซีฟู้ด|ซีฟู๊ด|อาหารทะเล|seafood|หมึกย่าง|หอยนางรม/i],
  ['24-98', /(?<!โจร)สลัด|salad|อาหารคลีน|อาหารสุขภาพ|โพเก้|poke bowl/i],
  ['24-95', /(ค่า|เติมเงิน)(โทรศัพท์|มือถือ)(?!พัง|เสีย|เครื่อง)|ค่าโทร|ซิม(การ์ด|เน็ต|ท่องเที่ยว)|\bsim\b|esim|แพ็กเกจเน็ต|เน็ตมือถือ/i],
  ['24-94', /เครื่องสำอาง|สกินแคร์|skincare|(?<!ค)ลิป(?!ดา|ต้น|ตัน)|น้ำหอม|ครีมกันแดด|เซโฟรา|sephora|แต่งหน้า/i],
  ['24-96', /ประกัน(?!สังคมสงเคราะห์)|ค่าปรับ|ภาษีรถ|พ\.?ร\.?บ|ค่าธรรมเนียม|ต่อทะเบียน|หนังสือเดินทาง|พาสปอร์ต|passport|ทำบัตร/i],
  ['24-54', /งานศพ|งานบวช|พวงหรีด|ฌาปนกิจ|ทำบุญ|ผ้าป่า|กฐิน|ถวาย|สังฆทาน|บริจาค|ใส่บาตร/], ['24-49', /งานแต่ง|แต่งงาน|ใส่ซอง|ค่าซอง|ช่วยงานแต่ง|งานหมั้น|wedding/i],
  ['24-41', /ของขวัญ\s?(ปีใหม่|คริสต์มาส)|จับ\s?(ฉลาก|สลาก|ของขวัญ)/],
  ['24-17', /วันเกิด|ของขวัญ|birthday/i], ['24-19', /คอนเสิร์ต|บัตรคอน|ค่าคอน(?!โด|เทนเนอร์)|concert/i], ['24-18', /netflix|เน็ตฟลิกซ์|youtube|ยูทูป|spotify|disney|viu|hbo|สตรีมมิ่ง|ค่าแอป|chatgpt|icloud|google one/i],
  ['24-65', /เทนนิส(?!โต๊ะ)|(?<!table\s?)tennis/i], ['24-66', /(^|ค่า|ตี|เล่น|สนาม|ลูก|คอร์[ตท])\s?บาส(?!มาติ)|บาสเกต|บาสฯ|basketball/i], ['24-61', /ค่ากอล์ฟ|ตีกอล์ฟ|ไดร์ฟกอล์ฟ|สนามกอล์ฟ|กรีนฟี|^กอล์ฟ$|golf/i], ['24-56', /สนุ๊?กเกอร์|บิลเลียด|พูล(?!\s?วิล)|snooker|billiard/i],
  ['24-26', /โบว์\s?ลิ่?ง|bowling/i], ['24-27', /บอร์ด\s?เกม|board\s?game/i], ['24-9', /พิกเกิล|pickle/i], ['24-8', /แบด|badminton|ขนไก่/i], ['24-10', /ฟุตบอล|ฟุตซอล|futsal|football|soccer|หญ้าเทียม|เตะบอล|ค่าสนาม(?!บิน)/i],
  ['24-3', /ส้มตำ|ตำ(ไทย|ปู|ลาว|แตง|ซั่ว|ถาด|ป่า|ข้าวโพด)|ลาบ|น้ำตกหมู|อีสาน|ไก่ย่าง|คอหมูย่าง/], ['24-5', /ชาบู|สุกี้|หม้อไฟ|หมาล่า|หม่าล่า|จิ้มจุ่ม|shabu|suki(?!y)|^mk$|\bmk\b|เอ็มเค/i], ['24-4', /หมู\s?กร?ะทะ|ปิ้ง\s?ย่าง|เนื้อย่าง|ยากินิคุ|bbq|yakiniku|บาร์บีกอน|บาร์บีก้อน/i],
  ['24-2', /ก๋วยเตี๋ยว|ก๊วยเตี๋ยว|เตี๋ยว|ก๋วยจั๊บ|เย็นตาโฟ|บะหมี่|ราเมน|ราเม็ง|ramen|เส้นเล็ก|เส้นใหญ่/i], ['24-7', /ชานม|ไข่มุก|ชาไข่มุก|boba|bubble\s?tea|มัทฉะ|matcha|น้ำปั่น|สมูทตี้/i], ['24-6', /กาแฟ|คาเฟ่|cafe|café|coffee|เค้ก|เบเกอรี่|ขนมหวาน|บิงซู|โดนัท|เครป|วาฟเฟิล/i],
  ['24-29', /(?<!น้ำยา|ผง|เครื่อง)ซักผ้า|หยอดเหรียญ|ซักรีด|ซักอบ|อบผ้า|ร้านซัก|ค่าซัก|laundry|otteri/i],
  ['24-30', /ล้างแอร์|ซ่อมแอร์|ช่างแอร์|น้ำยาแอร์|ติดแอร์|ค่าแอร์(?!พอร์ต|เอเชีย)/i], ['24-31', /ซ่อม\s?(มือถือ|โทรศัพท์|คอม|จอ|ไอโฟน|ไอแพด|โน้ตบุ๊[คก]|iphone|ipad)|เปลี่ยนจอ|เปลี่ยนแบต(มือถือ|โทรศัพท์|ไอโฟน)|ฟิล์ม(มือถือ|กันรอย|กระจก)|เคสมือถือ/i],
  ['24-21', /ทำฟัน|หมอฟัน|ทันตแพทย์|ทันตกรรม|ขูดหินปูน|จัดฟัน|อุดฟัน|ถอนฟัน|ผ่าฟันคุด|รากฟัน|ฟอกฟัน|ค่าฟัน|dental|dentist/i], ['24-22', /ทำผม|ตัดผม|ทำสีผม|ย้อมผม|ดัดผม|ยืดผม|สระผม|ไดร์ผม|ร้านผม|ซาลอน|salon|barber|บาร์เบอร์|haircut|ต่อขนตา/i],
  ['24-23', /ซ่อมรถ|ซ่อมมอ|อู่(?=ซ่อม|รถ|\s|$)|เปลี่ยนยาง|ปะยาง|น้ำมันเครื่อง|เช็[คก]ระยะ|ผ้าเบรก|แบตรถ|แบตเตอรี่รถ|ล้างรถ/i], ['24-24', /ร้านยา|ร้านขายยา|ค่ายา(?!ง)|ซื้อยา(?!ง|สีฟัน|สระผม)|เภสัช|pharmacy|วิตามิน/i],
  ['24-25', /ฟิตเนส|ฟิตเนต|fitness|ยิม(?!ส์|เงิน)|\bgym\b|เทรนเนอร์|trainer|โยคะ|yoga|พิลาทิส|pilates|มวยไทย|ต่อยมวย/i],
  ['24-32', /^(?!.*(ค่ารถ|น้ำมัน|รถตู้|ทริป|บุฟเฟ|อาหาร|ข้าว)).*(ที่พัก|ห้องพัก|บ้านพัก|โรงแรม|รีสอร์[ทต]|โฮสเทล|โฮมสเตย์|พูล\s?วิล|hotel|hostel|resort|airbnb|agoda)/i], ['24-33', /เต็นท์(?!รถ)|เต้นท์(?!รถ)|เต๊นท์(?!รถ)|แคมป์|camping/i],
  ['24-34', /ดำน้ำ|สน[็๊]?อ[็๊]?กเกิ[ลิ้]|snorkel|scuba|ปะการัง/i], ['24-35', /เดินป่า|เดินเขา|ปีนเขา|ขึ้นเขา|ขึ้นดอย|ลูกหาบ|อุทยาน|trekking|hiking/i],
  ['24-37', /สวนน้ำ|(?<!ชุด|กางเกง)ว่ายน้ำ|water\s?park/i], ['24-50', /เติมเกม|ค่าเกม|ร้านเกม|เล่นเกม|\bsteam\b|playstation|nintendo|\bps5\b|\brov\b|roblox|valorant|gift\s?card|^(ค่า)?เกม(ส์|ส)?$/i], ['24-51', /นวด|สปา(?!เก|ย|เกต)|\bspa\b|massage|ทำเล็บ|ต่อเล็บ|ออนเซ็น|ซาวน่า/i], ['24-52', /หาหมอ|ค่าหมอ|โรงพยาบาล|คลินิก|ตรวจสุขภาพ|ฉีดวัคซีน|hospital|clinic|^(ค่า|หา|ไปหา)?หมอ$/i],
  ['24-53', /ค่าติว|ติวหนังสือ|เรียนพิเศษ|กวดวิชา|ค่าเรียน|คอร์สเรียน|ค่าเทอม|ค่าชีท|ถ่ายเอกสาร|เข้าเล่ม|ปริ้?นท์?(งาน|เอกสาร|รายงาน)|tutor|ปริ้น(?!เซส)|ปริ๊น(?!เซส)|รายงานกลุ่ม|ทำโปรเจ/i], ['24-36', /งานวัด|สวนสนุก|ชิงช้าสวรรค์|งานกาชาด|ดรีมเวิลด์/], ['24-38', /(?<!ตลาด|ตลาดนัด)รถไฟ(?!ฟ้า|ใต้ดิน)|ตู้นอน/],
  ['24-39', /ย้าย(บ้าน|หอ|ห้อง|ของ|คอนโด)|ขนย้าย|ขนของ/], ['24-40', /^(?!.*(งานศพ|พวงหรีด)).*(ดอกไม้(?!ไฟ|จันทน์)|ช่อดอก)|วาเลนไทน์|valentine/i], ['24-42', /ไอติม|ไอศ?[กค]รีม|เจลาโต|สเวนเซ่น|swensen|ice\s?cream|gelato/i],
  ['24-43', /ตั๋วเครื่องบิน|ค่าเครื่องบิน|แอร์เอเชีย|air\s?asia|นกแอร์|การบินไทย|ไลอ้อน\s?แอร์|เวีย[ตด]เจ็[ทต]|โหลดกระเป๋า|เที่ยว(ญี่ปุ่น|เกาหลี|ไต้หวัน|ฮ่องกง|เวียดนาม|สิงคโปร์|ยุโรป|จีน)|ค่าวีซ่า/i], ['24-45', /เรียนเต้น|คลาสเต้น|ครูเต้น|ซ้อมเต้น|สตูดิโอเต้น|ซุมบ้า|zumba/i], ['24-58', /ห้องซ้อม|ซ้อมดนตรี|ซ้อมวง|เครื่องดนตรี/], ['24-57', /ถ่ายรูป|ถ่ายภาพ|สตูดิโอ|โฟโต้|photo(?!shop)|พรีเวดดิ้ง|ล้างรูป|อัดรูป/i], ['24-55', /สวนสัตว์|อควาเรียม|อะควาเรียม|ซาฟารี|aquarium|\bzoo\b|บัตรเข้า|ค่าเข้าชม/i], ['24-64', /พิพิธภัณฑ์|นิทรรศการ|แกลเลอรี|หอศิลป์|museum|exhibition/i],
  ['24-59', /ทำความสะอาด|แม่บ้าน|กำจัดปลวก|big\s?cleaning/i], ['24-60', /เฟอร์นิเจอร์|โซฟา|อิเกีย|\bikea\b|ที่นอน|ตู้เย็น|ทีวี|เครื่องซักผ้า|พัดลม|ของแต่งบ้าน/i], ['24-63', /ของฝาก|ของที่ระลึก|souvenir/i], ['24-62', /หนังสือ(?!เดินทาง|รับรอง)|นิยาย|มังงะ|เครื่องเขียน/],
  ['24-44', /เช่าชุด|ค่าชุด|ชุดว่ายน้ำ|(?<!ซัก|รีด)เสื้อ(?!กันฝน|สูบ)|กางเกง|กระโปรง|ยูนิโคล่|uniqlo|รองเท้า(?!แตะโรงแรม)/i],
  ['24-11', /เหล้า|เบียร์|คาราโอเกะ|karaoke|ผับ|บาร์(?!บี)/i], ['24-13', /หนัง(?!หมู|ไก่|ปลา|สือ)|ค่าตั๋ว|ตั๋ว(?!เครื่องบิน|รถ|เรือ)|movie/i],
  ['24-12', /ค่ารถ|เช่ารถ|จอดรถ|วินมอ|ค่าวิน(?!เทจ)|\bbts\b|\bmrt\b|รถไฟฟ้า|เช่าเรือ|ค่าเรือ|น้ำมัน(?!พืช|หอย)|แท็กซี่|taxi|grab\s?car|ทางด่วน|ที่พัก|(?<!บุฟเฟต์\s?)โรงแรม|hotel|ทริป|trip|ตั๋ว(เครื่องบิน|รถ|เรือ)|รถตู้|\bbolt\b|โบลท์/i],
  ['24-15', /ค่าห้อง(?!ซ้อม)|ค่าเช่า(?!ชุด|รถ|เรือ)|ค่าหอ|ค่าน้ำ(?!มัน|แข็ง|จิ้ม|ดื่ม|เปล่า|ชา|ปั่น|\/|ใจ|หนัก|ตาล|เต้า|ปลา|หอม)|ค่าไฟ(?!แช็ก|แช็ค|ฉาย)|ค่าเน็ต|เน็ตบ้าน|ค่าส่วนกลาง/i], ['24-14', /เซเว่น|7-?11|โลตัส|บิ๊กซี|แม็คโคร|makro|ของเข้าบ้าน|ซูเปอร์|ของใช้|\btops\b|ท็อปส์/i],
  ['24-28', /ซูชิ|sushi|โอมากาเสะ|omakase|ซาชิมิ|sashimi|ข้าวปั้น|อาหารญี่ปุ่น/i], ['24-4', /อาหารเกาหลี|บาร์?บี(คิว|ก้อน)/],
  ['24-20', /ซูชิ|sushi|พิซซ่า|pizza|ไก่ทอด|kfc|บุฟเฟ่?ต์|buffet|ซีฟู้ด|seafood|ทะเลเผา|อาหารทะเล|เลี้ยงรุ่น|เลี้ยงส่ง|เลี้ยงข้าว|เบอร์เกอร์|burger|โอมากาเสะ|ไก่เกาหลี|แมคโดนัล|mcdonald|งานเลี้ยงบริษัท/i], ['24-16', /grab(?!\s?car)|แกร็บ|ไลน์แมน|line\s?man|เดลิเวอร|delivery|ค่าส่ง|ข้าวกล่อง|food\s?panda|ฟู้ดแพนด้า|shopee\s?food|robinhood|สั่งข้าว/i],
  ['24-41', /ปีใหม่|เคาน์?ต์?\s?ดาวน์|คริสต์มาส|countdown/i],
  ['24-48', /พัสดุ|shopee|ช้อปปี้|lazada|ลาซาด้า|tiktok|ของออนไลน์|สั่งของ|ช้อปออนไลน์|ชอปออนไลน์|temu/i], ['24-47', /กับข้าว|ตลาดสด|ตลาด(?!หุ้น|หลักทรัพย์)|ผลไม้|ทุเรียน|มะม่วง|แตงโม|ผักสด|ค่าผัก|ของสด/],
  ['24-46', /ข้าว(?!โพด|หลาม|เกรียบ|สาร|ของ)|ตามสั่ง|กะเพรา|กระเพรา|โจ๊ก|ผัดไทย|โรงอาหาร|อาหาร(?!เสริม|แมว|หมา|สัตว์)|มื้อ(เช้า|เที่ยง|เย็น|ค่ำ|ดึก)|ค่ากิน|ติ่มซำ|ขนมจีน|หมูปิ้ง|ยำ|สเต๊ก|สเต็ก|ไข่เจียว/i], ['24-6', /ขนม|โรตี|ของหวาน/i]
];
const BILL_HERO_CAT = { food: '24-46', sport: '24-8', drink: '24-11', karaoke: '24-11', ride: '24-12', trip: '24-12', movie: '24-13', play: '24-13', mart: '24-14', buy: '24-48', gift: '24-17', home: '24-15', sub: '24-18' };
/** ภาพแบบที่สอง (โต๊ะเพื่อน) ของการ์ดที่ใช้บ่อย: บิลเดิมได้ภาพเดิมเสมอ บิลใหม่สลับแบบ */
const BILL_VAR = { '24-46': ['24-67'], '24-5': ['24-68'], '24-4': ['24-69'], '24-6': ['24-70'], '24-2': ['24-71'], '24-3': ['24-72'], '24-11': ['24-73'], '24-12': ['24-74'], '24-20': ['24-75'], '24-8': ['24-76'], '24-10': ['24-77'], '24-7': ['24-78'], '24-9': ['24-111'], '24-13': ['24-112'], '24-14': ['24-113'], '24-15': ['24-114'], '24-16': ['24-115'], '24-22': ['24-116'], '24-25': ['24-117'], '24-26': ['24-118'], '24-27': ['24-119'], '24-28': ['24-120'], '24-32': ['24-121'], '24-33': ['24-122'], '24-35': ['24-123'], '24-36': ['24-124'], '24-37': ['24-125'], '24-38': ['24-126'], '24-41': ['24-127'], '24-42': ['24-128'], '24-43': ['24-129'], '24-44': ['24-130'], '24-45': ['24-131'], '24-47': ['24-132'], '24-50': ['24-133'], '24-56': ['24-134'], '24-58': ['24-135'], '24-61': ['24-136'], '24-62': ['24-137'], '24-64': ['24-138'], '24-65': ['24-139'], '24-66': ['24-140'], '24-80': ['24-141'], '24-81': ['24-142'], '24-82': ['24-143'], '24-83': ['24-144'], '24-97': ['24-145'] };
function grpBillHero_(b) {
  const k = grpBillKey_(b), v = BILL_VAR[k]; if (!v) return k;
  let n = 7; String(b.id || '').split('').forEach(c => { n = (n * 33 + c.charCodeAt(0)) % 99991; });
  return [k].concat(v)[n % (v.length + 1)];
}
const grpHeroOf_ = s => { const h = BILL_HERO.find(x => x[1].test(s)); return h ? h[0] : ''; };
/** บิลหลายรายการ: รวมยอดตามเรื่อง ยอดมากสุดได้ภาพ (รายการที่เดาไม่ออก เช่น "ลูก" นับรวมกับรายการก่อนหน้า) · บิลเดียวที่พิมพ์หลายอย่างในชื่อ: ไม่รู้ยอดแยก = เอาอย่างแรกที่พิมพ์ */
function grpBillKey_(b) {
  if (b.parts && b.parts.length > 1) {
    const sum = {}, wait = []; let last = '';
    b.parts.forEach(pt => { const k = grpHeroOf_(String(pt.name || '')) || (last && !pt.cat ? last : BILL_HERO_CAT[pt.cat] || last); if (!k) { wait.push(pt.totalS || 0); return; } last = k; sum[k] = (sum[k] || 0) + (pt.totalS || 0); });
    const K = Object.keys(sum); if (K.length) { sum[K[0]] += wait.reduce((x, y) => x + y, 0); return K.reduce((x, y) => sum[y] > sum[x] ? y : x); }
  }
  const s = String(b.title || ''), seg = s.split(/\s*[+,&]\s*|\s+แล้ว(?:ก็)?|\s+และ/).map(x => x.trim()).filter(Boolean);
  const hit = (seg.length > 1 && seg.map(grpHeroOf_).find(Boolean)) || grpHeroOf_(s);
  if (hit) return hit;
  if (BILL_HERO_CAT[b.cat]) return BILL_HERO_CAT[b.cat];
  let n = 0; String(b.id || '').split('').forEach(c => { n = (n * 31 + c.charCodeAt(0)) % 9973; });
  return n % 2 ? '24-1' : '24';
}

/* ===================== webhook ในกลุ่ม ===================== */
const HK_SENDER = { name: 'แมวกวัก', iconUrl: HK_WEB + 'jod.png?v=261' };
/** #20 ทักกลุ่มใหม่ (ทุกคนยกมือ ✋) */
function grpJoinFlex_() {
  return oaCard_({ theme: 'peach', hero: '20', alt: 'สวัสดีทุกคน แมวกวักมาแล้ว ช่วยหารบิลในกลุ่มนี้', kicker: 'สวัสดีทุกคน', title: 'สวัสดีทุกคน แมวกวักมาแล้ว 🐱', sub: 'ช่วยหารบิลในกลุ่มนี้ ไม่ต้องโหลดแอป',
    body: [{ t: 'list', r: ['ใครก็ได้พิมพ์ "เปิดหาร"', 'ทุกคนแตะ "✋ ฉันอยู่ในกลุ่มนี้" 1 ครั้ง', 'พิมพ์ "หาร" แล้วสร้างบิล', 'ใครยังไม่จ่าย แมวทวงให้เอง'] }],
    btns: [{ label: '✋ ฉันอยู่ในกลุ่มนี้', action: { type: 'postback', data: 'gjoin', displayText: '✋ ขอเข้าร่วมหาร' } }, { label: 'วิธีใช้', action: { type: 'message', text: 'วิธีใช้' } }] });
}
/** #21 เปิดหาร (0) / ปิดหาร (1) / ยังไม่เปิด (2) · สวิตช์ไฟในห้อง (วาดใหม่ 25 ธ.ค. 2569) */
function grpOnFlex_(gid, st, admin) {
  const join = { label: '✋ ฉันอยู่ในกลุ่มนี้', action: { type: 'postback', data: 'gjoin', displayText: '✋ ขอเข้าร่วมหาร' } };
  if (st === 1) return oaCard_({ theme: 'night', hero: '21-1', alt: 'ปิดหารในกลุ่มนี้แล้ว', kicker: 'ปิดหารแล้ว', title: 'ปิดหารในกลุ่มนี้แล้ว 💤', sub: 'บิลเดิมยังเก็บไว้ครบ อยากกลับมาใช้ พิมพ์ "เปิดหาร" ได้ทุกเมื่อ',
    btns: [{ label: 'เปิดหารอีกครั้ง', action: { type: 'message', text: 'เปิดหาร' } }] });
  if (st === 2) return oaCard_({ theme: 'shop', hero: '21-2', alt: 'แมวกวักยังไม่ได้เปิดในกลุ่มนี้', kicker: 'ยังไม่ได้เปิดหาร', title: 'แมวกวักยังไม่ได้เปิดในกลุ่มนี้', sub: 'ใครก็ได้พิมพ์ "เปิดหาร" คนแรกที่เปิดเป็นแอดมินกลุ่ม',
    btns: [{ label: 'เปิดหาร', action: { type: 'message', text: 'เปิดหาร' } }] });
  const tok = grpEnsureTok_(gid);
  return oaCard_({ theme: 'mint', hero: '21', alt: 'เปิดหารในกลุ่มนี้แล้ว', kicker: 'เปิดหารแล้ว', title: '✅ เปิดหารในกลุ่มนี้แล้ว',
    sub: (admin ? admin + ' เป็นแอดมินกลุ่ม · ' : '') + 'ทุกคนแตะ "✋ ฉันอยู่ในกลุ่มนี้" ชื่อจะขึ้นตอนหาร · ส่งรูปสลิปในกลุ่มได้ แมวตรวจแล้วติ๊กให้เอง',
    body: [{ t: 'chips', r: ['หาร', 'ค้าง', 'ทวง', 'สรุปกลุ่ม'].map(t => ({ label: t, action: { type: 'message', text: t } })) }],
    btns: [join, { label: 'สร้างบิลใหม่', action: { type: 'uri', uri: hkUrl_(tok, '', 'v=new') } }] });
}

/** 🔓 แอดมินกลุ่ม = คนที่พิมพ์ เปิดหาร คนแรก (หรือเจ้าของบอท) */
function grpAdmin_(g, uid, owner) { return !!uid && (uid === owner || (g && g.admin === uid)); }
function grpHandle_(ev) {
  const src = ev.source || {}, gid = src.groupId || src.roomId, uid = src.userId || '';
  if (!gid) return;
  LINE_SENDER = HK_SENDER;   // ทุกข้อความที่ตอบในกลุ่ม = ชื่อและรูปแมวกวัก
  const owner = props.getProperty('LINE_USER_ID');
  const cfg = grpCfg_(), g = cfg[gid];

  if (ev.type === 'join') {   // 👋 #20 ทุกคนยกมือ ✋ ฉันอยู่ในกลุ่มนี้
    line_('reply', { replyToken: ev.replyToken, messages: [grpJoinFlex_()] });
    return;
  }
  if (ev.type === 'leave') { if (g) { delete cfg[gid]; grpCfgSave_(cfg); } return; }

  if (ev.type === 'memberJoined' && g && g.on) {   // คนเข้ากลุ่มใหม่ = ชื่อขึ้นให้เลือกตอนหาร
    const add = {};
    ((ev.joined || {}).members || []).forEach(m => { if (m.userId) add[m.userId] = grpName_(src, m.userId); });
    try { grpLocked_(null, () => grpLearn_(gid, add)); } catch (e) {}
    return;
  }
  if (ev.type === 'postback' && String(ev.postback && ev.postback.data) === 'gjoin') {   // ✋ ฉันอยู่ในกลุ่มนี้ (ไม่ตอบ ข้อความที่แตะขึ้นในกลุ่มเองแล้ว)
    if (!g || !g.on || !uid) return;
    const nm = grpName_(src, uid);
    try { grpLocked_(null, () => grpLearn_(gid, { [uid]: nm })); } catch (e) {}
    return;
  }
  if (ev.type === 'message' && ev.message && ev.message.type === 'image') {   // 🧾 สลิปในกลุ่ม: อ่านเฉพาะรูปของคนที่ยังค้างในกลุ่มนี้
    if (g && g.on && uid) { try { grpSlipImage_(ev, gid, uid, src); } catch (e) { console.warn('grpSlip: ' + e); } }
    return;
  }
  if (ev.type === 'postback' && /^gai\|/.test(String(ev.postback && ev.postback.data))) {   // 🤝 อนุญาต/ไม่ให้ AI อ่านรูป
    if (g && g.on && uid) { try { grpAiBtn_(ev, gid, uid, src); } catch (e) { reply_(ev.replyToken, '🐱 ' + e.message); } }
    return;
  }
  if (ev.type === 'postback' && /^gpaid(\||$)/.test(String(ev.postback && ev.postback.data))) {   // ✅ ฉันจ่ายแล้ว จากการ์ดทวง
    if (!g || !g.on || !uid) return;
    const name = (g.seen || {})[uid] || grpName_(src, uid), all = String(ev.postback.data) === 'gpaid|all|' + uid;   // ปุ่ม "ทุกบิล" ใช้ได้เฉพาะเจ้าของการ์ด · คนอื่นกด = ถามบิลของเขาเอง
    return grpLocked_(ev.replyToken, () => {
      const out = grpPaidAsk_(gid, uid, name, all);
      grpReplyMsgs_(ev.replyToken, out.length ? out : grpText_(name + ' ไม่มียอดค้างในกลุ่มนี้แล้วครับ 🎉'));
    });
  }
  if (ev.type === 'postback' && String(ev.postback && ev.postback.data) === 'eatr') {   // 🎲 สุ่มประเภทอาหารทันที (ตอบในแชท ไม่ต้องเปิดเว็บ)
    const ty = EAT_TYPES.concat(eatFavs_(gid).type), t = ty[Math.floor(Math.random() * ty.length)], tok = grpEnsureTok_(gid) || '';
    return grpReplyMsgs_(ev.replyToken, [oaCard_({ theme: 'pop', hero: eatHero_('type', t), alt: 'วันนี้กิน ' + t, kicker: '🎲 แมวสุ่มให้แล้ว', title: 'วันนี้กิน: ' + t,
      sub: 'ไม่ชอบ? กดสุ่มใหม่ได้ · หรือเปิดโหวตร้าน' + t + 'ให้ทุกคนเลือก',
      btns: [{ label: '🎲 สุ่มใหม่', action: { type: 'postback', data: 'eatr', displayText: '🎲 สุ่มใหม่' } }, { label: 'โหวตร้าน' + t.slice(0, 12), action: { type: 'uri', uri: hkUrl_(tok, '', 'eat=new&k=shop&t=' + encodeURIComponent(t)) } }] })]);
  }
  if (ev.type === 'postback' && /^gok\|/.test(String(ev.postback && ev.postback.data))) {   // ✅ ได้รับเงินแล้ว จากการ์ดแจ้งจ่าย
    const name = (g && g.seen || {})[uid] || grpName_(src, uid);   // เดิมไม่มีบรรทัดนี้ = กดแล้วขึ้น error ทุกครั้ง (BACKEND 86–92)
    return grpLocked_(ev.replyToken, () => { try { grpOkBtn_(ev, gid, uid, name, ev.postback.data); } catch (e) { reply_(ev.replyToken, '🐱 ' + e.message); } });
  }
  if (ev.type === 'postback' && /^gov\|/.test(String(ev.postback && ev.postback.data))) {   // 🪙 เงินที่โอนเกิน: คนโอนเกินเลือก ขอคืน / เก็บไว้ / ไม่ต้องคืน
    const q = String(ev.postback.data).split('|');
    return grpLocked_(ev.replyToken, () => {
      const b = grpBill_(q[1]);
      if (!b || b.gid !== gid) return reply_(ev.replyToken, 'ไม่พบบิลนี้แล้ว');
      try { grpReplyMsgs_(ev.replyToken, [grpOverCard_(b, q[2], grpOverSet_(b, uid, q[2], q[3]))]); } catch (e) { reply_(ev.replyToken, '🐱 ' + e.message); }
    });
  }
  if (ev.type === 'postback') {   // ปุ่มจากการ์ดรุ่นแรก
    if (!g || !g.on || !/^gp\|/.test(String(ev.postback && ev.postback.data))) return;
    const name = (g.seen || {})[uid] || grpName_(src, uid);
    return grpLocked_(ev.replyToken, () => grpPaidBtn_(ev, gid, uid, name, String(ev.postback.data).split('|')[1]));
  }
  if (ev.type !== 'message' || !ev.message) return;
  const text = ev.message.type === 'text' ? String(ev.message.text || '').trim() : '';
  const tagBot = ((ev.message.mention || {}).mentionees || []).some(m => m.isSelf);

  // เปิดใช้ในกลุ่ม: เจ้าของพิมพ์ เปิดหาร · หรือเจ้าของเรียก แมวกวัก / หาร / แท็กบอท ในกลุ่มที่ยังไม่เปิด
  const calling = tagBot || /^(แมวกวัก|น้องแมว|หาร|หารบิล|หารกัน|วิธีใช้)$/.test(text) || (/^หาร\s/.test(text) && grpIsCmd_(ev, text, gid));
  // 🔓 ใครในกลุ่มก็เปิดหารได้ (8 ธ.ค. 2569 · เดิมเฉพาะเจ้าของบอท) · คนแรกที่เปิด = แอดมินกลุ่ม (ปิดหาร/ทำเนียบ/เตือนทุกวัน)
  if (/^เปิดหาร$/.test(text) || (calling && uid === owner && !(g && g.on))) {
    if (!uid) return reply_(ev.replyToken, 'เพิ่มแมวกวักเป็นเพื่อนก่อน แล้วพิมพ์ เปิดหาร อีกครั้งนะ');
    const nm = src.groupId ? grpSummary_(gid) : '';
    cfg[gid] = Object.assign({ seen: {}, daily: false, tok: grpTok_() }, g || {}, { on: true, type: src.type, name: nm || (g && g.name) || '' });
    if (!cfg[gid].admin) cfg[gid].admin = uid;
    const all = grpMemberNames_(gid, src.type, cfg[gid].seen);   // ได้เฉพาะบัญชี OA ที่ผ่านการรับรอง
    if (all) Object.assign(cfg[gid].seen, all);
    grpCfgSave_(cfg);
    return grpReplyMsgs_(ev.replyToken, [grpOnFlex_(gid, 0, cfg[gid].admin === uid ? grpName_(src, uid) : '')]);
  }
  if (!g || !g.on) {   // กลุ่มที่ยังไม่เปิด: คุยกันทั่วไป = เงียบ · มีคนเรียกบอท = บอกวิธีเปิด
    if (calling) grpReplyMsgs_(ev.replyToken, [grpOnFlex_(gid, 2)]);
    return;
  }

  // จำว่าใครอยู่ในกลุ่ม (userId + ชื่อ ไม่เก็บข้อความ) ไว้ให้เลือกตอนหาร
  // + คนที่ถูกแท็กในข้อความไหนก็ได้ (คุยกันปกติ ไม่ต้องเรียกบอท) · คนใหม่ = ผูกชื่อที่เคยพิมพ์ใส่บิลไว้ให้ (grpLearn_)
  const learn = {}, known = g.seen || {};
  if (uid && !known[uid]) learn[uid] = grpName_(src, uid);
  ((ev.message.mention || {}).mentionees || []).forEach(m => { if (m.type !== 'all' && !m.isSelf && m.userId && !known[m.userId] && !learn[m.userId]) { const nm = grpName_(src, m.userId); if (nm && nm !== 'เพื่อน') learn[m.userId] = nm; } });
  if (Object.keys(learn).length) { try { grpLocked_(null, () => grpLearn_(gid, learn)); } catch (e) {} }
  const isCmd = !!text && grpIsCmd_(ev, text, gid);
  if (!text || (!isCmd && !tagBot)) {   // คุยกันทั่วไป = ไม่ยุ่ง
    // 📣 วันนี้มีทวงรอส่งในกลุ่มนี้ → ตอบกลับข้อความนี้แทน push (reply ไม่นับโควตา)
    if (ev.replyToken) {   // 📨 + ข้อความที่รอส่งในกลุ่มนี้ (กลุ่มใหญ่/ครบโควตาวัน) → ตอบกลับพร้อมกันทีเดียว
      try { const n = grpNagTake_(gid) ? grpAutoNag_(gid) || [] : [], p = grpPendTake_(gid), pd = (() => { try { return hkPdNag_(gid); } catch (e) { return []; } })(), ea = (() => { try { return eatDue_(gid); } catch (e) { return []; } })(), all = n.slice(0, 2).concat(p, ea, pd).slice(0, 5); if (all.length) grpReplyMsgs_(ev.replyToken, all); } catch (e) { console.warn('nag reply: ' + e); }
    }
    return;
  }

  if (/^ปิดหาร$/.test(text)) {
    if (!grpAdmin_(g, uid, owner)) return reply_(ev.replyToken, 'เฉพาะคนที่เปิดหารในกลุ่มนี้ปิดได้ครับ');
    g.on = false; grpCfgSave_(cfg);
    return grpReplyMsgs_(ev.replyToken, [grpOnFlex_(gid, 1)]);
  }
  if (/^วิธีใช้$/.test(text)) return grpReplyMsgs_(ev.replyToken, [grpHelpFlex_(), hkSummonFlex_(gid)]);
  if (/^สรุปกลุ่ม$/.test(text)) return grpReplyMsgs_(ev.replyToken, [grpMonthFlex_(gid, Utilities.formatDate(new Date(), TZ, 'yyyy-MM'))]);
  if (/^กินไหนดี$/.test(text)) {   // 🍜 ชวนเปิดโหวต
    const tok = grpEnsureTok_(gid) || '';
    return grpReplyMsgs_(ev.replyToken, [oaCard_({ theme: 'night', hero: '41', alt: 'กินไหนดี', kicker: '🍜 กินไหนดี', title: 'ให้กลุ่มช่วยกันเลือก', sub: 'รีบ = ให้แมวสุ่มเลย · ไม่รีบ = เปิดให้เพื่อนเสนอ แล้วโหวตหรือสุ่ม',
      btns: [{ label: '🎲 สุ่มประเภททันที', action: { type: 'postback', data: 'eatr', displayText: '🎲 สุ่มประเภทอาหาร' } }, { label: '🍜 เลือกประเภท (โหวต/สุ่ม)', action: { type: 'uri', uri: hkUrl_(tok, '', 'eat=new&k=type') } }, { label: '🏪 เลือกร้าน (โหวต/สุ่ม)', action: { type: 'uri', uri: hkUrl_(tok, '', 'eat=new&k=shop') } }, { label: '🧭 กินแล้ว ไปไหนต่อดี', action: { type: 'uri', uri: hkUrl_(tok, '', 'eat=new&k=go') } }] })]);
  }
  if (/^(หาร|หารบิล|หารกัน)$/.test(text) && uid) {   // 🧾 ส่งรูปใบเสร็จแล้วพิมพ์ หาร (ภายใน 3 นาที) หรือตอบกลับรูปด้วย หาร = แมวอ่านใบเสร็จ
    const ck = 'rcimg:' + gid.slice(-16) + uid.slice(-16), q = String(ev.message.quotedMessageId || ''), mid = q || String(CacheService.getScriptCache().get(ck) || '');
    if (mid) {
      try { CacheService.getScriptCache().remove(ck); } catch (e) {}
return grpRcptDo_(ev, gid, uid, src, mid, !!q);
    }
  }
  if (/^(หาร|หารบิล|หารกัน|แมวกวัก|น้องแมว)$/.test(text) || (tagBot && !isCmd)) return grpReplyMsgs_(ev.replyToken, hkSummonFlex_(gid));

  const name = grpName_(src, uid);   // เรียก LINE นอกล็อก
  const ment = ((ev.message.mention || {}).mentionees || []).filter(m => m.type !== 'all' && !m.isSelf);
  const names = {};
  ment.forEach(m => { names[m.userId || ''] = m.userId ? grpName_(src, m.userId) : ''; });
  grpLocked_(ev.replyToken, () => {
    const c2 = grpCfg_(), g2 = c2[gid];
    if (!g2) return;
    g2.seen = g2.seen || {};
    if (uid) { delete g2.seen[uid]; g2.seen[uid] = name; }
    ment.forEach(m => { if (m.userId && names[m.userId] && names[m.userId] !== 'เพื่อน') { delete g2.seen[m.userId]; g2.seen[m.userId] = names[m.userId]; } });
    let out;
    if (/^หาร\s/.test(text)) out = grpSplit_(ev, gid, g2, uid, name, names);
    else if (/^(ค้าง|ใครค้าง)$/.test(text)) out = grpOpenText_(gid);
    else if (/^ทวง/.test(text)) out = grpNag_(gid, text.replace(/^ทวง(หน่อย)?\s*/, ''));
    else if (/^(จ่ายแล้ว|โอนแล้ว)/.test(text)) out = grpPaidAsk_(gid, uid, name);   // ไม่มียอดค้าง = เงียบ
    grpCfgSave_(c2);
    if (out && [].concat(out).length) grpReplyMsgs_(ev.replyToken, typeof out === 'string' ? grpText_(out) : out);   // การ์ดใบเดียว (object) ก็ต้องตอบ
  });
}

function grpLocked_(token, fn) {
  const lk = LockService.getScriptLock();
  if (lk.hasLock()) return fn();   // 🔒 ถือล็อกอยู่แล้ว (เรียกซ้อน) = ทำต่อเลย ไม่ปล่อยล็อกก่อนงานข้างนอกจบ
  if (!lk.tryLock(25000)) { if (token) reply_(token, 'ระบบกำลังยุ่ง ลองใหม่อีกครั้งครับ'); else throw new Error('ระบบกำลังยุ่ง ลองใหม่อีกครั้ง'); return; }
  memoReset_();   // 🔒 ได้ล็อกแล้ว = อ่านชีตใหม่ (ของที่อ่านไว้ก่อนได้ล็อกอาจเก่า)
  try { return fn(); }
  catch (err) { console.error('group: ' + (err.stack || err)); if (token) reply_(token, 'ทำรายการไม่สำเร็จ: ' + (err.message || err)); else throw err; }
  finally { lk.releaseLock(); }
}

/* ===================== หารแบบพิมพ์ (ทางลัด) ===================== */
/** แยกข้อความ "หาร ..." → {title, totalS, people:[{uid,name,amtS,fixed,out,by}], excludeMe, everyone} */
function grpParse_(msg, names, seenNames) {
  const text = String(msg.text || '');
  const ms = ((msg.mention || {}).mentionees || []).filter(m => m.type !== 'all' && !m.isSelf).sort((a, b) => a.index - b.index);
  const everyoneTag = ((msg.mention || {}).mentionees || []).some(m => m.type === 'all');
  let plain = '', last = 0;
  const people = [];
  ms.forEach((m, i) => {
    let seg = text.slice(last, m.index);
    const end = m.index + m.length, next = i + 1 < ms.length ? ms[i + 1].index : text.length;
    const num = text.slice(end, next).match(/^\s*([\d,]+(?:\.\d{1,2})?)(?:\s*(?:บาท|บ\.?))?(?=\s|$)/);
    const tagName = text.substr(m.index, m.length).replace(/^@/, '').trim();
    const who = { uid: m.userId || '', name: (m.userId && names[m.userId]) || tagName || 'เพื่อน' };
    const proxy = seg.match(/\+([^\s@+\d][^\s@+]*)\s*$/);   // +ต้น@เอ = เอจ่ายแทนต้น
    if (proxy) {
      seg = seg.slice(0, proxy.index);
      people.push({ uid: '', name: proxy[1].slice(0, 30), out: true, by: who, amtS: num ? grpS_(num[1]) : 0, fixed: !!num });
    } else people.push(Object.assign(who, { amtS: num ? grpS_(num[1]) : 0, fixed: !!num }));
    plain += seg + ' ';
    last = end + (num ? num[0].length : 0);
  });
  plain = (plain + text.slice(last)).replace(/^\s*หาร\s*/, ' ') + ' ';
  // +ชื่อ (คนนอกกลุ่ม) ที่ไม่มีแท็กตาม
  plain = plain.replace(/\s\+([^\s@+\d][^\s@+]*)(?:\s+([\d,]+(?:\.\d{1,2})?)(?:\s*(?:บาท|บ\.?))?)?(?=\s)/g, (all, nm, n) => {
    const known = seenNames && seenNames[nm];
    people.push(known ? { uid: known, name: nm, amtS: n ? grpS_(n) : 0, fixed: !!n } : { uid: '', name: nm.slice(0, 30), out: true, by: null, amtS: n ? grpS_(n) : 0, fixed: !!n });
    return ' ';
  });
  const excludeMe = /ไม่รวม(ฉัน|ผม|เรา|ตัวเอง|หนู)/.test(plain);
  const everyone = everyoneTag || /\sทุกคน\s/.test(plain);
  plain = plain.replace(/ไม่รวม(ฉัน|ผม|เรา|ตัวเอง|หนู)/g, ' ').replace(/\sทุกคน\s/g, ' ');
  let totalS = 0;
  const t = plain.match(/\s([\d,]+(?:\.\d{1,2})?)\s*(?:บาท|บ\.?)?(?=\s)/);
  if (t) { totalS = grpS_(t[1]); plain = plain.slice(0, t.index) + ' ' + plain.slice(t.index + t[0].length); }
  const title = plain.replace(/\s{2,}/g, ' ').trim().slice(0, 60);
  return { title: title, totalS: totalS, people: people, excludeMe: excludeMe, everyone: everyone };
}

function grpSplit_(ev, gid, g, uid, name, names) {
  if (!uid) return 'อ่านชื่อผู้ส่งไม่ได้ ลองใหม่อีกครั้งครับ';
  const seenNames = {};
  Object.keys(g.seen || {}).forEach(u => { seenNames[g.seen[u]] = u; });
  const p = grpParse_(ev.message, names, seenNames);
  if (p.everyone) Object.keys(g.seen || {}).forEach(u => { if (u !== uid && !p.people.some(x => x.uid === u)) p.people.push({ uid: u, name: g.seen[u], amtS: 0, fixed: false }); });
  const seenK = {};
  const people = p.people.filter(x => { const k = x.uid || ('o:' + x.name); if (x.uid === uid || seenK[k]) return false; seenK[k] = 1; return true; });
  if (!people.length) return grpReplyHelpSplit_(gid);
  if (people.length > 30) return 'หารได้สูงสุด 30 คนต่อบิลครับ';
  const payer = { amtS: 0, fixed: false };
  const all = p.excludeMe ? people : [payer].concat(people);
  const fixedS = all.filter(x => x.fixed).reduce((s, x) => s + x.amtS, 0);
  let totalS = p.totalS;
  const free = all.filter(x => !x.fixed);
  if (!totalS) {
    if (!fixedS) return grpReplyHelpSplit_(gid);
    totalS = fixedS; free.forEach(x => { x.amtS = 0; });
  } else {
    if (fixedS > totalS) return 'ยอดที่ระบุรายคน (' + grpB_(fixedS) + ') เกินยอดรวม ' + grpB_(totalS);
    const R = totalS - fixedS;
    if (R > 0 && !free.length) return 'ยอดที่ระบุรายคนรวม ' + grpB_(fixedS) + ' ไม่ตรงยอดรวม ' + grpB_(totalS);
    hkSpread_(R, free, free.indexOf(payer) > -1 ? payer : null, () => 1);
  }
  if (totalS > 100000000) return 'ยอดเยอะเกินไปครับ';
  const owes = people.filter(x => x.amtS > 0);
  if (!owes.length) return 'ไม่มีใครต้องจ่ายในบิลนี้ครับ';
  const b = {
    id: Utilities.getUuid().replace(/-/g, ''), gid: gid, token: grpTok_(), v: 2, via: 'text',
    title: p.title || 'หารกัน', date: todayStr_(), totalS: totalS, mode: 'equal', status: 'open', created: stamp_(),
    payer: { uid: uid, name: name, shareS: p.excludeMe ? 0 : payer.amtS }, payerIn: !p.excludeMe,
    members: owes.map(x => ({ k: x.uid || 'o:' + x.name, uid: x.uid, name: x.name, out: !!x.out, by: x.by && x.by.uid ? { uid: x.by.uid, name: x.by.name } : null, amtS: x.amtS, st: x.by && x.by.uid === uid ? 'ok' : 'wait', at: '' })),
  };
  try { b.owe = grpOweCreate_(b); } catch (e) { console.warn('grpOwe: ' + e); }
  grpSave_(b);
  return hkCardFlex_(b, 'หารเร็ว');
}
function grpReplyHelpSplit_(gid) {
  return [grpText_('แท็กคนที่หารด้วยครับ เช่น\nหาร 1200 ชาบู @เอ @บี\nหรือกดปุ่มด้านล่าง เลือกคนจากรายชื่อได้เลย'), hkSummonFlex_(gid)];
}

/** แบ่ง R ตามน้ำหนัก: คนอื่นปัดเป็นบาทลง คนจ่ายก่อน (ถ้ารวม) รับเศษ · ไม่รวม = เฉลี่ยทีละสตางค์ */
function hkSpread_(R, list, payer, w) {
  if (!list.length) return;
  const W = list.reduce((s, x) => s + w(x), 0) || 1;
  let sum = 0;
  if (payer && list.length > 1) {
    // 🪙 กฎปัดเศษ: เพื่อนปัดขึ้นเป็นบาทเต็ม คนจ่ายก่อนได้เศษ (ติดลบ = ถอยไปปัดลง) · ต้องตรงกับ spread() ใน hk.js
    const others = list.filter(x => x !== payer), up = others.map(x => Math.ceil(R * w(x) / W / 100) * 100);
    const vals = R - up.reduce((a, v) => a + v, 0) >= 0 ? up : others.map(x => Math.floor(R * w(x) / W / 100) * 100);
    others.forEach((x, i) => { x.amtS = vals[i]; sum += vals[i]; });
    payer.amtS = R - sum;
  } else {
    list.forEach(x => { x.amtS = Math.floor(R * w(x) / W); sum += x.amtS; });
    let extra = R - sum;
    for (let i = 0; extra > 0; i = (i + 1) % list.length) { list[i].amtS++; extra--; }
  }
}

/* ---------- จ่ายแล้ว / ทวง / ค้าง / ลบ ---------- */
function grpMine_(b, uid, name) {   // แถวที่คนนี้ต้องจ่าย (ของตัวเอง + ที่จ่ายแทน)
  return b.members.filter(m => (uid && grpResp_(m) === uid) || (!m.uid && !m.by && name && m.name === name));
}
function grpSetSt_(b, list, st) {
  const moved = list.filter(m => m.st !== st);   // 🔔 แถวที่สถานะเปลี่ยนจริง
  list.forEach(m => {
    const was = m.st, prevAt = m.at;
    m.st = st; m.at = stamp_();
    if (st !== 'wait' && !m.paidAt) m.paidAt = was === 'told' && prevAt ? prevAt : m.at;
    if (was !== st) { b.hist = (b.hist || []).concat([[m.k, st, m.at]]).slice(-80); }   // 📜 ประวัติสำรอง [แถว, สถานะ, เวลา] ไว้กู้เวลาแจ้งจ่ายเสมอ   // ⏱ แจ้งจ่ายไว้แล้วแต่ไม่มีเวลา (บิลที่แก้ก่อน BACKEND 75) = ใช้เวลาตอนแจ้งจ่าย ไม่ใช่ตอนยืนยัน
    // 📒 ปิดค้างกันในแอปเจ้าของ: เพื่อนค้างเรา = ปิดเมื่อ "ได้เงินแล้ว" (ok) เท่านั้น (เดิมแค่เพื่อนกดแจ้งจ่ายก็ปิด) · เราค้างเขา = ปิดเมื่อเราแจ้งจ่าย
    const close = b.owe && b.owe.mine ? st !== 'wait' : st === 'ok';
    if (close && !m.owePay) { try { grpOwePay_(b, m); } catch (e) { console.warn('grpOwePay: ' + e); } }
    else if (!close && m.owePay) { try { grpOweUnpay_(b, m); } catch (e) { console.warn('grpOweUnpay: ' + e); } }   // ↩️ ยกเลิก = เปิดค้างกันกลับ
    if (st === 'wait') delete m.paidAt;
    if (st === 'wait' && b.over && b.over[grpResp_(m)] && b.over[grpResp_(m)].st === 'ask') { const u = grpResp_(m), pt = (b.part || {})[u]; if (b.over[u].fp && pt) pt.s += b.over[u].fp; delete b.over[u]; }   // ยกเลิก ✓ = ไม่มีเงินเกินให้เลือกแล้ว
  });
  if (st === 'ok') { try { b._tk = gachaPayEvent_(b, list.filter(m => m.paidAt)); } catch (e) { console.warn('gacha: ' + e); } }   // 🎰 ตั๋ว + สถิติภารกิจ
  b.status = b.members.every(x => x.st === 'ok') ? 'done' : 'open';
  if (b.status === 'done') { try { gachaHostDone_(b); } catch (e) { console.warn('host: ' + e); } }
  const podium = b.status === 'done' && !b.poolRole && !b.podium;
  if (podium) b.podium = stamp_();
  const tk = b._tk; delete b._tk;
  grpSave_(b);
  b._tk = tk;
  try { wpPaid_(b, moved, st); } catch (e) { console.warn('wpPaid: ' + e); }
  if (podium) { try { grpPodiumPush_(b); } catch (e) { console.warn('podium: ' + e); } try { gachaPodium_(b); } catch (e) { console.warn('gacha: ' + e); } }
}

/* ===================== 🏆 โพเดียม: จ่ายครบแล้วใครจ่ายก่อน (รอบนี้ + ตลอดการหารของกลุ่ม) ===================== */
function grpTs_(t) { return t ? Date.parse(String(t).slice(0, 19) + '+07:00') : NaN; }
function grpDur_(ms) {
  if (!(ms >= 0)) return '';
  const m = Math.round(ms / 60000);
  return m < 1 ? 'ทันที' : m < 60 ? m + ' นาที' : m < 1440 ? Math.round(m / 6) / 10 + ' ชม.' : Math.round(m / 144) / 10 + ' วัน';
}
/** เวลาที่ใช้จ่ายของแถวนี้ (ms) · ขอเลื่อนจ่ายไว้ = ไม่นับช่วงที่ขอ (นับแค่ก่อนขอ + หลังเลยวันที่ขอ) */
function grpPayMs_(b, m) {
  const t0 = grpTs_(b.created), t = grpTs_(m.paidAt || m.at);
  if (!(t >= t0)) return NaN;
  if (!m.defer) return t - t0;
  const asked = grpTs_(m.deferAt) || t0, until = Date.parse(m.defer + 'T23:59:59+07:00');
  const before = Math.max(0, asked - t0);
  return t <= until ? before : before + (t - until);
}
/** ลำดับคนจ่ายของบิลนี้ (นับเป็นคน คนจ่ายแทนรวมกับคนนั้น · ลำดับตามเวลาแจ้งจ่าย · ms = เวลาที่ใช้ ไม่นับช่วงขอเลื่อน) */
function grpRank_(b) {
  const by = {};
  b.members.forEach(m => {
    const k = grpResp_(m) || m.k;
    if (k === b.payer.uid) return;
    const t = m.paidAt || m.at || '', ms = grpPayMs_(b, m);
    const x = by[k] = by[k] || { k: k, name: m.by ? m.by.name : m.name, t: '', ms: -1 };
    if (t > x.t) x.t = t;
    if (ms > x.ms) x.ms = ms;
  });
  return Object.values(by).filter(x => x.t).sort((x, y) => x.t.localeCompare(y.t));
}
/** ทำเนียบของกลุ่ม (บิลที่จ่ายครบแล้ว ไม่รวมกองกลาง): ได้ที่ 1 กี่ครั้ง · เวลาจ่ายเฉลี่ย · จ่ายไวติดกัน (ภายใน 1 วัน) กี่บิลล่าสุด */
function grpHall_(gid, rows) {
  const per = {};
  (rows || grpAllRows_()).filter(b => b.gid === gid && b.status === 'done' && !b.poolRole)
    .sort((x, y) => String(x.created).localeCompare(String(y.created)))
    .forEach(b => grpRank_(b).forEach((x, i) => {
      const p = per[x.k] = per[x.k] || { k: x.k, name: x.name, n: 0, first: 0, sum: 0, streak: 0 };
      p.name = x.name; p.n++; if (i === 0) p.first++;
      if (x.ms >= 0) p.sum += x.ms;
      p.streak = x.ms >= 0 && x.ms <= 864e5 ? p.streak + 1 : 0;
    }));
  return Object.values(per).map(p => { p.avg = p.n ? p.sum / p.n : 0; p.tier = grpTier_(p); p.badge = grpBadge_(p); return p; }).sort((x, y) => y.first - x.first || x.avg - y.avg);
}
/** 🏅 เหรียญสะสม: 🥇×ครั้งที่ได้ที่ 1 · ⭐ แมวทองคำ 5 ดาว (ที่ 1 ครบ 5) · 🐾 แมวขยัน (จ่ายภายใน 1 วัน 10 บิลติด) */
function grpBadge_(p) {
  return [p.tier ? p.tier.e : '', p.first ? '🥇×' + p.first : '', p.first >= 5 ? '⭐' : '', p.streak >= 10 ? '🐾' : ''].filter(Boolean).join(' ');
}
/** ⚡🐢 ระดับความไวตามเวลาจ่ายเฉลี่ย (อย่างน้อย 2 บิล) · ช้าเกิน = ยศล้อเลียน · รูปแมวของระดับ (ถ้ามี) */
const GRP_TIERS = [[36e5, '⚡', 'แมวสายฟ้า', 'flash'], [216e5, '💨', 'แมวสปีด', 'flash'], [864e5, '🐆', 'แมวทันใจ', ''], [2592e5, '🐱', 'แมวชิล', ''],
  [4320e5, '🐢', 'แมวเต่า', 'turtle'], [6048e5, '🐌', 'แมวหอยทาก', 'snail'], [Infinity, '💤', 'แมวจำศีล', 'sloth']];   // เจ้าของกำหนด: 3 วัน เต่า · 5 วัน หอยทาก · 7 วัน จำศีล
const GRP_IMG_V = '?v=261';   // เปลี่ยนเลขเมื่อวาดรูปแมวใหม่ (LINE จำรูปตามลิงก์)
function grpTier_(p) {
  if (!p || p.n < 2) return null;
  const t = GRP_TIERS.find(x => p.avg < x[0]);
  return { e: t[1], name: t[2], img: t[3] ? 'jod-' + t[3] + '.png' + GRP_IMG_V : '' };
}
const GRP_BADGE_HELP = 'ระดับตามเวลาจ่ายเฉลี่ย: ⚡ แมวสายฟ้า ไม่ถึง 1 ชม. · 💨 แมวสปีด ไม่ถึง 6 ชม. · 🐆 แมวทันใจ ไม่ถึง 1 วัน · 🐱 แมวชิล ไม่ถึง 3 วัน · 🐢 แมวเต่า 3 วันขึ้นไป · 🐌 แมวหอยทาก 5 วันขึ้นไป · 💤 แมวจำศีล 7 วันขึ้นไป · 🥇×N = ได้ที่ 1 กี่ครั้ง · ⭐ ที่ 1 ครบ 5 · 🐾 จ่ายภายใน 1 วัน 10 บิลติด';
/** ⚡ แมวไวประจำกลุ่ม: เฉลี่ยเร็วสุด (≥2 บิล ไม่ถึง 6 ชม.) */
function grpFast_(hall) { return hall.filter(p => p.n >= 2 && p.avg < 216e5).sort((x, y) => x.avg - y.avg)[0] || null; }
/** 😴 แมวหลับประจำกลุ่ม: เฉลี่ยช้าสุด (อยู่ในบิลอย่างน้อย 3 บิล และเฉลี่ยเกิน 12 ชม.) · กลุ่มปิดทำเนียบได้ */
function grpSleepy_(hall) { return hall.filter(p => p.n >= 3 && p.avg >= 432e5).sort((x, y) => y.avg - x.avg)[0] || null; }
/** 🏆 การ์ดรางวัลจ่ายครบ (แบบ ข ใบประกาศแมวทอง · เจ้าของเลือก): ใบประกาศให้ที่ 1 + รายชื่อที่เหลือพร้อมยศ + ทำเนียบกลุ่ม + 😴 แมวหลับ · ไม่โชว์ยอดเงิน */
function grpPodiumFlex_(b, rank, hall, gname, showHall, fix) {   // #32 บิลติ๊กครบทุกแถว + เหรียญอันดับ
  const TTL = ['แมวทองคำ', 'แมวเงิน', 'แมวทองแดง'], MED = ['🥇', '🥈', '🥉'], tok = grpEnsureTok_(b.gid) || '', badge = {};
  hall.forEach(p => { badge[p.k] = p.badge; });
  const win = rank[0], last = rank.length > 2 ? rank.length - 1 : -1;
  const rows = rank.slice(0, 10).map((x, i) => [(i < 3 ? MED[i] : '🐾') + ' ' + x.name + (i === last && showHall ? ' · 🏁 รั้งท้าย' : '') + (showHall && badge[x.k] ? ' ' + badge[x.k] : ''), grpDur_(x.ms), i < 3 ? 'ink' : 'mute']);
  return oaCard_({ theme: 'pop', hero: '32', alt: '🎉 ' + b.title + ' จ่ายครบแล้ว' + (win ? ' · 🥇 ' + win.name : ''), kicker: fix ? 'ฉบับแก้ไขเวลา' : 'จ่ายครบแล้ว!', title: '🎉 ' + cut_(b.title, 40) + ' จ่ายครบแล้ว!' + (fix ? ' (แก้เวลา)' : ''),
    sub: win ? '🥇 ' + TTL[0] + ': ' + win.name + ' จ่ายภายใน ' + grpDur_(win.ms) : 'ทุกคนจ่ายครบ ขอบคุณทุกคน',
    body: rows.length ? [{ t: 'rows', r: rows }].concat(rank.length > 10 ? [{ t: 'note', x: 'และอีก ' + (rank.length - 10) + ' คน' }] : []) : [],
    btns: [{ label: 'ดูสรุปกลุ่ม', action: { type: 'message', text: 'สรุปกลุ่ม' } }, { label: 'เปิดบิลนี้', action: { type: 'uri', uri: hkUrl_(tok, b.id) } }] });
}

let PODIUM_DEFER = false, PODIUM_OUT = null;   // โพเดียมที่รอเว็บส่งเองผ่าน liff (เดิมไม่ได้ประกาศ = สลิปในแชทปิดบิลแล้วการ์ดไม่ขึ้น)
function grpPodiumPush_(b, force) {
  const cfg = grpCfg_()[b.gid];
  if (!cfg || !cfg.on || cfg.podium === false) return;
  const rank = grpRank_(b);
  if (!rank.length) return;
  // 🔐 push โพเดียมเข้ากลุ่มไม่เกินวันละ 6 ครั้ง (กันสร้างบิลเล็กวนกินโควตา) · ส่งผ่านเว็บ (liff) ไม่นับ
  const capOk = () => { const c = CacheService.getScriptCache(), k = 'pod:' + b.gid.slice(-12) + todayStr_(), n = Number(c.get(k) || 0); if (n >= 6) return false; c.put(k, String(n + 1), 86400); return true; };
  if (PODIUM_DEFER && !force) { PODIUM_OUT = grpPodiumFlex_(b, rank, grpHall_(b.gid), cfg.name || '', cfg.hall === true); return; }
  if (!pushFunOk_() || !capOk()) return;   // 📨 โควตาใกล้เต็ม = ไม่ push การ์ดรางวัล (ยังส่งผ่านแชทตอนกดในเว็บได้)
  grpPush_(b.gid, [grpPodiumFlex_(b, rank, grpHall_(b.gid), cfg.name || '', cfg.hall === true)], 'podium');
}
/** เวลาโอนจากผลอ่านสลิป (date YYYY-MM-DD + time HH:MM) → 'YYYY-MM-DDTHH:MM:00' หรือ '' */
function hkSlipTime_(o) {
  const d = String((o && o.date) || ''), t = String((o && o.time) || '');
  return /^\d{4}-\d{2}-\d{2}$/.test(d) && /^\d{1,2}:\d{2}$/.test(t) ? d + 'T' + t.padStart(5, '0') + ':00' : '';
}
/** 🏆 แก้เวลาโพเดียม: เวลาแต่ละคน (ตอนนี้ + ที่กู้ได้: ประวัติ / เวลาโอนในสลิป / เวลาที่ได้รูปสลิป) */
function hkPodiumTimes_(me, b) {
  if (b.payer.uid !== me.uid) throw new Error('แก้ได้เฉพาะ ' + b.payer.name + ' (คนจ่ายก่อน)');
  const hist = {}; (b.hist || []).forEach(h => { if (h[1] !== 'wait' && !hist[h[0]]) hist[h[0]] = h[2]; });
  const rows = [], seen = {};
  b.members.forEach(m => {
    const k = grpResp_(m) || m.k; if (k === b.payer.uid || seen[k]) return; seen[k] = 1;
    let fileAt = '';
    if (m.slip) { try { fileAt = Utilities.formatDate(DriveApp.getFileById(m.slip).getDateCreated(), TZ, "yyyy-MM-dd'T'HH:mm:ss"); } catch (e) {} }
    const best = m.slipTime || hist[m.k] || fileAt || m.paidAt || m.at || '';
    rows.push({ k: m.k, name: m.by ? m.by.name : m.name, now: m.paidAt || m.at || '', best: best, src: m.slipTime ? 'เวลาโอนในสลิป' : hist[m.k] ? 'ประวัติแจ้งจ่าย' : fileAt ? 'เวลาที่ส่งสลิป' : 'เวลาที่ยืนยัน' });
  });
  return { created: b.created, rows: rows, fixed: b.podiumFix || 0 };
}
/** 🏆 บันทึกเวลาแจ้งจ่ายที่ถูก + ส่งโพเดียมฉบับแก้ไข (คนจ่ายก่อน · บิลจ่ายครบแล้ว · ไม่เกิน 3 ครั้ง) */
function hkPodiumFix_(me, b, p) {
  if (b.payer.uid !== me.uid) throw new Error('แก้ได้เฉพาะ ' + b.payer.name + ' (คนจ่ายก่อน)');
  if (b.status !== 'done') throw new Error('ส่งโพเดียมได้เมื่อจ่ายครบทุกคนแล้ว');
  if ((b.podiumFix || 0) >= 3) throw new Error('บิลนี้ส่งโพเดียมฉบับแก้ไขครบ 3 ครั้งแล้ว');
  const t = p.times || {}, t0 = grpTs_(b.created), now = Date.now();
  Object.keys(t).forEach(k => {
    const v = String(t[k] || ''); if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(v)) throw new Error('เวลาไม่ถูกต้อง');
    const ms = grpTs_(v.length === 16 ? v + ':00' : v);
    if (!(ms >= t0 - 6 * 36e5) || ms > now + 6e4) throw new Error('เวลาต้องอยู่หลังสร้างบิล และไม่เกินตอนนี้');
    b.members.filter(m => m.k === k).forEach(m => { m.paidAt = (v.length === 16 ? v + ':00' : v); if (ms < t0) m.paidAt = b.created; });
  });
  b.podiumFix = (b.podiumFix || 0) + 1; b.hist = (b.hist || []).concat([['*', 'fix', stamp_()]]).slice(-80);
  grpSave_(b);
  const cfg = grpCfg_()[b.gid] || {}, rank = grpRank_(b);
  const card = grpPodiumFlex_(b, rank, grpHall_(b.gid), cfg.name || '', cfg.hall === true, true);
  if (p.inChat) return { ok: true, msg: card };
  if (!pushFunOk_()) throw new Error('โควตาข้อความ LINE เดือนนี้ใกล้เต็ม · เปิดจากในแชทกลุ่มแล้วกดใหม่ (ส่งผ่านแชทไม่กินโควตา)');
  LINE_SENDER = HK_SENDER;
  try { line_('push', { to: b.gid, messages: [card] }); } finally { LINE_SENDER = null; }
  return { ok: true, pushed: true };
}
function grpLeftNames_(b) {
  const left = {};
  b.members.filter(x => x.st === 'wait').forEach(m => { left[m.by ? m.by.name : m.name] = 1; });
  const k = Object.keys(left);
  return k.length ? 'ยังไม่จ่าย: ' + k.join(', ') : '🎉 ' + b.title + ' จ่ายครบทุกคนแล้ว';
}

function grpPaidBtn_(ev, gid, uid, name, id) {
  const b = grpBill_(id);
  if (!b || b.gid !== gid || b.status === 'void') return reply_(ev.replyToken, 'บิลนี้ถูกลบไปแล้วครับ');
  if (b.payer.uid === uid) return reply_(ev.replyToken, name + ' เป็นคนจ่ายบิลนี้ ยืนยันว่าได้เงินในแอปได้เลย');
  const mine = grpMine_(b, uid, name).filter(m => m.st === 'wait');
  if (!mine.length) return reply_(ev.replyToken, name + ' ไม่มียอดค้างในบิล ' + b.title + ' แล้วครับ');
  mine.forEach(m => { if (!m.uid && !m.by) { m.uid = uid; m.k = uid; } });
  grpSetSt_(b, mine, 'told');
  grpReplyMsgs_(ev.replyToken, grpPaidMsg_('✅ ' + name + ' แจ้งจ่ายแล้ว', b.title + ' → ' + b.payer.name + '\n' + grpLeftNames_(b)));
}

/** "จ่ายแล้ว" / ปุ่ม ฉันจ่ายแล้ว: ค้างบิลเดียว = แจ้งจ่ายเลย · ค้างหลายบิล = การ์ดให้เลือกบิล (เดิมแจ้งทุกบิลรวด)
 *  all = กด "จ่ายครบทุกบิลแล้ว" · คืน [] = ไม่มียอดค้าง (พิมพ์คุยกัน = เงียบ)
 *  ยืนยันว่าได้เงินจากเพื่อน = ปุ่มในการ์ด/ในเว็บเท่านั้น (เลิกพิมพ์ "จ่ายแล้ว @เพื่อน" 25 ธ.ค. 2569) */
function grpPaidAsk_(gid, uid, name, all) {
  const list = grpBills_(gid).filter(b => b.payer.uid !== uid && grpMine_(b, uid, name).some(m => m.st === 'wait'));
  if (!list.length) return [];
  if (list.length > 1 && !all) {
    const show = list.slice().sort((a, b) => grpAge_(b) - grpAge_(a)).slice(0, 5), more = list.length - show.length;
    return [oaCard_({ theme: 'pop', hero: '30-3', even: true, alt: name + ' จ่ายบิลไหนแล้ว', kicker: 'ค้างอยู่ ' + list.length + ' บิล', title: cut_(name, 40) + ' จ่ายบิลไหนแล้ว?', sub: 'แตะเฉพาะบิลที่โอนแล้ว' + (more ? ' · อีก ' + more + ' บิลดูในหน้ายอดของฉัน' : ''),
      btns: show.map(b => ({ label: cut_(b.title, 18) + ' → ' + cut_(b.payer.name, 12), action: { type: 'postback', data: 'gp|' + b.id, displayText: '✅ จ่ายแล้ว: ' + cut_(b.title, 60) } }))
        .concat([{ label: '✅ จ่ายครบทุกบิลแล้ว', action: { type: 'postback', data: 'gpaid|all|' + uid, displayText: '✅ จ่ายครบทุกบิลแล้ว' } }, { label: 'ดูยอดของฉัน', action: { type: 'uri', uri: hkUrl_(grpEnsureTok_(gid)) } }]) })];
  }
  list.forEach(b => { const ms = grpMine_(b, uid, name).filter(m => m.st === 'wait'); ms.forEach(m => { if (!m.uid && !m.by) { m.uid = uid; m.k = uid; } }); grpSetSt_(b, ms, 'told'); });
  return [].concat(grpPaidMsg_('✅ ' + name + ' แจ้งจ่ายแล้ว' + (list.length > 1 ? ' ' + list.length + ' บิล' : ''), list.map(b => b.title + ' → ' + b.payer.name).join('\n') + '\nคนจ่ายก่อนกดยืนยันได้เงินในเว็บ'));
}

function grpOpenText_(gid) {   // #27 เชฟแมวมองใบออเดอร์ที่ยังค้างบนราว (วาดใหม่ 25 ธ.ค. 2569)
  const open = grpBills_(gid).filter(b => b.members.some(m => m.st === 'wait'));
  if (!open.length) return '🎉 ไม่มีใครค้างในกลุ่มนี้แล้ว';
  const tok = grpEnsureTok_(gid);
  return [oaCard_({ theme: 'night', hero: '27', alt: 'บิลที่ยังมีคนไม่จ่าย ' + open.length + ' บิล', kicker: 'ใบที่ยังค้างบนราว', title: 'ยังมีคนไม่จ่าย ' + open.length + ' บิล', sub: 'ยอดของแต่ละคน แตะ "ยอดของฉัน" ดูได้เฉพาะตัวเอง',
    body: [{ t: 'rows', r: open.slice(-8).map(b => [b.title + ' → ' + b.payer.name, grpLeftNames_(b).replace(/^ยังไม่จ่าย: /, 'รอ ').slice(0, 40), 'warn']) }],
    btns: [{ label: 'ยอดของฉัน', action: { type: 'uri', uri: hkUrl_(tok) } }, { label: '📣 ทวงเลย', action: { type: 'message', text: 'ทวง' } }] })];
}

const GRP_NAG_GAP = 15;
function grpNag_(gid, q) {
  const due = m => m.st === 'wait' && !(m.defer && m.defer >= todayStr_());   // 🙏 ขอเลื่อนไว้ = ไม่ทวง (เหมือนทวงอัตโนมัติ)
  let open = grpBills_(gid).filter(b => b.members.some(m => m.st === 'wait'));
  const any = open.length; open = open.filter(b => b.members.some(due));
  if (any && !open.length) return '🙏 คนที่ค้างอยู่ขอเลื่อนวันจ่ายไว้แล้ว ยังไม่ทวงนะ';
  if (q) { const f = open.filter(b => String(b.title).indexOf(q.trim()) > -1); if (f.length) open = f; }
  if (!open.length) return '🎉 ไม่มีใครค้างในกลุ่มนี้แล้ว';
  // ⏳ แท็กทุกคนได้ครั้งเดียวต่อ GRP_NAG_GAP นาทีต่อกลุ่ม (นับการ์ดทวงอัตโนมัติด้วย) · พิมพ์ซ้ำ = บอกครั้งเดียวแล้วเงียบ
  const cc = CacheService.getScriptCache(), ck = 'nagcd:' + gid, last = Number(cc.get(ck)) || 0, gone = (Date.now() - last) / 60000;
  if (last && gone < GRP_NAG_GAP) {
    if (cc.get(ck + ':s')) return '';
    const left = Math.max(1, Math.ceil(GRP_NAG_GAP - gone)); cc.put(ck + ':s', '1', left * 60);
    return '🐱 เพิ่งทวงไปเมื่อกี้ ทวงได้อีกครั้งในอีก ' + left + ' นาทีนะ';
  }
  const per = {};
  open.forEach(b => b.members.filter(due).forEach(m => grpNagAdd_(per, b, m)));
  const oldest = Math.max.apply(null, open.map(b => grpAge_(b)));
  return grpNagMsgs_(gid, oldest >= 5 ? 3 : oldest >= 3 ? 2 : 1, per);
}
/** รวมยอดค้างเป็นรายคน (จ่ายแทน = ทวงคนที่จ่ายแทน) */
function grpNagAdd_(per, b, m) {
  const who = m.by ? m.by : { uid: m.uid, name: m.name }, k = who.uid || 'n:' + who.name;
  const p = per[k] = per[k] || { uid: who.uid, name: who.name, bills: {}, age: 0 }, age = grpAge_(b);
  p.bills[b.id] = [cut_(b.title, 40) + ' → ' + b.payer.name, age ? age + ' วัน' : 'วันนี้']; p.age = Math.max(p.age, age);
}
/** 📣 ทวง = ข้อความแท็กสั้นๆ (ให้เด้งแจ้งเตือน) + การ์ดบอกว่าใครค้างบิลไหน */
function grpNagMsgs_(gid, lv, per) {
  const list = Object.values(per).sort((a, b) => b.age - a.age), parts = ['📣 '];
  list.forEach((p, i) => { if (i) parts.push(' '); parts.push(p.uid ? { uid: p.uid, name: p.name } : p.name); });
  parts.push('\nมีบิลรอจ่ายอยู่นะ ดูในการ์ดได้เลย');
  try { CacheService.getScriptCache().put('nagcd:' + gid, String(Date.now()), GRP_NAG_GAP * 60); CacheService.getScriptCache().remove('nagcd:' + gid + ':s'); } catch (e) {}
  return [grpMention_(parts), grpNagFlex_(gid, lv, list)];
}
/** ค้างมากี่วัน (นับจากวันที่ของบิล) */
function grpAge_(b) { return Math.max(0, daysBetween_(String(b.date || b.created || todayStr_()).slice(0, 10), todayStr_())); }
/** ทวงวันนี้ไหม: ครบ 1 วัน = 1 · 3 วัน = 2 · 5, 7 วัน แล้วทุก 7 วัน = 3 · วันอื่น = 0 (ไม่ทวง ประหยัดโควตา) */
function grpNagLevel_(days) { return days === 1 ? 1 : days === 3 ? 2 : (days === 5 || days === 7 || (days > 7 && days % 7 === 0)) ? 3 : 0; }
const GRP_NAG = [null,
  { head: 'แมวกวักมาสะกิดเบาๆ', sub: 'ยังมีบิลรอจ่ายอยู่นะ' },
  { head: 'ผ่านมา 3 วันแล้วนะ', sub: 'กรรมการเริ่มควักใบแล้ว' },
  { head: 'ค้างนานแล้ว จ่ายด่วนเลย', sub: 'คนที่จ่ายก่อนรออยู่นะ' }];
function grpNagFlex_(gid, lv, list) {   // #28 สนามบอล: นกหวีด / ใบเหลือง / ใบแดง (วาดใหม่ 25 ธ.ค. 2569)
  const L = GRP_NAG[lv] || GRP_NAG[1], tok = grpEnsureTok_(gid), l = list || [], cap = 6;
  const rows = l.slice(0, cap).map(p => { const b = Object.values(p.bills); return [p.name, b.slice(0, 3).concat(b.length > 3 ? [['+ อีก ' + (b.length - 3) + ' บิล', '']] : [])]; });
  return oaCard_({ theme: 'nag' + (lv >= 3 ? 3 : lv === 2 ? 2 : 1), hero: lv >= 3 ? '28-2' : lv === 2 ? '28-1' : '28', alt: L.head + (l.length ? ' · รอ ' + l.map(p => p.name).join(', ') : ''), kicker: l.length ? 'รอจ่าย ' + l.length + ' คน' : 'รอจ่าย', title: L.head, sub: L.sub,
    body: rows.length ? [{ t: 'debts', r: rows }].concat(l.length > cap ? [{ t: 'note', x: 'และอีก ' + (l.length - cap) + ' คน' }] : []) : [],
    btns: [{ label: 'ดูยอดและสแกนจ่าย', action: { type: 'uri', uri: hkUrl_(tok) } }, { label: '✅ ฉันจ่ายแล้ว', action: { type: 'postback', data: 'gpaid', displayText: '✅ ฉันจ่ายแล้ว' } }] });
}
/** ทวงอัตโนมัติของกลุ่มวันนี้: เฉพาะคนที่มีบิลถึงรอบ · แท็กชื่อ + บอกค้างกี่วัน · ระดับ = สูงสุดของวันนั้น */
function grpAutoNag_(gid) {
  const per = {};
  let top = 0;
  grpBills_(gid).filter(b => !b.poolRole).forEach(b => {
    const age = grpAge_(b), lv = grpNagLevel_(age);
    if (!lv) return;
    b.members.filter(m => m.st === 'wait' && !(m.defer && m.defer >= todayStr_())).forEach(m => { grpNagAdd_(per, b, m); top = Math.max(top, lv); });   // 🙏 ขอเลื่อนไว้ = ไม่ทวงจนเลยวันที่ขอ
  });
  if (!top) return null;
  Object.values(per).forEach(p => { try { gachaStat_(p.uid, { nagged: 1 }); } catch (e) { console.warn('gacha: ' + e); } });   // 😹 ภารกิจโดนทวง
  return grpNagMsgs_(gid, top, per);
}

/** #37 ลบบิล (รายการบิลในมือถือ ปัดลบ) */
function grpVoidFlex_(b) {
  const paid = b.members.some(m => m.st !== 'wait'), tok = grpEnsureTok_(b.gid);
  return oaCard_({ theme: 'night', hero: '37', alt: '🗑 ลบบิล ' + b.title + ' แล้ว', kicker: 'ลบบิลแล้ว', title: '🗑 ลบบิล "' + cut_(b.title, 40) + '" แล้ว',
    sub: 'ยอดค้างของทุกคนในบิลนี้หายไปด้วย · คนที่จ่ายไปแล้ว รายการยังเก็บไว้ในแอปของเขา', body: paid ? [{ t: 'note', x: '⚠️ มีคนแจ้งโอนไปแล้ว คืนเงินกันเองนะครับ' }] : [],
    btns: [{ label: 'ดูบิลที่เหลือ', action: { type: 'uri', uri: hkUrl_(tok) } }] });
}
function hkVoidBill_(b) {
  grpNetUndo_(b, b.members);   // ลบบิลที่หักลบกันไว้ = คืนยอดบิลอื่นในชุดด้วย (เดิมอีกฝั่งยังนับว่าจ่ายแล้ว)
  b.status = 'void';
  try { grpCreditBack_(b); } catch (e) { console.warn('creditBack: ' + e); }
  try { grpOweVoid_(b); } catch (e) { console.warn('grpOweVoid: ' + e); }
  grpSave_(b);
}

/** ยอดของคนนอกกลุ่มชื่อเดียวกัน (ที่ยังไม่มีใครจ่ายแทน) ย้ายมาเป็นของบัญชีนี้ · เทียบชื่อแบบไม่สนตัวพิมพ์/เว้นวรรค · alt = ชื่อ LINE อีกชื่อ */
function hkClaim_(gid, uid, nick, alt) {
  // 🔐 ผูกเองอัตโนมัติเฉพาะชื่อที่ไม่ซ้ำกับคนอื่นในกลุ่ม (เดิมตั้งชื่อเล่นให้ตรงคนอื่นแล้วรับยอดของเขาได้) · ชื่อซ้ำ/ไม่แน่ใจ = ใช้ "✋ นี่คือฉัน" ให้คนจ่ายก่อนยืนยัน
  const seen = (grpCfg_()[gid] || {}).seen || {}, users = hkUsers_();
  const taken = nm => Object.keys(seen).some(u => u !== uid && [seen[u], (users[u] || {}).name, (users[u] || {}).nick].some(x => grpNm_(x) === nm));
  const want = [nick, alt].map(grpNm_).filter(x => x && x !== grpNm_('เพื่อน') && !taken(x));
  if (!want.length) return '';
  let moved = 0;
  grpBills_(gid).forEach(b => {
    let ch = false;
    b.members.forEach(m => { if (hkCanBind_(b, m, uid) && want.indexOf(grpNm_(m.name)) >= 0) { hkBind_(b, m, uid); ch = true; moved++; } });
    if (ch) grpSave_(b);
  });
  return moved ? '\nย้ายยอดของ +' + nick + ' มาเป็นของบัญชีนี้แล้ว ' + moved + ' บิล' : '';
}
function grpNm_(s) { return String(s || '').normalize('NFC').toLowerCase().replace(/[\s.\-_'"+]/g, ''); }
/** แถวชื่อที่พิมพ์เอง (ไม่มีบัญชี ไม่มีคนจ่ายแทน) ที่บัญชีนี้รับเป็นของตัวเองได้ */
function hkCanBind_(b, m, uid) {
  return !!uid && !m.uid && m.out && !m.by && !b.poolRole && b.payer.uid !== uid && !b.members.some(x => x.uid === uid || x.k === uid);
}
/** ผูกแถวชื่อที่พิมพ์เองเข้ากับบัญชี LINE · เปลี่ยนคีย์ทุกจุดที่อ้างถึง (เมนู, รายการย่อย, ค้างกันของเจ้าของ) */
function hkBind_(b, m, uid) {
  const ok = m.k, swap = arr => (arr || []).map(k => k === ok ? uid : k);
  m.uid = uid; m.k = uid; m.out = false;
  (b.items || []).forEach(it => { it.who = swap(it.who); });
  (b.parts || []).forEach(pt => {
    ['sh', 'u'].forEach(f => { if (pt[f] && Object.prototype.hasOwnProperty.call(pt[f], ok)) { pt[f][uid] = pt[f][ok]; delete pt[f][ok]; } });
    (pt.items || []).forEach(it => { it.who = swap(it.who); });
  });
  if (b.owe && b.owe.debts && Object.prototype.hasOwnProperty.call(b.owe.debts, ok)) { b.owe.debts[uid] = b.owe.debts[ok]; delete b.owe.debts[ok]; }
}
/** (ในล็อก) จำคนในกลุ่ม · คนที่เพิ่งรู้จัก = ผูกชื่อเดียวกันที่พิมพ์ไว้ในบิลที่ยังเปิด */
function grpLearn_(gid, add) {
  const c = grpCfg_(), g = c[gid];
  if (!g) return;
  g.seen = g.seen || {};
  const fresh = [];
  Object.keys(add || {}).forEach(u => { if (!u || !add[u]) return; if (!g.seen[u]) fresh.push(u); delete g.seen[u]; g.seen[u] = add[u]; });
  grpCfgSave_(c);
  if (!fresh.length) return;
  const users = hkUsers_();
  fresh.forEach(u => { try { hkClaim_(gid, u, add[u], (users[u] || {}).name); } catch (e) { console.warn('grpLearn: ' + e); } });
}
/** ✋ นี่คือฉัน: รับชื่อที่คนจ่ายก่อนพิมพ์ไว้ (ชื่อไม่ตรงกับชื่อ LINE) มาเป็นของตัวเอง */
function hkClaimOne_(me, grp, p) {
  if (!grp) throw new Error('เปิดหน้านี้จากการ์ดในกลุ่มก่อนนะครับ');
  const b = hkGet_(p.b, grp);
  if (b.status !== 'open') throw new Error('บิลนี้ปิดไปแล้ว');
  const m = b.members.find(x => x.k === String(p.k || ''));
  if (!m || !hkCanBind_(b, m, me.uid)) throw new Error('ชื่อนี้มีเจ้าของแล้ว หรือคุณอยู่ในบิลนี้อยู่แล้ว');
  // 🔐 รับชื่อคนอื่น = ส่งคำขอให้คนจ่ายก่อนยืนยันก่อน (เดิมรับได้ทันที)
  m.claimReq = { uid: me.uid, name: me.disp || '', at: stamp_() };
  grpSave_(b);
  try { const pu = b.payer.uid; if (pu && pu !== props.getProperty('LINE_USER_ID')) frNotifyCard_(pu, hkClaimCard_(b, m, me.disp || 'เพื่อน', false)); else push_('✋ ' + (me.disp || 'เพื่อน') + ' บอกว่าแถว "' + m.name + '" ในบิล ' + b.title + ' คือเขา · เปิดหน้าติดตามบิลเพื่อยืนยัน'); } catch (e) {}
  return { claimed: '📨 ส่งคำขอให้ ' + b.payer.name + ' ยืนยันแล้ว ยืนยันแล้วยอดจะขึ้นเป็นของคุณ', home: hkHome_(me, grp) };
}
/** ✋ "นี่คือฉัน" (#6 แมวโผล่กำแพงใต้ไฟถนน): ok=false แจ้งคนจ่ายก่อน · ok=true แจ้งคนขอว่ายอดเป็นของเขาแล้ว */
function hkClaimCard_(b, m, who, ok) {
  const url = hkUrl_(grpEnsureTok_(b.gid) || '', b.id);
  return ok ? oaCard_({ theme: 'night', hero: '6-1', alt: 'ยอด ' + grpB_(m.amtS) + ' ในบิล ' + b.title + ' เป็นของคุณแล้ว', kicker: 'ใช่แล้ว!', title: '👌 ยอด ' + grpB_(m.amtS) + ' ในบิล ' + b.title + ' เป็นของคุณแล้ว', sub: b.payer.name + ' ยืนยันแล้ว จ่ายได้เลยในหน้ายอดของฉัน',
      body: [{ t: 'big', l: 'ต้องจ่าย ' + b.payer.name, v: grpB_(m.amtS), tone: 'out' }], btns: [{ label: 'ดูยอดและสแกนจ่าย', action: { type: 'uri', uri: url } }] })
    : oaCard_({ theme: 'night', hero: '6', alt: who + ' บอกว่าแถว ' + m.name + ' คือเขา', kicker: 'ใครคือ ' + m.name + '?', title: who + ' บอกว่าแถว "' + m.name + '" ในบิล ' + b.title + ' คือเขา', sub: 'คุณเป็นคนจ่ายก่อน ยืนยันในหน้าติดตามบิล ยอดจะย้ายไปอยู่กับ ' + who,
      body: [{ t: 'kv', r: [['ชื่อในบิล', m.name], ['บัญชี LINE', who], ['ยอด', grpB_(m.amtS)]] }], btns: [{ label: 'เปิดหน้าติดตามบิล', action: { type: 'uri', uri: url } }] });
}
/** คนจ่ายก่อนยืนยัน/ไม่ยืนยัน คำขอ "นี่คือฉัน" */
function hkClaimOk_(me, b, p) {
  if (b.payer.uid !== me.uid) throw new Error('เฉพาะคนจ่ายก่อนยืนยันได้');
  const m = b.members.find(x => x.k === String(p.k || ''));
  if (!m || !m.claimReq) throw new Error('ไม่พบคำขอนี้แล้ว');
  const req = m.claimReq; delete m.claimReq;
  if (p.ok) {
    if (!hkCanBind_(b, m, req.uid)) { grpSave_(b); throw new Error('แถวนี้มีเจ้าของแล้ว หรือคนนี้อยู่ในบิลแล้ว'); }
    const was = m.name; hkBind_(b, m, req.uid); m.name = req.name || was;
    try { frNotifyCard_(req.uid, hkClaimCard_(b, m, was, true)); } catch (e) {}
  }
  grpSave_(b);
  return { bill: hkView_(b, me) };
}
/** ชื่อที่พิมพ์ไว้ในบิลที่ยังเปิดของกลุ่มนี้ ที่คนเปิดเว็บรับเป็นของตัวเองได้ */
function hkUnclaimed_(gid, uid, rows) {
  const out = [];
  (rows ? rows.filter(b => b.gid === gid && b.status === 'open') : grpBills_(gid)).forEach(b => b.members.forEach(m => { if (hkCanBind_(b, m, uid) && m.st === 'wait') out.push({ b: b.id, k: m.k, name: m.name, amtS: m.amtS, title: b.title, payer: b.payer.name, date: b.date || '' }); }));
  return out.slice(0, 12);
}

/* ===================== ลงหน้าค้างกัน/รายจ่ายของเจ้าของ ===================== */
/** บิลหลายรายการ: จดรายจ่ายส่วนของเราแยกตามหมวดของแต่ละรายการ (ks = แถวที่เป็นของเรา, 'me' = เราเป็นคนจ่ายก่อน) */
function grpSelfMoney_(b, ks, suffix) {
  const by = {}, all = moneyAll_();
  b.parts.forEach(pt => {
    const v = ks.reduce((a, k) => a + ((pt.sh || {})[k] || 0), 0);
    if (!v) return;
    const cat = HK_CAT_MONEY[pt.cat] || moneyGuessCat_('out', pt.name, all) || 'อาหาร';
    const g = by[cat] = by[cat] || { s: 0, names: [] };
    g.s += v; g.names.push(pt.name);
  });
  const cats = Object.keys(by);
  return cats.map(cat => moneySave_({ type: 'out', date: b.date, amount: by[cat].s / 100, note: b.title + (cats.length > 1 ? ': ' + by[cat].names.join(', ') : '') + suffix, cat: cat }).id);
}
/** 🧾 หมวดในแอปของบิลกลุ่ม (ทั้งบิล หรือของแถว k ในบิลหลายรายการ = รายการที่ยอดมากสุด) */
function grpMoneyCat_(b, k) {
  if (b.parts && k) { let best = null, v = 0; b.parts.forEach(pt => { const x = (pt.sh || {})[k] || 0; if (x > v) { v = x; best = pt; } }); if (best) return HK_CAT_MONEY[best.cat] || moneyGuessCat_('out', best.name, moneyAll_()) || 'อาหาร'; }
  return HK_CAT_MONEY[b.cat] || moneyGuessCat_('out', b.title, moneyAll_()) || 'อาหาร';
}
/** 🤝 แถวที่เจ้าของจ่ายแทนคนอื่น (เจ้าของเลือก 14 ธ.ค. 2569): ไม่นับเป็นรายจ่ายของเรา = ค้างกัน "X ค้างเรา" ติดหมวดของบิล (ไม่ทวงแล้ว = จดรายจ่ายหมวดนั้น) */
const grpOwnRow_ = (m, owner) => m.uid === owner && (!m.by || m.by.uid === owner);
function grpCoverDebts_(b, owner, docs, date) {
  const cover = {}, list = [];
  b.members.filter(m => grpResp_(m) === owner && !grpOwnRow_(m, owner) && m.amtS > 0).forEach(m => {
    const d = { id: oweId_(), kind: 'debt', person: owePerson_(m.name, docs), dir: 'they', amount: m.amtS / 100, date: date, title: b.title + ' (เราจ่ายแทน)', cat: grpMoneyCat_(b, m.k), gbill: b.id, gcover: m.k, payments: [], status: 'open', created: date };
    cover[m.k] = d.id; list.push(d);
  });
  return { cover: cover, list: list };
}
function grpOweCreate_(b) {
  const owner = props.getProperty('LINE_USER_ID');
  if (!owner) return null;
  if (b.noOwe) return null;   // 🏦 ลงกอง / เติมกอง = แค่ย้ายเงิน ไม่ใช่รายจ่าย ไม่จดในแอป
  if (b.poolRole === 'spend') {   // 🏦 บิลที่จ่ายจากกอง: จดรายจ่ายเฉพาะส่วนของเรา ไม่มีใครค้างใคร
    const own = b.members.filter(m => grpOwnRow_(m, owner)), cv = grpCoverDebts_(b, owner, oweAll_(), b.date);
    if (cv.list.length) oweSave_(cv.list);
    const selfS = (b.payer.uid === owner ? b.payer.shareS || 0 : 0) + grpSum_(own);
    if (!selfS) return cv.list.length ? { cover: cv.cover } : null;
    const suf = ' (กองกลาง' + (b.poolName ? ' ' + b.poolName : '') + ') · ส่วนของฉัน';
    if (b.parts) return { money: grpSelfMoney_(b, (b.payer.uid === owner ? ['me'] : []).concat(own.map(m => m.k)), suf), cover: cv.cover };
    const mm = moneySave_({ type: 'out', date: b.date, amount: selfS / 100, note: b.title + suf, cat: grpMoneyCat_(b) });
    return { money: mm.id, cover: cv.cover };
  }
  const date = b.date, docs = oweAll_();
  const tag = m => m.by ? ' (ของ' + m.name + ')' : '';
  if (b.payer.uid === owner) {
    const sid = oweId_(), debts = {}, list = [];
    let selfS = b.payer.shareS || 0;
    const cv = grpCoverDebts_(b, owner, docs, date);   // 🤝 เราจ่ายแทนใคร = เขาค้างเรา (ไม่ใช่รายจ่ายของเรา)
    b.members.forEach(m => {
      if (grpResp_(m) === owner) { if (grpOwnRow_(m, owner)) selfS += m.amtS; return; }
      const d = { id: oweId_(), kind: 'debt', person: owePerson_(m.by ? m.by.name : m.name, docs), dir: 'they', amount: m.amtS / 100, date: date, title: b.title + tag(m), splitId: sid, gbill: b.id, payments: [], status: 'open', created: date };
      debts[m.k] = d.id; list.push(d);
    });
    const people = ['ฉัน'].concat([...new Set(list.map(d => d.person))]);
    const shares = { 'ฉัน': selfS / 100 };
    list.forEach(d => { shares[d.person] = Math.round(((shares[d.person] || 0) + d.amount) * 100) / 100; });
    const sp = { id: sid, kind: 'split', title: b.title, cat: b.cat || '', date: date, people: people, total: b.totalS / 100, via: 'line-group', gbill: b.id,
      bills: [{ id: oweId_(), title: '', payer: 'ฉัน', method: 'custom', total: String(b.totalS / 100), who: people.slice(), custom: shares, items: [], svc: false, vat: false, disc: '', shares: shares, sum: b.totalS / 100 }],
      transfers: list.map(d => ({ from: d.person, to: 'ฉัน', amount: d.amount, done: false })) };
    cv.list.forEach(d => { if (people.indexOf(d.person) < 0) people.push(d.person); shares[d.person] = Math.round(((shares[d.person] || 0) + d.amount) * 100) / 100; sp.transfers.push({ from: d.person, to: 'ฉัน', amount: d.amount, done: false, cover: true }); });
    let mid = '';
    if (selfS) {
      const suf = ' (กลุ่ม) · ส่วนของฉัน';
      if (b.parts) { mid = grpSelfMoney_(b, ['me'].concat(b.members.filter(m => grpOwnRow_(m, owner)).map(m => m.k)), suf); sp.moneyId = mid[0] || ''; }
      else { const mm = moneySave_({ type: 'out', date: date, amount: selfS / 100, note: b.title + suf, cat: grpMoneyCat_(b) }); mid = mm.id; sp.moneyId = mid; }
    }
    oweSave_([sp].concat(list, cv.list));
    return { split: sid, debts: debts, money: mid, cover: cv.cover };
  }
  const mine = b.members.filter(m => grpResp_(m) === owner);
  if (!mine.length) return null;
  const amt = grpSum_(mine), own = mine.filter(m => grpOwnRow_(m, owner)), ownS = grpSum_(own);   // ค้างคนจ่ายก่อนเต็มยอดที่เราดูแล · รายจ่ายเฉพาะแถวของเราเอง
  const d = { id: oweId_(), kind: 'debt', person: owePerson_(b.payer.name, docs), dir: 'me', amount: amt / 100, date: date, title: b.title, cat: grpMoneyCat_(b), gbill: b.id, payments: [], status: 'open', created: date };
  const cv = grpCoverDebts_(b, owner, docs, date);
  const suf = ' (กลุ่ม) · ส่วนของฉัน (' + b.payer.name + ' จ่ายก่อน)';
  const money = !ownS ? [] : b.parts ? grpSelfMoney_(b, own.map(m => m.k), suf) : moneySave_({ type: 'out', date: date, amount: ownS / 100, note: b.title + suf, cat: grpMoneyCat_(b) }).id;
  d.moneyId = [].concat(money)[0] || '';
  oweSave_([d].concat(cv.list));
  const debts = {};
  mine.forEach(m => { debts[m.k] = d.id; });
  return { debts: debts, money: money, mine: true, cover: cv.cover };
}

function grpOwePay_(b, m) {
  if (!b.owe || !b.owe.debts) return;
  const id = b.owe.debts[m.k];
  if (!id) return;
  if (b.owe.mine && b.members.some(x => b.owe.debts[x.k] === id && x.st === 'wait')) return;   // เราค้างเขา: ปิดเมื่อแจ้งโอนครบทุกแถวของเรา
  const all = oweAll_(), d = all.find(x => x.id === id);
  if (!d || oweLeftS_(d) <= 0) return;
  const pid = oweId_();
  d.payments = (d.payments || []).concat([{ id: pid, date: todayStr_(), amount: oweLeftS_(d) / 100, via: m.via === 'cash' ? 'เงินสด (แจ้งในกลุ่ม LINE)' : 'โอน (แจ้งในกลุ่ม LINE)', gk: m.k }]);
  d.status = 'done';
  b.members.forEach(x => { if (b.owe.debts[x.k] === id) x.owePay = pid; });
  const docs = [d];
  if (b.owe.split) {
    const sp = all.find(x => x.id === b.owe.split);
    if (sp && sp.transfers) { const t = sp.transfers.find(x => x.from === d.person && !x.done && Math.abs(x.amount - d.amount) < 0.005) || sp.transfers.find(x => x.from === d.person && !x.done); if (t) { t.done = true; docs.push(sp); } }
  }
  oweSave_(docs);
}

/** แอปจดรับคืนครบ (ค้างกันที่มาจากบิลกลุ่ม · เพื่อนค้างเรา) → แถวในบิลเป็น ok (เดิมในกลุ่มยังรอ บอทยังทวงเพื่อน) */
function oweSyncGroup_(docs) {
  (docs || []).filter(d => d.kind === 'debt' && d.gbill && d.dir === 'they' && oweLeftS_(d) <= 0 && d.status === 'done').forEach(d => {
    const b = grpBill_(d.gbill); if (!b || !b.owe || !b.owe.debts || b.status === 'void') return;
    const list = b.members.filter(m => b.owe.debts[m.k] === d.id && m.st !== 'ok');
    if (!list.length) return;
    list.forEach(m => { m.owePay = m.owePay || 'app'; if (!m.via) m.via = 'app'; });
    grpSetSt_(b, list, 'ok');
  });
  // ↩️ ลบ/แก้รายการรับคืนในแอปจนยังค้างอยู่ → แถวที่ติ๊กเพราะแอป (owePay 'app') กลับเป็นยังไม่จ่าย (เดิมบิลในกลุ่มยังขึ้นได้เงินแล้ว)
  (docs || []).filter(d => d.kind === 'debt' && d.gbill && d.dir === 'they' && d.status !== 'void' && oweLeftS_(d) > 0).forEach(d => {
    const b = grpBill_(d.gbill); if (!b || !b.owe || !b.owe.debts || b.status === 'void') return;
    // ติ๊กเพราะได้เงินในกลุ่ม แต่ระบบใส่ยอดแค่ส่วนที่เหลือตอนนั้น (มีรายการคืนในแอปอยู่ก่อน) → เติมยอดที่ระบบใส่ให้ครบ (ในกลุ่มยืนยันว่าได้เงินครบแล้ว)
    const sys = b.members.find(m => b.owe.debts[m.k] === d.id && m.st === 'ok' && m.owePay && m.owePay !== 'app');
    const sp = sys && (d.payments || []).find(x => x.id === sys.owePay);
    if (sp) { sp.amount = Math.round((Number(sp.amount) || 0) * 100 + oweLeftS_(d)) / 100; d.status = 'done'; oweSave_([d]); return; }
    const list = b.members.filter(m => b.owe.debts[m.k] === d.id && m.st === 'ok' && m.owePay === 'app');
    if (!list.length) return;
    list.forEach(m => { delete m.owePay; if (m.via === 'app') delete m.via; });
    grpSetSt_(b, list, 'wait');
  });
}
/** 🛡 แถวที่ติ๊กเพราะเจ้าของจดรับคืนในแอป: ยกเลิก/ตีกลับในเว็บไม่ได้ (ไม่งั้นบิลว่ายังไม่จ่าย แต่แอปว่าคืนครบ) */
function grpAppPaidGuard_(list) {
  const x = list.find(m => m.st === 'ok' && m.owePay === 'app');
  if (x) throw new Error('จดรับคืนจาก ' + (x.by ? x.by.name : x.name) + ' ในแอปแมวกวักไว้แล้ว ถ้ายังไม่ได้เงินจริง ลบรายการรับคืนในแอป (ค้างกัน) แล้วบิลนี้จะกลับเป็นยังไม่จ่ายเอง');
}
let GRP_CARRY = null;
const HK_EDIT_KEEP = ['paidAt', 'slipTime', 'via', 'slipHash', 'slipRef', 'slipRefP', 'auto', 'slipAmt', 'slipWant', 'slipWhy', 'slipFrom', 'slipTo', 'slipO', 'rej', 'rejSlips', 'defer', 'deferAt', 'tk', 'netAmt', 'netId', 'byPay'];
/** แก้บิล: ใส่รายการคืนที่จดเองไว้กลับเข้ารายการค้างกันใหม่ของแถวเดิม */
function grpOweCarry_(b) {
  const c = GRP_CARRY; GRP_CARRY = null;
  if (!c || !b.owe) return;
  const all = oweAll_(), save = {};
  Object.keys(c).filter(k => /^c:/.test(k)).forEach(k => { const id = (b.owe.cover || {})[k.slice(2)], d = id && (save[id] || all.find(x => x.id === id)); if (!d) return; d.payments = c[k].pays; if (c[k].st === 'forgiven') { d.status = 'forgiven'; d.moneyId = c[k].money; } else d.status = oweLeftS_(d) <= 0 ? 'done' : 'open'; save[id] = d; });
  Object.keys(c).filter(k => !/^c:/.test(k)).forEach(k => { const id = (b.owe.debts || {})[k], d = id && (save[id] || all.find(x => x.id === id)); if (!d) return; d.payments = (d.payments || []).concat(c[k].filter(p => !(d.payments || []).some(q => q.id === p.id))); if (oweLeftS_(d) <= 0) d.status = 'done'; save[id] = d; });
  const docs = Object.values(save); if (docs.length) oweSave_(docs);
}
/** ↩️ ยกเลิกการจ่ายที่ระบบใส่ให้ (คนจ่ายก่อนกดยกเลิก "ได้เงินแล้ว") → ค้างกันในแอปกลับมาเปิด */
function grpOweUnpay_(b, m) {
  const pid = m.owePay; if (!pid || !b.owe || !b.owe.debts) return;
  const id = b.owe.debts[m.k];
  b.members.forEach(x => { if (x.owePay === pid) delete x.owePay; });
  const all = oweAll_(), d = all.find(x => x.id === id);
  if (!d) return;
  const before = (d.payments || []).length;
  d.payments = (d.payments || []).filter(x => x.id !== pid);
  if (d.payments.length === before) return;
  if (d.status === 'done' && oweLeftS_(d) > 0) d.status = 'open';
  const docs = [d];
  if (b.owe.split) {
    const sp = all.find(x => x.id === b.owe.split);
    if (sp && sp.transfers) { const t = sp.transfers.find(x => x.from === d.person && x.done); if (t) { t.done = false; docs.push(sp); } }
  }
  oweSave_(docs);
}

function grpOweVoid_(b, edit) {
  if (!b.owe) return;
  const ids = [...new Set(Object.values(b.owe.debts || {}).concat(Object.values(b.owe.cover || {})))];
  // แก้บิล: เก็บรายการคืนที่จดเองในแอปไว้ตามแถว (k) → grpOweCarry_ ใส่ต่อให้รายการใหม่ (เดิมไปค้างในรายการ "(บิลถูกลบ)")
  if (edit) {
    const all = oweAll_(), byId = {}; all.forEach(d => { byId[d.id] = d; });
    GRP_CARRY = {};
    Object.keys(b.owe.debts || {}).forEach(k => { const d = byId[b.owe.debts[k]]; const man = d ? (d.payments || []).filter(x => !x.gk && !/แจ้งในกลุ่ม LINE/.test(String(x.via || ''))) : []; if (man.length) GRP_CARRY[k] = man; });
    Object.keys(b.owe.cover || {}).forEach(k => { const d = byId[b.owe.cover[k]]; if (d && (d.payments || []).length) GRP_CARRY['c:' + k] = { pays: d.payments, st: d.status, money: d.moneyId || '' }; });   // 🤝 รับคืนจากคนที่เราจ่ายแทน / ไม่ทวงแล้ว ติดไปบิลที่แก้
    const delAll = ids.slice(); if (b.owe.split) delAll.push(b.owe.split);
    if (delAll.length) oweDelete_(delAll);
    [].concat(b.owe.money || []).forEach(id => { try { moneyDelete_(id); } catch (e) {} });
    b.owe = null;
    return;
  }
  // 🧾 รายการที่มีการคืนเงินแล้ว = เก็บเป็นประวัติ (status void) ไม่ลบทิ้ง · ที่ยังไม่มีใครคืน = ลบได้
  // แก้บิล: เงินที่ระบบใส่ให้จากในกลุ่ม (gk / "แจ้งในกลุ่ม LINE") จะใส่ใหม่ให้เอง → ลบได้ · เก็บเฉพาะที่จดคืนเองในแอป
  const manual = d => (d.payments || []).some(x => !x.gk && !/แจ้งในกลุ่ม LINE/.test(String(x.via || '')));
  const keep = oweAll_().filter(d => ids.indexOf(d.id) > -1 && (edit ? manual(d) : (d.payments || []).length));
  if (keep.length) oweSave_(keep.map(d => Object.assign(d, { status: 'void', voidAt: todayStr_(), title: (d.title || 'บิลกลุ่ม') + ' (บิลถูกลบ)' })));
  const del = ids.filter(id => !keep.some(d => d.id === id));
  if (b.owe.split) del.push(b.owe.split);
  if (del.length) oweDelete_(del);
  // เราค้างเขาแล้วจ่ายไปแล้ว แต่เขาลบบิล = เงินออกไปจริง → เก็บรายจ่ายไว้ (เดิมรายจ่ายหายจากบัญชี)
  if (b.owe.mine && keep.length) { try { pushCard_(oaCard_({ theme: 'peach', hero: '19', alt: 'บิล ' + b.title + ' ถูกลบในกลุ่ม แต่คุณจ่ายไปแล้ว', kicker: 'บิลถูกลบในกลุ่ม', title: '🧾 บิล  + cut_(b.title, 40) +  ถูกลบ แต่คุณจ่ายไปแล้ว', sub: 'รายจ่ายยังเก็บไว้ในแอป ถ้าได้เงินคืน จดรับคืนได้เลย', btns: [{ label: 'เปิดค้างกันในแอป', action: { type: 'uri', uri: HK_WEB + 'money.html#owe' } }] })); } catch (e) {} }   // #19 ขวดข้อความลอยน้ำ
  else [].concat(b.owe.money || []).forEach(id => { try { moneyDelete_(id); } catch (e) {} });
  b.owe = null;
}

/* ===================== แอปเล็ก (LIFF) API: hk_* ===================== */
/** ตรวจ ID token กับ LINE → {uid, name} */
function hkAuth_(idt, at) {
  idt = String(idt || '');
  if (/^dev:/.test(idt)) {   // 🧪 โหมดทดสอบนอกไลน์: ใช้ได้เฉพาะไอดีปลอมที่สั้นกว่าของจริง (ของจริง U+32 ตัว = สวมรอยคนจริงไม่ได้) และปิดเองใน 24 ชม.
    if (!hkDevOn_() || !/^dev:U[0-9a-f]{4,16}$/.test(idt)) throw new Error('โหมดทดสอบปิดอยู่');
    return { uid: idt.slice(4), name: 'ทดสอบ ' + idt.slice(-4) };
  }
  if (!idt) throw new Error('เปิดจากในไลน์เท่านั้นครับ');
  const cache = CacheService.getScriptCache();
  const key = 'idt:' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, idt)).slice(0, 40);
  const hit = cache.get(key);
  if (hit) return JSON.parse(hit);
  const ch = props.getProperty('LIFF_CHANNEL');
  if (!ch) throw new Error('ยังไม่ได้ตั้งค่าแอปหารกัน');
  const res = UrlFetchApp.fetch('https://api.line.me/oauth2/v2.1/verify', { method: 'post', payload: { id_token: idt, client_id: ch }, muteHttpExceptions: true });
  if (res.getResponseCode() !== 200) {   // 🔁 ID token หมดอายุ (เปิดเว็บค้างเกิน ~1 ชม.) → ใช้ access token ของ LIFF แทน (อยู่ได้จนปิดหน้าต่าง LINE)
    const u2 = at ? hkAuthAt_(String(at), ch) : null;
    if (u2) return u2;
    throw new Error('เข้าสู่ระบบ LINE หมดอายุ ปิดแล้วเปิดใหม่อีกครั้ง');
  }
  const j = JSON.parse(res.getContentText());
  const u = { uid: String(j.sub), name: String(j.name || '').slice(0, 40) };
  const ttl = Math.floor((Number(j.exp) * 1000 - Date.now()) / 1000) - 60;
  if (ttl > 60) cache.put(key, JSON.stringify(u), Math.min(3000, ttl));
  return u;
}

/** access token ของ LIFF → {uid, name} · ต้องออกให้ช่อง LIFF ของเราเท่านั้น (client_id ตรง) · แคชตามอายุที่เหลือ ≤50 นาที */
function hkAuthAt_(at, ch) {
  if (!/^[A-Za-z0-9._~+\/=-]{20,400}$/.test(at)) return null;
  const cache = CacheService.getScriptCache();
  const key = 'iat:' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, at)).slice(0, 40);
  const hit = cache.get(key); if (hit) return JSON.parse(hit);
  const v = UrlFetchApp.fetch('https://api.line.me/oauth2/v2.1/verify?access_token=' + encodeURIComponent(at), { muteHttpExceptions: true });
  if (v.getResponseCode() !== 200) return null;
  const j = JSON.parse(v.getContentText());
  if (String(j.client_id) !== String(ch) || !(Number(j.expires_in) > 0)) return null;
  const p = UrlFetchApp.fetch('https://api.line.me/v2/profile', { headers: { Authorization: 'Bearer ' + at }, muteHttpExceptions: true });
  if (p.getResponseCode() !== 200) return null;
  const pr = JSON.parse(p.getContentText());
  if (!/^U[0-9a-f]{32}$/.test(String(pr.userId || ''))) return null;
  const u = { uid: String(pr.userId), name: String(pr.displayName || '').slice(0, 40) };
  const ttl = Math.min(3000, Number(j.expires_in) - 60);
  if (ttl > 60) cache.put(key, JSON.stringify(u), ttl);
  return u;
}
/** 🧪 HK_DEV=1 เปิดได้ครั้งละไม่เกิน 24 ชม. (จำเวลาเปิดใน HK_DEV_SINCE แล้วปิดเอง กันลืมเปิดค้าง) */
function hkDevOn_() {
  if (props.getProperty('HK_DEV') !== '1') return false;
  const since = Number(props.getProperty('HK_DEV_SINCE') || 0), now = Date.now();
  if (!since) { props.setProperty('HK_DEV_SINCE', String(now)); return true; }
  if (now - since > 86400000) { props.deleteProperty('HK_DEV'); props.deleteProperty('HK_DEV_SINCE'); return false; }
  return true;
}

/** กลุ่มจาก token ในลิงก์ + เช็กว่าเป็นสมาชิกจริง */
function hkGroup_(tok, uid) {
  tok = String(tok || '');
  if (!/^[A-Za-z0-9]{16,40}$/.test(tok)) return null;
  const c = grpCfg_(), gid = Object.keys(c).find(k => c[k].tok === tok);
  if (!gid || !c[gid].on) throw new Error('กลุ่มนี้ปิดหารกันไว้ หรือลิงก์เก่าแล้ว พิมพ์ หาร ในกลุ่มเพื่อเปิดใหม่');
  const cache = CacheService.getScriptCache(), ck = 'gm:' + gid.slice(-12) + uid.slice(-12);
  let nm = cache.get(ck);
  if (!nm) {
    if (/^U[0-9a-f]{4,16}$/.test(uid) && hkDevOn_() && (c[gid].seen || {})[uid]) nm = c[gid].seen[uid];
    else {
      const p = grpProfile_(gid, c[gid].type === 'room' ? 'room' : 'group', uid);
      if (!p) throw new Error('คุณไม่ได้อยู่ในกลุ่มนี้');
      nm = p.displayName || 'เพื่อน';
    }
    cache.put(ck, nm, 21600);
  }
  return { gid: gid, g: c[gid], lineName: nm };
}

/** เส้นทางหลักของแอปเล็ก (doPost เรียกก่อนเช็ก key) */
function hkApi_(body) {
  // 🔐 ช่องที่ขึ้นต้น __ เป็นของที่หลังบ้านคำนวณเอง (ผลอ่านสลิป ฯลฯ) → ทิ้งของที่ส่งมาจากเครื่อง (เดิมปลอมผลตรวจสลิปได้)
  Object.keys(body || {}).forEach(k => { if (/^__/.test(k)) delete body[k]; });
  if (String(body.action) === 'hk_err') {   // 🐞 error จากเว็บหารในกลุ่ม → ErrLog (นอกล็อก) · ยังไม่ได้ล็อกอิน LINE ก็ส่งได้ แต่รวมกันไม่เกิน 100/วัน · ล็อกอินแล้ว ≤20/คน/วัน
    let who = 'w:?';
    try { if (body.idt) who = 'w:' + hkAuth_(body.idt, body.iat).uid.slice(-6); } catch (e) { }
    if (aiTake_(who === 'w:?' ? 'cew:' + todayStr_() : 'ce:' + who + todayStr_(), who === 'w:?' ? 100 : 20)) clientErr_(body, who);
    return {};
  }
  const me = hkAuth_(body.idt, body.iat);
  const a = String(body.action);
  adminSeen_(me.uid);   // 🛡 วันล่าสุดที่เปิดเว็บ (หน้าผู้ดูแล)
  if (a === 'hk_read' && adminOff_(me.uid)) throw new Error('บัญชีนี้ใช้ AI ไม่ได้ ใส่ยอดเองได้เลย');
  if (a === 'hk_read') { aiNeed_(me.uid); return hkRead_(me, body); }   // AI ช้า: นอกล็อก
  if (a === 'hk_fx') return hkFxRate_(body.code);
  if (a === 'hk_feedback_mine') return fbMine_(me.uid);   // 📋 เรื่องที่ฉันแจ้ง (อ่านอย่างเดียว นอกล็อก)
  if (a === 'hk_fb_seen') return fbNewsSeen_(me.uid);   // 📣 เห็นข่าวเรื่องที่แจ้งแล้ว
  if (a === 'hk_feedback') { const u0 = hkUsers_()[me.uid] || {}; return fbSave_(body, { src: 'web', uid: me.uid, name: u0.nick || me.name || u0.name || '', grp: body.g ? '1' : '' }); }   // 💬 แจ้งปัญหา นอกล็อก (appendRow)    // 💱 ดึงเรตวันนี้ (กดเอง) นอกล็อก
  const grp = body.g ? hkGroup_(body.g, me.uid) : null;
  if (a === 'hk_snd_slip') {   // 🧾 คนจ่ายก่อนกด "จำชื่อจากสลิป" (สลิปที่ส่งมาก่อนระบบจำชื่อ) · อ่าน AI นอกล็อก
    const b0 = hkGet_(body.b, grp), m0 = b0.members.find(m => m.k === String(body.k || ''));
    if (b0.payer.uid !== me.uid) throw new Error('ทำได้เฉพาะ ' + b0.payer.name + ' (คนจ่ายก่อน)');
    if (!m0 || !m0.slip) throw new Error('แถวนี้ไม่มีสลิป');
    aiNeed_(me.uid);
    const sw = m0.by ? m0.by.uid : m0.uid;   // 🤝 สลิปเป็นของคนโอน ต้องได้รับอนุญาตจากเขาด้วย
    if (sw && !aiOk_(sw)) throw new Error('เจ้าของสลิปยังไม่ได้อนุญาตให้ AI อ่าน ใส่ชื่อหรือกดยืนยันเองได้เลย');
    if (!aiTake_('hks:' + me.uid.slice(-16) + todayStr_(), 20)) throw new Error('วันนี้อ่านสลิปครบโควตาแล้ว ลองพรุ่งนี้');
    body.__slip = hkSlipRead_(DriveApp.getFileById(m0.slip).getBlob().getBytes());
  }
  if (a === 'hk_fr') fdPrep_(me, body);   // 🔍 สลิปแจ้งคืนเพื่อน (Friend.gs)
  if (a === 'hk_paid' && body.slip) {   // 🧾 อ่านสลิปนอกล็อก แล้วตัดสินในล็อก
    // 🔐 เช็กก่อนเรียก AI: ต้องเป็นคนในบิลที่ยังค้าง + ไม่เกินวันละ 20 สลิปต่อคน (เดิมใครก็ส่งรูปให้ AI อ่านได้ไม่จำกัด)
    const b0 = hkGet_(body.b, grp);
    if (b0.payer.uid !== me.uid && grpMine_(b0, me.uid, '').some(m => m.st !== 'ok')) {
      const ck = 'hks:' + me.uid.slice(-16) + todayStr_();
      body.__bytes = Utilities.base64Decode(String(body.slip));
      if (body.__bytes.length > 4 * 1024 * 1024) throw new Error('รูปสลิปใหญ่เกินไป');
      body.__hash = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, body.__bytes).map(x => ((x + 256) % 256).toString(16).padStart(2, '0')).join('').slice(0, 32);
      if (!aiOk_(me.uid)) body.__noai = 1;
      else if (!adminOff_(me.uid) && (me.uid === props.getProperty('LINE_USER_ID') || (() => { try { aiReserveOk_(); return true; } catch (e) { return false; } })()) && aiTake_(ck, 20)) { body.__slip = hkSlipRead_(body.__bytes); }
    }
  }
  let more = null;   // รายชื่อทั้งกลุ่ม (ดึงนอกล็อก)
  if (grp && a === 'hk_home') more = grpMemberNames_(grp.gid, grp.g.type, grp.g.seen);
  // ⚡ อ่านอย่างเดียว + ไม่มีอะไรต้องบันทึก (ชื่อ/รายชื่อกลุ่มเหมือนเดิม) → ไม่ต้องรอล็อกรวม (รอบเตือน/คำขออื่นถือล็อกอยู่ก็เปิดได้ทันที)
  if (!more && /^hk_(home|bill|pool|gsum|net|slipq)$/.test(a)) {
    const u0 = hkUsers_()[me.uid];
    const ln = me.name || (grp && grp.lineName) || (u0 && u0.name) || '';
    const disp = (u0 && u0.nick) || ln || 'เพื่อน';
    if (u0 && u0.name === ln && (!grp || (grp.g.seen || {})[me.uid] === disp)) { me.disp = disp; return hkRoute_(a, me, grp, body); }
  }
  PODIUM_DEFER = !!body.inChat && /^hk_(ok|paid)$/.test(a); PODIUM_OUT = null;
  const out = grpLocked_(null, () => {
    const users = hkUsers_();
    const meU = users[me.uid] || {};
    const lineName = me.name || (grp && grp.lineName) || meU.name || '';
    if (!users[me.uid] || meU.name !== lineName) hkUserSave_(me.uid, { name: lineName });
    me.disp = meU.nick || lineName || 'เพื่อน';
    if (grp) {   // เปิดแอปจากกลุ่ม = ชื่อขึ้นให้เพื่อนเลือกตอนหาร
      const c = grpCfg_(), g = c[grp.gid];
      const isNew = g && !(g.seen || {})[me.uid];
      if (g && ((g.seen || {})[me.uid] !== me.disp || more)) { g.seen = Object.assign(g.seen || {}, more || {}); g.seen[me.uid] = me.disp; grpCfgSave_(c); grp.g = g; }
      if (isNew) { try { hkClaim_(grp.gid, me.uid, me.disp, lineName); } catch (e) { console.warn('claim: ' + e); } }
    }
    return hkRoute_(a, me, grp, body);
  });
  if (PODIUM_OUT && out) out.podium = PODIUM_OUT;
  PODIUM_DEFER = false; PODIUM_OUT = null;
  return out;
}
function hkRoute_(a, me, grp, body) {
    switch (a) {
      case 'hk_home':   return hkHome_(me, grp);
      case 'hk_bill':   { const b = hkGet_(body.b, grp);
        if (grp && b.payer.uid !== me.uid && !grpMine_(b, me.uid, '').length) return { bill: null, join: hkJoin_(b, me) };   // ✋ อยู่ในกลุ่มแต่ไม่มีชื่อในบิล = ให้เลือกว่าชื่อไหนคือคุณ
        return { bill: hkView_(b, me) }; }
      case 'hk_create': return hkCreate_(me, grp, body);
      case 'hk_propose': return hkPropose_(me, grp, body);
      case 'hk_pd':     return hkPd_(me, grp, body);
      case 'hk_eat':    return hkEat_(me, grp, body);
      case 'hk_edit':   return hkCreate_(me, grp, body, hkGet_(body.b, grp));
      case 'hk_paid':   return hkPaid_(me, hkGet_(body.b, grp), body);
      case 'hk_ok':     return hkOk_(me, hkGet_(body.b, grp), body);
      case 'hk_over':   { const b = hkGet_(body.b, grp), u0 = String(body.k || '').replace(/^r:/, ''), u = !u0 || u0 === 'me' ? me.uid : u0; const r = grpOverSet_(b, me.uid, u, String(body.op || '')); return { bill: hkView_(grpBill_(b.id), me), text: grpOverText_(b, u, r), msg: grpOverCard_(b, u, r) }; }
      case 'hk_podium': { const b = hkGet_(body.b, grp); if (b.status === 'done' && b.podium && !b.podiumPush && (b.payer.uid === me.uid || grpMine_(b, me.uid, '').length)) { b.podiumPush = stamp_(); grpSave_(b); grpPodiumPush_(b, true); } return {}; }
      case 'hk_podium_times': return hkPodiumTimes_(me, hkGet_(body.b, grp));
      case 'hk_podium_fix': return hkPodiumFix_(me, hkGet_(body.b, grp), body);
      case 'hk_units':  return hkUnits_(me, hkGet_(body.b, grp), body);
      case 'hk_pool_new': return poolNew_(me, grp, body);
      case 'hk_pool':   return { pool: poolView_(poolGet_(body.p, grp), me) };
      case 'hk_pool_close': return poolClose_(me, poolGet_(body.p, grp));
      case 'hk_pool_add': return poolAdd_(me, grp, poolGet_(body.p, grp), body);
      case 'hk_pool_ok': return poolOk_(me, poolGet_(body.p, grp), body);
      case 'hk_pool_cancel': return poolCancel_(me, poolGet_(body.p, grp));
      case 'hk_pool_card': return poolCard_(me, poolGet_(body.p, grp));
      case 'hk_settle': return hkSettle_(me, grp, body);
      case 'hk_rec_set': return hkRecSet_(me, grp, body);
      case 'hk_gsum': { if (!grp) throw new Error('เปิดหน้านี้จากในกลุ่มก่อน'); const ym = /^\d{4}-\d{2}$/.test(String(body.ym || '')) ? body.ym : Utilities.formatDate(new Date(), TZ, 'yyyy-MM'); const hall = grpHall_(grp.gid), sl = grpSleepy_(hall), fa = grpFast_(hall); const brief = p => p ? { name: p.name, avg: p.avg, n: p.n, tier: p.tier } : null; return { set: grpAdmin_(grp.g, me.uid, props.getProperty('LINE_USER_ID')) ? { nag: grp.g.nag !== false, nagH: Number(grp.g.nagH) || 9, hall: grp.g.hall === true } : null, sum: grpMonthSum_(grp.gid, ym), group: grp.g.name || '', hall: grp.g.hall !== true ? null : { top: hall.filter(p => p.first > 0).slice(0, 3).map(p => ({ name: p.name, first: p.first, avg: p.avg, badge: p.badge, tier: p.tier })), sleepy: brief(sl), fast: brief(fa), help: GRP_BADGE_HELP } }; }
      case 'hk_gset': {   // ⚙ ตั้งค่ากลุ่ม (แอดมินกลุ่ม · แทนการพิมพ์ในแชท)
        const c = grpCfg_(), g = grp && c[grp.gid]; if (!g) throw new Error('เปิดหน้านี้จากในกลุ่มก่อน');
        if (!grpAdmin_(g, me.uid, props.getProperty('LINE_USER_ID'))) throw new Error('ตั้งได้เฉพาะแอดมินกลุ่ม (คนที่เปิดหาร)');
        if (body.nagH !== undefined) { const h = Number(body.nagH); if (!h) g.nag = false; else if (Object.keys(GRP_NAG_H).some(k => GRP_NAG_H[k] === h)) { g.nag = true; g.nagH = h; } else throw new Error('เวลาทวงไม่ถูกต้อง'); }
        if (body.hall !== undefined) g.hall = body.hall === true;
        grpCfgSave_(c); return { set: { nag: g.nag !== false, nagH: Number(g.nagH) || 9, hall: g.hall === true } };
      }
      case 'hk_settle_ok': return hkSettleOk_(me, grp, body);
      case 'hk_claim':  return hkClaimOne_(me, grp, body);
      case 'hk_claim_ok': return hkClaimOk_(me, hkGet_(body.b, grp), body);
      case 'hk_defer':  return hkDefer_(me, hkGet_(body.b, grp), body);
      case 'hk_refund': return poolRefund_(me, poolGet_(body.p, grp), body);
      case 'hk_void':   {
        const b = hkGet_(body.b, grp);
        if (b.payer.uid !== me.uid) throw new Error('ลบได้เฉพาะคนจ่ายก่อน');
        poolBillGuard_(b, 'ลบ');
        const anyPaid = b.members.some(m => m.st !== 'wait');
        hkVoidBill_(b);
        const msgV = hkTell_(b.gid, body, grpText_('🗑 ' + me.disp + ' ลบบิล "' + b.title + '" แล้ว · ' + (anyPaid ? 'ใครโอนไปแล้ว ' + me.disp + ' จะคืน/ตกลงกันเอง' : 'ไม่ต้องจ่ายบิลนี้')));
        return b.poolRole ? { done: true, pool: poolView_(poolGet_(b.pool), me), msg: msgV } : { done: true, msg: msgV };
      }
      case 'hk_slip':   return hkSlipGet_(me, hkGet_(body.b, grp), String(body.k || ''));
      case 'hk_slipq':  return hkSlipQView_(me, grp, body);
      case 'hk_slipq_to': return hkSlipQTo_(me, grp, body);
      case 'hk_qrimg':  return hkQrImg_(me, hkGet_(body.b, grp));
      case 'hk_rcptimg': return hkRcptImg_(me, hkGet_(body.b, grp));
      case 'hk_rcq':    return hkRcq_(me, body);
      case 'hk_me_set': return { me: hkMeSet_(me, body, grp) };
      case 'hk_snd_del': return hkSndDel_(me, grp, body);
      case 'hk_recheck': {   // 🔄 คนโอนกด "ให้แมวตรวจใหม่" (สลิปที่ติดเรื่องชื่อ · หลังแก้ชื่อ) · คืนชื่อที่แมวรู้จักด้วย ให้เห็นว่าไม่ตรงตรงไหน
        const out = hkSndRecheck_(me, body), b = body.b ? hkGet_(body.b, grp) : null;
        return { rechk: out, names: b ? hkSenderOf_(me.uid, me.disp, b.payer.uid, b).names : [], bill: b ? hkView_(b, me) : null };
      }
      case 'hk_snd_add': {   // ✍️ คนจ่ายก่อนใส่ชื่อจริงตามบัญชีให้เพื่อนในบิล (ไม่มีสลิปในระบบ · เท่ากับกดยืนยันสลิปที่เห็นเอง) · จำเฉพาะกลุ่มนี้
        const b = hkGet_(body.b, grp), m = b.members.find(x => x.k === String(body.k || '')), name = hkSndClean_(body.n);
        if (!m || b.payer.uid !== me.uid) throw new Error('ทำได้เฉพาะ ' + b.payer.name + ' (คนจ่ายก่อน)');
        if (!grpResp_(m)) throw new Error('แถวนี้ยังไม่ได้ผูกกับบัญชี LINE ของเพื่อน');
        if (name.length < 2) throw new Error('ใส่ชื่อตามบัญชีธนาคาร เช่น นางสาว ชุติกาญจน์ ส.');
        hkSndLearn_(grpResp_(m), name, b.gid);
        return { ok: true, name: name, bill: hkView_(b, me) };
      }
      case 'hk_snd_slip': {   // จำชื่อผู้โอนจากสลิปเดิม (+ เวลาโอน ถ้ายังไม่มี)
        const b = hkGet_(body.b, grp), m = b.members.find(x => x.k === String(body.k || '')), o = body.__slip || {};
        if (!m || b.payer.uid !== me.uid) throw new Error('ไม่พบแถวนี้');
        const who = grpResp_(m), name = String(o.payer || '').trim();
        if (!who) throw new Error('แถวนี้ยังไม่ได้ผูกกับบัญชี LINE ของเพื่อน');
        if (!name) throw new Error('แมวอ่านชื่อผู้โอนในสลิปนี้ไม่ออก');
        hkSndLearn_(who, name, b.gid);
        if (!m.slipTime) { const t = hkSlipTime_(o); if (t) { m.slipTime = t; grpSave_(b); } }
        return { ok: true, name: name, bill: hkView_(b, me) };
      }
      case 'hk_gacha':   // 🎰 เว็บได้ตั๋วจากของ 1% เท่านั้น · หมุน/สะสม/ภารกิจ/เช็กอิน อยู่ในแอป (10 ธ.ค. 2569)
        if (String(body.op || '') !== 'lucky') return { ok: false, error: 'กิจกรรมย้ายไปอยู่ในแอปแมวกวักแล้ว เปิดแอปแล้วเข้าด้วย LINE บัญชีเดิมได้เลย' };
        return gachaApi_(me.uid, 'lucky', body);
      case 'hk_fr':     return frRoute_(String(body.op || ''), me, body);   // 👥 เพื่อน + 🔗 ค้างกันที่ลิงก์ (Friend.gs)
      case 'hk_card':   { const b = hkGet_(body.b, grp); if (b.payer.uid !== me.uid) throw new Error('เฉพาะคนจ่ายก่อน'); return { msg: hkCardFlex_(b, 'บิล') }; }
      default: throw new Error('unknown action');
    }
}

/** 🧾 ใส่ชื่อบัญชีที่ใช้โอนแล้ว → สลิปของคนนี้ที่ค้าง "แจ้งจ่ายแล้ว" เพราะชื่อผู้โอนไม่ตรงอย่างเดียว (ผ่านข้ออื่นครบแล้ว) ตรวจชื่อใหม่
   ตรง + ไม่ชนเพื่อนคนอื่นในบิล + เลขอ้างอิงยังไม่ถูกใช้ = ติ๊กให้ (คนจ่ายก่อนตั้ง ✋ ยืนยันเอง = ขึ้นป้ายสลิปดูถูกต้อง รอเขากด) */
function hkSndRecheck_(me, p) {
  // 🔄 สลิปที่ผ่านทุกข้อแล้ว ติดแค่ชื่อ (ผู้โอน หรือ ผู้รับ) → ตรวจชื่อใหม่ทั้งสองฝั่ง · เรียกเมื่อคนโอนหรือคนจ่ายก่อนใส่/แก้ชื่อจริง หรือกดตรวจใหม่
  const out = [], all = grpRows_();
  all.filter(b => b.status === 'open').forEach(b => {
    const rows = (b.members || []).filter(m => m.st === 'told' && (m.slipO || m.slipFrom) && (grpResp_(m) === me.uid || b.payer.uid === me.uid) && (!m.slipWant || m.slipAmt === m.slipWant));
    if (!rows.length) return;
    const payee = hkPayeeOf_(b), done = [];
    rows.forEach(m => {
      const o = m.slipO || { to: '', fr: m.slipFrom, ref: m.slipRefP || '' }, who = grpResp_(m);
      if (o.to && !hkNameHit_(payee.names, o.to)) return;
      const snd = hkSenderOf_(who, (hkUser_(who) || {}).name || m.name, b.payer.uid, b);
      if (snd.names.length && !hkNameHit_(snd.names, o.fr)) return;
      if ((snd.others || []).some(x => x.names.length && hkNameHit_(x.names, o.fr))) return;
      const ref = m.slipRef || o.ref || '';
      if (ref && all.some(x => (x.members || []).some(y => y !== m && y.slipRef === ref))) return;
      m.slipRef = ref; m.auto = true; delete m.slipFrom; delete m.slipRefP; delete m.slipWhy; delete m.slipTo; delete m.slipO;
      done.push(m);
    });
    if (!done.length) return;
    const man = hkManual_(b.payer.uid), nm = [...new Set(done.map(m => (m.by && m.by.name) || m.name))].slice(0, 8).join(', ');
    if (man) grpSave_(b); else grpSetSt_(b, done, 'ok');
    out.push({ title: b.title, payer: b.payer.name, ok: !man, msg: man ? null : hkTell_(b.gid, p, grpPaidMsg_(nm + ' จ่ายแล้ว ✓', b.title + ' → ' + b.payer.name + ' · แมวตรวจสลิปผ่านหลังใส่ชื่อจริง', true)) });
  });
  return out;
}
/** 🧾 ลบชื่อคนโอนที่แมวจำผิด (ในกลุ่มนี้) · ทำได้: เจ้าตัว / แอดมินกลุ่ม / เจ้าของระบบ / คนจ่ายก่อนของบิลที่คนนั้นอยู่ (ส่ง b มา) */
function hkSndDel_(me, grp, p) {
  if (!grp) throw new Error('เปิดจากในกลุ่มครับ');
  const u = String(p.u || ''), n = String(p.n || '');
  let can = u === me.uid || grpAdmin_(grp.g, me.uid, props.getProperty('LINE_USER_ID'));
  if (!can && p.b) { const b = hkGet_(p.b, grp); can = b.payer.uid === me.uid && b.members.some(m => grpResp_(m) === u); }
  if (!can) throw new Error('ลบได้เฉพาะเจ้าตัว แอดมินกลุ่ม หรือคนจ่ายก่อนของบิลนี้');
  const snd = hkUser_(u).snd || hkSndParse_(''), cur = snd.by[grp.gid] || [];
  if (!cur.includes(n)) return { ok: true, gone: true };
  const by = Object.assign({}, snd.by); by[grp.gid] = cur.filter(x => x !== n); if (!by[grp.gid].length) delete by[grp.gid];
  hkUserSave_(u, { snd: Object.assign({}, snd, { by: by }) });
  return { ok: true, left: by[grp.gid] || [] };
}
function hkGet_(id, grp) {
  const b = grpBill_(String(id || ''));
  if (!b || b.status === 'void') throw new Error('ไม่พบบิลนี้ หรือบิลถูกลบไปแล้ว');
  if (grp && b.gid !== grp.gid) throw new Error('บิลนี้อยู่คนละกลุ่ม');
  return b;
}

/** ✋ คนในกลุ่มเปิดการ์ดบิลที่ไม่มีบัญชีตัวเอง: ชื่อที่คนจ่ายก่อนพิมพ์ไว้และยังไม่มีเจ้าของ (ซ่อนยอดเพื่อน = ไม่ส่งยอด) */
function hkJoin_(b, me) {
  const open = b.status === 'open', free = open ? b.members.filter(m => m.st === 'wait' && hkCanBind_(b, m, me.uid)) : [];
  const req = free.find(m => m.claimReq && m.claimReq.uid === me.uid);
  return { id: b.id, title: b.title, date: b.date || '', payer: b.payer.name, open: open, req: req ? req.name : '', rows: free.map(m => ({ k: m.k, name: m.name, amtS: b.hideOthers ? 0 : m.amtS })) };
}

/** มุมมองบิล: คนจ่ายก่อนเห็นทุกแถว · คนอื่นเห็นยอดเฉพาะแถวของตัวเอง */
function hkView_(b, me) {
  const isPayer = b.payer.uid === me.uid;
  const mine = isPayer ? [] : grpMine_(b, me.uid, '');
  if (!isPayer && !mine.length) throw new Error('คุณไม่ได้อยู่ในบิลนี้');
  const g = grpCfg_()[b.gid] || {};
  const row = m => ({ rej: m.rej && m.st === 'wait' ? m.rej.w : '', k: m.k, uid: m.uid || '', name: m.name, claimReq: isPayer && m.claimReq ? m.claimReq.name || 'เพื่อน' : '', out: !!m.out, by: m.by ? m.by.name : '', byUid: m.by ? m.by.uid : '', byMe: !!(m.by && m.by.uid === me.uid), amtS: m.amtS, units: m.units || 0, items: m.items || [], st: m.st, at: m.at || '', defer: m.st === 'wait' ? m.defer || '' : '', slip: !!m.slip, auto: !!m.auto, netAmt: isPayer && m.via === 'net' && m.netAmt != null && m.st === 'told' ? m.netAmt : undefined, slipAmt: isPayer ? m.slipAmt || 0 : 0, slipWant: isPayer ? m.slipWant || 0 : 0, slipWhy: isPayer ? m.slipWhy || '' : '', slipFrom: isPayer ? m.slipFrom || '' : '', nameMiss: !isPayer && grpResp_(m) === me.uid && !!m.slipFrom, myFrom: !isPayer && grpResp_(m) === me.uid ? m.slipFrom || '' : '', sndG: isPayer && grpResp_(m) ? ((hkUser_(grpResp_(m)) || {}).snd || { by: {} }).by[b.gid] || [] : [], via: m.via || '' });
  const v = { id: b.id, title: b.title, date: b.date, mode: b.mode || 'equal', unit: b.unit || 'ชม.', status: b.status, group: g.name || '', payer: b.payer.name, isPayer: isPayer, created: b.created, totalS: b.totalS,
    cat: b.cat || '', rcpt: !!b.rcpt, selfUnits: !!b.selfUnits, hideOthers: !!b.hideOthers, ai: aiSt_(me.uid), canUnits: hkUnitsOpen_(b) && !isPayer && mine.some(m => !m.by), calc: b.calc || null, fx: b.fx || null };
  if (b.parts) v.parts = isPayer ? b.parts : b.parts.map(pt => ({ name: pt.name, cat: pt.cat, mode: pt.mode, unit: pt.unit, rateS: pt.rateS, qty: pt.qty,
    mineS: mine.reduce((a, m) => a + ((pt.sh || {})[m.k] || 0), 0), units: mine.reduce((a, m) => a + ((pt.u || {})[m.k] || 0), 0) })).filter(pt => pt.mineS > 0);
  if (isPayer) {
    Object.assign(v, { payerIn: b.payerIn !== false, payerShareS: b.payer.shareS || 0, payerUnits: b.payer.units || 0, payerItems: b.payer.items || [], rows: b.members.map(row), items: b.items || [] });
    v.part = {}; Object.keys(b.part || {}).forEach(u => { if (b.part[u].s) v.part['r:' + u] = b.part[u].s; });
    v.over = Object.keys(b.over || {}).map(u => Object.assign({ k: 'r:' + u }, b.over[u], b.over[u].st === 'refund' && b.over[u].rst !== 'ok' ? { pay: hkPayInfo_(u) } : {}));
    { const pu = hkUser_(b.payer.uid); v.needAcct = !pu.acctName && b.members.some(m => m.st !== 'ok'); }   // 🔍 ยังไม่ใส่ชื่อบัญชี = สลิปติ๊กเองไม่ได้ → ชวนใส่
  } else {
    const others = {};
    b.members.filter(m => mine.indexOf(m) < 0).forEach(m => {
      const n = m.by ? m.by.name : m.name, cur = others[n];
      others[n] = !cur ? m.st : (cur === 'wait' || m.st === 'wait') ? 'wait' : (cur === 'ok' && m.st === 'ok') ? 'ok' : 'told';
    });
    if (b.hideOthers) delete v.totalS;   // คนจ่ายก่อนเลือกซ่อน = ไม่บอกยอดรวม (คำนวณยอดเพื่อนได้)
    else v.full = hkFull_(b, mine);      // 🔎 ดูเพิ่มเติม: ที่มาของยอด + ทุกคนในบิล (เฉพาะคนในบิล)
    v.cover = b.hideOthers ? [] : b.members.filter(m => mine.indexOf(m) < 0 && m.st === 'wait' && !m.by && m.uid !== me.uid && m.amtS > 0).map(m => ({ k: m.k, name: m.name, amtS: m.amtS }));   // 🤝 จ่ายเผื่อได้
    const pl = ((b.part || {})[me.uid] || {}).l || [];
    v.partS = grpPartS_(b, me.uid); v.creditS = pl.filter(e => e.c).reduce((t, e) => t + e.a, 0); v.over = (b.over || {})[me.uid] ? Object.assign({}, b.over[me.uid], { creditS: grpCreditOf_(b.gid, b.payer.uid, me.uid) }) : null;   // 💸 จ่ายมาแล้วบางส่วน · 🐷 หักจากเงินเกินครั้งก่อน · 🪙 โอนเกิน
    Object.assign(v, { mine: mine.map(row), dueS: grpDueS_(b, me.uid), sumS: grpSum_(mine), others: Object.keys(others).map(n => ({ name: n, st: others[n] })), pay: hkPayInfo_(b.payer.uid) });
  }
  // 🔁 เขาค้างเราด้วยในกลุ่มนี้ = บอกในหน้าจ่ายว่าหักกันแล้วโอนแค่เท่าไหร่ (ไปหน้ารวมยอด)
  if (!isPayer && b.status === 'open' && !b.poolRole && !b.kind) {
    try { const x = grpNet_(b.gid, me.uid, null, g.seen).find(q => q.uid === b.payer.uid); if (x && x.theyOweS > 0 && x.iOweS > 0) v.net = { theyOweS: x.theyOweS, iOweS: x.iOweS, netS: x.netS, uid: x.uid }; } catch (e) { console.warn('net: ' + e); }
  }
  return v;
}

/** รายละเอียดทั้งบิลให้คนในบิลดู: ที่มาของยอด (รายการ × ราคาต่อหน่วย, เมนู) + ยอดของทุกคน */
function hkFull_(b, mine) {
  const parts = (b.parts || []).map(pt => ({ name: pt.name, cat: pt.cat || '', mode: pt.mode, unit: pt.unit || '', rateS: pt.rateS || 0, qty: pt.qty || 0, totalS: pt.totalS || 0 }));
  const items = (b.mode === 'items' ? b.items || [] : []).map(it => ({ name: it.name, priceS: it.priceS, n: (it.who || []).length }));
  const rows = [];
  if (b.payerIn !== false) rows.push({ name: b.payer.name, payer: true, amtS: b.payer.shareS || 0, units: b.payer.units || 0, items: b.payer.items || [] });
  const bd = {};
  try { grpHall_(b.gid).forEach(p => { bd[p.k] = p.badge; }); } catch (e) {}
  if (rows[0]) rows[0].badge = bd[b.payer.uid] || '';
  b.members.forEach(m => rows.push({ name: m.name, by: m.by ? m.by.name : '', amtS: m.amtS, units: m.units || 0, items: m.items || [], st: m.st, me: mine.indexOf(m) >= 0, badge: bd[grpResp_(m) || m.k] || '', defer: m.st === 'wait' ? m.defer || '' : '' }));
  return { parts: parts, items: items, rows: rows, mode: b.mode || 'equal', unit: b.unit || '' };
}

/** 💬 แชทส่วนตัว "ค้างใครบ้าง": ต้องจ่าย + รอรับคืน ทุกกลุ่มในข้อความเดียว (reply ไม่กินโควตา) · ปุ่มเปิดบิลที่ค้างนานสุด */
function hkMyFlex_(uid) {
  const owe = [], get = [];
  grpRows_('all').filter(b => !b.kind && b.status === 'open').forEach(b => {
    if (b.payer.uid === uid) { const left = grpSum_(b.members.filter(m => m.st !== 'ok' && grpResp_(m) !== uid)); if (left > 0) get.push({ id: b.id, title: b.title, date: b.date, leftS: left }); }
    else { const d = grpDueS_(b, uid); if (d > 0) owe.push({ id: b.id, title: b.title, date: b.date, payer: b.payer.name, dueS: d, st: 'wait' }); }
  });
  const sOwe = owe.reduce((a, x) => a + x.dueS, 0), sGet = get.reduce((a, x) => a + x.leftS, 0);
  if (!owe.length && !get.length) return oaCard_({ theme: 'pop', hero: '29-1', alt: 'ไม่มียอดค้าง', kicker: 'ยอดของฉัน', title: 'ไม่มียอดค้างเลย 🎉', sub: 'ทุกบิลในทุกกลุ่มเคลียร์หมดแล้ว' });
  const rows = owe.slice(0, 6).map(x => ['💸 ' + x.title + ' → ' + x.payer, grpB_(x.dueS), 'warn']).concat(get.slice(0, 6).map(x => ['🪙 ' + x.title + ' (รอรับ)', grpB_(x.leftS), '']));
  const first = owe.slice().sort((a, b) => String(a.date).localeCompare(String(b.date)))[0] || get[0];
  const fb = first && grpBill_(first.id);
  return oaCard_({ theme: 'night', hero: '27-1', alt: 'ต้องจ่าย ' + grpB_(sOwe) + ' · รอรับ ' + grpB_(sGet), kicker: 'ยอดของฉัน · ทุกกลุ่ม',
    title: (sOwe ? 'ต้องจ่าย ' + grpB_(sOwe) : 'ไม่มีที่ต้องจ่าย') + (sGet ? ' · รอรับ ' + grpB_(sGet) : ''),
    body: [{ t: 'rows', r: rows }],
    btns: fb ? [{ label: owe.length ? 'จ่าย ' + String(first.title).slice(0, 14) : 'ดูบิลที่รอรับ', action: { type: 'uri', uri: hkUrl_(grpEnsureTok_(fb.gid) || '', fb.id) } }] : [] });
}
function hkHome_(me, grp) {
  const cfg = grpCfg_(), today = todayStr_();
  const owe = [], get = [];
  const all = grpRows_('all'), rows = all.filter(b => !b.kind);
  rows.filter(b => b.status !== 'void' && b.status !== 'pool').forEach(b => {
    const gname = (cfg[b.gid] || {}).name || '';
    const old = daysBetween_(b.date, today) > 14;
    if (b.payer.uid === me.uid) {
      const left = b.members.filter(m => m.st !== 'ok');
      if (!left.length && old) return;
      const by = {};   // นับเป็นคน (คนนอกกลุ่มที่มีคนจ่ายแทน รวมกับคนนั้น)
      b.members.forEach(m => { const k = grpResp_(m) || m.k; if (k === me.uid) return; const x = by[k] = by[k] || []; x.push(m.st); });
      const ps = Object.values(by), stOf = a => a.every(s => s === 'ok') ? 'ok' : a.some(s => s === 'wait') ? 'wait' : 'told';
      get.push({ id: b.id, title: b.title, group: gname, date: b.date, leftS: Math.max(0, grpSum_(left) - Object.keys(b.part || {}).reduce((t, u) => t + (b.members.some(m => m.st === 'wait' && grpResp_(m) === u) ? b.part[u].s || 0 : 0), 0)), waitN: ps.filter(a => stOf(a) === 'wait').length, toldN: ps.filter(a => stOf(a) === 'told').length, okN: ps.filter(a => stOf(a) === 'ok').length, n: ps.length, here: !!(grp && grp.gid === b.gid) });
    } else {
      const mine = grpMine_(b, me.uid, '');
      if (!mine.length) return;
      const due = mine.filter(m => m.st === 'wait');
      if (!due.length && old) return;
      owe.push({ id: b.id, title: b.title, group: gname, date: b.date, payer: b.payer.name, dueS: grpDueS_(b, me.uid), partS: grpPartS_(b, me.uid), sumS: grpSum_(mine), st: due.length ? 'wait' : mine.every(m => m.st === 'ok') ? 'ok' : 'told', here: !!(grp && grp.gid === b.gid) });
    }
  });
  const by = (x, y) => String(y.date).localeCompare(String(x.date)) || 0;
  // 🪙 เงินโอนเกินที่ยังไม่จบ (รอเลือก / รอคืน / เก็บไว้หักบิลหน้า) · ฝั่งคนโอนเกิน และฝั่งคนได้เงิน
  const over = [];
  rows.filter(b => b.over && b.status !== 'void').forEach(b => Object.keys(b.over).forEach(u => {
    const o = b.over[u], live = o.st === 'ask' || (o.st === 'refund' && o.rst !== 'ok') || (o.st === 'keep' && grpCreditOf_(b.gid, b.payer.uid, u) > 0);
    if (!live) return;
    if (u === me.uid) over.push({ id: b.id, title: b.title, mine: true, with: b.payer.name, s: o.st === 'refund' ? o.rs : o.s, st: o.st, rst: o.rst || '', creditS: o.st === 'keep' ? grpCreditOf_(b.gid, b.payer.uid, u) : 0 });
    else if (b.payer.uid === me.uid) over.push({ id: b.id, title: b.title, mine: false, with: o.name || 'เพื่อน', s: o.st === 'refund' ? o.rs : o.s, st: o.st, rst: o.rst || '', creditS: o.st === 'keep' ? grpCreditOf_(b.gid, b.payer.uid, u) : 0 });
  }));
  const res = { me: hkMeView_(me, grp), owe: owe.sort(by), get: get.sort(by), over: over };
  try { res.fr = frBrief_(me.uid); } catch (e) { console.warn('frBrief: ' + e); }
  if (grp) {
    const seen = grp.g.seen || {};
    res.group = { name: grp.g.name || '', members: Object.keys(seen).filter(u => u !== me.uid).map(u => ({ uid: u, name: seen[u] })) };
    res.hist = grpHistList_(grp.gid, all);
    res.recs = grpRecList_(grp.gid, me.uid, all);
    res.unclaimed = hkUnclaimed_(grp.gid, me.uid, rows);
    try { const hall = grpHall_(grp.gid, rows), mine = hall.find(p => p.k === me.uid); res.badge = mine ? { s: mine.badge, first: mine.first, n: mine.n, avg: mine.avg, streak: mine.streak, tier: mine.tier } : null; res.badgeHelp = GRP_BADGE_HELP; } catch (e) {}
    res.net = grpNet_(grp.gid, me.uid, rows, seen).map(x => Object.assign(x, x.netS > 0 ? { pay: hkPayInfo_(x.uid) } : {}));
    res.pools = poolList_(grp.gid, all).filter(x => poolIn_(x, me.uid) && (x.status === 'open' || daysBetween_(String(x.closed || x.created).slice(0, 10), today) <= 14)).map(x => poolBrief_(x, me, rows));
    try { res.eat = eatOpen_(grp.gid, me.uid); } catch (e) { }   // 🍜 โหวต/สุ่มกินไหนดีที่เปิดอยู่ในกลุ่มนี้ (ทางลัดหน้าแรก · BACKEND 88)
  }
  try { const fn = fbNewsOf_(me.uid); if (fn.length) res.fbNews = fn; } catch (e) { }   // 📣 เรื่องที่แจ้งแก้แล้ว/อนุมัติ (ป้ายหน้าแรก)
  return res;
}

function hkMeView_(me, grp) {
  const u = hkUser_(me.uid), owner = me.uid === props.getProperty('LINE_USER_ID');
  let pp = u.pp;
  if (!pp && owner && !u.pays && !u.qr && !u.qrFile && !u.acct) { try { pp = moneyCfg_().pp || ''; } catch (e) {} }
  return { uid: me.uid, name: me.name, nick: u.nick || '', holder: u.acctName || '', man: !!u.man, ai: aiSt_(me.uid), hide: String(u.hide || '').split(',').filter(Boolean), snd: (u.snd || {}).s || [], sndG: grp ? ((u.snd || {}).by || {})[grp.gid] || [] : [], sndNext: (() => { const c = hkSndChg_(u.snd || {}); return c.length >= HK_SND_CHG ? addDays_(c[0], HK_SND_DAYS) : ''; })(), disp: u.nick || me.name || me.disp, pp: pp ? grpMask_(pp) : '', ppSet: !!pp, qr: !!u.qr, qrImg: !!u.qrFile,
    bank: u.acct ? { code: u.bank || 'other', name: HK_BANKS[u.bank] || 'ธนาคาร', acct: u.acct, holder: u.acctName || '' } : null };
}

function hkMeSet_(me, p, grp) {
  const patch = {};
  let reSnd = false;
  let claim = '';
  if (p.nick != null) {
    patch.nick = String(p.nick).replace(/[<>"'`\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g, '').replace(/\s+/g, ' ').trim().slice(0, 30);   // 🛡 ตัดอักษรพิเศษ/ตัวมองไม่เห็นเหมือนหน้าโปรไฟล์
    if (grp && patch.nick) {   // ห้ามซ้ำชื่อคนอื่นในกลุ่มเดียวกัน (กันปลอมตัวเป็นเพื่อนในการ์ด/คำขอ "นี่คือฉัน")
      const norm = x => String(x || '').replace(/\s+/g, '').toLowerCase(), seen = grp.g.seen || {};
      if (Object.keys(seen).some(u => u !== me.uid && norm(seen[u]) === norm(patch.nick))) throw new Error('ชื่อ "' + patch.nick + '" มีคนในกลุ่มใช้แล้ว ลองชื่ออื่นนะ');
    }
    if (grp && patch.nick) { grp.g.seen[me.uid] = patch.nick; const c = grpCfg_(); c[grp.gid] = grp.g; grpCfgSave_(c); }
  }
  if (p.pp != null) {
    const d = String(p.pp).replace(/\D/g, '');
    if (d && !/^(0\d{9}|\d{13}|\d{15})$/.test(d)) throw new Error('พร้อมเพย์ต้องเป็นเบอร์ 10 หลัก หรือเลข 13 หลัก');
    patch.pp = d; if (d) { patch.qr = ''; patch.qrFile = ''; }
  }
  if (p.qr != null) {   // ข้อความใน QR ที่ถอดในเครื่องแล้ว (มาตรฐาน EMVCo)
    const q = String(p.qr).trim();
    if (q && (!/^000201/.test(q) || q.length > 512 || !hkCrcOk_(q))) throw new Error('QR นี้ไม่ใช่ QR รับเงินที่ระบบอ่านได้');
    patch.qr = q; if (q) { patch.pp = ''; patch.qrFile = ''; }
  }
  if (p.qrImg) {   // ถอด QR ในเครื่องไม่ได้ → เก็บรูปไว้ให้เพื่อนสแกนเอง
    const bytes = Utilities.base64Decode(String(p.qrImg));
    if (bytes.length > 1.5 * 1024 * 1024) throw new Error('รูปใหญ่เกินไป');
    const old = hkUser_(me.uid).qrFile;
    const f = hkFolder_('QR รับเงิน').createFile(Utilities.newBlob(bytes, 'image/jpeg', 'qr_' + me.uid.slice(-8) + '.jpg'));
    if (old) { try { DriveApp.getFileById(old).setTrashed(true); } catch (e) {} }
    patch.qrFile = f.getId(); patch.qr = ''; patch.pp = '';
  }
  if (p.snd != null) {   // 🧾 ชื่อบัญชีที่ใช้โอน (ชื่อจริงตามสลิป) = ชื่อ+สกุล ไทย 1 ชุด + อังกฤษ 1 ชุด (เจ้าของตัดสิน 11 ธ.ค. 2569) · s = [ไทย, อังกฤษ]
    const q = typeof p.snd === 'object' ? p.snd : {}, two = (f, l) => hkSndClean_([f, l].map(x => String(x || '').trim()).filter(Boolean).join(' '));
    const th = two(q.thF, q.thL), en = two(q.enF, q.enL);
    if (th && /[A-Za-z]/.test(th)) throw new Error('ชื่อ-สกุลภาษาไทย ใส่เป็นตัวอักษรไทย');
    if (en && !/^[A-Za-z][A-Za-z .'-]*$/.test(en)) throw new Error('ชื่อ-สกุลภาษาอังกฤษ ใส่เป็นตัว A–Z');
    if ((q.thF && !q.thL) || (q.enF && !q.enL)) throw new Error('ใส่นามสกุลด้วย (ให้แมวแยกคนชื่อซ้ำได้)');
    const list = [th, en].map(x => x.length >= 2 ? x : ''), snd = hkUser_(me.uid).snd || hkSndParse_('');
    if (list.join(',') !== [(snd.s || [])[0] || '', (snd.s || [])[1] || ''].join(',')) {
      const chg = hkSndChg_(snd); if (chg.length >= HK_SND_CHG) throw new Error('ชื่อบัญชีที่ใช้โอนเปลี่ยนได้อีกครั้งวันที่ ' + addDays_(chg[0], HK_SND_DAYS) + ' (เปลี่ยนได้ ' + HK_SND_CHG + ' ครั้งใน ' + HK_SND_DAYS + ' วัน · กันเอาชื่อคนอื่นมาใส่)');
      const all = hkUsers_();
      list.filter(Boolean).forEach(n => {
        const hit = Object.keys(all).find(k => k !== me.uid && [all[k].acctName].concat((all[k].snd || {}).s || [], ...Object.values((all[k].snd || {}).by || {})).some(x => x && hkSameName_(x, n)));
        if (hit) throw new Error('ชื่อ "' + n + '" มีคนอื่นใช้แล้ว · ถ้าเป็นชื่อของคุณจริง ให้คนรับเงินกด ✓ ยืนยันสลิปแทน แมวจะจำเอง');
      });
      patch.snd = Object.assign({}, snd, { s: list, at: list.some(Boolean) ? todayStr_() : snd.at, chg: list.some(Boolean) ? hkSndChg_(snd).concat([todayStr_()]).slice(-HK_SND_CHG) : hkSndChg_(snd) });
      reSnd = true;
    }
  }
  if (p.acct != null) {   // 🏦 บัญชีธนาคาร (แยกจาก QR/พร้อมเพย์ มีพร้อมกันได้)
    const a = String(p.acct).replace(/\D/g, '');
    if (a && !/^\d{10,15}$/.test(a)) throw new Error('เลขบัญชีต้องเป็นตัวเลข 10–15 หลัก');
    if (a && !HK_BANKS[String(p.bank || '')]) throw new Error('เลือกธนาคารด้วยครับ');
    patch.acct = a; patch.bank = a ? String(p.bank) : ''; patch.acctName = a ? String(p.acctName || '').trim().slice(0, 60) : '';
  }
  if (p.holder != null && p.acct == null) patch.acctName = String(p.holder).replace(/[<>"'`]/g, '').trim().slice(0, 60);   // ชื่อบัญชีรับเงิน (ใช้ตรวจสลิป) แม้ไม่มีเลขบัญชี
  if (p.clearPay) { patch.pp = ''; patch.qr = ''; patch.qrFile = ''; }
  if (p.man != null) patch.man = p.man ? '1' : '';
  if (p.ai != null) patch.ai = (p.ai ? '1:' : '0:') + todayStr_();   // 🤝 ยินยอม/ไม่ให้ AI อ่าน (Account.gs aiOk_)
  if (p.hide != null) patch.hide = [].concat(p.hide).map(String).filter(x => x === 'qr' || x === 'bank').slice(0, 1).join(',');   // 👁 ซ่อนได้ทีละช่องทาง (ต้องเหลือให้เพื่อนโอนอย่างน้อย 1)   // 🤖/✋ ให้แมวตรวจสลิปให้ หรือยืนยันเองทุกใบ
  if (p.pp != null || p.qr != null || p.qrImg || p.acct != null || p.clearPay) {   // 💳 แก้ในเว็บ = รายการในแอปตรงกัน: เปลี่ยน → อันเก่ายังเก็บไว้ · ลบ → หายจากรายการด้วย
    const f = Object.assign({}, hkUser_(me.uid), patch), noQ = !f.pp && !f.qr && !f.qrFile, was = hkUser_(me.uid).qrFile;
    const L = hkAccts_(me.uid).filter(x => !(p.qrImg && x.t === 'img' && x.v === was) && !(x.on && (x.t === 'bank' ? p.acct != null && !f.acct : noQ && (p.pp != null || p.qr != null || p.clearPay))));
    patch.pays = JSON.stringify(L.map(x => ({ t: x.t, v: x.v, b: x.b, n: x.n })));
  }
  hkUserSave_(me.uid, patch);
  if (grp && patch.nick) claim = hkClaim_(grp.gid, me.uid, '', '');   // ตั้งชื่อเล่นเอง = ไม่ผูกแถวของคนอื่นอัตโนมัติ (ใช้ ✋ นี่คือฉัน แทน)
  const rechk = (reSnd || patch.acctName) ? hkSndRecheck_(me, p) : null;   // 🧾 ใส่ชื่อจริงแล้ว = ตรวจสลิปที่ค้างเพราะชื่อไม่ตรงอีกรอบ
  return Object.assign(hkMeView_(me, grp), { claimed: claim.replace(/^\n/, ''), rechk: rechk });
}
/* ---------- 💳 บัญชีรับเงินหลายบัญชี เลือกใช้ทีละอัน (v258 · แอป → การรับ-จ่ายเงิน) ----------
 * คอลัมน์ pays = [{t: pp|qr|img|bank, v, b: รหัสธนาคาร, n: ชื่อบัญชี}] รายการที่เก็บไว้ · อันที่ใช้อยู่ = คอลัมน์เดิม pp/qr/qrFile/bank/acct/acctName (โค้ดอื่นและเว็บกลุ่มไม่ต้องเปลี่ยน)
 * แก้จากเว็บกลุ่ม = คอลัมน์เดิมเปลี่ยน → hkAccts_ เติมเข้ารายการให้เอง (เว็บเปิดได้ทั้ง QR และธนาคารพร้อมกัน = ✓ สองอันจนกว่าจะเลือกในแอป) */
const HK_PAYS_MAX = 6;
function hkPaysParse_(v) { let L; try { L = JSON.parse(v || '[]'); } catch (e) { L = []; } return (Array.isArray(L) ? L : []).filter(x => x && /^(pp|qr|img|bank)$/.test(x.t) && x.v).map(x => ({ t: x.t, v: String(x.v), b: String(x.b || ''), n: String(x.n || '') })); }
function hkPayId_(x) { let h = 7; const s = x.t + '|' + x.b + '|' + x.v; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return x.t + h.toString(36); }
function hkAccts_(uid) {
  const u = hkUser_(uid), L = hkPaysParse_(u.pays); let pp = u.pp;
  if (!pp && !u.qr && !u.qrFile && !u.acct && !u.pays && uid === props.getProperty('LINE_USER_ID')) { try { pp = moneyCfg_().pp || ''; } catch (e) {} }
  const now = [];
  if (pp) now.push({ t: 'pp', v: pp, b: '' }); else if (u.qr) now.push({ t: 'qr', v: u.qr, b: '' }); else if (u.qrFile) now.push({ t: 'img', v: u.qrFile, b: '' });
  if (u.acct) now.push({ t: 'bank', v: u.acct, b: u.bank || 'other' });
  now.forEach(c => { let x = L.find(y => y.t === c.t && y.v === c.v); if (!x) { x = Object.assign({ n: '' }, c); L.push(x); } x.b = c.b; x.on = true; if (u.acctName && (!x.n || now.length === 1 || c.t === 'bank')) x.n = u.acctName; });   // เปิดสองช่องทาง = ชื่อในเว็บเป็นของบัญชีธนาคาร ไม่ทับชื่อพร้อมเพย์
  L.forEach(x => { x.id = hkPayId_(x); });
  return L;
}
/** เบอร์ที่ QR ทวงเงินในแอปต้องใช้ = พร้อมเพย์ที่เลือกอยู่ · เลือกธนาคาร = พร้อมเพย์อันแรกที่ยังเก็บไว้ (ไม่ใช่เบอร์ที่แก้/ลบไปแล้ว) */
function hkPpUse_(L) { const p = L.filter(x => x.t === 'pp'); return (p.find(x => x.on) || p[0] || {}).v || ''; }
function hkAcctView_(L) { return L.map(x => ({ id: x.id, t: x.t, on: !!x.on, n: x.n, b: x.b, bn: x.t === 'bank' ? HK_BANKS[x.b] || 'ธนาคาร' : '', v: x.t === 'bank' ? x.v : x.t === 'pp' ? grpMask_(x.v) : '' })); }
/** op: add {t, v, b, n} · edit {id, v, b, n} · use {id} · del {id} (เรียกในล็อก) */
function hkAcctSet_(uid, op, a) {
  let L = hkAccts_(uid); a = a || {};
  const clean = t => String(t || '').replace(/[<>"'`\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g, '').replace(/\s+/g, ' ').trim().slice(0, 60), had = L.some(x => x.t === 'pp');
  const make = (t, v, b, n) => {
    v = String(v || '').replace(/\D/g, ''); n = clean(n);
    if (t === 'pp') { if (!/^(0\d{9}|\d{13}|\d{15})$/.test(v)) throw new Error('พร้อมเพย์ต้องเป็นเบอร์ 10 หลัก หรือเลข 13 หลัก'); b = ''; }
    else if (t === 'bank') { if (!HK_BANKS[String(b || '')]) throw new Error('เลือกธนาคารก่อน'); if (!/^\d{10,15}$/.test(v)) throw new Error('เลขบัญชีต้องเป็นตัวเลข 10–15 หลัก'); }
    else throw new Error('ไม่รู้จักบัญชีแบบนี้');
    if (!n) throw new Error('ใส่ชื่อบัญชีด้วย เพื่อนใช้เช็กก่อนโอน');
    const x = { t: t, v: v, b: String(b || ''), n: n }; x.id = hkPayId_(x); return x;
  };
  const at = L.findIndex(x => x.id === String(a.id || ''));
  if (op !== 'add' && at < 0) throw new Error('ไม่พบบัญชีนี้ ลองเปิดหน้าใหม่');
  if (op === 'add') {
    if (L.length >= HK_PAYS_MAX) throw new Error('เก็บได้ไม่เกิน ' + HK_PAYS_MAX + ' บัญชี ลบอันที่ไม่ใช้ก่อน');
    const x = make(String(a.t || ''), a.v, a.b, a.n); if (L.some(y => y.id === x.id)) throw new Error('มีบัญชีนี้อยู่แล้ว');
    x.on = !L.some(y => y.on); L.push(x);
  } else if (op === 'edit') {
    const o = L[at], x = o.t === 'qr' || o.t === 'img' ? Object.assign({}, o, { n: clean(a.n) }) : make(o.t, a.v || o.v, o.t === 'bank' ? a.b || o.b : '', a.n);
    if (L.some((y, i) => i !== at && y.id === x.id)) throw new Error('มีบัญชีนี้อยู่แล้ว'); x.on = o.on; L[at] = x;
  } else if (op === 'use') L.forEach((x, i) => { x.on = i === at; });
  else if (op === 'del') { const o = L[at]; L.splice(at, 1); if (o.t === 'img') { try { DriveApp.getFileById(o.v).setTrashed(true); } catch (e) {} } if (o.on && L.length && !L.some(x => x.on)) L[0].on = true; }
  else throw new Error('ไม่มีคำสั่งนี้');
  const q = L.find(x => x.on && x.t !== 'bank'), k = L.find(x => x.on && x.t === 'bank'), nm = (k || q || {}).n || '', was = hkUser_(uid).acctName || '';
  hkUserSave_(uid, Object.assign({ pp: q && q.t === 'pp' ? q.v : '', qr: q && q.t === 'qr' ? q.v : '', qrFile: q && q.t === 'img' ? q.v : '', acct: k ? k.v : '', bank: k ? k.b : '', acctName: nm, pays: JSON.stringify(L.map(x => ({ t: x.t, v: x.v, b: x.b, n: x.n }))) }, op === 'use' ? { hide: '' } : {}));   // เลือกใช้เอง = เลิกซ่อน · เพิ่ม/แก้/ลบ = คงที่ซ่อนไว้
  const out = { okN: nm && nm !== was ? hkSndRecheck_({ uid: uid }, {}).filter(x => x.ok).length : 0 };
  const pu = hkPpUse_(L); if (pu || had) out.ppUse = pu;   // ลบพร้อมเพย์อันสุดท้าย = ล้างในแอปด้วย
  return out;
}
function hkCrcOk_(s) {
  const body = s.slice(0, -4), want = s.slice(-4).toUpperCase();
  if (!/6304$/.test(body)) return false;
  let crc = 0xFFFF;
  for (let i = 0; i < body.length; i++) { crc ^= body.charCodeAt(i) << 8; for (let j = 0; j < 8; j++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xFFFF : (crc << 1) & 0xFFFF; }
  return ('000' + crc.toString(16).toUpperCase()).slice(-4) === want;
}
function hkFolder_(sub) {
  let root = null;
  const id = props.getProperty('HK_FOLDER_ID');
  if (id) { try { root = DriveApp.getFolderById(id); } catch (e) { root = null; } }
  if (!root) { root = DriveApp.createFolder(HK_FOLDER); props.setProperty('HK_FOLDER_ID', root.getId()); }
  if (!sub) return root;
  const it = root.getFoldersByName(sub);
  return it.hasNext() ? it.next() : root.createFolder(sub);
}

/** สร้าง/แก้บิลจากแอป (คนจ่ายก่อนตั้งยอดทุกคนเอง ระบบเช็กว่ารวมแล้วตรงยอดบิล) */
function hkCreate_(me, grp, p, old) {
  if (old && old.payer.uid !== me.uid) throw new Error('แก้ได้เฉพาะคนจ่ายก่อน');
  if (!grp && !old) throw new Error('สร้างบิลได้จากในกลุ่มเท่านั้น (พิมพ์ หาร ในกลุ่ม แล้วกดสร้างบิลใหม่)');
  const gid = old ? old.gid : grp.gid;
  // 🔁 กดส่งซ้ำ / เน็ตหลุดแล้วลองใหม่ (rid เดิม) = คืนบิลที่สร้างไปแล้ว ไม่สร้างซ้ำ
  const ridK = !old && /^[\w-]{8,40}$/.test(String(p.rid || '')) ? 'hkrid:' + me.uid.slice(-12) + ':' + p.rid : '';
  if (ridK) { const done = CacheService.getScriptCache().get(ridK); if (done) { try { const ob = hkGet_(done); return { bill: hkView_(ob, me), msg: hkCardFlex_(ob, 'บิลใหม่'), dup: true }; } catch (e) {} } }
  const seen = (grpCfg_()[gid] || {}).seen || {};
  const totalS = Math.round(Number(p.totalS) || 0);
  if (totalS > 100000000) throw new Error('บิลละไม่เกิน 1,000,000 บาท แบ่งเป็นหลายบิลได้');
  if (totalS <= 0) throw new Error('ยอดรวมไม่ถูกต้อง');
  if (old && old.poolRole && old.poolRole !== 'spend') throw new Error('บิลของกองกลาง แก้ในหน้ากองกลางแทน');
  let pool = null;
  const poolId = old ? (old.poolRole === 'spend' ? old.pool : '') : p.pool;
  if (poolId) {   // 🏦 จ่ายจากกองกลาง (ใหม่/แก้): เฉพาะคนถือกอง · กองต้องยังเปิด · คนในบิลต้องเป็นคนในกอง
    pool = poolGet_(poolId, old ? null : grp);
    if (pool.holder.uid !== me.uid) throw new Error('จ่ายบิลจากกองได้เฉพาะ ' + pool.holder.name + ' (คนถือกอง)');
    if (pool.status !== 'open') throw new Error('กองนี้ปิดแล้ว');
    if (pool.equal) p = Object.assign({}, p, poolEqualSplit_(pool, totalS));   // หารเท่ากันทั้งกอง: ไม่สนยอดรายคนที่ส่งมา
    if ((p.members || []).some(x => !x.uid || !pool.members.some(m => m.uid === String(x.uid)))) throw new Error('บิลจากกองเลือกได้เฉพาะคนในกอง (เพิ่มคนเข้ากองได้ในหน้ากองกลาง)');
  }
  const mode = /^(equal|share|hours|items|custom)$/.test(p.mode) ? p.mode : 'custom';
  const keys = {};
  const members = (Array.isArray(p.members) ? p.members : []).slice(0, 40).map(x => {
    const uid = String(x.uid || '');
    const pm = pool && pool.members.find(m => m.uid === uid);
    if (uid && (uid === me.uid || !(seen[uid] || pm))) return null;   // เลือกได้เฉพาะคนที่บอทรู้จักในกลุ่ม (คนในกองนับด้วย แม้ชื่อหลุดจากรายชื่อกลุ่ม)
    const name = uid ? seen[uid] || pm.name : String(x.name || '').trim().replace(/^\+/, '').slice(0, 30);
    if (!name) return null;
    const k = uid || 'o:' + name;
    if (keys[k]) return null;
    keys[k] = 1;
    let by = null;
    if (x.byUid && String(x.byUid) !== uid) {   // 🤝 จ่ายแทน: คนนอกกลุ่ม หรือเพื่อนในกลุ่ม (เอิร์ธจ่ายให้อ๊อก) · ยอดไปรวมกับคนที่จ่ายแทน ทวงคนนั้น
      const bu = String(x.byUid);
      if (bu === me.uid || bu === 'me') by = { uid: me.uid, name: me.disp };
      else if (seen[bu]) by = { uid: bu, name: seen[bu] };
    }
    const amtS = Math.round(Number(x.amtS) || 0);
    if (amtS < 0) throw new Error('ยอดติดลบไม่ได้');
    const prev = old && old.members.find(m => m.k === k);
    // 🔐 แถวที่แจ้งจ่าย/ได้เงินแล้ว ห้ามเปลี่ยนยอด (เดิมเปลี่ยนแล้วกลับมาค้างเต็มจำนวน ทวงซ้ำ) → ยกเลิกสถานะในหน้าติดตามก่อน
    if (!pool && prev && prev.st !== 'wait' && prev.amtS !== amtS && !(by && by.uid === me.uid)) throw new Error((prev.by ? prev.by.name : prev.name) + ' แจ้งจ่ายแล้ว ' + grpB_(prev.amtS) + ' · ถ้าจะเปลี่ยนยอด เปิดหน้าติดตาม ' + (prev.st === 'ok' ? 'กดยกเลิก "ได้รับแล้ว" แล้ว' : '') + 'กด "ยังไม่ได้รับเงิน" ของเขาก่อน แก้บิลเสร็จค่อยกดได้รับแล้วให้เขา');
    const keep = prev && prev.amtS === amtS && (!!prev.by === !!by) && (!by || prev.by.uid === by.uid);
    const st = by && by.uid === me.uid ? 'ok' : keep ? prev.st : 'wait';
    const row = { k: k, uid: uid, name: name, out: !uid, by: by, amtS: amtS, units: Number(x.units) || 0, items: (x.items || []).map(String).slice(0, 30), st: st, at: keep ? prev.at || '' : '', slip: keep ? prev.slip || '' : '' };
    // ⏱ แก้บิลแล้วต้องคงเวลาที่เขาแจ้งจ่าย + ข้อมูลสลิปไว้ (เดิมหาย → โพเดียมนับเวลาจากตอนคนจ่ายก่อนกดยืนยัน · เจ้าของแจ้ง 11 ธ.ค. 2569)
    if (keep) HK_EDIT_KEEP.forEach(f => { if (prev[f] != null && prev[f] !== '') row[f] = prev[f]; });
    return row;
  }).filter(m => m && m.amtS > 0);
  if (!members.length) throw new Error('เลือกคนที่ต้องจ่ายอย่างน้อย 1 คน');
  members.forEach(m => { if (!m.by || m.by.uid === me.uid) return; const t = members.find(x => x.uid === m.by.uid); if (t && t.by) throw new Error(m.by.name + ' มีคนจ่ายแทนอยู่แล้ว เลือกให้ ' + t.by.name + ' จ่ายแทน ' + m.name + ' แทน'); });   // 🤝 กันจ่ายแทนซ้อนสองชั้น
  if (old && !pool) { const gone = old.members.filter(m => m.st !== 'wait' && !members.some(x => x.k === m.k) && !(m.by && m.by.uid === me.uid)); if (gone.length) throw new Error(gone.map(m => m.by ? m.by.name : m.name).join(', ') + ' แจ้งจ่ายแล้ว เอาออกจากบิลไม่ได้ · ยกเลิกสถานะในหน้าติดตามก่อน'); }
  if (old && old.owe && old.owe.debts) {   // 🛡 เจ้าของจดรับคืนเองในแอปแล้ว (แถวยังเป็น wait) = เอาออก/ลดยอดต่ำกว่าที่คืนไม่ได้ (เดิมยอดที่คืนเกินหายเงียบ)
    const all = oweAll_(), bad = [];
    Object.keys(old.owe.debts).forEach(k => {
      const d = all.find(x => x.id === old.owe.debts[k]); if (!d) return;
      const paid = (d.payments || []).filter(x => !x.gk && !/แจ้งในกลุ่ม LINE/.test(String(x.via || ''))).reduce((t, x) => t + Math.round((Number(x.amount) || 0) * 100), 0);
      if (!paid) return;
      const nm = members.find(x => x.k === k), om = old.members.find(x => x.k === k);
      if (!nm || nm.amtS < paid) bad.push((om ? (om.by ? om.by.name : om.name) : k) + ' (คืนแล้ว ' + grpB_(paid) + ')');
    });
    if (bad.length) throw new Error(bad.join(', ') + ' · ยอดใหม่ต้องไม่ต่ำกว่าที่คืนแล้ว ถ้าจะแก้ ยกเลิกรายการรับคืนในแอปก่อน');
  }
  const payerIn = p.payerIn !== false;
  const shareS = payerIn ? Math.max(0, Math.round(Number(p.payerShareS) || 0)) : 0;
  const sum = shareS + grpSum_(members);
  if (sum !== totalS) throw new Error('ยอดของทุกคนรวมกัน (' + grpB_(sum) + ') ไม่ตรงยอดบิล ' + grpB_(totalS));
  const items = (Array.isArray(p.items) ? p.items : []).slice(0, 60).map(it => ({ name: String(it.name || '').slice(0, 60), priceS: Math.round(Number(it.priceS) || 0), who: (it.who || []).map(String).slice(0, 40) })).filter(it => it.name);
  const newRc = /^[\w-]{20,}$/.test(String(p.rcpt || '')) && CacheService.getScriptCache().get('hkrc:' + p.rcpt) === me.uid ? String(p.rcpt) : '';
  const rcpt = newRc || (old && p.keepRcpt ? old.rcpt || '' : '');
  const cat = Object.prototype.hasOwnProperty.call(HK_CAT_MONEY, String(p.cat || '')) ? String(p.cat) : '';
  const b = old || { id: Utilities.getUuid().replace(/-/g, ''), gid: gid, token: grpTok_(), v: 2, via: 'app', created: stamp_(), status: 'open' };
  Object.assign(b, {
    title: String(p.title || '').trim().slice(0, 60) || 'หารกัน', date: /^\d{4}-\d{2}-\d{2}$/.test(String(p.date || '')) ? p.date : (old ? old.date : todayStr_()),
    totalS: totalS, mode: mode, unit: String(p.unit || 'ชม.').slice(0, 10), items: items, payerIn: payerIn, selfUnits: mode === 'hours' && !!p.selfUnits, hideOthers: !!p.hideOthers, cat: cat, rcpt: rcpt,
    payer: { uid: me.uid, name: me.disp, shareS: shareS, units: Number(p.payerUnits) || 0, items: (p.payerItems || []).map(String).slice(0, 30) },
    members: members, edited: old ? stamp_() : '',
  });
  const parts = pool && pool.equal ? null : hkParts_(p, members, shareS, totalS);
  if (parts) { b.parts = parts; b.selfUnits = false; if (!b.cat) b.cat = parts.slice().sort((x, y) => y.totalS - x.totalS)[0].cat || ''; } else delete b.parts;
  const fx = hkFx_(p.fx);
  if (fx) { fx.origS = Math.max(0, Math.round(Number((p.fx || {}).origS) || 0)); b.fx = fx; } else delete b.fx;
  const rateS = Math.max(0, Math.round(Number(p.rateS) || 0));
  if (!parts && rateS) b.calc = { rateS: rateS, qty: Math.max(0, Number(p.qty) || 0), unit: String(p.calcUnit || p.unit || '').slice(0, 10) }; else delete b.calc;
  b.status = members.every(m => m.st === 'ok') ? 'done' : 'open';
  if (!old) { try { grpHistAdd_(b); } catch (e) { console.warn('ghist: ' + e); } }
  if (!old && !pool && p.repeatDay) grpRecSave_(b, p.repeatDay);
  if (!old && !pool) { try { wpBill_(b); } catch (e) { console.warn('wpBill: ' + e); } }   // 🔔
  if (pool) {
    Object.assign(b, { status: 'pool', pool: pool.id, poolRole: 'spend', poolName: pool.name });
    b.members.forEach(m => { m.st = 'ok'; });
  }
  // 📒 จดลงแอปเจ้าของ: แก้บิล = ล้างของเดิมหลังตรวจทุกอย่างผ่านแล้ว (เดิมล้างก่อนตรวจ ตรวจไม่ผ่าน = รายการในแอปหาย)
  if (old) { try { grpOweVoid_(b, true); } catch (e) { console.warn('grpOweVoid: ' + e); } }
  try {
    b.owe = grpOweCreate_(b); delete b.oweErr;
    // แก้บิล: คนที่จ่าย/ยืนยันไว้แล้วยังนับว่าจ่ายแล้ว (เดิมกลับมาเป็นค้างใหม่ทั้งหมด)
    if (old && b.owe && b.owe.debts) { grpOweCarry_(b); b.members.forEach(m => { delete m.owePay; const close = b.owe.mine ? m.st !== 'wait' : m.st === 'ok'; if (close) { grpOwePay_(b, m); if (!m.owePay) m.owePay = 'app'; } }); }   // ปิดไปแล้วด้วยรายการคืนที่จดเองในแอป = จำว่าเป็นของแอป (กันยกเลิกในเว็บแล้วสองฝั่งไม่ตรง)
  } catch (e) { b.oweErr = String(e && e.message || e).slice(0, 200); console.error('grpOwe: ' + (e.stack || e)); try { clientErr_({ page: 'Group.gs', msg: 'grpOwe ' + b.oweErr, src: b.id }, 'server'); } catch (x) {} }
  grpSave_(b);
  if (old && !pool) grpPartFix_(b);   // 💸 ยอดใหม่ไม่เกินที่จ่ายมาแล้ว = ปิดแถว + ส่วนเกินให้เจ้าของเงินเลือก
  if (!old && !pool) { try { grpCreditApply_(b); } catch (e) { console.warn('credit: ' + e); } }   // 🐷 เงินที่โอนเกินบิลก่อน หักให้เลย
  if (ridK) { try { CacheService.getScriptCache().put(ridK, b.id, 21600); } catch (e) {} }
  if (pool) {
    return { pool: poolView_(pool, me), msg: poolFlex_(pool, b, old ? 'แก้' : '') };
  }
  let gacha = null;   // 🎰 สร้างบิลหาร = ลุ้นตั๋ววันละครั้ง
  if (!old) { try { gacha = gachaChance_(me.uid, 'create'); } catch (e) { console.warn('gacha: ' + e); } }
  return { bill: hkView_(b, me), msg: hkCardFlex_(b, old ? 'แก้บิล' : 'บิลใหม่'), gacha: gacha };
}

/** 🍜 โหวตที่ยังเปิดในกลุ่ม (ล่าสุดก่อน ≤3) + ผลที่เพิ่งจบใน 3 ชม. · ใช้ในหน้าแรกเว็บ */
function eatOpen_(gid, uid) {
  const qq = grpSlipQ_(), now = Date.now(), out = [];
  Object.keys(qq).forEach(id => { const q = qq[id]; if (!q || q.k !== 'eat' || q.gid !== gid) return;
    if (q.st !== 'open' && now - (q.done || q.at) > 3 * 36e5) return;
    out.push({ id: id, title: q.title, kind: q.kind, mode: q.mode, st: q.st === 'open' && q.end && now >= q.end ? 'due' : q.st, end: q.end || 0, at: q.at, n: q.opts.length, v: Object.keys(q.votes || {}).length, mine: (q.votes || {})[uid] != null, win: q.st === 'done' && q.opts[q.win] ? q.opts[q.win].n : '' }); });
  return out.sort((a, b) => (a.st === 'done') - (b.st === 'done') || b.at - a.at).slice(0, 3);
}
/* ===================== 🍜 กินไหนดี: เสนอ + โหวต + สุ่ม (BACKEND 87 · เจ้าของสั่ง 21 ธ.ค. 2569 · ไอเดียจอ) =====================
 * เก็บใน SlipQ k:'eat' (3 วัน) { kind:'shop'|'type'|'go', title, by{uid,name}, gid, at, end(ms|0), opts[{n,by}], votes{uid:i}, names{uid:name}, st:'open'|'done', win, how:'vote'|'spin'|'tie', told }
 * ใครในกลุ่มก็เปิด/เสนอ/โหวตได้ · คนเปิดเท่านั้นกด สุ่ม / ปิดโหวต · หมดเวลา = ปิดเองตอนมีคนเปิดหน้า (ประกาศผลด้วย reply/liff ไม่กินโควตา · ไม่มีคนเปิด = grpPush_ ตามกติกาประหยัดโควตา) */
const EAT_TYPES = ['ชาบู/สุกี้', 'หมูกระทะ', 'ปิ้งย่าง', 'ส้มตำ/อีสาน', 'ญี่ปุ่น', 'เกาหลี', 'ก๋วยเตี๋ยว', 'อาหารตามสั่ง', 'บุฟเฟ่ต์', 'อาหารทะเล', 'คาเฟ่/ของหวาน', 'ฟาสต์ฟู้ด'];
const GO_TYPES = ['คาเฟ่/ของหวาน', 'คาราโอเกะ', 'ดูหนัง', 'ตีแบด', 'พิกเกิลบอล', 'เตะบอล', 'นั่งชิลฟังเพลง', 'เดินห้าง', 'บอร์ดเกม', 'โบว์ลิ่ง', 'ดูซีรีส์ที่บ้าน', 'ไปเที่ยวทะเล'];   // 🧭 ไปไหนต่อดี (BACKEND 103)
const eatKind_ = k => k === 'type' || k === 'go' ? k : 'shop';
/** 🖼 ภาพการ์ดผลตามชื่อที่ได้: อาหาร = 42-<n> · ไปไหนต่อ = 45-<n> (เลข n เดียวกับการ์ดเปิดบิล 24-<n>) · ไม่รู้จัก = ภาพกลาง */
const EAT_HERO = [['4', /บาร์บีคิว|บาบีคิว|เกาหลี/], ['5', /^mk\b|เอ็มเค|ตี๋น้อย/i], ['20', /ญี่ปุ่น|ฟาสต์|ทะเล|กุ้ง|ปู|แมคโดนัลด์|mcdonald|บอนชอน|สเต๊ก|สเต็ก/i], ['6', /ของหวาน|ไอติม|ไอศกรีม|สตาร์บัค|starbucks|อเมซอน/i], ['1', /ตามสั่ง|ข้าว|กะเพรา|โรงอาหาร/]];
const GO_HERO = [['18', /ซีรีส์|ที่บ้าน|อยู่บ้าน/], ['11', /ร้องเพลง|ฟังเพลง|ดนตรีสด|นั่งชิล/], ['12', /เที่ยว|ทะเล|ภูเขา|ต่างจังหวัด|แคมป์/], ['19', /คอน(?!โด|เทนเนอร์)/], ['6', /ของหวาน|ไอติม|ไอศกรีม|สตาร์บัค|starbucks/i]];
function eatHero_(kind, name) {
  const go = kind === 'go', s = String(name || ''), ok = go ? /^24-(6|8|9|10|11|12|13|18|19)$/ : /^24-(2|3|4|5|6|7|16|20)$/;
  const own = (go ? GO_HERO : EAT_HERO).find(x => x[1].test(s)), bill = BILL_HERO.find(x => ok.test(x[0]) && x[1].test(s));
  const n = go ? (own ? own[0] : bill ? bill[0].slice(3) : '0') : (bill ? bill[0].slice(3) : own ? own[0] : '');
  return (go ? '45' : '42') + (n ? '-' + n : '');
}
const EAT_MAX = 12;   // ตัวเลือกต่อรอบ (เจ้าของ: 12 ก็เยอะแล้ว · ฉากสุ่มโชว์ครบทุกชื่อ)
const eatNorm_ = x => String(x || '').replace(/\s+/g, ' ').trim().slice(0, 40);
function eatView_(id, q, me) {
  const cnt = q.opts.map(() => 0), who = q.opts.map(() => []);
  Object.keys(q.votes || {}).forEach(u => { const i = q.votes[u]; if (cnt[i] != null) { cnt[i]++; who[i].push((q.names || {})[u] || 'เพื่อน'); } });
  return { id: id, kind: q.kind, title: q.title, by: q.by.name, mine: me.uid === q.by.uid, end: q.end || 0, now: Date.now(), st: q.st, mode: q.mode || 'vote', win: q.win == null ? -1 : q.win, how: q.how || '', sty: q.sty || '',
    max: EAT_MAX, opts: q.opts.map((o, i) => ({ n: o.n, by: o.by, c: cnt[i], who: who[i].slice(0, 12), ed: eatCan_(q, i, me.uid) })), my: (q.votes || {})[me.uid] == null ? -1 : q.votes[me.uid], voters: Object.keys(q.votes || {}).length,
    fav: q.st === 'done' && q.opts[q.win] ? eatFavs_(q.gid)[q.kind].some(x => x.toLowerCase() === q.opts[q.win].n.toLowerCase()) : false };
}
/** ✏️ แก้/ลบตัวเลือกได้ไหม: คนเปิด = ทุกอัน · คนเสนอ = ของตัวเอง ตราบใดที่ยังไม่มีคนอื่นโหวต */
function eatCan_(q, i, uid) {
  if (q.st !== 'open' || !q.opts[i]) return false;
  if (uid === q.by.uid) return true;
  return !!q.opts[i].uid && q.opts[i].uid === uid && !Object.keys(q.votes || {}).some(u => u !== uid && q.votes[u] === i);
}
/** หาตัวเลือกด้วยชื่อที่คนกดเห็น (ลำดับเลื่อนได้เมื่อมีคนลบ) · แอปเก่าส่งแต่ลำดับ */
const eatAt_ = (q, p) => p.n != null ? q.opts.findIndex(o => o.n === String(p.n)) : Number(p.i);
function eatWinner_(q, spin) {
  if (!q.opts.length) throw new Error('ยังไม่มีตัวเลือก เสนอก่อนอย่างน้อย 1 อย่าง');
  if (spin) return { i: Math.floor(Math.random() * q.opts.length), how: 'spin' };
  const cnt = q.opts.map(() => 0); Object.keys(q.votes || {}).forEach(u => { if (cnt[q.votes[u]] != null) cnt[q.votes[u]]++; });
  const top = Math.max.apply(null, cnt), tie = cnt.map((c, i) => c === top ? i : -1).filter(i => i > -1);
  return { i: tie[Math.floor(Math.random() * tie.length)], how: top === 0 ? 'spin' : tie.length > 1 ? 'tie' : 'vote' };
}
function eatCard_(id, gid, q, done) {
  const tok = grpEnsureTok_(gid) || '', w = done ? q.opts[q.win] : null, go = q.kind === 'go', url = x => ({ type: 'uri', uri: hkUrl_(tok, '', x) });
  if (done) {
    const howT = q.how === 'spin' ? '🎲 แมวสุ่มได้' : q.how === 'tie' ? '⚖️ คะแนนเสมอ แมวสุ่มชี้ขาด' : '🗳 โหวตชนะ';
    const btns = [q.kind === 'type' ? { label: 'เลือกร้าน' + w.n.slice(0, 12) + 'ต่อ', action: url('eat=new&k=shop&t=' + encodeURIComponent(w.n)) }
      : { label: go ? 'เสร็จแล้ว หารบิลนี้' : 'กินเสร็จแล้ว หารร้านนี้', action: url('v=new&t=' + encodeURIComponent(w.n)) }, { label: q.how === 'vote' ? 'ดูผลโหวต' : '🎊 ดูฉากสุ่ม', action: url('eat=' + id) }];
    if (q.kind === 'shop') btns.push({ label: '🧭 กินเสร็จ ไปไหนต่อดี', action: url('eat=new&k=go') });
    return oaCard_({ theme: 'pop', hero: eatHero_(q.kind, w.n), alt: 'ได้แล้ว ' + w.n, kicker: (go ? 'ได้ที่ไปแล้ว' : q.kind === 'type' ? 'ได้ประเภทแล้ว' : 'ได้ร้านแล้ว') + ' · ' + howT, title: (go ? '🧭 ' : '🍽 ') + w.n,
      sub: q.title + (q.mode === 'spin' ? ' · จาก ' + q.opts.length + ' ตัวเลือก' : ' · โหวต ' + Object.keys(q.votes || {}).length + ' คน'), btns: btns });
  }
  const left = q.end ? Math.max(1, Math.round((q.end - Date.now()) / 60000)) : 0;
  const sp = q.mode === 'spin', what = go ? 'ที่ไป' : q.kind === 'type' ? 'ประเภท' : 'ร้าน';
  return oaCard_({ theme: 'night', hero: go ? '45' : '41', alt: q.title, kicker: (go ? '🧭 ไปไหนต่อดี' : q.kind === 'type' ? '🍜 กินอะไรดี' : '🍜 กินร้านไหนดี') + (sp ? ' · 🎲 สุ่ม' + what : ' · 🗳 โหวต' + what),
    title: q.title, sub: q.by.name + (sp ? ' จะสุ่มให้ · ใครก็เสนอ' + what + 'เข้าวงล้อได้' + (left ? ' · สุ่มใน ' + left + ' นาที' : '') : ' เปิดโหวต · ใครก็เสนอ' + what + 'และโหวตได้' + (left ? ' · ปิดใน ' + left + ' นาที' : '')),
    btns: [{ label: sp ? '➕ เสนอเข้าวงล้อ' : '🗳 เสนอ / โหวต', action: url('eat=' + id) }] });
}
/** ⭐ ร้าน/ประเภทประจำของกลุ่ม (เฉพาะที่มีคนกดดาว · เจ้าของสั่ง 22 ธ.ค. 2569) · prop EATF_<gid> {shop:[], type:[]} อย่างละ ≤20 */
function eatFavs_(gid) { let o; try { o = JSON.parse(props.getProperty('EATF_' + gid) || '{}'); } catch (e) { o = {}; } return { shop: o.shop || [], type: o.type || [], go: o.go || [] }; }
function eatFavSet_(gid, kind, name, on) {
  const n = eatNorm_(name); if (!n) throw new Error('พิมพ์ชื่อก่อน');
  let f = null;
  grpLocked_(null, () => {
    f = eatFavs_(gid); const l = f[kind].filter(x => x.toLowerCase() !== n.toLowerCase());
    if (on && l.length >= 20) throw new Error('ติดดาวได้ไม่เกิน 20 รายการ เอาอันเก่าออกก่อนนะ');
    f[kind] = on ? l.concat(n) : l; props.setProperty('EATF_' + gid, JSON.stringify(f));
  });
  return f;
}
function hkEat_(me, grp, p) {
  if (!grp) throw new Error('เปิดจากในกลุ่มก่อน');
  const op = String(p.op || 'view');
  if (op === 'new') {
    const kind = eatKind_(p.kind), mins = [0, 5, 10, 15, 30, 60, 120].indexOf(Number(p.mins)) > -1 ? Number(p.mins) : 0;
    const seed = (Array.isArray(p.opts) ? p.opts : kind === 'type' ? EAT_TYPES.slice(0, 8) : kind === 'go' ? GO_TYPES.slice(0, 8) : []).map(eatNorm_).filter(Boolean), opts = [];
    seed.forEach(n => { if (opts.length < EAT_MAX && !opts.some(o => o.n.toLowerCase() === n.toLowerCase())) opts.push({ n: n, by: me.disp, uid: me.uid }); });
    const id = 'eat' + Utilities.getUuid().replace(/-/g, '').slice(0, 12);
    const mode = p.mode === 'spin' ? 'spin' : 'vote';
    const q = { k: 'eat', kind: kind, mode: mode, title: eatNorm_(p.title) || (kind === 'go' ? 'ไปไหนต่อดี' : kind === 'type' ? 'มื้อนี้กินอะไรดี' : 'มื้อนี้กินร้านไหนดี'), by: { uid: me.uid, name: me.disp }, gid: grp.gid, at: Date.now(), end: mins ? Date.now() + mins * 60000 : 0, opts: opts, votes: {}, names: {}, st: 'open' };
    grpLocked_(null, () => { const qq = grpSlipQ_(); qq[id] = q; grpSlipQSave_(qq); });
    return { eat: eatView_(id, q, me), msg: hkTell_(grp.gid, p, eatCard_(id, grp.gid, q, false)) };   // เปิดจากนอกแชทกลุ่ม = แมวส่งการ์ดชวนเข้ากลุ่มให้ (เดิมไม่มีใครรู้ว่าเปิด)
  }
  if (op === 'fav') return { favs: eatFavSet_(grp.gid, eatKind_(p.kind), p.name, !!p.on) };
  if (op === 'hist') { const h = grpHistList_(grp.gid); return { favs: eatFavs_(grp.gid), hist: h.top.concat(h.recent).filter(x => !x.cat || x.cat === 'food').map(x => x.name).slice(0, 12), types: EAT_TYPES, goTypes: GO_TYPES }; }
  const id = String(p.id || '');
  let out = null;
  grpLocked_(null, () => {
    const qq = grpSlipQ_(), q = qq[id];
    if (!q || q.k !== 'eat') throw new Error('โหวตนี้หมดเวลาแล้ว (เก็บไว้ 3 วัน) เปิดใหม่ได้เลย');
    if (q.gid !== grp.gid) throw new Error('โหวตนี้เป็นของกลุ่มอื่น');
    let msg = null, ch = false;
    const finish = spin => { const w = eatWinner_(q, spin); q.win = w.i; q.how = w.how; q.st = 'done'; q.done = Date.now(); if (!q.sty) q.sty = ['slot', 'wheel', 'gacha', 'box', 'lights', 'ang'][Math.floor(Math.random() * 6)]; ch = true; };
    if (q.st === 'open' && q.end && Date.now() >= q.end && q.opts.length) finish(q.mode === 'spin');   // ⏰ หมดเวลา = ปิดเอง (แบบสุ่ม = แมวสุ่มให้)
    if (op === 'add') {
      if (q.st !== 'open') throw new Error('ปิดโหวตแล้ว');
      const n = eatNorm_(p.name); if (!n) throw new Error('พิมพ์ชื่อก่อน');
      const i = q.opts.findIndex(o => o.n.toLowerCase() === n.toLowerCase());
      if (i < 0) { if (q.opts.length >= EAT_MAX) throw new Error('ครบ ' + EAT_MAX + ' ตัวเลือกแล้ว ลบอันที่ไม่เอาก่อนนะ'); q.opts.push({ n: n, by: me.disp, uid: me.uid }); }
      if (p.vote) { q.votes[me.uid] = i < 0 ? q.opts.length - 1 : i; q.names[me.uid] = me.disp; }
      ch = true;
    } else if (op === 'edit' || op === 'del') {   // ✏️ แก้ชื่อ / ลบตัวเลือก
      if (q.st !== 'open') throw new Error('ได้ผลแล้ว แก้ไม่ได้');
      const i = eatAt_(q, { n: String(p.n || '') });
      if (i < 0) throw new Error('มีคนแก้หรือลบรายการนี้ไปแล้ว');
      if (!eatCan_(q, i, me.uid)) throw new Error(q.opts[i].uid === me.uid ? 'มีคนโหวตรายการนี้แล้ว ให้ ' + q.by.name + ' (คนเปิด) แก้ให้' : 'แก้ได้เฉพาะคนที่เสนอ หรือ ' + q.by.name + ' (คนเปิด)');
      if (op === 'edit') {
        const n = eatNorm_(p.name); if (!n) throw new Error('พิมพ์ชื่อก่อน');
        if (q.opts.some((o, k) => k !== i && o.n.toLowerCase() === n.toLowerCase())) throw new Error('มี ' + n + ' ในรายการแล้ว');
        q.opts[i].n = n;
      } else {
        q.opts.splice(i, 1);
        Object.keys(q.votes).forEach(u => { if (q.votes[u] === i) delete q.votes[u]; else if (q.votes[u] > i) q.votes[u]--; });
      }
      ch = true;
    } else if (op === 'title') {
      if (me.uid !== q.by.uid) throw new Error('แก้หัวข้อได้เฉพาะ ' + q.by.name + ' (คนเปิด)');
      if (q.st !== 'open') throw new Error('ได้ผลแล้ว แก้ไม่ได้');
      const n = eatNorm_(p.name); if (!n) throw new Error('พิมพ์หัวข้อก่อน');
      q.title = n; ch = true;
    } else if (op === 'mode') {   // 🔁 คนเปิดเปลี่ยนใจ: โหวต ↔ สุ่ม (ตัวเลือกเดิมอยู่ครบ)
      if (me.uid !== q.by.uid) throw new Error('เปลี่ยนได้เฉพาะ ' + q.by.name + ' (คนเปิด)');
      if (q.st !== 'open') throw new Error('ได้ผลแล้ว');
      q.mode = p.mode === 'spin' ? 'spin' : 'vote'; ch = true;
    } else if (op === 'vote') {
      if (q.st !== 'open') throw new Error('ปิดโหวตแล้ว');
      if (q.mode === 'spin') throw new Error('รอบนี้เป็นแบบสุ่ม ช่วยเสนอตัวเลือกได้ แต่ไม่ต้องโหวต');
      const i = eatAt_(q, p);
      if (!(i >= 0 && i < q.opts.length)) throw new Error('รายการนี้เพิ่งถูกแก้หรือลบ ลองเลือกใหม่');
      if (q.votes[me.uid] === i) delete q.votes[me.uid]; else { q.votes[me.uid] = i; q.names[me.uid] = me.disp; }
      ch = true;
    } else if (op === 'spin' || op === 'close') {
      if (me.uid !== q.by.uid) throw new Error('กดได้เฉพาะ ' + q.by.name + ' (คนเปิดโหวต)');
      if (q.st !== 'open') throw new Error('ปิดโหวตไปแล้ว');
      q.sty = /^(slot|wheel|gacha|box|lights|ang)$/.test(String(p.sty || '')) ? String(p.sty) : ['slot', 'wheel', 'gacha', 'box', 'lights', 'ang'][Math.floor(Math.random() * 6)];   // 🎊 ฉากจับฉลาก (ทุกคนเห็นแบบเดียวกัน)
      finish(op === 'spin');
    } else if (op !== 'view') throw new Error('คำสั่งไม่ถูกต้อง');
    if (q.st === 'done' && !q.told) { q.told = 1; ch = true; msg = eatCard_(id, q.gid, q, true); }
    if (ch) { qq[id] = q; grpSlipQSave_(qq); }
    out = { eat: eatView_(id, q, me), msg: msg ? hkTell_(q.gid, p, msg) : null };
  });
  return out;
}
/** ⏰ หมดเวลาแล้วยังไม่มีใครเปิดหน้า = ประกาศผลตอนมีคนพิมพ์ในกลุ่ม (reply ไม่กินโควตา) · เช็กชีตไม่เกิน 10 นาทีละครั้ง/กลุ่ม */
function eatDue_(gid) {
  const c = CacheService.getScriptCache(), ck = 'eatchk:' + gid.slice(-16);
  if (c.get(ck)) return [];
  c.put(ck, '1', 600);
  const out = [];
  grpLocked_(null, () => {
    const qq = grpSlipQ_(); let ch = false;
    Object.keys(qq).forEach(id => { const q = qq[id];
      if (out.length >= 1 || !q || q.k !== 'eat' || q.gid !== gid || q.told || q.st !== 'open' || !q.end || Date.now() < q.end || !q.opts.length) return;
      const w = eatWinner_(q, q.mode === 'spin'); q.win = w.i; q.how = w.how; q.st = 'done'; q.told = 1; if (!q.sty) q.sty = ['slot', 'wheel', 'gacha', 'box', 'lights', 'ang'][Math.floor(Math.random() * 6)]; ch = true; out.push(eatCard_(id, gid, q, true)); });
    if (ch) grpSlipQSave_(qq);
  });
  return out;
}

/* ===================== 🙋 เปิดบิลแทนเพื่อน (BACKEND 87 · เจ้าของสั่ง 21 ธ.ค. 2569) =====================
 * คนเปิด (เช่น เอิร์ธ) กรอกบิลแบบปกติ + เลือก "ใครจ่ายก่อน" = ชาญ → เก็บเป็น "ข้อเสนอ" (ยังไม่ใช่บิล ไม่ทวงใคร) ในแท็บ SlipQ (k:'pd', 3 วัน)
 * การ์ดในกลุ่ม "รอชาญยืนยัน" → ชาญแตะ → ✅ ยืนยัน = hkCreate_ ในนามชาญ (คนจ่ายก่อนจริง เงินเข้าบัญชีชาญ ตรวจสลิปด้วยชื่อชาญ) · ❌ ไม่ใช่ = ทิ้ง
 * ผิดตรงไหน ชาญแก้บิลเองได้ตามปกติหลังยืนยัน · หลายรายการ/กองกลาง/แก้บิล ใช้แบบนี้ไม่ได้ */
function hkPropose_(me, grp, p) {
  if (!grp) throw new Error('เปิดบิลแทนได้จากในกลุ่มเท่านั้น');
  if (p.pool || p.b || p.parts) throw new Error('เปิดบิลแทนใช้กับบิลหลายรายการ/กองกลางไม่ได้');
  const seen = (grpCfg_()[grp.gid] || {}).seen || {}, fu = String(p.forUid || '');
  if (!fu || fu === me.uid || !seen[fu]) throw new Error('เลือกคนจ่ายก่อนจากคนในกลุ่มนี้');
  const sw = k => k === 'me' ? me.uid : k === fu ? 'me' : k;   // สลับ ฉัน ↔ คนจ่ายก่อน
  const mem = (Array.isArray(p.members) ? p.members : []).slice(0, 40), pr = mem.find(x => String(x.uid || '') === fu);
  const out = Object.assign({}, p, {
    payerIn: !!pr, payerShareS: pr ? Math.round(Number(pr.amtS) || 0) : 0, payerUnits: pr ? Number(pr.units) || 0 : 0, payerItems: pr ? (pr.items || []) : [],
    members: mem.filter(x => String(x.uid || '') !== fu).map(x => Object.assign({}, x, { byUid: x.byUid === 'me' ? me.uid : x.byUid || '' }))
      .concat(p.payerIn !== false && Math.round(Number(p.payerShareS) || 0) > 0 ? [{ uid: me.uid, name: me.disp, byUid: '', amtS: Math.round(Number(p.payerShareS) || 0), units: Number(p.payerUnits) || 0, items: p.payerItems || [] }] : []),
    items: (Array.isArray(p.items) ? p.items : []).map(it => Object.assign({}, it, { who: (it.who || []).map(String).map(sw) })),
    repeatDay: 0, rid: '', forUid: '' });
  const totalS = Math.round(Number(p.totalS) || 0), sum = out.payerShareS + out.members.reduce((t, x) => t + Math.round(Number(x.amtS) || 0), 0);
  if (totalS <= 0 || sum !== totalS) throw new Error('ยอดของทุกคนรวมกันไม่ตรงยอดบิล');
  if (!out.members.some(x => Math.round(Number(x.amtS) || 0) > 0)) throw new Error('เลือกคนที่ต้องจ่ายให้ ' + seen[fu] + ' อย่างน้อย 1 คน');
  const id = 'pd' + Utilities.getUuid().replace(/-/g, '').slice(0, 12), title = String(p.title || '').trim().slice(0, 60) || 'หารกัน';
  grpLocked_(null, () => { const q = grpSlipQ_(); q[id] = { k: 'pd', by: { uid: me.uid, name: me.disp }, forUid: fu, forName: seen[fu], gid: grp.gid, at: Date.now(), title: title, totalS: totalS, p: out }; grpSlipQSave_(q); });
  return { pd: id, forName: seen[fu], msg: hkPdCard_(id, grp.gid, me.disp, seen[fu], title, totalS) };
}
/** ⏰ ข้อเสนอเปิดบิลแทนที่ค้างเกิน 1 วัน = แทรกการ์ดเตือนตอนมีคนพิมพ์ในกลุ่ม (reply ไม่กินโควตา) · เช็กชีตไม่เกินชั่วโมงละครั้ง/กลุ่ม · เตือนซ้ำได้วันละครั้ง */
function hkPdNag_(gid) {
  const c = CacheService.getScriptCache(), ck = 'pdchk:' + gid.slice(-16);
  if (c.get(ck)) return [];
  c.put(ck, '1', 3600);
  const q = grpSlipQ_(), now = Date.now(), hit = Object.keys(q).filter(k => q[k].k === 'pd' && q[k].gid === gid && now - q[k].at > 864e5 && now - (q[k].rem || 0) > 864e5).slice(0, 1);
  if (!hit.length) return [];
  grpLocked_(null, () => { const qq = grpSlipQ_(); hit.forEach(k => { if (qq[k]) qq[k].rem = now; }); grpSlipQSave_(qq); });
  return hit.map(k => hkPdCard_(k, gid, q[k].by.name, q[k].forName, q[k].title, q[k].totalS, true));
}
function hkPdCard_(id, gid, by, who, title, totalS, nag) {
  return oaCard_({ theme: 'pop', hero: '9', alt: by + ' เปิดบิล ' + title + ' แทน ' + who,
    kicker: nag ? '⏰ ยังรอ ' + who + ' ยืนยัน' : '🙋 เปิดบิลแทน · รอยืนยัน', title: title + ' · ' + grpB_(totalS),
    sub: by + ' เปิดบิลนี้แทน ' + who + ' (คนจ่ายก่อน) · ยังไม่ทวงใคร จนกว่า ' + who + ' จะตรวจแล้วกดยืนยัน (ปุ่มนี้สำหรับ ' + who + ')',
    btns: [{ label: 'ตรวจและยืนยัน', action: { type: 'uri', uri: hkUrl_(grpEnsureTok_(gid) || '', '', 'pd=' + id) } }] });
}
/** ดู / ยืนยัน (ok) / ไม่รับ-ยกเลิก (no) ข้อเสนอเปิดบิลแทน */
function hkPd_(me, grp, p) {
  const id = String(p.id || ''), q = grpSlipQ_()[id];
  if (!q || q.k !== 'pd') throw new Error('ข้อเสนอนี้หมดเวลาแล้ว หรือมีคนจัดการไปแล้ว (เก็บไว้ 3 วัน)');
  if (grp && q.gid !== grp.gid) throw new Error('ข้อเสนอนี้เป็นของกลุ่มอื่น');
  const mine = me.uid === q.forUid, maker = me.uid === q.by.uid, op = String(p.op || 'view');
  if (op === 'view') {
    return { pd: { id: id, by: q.by.name, forName: q.forName, title: q.title, totalS: q.totalS, at: q.at, mine: mine, maker: maker,
      edit: mine ? q.p : null, payerShareS: q.p.payerShareS || 0, rows: (q.p.members || []).map(x => ({ name: x.uid === q.by.uid ? q.by.name : x.name || ((grpCfg_()[q.gid] || {}).seen || {})[x.uid] || 'เพื่อน', amtS: Math.round(Number(x.amtS) || 0) })) } };
  }
  const drop = () => grpLocked_(null, () => { const qq = grpSlipQ_(); delete qq[id]; grpSlipQSave_(qq); });
  if (op === 'no') {
    if (!mine && !maker) throw new Error('ยกเลิกได้เฉพาะ ' + q.forName + ' หรือ ' + q.by.name);
    drop();
    return { done: 'no', msg: hkTell_(q.gid, p, grpText_('🙋 ' + me.disp + (mine ? ' แจ้งว่าบิล "' + q.title + '" ไม่ใช่บิลที่ตัวเองจ่ายก่อน · ' + q.by.name + ' เปิดใหม่ได้' : ' ยกเลิกบิล "' + q.title + '" ที่เปิดแทน ' + q.forName))) };
  }
  if (op !== 'ok') throw new Error('คำสั่งไม่ถูกต้อง');
  if (!mine) throw new Error('ยืนยันได้เฉพาะ ' + q.forName + ' (คนจ่ายก่อน)');
  if (!grp) throw new Error('เปิดจากในกลุ่มเท่านั้น');
  if (q.p.rcpt) CacheService.getScriptCache().put('hkrc:' + q.p.rcpt, me.uid, 21600);   // รูปใบเสร็จที่คนเปิดแนบไว้ ใช้ต่อได้
  const r = hkCreate_(me, grp, Object.assign({}, p.edit && typeof p.edit === 'object' ? Object.assign({}, p.edit, { rcpt: p.edit.rcpt || q.p.rcpt || '' }) : q.p, { rid: id, pool: '', b: '', repeatDay: 0 }));   // ✏️ แก้ก่อนยืนยัน = ใช้ยอดที่แก้ (ผ่านการตรวจของ hkCreate_ เหมือนสร้างเอง)
  drop();
  return r;
}

/** 💱 สกุลเงินต่างประเทศ: เก็บแค่รหัส + เรต (ยอดในบิลเป็นบาทแล้วเสมอ) */
function hkFx_(f) {
  if (!f || !/^[A-Z]{3}$/.test(String(f.code || ''))) return null;
  const rate = Number(f.rate);
  return rate > 0 && rate < 10000 ? { code: String(f.code), rate: Math.round(rate * 1e9) / 1e9 } : null;
}
/** 💱 เรตวันนี้ 1 สกุล = กี่บาท (open.er-api.com ไม่ต้องใช้ key) · ดึงเฉพาะตอนกด · แคช 6 ชม. ต่อสกุล */
function hkFxRate_(code) {
  code = String(code || '').toUpperCase();
  if (!/^[A-Z]{3}$/.test(code)) throw new Error('สกุลเงินไม่ถูกต้อง');
  const cache = CacheService.getScriptCache(), ck = 'fx:' + code, hit = cache.get(ck);
  if (hit) return JSON.parse(hit);
  let d;
  try { d = JSON.parse(UrlFetchApp.fetch('https://open.er-api.com/v6/latest/' + code, { muteHttpExceptions: true }).getContentText()); } catch (e) { d = null; }
  const thb = d && d.result === 'success' && d.rates && Number(d.rates.THB);
  if (!(thb > 0)) throw new Error('ดึงเรตไม่ได้ตอนนี้ ใส่เรตเองไปก่อนได้');
  const out = { code: code, rate: Math.round(thb * 1e6) / 1e6, at: String(d.time_last_update_utc || '').slice(5, 16) };
  cache.put(ck, JSON.stringify(out), 21600);
  return out;
}
/** 🧩 รายการย่อยในบิลเดียว (ค่าคอร์ท + ค่าลูก + ข้าว + ค่ารถ) แต่ละรายการมีหมวด/วิธีหารของตัวเอง
 * parts[]: { name, cat, mode, unit, rateS, qty, totalS, sh{k: ยอด} ('me' = คนจ่ายก่อน), u{k: จำนวน}, items[] } · ผลรวมทุกรายการต้องตรงยอดของแต่ละคน */
function hkParts_(p, members, payerShareS, totalS) {
  const raw = Array.isArray(p.parts) ? p.parts.slice(0, 12) : [];
  if (raw.length < 2) return null;   // รายการเดียว = บิลปกติ
  const keys = {};
  members.forEach(m => { keys[m.k] = 0; });
  keys.me = 0;
  const parts = raw.map(x => {
    const name = String(x.name || '').trim().slice(0, 60) || 'รายการ', sh = {}, u = {};
    Object.keys(x.sh || {}).forEach(k => {
      const v = Math.round(Number(x.sh[k]) || 0);
      if (!v) return;
      if (v < 0 || !Object.prototype.hasOwnProperty.call(keys, k)) throw new Error('ยอดของรายการ "' + name + '" ไม่ถูกต้อง');
      sh[k] = v; keys[k] += v;
    });
    Object.keys(x.u || {}).forEach(k => { if (Object.prototype.hasOwnProperty.call(keys, k)) u[k] = Math.round((Number(x.u[k]) || 0) * 2) / 2; });
    const t = Math.round(Number(x.totalS) || 0);
    if (t <= 0 || grpSum_(Object.keys(sh).map(k => ({ amtS: sh[k] }))) !== t) throw new Error('ยอดของรายการ "' + name + '" ยังไม่ครบ');
    return { name: name, cat: Object.prototype.hasOwnProperty.call(HK_CAT_MONEY, String(x.cat || '')) ? String(x.cat) : '', mode: /^(equal|share|hours|items|custom)$/.test(x.mode) ? x.mode : 'custom',
      unit: String(x.unit || '').slice(0, 10), rateS: Math.max(0, Math.round(Number(x.rateS) || 0)), qty: Math.max(0, Number(x.qty) || 0), totalS: t, sh: sh, u: u,
      items: (Array.isArray(x.items) ? x.items : []).slice(0, 40).map(it => ({ name: String(it.name || '').slice(0, 60), priceS: Math.round(Number(it.priceS) || 0), who: (it.who || []).map(String).filter(k => Object.prototype.hasOwnProperty.call(keys, k)).slice(0, 40) })) };
  });
  if (grpSum_(parts.map(x => ({ amtS: x.totalS }))) !== totalS) throw new Error('ยอดทุกรายการรวมกันไม่ตรงยอดบิล');
  if (keys.me !== payerShareS || members.some(m => keys[m.k] !== m.amtS)) throw new Error('ยอดของแต่ละคนไม่ตรงกับผลรวมของรายการ ลองกดส่งใหม่');
  return parts;
}

/* ===================== 🔁 รวมยอดกับแต่ละคนในกลุ่ม (หักลบกัน โอนทีเดียว) =====================
 * ดูเฉพาะบิลปกติที่ยังเปิดในกลุ่มนี้ (ไม่รวมบิลของกองกลาง) · คนที่กดหักลบ: แถวที่ตัวเองค้าง → แจ้งจ่ายแล้ว (told, via net) รออีกฝ่ายยืนยัน · แถวที่อีกฝ่ายค้างตัวเอง → ได้รับแล้ว (ok) */
function grpNetBills_(gid, rows) { return (rows || grpRows_()).filter(b => b.gid === gid && b.status === 'open' && !b.poolRole && !b.kind); }
function grpNet_(gid, uid, rows, seen) {
  const per = {};
  const P = (u, name) => per[u] = per[u] || { uid: u, name: (seen || {})[u] || name, iOweS: 0, theyOweS: 0, toldInS: 0, toldOutS: 0, netWaitS: -1, bills: [] };
  grpNetBills_(gid, rows).forEach(b => { const used = {}; b.members.forEach(m0 => {
    const r = grpResp_(m0);
    if (!r) return;
    let m = m0;
    if (m0.st === 'wait') {   // 💸 จ่ายมาบางส่วนแล้ว = เหลือเท่าที่ยังต้องโอนจริง (เดิมหน้ารวมยอด/QR ให้โอนเต็มอีกรอบ)
      const cut = Math.min(m0.amtS, grpPartS_(b, r) - (used[r] || 0));
      if (cut > 0) { used[r] = (used[r] || 0) + cut; m = Object.assign({}, m0, { amtS: m0.amtS - cut }); }
      if (!m.amtS) return;
    }
    if (r === uid && b.payer.uid !== uid) {
      const x = P(b.payer.uid, b.payer.name);
      if (m.st === 'wait') { x.iOweS += m.amtS; x.bills.push({ id: b.id, title: b.title, date: b.date, dir: 'out', amtS: m.amtS }); } else if (m.st === 'told') x.toldOutS += m.amtS;
    } else if (b.payer.uid === uid && r !== uid) {
      const x = P(r, m.by ? m.by.name : m.name);
      if (m.st === 'wait') { x.theyOweS += m.amtS; x.bills.push({ id: b.id, title: b.title, date: b.date, dir: 'in', amtS: m.amtS }); }
      else if (m.st === 'told') { x.toldInS += m.amtS; if (m.via === 'net') x.netWaitS = Math.max(x.netWaitS, m.netAmt || 0); }   // หักลบแล้ว: ยอดที่โอนจริง
    }
  }); });
  return Object.values(per).map(x => Object.assign(x, { netS: x.iOweS - x.theyOweS, n: new Set(x.bills.map(b => b.id)).size }))
    .filter(x => x.iOweS || x.theyOweS || x.toldInS);
}
function hkSettle_(me, grp, p) {
  if (!grp) throw new Error('เปิดหน้านี้จากในกลุ่มก่อน');
  const x = String(p.with || '');
  if (!x || x === me.uid) throw new Error('เลือกคนที่จะหักลบยอดด้วย');
  const xName = (grp.g.seen || {})[x] || 'เพื่อน';
  let outS = 0, inS = 0, n = 0;
  grpNetBills_(grp.gid).forEach(b => {
    const out = b.payer.uid === x ? b.members.filter(m => grpResp_(m) === me.uid && m.st === 'wait') : [];
    const inn = b.payer.uid === me.uid ? b.members.filter(m => grpResp_(m) === x && m.st === 'wait') : [];   // แถวที่แจ้งโอนมาแล้ว (told) ไม่เอามาหักซ้ำ รอกดยืนยันตามปกติ
    if (!out.length && !inn.length) return;
    n++;
    if (out.length) outS += Math.max(0, grpSum_(out) - grpPartS_(b, me.uid));
    if (inn.length) inS += Math.max(0, grpSum_(inn) - grpPartS_(b, x));
  });
  if (!n) throw new Error('ไม่มียอดค้างกับ ' + xName + ' แล้ว');
  const net = outS - inS, nid = 'n' + Utilities.getUuid().replace(/-/g, '').slice(0, 12);   // 🔗 รหัสชุดหักลบ: ยกเลิก/ตีกลับ = ย้อนทั้งชุดทุกบิล
  grpNetBills_(grp.gid).forEach(b => {   // บันทึกทีหลัง จะได้รู้ยอดสุทธิ (ใส่ไว้ในแถวที่รออีกฝ่ายยืนยัน)
    const out = b.payer.uid === x ? b.members.filter(m => grpResp_(m) === me.uid && m.st === 'wait') : [];
    const inn = b.payer.uid === me.uid ? b.members.filter(m => grpResp_(m) === x && m.st === 'wait') : [];   // แถวที่แจ้งโอนมาแล้ว (told) ไม่เอามาหักซ้ำ รอกดยืนยันตามปกติ
    if (out.length) { out.forEach(m => { m.via = 'net'; m.netAmt = Math.max(0, net); m.netId = nid; }); grpSetSt_(b, out, 'told'); }
    if (inn.length) { inn.forEach(m => { m.via = 'net'; m.netId = nid; }); grpSetSt_(b, inn, 'ok'); }
  });
  const line = net > 0 ? me.disp + ' โอนให้ ' + xName + ' ' + grpB_(net) + ' (' + xName + ' กดยืนยันได้รับในเว็บ)' : net < 0 ? xName + ' โอนให้ ' + me.disp + ' ' + grpB_(-net) + ' แล้ว' : 'หักกันพอดี ไม่ต้องโอน';
  // #35 เหรียญคู่หักกันไป เหลือส่วนต่าง · 35-1 เจ๊ากันพอดี
  return { done: true, netS: net, msg: oaCard_({ theme: 'pop', hero: net ? '35' : '35-1', alt: me.disp + ' กับ ' + xName + ' หักลบยอดกันแล้ว', kicker: net ? 'หักกันแล้ว เหลือโอนแค่นี้' : 'เจ๊ากันพอดี ไม่ต้องโอน',
    title: '🔁 ' + me.disp + ' กับ ' + xName + ' หักลบยอดกันแล้ว', sub: line, body: [{ t: 'rows', r: [[me.disp + ' ค้าง ' + xName, grpB_(outS)], [xName + ' ค้าง ' + me.disp, grpB_(inS)], [net ? 'เหลือโอนจริง' : 'เจ๊ากันพอดี', grpB_(Math.abs(net)), net ? 'out' : 'in']] }, { t: 'note', x: 'รวม ' + n + ' บิล' }] }) };
}
/** 🔗 ย้อนการหักลบทั้งชุด: ทุกแถวที่มี netId เดียวกันในทุกบิลของกลุ่ม → ยังไม่จ่าย (เดิมย้อนแค่ฝั่งเดียว หนี้อีกฝั่งหาย) · b = บิลที่เปิดอยู่ แก้ในตัวมันเอง */
function grpNetUndo_(b, list) {
  const ids = [...new Set(list.map(m => m.netId).filter(Boolean))];
  if (!ids.length) return [];
  const sets = [b].concat(grpAllRows_().filter(x => x.gid === b.gid && x.id !== b.id && !x.kind && x.status !== 'void')).map(x => ({ b: x, rows: (x.members || []).filter(m => m.netId && ids.indexOf(m.netId) > -1) })).filter(x => x.rows.length);
  sets.forEach(x => grpAppPaidGuard_(x.rows));
  const back = [];
  sets.forEach(x => { x.rows.forEach(m => { delete m.via; delete m.netAmt; delete m.netId; back.push(m); }); grpSetSt_(x.b, x.rows, 'wait'); });
  return back;
}
/** 📣 บอกกลุ่ม (ทุกการกดที่เปลี่ยนสถานะเงิน ต้องมีข้อความในแชท ไม่ให้การ์ดเก่าค้างผิด · ตรวจ 11 ธ.ค. 2569)
   ในแชท = คืนให้เว็บส่งผ่าน liff (ไม่กินโควตา) · นอกแชท = push (โควตา <80%) */
function hkTell_(gid, p, msg) {
  if (!msg || !gid) return null;
  if (p && p.inChat) return msg;
  if (pushFunOk_()) { LINE_SENDER = HK_SENDER; try { line_('push', { to: gid, messages: [].concat(msg) }); } catch (e) { console.warn('tell: ' + e); } finally { LINE_SENDER = null; } }
  return null;
}
function hkSettleOk_(me, grp, p) {
  if (!grp) throw new Error('เปิดหน้านี้จากในกลุ่มก่อน');
  const x = String(p.with || ''), titles = [];
  let n = 0, nm = '';
  grpNetBills_(grp.gid).forEach(b => {
    if (b.payer.uid !== me.uid) return;
    const list = b.members.filter(m => grpResp_(m) === x && m.st === 'told');
    if (list.length) { grpSetSt_(b, list, 'ok'); n++; titles.push(b.title); nm = nm || (list[0].by ? list[0].by.name : list[0].name); }
  });
  if (!n) throw new Error('ไม่มียอดที่รอยืนยัน');
  return { done: true, msg: hkTell_(grp.gid, p, grpPaidMsg_((nm || 'เพื่อน') + ' จ่ายแล้ว ✓', 'รวมยอด ' + n + ' บิล → ' + me.disp + ' ยืนยันได้รับเงินแล้ว · ' + cut_(titles.join(', '), 80), true)) };
}

/* ===================== 🔁 บิลประจำเดือนในกลุ่ม =====================
 * แถว kind:'grec' = ต้นแบบ (สร้างตอนติ๊ก "ทำซ้ำทุกเดือน") · checkReminders → grpRecurring_: ตั้งแต่วันที่ day หลัง 09:00 สร้างบิลเดือนนั้น + ส่งการ์ดเข้ากลุ่ม (เดือนละครั้ง ดู last) */
const TH_MON = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
function grpRecSave_(b, day) {
  if (grpRows_('all').filter(r => r.kind === 'grec' && r.gid === b.gid && r.on && !r.deleted).length >= 8) throw new Error('กลุ่มนี้มีบิลประจำเดือนครบ 8 รายการแล้ว ลบอันเก่าก่อน');   // 🔐 กันกินโควตา
  const x = { id: 'gr' + Utilities.getUuid().replace(/-/g, '').slice(0, 20), gid: b.gid, token: '', kind: 'grec', on: true, day: Math.min(28, Math.max(1, Math.round(Number(day) || 1))),
    last: String(b.date).slice(0, 7), created: stamp_(), payer: { uid: b.payer.uid, name: b.payer.name },
    src: { hideOthers: !!b.hideOthers, title: b.title, cat: b.cat || '', mode: b.mode, unit: b.unit, totalS: b.totalS, payerIn: b.payerIn, payerShareS: b.payer.shareS || 0, payerUnits: b.payer.units || 0,
      members: b.members.map(m => ({ k: m.k, uid: m.uid, name: m.name, out: m.out, by: m.by, amtS: m.amtS, units: m.units || 0, items: [] })), parts: b.parts || null, calc: b.calc || null } };
  grpSave_(x);
  b.rec = x.id;
  return x;
}
function grpRecurring_() {
  const now = new Date();
  if (Number(Utilities.formatDate(now, TZ, 'HH')) < 9) return;
  const ym = Utilities.formatDate(now, TZ, 'yyyy-MM'), d = Number(Utilities.formatDate(now, TZ, 'dd')), cfg = grpCfg_();
  grpRows_('all').filter(x => x.kind === 'grec' && x.on && x.last !== ym && d >= x.day).forEach(x => {
    const g = cfg[x.gid];
    if (!g || !g.on) return;
    try {
      const s = x.src, bid = ('r' + x.id + ym.replace('-', '')).slice(0, 40);
      // 🔁 กันสร้างซ้ำ: ไอดีบิลตายตัวต่อเดือน + ตั้ง last ก่อน (เดิม grpSave_(x) พลาด = ทุก 15 นาทีได้บิลใหม่)
      if (grpBill_(bid)) { x.last = ym; grpSave_(x); return; }
      x.last = ym; grpSave_(x);
      const b = { id: bid, gid: x.gid, token: grpTok_(), v: 2, via: 'rec', rec: x.id, created: stamp_(), status: 'open',
        title: s.title + ' ' + TH_MON[Number(ym.slice(5)) - 1], date: todayStr_(), totalS: s.totalS, mode: s.mode, unit: s.unit, items: [], payerIn: s.payerIn, cat: s.cat, rcpt: '', hideOthers: !!s.hideOthers,
        payer: { uid: x.payer.uid, name: x.payer.name, shareS: s.payerShareS, units: s.payerUnits, items: [] },
        members: s.members.map(m => Object.assign({}, m, { st: m.by && m.by.uid === x.payer.uid ? 'ok' : 'wait', at: '', slip: '' })), edited: '' };   // จ่ายแทนเอง = จ่ายแล้ว
      if (s.parts) b.parts = s.parts;
      if (s.calc) b.calc = s.calc;
      try { b.owe = grpOweCreate_(b); } catch (e) { console.warn('grpOwe: ' + e); }
      grpSave_(b);
      grpPush_(x.gid, [hkCardFlex_(b, '🔁 บิลประจำเดือน')], 'rec');   // 📨 กลุ่มใหญ่ = รอตอบกลับ
    } catch (e) { console.warn('grpRec ' + x.id + ': ' + e); }
  });
  LINE_SENDER = null;
}
function grpRecList_(gid, uid, rows) {
  return (rows || grpRows_('all')).filter(x => x.kind === 'grec' && x.gid === gid && !x.deleted && (x.payer.uid === uid || x.src.members.some(m => grpResp_(m) === uid)))
    .map(x => ({ id: x.id, title: x.src.title, cat: x.src.cat, day: x.day, on: !!x.on, totalS: x.src.hideOthers && x.payer.uid !== uid ? null : x.src.totalS, payer: x.payer.name, mine: x.payer.uid === uid, n: x.src.members.length + (x.src.payerIn ? 1 : 0) }));
}
function hkRecSet_(me, grp, p) {
  const x = grpRows_('all').find(r => r.kind === 'grec' && r.id === String(p.id || ''));
  if (!x || x.deleted || (grp && x.gid !== grp.gid)) throw new Error('ไม่พบบิลประจำเดือนนี้');
  if (x.payer.uid !== me.uid) throw new Error('แก้ได้เฉพาะ ' + x.payer.name + ' (คนจ่ายก่อน)');
  if (p.del) { x.deleted = true; x.on = false; }
  else { if (p.on != null) x.on = !!p.on; if (p.day) x.day = Math.min(28, Math.max(1, Math.round(Number(p.day)))); }
  grpSave_(x);
  return { recs: grpRecList_(x.gid, me.uid) };
}

/* ===================== 📊 สรุปของกลุ่มรายเดือน (ยอดรวม แยกหมวด และใครออกก่อน · ไม่บอกยอดของแต่ละคน) ===================== */
const HK_CAT_NAME = { food: '🍜 อาหาร', mart: '🏪 ร้านสะดวกซื้อ', sport: '🏸 กีฬา', play: '🎳 เล่นด้วยกัน', karaoke: '🎤 คาราโอเกะ', drink: '🍻 ปาร์ตี้', ride: '🚕 เดินทาง', trip: '🧳 ทริป', movie: '🎬 หนัง/คอนเสิร์ต', sub: '📺 สมาชิกรายเดือน', home: '🏠 บ้าน', buy: '🛍 ซื้อรวม', gift: '🎁 ของขวัญ' };
function grpMonthSum_(gid, ym, rows) {
  const bills = (rows || grpRows_()).concat(rows && rows.some(b => b._arc) ? [] : grpArcRows_()).filter(b => b.gid === gid && !b.kind && b.status !== 'void' && b.poolRole !== 'in' && b.poolRole !== 'topup' && String(b.date).slice(0, 7) === ym);
  const cats = {}, payers = {};
  let waitS = 0;
  bills.forEach(b => {
    (b.parts || [{ cat: b.cat, totalS: b.totalS }]).forEach(pt => { const k = pt.cat || ''; cats[k] = (cats[k] || 0) + pt.totalS; });
    const who = b.poolRole === 'spend' ? '🏦 กองกลาง' + (b.poolName ? ' ' + b.poolName : '') : b.payer.name;
    payers[who] = (payers[who] || 0) + b.totalS;
    waitS += grpSum_(b.members.filter(m => m.st === 'wait'));
  });
  const sort = o => Object.keys(o).map(k => [k, o[k]]).sort((a, b) => b[1] - a[1]);
  return { ym: ym, n: bills.length, totalS: grpSum_(bills.map(b => ({ amtS: b.totalS }))), waitS: waitS, cats: sort(cats), payers: sort(payers),
    days: sort(bills.reduce((o, b) => { o[b.date] = (o[b.date] || 0) + b.totalS; return o; }, {})).sort((a, b) => a[0] < b[0] ? -1 : 1) };
}
/** #33 สรุปกลุ่ม (โปสการ์ดจากเดือนนี้) */
function grpMonthFlex_(gid, ym) {
  const m = grpMonthSum_(gid, ym), g = grpCfg_()[gid] || {};
  const label = TH_MON[Number(ym.slice(5)) - 1] + ' ' + (Number(ym.slice(0, 4)) + 543);
  if (!m.n) return { type: 'text', text: '📊 ' + label + ' กลุ่มนี้ยังไม่มีบิล' };
  return oaCard_({ theme: 'peach', hero: '33', alt: 'สรุปกลุ่ม ' + label + ' รวม ' + grpB_(m.totalS), kicker: 'สรุปกลุ่ม' + (g.name ? ' ' + cut_(g.name, 24) : '') + ' · ' + label, title: 'รวม ' + grpB_(m.totalS) + ' · ' + m.n + ' บิล',
    sub: m.waitS ? 'ยังค้างจ่ายกันอยู่ ' + grpB_(m.waitS) + ' · แตะ ยอดของฉัน ดูของตัวเอง' : '🎉 จ่ายกันครบแล้ว',
    body: [{ t: 'rows', r: m.cats.slice(0, 5).map(c => [HK_CAT_NAME[c[0]] || '🧾 อื่นๆ', grpB_(c[1])]) }, { t: 'note', x: 'ใครออกก่อน: ' + m.payers.slice(0, 6).map(p => p[0] + ' ' + grpB_(p[1])).join(' · ') }],
    btns: [{ label: 'ยอดของฉัน', action: { type: 'uri', uri: hkUrl_(grpEnsureTok_(gid)) } }] });
}
function grpMonthText_(gid, ym) {
  const m = grpMonthSum_(gid, ym), g = grpCfg_()[gid] || {};
  const label = TH_MON[Number(ym.slice(5)) - 1] + ' ' + (Number(ym.slice(0, 4)) + 543);
  if (!m.n) return '📊 ' + label + ' กลุ่มนี้ยังไม่มีบิล';
  return ['📊 สรุปกลุ่ม' + (g.name ? ' ' + g.name : '') + ' · ' + label, 'รวม ' + grpB_(m.totalS) + ' · ' + m.n + ' บิล', '']
    .concat(m.cats.map(c => (HK_CAT_NAME[c[0]] || '🧾 อื่นๆ') + ' ' + grpB_(c[1])))
    .concat(['', 'ใครออกก่อน'], m.payers.map(p => '• ' + p[0] + ' ' + grpB_(p[1])))
    .concat(m.waitS ? ['', 'ยังค้างจ่ายกันอยู่ ' + grpB_(m.waitS) + ' · แตะ ยอดของฉัน ดูของตัวเอง'] : ['', '🎉 จ่ายกันครบแล้ว']).join('\n');
}

/* ===================== 🕘 ประวัติรายการของกลุ่ม (ใช้บ่อย / ล่าสุด) =====================
 * แถว kind:'ghist' ในแท็บ Group (ต่อกลุ่ม) items{ชื่อ: {name, cat, mode, unit, rateS, n, last}} เก็บ 60 รายการ */
function grpHist_(gid, rows) { return (rows || grpRows_('all')).find(x => x.kind === 'ghist' && x.gid === gid) || null; }
function grpHistAdd_(b) {
  const list = b.parts ? b.parts.map(pt => ({ name: pt.name, cat: pt.cat, mode: pt.mode, unit: pt.unit, rateS: pt.rateS }))
    : [{ name: b.title, cat: b.cat, mode: b.mode, unit: (b.calc || {}).unit || (b.mode === 'hours' ? b.unit : ''), rateS: (b.calc || {}).rateS || 0 }];
  const h = grpHist_(b.gid) || { id: 'gh' + Utilities.getUuid().replace(/-/g, '').slice(0, 20), gid: b.gid, token: '', kind: 'ghist', items: {} };
  list.forEach(x => {
    const name = String(x.name || '').trim();
    if (!name || name === 'หารกัน') return;
    const key = name.toLowerCase(), o = h.items[key] || { n: 0 };
    Object.assign(o, { name: name, cat: x.cat || o.cat || '', mode: x.mode || o.mode || 'equal', unit: x.unit || o.unit || '', rateS: x.rateS || o.rateS || 0, n: o.n + 1, last: stamp_() });
    h.items[key] = o;
  });
  const ks = Object.keys(h.items);
  if (ks.length > 60) ks.sort((a, c) => (h.items[a].n - h.items[c].n) || String(h.items[a].last).localeCompare(String(h.items[c].last))).slice(0, ks.length - 60).forEach(k => delete h.items[k]);
  grpSave_(h);
}
function grpHistList_(gid, rows) {
  const h = grpHist_(gid, rows);
  if (!h) return { top: [], recent: [] };
  const arr = Object.values(h.items).map(x => ({ name: x.name, cat: x.cat, mode: x.mode, unit: x.unit, rateS: x.rateS || 0, n: x.n, last: x.last }));
  const top = arr.filter(x => x.n >= 2).sort((a, b) => (b.n - a.n) || String(b.last).localeCompare(String(a.last))).slice(0, 8);
  const recent = arr.slice().sort((a, b) => String(b.last).localeCompare(String(a.last))).filter(x => top.indexOf(x) < 0).slice(0, 8);
  return { top: top, recent: recent };
}

/* ===================== 🏦 กองกลางในกลุ่ม =====================
 * pool (แถวในแท็บ Group, kind:'pool'): { name, holder{uid,name}, members[{k,uid,name}], equal (หารเท่ากันทั้งกอง), status open|closed|void,
 *   contribs[id บิลลงกอง ทุกรอบ] (กองรุ่นแรกใช้ contrib), topup (id บิลเติมกอง), refunds[{k,name,amtS,done (คนถือกองโอนคืนแล้ว),got (คนได้คืนกดรับแล้ว)}], final (ยอดตอนปิด) }
 * บิลลงกอง/เติมกอง = บิลปกติ (คนถือกองเป็นคนรับเงิน) + noOwe · บิลที่จ่ายจากกอง = status 'pool', poolRole 'spend' (ไม่มีใครต้องโอน)
 * นับเงินลงกองเฉพาะแถวที่คนถือกองยืนยันได้รับแล้ว (ok) · ปิดกองไม่ได้ถ้ายังมีคนแจ้งโอนที่ยังไม่ยืนยัน
 * ปิดกอง: คงเหลือ = ลงกอง − ส่วนที่ใช้ → ติดลบ = บิลเติมกอง · บวก = คนถือกองคืนให้ · เก็บยอดตอนปิดไว้ใน final (บิลหลังปิดแก้/ลบไม่ได้)
 * ในกลุ่มโชว์แค่ยอดรวม · ยอดของแต่ละคนดูในหน้ากอง (เฉพาะคนในกอง เห็นทุกคนเพื่อความยุติธรรม) */
function poolNorm_(x) { if (!x.contribs) x.contribs = x.contrib ? [x.contrib] : []; x.members = (x.members || []).map(m => ({ k: m.k || m.uid, uid: m.uid, name: m.name })); return x; }
function poolList_(gid, rows) { return (rows || grpRows_(true)).filter(x => x.kind === 'pool' && x.gid === gid && x.status !== 'void').map(poolNorm_); }
function poolGet_(id, grp) {
  const x = grpRows_(true).find(r => r.id === String(id || '') && r.kind === 'pool');
  if (!x || x.status === 'void') throw new Error('ไม่พบกองกลางนี้ หรือกองถูกยกเลิกแล้ว');
  if (grp && x.gid !== grp.gid) throw new Error('กองนี้อยู่คนละกลุ่ม');
  return poolNorm_(x);
}
function poolIn_(pool, uid) { return pool.holder.uid === uid || pool.members.some(m => m.uid === uid); }
function poolCalc_(pool, rows) {
  rows = rows || grpRows_();
  const byId = {};
  rows.forEach(b => { byId[b.id] = b; });
  const contribs = pool.contribs.map(id => byId[id]).filter(b => b && b.status !== 'void');
  const spends = rows.filter(b => b.pool === pool.id && b.poolRole === 'spend' && b.status !== 'void');
  const people = {};
  const P = (k, name) => people[k] = people[k] || { k: k, name: name, planS: 0, inS: 0, toldS: 0, useS: 0 };
  P(pool.holder.uid, pool.holder.name);
  pool.members.forEach(m => P(m.k, m.name));
  if (!contribs.length && pool.holderInS) { const h = P(pool.holder.uid); h.planS = h.inS = pool.holderInS; }   // กองรุ่นแรกที่ไม่มีบิลลงกอง
  contribs.forEach(b => {
    const h = P(pool.holder.uid);
    h.planS += b.payer.shareS || 0; h.inS += b.payer.shareS || 0;
    b.members.forEach(m => {
      const x = P(grpResp_(m) || m.k, m.by ? m.by.name : m.name);
      x.planS += m.amtS;
      if (m.st === 'ok') x.inS += m.amtS; else if (m.st === 'told') x.toldS += m.amtS;
    });
  });
  spends.forEach(b => {
    P(b.payer.uid, b.payer.name).useS += b.payer.shareS || 0;
    b.members.forEach(m => { P(grpResp_(m) || m.k, m.by ? m.by.name : m.name).useS += m.amtS; });
  });
  const list = Object.values(people);
  list.forEach(x => { x.balS = x.inS - x.useS; });
  const inS = list.reduce((s, x) => s + x.inS, 0), spentS = spends.reduce((s, b) => s + b.totalS, 0);
  return { list: list, contribs: contribs, spends: spends,
    bills: spends.map(b => ({ id: b.id, title: b.title, totalS: b.totalS, date: b.date, cat: b.cat || '' })).sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : 0),
    inS: inS, planS: list.reduce((s, x) => s + x.planS, 0), toldS: list.reduce((s, x) => s + x.toldS, 0), spentS: spentS, leftS: inS - spentS };
}
/** ยอดที่ใช้โชว์: กองที่ปิดแล้วใช้ยอดตอนปิด (บิลลงกองที่ไม่ได้โอนถูกตัดไปคิดในเติมกองแล้ว) */
function poolNums_(pool, rows) {
  const c = poolCalc_(pool, rows);
  if (pool.status === 'closed' && pool.final) Object.assign(c, pool.final);
  return c;
}
/** หารเท่ากันทุกคนในกอง (คนถือกอง + สมาชิก) · เศษสตางค์อยู่กับคนถือกอง */
function poolEqualSplit_(pool, totalS) {
  const n = pool.members.length + 1, up = Math.ceil(totalS / n / 100) * 100;   // 🪙 ปัดขึ้นเป็นบาทเต็ม คนถือกองได้เศษ (ติดลบ = ปัดลง)
  const each = totalS - up * pool.members.length >= 0 ? up : Math.floor(totalS / n);
  return { mode: 'equal', payerIn: true, payerShareS: totalS - each * pool.members.length, items: [], payerItems: [], unit: '',
    members: pool.members.map(m => ({ uid: m.uid, amtS: each })) };
}
/** การ์ดกองกลางในกลุ่ม: ยอดรวมอย่างเดียว (ยอดของแต่ละคนดูในหน้ากอง) · spent = บิลที่เพิ่งจ่าย · how = 'แก้' */
function poolFlex_(pool, spent, how, rows) {   // #34 กองชิปบนโต๊ะสักหลาด: ภาพหัวตามเหตุการณ์ (สถานะ / จ่ายจากกอง / ปิดกอง)
  const m = poolFlex0_(pool, spent, how, rows);
  m.contents.hero = oa2Hero_('34' + (pool.status === 'closed' ? '-2' : spent ? '-1' : ''));
  return m;
}
function poolFlex0_(pool, spent, how, rows) {
  const c = poolNums_(pool, rows), tok = grpEnsureTok_(pool.gid) || '', closed = pool.status === 'closed';
  const pct = c.inS > 0 ? Math.max(0, Math.min(100, Math.round(c.spentS * 100 / c.inS))) : (c.spentS ? 100 : 0);
  const over = c.leftS < 0, n = c.list.length;
  const notIn = c.list.filter(x => x.planS > x.inS).length;
  const head = spent ? [
      { type: 'text', text: '🏦 ' + (how ? how + 'บิลจากกอง ' : 'จ่ายจากกอง ') + pool.name, size: 'xs', color: '#3a3f39', wrap: true },
      { type: 'text', text: cut_(spent.title, 40) + '  ' + grpB_(spent.totalS), weight: 'bold', size: 'lg', wrap: true, color: HK_INK },
      { type: 'text', text: pool.equal ? 'หารเท่ากัน ' + n + ' คน' : 'ยอดของแต่ละคนดูในหน้ากองกลาง', size: 'xs', color: HK_MUTE, wrap: true }]
    : [{ type: 'text', text: closed ? '🏦 ปิดกองกลางแล้ว' : '🏦 กองกลาง', size: 'xs', color: '#3a3f39' }, { type: 'text', text: pool.name, weight: 'bold', size: 'lg', wrap: true, color: HK_INK },
      { type: 'text', text: pool.holder.name + 'ถือกอง · ' + n + ' คน' + (pool.equal ? ' · หารเท่ากันทั้งกอง' : ''), size: 'xs', color: HK_MUTE, wrap: true }];
  const foot = closed ? 'คนที่ใช้เกินได้บิล "เติมกอง" · คนที่เหลือได้เงินคืน' : notIn ? 'ยังไม่โอนลงกอง ' + notIn + ' คน' : '';
  return { type: 'flex', altText: (spent ? '🏦 ' + (how ? how + 'บิลจากกอง ' : 'จ่ายจากกอง ') + pool.name + ': ' + cut_(spent.title, 30) + ' ' + grpB_(spent.totalS) + ' · ' : '🏦 กองกลาง ' + pool.name + ': ') + (over ? 'กองขาด ' : 'เหลือ ') + grpB_(Math.abs(c.leftS)),
    contents: { type: 'bubble', size: 'kilo',
      body: { type: 'box', layout: 'vertical', spacing: 'sm', contents: head.concat([
        { type: 'separator', margin: 'md' },
        { type: 'box', layout: 'horizontal', margin: 'md', contents: [
          { type: 'text', text: over ? 'กองขาด' : 'เงินกองเหลือ', size: 'sm', color: HK_MUTE, flex: 1 },
          { type: 'text', text: grpB_(Math.abs(c.leftS)), size: 'xl', weight: 'bold', color: over ? '#8a4b1f' : HK_INK, align: 'end', flex: 1 }] },
        { type: 'box', layout: 'vertical', height: '8px', backgroundColor: '#e6e8e3', cornerRadius: '4px', contents: [
          { type: 'box', layout: 'vertical', height: '8px', width: Math.max(pct, 2) + '%', backgroundColor: over ? '#8a4b1f' : HK_INK, cornerRadius: '4px', contents: [{ type: 'filler' }] }] },
        { type: 'text', text: 'ใช้ไป ' + grpB_(c.spentS) + ' จาก ' + grpB_(c.inS) + ' (' + pct + '%) · ' + c.bills.length + ' บิล', size: 'xxs', color: HK_MUTE, wrap: true }]
        .concat(foot ? [{ type: 'text', text: foot, size: 'xxs', color: HK_MUTE, wrap: true }] : [])) },
      footer: { type: 'box', layout: 'vertical', contents: [
        { type: 'button', style: 'primary', color: HK_INK, height: 'sm', action: { type: 'uri', label: closed ? 'ดูยอดของฉัน (เติม/คืน)' : 'ดูสรุปกองกลาง', uri: hkUrl_(tok, '', 'p=' + pool.id) } }] } } };
}
/** 🏦 กองกลางของกลุ่ม LINE ที่เจ้าของถือหรืออยู่ในกอง (หน้าหารกันในแอป) · เปิดอยู่ หรือปิดไม่เกิน 14 วัน */
function grpOwnerPools_(uid) {
  const owner = uid || props.getProperty('LINE_USER_ID');
  if (!owner) return [];
  const all = grpRows_('all'), rows = all.filter(b => !b.kind), cfg = grpCfg_(), today = todayStr_();
  return all.filter(x => x.kind === 'pool' && x.status !== 'void').map(poolNorm_).filter(x => poolIn_(x, owner) && (x.status === 'open' || daysBetween_(String(x.closed || x.created).slice(0, 10), today) <= 14))
    .map(x => {
      const c = poolNums_(x, rows), mine = c.list.find(y => y.k === owner) || {};
      const ref = (x.refunds || []).find(r => r.k === owner);
      return { id: x.id, name: x.name, group: (cfg[x.gid] || {}).name || '', holder: x.holder.name, isHolder: x.holder.uid === owner, status: x.status, equal: !!x.equal,
        inS: c.inS, spentS: c.spentS, leftS: c.leftS, n: c.list.length, bills: c.bills.length, myBalS: mine.balS || 0, myUseS: mine.useS || 0, refund: ref ? (ref.got ? 'got' : ref.done ? 'sent' : 'wait') : '',
        url: hkUrl_(grpEnsureTok_(x.gid), '', 'p=' + x.id) };
    });
}
function poolBrief_(pool, me, rows) {
  const c = poolNums_(pool, rows), mine = c.list.find(x => x.k === me.uid);
  return { id: pool.id, name: pool.name, holder: pool.holder.name, isHolder: pool.holder.uid === me.uid, status: pool.status, leftS: c.leftS, myBalS: mine ? mine.balS : 0 };
}
function poolView_(pool, me, rows) {
  if (!poolIn_(pool, me.uid)) throw new Error('คุณไม่ได้อยู่ในกองนี้ ดูได้เฉพาะคนในกอง');
  rows = rows || grpRows_();
  const c = poolNums_(pool, rows), isHolder = pool.holder.uid === me.uid, open = pool.status === 'open';
  const top = pool.topup && rows.find(b => b.id === pool.topup);
  const topSt = {};
  if (top) top.members.forEach(m => { topSt[grpResp_(m) || m.k] = m.st; });
  const ref = {};
  (pool.refunds || []).forEach(r => { ref[r.k] = r; });
  return { id: pool.id, name: pool.name, holder: pool.holder.name, isHolder: isHolder, status: pool.status, equal: !!pool.equal, fx: pool.fx || null, topup: pool.topup || '',
    inS: c.inS, planS: c.planS, toldS: open ? c.toldS : 0, spentS: c.spentS, leftS: c.leftS, bills: c.bills, rounds: pool.contribs.length,
    rows: c.list.map(x => ({ k: x.k, name: x.name, me: x.k === me.uid, holder: x.k === pool.holder.uid, planS: x.planS, inS: x.inS, toldS: open ? x.toldS || 0 : 0, useS: x.useS, balS: x.balS,
      topup: topSt[x.k] || '', refund: ref[x.k] ? (ref[x.k].got ? 'got' : ref[x.k].done ? 'sent' : 'wait') : '' })),
    refunds: (pool.refunds || []).map(r => ({ k: r.k, name: r.name, amtS: r.amtS, done: !!r.done, got: !!r.got, me: r.k === me.uid })),
    members: pool.members.map(m => ({ uid: m.uid, name: m.name })) };
}
/** บิลลงกอง 1 รอบ (รอบแรกตอนสร้าง · รอบต่อไปจาก เก็บเงินเพิ่ม/เพิ่มคน) */
function poolRound_(me, pool, myInS, pay, label) {
  if (!pay.length && !myInS) return null;
  const b = { id: Utilities.getUuid().replace(/-/g, ''), gid: pool.gid, token: grpTok_(), v: 2, via: 'app', created: stamp_(), status: pay.length ? 'open' : 'done', title: label + ' ' + pool.name, date: todayStr_(),
    totalS: myInS + grpSum_(pay), mode: 'custom', unit: '', items: [], payerIn: true, cat: 'trip', rcpt: '', noOwe: true, pool: pool.id, poolRole: 'in',
    payer: { uid: me.uid, name: me.disp, shareS: myInS, units: 0, items: [] },
    members: pay.map(m => ({ k: m.k, uid: m.uid, name: m.name, out: false, by: null, amtS: m.amtS, units: 0, items: [], st: 'wait', at: '', slip: '' })), edited: '' };
  grpSave_(b);
  pool.contribs.push(b.id);
  return pay.length ? hkCardFlex_(b, label === 'ลงกอง' ? 'ลงกองกลาง' : 'ลงกองกลางเพิ่ม') : null;
}
function poolPicks_(grp, me, list, pool) {
  const seen = grp.g.seen || {}, keys = {};
  return (Array.isArray(list) ? list : []).slice(0, 40).map(x => {
    const uid = String(x.uid || '');
    const known = pool && pool.members.find(m => m.uid === uid);
    if (!uid || uid === me.uid || (!seen[uid] && !known) || keys[uid]) return null;
    keys[uid] = 1;
    const inS = Math.round(Number(x.inS) || 0);
    if (inS < 0 || inS > 100000000) throw new Error('ยอดลงกองไม่ถูกต้อง');
    return { k: uid, uid: uid, name: seen[uid] || known.name, amtS: inS };
  }).filter(Boolean);
}
function poolNew_(me, grp, p) {
  if (!grp) throw new Error('สร้างกองกลางได้จากในกลุ่มเท่านั้น');
  const name = String(p.name || '').trim().slice(0, 40);
  if (!name) throw new Error('ตั้งชื่อกองก่อน เช่น ทริปเขาใหญ่');
  const members = poolPicks_(grp, me, p.members);
  if (!members.length) throw new Error('เลือกคนที่ลงกองอย่างน้อย 1 คน');
  const pool = { id: Utilities.getUuid().replace(/-/g, ''), gid: grp.gid, token: grpTok_(), kind: 'pool', v: 2, name: name, created: stamp_(), status: 'open',
    holder: { uid: me.uid, name: me.disp }, members: members.map(m => ({ k: m.k, uid: m.uid, name: m.name })), equal: !!p.equal, fx: hkFx_(p.fx), contribs: [], refunds: [] };
  const msg = poolRound_(me, pool, Math.max(0, Math.round(Number(p.myInS) || 0)), members.filter(m => m.amtS > 0), 'ลงกอง');
  try { gachaStat_(me.uid, { pool: 1 }); } catch (e) { console.warn('gacha: ' + e); }
  grpSave_(pool);
  return { pool: poolView_(pool, me), msg: msg };
}
/** ➕ เพิ่มคนกลางทาง / เก็บเงินลงกองรอบใหม่ (คนเดิมหรือคนใหม่) */
function poolAdd_(me, grp, pool, p) {
  if (!grp) throw new Error('เปิดหน้านี้จากในกลุ่มก่อน');
  if (pool.holder.uid !== me.uid) throw new Error('เพิ่มคนหรือเก็บเงินเพิ่มได้เฉพาะ ' + pool.holder.name + ' (คนถือกอง)');
  if (pool.status !== 'open') throw new Error('กองนี้ปิดแล้ว');
  const picks = poolPicks_(grp, me, p.members, pool), myInS = Math.max(0, Math.round(Number(p.myInS) || 0));
  const fresh = picks.filter(m => !pool.members.some(x => x.uid === m.uid));
  if (!fresh.length && !picks.some(m => m.amtS > 0) && !myInS) throw new Error('เลือกคนใหม่ หรือใส่ยอดที่จะเก็บเพิ่มก่อน');
  fresh.forEach(m => pool.members.push({ k: m.k, uid: m.uid, name: m.name }));
  const msg = poolRound_(me, pool, myInS, picks.filter(m => m.amtS > 0), 'ลงกองเพิ่ม');
  grpSave_(pool);
  const txt = fresh.length ? grpText_('🏦 เพิ่ม ' + fresh.map(m => m.name).join(', ') + ' เข้ากองกลาง "' + pool.name + '" แล้ว' + (pool.equal ? '\nบิลต่อจากนี้หารเท่ากัน ' + (pool.members.length + 1) + ' คน' : '')) : null;
  return { pool: poolView_(pool, me), msg: [txt, msg].filter(Boolean) };
}
/** คนถือกองยืนยันได้รับเงินลงกองของคนนั้น (ทุกรอบที่แจ้งโอนแล้ว) */
function poolOk_(me, pool, p) {
  if (pool.holder.uid !== me.uid) throw new Error('ยืนยันได้เฉพาะคนถือกอง');
  if (pool.status !== 'open') throw new Error('กองนี้ปิดแล้ว');
  const k = String(p.k || ''), rows = grpRows_();
  let n = 0, nmP = '';
  pool.contribs.forEach(id => {
    const b = rows.find(x => x.id === id);
    if (!b || b.status === 'void') return;
    const list = b.members.filter(m => (grpResp_(m) || m.k) === k && m.st !== 'ok' && (p.all || m.st === 'told'));
    if (list.length) { grpSetSt_(b, list, 'ok'); n += list.length; nmP = nmP || (list[0].by ? list[0].by.name : list[0].name); }
  });
  if (!n) throw new Error('ไม่มียอดที่รอยืนยัน');
  return { pool: poolView_(pool, me), msg: hkTell_(pool.gid, p, grpPaidMsg_((nmP || 'เพื่อน') + ' ลงกองแล้ว ✓', '"' + pool.name + '" → ' + me.disp + ' (คนถือกอง) ยืนยันได้รับเงินแล้ว', true)) };
}
function poolClose_(me, pool) {
  if (pool.holder.uid !== me.uid) throw new Error('ปิดกองได้เฉพาะ ' + pool.holder.name + ' (คนถือกอง)');
  if (pool.status !== 'open') throw new Error('กองนี้ปิดไปแล้ว');
  const c0 = poolCalc_(pool);
  const told = c0.list.filter(x => x.toldS > 0);
  if (told.length) throw new Error('ยังมีคนแจ้งโอนลงกองที่ยังไม่ได้ยืนยัน: ' + told.map(x => x.name).join(', ') + '\nกด "ได้รับแล้ว" ในหน้ากองก่อนปิด');
  // คนที่ยังไม่โอนลงกอง: ย้ายแถวไปเก็บใน dropped แล้วไปคิดในยอดเติมกองแทน (ไม่ทวงซ้ำ)
  c0.contribs.forEach(b => {
    const wait = b.members.filter(m => m.st === 'wait');
    if (!wait.length && b.status !== 'open') return;
    b.dropped = (b.dropped || []).concat(wait);
    b.members = b.members.filter(m => m.st !== 'wait');
    b.totalS = (b.payer.shareS || 0) + grpSum_(b.members);
    b.status = 'done';
    grpSave_(b);
  });
  const c = poolCalc_(pool);
  const owe = c.list.filter(x => x.k !== pool.holder.uid && x.balS < 0), back = c.list.filter(x => x.k !== pool.holder.uid && x.balS > 0);
  let topCard = null;
  if (owe.length) {
    const b = { id: Utilities.getUuid().replace(/-/g, ''), gid: pool.gid, token: grpTok_(), v: 2, via: 'app', created: stamp_(), status: 'open', title: 'เติมกอง ' + pool.name, date: todayStr_(),
      totalS: grpSum_(owe.map(x => ({ amtS: -x.balS }))), mode: 'custom', unit: '', items: [], payerIn: false, cat: 'trip', rcpt: '', noOwe: true, pool: pool.id, poolRole: 'topup',
      payer: { uid: me.uid, name: me.disp, shareS: 0, units: 0, items: [] },
      members: owe.map(x => { const m = pool.members.find(y => y.k === x.k); return { k: x.k, uid: m ? m.uid : '', name: x.name, out: !m, by: null, amtS: -x.balS, units: 0, items: [], st: 'wait', at: '', slip: '' }; }), edited: '' };
    grpSave_(b);
    pool.topup = b.id;
    topCard = hkCardFlex_(b, 'เติมกองกลาง');
  }
  pool.refunds = back.map(x => ({ k: x.k, name: x.name, amtS: x.balS, done: false, got: false }));
  pool.final = { list: c.list, inS: c.inS, planS: c.planS, toldS: 0, spentS: c.spentS, leftS: c.leftS };
  pool.status = 'closed';
  pool.closed = stamp_();
  grpSave_(pool);
  return { pool: poolView_(pool, me), msg: [poolFlex_(pool)].concat(topCard ? [topCard] : []) };
}
/** คืนเงิน: คนถือกองกด "โอนคืนแล้ว" (done) · คนที่ได้คืนกด "ได้รับคืนแล้ว" (got) */
function poolRefund_(me, pool, p) {
  const r = (pool.refunds || []).find(x => x.k === String(p.k || ''));
  if (!r) throw new Error('ไม่พบรายการคืนเงินนี้');
  if (r.k === me.uid) { r.got = !p.undo; if (r.got) r.done = true; r.gotAt = r.got ? stamp_() : ''; }
  else if (pool.holder.uid === me.uid) { if (r.got && p.undo) throw new Error(r.name + ' กดได้รับคืนแล้ว'); r.done = !p.undo; r.at = r.done ? stamp_() : ''; }
  else throw new Error('ติ๊กได้เฉพาะคนถือกองหรือคนที่ได้คืน');
  grpSave_(pool);
  return { pool: poolView_(pool, me) };
}
/** 🗑 ยกเลิกทั้งกอง: ได้เมื่อยังไม่มีบิลจ่ายจากกอง (มีแล้ว = ลบบิลก่อน หรือปิดกองแทน) */
function poolCancel_(me, pool) {
  if (pool.holder.uid !== me.uid) throw new Error('ยกเลิกกองได้เฉพาะ ' + pool.holder.name + ' (คนถือกอง)');
  if (pool.status !== 'open') throw new Error('กองนี้ปิดแล้ว ยกเลิกไม่ได้');
  const c = poolCalc_(pool);
  if (c.spends.length) throw new Error('กองนี้มีบิลที่จ่ายจากกองแล้ว ' + c.spends.length + ' บิล ลบบิลเหล่านั้นก่อน หรือกดปิดกองแทน');
  const paid = c.list.filter(x => x.k !== pool.holder.uid && (x.inS > 0 || x.toldS > 0));
  c.contribs.forEach(b => { b.status = 'void'; grpSave_(b); });
  pool.status = 'void';
  pool.closed = stamp_();
  grpSave_(pool);
  return { done: true, msg: grpText_('🗑 ยกเลิกกองกลาง "' + pool.name + '" แล้ว' + (paid.length ? '\n' + pool.holder.name + ' คืนเงินที่โอนลงกองให้ ' + paid.map(x => x.name).join(', ') + ' นะครับ' : '')) };
}
/** ส่งการ์ดสรุปเข้ากลุ่มอีกครั้ง (กรณีส่งไม่ออก) */
function poolCard_(me, pool) {
  if (!poolIn_(pool, me.uid)) throw new Error('คุณไม่ได้อยู่ในกองนี้');
  const top = pool.topup && grpBill_(pool.topup);
  return { msg: [poolFlex_(pool)].concat(top && top.status === 'open' ? [hkCardFlex_(top, 'เติมกองกลาง')] : []) };
}
/** บิลของกองกลาง: ลบ/แก้ได้เฉพาะบิลจ่ายจากกองตอนกองยังเปิด · บิลลงกอง/เติมกองไปจัดการในหน้ากอง */
function poolBillGuard_(b, what) {
  if (!b.poolRole) return;
  if (b.poolRole !== 'spend') throw new Error('บิล' + (b.poolRole === 'in' ? 'ลงกอง' : 'เติมกอง') + 'เป็นของกองกลาง ' + what + 'ไม่ได้ (ยกเลิกทั้งกองได้ในหน้ากองกลาง)');
  const pool = poolGet_(b.pool);
  if (pool.status !== 'open') throw new Error('ปิดกองแล้ว ' + what + 'บิลจากกองไม่ได้');
}

/** ⏱ บิลตามชั่วโมงที่เปิดให้แต่ละคนแก้ชั่วโมงของตัวเอง: ได้จนกว่าจะมีคนแจ้งจ่าย (แถวที่คนจ่ายก่อนจ่ายแทนไม่นับ) */
function hkUnitsOpen_(b) {
  if (!b || b.mode !== 'hours' || !b.selfUnits || b.status !== 'open') return false;
  return !b.members.some(m => m.st !== 'wait' && !(m.by && m.by.uid === b.payer.uid));
}
/** คำนวณยอดตามชั่วโมงใหม่ทั้งบิล (แบบเดียวกับแอป: เพื่อนปัดลงเป็นบาท เศษอยู่กับคนจ่ายก่อน) แล้วตั้งค้างกันใหม่ */
function hkUnitsRecalc_(b) {
  const list = b.members.slice(), payer = b.payerIn !== false ? { amtS: 0, units: Number(b.payer.units) || 0 } : null;
  if (payer) list.push(payer);
  hkSpread_(b.totalS, list, payer, x => Number(x.units) || 0);
  if (payer) b.payer.shareS = payer.amtS;
  if (b.members.some(m => m.amtS <= 0)) throw new Error('ยอดของบางคนเป็น 0 ลองเพิ่มชั่วโมง');
  if (b.owe) { try { grpOweVoid_(b); } catch (e) {} }
  try { b.owe = grpOweCreate_(b); } catch (e) { console.warn('grpOwe: ' + e); }
}
function hkUnits_(me, b, p) {
  if (b.payer.uid === me.uid) throw new Error('คุณเป็นคนจ่ายก่อน แก้ชั่วโมงของทุกคนได้ที่ แก้บิล');
  if (!hkUnitsOpen_(b)) throw new Error(b.selfUnits ? 'มีคนแจ้งจ่ายแล้ว แก้ชั่วโมงไม่ได้ บอก ' + b.payer.name + ' ให้แก้บิลแทน' : 'บิลนี้ไม่ได้เปิดให้แก้ชั่วโมงเอง');
  const u = Math.round((Number(p.units) || 0) * 2) / 2;
  if (u < 0.5 || u > 24) throw new Error('ชั่วโมงต้องอยู่ระหว่าง 0.5 ถึง 24');
  const m = b.members.find(x => x.uid === me.uid && !x.by);
  if (!m) throw new Error('คุณไม่ได้อยู่ในบิลนี้');
  if (Number(m.units) === u) return { bill: hkView_(b, me) };
  const before = {}; b.members.forEach(x => { before[x.k] = x.amtS; });
  m.units = u;
  hkUnitsRecalc_(b);
  b.edited = stamp_();
  grpSave_(b);
  grpPartFix_(b);
  const ch = b.members.filter(x => before[x.k] !== x.amtS).map(x => x.name + ' ' + grpB_(x.amtS)).slice(0, 8);
  return { bill: hkView_(b, me), msg: ch.length ? hkTell_(b.gid, p, grpText_('⏱ ' + me.disp + ' แก้ชั่วโมงเป็น ' + u + ' ชม. ("' + b.title + '") · ยอดใหม่: ' + ch.join(', '))) : null };
}

/** 🤝 จ่ายเผื่อที่กดตอนแจ้งจ่าย: ยกเลิก/ตีกลับ = คืนแถวให้เจ้าของ แล้วบันทึก (เดิมลบแค่ในหน่วยความจำ หนี้ติดที่คนจ่ายเผื่อ) */
function grpByBack_(b, rows) {
  const x = rows.filter(m => m.byPay && m.st === 'wait'); if (!x.length) return;
  x.forEach(m => { delete m.by; delete m.byPay; delete m.rej; });
  grpSave_(b);
}
/** คนที่ต้องจ่ายกด "ฉันจ่ายแล้ว" · via: transfer (+ สลิป: ยอดตรง/วันที่ใหม่/ไม่เคยใช้ = ยืนยันให้เลย) | cash (รอคนจ่ายก่อนยืนยันว่าได้รับ) */
function hkPaid_(me, b, p) {
  if (b.payer.uid === me.uid) throw new Error('คุณเป็นคนจ่ายก่อนของบิลนี้');
  if (p.undo) {   // ↩️ กด "ฉันจ่ายแล้ว" ผิด: ยกเลิกได้ถ้าคนจ่ายก่อนยังไม่ยืนยันได้เงิน
    const told = grpMine_(b, me.uid, '').filter(m => m.st === 'told');
    if (!told.length) throw new Error('ยกเลิกไม่ได้ ' + b.payer.name + ' ยืนยันได้เงินแล้ว หรือยังไม่ได้แจ้งจ่าย');
    const nb = grpNetUndo_(b, told), told2 = told.filter(m => nb.indexOf(m) < 0);
    told.forEach(m => { delete m.via; delete m.slip; delete m.slipHash; delete m.slipRef; delete m.auto; delete m.slipAmt; delete m.slipWant; delete m.slipWhy; delete m.slipFrom; delete m.slipRefP; });
    if (told2.length) grpSetSt_(b, told2, 'wait');
    grpByBack_(b, told);
    return { bill: hkView_(b, me), text: me.disp + ' ยกเลิกการแจ้งจ่าย ' + b.title, msg: hkTell_(b.gid, p, grpText_('↩️ ' + me.disp + ' ยกเลิกการแจ้งจ่าย "' + b.title + '"' + (nb.length ? ' · คืนยอดที่หักลบกันไว้ทั้งชุด' : ' (ยังไม่ได้จ่าย)'))) };
  }
  // 🤝 จ่ายเผื่อเพื่อนในบิล (คนละ 100 โอน 200 รวมของอ๊อก): แถวที่ยังไม่จ่ายและยังไม่มีใครจ่ายแทน → ย้ายมาเป็นของเรา (byPay = ยกเลิกแจ้งจ่ายแล้วคืนเจ้าของ)
  const cover = Array.isArray(p.for) ? p.for.map(String).slice(0, 30) : [];
  if (cover.length) {
    if (!grpMine_(b, me.uid, '').length) throw new Error('คุณไม่ได้อยู่ในบิลนี้ ให้ ' + b.payer.name + ' ตั้ง "ใครจ่ายแทน" ในบิลแทน');   // 🔐 คนนอกบิลรับจ่ายแทนแถวของคนอื่นไม่ได้
    if (b.hideOthers) throw new Error(b.payer.name + ' ซ่อนยอดของคนอื่นไว้ จ่ายเผื่อในเว็บไม่ได้ ให้ ' + b.payer.name + ' ตั้ง "ใครจ่ายแทน" ในบิลแทน');
    const add = b.members.filter(m => cover.indexOf(m.k) > -1 && m.st === 'wait' && !m.by && m.uid !== me.uid);
    if (add.length !== cover.length) throw new Error('บางคนแจ้งจ่ายแล้ว หรือมีคนจ่ายแทนอยู่แล้ว ลองโหลดใหม่');
    add.forEach(m => { m.by = { uid: me.uid, name: me.disp }; m.byPay = 1; });
  }
  const mine = grpMine_(b, me.uid, '').filter(m => m.st !== 'ok');
  if (!mine.length) return { bill: hkView_(b, me), already: true };
  const coverNames = mine.filter(m => m.byPay && m.by && m.by.uid === me.uid).map(m => m.name);
  const cash = p.via === 'cash';
  let slip = '', v = null;
  if (p.__bytes && !cash) {
    if (p.__bytes.length > 4 * 1024 * 1024) throw new Error('รูปสลิปใหญ่เกินไป');
    slip = hkFolder_('สลิป').createFile(Utilities.newBlob(p.__bytes, 'image/jpeg', b.date + '_' + cut_(b.title, 20) + '_' + me.disp + '.jpg')).getId();
    v = p.__slip ? hkSlipVerdict_(p.__slip, null, b.date, p.__hash, hkPayeeOf_(b), hkSenderOf_(me.uid, me.disp, b.payer.uid, b), { bid: b.id, uid: me.uid }) : { ok: false, why: p.__noai ? 'ไม่ได้ให้ AI ตรวจสลิป รอ ' + b.payer.name + ' ยืนยัน' : 'วันนี้ตรวจสลิปครบแล้ว รอ ' + b.payer.name + ' ยืนยัน' };
    // 💸 สลิปผ่านการตรวจแต่ยอดไม่ตรง: ขาด = จดจ่ายบางส่วน (ยังไม่แจ้งจ่าย) · เกิน = ปิดยอด + ถามคนจ่ายก่อน (จ่ายเผื่อเพื่อนไม่ใช้ทางนี้)
    const want = grpSum_(mine) - grpPartS_(b, me.uid);
    if (v.ok && (hkManual_(b.payer.uid) || (coverNames.length && v.amt !== want))) { v.man = 1; v.want = want; }   // 🤝 จ่ายเผื่อแล้วยอดในสลิปไม่ตรงยอดรวม = ไม่ติ๊กให้ (เดิมสลิป 1 บาทปิดยอดได้ทั้งคู่)
      // ✋ คนจ่ายก่อนยืนยันเอง: แมวอ่านให้ แต่ไม่ติ๊ก/ไม่จดจ่ายบางส่วนแทน
    if (v.ok && !v.man && v.amt !== want && !coverNames.length) {
      const r = grpPay_(b, me.uid, v.amt, { f: slip, h: p.__hash || '', r: v.ref }, me.disp);
      const ticket0 = (b._tk || []).indexOf(me.uid) >= 0 ? 1 : 0;
      if (!r.full) return { bill: hkView_(b, me), part: true, why: 'จ่ายมาแล้ว ' + grpB_(r.paidS) + ' · ยังขาดอีก ' + grpB_(r.leftS),
        text: me.disp + ' จ่ายมาแล้ว ' + grpB_(r.paidS) + ' ยังขาดอีก ' + grpB_(r.leftS) + ' · ' + b.title, msg: grpPartMsg_(me.disp, b.payer.name, [b.title], r.paidS, r.leftS, b.gid) };
      return { bill: hkView_(b, me), auto: true, over: r.overS, ticket: ticket0, text: me.disp + ' จ่ายแล้ว ✅ โอนเกินมา ' + grpB_(r.overS) + ' · ' + b.title,
        msg: grpOverFlex_(b, me.uid, me.disp, r.overS) };
    }
  }
  const okNow = !!(v && v.ok && !v.man);
  mine.forEach(m => { delete m.rej; delete m.slipWhy; m.via = cash ? 'cash' : 'transfer'; if (slip) { m.slipTime = hkSlipTime_(p.__slip); m.slip = slip; m.slipHash = p.__hash || ''; m.slipRef = v && v.ok ? v.ref : ''; m.auto = !!(v && v.ok); if (v && v.man) { m.slipAmt = v.amt || 0; m.slipWant = v.want || 0; } if (v && !v.ok && v.why) m.slipWhy = v.why; if (v && v.from) { m.slipFrom = v.from; m.slipRefP = v.ref || ''; } else { delete m.slipFrom; delete m.slipRefP; } if (v && v.to) m.slipTo = v.to; else delete m.slipTo; if (v && v.o2) m.slipO = v.o2; else delete m.slipO; } });
  grpSetSt_(b, mine, okNow ? 'ok' : 'told');   // 🔍 ผ่านการตรวจละเอียด = ติ๊กให้ (คนจ่ายก่อนกด ✓ ได้รับแล้ว เพื่อยกเลิกได้) · ไม่ผ่าน = รอยืนยัน
  const ticket = (b._tk || []).indexOf(me.uid) >= 0 ? 1 : 0;   // 🎰 ได้ตั๋วจากบิลนี้ (grpSetSt_ → gachaPayEvent_)
  return { bill: hkView_(b, me), auto: okNow, why: v && v.man ? (v.amt !== v.want ? 'ยอดในสลิป ' + grpB_(v.amt) + ' ไม่ตรงยอดที่ต้องจ่าย ' + grpB_(v.want) + ' · ' : 'ส่งสลิปแล้ว ') + 'รอ ' + b.payer.name + ' ยืนยัน' : v && !v.ok ? v.why : '', ticket: ticket,
    text: me.disp + (okNow ? ' จ่ายแล้ว ✅ (แมวกวักตรวจสลิปละเอียดแล้ว) ' : cash ? ' จ่ายเงินสดแล้ว ✅ ' : ' จ่ายแล้ว ✅ ') + b.title + ' → ' + b.payer.name + (coverNames.length ? ' (จ่ายเผื่อ ' + coverNames.join(', ') + ' ' + grpB_(grpSum_(mine)) + ')' : ''),
    msg: grpPaidMsg_((okNow ? '✅ ' : '🧾 ') + me.disp + (cash ? ' แจ้งจ่ายเงินสดแล้ว' : okNow ? ' จ่ายแล้ว' : ' แจ้งจ่ายแล้ว') + (okNow ? ' · แมวกวักตรวจสลิปแล้ว' : ''), b.title + ' → ' + b.payer.name + (coverNames.length ? '\n🤝 จ่ายเผื่อ ' + coverNames.join(', ') + ' รวม ' + grpB_(grpSum_(mine)) : '') + (okNow ? '' : ' · รอ ' + b.payer.name + ' ยืนยัน'), false, okNow ? null : { bid: b.id, who: me.uid, gid: p.inChat ? b.gid : '' }) };
}

/** 🙏 ขอเลื่อนจ่าย: ไม่ถูกทวงและไม่นับว่าช้าจนถึงวันที่ขอ (พรุ่งนี้ ถึง 14 วันข้างหน้า) · ประกาศในกลุ่มจากบัญชีคนขอ (msg) */
function hkDefer_(me, b, p) {
  if (b.payer.uid === me.uid) throw new Error('คุณเป็นคนจ่ายก่อนของบิลนี้');
  const until = String(p.until || ''), today = todayStr_();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(until) || until <= today || daysBetween_(today, until) > 14) throw new Error('เลือกวันพรุ่งนี้ถึงไม่เกิน 14 วันข้างหน้า');
  const mine = grpMine_(b, me.uid, '').filter(m => m.st === 'wait');
  if (!mine.length) throw new Error('ไม่มียอดที่ต้องจ่ายในบิลนี้แล้ว');
  const at = stamp_();
  mine.forEach(m => { m.defer = until; m.deferAt = at; });
  grpSave_(b);
  try { gachaStat_(me.uid, { defer: 1 }); } catch (e) { console.warn('gacha: ' + e); }
  const d = until.split('-').map(Number);
  return { bill: hkView_(b, me), msg: oaCard_({ theme: 'paper', hero: '31', alt: '🙏 ' + me.disp + ' ขอเลื่อนจ่ายถึง ' + d[2] + ' ' + TH_MON[d[1] - 1], kicker: 'ขอเลื่อนวันจ่าย', title: '🙏 ' + me.disp + ' ขอเลื่อนจ่ายถึง ' + d[2] + ' ' + TH_MON[d[1] - 1] + ' นะ', sub: b.title + ' → ' + b.payer.name + ' · แมวกวักจะไม่ทวงจนถึงวันนั้น', btns: [{ label: 'ดูบิล', action: { type: 'uri', uri: hkUrl_(grpEnsureTok_(b.gid) || '', b.id) } }] }) };
}

/** คนจ่ายก่อนกด "ได้เงินแล้ว" (k = แถว หรือ r:<uid> = ทุกแถวที่คนนั้นต้องจ่าย) */
function hkOk_(me, b, p) {
  if (b.payer.uid !== me.uid) throw new Error('ยืนยันได้เฉพาะคนจ่ายก่อน');
  if (b.poolRole === 'in' && poolGet_(b.pool).status !== 'open') throw new Error('ปิดกองแล้ว แก้ยอดลงกองไม่ได้');
  const ks = Array.isArray(p.ks) && !p.reject && !p.undo ? p.ks.slice(0, 40).map(String) : [String(p.k || '')];   // ✓ ยืนยันหลายคนทีเดียว (ปุ่ม "ยืนยันทุกคนที่สลิปผ่าน")
  const list = b.members.filter(m => ks.includes(m.k) || ks.includes('r:' + grpResp_(m)));
  if (!list.length) throw new Error('ไม่พบแถวนี้');
  if (p.reject || p.undo) grpAppPaidGuard_(list);
  if (p.reject) return hkReject_(me, b, list, String(p.reject));
  if (!p.undo) {   // 🧾 คนจ่ายก่อนยืนยันสลิปที่ติดเพราะไม่รู้ชื่อบัญชีเขา = จำชื่อผู้รับในสลิปเป็นชื่อบัญชีรับเงิน (ยังไม่เคยใส่เท่านั้น)
    const to = (list.find(m => m.slipTo) || {}).slipTo, u = hkUser_(b.payer.uid);
    if (to && !String(u.acctName || '').trim()) { try { hkUserSave_(b.payer.uid, { acctName: to.replace(/[<>"'`]/g, '').trim() }); } catch (e) { console.warn('acct learn: ' + e); } }
    else if (to && !hkNameHit_(hkPayeeOf_(b).names, to)) { try { hkSndLearn_(b.payer.uid, to, '*'); } catch (e) { console.warn('payee learn: ' + e); } }   // มีชื่อไทยแล้ว แต่สลิปธนาคารนี้ขึ้นอังกฤษ = จำเพิ่ม ใช้ทุกกลุ่ม ('*' · ชื่อบัญชีรับเงินของคนจ่ายก่อนเอง ที่เขายืนยันเองว่าเงินเข้า)
    list.forEach(m => { delete m.slipTo; });
  }
  if (!p.undo) list.forEach(m => { if (m.slipFrom) { try { hkSndLearn_(grpResp_(m), m.slipFrom, b.gid); } catch (e) { console.warn('snd: ' + e); } delete m.slipFrom; } });   // 🧾 คนรับยืนยันแล้ว = ชื่อในสลิปเป็นของคนนี้ ครั้งหน้าแมวติ๊กให้
  if (p.undo) {   // ↩️ คนจ่ายก่อนกดยกเลิก "ได้รับแล้ว" = กลับเป็น "แจ้งจ่ายแล้ว" (คงเวลาแจ้งจ่าย) · ไม่เคยแจ้ง (กดยืนยันให้เอง) = ยังไม่จ่าย
    const nb = grpNetUndo_(b, list.filter(m => m.via === 'net' && m.netAmt == null));   // แถวที่ฝั่งเราเอาไปหักลบ (ไม่ได้แจ้งจ่ายมา) = ย้อนทั้งชุด
    const back = list.filter(m => nb.indexOf(m) < 0 && m.paidAt && (m.slip || m.via)), none = list.filter(m => nb.indexOf(m) < 0 && back.indexOf(m) < 0);
    if (back.length) grpSetSt_(b, back, 'told');
    if (none.length) grpSetSt_(b, none, 'wait');
    const nmU = [...new Set(list.map(m => (m.by && m.by.name) || m.name))].join(', ');
    return { bill: hkView_(b, me), okMsg: hkTell_(b.gid, p, grpText_('↩️ ' + me.disp + ' ยกเลิกการยืนยันของ ' + nmU + ' ("' + b.title + '") · ' + (back.length ? 'กลับเป็นแจ้งจ่ายแล้ว รอตรวจอีกครั้ง' : 'กลับเป็นยังไม่จ่าย'))) };
  } else grpSetSt_(b, list, 'ok');
  // ✅ บอกกลุ่มว่ายืนยันแล้ว (เดิมเงียบ = การ์ด "รอยืนยัน" ในแชทค้าง · เจ้าของแจ้ง 11 ธ.ค. 2569) · ในแชท = เว็บส่งเองผ่าน liff (ไม่กินโควตา) · นอกแชท = push
  let okMsg = null;
  if (!p.undo && b.status !== 'done') {
    const now = Date.now(), nm0 = list.map(m => (m.by && m.by.name) || m.name);
    b.okb = b.okb && now - b.okb.t < 120000 ? { t: now, n: b.okb.n.concat(nm0) } : { t: now, n: nm0 };   // 🧺 ยืนยันติดกันใน 2 นาที = การ์ดใบเดียวรวมชื่อ
    grpSave_(b);
    const names = [...new Set(b.okb.n)].slice(0, 8).join(', ');
    const left = b.members.filter(m => grpResp_(m) !== b.payer.uid && m.st !== 'ok').length;
    okMsg = grpPaidMsg_(names + ' จ่ายแล้ว ✓', b.title + ' → ' + b.payer.name + ' ยืนยันได้รับเงินแล้ว' + (left ? ' · เหลืออีก ' + left + ' คน' : ''), true);
    if (!p.inChat && pushFunOk_()) { try { line_('push', { to: b.gid, messages: [okMsg] }); } catch (e) { console.warn('ok push: ' + e); } okMsg = null; }
  }
  return { bill: hkView_(b, me), okMsg: okMsg };
}
/** ❌ คนจ่ายก่อนตีกลับการแจ้งจ่าย (เจ้าของสั่ง 9 ธ.ค. 2569): none = ยังไม่ได้รับเงิน · fake = สลิปไม่ถูกต้อง (ยอดขาด/เกิน = ระบบจ่ายบางส่วน/โอนเกินจัดการอยู่แล้ว)
 *  แถวกลับเป็น "ยังไม่จ่าย" · จำสลิปที่ตีกลับไว้ใน m.rejSlips (ใช้ซ้ำไม่ได้) · บอกเพื่อนคนเดียวทาง LINE (ไม่ประกาศในกลุ่ม) · หน้าจ่ายของเพื่อนขึ้นเหตุผล */
const HK_REJ = { none: 'ยังไม่ได้รับเงิน', fake: 'สลิปไม่ผ่านการตรวจ' };
function hkReject_(me, b, list, why) {
  if (!HK_REJ[why]) throw new Error('เลือกเหตุผลก่อน');
  const rows = list.filter(m => m.st !== 'wait');
  if (!rows.length) throw new Error('แถวนี้ยังไม่ได้แจ้งจ่าย');
  const net = rows.filter(m => m.via === 'net'), sumS = net.length === rows.length && net.length ? Math.max.apply(null, net.map(m => m.netAmt || 0)) : grpSum_(rows), at = stamp_();   // หักลบกัน = บอกยอดที่ต้องโอนจริง
  const nb = grpNetUndo_(b, rows);
  rows.forEach(m => {
    if (m.slipHash || m.slipRef) m.rejSlips = (m.rejSlips || []).concat([{ h: m.slipHash || '', r: m.slipRef || '', w: why, at: at }]).slice(-5);
    delete m.via; delete m.slip; delete m.slipHash; delete m.slipRef; delete m.auto; delete m.slipAmt; delete m.slipWant; delete m.slipWhy; delete m.slipFrom; delete m.slipRefP;
    m.rej = { w: why, at: at };
  });
  { const r2 = rows.filter(m => nb.indexOf(m) < 0); if (r2.length) grpSetSt_(b, r2, 'wait'); else grpSave_(b); }
  const tell = {};
  rows.forEach(m => { const u = grpResp_(m); if (u && u !== me.uid) tell[u] = 1; });
  const txt = { none: ' แจ้งว่ายังไม่ได้รับเงิน', fake: ' ตรวจแล้วสลิปไม่ผ่าน' }[why];
  Object.keys(tell).forEach(u => { try { frNotify_(u, b.payer.name + txt + ' · ' + cut_(b.title, 40) + ' ' + grpB_(sumS) + '\nลองเช็กการโอนอีกครั้ง แล้วแจ้งจ่ายใหม่ในหน้าบิล (ถ้าโอนแล้วจริง ส่งสลิปตัวจริงหรือคุยกับ ' + b.payer.name + ')'); } catch (e) { console.warn('rej notify: ' + e); } });
  grpByBack_(b, rows);
  return { bill: hkView_(b, me), rejected: rows.length };
}

function hkSlipGet_(me, b, k) {
  if (b.payer.uid !== me.uid) throw new Error('ดูสลิปได้เฉพาะคนจ่ายก่อน');
  const m = b.members.find(x => (x.k === k || ('r:' + grpResp_(x)) === k) && x.slip);
  if (!m) throw new Error('ไม่มีสลิป');
  return { data: Utilities.base64Encode(DriveApp.getFileById(m.slip).getBlob().getBytes()) };
}
function hkRcptImg_(me, b) {
  if (b.payer.uid !== me.uid && !grpMine_(b, me.uid, '').length) throw new Error('คุณไม่ได้อยู่ในบิลนี้');
  if (!b.rcpt) throw new Error('บิลนี้ไม่มีรูปใบเสร็จ');
  return { data: Utilities.base64Encode(DriveApp.getFileById(b.rcpt).getBlob().getBytes()) };
}
function hkQrImg_(me, b) {
  if (b.payer.uid !== me.uid && !grpMine_(b, me.uid, '').length) throw new Error('คุณไม่ได้อยู่ในบิลนี้');
  const f = hkUser_(b.payer.uid).qrFile;
  if (!f || (b.payer.uid !== me.uid && !hkPayInfo_(b.payer.uid).qrImg)) throw new Error('ไม่มีรูป QR');   // 👁 เจ้าของซ่อน QR ไว้
  return { data: Utilities.base64Encode(DriveApp.getFileById(f).getBlob().getBytes()) };
}

/** 📷 อ่านใบเสร็จด้วย AI (ไม่เก็บรูป) · จำกัดคนละ HK_AI_DAY รูป/วัน (ค่าเริ่ม 30) */
/** ผลอ่านใบเสร็จแบบที่หน้าสร้างบิลใช้ (hk_read และใบเสร็จที่ส่งในกลุ่ม) */
function hkRcptOut_(o, rcpt) {
  return { ok2: true, rcpt: rcpt, amount: Number(o.amount) || 0, vendor: String(o.vendor || '').slice(0, 60), items: (o.items || []).slice(0, 60).map(it => ({ name: String(it.name || '').slice(0, 60), price: Math.round((it.price - (it.disc || 0)) * 100) / 100, qty: it.qty, cut: it.disc || 0 })), service: o.service || 0, discount: o.discount || 0, check: o.check ? { ok: o.check.ok, diff: o.check.diff } : null };
}
function hkRead_(me, p) {
  const ck = 'hkr:' + me.uid.slice(-16) + todayStr_();
  const lim = me.uid === props.getProperty('LINE_USER_ID') ? 999 : adminAiDay_(me.uid);   // 🛡 ตั้งได้ในหน้าผู้ดูแล · เจ้าของไม่จำกัด
  if (!lim) throw new Error('ตอนนี้ปิดอ่านใบเสร็จด้วย AI ไว้ ใส่ยอดเองได้เลย');
  if (me.uid !== props.getProperty('LINE_USER_ID')) aiReserveOk_();
  if (!aiTake_(ck, lim)) throw new Error('วันนี้อ่านใบเสร็จครบ ' + lim + ' รูปแล้ว ใส่ยอดเองได้เลย');
  adminAiCount_(me.uid);
  const bytes = Utilities.base64Decode(String(p.data || ''));
  if (bytes.length > 4 * 1024 * 1024) throw new Error('รูปใหญ่เกินไป');
  let rcpt = '';
  if (p.keep) {   // 🧾 เก็บรูปไว้ให้คนในบิลดู (ผูกกับบิลตอนกดส่ง · ใช้ได้เฉพาะคนที่อัป 6 ชม.)
    const f = hkFolder_('ใบเสร็จ').createFile(Utilities.newBlob(bytes, 'image/jpeg', todayStr_() + '_' + me.uid.slice(-6) + '.jpg'));
    rcpt = f.getId();
    CacheService.getScriptCache().put('hkrc:' + rcpt, me.uid, 21600);
  }
  const o = aiRead_(Utilities.newBlob(bytes, 'image/jpeg', 'receipt.jpg'), { cats: [], multi: 3 });
  if (!o) { if (rcpt) return { ok2: false, rcpt: rcpt }; throw new Error('ตอนนี้อ่านใบเสร็จไม่ได้ ใส่ยอดเองได้เลย'); }
  return hkRcptOut_(o, rcpt);
}


/* ===================== 👥 รายชื่อทั้งกลุ่ม (ใช้ได้เฉพาะ LINE OA ที่ผ่านการรับรอง/พรีเมียม) ===================== */
function grpMemberNames_(gid, kind, seen) {
  const cache = CacheService.getScriptCache(), ck = 'gms:' + gid.slice(-16);
  if (cache.get(ck)) return null;
  cache.put(ck, '1', 21600);   // ลองไม่เกินทุก 6 ชม.
  const ids = [];
  try {
    let next = '';
    for (let i = 0; i < 5; i++) {
      const res = UrlFetchApp.fetch('https://api.line.me/v2/bot/' + (kind === 'room' ? 'room' : 'group') + '/' + gid + '/members/ids' + (next ? '?start=' + encodeURIComponent(next) : ''), { headers: { Authorization: 'Bearer ' + props.getProperty('LINE_TOKEN') }, muteHttpExceptions: true });
      if (res.getResponseCode() !== 200) return null;   // บัญชียังไม่ผ่านการรับรอง
      const j = JSON.parse(res.getContentText());
      ids.push.apply(ids, j.memberIds || []);
      if (!j.next) break;
      next = j.next;
    }
  } catch (e) { return null; }
  const out = {}, src = kind === 'room' ? { roomId: gid } : { groupId: gid };
  ids.filter(u => !(seen || {})[u]).slice(0, 40).forEach(u => { out[u] = grpName_(src, u); });
  return out;
}

/* ===================== 🧾 ตรวจสลิปอัตโนมัติ ===================== */
/** อ่านสลิปด้วย AI (นอกล็อก) */
function hkSlipRead_(bytes) {
  if (bytes.length > 4 * 1024 * 1024) throw new Error('รูปสลิปใหญ่เกินไป');
  let o = null;
  try { o = aiRead_(Utilities.newBlob(bytes, 'image/jpeg', 'slip.jpg'), { cats: [] }); } catch (e) { console.warn('slip AI: ' + e); }
  return o;
}
/** สลิปนี้ใช้ปิดยอด dueS ได้ไหม: ต้องเป็นสลิป ยอดตรง วันที่ไม่เก่ากว่าบิล และเลขอ้างอิงไม่เคยใช้ */
/** ชื่อที่ควรเป็นผู้รับเงินของคนจ่ายก่อน (ชื่อบัญชี / ชื่อ LINE / ชื่อเล่น) */
function hkPayeeOf_(b) {
  const u = hkUser_(b.payer.uid) || {};
  const real = [u.acctName].concat(hkPaysParse_(u.pays).map(x => x.n), (u.snd || {}).s || [], ((u.snd || {}).by || {})[b.gid || ''] || [], ((u.snd || {}).by || {})['*'] || []).map(x => String(x || '').trim()).filter(x => x.length >= 2);
  const names = real.concat([u.name, u.nick, b.payer.name]).map(x => String(x || '').trim()).filter(x => x.length >= 2);
  return { names: [...new Set(names)], label: b.payer.name, real: real.length > 0 };   // real = รู้ชื่อจริงตามบัญชี (ไม่ใช่แค่ชื่อ LINE)
}
/** 🔍 ชื่อในสลิปตรงกับชื่อที่รู้ไหม (ตัดคำนำหน้า · สลิปมักซ่อนนามสกุล "สมชาย ใ***") · ชื่อต้นต้องตรงทั้งคำ ≥3 ตัว หรือส่วนที่เห็นต้องเป็นต้นชื่อเต็ม ≥4 ตัว */
function hkNameHit_(known, got) {
  const norm = t => String(t || '').toLowerCase().replace(/(นางสาว|นาง|นาย|น\.ส\.|ด\.ญ\.|ด\.ช\.|mrs?\.?|ms\.?|miss)\s*/g, '').replace(/[\s.*]+/g, '').replace(/x{2,}/g, '');
  const g = norm(got); if (!g) return false;
  return (known || []).some(n => {
    const k = norm(n), first = norm(String(n || '').replace(/^(นางสาว|นาง|นาย|น\.ส\.)\s*/, '').split(/\s+/)[0]);
    if ((first.length >= 3 && g.indexOf(first) > -1) || (g.length >= 4 && k.indexOf(g.slice(0, 8)) === 0)) return true;
    // ชื่อต้น (สลิปบางธนาคารตัด/ซ่อนนามสกุล เช่น "ติณณภพ ส***" "MR. TINNAPOP S") · คำยาว ≥3 ตัว ตรงกันหรือขึ้นต้นเหมือนกัน
    const a = hkNameToks_(got)[0], c = hkNameToks_(n)[0];   // ชื่อต้นเท่านั้น (นามสกุลเดียวกัน = พี่น้อง ไม่นับ)
    return !!(a && c && (a === c || c.indexOf(a) === 0 || a.indexOf(c) === 0));
  });
}
function hkNameToks_(t) {
  return String(t || '').toLowerCase().replace(/(นางสาว|นาง|นาย|น\.ส\.|ด\.ญ\.|ด\.ช\.|\bmrs?\b\.?|\bms\b\.?|\bmiss\b)/g, ' ')
    .replace(/[*xX]{2,}/g, ' ').split(/[\s.,]+/).filter(x => x.length >= 3);
}
function hkSlipVerdict_(o, dueS, billDate, hash, payee, sender, self) {
  if (!o || o.kind !== 'slip') return { ok: false, why: 'อ่านเป็นสลิปโอนเงินไม่ได้' };
  const amt = Math.round(Number(o.amount || 0) * 100);
  if (!amt) return { ok: false, why: 'อ่านยอดในสลิปไม่ได้' };
  if (dueS != null && amt !== dueS) return { ok: false, amt: amt, why: 'ยอดในสลิป ' + grpB_(amt) + ' ไม่ตรงยอดที่ต้องจ่าย ' + grpB_(dueS) };   // null = ยอดไม่ต้องตรง (จ่ายบางส่วน/จ่ายเกิน ตัดสินทีหลัง)
  // 🔐 เข้มขึ้น (เจ้าของตัดสิน 3 ธ.ค. 2569): ต้องอ่านได้ครบ เลขอ้างอิง + วันที่ + ยอดตรง · รูปเดิมใช้ซ้ำไม่ได้ · ไม่ครบ = รอคนจ่ายก่อนยืนยันเอง
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(o.date || ''))) return { ok: false, amt: amt, why: 'อ่านวันที่ในสลิปไม่ได้' };
  if (o.date < addDays_(billDate, -1) || daysBetween_(o.date, todayStr_()) > 14) return { ok: false, amt: amt, why: 'วันที่ในสลิปเก่ากว่าบิล' };
  if (o.date > addDays_(todayStr_(), 1)) return { ok: false, amt: amt, why: 'วันที่ในสลิปเป็นวันข้างหน้า' };
  const ref = String(o.ref || '').replace(/\s/g, '');
  if (ref.length < 6) return { ok: false, amt: amt, why: 'อ่านเลขอ้างอิงในสลิปไม่ได้' };
  const rows = grpAllRows_();   // รวมบิลเก่าในแท็บเก็บ (สลิปเก่าใช้ซ้ำไม่ได้)
  // 🔁 ส่งสลิปเดิมซ้ำในบิลเดิม (ส่งใหม่/ตรวจใหม่หลังใส่ชื่อ) ไม่ใช่สลิปซ้ำ: ข้ามแถวของคนส่งเองในบิลนี้ (เดิมชนแถวตัวเอง = "เคยส่งมาแล้ว" ตลอด · จอ 20 ธ.ค. 2569)
  const mine = (x, m) => !!(self && x.id === self.bid && (m.uid === self.uid || grpResp_(m) === self.uid) && m.st !== 'ok');
  const logs = rows.reduce((a, x) => a.concat(...Object.values(x.part || {}).map(q => q.l || [])), []);   // 💸 สลิปที่ใช้จ่ายบางส่วนไปแล้ว
  if (hash && logs.some(e => e.h === hash)) return { ok: false, amt: amt, why: 'รูปสลิปนี้เคยส่งมาแล้ว' };
  if (logs.some(e => e.r === ref)) return { ok: false, amt: amt, why: 'สลิปนี้เคยใช้จ่ายไปแล้ว' };
  if (hash && rows.some(x => (x.members || []).some(m => m.slipHash === hash && !mine(x, m)))) return { ok: false, amt: amt, why: 'รูปสลิปนี้เคยส่งมาแล้ว' };
  if (rows.some(x => (x.members || []).some(m => m.slipRef === ref && !mine(x, m)))) return { ok: false, amt: amt, why: 'สลิปนี้เคยใช้ปิดยอดไปแล้ว' };
  if (rows.some(x => (x.members || []).some(m => (m.rejSlips || []).some(e => (hash && e.h === hash) || e.r === ref)))) return { ok: false, amt: amt, why: 'สลิปนี้เคยถูกตีกลับ · ส่งให้คนจ่ายก่อนตรวจและยืนยันเองแล้ว' };   // ส่งซ้ำได้ (เผื่อโดนตีกลับผิด) แต่แมวไม่ติ๊กให้เอง
  if (fdSlipUsed_(hash, ref)) return { ok: false, amt: amt, why: 'สลิปนี้เคยใช้แจ้งคืนเพื่อนไปแล้ว' };
  // 🔍 ตรวจละเอียด (เจ้าของตัดสิน 8 ธ.ค. 2569): ผ่านทุกข้อ = ติ๊กให้เอง (คนจ่ายก่อนตรวจทาน/ยกเลิกได้) · ข้อใดไม่ชัด = รอคนจ่ายก่อนยืนยัน
  if (!String(o.bank || '').trim()) return { ok: false, amt: amt, why: 'อ่านชื่อธนาคารในสลิปไม่ได้' };
  if (!payee || !payee.names.length) return { ok: false, amt: amt, why: 'ยังไม่รู้ชื่อบัญชีของ ' + (payee ? payee.label : 'คนจ่ายก่อน') + ' ให้ตรวจ' };
  // 🧾 คนจ่ายก่อนยังไม่ใส่ชื่อบัญชี (อัป QR อย่างเดียว) = บอกตรงๆ ว่าขาดอะไร · จำ o.payee ไว้ (to) ให้คนจ่ายก่อนกด ✓ ครั้งเดียวแล้วแมวจำชื่อบัญชีเอง (AG 21 ธ.ค. 2569)
  const o2 = { to: String(o.payee || '').slice(0, 60), fr: String(o.payer || '').slice(0, 60), ref: ref };   // 🔄 ผ่านทุกข้อแล้วเหลือแค่ชื่อ = เก็บไว้ตรวจใหม่หลังใส่ชื่อ
  if (!hkNameHit_(payee.names, o.payee)) return { ok: false, amt: amt, o2: o.payee ? o2 : null, to: o.payee ? String(o.payee).slice(0, 60) : '', why: !o.payee ? 'อ่านชื่อผู้รับในสลิปไม่ได้' : payee.real === false ? payee.label + ' ยังไม่ได้ใส่ชื่อบัญชีรับเงิน แมวเลยเทียบชื่อผู้รับไม่ได้' : 'ชื่อผู้รับในสลิปไม่ตรงกับ ' + payee.label };
  if (sender && sender.names.length && !hkNameHit_(sender.names, o.payer)) return { ok: false, amt: amt, ref: ref, o2: o2, from: o.payer ? String(o.payer).slice(0, 60) : '', why: o.payer ? 'ชื่อผู้โอนในสลิป (' + String(o.payer).slice(0, 40) + ') ไม่ตรงกับ ' + sender.label : 'อ่านชื่อผู้โอนในสลิปไม่ได้' };   // from = ผ่านทุกข้อยกเว้นชื่อผู้โอน → คนรับยืนยันแล้วแมวจำชื่อ
  const twin = sender && (sender.others || []).find(x => x.names.length && hkNameHit_(x.names, o.payer));
  if (twin) return { ok: false, amt: amt, why: 'ชื่อผู้โอนในสลิปตรงกับ ' + twin.label + ' ที่อยู่ในบิลนี้ด้วย · เช็กว่าใครโอนก่อนกด ✓' };   // 🛡 เอาสลิปเพื่อนในบิลเดียวกันมาแจ้งแทน
  return { ok: true, amt: amt, ref: ref };
}
/** ชื่อของคนที่โอน (ใช้เทียบผู้โอนในสลิป) · payerUid = คนรับเงิน · b = บิล (ชื่อที่จำได้ใช้เฉพาะกลุ่ม b.gid + หาชื่อเพื่อนคนอื่นในบิล) */
function hkSenderOf_(uid, disp, payerUid, b) {
  const names = u => { const d = u.snd || {}; return [u.acctName, u.name, u.nick].concat(d.s || [], (d.by || {})[(b && b.gid) || ''] || []); };
  const u = hkUser_(uid) || {}, others = [];
  ((b && b.members) || []).forEach(m => { const o = grpResp_(m); if (o && o !== uid && o !== payerUid && others.every(x => x.uid !== o)) others.push({ uid: o, label: m.name || '', names: names(hkUser_(o) || {}).concat(m.name || []).map(x => String(x || '').trim()).filter(x => x.length >= 2) }); });
  return { names: [...new Set(names(u).concat(disp).map(x => String(x || '').trim()).filter(x => x.length >= 2))], label: disp || u.nick || u.name || 'คนโอน', others: others };
}
/* ===================== 💸 จ่ายบางส่วน / จ่ายเกิน (เจ้าของตัดสิน 8 ธ.ค. 2569) =====================
 * b.part[uid] = { s: สตางค์ที่จ่ายมาก่อนแล้วแต่ยังไม่ครบ, l: [{ a ยอด, f ไฟล์สลิป, h hash, r เลขอ้างอิง, at, c:1 = หักจากเงินที่โอนเกินครั้งก่อน }] }
 *   ครบเมื่อไร = ติ๊กแถว ok ด้วยสลิปใบสุดท้าย (s เก็บเฉพาะส่วนก่อนหน้า · คนจ่ายก่อนยกเลิก ✓ แล้ว ยอดที่จ่ายมาก่อนยังนับอยู่)
 * b.over[uid] = { s, name, at, st: 'ask' รอคนจ่ายก่อนเลือก | 'back' โอนคืนแล้ว | 'keep' เก็บไว้หักบิลหน้า }
 * g.credit['<คนจ่ายก่อน>|<uid>'] = เงินที่เกินซึ่งเก็บไว้ · บิลใหม่ของคนจ่ายก่อนคนเดิมหักให้เองตอนสร้าง */
function grpPartS_(b, uid) { return ((b.part || {})[uid] || {}).s || 0; }
/** ยอดที่ยังต้องโอนในบิลนี้ (แถวที่ยังไม่จ่าย − ที่จ่ายมาบางส่วนแล้ว) */
function grpDueS_(b, uid) { return Math.max(0, grpSum_(grpMine_(b, uid, '').filter(m => m.st === 'wait')) - grpPartS_(b, uid)); }
function grpCreditAdd_(gid, payerUid, uid, ds) {
  const c = grpCfg_(), g = c[gid]; if (!g || !ds) return 0;
  const k = payerUid + '|' + uid, cr = g.credit = g.credit || {};
  cr[k] = Math.max(0, (cr[k] || 0) + ds);
  if (!cr[k]) delete cr[k];
  grpCfgSave_(c);
  return cr[k] || 0;
}
function grpCreditOf_(gid, payerUid, uid) { return (((grpCfg_()[gid] || {}).credit) || {})[payerUid + '|' + uid] || 0; }
/**
 * จดเงินที่ uid โอนให้บิลนี้ · ขาด = เก็บเป็นจ่ายบางส่วน · ครบ = ติ๊ก ok · เกิน = จด over รอคนจ่ายก่อนเลือก
 * info: { f, h, r, c } · คืน { full, leftS, overS, paidS (รวมที่จ่ายมาในบิลนี้) }
 */
function grpPay_(b, uid, amt, info, name) {
  info = info || {};
  const list = grpMine_(b, uid, '').filter(m => m.st !== 'ok');
  const dueS = Math.max(0, grpSum_(list) - grpPartS_(b, uid));
  if (!list.length || !dueS || amt <= 0) return { full: false, leftS: dueS, overS: 0, paidS: 0 };
  const e = { a: amt, at: stamp_() };
  ['f', 'h', 'r'].forEach(x => { if (info[x]) e[x] = info[x]; });
  if (info.c) e.c = 1;
  b.part = b.part || {};
  const pt = b.part[uid] = b.part[uid] || { s: 0, l: [] };
  if (amt < dueS) {
    pt.s += amt; pt.l.push(e);
    grpSave_(b);
    return { full: false, leftS: dueS - amt, overS: 0, paidS: pt.s };
  }
  pt.l.push(Object.assign(e, { last: 1 }));
  const paidS = pt.s + amt;
  list.forEach(m => {
    m.via = info.c ? 'credit' : 'transfer';
    if (info.f) { m.slip = info.f; m.slipHash = info.h || ''; m.slipRef = info.r || ''; }
    m.auto = !info.c;
  });
  const overS = amt - dueS;
  if (overS > 0) grpOverAdd_(b, uid, overS, name, 0);
  grpSetSt_(b, list, 'ok');   // (บันทึกบิลในนี้)
  return { full: true, leftS: 0, overS: overS, paidS: paidS };
}
/** จดเงินเกิน · มีของเดิมอยู่ = รวมกัน ไม่เขียนทับสิ่งที่เจ้าของเงินเลือกไว้แล้ว · fp = ส่วนที่มาจากการแก้บิล (ย้อนกลับเป็นจ่ายบางส่วนได้) */
function grpOverAdd_(b, uid, s, name, fp) {
  b.over = b.over || {};
  const o = b.over[uid];
  if (o && o.st === 'ask') { o.s += s; if (fp) o.fp = (o.fp || 0) + fp; return; }
  if (o && o.st === 'keep') { o.s += s; grpCreditAdd_(b.gid, b.payer.uid, uid, s); return; }
  if (o && o.st === 'refund' && o.rst === 'wait') { o.s += s; o.rs += s; return; }
  b.over[uid] = Object.assign({ s: s, name: name || '', at: stamp_(), st: 'ask' }, fp ? { fp: fp } : {});
}
/** 💸 หลังแก้บิล: คนที่จ่ายมาบางส่วนครบ/เกินยอดใหม่แล้ว → ติ๊กจ่ายแล้ว · เกิน = จด over ให้คนโอนเลือก (เดิมส่วนเกินหาย + ยังโดนทวง) */
function grpPartFix_(b) {
  if (!b || b.poolRole || !b.part) return;
  Object.keys(b.part).forEach(uid => {
    const pt = b.part[uid], list = grpMine_(b, uid, '').filter(m => m.st === 'wait'), sum = grpSum_(list);
    if (!pt || !pt.s || !list.length || pt.s < sum) return;
    const last = (pt.l || [])[(pt.l || []).length - 1] || {}, overS = pt.s - sum;
    list.forEach(m => { m.via = last.c ? 'credit' : 'transfer'; if (last.f) { m.slip = last.f; m.slipHash = last.h || ''; m.slipRef = last.r || ''; } });
    if (overS > 0) grpOverAdd_(b, uid, overS, (list[0].by || list[0]).name, overS);
    pt.s = sum; grpSetSt_(b, list, 'ok');
  });
}
/** 🐷 เงินที่โอนเกินที่เก็บไว้: หักบิลที่ยังค้างของคนจ่ายก่อนคนเดิม (เก่าสุดก่อน) · เรียกหลังบันทึกบิลแล้ว */
function grpCreditApply_(b) {
  if (!b || b.poolRole || b.status !== 'open') return [];
  const used = [];
  [...new Set(b.members.filter(m => m.st === 'wait').map(m => grpResp_(m)).filter(Boolean))].forEach(uid => {
    const cr = grpCreditOf_(b.gid, b.payer.uid, uid), due = grpDueS_(b, uid);
    if (!cr || !due) return;
    const a = Math.min(cr, due);
    grpCreditAdd_(b.gid, b.payer.uid, uid, -a);
    grpPay_(b, uid, a, { c: 1 });
    used.push({ uid: uid, a: a, full: a >= due });
  });
  return used;
}
/** 🗑 ลบบิล: เงินเกินครั้งก่อนที่หักในบิลนี้ คืนกลับเป็นเงินเก็บ */
function grpCreditBack_(b) {
  Object.keys(b.part || {}).forEach(uid => {
    const a = (b.part[uid].l || []).filter(e => e.c).reduce((t, e) => t + e.a, 0);
    if (!a) return;
    const all = b.part[uid].l.reduce((t, e) => t + e.a, 0), o = (b.over || {})[uid], out = o ? (o.st === 'ask' ? 0 : o.s) : 0;   // ส่วนที่เก็บ/ขอคืนไปแล้ว ไม่คืนซ้ำ (เดิมเงินเก็บงอก)
    if (o && o.st === 'ask' && all === a) delete b.over[uid];
    grpCreditAdd_(b.gid, b.payer.uid, uid, Math.max(0, Math.min(a, all - out)));
  });
}
/**
 * 🪙 เงินที่โอนเกิน (เจ้าของตัดสิน 8 ธ.ค. 2569: คนโอนเกินเป็นคนเลือก เพราะเป็นเงินของเขา)
 * คนโอนเกิน: refund = ขอเงินคืน (คนได้เงินต้องโอนคืน) · keep = เก็บไว้หักบิลหน้า (เปลี่ยนเป็นขอคืนได้ตลอด) · gift = ไม่ต้องคืน · got = ได้เงินคืนแล้ว
 * คนจ่ายก่อน (คนได้เงิน): sent = โอนคืนแล้ว (รอคนโอนเกินกดได้คืน)
 * o.st: ask | refund | keep | gift · o.rs = ยอดที่ต้องคืน · o.rst: wait | told | ok
 */
function grpOverSet_(b, byUid, uid, op) {
  const o = (b.over || {})[uid];
  if (!o) throw new Error('ไม่พบยอดที่โอนเกิน');
  const payer = b.payer.uid === byUid, owner = byUid === uid;
  let applied = [];
  if (op === 'sent') {
    if (!payer) throw new Error('กดได้เฉพาะ ' + b.payer.name);
    if (o.st !== 'refund' || o.rst === 'ok') throw new Error('ไม่มียอดที่ต้องคืน');
    o.rst = 'told'; o.sentAt = stamp_();
  } else if (op === 'got') {
    if (!owner) throw new Error('กดได้เฉพาะ ' + o.name + ' (คนที่ได้เงินคืน)');
    if (o.st !== 'refund') throw new Error('ไม่มียอดที่รอคืน');
    o.rst = 'ok'; o.gotAt = stamp_();
  } else {
    if (!owner) throw new Error('เลือกได้เฉพาะ ' + (o.name || 'คนที่โอนเกิน') + ' (เงินของเขา)');
    if (op === 'refund' && o.st === 'keep') {   // 🐷 → 💸 เปลี่ยนใจ: เอาเงินที่ยังไม่ได้หักออกจากเงินเก็บ
      const left = Math.min(o.s, grpCreditOf_(b.gid, b.payer.uid, uid));
      if (!left) throw new Error('เงินที่เก็บไว้หักบิลหมดแล้ว ไม่เหลือให้ขอคืน');
      grpCreditAdd_(b.gid, b.payer.uid, uid, -left);
      Object.assign(o, { st: 'refund', rs: left, rst: 'wait', doneAt: stamp_() });
    } else {
      if (o.st !== 'ask') return { already: o.st, o: o };
      if (['refund', 'keep', 'gift'].indexOf(op) < 0) throw new Error('เลือกไม่ถูกต้อง');
      o.st = op; o.doneAt = stamp_();
      if (op === 'refund') { o.rs = o.s; o.rst = 'wait'; }
    }
  }
  grpSave_(b);
  if (o.st === 'keep' && op === 'keep') {
    grpCreditAdd_(b.gid, b.payer.uid, uid, o.s);
    grpBills_(b.gid).filter(x => x.id !== b.id && x.payer.uid === b.payer.uid && grpMine_(x, uid, '').some(m => m.st === 'wait'))
      .sort((x, y) => String(x.created).localeCompare(String(y.created)))
      .forEach(x => { applied = applied.concat(grpCreditApply_(x).filter(u => u.uid === uid).map(u => Object.assign(u, { title: x.title }))); });
  }
  return { o: o, op: op, applied: applied };
}
function grpOverText_(b, uid, r) {
  const o = r.o, n = o.name || 'เพื่อน', p = b.payer.name;
  if (r.already) return '🐱 ' + n + ' เลือกไปแล้ว (' + ({ refund: 'ขอเงินคืน', keep: 'เก็บไว้หักบิลหน้า', gift: 'ไม่ต้องคืน' }[r.already] || r.already) + ')';
  if (r.op === 'sent') return '↩️ ' + p + ' โอนคืน ' + grpB_(o.rs) + ' ให้ ' + n + ' แล้ว · ' + n + ' ได้แล้วกด "ได้คืนแล้ว" ในเว็บ';
  if (r.op === 'got') return '✅ ' + n + ' ได้เงินคืน ' + grpB_(o.rs) + ' แล้ว เรื่องนี้จบ';
  if (o.st === 'gift') return '🎁 ' + n + ' บอกว่า ' + grpB_(o.s) + ' ที่โอนเกิน ไม่ต้องคืน ใจดีสุดๆ';
  if (o.st === 'refund') return '💸 ' + n + ' ขอเงินคืน ' + grpB_(o.rs) + ' · ' + p + ' โอนคืนแล้วกด "โอนคืนแล้ว" ในหน้าติดตามบิล';
  const left = grpCreditOf_(b.gid, b.payer.uid, uid);
  return '🐷 ' + n + ' เก็บ ' + grpB_(o.s) + ' ไว้หักบิลหน้าที่ ' + p + ' จ่ายก่อน' +
    (r.applied.length ? '\nหักแล้ว: ' + r.applied.map(u => u.title + ' ' + grpB_(u.a) + (u.full ? ' (ครบ)' : '')).join(', ') : '') + (left ? '\nเหลือเก็บไว้ ' + grpB_(left) + ' · เปลี่ยนเป็นขอคืนได้ในเว็บ' : '');
}
/** #30 สลิปขาด (ช่องเหรียญบนบิล): จ่ายมาแล้วเท่าไร ยังขาดเท่าไร */
function grpPartMsg_(name, payer, titles, paidS, leftS, gid) {
  const tok = gid ? grpEnsureTok_(gid) : '';
  return oaCard_({ theme: 'shop', hero: '30', alt: name + ' จ่ายมาแล้ว ' + grpB_(paidS) + ' ยังขาดอีก ' + grpB_(leftS), kicker: 'สลิปยังไม่ครบยอด',
    title: name + ' จ่ายมาแล้ว ' + grpB_(paidS) + ' ยังขาดอีก ' + grpB_(leftS), sub: 'แมวกวักนับให้แล้ว เหลืออีกนิดเดียว 🐾 โอนส่วนที่ขาดแล้วส่งสลิปมาได้เลย',
    body: [{ t: 'rows', r: [['ยอดที่ต้องจ่าย', grpB_(paidS + leftS)], ['จ่ายมาแล้ว', grpB_(paidS), 'in'], ['ยังขาดอีก', grpB_(leftS), 'out']] }, { t: 'note', x: cut_(titles.join(', '), 80) + ' → ' + payer }],
    btns: tok ? [{ label: 'ดูยอดและสแกนจ่ายที่เหลือ', action: { type: 'uri', uri: hkUrl_(tok) } }] : [] });
}
/** #30-1 โอนเพิ่มจนครบ */
function grpMoreDoneMsg_(name, payer, titles) {
  return oaCard_({ theme: 'mint', hero: '30-1', alt: name + ' โอนเพิ่มครบแล้ว', kicker: 'ครบยอดแล้ว', title: '✅ ' + name + ' โอนเพิ่มครบแล้ว',
    sub: 'สลิปหลายใบรวมกันพอดี แมวติ๊กจ่ายให้แล้ว · ' + payer + ' เช็กเงินเข้าได้เลย', body: [{ t: 'note', x: cut_(titles.join(', '), 80) + ' → ' + payer }] });
}
/** #30-2 สลิปเกิน: ปุ่มให้คนโอนเกินเลือก ขอเงินคืน / เก็บไว้หักบิลหน้า / ไม่ต้องคืน */
function grpOverFlex_(b, uid, name, overS) {
  const due = grpSum_(grpMine_(b, uid, ''));
  const pb = (label, op) => ({ label: label, action: { type: 'postback', data: 'gov|' + b.id + '|' + uid + '|' + op, displayText: label } });
  return oaCard_({ theme: 'pop', hero: '30-2', alt: name + ' โอนเกินมา ' + grpB_(overS) + ' เลือกขอคืน เก็บไว้หักบิลหน้า หรือไม่ต้องคืน', kicker: 'จ่ายครบแล้ว · โอนเกินมา',
    title: name + ' โอนเกินมา ' + grpB_(overS) + ' ใจป้ำสุดๆ 😹', sub: 'จ่ายครบแล้ว · ส่วนเกินเป็นเงินของ ' + name + ' ' + name + ' เลือกได้เลยว่าเอาไงดี',
    body: [{ t: 'rows', r: [['ยอดที่ต้องจ่าย', grpB_(due)], ['โอนมา', grpB_(due + overS)], ['เกินมา', grpB_(overS), 'in']] }, { t: 'note', x: cut_(b.title, 40) + ' → ' + cut_(b.payer.name, 20) }],
    btns: [pb('💸 ขอเงินคืน ' + grpB_(overS), 'refund'), pb('🐷 เก็บไว้หักบิลหน้า', 'keep'), pb('🎁 ไม่ต้องคืน', 'gift'), { label: 'เปิดหน้าบิล', action: { type: 'uri', uri: hkUrl_(grpEnsureTok_(b.gid), b.id) } }] });
}
/** #30-3 ดูไม่ออกว่าตรงบิลไหน (ปุ่มให้คนส่งสลิปเลือกผู้รับในเว็บ) · #30-4 ตรวจไม่ผ่าน/อ่านไม่ชัด (ปุ่มเปิดหน้าบิลให้คนจ่ายก่อน) */
function grpSlipBadMsg_(kind, title, sub, chips, btns) {
  return oaCard_({ theme: kind === 3 ? 'pop' : 'night', hero: '30-' + kind, alt: title, kicker: kind === 3 ? 'ไม่ตรงกับบิลไหน' : 'ขอให้ช่วยดูอีกที', title: title, sub: sub, body: chips && chips.length ? [{ t: 'chips', r: chips }] : [], btns: btns || [], even: kind === 3 });
}
/** #40 เงินที่โอนเกิน หลังคนโอนเกินเลือก (มือถือโอนเงินถึงกัน) */
function grpOverCard_(b, uid, r) {
  const o = r.o, n = o.name || 'เพื่อน', p = b.payer.name, tok = grpEnsureTok_(b.gid), open = label => ({ label: label, action: { type: 'uri', uri: hkUrl_(tok, b.id) } });
  if (r.already) return { type: 'text', text: grpOverText_(b, uid, r) };
  const steps = k => ({ t: 'steps', r: ['ขอคืน', 'โอนคืน', 'ได้คืน'], n: k });
  if (r.op === 'sent') return oaCard_({ theme: 'mint', hero: '40-1', alt: p + ' โอนคืนให้ ' + n + ' แล้ว', kicker: 'โอนคืนแล้ว รอยืนยัน', title: '↩️ ' + p + ' โอนคืน ' + grpB_(o.rs) + ' ให้ ' + n + ' แล้ว', sub: n + ' เช็กบัญชีแล้วกด "ได้เงินคืนแล้ว" เรื่องนี้จะจบ', body: [steps(2)], btns: [open('ได้เงินคืนแล้ว')] });
  if (r.op === 'got') return oaCard_({ theme: 'mint', hero: '40-2', alt: n + ' ได้เงินคืนแล้ว', kicker: 'ได้เงินคืนแล้ว ✓', title: '✅ ' + n + ' ได้เงินคืน ' + grpB_(o.rs) + ' แล้ว', sub: 'เงินเกินของ' + cut_(b.title, 30) + 'เคลียร์เรียบร้อย ไม่มีใครติดใคร', body: [steps(3)], btns: [open('ดูบิล')] });
  if (o.st === 'gift') return oaCard_({ theme: 'peach', hero: '40-5', alt: n + ' บอกว่าไม่ต้องคืน', kicker: 'ไม่ต้องคืน ยกให้เลย', title: '🎁 ' + n + ' บอกว่า ' + grpB_(o.s) + ' ไม่ต้องคืน', sub: 'ใจดีสุดๆ ไปเลย เรื่องเงินเกินจบแล้ว', btns: [open('ดูบิล')] });
  if (o.st === 'refund') return oaCard_({ theme: 'shop', hero: '40', alt: n + ' ขอเงินคืน ' + grpB_(o.rs), kicker: 'ขอเงินส่วนเกินคืน', title: '💸 ' + n + ' ขอเงินคืน ' + grpB_(o.rs), sub: cut_(b.title, 30) + ' · ' + p + ' โอนคืนแล้วกด "โอนคืนแล้ว" ในหน้าติดตามบิล', body: [steps(1)], btns: [open('เปิด QR ของ ' + cut_(n, 12))] });
  const left = grpCreditOf_(b.gid, b.payer.uid, uid);
  if (r.applied && r.applied.length) return oaCard_({ theme: 'mint', hero: '40-4', alt: 'หักเงินฝากให้ ' + n + ' แล้ว', kicker: 'หักในบิลใหม่แล้ว', title: '🐷 หักเงินฝากให้ ' + n + ' แล้ว', sub: left ? 'ยังเหลือฝากไว้ ' + grpB_(left) : 'เงินฝากใช้หมดแล้ว',
    body: [{ t: 'rows', r: r.applied.slice(0, 5).map(u => [u.title, '−' + grpB_(u.a) + (u.full ? ' (ครบ)' : ''), 'in']) }], btns: [open('ดูบิล')] });
  return oaCard_({ theme: 'shop', hero: '40-3', alt: n + ' ฝาก ' + grpB_(o.s) + ' ไว้กับ ' + p, kicker: 'ฝากไว้หักบิลหน้า', title: '🐷 ' + n + ' ฝาก ' + grpB_(o.s) + ' ไว้กับ ' + p, sub: 'บิลหน้าที่ ' + p + ' จ่ายก่อน แมวหักให้ ' + n + ' เอง · เปลี่ยนใจเป็นขอคืนได้ตลอด',
    body: [{ t: 'big', l: 'เงินฝากของ ' + n, v: grpB_(left || o.s), tone: 'in', s: 'หักบิลหน้าให้อัตโนมัติ' }], btns: [open('เปลี่ยนเป็นขอคืน')] });
}
/* ===================== 🧾 สลิปที่ดูไม่ออกว่าโอนให้ใคร (#30-3 · เจ้าของตัดสิน 9 ธ.ค. 2569) =====================
 * ค้างหลายคนแล้วแมวอ่านชื่อผู้รับไม่ออก = เก็บสลิปไว้ 3 วัน (Script Property SLIPQ) + ปุ่ม "โอนให้ X" เปิดเว็บ (?sq=<id>&to=<ลำดับ>)
 * เว็บ: คนส่งสลิปยืนยันผู้รับ → ตรวจสลิปกับบิลของคนนั้นตามปกติ (hk_slipq_to) · คนอื่นกด = หน้า "ปุ่มนี้สำหรับ X" (ไม่ส่งอะไรในกลุ่ม) */
const SLIPQ_DAYS = 3, SLIPQ_MAX = 300, SLIPQ_TAB = 'SlipQ';   // 🗂 เก็บในแท็บของชีต (เดิม Script Property เต็มที่ ~13 ใบ = สลิปหายเงียบ · BACKEND 71)
let SLIPQ_MEMO = null;
function grpSlipQ_() {
  if (SLIPQ_MEMO) return SLIPQ_MEMO;
  const q = {}, sh = grpTab_(SLIPQ_TAB, ['id', 'data', 'at']), last = sh.getLastRow();
  if (last >= 2) sh.getRange(2, 1, last - 1, 3).getValues().forEach(r => { if (!r[0]) return; try { q[r[0]] = JSON.parse(r[1]); } catch (e) {} });
  const old = props.getProperty('SLIPQ');   // ย้ายของเดิมครั้งเดียว
  if (old) { try { Object.assign(q, JSON.parse(old) || {}); } catch (e) {} }
  const cut = Date.now() - SLIPQ_DAYS * 864e5;
  Object.keys(q).forEach(k => { if (!(q[k] && q[k].at > cut)) delete q[k]; });
  if (old) { grpSlipQSave_(q); props.deleteProperty('SLIPQ'); }
  return (SLIPQ_MEMO = q);
}
function grpSlipQSave_(q) {
  const ks = Object.keys(q).sort((x, y) => q[y].at - q[x].at);
  ks.slice(SLIPQ_MAX).forEach(k => delete q[k]);
  const sh = grpTab_(SLIPQ_TAB, ['id', 'data', 'at']), last = sh.getLastRow(), rows = Object.keys(q).map(k => [k, JSON.stringify(q[k]), String(q[k].at || '')]);
  if (last >= 2) sh.getRange(2, 1, last - 1, 3).clearContent();
  if (rows.length) sh.getRange(2, 1, rows.length, 3).setNumberFormat('@').setValues(rows);
  SLIPQ_MEMO = q;
}
/** ส่วนของผลอ่านสลิปที่ต้องใช้ตรวจทีหลัง */
function grpSlipLite_(o) { const r = {}; ['kind', 'amount', 'date', 'ref', 'bank', 'payee', 'payer'].forEach(k => { if (o[k] != null) r[k] = String(o[k]).slice(0, 80); }); return r; }

/** 🧾 ใบเสร็จที่ส่งในกลุ่ม → การ์ด "หารบิลนี้" (เฉพาะคนส่งรูป) เปิดหน้าสร้างบิลที่กรอกให้แล้ว (BACKEND 87 · เจ้าของสั่ง 21 ธ.ค. 2569)
 *  อ่านเฉพาะเมื่อพิมพ์ หาร ภายใน 3 นาทีหลังส่งรูป หรือตอบกลับรูปด้วย หาร (mid) · เพดาน RC_GRP_DAY รูป/กลุ่ม/วัน + โควตา AI รายคน · คืน 'ok' | 'no' | 'cap' | 'gone' · ตอบด้วย reply (ไม่กินโควตา) */
const RC_GRP_DAY = 20;
function grpRcptImage_(ev, gid, uid, src, bytes, mid) {
  const own = uid === props.getProperty('LINE_USER_ID');
  if (adminOff_(uid)) return 'cap';   // ถูกระงับ = หารบิลได้ แต่ใช้ AI ไม่ได้
  if (!bytes) {
    const res = UrlFetchApp.fetch('https://api-data.line.me/v2/bot/message/' + (mid || ev.message.id) + '/content', { headers: { Authorization: 'Bearer ' + props.getProperty('LINE_TOKEN') }, muteHttpExceptions: true });
    if (res.getResponseCode() !== 200 || !/^image\//.test(String((res.getHeaders() || {})['Content-Type'] || (res.getHeaders() || {})['content-type'] || 'image/'))) return 'gone';   // ไม่ใช่รูป/หมดอายุ = ยังไม่นับโควตา
    if (!aiOk_(uid)) { grpAiAsk_(ev, gid, uid, src, 'r', String(mid || ev.message.id)); return 'ok'; }
    const cache = CacheService.getScriptCache(), gk = 'rcg:' + gid.slice(-16) + todayStr_(), n = Number(cache.get(gk) || 0);
    if (n >= RC_GRP_DAY) return 'cap';
    if (!own) { try { aiReserveOk_(); } catch (e) { return 'cap'; } if (!aiTake_('hkr:' + uid.slice(-16) + todayStr_(), adminAiDay_(uid) || 0)) return 'cap'; }
    cache.put(gk, String(n + 1), 21600);
    bytes = res.getBlob().getBytes();
    const o0 = hkSlipRead_(bytes);
    if (!o0 || !/^(receipt|tax_invoice)$/.test(o0.kind) || !(Number(o0.amount) > 0)) return 'no';
  }
  let o = null;
  try { o = aiRead_(Utilities.newBlob(bytes, 'image/jpeg', 'receipt.jpg'), { cats: [], multi: 3 }); } catch (e) { console.warn('rc AI: ' + e); }
  if (!o || !(Number(o.amount) > 0)) return 'no';
  const fid = hkFolder_('ใบเสร็จ').createFile(Utilities.newBlob(bytes, 'image/jpeg', todayStr_() + '_ใบเสร็จกลุ่ม_' + uid.slice(-6) + '.jpg')).getId();
  const r = hkRcptOut_(o, fid), id = 'rc' + Utilities.getUuid().replace(/-/g, '').slice(0, 12), name = grpName_(src, uid);
  grpLocked_(null, () => { const q = grpSlipQ_(); q[id] = { k: 'rc', uid: uid, name: name, gid: gid, at: Date.now(), r: r }; grpSlipQSave_(q); });
  const n = (r.items || []).length;
  grpReplyMsgs_(ev.replyToken, [oaCard_({ theme: 'pop', hero: '9', alt: 'เจอใบเสร็จ ' + grpB_(Math.round(r.amount * 100)),
    kicker: '🧾 เจอใบเสร็จ', title: (r.vendor || 'ใบเสร็จ') + ' · ' + grpB_(Math.round(r.amount * 100)),
    sub: (n ? 'อ่านได้ ' + n + ' รายการ · ' : '') + name + ' จ่ายไปก่อนใช่ไหม แตะ "หารบิลนี้" แมวกรอกให้แล้ว เช็กแล้วส่งได้เลย (ปุ่มนี้สำหรับ ' + name + ')',
    btns: [{ label: 'หารบิลนี้', action: { type: 'uri', uri: hkUrl_(grpEnsureTok_(gid) || '', '', 'rc=' + id) } }] })]);
  return 'ok';
}
/** เปิดใบเสร็จจากการ์ดในกลุ่ม (เฉพาะคนส่งรูป) → ผลอ่านแบบ hk_read + ผูกรูปให้คนนี้ใช้ได้ 6 ชม. */
function hkRcq_(me, p) {
  const q = grpSlipQ_()[String(p.id || '')];
  if (!q || q.k !== 'rc') throw new Error('ใบเสร็จนี้หมดเวลาแล้ว (เก็บไว้ 3 วัน) ส่งรูปใหม่ในกลุ่ม หรือสร้างบิลแล้วแนบรูปได้เลย');
  if (q.uid !== me.uid) return { notyou: true, who: q.name || 'คนส่งรูป' };
  if (q.r && q.r.rcpt) CacheService.getScriptCache().put('hkrc:' + q.r.rcpt, me.uid, 21600);
  return { r: q.r, gid: q.gid };
}
/** พิมพ์ หาร กับรูปใบเสร็จ mid แล้วตอบผลทุกกรณี (q = ตอบกลับข้อความนั้นด้วย หาร) */
function grpRcptDo_(ev, gid, uid, src, mid, q) {
  let r = ''; try { r = grpRcptImage_(ev, gid, uid, src, null, mid); } catch (e) { console.warn('rc: ' + e); }
  if (r === 'ok') return;
  if (q && r === 'gone') return grpReplyMsgs_(ev.replyToken, hkSummonFlex_(gid));   // ตอบกลับข้อความที่ไม่ใช่รูป = เรียกการ์ดปกติ
  const why = r === 'cap' ? 'วันนี้แมวอ่านใบเสร็จครบโควตาแล้ว' : r === 'gone' ? 'แมวเปิดรูปนี้ไม่ได้แล้ว (รูปเก่าเกินไป)' : 'แมวอ่านรูปนี้เป็นใบเสร็จไม่ได้';
  return grpReplyMsgs_(ev.replyToken, [grpText_('🧾 ' + why + ' · กดสร้างบิลแล้วแนบรูป/ใส่ยอดเองได้เลย')].concat(hkSummonFlex_(gid)));
}
/** 🤝 ยังไม่เคยอนุญาตให้ AI อ่าน = ถามด้วยข้อความตอบกลับ (ไม่กินโควตา) · k: 'r' ใบเสร็จ (สั่งเอง ถามทุกครั้ง) · 's' สลิป (ถามไม่เกิน 7 วันครั้ง · เคยไม่อนุญาต = เงียบ) · รูปยังไม่ถูกส่งไปไหน */
function grpAiAsk_(ev, gid, uid, src, k, mid) {
  const v = String(hkUser_(uid).ai || ''), name = grpName_(src, uid);
  if (k === 's') {
    if (v.charAt(0) === '0' || (v.charAt(0) === 'q' && daysBetween_(v.slice(2, 12), todayStr_()) < 7)) return;
    grpLocked_(null, () => hkUserSave_(uid, Object.assign({ ai: 'q:' + todayStr_() }, hkUser_(uid).name ? {} : { name: name })));
  }
  const pb = (x, label) => ({ label: label, action: { type: 'postback', data: ['gai', x, mid, uid].join('|'), displayText: label } });
  grpReplyMsgs_(ev.replyToken, [oaCard_({ theme: 'pop', hero: '9', alt: 'ให้ AI อ่านรูปของ ' + name + ' ไหม', kicker: '🤝 ขออนุญาตก่อน',
    title: k === 'r' ? 'ให้ AI อ่านใบเสร็จนี้ไหม' : 'ให้ AI ตรวจสลิปของคุณไหม',
    sub: (k === 's' ? 'ถ้ารูปเมื่อกี้เป็นสลิป แมวติ๊กจ่ายให้ได้ · ' : '') + 'รูปจะถูกส่งไปที่ Google Gemini เพื่ออ่านยอด วันที่ และชื่อ ถามครั้งเดียว เปลี่ยนใจได้ในเว็บแมวกวัก (ปุ่มนี้สำหรับ ' + name + ')',
    btns: [pb(k, 'อนุญาตและอ่านเลย'), k === 'r' ? { label: 'ใส่ยอดเอง', action: { type: 'uri', uri: hkUrl_(grpEnsureTok_(gid) || '', '', 'v=new') } } : pb('n', 'ไม่ใช้ AI')] })]);
}
/** ปุ่มจากการ์ดขออนุญาต (เฉพาะเจ้าของรูป) */
function grpAiBtn_(ev, gid, uid, src) {
  const q = String(ev.postback.data).split('|');
  if (q[3] !== uid) return;
  const name = grpName_(src, uid);
  grpLocked_(null, () => hkUserSave_(uid, Object.assign({ ai: (q[1] === 'n' ? '0:' : '1:') + todayStr_() }, hkUser_(uid).name ? {} : { name: name })));
  if (q[1] === 'n') return grpReplyMsgs_(ev.replyToken, [grpText_('รับทราบ แมวจะไม่ส่งรูปของ ' + name + ' ให้ AI · โอนแล้วกดแจ้งจ่ายในหน้าบิลได้เหมือนเดิม')]);
  if (q[1] === 'r') return grpRcptDo_(ev, gid, uid, src, q[2], false);
  const r = grpSlipImage_({ replyToken: ev.replyToken, message: { id: q[2] } }, gid, uid, src);
  if (r) grpReplyMsgs_(ev.replyToken, [grpText_('✓ เปิดให้แล้ว · ' + ({ none: name + ' ไม่มียอดค้างแล้ว', gone: 'แมวเปิดรูปเดิมไม่ได้แล้ว ส่งสลิปอีกครั้งได้เลย', rc: 'รูปนี้เป็นใบเสร็จ พิมพ์ หาร เพื่อหารบิลนี้', no: 'รูปนี้ไม่ใช่สลิป ครั้งหน้าส่งสลิปมาแมวตรวจให้เลย' })[r])]);
}
/** รูปที่ส่งในกลุ่ม: ถ้าคนส่งยังค้างอยู่ และเป็นสลิปที่ยอดตรง = ติ๊กจ่ายให้เอง (รูปอื่นไม่เก็บ) */
function grpSlipImage_(ev, gid, uid, src) {
  if (adminOff_(uid)) return;   // ถูกระงับ = ไม่ใช้ AI ให้ (คนจ่ายก่อนกดยืนยันเองได้)
  const due = grpBills_(gid).map(b => ({ b: b, list: grpMine_(b, uid, '').filter(m => m.st !== 'ok') })).filter(x => x.list.length);
  if (!due.length) { try { CacheService.getScriptCache().put('rcimg:' + gid.slice(-16) + uid.slice(-16), String(ev.message.id), 180); } catch (e) {} return 'none'; }   // ไม่ได้ค้างใคร = ไม่อ่าน · จำรูปล่าสุดไว้ 3 นาที เผื่อพิมพ์ "หาร" (ใบเสร็จ)
  if (!aiOk_(uid)) { try { CacheService.getScriptCache().put('rcimg:' + gid.slice(-16) + uid.slice(-16), String(ev.message.id), 180); } catch (e) {} return void grpAiAsk_(ev, gid, uid, src, 's', String(ev.message.id)); }
  const res = UrlFetchApp.fetch('https://api-data.line.me/v2/bot/message/' + ev.message.id + '/content', { headers: { Authorization: 'Bearer ' + props.getProperty('LINE_TOKEN') }, muteHttpExceptions: true });
  if (res.getResponseCode() !== 200) return 'gone';
  const bytes = res.getBlob().getBytes();
  const hash = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, bytes).map(x => ((x + 256) % 256).toString(16).padStart(2, '0')).join('').slice(0, 32);
  const o = hkSlipRead_(bytes);
  if (o && /^(receipt|tax_invoice)$/.test(o.kind)) { try { CacheService.getScriptCache().put('rcimg:' + gid.slice(-16) + uid.slice(-16), String(ev.message.id), 180); } catch (e) {} return 'rc'; }   // 🧾 ใบเสร็จ = เงียบ รอพิมพ์ หาร (เจ้าของสั่ง: ต้องมีคีย์เวิร์ด)
  if (!o || o.kind !== 'slip') return 'no';   // ไม่ใช่สลิป = เงียบ
  const amt = Math.round(Number(o.amount || 0) * 100);
  const name = grpName_(src, uid);
  const openBtn = b => [{ label: 'เปิดหน้าบิล', action: { type: 'uri', uri: hkUrl_(grpEnsureTok_(b.gid), b.id) } }];
  if (!amt) return grpReplyMsgs_(ev.replyToken, [grpSlipBadMsg_(4, 'สลิปนี้แมวอ่านยอดเงินไม่ออก 🕵️', 'ถ้า ' + name + ' จ่ายแล้วจริง ให้ ' + due[0].b.payer.name + ' กดยืนยันในหน้าบิลได้เลย', ['ยอดเงิน ?'], openBtn(due[0].b))]);
  // 💸 เลือกคนจ่ายก่อนตามชื่อผู้รับในสลิป (ค้างหลายคน) → ยอดตรงบิลไหนพอดีก่อน · ไม่พอดี = ไล่ใส่บิลเก่าสุดก่อน · ขาด = จ่ายบางส่วน · เกิน = ถามคนจ่ายก่อน
  const byPayer = {};
  due.forEach(x => { const k = x.b.payer.uid; (byPayer[k] = byPayer[k] || []).push(x.b); });
  const payers = Object.keys(byPayer);
  const pk = payers.length === 1 ? payers[0] : payers.filter(k => hkNameHit_(hkPayeeOf_(byPayer[k][0]).names, o.payee))[0];
  if (!pk) return grpLocked_(ev.replyToken, () => {   // 🧾 ดูไม่ออกว่าโอนให้ใคร = เก็บไว้ให้คนส่งเลือกในเว็บ
    const fid = hkFolder_('สลิป').createFile(Utilities.newBlob(bytes, 'image/jpeg', todayStr_() + '_สลิป_' + name + '.jpg')).getId();
    const id = Utilities.getUuid().replace(/-/g, '').slice(0, 12), ps = payers.slice(0, 4).map(k => ({ u: k, n: byPayer[k][0].payer.name }));
    const q = grpSlipQ_(); q[id] = { g: gid, u: uid, n: name, a: amt, h: hash, f: fid, o: grpSlipLite_(o), p: ps, at: Date.now() }; grpSlipQSave_(q);
    const tok = grpEnsureTok_(gid);
    grpReplyMsgs_(ev.replyToken, [grpSlipBadMsg_(3, 'สลิป ' + grpB_(amt) + ' นี้ไม่ตรงกับบิลไหนของ ' + name + ' 🤔', 'ดูไม่ออกว่าโอนให้ใคร · ' + name + ' แตะชื่อคนที่โอนให้ได้เลย (ปุ่มนี้ใช้ได้เฉพาะ ' + name + ')', [],
      ps.map((x, i) => ({ label: cut_('โอนให้ ' + x.n, 20), action: { type: 'uri', uri: hkUrl_(tok, '', 'sq=' + id + '&to=' + i) } })))]);
  });
  grpLocked_(ev.replyToken, () => { const r = grpSlipRun_(gid, uid, name, amt, hash, o, pk, null, bytes); if (r.msgs.length) grpReplyMsgs_(ev.replyToken, r.msgs.slice(0, 5)); });
}
/** ตรวจสลิปกับบิลที่ uid ค้าง pk (คนจ่ายก่อน) แล้วติ๊ก/แจ้งจ่าย · ต้องถือล็อกอยู่ · คืน { msgs, res: paid|told|part|over|bad|none, why } */
function grpSlipRun_(gid, uid, name, amt, hash, o, pk, fid, bytes, fromQ) {
  const bills = grpBills_(gid).filter(b => b.payer.uid === pk).map(b => ({ b: b, dueS: grpDueS_(b, uid) + grpSum_(grpMine_(b, uid, '').filter(m => m.st === 'told')) }))
    .filter(x => x.dueS > 0).sort((x, y) => String(x.b.created).localeCompare(String(y.b.created)));
  if (!bills.length) return { msgs: [], res: 'none', why: 'ไม่มีบิลที่ยังค้างคนนี้แล้ว' };
  const exact = bills.find(x => x.dueS === amt);
  const plan = [];
  if (exact) plan.push({ id: exact.b.id, a: amt });
  else { let rem = amt; bills.forEach((x, i) => { if (rem <= 0) return; const a = i === bills.length - 1 ? rem : Math.min(rem, x.dueS); plan.push({ id: x.b.id, a: a }); rem -= a; }); }
  const b0 = bills[0].b;
  const v = hkSlipVerdict_(o, null, b0.date, hash, hkPayeeOf_(b0), hkSenderOf_(uid, name, b0.payer.uid, b0), { bid: b0.id, uid: uid });
  if (!v.ok && fromQ) {   // คนส่งเลือกผู้รับเองแล้วแต่ตรวจไม่ผ่าน = แจ้งจ่ายพร้อมสลิป (told) ให้คนจ่ายก่อนตรวจเอง · ไม่ติ๊กให้
    const told = [];
    plan.forEach(x => {
      const b = grpBill_(x.id), rows = grpMine_(b, uid, '').filter(m => m.st === 'wait');
      if (!rows.length) return;
      rows.forEach(m => { m.via = 'transfer'; m.slipTime = hkSlipTime_(o); m.slip = fid; m.slipHash = hash; m.slipRef = String(o.ref || '').replace(/\s/g, ''); m.slipAmt = amt; m.slipWant = x.a; m.slipWhy = v.why; if (v.from) m.slipFrom = v.from; if (v.to) m.slipTo = v.to; if (v.o2) m.slipO = v.o2; });
      grpSetSt_(b, rows, 'told'); told.push(b.title);
    });
    return { res: told.length ? 'told' : 'none', why: v.why, msgs: told.length ? [grpPaidMsg_('🧾 ' + name + ' แจ้งจ่ายแล้ว', told.map(t => t + ' → ' + b0.payer.name).join('\n') + '\nแมวตรวจสลิปไม่ผ่าน (' + v.why + ') · ' + b0.payer.name + ' เช็กเงินเข้าแล้วกดยืนยัน', false, plan.length === 1 ? { bid: plan[0].id, who: uid } : null)] : [] };
  }
  if (!v.ok) return { res: 'bad', why: v.why, msgs: [grpSlipBadMsg_(4, 'สลิปนี้แมวขอให้ ' + b0.payer.name + ' ช่วยดูอีกที 🕵️', v.why + ' · ถ้าจ่ายแล้วจริง ' + b0.payer.name + ' กดยืนยันในหน้าบิลได้เลย', v.checks || [], [{ label: 'เปิดหน้าบิล', action: { type: 'uri', uri: hkUrl_(grpEnsureTok_(b0.gid), b0.id) } }])] };
  fid = fid || hkFolder_('สลิป').createFile(Utilities.newBlob(bytes, 'image/jpeg', todayStr_() + '_สลิป_' + name + '.jpg')).getId();
  if (hkManual_(b0.payer.uid)) {   // ✋ คนจ่ายก่อนยืนยันเองทุกใบ: แจ้งจ่ายให้ (told) + ป้าย "แมวดูสลิปแล้ว" ในหน้าติดตาม · ไม่ติ๊ก/ไม่จดจ่ายบางส่วน
    const told = [];
    plan.forEach(x => {
      const b = grpBill_(x.id), rows = grpMine_(b, uid, '').filter(m => m.st === 'wait');
      if (!rows.length) return;
      rows.forEach(m => { m.via = 'transfer'; m.slipTime = hkSlipTime_(o); m.slip = fid; m.slipHash = hash; m.slipRef = v.ref || ''; m.auto = true; m.slipAmt = amt; m.slipWant = x.a; });
      grpSetSt_(b, rows, 'told'); told.push(b.title);
    });
    return { res: 'told', msgs: told.length ? [grpPaidMsg_('🧾 ' + name + ' แจ้งจ่ายแล้ว', told.map(t => t + ' → ' + b0.payer.name).join('\n') + '\nรอ ' + b0.payer.name + ' เช็กเงินเข้าแล้วกดยืนยัน', false, plan.length === 1 ? { bid: plan[0].id, who: uid } : null)] : [] };
  }
  const done = [], part = [], msgs = [], more = [];
  let over = null;
  plan.forEach(x => {
    const b = grpBill_(x.id);
    const had = grpPartS_(b, uid) > 0;
    const r = grpPay_(b, uid, x.a, { f: fid, h: hash, r: v.ref }, name);
    if (r.full && had) more.push(b.title); else if (r.full) done.push(b.title); else if (r.paidS) part.push({ t: b.title, paidS: r.paidS, leftS: r.leftS });
    if (r.overS) over = { b: b, s: r.overS };
  });
  const payer = b0.payer.name;
  if (done.length) msgs.push(grpPaidMsg_('✅ ' + name + ' จ่ายแล้ว · แมวกวักตรวจสลิปแล้ว', done.map(t => t + ' → ' + payer).join('\n') + '\n' + payer + ' เช็กเงินเข้าได้ ถ้าไม่เข้า กดยกเลิกในหน้าติดตาม'));
  if (more.length) msgs.push(grpMoreDoneMsg_(name, payer, more));
  if (part.length) msgs.push(grpPartMsg_(name, payer, part.map(p => p.t), part.reduce((t, p) => t + p.paidS, 0), part.reduce((t, p) => t + p.leftS, 0), gid));
  if (over) msgs.push(grpOverFlex_(over.b, uid, name, over.s));
  return { msgs: msgs, res: over ? 'over' : part.length ? 'part' : 'paid', leftS: part.reduce((t, p) => t + p.leftS, 0), overS: over ? over.s : 0 };
}
/** เว็บเปิดจากปุ่ม "โอนให้ X": ใครกด สลิปยังอยู่ไหม */
function hkSlipQView_(me, grp, body) {
  const e = grpSlipQ_()[String(body.sq || '')];
  if (!e || (grp && grp.gid !== e.g)) return { st: 'gone' };
  const out = { who: e.n, amt: e.a, payers: e.p.map(x => x.n) };
  if (me.uid !== e.u) return Object.assign(out, { st: 'notyou' });
  if (e.done) return Object.assign(out, { st: 'done', to: e.done.to, res: e.done.res });
  let thumb = '';
  try { const bl = DriveApp.getFileById(e.f).getBlob(); if (bl.getBytes().length < 1.5e6) thumb = Utilities.base64Encode(bl.getBytes()); } catch (er) {}
  return Object.assign(out, { st: 'mine', thumb: thumb });
}
/** คนส่งสลิปยืนยันว่าโอนให้ใคร → ตรวจสลิปกับบิลของคนนั้น · ในแชท = เว็บส่งการ์ดเอง · นอกแชท = push เข้ากลุ่ม */
function hkSlipQTo_(me, grp, body) {
  const q = grpSlipQ_(), id = String(body.sq || ''), e = q[id];
  if (!e || (grp && grp.gid !== e.g)) throw new Error('สลิปนี้หมดเวลาแล้ว ส่งรูปสลิปใหม่ในกลุ่มได้เลย');
  if (me.uid !== e.u) throw new Error('ปุ่มนี้สำหรับ ' + e.n);
  if (e.done) return { res: e.done.res, to: e.done.to, again: true };
  const i = Number(body.to), p = e.p[i];
  if (!p) throw new Error('เลือกคนที่โอนให้ก่อน');
  const r = grpSlipRun_(e.g, e.u, e.n, e.a, e.h, e.o, p.u, e.f, null, true);
  e.done = { to: i, res: r.res, at: Date.now() }; q[id] = e; grpSlipQSave_(q);
  const msgs = r.msgs.slice(0, 5).map(oaUriOnly_);
  if (msgs.length && !body.inChat) { try { grpPush_(e.g, msgs, 'slip'); } catch (er) { console.warn('slipq push: ' + er); } }
  return { res: r.res, why: r.why || '', to: i, payer: p.n, leftS: r.leftS || 0, overS: r.overS || 0, msgs: body.inChat ? msgs : [] };
}

/* ===================== 🎊 สรุปปีของกลุ่ม (ส่งเองคืนวันที่ 31 ธ.ค.) ===================== */
function grpYearSum_(gid, y, rows) {
  const all = (rows || grpRows_()).concat(rows && rows.some(b => b._arc) ? [] : grpArcRows_());
  const bills = all.filter(b => b.gid === gid && !b.kind && b.status !== 'void' && b.poolRole !== 'in' && b.poolRole !== 'topup' && String(b.date).slice(0, 4) === String(y));
  const cats = {}, months = {}, payers = {};
  let totalS = 0, big = null;
  bills.forEach(b => {
    totalS += b.totalS || 0;
    (b.parts || [{ cat: b.cat, totalS: b.totalS }]).forEach(pt => { const k = pt.cat || ''; cats[k] = (cats[k] || 0) + (pt.totalS || 0); });
    const mo = Number(String(b.date).slice(5, 7)); months[mo] = (months[mo] || 0) + 1;
    if (b.payer && b.payer.name) payers[b.payer.name] = (payers[b.payer.name] || 0) + 1;
    if (!big || b.totalS > big.totalS) big = b;
  });
  const hall = grpHall_(gid, all.filter(b => String(b.date).slice(0, 4) === String(y)));
  const top = (o, n) => Object.keys(o).sort((a, c) => o[c] - o[a]).slice(0, n);
  return { y: y, n: bills.length, totalS: totalS, cats: top(cats, 3).map(k => ({ name: HK_CAT_NAME[k] || '🧾 อื่นๆ', s: cats[k] })),
    month: top(months, 1)[0], monthN: months[top(months, 1)[0]] || 0, big: big ? { title: big.title, s: big.totalS } : null,
    spender: top(payers, 1)[0] ? { name: top(payers, 1)[0], n: payers[top(payers, 1)[0]] } : null,
    gold: hall.filter(p => p.first > 0)[0] || null, sleepy: grpSleepy_(hall) };
}
function grpYearFlex_(gid, y, gname, showHall) {   // #36 ตั๋วหนังรอบพิเศษ: ภาพหัวใหม่
  const m = grpYearFlex0_(gid, y, gname, showHall);
  if (m && m.contents && m.contents.type === 'bubble') m.contents.hero = oa2Hero_('36');
  return m;
}
function grpYearFlex0_(gid, y, gname, showHall) {
  const S = grpYearSum_(gid, y), tok = grpEnsureTok_(gid) || '';
  const line = (k, v) => ({ type: 'box', layout: 'horizontal', contents: [{ type: 'text', text: k, size: 'xs', color: HK_MUTE, flex: 4, wrap: true }, { type: 'text', text: v, size: 'xs', color: HK_INK, weight: 'bold', align: 'end', flex: 6, wrap: true }] });
  if (!S.n) return grpText_('ปี ' + (y + 543) + ' กลุ่มนี้ยังไม่มีบิลเลยครับ');
  const rows = [line('หารกันไป', S.n + ' บิล'), line('ยอดรวมทั้งปี', grpB_(S.totalS))];
  S.cats.forEach((c, i) => rows.push(line(i ? '' : 'ใช้กับอะไรมากสุด', c.name + ' ' + grpB_(c.s))));
  if (S.month) rows.push(line('เดือนที่หารบ่อยสุด', TH_MON[S.month - 1] + ' (' + S.monthN + ' บิล)'));
  if (S.big) rows.push(line('บิลใหญ่สุด', cut_(S.big.title, 24) + ' ' + grpB_(S.big.s)));
  if (S.spender) rows.push(line('💳 สายเปย์ (ออกก่อนบ่อยสุด)', S.spender.name + ' ' + S.spender.n + ' ครั้ง'));
  const awards = [];
  if (showHall && S.gold) awards.push({ type: 'box', layout: 'horizontal', spacing: 'md', alignItems: 'center', paddingAll: '8px', cornerRadius: '10px', backgroundColor: '#fff6e2', contents: [
    { type: 'image', url: HK_WEB + 'jod-gold.png?v=261', size: '48px', aspectRatio: '1:1', flex: 0 },
    { type: 'box', layout: 'vertical', contents: [{ type: 'text', text: '🥇 แมวทองคำแห่งปี', size: 'xs', weight: 'bold', color: '#8a6a2a' }, { type: 'text', text: S.gold.name + ' · ที่ 1 ' + S.gold.first + ' ครั้ง' + (S.gold.badge ? ' · ' + S.gold.badge : ''), size: 'xxs', color: HK_INK, wrap: true }] }] });
  if (showHall && S.sleepy) awards.push({ type: 'box', layout: 'horizontal', spacing: 'md', alignItems: 'center', paddingAll: '8px', cornerRadius: '10px', backgroundColor: '#eaf2fb', contents: [
    { type: 'image', url: HK_WEB + 'jod-sleep.png?v=261', size: '48px', aspectRatio: '1:1', flex: 0 },
    { type: 'box', layout: 'vertical', contents: [{ type: 'text', text: '😴 แมวหลับแห่งปี', size: 'xs', weight: 'bold', color: '#2b4f7a' }, { type: 'text', text: S.sleepy.name + ' · จ่ายเฉลี่ย ' + grpDur_(S.sleepy.avg), size: 'xxs', color: '#2b4f7a', wrap: true }] }] });
  return { type: 'flex', altText: '🎊 สรุปปี ' + (y + 543) + ' ของ ' + (gname || 'กลุ่ม') + ': หารกัน ' + S.n + ' บิล',
    contents: { type: 'bubble', size: 'kilo',
      header: { type: 'box', layout: 'horizontal', spacing: 'md', alignItems: 'center', paddingAll: '12px', background: { type: 'linearGradient', angle: '135deg', startColor: '#f3c25c', endColor: '#e0a63a' }, contents: [
        hkMascot_('52px', 'cheer'), { type: 'box', layout: 'vertical', contents: [
          { type: 'text', text: '🎊 สรุปปี ' + (y + 543), weight: 'bold', size: 'lg', color: HK_INK },
          { type: 'text', text: (gname || 'กลุ่มนี้') + ' กับแมวกวัก', size: 'xxs', color: '#5a4410', wrap: true }] }] },
      body: { type: 'box', layout: 'vertical', spacing: 'sm', backgroundColor: '#fffaf0', contents: rows.concat(awards.length ? [{ type: 'separator', margin: 'md', color: '#f1e6c9' }, { type: 'box', layout: 'vertical', spacing: 'sm', margin: 'md', contents: awards }] : []) },
      footer: { type: 'box', layout: 'vertical', backgroundColor: '#fffaf0', contents: [
        { type: 'button', style: 'primary', color: HK_INK, height: 'sm', action: { type: 'uri', label: 'ดูสรุปกลุ่ม', uri: hkUrl_(tok) } }] } } };
}
/** คืนวันที่ 31 ธ.ค. ตั้งแต่ 18:00 ส่งสรุปปีเข้าทุกกลุ่มที่มีอย่างน้อย 3 บิลในปีนั้น (ปีละครั้ง) */
function grpYearly_() {
  const now = new Date(), md = Utilities.formatDate(now, TZ, 'MM-dd'), y = Number(Utilities.formatDate(now, TZ, 'yyyy'));
  if (md !== '12-31' || Number(Utilities.formatDate(now, TZ, 'H')) < 18 || props.getProperty('GRP_YEAR_SENT') === String(y)) return;
  props.setProperty('GRP_YEAR_SENT', String(y));
  const cfg = grpCfg_(), rows = grpRows_();
  Object.keys(cfg).forEach(gid => {
    const g = cfg[gid];
    if (!g.on || g.year === false || !pushFunOk_()) return;   // 📨 โควตาใกล้เต็ม = งดสรุปปี
    try {
      if (grpYearSum_(gid, y, rows).n < 3) return;
      grpPush_(gid, [grpYearFlex_(gid, y, g.name || '', g.hall === true)], 'year');
    } catch (e) { console.warn('grpYearly ' + gid + ': ' + e); }
  });
  LINE_SENDER = null;
}

/* ===================== ทวงอัตโนมัติ 09:00 (ระดับตามวันที่ค้าง) ===================== */
/* 📣 ทวงอัตโนมัติแบบประหยัดโควตา: 09:00 ทำรายการกลุ่มที่ต้องทวงไว้ → มีคนพิมพ์ในกลุ่มวันนั้น = ตอบกลับ (ฟรี)
 * ค้างนาน (ระดับ 3) ส่งทันที · 18:00 กลุ่มที่ยังเงียบอยู่ = push ตามเดิม (ทวงไม่หาย แค่ช้าลงในกลุ่มที่เงียบ) */
/* ===================== 📨 ส่งเข้ากลุ่มแบบประหยัดโควตา (เจ้าของสั่ง 10 ธ.ค. 2569) =====================
 * push เข้ากลุ่มนับตามจำนวนคน (กลุ่ม 20 คน = 20 ข้อความ) → grpPush_ ส่งเองเฉพาะกลุ่มเล็ก (≤ GRP_BIG คน ค่าเริ่ม 8)
 * และไม่เกิน GRP_PUSH_DAY ครั้ง/กลุ่ม/วัน (ค่าเริ่ม 2) · กลุ่มใหญ่ / เกินโควตาวัน / โควตาเดือน ≥95% / เจ้าของปิดในหน้าผู้ดูแล (g.push === false)
 * = เก็บเข้าคิว GRP_PENDQ แล้วตอบกลับตอนมีคนพิมพ์ในกลุ่ม (reply ฟรี) · คิวละ ≤4 ข้อความ เก็บ 3 วัน */
function grpPushWhy_(gid) {   // '' = ส่งเองได้ · อื่น = เหตุผลที่ต้องรอตอบกลับ
  const g = grpCfg_()[gid] || {};
  if (g.push === false) return 'ปิดส่งเอง';
  if (Number(props.getProperty('QUOTA_PCT')) >= 0.95) return 'โควตาเดือนใกล้เต็ม';
  if (grpSize_(gid) > (Number(props.getProperty('GRP_BIG')) || 8)) return 'กลุ่มใหญ่';
  const c = CacheService.getScriptCache(), n = Number(c.get('gpd:' + gid.slice(-16) + todayStr_()) || 0);
  const pd = props.getProperty('GRP_PUSH_DAY');
  if (n >= (pd == null || pd === '' ? 2 : Number(pd))) return 'ครบโควตาวันนี้';
  return '';
}
function grpPush_(gid, msgs, kind) {
  msgs = [].concat(msgs).filter(Boolean).slice(0, 5);
  if (!msgs.length) return false;
  const hr = Number(Utilities.formatDate(new Date(), TZ, 'H'));
  if (grpPushWhy_(gid) || (kind === 'podium' && (hr >= 22 || hr < 8))) { grpPendAdd_(gid, msgs, kind); return false; }   // 🌙 โพเดียมตอนดึก = รอตอบกลับตอนมีคนพิมพ์
  const c = CacheService.getScriptCache(), k = 'gpd:' + gid.slice(-16) + todayStr_();
  c.put(k, String(Number(c.get(k) || 0) + 1), 86400);
  LINE_SENDER = HK_SENDER; PUSH_KIND = kind || 'group';
  try { line_('push', { to: gid, messages: msgs }); } finally { LINE_SENDER = null; }
  CacheService.getScriptCache().remove('quota');
  return true;
}
const PENDQ_TAB = 'PendQ';
function grpPendQ_() {
  const s = props.getProperty('GRP_PENDQ') || '{}';
  if (s !== 'tab') { try { return JSON.parse(s) || {}; } catch (e) { return {}; } }
  const q = {}, sh = grpTab_(PENDQ_TAB, ['gid', 'data']), last = sh.getLastRow();   // คิวใหญ่เกินช่องค่าตั้ง (9KB) = อยู่ในแท็บ
  if (last >= 2) sh.getRange(2, 1, last - 1, 2).getDisplayValues().forEach(r => { if (r[0]) try { q[r[0]] = JSON.parse(r[1]); } catch (e) {} });
  return q;
}
function grpPendSave_(q) {
  const js = JSON.stringify(q), was = props.getProperty('GRP_PENDQ') === 'tab';
  if (js.length < 8500) { props.setProperty('GRP_PENDQ', js); if (was) { const sh = grpTab_(PENDQ_TAB, ['gid', 'data']); if (sh.getLastRow() >= 2) sh.getRange(2, 1, sh.getLastRow() - 1, 2).clearContent(); } return; }
  const sh = grpTab_(PENDQ_TAB, ['gid', 'data']), last = sh.getLastRow();
  const rows = Object.keys(q).map(g => { let l = q[g]; while (l.length > 1 && JSON.stringify(l).length > 45000) l = l.slice(1); return [g, JSON.stringify(l)]; });
  if (last >= 2) sh.getRange(2, 1, last - 1, 2).clearContent();
  if (rows.length) sh.getRange(2, 1, rows.length, 2).setNumberFormat('@').setValues(rows);
  props.setProperty('GRP_PENDQ', 'tab');
}
function grpPendAdd_(gid, msgs, kind) {
  const q = grpPendQ_(), today = todayStr_();
  Object.keys(q).forEach(g => { q[g] = (q[g] || []).filter(x => daysBetween_(x.d, today) <= 3); if (!q[g].length) delete q[g]; });
  q[gid] = (q[gid] || []).filter(x => !(kind && x.k === kind && kind !== 'rec')).concat(msgs.map(m => ({ m: m, k: kind || '', d: today }))).slice(-4);   // ประเภทเดิม (ยกเว้นบิลประจำ) = เอาฉบับใหม่
  grpPendSave_(q);
}
function grpPendTake_(gid) {
  const q = grpPendQ_(); if (!q[gid]) return [];
  const out = q[gid].filter(x => daysBetween_(x.d, todayStr_()) <= 3).map(x => x.m);
  delete q[gid]; grpPendSave_(q);
  return out;
}

function grpNagQ_() { try { return JSON.parse(props.getProperty('GRP_NAGQ') || '{}'); } catch (e) { return {}; } }
function grpNagTake_(gid) {
  const q = grpNagQ_(), today = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd');
  if (q[gid] !== today) return false;
  delete q[gid]; props.setProperty('GRP_NAGQ', JSON.stringify(q));
  return true;
}
function grpNagPush_(gid) {
  if (grpPushWhy_(gid)) return false;   // 📨 กลุ่มใหญ่ / ครบโควตาวัน = รอตอบกลับ (09:00 วันถัดไปเข้าคิวใหม่เอง · ทวงฉบับสดเสมอ)
  const msgs = grpAutoNag_(gid);
  if (!msgs) return false;
  return grpPush_(gid, msgs.slice(0, 2), 'nag');
}
const GRP_NAG_H = { 'เช้า': 9, 'เที่ยง': 12, 'บ่าย': 15, 'เย็น': 18 };
/** ⏰ ทวงอัตโนมัติตามเวลาที่แต่ละกลุ่มเลือก (g.nagH ค่าเริ่ม 9 · ตั้งในเว็บ hk_gset) · ถึงเวลา = เข้าคิวรอตอบกลับ (ค้างนานระดับ 3 = push ทันที)
 *  ยังเงียบ 6 ชม. หลังเวลาทวง (ไม่เกิน 21:00) = push · GRP_NAGQ {gid: 'ymd'} · GRP_NAGDONE {gid: 'ymd'} */
function grpDaily_() {
  const now = new Date(), ymd = Utilities.formatDate(now, TZ, 'yyyy-MM-dd'), hr = Number(Utilities.formatDate(now, TZ, 'H'));
  if (hr < 9 || hr >= 22) return;
  const cfg = grpCfg_(), q = grpNagQ_(), done = (() => { try { return JSON.parse(props.getProperty('GRP_NAGDONE') || '{}') || {}; } catch (e) { return {}; } })();
  let pushed = 0, ch = false;
  Object.keys(q).forEach(gid => {   // 🌆 ยังเงียบอยู่ = push
    if (q[gid] !== ymd) { delete q[gid]; ch = true; return; }
    const H = Number((cfg[gid] || {}).nagH) || 9;
    if (hr >= Math.min(21, Math.max(18, H + 6))) { try { if (grpNagPush_(gid)) pushed++; } catch (e) { console.warn('grpNag eve ' + gid + ': ' + e); } delete q[gid]; ch = true; }
  });
  Object.keys(cfg).forEach(gid => {
    const g = cfg[gid], H = Number(g.nagH) || 9;
    if (!g.on || g.nag === false || hr < H || done[gid] === ymd) return;   // ทวงอัตโนมัติเปิดอยู่ทุกกลุ่ม เว้นแต่สั่งปิด
    done[gid] = ymd; ch = true;
    try {
      const lv = grpNagTop_(gid);
      if (!lv) return;
      if (lv >= 3 && grpNagPush_(gid)) pushed++; else q[gid] = ymd;
    } catch (e) { console.warn('grpDaily ' + gid + ': ' + e); }
  });
  if (ch) { Object.keys(done).forEach(k => { if (done[k] !== ymd) delete done[k]; }); props.setProperty('GRP_NAGDONE', JSON.stringify(done)); props.setProperty('GRP_NAGQ', JSON.stringify(q)); }
  if (pushed) CacheService.getScriptCache().remove('quota');
}
/** ระดับทวงสูงสุดของกลุ่ม (0 = ไม่มีอะไรต้องทวง) · ไม่นับสถิติภารกิจ */
function grpNagTop_(gid) {
  let top = 0;
  grpBills_(gid).filter(b => !b.poolRole).forEach(b => {
    const lv = grpNagLevel_(grpAge_(b));
    if (lv && b.members.some(m => m.st === 'wait' && !(m.defer && m.defer >= todayStr_()))) top = Math.max(top, lv);
  });
  return top;
}
