/**
 * แมวกวัก — 🔐 บัญชีผู้ใช้ (ขั้นที่ 2 ของแยกบัญชี)
 * app_login {idt}: ล็อกอินด้วย LINE (ผ่านแอปเล็ก hk.html?login=1)
 *   เจ้าของ (LINE_USER_ID) = คืน key เดิม → ใช้ชีตหลักเหมือนเดิม
 *   คนอื่น = คืน session (sess) → แอปเก็บข้อมูลส่วนตัวในไดรฟ์ของเขาเอง (acct.js) ใช้หลังบ้านเฉพาะของที่ใช้ร่วมกัน + AI
 * session เก็บแค่ค่า hash ในแท็บ Link (kind 'sess', a = uid)
 */
function sessHash_(tok) { return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(tok))).slice(0, 43); }

function appLogin_(body) {
  const me = hkAuth_(body.idt, body.iat);
  if (adminOff_(me.uid)) throw new Error('บัญชีนี้ถูกระงับการใช้งาน ติดต่อผู้ดูแล');
  adminSeen_(me.uid);
  const owner = props.getProperty('LINE_USER_ID');
  if (owner && me.uid === owner) return { role: 'owner', key: props.getProperty('API_KEY'), name: me.name || '' };
  return grpLocked_(null, () => {
    const users = hkUsers_();
    if (!users[me.uid] || users[me.uid].name !== me.name) hkUserSave_(me.uid, { name: me.name || (users[me.uid] || {}).name || '' });
    const tok = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '');
    const rows = lnkRows_(), mine = rows.filter(r => r.kind === 'sess' && r.a === me.uid);
    if (mine.length >= 10) mine.sort((x, y) => String(x.d.at).localeCompare(String(y.d.at))).slice(0, mine.length - 9).reverse().forEach(r => lnkDel_(r));   // เก็บ 10 เครื่องล่าสุด
    lnkSave_({ kind: 'sess', a: me.uid, b: '', d: { h: sessHash_(tok), at: stamp_() } });
    const u = hkUser_(me.uid);
    return { role: 'user', sess: tok, uid: me.uid, name: u.nick || u.name || me.name || '' };
  });
}

/** session → {uid, name} (แคช 6 ชม.) */
function sessUser_(tok) {
  tok = String(tok || '');
  if (!/^[a-f0-9]{64}$/.test(tok)) throw new Error('กรุณาเข้าสู่ระบบใหม่');
  const h = sessHash_(tok), cache = CacheService.getScriptCache(), hit = cache.get('sess:' + h);
  if (hit) { const m = JSON.parse(hit); if (adminOff_(m.uid)) throw new Error('บัญชีนี้ถูกระงับการใช้งาน ติดต่อผู้ดูแล'); if (!cache.get('sk:' + m.uid.slice(-16))) return m; }
  const r = lnkRows_().find(x => x.kind === 'sess' && x.d.h === h);
  if (!r) throw new Error('กรุณาเข้าสู่ระบบใหม่');
  if (/^\d{4}-\d{2}-\d{2}/.test(String(r.d.at || '')) && String(r.d.at).slice(0, 10) < addDays_(todayStr_(), -90)) throw new Error('เข้าสู่ระบบนานเกิน 90 วันแล้ว กรุณาเข้าสู่ระบบใหม่');   // 🔐 session มีอายุ
  if (adminOff_(r.a)) throw new Error('บัญชีนี้ถูกระงับการใช้งาน ติดต่อผู้ดูแล');
  const u = hkUser_(r.a), me = { uid: r.a, name: u.nick || u.name || '' };
  cache.put('sess:' + h, JSON.stringify(me), 21600);
  return me;
}

/** 🗑 ลบบัญชีของฉัน (สิทธิ์ลบข้อมูลตาม PDPA): ข้อมูลในระบบแมวกวักที่เป็นของคนนี้คนเดียว
 *  ลบ: ชื่อเล่น/พร้อมเพย์/บัญชีรับเงิน/QR (HkUsers + ไฟล์ QR) · การ์ดสะสม/เหรียญ (gacha) · รหัสชวน · เพื่อนและคำขอ · ทุก session
 *  ไม่ลบ: บิลในกลุ่มและรายการยืม-คืนที่มีคนอื่นอยู่ด้วย (เป็นบันทึกของอีกฝ่าย) · ข้อมูลเงินในไดรฟ์ของผู้ใช้เอง (ผู้ใช้ลบเองในไดรฟ์) */
function appDelete_(me, body) {
  if (String(body.confirm || '') !== 'ลบบัญชี') throw new Error('พิมพ์ "ลบบัญชี" เพื่อยืนยัน');
  const uid = me.uid;
  if (uid === props.getProperty('LINE_USER_ID')) throw new Error('บัญชีเจ้าของลบจากแอปไม่ได้');
  const u = hkUsers_()[uid];
  if (u) hkPaysParse_(u.pays).filter(x => x.t === 'img' && x.v !== u.qrFile).forEach(x => { try { DriveApp.getFileById(x.v).setTrashed(true); } catch (e) {} });
  if (u && u.qrFile) { try { DriveApp.getFileById(u.qrFile).setTrashed(true); } catch (e) {} }
  if (u && u._row) { hkuSheet_().deleteRow(u._row); HKU_MEMO = null; }
  const sh = lnkSheet_(), mine = ['sess', 'gacha', 'code', 'fr', 'freq'];
  const rows = lnkRows_().filter(r => mine.indexOf(r.kind) > -1 && (r.a === uid || r.b === uid)).map(r => r._row).sort((a, b) => b - a);
  rows.forEach(n => sh.deleteRow(n)); LNK_MEMO = null;
  // 🧹 แจ้งปัญหา = เก็บเรื่องไว้แก้ แต่ตัดชื่อ/ไอดี/รูป · วันที่เข้าใช้ · รายชื่อสมาชิกที่บอทจำในกลุ่ม (ชื่อในบิลยังอยู่ เป็นบันทึกของเพื่อน)
  try { const fs = ss_().getSheetByName(FB_SHEET); if (fs && fs.getLastRow() > 1) fs.getRange(2, FB_HEAD.indexOf('uid') + 1, fs.getLastRow() - 1, 1).getDisplayValues().forEach((r, i) => { if (r[0] !== uid) return; const im = String(fs.getRange(i + 2, FB_HEAD.indexOf('img') + 1).getDisplayValue() || ''); if (/^[\w-]{20,}$/.test(im)) { try { DriveApp.getFileById(im).setTrashed(true); } catch (e) {} } [['uid', ''], ['name', 'ลบบัญชีแล้ว'], ['ua', ''], ['ctx', ''], ['img', '']].forEach(([k, v]) => fs.getRange(i + 2, FB_HEAD.indexOf(k) + 1).setValue(v)); }); } catch (e) { console.warn('del fb: ' + e); }
  try { const o = JSON.parse(props.getProperty('USERS_SEEN') || '{}'); if (o[uid]) { delete o[uid]; props.setProperty('USERS_SEEN', JSON.stringify(o)); } } catch (e) {}
  try { const cf = grpCfg_(); let ch = false; Object.keys(cf).forEach(g => { if (cf[g].seen && cf[g].seen[uid]) { delete cf[g].seen[uid]; ch = true; } }); if (ch) grpCfgSave_(cf); } catch (e) { console.warn('del seen: ' + e); }
  const c = CacheService.getScriptCache(); c.put('sk:' + uid.slice(-16), '1', 21600); c.remove('gn:' + uid);
  try { clientErr_({ page: 'app_delete', msg: 'ลบบัญชีตามคำขอ', src: '' }, 'u:' + uid.slice(-6)); } catch (e) {}   // จดว่ามีการลบ (ไม่เก็บข้อมูลส่วนตัว)
  return { deleted: rows.length + (u ? 1 : 0) };
}
/** ออกจากระบบทุกเครื่องของคนนี้ (หน้าผู้ดูแล) · ลบแถว sess + ป้าย sk: กันแคชเก่า 6 ชม. */
function sessKill_(uid) {
  const sh = lnkSheet_(), rows = lnkRows_().filter(r => r.kind === 'sess' && r.a === uid).map(r => r._row).sort((a, b) => b - a);
  rows.forEach(n => sh.deleteRow(n)); LNK_MEMO = null;
  CacheService.getScriptCache().put('sk:' + uid.slice(-16), '1', 21600);
  return rows.length;
}
/** 🔢 นับโควตาแบบกันยิงพร้อมกัน: อ่าน-เพิ่ม-เขียนในล็อกเล็กของตัวนับ (แยกจากล็อกรวม · เดิมยิง 30 คำขอพร้อมกันอ่านได้ 0 ทุกอัน)
 *  เกินเพดาน = false (ไม่นับเพิ่ม) */
function aiTake_(ck, lim) {
  const l = LockService.getUserLock();
  if (!l.tryLock(5000)) throw new Error('ระบบกำลังยุ่ง ลองใหม่อีกครั้งนะ');
  try { const c = CacheService.getScriptCache(), n = Number(c.get(ck) || 0); if (n >= lim) return false; c.put(ck, String(n + 1), 86400); return true; }
  finally { l.releaseLock(); }
}
/** 🤝 ความยินยอมให้ AI อ่านรูป/เสียง (BACKEND 116) · HkUsers.ai = '1:วันที่' อนุญาต · '0:วันที่' ไม่อนุญาต · 'q:วันที่' ถามในกลุ่มแล้วยังไม่ตอบ · เจ้าของแอป = 'own' (ตั้งคีย์ AI เอง)
 *  ⛔ ทุกทางที่ส่งรูป/เสียงของผู้ใช้ไป AI ต้องผ่าน aiOk_/aiNeed_ ก่อนเสมอ */
function aiSt_(uid) { if (uid && uid === props.getProperty('LINE_USER_ID')) return 'own'; const c = String(hkUser_(uid).ai || '').charAt(0); return c === '1' || c === '0' ? c : ''; }
function aiOk_(uid) { return /^(1|own)$/.test(aiSt_(uid)); }
function aiNeed_(uid) { if (!aiOk_(uid)) throw new Error('ยังไม่ได้อนุญาตให้ AI อ่าน · เปิดได้ในตั้งค่า หรือใส่เองได้เลย'); }
/** โควตา AI ต่อคนต่อวัน (ใช้ตัวนับเดียวกับเว็บ) */
function aiQuota_(uid) {
  aiNeed_(uid);
  const ck = 'hkr:' + uid.slice(-16) + todayStr_(), lim = adminAiDay_(uid);
  if (!lim) throw new Error('ตอนนี้ปิดอ่านด้วย AI ไว้ ใส่ยอดเองได้เลย');
  aiReserveOk_();
  if (!aiTake_(ck, lim)) throw new Error('วันนี้ใช้ AI ครบ ' + lim + ' ครั้งแล้ว ใส่เองได้เลย');
  adminAiCount_(uid);
}
/** 🛡 ไฟล์ที่ส่งให้ AI: รูป/PDF ไม่เกิน 8MB (เหมือน app_snap) */
function aiFileOk_(body) {
  if (!/^(image\/(jpeg|png|webp|heic|heif)|application\/pdf)$/.test(String(body.mime || 'image/jpeg'))) throw new Error('รองรับเฉพาะรูปและ PDF');
  if (String(body.data || '').length > 8 * 1024 * 1024 * 4 / 3 + 8) throw new Error('ไฟล์ใหญ่เกิน 8MB');
}
/** 🛡 กันโควตา AI ของโปรเจกต์ไว้ให้เจ้าของ (AI_RESERVE ครั้ง/วัน ค่าเริ่ม 100) · ผู้ใช้อื่นใช้ได้ถึง AI_RPD − AI_RESERVE */
function aiReserveOk_() {
  const P = props.getProperties(), rpd = Number(P.AI_RPD) || ADMIN_AI_RPD, keep = P.AI_RESERVE != null && P.AI_RESERVE !== '' ? Number(P.AI_RESERVE) : 100;
  let used = 0;
  try { const h = aiHealth_(); if (h.d === todayStr_()) used = Object.keys(h.m || {}).reduce((s, k) => s + (h.m[k].ok || 0) + (h.m[k].fail || 0), 0); } catch (e) {}
  if (used >= rpd - keep) throw new Error('วันนี้ AI ของระบบใช้ใกล้เต็มแล้ว ใส่ยอดเองได้เลย พรุ่งนี้ใช้ได้ใหม่');
}

/** 📥 รายจ่ายของฉันจากบิลหารในกลุ่ม (ส่วนที่ฉันต้องจ่าย หรือส่วนของฉันในบิลที่ฉันจ่ายก่อน) → ให้แอปจดเข้ารายรับรายจ่าย */
function appBills_(me) {
  return grpRows_().filter(b => b.status !== 'void' && b.status !== 'pool' && !b.noOwe).map(b => {
    let s = 0;
    if (b.payer.uid === me.uid) s = b.payerIn === false ? 0 : (b.payer.shareS || 0);
    else s = grpMine_(b, me.uid, '').filter(m => !m.by || m.uid === me.uid).reduce((x, m) => x + m.amtS, 0);
    const g = grpCfg_()[b.gid] || {};
    return s > 0 ? { id: b.id, title: b.title, date: b.date, amount: s / 100, cat: HK_CAT_MONEY[b.cat] || '', group: g.name || '', payer: b.payer.uid === me.uid } : null;
  }).filter(Boolean).sort((x, y) => String(y.date).localeCompare(String(x.date))).slice(0, 100);
}

/** อ่านสลิป/ใบเสร็จให้ผู้ใช้ (ไม่เก็บรูป) → ข้อมูลไว้จดเอง · เหมือน moneySnap_ แต่ไม่บันทึก */
function appSnap_(me, p) {
  const list = Array.isArray(p.files) && p.files.length ? p.files.slice(0, 10) : [{ data: p.data, mime: p.mime }];
  const type = p.type === 'in' ? 'in' : 'out', cats = moneyCatList_(type);
  const os = list.map(f => {
    const mime = String(f.mime || 'image/jpeg');
    if (!/^(image\/|application\/pdf)/.test(mime)) throw new Error('รองรับเฉพาะรูปและ PDF');
    const bytes = Utilities.base64Decode(String(f.data || ''));
    if (bytes.length > 8 * 1024 * 1024) throw new Error('ไฟล์ใหญ่เกิน 8MB');
    aiQuota_(me.uid);
    return aiRead_(Utilities.newBlob(bytes, mime, 'upload'), { cats: cats }) || {};
  });
  const sum = sumDocs_(os), dates = os.map(o => o.date).filter(Boolean).sort();
  const notes = [...new Set(os.map(o => docNote_(o)).filter(Boolean))];
  const first = k => (os.find(o => o[k]) || {})[k] || '';
  const text = os.map(o => [o.desc || '', o.vendor || '', (o.items || []).map(i => i.name).join(' ')].join(' ')).join(' ');
  const note = notes.length > 3 ? notes.slice(0, 3).join(' + ') + ' +' + (notes.length - 3) : notes.join(' + ');
  return { read: { type: type, date: dates[dates.length - 1] || '', amount: sum ? Math.round(sum * 100) / 100 : '', note: note, cat: first('cat') || moneyGuessCat_(type, note + ' ' + text.slice(0, 400), []),
    pay: first('pay') || (/โอน|พร้อมเพย์|promptpay|transfer/i.test(text) ? 'โอน' : '') },
    ocr: Object.assign({}, os[0] || {}, { amount: sum ? String(sum) : '', vendor: notes.join(' + ') }),
    parts: os.map(o => ({ amount: o.amount || '', date: o.date || '', note: docNote_(o), via: o.via || '' })) };
}

/** คำขอจากแอปของผู้ใช้ (มี sess ไม่มี key) */
function appApi_(body) {
  const a = String(body.action || '');
  const me = sessUser_(body.sess);
  adminSeen_(me.uid);
  switch (a) {
    case 'app_me':    return { me: me };
    case 'app_delete': return grpLocked_(null, () => appDelete_(me, body));   // 🗑 ลบบัญชีและข้อมูลของฉัน (PDPA)
    case 'client_err': return aiTake_('ce:' + me.uid.slice(-16) + todayStr_(), 20) ? clientErr_(body, 'u:' + me.uid.slice(-6)) : {};   // 🐞 error ในเครื่องผู้ใช้ (เดิมเห็นแค่ของเจ้าของ) ≤20/คน/วัน
    case 'feedback_mine': return fbMine_(me.uid);   // 📋 เรื่องที่ฉันแจ้ง
    case 'feedback':  { const u0 = hkUsers_()[me.uid] || {}; return fbSave_(body, { src: 'app', uid: me.uid, name: u0.nick || me.name || u0.name || '' }); }   // 💬 แจ้งปัญหา / เสนอแนะ (Admin.gs)
    case 'app_bills': return { bills: appBills_(me) };
    case 'app_snap':  return appSnap_(me, body);                          // AI นอกล็อก
    case 'ai_read':   aiFileOk_(body); aiQuota_(me.uid); return { ocr: aiRead_(Utilities.newBlob(Utilities.base64Decode(String(body.data || '')), String(body.mime || 'image/jpeg'), 'r'), { cats: [], multi: 3 }) || {}, file: null, ai: true };
    case 'ai_voice':  aiQuota_(me.uid); return aiVoice_(body);
    case 'money_gpools': return { pools: grpOwnerPools_(me.uid) };     // 🏦 กองกลางในกลุ่มที่ผู้ใช้อยู่
    case 'app_gacha': return grpLocked_(null, () => gachaApi_(me.uid, String(body.op || ''), body));   // 🎰 การ์ดแมวสะสม
    case 'money_fr':  fdPrep_(me, body); return grpLocked_(null, () => frRoute_(String(body.op || ''), me, body));
    case 'app_logout': return grpLocked_(null, () => {
      const h = sessHash_(body.sess), r = lnkRows_().find(x => x.kind === 'sess' && x.d.h === h);
      if (r) lnkDel_(r);
      CacheService.getScriptCache().remove('sess:' + h);
      return {};
    });
    default: throw new Error('บัญชีผู้ใช้ยังใช้คำสั่งนี้ไม่ได้');
  }
}
