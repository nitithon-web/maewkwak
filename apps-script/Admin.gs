/**
 * แมวกวัก — 🛡 หน้าผู้ดูแล (admin.html · เจ้าของเท่านั้น ใช้ key)
 * money_admin = ภาพรวมระบบ ผู้ใช้ โควตา AI/LINE/Google · money_admin_set = ตั้งค่าที่ปรับได้
 * ไม่ส่งค่าลับ (บอกแค่ 4 ตัวท้ายของ key Gemini ไว้เทียบกับ AI Studio)
 */
const ADMIN_AI_DAY = 30;   // ค่าเริ่ม: เพื่อนอ่านใบเสร็จด้วย AI ได้คนละกี่รูป/วัน (ตั้งใหม่ได้ที่ prop HK_AI_DAY)
const ADMIN_AI_RPD = 500;  // ค่าเริ่ม: โควตา Gemini ต่อวันของโปรเจกต์ (free tier 3.5 Flash-Lite) ตั้งใหม่ได้ที่ prop AI_RPD

function adminAiDay_(uid) {
  if (uid) { const u = adminUsers_()[uid]; if (u && u.lim != null) return u.lim; }
  const v = props.getProperty('HK_AI_DAY'); return v === null || v === '' ? ADMIN_AI_DAY : Math.max(0, Math.round(Number(v)) || 0);
}
/** ตั้งค่ารายคน prop USERS_ADMIN {uid: {lim: รูป/วัน (ไม่มี = ค่ากลาง), off: 1 = ระงับแอป+AI}} */
function adminUsers_() { try { return JSON.parse(props.getProperty('USERS_ADMIN') || '{}') || {}; } catch (e) { return {}; } }
function adminOff_(uid) { const u = adminUsers_()[uid]; return !!(u && u.off); }
/** 📈 จำนวนครั้ง AI รายวัน (ย้อนหลัง 30 วัน) prop AI_DAYS {yyyy-MM-dd: n} · บันทึกตอนขึ้นวันใหม่ใน aiHealth_ */
function adminDayLog_(d, n) {
  try {
    let o = {};
    try { o = JSON.parse(props.getProperty('AI_DAYS') || '{}') || {}; } catch (e) {}
    o[d] = Math.max(o[d] || 0, Number(n) || 0);
    Object.keys(o).sort().slice(0, -30).forEach(k => delete o[k]);
    props.setProperty('AI_DAYS', JSON.stringify(o));
  } catch (e) {}
}

/** นับการใช้ AI รายคนต่อวัน (เว็บ) → prop AI_USE {d, u:{uid:n}} · ไม่ต้องแม่นทุกครั้ง ใช้ดูภาพรวม */
function adminAiCount_(uid) {
  try {
    const d = todayStr_();
    let o = {};
    try { o = JSON.parse(props.getProperty('AI_USE') || '{}'); } catch (e) {}
    if (o.d !== d) o = { d: d, u: {} };
    o.u[uid] = (o.u[uid] || 0) + 1;
    let j = JSON.stringify(o);   // ตัดคนที่ใช้น้อยออกจนพอดีเพดาน (เดิม slice ตรงๆ = JSON เสีย ตัวนับรีเซ็ต)
    while (j.length > 8500 && Object.keys(o.u).length > 1) { const k = Object.keys(o.u).sort((a, b) => o.u[a] - o.u[b])[0]; delete o.u[k]; j = JSON.stringify(o); }
    props.setProperty('AI_USE', j);
  } catch (e) {}
}
/** วันล่าสุดที่เปิดเว็บ (วันละครั้งต่อคน) → prop USERS_SEEN {uid: yyyy-MM-dd} */
function adminSeen_(uid) {
  try {
    const d = todayStr_(), cache = CacheService.getScriptCache(), ck = 'seen:' + uid.slice(-16) + d;
    if (cache.get(ck)) return;
    cache.put(ck, '1', 21600);
    let o = {};
    try { o = JSON.parse(props.getProperty('USERS_SEEN') || '{}'); } catch (e) {}
    o[uid] = d;
    let s = JSON.stringify(o);
    if (s.length > 8500) {   // เต็ม: ทิ้งคนที่หายไปนานสุด
      Object.keys(o).sort((a, b) => o[a].localeCompare(o[b])).slice(0, 40).forEach(k => delete o[k]);
      s = JSON.stringify(o);
    }
    props.setProperty('USERS_SEEN', s);
  } catch (e) {}
}

function adminInfo_() {
  const P = props.getProperties(), today = todayStr_(), ym = today.slice(0, 7);
  const out = { status: statusInfo_() };
  const users = hkUsers_(), owner = P.LINE_USER_ID || '';
  let seen = {};
  try { seen = JSON.parse(P.USERS_SEEN || '{}'); } catch (e) {}
  const within = (d, n) => d && daysBetween_(d, today) < n;
  const uids = [...new Set(Object.keys(users).concat(Object.keys(seen)))];
  out.users = { total: uids.length, today: uids.filter(u => seen[u] === today).length, d7: uids.filter(u => within(seen[u], 7)).length, d30: uids.filter(u => within(seen[u], 30)).length,
    recent: [] };
  let use0 = {};
  try { use0 = JSON.parse(P.AI_USE || '{}'); } catch (e) {}
  const adm = adminUsers_(), sess = {};
  try { lnkRows_().filter(r => r.kind === 'sess').forEach(r => { sess[r.a] = (sess[r.a] || 0) + 1; }); } catch (e) {}
  out.users.list = uids.filter(u => u !== owner).sort((a, b) => String(seen[b] || '').localeCompare(String(seen[a] || ''))).slice(0, 200).map(u => ({
    uid: u, name: (users[u] && (users[u].nick || users[u].name)) || 'ไม่มีชื่อ', last: seen[u] || '', web: !!users[u], app: sess[u] || 0,
    ai: use0.d === today ? (use0.u || {})[u] || 0 : 0, lim: adm[u] && adm[u].lim != null ? adm[u].lim : null, off: !!(adm[u] && adm[u].off) }));
  out.users.recent = out.users.list.slice(0, 15);
  try {
    const rows = lnkRows_(), deb = rows.filter(r => r.kind === 'debt'), open = deb.filter(fdOpen_);
    const inFr = {};
    rows.filter(r => r.kind === 'fr').forEach(r => { inFr[r.a] = 1; inFr[r.b] = 1; });
    out.friends = { pairs: rows.filter(r => r.kind === 'fr').length, people: Object.keys(inFr).length, open: open.length, openS: open.reduce((s, r) => s + fdLeft_(r), 0),
      month: deb.filter(r => String(r.d.date || '').slice(0, 7) === ym).length, wait: open.filter(r => fdPaid_(r.d, 'told')).length };
  } catch (e) { out.friends = null; }
  try {
    const bills = grpRows_().filter(b => b.status !== 'void' && String(b.date || '').slice(0, 7) === ym);
    out.bills = { month: bills.length, monthS: bills.reduce((s, b) => s + (b.totalS || 0), 0), waitPeople: bills.reduce((s, b) => s + b.members.filter(m => m.st === 'wait').length, 0) };
  } catch (e) { out.bills = null; }
  // 📨 โควตา LINE รายประเภท + รายกลุ่ม (PUSH_USE) · หน้า "กลุ่ม LINE" ดูว่ากลุ่มไหนใช้ เปลืองอะไร
  try {
    const pu = pushUseGet_(); let prev = {}; try { prev = JSON.parse(P.PUSH_USE_PREV || '{}') || {}; } catch (e) {}
    const size = (() => { try { return JSON.parse(P.GRP_SIZE || '{}') || {}; } catch (e) { return {}; } })(), pend = grpPendQ_(), cfg = grpCfg_(), all = grpRows_('all');
    const day = Utilities.formatDate(new Date(), TZ, 'd'), dim = new Date(Number(ym.slice(0, 4)), Number(ym.slice(5, 7)), 0).getDate();
    try { out.pairLunar = pairLunar_(); out.pairFest = pairFestNow_(); } catch (e) {}
    out.push = { ym: pu.ym, t: pu.t || 0, k: pu.k || {}, prevT: prev.t || 0, prevYm: prev.ym || '', fc: Math.round((pu.t || 0) / Math.max(1, Number(day)) * dim), big: Number(P.GRP_BIG) || 8, perDay: P.GRP_PUSH_DAY == null || P.GRP_PUSH_DAY === '' ? 2 : Number(P.GRP_PUSH_DAY) };
    out.groups = Object.keys(cfg).map(gid => {
      const g = cfg[gid], bs = all.filter(b => b.gid === gid && !b.kind && b.status !== 'void'), last = bs.map(b => String(b.date || '')).sort().pop() || '';
      const u = (pu.g || {})[gid] || { n: 0, c: 0 };
      return { gid: gid, name: g.name || '(ไม่มีชื่อ)', on: !!g.on, n: (size[gid] || [])[0] || Object.keys(g.seen || {}).length, seen: Object.keys(g.seen || {}).length,
        month: bs.filter(b => String(b.date || '').slice(0, 7) === ym).length, open: bs.filter(b => b.status === 'open').length, last: last,
        msgs: u.n, pushes: u.c, pend: (pend[gid] || []).length, push: g.push !== false, recs: all.filter(r => r.kind === 'grec' && r.gid === gid && r.on && !r.deleted).length };
    }).sort((a, b) => b.msgs - a.msgs || (b.on - a.on) || String(b.last).localeCompare(String(a.last)));
  } catch (e) { out.push = null; out.groups = []; console.warn('adminPush: ' + e); }
  let use = {};
  try { use = JSON.parse(P.AI_USE || '{}'); } catch (e) {}
  const h = out.status.ai && out.status.ai.health || {};
  const models = h.models || {}, calls = Object.keys(models).reduce((a, k) => a + (models[k].ok || 0) + (models[k].fail || 0), 0);
  out.ai = { key4: P.GEMINI_API_KEY ? String(P.GEMINI_API_KEY).slice(-4) : '', rpd: Number(P.AI_RPD) || ADMIN_AI_RPD, perDay: adminAiDay_(), callsToday: h.d === today ? calls : 0,
    q429: Object.keys(models).reduce((a, k) => a + (models[k].q || 0), 0),
    people: use.d === today ? Object.keys(use.u || {}).map(u => ({ name: u === owner ? 'คุณ' : (users[u] && (users[u].nick || users[u].name)) || 'ไม่มีชื่อ', n: use.u[u] })).sort((a, b) => b.n - a.n).slice(0, 15) : [] };
  let days = {};
  try { days = JSON.parse(P.AI_DAYS || '{}') || {}; } catch (e) {}
  if (out.ai.callsToday) days[today] = out.ai.callsToday;
  out.ai.days = Object.keys(days).sort().slice(-14).map(d => ({ d: d, n: days[d] }));
  out.settings = { aiReserve: P.AI_RESERVE != null && P.AI_RESERVE !== '' ? Number(P.AI_RESERVE) : 100, aiDay: adminAiDay_(), aiRpd: out.ai.rpd, frNotify: P.FR_NOTIFY !== '0', richMenu: (() => { try { return JSON.parse(P.RICH_MENU || 'null'); } catch (e) { return null; } })() };
  try { out.grants = gachaGrantLog_(); out.grantCap = GACHA_GRANT_CAP; } catch (e) {}
  try { out.feedback = fbList_(); out.fbAi = JSON.parse(props.getProperty('FB_AI_SUM') || 'null'); } catch (e) { out.feedback = []; }
  return out;
}
function adminSet_(b) {
  if (b.fb) { const r = fbSet_(b.fb); return Object.assign(adminInfo_(), { fbTold: r.told, fbLate: !!r.dupLate }); }   // 💬 สถานะเรื่องที่แจ้ง
  if (b.grant) { const g = gachaAdminGrant_(b.grant); return Object.assign(adminInfo_(), { granted: g }); }   // 🎁 เติมของ (Gacha.gs กันเฟ้อ)
  if (b.aiDay != null) { const n = Math.round(Number(b.aiDay)); if (!(n >= 0 && n <= 100)) throw new Error('จำนวนรูปต่อวันต้องอยู่ระหว่าง 0 ถึง 100'); props.setProperty('HK_AI_DAY', String(n)); }
  if (b.aiRpd != null) { const n = Math.round(Number(b.aiRpd)); if (!(n >= 1 && n <= 1e6)) throw new Error('โควตาต่อวันไม่ถูกต้อง'); props.setProperty('AI_RPD', String(n)); }
  if (b.aiReserve != null) { const n = Math.round(Number(b.aiReserve)); if (!(n >= 0 && n <= 1e6)) throw new Error('จำนวนที่กันไว้ไม่ถูกต้อง'); props.setProperty('AI_RESERVE', String(n)); }
  if (b.frNotify != null) props.setProperty('FR_NOTIFY', b.frNotify ? '1' : '0');
  if (b.grpBig != null) { const n = Math.round(Number(b.grpBig)); if (!(n >= 2 && n <= 500)) throw new Error('จำนวนคนต้องอยู่ระหว่าง 2–500'); props.setProperty('GRP_BIG', String(n)); }
  if (b.grpPushDay != null) { const n = Math.round(Number(b.grpPushDay)); if (!(n >= 0 && n <= 20)) throw new Error('จำนวนครั้งต้องอยู่ระหว่าง 0–20'); props.setProperty('GRP_PUSH_DAY', String(n || 0)); }
  if (b.pairLunar) {   // 🧩 วันเทศกาลจันทรคติของเกมจับคู่ {ปี: {cny|moon|krathong: 'YYYY-MM-DD' | ''}} · ว่าง = ใช้ค่าในโค้ด
    let o = {}; try { o = JSON.parse(props.getProperty('PAIR_LUNAR') || '{}'); } catch (e) {}
    Object.keys(b.pairLunar).forEach(y => {
      if (!/^20\d\d$/.test(y)) throw new Error('ปีไม่ถูกต้อง');
      Object.keys(b.pairLunar[y] || {}).forEach(k => {
        if (['cny', 'moon', 'krathong'].indexOf(k) < 0) throw new Error('ไม่มีเทศกาลนี้');
        const v = String(b.pairLunar[y][k] || '');
        if (v && !(new RegExp('^' + y + '-\\d\\d-\\d\\d$').test(v))) throw new Error('วันที่ต้องเป็น ' + y + '-MM-DD');
        o[y] = o[y] || {}; if (v) o[y][k] = v; else delete o[y][k];
      });
    });
    props.setProperty('PAIR_LUNAR', JSON.stringify(o));
  }
  if (b.grp) {   // 📨 ตั้งรายกลุ่ม {gid, push: bool} · ปิดส่งเอง = ทุกอย่างรอตอบกลับตอนมีคนพิมพ์ในกลุ่ม
    grpLocked_(null, () => { const c = grpCfg_(), g = c[String(b.grp.gid || '')]; if (!g) throw new Error('ไม่พบกลุ่มนี้'); if (b.grp.push === false) g.push = false; else delete g.push; grpCfgSave_(c); return {}; });
  }
  if (b.user) {   // ตั้งค่ารายคน {uid, lim: null|n, off: bool, logout: bool}
    const uid = String(b.user.uid || '');
    if (!/^U\w{3,40}$/.test(uid) || uid === props.getProperty('LINE_USER_ID')) throw new Error('ผู้ใช้ไม่ถูกต้อง');
    const o = adminUsers_(), u = o[uid] || {};
    if ('lim' in b.user) { if (b.user.lim === null || b.user.lim === '') delete u.lim; else { const n = Math.round(Number(b.user.lim)); if (!(n >= 0 && n <= 100)) throw new Error('จำนวนรูปต่อวันต้องอยู่ระหว่าง 0 ถึง 100'); u.lim = n; } }
    if ('off' in b.user) { if (b.user.off) u.off = 1; else delete u.off; }
    if (Object.keys(u).length) o[uid] = u; else delete o[uid];
    props.setProperty('USERS_ADMIN', JSON.stringify(o));
    if (b.user.logout || b.user.off) grpLocked_(null, () => { sessKill_(uid); return {}; });
  }
  return adminInfo_();
}

/* ===================== 💬 แจ้งปัญหา / เสนอแนะ (แท็บ Feedback) =====================
 * ส่งจากแอป (⚙ ตั้งค่า) และเว็บหาร (ท้ายหน้าแรก + หน้า error) · คนละ ≤5 เรื่อง/วัน · รูป ≤1 รูป · ข้อความ ≤1,000 ตัว
 * ติดไปเอง: เวอร์ชัน หน้า เครื่อง error ล่าสุด 3 อัน รหัสบิล (ไม่ส่งรายการเงิน)
 * ผู้แจ้งได้การ์ดขอบคุณทาง LINE ทันที · เจ้าของได้สรุปวันละครั้งตอน 20:00 (ไม่มีเรื่อง = ไม่ส่ง) · แก้แล้วกดในหน้าผู้ดูแล = การ์ดแจ้งกลับผู้แจ้ง */
const FB_SHEET = 'Feedback';
const FB_HEAD = ['id', 'at', 'src', 'uid', 'name', 'kind', 'text', 'page', 'cv', 'ua', 'ctx', 'img', 'status', 'note', 'doneAt', 'told', 'rw', 'nom', 'ai', 'dup'];
/** 🎁 ตั๋วสุ่มที่ได้ทุกเรื่อง (เจ้าของตัดสิน 9 ธ.ค. 2569): ปัญหา = ตอนแก้แล้ว · ไอเดีย = ตอนอนุมัติ (ทำเสร็จ = การ์ดแจ้งข่าว ไม่ให้ซ้ำ) */
const FB_TIX = { bug: 1, idea: 2 };
const FB_ST = { new: 'ใหม่', doing: 'จะแก้ / อนุมัติแล้ว', done: 'แก้แล้ว', skip: 'ไม่ทำ' };
function fbSheet_() {
  const ss = ss_();
  let sh = ss.getSheetByName(FB_SHEET);
  if (!sh) { sh = ss.insertSheet(FB_SHEET); sh.appendRow(FB_HEAD); sh.setFrozenRows(1); sh.getRange('A:Q').setNumberFormat('@'); }
  return sh;
}
const fbCut_ = (s, n) => String(s == null ? '' : s).replace(/^[=+\-@\t\r]/, "'$&").slice(0, n);
const fbAt_ = v => v instanceof Date ? Utilities.formatDate(v, TZ, "yyyy-MM-dd'T'HH:mm:ss") : String(v || '');
function fbRows_() {
  const sh = ss_().getSheetByName(FB_SHEET);
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, FB_HEAD.length).getValues().map((r, i) => {
    const o = { row: i + 2 };
    FB_HEAD.forEach((h, j) => { o[h] = h === 'at' || h === 'doneAt' ? fbAt_(r[j]) : String(r[j] == null ? '' : r[j]); });
    try { o.ctx = JSON.parse(o.ctx || '{}'); } catch (e) { o.ctx = {}; }
    try { o.ai = o.ai ? JSON.parse(o.ai) : null; } catch (e) { o.ai = null; }
    return o;
  });
}
/** รับเรื่องใหม่ · who = {src:'app'|'web'|'owner', uid, name} */
function fbSave_(b, who) {
  const kind = b.kind === 'idea' ? 'idea' : 'bug';
  const text = String(b.text || '').replace(/\r/g, '').trim();
  if (text.length < 3) throw new Error('เล่าให้แมวกวักฟังสักนิดก่อนนะ');
  if (text.length > 1000) throw new Error('ข้อความยาวเกิน 1,000 ตัวอักษร');
  if (!aiTake_('fb:' + String(who.uid || who.src).slice(-16) + todayStr_(), 5)) throw new Error('วันนี้แจ้งครบ 5 เรื่องแล้ว พรุ่งนี้แจ้งเพิ่มได้นะ');
  const id = 'F' + Date.now().toString(36).slice(-5).toUpperCase() + Utilities.getUuid().replace(/-/g, '').slice(0, 3).toUpperCase();   // เวลา + สุ่ม (ส่งพร้อมกันไม่ชนกัน)
  let img = '';
  if (b.img) {
    const mime = String(b.mime || 'image/jpeg');
    if (!/^image\/(jpeg|png|webp)$/.test(mime)) throw new Error('แนบได้เฉพาะรูปภาพ');
    const by = Utilities.base64Decode(String(b.img).replace(/^data:[^,]*,/, ''));
    if (by.length > 1.5 * 1024 * 1024) throw new Error('รูปใหญ่เกินไป');
    img = hkFolder_('แจ้งปัญหา').createFile(Utilities.newBlob(by, mime, id + (mime === 'image/png' ? '.png' : '.jpg'))).getId();
  }
  const ctx = JSON.stringify({ errs: (Array.isArray(b.errs) ? b.errs : []).slice(0, 3).map(x => String(x).slice(0, 200)), bill: String(b.bill || '').slice(0, 40), grp: who.grp || '' }).slice(0, 1500);
  fbSheet_().appendRow([id, stamp_(), who.src, who.uid || '', fbCut_(who.name, 60), kind, fbCut_(text, 1000), fbCut_(b.page, 60), fbCut_(b.cv, 12), fbCut_(b.ua, 200), ctx, img, 'new', '', '', '', '', '', '']);
  const owner = props.getProperty('LINE_USER_ID');
  let thanked = false;
  const fr = !who.uid || who.uid === owner || oaFriend_(who.uid);   // 👥 ยังไม่แอดแมวกวัก = LINE ส่งการ์ดให้ไม่ได้ → ชวนแอดในหน้าขอบคุณ
  if (who.uid && who.uid !== owner && fr && pushFunOk_()) {   // 💌 การ์ดขอบคุณ (โควตาใกล้เต็ม = ขึ้นแค่ในหน้าเว็บ/แอป)
    try { LINE_SENDER = null; PUSH_KIND = 'feedback'; line_('push', { to: who.uid, messages: [fbFlex_('ack', kind, text, id, '', who.name)] }); thanked = true; } catch (e) { console.warn('fb ack: ' + e); }
  }
  return fr ? { id: id, kind: kind, thanked: thanked } : { id: id, kind: kind, thanked: false, oaAdd: FR_OA_URL };
}
/** 💌 การ์ดตอบกลับผู้แจ้ง 4 แบบ (ภาพหัวการ์ดไม่ซ้ำกัน · fbart.js สร้าง fb-*.png)
 * ภาพเดียวกับฉากในแอป (fbart.js · แอปขยับได้ LINE ภาพนิ่ง): ack+bug = ตำรวจเหมียวรับแจ้งความ · done+bug = เต่าทองเข้าคุก · ack+idea = ตู้ไปรษณีย์รับใบสมัคร · nom = กระดานผู้เข้าชิง · done+idea = เหรียญเหมียวเบล */
function fbFlex_(step, kind, text, id, note, name, reward) {
  const bug = kind !== 'idea', done = step === 'done', nom = step === 'nom' && !bug;
  const quote = (s => s.length > 120 ? s.slice(0, 118) + '…' : s)(String(text || '').replace(/\s+/g, ' ').trim());
  const T = (t, o) => Object.assign({ type: 'text', text: String(t), wrap: true, size: 'sm', color: OA_C.ink }, o || {});
  const FB_ANIM = { 'fb-bug': 2, 'fb-bug-done': 2, 'fb-idea': 1, 'fb-idea-nom': 1, 'fb-idea-done': 1 };   // ภาพหัวขยับ fba-*.png (APNG 1024×532)
  const hero = f => FB_ANIM[f] ? { type: 'image', url: HK_WEB + 'fba-' + f.slice(3) + '.png?v=' + FB_ANIM[f], size: 'full', aspectRatio: '1040:540', aspectMode: 'cover', animated: true } : ({ type: 'image', url: HK_WEB + f + '.png?v=5', size: 'full', aspectRatio: '1040:540', aspectMode: 'cover' });
  const btn = (c, label) => ({ type: 'box', layout: 'vertical', paddingAll: '12px', paddingTop: '0px', contents: [{ type: 'button', style: 'primary', color: c, height: 'md', action: { type: 'uri', label: label || 'เปิดแมวกวัก', uri: frUrl_('') } }] });
  /* ติดตามสถานะ 2 ขั้นในการ์ด (เจ้าของตัดสิน: ไม่มี "กำลังแก้" ในการ์ด LINE · ในแอป/เว็บ เรื่องที่ฉันแจ้ง ยังมีครบ 3) */
  const track = n => ({ type: 'box', layout: 'horizontal', alignItems: 'center', spacing: 'xs', margin: 'md', contents: ['ได้รับเรื่อง', 'แก้เสร็จ'].map((l, i) => ({ type: 'box', layout: 'vertical', flex: 1, spacing: 'xs', alignItems: 'center', contents: [
      { type: 'box', layout: 'vertical', width: '100%', height: '6px', cornerRadius: '3px', backgroundColor: i < n ? (n === 2 ? '#2f8a4a' : '#d6453d') : '#e7e3dc', contents: [] },
      T(l, { size: 'xxs', color: i < n ? OA_C.ink : '#a19d95', align: 'center', weight: i === n - 1 ? 'bold' : 'regular' })] })) });
  let alt, body, foot;
  /* 🎁 กล่องรางวัล (การ์ดแก้แล้ว/ได้รางวัล) → ปุ่มรับที่หน้ากิจกรรม */
  const gift = (bg, fg) => reward ? [{ type: 'box', layout: 'horizontal', margin: 'md', spacing: 'md', paddingAll: '10px', cornerRadius: '10px', backgroundColor: bg, alignItems: 'center', contents: [
    T('🎁', { size: 'xl', flex: 0 }), { type: 'box', layout: 'vertical', flex: 1, contents: [T('รางวัลของคุณ', { size: 'xxs', color: fg, weight: 'bold' }),
      T(bug ? 'ตั๋วสุ่มการ์ดแมว ' + reward + ' ใบ + ภารกิจ "แจ้งปัญหาที่แก้แล้ว" +1 · กดรับที่หน้ากิจกรรม' : 'ตั๋วสุ่มการ์ดแมว ' + reward + ' ใบ + ภารกิจ "ไอเดียเข้าชิงเหมียวเบล" +1 · กดรับที่หน้ากิจกรรม', { size: 'xs', color: OA_C.ink })] }] }] : [];
  const actUrl = HK_WEB + 'activity.html';   // 🎁 กิจกรรมอยู่ในแอป (10 ธ.ค. 2569 · เว็บหารในกลุ่มไม่มีหน้ากิจกรรมแล้ว)
  if (bug && !done) {
    alt = 'ขอบคุณที่แจ้งปัญหานะ · แมวกวักได้รับเรื่องแล้ว จะรีบแก้ให้';
    body = [hero('fb-bug'), { type: 'box', layout: 'vertical', paddingAll: '16px', spacing: 'sm', contents: [
      T('ขอบคุณที่แจ้งปัญหานะ', { weight: 'bold', size: 'lg' }),
      T('ตำรวจเหมียวรับแจ้งความแล้ว 🚓 จะออกตามจับเต่าทองตัวนี้ให้ จับได้ (แก้เสร็จ) เมื่อไรจะบอกในแชทนี้ พร้อมรางวัลตั๋วสุ่มการ์ดแมว 🎁', { size: 'xs', color: OA_C.mute }),
      { type: 'box', layout: 'horizontal', margin: 'md', spacing: 'md', contents: [
        { type: 'box', layout: 'vertical', width: '4px', backgroundColor: '#d6453d', cornerRadius: '2px', contents: [] },
        { type: 'box', layout: 'vertical', flex: 1, spacing: 'xs', contents: [T('📋 ใบแจ้งความ · ' + id, { size: 'xxs', color: '#b3352c', weight: 'bold' }), T(quote, { size: 'xs', maxLines: 4 })] }] }] }];
    foot = btn('#1c1f1c');
  } else if (bug) {
    alt = 'แก้ไขเรียบร้อยแล้ว ✅ ปัญหาที่คุณแจ้งไว้แก้เสร็จแล้ว';
    body = [hero('fb-bug-done'), { type: 'box', layout: 'vertical', paddingAll: '16px', spacing: 'sm', backgroundColor: '#f4fbf5', contents: [
      T('จับเต่าทองเข้าคุกแล้ว! แก้ไขเรียบร้อย ✅', { weight: 'bold', size: 'lg', color: '#1f5c33' }),
      T('ปัญหาที่คุณแจ้งไว้แก้เสร็จแล้ว ลองเปิดแมวกวักอีกครั้งได้เลย ขอบคุณที่ช่วยให้แมวกวักดีขึ้นนะ', { size: 'xs', color: '#3f5d47' }),
      track(2),
      { type: 'box', layout: 'vertical', margin: 'md', paddingAll: '10px', cornerRadius: '10px', backgroundColor: '#ffffff', borderWidth: '1px', borderColor: '#cfe6d4', spacing: 'xs', contents: [
        T('เรื่องที่แจ้ง · ' + id, { size: 'xxs', color: '#2f8a4a', weight: 'bold' }), T(quote, { size: 'xs', maxLines: 3, color: OA_C.mute }),
        ...(note ? [{ type: 'separator', margin: 'sm', color: '#e3efe6' }, T('🛠 สิ่งที่แก้: ' + String(note).slice(0, 200), { size: 'xs', margin: 'sm' })] : [])] },
      ...gift('#fff4d6', '#8a6200')] }];
    foot = reward ? { type: 'box', layout: 'vertical', paddingAll: '12px', paddingTop: '0px', spacing: 'sm', contents: [
      { type: 'button', style: 'primary', color: '#2f8a4a', height: 'md', action: { type: 'uri', label: '🎁 รับรางวัล', uri: actUrl } },
      { type: 'button', style: 'secondary', height: 'sm', action: { type: 'uri', label: 'ลองเปิดแมวกวัก', uri: frUrl_('') } }] } : btn('#2f8a4a', 'ลองเปิดแมวกวัก');
  } else if (nom) {
    alt = '📜 ไอเดียของคุณผ่านการอนุมัติ เข้าชิงรางวัลเหมียวเบลแล้ว';
    const step2 = (l, on, c) => ({ type: 'box', layout: 'horizontal', spacing: 'sm', alignItems: 'center', flex: 1, contents: [
      { type: 'box', layout: 'vertical', width: '14px', height: '14px', cornerRadius: '7px', backgroundColor: on ? c : '#ffffff', borderWidth: '2px', borderColor: on ? c : '#c9bfdc', contents: [] },
      T(l, { size: 'xxs', color: on ? OA_C.ink : '#9a91ab', weight: on ? 'bold' : 'regular', flex: 1 })] });
    body = [hero('fb-idea-nom'), { type: 'box', layout: 'vertical', paddingAll: '16px', spacing: 'sm', contents: [
      T('ไอเดียของคุณได้เข้าชิงรางวัลเหมียวเบล 📜', { weight: 'bold', size: 'lg' }),
      T('คณะกรรมการแมวกวักอนุมัติแล้ว ไอเดียนี้จะถูกนำไปปรับปรุงแมวกวัก รับรางวัลไปเลยตอนนี้ ทำเสร็จเมื่อไรจะประกาศให้รู้ในแชทนี้ 🏅', { size: 'xs', color: OA_C.mute }),
      { type: 'box', layout: 'horizontal', margin: 'md', spacing: 'md', contents: [step2('📜 เข้าชิงแล้ว', true, '#8e5bd1'), step2('🏅 ได้ใช้จริง', false, '#e0a63a')] },
      { type: 'box', layout: 'vertical', margin: 'md', paddingAll: '12px', cornerRadius: '10px', backgroundColor: '#f3eefb', spacing: 'xs', contents: [
        T('ผลงานที่เข้าชิง · ' + id, { size: 'xxs', color: '#6e3fb3', weight: 'bold' }), T('“' + quote + '”', { size: 'sm', maxLines: 4, color: '#2e2540' })] }, ...gift('#fff4d6', '#8a6200')] }];
    foot = reward ? { type: 'box', layout: 'vertical', paddingAll: '12px', paddingTop: '0px', contents: [{ type: 'button', style: 'primary', color: '#8e5bd1', height: 'md', action: { type: 'uri', label: '🎁 รับรางวัล', uri: actUrl } }] } : btn('#1c1f1c');
  } else if (!done) {
    alt = 'ขอบคุณสำหรับคำแนะนำนะ · แมวกวักได้รับไอเดียแล้ว';
    body = [hero('fb-idea'), { type: 'box', layout: 'vertical', paddingAll: '16px', spacing: 'sm', backgroundColor: '#f6fbff', contents: [
      T('ขอบคุณสำหรับคำแนะนำนะ 💌', { weight: 'bold', size: 'lg' }),
      T('รับใบสมัครไอเดียของคุณแล้ว 📮 แมวกวักจะอ่านทุกไอเดียอย่างตั้งใจ ถ้าได้รับอนุมัติ ไอเดียจะได้เข้าชิงรางวัลเหมียวเบล และจะบอกในแชทนี้', { size: 'xs', color: OA_C.mute }),
      { type: 'box', layout: 'vertical', margin: 'md', paddingAll: '12px', cornerRadius: '10px', backgroundColor: '#e3f0fa', spacing: 'xs', contents: [
        T('📮 ใบสมัครไอเดีย · ' + id, { size: 'xxs', color: '#2b6cb0', weight: 'bold' }), T('“' + quote + '”', { size: 'sm', maxLines: 4, color: '#1d3a57' })] }] }];
    foot = { type: 'box', layout: 'vertical', paddingAll: '12px', paddingTop: '0px', backgroundColor: '#f6fbff', contents: [{ type: 'button', style: 'primary', color: '#1c1f1c', height: 'md', action: { type: 'uri', label: 'เปิดแมวกวัก', uri: frUrl_('') } }] };
  } else {
    alt = '🏅 ยินดีด้วย! คุณได้รับรางวัลเหมียวเบล ไอเดียของคุณได้ใช้จริงแล้ว';
    const d = String(todayStr_()).split('-'), when = Number(d[2]) + ' ' + TH_MON[Number(d[1]) - 1] + ' ' + (Number(d[0]) + 543);
    body = [hero('fb-idea-done'), { type: 'box', layout: 'vertical', paddingAll: '14px', backgroundColor: '#fff4d9', contents: [
      { type: 'box', layout: 'vertical', paddingAll: '14px', cornerRadius: '12px', borderWidth: '3px', borderColor: '#e0a63a', backgroundColor: '#fffdf5', spacing: 'sm', contents: [
        T('ประกาศรางวัลเหมียวเบล', { size: 'xs', color: '#b3352c', weight: 'bold', align: 'center' }),
        T('ยินดีด้วย! ' + (name ? 'คุณ' + String(name).slice(0, 30) : 'คุณ') + ' ได้รับรางวัลเหมียวเบล 🏅', { weight: 'bold', size: 'lg', align: 'center', color: '#5a3d00' }),
        T('สาขาไอเดียที่ทำให้แมวกวักดีขึ้น', { size: 'xs', color: '#8a6a2a', align: 'center' }),
        { type: 'separator', margin: 'md', color: '#f1dfae' },
        T('จากไอเดีย “' + quote + '”', { size: 'xs', maxLines: 3, color: '#4a3b10', margin: 'md' }),
        ...(note ? [T('✨ สิ่งที่ทำแล้ว: ' + String(note).slice(0, 200), { size: 'xs', color: '#4a3b10' })] : []),
        T('ตอนนี้มีในแมวกวักแล้ว ลองเปิดดูได้เลย ขอบคุณที่ช่วยคิดนะ', { size: 'xs', color: '#6b665a' }),
        T('คณะกรรมการแมวกวัก · ' + when + ' · ' + id, { size: 'xxs', color: '#a08a5a', align: 'center', margin: 'md' })] },
      ...gift('#ffffff', '#b3352c')] }];
    foot = { type: 'box', layout: 'vertical', paddingAll: '12px', paddingTop: '0px', spacing: 'sm', backgroundColor: '#fff4d9', contents: [
      ...(reward ? [{ type: 'button', style: 'primary', color: '#e0a63a', height: 'md', action: { type: 'uri', label: '🏅 รับรางวัล', uri: actUrl } }] : []),
      { type: 'button', style: reward ? 'secondary' : 'primary', color: reward ? undefined : '#e0a63a', height: reward ? 'sm' : 'md', action: { type: 'uri', label: 'ไปดูของใหม่', uri: frUrl_('') } }] };
  }
  return { type: 'flex', altText: alt, contents: { type: 'bubble', size: 'mega',
    body: { type: 'box', layout: 'vertical', paddingAll: '0px', contents: body }, footer: foot,
    styles: done ? { footer: { backgroundColor: bug ? '#f4fbf5' : '#fff4d9' } } : !bug && !nom ? { footer: { backgroundColor: '#f6fbff' } } : undefined } };
}
/** 🗓 สรุปให้เจ้าของวันละครั้ง 20:00 (เรื่องที่เข้ามาตั้งแต่สรุปครั้งก่อน · ไม่มี = ไม่ส่ง) · เรียกใน checkReminders */
function fbDigest_(force) {
  const now = new Date(), d = Utilities.formatDate(now, TZ, 'yyyy-MM-dd');
  if (!force && (Number(Utilities.formatDate(now, TZ, 'H')) < 20 || props.getProperty('FB_DIGEST') === d)) return null;
  props.setProperty('FB_DIGEST', d);
  const since = props.getProperty('FB_SINCE') || '', at = stamp_();
  const rows = fbRows_().filter(r => r.at > since && r.at <= at);
  props.setProperty('FB_SINCE', at);
  if (!rows.length) return 0;
  let ai = null;
  try { ai = fbTriage_(); } catch (e) { console.warn('fbTriage: ' + e); }
  const aiOf = {}; ((ai && ai.items) || []).forEach(x => { aiOf[x.id] = x; });
  const bug = rows.filter(r => r.kind !== 'idea').length, src = { app: 'แอป', web: 'เว็บหาร', owner: 'คุณ' };
  const lines = rows.slice(0, 12).map(r => { const x = aiOf[r.id]; return (r.kind === 'idea' ? '💡 ' : '🐞 ') + (r.name || 'ไม่มีชื่อ') + ' (' + (src[r.src] || r.src) + (r.page ? ' · ' + r.page : '') + ')' + (x ? '  🤖 ' + x.verdict + ' ' + '★'.repeat(x.worth || 0) : '') + '\n   ' + (x && x.summary ? x.summary : r.text.replace(/\s+/g, ' ').slice(0, 90)) + (r.img ? ' 📎' : ''); });
  // #18 สถานีตำรวจเหมียวรายงานตัว
  pushCard_(oaCard_({ theme: 'night', hero: '18', alt: 'สรุปแจ้งปัญหา ' + bug + ' · คำแนะนำ ' + (rows.length - bug), kicker: 'สรุปแจ้งปัญหา / เสนอแนะ', title: '🐞 ปัญหา ' + bug + ' · 💡 คำแนะนำ ' + (rows.length - bug),
    sub: ai && ai.overview ? '🤖 AI สรุป: ' + String(ai.overview).slice(0, 300) : '',
    body: [{ t: 'note', x: lines.slice(0, 8).join('\n').slice(0, 1800) }].concat(rows.length > 8 ? [{ t: 'note', x: '…และอีก ' + (rows.length - 8) + ' เรื่อง' }] : []),
    btns: [{ label: 'ดูทั้งหมด / ตอบกลับ', action: { type: 'uri', uri: HK_WEB + 'admin.html#fb' } }] }));
  return rows.length;
}
const fbCan_ = r => /^U\w{10,}$/.test(r.uid) && r.uid !== props.getProperty('LINE_USER_ID');
/** ให้รางวัลเรื่องนี้ (ครั้งเดียวต่อแถว): ตั๋วสุ่ม + นับภารกิจ "ช่วยแมวกวัก" · คืนจำนวนตั๋วที่ให้ (0 = เคยให้แล้ว/ให้ไม่ได้) */
function fbReward_(sh, r) {
  if (r.rw || !fbCan_(r)) return 0;
  const idea = r.kind === 'idea', n = idea ? FB_TIX.idea : FB_TIX.bug;
  grpLocked_(null, () => { gachaStat_(r.uid, idea ? { meowbel: 1 } : { bugfix: 1 }); gachaGrant_(r.uid, n, idea ? 'ไอเดียผ่านการอนุมัติ' : 'แจ้งปัญหาที่แก้แล้ว'); return {}; });
  r.rw = stamp_(); sh.getRange(r.row, FB_HEAD.indexOf('rw') + 1).setValue(r.rw);
  return n;
}
/** เปลี่ยนสถานะ 1 แถว + รางวัล + การ์ด (tell) */
function fbApply_(sh, r, st, note, tell) {
  const col = h => FB_HEAD.indexOf(h) + 1, idea = r.kind === 'idea';
  sh.getRange(r.row, col('status')).setValue(st); r.status = st;
  if (note != null) { r.note = fbCut_(note, 500); sh.getRange(r.row, col('note')).setValue(r.note); }
  if (st === 'done' && !r.doneAt) { r.doneAt = stamp_(); sh.getRange(r.row, col('doneAt')).setValue(r.doneAt); }
  const n = (idea ? st === 'doing' || st === 'done' : st === 'done') ? fbReward_(sh, r) : 0;
  if (r.uid && (st === 'done' || (idea && st === 'doing'))) fbNewsAdd_(r.uid, { id: r.id, kind: r.kind, st: st, n: n || (r.rw ? (idea ? FB_TIX.idea : FB_TIX.bug) : 0) });   // 📣 บอกในเว็บ/แอปครั้งถัดไป (ไม่ต้องแอดเพื่อน ไม่ใช้โควตา)
  let told = false;
  if (tell && fbCan_(r)) {
    LINE_SENDER = null;
    if (idea && st === 'doing' && !r.nom) {   // 📜 อนุมัติ = การ์ดเข้าชิงเหมียวเบล + รางวัล
      PUSH_KIND = 'feedback'; line_('push', { to: r.uid, messages: [fbFlex_('nom', r.kind, r.text, r.id, '', r.name, n || (r.rw ? FB_TIX.idea : 0))] });
      r.nom = stamp_(); sh.getRange(r.row, col('nom')).setValue(r.nom); told = true;
    } else if (st === 'done' && !r.told) {   // ✅ แก้แล้ว (มีรางวัล) · 🏅 ไอเดียทำแล้ว (แจ้งข่าว · รางวัลให้ไปตอนอนุมัติ)
      PUSH_KIND = 'feedback'; line_('push', { to: r.uid, messages: [fbFlex_('done', r.kind, r.text, r.id, r.note, r.name, idea ? 0 : (n || (r.rw ? FB_TIX.bug : 0)))] });
      r.told = stamp_(); sh.getRange(r.row, col('told')).setValue(r.told); told = true;
    }
  }
  return { told: told, n: n };
}
/** 🛡 หน้าผู้ดูแล: เปลี่ยนสถานะ {id, status, note, tell, dup} · tell = ส่งการ์ดให้ผู้แจ้ง (ครั้งเดียวต่อขั้น)
 * dup = รหัสเรื่องต้นทางที่ซ้ำกัน ('' = เลิกผูก) · เรื่องซ้ำที่แจ้งก่อนต้นทางเสร็จ = ได้รางวัลและการ์ดเหมือนต้นทาง · แจ้งหลังต้นทางเสร็จแล้ว = ไม่ทำ (ไม่มีรางวัล)
 * ต้นทางเปลี่ยนสถานะ = เรื่องซ้ำทุกเรื่องเปลี่ยนตาม (เจ้าของตัดสิน 9 ธ.ค. 2569) */
function fbSet_(p) {
  const sh = fbSheet_(), rows = fbRows_(), r = rows.find(x => x.id === String(p.id || ''));
  if (!r) throw new Error('ไม่พบเรื่องนี้');
  if (sh.getRange(1, FB_HEAD.length).getValue() !== FB_HEAD[FB_HEAD.length - 1]) sh.getRange(1, FB_HEAD.length).setValue(FB_HEAD[FB_HEAD.length - 1]);
  if (p.dup != null) {
    const o = p.dup ? rows.find(x => x.id === String(p.dup)) : null;
    if (p.dup && (!o || o.id === r.id)) throw new Error('ไม่พบเรื่องต้นทาง');
    if (o && (o.kind === 'idea') !== (r.kind === 'idea')) throw new Error('เรื่องต้นทางต้องเป็นประเภทเดียวกัน');
    if (o && o.dup) throw new Error('เรื่องต้นทางเป็นเรื่องซ้ำอยู่แล้ว เลือก ' + o.dup + ' แทน');
    r.dup = o ? o.id : ''; sh.getRange(r.row, FB_HEAD.indexOf('dup') + 1).setValue(r.dup);
    if (o) {
      const late = o.status === 'done' && o.doneAt && r.at > o.doneAt;
      if (late) { fbApply_(sh, r, 'skip', 'เรื่องซ้ำกับ ' + o.id + ' ที่ทำเสร็จไปก่อนแล้ว', false); return { told: false, rewarded: false, dupLate: true }; }
      const res = o.status === 'new' ? { told: false, n: 0 } : fbApply_(sh, r, o.status, p.note != null ? p.note : o.note, !!p.tell);
      return { told: res.told, rewarded: !!r.rw };
    }
  }
  const st = FB_ST[p.status] ? p.status : r.status;
  const res = fbApply_(sh, r, st, p.note, !!p.tell);
  let told = res.told, dups = 0;
  if (p.status && st !== 'new') rows.filter(d => d.dup === r.id && d.id !== r.id && d.status !== 'skip').forEach(d => {   // 🔁 เรื่องซ้ำเดินตามต้นทาง
    const x = fbApply_(sh, d, st, p.note != null ? p.note : null, !!p.tell); dups++; told = told || x.told;
  });
  return { told: told, rewarded: !!r.rw, dups: dups };
}
/* 📣 ข่าวเรื่องที่แจ้ง (prop FB_NEWS = {uid: [{id,kind,st,n,at}]}) · หน้าแรกเว็บหารโชว์ป้าย → แตะ = ดูสถานะ + hk_fb_seen ล้าง · เก็บ 60 วัน คนละ ≤5 */
function fbNewsAll_() { try { return JSON.parse(props.getProperty('FB_NEWS') || '{}') || {}; } catch (e) { return {}; } }
function fbNewsAdd_(uid, x) {
  const all = fbNewsAll_(), today = todayStr_();
  Object.keys(all).forEach(u => { all[u] = (all[u] || []).filter(y => daysBetween_(y.at, today) <= 60); if (!all[u].length) delete all[u]; });
  if (x.st === 'done' && x.kind === 'idea' && !x.n) x.n = 0;
  all[uid] = (all[uid] || []).filter(y => y.id !== x.id).concat([Object.assign({ at: today }, x)]).slice(-5);
  props.setProperty('FB_NEWS', JSON.stringify(all));
}
function fbNewsOf_(uid) { return (fbNewsAll_()[uid] || []).map(x => ({ id: x.id, kind: x.kind, st: x.st, n: x.n || 0 })); }
function fbNewsSeen_(uid) { const all = fbNewsAll_(); if (all[uid]) { delete all[uid]; props.setProperty('FB_NEWS', JSON.stringify(all)); } return {}; }
/** 📋 เรื่องที่ฉันแจ้ง (ผู้แจ้งเห็นสถานะสดในแผ่นแจ้งปัญหา · ไม่ใช้โควตา LINE) */
function fbMine_(uid) {
  if (!uid) return { mine: [] };
  return { mine: fbRows_().filter(r => r.uid === uid).reverse().slice(0, 20).map(r => ({ id: r.id, at: r.at, kind: r.kind, text: r.text.slice(0, 160), status: r.status || 'new',
    note: r.status === 'done' ? String(r.note || '').slice(0, 200) : '', rw: !!r.rw, nom: !!r.nom })) };
}
/** 🤖 ให้ AI คัดเรื่องที่ยังไม่ได้คัด (สถานะใหม่/กำลังทำ) ทีละไม่เกิน 15 เรื่อง · เขียนผลลงคอลัมน์ ai · สรุปรวมเก็บ FB_AI_SUM
 * ดูว่าคุ้มทำไหม: บั๊กจริงหรือใช้งานไม่เป็น · ไอเดียช่วยคนส่วนใหญ่ไหม · ซ้ำเรื่องไหน · ความรุนแรง/แรงที่ต้องใช้ · ข้อความตอบกลับที่แนะนำ */
function fbTriage_(all) {
  if (!props.getProperty('GEMINI_API_KEY')) return null;
  const rows = fbRows_(), open = rows.filter(r => r.status === 'new' || r.status === 'doing');
  const todo = open.filter(r => all || !r.ai).slice(-15);
  if (!todo.length) return { items: [], overview: (JSON.parse(props.getProperty('FB_AI_SUM') || '{}') || {}).text || '' };
  const ctx = 'แอป "แมวกวัก": แอปจดรายรับรายจ่ายส่วนตัว (PWA) + เว็บหารบิลในกลุ่ม LINE (สร้างบิล จ่ายผ่าน QR แนบสลิป AI ตรวจสลิป ทวงอัตโนมัติ กองกลาง) + ยืม-คืนกับเพื่อน + กิจกรรมการ์ดแมวสะสม · ผู้ใช้เป็นคนไทยทั่วไป ใช้ในมือถือ · ทีมพัฒนาคนเดียว';
  const S = (type, extra) => Object.assign({ type: type }, extra || {});
  const list = todo.map(r => ({ id: r.id, kind: r.kind === 'idea' ? 'ข้อเสนอแนะ' : 'แจ้งปัญหา', text: r.text.slice(0, 600), page: r.page, ver: r.cv, device: String(r.ua || '').split(' · ').slice(0, 2).join(' · '), errors: (r.ctx.errs || []).slice(0, 3), hasImage: !!r.img }));
  const others = open.filter(r => todo.indexOf(r) < 0).slice(-20).map(r => r.id + ': ' + r.text.slice(0, 80));
  const out = aiJson_(null, null, [
    'คุณคือ product manager อาวุโสที่ช่วยคัดเรื่องที่ผู้ใช้แจ้งเข้ามา ให้เจ้าของแอปตัดสินใจว่าควรทำอะไรก่อน ตอบเป็นภาษาไทยสั้น กระชับ ตรงไปตรงมา',
    ctx,
    'สำหรับแต่ละเรื่อง ประเมิน:',
    '- type: บั๊กจริง (ระบบทำงานผิด) | ใช้งานไม่เป็น (ระบบถูกแต่ผู้ใช้ไม่เข้าใจ = ควรปรับคำ/หน้าตา) | ไอเดียดี (ช่วยผู้ใช้ส่วนใหญ่) | ไอเดียเฉพาะคน | ซ้ำ | ไม่เกี่ยว/สแปม',
    '- worth 1-5: คุ้มที่จะทำแค่ไหน (ผลกระทบต่อผู้ใช้ × ความถี่ ÷ แรงที่ต้องใช้) · บั๊กที่ทำให้เงินผิดหรือจ่ายไม่ได้ = 5',
    '- verdict: ทำเลย | ควรทำ | ไว้ก่อน | ไม่ต้องทำ',
    '- severity: สูง | กลาง | ต่ำ · effort: เล็ก (ไม่ถึงชั่วโมง) | กลาง | ใหญ่ (หลายวัน)',
    '- summary: สรุปเรื่องในประโยคเดียว · why: เหตุผลสั้นๆ ว่าทำไมให้คะแนนนี้ ถ้ามีข้อผิดพลาด (errors) ให้บอกว่าน่าจะเกิดจากอะไร',
    '- dup: id ของเรื่องที่ซ้ำกัน (จากรายการนี้หรือเรื่องค้างอื่น) ถ้าไม่ซ้ำเว้นว่าง · next: ขั้นถัดไปที่ควรทำ เช่น ถามผู้ใช้เพิ่ม ลองทำซ้ำในเครื่องไหน แก้ตรงไหน',
    'overview: สรุปภาพรวมทุกเรื่องที่ค้างใน 2-3 ประโยค บอกว่าควรทำอะไรก่อนสุด และมีเรื่องไหนรวมกันได้',
    'อย่าแต่งข้อเท็จจริงที่ไม่มีในข้อความ ถ้าข้อมูลไม่พอให้ worth กลางๆ และ next = ถามผู้ใช้เพิ่ม',
    'เรื่องค้างอื่น (ไว้เช็กซ้ำ): ' + JSON.stringify(others),
    'เรื่องที่ต้องคัด: ' + JSON.stringify(list)
  ].join('\n'), S('OBJECT', { properties: {
    items: S('ARRAY', { items: S('OBJECT', { properties: { id: S('STRING'), type: S('STRING', { enum: ['บั๊กจริง', 'ใช้งานไม่เป็น', 'ไอเดียดี', 'ไอเดียเฉพาะคน', 'ซ้ำ', 'ไม่เกี่ยว/สแปม'] }), worth: S('INTEGER'), verdict: S('STRING', { enum: ['ทำเลย', 'ควรทำ', 'ไว้ก่อน', 'ไม่ต้องทำ'] }), severity: S('STRING', { enum: ['สูง', 'กลาง', 'ต่ำ'] }), effort: S('STRING', { enum: ['เล็ก', 'กลาง', 'ใหญ่'] }), summary: S('STRING'), why: S('STRING'), dup: S('STRING'), next: S('STRING') }, required: ['id', 'type', 'worth', 'verdict', 'severity', 'effort', 'summary', 'why'] }) }),
    overview: S('STRING') }, required: ['items', 'overview'] }));
  const sh = fbSheet_(), col = FB_HEAD.indexOf('ai') + 1, at = stamp_();
  const items = (out.items || []).filter(x => todo.some(r => r.id === x.id)).map(x => Object.assign({}, x, { worth: Math.max(1, Math.min(5, Math.round(Number(x.worth) || 3))), at: at }));
  items.forEach(x => { const r = todo.find(y => y.id === x.id); sh.getRange(r.row, col).setValue(JSON.stringify(x).slice(0, 2000)); });
  props.setProperty('FB_AI_SUM', JSON.stringify({ at: at, text: String(out.overview || '').slice(0, 900), n: open.length }));
  return { items: items, overview: out.overview || '' };
}
function fbList_() {
  return fbRows_().reverse().slice(0, 80).map(r => ({ id: r.id, at: r.at, src: r.src, name: r.name, kind: r.kind, text: r.text, page: r.page, cv: r.cv, ua: r.ua, errs: r.ctx.errs || [], bill: r.ctx.bill || '',
    img: r.img ? 'https://drive.google.com/file/d/' + r.img + '/view' : '', status: r.status || 'new', note: r.note, doneAt: r.doneAt, told: !!r.told, rw: !!r.rw, nom: !!r.nom, dup: r.dup || '', ai: r.ai, canTell: /^U\w{10,}$/.test(r.uid) && r.uid !== props.getProperty('LINE_USER_ID') }));
}

/* ===================== 🎭 คลังตัวละคร (เฉพาะเจ้าของ · เรียกได้ด้วย key เท่านั้น ผู้ใช้ทั่วไปเรียกไม่ได้) =====================
 * เก็บในไดรฟ์ของเจ้าของ โฟลเดอร์ "แมวกวัก - ตัวละคร": <id>.json = ข้อมูล + ภาพ SVG ทุกมุม · index.json = ข้อมูลย่อ + ภาพหน้าตรง
 * ภาพและเรื่องราวไม่อยู่ในรีโป (รีโปเปิดสาธารณะ) */
const CHAR_TXT = ['name', 'en', 'role', 'quote', 'age', 'job', 'study', 'mean', 'weak', 'note', 'bio', 'fam', 'sex', 'born', 'zod', 'nak', 'mbti', 'wt', 'blood', 'group'], CHAR_LIST = ['trait', 'like', 'dislike', 'pay', 'rel', 'edu', 'hob', 'side', 'home', 'cards'], CHAR_ID = /^[a-z0-9-]{2,24}$/, CHAR_RES = ['index', 'meta', 'gods'], CHAR_CAP = { note: 3000, bio: 1500, fam: 300 };
function charFolder_() {
  const id = props.getProperty('CHAR_FOLDER_ID');
  if (id) { try { const f = DriveApp.getFolderById(id); if (!f.isTrashed()) return f; } catch (e) {} }
  const f = DriveApp.createFolder('แมวกวัก - ตัวละคร');
  props.setProperty('CHAR_FOLDER_ID', f.getId());
  return f;
}
function charFile_(name) { const it = charFolder_().getFilesByName(name); return it.hasNext() ? it.next() : null; }
function charRead_(name) { const f = charFile_(name); if (!f) return null; try { return JSON.parse(f.getBlob().getDataAsString('UTF-8')); } catch (e) { throw new Error('ไฟล์ตัวละครเสีย: ' + name + ' (กู้รุ่นก่อนได้ในไดรฟ์)'); } }
function charWrite_(name, o) { const t = JSON.stringify(o), f = charFile_(name); if (f) f.setContent(t); else charFolder_().createFile(name, t, 'application/json'); }
function charSvg_(s) { s = String(s || ''); return /^<svg[\s>]/.test(s) && !/<script|<foreignObject|\son\w+\s*=|javascript:/i.test(s) ? s : ''; }
function charMeta_(c) { const o = Object.assign({}, c), v = (c.art && c.art.views) || []; ['art', 'bio', 'links', 'rel', 'cards'].forEach(k => { delete o[k]; }); o.front = v[0] ? v[0][1] : ''; return o; }
/** รับเฉพาะช่องที่รู้จัก · ส่งมาไม่ครบ = ช่องที่ไม่ส่งใช้ของเดิม (แก้ข้อความอย่างเดียวไม่ต้องส่งภาพ) */
function charClean_(p, old) {
  const o = Object.assign({}, old || {}), col = x => /^#[0-9a-f]{6}$/i.test(String(x || ''));
  o.id = String(p.id);
  CHAR_TXT.forEach(k => { if (p[k] != null) o[k] = String(p[k]).trim().slice(0, CHAR_CAP[k] || 120); });
  CHAR_LIST.forEach(k => { if (Array.isArray(p[k])) o[k] = p[k].map(x => String(x).trim().slice(0, 300)).filter(Boolean).slice(0, 20); });
  if (Array.isArray(p.links)) o.links = p.links.filter(x => Array.isArray(x) && /^[a-z0-9-]{2,24}$/.test(String(x[0]))).slice(0, 60).map(x => [String(x[0]), String(x[1] || '').slice(0, 20), String(x[2] || '').slice(0, 60), String(x[3] || '').slice(0, 300), Math.sign(Number(x[4]) || 0)]);   // ผังความสัมพันธ์ [รหัส, ประเภท, หัวข้อ, เล่า, ทิศลูกศร 1 ออก -1 เข้า 0 สองทาง]
  if (p.cm != null) o.cm = Math.max(0, Math.min(300, Math.round(Number(p.cm) || 0)));
  if (p.no != null) o.no = Math.max(0, Math.min(999, Math.round(Number(p.no) || 0)));
  if (col(p.color)) o.color = p.color; if (col(p.bg)) o.bg = p.bg;
  if (p.art) {
    const pair = a => (Array.isArray(a) ? a : []).slice(0, 24).map(x => [String(x[0]).slice(0, 40), charSvg_(x[1])]).filter(x => x[1]);
    o.art = { views: pair(p.art.views), faces: pair(p.art.faces), items: (Array.isArray(p.art.items) ? p.art.items : []).slice(0, 12).map(charSvg_).filter(Boolean) };
  }
  if (!o.name) throw new Error('ต้องมีชื่อตัวละคร');
  return o;
}
function charApi_(p) {
  const op = String(p.op || 'list'), idx = () => charRead_('index.json') || { list: [] };
  if (op === 'list') return { chars: idx().list };
  if (op === 'meta') return { meta: (charRead_('meta.json') || {}).meta || null };   // ผังบ้าน อาชีพ ก๊วน เรื่องย่อ
  if (op === 'meta_set') {
    const m = p.meta; if (!m || typeof m !== 'object' || Array.isArray(m) || JSON.stringify(m).length > 900000) throw new Error('ข้อมูลภาพรวมไม่ถูกต้อง');
    charWrite_('meta.json', { meta: m, at: stamp_() }); return { saved: true };
  }
  if (op === 'saveMany') {   // นำเข้าเป็นชุด: เขียนรายการย่อครั้งเดียว
    const a = Array.isArray(p.chars) ? p.chars : [];
    if (!a.length || a.length > 30 || JSON.stringify(a).length > 3000000) throw new Error('ชุดนำเข้าใหญ่เกินไป');
    if (a.some(c => !c || !CHAR_ID.test(String(c.id)) || CHAR_RES.indexOf(String(c.id)) >= 0)) throw new Error('รหัสตัวละครไม่ถูกต้อง');
    const jx = idx(), at = stamp_(), done = {}, gods = [];
    a.forEach(x => { const c = charClean_(x, charRead_(x.id + '.json')); c.updated = at; if (c.no == null) c.no = jx.list.length + 1; charWrite_(c.id + '.json', c); done[c.id] = charMeta_(c); if (x.cards) gods.push(c); });
    jx.list = jx.list.filter(x => !done[x.id]).concat(Object.keys(done).map(k => done[k])).sort((x, y) => (x.no || 0) - (y.no || 0));
    charWrite_('index.json', jx); godTextSave_(gods);   // ⚡ ข้อความการ์ดเทพ
    return { saved: Object.keys(done).length };
  }
  const id = String((p.char && p.char.id) || p.id || '');
  if (!CHAR_ID.test(id) || CHAR_RES.indexOf(id) >= 0) throw new Error('รหัสตัวละครไม่ถูกต้อง');
  if (op === 'get') { const c = charRead_(id + '.json'); if (!c) throw new Error('ไม่พบตัวละครนี้'); return { char: c }; }
  const ix = idx();
  if (op === 'save') {
    if (JSON.stringify(p.char).length > 1500000) throw new Error('ไฟล์ตัวละครใหญ่เกินไป');
    const c = charClean_(p.char, charRead_(id + '.json')); c.updated = stamp_(); if (p.char.cards) godTextSave_([c]);
    if (c.no == null) c.no = ix.list.length + 1;
    charWrite_(id + '.json', c);
    ix.list = ix.list.filter(x => x.id !== id).concat(charMeta_(c)).sort((a, b) => (a.no || 0) - (b.no || 0));
    charWrite_('index.json', ix);
    return { char: c };
  }
  if (op === 'del') {   // ลงถังขยะไดรฟ์ กู้ได้ 30 วัน
    const f = charFile_(id + '.json'); if (f) f.setTrashed(true);
    ix.list = ix.list.filter(x => x.id !== id); charWrite_('index.json', ix);
    return { chars: ix.list };
  }
  throw new Error('ไม่มีคำสั่งนี้');
}
