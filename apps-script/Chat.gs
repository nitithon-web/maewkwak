/* ===================== แมวกวัก — จดเงินจากข้อความ LINE ===================== */

/* ===================== LINE: เดาประเภทข้อความ แล้วเปลี่ยนได้ในแตะเดียว ===================== */

const KIND_LABEL = { mo: '💸 รายจ่าย', mi: '💰 รายรับ' };

function srcPut_(id, text) { try { CacheService.getScriptCache().put('src:' + id, String(text).slice(0, 2000), 21600); } catch (e) {} }

/** 🔢 บังเลขที่ไม่ใช่เงิน (วันที่ เวลา เบอร์โทร เลขห้อง จำนวนชิ้น รุ่นของ) ด้วยช่องว่างยาวเท่าเดิม → ตำแหน่งยอดเงินในข้อความไม่เลื่อน */
/* RX_: เครื่องรุ่นเก่า (iOS ต่ำกว่า 16.4) ไม่รู้จัก (?<!…) ในตัวค้นหา → ข้ามกฎนั้น ไม่ให้ทั้งไฟล์พัง · ห้ามเขียน /(?<!…)/ ตรงๆ */
const RX_ = (s, f) => { try { return new RegExp(s, f); } catch (e) { return /$^/g; } };
const NOT_BAHT = '(?!\\s*(?:บาท|บ\\.|บ(?![ก-๙])|฿))';
const NUM_MASK = [
  /https?:\/\/\S+/gi, /(?:otp|รหัส\s*otp|รหัสยืนยัน)\D{0,8}\d+/gi,                                  // ลิงก์ · รหัส OTP
  /\d[\d,]*(?:\.\d+)?\s*(?:ก้าว|%|เปอร์เซ็น(?:ต์)?|กม\.?|กิโลเมตร|km|แคล(?:อรี่)?|องศา|ซม\.?|มล\.?|ml|กรัม|cc|ซีซี|mg|มก\.?|btu|บีทียู|lbs?|oz|นิ้ว|วัตต์|[gmt]b|gen|hz|mah)(?![ก-๙a-z])/gi,       // ไม่ใช่เงิน
  /(?:เบนซิน|น้ำมัน|โซฮอล์|ดีเซล|ปตท\.?|ปั๊ม)\s*(?:91|95|20|85|7)(?=\s+\D*\d)/g, /(?:ห้อง|บ้านเลขที่)\s*\d{2,4}(?=\s+\d{3,})/g,   // น้ำมัน 95 1000 · ค่าห้อง 305 4500
  RX_(String.raw`(?<!\d)7\s*-\s*(?:11|eleven)(?!\d)`, 'gi'),                                                         // 7-11 = ชื่อร้าน
  /\d{1,4}\s*[\/\-]\s*\d{1,2}\s*[\/\-]\s*\d{2,4}/g,                                            // 25/12/2569
  RX_(String.raw`(?<![\d.,])[1-3]\s*(?:\+|แถม)\s*1(?![\d.,])`, 'g'), /ทอง\s*[\d.]+\s*(?:บาท|สลึง)(?=\s+\d{4,})/g,                             // โปร 1+1 · ทอง 1 บาท 42000
  /(?:ไซส์|ไซซ์|size|งวด(?:ที่)?|ม\.|ตี|ทะเบียน\s*[ก-๙\d]{0,4})\s*\d{1,2}(?:\/\d{1,2})?(?![\d,.]*\d)/gi, /(?:คะแนน(?:สอบ)?|หวยออก|เลขบัญชี|ทะเบียน\s*[ก-๙\d]{1,4})\s*[\d\-]+/g,
  /(?:ปีใหม่|สมาชิก|รุ่น)\s*(?:25|20)\d\d(?=\s+\D*\d)/g, /\b(?!\d+(?:b|thb|baht)\b|(?:thb|b)\d+\b)(?=[a-z\d]*[a-z])(?=[a-z\d]*\d)[a-z\d]{2,6}\b(?=\s.*\d)/gi,   // A4 · 9W · 5w30
  RX_(String.raw`(?<![\d.,\-])\d\s*-\s*\d(?![\d\-.,])`, 'g'), /^\s*5{3,}\s*$/,                                               // บอล 3-1 · 555
  RX_('(?<!\\d)\\d{1,2}\\/\\d{1,2}(?!\\d)', 'g'),                                          // 25/12
  RX_(String.raw`(?<!\d)\d{1,2}\s*(?:ม\.ค\.?|ก\.พ\.?|มี\.ค\.?|เม\.ย\.?|พ\.ค\.?|มิ\.ย\.?|ก\.ค\.?|ส\.ค\.?|ก\.ย\.?|ต\.ค\.?|พ\.ย\.?|ธ\.ค\.?|(?:มกรา|กุมภา|มีนา|เมษา|พฤษภา|มิถุนา|กรกฎา|สิงหา|กันยา|ตุลา|พฤศจิกา|ธันวา)(?:คม|ยน|พันธ์)?)(?:\s*(?:25\d\d|20\d\d))?`, 'g'),   // 25 ธ.ค. 2569
  RX_('(?<!\\d)(?:[01]?\\d|2[0-4]):[0-5]\\d(?!\\d)', 'g'), RX_('(?<!\\d)(?:[01]?\\d|2[0-4])\\.[0-5]\\d(?!\\d)(?=\\s*(?:น\\.|-)|\\s+\\d)', 'g'),   // ค่าแท็กซี่ 22:15 180
  RX_('(?<!\\d)(?<!(?:ดอกเบี้ย(?:เข้า)?|ค่า[ก-๙]+)\\s*)(?:[01]?\\d|2[0-4])[:.][0-5]\\d(?!\\d)' + NOT_BAHT, 'g'),                   // 18.00 18:30 (45.50 = เงิน)
  RX_(String.raw`(?<![\d.,])\d{1,2}\s*(?:ทุ่ม|โมง|นาฬิกา|น\.|นาที|ชั่วโมง|ชม\.?|ขวบ)`, 'g'),                          // 2 ทุ่ม
  RX_(String.raw`(?<![\d.,])\d{1,2}\s*(?:วัน|คืน|เดือน|ปี|อาทิตย์|สัปดาห์)(?!\s*(?:นี้|ก่อน|ที่|หน้า|จันทร์|อังคาร|พุธ|พฤหัส|ศุกร์|เสาร์|อาทิตย์))`, 'g'),   // 3 วัน (แต่ "ข้าว 60 วันนี้" = เงิน)
  RX_(String.raw`(?<![\d.,])\d{1,2}(?:\.\d{1,2})?\s*(?:หน้า|เข็ม|เข่ง|รีม|แกลลอน|ปอนด์|ฟอง|ไม้|แผง|โหล|กำ|ก้อน|หวี|ช่อ|หัว|ดวง|ม้วน|กระถาง|หน่วย|แถว|ตลับ|กระสอบ|ถัง|เหยือก|ขัน|ชาม|ถ้วย|ก้าน|ลัง|ปี๊บ|จาน|แก้ว|ตัว|แผ่น|ชุด|เส้น|ที่|ผืน|เครื่อง|เม็ด|แท่ง|หลอด|ซอง|มื้อ|เที่ยว|ลิตร|เมตร|ขีด|โล|ขวด|ชิ้น|กล่อง|ถุง|อัน|ใบ|เล่ม|ห่อ|แพ็ค|แพค|กระป๋อง|ลูก|คู่|คน|ครั้ง|รอบ|กิโล|กก\.?)(?![ก-๙])`, 'g'),   // 2 จาน
  RX_(String.raw`(?<!\d)0\d{1,2}[\s\-]?\d{3}[\s\-]?\d{3,4}(?!\d)`, 'g'),                                             // เบอร์โทร
  RX_(String.raw`(?<![\d.,])\d{8,}(?![\d,])`, 'g'),                                                               // เลขยาว = เลขบัญชี/เลขพัสดุ
  RX_('(?:เลขห้อง|เลขที่|เลขโต๊ะ|(?<!ค่า|จอง|เช่า)ห้อง|ห้องที่|(?<!สาม)ชั้น|(?<!ข้าว)ซอย|หมู่|(?<!ค่า)(?:เบอร์|โทร)|รหัส|ข้อ|(?<!จอง)โต๊ะ|คิว|ครั้งที่|รอบที่|วันที่|สาย|อายุ|ตอนที่|ตอน|บทที่|พ\\.ศ\\.|ค\\.ศ\\.)\\s*\\d+(?![\\d,.]*\\d)' + NOT_BAHT, 'g'),
  RX_('(?:iphone|ไอโฟน|ipad|ios|android|galaxy|windows|ps|ver(?:sion)?|v|ep)\\.?\\s*\\d{1,2}(?![\\d,.]*\\d)' + NOT_BAHT, 'gi'),   // iphone 16 (แต่ iphone 29900 = เงิน)
  /ปี\s*(?:25|20)\d\d(?!\d)/g, RX_(String.raw`(?<!\d)5{4,}\+?(?!\d)|555\+`, 'g'),                                    // 5555 = หัวเราะ
];
function maskNum_(text) { let s = String(text); NUM_MASK.forEach(re => { s = s.replace(re, m => ' '.repeat(m.length)); }); return s; }
/* ---------- อ่าน "ข้าว 60" ให้เป็นรายการเงิน (ใช้ร่วมกันทั้งแชทและแอป · ไม่แตะของนอกบล็อกนี้) ---------- */
/** เลขไทย · 1.5k / 2 หมื่น / 3 พัน · 100+50 → ตัวเลขธรรมดา */
function moneyNum_(t) {
  let s = String(t == null ? '' : t).replace(/[๐-๙]/g, d => '๐๑๒๓๔๕๖๗๘๙'.indexOf(d)).replace(/฿\s*/g, '');
  const U = { k: 1e3, 'พัน': 1e3, 'หมื่น': 1e4, 'แสน': 1e5, 'ล้าน': 1e6 }, r = v => String(Math.round(v * 100) / 100);
  if (/วิ่ง|มาราธอน/.test(s)) s = s.replace(/(\d)\s*k(?![a-z0-9])/gi, '$1 กม.');   // วิ่ง 10k = ระยะทาง
  s = s.replace(RX_(String.raw`(?<![\d.,])(\d+(?:\.\d+)?)(?:k(?![a-z0-9])|\s*(พัน|หมื่น|แสน|ล้าน)(?![ก-๙]|\s*\d))`, 'gi'), (m, n, u) => r(Number(n) * U[u || 'k']));
  return s.replace(RX_(String.raw`(?<![\d.,/-])\d+(?:\.\d{1,2})?(?:\s*\+\s*\d+(?:\.\d{1,2})?)+(?![\d,/])`, 'g'), m => /^[1-3]\s*\+\s*1$/.test(m) ? m : r(m.split('+').reduce((a, x) => a + Number(x), 0)));
}
/** คำที่แปลว่าเงินเข้า แม้ไม่ได้พิมพ์ "รับ" นำหน้า */
const MONEY_IN = /^(?:ได้(?:รับ)?(?:เงิน|โบนัส|ค่า|คืน|ทิป|เงินคืน)|เงินเดือน(?!\s*(?:แม่บ้าน|พนักงาน|ลูกน้อง|คนงาน|คนขับ|พี่เลี้ยง))|โบนัส(?!\s*(?:พนักงาน|ลูกน้อง|แม่บ้าน|คนงาน|ทีม))|เงินเข้า(?!\s*(?:กองทุน|พอร์ต|บัญชี(?:ลูก|แม่|พ่อ)))|เงินปันผล|ปันผล|ดอกเบี้ยเข้า|ถูกหวย(?!\s*กิน)|ถูกรางวัล|คืนภาษี|(?:ได้)?ภาษีคืน|ลูกค้า(?:โอน|จ่าย)|(?:ขาย|เบิก)[ก-๙]*ได้(?=\s|\d)|รับ(?:ค่าจ้าง|ค่าแรง|เงิน|โอน|จ้าง))|^(?:แม่|พ่อ|ปู่|ย่า|ตา|ยาย|ลุง|ป้า|น้า|อา|พี่|แฟน|ที่บ้าน)\s*(?:โอน)?(?:ให้(?:เงิน|มา)?|มา)\s*\d|(?:เงินเดือน|เงิน|โอน|ค่าคอม|ค่าจ้าง|ค่าแรง)เข้า(?:\s|\d|$)/;
/** คำนำหน้าบอกประเภท · "รับ" นับเป็นรายรับเมื่อตามด้วยช่องว่าง ตัวเลข หรือคำเงิน (รับยา รับพัสดุ รับรถ = รายจ่าย) */
const PRE_IN = /^(?:\+|รายรับ|รับ(?=\s|\d|$|เงิน|ค่า|ทิป|โอน|จ้าง|ดอกเบี้ย|โบนัส|คืน|ปันผล|มัดจำ|ชำระ|รางวัล))\s*/, PRE_OUT = /^(?:-|รายจ่าย|จ่าย)\s*/;
const moneyBare_ = t => { const s = String(t).trim(); return s.replace(PRE_IN.test(s) ? PRE_IN : PRE_OUT, ''); };
/** {type:'in'|'out'|'', date:'YYYY-MM-DD'|'', amount:number|null, note} · today = วันนี้ (YYYY-MM-DD) */
function moneyParse_(text, today) {
  const p2 = n => (n < 10 ? '0' : '') + n, day = (y, m, d) => { const x = new Date(Date.UTC(y, m - 1, d)); return x.getUTCMonth() === m - 1 && x.getUTCDate() === d ? x.getUTCFullYear() + '-' + p2(m) + '-' + p2(d) : ''; };
  const back = n => { const q = today.split('-').map(Number), x = new Date(Date.UTC(q[0], q[1] - 1, q[2] - n)); return x.toISOString().slice(0, 10); };
  // 1/2 กิโล · งวด 3/10 = ไม่ใช่วันที่ · กลางประโยครับเฉพาะที่เป็นวันที่ชัด (มีปี หรือวันเกิน 12)
  const dOk = m => { const e = m.index + m[0].length, af = s.slice(e); if (m[4]) return true; if (/งวด|ผ่อน/.test(s) || /^\s*(?:กิโล|โล|ขีด|ลิตร|ถ้วย|ช้อน|ตัว|จาน|แพ็ค|ลูก|หน้า|วัน|ชั่วโมง|ซีก)/.test(af)) return false; return m.index === 0 || !af.trim() || +m[2] > 12; };
  let s = moneyNum_(text).trim(), type = '', auto = false, date = '', m;
  if ((m = s.match(PRE_IN))) { type = 'in'; s = s.slice(m[0].length); }
  else if ((m = s.match(PRE_OUT))) { type = 'out'; s = s.slice(m[0].length); }
  if ((m = s.match(/^()(เมื่อวานซืน|เมื่อวาน(?:นี้)?|วันนี้)/) || s.match(/(^|\s)(เมื่อวานซืน|เมื่อวาน(?:นี้)?|วันนี้)(?=\s|\d|$)/))) { date = m[2] === 'วันนี้' ? '' : back(m[2] === 'เมื่อวานซืน' ? 2 : 1); s = (s.slice(0, m.index) + ' ' + s.slice(m.index + m[0].length)).trim(); }
  else if ((m = s.match(/(^|\s)(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?(?=\s|$)/)) && dOk(m)) {   // วันที่ต้องมีจริง · ยังมาไม่ถึง = ของปีก่อน (2 ม.ค. พิมพ์ 31/12)
    const y0 = Number(today.slice(0, 4)); let y = m[4] ? Number(m[4]) : y0; if (m[4] && y < 100) y += y > 43 ? 1957 : 2000; if (y > 2400) y -= 543;
    let d = day(y, +m[3], +m[2]); if (d && !m[4] && d > today) d = day(y0 - 1, +m[3], +m[2]);
    if (d) { date = d; s = (s.slice(0, m.index) + ' ' + s.slice(m.index + m[0].length)).trim(); }
  }
  if (!type && MONEY_IN.test(s)) { type = 'in'; auto = true; }   // auto = เดาจากคำ (ไม่ได้พิมพ์ รับ/จ่าย เอง)
  const AMT = /(\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?|\d+(?:\.\d{1,2})?)\s*(บาท|บ\.|บ(?![ก-๙]))?/, k = maskNum_(s), f = k.match(/(?:เหลือ|\sจ่าย(?!.*ทอน)|รวม(?:เป็น)?|จำนวน|เป็นเงิน)\s*(?=\d)/), am = f ? AMT.exec(' '.repeat(f.index + f[0].length) + k.slice(f.index + f[0].length)) : k.match(AMT) || s.match(AMT);   // ข้ามเลขที่ไม่ใช่เงินก่อน (ข้าว 2 จาน 120 = 120)
  if (!am) return { type: type, auto: auto, date: date, amount: null, note: s };
  return { type: type, auto: auto, date: date, amount: Number(am[1].replace(/,/g, '')), note: (s.slice(0, am.index) + ' ' + s.slice(am.index + am[0].length)).replace(/\s+/g, ' ').trim() };
}
/** "ข้าว 60, กาแฟ 45" / "ข้าว 60 กาแฟ 45" → แยกเป็นหลายรายการ · ไม่แน่ใจ = [ข้อความเดิม] */
function moneySplit_(text) {
  const s = moneyNum_(text).trim(), has = x => /\d/.test(maskNum_(x)) && /[ก-๙a-z]/i.test(x);
  if (/เหลือ|ทอน|ลด|จาก|ถึง|แบ่ง|งวด|รวม|หาร|ยืม|คืน|\sจ่าย\s*\d|(?:โอน|ฝาก|เติม)\S*\s+บัญชี/.test(s)) return [String(text)];
  let a = s.split(/\s*(?:\n|,(?!\d{3}(?!\d))|\s(?:และ|กับ)\s)\s*/).filter(Boolean);
  if (a.length > 1 && a.every(has)) return a.slice(0, 12);
  const cl = x => x.replace(/^\s*\+\s*/, '');   // "ข้าว 45 +ไข่ดาว 10" = ของสองอย่าง ไม่ใช่รายรับ
  const k = maskNum_(s), re = /[^\d]*[ก-๙a-z][^\d]*?\d[\d,]*(?:\.\d{1,2})?(?:\s*(?:บาท|บ\.|บ(?![ก-๙])))?(?=\s|$)/gi; a = []; let m, end = 0;
  while ((m = re.exec(k))) { a.push(s.slice(end, m.index + m[0].length).trim()); end = m.index + m[0].length; }
  return a.length > 1 && !k.slice(end).trim() && a.every(has) ? a.slice(0, 12).map((x, i) => i ? cl(x) : x) : [String(text)];
}
/** ข้อความเดียว → รายการที่อ่านแล้วทั้งหมด · วันที่กับ "รับ …" หน้าประโยคใช้กับทุกรายการ */
function moneyMany_(text, today) {
  const one = moneyParse_(text, today), s0 = moneyNum_(text).trim();
  const dt = one.date ? s0.replace(/^(?:เมื่อวานซืน|เมื่อวาน(?:นี้)?|วันนี้)|(?:^|\s)(?:เมื่อวานซืน|เมื่อวาน(?:นี้)?|วันนี้)(?=\s|$)|^\d{1,2}\/\d{1,2}(?:\/\d{2,4})?(?=\s)|\s\d{1,2}\/\d{1,2}(?:\/\d{2,4})?$/, ' ').trim() : text;
  const parts = moneySplit_(dt); if (parts.length < 2) return [one];
  const inAll = /^(?:\+|รายรับ|รับ)\s/.test(dt);
  return parts.map((p, i) => { const q = moneyParse_(p, today); return Object.assign(q, { date: q.date || one.date, type: q.type || (i && inAll && !/^(?:ค่า|ซื้อ|จ่าย)/.test(p) ? 'in' : '') }); });
}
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
/** หลายรายการในข้อความเดียว → จดทีละรายการ แล้วสรุปให้ดู */
function saveMany_(token, ps) {
  const its = ps.map(moneySaveP_).filter(Boolean);
  if (!its.length) return false;
  reply_(token, 'จดให้ ' + its.length + ' รายการแล้ว ✓\n' + its.map(it => (it.type === 'in' ? '💰 +' : '💸 -') + fmtBaht_(it.amount) + ' ' + it.note + (it.cat ? ' [' + it.cat + ']' : '')).join('\n') + '\n\nถ้าแยกผิด แก้หรือลบได้ในแอปหน้าเงิน');
  return true;
}
function saveAs_(token, kind, src, prefix) {
  const it = moneyFromChat_((kind === 'mi' ? 'รับ ' : 'จ่าย ') + moneyBare_(src));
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
    const old = moneyAll_().find(x => x.id === id), ty = to === 'mi' ? 'in' : 'out';
    const it = moneySave_(Object.assign({}, old, { type: ty, cat: moneyGuessCat_(ty, old.note, moneyAll_()) }));   // แก้แถวเดิม: ยอด/วันที่/กระเป๋าที่แก้ไว้ในแอปไม่ย้อนกลับ
    const card = moneySavedFlex_(it, '↔ เปลี่ยนจาก' + KIND_LABEL[from].replace(/^\S+\s/, '') + 'แล้ว');
    card.quickReply = { items: changeItems_(to, it.id, s.src).slice(0, 13) };
    line_('reply', { replyToken: ev.replyToken, messages: [card] });
    return true;
  }
  return false;
}

