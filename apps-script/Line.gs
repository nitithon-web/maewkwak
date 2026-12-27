/**
 * แมวกวัก — คำสั่งพิมพ์ใน LINE OA แมวกวัก + สรุปเงินตอนเช้า
 */

const MONEY_HELP = [
  '🐱 วิธีใช้ แมวกวัก (จดเงิน)',
  '• จ่าย 120 ข้าวมันไก่ / ข้าว 60 → รายจ่าย',
  '• รับ 5000 เงินเดือน → รายรับ',
  '• ส่งรูปสลิป/ใบเสร็จ → AI อ่านให้ แล้วเลือก จ่าย/รับ/คืนเงิน',
  '• เงิน → สรุปเดือนนี้ · สรุปเดือน → ภาพรวม',
  '• ใครค้าง · ต้นยืม 500 · ต้นคืน 200 · หาร ชาบู 1200 เอ็ม เจ',
  '• ลิงก์ → ลิงก์เข้าแอปเงิน',
  '👥 ในกลุ่ม: เชิญแมวกวักเข้ากลุ่ม แล้วพิมพ์ แมวกวัก',
].join('\n');

/** 📖 วิธีใช้ของเจ้าของ (การ์ด · ข้อความ MONEY_HELP ยังใช้ตอนพิมพ์ไม่ตรงคำสั่ง) */
function oaHelpOwnerFlex_() {   // #8 ป้ายไฟนีออน
  return oaCard_({ theme: 'night', hero: '8', alt: 'คำสั่งแมวกวัก (จดเงิน)', kicker: 'เปิด 24 ชม.', title: 'แมวกวักรับจดตลอดคืน', sub: 'พิมพ์ในแชทนี้ได้เลย ไทยล้วน แมวเข้าใจ',
    body: [{ t: 'rows', r: [['ข้าว 60 · จ่าย 120 ข้าวมันไก่', 'รายจ่าย', 'out'], ['รับ 5000 เงินเดือน', 'รายรับ', 'in'], ['ส่งรูปสลิป / ใบเสร็จ', 'AI อ่านให้'], ['เงิน · สรุปเดือน', 'ดูสรุป'], ['ใครค้าง · ต้นยืม 500 · หาร ชาบู 1200 เอ็ม เจ', 'ค้างกัน', 'warn'], ['ลิงก์', 'ลิงก์เข้าแอปเงิน']] }],
    btns: [{ label: 'เปิดแอปเงิน', action: { type: 'uri', uri: HK_WEB + 'money.html' } }, { label: 'เพิ่มแมวกวักเข้ากลุ่ม', action: { type: 'message', text: 'เพิ่มเข้ากลุ่ม' } }] });
}
/** 🔑 ลิงก์เข้าแอป (#16 กุญแจจากหมวก) · ส่งคู่กับข้อความลิงก์ (กดค้างคัดลอกได้) */
function oaLinkFlex_() {
  return oaCard_({ theme: 'night', hero: '16', alt: 'ลิงก์เข้าแอปเงินของคุณ', kicker: 'กุญแจของคุณ', title: 'นี่ลิงก์เข้าแอปเงินของคุณ 🔑', sub: 'แตะแล้วเข้าได้เลย ห้ามส่งต่อให้ใคร ลิงก์นี้คือกุญแจบ้าน',
    body: [{ t: 'note', x: '🔒 ลิงก์ใช้ได้เฉพาะคุณ เปิดแล้วกด "เพิ่มไปยังหน้าจอโฮม" จะได้ไอคอนแอป' }],
    btns: [{ label: 'เปิดแอปเงิน', action: { type: 'uri', uri: APP_URL + '#k=' + props.getProperty('API_KEY') } }] });
}
/** ข้อความในแชทส่วนตัวของ OA แมวกวัก (ระบบเงิน) */
function moneyLineText_(ev, text) {
  const tk = ev.replyToken, lock = LockService.getScriptLock();
  if (/^(id|ไอดี)$/i.test(text)) return reply_(tk, ev.source.userId);
  if (/^(ช่วย|help|วิธีใช้|คำสั่ง|\?)$/i.test(text)) return line_('reply', { replyToken: tk, messages: [oaHelpOwnerFlex_()] });
  if (/^(เพิ่มเข้ากลุ่ม|เพิ่มแมวกวักเข้ากลุ่ม|เชิญเข้ากลุ่ม)$/.test(text)) return line_('reply', { replyToken: tk, messages: [oaAddGroupFlex_(true)] });
  if (/^(ลิงก์|ลิ้งค์|ลิงค์|link|แอป|app)$/i.test(text)) return line_('reply', { replyToken: tk, messages: [oaLinkFlex_(), { type: 'text', text: magicMsg_() }] });
  if (/^(โควตา|โควต้า|quota)$/i.test(text)) return line_('reply', { replyToken: tk, messages: [quotaFlex_(quota_())] });
  if (/^(สรุปเดือน|ภาพรวม|สรุปเดือนนี้|📊)$/.test(text)) return line_('reply', { replyToken: tk, messages: [moneyMonthFlex_()] });
  if (/^(เงิน|สรุปเงิน|รายรับรายจ่าย|รายรับ-รายจ่าย)$/.test(text)) return line_('reply', { replyToken: tk, messages: [moneySummaryFlex_()] });
  if (/^(รอจัด|รูป|รูปรอจัด)$/.test(text)) return billNextPending_(tk, '');
  if (/^(จ่าย|รับ|รายจ่าย|รายรับ)\s*[\d,]+(\.\d+)?(\s|บ|$)/.test(text) || /^(จ่าย|รายจ่าย|รายรับ)\s+\S.*\s[\d,]+(\.\d+)?\s*(บาท|บ\.?)?$/.test(text) || /^รับ\s+\S.*\s[\d,]+(\.\d+)?\s*(บาท|บ\.?)$/.test(text) || /^[+-]\s*\d/.test(text))
    return withLock_(lock, tk, () => saveAs_(tk, /^(รับ|รายรับ|\+)/.test(text) ? 'mi' : 'mo', text));
  if (/^(ใครค้าง|ค้าง|ค้างกัน|ใครติด|หนี้|🤝)$/.test(text) || /^หาร\s/.test(text) || /(ยืม|คืน)\s*[\d,]*\d/.test(maskNum_(text)) || /^(ยืม|คืน)\s*\S+\s+[\d,]*\d/.test(maskNum_(text))) {
    if (!lock.tryLock(25000)) return line_('reply', { replyToken: tk, messages: [busyFlex_('ระบบกำลังยุ่ง ส่งข้อความเดิมอีกครั้งได้เลย')] });
    memoReset_();
    let out = '';
    try { out = oweLineText_(text); } catch (err) { out = failFlex_('จดค้างกันไม่สำเร็จ: ' + (err.message || err)); } finally { lock.releaseLock(); }
    if (out && typeof out === 'object') return line_('reply', { replyToken: tk, messages: [out] });
    if (out) return reply_(tk, out);
  }
  if (hasAmount_(moneyNum_(text))) return withLock_(lock, tk, () => { const ps = moneyMany_(text, todayStr_()); return ps.length > 1 ? saveMany_(tk, ps) : saveAs_(tk, moneyParse_(text, todayStr_()).type === 'in' ? 'mi' : 'mo', text); });
  if (/\d/.test(text)) return askKind_(tk, text);
  return reply_(tk, MONEY_HELP);
}

/** สรุปเดือน (เฉพาะเงิน) สำหรับ OA แมวกวัก */
/** #11 สรุปเดือน (ตาชั่งรับ-จ่าย) */
function moneyMonthFlex_() {
  const o = monthMoney_(''), M = o.money, W = o.owe, m = todayStr_().slice(0, 7);
  const th = ['', 'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'][Number(m.slice(5, 7))];
  const left = M.inc - M.out, over = M.budgets.filter(b => b.used > b.limit), rows = [];
  if (M.prevOut) rows.push(['เทียบเดือนก่อน', (M.out >= M.prevOut ? 'จ่ายมากกว่า ' : 'จ่ายน้อยกว่า ') + fmtBaht_(Math.abs(M.out - M.prevOut)), M.out >= M.prevOut ? 'warn' : 'in']);
  M.cats.slice(0, 3).forEach(([k, v]) => rows.push([k, fmtBaht_(v)]));
  if (over.length) rows.push(['🔴 เกินงบ', over.map(b => b.cat).join(', '), 'out']);
  if (W.they || W.me) rows.push(['🤝 ใครค้างเรา / เราค้าง', fmtBaht_(W.they) + ' / ' + fmtBaht_(W.me)]);
  return oaCard_({ theme: 'mint', hero: '11', alt: 'เงิน ' + th + ' เหลือ ' + fmtBaht_(left), kicker: 'เงิน ' + th + ' ' + (Number(m.slice(0, 4)) + 543), title: 'เหลือ ' + fmtBaht_(left),
    body: [{ t: 'kv', r: [['รับ', fmtBaht_(M.inc)], ['จ่าย', fmtBaht_(M.out)]] }].concat(rows.length ? [{ t: 'rows', r: rows }] : []),
    btns: [{ label: 'เปิดแอปเงิน', action: { type: 'uri', uri: HK_WEB + 'money.html' } }] });
}

function moneyMonthText_() {
  const o = monthMoney_(''), M = o.money, W = o.owe, m = todayStr_().slice(0, 7);
  const th = ['', 'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'][Number(m.slice(5, 7))];
  const out = ['📊 เงิน ' + th + ' ' + (Number(m.slice(0, 4)) + 543), '', '💰 รับ ' + fmtBaht_(M.inc) + ' · จ่าย ' + fmtBaht_(M.out) + ' · เหลือ ' + fmtBaht_(M.inc - M.out)];
  if (M.prevOut) out.push('   จ่าย' + (M.out >= M.prevOut ? 'มากกว่า' : 'น้อยกว่า') + 'เดือนก่อน ' + fmtBaht_(Math.abs(M.out - M.prevOut)));
  if (M.cats.length) out.push('   จ่ายมากสุด: ' + M.cats.slice(0, 3).map(([k, v]) => k + ' ' + fmtBaht_(v)).join(' · '));
  const over = M.budgets.filter(b => b.used > b.limit);
  if (over.length) out.push('   🔴 เกินงบ: ' + over.map(b => b.cat).join(', '));
  if (W.they || W.me) out.push('', '🤝 ค้างกัน: ใครค้างเรา ' + fmtBaht_(W.they) + ' · เราค้าง ' + fmtBaht_(W.me));
  return out.join('\n');
}

/** สรุปเช้าของ OA แมวกวัก (ส่งเฉพาะเมื่อมีเรื่อง) */
function moneyMorning_() {
  let money = '', owe = ''; const cfg0 = props.getProperty('MONEY_CFG');
  try { money = moneyDaily_(); } catch (e) { console.warn('moneyDaily: ' + e); }
  try { owe = oweDueLine_(); } catch (e) {}
  const q = quota_();
  const warn = q && q.limit && q.used >= q.limit * 0.8 ? quotaText_(q) : '';
  const msg = [money, owe, warn].filter(Boolean).join('\n\n');
  // 📨 ส่งเฉพาะวันที่มีเรื่องต้องทำ (เจ้าของเลือก 10 ธ.ค. 2569): มีแค่ "จดรายการประจำให้แล้ว" = ไม่ส่ง (ดูในแอปได้) · โควตาใกล้เต็มอย่างเดียวไม่ส่ง (quotaWatch_ เตือนแยกแล้ว)
  if (!msg || !owe && String(money).split('\n\n').every(x => !x || /^🔁 จดรายการประจำให้แล้ว/.test(x))) return;
  // #14 กาแฟกับหนังสือพิมพ์ · เนื้อความเดิม แบ่งเป็นหัวข้อ
  const parts = [money, owe, warn].filter(Boolean).map(x => { const l = String(x).split('\n'); return { h: l[0], b: l.slice(1).join('\n') }; });
  const sent = pushCard_(oaCard_({ theme: 'paper', hero: '14', alt: msg.slice(0, 380), kicker: 'สรุปเช้า ' + fmt_(todayStr_(), ''), title: 'อรุณสวัสดิ์ ☕ วันนี้มีเรื่องนี้',
    body: parts.map(p => ({ t: 'note', x: (p.h + (p.b ? '\n' + p.b : '')).slice(0, 900) })),
    btns: [{ label: 'เปิดแอปเงิน', action: { type: 'uri', uri: HK_WEB + 'money.html' } }] }));
  if (sent === false && cfg0) {   // ส่งไม่ออก = พรุ่งนี้เตือนใหม่ (คืนเฉพาะเครื่องหมาย "เตือนแล้ว" · รายการที่จดให้แล้วไม่จดซ้ำ)
    try { const a = JSON.parse(cfg0), c = moneyCfg_(); (c.recur || []).forEach(r => { const o = (a.recur || []).find(x => x.id === r.id); if (o) r.nag = o.nag || ''; }); c.warned = a.warned || {}; c.monthSent = a.monthSent || ''; props.setProperty('MONEY_CFG', JSON.stringify(c)); } catch (e) { console.warn('nag back: ' + e); }
  }
}

