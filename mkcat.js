/* แมวกวัก — 🐱 หน้ารอโหลด + เสียง (ใช้ทั้งแอปและเว็บ hk.html · ไม่โหลดรูป ตัวแมววาดด้วย SVG แยกชิ้นให้ขยับได้)
 * MKCat.html(ท่า, {small, xs, calm, say, acc}) → markup · ท่า: wave fish piggy calc rocket detective magic friends sleep astro
 * ตัวแมว catSVG: มือกวัก (.arm/.paw) · กระพริบตา (.eyeO) · หูกระดิก (.earL/.earR) · หางแกว่ง (.tail) · กระดิ่งแกว่ง · ผมตั้ง (.tuft) ตอนเพิ่มพลัง
 * MKCat.pick(ท่า): 1 ใน 20 = astro (ท่าหายาก) · 22:00–05:00 = sleep (ยกเว้นท่าเฉพาะงาน) · ของตามเทศกาล season() ใส่ให้เอง
 * ⚡ เพิ่มพลังตามเวลาที่รอ: 3 วิ = ผมเริ่มตั้ง + เรืองทอง + เหรียญหมุนรอบ · 6 วิ = ขนทองทั้งตัว + ผมตั้งสุด + รัศมี + ประกายไฟ
 * MKCat.ding() เสียงเหรียญ + สั่น · MKCat.rain() เหรียญโปรยฉลอง · ปิดเสียง/สั่นได้ LS m:sound = '0' · วันเกิด LS m:bday = 'MM-DD'
 */
(() => {
if (window.MKCat) return;
const SAY = {
  wave: ['แมวกวักกำลังนับเหรียญ…', 'กวักเงินกลับมาให้อยู่…', 'เปิดสมุดบัญชีแป๊บนึง…'],
  fish: ['ตกเงินขึ้นมาให้อยู่…', 'ปลาไม่กิน เหรียญกินเบ็ด…', 'รอเบ็ดกระตุกแป๊บนึง…'],
  piggy: ['หยอดกระปุกทีละเหรียญ…', 'หมูอ้วนขึ้นทุกวัน…', 'ออมไว้ อนาคตสบาย…'],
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
const POWER = ['⚡ ผมเริ่มตั้งแล้ว… แมวกำลังเพิ่มพลัง', '🔥 เน็ตช้า แต่แมวพลังเต็ม!', '🔥 ขั้นสุดแล้ว! อีกนิดเดียว…'];
const TASK = { calc: 1, rocket: 1, detective: 1, magic: 1, piggy: 1 };   // ท่าเฉพาะงาน ไม่เปลี่ยนเป็นแมวง่วง

/* 🌙 ข้างขึ้นข้างแรมแบบประมาณ (คลาดได้ไม่ถึงวัน) ใช้หาวันลอยกระทง / กินเจ / ตรุษจีน ทุกปีโดยไม่ต้องแก้โค้ด */
const SYN = 29.530588853, NM0 = Date.UTC(2000, 0, 6, 18, 14) / 864e5;
function lunar(fromMs, phase, tz) {   // วันแรกที่ถึงเฟสนั้น (0 = เดือนดับ, .5 = เพ็ญ) นับจาก fromMs · คืน Date ตามเวลาท้องถิ่น tz ชม.
  const k = Math.ceil((fromMs / 864e5 - NM0) / SYN - phase);
  const d = new Date((NM0 + (k + phase) * SYN) * 864e5 + tz * 36e5);
  return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
}
const dd = (a, b) => Math.round((a - b) / 864e5);
function season(d) {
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
  if (opt.force) return pose;
  if (Math.random() < 0.05) return 'astro';
  const h = new Date().getHours();
  if ((h >= 22 || h < 5) && !TASK[pose]) return 'sleep';
  return pose;
}

const K = '#1c1f1c', W = '#fffdf8', SH = '#ebe4d6';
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
  lock: r => `<path d="M${-r * .5} ${-r * .1} V${-r * .5} A${r * .5} ${r * .5} 0 0 1 ${r * .5} ${-r * .5} V${-r * .1}" fill="none" stroke="#9aa5ad" stroke-width="${r / 4.5}"/><rect x="${-r * .8}" y="${-r * .1}" width="${r * 1.6}" height="${r * 1.2}" rx="${r * .15}" fill="#e9b544" stroke="${K}" stroke-width="${r / 7}"/><circle cy="${r * .4}" r="${r * .15}" fill="${K}"/>`
};
const DRAW = { coin: r => ITEM.coin(r), n100: r => ITEM.note(r, '#ef8a8a', '100'), n1000: r => ITEM.note(r, '#c8b49a', '1000'), n20: r => ITEM.note(r, '#8fd19e', '20'), gold: ITEM.gold, gem: ITEM.gem, fish: ITEM.fish, boot: ITEM.boot, can: ITEM.can, duck: ITEM.duck, chest: ITEM.chest, key: ITEM.key, dove: ITEM.dove, bunny: ITEM.bunny, flower: ITEM.flower, lock: ITEM.lock };
const LOOT = {   // [ของ, ข้อความตอนได้] · ของหายาก (rare) ลงถุงบางรอบ
  fish: { list: [['coin', 'ได้เหรียญ 🪙'], ['n100', 'แบงก์ร้อย! 💵'], ['fish', 'ปลาจริงด้วย 🐟 เย็นนี้มีกับข้าว'], ['boot', 'อุ๊ย รองเท้าบู๊ต 😅 ลองใหม่…'], ['gold', 'ทองคำแท่ง ✨'], ['can', 'กระป๋องเปล่า… เก็บขยะช่วยโลก ♻️'], ['duck', 'เป็ดยางมาไง 🦆'], ['n1000', 'แบงก์พัน!! 🤑'], ['n20', 'แบงก์ยี่สิบก็ยังดี 😌']], rare: [['chest', '🏴‍☠️ หีบสมบัติ!! วันนี้ดวงดีมาก']] },
  magic: { list: [['key', 'กุญแจตู้โผล่มาแล้ว 🔑'], ['dove', 'นกพิราบบินออกมา 🕊'], ['bunny', 'กระต่ายโผล่จากหมวก 🐰'], ['flower', 'ดอกไม้ให้คุณ 💐'], ['lock', 'แม่กุญแจ ปลอดภัยแน่นอน 🔒'], ['coin', 'เหรียญวิเศษ 🪙']], rare: [['gem', '💎 เพชรเม็ดงาม! เวทมนตร์ขั้นสูง']] },
  piggy: { list: [['coin', ''], ['n20', ''], ['coin', ''], ['n100', ''], ['coin', ''], ['gold', '']], rare: [['n1000', '']] },
  wave: { list: [['coin', ''], ['coin', ''], ['n100', ''], ['coin', ''], ['gem', '']], rare: [] }
};
const bags = {};
function draw(kind) {
  const L = LOOT[kind]; let b = bags[kind];
  if (!b || !b.length) {
    b = bags[kind] = L.list.slice().sort(() => Math.random() - 0.5);
    if (L.rare.length && Math.random() < 0.35) b.splice(Math.floor(Math.random() * b.length), 0, L.rare[Math.floor(Math.random() * L.rare.length)]);
  }
  return b.shift();
}
/* 🐱 ตัวแมว (พิกัด 256×256 ตามรูป jod.png) · o.inArm = ของในมือซ้าย (เบ็ด/ไม้กายสิทธิ์) · o.hat = ของบนหัว · o.held = ของเทศกาล · o.noCoin
   ของในมือบอกท่าแขนด้วย <!--m:ท่า--> และแยกชั้นหลัง/หน้าด้วย <!--|-->
   grip = มือขวากำ (ของอยู่หลังมือ) · hang = ห้อยคล้องมือขวา (หลัง | หน้ามือ) · raise = มือซ้ายที่ยกกำของ · shoulder = มือซ้ายกำ ของอยู่หลังแขน
   palm2 = สองมือหงายรองของไว้หน้าอก · fist2 = สองมือกำของหน้าอก (ปืนฉีดน้ำ) */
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
  const FX = FACE[o.face] || null;
  const mode = two ? 'both' : L ? (o.inArm ? 'tool' : 'hold') : 'beckon';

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
  const flexIn = `${fur(FLX)}${armShade}
        <path d="M48 136 C56 151 70 157 80 155 C66 164 50 158 48 136Z M47 127 C50 119 55 113 61 111 C55 117 51 124 50 134Z" ${S2}/>
        <path d="M56 120 C62 114 72 112 80 116 C72 116 64 118 58 124Z" ${HL}/>
        <path d="${FLX}" fill="none" stroke="${K}" stroke-width="7" stroke-linejoin="round"/>
        ${armLines('M48 136 C56 151 70 157 80 155')}`;
  const flex2 = o.arms === 'flex2';   // รูปนิ่ง: เบ่งสองแขน
  const raised = o.flex || flex2 ? `<g>${flexIn}</g>` : `<g class="aR">${relaxIn}</g>
      <g class="aF">${flexIn}</g>`;
  const openPaw = `${fur('M12 48 C10 28 22 20 38 20 C56 20 64 30 64 48 C64 58 60 64 57 70 L18 70 C15 64 12 58 12 48Z')}
        <path class="fur-s" d="M20 70 H55" stroke="${W}" stroke-width="8"/>
        ${ln('M24 38 v12 M34 34 v14 M44 38 v12', 5)}`;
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

  const left = two ? `<g class="arm">${lowArm}<g class="paw"></g></g>`
    : `<g class="arm">${L && L.m === 'shoulder' ? L.a : ''}${raised}${L && L.m !== 'shoulder' ? L.a : ''}<g class="paw">${L ? fistL : openPaw}</g>${L ? L.b : ''}</g>`;
  const right = flex2 ? `<g class="armR">${mir(`<g>${flexIn}</g><g>${openPaw}</g>`)}</g>` : two ? `<g class="armR">${mir(lowArm)}</g>`
    : `<g class="armR">${rArm}${H ? H.a : coin}${grip}${H ? H.b : ''}</g>`;
  const hold = two ? `<g class="hold">${H.a}${hand(80, 212, 1.05, true)}${hand(176, 212, 1.05)}${H.b}</g>` : '';

  return `<g class="kit am-${mode}">
    <g class="tail"><path d="M196 238 C232 238 246 206 232 184" fill="none" stroke="${K}" stroke-width="20" stroke-linecap="round"/>
      <path class="fur-s" d="M196 238 C232 238 246 206 232 184" fill="none" stroke="${W}" stroke-width="11" stroke-linecap="round"/>
      <path d="M236 196 C236 190 234 186 232 184" fill="none" stroke="#e7a83e" stroke-width="11" stroke-linecap="round"/></g>
    <g class="body">
      <path class="fur" d="M60 250 L60 212 C60 182 72 160 92 146 L166 146 C186 158 198 184 198 212 L198 250Z" fill="${W}" stroke="${K}" stroke-width="7" stroke-linejoin="round"/>
      <path d="M60 250 V212 C60 190 66 174 78 162 C76 182 80 200 88 216 C92 228 94 240 94 250Z M198 250 V212 C198 196 194 182 186 170 C188 190 182 206 174 220 C170 230 168 240 168 250Z" ${S1}/>
      <g class="pec"><path d="M100 178 C106 188 116 191 125 186 L125 192 C114 196 104 190 100 182Z M156 178 C150 188 140 191 131 186 L131 192 C142 196 152 190 156 182Z M110 166 C114 174 116 180 116 188 C112 182 110 174 108 168Z" ${S1}/>
        <path d="M128 166 V188" stroke="#785a28" stroke-opacity=".3" stroke-width="3" stroke-linecap="round"/>
        <path d="M104 172 C108 166 116 166 120 170 C114 169 109 171 106 176Z M152 172 C148 166 140 166 136 170 C142 169 147 171 150 176Z" ${HL}/>
        ${ln('M100 178 C106 188 116 191 125 186 M156 178 C150 188 140 191 131 186', 4.2)}</g>
      <g class="abs"><path d="M110 194 C104 212 106 232 113 248 C110 230 110 212 115 194Z M146 194 C152 212 150 232 143 248 C146 230 146 212 141 194Z M113 193 C120 191 136 191 143 193 C147 210 146 232 141 248 H115 C110 232 109 210 113 193Z" ${S1}/>
        ${[[195, 15, 13], [211, 14, 13], [227, 13, 12]].map(([y, w, h]) => { const L = (x0, d) => { const xi = 128 + d * 1.6, xo = 128 + d * (1.6 + w); return `<path class="fur" d="M${xi} ${y + 2} C${xi} ${y} ${xi - d * 2} ${y} ${xi - d * 3} ${y} L${xo - d * 4} ${y} C${xo - d * 1} ${y} ${xo} ${y + 3} ${xo + d * 0.5} ${y + 6} C${xo + d} ${y + h - 2} ${xo - d * 3} ${y + h} ${xo - d * 7} ${y + h} L${xi - d * 2} ${y + h + 0.5} C${xi} ${y + h + 0.5} ${xi} ${y + h - 1} ${xi} ${y + h - 3}Z" fill="${W}"/>
        <path d="M${xo - d * 0.5} ${y + h - 2.5} C${xo - d * 2} ${y + h} ${xo - d * 5} ${y + h + 0.5} ${xo - d * 9} ${y + h + 0.5}" fill="none" stroke="${K}" stroke-width="3.2" stroke-linecap="round"/>`; }; return L(0, -1) + L(0, 1); }).join('')}
        <path d="M117 198 C120 196 123 196 125 198 M131 198 C133 196 136 196 139 198" fill="none" stroke="#fff8d6" stroke-width="2.4" stroke-linecap="round" class="hl"/></g>
    </g>
    <g class="tuft"><path class="fur" d="M90 60 L94 22 L110 44 L120 4 L132 40 L148 12 L156 58Z" fill="${W}" stroke="${K}" stroke-width="6.5" stroke-linejoin="round"/></g>
    ${left}
    ${right}
    <g class="head">
      <g class="earL"><path class="fur" d="M72 82 L72 32 L110 54Z" fill="${W}" stroke="${K}" stroke-width="7" stroke-linejoin="round"/><path d="M80 66 L80 46 L98 56Z" fill="#f2a58e"/></g>
      <g class="earR"><path class="fur" d="M146 54 L184 32 L184 82Z" fill="${W}" stroke="${K}" stroke-width="7" stroke-linejoin="round"/><path d="M158 56 L176 46 L176 66Z" fill="#f2a58e"/></g>
      <ellipse class="fur" cx="128" cy="94" rx="58" ry="44" fill="${W}"/>${FX && FX.tint ? `<ellipse cx="128" cy="94" rx="58" ry="44" fill="${FX.tint}"/>` : ''}
      <path d="M142 54 Q156 52 166 58 L168 76 Q152 70 142 54Z" fill="#e5a93b"/>
      <ellipse cx="128" cy="94" rx="58" ry="44" fill="none" stroke="${K}" stroke-width="7"/>
      <path d="M80 110 q10 20 34 26" fill="none" stroke="${SH}" stroke-width="6" stroke-linecap="round"/>
${FX ? `      <g class="eyes"><g class="eyeC">${FX.eyes}</g></g>
      <circle class="blush" cx="96" cy="110" r="8" fill="${FX.blush || '#f6bfb1'}"/><circle class="blush" cx="160" cy="110" r="8" fill="${FX.blush || '#f6bfb1'}"/>
      <path d="M123 104 h10 l-5 6Z" fill="${K}" stroke="${K}" stroke-width="2" stroke-linejoin="round"/>${FX.mouth}${FX.extra || ''}
` : `      <g class="eyes">
        <g class="eyeC"><path d="M101 94 q7 -9 14 0 M141 94 q7 -9 14 0" fill="none" stroke="${K}" stroke-width="5.5" stroke-linecap="round"/></g>
        <g class="eyeO"><path d="M100 90 l16 4 M156 90 l-16 4" stroke="${K}" stroke-width="5" stroke-linecap="round"/><ellipse cx="108" cy="99" rx="6" ry="7" fill="${K}"/><ellipse cx="148" cy="99" rx="6" ry="7" fill="${K}"/><circle cx="110" cy="96" r="2.2" fill="#fff"/><circle cx="150" cy="96" r="2.2" fill="#fff"/></g>
        <g class="eyeS"><path d="M101 96 h14 M141 96 h14" stroke="${K}" stroke-width="5" stroke-linecap="round"/></g>
      </g>
      <circle class="blush" cx="96" cy="110" r="8" fill="#f6bfb1"/><circle class="blush" cx="160" cy="110" r="8" fill="#f6bfb1"/>
      <path d="M123 104 h10 l-5 6Z" fill="${K}" stroke="${K}" stroke-width="2" stroke-linejoin="round"/>
      <path class="mouth" d="M116 112 q6 8 12 0 q6 8 12 0" fill="none" stroke="${K}" stroke-width="4.5" stroke-linecap="round"/>
      <ellipse class="yawn" cx="128" cy="118" rx="6" ry="8" fill="#b23a48" stroke="${K}" stroke-width="3"/>
`}      <g class="whisk"><path d="M76 100 h20 M78 108 l18 -2 M160 100 h20 M160 106 l18 2" stroke="${K}" stroke-width="3.5" stroke-linecap="round"/></g>
      ${o.hat || ''}
    </g>
    <g class="collar"><path d="M86 134 Q128 150 170 134" fill="none" stroke="#c94a3a" stroke-width="13" stroke-linecap="round"/>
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
  magic: () => `<!--m:raise--><g class="wand"><path d="M48 36 L-40 110" stroke="${K}" stroke-width="8" stroke-linecap="round"/><path d="M-28 100 L-40 110" stroke="#fff" stroke-width="6" stroke-linecap="round"/></g>`
};
/* ของบนหัว (ขยับตามหัว) */
const party = (c1, c2) => `<g class="hat"><path d="M104 56 L126 -10 L150 52Z" fill="${c1}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/><path d="M110 40 L144 34 M116 20 L138 16" stroke="${c2}" stroke-width="7"/><circle cx="126" cy="-12" r="10" fill="${c2}" stroke="${K}" stroke-width="4"/><path d="M104 56 Q126 64 150 52" fill="none" stroke="${c2}" stroke-width="5"/></g>`;
const HAT = {
  santa: () => `<g class="hat"><path d="M80 64 C84 20 140 4 176 30 C196 44 204 62 206 84" fill="#cf2e2e" stroke="${K}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/><path d="M80 64 C84 20 140 4 176 30 C188 40 194 50 196 60 L176 66 Q128 46 82 70Z" fill="#cf2e2e"/>
    <path d="M110 22 C132 14 156 18 172 30" fill="none" stroke="#e8564f" stroke-width="5" stroke-linecap="round"/>
    <circle cx="206" cy="88" r="12" fill="#fff" stroke="${K}" stroke-width="5"/><circle cx="202" cy="84" r="4" fill="#e9eef0"/>
    <path d="M76 70 Q128 40 184 64" fill="none" stroke="${K}" stroke-width="24" stroke-linecap="round"/><path d="M76 70 Q128 40 184 64" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round"/><path d="M94 62 q6 -4 12 -2 M130 52 q6 -2 12 0 M160 56 q6 0 10 4" fill="none" stroke="#dfe5e8" stroke-width="3" stroke-linecap="round"/></g>`,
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
  calc: () => `<g class="rcpt"><rect x="22" y="40" width="64" height="120" fill="#fff" stroke="${K}" stroke-width="2"/><path d="M30 60h40M30 76h48M30 92h30M30 108h44M30 124h36M30 140h46" stroke="#b9bfba" stroke-width="3"/></g>
    <g class="calc"><rect x="10" y="140" width="88" height="88" rx="10" fill="#4b5b67" stroke="${K}" stroke-width="2.5"/><rect x="20" y="150" width="68" height="20" rx="3" fill="#cfe7c8"/><text class="num" x="84" y="166" text-anchor="end" font-size="14" font-family="monospace" fill="${K}">1,250</text>
    ${[0, 1, 2].map(r => [0, 1, 2, 3].map(c => `<rect class="k k${(r * 4 + c) % 5}" x="${20 + c * 17}" y="${178 + r * 15}" width="13" height="11" rx="2" fill="#e8ece9"/>`).join('')).join('')}</g>`,
  rocket: () => `<g class="trail">${coin(150, 236, 7, 't1')}${coin(176, 236, 6, 't2')}${coin(204, 236, 7, 't3')}</g>
    <g class="rk"><g class="flame"><path d="M168 232q12 30 24 0q-12 10 -24 0Z" fill="#f7a23a" stroke="${K}" stroke-width="1.5"/><path d="M176 232q4 14 8 0Z" fill="#fde07a"/></g>
    <path d="M140 214h108l-12 22h-84Z" fill="#dfe6ea" stroke="${K}" stroke-width="2.5"/><circle cx="194" cy="224" r="6" fill="#9fd0ec" stroke="${K}" stroke-width="2"/><path d="M140 214l-16 22h16M248 214l16 22h-16" fill="#e8503a" stroke="${K}" stroke-width="2"/></g>`,
  detective: () => `<rect x="10" y="40" width="80" height="176" fill="#fff" stroke="${K}" stroke-width="2"/><text x="50" y="62" text-anchor="middle" font-size="12" font-weight="700" fill="${K}" font-family="Anuphan,sans-serif">ใบเสร็จ</text>
    ${[0, 1, 2, 3, 4, 5, 6].map(i => `<path class="ln ln${i}" d="M20 ${82 + i * 18}h${34 + (i * 13) % 24}" stroke="#b9bfba" stroke-width="3"/><path d="M76 ${82 + i * 18}h6" stroke="#b9bfba" stroke-width="3"/>`).join('')}
    <g class="glass"><circle cx="52" cy="92" r="22" fill="rgba(159,208,236,.35)" stroke="${K}" stroke-width="4"/><path d="M68 108l26 26" stroke="#7a5230" stroke-width="8" stroke-linecap="round"/></g>`,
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
  astro: () => `<g class="helm"><circle cx="200" cy="92" r="54" fill="rgba(200,230,250,.28)" stroke="${K}" stroke-width="3"/><path d="M168 66q16 -16 36 -14" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/></g>`
};

function html(pose, o) {
  o = o || {};
  pose = SCENE[pose] ? pose : 'wave';
  const acc = o.acc === undefined ? season() : o.acc, fest = pose === 'astro' ? '' : acc;
  const catX = pose === 'friends' ? 140 : 100;
  const cat = catSVG({ inArm: IN_ARM[pose] ? IN_ARM[pose]() : '', hat: fest && HAT[fest] ? HAT[fest]() : '', held: fest && HELD[fest] ? HELD[fest]() : '' });
  const say = o.say || (fest && FEST_SAY[fest] && !o.small && Math.random() < 0.5 ? FEST_SAY[fest] : SAY[pose][0]);
  return `<div class="mkc p-${pose}${o.small ? ' sm' : ''}${o.xs ? ' xs' : ''}${fest ? ' f-' + fest : ''}"${o.calm ? ' data-calm="1" aria-hidden="true"' : ' role="status"'} data-pose="${pose}" data-fest="${fest || ''}" data-t0="${Date.now()}">
  <svg viewBox="0 0 320 244" aria-hidden="true" focusable="false"><defs><filter id="mkb" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter></defs>
  <g class="aura" filter="url(#mkb)"><ellipse cx="198" cy="128" rx="98" ry="110" fill="#f7c948"/><ellipse class="a2" cx="198" cy="110" rx="70" ry="110" fill="#fff1a8"/></g>
  ${SCENE[pose]()}
  <ellipse class="sh" cx="${catX + 98}" cy="226" rx="64" ry="7" fill="rgba(0,0,0,.12)"/>
  <g transform="translate(${catX} 24) scale(.766)"><g class="cat">${cat}</g></g>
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
  svg.setAttribute('viewBox', [x0 - pad, y0 - pad, x1 - x0 + pad * 2, y1 - y0 + pad * 2].map(v => Math.round(v)).join(' '));
}
const fitAll = () => document.querySelectorAll('.mkc:not([data-fit])').forEach(el => el.isConnected && el.offsetParent !== null && fit(el));
new MutationObserver(() => requestAnimationFrame(fitAll)).observe(document.documentElement, { childList: true, subtree: true });
/* ทุก 0.8 วิ: เปลี่ยนข้อความ + ขั้นพลัง */
setInterval(() => document.querySelectorAll('.mkc').forEach(el => {
  if (!el.isConnected) return;
  if (!el.dataset.fit) fit(el);
  const t = Date.now() - (Number(el.dataset.t0) || Date.now()), pose = el.dataset.pose;
  const st = el.dataset.calm ? 1 : t >= 6000 ? 3 : t >= 3000 ? 2 : 1;
  if (String(st) !== el.dataset.st) { el.dataset.st = st; el.classList.toggle('s2', st >= 2); el.classList.toggle('s3', st >= 3); }
  const i = (Number(el.dataset.i) || 0) + 1; el.dataset.i = i;
  if (i % 2) return;   // ข้อความเปลี่ยนทุก 1.6 วิ
  const base = SAY[pose].concat(el.dataset.fest && FEST_SAY[el.dataset.fest] ? [FEST_SAY[el.dataset.fest]] : []);
  const L = st >= 2 && pose !== 'astro' ? (st === 2 ? [POWER[0], base[(i / 2) % base.length]] : POWER.slice(1).concat(t > 12000 ? ['เน็ตช้ามากเลย ลองเช็กสัญญาณดูนะ…'] : [])) : base;
  const s = el.querySelector('.say'); if (s && !el.dataset.lock) s.innerHTML = '<span>' + L[(i / 2) % L.length] + '</span>';
}), 800);
/* 🎲 สุ่มของทุกรอบอนิเมชัน: ตกปลา (ดึงเบ็ด) · หมวกมายากล · หยอดกระปุก · เหรียญตก */
const LOOT_AT = { hook: ['fish', 16, 1800], pop: ['magic', 14, 1100], toss: ['piggy', 11, 0] };
document.addEventListener('animationiteration', e => {
  const t = e.target; if (!t.classList) return;
  const el = t.closest('.mkc'); if (!el) return;
  const k = Object.keys(LOOT_AT).find(c => t.classList.contains(c));
  if (k) {
    const [kind, r, at] = LOOT_AT[k], [id, say] = draw(kind), cv = el.querySelector((k === 'hook' ? '.prize' : '.' + k) + ' .cv');
    if (cv) cv.innerHTML = DRAW[id](r);
    if (say) setTimeout(() => { const s = el.querySelector('.say'); if (!s || !el.isConnected) return; el.dataset.lock = 1; s.innerHTML = '<span>' + say + '</span>'; setTimeout(() => delete el.dataset.lock, 1500); }, at);
    return;
  }
  if (t.parentNode && t.parentNode.classList && t.parentNode.classList.contains('fall')) {
    const cv = t.querySelector('.cv'); if (cv) cv.innerHTML = DRAW[draw('wave')[0]](Number(t.dataset.r) || 12);
  }
}, true);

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
@media (min-width:768px) and (min-height:640px){.mkc:not(.sm):not(.xs) svg{width:380px;max-height:min(50vh,400px)}}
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
.mkc .paw{transform-origin:50% 100%;animation:mkcBeckon 1.2s ease-in-out infinite}
@keyframes mkcBeckon{0%,100%{transform:none}40%,52%{transform:scaleY(.64) skewX(-4deg)}}
.mkc .head{transform-origin:50% 100%;animation:mkcHead 2.4s ease-in-out infinite}
@keyframes mkcHead{50%{transform:rotate(2deg) translateY(1px)}}
.mkc .eyeC{transform-origin:50% 50%;animation:mkcBlink 4.2s infinite}
.mkc .eyeO,.mkc .eyeS{display:none}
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
.p-detective .glass{animation:mkcScan 3.5s ease-in-out infinite}
@keyframes mkcScan{0%{transform:translate(0,0)}25%{transform:translate(14px,36px)}50%{transform:translate(-4px,72px)}75%{transform:translate(16px,104px)}100%{transform:translate(0,0)}}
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
.p-astro .cat,.p-astro .helm{animation:mkcFloat 4s ease-in-out infinite}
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
.mkc-rain{position:fixed;inset:0;z-index:120;pointer-events:none;overflow:hidden}
.mkc-rain i{position:absolute;top:-40px;width:30px;height:30px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#f7d27a,#e0a63a 60%,#b9821f);border:2px solid #1c1f1c;display:grid;place-items:center;font:700 16px Anuphan,sans-serif;font-style:normal;color:#1c1f1c;animation:mkcRain 2s cubic-bezier(.4,0,.8,.6) forwards}
@keyframes mkcRain{to{transform:translateY(110vh) rotate(var(--r))}}
@media (prefers-color-scheme: dark){.mkc .sh{fill:rgba(255,255,255,.08)}}
@media (prefers-reduced-motion: reduce){.mkc *,.mkc-rain i{animation:none!important;transition:none!important}.mkc .orb,.mkc .bolt,.mkc .aura{display:none}.mkc .prize,.mkc .pop{opacity:1}}
`;
const st = document.createElement('style'); st.id = 'mkcCss'; st.textContent = CSS;
(document.head || document.documentElement).appendChild(st);

window.MKCat = { html: (p, o) => html(pick(p, o), o), raw: html, pick, ding, rain, overlay, season, soundOn, catSVG };
})();
