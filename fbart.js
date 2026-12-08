/* ฉากแจ้งปัญหา/เสนอแนะ ลายเส้นเดียวกับแมวกวัก (เส้น #1c1f1c หนา 5 · สีเรียบ) — ใช้ทั้งภาพหัวการ์ด LINE และหน้าเว็บ/แอป */
(() => {
const K = '#1c1f1c';
/** 🐞 เต่าทอง: x,y = กลางตัว, s = ขนาด, rot = หมุน, mood: '' | 'wink' | 'shock' */
const bug = (x, y, s, rot, mood, fly) => `<g transform="translate(${x} ${y}) rotate(${rot || 0}) scale(${s || 1})">
  ${fly ? `<ellipse cx="-30" cy="-26" rx="26" ry="14" fill="#e9f4ff" stroke="${K}" stroke-width="4" transform="rotate(-30 -30 -26)" opacity=".95"/><ellipse cx="30" cy="-26" rx="26" ry="14" fill="#e9f4ff" stroke="${K}" stroke-width="4" transform="rotate(30 30 -26)" opacity=".95"/>` : ''}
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
  /** 🫙 LINE: แก้บั๊กแล้ว — จับเต่าทองใส่โหลได้แล้ว */
  bugDone: { bg: '#e8f4ea', cat: ['wave', 540, 10, 600],
    back: `${star(110, 90, 18, '#8fcf9c')}${star(960, 70, 14, '#8fcf9c')}${star(70, 420, 12, '#8fcf9c')}<circle cx="300" cy="300" r="210" fill="#d3ecd8"/>`,
    front: `<g transform="translate(150 150)">
      <rect x="40" y="-8" width="220" height="40" rx="10" fill="#c98b4a" stroke="${K}" stroke-width="5"/><path d="M60 12 h180" stroke="#a46a31" stroke-width="4"/>
      <path d="M30 40 q-14 0 -14 22 v220 q0 40 40 40 h188 q40 0 40 -40 v-220 q0 -22 -14 -22z" fill="#eaf7ff" fill-opacity=".75" stroke="${K}" stroke-width="5"/>
      <path d="M44 80 v170" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".9"/>
      ${bug(150, 200, .95, -8, 'wink')}
      <g transform="translate(150 300) rotate(-4)"><rect x="-86" y="-24" width="172" height="48" rx="10" fill="#fff" stroke="${K}" stroke-width="4"/><text x="0" y="12" text-anchor="middle" font-family="A" font-weight="700" font-size="30" fill="#2f6b3e">จับได้แล้ว ✓</text></g>
    </g>` },
  /** 📜 LINE: ได้รับคำแนะนำ — ไอเดียเข้าชิงรางวัลเหมียวเบล กรรมการแมวกำลังจดคะแนน (เหรียญยังคลุมผ้า) */
  ideaAck: { bg: '#f3eefb', cat: ['write', 420, 10, 620],
    back: `<circle cx="210" cy="250" r="190" fill="#e6dcf7"/>${star(80, 80, 12, '#b79be6')}${star(380, 60, 9, '#b79be6')}${star(60, 430, 10, '#b79be6')}`,
    front: `<g transform="translate(60 70)">
      <path d="M30 400 L70 300 M270 400 L230 300 M150 410 L150 320" stroke="#8a6a3a" stroke-width="10" stroke-linecap="round"/>
      <rect x="10" y="0" width="280" height="320" rx="12" fill="#fffdf6" stroke="${K}" stroke-width="5"/>
      <text x="150" y="58" text-anchor="middle" font-family="A" font-weight="700" font-size="30" fill="#6e3fb3">ผู้เข้าชิง</text>
      <text x="150" y="96" text-anchor="middle" font-family="A" font-weight="700" font-size="28" fill="${K}">รางวัลเหมียวเบล</text>
      ${medal(150, 230, .8, true)}
    </g>
    ${envelope(355, 420, .75, -10)}` },
  /** 🏅 LINE: ทำตามคำแนะนำแล้ว — ประกาศรางวัลเหมียวเบล เหรียญทองเปิดผ้าแล้ว พลุกระดาษ */
  ideaDone: { bg: '#fff4d9', cat: ['wave', 540, 20, 600],
    back: `<path d="M0 0 H1040 V70 H0z" fill="#d6453d"/><path d="M0 70 H1040" stroke="${K}" stroke-width="5"/>
      ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(i => `<path d="M${i * 86} 70 l43 34 l43 -34" fill="#f2c14e" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>`).join('')}
      <circle cx="270" cy="320" r="170" fill="#ffe9a8"/>
      ${[[90, 160, '#d6453d'], [430, 150, '#3d6fd6'], [120, 470, '#7cc46f'], [470, 460, '#8e5bd1'], [60, 300, '#f2a21b'], [500, 300, '#d6453d'], [960, 160, '#3d6fd6'], [1000, 420, '#7cc46f']].map(([x, y, c], i) => `<rect x="${x}" y="${y}" width="16" height="9" rx="2" fill="${c}" transform="rotate(${i * 37} ${x} ${y})"/>`).join('')}`,
    front: `<path d="M270 150 v-34 M200 170 l-20 -26 M340 170 l20 -26 M160 230 l-30 -10 M380 230 l30 -10" stroke="#f2a21b" stroke-width="7" stroke-linecap="round"/>${laurel(200, 470, 1.05)}${laurel(340, 470, 1.05, true)}${medal(270, 330, 1.25)}
      <g transform="translate(270 500)"><rect x="-130" y="-26" width="260" height="52" rx="10" fill="#fff" stroke="${K}" stroke-width="5"/><text x="0" y="12" text-anchor="middle" font-family="A" font-weight="700" font-size="30" fill="#b3352c">รางวัลเหมียวเบล</text></g>` },
  /** 🚓 แอป/เว็บ: ส่งแจ้งปัญหาสำเร็จ — แมวตำรวจไล่จับเต่าทองที่บินหนี */
  bugSent: { bg: '#fdeceb', cat: ['police', 540, 10, 560],
    back: `<path d="M120 380 C 220 200, 360 470, 470 250" fill="none" stroke="#e8a6a0" stroke-width="6" stroke-dasharray="6 16" stroke-linecap="round"/>`,
    front: `${bug(170, 300, 1.15, -18, 'shock', true)}<path d="M90 230 q-14 -10 -10 -26 M70 270 q-20 -4 -26 -18" stroke="${K}" stroke-width="4" fill="none" stroke-linecap="round"/>
      <g transform="translate(470 130) rotate(-6)"><path d="M-20 -46 h200 q20 0 20 20 v52 q0 20 -20 20 h-150 l-30 26 v-26 h-20 q-20 0 -20 -20 v-52 q0 -20 20 -20z" fill="#fff" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><text x="80" y="16" text-anchor="middle" font-family="A" font-weight="700" font-size="44" fill="#e2453b">หยุดนะ!</text></g>` },
  /** 📮 แอป/เว็บ: ส่งคำแนะนำสำเร็จ — หย่อนซองไอเดียลงตู้เสนอชื่อรางวัลเหมียวเบล */
  ideaSent: { bg: '#eef5ec', cat: ['wave', 560, 20, 580],
    back: `<path d="M0 470 H1040 V540 H0z" fill="#dbe9d6"/>${star(90, 90, 12, '#9ccc8f')}${star(470, 70, 9, '#9ccc8f')}`,
    front: `<g transform="translate(150 230)">
      <path d="M0 0 h280 l-20 240 h-240z" fill="#f2c14e" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>
      <rect x="-14" y="-30" width="308" height="44" rx="10" fill="#e0a63a" stroke="${K}" stroke-width="5"/>
      <rect x="70" y="-14" width="140" height="12" rx="6" fill="${K}"/>
      <rect x="40" y="60" width="200" height="110" rx="12" fill="#fffaf0" stroke="${K}" stroke-width="4"/>
      <text x="140" y="104" text-anchor="middle" font-family="A" font-weight="700" font-size="26" fill="#6e3fb3">เสนอชื่อ</text>
      <text x="140" y="146" text-anchor="middle" font-family="A" font-weight="700" font-size="30" fill="${K}">เหมียวเบล</text>
    </g>
    ${envelope(290, 150, .9, 8)}<path d="M290 80 v-30 M250 92 l-14 -20 M330 92 l14 -20" stroke="#e0a63a" stroke-width="5" stroke-linecap="round"/>` },
};
/** วาดฉาก k ลงใน el (ขนาดใดก็ได้ อัตราส่วน 1040:540) */
window.FBART.html = function (k) {
  const S = FBART[k]; if (!S) return '';
  let cat = window.MKCat ? MKCat.html(S.cat[0], { force: true, acc: '' }) : '';
  if (S.label) cat = cat.split(S.label[0]).join(S.label[1]);
  cat = cat.replace(/<g class="plight"[\s\S]*?<\/g>/, '');   // ไฟไซเรนเบลอ (id ฟิลเตอร์ชนกันเมื่อมีแมวหลายตัวในหน้า = ขึ้นกล่องดำ)
  const [, x, y, w] = S.cat;
  const css = document.getElementById('fbartCss') ? '' : '<style id="fbartCss">.fbart-cat>*{width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;margin:0!important}.fbart-cat svg{width:100%!important;height:100%!important;max-width:none!important;max-height:none!important}.fbart-cat p,.fbart-cat small,.fbart-cat span,.fbart-cat button,.fbart-cat [class*=say]{display:none!important}</style>';
  return css + `<div class="fbart" style="position:relative;width:100%;aspect-ratio:1040/540;background:${S.bg};overflow:hidden;container-type:inline-size">
    <svg viewBox="0 0 1040 540" style="position:absolute;inset:0;width:100%;height:100%" aria-hidden="true">${S.back}</svg>
    <div class="fbart-cat" style="position:absolute;left:${x / 10.4}%;top:${y / 5.4}%;width:${w / 10.4}%;aspect-ratio:1/0.9">${cat}</div>
    <svg viewBox="0 0 1040 540" style="position:absolute;inset:0;width:100%;height:100%" aria-hidden="true">${S.front}</svg></div>`;
};
})();
