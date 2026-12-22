/* 🎊 แมวกวักจับฉลาก (กินไหนดี) — ฉากสุ่ม 6 แบบ (v225) · หลัก: ทุกอย่างต้องมีเหตุผล ของออกมาเพราะกลไกในฉาก ไม่มีมือ/แขนลอยมาหยิบ
 * slot (ชื่อคีย์เดิม · v226 เจ้าของให้เปลี่ยนจากสล็อตเป็นลุ้นไพ่) ชื่อร้านอยู่บนไพ่คนละใบ แจก 1 ใบ มือมี A♠ กองกลาง 10 J Q♠ บี้ลุ้น K♠ · wheel หมุดบนขอบดีดลิ้นชี้ · gacha ไข่หายจากโหล 1 ลูก ตกลงถาด เปิดมีกระดาษชื่อ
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
.rf{position:fixed;inset:0;z-index:9999;overflow:hidden;color:var(--fg,#fff);font-family:${FONT};background:var(--bg);animation:rfIn .3s ease;-webkit-user-select:none;user-select:none}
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
.t-slot{--bg:#0f5a41;--tt:#ffe08a}
.pk{left:0;top:0;width:112px;height:158px;transform-origin:0 0;will-change:transform}.pk>svg{position:absolute;left:0;top:0;filter:drop-shadow(0 3px 0 rgba(0,0,0,.28))}
.pk .f{display:none}.pk.up .f{display:block}.pk.up .b{display:none}
.pk-sq{left:0;top:0;width:112px;height:158px;transform-origin:0 0}.pk-sq>div{position:absolute;left:0;top:0;width:112px;overflow:hidden}.pk-sq svg{display:block}
.pk-r{left:20px;top:140px;width:320px;height:40px;display:grid;place-items:center;font-weight:700;font-size:20px;color:#ffe9b0;opacity:0}
.pk.gl>svg{filter:drop-shadow(0 0 9px #ffd34d) drop-shadow(0 0 3px #ffd34d)}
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

  /* ---------- ฉาก ---------- */
  const SCENES = {
    /* โต๊ะไพ่มองจากบน: ไพ่ชื่อร้านหงายให้เห็นครบ → คว่ำ สับ แจก 1 ใบ → กองกลาง 10 J Q♠ + 2 ใบ → บี้ใบคว่ำ (พับขอบล่างขึ้น เห็นมุมบนของหน้าไพ่ก่อน) */
    async slot(st, items, w, say, seed) {
      let h = 7; for (const c of String(seed || items.map(x => x.n).join('|') + w)) h = (h * 31 + c.codePointAt(0)) >>> 0;   // ไพ่ชุดเดียวกันทุกเครื่องในรอบเดียวกัน
      const rn = () => { h = (Math.imul(h, 1664525) + 1013904223) >>> 0; return h / 4294967296; }; rn(); rn();
      const P = items.length > 12 ? items.slice(0, 12) : items.slice(); if (w > 11) { P[11] = items[w]; w = 11; } const n = P.length;
      const pool = [['K', 'h'], ['K', 'd'], ['9', 's'], ['8', 's'], ['5', 's'], ['2', 's'], ['A', 'h'], ['A', 'd'], ['Q', 'h'], ['J', 'd'], ['10', 'h'], ['4', 's'], ['K', 'c']]; for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rn() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
      const royal = n < 2 || rn() < Math.max(.3, 1 / n), ks = royal ? w : (w + 1 + Math.floor(rn() * (n - 1))) % n, card = P.map((x, i) => i === ks ? ['K', 's'] : pool.pop());   // K♠ อยู่ในสำรับเสมอ
      const [R, S] = card[w], rank = royal ? 'รอยัลสเตรทฟลัช!' : R === 'K' ? 'สเตรท' : S === 's' ? 'ฟลัช' : 'คู่ ' + R;
      const SUIT = { s: 'M0-16C8-6 16 0 16 7A7.500 7.500 0 0 1 2.500 10Q3 15 7 18H-7Q-3 15-2.500 10A7.500 7.500 0 0 1-16 7C-16 0-8-6 0-16Z', h: 'M0 16C-8 7-16 2-16-6A8 8 0 0 1 0-10A8 8 0 0 1 16-6C16 2 8 7 0 16Z', d: 'M0-18L13 0 0 18-13 0Z', c: 'M0-17a7.500 7.500 0 0 1 6.500 11.200A7.500 7.500 0 1 1 2.500 7Q3 14 7 18H-7Q-3 14-2.500 7A7.500 7.500 0 1 1-6.500-5.800A7.500 7.500 0 0 1 0-17Z' };
      const col = q => q === 'h' || q === 'd' ? '#d42a2a' : '#1d1a24', su = (q, x, y, k, o) => `<path d="${SUIT[q]}" transform="translate(${x} ${y}) scale(${k})" fill="${col(q)}"${o ? ` opacity="${o}"` : ''}/>`;
      const svg = (c, b) => `<svg class="${c}" width="112" height="158" viewBox="0 0 112 158"><rect x="2" y="2" width="108" height="154" rx="11" fill="#fffdf6" stroke="${INK}" stroke-width="4"/>${b}</svg>`;
      const idx = (r0, q) => TX(20, 33, r0 === '10' ? 24 : 28, r0, col(q), r0 === '10' ? 'letter-spacing="-2"' : '') + su(q, 20, 47, .5);
      const face = (r0, q, x) => { const i = idx(r0, q); let m; if (x) { const f = twoB(x.n, 94, 21, 16); m = su(q, 56, 79, 2.300, .1) + f.ls.map((l, k) => TX(56, (86 + (k - (f.ls.length - 1) / 2) * f.s * 1.35).toFixed(1), f.s, esc(l), INK)).join(''); } else m = su(q, 56, 80, 1.900); return svg('f', i + `<g transform="rotate(180 56 79)">${i}</g>` + m); };
      const BK = svg('b', `<rect x="9" y="9" width="94" height="140" rx="6" fill="#b3202b"/><path d="${reps(9, i => `M${9 + i * 23.500 - 94} 149L${9 + i * 23.500} 9M${9 + i * 23.500} 149L${9 + i * 23.500 - 94} 9`)}" stroke="#d9525a" stroke-width="2.500" clip-path="url(#pkB)"/><rect x="9" y="9" width="94" height="140" rx="6" fill="none" stroke="#ffd34d" stroke-width="2.500"/><circle cx="56" cy="79" r="19" fill="#ffd34d" stroke="${INK}" stroke-width="3"/>${su('s', 56, 78, .72)}`);
      const chip = (x, y, c, k) => `<g transform="translate(${x} ${y}) scale(${k || 1})"><circle cy="4" r="17" fill="${INK}" opacity=".35"/><circle r="17" fill="${c}" stroke="${INK}" stroke-width="3.500"/><circle r="13" fill="none" stroke="#fffaf0" stroke-width="5" stroke-dasharray="6.800 6.800"/><circle r="8" fill="${c}" stroke="#fffaf0" stroke-width="2"/></g>`;
      const slots = [0, 1, 2, 3, 4].map(i => 18 + i * 66);
      st.innerHTML = SVG(`<defs><radialGradient id="pkF"><stop offset="0" stop-color="#23936a"/><stop offset="1" stop-color="#0f5a41"/></radialGradient><clipPath id="pkB"><rect x="9" y="9" width="94" height="140" rx="6"/></clipPath></defs>${area(-600, 1700, '#0f5a41')}<circle cx="180" cy="190" r="430" fill="url(#pkF)"/>
          <path d="M${X0} 500Q180 420 780 500V1100H${X0}z" fill="#7a3f1f" stroke="${INK}" stroke-width="6"/><path d="M${X0} 524Q180 444 780 524" fill="none" stroke="#a9612f" stroke-width="7"/>
          <rect x="8" y="22" width="344" height="104" rx="14" fill="none" stroke="#7cc9a4" stroke-width="2.500" opacity=".7"/>${slots.map(x => `<rect x="${x}" y="33" width="58" height="82" rx="7" fill="#0c4d38" opacity=".55"/>`).join('')}${TX(180, 14, 14, 'กองกลาง', '#bfe9d3')}${chip(26, 208, '#d8342f')}${chip(48, 226, '#2f6fb5')}${chip(334, 186, '#ffb52e', .9)}`)
        + `<div class="tb"></div><div class="pk-r"></div>`;
      const tb = st.querySelector('.tb'), pr = st.querySelector('.pk-r'); tb.style.cssText = 'left:0;top:0';
      const T = (x, y, k, a) => `translate(${x}px,${y}px) scale(${k}) rotate(${a || 0}deg)`;
      const mk = (f, x, y, k, a) => { const d = document.createElement('div'); d.className = 'pk'; d.style.position = 'absolute'; d.innerHTML = BK + f; d.p = [x, y, k, a || 0]; d.style.transform = T(...d.p); tb.appendChild(d); return d; };
      const mv = (d, x, y, k, a, ms, o) => { const f = T(...d.p); d.p = [x, y, k, a || 0]; return go(d, [{ transform: f }, { transform: T(...d.p) }], ms, Object.assign({ easing: 'cubic-bezier(.3,.8,.3,1)' }, o || {})); };
      const flip = async (d, ms) => { const [x, y, k, a] = d.p, half = `translate(${x + 56 * k}px,${y}px) scale(${.02 * k},${k * 1.04}) rotate(${a}deg)`; await go(d, [{ transform: T(...d.p) }, { transform: half }], ms / 2, { easing: 'ease-in' }); d.classList.toggle('up'); await go(d, [{ transform: half }, { transform: T(...d.p) }], ms / 2, { easing: 'ease-out' }); };
      // 1) ไพ่ทุกใบ หงายให้เห็นชื่อ
      const cols = n <= 4 ? Math.min(n, n === 4 ? 2 : 3) : n <= 6 || n === 9 ? 3 : 4, rows = Math.ceil(n / cols), k0 = Math.min(cols > 3 ? .74 : .98, 392 / rows / 164), cw = 112 * k0 + 6, chh = 158 * k0 + 6;
      const dim = document.createElement('div'); dim.style.cssText = 'position:absolute;left:-420px;top:-600px;width:1200px;height:1700px;background:rgba(6,40,29,.72)'; tb.appendChild(dim);
      say(n > 1 ? 'หนึ่งในนี้คือ K♠' : 'ไพ่ใบเดียว'); const cs = P.map((x, i) => { const rw = Math.floor(i / cols), m = Math.min(cols, n - rw * cols), d = mk(face(card[i][0], card[i][1], x), 130, -460, k0, 0); d.classList.add('up'); mv(d, 180 + (i % cols - m / 2) * cw + 3, 205 + (rw - rows / 2) * chh + 3, k0, 0, 420, { delay: i * 55, fill: 'both' }); return d; });
      await wait(1500 + n * 130);
      // 2) คว่ำ รวม สับ แจก
      await Promise.all(cs.map((d, i) => wait(i * 25).then(() => flip(d, 260)))); say('คว่ำ แล้วสับ…');
      await Promise.all(cs.map((d, i) => mv(d, 141 + i * .8, 150 - i * .8, .7, 0, 340)));
      for (let q = 0; q < 3; q++) { await Promise.all(cs.map((d, i) => mv(d, 141 + (i % 2 ? 48 : -48), 150 + (i % 2 ? 5 : -5), .7, i % 2 ? 7 : -7, 140))); cs.forEach(d => { d.style.zIndex = 1 + ri(9); }); await Promise.all(cs.map((d, i) => mv(d, 141 + i * .8, 150 - i * .8, .7, 0, 150))); }
      const me = cs[w], ace = mk(face('A', 's'), 124, -460, .96, 0); go(dim, [{ opacity: 1 }, { opacity: 0 }], 300); me.style.zIndex = 12; ace.style.zIndex = 11; say('แจกเข้ามือ');
      cs.forEach((d, i) => { if (i !== w) mv(d, 141, -460, .7, 0, 420, { delay: 180 }); }); await mv(me, 190, 224, .96, 3, 380); await mv(ace, 62, 226, .96, -3, 300); await flip(ace, 260); say('ในมือเปิด A♠ แล้ว 1 ใบ');
      // 3) กองกลาง
      const bd = [['10', 's'], ['J', 's'], ['Q', 's'], ['3', 'd'], ['7', 'c']].map((c, i) => mk(face(c[0], c[1]), 150, -460, .52, 0)); await Promise.all(bd.map((d, i) => mv(d, slots[i], 33, .52, 0, 300, { delay: i * 80, fill: 'both' })));
      for (let i = 0; i < 5; i++) { await flip(bd[i], 250); if (i === 1) say('10♠ J♠ …'); if (i === 2) { say('10 J Q โพดำ!'); await wait(350); } }
      say('ขาด K♠ ใบเดียว = รอยัล!'); await wait(500);
      // 4) บี้: d = ส่วนที่พับขึ้นมา · ครีบที่พับ = ขอบบนของหน้าไพ่
      mv(ace, 16, 244, .84, -5, 420); const Z = 1.32; await mv(me, 176, 196, Z, 0, 420);
      const sq = document.createElement('div'); sq.className = 'pk-sq'; sq.style.cssText += `;position:absolute;z-index:13;transform:${T(176, 196, Z, 0)}`; sq.innerHTML = `<div class="k">${BK}</div><div class="v" style="filter:drop-shadow(0 -3px 3px rgba(0,0,0,.35))">${face(R, S, P[w])}</div><div class="fd" style="top:154px;height:4px;background:${INK}"></div>`; tb.appendChild(sq); me.style.opacity = 0; go(me, [{ opacity: 0 }, { opacity: 0 }], 1);
      const bk = sq.querySelector('.k'), fl = sq.querySelector('.v'), fd = sq.querySelector('.fd'); let cur = 0;
      const peel = d => { cur = d; const off = d; bk.style.height = Math.max(0, 158 - d) + 'px'; bk.style.transform = `translateY(${off}px)`; fl.style.height = d + 'px'; fl.style.transform = `translateY(${158 - d}px)`; fd.style.opacity = d > 2 && d < 146 ? 1 : 0; }; peel(0);
      const to = (d, ms, e) => { const a = cur; return run(sq, ms, t => peel(a + (d - a) * (e ? e(t) : t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2))); };
      say('ค่อยๆ บี้…'); await to(9, 700); await to(6, 260); await to(17, 900); say(S === 'h' || S === 'd' ? 'แดง…' : 'ดำ!'); await wait(260); await to(13, 260); await to(25, 900); await wait(250); await to(37, 700); say(R === 'K' ? 'K !!' : 'เลข ' + R); await wait(420); await to(62, 520); await wait(royal ? 420 : 200);
      say(royal ? 'K♠ มาแล้ว!!' : 'ได้ ' + rank); await to(158, 420);
      if (royal) { go(sq, [{ filter: 'none' }, { filter: 'drop-shadow(0 0 14px #ffd34d)' }], 300); [ace, bd[0], bd[1], bd[2]].forEach((d, i) => { d.classList.add('gl'); d.style.zIndex = 14; const q = T(...d.p); go(d, [{ transform: q }, { transform: q + ' translateY(-12px)' }, { transform: q }], 420, { delay: i * 90 }); }); }
      pr.textContent = rank; pr.style.zIndex = 15; if (royal) { pr.style.fontSize = '27px'; pr.style.color = '#ffd34d'; } go(pr, [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'none' }], 320, { easing: 'cubic-bezier(.3,1.7,.5,1)' });
      await wait(royal ? 1900 : 1500); return rank;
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
      const wh = st.querySelector('.wh'), fp = st.querySelector('.fp'), end = 360 * 6 - P.wi * seg + rnd(-.3, .3) * seg, S = .1, K = 3.3, all = S / 2 + (1 - S) / K; let th = 0, last = -1, slow = 0;
      await wait(500); say('หมุนแล้ว…');
      await run(wh, 6000, t => {
        const e = (t < S ? t * t / (2 * S) : S / 2 + (1 - S) / K * (1 - Math.pow(1 - (t - S) / (1 - S), K))) / all, a = end * e; wh.setAttribute('transform', `rotate(${a.toFixed(2)})`);
        const q = (a + seg / 2) / seg, k = Math.floor(q), d = (q - k) * seg;   // องศาหลังหมุดผ่านระดับลิ้น: หมุดดันปลายลิ้นลง แล้วหลุด ลิ้นดีดกลับ
        if (a > 1 && k > 0 && d < 4.5) th = -Math.max(6, d * 4.6); else if (k !== last && k > 0) th = -14; else th *= .62; last = k; fp.setAttribute('transform', `rotate(${th.toFixed(1)})`);
        if (t > .66 && !slow) { slow = 1; say('ช้าลงแล้ว…'); }
      });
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
          <circle cx="150" cy="250" r="36" fill="#fffaf0" stroke="${INK}" stroke-width="4"/><g class="kn" style="transform-origin:150px 250px"><rect x="120" y="239" width="60" height="22" rx="11" fill="#ffc93d" stroke="${INK}" stroke-width="4"/><circle cx="150" cy="250" r="7" fill="${INK}"/></g>
          <clipPath id="gcD"><path d="M106 304h88v84h-88z"/></clipPath><path d="M106 384v-62q0-18 18-18h52q18 0 18 18v62z" fill="#5c1f2a" stroke="${INK}" stroke-width="4"/><g clip-path="url(#gcD)"><g class="drop" transform="translate(150 270)">${cap(wc, 23)}</g></g><path d="M98 362h104v16q0 10-10 10h-84q-10 0-10-10z" fill="#ff9d9d" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
          <g class="coin" opacity="0"><circle r="18" fill="#ffd34d" stroke="${INK}" stroke-width="4"/><circle r="10" fill="none" stroke="#c98a1b" stroke-width="3"/></g>`)
        + `<div class="gc-dim"></div>` + `<svg class="big" width="360" height="420" viewBox="-180 -200 360 420" style="opacity:0"><g class="hb"><path d="M-84 0a84 84 0 0 0 168 0z" fill="#fffaf0" stroke="${INK}" stroke-width="5"/><path d="M-56 34q14 30 42 38" stroke="#eadfca" stroke-width="8" stroke-linecap="round" fill="none"/></g></svg><div class="gc-pp"></div><svg class="big" width="360" height="420" viewBox="-180 -200 360 420" style="opacity:0"><g class="ht"><path d="M-84 0a84 84 0 0 1 168 0z" fill="${wc}" stroke="${INK}" stroke-width="5"/><path d="M-50-38q16-24 44-28" stroke="#fff" stroke-width="9" stroke-linecap="round" fill="none" opacity=".85"/></g></svg>`;
      const Q = s => st.querySelector(s), caps = [...st.querySelectorAll('.caps>g')], coin = Q('.coin'), kn = Q('.kn'), drop = Q('.drop'), bigs = [...st.querySelectorAll('.big')], pp = Q('.gc-pp');
      await wait(350); say('หยอดเหรียญ…');
      await run(st, 800, t => { const k = 1 - Math.pow(1 - Math.min(1, t / .6), 3), z = t > .6 ? (t - .6) / .4 : 0; coin.setAttribute('opacity', z >= 1 ? 0 : Math.min(1, t * 6)); coin.setAttribute('transform', `translate(${(330 - 87 * k).toFixed(1)} ${(350 - 100 * k).toFixed(1)}) scale(${(1 - .82 * Math.min(1, z * 2)).toFixed(2)} ${(1 - .5 * Math.max(0, z * 2 - 1)).toFixed(2)})`); });
      await wait(120); say('บิด… แกร๊ก…');
      const k = go(kn, [0, 120, 110, 240, 230, 360].map((d, i) => ({ transform: `rotate(${d}deg)`, offset: [0, .28, .36, .62, .7, 1][i] })), 1700);
      const place = (i, x, y, r) => caps[i].setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(0)})`);
      await run(st, 1700, t => { const m = Math.sin(t * Math.PI); slots.forEach((p, i) => { const a = t * 26 + i * 1.9, dn = t > .55 ? Math.pow((t - .55) / .45, 1.6) : 0; if (i === 2) return place(i, p[0], p[1] + 46 * dn, rot[i] + 60 * dn); const s = i > 4 && Math.abs(p[0] - 180) < 40 ? dn * 9 : 0; place(i, p[0] + Math.sin(a) * 3.5 * m, p[1] + s - Math.abs(Math.sin(a * 1.3)) * 6 * m, rot[i] + Math.sin(a) * 14 * m); }); });
      await k; caps[2].remove(); await wait(120);
      await run(drop, 900, t => { const y = t < .4 ? 270 + 87 * Math.pow(t / .4, 2) : 357 - Math.abs(Math.sin((t - .4) / .6 * Math.PI * 2)) * 16 * (1 - t); drop.setAttribute('transform', `translate(150 ${y.toFixed(1)}) rotate(${(-70 * (1 - t)).toFixed(0)})`); });
      say('ออกมาแล้ว ข้างในคืออะไรนะ…'); await wait(250);
      drop.setAttribute('opacity', 0); st.closest('.rf').classList.add('dim'); go(Q('.gc-dim'), [{ opacity: 0 }, { opacity: 1 }], 420);
      await Promise.all(bigs.map(b => go(b, [{ opacity: 1, transform: 'translate(-30px,157px) scale(.27)' }, { opacity: 1, transform: 'none' }], 560, { easing: 'cubic-bezier(.3,1.25,.5,1)' })));
      await wait(200); await Promise.all(bigs.map(b => go(b, [0, -8, 8, -10, 10, -5, 0].map(d => ({ transform: `rotate(${d}deg)` })), 700)));
      const f = twoB(items[w].n, 172, 28, 20); pp.innerHTML = `<span style="font-size:${f.s}px">${f.ls.map(esc).join('<br>')}</span>`; say('เปิดดูเลย!');
      go(Q('.ht'), [{ transform: 'none' }, { transform: 'translate(96px,-112px) rotate(48deg)' }], 460, { easing: 'cubic-bezier(.2,.8,.4,1)' }); go(Q('.hb'), [{ transform: 'none' }, { transform: 'translateY(52px)' }], 460);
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
      let pw = 0, on = 0, T = 0, fa = 0, lt = performance.now(), W = ps.find(p => p.win), held = false, live = true;
      const step = dt => { T += dt; pw += (on - pw) * Math.min(1, dt * (on ? 5 : 3)); fa += pw * dt * 1500;
        ps.forEach(p => { if (p === W && held) return; const dx = p.x - 180, u = Math.max(0, 1 - Math.abs(dx) / 75);
          const ax = pw * (Math.sin(T * 2.3 + p.s * 3) * 520 + (p.y < 130 ? Math.sign(dx || 1) * 420 : p.y > 200 ? -Math.sign(dx) * 620 : 0)), ay = 620 - pw * (u * 2050 + 170 + Math.sin(T * 3.1 + p.s * 5) * 330);
          p.vx = (p.vx + ax * dt) * (1 - 1.6 * dt); p.vy = (p.vy + ay * dt) * (1 - 1.6 * dt); p.x += p.vx * dt; p.y += p.vy * dt;
          if (p.x < 60 + p.hw) { p.x = 60 + p.hw; p.vx = Math.abs(p.vx) * .7; } if (p.x > 300 - p.hw) { p.x = 300 - p.hw; p.vx = -Math.abs(p.vx) * .7; } if (p.y < 86 + p.hh) { p.y = 86 + p.hh; p.vy = Math.abs(p.vy) * .5; } if (p.y > p.fy) { p.y = p.fy; p.vy = -Math.abs(p.vy) * .15; if (!on) p.vx *= .8; }
          const air = Math.min(1, (p.fy - p.y) / 25); p.a += (p.b * (1 - air) + air * Math.sin(T * 3.4 + p.s * 4) * 24 - p.a) * Math.min(1, dt * 9); put(p); });
        fan.setAttribute('transform', `rotate(${(fa % 360).toFixed(0)})`); };
      const loop = now => { if (!live || !st.isConnected) return; const n = Math.min(4, Math.ceil(Math.max(0, now - lt) / 17)), dt = Math.min(.068, Math.max(0, (now - lt) / 1000)) / (n || 1); for (let i = 0; i < n; i++) step(dt); lt = now; requestAnimationFrame(loop); }; requestAnimationFrame(loop);
      await wait(800); Q('.sw').setAttribute('y', 337); Q('.sw').setAttribute('fill', '#45c98a'); Q('.led').setAttribute('fill', '#7dff9b'); on = 1; say('เปิดลม… ปลิวแล้ว!');
      await wait(3300); say('ใบไหนจะขึ้นปล่อง…'); await wait(500);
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
        + `<div class="lt-g${rows > 3 ? ' sm' : ''}" style="top:${top + 57}px">${P.list.map((x, i) => `<div class="lt-s" style="height:${h}px;width:${cw3 - .1}px">${x.e}${nm(x, cw3 - 12, cols < 3 ? 18 : 15, 11)}</div>`).join('')}</div>`;
      const cs = [...st.querySelectorAll('.lt-s')], total = n * Math.max(2, Math.ceil(26 / n)) + P.wi; await wait(500); say('ไฟวิ่งแล้ว…');
      for (let s = 0; s <= total && st.isConnected; s++) { cs.forEach(c => c.classList.remove('on')); cs[s % n].classList.add('on'); await wait(60 + Math.pow(s / total, 4) * 460); if (s === total - 3) say('จะหยุดช่องไหน…'); }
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
      const loop = now => { if (!live || !st.isConnected) return; const T = (now - t0) / 1000; wind += (goal - wind) * .03; tr.style.transform = `skewX(${(-wind * 2.4 - Math.sin(T * 3.4) * wind * 1.5).toFixed(2)}deg)`;
        es.forEach((e, i) => { if (e.gone) return; const k = 330 - pos[i][1], sx = Math.tan((wind * 2.4 + Math.sin(T * 3.4) * wind * 1.5) * Math.PI / 180) * k; e.setAttribute('transform', `translate(${sx.toFixed(1)} 0) rotate(${(-wind * 16 + Math.sin(T * 5.2 + i * 1.3) * wind * 17).toFixed(1)})`); });
        leaves.forEach(l => { l.o += (.002 + .011 * wind) * l.v; const u = l.o % 1; l.g.setAttribute('opacity', Math.min(1, Math.max(0, wind * 2 - .8)).toFixed(2)); l.g.setAttribute('transform', `translate(${(-60 + u * 480).toFixed(1)} ${(l.y + Math.sin(u * 9 + l.y) * 26 + u * 60).toFixed(1)}) rotate(${(u * 900).toFixed(0)})`); }); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
      await wait(900); goal = 1; say('ลมมาแล้ว…'); await wait(2100); say('ซองไหนจะหล่น…'); goal = 1.25; await wait(1300);
      const e = es[wi], m = e.getAttribute('transform').match(/-?[\d.]+/g).map(Number), r0 = m[2], rr = r0 * Math.PI / 180, sx = pos[wi][0] + m[0] - Math.sin(rr) * 24, sy = pos[wi][1] + Math.cos(rr) * 24, F = Q('.fly'), b = e.querySelector('.b');
      e.gone = true; b.setAttribute('transform', ''); F.appendChild(b); e.setAttribute('opacity', 0); goal = .15; say('หล่นแล้ว!');
      const gx = wi === 1 ? 70 : wi === 2 ? 292 : 64, gy = 352;
      await run(st, 1150, t => { const k = t * t * .55 + t * .45; b.setAttribute('transform', `translate(${(sx + (gx - sx) * t + Math.sin(t * 9) * 16 * (1 - t)).toFixed(1)} ${(sy + (gy - sy) * k).toFixed(1)}) rotate(${(r0 * (1 - t) + Math.sin(t * 9) * 26 * (1 - t) + 6 * t).toFixed(1)})`); });
      await run(st, 220, t => b.setAttribute('transform', `translate(${gx} ${gy - Math.sin(t * Math.PI) * 9}) rotate(6)`)); await wait(300);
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
    inn.innerHTML = `<div class="rf-ray" aria-hidden="true"></div><div class="rf-rv"><img class="rf-cat" src="jod-cheer.png?v=3" alt=""><div class="rf-card" role="status"><div class="k">${o.how === 'tie' ? 'เสมอกัน แมวชี้ให้' : 'ได้แล้ว!'}${lab ? ' · ' + esc(lab.replace('!', '')) : ''}</div>${win.e}<div class="n">${esc(win.n)}</div></div><button type="button" class="rf-ok">เยี่ยม!</button></div>`;
    if (!RM()) confetti(root);
    await new Promise(ok => { const done = () => { clearTimeout(t); root.remove(); ok(); }; const t = setTimeout(done, 9000), b = root.querySelector('.rf-ok'); b.onclick = done; b.focus({ preventScroll: true }); });
  }
  window.EatFX = { styles: STY, play: play };
})();
