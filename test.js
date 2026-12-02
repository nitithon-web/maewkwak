/* 🧪 หน้าทดลอง: ทุกอย่างสุ่มในเครื่อง ไม่เรียกหลังบ้าน ไม่บันทึก (MKCat.debugTier = ไม่ยิง mk:lucky) */
(function () {
  const $ = s => document.querySelector(s), btn = (t, f) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn sm'; b.textContent = t; b.onclick = f; return b; };
  let scene = 'fish';
  const drawCat = () => { $('#tbCat').innerHTML = MKCat.html(scene, { calm: true }); };
  ['fish', 'magic', 'piggy', 'wave', 'calc', 'detective', 'rocket', 'friends', 'sleep', 'astro', 'newyear', 'police'].forEach(k => $('#tbScene').append(btn(k, () => { scene = k; drawCat(); })));
  [['สุ่มจริง', ''], ['1%', 'leg'], ['9%', 'epic'], ['15%', 'rare'], ['25%', 'unc'], ['50%', 'com']].forEach(([t, k]) => $('#tbTier').append(btn(t, () => { MKCat.debugTier = k || undefined; drawCat(); })));
  MKCat.debugTier = undefined; drawCat();
  const out = h => { $('#tbAnimOut').innerHTML = h || ''; };
  [['แปลงร่าง', () => MKCat.transform()], ['แมวตำรวจ', () => MKCat.police('ดวงดีหรือโกงกันแน่เนี่ย? (ทดลอง)')], ['โกรธ 3 วัน', () => out(MKCat.mood('mad1', { w: 180 }))], ['โกรธ 5 วัน', () => out(MKCat.mood('mad2', { w: 180 }))],
   ['กระปุก 30%', () => out(MKCat.piggyBank(0.3, { label: 'ทดลอง 30%' }))], ['กระปุกเต็ม', () => out(MKCat.piggyBank(1, { label: 'ทดลอง 100%' }))], ['เหรียญโปรย', () => MKCat.rain()],
   ['แมวขอบคุณ', () => MKCard.thanks(null, { name: 'ทดลอง', amount: 120, tickets: 99 })]]
    .concat(['แมวสายฟ้า', 'แมวสปีด', 'แมวทันใจ', 'แมวชิล', 'แมวเต่า', 'แมวหอยทาก', 'แมวจำศีล'].map(n => [n, () => out(MKCat.tier(n, { w: 180 }))]))
    .forEach(([t, f]) => $('#tbAnim').append(btn(t, f)));
  /* กาชาปองจำลอง: เรตและการันตีเดียวกับหลังบ้าน (Gacha.gs) */
  const TI = [['m', 0.5], ['l', 3], ['e', 10], ['r', 26.5], ['n', 60]];
  let force = '';
  const A = { t: 999, pt: 999, inv: { g_e: 9, g_l: 9, g_m: 9 }, shop: [], c: {}, have: 0, total: 50, n: 0, pity: { e: 10, l: 80 }, spare: 0, spareBy: {}, ptOf: { n: 1, r: 2, e: 6, l: 20, m: 60 },
    rates: [{ k: 'm', name: 'Mythic', p: 0.5 }, { k: 'l', name: 'Legend', p: 3 }, { k: 'e', name: 'Epic', p: 10 }, { k: 'r', name: 'Rare', p: 26.5 }, { k: 'n', name: 'Normal', p: 60 }], hist: [], got: [], daily: true, dStreak: 1, ach: [], titles: [], title: '' };
  let pe = 0, pl = 0;
  const roll = floor => {
    let pool = TI; if (force) pool = TI.filter(x => x[0] === force); else if (floor === 'm') pool = TI.slice(0, 1); else if (floor === 'l' || pl + 1 >= 80) pool = TI.slice(0, 2); else if (floor === 'e' || pe + 1 >= 10) pool = TI.slice(0, 3);
    let x = Math.random() * pool.reduce((s, v) => s + v[1], 0), k = pool[pool.length - 1][0];
    for (const v of pool) { if (x < v[1]) { k = v[0]; break; } x -= v[1]; }
    const id = 'p' + Math.floor(Math.random() * 10) + k, isNew = !A.c[id];
    A.c[id] = (A.c[id] || 0) + 1; A.n++; pe = /[mle]/.test(k) ? 0 : pe + 1; pl = /[ml]/.test(k) ? 0 : pl + 1;
    return { id, pose: +id[1], tier: k, isNew };
  };
  const view = () => { A.have = Object.keys(A.c).length; A.pity = { e: 10 - pe, l: 80 - pl }; A.t = 999; return A; };
  const call = async (op, b) => {
    b = b || {};
    if (op === 'pull') { const g = { g_e: 'e', g_l: 'l', g_m: 'm' }[b.use]; const n = g ? 1 : Math.max(1, Math.min(10, b.n || 1)); const pulls = []; for (let i = 0; i < n; i++) pulls.push(roll(g)); return { ok: true, pulls, album: view() }; }
    if (op === 'lucky') return { ok: true, album: view(), lucky: { suspect: false, reward: 0, msg: 'ทดลอง: ไม่มีรางวัล' } };
    return { ok: true, album: view(), daily: { got: 0 }, swapped: { cards: 0, pts: 0 }, claimed: { t: 0, pt: 0, g: {}, titles: [], n: 0 } };
  };
  [['สุ่มจริง', ''], ['บังคับ Mythic', 'm'], ['Legend', 'l'], ['Epic', 'e'], ['Rare', 'r'], ['Normal', 'n']].forEach(([t, k]) => $('#tbForce').append(btn(t, () => { force = k; })));
  MKCard.activity($('#actBox'), { call, name: 'ทดลอง', heading: false, tab: 'gacha' });
})();
