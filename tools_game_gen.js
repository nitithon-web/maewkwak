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
  pos: { medal: [110, 270, 420], fast: [4000, 7000], bonus: 1 },    // มินิมาร์ท (มีจอบอกยอด)
  add: { medal: [70, 190, 320], fast: [6000, 10000], bonus: 3 },    // ดูป้ายแล้วบวกเอง (โชห่วย ผัก ชานม ซุ้ม)
  mala: { medal: [55, 140, 220], fast: [8000, 12000], bonus: 3 }    // นับไม้ตามสี
};
const GAME_MEDAL_PT = { bronze: 1, silver: 2, gold: 3 };
function gameKind(k, pos) { return pos ? 'pos' : k === 'mala' ? 'mala' : 'add'; }
function gameSpeedPt(dt, kind) { const f = GAME_RULE[kind].fast; return dt <= f[0] ? 5 : dt <= f[1] ? 2 : 0; }
function gameMedalOf(score, kind) { const m = GAME_RULE[kind].medal; return score >= m[2] ? 'gold' : score >= m[1] ? 'silver' : score >= m[0] ? 'bronze' : ''; }
