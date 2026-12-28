/**
 * แมวกวัก — 🎰 กาชาปองการ์ดแมวสะสม (50 ใบ = 10 ท่า × 5 ระดับ)
 * เก็บต่อคนในแท็บ Link kind 'gacha' (a = uid) · d = {t ตั๋ว, c {การ์ด: จำนวน}, n สุ่มไปกี่ครั้ง, pe/pl นับตั้งแต่ได้ Epic+/Legend+ ล่าสุด,
 *   h ประวัติ 30 ครั้ง [{id, at}], g ได้ตั๋วจากอะไร 30 ครั้ง [{w, at}], day {key: วันที่} กันได้ซ้ำในวันเดียว}
 * สุ่มที่หลังบ้านเท่านั้น (หน้าเว็บ/แอปแค่แสดงผล) · การ์ดซ้ำแลกเป็นแต้ม (pt) → ร้าน (ตั๋ว / ใบการันตี inv) · ได้ตั๋วจาก: จ่ายบิลในกลุ่ม (1 ใบ/บิล), สร้างบิล, คืนเงินเพื่อน, เช็กอินรายวัน (ลุ้น)
 * ใช้ได้ทั้งเว็บ (hk_gacha), แอปเจ้าของ (money_gacha), แอปผู้ใช้ (app_gacha ผ่าน sess) · การ์ดไม่ผูกกับกลุ่ม
 */
const GACHA_TIERS = [   // ระดับ: id, ชื่อ, เรต (%)
  { k: 'm', name: 'Mythic', th: 'ในตำนาน', p: 0.5 },
  { k: 'l', name: 'Legend', th: 'ตำนาน', p: 3 },
  { k: 'e', name: 'Epic', th: 'หายากมาก', p: 10 },
  { k: 'r', name: 'Rare', th: 'หายาก', p: 26.5 },
  { k: 'n', name: 'Normal', th: 'ธรรมดา', p: 60 }
];
const GACHA_POSES = 10;
const GACHA_PITY_E = 10;    // ครบ 10 ครั้งไม่ได้ Epic ขึ้นไป → ครั้งที่ 10 ได้แน่
const GACHA_PITY_L = 80;    // ครบ 80 ครั้งไม่ได้ Legend ขึ้นไป → ครั้งที่ 80 ได้แน่
const GACHA_PT = { n: 1, r: 2, e: 4, l: 10, m: 30 };   // เจ้าของปรับ 2 ธ.ค.: ตั๋ว 3 แต้ม · Rare มากกว่า Normal · คืนเฉลี่ยตอนสะสมครบแล้ว ~2 แต้ม/ครั้ง ≈ 66% ของตั๋ว (ตอนยังสะสมไม่ครบได้น้อยกว่านี้มาก เพราะใบใหม่ไม่ได้แต้ม)   // แลกการ์ดซ้ำ 1 ใบ = แต้มตามระดับ
const GACHA_AVF = '001 002 003 004 005 006 037 038 039 040 086 094 201 202 203 204 205 206 207 208 301 302 303 304 305 306 307 308 142 082 083 080 081 084 085 143 132 096 131 121 130 139 034 012 013 065 008 009 036 116 020 138 031 023 021 027 047 060 019 059 033 032 016 061 025 053 140 141 098 102 110 123 007 010 011 029 030 043 044 136 118 109 046 048 050 055 149 056 077 090 097 104 041 045 122 147 119 146 074 073 108 068 103 066 114 087 067 070 069 091 071 072 001ny 003ny 005ny 040ny 001cny 006cny 003cny 040cny 003song 004song 005song 040song 003hallo 005hallo 039hallo 040hallo 003loy 004loy 006loy 040loy 003xmas 086xmas 002xmas 040xmas'.split(' ').map(n => 'f' + n);   // หน้าตัวละครเด่น (ตรงกับ AVF ใน mkcat.js)
const GACHA_AV = ['🐱', '😺', '😸', '😻', '😼', '🐈', '🐈‍⬛', '🦁', '🐯', '🐼', '🐰', '🦊', '🐶', '🐹', '🐻', '🐨'];   // รูปแทนตัวในหน้าเพื่อน
const GACHA_AVC = ['#ffe7c2', '#d8f2e2', '#dbeafe', '#fde2e4', '#ede4ff', '#fff4b8', '#e2e8f0', '#ffd8c2'];
const GACHA_SHOP = [   // 🛒 ร้านแลกแต้ม · g = ใบการันตี (สุ่ม 1 ครั้งได้ระดับนั้นขึ้นไปแน่นอน)
  { id: 'ticket', name: 'ตั๋วสุ่ม 1 ใบ', cost: 3 },
  { id: 'gticket', name: 'ตั๋วพิเศษ 1 ใบ', cost: 10 },   // ⚡ ตู้เทพและมาร
  { id: 'g_e', name: 'ใบการันตี Epic ขึ้นไป', cost: 20, g: 'e' },
  { id: 'g_l', name: 'ใบการันตี Legend ขึ้นไป', cost: 80, g: 'l' },
  { id: 'g_m', name: 'ใบการันตี Mythic', cost: 400, g: 'm' }
];   // 🪙 เหรียญตู้เกมไม่ขายในร้าน (เจ้าของตัดสิน 4 ธ.ค.) · ได้จากเติมรายวัน + วันพิเศษเท่านั้น
const GACHA_CHANCE = { create: 0.3, friend: 0.3, daily: 0.25 };   // โอกาสได้ตั๋ว (วันละครั้งต่อเรื่อง)
const GACHA_WHY = { cal: 'ปฏิทินเช็กอิน', shop: 'แลกแต้มในร้าน', ach: 'รางวัลภารกิจ', lucky: 'ดวงดีตอนรอโหลด', pay: 'จ่ายบิลในกลุ่ม', create: 'สร้างบิลหาร', friend: 'คืนเงินเพื่อน', daily: 'เช็กอินรายวัน', swap: 'แลกการ์ดซ้ำ', gift: 'ของขวัญ', game: 'สถิติใหม่ในตู้เกม' };

/** 🎟 แจกย้อนหลัง (เจ้าของสั่ง 28 ธ.ค. 2569): ก่อนรุ่น 115 ครบ 20 ดาวแล้วตั๋วไม่เข้า → เพิ่มให้ครั้งเดียว (ws.tk = ได้ตั๋วแล้ว) · บันทึกพร้อมการเซฟแถวครั้งถัดไป */
function gameStarFix_(r) {
  const ws = r.d.gc && r.d.gc.ws; if (!ws || ws.tk || !Array.isArray(ws.got)) return;
  const x = GAME_WEEK.filter((y, i) => y.t && ws.got.indexOf(i) > -1)[0]; if (!x) return;
  ws.tk = 1; r.d.t = Math.min(999, (r.d.t || 0) + x.t); r.d.g = [{ w: 'game', n: x.t, at: stamp_() }].concat(r.d.g || []).slice(0, 30);
}
function gachaRow_(uid, rows) {
  const r = (rows || lnkRows_()).find(x => x.kind === 'gacha' && x.a === uid);
  if (r) { r.d = Object.assign({ t: 0, pt: 0, inv: {}, c: {}, n: 0, pe: 0, pl: 0, h: [], g: [], day: {} }, r.d); gameStarFix_(r); return r; }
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
  if (floor === 'e' && st.pl + 1 >= GACHA_PITY_L) floor = 'l';   // ใช้ใบการันตี Epic ตรงครั้งที่ครบ 80 = ได้ Legend ตามที่จอบอก
  let pool = GACHA_TIERS, pity = '';   // pity = ลูกนี้มาจากการันตี (ใบการันตี หรือครบรอบการันตี) → หน้าเว็บติดป้าย "การันตี" และไม่ทำเป็นลูกหลอก
  if (floor) pity = floor; else if (st.pl + 1 >= GACHA_PITY_L) pity = 'l'; else if (st.pe + 1 >= GACHA_PITY_E) pity = 'e';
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
  return { id: id, pose: pose, tier: tier.k, isNew: isNew, pity: pity };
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
    cal: gachaCal_(r), ach: gachaAchList_(r, extra || gachaExtra_(r.a)), titles: gachaTitles_(r), title: d.ttl || '', gc: gameView_(r), god: godView_(r) };
}

/** op: album | pull {n} | daily | swap (เรียกในล็อก) */
function gachaApi_(uid, op, body) {
  if (!uid) throw new Error('ไม่รู้จักบัญชีนี้');
  body = body || {};
  { const r0 = gachaRow_(uid); if (gameRefill_(r0)) lnkSave_(r0); }   // 🪙 เติมเหรียญตู้รายวัน/วันพิเศษ
  if (op === 'gstart' || op === 'gend') return gameApi_(uid, op, body);
  if (op === 'gboard') return { board: gameBoard_(uid) };
  if (op === 'gearn') { const r1 = gachaRow_(uid), n = String(body.k) === 'jod' ? gameEarn_(r1, 'jod') : 0; if (n) lnkSave_(r1); return { earned: n, album: gachaView_(r1) }; }
  if (op === 'friends') return { friends: gachaFriends_(uid) };
  if (op === 'profile') {   // 🙋 โปรไฟล์: ชื่อที่เพื่อนเห็น (nick ใช้ทั้งแอปและเว็บกลุ่ม) + รูปแทนตัว · ไม่ส่งอะไร = แค่อ่าน
    const r = gachaRow_(uid), u = hkUser_(uid);
    if (body.nick !== undefined) {
      const nk = String(body.nick || '').replace(/[<>"'`\u0000-\u001f]/g, '').replace(/\s+/g, ' ').trim().slice(0, 20);
      hkUserSave_(uid, { nick: nk });
    }
    if (body.av !== undefined) { r.d.av = GACHA_AV.indexOf(String(body.av)) > -1 || GACHA_AVF.indexOf(String(body.av)) > -1 ? String(body.av) : ''; r.d.avc = Math.max(0, Math.min(GACHA_AVC.length - 1, Math.floor(Number(body.avc) || 0))); lnkSave_(r); }
    if (body.bd !== undefined) {   // 🎂 วันเกิด {d, m, y?, show} · เพื่อนเห็นแค่วัน/เดือน และเฉพาะตอน show · ปีเห็นเฉพาะเจ้าของ
      const b = body.bd || {}, n = k => Math.floor(Number(b[k]) || 0), d = n('d'), m = n('m'), y = n('y');
      if (!d && !m) { delete r.d.bd; delete r.d.bdy; delete r.d.bds; }
      else {
        if (m < 1 || m > 12 || d < 1 || d > new Date(y || 2000, m, 0).getDate()) throw new Error('วันเกิดไม่ถูกต้อง');
        if (y && (y < 1900 || y + '-' + ('0' + m).slice(-2) + '-' + ('0' + d).slice(-2) > todayStr_())) throw new Error('ปีเกิดไม่ถูกต้อง');
        r.d.bd = ('0' + m).slice(-2) + '-' + ('0' + d).slice(-2); r.d.bds = b.show ? 1 : 0; if (y) r.d.bdy = y; else delete r.d.bdy;
      }
      lnkSave_(r);
    }
    const u2 = body.nick !== undefined ? hkUser_(uid) : u;
    return { profile: { nick: u2.nick || '', name: u2.name || '', shown: frName_(uid), av: r.d.av || '', avc: +r.d.avc || 0, bd: r.d.bd || '', bdy: +r.d.bdy || 0, bds: r.d.bds ? 1 : 0, avs: GACHA_AV, avcs: GACHA_AVC }, friends: body.full ? gachaFriends_(uid) : undefined };
  }
  if (op === 'payme') {   // 💳 การรับ-จ่ายเงินของฉัน (แอป → ตั้งค่า) · ข้อมูลชุดเดียวกับ "ชื่อและช่องทางรับเงิน" ในเว็บกลุ่ม · ไม่ส่ง set = แค่อ่าน
    const u = hkUser_(uid), me = { uid: uid, name: u.name || '', disp: u.nick || u.name || 'เพื่อน' };
    const view = x => Object.assign({ pay: Object.assign(hkMeView_(me, null), { accts: hkAcctView_(hkAccts_(uid)) }), banks: HK_BANKS }, x || {});
    if (body.acct) return view(hkAcctSet_(uid, String(body.acct.op || ''), body.acct));
    if (!body.set) { const pu = hkPpUse_(hkAccts_(uid)); return view(pu ? { ppUse: pu } : {}); }   // ให้แอปแก้เบอร์ในเครื่องให้ตรงกับที่ ✓
    const p = {}; ['snd', 'man', 'ai'].forEach(k => { if (body.set[k] !== undefined) p[k] = body.set[k]; });
    const v = hkMeSet_(me, p, null), rc = v.rechk || [];
    return view({ okN: rc.filter(x => x.ok).length });
  }
  if (op === 'alias') {   // 🏷 ชื่อเรียกเพื่อน (เราเห็นคนเดียว · ว่าง = ใช้ชื่อที่เพื่อนตั้ง)
    const o = String(body.uid || ''), rows = lnkRows_();
    if (!frList_(uid, rows, hkUsers_()).some(f => f.uid === o)) throw new Error('ตั้งชื่อเรียกได้เฉพาะเพื่อน');
    const r = gachaRow_(uid), nm = String(body.name || '').replace(/[<>"'`\u0000-\u001f]/g, '').replace(/\s+/g, ' ').trim().slice(0, 20);
    r.d.al = Object.assign({}, r.d.al); if (nm) r.d.al[o] = nm; else delete r.d.al[o];
    lnkSave_(r);
    return { friends: gachaFriends_(uid), msg: nm ? 'ตั้งชื่อเรียกแล้ว (เห็นคนเดียว)' : 'ใช้ชื่อที่เพื่อนตั้งแล้ว' };
  }
  if (op === 'fr') {   // 👥 จัดการเพื่อนจากหน้ากิจกรรม (ชุดเดียวกับหน้าค้างกัน) · ไม่เปิดคำสั่งเรื่องเงินตรงนี้
    const fop = String(body.fop || '');
    if (['add', 'accept', 'decline', 'del', 'code'].indexOf(fop) < 0) throw new Error('ไม่มีคำสั่งนี้');
    const r = frRoute_(fop, { uid: uid }, body);
    return { friends: gachaFriends_(uid), msg: r.msg || '' };
  }
  if (op === 'daily') {
    const r0 = gachaRow_(uid), ck = gachaCheckin_(r0);
    const bl = ck ? godBless_(r0) : null;   // ✨ วันละครั้ง
    if (ck) lnkSave_(r0);
    const got = gachaChance_(uid, 'daily') || { got: 0 };
    if (ck) { got.special = ck.special; got.monthly = ck.monthly; if (ck.gt) got.gt = ck.gt; if (bl) got.bless = bl; }
    return { album: gachaView_(gachaRow_(uid)), daily: got };
  }
  const r = gachaRow_(uid);
  if (op === 'claim') { const got = gachaClaim_(uid, r, String(body.id || ''), gachaExtra_(uid)); return { album: gachaView_(r), claimed: got }; }
  if (op === 'fortune') { const x = gachaFortune_(uid, r); return { album: gachaView_(r), lucky: x }; }
  if (op === 'lucky') { const x = gachaLucky_(uid, r); return { album: gachaView_(r), lucky: x }; }
  if (op === 'title') {   // ติดฉายา (ว่าง = ไม่ติด) · ขึ้นข้างชื่อในเว็บกลุ่ม
    const t = String(body.title || '');
    if (t && !gachaTitles_(r).some(x => x.t === t)) throw new Error('ยังไม่ได้ปลดฉายานี้');
    r.d.ttl = t; lnkSave_(r);
    try { hkUserSave_(uid, { ttl: t }); } catch (e) { console.warn('ttl: ' + e); }
    return { album: gachaView_(r) };
  }
  if (op === 'gpull' || op === 'gswap' || op === 'gopen') return godApi_(uid, r, op, body);   // ⚡ ตู้เทพและมาร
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
    else if (item.id === 'gticket') { godGive_(r, n, 'shop'); lnkSave_(r); }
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
  // 🐞💡 ช่วยแมวกวัก: นับเมื่อเจ้าของกด "แก้แล้ว" ในหน้าผู้ดูแลเท่านั้น (แจ้งเฉยๆ ไม่นับ กันสแปม) · Admin.gs fbSet_
  { id: 'bugfix', cat: 'ช่วยแมวกวัก', name: 'แจ้งปัญหาที่แก้แล้ว', n: [1, 3, 10, 25], rw: [{ t: 3 }, { t: 5 }, { g: 'g_e' }, { g: 'g_l' }], tt: ['🐞 นักล่าเต่าทอง', '', '🔍 นักสืบบั๊ก', '🕵️ ยอดนักสืบแมวกวัก'] },
  { id: 'meowbel', cat: 'ช่วยแมวกวัก', name: 'ไอเดียเข้าชิงเหมียวเบล', n: [1, 3, 10], rw: [{ t: 5 }, { g: 'g_e' }, { g: 'g_l' }], tt: ['🏅 เจ้าของรางวัลเหมียวเบล', '', '🎓 ศาสตราจารย์เหมียวเบล'] },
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
/** 🔮 หมอดูแมวกวัก (กดเองวันละกี่ครั้งก็ได้ · ลุ้นตั๋ว 1 ใบ วันละครั้ง 10%) · แยกจากของ 1% ในหน้ารอโหลด (เดิมใช้คำสั่งเดียวกัน = กดแล้วได้ 3 ใบแน่นอน + โดนนับว่าโกง) */
const FORTUNE = ['วันนี้เหมาะกับการทวงเงินแบบนุ่มๆ', 'มีเกณฑ์ได้เงินคืนจากคนที่ลืมไปแล้ว', 'ระวังของลดราคาเรียกชื่อ', 'จดเงินก่อนนอน พรุ่งนี้สบายใจ', 'ดวงการกินดี แต่ดูยอดก่อนกดสั่ง', 'วันนี้จ่ายไว มีคนรัก', 'เงินไหลเข้า ถ้าไม่เผลอให้ไหลออก', 'เลี่ยงคำว่า เดี๋ยวโอน'];
function gachaFortune_(uid, r) {
  const today = todayStr_(), day = r.d.day || {}, h = (uid + today).split('').reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7), msg = FORTUNE[h % FORTUNE.length];
  if (day.fort === today) return { msg: msg + ' · ลุ้นของแถมได้อีกครั้งพรุ่งนี้', reward: 0 };
  r.d.day = Object.assign({}, day, { fort: today });
  if (Math.random() >= 0.1) { lnkSave_(r); return { msg: msg, reward: 0 }; }
  gachaGrant_(uid, 1, 'lucky', r);
  return { msg: msg + ' · แถมให้ด้วย!', reward: { t: 1 } };
}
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
  // 🛡 ของ 1% สุ่มในเครื่อง (ปลอมได้) → ให้รางวัลเฉพาะคนที่มีจ่ายบิลจริงที่ยืนยันแล้ว ≥฿20 ใน 7 วัน (BACKEND 71)
  if (!(r.d.lp && daysBetween_(r.d.lp, today) < 7)) { lnkSave_(r); return { suspect: false, reward: 0, msg: 'ดวงดีมาก! 🍀 แต่รางวัลดวงดีให้เฉพาะคนที่จ่ายบิลในกลุ่มภายใน 7 วันนะ' }; }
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
  if (s.dCur % 7 === 0) gameEarn_(r, 'streak');   // 🪙 เปิดแอปติดกัน 7 วัน +2
  r.d.dl = (r.d.dl || []).filter(x => daysBetween_(x, today) < 70).concat([today]);
  const out = { special: null, monthly: null }, sp = GACHA_SPECIAL[today.slice(5)];
  let t = 0; r.d.inv = Object.assign({}, r.d.inv);
  if (sp) { t += sp.t; out.special = { name: sp.name, t: sp.t }; }
  const inMonth = r.d.dl.filter(x => x.slice(0, 7) === today.slice(0, 7)).length, m = GACHA_MONTHLY.find(x => x.n === inMonth);
  if (m) { t += m.rw.t || 0; if (m.rw.g) r.d.inv[m.rw.g] = (r.d.inv[m.rw.g] || 0) + 1; out.monthly = { n: m.n, rw: m.rw }; }
  const gt = (sp ? 1 : 0) + (m ? 1 : 0); if (gt) { godGive_(r, gt, 'cal'); out.gt = gt; }   // ⚡ ตั๋วพิเศษ
  if (t) { r.d.t = Math.min(999, (r.d.t || 0) + t); r.d.g = [{ w: 'cal', n: t, at: stamp_() }].concat(r.d.g || []).slice(0, 30); }
  return out;
}
function gachaCal_(r) {
  const today = todayStr_(), ym = today.slice(0, 7), dl = r.d.dl || [], n = dl.filter(x => x.slice(0, 7) === ym).length;
  return { today: today, days: dl, special: GACHA_SPECIAL, monthly: GACHA_MONTHLY.map(x => ({ n: x.n, rw: x.rw, got: n >= x.n })), inMonth: n };
}

/** 💸 มีคนจ่าย (แถว wait → แจ้งจ่าย/ได้เงินแล้ว) · เรียกจาก grpSetSt_ · ตั๋ว 1 ใบต่อคนต่อบิล + สถิติจ่ายไว/ช้า */
const GACHA_PAY_MIN = 2000, GACHA_PAIR_DAY = 3;   // ฿20 ต่อคน · คู่เดียวกันวันละ 3 ใบ
/** 🏆 คนจ่ายก่อนได้สถิติ host เมื่อบิลจบ: มีเพื่อนจ่ายจริงและยืนยันแล้ว ≥2 คน คนละ ≥ ฿20 (เดิมนับตอนสร้างบิล = ปั่นได้) */
function gachaHostDone_(b) {
  if (b.poolRole || b.hostAt) return;
  const per = {}; b.members.forEach(m => { const u = grpResp_(m); if (u && u !== b.payer.uid && m.st === 'ok' && m.via !== 'forgive') per[u] = (per[u] || 0) + (m.amtS || 0); });
  if (Object.values(per).filter(v => v >= GACHA_PAY_MIN).length < 2) return;
  b.hostAt = stamp_(); gachaStat_(b.payer.uid, { host: 1 });
}
function gachaPayEvent_(b, list) {
  if (b.poolRole === 'spend') return [];
  const got = [], seen = {};
  list.forEach(m => {
    const uid = grpResp_(m);
    if (!uid || uid === b.payer.uid || seen[uid] || !/^U\w+$/.test(uid)) return;
    seen[uid] = 1;
    if (b.members.some(x => grpResp_(x) === uid && x.tk)) return;   // บิลนี้ได้ตั๋วไปแล้ว
    // 🛡 กันปั่นตั๋ว (เจ้าของตัดสิน 11 ธ.ค. 2569): ยอดของคนนี้ในบิล ≥ ฿20 · คู่เดียวกัน (ไป+กลับรวมกัน) ≤ 3 ใบ/วัน
    const myS = b.members.filter(x => grpResp_(x) === uid).reduce((a, x) => a + (x.amtS || 0), 0);
    if (myS < GACHA_PAY_MIN) return;
    const day0 = todayStr_(), pr = gachaRow_(b.payer.uid), r = gachaRow_(uid);
    const cnt = (row, o) => { const q = row.d.pr || {}; return q.d === day0 ? ((q.m || {})[o] || 0) : 0; };
    if (cnt(r, b.payer.uid) + cnt(pr, uid) >= GACHA_PAIR_DAY) return;
    b.members.filter(x => grpResp_(x) === uid).forEach(x => { x.tk = 1; });
    const q = r.d.pr = r.d.pr && r.d.pr.d === day0 ? r.d.pr : { d: day0, m: {} }; q.m[b.payer.uid] = (q.m[b.payer.uid] || 0) + 1;
    const ms = grpPayMs_(b, m), day = 864e5;
    r.d.lp = day0;   // 🍀 จ่ายบิลจริง (ผ่านเกณฑ์กันปั่น) ล่าสุด → ใช้เป็นเงื่อนไขรางวัลดวงดี
    const s = r.d.s = r.d.s || {};
    s.pay = (s.pay || 0) + 1;
    if (ms >= 0 && ms < 36e5) s.pay1h = (s.pay1h || 0) + 1;
    if (ms >= 0 && ms < day) { s.streak = (s.streak || 0) + 1; s.streakMax = Math.max(s.streakMax || 0, s.streak); } else s.streak = 0;
    if (ms >= 3 * day) s.late3 = (s.late3 || 0) + 1;
    if (ms >= 7 * day) s.late7 = (s.late7 || 0) + 1;
    if (ms >= 0 && ms < day) godGive_(r, 1, 'fast');   // ⚡ ตั๋วพิเศษ (≤2/สัปดาห์)
    gameEarn_(r, 'pay');   // 🪙 +1 เหรียญตู้ (ครั้งเดียว/วัน)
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

/* ===================== 🕹 ตู้เกม: แมวทอนเงิน ===================== */
// d.gc = {c เหรียญธรรมดา (เก็บได้ GAME_CAP), sc เหรียญพิเศษ (ไม่มีเพดาน), day วันที่เติมล่าสุด, sp วันพิเศษที่ให้แล้ว, best {chg: คะแนน}, bc {chg: ทอนถูกสูงสุด}, wk {chg: สัปดาห์ที่ได้ตั๋วสถิติใหม่}, run รอบที่กำลังเล่น}
// ไม่มีเพดานรายวัน: เก็บเหรียญไว้เล่นรวดได้ · โจทย์สุ่มที่หลังบ้าน หน้าเว็บส่งคำตอบ+เวลากลับมา หลังบ้านตรวจเองทั้งหมด
const GAME_CAP = 5, GAME_DAILY = 1, GAME_START = 3;   // คนใหม่เริ่ม 3 เหรียญ (ได้ลองทั้งสองเกม)
//   // 🪙 ฟรีวันละ 1 เติมเฉพาะตอนมี < 5 · เหรียญจากกิจกรรมเกิน 5 ได้ (เจ้าของตัดสิน 16 ธ.ค. 2569)
const GAME_EARN = { jod: 1, pay: 1, streak: 2 };   // จดครบ 3 รายการ/วัน · จ่าย/ยืนยันบิลกลุ่ม (เงื่อนไขเดียวกับตั๋ว) · เปิดแอปติดกัน 7 วัน
const GAME_EARN_NAME = { jod: 'จดเงินครบ 3 รายการวันนี้', pay: 'จ่ายบิลในกลุ่ม', streak: 'เปิดแอปติดกัน 7 วัน' };
const GAME_WEEK = [{ n: 6, pt: 3 }, { n: 12, pt: 5 }, { n: 20, t: 1 }];   // ⭐ ดาวสะสมรายสัปดาห์ (ทองแดง 1 เงิน 2 ทอง 3 · ไม่คูณ) รวมทุกเกม
const GAME_SP = { '01-01': 3, '12-31': 3 };   // วันพิเศษ (ตาม GACHA_SPECIAL) ได้เหรียญพิเศษ 2 · ยกเว้นในนี้
// เหรียญรางวัล = GAME_RULE / gameMedalOf (อยู่ใน GAME-GEN ใช้ร่วมกับหน้าเว็บ)
const GAME_SEC = 60, GAME_QS = 60;
const GAME_NOTE = [25, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 50000];   // เงินที่ใช้ทอน หน่วยสตางค์ (25 สต. ถึงแบงก์ 500)

/** เติมเหรียญธรรมดาวันละ GAME_DAILY (นับวันที่ขาดด้วย) ไม่เกิน GAME_CAP + เหรียญพิเศษวันพิเศษ · คืน true = มีเปลี่ยน */
function gameRefill_(r) {
  const g = r.d.gc = Object.assign({ c: GAME_START, sc: 0, day: '', sp: '', best: {}, bc: {}, wk: {} }, r.d.gc), today = todayStr_();
  let ch = false;
  if (g.day !== today) {
    const n = g.day ? Math.max(0, daysBetween_(g.day, today)) : 0;
    if (n > 0 && g.c < GAME_CAP) g.c = Math.min(GAME_CAP, g.c + n * GAME_DAILY);   // มีเกิน 5 จากกิจกรรม = ไม่ตัด แค่ไม่เติม
    g.day = today; ch = true;
  }
  const md = today.slice(5);
  if (GACHA_SPECIAL[md] && g.sp !== today) { g.sc = Math.min(999, (+g.sc || 0) + (GAME_SP[md] || 2)); g.sp = today; g.spGot = { name: GACHA_SPECIAL[md].name, n: GAME_SP[md] || 2 }; ch = true; }
  return ch;
}
/** 🪙 ได้เหรียญตู้จากกิจกรรม (ชนิดละครั้ง/วัน · streak ครั้งละรอบ 7 วัน) · คืนจำนวนที่ได้ (0 = วันนี้ได้ไปแล้ว) */
function gameEarn_(r, key) {
  if (!GAME_EARN[key]) return 0;
  gameRefill_(r);
  const g = r.d.gc, today = todayStr_();
  if (!g.earn || g.earn.d !== today) g.earn = { d: today, k: {} };
  if (g.earn.k[key]) return 0;
  g.earn.k[key] = 1; g.c = Math.min(999, (+g.c || 0) + GAME_EARN[key]);
  g.eg = [{ k: key, n: GAME_EARN[key], at: today }].concat(g.eg || []).slice(0, 5);
  return GAME_EARN[key];
}
/** ⭐ ดาวรายสัปดาห์: เหรียญรางวัลทุกเกม (ทองแดง 1 เงิน 2 ทอง 3) ครบขั้น = แต้ม/ตั๋ว (ขั้นละครั้งต่อสัปดาห์) */
function gameWeekStar_(r, uid, medal) {
  const g = r.d.gc, wk = gameWeek_(), add = { b: 1, s: 2, g: 3, bronze: 1, silver: 2, gold: 3 }[medal] || 0;
  if (!g.ws || g.ws.w !== wk) g.ws = { w: wk, n: 0, got: [] };
  if (!add) return null;
  g.ws.n += add;
  let won = null;
  GAME_WEEK.forEach((x, i) => {
    if (g.ws.n < x.n || g.ws.got.indexOf(i) > -1) return;
    g.ws.got.push(i); won = x;
    if (x.pt) r.d.pt = (r.d.pt || 0) + x.pt;
    if (x.t) { g.ws.tk = 1; r.d.t = Math.min(999, (r.d.t || 0) + x.t); r.d.g = [{ w: 'game', n: x.t, at: stamp_() }].concat(r.d.g || []).slice(0, 30); }   // 🎟 ครบ 20 ดาว = ได้ตั๋วจริง (เดิมบอกว่าได้แต่ไม่เข้า) · คนเรียกบันทึกเอง
  });
  return won;
}
function gameView_(r) {
  const g = r.d.gc || {}, sp = g.sp === todayStr_() ? g.spGot || null : null;
  const wk = gameWeek_(), ws = g.ws && g.ws.w === wk ? g.ws : { n: 0, got: [] }, ed = g.earn && g.earn.d === todayStr_() ? g.earn.k : {};
  return { earn: Object.keys(GAME_EARN).map(k => ({ k: k, n: GAME_EARN[k], name: GAME_EARN_NAME[k], got: !!ed[k] })), week: { n: ws.n, got: ws.got, steps: GAME_WEEK }, c: +g.c || 0, sc: +g.sc || 0, cap: GAME_CAP, daily: GAME_DAILY, best: g.best || {}, bc: g.bc || {}, medal: GAME_RULE, medalPt: GAME_MEDAL_PT, sec: GAME_SEC, bonusPos: GAME_BONUS_POS, bonusAdd: GAME_BONUS_ADD, combo: GAME_COMBO, special: sp };
}
/* 🏪 สินค้าทุกร้าน + ซุ้มเทศกาล = mkcast.js (ซิงก์ด้วย tools_game_sync.py · tests ตรวจว่าโจทย์ตรงกับหน้าเว็บ) */
/* GAME-CAT:BEGIN — สร้างจาก mkcast.js ด้วย tools_game_sync.py ห้ามแก้ตรงนี้ */
const GAME_CAT = (function () {
  /* ═════════════ 🏪 สินค้าทุกร้าน (ราคาจริงปี 2569 · ต้องตรงกับหลังบ้าน Gacha.gs) ═════════════ */
  const shops = {
    mala: { name: 'หม่าล่าเสียบไม้', it: [['enoki', 'เห็ดเข็มทอง', 10, '', 'g', 15], ['cabbage', 'ผักกาด', 10, '', 'g', 15], ['fishcake', 'เต้าหู้ปลา', 10, '', 'g', 15], ['ball', 'ลูกชิ้นปลา', 10, '', 'g', 15], ['morning', 'ผักบุ้ง', 10, '', 'g', 10], ['tofu', 'เต้าหู้', 10, '', 'g', 10], ['babycorn', 'ข้าวโพดอ่อน', 10, '', 'g', 10], ['porkball', 'ลูกชิ้นหมู', 10, '', 'g', 15], ['sausage', 'ไส้กรอกชีส', 15, '', 'r', 10], ['pork', 'หมูสามชั้น', 15, '', 'r', 10], ['bacon', 'เบคอนพันเห็ด', 15, '', 'r', 10], ['crab', 'ปูอัด', 15, '', 'r', 10], ['cheeseball', 'ชีสบอล', 15, '', 'r', 10], ['chix', 'อกไก่', 15, '', 'r', 10], ['shrimp', 'กุ้ง', 20, '', 'y', 6], ['beef', 'เนื้อวัว', 20, '', 'y', 6], ['squid', 'ปลาหมึก', 20, '', 'y', 6], ['lamb', 'เนื้อแกะ', 20, '', 'y', 6], ['glass', 'วุ้นเส้น', 10, '', '', 2], ['rice', 'ข้าวสวย', 10, '', '', 3], ['water', 'น้ำเปล่า', 7, 'ขวดละ', '', 3], ['can:#e53935:SODA', 'น้ำอัดลม', 18, 'กระป๋องละ', '', 3], ['cup:#e5484d:soda', 'น้ำแดงโซดา', 20, 'แก้วละ', '', 3], ['cup:#e8762b:', 'ชาไทย', 25, 'แก้วละ', '', 3]] },
    mart: { name: 'มินิมาร์ท', it: [['water', 'น้ำดื่ม', 7, '', '', 6], ['milk', 'นมกล่อง', 12.5, '', '', 6], ['cupnoodle', 'บะหมี่คัพ', 15, '', '', 4], ['can:#7a4a2b:COFFEE', 'กาแฟกระป๋อง', 15, '', '', 4], ['can:#e53935:SODA', 'น้ำอัดลม', 17, '', '', 4], ['choco', 'ช็อกโกแลต', 20, '', '', 3], ['icecream', 'ไอศกรีมแท่ง', 20, '', '', 3], ['bottle:#a8d672:#2e7d32:ชาเขียว', 'ชาเขียวขวด', 20, '', '', 3], ['chips', 'มันฝรั่งทอด', 20, '', '', 4], ['hotdog', 'ไส้กรอก', 25, '', '', 3], ['onigiri', 'ข้าวปั้น', 22.5, '', '', 3], ['sandwich', 'แซนด์วิช', 29, '', '', 3], ['bag:#fff3d6:ขนมปัง', 'ขนมปังแผ่น', 29, '', '', 2], ['brush', 'แปรงสีฟัน', 35, '', '', 2], ['bento', 'ข้าวกล่อง', 45, '', '', 3], ['tube', 'ยาสีฟัน', 42.5, '', '', 2], ['tissue', 'ทิชชู่ 6 ม้วน', 89, '', '', 1], ['shampoo', 'แชมพู', 129, '', '', 1]] },
    chow: { name: 'โชห่วย', it: [['candy', 'ลูกอม', 1, 'เม็ดละ', '', 10], ['match', 'ไม้ขีด', 1, 'กลักละ', '', 2], ['egg', 'ไข่ไก่', 5, 'ฟองละ', '', 10], ['candle', 'เทียน', 5, 'เล่มละ', '', 4], ['noodlepack', 'บะหมี่ซอง', 7, 'ซองละ', '', 10], ['msg', 'ผงชูรส', 10, 'ซองละ', '', 2], ['soap', 'สบู่', 15, 'ก้อนละ', '', 3], ['balm', 'ยาหม่อง', 15, 'ตลับละ', '', 2], ['water', 'น้ำดื่ม', 5, 'ขวดละ', '', 6], ['bottle:#e0b23a:#2e7d32:เก๊กฮวย', 'น้ำเก๊กฮวย', 10, 'ขวดละ', '', 4], ['ice', 'น้ำแข็ง', 10, 'ถุงละ', '', 2], ['can:#e53935:SODA', 'น้ำอัดลม', 15, 'กระป๋องละ', '', 4], ['tin', 'ปลากระป๋อง', 20, 'กระป๋องละ', '', 6], ['bottle:#7a3b12:#c0392b:น้ำปลา', 'น้ำปลาขวดเล็ก', 20, 'ขวดละ', '', 2], ['bottle:#2a1a10:#2f7d4f:ซีอิ๊ว', 'ซีอิ๊ว', 25, 'ขวดละ', '', 2], ['bag:#ffffff:น้ำตาล', 'น้ำตาลทราย 1 กก.', 25, 'ถุงละ', '', 2], ['bag:#f4ecd8:ข้าวหอม', 'ข้าวหอมมะลิ 1 กก.', 45, 'ถุงละ', '', 3], ['oil', 'น้ำมันปาล์ม', 51, 'ขวดละ', '', 2]] },
    veg: { name: 'ตลาดแผงผักสด', it: [['bunch:#6bbf4e:#e8f5d8:scallion', 'ต้นหอม', 10, 'กำละ', '', 2], ['bunch:#4f9a3a:#4f9a3a:coriander', 'ผักชี', 10, 'กำละ', '', 2], ['bunch:#3f8f32:#bfe3a0:morning', 'ผักบุ้ง', 10, 'กำละ', '', 3], ['bunch:#2f7d32:#7fbf5a:kale', 'คะน้า', 10, 'กำละ', '', 3], ['beans', 'ถั่วฝักยาว', 10, 'กำละ', '', 3], ['bunch:#3f8f32:#8a3a7a:basil', 'โหระพา', 10, 'กำละ', '', 2], ['vbag:#8fcf5a:eggplant', 'มะเขือเปราะ', 20, 'ถุงละ', '', 2], ['lime', 'มะนาว', 4, 'ลูกละ', '', 10], ['corn', 'ข้าวโพด', 10, 'ฝักละ', '', 5], ['vbag:#e5302a:chili', 'พริกขี้หนู', 10, 'ถุงละ', '', 2], ['vbag:#5aa83c:cucumber', 'แตงกวา', 20, 'ถุงละ', '', 2], ['vbag:#e5484d:tomato', 'มะเขือเทศ', 20, 'ถุงละ', '', 2], ['vbag:#a8325a:shallot', 'หอมแดง', 20, 'ถุงละ', '', 2], ['cabbagehead', 'กะหล่ำปลี', 25, 'หัวละ', '', 2], ['vbag:#f1ead8:garlic', 'กระเทียม', 25, 'ถุงละ', '', 2], ['vbag:#e3c27a:ginger', 'ขิง', 20, 'ถุงละ', '', 2], ['banana', 'กล้วยน้ำว้า', 40, 'หวีละ', '', 2], ['melon', 'แตงโม', 69, 'ลูกละ', '', 1]] },
    tea: { name: 'ชานมไข่มุก', it: [['cup:#f6e04a:lemon', 'ชามะนาว', 25, 'แก้วละ', '', 3], ['cup:#5a2a10:', 'ชาดำเย็น', 25, 'แก้วละ', '', 3], ['cup:#e8762b:', 'ชาไทย', 30, 'แก้วละ', '', 3], ['cup:#f3efe6:', 'นมสดเย็น', 30, 'แก้วละ', '', 3], ['cup:#8a5a3a:', 'กาแฟเย็น', 35, 'แก้วละ', '', 3], ['cup:#9fcf6a:', 'ชาเขียว', 30, 'แก้วละ', '', 3], ['cup:#ff9fbf:', 'นมชมพู', 30, 'แก้วละ', '', 3], ['cup:#c8a07a:', 'ชานมไต้หวัน', 35, 'แก้วละ', '', 3], ['cup:#6b3e26:', 'โกโก้', 35, 'แก้วละ', '', 3], ['cup:#d9b48a:brown', 'บราวน์ชูการ์', 40, 'แก้วละ', '', 3], ['cup:#ff5c7a:soda', 'สตรอว์เบอร์รีโซดา', 40, 'แก้วละ', '', 3], ['cup:#7fb04a:foam', 'มัทฉะลาเต้', 55, 'แก้วละ', '', 2], ['top:pearl', 'ไข่มุก', 5, '+', '', 3], ['top:konjac', 'บุก', 10, '+', '', 3], ['top:jelly', 'เยลลี่', 10, '+', '', 3], ['top:pudding', 'พุดดิ้ง', 10, '+', '', 3], ['top:whip', 'วิปครีม', 10, '+', '', 3], ['top:cheese', 'ชีสโฟม', 15, '+', '', 3]] }
  };
  const FAIR_BASE = { k: 'fair', name: 'ซุ้มงานวัด', it: [['ballstick', 'ลูกชิ้นปิ้ง', 10, 'ไม้ละ', '', 10], ['tokyo', 'ขนมโตเกียว', 10, 'ชิ้นละ', '', 6], ['drinkbag:#ff5c7a', 'น้ำหวาน', 15, 'ถุงละ', '', 3], ['chicken', 'ไก่ทอด', 20, 'ไม้ละ', '', 4], ['sausagestick', 'ไส้กรอกทอด', 20, 'ไม้ละ', '', 4], ['cotton:#ff9fd0', 'สายไหม', 20, 'ถุงละ', '', 2], ['icecream', 'ไอติมหลอด', 10, 'แท่งละ', '', 3], ['squidgrill', 'ปลาหมึกย่าง', 50, 'ไม้ละ', '', 2], ['quail', 'ไข่นกกระทา', 20, 'ถาดละ', '', 2], ['balloon:#3b8bff', 'ลูกโป่ง', 40, 'ลูกละ', '', 2], ['popcorn', 'ข้าวโพดคั่ว', 30, 'ถุงละ', '', 2]] };
  const FAIR = [
    { k: 'newyear', from: '12-28', to: '01-03', name: 'ซุ้มปีใหม่', it: [['hamper', 'กระเช้าปีใหม่', 499, 'ชุดละ', '', 1], ['sparkler', 'ไฟเย็น', 20, 'แพ็กละ', '', 3], ['calendar', 'ปฏิทิน', 59, 'เล่มละ', '', 2], ['orange', 'ส้ม', 60, 'กิโลละ', '', 3], ['balloon:#f2c230', 'ลูกโป่ง', 40, 'ลูกละ', '', 2], ['squidgrill', 'ปลาหมึกย่าง', 50, 'ไม้ละ', '', 2]] },
    { k: 'kids', from: '01-08', to: '01-11', name: 'ซุ้มวันเด็ก', it: [['balloon:#ff5c8a', 'ลูกโป่ง', 40, 'ลูกละ', '', 2], ['bubble', 'เป่าฟอง', 20, 'ขวดละ', '', 2], ['icecream', 'ไอศกรีม', 15, 'แท่งละ', '', 3], ['toy', 'ของเล่น', 39, 'ชิ้นละ', '', 2], ['lolli', 'อมยิ้ม', 10, 'อันละ', '', 4], ['squidgrill', 'ปลาหมึกย่าง', 50, 'ไม้ละ', '', 2]] },
    { k: 'cny', lunar: 'cny', name: 'ซุ้มตรุษจีน', it: [['orange', 'ส้ม', 60, 'กิโลละ', '', 3], ['angpao', 'ซองอั่งเปา', 20, 'แพ็กละ', '', 3], ['lantern', 'โคมแดง', 59, 'ใบละ', '', 2], ['kheng', 'ขนมเข่ง', 20, 'ชิ้นละ', '', 5], ['squidgrill', 'ปลาหมึกย่าง', 50, 'ไม้ละ', '', 2]] },
    { k: 'valentine', from: '02-10', to: '02-15', name: 'ซุ้มวาเลนไทน์', it: [['rose', 'กุหลาบ', 50, 'ดอกละ', '', 3], ['chocobox', 'ช็อกโกแลต', 59, 'กล่องละ', '', 2], ['card:#ff5c8a', 'การ์ด', 25, 'ใบละ', '', 2], ['teddy', 'ตุ๊กตาหมี', 199, 'ตัวละ', '', 1], ['squidgrill', 'ปลาหมึกย่าง', 50, 'ไม้ละ', '', 2]] },
    { k: 'water', from: '04-10', to: '04-17', name: 'ซุ้มสงกรานต์', it: [['gun', 'ปืนฉีดน้ำ', 99, 'กระบอกละ', '', 2], ['powder', 'ดินสอพอง', 10, 'ถุงละ', '', 3], ['bowl', 'ขันน้ำ', 39, 'ใบละ', '', 2], ['pouch', 'ซองกันน้ำ', 29, 'ซองละ', '', 3], ['garland:#f2c230', 'พวงมาลัย', 20, 'พวงละ', '', 3], ['shirt:#2bb3a3', 'เสื้อลายดอก', 150, 'ตัวละ', '', 2], ['squidgrill', 'ปลาหมึกย่าง', 50, 'ไม้ละ', '', 2]] },
    { k: 'pride', from: '06-01', to: '06-30', name: 'ซุ้มเดือนไพรด์', it: [['flag:rainbow', 'ธงสีรุ้ง', 39, 'ผืนละ', '', 3], ['fan', 'พัดสีรุ้ง', 59, 'อันละ', '', 2], ['pin', 'เข็มกลัดสีรุ้ง', 29, 'อันละ', '', 3], ['ribbon', 'ริบบิ้นสีรุ้ง', 20, 'เส้นละ', '', 3], ['cotton:rainbow', 'สายไหมสีรุ้ง', 25, 'ถุงละ', '', 2], ['cupcake', 'คัพเค้กสีรุ้ง', 35, 'ชิ้นละ', '', 3], ['squidgrill', 'ปลาหมึกย่าง', 50, 'ไม้ละ', '', 2]] },
    { k: 'mother', from: '08-09', to: '08-12', name: 'ซุ้มวันแม่', it: [['garland:#ffffff', 'พวงมาลัยมะลิ', 40, 'พวงละ', '', 2], ['jasmine', 'ดอกมะลิ', 20, 'ถุงละ', '', 2], ['card:#5aa9ff', 'การ์ดวันแม่', 25, 'ใบละ', '', 2], ['gift:#5aa9ff', 'ของขวัญ', 149, 'ชิ้นละ', '', 1], ['squidgrill', 'ปลาหมึกย่าง', 50, 'ไม้ละ', '', 2]] },
    { k: 'halloween', from: '10-25', to: '10-31', name: 'ซุ้มฮาโลวีน', it: [['pumpkin', 'ฟักทอง', 59, 'ลูกละ', '', 2], ['mask', 'หน้ากาก', 49, 'อันละ', '', 2], ['lolli', 'ขนม', 10, 'ชิ้นละ', '', 6], ['broom', 'ไม้กวาดแม่มด', 79, 'อันละ', '', 1], ['squidgrill', 'ปลาหมึกย่าง', 50, 'ไม้ละ', '', 2]] },
    { k: 'loy', lunar: 'loy', name: 'ซุ้มลอยกระทง', it: [['krathong', 'กระทงใบตอง', 59, 'ใบละ', '', 3], ['krathongbread', 'กระทงขนมปัง', 30, 'ใบละ', '', 3], ['incense', 'ธูปเทียน', 10, 'ชุดละ', '', 3], ['sparkler', 'ไฟเย็น', 20, 'แพ็กละ', '', 2], ['squidgrill', 'ปลาหมึกย่าง', 50, 'ไม้ละ', '', 2]] },
    { k: 'father', from: '12-03', to: '12-06', name: 'ซุ้มวันพ่อ', it: [['canna', 'ดอกพุทธรักษา', 20, 'ดอกละ', '', 3], ['flag:yellow', 'ธงสีเหลือง', 20, 'ผืนละ', '', 3], ['card:#f2c230', 'การ์ดวันพ่อ', 25, 'ใบละ', '', 2], ['shirt:#f2c230', 'เสื้อเหลือง', 199, 'ตัวละ', '', 1], ['squidgrill', 'ปลาหมึกย่าง', 50, 'ไม้ละ', '', 2]] },
    { k: 'xmas', from: '12-15', to: '12-27', name: 'ซุ้มคริสต์มาส', it: [['tree', 'ต้นคริสต์มาสต้นเล็ก', 159, 'ต้นละ', '', 1], ['santahat', 'หมวกซานตา', 49, 'ใบละ', '', 3], ['cookie', 'คุกกี้ขิง', 25, 'ชิ้นละ', '', 4], ['bell', 'กระดิ่ง', 35, 'อันละ', '', 2]] }
  ];
  /* จันทรคติ (เหมือน mkcat.js lunar) · ตรุษจีน = เดือนดับแรกตั้งแต่ 21 ม.ค. (−2..+3 วัน) · ลอยกระทง = เพ็ญแรกของ พ.ย. (−2..+1 วัน) */
  const SYN = 29.530588853, NM0 = Date.UTC(2000, 0, 6, 18, 14) / 864e5;
  function lunarDay(y, m0, d, phase, tz) { const from = Date.UTC(y, m0, d) - tz * 36e5, k = Math.ceil((from / 864e5 - NM0) / SYN - phase); const t = new Date((NM0 + (k + phase) * SYN) * 864e5 + tz * 36e5); return Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate()); }
  function lunarFest(ymd) {
    const a = ymd.split('-').map(Number), t = Date.UTC(a[0], a[1] - 1, a[2]), dd = x => Math.round((t - x) / 864e5);
    const c = dd(lunarDay(a[0], 0, 21, 0, 8)); if (c >= -2 && c <= 3) return 'cny';
    const l = dd(lunarDay(a[0], 10, 1, 0.5, 7)); if (l >= -2 && l <= 1) return 'loy';
    return '';
  }
  const ymdNow = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  function fairOf(ymd) {
    ymd = ymd || ymdNow(); if (ymd.length === 5) ymd = '2026-' + ymd;
    const lf = lunarFest(ymd); if (lf) return FAIR.find(x => x.lunar === lf);
    const md = ymd.slice(5);
    return FAIR.find(x => x.from && (x.from <= x.to ? md >= x.from && md <= x.to : md >= x.from || md <= x.to)) || FAIR_BASE;
  }
  const POS = { mart: 1 };   // ร้านที่มีจอบอกยอด (ร้านอื่นดูป้ายแล้วบวกเอง)
  function shopDef(k, ymd) { if (k === 'fair') { const f = fairOf(ymd); return { k: 'fair', name: f.name, it: f.it, fair: f.k, special: true, pos: false }; } const S = shops[k] || shops.mart; return { k: k, name: S.name, it: S.it, pos: !!POS[k] }; }
  return { shops: shops, FAIR: FAIR, FAIR_BASE: FAIR_BASE, fairOf: fairOf, lunarFest: lunarFest, shopDef: shopDef, POS: POS };
})();
/* GAME-CAT:END */
const GAME_NORMAL = ['mala', 'mart', 'chow', 'veg', 'tea'], GAME_FAIR_P = 0.1, GAME_FAIR_FEST_P = 0.25;
const GAME_BONUS_POS = 1, GAME_BONUS_ADD = 3, GAME_COMBO = 3, GAME_ANIM = 2600;   // ทอนถูก +1 วิ (ร้านมีจอ) / +3 วิ (ร้านบวกเอง) · คอมโบทุก 5 คน +3 วิ · นาฬิกาหยุดตอนลูกค้าเดิน/ทำท่า ≤2.6 วิต่อคน
const gameBonus_ = k => GAME_CAT.POS[k] ? GAME_BONUS_POS : GAME_BONUS_ADD;
/** เลือกร้านรอบนี้ (แก้ g.bag ในที่) · วันพิเศษ = ซุ้มงานวัดแน่ (รอบแรกของวัน) · ช่วงเทศกาลซุ้มโผล่บ่อยขึ้น */
function gameShop_(g, rnd) {
  rnd = rnd || Math.random;
  const today = todayStr_();
  if (GACHA_SPECIAL[today.slice(5)] && g.gday !== today) { g.gday = today; return 'fair'; }
  if (rnd() < (GAME_CAT.fairOf(today) !== GAME_CAT.FAIR_BASE ? GAME_FAIR_FEST_P : GAME_FAIR_P)) return 'fair';
  let bag = (Array.isArray(g.bag) ? g.bag : []).filter(k => GAME_NORMAL.indexOf(k) > -1);
  if (!bag.length) { bag = GAME_NORMAL.slice(); for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } if (bag[0] === g.last && bag.length > 1) bag.push(bag.shift()); }
  const k = bag.shift(); g.bag = bag; g.last = k; return k;
}
/* PAIR-ENGINE:BEGIN — สร้างจาก tools_pair_engine.js ด้วย tools_game_sync.py ห้ามแก้ตรงนี้ */
/* 🧩 ตัวเกมจับคู่แมว — ใช้ร่วมกันทั้งหน้าเว็บ (mkpair.js) และหลังบ้าน (Gacha.gs ช่วง PAIR-ENGINE)
 * ห้ามแก้ใน Gacha.gs ตรงๆ: แก้ที่นี่แล้วรัน `python3 tools_game_sync.py` (คัดลอกไป Gacha.gs) · check.sh ตรวจว่าซิงก์
 * กระดาน 6×9 = 54 ไพ่ 12 หน้า (หน้า 0–2 มีละ 6 · 3–11 มีละ 4) · ต่อเส้นหักมุมไม่เกิน 2 ครั้ง ผ่านช่องว่าง/อ้อมขอบ
 * ทุกการสุ่ม (วางกระดาน · สลับเองตอนไม่มีคู่ · กดสลับ) ใช้ตัวสุ่มตัวเดียวจาก seed ตามลำดับ → หลังบ้านเล่นซ้ำได้ตรงทุกตา */
var PAIR = { COLS: 6, ROWS: 9, SEC: 120, HINTS: 3, MIXES: 1, COMBO_MS: 4000, MEDAL: { b: 250, g: 550 } };
function pairRng(seed) { var s = seed | 0; return function () { s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function pairCount(k) { return k < 3 ? 6 : 4; }
function pairPath(g, a, b) {
  var C = PAIR.COLS, R = PAIR.ROWS, W = C + 2, H = R + 2;
  var at = function (x, y) { return (x < 1 || y < 1 || x > C || y > R) ? null : g[(y - 1) * C + (x - 1)]; };
  var sx = a % C + 1, sy = Math.floor(a / C) + 1, tx = b % C + 1, ty = Math.floor(b / C) + 1;
  var D = [[1, 0], [-1, 0], [0, 1], [0, -1]], best = {}, q = [];
  for (var d = 0; d < 4; d++) q.push([sx, sy, d, 0, [[sx, sy]]]);
  while (q.length) {
    var it = q.shift(), x = it[0], y = it[1], dd = it[2], t = it[3], pts = it[4], nx = x + D[dd][0], ny = y + D[dd][1];
    if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
    if (nx === tx && ny === ty) return pts.concat([[nx, ny]]);
    if (at(nx, ny) !== null) continue;
    var key = nx + ',' + ny + ',' + dd; if (key in best && best[key] <= t) continue; best[key] = t;
    for (var d2 = 0; d2 < 4; d2++) {
      if (d2 === (dd ^ 1)) continue;
      var t2 = t + (d2 === dd ? 0 : 1); if (t2 > 2) continue;
      var p2 = d2 === dd ? pts : pts.concat([[nx, ny]]);
      if (d2 === dd) q.unshift([nx, ny, d2, t2, p2]); else q.push([nx, ny, d2, t2, p2]);
    }
  }
  return null;
}
function pairFind(g) {
  for (var i = 0; i < g.length; i++) { if (g[i] === null) continue; for (var j = i + 1; j < g.length; j++) if (g[j] === g[i] && pairPath(g, i, j)) return [i, j]; }
  return null;
}
/** สลับเฉพาะช่องที่มีไพ่ จนมีคู่ให้เก็บ (≤50 ครั้ง) */
function pairShuffle(g, r) {
  var idx = [], vals = [];
  for (var i = 0; i < g.length; i++) if (g[i] !== null) { idx.push(i); vals.push(g[i]); }
  for (var n = 0; n < 50; n++) {
    for (var k = vals.length - 1; k > 0; k--) { var j = Math.floor(r() * (k + 1)), tmp = vals[k]; vals[k] = vals[j]; vals[j] = tmp; }
    for (var m = 0; m < idx.length; m++) g[idx[m]] = vals[m];
    if (!idx.length || pairFind(g)) break;
  }
  return g;
}
/** กระดานเริ่มจาก seed (คืน {g, r} · r ใช้ต่อสำหรับสลับในรอบนั้น) */
function pairNew(seed) {
  var r = pairRng(seed), g = [];
  for (var k = 0; k < 12; k++) for (var n = 0; n < pairCount(k); n++) g.push(k);
  for (var i = g.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = g[i]; g[i] = g[j]; g[j] = t; }
  if (!pairFind(g)) pairShuffle(g, r);
  return { g: g, r: r };
}
function pairComboX(c) { return Math.min(4, 1 + Math.floor(c / 3)); }
function pairMedal(score, clear) { return clear && score >= PAIR.MEDAL.g ? 'g' : clear ? 's' : score >= PAIR.MEDAL.b ? 'b' : ''; }
/** ▶ เล่นซ้ำบันทึกของเครื่อง · log = [{a,b,t} เก็บคู่ | {x:1,t} แตะคู่หน้าเหมือนที่ต่อไม่ได้ | {h:1,t} ใบ้ | {m:1,t} สลับ] · t = มิลลิวินาทีนับจากเริ่ม เรียงจากน้อยไปมาก
 * คืน {ok, why?, score, pairs, maxC, clear, bonus, medal, end} */
function pairReplay(seed, log) {
  var st = pairNew(seed), g = st.g, r = st.r, end = PAIR.SEC * 1000;
  var score = 0, combo = 0, maxC = 0, pairs = 0, last = -1e9, hints = 0, mixes = 0, prevT = 0;
  for (var i = 0; i < (log || []).length; i++) {
    var e = log[i] || {}, t = Math.floor(Number(e.t) || 0);
    if (t < prevT || t > end) return { ok: false, why: 'time' }; prevT = t;
    if (e.h) { if (++hints > PAIR.HINTS) return { ok: false, why: 'hint' }; combo = 0; continue; }
    if (e.m) { if (++mixes > PAIR.MIXES) return { ok: false, why: 'mix' }; pairShuffle(g, r); continue; }
    if (e.x) { combo = 0; continue; }
    var a = Math.floor(Number(e.a)), b = Math.floor(Number(e.b));
    if (!(a >= 0 && b >= 0 && a < g.length && b < g.length) || a === b || g[a] === null || g[a] !== g[b] || !pairPath(g, a, b)) return { ok: false, why: 'move', i: i };
    combo = t - last < PAIR.COMBO_MS ? combo + 1 : 1; last = t; maxC = Math.max(maxC, combo);
    score += 10 * pairComboX(combo); pairs++;
    g[a] = null; g[b] = null;
    var left = false; for (var z = 0; z < g.length; z++) if (g[z] !== null) { left = true; break; }
    if (!left) { var bonus = Math.ceil((end - t) / 1000) * 2; score += bonus; return { ok: true, score: score, pairs: pairs, maxC: maxC, clear: true, bonus: bonus, medal: pairMedal(score, true), end: t }; }
    if (!pairFind(g)) pairShuffle(g, r);
  }
  return { ok: true, score: score, pairs: pairs, maxC: maxC, clear: false, bonus: 0, medal: pairMedal(score, false), end: end };
}
/* PAIR-ENGINE:END */
/* GAME-GEN:BEGIN — สร้างจาก tools_game_gen.js ด้วย tools_game_sync.py ห้ามแก้ตรงนี้ */
/** 🧮 สร้างโจทย์แมวทอนเงิน (ใช้ทั้งหน้าเว็บและหลังบ้าน · rnd = ตัวสุ่ม 0..1 · S = shopDef · k = ร้าน)
 * คืน [{it: [[ลำดับของ, จำนวน]], p: ราคารวม (สตางค์), y: ลูกค้าจ่าย (สตางค์)}]
 * ลูกค้า 5 คนแรก: ของอย่างเดียว ยอดไม่เกิน 100 กวัก จ่ายแบงก์ใบถัดไป · ต่อจากนั้นจ่ายเงินแบบคนจริงตามแต่ละร้าน
 * จำนวนต่อชิ้นไม่เกินช่องที่ 6 ของสินค้า (ไข่ซื้อ 1–6 หรือ 10 ฟอง · ลูกอม 2/4/5/10 เม็ด) · ชานม: ท็อปปิ้งไม่เกินจำนวนแก้ว */
function gameGenCore(rnd, n, S, k) {
  const items = S.it, base = [], tops = [], NOTES = [2000, 5000, 10000, 50000, 100000], qs = [];
  for (let x = 0; x < items.length; x++) (items[x][3] === '+' ? tops : base).push(x);
  const P = x => Math.round(x * 100), pickOf = a => a[Math.floor(rnd() * a.length)];
  for (let i = 0; i < n; i++) {
    const easy = i < 5, it = [];
    const add = (x, q) => { for (let j = 0; j < it.length; j++) if (it[j][0] === x) { it[j][1] += q; return; } it.push([x, q]); };
    if (tops.length) {   // ชานม: แก้ว + ท็อปปิ้ง
      const cups = easy ? 1 : 1 + Math.floor(rnd() * (i < 9 ? 2 : 3));
      for (let c = 0; c < cups; c++) add(pickOf(base), 1);
      const tc = easy ? (rnd() < 0.5 ? 1 : 0) : Math.floor(rnd() * (cups + 1));
      for (let c = 0; c < tc; c++) add(pickOf(tops), 1);
    } else {
      const kinds = easy ? 1 : i < 9 ? 1 + Math.floor(rnd() * 2) : i < 13 ? 2 + Math.floor(rnd() * 2) : 2 + Math.floor(rnd() * 3);
      const pool = easy ? base.filter(x => items[x][2] <= 60) : base, used = {};
      for (let c = 0; c < kinds && c < pool.length; c++) {
        let x = pickOf(pool), g = 0;
        while (used[x] && g++ < 20) x = pickOf(pool);
        used[x] = 1;
        const t = items[x];
        let qm = t[5] || 3;
        if (t[4]) qm = Math.min(qm, easy ? 4 : i < 9 ? 6 : 10);   // ไม้หม่าล่า: ช่วงแรกนับง่าย
        else if (easy) qm = Math.max(1, Math.ceil(qm / 2));
        let q = 1 + Math.floor(rnd() * qm);
        if (t[1] === 'ไข่ไก่') q = [1, 2, 3, 4, 5, 6, 10][Math.floor(rnd() * (easy ? 4 : 7))];
        if (t[1] === 'ลูกอม') q = [2, 4, 5, 10][Math.floor(rnd() * (easy ? 2 : 4))];
        add(x, q);
      }
    }
    const sum = () => it.reduce((s, a) => s + P(items[a[0]][2]) * a[1], 0);
    let p = sum();
    if (easy && p > 10000) { for (let j = 0; j < it.length; j++) it[j][1] = 1; p = sum(); }
    let next = 0;
    for (let j = 0; j < NOTES.length; j++) if (NOTES[j] > p) { next = NOTES[j]; break; }
    if (!next) next = Math.ceil((p + 1) / 100000) * 100000;
    const extra = p % 1000, r = rnd();   // extra = เศษที่ลูกค้าเติมให้ได้เงินทอนเป็นเลขกลมสิบ (เช่น ยอด 85 จ่าย 105)
    let y = next;
    if (!easy) {
      if (k === 'veg' || k === 'chow') y = r < 0.6 ? next : r < 0.9 ? next + extra : (p >= 12000 && p < 50000 ? 50000 : next);   // ตลาด/โชห่วย ไม่รับแบงก์พัน
      else if (k === 'mart') y = r < 0.5 ? next : r < 0.75 ? next + extra : r < 0.9 ? (p >= 4000 && p < 50000 ? 50000 : next) : (p >= 15000 ? 100000 : next);
      else y = r < 0.7 ? next : r < 0.9 ? next + extra : (p >= 8000 && p < 50000 ? 50000 : next);
    }
    if (y <= p) y = next;
    qs.push({ it: it, p: p, y: y });
  }
  return qs;
}

/** 🏅 กติกาคะแนน (ใช้ทั้งหน้าเว็บและหลังบ้าน · เจ้าของตัดสิน 4 ธ.ค. 2569)
 * คะแนนต่อคน = ทอนถูก 10 × คอมโบ (×1 · ×2 ตั้งแต่คนที่ 6 · ×3 ตั้งแต่คนที่ 11) + ทิป 5 (ชิ้นน้อยสุด) + ความไว 5/2/0
 * ความไว = เวลาที่ใช้กับลูกค้าคนนั้น (ไม่นับช่วงลูกค้าเดิน) · เหรียญรางวัลดูคะแนน แยกตามความยากของร้าน
 * เทศกาล (ซุ้มงานวัด) ไม่คูณคะแนน แต่คูณแต้มที่ได้ ×2 */
const GAME_RULE = {
  pos: { medal: [90, 220, 360], fast: [4000, 7000], bonus: 1 },    // มินิมาร์ท (มีจอบอกยอด)
  add: { medal: [70, 190, 320], fast: [6000, 10000], bonus: 3 },    // ดูป้ายแล้วบวกเอง (โชห่วย ผัก ชานม ซุ้ม)
  mala: { medal: [60, 160, 260], fast: [8000, 12000], bonus: 3 }    // นับไม้ตามสี
};
const GAME_MEDAL_PT = { bronze: 1, silver: 2, gold: 3 };
function gameKind(k, pos) { return pos ? 'pos' : k === 'mala' ? 'mala' : 'add'; }
function gameSpeedPt(dt, kind) { const f = GAME_RULE[kind].fast; return dt <= f[0] ? 5 : dt <= f[1] ? 2 : 0; }
function gameMedalOf(score, kind) { const m = GAME_RULE[kind].medal; return score >= m[2] ? 'gold' : score >= m[1] ? 'silver' : score >= m[0] ? 'bronze' : ''; }
/* GAME-GEN:END */
/** โจทย์ของรอบ (ตัวสุ่มจาก seed · ymd = วันที่เริ่มรอบ ใช้เลือกของในซุ้มเทศกาล) */
function gameRnd_(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function gameQs_(seed, n, shop, ymd) { return gameGenCore(gameRnd_(seed), n, GAME_CAT.shopDef(shop, ymd || todayStr_()), shop); }
function gameMinCoins_(x) { let n = 0; for (let i = GAME_NOTE.length - 1; i >= 0; i--) { n += Math.floor(x / GAME_NOTE[i]); x %= GAME_NOTE[i]; } return n; }
/** ตรวจคำตอบ: ans = [{g: {เงิน (สตางค์): จำนวน}, t: มิลลิวินาทีที่นาฬิกาเดิน (ไม่นับช่วงอนิเมชัน)}] เรียงตามโจทย์ · คืน {ok ถูกกี่คน, score, maxCombo, tips, end เวลาจบ} */
function gameScore_(qs, ans, kind, bonus) {
  kind = GAME_RULE[kind] ? kind : 'add'; bonus = bonus || GAME_RULE[kind].bonus;
  let ok = 0, score = 0, streak = 0, maxC = 0, tips = 0, fast = 0, prev = -1, lastT = 0, left = GAME_SEC * 1000;
  const br = { base: 0, tip: 0, speed: 0 };
  for (let i = 0; i < ans.length && i < qs.length; i++) {
    const a = ans[i] || {}, t = Math.floor(Number(a.t) || 0);
    if (!(t >= prev + 250) || t >= left) break;   // เร็วผิดคน / เลยเวลา = ไม่นับจากตรงนี้
    prev = t;
    const dt = t - lastT; lastT = t;
    let sum = 0, cnt = 0;
    Object.keys(a.g || {}).forEach(k => { const v = Number(k), c = Math.floor(Number(a.g[k]) || 0); if (GAME_NOTE.indexOf(v) > -1 && c > 0 && c <= 60) { sum += v * c; cnt += c; } });
    const need = qs[i].y - qs[i].p;
    if (sum === need) {
      ok++; streak++; maxC = Math.max(maxC, streak); left += bonus * 1000 + (streak % 5 === 0 ? GAME_COMBO * 1000 : 0);
      const tip = cnt === gameMinCoins_(need); if (tip) tips++;
      const b = 10 * Math.min(3, 1 + Math.floor((streak - 1) / 5)), sp = gameSpeedPt(dt, kind); if (sp === 5) fast++;
      br.base += b; br.tip += tip ? 5 : 0; br.speed += sp; score += b + (tip ? 5 : 0) + sp;
    } else streak = 0;
  }
  return { ok: ok, score: score, maxCombo: maxC, tips: tips, fast: fast, br: br, end: left };
}
/** 🏆 อันดับสัปดาห์นี้: ฉัน + เพื่อนในแมวกวัก · sc/ok = ดีสุดทุกร้าน · by = ดีสุดแยกร้าน {ร้าน: [คะแนน, ทอนถูก]} (ไม่ส่ง uid ออกไป) */
function gameBoard_(uid) {
  const rows = lnkRows_(), users = hkUsers_(), wk = gameWeek_();
  const list = [{ uid: uid, me: true }].concat(frList_(uid, rows, users).slice(0, 80));
  const shops = GAME_NORMAL.concat('fair').map(k => { const S = GAME_CAT.shopDef(k, todayStr_()); return { k: k, name: S.name }; });
  let lunar = null; try { lunar = pairLunar_(); } catch (e) {}   // วันเทศกาลจันทรคติ (ผู้ดูแลแก้ได้) → ชุดลูกค้าเกมทอนเงิน
  return { week: wk, shops: shops, lunar: lunar, list: list.map(f => {
    const r = rows.find(x => x.kind === 'gacha' && x.a === f.uid), gc = r && r.d && r.d.gc, wb = gc && gc.wb, on = wb && wb.w === wk;
    const by = {}; if (gc && gc.wbs && gc.wbs.w === wk) Object.keys(gc.wbs.s || {}).forEach(k => { by[k] = [+gc.wbs.s[k].sc || 0, +gc.wbs.s[k].ok || 0]; });
    const wp = gc && gc.wbp && gc.wbp.w === wk ? gc.wbp : null;   // 🧩 จับคู่แมว: คะแนนดีสุดสัปดาห์ + จำนวนคู่
    return { name: f.me ? 'ฉัน' : String(f.name || 'เพื่อน').slice(0, 24), me: !!f.me, sc: on ? +wb.sc || 0 : 0, ok: on ? +wb.ok || 0 : 0, by: by, pair: wp ? [+wp.sc || 0, +wp.p || 0] : [0, 0] };
  }).sort((a, b) => (b.sc - a.sc) || (b.ok - a.ok) || (b.me ? 1 : 0) - (a.me ? 1 : 0)) };
}
/** 👥 เพื่อนในหน้ากิจกรรม: ฉายา · สะสมการ์ด (ตามระดับ + ใบเด่นสุด 6 ใบ) · ตู้เกมสัปดาห์นี้ · ไม่ส่ง uid/แต้ม/ตั๋วออกไป */
function gachaFriends_(uid) {
  const rows = lnkRows_(), users = hkUsers_(), wk = gameWeek_(), rank = { m: 5, l: 4, e: 3, r: 2, n: 1 };
  const one = (f, me) => {
    const r = rows.find(x => x.kind === 'gacha' && x.a === f.uid), d = (r && r.d) || {}, c = d.c || {}, gc = d.gc || {};
    const ids = Object.keys(c).filter(k => c[k] > 0), tiers = {};
    ids.forEach(k => { const t = k.slice(-1); tiers[t] = (tiers[t] || 0) + 1; });
    const top = ids.slice().sort((a, b) => (rank[b.slice(-1)] || 0) - (rank[a.slice(-1)] || 0) || a.localeCompare(b)).slice(0, 6);
    const wb = gc.wb && gc.wb.w === wk ? gc.wb : null;
    return { name: me ? 'ฉัน' : String(f.name || 'เพื่อน').slice(0, 24), real: f.real || '', me: !!me, since: f.since || '', title: String(d.ttl || '').slice(0, 30), av: d.av || '', avc: +d.avc || 0, bd: d.bd && (me || d.bds) ? d.bd : '',
      have: ids.length, total: GACHA_POSES * GACHA_TIERS.length, tiers: tiers, top: top, gsc: wb ? +wb.sc || 0 : 0, gok: wb ? +wb.ok || 0 : 0, gbest: (gc.best && +gc.best.chg) || 0, dStreak: ((d.s || {}).dCur) || 0 };
  };
  // 🤝 ส่วนเพิ่ม/รับเพื่อน: ลิงก์ชวนของฉัน · คำขอที่เข้ามา · คนที่เคยอยู่กลุ่มเดียวกัน (ส่งคำขอได้)
  const sent = {}; rows.filter(r => r.kind === 'freq' && r.a === uid).forEach(r => { sent[r.b] = 1; });
  const code = frCode_(uid, rows, false);
  return { me: one({ uid: uid }, true), list: frList_(uid, rows, users).slice(0, 80).map(f => Object.assign(one(f, false), { uid: f.uid })),
    url: frUrl_('f=' + code), reqIn: rows.filter(r => r.kind === 'freq' && r.b === uid).map(r => ({ uid: r.a, name: frName_(r.a, users) })),
    suggest: frSuggest_(uid, rows, users).slice(0, 12).map(x => ({ uid: x.uid, name: x.name, sent: !!sent[x.uid] })) };
}

/* ===================== 🧩 จับคู่แมว (ตัวเกม = PAIR-ENGINE ด้านล่าง ใช้ร่วมกับหน้าเว็บ) ===================== */
const PAIR_NORMAL = ['star', 'poker', 'stamp', 'pixel', 'gallery'];
const PAIR_MEDAL = { b: 'bronze', s: 'silver', g: 'gold' };
const PAIR_FAIR_P = 0.1, PAIR_FEST_P = 0.25;   // นอกเทศกาล 10% = งานวัด · ช่วงเทศกาล 25% = ธีมเทศกาลนั้น (เท่าซุ้มงานวัดเกมทอนเงิน)
// เทศกาลวันที่ตายตัว (MM-DD) · day = วันจริง (รอบแรกของวันได้ธีมพิเศษแน่นอน)
const PAIR_FEST_FIX = { valentine: ['02-10', '02-15', '02-14'], songkran: ['04-10', '04-17', '04-13'], labour: ['04-28', '05-02', '05-01'], pride: ['06-01', '06-30', '06-01'],
  catday: ['08-04', '08-10', '08-08'], halloween: ['10-25', '10-31', '10-31'], xmas: ['12-20', '01-02', '12-25'] };
// เทศกาลจันทรคติ: วันจริงรายปี + ช่วงก่อน/หลัง (วัน) · แก้/เพิ่มปีได้ที่หน้าผู้ดูแล (Script Property PAIR_LUNAR) · ลอยกระทง 2570 ยังไม่ยืนยัน
const PAIR_LUNAR = { 2026: { krathong: '2026-11-24' }, 2027: { cny: '2027-02-06', moon: '2027-09-15', krathong: '2027-11-13' } };
const PAIR_LUNAR_WIN = { cny: [3, 7], moon: [5, 2], krathong: [4, 1] };
function pairLunar_() {
  let o = {}; try { o = JSON.parse(PropertiesService.getScriptProperties().getProperty('PAIR_LUNAR') || '{}'); } catch (e) {}
  const out = JSON.parse(JSON.stringify(PAIR_LUNAR));
  Object.keys(o || {}).forEach(y => { out[y] = Object.assign({}, out[y], o[y]); });
  return out;
}
/** เทศกาลวันนี้: {k, day} หรือ null */
function pairFestNow_(today) {
  today = today || todayStr_();
  const md = today.slice(5);
  for (const k in PAIR_FEST_FIX) {
    const [a, b, d] = PAIR_FEST_FIX[k];
    if (a <= b ? md >= a && md <= b : md >= a || md <= b) return { k: k, day: md === d };
  }
  const L = pairLunar_();
  for (const y of [String(+today.slice(0, 4) - 1), today.slice(0, 4), String(+today.slice(0, 4) + 1)]) {
    const ys = L[y] || {};
    for (const k in ys) {
      const w = PAIR_LUNAR_WIN[k] || [3, 3], d = ys[k], n = daysBetween_(d, today);
      if (n >= -w[0] && n <= w[1]) return { k: k, day: n === 0 };
    }
  }
  return null;
}
/** ธีมรอบนี้: วันเทศกาลจริงรอบแรก = เทศกาลแน่นอน · ช่วงเทศกาล 25% · นอกเทศกาล 10% งานวัด · ที่เหลือหมุนธีมปกติ 5 แบบ (ไม่ซ้ำรอบก่อน) */
function pairTheme_(g, rnd) {
  rnd = rnd || Math.random;
  const today = todayStr_(), f = pairFestNow_(today);
  const fk = f ? (f.k === 'moon' ? 'moon' : f.k) : '';
  if (f && f.day && g.pday !== today) { g.pday = today; return { k: fk, x2: true }; }
  if (rnd() < (f ? PAIR_FEST_P : PAIR_FAIR_P)) return { k: f ? fk : 'fair', x2: true };
  let bag = (Array.isArray(g.pbag) ? g.pbag : []).filter(k => PAIR_NORMAL.indexOf(k) > -1);
  if (!bag.length) { bag = PAIR_NORMAL.slice(); for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } if (bag[0] === g.plast && bag.length > 1) bag.push(bag.shift()); }
  const k = bag.shift(); g.pbag = bag; g.plast = k; return { k: k, x2: false };
}
/** ▶ เริ่มรอบจับคู่ (หักเหรียญแล้ว) */
function pairStart_(r, g, x) {
  const seed = Math.floor(Math.random() * 2147483647), th = pairTheme_(g);
  g.run = { game: 'pair', id: Utilities.getUuid().slice(0, 8), seed: seed, at: Date.now(), x: x, th: th.k, x2: th.x2, ymd: todayStr_() };
  r.d.s = Object.assign({}, r.d.s); r.d.s.pplay = (r.d.s.pplay || 0) + 1;
  lnkSave_(r);
  return { run: { game: 'pair', id: g.run.id, seed: seed, theme: th.k, x2: th.x2, x: x, sec: PAIR.SEC, combo: PAIR.COMBO_MS, hints: PAIR.HINTS, mixes: PAIR.MIXES, medal: PAIR.MEDAL }, album: gachaView_(r) };
}
/** ■ จบรอบจับคู่: เล่นซ้ำบันทึกที่หลังบ้าน · ผิดกติกา/เวลาไม่ตรง = เป็นโมฆะ */
function pairEnd_(uid, r, g, run, body) {
  const log = Array.isArray(body.log) ? body.log.slice(0, 400) : [], real = Date.now() - run.at;
  const res = pairReplay(run.seed, log), lastT = log.reduce((m, e) => Math.max(m, Math.floor(Number((e || {}).t) || 0)), 0);
  const x = Math.max(1, Math.min(3, +run.x || 1)), mul = run.x2 ? 2 : 1;
  if (!res.ok || lastT > real + 1000 || lastT < (res.pairs || 0) * 200 || real > PAIR.SEC * 1000 + 60000) {
    lnkSave_(r);
    return { result: { game: 'pair', void: true, why: res.why || 'time', score: 0, pt: 0, medal: '', x: x, x2: !!run.x2, theme: run.th }, album: gachaView_(r) };
  }
  const medal = PAIR_MEDAL[res.medal] || '', out = Object.assign({}, res, { game: 'pair', theme: run.th, x2: !!run.x2, x: x, medal: medal, pt: medal ? GAME_MEDAL_PT[medal] * x * mul : 0, record: false, ticket: 0 });
  if (out.pt) r.d.pt = (r.d.pt || 0) + out.pt;
  { const w = gameWeekStar_(r, uid, medal); if (w) out.week = w; if (medal && godGive_(r, 1, 'game')) out.gt = 1; }
  g.best = Object.assign({}, g.best); g.wk = Object.assign({}, g.wk);
  if (res.score > (+g.best.pair || 0)) {
    out.record = !!g.best.pair; out.prev = +g.best.pair || 0; g.best.pair = res.score;
    if (medal && out.record && g.wk.pair !== gameWeek_()) { g.wk.pair = gameWeek_(); out.ticket = 1; }
  }
  { const wk = gameWeek_(); if (!g.wbp || g.wbp.w !== wk) g.wbp = { w: wk, sc: 0, p: 0 }; if (res.score > (+g.wbp.sc || 0)) g.wbp = { w: wk, sc: res.score, p: res.pairs }; }   // 🏆 ดีสุดสัปดาห์ (อันดับเพื่อน)
  r.d.s = Object.assign({}, r.d.s); if (res.clear) r.d.s.pclear = (r.d.s.pclear || 0) + 1;
  if (out.ticket) gachaGrant_(uid, 1, 'game', r); else lnkSave_(r);
  return { result: out, album: gachaView_(r) };
}

function gameWeek_() { const d = new Date(); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return Utilities.formatDate(d, TZ, 'yyyy-MM-dd'); }
function gameApi_(uid, op, body) {
  const r = gachaRow_(uid), g = r.d.gc;
  if (op === 'gstart') {   // x = ตัวคูณ 1–3 ใช้เหรียญเท่าตัวคูณ แต้มที่ได้คูณตาม (คะแนน/สถิติไม่คูณ)
    const x = Math.max(1, Math.min(3, Math.floor(Number(body.x) || 1))), have = (+g.c || 0) + (+g.sc || 0);
    if (have < x) throw new Error(have ? 'เหรียญไม่พอเล่น ×' + x + ' (มี ' + have + ' เหรียญ)' : 'เหรียญตู้หมดแล้ว · พรุ่งนี้ได้ฟรี ' + GAME_DAILY + ' เหรียญ (จดเงินครบ 3 รายการหรือจ่ายบิลในกลุ่มได้เพิ่ม)');
    const useC = Math.min(+g.c || 0, x); g.c -= useC; g.sc -= x - useC;
    if (String(body.game || '') === 'pair') return pairStart_(r, g, x);
    const seed = Math.floor(Math.random() * 4294967296), shop = gameShop_(g);
    const ymd = todayStr_();
    g.run = { id: Utilities.getUuid().slice(0, 8), seed: seed, at: Date.now(), x: x, s: shop, ymd: ymd };
    r.d.s = Object.assign({}, r.d.s); r.d.s.gplay = (r.d.s.gplay || 0) + 1;
    lnkSave_(r);
    const S = GAME_CAT.shopDef(shop, ymd);
    return { run: { id: g.run.id, qs: gameQs_(seed, GAME_QS, shop, ymd), sec: GAME_SEC, bonus: gameBonus_(shop), combo: GAME_COMBO, anim: GAME_ANIM, x: x, kind: gameKind(shop, GAME_CAT.POS[shop]), shop: { k: shop, name: S.name, it: S.it, pos: !!S.pos, special: !!S.special, fair: S.fair || '' } }, album: gachaView_(r) };
  }
  // gend
  const run = g.run;
  const doneK = 'gend:' + uid.slice(-16) + ':' + String(body.id || '').slice(0, 12), cc = CacheService.getScriptCache();
  if (!run || run.id !== String(body.id || '')) {   // คำตอบรอบก่อนหายกลางทาง → ส่งซ้ำได้ผลเดิม ไม่บวกแต้มซ้ำ
    const old = body.id && cc.get(doneK); if (old) return { result: JSON.parse(old), album: gachaView_(r) };
    throw new Error('รอบนี้จบไปแล้ว');
  }
  delete g.run;
  const fin = z => { try { cc.put(doneK, JSON.stringify(z.result), 1800); } catch (e) {} return z; };
  if (run.game === 'pair') return fin(pairEnd_(uid, r, g, run, body));
  const ans = Array.isArray(body.ans) ? body.ans.slice(0, GAME_QS) : [];
  const kind = gameKind(run.s, GAME_CAT.POS[run.s]), res = gameScore_(gameQs_(run.seed, GAME_QS, run.s || 'mart', run.ymd), ans, kind, gameBonus_(run.s)), real = Date.now() - run.at;
  // เวลาจริงต้องไม่น้อยกว่าที่อ้าง (ส่งคำตอบล่วงหน้าไม่ได้) และไม่นานเกินเวลาเกม + ช่วงอนิเมชันต่อคน + 25 วิ (หยุดคิดนานๆ แล้วอ้างว่าเร็วไม่ได้)
  const lastT = ans.reduce((x, a) => Math.max(x, Math.floor(Number((a || {}).t) || 0)), 0);
  if (lastT > real + 1000 || lastT < (res.ok || 0) * 500 || real > res.end + ans.length * GAME_ANIM + 60000) { lnkSave_(r); return fin({ result: Object.assign(res, { pt: 0, medal: '', x: +run.x || 1, void: true }), album: gachaView_(r) }); }
  const m = gameMedalOf(res.score, kind), fairX = run.s === 'fair' ? 2 : 1;   // 🎪 เทศกาลคูณแต้ม ไม่คูณคะแนน
  const x = Math.max(1, Math.min(3, +run.x || 1));
  const out = Object.assign(res, { medal: m, kind: kind, fairX: fairX, x: x, pt: m ? GAME_MEDAL_PT[m] * x * fairX : 0, record: false, ticket: 0 });
  if (out.pt) r.d.pt = (r.d.pt || 0) + out.pt;
  { const w = gameWeekStar_(r, uid, m); if (w) out.week = w; if (m && godGive_(r, 1, 'game')) out.gt = 1; }
  g.best = Object.assign({}, g.best); g.bc = Object.assign({}, g.bc); g.wk = Object.assign({}, g.wk);
  if (res.score > (+g.best.chg || 0)) {
    out.record = !!g.best.chg; out.prev = +g.best.chg || 0; g.best.chg = res.score;
    if (m && g.best.chg && out.record && g.wk.chg !== gameWeek_()) { g.wk.chg = gameWeek_(); out.ticket = 1; }
  }
  g.bc.chg = Math.max(+g.bc.chg || 0, res.ok);
  { const wk = gameWeek_(); if (!g.wb || g.wb.w !== wk) g.wb = { w: wk, sc: 0, ok: 0 }; if (res.score > (+g.wb.sc || 0)) g.wb = { w: wk, sc: res.score, ok: res.ok };
    // 🏪 ดีสุดของสัปดาห์แยกร้าน (ร้านยากง่ายต่างกัน เทียบกันในร้านเดียวกันถึงยุติธรรม)
    const sk = String(run.s || 'mart'); if (!g.wbs || g.wbs.w !== wk) g.wbs = { w: wk, s: {} };
    const cur = g.wbs.s[sk] || { sc: 0, ok: 0 }; if (res.score > (+cur.sc || 0)) g.wbs.s[sk] = { sc: res.score, ok: res.ok }; }   // 🏆 คะแนนดีสุดสัปดาห์นี้ (อันดับเพื่อน)
  r.d.s = Object.assign({}, r.d.s); r.d.s.gbest = Math.max(r.d.s.gbest || 0, res.ok);
  if (out.ticket) gachaGrant_(uid, 1, 'game', r); else lnkSave_(r);
  return fin({ result: out, album: gachaView_(r) });
}

/* ───────── ⚡ ตู้เทพและมาร (BACKEND 118 · 28 ธ.ค. 2569 · เจ้าของสั่ง) ─────────
 * แยกจากตู้แมว: ตั๋วพิเศษ (r.d.gd.t) · แต้มกระเป๋าเดียวกัน (r.d.pt) · การ์ด 48 ใบ รหัส 'g' + เลข 2 หลัก + ระดับ
 * 01-21 มารเล็ก 7 ตัว × N R E · 22-45 เทพ 8 องค์ × E L M · 46-47 มารใหญ่ L M · 48 = SECRET ไม่อยู่ในกองสุ่ม ได้เองเมื่อมีเทพครบ 8 องค์ (godSecret_) · ภาพ gc/NN.webp
 * ชื่อ/เรื่องไม่อยู่ในรีโป: หลังบ้านอ่านจาก gods.json ในไดรฟ์เจ้าของ (คลังตัวละคร ช่อง cards) ส่งเฉพาะใบที่คนนั้นมี */
const GOD_P = { n: 45, r: 30, e: 18, l: 6, m: 1 };       // เรต (%)
const GOD_PT = { n: 3, r: 5, e: 12, l: 30, m: 100 };     // แต้มใบซ้ำ · จำลองแล้วคืนเฉลี่ย ~8.5 แต้ม/ครั้ง < ราคาตั๋ว 10 (ห้ามเพิ่มโดยไม่จำลองใหม่)
const GOD_PITY = 10, GOD_GIFT = 10, GOD_COST = 10;       // ครบ 10 ครั้งได้เทพแน่ · เปิดตู้ครั้งแรกแจก 10 ใบ
const GOD_WK = { game: 2, fast: 2 };                     // เพดานต่อสัปดาห์: เหรียญรางวัลในตู้เกม · จ่ายบิลใน 24 ชม.
const GOD_WHY = { gift: 'ของขวัญเปิดตู้', game: 'ได้เหรียญรางวัลในตู้เกม', fast: 'จ่ายบิลภายใน 24 ชั่วโมง', cal: 'ปฏิทินเช็กอิน', shop: 'แลกแต้มในร้าน', bless: 'เทพประทานพร' };
const GOD_CARDS = (() => { const o = []; for (let i = 0; i < 7; i++) 'nre'.split('').forEach((k, j) => o.push({ no: i * 3 + j + 1, k: k, w: 'd' + i })); for (let i = 0; i < 8; i++) 'elm'.split('').forEach((k, j) => o.push({ no: 22 + i * 3 + j, k: k, w: 'g' + i })); o.push({ no: 46, k: 'l', w: 'f' }, { no: 47, k: 'm', w: 'f' }); return o.map(c => Object.assign(c, { id: 'g' + ('0' + c.no).slice(-2) + c.k })); })();
function godD_(r) {
  if (!r.d.gd) r.d.gd = { t: GOD_GIFT, c: {}, n: 0, p: 0, h: [], g: [{ w: 'gift', n: GOD_GIFT, at: stamp_() }], isNew: 1 };
  return r.d.gd;
}
/** ให้ตั๋วพิเศษ (ผู้เรียกเป็นคนเซฟแถว) · key ใน GOD_WK = มีเพดานต่อสัปดาห์ และวันละครั้ง */
function godGive_(r, n, why) {
  const g = godD_(r), cap = GOD_WK[why];
  if (cap) {
    const wk = gameWeek_(), today = todayStr_(); if (!g.w || g.w.k !== wk) g.w = { k: wk };
    if ((g.w[why] || 0) >= cap || (g.dd || {})[why] === today) return 0;
    g.w[why] = (g.w[why] || 0) + 1; g.dd = Object.assign({}, g.dd, { [why]: today });
  }
  g.t = Math.min(999, (g.t || 0) + n); g.g = [{ w: why, n: n, at: stamp_() }].concat(g.g || []).slice(0, 20);
  return n;
}
function godRoll_(g, rnd) {
  rnd = rnd || Math.random;
  const sure = (g.p || 0) + 1 >= GOD_PITY; let L = sure ? GOD_CARDS.filter(c => c.w[0] === 'g') : GOD_CARDS;
  const ks = 'nrelm'.split('').filter(k => L.some(c => c.k === k)), sum = ks.reduce((a, k) => a + GOD_P[k], 0);
  let x = rnd() * sum, tier = ks[0]; for (const k of ks) { tier = k; if (x < GOD_P[k]) break; x -= GOD_P[k]; }
  L = L.filter(c => c.k === tier); const c = L[Math.min(L.length - 1, Math.floor(rnd() * L.length))];
  g.n = (g.n || 0) + 1; g.p = c.w[0] === 'g' ? 0 : (g.p || 0) + 1;
  const isNew = !g.c[c.id]; g.c[c.id] = (g.c[c.id] || 0) + 1;
  return { id: c.id, tier: c.k, isNew: isNew, pity: sure ? 'g' : '' };
}
/** 🤫 การ์ดลับ No.48: มีเทพครบ 8 องค์ = ได้ทันที ครั้งเดียว */
const GOD_SECRET = 'g48m';
function godGods_(c) { const o = {}; Object.keys(c || {}).forEach(id => { const n = +id.slice(1, 3); if (n > 21 && n < 46 && c[id]) o[Math.floor((n - 22) / 3)] = 1; }); return Object.keys(o).length; }
function godSecret_(g) { if (g.c[GOD_SECRET] || godGods_(g.c) < 8) return ''; g.c[GOD_SECRET] = 1; return GOD_SECRET; }
/** ข้อความการ์ด {เลข: [ชื่อ, ชื่อใบ, คำ]} จากไดรฟ์เจ้าของ (แคช 6 ชม.) · ยังไม่นำเข้า = {} */
function godText_() {
  const cc = CacheService.getScriptCache(); try { const s = cc.get('godtx1'); if (s) return JSON.parse(s); } catch (e) {}
  let o = {}; try { if (PropertiesService.getScriptProperties().getProperty('GOD_TX')) o = charRead_('gods.json') || {}; } catch (e) { console.warn('god: ' + e); }
  try { cc.put('godtx1', JSON.stringify(o), 21600); } catch (e) {}
  return o;
}
/** เรียกตอนเจ้าของบันทึกตัวละคร (Admin.gs) · c.cards = ['เลข|ชื่อใบ|คำ', '0||ตอนจบ'] */
function godTextSave_(list) {
  const L = list.filter(c => c && Array.isArray(c.cards) && c.cards.length); if (!L.length) return;
  const o = charRead_('gods.json') || {};
  L.forEach(c => c.cards.forEach(x => { const a = String(x).split('|'), n = Math.floor(Number(a[0])); if (n >= 0 && n <= 48) o[n] = [c.name, a[1] || '', a[2] || '']; }));
  charWrite_('gods.json', o); PropertiesService.getScriptProperties().setProperty('GOD_TX', '1');
  try { CacheService.getScriptCache().remove('godtx1'); } catch (e) {}
}
function godView_(r) {
  const g = r.d.gd || { t: GOD_GIFT, c: {}, isNew: 1 }, T = godText_(), tx = {};
  let sp = 0, spt = 0;
  Object.keys(g.c || {}).forEach(id => { const n = +id.slice(1, 3), k = id.slice(-1), q = g.c[id]; if (T[n]) tx[n] = T[n]; if (q > 1) { sp += q - 1; spt += (q - 1) * GOD_PT[k]; } });
  const gods = godGods_(g.c), wk = gameWeek_(), w = g.w && g.w.k === wk ? g.w : {};
  return { t: g.t || 0, c: g.c || {}, total: GOD_CARDS.length + ((g.c || {})[GOD_SECRET] ? 1 : 0), n: g.n || 0, pity: GOD_PITY - (g.p || 0), gods: gods, tx: tx, end: gods >= 8 && T[0] ? T[0][2] : '', first: g.isNew ? GOD_GIFT : 0, spare: sp, sparePt: spt, ptOf: GOD_PT, cost: GOD_COST,
    rates: 'mlern'.split('').map(k => ({ k: k, p: GOD_P[k] })), hist: (g.h || []).slice(0, 10), got: (g.g || []).slice(0, 6).map(x => ({ why: GOD_WHY[x.w] || x.w, n: x.n, at: x.at })),
    week: { game: [w.game || 0, GOD_WK.game], fast: [w.fast || 0, GOD_WK.fast] } };
}
/** ✨ เทพประทานพร: หลังบ้านสุ่มวันละครั้งตอนเช็กอิน (เครื่องปลอมไม่ได้) · ของรางวัลเฉพาะคนที่จ่ายบิลจริงใน 7 วัน (เกณฑ์เดียวกับดวงดี) */
const GOD_BLESS = { g: 0.03, d: 0.03, f: 0.005 };
const GOD_BLESS_RW = [   // ของขวัญประจำองค์ ไม่ซ้ำกัน (เจ้าของสั่ง 28 ธ.ค. 2569) · ค่าราว 10-20 แต้ม · pity = ย่นการันตีเทพ · inv = ใบการันตีตู้แมว
  { pt: 15 }, { t: 2, pt: 6 }, { pity: 4 }, { t: 4 }, { coin: 3 }, { gt: 1, t: 1 }, { gt: 2 }, { inv: 'g_e' }], GOD_BLESS_FOG = { inv: 'g_l' };
function godBless_(r, rnd) {
  const x = (rnd || Math.random)(), y = (rnd || Math.random)(), B = GOD_BLESS, today = todayStr_();
  const w = x < B.f ? 'f' : x < B.f + B.g ? 'g' : x < B.f + B.g + B.d ? 'd' : ''; if (!w) return null;
  const i = w === 'f' ? 0 : Math.floor(y * (w === 'g' ? 8 : 7)), no = w === 'f' ? 46 : w === 'g' ? 22 + i * 3 : 1 + i * 3;
  const real = r.d.lp && daysBetween_(r.d.lp, today) < 7, rw = w === 'd' || !real ? null : w === 'f' ? GOD_BLESS_FOG : GOD_BLESS_RW[i];
  if (rw) {
    if (rw.gt) godGive_(r, rw.gt, 'bless');
    if (rw.t) { r.d.t = Math.min(999, (r.d.t || 0) + rw.t); r.d.g = [{ w: 'lucky', n: rw.t, at: stamp_() }].concat(r.d.g || []).slice(0, 30); }
    if (rw.pt) r.d.pt = (r.d.pt || 0) + rw.pt;
    if (rw.pity) { const g = godD_(r); g.p = Math.min(GOD_PITY - 1, (g.p || 0) + rw.pity); }
    if (rw.inv) { r.d.inv = Object.assign({}, r.d.inv); r.d.inv[rw.inv] = (r.d.inv[rw.inv] || 0) + 1; }
    if (rw.coin) { const g = r.d.gc = r.d.gc || {}; g.sc = Math.min(999, (+g.sc || 0) + rw.coin); }
  }
  const T = godText_()[no];
  return { w: w, no: no, name: T ? T[0] : '', say: T ? T[2] : '', rw: rw };
}
/** op: gpull {n 1|10} · gswap (แลกใบซ้ำทั้งหมด เหลือใบละ 1) */
function godApi_(uid, r, op, body) {
  const g = godD_(r); delete g.isNew;
  if (op === 'gopen') { lnkSave_(r); return { album: gachaView_(r) }; }
  if (op === 'gpull') {
    const n = +body.n === 10 ? 10 : 1;
    if ((g.t || 0) < n) throw new Error(g.t ? 'ตั๋วพิเศษไม่พอ มี ' + g.t + ' ใบ' : 'ยังไม่มีตั๋วพิเศษ');
    g.t -= n; const res = []; for (let i = 0; i < n; i++) res.push(godRoll_(g));
    const sec = godSecret_(g);
    g.h = res.map(x => x.id).reverse().concat(g.h || []).slice(0, 20);
    lnkSave_(r); return { pulls: res, secret: sec, album: gachaView_(r) };
  }
  let pts = 0, used = 0;
  Object.keys(g.c).forEach(id => { const k = g.c[id] - 1; if (k > 0) { used += k; pts += k * GOD_PT[id.slice(-1)]; g.c[id] = 1; } });
  if (!used) throw new Error('ยังไม่มีการ์ดซ้ำให้แลก');
  r.d.pt = (r.d.pt || 0) + pts; lnkSave_(r);
  return { album: gachaView_(r), swapped: { cards: used, pts: pts } };
}
