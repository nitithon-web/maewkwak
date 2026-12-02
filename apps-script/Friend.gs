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
function lnkRows_() {
  const sh = lnkSheet_(), last = sh.getLastRow();
  if (last < 2) return [];
  return sh.getRange(2, 1, last - 1, LNK_HEADERS.length).getDisplayValues().map((r, i) => {
    if (!r[0]) return null;
    let d = {};
    try { d = JSON.parse(r[4] || '{}'); } catch (e) {}
    return { id: r[0], kind: r[1], a: r[2], b: r[3], d: d, _row: i + 2 };
  }).filter(Boolean);
}
function lnkSave_(x, rows) {
  const sh = lnkSheet_();
  if (!x.id) x.id = Utilities.getUuid().replace(/-/g, '').slice(0, 20);
  const json = JSON.stringify(x.d || {});
  if (json.length > 40000) throw new Error('ข้อมูลยาวเกินไป');
  const cur = (rows || lnkRows_()).find(r => r.id === x.id);
  const row = x._row || (cur && cur._row) || sh.getLastRow() + 1;
  sh.getRange(row, 1, 1, LNK_HEADERS.length).setNumberFormat('@').setValues([[x.id, x.kind, x.a, x.b, json, stamp_()]]);
  x._row = row;
  return x;
}
function lnkDel_(x) { if (x && x._row) lnkSheet_().deleteRow(x._row); }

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
  return rows.filter(r => r.kind === 'fr' && (r.a === uid || r.b === uid)).map(r => {
    const o = r.a === uid ? r.b : r.a;
    return { uid: o, name: frName_(o, users), since: r.d.since || '' };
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
  if (!frIs_(rows, me.uid, o)) {
    if (frList_(me.uid, rows, {}).length >= FR_MAX) throw new Error('มีเพื่อนครบ ' + FR_MAX + ' คนแล้ว');
    const pr = frPair_(me.uid, o);
    rows.push(lnkSave_({ kind: 'fr', a: pr[0], b: pr[1], d: { since: todayStr_(), by: me.uid } }, rows));
  }
  return { added: frName_(o) };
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
const fdLeft_ = r => r.d.status === 'forgiven' || r.d.status === 'reject' ? 0 : Math.max(0, r.d.amtS - fdPaid_(r.d, 'ok'));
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
    from: d.from || '', pays: (d.pays || []).map(x => ({ id: x.id, amtS: x.amtS, at: x.at, st: x.st, byMe: x.by === uid })) };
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
  // ทยอยคืนไปแล้ว (ลิงก์จากรายการเดิมในแอป) = ได้รับแล้ว
  (Array.isArray(p.paid) ? p.paid : []).forEach(x => { const s = Math.round(Number(x.amtS) || 0); if (s > 0) d.pays.push({ id: grpTok_().slice(0, 8), amtS: s, at: String(x.at || date).slice(0, 10), by: lender, st: 'ok' }); });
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
  if ((r.d.pays || []).some(x => x.st === 'ok')) throw new Error('มีการคืนเงินไปแล้ว ปฏิเสธไม่ได้');
  r.d.status = 'reject'; r.d.closed = todayStr_();
  lnkSave_(r, rows);
  frNotify_(r.d.by, frName_(me.uid) + ' แจ้งว่ารายการ ' + grpB_(r.d.amtS) + (r.d.title ? ' (' + r.d.title + ')' : '') + ' ไม่ใช่ของเขา');
  return { msg: 'แจ้งเพื่อนแล้วว่าไม่ใช่ของคุณ' };
}

/** แจ้งเตือนส่วนตัว (push 1 ข้อความ = 1 โควตา) · ส่งไม่ถึงถ้าเพื่อนยังไม่ได้แอด OA ก็ไม่เป็นไร */
function frNotify_(uid, text) {
  if (!uid || props.getProperty('FR_NOTIFY') === '0') return;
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
  return Object.assign({ fr: { code: code, url: frUrl_('f=' + code), oaUrl: FR_OA_URL, name: frName_(me.uid, users), friends: friends, suggest: suggest, debts: debts } }, extra || {});
}
/** สรุปสั้นในหน้าแรกของเว็บ */
function frBrief_(uid) {
  const rows = lnkRows_().filter(r => (r.kind === 'debt' || r.kind === 'fr') && (r.a === uid || r.b === uid));
  const open = rows.filter(r => r.kind === 'debt' && fdOpen_(r));
  return { n: rows.filter(r => r.kind === 'fr').length, getS: open.filter(r => r.a === uid).reduce((s, r) => s + fdLeft_(r), 0), oweS: open.filter(r => r.b === uid).reduce((s, r) => s + fdLeft_(r), 0),
    wait: open.filter(r => r.a === uid && fdPaid_(r.d, 'told')).length };
}

/** เส้นทางเดียวกันของเว็บและแอป */
function frRoute_(a, me, body) {
  switch (a) {
    case 'friends':  return frHome_(me);
    case 'peek':     return frPeek_(me, body);
    case 'add':      { const r = frAdd_(me, body); return frHome_(me, { msg: 'เป็นเพื่อนกับ ' + r.added + ' แล้ว' }); }
    case 'del':      frDel_(me, body); return frHome_(me, { msg: 'ลบเพื่อนแล้ว' });
    case 'code':     frCode_(me.uid, lnkRows_(), true); return frHome_(me, { msg: 'ขอลิงก์ใหม่แล้ว ลิงก์เก่าใช้ไม่ได้' });
    case 'new':      fdNew_(me, body); return frHome_(me, { msg: 'บันทึกแล้ว แจ้งเพื่อนให้แล้ว' });
    case 'pay':      return frHome_(me, fdPay_(me, body));
    case 'ok':       return frHome_(me, fdOk_(me, body));
    case 'forgive':  return frHome_(me, fdForgive_(me, body));
    case 'reject':   return frHome_(me, fdReject_(me, body));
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
  const S = v => grpS_(v);
  const paid = (d.payments || []).map(x => ({ amtS: S(x.amount), at: x.date || '' })).filter(x => x.amtS > 0);
  if (S(d.amount) - paid.reduce((s, x) => s + x.amtS, 0) <= 0) throw new Error('รายการนี้คืนครบแล้ว');
  fdNew_(me, { with: body.with, dir: d.dir === 'me' ? 'me' : 'they', amtS: S(d.amount), title: d.title || '', date: d.date || '', due: d.due || '', paid: paid, from: 'app', notify: body.notify !== false });
  oweDelete_([d.id]);
  return frHome_(me, { msg: 'ลิงก์กับเพื่อนแล้ว', docs: oweAll_() });
}

/** แชทส่วนตัวจากคนที่ไม่ใช่เจ้าของ (แอด OA / ทักมา) → ตอบต้อนรับ หรือวิธีใช้ (ปุ่ม "วิธีใช้" ในเมนู) + ปุ่มเปิดเว็บ (reply ไม่เสียโควตา) */
function frWelcome_(token, text) {
  const how = /วิธีใช้|ช่วย|help|ทำอะไร/i.test(String(text || ''));
  const msg = how
    ? '🐱 แมวกวักทำอะไรได้บ้าง\n\n🍜 หารบิลในกลุ่ม\nเชิญแมวกวักเข้ากลุ่ม LINE แล้วพิมพ์ หาร ในกลุ่ม สร้างบิล เลือกคน แมวกวักทวงให้เองตามรอบ\n\n💳 ยอดของฉัน\nกด เปิดแมวกวัก ดูบิลที่ต้องจ่ายและรอรับคืน จ่ายผ่าน QR แนบสลิปได้\n\n👥 เพื่อน · ยืม-คืน\nส่งลิงก์ชวนเป็นเพื่อน จดยืม-ให้ยืม แล้วยอดขึ้นทั้งสองฝั่ง กดแจ้งคืนหรือยืนยันได้เอง\n\nข้อความแจ้งเตือนจากเพื่อนจะส่งมาที่แชทนี้'
    : '🐱 สวัสดีจากแมวกวัก\nช่วยหารบิลในกลุ่ม LINE และจดยืม-คืนกับเพื่อน ยอดขึ้นทั้งสองฝั่ง\n\nใช้เมนูด้านล่างแชท หรือกดปุ่มเพื่อเปิดแมวกวัก ถ้าเพื่อนจดยืมกับคุณหรือแจ้งคืนเงิน ข้อความจะส่งมาที่แชทนี้';
  line_('reply', { replyToken: token, messages: [{ type: 'text', text: msg,
    quickReply: { items: [{ type: 'action', action: { type: 'uri', label: 'เปิดแมวกวัก', uri: frUrl_('') } }, { type: 'action', action: { type: 'uri', label: 'เพื่อน · ยืม-คืน', uri: frUrl_('fr=1') } }] } }] });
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
  const res = rmApi_('post', 'https://api.line.me/v2/bot/richmenu', { size: { width: W, height: H }, selected: true, name: name, chatBarText: 'เมนูแมวกวัก',
    areas: acts.map((a, i) => ({ bounds: { x: i * w, y: 0, width: i === 2 ? W - 2 * w : w, height: H }, action: a })) });
  const blob = UrlFetchApp.fetch(HK_WEB + img + '?v=' + Date.now()).getBlob().setContentType('image/png');
  rmApi_('post', 'https://api-data.line.me/v2/bot/richmenu/' + res.richMenuId + '/content', null, blob);
  return res.richMenuId;
}
function richMenuSetup_() {
  const old = (() => { try { return JSON.parse(props.getProperty('RICH_MENU') || '{}'); } catch (e) { return {}; } })();
  const all = rmMake_('maewkwak-all', 'rm-all.png', [
    { type: 'uri', label: 'เปิดแมวกวัก', uri: frUrl_('') },
    { type: 'uri', label: 'เพื่อน ยืม-คืน', uri: frUrl_('fr=1') },
    { type: 'message', label: 'วิธีใช้', text: 'วิธีใช้' }]);
  rmApi_('post', 'https://api.line.me/v2/bot/user/all/richmenu/' + all);
  const out = { all: all, at: stamp_() };
  const owner = props.getProperty('LINE_USER_ID');
  if (owner) {
    out.owner = rmMake_('maewkwak-owner', 'rm-owner.png', [
      { type: 'uri', label: 'แอปเงิน', uri: HK_WEB + 'money.html' },
      { type: 'uri', label: 'เว็บหารกัน', uri: frUrl_('') },
      { type: 'uri', label: 'เพื่อน ยืม-คืน', uri: frUrl_('fr=1') }]);
    rmApi_('post', 'https://api.line.me/v2/bot/user/' + owner + '/richmenu/' + out.owner);
  }
  [old.all, old.owner].filter(Boolean).forEach(id => { try { rmApi_('delete', 'https://api.line.me/v2/bot/richmenu/' + id); } catch (e) { console.warn(e); } });
  props.setProperty('RICH_MENU', JSON.stringify(out));
  return out;
}
function richMenuSetup() { const r = richMenuSetup_(); console.log(JSON.stringify(r)); return r; }
