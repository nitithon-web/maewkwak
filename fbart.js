/* ฉากแจ้งปัญหา/เสนอแนะ ลายเส้นเดียวกับแมวกวัก (เส้น #1c1f1c หนา 5 · สีเรียบ) — ใช้ทั้งภาพหัวการ์ด LINE และหน้าเว็บ/แอป */
(() => {
const K = '#1c1f1c';
/** 🐞 เต่าทอง: x,y = กลางตัว, s = ขนาด, rot = หมุน, mood: '' | 'wink' | 'shock' */
const bug = (x, y, s, rot, mood, fly) => `<g transform="translate(${x} ${y}) rotate(${rot || 0}) scale(${s || 1})">
  ${fly ? `<g class="fa-wing"><ellipse cx="-30" cy="-26" rx="26" ry="14" fill="#e9f4ff" stroke="${K}" stroke-width="4" transform="rotate(-30 -30 -26)" opacity=".95"/><ellipse cx="30" cy="-26" rx="26" ry="14" fill="#e9f4ff" stroke="${K}" stroke-width="4" transform="rotate(30 30 -26)" opacity=".95"/></g>` : ''}
  <path d="M-30 10 l-16 8 M-32 -4 l-18 -2 M-28 -18 l-14 -10 M30 10 l16 8 M32 -4 l18 -2 M28 -18 l14 -10" stroke="${K}" stroke-width="5" stroke-linecap="round"/>
  <path d="M-10 -44 q-8 -16 -18 -18 M10 -44 q8 -16 18 -18" fill="none" stroke="${K}" stroke-width="4.5" stroke-linecap="round"/>
  <circle cx="-29" cy="-62" r="5" fill="${K}"/><circle cx="29" cy="-62" r="5" fill="${K}"/>
  <ellipse cx="0" cy="-30" rx="22" ry="17" fill="${K}"/>
  <ellipse cx="0" cy="4" rx="36" ry="34" fill="#e2453b" stroke="${K}" stroke-width="5"/>
  <path d="M0 -28 V37" stroke="${K}" stroke-width="5"/>
  <circle cx="-17" cy="-8" r="7" fill="${K}"/><circle cx="17" cy="-8" r="7" fill="${K}"/><circle cx="-20" cy="16" r="6" fill="${K}"/><circle cx="20" cy="16" r="6" fill="${K}"/><circle cx="-8" cy="28" r="4.5" fill="${K}"/><circle cx="8" cy="28" r="4.5" fill="${K}"/>
  <path d="M-22 -10 q6 -14 18 -16" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/>
  ${mood === 'shock' ? `<circle cx="-8" cy="-33" r="6" fill="#fff"/><circle cx="8" cy="-33" r="6" fill="#fff"/><circle cx="-7" cy="-32" r="2.6" fill="${K}"/><circle cx="9" cy="-32" r="2.6" fill="${K}"/>`
    : mood === 'wink' ? `<circle cx="-8" cy="-33" r="5.5" fill="#fff"/><circle cx="-7" cy="-32" r="2.6" fill="${K}"/><path d="M4 -33 q4 -4 8 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M-5 -24 q5 4 10 0" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/>`
    : `<path d="M-12 -34 q4 -4 8 0 M4 -34 q4 -4 8 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M-5 -24 q5 4 10 0" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/>`}
</g>`;
/** 💡 หลอดไฟ: on = สว่าง */
const bulb = (x, y, s, on, rot, nohalo) => `<g transform="translate(${x} ${y}) rotate(${rot || 0}) scale(${s || 1})">
  ${on ? `${nohalo ? '' : '<circle cx="0" cy="-8" r="62" fill="#ffe27a" opacity=".45"/>'}<path d="M0 -92 v-16 M-58 -64 l-11 -11 M58 -64 l11 -11 M-78 -8 h-16 M78 -8 h16 M-54 40 l-11 10 M54 40 l11 10" stroke="#f2a21b" stroke-width="6" stroke-linecap="round"/>` : ''}
  <path d="M-34 -14 a34 34 0 1 1 68 0 c0 18 -14 26 -16 42 h-36 c-2 -16 -16 -24 -16 -42z" fill="${on ? '#ffd84d' : '#fff7d6'}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>
  <path d="M-10 26 q0 -24 -8 -32 q10 6 18 0 q8 6 18 0 q-8 8 -8 32" fill="none" stroke="${on ? '#c26a00' : '#b8ab83'}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M-20 -26 q4 -14 18 -18" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>
  <rect x="-19" y="28" width="38" height="12" rx="3" fill="#cfd5db" stroke="${K}" stroke-width="5"/><rect x="-16" y="40" width="32" height="11" rx="3" fill="#aeb6bf" stroke="${K}" stroke-width="5"/><path d="M-8 51 h16 l-4 8 h-8z" fill="${K}"/>
</g>`;
/** 🏅 เหรียญเหมียวเบล: ห้อยริบบิ้น ลายอุ้งเท้าตรงกลาง */
const medal = (x, y, s, cover) => `<g transform="translate(${x} ${y}) scale(${s || 1})">
  <path d="M-34 -120 L-6 -30 L14 -30 L-12 -120z" fill="#d6453d" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>
  <path d="M34 -120 L6 -30 L-14 -30 L12 -120z" fill="#3d6fd6" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>
  <circle cx="0" cy="20" r="56" fill="#f2c14e" stroke="${K}" stroke-width="5"/><circle cx="0" cy="20" r="42" fill="none" stroke="#c9922a" stroke-width="4"/>
  ${cover ? `<path d="M-70 -40 q70 -30 140 0 l10 120 q-80 30 -160 0z" fill="#8e5bd1" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><path d="M-50 60 q50 16 100 0" stroke="#6e3fb3" stroke-width="5" fill="none"/><text x="0" y="40" text-anchor="middle" font-family="A" font-weight="700" font-size="54" fill="#fff">?</text>`
  : `<ellipse cx="0" cy="30" rx="15" ry="12" fill="#c9922a"/><circle cx="-17" cy="8" r="7" fill="#c9922a"/><circle cx="-5" cy="0" r="7" fill="#c9922a"/><circle cx="7" cy="0" r="7" fill="#c9922a"/><circle cx="19" cy="8" r="7" fill="#c9922a"/>
     <path d="M-30 -6 q10 -20 30 -22" stroke="#fff6cf" stroke-width="5" fill="none" stroke-linecap="round"/>`}
</g>`;
const laurel = (x, y, s, flip) => `<g transform="translate(${x} ${y}) scale(${flip ? -(s || 1) : (s || 1)} ${s || 1})">
  <path d="M0 0 q-70 -40 -60 -150" fill="none" stroke="#5a8f3e" stroke-width="6" stroke-linecap="round"/>
  ${[0, 1, 2, 3, 4, 5].map(i => { const t = i / 5, px = -60 * t * t - 10 * t, py = -150 * t; return `<ellipse cx="${px - 14}" cy="${py}" rx="18" ry="9" fill="#7cc46f" stroke="${K}" stroke-width="4" transform="rotate(${-30 - i * 8} ${px - 14} ${py})"/>`; }).join('')}
</g>`;
const envelope = (x, y, s, rot) => `<g transform="translate(${x} ${y}) rotate(${rot || 0}) scale(${s || 1})">
  <rect x="-70" y="-46" width="140" height="92" rx="8" fill="#fffaf0" stroke="${K}" stroke-width="5"/>
  <path d="M-68 -42 L0 10 L68 -42" fill="none" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>
  <circle cx="0" cy="10" r="18" fill="#d6453d" stroke="${K}" stroke-width="4"/><path d="M-6 4 a7 7 0 1 1 12 0 c0 4 -3 6 -3 9 h-6 c0 -3 -3 -5 -3 -9z" fill="#ffd84d"/>
</g>`;
const heart = (x, y, s, c) => `<path transform="translate(${x} ${y}) scale(${s || 1})" d="M0 14 C-22 0 -26 -14 -14 -20 C-6 -24 0 -16 0 -12 C0 -16 6 -24 14 -20 C26 -14 22 0 0 14Z" fill="${c || '#f07a8a'}" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>`;
const star = (x, y, r, c) => `<path transform="translate(${x} ${y})" d="M0 ${-r} L${r * .28} ${-r * .28} L${r} 0 L${r * .28} ${r * .28} L0 ${r} L${-r * .28} ${r * .28} L${-r} 0 L${-r * .28} ${-r * .28}Z" fill="${c || '#f2b632'}"/>`;
const steps = (pts, c) => pts.map(([x, y, a]) => `<g transform="translate(${x} ${y}) rotate(${a})"><ellipse cx="-6" cy="0" rx="3.4" ry="4.4" fill="${c || K}"/><ellipse cx="6" cy="-6" rx="3.4" ry="4.4" fill="${c || K}"/></g>`).join('');

/* แต่ละฉาก: bg = พื้นหลัง, cat = [ท่า, x, y, ขนาด] (px ในกรอบ 1040×540), back/front = svg ชั้นหลัง/หน้าแมว (viewBox 1040×540) */
window.FBART = {
  /** 🔍 LINE: ได้รับแจ้งปัญหา — นักสืบแมวส่องรอยเท้าเต่าทองบนกระดานเบาะแส */
  bugAck: { bg: '#eef3f8', cat: ['detective', 330, 20, 640], label: ['ใบเสร็จ', 'เบาะแส'],
    back: `<g opacity=".6">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<path d="M${40 + i * 130} 0 V540" stroke="#d6e0ea" stroke-width="2"/>`).join('')}${[0, 1, 2, 3, 4].map(i => `<path d="M0 ${30 + i * 120} H1040" stroke="#d6e0ea" stroke-width="2"/>`).join('')}</g>
      <ellipse cx="160" cy="500" rx="120" ry="16" fill="#dbe4ee"/>`,
    front: `${steps([[400, 500, -100], [360, 486, -96], [318, 500, -104], [276, 488, -98], [236, 500, -100]], '#5b4a3a')}
      ${bug(150, 430, 1.3, -14, 'shock')}<path d="M70 380 q-14 -10 -10 -26 M56 420 q-20 -2 -28 -14" stroke="${K}" stroke-width="4" fill="none" stroke-linecap="round"/>
      <text x="140" y="340" text-anchor="middle" font-family="A" font-weight="700" font-size="64" fill="#e2453b">!</text>` },
  /** 🔒 แก้บั๊กแล้ว — เต่าทองโดนจับเข้าคุก (LINE ภาพนิ่ง · แอปขยับ) */
  bugDone: { bg: '#e8f4ea', cat: ['police', 560, 10, 560],
    back: `${star(110, 70, 16, '#8fcf9c')}${star(980, 60, 12, '#8fcf9c')}<path d="M0 470 H1040 V540 H0z" fill="#d3ecd8"/>`,
    front: `<g transform="translate(110 120)">
      <rect x="0" y="0" width="340" height="320" rx="16" fill="#c9ced6" stroke="${K}" stroke-width="5"/>
      <rect x="22" y="22" width="296" height="276" rx="8" fill="#5e6673" stroke="${K}" stroke-width="4"/>
      <g class="fa-sway">${bug(170, 196, 1.45, 0, 'wink')}</g>
      <path d="M70 172 q-10 30 -2 52" stroke="#9fd4ff" stroke-width="5" fill="none" stroke-linecap="round"/>
      ${[50, 100, 150, 200, 250, 290].map(x => `<rect x="${x}" y="14" width="14" height="292" rx="7" fill="#9aa3ae" stroke="${K}" stroke-width="4"/>`).join('')}
      <rect x="-8" y="-10" width="356" height="30" rx="8" fill="#7a828d" stroke="${K}" stroke-width="5"/>
      <g transform="translate(300 230)"><rect x="-26" y="-20" width="52" height="44" rx="8" fill="#f2c14e" stroke="${K}" stroke-width="5"/><path d="M-14 -20 v-14 a14 14 0 0 1 28 0 v14" fill="none" stroke="${K}" stroke-width="6"/></g>
      <g transform="translate(170 -40) rotate(-5)"><g class="fa-pop"><rect x="-110" y="-28" width="220" height="56" rx="12" fill="#fff" stroke="${K}" stroke-width="5"/><text x="0" y="12" text-anchor="middle" font-family="A" font-weight="700" font-size="32" fill="#2f6b3e">จับได้แล้ว ✓</text></g></g>
    </g>` },
  /** 📋 แอป/เว็บ: ส่งแจ้งปัญหาแล้ว — แมวตำรวจรับแจ้งความ ติดประกาศจับเต่าทอง */
  bugReport: { bg: '#eef1f8', cat: ['police', 560, 10, 560],
    back: `<path d="M0 450 H1040 V540 H0z" fill="#dde3ef"/>`,
    front: `<g transform="translate(70 40)"><g class="fa-swing"><path d="M120 0 v26" stroke="${K}" stroke-width="5"/><circle cx="120" cy="0" r="7" fill="#d6453d" stroke="${K}" stroke-width="3"/>
      <rect x="10" y="26" width="220" height="250" rx="8" fill="#fff6dc" stroke="${K}" stroke-width="5"/>
      <text x="120" y="70" text-anchor="middle" font-family="A" font-weight="700" font-size="34" fill="#b3352c">ประกาศจับ</text>
      ${bug(120, 160, .95, 0, 'shock')}
      <text x="120" y="250" text-anchor="middle" font-family="A" font-weight="700" font-size="22" fill="${K}">เต่าทองป่วนแอป</text></g></g>
    <g transform="translate(330 300) rotate(6)"><rect x="0" y="0" width="190" height="200" rx="10" fill="#fff" stroke="${K}" stroke-width="5"/><rect x="60" y="-14" width="70" height="26" rx="6" fill="#9aa3ae" stroke="${K}" stroke-width="4"/>
      <text x="95" y="48" text-anchor="middle" font-family="A" font-weight="700" font-size="24" fill="#2b4f7a">ใบแจ้งความ</text>
      <path d="M24 80 h140 M24 110 h110 M24 140 h130" stroke="#cfd7e3" stroke-width="8" stroke-linecap="round"/>
      <g class="fa-write"><path d="M120 176 l40 -60 l14 10 l-40 60z" fill="#f2c14e" stroke="${K}" stroke-width="4" stroke-linejoin="round"/></g></g>` },
  /** 📜 LINE: เจ้าของกด "จะปรับปรุง" — ไอเดียเข้าชิงรางวัลเหมียวเบล กรรมการแมวกำลังจดคะแนน (เหรียญยังคลุมผ้า) */
  ideaNom: { bg: '#f3eefb', cat: ['write', 420, 10, 620],
    back: `<circle cx="210" cy="250" r="190" fill="#e6dcf7"/><g class="fa-tw">${star(80, 80, 12, '#b79be6')}</g><g class="fa-tw d2">${star(380, 60, 9, '#b79be6')}</g><g class="fa-tw d3">${star(60, 430, 10, '#b79be6')}</g>`,
    front: `<g transform="translate(60 70)">
      <path d="M30 400 L70 300 M270 400 L230 300 M150 410 L150 320" stroke="#8a6a3a" stroke-width="10" stroke-linecap="round"/>
      <rect x="10" y="0" width="280" height="320" rx="12" fill="#fffdf6" stroke="${K}" stroke-width="5"/>
      <text x="150" y="58" text-anchor="middle" font-family="A" font-weight="700" font-size="30" fill="#6e3fb3">ผู้เข้าชิง</text>
      <text x="150" y="96" text-anchor="middle" font-family="A" font-weight="700" font-size="28" fill="${K}">รางวัลเหมียวเบล</text>
      <g class="fa-jiggle">${medal(150, 230, .8, true)}</g>
    </g>
    ${envelope(355, 420, .75, -10)}` },
  /** 🏅 LINE: ทำตามคำแนะนำแล้ว — ประกาศรางวัลเหมียวเบล เหรียญทองเปิดผ้าแล้ว พลุกระดาษ */
  ideaDone: { bg: '#fff4d9', cat: ['wave', 540, 20, 600],
    back: `<path d="M0 0 H1040 V70 H0z" fill="#d6453d"/><path d="M0 70 H1040" stroke="${K}" stroke-width="5"/>
      ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(i => `<path d="M${i * 86} 70 l43 34 l43 -34" fill="#f2c14e" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>`).join('')}
      <circle cx="270" cy="320" r="170" fill="#ffe9a8"/>
      ${[[90, 160, '#d6453d'], [430, 150, '#3d6fd6'], [120, 470, '#7cc46f'], [470, 460, '#8e5bd1'], [60, 300, '#f2a21b'], [500, 300, '#d6453d'], [960, 160, '#3d6fd6'], [1000, 420, '#7cc46f']].map(([x, y, c], i) => `<g class="fa-fall" style="animation-delay:${-i * .45}s"><rect x="${x}" y="${y}" width="16" height="9" rx="2" fill="${c}" transform="rotate(${i * 37} ${x} ${y})"/></g>`).join('')}`,
    front: `<path d="M270 150 v-34 M200 170 l-20 -26 M340 170 l20 -26 M160 230 l-30 -10 M380 230 l30 -10" stroke="#f2a21b" stroke-width="7" stroke-linecap="round"/>${laurel(200, 470, 1.05)}${laurel(340, 470, 1.05, true)}<g class="fa-medal">${medal(270, 330, 1.25)}</g>
      <g transform="translate(270 500)"><rect x="-130" y="-26" width="260" height="52" rx="10" fill="#fff" stroke="${K}" stroke-width="5"/><text x="0" y="12" text-anchor="middle" font-family="A" font-weight="700" font-size="30" fill="#b3352c">รางวัลเหมียวเบล</text></g>` },
  /** 🚓 แอป/เว็บ: เจ้าของกด "จะแก้" — แมวตำรวจไล่จับเต่าทองที่บินหนี */
  bugChase: { bg: '#fdeceb', cat: ['police', 520, 10, 560],
    back: `<path d="M120 380 C 220 200, 360 470, 470 250" fill="none" stroke="#e8a6a0" stroke-width="6" stroke-dasharray="6 16" stroke-linecap="round"/>`,
    front: `<g class="fa-flee">${bug(170, 300, 1.15, -18, 'shock', true)}</g><path d="M90 230 q-14 -10 -10 -26 M70 270 q-20 -4 -26 -18" stroke="${K}" stroke-width="4" fill="none" stroke-linecap="round"/>
      <g transform="translate(470 130) rotate(-6)"><path d="M-20 -46 h200 q20 0 20 20 v52 q0 20 -20 20 h-150 l-30 26 v-26 h-20 q-20 0 -20 -20 v-52 q0 -20 20 -20z" fill="#fff" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><text x="80" y="16" text-anchor="middle" font-family="A" font-weight="700" font-size="44" fill="#e2453b">หยุดนะ!</text></g>` },
  /** 💌 LINE: ได้รับคำแนะนำ (ขอบคุณก่อน) — แมวเปิดจดหมายไอเดีย หัวใจลอย */
  ideaAck: { bg: '#fdeee6', cat: ['wave', 560, 20, 580],
    back: `<circle cx="270" cy="270" r="200" fill="#fbdccd"/>`,
    front: `<g transform="translate(270 330)">
      <path d="M-150 -40 L0 60 L150 -40 V120 H-150z" fill="#f6c9a8" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>
      <g transform="rotate(-4)"><rect x="-120" y="-200" width="240" height="230" rx="10" fill="#fffdf6" stroke="${K}" stroke-width="5"/>
        ${bulb(-50, -110, .55, true, -8)}
        <text x="40" y="-120" text-anchor="middle" font-family="A" font-weight="700" font-size="34" fill="#c2410c">ขอบคุณ</text>
        <text x="40" y="-80" text-anchor="middle" font-family="A" font-weight="700" font-size="34" fill="#c2410c">นะ!</text>
        <path d="M-90 -20 h180 M-90 6 h120" stroke="#e7dccb" stroke-width="8" stroke-linecap="round"/></g>
      <path d="M-150 10 L0 70 L150 10 V120 H-150z" fill="#f9d7bd" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>
    </g>
    ${heart(110, 120, 1.2)}${heart(440, 90, .9, '#f59fb0')}${heart(470, 210, .7)}${heart(80, 260, .7, '#f59fb0')}` },
  /** 📬 แอป/เว็บ: ส่งคำแนะนำสำเร็จ — ซองไอเดียบินเข้าตู้ไปรษณีย์ ธงยกขึ้น */
  ideaSent: { bg: '#eaf4fb', cat: ['wave', 560, 20, 580],
    back: `<path d="M0 470 H1040 V540 H0z" fill="#d5e6f2"/>${star(80, 80, 12, '#9cc3e0')}${star(480, 60, 9, '#9cc3e0')}`,
    front: `<g transform="translate(250 250)">
      <rect x="-14" y="120" width="28" height="110" fill="#8a6a3a" stroke="${K}" stroke-width="5"/>
      <path d="M-120 130 V20 a90 90 0 0 1 180 0 V130z" fill="#3d8bd6" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>
      <rect x="-90" y="10" width="120" height="16" rx="8" fill="${K}"/>
      <g class="fa-flag"><path d="M70 110 V-40" stroke="${K}" stroke-width="7" stroke-linecap="round"/><path d="M70 -40 h56 v40 h-56z" fill="#d6453d" stroke="${K}" stroke-width="5" stroke-linejoin="round"/></g>
      <text x="-30" y="92" text-anchor="middle" font-family="A" font-weight="700" font-size="30" fill="#fff">ไอเดีย</text>
    </g>
    <g class="fa-post">${envelope(170, 150, .7, -18)}</g><path class="fa-fade" d="M80 110 h-50 M90 140 h-60 M80 170 h-40" stroke="#9cc3e0" stroke-width="6" stroke-linecap="round"/>` },
};
window.FBART.parts = { bug, bulb, medal, laurel, envelope, star, heart, steps };   // ใช้ซ้ำในฉากอื่น (การ์ด LINE OA)
/** วาดฉาก k ลงใน el (ขนาดใดก็ได้ อัตราส่วน 1040:540) */
window.FBART.html = function (k, still) {
  const S = FBART[k]; if (!S) return '';
  let cat = window.MKCat ? MKCat.html(S.cat[0], { force: true, acc: '' }) : '';
  if (S.label) cat = cat.split(S.label[0]).join(S.label[1]);
  cat = cat.replace(/<g class="plight"[\s\S]*?<\/g>/, '');   // ไฟไซเรนเบลอ (id ฟิลเตอร์ชนกันเมื่อมีแมวหลายตัวในหน้า = ขึ้นกล่องดำ)
  const [, x, y, w] = S.cat;
  const css = document.getElementById('fbartCss') ? '' : '<style id="fbartCss">.fbart-cat>*{width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;margin:0!important}.fbart-cat svg{width:100%!important;height:100%!important;max-width:none!important;max-height:none!important}.fbart-cat p,.fbart-cat small,.fbart-cat span,.fbart-cat button,.fbart-cat [class*=say]{display:none!important}.fbart [class^=fa-],.fbart [class*=" fa-"]{transform-box:fill-box}.fbart .fa-wing{transform-origin:50% 100%;animation:faWing .18s ease-in-out infinite alternate}@keyframes faWing{to{transform:scaleY(.55)}}.fbart .fa-flee{animation:faFlee 3.4s ease-in-out infinite}@keyframes faFlee{0%,100%{transform:translate(0,0)}25%{transform:translate(60px,-70px)}50%{transform:translate(150px,10px)}75%{transform:translate(70px,40px)}}.fbart .fa-swing{transform-origin:50% 0;animation:faSwing 2.8s ease-in-out infinite}@keyframes faSwing{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}.fbart .fa-write{transform-origin:0 100%;animation:faWrite .9s ease-in-out infinite}@keyframes faWrite{0%,100%{transform:translate(0,0)}25%{transform:translate(-30px,2px)}50%{transform:translate(-60px,-2px)}75%{transform:translate(-30px,1px)}}.fbart .fa-sway{transform-origin:50% 100%;animation:faSway 2s ease-in-out infinite}@keyframes faSway{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg)}}.fbart .fa-pop{transform-origin:50% 50%;animation:faPop 2.6s ease-out infinite}@keyframes faPop{0%{transform:scale(.4);opacity:0}12%{transform:scale(1.15);opacity:1}20%,100%{transform:scale(1)}}.fbart .fa-post{animation:faPost 2.6s ease-in infinite}@keyframes faPost{0%{transform:translate(-160px,-90px) rotate(-20deg);opacity:0}15%{opacity:1}55%{transform:translate(0,0);opacity:1}75%{transform:translate(60px,105px) scale(.5);opacity:0}100%{opacity:0;transform:translate(60px,105px) scale(.5)}}.fbart .fa-fade{animation:faFade 2.6s ease-in infinite}@keyframes faFade{0%,10%{opacity:0}30%,55%{opacity:1}70%,100%{opacity:0}}.fbart .fa-flag{transform-origin:20% 95%;animation:faFlag 2.6s ease-in-out infinite}@keyframes faFlag{0%,65%{transform:rotate(80deg)}80%,100%{transform:rotate(0)}}.fbart .fa-jiggle{transform-origin:50% 30%;animation:faJig 2.4s ease-in-out infinite}@keyframes faJig{0%,70%,100%{transform:rotate(0)}75%{transform:rotate(-6deg)}80%{transform:rotate(6deg)}85%{transform:rotate(-4deg)}90%{transform:rotate(3deg)}}.fbart .fa-tw{transform-origin:50% 50%;animation:faTw 1.8s ease-in-out infinite}.fbart .fa-tw.d2{animation-delay:-.6s}.fbart .fa-tw.d3{animation-delay:-1.2s}@keyframes faTw{50%{transform:scale(.4);opacity:.4}}.fbart .fa-fall{animation:faFall 2.8s linear infinite}@keyframes faFall{0%{transform:translateY(-120px) rotate(0);opacity:0}10%{opacity:1}100%{transform:translateY(160px) rotate(220deg);opacity:0}}.fbart .fa-medal{transform-origin:50% 0;animation:faSwing 3s ease-in-out infinite}@media (prefers-reduced-motion:reduce){.fbart *{animation:none!important}}.fbart.still *{animation:none!important}</style>';
  return css + `<div class="fbart${still ? ' still' : ''}" style="position:relative;width:100%;aspect-ratio:1040/540;background:${S.bg};overflow:hidden;container-type:inline-size">
    <svg viewBox="0 0 1040 540" style="position:absolute;inset:0;width:100%;height:100%" aria-hidden="true">${S.back}</svg>
    <div class="fbart-cat" style="position:absolute;left:${x / 10.4}%;top:${y / 5.4}%;width:${w / 10.4}%;aspect-ratio:1/0.9">${cat}</div>
    <svg viewBox="0 0 1040 540" style="position:absolute;inset:0;width:100%;height:100%" aria-hidden="true">${S.front}</svg></div>`;
};
})();
