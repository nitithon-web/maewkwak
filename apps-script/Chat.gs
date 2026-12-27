/* ===================== แมวกวัก — จดเงินจากข้อความ LINE ===================== */

/* ===================== LINE: เดาประเภทข้อความ แล้วเปลี่ยนได้ในแตะเดียว ===================== */

const KIND_LABEL = { mo: '💸 รายจ่าย', mi: '💰 รายรับ' };

function srcPut_(id, text) { try { CacheService.getScriptCache().put('src:' + id, String(text).slice(0, 2000), 21600); } catch (e) {} }

/** 🔢 บังเลขที่ไม่ใช่เงิน (วันที่ เวลา เบอร์โทร เลขห้อง จำนวนชิ้น รุ่นของ) ด้วยช่องว่างยาวเท่าเดิม → ตำแหน่งยอดเงินในข้อความไม่เลื่อน */
const NOT_BAHT = '(?!\\s*(?:บาท|บ\\.|บ(?![ก-๙])|฿))';
const NUM_MASK = [
  /(?<!\d)7\s*-\s*(?:11|eleven)(?!\d)/gi,                                                         // 7-11 = ชื่อร้าน
  /\d{1,4}\s*[\/\-]\s*\d{1,2}\s*[\/\-]\s*\d{2,4}/g,                                            // 25/12/2569
  new RegExp('(?<!\\d)\\d{1,2}\\/\\d{1,2}(?!\\d)', 'g'),                                          // 25/12
  /(?<!\d)\d{1,2}\s*(?:ม\.ค\.?|ก\.พ\.?|มี\.ค\.?|เม\.ย\.?|พ\.ค\.?|มิ\.ย\.?|ก\.ค\.?|ส\.ค\.?|ก\.ย\.?|ต\.ค\.?|พ\.ย\.?|ธ\.ค\.?|(?:มกรา|กุมภา|มีนา|เมษา|พฤษภา|มิถุนา|กรกฎา|สิงหา|กันยา|ตุลา|พฤศจิกา|ธันวา)(?:คม|ยน|พันธ์)?)(?:\s*(?:25\d\d|20\d\d))?/g,   // 25 ธ.ค. 2569
  new RegExp('(?<!\\d)(?:[01]?\\d|2[0-4])[:.][0-5]\\d(?!\\d)' + NOT_BAHT, 'g'),                   // 18.00 18:30 (45.50 = เงิน)
  /(?<![\d.,])\d{1,2}\s*(?:ทุ่ม|โมง|นาฬิกา|น\.|นาที|ชั่วโมง|ชม\.?|ขวบ)/g,                          // 2 ทุ่ม
  /(?<![\d.,])\d{1,2}\s*(?:วัน|คืน|เดือน|ปี|อาทิตย์|สัปดาห์)(?!\s*(?:นี้|ก่อน|ที่|หน้า|จันทร์|อังคาร|พุธ|พฤหัส|ศุกร์|เสาร์|อาทิตย์))/g,   // 3 วัน (แต่ "ข้าว 60 วันนี้" = เงิน)
  /(?<![\d.,])\d{1,2}\s*(?:จาน|แก้ว|ขวด|ชิ้น|กล่อง|ถุง|อัน|ใบ|เล่ม|ห่อ|แพ็ค|แพค|กระป๋อง|ลูก|คู่|คน|ครั้ง|รอบ|กิโล|กก\.?)(?![ก-๙])/g,   // 2 จาน
  /(?<!\d)0\d{1,2}[\s\-]?\d{3}[\s\-]?\d{3,4}(?!\d)/g,                                             // เบอร์โทร
  /(?<![\d.,])\d{8,}(?![\d,])/g,                                                               // เลขยาว = เลขบัญชี/เลขพัสดุ
  new RegExp('(?:เลขห้อง|เลขที่|เลขโต๊ะ|(?<!ค่า|จอง|เช่า)ห้อง|ห้องที่|ชั้น|ซอย|หมู่|(?<!ค่า)(?:เบอร์|โทร)|รหัส|ข้อ|โต๊ะ|คิว|ครั้งที่|รอบที่|วันที่|สาย|อายุ|ตอนที่|ตอน|บทที่|พ\\.ศ\\.|ค\\.ศ\\.)\\s*\\d+(?![\\d,.]*\\d)' + NOT_BAHT, 'g'),
  new RegExp('(?:iphone|ไอโฟน|ipad|ios|android|galaxy|windows|ps|ver(?:sion)?|v|ep)\\.?\\s*\\d{1,2}(?![\\d,.]*\\d)' + NOT_BAHT, 'gi'),   // iphone 16 (แต่ iphone 29900 = เงิน)
  /ปี\s*(?:25|20)\d\d(?!\d)/g, /(?<!\d)5{4,}\+?(?!\d)|555\+/g,                                    // 5555 = หัวเราะ
];
function maskNum_(text) { let s = String(text); NUM_MASK.forEach(re => { s = s.replace(re, m => ' '.repeat(m.length)); }); return s; }
function hasAmount_(text) { return /\d/.test(maskNum_(text)); }
/** มีเลขแต่ดูไม่ใช่เงิน → ไม่จดเอง ถามก่อน (ปุ่ม as| เดิม) */
function askKind_(token, text) {
  const id = Utilities.getUuid().replace(/-/g, '').slice(0, 12);
  CacheService.getScriptCache().put('ask:' + id, String(text).slice(0, 2000), 21600);
  replyQR_(token, '🐱 เลขในข้อความนี้ดูไม่ใช่ยอดเงิน แมวเลยยังไม่ได้จด\nถ้าเป็นเงิน แตะปุ่มด้านล่าง หรือพิมพ์แบบ ข้าว 60', [qr_('💸 จดเป็นรายจ่าย', 'as|mo|' + id), qr_('💰 จดเป็นรายรับ', 'as|mi|' + id)]);
}

/** ปุ่ม "เปลี่ยนเป็น…" ต่อท้ายทุกครั้งที่บันทึก */
function changeItems_(from, id, src) {
  const items = [];
  ['mo', 'mi'].filter(k => k !== from).forEach(k => {
    if (!/\d/.test(src)) return;
    items.push(qr_('↔ ' + KIND_LABEL[k], 'chg|' + from + '|' + id + '|' + k, 'เปลี่ยนเป็น' + KIND_LABEL[k].replace(/^\S+\s/, '')));
  });
  items.push(qr_('🗑 ยกเลิก', 'chg|' + from + '|' + id + '|x', 'ยกเลิกรายการนี้'));
  return items;
}

/** บันทึกตามประเภทที่เลือก แล้วตอบพร้อมปุ่มเปลี่ยน · คืน false ถ้าทำไม่ได้ (เช่น ไม่มียอดเงิน) */
function saveAs_(token, kind, src, prefix) {
  const it = moneyFromChat_((kind === 'mi' ? 'รับ ' : 'จ่าย ') + String(src).replace(/^(จ่าย|รับ|รายจ่าย|รายรับ|[+-])\s*/, ''));
  if (!it) { reply_(token, 'ไม่มียอดเงินในข้อความ ลองพิมพ์ เช่น จ่าย 120 ข้าว'); return false; }
  srcPut_(it.id, src);
  const card = moneySavedFlex_(it, prefix);   // #9 ใบเสร็จพิมพ์สด
  card.quickReply = { items: changeItems_(kind === 'mi' ? 'mi' : 'mo', it.id, src).slice(0, 13) };
  line_('reply', { replyToken: token, messages: [card] });
  return true;
}

/** ข้อความเดิมของรายการ (จากแคช หรือสร้างจากข้อมูลที่บันทึกไว้) */
function srcOf_(kind, id) {
  if (kind !== 'mo' && kind !== 'mi') return { ok: false };
  const c = CacheService.getScriptCache().get('src:' + id);
  const m = moneyAll_().find(x => x.id === id);
  return m ? { ok: true, src: c || (m.note + ' ' + m.amount) } : { ok: false };
}

function removeAs_(kind, id) {
  if (kind === 'mo' || kind === 'mi') moneyDelete_(id);
}

function withLock_(lock, token, fn) {
  if (!lock.tryLock(15000)) return line_('reply', { replyToken: token, messages: [busyFlex_('ระบบกำลังยุ่ง ลองส่งอีกครั้ง')] });
  memoReset_();
  try { return fn(); } finally { lock.releaseLock(); }
}

/** ปุ่มของระบบแยกประเภท (เรียกขณะถือล็อกอยู่แล้ว) · คืน true = จัดการแล้ว */
function routePostback_(ev) {
  const p = String(ev.postback && ev.postback.data || '').split('|');
  const cache = CacheService.getScriptCache();
  if (p[0] === 'as') {
    const src = cache.get('ask:' + p[2]);
    if (!src) { reply_(ev.replyToken, 'เลือกไปแล้ว หรือข้อความนี้เก่าเกินไป ลองพิมพ์ใหม่'); return true; }
    if (saveAs_(ev.replyToken, p[1], src)) cache.remove('ask:' + p[2]);
    return true;
  }
  if (p[0] === 'chg') {
    const from = p[1], id = p[2], to = p[3];
    const s = srcOf_(from, id);
    if (!s.ok) { reply_(ev.replyToken, 'รายการนี้ถูกเปลี่ยนหรือลบไปแล้ว'); return true; }
    if (to === 'x') { removeAs_(from, id); reply_(ev.replyToken, '🗑 ยกเลิกแล้ว (ไม่ได้บันทึก)'); return true; }
    if (saveAs_(ev.replyToken, to, s.src, '↔ เปลี่ยนจาก' + KIND_LABEL[from].replace(/^\S+\s/, '') + 'แล้ว')) removeAs_(from, id);
    return true;
  }
  return false;
}

