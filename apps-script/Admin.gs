/**
 * แมวกวัก — 🛡 หน้าผู้ดูแล (admin.html · เจ้าของเท่านั้น ใช้ key)
 * money_admin = ภาพรวมระบบ ผู้ใช้ โควตา AI/LINE/Google · money_admin_set = ตั้งค่าที่ปรับได้
 * ไม่ส่งค่าลับ (บอกแค่ 4 ตัวท้ายของ key Gemini ไว้เทียบกับ AI Studio)
 */
const ADMIN_AI_DAY = 30;   // ค่าเริ่ม: เพื่อนอ่านใบเสร็จด้วย AI ได้คนละกี่รูป/วัน (ตั้งใหม่ได้ที่ prop HK_AI_DAY)
const ADMIN_AI_RPD = 500;  // ค่าเริ่ม: โควตา Gemini ต่อวันของโปรเจกต์ (free tier 3.5 Flash-Lite) ตั้งใหม่ได้ที่ prop AI_RPD

function adminAiDay_() { const v = props.getProperty('HK_AI_DAY'); return v === null || v === '' ? ADMIN_AI_DAY : Math.max(0, Math.round(Number(v)) || 0); }

/** นับการใช้ AI รายคนต่อวัน (เว็บ) → prop AI_USE {d, u:{uid:n}} · ไม่ต้องแม่นทุกครั้ง ใช้ดูภาพรวม */
function adminAiCount_(uid) {
  try {
    const d = todayStr_();
    let o = {};
    try { o = JSON.parse(props.getProperty('AI_USE') || '{}'); } catch (e) {}
    if (o.d !== d) o = { d: d, u: {} };
    o.u[uid] = (o.u[uid] || 0) + 1;
    props.setProperty('AI_USE', JSON.stringify(o).slice(0, 8500));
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
    recent: uids.filter(u => seen[u]).sort((a, b) => seen[b].localeCompare(seen[a])).slice(0, 15).map(u => ({ name: u === owner ? 'คุณ' : (users[u] && (users[u].nick || users[u].name)) || 'ไม่มีชื่อ', last: seen[u], owner: u === owner })) };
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
  let use = {};
  try { use = JSON.parse(P.AI_USE || '{}'); } catch (e) {}
  const h = out.status.ai && out.status.ai.health || {};
  const models = h.models || {}, calls = Object.keys(models).reduce((a, k) => a + (models[k].ok || 0) + (models[k].fail || 0), 0);
  out.ai = { key4: P.GEMINI_API_KEY ? String(P.GEMINI_API_KEY).slice(-4) : '', rpd: Number(P.AI_RPD) || ADMIN_AI_RPD, perDay: adminAiDay_(), callsToday: h.d === today ? calls : 0,
    q429: Object.keys(models).reduce((a, k) => a + (models[k].q || 0), 0),
    people: use.d === today ? Object.keys(use.u || {}).map(u => ({ name: u === owner ? 'คุณ' : (users[u] && (users[u].nick || users[u].name)) || 'ไม่มีชื่อ', n: use.u[u] })).sort((a, b) => b.n - a.n).slice(0, 15) : [] };
  out.settings = { aiReserve: P.AI_RESERVE != null && P.AI_RESERVE !== '' ? Number(P.AI_RESERVE) : 100, aiDay: adminAiDay_(), aiRpd: out.ai.rpd, frNotify: P.FR_NOTIFY !== '0', richMenu: (() => { try { return JSON.parse(P.RICH_MENU || 'null'); } catch (e) { return null; } })() };
  return out;
}
function adminSet_(b) {
  if (b.aiDay != null) { const n = Math.round(Number(b.aiDay)); if (!(n >= 0 && n <= 100)) throw new Error('จำนวนรูปต่อวันต้องอยู่ระหว่าง 0 ถึง 100'); props.setProperty('HK_AI_DAY', String(n)); }
  if (b.aiRpd != null) { const n = Math.round(Number(b.aiRpd)); if (!(n >= 1 && n <= 1e6)) throw new Error('โควตาต่อวันไม่ถูกต้อง'); props.setProperty('AI_RPD', String(n)); }
  if (b.aiReserve != null) { const n = Math.round(Number(b.aiReserve)); if (!(n >= 0 && n <= 1e6)) throw new Error('จำนวนที่กันไว้ไม่ถูกต้อง'); props.setProperty('AI_RESERVE', String(n)); }
  if (b.frNotify != null) props.setProperty('FR_NOTIFY', b.frNotify ? '1' : '0');
  return adminInfo_();
}
