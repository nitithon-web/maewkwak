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
        frNotify_(o, frName_(me.uid) + ' ขอเป็นเพื่อนในแมวกวัก แตะเปิดดูเพื่อกดรับ');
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
    frNotify_(o, frName_(me.uid) + ' รับเป็นเพื่อนแล้ว');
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
    from: d.from || '', pays: (d.pays || []).map(x => ({ id: x.id, amtS: x.amtS, at: x.at, st: x.st, byMe: x.by === uid })),
    ack: d.ack !== false,   // false = ส่งมาจากรายการเดิมของเพื่อน ยังไม่ได้ยืนยัน
    forgivenS: d.forgivenS || 0, closed: d.closed || '', sentAt: d.sentAt || '', ackAt: d.ackAt || '',   // แอปเจ้าหนี้จดรายจ่ายให้ถ้า "ไม่ทวงแล้ว" กดจากเว็บ
    src: d.by === uid && d.src ? { id: d.src.id, person: (d.src.doc && d.src.doc.person) || '' } : null };
}
function fdList_(uid, rows, users) {
  const today = todayStr_();
  return rows.filter(r => r.kind === 'debt' && (r.a === uid || r.b === uid))
    .filter(r => fdOpen_(r) || fdPaid_(r.d, 'told') || daysBetween_(String(r.d.closed || r.d.date || today).slice(0, 10), today) <= 30)
    .map(r => fdView_(r, uid, users)).sort((x, y) => String(y.date).localeCompare(String(x.date)));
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
  if (p.notify !== false) frNotify_(o, frName_(me.uid) + (lender === me.uid ? ' บันทึกว่าคุณยืมไป ' : ' บันทึกว่ายืมคุณไป ') + grpB_(amtS) + (d.title ? ' (' + d.title + ')' : '') + (due ? '\nนัดคืน ' + due : '') + '\nถ้าไม่ถูกต้อง กด "ไม่ใช่ของฉัน" ได้');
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
  r.d.pays.push({ id: grpTok_().slice(0, 8), amtS: amtS, at: todayStr_(), by: me.uid, st: lender ? 'ok' : 'told' });
  if (!fdLeft_(r)) r.d.closed = todayStr_();
  lnkSave_(r, rows);
  if (!lender) frNotify_(r.a, frName_(me.uid) + ' แจ้งว่าคืนเงินแล้ว ' + grpB_(amtS) + (r.d.title ? ' (' + r.d.title + ')' : '') + '\nเช็กแล้วกดยืนยันว่าได้รับ');
  let gacha = null;   // 🎰 คืนเงินเพื่อน = ลุ้นตั๋ววันละครั้ง
  if (!lender) { try { if (r.d.due && todayStr_() <= r.d.due && amtS === room) gachaStat_(me.uid, { ontime: 1 }); gacha = gachaChance_(me.uid, 'friend'); } catch (e) { console.warn('gacha: ' + e); } }
  return { msg: lender ? 'บันทึกว่าได้รับ ' + grpB_(amtS) + ' แล้ว' : 'แจ้งคืน ' + grpB_(amtS) + ' แล้ว รอเพื่อนยืนยัน', gacha: gacha };
}
/** เจ้าหนี้ยืนยันว่าได้รับ (ทุกยอดที่แจ้งมา หรือ pid เดียว) · no = ยังไม่ได้รับ */
function fdOk_(me, p) {
  const rows = lnkRows_(), r = fdGet_(p.id, me, rows);
  if (r.a !== me.uid) throw new Error('เฉพาะคนให้ยืมยืนยันได้');
  const list = (r.d.pays || []).filter(x => x.st === 'told' && (!p.pid || x.id === p.pid));
  if (!list.length) throw new Error('ไม่มียอดที่รอยืนยัน');
  if (p.no) r.d.pays = r.d.pays.filter(x => list.indexOf(x) < 0);
  else list.forEach(x => { x.st = 'ok'; x.okAt = todayStr_(); });
  if (!fdLeft_(r)) r.d.closed = todayStr_();
  lnkSave_(r, rows);
  if (p.no) frNotify_(r.b, frName_(me.uid) + ' ยังไม่ได้รับเงินคืน ' + grpB_(list.reduce((s, x) => s + x.amtS, 0)) + (r.d.title ? ' (' + r.d.title + ')' : '') + ' ลองเช็กอีกทีนะ');
  return { msg: p.no ? 'แจ้งเพื่อนว่ายังไม่ได้รับแล้ว' : 'ยืนยันรับ ' + grpB_(list.reduce((s, x) => s + x.amtS, 0)) + ' แล้ว' };
}
function fdForgive_(me, p) {
  const rows = lnkRows_(), r = fdGet_(p.id, me, rows);
  if (r.a !== me.uid) throw new Error('เฉพาะคนให้ยืม');
  if (!fdOpen_(r)) throw new Error('รายการนี้จบแล้ว');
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
    frNotify_(r.d.by, frName_(me.uid) + ' แจ้งว่ารายการ ' + grpB_(r.d.amtS) + (r.d.title ? ' (' + r.d.title + ')' : '') + ' ไม่ใช่ของเขา');
    return { msg: 'แจ้งเพื่อนแล้วว่าไม่ใช่ของคุณ' };
  }
  if (r.d.src && r.d.ack === false) {   // 🔗 รายการที่เพื่อนส่งมาจากของเดิม = ตีกลับ แอปเจ้าของดึงคืนเป็นของส่วนตัวเอง (ยอดไม่หาย)
    r.d.status = 'back'; r.d.closed = todayStr_();
    lnkSave_(r, rows);
    try { fdLog_(me.uid, r.d.by, 'back', [{ title: r.d.title, amtS: r.d.amtS }]); } catch (e) {}
    frNotify_(r.d.by, frName_(me.uid) + ' แจ้งว่ารายการ ' + grpB_(r.d.amtS) + (r.d.title ? ' (' + r.d.title + ')' : '') + ' ไม่ใช่ของเขา · รายการกลับไปอยู่ในค้างกันของคุณแล้ว');
    return { msg: 'ตีกลับแล้ว แจ้ง ' + frName_(r.d.by) + ' ให้แล้ว' };
  }
  if ((r.d.pays || []).some(x => x.st === 'ok')) throw new Error('มีการคืนเงินไปแล้ว ปฏิเสธไม่ได้');
  r.d.status = 'reject'; r.d.closed = todayStr_();
  lnkSave_(r, rows);
  frNotify_(r.d.by, frName_(me.uid) + ' แจ้งว่ารายการ ' + grpB_(r.d.amtS) + (r.d.title ? ' (' + r.d.title + ')' : '') + ' ไม่ใช่ของเขา');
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
  if (shared.length && body.notify !== false) frNotify_(o, frName_(me.uid) + ' ส่งรายการยืม-คืนเก่ามาให้ดู ' + shared.length + ' รายการ รวม ' + grpB_(shared.reduce((s, x) => s + x.amtS, 0)) + '\nถ้าถูกต้องกดยืนยัน ถ้าไม่ใช่กด "ไม่ใช่ของฉัน" ได้');
  const out = { msg: shared.length ? 'ส่งให้เพื่อนแล้ว ' + shared.length + ' รายการ รอยืนยัน' : 'ไม่มีรายการใหม่ที่ส่งได้', shared: shared };
  if (frIsOwner_(me) && body.delOwe && shared.length) { oweDelete_(shared.map(x => x.srcId)); out.docs = oweAll_(); }
  return out;
}
function fdAck_(me, body) {
  const rows = lnkRows_(), ids = [].concat(body.ids || []).map(String), acked = [];
  let n = 0;
  rows.filter(r => r.kind === 'debt' && ids.indexOf(r.id) > -1 && (r.a === me.uid || r.b === me.uid) && r.d.by !== me.uid && r.d.ack === false)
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
    line_('push', { to: uid, messages: [{ type: 'text', text: '🐱 ' + String(text).slice(0, 900), quickReply: { items: [{ type: 'action', action: { type: 'uri', label: 'เปิดดู', uri: frUrl_('fr=1') } }] } }] });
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
  fdNew_(me, { with: body.with, dir: d.dir === 'me' ? 'me' : 'they', amtS: S(d.amount), title: d.title || '', date: d.date || '', due: d.due || '', paid: paid, from: 'app', notify: body.notify !== false });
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
const oaHero_ = k => k ? { type: 'image', url: HK_WEB + 'oa-' + k + '.png?v=1', size: 'full', aspectRatio: '1040:540', aspectMode: 'cover' } : undefined;   // ภาพหัวการ์ด (แมวลายเส้นเดิม)
function oaStepsFlex_(alt, title, sub, steps, note, buttons, hero) {
  return { type: 'flex', altText: alt, contents: { type: 'bubble', size: 'mega', hero: oaHero_(hero),
    body: { type: 'box', layout: 'vertical', spacing: 'md', paddingAll: '20px', contents: [
      { type: 'box', layout: 'horizontal', alignItems: 'center', spacing: 'md', contents: [
        ...(hero ? [] : [{ type: 'image', url: HK_WEB + 'jod.png?v=3', size: '52px', aspectRatio: '1:1', flex: 0 }]),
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
/** ➕ วิธีเพิ่มแมวกวักเข้ากลุ่ม */
function oaAddGroupFlex_(isOwner) {
  return oaStepsFlex_('วิธีเพิ่มแมวกวักเข้ากลุ่ม', 'เพิ่มแมวกวักเข้ากลุ่ม', 'หารบิลกับเพื่อนในกลุ่ม LINE · 1 กลุ่ม = 1 วงหาร', [
    'เปิดกลุ่มเพื่อนที่จะหารบิลด้วยกัน (หรือสร้างกลุ่มใหม่)',
    'กดปุ่มเมนู ≡ มุมขวาบน แล้วกด "เชิญ"',
    'เลือก แมวกวัก จากรายชื่อเพื่อน แล้วกดเชิญ',
    isOwner ? 'พิมพ์ "เปิดหาร" ในกลุ่ม แล้วพิมพ์ "หาร" เพื่อสร้างบิลได้เลย' : 'ให้เจ้าของแมวกวักพิมพ์ "เปิดหาร" ในกลุ่ม แล้วพิมพ์ "หาร" เพื่อสร้างบิล'],
    'เพื่อนในกลุ่มไม่ต้องแอดแมวกวักก็ใช้ได้ แต่ถ้าแอดไว้จะได้รับแจ้งเตือนตอนมีบิลหรือมีคนจดยืม-คืน',
    [oaBtn_('แชร์แมวกวักให้เพื่อน', OA_SHARE, false)], 'group');
}
/** 👋 ต้อนรับคนแอดใหม่ */
function oaWelcomeFlex_() {
  return oaStepsFlex_('สวัสดีจากแมวกวัก', 'สวัสดีจากแมวกวัก 🐱', 'หารบิล · ยืม-คืนกับเพื่อน · ยอดขึ้นทั้งสองฝั่ง', [
    'หารบิลในกลุ่ม LINE: เชิญแมวกวักเข้ากลุ่ม แล้วพิมพ์ "หาร"',
    'ยอดของฉัน: กด "เปิดแมวกวัก" ดูว่าต้องจ่ายใคร รอรับคืนจากใคร จ่ายผ่าน QR ได้',
    'เพื่อน · ยืม-คืน: ส่งลิงก์ชวนเป็นเพื่อน จดแล้วเห็นทั้งสองฝั่ง',
    'กิจกรรม: สะสมการ์ดแมว ตู้เกมแมวทอนเงิน แข่งกับเพื่อน'],
    'มีอะไรเกี่ยวกับเราข้อความจะส่งมาที่แชทนี้ · พิมพ์ "วิธีใช้" ดูคำสั่งทั้งหมด',
    [oaBtn_('เปิดแมวกวัก', { type: 'uri', uri: frUrl_('') }, true), oaBtn_('เพิ่มแมวกวักเข้ากลุ่ม', { type: 'message', text: 'เพิ่มเข้ากลุ่ม' }, false)], 'welcome');
}
/** 📖 วิธีใช้ (คนทั่วไป) */
function oaHelpUserFlex_() {
  return oaHelpFlex_('คำสั่งแมวกวัก', 'คำสั่งแมวกวัก', 'พิมพ์ในกลุ่มที่มีแมวกวัก หรือกดปุ่มด้านล่าง', [
    ['🍜 หารบิลในกลุ่ม', [['หาร · แมวกวัก', 'เปิดการ์ด สร้างบิล / ดูยอดของฉัน'], ['ค้าง', 'ใครยังไม่จ่ายบ้าง'], ['ทวง', 'ทวงคนที่ยังไม่จ่าย'], ['จ่ายแล้ว', 'แจ้งว่าเราโอนแล้ว (แนบสลิปได้)']]],
    ['💳 ยอดของฉัน', [['เปิดแมวกวัก', 'บิลที่ต้องจ่าย รอรับคืน จ่ายผ่าน QR']]],
    ['👥 เพื่อน · ยืม-คืน', [['ลิงก์ชวนเพื่อน', 'จดยืม-ให้ยืม แจ้งคืน ยืนยัน ยอดขึ้นทั้งสองฝั่ง']]],
    ['⚙️ อื่นๆ', [['ชื่อ เอ็ม', 'ตั้งชื่อที่เพื่อนเห็น (พิมพ์ในกลุ่ม)'], ['เพิ่มเข้ากลุ่ม', 'วิธีเชิญแมวกวักเข้ากลุ่ม']]]],
    [oaBtn_('เปิดแมวกวัก', { type: 'uri', uri: frUrl_('') }, true), oaBtn_('เพื่อน · ยืม-คืน', { type: 'uri', uri: frUrl_('fr=1') }, false)], 'help');
}
function frWelcome_(token, text) {
  const t = String(text || '').trim();
  const msg = /^(เพิ่มเข้ากลุ่ม|เพิ่มแมวกวักเข้ากลุ่ม|เชิญเข้ากลุ่ม)$/.test(t) ? oaAddGroupFlex_(false) : /วิธีใช้|ช่วย|help|ทำอะไร|คำสั่ง/i.test(t) ? oaHelpUserFlex_() : oaWelcomeFlex_();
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
