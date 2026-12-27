/* แมวกวัก — 🖼 ฉากเล็กสำหรับหน้าว่าง / ไม่พบ / ออฟไลน์ (ลายเส้นเดียวกับแมว: เส้น #1c1f1c หนา · สีเรียบ · มุมมน)
 * MKScene.empty(ฉาก, หัวข้อ, คำอธิบาย?, ปุ่มHTML?) → markup <div class="mk-empty">
 * ฉาก: money owe split friends vault search offline cards
 * ไม่โหลดรูป วาดด้วย SVG ล้วน · มีวงพื้นหลังสีอ่อน = ดูออกทั้งโหมดสว่าง/มืด
 */
(() => {
if (window.MKScene) return;
const K = '#1c1f1c';
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
/* หัวแมว (หูซ้ายขาว หูขวาสีส้ม แก้มชมพู) · r = รัศมี */
const head = (x, y, r, o = {}) => `<g transform="translate(${x} ${y})${o.rot ? ` rotate(${o.rot})` : ''}">
 <path d="M${-r * .82} ${-r * .35}L${-r * .62} ${-r * 1.18}L${-r * .12} ${-r * .78}Z" fill="#fff" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>
 <path d="M${r * .82} ${-r * .35}L${r * .62} ${-r * 1.18}L${r * .12} ${-r * .78}Z" fill="${o.patch || '#f6a04d'}" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>
 <ellipse rx="${r}" ry="${r * .86}" fill="#fff" stroke="${K}" stroke-width="4"/>
 ${o.sad ? `<path d="M${-r * .42} ${-r * .12}q${r * .12} ${r * .12} ${r * .24} 0M${r * .18} ${-r * .12}q${r * .12} ${r * .12} ${r * .24} 0" fill="none" stroke="${K}" stroke-width="3.5" stroke-linecap="round"/>`
    : o.open ? `<circle cx="${-r * .3}" cy="${-r * .06}" r="${r * .11}" fill="${K}"/><circle cx="${r * .3}" cy="${-r * .06}" r="${r * .11}" fill="${K}"/>`
    : `<path d="M${-r * .42} ${-r * .04}q${r * .12} ${-r * .14} ${r * .24} 0M${r * .18} ${-r * .04}q${r * .12} ${-r * .14} ${r * .24} 0" fill="none" stroke="${K}" stroke-width="3.5" stroke-linecap="round"/>`}
 <path d="M${-r * .1} ${r * .22}q${r * .1} ${o.sad ? -r * .1 : r * .12} ${r * .2} 0" fill="none" stroke="${K}" stroke-width="3" stroke-linecap="round"/>
 <circle cx="${-r * .6}" cy="${r * .24}" r="${r * .13}" fill="#f8b9c3"/><circle cx="${r * .6}" cy="${r * .24}" r="${r * .13}" fill="#f8b9c3"/></g>`;
const paw = (x, y, r = 9) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .8}" fill="#fff" stroke="${K}" stroke-width="3.5"/>`;
const coin = (x, y, r = 13) => `<g transform="translate(${x} ${y})"><circle r="${r}" fill="#ffd34d" stroke="${K}" stroke-width="3.5"/><text y="${r * .36}" text-anchor="middle" font-size="${r * 1.05}" font-weight="800" fill="${K}" font-family="sans-serif">฿</text></g>`;
const plate = c => `<circle cx="120" cy="80" r="70" fill="${c}"/>`;
const S = {
  /* 📒 สมุดบัญชีเปิด + ดินสอ + แมวโผล่ */
  money: () => `${plate('#fff1d6')}
   <g transform="rotate(-4 120 92)"><path d="M52 62q34-10 68 0v62q-34-10-68 0Z" fill="#fff" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>
   <path d="M120 62q34-10 68 0v62q-34-10-68 0Z" fill="#fff" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>
   <path d="M64 80h42M64 94h30M132 80h42M132 94h24" stroke="#c9c2b4" stroke-width="3.5" stroke-linecap="round"/></g>
   <g transform="rotate(32 176 64)"><rect x="168" y="30" width="14" height="58" rx="3" fill="#ffd34d" stroke="${K}" stroke-width="3.5"/><path d="M168 88l7 14 7-14Z" fill="#fde2c2" stroke="${K}" stroke-width="3.5" stroke-linejoin="round"/><rect x="168" y="30" width="14" height="10" rx="3" fill="#f4a7b4" stroke="${K}" stroke-width="3.5"/></g>
   ${head(70, 50, 22)}${paw(56, 66)}${paw(84, 64)}${coin(196, 124, 12)}`,
  /* ⚖️ ตาชั่งสองข้างเท่ากัน */
  owe: () => `${plate('#e3f1ff')}
   <path d="M120 40v86M96 128h48" stroke="${K}" stroke-width="5" stroke-linecap="round"/>
   <path d="M66 58h108" stroke="${K}" stroke-width="5" stroke-linecap="round"/><circle cx="120" cy="40" r="7" fill="#ffd34d" stroke="${K}" stroke-width="3.5"/>
   <path d="M66 58l-18 34M66 58l18 34M174 58l-18 34M174 58l18 34" stroke="${K}" stroke-width="3" stroke-linecap="round"/>
   <path d="M42 92h48q-4 16-24 16t-24-16Z" fill="#fff" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>
   <path d="M150 92h48q-4 16-24 16t-24-16Z" fill="#fff" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>
   ${coin(66, 84, 10)}${coin(174, 84, 10)}${head(120, 116, 17)}`,
  /* 🧾 ใบเสร็จฉีกเป็นสองฝั่ง + แมวสองตัว */
  split: () => `${plate('#e9f6e4')}
   <path d="M92 30h56v84l-7 6-7-6-7 6-7-6-7 6-7-6-7 6-7-6Z" fill="#fff" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>
   <path d="M102 46h36M102 60h26M102 74h32" stroke="#c9c2b4" stroke-width="3.5" stroke-linecap="round"/>
   <path d="M120 22v104" stroke="#e8786a" stroke-width="3.5" stroke-dasharray="6 7" stroke-linecap="round"/>
   ${head(58, 100, 20)}${head(182, 100, 20, { patch: '#7c7c7c' })}${paw(78, 112, 8)}${paw(162, 112, 8)}`,
  /* ✉️ ซองจดหมาย + หัวเพื่อนเส้นประ */
  friends: () => `${plate('#fde8ef')}
   <rect x="74" y="58" width="92" height="62" rx="8" fill="#fff" stroke="${K}" stroke-width="4"/>
   <path d="M78 62l42 32 42-32" fill="none" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>
   <path d="M120 70c-6-8-18-2-12 8l12 10 12-10c6-10-6-16-12-8Z" fill="#f4a7b4" stroke="${K}" stroke-width="3" stroke-linejoin="round" transform="translate(0 -40) scale(1)"/>
   ${head(50, 96, 19)}
   <g opacity=".7"><ellipse cx="186" cy="96" rx="19" ry="16" fill="none" stroke="${K}" stroke-width="3.5" stroke-dasharray="5 6"/><path d="M170 90l-4-16 12 8M202 90l4-16-12 8" fill="none" stroke="${K}" stroke-width="3.5" stroke-dasharray="5 6" stroke-linejoin="round"/></g>`,
  /* 🔐 ตู้เซฟ + แมวกอดกุญแจ */
  vault: () => `${plate('#ece6ff')}
   <rect x="98" y="34" width="96" height="88" rx="10" fill="#9aa7b5" stroke="${K}" stroke-width="4"/>
   <rect x="110" y="46" width="72" height="64" rx="6" fill="#c3ccd6" stroke="${K}" stroke-width="3.5"/>
   <circle cx="146" cy="78" r="16" fill="#fff" stroke="${K}" stroke-width="3.5"/><path d="M146 66v6M146 84v6M134 78h6M152 78h6" stroke="${K}" stroke-width="3" stroke-linecap="round"/><circle cx="146" cy="78" r="4" fill="${K}"/>
   <path d="M106 122v8M186 122v8" stroke="${K}" stroke-width="5" stroke-linecap="round"/>
   <g transform="rotate(-28 64 108)"><circle cx="64" cy="86" r="10" fill="#ffd34d" stroke="${K}" stroke-width="3.5"/><circle cx="64" cy="86" r="3.5" fill="#fff1d6" stroke="${K}" stroke-width="2.5"/><path d="M64 96v30M64 116h8M64 124h6" stroke="${K}" stroke-width="4" stroke-linecap="round"/></g>
   ${head(60, 72, 21)}${paw(52, 104)}${paw(76, 106)}`,
  /* 🔍 แว่นขยาย ไม่พบ */
  search: () => `${plate('#fff1d6')}
   <circle cx="132" cy="70" r="30" fill="#e3f1ff" stroke="${K}" stroke-width="5"/><path d="M120 58q8-6 16-2" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
   <path d="M154 92l26 26" stroke="${K}" stroke-width="10" stroke-linecap="round"/><path d="M154 92l26 26" stroke="#c98a4b" stroke-width="5" stroke-linecap="round"/>
   ${head(76, 104, 21, { open: true })}<text x="132" y="80" text-anchor="middle" font-size="28" font-weight="800" fill="${K}" font-family="sans-serif">?</text>`,
  /* 🔌 สายหลุด ออฟไลน์ */
  offline: () => `${plate('#eceff3')}
   <path d="M30 104c30 0 34-30 62-30" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/>
   <rect x="90" y="62" width="26" height="24" rx="5" fill="#fff" stroke="${K}" stroke-width="4"/><path d="M116 68h10M116 80h10" stroke="${K}" stroke-width="4" stroke-linecap="round"/>
   <rect x="148" y="62" width="26" height="24" rx="5" fill="#ffd34d" stroke="${K}" stroke-width="4"/><path d="M152 70v8M160 70v8" stroke="${K}" stroke-width="3.5" stroke-linecap="round"/>
   <path d="M174 74c26 0 30 30 46 30" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/>
   <path d="M132 52l4 8M140 46l-2 9M124 48l6 8" stroke="#e8786a" stroke-width="3" stroke-linecap="round"/>
   ${head(120, 116, 18, { sad: true })}`,
  /* 🃏 การ์ดคว่ำ */
  cards: () => `${plate('#fff1d6')}
   <g transform="rotate(-12 96 80)"><rect x="70" y="40" width="52" height="74" rx="8" fill="#ffd34d" stroke="${K}" stroke-width="4"/><circle cx="96" cy="77" r="12" fill="#fff" stroke="${K}" stroke-width="3.5"/></g>
   <g transform="rotate(10 150 80)"><rect x="124" y="40" width="52" height="74" rx="8" fill="#f4a7b4" stroke="${K}" stroke-width="4"/><circle cx="150" cy="77" r="12" fill="#fff" stroke="${K}" stroke-width="3.5"/></g>
   ${head(120, 116, 18)}`
};
function svg(kind) {
  const f = S[kind] || S.money;
  return `<svg class="mk-sc" viewBox="0 0 240 150" aria-hidden="true" focusable="false">${f()}</svg>`;
}
function empty(kind, title, sub, btn) {
  return `<div class="mk-empty">${svg(kind)}<p class="t">${esc(title)}</p>${sub ? `<p class="s">${sub}</p>` : ''}${btn || ''}</div>`;
}
/* สไตล์ ใส่ครั้งเดียว */
const css = `.mk-empty{display:flex;flex-direction:column;align-items:center;text-align:center;padding:18px 16px 22px;gap:4px}
.mk-empty .mk-sc{width:min(220px,62vw);height:auto;margin-bottom:4px}
.mk-empty .t{margin:0;font-weight:700;font-size:16px;color:var(--ink,#1c1f1c)}
.mk-empty .s{margin:0;font-size:14px;line-height:1.5;color:var(--muted,#6b6f6a);max-width:30ch}
.mk-empty .btn,.mk-empty button{margin-top:10px}
@media (prefers-reduced-motion:no-preference){.mk-empty .mk-sc{animation:mksc-in .45s cubic-bezier(.3,1.4,.5,1) both}}
@keyframes mksc-in{from{opacity:0;transform:translateY(8px) scale(.96)}}`;
function addCss() { if (document.getElementById('mk-sc-css')) return; const st = document.createElement('style'); st.id = 'mk-sc-css'; st.textContent = css; (document.head || document.documentElement).appendChild(st); }
addCss();
window.MKScene = { empty, svg, head, kinds: Object.keys(S) };
})();
