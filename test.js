/* 🧪 หน้าทดลอง: ทุกอย่างสุ่มในเครื่อง ไม่เรียกหลังบ้าน ไม่บันทึก (MKCat.debugTier = ไม่ยิง mk:lucky) */
(function () {
  const $ = s => document.querySelector(s);
  // ปุ่มกลุ่มเดียวกันเลือกได้ทีละอัน (มีสถานะ "เลือกอยู่") · ปุ่มแอนิเมชันกดซ้ำได้
  const btn = (t, f, grp) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'tb-b'; b.textContent = t;
    b.onclick = () => { if (grp) { document.querySelectorAll('[data-grp="' + grp + '"]').forEach(x => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', 'true'); } f(); };
    if (grp) { b.dataset.grp = grp; b.setAttribute('aria-pressed', 'false'); } return b; };
  const css = document.createElement('style');
  css.textContent = '.tb-b{font:inherit;font-size:14px;padding:8px 12px;border-radius:999px;border:1px solid var(--line,#ddd);background:var(--card,#fff);color:inherit;cursor:pointer}.tb-b[aria-pressed="true"]{background:var(--ink,#17201b);color:#fff;border-color:transparent}.tb-note{font-size:13px;opacity:.7;margin:6px 2px 0}#tbCat{height:300px;overflow:hidden}#tbAnimOut{min-height:200px}';
  document.head.appendChild(css);
  const note = (id, t) => { let n = document.getElementById(id); if (!n) { n = document.createElement('p'); n.id = id; n.className = 'tb-note'; } n.textContent = t; return n; };
  let scene = 'fish';
  let drawCat = () => { $('#tbCat').innerHTML = MKCat.html(scene, { calm: true }); };
  const LOOTY = { fish: 1, magic: 1, piggy: 1, wave: 1 };
  [['fish', '🎣 ตกปลา'], ['magic', '🎩 มายากล'], ['piggy', '🐷 กระปุก'], ['wave', '🪙 เหรียญตก'], ['calc', '🧮 คิดเลข'], ['detective', '🔍 นักสืบ'], ['rocket', '🚀 จรวด'], ['friends', '👥 เพื่อน'], ['sleep', '😴 หลับ'], ['astro', '👨‍🚀 อวกาศ'], ['newyear', '🎆 ปีใหม่'], ['police', '🚓 ตำรวจ']]
    .forEach(([k, t], i) => { const b = btn(t, () => { scene = k; drawCat(); }, 'scene'); if (!i) b.setAttribute('aria-pressed', 'true'); $('#tbScene').append(b); });
  [['สุ่มตามเรตจริง', ''], ['บังคับ 1% ตำนาน', 'leg'], ['9% หายากมาก', 'epic'], ['15% หายาก', 'rare'], ['25%', 'unc'], ['50% ทั่วไป', 'com']]
    .forEach(([t, k], i) => { const b = btn(t, () => { MKCat.debugTier = k || undefined; drawCat(); }, 'tier'); if (!i) b.setAttribute('aria-pressed', 'true'); $('#tbTier').append(b); });
  $('#tbTier').after(note('tbTierNote', 'ของจะขึ้นตอนแมวจับได้รอบถัดไป (2–4 วินาที) · บังคับระดับใช้ได้กับ ตกปลา มายากล กระปุก เหรียญตก'));
  const drawCat0 = drawCat;
  drawCat = function () { drawCat0(); $('#tbTierNote').textContent = LOOTY[scene] ? 'ของจะขึ้นตอนแมวจับได้รอบถัดไป (2–4 วินาที)' : 'ฉากนี้ไม่มีของสุ่ม เลือก ตกปลา มายากล กระปุก หรือเหรียญตก เพื่อดูของ'; };
  MKCat.debugTier = undefined; drawCat();
  const out = h => { $('#tbAnimOut').innerHTML = h || ''; };
  [['แปลงร่าง', () => MKCat.transform()], ['แมวตำรวจ', () => MKCat.police('ดวงดีหรือโกงกันแน่เนี่ย? (ทดลอง)')], ['โกรธ 3 วัน', () => out(MKCat.mood('mad1', { w: 180 }))], ['โกรธ 5 วัน', () => out(MKCat.mood('mad2', { w: 180 }))],
   ['กระปุก 30%', () => out(MKCat.piggyBank(0.3, { label: 'ทดลอง 30%' }))], ['กระปุกเต็ม', () => out(MKCat.piggyBank(1, { label: 'ทดลอง 100%' }))],
   ...[0, 780, 3250, 12000].map(b => ['กระปุก ฿' + b.toLocaleString('th-TH'), () => out(MKCat.piggyBank(0, { w: 300, leftS: b * 100, fullS: Math.max(300000, b * 100) }))]),
   ['จ่ายออก ฿500', () => out(MKCat.piggyBank(0, { w: 300, leftS: 125000, fullS: 300000, prevS: 175000 }))], ['เติมเข้า ฿300', () => out(MKCat.piggyBank(0, { w: 300, leftS: 155000, fullS: 300000, prevS: 125000 }))],
   ['จ่ายออก: ค่าข้าว ฿500', () => out(MKCat.piggyBank(0, { w: 300, leftS: 125000, fullS: 300000, prevS: 175000, paid: [{ title: 'ค่าข้าวมันไก่', totalS: 50000, cat: 'food' }] }))],
   ['จ่ายออก 3 บิล', () => out(MKCat.piggyBank(0, { w: 300, leftS: 62000, fullS: 300000, prevS: 238000, paid: [{ title: 'แท็กซี่ไปสนามบิน', totalS: 34000, cat: 'ride' }, { title: 'เบียร์คืนแรก', totalS: 42000, cat: 'drink' }, { title: 'ตั๋วหนังรอบดึก', totalS: 60000, cat: 'movie' }, { title: 'ของฝากแม่', totalS: 40000, cat: 'gift' }] }))],
   ['ปิดกอง: ทุบหมู', () => out(MKCat.piggyBank(0, { w: 300, leftS: 174000, fullS: 600000, label: 'ปิดกองแล้ว · คืนรวม ฿1,365', closed: { smash: true, rows: [{ name: 'ต้น', amtS: 49500, holder: true, me: true }, { name: 'แพรวา', amtS: 63000 }, { name: 'เจมส์', amtS: 73500 }, { name: 'โอ๊ต', amtS: -12000 }, { name: 'ใบเตย', amtS: 0 }] } }))], ['เหรียญโปรย', () => MKCat.rain()],
   ['แมวขอบคุณ', () => MKCard.thanks(null, { name: 'ทดลอง', amount: 120, tickets: 99 })]]
    .concat(['แมวสายฟ้า', 'แมวสปีด', 'แมวทันใจ', 'แมวชิล', 'แมวเต่า', 'แมวหอยทาก', 'แมวจำศีล'].map(n => [n, () => out(MKCat.tier(n, { w: 180 }))]))
    .forEach(([t, f]) => $('#tbAnim').append(btn(t, () => { out(''); f(); })));
  $('#tbAnim').after(note('tbAnimNote', 'แปลงร่าง แมวตำรวจ แมวขอบคุณ และเหรียญโปรย ขึ้นเต็มจอ แตะหรือรอให้จบเพื่อปิด'));
  /* กาชาปองจำลอง: เรตและการันตีเดียวกับหลังบ้าน (Gacha.gs) */
  const TI = [['m', 0.5], ['l', 3], ['e', 10], ['r', 26.5], ['n', 60]];
  let force = '', forcePity = false;
  const A = { t: 999, pt: 999, inv: { g_e: 9, g_l: 9, g_m: 9 }, shop: [], c: {}, have: 0, total: 50, n: 0, pity: { e: 10, l: 80 }, spare: 0, spareBy: {}, ptOf: { n: 1, r: 2, e: 4, l: 10, m: 30 },
    rates: [{ k: 'm', name: 'Mythic', p: 0.5 }, { k: 'l', name: 'Legend', p: 3 }, { k: 'e', name: 'Epic', p: 10 }, { k: 'r', name: 'Rare', p: 26.5 }, { k: 'n', name: 'Normal', p: 60 }], hist: [], got: [], daily: true, dStreak: 1, ach: [], titles: [], title: '' };
  let pe = 0, pl = 0;
  const roll = floor => {
    /* pity เหมือนหลังบ้าน: ใบที่มาจากการันตี (ครบรอบ หรือใช้ตั๋วการันตี) = 'e' | 'l' | 'm' */
    let pity = floor || (pl + 1 >= 80 ? 'l' : pe + 1 >= 10 ? 'e' : '');
    if (forcePity && !pity) pity = 'e';
    let pool = TI; if (force) pool = TI.filter(x => x[0] === force); else if (pity === 'm') pool = TI.slice(0, 1); else if (pity === 'l') pool = TI.slice(0, 2); else if (pity === 'e') pool = TI.slice(0, 3);
    if (force && pity && 'nr'.includes(force)) pity = '';
    let x = Math.random() * pool.reduce((s, v) => s + v[1], 0), k = pool[pool.length - 1][0];
    for (const v of pool) { if (x < v[1]) { k = v[0]; break; } x -= v[1]; }
    const id = 'p' + Math.floor(Math.random() * 10) + k, isNew = !A.c[id];
    A.c[id] = (A.c[id] || 0) + 1; A.n++; pe = /[mle]/.test(k) ? 0 : pe + 1; pl = /[ml]/.test(k) ? 0 : pl + 1;
    return { id, pose: +id[1], tier: k, isNew, pity };
  };
  const view = () => { A.have = Object.keys(A.c).length; A.pity = { e: 10 - pe, l: 80 - pl }; A.t = 999; return A; };
  const call = async (op, b) => {
    if (op === 'pull' && forcePity && !b.use && b.n > 1) { const pulls = []; for (let i = 0; i < b.n; i++) { const fp = forcePity; forcePity = i === b.n - 1; pulls.push(roll()); forcePity = fp; } forcePity = false; syncPity(); return { ok: true, pulls, album: view() }; }
    b = b || {};
    if (op === 'pull') { const g = { g_e: 'e', g_l: 'l', g_m: 'm' }[b.use]; const n = g ? 1 : Math.max(1, Math.min(10, b.n || 1)); const pulls = []; for (let i = 0; i < n; i++) pulls.push(roll(g)); if (forcePity) { forcePity = false; syncPity(); } return { ok: true, pulls, album: view() }; }
    if (op === 'lucky') return { ok: true, album: view(), lucky: { suspect: false, reward: 0, msg: 'ทดลอง: ไม่มีรางวัล' } };
    return { ok: true, album: view(), daily: { got: 0 }, swapped: { cards: 0, pts: 0 }, claimed: { t: 0, pt: 0, g: {}, titles: [], n: 0 } };
  };
  [['สุ่มตามเรตจริง', ''], ['บังคับ Mythic', 'm'], ['Legend', 'l'], ['Epic', 'e'], ['Rare', 'r'], ['Normal', 'n']]
    .forEach(([t, k], i) => { const b = btn(t, () => { force = k; }, 'force'); if (!i) b.setAttribute('aria-pressed', 'true'); $('#tbForce').append(b); });
  const pb = btn('🎫 บังคับการันตี (ครั้งถัดไป)', () => { forcePity = !forcePity; syncPity(); });
  const syncPity = () => pb.setAttribute('aria-pressed', forcePity ? 'true' : 'false');
  syncPity(); $('#tbForce').append(pb);
  $('#tbForce').after(note('tbForceNote', 'ใช้ได้กับแท็บกาชา (หมุน ×1 / ×10) · แท็บอื่นในโหมดทดลองไม่มีข้อมูล'));
  MKCard.activity($('#actBox'), { call, name: 'ทดลอง', heading: false, tab: 'gacha', event: false });
  /* 🎪 ป้ายงาน: เลือกวันที่/ธีม แล้ววาดใหม่ (MKEventBg.mount ตัวเดียวทั้งหน้า) */
  if (window.MKEventBg) {
    const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    const ev = MKEventBg.mount($('#evbHost'), { safe: true });
    const now = () => { $('#tbThemeNow').textContent = 'ธีมที่แสดง: ' + MKEventBg.THEMES[ev.key].label + ' (' + ev.key + ')'; };
    const di = $('#tbDate'); di.value = iso(new Date());
    di.onchange = () => { if (!di.value) return; const [y, m, d] = di.value.split('-').map(Number); ev.set({ date: new Date(y, m - 1, d), theme: '' }); now(); };
    $('#tbToday').onclick = () => { di.value = iso(new Date()); ev.set({ date: null, theme: '' }); now(); };
    MKEventBg.KEYS.forEach(k => $('#tbTheme').append(btn(MKEventBg.THEMES[k].label, () => { const d = MKEventBg.sample(k) || new Date(); if (MKEventBg.sample(k)) di.value = iso(d); ev.set({ date: d, theme: k }); now(); scrollTo(0, 0); })));
    now();
  }
})();

/* 🍜 กินไหนดี: ลองฉากสุ่ม (eatfx.js) สุ่มในเครื่อง ไม่แตะกลุ่ม */
(function () {
  const L = document.getElementById('tbEatL'), box = document.getElementById('tbEat'), out = document.getElementById('tbEatR'); if (!L || !window.EatFX) return;
  L.value = 'ชาบูชิ สยาม\nเจ๊ไฝ\nร้านป้าแดงหน้าปากซอยเกษตร\nหมูกระทะ\nส้มตำ/อีสาน\nก๋วยเตี๋ยวเรือ';
  const ico = '<span class="eat-ic" style="--c:#b3261e"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 10h22l-2-5H7zM5 10a2.75 2.75 0 0 0 5.5 0 2.75 2.75 0 0 0 5.5 0 2.75 2.75 0 0 0 5.5 0 2.75 2.75 0 0 0 5.5 0M7 13v13h18V13M13 26v-7h6v7"/></svg></span>';
  const go = async (sty, seed) => {
    const n = [...new Set(L.value.split('\n').map(x => x.trim().slice(0, 40)).filter(Boolean))].slice(0, 12); if (n.length < 2) { out.textContent = 'ใส่อย่างน้อย 2 ชื่อก่อนนะ'; return; }
    const w = Math.floor(Math.random() * n.length); await window.EatFX.play(sty, n.map(x => ({ n: x, e: ico })), w, { title: 'มื้อนี้กินร้านไหนดี', seed: seed || 't' + Math.random() }); out.textContent = 'ครั้งล่าสุดได้: ' + n[w];
  };
  window.EatFX.styles.map(x => [x[0], x[1] + ' ' + x[2]]).concat([['slot', '🃏 ลองแบบออกรอยัล', '!royal'], ['slot', '🃏 ลองแบบไม่ออก', '!no']]).forEach(x => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = x[1]; b.onclick = () => go(x[0], x[2]); box.appendChild(b); });
})();
