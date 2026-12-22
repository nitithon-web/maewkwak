/* 🎊 แมวกวักจับฉลาก (กินไหนดี) — ฉากสุ่ม 6 แบบ แต่ละแบบมีสถานที่ของตัวเอง (v225 วาดใหม่ทั้งชุด)
 * slot คาสิโนนีออน 3 รีล · wheel ละครสัตว์ วงล้อ + อุ้งเท้าชี้ (ช่องที่ได้อ่านแนวนอนพอดี) · gacha ร้านของเล่น · box งานวัดกลางวัน · lights ตลาดนัดกลางคืน · ang ตรุษจีน
 * EatFX.play(style, items[{n,e}], win, {title, how}) → Promise (ปิดเมื่อกด "เยี่ยม!" หรือ 9 วิ)
 * ผลมาจากหลังบ้านเสมอ (win) · ฉากแค่แสดง · style ว่าง/'auto' = แมวเลือกให้ · ลดการเคลื่อนไหว = ข้ามไปประกาศผล
 * เวทีวาดที่ 360×420 แล้วย่อ/ขยายทั้งก้อนตามจอ (.rf-st) · โหลดตอนใช้ (hk.js eatFx()) · ห้ามใส่ใน hk.html
 * แมวจับของแบบนิ้วคนไม่ได้: กระดาษ/ของ "ติดอุ้งเท้า" มาเท่านั้น */
(function () {
  const STY = [['slot', '🎰', 'สล็อตแมวกวัก'], ['wheel', '🎡', 'วงล้อนำโชค'], ['gacha', '🥚', 'ตู้กาชาปอง'], ['box', '📦', 'กล่องจับฉลาก'], ['lights', '💡', 'ไฟวิ่งตลาดนัด'], ['ang', '🧧', 'ซองแดงนำโชค']];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const rnd = (a, b) => a + Math.random() * (b - a), ri = n => Math.floor(Math.random() * n);
  const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const INK = '#2a1712', FONT = 'Anuphan,"IBM Plex Sans Thai",sans-serif';
  /** เดินเฟรมจนครบ ms (หยุดเองเมื่อฉากถูกถอด) */
  const run = (el, ms, f) => new Promise(ok => { const t0 = performance.now(); const s = now => { const t = Math.min(1, Math.max(0, (now - t0) / ms)); f(t); if (t < 1 && el.isConnected) requestAnimationFrame(s); else ok(); }; requestAnimationFrame(s); });
  const go = (el, kf, ms, o) => el.animate(kf, Object.assign({ duration: ms, fill: 'forwards', easing: 'ease' }, o || {})).finished.catch(() => {});
  const back = t => { const c = 1.4; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
  let cx = null;
  /** วัดความกว้างจริง แล้วลดขนาด/ตัดชื่อให้พอดี (สระ-วรรณยุกต์ไทยไม่กินที่ นับตัวอักษรไม่ได้) */
  function fit(t, max, big, min) {
    cx = cx || document.createElement('canvas').getContext('2d'); t = String(t);
    for (let s = big; s >= min; s--) { cx.font = `700 ${s}px ${FONT}`; if (cx.measureText(t).width <= max) return { t, s }; }
    let g = window.Intl && Intl.Segmenter ? [...new Intl.Segmenter('th', { granularity: 'grapheme' }).segment(t)].map(x => x.segment) : [...t];
    while (g.length > 1 && cx.measureText(g.join('') + '…').width > max) g.pop();
    return { t: g.join('') + '…', s: min };
  }
  /** ชื่อยาว = 2 บรรทัด ตัดตรงรอยต่อคำ (ไม่ตัดกลางคำไทย) */
  function two(t, max, big, min) {
    const one = fit(t, max, big, min); if (one.s >= Math.min(big, 15) && one.t === t) return { s: one.s, ls: [one.t] };
    let ws; try { ws = [...new Intl.Segmenter('th', { granularity: 'word' }).segment(t)].map(x => x.segment); } catch (e) { ws = t.split(/(?<= )/); }
    let best = null; for (let i = 1; i < ws.length; i++) { if (/^[\/)·,\s]/.test(ws[i])) continue; const a = fit(ws.slice(0, i).join('').trim(), max, big, min), b = fit(ws.slice(i).join('').trim(), max, big, min), k = Math.min(a.s, b.s) - ((a.t + b.t).includes('…') ? 20 : 0) + (/[\s\/]$/.test(ws[i - 1]) ? 7 : 0); if (!best || k > best.k) best = { k, s: Math.min(a.s, b.s), ls: [a.t, b.t] }; }
    return best && best.k > one.s - (one.t === t ? 0 : 20) ? best : { s: one.s, ls: [one.t] };
  }
  const PRINT = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}"><ellipse cx="0" cy="5" rx="8" ry="6.5"/><ellipse cx="-9" cy="-3" rx="3.2" ry="4.4" transform="rotate(-24 -9 -3)"/><ellipse cx="-3.6" cy="-8" rx="3.3" ry="4.6"/><ellipse cx="3.6" cy="-8" rx="3.3" ry="4.6"/><ellipse cx="9" cy="-3" rx="3.2" ry="4.4" transform="rotate(24 9 -3)"/></g>`;
  /** แขนแมวขาว อุ้งเท้าอยู่ปลายล่าง (หลังมือ) · palm = เห็นฝ่าเท้าชมพู */
  const ARM = (h, palm) => `<svg class="rf-arm" width="84" height="${h}" viewBox="0 0 84 ${h}"><path d="M20 0V${h - 52}C6 ${h - 44} 4 ${h - 8} 24 ${h - 5}C32 ${h} 52 ${h} 60 ${h - 5}C80 ${h - 8} 78 ${h - 44} 64 ${h - 52}V0Z" fill="#fffdf7" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M22 ${h - 150}q14 10 40 2v26q-22 10-40-2z" fill="#f2a043"/>
    ${palm ? `<ellipse cx="42" cy="${h - 26}" rx="13" ry="10" fill="#f6a5a8"/><circle cx="22" cy="${h - 26}" r="5" fill="#f6a5a8"/><circle cx="62" cy="${h - 26}" r="5" fill="#f6a5a8"/><circle cx="33" cy="${h - 12}" r="4.6" fill="#f6a5a8"/><circle cx="51" cy="${h - 12}" r="4.6" fill="#f6a5a8"/>` : `<path d="M33 ${h - 6}v-15M51 ${h - 6}v-15" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/>`}</svg>`;
  const CAPC = ['#ff6b6b', '#ffc23d', '#4aa8ff', '#45c98a', '#b07cf0', '#ff944d'];
  const CSS = `
.rf{position:fixed;inset:0;z-index:9999;overflow:hidden;color:var(--fg,#fff);font-family:${FONT};background:var(--bg);animation:rfIn .3s ease;-webkit-user-select:none;user-select:none}
@keyframes rfIn{from{opacity:0}}
.rf-bg{position:absolute;inset:0;overflow:hidden}.rf-bg svg{position:absolute;left:0;width:100%}
.rf-in{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:max(14px,env(safe-area-inset-top)) 0 max(14px,env(safe-area-inset-bottom));text-align:center}
.rf-h{font-size:22px;font-weight:700;line-height:1.35;color:var(--tt,#ffd76a);max-width:88vw;position:relative;z-index:3;margin-bottom:8px}
.rf-sub{font-size:14px;opacity:.88}
.rf-say{font-size:16px;font-weight:600;min-height:26px;color:var(--tt,#ffd76a)}
.rf-hold{position:relative;flex:none}.rf-st{position:absolute;left:0;top:0;width:360px;height:420px;transform-origin:0 0}
.rf-st>*{position:absolute}.rf-st svg{overflow:visible;display:block}
.rf-skip{position:absolute;right:12px;top:max(10px,env(safe-area-inset-top));z-index:9;background:rgba(0,0,0,.38);color:#fff;border:0;border-radius:999px;padding:0 16px;font:600 14px ${FONT};min-height:44px;cursor:pointer}
.rf .eat-ic{width:44px;height:44px;border-radius:13px;display:inline-grid;place-items:center;flex:none;background:color-mix(in srgb,var(--c) 16%,#fffaf0);color:var(--c);box-shadow:none}
.rf .eat-ic svg{width:29px;height:29px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;display:block;overflow:visible;position:static}
@keyframes rfB{50%{opacity:.25}}
.rf-bl{animation:rfB .9s steps(1) infinite}.rf-bl.o{animation-delay:-.45s}
/* 🎰 */
.t-slot{--bg:radial-gradient(120% 70% at 50% 42%,#5b2a9d,#26104f 62%,#150830);--tt:#ffe27a}
.sl-rays{position:absolute;left:50%;top:46%;width:190vmax;height:190vmax;margin:-95vmax;background:repeating-conic-gradient(rgba(255,120,220,.13) 0 9deg,transparent 9deg 18deg);animation:rfSp 40s linear infinite}
@keyframes rfSp{to{transform:rotate(360deg)}}
.sl-w{top:134px;width:86px;height:124px;border-radius:12px;overflow:hidden;background:#fffaf0;border:4px solid ${INK};box-sizing:border-box}
.sl-w::after{content:'';position:absolute;inset:0;border-radius:8px;box-shadow:inset 0 16px 14px -8px rgba(42,23,18,.5),inset 0 -16px 14px -8px rgba(42,23,18,.5)}
.sl-w.hit{animation:slHit .3s ease 4 alternate}@keyframes slHit{to{background:#ffe27a}}
.sl-c{height:116px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;color:${INK};font-weight:700;line-height:1.2;white-space:nowrap}
.sl-name{left:36px;top:286px;width:272px;height:46px;border-radius:10px;background:#1c0b3d;border:3px solid ${INK};box-sizing:border-box;display:grid;place-items:center;color:#ffe27a;font-weight:700;font-size:18px}
/* 🎡 */
.t-wheel{--bg:linear-gradient(#7d1416,#4d0a0d);--tt:#ffe08a}
.wh-cur{position:absolute;top:0;bottom:0;width:30%;background:repeating-linear-gradient(90deg,#a81b1e 0 16px,#c92a2c 16px 30px,#8c1417 30px 40px)}
.wh-cur.l{left:0;border-radius:0 0 90% 0/0 0 45% 0}.wh-cur.r{right:0;border-radius:0 0 0 90%/0 0 0 45%}
/* 🥚 */
.t-gacha{--bg:linear-gradient(#bfe9e2 0 72%,#f5cf9e 72%);--tt:#2f5d58;--fg:#2f5d58}
.gc-wall{position:absolute;left:0;right:0;top:0;height:72%;background:repeating-linear-gradient(90deg,rgba(255,255,255,.4) 0 26px,transparent 26px 52px);border-bottom:10px solid #fffaf0}
/* 📦 */
.t-box{--bg:linear-gradient(#8fd0f5,#d9f1fb 58%,#86c26b 58%,#6cab55);--tt:#a3262b;--fg:#3b2a20}
.bx-p{padding:5px 11px;border-radius:5px;border:2px solid ${INK};color:${INK};font-weight:700;font-size:15px;white-space:nowrap;line-height:1.35}
.bx-slip{left:80px;top:150px;width:200px;height:96px;background:#fffaf0;border:3px solid ${INK};border-radius:8px;display:grid;place-items:center;color:${INK};font-weight:700;box-sizing:border-box}
/* 💡 */
.t-lights{--bg:linear-gradient(#101c3f,#1f3566 60%,#2b2438 60%,#1c1726);--tt:#ffd98a}
.lt-g{left:6px;top:0;width:348px;display:grid;grid-template-columns:repeat(3,1fr);gap:10px 9px}
.lt-s{height:92px;border-radius:10px;border:3px solid #0b1128;background:#33405f;color:#93a0bf;overflow:hidden;display:flex;flex-direction:column;align-items:center;font-weight:700;line-height:1.2;white-space:nowrap;position:relative;box-sizing:border-box}
.lt-s::before{content:'';flex:none;width:100%;height:16px;background:repeating-linear-gradient(90deg,var(--a) 0 14px,#e8e2d2 14px 28px);filter:brightness(.45);border-bottom:3px solid #0b1128}
.lt-s .eat-ic{width:34px;height:34px;margin:5px 0 3px;border-radius:10px;filter:brightness(.5) saturate(.6)}.lt-s .eat-ic svg{width:23px;height:23px}
.lt-s.on{background:#fff3cf;color:${INK};box-shadow:0 0 0 3px #ffd34d,0 0 26px 6px rgba(255,196,60,.75);z-index:2}
.lt-s.on::before,.lt-s.on .eat-ic{filter:none}.lt-s.off{opacity:.28}
/* 🧧 */
.t-ang{--bg:radial-gradient(90% 60% at 50% 45%,#d9352b,#a5161a 70%,#861013);--tt:#ffe08a}
.an-e{left:0;top:0;width:92px;height:128px}
.an-card{left:70px;top:120px;width:220px;height:120px;background:linear-gradient(#fff6d6,#ffe08a);border:4px solid ${INK};border-radius:12px;box-sizing:border-box}
/* 🎉 */
.rf-rv{position:relative;display:flex;flex-direction:column;align-items:center;padding:0 16px}
.rf-ray{position:absolute;left:50%;top:44%;width:180vmax;height:180vmax;margin:-90vmax;background:repeating-conic-gradient(rgba(255,240,180,.2) 0 10deg,transparent 10deg 20deg);animation:rfSp 26s linear infinite}
.rf-cat{width:132px;height:132px;margin-bottom:-20px;position:relative;z-index:2;animation:rfUp .6s .15s cubic-bezier(.3,1.5,.5,1) both}
@keyframes rfUp{from{transform:translateY(70px) scale(.7);opacity:0}}
.rf-card{position:relative;z-index:3;background:#fffaf0;color:${INK};border:4px solid ${INK};border-radius:24px;padding:22px 26px 20px;min-width:230px;max-width:min(84vw,340px);box-sizing:border-box;box-shadow:0 8px 0 rgba(42,23,18,.35);animation:rfPop .5s cubic-bezier(.3,1.6,.5,1) both}
@keyframes rfPop{from{transform:scale(.4);opacity:0}}
.rf-card .k{font-size:15px;font-weight:600;color:#a3262b}.rf-card .eat-ic{width:84px;height:84px;border-radius:24px;margin:10px 0 8px}.rf-card .eat-ic svg{width:56px;height:56px;stroke-width:2}
.rf-card .n{font-size:30px;font-weight:700;line-height:1.3;overflow-wrap:anywhere}
.rf-ok{position:relative;z-index:3;margin-top:22px;background:#ffd34d;color:${INK};border:3px solid ${INK};border-radius:999px;padding:0 38px;font:700 17px ${FONT};min-height:52px;box-shadow:0 5px 0 ${INK};cursor:pointer}
.rf-ok:active{transform:translateY(4px);box-shadow:0 1px 0 ${INK}}
.rf-conf{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
@media (prefers-reduced-motion:reduce){.rf,.rf *{animation:none!important;transition:none!important}}
`;
  function inject() { if (document.getElementById('rfcss')) return; const s = document.createElement('style'); s.id = 'rfcss'; s.textContent = CSS; document.head.appendChild(s); }
  /** เลือกไม่เกิน max ตัวเลือก (มีผู้ชนะเสมอ) สลับลำดับ → {list, wi} */
  function pick(items, w, max) {
    const mix = a => { for (let i = a.length - 1; i > 0; i--) { const j = ri(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    let idx = items.map((x, i) => i);
    if (idx.length > max) idx = mix(idx.filter(i => i !== w)).slice(0, max - 1).concat([w]);
    mix(idx); return { list: idx.map(i => items[i]), wi: idx.indexOf(w) };
  }
  const nm = (x, max, big, min) => { const f = two(x.n, max, big, min); return `<span style="font-size:${f.s}px">${f.ls.map(esc).join('<br>')}</span>`; };

  /* ---------- ฉากหลังเต็มจอ ---------- */
  const flags = (y, cs) => `<svg viewBox="0 0 390 70" style="top:${y}px" preserveAspectRatio="none" height="70"><path d="M-5 6Q195 62 395 6" fill="none" stroke="${INK}" stroke-width="2.5"/>${Array.from({ length: 11 }, (_, i) => { const t = (i + .5) / 11, x = t * 390, y0 = 6 + 56 * 2 * t * (1 - t); return `<path d="M${x - 13} ${y0 - 1}h26l-13 25z" fill="${cs[i % cs.length]}" stroke="${INK}" stroke-width="2"/>`; }).join('')}</svg>`;
  const string = (y, c) => `<svg viewBox="0 0 390 60" style="top:${y}px" height="60" preserveAspectRatio="none"><path d="M-5 4Q98 48 195 14T395 4" fill="none" stroke="#0b1128" stroke-width="2.5"/>${Array.from({ length: 13 }, (_, i) => { const x = 12 + i * 30.5, y0 = 14 + 14 * Math.sin(x / 195 * Math.PI); return `<g class="rf-bl ${i % 2 ? 'o' : ''}"><circle cx="${x}" cy="${y0 + 9}" r="11" fill="${c[i % c.length]}" opacity=".25"/><circle cx="${x}" cy="${y0 + 9}" r="5.5" fill="${c[i % c.length]}"/></g>`; }).join('')}</svg>`;
  const lantern = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0-60V-26" stroke="#ffd34d" stroke-width="3"/><ellipse rx="30" ry="25" fill="#f0483c" stroke="${INK}" stroke-width="3"/><path d="M-11-23q-9 23 0 46M11-23q9 23 0 46" fill="none" stroke="#a5161a" stroke-width="3"/><rect x="-14" y="-29" width="28" height="8" rx="3" fill="#ffd34d" stroke="${INK}" stroke-width="2.5"/><rect x="-14" y="21" width="28" height="8" rx="3" fill="#ffd34d" stroke="${INK}" stroke-width="2.5"/><path d="M0 29v20M-6 29v14M6 29v14" stroke="#ffd34d" stroke-width="3" stroke-linecap="round"/></g>`;
  const BG = {
    slot: () => `<div class="sl-rays"></div>`,
    wheel: () => `<div class="wh-cur l"></div><div class="wh-cur r"></div><svg viewBox="0 0 390 60" height="60" preserveAspectRatio="none" style="top:0">${Array.from({ length: 7 }, (_, i) => `<path d="M${i * 56 - 2} 0h60v18a30 30 0 0 1-60 0z" fill="${i % 2 ? '#ffe9b0' : '#d8342f'}" stroke="${INK}" stroke-width="2.5"/>`).join('')}</svg>`,
    gacha: () => `<div class="gc-wall"></div>`,
    box: () => flags(-4, ['#e8483f', '#ffc93d', '#3f8fe0', '#4fb76b']) + `<svg viewBox="0 0 390 90" height="90" preserveAspectRatio="xMidYMax slice" style="top:calc(58% - 88px)"><path d="M10 90V52l34-26 34 26v38zM300 90V44l42-30 42 30v46z" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M2 56 44 20l42 36zM290 50 342 8l52 42z" fill="#e8483f" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M44 20v-14M342 8V-6" stroke="${INK}" stroke-width="3"/><path d="M44 6h16l-5 5 5 5H44z" fill="#ffc93d" stroke="${INK}" stroke-width="2"/></svg>`,
    lights: () => string(4, ['#ffd34d', '#ff8a5c', '#7fd6ff']) + `<svg viewBox="0 0 390 120" height="120" preserveAspectRatio="xMidYMax slice" style="top:calc(60% - 118px)" fill="#16254d"><path d="M0 120V50h40V28h46v40h30V40h52v80zM190 120V60h44V20h40v46h26V44h50v30h40v46z"/><g fill="#ffd98a" opacity=".55"><path d="M50 40h8v8h-8zM68 40h8v8h-8zM128 54h8v8h-8zM246 32h8v8h-8zM258 50h8v8h-8zM312 56h8v8h-8zM330 74h8v8h-8z"/></g></svg>`,
    ang: () => `<svg viewBox="0 0 390 130" height="130" preserveAspectRatio="xMidYMin meet" style="top:-6px">${lantern(48, 62, .95)}${lantern(342, 62, .95)}${lantern(112, 36, .55)}${lantern(278, 36, .55)}</svg><svg viewBox="0 0 390 80" height="80" preserveAspectRatio="none" style="bottom:0"><path d="M0 80V46q20-26 44-8 20-30 50-8 24-22 48 4 26-26 54 0 24-24 50-2 26-20 48 4 26-22 50 2 24-14 46 6v36z" fill="#ffd34d" opacity=".9"/><path d="M0 80V60q26-20 50-4 26-22 52 0 28-20 56 0 28-20 56 2 26-20 54 0 28-18 54 2 34-18 68 4v16z" fill="#f2a92d"/></svg>`
  };

  /* ---------- เครื่อง/ของในฉาก ---------- */
  const SCENES = {
    async slot(st, items, w, say) {
      const bulb = (x, y, i) => `<circle class="rf-bl ${i % 2 ? 'o' : ''}" cx="${x}" cy="${y}" r="5.5" fill="#fff3b0" stroke="${INK}" stroke-width="2"/>`;
      st.innerHTML = `<img src="jod.png?v=3" alt="" style="left:122px;top:-22px;width:100px;height:100px">
        <svg width="360" height="420" viewBox="0 0 360 420"><path d="M44 70Q172 34 300 70V118H44Z" fill="#ff5fa8" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>${Array.from({ length: 9 }, (_, i) => bulb(60 + i * 28, 78 - 12 * Math.sin((i + .5) / 9 * Math.PI) , i)).join('')}<text x="172" y="106" text-anchor="middle" font-size="22" font-weight="700" fill="#fff" stroke="${INK}" stroke-width="4" paint-order="stroke" font-family='${FONT}'>แมวกวักแจ็กพอต</text>
        <rect x="24" y="114" width="296" height="232" rx="18" fill="#ffc93d" stroke="${INK}" stroke-width="5"/><rect x="30" y="124" width="284" height="146" rx="14" fill="#d23c86" stroke="${INK}" stroke-width="4"/><path d="M12 346h320l12 44H0z" fill="#7a3cc9" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><rect x="104" y="358" width="136" height="20" rx="9" fill="#2b1157" stroke="${INK}" stroke-width="4"/>
        <g class="lv" style="transform-origin:334px 250px"><path d="M334 250V160" stroke="${INK}" stroke-width="15" stroke-linecap="round"/><path d="M334 250V160" stroke="#d8dce6" stroke-width="7" stroke-linecap="round"/><circle cx="334" cy="150" r="18" fill="#ff4d4d" stroke="${INK}" stroke-width="4"/><circle cx="328" cy="144" r="5" fill="#fff" opacity=".7"/></g><rect x="318" y="234" width="30" height="42" rx="9" fill="#8d94a8" stroke="${INK}" stroke-width="4"/></svg>
        ${[0, 1, 2].map(i => `<div class="sl-w" style="left:${40 + i * 90}px"><div class="sl-s"></div></div>`).join('')}<div class="sl-name">? ? ?</div>`;
      const ws = [...st.querySelectorAll('.sl-w')], lv = st.querySelector('.lv'), H = 116;
      const strips = ws.map((b, k) => { const seq = []; let last = -1; const N = 14 + k * 9; for (let i = 0; i < N; i++) { let j = ri(items.length); if (j === last) j = (j + 1) % items.length; seq.push(items[j]); last = j; } seq.push(items[w], items[ri(items.length)]);
        const s = b.firstChild; s.innerHTML = seq.map(x => `<div class="sl-c">${x.e}${nm(x, 72, 15, 10)}</div>`).join(''); return { s, to: N * H }; });
      await wait(450); await go(lv, [{ transform: 'none' }, { transform: 'scaleY(-.55)' }], 240, { easing: 'ease-in' }); go(lv, [{ transform: 'scaleY(-.55)' }, { transform: 'none' }], 420, { easing: 'cubic-bezier(.3,1.7,.5,1)' });
      await Promise.all(strips.map(async (o, k) => {
        const D = 1700 + k * 1050;
        await run(o.s, D, t => { const e = t < .82 ? t / .82 * .93 : .93 + .07 * back((t - .82) / .18); o.s.style.transform = `translateY(${-o.to * e}px)`; });
        if (k === 1) say('อีกรีลเดียว…');
        go(ws[k], [{ transform: 'none' }, { transform: 'translateY(4px)' }, { transform: 'none' }], 160);
      }));
      const f = fit(items[w].n, 250, 22, 13), n = st.querySelector('.sl-name'); n.textContent = f.t; n.style.fontSize = f.s + 'px'; ws.forEach(b => b.classList.add('hit'));
      await wait(1100);
    },
    async wheel(st, items, w, say) {
      const P = pick(items, w, 12), n = P.list.length, seg = 360 / n, R = 146, col = ['#ffe9b0', '#e2443c', '#ffc93d', '#3f8f8a'], txt = [INK, '#fff', INK, '#fff'];
      const pt = (a, r) => [r * Math.cos(a * Math.PI / 180), r * Math.sin(a * Math.PI / 180)].map(v => v.toFixed(2)).join(' ');
      const ci = i => n % 4 === 1 && i === n - 1 ? 2 : i % 4, big = n <= 4 ? 21 : n <= 6 ? 19 : n <= 9 ? 16 : 14;
      st.innerHTML = `<svg width="360" height="420" viewBox="0 0 360 420"><path d="M154 210 96 396h26l32-104 32 104h26z" fill="#8a5a2c" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M70 396h168" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
        <circle cx="154" cy="196" r="${R + 17}" fill="#c98a1b" stroke="${INK}" stroke-width="5"/>${Array.from({ length: 20 }, (_, i) => { const p = pt(i * 18, R + 9).split(' '); return `<circle class="rf-bl ${i % 2 ? 'o' : ''}" cx="${154 + +p[0]}" cy="${196 + +p[1]}" r="4.6" fill="#fff3b0"/>`; }).join('')}
        <g transform="translate(154 196)"><g class="wh">${P.list.map((x, i) => { const a = i * seg - seg / 2, b = a + seg, f = n <= 7 ? two(x.n, 94, big, 11) : (q => ({ s: q.s, ls: [q.t] }))(fit(x.n, 94, big, 10)); return `<path d="M0 0L${pt(a, R)}A${R} ${R} 0 ${seg > 180 ? 1 : 0} 1 ${pt(b, R)}Z" fill="${col[ci(i)]}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><text transform="rotate(${i * seg})" text-anchor="end" font-size="${f.s}" font-weight="700" fill="${txt[ci(i)]}" font-family='${FONT}'>${f.ls.map((l, k) => `<tspan x="${R - 10}" y="${(f.s * .36 + (k - (f.ls.length - 1) / 2) * f.s * 1.3).toFixed(1)}">${esc(l)}</tspan>`).join('')}</text>`; }).join('')}</g>
        <circle r="35" fill="#ffd34d" stroke="${INK}" stroke-width="5"/>${PRINT(0, 0, 1.7, INK)}</g></svg>
        <div class="pp" style="left:297px;top:154px;width:260px;height:84px;transform-origin:220px 42px"><div style="transform:translate(88px,-88px) rotate(90deg);width:84px;height:260px">${ARM(260)}</div></div>`;
      const wh = st.querySelector('.wh'), pp = st.querySelector('.pp');
      const end = 360 * 6 - P.wi * seg + rnd(-.32, .32) * seg; let last = 0, tick = 0;
      await wait(350); await run(wh, 380, t => { wh.setAttribute('transform', `rotate(${-14 * Math.sin(t * Math.PI / 2)})`); });
      await run(wh, 5400, t => {
        const e = 1 - Math.pow(1 - t, 3.4), a = -14 + (end + 14) * e; wh.setAttribute('transform', `rotate(${a.toFixed(2)})`);
        const k = Math.floor((a + seg / 2) / seg); if (k !== last) { last = k; tick = 1; } tick *= .82; pp.style.transform = `rotate(${(tick * 7).toFixed(2)}deg)`;
        if (t > .72 && !run.s) { run.s = 1; say('ช้าลงแล้ว…'); }
      }); run.s = 0;
      await wait(900);
    },
    async gacha(st, items, w, say) {
      const cap = (c, r) => `<path d="M${-r} 0a${r} ${r} 0 0 1 ${2 * r} 0z" fill="${c}"/><path d="M${-r} 0a${r} ${r} 0 0 0 ${2 * r} 0z" fill="#fffaf0"/><circle r="${r}" fill="none" stroke="${INK}" stroke-width="3"/><path d="M${-r} 0H${r}" stroke="${INK}" stroke-width="3"/><path d="M${-r * .5} ${-r * .55}q${r * .25}-${r * .25} ${r * .6}-${r * .2}" stroke="#fff" stroke-width="3.5" stroke-linecap="round" fill="none" opacity=".85"/>`;
      const slots = []; [[5, 158], [4, 126], [5, 95], [3, 66]].forEach(q => { for (let i = 0; i < q[0]; i++) slots.push([180 + (i - (q[0] - 1) / 2) * 35, q[1]]); });
      const wc = CAPC[ri(6)];
      st.innerHTML = `<img src="jod.png?v=3" alt="" style="left:-4px;top:286px;width:112px;height:112px"><svg width="360" height="420" viewBox="0 0 360 420"><ellipse cx="180" cy="398" rx="120" ry="12" fill="rgba(47,93,88,.22)"/>
        <circle cx="180" cy="106" r="101" fill="#eafaff" stroke="${INK}" stroke-width="5"/><g clip-path="url(#gcC)"><g class="caps">${slots.map((p, i) => `<g data-x="${p[0]}" data-y="${p[1]}" data-r="${ri(360)}" transform="translate(${p[0]} ${p[1]}) rotate(${ri(360)})">${cap(CAPC[(i * 5 + 1) % 6], 18.5)}</g>`).join('')}</g></g><clipPath id="gcC"><circle cx="180" cy="106" r="98"/></clipPath>
        <path d="M112 66a78 78 0 0 1 42-36" stroke="#fff" stroke-width="10" stroke-linecap="round" fill="none"/><path d="M128 14h104l-10-18h-84z" fill="#ffc93d" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
        <path d="M84 178h192l14 26v176q0 14-14 14H84q-14 0-14-14V204z" fill="#ff6b6b" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M72 206h216" stroke="${INK}" stroke-width="4"/>
        <rect x="222" y="222" width="42" height="56" rx="8" fill="#fffaf0" stroke="${INK}" stroke-width="4"/><path d="M243 232v24" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><circle class="coin" cx="243" cy="330" r="17" fill="#ffd34d" stroke="${INK}" stroke-width="4" opacity="0" style="transform-box:fill-box;transform-origin:center"/>
        <circle cx="150" cy="252" r="37" fill="#fffaf0" stroke="${INK}" stroke-width="4"/><g class="kn" style="transform-origin:150px 252px"><rect x="120" y="241" width="60" height="22" rx="11" fill="#ffc93d" stroke="${INK}" stroke-width="4"/><circle cx="150" cy="252" r="7" fill="${INK}"/></g>
        <path d="M108 320h84v40q0 10-10 10h-64q-10 0-10-10z" fill="#5c1f2a" stroke="${INK}" stroke-width="4"/><g class="drop" opacity="0">${cap(wc, 26)}</g><path class="flap" d="M108 318h84v26h-84z" fill="#ffd9d0" stroke="${INK}" stroke-width="4" style="transform-origin:150px 318px"/></svg>
        <svg class="big" width="360" height="420" viewBox="-180 -200 360 420" style="opacity:0"><g class="glow" opacity="0">${Array.from({ length: 12 }, (_, i) => `<path d="M0 0L-16-190h32z" fill="#fff3b0" transform="rotate(${i * 30})"/>`).join('')}</g><g class="ht"><path d="M-84 0a84 84 0 0 1 168 0z" fill="${wc}" stroke="${INK}" stroke-width="5"/><path d="M-50-38q16-24 44-28" stroke="#fff" stroke-width="9" stroke-linecap="round" fill="none" opacity=".85"/></g><g class="hb"><path d="M-84 0a84 84 0 0 0 168 0z" fill="#fffaf0" stroke="${INK}" stroke-width="5"/>${PRINT(0, 36, 1.8, '#f6a5a8')}</g></svg>`;
      const Q = s => st.querySelector(s), caps = [...st.querySelectorAll('.caps>g')], coin = Q('.coin'), kn = Q('.kn'), drop = Q('.drop'), flap = Q('.flap'), big = Q('.big');
      await wait(300);
      await go(coin, [{ opacity: 0, transform: 'translateY(30px)' }, { opacity: 1, transform: 'translateY(-50px)', offset: .6 }, { opacity: 1, transform: 'translateY(-86px) scaleX(.2)' }], 700); go(coin, [{ opacity: 1 }, { opacity: 0 }], 80);
      say('หมุน… หมุน…');
      const k = go(kn, [0, 120, 110, 240, 230, 360].map((d, i) => ({ transform: `rotate(${d}deg)`, offset: [0, .28, .36, .62, .7, 1][i] })), 1900);
      await run(st, 1900, t => caps.forEach((g, i) => { const m = Math.sin(Math.min(1, t * 1.15) * Math.PI), a = t * 13 + i * 1.7; g.setAttribute('transform', `translate(${(+g.dataset.x + Math.sin(a) * 15 * m).toFixed(1)} ${(+g.dataset.y - Math.abs(Math.sin(a * 1.4 + i)) * 26 * m).toFixed(1)}) rotate(${(+g.dataset.r + t * 420 * (i % 2 ? 1 : -1) * (t < 1 ? 1 : 1)).toFixed(0)})`); }));
      await k; drop.setAttribute('opacity', 1); go(flap, [{ transform: 'none' }, { transform: 'scaleY(-.5)' }], 260);
      await run(drop, 1000, t => { const y = t < .45 ? 322 + 60 * Math.pow(t / .45, 2) : 382 - Math.abs(Math.sin((t - .45) / .55 * Math.PI * 2)) * 20 * (1 - t); drop.setAttribute('transform', `translate(${(150 + 46 * t).toFixed(1)} ${(y - 10).toFixed(1)}) rotate(${(t * 200).toFixed(0)})`); });
      say('จะเป็นอะไรนะ…'); go(big, [{ opacity: 0, transform: 'translate(16px,166px) scale(.3)' }, { opacity: 1, offset: .2 }, { opacity: 1, transform: 'none' }], 520, { easing: 'cubic-bezier(.3,1.4,.5,1)' }); drop.setAttribute('opacity', 0);
      await wait(620); await go(big, [0, -9, 9, -11, 11, -6, 0].map(d => ({ transform: `rotate(${d}deg)` })), 800);
      go(Q('.glow'), [{ opacity: 0, transform: 'scale(.4)' }, { opacity: .9, transform: 'scale(1.3)' }], 420); go(Q('.hb'), [{ transform: 'none' }, { transform: 'translateY(56px)' }], 420);
      await go(Q('.ht'), [{ transform: 'none' }, { transform: 'translate(40px,-110px) rotate(38deg)' }], 420); await wait(160);
    },
    async box(st, items, w, say) {
      const P = pick(items, w, 9), pc = ['#ffd9d0', '#fff0b8', '#cfe9ff', '#d5f2d2', '#ecdcff'];
      st.innerHTML = `<svg width="360" height="420" viewBox="0 0 360 420"><path d="M8 344h344v70H8z" fill="#e8483f" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M8 344h344v14q-14 18-28.700 0-14.300 18-28.700 0-14.300 18-28.700 0-14.300 18-28.700 0-14.300 18-28.700 0-14.300 18-28.700 0-14.300 18-28.700 0-14.300 18-28.700 0-14.300 18-28.700 0-14.300 18-28.700 0-14.300 18-28.700 0-14.300 18-28.700 0z" fill="#fffaf0" stroke="${INK}" stroke-width="4"/>
        <rect x="80" y="170" width="200" height="174" rx="10" fill="#eaf7ff" stroke="${INK}" stroke-width="5"/></svg><div class="bits"></div>
        <div class="arm" style="left:138px;top:-690px"><div class="note" style="position:absolute;left:12px;top:656px;opacity:0"><svg width="60" height="38" viewBox="0 0 60 38"><path d="M3 3h54v32H3z" fill="#fffaf0" stroke="${INK}" stroke-width="3.500"/><path d="M3 19h54" stroke="${INK}" stroke-width="2.500" stroke-dasharray="4 4"/></svg></div>${ARM(680)}</div>
        <svg width="360" height="420" viewBox="0 0 360 420"><path d="M80 236h200v98q0 10-10 10H90q-10 0-10-10z" fill="#ffc93d" stroke="${INK}" stroke-width="5"/><text x="180" y="300" text-anchor="middle" font-size="30" font-weight="700" fill="#a3262b" font-family='${FONT}'>จับฉลาก</text><path d="M98 182v42" stroke="#fff" stroke-width="8" stroke-linecap="round"/><path d="M72 170h70M218 170h70" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M74 170h66M220 170h66" stroke="#ffc93d" stroke-width="5" stroke-linecap="round"/></svg>
        <div class="names"></div><img src="jod.png?v=3" alt="" style="left:262px;top:262px;width:96px;height:96px">`;
      st.querySelector('.arm').style.transform = 'translateY(-260px)';
      const names = st.querySelector('.names'), bits = st.querySelector('.bits'), arm = st.querySelector('.arm'), note = st.querySelector('.note');
      // ใส่ชื่อทุกคนลงกล่องให้เห็นก่อน
      for (let i = 0; i < P.list.length; i++) {
        const d = document.createElement('div'); d.className = 'bx-p'; d.style.cssText = `position:absolute;left:0;top:0;background:${pc[i % 5]}`; d.innerHTML = nm(P.list[i], 130, 15, 12); names.appendChild(d);
        const x0 = 180 + (i % 2 ? 1 : -1) * (40 + (i * 37) % 70) - d.offsetWidth / 2, x1 = 180 - d.offsetWidth / 2;
        go(d, [{ transform: `translate(${x0}px,-60px) rotate(${rnd(-12, 12)}deg)`, opacity: 0 }, { transform: `translate(${x0}px,${40 + (i % 3) * 20}px) rotate(${rnd(-8, 8)}deg)`, opacity: 1, offset: .45 }, { transform: `translate(${x1}px,120px) scale(.8)`, opacity: 1, offset: .8 }, { transform: `translate(${x1}px,176px) scale(.35)`, opacity: 0 }], 900, { delay: i * 190, fill: 'both' });
        setTimeout(() => { if (!bits.isConnected) return; const b = document.createElement('div'); b.className = 'bit'; b.style.cssText = `position:absolute;left:0;top:0;width:34px;height:20px;background:${pc[i % 5]};border:2.500px solid ${INK};border-radius:3px;box-sizing:border-box`; b._x = 92 + (i * 53) % 142; b._y = 206 + (i % 3) * 8; b._r = rnd(-30, 30); b.style.transform = `translate(${b._x}px,${b._y}px) rotate(${b._r}deg)`; bits.appendChild(b); }, i * 190 + 860);
      }
      await wait(P.list.length * 190 + 900);
      say('ล้วงลงไปแล้ว…'); await go(arm, [{ transform: 'translateY(-260px)' }, { transform: 'translateY(236px)' }], 620, { easing: 'cubic-bezier(.4,0,.3,1)' });
      const bs = [...bits.children];
      await run(arm, 1500, t => { arm.style.marginLeft = Math.sin(t * 19) * 34 + 'px'; bs.forEach((b, i) => { const a = t * 17 + i * 2; b.style.transform = `translate(${(b._x + Math.sin(a) * 26 * (1 - t * .3)).toFixed(1)}px,${(b._y - Math.abs(Math.cos(a * 1.3)) * 30).toFixed(1)}px) rotate(${(b._r + Math.sin(a) * 70).toFixed(0)}deg)`; }); });
      arm.style.marginLeft = 0; bs.forEach(b => { b.style.transform = `translate(${b._x}px,${b._y}px) rotate(${b._r}deg)`; });
      note.style.opacity = 1; say('ติดอุ้งเท้ามาแล้ว!');
      await go(arm, [{ transform: 'translateY(236px)' }, { transform: 'translateY(60px)' }], 700, { easing: 'cubic-bezier(.3,0,.2,1)' }); await wait(260);
      const f = two(items[w].n, 176, 28, 14), sl = document.createElement('div'); sl.className = 'bx-slip'; sl.innerHTML = `<span style="font-size:${f.s}px;line-height:1.3">${f.ls.map(esc).join('<br>')}</span>`; sl.style.top = '60px'; st.appendChild(sl); note.style.opacity = 0;
      go(arm, [{ transform: 'translateY(60px)' }, { transform: 'translateY(-300px)' }], 620, { easing: 'ease-in' });
      await go(sl, [{ transform: 'translateY(-46px) scale(.3,.2)' }, { transform: 'translateY(0) scale(1,.12)', offset: .5 }, { transform: 'none' }], 760, { easing: 'cubic-bezier(.3,1.3,.5,1)' }); await wait(800);
    },
    async lights(st, items, w, say) {
      const P = pick(items, w, 12), ac = ['#e8483f', '#2f9e8f', '#e08a1e', '#4c74d9'], n = P.list.length, rows = Math.ceil(n / 3);
      st.innerHTML = `<div class="lt-g" style="top:${Math.max(0, (420 - rows * 102) / 2)}px">${P.list.map((x, i) => `<div class="lt-s" style="--a:${ac[i % 4]}">${x.e}${(f => `<span style="font-size:${f.s}px">${esc(f.t)}</span>`)(fit(x.n, 100, 15, 10))}</div>`).join('')}</div>`;
      const cs = [...st.querySelectorAll('.lt-s')], total = n * Math.max(2, Math.ceil(26 / n)) + P.wi; let live = cs.map((c, i) => i);
      for (let s = 0; s <= total && st.isConnected; s++) { cs.forEach(c => c.classList.remove('on')); cs[s % n].classList.add('on'); await wait(60 + Math.pow(s / total, 4) * 460); if (s === total - 3) say('จะหยุดร้านไหน…'); }
      await wait(350); cs.forEach((c, i) => { if (i !== P.wi) c.classList.add('off'); });
      const c = cs[P.wi]; for (let i = 0; i < 3; i++) { c.classList.remove('on'); await wait(110); c.classList.add('on'); await wait(150); }
      await go(c, [{ transform: 'none' }, { transform: 'scale(1.14)' }], 260, { easing: 'cubic-bezier(.3,1.8,.5,1)' }); await wait(650);
    },
    async ang(st, items, w, say) {
      const n = Math.min(6, Math.max(3, items.length)), cols = n === 4 ? 2 : 3, rows = Math.ceil(n / cols), pos = i => { const r = Math.floor(i / cols), m = Math.min(cols, n - r * cols); return { x: 134 + (i % cols - (m - 1) / 2) * 108, y: rows > 1 ? 24 + r * 150 : 100 }; }, wi = ri(n);
      const E = `<svg width="92" height="128" viewBox="0 0 92 128"><rect x="3" y="3" width="86" height="122" rx="9" fill="#e8362d" stroke="${INK}" stroke-width="4"/><rect x="10" y="10" width="72" height="108" rx="5" fill="none" stroke="#ffd34d" stroke-width="2"/><path class="fl" d="M5 9Q46 66 87 9V8q0-3-4-3H9Q5 5 5 9z" fill="#c4221f" stroke="${INK}" stroke-width="4" stroke-linejoin="round" style="transform-origin:46px 6px"/><circle cx="46" cy="66" r="20" fill="#ffd34d" stroke="${INK}" stroke-width="4"/>${PRINT(46, 66, 1, '#a5161a')}</svg>`;
      st.innerHTML = Array.from({ length: n }, () => `<div class="an-e">${E}</div>`).join('') + `<div class="pw" style="left:138px;top:0;transform:translateY(470px)"><div style="transform:rotate(180deg)">${ARM(760)}</div></div>`;
      const es = [...st.querySelectorAll('.an-e')], pw = st.querySelector('.pw'), at = es.map((e, i) => i), cur = es.map((e, i) => pos(i));
      es.forEach((e, i) => { const p = pos(i); go(e, [{ transform: `translate(${p.x}px,-190px) rotate(${rnd(-20, 20)}deg)` }, { transform: `translate(${p.x}px,${p.y}px)` }], 520, { delay: i * 90, easing: 'cubic-bezier(.3,1.3,.5,1)', fill: 'both' }); });
      await wait(520 + n * 90); say('จำไว้ให้ดีนะ…');
      for (let r = 0; r < 11 && st.isConnected; r++) {
        const a = ri(n), b = (a + 1 + ri(n - 1)) % n, D = Math.max(150, 340 - r * 22); [at[a], at[b]] = [at[b], at[a]];
        await Promise.all([a, b].map((k, z) => { const f = cur[k], t = cur[k] = pos(at[k]), my = (f.y + t.y) / 2 + (z ? 34 : -34); es[k].style.zIndex = z ? 1 : 3; return go(es[k], [{ transform: `translate(${f.x}px,${f.y}px)` }, { transform: `translate(${(f.x + t.x) / 2}px,${my}px) scale(${z ? .92 : 1.08})` }, { transform: `translate(${t.x}px,${t.y}px)` }], D, { easing: 'ease-in-out' }); }));
      }
      const p = cur[wi], e = es[wi]; say('ซองนี้แหละ!'); pw.style.zIndex = 6; e.style.zIndex = 5;
      const px = p.x + 46 - 180; await go(pw, [{ transform: `translate(${px}px,470px)` }, { transform: `translate(${px}px,${p.y + 84}px)` }], 520, { easing: 'cubic-bezier(.3,0,.2,1)' });
      await go(e, [{ transform: `translate(${p.x}px,${p.y}px)` }, { transform: `translate(${p.x}px,${p.y + 7}px) scale(.94)` }, { transform: `translate(${p.x}px,${p.y}px)` }], 200);
      go(pw, [{ transform: `translate(${px}px,${p.y + 84}px)` }, { transform: `translate(${px}px,470px)` }], 420); es.forEach((x, i) => { if (i !== wi) go(x, [{ opacity: 1 }, { opacity: 0 }], 320); });
      await go(e, [{ transform: `translate(${p.x}px,${p.y}px)` }, { transform: 'translate(134px,190px) scale(1.9)' }], 560, { easing: 'cubic-bezier(.3,1.2,.5,1)' });
      const f = two(items[w].n, 132, 24, 12), c = document.createElement('div'); c.className = 'an-card'; c.style.cssText = 'left:103px;top:138px;width:154px;height:150px;display:flex;justify-content:center;padding-top:14px'; c.innerHTML = `<span style="font-size:${f.s}px;font-weight:700;color:${INK};line-height:1.3">${f.ls.map(esc).join('<br>')}</span>`; c.style.zIndex = 4; st.appendChild(c); c.style.opacity = 0;
      await go(e.querySelector('.fl'), [{ transform: 'none' }, { transform: 'scaleY(-.8)' }], 300); c.style.opacity = 1;
      await go(c, [{ transform: 'translateY(20px)' }, { transform: 'translateY(-122px)' }], 520, { easing: 'cubic-bezier(.3,1.4,.5,1)' }); await wait(750);
    }
  };

  function confetti(root) {
    const c = document.createElement('canvas'); c.className = 'rf-conf'; root.insertBefore(c, root.querySelector('.rf-in')); const W = c.width = root.clientWidth, H = c.height = root.clientHeight, g = c.getContext('2d');
    const col = ['#ffd34d', '#e8483f', '#4aa8ff', '#45c98a', '#fffaf0', '#ff944d'];
    const ps = Array.from({ length: 110 }, (_, i) => ({ x: i % 2 ? -10 : W + 10, y: H * rnd(.45, .7), vx: (i % 2 ? 1 : -1) * rnd(2, 9) * W / 390, vy: -rnd(8, 17), r: rnd(0, 6), vr: rnd(-.25, .25), s: rnd(6, 12), c: col[i % 6], coin: i % 7 === 0 }));
    run(c, 4200, t => { g.clearRect(0, 0, W, H); ps.forEach(p => { p.vy += .3; p.vx *= .985; if (p.vy > 4.500) p.vy = 4.500; p.x += p.vx + Math.sin(p.r * 2) * .6; p.y += p.vy; p.r += p.vr; g.save(); g.globalAlpha = t > .85 ? (1 - t) / .15 : 1; g.translate(p.x, p.y); g.rotate(p.r); g.scale(Math.cos(p.r * 3), 1); g.fillStyle = p.c; if (p.coin) { g.fillStyle = '#ffd34d'; g.beginPath(); g.arc(0, 0, 10, 0, 7); g.fill(); g.lineWidth = 2.500; g.strokeStyle = INK; g.stroke(); } else g.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * .66); g.restore(); }); }).then(() => c.remove());
  }

  async function play(style, items, w, o) {
    inject(); o = o || {}; items = (items || []).slice(); if (!items.length) return; if (!items[w]) w = 0;
    try { if (document.fonts && document.fonts.load) await Promise.race([document.fonts.load('700 18px Anuphan', 'ก'), wait(400)]); } catch (e) {}
    const key = STY.some(s => s[0] === style) ? style : STY[ri(STY.length)][0], meta = STY.find(s => s[0] === key), win = items[w];
    const root = document.createElement('div'); root.className = 'rf t-' + key; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'แมวกวักจับฉลาก');
    root.innerHTML = `<div class="rf-bg" aria-hidden="true">${BG[key]()}</div><button type="button" class="rf-skip">ข้าม</button>
      <div class="rf-in"><div class="rf-h">${esc(o.title || 'แมวกวักจับฉลาก')}</div><div class="rf-hold" aria-hidden="true"><div class="rf-st"></div></div><div class="rf-say" role="status">${o.how === 'tie' ? 'คะแนนเสมอ แมวขอชี้ขาด' : esc(meta[2])}</div></div>`;
    document.body.appendChild(root);
    const inn = root.querySelector('.rf-in'), hold = root.querySelector('.rf-hold'), st = root.querySelector('.rf-st'), say = t => { const s = root.querySelector('.rf-say'); if (s) s.textContent = t; };
    const size = () => { const k = Math.min(innerWidth * .95 / 360, (innerHeight - 170) / 420, 1.35); hold.style.width = 360 * k + 'px'; hold.style.height = 420 * k + 'px'; st.style.transform = `scale(${k})`; };
    size(); addEventListener('resize', size);
    let skipped = false; const sk = root.querySelector('.rf-skip'); sk.onclick = () => { skipped = true; };
    if (!RM()) { let t = 0; try { await Promise.race([SCENES[key](st, items, w, say), new Promise(r => { t = setInterval(() => { if (skipped) r(); }, 80); })]); } catch (e) { console.warn(e); } clearInterval(t); }
    removeEventListener('resize', size); sk.remove();
    inn.innerHTML = `<div class="rf-ray" aria-hidden="true"></div><div class="rf-rv"><img class="rf-cat" src="jod-cheer.png?v=3" alt=""><div class="rf-card" role="status"><div class="k">${o.how === 'tie' ? 'เสมอกัน แมวชี้ให้' : 'ได้แล้ว!'}</div>${win.e}<div class="n">${esc(win.n)}</div></div><button type="button" class="rf-ok">เยี่ยม!</button></div>`;
    if (!RM()) confetti(root);
    await new Promise(ok => { const done = () => { clearTimeout(t); root.remove(); ok(); }; const t = setTimeout(done, 9000), b = root.querySelector('.rf-ok'); b.onclick = done; b.focus({ preventScroll: true }); });
  }
  window.EatFX = { styles: STY, play: play };
})();
