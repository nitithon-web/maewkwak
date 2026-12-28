/**
 * แมวกวัก — 👥 เพื่อนในแมวกวัก + 🔗 ค้างกันที่ลิงก์ถึงกัน (ขั้นที่ 1 ของแยกบัญชี: ของที่ใช้ร่วมกันอยู่ตรงกลาง)
 * แท็บ Link (id, kind, a, b, data, updated)
 *   code = รหัสชวนของ a · fr = เพื่อนกัน a<b · debt = b ค้าง a (a = เจ้าหนี้)
 * ใช้ได้ทั้งเว็บ (hk_fr_* / hk_fd_*, ยืนยันด้วย LINE) และแอปของเจ้าของ (money_fr, uid = LINE_USER_ID)
 */
const LNK_SHEET = 'Link';
const LNK_HEADERS = ['id', 'kind', 'a', 'b', 'data', 'updated'];
const FR_MAX = 300;
const FR_OA_URL = 'https://line.me/R/ti/p/@912spdex';   // ลิงก์แอด OA แมวกวัก (ไม่ใช่ความลับ)

function lnkSheet_() { return grpTab_(LNK_SHEET, LNK_HEADERS); }
// ⚡ อ่านแท็บ Link ครั้งเดียวต่อคำขอ (เดิมอ่านซ้ำ 6+ ครั้ง) · เขียน/ลบ = ล้างที่จำไว้ · คืนสำเนาตื้นทุกครั้ง (กันแก้ทับกันข้ามฟังก์ชัน)
let LNK_MEMO = null;
function lnkRows_() {
  if (!LNK_MEMO) {
    const sh = lnkSheet_(), last = sh.getLastRow();
    LNK_MEMO = last < 2 ? [] : sh.getRange(2, 1, last - 1, LNK_HEADERS.length).getDisplayValues().map((r, i) => r[0] ? { r: r, row: i + 2 } : null).filter(Boolean);
  }
  return LNK_MEMO.map(({ r, row }) => {
    let d = {};
    try { d = JSON.parse(r[4] || '{}'); } catch (e) {}
    return { id: r[0], kind: r[1], a: r[2], b: r[3], d: d, _row: row };
  });
}
function lnkSave_(x, rows) {
  const sh = lnkSheet_();
  if (!x.id) x.id = Utilities.getUuid().replace(/-/g, '').slice(0, 20);
  const json = JSON.stringify(x.d || {});
  if (json.length > 40000) throw new Error('ข้อมูลยาวเกินไป');
  const cur = (rows || lnkRows_()).find(r => r.id === x.id);
  let row = x._row || (cur && cur._row) || 0;
  // 🛡 แถวที่จำไว้ต้องยังเป็นไอดีนี้ (แถวเลื่อนเพราะมีการลบ → หาใหม่) · กันเขียนทับรายการอื่น
  if (row && sh.getRange(row, 1).getDisplayValue() !== x.id) {
    const ids = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 1).getDisplayValues().map(r => r[0]) : [];
    const i = ids.indexOf(x.id); row = i > -1 ? i + 2 : 0;
  }
  if (!row) row = sh.getLastRow() + 1;
  sh.getRange(row, 1, 1, LNK_HEADERS.length).setNumberFormat('@').setValues([[x.id, x.kind, x.a, x.b, json, stamp_()]]);
  x._row = row;
  if (LNK_MEMO) {   // อัปเดตที่จำไว้ตรงแถวนั้น (ไม่ต้องอ่านทั้งแท็บใหม่ · วนทวงหลายคนเร็วขึ้นมาก)
    const v = [x.id, x.kind, x.a, x.b, json, ''], e = LNK_MEMO.find(m => m.row === row);
    if (e) e.r = v; else LNK_MEMO.push({ r: v, row: row });
  }
  return x;
}
function lnkDel_(x) {
  if (!x || !x._row) return;
  const sh = lnkSheet_();
  let row = x._row;
  if (sh.getRange(row, 1).getDisplayValue() !== x.id) { const ids = sh.getRange(2, 1, Math.max(1, sh.getLastRow() - 1), 1).getDisplayValues().map(r => r[0]); const i = ids.indexOf(x.id); row = i > -1 ? i + 2 : 0; }
  if (row) sh.deleteRow(row);
  LNK_MEMO = null;
}

/* ---------- ชื่อ + ช่วยเหลือ ---------- */
function frName_(uid, users) {
  const u = (users || hkUsers_())[uid];
  if (u && (u.nick || u.name)) return u.nick || u.name;
  if (uid === props.getProperty('LINE_USER_ID')) return 'เจ้าของแมวกวัก';
  return 'เพื่อน';
}
const frPair_ = (x, y) => x < y ? [x, y] : [y, x];
const frIs_ = (rows, x, y) => { const p = frPair_(x, y); return rows.some(r => r.kind === 'fr' && r.a === p[0] && r.b === p[1]); };
function frUrl_(extra) { return hkUrl_('', '', extra); }

/** รหัสชวนของฉัน (สร้างครั้งแรก / ขอใหม่ = ลิงก์เก่าใช้ไม่ได้) */
function frCode_(uid, rows, renew) {
  let x = rows.find(r => r.kind === 'code' && r.a === uid);
  if (x && !renew) return x.d.code;
  const code = grpTok_().slice(0, 10);
  if (x) { x.d.code = code; lnkSave_(x, rows); }
  else rows.push(lnkSave_({ kind: 'code', a: uid, b: '', d: { code: code, at: stamp_() } }, rows));
  return code;
}

/* ---------- 🔔 แอด OA แล้วหรือยัง (ได้รับแจ้งเตือนไหม) ----------
 * รู้จาก: แอด/บล็อก (webhook follow/unfollow) · ทักแชท · ถามโปรไฟล์จาก LINE (ไม่เสียโควตา: 200 = เป็นเพื่อน OA, 404 = ยังไม่แอด/บล็อก)
 * เก็บในแคช 6 ชม. ไม่เก็บลงชีต */
/** 👥 เป็นเพื่อนกับ OA แมวกวักไหม (ถาม LINE /profile ฟรี: 200 = เพื่อน · 404 = ยังไม่แอด/บล็อก) · จำ 6 ชม. · ถามไม่ได้ = ถือว่าเป็นเพื่อน (ไม่ชวนผิด) */
function oaFriend_(uid) {
  const c = CacheService.getScriptCache(), hit = c.get('oa:' + uid);
  if (hit) return hit === '1';
  let on = true;
  try {
    const res = UrlFetchApp.fetch('https://api.line.me/v2/bot/profile/' + uid, { headers: { Authorization: 'Bearer ' + props.getProperty('LINE_TOKEN') }, muteHttpExceptions: true });
    if (res.getResponseCode() === 404) on = false; else if (res.getResponseCode() !== 200) return true;
  } catch (e) { return true; }
  frOaSet_(uid, on);
  return on;
}
function frOaSet_(uid, on) { if (uid) CacheService.getScriptCache().put('oa:' + uid, on ? '1' : '0', 21600); }
function frOa_(uids) {
  const cache = CacheService.getScriptCache(), list = [...new Set(uids.filter(Boolean))], out = {};
  const hit = list.length ? cache.getAll(list.map(u => 'oa:' + u)) : {};
  const need = [];
  list.forEach(u => { const v = hit['oa:' + u]; if (v != null) out[u] = v === '1'; else need.push(u); });
  const token = props.getProperty('LINE_TOKEN');
  if (need.length && token && token.indexOf('ใส่') !== 0) {
    try {
      const ask = need.slice(0, 30);
      const res = UrlFetchApp.fetchAll(ask.map(u => ({ url: 'https://api.line.me/v2/bot/profile/' + u, headers: { Authorization: 'Bearer ' + token }, muteHttpExceptions: true })));
      const put = {};
      res.forEach((r, i) => { const c = r.getResponseCode(); if (c === 200 || c === 404) { out[ask[i]] = c === 200; put['oa:' + ask[i]] = c === 200 ? '1' : '0'; } });
      if (Object.keys(put).length) cache.putAll(put, 21600);
    } catch (e) { console.warn('frOa: ' + e); }
  }
  return out;
}
/** ป้ายของเพื่อน: app = เคยเปิดเว็บ (มีแถวใน HkUsers) หรือเป็นเจ้าของ · oa = แอด OA แล้ว (true/false/null = ยังไม่รู้) */
function frTag_(x, users, oa) {
  x.app = !!users[x.uid] || x.uid === props.getProperty('LINE_USER_ID');
  x.oa = x.uid in oa ? oa[x.uid] : null;
  return x;
}

/* ---------- เพื่อน ---------- */
function frList_(uid, rows, users) {
  // 🏷 ชื่อเรียกที่เราตั้งเอง (เห็นคนเดียว · เก็บในแถว gacha ของเรา d.al) มาก่อนชื่อที่เพื่อนตั้ง
  const me = rows.find(r => r.kind === 'gacha' && r.a === uid), al = (me && me.d && me.d.al) || {};
  return rows.filter(r => r.kind === 'fr' && (r.a === uid || r.b === uid)).map(r => {
    const o = r.a === uid ? r.b : r.a, real = frName_(o, users);
    return { uid: o, name: al[o] || real, real: al[o] ? real : '', since: r.d.since || '' };
  }).sort((x, y) => x.name.localeCompare(y.name, 'th'));
}
/** คนที่เคยอยู่กลุ่มเดียวกัน (กลุ่มที่เปิดหาร) แต่ยังไม่ใช่เพื่อน */
function frSuggest_(uid, rows, users) {
  const c = grpCfg_(), out = {};
  Object.keys(c).forEach(gid => {
    const seen = c[gid].seen || {};
    if (!seen[uid]) return;
    Object.keys(seen).forEach(o => {
      if (o === uid || !/^U[0-9a-f]{4,32}$/.test(o) || frIs_(rows, uid, o)) return;
      const x = out[o] = out[o] || { uid: o, name: (users[o] && (users[o].nick || users[o].name)) || seen[o], groups: [] };
      if (c[gid].name && x.groups.length < 3) x.groups.push(c[gid].name);
    });
  });
  return Object.values(out).sort((x, y) => x.name.localeCompare(y.name, 'th')).slice(0, 30);
}
function frShareGroup_(x, y) {
  const c = grpCfg_();
  return Object.keys(c).some(g => (c[g].seen || {})[x] && (c[g].seen || {})[y]);
}

function frPeek_(me, p) {
  const code = String(p.code || '');
  if (!/^[A-Za-z0-9]{8,16}$/.test(code)) throw new Error('ลิงก์ชวนไม่ถูกต้อง');
  const rows = lnkRows_(), x = rows.find(r => r.kind === 'code' && r.d.code === code);
  if (!x) throw new Error('ลิงก์ชวนนี้หมดอายุแล้ว ขอลิงก์ใหม่จากเพื่อน');
  return { peek: { name: frName_(x.a), self: x.a === me.uid, already: x.a !== me.uid && frIs_(rows, me.uid, x.a) } };
}
function frAdd_(me, p) {
  const rows = lnkRows_();
  let o = '';
  if (p.code) {
    const x = rows.find(r => r.kind === 'code' && r.d.code === String(p.code));
    if (!x) throw new Error('ลิงก์ชวนนี้หมดอายุแล้ว ขอลิงก์ใหม่จากเพื่อน');
    o = x.a;
  } else {
    o = String(p.uid || '');
    if (!/^U[0-9a-f]{4,32}$/.test(o) || !frShareGroup_(me.uid, o)) throw new Error('เพิ่มได้เฉพาะคนที่เคยอยู่กลุ่มเดียวกัน หรือใช้ลิงก์ชวนของเพื่อน');
  }
  if (o === me.uid) throw new Error('นี่คือลิงก์ของคุณเอง ส่งให้เพื่อนกดแทนนะ');
  // 🤝 เพิ่มจากคนในกลุ่ม (ไม่มีลิงก์ชวน) = ส่งคำขอ อีกฝ่ายต้องกดรับก่อน (เจ้าของตัดสิน 3 ธ.ค. 2569) · ลิงก์ชวน/QR = เป็นเพื่อนทันทีเหมือนเดิม
  if (!p.code && !frIs_(rows, me.uid, o)) {
    const back = rows.find(r => r.kind === 'freq' && r.a === o && r.b === me.uid);
    if (!back) {
      if (!rows.some(r => r.kind === 'freq' && r.a === me.uid && r.b === o)) {
        if (rows.filter(r => r.kind === 'freq' && r.a === me.uid).length >= 30) throw new Error('ส่งคำขอค้างไว้เยอะแล้ว รอเพื่อนกดรับก่อนนะ');
        lnkSave_({ kind: 'freq', a: me.uid, b: o, d: { at: todayStr_() } }, rows);
        frNotifyCard_(o, frReqCard_(frName_(me.uid), false));
      }
      return { req: frName_(o) };
    }
    lnkDel_(back);   // อีกฝ่ายขอเรามาก่อน = กดรับไปในตัว
  }
  if (!frIs_(rows, me.uid, o)) {
    if (frList_(me.uid, rows, {}).length >= FR_MAX) throw new Error('มีเพื่อนครบ ' + FR_MAX + ' คนแล้ว');
    const pr = frPair_(me.uid, o);
    rows.push(lnkSave_({ kind: 'fr', a: pr[0], b: pr[1], d: { since: todayStr_(), by: me.uid } }, rows));
  }
  return { added: frName_(o) };
}
/** 🤝 รับ / ปฏิเสธคำขอเป็นเพื่อน */
function frReq_(me, p, ok) {
  const rows = lnkRows_(), o = String(p.uid || '');
  const x = rows.find(r => r.kind === 'freq' && r.a === o && r.b === me.uid);
  if (!x) throw new Error('ไม่พบคำขอนี้แล้ว');
  lnkDel_(x);
  if (!ok) return { msg: 'ปฏิเสธคำขอแล้ว' };
  const all = lnkRows_();
  if (!frIs_(all, me.uid, o)) {
    if (frList_(me.uid, all, {}).length >= FR_MAX) throw new Error('มีเพื่อนครบ ' + FR_MAX + ' คนแล้ว');
    const pr = frPair_(me.uid, o);
    lnkSave_({ kind: 'fr', a: pr[0], b: pr[1], d: { since: todayStr_(), by: o } }, all);
    frNotifyCard_(o, frReqCard_(frName_(me.uid), true));
  }
  return { msg: 'เป็นเพื่อนกับ ' + frName_(o) + ' แล้ว' };
}
function frDel_(me, p) {
  const rows = lnkRows_(), pr = frPair_(me.uid, String(p.uid || ''));
  const x = rows.find(r => r.kind === 'fr' && r.a === pr[0] && r.b === pr[1]);
  if (!x) throw new Error('ไม่ได้เป็นเพื่อนกันอยู่แล้ว');
  if (rows.some(r => r.kind === 'debt' && fdOpen_(r) && ((r.a === pr[0] && r.b === pr[1]) || (r.a === pr[1] && r.b === pr[0])))) throw new Error('ยังมียอดค้างกันอยู่ เคลียร์ให้จบก่อนค่อยลบเพื่อน');
  lnkDel_(x);
  return {};
}

/* ---------- 🔗 ค้างกัน (b ค้าง a) ---------- */
const fdPaid_ = (d, st) => (d.pays || []).filter(x => !st || x.st === st).reduce((s, x) => s + x.amtS, 0);
const fdLeft_ = r => r.d.status === 'forgiven' || r.d.status === 'reject' || r.d.status === 'back' ? 0 : Math.max(0, r.d.amtS - fdPaid_(r.d, 'ok'));   // back = เพื่อนตีกลับ รอแอปเจ้าของดึงคืน
const fdOpen_ = r => r.d.status === 'open' && fdLeft_(r) > 0;
function fdGet_(id, me, rows) {
  const r = rows.find(x => x.kind === 'debt' && x.id === String(id || ''));
  if (!r || (r.a !== me.uid && r.b !== me.uid)) throw new Error('ไม่พบรายการนี้');
  return r;
}
function fdView_(r, uid, users) {
  const lender = r.a === uid, d = r.d, o = lender ? r.b : r.a;
  return { id: r.id, dir: lender ? 'they' : 'me', with: { uid: o, name: frName_(o, users) }, title: d.title || '', amtS: d.amtS, date: d.date || '', due: d.due || '',
    leftS: fdLeft_(r), toldS: fdPaid_(d, 'told'), paidS: fdPaid_(d, 'ok'), status: d.status === 'open' && !fdLeft_(r) ? 'done' : d.status, byMe: d.by === uid,
    from: d.from || '', pays: (d.pays || []).map(x => ({ id: x.id, amtS: x.amtS, at: x.at, st: x.st, byMe: x.by === uid, slip: x.slip ? 1 : 0, via: x.via || '', chk: x.chk ? 1 : 0, auto: x.auto ? 1 : 0, why: x.why || '' })),
    ack: d.ack !== false,   // false = ส่งมาจากรายการเดิมของเพื่อน ยังไม่ได้ยืนยัน
    forgivenS: d.forgivenS || 0, closed: d.closed || '', sentAt: d.sentAt || '', ackAt: d.ackAt || '',   // แอปเจ้าหนี้จดรายจ่ายให้ถ้า "ไม่ทวงแล้ว" กดจากเว็บ
    src: d.by === uid && d.src ? { id: d.src.id, person: (d.src.doc && d.src.doc.person) || '' } : null };
}
/** 💳 เจ้าหนี้เคยรับรองลูกหนี้คนนี้ด้วยตัวเองแล้วอย่างน้อย 1 ครั้ง (จดเอง · กดถูกต้อง · กดได้รับเงิน) = เห็นบัญชีรับเงินได้ทุกครั้งต่อจากนั้น
 *  แมวปิดยอดให้เอง (auto) หรือยอดที่ลูกหนี้ส่งมาพร้อมรายการเก่า ไม่นับ */
function fdTrust_(r, rows) {
  return rows.some(x => x.kind === 'debt' && x.a === r.a && x.b === r.b && (x.d.by === r.a || x.d.ackAt || (x.d.pays || []).some(y => y.st === 'ok' && y.okAt && !y.auto)));
}
function fdList_(uid, rows, users) {
  const today = todayStr_();
  return rows.filter(r => r.kind === 'debt' && (r.a === uid || r.b === uid))
    .filter(r => fdOpen_(r) || fdPaid_(r.d, 'told') || daysBetween_(String(r.d.closed || r.d.date || today).slice(0, 10), today) <= 30)
    .map(r => Object.assign(fdView_(r, uid, users), r.a === uid && fdOpen_(r) && !fdTrust_(r, rows) ? { ask: 1 } : {})).sort((x, y) => String(y.date).localeCompare(String(x.date)));
}

function fdNew_(me, p, rows) {
  rows = rows || lnkRows_();
  const o = String(p.with || ''), amtS = Math.round(Number(p.amtS) || 0);
  if (!frIs_(rows, me.uid, o)) throw new Error('บันทึกได้เฉพาะกับเพื่อนในแมวกวัก');
  if (amtS <= 0 || amtS > 1e9) throw new Error('ยอดเงินไม่ถูกต้อง');
  const date = /^\d{4}-\d{2}-\d{2}$/.test(String(p.date || '')) ? p.date : todayStr_();
  const due = /^\d{4}-\d{2}-\d{2}$/.test(String(p.due || '')) ? p.due : '';
  const lender = p.dir === 'me' ? o : me.uid, borrower = lender === me.uid ? o : me.uid;
  const d = { title: String(p.title || '').trim().slice(0, 60), amtS: amtS, date: date, due: due, by: me.uid, status: 'open', pays: [] };
  if (p.from) d.from = String(p.from).slice(0, 20);
  if (p.src && p.src.id) {   // 🔗 มาจากรายการเดิมในแอป (เชื่อมชื่อ) = เก็บสำเนาไว้ดึงกลับได้ครบ + รอเพื่อนยืนยัน
    const doc = Object.assign({}, p.src.doc || {}); delete doc.thumb; delete doc.updated;
    if (JSON.stringify(doc).length > 20000) throw new Error('รายการเดิมใหญ่เกิน');
    d.sentAt = stamp_();
    d.src = { id: String(p.src.id).slice(0, 64), doc: doc, n: (Array.isArray(p.paid) ? p.paid : []).filter(x => Number(x.amtS) > 0).length };
    d.ack = false;
  }
  // 🔐 จดว่าเพื่อนค้างเรา = เพื่อนต้องกดยืนยันก่อนถึงนับในยอดของเขา (กันจดหนี้ปลอมให้คนอื่น) · จดว่าเราค้างเขา = นับทันที
  if (lender === me.uid) d.ack = false;
  // ทยอยคืนไปแล้ว: รับเฉพาะรายการที่ส่งมาจากของเดิมในแอป (src) · จดใหม่ส่งยอดคืนมาเองไม่ได้ (กันปิดทางปฏิเสธ)
  (p.src && Array.isArray(p.paid) ? p.paid : []).forEach(x => { const s = Math.round(Number(x.amtS) || 0); if (s > 0) d.pays.push({ id: grpTok_().slice(0, 8), amtS: s, at: String(x.at || date).slice(0, 10), by: lender, st: 'ok' }); });
  const r = lnkSave_({ kind: 'debt', a: lender, b: borrower, d: d }, rows);
  rows.push(r);
  if (p.notify !== false) frNotifyCard_(o, fdCard_('new', { name: frName_(me.uid), lend: lender === me.uid, amtS: amtS, title: d.title, due: due }));
  return r;
}
/** แจ้งคืน (ฝั่งคนยืม = รอยืนยัน · ฝั่งเจ้าหนี้ = ได้รับแล้ว) */
function fdPay_(me, p) {
  const rows = lnkRows_(), r = fdGet_(p.id, me, rows);
  if (!fdOpen_(r)) throw new Error('รายการนี้จบแล้ว');
  const lender = r.a === me.uid, room = fdLeft_(r) - (lender ? 0 : fdPaid_(r.d, 'told'));
  if (lender && r.d.ack === false) throw new Error('รอ ' + frName_(r.b) + ' ยืนยันรายการนี้ก่อน จึงบันทึกการคืนได้');
  const amtS = p.amtS ? Math.round(Number(p.amtS)) : room;
  if (!(amtS > 0) || amtS > room) throw new Error(room > 0 ? 'ยอดเกินที่ค้างอยู่ (เหลือ ' + grpB_(room) + ')' : 'แจ้งคืนครบแล้ว รอเพื่อนยืนยัน');
  r.d.pays = r.d.pays || [];
  const pay = { id: grpTok_().slice(0, 8), amtS: amtS, at: todayStr_(), by: me.uid, st: lender ? 'ok' : 'told', via: p.via === 'cash' ? 'cash' : p.via === 'transfer' || p.slip ? 'transfer' : '' };
  let v = null;
  if (p.__bytes && !lender && pay.via !== 'cash') {   // 🧾 แนบสลิป + 🔍 แมวตรวจแบบเดียวกับหารในกลุ่ม (BACKEND 90 · เจ้าของสั่ง 22 ธ.ค. 2569) · อ่าน AI นอกล็อกแล้วใน fdPrep_
    v = p.__slip ? fdVerdict_(r, me, amtS, p) : { ok: false, why: p.__noai ? 'ไม่ได้ให้ AI ตรวจสลิป' : 'วันนี้แมวตรวจสลิปครบแล้ว' };
    pay.slip = hkFolder_('สลิปคืนเพื่อน').createFile(Utilities.newBlob(p.__bytes, 'image/jpeg', todayStr_() + '_' + String(r.d.title || 'คืน').slice(0, 20) + '_' + pay.id + '.jpg')).getId();
    pay.h = p.__hash || ''; pay.r = String((p.__slip && p.__slip.ref) || '').replace(/\s/g, '');
    if (v.ok) pay.chk = 1; else { pay.why = String(v.why || '').slice(0, 120); if (v.from) pay.fr = v.from; if (v.to) pay.to = v.to; }
    if (v.ok && !hkManual_(r.a) && !(r.d.ack === false && r.d.by === me.uid)) { pay.st = 'ok'; pay.auto = 1; pay.okAt = todayStr_(); }   // ✋ คนให้ยืมตั้ง "ยืนยันเองทุกใบ" หรือยังไม่รับรายการนี้ = รอเขากด
  }
  r.d.pays.push(pay);
  if (!fdLeft_(r)) r.d.closed = todayStr_();
  lnkSave_(r, rows);
  if (!lender) frNotifyCard_(r.a, fdCard_(pay.auto ? 'auto' : 'told', { name: frName_(me.uid), amtS: amtS, title: (r.d.title || '') + (pay.via === 'cash' ? ' · คืนเงินสด' : pay.chk ? ' · สลิปตรง' : pay.slip ? ' · โอนแล้ว แนบสลิป' : pay.via === 'transfer' ? ' · โอนแล้ว' : ''), leftS: fdLeft_(r) }));
  let gacha = null;   // 🎰 คืนเงินเพื่อน = ลุ้นตั๋ววันละครั้ง
  if (!lender) { try { if (r.d.due && todayStr_() <= r.d.due && amtS === room) gachaStat_(me.uid, { ontime: 1 }); gacha = gachaChance_(me.uid, 'friend'); } catch (e) { console.warn('gacha: ' + e); } }
  return { msg: lender ? 'บันทึกว่าได้รับ ' + grpB_(amtS) + ' แล้ว' : pay.auto ? '✅ แมวตรวจสลิปแล้ว คืน ' + grpB_(amtS) + ' เรียบร้อย' : 'แจ้งคืน ' + grpB_(amtS) + ' แล้ว รอเพื่อนยืนยัน' + (pay.why ? ' · ' + pay.why : ''), auto: !!pay.auto, why: pay.why || '', gacha: gacha };
}
/** 🔍 อ่านสลิปแจ้งคืนด้วย AI ก่อนเข้าล็อก (เว็บ hk_fr · แอปเจ้าของ/ผู้ใช้ money_fr) · นับรวมโควตาสลิปวันละ 20 รูป/คน */
function fdPrep_(me, p) {
  if (String(p.op || '') !== 'pay' || !p.slip || p.via === 'cash') return;
  const r = fdGet_(p.id, me, lnkRows_());
  if (r.b !== me.uid || !fdOpen_(r)) return;   // เฉพาะคนยืมที่ยังค้าง (กันใช้เป็นช่องอ่านรูปฟรี)
  p.__bytes = Utilities.base64Decode(String(p.slip).replace(/^data:[^,]*,/, ''));
  if (p.__bytes.length > 4 * 1024 * 1024) throw new Error('รูปสลิปใหญ่เกินไป');
  p.__hash = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, p.__bytes).map(x => ((x + 256) % 256).toString(16).padStart(2, '0')).join('').slice(0, 32);
  if (!aiOk_(me.uid)) { p.__noai = 1; return; }
  if (adminOff_(me.uid)) return;
  if (me.uid !== props.getProperty('LINE_USER_ID')) { try { aiReserveOk_(); } catch (e) { return; } }
  if (aiTake_('hks:' + me.uid.slice(-16) + todayStr_(), 20)) p.__slip = hkSlipRead_(p.__bytes) || { kind: '' };
}
const fdGid_ = r => 'fr:' + String(r.a).slice(-12);   // 🔐 ชื่อที่เรียนรู้จากการยืนยัน ใช้ได้เฉพาะกับคนให้ยืมคนนั้น (หลักเดียวกับชื่อรายกลุ่ม)
function fdVerdict_(r, me, amtS, p) {
  const nm = frName_(r.a), b = { gid: fdGid_(r), members: [], payer: { uid: r.a, name: nm } };
  const v = hkSlipVerdict_(p.__slip, amtS, r.d.date || todayStr_(), p.__hash, hkPayeeOf_(b), hkSenderOf_(me.uid, frName_(me.uid), r.a, b));
  if (v.why) v.why = v.why.replace('ยอดที่ต้องจ่าย', 'ยอดที่แจ้งคืน').replace('เก่ากว่าบิล', 'เก่ากว่ารายการยืม').replace(/คนจ่ายก่อน/g, nm);
  return v;
}
/** 🔁 สลิปนี้เคยใช้แจ้งคืนเพื่อนแล้วไหม (รวมที่เคยถูกตีกลับ) · hkSlipVerdict_ เรียก = กันเอาสลิปเดียวใช้ทั้งในกลุ่มและกับเพื่อน */
function fdSlipUsed_(hash, ref) {
  return lnkRows_().some(r => r.kind === 'debt' && (r.d.pays || []).concat(r.d.rejS || []).some(x => (hash && x.h === hash) || (ref && x.r === ref)));
}
/** 🧾 ดูสลิปที่แนบตอนแจ้งคืน (เฉพาะสองคนในรายการ) */
function fdSlip_(me, p) {
  const r = fdGet_(p.id, me, lnkRows_()), x = (r.d.pays || []).find(y => y.slip && (!p.pid || y.id === p.pid));
  if (!x) throw new Error('รายการนี้ไม่มีสลิป');
  return { data: Utilities.base64Encode(DriveApp.getFileById(x.slip).getBlob().getBytes()) };
}
/** เจ้าหนี้ยืนยันว่าได้รับ (ทุกยอดที่แจ้งมา หรือ pid เดียว) · no = ยังไม่ได้รับ */
function fdOk_(me, p) {
  const rows = lnkRows_(), r = fdGet_(p.id, me, rows);
  if (r.a !== me.uid) throw new Error('เฉพาะคนให้ยืมยืนยันได้');
  const list = (r.d.pays || []).filter(x => (x.st === 'told' && (!p.pid || x.id === p.pid)) || (p.no && p.pid && x.id === p.pid && x.auto));   // ↩️ ที่แมวปิดยอดให้ = คนให้ยืมบอก "ยังไม่ได้รับ" ได้
  if (!list.length) throw new Error('ไม่มียอดที่รอยืนยัน');
  if (p.no) {
    r.d.pays = r.d.pays.filter(x => list.indexOf(x) < 0); delete r.d.closed;
    r.d.rejS = (r.d.rejS || []).concat(list.filter(x => x.h || x.r).map(x => ({ h: x.h || '', r: x.r || '' }))).slice(-10);   // ส่งสลิปเดิมซ้ำได้ แต่แมวไม่ปิดยอดให้เอง
  } else {
    list.forEach(x => { x.st = 'ok'; x.okAt = todayStr_(); });
    const pb = { gid: fdGid_(r), members: [], payer: { uid: r.a, name: frName_(r.a) } };
    list.forEach(x => {   // 🧾 คนให้ยืมยืนยันแล้ว = จำชื่อในสลิป ครั้งหน้าแมวตรวจผ่านเอง (แบบ hkOk_)
      try {
        if (x.to) { if (!String(hkUser_(r.a).acctName || '').trim()) hkUserSave_(r.a, { acctName: hkSndClean_(x.to) }); else if (!hkNameHit_(hkPayeeOf_(pb).names, x.to)) hkSndLearn_(r.a, x.to, '*'); }
        if (x.fr) hkSndLearn_(r.b, x.fr, pb.gid);
      } catch (e) { console.warn('fd learn: ' + e); }
      delete x.to; delete x.fr; delete x.why;
    });
  }
  if (!fdLeft_(r)) r.d.closed = todayStr_();
  lnkSave_(r, rows);
  if (p.no) frNotifyCard_(r.b, fdCard_('no', { name: frName_(me.uid), amtS: list.reduce((s, x) => s + x.amtS, 0), title: r.d.title }));
  return { msg: p.no ? 'แจ้งเพื่อนว่ายังไม่ได้รับแล้ว' : 'ยืนยันรับ ' + grpB_(list.reduce((s, x) => s + x.amtS, 0)) + ' แล้ว' };
}
function fdForgive_(me, p) {
  const rows = lnkRows_(), r = fdGet_(p.id, me, rows);
  if (r.a !== me.uid) throw new Error('เฉพาะคนให้ยืม');
  if (!fdOpen_(r)) throw new Error('รายการนี้จบแล้ว');
  if (fdPaid_(r.d, 'told')) throw new Error(frName_(r.b) + ' แจ้งคืน ' + grpB_(fdPaid_(r.d, 'told')) + ' ไว้ ยืนยันหรือแจ้งว่ายังไม่ได้รับก่อน');
  r.d.status = 'forgiven'; r.d.forgivenS = fdLeft_({ d: Object.assign({}, r.d, { status: 'open' }) }); r.d.closed = todayStr_();
  lnkSave_(r, rows);
  return { msg: 'ไม่ทวงแล้ว ' + grpB_(r.d.forgivenS), forgivenS: r.d.forgivenS };
}
/** อีกฝั่ง "ไม่ใช่ของฉัน" · คนสร้างลบได้ถ้ายังไม่มีใครแจ้งคืน */
function fdReject_(me, p) {
  const rows = lnkRows_(), r = fdGet_(p.id, me, rows);
  if (r.d.by === me.uid) {
    if ((r.d.pays || []).some(x => x.by !== me.uid)) throw new Error('เพื่อนแจ้งคืนมาแล้ว ลบไม่ได้');
    lnkDel_(r);
    return { msg: 'ลบรายการแล้ว' };
  }
  if (r.d.ack === false && !r.d.src) {   // 📨 รายการที่เพื่อนจดว่าเราค้าง แต่เรายังไม่ยืนยัน = ปฏิเสธได้เสมอ
    r.d.status = 'reject'; r.d.closed = todayStr_();
    lnkSave_(r, rows);
    try { fdLog_(me.uid, r.d.by, 'back', [{ title: r.d.title, amtS: r.d.amtS }]); } catch (e) {}
    frNotifyCard_(r.d.by, fdCard_('reject', { name: frName_(me.uid), amtS: r.d.amtS, title: r.d.title }));
    return { msg: 'แจ้งเพื่อนแล้วว่าไม่ใช่ของคุณ' };
  }
  if (r.d.src && r.d.ack === false) {   // 🔗 รายการที่เพื่อนส่งมาจากของเดิม = ตีกลับ แอปเจ้าของดึงคืนเป็นของส่วนตัวเอง (ยอดไม่หาย)
    r.d.status = 'back'; r.d.closed = todayStr_();
    lnkSave_(r, rows);
    try { fdLog_(me.uid, r.d.by, 'back', [{ title: r.d.title, amtS: r.d.amtS }]); } catch (e) {}
    frNotifyCard_(r.d.by, fdCard_('back', { name: frName_(me.uid), amtS: r.d.amtS, title: r.d.title }));
    return { msg: 'ตีกลับแล้ว แจ้ง ' + frName_(r.d.by) + ' ให้แล้ว' };
  }
  if ((r.d.pays || []).some(x => x.st === 'ok')) throw new Error('มีการคืนเงินไปแล้ว ปฏิเสธไม่ได้');
  r.d.status = 'reject'; r.d.closed = todayStr_();
  lnkSave_(r, rows);
  frNotifyCard_(r.d.by, fdCard_('reject', { name: frName_(me.uid), amtS: r.d.amtS, title: r.d.title }));
  return { msg: 'แจ้งเพื่อนแล้วว่าไม่ใช่ของคุณ' };
}

/* ---------- 🔗 เชื่อมชื่อในค้างกันกับเพื่อน: ส่ง / ยืนยัน / ดึงกลับ ---------- */
const frIsOwner_ = me => me && me.uid === props.getProperty('LINE_USER_ID');
/** ส่งรายการเดิม (ที่ยังค้าง) ให้เพื่อนเห็น · ทีละชุด แจ้งเพื่อน 1 ข้อความ · เจ้าของระบบ: ลบเอกสารเดิมในแท็บ Owe ให้ (ผู้ใช้ลบในไดรฟ์ของตัวเองเอง) */
/** 📜 ประวัติการส่ง/ยืนยันระหว่างเพื่อน (แท็บ Link kind 'flog') · เก็บ 60 รายการล่าสุดต่อคนส่ง */
function fdLog_(by, to, ev, list) {
  const items = (list || []).slice(0, 20).map(x => ({ t: String(x.title || '').slice(0, 40), s: Math.round(Number(x.amtS) || 0) }));
  lnkSave_({ kind: 'flog', a: by, b: to, d: { at: stamp_(), ev: ev, items: items } });
  const mine = lnkRows_().filter(r => r.kind === 'flog' && r.a === by);
  if (mine.length > 60) mine.sort((x, y) => String(x.d.at).localeCompare(String(y.d.at))).slice(0, mine.length - 60).sort((x, y) => y._row - x._row).forEach(r => lnkDel_(r));
}
function fdLogView_(uid, rows, users) {
  return rows.filter(r => r.kind === 'flog' && (r.a === uid || r.b === uid)).map(r => ({ at: r.d.at || '', ev: r.d.ev, byMe: r.a === uid, with: { uid: r.a === uid ? r.b : r.a, name: frName_(r.a === uid ? r.b : r.a, users) }, items: r.d.items || [] }))
    .sort((x, y) => String(y.at).localeCompare(String(x.at))).slice(0, 40);
}
function fdShare_(me, body) {
  const rows = lnkRows_(), o = String(body.with || ''), items = Array.isArray(body.items) ? body.items.slice(0, 50) : [];
  if (!frIs_(rows, me.uid, o)) throw new Error('ต้องเป็นเพื่อนกันในแมวกวักก่อน');
  if (!items.length) throw new Error('ไม่มีรายการที่จะส่ง');
  const already = {}; rows.forEach(r => { if (r.kind === 'debt' && r.d.src) already[r.d.src.id] = r.id; });
  const shared = [];
  items.forEach(it => {
    const src = it && it.src; if (!src || !src.id || already[src.id]) return;   // ส่งซ้ำ = ข้าม (กันยอดซ้ำ)
    const doc = src.doc || {};
    if (doc.gbill || doc.splitId) return;
    const r = fdNew_(me, { with: o, dir: it.dir === 'me' ? 'me' : 'they', amtS: it.amtS, title: it.title, date: it.date, due: it.due, paid: it.paid, from: 'app', notify: false, src: src }, rows);
    shared.push({ srcId: src.id, linkId: r.id, amtS: r.d.amtS - fdPaid_(r.d, 'ok') });
  });
  if (shared.length) { try { fdLog_(me.uid, o, 'sent', items.filter(it => it && it.src && shared.some(x => x.srcId === it.src.id))); } catch (e) { console.warn('flog: ' + e); } }
  if (shared.length && body.notify !== false) frNotifyCard_(o, fdCard_('share', { name: frName_(me.uid), n: shared.length, amtS: shared.reduce((s, x) => s + x.amtS, 0), items: items.filter(it => it && it.src && shared.some(x => x.srcId === it.src.id)).map(it => ({ t: it.title, s: Math.round(Number(it.amtS) || 0) })) }));
  const out = { msg: shared.length ? 'ส่งให้เพื่อนแล้ว ' + shared.length + ' รายการ รอยืนยัน' : 'ไม่มีรายการใหม่ที่ส่งได้', shared: shared };
  if (frIsOwner_(me) && body.delOwe && shared.length) { oweDelete_(shared.map(x => x.srcId)); out.docs = oweAll_(); }
  return out;
}
function fdAck_(me, body) {
  const rows = lnkRows_(), ids = [].concat(body.ids || []).map(String), acked = [];
  let n = 0;
  rows.filter(r => r.kind === 'debt' && ids.indexOf(r.id) > -1 && (r.a === me.uid || r.b === me.uid) && r.d.by !== me.uid && (r.d.ack === false || (r.a === me.uid && !r.d.ackAt)))
    .forEach(r => { r.d.ack = true; r.d.ackAt = todayStr_(); lnkSave_(r, rows); n++; acked.push(r); });
  const byWho = {}; acked.forEach(r => { (byWho[r.d.by] = byWho[r.d.by] || []).push({ title: r.d.title, amtS: r.d.amtS }); });
  Object.keys(byWho).forEach(u => { try { fdLog_(me.uid, u, 'ack', byWho[u]); } catch (e) {} });
  return { msg: n ? 'ยืนยันแล้ว ' + n + ' รายการ' : 'ไม่มีรายการรอยืนยัน' };
}
/** ดึงกลับ: เฉพาะรายการที่เราส่งเอง และเพื่อนยังไม่ได้แจ้งคืน/ยืนยันอะไร · คืนเอกสารเดิมพร้อมยอดที่เรารับคืนหลังส่ง */
function fdUnshare_(me, body) {
  const rows = lnkRows_(), ids = [].concat(body.ids || []).map(String), restore = [], gone = [], pulled = {};
  let skipped = 0;
  rows.filter(r => r.kind === 'debt' && ids.indexOf(r.id) > -1 && r.d.by === me.uid && r.d.src).forEach(r => {
    const other = r.a === me.uid ? r.b : r.a;
    if ((r.d.pays || []).some(x => x.by === other) || (r.d.ack !== false && r.d.status !== 'back') || r.d.status === 'forgiven') { skipped++; return; }
    const doc = JSON.parse(JSON.stringify(r.d.src.doc || {}));
    doc.id = r.d.src.id; doc.kind = 'debt';
    const extra = (r.d.pays || []).filter(x => x.st === 'ok').slice(r.d.src.n || 0);
    if (extra.length) doc.payments = (doc.payments || []).concat(extra.map(x => ({ id: x.id, date: x.at, amount: x.amtS / 100, via: 'โอน' })));
    if (r.d.status === 'back') doc.note = ((doc.note ? doc.note + ' · ' : '') + frName_(other) + ' แจ้งว่าไม่ใช่ของเขา').slice(0, 300);
    doc.status = oweLeftS_(doc) ? 'open' : 'done';
    restore.push(doc); gone.push(r); (pulled[other] = pulled[other] || []).push({ title: r.d.title, amtS: r.d.amtS });
  });
  // 🛡 บันทึกกลับเข้าค้างกันก่อน แล้วค่อยลบจากที่แชร์ (เดิมลบก่อน ถ้าบันทึกพลาด = รายการหาย)
  if (frIsOwner_(me) && restore.length) oweSave_(restore);
  gone.sort((x, y) => y._row - x._row).forEach(r => lnkDel_(r));
  Object.keys(pulled).forEach(u => { try { fdLog_(me.uid, u, 'pull', pulled[u]); } catch (e) {} });   // ลบจากล่างขึ้นบน แถวไม่เลื่อนทับกัน
  const out = { msg: restore.length ? 'ดึงกลับเป็นของส่วนตัวแล้ว ' + restore.length + ' รายการ' + (skipped ? ' · อีก ' + skipped + ' รายการเพื่อนยืนยัน/แจ้งคืนแล้ว อยู่กับเพื่อนต่อ' : '') : (skipped ? 'ดึงกลับไม่ได้ เพื่อนยืนยันหรือแจ้งคืนแล้ว' : 'ไม่มีรายการที่ดึงกลับได้'), restore: restore, skipped: skipped };
  if (frIsOwner_(me) && restore.length) out.docs = oweAll_();
  return out;
}

/** แจ้งเตือนส่วนตัว (push 1 ข้อความ = 1 โควตา) · ส่งไม่ถึงถ้าเพื่อนยังไม่ได้แอด OA ก็ไม่เป็นไร */
function frNotify_(uid, text) {
  if (!uid || props.getProperty('FR_NOTIFY') === '0') return;
  // 🔐 กันสแปม/เปลืองโควตา: ส่งหาคนเดียวกันไม่เกินวันละ 6 ข้อความ
  const c = CacheService.getScriptCache(), ck = 'frn:' + uid.slice(-16) + todayStr_(), n = Number(c.get(ck) || 0);
  if (n >= 6) return;
  c.put(ck, String(n + 1), 86400);
  const gk = 'frnAll:' + todayStr_(), g = Number(c.get(gk) || 0);   // 🔐 รวมทั้งระบบไม่เกินวันละ 120 ข้อความ (กันโควตาหมด)
  if (g >= 120) { try { clientErr_({ page: 'Friend.gs', msg: 'frNotify เกินเพดานรายวัน' }, 'server'); } catch (e) {} return; }
  c.put(gk, String(g + 1), 86400);
  try {
    PUSH_KIND = 'friend'; line_('push', { to: uid, messages: [{ type: 'text', text: '🐱 ' + String(text).slice(0, 900), quickReply: { items: [{ type: 'action', action: { type: 'uri', label: 'เปิดดู', uri: frUrl_('fr=1') } }] } }] });
    CacheService.getScriptCache().remove('quota');
  } catch (e) { console.warn('frNotify: ' + e); }
}

/* ---------- หน้าเพื่อน ---------- */
function frHome_(me, extra) {
  const rows = lnkRows_(), users = hkUsers_();
  const code = frCode_(me.uid, rows, false);
  const debts = fdList_(me.uid, rows, users);
  const friends = frList_(me.uid, rows, users), suggest = frSuggest_(me.uid, rows, users);
  const oa = frOa_(friends.map(x => x.uid).concat(suggest.slice(0, 10).map(x => x.uid)));
  friends.forEach(x => frTag_(x, users, oa)); suggest.forEach(x => frTag_(x, users, oa));
  const tag = {}; friends.forEach(x => { tag[x.uid] = x; });
  debts.forEach(d => { const t = tag[d.with.uid]; d.with.app = t ? t.app : !!users[d.with.uid]; d.with.oa = t ? t.oa : null; });
  const reqIn = rows.filter(r => r.kind === 'freq' && r.b === me.uid).map(r => ({ uid: r.a, name: frName_(r.a, users), at: r.d.at || '' }));
  const sent = {}; rows.filter(r => r.kind === 'freq' && r.a === me.uid).forEach(r => { sent[r.b] = 1; });
  suggest.forEach(x => { if (sent[x.uid]) x.sent = true; });
  return Object.assign({ fr: { code: code, url: frUrl_('f=' + code), oaUrl: FR_OA_URL, name: frName_(me.uid, users), friends: friends, suggest: suggest, debts: debts, reqIn: reqIn, log: fdLogView_(me.uid, rows, users) } }, extra || {});
}
/** สรุปสั้นในหน้าแรกของเว็บ */
function frBrief_(uid) {
  const rows = lnkRows_().filter(r => (r.kind === 'debt' || r.kind === 'fr') && (r.a === uid || r.b === uid));
  const all = rows.filter(r => r.kind === 'debt' && fdOpen_(r)), pend = all.filter(r => r.d.ack === false && r.d.by !== uid);
  const open = all.filter(r => pend.indexOf(r) < 0);   // รายการที่เพื่อนส่งมาแต่เรายังไม่ยืนยัน ไม่นับในยอดหัว
  return { n: rows.filter(r => r.kind === 'fr').length, getS: open.filter(r => r.a === uid).reduce((s, r) => s + fdLeft_(r), 0), oweS: open.filter(r => r.b === uid).reduce((s, r) => s + fdLeft_(r), 0),
    wait: open.filter(r => r.a === uid && fdPaid_(r.d, 'told')).length, pend: pend.length, req: lnkRows_().filter(r => r.kind === 'freq' && r.b === uid).length };
}

/** เส้นทางเดียวกันของเว็บและแอป */
function frRoute_(a, me, body) {
  switch (a) {
    case 'friends':  return frHome_(me);
    case 'peek':     return frPeek_(me, body);
    case 'add':      { const r = frAdd_(me, body); return frHome_(me, { msg: r.req ? 'ส่งคำขอถึง ' + r.req + ' แล้ว รอเขากดรับ' : 'เป็นเพื่อนกับ ' + r.added + ' แล้ว' }); }
    case 'accept':   return frHome_(me, frReq_(me, body, true));
    case 'decline':  return frHome_(me, frReq_(me, body, false));
    case 'del':      frDel_(me, body); return frHome_(me, { msg: 'ลบเพื่อนแล้ว' });
    case 'code':     frCode_(me.uid, lnkRows_(), true); return frHome_(me, { msg: 'ขอลิงก์ใหม่แล้ว ลิงก์เก่าใช้ไม่ได้' });
    case 'new':      fdNew_(me, body); return frHome_(me, { msg: 'บันทึกแล้ว แจ้งเพื่อนให้แล้ว' });
    case 'pay':      return frHome_(me, fdPay_(me, body));
    case 'ok':       return frHome_(me, fdOk_(me, body));
    case 'slip':     return fdSlip_(me, body);
    case 'payto':    { const rows = lnkRows_(), r = fdGet_(body.id, me, rows); if (r.b !== me.uid || !fdOpen_(r)) throw new Error('ดูช่องทางรับเงินได้เฉพาะรายการที่คุณยังค้างเขา'); if (!fdTrust_(r, rows)) return { pay: {}, wait: true, who: frName_(r.a), url: frUrl_('fr=1') }; return { pay: hkPayInfo_(r.a) }; }   // 💳 โอนคืนเพื่อน: บัญชี/QR ของเจ้าหนี้ · 🔐 เจ้าหนี้ต้องกด "ถูกต้อง" ครั้งแรกครั้งเดียว (กันจดยอดเล็ก ๆ เพื่อดูดเลขเพื่อน)
    case 'forgive':  return frHome_(me, fdForgive_(me, body));
    case 'reject':   return frHome_(me, fdReject_(me, body));
    case 'share':    return frHome_(me, fdShare_(me, body));     // 🔗 ส่งรายการเดิมในค้างกันให้เพื่อนเห็น (เชื่อมชื่อ)
    case 'ack':      return frHome_(me, fdAck_(me, body));       // เพื่อนยืนยันรายการที่ส่งมา
    case 'unshare':  return frHome_(me, fdUnshare_(me, body));   // ดึงกลับเป็นของส่วนตัว
    default: throw new Error('unknown action');
  }
}

/* ---------- แอปของเจ้าของ ---------- */
function frOwner_() {
  const uid = props.getProperty('LINE_USER_ID');
  if (!uid) throw new Error('ยังไม่รู้จักบัญชี LINE ของคุณ ทักแชทแมวกวักก่อน 1 ครั้ง');
  return { uid: uid };
}
/** ย้าย "ค้างกัน" เดิมในแอป (แท็บ Owe) ไปเป็นรายการที่ลิงก์กับเพื่อน · ยอดที่คืนแล้วติดไปด้วย */
function frLinkOwe_(body) {
  const me = frOwner_(), docs = oweAll_(), d = docs.find(x => x.id === String(body.id || '') && x.kind === 'debt');
  if (!d) throw new Error('ไม่พบรายการนี้');
  if (d.status === 'forgiven') throw new Error('รายการนี้ไม่ทวงแล้ว');
  if (d.gbill || d.splitId) throw new Error('รายการนี้มาจากบิลหาร เพื่อนเห็นในบิลอยู่แล้ว');   // กันยอดซ้ำ 2 ที่
  const S = v => grpS_(v);
  const paid = (d.payments || []).map(x => ({ amtS: S(x.amount), at: x.date || '' })).filter(x => x.amtS > 0);
  if (S(d.amount) - paid.reduce((s, x) => s + x.amtS, 0) <= 0) throw new Error('รายการนี้คืนครบแล้ว');
  fdNew_(me, { with: body.with, dir: d.dir === 'me' ? 'me' : 'they', amtS: S(d.amount), title: d.title || '', date: d.date || '', due: d.due || '', paid: paid, from: 'app', notify: body.notify !== false, src: { id: d.id, doc: d } });   // src = ยอดที่คืนแล้วติดไปด้วย + ดึงกลับได้ (เดิมเพื่อนโดนเก็บเต็ม)
  oweDelete_([d.id]);
  return frHome_(me, { msg: 'ลิงก์กับเพื่อนแล้ว', docs: oweAll_() });
}

/** แชทส่วนตัวจากคนที่ไม่ใช่เจ้าของ (แอด OA / ทักมา) → ตอบต้อนรับ หรือวิธีใช้ (ปุ่ม "วิธีใช้" ในเมนู) + ปุ่มเปิดเว็บ (reply ไม่เสียโควตา) */
/* ===================== 🐱 การ์ด OA (แบบ Flaggy: หัวเรื่องหนา · ขั้นตอนเป็นข้อ · ปุ่มใหญ่) · ตอบกลับ = ไม่เสียโควตา ===================== */
const OA_C = { ink: '#1c1f1c', mute: '#6b6f69', acc: '#c8551d', line: '#ececea', soft: '#f6f3ee' };
const OA_ID = '@912spdex';
const oaT_ = (text, o) => Object.assign({ type: 'text', text: String(text), wrap: true, color: OA_C.ink, size: 'sm' }, o || {});
const oaBtn_ = (label, action, primary) => ({ type: 'button', style: primary ? 'primary' : 'secondary', color: primary ? OA_C.ink : undefined, height: 'md', action: Object.assign({ label: label }, action) });
/** การ์ดขั้นตอน 1 2 3 (เพิ่มเข้ากลุ่ม · ต้อนรับ) */
const oaHero_ = k => k ? { type: 'image', url: HK_WEB + 'oa-' + k + '.png?v=3', size: 'full', aspectRatio: '1040:540', aspectMode: 'cover' } : undefined;   // ภาพหัวการ์ด (แมวลายเส้นเดิม)
function oaStepsFlex_(alt, title, sub, steps, note, buttons, hero) {
  return { type: 'flex', altText: alt, contents: { type: 'bubble', size: 'mega', hero: oaHero_(hero),
    body: { type: 'box', layout: 'vertical', spacing: 'md', paddingAll: '20px', contents: [
      { type: 'box', layout: 'horizontal', alignItems: 'center', spacing: 'md', contents: [
        ...(hero ? [] : [{ type: 'image', url: HK_WEB + 'jod.png?v=261', size: '52px', aspectRatio: '1:1', flex: 0 }]),
        { type: 'box', layout: 'vertical', contents: [oaT_(title, { weight: 'bold', size: 'xl' }), ...(sub ? [oaT_(sub, { size: 'xs', color: OA_C.mute })] : [])] }] },
      { type: 'separator', color: OA_C.line },
      ...steps.map((t, i) => ({ type: 'box', layout: 'horizontal', spacing: 'md', contents: [
        oaT_(String(i + 1), { weight: 'bold', color: OA_C.acc, size: 'md', flex: 0 }), oaT_(t, { size: 'md' })] })),
      ...(note ? [oaT_(note, { size: 'xs', color: OA_C.mute, margin: 'md' })] : [])] },
    footer: buttons && buttons.length ? { type: 'box', layout: 'vertical', spacing: 'sm', paddingAll: '16px', contents: buttons } : undefined } };
}
/** การ์ดคำสั่ง: หมวด [ไอคอน หัวข้อ, [[คำสั่ง, คำอธิบาย]]] */
function oaHelpFlex_(alt, title, sub, sections, buttons, hero) {
  const body = [oaT_(title, { weight: 'bold', size: 'xl' }), ...(sub ? [oaT_(sub, { size: 'xs', color: OA_C.mute })] : [])];
  sections.forEach(([head, rows], i) => {
    body.push({ type: 'separator', color: OA_C.line, margin: 'lg' });
    body.push(oaT_(head, { weight: 'bold', color: OA_C.acc, margin: 'lg' }));
    rows.forEach(([cmd, desc]) => body.push({ type: 'box', layout: 'vertical', margin: 'md', contents: [oaT_(cmd, { weight: 'bold', size: 'md' }), oaT_(desc, { size: 'sm', color: OA_C.mute })] }));
  });
  return { type: 'flex', altText: alt, contents: { type: 'bubble', size: 'mega', hero: oaHero_(hero),
    body: { type: 'box', layout: 'vertical', paddingAll: '20px', contents: body },
    footer: buttons && buttons.length ? { type: 'box', layout: 'vertical', spacing: 'sm', paddingAll: '16px', contents: buttons } : undefined } };
}
const OA_SHARE = { type: 'uri', uri: 'https://line.me/R/nv/recommendOA/' + OA_ID };
/** ➕ วิธีเพิ่มแมวกวักเข้ากลุ่ม (#3 บัตรเชิญปาร์ตี้) */
function oaAddGroupFlex_(isOwner) {
  return oaCard_({ theme: 'peach', hero: '3', alt: 'วิธีเพิ่มแมวกวักเข้ากลุ่ม', kicker: 'บัตรเชิญ', title: 'ส่งบัตรเชิญให้แมวกวักเข้าแก๊ง', sub: '1 กลุ่ม = 1 วงหาร เพื่อนไม่ต้องแอดก็ใช้ได้',
    body: [{ t: 'list', r: ['เปิดกลุ่มที่จะหารด้วยกัน', 'กด ≡ มุมขวาบน แล้วกด "เชิญ"', 'เลือก แมวกวัก แล้วกดเชิญ', 'ใครก็ได้พิมพ์ "เปิดหาร" แล้วพิมพ์ "หาร"'] }, { t: 'note', x: 'กลุ่มหนึ่งมีบอทได้ตัวเดียว มีบอทอื่นอยู่ต้องเชิญออกก่อน · แอดแมวกวักไว้จะได้แจ้งเตือนตอนมีบิล' }],
    btns: [{ label: 'แชร์แมวกวักให้เพื่อน', action: OA_SHARE }] });
}
/** 👋 ต้อนรับคนแอดใหม่ (#1 บัตรสมาชิกทองคำ) */
function oaWelcomeFlex_() {
  return oaCard_({ theme: 'night', hero: '1', alt: 'สวัสดีจากแมวกวัก', kicker: 'สมาชิกใหม่', title: 'ยินดีต้อนรับสมาชิกใหม่ ✨', sub: 'บัตรนี้ใช้ได้ทุกกลุ่ม ไม่มีวันหมดอายุ ไม่มีค่าธรรมเนียม',
    body: [{ t: 'list', r: ['หารบิลในกลุ่ม: เชิญแมวกวักเข้ากลุ่ม แล้วพิมพ์ "หาร"', 'ยอดของฉัน: ใครต้องจ่าย ใครรอรับ สแกน QR จ่าย', 'ยืม-คืนกับเพื่อน: จดแล้วเห็นทั้งสองฝั่ง'] }],
    btns: [{ label: 'เปิดแมวกวัก', action: { type: 'uri', uri: frUrl_('') } }, { label: 'เพิ่มแมวกวักเข้ากลุ่ม', action: { type: 'message', text: 'เพิ่มเข้ากลุ่ม' } }] });
}
/** 🤔 ไม่เข้าใจคำสั่ง (#39 พจนานุกรมแมว) · ตอบในแชทส่วนตัว */
function oaUnknownFlex_(text) {
  const w = String(text || '').trim().replace(/\s+/g, ' ').slice(0, 24);
  return oaCard_({ theme: 'paper', hero: '39', alt: 'แมวกวักไม่เข้าใจคำนี้', kicker: 'ค้นแล้ว ไม่เจอคำนี้', title: 'แมวกวักงงนิดนึง "' + w + '" แปลว่าอะไรน้า', sub: 'ใช่คำพวกนี้หรือเปล่า แตะได้เลย',
    body: [{ t: 'chips', r: [{ label: 'วิธีใช้', action: { type: 'message', text: 'วิธีใช้' } }, { label: 'เพิ่มเข้ากลุ่ม', action: { type: 'message', text: 'เพิ่มเข้ากลุ่ม' } }, { label: 'เปิดแมวกวัก', action: { type: 'uri', uri: frUrl_('') } }] }],
    btns: [{ label: 'ดูคำสั่งทั้งหมด', action: { type: 'message', text: 'วิธีใช้' } }] });
}
/** 📖 วิธีใช้ (คนทั่วไป) */
function oaHelpUserFlex_() {   // #2 ปุ่มคีย์บอร์ด อุ้งเท้าลังเลเลือก
  return oaCard_({ theme: 'shop', hero: '2', alt: 'คำสั่งแมวกวัก', kicker: 'เลือกอันไหนดี', title: 'อยากทำอะไร มีคำสั่งให้ครบ', sub: 'พิมพ์คำในช่องในกลุ่มที่มีแมวกวัก หรือกดปุ่มด้านล่าง',
    body: [{ t: 'tiles', r: [['🍜', 'หาร · แมวกวัก', 'สร้างบิล / ยอดฉัน'], ['📋', 'ค้าง', 'ใครยังไม่จ่าย'], ['📣', 'ทวง', 'ทวงตอนนี้เลย'], ['✅', 'จ่ายแล้ว', 'แนบสลิปได้']] }],
    btns: [{ label: '💬 ค้างใครบ้าง (ทุกกลุ่ม)', action: { type: 'message', label: 'ค้างใครบ้าง', text: 'ค้างใครบ้าง' } }, { label: 'เปิดแมวกวัก', action: { type: 'uri', uri: frUrl_('') } }, { label: 'เพื่อน · ยืม-คืน', action: { type: 'uri', uri: frUrl_('fr=1') } }] });
}
function frWelcome_(token, text, uid) {
  const t = String(text || '').trim();
  if (uid && /^(ค้างใครบ้าง|ค้างใคร|ยอดของฉัน|ยอดฉัน|ค้าง|สรุปยอด)$/.test(t)) { try { return line_('reply', { replyToken: token, messages: [hkMyFlex_(uid)] }); } catch (e) { console.warn('my: ' + e); } }
  const msg = /^(เพิ่มเข้ากลุ่ม|เพิ่มแมวกวักเข้ากลุ่ม|เชิญเข้ากลุ่ม)$/.test(t) ? oaAddGroupFlex_(false) : /วิธีใช้|ช่วย|help|ทำอะไร|คำสั่ง/i.test(t) ? oaHelpUserFlex_()
    : !t || /^(สวัสดี|หวัดดี|ดีจ้า|ดีครับ|ดีค่ะ|hi|hello|hey|เริ่ม|start|แมวกวัก)/i.test(t) ? oaWelcomeFlex_() : oaUnknownFlex_(t);
  line_('reply', { replyToken: token, messages: [msg] });
}

/* ===================== 📱 เมนูด้านล่างแชท OA (Rich menu) ===================== */
/** รันใน editor (richMenuSetup) หรือจากแอป money_richmenu · ไม่เสียโควตาข้อความ
 *  ทุกคน: เปิดแมวกวัก | เพื่อน · ยืม-คืน | วิธีใช้ · เจ้าของ: แอปเงิน | เว็บหารกัน | เพื่อน · ยืม-คืน
 *  รูป rm-all.png / rm-owner.png อยู่ในรีโป (2500×843) */
function rmApi_(method, url, payload, blob) {
  const token = props.getProperty('LINE_TOKEN');
  if (!token || token.indexOf('ใส่') === 0) throw new Error('ยังไม่ได้ตั้ง LINE_TOKEN');
  const o = { method: method, headers: { Authorization: 'Bearer ' + token }, muteHttpExceptions: true };
  if (blob) { o.contentType = blob.getContentType(); o.payload = blob.getBytes(); }
  else if (payload) { o.contentType = 'application/json'; o.payload = JSON.stringify(payload); }
  const r = UrlFetchApp.fetch(url, o), c = r.getResponseCode(), t = r.getContentText();
  if (c !== 200) throw new Error('LINE ' + c + ': ' + t.slice(0, 200));
  return t ? JSON.parse(t) : {};
}
function rmMake_(name, img, acts) {
  const W = 2500, H = 843, w = Math.floor(W / 3);
  const res = rmApi_('post', 'https://api.line.me/v2/bot/richmenu', { size: { width: W, height: H }, selected: true, name: name, chatBarText: 'เมนูแมวกวัก ▾',
    areas: acts.map((a, i) => ({ bounds: { x: i * w, y: 0, width: i === 2 ? W - 2 * w : w, height: H }, action: a })) });
  const blob = UrlFetchApp.fetch(HK_WEB + img + '?v=' + Date.now()).getBlob().setContentType('image/png');
  rmApi_('post', 'https://api-data.line.me/v2/bot/richmenu/' + res.richMenuId + '/content', null, blob);
  return res.richMenuId;
}
function richMenuSetup_() {
  const old = (() => { try { return JSON.parse(props.getProperty('RICH_MENU') || '{}'); } catch (e) { return {}; } })();
  const all = rmMake_('maewkwak-all', 'rm-all.png', [
    { type: 'uri', label: 'เปิดแมวกวัก', uri: frUrl_('') },
    { type: 'message', label: 'เพิ่มเข้ากลุ่ม', text: 'เพิ่มเข้ากลุ่ม' },
    { type: 'message', label: 'วิธีใช้', text: 'วิธีใช้' }]);
  rmApi_('post', 'https://api.line.me/v2/bot/user/all/richmenu/' + all);
  const out = { all: all, at: stamp_() };
  const owner = props.getProperty('LINE_USER_ID');
  if (owner) {
    out.owner = rmMake_('maewkwak-owner', 'rm-owner.png', [
      { type: 'uri', label: 'แอปเงิน', uri: HK_WEB + 'money.html' },
      { type: 'uri', label: 'หารกับเพื่อน', uri: frUrl_('') },
      { type: 'message', label: 'วิธีใช้', text: 'วิธีใช้' }]);
    rmApi_('post', 'https://api.line.me/v2/bot/user/' + owner + '/richmenu/' + out.owner);
  }
  [old.all, old.owner].filter(Boolean).forEach(id => { try { rmApi_('delete', 'https://api.line.me/v2/bot/richmenu/' + id); } catch (e) { console.warn(e); } });
  props.setProperty('RICH_MENU', JSON.stringify(out));
  return out;
}
function richMenuSetup() { const r = richMenuSetup_(); console.log(JSON.stringify(r)); return r; }

/* ===================== 🎨 การ์ด OA ชุดใหม่ (เจ้าของเลือกจากแกลเลอรี 8 ธ.ค. 2569) =====================
 * oaCard_({ theme, hero, alt, kicker, title, sub, body:[บล็อก], btns:[{label, action}] })
 * ธีม = สีเดียวกับแกลเลอรี · ภาพหัว = oa2-<เลข>[-เหตุการณ์].png (600×320 ×2) · ปุ่มเป็นกล่องกดได้ (คุมสีตัวหนังสือได้ต่างจากปุ่ม LINE)
 * บล็อก: list(r) note(x) people(r:[ชื่อ,สถานะ,โทน]) big(l,v,tone,s) rows(r:[ซ้าย,ขวา,โทน]) chips(r:[ข้อความ] / [{label,action}]) kv(r:[หัว,ค่า]) steps(r,n) */
const OA_TH = {
  night: { bg: '#1f2a55', ink: '#f6f1e2', mut: '#c4c9e4', soft: '#2c3870', line: '#3a478a', acc: '#f2c14e', numInk: '#1c1f1c', kickInk: '#1c1f1c', btn: '#f2c14e', btnInk: '#1c1f1c', out: '#ff9a8f', in: '#9be3b1', warn: '#ffc078', head: '#f6f1e2' },
  peach: { bg: '#fff6f2', ink: '#1c1f1c', mut: '#5f645e', soft: '#ffe6de', line: '#f6d3c7', acc: '#e8604c', kickInk: '#ffffff', btn: '#e8604c', btnInk: '#ffffff', out: '#c0392b', in: '#2f7d46', warn: '#a3530f', head: '#8c2f20' },
  paper: { bg: '#fffdf6', ink: '#1c1f1c', mut: '#5f645e', soft: '#f1f6fc', line: '#d9e7f5', acc: '#2b6cb0', kickBg: '#ffd34d', kickInk: '#1c1f1c', btn: '#2b6cb0', btnInk: '#ffffff', out: '#c0392b', in: '#2f7d46', warn: '#a3530f', head: '#1c1f1c', numBg: '#ffffff', numInk: '#c8372d' },
  shop: { bg: '#fff8ec', ink: '#1c1f1c', mut: '#5f645e', soft: '#fff0d6', line: '#f0dfbf', acc: '#c8372d', kickInk: '#ffffff', btn: '#1c1f1c', btnInk: '#ffd34d', out: '#c0392b', in: '#2f7d46', warn: '#a3530f', head: '#1c1f1c', numBg: '#f2c14e', numInk: '#1c1f1c', top: '#c8372d' },
  pop: { bg: '#fffbea', ink: '#1c1f1c', mut: '#5f645e', soft: '#ffe1ec', line: '#1c1f1c', acc: '#ff5d8f', kickBg: '#ffd34d', kickInk: '#1c1f1c', btn: '#1c1f1c', btnInk: '#ffffff', out: '#c0392b', in: '#2f7d46', warn: '#a3530f', head: '#1c1f1c', border: '#1c1f1c' },
  receipt: { bg: '#fbfaf7', ink: '#1c1f1c', mut: '#5f645e', soft: '#f0eee8', line: '#d8d4ca', acc: '#3a3f39', kickInk: '#ffffff', btn: '#1c1f1c', btnInk: '#ffffff', out: '#c0392b', in: '#2f7d46', warn: '#a3530f', head: '#1c1f1c' },
  nag1: { bg: '#f7fcff', ink: '#1c1f1c', mut: '#55656e', soft: '#e6f4fb', line: '#cfe6f1', acc: '#12667c', kickInk: '#ffffff', btn: '#12667c', btnInk: '#ffffff', out: '#c0392b', in: '#2f7d46', warn: '#12667c', head: '#123f4d' },
  nag2: { bg: '#fffaf0', ink: '#1c1f1c', mut: '#6b5d4a', soft: '#ffefcf', line: '#f3dcae', acc: '#ffc916', kickInk: '#1c1f1c', btn: '#1c1f1c', btnInk: '#ffd34d', out: '#c0392b', in: '#2f7d46', warn: '#a14708', head: '#7a3506' },
  nag3: { bg: '#241236', ink: '#fff4f0', mut: '#d3c2de', soft: '#38204f', line: '#4d3168', acc: '#e0263c', kickInk: '#ffffff', btn: '#e0263c', btnInk: '#ffffff', out: '#ff9a8f', in: '#9be3b1', warn: '#ffb3a8', head: '#ffffff' },
  mint: { bg: '#ffffff', ink: '#1c1f1c', mut: '#5f645e', soft: '#eaf7f1', line: '#d4eee2', acc: '#1f9d6b', kickBg: '#eaf7f1', kickInk: '#1f7a54', btn: '#1f9d6b', btnInk: '#ffffff', out: '#c0392b', in: '#2f7d46', warn: '#a3530f', head: '#1c1f1c' }
};
const OA2_V = 12;   // เปลี่ยนเลขเมื่อวาดภาพหัวใหม่ (LINE แคชรูปตาม URL)
// ภาพหัวแบบขยับ (APNG ≤300KB · ไฟล์ oa2a-<เลข>.png · LINE ต้องมี animated:true) · ไม่อยู่ในรายการ = ภาพนิ่ง oa2-
const OA2_ANIM = { '29': 1, '29-1': 1, '32': 1, '20': 1, '25': 1, '9': 1, '9-1': 1, '1': 1, '23': 1, '28': 1, '28-1': 1, '28-2': 1, '10': 1, '10-1': 1, '36': 1,
  '24-1': 1, '24-2': 1, '24-3': 1, '24-4': 1, '24-5': 1, '24-6': 1, '24-7': 1, '24-8': 1, '24-9': 1, '24-10': 1, '24-11': 1, '24-12': 1, '24-13': 1, '24-14': 1, '24-15': 1, '24-16': 1, '24-17': 1, '24-18': 1, '24-19': 1, '24-20': 1, '24-21': 1, '24-22': 1, '24-23': 1, '24-24': 1, '24-25': 1, '24-26': 1, '24-27': 1, '24-28': 1, '24-29': 1, '24-30': 1, '24-31': 1, '24-32': 1, '24-33': 1, '24-34': 1, '24-35': 1, '24-36': 1, '24-37': 1, '24-38': 1, '24-39': 1, '24-40': 1, '24-41': 1, '24-42': 1, '24-43': 1, '24-44': 1, '24-45': 1, '24-46': 1, '24-47': 1, '24-48': 1, '24-49': 1, '24-50': 1, '24-51': 1, '24-52': 1, '24-53': 1, '24-54': 1, '24-55': 1, '24-56': 1, '24-57': 1, '24-58': 1, '24-59': 1, '24-60': 1, '24-61': 1, '24-62': 1, '24-63': 1, '24-64': 1, '24-65': 1, '24-66': 1, '24-67': 1, '24-68': 1, '24-69': 1, '24-70': 1, '24-71': 1, '24-72': 1, '24-73': 1, '24-74': 1, '24-75': 1, '24-76': 1, '24-77': 1, '24-78': 1, '24-79': 1, '24-80': 1, '24-81': 1, '24-82': 1, '24-83': 1, '24-84': 1, '24-85': 1, '24-86': 1, '24-87': 1, '24-88': 1, '24-89': 1, '24-90': 1, '24-91': 1, '24-92': 1, '24-93': 1, '24-94': 1, '24-95': 1, '24-96': 1, '24-97': 1, '24-98': 1, '42-1': 1, '42-2': 1, '42-3': 1, '42-4': 1, '42-5': 1, '42-6': 1, '42-7': 1, '42-16': 1, '42-20': 1, '45': 1, '45-0': 1, '45-6': 1, '45-8': 1, '45-9': 1, '45-10': 1, '45-11': 1, '45-12': 1, '45-13': 1, '45-18': 1, '45-19': 1,
  '24': 1, '27': 1, '41': 1, '42': 1, '21': 1, '21-1': 1, '21-2': 1, '35': 1, '35-1': 1, '26': 1, '30': 1, '30-1': 1, '30-2': 1, '30-3': 1, '30-4': 1, '6': 1, '6-1': 1, '5': 1, '5-1': 1, '5-2': 1, '5-3': 1, '5-4': 1, '4': 1, '4-1': 1,
  '40': 1, '40-1': 1, '40-2': 1, '40-3': 1, '40-4': 1, '40-5': 1, '34': 1, '34-1': 1, '34-2': 1,
  '2': 1, '3': 1, '8': 1, '22': 1, '16': 1, '19': 1, '37': 1, '31': 1, '33': 1, '39': 1, '38': 1, '38-1': 1, '18': 1, '24-99': 1, '24-100': 1, '24-101': 1, '24-102': 1, '24-103': 1, '24-104': 1, '24-105': 1, '24-106': 1, '24-107': 1, '24-108': 1, '24-109': 1, '24-110': 1, '24-111': 1, '24-112': 1, '24-113': 1, '24-114': 1, '24-115': 1, '24-116': 1, '24-117': 1, '24-118': 1, '24-119': 1, '24-120': 1, '24-121': 1, '24-122': 1, '24-123': 1, '24-124': 1, '24-125': 1, '24-126': 1, '24-127': 1, '24-128': 1, '24-129': 1, '24-130': 1, '24-131': 1, '24-132': 1, '24-133': 1, '24-134': 1, '24-135': 1, '24-136': 1, '24-137': 1, '24-138': 1, '24-139': 1, '24-140': 1, '24-141': 1, '24-142': 1, '24-143': 1, '24-144': 1, '24-145': 1, '9-2': 1, '11': 1, '12': 1, '13': 1, '14': 1, '15': 1, '17': 1, '27-1': 1 };
const OA2_AV = 12;
function oa2Hero_(k) {
  const a = OA2_ANIM[k];
  const h = { type: 'image', url: HK_WEB + (a ? 'oa2a-' : 'oa2-') + k + '.png?v=' + (a ? OA2_AV : OA2_V), size: 'full', aspectRatio: '15:8', aspectMode: 'cover' };
  if (a) h.animated = true;
  return h;
}
function oaCard_(o) {
  const t = OA_TH[o.theme] || OA_TH.paper;
  const T = (text, x) => Object.assign({ type: 'text', text: String(text == null || text === '' ? ' ' : text).slice(0, 2000), wrap: true, color: t.ink, size: 'sm' }, x || {});
  const tone = k => ({ out: t.out, in: t.in, mute: t.mut, warn: t.warn, ink: t.ink })[k] || t.ink;
  const soft = (contents, x) => Object.assign({ type: 'box', layout: 'vertical', backgroundColor: t.soft, cornerRadius: '12px', paddingAll: '10px', contents: contents }, t.border ? { borderWidth: '2px', borderColor: t.border } : {}, x || {});
  const blk = b => {
    switch (b.t) {
      case 'list': return { type: 'box', layout: 'vertical', spacing: 'sm', margin: 'md', contents: b.r.map((x, i) => ({ type: 'box', layout: 'horizontal', spacing: 'md', contents: [
        { type: 'box', layout: 'vertical', width: '24px', height: '24px', cornerRadius: '12px', backgroundColor: t.numBg || t.acc, justifyContent: 'center', flex: 0, borderWidth: t.numBg ? '2px' : undefined, borderColor: t.numBg ? '#1c1f1c' : undefined,
          contents: [T(String(i + 1), { size: 'xs', weight: 'bold', align: 'center', color: t.numInk || '#ffffff', wrap: false })] }, T(x, { gravity: 'center' })] })) };
      case 'note': return soft([T(b.x, { size: 'xs', color: t.mut })], { margin: 'md' });
      case 'people': return { type: 'box', layout: 'vertical', spacing: 'sm', margin: 'md', contents: b.r.map(([n, s, k]) => soft([{ type: 'box', layout: 'horizontal', spacing: 'md', alignItems: 'center', contents: [
        { type: 'box', layout: 'vertical', width: '32px', height: '32px', cornerRadius: '16px', backgroundColor: t.acc, justifyContent: 'center', flex: 0, contents: [T((String(n || '?').trim().replace(/^[เแโใไ]+/, '') || '?').slice(0, 1), { weight: 'bold', align: 'center', color: t.kickBg ? '#ffffff' : t.kickInk, wrap: false })] },
        T(n, { weight: 'bold', flex: 3 }), T(s, { size: 'xs', weight: 'bold', color: tone(k), align: 'end', flex: 4 })] }], { paddingAll: '8px' })) };
      case 'debts': return { type: 'box', layout: 'vertical', spacing: 'sm', margin: 'md', contents: b.r.map(([n, ls]) => soft([{ type: 'box', layout: 'horizontal', spacing: 'md', contents: [   // ใครค้างบิลไหน กี่วัน
        { type: 'box', layout: 'vertical', width: '32px', height: '32px', cornerRadius: '16px', backgroundColor: t.acc, justifyContent: 'center', flex: 0, contents: [T(Array.from(String(n))[0] || '?', { weight: 'bold', align: 'center', color: t.kickBg ? '#ffffff' : t.kickInk, wrap: false })] },
        { type: 'box', layout: 'vertical', spacing: 'xs', flex: 1, contents: [T(n, { weight: 'bold' })].concat(ls.map(([l, v]) => ({ type: 'box', layout: 'horizontal', spacing: 'sm', contents: [T(l, { size: 'xs', color: t.mut, flex: 1 })].concat(v ? [T(v, { size: 'xs', weight: 'bold', color: t.warn, flex: 0, wrap: false })] : []) }))) }] }])) };
      case 'big': return soft([T(b.l, { size: 'xs', color: t.mut }), T(b.v, { size: '3xl', weight: 'bold', color: tone(b.tone) }), ...(b.s ? [T(b.s, { size: 'xs', color: t.mut })] : [])], { margin: 'md' });
      case 'rows': return { type: 'box', layout: 'vertical', margin: 'md', contents: b.r.map(([l, v, k], i) => ({ type: 'box', layout: 'horizontal', paddingTop: '7px', paddingBottom: '7px', borderWidth: i ? undefined : undefined, contents: [T(l, { flex: 5 }), T(v, { flex: 4, align: 'end', weight: 'bold', color: tone(k) })] })).reduce((a, x, i) => a.concat(i ? [{ type: 'separator', color: t.line }, x] : [x]), []) };
      case 'chips': return { type: 'box', layout: 'horizontal', spacing: 'sm', margin: 'md', contents: b.r.slice(0, 4).map(x => {
        const c = typeof x === 'string' ? { label: x } : x;
        return Object.assign({ type: 'box', layout: 'vertical', flex: 0, backgroundColor: t.soft, cornerRadius: '99px', paddingStart: '12px', paddingEnd: '12px', paddingTop: '6px', paddingBottom: '6px', borderWidth: '1px', borderColor: t.line, contents: [T(c.label, { size: 'xs', weight: 'bold', wrap: false })] }, c.action ? { action: c.action } : {}); }) };
      case 'kv': return { type: 'box', layout: 'horizontal', spacing: 'sm', margin: 'md', contents: b.r.map(([l, v]) => soft([T(l, { size: 'xxs', color: t.mut }), T(v, { size: 'sm', weight: 'bold' })], { paddingAll: '8px', flex: 1 })) };
      case 'tiles': { const tl = b.r.map(([i, l, sm]) => soft([T(i, { size: 'lg' }), T(l, { weight: 'bold', size: 'sm' }), ...(sm ? [T(sm, { size: 'xxs', color: t.mut })] : [])], { paddingAll: '10px', flex: 1 }));
        return { type: 'box', layout: 'vertical', spacing: 'sm', margin: 'md', contents: [0, 2].filter(i => tl[i]).map(i => ({ type: 'box', layout: 'horizontal', spacing: 'sm', contents: tl.slice(i, i + 2) })) }; }
      case 'steps': return { type: 'box', layout: 'horizontal', spacing: 'sm', margin: 'md', contents: b.r.map((x, i) => ({ type: 'box', layout: 'vertical', spacing: 'xs', flex: 1, contents: [
        { type: 'box', layout: 'vertical', height: '6px', cornerRadius: '3px', backgroundColor: i < b.n ? t.acc : t.line, contents: [{ type: 'filler' }] }, T(x || ' ', { size: 'xxs', align: 'center', color: i < b.n ? t.ink : t.mut, weight: i < b.n ? 'bold' : 'regular' })] })) };
      default: return null;
    }
  };
  const kick = o.kicker ? { type: 'box', layout: 'horizontal', contents: [{ type: 'box', layout: 'vertical', flex: 0, backgroundColor: t.kickBg || t.acc, cornerRadius: '99px', paddingStart: '10px', paddingEnd: '10px', paddingTop: '2px', paddingBottom: '2px',
    borderWidth: t.kickBg === '#ffd34d' ? '2px' : undefined, borderColor: t.kickBg === '#ffd34d' ? '#1c1f1c' : undefined, contents: [T(o.kicker, { size: 'xxs', weight: 'bold', color: t.kickInk, wrap: false })] }] } : null;
  const btns = (o.btns || []).filter(b => b && b.action).map((b, i) => ({ type: 'box', layout: 'vertical', cornerRadius: '12px', height: '44px', justifyContent: 'center',
    backgroundColor: i === 0 && !o.even ? t.btn : t.soft, borderWidth: t.border ? '2px' : undefined, borderColor: t.border, action: b.action,
    contents: [T(b.label, { align: 'center', weight: 'bold', size: 'sm', color: i === 0 && !o.even ? t.btnInk : t.ink, wrap: false })] }));   // even = ตัวเลือกเท่ากัน ไม่เน้นปุ่มแรก
  const body = [kick, T(o.title, { size: 'lg', weight: 'bold', color: t.head, margin: kick ? 'sm' : undefined }), o.sub ? T(o.sub, { size: 'xs', color: t.mut, margin: 'xs' }) : null]
    .concat((o.body || []).filter(b => b && (!Array.isArray(b.r) || b.r.length)).map(blk)).filter(Boolean);
  const bubble = { type: 'bubble', size: 'mega',
    hero: o.hero ? oa2Hero_(o.hero) : undefined,
    body: Object.assign({ type: 'box', layout: 'vertical', paddingAll: '16px', backgroundColor: t.bg, contents: body }, t.top ? { borderWidth: '0px' } : {}),
    footer: btns.length ? { type: 'box', layout: 'vertical', spacing: 'sm', paddingAll: '12px', paddingTop: '4px', backgroundColor: t.bg, contents: btns } : undefined,
    styles: t.top ? { body: { separator: true, separatorColor: t.top } } : undefined };
  return { type: 'flex', altText: String(o.alt || o.title || 'แมวกวัก').slice(0, 380), contents: bubble };
}
/** ข้อความที่เว็บส่งเข้าแชทเอง (liff.sendMessages) ใช้ได้เฉพาะปุ่มแบบลิงก์ · ตัดปุ่ม postback/ข้อความ และ quickReply ออก */
function oaUriOnly_(msg) {
  const bad = x => x && typeof x === 'object' && x.action && x.action.type !== 'uri';
  const walk = x => {
    if (Array.isArray(x)) return x.filter(y => !bad(y) || y.type === 'image' || y.type === 'text').map(walk).filter(y => !(y && y.type === 'box' && Array.isArray(y.contents) && !y.contents.length));
    if (x && typeof x === 'object') { const o = {}; Object.keys(x).forEach(k => { if (k === 'quickReply') return; if (k === 'action' && x[k] && x[k].type !== 'uri') return; o[k] = walk(x[k]); }); return o; }
    return x;
  };
  return walk(msg);
}
/** แจ้งเตือนส่วนตัวเป็นการ์ด (เพดานเดียวกับ frNotify_) */
function frNotifyCard_(uid, msg) {
  if (!uid || props.getProperty('FR_NOTIFY') === '0') return;
  const c = CacheService.getScriptCache(), ck = 'frn:' + uid.slice(-16) + todayStr_(), n = Number(c.get(ck) || 0);
  if (n >= 6) return;
  c.put(ck, String(n + 1), 86400);
  const gk = 'frnAll:' + todayStr_(), g = Number(c.get(gk) || 0);
  if (g >= 120) { try { clientErr_({ page: 'Friend.gs', msg: 'frNotify เกินเพดานรายวัน' }, 'server'); } catch (e) {} return; }
  c.put(gk, String(g + 1), 86400);
  try { PUSH_KIND = 'friend'; line_('push', { to: uid, messages: [msg] }); CacheService.getScriptCache().remove('quota'); } catch (e) { console.warn('frNotifyCard: ' + e); }
}

/** 🤝 คำขอเป็นเพื่อน / รับแล้ว (#4 แจ้งเตือนเด้งบนโทรศัพท์) */
function frReqCard_(name, accepted) {
  return accepted ? oaCard_({ theme: 'peach', hero: '4-1', alt: name + ' รับเป็นเพื่อนแล้ว', kicker: 'ผูกมิตรแล้ว', title: name + ' รับเป็นเพื่อนแล้ว 🎉', sub: 'ตอนนี้จดยืม-คืน แจ้งคืน และยืนยัน เห็นตรงกันทั้งสองฝั่ง',
      body: [{ t: 'chips', r: ['ยืม-คืน', 'ดูการ์ดแมว', 'แข่งตู้เกม'] }], btns: [{ label: 'เปิดหน้าเพื่อน', action: { type: 'uri', uri: frUrl_('fr=1') } }] })
    : oaCard_({ theme: 'peach', hero: '4', alt: name + ' อยากเป็นเพื่อนกับคุณ', kicker: 'ผูกมิตร', title: name + ' อยากเป็นเพื่อนกับคุณ', sub: 'เป็นเพื่อนแล้วจดยืม-คืนกันได้ ยอดขึ้นทั้งสองฝั่ง ไม่ต้องจำว่าใครติดใคร',
      body: [{ t: 'people', r: [[name, 'รอคุณตอบรับ', 'mute']] }], btns: [{ label: 'เปิดดูแล้วกดรับเป็นเพื่อน', action: { type: 'uri', uri: frUrl_('fr=1') } }] });
}
/** 📒 ยืม-คืนกับเพื่อน (#5 สมุดใบยืมคาร์บอน: ต้นฉบับอยู่กับเรา สำเนาส่งให้เพื่อน) · ev: new | told | no | reject | back | share */
function fdCard_(ev, o) {
  const T = o.title ? ' (' + o.title + ')' : '', B = grpB_(o.amtS || 0), n = o.name, open = [{ label: 'เปิดดูรายการ', action: { type: 'uri', uri: frUrl_('fr=1') } }];
  const base = { theme: 'paper', kicker: 'ยืม-คืน' };
  if (ev === 'new') return oaCard_(Object.assign(base, { hero: '5', alt: n + ' จดยืม-คืน ' + B, title: n + (o.lend ? ' จดว่าคุณยืมไป ' : ' จดว่ายืมคุณไป ') + B,
    sub: (o.title || 'ยืม-คืน') + (o.due ? ' · นัดคืน ' + o.due : '') + (o.lend ? ' · ถ้าไม่ใช่ของคุณ กด "ไม่ใช่ของฉัน" ในหน้าเพื่อนได้เลย' : ' · กดถูกต้อง แล้ว' + n + 'จะเห็นบัญชีรับเงินของคุณไว้โอนคืน'),
    body: [{ t: 'big', l: o.lend ? 'คุณยืม' + n : n + 'ยืมคุณ', v: B, tone: o.lend ? 'out' : 'in' }], btns: [{ label: 'เปิดดูแล้วยืนยัน', action: open[0].action }] }));
  if (ev === 'told') return oaCard_(Object.assign(base, { hero: '5-1', alt: n + ' แจ้งคืนเงิน ' + B, title: n + ' แจ้งว่าคืนเงินแล้ว ' + B, sub: 'เช็กบัญชีแล้วกดยืนยัน ยอดจะหักให้ทั้งสองฝั่ง' + T,
    body: o.leftS != null ? [{ t: 'rows', r: [['คืนครั้งนี้', '−' + B, 'in'], ['เหลือ', grpB_(o.leftS), 'out']] }] : [], btns: [{ label: 'เปิดดูแล้วยืนยัน', action: open[0].action }] }));
  if (ev === 'auto') return oaCard_(Object.assign(base, { hero: '5-1', alt: n + ' คืนเงินแล้ว ' + B, title: n + ' คืนเงินแล้ว ' + B + ' ✅', sub: 'แมวตรวจสลิปแล้ว ยอด วันที่ และชื่อตรง ปิดยอดให้แล้ว · ถ้าเงินไม่เข้า กดยังไม่ได้รับในหน้าเพื่อนได้' + T,
    body: o.leftS != null ? [{ t: 'rows', r: [['คืนครั้งนี้', '−' + B, 'in'], ['เหลือ', grpB_(o.leftS), 'out']] }] : [], btns: [{ label: 'เปิดดูรายการ', action: open[0].action }] }));
  if (ev === 'no') return oaCard_(Object.assign(base, { hero: '5-2', alt: n + ' ยังไม่ได้รับเงินคืน ' + B, title: n + ' ยังไม่ได้รับเงินคืน ' + B + ' นะ', sub: 'โอนผิดบัญชีหรือยังไม่ได้กดโอนหรือเปล่า ลองเช็กอีกที' + T, body: [], btns: open }));
  if (ev === 'reject' || ev === 'back') return oaCard_(Object.assign(base, { hero: '5-3', alt: n + ' บอกว่ารายการไม่ใช่ของเขา', title: n + ' บอกว่ารายการ ' + B + ' ไม่ใช่ของเขา',
    sub: ev === 'back' ? 'รายการกลับไปอยู่ในค้างกันของคุณแล้ว ลองเช็กว่าจดผิดคนหรือเปล่า' : 'รายการกลับมาอยู่ฝั่งคุณคนเดียวแล้ว ลองเช็กว่าจดผิดคนหรือเปล่า', body: o.title ? [{ t: 'rows', r: [[o.title, B, 'mute']] }] : [], btns: [{ label: 'แก้รายการ', action: open[0].action }] }));
  return oaCard_(Object.assign(base, { hero: '5-4', alt: n + ' ส่งรายการเก่ามา ' + o.n + ' รายการ', title: n + ' ส่งรายการเก่ามาให้ดู ' + o.n + ' รายการ', sub: 'รวม ' + B + ' ดูแล้วยืนยันทีละรายการ หรือบอกว่าไม่ใช่ก็ได้',
    body: (o.items || []).length ? [{ t: 'rows', r: o.items.slice(0, 4).map(x => [x.t || 'รายการ', grpB_(x.s), 'out']) }] : [], btns: [{ label: 'เปิดดูทั้งหมด', action: open[0].action }] }));
}
