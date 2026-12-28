/* 🎊 แมวกวักจับฉลาก (กินไหนดี) — ฉากสุ่ม 6 แบบ (v225) · หลัก: ทุกอย่างต้องมีเหตุผล ของออกมาเพราะกลไกในฉาก ไม่มีมือ/แขนลอยมาหยิบ
 * slot (ชื่อคีย์เดิม · v226 เจ้าของให้เปลี่ยนจากสล็อตเป็นลุ้นไพ่) จังหวะหมดหน้าตัก มือหงาย A♠ กองกลาง 10 J Q♠ งอมุมใบคว่ำลุ้น K♠ (ลากเองได้) ชื่อร้านอยู่บนใบนั้น · wheel หมุดบนขอบดีดลิ้นชี้ · gacha ไข่หายจากโหล 1 ลูก ตกลงถาด เปิดมีกระดาษชื่อ
 * box ตู้เป่าลม ฉลากปลิว ใบเดียวขึ้นปล่อง · lights ป้ายไฟใหญ่มีเสา ไฟวิ่ง · ang ต้นส้มมงคล ลมพัด ซองหล่น 1 ซอง
 * EatFX.play(style, items[{n,e}], win, {title, how}) → Promise (ปิดเมื่อกด "เยี่ยม!" หรือ 9 วิ)
 * ผลมาจากหลังบ้านเสมอ (win) · ฉากแค่แสดง · style ว่าง/'auto' = แมวเลือกให้ · ลดการเคลื่อนไหว = ข้ามไปประกาศผล
 * เวทีวาดที่ 360×420 แล้วย่อ/ขยายทั้งก้อนตามจอ (.rf-st) พื้น/ผนังวาดล้นเวทีให้เต็มจอ (ของจึงวางบนพื้นตรงทุกขนาดจอ) · โหลดตอนใช้ (hk.js eatFx()) · ห้ามใส่ใน hk.html
 * แมวมีเฉพาะตอนประกาศผล (เจ้าของ: ไม่ต้องมีแมวทุกฉาก) */
(function () {
  const STY = [['slot', '🃏', 'ลุ้นไพ่รอยัล'], ['wheel', '🎡', 'วงล้อนำโชค'], ['gacha', '🥚', 'ตู้กาชาปอง'], ['box', '🎟', 'ตู้เป่าฉลาก'], ['lights', '💡', 'ป้ายไฟตลาดนัด'], ['ang', '🧧', 'ต้นส้มซองแดง']];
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
  /** ชื่อผลตัวใหญ่: เล็กกว่า mid = ขึ้น 2 บรรทัดดีกว่า */
  const twoB = (t, max, big, mid) => { const f = two(t, max, big, mid); return f.ls.some((l, i) => l.endsWith('…')) ? two(t, max, mid, 12) : f; };
  const CAPC = ['#ff6b6b', '#ffc23d', '#4aa8ff', '#45c98a', '#b07cf0', '#ff944d'];
  const CSS = `
.rf{touch-action:none;position:fixed;inset:0;z-index:9999;overflow:hidden;color:var(--fg,#fff);font-family:${FONT};background:var(--bg);animation:rfIn .3s ease;-webkit-user-select:none;user-select:none}
@keyframes rfIn{from{opacity:0}}
.rf-in{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:max(14px,env(safe-area-inset-top)) 0 max(14px,env(safe-area-inset-bottom));text-align:center}
.rf-h{font-size:22px;font-weight:700;line-height:1.35;color:var(--tt,#ffd76a);max-width:88vw;position:relative;z-index:3;margin-bottom:8px}
.rf-sub{font-size:14px;opacity:.88}
.rf-say{font-size:16px;font-weight:600;min-height:26px;color:var(--tt,#ffd76a);position:relative;z-index:3}
.rf-h,.rf-say{transition:color .3s}.rf.dim .rf-h,.rf.dim .rf-say{color:#fff6d8}
.rf-hold{position:relative;flex:none}.rf-st{position:absolute;left:0;top:0;width:360px;height:420px;transform-origin:0 0}
.rf-st>*{position:absolute}.rf-st svg{overflow:visible;display:block}
.rf-skip{position:absolute;right:12px;top:max(10px,env(safe-area-inset-top));z-index:9;background:rgba(0,0,0,.38);color:#fff;border:0;border-radius:999px;padding:0 16px;font:600 14px ${FONT};min-height:44px;cursor:pointer}
.rf .eat-ic{width:44px;height:44px;border-radius:13px;display:inline-grid;place-items:center;flex:none;background:color-mix(in srgb,var(--c) 16%,#fffaf0);color:var(--c);box-shadow:none}
.rf .eat-ic svg{width:29px;height:29px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;display:block;overflow:visible;position:static}
@keyframes rfB{50%{opacity:.25}}
.rf-bl{animation:rfB .9s steps(1) infinite}.rf-bl.o{animation-delay:-.45s}
/* 🃏 */
.t-slot{--bg:#0d4f39;--tt:#ffe08a}
.pk{position:absolute;left:0;top:0;width:112px;height:158px;transform-origin:0 0}.pk svg{position:absolute;left:0;top:0;display:block}.pk>svg{filter:drop-shadow(0 3px 2px rgba(0,0,0,.35))}
.pk.gl>svg{filter:drop-shadow(0 0 3px #ffd34d) drop-shadow(0 0 9px #ffd34d)}
.pk-sq{touch-action:none;cursor:grab;z-index:5}.pk-sq>div{position:absolute;left:0;top:0;width:112px;height:158px;pointer-events:none}.pk-sq .v>div{position:absolute;left:0;top:0;width:112px;height:158px;transform-origin:0 0}
.pk-sq .hit{left:-14px;top:-14px;width:140px;height:186px;pointer-events:auto}
.pk-r{left:0;top:130px;width:360px;text-align:center;font-weight:700;font-size:22px;color:#ffe9b0;opacity:0;z-index:9;text-shadow:0 2px 0 rgba(0,0,0,.45)}
/* 👆 จุดชวนแตะ */
.rf-tap{position:absolute;width:64px;height:64px;margin:-32px 0 0 -32px;border-radius:50%;border:4px solid #fff;box-shadow:0 0 0 3px rgba(42,23,18,.55),inset 0 0 0 2px rgba(42,23,18,.35);pointer-events:none;z-index:8;animation:rfTap 1.1s ease-out infinite}
@keyframes rfTap{0%{transform:scale(.45);opacity:0}30%{opacity:1}100%{transform:scale(1.15);opacity:0}}
/* 🎡 */
.t-wheel{--bg:#8c1417;--tt:#ffe08a}
/* 🥚 */
.t-gacha{--bg:#cfeee8;--tt:#2f5d58}
.gc-dim{left:-420px;top:-600px;width:1200px;height:1700px;background:rgba(24,48,46,.62);opacity:0}
.gc-pp{left:80px;top:148px;width:200px;height:96px;background:#fffdf4;border:4px solid ${INK};border-radius:6px;box-sizing:border-box;display:grid;place-items:center;color:${INK};font-weight:700;line-height:1.3;text-align:center;opacity:0}
/* 🎟 */
.t-box{--bg:#ffe3a8;--tt:#8c2b1d}.t-box .rf-say{color:#fff3d9}
.bx-p{left:0;top:0;padding:3px 9px;border-radius:3px;border:2px solid ${INK};color:${INK};font-weight:700;white-space:nowrap;line-height:1.35;text-align:center;will-change:transform}
.bx-big{left:48px;top:96px;width:264px;height:132px;border:5px solid ${INK};border-radius:8px;box-sizing:border-box;display:grid;place-items:center;color:${INK};font-weight:700;line-height:1.3;text-align:center;opacity:0;box-shadow:0 10px 0 rgba(42,23,18,.28)}
.bx-big::before{content:'';position:absolute;left:0;right:0;top:33%;height:33%;border:solid rgba(42,23,18,.13);border-width:2px 0}
/* 💡 */
.t-lights{--bg:#101c3f;--tt:#ffd98a}
.lt-g{left:20px;width:320px;display:flex;flex-wrap:wrap;justify-content:center;gap:7px}
.lt-s{border-radius:7px;border:3px solid #0b1128;background:#2b3553;color:#7f8cab;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font-weight:700;line-height:1.2;white-space:nowrap;box-sizing:border-box}
.lt-s .eat-ic{width:32px;height:32px;border-radius:10px;filter:brightness(.45) saturate(.6)}.lt-s .eat-ic svg{width:24px;height:24px}
.lt-g.sm .lt-s{gap:1px}.lt-g.sm .eat-ic{width:26px;height:26px;border-radius:8px}.lt-g.sm .eat-ic svg{width:19px;height:19px}
.lt-s.on{background:#fff1c4;color:${INK};box-shadow:0 0 0 2px #ffd34d,0 0 24px 5px rgba(255,196,60,.8);z-index:2;position:relative}
.lt-s.on .eat-ic{filter:none}.lt-s.off{background:#1d2540;color:#4b5674}.lt-s.off .eat-ic{filter:brightness(.28) saturate(.5)}
/* 🧧 */
.t-ang{--bg:#b51d1c;--tt:#ffe08a}.t-ang .rf-say{color:#5a1a10}
.an-b{left:92px;top:150px;width:176px;height:236px;opacity:0}
.an-c{position:absolute;left:14px;top:14px;width:148px;height:170px;background:linear-gradient(#fffdf2,#ffe9a8);border:4px solid ${INK};border-radius:8px;box-sizing:border-box;display:flex;align-items:flex-start;justify-content:center;padding-top:20px;color:${INK};font-weight:700;line-height:1.3;text-align:center}
.an-b svg{position:absolute;left:0;top:0}
/* 🎉 */
@keyframes rfSp{to{transform:rotate(360deg)}}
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

  /* ---------- พื้น/ผนัง วาดในพิกัดเวที ล้นออกไปเต็มจอ ---------- */
  const X0 = -420, FW = 1200, reps = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const area = (y, h, c, st) => `<rect x="${X0}" y="${y}" width="${FW}" height="${h}" fill="${c}"${st ? ` stroke="${INK}" stroke-width="${st}"` : ''}/>`;
  const SVG = (b, c) => `<svg class="${c || ''}" width="360" height="420" viewBox="0 0 360 420">${b}</svg>`;
  const TX = (x, y, s, t, c, e) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${s}" font-weight="700" fill="${c}" font-family='${FONT}' ${e || ''}>${t}</text>`;

  /* ---------- 👆 เล่นเองได้ (v227): ไม่แตะ = ฉากเล่นต่อให้เอง · การเล่นไม่มีผลกับผลสุ่ม ---------- */
  /** ฟังนิ้วทั้งเวที (พิกัด 360×420) ทีละนิ้ว → ฟังก์ชันเลิกฟัง */
  function touch(st, on) {
    let id = null, s0 = null, mv = 0; const at = e => { const q = st.getBoundingClientRect(), k = q.width / 360; return [(e.clientX - q.left) / k, (e.clientY - q.top) / k]; }, root = st.closest('.rf');
    const dn = e => { if (id !== null || e.target.closest('button')) return; id = e.pointerId; s0 = at(e); mv = 0; try { root.setPointerCapture(id); } catch (x) {} if (on.down) on.down(s0); }, mo = e => { if (e.pointerId !== id) return; const q = at(e); mv = Math.max(mv, Math.hypot(q[0] - s0[0], q[1] - s0[1])); if (on.move) on.move(q, s0); }, up = e => { if (e.pointerId !== id) return; id = null; if (on.up) on.up(at(e), s0, mv < 8 && e.type === 'pointerup'); };
    const L = [['pointerdown', dn], ['pointermove', mo], ['pointerup', up], ['pointercancel', up]]; L.forEach(x => root.addEventListener(x[0], x[1])); return () => L.forEach(x => root.removeEventListener(x[0], x[1]));
  }
  /** เดินทุกเฟรมจน f(dt วินาที, เวลารวม ms) คืน true */
  const until = (st, f) => new Promise(ok => { const t0 = performance.now(); let l = t0; const s = now => { if (!st.isConnected) return ok(); const dt = Math.max(0, Math.min(.05, (now - l) / 1000)); l = now; if (f(dt, Math.max(0, now - t0))) return ok(); requestAnimationFrame(s); }; requestAnimationFrame(s); });
  const ring = (st, x, y) => { const d = document.createElement('div'); d.className = 'rf-tap'; d.style.left = x + 'px'; d.style.top = y + 'px'; st.appendChild(d); return () => d.remove(); };
  const adiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

  /* ---------- ฉาก ---------- */
  const SCENES = {
    /* 🃏 จังหวะหมดหน้าตัก: กองกลางเปิดครบ 5 ใบ มือหงาย A♠ เหลือใบคว่ำใบเดียว (ชื่อร้านอยู่บนใบนี้) → งอมุมไพ่ดูทีละนิด · ใช้นิ้วลากบี้เองได้ ไม่แตะ = บี้ให้เอง */
    async slot(st, items, w, say, seed) {
      let h = 7; for (const c of String(seed || items.map(x => x.n).join('|') + w)) h = (h * 31 + c.codePointAt(0)) >>> 0;   // รอบเดียวกัน = ไพ่ใบเดียวกันทุกเครื่อง
      const rn = () => { h = (Math.imul(h, 1664525) + 1013904223) >>> 0; return h / 4294967296; }; rn(); rn();
      const pool = [['K', 'h'], ['K', 'd'], ['K', 'c'], ['9', 's'], ['8', 's'], ['2', 's'], ['A', 'h'], ['A', 'd'], ['Q', 'h'], ['J', 'd']], royal = seed === '!royal' || (seed !== '!no' && rn() < .3), [R, S] = royal ? ['K', 's'] : pool[Math.floor(rn() * pool.length)];
      const rank = royal ? 'รอยัลสเตรทฟลัช!' : R === 'K' ? 'สเตรท' : S === 's' ? 'ฟลัช' : 'คู่ ' + R, red = S === 'h' || S === 'd', SN = { s: 'โพดำ', h: 'โพแดง', d: 'ข้าวหลามตัด', c: 'ดอกจิก' }[S];
      const SUIT = { s: 'M0-16C8-6 16 0 16 7A7.500 7.500 0 0 1 2.500 10Q3 15 7 18H-7Q-3 15-2.500 10A7.500 7.500 0 0 1-16 7C-16 0-8-6 0-16Z', h: 'M0 16C-8 7-16 2-16-6A8 8 0 0 1 0-10A8 8 0 0 1 16-6C16 2 8 7 0 16Z', d: 'M0-18L13 0 0 18-13 0Z', c: 'M0-17a7.500 7.500 0 0 1 6.500 11.200A7.500 7.500 0 1 1 2.500 7Q3 14 7 18H-7Q-3 14-2.500 7A7.500 7.500 0 1 1-6.500-5.800A7.500 7.500 0 0 1 0-17Z' };
      const col = q => q === 'h' || q === 'd' ? '#cf2027' : '#17141c', su = (q, x, y, k, o) => `<path d="${SUIT[q]}" transform="translate(${x} ${y}) scale(${k})" fill="${col(q)}"${o ? ` opacity="${o}"` : ''}/>`;
      const paper = b => `<svg width="112" height="158" viewBox="0 0 112 158"><rect x="1" y="1" width="110" height="156" rx="9" fill="#fffefa" stroke="#8f8a80" stroke-width="1.500"/>${b}</svg>`;
      const PIP = { 10: [[38, 34], [74, 34], [56, 48], [38, 64], [74, 64], [38, 94], [74, 94], [56, 110], [38, 124], [74, 124]], 7: [[38, 36], [74, 36], [56, 58], [38, 79], [74, 79], [38, 122], [74, 122]], 3: [[56, 36], [56, 79], [56, 122]] };
      const idx = (r0, q) => TX(15, 26, r0 === '10' ? 20 : 23, r0, col(q), r0 === '10' ? 'letter-spacing="-2"' : '') + su(q, 15, 39, .46);
      const crown = q => `<rect x="29" y="20" width="54" height="118" rx="3" fill="${q === 'h' || q === 'd' ? '#fff1ee' : '#f1f3fb'}" stroke="${col(q)}" stroke-width="1.500"/>`;
      const court = (r0, q) => { const half = `<path d="M38 60l-3-19 10 8 11-14 11 14 10-8-3 19z" fill="#ffcf3f" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><circle cx="35" cy="40" r="2.500" fill="${col(q)}"/><circle cx="56" cy="34" r="3" fill="${col(q)}"/><circle cx="77" cy="40" r="2.500" fill="${col(q)}"/><path d="M38 60h36v5H38z" fill="#d8342f" stroke="${INK}" stroke-width="1.500"/>`; return crown(q) + half + `<g transform="rotate(180 56 79)">${half}</g>` + TX(56, 89, 27, r0, col(q)); };
      const face = (r0, q, x) => { const i = idx(r0, q); let m;
        if (x) { const f = twoB(x.n, 78, 21, 15); m = `<rect x="29" y="20" width="54" height="118" rx="3" fill="none" stroke="${col(q)}" stroke-width="1.500" opacity=".45"/>` + su(q, 56, 38, .72) + `<g transform="rotate(180 56 79)">${su(q, 56, 38, .72)}</g><g class="nm" opacity="0"><rect x="8" y="${79 - f.ls.length * f.s * .72 - 3}" width="96" height="${f.ls.length * f.s * 1.44 + 6}" fill="#fffefa"/>` + f.ls.map((l, k) => TX(56, (79 + f.s * .36 + (k - (f.ls.length - 1) / 2) * f.s * 1.35).toFixed(1), f.s, esc(l), INK)).join('') + '</g>'; }
        else m = r0 === 'A' ? su(q, 56, 78, 1.900) : PIP[r0] ? PIP[r0].map(c => c[1] > 80 ? `<g transform="rotate(180 ${c[0]} ${c[1]})">${su(q, c[0], c[1], .62)}</g>` : su(q, c[0], c[1], .62)).join('') : court(r0, q);
        return paper(i + `<g transform="rotate(180 56 79)">${i}</g>` + m); };
      const BK = paper(`<rect x="7" y="7" width="98" height="144" rx="5" fill="#a81c28"/><rect x="7" y="7" width="98" height="144" rx="5" fill="url(#pkP)"/><rect x="11" y="11" width="90" height="136" rx="3" fill="none" stroke="#fff3d9" stroke-width="1.500"/><circle cx="56" cy="79" r="20" fill="#a81c28" stroke="#fff3d9" stroke-width="2"/><circle cx="56" cy="79" r="15" fill="none" stroke="#fff3d9" stroke-width="1" stroke-dasharray="2 2.500"/><path d="${SUIT.s}" transform="translate(56 78) scale(.55)" fill="#fff3d9"/>`);
      const chip = (x, y, c) => `<g transform="translate(${x} ${y})"><circle r="17" fill="${c}" stroke="${INK}" stroke-width="2"/><circle r="14.500" fill="none" stroke="#fffaf0" stroke-width="5" stroke-dasharray="7.600 7.600"/><circle r="10" fill="${c}" stroke="#fffaf0" stroke-width="1.500"/></g>`, pileC = (x, y, c, k) => `<ellipse cx="${x + 3}" cy="${y + 5}" rx="19" ry="18" fill="#000" opacity=".28"/>` + reps(k, i => chip(x, y - i * 4, c));
      const bx = i => 17 + i * 66, card = (f, x, y, k, a, c) => `<div class="pk ${c || ''}" style="transform:translate(${x}px,${y}px) scale(${k}) rotate(${a || 0}deg)">${f}</div>`, B = [['10', 's'], ['J', 's'], ['Q', 's'], ['3', 'd'], ['7', 'c']], Z = 1.46, HX = 158, HY = 176, W = 112, H = 158;
      st.innerHTML = SVG(`<defs><radialGradient id="pkF"><stop offset="0" stop-color="#2a9d72"/><stop offset=".55" stop-color="#17704f"/><stop offset="1" stop-color="#0a4430"/></radialGradient><pattern id="pkN" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M1 1h1M4.500 3h1M2.500 5.500h1" stroke="#fff" stroke-width="1" opacity=".07"/><path d="M5 .500h1M.500 3.500h1M5.500 6h1" stroke="#000" stroke-width="1" opacity=".12"/></pattern><pattern id="pkP" width="9" height="9" patternUnits="userSpaceOnUse"><path d="M0 0L9 9M9 0L0 9" stroke="#fff3d9" stroke-width=".9" opacity=".6"/></pattern><linearGradient id="pkW" x2="0" y2="1"><stop offset="0" stop-color="#5b2c15"/><stop offset=".25" stop-color="#8f4c26"/><stop offset="1" stop-color="#4a2210"/></linearGradient></defs>
          ${area(-600, 1700, '#0a4430')}<ellipse cx="180" cy="190" rx="440" ry="470" fill="url(#pkF)"/>${area(-600, 1700, 'url(#pkN)')}<ellipse cx="180" cy="150" rx="330" ry="272" fill="none" stroke="#d8c27a" stroke-width="2" opacity=".5"/>
          <path d="M${X0} 520Q180 412 780 520V1100H${X0}z" fill="url(#pkW)"/><path d="M${X0} 520Q180 412 780 520" fill="none" stroke="#2a120a" stroke-width="7"/><path d="M${X0} 531Q180 423 780 531" fill="none" stroke="#c98550" stroke-width="2.500" opacity=".8"/>
          ${TX(180, 13, 13, 'กองกลาง', '#cfeede', 'opacity=".85"')}${pileC(24, 148, '#c9262c', 4)}${pileC(340, 146, '#17141c', 5)}${pileC(343, 188, '#23509e', 3)}`)
        + `<div class="tb" style="left:0;top:0">${B.map((c, i) => card(face(c[0], c[1]), bx(i), 24, .54, [-.6, .5, -.3, .8, -.5][i], 'b' + i)).join('')}${card(face('A', 's'), 34, 206, 1.2, -9, 'ace')}
          <div class="pk pk-sq" style="transform:translate(${HX}px,${HY}px) scale(${Z}) rotate(2deg)"><div class="sh" style="background:#000;opacity:.3;border-radius:9px;transform:translate(3px,5px)"></div><div class="k">${BK}</div><div class="v" style="filter:drop-shadow(0 -2px 3px rgba(0,0,0,.45))"><div class="vf">${face(R, S, items[w]).replace('</svg>', `<defs><linearGradient id="pkC" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#000" stop-opacity=".5"/><stop offset=".22" stop-color="#000" stop-opacity=".2"/><stop offset=".45" stop-color="#fff" stop-opacity=".55"/><stop offset=".7" stop-color="#000" stop-opacity=".07"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient></defs><rect class="cu" x="1" y="1" width="110" height="156" rx="9" fill="url(#pkC)"/></svg>`)}</div></div><div class="hit"></div></div></div><div class="pk-r"></div>`;
      const Q = q => st.querySelector(q), sq = Q('.pk-sq'), bk = sq.querySelector('.k'), vv = sq.querySelector('.v'), vf = sq.querySelector('.vf'), sh = sq.querySelector('.sh'), hit = sq.querySelector('.hit'), gr = sq.querySelector('#pkC'), cu = sq.querySelector('.cu'), nmG = sq.querySelector('.nm');
      /** พับไพ่ด้านไหนก็ได้: a = ทิศของฝั่งที่งอขึ้น (เรเดียน · 90° = ขอบล่าง) · d = ลึกจากมุม/ขอบนั้นถึงรอยพับ · k = พลิกจบ (เลื่อนชดเชย + ชื่อร้านขึ้น)
       *  หน้าไพ่ติดกับหลังไพ่ตายตัว: เลขอยู่มุมซ้ายล่าง/ขวาบนของหลังไพ่ อีกสองมุมว่าง (เหมือนไพ่จริง) · งอบน-ล่าง/ซ้าย-ขวา ใช้คนละแกนพลิกเพื่อให้ชื่อหงายแล้วไม่กลับหัว (หน้าไพ่หมุน 180° เหมือนเดิม จึงไม่เห็นรอยต่อ) */
      const RECT = [[0, 0], [W, 0], [W, H], [0, H]];
      const half = (f, s) => { const o = []; RECT.forEach((p, i) => { const q = RECT[(i + 1) % 4], u = f(p) * s, v = f(q) * s; if (u >= 0) o.push(p); if (u * v < 0) { const t = u / (u - v); o.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } }); return o; };
      const poly = l => l.length > 2 ? `polygon(${l.map(p => p[0].toFixed(1) + 'px ' + p[1].toFixed(1) + 'px').join(',')})` : 'polygon(0 0,0 0,0 0)';
      const sup = (nx, ny) => [nx >= 0 ? W : 0, ny >= 0 ? H : 0], ext = a => Math.abs(Math.cos(a)) * W + Math.abs(Math.sin(a)) * H;
      const fold = (d, a, k) => {
        const nx = Math.cos(a), ny = Math.sin(a), c0 = sup(nx, ny), px = c0[0] - d * nx, py = c0[1] - d * ny, f = p => (p[0] - px) * nx + (p[1] - py) * ny, up = half(f, -1), dn = half(f, 1), V = Math.abs(ny) >= Math.abs(nx), to = p => V ? [p[0], H - p[1]] : [W - p[0], p[1]];
        bk.style.clipPath = sh.style.clipPath = poly(up); vv.style.visibility = d > .5 ? 'visible' : 'hidden'; vf.style.clipPath = poly(dn.map(to));
        const m11 = 1 - 2 * nx * nx, m12 = -2 * nx * ny, m22 = 1 - 2 * ny * ny, pn = 2 * (px * nx + py * ny);
        vf.style.transform = `matrix(${(V ? [m11, m12, -m12, -m22, m12 * H + pn * nx, m22 * H + pn * ny] : [-m11, -m12, m12, m22, m11 * W + pn * nx, m12 * W + pn * ny]).map(x => x.toFixed(4)).join(',')})`;
        const L = Math.min(44, d * .9 + 4), g = to([px, py]), g2 = to([px + nx * L, py + ny * L]); gr.setAttribute('x1', g[0]); gr.setAttribute('y1', g[1]); gr.setAttribute('x2', g2[0]); gr.setAttribute('y2', g2[1]); cu.setAttribute('opacity', 1 - k); nmG.setAttribute('opacity', k);
        sq.style.transform = `translate(${HX + d * k * Z * nx}px,${HY + d * k * Z * ny}px) scale(${Z}) rotate(${2 - 2 * k}deg)`; };
      /** ลึกเท่าไรถึงเห็นจุดนั้น (จุดบนหลังไพ่) */
      const need = (l, a) => { const nx = Math.cos(a), ny = Math.sin(a), c = sup(nx, ny); return Math.min(...l.map(p => (c[0] - p[0]) * nx + (c[1] - p[1]) * ny)); }, RK = [[15, 139], [97, 19]], SU = [[15, 119], [97, 39], [56, 38], [56, 120]];
      const A0 = Math.PI / 2 + .3; let d = 0, tg = 0, a = A0, ta = A0, sC = 0, sR = 0, open = false, grab = null, live = true, top = 0, idle = performance.now(), last = idle, step = 0, next = 0;
      const seq = [[10, 650], [5, 420], [22, 950], [13, 420], [30, 900], [24, 380], [43, 1000], [40, 420], [63, 750]];   // บี้ให้เอง: งอ–คลาย ลึกขึ้นทีละนิด
      fold(0, a, 0); say('ขาด K♠ ใบเดียว = รอยัล!'); const hint = setTimeout(() => { if (!sC && live) say('ลากไพ่จากมุมไหนก็ได้ บี้เองเลย'); }, 1300);
      const pull = e => { const dx = (e.clientX - grab.x0) / grab.k, dy = (e.clientY - grab.y0) / grab.k, L = Math.hypot(dx, dy); if (L > 4) ta = Math.atan2(-dy / L + grab.fy * .22, -dx / L + grab.fx * .34); tg = L / 1.7; };   // ลากไปทางไหน = ฝั่งตรงข้ามงอตามนิ้ว · จับใกล้มุมไหน เอียงไปมุมนั้น
      hit.onpointerdown = e => { if (open || grab) return; const q = hit.getBoundingClientRect(); grab = { id: e.pointerId, x0: e.clientX, y0: e.clientY, fx: ((e.clientX - q.left) / q.width - .5) * 2, fy: ((e.clientY - q.top) / q.height - .5) * 2, k: q.height / 186 }; tg = 0; step = 0; try { hit.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); };
      hit.onpointermove = e => { if (grab && e.pointerId === grab.id && !open) pull(e); };
      hit.onpointerup = hit.onpointercancel = e => { if (!grab || e.pointerId !== grab.id) return; grab = null; idle = performance.now(); if (!open) tg = 0; };
      await new Promise(done => { const loop = now => {
        if (!st.isConnected) return done(); const dt = Math.max(0, Math.min(.05, (now - last) / 1000)); last = now;
        if (!grab && now - idle > (top > 1 ? 1500 : 2300)) { if (!step) { ta = A0; next = 0; } if (now >= next) { if (step < seq.length) { tg = seq[step][0]; next = now + seq[step][1]; step++; } else tg = 70; } }
        d += (tg - d) * (1 - Math.exp(-dt * (grab ? 22 : 7))); if (d < 3) a = ta; else { const u = Math.atan2(Math.sin(ta - a), Math.cos(ta - a)); a += u * Math.min(1, dt * (grab ? 12 : 5)); } fold(d, a, 0); top = Math.max(top, d);
        if (!sC && d > Math.min(need(RK, a), need(SU, a)) - 3) { sC = 1; say(red ? 'แดง…' : 'ดำ! ยังมีลุ้น…'); } if (!sR && d > need(RK, a) + 12) { sR = 1; say(R === 'K' ? (red ? 'K แต่แดง…' : 'K !! ดอกอะไร…') : 'ได้ ' + R); }
        if (d > ext(a) * .36) return done(); requestAnimationFrame(loop); }; requestAnimationFrame(loop); });
      clearTimeout(hint); open = true; live = false; if (!st.isConnected) return rank;
      say(royal ? 'K♠ มาแล้ว!!' : R + ' ' + SN); const d0 = d, a0 = a, a1 = Math.round(a / (Math.PI / 2)) * Math.PI / 2, D1 = ext(a1); await run(sq, 460, t => { const e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; fold(d0 + (D1 - d0) * e, a0 + (a1 - a0) * e, e); });
      const pr = Q('.pk-r'); pr.textContent = rank; if (royal) { pr.style.fontSize = '27px'; pr.style.color = '#ffd34d'; go(sq, [{ filter: 'none' }, { filter: 'drop-shadow(0 0 5px #ffd34d) drop-shadow(0 0 14px #ffd34d)' }], 300); ['.ace', '.b0', '.b1', '.b2'].forEach((q, i) => { const x = Q(q), t0 = x.style.transform; x.classList.add('gl'); go(x, [{ transform: t0 }, { transform: t0 + ' translateY(-14px)' }, { transform: t0 }], 420, { delay: i * 90 }); }); }
      go(pr, [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'none' }], 320, { easing: 'cubic-bezier(.3,1.7,.5,1)' });
      await wait(royal ? 2100 : 1500); return rank;
    },
    /* วงล้อตั้งบนเวที หมุดที่ขอบหมุนไปกับวงล้อ ดีดลิ้นชี้ที่ติดกับเสาขวา · ช่องที่ได้อยู่ตรงลิ้น อ่านแนวนอนพอดี */
    async wheel(st, items, w, say) {
      const P = pick(items, w, 12), n = P.list.length, seg = 360 / n, R = 144, CX = 156, CY = 190, col = ['#ffe9b0', '#e2443c', '#ffc93d', '#3f8f8a'], txt = [INK, '#fff', INK, '#fff'];
      const pt = (a, r) => [r * Math.cos(a * Math.PI / 180), r * Math.sin(a * Math.PI / 180)].map(v => v.toFixed(2)).join(' ');
      const ci = i => n % 4 === 1 && i === n - 1 ? 2 : i % 4, big = n <= 4 ? 21 : n <= 6 ? 19 : n <= 9 ? 16 : 14;
      st.innerHTML = SVG(`<defs><linearGradient id="whF" x2="1" y2="0"><stop offset="0" stop-color="#7d1013"/><stop offset=".35" stop-color="#c9282b"/><stop offset=".6" stop-color="#b01d21"/><stop offset="1" stop-color="#7d1013"/></linearGradient><pattern id="whP" width="46" height="20" patternUnits="userSpaceOnUse"><rect width="46" height="20" fill="url(#whF)"/></pattern><radialGradient id="whL"><stop offset="0" stop-color="#fff3c4" stop-opacity=".5"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient></defs>
        ${area(-600, 980, 'url(#whP)')}<ellipse cx="156" cy="180" rx="290" ry="280" fill="url(#whL)"/><path d="M${X0} 366h${FW}v10h-${FW}z" fill="#ffc93d" stroke="${INK}" stroke-width="3"/>
        ${area(376, 46, '#c98544', 5)}${reps(24, i => { const x = X0 + i * 52; return `<path d="M${x + (180 - x) * .12} 378L${x} 422" stroke="#a9682e" stroke-width="3"/>`; })}${area(422, 700, '#6b3517', 5)}<path d="M${X0} 482h${FW}" stroke="#ffc93d" stroke-width="5"/>
        <ellipse cx="190" cy="410" rx="170" ry="9" fill="${INK}" opacity=".35"/>
        <path d="M${CX} ${CY}L92 402h28l36-118 36 118h28z" fill="#8a5a2c" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><rect x="62" y="396" width="286" height="15" rx="6" fill="#a9682e" stroke="${INK}" stroke-width="5"/>
        <rect x="329" y="${CY - 26}" width="17" height="${234 - CY + 174}" rx="5" fill="#a9682e" stroke="${INK}" stroke-width="5"/>
        <g transform="translate(${CX} ${CY})"><g class="wh"><circle r="${R + 16}" fill="#d99a24" stroke="${INK}" stroke-width="5"/><circle r="${R + 9}" fill="none" stroke="#f3c65a" stroke-width="4"/>${P.list.map((x, i) => { const a = i * seg - seg / 2, b = a + seg, f = n <= 7 ? two(x.n, 92, big, 11) : (q => ({ s: q.s, ls: [q.t] }))(fit(x.n, 92, big, 10)); return `<path d="M0 0L${pt(a, R)}A${R} ${R} 0 ${seg > 180 ? 1 : 0} 1 ${pt(b, R)}Z" fill="${col[ci(i)]}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><text transform="rotate(${i * seg})" text-anchor="end" font-size="${f.s}" font-weight="700" fill="${txt[ci(i)]}" font-family='${FONT}'>${f.ls.map((l, k) => `<tspan x="${R - 12}" y="${(f.s * .36 + (k - (f.ls.length - 1) / 2) * f.s * 1.3).toFixed(1)}">${esc(l)}</tspan>`).join('')}</text>`; }).join('')}
          ${P.list.map((x, i) => { const p = pt(i * seg - seg / 2, R + 8).split(' '); return `<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="#fffaf0" stroke="${INK}" stroke-width="3"/>`; }).join('')}<circle r="33" fill="#ffd34d" stroke="${INK}" stroke-width="5"/><path d="M0-19l5.600 12 13 1.500-9.600 9 2.600 13L0 10l-11.600 6.500 2.600-13-9.600-9 13-1.500z" fill="#e2443c" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/></g></g>
        <g transform="translate(337.500 ${CY})"><g class="fp"><path d="M4-11H-10L-42 0-10 11H4z" fill="#fffaf0" stroke="${INK}" stroke-width="4.500" stroke-linejoin="round"/></g><circle r="8" fill="#e2443c" stroke="${INK}" stroke-width="4"/></g>
`);
      const wh = st.querySelector('.wh'), fp = st.querySelector('.fp'), home = -P.wi * seg + rnd(-.3, .3) * seg, K = 3.3; let a = 0, th = 0, last = 0, slow = 0;
      const show = na => { if (na !== a) { const s = na > a ? 1 : -1, q = (na + seg / 2) / seg, k = Math.floor(q), d = (s > 0 ? q - k : 1 - q + k) * seg;   // องศาหลังหมุดผ่านลิ้น: หมุดดันลิ้นไปทางที่หมุน แล้วหลุด ลิ้นดีดกลับ
          if (d < 4.5) th = -s * Math.max(6, d * 4.6); else if (k !== last) th = -s * 14; else th *= .62; last = k; } else th *= .7;
        a = na; wh.setAttribute('transform', `rotate(${a.toFixed(2)})`); fp.setAttribute('transform', `rotate(${th.toFixed(1)})`); };
      let g = null, v = 0, tm = 0, sum = 0, idle = performance.now(), fire = 0, want = 0, hint = 0; const un = ring(st, CX + 92, CY - 66);
      const ang = q => Math.atan2(q[1] - CY, q[0] - CX);
      const off = touch(st, { down: q => { if (Math.hypot(q[0] - CX, q[1] - CY) > R + 40) return; un(); g = ang(q); v = sum = 0; tm = performance.now(); want = a; },
        move: q => { if (g === null) return; const n0 = ang(q), da = adiff(n0, g) * 180 / Math.PI, t = performance.now(), dt = Math.max(4, t - tm); g = n0; tm = t; sum += da; want += da; v = v * .6 + da / dt * .4; },
        up: () => { if (g === null) return; g = null; idle = performance.now(); if (performance.now() - tm > 130) v = 0; if (Math.abs(v) > .1) fire = v; else if (Math.abs(sum) > 50) fire = Math.sign(sum) * .3; } });
      await until(st, (dt, t) => { if (t > 700 && !hint) { hint = 1; say('ปัดวงล้อหมุนเองได้เลย'); } show(want); return fire || (g === null && performance.now() - idle > 3200); }); off(); un();
      const go1 = (s, min) => { let A = home; const t = a + s * min; A += Math.ceil((s > 0 ? t - A : A - t) / 360) * 360 * s; return A; }, a0 = a, tick = t => { if (t > .6 && !slow) { slow = 1; say('ช้าลงแล้ว…'); } };
      if (fire) { const s = Math.sign(fire), sp = Math.min(1.7, Math.abs(fire)), A = go1(s, Math.max(620, Math.min(1900, sp * 1600))), D = Math.abs(A - a0), T = Math.max(3400, Math.min(6600, D * K / sp)); say(sp > 1 ? 'แรงมาก!' : 'หมุนแล้ว…'); await run(wh, T, t => { show(a0 + (A - a0) * (1 - Math.pow(1 - t, K))); tick(t); }); }
      else { const A = go1(1, 1700), S = .1, all = S / 2 + (1 - S) / K; say('หมุนแล้ว…'); await run(wh, 5600, t => { show(a0 + (A - a0) * (t < S ? t * t / (2 * S) : S / 2 + (1 - S) / K * (1 - Math.pow(1 - (t - S) / (1 - S), K))) / all); tick(t); }); }
      fp.setAttribute('transform', ''); say('หยุดแล้ว!'); await wait(1000);
    },
    /* หยอดเหรียญ → บิด → ไข่ใบล่างจมลงช่อง (โหลเหลือน้อยลง 1) → ตกลงถาด → เปิดเจอกระดาษชื่อ */
    async gacha(st, items, w, say) {
      const cap = (c, r) => `<path d="M${-r} 0a${r} ${r} 0 0 1 ${2 * r} 0z" fill="${c}"/><path d="M${-r} 0a${r} ${r} 0 0 0 ${2 * r} 0z" fill="#fffaf0"/><circle r="${r}" fill="none" stroke="${INK}" stroke-width="3"/><path d="M${-r} 0H${r}" stroke="${INK}" stroke-width="3"/><path d="M${-r * .5} ${-r * .55}q${r * .25}-${r * .25} ${r * .6}-${r * .2}" stroke="#fff" stroke-width="3.5" stroke-linecap="round" fill="none" opacity=".85"/>`;
      const slots = []; [[5, 158], [4, 127], [5, 96], [4, 65]].forEach(q => { for (let i = 0; i < q[0]; i++) slots.push([180 + (i - (q[0] - 1) / 2) * 36, q[1]]); });
      const cc = slots.map((p, i) => CAPC[(i * 5 + 1) % 6]), wc = cc[2], rot = slots.map(() => rnd(-60, 60));
      const box = (x, y, a, b, c) => `<g transform="translate(${x} ${y})" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><rect x="-26" y="${-a}" width="52" height="${a}" rx="4" fill="${b}"/><rect x="-17" y="${-a + 9}" width="34" height="${a - 24}" rx="4" fill="#fffaf0"/><circle cy="${-a / 2 - 3}" r="8" fill="${c}"/></g>`;
      const shelf = (y, l) => `<path d="M${X0} ${y}h${FW}v11h-${FW}z" fill="#fffaf0" stroke="${INK}" stroke-width="4"/>` + l;
      st.innerHTML = SVG(`${area(-600, 960, '#cfeee8')}${reps(24, i => `<rect x="${X0 + i * 50}" y="-600" width="25" height="960" fill="#bfe6de"/>`)}
          ${shelf(92, box(22, 91, 62, '#ff944d', '#4aa8ff') + box(338, 91, 54, '#b07cf0', '#ffc23d') + box(-42, 91, 54, '#45c98a', '#ff6b6b') + box(402, 91, 62, '#4aa8ff', '#ff944d'))}${shelf(226, box(24, 225, 56, '#4aa8ff', '#ff6b6b') + box(336, 225, 62, '#ffc23d', '#45c98a') + box(-38, 225, 62, '#ff6b6b', '#fffaf0') + box(398, 225, 56, '#ff944d', '#b07cf0'))}
          ${area(352, 12, '#fffaf0', 4)}${area(364, 760, '#f3c98f')}${reps(12, i => `<path d="M${X0 + i * 100} 1100L${180 + (X0 + i * 100 - 180) * .55} 366" stroke="#e3b272" stroke-width="3"/>`)}
          <ellipse cx="180" cy="410" rx="134" ry="12" fill="${INK}" opacity=".22"/><path d="M92 390h28v18H92zM240 390h28v18h-28z" fill="#5b4a52" stroke="${INK}" stroke-width="4"/>
          <circle cx="180" cy="104" r="101" fill="#eafaff" stroke="${INK}" stroke-width="5"/><g clip-path="url(#gcC)"><g class="caps">${slots.map((p, i) => `<g transform="translate(${p[0]} ${p[1]}) rotate(${rot[i].toFixed(0)})">${cap(cc[i], 18.5)}</g>`).join('')}</g></g><clipPath id="gcC"><circle cx="180" cy="104" r="98"/></clipPath>
          <path d="M108 70a80 80 0 0 1 42-42" stroke="#fff" stroke-width="10" stroke-linecap="round" fill="none"/><path d="M128 14h104l-10-18h-84z" fill="#ffc93d" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
          <path d="M84 176h192l14 26v180q0 12-12 12H82q-12 0-12-12V202z" fill="#ff6b6b" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M72 204h216" stroke="${INK}" stroke-width="4"/><path d="M80 214v160" stroke="#ff9d9d" stroke-width="6" stroke-linecap="round"/>
          <rect x="222" y="222" width="42" height="56" rx="8" fill="#fffaf0" stroke="${INK}" stroke-width="4"/><path d="M243 234v32" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>${TX(243, 298, 13, '1 เหรียญ', '#fff')}
          <circle cx="150" cy="250" r="36" fill="#fffaf0" stroke="${INK}" stroke-width="4"/><g transform="translate(150 250)"><g class="kn"><g transform="translate(-150 -250)"><rect x="120" y="239" width="60" height="22" rx="11" fill="#ffc93d" stroke="${INK}" stroke-width="4"/><circle cx="150" cy="250" r="7" fill="${INK}"/></g></g></g>
          <clipPath id="gcD"><path d="M106 304h88v84h-88z"/></clipPath><path d="M106 384v-62q0-18 18-18h52q18 0 18 18v62z" fill="#5c1f2a" stroke="${INK}" stroke-width="4"/><g clip-path="url(#gcD)"><g class="drop" transform="translate(150 270)">${cap(wc, 23)}</g></g><path d="M98 362h104v16q0 10-10 10h-84q-10 0-10-10z" fill="#ff9d9d" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
          <g class="coin" opacity="0"><circle r="18" fill="#ffd34d" stroke="${INK}" stroke-width="4"/><circle r="10" fill="none" stroke="#c98a1b" stroke-width="3"/></g>`)
        + `<div class="gc-dim"></div>` + `<svg class="big" width="360" height="420" viewBox="-180 -200 360 420" style="opacity:0"><g class="hb"><path d="M-84 0a84 84 0 0 0 168 0z" fill="#fffaf0" stroke="${INK}" stroke-width="5"/><path d="M-56 34q14 30 42 38" stroke="#eadfca" stroke-width="8" stroke-linecap="round" fill="none"/></g></svg><div class="gc-pp"></div><svg class="big" width="360" height="420" viewBox="-180 -200 360 420" style="opacity:0"><g class="ht"><path d="M-84 0a84 84 0 0 1 168 0z" fill="${wc}" stroke="${INK}" stroke-width="5"/><path d="M-50-38q16-24 44-28" stroke="#fff" stroke-width="9" stroke-linecap="round" fill="none" opacity=".85"/></g></svg>`;
      const Q = s => st.querySelector(s), caps = [...st.querySelectorAll('.caps>g')], coin = Q('.coin'), kn = Q('.kn'), drop = Q('.drop'), bigs = [...st.querySelectorAll('.big')], pp = Q('.gc-pp');
      await wait(350); say('หยอดเหรียญ…');
      await run(st, 800, t => { const k = 1 - Math.pow(1 - Math.min(1, t / .6), 3), z = t > .6 ? (t - .6) / .4 : 0; coin.setAttribute('opacity', z >= 1 ? 0 : Math.min(1, t * 6)); coin.setAttribute('transform', `translate(${(330 - 87 * k).toFixed(1)} ${(350 - 100 * k).toFixed(1)}) scale(${(1 - .82 * Math.min(1, z * 2)).toFixed(2)} ${(1 - .5 * Math.max(0, z * 2 - 1)).toFixed(2)})`); });
      await wait(120); say('หมุนลูกบิดเองได้เลย');
      const place = (i, x, y, r) => caps[i].setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(0)})`);
      const mix = t => { const m = Math.sin(t * Math.PI); slots.forEach((p, i) => { const a = t * 26 + i * 1.9, dn = t > .55 ? Math.pow((t - .55) / .45, 1.6) : 0; if (i === 2) return place(i, p[0], p[1] + 46 * dn, rot[i] + 60 * dn); const s = i > 4 && Math.abs(p[0] - 180) < 40 ? dn * 9 : 0; place(i, p[0] + Math.sin(a) * 3.5 * m, p[1] + s - Math.abs(Math.sin(a * 1.3)) * 6 * m, rot[i] + Math.sin(a) * 14 * m); }); };
      let pg = 0, kr = 0, g = null, auto = 0, idle = performance.now(); const un = ring(st, 150, 250), ka = q => Math.atan2(q[1] - 250, q[0] - 150);
      const off = touch(st, { down: q => { if (Math.hypot(q[0] - 150, q[1] - 250) < 80) { g = ka(q); un(); say('บิด… แกร๊ก…'); } }, move: q => { if (g === null || auto) return; const n = ka(q), d = adiff(n, g); g = n; kr += d * 180 / Math.PI; pg = Math.min(1, pg + Math.abs(d) / (Math.PI * 2)); }, up: (q, s0, tap) => { if (g !== null && tap) auto = 1; g = null; idle = performance.now(); } });
      await until(st, dt => { if (!auto && g === null && performance.now() - idle > (pg ? 1100 : 2600)) { auto = 1; un(); say('บิด… แกร๊ก…'); } if (auto) { const d = Math.min(1 - pg, dt / 1.5); pg += d; kr += d * 360; } kn.setAttribute('transform', `rotate(${kr.toFixed(1)})`); mix(pg); return pg >= 1; }); off(); un();
      caps[2].remove(); await wait(120);
      await run(drop, 900, t => { const y = t < .4 ? 270 + 87 * Math.pow(t / .4, 2) : 357 - Math.abs(Math.sin((t - .4) / .6 * Math.PI * 2)) * 16 * (1 - t); drop.setAttribute('transform', `translate(150 ${y.toFixed(1)}) rotate(${(-70 * (1 - t)).toFixed(0)})`); });
      say('ออกมาแล้ว ข้างในคืออะไรนะ…'); await wait(250);
      drop.setAttribute('opacity', 0); st.closest('.rf').classList.add('dim'); go(Q('.gc-dim'), [{ opacity: 0 }, { opacity: 1 }], 420);
      await Promise.all(bigs.map(b => go(b, [{ opacity: 1, transform: 'translate(-30px,157px) scale(.27)' }, { opacity: 1, transform: 'none' }], 560, { easing: 'cubic-bezier(.3,1.25,.5,1)' })));
      const ht = Q('.ht'); let lift = 0, tg = 0, pop = 0, hold = 0, id2 = performance.now(), wob = 0; const un2 = ring(st, 180, 150); say('ดึงฝาไข่ขึ้น หรือแตะเลย');
      const off2 = touch(st, { down: () => { hold = 1; un2(); }, move: (q, s0) => { tg = Math.max(0, Math.min(70, s0[1] - q[1])); }, up: (q, s0, tap) => { hold = 0; id2 = performance.now(); if (tap) pop = 1; else tg = 0; } });
      await until(st, dt => { const t = performance.now() - id2; if (!hold && t > 1300 && t < 2100) wob = Math.sin(t / 45) * 8; else wob = hold ? Math.sin(performance.now() / 30) * lift * .05 : 0; if (!hold && t > 2100) pop = 1; lift += (tg - lift) * Math.min(1, dt * 18); ht.setAttribute('transform', `translate(0 ${(-lift * .55).toFixed(1)}) rotate(${(-lift * .12).toFixed(1)})`); bigs.forEach(b => { b.style.rotate = wob.toFixed(1) + 'deg'; }); return pop || lift > 46; }); off2(); un2(); bigs.forEach(b => { b.style.rotate = ''; });
      const f = twoB(items[w].n, 172, 28, 20); pp.innerHTML = `<span style="font-size:${f.s}px">${f.ls.map(esc).join('<br>')}</span>`; say('เปิดดูเลย!');
      go(Q('.ht'), [{ transform: `translate(0,${-lift * .55}px) rotate(${-lift * .12}deg)` }, { transform: 'translate(96px,-112px) rotate(48deg)' }], 460, { easing: 'cubic-bezier(.2,.8,.4,1)' }); go(Q('.hb'), [{ transform: 'none' }, { transform: 'translateY(52px)' }], 460);
      await go(pp, [{ opacity: 1, transform: 'translateY(58px) scale(.34,.2)' }, { opacity: 1, transform: 'translateY(0) scale(.5,.3)', offset: .4 }, { opacity: 1, transform: 'none' }], 700, { easing: 'cubic-bezier(.3,1.2,.5,1)' }); await wait(1000);
    },
    /* ตู้ใสมีพัดลมที่ฐาน: ฉลากกองอยู่ก้นตู้ → เปิดลม ปลิวทุกใบ (อ่านชื่อได้) → ใบเดียวเข้าปล่องด้านบน → ปิดลม ใบอื่นตกกอง → คลี่ */
    async box(st, items, w, say) {
      const P = pick(items, w, 12), pc = ['#ffc9be', '#fff0a8', '#bfe2ff', '#c9efc2', '#e2ceff'], rep = Math.max(1, Math.ceil(6 / P.list.length));
      const prize = { bear: (x, y, c) => `<g transform="translate(${x} ${y})" stroke="${INK}" stroke-width="3" fill="${c}"><circle cx="-13" cy="-49" r="7"/><circle cx="13" cy="-49" r="7"/><ellipse cy="-13" rx="17" ry="15"/><circle cy="-37" r="17"/><ellipse cy="-32" rx="7" ry="5.500" fill="#fff3d9" stroke="none"/><path d="M-6-40h.1M6-40h.1M0-34h.1" stroke-width="5" stroke-linecap="round"/></g>`,
        gift: (x, y, c) => `<g transform="translate(${x} ${y})" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><rect x="-20" y="-32" width="40" height="32" fill="${c}"/><path d="M0-32V0M-20-20h40" stroke="#fff3d9" stroke-width="6"/><rect x="-20" y="-32" width="40" height="32" fill="none"/><path d="M0-32q-16-16-17-4 2 6 17 4 15 2 17-4-1-12-17 4z" fill="#fff3d9"/></g>` };
      const shelf = y => `<rect x="${X0}" y="${y}" width="${FW}" height="12" fill="#c98544" stroke="${INK}" stroke-width="4"/><path d="M${X0} ${y + 19}h${FW}" stroke="#eabf73" stroke-width="9"/>`;
      st.innerHTML = SVG(`${area(-600, 960, '#ffe3a8')}${reps(24, i => `<path d="M${X0 + i * 50}-600v960" stroke="#f7cd80" stroke-width="3"/>`)}
          ${shelf(110)}${shelf(236)}${prize.bear(24, 109, '#c98a5a')}${prize.gift(338, 109, '#7a5cd6')}${prize.gift(20, 235, '#ff8a3d')}${prize.bear(338, 235, '#f3a6b5')}${prize.gift(-44, 109, '#45b98a')}${prize.bear(406, 109, '#c98a5a')}${prize.bear(-44, 235, '#f3a6b5')}${prize.gift(404, 235, '#4aa8ff')}
          ${area(366, 28, '#d98b45', 5)}<path d="M${X0} 374h${FW}" stroke="#f0b070" stroke-width="5"/>${area(394, 700, '#a3352b', 5)}${reps(24, i => `<path d="M${X0 + i * 50} 396h25v700h-25z" fill="#8c2b1d"/>`)}<ellipse cx="180" cy="372" rx="142" ry="7" fill="${INK}" opacity=".35"/>
          <rect x="56" y="70" width="248" height="212" fill="#f2fcff" stroke="${INK}" stroke-width="5"/><path d="M80 74v204M280 74v204" stroke="#d5eef5" stroke-width="4"/><rect x="154" y="28" width="52" height="46" fill="#f2fcff"/>`)
        + `<div class="sl"></div>`
        + SVG(`<path d="M154 72V30M206 72V30" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M162 66V38" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M48 60h106v16H48zM206 60h106v16H206z" fill="#ffc93d" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
          <path d="M56 76v206M304 76v206" stroke="${INK}" stroke-width="6"/><path d="M74 94v110M88 90v48" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".4"/>
          <path d="M44 280h272l10 90H34z" fill="#2f9e8f" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M50 290h260" stroke="#6fd0c2" stroke-width="5" stroke-linecap="round"/>${reps(9, i => `<path d="M${76 + i * 26} 280h14" stroke="#123a38" stroke-width="5"/>`)}
          <circle cx="92" cy="329" r="30" fill="#123a38" stroke="${INK}" stroke-width="4"/><g transform="translate(92 329)"><g class="fan">${reps(4, i => `<path d="M0 0Q18-20 4-25-12-20 0 0z" fill="#bfe9e2" transform="rotate(${i * 90})"/>`)}</g><circle r="6" fill="#ffc93d" stroke="${INK}" stroke-width="3"/><path d="M-29 0h58M0-29v58" stroke="${INK}" stroke-width="2.500" opacity=".7"/><circle r="17" fill="none" stroke="${INK}" stroke-width="2.500" opacity=".7"/></g>
          <rect x="136" y="306" width="132" height="46" rx="8" fill="#fffaf0" stroke="${INK}" stroke-width="4"/>${TX(202, 338, 25, 'จับฉลาก', '#8c2b1d')}<circle cx="290" cy="318" r="7" class="led" fill="#5b2020" stroke="${INK}" stroke-width="3"/><rect x="281" y="334" width="18" height="22" rx="4" fill="#fffaf0" stroke="${INK}" stroke-width="3"/><rect class="sw" x="284" y="345" width="12" height="8" rx="2" fill="#e2443c"/>`)
        + `<div class="top"></div><div class="bx-big"></div>`;
      const Q = q => st.querySelector(q), sl = Q('.sl'), fan = Q('.fan'), big = Q('.bx-big'), LY = 268, ps = [];
      for (let r = 0; r < rep; r++) P.list.forEach((x, i) => { const d = document.createElement('div'); d.className = 'bx-p'; d.style.position = 'absolute'; const f = two(x.n, 88, P.list.length > 9 ? 12 : 14, 11); d.style.fontSize = f.s + 'px'; d.style.lineHeight = f.ls.length > 1 ? 1.2 : 1.35; d.style.background = pc[i % 5]; d.innerHTML = f.ls.map(esc).join('<br>'); sl.appendChild(d); ps.push({ d, i, win: i === P.wi && !r, hw: d.offsetWidth / 2, hh: d.offsetHeight / 2 }); });
      const order = ps.map((p, i) => i).sort(() => Math.random() - .5);
      ps.forEach((p, i) => { const o = order[i], row = Math.floor(o / 3); p.fy = LY - 2 - row * 15; p.x = 180 + (o % 3 - 1) * 62 + rnd(-8, 8); p.x = Math.min(300 - p.hw, Math.max(60 + p.hw, p.x)); p.y = p.fy; p.vx = p.vy = 0; p.b = rnd(-9, 9); p.a = p.b; p.s = rnd(0, 6); });
      const put = p => { p.d.style.transform = `translate(${(p.x - p.hw).toFixed(1)}px,${(p.y - p.hh).toFixed(1)}px) rotate(${p.a.toFixed(1)}deg)`; }; ps.forEach(put);
      let F = null, pw = 0, on = 0, T = 0, fa = 0, lt = performance.now(), W = ps.find(p => p.win), held = false, live = true;
      const step = dt => { T += dt; pw += (on - pw) * Math.min(1, dt * (on ? 5 : 3)); fa += pw * dt * 1500;
        ps.forEach(p => { if (p === W && held) return; const dx = p.x - 180, u = Math.max(0, 1 - Math.abs(dx) / 75);
          const ax = pw * (Math.sin(T * 2.3 + p.s * 3) * 520 + (p.y < 130 ? Math.sign(dx || 1) * 420 : p.y > 200 ? -Math.sign(dx) * 620 : 0)), ay = 620 - pw * (u * 2050 + 170 + Math.sin(T * 3.1 + p.s * 5) * 330);
          if (F) { const fx = p.x - F[0], fy = p.y - F[1], fr = Math.hypot(fx, fy) || 1; if (fr < 78) { const q = (1 - fr / 78) * 5200 * dt; p.vx += fx / fr * q; p.vy += fy / fr * q; } }   // 👆 นิ้วกวน = ลมผลักออก
          p.vx = (p.vx + ax * dt) * (1 - 1.6 * dt); p.vy = (p.vy + ay * dt) * (1 - 1.6 * dt); p.x += p.vx * dt; p.y += p.vy * dt;
          if (p.x < 60 + p.hw) { p.x = 60 + p.hw; p.vx = Math.abs(p.vx) * .7; } if (p.x > 300 - p.hw) { p.x = 300 - p.hw; p.vx = -Math.abs(p.vx) * .7; } if (p.y < 86 + p.hh) { p.y = 86 + p.hh; p.vy = Math.abs(p.vy) * .5; } if (p.y > p.fy) { p.y = p.fy; p.vy = -Math.abs(p.vy) * .15; if (!on) p.vx *= .8; }
          const air = Math.min(1, (p.fy - p.y) / 25); p.a += (p.b * (1 - air) + air * Math.sin(T * 3.4 + p.s * 4) * 24 - p.a) * Math.min(1, dt * 9); put(p); });
        fan.setAttribute('transform', `rotate(${(fa % 360).toFixed(0)})`); };
      const loop = now => { if (!live || !st.isConnected) return; const n = Math.min(4, Math.ceil(Math.max(0, now - lt) / 17)), dt = Math.min(.068, Math.max(0, (now - lt) / 1000)) / (n || 1); for (let i = 0; i < n; i++) step(dt); lt = now; requestAnimationFrame(loop); }; requestAnimationFrame(loop);
      let tapB = 0, seen = 0, lastT = 0; const off = touch(st, { down: q => { F = q; seen++; lastT = performance.now(); if (q[1] > 284) tapB = 1; }, move: q => { F = q; lastT = performance.now(); }, up: () => { F = null; lastT = performance.now(); } });
      let un = ring(st, 202, 329); say('แตะ "จับฉลาก" เปิดลม'); await until(st, (dt, t) => tapB || t > 2600); un(); tapB = 0;
      Q('.sw').setAttribute('y', 337); Q('.sw').setAttribute('fill', '#45c98a'); Q('.led').setAttribute('fill', '#7dff9b'); on = 1; say('เปิดลม… ปลิวแล้ว!');
      let h1 = 0, h2 = 0; const c0 = seen; await until(st, (dt, t) => { if (t > 900 && !h1) { h1 = 1; say('เอานิ้วกวนฉลากได้เลย'); } if (t > 2300 && !h2) { h2 = 1; un = ring(st, 202, 329); say('พร้อมแล้วแตะ "จับฉลาก"'); } if (t < 1200) tapB = 0; return tapB || t > 11000 || (t > 5000 && (seen === c0 || performance.now() - lastT > 2600)); }); off(); F = null; un();
      say('ใบไหนจะขึ้นปล่อง…'); await wait(450);
      held = true; const a = { x: W.x, y: W.y, a: W.a }, ez = t => t * t * (3 - 2 * t);
      await run(st, 620, t => { const k = ez(t); W.x = a.x + (180 - a.x) * k; W.y = a.y + (126 - a.y) * k; W.a = a.a + (-90 - a.a) * k; W.d.style.zIndex = 3; put(W); });
      await run(st, 520, t => { W.y = 126 - 102 * t * t; put(W); });
      on = 0; Q('.sw').setAttribute('y', 345); Q('.sw').setAttribute('fill', '#e2443c'); Q('.led').setAttribute('fill', '#5b2020'); say('ได้ใบนี้!'); Q('.top').appendChild(W.d);
      await run(st, 520, t => { const k = ez(t); W.y = 24 - 6 * Math.sin(t * Math.PI) + 26 * k; W.a = -90 + 90 * k; put(W); W.d.style.transform += ` scale(${(1 + .7 * k).toFixed(2)})`; });
      const f = twoB(items[w].n, 226, 36, 24); big.style.background = pc[W.i % 5]; big.innerHTML = `<span style="font-size:${f.s}px">${f.ls.map(esc).join('<br>')}</span>`; W.d.style.opacity = 0;
      await go(big, [{ opacity: 1, transform: 'translateY(-112px) scale(.5,.3)' }, { opacity: 1, transform: 'translateY(-30px) scale(.9,.34)', offset: .5 }, { opacity: 1, transform: 'none' }], 720, { easing: 'cubic-bezier(.3,1.1,.5,1)' });
      await wait(1100); live = false;
    },
    /* ป้ายไฟใหญ่หน้าตลาด ตั้งบนเสาสองต้น ไฟวิ่งทีละช่อง ช้าลงจนค้างช่องเดียว */
    async lights(st, items, w, say) {
      const P = pick(items, w, 12), n = P.list.length, cols = n <= 2 || n === 4 ? 2 : 3, rows = Math.ceil(n / cols), cw3 = (320 - (cols - 1) * 7) / cols, h = [0, 104, 100, 82, 72][rows], GH = rows * h + (rows - 1) * 7, top = Math.max(0, (326 - GH - 62) / 2), B = top + 62 + GH, ac = ['#e8483f', '#2f9e8f', '#e08a1e', '#4c74d9'];
      const stall = (x, c, s) => `<g transform="translate(${x} 398) scale(${s})" stroke="#0b1128" stroke-width="4" stroke-linejoin="round"><path d="M-30-44V0M30-44V0"/><rect x="-32" y="-24" width="64" height="24" fill="#8a5a3a"/><path d="M-28-46h56v22h-56z" fill="#ffd98a"/><path d="M-32-68h64l8 22h-80z" fill="${c}"/><path d="M-13-68l-3 22h16v-22zM13-68h12l6 22h-15z" fill="#fff3d9"/><circle cy="-36" r="4" fill="#fff8d8" stroke="none"/></g>`;
      const chase = []; const cw = 340, ch = GH + 20, per = 2 * (cw + ch), N = Math.round(per / 34 / 2) * 2; for (let i = 0; i < N; i++) { let d = i * per / N, x, y; if (d < cw) [x, y] = [d, 0]; else if ((d -= cw) < ch) [x, y] = [cw, d]; else if ((d -= ch) < cw) [x, y] = [cw - d, ch]; else [x, y] = [0, ch - (d - cw)]; chase.push(`<circle class="rf-bl ${i % 2 ? 'o' : ''}" cx="${10 + x}" cy="${top + 47 + y}" r="4.200" fill="#ffe08a"/>`); }
      const wire = (y, d) => `<path d="M${X0} ${y}${reps(6, () => `q100 ${d} 200 0`)}" fill="none" stroke="#0b1128" stroke-width="3"/>${reps(30, i => { const u = (i % 5 + .5) / 5, x = X0 + i * 40 + 20; return `<circle class="rf-bl ${i % 2 ? 'o' : ''}" cx="${x}" cy="${y + 2 * u * (1 - u) * d + 7}" r="5" fill="${['#ffd34d', '#ff8a5c', '#7fd6ff'][i % 3]}"/>`; })}`;
      st.innerHTML = SVG(`<defs><linearGradient id="ltS" x2="0" y2="1"><stop offset="0" stop-color="#0e1838"/><stop offset="1" stop-color="#37427f"/></linearGradient></defs>${area(-600, 1000, 'url(#ltS)')}${reps(26, i => `<circle cx="${X0 + (i * 173) % FW}" cy="${-190 + (i * 67) % 260}" r="${1.2 + i % 3 * .5}" fill="#fff" opacity=".7"/>`)}<circle cx="70" cy="-128" r="22" fill="#ffeeb8"/>
          <path d="M${X0} 400V300h60v-40h70v60h50v-90h60v70h70v-50h60v80h60v-110h70v90h50v-50h70v70h60v-90h60v60h70v-40h60v80h70v-60h60v40h200v100z" fill="#1b2650"/>${reps(22, i => `<rect x="${-400 + i * 53}" y="${320 + (i * 37) % 50}" width="7" height="8" fill="#ffd98a" opacity=".5"/>`)}
          ${wire(-82, 44)}${area(396, 700, '#3a3148')}<path d="M${X0} 396h${FW}" stroke="#0b1128" stroke-width="5"/>${reps(9, i => `<path d="M${X0 + i * 150} 1000L${180 + (X0 + i * 150 - 180) * .5} 400" stroke="#463c56" stroke-width="4"/>`)}
          <path d="M58 ${B}V398M302 ${B}V398" stroke="#0b1128" stroke-width="20"/><path d="M58 ${B}V398M302 ${B}V398" stroke="#7c88a8" stroke-width="10"/>${stall(-54, '#4c74d9', 1)}${stall(12, '#e8483f', .9)}${stall(118, '#2f9e8f', .9)}${stall(182, '#e08a1e', .95)}${stall(246, '#e8483f', .9)}${stall(350, '#4c74d9', .9)}${stall(416, '#2f9e8f', 1)}
          <path d="M80 ${top + 42}V${top + 12}q0-12 12-12h176q12 0 12 12v30z" fill="#e8483f" stroke="#0b1128" stroke-width="5"/>${TX(180, top + 32, 24, 'กินไหนดี', '#fff6d8')}
          <rect x="0" y="${top + 38}" width="360" height="${GH + 38}" rx="14" fill="#5a2230" stroke="#0b1128" stroke-width="5"/><rect x="15" y="${top + 52}" width="330" height="${GH + 10}" rx="8" fill="#0b1128"/>${chase.join('')}`)
        + SVG(`<path d="M166 404h28v20h-28z" fill="#5b6684" stroke="#0b1128" stroke-width="4"/><ellipse cx="180" cy="404" rx="33" ry="13" fill="#7c88a8" stroke="#0b1128" stroke-width="4"/><g class="sb"><path d="M156 392v8a24 9 0 0 0 48 0v-8z" fill="#a3262b" stroke="#0b1128" stroke-width="4"/><ellipse cx="180" cy="391" rx="24" ry="10" fill="#ff4d4d" stroke="#0b1128" stroke-width="4"/><path d="M166 388q8-5 18-4" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".8"/></g>`)
        + `<div class="lt-g${rows > 3 ? ' sm' : ''}" style="top:${top + 57}px">${P.list.map((x, i) => `<div class="lt-s" style="height:${h}px;width:${cw3 - .1}px">${x.e}${nm(x, cw3 - 12, cols < 3 ? 18 : 15, 11)}</div>`).join('')}</div>`;
      const cs = [...st.querySelectorAll('.lt-s')], lit = i => cs.forEach((c, j) => c.classList.toggle('on', j === i)); await wait(400); say('ไฟวิ่งแล้ว…');
      let i = 0, stop = 0, h1 = 0, acc = 0; const un = ring(st, 180, 392), off = touch(st, { down: () => { stop = 1; } }); lit(0);
      await until(st, (dt, t) => { if (t > 500 && !h1) { h1 = 1; say('กดปุ่มแดงหยุดไฟเองได้เลย'); } acc += dt; if (acc > .075) { acc = 0; i = (i + 1) % n; lit(i); } return (stop && t > 350) || t > 4600; }); off(); un();
      const sb = st.querySelector('.sb'); go(sb, [{ transform: 'none' }, { transform: 'translateY(7px)' }, { transform: 'none' }], 260); say('ช้าลงแล้ว… จะหยุดช่องไหน'); let left = (P.wi - i + n) % n; while (left < 9) left += n; const total = left;
      for (let s = 1; s <= total && st.isConnected; s++) { await wait(75 + Math.pow(s / total, 3) * 470); i = (i + 1) % n; lit(i); }
      await wait(350); cs.forEach((c, i) => { if (i !== P.wi) c.classList.add('off'); }); say('ไฟค้างที่ช่องนี้!');
      const c = cs[P.wi]; for (let i = 0; i < 3; i++) { c.classList.remove('on'); await wait(110); c.classList.add('on'); await wait(170); }
      await wait(900);
    },
    /* ต้นส้มมงคลหน้าหน้าต่างกลม แขวนซองแดง: ลมพัดแรงขึ้น → เชือกหลุด 1 ซอง ร่วงลงพื้น → เปิดซอง ดึงการ์ดออก */
    async ang(st, items, w, say) {
      const pos = [[86, 134], [149, 164], [213, 162], [278, 136], [120, 70], [180, 88], [242, 68]], n = pos.length, wi = [1, 2, 5][ri(3)];
      const coin = r => `<circle r="${r}" fill="#ffd34d" stroke="${INK}" stroke-width="${r > 12 ? 5 : 2.500}"/><rect x="${-r * .3}" y="${-r * .3}" width="${r * .6}" height="${r * .6}" fill="#c4221f" stroke="${INK}" stroke-width="${r > 12 ? 4 : 2}"/>`;
      const env = `<rect x="-19" y="0" width="38" height="54" rx="4" fill="#e8362d" stroke="${INK}" stroke-width="3.500"/><path d="M-18 2Q0 28 18 2" fill="#c4221f" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><g transform="translate(0 25)">${coin(8)}</g>`;
      const orange = (x, y) => `<g transform="translate(${x} ${y})"><circle r="13" fill="#ff9a2e" stroke="${INK}" stroke-width="3.500"/><path d="M-6-5q3-4 7-3" stroke="#ffd08a" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M0-12q4-8 11-6-2 8-11 6z" fill="#8fce5a" stroke="${INK}" stroke-width="2.500"/></g>`;
      const lantern = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0-500V-26" stroke="#ffd34d" stroke-width="3"/><ellipse rx="30" ry="25" fill="#f0483c" stroke="${INK}" stroke-width="3"/><path d="M-11-23q-9 23 0 46M11-23q9 23 0 46" fill="none" stroke="#a5161a" stroke-width="3"/><path d="M-14-29h28v8h-28zM-14 21h28v8h-28z" fill="#ffd34d" stroke="${INK}" stroke-width="2.500"/><path d="M0 29v20M-6 29v14M6 29v14" stroke="#ffd34d" stroke-width="3" stroke-linecap="round"/></g>`;
      const puff = (o, f) => [[180, 52, 50], [122, 70, 48], [238, 70, 48], [80, 114, 44], [280, 114, 44], [130, 136, 50], [230, 136, 50], [180, 112, 60]].map(c => `<circle cx="${c[0]}" cy="${c[1]}" r="${c[2] + o}" fill="${f}"/>`).join('');
      st.innerHTML = SVG(`${area(-600, 960, '#b51d1c')}${reps(24, i => `<path d="M${X0 + i * 50}-600v960" stroke="#a31517" stroke-width="4"/>`)}<circle cx="180" cy="162" r="156" fill="#ffe9b8" stroke="#8a4a1a" stroke-width="16"/><circle cx="180" cy="162" r="164" fill="none" stroke="${INK}" stroke-width="4"/><circle cx="180" cy="162" r="148" fill="none" stroke="${INK}" stroke-width="4"/>
          <path d="M36 196q36-40 72-16 30-32 72-6 38-28 74 0 42-20 70 22a148 148 0 0 1-288 0z" fill="#f6cf8b"/>${lantern(8, -20, .8)}${lantern(352, 0, .8)}
          ${area(350, 14, '#8a4a1a', 4)}${area(364, 740, '#d9964e')}${reps(12, i => `<path d="M${X0 + i * 100} 1100L${180 + (X0 + i * 100 - 180) * .55} 366" stroke="#c07d3a" stroke-width="4"/>`)}
          <ellipse cx="180" cy="388" rx="86" ry="10" fill="${INK}" opacity=".28"/><g class="tr" style="transform-origin:180px 316px"><path d="M170 320q6-70-4-130l-34-50M176 220l44-70M190 320q-6-70 4-130" fill="none" stroke="${INK}" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/><path d="M180 320V170M168 196l-34-54M184 216l36-64" fill="none" stroke="#9a5b2e" stroke-width="17" stroke-linecap="round"/>
          ${puff(5, INK)}${puff(0, '#4fa348')}<path d="M86 88q12-20 32-18M200 16q24-4 36 14M152 116q14-14 34-10M254 104q16-10 32 0M92 140q12 12 28 9" stroke="#79c564" stroke-width="7" stroke-linecap="round" fill="none"/>${[[62, 100], [152, 44], [212, 38], [298, 102], [180, 164], [92, 84], [268, 86], [58, 130], [302, 134]].map(o => orange(o[0], o[1])).join('')}</g>
          <path d="M112 316h136l-14 66q-2 8-10 8h-88q-8 0-10-8z" fill="#2f6fb5" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M104 304h152v18H104z" fill="#4a8fd6" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><g transform="translate(180 354)">${coin(17)}</g>
          <g class="es">${pos.map(p => `<g transform="translate(${p[0]} ${p[1]})"><g class="e"><path class="str" d="M0-2V26" stroke="#ffd34d" stroke-width="3.500"/><circle r="4" fill="#ffd34d" stroke="${INK}" stroke-width="2.500"/><g class="b" transform="translate(0 24)">${env}</g></g></g>`).join('')}</g><g class="lf"></g><g class="fly"></g>`)
        + `<div class="gc-dim" style="background:rgba(70,8,8,.66)"></div><div class="an-b">${`<svg width="176" height="236" viewBox="0 0 176 236" style="overflow:visible"><rect x="4" y="4" width="168" height="228" rx="12" fill="#a5161a" stroke="${INK}" stroke-width="5"/><path class="fo" d="M6 8Q88-96 170 8z" fill="#c4221f" stroke="${INK}" stroke-width="5" stroke-linejoin="round" style="transform-origin:88px 8px;opacity:0"/></svg><div class="an-c"></div><svg width="176" height="236" viewBox="0 0 176 236"><path d="M4 12Q88 82 172 12V220q0 12-12 12H16q-12 0-12-12z" fill="#e8362d" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M18 40v178h140V40" fill="none" stroke="#ffd34d" stroke-width="3"/><g transform="translate(88 156)">${coin(30)}</g><g class="fc" style="transform-origin:88px 8px"><path d="M6 8Q88 112 170 8z" fill="#c4221f" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/></g></svg>`}</div>`;
      const Q = s => st.querySelector(s), es = [...st.querySelectorAll('.e')], tr = Q('.tr'), lf = Q('.lf'), an = Q('.an-b'); let wind = 0, goal = .35, live = true; const t0 = performance.now();
      const leaves = Array.from({ length: 12 }, (_, i) => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'path'); g.setAttribute('d', 'M-8 0Q0-8 8 0 0 8-8 0z'); g.setAttribute('fill', i % 3 ? '#79c564' : '#ffd34d'); g.setAttribute('stroke', INK); g.setAttribute('stroke-width', '2'); lf.appendChild(g); return { g, o: rnd(0, 1), y: rnd(-60, 260), v: rnd(.7, 1.2) }; });
      const loop = now => { if (!live || !st.isConnected) return; const T = (now - t0) / 1000; wind += (goal - wind) * .05; tr.style.transform = `skewX(${(-wind * 2.4 - Math.sin(T * 3.4) * Math.abs(wind) * 1.5).toFixed(2)}deg)`;
        es.forEach((e, i) => { if (e.gone) return; const k = 330 - pos[i][1], sx = Math.tan((wind * 2.4 + Math.sin(T * 3.4) * Math.abs(wind) * 1.5) * Math.PI / 180) * k; e.setAttribute('transform', `translate(${sx.toFixed(1)} 0) rotate(${(-wind * 16 + Math.sin(T * 5.2 + i * 1.3) * wind * 17).toFixed(1)})`); });
        leaves.forEach(l => { l.o += (.002 + .011 * wind) * l.v; const u = ((l.o % 1) + 1) % 1; l.g.setAttribute('opacity', Math.min(1, Math.max(0, Math.abs(wind) * 2 - .8)).toFixed(2)); l.g.setAttribute('transform', `translate(${(-60 + u * 480).toFixed(1)} ${(l.y + Math.sin(u * 9 + l.y) * 26 + u * 60).toFixed(1)}) rotate(${(u * 900).toFixed(0)})`); }); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
      let en = 0, px = null, lm = 0, used = 0, auto = 0, h1 = 0; const un = ring(st, 180, 236);
      const off = touch(st, { down: q => { px = q[0]; un(); }, move: q => { const d = q[0] - px; px = q[0]; if (Math.abs(d) > .5) { used = 1; en += Math.min(40, Math.abs(d)); goal = Math.sign(d) * Math.min(1.35, .55 + en / 700); lm = performance.now(); } }, up: () => { px = null; } });
      await until(st, (dt, t) => { if (t > 600 && !h1) { h1 = 1; say('ปัดซ้าย-ขวา ให้ลมพัดซอง'); } if (!used && t > 3000) auto += dt; if (auto) { goal = auto > 1.7 ? 1.25 : 1; if (auto > .1 && h1 === 1) { h1 = 2; un(); say('ลมมาแล้ว…'); } } else if (used) { if (en > 480 && h1 < 3) { h1 = 3; say('แรงอีกนิด… ซองจะหล่นแล้ว'); } if (performance.now() - lm > 350) goal *= Math.pow(.25, dt); if (performance.now() - lm > 2600) { used = 0; auto = .2; } } return auto > 2.8 || (en > 1150 && t > 1900); }); off(); un();
      const e = es[wi], m = e.getAttribute('transform').match(/-?[\d.]+/g).map(Number), r0 = m[2], rr = r0 * Math.PI / 180, sx = pos[wi][0] + m[0] - Math.sin(rr) * 24, sy = pos[wi][1] + Math.cos(rr) * 24, F = Q('.fly'), b = e.querySelector('.b');
      e.gone = true; b.setAttribute('transform', ''); F.appendChild(b); e.setAttribute('opacity', 0); goal = .15; say('หล่นแล้ว!');
      const gx = wi === 1 ? 70 : wi === 2 ? 292 : 64, gy = 352;
      await run(st, 1150, t => { const k = t * t * .55 + t * .45; b.setAttribute('transform', `translate(${(sx + (gx - sx) * t + Math.sin(t * 9) * 16 * (1 - t)).toFixed(1)} ${(sy + (gy - sy) * k).toFixed(1)}) rotate(${(r0 * (1 - t) + Math.sin(t * 9) * 26 * (1 - t) + 6 * t).toFixed(1)})`); });
      await run(st, 220, t => b.setAttribute('transform', `translate(${gx} ${gy - Math.sin(t * Math.PI) * 9}) rotate(6)`)); say('แตะซองเปิดเลย'); { let tp = 0; const u2 = ring(st, gx, gy + 26), o2 = touch(st, { down: () => { tp = 1; } }); await until(st, (dt, t) => tp || t > 1900); u2(); o2(); }
      const f = twoB(items[w].n, 124, 27, 18); Q('.an-c').innerHTML = `<span style="font-size:${f.s}px">${f.ls.map(esc).join('<br>')}</span>`;
      b.setAttribute('opacity', 0); st.closest('.rf').classList.add('dim'); go(Q('.gc-dim'), [{ opacity: 0 }, { opacity: 1 }], 420); say('เปิดซอง…');
      await go(an, [{ opacity: 1, transform: `translate(${gx - 180}px,${gy + 27 - 268}px) scale(.23) rotate(6deg)` }, { opacity: 1, transform: 'none' }], 620, { easing: 'cubic-bezier(.3,1.15,.5,1)' }); await wait(250);
      await go(Q('.fc'), [{ transform: 'none' }, { transform: 'scaleY(.02)' }], 200, { easing: 'ease-in' }); Q('.fc').style.opacity = 0; go(Q('.fc'), [{ opacity: 0 }, { opacity: 0 }], 1);
      go(Q('.fo'), [{ opacity: 1, transform: 'scaleY(.02)' }, { opacity: 1, transform: 'none' }], 220, { easing: 'ease-out' }); await wait(260);
      await go(Q('.an-c'), [{ transform: 'none' }, { transform: 'translateY(-112px)' }], 620, { easing: 'cubic-bezier(.3,1.2,.5,1)' }); say('ได้แล้ว!'); await wait(1100); live = false;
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
    root.innerHTML = `<button type="button" class="rf-skip">ข้าม</button>
      <div class="rf-in"><div class="rf-h">${esc(o.title || 'แมวกวักจับฉลาก')}</div><div class="rf-hold" aria-hidden="true"><div class="rf-st"></div></div><div class="rf-say" role="status">${o.how === 'tie' ? 'คะแนนเสมอ แมวขอชี้ขาด' : esc(meta[2])}</div></div>`;
    document.body.appendChild(root);
    const inn = root.querySelector('.rf-in'), hold = root.querySelector('.rf-hold'), st = root.querySelector('.rf-st'), say = t => { const s = root.querySelector('.rf-say'); if (s) s.textContent = t; };
    const size = () => { const k = Math.min(innerWidth * .95 / 360, (innerHeight - 170) / 420, 1.35); hold.style.width = 360 * k + 'px'; hold.style.height = 420 * k + 'px'; st.style.transform = `scale(${k})`; };
    size(); addEventListener('resize', size);
    let skipped = false, lab = ''; const sk = root.querySelector('.rf-skip'); sk.onclick = () => { skipped = true; };
    if (!RM()) { let t = 0; try { await Promise.race([SCENES[key](st, items, w, say, o.seed).then(x => { lab = x || ''; }), new Promise(r => { t = setInterval(() => { if (skipped) r(); }, 80); })]); } catch (e) { console.warn(e); } clearInterval(t); }
    removeEventListener('resize', size); sk.remove();
    inn.innerHTML = `<div class="rf-ray" aria-hidden="true"></div><div class="rf-rv"><img class="rf-cat" src="jod-cheer.png?v=261" alt=""><div class="rf-card" role="status"><div class="k">${o.how === 'tie' ? 'เสมอกัน แมวชี้ให้' : 'ได้แล้ว!'}${lab ? ' · ' + esc(lab.replace('!', '')) : ''}</div>${win.e}<div class="n">${esc(win.n)}</div></div><button type="button" class="rf-ok">เยี่ยม!</button></div>`;
    if (!RM()) confetti(root);
    await new Promise(ok => { const done = () => { clearTimeout(t); root.remove(); ok(); }; const t = setTimeout(done, 9000), b = root.querySelector('.rf-ok'); b.onclick = done; b.focus({ preventScroll: true }); });
  }
  window.EatFX = { styles: STY, play: play };
})();
