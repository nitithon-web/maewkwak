/* แมวกวัก — 🎪 พื้นหลังหน้ากิจกรรมแบบ "หน้าอีเวนต์เกม" (ไฟล์เดียว ใส่ CSS เอง · โหลดต่อจาก mkcat.js · ไม่ใช้รูปภายนอก)
 * ป้ายงานด้านบน (ฉาก SVG: ธงราว โคม ไฟสปอตไลต์ ตู้กาชายักษ์ แมวกวักตัวเดิมจาก MKCat.festCat) + พื้นหลังทั้งหน้าไล่สีต่อจากป้าย
 * ล็อกพื้นของตัวเอง: ไม่สนลาย/สี/รูปพื้นหลังที่ตั้งในแอป · เปลี่ยนธีมเองตามวันที่ (ปฏิทินเดียวกับ MKCat.season)
 * MKEventBg.mount(el, {date, theme, header, safe, compact, dark}) → {set({date, theme}), key, destroy()}
 *   header = <header> ที่จะลอยทับป้าย (แอป) · safe = ป้ายขึ้นไปใต้รอยบาก iPhone · compact = ป้ายเตี้ย (เว็บมีหัวหน้าอยู่แล้ว)
 *   dark = 'auto' (ตามเครื่อง/ตั้งค่าแอป) | false (เว็บ hk.html ไม่มีโหมดมืด)
 * MKEventBg.theme(date) → key ('base' = ปกติ) · MKEventBg.sample(key, year) → Date ตัวอย่างของธีมนั้น · MKEventBg.THEMES
 * เคลื่อนไหวช้า/น้อย · ลดการเคลื่อนไหว = นิ่ง · สลับแอป/เลื่อนป้ายพ้นจอ = หยุดอนิเมชัน · ป้ายถูกลบออกจากหน้า = เก็บกวาดเอง
 */
(() => {
if (window.MKEventBg) return;
const K = '#1c1f1c';
const MC = () => window.MKCat || {};
const RM = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
const r1 = s => { s = (s >>> 0) || 7; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; };   // สุ่มแบบมีเมล็ด = ฉากเดิมทุกครั้ง
const n1 = v => Math.round(v * 10) / 10;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let UID = 0, LIVE = null;

/* ───────── ธีม ─────────
 * sky = ท้องฟ้าในป้าย (บน→ล่าง) · glow = แสงขอบฟ้า · sil = เงาฉากหลัง · flags = สีธงราว · hang = ของห้อยราว
 * back = ฉากหลัง · fx = ของลอยในป้าย · drift = ของลอยช้าๆ ในพื้นหลังทั้งหน้า · mc = ตู้กาชา [ตัว, ฝา]
 * pl/pd = พื้นหลังหน้า (สว่าง/มืด) 3 สี · tg = สีตัวหนังสือชื่องาน · to = ขอบตัวหนังสือ */
const THEMES = {
  base: { label: 'งานวัดกลางคืน', kick: 'งานกาชาปอง', title: 'แมวกวักนำโชค', sky: ['#160f3a', '#3a1e6c', '#8a3480'], glow: '#ff9c5b', sil: ['#2a1a55', '#1d1240'],
    flags: ['#ffc93d', '#ff5d7a', '#4fd1c5', '#9b7bff'], hang: 'thai', lan: ['#ff8a3d', '#ffcf3d', '#ff5d6c'], back: 'fair', fx: 'stars', drift: 'coin', mc: ['#e8443a', '#ffc93d'],
    pl: ['#ece6ff', '#fbe6f3', '#e3edff'], pd: ['#1a1336', '#22133a', '#121a33'], tg: ['#fff7cf', '#ffd447', '#ff9f1c'], to: '#4a1460', moon: 'cres' },
  santa: { label: 'คริสต์มาส', kick: 'งานกาชาปอง', title: 'คริสต์มาส', sky: ['#081a36', '#123a5e', '#2b6f80'], glow: '#bfe9ff', sil: ['#163f4f', '#0d2a3a'],
    flags: ['#d93b3b', '#2e9b5b', '#f4f4f4', '#f2c14e'], hang: 'bulbs', lan: ['#ff5a5a', '#ffd45a', '#5ad17a', '#6ab8ff'], back: 'pines', fx: 'snow', drift: 'snow', mc: ['#d93b3b', '#f4f4f4'],
    pl: ['#e1f0ff', '#e6f7ef', '#f1ebff'], pd: ['#0c1a2e', '#0e2228', '#141a30'], tg: ['#ffffff', '#ffe9a8', '#ffcf5a'], to: '#7a1616' },
  father: { label: 'วันพ่อ', kick: 'งานกาชาปอง', title: 'วันพ่อแห่งชาติ', sky: ['#2b1a04', '#734600', '#d39400'], glow: '#fff1a8', sil: ['#5a3a00', '#3f2800'],
    flags: ['#ffd400', '#ffffff', '#f5b700'], hang: 'thai', lan: ['#ffd400', '#ffe766', '#ffb800'], back: 'fair', fx: 'sparkle', drift: 'star', mc: ['#2f5fb8', '#ffd400'], prop: 'canna',
    pl: ['#fff2a1', '#ffe372', '#fff7c4'], pd: ['#241a06', '#2b2008', '#1d1606'], tg: ['#ffffff', '#fff3a6', '#ffd400'], to: '#5a3200' },
  newyear: { label: 'ปีใหม่', kick: 'งานกาชาปองฉลอง', title: 'ปีใหม่', sky: ['#06061a', '#1a1346', '#3e1d6c'], glow: '#ff7ad1', sil: ['#221a4a', '#141034'],
    flags: ['#ffd447', '#d9dde6', '#ff5cae', '#7a6cff'], hang: 'bulbs', lan: ['#ffd447', '#fff4c2', '#ff8fd1'], back: 'city', fx: 'fireworks', drift: 'confetti', mc: ['#6b4fe0', '#ffd447'],
    pl: ['#ebe7ff', '#fff0d4', '#e6f2ff'], pd: ['#0d0b24', '#1a1238', '#0e1630'], tg: ['#ffffff', '#ffe58a', '#ffb52e'], to: '#2a1060' },
  angpao: { label: 'ตรุษจีน', kick: 'งานกาชาปอง', title: 'ตรุษจีนรับโชค', sky: ['#36060a', '#760f14', '#c32a1f'], glow: '#ffcf5c', sil: ['#5a0c10', '#3e080b'],
    flags: ['#ffcf3d', '#e0261c'], hang: 'chinese', lan: ['#e0261c', '#e0261c', '#ff3d2e'], back: 'roofs', fx: 'coins', drift: 'coin', mc: ['#f2b632', '#e0261c'],
    pl: ['#ffe1d8', '#ffecc4', '#ffd6d0'], pd: ['#2a0b0b', '#2e1708', '#260a10'], tg: ['#fffbe0', '#ffd75a', '#f5a623'], to: '#6a0608' },
  valentine: { label: 'วาเลนไทน์', kick: 'งานกาชาปอง', title: 'วาเลนไทน์', sky: ['#33092a', '#721a52', '#df567d'], glow: '#ffc2d6', sil: ['#5a1442', '#420d31'],
    flags: ['#ff4f7b', '#ffffff', '#ff9ab8', '#c2185b'], hang: 'hearts', lan: ['#ff3b6b', '#ff7aa0'], back: 'fair', fx: 'hearts', drift: 'heart', mc: ['#ff5c8a', '#ffffff'],
    pl: ['#ffe2ee', '#ffeaf3', '#efe4ff'], pd: ['#2a0f22', '#2d1028', '#1f1230'], tg: ['#ffffff', '#ffd6e4', '#ff7aa5'], to: '#6e0d3a', moon: 'cres' },
  water: { label: 'สงกรานต์', kick: 'งานกาชาปอง', title: 'สงกรานต์', sky: ['#0a5aa0', '#2393d2', '#86d6f4'], glow: '#ffffff', sil: ['#1f6fa8', '#17588a'],
    flags: ['#ff6fa3', '#ffb02e', '#2ec4b6', '#ffe14d'], hang: 'none', lan: [], back: 'temple', fx: 'drops', drift: 'bubble', mc: ['#13a1c6', '#ffe14d'], prop: 'waves', day: 1,
    pl: ['#dbf3ff', '#e0faf4', '#e6edff'], pd: ['#0a1f2e', '#0b2a2a', '#0e1a33'], tg: ['#ffffff', '#e8fbff', '#9fe6ff'], to: '#08457a' },
  mother: { label: 'วันแม่', kick: 'งานกาชาปอง', title: 'วันแม่แห่งชาติ', sky: ['#0b2146', '#22508a', '#6fa8de'], glow: '#e8f4ff', sil: ['#1d4677', '#163762'],
    flags: ['#a8d4ff', '#ffffff', '#6fb1f2'], hang: 'jasmine', lan: ['#ffffff'], back: 'fair', fx: 'petals', drift: 'petal', mc: ['#4a90d9', '#ffffff'], moon: 'cres',
    pl: ['#dbeaff', '#eef6ff', '#e0ecfe'], pd: ['#0c1a2e', '#10203a', '#0b1628'], tg: ['#ffffff', '#eaf4ff', '#b9dcff'], to: '#123a6e' },
  kinje: { label: 'กินเจ', kick: 'งานกาชาปอง', title: 'เทศกาลกินเจ', sky: ['#360906', '#84190c', '#d8480f'], glow: '#ffe14d', sil: ['#5c1208', '#430c05'],
    flags: ['#ffd60a'], flagTxt: 'เจ', hang: 'thai', lan: ['#ffd60a', '#ff3b1f'], back: 'roofs', fx: 'sparkle', drift: 'star', mc: ['#ffd60a', '#e0261c'],
    pl: ['#fff1a0', '#ffe782', '#fff5bd'], pd: ['#2a1505', '#2e0f08', '#231a06'], tg: ['#ffffff', '#fff27a', '#ffd60a'], to: '#7a0c05' },
  halloween: { label: 'ฮาโลวีน', kick: 'งานกาชาปอง', title: 'ฮาโลวีน', sky: ['#110a24', '#2b1450', '#5c2a70'], glow: '#ff8a1f', sil: ['#1c0f33', '#130a24'],
    flags: ['#ff7a1a', '#7b3fbf', '#1c1f1c', '#a4e04a'], hang: 'pumpkin', lan: ['#ff7a1a'], back: 'haunted', fx: 'bats', drift: 'star', mc: ['#ff7a1a', '#7b3fbf'], prop: 'pumpkins', moon: 'full',
    pl: ['#efe6ff', '#ffecd9', '#eae4f6'], pd: ['#150d24', '#1f1230', '#20140c'], tg: ['#fff6d6', '#ffb347', '#ff6a00'], to: '#2a0b45' },
  loy: { label: 'ลอยกระทง', kick: 'งานกาชาปอง', title: 'ลอยกระทง', sky: ['#05102b', '#0e2858', '#1f4f86'], glow: '#ffe9a8', sil: ['#0c2244', '#081833'],
    flags: ['#ffd36b', '#ff8a5b', '#7fd1ff'], hang: 'bulbs', lan: ['#ffd36b', '#ffe9a8'], back: 'river', fx: 'khom', drift: 'khom', mc: ['#2a8cc9', '#ffd36b'], prop: 'krathong', moon: 'full',
    pl: ['#e0eaff', '#e4f5ff', '#ede6ff'], pd: ['#0a1430', '#0b1d33', '#121433'], tg: ['#ffffff', '#fff1c4', '#ffd36b'], to: '#0b2456' },
  payday: { label: 'เงินเดือนออก', kick: 'งานกาชาปอง', title: 'วันเงินเดือนออก', sky: ['#05261a', '#0e5638', '#2c9a60'], glow: '#ffe27a', sil: ['#0d4a30', '#093823'],
    flags: ['#ffd447', '#3fcf7a', '#ffffff'], hang: 'thai', lan: ['#ffd447', '#ffb52e'], back: 'city', fx: 'cash', drift: 'coin', mc: ['#ffc62e', '#2e9b5b'], prop: 'coins',
    pl: ['#e0f6e7', '#fff3cc', '#ddf1ff'], pd: ['#0b2016', '#1c1d0c', '#0b1a20'], tg: ['#ffffff', '#fff0a0', '#ffc62e'], to: '#064020' },
  bday: { label: 'วันเกิด', kick: 'งานกาชาปอง', title: 'สุขสันต์วันเกิด', sky: ['#28125a', '#6a2a9e', '#ff7eb6'], glow: '#ffe0f0', sil: ['#4a1d7a', '#361460'],
    flags: ['#ff6f91', '#ffd447', '#4fd1c5', '#7fb2ff', '#b57edc'], hang: 'none', lan: [], back: 'fair', fx: 'confetti', drift: 'confetti', mc: ['#ff6f91', '#7fd1ff'], prop: 'balloons',
    pl: ['#ffe4f0', '#e6f1ff', '#fff2d2'], pd: ['#241034', '#10203a', '#2a1a10'], tg: ['#ffffff', '#ffe0f0', '#ff9ac6'], to: '#4a0f5e' }
};
const KEYS = Object.keys(THEMES);
const themeOf = d => { const k = MC().season ? MC().season(d || new Date()) : ''; return THEMES[k] ? k : 'base'; };
const addD = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const MON = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
function sample(k, y) {   // วันแรกของปีนั้นที่ได้ธีมนี้ (ไว้ดูตัวอย่างในหน้าทดลอง)
  y = y || new Date().getFullYear();
  for (let d = new Date(y, 0, 1), i = 0; i < 380; i++, d = addD(d, 1)) if (themeOf(d) === k) return d;
  return null;
}
function when(d, k) {   // ข้อความนับถอยหลัง
  if (k !== 'base') {
    let n = 0; while (n < 40 && themeOf(addD(d, n + 1)) === k) n++;
    const end = addD(d, n);
    return n === 0 ? 'วันสุดท้ายแล้ว!' : 'ถึง ' + end.getDate() + ' ' + MON[end.getMonth()] + ' · อีก ' + (n + 1) + ' วัน';
  }
  for (let i = 1; i <= 60; i++) { const t = themeOf(addD(d, i)); if (t !== 'base') return 'ถัดไป · ' + THEMES[t].label + ' อีก ' + i + ' วัน'; }
  return 'สะสมการ์ดแมวได้ทุกวัน';
}
const titleOf = (k, d) => k === 'newyear' ? 'ปีใหม่ ' + ((d.getMonth() === 11 ? d.getFullYear() + 1 : d.getFullYear()) + 543) : THEMES[k].title;

/* ───────── ชิ้นส่วนฉาก (พิกัดเป็นพิกเซลจริงของป้าย) ───────── */
const star4 = (x, y, r, c) => `<path d="M${n1(x)} ${n1(y - r)}Q${n1(x + r * .18)} ${n1(y - r * .18)} ${n1(x + r)} ${n1(y)}Q${n1(x + r * .18)} ${n1(y + r * .18)} ${n1(x)} ${n1(y + r)}Q${n1(x - r * .18)} ${n1(y + r * .18)} ${n1(x - r)} ${n1(y)}Q${n1(x - r * .18)} ${n1(y - r * .18)} ${n1(x)} ${n1(y - r)}Z" fill="${c}"/>`;
const heart = (s, c, st) => `<path d="M0 ${n1(s * .35)}C${n1(-s * .9)} ${n1(-s * .2)} ${n1(-s * .45)} ${n1(-s * .85)} 0 ${n1(-s * .4)}C${n1(s * .45)} ${n1(-s * .85)} ${n1(s * .9)} ${n1(-s * .2)} 0 ${n1(s * .35)}Z" fill="${c}"${st ? ` stroke="${st}" stroke-width="1.6"` : ''}/>`;
const coinS = r => `<ellipse rx="${r}" ry="${r}" fill="#f7c948" stroke="#8a5a00" stroke-width="${n1(r * .16)}"/><ellipse rx="${n1(r * .58)}" ry="${n1(r * .58)}" fill="none" stroke="#c98d12" stroke-width="${n1(r * .12)}"/><path d="M${n1(-r * .35)} ${n1(-r * .45)}q${n1(r * .2)} ${n1(-r * .2)} ${n1(r * .5)} ${n1(-r * .1)}" stroke="#fff6c8" stroke-width="${n1(r * .14)}" fill="none" stroke-linecap="round"/>`;
const flower = (r, c, mid) => `${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="${n1(-r * .55)}" rx="${n1(r * .42)}" ry="${n1(r * .6)}" fill="${c}" transform="rotate(${a})"/>`).join('')}<circle r="${n1(r * .3)}" fill="${mid}"/>`;

function moon(t, x, y, r, id) {
  if (t === 'full') return `<circle cx="${x}" cy="${y}" r="${r * 1.9}" fill="url(#${id}gl)" opacity=".55"/><circle cx="${x}" cy="${y}" r="${r}" fill="#fff3c9"/><circle cx="${n1(x - r * .3)}" cy="${n1(y - r * .15)}" r="${n1(r * .18)}" fill="#f1dfa6"/><circle cx="${n1(x + r * .28)}" cy="${n1(y + r * .3)}" r="${n1(r * .12)}" fill="#f1dfa6"/>`;
  return `<mask id="${id}mn"><circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${n1(x + r * .45)}" cy="${n1(y - r * .25)}" r="${n1(r * .88)}" fill="#000"/></mask><circle cx="${x}" cy="${y}" r="${r * 1.7}" fill="url(#${id}gl)" opacity=".3"/><circle cx="${x}" cy="${y}" r="${r}" fill="#fff1c2" mask="url(#${id}mn)"/>`;
}

/* ฉากหลัง (เงาที่ขอบฟ้า) */
function back(th, g, rnd) {
  const { W, Yf, X0, S, T } = g, [c1, c2] = th.sil;
  let s = '';
  // แนวไกล: เนินเตี้ยๆ ทั้งความกว้าง
  let d = `M0 ${Yf}`; for (let x = 0; x <= W + 40; x += 40) d += ` Q${x + 20} ${n1(Yf - 26 - rnd() * 18)} ${x + 40} ${n1(Yf - 14 - rnd() * 10)}`;
  s += `<path d="${d} V${Yf + 4} H0Z" fill="${c1}" opacity=".85"/>`;
  const hz = Math.min(g.H - T - 60, 170);   // ความสูงของฉากหลังที่ใช้ได้
  if (th.back === 'fair' || th.back === 'temple') {
    // 🎡 ชิงช้าสวรรค์ (หมุนช้ามาก) · ซุ้มร้าน · ยอดเจดีย์
    const R = Math.max(38, Math.min(hz * .42, 74)), cx = X0 + S * .58, cy = Yf - R - 12;
    if (th.back === 'fair') {
      s += `<path d="M${n1(cx - R * .55)} ${Yf} L${cx} ${cy} L${n1(cx + R * .55)} ${Yf}" stroke="${c2}" stroke-width="4" fill="none"/>`;
      s += `<g class="evb-wh"><circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${c2}" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="${n1(R * .62)}" fill="none" stroke="${c2}" stroke-width="1.6"/>`;
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R; s += `<path d="M${cx} ${cy}L${n1(x)} ${n1(y)}" stroke="${c2}" stroke-width="1.4"/><circle cx="${n1(x)}" cy="${n1(y)}" r="2.2" fill="${i % 2 ? th.flags[0] : th.flags[1 % th.flags.length]}" opacity=".9"/>`; }
      s += `</g>`;
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + .26, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R; s += `<rect x="${n1(x - 4)}" y="${n1(y + 1)}" width="8" height="7" rx="2" fill="${c2}"/>`; }
    }
    // ซุ้มร้านเต็นท์ยอดแหลม
    for (let x = -20; x < W + 20;) {
      const w = 46 + rnd() * 30, h = 22 + rnd() * 12, top = Yf - h;
      if (!(th.back === 'fair' && Math.abs(x + w / 2 - cx) < R * .5)) {
        s += `<path d="M${n1(x)} ${Yf}V${n1(top + 8)}L${n1(x + w / 2)} ${n1(top - 10)}L${n1(x + w)} ${n1(top + 8)}V${Yf}Z" fill="${c2}"/>`;
        s += `<path d="M${n1(x + 4)} ${n1(top + 10)}H${n1(x + w - 4)}" stroke="${th.flags[(x | 0) % th.flags.length < 0 ? 0 : Math.abs(x | 0) % th.flags.length]}" stroke-width="2" stroke-dasharray="1 5" stroke-linecap="round" opacity=".9"/>`;
      }
      x += w + 6 + rnd() * 26;
    }
    // ยอดเจดีย์/ช่อฟ้า
    const px = X0 + S * (th.back === 'temple' ? .52 : .3), ph = Math.min(hz * .55, 90);
    s += `<path d="M${n1(px - 34)} ${Yf}L${n1(px - 26)} ${n1(Yf - ph * .3)}L${n1(px - 14)} ${n1(Yf - ph * .36)}L${n1(px - 8)} ${n1(Yf - ph * .62)}L${n1(px - 3)} ${n1(Yf - ph * .66)}L${px} ${n1(Yf - ph)}L${n1(px + 3)} ${n1(Yf - ph * .66)}L${n1(px + 8)} ${n1(Yf - ph * .62)}L${n1(px + 14)} ${n1(Yf - ph * .36)}L${n1(px + 26)} ${n1(Yf - ph * .3)}L${n1(px + 34)} ${Yf}Z" fill="${c2}"/>`;
    if (th.back === 'temple') {   // หลังคาโบสถ์ + ต้นมะพร้าว
      [[X0 + S * .2, 1], [X0 + S * .86, -1]].forEach(([x, f]) => {
        s += `<path d="M${n1(x - 50)} ${Yf}L${n1(x - 40)} ${Yf - 22}L${n1(x - 20)} ${Yf - 34}L${x} ${Yf - 52}L${n1(x + 20)} ${Yf - 34}L${n1(x + 40)} ${Yf - 22}L${n1(x + 50)} ${Yf}Z" fill="${c2}"/><path d="M${x} ${Yf - 52}l${f * 6} -10" stroke="${c2}" stroke-width="3" stroke-linecap="round"/>`;
      });
      const tx = X0 + S * .05;
      s += `<path d="M${tx} ${Yf}Q${tx + 6} ${Yf - 50} ${tx + 2} ${Yf - 96}" stroke="${c2}" stroke-width="5" fill="none"/>` + [-150, -110, -60, -20, 20].map(a => `<path d="M${tx + 2} ${Yf - 96}q${n1(Math.cos(a * Math.PI / 180) * 20)} ${n1(Math.sin(a * Math.PI / 180) * 20 - 6)} ${n1(Math.cos(a * Math.PI / 180) * 38)} ${n1(Math.sin(a * Math.PI / 180) * 30 + 8)}" stroke="${c2}" stroke-width="5" fill="none" stroke-linecap="round"/>`).join('');
    }
  } else if (th.back === 'pines') {
    for (let x = -10; x < W + 20;) {
      const h = 34 + rnd() * 44, w = h * .6;
      s += `<path d="M${n1(x)} ${Yf}L${n1(x + w / 2)} ${n1(Yf - h)}L${n1(x + w)} ${Yf}Z" fill="${c2}"/><path d="M${n1(x + w * .32)} ${n1(Yf - h * .64)}L${n1(x + w / 2)} ${n1(Yf - h)}L${n1(x + w * .68)} ${n1(Yf - h * .64)}Q${n1(x + w / 2)} ${n1(Yf - h * .58)} ${n1(x + w * .32)} ${n1(Yf - h * .64)}Z" fill="#e8f6ff" opacity=".8"/>`;
      x += w * .55 + rnd() * 18;
    }
    // ต้นคริสต์มาสใหญ่ + ดาว + ไฟ
    const tx = X0 + S * .52, th2 = Math.min(hz * .9, 130), tw = th2 * .62;
    s += `<rect x="${n1(tx - 6)}" y="${Yf - 12}" width="12" height="12" fill="#5a3a1a"/>`;
    [0, 1, 2].forEach(i => { const yb = Yf - 8 - i * th2 * .28, w = tw * (1 - i * .24), h = th2 * .44; s += `<path d="M${n1(tx - w / 2)} ${n1(yb)}Q${tx} ${n1(yb + 8)} ${n1(tx + w / 2)} ${n1(yb)}L${tx} ${n1(yb - h)}Z" fill="#1f6b4a" stroke="#0f3d2a" stroke-width="2"/>`; });
    for (let i = 0; i < 14; i++) { const t = rnd(), yy = Yf - 14 - t * th2 * .8, ww = tw * (1 - t * .8) * .42; s += `<circle class="evb-tw evb-tw${i % 3}" cx="${n1(tx + (rnd() * 2 - 1) * ww)}" cy="${n1(yy)}" r="2.6" fill="${th.lan[i % th.lan.length]}"/>`; }
    s += `<g class="evb-tw evb-tw0">${star4(tx, Yf - 8 - th2 * .56 - th2 * .44 + 4, 10, '#ffe066')}</g>`;
  } else if (th.back === 'city') {
    for (let x = -6; x < W + 10;) {
      const w = 22 + rnd() * 30, h = 30 + rnd() * Math.min(hz * .6, 90);
      s += `<rect x="${n1(x)}" y="${n1(Yf - h)}" width="${n1(w)}" height="${n1(h)}" fill="${rnd() < .5 ? c2 : c1}"/>`;
      for (let wy = Yf - h + 6; wy < Yf - 8; wy += 9) for (let wx = x + 4; wx < x + w - 5; wx += 7) if (rnd() < .28) s += `<rect x="${n1(wx)}" y="${n1(wy)}" width="3" height="4" fill="#ffe9a0" opacity="${n1(.35 + rnd() * .5)}"/>`;
      x += w + 2 + rnd() * 6;
    }
  } else if (th.back === 'roofs') {
    // หลังคาโค้งแบบศาลเจ้า + เมฆมงคล
    for (let x = -30; x < W + 30;) {
      const w = 70 + rnd() * 50, h = 26 + rnd() * 30, y = Yf - h;
      s += `<rect x="${n1(x + 10)}" y="${n1(y)}" width="${n1(w - 20)}" height="${n1(h)}" fill="${c2}"/><path d="M${n1(x - 6)} ${n1(y + 2)}Q${n1(x + 8)} ${n1(y - 2)} ${n1(x + 14)} ${n1(y - 12)}H${n1(x + w - 14)}Q${n1(x + w - 8)} ${n1(y - 2)} ${n1(x + w + 6)} ${n1(y + 2)}Q${n1(x + w / 2)} ${n1(y - 4)} ${n1(x - 6)} ${n1(y + 2)}Z" fill="${c2}"/>`;
      x += w + 10 + rnd() * 30;
    }
    [[X0 + S * .12, T + 120, 1], [X0 + S * .62, T + 96, .8]].forEach(([x, y, k]) => { s += `<g opacity=".55" transform="translate(${n1(x)} ${n1(y)}) scale(${k})"><path d="M0 0q6 -14 20 -10q8 -12 22 -4q14 -6 20 6q12 2 10 12h-74q-6 -2 2 -4z" fill="none" stroke="#ffcf5c" stroke-width="2.4"/><path d="M20 -2q4 -6 10 -2M44 -2q4 -6 10 -2" stroke="#ffcf5c" stroke-width="2" fill="none"/></g>`; });
  } else if (th.back === 'haunted') {
    s += `<path d="M0 ${Yf}Q${n1(W * .2)} ${Yf - 52} ${n1(W * .42)} ${Yf - 18}T${W} ${Yf - 30}V${Yf}Z" fill="${c2}"/>`;
    [[X0 + S * .16, 1], [X0 + S * .55, -1]].forEach(([x, f]) => { s += `<path d="M${n1(x)} ${Yf - 20}V${Yf - 74}M${n1(x)} ${Yf - 52}l${f * 18} -16l${f * 8} 2M${n1(x)} ${Yf - 62}l${-f * 14} -12M${n1(x)} ${Yf - 74}l${f * 6} -12" stroke="${c2}" stroke-width="5" fill="none" stroke-linecap="round"/>`; });
    for (let i = 0; i < 4; i++) { const x = X0 + S * (.25 + i * .1); s += `<path d="M${n1(x)} ${Yf}v-14a7 7 0 0 1 14 0v14z" fill="${c1}"/>`; }
  } else if (th.back === 'river') {
    for (let x = -10; x < W + 10;) { const h = 16 + rnd() * 26, w = 18 + rnd() * 20; s += `<path d="M${n1(x)} ${Yf - 22}q${n1(w / 2)} ${n1(-h * 2)} ${n1(w)} 0z" fill="${c2}"/>`; x += w * .7; }
    s += `<rect x="0" y="${Yf - 24}" width="${W}" height="${g.H - Yf + 24}" fill="url(#${g.id}rv)"/>`;
    for (let i = 0; i < 7; i++) { const w = 20 + rnd() * 60, y = Yf - 18 + i * 7; s += `<rect class="evb-tw evb-tw${i % 3}" x="${n1(g.mx0 - w / 2 + (rnd() * 2 - 1) * 14)}" y="${n1(y)}" width="${n1(w)}" height="1.8" rx="1" fill="#fff3c9" opacity=".7"/>`; }
  }
  return s;
}

/* ธงราว + ของห้อย */
function garland(th, g, rnd) {
  const { W, G } = g;
  const P = W < 420 ? 112 : 136, n = Math.max(2, Math.ceil((W + 40) / P)), step = (W + 40) / n, sag = 20;
  let s = '', fi = 0;
  const hangs = [];
  for (let i = 0; i < n; i++) {
    const x0 = -20 + i * step, x1 = x0 + step, mx = (x0 + x1) / 2, cy = G + sag * 2;
    s += `<path d="M${n1(x0)} ${G}Q${n1(mx)} ${n1(cy)} ${n1(x1)} ${G}" stroke="rgba(20,10,30,.55)" stroke-width="1.4" fill="none"/>`;
    const m = th.hang === 'bulbs' ? 9 : 7;
    for (let j = 1; j < m; j++) {
      const t = j / m, x = (1 - t) * (1 - t) * x0 + 2 * t * (1 - t) * mx + t * t * x1, y = (1 - t) * (1 - t) * G + 2 * t * (1 - t) * cy + t * t * G;
      if (th.hang === 'bulbs') { const c = th.lan[fi++ % th.lan.length]; s += `<g class="evb-tw evb-tw${fi % 3}"><circle cx="${n1(x)}" cy="${n1(y + 6)}" r="7" fill="${c}" opacity=".28"/><ellipse cx="${n1(x)}" cy="${n1(y + 6)}" rx="3" ry="4.2" fill="${c}"/></g><rect x="${n1(x - 1.6)}" y="${n1(y)}" width="3.2" height="3" fill="#2a2a33"/>`; continue; }
      const c = th.flags[fi++ % th.flags.length], fw = 15, fh = 19;
      s += `<path d="M${n1(x - fw / 2)} ${n1(y)}L${n1(x + fw / 2)} ${n1(y)}L${n1(x)} ${n1(y + fh)}Z" fill="${c}" stroke="rgba(0,0,0,.18)" stroke-width="1"/>`;
      if (th.flagTxt) s += `<text x="${n1(x)}" y="${n1(y + 10)}" text-anchor="middle" font-family="Anuphan,sans-serif" font-weight="700" font-size="8.5" fill="#d0160c">${th.flagTxt}</text>`;
    }
    if (i > 0) hangs.push(x0);
  }
  if (th.hang !== 'none' && th.hang !== 'bulbs') hangs.forEach((x, i) => {
    const L = 12 + (i % 2) * 10, y = G + L, c = th.lan[i % th.lan.length];
    let o = '';
    if (th.hang === 'thai') o = `<circle cx="0" cy="${12}" r="17" fill="${c}" opacity=".22"/><ellipse cx="0" cy="12" rx="10" ry="12" fill="${c}" stroke="${K}" stroke-width="1.6"/><path d="M-5 1.5Q-9 12 -5 22.5M5 1.5Q9 12 5 22.5M0 0V24" stroke="rgba(0,0,0,.28)" stroke-width="1.2" fill="none"/><rect x="-5" y="-2" width="10" height="4" rx="1" fill="${K}"/><rect x="-4" y="23" width="8" height="3" rx="1" fill="${K}"/><path d="M0 26v7" stroke="${c}" stroke-width="2"/>`;
    else if (th.hang === 'chinese') o = `<circle cx="0" cy="12" r="18" fill="#ffcf5c" opacity=".2"/><rect x="-6" y="-1" width="12" height="4" rx="1" fill="#f2b632" stroke="${K}" stroke-width="1.2"/><ellipse cx="0" cy="12" rx="14" ry="11" fill="${c}" stroke="${K}" stroke-width="1.6"/><path d="M-7 2.5Q-10 12 -7 21.5M7 2.5Q10 12 7 21.5M0 1V23" stroke="#a3120c" stroke-width="1.3" fill="none"/><rect x="-6" y="21" width="12" height="4" rx="1" fill="#f2b632" stroke="${K}" stroke-width="1.2"/><path d="M0 25v10M-2 33h4" stroke="#f2b632" stroke-width="2"/>`;
    else if (th.hang === 'jasmine') o = `${[0, 6, 12, 18, 24, 30].map(yy => `<circle cx="0" cy="${yy}" r="3.4" fill="#fff" stroke="#cfd8e6" stroke-width=".8"/>`).join('')}<circle cx="0" cy="36" r="4" fill="#e0465c"/><path d="M-3 40h6l-3 8z" fill="#3fa65a"/>`;
    else if (th.hang === 'hearts') o = `<circle cx="0" cy="12" r="15" fill="${c}" opacity=".22"/><g transform="translate(0 12)">${heart(15, c, K)}</g>`;
    else if (th.hang === 'pumpkin') o = `<circle cx="0" cy="12" r="17" fill="#ff8a1f" opacity=".25"/><ellipse cx="0" cy="13" rx="12" ry="10" fill="#ff7a1a" stroke="${K}" stroke-width="1.6"/><path d="M-4 4Q-7 13 -4 22M4 4Q7 13 4 22" stroke="#c4560f" stroke-width="1.2" fill="none"/><path d="M-6 10l3 -3 3 3zM1 10l3 -3 3 3zM-6 15q6 5 12 0l-3 1-3-1-3 1z" fill="#ffe14d"/><rect x="-1.5" y="0" width="3" height="4" fill="#3a6b2a"/>`;
    s += `<path d="M${n1(x)} ${G}v${L}" stroke="rgba(20,10,30,.55)" stroke-width="1.2"/><g transform="translate(${n1(x)} ${n1(y)})"><g class="evb-sw" style="animation-delay:${n1(-rnd() * 4)}s">${o}</g></g>`;
  });
  return s;
}

/* ตู้กาชายักษ์ (หน่วย 100×150) */
function machine(th, g, rnd) {
  const [body, cap] = th.mc, k = g.mw / 100;
  const caps = [];
  const cc = ['#ff5d7a', '#4aa3ff', '#ffc93d', '#3fcf7a', '#b57edc', '#ff8a3d', '#4fd1c5'];
  [[30, 66], [50, 70], [70, 66], [22, 52], [40, 56], [60, 56], [78, 52], [32, 40], [52, 42], [70, 38], [44, 28], [60, 26]].forEach(([x, y], i) => {
    const c = cc[(i * 3) % cc.length], a = (rnd() * 360) | 0;
    caps.push(`<g transform="translate(${x} ${y}) rotate(${a})"><circle r="9" fill="#fff"/><path d="M-9 0A9 9 0 0 1 9 0Z" fill="${c}"/><circle r="9" fill="none" stroke="${K}" stroke-width="1.6"/><path d="M-9 0H9" stroke="${K}" stroke-width="1.2"/></g>`);
  });
  const bulbs = [14, 26, 38, 50, 62, 74, 86].map((x, i) => `<circle class="evb-bl evb-bl${i % 2}" cx="${x}" cy="6" r="2.6" fill="#fff4b8"/>`).join('');
  return `<g transform="translate(${n1(g.mx)} ${n1(g.my)}) scale(${n1(k * 1000) / 1000})">
    <ellipse cx="50" cy="60" rx="64" ry="70" fill="url(#${g.id}gl)" opacity=".55"/>
    <rect x="12" y="0" width="76" height="12" rx="6" fill="${cap}" stroke="${K}" stroke-width="3"/>${bulbs}
    <clipPath id="${g.id}dm"><circle cx="50" cy="50" r="38"/></clipPath>
    <circle cx="50" cy="50" r="40" fill="rgba(255,255,255,.2)" stroke="${K}" stroke-width="3"/>
    <g clip-path="url(#${g.id}dm)">${caps.join('')}</g>
    <path d="M24 30A34 34 0 0 1 52 16" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".75"/><circle cx="66" cy="22" r="3" fill="#fff" opacity=".7"/>
    <rect x="6" y="84" width="88" height="60" rx="9" fill="${body}" stroke="${K}" stroke-width="3"/>
    <path d="M12 90h76" stroke="rgba(255,255,255,.35)" stroke-width="3" stroke-linecap="round"/>
    <rect x="40" y="93" width="48" height="15" rx="7.5" fill="#fff8e1" stroke="${K}" stroke-width="2"/>
    <text x="64" y="104.5" text-anchor="middle" font-family="Anuphan,sans-serif" font-weight="700" font-size="10.5" fill="${K}">กาชา</text>
    <circle cx="32" cy="126" r="12" fill="#fff" stroke="${K}" stroke-width="2.6"/><g class="evb-knob"><circle cx="32" cy="126" r="12" fill="none"/><rect x="21" y="122.5" width="22" height="7" rx="3.5" fill="${cap}" stroke="${K}" stroke-width="2"/></g>
    <rect x="56" y="114" width="26" height="24" rx="5" fill="#2a1d3a" stroke="${K}" stroke-width="2.6"/><path d="M60 130a9 7 0 0 1 18 0" fill="#ffc93d" stroke="${K}" stroke-width="1.6"/>
    <rect x="12" y="143" width="14" height="7" rx="2" fill="${K}"/><rect x="74" y="143" width="14" height="7" rx="2" fill="${K}"/>
  </g>`;
}

/* ของประกอบบนเวทีตามธีม */
function props(th, g, rnd) {
  const { X0, S, Yf, W } = g;
  let s = '';
  if (th.prop === 'canna') [[X0 + 14, 1], [g.mx + g.mw + 6, .9]].forEach(([x, k]) => {
    if (x > W - 10) return;
    s += `<g transform="translate(${n1(x)} ${Yf + 6}) scale(${k})"><path d="M0 0C-2 -20 2 -40 -6 -58M4 0C8 -22 6 -36 14 -52" stroke="#2f8a43" stroke-width="3" fill="none"/><path d="M0 -8C-14 -16 -16 -30 -12 -38C-4 -30 0 -20 0 -8ZM4 -14C16 -20 20 -32 18 -40C10 -34 6 -26 4 -14Z" fill="#3fa65a"/>`
      + [[-6, -60], [14, -54]].map(([x2, y2]) => `<g transform="translate(${x2} ${y2})">${[-60, -20, 20, 60].map(a => `<path d="M0 0C-5 -6 -5 -14 0 -17C5 -14 5 -6 0 0Z" fill="#f7d23e" stroke="#b8860b" stroke-width=".8" transform="rotate(${a})"/>`).join('')}</g>`).join('') + `</g>`;
  });
  if (th.prop === 'pumpkins') [[X0 + 22, 15], [X0 + 50, 10]].forEach(([x, r]) => { s += `<g transform="translate(${n1(x)} ${n1(Yf + 6 - r)})"><ellipse rx="${r * 1.25}" ry="${r}" fill="#ff7a1a" stroke="${K}" stroke-width="2"/><path d="M${-r * .4} ${-r * .9}Q${-r * .6} 0 ${-r * .4} ${r * .9}M${r * .4} ${-r * .9}Q${r * .6} 0 ${r * .4} ${r * .9}" stroke="#c4560f" stroke-width="1.4" fill="none"/><path d="M${-r * .6} ${-r * .2}l${r * .25} ${-r * .3} ${r * .25} ${r * .3}zM${r * .1} ${-r * .2}l${r * .25} ${-r * .3} ${r * .25} ${r * .3}zM${-r * .6} ${r * .25}q${r * .6} ${r * .45} ${r * 1.2} 0z" fill="#ffe14d"/><rect x="-2" y="${-r - 5}" width="4" height="6" fill="#3a6b2a"/></g>`; });
  if (th.prop === 'coins') [[X0 + 18, 5], [X0 + 40, 3]].forEach(([x, n]) => { for (let i = 0; i < n; i++) s += `<g transform="translate(${n1(x)} ${n1(Yf + 4 - i * 5)})"><ellipse rx="11" ry="4" fill="#f7c948" stroke="#8a5a00" stroke-width="1.4"/></g>`; });
  if (th.prop === 'balloons') {
    const bx = g.mx + g.mw * .9, by = g.my + 4;   // มัดไว้ที่มุมตู้กาชา ลอยเหนือตู้
    [['#ff6f91', -16, -40], ['#ffd447', 4, -52], ['#4fd1c5', 16, -34]].forEach(([c, dx, dy], i) => {
      s += `<path d="M${n1(bx)} ${n1(by)}Q${n1(bx + dx * .3)} ${n1(by + dy * .5)} ${n1(bx + dx)} ${n1(by + dy + 16)}" stroke="rgba(255,255,255,.7)" stroke-width="1" fill="none"/><g transform="translate(${n1(bx + dx)} ${n1(by + dy)})"><g class="evb-bob" style="animation-delay:${-i * .9}s"><ellipse rx="12" ry="15" fill="${c}" stroke="${K}" stroke-width="1.6"/><path d="M-4 -7q2 -5 7 -5" stroke="#fff" stroke-width="2.4" stroke-linecap="round" fill="none" opacity=".7"/><path d="M-2 15h4l-2 3z" fill="${c}"/></g></g>`;
    });
  }
  if (th.prop === 'waves') {
    s += `<path d="M0 ${Yf + 10}${Array.from({ length: Math.ceil(W / 40) + 1 }, (_, i) => `q10 -8 20 0t20 0`).join('')}V${g.H}H0Z" fill="#5cc6ef" opacity=".55"/>`;
    [[X0 + S * .08, 1], [X0 + S * .44, -1]].forEach(([x, f]) => { s += `<g class="evb-tw evb-tw1" transform="translate(${n1(x)} ${Yf - 4})"><path d="M0 0q${f * 10} -26 ${f * 24} -30M6 0q${f * 8} -18 ${f * 20} -18" stroke="#e8fbff" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="${f * 26}" cy="-34" r="3" fill="#e8fbff"/><circle cx="${f * 22}" cy="-20" r="2" fill="#e8fbff"/></g>`; });
  }
  if (th.prop === 'krathong') [[X0 + S * .1, 1], [X0 + S * .36, .8], [X0 + S * .52, .7]].forEach(([x, k], i) => {
    s += `<g transform="translate(${n1(x)} ${Yf + 4}) scale(${k})"><g class="evb-bob" style="animation-delay:${-i * 1.3}s"><circle cy="-22" r="16" fill="#ffd36b" opacity=".25"/><path d="M-22 0Q0 10 22 0L18 -8H-18Z" fill="#3f9a4a" stroke="${K}" stroke-width="1.6"/><path d="M-18 -8L-12 -18L-6 -8L0 -20L6 -8L12 -18L18 -8Z" fill="#5cc46a" stroke="${K}" stroke-width="1.4"/><circle cx="-8" cy="-12" r="3.5" fill="#ff7aa0"/><circle cx="8" cy="-12" r="3.5" fill="#ffe14d"/><rect x="-1.5" y="-30" width="3" height="12" fill="#fff6d6"/><path class="evb-fl" d="M0 -38q4 4 0 8q-4 -4 0 -8z" fill="#ffcf3d"/></g></g>`;
  });
  return s;
}

/* ของลอยในป้าย (จำนวนน้อย · ช้า) */
function fx(th, g, rnd) {
  const { W, H, T } = g;
  let s = '';
  const N = W < 420 ? 1 : 1.4;
  const at = (n, f) => { for (let i = 0; i < Math.round(n * N); i++) s += f(i); };
  const sky = () => [rnd() * W, T + 10 + rnd() * (g.Yf - T - 40)];
  if (!th.day) at(14, i => { const [x, y] = sky(); return `<circle class="evb-tw evb-tw${i % 3}" cx="${n1(x)}" cy="${n1(y)}" r="${n1(.8 + rnd() * 1.3)}" fill="#fff"/>`; });
  const fall = (n, draw, dur, dx) => at(n, i => { const x = rnd() * W, y = T + rnd() * (H - T); return `<g transform="translate(${n1(x)} ${n1(y)})"><g class="evb-fall" style="--a:${n1(-y - 24)}px;--b:${n1(H - y + 24)}px;--dx:${n1((rnd() * 2 - 1) * (dx || 20))}px;animation-duration:${n1(dur * (.8 + rnd() * .5))}s;animation-delay:${n1(-rnd() * dur)}s">${draw(i)}</g></g>`; });
  const rise = (n, draw, dur) => at(n, i => { const x = rnd() * W, y = T + rnd() * (H - T); return `<g transform="translate(${n1(x)} ${n1(y)})"><g class="evb-fall" style="--a:${n1(H - y + 30)}px;--b:${n1(-y - 30)}px;--dx:${n1((rnd() * 2 - 1) * 24)}px;animation-duration:${n1(dur * (.8 + rnd() * .5))}s;animation-delay:${n1(-rnd() * dur)}s">${draw(i)}</g></g>`; });
  switch (th.fx) {
    case 'stars': at(5, i => { const [x, y] = sky(); return `<g class="evb-tw evb-tw${i % 3}">${star4(x, y, 4 + rnd() * 4, i % 2 ? '#ffe9a0' : '#fff')}</g>`; }); break;
    case 'sparkle': at(8, i => { const [x, y] = sky(); return `<g class="evb-tw evb-tw${i % 3}">${star4(x, y, 3 + rnd() * 5, i % 2 ? '#fff6b0' : '#fff')}</g>`; }); break;
    case 'snow': fall(22, () => `<circle r="${n1(1.6 + rnd() * 2.2)}" fill="#fff" opacity="${n1(.6 + rnd() * .4)}"/>`, 14, 30); break;
    case 'coins': fall(9, () => `<g class="evb-flip">${coinS(n1(5 + rnd() * 4))}</g>`, 12); break;
    case 'cash': fall(10, i => i % 3 ? `<g class="evb-flip">${coinS(n1(5 + rnd() * 3))}</g>` : `<g class="evb-flip"><rect x="-11" y="-6" width="22" height="12" rx="2" fill="#7fd18f" stroke="#2e7a45" stroke-width="1.4"/><circle r="3.4" fill="none" stroke="#2e7a45" stroke-width="1.2"/></g>`, 12); break;
    case 'hearts': rise(9, i => `<g opacity=".85">${heart(n1(7 + rnd() * 6), i % 2 ? '#ff7aa0' : '#ffd0de')}</g>`, 16); break;
    case 'petals': fall(10, () => `<g class="evb-flip" opacity=".95">${flower(n1(4 + rnd() * 2.5), '#ffffff', '#f6e7a6')}</g>`, 15, 34); break;
    case 'confetti': fall(16, i => `<rect class="evb-spin" x="-3" y="-1.6" width="6" height="3.2" rx="1" fill="${th.flags[i % th.flags.length]}"/>`, 11, 26); break;
    case 'drops': fall(14, () => `<path d="M0 -7Q4 0 3 3A3 3 0 0 1 -3 3Q-4 0 0 -7Z" fill="#e8fbff" opacity=".85"/>`, 6, 14); break;
    case 'khom': rise(7, () => { const k = n1(.7 + rnd() * .6); return `<g transform="scale(${k})"><circle cy="2" r="14" fill="#ffd36b" opacity=".22"/><path d="M-7 -8H7L9 10H-9Z" fill="#ffe3a0" stroke="#d99a3a" stroke-width="1.2"/><path d="M-5 10h10" stroke="#ff9f3a" stroke-width="2.4"/></g>`; }, 30); break;
    case 'bats': at(4, i => { const y = T + 30 + rnd() * (g.Yf - T - 90), x = rnd() * W; return `<g transform="translate(${n1(x)} ${n1(y)})"><g class="evb-fly" style="--a:${n1(-x - 40)}px;--b:${n1(W - x + 40)}px;animation-duration:${n1(16 + rnd() * 8)}s;animation-delay:${n1(-rnd() * 16)}s"><g class="evb-flap"><path d="M0 0q-6 -8 -16 -6q4 3 2 7q-5 -2 -8 2q8 0 12 4q4 -4 10 -7zM0 0q6 -8 16 -6q-4 3 -2 7q5 -2 8 2q-8 0 -12 4q-4 -4 -10 -7z" fill="#1a1028"/><circle r="3" fill="#1a1028"/></g></g></g>`; }); break;
    case 'fireworks': [[.2, .3, '#ffd447'], [.5, .2, '#ff5cae'], [.8, .34, '#7fe3ff'], [.36, .14, '#b9a6ff']].slice(0, W < 420 ? 3 : 4).forEach(([fx2, fy, c], i) => {
      const x = g.X0 + g.S * fx2, y = T + 16 + (g.Yf - T - 60) * fy, R = 22 + rnd() * 14;
      s += `<g transform="translate(${n1(x)} ${n1(y)})"><g class="evb-fw" style="animation-delay:${n1(-i * 1.1)}s">${Array.from({ length: 14 }, (_, j) => { const a = j * Math.PI / 7; return `<path d="M${n1(Math.cos(a) * R * .35)} ${n1(Math.sin(a) * R * .35)}L${n1(Math.cos(a) * R)} ${n1(Math.sin(a) * R)}" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/><circle cx="${n1(Math.cos(a) * R * 1.12)}" cy="${n1(Math.sin(a) * R * 1.12)}" r="1.6" fill="#fff"/>`; }).join('')}</g></g>`;
    }); break;
  }
  return s;
}

/* ───────── วาดป้าย ───────── */
function layout(W, H, T, o) {
  const mini = H - T < 140;   // แถบบางบนหน้าย่อย: ฟ้า + ธงราว อย่างเดียว
  const S = Math.min(W, 760), X0 = (W - S) / 2, Yf = H - 44, G = T + (mini ? 0 : o.header ? 58 : 8), m = Math.max(10, S * .035);
  let mw = Math.max(80, Math.min(S * .3, (S * .5 - m) / 1.6, 168));   // ข้อความได้ครึ่งซ้ายเสมอ
  const room = Yf - (G + 14);
  if (mw * 1.5 > room) mw = Math.max(64, room / 1.5);
  const mh = mw * 1.5, mx = X0 + S - mw - m, my = Yf + 6 - mh;
  const ch = mh * .9, cw = ch;   // กล่องแมว (viewBox แมว 300×300 · เท้าที่ y≈263)
  const cx = mx - cw * .45;
  return { mini, W, H, T, S, X0, Yf, G, mw, mh, mx, my, ch, cw, cx, mx0: X0 + S * .3 };
}
function art(th, g) {
  const rnd = r1(KEYS.indexOf(g.key) * 977 + 13), id = g.id;
  const [s0, s1, s2] = th.sky;
  const beam = (x, cls) => `<g transform="translate(${n1(x)} ${g.Yf})"><g class="evb-bm ${cls}"><path d="M-4 0L4 0L${n1(g.H * .15)} ${n1(-g.H * 1.1)}L${n1(-g.H * .15)} ${n1(-g.H * 1.1)}Z" fill="url(#${id}bm)"/></g></g>`;
  const mt = th.moon ? moon(th.moon, n1(g.X0 + g.S * (th.moon === 'full' ? .5 : .44)), n1(g.T + (g.Yf - g.T) * .3), th.moon === 'full' ? 20 : 14, id) : '';
  return `<svg class="evb-art" width="${g.W}" height="${g.H}" viewBox="0 0 ${g.W} ${g.H}" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="${id}sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s0}"/><stop offset=".55" stop-color="${s1}"/><stop offset="1" stop-color="${s2}"/></linearGradient>
    <radialGradient id="${id}gl"><stop offset="0" stop-color="${th.glow}" stop-opacity=".9"/><stop offset="1" stop-color="${th.glow}" stop-opacity="0"/></radialGradient>
    <radialGradient id="${id}hz" cx=".5" cy="1" r=".75"><stop offset="0" stop-color="${th.glow}" stop-opacity=".55"/><stop offset="1" stop-color="${th.glow}" stop-opacity="0"/></radialGradient>
    <linearGradient id="${id}bm" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${th.glow}" stop-opacity="${th.day ? .22 : .26}"/><stop offset=".7" stop-color="${th.glow}" stop-opacity=".05"/><stop offset="1" stop-color="${th.glow}" stop-opacity="0"/></linearGradient>
    <linearGradient id="${id}fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${th.sil[0]}"/><stop offset="1" stop-color="${th.sil[1]}"/></linearGradient>
    <linearGradient id="${id}rv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16407a"/><stop offset="1" stop-color="#0a1f44"/></linearGradient>
  </defs>
  <rect width="${g.W}" height="${g.H}" fill="url(#${id}sk)"/>
  <rect y="${n1(g.T + (g.Yf - g.T) * .25)}" width="${g.W}" height="${n1((g.Yf - g.T) * .75 + 4)}" fill="url(#${id}hz)"/>
  ${th.day ? [[.1, .34, 1], [.68, .2, .8], [.4, .12, .6]].map(([fx2, fy, k]) => `<g opacity=".9" transform="translate(${n1(g.W * fx2)} ${n1(g.T + (g.Yf - g.T) * fy)}) scale(${k})"><path d="M0 14a12 12 0 0 1 10 -18a16 16 0 0 1 30 -4a12 12 0 0 1 18 10a9 9 0 0 1 2 12z" fill="#fff"/></g>`).join('') : ''}
  ${g.mini ? '' : mt}
  <g class="evb-fx0">${fx(Object.assign({}, th, { fx: th.fx === 'fireworks' ? th.fx : '' }), g, r1(5)).replace(/^/, '')}</g>
  ${g.mini ? '' : beam(g.X0 + g.S * .16, 'evb-bmA') + beam(g.X0 + g.S * .9, 'evb-bmB')}
  ${g.mini ? '' : back(th, g, rnd)}
  ${g.mini ? '' : `<rect x="0" y="${g.Yf}" width="${g.W}" height="${g.H - g.Yf}" fill="url(#${id}fl)"/>
  <path d="M0 ${g.Yf + .5}H${g.W}" stroke="${th.glow}" stroke-opacity=".55" stroke-width="1.5"/>`}
  ${g.mini ? '' : Array.from({ length: Math.ceil(g.W / 26) }, (_, i) => `<circle class="evb-bl evb-bl${i % 2}" cx="${i * 26 + 13}" cy="${g.Yf + 7}" r="2" fill="${th.flags[i % th.flags.length]}"/>`).join('')}
  ${garland(th, g, rnd)}
  ${g.mini ? '' : th.prop === 'balloons' ? machine(th, g, rnd) + props(th, g, rnd) : props(th, g, rnd) + machine(th, g, rnd)}
</svg>
<svg class="evb-art evb-front" width="${g.W}" height="${g.H}" viewBox="0 0 ${g.W} ${g.H}" aria-hidden="true" focusable="false">${g.mini ? '' : th.fx === 'fireworks' ? fx(Object.assign({}, th, { fx: '' }), g, rnd) : fx(th, g, rnd)}</svg>`;
}

/* พื้นหลังทั้งหน้า: ของลอยช้าๆ (CSS ล้วน) */
function drift(th, dark) {
  const rnd = r1(KEYS.indexOf(th._k) * 31 + 3), out = [];
  const col = dark ? ['rgba(255,255,255,.5)', th.flags[0]] : [th.to, th.flags[0]];
  const shape = (k, c, s) => {
    if (k === 'coin') return `<svg viewBox="-10 -10 20 20" width="${s}" height="${s}">${coinS(8)}</svg>`;
    if (k === 'heart') return `<svg viewBox="-10 -10 20 20" width="${s}" height="${s}"><g transform="translate(0 2)">${heart(10, c)}</g></svg>`;
    if (k === 'snow') return `<svg viewBox="-10 -10 20 20" width="${s}" height="${s}"><path d="M0 -9V9M-7.8 -4.5L7.8 4.5M-7.8 4.5L7.8 -4.5" stroke="${dark ? '#fff' : '#7fb3e6'}" stroke-width="2" stroke-linecap="round"/></svg>`;
    if (k === 'petal') return `<svg viewBox="-10 -10 20 20" width="${s}" height="${s}">${flower(9, dark ? '#fff' : '#ffffff', '#f6e7a6')}<circle r="9.5" fill="none" stroke="${dark ? 'none' : '#cfdcf0'}" stroke-width=".6"/></svg>`;
    if (k === 'bubble') return `<svg viewBox="-10 -10 20 20" width="${s}" height="${s}"><circle r="8" fill="none" stroke="${dark ? '#9fe6ff' : '#2a8cc9'}" stroke-width="1.6"/><path d="M-4 -3q1 -3 4 -4" stroke="${dark ? '#9fe6ff' : '#2a8cc9'}" stroke-width="1.4" fill="none"/></svg>`;
    if (k === 'khom') return `<svg viewBox="-10 -10 20 20" width="${s}" height="${s}"><circle r="9" fill="#ffd36b" opacity=".3"/><path d="M-5 -6H5L6.5 6H-6.5Z" fill="#ffe3a0" stroke="#d99a3a" stroke-width="1"/></svg>`;
    if (k === 'confetti') return `<svg viewBox="-10 -10 20 20" width="${s}" height="${s}"><rect x="-6" y="-3" width="12" height="6" rx="1.4" fill="${c}"/></svg>`;
    return `<svg viewBox="-10 -10 20 20" width="${s}" height="${s}">${star4(0, 0, 9, c)}</svg>`;
  };
  const up = /khom|bubble|heart/.test(th.drift);
  for (let i = 0; i < 9; i++) {
    const s = Math.round(10 + rnd() * 12), c = th.drift === 'confetti' ? th.flags[i % th.flags.length] : col[i % 2];
    out.push(`<i class="${up ? 'up' : ''}" style="left:${n1(rnd() * 96)}%;--y:${n1(8 + rnd() * 84)}vh;--dx:${n1((rnd() * 2 - 1) * 40)}px;--r:${(rnd() * 2 - 1) * 200 | 0}deg;--o:${n1(dark ? .35 : .3 + rnd() * .15)};animation-duration:${n1(34 + rnd() * 22)}s;animation-delay:${n1(-rnd() * 50)}s">${shape(th.drift, c, s)}</i>`);
  }
  return out.join('');
}

/* ───────── CSS ───────── */
const CSS = `
html.evb-page{background:var(--evb-p0)!important}
html.evb-page body{background:transparent!important}
html.evb-page body::before,html.evb-page body::after{display:none!important}
.evb{position:relative;margin-left:calc(50% - 50vw);margin-right:calc(50% - 50vw);width:100vw;z-index:0}
.evb-sky{position:fixed;inset:0;z-index:-1;pointer-events:none;overflow:hidden;background:radial-gradient(120% 60% at 85% 30%,color-mix(in srgb,var(--evb-a) 16%,transparent),transparent 70%),radial-gradient(90% 50% at 10% 75%,color-mix(in srgb,var(--evb-b) 14%,transparent),transparent 70%),linear-gradient(180deg,var(--evb-p0),var(--evb-p1) 55%,var(--evb-p2))}
.evb-sky i{position:absolute;top:0;display:block;opacity:var(--o);transform:translate3d(0,var(--y),0);animation:evbDrift linear infinite;will-change:transform}
.evb-sky i.up{animation-name:evbRise}
.evb-sky svg{display:block}
@keyframes evbDrift{from{transform:translate3d(0,-8vh,0) rotate(0)}to{transform:translate3d(var(--dx),108vh,0) rotate(var(--r))}}
@keyframes evbRise{from{transform:translate3d(0,108vh,0) rotate(0)}to{transform:translate3d(var(--dx),-8vh,0) rotate(var(--r))}}
.evb-ban{position:relative;overflow:hidden;height:var(--evb-h);margin-bottom:-24px;isolation:isolate;contain:paint}
.evb.evb-safe .evb-ban{height:calc(var(--evb-h) + env(safe-area-inset-top));margin-top:calc(-1 * env(safe-area-inset-top));padding-top:env(safe-area-inset-top)}
.evb.evb-mini .evb-ban{height:var(--evb-hm,64px);margin-bottom:0}.evb.evb-safe.evb-mini .evb-ban{height:calc(var(--evb-hm,64px) + env(safe-area-inset-top))}
.evb.evb-mini .evb-cat,.evb.evb-mini .evb-txt{display:none}
.evb.evb-pv .evb-chip{background:rgba(255,255,255,.92);color:#1c1f1c}
.evb-art{position:absolute;left:0;top:0;display:block;overflow:hidden}
.evb-front{z-index:3;pointer-events:none}
.evb-ban::after{content:"";position:absolute;left:0;right:0;bottom:0;height:22px;background:linear-gradient(180deg,transparent,var(--evb-p0));z-index:4;pointer-events:none}
.evb-cat.mkc{position:absolute;z-index:2;display:block;width:auto;gap:0;filter:drop-shadow(0 6px 10px rgba(0,0,0,.35))}
.evb .evb-cat svg{width:100%;height:100%;max-height:none;max-width:none;overflow:visible;display:block}
.evb-txt{position:absolute;z-index:3;color:#fff;font-family:Anuphan,'IBM Plex Sans Thai Looped',sans-serif;display:flex;flex-direction:column;align-items:flex-start;gap:4px;pointer-events:none}
.evb-chip{display:inline-flex;align-items:center;gap:6px;font:600 11.5px/1 Anuphan,sans-serif;letter-spacing:.02em;padding:5px 10px 5px 8px;border-radius:999px;background:rgba(10,6,24,.42);border:1px solid rgba(255,255,255,.38);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);color:#fff}
.evb-chip b{width:7px;height:7px;border-radius:50%;background:var(--evb-a);box-shadow:0 0 0 2px rgba(255,255,255,.75)}
.evb-k{margin:4px 0 -2px;font:700 14px/1.2 Anuphan,sans-serif;color:#fff;text-shadow:0 1px 0 var(--evb-to),0 0 10px rgba(0,0,0,.45)}
.evb-t{margin:0;font:700 30px/1.15 Anuphan,sans-serif;white-space:nowrap;max-width:100%;padding:0 2px 3px;background:linear-gradient(180deg,var(--evb-t0) 0%,var(--evb-t1) 52%,var(--evb-t2) 100%);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;filter:drop-shadow(0 1.5px 0 var(--evb-to)) drop-shadow(0 -1.5px 0 var(--evb-to)) drop-shadow(1.5px 0 0 var(--evb-to)) drop-shadow(-1.5px 0 0 var(--evb-to)) drop-shadow(0 4px 6px rgba(0,0,0,.4))}
.evb-t.wrap{white-space:normal}
.evb-c{display:inline-flex;max-width:100%;text-wrap:balance;align-items:center;gap:5px;margin-top:2px;font:600 12px/1.25 Anuphan,sans-serif;padding:4px 9px;border-radius:9px;background:rgba(10,6,24,.42);color:#fff;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
.evb-c svg{width:13px;height:13px;flex:none}
.evb-sr{position:absolute!important;width:1px!important;height:1px!important;overflow:hidden!important;clip:rect(0 0 0 0)!important;white-space:nowrap!important;margin:0!important;padding:0!important}
header.evb-hd{position:absolute!important;top:env(safe-area-inset-top);left:16px;right:16px;z-index:6;padding:10px 0!important;margin:0!important;align-items:center!important;pointer-events:none}
header.evb-hd>*{pointer-events:auto}
header.evb-hd h1,header.evb-hd .sub{position:absolute!important;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
header.evb-hd .sync-pill{background:rgba(10,6,24,.42)!important;color:#fff!important;border:1px solid rgba(255,255,255,.3)!important;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
header.evb-hd .icon-btn,header.evb-hd button:not(.sync-pill){background:rgba(10,6,24,.42)!important;color:#fff!important;border:1px solid rgba(255,255,255,.34)!important;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
html.evb-page .act-main,html.evb-page #actBox{position:relative;z-index:1}
html.evb-page .mka{--a-line:color-mix(in srgb,var(--evb-to) 16%,#d9dde4)}
html.evb-page .mka-sec,html.evb-page .mka-tab,html.evb-page .mka-ptm,html.evb-page .mka-rate,html.evb-page .mka-swap{box-shadow:0 6px 18px -10px color-mix(in srgb,var(--evb-to) 55%,transparent)}
html.evb-page[data-evb-dark] .mka{--a-line:rgba(255,255,255,.12)}
/* อนิเมชัน: ช้า + น้อย */
.evb-tw{animation:evbTw 3.6s ease-in-out infinite}

.evb-tw1{animation-delay:-1.2s;animation-duration:4.4s}.evb-tw2{animation-delay:-2.6s;animation-duration:5.2s}
@keyframes evbTw{0%,100%{opacity:1}50%{opacity:.35}}
.evb-bl{animation:evbTw 2.8s ease-in-out infinite}.evb-bl1{animation-delay:-1.4s}
.evb-sw{transform-box:fill-box;transform-origin:50% 0;animation:evbSway 4.8s ease-in-out infinite alternate}
@keyframes evbSway{from{transform:rotate(-4deg)}to{transform:rotate(4deg)}}
.evb-wh{transform-box:fill-box;transform-origin:50% 50%;animation:evbSpin 90s linear infinite}
@keyframes evbSpin{to{transform:rotate(360deg)}}
.evb-bm{transform-box:fill-box;transform-origin:50% 100%;animation:evbBeam 13s ease-in-out infinite alternate;mix-blend-mode:screen}
.evb-bmB{animation-direction:alternate-reverse;animation-duration:15s}
@keyframes evbBeam{from{transform:rotate(-18deg)}to{transform:rotate(14deg)}}
.evb-knob{transform-box:fill-box;transform-origin:50% 50%;animation:evbKnob 7s ease-in-out infinite}
@keyframes evbKnob{0%,78%{transform:rotate(0)}92%,100%{transform:rotate(360deg)}}
.evb-fall{animation:evbFall 12s linear infinite}
.evb-rest .evb-sky *,.evb-rest .evb-arts *{animation-play-state:paused!important}
@keyframes evbFall{from{transform:translate(0,var(--a))}to{transform:translate(var(--dx),var(--b))}}
.evb-fly{animation:evbFly 18s linear infinite}
@keyframes evbFly{from{transform:translate(var(--a),0)}50%{transform:translate(calc((var(--a) + var(--b)) / 2),-14px)}to{transform:translate(var(--b),0)}}
.evb-flap{transform-box:fill-box;transform-origin:50% 50%;animation:evbFlap .5s ease-in-out infinite alternate}
@keyframes evbFlap{to{transform:scaleY(.45)}}
.evb-flip{transform-box:fill-box;transform-origin:50% 50%;animation:evbFlip 2.6s ease-in-out infinite alternate}
@keyframes evbFlip{from{transform:scaleX(1)}to{transform:scaleX(.25)}}
.evb-spin{transform-box:fill-box;transform-origin:50% 50%;animation:evbSpin 3s linear infinite}
.evb-bob{animation:evbBob 3.4s ease-in-out infinite alternate}
@keyframes evbBob{from{transform:translateY(0)}to{transform:translateY(-5px)}}
.evb-fl{transform-box:fill-box;transform-origin:50% 100%;animation:evbFlk .9s ease-in-out infinite alternate}
@keyframes evbFlk{from{transform:scale(1,1)}to{transform:scale(.8,1.15)}}
.evb-fw{transform-box:fill-box;transform-origin:50% 50%;animation:evbFw 4.4s ease-out infinite;opacity:0}
@keyframes evbFw{0%{transform:scale(.15);opacity:0}8%{opacity:1}45%{transform:scale(1);opacity:.9}60%,100%{transform:scale(1.08);opacity:0}}
.evb.evb-hid *,.evb.evb-hid,.evb-ban.evb-off *{animation-play-state:paused!important}
@media (prefers-reduced-motion: reduce){.evb *{animation:none!important}.evb-fw{opacity:.85;transform:none}.evb-sky i{transform:translate3d(0,var(--y),0)}}
`;
function css() { if (document.getElementById('evbCss')) return; const st = document.createElement('style'); st.id = 'evbCss'; st.textContent = CSS; document.head.appendChild(st); }

const CLOCK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';

/* ───────── ติดตั้ง ───────── */
/* ⚡ กันกระตุก (เดิมกะพริบพร้อมกัน ~97 ตัว + หิมะ 22 = มือถือช้ากระตุก): กะพริบได้ไม่เกิน 30 ตัว ที่เหลือนิ่ง (สุ่มกระจายทั้งภาพ) · ของร่วงไม่เกิน 12 */
function calm(box) {
  const tw = [...box.querySelectorAll('.evb-tw')];
  if (tw.length > 30) { const keep = Math.ceil(tw.length / 30); tw.forEach((e, i) => { if (i % keep) e.classList.remove('evb-tw', 'evb-tw0', 'evb-tw1', 'evb-tw2'); }); }
  [...box.querySelectorAll('.evb-fall')].slice(12).forEach(e => { const g = e.parentNode; if (g && g.parentNode) g.parentNode.removeChild(g); });
}
function mount(el, o) {
  if (!el) return null;
  o = Object.assign({ dark: 'auto' }, o || {});
  css();
  if (LIVE) LIVE.destroy();
  const root = document.createElement('div');
  root.className = 'evb' + (o.safe ? ' evb-safe' : '');
  if (o.bleedTop) root.style.marginTop = -o.bleedTop + 'px';   // ชิดหัวหน้า (กล่องแม่มีระยะบน)
  root.innerHTML = `<div class="evb-sky" aria-hidden="true"></div><section class="evb-ban" aria-label=""><div class="evb-arts"></div><div class="evb-cat mkc p-wave" data-calm="1" data-fit="1" data-pose="" aria-hidden="true"></div><div class="evb-txt"><span class="evb-chip"><b aria-hidden="true"></b><span class="evb-lb"></span></span><p class="evb-k"></p><h2 class="evb-t"></h2><span class="evb-c"></span></div></section>`;
  el.appendChild(root);
  // 🔋 ฉากวิ่ง 8 วิแล้วหยุดนิ่ง (เดิมอนิเมชันวนไม่จบ ~80 ตัว ใช้ CPU ~30% ตอนเปิดทิ้งไว้) · แตะแบนเนอร์ = วิ่งต่ออีกรอบ
  { let tm = 0; const run = () => { root.classList.remove('evb-rest'); clearTimeout(tm); tm = setTimeout(() => root.classList.add('evb-rest'), 8000); }; run(); root.addEventListener('pointerdown', run, { passive: true }); }
  const html = document.documentElement, ban = root.querySelector('.evb-ban'), arts = root.querySelector('.evb-arts'), catEl = root.querySelector('.evb-cat'), txt = root.querySelector('.evb-txt');
  html.classList.add('evb-page');
  if (o.header) o.header.classList.add('evb-hd');
  const metas = [...document.querySelectorAll('meta[name="theme-color"]')].map(m => [m, m.content, m.media]);
  const id = 'evb' + (++UID);
  let st = { date: o.date ? new Date(o.date) : null, theme: o.theme || '' }, cur = '', lastW = 0, alive = true;

  const isDark = () => o.dark === false ? false : html.style.colorScheme === 'dark' || (html.style.colorScheme !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
  function paint() {
    const d = st.date || new Date(), k = THEMES[st.theme] ? st.theme : themeOf(d), th = Object.assign({ _k: k }, THEMES[k]), dark = isDark();
    cur = k; root.dataset.th = k;
    const p = dark ? th.pd : th.pl;
    [['p0', p[0]], ['p1', p[1]], ['p2', p[2]], ['a', th.flags[0]], ['b', th.flags[1 % th.flags.length]], ['to', th.to], ['t0', th.tg[0]], ['t1', th.tg[1]], ['t2', th.tg[2]]].forEach(([n, v]) => html.style.setProperty('--evb-' + n, v));
    html.style.setProperty('--evb-h', o.compact ? 'clamp(214px, 34vh, 320px)' : 'clamp(258px, 42vh, 400px)');
    html.style.setProperty('--evb-hm', o.compact ? '40px' : o.header ? '64px' : '48px');
    if (dark) html.setAttribute('data-evb-dark', ''); else html.removeAttribute('data-evb-dark');
    metas.forEach(([m]) => { m.content = th.sky[0]; m.media = ''; });
    root.querySelector('.evb-sky').innerHTML = drift(th, dark); calm(root.querySelector('.evb-sky'));
    // ข้อความ
    const name = th.kick + titleOf(k, d);
    ban.setAttribute('aria-label', name);
    const pv = st.theme && themeOf(d) !== k;   // ดูตัวอย่างธีมที่ยังไม่ถึง
    root.classList.toggle('evb-pv', !!st.preview);
    root.querySelector('.evb-lb').textContent = (st.preview ? 'ตัวอย่างธีม · ' : 'ธีม · ') + th.label;
    root.querySelector('.evb-k').textContent = th.kick;
    root.querySelector('.evb-t').textContent = titleOf(k, d);
    root.querySelector('.evb-c').innerHTML = CLOCK + '<span>' + esc(st.preview && st.previewText ? st.previewText : pv ? 'ตัวอย่างธีม' : when(d, k)) + '</span>';
    // แมว (ของเทศกาลตามธีม · ธีมปกติไม่มีของ)
    const fest = k === 'base' ? '' : k;
    catEl.className = 'evb-cat mkc p-wave' + (fest ? ' f-' + fest : '');
    catEl.dataset.fest = fest;
    catEl.innerHTML = MC().festCat ? `<svg viewBox="-34 -32 300 300" aria-hidden="true" focusable="false"><g class="cat">${MC().festCat(fest)}</g></svg>` : '';
    lastW = 0; draw(th);
  }
  function draw(th) {
    th = th || Object.assign({ _k: cur }, THEMES[cur]);
    const W = Math.round(ban.clientWidth), H = Math.round(ban.clientHeight);
    if (!W || !H) return;
    if (W === lastW && H === ban._h) return;
    lastW = W; ban._h = H;
    const T = parseFloat(getComputedStyle(ban).paddingTop) || 0;
    const g = Object.assign(layout(W, H, T, o), { id, key: cur });
    arts.innerHTML = art(th, g);
    calm(arts);
    Object.assign(catEl.style, { left: n1(g.cx) + 'px', top: n1(g.Yf + 4 - g.ch * 295 / 300) + 'px', width: n1(g.cw) + 'px', height: n1(g.ch) + 'px' });
    // ข้อความอยู่ซ้าย ไม่ทับแมว: ความกว้าง = ถึงขอบซ้ายของแมว (แขนกวัก ~22% ของกล่อง)
    const tx = g.X0 + 16, tw = Math.max(120, g.cx + g.cw * .02 - tx);
    Object.assign(txt.style, { left: tx + 'px', width: n1(tw) + 'px', bottom: n1(H - g.Yf + 10) + 'px' });
    const t = root.querySelector('.evb-t'); t.classList.remove('wrap');
    let fs = Math.min(34, Math.max(22, W * .078)); t.style.fontSize = fs + 'px';
    while (t.scrollWidth > tw + 1 && fs > 20) { fs -= 1; t.style.fontSize = fs + 'px'; }
    if (t.scrollWidth > tw + 1) t.classList.add('wrap');
    // ข้อความยังสูงเกิน (จอเตี้ย) → ซ่อนบรรทัดนับถอยหลัง
    const c = root.querySelector('.evb-c'); c.hidden = false;
    if (txt.getBoundingClientRect().top - ban.getBoundingClientRect().top < g.G + 26) c.hidden = true;
  }
  paint();

  // ขนาดเปลี่ยน → วาดใหม่ · ป้ายพ้นจอ/สลับแอป → หยุดอนิเมชัน · โหมดมืดเปลี่ยน → ทาสีใหม่
  const ro = window.ResizeObserver ? new ResizeObserver(() => requestAnimationFrame(() => alive && draw())) : null; if (ro) { try { ro.observe(ban, { box: 'border-box' }); } catch (e) { ro.observe(ban); } }
  const onRs = () => alive && draw(); if (!ro) addEventListener('resize', onRs);
  const io = window.IntersectionObserver ? new IntersectionObserver(es => es.forEach(e => ban.classList.toggle('evb-off', !e.isIntersecting))) : null; if (io) io.observe(ban);
  const vis = () => root.classList.toggle('evb-hid', document.hidden); document.addEventListener('visibilitychange', vis);
  const mq = matchMedia('(prefers-color-scheme: dark)'), onMq = () => alive && paint(); try { mq.addEventListener('change', onMq); } catch (e) {}
  const mo = new MutationObserver(() => { if (!root.isConnected) return ctl.destroy(); });
  mo.observe(document.body, { childList: true, subtree: true });
  const mh = new MutationObserver(() => { const dk = isDark(); if (dk !== html.hasAttribute('data-evb-dark')) paint(); });
  mh.observe(html, { attributes: true, attributeFilter: ['style'] });

  const ctl = {
    get key() { return cur; },
    set(v) { v = v || {}; if ('date' in v) st.date = v.date ? new Date(v.date) : null; if ('theme' in v) st.theme = v.theme || ''; st.preview = !!v.preview; st.previewText = v.previewText || ''; paint(); return cur; },
    /** แถบบาง (หน้าย่อย) ↔ ป้ายเต็ม (โฮม) */
    mini(on) { root.classList.toggle('evb-mini', !!on); },
    get el() { return root; },
    destroy() {
      if (!alive) return; alive = false;
      if (ro) ro.disconnect(); else removeEventListener('resize', onRs);
      if (io) io.disconnect(); mo.disconnect(); mh.disconnect();
      document.removeEventListener('visibilitychange', vis); try { mq.removeEventListener('change', onMq); } catch (e) {}
      metas.forEach(([m, c, md]) => { m.content = c; m.media = md || ''; });
      ['p0', 'p1', 'p2', 'a', 'b', 'to', 't0', 't1', 't2', 'h', 'hm'].forEach(n => html.style.removeProperty('--evb-' + n));
      html.classList.remove('evb-page'); html.removeAttribute('data-evb-dark');
      if (o.header) o.header.classList.remove('evb-hd');
      root.remove(); if (LIVE === ctl) LIVE = null;
    }
  };
  LIVE = ctl;
  return ctl;
}

/* ธีมเทศกาลถัดไป (ไม่นับธีมปกติ) → {key, label, days, date} · ไม่เจอใน 400 วัน = null */
function upcoming(d) {
  d = d || new Date(); const now = themeOf(d);
  for (let i = 1; i <= 400; i++) { const x = addD(d, i), k = themeOf(x); if (k !== 'base' && k !== now) return { key: k, label: THEMES[k].label, days: i, date: x }; }
  return null;
}
window.MKEventBg = { mount, theme: themeOf, sample, upcoming, THEMES, KEYS };
if (window.MKCard && !window.MKCard.eventBg) window.MKCard.eventBg = mount;
})();
