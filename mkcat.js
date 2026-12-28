/* แมวกวัก — 🐱 หน้ารอโหลด + เสียง (ใช้ทั้งแอปและเว็บ hk.html · ไม่โหลดรูป ตัวแมววาดด้วย SVG แยกชิ้นให้ขยับได้)
 * MKCat.html(ท่า, {small, xs, calm, say, acc}) → markup · ท่า: wave fish piggy write(จดบันทึก) calc rocket detective magic friends sleep astro
 * ตัวแมว catSVG: มือกวัก (.arm/.paw) · กระพริบตา (.eyeO) · หูกระดิก (.earL/.earR) · หางแกว่ง (.tail) · กระดิ่งแกว่ง · ผมตั้ง (.tuft) ตอนเพิ่มพลัง
 * MKCat.pick(ท่า): 1 ใน 20 = astro (ท่าหายาก) · 00:00–05:59 = sleep (ยกเว้นท่าเฉพาะงาน) · ของตามเทศกาล season() ใส่ให้เอง
 * ⚡ เพิ่มพลังตามเวลาที่รอ: 3 วิ = ผมเริ่มตั้ง + เรืองทอง + เหรียญหมุนรอบ · 6 วิ = ขนทองทั้งตัว + ผมตั้งสุด + รัศมี + ประกายไฟ
 * MKCat.ding() เสียงเหรียญ + สั่น · MKCat.rain() เหรียญโปรยฉลอง · ปิดเสียง/สั่นได้ LS m:sound = '0' · วันเกิด LS m:bday = 'MM-DD'
 */
(() => {
if (window.MKCat) return;
const SAY = {
  wave: ['แมวกวักกำลังนับเหรียญ…', 'กวักเงินกลับมาให้อยู่…', 'เปิดสมุดบัญชีแป๊บนึง…'],
  fish: ['ตกเงินขึ้นมาให้อยู่…', 'ปลาไม่กิน เหรียญกินเบ็ด…', 'รอเบ็ดกระตุกแป๊บนึง…'],
  piggy: ['หยอดกระปุกทีละเหรียญ…', 'หมูอ้วนขึ้นทุกวัน…', 'ออมไว้ อนาคตสบาย…'],
  write: ['กำลังบันทึก… รอสักครู่นะ', 'จดลงสมุดให้อยู่…', 'อย่าเพิ่งปิดหน้านะ…'],
  calc: ['กดเครื่องคิดเลขรัวๆ…', 'หารให้ยุติธรรมทุกบาท…', 'ใบเสร็จยาวเหยียดเลย…'],
  rocket: ['ส่งขึ้นไดรฟ์ของคุณ…', 'จรวดเหรียญกำลังบิน…', 'เก็บไว้ในที่ปลอดภัย…'],
  detective: ['ส่องใบเสร็จทีละบรรทัด…', 'หายอดเงินกับวันที่…', 'ไม่มีตัวเลขไหนรอดสายตา…'],
  magic: ['ร่ายมนต์เปิดตู้…', 'กุญแจอยู่ในหมวกนี่แหละ…', 'ทุกอย่างเข้ารหัสไว้แน่นหนา…'],
  friends: ['ส่งของให้เพื่อนอยู่…', 'เช็กว่าใครยืมใคร…', 'เพื่อนกันต้องเคลียร์กัน…'],
  sleep: ['ดึกแล้ว แต่ยังกวักให้นะ…', 'หาววว… นับเหรียญต่อ…', 'ง่วงแต่ไม่ทิ้งงาน…'],
  astro: ['✨ เจอท่าหายาก! แมวกวักอวกาศ', 'กวักเงินจากนอกโลก…', 'แคปจอไปอวดเพื่อนได้เลย…']
};
const FEST_SAY = {
  bday: '🎂 สุขสันต์วันเกิดนะ!', newyear: '🎉 สวัสดีปีใหม่!', santa: '🎅 เมอร์รี่คริสต์มาส…', father: '💛 สุขสันต์วันพ่อ',
  valentine: '💕 สุขสันต์วันแห่งความรัก', angpao: '🧧 ซินเจียยู่อี่ ซินนี้ฮวดใช้', water: '💦 สุขสันต์วันสงกรานต์!', mother: '🤍 สุขสันต์วันแม่',
  kinje: '🟨 ช่วงกินเจ ทำบุญได้บุญ', halloween: '🎃 Happy Halloween!', loy: '🪷 ลอยกระทงกันนะ', payday: '💰 เงินเดือนออกแล้ว!'
};
const POWER = ['⚡ รวบรวมพลัง…', '⚡ ผมตั้งแล้ว!', '✨ แปลงร่าง!! แมวทองคำ', '💪 พลังเต็มร้อย!'];   // ข้อความตอนแปลงร่าง (MKCat.transform)
const TASK = { write: 1, calc: 1, rocket: 1, detective: 1, magic: 1, piggy: 1 };   // ท่าเฉพาะงาน ไม่เปลี่ยนเป็นแมวง่วง

/* 🌙 ข้างขึ้นข้างแรมแบบประมาณ (คลาดได้ไม่ถึงวัน) ใช้หาวันลอยกระทง / กินเจ / ตรุษจีน ทุกปีโดยไม่ต้องแก้โค้ด */
const SYN = 29.530588853, NM0 = Date.UTC(2000, 0, 6, 18, 14) / 864e5;
function lunar(fromMs, phase, tz) {   // วันแรกที่ถึงเฟสนั้น (0 = เดือนดับ, .5 = เพ็ญ) นับจาก fromMs · คืน Date ตามเวลาท้องถิ่น tz ชม.
  const k = Math.ceil((fromMs / 864e5 - NM0) / SYN - phase);
  const d = new Date((NM0 + (k + phase) * SYN) * 864e5 + tz * 36e5);
  return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
}
const dd = (a, b) => Math.round((a - b) / 864e5);
function season(d) {
  if (!d && typeof window !== 'undefined' && window.MKCAT_FEST !== undefined) return window.MKCAT_FEST;   // ดูตัวอย่างเทศกาล (hk.html?fest=)
  d = d || new Date();
  const y = d.getFullYear(), m = d.getMonth() + 1, day = d.getDate(), md = m * 100 + day;
  const t = new Date(y, m - 1, day);
  let bd = '';
  try { bd = localStorage.getItem('m:bday') || ''; } catch (e) {}
  if (bd && bd === String(m).padStart(2, '0') + '-' + String(day).padStart(2, '0')) return 'bday';
  if (md >= 1231 || md <= 102) return 'newyear';
  if (md >= 1204 && md <= 1205) return 'father';
  if (m === 12) return 'santa';
  if (md >= 213 && md <= 215) return 'valentine';
  const cny = lunar(Date.UTC(y, 0, 21) - 8 * 36e5, 0, 8), c = dd(t, cny);   // ตรุษจีน = เดือนดับแรกตั้งแต่ 21 ม.ค. (เวลาจีน)
  if (c >= -5 && c <= 10) return 'angpao';
  if (md >= 410 && md <= 417) return 'water';
  if (md >= 810 && md <= 812) return 'mother';
  const kj = lunar(Date.UTC(y, 8, 20) - 7 * 36e5, 0, 7), k = dd(t, kj);    // กินเจ = เดือนดับแรกตั้งแต่ 20 ก.ย. · 9 วัน
  if (k >= -1 && k <= 8) return 'kinje';
  if (md >= 1025 && md <= 1031) return 'halloween';
  const loy = lunar(Date.UTC(y, 10, 1) - 7 * 36e5, 0.5, 7), l = dd(t, loy); // ลอยกระทง = เพ็ญแรกของ พ.ย.
  if (l >= -2 && l <= 1) return 'loy';
  if (day >= 25 || day === 1) return 'payday';
  return '';
}
function pick(pose, opt) {
  opt = opt || {};
  if (opt.force || pose === 'police') return pose;
  if (Math.random() < 0.05) return 'astro';
  if (pose === 'wave' && season() === 'newyear') return 'newyear';   // 🎆 31 ธ.ค.–2 ม.ค. หน้าโหลดกวักเงิน = ท่าปีใหม่
  const h = new Date().getHours();
  if (h < 6 && !TASK[pose]) return 'sleep';   // 00:00–05:59
  return pose;
}

const K = '#3b1d12', W = '#fffaf0', SH = '#efcfac';   // เส้น ขน เงา ชุดเดียวกับไอคอนแอป (v261)
const coin = (x, y, r, cls) => `<g class="${cls || ''}"><g transform="translate(${x} ${y})"><circle r="${r}" fill="#e9b544" stroke="${K}" stroke-width="2.2"/><circle r="${r * .62}" fill="none" stroke="#b9821f" stroke-width="1.4"/><text y="${r * .38}" text-anchor="middle" font-size="${r * 1.05}" font-weight="700" fill="${K}" font-family="Anuphan,sans-serif">฿</text></g></g>`;

/* 🎲 ของสุ่ม (วาดกึ่งกลางที่ 0,0 ขนาดราว r) · ใช้กับ ตกปลา / หมวกมายากล / หยอดกระปุก / เหรียญตก · สุ่มแบบถุงจับ ไม่ซ้ำจนกว่าจะครบรอบ */
const ITEM = {
  coin: r => `<circle r="${r}" fill="#e9b544" stroke="${K}" stroke-width="${r / 6}"/><circle r="${r * .62}" fill="none" stroke="#b9821f" stroke-width="${r / 10}"/><text y="${r * .38}" text-anchor="middle" font-size="${r * 1.05}" font-weight="700" fill="${K}" font-family="Anuphan,sans-serif">฿</text>`,
  note: (r, c, n) => `<g transform="rotate(-12)"><rect x="${-r * 1.5}" y="${-r * .8}" width="${r * 3}" height="${r * 1.6}" rx="${r * .15}" fill="${c}" stroke="${K}" stroke-width="${r / 7}"/><rect x="${-r * 1.25}" y="${-r * .55}" width="${r * 2.5}" height="${r * 1.1}" rx="${r * .1}" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="${r / 12}"/><circle cx="${r * .75}" r="${r * .38}" fill="rgba(255,255,255,.55)"/><text x="${-r * .35}" y="${r * .33}" text-anchor="middle" font-size="${r * .9}" font-weight="800" fill="${K}" font-family="Anuphan,sans-serif">${n}</text></g>`,
  gold: r => `<path d="M${-r * 1.3} ${r * .6} L${-r * .8} ${-r * .6} H${r * .8} L${r * 1.3} ${r * .6}Z" fill="#f2c14e" stroke="${K}" stroke-width="${r / 7}" stroke-linejoin="round"/><path d="M${-r * .6} ${-r * .35} H${r * .2}" stroke="#fff6cf" stroke-width="${r / 7}" stroke-linecap="round"/>`,
  gem: r => `<path d="M${-r} ${-r * .3} L${-r * .5} ${-r * .8} H${r * .5} L${r} ${-r * .3} L0 ${r}Z" fill="#7fd1ff" stroke="${K}" stroke-width="${r / 7}" stroke-linejoin="round"/><path d="M${-r} ${-r * .3} H${r} M${-r * .5} ${-r * .8} L0 ${r} L${r * .5} ${-r * .8}" fill="none" stroke="#2f8fd0" stroke-width="${r / 12}"/>`,
  fish: r => `<path d="M${-r * 1.4} 0 C${-r * .6} ${-r * 1.1} ${r * .8} ${-r * .9} ${r * 1.1} 0 C${r * .8} ${r * .9} ${-r * .6} ${r * 1.1} ${-r * 1.4} 0Z" fill="#ff9f43" stroke="${K}" stroke-width="${r / 7}"/><path d="M${r * 1} 0 L${r * 1.7} ${-r * .7} V${r * .7}Z" fill="#ff9f43" stroke="${K}" stroke-width="${r / 7}" stroke-linejoin="round"/><circle cx="${-r * .75}" cy="${-r * .15}" r="${r * .16}" fill="${K}"/><path d="M${-r * .1} ${-r * .5} q${r * .3} ${r * .5} 0 ${r}" fill="none" stroke="#e8792a" stroke-width="${r / 10}"/>`,
  boot: r => `<path d="M${-r * .7} ${-r} H${r * .2} V${r * .1} H${r} Q${r * 1.2} ${r * .1} ${r * 1.2} ${r * .5} V${r * .8} H${-r * .7}Z" fill="#7a5230" stroke="${K}" stroke-width="${r / 7}" stroke-linejoin="round"/><path d="M${-r * .7} ${-r * .7} H${r * .2}" stroke="#a87b4f" stroke-width="${r / 7}"/>`,
  can: r => `<rect x="${-r * .6}" y="${-r * .9}" width="${r * 1.2}" height="${r * 1.8}" rx="${r * .15}" fill="#c9ced1" stroke="${K}" stroke-width="${r / 7}"/><rect x="${-r * .6}" y="${-r * .35}" width="${r * 1.2}" height="${r * .7}" fill="#e8503a"/><path d="M${-r * .6} ${-r * .9} H${r * .6}" stroke="${K}" stroke-width="${r / 7}"/>`,
  duck: r => `<path d="M${-r} ${r * .2} C${-r} ${r * .9} ${r * .9} ${r * .9} ${r} ${r * .1} C${r * .6} ${r * .1} ${r * .3} ${-r * .1} ${r * .3} ${-r * .5} A${r * .55} ${r * .55} 0 1 0 ${-r * .7} ${-r * .3} C${-r * .9} ${-r * .1} ${-r} 0 ${-r} ${r * .2}Z" fill="#ffd43b" stroke="${K}" stroke-width="${r / 7}" stroke-linejoin="round"/><path d="M${-r * .55} ${-r * .72} l${-r * .55} ${r * .12} l${r * .5} ${r * .2}Z" fill="#ff8a1f" stroke="${K}" stroke-width="${r / 10}" stroke-linejoin="round"/><circle cx="${-r * .1}" cy="${-r * .85}" r="${r * .12}" fill="${K}"/>`,
  chest: r => `<rect x="${-r * 1.2}" y="${-r * .2}" width="${r * 2.4}" height="${r * 1.1}" rx="${r * .1}" fill="#a0652a" stroke="${K}" stroke-width="${r / 7}"/><path d="M${-r * 1.2} ${-r * .2} Q0 ${-r * 1.3} ${r * 1.2} ${-r * .2}Z" fill="#c07a35" stroke="${K}" stroke-width="${r / 7}"/><circle cx="${-r * .5}" cy="${-r * .55}" r="${r * .22}" fill="#f2c14e" stroke="${K}" stroke-width="${r / 12}"/><circle cx="${r * .3}" cy="${-r * .7}" r="${r * .22}" fill="#f2c14e" stroke="${K}" stroke-width="${r / 12}"/><rect x="${-r * .2}" y="${-r * .05}" width="${r * .4}" height="${r * .45}" fill="#f2c14e" stroke="${K}" stroke-width="${r / 12}"/>`,
  key: r => `<circle cx="${-r * .6}" r="${r * .55}" fill="none" stroke="#e9b544" stroke-width="${r / 3.2}"/><path d="M${-r * .05} 0 H${r * 1.4} M${r * 1.1} 0 V${r * .55} M${r * .7} 0 V${r * .45}" stroke="#e9b544" stroke-width="${r / 3.2}" stroke-linecap="round"/>`,
  dove: r => `<path d="M${-r * 1.2} ${r * .1} C${-r * .4} ${-r * .2} ${r * .2} ${-r * .1} ${r * .7} ${-r * .5} L${r * 1.2} ${-r * .3} L${r * .8} ${-r * .1} C${r * .7} ${r * .6} ${-r * .2} ${r * .8} ${-r * 1.2} ${r * .1}Z" fill="#fff" stroke="${K}" stroke-width="${r / 7}" stroke-linejoin="round"/><path d="M${-r * .2} ${-r * .05} C${-r * .6} ${-r * 1.2} ${r * .3} ${-r * 1.4} ${r * .4} ${-r * .3}" fill="#f2f4f5" stroke="${K}" stroke-width="${r / 8}"/><circle cx="${r * .85}" cy="${-r * .35}" r="${r * .08}" fill="${K}"/>`,
  bunny: r => `<path d="M${-r * .45} ${-r * .2} C${-r * .8} ${-r * 1.6} ${-r * .1} ${-r * 1.7} ${-r * .1} ${-r * .3} M${r * .45} ${-r * .2} C${r * .8} ${-r * 1.6} ${r * .1} ${-r * 1.7} ${r * .1} ${-r * .3}" fill="#fff" stroke="${K}" stroke-width="${r / 7}"/><ellipse cy="${r * .25}" rx="${r * .75}" ry="${r * .6}" fill="#fff" stroke="${K}" stroke-width="${r / 7}"/><circle cx="${-r * .28}" cy="${r * .15}" r="${r * .1}" fill="${K}"/><circle cx="${r * .28}" cy="${r * .15}" r="${r * .1}" fill="${K}"/><path d="M${-r * .08} ${r * .38} h${r * .16} l${-r * .08} ${r * .1}Z" fill="#f2a58e"/>`,
  flower: r => `${[0, 72, 144, 216, 288].map(a => `<ellipse cy="${-r * .55}" rx="${r * .35}" ry="${r * .55}" fill="#ff8fae" stroke="${K}" stroke-width="${r / 10}" transform="rotate(${a})"/>`).join('')}<circle r="${r * .3}" fill="#ffd43b" stroke="${K}" stroke-width="${r / 10}"/>`,
  /* 💜 หายากมาก */
  dia: r => `<path d="M${-r * 1.1} ${-r * .35} L${-r * .6} ${-r * .9} H${r * .6} L${r * 1.1} ${-r * .35} L0 ${r * 1.05}Z" fill="#8fdcff" stroke="${K}" stroke-width="${r / 7}" stroke-linejoin="round"/>
    <path d="M${-r * .6} ${-r * .9} L${-r * .3} ${-r * .35} L0 ${-r * .9} L${r * .3} ${-r * .35} L${r * .6} ${-r * .9} M${-r * 1.1} ${-r * .35} H${r * 1.1} M${-r * .3} ${-r * .35} L0 ${r * 1.05} L${r * .3} ${-r * .35}" fill="none" stroke="#2f8fd0" stroke-width="${r / 11}" stroke-linejoin="round"/>
    <path d="M${-r * .6} ${-r * .9} L${-r * .3} ${-r * .35} L${-r * 1.1} ${-r * .35}Z M${-r * .3} ${-r * .35} L0 ${r * 1.05} L${-r * 1.1} ${-r * .35}Z" fill="#fff" fill-opacity=".55"/>
    <path d="M${r * 1.05} ${-r * 1.2} l${r * .12} ${r * .28} ${r * .28} ${r * .12} ${-r * .28} ${r * .12} ${-r * .12} ${r * .28} ${-r * .12} ${-r * .28} ${-r * .28} ${-r * .12} ${r * .28} ${-r * .12}Z" fill="#fff" stroke="${K}" stroke-width="${r / 16}" stroke-linejoin="round"/>`,
  stack: r => `${[[.62, .05], [.2, -.06], [-.22, .06]].map(([y, x]) => `<path d="M${(x - 1) * r} ${y * r} v${r * .3} a${r} ${r * .34} 0 0 0 ${r * 2} 0 v${-r * .3}Z" fill="#c98a1e" stroke="${K}" stroke-width="${r / 10}" stroke-linejoin="round"/><path d="M${(x - .8) * r} ${y * r + r * .36} v${r * .14} M${(x - .3) * r} ${y * r + r * .4} v${r * .16} M${(x + .3) * r} ${y * r + r * .4} v${r * .16} M${(x + .8) * r} ${y * r + r * .36} v${r * .14}" stroke="#f2c14e" stroke-width="${r / 14}"/><ellipse cx="${x * r}" cy="${y * r}" rx="${r}" ry="${r * .34}" fill="#f2c14e" stroke="${K}" stroke-width="${r / 10}"/>`).join('')}
    <ellipse cx="${r * .06}" cy="${-r * .22}" rx="${r * .62}" ry="${r * .2}" fill="none" stroke="#c98a1e" stroke-width="${r / 14}"/>
    <g transform="translate(${r * 1.05} ${-r * .55}) rotate(18)"><ellipse rx="${r * .36}" ry="${r * .82}" fill="#f2c14e" stroke="${K}" stroke-width="${r / 10}"/><text y="${r * .2}" text-anchor="middle" font-size="${r * .6}" font-weight="800" fill="#8a5a12" font-family="Anuphan,sans-serif" transform="scale(.6 1)">฿</text></g>`,
  bundle: r => `<g transform="rotate(-10)">${[.45, .2, -.05].map(d => `<rect x="${-r * 1.5}" y="${(d - .75) * r}" width="${r * 3}" height="${r * 1.3}" rx="${r * .12}" fill="#c8b49a" stroke="${K}" stroke-width="${r / 8}"/>`).join('')}
    <rect x="${-r * 1.28}" y="${-r * .6}" width="${r * 2.56}" height="${r * .9}" rx="${r * .08}" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="${r / 14}"/>
    <rect x="${-r * .32}" y="${-r * .86}" width="${r * .64}" height="${r * 1.36}" fill="#fff4d6" stroke="${K}" stroke-width="${r / 9}"/><text y="${r * .02}" text-anchor="middle" font-size="${r * .42}" font-weight="800" fill="#b3261e" font-family="Anuphan,sans-serif">฿</text>
    <text x="${-r * .85}" y="${r * .15}" text-anchor="middle" font-size="${r * .42}" font-weight="800" fill="${K}" font-family="Anuphan,sans-serif">1000</text><text x="${r * .85}" y="${r * .15}" text-anchor="middle" font-size="${r * .42}" font-weight="800" fill="${K}" font-family="Anuphan,sans-serif">1000</text></g>`,
  /* 🌈 ตำนาน: สัญลักษณ์โชคลาภสูงสุด */
  ingot: r => `<path d="M${-r * 1.5} ${-r * .35} C${-r * 1.35} ${r * .55} ${-r * .8} ${r * .9} 0 ${r * .9} C${r * .8} ${r * .9} ${r * 1.35} ${r * .55} ${r * 1.5} ${-r * .35} C${r * 1.1} ${-r * .05} ${r * .7} ${-r * .05} ${r * .55} ${-r * .2} L${-r * .55} ${-r * .2} C${-r * .7} ${-r * .05} ${-r * 1.1} ${-r * .05} ${-r * 1.5} ${-r * .35}Z" fill="#f2c14e" stroke="${K}" stroke-width="${r / 7}" stroke-linejoin="round"/>
    <ellipse cy="${-r * .3}" rx="${r * .62}" ry="${r * .62}" fill="#f7d466" stroke="${K}" stroke-width="${r / 7}"/><path d="M${-r * .35} ${-r * .55} q${r * .15} ${-r * .2} ${r * .4} ${-r * .22}" fill="none" stroke="#fff8d6" stroke-width="${r / 7}" stroke-linecap="round"/>
    <path d="M${-r * 1.05} ${r * .25} q${r * .3} ${r * .35} ${r * .7} ${r * .4}" fill="none" stroke="#c98a1e" stroke-width="${r / 10}" stroke-linecap="round"/>`,
  arowana: r => `<path d="M${r * 1.1} ${-r * .05} C${r * 1.5} ${-r * .5} ${r * 1.8} ${-r * .9} ${r * 2.05} ${-r * .8} C${r * 1.85} ${-r * .3} ${r * 1.85} ${r * .3} ${r * 2.05} ${r * .8} C${r * 1.8} ${r * .9} ${r * 1.5} ${r * .5} ${r * 1.1} ${r * .05}Z" fill="#e8503a" stroke="${K}" stroke-width="${r / 8}" stroke-linejoin="round"/>
    <path d="M${r * .1} ${-r * .48} C${r * .4} ${-r * 1.05} ${r * .95} ${-r * .95} ${r * 1.2} ${-r * .55} C${r * 1} ${-r * .35} ${r * .7} ${-r * .3} ${r * .5} ${-r * .35}Z M${r * .1} ${r * .48} C${r * .4} ${r * 1.05} ${r * .95} ${r * .95} ${r * 1.2} ${r * .55} C${r * 1} ${r * .35} ${r * .7} ${r * .3} ${r * .5} ${r * .35}Z" fill="#e8503a" stroke="${K}" stroke-width="${r / 9}" stroke-linejoin="round"/>
    <path d="M${-r * 1.6} ${-r * .12} C${-r * 1.3} ${-r * .62} ${-r * .3} ${-r * .62} ${r * .6} ${-r * .42} C${r * 1} ${-r * .32} ${r * 1.2} ${-r * .15} ${r * 1.25} 0 C${r * 1.2} ${r * .15} ${r * 1} ${r * .35} ${r * .6} ${r * .42} C${-r * .3} ${r * .6} ${-r * 1.25} ${r * .5} ${-r * 1.55} ${r * .05} L${-r * 1.75} ${-r * .2}Z" fill="#f6c843" stroke="${K}" stroke-width="${r / 7}" stroke-linejoin="round"/>
    ${[-.45, 0, .45, .9].map(x => `<path d="M${x * r} ${-r * .44} q${r * .24} ${r * .22} 0 ${r * .44} q${r * .24} ${r * .22} 0 ${r * .44}" fill="none" stroke="#c98a1e" stroke-width="${r / 12}" stroke-linecap="round"/>`).join('')}
    <path d="M${-r * .82} ${-r * .48} q${r * .12} ${r * .45} 0 ${r * .92}" fill="none" stroke="${K}" stroke-width="${r / 12}"/><circle cx="${-r * 1.15}" cy="${-r * .2}" r="${r * .14}" fill="${K}"/><circle cx="${-r * 1.11}" cy="${-r * .24}" r="${r * .05}" fill="#fff"/>
    <path d="M${-r * 1.68} ${-r * .12} C${-r * 1.95} ${r * .05} ${-r * 2} ${r * .4} ${-r * 1.85} ${r * .75} M${-r * 1.6} ${-r * .05} C${-r * 1.75} ${r * .2} ${-r * 1.7} ${r * .5} ${-r * 1.55} ${r * .8}" fill="none" stroke="#e8503a" stroke-width="${r / 10}" stroke-linecap="round"/>
    <path d="M${-r * .7} ${-r * .38} Q${-r * .1} ${-r * .54} ${r * .4} ${-r * .4}" fill="none" stroke="#fff8d6" stroke-width="${r / 9}" stroke-linecap="round"/>`,
  toad: r => `${[[-1, 1], [1, 1]].map(([d]) => `<path d="M${d * r * .95} ${r * .25} C${d * r * 1.5} ${r * .45} ${d * r * 1.5} ${r * .85} ${d * r * 1.15} ${r * .9} H${d * r * .7}" fill="#e0b23a" stroke="${K}" stroke-width="${r / 8}" stroke-linejoin="round" stroke-linecap="round"/>`).join('')}
    <path d="M${-r * 1.05} ${r * .5} C${-r * 1.25} ${-r * .15} ${-r * .8} ${-r * .7} 0 ${-r * .7} C${r * .8} ${-r * .7} ${r * 1.25} ${-r * .15} ${r * 1.05} ${r * .5} C${r * .7} ${r * .85} ${-r * .7} ${r * .85} ${-r * 1.05} ${r * .5}Z" fill="#e7b83c" stroke="${K}" stroke-width="${r / 7}" stroke-linejoin="round"/>
    ${[[-.6, .95], [.6, .95]].map(([x, y]) => `<path d="M${x * r - r * .3} ${y * r} q${r * .1} ${-r * .25} ${r * .2} 0 q${r * .1} ${-r * .25} ${r * .2} 0 q${r * .1} ${-r * .25} ${r * .2} 0" fill="#e7b83c" stroke="${K}" stroke-width="${r / 10}" stroke-linejoin="round"/>`).join('')}
    <circle cx="${-r * .5}" cy="${-r * .62}" r="${r * .32}" fill="#e7b83c" stroke="${K}" stroke-width="${r / 8}"/><circle cx="${r * .5}" cy="${-r * .62}" r="${r * .32}" fill="#e7b83c" stroke="${K}" stroke-width="${r / 8}"/>
    <circle cx="${-r * .5}" cy="${-r * .64}" r="${r * .17}" fill="#d8262c"/><circle cx="${r * .5}" cy="${-r * .64}" r="${r * .17}" fill="#d8262c"/><circle cx="${-r * .45}" cy="${-r * .7}" r="${r * .06}" fill="#fff"/><circle cx="${r * .55}" cy="${-r * .7}" r="${r * .06}" fill="#fff"/>
    ${[[-.7, .25], [.72, .22], [-.25, -.3], [.3, -.32], [-.85, -.05], [.85, -.05]].map(([x, y]) => `<circle cx="${x * r}" cy="${y * r}" r="${r * .09}" fill="#b98a1e"/>`).join('')}
    <path d="M${-r * .7} ${-r * .02} Q0 ${r * .28} ${r * .7} ${-r * .02}" fill="none" stroke="${K}" stroke-width="${r / 9}" stroke-linecap="round"/>
    <circle cy="${r * .38}" r="${r * .4}" fill="#f7d466" stroke="${K}" stroke-width="${r / 8}"/><rect x="${-r * .12}" y="${r * .26}" width="${r * .24}" height="${r * .24}" fill="#c98a1e" stroke="${K}" stroke-width="${r / 18}"/>`,
  lotto: r => `<g transform="rotate(-8)"><rect x="${-r * 1.55}" y="${-r * .95}" width="${r * 3.1}" height="${r * 1.9}" rx="${r * .12}" fill="#d9f2e0" stroke="${K}" stroke-width="${r / 8}"/>
    <rect x="${-r * 1.55}" y="${-r * .95}" width="${r * 3.1}" height="${r * .5}" rx="${r * .12}" fill="#3fa65a" stroke="${K}" stroke-width="${r / 8}"/><text x="${-r * .25}" y="${-r * .58}" text-anchor="middle" font-size="${r * .36}" font-weight="800" fill="#fff" font-family="Anuphan,sans-serif">สลากกินแบ่ง</text>
    <rect x="${-r * 1.38}" y="${-r * .3}" width="${r * 1.72}" height="${r * .62}" rx="${r * .1}" fill="#fff" stroke="${K}" stroke-width="${r / 14}"/><text x="${-r * .52}" y="${r * .16}" text-anchor="middle" font-size="${r * .48}" font-weight="800" fill="${K}" font-family="Anuphan,sans-serif" letter-spacing="${r * .02}">999999</text>
    <path d="M${-r * 1.3} ${r * .6} H${r * .3}" stroke="#7fc493" stroke-width="${r / 10}" stroke-linecap="round"/></g>
    <path d="M${r * .9} ${r * .2} l${-r * .3} ${r * 1} ${r * .3} ${-r * .2} ${r * .25} ${r * .3} ${r * .1} ${-r * 1} M${r * 1.25} ${r * .2} l${r * .35} ${r * .95} ${-r * .32} ${-r * .12} ${-r * .15} ${r * .32} ${-r * .25} ${-r * 1}" fill="#d8262c" stroke="${K}" stroke-width="${r / 12}" stroke-linejoin="round"/>
    ${Array.from({ length: 12 }, (_, i) => `<circle cx="${r * 1.12 + Math.cos(i * Math.PI / 6) * r * .55}" cy="${-r * .1 + Math.sin(i * Math.PI / 6) * r * .55}" r="${r * .17}" fill="#d8262c" stroke="${K}" stroke-width="${r / 16}"/>`).join('')}
    <circle cx="${r * 1.12}" cy="${-r * .1}" r="${r * .48}" fill="#f2c14e" stroke="${K}" stroke-width="${r / 12}"/><text x="${r * 1.12}" y="${r * .1}" text-anchor="middle" font-size="${r * .62}" font-weight="900" fill="#b3261e" font-family="Anuphan,sans-serif">1</text>`,
  lock: r => `<path d="M${-r * .5} ${-r * .1} V${-r * .5} A${r * .5} ${r * .5} 0 0 1 ${r * .5} ${-r * .5} V${-r * .1}" fill="none" stroke="#9aa5ad" stroke-width="${r / 4.5}"/><rect x="${-r * .8}" y="${-r * .1}" width="${r * 1.6}" height="${r * 1.2}" rx="${r * .15}" fill="#e9b544" stroke="${K}" stroke-width="${r / 7}"/><circle cy="${r * .4}" r="${r * .15}" fill="${K}"/>`
};
const DRAW = { coin: r => ITEM.coin(r), n100: r => ITEM.note(r, '#ef8a8a', '100'), n1000: r => ITEM.note(r, '#c8b49a', '1000'), n20: r => ITEM.note(r, '#8fd19e', '20'), gold: ITEM.gold, gem: ITEM.gem, fish: ITEM.fish, boot: ITEM.boot, can: ITEM.can, duck: ITEM.duck, chest: ITEM.chest, key: ITEM.key, dove: ITEM.dove, bunny: ITEM.bunny, flower: ITEM.flower, lock: ITEM.lock, dia: ITEM.dia, stack: ITEM.stack, bundle: ITEM.bundle, ingot: ITEM.ingot, arowana: ITEM.arowana, toad: ITEM.toad, lotto: ITEM.lotto };
/* 🎰 เรทสุ่ม 5 ระดับ (เจ้าของกำหนด): 1% ตำนาน · 9% หายากมาก · 15% หายาก · 25% ธรรมดา+ · 50% ทั่วไป */
const RATE = [[1, 'leg'], [9, 'epic'], [15, 'rare'], [25, 'unc'], [50, 'com']];
const TIER_TXT = { leg: '🌈 ดวงดีมาก!! เจอแค่ 1% · ', epic: '💜 หายากมาก 9% · ', rare: '💙 หายาก · ', unc: '', com: '' };
const LOOT = {   // [ของ, ข้อความตอนได้]
  fish: { com: [['coin', 'ได้เหรียญ 🪙'], ['n20', 'แบงก์ยี่สิบก็ยังดี 😌'], ['can', 'กระป๋องเปล่า… เก็บขยะช่วยโลก ♻️'], ['boot', 'อุ๊ย รองเท้าบู๊ต 😅 ลองใหม่…']],
    unc: [['n100', 'แบงก์ร้อย! 💵'], ['duck', 'เป็ดยางมาไง 🦆'], ['fish', 'ปลาจริงด้วย 🐟 เย็นนี้มีกับข้าว']],
    rare: [['n1000', 'แบงก์พัน!! 🤑'], ['gold', 'ทองคำแท่ง ✨']],
    epic: [['dia', 'เพชรน้ำหนึ่งติดเบ็ด 💎 วิบวับตาแตก!'], ['bundle', 'ปึกแบงก์พันทั้งฟ่อน 💸 เปียกนิดหน่อยไม่เป็นไร!']],
    leg: [['arowana', 'ปลามังกรทอง!! 🐉 เงินทองไหลมาเทมาไม่หยุด!'], ['toad', 'คางคกทองคาบเหรียญ!! 🐸 เรียกทรัพย์เข้าบ้านทั้งปี!']] },
  magic: { com: [['coin', 'เหรียญวิเศษ 🪙'], ['flower', 'ดอกไม้ให้คุณ 💐']], unc: [['dove', 'นกพิราบบินออกมา 🕊'], ['lock', 'แม่กุญแจ ปลอดภัยแน่นอน 🔒']],
    rare: [['bunny', 'กระต่ายโผล่จากหมวก 🐰'], ['key', 'กุญแจทองคำ 🔑']],
    epic: [['dia', 'เสกเพชรออกจากหมวก 💎 มายากลขั้นเทพ!'], ['stack', 'เหรียญทองตั้งเป็นตั้ง 🪙 เสกต่ออีกได้มั้ย?']],
    leg: [['lotto', 'ลอตเตอรี่รางวัลที่ 1!! 🎫 เสกเลขเด็ดออกมาเองเลย!'], ['ingot', 'ก้อนทองหยวนเป่า!! 🏮 ร่ำรวยเงินทองแบบจักรพรรดิ!']] },
  piggy: { com: [['coin', '']], unc: [['n20', '']], rare: [['n100', '']],
    epic: [['bundle', 'ปึกแบงก์พันลงกระปุก 💸 หมูอ้วนขึ้นทันตา!'], ['stack', 'เหรียญทองทั้งตั้งลงกระปุก 🪙']],
    leg: [['ingot', 'ก้อนทองหยวนเป่าลงกระปุก!! 🏮 หมูกลายเป็นหมูทองแล้ว!'], ['lotto', 'ถูกรางวัลที่ 1 เก็บเข้ากระปุก!! 🎫 รวยไม่ไหวแล้ว!']] },
  wave: { com: [['coin', '']], unc: [['n20', '']], rare: [['n100', '']],
    epic: [['dia', 'เพชรร่วงจากฟ้า 💎 ใครเก็บได้รวย!'], ['stack', '']],
    leg: [['ingot', 'ฝนตกเป็นก้อนทอง!! 🏮 กวักทีเดียวรวยทั้งบ้าน!'], ['toad', 'คางคกทองกระโดดเข้าบ้าน!! 🐸 โชคลาภมาเต็ม ๆ!']] }
};
/* ฉากโชค: รัศมีทองหลังของตำนาน · ประกายรอบของหายากมาก (วาดใน .cv ไม่เปลี่ยนขนาดที่วัดตอนเริ่ม) */
/* ระดับความหายากดูจากของและการเผยตัว (ไม่ใช้แสงเรืองสี): หายาก = แสงขาววิ่งผ่าน + ประกายเล็ก · หายากมาก = รัศมีทองหมุน + เด้งใหญ่ + ประกายทอง · ตำนาน = ฉากหรี่ รัศมีใหญ่ ของลอยขึ้นขยาย เหรียญ/กระดาษสีแตกกระจาย แมวเต้น */
let MKID = 0;
const RAYS = (r, k) => `<g class="lray">${Array.from({ length: 12 }, (_, i) => { const p = a => `${(Math.cos(a * Math.PI / 180) * r * k).toFixed(1)} ${(Math.sin(a * Math.PI / 180) * r * k).toFixed(1)}`; return `<path d="M0 0 L${p(i * 30 - 7)} L${p(i * 30 + 7)}Z" fill="${i % 2 ? '#ffe27a' : '#ffc21a'}" stroke="#e6a100" stroke-width="${(r / 18).toFixed(2)}" stroke-linejoin="round"/>`; }).join('')}<circle r="${r * k * .42}" fill="#fff6c4" stroke="#f2c14e" stroke-width="${(r / 14).toFixed(2)}"/></g>`;
const SPK = (x, y, k, c) => `<path d="M${x} ${y - k} Q${x + k * .2} ${y - k * .2} ${x + k} ${y} Q${x + k * .2} ${y + k * .2} ${x} ${y + k} Q${x - k * .2} ${y + k * .2} ${x - k} ${y} Q${x - k * .2} ${y - k * .2} ${x} ${y - k}Z" fill="#fff" stroke="${c || '#e0a400'}" stroke-width="${(k / 5).toFixed(2)}" stroke-linejoin="round"/>`;
function lootSVG(id, r, tier) {
  const it = DRAW[id](r);
  if (tier === 'rare') {   // แสงขาววิ่งผ่านเฉพาะตัวของ (mask) + ประกาย 3 จุด
    const m = 'mkm' + (++MKID);
    return `<mask id="${m}" maskUnits="userSpaceOnUse" x="${-r * 3}" y="${-r * 3}" width="${r * 6}" height="${r * 6}"><g class="mkm">${it}</g></mask><g class="lit">${it}</g>
      <g mask="url(#${m})"><path class="glint" style="--g:${(r * 5).toFixed(1)}px" d="M${-r * 2.6} ${-r * 2} h${r * .55} l${-r * 1.2} ${r * 4} h${-r * .55}Z M${-r * 1.7} ${-r * 2} h${r * .2} l${-r * 1.2} ${r * 4} h${-r * .2}Z" fill="#fff" fill-opacity=".85"/></g>
      <g class="rtw">${SPK(-r * 1.25, -r * .85, r * .3, '#9aa5ad')}${SPK(r * 1.35, -r * .6, r * .24, '#9aa5ad')}${SPK(r * .9, r * .95, r * .2, '#9aa5ad')}</g>`;
  }
  if (tier === 'epic') return `${RAYS(r, 2.4)}<g class="lit">${it}</g><g class="esp">${SPK(-r * 1.7, -r * 1, r * .4)}${SPK(r * 1.7, -r * 1.2, r * .34)}${SPK(r * 1.4, r * 1.2, r * .28)}${SPK(-r * 1.3, r * 1.3, r * .24)}</g>`;
  if (tier === 'leg') {
    const bu = Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2 - Math.PI / 2, d = r * (2.6 + (i % 3) * .5), st = `style="--dx:${(Math.cos(a) * d).toFixed(1)}px;--dy:${(Math.sin(a) * d - r * .6).toFixed(1)}px;--rt:${(i * 47) % 360}deg;animation-delay:${(i % 4) * .04}s"`;
      return i % 2 ? `<circle ${st} r="${(r * .2).toFixed(1)}" fill="#f2c14e" stroke="${K}" stroke-width="${(r / 14).toFixed(2)}"/>` : `<rect ${st} x="${-r * .1}" y="${-r * .16}" width="${r * .2}" height="${r * .32}" fill="${['#ff6f91', '#5aa9e6', '#3fbf5a', '#b57edc'][i / 2 % 4]}"/>`; }).join('');
    return `<g>${RAYS(r, 3.4)}<g class="lbu">${bu}</g><g class="lit">${it}</g><g class="lsp">${SPK(-r * 2, -r * 1.4, r * .5)}${SPK(r * 2.1, -r * 1, r * .42)}${SPK(r * 1.6, r * 1.6, r * .34)}${SPK(-r * 1.7, r * 1.4, r * .3)}</g></g>`;
  }
  return it;
}
const lastPick = {};
function draw(kind) {
  const L = LOOT[kind]; let x = Math.random() * 100, tier = 'com';
  for (const [p, t] of RATE) { if (x < p) { tier = t; break; } x -= p; }
  const dbg = window.MKCat && window.MKCat.debugTier; if (dbg && RATE.some(v => v[1] === dbg)) tier = dbg;   // ทดสอบ: MKCat.debugTier = 'leg'
  const list = L[tier] && L[tier].length ? L[tier] : L.com;
  let it = list[Math.floor(Math.random() * list.length)];
  if (list.length > 1 && lastPick[kind] === it[0]) it = list.find(v => v[0] !== it[0]);   // ไม่ซ้ำของเดิมติดกัน
  lastPick[kind] = it[0];
  return [it[0], it[1] ? TIER_TXT[tier] + it[1] : (tier === 'leg' || tier === 'epic' ? TIER_TXT[tier].replace(/ · $/, '') : ''), tier];
}
/* 🐱 ตัวแมว (พิกัด 256×256 ตามรูป jod.png) · o.inArm = ของในมือซ้าย (เบ็ด/ไม้กายสิทธิ์) · o.hat = ของบนหัว · o.held = ของเทศกาล · o.noCoin
   ของในมือบอกท่าแขนด้วย <!--m:ท่า--> และแยกชั้นหลัง/หน้าด้วย <!--|-->
   grip = มือขวากำ (ของอยู่หลังมือ) · hang = ห้อยคล้องมือขวา (หลัง | หน้ามือ) · raise = มือซ้ายที่ยกกำของ · shoulder = มือซ้ายกำ ของอยู่หลังแขน
   palm2 = สองมือหงายรองของไว้หน้าอก · fist2 = สองมือกำของหน้าอก (ปืนฉีดน้ำ) */
/* 👮 เครื่องแบบตำรวจ: เสื้อกากีแขนสั้นเข้ารูป เข็มขัด กางเกง รองเท้า (ต่อท่อนล่างลงไปถึง y 386) */
const UNI = { c: '#c3a56b', d: '#a2844c', l: '#d9c08c', p: '#b2925a', pd: '#94763f', n: '#23293d', g: '#f2c14e' };
const uStar = (x, y, r) => `<path transform="translate(${x} ${y}) scale(${r})" d="M0 -1 L.29 -.36 1 -.31 .47 .15 .62 .81 0 .45 -.62 .81 -.47 .15 -1 -.31 -.29 -.36Z" fill="${UNI.g}"/>`;
const POL_LEGS = (() => {
  const leg = f => `<g transform="scale(${f} 1)"><path d="M13 -22H49C51 -15 56 -12 63 -9 69 -6 69 -1 68 3H12Z" fill="#20232c" stroke="${K}" stroke-width="5.6" stroke-linejoin="round"/><path d="M13 -1H66" stroke="#4b5160" stroke-width="2.6"/><path d="M46 -12Q54 -8 60 -6" fill="none" stroke="#7d8596" stroke-width="3" stroke-linecap="round"/><path d="M24 -13l12 -1M24 -8l12 -1" stroke="#6a7182" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M-1 -146H50C57 -120 57 -92 53 -62 52 -44 51 -28 51 -15Q33 -9 15 -15C14 -50 11 -84 3 -110Z" fill="${UNI.p}" stroke="${K}" stroke-width="5.8" stroke-linejoin="round"/>
    <path d="M6 -112C13 -84 17 -50 18 -17L25 -15C24 -52 19 -88 8 -118Z" fill="${UNI.pd}" opacity=".6"/><path d="M31 -138C35 -104 35 -62 34 -17" fill="none" stroke="${UNI.pd}" stroke-width="2.6" stroke-linecap="round"/><path d="M37 -130C41 -100 41 -66 39 -34" fill="none" stroke="${UNI.l}" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>
    <path d="M52 -132Q43 -126 40 -114" fill="none" stroke="${UNI.pd}" stroke-width="3" stroke-linecap="round"/><path d="M18 -24q9 5 16 1M50 -25q-7 5 -13 3" fill="none" stroke="${UNI.pd}" stroke-width="2.6" stroke-linecap="round"/></g>`;
  return `<g class="pleg" transform="translate(129 384) scale(.943)">${leg(-1)}${leg(1)}<path d="M0 -140V-114" stroke="${UNI.pd}" stroke-width="2.8" stroke-linecap="round"/></g>`;
})();
const POL_BODY = `<path d="M80 254C81 238 73 226 64 208C61 182 72 158 90 147L128 141L168 147C186 158 197 182 194 208C185 226 177 238 178 254Z" fill="${UNI.c}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M175 250C174 236 182 224 191 206C178 214 164 230 160 250Z M83 250C84 236 77 224 68 208C78 216 90 232 94 250Z" fill="${UNI.d}" opacity=".6"/>
    <path d="M122 160V246M135 160V246" stroke="${UNI.d}" stroke-width="2.2"/>${[192, 212, 232].map(y => `<circle cx="128.5" cy="${y}" r="2.7" fill="#6b5528"/>`).join('')}
    ${[[88, 1], [143, 0]].map(([x]) => `<path d="M${x} 188H${x + 26}V209Q${x + 13} 214 ${x} 209Z" fill="${UNI.c}" stroke="${UNI.d}" stroke-width="2.6" stroke-linejoin="round"/><path d="M${x - 1} 187H${x + 27}V194L${x + 13} 200.5 ${x - 1} 194Z" fill="${UNI.l}" stroke="${K}" stroke-width="2.6" stroke-linejoin="round"/><circle cx="${x + 13}" cy="194.5" r="1.9" fill="#6b5528"/>`).join('')}
    <rect x="144" y="175.5" width="25" height="7.5" rx="1.5" fill="#1d2230" stroke="${K}" stroke-width="1.8"/><path d="M149 179.3h15" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
    <path d="M99 166.5l7 2.6v5.4c0 4.600 -3 7 -7 9.2c-4 -2.2 -7 -4.6 -7 -9.2v-5.4Z" fill="${UNI.g}" stroke="${K}" stroke-width="2.6" stroke-linejoin="round"/>${uStar(99, 175, 3.6).replace(UNI.g, '#a8741a')}
    <path d="M97 222q10 5 20 3M161 224q-9 4 -18 2" fill="none" stroke="${UNI.d}" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M78 243Q128 250 180 243V257Q128 264 78 257Z" fill="${UNI.n}" stroke="${K}" stroke-width="4.6" stroke-linejoin="round"/><path d="M82 247Q128 253.5 176 247" fill="none" stroke="#515a78" stroke-width="1.8"/>
    <rect x="117" y="244.5" width="23" height="17" rx="2.5" fill="${UNI.g}" stroke="${K}" stroke-width="3.6"/><path d="M121.5 253h14" stroke="#a8741a" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M150 246h18v17q-9 5 -18 0Z" fill="#2c3350" stroke="${K}" stroke-width="3.4" stroke-linejoin="round"/><path d="M150 252h18" stroke="${K}" stroke-width="2.4"/><circle cx="159" cy="255" r="1.8" fill="#aab2c6"/>
    <path d="M90 246V226" stroke="${K}" stroke-width="5" stroke-linecap="round"/><rect x="86" y="238" width="17" height="29" rx="3" fill="#30343f" stroke="${K}" stroke-width="3.4"/><rect x="90" y="243" width="9" height="6" rx="1" fill="#8fd0b0"/><path d="M90.5 254h8M90.5 259h8" stroke="#7d8596" stroke-width="2" stroke-linecap="round"/>`;
const POL_ARM = `<path class="fur" d="M58 192C56 206 58 218 68 224 76 226 84 222 86 212L83 194Z" fill="#fffdf8" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M104 148C88 143 71 147 62 158 53 169 49 184 49 199Q66 208 85 203C83 192 85 179 92 172 100 166 104 158 104 148Z" fill="${UNI.c}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M52 193Q67 200.5 83 196.5" fill="none" stroke="${UNI.d}" stroke-width="2.6" stroke-linecap="round"/><path d="M84 178Q90 168 97 163L92 173Q87 180 86 190Z" fill="${UNI.d}" opacity=".6"/><path d="M60 168Q65 158 75 154" fill="none" stroke="${UNI.l}" stroke-width="3.4" stroke-linecap="round"/>`;
const POL_PATCH = `<path d="M60 172l8.5 -2.5 7.5 4v7c0 5 -4 7.5 -8.5 9.5c-4.5 -2 -8 -4.5 -8 -9.5Z" fill="#24407a" stroke="${UNI.g}" stroke-width="2.4" stroke-linejoin="round"/>${uStar(67.8, 179, 4)}`;
const POL_RANK = `<g transform="translate(83 151) rotate(-17)"><rect x="-15" y="-6" width="29" height="12" rx="3" fill="${UNI.n}" stroke="${K}" stroke-width="3"/>${uStar(-6, 0, 4.2)}${uStar(5, 0, 4.2)}</g>`;
/* คอเสื้อทับปลอกคอแดง */
const POL_NECK = `<path d="M90 139L84 150 105 166 118 155Q103 150 90 139Z M167 139L173 150 152 166 139 155Q154 150 167 139Z" fill="${UNI.l}" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>`;
function catSVG(o) {
  o = o || {};
  const S1 = 'fill="#785a28" fill-opacity=".15"', S2 = 'fill="#785a28" fill-opacity=".27"';   // เงาโปร่ง: บนขนขาว ≈ #ebe4d6 / #d9cfbd · ตอนขนทองเป็นเงาทองเข้มเอง
  const HL = 'class="hl" fill="#fff8d6"';   // ไฮไลต์กล้าม โชว์เฉพาะตอนขนทอง (.s3)
  const ln = (d, w) => `<path d="${d}" fill="none" stroke="${K}" stroke-width="${w || 4.5}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const fur = (d, w) => `<path class="fur" d="${d}" fill="${W}" stroke="${K}" stroke-width="${w || 7}" stroke-linejoin="round"/>`;
  const spec = s => { const m = /<!--m:(\w+)-->/.exec(s); const p = s.replace(/<!--m:\w+-->/, '').split('<!--|-->'); return { m: m ? m[1] : 'grip', a: p[0] || '', b: p[1] || '' }; };
  const mir = s => `<g transform="matrix(-1 0 0 1 256 0)">${s}</g>`;
  let L = o.inArm ? spec(o.inArm) : null, H = o.held ? spec(o.held) : null;
  if (H && L && !/^(grip|hang)$/.test(H.m)) H = null;              // มือซ้ายถือของกิจกรรมอยู่ → ของเทศกาลที่ต้องใช้มือซ้ายไม่แสดง (ถือเหรียญแทน)
  if (H && /^(raise|shoulder)$/.test(H.m)) { L = H; H = null; }    // ของที่ยกชู → มือซ้าย · มือขวาถือเหรียญ
  const two = H && /^(palm2|fist2)$/.test(H.m);
  /* หน้าตาแบบอื่น (รูปนิ่งการ์ด LINE) · ไม่ใส่ = หน้าเดิม */
  const vein = (x, y, k) => `<path d="M${x - 6 * k} ${y - 2 * k} q${3 * k} ${-1 * k} ${4 * k} ${-4 * k} M${x + 2 * k} ${y - 6 * k} q${1 * k} ${3 * k} ${4 * k} ${4 * k} M${x + 6 * k} ${y + 2 * k} q${-3 * k} ${1 * k} ${-4 * k} ${4 * k} M${x - 2 * k} ${y + 6 * k} q${-1 * k} ${-3 * k} ${-4 * k} ${-4 * k}" fill="none" stroke="#c81e1e" stroke-width="${2.8 * k}" stroke-linecap="round"/>`;
  const dots = (y, r) => `<ellipse cx="109" cy="${y}" rx="${r}" ry="${r + 1}" fill="${K}"/><ellipse cx="147" cy="${y}" rx="${r}" ry="${r + 1}" fill="${K}"/>`;
  const openMouth = `<path class="mouth" d="M115 112 Q128 132 141 112Z" fill="#a8323f" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><path d="M121 121 Q128 128 135 121 Q128 124 121 121Z" fill="#f4a0a8"/>`;
  const FACE = {
    stern: { eyes: `<path d="M97 83 L117 90 M159 83 L139 90" stroke="${K}" stroke-width="5.5" stroke-linecap="round"/>${dots(99, 4.5)}`, mouth: `<path class="mouth" d="M119 120 q9 -7 18 0" fill="none" stroke="${K}" stroke-width="4.5" stroke-linecap="round"/>` },
    angry: { tint: '#f08a7e', blush: '#e0574c', eyes: `<path d="M95 80 L118 91 M161 80 L138 91" stroke="${K}" stroke-width="6.5" stroke-linecap="round"/>${dots(100, 4.5)}`,
      mouth: `<path class="mouth" d="M116 122 q12 -11 24 0" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/>`, extra: vein(91, 66, 1.5) + vein(171, 88, 1.05) },
    cheer: { eyes: `<path d="M101 94 q7 -9 14 0 M141 94 q7 -9 14 0" fill="none" stroke="${K}" stroke-width="5.5" stroke-linecap="round"/>`, mouth: openMouth },
    sleep: { eyes: `<path d="M101 95 q7 5 14 0 M141 95 q7 5 14 0" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/>`, mouth: `<path class="mouth" d="M122 115 q6 5 12 0" fill="none" stroke="${K}" stroke-width="4" stroke-linecap="round"/>`,
      extra: `<circle cx="141" cy="111" r="8.5" fill="#d6efff" fill-opacity=".9" stroke="#5aa6dc" stroke-width="2.5"/><circle cx="138" cy="108" r="2.4" fill="#fff"/>` }
  };
  FACE.gold = { eyes: FACE.cheer.eyes, mouth: openMouth };
  const happy = FACE.cheer.eyes;
  Object.assign(FACE, {
    proud: { eyes: `<path d="M99 80 q9 -5 17 -1 M157 80 q-9 -5 -17 -1" fill="none" stroke="${K}" stroke-width="4.5" stroke-linecap="round"/>${happy}`, mouth: `<path class="mouth" d="M114 112 q7 9 14 1 q7 8 14 -1" fill="none" stroke="${K}" stroke-width="4.5" stroke-linecap="round"/>` },
    grin: { eyes: `<path d="M98 84 L116 89 M158 84 L140 89" stroke="${K}" stroke-width="5.5" stroke-linecap="round"/>${dots(98, 4.5)}<circle cx="111" cy="96" r="1.6" fill="#fff"/><circle cx="149" cy="96" r="1.6" fill="#fff"/>`,
      mouth: `<path class="mouth" d="M113 113 Q128 128 143 113Z" fill="#fff" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><path d="M118 117 H138 M123 115 V122 M128 115 V124 M133 115 V122" stroke="${K}" stroke-width="1.6" fill="none"/>` },
    smug: { eyes: `<path d="M100 93 h16 M140 93 h16" stroke="${K}" stroke-width="5" stroke-linecap="round"/><path d="M103 94 q5 7 10 0Z M143 94 q5 7 10 0Z" fill="${K}"/>`, mouth: `<path class="mouth" d="M118 115 q8 5 18 -3" fill="none" stroke="${K}" stroke-width="4.5" stroke-linecap="round"/>` },
    sheep: { eyes: `<path d="M99 86 L115 82 M157 86 L141 82" stroke="${K}" stroke-width="5" stroke-linecap="round"/>${dots(98, 4.5)}`, mouth: `<path class="mouth" d="M117 116 q3.5 -4 7 0 q3.5 4 7 0 q3.5 -4 7 0" fill="none" stroke="${K}" stroke-width="4" stroke-linecap="round"/>`,
      extra: `<path d="M176 70 C170 80 170 86 176 88 C182 86 182 80 176 70Z" fill="#9fd8f5" stroke="#3b8fc8" stroke-width="2.5" stroke-linejoin="round"/>` },
    snore: { eyes: `<path d="M101 95 q7 5 14 0 M141 95 q7 5 14 0" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/>`, mouth: `<ellipse class="mouth" cx="128" cy="118" rx="5" ry="6" fill="#a8323f" stroke="${K}" stroke-width="3.5"/>` }
  });
  /* หน้าแบบขยับได้ (ฉากเล็ก MKCat.mood / tier) · คิ้วอยู่นอก .eyeC (กระพริบตาแล้วคิ้วไม่ยุบตาม) */
  Object.assign(FACE, {
    mad1: { eyes: `<path d="M102 96 a6.5 6.5 0 0 0 13 0Z M141 96 a6.5 6.5 0 0 0 13 0Z" fill="${K}"/><path d="M100 96 h17 M139 96 h17" stroke="${K}" stroke-width="4" stroke-linecap="round"/>`,
      mouth: `<path class="mouth" d="M118 121 q4 -5 9 -4 q6 1 11 4" fill="none" stroke="${K}" stroke-width="4.5" stroke-linecap="round"/>`,
      extra: `<g class="brow"><path d="M96 80 Q107 82 118 90 M160 80 Q149 82 138 90" fill="none" stroke="${K}" stroke-width="6" stroke-linecap="round"/></g><g class="vein">${vein(90, 68, 1.25)}</g>` },
    mad2: { rise: '#ec6a5c', blush: '#d9473d', eyes: dots(100, 4.6) + `<circle cx="111" cy="98" r="1.4" fill="#fff"/><circle cx="149" cy="98" r="1.4" fill="#fff"/>`,
      mouth: `<g class="mouth grit"><path d="M112 115 h32 a5 5 0 0 1 5 5 v3 a5 5 0 0 1 -5 5 h-32 a5 5 0 0 1 -5 -5 v-3 a5 5 0 0 1 5 -5Z" fill="#fff" stroke="${K}" stroke-width="3.6" stroke-linejoin="round"/><path d="M108 121.5 h40 M120 116 v11 M128 116 v11 M136 116 v11" stroke="${K}" stroke-width="1.8" fill="none"/></g>`,
      extra: `<g class="brow"><path d="M94 79 L118 92 M162 79 L138 92" stroke="${K}" stroke-width="7" stroke-linecap="round"/></g><g class="vein">${vein(90, 66, 1.45)}</g><g class="vein v2">${vein(170, 70, 1.05)}</g>` },
    cop: { eyes: `<path d="M102 98 a6 5.5 0 0 0 12 0Z" fill="${K}"/><path d="M100 98 h16" stroke="${K}" stroke-width="4.5" stroke-linecap="round"/><ellipse cx="148" cy="98" rx="6" ry="7" fill="${K}"/><circle cx="150" cy="95" r="2.2" fill="#fff"/>`,
      mouth: `<path class="mouth" d="M116 120 q8 3 15 -1" fill="none" stroke="${K}" stroke-width="4.5" stroke-linecap="round"/>`,
      extra: `<path d="M97 88 L118 91" stroke="${K}" stroke-width="6" stroke-linecap="round"/><g class="brow cb"><path d="M138 82 Q148 70 161 77" fill="none" stroke="${K}" stroke-width="6" stroke-linecap="round"/></g>
        <path d="M140 121 C150 132 156 140 150 150" fill="none" stroke="#e0b23a" stroke-width="2.4"/><g transform="rotate(-14 142 119)"><rect x="132" y="113" width="22" height="11" rx="5" fill="#c9d1d6" stroke="${K}" stroke-width="3"/><circle cx="148" cy="118.5" r="2.4" fill="${K}"/></g>` },
    hib: { eyes: `<path d="M101 96 q7 5 14 0 M141 96 q7 5 14 0" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/>`, mouth: `<path class="mouth" d="M122 116 q6 4 12 0" fill="none" stroke="${K}" stroke-width="4" stroke-linecap="round"/>`,
      extra: `<g class="bub"><circle cx="141" cy="111" r="8.5" fill="#d6efff" fill-opacity=".9" stroke="#5aa6dc" stroke-width="2.5"/><circle cx="138" cy="108" r="2.4" fill="#fff"/></g>` }
  });
  const FX = FACE[o.face] || null;
  /* 😡 หน้าแดงขึ้นจากคางถึงหน้าผาก (แดงเฉพาะหน้า + หู) · ควันพุ่งจากปลายหูสองข้าง (อยู่ในหัว ขยับตามหัว) */
  const rid = FX && FX.rise ? 'mkr' + (++MKID) : '';
  const rise = rid ? `<clipPath id="${rid}c"><ellipse cx="128" cy="94" rx="58" ry="44"/></clipPath><linearGradient id="${rid}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${FX.rise}" stop-opacity="0"/><stop offset=".22" stop-color="${FX.rise}" stop-opacity=".8"/><stop offset="1" stop-color="${FX.rise}" stop-opacity=".95"/></linearGradient>
      <g clip-path="url(#${rid}c)"><rect class="rise" x="64" y="34" width="128" height="140" fill="url(#${rid}g)"/></g>` : '';
  const earFl = d => o.flushEar ? `<path class="fl-ear" d="${d}" fill="${(FX && FX.rise) || '#ec6a5c'}" fill-opacity=".8"/><path d="${d}" fill="none" stroke="${K}" stroke-width="7" stroke-linejoin="round"/>` : '';
  const cloud = `<g class="pf"><g fill="none" stroke="#9aa2a7" stroke-width="4.5">${[[-8, 2, 7], [0, -5, 9], [8, 2, 7], [0, 6, 6.5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g><g fill="#f4f5f6">${[[-8, 2, 7], [0, -5, 9], [8, 2, 7], [0, 6, 6.5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g><path d="M-4 -8 q3 -3 7 -2" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/></g>`;
  const stub = cloud.replace('class="pf"', 'class="stb"');   // ก้อนควันที่ปลายหูตลอด = ควันพุ่งออกจากหูจริง ไม่ลอยมาจากไหน
  const steam = o.steam ? `<g class="steam l" transform="translate(74 32)">${cloud + cloud + cloud + stub}</g><g class="steam r" transform="translate(182 32)">${cloud + cloud + cloud + stub}</g>` : '';
  const mode =two ? 'both' : L ? (o.inArm ? 'tool' : 'hold') : 'beckon';

  /* แขนซ้ายยก (มุมมองคนดู): ปลายแขนตั้ง ข้อศอกล่างซ้าย ต้นแขนวิ่งเข้าไหล่ใต้คอปก · ปกติ = กล้ามแน่นไม่เกร็ง · เกร็ง (.aF) โชว์ตอนเพิ่มพลัง */
  const RLX = 'M18 66 C15 78 12 90 11 102 C7 114 4 128 7 142 C9 152 13 160 18 165 C20 174 26 181 36 183 C46 191 64 192 76 186 C82 183 86 183 92 182 C102 180 112 168 112 152 C112 138 104 129 94 128 C90 127 87 128 85 130 C80 121 70 119 60 124 C55 126 51 130 48 135 C55 124 59 112 59 100 C59 88 57 76 56 66 C56 50 18 50 18 66Z';
  const FLX = 'M18 66 C15 78 12 90 11 102 C7 114 4 128 7 142 C9 152 13 160 18 165 C20 174 26 181 36 183 C46 191 64 192 76 186 C82 183 86 183 92 182 C102 180 112 168 112 152 C112 138 104 129 94 128 C90 127 87 128 85 130 C81 117 72 109 62 110 C55 111 50 118 47 127 C55 116 59 106 59 96 C59 86 57 76 56 66 C56 50 18 50 18 66Z';
  /* มัดกล้ามแขนยก: ปลายแขนด้านนอก (brachioradialis) · ด้านใน (flexor) · ศอก · ไตรเซ็ปส์ด้านล่าง · ไหล่ (deltoid) · ไบเซ็ปส์ด้านบน */
  const armShade = `<path d="M11 102 C7 114 4 128 7 142 C9 152 13 160 18 165 C16 152 15 140 16 128 C16 118 14 110 11 102Z M36 183 C46 191 64 192 76 186 C64 185 48 183 36 183Z M92 182 C102 180 112 168 112 152 C108 164 101 172 92 176Z M86 141 C82 150 84 162 94 172 C92 160 92 150 96 142Z M41 136 C36 127 33 118 32 110 C36 118 40 126 46 133Z" ${S1}/>
        <path d="M47 92 C49 84 50 77 50 72 C53 80 53 88 49 96Z M98 150 C104 150 108 156 108 162 C104 158 100 156 97 156Z M20 120 C18 112 17 104 18 96 C20 104 21 112 22 120Z" ${HL}/>`;
  const armLines = (b) => ln(`${b} M86 141 C82 150 84 162 94 172 M41 136 C36 127 33 118 32 110 M15 154 C17 162 21 167 27 170`, 4.2);
  const relaxIn = `${fur(RLX)}${armShade}
        <path d="M50 141 C58 152 70 156 80 154 C68 161 54 157 50 141Z" ${S1}/><path d="M48 135 C51 130 55 126 60 124 C55 129 52 133 51 140Z" ${S2}/>
        <path d="M58 128 C66 123 76 123 82 127 C74 126 66 128 60 131Z" ${HL}/>
        <path d="${RLX}" fill="none" stroke="${K}" stroke-width="7" stroke-linejoin="round"/>
        ${armLines('M50 141 C58 152 70 156 80 154')}`;
  let flexIn = `${fur(FLX)}${armShade}
        <path d="M48 136 C56 151 70 157 80 155 C66 164 50 158 48 136Z M47 127 C50 119 55 113 61 111 C55 117 51 124 50 134Z" ${S2}/>
        <path d="M56 120 C62 114 72 112 80 116 C72 116 64 118 58 124Z" ${HL}/>
        <path d="${FLX}" fill="none" stroke="${K}" stroke-width="7" stroke-linejoin="round"/>
        ${armLines('M48 136 C56 151 70 157 80 155')}`;
  const flex2 = o.arms === 'flex2';   // รูปนิ่ง: เบ่งสองแขน
  /* o.pump = วินาที: เบ่งเป็นจังหวะ (มอร์ฟรูปแขนคลาย ↔ เบ่ง ด้วย SMIL ใช้ได้ทั้ง Safari/Chrome) · เงาสลับตาม */
  const pumpIn = !(o.pump > 0) ? '' : (() => {
    const kt = 'keyTimes="0;.3;.58;1" calcMode="spline" keySplines=".45 0 .2 1;0 0 1 1;.45 0 .55 1" dur="' + o.pump + 's" repeatCount="indefinite"';
    const mo = (a, b) => `<animate attributeName="d" values="${a};${b};${b};${a}" ${kt}/>`, op = v => `<animate attributeName="opacity" values="${v}" ${kt}/>`;
    const bR = 'M50 141 C58 152 70 156 80 154', bF = 'M48 136 C56 151 70 157 80 155';
    return `<path class="fur" d="${RLX}" fill="${W}" stroke="${K}" stroke-width="7" stroke-linejoin="round">${mo(RLX, FLX)}</path>${armShade}
        <g>${op('1;0;0;1')}<path d="M50 141 C58 152 70 156 80 154 C68 161 54 157 50 141Z" ${S1}/><path d="M48 135 C51 130 55 126 60 124 C55 129 52 133 51 140Z" ${S2}/></g>
        <g opacity="0">${op('0;1;1;0')}<path d="M48 136 C56 151 70 157 80 155 C66 164 50 158 48 136Z M47 127 C50 119 55 113 61 111 C55 117 51 124 50 134Z" ${S2}/></g>
        <path d="${RLX}" fill="none" stroke="${K}" stroke-width="7" stroke-linejoin="round">${mo(RLX, FLX)}</path>
        ${ln('M86 141 C82 150 84 162 94 172 M41 136 C36 127 33 118 32 110 M15 154 C17 162 21 167 27 170', 4.2)}<path d="${bR}" fill="none" stroke="${K}" stroke-width="4.2" stroke-linecap="round">${mo(bR, bF)}</path>`;
  })();
  if (pumpIn && flex2) flexIn = pumpIn;
  const raised = o.flex || flex2 ? `<g>${flexIn}</g>` : `<g class="aR">${relaxIn}</g>
      <g class="aF">${flexIn}</g>`;
  const openPaw = `${fur('M12 48 C10 28 22 20 38 20 C56 20 64 30 64 48 C64 58 60 64 57 70 L18 70 C15 64 12 58 12 48Z')}
        <path class="fur-s" d="M20 70 H55" stroke="${W}" stroke-width="8"/>
        <g fill="#f59a8b"><path d="M38 46 C46 46 52 53 50 59 C48 64 43 62 38 62 C33 62 28 64 26 59 C24 53 30 46 38 46Z"/><ellipse cx="22.5" cy="43" rx="4" ry="5.2" transform="rotate(-22 22.5 43)"/><ellipse cx="32" cy="34.5" rx="4" ry="5.4" transform="rotate(-8 32 34.5)"/><ellipse cx="44" cy="34.5" rx="4" ry="5.4" transform="rotate(8 44 34.5)"/><ellipse cx="53.5" cy="43" rx="4" ry="5.2" transform="rotate(22 53.5 43)"/></g>`;
  /* อุ้งมือกำ: นิ้ว 3 นิ้วซ้อนกันด้านซ้ายพาดหน้าของ (ของที่ถือผ่านใต้นิ้วที่ x−12) · f = กลับด้าน */
  const hand = (x, y, k, f) => `<g transform="translate(${x} ${y}) scale(${f ? -k : k} ${k})"><ellipse class="fur" cx="3" cy="0" rx="17" ry="18.5" fill="${W}" stroke="${K}" stroke-width="${(6.5 / k).toFixed(2)}"/>
        <path d="M18 -7 C21 6 15 17 3 19 C13 11 17 2 18 -7Z" ${S1}/>${[[-12, -11.5], [-14.5, 0], [-12, 11.5]].map(([a, b]) => `<ellipse class="fur" cx="${a}" cy="${b}" rx="8.2" ry="6.8" fill="${W}" stroke="${K}" stroke-width="${(5 / k).toFixed(2)}"/>`).join('')}</g>`;
  const fistL = `<path class="fur-s" d="M22 60 H54" stroke="${W}" stroke-width="10"/>${hand(40, 44, 1.2)}`;

  /* แขนลง ไปจับของหน้าอก (ซ้าย · ขวาใช้กลับด้าน) */
  const LOW = 'M110 146 C92 142 72 146 62 158 C57 164 55 170 55 176 C50 186 49 202 55 214 C58 222 64 227 72 228 L84 204 C80 198 78 192 79 184 C80 176 86 168 96 166 C102 162 106 156 110 146Z';
  const lowArm = `${fur(LOW)}<path d="M55 178 C50 188 49 202 55 214 C58 222 64 227 72 228 C62 218 58 206 58 194 C58 186 57 182 55 178Z M57 177 C67 171 78 168 90 168 C78 172 67 177 60 183Z" ${S1}/>
      <path d="M70 154 C78 150 88 149 96 151 C88 152 80 155 73 159Z" ${HL}/>
      <path d="${LOW}" fill="none" stroke="${K}" stroke-width="7" stroke-linejoin="round"/>${ln('M57 177 C67 171 78 168 90 168', 4.2)}`;

  /* แขนขวา (คนดู) ห้อยข้างตัว ข้อศอกพับ มือกำของด้านขวาล่าง */
  const RA = 'M150 148 C160 144 170 144 178 147 C194 150 206 158 208 172 C209 178 207 182 205 186 C208 194 208 204 204 214 L186 214 C183 206 180 198 175 192 C170 184 160 176 152 172 C150 171 148 170 146 169Z';
  const rArm = `${fur(RA)}<path d="M205 187 C196 183 188 175 183 164 C190 172 198 178 208 179Z M205 188 C208 196 208 206 204 214 C201 204 201 196 205 188Z" ${S1}/>
      <path d="M176 151 C186 151 196 156 200 164 C192 159 184 157 177 157Z" ${HL}/>
      <path d="${RA}" fill="none" stroke="${K}" stroke-width="7" stroke-linejoin="round"/>${ln('M205 187 C196 183 188 175 183 164', 4.2)}`;
  const grip = hand(206, 210, 1.1);
  const coin = o.noCoin ? '' : `<g class="coin"><circle cx="170" cy="208" r="25" fill="#e5a93b" stroke="${K}" stroke-width="6"/><circle cx="170" cy="208" r="17" fill="none" stroke="#b9821f" stroke-width="2.5"/>
        <text x="169" y="219" text-anchor="middle" font-size="30" font-weight="800" fill="${K}" font-family="Anuphan,sans-serif">฿</text>
        <path class="shine" d="M155 193 l6 -3 l-12 34 l-6 3Z" fill="#fff3c4" opacity=".9"/></g>`;

  const left = two ? `<g class="arm">${o.uni ? POL_ARM + POL_PATCH + POL_RANK : lowArm}<g class="paw"></g></g>`
    : `<g class="arm">${L && L.m === 'shoulder' ? L.a : ''}${raised}${L && L.m !== 'shoulder' ? L.a : ''}<g class="paw">${L ? fistL : openPaw}</g>${L ? L.b : ''}</g>`;
  const right = flex2 ? `<g class="armR">${mir(`<g>${flexIn}</g><g>${openPaw}</g>`)}</g>` : two ? `<g class="armR">${mir(o.uni ? POL_ARM + POL_RANK : lowArm)}</g>`
    : `<g class="armR">${rArm}${H ? H.a : coin}${grip}${H ? H.b : ''}</g>`;
  const hold = two ? `<g class="hold">${H.a}<g class="hL">${hand(80, 212, 1.05, true)}</g>${hand(176, 212, 1.05)}${H.b}</g>` : '';

  return `<g class="kit am-${mode}">
    <g class="tail"><path d="${o.uni ? 'M150 240 C222 252 248 212 232 184' : 'M196 238 C232 238 246 206 232 184'}" fill="none" stroke="${K}" stroke-width="20" stroke-linecap="round"/>
      <path class="fur-s" d="${o.uni ? 'M150 240 C222 252 248 212 232 184' : 'M196 238 C232 238 246 206 232 184'}" fill="none" stroke="${W}" stroke-width="11" stroke-linecap="round"/>
      <path d="M236 196 C236 190 234 186 232 184" fill="none" stroke="#e7a83e" stroke-width="11" stroke-linecap="round"/></g>
    ${o.uni ? POL_LEGS + '<g class="body">' + POL_BODY + '</g>' : `<g class="body">
      <path class="fur" d="M68 250 C72 234 73 224 67 210 C58 188 62 160 92 146 L166 146 C196 160 198 188 189 210 C183 224 184 234 188 250Z" fill="${W}" stroke="${K}" stroke-width="7" stroke-linejoin="round"/>
      <path d="M68 250 C72 234 73 224 67 210 C60 194 62 176 72 164 C72 184 78 200 84 214 C88 228 88 240 86 250Z M188 250 C184 234 183 224 189 210 C194 196 194 180 186 168 C186 188 180 202 174 216 C169 228 169 240 170 250Z" ${S1}/>
      <g class="pec"><path d="M100 178 C106 188 116 191 125 186 L125 192 C114 196 104 190 100 182Z M156 178 C150 188 140 191 131 186 L131 192 C142 196 152 190 156 182Z M110 166 C114 174 116 180 116 188 C112 182 110 174 108 168Z" ${S1}/>
        <path d="M128 166 V188" stroke="#785a28" stroke-opacity=".3" stroke-width="3" stroke-linecap="round"/>
        <path d="M104 172 C108 166 116 166 120 170 C114 169 109 171 106 176Z M152 172 C148 166 140 166 136 170 C142 169 147 171 150 176Z" ${HL}/>
        ${ln('M100 178 C106 188 116 191 125 186 M156 178 C150 188 140 191 131 186', 4.2)}</g>
      <g class="abs" fill="#c58a55" fill-opacity=".62">${[[205, 17, 4], [221, 16, 3.8], [236, 14, 3.4]].map(([y, w, t]) => [-1, 1].map(d => `<path d="M${128 + d * 1.5} ${y} C${128 + d * w * .4} ${y + 3} ${128 + d * w * .82} ${y + 2} ${128 + d * (w + 1)} ${y - 6} C${128 + d * w * .76} ${y - 1.5} ${128 + d * w * .4} ${y - t + 1.5} ${128 + d * 1.5} ${y - t}Z"/>`).join('')).join('')}<path d="M128 193 Q130 212 128.4 249 Q126 212 128 193Z"/><path d="M106 196 C102 212 104 230 113 246 C106 230 104 212 106 196Z M150 196 C154 212 152 230 143 246 C150 230 152 212 150 196Z" stroke="#c58a55" stroke-opacity=".62" stroke-width="1.6"/></g>
    </g>`}
    <g class="tuft"><path class="fur" d="M90 60 L94 22 L110 44 L120 4 L132 40 L148 12 L156 58Z" fill="${W}" stroke="${K}" stroke-width="6.5" stroke-linejoin="round"/></g>
    ${left}
    ${right}
    <g class="head">
      <g class="earL"><path class="fur" d="M72 82 L72 32 L110 54Z" fill="${W}" stroke="${K}" stroke-width="7" stroke-linejoin="round"/>${earFl('M72 82 L72 32 L110 54Z')}<path d="M80 66 L80 46 L98 56Z" fill="#f2a58e"/></g>
      <g class="earR"><path d="M146 54 L184 32 L184 82Z" fill="#f2a93b" stroke="${K}" stroke-width="7" stroke-linejoin="round"/>${earFl('M146 54 L184 32 L184 82Z')}<path d="M158 56 L176 46 L176 66Z" fill="#f2a58e"/></g>
      <ellipse class="fur" cx="128" cy="94" rx="58" ry="44" fill="${W}"/>${FX && FX.tint ? `<ellipse cx="128" cy="94" rx="58" ry="44" fill="${FX.tint}"/>` : ''}${rise}
      <path d="M140 51 C160 50 180 64 186 86 C164 90 145 74 140 51Z" fill="#f2a93b"/><path d="M104 54 C102 66 107 71 116 71 C125 68 125 58 121 50Z" fill="#8a4a26"/>
      <ellipse cx="128" cy="94" rx="58" ry="44" fill="none" stroke="${K}" stroke-width="7"/>
      <path d="M80 110 q10 20 34 26" fill="none" stroke="${SH}" stroke-width="6" stroke-linecap="round"/>
${FX ? `      <g class="eyes"><g class="eyeC">${FX.eyes}</g></g>
      <circle class="blush" cx="96" cy="110" r="8" fill="${FX.blush || '#f6bfb1'}"/><circle class="blush" cx="160" cy="110" r="8" fill="${FX.blush || '#f6bfb1'}"/>
      <path d="M123 104 h10 l-5 6Z" fill="${K}" stroke="${K}" stroke-width="2" stroke-linejoin="round"/>${FX.mouth}${FX.extra || ''}
` : `      <g class="eyes">
        <g class="eyeC"><path d="M101 94 q7 -9 14 0 M141 94 q7 -9 14 0" fill="none" stroke="${K}" stroke-width="5.5" stroke-linecap="round"/></g>
        <g class="eyeO"><path d="M100 90 l16 4 M156 90 l-16 4" stroke="${K}" stroke-width="5" stroke-linecap="round"/><ellipse cx="108" cy="99" rx="6" ry="7" fill="${K}"/><ellipse cx="148" cy="99" rx="6" ry="7" fill="${K}"/><circle cx="110" cy="96" r="2.2" fill="#fff"/><circle cx="150" cy="96" r="2.2" fill="#fff"/></g>
        <g class="eyeS"><path d="M101 96 h14 M141 96 h14" stroke="${K}" stroke-width="5" stroke-linecap="round"/></g>
        <g class="eyeW"><circle cx="108" cy="96" r="9" fill="${K}"/><circle cx="148" cy="96" r="9" fill="${K}"/><circle cx="111" cy="92" r="3.4" fill="#fff"/><circle cx="151" cy="92" r="3.4" fill="#fff"/><circle cx="105" cy="100" r="1.6" fill="#fff"/><circle cx="145" cy="100" r="1.6" fill="#fff"/></g>
      </g>
      <circle class="blush" cx="96" cy="110" r="8" fill="#f6bfb1"/><circle class="blush" cx="160" cy="110" r="8" fill="#f6bfb1"/>
      <path d="M123 104 h10 l-5 6Z" fill="${K}" stroke="${K}" stroke-width="2" stroke-linejoin="round"/>
      <path class="mouth" d="M116 112 q6 8 12 0 q6 8 12 0" fill="none" stroke="${K}" stroke-width="4.5" stroke-linecap="round"/>
      <ellipse class="yawn" cx="128" cy="118" rx="6" ry="8" fill="#b23a48" stroke="${K}" stroke-width="3"/>
      <g class="mouthO"><path d="M115 111 Q128 133 141 111Z" fill="#a8323f" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><path d="M121 121 Q128 128 135 121 Q128 124 121 121Z" fill="#f4a0a8"/></g>
`}      <g class="whisk"><path d="M76 100 h20 M78 108 l18 -2 M160 100 h20 M160 106 l18 2" stroke="${K}" stroke-width="3.5" stroke-linecap="round"/></g>
      ${o.hat || ''}${steam}
    </g>
    <g class="collar"><path d="M86 134 Q128 150 170 134" fill="none" stroke="${K}" stroke-width="19" stroke-linecap="round"/><path d="M86 134 Q128 150 170 134" fill="none" stroke="#d9402f" stroke-width="10" stroke-linecap="round"/>${o.uni ? POL_NECK : ''}
      <g class="bell"><circle cx="128" cy="152" r="13" fill="#e5a93b" stroke="${K}" stroke-width="5"/><path d="M121 152 h14" stroke="${K}" stroke-width="4" stroke-linecap="round"/></g></g>
    ${hold}
  </g>`;
}
/* ของในมือซ้ายตามท่า (พิกัดของตัวแมว · ด้ามอยู่หลังกำปั้นซ้ายที่ (38,46)) */
const IN_ARM = {
  fish: () => `<!--m:raise--><path d="M42 51 L-100 -30" stroke="#7a5230" stroke-width="7" stroke-linecap="round"/><path d="M-100 -30 L-60 -7" stroke="#a87b4f" stroke-width="4" stroke-linecap="round"/>
    <g transform="translate(4 30)"><circle r="8" fill="#cfd5d8" stroke="${K}" stroke-width="3"/><circle r="2.5" fill="${K}"/><path d="M0 0 L-5 9" stroke="${K}" stroke-width="3" stroke-linecap="round"/></g>
    <g class="hook"><path class="line" d="M-100 -30 V236" stroke="${K}" stroke-width="2.2"/><g class="bob"><circle cx="-100" cy="236" r="9" fill="#e8503a" stroke="${K}" stroke-width="3"/><path d="M-109 236h18" stroke="#fff" stroke-width="3"/>
    <g class="prize"><g transform="translate(-100 268)"><g class="cv">${DRAW.coin(16)}</g></g></g></g></g>`,
  detective: () => `<!--m:raise--><path d="M40 46 L-28 86" stroke="#7a5230" stroke-width="11" stroke-linecap="round"/><path d="M40 46 L-28 86" stroke="#a8743d" stroke-width="4" stroke-linecap="round"/><circle cx="-50" cy="100" r="28" fill="rgba(159,208,236,.35)" stroke="${K}" stroke-width="6"/><path d="M-64 88 q8 -8 18 -8" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".9"/>`,
  write: () => `<!--m:raise--><g transform="translate(-28 74) rotate(64)"><path d="M-6 -12 L-6 -70 L6 -70 L6 -12Z" fill="#f7c948" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><path d="M0 -14 V-68" stroke="#e0a63a" stroke-width="3"/><path d="M-6 -70 h12 v-8 a3 3 0 0 0 -3 -3 h-6 a3 3 0 0 0 -3 3Z" fill="#f08a96" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><path d="M-6 -12 L0 0 L6 -12Z" fill="#f3d9b1" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><path d="M-2 -4 L0 0 L2 -4Z" fill="${K}"/></g>`,
  magic: () => `<!--m:raise--><g class="wand"><path d="M48 36 L-40 110" stroke="${K}" stroke-width="8" stroke-linecap="round"/><path d="M-28 100 L-40 110" stroke="#fff" stroke-width="6" stroke-linecap="round"/></g>`
};
/* ของบนหัว (ขยับตามหัว) */
const party = (c1, c2) => `<g class="hat"><path d="M104 56 L126 -10 L150 52Z" fill="${c1}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/><path d="M110 40 L144 34 M116 20 L138 16" stroke="${c2}" stroke-width="7"/><circle cx="126" cy="-12" r="10" fill="${c2}" stroke="${K}" stroke-width="4"/><path d="M104 56 Q126 64 150 52" fill="none" stroke="${c2}" stroke-width="5"/></g>`;
/* 🧑‍🚀 หมวกอวกาศ (พิกัดหัวแมว · ขยับไปกับหัว): ครอบหูทั้งสองข้าง ขอบล่างเป็นวงแหวนคอ */
const HELM = `<g class="helm"><circle cx="128" cy="90" r="86" fill="rgba(200,230,250,.24)" stroke="${K}" stroke-width="6"/><path d="M72 42 Q98 12 136 10" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round" opacity=".85"/><path d="M196 116 Q192 138 178 152" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".5"/><path d="M60 166 Q128 194 196 166 L198 180 Q128 212 58 180Z" fill="#cfd5d8" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><path d="M76 180 Q128 200 180 180" fill="none" stroke="#9aa2a7" stroke-width="3"/></g>`;
const HAT = {
  santa: () => `<g class="hat"><path d="M60 80 C54 22 118 -8 172 12 C204 24 218 56 214 90 C208 72 198 62 186 60 L192 80 Q128 44 60 80Z" fill="#cf2e2e" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M96 22 C124 8 158 10 182 26" fill="none" stroke="#e8564f" stroke-width="6" stroke-linecap="round"/><path d="M190 64 C200 70 206 78 210 86" fill="none" stroke="#a82424" stroke-width="4" stroke-linecap="round"/>
    <circle cx="213" cy="94" r="13" fill="#fff" stroke="${K}" stroke-width="5"/><circle cx="209" cy="90" r="4" fill="#e9eef0"/>
    <path d="M62 80 Q128 44 194 80" fill="none" stroke="${K}" stroke-width="26" stroke-linecap="round"/><path d="M62 80 Q128 44 194 80" fill="none" stroke="#fff" stroke-width="18" stroke-linecap="round"/><path d="M80 70 q6 -4 12 -3 M122 60 q6 -2 12 0 M164 66 q6 1 10 5" fill="none" stroke="#dfe5e8" stroke-width="3" stroke-linecap="round"/></g>`,
  newyear: () => party('#6b4fe0', '#f7c948'), bday: () => party('#ff6f91', '#7fd1ff'),
  halloween: () => `<g class="hat"><path d="M48 60 Q128 30 208 60 Q128 80 48 60Z" fill="#3a2d4f" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><path d="M90 56 C96 20 112 -8 150 -18 C160 -20 170 -14 172 -6 C156 -10 140 6 160 54Z" fill="#3a2d4f" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M92 46 Q126 38 162 44 L162 54 Q126 48 92 56Z" fill="#7b4fb3" stroke="${K}" stroke-width="3"/><rect x="118" y="40" width="16" height="14" rx="2" fill="none" stroke="#f2c14e" stroke-width="4"/></g>`,
  valentine: () => '', father: () => ''
};
/* ของเทศกาล · บอกท่าแขนด้วย <!--m:ท่า--> (ดูหัว catSVG) · มือขวากำที่ (204,210) ของผ่านใต้นิ้วที่ x≈191 · กำปั้นซ้ายที่ยก (40,44) ของผ่านใต้นิ้วที่ x≈24 · สองมือหน้าอก (92,214) (164,214) นิ้วที่ x≈105 / 151 */
const HELD = {
  water: () => `<!--m:fist2--><g class="gun"><g class="stream"><path d="M248 190 q30 -6 52 14" fill="none" stroke="#7cc4f2" stroke-width="7" stroke-linecap="round" stroke-dasharray="14 10"/></g>
    <path d="M84 198 L82 234 H100 L102 198Z" fill="#2f9447" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M78 180 h152 a8 8 0 0 1 8 8 v6 a8 8 0 0 1 -8 8 h-152 a6 6 0 0 1 -6 -6 v-10 a6 6 0 0 1 6 -6Z" fill="#3fbf5a" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M84 186 h138" stroke="#7fdc8f" stroke-width="3" stroke-linecap="round"/>
    <rect x="236" y="185" width="12" height="12" rx="3" fill="#ff8a1f" stroke="${K}" stroke-width="4"/>
    <path d="M150 180 C148 160 156 152 170 152 H190 C204 152 210 160 208 180Z" fill="rgba(120,200,250,.6)" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><path d="M152 168 H206 V178 H152Z" fill="#4aa8e8" opacity=".8"/><path d="M158 160 q8 -4 16 -3" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"/>
    <rect x="176" y="146" width="12" height="7" rx="2" fill="#ff8a1f" stroke="${K}" stroke-width="3"/>
    <rect x="148" y="201" width="44" height="14" rx="6" fill="#ff8a1f" stroke="${K}" stroke-width="4.5"/><path d="M158 203 v10 M168 203 v10 M178 203 v10" stroke="#c4600f" stroke-width="2.5"/></g>`,
  angpao: () => `<!--m:grip--><g class="swing" style="transform-box:view-box;transform-origin:191px 210px"><g transform="rotate(-12 192 212)"><rect x="148" y="154" width="44" height="58" rx="4" fill="#d32a2a" stroke="${K}" stroke-width="5"/><rect x="153" y="159" width="34" height="48" rx="2" fill="none" stroke="#f2c14e" stroke-width="2.5"/>
    <path d="M148 156 L170 176 L192 156" fill="#b51f1f" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><circle cx="170" cy="176" r="9" fill="#f2c14e" stroke="${K}" stroke-width="3"/>
    <text x="170" y="202" text-anchor="middle" font-size="17" font-weight="700" fill="#f2c14e" font-family="serif">福</text></g></g>`,
  valentine: () => `<!--m:raise--><g class="rose" style="transform-box:view-box;transform-origin:24px 44px"><path d="M24 58 C20 34 12 14 4 -2" fill="none" stroke="#2f8a43" stroke-width="5" stroke-linecap="round"/>
    <path d="M15 20 q-18 0 -24 -11 q15 -3 24 9Z M10 8 q12 -10 20 -6 q-8 10 -20 8Z" fill="#3fa65a" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>
    <g transform="rotate(-14 2 -12) translate(-184 -146)"><path d="M168 138 C164 120 178 110 188 112 C200 110 210 122 204 138 C200 150 176 152 168 138Z" fill="#d81f3c" stroke="${K}" stroke-width="4.5"/><path d="M176 132 C178 122 192 118 196 128 C192 124 184 126 182 134 M186 140 C196 140 200 132 198 126" fill="none" stroke="#8e0f22" stroke-width="3" stroke-linecap="round"/><path d="M172 140 C176 150 196 152 202 140 L194 156 Q186 160 178 156Z" fill="#b8172f" stroke="${K}" stroke-width="3"/></g></g>`,
  father: () => `<!--m:grip--><g class="canna" style="transform-box:view-box;transform-origin:191px 210px"><path d="M191 240 C190 204 198 166 214 132" fill="none" stroke="#2f8a43" stroke-width="5" stroke-linecap="round"/>
    <path d="M196 182 C180 176 174 158 178 146 C190 156 195 168 196 182Z M201 166 C216 156 224 140 222 128 C210 138 204 150 201 166Z" fill="#3fa65a" stroke="${K}" stroke-width="3.5" stroke-linejoin="round"/>
    <g transform="translate(32 8)">${[-70, -35, 0, 35, 70].map(r => `<path d="M182 120 C172 108 172 94 182 88 C192 94 192 108 182 120Z" fill="#f7d23e" stroke="${K}" stroke-width="3" transform="rotate(${r} 182 120)"/>`).join('')}
    <path d="M182 120 C178 110 180 100 184 96" stroke="#e08a1e" stroke-width="3" fill="none"/><circle cx="182" cy="118" r="4" fill="#e08a1e"/></g></g>`,
  mother: () => `<!--m:raise--><g class="mal" style="transform-box:view-box;transform-origin:22px 50px"><path d="M22 50 C4 60 2 98 14 112 M22 50 C40 60 42 98 30 112" fill="none" stroke="#3f9b5a" stroke-width="2"/>
    ${Array.from({ length: 15 }, (_, i) => { const t = i / 14, a = Math.PI * (0.12 + 1.76 * t), x = 22 - 17 * Math.sin(a), y = 84 - 32 * Math.cos(a); return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="4.6" ry="5.8" fill="#fffef4" stroke="${K}" stroke-width="2.2"/>`; }).join('')}
    <circle cx="22" cy="118" r="7" fill="#e0344a" stroke="${K}" stroke-width="3"/><path d="M18 125 l-3 7 M22 126 v8 M26 125 l3 7" stroke="#f7d23e" stroke-width="3.5" stroke-linecap="round"/></g>`,
  kinje: () => `<!--m:raise--><g class="flag" style="transform-box:view-box;transform-origin:24px 44px"><path d="M24 58 V-16" stroke="#8a5a2b" stroke-width="6" stroke-linecap="round"/><circle cx="24" cy="-19" r="5" fill="#e5a93b" stroke="${K}" stroke-width="2.5"/>
    <path d="M21 -12 L-40 6 L21 24Z" fill="#f7d23e" stroke="#d32a2a" stroke-width="5" stroke-linejoin="round"/><text x="0" y="12" text-anchor="middle" font-size="17" font-weight="800" fill="#d32a2a" font-family="Anuphan,sans-serif">เจ</text></g>`,
  halloween: () => `<!--m:grip--><g class="swing" style="transform-box:view-box;transform-origin:191px 210px"><path d="M146 196 C146 168 192 166 192 198" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/>
    <path d="M142 214 C142 196 156 190 169 192 C182 190 196 196 196 214 C196 230 184 238 169 237 C154 238 142 230 142 214Z" fill="#f08a24" stroke="${K}" stroke-width="5.5"/><path d="M161 192 C155 202 155 228 161 237 M177 192 C183 202 183 228 177 237" fill="none" stroke="#c4600f" stroke-width="3"/>
    <path d="M154 212 l6 -8 6 8Z M172 212 l6 -8 6 8Z M152 222 q17 11 34 0 l-5 5 -6 -4 -6 5 -6 -5 -6 4Z" fill="#3a1d05"/><path class="glow" d="M156 211 l4 -5 4 5Z M174 211 l4 -5 4 5Z" fill="#ffd34a"/></g>`,
  loy: () => `<!--m:palm2--><g><path d="M74 198 C80 226 176 226 182 198 L172 186 H84Z" fill="#6aa84f" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><path d="M84 204 C100 214 156 214 172 204" fill="none" stroke="#4f8a3a" stroke-width="3" stroke-linecap="round"/>
    ${[84, 98, 112, 126, 140, 154].map((x, i) => `<path d="M${x} 190 L${x + 9} ${i % 2 ? 164 : 168} L${x + 18} 190Z" fill="${i % 2 ? '#8bc34a' : '#4f9a3a'}" stroke="${K}" stroke-width="2.6" stroke-linejoin="round"/>`).join('')}
    <circle cx="96" cy="188" r="8" fill="#f7a21b" stroke="${K}" stroke-width="2.6"/><circle cx="162" cy="188" r="8" fill="#f7a21b" stroke="${K}" stroke-width="2.6"/><path d="M123 190 q5 -10 10 0 q-5 5 -10 0Z" fill="#b57edc" stroke="${K}" stroke-width="2"/>
    <path d="M108 186 V158 M114 186 V154" stroke="#a0522d" stroke-width="2.6"/><circle cx="108" cy="158" r="2.2" fill="#ff6a00"/><circle cx="114" cy="154" r="2.2" fill="#ff6a00"/>
    <rect x="142" y="164" width="8" height="23" rx="2" fill="#fff4d6" stroke="${K}" stroke-width="2.2"/><path class="flame" d="M146 164 q-6 -8 0 -16 q6 8 0 16Z" fill="#ffb02e" stroke="${K}" stroke-width="2.2"/>
    <g class="smoke"><path d="M108 150 q-4 -8 2 -14 M114 146 q4 -8 -2 -14" fill="none" stroke="#c9ced1" stroke-width="2.5" stroke-linecap="round"/></g></g>`,
  bday: () => `<!--m:palm2--><g><ellipse cx="128" cy="210" rx="56" ry="8" fill="#e8ecef" stroke="${K}" stroke-width="4.5"/><rect x="96" y="170" width="64" height="37" rx="8" fill="#fff0f4" stroke="${K}" stroke-width="5"/><path d="M96 182 q8 7 16 0 q8 7 16 0 q8 7 16 0 q8 7 16 0" fill="none" stroke="#ff6f91" stroke-width="5.5"/>
    <circle cx="108" cy="196" r="3" fill="#d81f3c"/><circle cx="122" cy="198" r="3" fill="#7fd1ff"/><circle cx="136" cy="196" r="3" fill="#d81f3c"/><circle cx="149" cy="198" r="3" fill="#7fd1ff"/>
    <rect x="145" y="154" width="7" height="16" rx="2" fill="#7fd1ff" stroke="${K}" stroke-width="2.2"/><path d="M146 159 l5 -3 M146 165 l5 -3" stroke="#fff" stroke-width="1.6"/><path class="flame" d="M148.5 154 q-6 -8 0 -15 q6 7 0 15Z" fill="#ffb02e" stroke="${K}" stroke-width="2.2"/></g>`,
  newyear: () => `<!--m:raise--><g class="held"><path d="M24 58 L44 -2" stroke="#8a8f94" stroke-width="5" stroke-linecap="round"/><g class="spark">${Array.from({ length: 12 }, (_, i) => `<path d="M0 0 L0 -${i % 2 ? 13 : 20}" stroke="${i % 3 ? '#f7c948' : '#fff2a8'}" stroke-width="3.5" stroke-linecap="round" transform="translate(45 -5) rotate(${i * 30})"/>`).join('')}</g></g>`,
  payday: () => `<!--m:shoulder--><g class="sack"><path d="M26 30 C4 28 -34 50 -38 92 C-40 120 -14 134 14 128 C26 125 30 110 28 92 C26 72 28 50 26 30Z" fill="#c8a26b" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M-30 98 C-28 114 -10 124 8 122 C-8 116 -22 108 -30 98Z" fill="#785a28" fill-opacity=".2"/>
    <text x="-12" y="102" text-anchor="middle" font-size="34" font-weight="800" fill="#7a5230" font-family="Anuphan,sans-serif">฿</text>
    <path d="M20 26 L12 8 C18 3 36 3 42 8 L34 26Z" fill="#b38d57" stroke="${K}" stroke-width="4.5" stroke-linejoin="round"/></g>`,
  santa: () => ''
};

const SCENE = {
  wave: () => `<g class="fall">${[[150, -6, 13, 'c1'], [232, -10, 11, 'c2'], [290, -4, 10, 'c3']].map(([x, y, r, c]) => `<g class="${c}" data-r="${r}"><g transform="translate(${x} ${y})"><g class="cv">${DRAW.coin(r)}</g></g></g>`).join('')}</g>`,
  fish: () => `<path class="water" d="M0 206 q18 -8 36 0 t36 0 t36 0 t36 0 V240 H0Z" fill="#9fd0ec" stroke="${K}" stroke-width="2"/>`,
  piggy: () => `<g class="pig"><ellipse cx="58" cy="182" rx="50" ry="38" fill="#f6b8c6" stroke="${K}" stroke-width="2.5"/><ellipse cx="14" cy="182" rx="10" ry="13" fill="#f39aae" stroke="${K}" stroke-width="2"/>
    <circle cx="11" cy="178" r="2" fill="${K}"/><circle cx="11" cy="187" r="2" fill="${K}"/><circle cx="34" cy="166" r="3.5" fill="${K}"/><path d="M70 140l10 -14 6 18" fill="#f39aae" stroke="${K}" stroke-width="2"/>
    <rect x="48" y="146" width="24" height="5" rx="2.5" fill="${K}"/><path d="M28 216v10M86 216v10" stroke="${K}" stroke-width="6" stroke-linecap="round"/><path d="M108 178q10 -6 6 6" fill="none" stroke="${K}" stroke-width="2"/></g>
    <g class="toss"><g transform="translate(120 70)"><g class="cv">${DRAW.coin(11)}</g></g></g>`,
  write: () => `<g class="book"><path d="M30 132 L18 226 M80 132 L92 226 M55 132 V218" stroke="#8a5a2b" stroke-width="5" stroke-linecap="round"/><rect x="10" y="34" width="90" height="100" rx="6" fill="#fff8e6" stroke="${K}" stroke-width="3"/><rect x="40" y="28" width="30" height="10" rx="3" fill="#b9bfba" stroke="${K}" stroke-width="2.5"/><path d="M18 34v100" stroke="#e8503a" stroke-width="2"/>
    ${[0, 1, 2, 3].map(i => `<path class="ln ln${i}" d="M26 ${58 + i * 18}h${[60, 50, 64, 44][i]}" stroke="#7a8a96" stroke-width="3.5" stroke-linecap="round" pathLength="1"/>`).join('')}</g>`,
  calc: () => `<g class="rcpt"><rect x="22" y="40" width="64" height="120" fill="#fff" stroke="${K}" stroke-width="2"/><path d="M30 60h40M30 76h48M30 92h30M30 108h44M30 124h36M30 140h46" stroke="#b9bfba" stroke-width="3"/></g>
    <g class="calc"><rect x="10" y="140" width="88" height="88" rx="10" fill="#4b5b67" stroke="${K}" stroke-width="2.5"/><rect x="20" y="150" width="68" height="20" rx="3" fill="#cfe7c8"/><text class="num" x="84" y="166" text-anchor="end" font-size="14" font-family="monospace" fill="${K}">1,250</text>
    ${[0, 1, 2].map(r => [0, 1, 2, 3].map(c => `<rect class="k k${(r * 4 + c) % 5}" x="${20 + c * 17}" y="${178 + r * 15}" width="13" height="11" rx="2" fill="#e8ece9"/>`).join('')).join('')}</g>`,
  rocket: () => `<g class="trail">${coin(150, 236, 7, 't1')}${coin(176, 236, 6, 't2')}${coin(204, 236, 7, 't3')}</g>
    <g class="rk"><g class="flame"><path d="M168 232q12 30 24 0q-12 10 -24 0Z" fill="#f7a23a" stroke="${K}" stroke-width="1.5"/><path d="M176 232q4 14 8 0Z" fill="#fde07a"/></g>
    <path d="M140 214h108l-12 22h-84Z" fill="#dfe6ea" stroke="${K}" stroke-width="2.5"/><circle cx="194" cy="224" r="6" fill="#9fd0ec" stroke="${K}" stroke-width="2"/><path d="M140 214l-16 22h16M248 214l16 22h-16" fill="#e8503a" stroke="${K}" stroke-width="2"/></g>`,
  detective: () => `<rect x="10" y="40" width="80" height="176" fill="#fff" stroke="${K}" stroke-width="2"/><text x="50" y="62" text-anchor="middle" font-size="12" font-weight="700" fill="${K}" font-family="Anuphan,sans-serif">ใบเสร็จ</text>
    ${[0, 1, 2, 3, 4, 5, 6].map(i => `<path class="ln ln${i}" d="M20 ${82 + i * 18}h${34 + (i * 13) % 24}" stroke="#b9bfba" stroke-width="3"/><path d="M76 ${82 + i * 18}h6" stroke="#b9bfba" stroke-width="3"/>`).join('')}`,
  magic: () => `<g class="pop"><g transform="translate(60 146)"><g class="cv">${DRAW.key(14)}</g></g></g>
    <path d="M22 168h76l-8 52H30Z" fill="#2d3236" stroke="${K}" stroke-width="2.5"/><ellipse cx="60" cy="168" rx="46" ry="9" fill="#3d4449" stroke="${K}" stroke-width="2.5"/><rect x="28" y="194" width="64" height="8" fill="#b23a48"/>
    <g class="spark">${[[30, 120], [96, 110], [62, 96], [20, 150]].map(([x, y], i) => `<path class="sp sp${i}" d="M${x} ${y - 7}v14M${x - 7} ${y}h14" stroke="#e9b544" stroke-width="2.5" stroke-linecap="round"/>`).join('')}</g>`,
  friends: () => `<g transform="translate(118 98) scale(-.47 .47)"><g class="buddy">${catSVG({ noCoin: true })}</g></g>
    <g class="box"><rect x="-14" y="-12" width="28" height="24" fill="#d9a066" stroke="${K}" stroke-width="2"/><path d="M-14 -4h28M0 -12v24" stroke="#a8743d" stroke-width="2"/></g>`,
  sleep: () => `<path d="M0 226q160 -14 320 0" stroke="#d7ddd8" stroke-width="3" fill="none"/>
    <g class="zz"><text class="z z1" x="262" y="74" font-size="22" font-weight="700" fill="${K}" font-family="Anuphan,sans-serif">Z</text><text class="z z2" x="280" y="52" font-size="17" font-weight="700" fill="${K}" font-family="Anuphan,sans-serif">z</text><text class="z z3" x="294" y="34" font-size="13" font-weight="700" fill="${K}" font-family="Anuphan,sans-serif">z</text></g>`,
  astro: () => `<g class="stars">${[[20, 30], [70, 80], [40, 170], [300, 40], [290, 190], [110, 20], [16, 220]].map(([x, y], i) => `<path class="st st${i % 3}" d="M${x} ${y - 6}l2 4 4 2 -4 2 -2 4 -2 -4 -4 -2 4 -2Z" fill="#e9b544"/>`).join('')}</g>`
};
const OVER = {   // วาดทับแมว (พิกัดฉาก)
  astro: () => ''
};

function html(pose, o) {
  o = o || {};
  pose = SCENE[pose] ? pose : 'wave';
  const acc = o.acc === undefined ? season() : o.acc, fest = pose === 'astro' || pose === 'police' ? '' : pose === 'newyear' ? 'newyear' : acc;
  const catX = pose === 'friends' ? 140 : 100;
  const cat = pose === 'police' ? catSVG({ face: 'cop', hat: POL_CAP, held: POL_BATON, uni: 1 })
    : catSVG({ inArm: IN_ARM[pose] ? IN_ARM[pose]() : '', hat: pose === 'astro' ? HELM : fest && HAT[fest] ? HAT[fest]() : '', held: pose === 'sleep' ? T_ART.blanket : fest && HELD[fest] ? HELD[fest]() : '', noCoin: pose === 'sleep' });
  const say = o.say || (fest && FEST_SAY[fest] && !o.small && Math.random() < 0.5 ? FEST_SAY[fest] : SAY[pose][0]);
  return `<div class="mkc p-${pose}${o.small ? ' sm' : ''}${o.xs ? ' xs' : ''}${fest ? ' f-' + fest : ''}"${o.calm ? ' data-calm="1" aria-hidden="true"' : ' role="status"'} data-pose="${pose}" data-fest="${fest || ''}" data-t0="${Date.now()}">
  <svg viewBox="0 0 320 244" aria-hidden="true" focusable="false"><defs><filter id="mkb" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter></defs>
  <g class="aura" filter="url(#mkb)"><ellipse cx="198" cy="128" rx="98" ry="110" fill="#f7c948"/><ellipse class="a2" cx="198" cy="110" rx="70" ry="110" fill="#fff1a8"/></g>
  ${SCENE[pose]()}
  <ellipse class="sh" cx="${catX + 98}" cy="226" rx="64" ry="7" fill="rgba(0,0,0,.12)"/>
  <g transform="${pose === 'police' ? 'translate(123.8 2) scale(.58)' : `translate(${catX} 24) scale(.766)`}"><g class="cat">${cat}</g></g>
  ${OVER[pose] ? OVER[pose]() : ''}
  <g class="orb">${coin(198, 4, 10)}${coin(320 - 24, 150, 9)}${coin(96, 170, 9)}</g>
  <g class="bolt"><path d="M100 40l12 18h-10l12 20" stroke="#f7c948" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M298 70l-12 16h10l-12 20" stroke="#f7c948" stroke-width="4" fill="none" stroke-linecap="round"/></g>
  </svg><div class="say"><span>${say}</span></div></div>`;
}

/* 🎯 จัดฉากให้อยู่กึ่งกลาง: ตัด viewBox ให้พอดีของที่วาดจริงในท่านั้น (วัดตอนหยุดอนิเมชัน) */
function fit(el) {
  if (el.dataset.fit) return;
  const svg = el.querySelector('svg'); if (!svg || !svg.getScreenCTM()) return;
  el.dataset.fit = 1;
  el.classList.add('mk-fit');
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  const inv = svg.getScreenCTM().inverse();
  [...svg.children].forEach(c => {
    if (/^(defs|style)$/i.test(c.tagName) || c.matches('.aura,.orb,.bolt')) return;
    const r = c.getBoundingClientRect(); if (!r.width && !r.height) return;
    [[r.left, r.top], [r.right, r.bottom]].forEach(([x, y]) => { const p = new DOMPoint(x, y).matrixTransform(inv); x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); });
  });
  el.classList.remove('mk-fit');
  if (!(x1 > x0 && y1 > y0)) return;
  const pad = Math.max(8, (x1 - x0) * 0.05);
  let vx = x0 - pad, vy = y0 - pad, vw = x1 - x0 + pad * 2, vh = y1 - y0 + pad * 2;
  // 📏 กว้างอย่างน้อย 300 / สูง 260 หน่วย = แมวขนาดใกล้เคียงกันทุกท่า (เดิมท่าที่ของน้อยตัวแมวใหญ่เกือบ 2 เท่า)
  if (vw < 300) { vx -= (300 - vw) / 2; vw = 300; }
  if (vh < 260) { vy -= (260 - vh); vh = 260; }
  svg.setAttribute('viewBox', [vx, vy, vw, vh].map(v => Math.round(v)).join(' '));
}
const fitAll = () => document.querySelectorAll('.mkc:not([data-fit])').forEach(el => el.isConnected && el.offsetParent !== null && fit(el));
// 💤 แมวที่เลื่อนพ้นจอ = หยุดขยับ (ประหยัดแบต · เช่นแมวหยอดกระปุกในแท็บออม)
const mkIO = window.IntersectionObserver ? new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('mk-off', !e.isIntersecting))) : null;
const watchAll = () => { if (mkIO) document.querySelectorAll('.mkc:not([data-io])').forEach(el => { el.dataset.io = '1'; mkIO.observe(el); }); };
new MutationObserver(() => requestAnimationFrame(() => { fitAll(); watchAll(); })).observe(document.documentElement, { childList: true, subtree: true });
/* ทุก 0.8 วิ: เปลี่ยนข้อความ + ขั้นพลัง */
setInterval(() => !document.hidden && document.querySelectorAll('.mkc').forEach(el => {
  if (!el.isConnected || el.classList.contains('mk-off')) return;
  if (!el.dataset.fit) fit(el);
  const t = Date.now() - (Number(el.dataset.t0) || Date.now()), pose = el.dataset.pose;   // ไม่มีเพิ่มพลังตามเวลาแล้ว (ย้ายไป MKCat.transform)
  const i = (Number(el.dataset.i) || 0) + 1; el.dataset.i = i;
  if (i % 2 || el.dataset.tf) return;   // ข้อความเปลี่ยนทุก 1.6 วิ
  if (!SAY[pose]) return;
  const base = SAY[pose].concat(el.dataset.fest && FEST_SAY[el.dataset.fest] ? [FEST_SAY[el.dataset.fest]] : []);
  const L = t > 12000 ? base.concat(['เน็ตช้ามากเลย ลองเช็กสัญญาณดูนะ…']) : base;
  const s = el.querySelector('.say'); if (s && !el.dataset.lock) s.innerHTML = '<span>' + L[(i / 2) % L.length] + '</span>';
}), 800);
/* 💃 เต้นตอนได้ของหายากมาก/ตำนาน · แต่ละฉากคนละสไตล์ คนละจังหวะ (บีตแต่งเอง สังเคราะห์ด้วย WebAudio ไม่ใช้เพลงจริง) */
const DANCE = {   // bpm · ห้อง (16 ช่อง/ห้อง) · k กลอง s สแนร์ c ปรบมือ t ทอม h ไฮแฮต
  funk: { bpm: 130, bars: 2, k: 'x..x..x...x..x..', s: '....x.......x...', t: '..x....x.x....x.', h: 'x.x.x.x.x.x.x.x.' },   // ตกปลา: ฟังก์บราซิล (กลองแบบทัมบอร์เซา)
  shuffle: { bpm: 100, bars: 1.5, k: 'x......x..x.....', s: '....x.......x...', h: 'x.xxx.xxx.xxx.x.', sw: .18 },   // มายากล: ฮิปฮอป บอดี้โรล
  run: { bpm: 120, bars: 2, k: 'x...x...x...x...', c: '....x.......x...', h: '..x...x...x...x.' },   // กระปุก: รันนิ่งแมน (เฮาส์)
  floss: { bpm: 110, bars: 1.5, k: 'x...x...x...x...', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', c: '...........xx.xx' }   // เหรียญตก: ฟลอส
};
const DANCE_OF = { fish: 'funk', magic: 'shuffle', piggy: 'run', wave: 'floss' };
const danceMs = st => Math.round(DANCE[st].bars * 16 * 15000 / DANCE[st].bpm);
let noiseBuf = null;
function hit(type, t, out) {
  const T = ac.currentTime + t, g = ac.createGain(); g.connect(out);
  const env = (v, d) => { g.gain.setValueAtTime(v, T); g.gain.exponentialRampToValueAtTime(0.001, T + d); };
  const osc = (f0, f1, d, tp) => { const o = ac.createOscillator(); o.type = tp || 'sine'; o.frequency.setValueAtTime(f0, T); o.frequency.exponentialRampToValueAtTime(f1, T + d); o.connect(g); o.start(T); o.stop(T + d + .02); };
  const noise = (f, q, kind, d) => { if (!noiseBuf) { noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const c = noiseBuf.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1; }
    const n = ac.createBufferSource(), bq = ac.createBiquadFilter(); n.buffer = noiseBuf; bq.type = kind; bq.frequency.value = f; bq.Q.value = q; n.connect(bq); bq.connect(g); n.start(T); n.stop(T + d + .02); };
  if (type === 'k') { env(1, .32); osc(150, 42, .3); }
  else if (type === 's') { env(.55, .16); noise(1800, .8, 'bandpass', .16); osc(200, 160, .08, 'triangle'); }
  else if (type === 'c') { [0, .012, .024].forEach(d => { const g2 = ac.createGain(); g2.connect(out); g2.gain.setValueAtTime(.45, T + d); g2.gain.exponentialRampToValueAtTime(.001, T + d + .09); const n = ac.createBufferSource(), bq = ac.createBiquadFilter(); n.buffer = noiseBuf; bq.type = 'bandpass'; bq.frequency.value = 1400; n.connect(bq); bq.connect(g2); n.start(T + d); n.stop(T + d + .1); }); g.disconnect(); }
  else if (type === 't') { env(.7, .18); osc(260, 120, .16); }
  else if (type === 'h') { env(.22, .045); noise(8000, .7, 'highpass', .05); }
}
function beat(st) {
  if (!soundOn()) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
    if (!noiseBuf) hit('h', 0, ac.createGain());
    const D = DANCE[st], step = 15 / D.bpm, n = Math.round(D.bars * 16), out = ac.createGain();
    out.gain.value = .14; out.connect(ac.destination);
    for (let i = 0; i < n; i++) { const t = .06 + i * step + (D.sw && i % 2 ? step * D.sw : 0);
      for (const ty of 'kscth') if (D[ty] && D[ty][i % 16] === 'x') hit(ty, t, out); }
    hit('k', .06 + n * step, out); hit('c', .06 + n * step, out);   // จบด้วยตูมเดียว
  } catch (e) {}
}
function dance(el, kind) {
  const st = DANCE_OF[kind]; if (!st || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ms = danceMs(st);
  Object.keys(DANCE).forEach(k => el.classList.remove('dance-' + k)); void el.offsetWidth;
  el.classList.add('dance-' + st); el.style.setProperty('--bt', (60 / DANCE[st].bpm).toFixed(3) + 's');
  clearTimeout(el._dn); el._dn = setTimeout(() => el.classList.remove('dance-' + st), ms + 200);
  setTimeout(() => beat(st), 120);
}
/* 🌈 ช่วงโชคดี: แมวตาโต อ้าปาก เบ่งกล้าม (ตำนาน ~2.6 วิ) · หายากมาก = ยิ้มกว้าง (~1.6 วิ) · ข้อความพิเศษ */
function lucky(el, tier, say, kind) {
  if (!el.isConnected) return;
  if (tier !== 'leg' && tier !== 'epic') el.classList.remove('mk-rv');
  if (tier === 'leg' || tier === 'epic') {
    const ms = tier === 'leg' ? 3000 : 1800;
    el.classList.remove('lucky-leg', 'lucky-epic'); void el.offsetWidth; el.classList.add('lucky-' + tier);
    clearTimeout(el._lk); el._lk = setTimeout(() => el.classList.remove('lucky-' + tier, 'mk-rv'), ms);
    if (tier === 'leg') { ding(true); if (!el.closest('.busy-card')) rain(18);
      // 🍀 แจ้งหน้าเว็บ/แอปว่าเจอของ 1% (ไม่นับตอนทดสอบ debugTier) → หลังบ้านให้รางวัล/ตรวจถี่ผิดปกติ
      if (!(window.MKCat && window.MKCat.debugTier)) try { document.dispatchEvent(new CustomEvent('mk:lucky', { detail: { kind: kind, say: say } })); } catch (e) {} }
    dance(el, kind);
  }
  const s = el.querySelector('.say'); if (!say || !s) return;
  el.dataset.lock = 1; s.innerHTML = '<span class="' + (tier === 'leg' ? 'say-leg' : tier === 'epic' ? 'say-epic' : '') + '">' + say + '</span>';
  clearTimeout(el._lks); el._lks = setTimeout(() => delete el.dataset.lock, tier === 'leg' ? 2800 : 1600);
}
/* 🎲 สุ่มของทุกรอบอนิเมชัน: ตกปลา (ดึงเบ็ด) · หมวกมายากล · หยอดกระปุก · เหรียญตก */
const LOOT_AT = { hook: ['fish', 16, 2250], pop: ['magic', 14, 1250], toss: ['piggy', 11, 600] };   // [ชุดของ, ขนาด, เผยของตอนกี่ ms หลังเริ่มรอบ (ตอนของอยู่กลางฉาก)]
document.addEventListener('animationiteration', e => {
  const t = e.target; if (!t.classList) return;
  const el = t.closest('.mkc'); if (!el) return;
  const k = Object.keys(LOOT_AT).find(c => t.classList.contains(c));
  if (k) {
    const [kind, r, at] = LOOT_AT[k], [id, say, tier] = el.dataset.tf ? ['coin', '', 'com'] : draw(kind), cv = el.querySelector((k === 'hook' ? '.prize' : '.' + k) + ' .cv');
    if (cv) { cv.innerHTML = lootSVG(id, r, tier); cv.setAttribute('class', 'cv t-' + tier); }
    if (tier === 'leg' || tier === 'epic') el.classList.add('mk-rv');   // กำลังจะเผยของ (MKCat.finish รอ)
    setTimeout(() => lucky(el, tier, say, kind), at);
    return;
  }
  if (t.parentNode && t.parentNode.classList && t.parentNode.classList.contains('fall')) {
    const cv = t.querySelector('.cv'), d = el.dataset.tf ? ['coin', '', 'com'] : draw('wave'); if (cv) { cv.innerHTML = lootSVG(d[0], Number(t.dataset.r) || 12, d[2]); cv.setAttribute('class', 'cv t-' + d[2]); }
    if ((d[2] === 'leg' || d[2] === 'epic') && !el.classList.contains('lucky-leg') && !el.classList.contains('lucky-epic')) setTimeout(() => lucky(el, d[2], d[1], 'wave'), 500);
  }
}, true);

/* ⚡ แปลงร่าง (แยกจากหน้ารอโหลด): รวบรวมพลัง → ผมตั้ง → ขนกลายเป็นทอง → เบ่งกล้าม + รัศมี สายฟ้า → นิ่ง · ~3.6 วิ
   MKCat.transform(ที่) · ที่ = .mkc หรือกล่องที่มี .mkc · ไม่ใส่ = เปิดเต็มจอเอง (ปิดเองเมื่อจบ)
   ตัวเลือก {keep:true} = ค้างเป็นแมวทอง · {say:'ข้อความ'} · {pose:'wave'} (เฉพาะแบบเต็มจอ) · คืน Promise ที่จบเมื่อแปลงร่างเสร็จ */
const TF = ['tf1', 'tf2', 'tf3', 'tf4', 'tf5', 's2', 's3'];
function transform(target, opt) {
  opt = opt || {};
  let el = target && (target.classList && target.classList.contains('mkc') ? target : target.querySelector && target.querySelector('.mkc'));
  let close = null;
  if (!el) { const d = document.createElement('div'); d.className = 'mkc-ov'; d.innerHTML = html(opt.pose || 'wave', { acc: '', say: POWER[0] }); document.body.appendChild(d); el = d.querySelector('.mkc'); close = () => { d.classList.add('out'); setTimeout(() => d.remove(), 300); }; }
  const say = t => { const s = el.querySelector('.say'); if (s) s.innerHTML = '<span class="say-epic">' + t + '</span>'; };
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  clearTimeout(el._tfEnd); (el._tfT || []).forEach(clearTimeout);
  el.classList.remove(...TF); el.dataset.tf = 1; el.classList.add('tf');
  const at = (ms, f) => el._tfT.push(setTimeout(() => el.isConnected && f(), calm ? Math.min(ms, 300) : ms));
  el._tfT = [];
  if (!calm) whoosh();
  return new Promise(res => {
    at(0, () => { el.classList.add('tf1'); say(POWER[0]); });
    at(900, () => { el.classList.add('tf2', 's2'); say(POWER[1]); });
    at(1650, () => { el.classList.add('tf3', 's3'); el.classList.remove('tf1'); say(opt.say || POWER[2]); });
    at(2300, () => el.classList.add('tf4'));
    at(3100, () => { el.classList.add('tf5'); el.classList.remove('tf4'); say(opt.say || POWER[3]); });
    at(3700, () => {
      if (!opt.keep) { el.classList.remove(...TF); delete el.dataset.tf; }
      el.classList.remove('tf'); delete el.dataset.lock;
      if (close) setTimeout(close, 400); res();
    });
  });
}
/* เสียงแปลงร่าง: ลมหมุนขึ้น + เสียงเร่งพลัง แล้วตูมตอนกลายเป็นทอง + ประกาย (สังเคราะห์เอง) */
function whoosh() {
  if (!soundOn()) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
    const t0 = ac.currentTime + .03, out = ac.createGain(); out.gain.value = .16; out.connect(ac.destination);
    if (!noiseBuf) hit('h', 0, ac.createGain());
    const n = ac.createBufferSource(), bq = ac.createBiquadFilter(), g = ac.createGain();
    n.buffer = noiseBuf; n.loop = true; bq.type = 'bandpass'; bq.Q.value = 3; bq.frequency.setValueAtTime(250, t0); bq.frequency.exponentialRampToValueAtTime(3200, t0 + 1.6);
    g.gain.setValueAtTime(.001, t0); g.gain.exponentialRampToValueAtTime(.5, t0 + 1.4); g.gain.exponentialRampToValueAtTime(.001, t0 + 1.8);
    n.connect(bq); bq.connect(g); g.connect(out); n.start(t0); n.stop(t0 + 1.9);
    const o = ac.createOscillator(), og = ac.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(90, t0); o.frequency.exponentialRampToValueAtTime(520, t0 + 1.6);
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900;
    og.gain.setValueAtTime(.001, t0); og.gain.exponentialRampToValueAtTime(.18, t0 + 1.4); og.gain.exponentialRampToValueAtTime(.001, t0 + 1.7);
    o.connect(lp); lp.connect(og); og.connect(out); o.start(t0); o.stop(t0 + 1.75);
    hit('k', 1.67, out); hit('s', 1.67, out);
    [1568, 2093, 2637, 3136].forEach((f, i) => { const s = ac.createOscillator(), sg = ac.createGain(), T = t0 + 1.72 + i * .07; s.frequency.value = f; sg.gain.setValueAtTime(.08, T); sg.gain.exponentialRampToValueAtTime(.001, T + .5); s.connect(sg); sg.connect(out); s.start(T); s.stop(T + .55); });
  } catch (e) {}
}
/* 🚪 ข้อมูลโหลดเสร็จระหว่างแมวโชว์ของ: MKCat.finish(ที่, done)
   ที่ = .mkc หรือกล่องที่มี .mkc · ไม่มีอะไรโชว์อยู่ = เรียก done ทันที · กำลังเผยของ/เต้น/แปลงร่าง = ขึ้นปุ่ม "แตะเพื่อเข้า ›" (กด = done ทันที)
   และเรียก done เองเมื่อโชว์จบ (ไม่เกิน 4 วิ) · done ถูกเรียกครั้งเดียวเสมอ */
const showing = el => el.classList.contains('mk-rv') || el.classList.contains('tf') || /\b(lucky|dance)-/.test(el.className);
function finish(target, done) {
  const els = !target ? [] : target.classList && target.classList.contains('mkc') ? [target] : [...target.querySelectorAll('.mkc')];
  let fired = false, iv = 0, cap = 0;
  const go = () => { if (fired) return; fired = true; clearInterval(iv); clearTimeout(cap); els.forEach(e => { const b = e.querySelector('.mk-enter'); if (b) b.remove(); }); done && done(); };
  const busy = els.filter(e => e.isConnected && showing(e));
  if (!busy.length) { go(); return go; }
  const el = busy[0];
  if (!el.querySelector('.mk-enter')) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'mk-enter'; b.textContent = 'แตะเพื่อเข้า ›';
    b.setAttribute('aria-label', 'โหลดเสร็จแล้ว แตะเพื่อเข้า');
    b.addEventListener('click', e => { e.stopPropagation(); go(); });
    el.appendChild(b); el.removeAttribute('aria-hidden');
    try { b.focus({ preventScroll: true }); } catch (e) {}
  }
  iv = setInterval(() => { if (!els.some(e => e.isConnected && showing(e))) go(); }, 150);
  cap = setTimeout(go, 4000);
  return go;
}
/* 🥚 ไข่อีสเตอร์: แตะแมว 5 ครั้งใน 2 วิ = แปลงร่าง */
document.addEventListener('click', e => {
  const svg = e.target.closest && e.target.closest('.mkc svg'); if (!svg) return;
  const el = svg.closest('.mkc'); if (el.dataset.tf || el.classList.contains('mk-mini')) return;
  const now = Date.now(); el._taps = (el._taps || []).filter(t => now - t < 2000).concat(now);
  if (el._taps.length >= 5) { el._taps = []; transform(el); }
});

/* 🔊 เสียงเหรียญ + สั่น */
const soundOn = () => { try { return localStorage.getItem('m:sound') !== '0'; } catch (e) { return true; } };
let ac = null;
function tone(f, t0, dur, vol) {
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(f, ac.currentTime + t0);
  g.gain.setValueAtTime(0.0001, ac.currentTime + t0);
  g.gain.exponentialRampToValueAtTime(vol, ac.currentTime + t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + t0 + dur);
  o.connect(g); g.connect(ac.destination); o.start(ac.currentTime + t0); o.stop(ac.currentTime + t0 + dur + 0.02);
}
function ding(big) {
  if (!soundOn()) return;
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;   // ยังไม่แตะหน้าเลย = เครื่องไม่ยอมให้สั่น/เล่นเสียง (เลี่ยง error ใน console)
  try { navigator.vibrate && navigator.vibrate(big ? [20, 60, 30] : 18); } catch (e) {}
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    tone(1318.5, 0, 0.18, 0.07); tone(1975.5, 0.07, 0.32, 0.06);
    if (big) { tone(1568, 0.22, 0.2, 0.06); tone(2093, 0.3, 0.45, 0.06); }
  } catch (e) {}
}
function rain(n) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { ding(true); return; }
  const box = document.createElement('div'); box.className = 'mkc-rain'; box.setAttribute('aria-hidden', 'true');
  box.innerHTML = Array.from({ length: n || 28 }, () => `<i style="left:${Math.random() * 96}%;animation-delay:${(Math.random() * 0.9).toFixed(2)}s;animation-duration:${(1.4 + Math.random() * 0.9).toFixed(2)}s;--r:${Math.round(Math.random() * 720 - 360)}deg">฿</i>`).join('');
  document.body.appendChild(box); ding(true);
  setTimeout(() => box.remove(), 3200);
}

/* 🎭 ฉากเล็กแบบขยับได้ (แทนรูป PNG นิ่งในเว็บ) · ตัวแมว catSVG ตัวเดิมทุกฉาก (แบบกล้ามมัด)
   MKCat.mood('mad1'|'mad2', {w}) แบนเนอร์ค้างจ่าย · MKCat.tier(ชื่อระดับ|คีย์, {w}) ระดับความไว 7 แบบ
   MKCat.piggyBank(สัดส่วน 0..1, {label, w}) กระปุกกองกลาง · คืน '' ถ้าไม่รู้จัก (ผู้เรียกใช้รูปเดิมแทน) */
const RM = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
const escA = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function miniWrap(kind, svg, vb, o) {
  o = o || {};
  return `<span class="mkc mk-mini k-${kind}" data-pose="${kind}" data-fit="1"${o.label ? ` role="img" aria-label="${escA(o.label)}"` : ' aria-hidden="true"'} style="--mw:${o.w || 72}px"><svg viewBox="${vb}" focusable="false" aria-hidden="true">${svg}</svg>${o.after || ''}</span>`;
}
const catG = (opt, x, y, s, cls) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="cat${cls ? ' ' + cls : ''}">${catSVG(opt)}</g></g>`;
const ground = (cx, rx) => `<ellipse class="sh" cx="${cx}" cy="252" rx="${rx}" ry="7" fill="rgba(0,0,0,.12)"/>`;
/* 💢 ค้างจ่าย: mad1 (≥3 วัน) คิ้วขมวด ตาเซ็ง เบ่งแขนเป็นจังหวะ เส้นเลือดปูดเต้นตาม · mad2 (≥5 วัน) หน้าแดงไล่จากคาง หูแดง ควันพุ่งจากหูสองข้าง ตัวสั่น กัดฟัน */
function mood(kind, o) {
  o = o || {};
  if (kind === 'mad2') return miniWrap('mad2', ground(128, 92) + catG({ arms: 'flex2', face: 'mad2', steam: true, flushEar: true }, 0, 0, 1), '-34 -58 324 318', o);
  if (kind === 'mad1') return miniWrap('mad1', ground(128, 92) + catG({ arms: 'flex2', face: 'mad1', pump: RM() ? 0 : 1.2 }, 0, 0, 1), '-20 -6 296 266', o);
  return '';
}
/* ⚡🐢 ระดับความไว (ชื่อตรงกับ GRP_TIERS ใน Group.gs) */
const TIER_KEY = { 'แมวสายฟ้า': 'flash', 'แมวสปีด': 'speed', 'แมวทันใจ': 'quick', 'แมวชิล': 'chill', 'แมวเต่า': 'turtle', 'แมวหอยทาก': 'snail', 'แมวจำศีล': 'hib' };
const boltP = ['M4 -22 L-10 2 H0 L-6 22 L12 -4 H2 L10 -22Z', 'M1 -22 L-12 -1 H-2 L-9 22 L13 -6 H2 L8 -22Z'];
const boltG = (x, y, k, rot, i) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})"><g class="tz-b b${i}">${boltP.map((d, j) => `<path class="v${j}" d="${d}" fill="#ffd43b" stroke="${K}" stroke-width="${(3 / k).toFixed(2)}" stroke-linejoin="round"/>`).join('')}</g></g>`;
const zGlyph = (x, y, s, c) => `<path d="M${x} ${y} h${s} l${-s} ${s} h${s}" fill="none" stroke="${c || '#3b7dd8'}" stroke-width="${(s / 4).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"/>`;
const T_ART = {
  hair: `<path d="M122 60 L110 18 L126 30 L124 0 L146 40 L132 34 L138 60Z" fill="#ffd43b" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>`,
  turtle: `<path d="M14 214 C10 140 60 92 128 92 C196 92 246 140 242 214 Z" fill="#5f9e45" stroke="${K}" stroke-width="7" stroke-linejoin="round"/>
    <path d="M40 170 L70 140 L110 150 L128 120 L146 150 L186 140 L216 170 M70 140 L60 110 M186 140 L196 110 M110 150 L104 200 M146 150 L152 200" fill="none" stroke="#3d7a2c" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M12 212 C40 226 216 226 244 212" fill="none" stroke="#c9b26a" stroke-width="12" stroke-linecap="round"/><path d="M12 212 C40 226 216 226 244 212" fill="none" stroke="${K}" stroke-width="3" stroke-linecap="round"/>`,
  snail: `<circle cx="214" cy="150" r="44" fill="#e9b07a" stroke="${K}" stroke-width="7"/><path d="M214 150 m0 -6 a6 6 0 1 1 -6 6 a12 12 0 1 1 12 12 a20 20 0 1 1 -20 -20 a30 30 0 1 1 30 30" fill="none" stroke="#a8652e" stroke-width="5" stroke-linecap="round"/>
    <path d="M184 128 q14 -12 32 -10" fill="none" stroke="#fff3e2" stroke-width="5" stroke-linecap="round" opacity=".8"/>`,
  antenna: `<g class="ant al"><path d="M112 58 C108 40 100 28 94 16" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/><circle cx="94" cy="14" r="7" fill="#e9b07a" stroke="${K}" stroke-width="4"/></g>
    <g class="ant ar"><path d="M144 58 C148 40 156 28 162 16" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/><circle cx="162" cy="14" r="7" fill="#e9b07a" stroke="${K}" stroke-width="4"/></g>
    <path d="M84 64 Q128 44 172 64" fill="none" stroke="#e05a8a" stroke-width="7" stroke-linecap="round"/>`,
  shades: `<g class="shades"><path d="M76 89 L94 91 M180 89 L162 91" stroke="${K}" stroke-width="4" stroke-linecap="round"/><path d="M124 90 q4 -4 8 0" fill="none" stroke="${K}" stroke-width="4" stroke-linecap="round"/>
    <path d="M92 86 H124 V92 C124 102 118 106 108 106 C98 106 92 100 92 92Z M132 86 H164 V92 C164 100 158 106 148 106 C138 106 132 102 132 92Z" fill="#23282b" stroke="${K}" stroke-width="3.5" stroke-linejoin="round"/>
    <path class="glare" d="M97 90 h6 l-6 11 h-4Z M137 90 h6 l-6 11 h-4Z" fill="#fff" opacity=".75"/></g>`,
  tea: `<!--m:grip--><g class="tea"><path d="M150 186 h46 v30 a12 12 0 0 1 -12 12 h-22 a12 12 0 0 1 -12 -12Z" fill="#7fc4a4" stroke="${K}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M150 194 q-15 0 -15 11 q0 11 15 11" fill="none" stroke="${K}" stroke-width="4.5"/><path d="M154 192 h38" stroke="#b5762f" stroke-width="5" stroke-linecap="round"/><path d="M156 206 h22" stroke="#fffdf8" stroke-width="4" stroke-linecap="round" opacity=".8"/>
    <g class="tst"><path d="M160 180 q-6 -8 0 -16 q6 -8 0 -16" fill="none" stroke="#b9c1c5" stroke-width="3.5" stroke-linecap="round"/><path d="M174 180 q6 -8 0 -16 q-6 -8 0 -16" fill="none" stroke="#b9c1c5" stroke-width="3.5" stroke-linecap="round"/></g></g>`,
  cap: `<g><path d="M86 64 C92 26 140 10 176 36 C194 48 206 70 212 92" fill="#4b6cc9" stroke="${K}" stroke-width="5.5" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="M86 64 C92 26 140 10 176 36 C190 46 198 56 202 66 L178 70 Q130 50 86 70Z" fill="#4b6cc9"/><path d="M104 40 l6 4 M130 28 l6 4 M158 32 l6 4" stroke="#f7c948" stroke-width="4" stroke-linecap="round"/>
    <circle class="pom" cx="212" cy="96" r="11" fill="#fff" stroke="${K}" stroke-width="4.5"/>
    <path d="M80 72 Q128 48 182 68" fill="none" stroke="${K}" stroke-width="20" stroke-linecap="round"/><path d="M80 72 Q128 48 182 68" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round"/></g>`,
  blanket: `<!--m:palm2--><g class="blk"><path d="M40 254 C42 226 52 206 72 200 C108 192 148 192 184 200 C204 206 214 226 216 254Z" fill="#7aa7e0" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M62 206 C104 196 152 196 194 206" fill="none" stroke="#a9c8f0" stroke-width="7" stroke-linecap="round"/>
    ${[[78, 226], [118, 236], [160, 224], [194, 240], [98, 246], [142, 214]].map(([x, y]) => `<path d="M${x} ${y - 5} l1.6 3.4 3.4 1.6 -3.4 1.6 -1.6 3.4 -1.6 -3.4 -3.4 -1.6 3.4 -1.6Z" fill="#f7e08a"/>`).join('')}
    <path d="M54 252 C60 232 66 220 76 214" fill="none" stroke="#5b86c2" stroke-width="3" stroke-linecap="round"/></g>`
};
const TIER_SCENE = {
  flash: () => [`<circle class="tz-fl" cx="128" cy="128" r="150" fill="#fff6b0"/>${ground(128, 92)}
    <g class="tz-hair">${T_ART.hair}</g>${catG({ flex: true, face: 'grin' }, 0, 0, 1, 'tz-zap')}
    <g class="tz-bolts">${boltG(238, 42, 1.25, 12, 0)}${boltG(252, 128, .85, -10, 1)}${boltG(4, 10, .9, -14, 2)}${boltG(-6, 150, .75, 10, 3)}</g>
    <g class="tz-arc" fill="none" stroke="#7fe3ff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path class="a0" d="M26 182 l8 -6 -2 9 9 -7"/><path class="a1" d="M218 192 l9 -5 -1 9 9 -6"/><path class="a2" d="M150 4 l7 6 -9 1 7 7"/></g>`, '-36 -34 324 300'],
  speed: () => [`<g class="tz-lines" stroke="#9aa3a8" stroke-width="5" stroke-linecap="round">${[[214, 120, 46], [226, 150, 58], [216, 184, 40], [230, 214, 54], [204, 236, 36]].map(([x, y, w], i) => `<path class="sl s${i}" d="M${x} ${y} h${w}"/>`).join('')}</g>
    ${ground(118, 86)}<g class="tz-dust">${[0, 1, 2].map(i => `<g transform="translate(${212 + i * 8} 246)"><g class="du d${i}"><circle r="9" fill="#e7e1d4" stroke="#b9b09c" stroke-width="2.5"/><circle cx="7" cy="-4" r="6" fill="#e7e1d4"/></g></g>`).join('')}</g>
    <g transform="rotate(-9 128 252)">${catG({ face: 'grin' }, 0, 0, 1, 'tz-run')}</g>`, '-30 -14 332 280'],
  quick: () => {
    const c = catSVG({ face: 'cheer' });
    return [`<ellipse class="sh tz-hsh" cx="128" cy="252" rx="86" ry="7" fill="rgba(0,0,0,.12)"/>
    <g class="tz-trail"><path class="tl" d="M58 236 v-34 M198 236 v-34 M128 252 v-22" stroke="#c9ced1" stroke-width="5" stroke-linecap="round"/></g>
    <g class="tz-gh g2" opacity=".13"><g class="cat tz-hop">${c}</g></g><g class="tz-gh g1" opacity=".26"><g class="cat tz-hop">${c}</g></g><g class="cat tz-hop">${c}</g>`, '-16 -56 288 318'];
  },
  chill: () => [`${ground(128, 92)}${catG({ face: 'smug', hat: T_ART.shades, held: T_ART.tea }, 0, 0, 1, 'tz-sway')}
    <g class="tz-note" fill="${K}"><g transform="translate(228 40)"><g class="n0"><ellipse cx="0" cy="14" rx="6" ry="4.5"/><path d="M5 14 V-6 l10 4" fill="none" stroke="${K}" stroke-width="3" stroke-linecap="round"/></g></g><g transform="translate(16 30)"><g class="n1"><ellipse cx="0" cy="12" rx="5" ry="4"/><path d="M4 12 V-4" stroke="${K}" stroke-width="3" stroke-linecap="round"/></g></g></g>`, '-14 -12 288 272'],
  turtle: () => [`<path d="M-60 253 H330" stroke="#cbbf9c" stroke-width="3"/><g class="tz-gr">${Array.from({ length: 11 }, (_, i) => `<ellipse cx="${-60 + i * 40 + (i % 2) * 9}" cy="${258 + (i % 2) * 4}" rx="${4 + (i % 2) * 2}" ry="2.6" fill="#b8ad8c"/>`).join('')}${Array.from({ length: 6 }, (_, i) => `<path d="M${-48 + i * 80} 252 l3 -8 l3 8 l3 -6 l2 6" fill="none" stroke="#7fb35f" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}</g>
    <g class="tz-walk"><ellipse class="sh" cx="128" cy="250" rx="112" ry="7" fill="rgba(0,0,0,.12)"/>${T_ART.turtle}${catG({ face: 'smug' }, 0, 0, 1)}</g>`, '-8 -8 272 276'],
  snail: () => [`<g class="tz-slime"><path d="M70 248 C120 242 200 244 260 246 C290 247 320 246 344 248 V258 C300 258 200 258 70 256Z" fill="#b8e6a0" fill-opacity=".75"/>
      <g class="tz-gl">${[0, 1, 2, 3].map(i => `<path d="M${150 + i * 48} 250 h${16 + (i % 2) * 8}" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".9"/>`).join('')}</g></g>
    <g class="tz-glide">${T_ART.snail}${catG({ face: 'sheep', hat: T_ART.antenna }, 0, 0, 1)}</g>`, '-8 -10 286 276'],
  hib: () => [`${ground(128, 96)}${catG({ face: 'hib', hat: T_ART.cap, held: T_ART.blanket, noCoin: true }, 0, 0, 1, 'tz-sleep')}
    <g class="tz-z">${zGlyph(206, 40, 16)}${zGlyph(230, 14, 12)}${zGlyph(250, -6, 9)}</g>`, '-14 -24 290 288']
};
function tier(name, o) {
  o = o || {};
  const k = TIER_KEY[name] || (TIER_SCENE[name] ? name : '');
  if (!k) return '';
  const [svg, vb] = TIER_SCENE[k]();
  return miniWrap('t-' + k, svg, vb, o);
}
/* 🐷 กระปุกกองกลาง: แมวโยนเหรียญลงช่องกระปุก · ขนาดหมู = สัดส่วนเงิน (0..1) · เปิดหน้า = หมูโตจากเล็กไปขนาดจริง */
function piggyBank(ratio, o) {
  o = o || {};
  if (o.leftS != null) return glassPig(ratio, o);   // 🫙 กระปุกใสเห็นเงินข้างใน (กองกลาง)
  const r =Math.max(0, Math.min(1, Number(ratio) || 0)), k = +(0.42 + 0.58 * r).toFixed(3), id = 'mkp' + (++MKID);
  const PX = 118, PY = 206, slotX = PX + 10 * k, slotY = PY - 124 * k;   // ช่องหยอดบนหลังหมู (หมูขยายจากฐานกลาง)
  const sx = 238, sy = 92;   // เหรียญหลุดจากอุ้งมือซ้ายตอนเหวี่ยง
  const pig = `<g class="pg-g"><g class="pg"><path d="M-46 -12 v14 M-22 -8 v14 M22 -8 v14 M48 -12 v14" stroke="${K}" stroke-width="13" stroke-linecap="round"/><path d="M-46 -12 v14 M-22 -8 v14 M22 -8 v14 M48 -12 v14" stroke="#f39aae" stroke-width="6" stroke-linecap="round"/>
      <path d="M86 -70 q20 -8 12 -22 q-8 -10 -14 2" fill="none" stroke="${K}" stroke-width="4.5" stroke-linecap="round"/>
      <ellipse cx="0" cy="-64" rx="90" ry="62" fill="#f6b8c6" stroke="${K}" stroke-width="5.5"/>
      <path d="M-70 -30 C-50 -6 40 -2 74 -26 C40 -12 -40 -12 -70 -30Z" fill="#e0889c" fill-opacity=".55"/>
      <path d="M-58 -98 q24 -24 58 -26" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".7"/>
      <path d="M-50 -112 l-6 -30 l26 18Z" fill="#f39aae" stroke="${K}" stroke-width="4.5" stroke-linejoin="round"/><path d="M-22 -120 l4 -28 l20 22Z" fill="#f39aae" stroke="${K}" stroke-width="4.5" stroke-linejoin="round"/>
      <ellipse cx="-92" cy="-62" rx="17" ry="21" fill="#f39aae" stroke="${K}" stroke-width="4.5"/><ellipse cx="-96" cy="-68" rx="3" ry="4.5" fill="${K}"/><ellipse cx="-96" cy="-55" rx="3" ry="4.5" fill="${K}"/>
      <ellipse cx="-52" cy="-80" rx="5" ry="6.5" fill="${K}"/><circle cx="-50" cy="-83" r="1.8" fill="#fff"/><circle cx="-66" cy="-58" r="8" fill="#f28da2" opacity=".7"/>
      <rect x="-8" y="-128" width="36" height="9" rx="4.5" fill="${K}"/></g></g>`;
  const coinC = `<g class="pbs"><circle r="11" fill="#e9b544" stroke="${K}" stroke-width="2.4"/><circle r="7" fill="none" stroke="#b9821f" stroke-width="1.5"/><text y="4" text-anchor="middle" font-size="11.5" font-weight="700" fill="${K}" font-family="Anuphan,sans-serif">฿</text></g>`;
  const dx = (slotX - sx).toFixed(1), dy = (slotY - sy - 6).toFixed(1), h = (Math.min(slotY, sy) - sy - 34).toFixed(1);
  const spark = r >= 1 ? `<g class="pb-sp">${SPK(PX - 96, PY - 120, 9)}${SPK(PX + 92, PY - 104, 7)}${SPK(PX - 20, PY - 160, 6)}</g>` : '';
  const svg = `<defs><clipPath id="${id}"><rect x="-200" y="-400" width="800" height="${(slotY + 400 + 1.5).toFixed(1)}"/></clipPath></defs>
    <ellipse class="sh" cx="${PX}" cy="${PY + 2}" rx="${(80 * k + 10).toFixed(1)}" ry="6" fill="rgba(0,0,0,.12)"/>
    <ellipse class="sh" cx="300" cy="${PY + 2}" rx="40" ry="5" fill="rgba(0,0,0,.12)"/>
    <g transform="translate(${PX} ${PY})"><g class="pg-k" style="--k:${k}">${pig}</g></g>${spark}
    <g clip-path="url(#${id})"><g transform="translate(${sx} ${sy})"><g class="pbx" style="--dx:${dx}px"><g class="pby" style="--dy:${dy}px;--h:${h}px">${coinC}</g></g></g></g>
    ${catG({}, 232, 66, .55, 'pb-cat')}`;
  return miniWrap('pbank', svg, '0 -4 380 216', Object.assign({ after: o.label ? `<span class="pb-lbl">${escA(o.label)}</span>` : '' }, o));
}
/* 🫙 กระปุกใส (กองกลาง): MKCat.piggyBank(สัดส่วน, {leftS, fullS, prevS, label, w}) ยอดเป็นสตางค์
   เงินข้างใน = leftS ปัดเศษสตางค์ทิ้ง แตกแบบ greedy เป็นแบงก์ 1000 500 100 50 20 + เหรียญ 10 5 2 1
   แบงก์เกิน 14 ใบ / เหรียญเกิน 18 = มัดเป็นปึกมีป้าย ×N (ยอดที่วาดยังตรงทุกบาท) · กองสูงตาม leftS/fullS
   prevS > leftS = หมูเอียง ส่วนต่างบินออกจากช่อง · prevS < leftS = เงินหล่นเข้าช่อง · ไม่มี prevS = หมูโตขึ้นอย่างเดียว
   แต่ละชิ้นมี data-v (บาท) ไว้ตรวจผลรวม · ลดการเคลื่อนไหว = ภาพสุดท้ายนิ่ง */
const TH_NOTE = { 1000: ['#9c8670', '#5c4a39'], 500: ['#8c5cb9', '#56357f'], 100: ['#d4463f', '#8f2622'], 50: ['#3d78cc', '#244f94'], 20: ['#3f9b57', '#25673a'] };
const TH_COIN = { 10: 9.6, 5: 9, 2: 8.2, 1: 7.6 };   // รัศมีตามขนาดจริง 26 / 24 / 21.75 / 20 มม.
const TH_DEN = [1000, 500, 100, 50, 20, 10, 5, 2, 1];
const FNT = 'font-family="Anuphan,sans-serif"';
function thMoney(baht, capN, capC) {
  let rest = Math.max(0, Math.floor(baht)); const cnt = {}, out = [];
  TH_DEN.forEach(d => { cnt[d] = Math.floor(rest / d); rest -= cnt[d] * d; });
  const nxt = b => { if (b === 1) return 10; const m = Math.pow(10, Math.floor(Math.log10(b) + 1e-9)), f = Math.round(b / m); return (f === 1 ? 2 : f === 2 ? 5 : 10) * m; };
  [[TH_DEN.slice(0, 5), capN, 0], [TH_DEN.slice(5), capC, 1]].forEach(([ds, cap, coin]) => {
    const B = {}; ds.forEach(d => { B[d] = 1; });
    const vis = d => B[d] === 1 ? cnt[d] : Math.floor(cnt[d] / B[d]) + (cnt[d] % B[d] ? 1 : 0);
    for (let g = 0; g < 40 && ds.reduce((s, d) => s + vis(d), 0) > cap; g++) { const d = ds.reduce((a, x) => vis(x) > vis(a) ? x : a, ds[0]); if (vis(d) <= 1) break; B[d] = nxt(B[d]); }
    ds.forEach(d => { const n = cnt[d], b = B[d]; if (!n) return;
      if (b === 1) { for (let i = 0; i < n; i++) out.push({ d, n: 1, coin }); return; }
      for (let i = 0; i < Math.floor(n / b); i++) out.push({ d, n: b, coin });
      if (n % b) out.push({ d, n: n % b, coin }); });
  });
  return out;
}
const thTag = (x, y, n) => { const w = 9 + String(n).length * 5.4; return `<g transform="translate(${x} ${y})"><rect x="${(-w / 2).toFixed(1)}" y="-6" width="${w.toFixed(1)}" height="12" rx="6" fill="${K}" stroke="#fff" stroke-width="1.2"/><text y="3.4" text-anchor="middle" font-size="8.5" font-weight="800" fill="#fff" ${FNT}>×${n}</text></g>`; };
function thNote(d, n, b) {
  const [c, dk] = TH_NOTE[d], x = 28, y = 13.5, m = -b / 2;
  const sh = (i, j) => `M${-x + i} ${-y + i} Q0 ${-y + i - b} ${x - i} ${-y + i} L${x - i} ${y - j} Q0 ${y - j - b} ${-x + i} ${y - j}Z`;
  const one = (ox, oy, top) => `<g transform="translate(${ox} ${oy})"><path d="${sh(0, 0)}" fill="${c}" stroke="${dk}" stroke-width="1.3" stroke-linejoin="round"/>${top ? `
    <path d="${sh(3.5, 3.5)}" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1"/><ellipse cx="-15" cy="${m.toFixed(1)}" rx="8" ry="8.5" fill="#fff" fill-opacity=".3"/>
    <path d="M3 ${(-y + m + 1).toFixed(1)} V${(y + m - 1).toFixed(1)}" stroke="${dk}" stroke-opacity=".22" stroke-width="5"/>
    <text x="${x - 4}" y="${(m + 1).toFixed(1)}" text-anchor="end" font-size="11.5" font-weight="800" fill="#fff" stroke="${dk}" stroke-width="2.4" paint-order="stroke" ${FNT}>${d}</text>
    <text x="${-x + 5}" y="${(y + m - 4.5).toFixed(1)}" font-size="5.6" font-weight="700" fill="#fff" fill-opacity=".9" ${FNT}>${d} บาท</text>` : ''}</g>`;
  if (n === 1) return one(0, 0, 1);
  return one(-2.5, 5, 0) + one(2, 2.5, 0) + one(0, 0, 1) + `<rect x="-6" y="${(-y + m - 2).toFixed(1)}" width="9" height="${2 * y + 4}" rx="1.5" fill="#f3e4bd" stroke="#a88f4e" stroke-width="1"/>` + thTag(19, -y - 3 + m, n);
}
function thCoin(d, n, t) {
  const r = TH_COIN[d];
  const face = d === 10 ? `<circle r="${r}" fill="#d9aa3c" stroke="#6e5214" stroke-width="1"/><circle r="${(r * .62).toFixed(1)}" fill="#dde1e4" stroke="#8d969c" stroke-width=".8"/>`
    : d === 5 ? `<circle r="${r}" fill="#d6dade" stroke="#a5603a" stroke-width="1.8"/><circle r="${r - 2.6}" fill="none" stroke="#9aa2a8" stroke-width=".6"/>`
    : d === 2 ? `<circle r="${r}" fill="#e2b43f" stroke="#7d5c12" stroke-width="1"/><circle r="${r - 2.2}" fill="none" stroke="#a77c1e" stroke-width=".6"/>`
    : `<circle r="${r}" fill="#cfd4d8" stroke="#6f777d" stroke-width="1"/><circle r="${r - 2.2}" fill="none" stroke="#98a0a6" stroke-width=".6"/>`;
  const edge = d === 10 || d === 2 ? '#a67c22' : d === 5 ? '#a5603a' : '#8f979d';
  const c1 = (oy, top) => `<g transform="translate(0 ${oy}) scale(1 ${t.toFixed(2)})"><circle cy="${(2.6 / t).toFixed(1)}" r="${r}" fill="${edge}" stroke="#4a4f53" stroke-width=".8"/>${face}${top ? `<text y="${(r * .36).toFixed(1)}" text-anchor="middle" font-size="${(r * .95).toFixed(1)}" font-weight="800" fill="#2f3438" ${FNT}>${d}</text>` : ''}</g>`;
  return n === 1 ? c1(0, 1) : c1(4, 0) + c1(0, 0) + c1(-4, 1) + thTag(r + 2, -r - 4, n);
}
const thArt = v => v.coin ? thCoin(v.d, v.n, v.t || 1) : thNote(v.d, v.n, v.bend || 0);
const rngOf = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const GB = { cy: -64, rx: 84, ry: 56, bot: -12, xl: -34, fx: 81, fy: 53, hx: -50 };   // ช่องในของกระปุก (พิกัดหมู ก่อนขยาย) · xl = ขอบซ้ายของกองเงิน (หัวหมูฝ้าไว้ ไม่ให้ตาทับแบงก์)
/* กองเงินนอนก้นกระปุก: เรียงเป็นแถวจากก้นขึ้นบนตามความกว้างของแก้ว · หาขนาดชิ้นให้กองสูง ≈ สัดส่วน · แถวล่างวาดทีหลัง (อยู่หน้า)
   ทุกมุมของทุกชิ้นต้องอยู่ในแก้ว (ดันเข้าหากลางจนพอดี) และไม่ล้ำเข้าโซนหัว (x < hx) */
function pileOf(baht, ratio) {
  const vis = thMoney(baht, 14, 18), rnd = rngOf(Math.floor(baht) * 7 + 13);
  if (!vis.length) return { svg: '', sum: 0 };
  const it = vis.map(v => { const t = v.coin ? .74 + rnd() * .26 : 1, r = v.coin ? TH_COIN[v.d] : 0;
    return Object.assign({}, v, { t, w: v.coin ? 2 * r : 56, h: v.coin ? 2 * r * t + 2.6 + (v.n > 1 ? 8 : 0) : (v.n > 1 ? 33 : 27), rot: v.coin ? (rnd() - .5) * 46 : (rnd() - .5) * 18, bend: (rnd() - .5) * 8, jx: rnd() - .5, jy: rnd() * 2, k: rnd() + (v.coin ? -.3 : 0) }); });
  it.sort((a, b) => a.k - b.k);
  const ch = y => { const dy = (y - GB.cy) / GB.ry; return GB.rx * Math.sqrt(Math.max(0, 1 - dy * dy)); };
  const lay = s => { const pos = []; let yb = GB.bot, top = GB.bot, i = 0;
    while (i < it.length) {
      const hw = Math.max(18, Math.min(ch(yb - 3), ch(yb - 27 * s)) - 4), a = Math.max(-hw, GB.xl), b = hw;   // แคบสุดในความสูงแถว
      const row = []; let ws = 0;
      while (i < it.length) { const w = it[i].w * s * .84; if (row.length && ws + w > b - a) break; row.push(it[i++]); ws += w; }
      const rh = Math.max(...row.map(x => x.h)) * s, sl = (b - a) / row.length;
      row.forEach((x, j) => { pos.push({ x, yb, cx: a + sl * (j + .5) + x.jx * sl * .3 }); top = Math.min(top, yb - x.h * s); });
      yb -= rh * .62;
    }
    return { pos, h: GB.bot - top };
  };
  const T = Math.max(0, Math.min(1, ratio)) * (2 * GB.ry - 10);
  let lo = .6, hi = 1.6, s;
  if (lay(hi).h <= T) s = hi; else if (lay(lo).h >= T) s = lo;
  else { for (let n = 0; n < 14; n++) { const m = (lo + hi) / 2; if (lay(m).h > T) hi = m; else lo = m; } s = lo; }
  const L = lay(s), f = L.h > T + 1 ? Math.max(.5, T / L.h) : 1;
  /* ดันเข้าแก้ว: มุมทั้ง 4 (หมุนแล้ว) ต้องอยู่ในวงรีด้านใน และไม่ล้ำโซนหัว */
  const fit = (x, y, p) => { const hw = p.w * s / 2, hh = p.h * s / 2, a = p.rot * Math.PI / 180, c = Math.cos(a), sn = Math.sin(a);
    for (let g = 0; g < 80; g++) {
      let bad = 0, left = 0;
      [[-hw, -hh], [hw, -hh], [-hw, hh], [hw, hh]].forEach(([u, v]) => { const px = x + u * c - v * sn, py = y + u * sn + v * c;
        const e = (px / GB.fx) ** 2 + ((py - GB.cy) / GB.fy) ** 2; if (e > 1) bad = 1; if (px < GB.hx) left = 1; });
      if (!bad && !left) break;
      const dx = 6 - x, dy = GB.cy - y, d = Math.hypot(dx, dy) || 1;
      x += dx / d * 1.2 + (left ? 1 : 0); y += dy / d * 1.2;
    }
    return [x, y]; };
  let sum = 0;
  const ord = L.pos.slice().reverse(); ord.sort((a, b) => a.x.coin - b.x.coin);   // แถวบน (หลัง) ก่อน · เหรียญวาดท้ายสุดไม่ให้แบงก์บังเลข
  const svg = ord.map(p => { const yb = GB.bot - (GB.bot - p.yb) * f, [cx, cy] = fit(p.cx, yb - p.x.h * s / 2 + p.x.jy, p.x); sum += p.x.d * p.x.n;
    return `<g transform="translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${p.x.rot.toFixed(1)}) scale(${s.toFixed(3)})" data-v="${p.x.d * p.x.n}">${thArt(p.x)}</g>`; }).join('');
  return { svg, sum };
}
/* กองเล็ก (ในชิปคน / เงินที่ไหลออก): แบงก์ซ้อนเป็นพัด เหรียญอยู่หน้า · data-v ไว้ตรวจผลรวม */
function heapOf(baht, capN, capC, attr) {
  const vis = thMoney(baht, capN || 3, capC || 2), n = vis.filter(v => !v.coin), c = vis.filter(v => v.coin);
  return n.map((v, i) => `<g transform="translate(${(i - (n.length - 1) / 2) * 7} ${-i * 5}) rotate(${(i % 2 ? 7 : -6) + i * 2})" ${attr || 'data-v'}="${v.d * v.n}">${thNote(v.d, v.n, 3)}</g>`).join('')
    + c.map((v, i) => `<g transform="translate(${18 + i * 8 - (c.length - 1) * 4} ${12 - i * 3})" ${attr || 'data-v'}="${v.d * v.n}">${thCoin(v.d, v.n, .82)}</g>`).join('');
}
/* ไอคอนหมวดของบิลที่จ่ายจากกอง (คีย์เดียวกับ HK_CATS ใน hk.js) · จานรองวงกลม r 26 */
const CI_S = `stroke="${K}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"`;
const CAT_ICON = {
  food: `<path d="M-17 -2 h34 a17 15 0 0 1 -34 0Z" fill="#fff" ${CI_S}/><path d="M-11 -4 q3 -8 0 -12 M-3 -4 q3 -9 0 -14 M5 -4 q3 -8 0 -12" fill="none" ${CI_S} stroke="#e0a43a" stroke-width="2.2"/><path d="M4 -22 L18 -6 M9 -23 L21 -9" ${CI_S}/><path d="M-12 4 h24" stroke="#d4463f" stroke-width="2.4" stroke-linecap="round"/>`,
  mart: `<path d="M-16 -6 h32 l-5 19 h-22Z" fill="#e8f1ff" ${CI_S}/><path d="M-10 -6 q10 -18 20 0" fill="none" ${CI_S}/><path d="M-8 0 v8 M0 0 v8 M8 0 v8" ${CI_S} stroke-width="2"/>`,
  sport: `<path d="M-2 -20 l-9 22 h22 l-9 -22Z" fill="#fff" ${CI_S}/><path d="M0 -20 v22 M-6 -9 h12" ${CI_S} stroke-width="1.8"/><circle cy="9" r="7" fill="#e0a43a" ${CI_S}/>`,
  play: `<path d="M0 -21 c-5 0 -6 6 -4 10 c-6 6 -8 14 -5 26 h18 c3 -12 1 -20 -5 -26 c2 -4 1 -10 -4 -10Z" fill="#fff" ${CI_S}/><path d="M-4 -9 h8 M-5 -5 h10" stroke="#d4463f" stroke-width="2.4"/>`,
  karaoke: `<circle cx="0" cy="-10" r="9" fill="#cfd4d8" ${CI_S}/><path d="M-6 -2 l-4 20 h20 l-4 -20" fill="#3d78cc" ${CI_S}/><path d="M-5 -13 h10 M-5 -8 h10" stroke="#8f979d" stroke-width="1.6"/>`,
  drink: `<rect x="-12" y="-12" width="20" height="26" rx="3" fill="#f6c445" ${CI_S}/><path d="M8 -6 h5 a5 5 0 0 1 5 5 v4 a5 5 0 0 1 -5 5 h-5" fill="none" ${CI_S}/><path d="M-14 -12 q0 -8 7 -7 q3 -6 9 -2 q7 -2 8 6 Z" fill="#fff" ${CI_S}/><path d="M-6 -3 v12 M1 -3 v12" stroke="#fff" stroke-width="2" opacity=".7"/>`,
  ride: `<path d="M-20 4 v-6 l6 -2 l5 -9 h17 l6 9 l7 2 v6Z" fill="#f6c445" ${CI_S}/><path d="M-7 -11 h6 v7 h-10Z M3 -11 h4 l4 7 h-8Z" fill="#cfe6ff" ${CI_S} stroke-width="1.8"/><circle cx="-11" cy="6" r="5" fill="${K}"/><circle cx="12" cy="6" r="5" fill="${K}"/><rect x="-5" y="-19" width="10" height="5" rx="1" fill="#fff" ${CI_S} stroke-width="1.6"/>`,
  trip: `<rect x="-16" y="-12" width="32" height="26" rx="4" fill="#d4463f" ${CI_S}/><path d="M-6 -12 v-6 h12 v6" fill="none" ${CI_S}/><path d="M-8 -12 v26 M8 -12 v26" stroke="#fff" stroke-width="2.4" opacity=".7"/>`,
  movie: `<path d="M-20 -12 h40 v7 a5 5 0 0 0 0 10 v7 h-40 v-7 a5 5 0 0 0 0 -10Z" fill="#f6c445" ${CI_S}/><path d="M6 -12 v24" stroke="${K}" stroke-width="1.6" stroke-dasharray="3 3"/><path d="M-8 -5 l2 4 4 .6 -3 3 .8 4 -3.8 -2 -3.8 2 .8 -4 -3 -3 4 -.6Z" fill="#d4463f"/>`,
  sub: `<rect x="-18" y="-12" width="36" height="24" rx="4" fill="#3b4045" ${CI_S}/><path d="M-3 -6 v12 l10 -6Z" fill="#d4463f"/><path d="M-8 -12 l-5 -8 M8 -12 l5 -8 M-8 16 h16" ${CI_S}/>`,
  home: `<path d="M-17 -2 l17 -16 l17 16" fill="none" ${CI_S}/><path d="M-12 -6 v20 h24 v-20" fill="#fff3d6" ${CI_S}/><rect x="-4" y="2" width="8" height="12" fill="#b07a43" ${CI_S} stroke-width="1.8"/>`,
  buy: `<path d="M-14 -8 h28 l3 24 h-34Z" fill="#8c5cb9" ${CI_S}/><path d="M-7 -8 v-4 a7 7 0 0 1 14 0 v4" fill="none" ${CI_S}/>`,
  gift: `<rect x="-16" y="-6" width="32" height="20" fill="#d4463f" ${CI_S}/><rect x="-18" y="-12" width="36" height="7" fill="#e0545c" ${CI_S}/><path d="M0 -12 v26" stroke="#f6c445" stroke-width="4"/><path d="M0 -12 c-6 -10 -14 -6 -10 0 Z M0 -12 c6 -10 14 -6 10 0 Z" fill="#f6c445" ${CI_S} stroke-width="2"/>`,
  '': `<path d="M-12 -18 h24 v34 l-4 -3 l-4 3 l-4 -3 l-4 3 l-4 -3 l-4 3Z" fill="#fff" ${CI_S}/><path d="M-6 -10 h12 M-6 -4 h12 M-6 2 h7" stroke="${K}" stroke-width="2" stroke-linecap="round"/>`
};
const catIcon = k => `<circle r="27" class="gx-plate" fill="#fff4dd" stroke="#e6d2a8" stroke-width="2"/>${CAT_ICON[CAT_ICON[k] ? k : '']}`;
const thb = s => '฿' + (Math.abs(s) / 100).toLocaleString('th-TH', { maximumFractionDigits: 2 });
const cut = (s, n) => { s = String(s || ''); const a = Array.from(s); return a.length > n ? a.slice(0, n - 1).join('') + '…' : s; };
/* ชิ้นส่วนกระปุก (พิกัดหมู): ขา หาง ตัวแก้ว หน้า · glass(id, inner) = กระปุกเต็มใบ ใส่กองเงินใน inner */
function pigParts(id) {
  const ln = `class="gl-ln" stroke="${K}"`;
  const legs = `<path d="M-46 -12 v14 M-22 -8 v14 M22 -8 v14 M48 -12 v14" ${ln} stroke-width="12" stroke-linecap="round"/><path d="M-46 -12 v14 M-22 -8 v14 M22 -8 v14 M48 -12 v14" stroke="#f7c9d4" stroke-width="6" stroke-linecap="round"/>`;
  const tail = `<path d="M86 -70 q20 -8 12 -22 q-8 -10 -14 2" fill="none" ${ln} stroke-width="4.5" stroke-linecap="round"/>`;
  const earL = `<path d="M-50 -112 l-6 -30 l26 18Z" fill="#f39aae" fill-opacity=".6" ${ln} stroke-width="4" stroke-linejoin="round"/>`, earR = `<path d="M-22 -120 l4 -28 l20 22Z" fill="#f39aae" fill-opacity=".6" ${ln} stroke-width="4" stroke-linejoin="round"/>`;
  /* หน้า: หัวเป็นแก้วฝ้า (โซนที่เงินไม่เข้า) ตาอยู่บนฝ้า ไม่ทับแบงก์ */
  const frost = `<path d="M-44 -117 C-66 -112 -84 -96 -88 -72 C-90 -52 -80 -34 -64 -24 C-60 -42 -54 -70 -44 -117Z" class="gl-fr" fill="#fbe3ea" fill-opacity=".78"/>`;
  const face = `<ellipse cx="-92" cy="-62" rx="17" ry="21" fill="#f6b8c6" fill-opacity=".9" ${ln} stroke-width="4"/><ellipse cx="-96" cy="-68" rx="3" ry="4.5" fill="${K}"/><ellipse cx="-96" cy="-55" rx="3" ry="4.5" fill="${K}"/>
      <ellipse cx="-66" cy="-86" rx="5" ry="6.5" fill="${K}"/><circle cx="-64" cy="-89" r="1.8" fill="#fff"/><circle cx="-72" cy="-62" r="7" fill="#f28da2" opacity=".6"/>`;
  const body = inner => `<ellipse cx="0" cy="-64" rx="90" ry="62" fill="url(#${id}g)"/>
      <ellipse cx="0" cy="-18" rx="70" ry="10" fill="#f6b8c6" fill-opacity=".28"/>
      <g clip-path="url(#${id}c)">${inner}<g class="gp-gl"><path d="M-30 -140 l26 0 l-40 160 l-26 0Z" fill="#fff" fill-opacity=".28"/></g></g>
      ${frost}
      <ellipse cx="0" cy="-64" rx="86" ry="58" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2"/>
      <path d="M-36 -112 q18 -14 40 -15" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8"/>
      <path d="M54 -110 q16 8 24 24" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/>
      <ellipse cx="0" cy="-64" rx="90" ry="62" fill="none" ${ln} stroke-width="4.5"/>`;
  const slot = `<rect class="gl-sl" x="-8" y="-128" width="36" height="9" rx="4.5" fill="${K}"/>`;
  const plug = st => `<g class="gx-plug"${st ? ` style="${st}"` : ''}><ellipse cx="2" cy="-3" rx="11" ry="4.6" fill="#c98a4b" ${ln} stroke-width="2.2"/><path d="M-4 -4 h12" stroke="#8a5a2b" stroke-width="1.4"/></g>`;
  const defs = `<clipPath id="${id}c"><ellipse cx="0" cy="-64" rx="86.5" ry="58.5"/></clipPath>
      <radialGradient id="${id}g" cx="38%" cy="34%" r="70%"><stop offset="0" stop-color="#ffffff" stop-opacity=".16"/><stop class="gl-tn" offset=".75" stop-color="#f6b8c6" stop-opacity=".22"/><stop class="gl-tn2" offset="1" stop-color="#ec8fa6" stop-opacity=".42"/></radialGradient>`;
  return { ln, legs, tail, earL, earR, face, body, slot, plug, defs, glass: (inner, pst) => legs + tail + body(inner) + earL + earR + face + slot + plug(pst) };
}
const EMPTY_PIG = `<g class="gp-web" fill="none" stroke-linecap="round"><path d="M70 -98 L34 -104 M70 -98 L42 -78 M70 -98 L64 -64 M70 -98 L54 -112" stroke-width="1.5"/><path d="M58 -100 Q56 -93 61 -89 Q63 -82 67 -84 M46 -102 Q45 -90 51 -83 Q57 -74 66 -73" stroke-width="1.2"/><path d="M52 -84 v14" stroke-width="1"/><circle cx="52" cy="-68" r="2.4" fill="#5c5f62" stroke="none"/></g>
      <g class="gp-dust"><ellipse cx="10" cy="-13" rx="10" ry="3.2" fill="#b8b0a2" fill-opacity=".55"/><path d="M2 -15 q2 -3 4 0 M10 -16 q2 -3 4 0" stroke="#8f877a" stroke-width="1" fill="none"/></g>`;
/* 🫙 กระปุกใส: MKCat.piggyBank(r, {leftS, fullS, prevS, paid:[{title,totalS,cat}], closed:{rows:[{name,amtS,holder,me}], smash}, label, w})
   ไม่มีแมวข้างกระปุก (เจ้าของตัดสิน 10 ธ.ค. 2569) · m-pay = จุกใต้ท้องเด้ง เงินไหลลงไอคอนหมวดของบิล + ใบเสร็จตรา "จ่ายแล้ว" ทีละบิล (≤3 แล้ว +N)
   m-in = เงินหล่นเข้าช่อง · m-close = หมูแตกแล้ว กองเงินแยกไปที่ชิปแต่ละคน (smash = ค้อนทุบ เล่นครั้งเดียว) · ลดการเคลื่อนไหว = ภาพสุดท้ายนิ่ง */
function glassPig(ratio, o) {
  const left = Math.max(0, +o.leftS || 0), full = Math.max(+o.fullS || 0, left);
  const r = full > 0 ? left / full : Math.max(0, Math.min(1, +ratio || 0));
  let prev = o.prevS == null || o.prevS === '' || isNaN(+o.prevS) ? null : Math.max(0, +o.prevS);
  const B = s => Math.floor(s / 100), id = 'mkg' + (++MKID), P = pigParts(id);
  const PX = 156, PY = 196, G = 1.25, W = 300, f2 = s => (s / 100).toLocaleString('th-TH', { maximumFractionDigits: 2 });
  const wp = (x, y) => [PX + G * x, PY + G * y];
  let paid = (o.paid || []).filter(b => b && +b.totalS > 0);
  if (o.closed) return closedPig(o, { id, P, PX, PY, G, W, left, full, r });
  if (!paid.length && prev != null && B(prev) > B(left)) paid = [{ title: 'จ่ายจากกอง', totalS: prev - left, cat: '' }];
  if (paid.length && prev == null) prev = left + paid.reduce((s, b) => s + +b.totalS, 0);
  const mode = paid.length ? 'pay' : prev == null || RM() || B(prev) >= B(left) ? '' : 'in';
  let H = 214, extra = '', pile, gd = 0, plugSt = '';
  if (mode === 'pay') {
    /* ทีละบิล: เงินไหลจากจุก → ไอคอนหมวด → ใบเสร็จขึ้น + ตรา · กองในกระปุกลดทีละขั้น */
    const shown = paid.slice(0, 3), more = paid.length - shown.length, k = shown.length, S0 = .5, PER = 2.7;
    const t = i => S0 + i * PER, [ux, uy] = wp(2, -2), IX = 62, IY = 262, RX = 104, RY = 226;
    H = 304;
    const amts = [prev]; shown.forEach((b, i) => { amts.push(i === k - 1 ? left : Math.max(left, amts[i] - (i === k - 1 ? 0 : +b.totalS))); });
    if (more) amts[k] = left;
    pile = amts.map((a, j) => { const pl = pileOf(B(a), a / Math.max(full, prev, 1));
      const st = j === 0 ? `animation:gxOut .35s ease-in ${(t(0) + .7).toFixed(2)}s both` : j === k ? `animation:gxIn .45s ease-out ${(t(k - 1) + .7).toFixed(2)}s both`
        : `animation:gxIn .45s ease-out ${(t(j - 1) + .7).toFixed(2)}s both,gxOut .35s ease-in ${(t(j) + .7).toFixed(2)}s forwards`;
      return `<g class="gx-st${j === k ? ' gx-last' : ''}" style="${st}"${j === k ? ` data-final="1"` : ''}>${pl.svg || (j === k ? EMPTY_PIG : '')}</g>`; }).join('');
    const tEnd = t(k - 1) + 2.1;
    extra = shown.map((b, i) => {
      const last = i === k - 1, ti = t(i), rnd = rngOf(B(+b.totalS) + i * 31);
      const vis = thMoney(B(+b.totalS), 3, 3);
      const flow = vis.map((v, j) => { const dx = IX - ux + (rnd() - .5) * 10, dy = IY - 6 - uy, del = (ti + .45 + j * .16).toFixed(2);
        return `<g transform="translate(${ux.toFixed(1)} ${uy.toFixed(1)})"><g class="gx-fx" style="--dx:${dx.toFixed(1)}px;animation-delay:${del}s"><g class="gx-fy" style="--dy:${dy.toFixed(1)}px;--r:${((rnd() - .5) * (v.coin ? 300 : 60)).toFixed(0)}deg;animation-delay:${del}s" data-fv="${v.d * v.n}"><g transform="scale(${v.coin ? .9 : .62})">${thArt(Object.assign({ t: .85, bend: 4 }, v))}</g></g></g></g>`; }).join('');
      const vis2 = last ? '' : `,gxGone .35s ease-in ${t(i + 1).toFixed(2)}s forwards`;
      const ic = `<g transform="translate(${IX} ${IY})"><g class="gx-ic${last ? ' gx-last' : ''}" style="animation:gxPop .4s cubic-bezier(.3,1.6,.5,1) ${(ti + .15).toFixed(2)}s both,gxHit .35s ease-out ${(ti + 1.25).toFixed(2)}s${vis2}">${catIcon(b.cat || '')}</g></g>`;
      const amt = '−฿' + f2(+b.totalS);
      const rc = `<g transform="translate(${RX} ${RY})"><g class="gx-rc${last ? ' gx-last' : ''}" style="animation:gxRc .45s cubic-bezier(.3,1.4,.5,1) ${(ti + 1.3).toFixed(2)}s both${vis2}" data-paid="${+b.totalS}">
          <path d="M0 0 h178 v62 l-6 5 l-6 -5 l-6 5 l-6 -5 l-6 5 l-6 -5 l-6 5 l-6 -5 l-6 5 l-6 -5 l-6 5 l-6 -5 l-6 5 l-6 -5 l-6 5 l-6 -5 l-6 5 l-6 -5 l-6 5 l-6 -5 l-6 5 l-6 -5 l-6 5 l-6 -5 l-6 5 l-6 -5 l-6 5 l-6 -5 l-6 5 l-6 -5 Z" fill="#fffdf8" stroke="#d9d2c3" stroke-width="1.5"/>
          <text x="12" y="22" font-size="13" font-weight="700" fill="#3b4045" ${FNT}>${escA(cut(b.title || 'จ่ายจากกอง', 17))}</text>
          <path d="M12 31 h154" stroke="#c9c1b0" stroke-width="1.2" stroke-dasharray="3 3"/>
          <text x="12" y="53" font-size="19" font-weight="800" fill="${K}" ${FNT}>${amt}</text>
          <g transform="translate(132 44) rotate(-13)"><g class="gx-stamp" style="animation:gxStamp .32s cubic-bezier(.4,1.6,.6,1) ${(ti + 1.85).toFixed(2)}s both"><rect x="-38" y="-14" width="76" height="28" rx="5" fill="#fff" fill-opacity=".35" stroke="#e03131" stroke-width="2.6"/><rect x="-34" y="-10" width="68" height="20" rx="3" fill="none" stroke="#e03131" stroke-width="1"/><text y="5.5" text-anchor="middle" font-size="15" font-weight="800" fill="#e03131" ${FNT}>จ่ายแล้ว</text></g></g></g></g>`;
      return flow + ic + rc;
    }).join('') + (more ? `<g transform="translate(${RX + 89} 312)"><text class="gx-more gx-last" text-anchor="middle" font-size="12.5" font-weight="700" style="animation:gxRc .4s ease-out ${(t(k - 1) + 2.1).toFixed(2)}s both" ${FNT}>+ อีก ${more} รายการ</text></g>` : '');
    plugSt = `animation:gxPlug .45s ease-out ${S0}s both,gxPlugB .4s ease-in ${tEnd.toFixed(2)}s forwards`;
    if (more) H = 320;
  } else {
    const now = pileOf(B(left), r), old = mode ? pileOf(B(prev), prev / Math.max(full, prev)) : null;
    pile = (old ? `<g class="gp-old">${old.svg}</g>` : '') + `<g class="gp-new" data-final="1">${now.svg || EMPTY_PIG}</g>`;
    if (mode === 'in') {
      const diff = B(left) - B(prev), fv = thMoney(diff, 5, 4), rnd = rngOf(diff + 99), [sx, sy] = wp(10, -124), n = fv.length;
      gd = .25 + n * .2 + .75;
      extra = fv.map((v, i) => { const art = thArt(Object.assign({ t: .8, bend: 4 }, v)), sc = (G * (v.coin ? 1 : .82)).toFixed(2), dx = (rnd() - .5) * 40, dy = -62 - rnd() * 16, rr = (rnd() - .5) * (v.coin ? 260 : 70), del = .25 + i * .2;
        return `<g transform="translate(${sx.toFixed(1)} ${sy.toFixed(1)})"><g class="gf ${v.coin ? 'c' : 'nt'}" style="--dx:${dx.toFixed(1)}px;--dy:${dy.toFixed(1)}px;--r:${rr.toFixed(0)}deg;animation-delay:${del.toFixed(2)}s" data-fv="${v.d * v.n}"><g class="fl" style="animation-delay:${del.toFixed(2)}s"><g transform="scale(${sc})">${art}</g></g></g></g>`; }).join('')
        + `<g transform="translate(${(sx + 40).toFixed(1)} ${(sy - 4).toFixed(1)})"><text class="gp-dl in" font-size="18" font-weight="800" stroke-width="4" paint-order="stroke" stroke-linejoin="round" ${FNT} style="animation-delay:.3s">+฿${f2(left - prev)}</text></g>`;
    }
  }
  const svg = `<defs>${P.defs}</defs>
    <ellipse class="sh" cx="${PX}" cy="${PY + 3}" rx="${(90 * G).toFixed(1)}" ry="6.5" fill="rgba(0,0,0,.12)"/>
    <g transform="translate(${PX} ${PY})"><g class="gp-k${mode ? '' : ' grow'}" style="--k:${G}${gd ? ';--gd:' + gd.toFixed(2) + 's' : ''}"><g class="gp-t">${P.glass(pile, plugSt)}</g></g></g>${extra}`;
  const lbl = o.label != null ? o.label : `เหลือในกอง ฿${f2(left)}${full ? ' จาก ฿' + f2(full) : ''}`;
  const out = miniWrap('pglass', svg, `0 -26 ${W} ${H + 26}`, Object.assign({}, o, { label: lbl, after: lbl ? `<span class="pb-lbl">${escA(lbl)}</span>` : '' }));
  return out.replace('class="mkc mk-mini k-pglass', `data-sum="${pileOf(B(left), r).sum}" data-mode="${mode}" class="mkc mk-mini k-pglass ${id}${mode ? ' m-' + mode : ''}`);
}
/* 🔨 ปิดกอง: หมูแก้วแตก เงินที่เหลือแยกเป็นกองไปที่ชิปแต่ละคน (คืน ฿ / เติม ฿) · smash = ค้อนทุบ (ครั้งเดียวต่อเครื่อง ผู้เรียกจำเอง) */
function closedPig(o, c) {
  const { id, P, PX, PY, G, W, left } = c, B = s => Math.floor(s / 100), cl = o.closed || {}, smash = !!cl.smash && !RM();
  const rows = (cl.rows || []).slice(), max = 8, show = rows.length > max ? rows.slice(0, max - 1) : rows, rest = rows.length - show.length;
  const nRow = Math.ceil((show.length + (rest ? 1 : 0)) / 2), Y0 = 228, CH = 48, GAP = 8, H = Y0 + nRow * (CH + GAP) + 4;
  const rnd = rngOf(B(left) + rows.length * 17), AV = ['#f08c5a', '#5aa9e6', '#3fbf5a', '#b57edc', '#e0a43a', '#ff6f91', '#46b4a6', '#8a8f98'];
  const hash = s => Array.from(String(s)).reduce((h, ch) => (h * 31 + ch.codePointAt(0)) >>> 0, 7);
  const ini = s => { const a = Array.from(String(s || '?').replace(/^[เแโใไ\s]+/, '')); return a[0] || '?'; };
  /* ชิ้นแก้ว (วาดใหม่ v197 · เจ้าของ: ชิ้นหัวเดิมดูเป็นปลา): เศษโค้งชิ้นใหญ่ตามผิวกระปุก ขอบมีแสงสะท้อน · เริ่มที่ตัวหมู → กระเด็นลงพื้น */
  const GL = `fill="url(#${id}g)"`, HL = 'fill="none" stroke="#fff" stroke-linecap="round" opacity=".75"';
  const curved = [   // [จุดเริ่มบนตัวหมู x,y · ตกที่ x,y · หมุน · path ชิ้นโค้ง · เส้นแสง]
    [30, -120, -8, 10, 176, 'M-26 -6 Q0 -20 28 -8 L20 2 L6 -6 L-6 4 Z', 'M-18 -8 Q0 -16 18 -9'],
    [-6, -122, 64, 7, -4, 'M-22 -4 Q-2 -16 22 -6 L12 4 L-2 -2 L-14 5 Z', 'M-14 -6 Q-2 -12 12 -7'],
    [70, -90, 98, 6, 70, 'M-12 -14 Q4 -2 6 16 L-4 12 L-6 2 L-14 0 Z', 'M-8 -9 Q2 0 3 10']
  ];
  const shards = curved.map(([sx, sy, fx, fy, rot, d, hl], i) => `<g transform="translate(${fx} ${fy})"><g class="gx-sh" style="--sx:${sx - fx}px;--sy:${sy - fy}px;--sr:${-rot}deg;animation-delay:${(1.15 + i * .03).toFixed(2)}s"><g transform="rotate(${rot}) scale(.78)"><path d="${d}" ${GL}/><path d="${d}" fill="#f8d3dd" fill-opacity=".35" ${P.ln} stroke-width="2.6" stroke-linejoin="round"/><path d="${hl}" ${HL} stroke-width="2.4"/></g></g></g>`).join('')
    + [[12, -110, 30, 8, 3.2], [-20, -112, -40, 9, 2.6], [46, -104, 82, 10, 2.8], [58, -110, 120, 2, 2.2]].map(([sx, sy, fx, fy, r], i) => `<g transform="translate(${fx} ${fy})"><g class="gx-sh" style="--sx:${sx - fx}px;--sy:${sy - fy}px;--sr:0deg;animation-delay:${(1.18 + i * .03).toFixed(2)}s"><path d="M0 ${-r * 1.6} L${r} 0 L0 ${r * 1.6} L${-r} 0Z" fill="#fff" stroke="#f3b6c6" stroke-width="1"/></g></g>`).join('');
  /* ก้นกระปุกยังยืนบนขา ขอบบนแตกเป็นคลื่นใหญ่ (ซ้ายถูกชิ้นหัวบังบางส่วน) */
  const rim = 'M89 -56 L76 -76 L60 -62 L42 -84 L22 -64 L2 -80 L-18 -62 L-36 -78 L-52 -64 L-70 -74';
  const bowl = `<path d="M-89 -56 A90 62 0 0 0 89 -56 ${rim.replace(/^M89 -56 /, '')} L-89 -56 Z" ${GL}/>
      <path d="M-89 -56 A90 62 0 0 0 89 -56" fill="none" ${P.ln} stroke-width="4.5"/><path d="${rim} L-89 -56" fill="none" ${P.ln} stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M-60 -30 q22 18 60 20" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5"/>`;
  /* ชิ้นหัว = เปลือกโค้งด้านซ้ายทั้งชิ้น (หน้า ตา จมูก หูสองข้างยังติดอยู่) ล้มไปข้างหน้าเล็กน้อย ยังตั้งตรงพอให้เห็นหน้าหมู */
  const capD = 'M-34 -120 A90 62 0 0 0 -50 -12 L-40 -26 L-52 -42 L-36 -58 L-48 -74 L-32 -92 L-44 -106 Z';
  const earR2 = P.earR.replace('M-22 -120 l4 -28 l20 22Z', 'M-36 -118 l6 -26 l16 22Z');
  const head = `<g transform="translate(-14 14) rotate(-6 -60 -20) scale(.84)"><g class="gx-hd" style="animation-delay:1.15s">
      <path d="${capD}" ${GL}/><path d="${capD}" fill="#fbe3ea" fill-opacity=".55"/>${earR2}${P.earL}
      <path d="${capD}" fill="none" ${P.ln} stroke-width="3.6" stroke-linejoin="round"/>
      <path d="M-62 -102 q-12 8 -18 22" ${HL} stroke-width="4"/>${P.face}</g></g>`;
  /* ชิ้นหลังที่มีหางติดอยู่ ล้มอยู่ด้านขวา */
  const backD = 'M50 -112 A90 62 0 0 1 90 -62 L78 -66 L74 -80 L62 -78 L60 -94 Z';
  const back = `<g transform="translate(36 82) rotate(64 70 -80) scale(.62)"><g class="gx-sh" style="--sx:-40px;--sy:-70px;--sr:-26deg;animation-delay:1.17s"><path d="${backD}" ${GL}/><path d="${backD}" fill="#f8d3dd" fill-opacity=".3" ${P.ln} stroke-width="3.2" stroke-linejoin="round"/><path d="M60 -104 q16 10 24 26" ${HL} stroke-width="3"/>${P.tail.replace('M86 -70', 'M88 -68')}</g></g>`;
  const cx = i => i % 2 ? W / 2 + 4 : 8, cy = i => Y0 + Math.floor(i / 2) * (CH + GAP), CW = W / 2 - 12;
  let tot = 0;
  const chips = show.map((m, i) => { const x = cx(i), y = cy(i), a = +m.amtS || 0, col = AV[hash(m.name) % AV.length];
    const pos = a > 0, kind = m.holder ? 'hold' : pos ? 'back' : a < 0 ? 'top' : 'even';
    const txt = kind === 'hold' ? (pos ? 'ถือกอง ' + thb(a) : 'ถือกอง') : kind === 'back' ? 'คืน ' + thb(a) : kind === 'top' ? 'เติม ' + thb(a) : 'พอดี';
    if (pos) tot += B(a);
    const heap = pos ? `<g transform="translate(${x + CW - 17} ${y + 15})"><g class="gx-pile" style="--fx:${(PX - (x + CW - 17)).toFixed(1)}px;--fy:${(PY - 60 - (y + 15)).toFixed(1)}px;animation-delay:${(1.55 + i * .14).toFixed(2)}s"><g transform="scale(.36)">${heapOf(B(a), 3, 2)}</g></g></g>` : '';
    return `<g class="gx-chip ${kind}${m.me ? ' me' : ''}" data-k="${kind}"><rect x="${x}" y="${y}" width="${CW}" height="${CH}" rx="14" class="gx-cb"/>
      <circle cx="${x + 23}" cy="${y + CH / 2}" r="15" fill="${col}"/><text x="${x + 23}" y="${y + CH / 2 + 5.5}" text-anchor="middle" font-size="15" font-weight="800" fill="#fff" ${FNT}>${escA(ini(m.name))}</text>
      <text x="${x + 45}" y="${y + 20}" font-size="12.5" font-weight="700" class="gx-nm" ${FNT}>${escA(cut(m.name, 8))}</text>
      <text x="${x + 45}" y="${y + 37}" font-size="12" font-weight="800" class="gx-am ${kind}" ${FNT} style="animation-delay:${(1.9 + i * .12).toFixed(2)}s">${txt}</text>${heap}</g>`; }).join('')
    + (rest ? `<g class="gx-chip"><rect x="${cx(show.length)}" y="${cy(show.length)}" width="${CW}" height="${CH}" rx="14" class="gx-cb"/><text x="${cx(show.length) + CW / 2}" y="${cy(show.length) + CH / 2 + 5}" text-anchor="middle" font-size="13" font-weight="700" class="gx-nm" ${FNT}>+ อีก ${rest} คน</text></g>` : '');
  /* ค้อนไม้: จับที่ (96,-20) เหวี่ยงลงหลังหมู · รอยร้าวจากจุดกระแทก */
  const ham = smash ? `<g transform="translate(96 -20)"><g class="gx-ham"><rect x="-4" y="-100" width="8" height="100" rx="3" fill="#c48a52" ${P.ln} stroke-width="2.4"/><rect x="-25" y="-127" width="50" height="30" rx="6" fill="#8a5a2b" ${P.ln} stroke-width="2.8"/><path d="M-15 -127 v30 M15 -127 v30" stroke="#6b4420" stroke-width="2.4"/></g></g>` : '';
  const crack = smash ? `<g class="gx-cr" fill="none" ${P.ln} stroke-width="1.8" stroke-linecap="round"><path d="M26 -122 l-10 18 l8 12 l-14 20"/><path d="M26 -122 l18 10 l-4 16 l18 10"/><path d="M26 -122 l-26 4 l-12 14 l-22 2"/><path d="M26 -122 l2 -2"/></g>
      <g transform="translate(26 -124)"><g class="gx-bang">${Array.from({ length: 8 }, (_, i) => `<path d="M0 -10 V-24" stroke="#f6c445" stroke-width="4" stroke-linecap="round" transform="rotate(${i * 45})"/>`).join('')}</g></g>` : '';
  const whole = smash ? `<g class="gx-whole">${P.glass(pileOf(B(left), c.r).svg)}${crack}</g>` : '';
  const svg = `<defs>${P.defs}</defs>
    <ellipse class="sh" cx="${PX}" cy="${PY + 3}" rx="${(96 * G).toFixed(1)}" ry="6.5" fill="rgba(0,0,0,.12)"/>
    <g transform="translate(${PX} ${PY})"><g class="gp-k" style="--k:${G}">${whole}<g class="gx-brk"><g transform="translate(26 4) scale(.86)">${P.legs}${P.tail.replace('M86 -70', 'M86 -52')}${bowl}</g>${shards}${head}</g>${ham}</g></g>${chips}`;
  const lbl = o.label != null ? o.label : 'ปิดกองแล้ว';
  const out = miniWrap('pglass', svg, `0 -26 ${W} ${H + 26}`, Object.assign({}, o, { label: lbl, after: lbl ? `<span class="pb-lbl">${escA(lbl)}</span>` : '' }));
  return out.replace('class="mkc mk-mini k-pglass', `data-sum="${tot}" data-mode="close" class="mkc mk-mini k-pglass ${id} m-close${smash ? ' smash' : ''}`);
}
/* 🎆 ปีใหม่: MKCat.html('newyear') (หมวกปาร์ตี้ ไฟเย็น พลุ กระดาษสี แมวเต้น) · แตะแมว = บีตแต่งเอง (เฉพาะเปิดเสียง) */
SCENE.newyear = () => {
  const fw = [[44, 46, '#ff6f91', 0], [272, 30, '#f7c948', .9], [300, 128, '#5aa9e6', 1.7], [18, 150, '#3fbf5a', 2.3]];
  const burst = ([x, y, c, d], i) => `<g transform="translate(${x} ${y})"><g class="fw" style="animation-delay:-${d}s;--rise:${(236 - y).toFixed(0)}px">
      <path class="fwt" d="M0 0 V${236 - y}" stroke="${c}" stroke-width="3" stroke-linecap="round" style="animation-delay:-${d}s"/>
      <g class="fwb" style="animation-delay:-${d}s">${Array.from({ length: 12 }, (_, j) => `<path d="M0 -9 V-${j % 2 ? 22 : 28}" stroke="${j % 3 ? c : '#fff6c4'}" stroke-width="3.4" stroke-linecap="round" transform="rotate(${j * 30 + i * 8})"/>`).join('')}
      ${Array.from({ length: 6 }, (_, j) => `<circle cx="${(Math.cos(j * 1.047 + .5) * 34).toFixed(1)}" cy="${(Math.sin(j * 1.047 + .5) * 34).toFixed(1)}" r="2.6" fill="${c}"/>`).join('')}</g></g></g>`;
  const CF = ['#ff6f91', '#f7c948', '#5aa9e6', '#3fbf5a', '#b57edc'];
  const conf = Array.from({ length: 18 }, (_, i) => `<g transform="translate(${(i * 53 + 11) % 320} -12)"><rect class="cf" x="-3" y="-5" width="6" height="10" rx="1.2" fill="${CF[i % 5]}" style="animation-delay:-${((i * 0.37) % 3).toFixed(2)}s;animation-duration:${(2.6 + (i % 4) * .35).toFixed(2)}s;--sw:${i % 2 ? 14 : -14}px"/></g>`).join('');
  return `<g class="fws">${fw.map(burst).join('')}</g><g class="conf">${conf}</g>`;
};
SAY.newyear = ['สวัสดีปีใหม่! ขอให้รวยๆ ปังๆ…', 'ปีหน้าหารบิลให้ไวกว่าเดิมนะ…', 'แตะแมวให้เต้นรับปีใหม่…'];
DANCE.ny = { bpm: 120, bars: 4, k: 'x...x...x...x...', s: '....x.......x...', h: 'x.xxx.x.x.xxx.x.', c: '.......x.......x' };   // บีตแต่งเอง (ไม่ใช่เพลงจริง)
function nyParty(el) {
  el = el && (el.classList && el.classList.contains('mkc') ? el : el.querySelector && el.querySelector('.mkc'));
  if (!el || el._ny) return; el._ny = 1; el.classList.add('ny-hype');
  beat('ny'); setTimeout(() => { el._ny = 0; el.classList.remove('ny-hype'); }, danceMs('ny') + 400);
}
document.addEventListener('click', e => { const s = e.target.closest && e.target.closest('.mkc.p-newyear svg'); if (s) nyParty(s.closest('.mkc')); });

/* 🚓 แมวตำรวจ: หมวกตำรวจ + ตรา · นกหวีด · หรี่ตาข้างเดียว เลิกคิ้ว · โน้มตัวมาข้างหน้า
   มือขวากำกระบอง ฟาดลงฝ่ามือซ้ายเป็นจังหวะ (ฝ่ามือยุบรับแรง) · เสียงตุบเบา ๆ ต่อครั้ง (เฉพาะเปิดเสียง)
   MKCat.police(ข้อความ) = เปิดเต็มจอ + ปุ่ม "ดวงดีจริง ๆ นะ" → Promise จบเมื่อกดปิด */
const POL_CAP = `<g class="hat pcap"><path d="M76 54 C66 22 190 22 180 54 Q128 62 76 54Z" fill="#2b3d6b" stroke="${K}" stroke-width="5.5" stroke-linejoin="round"/>
    <path d="M96 34 Q128 26 160 34" fill="none" stroke="#4a5f94" stroke-width="5" stroke-linecap="round"/>
    <path d="M84 52 Q128 60 172 52 L172 66 Q128 74 84 66Z" fill="#1d2540" stroke="${K}" stroke-width="4.5" stroke-linejoin="round"/><path d="M86 59 Q128 67 170 59" fill="none" stroke="#e0b23a" stroke-width="2.4"/>
    <path d="M84 66 Q128 88 172 66 Q128 76 84 66Z" fill="#14171a" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><path d="M100 72 q12 5 26 5" fill="none" stroke="#5b6670" stroke-width="2.5" stroke-linecap="round"/>
    <g class="pbadge"><path d="M128 28 l11 4 v9 c0 7 -5 11 -11 14 c-6 -3 -11 -7 -11 -14 v-9Z" fill="#f2c14e" stroke="${K}" stroke-width="3.2" stroke-linejoin="round"/><path d="M128 35 l1.8 3.6 4 .6 -2.9 2.8 .7 4 -3.6 -1.9 -3.6 1.9 .7 -4 -2.9 -2.8 4 -.6Z" fill="#b9821f"/></g></g>`;
const POL_BATON = `<!--m:palm2--><g class="opalm"><path class="fur" d="M56 218 C54 202 70 194 88 195 C104 196 116 202 115 212 C114 224 98 231 80 231 C66 231 57 226 56 218Z" fill="${W}" stroke="${K}" stroke-width="6.5" stroke-linejoin="round"/>
    <path d="M60 222 C70 229 92 231 108 222 C96 226 74 226 60 222Z" fill="#785a28" fill-opacity=".15"/><ellipse cx="80" cy="213" rx="10" ry="6.5" fill="#f2a58e"/><circle cx="96" cy="205" r="3.4" fill="#f2a58e"/><circle cx="103" cy="210" r="3.4" fill="#f2a58e"/><circle cx="102" cy="218" r="3.4" fill="#f2a58e"/></g><g class="baton"><path d="M196 212 H72" stroke="${K}" stroke-width="15" stroke-linecap="round"/><path d="M196 212 H72" stroke="#2a2f35" stroke-width="8.5" stroke-linecap="round"/>
    <path d="M150 208 H80" stroke="#5d6973" stroke-width="2.6" stroke-linecap="round"/><path d="M190 206 v12 M184 206 v12" stroke="#5d6973" stroke-width="2.2"/></g>`;
SCENE.police = () => `<g class="plight" filter="url(#mkb)"><ellipse class="pl-r" cx="140" cy="120" rx="70" ry="96" fill="#ff5a5a"/><ellipse class="pl-b" cx="256" cy="120" rx="70" ry="96" fill="#5a86ff"/></g>`;   // ไฟไซเรนสะท้อนหลังตัว (เบลอ) สลับแดง-น้ำเงิน
SAY.police = ['ดวงดีหรือโกงกันแน่เนี่ย?', 'แมวตำรวจจับตาดูอยู่นะ…', 'ขอดูหลักฐานหน่อย…'];
TASK.police = 1;
const POL_MS = 900, POL_HIT = .62;   // รอบฟาด 0.9 วิ · กระบองกระทบมือที่ 62% ของรอบ
function thud() {
  if (!soundOn()) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') return;   // ไม่บังคับเปิดเสียงเอง (ต้องมีการแตะก่อน)
    const out = ac.createGain(); out.gain.value = .22; out.connect(ac.destination);
    if (!noiseBuf) hit('h', 0, ac.createGain());
    const T = ac.currentTime, g = ac.createGain(), n = ac.createBufferSource(), lp = ac.createBiquadFilter();
    n.buffer = noiseBuf; lp.type = 'lowpass'; lp.frequency.value = 900; g.gain.setValueAtTime(.9, T); g.gain.exponentialRampToValueAtTime(.001, T + .09);
    n.connect(lp); lp.connect(g); g.connect(out); n.start(T); n.stop(T + .1);
    const o = ac.createOscillator(), og = ac.createGain(); o.frequency.setValueAtTime(170, T); o.frequency.exponentialRampToValueAtTime(70, T + .1);
    og.gain.setValueAtTime(.7, T); og.gain.exponentialRampToValueAtTime(.001, T + .12); o.connect(og); og.connect(out); o.start(T); o.stop(T + .14);
  } catch (e) {}
}
/* เสียงตุบตรงจังหวะที่กระบองกระทบ: ฟังรอบอนิเมชันของกระบอง */
['animationstart', 'animationiteration'].forEach(ev => document.addEventListener(ev, e => {
  const t = e.target; if (!t.classList || !t.classList.contains('baton') || e.animationName !== 'polTap') return;
  const el = t.closest('.mkc'); if (!el || !el.isConnected) return;
  setTimeout(() => el.isConnected && el.offsetParent !== null && thud(), POL_MS * POL_HIT);
}, true));
function police(text) {
  return new Promise(res => {
    const d = document.createElement('div'); d.className = 'mkc-ov mk-pol';
    d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'แมวตำรวจ');
    d.innerHTML = `<div class="mk-pol-in">${html('police', { say: escA(text || 'ดวงดีหรือโกงกันแน่เนี่ย? ถ้าโกง แมวตำรวจจับนะ 🚓'), acc: '' })}<button type="button" class="mk-enter mk-pol-ok">ดวงดีจริง ๆ นะ</button></div>`;
    document.body.appendChild(d); d.querySelector('.mkc').dataset.lock = 1;   // ข้อความไม่สลับ
    const prev = document.activeElement, b = d.querySelector('.mk-pol-ok');
    const close = () => { document.removeEventListener('keydown', key); d.classList.add('out'); setTimeout(() => d.remove(), 300); try { prev && prev.focus && prev.focus(); } catch (e) {} res(); };
    const key = e => { if (e.key === 'Escape') close(); else if (e.key === 'Tab') { e.preventDefault(); b.focus(); } };
    b.addEventListener('click', close); document.addEventListener('keydown', key);
    try { ac && ac.state === 'suspended' && ac.resume(); } catch (e) {}
    try { b.focus({ preventScroll: true }); } catch (e) {}
  });
}
/* ✍️ หน้ากำลังบันทึก: แมวจดสมุด "กำลังบันทึก… รอสักครู่" · ขึ้นเฉพาะงานที่ช้ากว่า 250ms (ไม่กะพริบ)
 * คืน done(state): 'ok' = ✓ บันทึกแล้ว · 'queued' = เก็บไว้ในเครื่อง (ออฟไลน์) · 'err' = ปิดเงียบ (ข้อความผิดพลาดขึ้นที่เดิม) */
let svEl = null, svN = 0, svT = 0, svOff = 0, svAt = 0;
function saving(say, doneMsg) {
  svN++; clearTimeout(svOff);
  const show = () => {
    if (svEl) return;
    svEl = document.createElement('div'); svEl.className = 'mkc-sv'; svEl.setAttribute('role', 'status'); svEl.setAttribute('aria-live', 'polite');
    svEl.innerHTML = '<div class="mkc-svc">' + html('write', { small: 1, say: say || 'กำลังบันทึก… รอสักครู่นะ' }) + '</div>';
    const mk = svEl.querySelector('.mkc'); if (mk) { mk.removeAttribute('role'); if (say) mk.dataset.lock = '1'; }   // ข้อความที่ส่งมา = ไม่ให้ตัวสลับข้อความเขียนทับ · ไม่ประกาศซ้ำ
    document.body.appendChild(svEl); svAt = Date.now();
  };
  if (svN === 1 && !svEl) svT = setTimeout(show, 400);   // งานเร็ว (<0.4 วิ) ไม่ต้องขึ้น ไม่กะพริบ
  let used = false;
  return state => {
    if (used) return; used = true;
    svN = Math.max(0, svN - 1);
    if (svN) return;
    clearTimeout(svT);
    if (state === 'queued') show();
    if (!svEl) return;
    const quick = state === 'ok' && Date.now() - svAt < 300;   // เพิ่งขึ้นมาแป๊บเดียว = ปิดเลย ไม่ต้องค้างโชว์ ✓
    const msg = quick ? '' : state === 'ok' ? (doneMsg || '✓ บันทึกแล้ว') : state === 'queued' ? (navigator.onLine ? '⏳ ระบบยุ่งอยู่ · เก็บไว้ในเครื่องแล้ว จะส่งให้เองอีกสักครู่' : '📴 ยังไม่มีเน็ต · เก็บไว้ในเครื่องแล้ว จะส่งให้เองเมื่อมีเน็ต') : '';
    const sy = svEl.querySelector('.say'), mk = svEl.querySelector('.mkc'); if (mk) mk.dataset.lock = '1';
    if (msg && sy) { sy.innerHTML = '<span>' + msg + '</span>'; svEl.classList.add(state === 'ok' ? 'done' : 'q'); }
    const x = svEl;
    svOff = setTimeout(() => { if (svEl === x) svEl = null; x.classList.add('out'); setTimeout(() => x.remove(), 250); }, msg ? (state === 'ok' ? 500 : 1600) : 0);
  };
}
/* แสดงเต็มจอ (ใช้ตอนรองานยาว เช่น เชื่อมไดรฟ์) → คืนฟังก์ชันปิด */
function overlay(pose, say, delay) {   // delay = ขึ้นเฉพาะงานที่ช้ากว่านี้ (ไม่กะพริบ)
  let d = null;
  const open = () => { d = document.createElement('div'); d.className = 'mkc-ov'; d.innerHTML = html(pick(pose), { say }); document.body.appendChild(d); };
  const t = delay ? setTimeout(open, delay) : (open(), 0);
  return () => { clearTimeout(t); if (d) { const x = d; d = null; x.classList.add('out'); setTimeout(() => x.remove(), 300); } };
}

const CSS = `
.mkc{display:flex;flex-direction:column;align-items:center;gap:14px;width:100%}
.mkc svg{width:min(320px,80vw);height:auto;max-height:min(46vh,340px);overflow:visible;display:block}
.mkc.sm svg{width:min(220px,60vw);max-height:min(34vh,220px)}
.mkc.xs svg{width:min(150px,40vw);max-height:150px}
@media (min-width:768px) and (min-height:640px){.mkc:not(.sm):not(.xs):not(.mk-mini) svg{width:380px;max-height:min(50vh,400px)}}
@media (max-height:480px){.mkc:not(.xs) svg{max-height:52vh}.mkc{gap:6px}}
.mkc-wrap{display:flex;align-items:center;justify-content:center;min-height:calc(100vh - 140px);min-height:calc(100dvh - 140px);padding:16px 0}
.mkc-wrap.sm{min-height:0;padding:12px 0}
.mkc.mk-fit *{animation:none!important;transition:none!important}.mkc.xs{gap:4px}.mkc.xs .say{font-size:calc(13px * var(--fs,1))}
.mkc .say{font:500 calc(16px * var(--fs,1)) Anuphan,sans-serif;color:var(--muted,var(--mute,#6b726c));min-height:22px;text-align:center;padding:0 16px}
.mkc .say span{display:inline-block;animation:mkcSay .4s ease-out}
@keyframes mkcSay{from{opacity:0;transform:translateY(6px)}}
.mkc svg *{transform-box:fill-box}
.mkc svg [transform]{transform-box:view-box;transform-origin:0 0}
/* ตัวแมว: ทุกชิ้นขยับเอง */
.mkc .cat{transform-origin:50% 100%;animation:mkcBreathe 2.4s ease-in-out infinite}
@keyframes mkcBreathe{50%{transform:scale(1.012,.988)}}
.mkc .arm{transform-box:view-box;transform-origin:100px 152px;animation:mkcArm 1.2s ease-in-out infinite}
@keyframes mkcArm{0%,100%{transform:rotate(0)}50%{transform:rotate(-7deg)}}
.mkc .paw{transform-origin:50% 100%}   /* ไม่พับอุ้งมือ (เจ้าของตัดสิน 9 ธ.ค. 2569: พับแล้วดูยับ) แกว่งทั้งแขนอย่างเดียว */
@keyframes mkcBeckon{0%,100%{transform:none}40%,52%{transform:scaleY(.64) skewX(-4deg)}}
.mkc .head{transform-origin:50% 100%;animation:mkcHead 2.4s ease-in-out infinite}
@keyframes mkcHead{50%{transform:rotate(2deg) translateY(1px)}}
.mkc .eyeC{transform-origin:50% 50%;animation:mkcBlink 4.2s infinite}
.mkc .eyeO,.mkc .eyeS,.mkc .eyeW,.mkc .mouthO,.mkc .lray,.mkc .lsp,.mkc .esp{display:none}
.mkc.s3 .eyeC{display:none}.mkc.s3 .eyeO{display:inline}
@keyframes mkcBlink{0%,90%,100%{transform:scaleY(1)}93%,95%{transform:scaleY(.08)}}
.mkc .yawn{display:none}
.mkc .earL{transform-origin:47% 76%;animation:mkcEarL 5s ease-in-out infinite}
.mkc .earR{transform-origin:53% 76%;animation:mkcEarR 3.6s ease-in-out infinite}
@keyframes mkcEarL{0%,80%,100%{transform:rotate(0)}84%{transform:rotate(-14deg)}88%{transform:rotate(4deg)}92%{transform:rotate(-8deg)}}
@keyframes mkcEarR{0%,70%,100%{transform:rotate(0)}74%{transform:rotate(14deg)}78%{transform:rotate(-4deg)}82%{transform:rotate(8deg)}}
.mkc .tail{transform-origin:16% 86%;animation:mkcTail 1.6s ease-in-out infinite alternate}
@keyframes mkcTail{from{transform:rotate(-8deg)}to{transform:rotate(14deg)}}
.mkc .bell{transform-origin:50% 0%;animation:mkcBell 1.2s ease-in-out infinite}
@keyframes mkcBell{0%,100%{transform:rotate(-14deg)}50%{transform:rotate(14deg)}}
.mkc .whisk{transform-origin:50% 50%;animation:mkcWhisk 3s ease-in-out infinite}
@keyframes mkcWhisk{0%,85%,100%{transform:scaleY(1)}90%{transform:scaleY(1.25)}}
.mkc .shine{animation:mkcShine 2.6s ease-in-out infinite}
@keyframes mkcShine{0%,60%{opacity:0;transform:translateX(-10px)}70%{opacity:.9}90%,100%{opacity:0;transform:translateX(24px)}}
.mkc .armR{transform-box:view-box;transform-origin:174px 150px;animation:mkcHold 2.4s ease-in-out infinite}
@keyframes mkcHold{50%{transform:rotate(-2.5deg)}}
/* ท่าแขน: เกร็งกล้ามตอนเพิ่มพลัง · ถือของ = แกว่งเบาๆ แทนกวัก */
.mkc .aF,.mkc .hl{display:none}.mkc.s2 .aF{display:inline}.mkc.s2 .aR{display:none}.mkc.s3 .hl{display:inline}
.mkc .am-hold .paw,.mkc .am-tool .paw,.mkc .am-both .paw{animation:none}
.mkc .am-hold .arm{animation:mkcRaise 2.6s ease-in-out infinite alternate}
@keyframes mkcRaise{from{transform:rotate(-2deg)}to{transform:rotate(3deg)}}
.mkc .am-both .arm,.mkc .am-both .armR,.mkc .am-both .hold{animation:mkcIdle 2.4s ease-in-out infinite}
@keyframes mkcIdle{50%{transform:translateY(-3px)}}
.mkc .flag{animation:mkcFlag 1.4s ease-in-out infinite alternate}
@keyframes mkcFlag{from{transform:rotate(-5deg)}to{transform:rotate(6deg)}}
.mkc .tuft{transform-origin:50% 100%;transform:scaleY(0);transition:transform .5s cubic-bezier(.3,1.6,.5,1)}
.mkc .fur{transition:fill .6s}.mkc .fur-s{transition:stroke .6s}
/* ⚡ เพิ่มพลัง */
.mkc .aura,.mkc .orb,.mkc .bolt{opacity:0;transition:opacity .5s}
.mkc.s2 .kit{filter:drop-shadow(0 0 5px #f7c948) drop-shadow(0 0 12px rgba(247,201,72,.65))}
.mkc.s2 .tuft{transform:scaleY(.55)}
.mkc.s2 .orb{opacity:1;transform-box:view-box;transform-origin:198px 128px;animation:mkcOrb 2.4s linear infinite}
@keyframes mkcOrb{to{transform:rotate(360deg)}}
.mkc.s2 .arm,.mkc.s2 .paw{animation-duration:.8s}
.mkc.s3 .tuft{transform:scaleY(1);animation:mkcTuft .3s ease-in-out infinite alternate}
@keyframes mkcTuft{from{transform:scaleY(.94) skewX(-3deg)}to{transform:scaleY(1.06) skewX(3deg)}}
.mkc.s3 .fur{fill:#f6cd5a}.mkc.s3 .fur-s{stroke:#f6cd5a}
.mkc.s3 .aura{opacity:.85;transform-origin:50% 90%;animation:mkcAura .5s ease-in-out infinite alternate}
.mkc.s3 .a2{transform-origin:50% 100%;animation:mkcAura .35s ease-in-out infinite alternate-reverse}
@keyframes mkcAura{from{transform:scale(.94,.9)}to{transform:scale(1.04,1.08)}}
.mkc.s3 .bolt{opacity:1;animation:mkcBolt .6s steps(2) infinite}
@keyframes mkcBolt{50%{opacity:0}}
.mkc.s3 .cat{animation:mkcShake .12s linear infinite}
@keyframes mkcShake{25%{transform:translate(1px,-1px)}75%{transform:translate(-1px,1px)}}
.mkc.s3 .arm,.mkc.s3 .paw{animation-duration:.5s}
.mkc.s3 .orb{animation-duration:1.1s}
/* กวัก */
.p-wave .fall>g{opacity:0;animation:mkcFall 1.6s cubic-bezier(.5,0,.75,.4) infinite}
.p-wave .fall .c2{animation-delay:.55s}.p-wave .fall .c3{animation-delay:1.1s}
@keyframes mkcFall{0%{opacity:0;transform:translateY(0)}15%{opacity:1}85%{opacity:1}100%{opacity:0;transform:translateY(200px)}}
/* ตกปลา: แขนเหวี่ยงเบ็ดจริง */
.p-fish .paw{animation:none}
.p-fish .arm{animation:mkcCast 3s ease-in-out infinite}
@keyframes mkcCast{0%,52%{transform:rotate(0)}58%{transform:rotate(3deg)}66%{transform:rotate(16deg)}74%,82%{transform:rotate(12deg)}92%{transform:rotate(-5deg)}100%{transform:rotate(0)}}
.p-fish .hook{animation:mkcHook 3s linear infinite}
@keyframes mkcHook{}
.p-fish .line{transform-origin:50% 0;animation:mkcLine 3s ease-in-out infinite}
.p-fish .bob{animation:mkcBob 3s ease-in-out infinite}
.p-fish .prize{opacity:0;animation:mkcPrize 3s ease-in-out infinite}
@keyframes mkcLine{0%,55%{transform:scaleY(1)}75%,85%{transform:scaleY(.3)}100%{transform:scaleY(1)}}
@keyframes mkcBob{0%,10%,30%,50%{transform:translateY(0)}20%,40%{transform:translateY(5px)}55%{transform:translateY(10px)}75%,85%{transform:translateY(-180px)}100%{transform:translateY(0)}}
@keyframes mkcPrize{0%,58%{opacity:0}66%,88%{opacity:1}100%{opacity:0}}
.p-fish .water{animation:mkcWave 2s ease-in-out infinite alternate}
@keyframes mkcWave{to{transform:translateX(-8px)}}
/* กระปุก */
.p-piggy .pig{transform-origin:50% 100%;animation:mkcPig 9s ease-in-out infinite}
@keyframes mkcPig{0%{transform:scale(.86)}100%{transform:scale(1.08)}}
.p-piggy .toss{animation:mkcToss 1.2s cubic-bezier(.4,0,.6,1) infinite}
@keyframes mkcToss{0%{transform:translate(0,0);opacity:0}10%{opacity:1}50%{transform:translate(-30px,-40px)}85%{transform:translate(-60px,70px);opacity:1}100%{transform:translate(-60px,80px);opacity:0}}
/* เครื่องคิดเลข */
.p-write .ln{stroke-dasharray:1;stroke-dashoffset:1}.p-write .ln0{animation:mkcWr0 3s linear infinite}@keyframes mkcWr0{0%,0%{stroke-dashoffset:1;opacity:1}13%,90%{stroke-dashoffset:0;opacity:1}100%{stroke-dashoffset:0;opacity:0}}.p-write .ln1{animation:mkcWr1 3s linear infinite}@keyframes mkcWr1{0%,15%{stroke-dashoffset:1;opacity:1}28%,90%{stroke-dashoffset:0;opacity:1}100%{stroke-dashoffset:0;opacity:0}}.p-write .ln2{animation:mkcWr2 3s linear infinite}@keyframes mkcWr2{0%,30%{stroke-dashoffset:1;opacity:1}43%,90%{stroke-dashoffset:0;opacity:1}100%{stroke-dashoffset:0;opacity:0}}.p-write .ln3{animation:mkcWr3 3s linear infinite}@keyframes mkcWr3{0%,45%{stroke-dashoffset:1;opacity:1}58%,90%{stroke-dashoffset:0;opacity:1}100%{stroke-dashoffset:0;opacity:0}}.p-write .ln4{animation:mkcWr4 3s linear infinite}@keyframes mkcWr4{0%,60%{stroke-dashoffset:1;opacity:1}73%,90%{stroke-dashoffset:0;opacity:1}100%{stroke-dashoffset:0;opacity:0}}
.p-write .arm{animation:mkcScrib .9s ease-in-out infinite}@keyframes mkcScrib{0%,100%{transform:translate(0,0)}25%{transform:translate(-3px,1.5px)}50%{transform:translate(1px,-1px)}75%{transform:translate(-2px,2px)}}
@media (prefers-reduced-motion:reduce){.p-write .ln{animation:none!important;stroke-dashoffset:0}.p-write .arm{animation:none}}
.p-calc .arm,.p-calc .paw{animation-duration:.5s}
.p-calc .k{animation:mkcKey .8s steps(1) infinite}
.p-calc .k1{animation-delay:.16s}.p-calc .k2{animation-delay:.32s}.p-calc .k3{animation-delay:.48s}.p-calc .k4{animation-delay:.64s}
@keyframes mkcKey{0%{fill:#f7c948}20%{fill:#e8ece9}}
.p-calc .rcpt{transform-origin:50% 100%;animation:mkcRcpt 3s ease-out infinite}
@keyframes mkcRcpt{0%{transform:scaleY(.1)}80%{transform:scaleY(1)}100%{transform:scaleY(1)}}
.p-calc .num{animation:mkcBlinkT .4s steps(2) infinite}
@keyframes mkcBlinkT{50%{opacity:.4}}
/* จรวด */
.p-rocket .rk,.p-rocket .cat{animation:mkcFly 1.2s ease-in-out infinite alternate}
@keyframes mkcFly{to{transform:translateY(-14px)}}
.p-rocket .flame{transform-origin:50% 0;animation:mkcFlame .18s linear infinite alternate}
@keyframes mkcFlame{to{transform:scaleY(1.35)}}
.p-rocket .trail>g{opacity:0;animation:mkcTrail 1.2s linear infinite}
.p-rocket .trail .t2{animation-delay:.4s}.p-rocket .trail .t3{animation-delay:.8s}
@keyframes mkcTrail{0%{opacity:1;transform:translateY(0)}100%{opacity:0;transform:translateY(30px)}}
/* นักสืบ */
.p-detective .arm{animation:mkcScan 3.5s ease-in-out infinite}
@keyframes mkcScan{0%,100%{transform:rotate(0)}30%{transform:rotate(-7deg)}60%{transform:rotate(-14deg)}80%{transform:rotate(-5deg)}}
.p-detective .ln{animation:mkcLn 3.5s infinite}
${[0, 1, 2, 3, 4, 5, 6].map(i => `.p-detective .ln${i}{animation-delay:${(i * 0.5).toFixed(1)}s}`).join('')}
@keyframes mkcLn{0%,12%{stroke:#e9b544}20%{stroke:#b9bfba}}
.p-detective .eyeC{animation:mkcSquint 3.5s infinite}
@keyframes mkcSquint{0%,40%,100%{transform:scaleY(1)}50%,70%{transform:scaleY(.45)}}
/* มายากล: ไม้กายสิทธิ์อยู่ในมือ */
.p-magic .paw{animation:none}
.p-magic .arm{animation:mkcSpell 2.4s ease-in-out infinite}
@keyframes mkcSpell{0%,15%{transform:rotate(0)}25%{transform:rotate(12deg)}35%{transform:rotate(-8deg)}45%,100%{transform:rotate(0)}}
.p-magic .pop{opacity:0;animation:mkcPop 2.4s cubic-bezier(.3,1.4,.5,1) infinite}
@keyframes mkcPop{0%,30%{opacity:0;transform:translateY(30px) rotate(-20deg)}50%,80%{opacity:1;transform:translateY(-50px) rotate(10deg)}100%{opacity:0;transform:translateY(-50px) rotate(10deg)}}
.p-magic .sp{transform-origin:50% 50%;opacity:0;animation:mkcSp 2.4s infinite}
.p-magic .sp1{animation-delay:.3s}.p-magic .sp2{animation-delay:.6s}.p-magic .sp3{animation-delay:.9s}
@keyframes mkcSp{40%{opacity:0;transform:scale(.3)}55%{opacity:1;transform:scale(1.2) rotate(45deg)}75%{opacity:0}}
/* เพื่อน */
.p-friends .box{transform:translate(206px,150px);animation:mkcBox 2.4s ease-in-out infinite}
@keyframes mkcBox{0%,10%{transform:translate(206px,150px)}45%,60%{transform:translate(90px,150px)}50%{transform:translate(148px,80px)}100%{transform:translate(206px,150px)}}
.p-friends .buddy .arm,.p-friends .buddy .paw{animation-delay:-.6s}
/* ง่วง: หลับตา หาว หัวสัปหงก */
.p-sleep .eyeC{display:none}.p-sleep .eyeS{display:inline}
.p-sleep .head{animation:mkcNod 4s ease-in-out infinite}
@keyframes mkcNod{0%,100%{transform:rotate(0)}45%,60%{transform:rotate(9deg) translateY(4px)}}
.p-sleep .arm,.p-sleep .paw{animation-duration:2.6s}
.p-sleep .yawn{display:inline;transform-origin:50% 0;animation:mkcYawn 4s ease-in-out infinite}
@keyframes mkcYawn{0%,70%,100%{transform:scale(0)}80%,90%{transform:scale(1)}}
.p-sleep .z{opacity:0;animation:mkcZ 3s ease-out infinite}
.p-sleep .z2{animation-delay:1s}.p-sleep .z3{animation-delay:2s}
@keyframes mkcZ{0%{opacity:0;transform:translate(0,10px)}30%{opacity:1}100%{opacity:0;transform:translate(14px,-20px)}}
.p-sleep.s2 .eyeS,.p-sleep.s3 .eyeS,.p-sleep.s2 .zz,.p-sleep.s3 .zz{display:none}.p-sleep.s2 .eyeC{display:inline}
/* อวกาศ */
.p-astro .cat{animation:mkcFloat 4s ease-in-out infinite}
@keyframes mkcFloat{50%{transform:translateY(-12px) rotate(-3deg)}}
.p-astro .st{transform-origin:50% 50%;animation:mkcTw 1.5s ease-in-out infinite}
.p-astro .st1{animation-delay:.5s}.p-astro .st2{animation-delay:1s}
@keyframes mkcTw{50%{opacity:.2;transform:scale(.5)}}
/* ของตามเทศกาล */
.mkc .swing{transform-origin:20% 0%;animation:mkcSwing 1.4s ease-in-out infinite alternate}
@keyframes mkcSwing{from{transform:rotate(-6deg)}to{transform:rotate(6deg)}}
.mkc .beat{transform-origin:50% 50%;animation:mkcBeat .9s ease-in-out infinite}
@keyframes mkcBeat{0%,100%{transform:scale(1)}15%{transform:scale(1.18)}30%{transform:scale(.96)}45%{transform:scale(1.1)}}
.mkc .float{animation:mkcBobF 2s ease-in-out infinite}
@keyframes mkcBobF{50%{transform:translateY(-4px) rotate(-2deg)}}
.mkc .flame{transform-origin:50% 100%;animation:mkcFlick .25s ease-in-out infinite alternate}
@keyframes mkcFlick{to{transform:scale(.85,1.15) skewX(4deg)}}
.mkc .held .spark{transform-origin:50% 50%;animation:mkcSpark .5s linear infinite}
@keyframes mkcSpark{50%{transform:scale(.75) rotate(20deg);opacity:.6}}
.mkc .glow{animation:mkcGlow 1s steps(2) infinite}
@keyframes mkcGlow{50%{opacity:.3}}
.mkc .flower{transform-origin:50% 50%;animation:mkcSpin 6s linear infinite}
@keyframes mkcSpin{to{transform:rotate(360deg)}}
.mkc .say .say-epic{color:#8a4fc4;font-weight:700}
.mkc .say .say-leg{font-weight:800;background:linear-gradient(90deg,#ff6f91,#ffb02e,#3fbf5a,#5aa9e6,#b57edc);-webkit-background-clip:text;background-clip:text;color:transparent;animation:mkcSay .4s ease-out,mkcPop2 .5s ease-in-out 4}
@keyframes mkcPop2{50%{transform:scale(1.12)}}
/* ⚡ แปลงร่าง: ใช้ภาพ s2/s3 เดิม (เรือง ผมตั้ง ขนทอง แขนเบ่ง รัศมี สายฟ้า) เรียงเป็นลำดับ */
.mkc.tf1 .cat{animation:tfCharge .09s linear infinite}
@keyframes tfCharge{0%,100%{transform:translate(0,2px) scale(1.01,.97)}50%{transform:translate(1px,3px) scale(1.01,.965)}}
.mkc.tf1 .aura{opacity:.35;transition:opacity .9s}
.mkc.tf1 .tuft{transform:scaleY(.25)}
.mkc.tf3 .cat{animation:tfPop .6s cubic-bezier(.3,1.6,.5,1)}
@keyframes tfPop{0%{transform:scale(.94,1.05)}45%{transform:scale(1.08,.95) translateY(-4px)}100%{transform:none}}
.mkc.tf4 .cat{animation:mkcShake .12s linear infinite}
.mkc.tf5 .cat{animation:tfSettle .8s ease-out}
@keyframes tfSettle{0%{transform:scale(1.04)}100%{transform:none}}
.mkc.tf3 .kit{filter:drop-shadow(0 0 6px #fff3b0) drop-shadow(0 0 14px #f7c948)}
.mkc.tf .aR{display:none}.mkc.tf .aF{display:inline}
.mkc.tf:not(.tf3):not(.tf4):not(.tf5) .aR{display:inline}.mkc.tf:not(.tf3):not(.tf4):not(.tf5) .aF{display:none}
.mkc.tf5 .aura{animation:none;opacity:.5;transition:opacity .6s}
/* 🚪 ปุ่มแตะเพื่อเข้า */
.mkc .mk-enter,.mk-pol .mk-enter{font:700 calc(15px * var(--fs,1)) Anuphan,sans-serif;min-height:44px;padding:8px 20px;border-radius:999px;border:2px solid #1c1f1c;background:#f7c948;color:#1c1f1c;cursor:pointer;animation:mkcSay .35s ease-out}
.mkc .mk-enter:focus-visible,.mk-pol .mk-enter:focus-visible{outline:3px solid #5aa9e6;outline-offset:3px}
/* 💃 ท่าเต้น (ครึ่งตัว: ตัวเด้ง ไหล่ หัว แขนสองข้าง หาง · แขนหมุนรอบหัวไหล่ที่จุดเดิม) · --bt = 1 จังหวะ */
.mkc[class*="dance-"] .paw{animation:none}
.mkc[class*="dance-"] .cat,.mkc[class*="dance-"] .head,.mkc[class*="dance-"] .arm,.mkc[class*="dance-"] .armR,.mkc[class*="dance-"] .tail,.mkc[class*="dance-"] .kit{animation-timing-function:cubic-bezier(.45,0,.55,1);animation-iteration-count:infinite}
.mkc[class*="dance-"] .kit{transform-origin:50% 100%}
/* ตกปลา: ฟังก์บราซิล — เด้งหนักทุกจังหวะ ไหล่ขยับซ้ายขวาสลับ แขนกระทุ้ง หัวโยกตามช้ากว่านิด */
.mkc.dance-funk .cat{animation-name:dFunkB;animation-duration:var(--bt)}
@keyframes dFunkB{0%,100%{transform:translateY(0)}18%{transform:translateY(6px) scale(1.015,.975)}55%{transform:translateY(-2px)}}
.mkc.dance-funk .kit{animation-name:dFunkS;animation-duration:calc(var(--bt) * 2)}
@keyframes dFunkS{0%,100%{transform:translateX(0) rotate(0)}25%{transform:translateX(-7px) rotate(-3deg)}50%{transform:translateX(0) rotate(0)}75%{transform:translateX(7px) rotate(3deg)}}
.mkc.dance-funk .head{animation-name:dFunkH;animation-duration:calc(var(--bt) * 2);animation-delay:calc(var(--bt) * -.15)}
@keyframes dFunkH{0%,100%{transform:rotate(0)}25%{transform:rotate(6deg) translateY(2px)}75%{transform:rotate(-6deg) translateY(2px)}}
.mkc.dance-funk .arm{animation-name:dFunkA;animation-duration:var(--bt)}
@keyframes dFunkA{0%,100%{transform:rotate(0)}22%{transform:rotate(-15deg)}60%{transform:rotate(3deg)}}
.mkc.dance-funk .armR{animation-name:dFunkR;animation-duration:calc(var(--bt) * 2)}
@keyframes dFunkR{0%,100%{transform:rotate(0)}25%{transform:rotate(-10deg)}50%{transform:rotate(2deg)}75%{transform:rotate(10deg)}}
.mkc.dance-funk .tail{animation-name:dTail;animation-duration:calc(var(--bt) / 2)}
@keyframes dTail{0%,100%{transform:rotate(-10deg)}50%{transform:rotate(16deg)}}
/* มายากล: ฮิปฮอป — บอดี้โรล (ตัวเป็นคลื่น) แขนเวฟต่อกัน หัวพยักตามบีต */
.mkc.dance-shuffle .cat{animation-name:dRoll;animation-duration:calc(var(--bt) * 2)}
@keyframes dRoll{0%,100%{transform:translateY(0) skewX(0)}25%{transform:translateY(4px) skewX(-5deg)}50%{transform:translateY(-1px) skewX(0)}75%{transform:translateY(4px) skewX(5deg)}}
.mkc.dance-shuffle .head{animation-name:dNod;animation-duration:var(--bt);animation-delay:calc(var(--bt) * -.2)}
@keyframes dNod{0%,100%{transform:rotate(0) translateY(0)}30%{transform:rotate(3deg) translateY(3px)}}
.mkc.dance-shuffle .arm{animation-name:dWaveA;animation-duration:calc(var(--bt) * 2)}
@keyframes dWaveA{0%,100%{transform:rotate(0)}30%{transform:rotate(-20deg)}60%{transform:rotate(8deg)}}
.mkc.dance-shuffle .armR{animation-name:dWaveR;animation-duration:calc(var(--bt) * 2);animation-delay:calc(var(--bt) * -.5)}
@keyframes dWaveR{0%,100%{transform:rotate(0)}30%{transform:rotate(12deg)}60%{transform:rotate(-12deg)}}
.mkc.dance-shuffle .tail{animation-name:dTail;animation-duration:var(--bt)}
/* กระปุก: รันนิ่งแมน — ตัวเด้งขึ้นลงแรง แขนแกว่งสลับเหมือนวิ่ง หัวพยัก */
.mkc.dance-run .cat{animation-name:dRunB;animation-duration:var(--bt)}
@keyframes dRunB{0%,100%{transform:translateY(0) scale(1)}35%{transform:translateY(-8px) scale(.99,1.02)}70%{transform:translateY(2px) scale(1.02,.97)}}
.mkc.dance-run .arm{animation-name:dRunA;animation-duration:calc(var(--bt) * 2)}
@keyframes dRunA{0%,100%{transform:rotate(6deg)}50%{transform:rotate(-16deg)}}
.mkc.dance-run .armR{animation-name:dRunR;animation-duration:calc(var(--bt) * 2)}
@keyframes dRunR{0%,100%{transform:rotate(-12deg)}50%{transform:rotate(10deg)}}
.mkc.dance-run .head{animation-name:dNod;animation-duration:var(--bt);animation-delay:calc(var(--bt) * -.25)}
.mkc.dance-run .tail{animation-name:dTail;animation-duration:var(--bt)}
/* เหรียญตก: ฟลอส — ตัวส่ายข้าง แขนสองข้างแกว่งไปทางเดียวกัน หัวเอียงสวน */
.mkc.dance-floss .kit{animation-name:dFlossK;animation-duration:calc(var(--bt) * 2)}
@keyframes dFlossK{0%,100%{transform:translateX(-7px) rotate(-3deg)}50%{transform:translateX(7px) rotate(3deg)}}
.mkc.dance-floss .arm,.mkc.dance-floss .armR{animation-name:dFlossA;animation-duration:calc(var(--bt) * 2)}
@keyframes dFlossA{0%,100%{transform:rotate(12deg)}50%{transform:rotate(-12deg)}}
.mkc.dance-floss .head{animation-name:dFlossH;animation-duration:calc(var(--bt) * 2);animation-delay:calc(var(--bt) * -.2)}
@keyframes dFlossH{0%,100%{transform:rotate(5deg)}50%{transform:rotate(-5deg)}}
.mkc.dance-floss .tail{animation-name:dTail;animation-duration:var(--bt)}
/* ✨ ความหายาก: ของที่จับได้ */
.mkm *{fill:#fff!important;stroke:#fff!important}
.mkc.lucky-leg .cv.t-leg .lray,.mkc.lucky-epic .cv.t-epic .lray,.mkc .cv.t-leg .lsp,.mkc .cv.t-epic .esp{display:inline}
.mkc .lray,.mkc .lsp,.mkc .esp,.mkc .lit,.mkc .rtw path,.mkc .lsp path,.mkc .esp path{transform-origin:50% 50%}
.mkc .lray{animation:mkcSpin 6s linear infinite}
.mkc .glint{animation:mkcGlint 2.2s cubic-bezier(.45,0,.25,1) infinite}
@keyframes mkcGlint{0%,35%{transform:translateX(0)}75%,100%{transform:translateX(var(--g))}}
.mkc .rtw path,.mkc .lsp path,.mkc .esp path{animation:mkcTwk 1.4s ease-in-out infinite}
.mkc .rtw path:nth-child(2),.mkc .lsp path:nth-child(2n),.mkc .esp path:nth-child(2n){animation-delay:-.7s}
.mkc .rtw path:nth-child(3),.mkc .lsp path:nth-child(3),.mkc .esp path:nth-child(3){animation-delay:-.35s}
@keyframes mkcTwk{0%,100%{transform:scale(.35) rotate(0);opacity:.4}50%{transform:scale(1) rotate(45deg);opacity:1}}
.mkc.lucky-epic .cv.t-epic .lit{animation:mkcPopE 1.8s cubic-bezier(.34,1.4,.5,1)}
@keyframes mkcPopE{0%{transform:scale(1)}22%{transform:scale(1.45)}70%{transform:scale(1.35)}100%{transform:scale(1)}}
.mkc.lucky-epic .cv.t-epic .lray{animation:mkcSpin 6s linear infinite,mkcRayIn 1.8s ease-out}
@keyframes mkcRayIn{0%{opacity:0;scale:.2}25%{opacity:1;scale:1.25}75%{opacity:1;scale:1.15}100%{opacity:0;scale:.7}}
.mkc.lucky-leg .cv.t-leg .lit{animation:mkcRise 3s cubic-bezier(.3,1.25,.4,1)}
@keyframes mkcRise{0%{transform:translate(0,0) scale(1)}20%{transform:translate(var(--ux),var(--up)) scale(2) rotate(-4deg)}32%{transform:translate(var(--ux),var(--up)) scale(1.85) rotate(3deg)}44%,80%{transform:translate(var(--ux),var(--up)) scale(1.9) rotate(0)}100%{transform:translate(0,0) scale(1)}}
.mkc.lucky-leg .cv.t-leg .lray{animation:mkcSpin 6s linear infinite,mkcRayL 3s cubic-bezier(.3,1.2,.4,1)}
@keyframes mkcRayL{0%{opacity:0;scale:.2;translate:0 0}20%,80%{opacity:1;scale:1.6;translate:var(--ux) var(--up)}100%{opacity:0;scale:.8;translate:0 0}}
.mkc.lucky-leg .cv.t-leg .lsp{animation:mkcSpL 3s cubic-bezier(.3,1.2,.4,1)}
@keyframes mkcSpL{0%{scale:.4;translate:0 0}20%,80%{scale:1.6;translate:var(--ux) var(--up)}100%{scale:1;translate:0 0}}
.mkc .cv{--ux:0px;--up:-14px}.p-fish .cv{--ux:14px;--up:-18px}.p-piggy .cv{--ux:-12px;--up:-26px}.p-magic .cv{--ux:4px;--up:-20px}.p-wave .cv{--ux:-80px;--up:40px}.p-wave .c2 .cv{--ux:64px;--up:40px}.p-wave .c3 .cv{--ux:14px;--up:60px}
.mkc .lbu{translate:var(--ux) var(--up)}
/* ระหว่างเผยของ: หยุดเบ็ด/หมวก/เหรียญที่โยน/เหรียญตกไว้กลางทาง ของไม่หายกลางคัน */
.mkc.lucky-leg :is(.hook,.line,.bob,.prize,.pop,.toss,.fall>g),.mkc.lucky-epic :is(.hook,.line,.bob,.prize,.pop,.toss,.fall>g){animation-play-state:paused}
.mkc .lbu>*{opacity:0}
.mkc.lucky-leg .cv.t-leg .lbu>*{animation:mkcBurst 1.3s cubic-bezier(.15,.7,.3,1) .15s both}
@keyframes mkcBurst{0%{opacity:1;transform:translate(0,0) rotate(0) scale(.4)}70%{opacity:1}100%{opacity:0;transform:translate(var(--dx),calc(var(--dy) + 18px)) rotate(var(--rt)) scale(1)}}
.mkc svg>:not(g),.mkc .pig,.mkc .hook .line,.mkc .fall>g{transition:filter .4s}
.mkc.lucky-leg svg>:not(g):not(defs),.mkc.lucky-leg .pig,.mkc.lucky-leg .hook .line{filter:brightness(.88) saturate(.7)}
/* 😺 แมวดีใจ */
.mkc.lucky-leg .eyeC,.mkc.lucky-leg .eyeO,.mkc.lucky-leg .eyeS,.mkc.lucky-leg .mouth,.mkc.lucky-leg .yawn,.mkc.lucky-epic .mouth,.mkc.lucky-epic .yawn{display:none!important}
.mkc.lucky-leg .eyeW,.mkc.lucky-leg .mouthO,.mkc.lucky-epic .mouthO{display:inline}
.mkc.lucky-leg .aR{display:none}.mkc.lucky-leg .aF{display:inline}
.mkc .jd{opacity:0;animation:mkcJet 1s linear infinite}
.mkc .jd1{animation-delay:.25s}.mkc .jd2{animation-delay:.5s}.mkc .jd3{animation-delay:.75s}
@keyframes mkcJet{0%{opacity:1;transform:translate(0,0)}100%{opacity:0;transform:translate(34px,40px)}}
.mkc.f-valentine .blush{fill:#ff8fae}
.mkc .pump{animation:mkcPump .6s ease-in-out infinite alternate}
@keyframes mkcPump{to{transform:translateX(-10px)}}
.mkc .stream path{animation:mkcStream .4s linear infinite}
@keyframes mkcStream{to{stroke-dashoffset:-24}}
.mkc .rose,.mkc .canna{transform-origin:50% 100%;animation:mkcSway2 2s ease-in-out infinite alternate}
@keyframes mkcSway2{from{transform:rotate(-5deg)}to{transform:rotate(5deg)}}
.mkc .smoke{animation:mkcSmoke 2s ease-in-out infinite}
@keyframes mkcSmoke{0%{opacity:.2;transform:translateY(4px)}50%{opacity:.9}100%{opacity:0;transform:translateY(-8px)}}
/* เต็มจอ + ฉลอง */
.mkc-ov{position:fixed;inset:0;z-index:90;display:grid;place-items:center;background:var(--bg,#eff2ee);transition:opacity .3s}
.mkc-ov.out{opacity:0;pointer-events:none}
.mkc.mk-off *{animation-play-state:paused!important}
.mkc-sv{position:fixed;inset:0;z-index:95;display:grid;place-items:center;background:rgba(239,242,238,.86);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);animation:mkcSvIn .2s ease-out;transition:opacity .25s;touch-action:none}
.mkc-sv.out{opacity:0;pointer-events:none}
.mkc-svc{background:var(--card,#fff);border-radius:22px;padding:18px 8px 16px;width:min(300px,84vw);box-shadow:0 10px 30px rgba(0,0,0,.12)}
.mkc-sv .mkc.sm svg{width:min(190px,52vw);max-height:min(30vh,190px)}
.mkc-sv.done .say{color:#2f8a4e;font-weight:600}.mkc-sv.q .say{color:#a4661a}
@keyframes mkcSvIn{from{opacity:0}}
@media (prefers-color-scheme:dark){.mkc-sv{background:rgba(20,22,21,.8)}}
.mkc-rain{position:fixed;inset:0;z-index:120;pointer-events:none;overflow:hidden}
.mkc-rain i{position:absolute;top:-40px;width:30px;height:30px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#f7d27a,#e0a63a 60%,#b9821f);border:2px solid #1c1f1c;display:grid;place-items:center;font:700 16px Anuphan,sans-serif;font-style:normal;color:#1c1f1c;animation:mkcRain 2s cubic-bezier(.4,0,.8,.6) forwards}
@keyframes mkcRain{to{transform:translateY(110vh) rotate(var(--r))}}
@media (prefers-color-scheme: dark){.mkc .sh{fill:rgba(255,255,255,.08)}}
/* 🎭 ฉากเล็ก (mood / tier / piggyBank): ขนาดตาม --mw · ไม่มีข้อความ ไม่ตัด viewBox */
.mkc.mk-mini{display:inline-block;width:auto;gap:0;flex:none;line-height:0;vertical-align:middle}
.mkc.mk-mini svg{width:var(--mw,72px);height:auto;max-height:none;overflow:hidden}
.mkc .vein{transform-origin:50% 50%;animation:mkVein 1.2s ease-in-out infinite}
@keyframes mkVein{0%,100%{transform:scale(.82)}30%{transform:scale(1.18)}48%{transform:scale(1)}}
/* 😾 mad1: เบ่งเป็นจังหวะ (มอร์ฟแขนใน SVG) + ข้อมือม้วนเข้า + อกพอง + คิ้วกระตุก */
.mkc.k-mad1 .paw,.mkc.k-mad2 .paw{animation:none}
.mkc.k-mad1 .arm{animation:mkPumpL 1.2s cubic-bezier(.45,0,.2,1) infinite}
.mkc.k-mad1 .armR,.mkc.k-mad2 .armR{transform-origin:156px 152px}
.mkc.k-mad1 .armR{animation:mkPumpR 1.2s cubic-bezier(.45,0,.2,1) infinite}
@keyframes mkPumpL{0%,100%{transform:rotate(0)}30%,58%{transform:rotate(2.5deg)}}
@keyframes mkPumpR{0%,100%{transform:rotate(0)}30%,58%{transform:rotate(-2.5deg)}}
.mkc.k-mad1 .cat{animation:mkChest 1.2s cubic-bezier(.45,0,.2,1) infinite}
@keyframes mkChest{0%,100%{transform:none}30%,58%{transform:scale(1.014,.992)}}
.mkc.k-mad1 .brow{animation:mkBrow 3.6s ease-in-out infinite}
@keyframes mkBrow{0%,78%,100%{transform:none}82%{transform:translateY(2.5px)}86%{transform:translateY(-1px)}90%{transform:translateY(2px)}95%{transform:none}}
/* 😡 mad2: แดงไล่ขึ้นจากคาง → หูแดง → ควันพุ่ง · ตัวสั่นถี่ (ขยับไปมาที่จุดเดิม ไม่ลอยออก) · กัดฟันกรอด */
.mkc.k-mad2 .rise{animation:mkRise 1.6s cubic-bezier(.35,.1,.3,1) .15s both}
@keyframes mkRise{from{transform:translateY(120px)}}
.mkc.k-mad2 .fl-ear{animation:mkEarIn .9s ease-in 1s both}
@keyframes mkEarIn{from{fill-opacity:0}}
.mkc.k-mad2 .cat{animation:mkTrem .11s linear .9s infinite}
@keyframes mkTrem{0%,100%{transform:translate(0,0)}25%{transform:translate(4px,-2px)}50%{transform:translate(-3.5px,1.5px)}75%{transform:translate(2.5px,2.5px)}}
.mkc.k-mad2 .head,.mkc.k-mad2 .earL,.mkc.k-mad2 .earR,.mkc.k-mad2 .arm,.mkc.k-mad2 .armR,.mkc.k-mad2 .tail{animation:none}
.mkc.k-mad2 .grit{animation:mkGrit .16s steps(2) infinite}
@keyframes mkGrit{50%{transform:translateX(1.2px)}}
.mkc.k-mad2 .vein{animation-duration:.55s}.mkc.k-mad2 .v2{animation-delay:-.25s}
.mkc .steam .pf{opacity:0;transform-origin:50% 50%;animation:mkStL 1.5s cubic-bezier(.2,.55,.4,1) infinite both}
.mkc .steam.r .pf{animation-name:mkStR}
.mkc .steam .stb{opacity:0;transform-origin:50% 90%;animation:mkStub .25s ease-in-out 1.25s infinite alternate forwards}
@keyframes mkStub{from{opacity:.95;transform:translateY(-2px) scale(.36)}to{opacity:.95;transform:translateY(-4px) scale(.48)}}
.mkc .steam .pf:nth-child(1){animation-delay:1.3s}.mkc .steam .pf:nth-child(2){animation-delay:1.8s}.mkc .steam .pf:nth-child(3){animation-delay:2.3s}
.mkc .steam.r .pf:nth-child(1){animation-delay:1.55s}.mkc .steam.r .pf:nth-child(2){animation-delay:2.05s}.mkc .steam.r .pf:nth-child(3){animation-delay:2.55s}
@keyframes mkStL{0%{opacity:.9;transform:translate(0,0) scale(.34)}12%{opacity:1}55%{opacity:.85}100%{opacity:0;transform:translate(-24px,-66px) scale(1.7)}}
@keyframes mkStR{0%{opacity:.9;transform:translate(0,0) scale(.34)}12%{opacity:1}55%{opacity:.85}100%{opacity:0;transform:translate(24px,-66px) scale(1.7)}}
/* ⚡ สายฟ้า: แฟลชสองที สายฟ้าแตกแปลบ (สลับรูป) ประกายไฟรอบตัว ผมสายฟ้ากระตุก */
.mkc.k-t-flash .tz-fl{opacity:0;animation:tzFlash 2s linear infinite}
@keyframes tzFlash{0%,100%{opacity:0}3%{opacity:.9}7%{opacity:.1}11%{opacity:.6}18%{opacity:0}}
.mkc.k-t-flash .tz-bolts{filter:drop-shadow(0 0 5px #ffe066)}
.mkc.k-t-flash .tz-b .v1{opacity:0}
.mkc.k-t-flash .tz-b .v0{animation:tzV0 .2s steps(1) infinite}.mkc.k-t-flash .tz-b .v1{animation:tzV1 .2s steps(1) infinite}
@keyframes tzV0{50%{opacity:0}}@keyframes tzV1{0%{opacity:0}50%{opacity:1}}
.mkc.k-t-flash .tz-b{animation:tzBolt 1.4s steps(1) infinite}
.mkc.k-t-flash .tz-b.b1{animation-delay:-.4s}.mkc.k-t-flash .tz-b.b2{animation-delay:-.75s}.mkc.k-t-flash .tz-b.b3{animation-delay:-1.1s}
@keyframes tzBolt{0%{opacity:1}38%{opacity:0}46%{opacity:1}66%{opacity:0}74%{opacity:1}}
.mkc.k-t-flash .tz-arc path{opacity:0;transform-origin:50% 50%;animation:tzArc .9s steps(1) infinite}
.mkc.k-t-flash .tz-arc .a1{animation-delay:-.3s}.mkc.k-t-flash .tz-arc .a2{animation-delay:-.6s}
@keyframes tzArc{0%{opacity:1;transform:none}12%{opacity:0}30%{opacity:1;transform:scale(-1,1)}42%{opacity:0}}
.mkc.k-t-flash .tz-zap{animation:tzZap 2s linear infinite}
@keyframes tzZap{0%,14%,100%{transform:none}3%{transform:translate(3px,-2px)}6%{transform:translate(-3px,1px)}9%{transform:translate(2px,1px)}}
.mkc.k-t-flash .tz-hair{transform-origin:50% 100%;animation:tzHair .24s steps(2) infinite}
@keyframes tzHair{50%{transform:scaleY(1.07) skewX(-4deg)}}
.mkc.k-t-flash .paw{animation:none}.mkc.k-t-flash .arm{animation:mkPumpL 1s ease-in-out infinite}
/* 💨 สปีด: โน้มตัวไปข้างหน้า วิ่งเด้ง เส้นความเร็วพุ่งไปข้างหลัง ฝุ่นฟุ้งที่เท้า */
.mkc.k-t-speed .tz-run{animation:tzRun .3s ease-in-out infinite alternate}
@keyframes tzRun{to{transform:translateY(-7px)}}
.mkc.k-t-speed .sl{animation:tzLine .55s linear infinite}
.mkc.k-t-speed .s1{animation-delay:-.2s}.mkc.k-t-speed .s2{animation-delay:-.38s}.mkc.k-t-speed .s3{animation-delay:-.1s}.mkc.k-t-speed .s4{animation-delay:-.46s}
@keyframes tzLine{0%{transform:translateX(-12px);opacity:0}20%{opacity:1}100%{transform:translateX(50px);opacity:0}}
.mkc.k-t-speed .du{transform-origin:50% 50%;animation:tzDust .6s ease-out infinite both}
.mkc.k-t-speed .d1{animation-delay:-.2s}.mkc.k-t-speed .d2{animation-delay:-.4s}
@keyframes tzDust{0%{transform:translate(0,0) scale(.3);opacity:0}15%{opacity:1}100%{transform:translate(40px,-12px) scale(1.4);opacity:0}}
.mkc.k-t-speed .arm,.mkc.k-t-speed .paw{animation-duration:.6s}.mkc.k-t-speed .tail{animation-duration:.3s}
/* 🐆 ทันใจ: กระโดดเร็ว ยืด-ยุบตอนถีบ/ลง เงาย่อตามความสูง ภาพติดตา 2 ชั้นตามหลัง */
.mkc.k-t-quick .tz-hop{transform-origin:50% 100%;animation:tzHop .62s linear infinite}
.mkc.k-t-quick .g1 .tz-hop{animation-delay:-.57s}.mkc.k-t-quick .g2 .tz-hop{animation-delay:-.52s}
@keyframes tzHop{0%{transform:translateY(0) scale(1.07,.92);animation-timing-function:ease-out}12%{transform:translateY(-6px) scale(.95,1.06);animation-timing-function:cubic-bezier(.2,.6,.4,1)}50%{transform:translateY(-42px) scale(1);animation-timing-function:cubic-bezier(.6,0,.8,.4)}88%{transform:translateY(-4px) scale(.97,1.04);animation-timing-function:ease-in}100%{transform:translateY(0) scale(1.07,.92)}}
.mkc.k-t-quick .tz-hsh{transform-origin:50% 50%;animation:tzHsh .62s ease-in-out infinite}
@keyframes tzHsh{50%{transform:scale(.62);opacity:.55}}
.mkc.k-t-quick .tl{opacity:0;animation:tzTl .62s linear infinite}
@keyframes tzTl{0%,25%{opacity:0;transform:translateY(-14px)}40%,60%{opacity:.9;transform:none}75%,100%{opacity:0;transform:translateY(-14px)}}
/* 😎 ชิล: โยกช้า ๆ ใส่แว่นกันแดด จิบชาร้อน โน้ตเพลงลอย */
.mkc.k-t-chill .tz-sway{transform-origin:50% 100%;animation:tzSway 3.2s ease-in-out infinite}
@keyframes tzSway{0%,100%{transform:rotate(-2.5deg)}50%{transform:rotate(2.5deg)}}
.mkc.k-t-chill .head{animation:tzHeadC 1.6s ease-in-out infinite}
@keyframes tzHeadC{50%{transform:rotate(-2.5deg) translateY(1px)}}
.mkc.k-t-chill .arm,.mkc.k-t-chill .paw{animation-duration:2.6s}.mkc.k-t-chill .armR{animation-duration:3.2s}
.mkc.k-t-chill .tst path{opacity:0;animation:tzSteam 2.4s ease-out infinite}.mkc.k-t-chill .tst path+path{animation-delay:-1.2s}
@keyframes tzSteam{0%{opacity:0;transform:translateY(4px)}30%{opacity:.9}100%{opacity:0;transform:translateY(-12px)}}
.mkc.k-t-chill .glare{animation:tzGlare 3.2s ease-in-out infinite}
@keyframes tzGlare{0%,62%{opacity:0;transform:translateX(-4px)}74%{opacity:.85}90%,100%{opacity:0;transform:translateX(12px)}}
.mkc.k-t-chill .n0,.mkc.k-t-chill .n1{opacity:0;transform-origin:50% 50%;animation:tzNote 3.2s ease-out infinite}.mkc.k-t-chill .n1{animation-delay:-1.6s}
@keyframes tzNote{0%{opacity:0;transform:translate(0,10px) rotate(-8deg)}25%{opacity:1}100%{opacity:0;transform:translate(6px,-22px) rotate(8deg)}}
/* 🐢 เต่า: เดินอุ้ยอ้ายไปข้างหน้า (พื้นเลื่อนตามหลังช้า ๆ) */
.mkc.k-t-turtle .tz-gr{animation:tzGround 6.4s linear infinite}
@keyframes tzGround{to{transform:translateX(80px)}}
.mkc.k-t-turtle .tz-walk{transform-origin:50% 100%;animation:tzWaddle 1.6s ease-in-out infinite}
@keyframes tzWaddle{0%,100%{transform:translateY(0) rotate(-1.4deg)}25%,75%{transform:translateY(-4px) rotate(0)}50%{transform:translateY(0) rotate(1.4deg)}}
.mkc.k-t-turtle .arm,.mkc.k-t-turtle .paw{animation-duration:1.6s}
/* 🐌 หอยทาก: ไถลช้า ยืดหด ทิ้งรอยเมือกวาว หนวดไหว */
.mkc.k-t-snail .tz-glide{transform-origin:50% 100%;animation:tzGlide 3.6s ease-in-out infinite}
@keyframes tzGlide{50%{transform:scale(1.022,.985) translateX(-3px)}}
.mkc.k-t-snail .tz-gl{animation:tzGl 4s linear infinite}
@keyframes tzGl{to{transform:translateX(48px)}}
.mkc.k-t-snail .tz-gl path{animation:tzShim 1.4s ease-in-out infinite}.mkc.k-t-snail .tz-gl path:nth-child(2n){animation-delay:-.7s}
@keyframes tzShim{50%{opacity:.15}}
.mkc.k-t-snail .ant{transform-box:view-box;animation:tzAnt 1.8s ease-in-out infinite}
.mkc.k-t-snail .al{transform-origin:112px 58px}.mkc.k-t-snail .ar{transform-origin:144px 58px;animation-delay:-.5s}
@keyframes tzAnt{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(7deg)}}
.mkc.k-t-snail .arm,.mkc.k-t-snail .paw{animation-duration:2.4s}
/* 💤 จำศีล: ห่มผ้าหลับ หายใจช้า ฟองจมูกพองตามลมหายใจออก Zzz ลอย */
.mkc.k-t-hib .tz-sleep{transform-origin:50% 100%;animation:tzBreath 4.8s ease-in-out infinite}
@keyframes tzBreath{0%,100%{transform:none}45%{transform:scale(1.012,1.03)}}
.mkc.k-t-hib .head{animation:tzNodH 4.8s ease-in-out infinite}
@keyframes tzNodH{0%,100%{transform:rotate(7deg) translateY(5px)}45%{transform:rotate(4.5deg) translateY(2px)}}
.mkc.k-t-hib .eyeC,.mkc.k-t-hib .arm,.mkc.k-t-hib .armR,.mkc.k-t-hib .hold,.mkc.k-t-hib .earL,.mkc.k-t-hib .earR{animation:none}
.mkc.k-t-hib .bub{transform-origin:10% 45%;animation:tzBub 4.8s ease-in-out infinite}
@keyframes tzBub{0%,100%{transform:scale(1.15)}45%{transform:scale(.4)}}
.mkc.k-t-hib .tz-z path{opacity:0;transform-origin:50% 50%;animation:tzZ 3.6s ease-out infinite}
.mkc.k-t-hib .tz-z path:nth-child(2){animation-delay:1.2s}.mkc.k-t-hib .tz-z path:nth-child(3){animation-delay:2.4s}
@keyframes tzZ{0%{opacity:0;transform:translate(-6px,10px) scale(.6)}25%{opacity:1}100%{opacity:0;transform:translate(10px,-18px) scale(1.1)}}
.mkc.k-t-hib .tail{animation-duration:4.8s}
/* 🐷 กระปุกกองกลาง: หมูโตขึ้นตอนเปิด → แมวเหวี่ยงมือโยนเหรียญ เหรียญหมุนโค้งลงช่อง หมูกลืนเด้ง */
.mkc.k-pbank{display:inline-flex;flex-direction:column;align-items:center;gap:2px;line-height:normal}
.mkc.k-pbank .pb-lbl{font:600 calc(13px * var(--fs,1)) Anuphan,sans-serif;color:var(--mute,var(--muted,#6b726c));line-height:1.3}
.mkc.k-pbank .pg-k{transform-origin:50% 100%;transform:scale(var(--k));animation:pbGrow 1.5s cubic-bezier(.3,1.35,.5,1) .15s both}
@keyframes pbGrow{from{transform:scale(.42)}}
.mkc.k-pbank .pg-g{transform-origin:50% 100%;animation:pbGulp 2.4s ease-out 1.7s infinite}
@keyframes pbGulp{0%,62%,80%,100%{transform:none}66%{transform:scale(1.05,.95)}72%{transform:scale(.98,1.03)}}
.mkc.k-pbank .pbx{animation:pbX 2.4s linear 1.7s infinite both}
@keyframes pbX{0%,14%{transform:translateX(0)}60%,100%{transform:translateX(var(--dx))}}
.mkc.k-pbank .pby{animation:pbY 2.4s 1.7s infinite both}
@keyframes pbY{0%,14%{transform:translateY(0);animation-timing-function:cubic-bezier(.25,.6,.45,1)}37%{transform:translateY(var(--h));animation-timing-function:cubic-bezier(.55,0,.75,.45)}60%{transform:translateY(var(--dy));animation-timing-function:ease-in}70%,100%{transform:translateY(calc(var(--dy) + 24px))}}
.mkc.k-pbank .pbs{transform-origin:50% 50%;animation:pbS 2.4s linear 1.7s infinite both}
@keyframes pbS{0%,9%{opacity:0;transform:scale(.6)}14%{opacity:1;transform:rotate(0) scale(1)}50%{transform:rotate(250deg) scale(1)}58%{transform:rotate(345deg) scale(1)}62%{transform:rotate(360deg) scale(.18,1)}69%{opacity:1;transform:rotate(360deg) scale(.18,1)}70%,100%{opacity:0;transform:scale(.18,1)}}
.mkc.k-pbank .pb-cat .paw{animation:none}
.mkc.k-pbank .pb-cat .arm{animation:pbArm 2.4s 1.7s infinite both}
@keyframes pbArm{0%,100%{transform:rotate(0)}8%{transform:rotate(7deg);animation-timing-function:cubic-bezier(.6,0,.4,1)}14%{transform:rotate(-16deg)}24%{transform:rotate(-11deg)}42%{transform:rotate(0)}}
.mkc.k-pbank .pb-sp path{transform-origin:50% 50%;animation:mkcTwk 1.4s ease-in-out infinite}.mkc.k-pbank .pb-sp path:nth-child(2){animation-delay:-.5s}.mkc.k-pbank .pb-sp path:nth-child(3){animation-delay:-.9s}
/* 🫙 กระปุกใส: เห็นแบงก์/เหรียญข้างใน · ไม่มีแมวข้าง ๆ · โตตอนเปิดครั้งแรก · m-pay จุกใต้ท้องเด้ง เงินไหลลงไอคอนบิล + ใบเสร็จ · m-in เงินหล่นลงช่อง · m-close หมูแตก กองเงินแยกไปที่ชิปคน (smash = ค้อนทุบ) */
.mkc.k-pglass{display:inline-flex;flex-direction:column;align-items:center;gap:2px;line-height:normal;max-width:100%}
.mkc.k-pglass svg{width:var(--mw,72px);max-width:100%}
.mkc.k-pglass svg *{transform-box:view-box}   /* จุดหมุนทุกอันเป็นพิกัดในกลุ่มของตัวเอง (ไม่ใช่กรอบชิ้นงาน) */
.mkc.k-pglass .pb-lbl{font:600 calc(13px * var(--fs,1)) Anuphan,sans-serif;color:var(--mute,var(--muted,#6b726c));line-height:1.3;text-align:center}
.mkc.k-pglass .gl-ln{stroke:#1c1f1c}.mkc.k-pglass .gp-web{stroke:#868e94}
.mkc.k-pglass .gp-dl.in{fill:#2b8a3e;stroke:#fff}
.mkc.k-pglass .gp-k{transform-origin:0 0;transform:scale(var(--k))}
.mkc.k-pglass .gp-k.grow{animation:gpGrow 1.4s cubic-bezier(.3,1.35,.5,1) .15s both}
@keyframes gpGrow{from{transform:scale(.45)}}
.mkc.k-pglass .gp-gl{animation:gpGl 5.5s ease-in-out 2.2s infinite both}
@keyframes gpGl{0%{transform:translateX(-90px)}28%,100%{transform:translateX(200px)}}
.mkc.k-pglass .gp-old,.mkc.k-pglass .gf,.mkc.k-pglass .gp-dl{opacity:0}
.mkc.k-pglass .gp-old{animation:gpOld .4s ease-in var(--gd) both}
@keyframes gpOld{from{opacity:1}to{opacity:0;transform:translateY(3px)}}
.mkc.k-pglass.m-in .gp-new{animation:gpNew .55s cubic-bezier(.3,1.5,.5,1) var(--gd) both}
@keyframes gpNew{from{opacity:0;transform:translateY(-6px)}}
.mkc.k-pglass.m-in .gp-t{animation:gpGulp .6s ease-out var(--gd) both}
@keyframes gpGulp{0%,100%{transform:none}30%{transform:scale(1.04,.95)}60%{transform:scale(.98,1.03)}}
.mkc.k-pglass.m-in .gf{animation:gfIn 1s cubic-bezier(.5,0,.75,.4) both}
@keyframes gfIn{0%{opacity:0;transform:translate(var(--dx),var(--dy)) rotate(var(--r))}12%{opacity:1}72%{opacity:1;transform:translate(0,-4px) rotate(0) scale(1)}86%{opacity:1;transform:translate(0,4px) scale(.2,.9)}100%{opacity:0;transform:translate(0,8px) scale(.1,.8)}}
.mkc.k-pglass .gf.nt .fl{animation:gfFl .45s ease-in-out 4 alternate both}
@keyframes gfFl{from{transform:rotate(-9deg) skewX(6deg)}to{transform:rotate(9deg) skewX(-6deg)}}
.mkc.k-pglass .gp-dl{animation:gpDl 2.4s ease-out both}
@keyframes gpDl{0%{opacity:0;transform:translateY(8px)}14%{opacity:1;transform:none}75%{opacity:1;transform:translateY(-12px)}100%{opacity:0;transform:translateY(-18px)}}
/* 💸 จ่ายออก: ขั้นของกองในกระปุก · จุก · เงินไหล (แกน x เส้นตรง แกน y เร่งลงแบบตก) · ไอคอน · ใบเสร็จ · ตรา */
.mkc.k-pglass .gx-st,.mkc.k-pglass .gx-ic,.mkc.k-pglass .gx-rc,.mkc.k-pglass .gx-fx{opacity:0}
.mkc.k-pglass .gx-st.gx-last,.mkc.k-pglass .gx-ic.gx-last,.mkc.k-pglass .gx-rc.gx-last{opacity:1}
@keyframes gxIn{from{opacity:0}to{opacity:1}}
@keyframes gxOut{from{opacity:1}to{opacity:0}}
@keyframes gxGone{from{opacity:1;transform:none}to{opacity:0;transform:translateX(-14px)}}
.mkc.k-pglass .gx-plug{transform-origin:2px -3px}
@keyframes gxPlug{0%{transform:none}40%{transform:translate(4px,10px) rotate(30deg)}100%{transform:translate(30px,6px) rotate(80deg)}}
@keyframes gxPlugB{from{transform:translate(30px,6px) rotate(80deg)}to{transform:none}}
.mkc.k-pglass .gx-fx{animation:gxFx .9s linear both}
@keyframes gxFx{0%{opacity:0;transform:none}8%{opacity:1}85%{opacity:1}100%{opacity:0;transform:translateX(var(--dx))}}
.mkc.k-pglass .gx-fy{animation:gxFy .9s cubic-bezier(.45,0,.9,.55) both}
@keyframes gxFy{0%{transform:scale(.4)}20%{transform:translateY(6px) scale(.9)}100%{transform:translateY(var(--dy)) rotate(var(--r)) scale(.55)}}
@keyframes gxPop{from{opacity:0;transform:scale(0)}to{opacity:1;transform:none}}
@keyframes gxHit{0%,100%{transform:none}40%{transform:scale(1.14,.88)}70%{transform:scale(.96,1.05)}}
@keyframes gxRc{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}
.mkc.k-pglass .gx-stamp{transform-origin:0 0}
@keyframes gxStamp{from{opacity:0;transform:scale(2.4)}to{opacity:1;transform:none}}
.mkc.k-pglass .gx-more{fill:var(--mute,var(--muted,#6b726c))}
/* 🔨 ปิดกอง */
.mkc.k-pglass .gx-cb{fill:#fff;stroke:#e4ddd0;stroke-width:1.4}.mkc.k-pglass .gx-chip.me .gx-cb{stroke:#e0a43a;stroke-width:2.4}
.mkc.k-pglass .gx-nm{fill:#2f3438}.mkc.k-pglass .gx-am.back{fill:#2b8a3e}.mkc.k-pglass .gx-am.top{fill:#d6336c}.mkc.k-pglass .gx-am.hold{fill:#3b4045}.mkc.k-pglass .gx-am.even{fill:#868e94}
.mkc.k-pglass .gx-whole,.mkc.k-pglass .gx-ham,.mkc.k-pglass .gx-cr,.mkc.k-pglass .gx-bang{opacity:0}
.mkc.k-pglass.smash .gx-whole{animation:gxOut .06s linear 1.12s both}
.mkc.k-pglass.smash .gx-brk{animation:gxIn .01s linear 1.12s both}
.mkc.k-pglass .gx-ham{transform-origin:0 0}
.mkc.k-pglass.smash .gx-ham{animation:gxHam 1.3s cubic-bezier(.4,0,.3,1) .1s both}
@keyframes gxHam{0%{opacity:0;transform:rotate(-14deg)}12%{opacity:1;transform:rotate(-8deg)}42%{transform:rotate(-1deg)}55%{transform:rotate(-34deg);animation-timing-function:ease-out}62%{transform:rotate(-29deg)}82%{opacity:1;transform:rotate(-30deg)}100%{opacity:0;transform:rotate(-22deg)}}
.mkc.k-pglass.smash .gx-cr{stroke-dasharray:60;animation:gxCr .3s ease-out .82s both}
@keyframes gxCr{from{opacity:1;stroke-dashoffset:60}to{opacity:1;stroke-dashoffset:0}}
.mkc.k-pglass.smash .gx-bang{transform-origin:0 0;animation:gxBang .45s ease-out .8s both}
@keyframes gxBang{0%{opacity:0;transform:scale(.3)}30%{opacity:1}100%{opacity:0;transform:scale(1.5)}}
.mkc.k-pglass.smash .gx-sh{animation:gxSh .75s cubic-bezier(.3,.6,.4,1.2) both}
@keyframes gxSh{from{transform:translate(var(--sx),var(--sy)) rotate(var(--sr))}}
.mkc.k-pglass.smash .gx-hd{animation:gxHd .8s cubic-bezier(.4,.1,.5,1.25) both}
@keyframes gxHd{from{transform:translate(-80px,-66px) rotate(34deg) translate(80px,66px) translate(12px,-34px)}}
.mkc.k-pglass.smash .gx-chip{animation:gxIn .4s ease-out 1.25s both}
.mkc.k-pglass.smash .gx-pile{animation:gxPile .75s cubic-bezier(.3,.7,.4,1.15) both}
@keyframes gxPile{from{opacity:0;transform:translate(var(--fx),var(--fy)) scale(1.8)}25%{opacity:1}}
.mkc.k-pglass.smash .gx-am{animation:gxRc .35s ease-out both}
@media (prefers-color-scheme: dark){.mkc.k-pglass .gl-ln{stroke:#dfe6e9}.mkc.k-pglass .gl-sl{fill:#0b0d0b;stroke:#dfe6e9;stroke-width:1.5}.mkc.k-pglass .gl-tn{stop-opacity:.3}.mkc.k-pglass .gl-tn2{stop-opacity:.5}.mkc.k-pglass .gl-fr{fill:#5a3d47}.mkc.k-pglass .gp-dl{stroke:#1c1f1c}.mkc.k-pglass .gp-dl.in{fill:#69db7c}
  .mkc.k-pglass .gx-cb{fill:#23282b;stroke:#3a4146}.mkc.k-pglass .gx-nm{fill:#e9ecef}.mkc.k-pglass .gx-am.back{fill:#69db7c}.mkc.k-pglass .gx-am.top{fill:#ff8fab}.mkc.k-pglass .gx-am.hold{fill:#dee2e6}}
@media (prefers-reduced-motion: reduce){.mkc.k-pglass *{animation:none!important}}
/* 🎆 ปีใหม่: พลุพุ่งแล้วแตก กระดาษสีปลิว แมวเต้นตามจังหวะ 120 bpm (ไฟเย็นในมือ) */
.mkc.p-newyear .fwt{stroke-dasharray:16 2000;stroke-dashoffset:0;opacity:0;animation:nyTrail 3s linear infinite both}
@keyframes nyTrail{0%{opacity:1;stroke-dashoffset:calc(16px - var(--rise))}26%{opacity:1;stroke-dashoffset:0}30%,100%{opacity:0;stroke-dashoffset:0}}
.mkc.p-newyear .fwb{transform-origin:50% 50%;opacity:0;animation:nyBurst 3s cubic-bezier(.2,.7,.3,1) infinite both}
@keyframes nyBurst{0%,26%{opacity:0;transform:scale(.15)}30%{opacity:1;transform:scale(.5)}56%{opacity:1;transform:scale(1.05)}82%{opacity:0;transform:translateY(8px) scale(1.25)}100%{opacity:0;transform:scale(1.25)}}
.mkc.p-newyear .cf{transform-origin:50% 50%;animation:nyConf 3s linear infinite both}
@keyframes nyConf{0%{opacity:0;transform:translate(0,0) rotate(0)}6%{opacity:1}25%{transform:translate(var(--sw),62px) rotate(180deg) scale(1,.35)}50%{transform:translate(0,126px) rotate(360deg)}75%{transform:translate(calc(var(--sw) * -1),190px) rotate(540deg) scale(.4,1)}92%{opacity:1}100%{opacity:0;transform:translate(0,250px) rotate(720deg)}}
.mkc.p-newyear .cat{animation:nyB .5s cubic-bezier(.45,0,.55,1) infinite}
@keyframes nyB{0%,100%{transform:translateY(0)}20%{transform:translateY(5px) scale(1.012,.982)}55%{transform:translateY(-6px)}}
.mkc.p-newyear .kit{transform-origin:50% 100%;animation:nyS 1s ease-in-out infinite}
@keyframes nyS{0%,100%{transform:rotate(-3deg) translateX(-4px)}50%{transform:rotate(3deg) translateX(4px)}}
.mkc.p-newyear .head{animation:dNod .5s ease-in-out infinite;animation-delay:-.1s}
.mkc.p-newyear .arm{animation:nyA .5s ease-in-out infinite}
@keyframes nyA{0%,100%{transform:rotate(0)}30%{transform:rotate(-10deg)}}
.mkc.p-newyear .armR{animation:nyR 1s ease-in-out infinite}
@keyframes nyR{50%{transform:rotate(-6deg)}}
.mkc.p-newyear .tail{animation:dTail .5s ease-in-out infinite}
.mkc.p-newyear.ny-hype .kit{animation-duration:.5s}.mkc.p-newyear.ny-hype .arm{animation-name:nyA;animation-duration:.25s}
/* 🚓 แมวตำรวจ: โน้มตัวมาข้างหน้า · กระบองง้างขึ้นแล้วฟาดลงฝ่ามือ (เร่งตอนลง เด้งนิดหลังกระทบ) · ฝ่ามือ+แขนซ้ายยุบรับแรง · คิ้วเลิกกระตุก · ไฟไซเรนสลับแดงน้ำเงิน */
.mk-bless{outline:0;position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:24px;overflow:hidden;background:radial-gradient(circle at 50% 38%,#8f63f0,#2a1760 70%);color:#fff;font-family:Anuphan,sans-serif;text-align:center;animation:mkbIn .35s ease both}.mk-bless.w-f{background:radial-gradient(circle at 50% 38%,#77708f,#1d1a2c 70%)}.mk-bless.w-d{background:radial-gradient(circle at 50% 38%,#e98a5a,#5a2333 70%)}
.mkb-ray{position:absolute;left:50%;top:38%;width:200vmax;height:200vmax;margin:-100vmax;background:repeating-conic-gradient(rgba(255,230,150,.2) 0 7deg,transparent 7deg 18deg);animation:mkbSpin 40s linear infinite}
.mkb-in{position:relative;display:flex;flex-direction:column;align-items:center;gap:10px;width:min(330px,100%)}.mkb-in small{font-size:16px;font-weight:600;color:#ffe9a8}.mkb-in img{width:190px;height:190px;border-radius:50%;border:5px solid #ffe08a;box-shadow:0 0 44px rgba(255,220,120,.7);background:#fff}.mkb-in h3{margin:6px 0 0;font-size:30px;line-height:1.35}.mkb-in p{margin:0;font-size:17px;line-height:1.7}.mkb-in .mkb-no{font-size:14px;opacity:.9}.mkb-rw{padding:8px 18px;border-radius:99px;background:#ffd447;color:#2a1b5e;font-size:17px}.mkb-in button{margin-top:14px;min-width:200px;min-height:50px;padding:10px 24px;border-radius:99px;border:2px solid #1c1f1c;background:#fff;color:#1c1f1c;font:700 17px Anuphan,sans-serif;cursor:pointer}
@keyframes mkbIn{from{opacity:0}}@keyframes mkbSpin{to{transform:rotate(360deg)}}.mk-bless.big{place-items:end center;padding-bottom:max(26px,env(safe-area-inset-bottom));background:#0c061c}.mkb-bg{position:absolute;inset:-4%;width:108%;height:108%;object-fit:cover;animation:mkbZoom 16s ease-in-out infinite alternate}
.mkb-dk{position:absolute;inset:0;background:#0a0418;animation:mkbDk 1.7s ease-out both}.mk-bless.big::after{content:"";position:absolute;inset:auto 0 0;height:56%;background:linear-gradient(transparent,rgba(12,6,28,.92) 60%);pointer-events:none}
.mk-bless.big .mkb-in{z-index:3}.mk-bless.big .mkb-in>*{animation:mkbTx .7s cubic-bezier(.2,.8,.3,1) both 1.25s}.mk-bless.big .mkb-in>h3{animation-delay:1.4s;font-size:34px;text-shadow:0 0 18px rgba(var(--bc),.9)}.mk-bless.big .mkb-in>p{animation-delay:1.6s}.mk-bless.big .mkb-in>.mkb-rw{animation-delay:1.8s}.mk-bless.big .mkb-in>button{animation:mkbTx .7s cubic-bezier(.2,.8,.3,1) 1.7s both,mkbPe 1.8s step-end both}@keyframes mkbPe{0%{visibility:hidden}100%{visibility:visible}}
.mkb-fig{position:absolute;z-index:2;left:0;right:0;top:max(3%,env(safe-area-inset-top));height:57%;display:grid;grid-template:100%/100%;place-items:center}.mkb-in0,.mkb-in1{grid-area:1/1;display:grid;grid-template:100%/100%;place-items:center;width:100%;height:100%}.mkb-in0{animation:mkbRise 1.25s cubic-bezier(.16,1,.3,1) .75s both}
.mkb-rig{position:relative;aspect-ratio:var(--w)/var(--h);width:min(86vw,calc(52vh*var(--w)/var(--h)))}.mkb-rig .L{position:absolute;display:block;max-width:none}.mkb-rig .G{position:absolute;inset:0}
.mkb-aura{grid-area:1/1;width:min(120vw,74vh);aspect-ratio:1;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.65) 0,rgba(var(--bc),.8) 28%,rgba(var(--bc),0) 66%);animation:mkbAura 3.4s ease-in-out infinite,mkbFade .9s ease-out .7s both}
.mkb-mc{grid-area:1/1;width:min(98vw,60vh);color:#fff;opacity:.9;animation:mkbMc 1.5s cubic-bezier(.16,1,.3,1) .25s both}.mkb-mc{aspect-ratio:1;position:relative}.mkb-mc svg{position:absolute;inset:0;width:100%;height:100%}.mkb-mc .a{animation:mkbSpin 46s linear infinite}.mkb-mc .b{animation:mkbSpin 32s linear infinite reverse}
.mkb-beam{position:absolute;left:50%;top:-20%;bottom:-6%;width:min(62vw,300px);transform:translateX(-50%);background:linear-gradient(90deg,transparent,rgba(var(--bc),.55) 22%,rgba(255,255,255,.95) 50%,rgba(var(--bc),.55) 78%,transparent);-webkit-mask-image:linear-gradient(#000 70%,transparent);mask-image:linear-gradient(#000 70%,transparent);animation:mkbBeam 2.2s ease-in-out both}
.mkb-ring{position:absolute;left:50%;top:50%;width:60vw;max-width:320px;aspect-ratio:1;margin:calc(max(-30vw,-160px)) 0 0 calc(max(-30vw,-160px));border-radius:50%;border:3px solid rgba(var(--bc),.95);animation:mkbRing 3.6s ease-out 1.1s infinite both}.mkb-ring.r2{animation-delay:2.9s}
.mkb-sp{position:absolute;z-index:2;bottom:24%;width:var(--s);height:var(--s);animation:mkbUp 5s linear infinite both}.mkb-sp svg{width:100%;height:100%;display:block}.mkb-fl,.mkb-fz{position:absolute;inset:0;z-index:4;background:radial-gradient(circle at 50% 33%,#fff,rgba(var(--bc),.5) 35%,transparent 70%);pointer-events:none;opacity:0;animation:mkbFl 1.3s ease-out both}.m8 .mkb-fl{background:radial-gradient(circle at 50% 33%,#ff8ad6,rgba(80,10,100,.7) 40%,transparent 75%)}
@keyframes mkbDk{0%,42%{opacity:.86}100%{opacity:0}}@keyframes mkbTx{from{opacity:0;transform:translateY(18px)}}@keyframes mkbFade{from{opacity:0}}@keyframes mkbRise{0%{opacity:0;transform:translateY(-12%) scale(1.12)}35%{opacity:1}100%{transform:none}}
@keyframes mkbAura{50%{transform:scale(1.1)}}@keyframes mkbMc{from{opacity:0;transform:scale(.2) rotate(-120deg)}}@keyframes mkbBeam{0%{transform:translateX(-50%) scaleX(0);opacity:0}28%{transform:translateX(-50%) scaleX(.22);opacity:1}46%{transform:translateX(-50%) scaleX(1.35);opacity:1}100%{transform:translateX(-50%) scaleX(.9);opacity:.16}}
@keyframes mkbZoom{to{transform:scale(1.1)}}@keyframes mkbRing{0%{transform:scale(.5);opacity:0}12%{opacity:.9}100%{transform:scale(2);opacity:0}}@keyframes mkbUp{0%{transform:translateY(0) rotate(var(--r));opacity:0}14%{opacity:1}80%{opacity:.9}100%{transform:translateY(-72vh) rotate(calc(var(--r) + 200deg));opacity:0}}@keyframes mkbDown{0%{transform:translateY(-78vh) rotate(var(--r));opacity:0}12%{opacity:1}65%{opacity:1}100%{transform:translateY(-8vh) rotate(calc(var(--r) + 420deg));opacity:0}}
@keyframes mkbFl{0%,46%{opacity:0}56%{opacity:.7}100%{opacity:0}}
/* ท่าร่วม: หัวเอนนุ่มๆ หางสะบัด กะพริบตา */
.L-head{animation:mkHead 5.2s ease-in-out infinite}.L-shut{opacity:0;animation:mkHead 5.2s ease-in-out infinite,mkBlink 5.2s linear infinite}.L-tail{animation:mkTail 3.4s ease-in-out infinite}.L-back{animation:mkbSpin 60s linear infinite}.mkb-in1{animation:mkbBob 5.2s ease-in-out infinite}
@keyframes mkbBob{50%{transform:translateY(-2.6%)}}@keyframes mkHead{0%,100%{transform:rotate(-1.8deg)}50%{transform:rotate(1.8deg) translateY(-.8%)}}@keyframes mkBlink{0%,55.9%,60.1%,100%{opacity:0}56%,60%{opacity:1}}@keyframes mkTail{0%,100%{transform:rotate(-7deg)}50%{transform:rotate(9deg)}}
/* 0 กระพือปีก ชูเหรียญ เหรียญโปรย */
.m0 .mkb-mc{color:#a85a08}.m1 .mkb-mc{color:#6b54c8}.m3 .mkb-mc{color:#1c6fc4}.mk-bless.m0::after{background:linear-gradient(transparent,rgba(96,44,8,.8) 34%,rgba(20,8,16,.95) 66%)}.mk-bless.m1::after{background:linear-gradient(transparent,rgba(74,52,140,.78) 34%,rgba(14,8,34,.95) 66%)}.mk-bless.m3::after{background:linear-gradient(transparent,rgba(12,52,110,.8) 34%,rgba(8,10,32,.95) 66%)}
.m0 .L-low{animation:mk0l 2.4s ease-in-out .2s infinite}@keyframes mk0l{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg)}}
.m0 .mkb-in1{animation:mk0 2.4s cubic-bezier(.45,0,.55,1) infinite}.m0 .L-wl{animation:mk0wl 2.4s cubic-bezier(.45,0,.55,1) infinite}.m0 .L-wr{animation:mk0wr 2.4s cubic-bezier(.45,0,.55,1) infinite}.m0 .L-al{animation:mk0al 4.8s ease-in-out infinite}.m0 .L-ar{animation:mk0ar 4.8s ease-in-out infinite}.m0 .mkb-sp{bottom:30%;animation-name:mkbDown}
@keyframes mk0{0%,100%{transform:translateY(1.6%)}42%{transform:translateY(-3.4%)}}@keyframes mk0wl{0%,100%{transform:rotate(11deg) scaleY(1.06)}42%{transform:rotate(-17deg) scaleX(.86)}}@keyframes mk0wr{0%,100%{transform:rotate(-11deg) scaleY(1.06)}42%{transform:rotate(17deg) scaleX(.86)}}@keyframes mk0al{0%,100%{transform:rotate(-7deg)}50%{transform:rotate(8deg)}}@keyframes mk0ar{0%,100%{transform:rotate(7deg)}50%{transform:rotate(-8deg)}}
/* 1 แขนเป็นคานชั่ง จานแกว่งตาม */
.m1 .G-al,.m1 .G-ar{animation:mk1 5.6s ease-in-out infinite}.m1 .L-pl,.m1 .L-pr{animation:mk1p 5.6s ease-in-out infinite}.m1 .L-low{animation:mk1f 5.6s ease-in-out infinite}
@keyframes mk1{0%,100%{transform:rotate(8deg)}50%{transform:rotate(-8deg)}}@keyframes mk1p{0%,100%{transform:rotate(-8deg)}18%{transform:rotate(-13deg)}50%{transform:rotate(8deg)}68%{transform:rotate(13deg)}}@keyframes mk1f{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(4deg)}}
/* 2 นั่งสมาธิ นาฬิกาทรายพลิก วงเวลาหมุน */
.m2 .mkb-in1{animation:mkB2 6.4s ease-in-out infinite}.m2 .L-back{animation-duration:26s}.m2 .L-mid{animation:mk2 7s cubic-bezier(.6,0,.3,1) infinite}.m2 .L-body{animation:mk2b 6.4s ease-in-out infinite}.m2 .L-head{animation:mk2h 6.4s ease-in-out infinite}
.m2 .L-al{animation:mk2l 6.4s ease-in-out infinite}.m2 .L-ar{animation:mk2r 6.4s ease-in-out infinite}@keyframes mk2l{50%{transform:rotate(4deg)}}@keyframes mk2r{50%{transform:rotate(-4deg)}}@keyframes mkB2{50%{transform:translateY(-5%)}}
@keyframes mk2{0%,30%{transform:none}46%,80%{transform:rotate(180deg)}96%,100%{transform:rotate(360deg)}}@keyframes mk2b{50%{transform:scale(1.015,1.02)}}@keyframes mk2h{0%,100%{transform:rotate(-1.200deg)}50%{transform:translateY(-1.6%) rotate(1.200deg)}}
/* 3 เงื้อค้อน แล้วฟาดฟ้าผ่า */
.m3 .mkb-in1{animation:mk3 3.4s linear infinite 1.6s}.m3 .L-al{animation:mk3a 3.4s linear infinite 1.6s}.m3 .L-ar{animation:mk3r 3.4s linear infinite 1.6s}.m3 .L-head,.m3 .L-shut{animation:mk3h 3.4s linear infinite 1.6s}.m3 .L-shut{opacity:0}.m3 .L-tail{animation-duration:1.7s}.m3 .L-back{animation:none}.m3 .mkb-fz{animation:mk3z 3.4s linear infinite 1.6s}.m3 .mkb-ring{animation-duration:3.4s;animation-delay:3.05s}.m3 .mkb-ring.r2{animation-delay:3.2s}
@keyframes mk3{0%{transform:none;animation-timing-function:ease-in-out}30%{transform:translateY(4%) scale(1.03,.96);animation-timing-function:cubic-bezier(.7,0,1,.6)}42%{transform:translateY(-4%) scale(.98,1.03)}45%{transform:translate(-1.4%,-4%)}48%{transform:translate(1.4%,-3%)}51%{transform:translate(-.8%,-3.500%)}56%{transform:translateY(-3%);animation-timing-function:ease-in-out}100%{transform:none}}
@keyframes mk3a{0%{transform:none;animation-timing-function:ease-in-out}30%{transform:rotate(-28deg);animation-timing-function:cubic-bezier(.7,0,1,.6)}42%{transform:rotate(9deg)}46%{transform:rotate(4deg)}58%{transform:rotate(6deg);animation-timing-function:cubic-bezier(.4,0,.2,1)}100%{transform:none}}
@keyframes mk3r{0%{transform:none;animation-timing-function:ease-in-out}30%{transform:rotate(14deg);animation-timing-function:cubic-bezier(.7,0,1,.6)}42%{transform:rotate(-16deg)}58%{transform:rotate(-13deg);animation-timing-function:ease-in-out}100%{transform:none}}
@keyframes mk3h{0%{transform:none;animation-timing-function:ease-in-out}30%{transform:rotate(6deg);animation-timing-function:cubic-bezier(.7,0,1,.6)}42%{transform:rotate(-8deg)}58%{transform:rotate(-6deg);animation-timing-function:ease-in-out}100%{transform:none}}@keyframes mk3z{0%,41.5%{opacity:0}42%{opacity:.34}50%{opacity:.08}58%,100%{opacity:0}}
.mkb-bolt{position:absolute;z-index:1;inset:0;width:100%;height:100%;opacity:0;transform-origin:50% 0;animation:mk3b 3.4s linear infinite 1.6s}@keyframes mk3b{0%,41%{opacity:0;transform:scaleY(.3)}43%{opacity:1;transform:none}54%{opacity:.85}66%,100%{opacity:0;transform:none}}
/* 4 บินโฉบ เป่าแตร จดหมายปลิวตาม */
.m4 .mkb-in1{animation:mk4 4.6s ease-in-out infinite}.m4 .L-al{animation:mk4a 2.3s ease-in-out infinite}.m4 .L-ar{animation:mk4r 2.3s ease-in-out infinite}.m4 .L-low{animation:mk4l .9s ease-in-out infinite}.m4 .L-tail{animation-duration:1.5s}.m4 .mkb-sp{bottom:58%;animation-name:mk4s;animation-timing-function:ease-in}
@keyframes mk4{0%,100%{transform:translate(-3%,4%) rotate(3deg)}50%{transform:translate(4%,-5%) rotate(-5deg)}}@keyframes mk4a{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(6deg)}}@keyframes mk4r{0%,100%{transform:rotate(6deg)}50%{transform:rotate(-9deg)}}@keyframes mk4l{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(5deg)}}@keyframes mk4s{0%{transform:translate(46vw,-20vh) rotate(var(--r)) scale(.5);opacity:0}15%{opacity:1}80%{opacity:1}100%{transform:translate(-76vw,34vh) rotate(calc(var(--r) - 260deg)) scale(1.25);opacity:0}}
/* 5 เรียกคลื่น สายน้ำพลิ้ว */
.m5 .mkb-in1{animation:mk5 5.4s ease-in-out infinite;transform-origin:50% 100%}.m5 .L-al{animation:mk5a 5.4s ease-in-out infinite}.m5 .L-ar{animation:mk5r 5.4s ease-in-out infinite}.m5 .L-rl{animation:mk5l 2.7s ease-in-out infinite}.m5 .L-rr{animation:mk5l 2.7s ease-in-out infinite reverse}.m5 .L-body{animation:mk5b 2.7s ease-in-out infinite}
@keyframes mk5{0%,100%{transform:skewX(-2deg)}50%{transform:skewX(2deg) translateY(-2%)}}@keyframes mk5a{0%,100%{transform:rotate(3deg)}45%{transform:rotate(-9deg) translateY(-3%)}}@keyframes mk5r{0%,100%{transform:rotate(12deg)}50%{transform:rotate(-12deg)}}@keyframes mk5l{0%,100%{transform:rotate(-9deg) scaleY(.94)}50%{transform:rotate(9deg) scaleY(1.07)}}@keyframes mk5b{0%,100%{transform:scaleX(.985)}50%{transform:scaleX(1.02)}}
/* 6 นอนขดในเปลจันทร์ หายใจ ลืมตาแวบหนึ่ง */
.m6 .mkb-in1{animation:mk6 6.4s ease-in-out infinite;transform-origin:50% -10%}.m6 .L-body{animation:mk6b 3.8s ease-in-out infinite}.m6 .L-head{animation:mk6h 3.8s ease-in-out infinite}.m6 .L-shut{animation:mk6h 3.8s ease-in-out infinite,mk6e 12s ease-in-out infinite}.m6 .L-tail{animation:mk6t 3.8s ease-in-out infinite}.m6 .L-drp{animation:mk6d 3.2s ease-in-out infinite}.m6 .mkb-sp{animation-duration:8s}
@keyframes mk6{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(5deg)}}@keyframes mk6b{50%{transform:scale(1.012,1.05)}}@keyframes mk6h{50%{transform:translateY(-1.8%) rotate(-1deg)}}@keyframes mk6e{0%,70%,84%,100%{opacity:0}75%,79%{opacity:1}}@keyframes mk6t{0%,100%{transform:none}50%{transform:rotate(1.500deg) translateY(-2%)}}@keyframes mk6d{0%,100%{transform:skewX(5deg)}50%{transform:skewX(-7deg)}}
.mkb-z{position:absolute;z-index:3;left:74%;top:21%;font:700 34px Anuphan,sans-serif;color:#fff;text-shadow:0 0 10px #a96be0;opacity:0;animation:mk6z 3.6s ease-out 1.8s infinite both}@keyframes mk6z{0%{opacity:0;transform:scale(.4)}25%{opacity:.95}100%{opacity:0;transform:translate(34px,-92px) scale(1.25) rotate(14deg)}}
/* 7 ตำราลอย ยกดวงปัญญา นกฮูกขยับ */
.m7 .L-book{animation:mk7b 5.2s ease-in-out infinite}.m7 .L-al{animation:mk7a 5.2s ease-in-out infinite}.m7 .L-ar{animation:mk7r 5.2s ease-in-out infinite}.m7 .L-front{animation:mk7o 3.9s ease-in-out infinite}
@keyframes mk7b{0%,100%{transform:rotate(-.6deg)}50%{transform:rotate(.6deg)}}@keyframes mk7a{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(12deg)}}@keyframes mk7r{0%,100%{transform:rotate(1deg)}50%{transform:rotate(-4deg)}}@keyframes mk7o{0%,60%,100%{transform:none}10%,26%{transform:rotate(-14deg)}38%,52%{transform:rotate(14deg)}68%{transform:translateY(-9%)}76%{transform:none}}
/* 8 จอมหมอก: ผ้าคลุมแผ่ ยกหลุมดำ มงกุฎเหรียญแตกลอย */
.m8 .mkb-in1{animation:mk8 4.8s ease-in-out infinite}.m8 .L-back{animation:mk8w 2.4s ease-in-out infinite}.m8 .L-crown{animation:mk8c 4.8s ease-in-out infinite}.m8 .L-al{animation:mk8a 4.8s ease-in-out infinite}.m8 .L-ar{animation:mk8r 4.8s ease-in-out infinite}.m8 .mkb-mc{color:#ffb3e6}.m8 .mkb-aura{background:radial-gradient(circle,rgba(255,120,215,.8) 0,rgba(150,40,170,.6) 34%,transparent 66%)}
@keyframes mk8{50%{transform:translateY(-3%) scale(1.05)}}@keyframes mk8w{0%,100%{transform:scale(.95,1.03)}50%{transform:scale(1.05,.96)}}@keyframes mk8c{0%,100%{transform:rotate(-13deg)}50%{transform:rotate(13deg) scale(1.08)}}@keyframes mk8a{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(14deg)}}@keyframes mk8r{0%,100%{transform:rotate(6deg)}50%{transform:rotate(-14deg)}}
@media (prefers-reduced-motion:reduce){.mk-bless,.mk-bless *{animation:none!important}.mkb-ring,.mkb-sp,.mkb-fl,.mkb-fz,.mkb-beam,.mkb-dk,.mkb-bolt,.mkb-z{display:none}}
.mkc.p-police .kit{transform-origin:50% 100%;transform:translateY(4px) scale(1.035)}
.mkc.p-police .head{animation:polHead 1.8s ease-in-out infinite}
@keyframes polHead{0%,100%{transform:rotate(-3deg) translateY(4px)}50%{transform:rotate(-1.5deg) translateY(3px)}}
.mkc.p-police .hold,.mkc.p-police .armR{animation:none}
.mkc.p-police .baton{transform-box:view-box;transform-origin:176px 212px;animation:polTap .9s linear infinite}
@keyframes polTap{0%{transform:rotate(30deg);animation-timing-function:cubic-bezier(.4,0,.6,1)}40%{transform:rotate(38deg);animation-timing-function:cubic-bezier(.7,0,.95,.6)}62%{transform:rotate(0deg);animation-timing-function:ease-out}69%{transform:rotate(6deg);animation-timing-function:ease-in-out}76%{transform:rotate(1deg);animation-timing-function:cubic-bezier(.3,0,.5,1)}100%{transform:rotate(30deg)}}
.mkc.p-police .hL{display:none}
.mkc.p-police .opalm,.mkc.p-police .arm{animation:polPalm .9s linear infinite}
@keyframes polPalm{0%,61%,100%{transform:translateY(0)}64%{transform:translateY(4.5px)}72%{transform:translateY(-1px)}80%{transform:translateY(0)}}
.mkc.p-police .cb{animation:polBrow 2.7s ease-in-out infinite}
@keyframes polBrow{0%,70%,100%{transform:none}76%,86%{transform:translateY(-3px) rotate(-4deg)}}
.mkc.p-police .tail{animation-duration:2.6s}
.mkc.p-police .pl-r,.mkc.p-police .pl-b{opacity:0;animation:polLight 1s ease-in-out infinite}.mkc.p-police .pl-b{animation-delay:-.5s}
@keyframes polLight{0%,100%{opacity:0}25%{opacity:.32}50%{opacity:0}}
.mk-pol-in{display:flex;flex-direction:column;align-items:center;gap:14px;padding:16px}
.mk-pol .say span{font-weight:700;color:var(--ink,#1c1f1c)}
@media (prefers-reduced-motion: reduce){.mkc *,.mkc-rain i{animation:none!important;transition:none!important}.mkc .orb,.mkc .bolt,.mkc .aura{display:none}.mkc .prize,.mkc .pop{opacity:1}.mkc .steam .pf:first-child{opacity:.9;transform:translate(-12px,-30px)}.mkc .steam.r .pf:first-child{transform:translate(12px,-30px)}.mkc .tz-z path,.mkc .tst path,.mkc .n0{opacity:1}.mkc.k-t-flash .tz-fl,.mkc.p-newyear .fwt{opacity:0}.mkc.k-t-quick .tz-gh{display:none}}
`;
const st = document.createElement('style'); st.id = 'mkcCss'; st.textContent = CSS;
(document.head || document.documentElement).appendChild(st);

/* 🏮 ร้านแมวกวัก (หน้ารอโหลดเว็บหาร hk.html · CSS อยู่ใน hk.html `.p-shop`) — MKCat.shop(ท่า, {small, k})
   เรายืนหน้าร้านแบบแผงลอย: หลังคากระเบื้อง ผ้าม่านโนเรนห้อยจากคาน แมวนั่งหลังเคาน์เตอร์ไม้ (ช่วงล่างหลบหลังเคาน์เตอร์)
   ด้านหลังมีหน้าต่างเปิด มองเห็นฟ้าข้างนอก (กลางวัน/เย็น/กลางคืนตามเวลาเครื่อง · เทศกาลเปลี่ยนวิวนอกหน้าต่าง)
   แมวกวัก → เหรียญลอยมาจากไกลๆ นอกหน้าต่าง (เล็กแล้วใหญ่ขึ้น) โค้งผ่านข้างมือที่กวัก ตกลงโหลแก้วบนเคาน์เตอร์ · โหลเต็มขึ้นทีละชั้น = ความคืบหน้า
   ข้อความหมุนเขียนบนกระดานชอล์กที่ห้อยจากขอบเคาน์เตอร์ (.say เดิม → setInterval ของ .mkc หมุนให้เหมือนเดิม)
   k: a/f = ชาร้อนบนเคาน์เตอร์ (f = 2 ถ้วย) · b = ป้าย "กองกลาง" ที่โหล · c = เครื่องคิดเลข + ใบเสร็จ · small = เฉพาะมุมเคาน์เตอร์ (ไม่มีหลังคา/โนเรน)
   ทดสอบ: window.MKCAT_TOD = 'day'|'dusk'|'night' (เหมือน MKCAT_FEST) */
const SHOP_NIGHT = { newyear: 1, loy: 1, halloween: 1 }, SHOP_DUSK = {}, SHOP_DAY = {};   // พลุ/กระทง/ฮาโลวีน = กลางคืนตลอด · เทศกาลอื่นท้องฟ้าตามเวลาจริง (เจ้าของตัดสิน 9 ธ.ค. 2569)
const SHOP_FSKY = { santa: ['snow', 'night'], valentine: ['pink', 'dusk'], father: ['gold', 'day'], kinje: ['cream', 'day'] };   // ท้องฟ้าพิเศษของเทศกาล ใช้เฉพาะตอนเวลาตรงกับที่วาดไว้
/* 🎁 ของประจำเทศกาลบนชั้นวางในร้าน (แทนกระถางต้นไม้ · วางบนชั้น y 194 กลาง x 327 · เจ้าของขอ 9 ธ.ค. 2569) */
const SHOP_PROP = {
  valentine: () => `<path d="M327 182 C324 176 322 172 321 167 M327 182 C327 175 327 170 327 164 M327 182 C330 176 332 172 333 168" fill="none" stroke="#2f8a43" stroke-width="1.6"/><path d="M324 176 c-4 -1 -5 -4 -4 -6 c3 0 5 2 4 6Z M330 174 c4 -1 5 -4 4 -6 c-3 0 -5 2 -4 6Z" fill="#3fa65a"/>
    ${[[321, 166], [327, 162], [333, 167]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.6" fill="#d6334a" stroke="${K}" stroke-width="1.1"/><path d="M${x - 1.4} ${y - .4} a1.6 1.6 0 1 1 2.4 1.2" fill="none" stroke="#8e1b2c" stroke-width=".9"/>`).join('')}
    <path d="M322 194 C320 188 321 184 323 182 H331 C333 184 334 188 332 194Z" fill="#bfe3f0" stroke="${K}" stroke-width="1.6" stroke-linejoin="round"/><path d="M324 186 v5" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".8"/>`,
  santa: () => `<path d="M327 160 L334 172 H330 L336 182 H331 L337 190 H317 L323 182 H318 L324 172 H320Z" fill="#2f8a43" stroke="${K}" stroke-width="1.4" stroke-linejoin="round"/><path d="M327 156 l1.2 2.6 2.8 .3 -2.1 1.9 .6 2.8 -2.5 -1.4 -2.5 1.4 .6 -2.8 -2.1 -1.9 2.8 -.3Z" fill="#f7c948"/>
    ${[[324, 175, '#e8443a'], [331, 179, '#f7c948'], [322, 186, '#7fd1ff'], [333, 187, '#e8443a'], [328, 184, '#f7c948']].map(([x, y, c], i) => `<circle class="sh-tw t${i % 3}" cx="${x}" cy="${y}" r="1.3" fill="${c}"/>`).join('')}<path d="M322 194 l1 -4 h8 l1 4Z" fill="#a8743d" stroke="${K}" stroke-width="1.4" stroke-linejoin="round"/>`,
  newyear: () => `<path d="M317 182 h20 l-2 12 h-16Z" fill="#c9924a" stroke="${K}" stroke-width="1.5" stroke-linejoin="round"/><path d="M318 186 h18 M318.6 190 h16.8" stroke="#9a6a2e" stroke-width=".9"/><path d="M319 182 C319 170 335 170 335 182" fill="none" stroke="#9a6a2e" stroke-width="1.6"/>
    <circle cx="322" cy="179" r="3.4" fill="#f28c38" stroke="${K}" stroke-width="1"/><rect x="326" y="172" width="5" height="10" rx="1" fill="#3a8a5a" stroke="${K}" stroke-width="1"/><circle cx="333" cy="179.5" r="3" fill="#e8443a" stroke="${K}" stroke-width="1"/><path d="M336 182 l3 -3 M336 182 l3 1" stroke="#e8443a" stroke-width="1.6" stroke-linecap="round"/>`,
  angpao: () => `<ellipse cx="327" cy="193" rx="11" ry="2.4" fill="#d9c7a2" stroke="${K}" stroke-width="1.3"/>${[[322, 188], [332, 188]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#f28c1e" stroke="${K}" stroke-width="1.3"/><path d="M${x} ${y - 5} q2 -3 5 -2 q-2 3 -5 2Z" fill="#3fa65a" stroke="${K}" stroke-width=".7"/><circle cx="${x - 1.6}" cy="${y - 1.6}" r="1.1" fill="#ffd08a"/>`).join('')}<rect x="324" y="182" width="6" height="6" transform="rotate(45 327 185)" fill="#d32a2a"/>`,
  water: () => `<path d="M316 184 H338 C337 191 333 194 327 194 C321 194 317 191 316 184Z" fill="#cfd5dc" stroke="${K}" stroke-width="1.5" stroke-linejoin="round"/><path d="M318 187 C322 190 332 190 336 187" fill="none" stroke="#9aa4ad" stroke-width="1"/><ellipse cx="327" cy="184" rx="11" ry="2.4" fill="#9fd3ef" stroke="${K}" stroke-width="1.2"/>
    ${[[323, 183], [330, 184.5]].map(([x, y]) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(a => `<ellipse cy="-1.6" rx="1" ry="1.7" fill="#fff" transform="rotate(${a})"/>`).join('')}<circle r=".7" fill="#f7c948"/></g>`).join('')}`,
  mother: () => `<ellipse cx="327" cy="190" rx="10" ry="4.4" fill="none" stroke="#fffef6" stroke-width="4.4"/>${Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2; return `<circle cx="${(327 + Math.cos(a) * 10).toFixed(1)}" cy="${(190 + Math.sin(a) * 4.4).toFixed(1)}" r="1.5" fill="#fff" stroke="#c9d6e8" stroke-width=".6"/>`; }).join('')}<path d="M337 190 c3 1 4 3 3 4 M337 190 c4 -1 5 1 5 3" stroke="#5a8fd8" stroke-width="1.6" fill="none" stroke-linecap="round"/><circle cx="337" cy="190" r="1.6" fill="#d84a6a"/>`,
  loy: () => `<path d="M316 190 C317 194 337 194 338 190Z" fill="#5f9c43" stroke="${K}" stroke-width="1.3"/><path d="M317 190 L319 184 L322 190 L325 183 L327 190 L329 183 L332 190 L335 184 L337 190Z" fill="#8bc34a" stroke="${K}" stroke-width="1" stroke-linejoin="round"/>${[[322, 186, '#f39ab4'], [332, 186, '#f7d23e']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="2" fill="${c}"/>`).join('')}<rect x="326.2" y="176" width="1.6" height="8" fill="#fff7e0" stroke="${K}" stroke-width=".6"/><g class="sh-glow"><path d="M327 170 C329 173 328.6 175.6 327 176 C325.4 175.6 325 173 327 170Z" fill="#ffc65a"/></g>`,
  bday: () => `<rect x="317" y="183" width="20" height="11" rx="2" fill="#fff0f4" stroke="${K}" stroke-width="1.4"/><path d="M317 186 C320 189 323 184 327 187 C331 190 334 185 337 187" fill="none" stroke="#ff8fab" stroke-width="2"/><rect x="326.2" y="175" width="1.6" height="8" fill="#7fd1ff" stroke="${K}" stroke-width=".6"/><g class="sh-glow"><path d="M327 169 C329 172 328.6 174.6 327 175 C325.4 174.6 325 172 327 169Z" fill="#ffb347"/></g>`,
  payday: () => `<path d="M322 180 C318 184 316 190 318 193 H336 C338 190 336 184 332 180Z" fill="#c9a26b" stroke="${K}" stroke-width="1.5" stroke-linejoin="round"/><path d="M322 180 C324 178 330 178 332 180" fill="none" stroke="#8a5a2b" stroke-width="2"/><path d="M324 178 l-2 -4 M330 178 l2 -4" stroke="${K}" stroke-width="1.2" stroke-linecap="round"/><text x="327" y="191" text-anchor="middle" font-size="9" font-weight="800" fill="#6b4320" font-family="Anuphan,sans-serif">฿</text><circle cx="338" cy="192" r="2.6" fill="#f2bd4b" stroke="#8a5a12" stroke-width=".8"/>`
};
const SHOP_SKY = {
  day: ['#79bde9', '#a9d6f2', '#dcf0fa'], dusk: ['#6f74c0', '#ef9b7b', '#ffd690'], night: ['#151b47', '#262a63', '#3f3c7c'],
  snow: ['#22345f', '#3d5688', '#7088b4'], pink: ['#a98ad6', '#f3a3c0', '#ffdcc8'], gold: ['#8fcdef', '#c9e6f2', '#fff0c2'], cream: ['#f2d36b', '#f8e6a6', '#fff7dc'],
  purple: ['#1f163a', '#3b2a5c', '#6a4a7f'], river: ['#0f1738', '#1f2b62', '#33427d']
};
function shop(pose, o) {
  o = o || {};
  const k = o.k || 'a', small = !!o.small, id = 'mks' + (++MKID);
  const fest = o.acc === undefined ? season() : o.acc;
  const h = new Date().getHours(), sleepy = pose === 'sleep' || (h < 6 && !window.MKCAT_TOD);   // 😴 00:00–05:59 แมวง่วง (เจ้าของตัดสิน 9 ธ.ค. 2569)
  let tod = window.MKCAT_TOD || (h >= 6 && h < 16 ? 'day' : h >= 16 && h < 19 ? 'dusk' : 'night');
  if (SHOP_NIGHT[fest]) tod = 'night'; else if (SHOP_DUSK[fest]) tod = 'dusk'; else if (SHOP_DAY[fest]) tod = 'day';
  if (sleepy && !window.MKCAT_TOD) tod = 'night';   // แมวง่วง = ฟ้ามืด
  const fs = SHOP_FSKY[fest], sky = SHOP_SKY[{ halloween: 'purple', loy: 'river' }[fest] || (fs && fs[1] === tod ? fs[0] : tod)];
  const say = o.say || (SAY[pose] || SAY.wave)[0];
  const r1 = (n, a, b) => +(a + ((Math.sin(n * 12.9898) * 43758.5453) % 1 + 1) % 1 * (b - a)).toFixed(1);   // สุ่มแบบตายตัว (ภาพเหมือนกันทุกครั้ง)
  /* ---------- นอกหน้าต่าง (ช่องใน x 40..158 · y 110..226) ---------- */
  const W0 = 40, W1 = 158, T0 = 110, B0 = 226;
  const night = tod === 'night';
  const skyline = (() => {
    const c = night ? (fest === 'santa' ? '#2c3f66' : '#252a5a') : tod === 'dusk' ? '#9a7393' : fest === 'santa' ? '#8fa6bd' : '#a6c0d2', lit = '#ffd77a';
    const hs = `M40 226 V206 H52 V200 H63 V208 L70 196 L74 186 L77 196 L83 192 L86 178 L89 192 L95 196 L98 186 L102 196 L108 208 V202 H120 V196 H131 V204 H140 V198 H150 V206 H158 V226Z`;
    const win = night ? [[44, 212], [56, 206], [112, 208], [124, 202], [135, 210], [146, 204], [56, 214], [124, 212]].map(([x, y], i) => `<rect class="sh-tw t${i % 3}" x="${x}" y="${y}" width="3" height="3.5" fill="${lit}"/>`).join('') : '';
    const snow = fest === 'santa' ? `<path d="M40 206 H52 M52 200 H63 M108 202 H120 M120 196 H131 M140 198 H150 M150 206 H158" stroke="#eef4fb" stroke-width="2.4" stroke-linecap="round"/><path d="M83 192 L86 178 L89 192" fill="none" stroke="#eef4fb" stroke-width="1.6"/>` : '';
    return `<path d="${hs}" fill="${c}"/>${snow}${win}`;
  })();
  const cloud = (x, y, s, c, cls) => `<g class="sh-cl ${cls || ''}"><g transform="translate(${x} ${y}) scale(${s})" fill="${c}"><ellipse rx="16" ry="6"/><ellipse cx="-7" cy="-4" rx="8" ry="6"/><ellipse cx="5" cy="-6" rx="9" ry="7.5"/></g></g>`;
  const stars = n => Array.from({ length: n }, (_, i) => `<circle class="sh-tw t${i % 3}" cx="${r1(i + 1, 44, 154)}" cy="${r1(i + 40, 114, 180)}" r="${i % 3 ? .9 : 1.4}" fill="#fff6d8"/>`).join('');
  const lineBirds = love => `<path d="M38 150 Q98 168 160 146" fill="none" stroke="${night ? '#0d1030' : '#3b3a4a'}" stroke-opacity=".55" stroke-width="1"/>
    ${(love ? [[86, 161, -1], [94, 161.6, 1]] : [[74, 159.4, 1], [100, 161.6, 1]]).map(([x, y, f], i) => `<g class="sh-bird b${i}"><g transform="translate(${x} ${y}) scale(${f} 1)" fill="${love ? '#7a3b5b' : '#3b3a4a'}"><ellipse cx="0" cy="-3.4" rx="4" ry="3"/><circle cx="3.4" cy="-6.4" r="2.3"/><path d="M5.4 -6.8 L7.6 -6.2 L5.4 -5.4Z M-3 -2.6 L-8.4 0.4 L-2.6 -0.6Z"/><path d="M-.6 -.6 V1 M1.4 -.6 V1" stroke="${love ? '#7a3b5b' : '#3b3a4a'}" stroke-width=".7"/></g></g>`).join('')}
    ${love ? `<g class="sh-hb"><path transform="translate(89.5 151) scale(.32)" d="M0 10s-13-7.6-16.4-15.6C-19-11.4-15-17-9-17c4 0 6.6 2.4 9 5.6 2.4-3.2 5-5.6 9-5.6 6 0 10 5.6 7.4 11.6C13 2.4 0 10 0 10z" fill="#e8436a"/></g>` : ''}`;
  const sunMoon = tod === 'day' ? `<circle cx="150" cy="122" r="15" fill="#fff6c8" opacity=".45"/><circle cx="150" cy="122" r="8" fill="#fff3b0"/>`
    : tod === 'dusk' ? `<circle cx="76" cy="198" r="22" fill="#ffe2a0" opacity=".45"/><circle cx="76" cy="198" r="12" fill="#ffd36b"/>`
    : `<circle cx="144" cy="124" r="15" fill="#fff4c9" opacity=".18"/><path d="M144 114 a10 10 0 1 0 8 16 a8 8 0 1 1 -8 -16Z" fill="#fff1c0"/>`;
  const fall = (n, draw, x0, x1, cls) => Array.from({ length: n }, (_, i) => `<g class="${cls} d${i % 5}" style="--x:${r1(i + 7, -10, 10)}px"><g transform="translate(${r1(i + 3, x0, x1)} ${r1(i + 9, 100, 140)})">${draw(i)}</g></g>`).join('');
  const flake = i => `<circle r="${i % 2 ? 1.6 : 2.4}" fill="#fff"/>`;
  const cl = (x, y, sc, c, cls) => cloud(x, y, sc, night ? '#3b4074' : tod === 'dusk' ? '#ffd8c6' : c, cls), nst = n => night ? stars(n) : '';
  const coinS = () => `<circle r="3.4" fill="#f2bd4b" stroke="#8a5a12" stroke-width=".9"/><path d="M-1.4 -1.6 v3.2" stroke="#8a5a12" stroke-width=".8"/>`;
  const petal = (c) => () => `<path d="M0 -2.6 C2 -1.8 2 1.8 0 2.6 C-2 1.8 -2 -1.8 0 -2.6Z" fill="${c}"/>`;
  const FEST = {
    '': () => (night ? stars(9) : cloud(70, 130, 1, tod === 'dusk' ? '#ffd8c6' : '#fff', 'c1') + cloud(132, 154, .7, tod === 'dusk' ? '#f7c3b8' : '#f4fbff', 'c2')) + (night ? '' : lineBirds()),
    payday: () => FEST[''](),
    santa: () => `${nst(5)}${night ? '' : cl(70, 128, .9, '#f4f8fc', 'c1')}<g fill="${night ? '#20304f' : '#2f5a4a'}">${[[52, 226, 22], [68, 226, 16], [112, 226, 26]].map(([x, y, hh]) => `<path d="M${x} ${y - hh} L${x + 9} ${y - 6} H${x + 4} L${x + 11} ${y} H${x - 11} L${x - 4} ${y - 6} H${x - 9}Z"/><path d="M${x} ${y - hh} L${x + 4} ${y - hh + 8} M${x} ${y - hh} L${x - 4} ${y - hh + 8}" stroke="#eef4fb" stroke-width="2" stroke-linecap="round"/>`).join('')}</g>
      ${[[112, 206, '#ff6f61'], [108, 213, '#ffd23f'], [116, 215, '#7fd1ff'], [112, 220, '#ff6f61']].map(([x, y, c], i) => `<circle class="sh-tw t${i % 3}" cx="${x}" cy="${y}" r="1.5" fill="${c}"/>`).join('')}`,
    newyear: () => `${stars(6)}${[[56, 150, '#ff6f91', 0], [98, 128, '#f7c948', -.8], [80, 172, '#7fd1ff', -1.6]].map(([x, y, c, dl]) => `<g class="sh-fw" style="--dl:${dl}s"><path class="sh-tr" d="M${x} ${y + 6} V${226}" stroke="${c}" stroke-width="1.6" stroke-linecap="round" stroke-dasharray="2 4"/>
      <g class="sh-bu"><g transform="translate(${x} ${y})">${Array.from({ length: 12 }, (_, i) => `<circle cx="${(Math.cos(i * Math.PI / 6) * 13).toFixed(1)}" cy="${(Math.sin(i * Math.PI / 6) * 13).toFixed(1)}" r="1.7" fill="${c}"/><circle cx="${(Math.cos(i * Math.PI / 6 + .26) * 7).toFixed(1)}" cy="${(Math.sin(i * Math.PI / 6 + .26) * 7).toFixed(1)}" r="1.1" fill="#fff6d8"/>`).join('')}</g></g></g>`).join('')}`,
    father: () => FEST[''](),
    valentine: () => `${nst(6)}${cl(64, 132, .9, '#ffe3ec', 'c1')}${lineBirds(true)}${fall(5, petal('#e8436a'), 44, 120, 'sh-pt')}`,
    angpao: () => `${nst(6)}${cl(120, 150, .8, '#fff3ec', 'c2')}<g class="sh-br"><path d="M38 116 C58 120 74 128 86 142 M58 120 C60 128 64 134 70 138 M72 128 C80 126 88 128 94 130" fill="none" stroke="#5a3a2a" stroke-width="3" stroke-linecap="round"/>
      ${[[86, 142], [70, 138], [94, 130], [58, 121], [48, 118], [78, 132]].map(([x, y], i) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(a => `<ellipse cy="-2.6" rx="1.9" ry="2.6" fill="${i % 2 ? '#f3a6b8' : '#ec7f98'}" transform="rotate(${a})"/>`).join('')}<circle r="1.1" fill="#f7c948"/></g>`).join('')}</g>${fall(4, petal('#f3a6b8'), 60, 120, 'sh-pt')}`,
    water: () => `${night ? stars(6) : `<path d="M48 226 A62 62 0 0 1 154 200" fill="none" stroke="url(#${id}rb)" stroke-width="7" opacity=".55"/>`}${cl(72, 128, .8, '#fff', 'c1')}
      ${[0, 1, 2, 3, 4, 5].map(i => `<g class="sh-wd w${i % 2} d${i}"><circle cx="${i % 2 ? 150 : 48}" cy="226" r="${i % 3 ? 2.2 : 3}" fill="#bfe6ff" stroke="#3b8fc8" stroke-width=".8"/></g>`).join('')}`,
    mother: () => `${nst(6)}${cl(70, 128, .9, '#fff', 'c1')}<g><path d="M40 226 C40 196 58 186 74 190 C86 180 104 188 106 204 C112 206 116 216 116 226Z" fill="#4f9a5a"/>
      ${[[52, 204], [62, 196], [74, 200], [86, 194], [96, 204], [70, 214], [104, 214], [84, 210], [56, 216]].map(([x, y]) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(a => `<ellipse cy="-2.2" rx="1.3" ry="2.3" fill="#fffef6" transform="rotate(${a})"/>`).join('')}</g>`).join('')}</g>
      ${night ? '' : [0, 1].map(i => `<g class="sh-bf f${i}"><g transform="translate(${i ? 120 : 96} ${i ? 150 : 168})"><g class="sh-wg"><path d="M0 0 C-5 -6 -9 -2 -6 2 C-8 5 -3 6 0 1Z M0 0 C5 -6 9 -2 6 2 C8 5 3 6 0 1Z" fill="${i ? '#f7c948' : '#f39ab4'}" stroke="#5a3a2a" stroke-width=".6"/></g></g></g>`).join('')}`,
    kinje: () => FEST[''](),   // ธงเจย้ายเข้ามาแขวนในร้าน (เจ้าของ 9 ธ.ค. 2569)
    halloween: () => `${stars(5)}<circle cx="90" cy="140" r="26" fill="#fff0b8" opacity=".16"/><circle cx="90" cy="140" r="17" fill="#ffe9a8"/><circle cx="84" cy="135" r="3" fill="#f2d68a"/><circle cx="95" cy="146" r="2.2" fill="#f2d68a"/>
      <path d="M40 226 C46 206 46 192 42 178 M44 196 C52 190 56 182 58 174 M43 186 C38 182 36 176 36 170 M58 174 C62 172 64 168 64 164" fill="none" stroke="#1a1230" stroke-width="3.4" stroke-linecap="round"/>
      <g class="sh-wt"><g transform="translate(150 132)"><path d="M-16 4 L10 -1" stroke="#1a1230" stroke-width="1.6" stroke-linecap="round"/><path d="M10 -1 L17 -4 L16 1 L19 2 L11 1Z" fill="#1a1230"/><path d="M-6 2 C-8 -3 -6 -7 -2 -7 L-3 -11 L0 -8 L2 -11 L2 -6 C4 -4 4 0 2 2Z M-6 2 C-9 4 -12 6 -15 5" fill="#1a1230" stroke="#1a1230" stroke-width="1.2" stroke-linejoin="round"/><path d="M-4 -10 L-1 -18 L3 -10Z" fill="#1a1230"/></g></g>`,
    loy: () => `${stars(7)}<circle cx="84" cy="130" r="22" fill="#fff4cf" opacity=".16"/><circle cx="84" cy="130" r="13" fill="#fff4cf"/>
      <path d="M40 196 H52 V192 H60 V195 L66 186 L72 195 V192 H86 V196 H112 V191 H124 V196 H158 V200 H40Z" fill="#141a3c"/><rect x="40" y="199" width="118" height="27" fill="#1b2a5e"/>
      <g class="sh-sh">${[[84, 205, 14], [80, 211, 10], [86, 217, 7], [83, 222, 12]].map(([x, y, w]) => `<path d="M${x - w / 2} ${y} h${w}" stroke="#fff1c0" stroke-opacity=".7" stroke-width="1.4" stroke-linecap="round"/>`).join('')}</g>
      ${[[40, 209, 0], [40, 217, 1], [40, 206, 2]].map(([x, y, i]) => `<g class="sh-kt k${i}"><g transform="translate(${x} ${y})"><circle cy="-2" r="7" fill="#ffc65a" opacity=".22"/><path d="M-7 0 C-6 4 6 4 7 0Z" fill="#5f9c43"/><path d="M-6 0 L-4 -4 L-2 0 L0 -5 L2 0 L4 -4 L6 0Z" fill="#8bc34a"/><rect x="-.8" y="-8" width="1.6" height="4" fill="#fff4d6"/><path class="sh-fm" d="M0 -8 q-2 -2.6 0 -5 q2 2.4 0 5Z" fill="#ffb02e"/></g></g>`).join('')}`,
    bday: () => `${nst(6)}${cl(64, 130, .8, '#fff', 'c1')}${[[70, '#ff6f91', 0], [100, '#7fd1ff', 1], [128, '#f7c948', 2]].map(([x, c, i]) => `<g class="sh-bl l${i}"><g transform="translate(${x} 236)"><path d="M0 9 q-3 10 1 20" fill="none" stroke="#8d949a" stroke-width=".8"/><path d="M-1.6 9 h3.2 l-1.6 -2.2Z" fill="${c}"/><ellipse rx="6.4" ry="8" fill="${c}"/><ellipse cx="-2.2" cy="-3" rx="1.4" ry="2.4" fill="#fff" opacity=".55"/></g></g>`).join('')}`
  };
  const rain = fest === 'santa' ? fall(12, flake, 42, 156, 'sh-sn') : '';
  const outside = `<rect x="${W0}" y="${T0}" width="${W1 - W0}" height="${B0 - T0}" fill="url(#${id}sk)"/>${fest === 'loy' || fest === 'halloween' ? '' : sunMoon}${(FEST[fest] || FEST[''])()}${fest === 'loy' ? '' : skyline}${rain}`;
  /* ของบนขอบหน้าต่าง (ในห้อง ทับกรอบล่าง) */
  const sill = fest === 'santa' ? `<path d="M34 227 C40 221 56 222 62 225 C74 220 92 221 104 224 C120 220 140 221 176 226Z" fill="#f4f8fc" stroke="${K}" stroke-width="1.6" stroke-linejoin="round"/>`
    : fest === 'kinje' ? `<g class="sh-kj"><path d="M30 96 H62" stroke="#6b4a2a" stroke-width="3" stroke-linecap="round"/><path d="M36 96 v4 M56 96 v4" stroke="#6b4a2a" stroke-width="1.4"/><g class="sh-fl f0"><path d="M34 100 H58 V150 L46 141 L34 150Z" fill="#f7d23e" stroke="#c8321f" stroke-width="2" stroke-linejoin="round"/><path d="M37 104 H55 V143 L46 136 L37 143Z" fill="none" stroke="#c8321f" stroke-width="1"/><text x="46" y="128" text-anchor="middle" font-size="17" font-weight="800" fill="#c8321f" font-family="Anuphan,sans-serif">เจ</text></g></g>`
    : fest === 'father' ? `<g transform="translate(-22 0)"><path d="M124 228 l2 -12 h34 l2 12Z" fill="#a8743d" stroke="${K}" stroke-width="2" stroke-linejoin="round"/>${[[132, 182], [143, 172], [154, 186]].map(([x, y]) => `<path d="M${x} 216 C${x - 1} 204 ${x} 194 ${x} ${y + 8}" fill="none" stroke="#2f8a43" stroke-width="2.2"/><path d="M${x} 212 C${x - 8} 208 ${x - 9} 200 ${x - 7} 196 C${x - 2} 200 ${x} 206 ${x} 212Z" fill="#3fa65a"/><g transform="translate(${x} ${y})">${[-60, -20, 20, 60].map(a => `<path d="M0 6 C-4 2 -4 -6 0 -9 C4 -6 4 2 0 6Z" fill="#f7d23e" stroke="#c99a1e" stroke-width=".8" transform="rotate(${a} 0 6)"/>`).join('')}<circle cy="5" r="2" fill="#e08a1e"/></g>`).join('')}</g>`
    : fest === 'halloween' ? `<g transform="translate(114 220)"><circle r="14" fill="#ff9a3c" opacity=".22" class="sh-glow"/><path d="M-11 0 C-11 -9 -4 -11 0 -10 C4 -11 11 -9 11 0 C11 6 5 8 0 8 C-5 8 -11 6 -11 0Z" fill="#f08a24" stroke="${K}" stroke-width="2"/><path d="M0 -10 v-4" stroke="#4f7a2a" stroke-width="2.2" stroke-linecap="round"/><path class="sh-glow" d="M-6 -2 l2.5 -3.4 2.5 3.4Z M1 -2 l2.5 -3.4 2.5 3.4Z M-6 3 q6 4 12 0 l-2 2 -2 -1.4 -2 1.6 -2 -1.6 -2 1.4Z" fill="#ffd34a"/></g>`
    : fest === 'angpao' ? `<g transform="translate(99 112)"><path d="M0 0 V4" stroke="#b9821f" stroke-width="1"/><g transform="translate(0 13) rotate(45)"><rect x="-8" y="-8" width="16" height="16" fill="#d32a2a" stroke="#8e1515" stroke-width="1"/></g><text x="0" y="17.6" text-anchor="middle" font-size="12" font-weight="700" fill="#f7c948" font-family="serif">福</text></g>` : '';
  /* ---------- ห้อง ---------- */
  const lantern = `<g class="sh-lan"><path d="M300 86 V100" stroke="${K}" stroke-width="1.6"/><g><rect x="291" y="99" width="18" height="5" rx="1.5" fill="#2a2420" stroke="${K}" stroke-width="1.6"/>
    <path d="M290 104 C280 112 280 134 290 142 H310 C320 134 320 112 310 104Z" fill="#e2493a" stroke="${K}" stroke-width="2.4" stroke-linejoin="round"/>
    <path class="sh-lit" d="M291 106 C284 113 284 133 291 140 H309 C316 133 316 113 309 106Z" fill="#ffb15a" opacity=".55"/>
    <path d="M285 112 H315 M283.5 120 H316.5 M283.5 128 H316.5 M285 136 H315" stroke="#a52a1e" stroke-width="1.1" opacity=".6"/>
    <text x="300" y="127" text-anchor="middle" font-size="13" font-weight="800" fill="#2a2420" font-family="Anuphan,sans-serif">฿</text>
    <rect x="291" y="142" width="18" height="5" rx="1.5" fill="#2a2420" stroke="${K}" stroke-width="1.6"/><path d="M300 147 V154" stroke="#c94a3a" stroke-width="2"/></g></g>`;
  const shelf = `<g><path d="M254 198 H330" stroke="${K}" stroke-width="7" stroke-linecap="round"/><path d="M254 198 H330" class="sh-wd2" stroke="#b07a45" stroke-width="4" stroke-linecap="round"/>
    <path d="M262 202 v9 l6 -9 M322 202 v9 l-6 -9" fill="none" stroke="${K}" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M262 172 h20 v-3 h-20Z" fill="#c9a26b" stroke="${K}" stroke-width="1.6"/><path d="M261 174 h22 a2 2 0 0 1 2 2 v18 a3 3 0 0 1 -3 3 h-20 a3 3 0 0 1 -3 -3 v-18 a2 2 0 0 1 2 -2Z" fill="rgba(222,240,248,.55)" stroke="${K}" stroke-width="1.8"/>
    ${[[266, 192, '#ff6f91'], [272, 191, '#7fd1ff'], [278, 192, '#f7c948'], [269, 186, '#3fbf5a'], [276, 185, '#ff6f91'], [272, 180, '#f7c948']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="2.8" fill="${c}"/>`).join('')}<path d="M264 178 v12" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".8"/>
    ${SHOP_PROP[fest] ? `<g transform="translate(304 195) scale(1.25) translate(-327 -194)">${SHOP_PROP[fest]()}</g>` : `<rect x="290" y="170" width="13" height="25" rx="2" fill="#c94a3a" stroke="${K}" stroke-width="1.8"/><rect x="290" y="178" width="13" height="7" fill="#f2d68a"/><rect x="306" y="179" width="12" height="16" rx="2" fill="#4a7fb0" stroke="${K}" stroke-width="1.8"/><rect x="306" y="176" width="12" height="4" rx="1" fill="#2f5a82" stroke="${K}" stroke-width="1.4"/>
    `}<path d="M322 195 l1.5 -9 h7 l1.5 9Z" fill="#c07a45" stroke="${K}" stroke-width="1.6" stroke-linejoin="round"/><path d="M326.5 186 C324 180 324 176 322 173 M326.5 186 C328 179 331 177 332 175" fill="none" stroke="#3fa65a" stroke-width="2" stroke-linecap="round"/></g>`;
  const blind = `<g><rect x="36" y="104" width="126" height="8" rx="4" fill="#d9b77a" stroke="${K}" stroke-width="1.8"/><path d="M44 104 v8 M58 104 v8 M72 104 v8 M86 104 v8 M100 104 v8 M114 104 v8 M128 104 v8 M142 104 v8 M156 104 v8" stroke="#a8843f" stroke-width=".9"/>
    <path d="M58 112 v6 M140 112 v6" stroke="#c94a3a" stroke-width="1.6" stroke-linecap="round"/></g>`;
  const windowG = `<g clip-path="url(#${id}w)">${outside}<rect class="sh-dimw" x="${W0}" y="${T0}" width="${W1 - W0}" height="${B0 - T0}" fill="#0b0d1c" opacity="0"/></g>
    <path d="M34 104 H164 V232 H34Z M${W0} ${T0} V${B0} H${W1} V${T0}Z" fill="#8a5a2f" fill-rule="evenodd" stroke="${K}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M${W0} ${T0} H${W1} M${W0} ${T0} V${B0}" stroke="#5b3a1d" stroke-width="2" opacity=".6"/>${blind}
    <path d="M28 230 H170 V237 H28Z" fill="#a46c3a" stroke="${K}" stroke-width="2.4" stroke-linejoin="round"/>${sill}`;
  /* ---------- แมว (ช่วงล่างหลบหลังเคาน์เตอร์ · มือขวาถือเหรียญวางที่ขอบ) ---------- */
  const cat = catSVG({ hat: fest && HAT[fest] ? HAT[fest]() : '' });
  /* ---------- โหลแก้ว: เหรียญในโหลเพิ่มทีละชั้นทุกรอบ (ชั้น 1–2 มีอยู่แล้ว ภาพแรกไม่โล่ง) ---------- */
  const JAR = 'M52 226 C52 232 46 234 44 240 C42 250 42 282 44 290 C45 295 49 297 54 297 H86 C91 297 95 295 96 290 C98 282 98 250 96 240 C94 234 88 232 88 226Z';
  const rows = Array.from({ length: 10 }, (_, i) => { const y = 291 - i * 5.4, off = i % 2 ? 4 : -2;
    return `<g class="sh-row r${i + 1}">${[-13, 1, 15].map((dx, j) => `<ellipse cx="${70 + dx + off - (j === 2 && i < 2 ? 2 : 0)}" cy="${y + (j === 1 ? .8 : 0)}" rx="9" ry="3.6" fill="${(i + j) % 3 ? '#e9b544' : '#f2c65a'}" stroke="#8a5a12" stroke-width="1.2"/>`).join('')}</g>`; }).join('');
  const label = k === 'b' ? `<g><rect x="50" y="242" width="40" height="15" rx="2" fill="#fff6dc" stroke="${K}" stroke-width="1.4"/><text x="70" y="253.2" text-anchor="middle" font-size="9.6" font-weight="700" fill="#7a4a12" font-family="Anuphan,sans-serif">กองกลาง</text></g>` : '';
  const jarBack = `<path d="${JAR}" fill="#dff0f7" fill-opacity=".38"/><g clip-path="url(#${id}j)">${rows}</g>`;
  const jarFront = `<path d="${JAR}" fill="none" stroke="${K}" stroke-width="2.6" stroke-linejoin="round"/><path d="M48 246 C46 258 46 276 48 286" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".75"/><path d="M90 244 C91 250 91 256 90.5 260" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".55"/>
    <ellipse cx="70" cy="226" rx="18.5" ry="4" fill="none" stroke="${K}" stroke-width="2.6"/><path d="M54 226 a16 3 0 0 0 32 0" fill="none" stroke="#fff" stroke-width="1.3" opacity=".7"/>${label}`;
  /* ---------- เหรียญที่บินเข้ามา (.fall > g = ของสุ่มเดิมของ mkcat ทำงานต่อ: บางรอบเป็นแบงก์/เพชร) ---------- */
  const fly = `<g class="fall"><g class="sh-fly" data-r="11"><g transform="translate(59 188)"><g class="cv" id="${id}cv">${DRAW.coin(11)}</g></g></g></g>`;
  /* 🐾 ลูกค้าหน้าร้าน (แมวส้ม) ยื่นมือจากซ้ายมาหยอดเหรียญลงโหล (เจ้าของขอ 9 ธ.ค. 2569: หยอดเงินให้สมจริง) · ของในมือ = <use> ของชิ้นที่ตก (แบงก์/เพชรสุ่มก็ตรงกัน) */
  const cust = `<g class="sh-cust" aria-hidden="true">
    <path d="M-46 196 C-14 194 14 192 34 192 L36 210 C14 211 -14 214 -46 218Z" fill="#f2a65a" stroke="${K}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M-22 195 C-19 200 -19 207 -22 214 M-4 194 C-1 199 -1 206 -4 212 M14 193 C17 198 17 205 14 210" fill="none" stroke="#c8692c" stroke-width="3" stroke-linecap="round"/>
    <g class="sh-palm"><path d="M30 191 C36 186 44 186 50 188 C58 186 66 190 66 198 C66 206 60 212 50 213 C42 214 34 213 30 211 C27 205 27 197 30 191Z" fill="#f2a65a" stroke="${K}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M40 204 C40 199 44 197 48 197 C52 197 56 199 56 204 C56 208 52 209 48 208 C44 209 40 208 40 204Z" fill="#f59fae" stroke="${K}" stroke-width="1.3"/>
      ${[[38, 192.5, -20], [45, 190, -6], [53, 190, 8], [60, 193.5, 22]].map(([x, y, a]) => `<ellipse cx="${x}" cy="${y}" rx="2.6" ry="3.2" transform="rotate(${a} ${x} ${y})" fill="#f59fae" stroke="${K}" stroke-width="1.1"/>`).join('')}
      <g class="sh-hold"><use href="#${id}cv" transform="translate(50 177)"/></g></g></g>`;
  /* ---------- ของบนเคาน์เตอร์ด้านขวา ---------- */
  const cup = (x, s) => `<g transform="translate(${x} 297) scale(${s})"><ellipse cy="-1" rx="15" ry="3.4" fill="#e9e3d6" stroke="${K}" stroke-width="1.8"/><path d="M-10 -4 C-10 -16 10 -16 10 -4 C10 -2 -10 -2 -10 -4Z" fill="#f6f1e6" stroke="${K}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M-9.4 -11 C-4 -9 4 -9 9.4 -11" fill="none" stroke="#3f7a4a" stroke-width="2.2"/><ellipse cy="-14" rx="9" ry="2" fill="#a4733a" stroke="${K}" stroke-width="1.6"/>
    <g class="sh-stm"><path d="M-3 -18 C-6 -24 0 -27 -3 -33" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><path d="M3 -18 C0 -24 6 -27 3 -34" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></g></g>`;
  const calc = `<g transform="translate(-10 0)"><path d="M300 296 L296 262 L326 258 L332 294Z" fill="#fff" stroke="${K}" stroke-width="1.6" stroke-linejoin="round"/><path d="M301 268 L320 265.6 M302 275 L324 272.4 M303 282 L316 280.6" stroke="#b9bfba" stroke-width="2"/>
    <g transform="rotate(-4 318 282)"><rect x="296" y="268" width="44" height="30" rx="4" fill="#4b5b67" stroke="${K}" stroke-width="2"/><rect x="300" y="271" width="36" height="8" rx="1.5" fill="#cfe7c8"/><text x="334" y="277.6" text-anchor="end" font-size="7" font-family="monospace" fill="${K}">1,250</text>
    ${[0, 1].map(r => [0, 1, 2, 3].map(c => `<rect x="${301 + c * 9}" y="${282 + r * 7}" width="6.4" height="4.6" rx="1" fill="${c === 3 && r === 1 ? '#f2a03a' : '#e8ece9'}"/>`).join('')).join('')}</g></g>`;
  const items = k === 'c' ? calc : k === 'f' ? cup(306, .95) + cup(334, .8) : cup(318, 1);
  const counter = `<path class="sh-ctop" d="M4 296 L14 288 H346 L356 296Z" fill="#c98e55" stroke="${K}" stroke-width="2.6" stroke-linejoin="round"/><path d="M14 291 H346" stroke="#e2b07a" stroke-width="1.6" opacity=".7"/>
    <rect class="sh-clip" x="2" y="296" width="356" height="12" rx="2" fill="#a46c3a" stroke="${K}" stroke-width="2.6"/>
    <rect class="sh-cfr" x="8" y="308" width="344" height="${small ? 40 : 122}" fill="#8f5e34" stroke="${K}" stroke-width="2.6"/>
    <path d="${Array.from({ length: 7 }, (_, i) => `M${57 + i * 49} 310 V${small ? 348 : 418}`).join(' ')}" stroke="#6e4526" stroke-width="2"/>${small ? '' : `<rect x="8" y="418" width="344" height="12" fill="#6e4526" stroke="${K}" stroke-width="2.6"/>`}
`;
  /* ---------- หน้าร้าน: เสา หลังคา คาน โนเรน ---------- */
  const tiles = Array.from({ length: 3 }, (_, r) => { const y = 9 + r * 8, x0 = 22 - r * 7.3, x1 = 338 + r * 7.3, n = Math.round((x1 - x0) / 16); let d = `M${x0} ${y}`; for (let i = 0; i < n; i++) d += ` q${((x1 - x0) / n / 2).toFixed(2)} 6 ${((x1 - x0) / n).toFixed(2)} 0`; return d; }).join(' ');
  const roof = `<path d="M0 32 L22 4 H338 L360 32Z" fill="#b4553c" stroke="${K}" stroke-width="2.6" stroke-linejoin="round"/><path d="${tiles}" fill="none" stroke="#7d3424" stroke-width="1.6"/><rect x="18" y="1" width="324" height="5" rx="2.5" fill="#8f3b28" stroke="${K}" stroke-width="2"/>
    <rect x="4" y="31" width="352" height="13" fill="#7a4a24" stroke="${K}" stroke-width="2.6"/><path d="M8 37 H352" stroke="#9a6638" stroke-width="1.4"/>`;
  const posts = `<rect x="12" y="44" width="16" height="252" fill="#6e4526" stroke="${K}" stroke-width="2.6"/><rect x="332" y="44" width="16" height="252" fill="#6e4526" stroke="${K}" stroke-width="2.6"/><path d="M16 50 V292 M336 50 V292" stroke="#8c5a32" stroke-width="2"/>`;
  const panel = (x, i) => `<g class="sh-np n${i}"><path d="M${x} 44 H${x + 74} V86 Q${x + 37} 89 ${x} 86Z" fill="#2f4a7a" stroke="${K}" stroke-width="2.2" stroke-linejoin="round"/><path d="M${x + 1} 80 Q${x + 37} 83 ${x + 73} 80" stroke="#f3ead6" stroke-width="1.6" fill="none" opacity=".85"/>
    ${i === 1 || i === 2 ? `<g clip-path="url(#${id}n${i})"><circle cx="180" cy="63" r="14" fill="#f3ead6"/><ellipse cx="180" cy="67.5" rx="5.6" ry="4.6" fill="#2f4a7a"/>${[[172.6, 61], [177, 56.6], [183, 56.6], [187.4, 61]].map(([cx, cy]) => `<ellipse cx="${cx}" cy="${cy}" rx="2.3" ry="2.8" fill="#2f4a7a"/>`).join('')}</g>` : ''}</g>`;
  const noren = `<g class="sh-nor">${[28, 104, 180, 256].map((x, i) => panel(x === 180 ? 181 : x, i)).join('')}</g>`;
  /* ---------- defs ---------- */
  const defs = `<defs><linearGradient id="${id}sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset=".6" stop-color="${sky[1]}"/><stop offset="1" stop-color="${sky[2]}"/></linearGradient>
    <radialGradient id="${id}gl" cx="300" cy="122" r="150" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#ffcf7a" stop-opacity=".55"/><stop offset=".55" stop-color="#ffcf7a" stop-opacity=".14"/><stop offset="1" stop-color="#ffcf7a" stop-opacity="0"/></radialGradient>
    <linearGradient id="${id}rb" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff6f61"/><stop offset=".25" stop-color="#ffd23f"/><stop offset=".5" stop-color="#5fd17a"/><stop offset=".75" stop-color="#5aa9e6"/><stop offset="1" stop-color="#b57edc"/></linearGradient>
    <clipPath id="${id}w"><rect x="${W0}" y="${T0}" width="${W1 - W0}" height="${B0 - T0}"/></clipPath><clipPath id="${id}j"><path d="${JAR}"/></clipPath>
    <clipPath id="${id}n1"><rect x="104" y="40" width="74" height="50"/></clipPath><clipPath id="${id}n2"><rect x="181" y="40" width="74" height="50"/></clipPath></defs>`;
  const vb = small ? '24 92 332 256' : '0 0 360 440';
  const svg = `<svg viewBox="${vb}" aria-hidden="true" focusable="false">${defs}
  ${small ? '' : '<ellipse cx="180" cy="434" rx="176" ry="6" fill="rgba(60,40,20,.18)"/>'}
  <rect class="sh-wall" x="${small ? 20 : 28}" y="${small ? 88 : 44}" width="${small ? 340 : 304}" height="${small ? 210 : 254}" fill="#f2dfbb"/><rect x="${small ? 20 : 28}" y="${small ? 88 : 44}" width="${small ? 340 : 304}" height="${small ? 210 : 254}" fill="url(#${id}gl)" class="sh-glow2"/>
  <path class="sh-rail" d="M${small ? 20 : 28} 252 H${small ? 360 : 332}" stroke="#d2b98d" stroke-width="3"/>
  ${windowG}${shelf}${small ? '' : lantern}
  <g transform="translate(122 119) scale(.76)"><g class="cat">${cat}</g></g>${sleepy ? `<g class="zz" font-family="Anuphan,sans-serif" font-weight="700" fill="${K}"><text class="z z1" x="222" y="146" font-size="15">Z</text><text class="z z2" x="233" y="133" font-size="12">z</text><text class="z z3" x="242" y="122" font-size="9">z</text></g>` : ''}
  ${counter}${jarBack}${fly}${jarFront}${items}
  ${small ? '' : posts + noren + roof}${cust}
  </svg>`;
  return `<div class="mkc p-shop${sleepy ? ' sleepy' : ''} k-${k}${small ? ' sm' : ''}${fest ? ' f-' + fest : ''} tod-${tod}" role="status" data-pose="${pose}" data-fest="${fest || ''}" data-fit="1" data-t0="${Date.now()}"><div class="shop-st">${svg}<div class="say"><span>${say}</span></div></div></div>`;
}
/* แมวตัวเดียวพร้อมของเทศกาล (ไม่มีฉาก/ของสุ่ม) · ใช้ในป้ายงาน eventbg.js */
const festCat = f => catSVG({ hat: f && HAT[f] ? HAT[f]() : '', held: f && HELD[f] ? HELD[f]() : '' });
/* 🙋 v258 รูปแทนตัว = หน้าตัวละครเด่นในเกม (ภาพ av/NNN.webp จาก tools_av.py) · MKCat.avs = รายการ 'fNNN' · MKCat.av('f001') → <img> · ต้องตรงกับ GACHA_AVF ใน Gacha.gs */
const AVG = [   // เด็ก ≤13 · วัยรุ่น 14–22 · วัยทำงาน 23–49 · รุ่นใหญ่ 50+ ตามอายุใน FOLK (mkcast.js) · อาชีพ = คนที่ใส่เครื่องแบบ
  ['hit', 'ตัวเด่น', '001 002 003 004 005 006 037 038 039 040 086 094'],
  ['god', 'เทพ', '201 202 203 204 205 206 207 208'],
  ['mara', 'มาร', '301 302 303 304 305 306 307 308'],
  ['kid', 'เด็ก', '142 082 083 080 081 084 085 143'],
  ['teen', 'วัยรุ่น', '132 096 131 121 130 139 034 012 013 065 008 009 036 116 020 138'],
  ['work', 'วัยทำงาน', '031 023 021 027 047 060 019 059 033 032 016 061 025 053 140 141 098 102 110 123'],
  ['job', 'อาชีพ', '007 010 011 029 030 043 044 136 118 109 046 048 050 055 149 056 077 090 097 104 041 045 122 147'],
  ['old', 'รุ่นใหญ่', '119 146 074 073 108 068 103 066 114 087 067 070 069 091 071 072'],
  ['fest', 'เทศกาล', '001ny 003ny 005ny 040ny 001cny 006cny 003cny 040cny 003song 004song 005song 040song 003hallo 005hallo 039hallo 040hallo 003loy 004loy 006loy 040loy 003xmas 086xmas 002xmas 040xmas']
];
const AVF = AVG.map(g => g[2]).join(' ').split(' ');
const avId = n => 'f' + n;
const avImg = id => AVF.some(n => avId(n) === id) ? `<img class="mk-avi" alt="" draggable="false" loading="lazy" src="av/${id.slice(1)}.webp">` : '';
/* ✨ เทพประทานพร / มารแวะมาป่วน: หลังบ้านสุ่มวันละครั้งตอนเช็กอิน (Gacha.gs godBless_) · ชื่อและคำพูดมาจากหลังบ้าน
   เทพ/มารใหญ่ = ร่าง Mythic แยกชิ้น ขยับแขน หัว หาง ปีก (gc/bN พื้นหลัง + gc/rN_ชิ้น) · โหลดภาพครบก่อนค่อยขึ้น (รอไม่เกิน 6 วิ ไม่ทัน = รูปวงกลม)
   BRIG[n] = [กว้าง, สูง, [[ชิ้น, ซ้าย%, บน%, กว้าง%, สูง%, จุดหมุน x%, y%]…]] สร้างจาก rig.py ฝั่งไฟล์งานภาพ */
const BRIG = [[1000,861,[["wl",0.0,0.9,41.1,45.8,102.9,90.2],["wr",58.9,0.9,41.1,45.8,-2.2,90.2],["tail",54.5,53.2,28.8,23.8,19.1,67.8],["low",35.1,61.2,29.8,38.8,50.0,18.1],["body",33.4,29.6,33.3,56.2,49.8,65.7],["head",31.6,0.0,36.8,41.5,50.0,81.8],["shut",31.6,0.0,36.8,41.5,50.0,81.8],["ar",54.8,2.6,37.5,45.8,14.7,76.5],["al",7.7,2.6,37.5,45.8,85.3,76.5]]],[788,945,[["back",16.6,0.0,66.8,47.1,50.0,90.2],["low",39.2,76.5,22.5,23.5,48.1,-38.9],["body",31.9,34.6,36.4,55.8,49.9,56.2],["head",35.0,5.9,29.9,37.7,50.1,85.8],["shut",35.0,5.9,29.9,37.7,50.1,85.8],["pr",80.3,41.6,19.7,23.6,50.0,1.8],["ar",54.8,36.3,40.7,12.4,13.6,40.8],["pl",0.0,41.6,19.7,23.6,50.3,1.8],["al",4.6,36.3,40.6,12.4,86.5,40.8]]],[732,854,[["back",0.0,14.3,100.0,85.7,50.0,50.0],["tail",57.8,62.4,31.1,20.1,14.7,70.9],["low",18.6,69.2,62.8,19.8,50.0,32.2],["body",30.3,36.7,40.3,40.9,48.8,91.1],["head",32.8,0.0,34.4,47.3,50.0,86.7],["mid",38.7,53.2,22.7,20.3,50.0,50.1],["ar",55.9,38.6,29.0,44.0,23.7,13.7],["al",15.2,38.6,29.0,44.0,76.3,13.7]]],[742,946,[["back",10.8,11.4,55.5,43.6,50.0,88.6],["tail",37.3,70.5,35.8,17.3,14.1,51.2],["low",0.0,68.2,58.8,31.8,50.0,23.9],["body",4.4,39.7,55.5,49.7,45.7,69.6],["head",22.9,14.4,34.4,36.8,45.5,84.5],["shut",22.9,14.4,34.4,36.8,45.5,84.5],["ar",44.2,43.4,55.8,28.8,13.4,27.7],["al",8.4,0.0,35.4,51.6,44.9,89.3]]],[1060,786,[["tail",26.9,76.2,18.8,23.8,12.2,17.3],["low",0.0,58.5,33.1,34.9,78.9,33.0],["body",13.8,38.5,43.3,51.8,31.3,59.1],["head",43.2,12.5,34.2,44.7,26.3,91.3],["ar",32.5,58.1,24.3,34.1,80.2,18.1],["al",39.3,0.0,60.7,50.4,7.9,87.8]]],[845,1165,[["back",26.5,18.8,46.4,33.7,50.0,50.0],["rl",15.0,43.6,20.2,26.1,89.1,93.9],["rr",64.2,44.5,20.8,25.2,10.6,93.7],["body",9.8,41.6,79.6,58.4,50.1,46.8],["head",34.8,20.3,29.8,29.1,50.0,84.1],["shut",34.8,20.3,29.8,29.1,50.0,84.1],["ar",54.8,19.8,40.4,32.8,14.7,84.4],["al",8.4,0.0,36.2,87.1,83.6,54.5]]],[953,521,[["moon",0.0,15.4,100.0,84.6,49.9,-29.1],["drp",12.8,47.0,24.3,50.9,54.1,7.9],["cush",10.5,44.9,76.8,29.0,51.4,81.0],["body",14.0,2.5,63.0,62.6,46.8,83.4],["paw",54.6,47.4,27.7,13.6,50.1,60.0],["tail",12.4,38.2,48.6,36.9,82.5,49.7],["head",51.4,0.0,39.2,61.4,42.1,83.1],["shut",51.4,0.0,39.2,61.4,42.1,83.1]]],[682,833,[["back",21.3,0.0,57.5,47.2,50.0,50.0],["book",0.0,83,100.0,17.5,50.0,33.1],["low",25.1,65.3,49.9,34.7,50.0,18.8],["body",29.3,31.9,42.4,41.9,48.8,91.1],["head",29.6,0.8,40.8,42.0,50.0,84.6],["shut",29.6,0.8,40.8,42.0,50.0,84.6],["ar",56.3,34.0,32.0,35.5,22.2,17.4],["al",5.9,19.2,37.8,39.1,81.3,53.5],["front",66.1,27.0,16.0,16.3,45.9,107.7]]],[1115,847,[["back",0.0,31.6,100.0,53.4,50.0,9.9],["crown",31.5,0.0,36.7,20.9,50.4,126.2],["body",35.0,31.8,29.8,68.2,50.3,46.9],["head",40.3,10.6,19.4,30.2,50.0,82.3],["ar",53.7,14.3,34.5,34.8,12.3,70.0],["al",11.7,14.3,34.5,34.8,87.7,70.0]]]];
const BCOL = ['255,200,70', '196,178,255', '150,140,255', '110,205,255', '255,150,80', '90,240,225', '255,170,235', '120,240,165', '255,95,200'];
const BPT = [   // ละอองประจำองค์
  '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#ffd447" stroke="#7a4a10" stroke-width="2"/><circle cx="12" cy="12" r="6" fill="none" stroke="#c98414" stroke-width="1.6"/></svg>',
  '<svg viewBox="0 0 24 24"><path d="M4 21C3 11 9 4 21 3c0 12-6 17-14 16z" fill="#fff" stroke="#8d7bd8" stroke-width="1.6"/><path d="M4 21L16 8" stroke="#8d7bd8" stroke-width="1.4"/></svg>',
  '<svg viewBox="0 0 24 24"><path d="M6 3h12c0 5-4 6-4 9s4 4 4 9H6c0-5 4-6 4-9S6 8 6 3z" fill="#eae6ff" stroke="#6a5fe0" stroke-width="1.8"/></svg>',
  '<svg viewBox="0 0 24 24"><path d="M14 1L4 14h6l-2 9L20 9h-7z" fill="#fff6b8" stroke="#2f7fe0" stroke-width="1.6" stroke-linejoin="round"/></svg>',
  '<svg viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="1.500" fill="#fff" stroke="#7a3a1a" stroke-width="1.8"/><path d="M2 6l10 8 10-8" fill="none" stroke="#7a3a1a" stroke-width="1.8"/><circle cx="12" cy="14" r="2.500" fill="#e4572e"/></svg>',
  '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="rgba(200,255,250,.35)" stroke="#d8fff8" stroke-width="1.8"/><path d="M6 11a6 6 0 0 1 4-5" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></svg>',
  '<svg viewBox="0 0 24 24"><path d="M12 1l2.600 8.400L23 12l-8.400 2.600L12 23l-2.600-8.400L1 12l8.400-2.600z" fill="#ffe9a6"/></svg>',
  '<svg viewBox="0 0 24 24"><path d="M4 2h13l4 5v15H4z" fill="#fff8e6" stroke="#8a6a3a" stroke-width="1.6"/><path d="M8 9h9M8 13h9M8 17h6" stroke="#c9a86a" stroke-width="1.6"/></svg>',
  '<svg viewBox="0 0 24 24"><path d="M12 2c5 5 7 9 5 14-2 5-9 6-11 1-1-4 3-5 3-8 1 2 1 3 2 4 2-3 2-6 1-11z" fill="#ff8ad6"/></svg>'];
const bCircle = () => `<div class="mkb-mc"><svg class="a" viewBox="-100 -100 200 200"><g fill="none" stroke="currentColor"><circle r="96" stroke-width="1.6"/><circle r="90" stroke-width=".7"/>${Array.from({ length: 48 }, (_, i) => `<path d="M0 -90V-${i % 6 ? 86 : 80}" transform="rotate(${i * 7.5})" stroke-width="${i % 6 ? .8 : 1.8}"/>`).join('')}</g></svg><svg class="b" viewBox="-100 -100 200 200"><g fill="none" stroke="currentColor" stroke-width="1.1"><circle r="72"/><path d="M0-72L51 51L-72 0L51-51L0 72L-51-51L72 0L-51 51Z" stroke-width=".9" opacity=".8"/>${Array.from({ length: 8 }, (_, i) => `<g transform="rotate(${i * 45}) translate(0 -72)"><circle r="6.500" fill="currentColor" fill-opacity=".2"/><circle r="3" fill="currentColor" stroke="none"/></g>`).join('')}</g></svg></div>`;
function bFig(m) {
  const [W, H, L] = BRIG[m], im = a => `<img class="L L-${a[0]}" alt="" draggable="false" src="gc/r${m}_${a[0]}.webp" style="left:${a[1]}%;top:${a[2]}%;width:${a[3]}%;height:${a[4]}%;transform-origin:${a[5]}% ${a[6]}%">`;
  const by = Object.fromEntries(L.map(a => [a[0], a]));
  const out = L.map(a => {
    if (m === 1 && (a[0] === 'pl' || a[0] === 'pr')) return '';   // จานชั่งห้อยตามมือ: อยู่ในกลุ่มแขน
    if (m === 1 && (a[0] === 'al' || a[0] === 'ar')) return `<div class="G G-${a[0]}" style="transform-origin:${(a[1] + a[5] * a[3] / 100).toFixed(1)}% ${(a[2] + a[6] * a[4] / 100).toFixed(1)}%">${im(by[a[0] === 'al' ? 'pl' : 'pr'])}${im(a)}</div>`;
    return im(a);
  }).join('');
  return `<div class="mkb-rig" style="--w:${W};--h:${H}">${out}</div>`;
}
async function bless(b) {
  if (!b || !b.no || document.querySelector('.mk-bless')) return;
  for (let i = 0; i < 600 && document.querySelector('dialog[open]'); i++) await new Promise(x => setTimeout(x, 1000));   // หน้าต่างอื่นเปิดอยู่ (เช่น ต้อนรับผู้ใช้ใหม่) = รอปิดก่อน ไม่งั้นโดนบัง
  const f = b.w === 'f', g = b.w === 'g', n = f ? 308 : g ? 201 + (b.no - 22) / 3 : 301 + (b.no - 1) / 3, m = f ? 8 : g ? (b.no - 22) / 3 : -1, r = b.rw || {};
  const rw = [r.gt && `ตั๋วพิเศษ ${r.gt} ใบ`, r.t && `ตั๋วกาชา ${r.t} ใบ`, r.pt && `${r.pt} แต้ม`, r.coin && `เหรียญเกม ${r.coin} เหรียญ`, r.pity && `การันตีเทพเร็วขึ้น ${r.pity} ครั้ง`, r.inv && ({ g_e: 'ใบการันตี Epic', g_l: 'ใบการันตี Legend', g_m: 'ใบการันตี Mythic' }[r.inv] || '')].filter(Boolean).join(' + ');
  let big = false;
  if (m >= 0 && BRIG[m]) { const ld = u => new Promise((ok, no) => { const im = new Image(); im.onload = ok; im.onerror = no; im.src = u; }); try { await Promise.race([Promise.all([`gc/b${m}.webp`].concat(BRIG[m][2].map(a => `gc/r${m}_${a[0]}.webp`)).map(ld)), new Promise((_, no) => setTimeout(no, 6000))]); big = true; } catch (e) {} }
  if (document.querySelector('.mk-bless')) return;
  const d = document.createElement('div'); d.className = 'mk-bless w-' + b.w + (big ? ' big m' + m : ''); d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.tabIndex = -1; d.setAttribute('aria-label', g ? 'เทพประทานพร' : 'มารแวะมา'); if (big) d.style.setProperty('--bc', BCOL[m]);
  const sp = big ? Array.from({ length: 14 }, (_, i) => `<i class="mkb-sp" aria-hidden="true" style="left:${i % 5 === 4 ? 30 + i * 3 : i % 2 ? 80 + i * 5 % 14 : i * 7 % 18}%;--s:${14 + i * 5 % 13}px;--r:${i * 67 % 360}deg;animation-delay:${(1.3 - i * .61 % 5).toFixed(2)}s;animation-duration:${(5 + i % 5 * .7).toFixed(1)}s">${BPT[m]}</i>`).join('') : '';
  d.innerHTML = `${big ? `<img class="mkb-bg" alt="" src="gc/b${m}.webp"><i class="mkb-dk"></i>` : '<i class="mkb-ray" aria-hidden="true"></i>'}${big ? `<div class="mkb-fig" aria-hidden="true"><i class="mkb-aura"></i>${bCircle()}<i class="mkb-beam"></i><i class="mkb-ring"></i><i class="mkb-ring r2"></i><div class="mkb-in0"><div class="mkb-in1">${bFig(m)}</div></div></div>${sp}<i class="mkb-fl"></i>${m === 6 ? '<b class="mkb-z">z</b><b class="mkb-z" style="animation-delay:3s">z</b><b class="mkb-z" style="animation-delay:4.2s">z</b>' : ''}${m === 3 ? '<i class="mkb-fz"></i><svg class="mkb-bolt" viewBox="0 0 390 844" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><g fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="M176 -10L150 24L168 30L128 70M18 -10L52 110L30 118L74 250L48 258L86 400L62 408L96 540M52 110L92 150L84 176L118 214M374 -10L338 96L362 106L316 236L344 246L300 372L322 382L292 540M338 96L300 128L310 152L276 190" stroke="#4db8ff" stroke-width="15" opacity=".55"/><path d="M176 -10L150 24L168 30L128 70M18 -10L52 110L30 118L74 250L48 258L86 400L62 408L96 540M52 110L92 150L84 176L118 214M374 -10L338 96L362 106L316 236L344 246L300 372L322 382L292 540M338 96L300 128L310 152L276 190" stroke="#fff" stroke-width="5"/></g></svg>' : ''}` : ''}<div class="mkb-in"><small>${g ? 'เทพประทานพร' : f ? 'หมอกมาเยือน' : 'ข้ออ้างแวะมาป่วน'}</small>${big ? '' : `<img alt="" src="av/${n}.webp">`}<h3>${escA(b.name || (g ? 'เทพองค์หนึ่ง' : 'ใครบางคน'))}</h3>${b.say ? `<p>“${escA(b.say)}”</p>` : ''}${rw ? `<b class="mkb-rw">ได้ ${rw}</b>` : `<p class="mkb-no">${g ? 'วันนี้ได้คำอวยพร · จ่ายบิลภายใน 7 วันก่อนเทพมา จะได้ของรางวัลด้วย' : 'ไม่มีอะไร แค่แวะมากวน'}</p>`}<button type="button">${g ? 'รับพร' : 'ปิด'}</button></div>`;
  document.body.appendChild(d); const prev = document.activeElement, x = () => { d.remove(); try { prev && prev.focus({ preventScroll: true }); } catch (e) {} };
  d.querySelector('button').addEventListener('click', x); d.addEventListener('keydown', e => { if (e.key === 'Escape') x(); if (e.key === 'Tab') { e.preventDefault(); d.querySelector('button').focus(); } }); d.focus({ preventScroll: true });
  setTimeout(() => d.querySelector('button').focus({ preventScroll: true }), big ? 1900 : 60); setTimeout(() => { if (d.isConnected) ding(g || f); }, big ? 900 : 0);
}
window.MKCat = { bless, av: avImg, avs: AVF.map(avId), avg: AVG.map(g => [g[0], g[1], g[2].split(' ').map(avId)]), html: (p, o) => html(pick(p, o), o), raw: html, festCat, transform, finish, mood, tier, piggyBank, party: nyParty, police, loot: { draw, lootSVG, DRAW, LOOT, RATE, dance, beat, DANCE }, pick, ding, rain, overlay, saving, season, soundOn, catSVG,
  shop: (p, o) => { let q = pick(p, o); if (q === 'astro' || !SAY[q]) q = p; return shop(q, o); } };
})();
