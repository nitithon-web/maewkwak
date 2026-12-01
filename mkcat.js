/* แมวกวัก — 🐱 หน้ารอโหลด + เสียง (ใช้ทั้งแอปและเว็บ hk.html · ไม่ต้องโหลดรูปเพิ่ม นอกจาก jod*.png ที่มีอยู่)
 * MKCat.html(ท่า, {small, say}) → markup ฉาก SVG · ท่า: wave fish piggy calc rocket detective magic friends sleep astro
 * MKCat.pick(ท่า) = ท่าที่ใช้จริง: 1 ใน 20 ได้ท่าหายาก (astro) · 22:00–05:00 = sleep (ยกเว้นท่าเฉพาะงาน) · ของตามเทศกาลใส่ให้เอง
 * ⚡ เพิ่มพลังตามเวลาที่รอ: 3 วิ = เรืองทอง + เหรียญหมุนรอบ · 6 วิ = แมวทองทั้งตัว + รัศมี + ประกายไฟ
 * MKCat.ding() เสียงเหรียญ + สั่น · MKCat.rain() เหรียญโปรยฉลอง · ปิดเสียง/สั่นได้ LS m:sound = '0'
 */
(() => {
if (window.MKCat) return;
const V = '?v=2';
const IMG = { base: 'jod.png' + V, gold: 'jod-gold.png' + V, sleep: 'jod-sleep.png' + V };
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
const POWER = ['⚡ แมวเริ่มเรืองทองแล้ว…', '🔥 เน็ตช้า แต่แมวพลังเต็ม!', '🔥 ขั้นสุดแล้ว! อีกนิดเดียว…'];
const TASK = { calc: 1, rocket: 1, detective: 1, magic: 1, piggy: 1 };   // ท่าเฉพาะงาน ไม่เปลี่ยนเป็นแมวง่วง

function season(d) {
  d = d || new Date();
  const m = d.getMonth() + 1, day = d.getDate();
  if (m === 12 || (m === 1 && day <= 2)) return 'santa';
  if ((m === 1 && day >= 20) || (m === 2 && day <= 20)) return 'angpao';
  if (m === 4 && day >= 10 && day <= 17) return 'water';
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

const coin = (x, y, r, cls) => `<g class="${cls || ''}" transform="translate(${x} ${y})"><circle r="${r}" fill="#e9b544" stroke="#1c1f1c" stroke-width="2.2"/><circle r="${r * .62}" fill="none" stroke="#b9821f" stroke-width="1.4"/><text y="${r * .38}" text-anchor="middle" font-size="${r * 1.05}" font-weight="700" fill="#1c1f1c" font-family="Anuphan,sans-serif">฿</text></g>`;
const K = '#1c1f1c';
const SCENE = {
  wave: () => `<g class="fall">${coin(150, -6, 13, 'c1')}${coin(232, -10, 11, 'c2')}${coin(290, -4, 10, 'c3')}</g>`,
  fish: () => `<path class="water" d="M0 206 q18 -8 36 0 t36 0 t36 0 t36 0 V240 H0Z" fill="#9fd0ec" stroke="${K}" stroke-width="2"/>
    <path d="M128 66 L26 18" stroke="#7a5230" stroke-width="5" stroke-linecap="round"/><circle cx="118" cy="62" r="5" fill="#ccc" stroke="${K}" stroke-width="2"/>
    <g class="hook"><path class="line" d="M26 18 V202" stroke="${K}" stroke-width="1.4"/><g class="bob"><circle cx="26" cy="202" r="7" fill="#e8503a" stroke="${K}" stroke-width="2"/><path d="M19 202h14" stroke="#fff" stroke-width="2"/>
    ${coin(26, 222, 12, 'prize')}<g class="boot" transform="translate(14 210)"><path d="M0 0h14v14h12v10H0Z" fill="#7a5230" stroke="${K}" stroke-width="2"/></g></g></g>
    <g class="drop"><circle cx="26" cy="200" r="3" fill="#9fd0ec"/></g>`,
  piggy: () => `<g class="pig"><ellipse cx="58" cy="182" rx="50" ry="38" fill="#f6b8c6" stroke="${K}" stroke-width="2.5"/><ellipse cx="14" cy="182" rx="10" ry="13" fill="#f39aae" stroke="${K}" stroke-width="2"/>
    <circle cx="11" cy="178" r="2" fill="${K}"/><circle cx="11" cy="187" r="2" fill="${K}"/><circle cx="34" cy="166" r="3.5" fill="${K}"/><path d="M70 140l10 -14 6 18" fill="#f39aae" stroke="${K}" stroke-width="2"/>
    <rect x="48" y="146" width="24" height="5" rx="2.5" fill="${K}"/><path d="M28 216v10M86 216v10" stroke="${K}" stroke-width="6" stroke-linecap="round"/><path d="M108 178q10 -6 6 6" fill="none" stroke="${K}" stroke-width="2"/></g>
    <g class="toss">${coin(120, 70, 11)}</g>`,
  calc: () => `<g class="rcpt"><rect x="22" y="40" width="64" height="120" fill="#fff" stroke="${K}" stroke-width="2"/><path d="M30 60h40M30 76h48M30 92h30M30 108h44M30 124h36M30 140h46" stroke="#b9bfba" stroke-width="3"/></g>
    <g class="calc"><rect x="10" y="140" width="88" height="88" rx="10" fill="#4b5b67" stroke="${K}" stroke-width="2.5"/><rect x="20" y="150" width="68" height="20" rx="3" fill="#cfe7c8"/><text class="num" x="84" y="166" text-anchor="end" font-size="14" font-family="monospace" fill="${K}">1,250</text>
    ${[0, 1, 2].map(r => [0, 1, 2, 3].map(c => `<rect class="k k${(r * 4 + c) % 5}" x="${20 + c * 17}" y="${178 + r * 15}" width="13" height="11" rx="2" fill="#e8ece9"/>`).join('')).join('')}</g>`,
  rocket: () => `<g class="trail">${coin(150, 236, 7, 't1')}${coin(176, 236, 6, 't2')}${coin(204, 236, 7, 't3')}</g>
    <g class="flame"><path d="M168 232q12 30 24 0q-12 10 -24 0Z" fill="#f7a23a" stroke="${K}" stroke-width="1.5"/><path d="M176 232q4 14 8 0Z" fill="#fde07a"/></g>
    <path d="M140 214h108l-12 22h-84Z" fill="#dfe6ea" stroke="${K}" stroke-width="2.5"/><circle cx="194" cy="224" r="6" fill="#9fd0ec" stroke="${K}" stroke-width="2"/><path d="M140 214l-16 22h16M248 214l16 22h-16" fill="#e8503a" stroke="${K}" stroke-width="2"/>`,
  detective: () => `<rect x="10" y="40" width="80" height="176" fill="#fff" stroke="${K}" stroke-width="2"/><text x="50" y="62" text-anchor="middle" font-size="12" font-weight="700" fill="${K}" font-family="Anuphan,sans-serif">ใบเสร็จ</text>
    ${[0, 1, 2, 3, 4, 5, 6].map(i => `<path class="ln ln${i}" d="M20 ${82 + i * 18}h${34 + (i * 13) % 24}" stroke="#b9bfba" stroke-width="3"/><path d="M76 ${82 + i * 18}h6" stroke="#b9bfba" stroke-width="3"/>`).join('')}
    <g class="glass"><circle cx="52" cy="92" r="22" fill="rgba(159,208,236,.35)" stroke="${K}" stroke-width="4"/><path d="M68 108l26 26" stroke="#7a5230" stroke-width="8" stroke-linecap="round"/></g>`,
  magic: () => `<g class="pop"><g transform="translate(58 150)"><circle r="10" fill="none" stroke="#e9b544" stroke-width="5"/><path d="M8 4h28v6M28 4v10M20 4v8" stroke="#e9b544" stroke-width="5" stroke-linecap="round"/></g></g>
    <path d="M22 168h76l-8 52H30Z" fill="#2d3236" stroke="${K}" stroke-width="2.5"/><ellipse cx="60" cy="168" rx="46" ry="9" fill="#3d4449" stroke="${K}" stroke-width="2.5"/><rect x="28" y="194" width="64" height="8" fill="#b23a48"/>
    <g class="spark">${[[30, 120], [96, 110], [62, 96], [20, 150]].map(([x, y], i) => `<path class="sp sp${i}" d="M${x} ${y - 7}v14M${x - 7} ${y}h14" stroke="#e9b544" stroke-width="2.5" stroke-linecap="round"/>`).join('')}</g>`,
  friends: () => `<g class="buddy"><image href="${IMG.base}" x="0" y="96" width="120" height="120" transform="matrix(-1 0 0 1 120 0)"/></g>
    <g class="box"><rect x="-14" y="-12" width="28" height="24" fill="#d9a066" stroke="${K}" stroke-width="2"/><path d="M-14 -4h28M0 -12v24" stroke="#a8743d" stroke-width="2"/></g>`,
  sleep: () => `<path d="M0 226q160 -14 320 0" stroke="#d7ddd8" stroke-width="3" fill="none"/>`,
  astro: () => `<g class="stars">${[[20, 30], [70, 80], [40, 170], [300, 40], [290, 190], [110, 20], [16, 220]].map(([x, y], i) => `<path class="st st${i % 3}" d="M${x} ${y - 6}l2 4 4 2 -4 2 -2 4 -2 -4 -4 -2 4 -2Z" fill="#e9b544"/>`).join('')}</g>`
};
const OVER = {   // วาดทับแมว
  astro: () => `<circle cx="196" cy="96" r="66" fill="rgba(200,230,250,.28)" stroke="${K}" stroke-width="3"/><path d="M160 60q18 -18 40 -14" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>`,
  friends: () => '',
  magic: () => `<g class="wand"><path d="M118 58l-34 60" stroke="${K}" stroke-width="6" stroke-linecap="round"/><path d="M90 106l-6 12" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>`
};
const ACC = {
  santa: () => `<g class="acc"><path d="M162 70q30 -40 64 -6l-2 10q-30 -16 -60 4Z" fill="#d9363e" stroke="${K}" stroke-width="2.5"/><path d="M222 66q20 -6 28 18" fill="none" stroke="#d9363e" stroke-width="10" stroke-linecap="round"/><circle cx="252" cy="88" r="8" fill="#fff" stroke="${K}" stroke-width="2"/><path d="M160 76q32 -16 66 -4" stroke="#fff" stroke-width="10" stroke-linecap="round" fill="none"/></g>`,
  angpao: () => `<g class="acc env"><rect x="254" y="138" width="34" height="46" rx="3" fill="#d9363e" stroke="${K}" stroke-width="2.5"/><path d="M254 150l17 10 17 -10" fill="none" stroke="#9e1f27" stroke-width="2"/><circle cx="271" cy="166" r="7" fill="#e9b544" stroke="${K}" stroke-width="1.5"/></g>`,
  water: () => `<g class="acc"><path d="M248 164h34v-8h10v18h-26l-4 14h-10Z" fill="#5aa9e6" stroke="${K}" stroke-width="2.5"/><g class="jet">${[0, 1, 2, 3].map(i => `<circle class="jd jd${i}" cx="300" cy="162" r="4" fill="#9fd0ec" stroke="${K}" stroke-width="1"/>`).join('')}</g></g>`
};

function html(pose, o) {
  o = o || {};
  pose = SCENE[pose] ? pose : 'wave';
  const acc = o.acc === undefined ? season() : o.acc;
  const img = pose === 'sleep' ? IMG.sleep : IMG.base;
  const catX = pose === 'friends' ? 140 : 100;
  return `<div class="mkc p-${pose}${o.small ? ' sm' : ''}${o.xs ? ' xs' : ''}"${o.calm ? ' data-calm="1" aria-hidden="true"' : ' role="status"'} data-pose="${pose}" data-t0="${Date.now()}" data-sc="${img}">
  <svg viewBox="0 0 320 244" aria-hidden="true" focusable="false"><defs><filter id="mkb" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter></defs>
  <g class="aura" filter="url(#mkb)"><ellipse cx="198" cy="128" rx="98" ry="110" fill="#f7c948"/><ellipse class="a2" cx="198" cy="110" rx="70" ry="110" fill="#fff1a8"/></g>
  ${SCENE[pose]()}
  <ellipse class="sh" cx="${catX + 98}" cy="226" rx="64" ry="7" fill="rgba(0,0,0,.12)"/>
  <g class="cat"><image class="ci" href="${img}" x="${catX}" y="24" width="196" height="196"/></g>
  ${OVER[pose] ? OVER[pose]() : ''}${acc && ACC[acc] && pose !== 'astro' ? ACC[acc]() : ''}
  <g class="orb">${coin(198, 4, 10)}${coin(320 - 24, 150, 9)}${coin(96, 170, 9)}</g>
  <g class="bolt"><path d="M100 40l12 18h-10l12 20" stroke="#f7c948" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M298 70l-12 16h10l-12 20" stroke="#f7c948" stroke-width="4" fill="none" stroke-linecap="round"/></g>
  </svg><div class="say"><span>${o.say || SAY[pose][0]}</span></div></div>`;
}

/* ทุก 0.8 วิ: เปลี่ยนข้อความ + ขั้นพลัง */
setInterval(() => document.querySelectorAll('.mkc').forEach(el => {
  if (!el.isConnected) return;
  const t = Date.now() - (Number(el.dataset.t0) || Date.now()), pose = el.dataset.pose;
  const st = el.dataset.calm ? 1 : t >= 6000 ? 3 : t >= 3000 ? 2 : 1;
  if (String(st) !== el.dataset.st) {
    el.dataset.st = st; el.classList.toggle('s2', st >= 2); el.classList.toggle('s3', st >= 3);
    const im = el.querySelector('.ci'); if (im) im.setAttribute('href', st >= 3 ? IMG.gold : el.dataset.sc);
  }
  const i = (Number(el.dataset.i) || 0) + 1; el.dataset.i = i;
  if (i % 2) return;   // ข้อความเปลี่ยนทุก 1.6 วิ
  const L = st >= 2 && pose !== 'astro' ? (st === 2 ? [POWER[0], SAY[pose][(i / 2) % 3]] : POWER.slice(1).concat(t > 12000 ? ['เน็ตช้ามากเลย ลองเช็กสัญญาณดูนะ…'] : [])) : SAY[pose];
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
.mkc .cat{transform-origin:50% 95%;animation:mkcSway 1.6s ease-in-out infinite}
@keyframes mkcSway{50%{transform:rotate(-3deg)}}
.mkc .aura,.mkc .orb,.mkc .bolt{opacity:0;transition:opacity .5s}
.mkc.s2 .ci{filter:drop-shadow(0 0 6px #f7c948) drop-shadow(0 0 14px rgba(247,201,72,.7))}
.mkc.s2 .orb{opacity:1;transform-box:view-box;transform-origin:198px 128px;animation:mkcOrb 2.4s linear infinite}
@keyframes mkcOrb{to{transform:rotate(360deg)}}
.mkc.s3 .aura{opacity:.85;transform-origin:50% 90%;animation:mkcAura .5s ease-in-out infinite alternate}
.mkc.s3 .a2{transform-origin:50% 100%;animation:mkcAura .35s ease-in-out infinite alternate-reverse}
@keyframes mkcAura{from{transform:scale(.94,.9)}to{transform:scale(1.04,1.08)}}
.mkc.s3 .bolt{opacity:1;animation:mkcBolt .6s steps(2) infinite}
@keyframes mkcBolt{50%{opacity:0}}
.mkc.s3 .cat{animation:mkcShake .12s linear infinite}
@keyframes mkcShake{25%{transform:translate(1px,-1px)}75%{transform:translate(-1px,1px)}}
.mkc.s3 .orb{animation-duration:1.1s}
/* กวัก */
.p-wave .fall g{opacity:0;animation:mkcFall 1.6s cubic-bezier(.5,0,.75,.4) infinite}
.p-wave .fall .c2{animation-delay:.55s}.p-wave .fall .c3{animation-delay:1.1s}
@keyframes mkcFall{0%{opacity:0;transform:translateY(0)}15%{opacity:1}85%{opacity:1}100%{opacity:0;transform:translateY(200px)}}
/* ตกปลา */
.p-fish .cat{animation:none}
.p-fish .hook{animation:mkcHook 3s ease-in-out infinite}
.p-fish .line{transform-origin:50% 0;animation:mkcLine 3s ease-in-out infinite}
.p-fish .bob{animation:mkcBob 3s ease-in-out infinite}
.p-fish .prize,.p-fish .boot{opacity:0;animation:mkcPrize 3s ease-in-out infinite}
.p-fish .boot{animation-name:none}
.p-fish.gotboot .prize{animation-name:none}.p-fish.gotboot .boot{animation-name:mkcPrize}
@keyframes mkcLine{0%,55%{transform:scaleY(1)}75%,85%{transform:scaleY(.25)}100%{transform:scaleY(1)}}
@keyframes mkcBob{0%,10%,30%,50%{transform:translateY(0)}20%,40%{transform:translateY(4px)}55%{transform:translateY(8px)}75%,85%{transform:translateY(-130px)}100%{transform:translateY(0)}}
@keyframes mkcPrize{0%,58%{opacity:0}66%,88%{opacity:1}100%{opacity:0}}
@keyframes mkcHook{}
.p-fish .water{animation:mkcWave 2s ease-in-out infinite alternate}
@keyframes mkcWave{to{transform:translateX(-8px)}}
.p-fish .drop{opacity:0}
/* กระปุก */
.p-piggy .pig{transform-origin:50% 100%;animation:mkcPig 9s ease-in-out infinite}
@keyframes mkcPig{0%{transform:scale(.86)}100%{transform:scale(1.08)}}
.p-piggy .toss{animation:mkcToss 1.5s cubic-bezier(.4,0,.6,1) infinite}
@keyframes mkcToss{0%{transform:translate(0,0);opacity:0}10%{opacity:1}50%{transform:translate(-30px,-40px)}85%{transform:translate(-60px,70px);opacity:1}100%{transform:translate(-60px,80px);opacity:0}}
/* เครื่องคิดเลข */
.p-calc .cat{animation-duration:.8s}
.p-calc .k{animation:mkcKey .8s steps(1) infinite}
.p-calc .k1{animation-delay:.16s}.p-calc .k2{animation-delay:.32s}.p-calc .k3{animation-delay:.48s}.p-calc .k4{animation-delay:.64s}
@keyframes mkcKey{0%{fill:#f7c948}20%{fill:#e8ece9}}
.p-calc .rcpt{transform-origin:50% 100%;animation:mkcRcpt 3s ease-out infinite}
@keyframes mkcRcpt{0%{transform:scaleY(.1)}80%{transform:scaleY(1)}100%{transform:scaleY(1)}}
.p-calc .num{animation:mkcBlink .4s steps(2) infinite}
@keyframes mkcBlink{50%{opacity:.4}}
/* จรวด */
.p-rocket svg>g:not(.aura):not(.orb):not(.bolt),.p-rocket svg>path,.p-rocket svg>circle{animation:mkcFly 1.2s ease-in-out infinite alternate}
@keyframes mkcFly{to{transform:translateY(-14px)}}
.p-rocket .cat{animation:mkcFly 1.2s ease-in-out infinite alternate}
.p-rocket .flame{transform-origin:50% 0;animation:mkcFlame .18s linear infinite alternate,mkcFly 1.2s ease-in-out infinite alternate}
@keyframes mkcFlame{to{transform:scaleY(1.35)}}
.p-rocket .trail g{opacity:0;animation:mkcTrail 1.2s linear infinite}
.p-rocket .trail .t2{animation-delay:.4s}.p-rocket .trail .t3{animation-delay:.8s}
@keyframes mkcTrail{0%{opacity:1;transform:translateY(0)}100%{opacity:0;transform:translateY(30px)}}
.p-rocket .sh{animation:none}
/* นักสืบ */
.p-detective .glass{animation:mkcScan 3.5s ease-in-out infinite}
@keyframes mkcScan{0%{transform:translate(0,0)}25%{transform:translate(14px,36px)}50%{transform:translate(-4px,72px)}75%{transform:translate(16px,104px)}100%{transform:translate(0,0)}}
.p-detective .ln{animation:mkcLn 3.5s infinite}
${[0, 1, 2, 3, 4, 5, 6].map(i => `.p-detective .ln${i}{animation-delay:${(i * 0.5).toFixed(1)}s}`).join('')}
@keyframes mkcLn{0%,12%{stroke:#e9b544}20%{stroke:#b9bfba}}
/* มายากล */
.p-magic .wand{transform-origin:100% 0;animation:mkcWand 2.4s ease-in-out infinite}
@keyframes mkcWand{0%,15%{transform:rotate(0)}25%{transform:rotate(-14deg)}35%{transform:rotate(6deg)}45%{transform:rotate(0)}}
.p-magic .pop{opacity:0;animation:mkcPop 2.4s cubic-bezier(.3,1.4,.5,1) infinite}
@keyframes mkcPop{0%,20%{opacity:0;transform:translateY(30px) rotate(-20deg)}45%,80%{opacity:1;transform:translateY(-50px) rotate(10deg)}100%{opacity:0;transform:translateY(-50px) rotate(10deg)}}
.p-magic .sp{transform-origin:50% 50%;opacity:0;animation:mkcSp 2.4s infinite}
.p-magic .sp1{animation-delay:.3s}.p-magic .sp2{animation-delay:.6s}.p-magic .sp3{animation-delay:.9s}
@keyframes mkcSp{40%{opacity:0;transform:scale(.3)}55%{opacity:1;transform:scale(1.2) rotate(45deg)}75%{opacity:0}}
/* เพื่อน */
.p-friends .box{animation:mkcBox 2.4s ease-in-out infinite}
@keyframes mkcBox{0%,10%{transform:translate(206px,150px)}45%,60%{transform:translate(90px,150px)}50%{transform:translate(148px,80px)}100%{transform:translate(206px,150px)}}
.p-friends .box{offset-path:none}
.p-friends .buddy{transform-origin:50% 100%;animation:mkcSway 1.6s ease-in-out infinite reverse}
/* ง่วง */
.p-sleep .cat{animation:mkcBreath 3s ease-in-out infinite}
@keyframes mkcBreath{50%{transform:scale(1.02,.98)}}
.p-sleep .z{opacity:0;animation:mkcZ 3s ease-out infinite}
.p-sleep .z2{animation-delay:1s}.p-sleep .z3{animation-delay:2s}
@keyframes mkcZ{0%{opacity:0;transform:translate(0,10px)}30%{opacity:1}100%{opacity:0;transform:translate(14px,-20px)}}
/* อวกาศ */
.p-astro svg>g.cat,.p-astro svg>circle,.p-astro svg>path,.p-astro svg>rect{animation:mkcFloat 4s ease-in-out infinite}
@keyframes mkcFloat{50%{transform:translateY(-12px) rotate(-3deg)}}
.p-astro .st{transform-origin:50% 50%;animation:mkcTw 1.5s ease-in-out infinite}
.p-astro .st1{animation-delay:.5s}.p-astro .st2{animation-delay:1s}
@keyframes mkcTw{50%{opacity:.2;transform:scale(.5)}}
/* ของตามเทศกาล */
.mkc .env{transform-origin:50% 100%;animation:mkcSway 1.2s ease-in-out infinite}
.mkc .jd{opacity:0;animation:mkcJet 1s linear infinite}
.mkc .jd1{animation-delay:.25s}.mkc .jd2{animation-delay:.5s}.mkc .jd3{animation-delay:.75s}
@keyframes mkcJet{0%{opacity:1;transform:translate(0,0)}100%{opacity:0;transform:translate(26px,30px)}}
/* เต็มจอ + ฉลอง */
.mkc-ov{position:fixed;inset:0;z-index:90;display:grid;place-items:center;background:var(--bg,#eff2ee);transition:opacity .3s}
.mkc-ov.out{opacity:0;pointer-events:none}
.mkc-rain{position:fixed;inset:0;z-index:120;pointer-events:none;overflow:hidden}
.mkc-rain i{position:absolute;top:-40px;width:30px;height:30px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#f7d27a,#e0a63a 60%,#b9821f);border:2px solid #1c1f1c;display:grid;place-items:center;font:700 16px Anuphan,sans-serif;font-style:normal;color:#1c1f1c;animation:mkcRain 2s cubic-bezier(.4,0,.8,.6) forwards}
@keyframes mkcRain{to{transform:translateY(110vh) rotate(var(--r))}}
@media (prefers-color-scheme: dark){.mkc .sh{fill:rgba(255,255,255,.08)}}
@media (prefers-reduced-motion: reduce){.mkc *,.mkc-rain i{animation:none!important}.mkc .orb,.mkc .bolt,.mkc .aura{display:none}.mkc .prize,.mkc .pop{opacity:1}}
`;
const st = document.createElement('style'); st.id = 'mkcCss'; st.textContent = CSS;
(document.head || document.documentElement).appendChild(st);

window.MKCat = { html: (p, o) => html(pick(p, o), o), raw: html, pick, ding, rain, overlay, season, soundOn };
})();
