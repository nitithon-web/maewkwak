/**
 * แมวกวัก — 🎰 กาชาปองการ์ดแมวสะสม (50 ใบ = 10 ท่า × 5 ระดับ)
 * เก็บต่อคนในแท็บ Link kind 'gacha' (a = uid) · d = {t ตั๋ว, c {การ์ด: จำนวน}, n สุ่มไปกี่ครั้ง, pe/pl นับตั้งแต่ได้ Epic+/Legend+ ล่าสุด,
 *   h ประวัติ 30 ครั้ง [{id, at}], g ได้ตั๋วจากอะไร 30 ครั้ง [{w, at}], day {key: วันที่} กันได้ซ้ำในวันเดียว}
 * สุ่มที่หลังบ้านเท่านั้น (หน้าเว็บ/แอปแค่แสดงผล) · การ์ดซ้ำแลกเป็นแต้ม (pt) → ร้าน (ตั๋ว / ใบการันตี inv) · ได้ตั๋วจาก: จ่ายบิลในกลุ่ม (1 ใบ/บิล), สร้างบิล, คืนเงินเพื่อน, เช็กอินรายวัน (ลุ้น)
 * ใช้ได้ทั้งเว็บ (hk_gacha), แอปเจ้าของ (money_gacha), แอปผู้ใช้ (app_gacha ผ่าน sess) · การ์ดไม่ผูกกับกลุ่ม
 */
const GACHA_TIERS = [   // ระดับ: id, ชื่อ, เรต (%)
  { k: 'm', name: 'Mythic', th: 'ตำนานเทพ', p: 0.5 },
  { k: 'l', name: 'Legend', th: 'ตำนาน', p: 3 },
  { k: 'e', name: 'Epic', th: 'มหากาพย์', p: 10 },
  { k: 'r', name: 'Rare', th: 'หายาก', p: 26.5 },
  { k: 'n', name: 'Normal', th: 'ธรรมดา', p: 60 }
];
const GACHA_POSES = 10;
const GACHA_PITY_E = 10;    // ครบ 10 ครั้งไม่ได้ Epic ขึ้นไป → ครั้งที่ 10 ได้แน่
const GACHA_PITY_L = 80;    // ครบ 80 ครั้งไม่ได้ Legend ขึ้นไป → ครั้งที่ 80 ได้แน่
const GACHA_PT = { n: 1, r: 2, e: 4, l: 10, m: 30 };   // เจ้าของปรับ 2 ธ.ค.: ตั๋ว 3 แต้ม · Rare มากกว่า Normal · คืนเฉลี่ยตอนสะสมครบแล้ว ~2 แต้ม/ครั้ง ≈ 66% ของตั๋ว (ตอนยังสะสมไม่ครบได้น้อยกว่านี้มาก เพราะใบใหม่ไม่ได้แต้ม)   // แลกการ์ดซ้ำ 1 ใบ = แต้มตามระดับ
const GACHA_SHOP = [   // 🛒 ร้านแลกแต้ม · g = ใบการันตี (สุ่ม 1 ครั้งได้ระดับนั้นขึ้นไปแน่นอน)
  { id: 'ticket', name: 'ตั๋วสุ่ม 1 ใบ', cost: 3 },
  { id: 'g_e', name: 'ใบการันตี Epic ขึ้นไป', cost: 20, g: 'e' },
  { id: 'g_l', name: 'ใบการันตี Legend ขึ้นไป', cost: 80, g: 'l' },
  { id: 'g_m', name: 'ใบการันตี Mythic', cost: 400, g: 'm' }
];
const GACHA_CHANCE = { create: 0.3, friend: 0.3, daily: 0.25 };   // โอกาสได้ตั๋ว (วันละครั้งต่อเรื่อง)
const GACHA_WHY = { cal: 'ปฏิทินเช็กอิน', shop: 'แลกแต้มในร้าน', ach: 'รางวัลภารกิจ', lucky: 'ดวงดีตอนรอโหลด', pay: 'จ่ายบิลในกลุ่ม', create: 'สร้างบิลหาร', friend: 'คืนเงินเพื่อน', daily: 'เช็กอินรายวัน', swap: 'แลกการ์ดซ้ำ', gift: 'ของขวัญ' };

function gachaRow_(uid, rows) {
  const r = (rows || lnkRows_()).find(x => x.kind === 'gacha' && x.a === uid);
  if (r) { r.d = Object.assign({ t: 0, pt: 0, inv: {}, c: {}, n: 0, pe: 0, pl: 0, h: [], g: [], day: {} }, r.d); return r; }
  return { kind: 'gacha', a: uid, b: '', d: { t: 0, pt: 0, inv: {}, c: {}, n: 0, pe: 0, pl: 0, h: [], g: [], day: {} } };
}

/** ให้ตั๋ว n ใบ (เรียกในล็อก) · คืนจำนวนตั๋วที่มีตอนนี้ */
function gachaGrant_(uid, n, why, row) {
  if (!uid || !(n > 0)) return 0;
  const r = row || gachaRow_(uid);
  r.d.t = Math.min(999, (r.d.t || 0) + n);
  r.d.g = [{ w: why, n: n, at: stamp_() }].concat(r.d.g || []).slice(0, 30);
  lnkSave_(r);
  return r.d.t;
}

/** ลุ้นตั๋วจากการใช้บริการ วันละครั้งต่อเรื่อง · ได้ = {got:1, why, t} · ไม่ได้/วันนี้ลุ้นแล้ว = null */
function gachaChance_(uid, key, rnd) {
  if (!uid || !GACHA_CHANCE[key]) return null;
  const r = gachaRow_(uid), today = todayStr_();
  if ((r.d.day || {})[key] === today) return null;
  r.d.day = Object.assign({}, r.d.day, { [key]: today });
  const hit = (rnd != null ? rnd : Math.random()) < GACHA_CHANCE[key];
  if (!hit) { lnkSave_(r); return null; }
  return { got: 1, why: GACHA_WHY[key], t: gachaGrant_(uid, 1, key, r) };
}

/** สุ่ม 1 ใบ (แก้ st ในที่) · rnd = ฟังก์ชันสุ่ม 0..1 (ทดสอบ) */
function gachaRoll_(st, rnd, floor) {
  rnd = rnd || Math.random;
  let pool = GACHA_TIERS;
  if (floor === 'm') pool = GACHA_TIERS.filter(x => x.k === 'm');
  else if (floor === 'l' || (!floor && st.pl + 1 >= GACHA_PITY_L)) pool = GACHA_TIERS.filter(x => x.k === 'm' || x.k === 'l');
  else if (floor === 'e' || st.pe + 1 >= GACHA_PITY_E) pool = GACHA_TIERS.filter(x => x.k === 'm' || x.k === 'l' || x.k === 'e');
  const sum = pool.reduce((s, x) => s + x.p, 0);
  let x = rnd() * sum, tier = pool[pool.length - 1];
  for (const t of pool) { if (x < t.p) { tier = t; break; } x -= t.p; }
  const pose = Math.min(GACHA_POSES - 1, Math.floor(rnd() * GACHA_POSES));
  const id = 'p' + pose + tier.k;
  st.n = (st.n || 0) + 1;
  st.pe = /[mle]/.test(tier.k) ? 0 : (st.pe || 0) + 1;
  st.pl = /[ml]/.test(tier.k) ? 0 : (st.pl || 0) + 1;
  const isNew = !st.c[id];
  st.c[id] = (st.c[id] || 0) + 1;
  st.s = st.s || {};
  if (tier.k === 'm') st.s.mythic = (st.s.mythic || 0) + 1;
  if (!isNew) st.s.dupes = (st.s.dupes || 0) + 1;
  return { id: id, pose: pose, tier: tier.k, isNew: isNew };
}

function gachaView_(r, extra) {
  const d = r.d, have = Object.keys(d.c).length;
  const spare = Object.keys(d.c).reduce((s, k) => s + Math.max(0, d.c[k] - 1), 0);
  const spareBy = {}; Object.keys(d.c).forEach(k => { if (d.c[k] > 1) spareBy[k.slice(-1)] = (spareBy[k.slice(-1)] || 0) + d.c[k] - 1; });
  return { t: d.t || 0, c: d.c, have: have, total: GACHA_POSES * GACHA_TIERS.length, n: d.n || 0,
    pity: { e: GACHA_PITY_E - (d.pe || 0), l: GACHA_PITY_L - (d.pl || 0) }, spare: spare, spareBy: spareBy, pt: d.pt || 0, ptOf: GACHA_PT, inv: d.inv || {}, shop: GACHA_SHOP,
    rates: GACHA_TIERS.map(x => ({ k: x.k, name: x.name, th: x.th, p: x.p })),
    hist: (d.h || []).slice(0, 12), got: (d.g || []).slice(0, 8).map(x => ({ why: GACHA_WHY[x.w] || x.w, n: x.n, at: x.at })),
    daily: (d.day || {}).daily === todayStr_(), dStreak: (d.s || {}).dLast === todayStr_() || daysBetween_((d.s || {}).dLast || '2000-01-01', todayStr_()) === 1 ? (d.s || {}).dCur || 0 : 0,
    cal: gachaCal_(r), ach: gachaAchList_(r, extra || gachaExtra_(r.a)), titles: gachaTitles_(r), title: d.ttl || '' };
}

/** op: album | pull {n} | daily | swap (เรียกในล็อก) */
function gachaApi_(uid, op, body) {
  if (!uid) throw new Error('ไม่รู้จักบัญชีนี้');
  body = body || {};
  if (op === 'daily') {
    const r0 = gachaRow_(uid), ck = gachaCheckin_(r0);
    if (ck) lnkSave_(r0);
    const got = gachaChance_(uid, 'daily') || { got: 0 };
    if (ck) { got.special = ck.special; got.monthly = ck.monthly; }
    return { album: gachaView_(gachaRow_(uid)), daily: got };
  }
  const r = gachaRow_(uid);
  if (op === 'claim') { const got = gachaClaim_(uid, r, String(body.id || ''), gachaExtra_(uid)); return { album: gachaView_(r), claimed: got }; }
  if (op === 'lucky') { const x = gachaLucky_(uid, r); return { album: gachaView_(r), lucky: x }; }
  if (op === 'title') {   // ติดฉายา (ว่าง = ไม่ติด) · ขึ้นข้างชื่อในเว็บกลุ่ม
    const t = String(body.title || '');
    if (t && !gachaTitles_(r).some(x => x.t === t)) throw new Error('ยังไม่ได้ปลดฉายานี้');
    r.d.ttl = t; lnkSave_(r);
    try { hkUserSave_(uid, { ttl: t }); } catch (e) { console.warn('ttl: ' + e); }
    return { album: gachaView_(r) };
  }
  if (op === 'album' || !op) return { album: gachaView_(r) };
  if (op === 'pull') {   // use = ใบการันตี (g_e/g_l/g_m) สุ่ม 1 ใบ · ไม่ส่ง = ใช้ตั๋ว n ใบ (ไม่เกิน 10)
    const use = String(body.use || ''), item = GACHA_SHOP.find(x => x.id === use && x.g);
    let res;
    if (item) {
      if (!((r.d.inv || {})[use] > 0)) throw new Error('ไม่มี' + item.name);
      r.d.inv[use] -= 1;
      res = [gachaRoll_(r.d, null, item.g)];
    } else {
      const n = Math.max(1, Math.min(10, Math.floor(Number(body.n) || 1)));
      if ((r.d.t || 0) < n) throw new Error((r.d.t || 0) ? 'ตั๋วไม่พอ มี ' + r.d.t + ' ใบ' : 'ยังไม่มีตั๋วสุ่ม จ่ายบิลในกลุ่มเพื่อรับตั๋ว');
      r.d.t -= n;
      res = [];
      for (let i = 0; i < n; i++) res.push(gachaRoll_(r.d));
    }
    const at = stamp_();
    r.d.h = res.map(x => ({ id: x.id, at: at })).reverse().concat(r.d.h || []).slice(0, 30);
    lnkSave_(r);
    return { pulls: res, album: gachaView_(r) };
  }
  if (op === 'buy') {   // 🛒 ใช้แต้มแลกของในร้าน
    const item = GACHA_SHOP.find(x => x.id === String(body.item || ''));
    if (!item) throw new Error('ไม่มีของชิ้นนี้ในร้าน');
    const n = Math.max(1, Math.min(20, Math.floor(Number(body.n) || 1))), cost = item.cost * n;
    if ((r.d.pt || 0) < cost) throw new Error('แต้มไม่พอ ต้องใช้ ' + cost + ' แต้ม (มี ' + (r.d.pt || 0) + ')');
    r.d.pt -= cost;
    if (item.id === 'ticket') { gachaGrant_(uid, n, 'shop', r); }
    else { r.d.inv = Object.assign({}, r.d.inv); r.d.inv[item.id] = (r.d.inv[item.id] || 0) + n; lnkSave_(r); }
    return { album: gachaView_(r), bought: { item: item.id, name: item.name, n: n, cost: cost } };
  }
  if (op === 'swap') {   // แลกการ์ดซ้ำเป็นแต้ม (ระดับสูงได้แต้มมาก) แล้วเอาแต้มไปใช้ในร้าน (op buy)
    // cards = {การ์ด: จำนวน} ที่เลือกเอง · ไม่ส่ง = แลกใบซ้ำระดับ Normal กับ Rare ทั้งหมด (Epic ขึ้นไปหน้าเว็บ/แอปถามก่อนแล้วส่ง cards)
    const pick = {};
    if (body.cards && typeof body.cards === 'object') Object.keys(body.cards).forEach(k => { const n = Math.floor(Number(body.cards[k]) || 0); if (/^p\d[nrelm]$/.test(k) && n > 0) pick[k] = n; });
    else Object.keys(r.d.c).forEach(k => { if (/[nr]$/.test(k) && r.d.c[k] > 1) pick[k] = r.d.c[k] - 1; });
    let pts = 0, used = 0;
    Object.keys(pick).forEach(k => { if (pick[k] > (r.d.c[k] || 0) - 1) throw new Error('การ์ดซ้ำไม่พอ (ต้องเหลือไว้ในสมุดอย่างน้อย 1 ใบ)'); });
    Object.keys(pick).forEach(k => { r.d.c[k] -= pick[k]; pts += pick[k] * GACHA_PT[k.slice(-1)]; used += pick[k]; });
    if (!used) throw new Error('ยังไม่มีการ์ดซ้ำให้แลก');
    r.d.pt = (r.d.pt || 0) + pts;
    r.d.s = Object.assign({}, r.d.s); r.d.s.recycle = (r.d.s.recycle || 0) + pts;
    lnkSave_(r);
    return { album: gachaView_(r), swapped: { cards: used, pts: pts } };
  }
  throw new Error('ไม่มีคำสั่งนี้');
}

/* ===================== 🏅 ภารกิจ + ฉายา ===================== */
// rw = รางวัลของแต่ละขั้น {t ตั๋ว, pt แต้ม, g ใบการันตี (g_e/g_l/g_m)} · tt = ฉายาที่ปลดในขั้นนั้น · fun = ภารกิจล้อเลียน (ขั้นแรกได้แค่ฉายา)
// สถิติ s.* นับที่หลังบ้านทุกตัว (จ่ายบิล/โพเดียม/ทวง/ขอเลื่อน ฯลฯ) ยกเว้น lucky ที่หน้าเว็บ/แอปแจ้งมา (จำกัดวันละครั้ง + ตรวจถี่ผิดปกติ)
const GACHA_ACH = [
  { id: 'pay1h', cat: 'จ่ายไว', name: 'จ่ายภายใน 1 ชั่วโมง', n: [3, 10, 30, 75, 150], rw: [{ t: 2 }, { t: 4 }, { t: 8 }, { g: 'g_e' }, { g: 'g_l' }], tt: ['⚡ มือไว', '', '⚡ สายฟ้าแลบ', '', '⚡ เทพสายฟ้า'] },
  { id: 'streak', cat: 'จ่ายไว', name: 'จ่ายภายใน 1 วันติดกัน (บิล)', n: [5, 10, 20, 40], rw: [{ t: 2 }, { t: 5 }, { g: 'g_e' }, { g: 'g_l' }], tt: ['', '🐾 แมวขยัน', '', '🏃 ไม่เคยค้างใคร'] },
  { id: 'first', cat: 'จ่ายไว', name: 'ได้ที่ 1 ในโพเดียม', n: [1, 5, 15, 40, 100], rw: [{ t: 1 }, { t: 3 }, { pt: 30 }, { g: 'g_e' }, { g: 'g_l' }], tt: ['', '🥇 แมวทอง', '', '🏅 แชมป์ตลอดกาล', '👑 จักรพรรดิแมวทอง'] },
  { id: 'pay', cat: 'จ่ายบิล', name: 'จ่ายบิลในกลุ่ม', n: [10, 50, 150, 400], rw: [{ t: 2 }, { t: 5 }, { t: 10 }, { g: 'g_l' }], tt: ['', '💸 ขาจ่าย', '', '🏧 ตู้เอทีเอ็มเดินได้'] },
  { id: 'host', cat: 'ใจดี', name: 'จ่ายก่อนให้เพื่อน (บิล)', n: [3, 10, 25, 50, 100, 250], rw: [{ t: 1 }, { t: 3 }, { t: 6 }, { t: 10 }, { g: 'g_l' }, { g: 'g_m' }], tt: ['🤝 แมวใจดี', '🎩 แมวเจ้ามือ', '🏦 แมวธนาคาร', '👑 แมวเศรษฐี', '💎 เจ้าสัว', '🐉 มหาเศรษฐี'] },
  { id: 'pool', cat: 'ใจดี', name: 'ตั้งกองกลาง', n: [1, 5, 15], rw: [{ t: 2 }, { t: 4 }, { g: 'g_e' }], tt: ['', '🏦 นายกองกลาง', ''] },
  { id: 'have', cat: 'สะสม', name: 'การ์ดในสมุด (ใบไม่ซ้ำ)', n: [10, 20, 30, 40, 50], rw: [{ t: 2 }, { t: 4 }, { g: 'g_e' }, { t: 10 }, { g: 'g_m' }], tt: ['📖 นักสะสม', '', '🗂 นักสะสมตัวยง', '', '🏆 สมุดครบเล่ม'] },
  { id: 'sets', cat: 'สะสม', name: 'ครบ 5 ระดับในท่าเดียว', n: [1, 3, 5, 10], rw: [{ pt: 30 }, { pt: 60 }, { g: 'g_l' }, { g: 'g_m' }], tt: ['🌈 ครบเซ็ต', '', '', '🌈 ราชาเซ็ต'] },
  { id: 'mythic', cat: 'สะสม', name: 'สุ่มได้ Mythic', n: [1, 3, 10], rw: [{ pt: 50 }, { g: 'g_l' }, { g: 'g_m' }], tt: ['✨ ผู้ถูกเลือก', '', '🌟 ลูกรักเทพเจ้า'] },
  { id: 'pulls', cat: 'สะสม', name: 'หมุนกาชาปอง (ครั้ง)', n: [10, 50, 150, 400, 1000], rw: [{ t: 1 }, { t: 3 }, { t: 6 }, { g: 'g_e' }, { g: 'g_l' }], tt: ['', '🎰 นักหมุน', '', '🎰 เซียนกาชา', '🎡 วงล้อคือชีวิต'] },
  { id: 'recycle', cat: 'สะสม', name: 'แต้มจากการ์ดซ้ำ (สะสม)', n: [50, 200, 1000], rw: [{ t: 2 }, { g: 'g_e' }, { g: 'g_l' }], tt: ['', '♻️ นักรีไซเคิล', ''] },
  { id: 'lucky', cat: 'ดวง', name: 'เจอของ 1% ตอนรอโหลด', n: [1, 5, 15, 30], rw: [{ g: 'g_l' }, { g: 'g_m' }, { g: 'g_m', pt: 50 }, { g: 'g_m', t: 10 }], tt: ['🍀 ดวงดีมาก', '🐉 ผู้ต้องมนต์มังกรทอง', '', '🧧 เทพเจ้าโชคลาภ'] },
  { id: 'dstreak', cat: 'ขาประจำ', name: 'เช็กอินติดกัน (วัน)', n: [3, 7, 14, 30, 60, 100, 365], rw: [{ t: 1 }, { t: 2 }, { t: 4 }, { t: 8 }, { g: 'g_e' }, { g: 'g_l' }, { g: 'g_m' }], tt: ['', '📅 ขาประจำ', '', '🏠 คนบ้านเดียวกัน', '', '🪑 เฟอร์นิเจอร์แมวกวัก', '🗿 ตำนานแห่งปี'] },
  { id: 'days', cat: 'ขาประจำ', name: 'เช็กอินรวม (วัน)', n: [30, 100, 300], rw: [{ t: 3 }, { t: 8 }, { g: 'g_l' }], tt: ['', '🎖 ทหารผ่านศึก', ''] },
  { id: 'friends', cat: 'เพื่อน', name: 'เพื่อนในแมวกวัก', n: [1, 5, 15, 30], rw: [{ t: 1 }, { t: 2 }, { t: 4 }, { g: 'g_e' }], tt: ['', '👥 เพื่อนเยอะ', '', '🌐 คนดังแมวกวัก'] },
  { id: 'groups', cat: 'เพื่อน', name: 'อยู่ในกลุ่มที่ใช้แมวกวัก', n: [2, 5, 10], rw: [{ t: 1 }, { t: 3 }, { g: 'g_e' }], tt: ['', '🏘 สายปาร์ตี้', '🎪 ราชาแห่งวงเหล้า'] },
  { id: 'ontime', cat: 'เพื่อน', name: 'คืนเงินเพื่อนตรงนัด', n: [1, 5, 15], rw: [{ t: 2 }, { t: 4 }, { g: 'g_e' }], tt: ['', '💯 เครดิตดี', '🏛 เครดิตระดับธนาคาร'] },
  // 😹 ล้อเลียน: ขั้นแรกได้ฉายาอย่างเดียว ยิ่งโดนเยอะยิ่งได้ของ (ปลอบใจ)
  { id: 'defer', cat: 'ล้อเลียน', fun: 1, name: 'ขอเลื่อนจ่าย', n: [1, 3, 10, 25], rw: [{}, { pt: 5 }, { t: 2 }, { t: 5 }], tt: ['🙏 ขอเลื่อนหน่อย', '🐌 ราชาขอเลื่อน', '📆 ปฏิทินไม่มีวันจ่าย', '🧘 เซียนผัดวัน'] },
  { id: 'late3', cat: 'ล้อเลียน', fun: 1, name: 'จ่ายช้าเกิน 3 วัน', n: [1, 5, 15, 40], rw: [{}, { pt: 5 }, { t: 2 }, { t: 5 }], tt: ['🐢 แมวเต่า', '🐢 เต่าตัวพ่อ', '🦥 ขี้เกียจแห่งชาติ', '🗿 ฟอสซิลหนี้'] },
  { id: 'late7', cat: 'ล้อเลียน', fun: 1, name: 'จ่ายช้าเกิน 7 วัน', n: [1, 5, 20], rw: [{ pt: 5 }, { t: 3 }, { t: 6 }], tt: ['💤 แมวจำศีล', '🐻 หมีจำศีล', '🧊 หนี้แช่แข็ง'] },
  { id: 'last', cat: 'ล้อเลียน', fun: 1, name: 'รั้งท้ายโพเดียม', n: [1, 5, 15, 40], rw: [{}, { pt: 5 }, { t: 3 }, { t: 6 }], tt: ['🏁 รั้งท้าย', '🐌 หอยทากประจำกลุ่ม', '🐌 เจ้าแห่งความช้า', '🛸 มาถึงช้ากว่าแสง'] },
  { id: 'nagged', cat: 'ล้อเลียน', fun: 1, name: 'โดนแมวทวงอัตโนมัติ', n: [1, 10, 30, 100], rw: [{}, { pt: 5 }, { t: 3 }, { t: 6 }], tt: ['📣 โดนทวง', '📢 ขาประจำโดนทวง', '🔔 เสียงทวงคือเพลงกล่อม', '📯 ทวงจนแมวเหนื่อย'] },
  { id: 'dupes', cat: 'ล้อเลียน', fun: 1, name: 'สุ่มได้การ์ดซ้ำ', n: [10, 50, 200], rw: [{ pt: 5 }, { pt: 15 }, { t: 5 }], tt: ['🔁 ดวงซ้ำซาก', '🔁 เจ้าแห่งการ์ดซ้ำ', '🗑 ถังรีไซเคิลเดินได้'] },
  { id: 'sus', cat: 'ล้อเลียน', fun: 1, name: 'ดวงดีจนแมวตำรวจสงสัย', n: [1, 3], rw: [{}, {}], tt: ['🚨 ดวงดีจนน่าสงสัย', '🚓 ผู้ต้องสงสัยประจำเดือน'] }
];

/** เพิ่มสถิติของคนนี้ (เรียกในล็อก) · inc = {key: +n} · mx = {key: ค่าสูงสุด} */
function gachaStat_(uid, inc, mx) {
  if (!uid || !/^U\w+$/.test(uid)) return;
  const r = gachaRow_(uid), s = r.d.s = r.d.s || {};
  Object.keys(inc || {}).forEach(k => { s[k] = (s[k] || 0) + inc[k]; });
  Object.keys(mx || {}).forEach(k => { s[k] = Math.max(s[k] || 0, mx[k]); });
  lnkSave_(r);
}
/** ค่าปัจจุบันของภารกิจ (บางตัวคิดจากของที่มีอยู่) */
function gachaAchVal_(r, id, extra) {
  const d = r.d, s = d.s || {}, c = d.c || {};
  if (id === 'have') return Object.keys(c).length;
  if (id === 'sets') { let n = 0; for (let p = 0; p < GACHA_POSES; p++) if ('nrelm'.split('').every(t => c['p' + p + t])) n++; return n; }
  if (id === 'pulls') return d.n || 0;
  if (id === 'friends' || id === 'groups') return (extra || {})[id] || 0;
  if (id === 'streak') return s.streakMax || 0;
  if (id === 'dstreak') return s.dMax || 0;
  return s[id] || 0;
}
function gachaExtra_(uid, rows) {
  const fr = (rows || lnkRows_()).filter(x => x.kind === 'fr' && (x.a === uid || x.b === uid)).length;
  const cfg = grpCfg_(); let groups = 0;
  Object.keys(cfg).forEach(g => { if (cfg[g] && cfg[g].on !== false && (cfg[g].seen || {})[uid]) groups++; });
  return { friends: fr, groups: groups };
}
function gachaAchList_(r, extra) {
  const got = r.d.ach || {};
  return GACHA_ACH.map(a => {
    const v = gachaAchVal_(r, a.id, extra), done = a.n.filter(x => v >= x).length, claimed = got[a.id] || 0;
    return { id: a.id, cat: a.cat, fun: !!a.fun, name: a.name, v: v, n: a.n, done: done, claimed: claimed, next: a.n[done] || null,
      rw: a.rw, tt: a.tt, can: done > claimed };
  });
}
function gachaTitles_(r) {
  const got = r.d.ach || {}, out = [];
  GACHA_ACH.forEach(a => { for (let i = 0; i < (got[a.id] || 0); i++) if (a.tt[i]) out.push({ t: a.tt[i], fun: !!a.fun, ach: a.id }); });
  return out;
}
/** รับรางวัลภารกิจที่ปลดแล้ว (id = ภารกิจเดียว · ไม่ส่ง = รับทั้งหมด) */
function gachaClaim_(uid, r, id, extra) {
  const list = gachaAchList_(r, extra).filter(a => a.can && (!id || a.id === id));
  if (!list.length) throw new Error('ยังไม่มีรางวัลให้รับ');
  const sum = { t: 0, pt: 0, g: {} }, titles = [];
  r.d.ach = Object.assign({}, r.d.ach); r.d.inv = Object.assign({}, r.d.inv);
  list.forEach(a => {
    for (let i = a.claimed; i < a.done; i++) {
      const w = a.rw[i] || {};
      sum.t += w.t || 0; sum.pt += w.pt || 0;
      if (w.g) { sum.g[w.g] = (sum.g[w.g] || 0) + 1; r.d.inv[w.g] = (r.d.inv[w.g] || 0) + 1; }
      if (a.tt[i]) titles.push(a.tt[i]);
    }
    r.d.ach[a.id] = a.done;
  });
  r.d.pt = (r.d.pt || 0) + sum.pt;
  if (sum.t) gachaGrant_(uid, sum.t, 'ach', r); else lnkSave_(r);
  return { t: sum.t, pt: sum.pt, g: sum.g, titles: titles, n: list.length };
}

/** 🍀 หน้าเว็บ/แอปแจ้งว่าเจอของ 1% ตอนรอโหลด (สุ่มในเครื่อง ปลอมได้) → รางวัลวันละครั้ง + ตรวจถี่ผิดปกติ */
const GACHA_LUCKY_T = 3;
function gachaLucky_(uid, r) {
  const today = todayStr_(), s = r.d.s = r.d.s || {};
  const log = (r.d.lk || []).filter(x => daysBetween_(x, today) < 30);
  log.push(today);
  r.d.lk = log.slice(-20);
  const week = log.filter(x => daysBetween_(x, today) < 7).length, day = log.filter(x => x === today).length;
  // โอกาสจริง 1% ต่อการเปิดหน้ารอโหลด: 3 ครั้งใน 7 วัน หรือ 2 ครั้งในวันเดียว = แปลกแล้ว
  if (day >= 2 || week >= 3) {
    s.sus = (s.sus || 0) + ((r.d.day || {}).sus === today ? 0 : 1);
    r.d.day = Object.assign({}, r.d.day, { sus: today });
    lnkSave_(r);
    return { suspect: true, msg: 'ดวงดีหรือโกงกันแน่เนี่ย? ถ้าโกง แมวตำรวจจับนะ 🚓', reward: 0 };
  }
  if ((r.d.day || {}).lucky === today) { lnkSave_(r); return { suspect: false, reward: 0, msg: 'วันนี้รับรางวัลดวงดีไปแล้ว พรุ่งนี้มาลุ้นใหม่' }; }
  r.d.day = Object.assign({}, r.d.day, { lucky: today });
  s.lucky = (s.lucky || 0) + 1;
  gachaGrant_(uid, GACHA_LUCKY_T, 'lucky', r);
  return { suspect: false, reward: GACHA_LUCKY_T, msg: 'ดวงดีมาก! ได้ตั๋วสุ่ม ' + GACHA_LUCKY_T + ' ใบ 🍀' };
}

/** 📅 ปฏิทินเช็กอิน: วันพิเศษ (MM-DD) เช็กอินวันนั้นได้ตั๋วเพิ่ม · สะสมครบในเดือน (ตราประทับ) ได้รางวัล */
const GACHA_SPECIAL = {
  '01-01': { name: 'วันปีใหม่', t: 2 }, '02-14': { name: 'วาเลนไทน์', t: 1 }, '04-13': { name: 'สงกรานต์', t: 1 }, '04-14': { name: 'สงกรานต์', t: 1 }, '04-15': { name: 'สงกรานต์', t: 1 },
  '08-12': { name: 'วันแม่', t: 1 }, '10-31': { name: 'ฮาโลวีน', t: 1 }, '12-05': { name: 'วันพ่อ', t: 1 }, '12-25': { name: 'คริสต์มาส', t: 1 }, '12-31': { name: 'วันสิ้นปี', t: 2 }
};
const GACHA_MONTHLY = [{ n: 7, rw: { t: 1 } }, { n: 14, rw: { t: 1 } }, { n: 21, rw: { t: 2 } }, { n: 28, rw: { g: 'g_e' } }];
/** เช็กอิน (ครั้งแรกของวัน): วันติดกัน + วันรวม + บันทึกวันลงปฏิทิน + รางวัลวันพิเศษ/ครบตราในเดือน · คืน {special, monthly} หรือ false */
function gachaCheckin_(r) {
  const today = todayStr_(), s = r.d.s = r.d.s || {};
  if (s.dLast === today) return false;
  s.dCur = s.dLast && daysBetween_(s.dLast, today) === 1 ? (s.dCur || 0) + 1 : 1;
  s.dMax = Math.max(s.dMax || 0, s.dCur); s.days = (s.days || 0) + 1; s.dLast = today;
  r.d.dl = (r.d.dl || []).filter(x => daysBetween_(x, today) < 70).concat([today]);
  const out = { special: null, monthly: null }, sp = GACHA_SPECIAL[today.slice(5)];
  let t = 0; r.d.inv = Object.assign({}, r.d.inv);
  if (sp) { t += sp.t; out.special = { name: sp.name, t: sp.t }; }
  const inMonth = r.d.dl.filter(x => x.slice(0, 7) === today.slice(0, 7)).length, m = GACHA_MONTHLY.find(x => x.n === inMonth);
  if (m) { t += m.rw.t || 0; if (m.rw.g) r.d.inv[m.rw.g] = (r.d.inv[m.rw.g] || 0) + 1; out.monthly = { n: m.n, rw: m.rw }; }
  if (t) { r.d.t = Math.min(999, (r.d.t || 0) + t); r.d.g = [{ w: 'cal', n: t, at: stamp_() }].concat(r.d.g || []).slice(0, 30); }
  return out;
}
function gachaCal_(r) {
  const today = todayStr_(), ym = today.slice(0, 7), dl = r.d.dl || [], n = dl.filter(x => x.slice(0, 7) === ym).length;
  return { today: today, days: dl, special: GACHA_SPECIAL, monthly: GACHA_MONTHLY.map(x => ({ n: x.n, rw: x.rw, got: n >= x.n })), inMonth: n };
}

/** 💸 มีคนจ่าย (แถว wait → แจ้งจ่าย/ได้เงินแล้ว) · เรียกจาก grpSetSt_ · ตั๋ว 1 ใบต่อคนต่อบิล + สถิติจ่ายไว/ช้า */
function gachaPayEvent_(b, list) {
  if (b.poolRole === 'spend') return [];
  const got = [], seen = {};
  list.forEach(m => {
    const uid = grpResp_(m);
    if (!uid || uid === b.payer.uid || seen[uid] || !/^U\w+$/.test(uid)) return;
    seen[uid] = 1;
    if (b.members.some(x => grpResp_(x) === uid && x.tk)) return;   // บิลนี้ได้ตั๋วไปแล้ว
    b.members.filter(x => grpResp_(x) === uid).forEach(x => { x.tk = 1; });
    const ms = grpPayMs_(b, m), day = 864e5;
    const r = gachaRow_(uid), s = r.d.s = r.d.s || {};
    s.pay = (s.pay || 0) + 1;
    if (ms >= 0 && ms < 36e5) s.pay1h = (s.pay1h || 0) + 1;
    if (ms >= 0 && ms < day) { s.streak = (s.streak || 0) + 1; s.streakMax = Math.max(s.streakMax || 0, s.streak); } else s.streak = 0;
    if (ms >= 3 * day) s.late3 = (s.late3 || 0) + 1;
    if (ms >= 7 * day) s.late7 = (s.late7 || 0) + 1;
    gachaGrant_(uid, 1, 'pay', r);
    got.push(uid);
  });
  return got;
}
/** 🏆 บิลจ่ายครบ: ที่ 1 / รั้งท้าย (≥3 คน) */
function gachaPodium_(b) {
  const rank = grpRank_(b).filter(x => /^U\w+$/.test(x.k));
  if (rank.length < 2) return;
  gachaStat_(rank[0].k, { first: 1 });
  if (rank.length >= 3) gachaStat_(rank[rank.length - 1].k, { last: 1 });
}

/** 🎁 เจ้าของเติมของให้ผู้ใช้จากหน้าผู้ดูแล (money_admin_set {grant}) · กันเฟ้อ: เพดานต่อคนแบบนับย้อนหลัง + ต้องใส่เหตุผล + เก็บประวัติ prop GACHA_GRANTS */
const GACHA_GRANT_CAP = { t: [10, 7], pt: [50, 7], g_e: [1, 7], g_l: [1, 30] };   // ของ: [สูงสุด, ต่อกี่วัน] · ใบการันตี Mythic เติมไม่ได้
function gachaAdminGrant_(g) {
  const P = PropertiesService.getScriptProperties(), uid = String(g.uid || '');
  if (!/^U\w{3,40}$/.test(uid)) throw new Error('ผู้ใช้ไม่ถูกต้อง');
  const why = String(g.why || '').trim().slice(0, 80);
  if (why.length < 2) throw new Error('ใส่เหตุผลที่เติมให้ด้วย');
  const want = { t: Math.floor(Number(g.t) || 0), pt: Math.floor(Number(g.pt) || 0), g_e: Math.floor(Number(g.g_e) || 0), g_l: Math.floor(Number(g.g_l) || 0) };
  if (Object.values(want).some(n => n < 0) || !Object.values(want).some(n => n > 0)) throw new Error('ใส่จำนวนที่จะเติม');
  let log = []; try { log = JSON.parse(P.getProperty('GACHA_GRANTS') || '[]'); } catch (e) {}
  const today = todayStr_();
  Object.keys(want).forEach(k => {
    if (!want[k]) return;
    const cap = GACHA_GRANT_CAP[k], used = log.filter(x => x.uid === uid && daysBetween_(x.d, today) < cap[1]).reduce((s, x) => s + (x[k] || 0), 0);
    if (used + want[k] > cap[0]) throw new Error('เกินเพดานกันเฟ้อ: ' + ({ t: 'ตั๋ว', pt: 'แต้ม', g_e: 'ใบการันตี Epic', g_l: 'ใบการันตี Legend' })[k] + ' ได้ไม่เกิน ' + cap[0] + ' ต่อ ' + cap[1] + ' วัน (ให้ไปแล้ว ' + used + ')');
  });
  return grpLocked_(null, () => {
    const r = gachaRow_(uid);
    r.d.pt = (r.d.pt || 0) + want.pt; r.d.inv = Object.assign({}, r.d.inv);
    if (want.g_e) r.d.inv.g_e = (r.d.inv.g_e || 0) + want.g_e;
    if (want.g_l) r.d.inv.g_l = (r.d.inv.g_l || 0) + want.g_l;
    if (want.t) gachaGrant_(uid, want.t, 'gift', r); else lnkSave_(r);
    log.unshift(Object.assign({ uid: uid, d: today, at: stamp_(), why: why }, want));
    P.setProperty('GACHA_GRANTS', JSON.stringify(log.slice(0, 100)));
    return { ok: true, uid: uid, got: want, why: why };
  });
}
function gachaGrantLog_() { try { return JSON.parse(PropertiesService.getScriptProperties().getProperty('GACHA_GRANTS') || '[]').slice(0, 15); } catch (e) { return []; } }
