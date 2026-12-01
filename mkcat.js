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

/* 🐱 ตัวแมว (พิกัด 256×256 หน้าตาเดียวกับ jod.png) · o.inArm = ของที่ถือในมือกวัก · o.hat = ของบนหัว · o.held = ของข้างตัว · o.noCoin */
function catSVG(o) {
  o = o || {};
  return `<g class="kit">
    <g class="tail"><path d="M196 236 C236 236 250 200 232 176 C226 168 216 170 218 180" fill="none" stroke="${K}" stroke-width="22" stroke-linecap="round"/>
      <path class="fur-s" d="M196 236 C236 236 250 200 232 176 C226 168 216 170 218 180" fill="none" stroke="${W}" stroke-width="13" stroke-linecap="round"/>
      <path d="M226 172 C222 168 216 172 218 180" fill="none" stroke="#f0a64b" stroke-width="13" stroke-linecap="round"/></g>
    <g class="body">
      <path class="fur" d="M62 250 C58 196 78 150 128 148 C182 148 202 196 200 250Z" fill="${W}" stroke="${K}" stroke-width="7" stroke-linejoin="round"/>
      <path d="M78 246 C76 206 86 178 104 166" fill="none" stroke="${SH}" stroke-width="8" stroke-linecap="round"/>
      <path d="M116 204h20 M116 216h20 M118 228h16" stroke="${K}" stroke-width="4.5" stroke-linecap="round" opacity=".75"/>
      <path d="M128 176v16" stroke="${K}" stroke-width="4" stroke-linecap="round" opacity=".55"/>
    </g>
    ${o.noCoin ? '' : `<g class="armR">
      <g class="coin"><circle cx="186" cy="190" r="27" fill="#e9b544" stroke="${K}" stroke-width="7"/><circle cx="186" cy="190" r="17" fill="none" stroke="#c48a22" stroke-width="3"/>
        <text x="186" y="201" text-anchor="middle" font-size="30" font-weight="800" fill="${K}" font-family="Anuphan,sans-serif">฿</text>
        <path class="shine" d="M176 170 l7 -3 l-14 40 l-7 3Z" fill="#fff6cf" opacity=".9"/></g>
      <path class="fur" d="M150 214 q-6 -16 8 -24 q16 -6 24 8 q6 16 -10 22 q-14 4 -22 -6Z" fill="${W}" stroke="${K}" stroke-width="6.5" stroke-linejoin="round"/>
      <path d="M162 196 l6 8 M170 192 l6 8" stroke="${K}" stroke-width="4" stroke-linecap="round"/>
    </g>`}
    <g class="tuft"><path class="fur" d="M96 54 L100 18 L114 40 L124 2 L134 38 L150 12 L154 52Z" fill="${W}" stroke="${K}" stroke-width="6.5" stroke-linejoin="round"/></g>
    <g class="head">
      <g class="earL"><path class="fur" d="M74 74 L80 16 L120 50Z" fill="${W}" stroke="${K}" stroke-width="7" stroke-linejoin="round"/><path d="M84 58 L86 30 L106 50Z" fill="#f6b8c6"/></g>
      <g class="earR"><path class="fur" d="M136 50 L176 16 L182 74Z" fill="${W}" stroke="${K}" stroke-width="7" stroke-linejoin="round"/><path d="M150 50 L170 30 L172 58Z" fill="#f6b8c6"/></g>
      <ellipse class="fur" cx="128" cy="96" rx="64" ry="54" fill="${W}"/>
      <path d="M150 48 q24 2 32 24 q-14 8 -28 0 q-10 -10 -4 -24Z" fill="#f0a64b"/>
      <ellipse cx="128" cy="96" rx="64" ry="54" fill="none" stroke="${K}" stroke-width="7"/>
      <path d="M74 112 q8 26 40 34" fill="none" stroke="${SH}" stroke-width="7" stroke-linecap="round"/>
      <g class="eyes"><g class="eyeO"><ellipse cx="104" cy="94" rx="7.5" ry="9.5" fill="${K}"/><circle cx="106.5" cy="90" r="3" fill="#fff"/>
        <ellipse cx="152" cy="94" rx="7.5" ry="9.5" fill="${K}"/><circle cx="154.5" cy="90" r="3" fill="#fff"/></g>
        <g class="eyeC"><path d="M96 96 q8 -9 16 0 M144 96 q8 -9 16 0" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/></g></g>
      <ellipse class="blush" cx="90" cy="112" rx="10" ry="6" fill="#f6a7a7" opacity=".75"/><ellipse class="blush" cx="166" cy="112" rx="10" ry="6" fill="#f6a7a7" opacity=".75"/>
      <path d="M123 106 h10 l-5 6Z" fill="#e57c8b" stroke="${K}" stroke-width="2" stroke-linejoin="round"/>
      <path class="mouth" d="M118 114 q5 7 10 0 q5 7 10 0" fill="none" stroke="${K}" stroke-width="4" stroke-linecap="round"/>
      <ellipse class="yawn" cx="128" cy="120" rx="6" ry="8" fill="#b23a48" stroke="${K}" stroke-width="3"/>
      <g class="whisk"><path d="M84 104 L56 98 M84 112 L56 114 M172 104 L200 98 M172 112 L200 114" stroke="${K}" stroke-width="3" stroke-linecap="round"/></g>
      ${o.hat || ''}
    </g>
    <g class="collar"><path d="M82 146 Q128 166 174 146" fill="none" stroke="#d9363e" stroke-width="12" stroke-linecap="round"/>
      <g class="bell"><circle cx="128" cy="164" r="10" fill="#e9b544" stroke="${K}" stroke-width="4"/><path d="M120 164 h16" stroke="${K}" stroke-width="2.5"/></g></g>
    ${o.held || ''}
    <g class="arm">
      <path d="M86 188 Q60 150 64 92" fill="none" stroke="${K}" stroke-width="40" stroke-linecap="round"/>
      <path class="fur-s" d="M86 188 Q60 150 64 92" fill="none" stroke="${W}" stroke-width="31" stroke-linecap="round"/>
      <path d="M74 168 q-6 -18 -4 -34" fill="none" stroke="${SH}" stroke-width="6" stroke-linecap="round"/>
      ${o.inArm || ''}
      <g class="paw">
        <path class="fur" d="M44 74 q-2 -32 22 -34 q24 2 22 34 q-1 18 -22 18 q-21 0 -22 -18Z" fill="${W}" stroke="${K}" stroke-width="7" stroke-linejoin="round"/>
        <path d="M56 50 v12 M66 47 v14 M76 50 v12" stroke="${K}" stroke-width="4.5" stroke-linecap="round"/>
        <ellipse cx="66" cy="78" rx="8" ry="5" fill="#f6b8c6"/>
      </g>
    </g>
  </g>`;
}
/* ของในมือกวักตามท่า (พิกัดของตัวแมว) */
const IN_ARM = {
  fish: () => `<path d="M60 66 L-96 -22" stroke="#7a5230" stroke-width="7" stroke-linecap="round"/><circle cx="40" cy="55" r="7" fill="#ccc" stroke="${K}" stroke-width="3"/>
    <g class="hook"><path class="line" d="M-96 -22 V236" stroke="${K}" stroke-width="2.2"/><g class="bob"><circle cx="-96" cy="236" r="9" fill="#e8503a" stroke="${K}" stroke-width="3"/><path d="M-105 236h18" stroke="#fff" stroke-width="3"/>
    ${coin(-96, 264, 16, 'prize')}<g class="boot" transform="translate(-114 250)"><path d="M0 0h18v18h16v13H0Z" fill="#7a5230" stroke="${K}" stroke-width="3"/></g></g></g>`,
  magic: () => `<g class="wand"><path d="M60 70 L-24 128" stroke="${K}" stroke-width="8" stroke-linecap="round"/><path d="M-12 120 L-24 128" stroke="#fff" stroke-width="6" stroke-linecap="round"/></g>`
};
/* ของบนหัว (หมุนตามหัว) */
const party = (c1, c2) => `<g class="hat"><path d="M104 50 L126 -14 L150 46Z" fill="${c1}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/><path d="M112 30 L142 26 M118 12 L136 10" stroke="${c2}" stroke-width="6"/><circle cx="126" cy="-16" r="9" fill="${c2}" stroke="${K}" stroke-width="4"/></g>`;
const HAT = {
  santa: () => `<g class="hat"><path d="M84 62 Q112 -4 170 44 Q196 52 204 80" fill="#d9363e" stroke="${K}" stroke-width="6" stroke-linejoin="round"/><path d="M86 62 Q120 22 168 46 L176 58 Q128 38 88 66Z" fill="#d9363e"/>
    <circle cx="206" cy="84" r="11" fill="#fff" stroke="${K}" stroke-width="5"/><path d="M82 64 Q128 36 180 58" fill="none" stroke="${K}" stroke-width="22" stroke-linecap="round"/><path d="M82 64 Q128 36 180 58" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round"/></g>`,
  newyear: () => party('#7c5cff', '#f7c948'), bday: () => party('#ff6f91', '#7fd1ff'),
  halloween: () => `<g class="hat"><ellipse cx="128" cy="48" rx="72" ry="12" fill="#3a2d4f" stroke="${K}" stroke-width="5"/><path d="M92 46 Q108 -24 150 -32 Q132 -6 166 46Z" fill="#3a2d4f" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><path d="M96 38 Q128 30 162 38" stroke="#f08a24" stroke-width="7" fill="none"/></g>`,
  father: () => `<g class="hat flower" transform="translate(178 40)">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-12" rx="8" ry="13" fill="#f7d23e" stroke="${K}" stroke-width="3" transform="rotate(${a})"/>`).join('')}<circle r="7" fill="#c47a1e" stroke="${K}" stroke-width="3"/></g>`,
  valentine: () => `<g class="hat"><path d="M168 44 c0 -10 14 -12 16 -2 c2 -10 16 -8 16 2 c0 10 -16 18 -16 24 c0 -6 -16 -14 -16 -24Z" fill="#ff5c8a" stroke="${K}" stroke-width="4"/></g>`
};
/* ของข้างตัว (มือขวา/พื้น) */
const heart = (x, y, s) => `<path d="M${x} ${y} c0 -${12 * s} ${18 * s} -${14 * s} ${20 * s} -${2 * s} c2 -${12 * s} ${20 * s} -${10 * s} ${20 * s} ${2 * s} c0 ${14 * s} -${20 * s} ${22 * s} -${20 * s} ${30 * s} c0 -${8 * s} -${20 * s} -${16 * s} -${20 * s} -${30 * s}Z" fill="#ff5c8a" stroke="${K}" stroke-width="5"/>`;
const HELD = {
  angpao: () => `<g class="held swing"><rect x="214" y="132" width="36" height="50" rx="4" fill="#d9363e" stroke="${K}" stroke-width="5"/><path d="M214 146l18 12 18 -12" fill="none" stroke="#9e1f27" stroke-width="3"/><circle cx="232" cy="164" r="8" fill="#e9b544" stroke="${K}" stroke-width="3"/></g>`,
  water: () => `<g class="held"><path d="M210 166h40v-10h12v22h-30l-6 16h-12Z" fill="#5aa9e6" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><g class="jet">${[0, 1, 2, 3].map(i => `<circle class="jd jd${i}" cx="268" cy="162" r="5" fill="#9fd0ec" stroke="${K}" stroke-width="1.5"/>`).join('')}</g></g>`,
  valentine: () => `<g class="held beat">${heart(218, 150, 1.1)}</g>`,
  mother: () => `<g class="held">${Array.from({ length: 11 }, (_, i) => { const t = i / 10, x = (1 - t) * (1 - t) * 82 + 2 * (1 - t) * t * 128 + t * t * 174, y = (1 - t) * (1 - t) * 146 + 2 * (1 - t) * t * 168 + t * t * 146; return `<circle cx="${x.toFixed(1)}" cy="${(y + 6).toFixed(1)}" r="6" fill="#fff" stroke="${K}" stroke-width="2.5"/>`; }).join('')}<path d="M128 180 v26" stroke="#3f9b5a" stroke-width="5"/><circle cx="128" cy="210" r="7" fill="#fff" stroke="${K}" stroke-width="2.5"/></g>`,
  kinje: () => `<g class="held swing"><path d="M220 240 V110" stroke="#7a5230" stroke-width="6" stroke-linecap="round"/><path d="M220 112 h40 l-8 18 8 18 h-40Z" fill="#f7d23e" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><text x="238" y="140" text-anchor="middle" font-size="22" font-weight="800" fill="#d9363e" font-family="Anuphan,sans-serif">เจ</text></g>`,
  halloween: () => `<g class="held"><ellipse cx="236" cy="226" rx="26" ry="22" fill="#f08a24" stroke="${K}" stroke-width="5"/><path d="M236 206 v-10" stroke="#3f7a3a" stroke-width="6" stroke-linecap="round"/><path d="M226 220 l5 -6 5 6Z M240 220 l5 -6 5 6Z M224 232 q12 8 24 0" fill="${K}" stroke="${K}" stroke-width="2"/><path class="glow" d="M226 220 l5 -6 5 6Z M240 220 l5 -6 5 6Z" fill="#ffd34a"/></g>`,
  loy: () => `<g class="held float"><path d="M206 236 q32 14 64 0 l-6 -12 h-52Z" fill="#4f9a5a" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>${[-18, -6, 6, 18].map(dx => `<path d="M${238 + dx} 226 q-8 -16 0 -26 q8 10 0 26Z" fill="#f6b8c6" stroke="${K}" stroke-width="3"/>`).join('')}<path d="M238 204 v-18" stroke="#fff4d6" stroke-width="5"/><path class="flame" d="M238 186 q-6 -8 0 -16 q6 8 0 16Z" fill="#ffb02e" stroke="${K}" stroke-width="2"/></g>`,
  bday: () => `<g class="held"><rect x="210" y="206" width="52" height="34" rx="6" fill="#ffd9e4" stroke="${K}" stroke-width="5"/><path d="M210 218 q13 8 26 0 q13 8 26 0" fill="none" stroke="#ff6f91" stroke-width="5"/><path d="M236 206 v-14" stroke="#7fd1ff" stroke-width="5"/><path class="flame" d="M236 192 q-6 -8 0 -16 q6 8 0 16Z" fill="#ffb02e" stroke="${K}" stroke-width="2"/></g>`,
  newyear: () => `<g class="held"><path d="M218 236 L236 150" stroke="#7a5230" stroke-width="5" stroke-linecap="round"/><g class="spark">${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M0 0 L0 -18" stroke="#f7c948" stroke-width="4" stroke-linecap="round" transform="translate(236 148) rotate(${a})"/>`).join('')}</g></g>`,
  payday: () => `<g class="held swing"><path d="M222 186 q-6 -10 6 -14 h16 q12 4 6 14Z" fill="#c9a26a" stroke="${K}" stroke-width="5"/><path d="M212 240 q-10 -50 24 -54 q34 4 24 54Z" fill="#d9b27a" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><text x="236" y="228" text-anchor="middle" font-size="28" font-weight="800" fill="${K}" font-family="Anuphan,sans-serif">฿</text></g>`
};
HELD.santa = HELD.father = () => '';

const SCENE = {
  wave: () => `<g class="fall">${coin(150, -6, 13, 'c1')}${coin(232, -10, 11, 'c2')}${coin(290, -4, 10, 'c3')}</g>`,
  fish: () => `<path class="water" d="M0 206 q18 -8 36 0 t36 0 t36 0 t36 0 V240 H0Z" fill="#9fd0ec" stroke="${K}" stroke-width="2"/>`,
  piggy: () => `<g class="pig"><ellipse cx="58" cy="182" rx="50" ry="38" fill="#f6b8c6" stroke="${K}" stroke-width="2.5"/><ellipse cx="14" cy="182" rx="10" ry="13" fill="#f39aae" stroke="${K}" stroke-width="2"/>
    <circle cx="11" cy="178" r="2" fill="${K}"/><circle cx="11" cy="187" r="2" fill="${K}"/><circle cx="34" cy="166" r="3.5" fill="${K}"/><path d="M70 140l10 -14 6 18" fill="#f39aae" stroke="${K}" stroke-width="2"/>
    <rect x="48" y="146" width="24" height="5" rx="2.5" fill="${K}"/><path d="M28 216v10M86 216v10" stroke="${K}" stroke-width="6" stroke-linecap="round"/><path d="M108 178q10 -6 6 6" fill="none" stroke="${K}" stroke-width="2"/></g>
    <g class="toss">${coin(120, 70, 11)}</g>`,
  calc: () => `<g class="rcpt"><rect x="22" y="40" width="64" height="120" fill="#fff" stroke="${K}" stroke-width="2"/><path d="M30 60h40M30 76h48M30 92h30M30 108h44M30 124h36M30 140h46" stroke="#b9bfba" stroke-width="3"/></g>
    <g class="calc"><rect x="10" y="140" width="88" height="88" rx="10" fill="#4b5b67" stroke="${K}" stroke-width="2.5"/><rect x="20" y="150" width="68" height="20" rx="3" fill="#cfe7c8"/><text class="num" x="84" y="166" text-anchor="end" font-size="14" font-family="monospace" fill="${K}">1,250</text>
    ${[0, 1, 2].map(r => [0, 1, 2, 3].map(c => `<rect class="k k${(r * 4 + c) % 5}" x="${20 + c * 17}" y="${178 + r * 15}" width="13" height="11" rx="2" fill="#e8ece9"/>`).join('')).join('')}</g>`,
  rocket: () => `<g class="trail">${coin(150, 236, 7, 't1')}${coin(176, 236, 6, 't2')}${coin(204, 236, 7, 't3')}</g>
    <g class="rk"><g class="flame"><path d="M168 232q12 30 24 0q-12 10 -24 0Z" fill="#f7a23a" stroke="${K}" stroke-width="1.5"/><path d="M176 232q4 14 8 0Z" fill="#fde07a"/></g>
    <path d="M140 214h108l-12 22h-84Z" fill="#dfe6ea" stroke="${K}" stroke-width="2.5"/><circle cx="194" cy="224" r="6" fill="#9fd0ec" stroke="${K}" stroke-width="2"/><path d="M140 214l-16 22h16M248 214l16 22h-16" fill="#e8503a" stroke="${K}" stroke-width="2"/></g>`,
  detective: () => `<rect x="10" y="40" width="80" height="176" fill="#fff" stroke="${K}" stroke-width="2"/><text x="50" y="62" text-anchor="middle" font-size="12" font-weight="700" fill="${K}" font-family="Anuphan,sans-serif">ใบเสร็จ</text>
    ${[0, 1, 2, 3, 4, 5, 6].map(i => `<path class="ln ln${i}" d="M20 ${82 + i * 18}h${34 + (i * 13) % 24}" stroke="#b9bfba" stroke-width="3"/><path d="M76 ${82 + i * 18}h6" stroke="#b9bfba" stroke-width="3"/>`).join('')}
    <g class="glass"><circle cx="52" cy="92" r="22" fill="rgba(159,208,236,.35)" stroke="${K}" stroke-width="4"/><path d="M68 108l26 26" stroke="#7a5230" stroke-width="8" stroke-linecap="round"/></g>`,
  magic: () => `<g class="pop"><g transform="translate(58 150)"><circle r="10" fill="none" stroke="#e9b544" stroke-width="5"/><path d="M8 4h28v6M28 4v10M20 4v8" stroke="#e9b544" stroke-width="5" stroke-linecap="round"/></g></g>
    <path d="M22 168h76l-8 52H30Z" fill="#2d3236" stroke="${K}" stroke-width="2.5"/><ellipse cx="60" cy="168" rx="46" ry="9" fill="#3d4449" stroke="${K}" stroke-width="2.5"/><rect x="28" y="194" width="64" height="8" fill="#b23a48"/>
    <g class="spark">${[[30, 120], [96, 110], [62, 96], [20, 150]].map(([x, y], i) => `<path class="sp sp${i}" d="M${x} ${y - 7}v14M${x - 7} ${y}h14" stroke="#e9b544" stroke-width="2.5" stroke-linecap="round"/>`).join('')}</g>`,
  friends: () => `<g transform="translate(118 98) scale(-.47 .47)"><g class="buddy">${catSVG({ noCoin: true })}</g></g>
    <g class="box"><rect x="-14" y="-12" width="28" height="24" fill="#d9a066" stroke="${K}" stroke-width="2"/><path d="M-14 -4h28M0 -12v24" stroke="#a8743d" stroke-width="2"/></g>`,
  sleep: () => `<path d="M0 226q160 -14 320 0" stroke="#d7ddd8" stroke-width="3" fill="none"/>
    <g class="zz"><text class="z z1" x="262" y="74" font-size="22" font-weight="700" fill="${K}" font-family="Anuphan,sans-serif">Z</text><text class="z z2" x="280" y="52" font-size="17" font-weight="700" fill="${K}" font-family="Anuphan,sans-serif">z</text><text class="z z3" x="294" y="34" font-size="13" font-weight="700" fill="${K}" font-family="Anuphan,sans-serif">z</text></g>`,
  astro: () => `<g class="stars">${[[20, 30], [70, 80], [40, 170], [300, 40], [290, 190], [110, 20], [16, 220]].map(([x, y], i) => `<path class="st st${i % 3}" d="M${x} ${y - 6}l2 4 4 2 -4 2 -2 4 -2 -4 -4 -2 4 -2Z" fill="#e9b544"/>`).join('')}</g>`
};
const OVER = {   // วาดทับแมว (พิกัดฉาก)
  astro: () => `<g class="helm"><circle cx="198" cy="98" r="66" fill="rgba(200,230,250,.28)" stroke="${K}" stroke-width="3"/><path d="M160 62q18 -18 40 -14" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/></g>`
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

/* ทุก 0.8 วิ: เปลี่ยนข้อความ + ขั้นพลัง */
setInterval(() => document.querySelectorAll('.mkc').forEach(el => {
  if (!el.isConnected) return;
  const t = Date.now() - (Number(el.dataset.t0) || Date.now()), pose = el.dataset.pose;
  const st = el.dataset.calm ? 1 : t >= 6000 ? 3 : t >= 3000 ? 2 : 1;
  if (String(st) !== el.dataset.st) { el.dataset.st = st; el.classList.toggle('s2', st >= 2); el.classList.toggle('s3', st >= 3); }
  const i = (Number(el.dataset.i) || 0) + 1; el.dataset.i = i;
  if (i % 2) return;   // ข้อความเปลี่ยนทุก 1.6 วิ
  const base = SAY[pose].concat(el.dataset.fest && FEST_SAY[el.dataset.fest] ? [FEST_SAY[el.dataset.fest]] : []);
  const L = st >= 2 && pose !== 'astro' ? (st === 2 ? [POWER[0], base[(i / 2) % base.length]] : POWER.slice(1).concat(t > 12000 ? ['เน็ตช้ามากเลย ลองเช็กสัญญาณดูนะ…'] : [])) : base;
  const s = el.querySelector('.say'); if (s && !el.dataset.lock) s.innerHTML = '<span>' + L[(i / 2) % L.length] + '</span>';
}), 800);
/* ตกปลา: ทุกครั้งที่ดึงเบ็ด 1 ใน 4 ได้รองเท้า */
document.addEventListener('animationiteration', e => {
  if (!e.target.classList || !e.target.classList.contains('hook')) return;
  const el = e.target.closest('.mkc'); if (!el) return;
  const boot = Math.random() < 0.25; el.classList.toggle('gotboot', boot);
  if (boot) { el.dataset.lock = 1; const s = el.querySelector('.say'); if (s) s.innerHTML = '<span>อุ๊ย ได้รองเท้าบู๊ต 😅 ลองใหม่…</span>'; setTimeout(() => delete el.dataset.lock, 1500); }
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
.mkc svg{width:min(300px,78vw);height:auto;overflow:visible;display:block}
.mkc.sm svg{width:min(210px,58vw)}
.mkc.xs svg{width:min(150px,40vw)}.mkc.xs{gap:4px}.mkc.xs .say{font-size:calc(13px * var(--fs,1))}
.mkc .say{font:500 calc(16px * var(--fs,1)) Anuphan,sans-serif;color:var(--muted,var(--mute,#6b726c));min-height:22px;text-align:center;padding:0 16px}
.mkc .say span{display:inline-block;animation:mkcSay .4s ease-out}
@keyframes mkcSay{from{opacity:0;transform:translateY(6px)}}
.mkc svg *{transform-box:fill-box}
/* ตัวแมว: ทุกชิ้นขยับเอง */
.mkc .cat{transform-origin:50% 100%;animation:mkcBreathe 2.4s ease-in-out infinite}
@keyframes mkcBreathe{50%{transform:scale(1.012,.988)}}
.mkc .arm{transform-origin:72% 94%;animation:mkcArm 1.2s ease-in-out infinite}
@keyframes mkcArm{0%,100%{transform:rotate(0)}50%{transform:rotate(-7deg)}}
.mkc .paw{transform-origin:50% 100%;animation:mkcBeckon 1.2s ease-in-out infinite}
@keyframes mkcBeckon{0%,100%{transform:rotate(0) scaleY(1)}45%{transform:rotate(-38deg) scaleY(.9)}}
.mkc .head{transform-origin:50% 100%;animation:mkcHead 2.4s ease-in-out infinite}
@keyframes mkcHead{50%{transform:rotate(2deg) translateY(1px)}}
.mkc .eyeO{transform-origin:50% 50%;animation:mkcBlink 4.2s infinite}
@keyframes mkcBlink{0%,90%,100%{transform:scaleY(1)}93%,95%{transform:scaleY(.08)}}
.mkc .eyeC,.mkc .yawn{display:none}
.mkc .earL{transform-origin:70% 100%;animation:mkcEarL 5s ease-in-out infinite}
.mkc .earR{transform-origin:30% 100%;animation:mkcEarR 3.6s ease-in-out infinite}
@keyframes mkcEarL{0%,80%,100%{transform:rotate(0)}84%{transform:rotate(-14deg)}88%{transform:rotate(4deg)}92%{transform:rotate(-8deg)}}
@keyframes mkcEarR{0%,70%,100%{transform:rotate(0)}74%{transform:rotate(14deg)}78%{transform:rotate(-4deg)}82%{transform:rotate(8deg)}}
.mkc .tail{transform-origin:0% 86%;animation:mkcTail 1.6s ease-in-out infinite alternate}
@keyframes mkcTail{from{transform:rotate(-8deg)}to{transform:rotate(14deg)}}
.mkc .bell{transform-origin:50% 0%;animation:mkcBell 1.2s ease-in-out infinite}
@keyframes mkcBell{0%,100%{transform:rotate(-14deg)}50%{transform:rotate(14deg)}}
.mkc .whisk{transform-origin:50% 50%;animation:mkcWhisk 3s ease-in-out infinite}
@keyframes mkcWhisk{0%,85%,100%{transform:scaleY(1)}90%{transform:scaleY(1.25)}}
.mkc .shine{animation:mkcShine 2.6s ease-in-out infinite}
@keyframes mkcShine{0%,60%{opacity:0;transform:translateX(-10px)}70%{opacity:.9}90%,100%{opacity:0;transform:translateX(24px)}}
.mkc .armR{transform-origin:30% 80%;animation:mkcHold 2.4s ease-in-out infinite}
@keyframes mkcHold{50%{transform:translateY(-2px) rotate(-3deg)}}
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
.mkc.s3 .eyeO ellipse{fill:#1b5fd1}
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
.p-fish .prize,.p-fish .boot{opacity:0;animation:mkcPrize 3s ease-in-out infinite}
.p-fish .boot{animation-name:none}
.p-fish.gotboot .prize{animation-name:none}.p-fish.gotboot .boot{animation-name:mkcPrize}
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
.p-detective .eyeO{animation:mkcSquint 3.5s infinite}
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
.p-friends .box{animation:mkcBox 2.4s ease-in-out infinite}
@keyframes mkcBox{0%,10%{transform:translate(206px,150px)}45%,60%{transform:translate(90px,150px)}50%{transform:translate(148px,80px)}100%{transform:translate(206px,150px)}}
.p-friends .buddy .arm,.p-friends .buddy .paw{animation-delay:-.6s}
/* ง่วง: หลับตา หาว หัวสัปหงก */
.p-sleep .eyeO{display:none}.p-sleep .eyeC{display:inline}
.p-sleep .head{animation:mkcNod 4s ease-in-out infinite}
@keyframes mkcNod{0%,100%{transform:rotate(0)}45%,60%{transform:rotate(9deg) translateY(4px)}}
.p-sleep .arm,.p-sleep .paw{animation-duration:2.6s}
.p-sleep .yawn{display:inline;transform-origin:50% 0;animation:mkcYawn 4s ease-in-out infinite}
@keyframes mkcYawn{0%,70%,100%{transform:scale(0)}80%,90%{transform:scale(1)}}
.p-sleep .z{opacity:0;animation:mkcZ 3s ease-out infinite}
.p-sleep .z2{animation-delay:1s}.p-sleep .z3{animation-delay:2s}
@keyframes mkcZ{0%{opacity:0;transform:translate(0,10px)}30%{opacity:1}100%{opacity:0;transform:translate(14px,-20px)}}
.p-sleep.s2 .eyeO,.p-sleep.s3 .eyeO{display:inline}.p-sleep.s2 .eyeC,.p-sleep.s3 .eyeC,.p-sleep.s2 .zz,.p-sleep.s3 .zz{display:none}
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
.mkc.f-valentine .blush{fill:#ff7aa2;opacity:1}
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
