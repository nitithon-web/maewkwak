/* 🕹 ตู้เกม (หน้ากิจกรรม) — แมวทอนเงิน · ใช้ทั้งแอปและเว็บกลุ่ม · mkcard.js โหลด mkcast.js แล้วค่อยโหลดไฟล์นี้ตอนเข้าหน้าเกม
 * มุมมองแคชเชียร์: ลูกค้าอยู่ฝั่งตรงข้ามเคาน์เตอร์ ของวางบนเคาน์เตอร์ เงินลูกค้าอยู่ในถาดรับเงิน ลิ้นชักเก็บเงินอยู่ตรงหน้าเรา (แบงก์แถวหลัง เหรียญแถวหน้า)
 * เล่นจริง: หยอดเหรียญตู้ (×1–×3) → หลังบ้านส่งโจทย์ (op gstart) → ส่งคำตอบ+เวลานาฬิกา (op gend) หลังบ้านตรวจและให้แต้มเอง
 * นาฬิกา: 60 วิ · หยุดเดินตอนลูกค้าเดินเข้า/วางของ/ทำท่า (≤2.5 วิต่อคน) · ทอนถูก +1 วิ (ร้านมีจอ) / +3 วิ (ร้านบวกเอง) · คอมโบทุก 5 คน +3 วิ
 * ฝึกเล่น: สุ่มโจทย์ในเครื่อง ไม่ใช้เหรียญ ไม่ได้แต้ม ถาดทอนบอกยอด (เล่นจริงไม่บอก ต้องนับเอง) */
(function () {
  if (window.MKGame) return;
  const C = window.MKCast, shopDef = C.shopDef;
  const COINS = [50, 100, 200, 500, 1000], NOTES = [2000, 5000, 10000, 50000], ALLM = COINS.concat(NOTES);   // หน่วยสตางค์ (เหรียญ 25 สต. แทบไม่ใช้แล้ว ราคาในเกมลงท้าย .50 อย่างมาก)
  const MEDAL = { gold: ['🥇', 'เหรียญทอง'], silver: ['🥈', 'เหรียญเงิน'], bronze: ['🥉', 'เหรียญทองแดง'] };
  const SHOP_IC = { mala: '🍢', mart: '🏪', chow: '🧺', veg: '🥬', tea: '🧋', fair: '🎪' };
  const NORMAL = ['mala', 'mart', 'chow', 'veg', 'tea'];
  const HOLD_MAX = 2500;   // นาฬิกาหยุดได้ไม่เกินนี้ต่อคน (หลังบ้านเผื่อ 2.6 วิ)
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const calm = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  const fmt = n => Number(n || 0).toLocaleString('th-TH');
  const baht = v => { v = Number(v || 0); return (v / 100).toLocaleString('th-TH', v % 100 ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : {}); };
  const CUR = 'กวัก';   // หน่วยเงินสมมติ (ไม่ใช้เงินบาทจริง) · 1 กวัก = 100 เหมียว (เหรียญ 25/50 เหมียว · ลิ้นชักมีแค่ 50)
  const mname = v => v < 100 ? v + ' เหมียว' : v / 100 + ' ' + CUR;
  const ding = big => { try { window.MKCat && MKCat.ding(big); } catch (e) {} };
  let AC = null;
  const sndOn = () => { try { return localStorage.getItem('m:sound') !== '0'; } catch (e) { return true; } };
  function sfx(kind) {   // 🔊 เสียงสั้นๆ ด้วย WebAudio (ไม่มีไฟล์เสียง) · ปิดได้ด้วย LS m:sound = '0'
    if (!sndOn()) return;
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume();
      const t = AC.currentTime, out = AC.createGain(); out.gain.value = .22; out.connect(AC.destination);
      const tone = (f, at, dur, v, type) => { const o = AC.createOscillator(), g2 = AC.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t + at); g2.gain.setValueAtTime(0, t + at); g2.gain.linearRampToValueAtTime(v, t + at + .005); g2.gain.exponentialRampToValueAtTime(.001, t + at + dur); o.connect(g2); g2.connect(out); o.start(t + at); o.stop(t + at + dur + .02); };
      const noise = (at, dur, v, hz) => { const n = AC.createBuffer(1, Math.floor(AC.sampleRate * dur), AC.sampleRate), ch = n.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / ch.length); const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g2 = AC.createGain(); f.type = 'bandpass'; f.frequency.value = hz; g2.gain.value = v; s.buffer = n; s.connect(f); f.connect(g2); g2.connect(out); s.start(t + at); };
      if (kind === 'coin') { tone(2400, 0, .09, .5, 'triangle'); tone(3600, .012, .12, .28, 'sine'); }
      else if (kind === 'note') { noise(0, .09, .7, 3200); noise(.05, .07, .4, 2200); }
      else if (kind === 'rm') tone(900, 0, .06, .25, 'triangle');
      else if (kind === 'till') { noise(0, .06, .5, 600); tone(1568, .05, .35, .35); tone(2093, .09, .45, .3); }
      else if (kind === 'no') { tone(220, 0, .16, .35, 'square'); tone(180, .1, .18, .3, 'square'); }
    } catch (e) {}
  }
  const tap = ms => { try { if (sndOn() && navigator.vibrate && !(navigator.userActivation && !navigator.userActivation.hasBeenActive)) navigator.vibrate(ms || 8); } catch (e) {} };
  const buzz = () => { try { if (localStorage.getItem('m:sound') !== '0' && navigator.vibrate) navigator.vibrate(60); } catch (e) {} };
  const money = (v, cls) => C.money(v, cls);

  /* GAME-GEN:BEGIN — สร้างจาก tools_game_gen.js ด้วย tools_game_sync.py ห้ามแก้ตรงนี้ */
  /** 🧮 สร้างโจทย์แมวทอนเงิน (ใช้ทั้งหน้าเว็บและหลังบ้าน · rnd = ตัวสุ่ม 0..1 · S = shopDef · k = ร้าน)
   * คืน [{it: [[ลำดับของ, จำนวน]], p: ราคารวม (สตางค์), y: ลูกค้าจ่าย (สตางค์)}]
   * ลูกค้า 5 คนแรก: ของอย่างเดียว ยอดไม่เกิน 100 กวัก จ่ายแบงก์ใบถัดไป · ต่อจากนั้นจ่ายเงินแบบคนจริงตามแต่ละร้าน
   * จำนวนต่อชิ้นไม่เกินช่องที่ 6 ของสินค้า (ไข่ซื้อ 1–6 หรือ 10 ฟอง · ลูกอม 2/4/5/10 เม็ด) · ชานม: ท็อปปิ้งไม่เกินจำนวนแก้ว */
  function gameGenCore(rnd, n, S, k) {
    const items = S.it, base = [], tops = [], NOTES = [2000, 5000, 10000, 50000, 100000], qs = [];
    for (let x = 0; x < items.length; x++) (items[x][3] === '+' ? tops : base).push(x);
    const P = x => Math.round(x * 100), pickOf = a => a[Math.floor(rnd() * a.length)];
    for (let i = 0; i < n; i++) {
      const easy = i < 5, it = [];
      const add = (x, q) => { for (let j = 0; j < it.length; j++) if (it[j][0] === x) { it[j][1] += q; return; } it.push([x, q]); };
      if (tops.length) {   // ชานม: แก้ว + ท็อปปิ้ง
        const cups = easy ? 1 : 1 + Math.floor(rnd() * (i < 9 ? 2 : 3));
        for (let c = 0; c < cups; c++) add(pickOf(base), 1);
        const tc = easy ? (rnd() < 0.5 ? 1 : 0) : Math.floor(rnd() * (cups + 1));
        for (let c = 0; c < tc; c++) add(pickOf(tops), 1);
      } else {
        const kinds = easy ? 1 : i < 9 ? 1 + Math.floor(rnd() * 2) : i < 13 ? 2 + Math.floor(rnd() * 2) : 2 + Math.floor(rnd() * 3);
        const pool = easy ? base.filter(x => items[x][2] <= 60) : base, used = {};
        for (let c = 0; c < kinds && c < pool.length; c++) {
          let x = pickOf(pool), g = 0;
          while (used[x] && g++ < 20) x = pickOf(pool);
          used[x] = 1;
          const t = items[x];
          let qm = t[5] || 3;
          if (t[4]) qm = Math.min(qm, easy ? 4 : i < 9 ? 6 : 10);   // ไม้หม่าล่า: ช่วงแรกนับง่าย
          else if (easy) qm = Math.max(1, Math.ceil(qm / 2));
          let q = 1 + Math.floor(rnd() * qm);
          if (t[1] === 'ไข่ไก่') q = [1, 2, 3, 4, 5, 6, 10][Math.floor(rnd() * (easy ? 4 : 7))];
          if (t[1] === 'ลูกอม') q = [2, 4, 5, 10][Math.floor(rnd() * (easy ? 2 : 4))];
          add(x, q);
        }
      }
      const sum = () => it.reduce((s, a) => s + P(items[a[0]][2]) * a[1], 0);
      let p = sum();
      if (easy && p > 10000) { for (let j = 0; j < it.length; j++) it[j][1] = 1; p = sum(); }
      let next = 0;
      for (let j = 0; j < NOTES.length; j++) if (NOTES[j] > p) { next = NOTES[j]; break; }
      if (!next) next = Math.ceil((p + 1) / 100000) * 100000;
      const extra = p % 1000, r = rnd();   // extra = เศษที่ลูกค้าเติมให้ได้เงินทอนเป็นเลขกลมสิบ (เช่น ยอด 85 จ่าย 105)
      let y = next;
      if (!easy) {
        if (k === 'veg' || k === 'chow') y = r < 0.6 ? next : r < 0.9 ? next + extra : (p >= 12000 && p < 50000 ? 50000 : next);   // ตลาด/โชห่วย ไม่รับแบงก์พัน
        else if (k === 'mart') y = r < 0.5 ? next : r < 0.75 ? next + extra : r < 0.9 ? (p >= 4000 && p < 50000 ? 50000 : next) : (p >= 15000 ? 100000 : next);
        else y = r < 0.7 ? next : r < 0.9 ? next + extra : (p >= 8000 && p < 50000 ? 50000 : next);
      }
      if (y <= p) y = next;
      qs.push({ it: it, p: p, y: y });
    }
    return qs;
  }

  /** 🏅 กติกาคะแนน (ใช้ทั้งหน้าเว็บและหลังบ้าน · เจ้าของตัดสิน 4 ธ.ค. 2569)
   * คะแนนต่อคน = ทอนถูก 10 × คอมโบ (×1 · ×2 ตั้งแต่คนที่ 6 · ×3 ตั้งแต่คนที่ 11) + ทิป 5 (ชิ้นน้อยสุด) + ความไว 5/2/0
   * ความไว = เวลาที่ใช้กับลูกค้าคนนั้น (ไม่นับช่วงลูกค้าเดิน) · เหรียญรางวัลดูคะแนน แยกตามความยากของร้าน
   * เทศกาล (ซุ้มงานวัด) ไม่คูณคะแนน แต่คูณแต้มที่ได้ ×2 */
  const GAME_RULE = {
    pos: { medal: [90, 220, 360], fast: [4000, 7000], bonus: 1 },    // มินิมาร์ท (มีจอบอกยอด)
    add: { medal: [70, 190, 320], fast: [6000, 10000], bonus: 3 },    // ดูป้ายแล้วบวกเอง (โชห่วย ผัก ชานม ซุ้ม)
    mala: { medal: [60, 160, 260], fast: [8000, 12000], bonus: 3 }    // นับไม้ตามสี
  };
  const GAME_MEDAL_PT = { bronze: 1, silver: 2, gold: 3 };
  function gameKind(k, pos) { return pos ? 'pos' : k === 'mala' ? 'mala' : 'add'; }
  function gameSpeedPt(dt, kind) { const f = GAME_RULE[kind].fast; return dt <= f[0] ? 5 : dt <= f[1] ? 2 : 0; }
  function gameMedalOf(score, kind) { const m = GAME_RULE[kind].medal; return score >= m[2] ? 'gold' : score >= m[1] ? 'silver' : score >= m[0] ? 'bronze' : ''; }
  /* GAME-GEN:END */
  const genQs = (n, shop, rnd, ymd) => gameGenCore(rnd || Math.random, n, shopDef(shop, ymd), shop);
  let pracBag = [];
  function pracShop() { if (Math.random() < 0.12) return 'fair'; if (!pracBag.length) pracBag = NORMAL.slice().sort(() => Math.random() - 0.5); return pracBag.shift(); }
  function split(x, list) { const g = {}; (list || ALLM).slice().sort((a, b) => b - a).forEach(v => { const n = Math.floor(x / v); if (n) { g[v] = n; x -= n * v; } }); return g; }
  const minCoins = x => Object.values(split(x)).reduce((s, n) => s + n, 0);
  const sumOf = g => Object.keys(g).reduce((s, k) => s + k * g[k], 0);
  const cntOf = g => Object.values(g).reduce((s, n) => s + n, 0);

  /* ───── สินค้าบนเคาน์เตอร์ (ป้ายราคาตามแบบร้านจริง) ───── */
  function itemHtml(S, a, k) {
    const I = S.it[a[0]], q = a[1], d = `style="--d:${(k * 0.12 + 0.5).toFixed(2)}s"`, pr = baht(Math.round(I[2] * 100));
    if (I[4]) {   // หม่าล่า: มัดไม้ เว้นช่องทุก 5 ไม้ (ราคาดูที่ป้ายผนัง)
      let sk = '';
      for (let j = 0; j < q; j++) sk += (j && j % 5 === 0 ? '<i class="gap"></i>' : '') + C.skewer(I[0], I[4], 58);
      return `<div class="mkg-it sk" ${d} aria-label="${esc(I[1])} ${q} ไม้"><div class="mkg-sks">${sk}</div><small>${esc(I[1])}</small></div>`;
    }
    const unit = I[3] && I[3] !== '+' ? I[3] : '';
    const tag = S.pos ? '' : I[3] === '+' ? `<b class="tg mn">+${pr}</b>` : S.k === 'tea' ? `<b class="tg mn">${unit} ${pr}</b>` : S.k === 'chow' ? `<b class="tg st">${I[2] < 1 ? pr + ' ' + CUR : (unit ? unit + ' ' : '') + pr}</b>` : `<b class="tg cb">${unit ? unit + ' ' : ''}${pr}${unit ? '' : ' ' + CUR}</b>`;
    return `<div class="mkg-it" ${d} aria-label="${esc(I[1])} ${q} ${unit ? unit.replace('ละ', '') : 'ชิ้น'}${S.pos ? '' : ' ราคา ' + unit + ' ' + pr + ' ' + CUR}">${C.item(I[0], 46)}${q > 1 ? `<em class="num">×${q}</em>` : ''}<small>${esc(I[1])}</small>${tag}</div>`;
  }
  function teaHtml(S, q) {   // ชานม: ท็อปปิ้งอยู่ในแก้ว (แก้วละ 1 อย่าง) · ป้ายราคาแก้ว + ท็อปปิ้ง
    const cups = [], tops = [];
    q.it.forEach(a => { for (let j = 0; j < a[1]; j++) (S.it[a[0]][3] === '+' ? tops : cups).push(a[0]); });
    const g = [], idx = {};
    cups.forEach((c, j) => { const t = j < tops.length ? tops[j] : -1, key = c + '|' + t; if (idx[key] == null) { idx[key] = g.length; g.push({ c: c, t: t, n: 0 }); } g[idx[key]].n++; });
    return g.map((x, k) => {
      const I = S.it[x.c], T = x.t > -1 ? S.it[x.t] : null, d = `style="--d:${(k * 0.12 + 0.5).toFixed(2)}s"`;
      return `<div class="mkg-it tea" ${d} aria-label="${esc(I[1])}${T ? ' ใส่' + esc(T[1]) : ''} ${x.n} แก้ว ราคาแก้วละ ${I[2]} ${CUR}${T ? ' ท็อปปิ้งเพิ่ม ' + T[2] + ' ' + CUR : ''}">${C.teaCup(I[0], T ? [T[0].split(':')[1]] : [], 50)}${x.n > 1 ? `<em class="num">×${x.n}</em>` : ''}<small>${esc(I[1])}${T ? `<br><i>+${esc(T[1])}</i>` : ''}</small><b class="tg mn">แก้วละ ${I[2]}</b>${T ? `<b class="tg mn tp">+${T[2]}</b>` : ''}</div>`;
    }).join('');
  }
  function posHtml(S, q) {   // จอเครื่องคิดเงินหันมาทางแคชเชียร์
    const lines = q.it.map(a => `<div><span>${esc(S.it[a[0]][1])}${a[1] > 1 ? ' ×' + a[1] : ''}</span><b class="num">${baht(Math.round(S.it[a[0]][2] * 100) * a[1])}</b></div>`).join('');
    return `<div class="mkg-pos" aria-label="ยอดรวม ${baht(q.p)} ${CUR}"><div class="ln">${lines}</div><div class="tt"><span>รวม</span><b class="num">${baht(q.p)}</b></div></div>`;
  }
  function boardHtml(S) {   // ป้ายราคาบนผนังร้านหม่าล่า
    if (S.k !== 'mala') return '';
    const row = k => { const x = S.it.find(i => i[4] === k); return x ? `<span>${C.tipIcon(k, 13)}ไม้${{ g: 'เขียว', r: 'แดง', y: 'ทอง' }[k]}<b>${x[2]}</b></span>` : ''; };
    return `<div class="mkg-board" aria-label="ป้ายราคา"><strong>ราคา (${CUR})</strong>${row('g')}${row('r')}${row('y')}${S.it.filter(i => !i[4] && !/^(cup|water|can)/.test(i[0])).map(x => `<span>${esc(x[1])}<b>${x[2]}</b></span>`).join('')}</div>`;
  }

  /* ───── CSS ───── */
  function css() {
    if (document.getElementById('mkg-css')) return;
    const st = document.createElement('style'); st.id = 'mkg-css';
    st.textContent = `
.mkg-lob{display:grid;gap:12px;padding-bottom:calc(96px + env(safe-area-inset-bottom))}
.mkg-box{background:var(--card,#fff);border-radius:20px;padding:16px;border:2px solid #1c1f1c;box-shadow:0 3px 0 #1c1f1c}
.mkg-box>b{font-size:calc(16px * var(--fs,1))}
.mkg-hero{display:grid;grid-template-columns:auto 1fr;gap:14px;align-items:center;background:linear-gradient(135deg,#fff6d6,#ffe2a0)}
.mkg-hero .ic{width:72px;height:72px;border-radius:20px;background:#c98a4a;border:2px solid #1c1f1c;display:grid;place-items:center;box-shadow:inset 0 -6px 0 rgba(0,0,0,.18)}
.mkg-hero b{font-size:calc(21px * var(--fs,1));display:block;color:#1c1f1c}.mkg-hero p{margin:2px 0 0;color:#4a3a10;font-size:calc(14px * var(--fs,1));line-height:1.45}
.mkg-time{display:inline-flex;align-items:center;gap:6px;margin-top:8px;background:#1c1f1c;color:#ffd54a;border-radius:99px;padding:3px 11px;font-size:calc(13px * var(--fs,1));font-weight:700}
.mkg-purse{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.mkg-pick{display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:5px;border-radius:16px;background:rgba(0,0,0,.06)}
.mkg-pick button{min-height:48px;border:0;border-radius:12px;background:transparent;font:inherit;font-weight:800;font-size:15px;color:inherit;display:flex;align-items:center;justify-content:center;gap:6px;cursor:pointer}
.mkg-pick button[aria-selected="true"]{background:#fff;color:#1c1f1c;box-shadow:0 2px 0 rgba(0,0,0,.18),0 0 0 2px #1c1f1c}
.mkg-earn ul{list-style:none;margin:8px 0 0;padding:0;display:grid;gap:6px}
.mkg-earn li{display:grid;grid-template-columns:24px 1fr auto;gap:8px;align-items:center;font-size:14px}
.mkg-earn li.got{opacity:.55}.mkg-earn li b{font-variant-numeric:tabular-nums}
.mkg-wkbar{position:relative;height:12px;margin:14px 6px 30px;border-radius:6px;background:rgba(0,0,0,.1)}
.mkg-wkbar i{position:absolute;left:0;top:0;bottom:0;border-radius:6px;background:linear-gradient(90deg,#ffd23f,#e8b53a)}
.mkg-wkbar em{position:absolute;top:-6px;transform:translateX(-50%);font-style:normal;text-align:center;display:grid;justify-items:center}
.mkg-wkbar em span{width:22px;height:22px;border-radius:50%;background:#fff;border:2px solid #1c1f1c;font-size:11px;font-weight:800;display:grid;place-items:center}
.mkg-wkbar em.got span{background:#e8b53a}
.mkg-wkbar em small{font-size:10.5px;white-space:nowrap;margin-top:2px;opacity:.75}
.mkg-pc{border-radius:16px;padding:12px;background:#fff8e1;border:2px solid #1c1f1c;display:grid;gap:2px}.mkg-pc.sp{background:linear-gradient(135deg,#fff3c4,#ffd76a)}
.mkg-pc span{font-size:calc(13px * var(--fs,1));color:#5b4a10}.mkg-pc b{font:800 calc(28px * var(--fs,1)) Anuphan,sans-serif;color:#2a2004}.mkg-pc b em{font:600 calc(14px * var(--fs,1)) Anuphan,sans-serif;font-style:normal;color:#7a6830}
.mkg-pc small{font-size:calc(12px * var(--fs,1));color:#6b5a20}
.mkg-sp{border-radius:14px;padding:10px 12px;background:#fde8f1;border:2px solid #1c1f1c;color:#8a1f52;font-size:calc(14px * var(--fs,1))}
.mkg-x{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.mkg-x button{min-height:60px;border-radius:14px;border:2px solid #1c1f1c;background:#fff;font:800 calc(19px * var(--fs,1)) Anuphan,sans-serif;color:#1c1f1c;display:grid;place-items:center;line-height:1.1;cursor:pointer}
.mkg-x button small{font:600 calc(12px * var(--fs,1)) Anuphan,sans-serif;color:#5b625c}
.mkg-x button[aria-pressed=true]{background:#1c1f1c;color:#ffd54a}.mkg-x button[aria-pressed=true] small{color:#e8e2c8}.mkg-x button:disabled{opacity:.35}
.mkx .mkg-box,.mkx .mkg-pc,.mkx .mkg-sp{border:1px solid var(--x-line);box-shadow:none;border-radius:20px}
.mkx .mkg-hero,.mkx .mkg-pc,.mkx .mkg-pc.sp{background:var(--x-card)}
.mkx .mkg-hero .ic{border:0;background:#ffd66b;box-shadow:none}.mkx .mkg-hero b{color:var(--x-ink);line-height:1.4}.mkx .mkg-hero p{color:var(--x-mute)}
.mkx .mkg-pc span,.mkx .mkg-pc small,.mkx .mkg-pc b em{color:var(--x-mute)}.mkx .mkg-pc b{color:var(--x-ink)}
.mkx .mkg-pick{background:var(--x-soft)}.mkx .mkg-pick button{font-weight:700;color:var(--x-mute)}.mkx .mkg-pick button[aria-selected="true"]{background:var(--x-card);color:var(--x-ink);box-shadow:0 1px 3px rgba(0,0,0,.16)}
.mkx .mkg-x button{border:1px solid var(--x-line);background:transparent;color:var(--x-ink)}.mkx .mkg-x button small{color:var(--x-mute)}
.mkx .mkg-x button[aria-pressed=true]{background:#ffe08a;border-color:#ffe08a;color:#2a2004}.mkx .mkg-x button[aria-pressed=true] small{color:#5b4a10}
.mkx .mkg-shops div{border:0;background:var(--x-soft);color:var(--x-ink)}.mkx .mkg-shops div small{color:var(--x-mute)}.mkx .mkg-shops div.sp{background:#33246b;color:#ffe08a}.mkx .mkg-shops div.sp small{color:#ece4ff}
.mkx .mks-book{background:var(--x-card);border:1px solid var(--x-line);box-shadow:none;border-radius:20px;color:var(--x-ink)}.mkx .mks-book .mks-h span,.mkx .mks-book .mks-sh span{color:var(--x-mute)}.mkx .mks-book .mks-pg{background:var(--x-soft);border:0;box-shadow:none;border-radius:14px;color:var(--x-ink)}
.mkx .mkg-go{border:0;box-shadow:none;border-radius:14px}.mkx .mkg-prac{border:1px solid var(--x-line);border-radius:14px;color:var(--x-ink)}
.mkg-go{width:100%;min-height:56px;border-radius:999px;border:2px solid #1c1f1c;background:#ffd54a;font:800 calc(17px * var(--fs,1)) Anuphan,sans-serif;color:#1c1f1c;box-shadow:0 4px 0 #1c1f1c;cursor:pointer}
.mkg-go:active{transform:translateY(3px);box-shadow:0 1px 0 #1c1f1c}.mkg-go:disabled{opacity:.45;box-shadow:none}
.mkg-prac{width:100%;min-height:48px;border-radius:999px;border:2px dashed #8a7a50;background:transparent;font:700 calc(15px * var(--fs,1)) Anuphan,sans-serif;color:var(--text,#1c1f1c);cursor:pointer}.mkg-res .mkg-prac,.mkg-cf .mkg-prac{color:#3a2a08;border-color:#8a7a50}
.mkg-shops{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.mkg-shops div{border:2px solid #1c1f1c;border-radius:14px;padding:8px 4px;text-align:center;background:#fff;color:#1c1f1c;font-size:calc(13px * var(--fs,1));font-weight:700;line-height:1.3}
.mkg-shops div i{display:block;font-style:normal;font-size:22px}.mkg-shops div small{display:block;font-weight:500;color:#5b625c;font-size:calc(11.5px * var(--fs,1))}
.mkg-shops .sp{background:linear-gradient(135deg,#2a1f5c,#5a3a9a);color:#ffd54a}.mkg-shops .sp small{color:#ece4ff}
.mkg-med{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center}
.mkg-med div{border-radius:14px;padding:8px 4px;background:var(--bg2,#f4f5f2);border:2px solid #1c1f1c}.mkg-med i{font-style:normal;font-size:26px;display:block}
.mkg-med b{display:block;font-size:calc(14px * var(--fs,1))}.mkg-med small{font-size:calc(12.5px * var(--fs,1));color:var(--muted,#4f5650)}
.mkg-rules{display:grid;gap:7px;margin:0;padding:0;list-style:none;font-size:calc(14px * var(--fs,1));line-height:1.45}.mkg-rules li{display:grid;grid-template-columns:22px 1fr;gap:6px}
.mkg-best{display:flex;justify-content:space-between;gap:8px;font-size:calc(14px * var(--fs,1));border-top:1.5px dashed #c9bfa0;padding-top:10px}
dialog.mkg-d{width:100vw;max-width:none;height:100vh;height:100dvh;max-height:none;margin:0;border:0;border-radius:0;padding:0;background:#2a1a0e;color:#1c1f1c;overflow:hidden}
dialog.mkg-d::backdrop{background:#000}dialog.mkg-d::before,dialog.mkg-d::after{display:none!important}
.mkg-p{width:100%;height:100%;display:flex;flex-direction:column;box-sizing:border-box;font-family:Anuphan,sans-serif;user-select:none;-webkit-user-select:none;touch-action:manipulation;position:relative;max-width:520px;margin:0 auto;background:#2a1a0e}
.mkg-hud{display:grid;grid-template-columns:44px 1fr auto;gap:8px;align-items:center;padding:max(8px,env(safe-area-inset-top)) 10px 6px;color:#fff}
.mkg-q{width:44px;height:44px;border-radius:50%;border:2px solid #fff;background:transparent;color:#fff;font-size:18px;cursor:pointer}
.mkg-clock{position:relative;display:grid;grid-template-columns:auto 1fr;align-items:center;gap:8px;background:#fff;color:#1c1f1c;border-radius:99px;padding:4px 12px 4px 8px;border:2px solid #1c1f1c}
.mkg-clock .s{font:800 calc(22px * var(--fs,1)) Anuphan,sans-serif;min-width:36px;text-align:center}
.mkg-clock .bar{height:10px;border-radius:99px;background:#eadfc0;overflow:hidden;border:1.5px solid #1c1f1c}.mkg-clock .bar i{display:block;height:100%;background:#3fae5a;transition:width .2s linear}
.mkg-clock.low .bar i{background:#e5484d}.mkg-clock.low .s{color:#d32f2f}.mkg-clock.hold .bar i{background:#9aa3ad}
.mkg-plus{position:absolute;right:6px;top:-6px;font:800 calc(14px * var(--fs,1)) Anuphan,sans-serif;color:#14682f;background:#d6f5df;border:2px solid #1c1f1c;border-radius:99px;padding:0 8px;animation:mkgPlus 1.05s ease-out forwards;pointer-events:none;white-space:nowrap}
@keyframes mkgPlus{0%{opacity:0;transform:translateY(8px)}20%{opacity:1;transform:none}80%{opacity:1}100%{opacity:0;transform:translateY(-14px)}}
.mkg-sc{display:grid;justify-items:end;line-height:1.1}.mkg-sc b{font:800 calc(20px * var(--fs,1)) Anuphan,sans-serif;color:#ffd54a}.mkg-sc small{font-size:calc(12px * var(--fs,1));color:#f0e2c4}
.mkg-shopbar{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:0 12px 6px;color:#f6ead2;font-size:calc(13px * var(--fs,1))}
.mkg-shopbar .shop{font-weight:700;white-space:nowrap}.mkg-shopbar .shop em{font-style:normal;background:#ffd54a;color:#1c1f1c;border-radius:99px;padding:0 6px;margin-left:4px;font-size:calc(11.5px * var(--fs,1))}
.mkg-combo{display:flex;gap:3px;align-items:center}.mkg-combo i{width:10px;height:10px;border-radius:50%;background:#5a4a30;border:1.5px solid #f3e6cc}.mkg-combo i.on{background:#ffd54a}.mkg-combo b{color:#ffd54a;margin-left:4px}
.mkg-scene-w{position:relative;flex:1 1 0;min-height:64px;overflow:hidden;border-top:3px solid #1c1f1c}
.mkg-scene{position:absolute;inset:0;width:100%;height:100%}
.mkg-board{position:absolute;top:8px;left:8px;z-index:2;display:grid;gap:2px;background:#2b2b30;color:#fff;border:3px solid #8a5a2b;border-radius:8px;padding:5px 9px;font-size:calc(12.5px * var(--fs,1));box-shadow:0 3px 0 rgba(0,0,0,.4);min-width:118px}
.mkg-board2{min-width:0;overflow:hidden}.mkg-lob>*{min-width:0}.mkg-bchips{max-width:100%;display:flex;gap:6px;overflow-x:auto;padding:2px 0 8px;scrollbar-width:none}.mkg-bchips::-webkit-scrollbar{display:none}.mkg-bchips button{flex:none;min-height:40px;padding:6px 12px;border-radius:999px;border:1px solid rgba(0,0,0,.14);background:#fff;color:#3a2a08;font:inherit;font-size:calc(13px * var(--fs,1));white-space:nowrap}.mkg-bchips button[aria-selected="true"]{background:#3a2a08;color:#fff;border-color:#3a2a08;font-weight:600}
.mkg-board strong{color:#ffd54a;font-size:calc(12px * var(--fs,1))}.mkg-board span{display:flex;align-items:center;gap:5px}.mkg-board b{color:#ffd54a;margin-left:auto;padding-left:8px}
.mkg-cwr{position:absolute;left:0;right:0;bottom:-8px;display:flex;justify-content:center;pointer-events:none;z-index:1}
.mkg-line{position:absolute;left:0;right:0;bottom:-8px;height:0;pointer-events:none;z-index:1}.mkg-qc{position:absolute;left:50%;bottom:0;width:min(52vw,210px);margin-left:calc(min(52vw,210px) / -2);transform-origin:50% 0;transition:transform .72s cubic-bezier(.45,.05,.4,1)}.mkg-qc svg{width:100%;height:auto;display:block}.mkf-a,.mkf-b{animation:none}.mkg-still .mkf-a,.mkg-still .mkf-b,.mkg-still .mkg-legA,.mkg-still .mkg-legB,.mkg-still .mkg-armA,.mkg-still .mkg-armB{animation:none!important}.mkg-qc.walking .mkf-a,.mkg-walk .mkf-a{animation:mkfStep .52s ease-in-out infinite}.mkg-qc.walking .mkf-b,.mkg-walk .mkf-b{animation:mkfStep .52s ease-in-out -.26s infinite}@keyframes mkfStep{0%,50%,100%{transform:translateY(0)}25%{transform:translateY(-9px)}}.mkg-reg.star{background:#5b2a86;color:#fff;border-color:#2a2320}.mkg-drive{animation:mkgDrive var(--t,28s) linear infinite}.mkg-drive.rev{animation-direction:reverse}@keyframes mkgDrive{from{transform:translateX(-150px)}to{transform:translateX(550px)}}.mkg-runb{animation:mkgRunb 15s linear infinite}@keyframes mkgRunb{0%{transform:translateX(-60px)}40%,50%{transform:translateX(460px)}90%,100%{transform:translateX(-60px)}}.mkf-run{animation:mkfRun .34s ease-in-out infinite}@keyframes mkfRun{50%{transform:translateY(-4px) rotate(2deg)}}.mkf-run .mkf-a{animation:mkfStep .34s ease-in-out infinite}.mkf-run .mkf-b{animation:mkfStep .34s ease-in-out -.17s infinite}.gt,.gs{transform-box:fill-box;transform-origin:50% 100%}.walking .gt-lazy,.mkg-walk .gt-lazy{animation:gtSway .9s ease-in-out infinite;--a:3deg;--y:0px}.walking .gt-light,.mkg-walk .gt-light{animation:gtSway .52s ease-in-out infinite;--a:1.5deg;--y:-4px}.walking .gt-straight,.mkg-walk .gt-straight{animation:none}.walking .gt-skip,.mkg-walk .gt-skip{animation:gtHop .52s ease-in-out infinite;--y:-13px}.walking .gt-slouch,.mkg-walk .gt-slouch{animation:gtSway 1.1s ease-in-out infinite;--a:1.6deg;--y:1px}.walking .gt-soft,.mkg-walk .gt-soft{animation:gtHop .7s ease-in-out infinite;--y:-2px}.walking .gt-heavy,.mkg-walk .gt-heavy{animation:gtSway .8s ease-in-out infinite;--a:4.5deg;--y:2px}.walking .gt-jog,.mkg-walk .gt-jog{animation:gtHop .34s ease-in-out infinite;--y:-9px}.walking .gt-swag,.mkg-walk .gt-swag{animation:gtSway .72s ease-in-out infinite;--a:3.4deg;--y:-1px}.walking .gt-hop,.mkg-walk .gt-hop{animation:gtHop .4s ease-in-out infinite;--y:-18px}@keyframes gtSway{0%,100%{transform:rotate(calc(var(--a)*-1))}25%,75%{transform:translateY(var(--y))}50%{transform:rotate(var(--a))}}@keyframes gtHop{0%,100%{transform:none}50%{transform:translateY(var(--y))}}.idle .gs-jog,.idle .gs-hop{animation:gtHop .5s ease-in-out infinite;--y:-3px}.idle .gs-skip,.idle .gs-light{animation:gtHop 1s ease-in-out infinite;--y:-3px}.idle .gs-lazy,.idle .gs-swag{animation:gtSway 2.8s ease-in-out infinite;--a:1.4deg;--y:0px}.idle .gs-heavy{animation:gtSway 3.4s ease-in-out infinite;--a:1deg;--y:1px}.hop .gs-hop,.hop .gs-skip{animation:gtHop .36s ease-out 2;--y:-26px}.mkg-fans{position:absolute;right:0;bottom:26px;width:110px;height:340px;z-index:0;pointer-events:none}.mkg-fans>svg{display:block;overflow:visible}.mkf-fan{animation:mkfPeek var(--n) linear var(--d) infinite both}@keyframes mkfPeek{0%,34%,100%{transform:translateX(104px)}7%,27%{transform:none}}.mkf-fan .mkf-a{animation:mkfStep .4s ease-in-out infinite}.mkf-fan .mkf-b{animation:mkfStep .4s ease-in-out -.2s infinite}.mkg-fans.duck .mkf-fan{animation:none;transform:translateX(104px);transition:transform .3s}.mkg-gift{position:absolute;left:12px;top:150px;width:118px;padding:8px 8px 9px;background:#fffaf0;border:2.5px solid #2a2320;border-radius:14px;text-align:center;z-index:6;animation:mkgBub .3s ease-out both;color:#2a2320}.mkg-gift svg{width:86px;height:86px}.mkg-gift b{display:block;font-size:13px}.mkg-gift small{display:block;font-size:12px;line-height:1.3;color:#5a4c44}.mks-book{background:#efe2c8;border:2.5px solid #2a2320;border-radius:18px;padding:14px 12px;margin:12px 0;color:#2a2320;text-align:left}.mks-h{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:10px}.mks-h b{font-size:17px}.mks-h span,.mks-un-t{font-size:13px;color:#6a5648}.mks-pg{background:#fffaf0;border-radius:6px;padding:10px;margin-bottom:12px;box-shadow:0 2px 0 #cdb88f}.mks-who{display:flex;gap:10px;align-items:center;margin-bottom:8px}.mks-who .ph{width:62px;height:62px;flex:none;overflow:hidden;background:#cfe4ee;border:4px solid #fff;outline:1.5px solid #cdb88f;transform:rotate(-3deg)}.mks-who .ph svg{width:100%;height:auto;margin-top:2px}.mks-who b{font-size:17px;display:block}.mks-who small{display:block;font-size:12.5px;color:#6a5648;line-height:1.35}.mks-gr{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.mks-gr .sl{position:relative;min-height:108px;text-align:center;padding-top:6px}.mks-gr .sl svg{width:74px;height:74px}.mks-gr .sl small{display:block;font-size:11.5px;line-height:1.25;color:#5a4c44}.mks-gr .sl .tp{position:absolute;left:50%;top:0;width:34px;height:11px;margin-left:-17px;background:#ffe39a;opacity:.85;transform:rotate(-4deg);z-index:1}.mks-gr .sl.no{border:2px dashed #dccdab;border-radius:8px}.mks-sh{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px}.mks-sh b{font-size:15px}.mks-sh span{font-size:13px;font-weight:700;color:#6a5648}.mks-sh .full{color:#1f7a45}.mks-rg{display:grid;grid-template-columns:repeat(4,1fr);gap:10px 6px;text-align:center}.mks-rg .ph{display:block;width:58px;height:54px;margin:0 auto 4px;overflow:hidden;background:#cfe4ee;border:3px solid #fff;outline:1.5px solid #cdb88f}.mks-rg .ph svg{width:100%;height:auto}.mks-rg b{display:block;font-size:12.5px;line-height:1.25}.mks-rg small{display:block;font-size:11px;line-height:1.3;color:#6a5648}.mks-rg .un .ph{background:#e7dcc4}.mks-rg .un svg{filter:brightness(0);opacity:.5}.mkg-boss{position:absolute;left:50%;bottom:0;width:230px;margin-left:-115px;z-index:12;text-align:center;animation:mkgBub .3s ease-out both}.mkg-boss>svg{display:block;width:100%}.mkg-boss em{display:inline-block;font:700 15px Anuphan,sans-serif;font-style:normal;background:#fff;color:#1c1f1c;border:2.5px solid #1c1f1c;border-radius:14px;padding:7px 14px;margin-bottom:6px}.mkg-res .big.bs{position:relative;width:150px;height:130px;margin:0 auto;overflow:hidden}.mkg-res .big.bs::after{content:'';position:absolute;left:0;right:0;bottom:0;height:16px;background:#b27a44;border:2.5px solid #2a2320;border-radius:5px;box-sizing:border-box}.mkg-res .big.bs span{z-index:1}.mkg-res .big.bs svg{width:150px;height:auto;display:block}.mkg-res .big.bs span{position:absolute;right:0;bottom:4px;font-size:44px;line-height:1}.mkg-shops i svg{background:#d7e8ef;border-radius:10px;width:52px;height:auto;display:block;margin:0 auto 4px}.mkg-shops i{overflow:hidden}.mks-un{display:grid;grid-template-columns:repeat(6,1fr);gap:4px}.mks-un span{height:46px;overflow:hidden}.mks-un svg{width:100%;height:auto;filter:brightness(0);opacity:.55}.mks-un-t{margin:4px 0 6px}.mkg-qc.far{filter:brightness(.93) saturate(.92)}.mkg-qc .mkg-legA,.mkg-qc .mkg-legB,.mkg-qc .mkg-armA,.mkg-qc .mkg-armB{animation-play-state:paused}.mkg-qc:not(.walking) .mkg-legA,.mkg-qc:not(.walking) .mkg-legB,.mkg-qc:not(.walking) .mkg-armA,.mkg-qc:not(.walking) .mkg-armB{animation:none}.mkg-qc.walking .mkg-legA,.mkg-qc.walking .mkg-legB,.mkg-qc.walking .mkg-armA,.mkg-qc.walking .mkg-armB{animation-play-state:running;animation-duration:.36s}.mkg-qc.walking>svg{animation:mkgStep .18s ease-in-out infinite alternate}.mkg-cwr{z-index:2}.mkg-cust{width:min(52vw,210px);transform-origin:50% 100%}.mkg-cust svg{width:100%;height:auto;display:block}
.mkg-cust.idle{animation:mkgBreath 2.8s ease-in-out infinite}@keyframes mkgBreath{50%{transform:scaleY(1.015) translateY(-1px)}}
.mkg-cust.in{animation:mkgIn .62s cubic-bezier(.3,.7,.4,1) both}
@keyframes mkgIn{0%{transform:translateX(75vw)}25%{transform:translateX(52vw) translateY(-8px)}50%{transform:translateX(26vw)}75%{transform:translateX(6vw) translateY(-6px)}100%{transform:none}}
.mkg-cust.out{animation:mkgOut .5s ease-in both}@keyframes mkgOut{30%{transform:translateX(-12vw) translateY(-6px)}60%{transform:translateX(-36vw)}100%{transform:translateX(-80vw) translateY(-4px)}}
.mkg-cust.hop{animation:mkgHop .5s ease-out}@keyframes mkgHop{30%{transform:translateY(-18px) scale(1.03)}60%{transform:translateY(0) scaleY(.96)}}
.mkg-cust.no{animation:mkgNo .5s ease-in-out}@keyframes mkgNo{20%{transform:rotate(-5deg)}40%{transform:rotate(5deg)}60%{transform:rotate(-4deg)}80%{transform:rotate(3deg)}}
.mkg-cust.tap{animation:mkgTap .5s ease-in-out infinite}@keyframes mkgTap{50%{transform:translateY(-3px) rotate(-1deg)}}
.mkc-wave{transform-box:fill-box;transform-origin:30% 100%;animation:mkcWave 1s ease-in-out infinite}@keyframes mkcWave{50%{transform:rotate(-10deg)}}
.mkc-sweat{animation:mkcSweat 1s ease-in infinite}@keyframes mkcSweat{0%{opacity:0;transform:translateY(-4px)}40%{opacity:1}100%{opacity:0;transform:translateY(8px)}}
.mkg-hearts{position:absolute;left:50%;bottom:58%;z-index:3;pointer-events:none}
.mkg-hearts i{position:absolute;font-style:normal;font-size:20px;animation:mkgHeart 1s ease-out both}
@keyframes mkgHeart{0%{opacity:0;transform:translate(0,0) scale(.6)}20%{opacity:1}100%{opacity:0;transform:translate(var(--x),-70px) scale(1.1)}}
.mkg-bub{position:absolute;z-index:3;right:4%;top:10%;max-width:46%;background:#fff;border:2.5px solid #1c1f1c;border-radius:16px 16px 16px 4px;padding:7px 11px;font:700 calc(14px * var(--fs,1)) Anuphan,sans-serif;line-height:1.35;box-shadow:0 3px 0 #1c1f1c;animation:mkgSay .25s ease-out both}
.s-mala .mkg-bub{top:auto;bottom:62%}.mkg-fb small{display:block;font-size:.62em;font-weight:700;margin-top:2px}
.mkg-bub.late{animation-delay:.55s}
.mkg-bub.think{border-radius:22px;background:#eef2ff;font-weight:600;font-style:italic;color:#2f3460;box-shadow:none}
.mkg-bub.think::before,.mkg-bub.think::after{content:"";position:absolute;background:#eef2ff;border:2.5px solid #1c1f1c;border-radius:50%}
.mkg-bub.think::before{width:14px;height:14px;left:-12px;bottom:-10px}.mkg-bub.think::after{width:8px;height:8px;left:-24px;bottom:-20px}
@keyframes mkgSay{from{opacity:0;transform:scale(.7) translateY(6px)}}
.mkg-fb{position:absolute;left:4%;top:31%;transform:translateY(-50%);max-width:72%;text-align:left;z-index:4;font:800 calc(23px * var(--fs,1)) Anuphan,sans-serif;padding:6px 16px;border-radius:16px;border:2.5px solid #1c1f1c;background:#fff;white-space:normal;pointer-events:none;animation:mkgFb .85s ease-out forwards}
.mkg-fb.long{animation-duration:2.3s}@keyframes mkgFb{0%{opacity:0;transform:translateY(-30%) scale(.85)}15%{opacity:1;transform:translateY(-50%) scale(1.04)}25%{transform:translateY(-50%)}80%{opacity:1;transform:translateY(-50%)}100%{opacity:0;transform:translateY(-80%)}}.mkg-fb.ok{background:#d6f5df;color:#14682f}.mkg-fb.no{background:#ffe1e1;color:#a3191e}
@keyframes mkgPop{0%{opacity:0;transform:translate(-50%,-30%) scale(.8)}20%{opacity:1;transform:translate(-50%,-50%) scale(1.06)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-80%)}}
.mkg-ctr{position:relative;flex:0 1 auto;min-height:0;max-height:44dvh;overflow-y:auto;overscroll-behavior:contain;padding:14px 12px 16px;background:linear-gradient(var(--ctr,#c98a4a),color-mix(in srgb,var(--ctr,#c98a4a) 78%,#000));clip-path:polygon(4% 0,96% 0,100% 100%,0 100%);box-shadow:inset 0 10px 0 rgba(255,255,255,.18);display:grid;grid-template-columns:1fr auto;gap:8px;align-items:start}
.mkg-ctr::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(90deg,transparent 0 46px,rgba(0,0,0,.05) 46px 48px);pointer-events:none}
.mkg-top2{display:flex;gap:8px;align-items:flex-start;min-width:0;position:relative}
.mkg-its{flex:1;display:flex;flex-wrap:wrap;gap:8px;align-content:flex-start;justify-content:center}
.mkg-it{position:relative;background:#fffaf0;border:2px solid #1c1f1c;border-radius:12px;padding:3px 6px 5px;display:grid;justify-items:center;min-width:64px;box-shadow:0 5px 0 -1px rgba(0,0,0,.28);animation:mkgDrop .3s ease-out var(--d,0s) both}
.mkg-it small{font-size:calc(12px * var(--fs,1));color:#3a2a08;font-weight:600;white-space:nowrap;max-width:96px;overflow:hidden;text-overflow:ellipsis}
.mkg-it em{position:absolute;top:-9px;right:-8px;background:#1c1f1c;color:#fff;font:800 calc(13px * var(--fs,1)) Anuphan,sans-serif;font-style:normal;border-radius:99px;padding:1px 7px}
.mkg-it .tg{font:800 calc(13px * var(--fs,1)) Itim,Anuphan,sans-serif;margin-top:2px;padding:1px 7px;white-space:nowrap}
.mkg-it .tg.st{background:#fff27a;border:1.5px solid #b89a00;border-radius:3px;transform:rotate(-4deg)}
.mkg-it.tea small i{font-style:normal;color:#c2185b}.mkg-it .tg.mn.tp{background:#ffe3ef;margin-top:3px;transform:rotate(-2deg)}.mkg-paid .num .cur{font-size:.55em;margin-left:3px;opacity:.9}.mkg-it .tg.mn{background:#fff;color:#c2185b;border:1.5px solid #ff8fb1;border-radius:20px}.mkg-it .tg.cb{background:#d9b98a;color:#3a2410;border:1.5px solid #8a5a2b;border-radius:2px;transform:rotate(3deg)}
.mkg-it.sk{background:rgba(255,250,240,.82);padding:4px 6px}
.mkg-sks{display:flex;flex-wrap:wrap;max-width:178px;justify-content:center;gap:0 1px}.mkg-sks .gap{width:7px}
@keyframes mkgDrop{from{opacity:0;transform:translateY(-28px) scale(.9)}}
.mkg-pos{width:46%;max-width:180px;flex:none;background:#16352a;color:#c8ffd9;border:2.5px solid #1c1f1c;border-radius:10px;padding:6px 8px;font:600 calc(12.5px * var(--fs,1)) Anuphan,sans-serif;display:grid;gap:3px;box-shadow:0 4px 0 #0c1f18;animation:mkgDrop .3s ease-out .5s both}
.mkg-pos .ln{display:grid;gap:1px}.mkg-pos .ln div{display:flex;justify-content:space-between;gap:6px;white-space:nowrap}.mkg-pos .ln span{overflow:hidden;text-overflow:ellipsis}
.mkg-pos .tt{display:flex;justify-content:space-between;align-items:baseline;border-top:1px dashed #6fbf8f;padding-top:3px}.mkg-pos .tt b{font:800 calc(22px * var(--fs,1)) Anuphan,sans-serif;color:#effff3}
.mkg-paid{position:relative;display:grid;justify-items:center;gap:3px;background:#2f7fc4;border:2.5px solid #1c1f1c;border-radius:12px;padding:6px 7px 7px;min-width:86px;box-shadow:inset 0 0 0 3px rgba(255,255,255,.25),0 4px 0 rgba(0,0,0,.28);animation:mkgDrop .3s ease-out .8s both}
.mkg-paid .lb{font-size:calc(12px * var(--fs,1));color:#fff;font-weight:700}.mkg-paid .pays{display:flex;flex-wrap:wrap;gap:2px;justify-content:center;max-width:120px}
.mkg-paid b{font:800 calc(19px * var(--fs,1)) Anuphan,sans-serif;color:#fff;text-shadow:0 1px 0 #1c1f1c}
.mkg-paid .mkg-m.note{width:46px;height:23px}.mkg-paid .mkg-m.coin{width:24px;height:24px}
.mkg-tray{position:relative;margin:-10px 16px 0;background:radial-gradient(ellipse at 50% 30%,#fdfdfd,#cfd5db);border:2.5px solid #1c1f1c;border-radius:40px;padding:4px 14px;display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:8px;min-height:54px;z-index:2;box-shadow:0 4px 0 rgba(0,0,0,.35)}
.mkg-tray .lb{font-size:calc(12px * var(--fs,1));color:#3a3f45;font-weight:800;line-height:1.15;text-align:center}
.mkg-tray .sum{font:800 calc(17px * var(--fs,1)) Anuphan,sans-serif;white-space:nowrap}
.mkg-chips{display:flex;flex-wrap:wrap;gap:2px;align-items:center;justify-content:center;min-height:44px}
.mkg-chips button{position:relative;border:0;background:none;padding:0 2px;min-width:44px;min-height:44px;display:grid;place-items:center;cursor:pointer}
.mkg-chips button em{position:absolute;right:-2px;bottom:1px;background:#1c1f1c;color:#fff;font:800 12px Anuphan,sans-serif;font-style:normal;border-radius:99px;padding:0 5px}
.mkg-chips .mkg-m.note{width:50px;height:25px}.mkg-chips .mkg-m.coin{max-width:40px;max-height:40px}
.mkg-chips .none{font-size:calc(13px * var(--fs,1));color:#4f5650}
.mkg-drawer{flex:0 0 auto;margin-top:6px;background:linear-gradient(#3e444b,#23272c);border-top:3px solid #1c1f1c;padding:8px 8px 6px;display:grid;gap:6px;position:relative;transition:opacity .15s}
.mkg-drawer.hold{opacity:.5;pointer-events:none}
.mkg-row{display:grid;gap:5px}.mkg-row.notes{grid-template-columns:repeat(4,1fr)}.mkg-row.coins{grid-template-columns:repeat(5,1fr)}
.mkg-row button{border:2px solid #111;border-radius:8px;cursor:pointer;display:grid;place-items:center;padding:4px;min-height:52px;position:relative}
.mkg-row.notes button{background:linear-gradient(#d7dce1,#a9b0b7);box-shadow:inset 0 -5px 0 rgba(0,0,0,.2);min-height:56px}
.mkg-row.coins button{background:radial-gradient(ellipse at 50% 88%,#5f656d 0 55%,#9aa1a8 56%);border-radius:10px 10px 24px 24px;min-height:62px}
.mkg-row button:active{transform:translateY(2px)}
.mkg-row button:focus-visible,.mkg-act button:focus-visible,.mkg-chips button:focus-visible{outline:3px solid #ffd54a;outline-offset:2px}
.mkg-act{display:grid;grid-template-columns:1fr 2.2fr;gap:8px;padding:6px 10px max(10px,env(safe-area-inset-bottom));background:#23272c}
.mkg-act button{min-height:54px;border-radius:999px;border:2.5px solid #1c1f1c;font:800 calc(18px * var(--fs,1)) Anuphan,sans-serif;cursor:pointer;color:#1c1f1c}
.mkg-clr{background:#fff}.mkg-ok{background:#2f9e4f;color:#fff!important;box-shadow:0 4px 0 #0e3a1c}.mkg-ok:active{transform:translateY(3px);box-shadow:0 1px 0 #0e3a1c}
.mkg-fly{position:fixed;z-index:20;pointer-events:none;transition:transform .42s cubic-bezier(.3,.6,.4,1),opacity .42s}
.mkg-res{position:absolute;inset:0;z-index:10;background:linear-gradient(#fff6dc,#ffe6b0);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;text-align:center;overflow:auto;padding:24px 16px max(24px,env(safe-area-inset-bottom))}
.mkg-res .big{font-size:76px;line-height:1}.mkg-res h2{margin:0;font-size:calc(24px * var(--fs,1))}
.mkg-res .n{font:800 calc(48px * var(--fs,1)) Anuphan,sans-serif}.mkg-res .n small{font-size:calc(18px * var(--fs,1));font-weight:700}
.mkg-res .grid{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;width:100%;max-width:360px}
.mkg-res .grid div{background:#fff;border:2px solid #1c1f1c;border-radius:14px;padding:8px 4px}.mkg-res .grid b{display:block;font-size:calc(20px * var(--fs,1))}.mkg-res .grid small{font-size:calc(12.5px * var(--fs,1));color:#4a3a10}
.mkg-gain{background:#fff3c4;border:2px solid #1c1f1c;border-radius:16px;padding:10px 16px;font-size:calc(17px * var(--fs,1));font-weight:700}.mkg-gain.rec{background:#fde8f1}
.mkg-res .btns{display:grid;gap:8px;width:100%;max-width:360px}
.mkg-miss{width:100%;max-width:380px;text-align:left;background:#fff;border:2px solid #1c1f1c;border-radius:16px;padding:10px 12px}
.mkg-miss summary{font-weight:800;cursor:pointer;min-height:32px}.mkg-miss div{font-size:calc(13.5px * var(--fs,1));line-height:1.45;border-top:1px dashed #d9cfb0;padding-top:6px;margin-top:6px}.mkg-miss b{color:#a3191e}
.mkg-cf{position:absolute;inset:0;background:rgba(0,0,0,.5);display:grid;place-items:center;z-index:12}
.mkg-cf div{background:#fff;border:2.5px solid #1c1f1c;border-radius:20px;padding:20px;width:min(320px,86vw);display:grid;gap:10px;text-align:center}.mkg-cf p{margin:0;font-size:calc(16px * var(--fs,1))}
.mkg-321{position:absolute;inset:0;display:grid;place-items:center;z-index:11;background:rgba(42,26,14,.55);font:800 110px Anuphan,sans-serif;color:#ffd54a;text-shadow:0 5px 0 #1c1f1c}
.mkg-321 span{animation:mkgPop321 .6s ease-out}@keyframes mkgPop321{from{transform:scale(1.6);opacity:0}}
.mkg-steam{animation:mkgSteam 2.4s ease-in-out infinite}.mkg-steam.s2{animation-delay:1.2s}@keyframes mkgSteam{0%{opacity:0;transform:translateY(8px)}40%{opacity:.5}100%{opacity:0;transform:translateY(-14px)}}
.mkg-boil{animation:mkgBoil 1.2s ease-in-out infinite}.mkg-boil.b2{animation-delay:.4s}.mkg-boil.b3{animation-delay:.8s}@keyframes mkgBoil{50%{transform:translateY(-3px);opacity:.6}}
.mkg-bulb{animation:mkgBulb 1s steps(2) infinite}.mkg-scene .mkg-bob{animation:mkgBob var(--t,3.6s) ease-in-out infinite}@keyframes mkgBob{50%{transform:translateY(-1.6px)}}.mkg-walk{animation:mkgWalk var(--t,20s) linear infinite}@keyframes mkgWalk{from{transform:translateX(-50px)}to{transform:translateX(450px)}}.mkg-step{animation:mkgStep .3s ease-in-out infinite alternate}@keyframes mkgStep{from{transform:translateY(0)}to{transform:translateY(-1.4px)}}.mkg-legA,.mkg-legB,.mkg-armA,.mkg-armB{animation:mkgLimb .6s ease-in-out infinite alternate}.mkg-legB,.mkg-armA{animation-direction:alternate-reverse}.mkg-armA,.mkg-armB{animation-name:mkgArm}@keyframes mkgLimb{from{transform:rotate(20deg)}to{transform:rotate(-20deg)}}@keyframes mkgArm{from{transform:rotate(-16deg)}to{transform:rotate(16deg)}}.mkg-swing{animation:mkgSwing 3.4s ease-in-out infinite}.mkg-swing.sm{animation-duration:4.2s}@keyframes mkgSwing{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}.mkg-sip{animation:mkgSip 6.5s ease-in-out infinite}@keyframes mkgSip{0%,52%,100%{transform:translate(0,0) rotate(0)}64%,84%{transform:translate(4px,-14px) rotate(-14deg)}}.mkg-eat{animation:mkgEat 2.6s ease-in-out infinite}@keyframes mkgEat{0%,40%,100%{transform:translateY(0)}55%,70%{transform:translateY(-7px)}}.mkg-spin{animation:mkgSpin 48s linear infinite}.mkg-cabin{animation:mkgSpin 48s linear infinite reverse}@keyframes mkgSpin{to{transform:rotate(360deg)}}.mkg-snow{animation:mkgSnow var(--t,8s) linear infinite}@keyframes mkgSnow{from{transform:translate(0,0)}50%{transform:translate(6px,120px)}to{transform:translate(-4px,240px)}}.mkg-drop{animation:mkgRain var(--t,2s) ease-in infinite}@keyframes mkgRain{0%{transform:translateY(-20px);opacity:0}15%{opacity:1}100%{transform:translateY(120px);opacity:0}}.mkg-burst{animation:mkgBurst 3.3s ease-out infinite}@keyframes mkgBurst{0%{transform:scale(.1);opacity:0}12%{opacity:1}55%{transform:scale(1.1);opacity:.9}80%,100%{transform:scale(1.25);opacity:0}}.mkg-shim{animation:mkgShim 2.8s ease-in-out infinite}@keyframes mkgShim{50%{opacity:.15;transform:translateX(4px)}}.mkg-float{animation:mkgFloat 3.6s ease-in-out infinite}@keyframes mkgFloat{50%{transform:translate(3px,-2px) rotate(2deg)}}.mkg-flame,.mkg-flick{animation:mkgFlick 1.3s ease-in-out infinite}@keyframes mkgFlick{0%,100%{opacity:1}40%{opacity:.7}70%{opacity:.9}}.mkg-keys{display:none;margin:0;padding:0 12px 8px;text-align:center;color:#c9b99a;font-size:12px}@media (pointer:fine) and (min-width:700px){.mkg-keys{display:block}.mkg-row button[data-k]{position:relative}.mkg-row button[data-k]::after{content:attr(data-k);position:absolute;top:3px;left:6px;font:700 11px Anuphan,sans-serif;color:#6b6250}}.mkg-reg{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);box-shadow:0 2px 0 #1c1f1c;white-space:nowrap;background:#ffd54a;color:#3a2a08;border:2px solid #1c1f1c;border-radius:99px;padding:1px 10px;font:800 calc(12px * var(--fs,1)) Anuphan,sans-serif;z-index:3}.mkg-cust{position:relative}.mkg-hint{position:absolute;left:50%;top:-14px;transform:translateX(-50%);background:#fff8d6;border:2px solid #1c1f1c;border-radius:99px;padding:1px 12px;font:800 13px Anuphan,sans-serif;white-space:nowrap;animation:mkgSay .25s ease-out both}.mkg-tray{position:relative}.mkg-how{background:none;border:0;color:inherit;opacity:.85;font:700 14px Anuphan,sans-serif;text-decoration:underline;padding:4px;cursor:pointer}.mkg-muted{margin:0;color:#7a6a4a;font-size:13px}.mkg-rank{list-style:none;margin:0;padding:0;display:grid;gap:4px}.mkg-rank li{color:#2a2418;display:grid;grid-template-columns:30px 1fr auto;align-items:center;column-gap:8px;background:#fffaf0;border:1.5px solid #e6d6b2;border-radius:12px;padding:5px 10px}.mkg-rank li.me{background:#fff3c4;border-color:#d9a92a}.mkg-rank i{font-style:normal;font-weight:800;text-align:center}.mkg-rank span{font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mkg-rank b{font-size:16px}.mkg-rank small{grid-column:2/4;color:#7a6a4a;font-size:12px}.mkg-regs{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.mkg-regs>div{color:#2a2418;display:grid;justify-items:center;text-align:center;background:#fffaf0;border:1.5px solid #e6d6b2;border-radius:12px;padding:4px 2px}.mkg-regs span{width:56px;height:56px;display:grid;place-items:center}.mkg-regs span svg{width:56px;height:auto}.mkg-regs .un span i{font-style:normal;font-size:26px;font-weight:800;color:#c9b99a;width:46px;height:46px;border-radius:50%;background:#efe4cc;display:grid;place-items:center}.mkg-regs b{font-size:12.5px}.mkg-regs small{font-size:10.5px;color:#7a6a4a;line-height:1.25}dialog.mkg-intro{border:0;border-radius:22px;padding:0;width:min(92vw,400px);max-width:none;margin:auto;background:#fffaf0;box-shadow:0 10px 30px rgba(0,0,0,.35);overflow:auto}dialog.mkg-intro::before{display:none}dialog.mkg-intro::backdrop{background:rgba(20,12,4,.55)}.mkg-in{flex:none;display:grid;justify-items:center;gap:10px;padding:18px 18px 16px;text-align:center;font-family:Anuphan,sans-serif;color:#1c1f1c}.mkg-in small{color:#9a8a6a;font-weight:700}.mkg-in h3{margin:0;font-size:19px}.mkg-in p{margin:0;font-size:14.5px;line-height:1.5;color:#4f4636}.mkg-ih{display:flex;align-items:center;justify-content:center;gap:10px;min-height:92px;width:100%;background:#f3e6cc;border-radius:16px;padding:8px}.mkg-ih .tg{font:800 15px Itim,Anuphan,sans-serif;background:#d9b98a;border:1.5px solid #8a5a2b;border-radius:3px;padding:1px 8px;transform:rotate(3deg)}.mkg-ih em{font-style:normal;font-weight:800;background:#1c1f1c;color:#fff;border-radius:99px;padding:0 8px}.mkg-ih .pay{font-size:20px;color:#1d4ea8}.mkg-ih span{font-weight:800;font-size:22px}.mkg-ih .mkg-m.note{width:84px;height:42px}.mkg-in .dots{display:flex;gap:6px}.mkg-in .dots i{width:8px;height:8px;border-radius:50%;background:#e0d2b0}.mkg-in .dots i.on{background:#d9a92a}.mkg-in .mkg-go{width:100%}.mkg-in{position:relative}.mkg-hskip{position:absolute;top:10px;right:12px;left:auto;bottom:auto;width:auto;height:auto;background:none;border:0;color:#7a6a4a;font:600 14px Anuphan,sans-serif;cursor:pointer;padding:6px 8px;min-height:0}.mkg-mt{width:100%;border-collapse:collapse;font-size:calc(14px * var(--fs,1))}.mkg-mt th,.mkg-mt td{padding:5px 4px;text-align:center;border-bottom:1px dashed #d9c9a0}.mkg-mt tbody th{text-align:left;font-weight:700}.mkg-mt td{font-weight:800;font-size:15px}.mkg-brk{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;width:100%;max-width:380px}.mkg-brk span{display:grid;justify-items:center;gap:1px;background:#fff;border:1.5px solid #e0cfa4;border-radius:12px;padding:5px 10px;font-size:12px;color:#5a4a2a}.mkg-brk b{font-size:16px;color:#1c1f1c}.mkg-next{font-size:14px;color:#4f4636}.mkg-next b{color:#c2185b;font-size:16px}.mkg-ride{animation:mkgRide 7s linear infinite}.mkg-ride.rev{animation-duration:9s;animation-direction:reverse}@keyframes mkgRide{from{transform:translateX(-60px)}to{transform:translateX(460px)}}.mkg-beckon{transform-box:fill-box;transform-origin:0% 100%;animation:mkgBeckon 1.4s ease-in-out infinite}@keyframes mkgBeckon{50%{transform:rotate(-28deg)}}@keyframes mkgBulb{50%{opacity:.35}}
.mkg-ctr.pos .mkg-it{min-width:50px;padding:3px 4px}.mkg-ctr.pos .mkg-it small{display:none}.mkg-ctr.pos .mkg-it .mki{width:38px;height:38px}.mkg-ctr.pos .mkg-its{gap:10px 8px}
.s-mala{--ctr:#9c5a2a}.s-mart{--ctr:#dfe4e8}.s-chow{--ctr:#a8743f}.s-veg{--ctr:#8a6440}.s-tea{--ctr:#f0d6bf}.s-fair{--ctr:#c0392b}
.mkg-spk{animation:mkgSpk .9s linear infinite}@keyframes mkgSpk{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion: reduce){.mkg-cust,.mkg-cust.idle,.mkg-cust.in,.mkg-cust.out,.mkg-cust.hop,.mkg-cust.no,.mkg-cust.tap,.mkg-drive,.mkg-spk,.mkg-runb,.mkf-run,.gt,.gs,.mkf-fan,.mkf-a,.mkf-b,.mkc-wave,.mkc-sweat,.mkg-it,.mkg-pos,.mkg-paid,.mkg-bub,.mkg-fb,.mkg-steam,.mkg-boil,.mkg-bulb,.mkg-beckon,.mkg-ride,.mkg-qc,.mkg-qc>svg,.mkg-bob,.mkg-walk,.mkg-step,.mkg-legA,.mkg-legB,.mkg-armA,.mkg-armB,.mkg-swing,.mkg-sip,.mkg-eat,.mkg-spin,.mkg-cabin,.mkg-snow,.mkg-drop,.mkg-burst,.mkg-shim,.mkg-float,.mkg-flame,.mkg-flick,.mkg-hearts i,.mkg-plus,.mkg-321 span{animation:none!important}.mkg-clock .bar i{transition:none}.mkg-fly{transition:none}}
@media (max-height:760px){.mkg-cust{width:min(42vw,160px)}.mkg-qc{width:min(42vw,160px);margin-left:calc(min(42vw,160px) / -2)}.mkg-row button{min-height:46px}.mkg-row.notes button{min-height:48px}.mkg-row.coins button{min-height:52px}.mkg-act button{min-height:48px}.mkg-ctr{min-height:128px}.mkg-it .mki{width:38px;height:38px}}
@media (max-height:640px){.mkg-shopbar{display:none}.mkg-scene-w{min-height:64px}.mkg-ctr{max-height:40dvh}}
.mkg-ctr.dense .mki,.mkg-ctr.dense .mkg-its>*{transform:scale(.82);transform-origin:center}.mkg-ctr.dense{padding-top:8px;padding-bottom:10px}
.mkg-drawer.busy{opacity:.55;pointer-events:none;transition:opacity .15s}
@media (prefers-color-scheme:dark){.mkg-lob .mkg-muted{color:#d9c9a8}}`;
    document.head.appendChild(st);
  }

  /* ───── 🏠 หน้าตู้เกม (แท็บ ตู้เกม ในหน้ากิจกรรม) ───── */
  const REG_LS = 'mkg:reg';
  const regSeen = () => { try { return JSON.parse(localStorage.getItem(REG_LS) || '{}') || {}; } catch (e) { return {}; } };
  const regCount = n => { try { const m = regSeen(); m[n] = (m[n] || 0) + 1; localStorage.setItem(REG_LS, JSON.stringify(m)); } catch (e) {} };
  /* 📖 สอนเล่นครั้งแรก 3 แผ่น (LS mkg:intro) · กด "วิธีเล่น" ในตู้เกมดูซ้ำได้ */
  function intro(done) {
    css();
    const pages = [
      ['1. ดูราคาของ', `<div class="mkg-ih">${C.item('bunch:#2f7d32:#7fbf5a:kale', 56)}<b class="tg cb">กำละ 10</b><em>×2</em></div>`, 'ป้ายราคาอยู่ที่ของ ป้ายบนผนัง หรือจอคิดเงิน แล้วแต่ร้าน · ของ 2 กำ = 20'],
      ['2. ดูเงินที่ลูกค้าจ่าย', `<div class="mkg-ih">${money(5000)}<b class="pay">50 กวัก</b></div>`, 'ลูกค้าจ่าย 50 · ของราคา 20 → ต้องทอน 30'],
      ['3. หยิบเงินทอน แล้วกด "ทอนเงิน"', `<div class="mkg-ih">${money(2000)}<span>+</span>${money(1000)}</div>`, 'แตะเงินในลิ้นชักใส่ถาด (แตะในถาด = เอาออก) · ทอนด้วยชิ้นน้อยที่สุดได้ทิป 💡 · ทอนถูกได้เวลาเพิ่ม']
    ];
    let k = 0;
    const d = document.createElement('dialog'); d.className = 'mkg-intro'; document.body.appendChild(d);
    const draw = () => { const P2 = pages[k]; d.innerHTML = `<div class="mkg-in"><small>${k + 1}/${pages.length}</small><h3>${P2[0]}</h3>${P2[1]}<p>${P2[2]}</p><div class="dots">${pages.map((_, j) => `<i class="${j === k ? 'on' : ''}"></i>`).join('')}</div><button type="button" class="mkg-go" data-n="1">${k < pages.length - 1 ? 'ต่อไป' : 'เริ่มเลย'}</button>${k < pages.length - 1 ? '<button type="button" class="mkg-hskip" data-s="1">ข้าม</button>' : ''}</div>`; };
    const end = () => { try { localStorage.setItem('mkg:intro', '1'); } catch (e) {} try { d.close(); } catch (e) {} d.remove(); done && done(); };
    d.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; e.stopPropagation(); if (b.dataset.s) return end(); if (k < pages.length - 1) { k++; draw(); } else end(); });
    d.addEventListener('cancel', e => { e.preventDefault(); end(); });
    draw(); try { d.showModal(); } catch (e) { d.setAttribute('open', ''); }
  }
  const gameSel = () => { try { return localStorage.getItem('mkg:game') === 'pair' ? 'pair' : 'chg'; } catch (e) { return 'chg'; } };
  let pairP = null;
  function loadPair() {   // 🧩 mkpair.js โหลดตอนกดเล่นจับคู่ครั้งแรก (เวอร์ชันเดียวกับ mkgame.js)
    if (window.MKPair) return Promise.resolve();
    if (pairP) return pairP;
    const me = [...document.scripts].find(x => /mk(game|card)\.js/.test(x.src)), v = me ? (me.src.split('?')[1] || '') : '';
    pairP = new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = (me ? me.src.replace(/mk(game|card)\.js.*$/, '') : '') + 'mkpair.js' + (v ? '?' + v : ''); sc.onload = ok; sc.onerror = () => { pairP = null; no(new Error('load')); }; document.head.appendChild(sc); });
    return pairP;
  }
  const introSeen = () => { try { return !!localStorage.getItem('mkg:intro'); } catch (e) { return true; } };
  function lobby(el, o) {
    css();
    let x = 1;
    const draw = () => {
      const gc = o.gc || {}, c = +gc.c || 0, sc = +gc.sc || 0, have = c + sc, cap = +gc.cap || 10, best = (gc.best || {}).chg || 0, bc = (gc.bc || {}).chg || 0;
      if (x > Math.max(1, have)) x = Math.max(1, Math.min(3, have));
      const RULE = gc.medal && gc.medal.add ? gc.medal : GAME_RULE, MPT = gc.medalPt || GAME_MEDAL_PT;
      const fair = C.fairOf(), gm = gameSel();
      const earn = (gc.earn || []).map(e => `<li class="${e.got ? 'got' : ''}"><span>${e.got ? '✅' : '🪙'}</span><span>${esc(e.name)}</span><b>+${e.n}</b></li>`).join('');
      const wk = gc.week || { n: 0, steps: [] }, wmax = (wk.steps || []).reduce((m, s2) => Math.max(m, s2.n), 1);
      const stars = (wk.steps || []).length ? `<div class="mkg-box mkg-wk"><b>⭐ ดาวสัปดาห์นี้ <span class="num">${wk.n}</span></b><div class="mkg-wkbar"><i style="width:${Math.min(100, wk.n / wmax * 100)}%"></i>${wk.steps.map((s2, i) => `<em style="left:${s2.n / wmax * 100}%" class="${(wk.got || []).indexOf(i) > -1 ? 'got' : ''}"><span>${s2.n}</span><small>${s2.pt ? '+' + s2.pt + ' แต้ม' : '🎟 ' + s2.t}</small></em>`).join('')}</div><p class="mkg-muted">เหรียญรางวัลทุกเกม 🥉 1 · 🥈 2 · 🥇 3 ดาว · เริ่มใหม่ทุกวันจันทร์</p></div>` : '';
      const top = `<div class="mkg-pick" role="tablist" aria-label="เลือกเกม"><button type="button" role="tab" data-gm="chg" aria-selected="${gm === 'chg'}"><span aria-hidden="true">💰</span>แมวทอนเงิน</button><button type="button" role="tab" data-gm="pair" aria-selected="${gm === 'pair'}"><span aria-hidden="true">🧩</span>จับคู่แมว</button></div>`;
      const purse = `${gc.special ? `<div class="mkg-sp">🌟 ${esc(gc.special.name)} ได้เหรียญพิเศษ ${gc.special.n} เหรียญแล้ววันนี้</div>` : ''}
        <div class="mkg-purse"><div class="mkg-pc"><span>เหรียญตู้</span><b class="num">${c}<em>/${cap}</em></b><small>ฟรีวันละ ${gc.daily || 1} · เติมถึง ${cap}</small></div><div class="mkg-pc sp"><span>🌟 เหรียญพิเศษ</span><b class="num">${sc}</b><small>ได้วันสำคัญ · เก็บได้ไม่จำกัด</small></div></div>
        ${earn ? `<div class="mkg-box mkg-earn"><b>🪙 ได้เหรียญเพิ่มวันนี้ (เกิน ${cap} ได้)</b><ul>${earn}</ul></div>` : ''}`;
      const xBtns = `<div class="mkg-x" role="group" aria-label="ตัวคูณแต้ม">${[1, 2, 3].map(n => `<button type="button" data-x="${n}" aria-pressed="${x === n}"${have >= n ? '' : ' disabled'}>×${n}<small>ใช้ ${n} เหรียญ</small></button>`).join('')}</div>`;
      if (gm === 'pair') {
        const pb = (gc.best || {}).pair || 0;
        el.innerHTML = `<div class="mkg-lob">${top}
        <div class="mkg-box mkg-hero"><span class="ic" aria-hidden="true">${C.cat({ breed: 'calico', body: 'mid', outfit: 'tank', acc: [], pose: 'none' }, 'happy')}</span><div><b>จับคู่แมว</b><p>แตะแมวหน้าเหมือนกัน 2 ตัว ถ้าลากเส้นหากันได้โดยหักมุมไม่เกิน 2 ครั้ง ทั้งคู่จะหายไป</p><span class="mkg-time">⏱ รอบละ 2 นาที</span></div></div>
        ${purse}
        <div class="mkg-box" style="display:grid;gap:10px">${xBtns}
          <button type="button" class="mkg-go" data-pplay="1"${have >= x ? '' : ' disabled'}>${have ? `หยอด ${x} เหรียญ · เริ่มจับคู่` : 'เหรียญหมดแล้ว · พรุ่งนี้มาใหม่'}</button></div>
        ${stars}
        <div class="mkg-box mkg-board2"><b>🏆 อันดับจับคู่สัปดาห์นี้กับเพื่อน</b>${pairBoard()}</div>
        <div class="mkg-box" style="display:grid;gap:10px"><b>รางวัลต่อรอบ</b>
          <ul class="mkg-rules"><li><span aria-hidden="true">🥉</span><span>ได้ 250 คะแนนขึ้นไป</span></li><li><span aria-hidden="true">🥈</span><span>เก็บหมดกระดาน</span></li><li><span aria-hidden="true">🥇</span><span>เก็บหมดกระดาน และได้ 550 คะแนนขึ้นไป</span></li>
          <li><span aria-hidden="true">🔥</span><span>เก็บคู่ถัดไปภายใน 4 วิ = คอมโบ ×2 ×3 ×4 (คู่ละ 10 คะแนน)</span></li><li><span aria-hidden="true">⏱</span><span>เก็บหมดก่อนเวลา ได้โบนัสวินาทีละ 2 คะแนน</span></li>
          <li><span aria-hidden="true">🔀</span><span>ไม่มีคู่ให้เก็บ = สลับให้เองฟรี · มีปุ่มใบ้ 3 ครั้ง สลับเอง 1 ครั้ง</span></li><li><span aria-hidden="true">🎊</span><span>ธีมพิเศษ แต้ม ×2: ช่วงเทศกาลออกบ่อยขึ้น · วันเทศกาลจริงรอบแรกได้แน่นอน · วันปกตินานๆ เจองานวัด</span></li><li><span aria-hidden="true">🎟</span><span>ทำสถิติใหม่ ได้ตั๋วสุ่มการ์ด 1 ใบ (สัปดาห์ละครั้ง)</span></li></ul>
          <div class="mkg-best"><span>สถิติของคุณ</span><b>${pb ? `${fmt(pb)} คะแนน` : 'ยังไม่เคยเล่น'}</b></div></div></div>`;
        return;
      }
      el.innerHTML = `<div class="mkg-lob">${top}
        <div class="mkg-box mkg-hero"><span class="ic" aria-hidden="true">${money(1000)}</span><div><b>แมวทอนเงิน</b><p>เป็นแคชเชียร์ ทอนเงินให้ลูกค้าให้ถูก รอบละ 1–2 นาที</p></div></div>
        ${purse}
        <div class="mkg-box" style="display:grid;gap:10px">
          ${xBtns}
          <button type="button" class="mkg-go" data-play="1"${have >= x ? '' : ' disabled'}>${have ? `หยอด ${x} เหรียญ · เปิดร้าน` : 'เหรียญหมดแล้ว · พรุ่งนี้มาใหม่'}</button>
          <button type="button" class="mkg-prac" data-prac="1">ฝึกเล่นฟรี (ไม่ได้แต้ม · ถาดบอกยอด)</button>
          <button type="button" class="mkg-how" data-how="1">📖 วิธีเล่น</button>
        </div>
        ${stars}
        <div class="mkg-box mkg-board2"><b>🏆 อันดับสัปดาห์นี้กับเพื่อน</b>${boardList()}</div>
        ${C.starBook && Object.keys(C.starSeen()).length ? C.starBook() : ''}
        ${C.regBook(regSeen())}
        <div class="mkg-box" style="display:grid;gap:10px"><b>ร้านที่จะได้ไปทำงาน (สุ่มทุกรอบ)</b>
          <div class="mkg-shops">${NORMAL.map(k => `<div><i aria-hidden="true">${(C.boss && C.boss(k)) || SHOP_IC[k]}</i>${esc(shopDef(k).name)}<small>${shopDef(k).pos ? 'มีจอบอกยอด · ทอนถูก +1 วิ' : k === 'mala' ? 'นับไม้ตามสี · +3 วิ' : 'ดูป้ายแล้วบวกเอง · +3 วิ'}</small></div>`).join('')}<div class="sp"><i aria-hidden="true">${(C.boss && C.boss('fair')) || '🎪'}</i>${esc(fair.name)}<small>นานๆ มา · แต้ม ×2</small></div></div></div>
        <div class="mkg-box" style="display:grid;gap:10px"><b>รางวัลต่อรอบ</b>
          <p class="mkg-muted">คะแนนต่อรอบที่ต้องได้ (ร้านยากใช้คะแนนน้อยกว่า) · แต้มที่ได้ ${[1, 2, 3].map(n => `${['🥉', '🥈', '🥇'][n - 1]} ${n * x}`).join(' · ')}${x > 1 ? ` (×${x})` : ''} · 🎪 ซุ้มงานวัด แต้ม ×2</p>
          <table class="mkg-mt"><thead><tr><th></th><th>🥉</th><th>🥈</th><th>🥇</th></tr></thead><tbody>${[['pos', '🏪 มีจอบอกยอด'], ['add', '🧮 ดูป้ายบวกเอง'], ['mala', '🍢 หม่าล่า']].map(([k2, nm]) => `<tr><th>${nm}</th>${RULE[k2].medal.map(v => `<td class="num">${v}</td>`).join('')}</tr>`).join('')}</tbody></table>
          <ul class="mkg-rules"><li><span aria-hidden="true">⏱</span><span>เริ่ม 60 วิ · นาฬิกาหยุดตอนลูกค้าเดินเข้าและวางของ</span></li><li><span aria-hidden="true">🔥</span><span>ทอนถูกติดกันครบ 5 คน ได้เวลาเพิ่มอีก ${gc.combo || 3} วิ และคะแนนคูณ ×2 · ×3</span></li><li><span aria-hidden="true">⚡</span><span>ตอบไวได้คะแนนเพิ่ม +5 / +2 (ร้านยากให้เวลามากกว่า)</span></li><li><span aria-hidden="true">🙈</span><span>เล่นจริง ถาดทอนไม่บอกยอด ต้องนับเอง</span></li><li><span aria-hidden="true">💡</span><span>ทอนด้วยเหรียญ/แบงก์น้อยชิ้นที่สุด ได้ทิป</span></li><li><span aria-hidden="true">🎟</span><span>ทำสถิติใหม่ ได้ตั๋วสุ่มการ์ด 1 ใบ (สัปดาห์ละครั้ง)</span></li></ul>
          <div class="mkg-best"><span>สถิติของคุณ</span><b>${best ? `${fmt(best)} คะแนน · ทอนถูกสูงสุด ${bc} คน` : 'ยังไม่เคยเล่น'}</b></div>
        </div></div>`;
    };
    let board = null, boardBusy = false, bShop = (() => { try { return localStorage.getItem('mkg:bShop') || ''; } catch (e) { return ''; } })();
    function boardList() {
      if (!board) return '<p class="mkg-muted">กำลังโหลด…</p>';
      // 🏪 แยกร้าน: ร้านยากง่ายไม่เท่ากัน เทียบกันในร้านเดียวกัน · "รวม" = ดีสุดของแต่ละคนทุกร้าน
      const shops = board.shops || [], pick = x => bShop ? ((x.by || {})[bShop] || [0, 0]) : [x.sc, x.ok];
      const chips = shops.length ? `<div class="mkg-bchips" role="tablist" aria-label="อันดับแยกร้าน"><button type="button" role="tab" data-bs="" aria-selected="${!bShop}">🏆 รวม</button>${shops.map(S => `<button type="button" role="tab" data-bs="${esc(S.k)}" aria-selected="${bShop === S.k}">${SHOP_IC[S.k] || '🏪'} ${esc(S.name)}</button>`).join('')}</div>` : '';
      const L = (board.list || []).map(x => { const [sc, ok] = pick(x); return Object.assign({}, x, { sc, ok }); }).filter(x => x.me || x.sc > 0).sort((a, b) => (b.sc - a.sc) || (b.ok - a.ok) || (b.me ? 1 : 0) - (a.me ? 1 : 0));
      if ((board.list || []).length > 1 && L.length <= 1 && !(L[0] && L[0].sc)) return chips + `<p class="mkg-muted">${bShop ? 'สัปดาห์นี้ยังไม่มีใครได้ทำงานร้านนี้' : 'สัปดาห์นี้ยังไม่มีใครเล่น'} · ร้านสุ่มทุกรอบ</p>`;
      if ((board.list || []).length <= 1) return `<p class="mkg-muted">ยังไม่มีเพื่อนในแมวกวัก · เพิ่มเพื่อนได้ที่หน้าค้างกัน → เพื่อน แล้วมาแข่งกันทอนเงิน</p>${board.list && board.list[0] && board.list[0].sc ? `<p class="mkg-muted">ของคุณสัปดาห์นี้ ${fmt(board.list[0].sc)} คะแนน</p>` : ''}`;
      return chips + `<ol class="mkg-rank">${L.slice(0, 10).map((x, j) => `<li class="${x.me ? 'me' : ''}"><i>${['🥇', '🥈', '🥉'][j] || j + 1}</i><span>${esc(x.name)}</span><b class="num">${x.sc ? fmt(x.sc) : '–'}</b><small>${x.ok ? `ทอนถูก ${x.ok}` : 'ยังไม่เล่น'}</small></li>`).join('')}</ol><p class="mkg-muted">${bShop ? 'คะแนนดีสุดในร้านนี้' : 'คะแนนดีสุดของแต่ละคน (ทุกร้าน)'} · เริ่มใหม่ทุกวันจันทร์</p>`;
    }
    function pairBoard() {   // 🧩 อันดับจับคู่: คะแนนดีสุดสัปดาห์นี้ (หลังบ้าน gameBoard_ list[].pair = [คะแนน, คู่])
      if (!board) return '<p class="mkg-muted">กำลังโหลด…</p>';
      const all = board.list || [], L = all.map(x => { const v = x.pair || [0, 0]; return Object.assign({}, x, { sc: +v[0] || 0, p: +v[1] || 0 }); }).filter(x => x.me || x.sc > 0).sort((a, b) => (b.sc - a.sc) || (b.p - a.p) || (b.me ? 1 : 0) - (a.me ? 1 : 0));
      if (all.length <= 1) return `<p class="mkg-muted">ยังไม่มีเพื่อนในแมวกวัก · เพิ่มเพื่อนได้ที่หน้าค้างกัน → เพื่อน แล้วมาแข่งกันจับคู่</p>${L[0] && L[0].sc ? `<p class="mkg-muted">ของคุณสัปดาห์นี้ ${fmt(L[0].sc)} คะแนน</p>` : ''}`;
      if (L.length <= 1 && !(L[0] && L[0].sc)) return '<p class="mkg-muted">สัปดาห์นี้ยังไม่มีใครเล่นจับคู่ · เล่นก่อนได้ขึ้นที่ 1</p>';
      return `<ol class="mkg-rank">${L.slice(0, 10).map((x, j) => `<li class="${x.me ? 'me' : ''}"><i>${['🥇', '🥈', '🥉'][j] || j + 1}</i><span>${esc(x.name)}</span><b class="num">${x.sc ? fmt(x.sc) : '–'}</b><small>${x.sc ? (x.p >= 27 ? 'เก็บหมดกระดาน' : `เก็บได้ ${x.p} คู่`) : 'ยังไม่เล่น'}</small></li>`).join('')}</ol><p class="mkg-muted">คะแนนดีสุดของแต่ละคน · เริ่มใหม่ทุกวันจันทร์</p>`;
    }
    async function loadBoard() { if (boardBusy) return; boardBusy = true; try { const r = await o.api('gboard', {}); board = (r && r.board) || { list: [] }; if (board.lunar && C.setLunar) C.setLunar(board.lunar); } catch (e) { board = { list: [] }; } boardBusy = false; draw(); }
    el.onclick = e => {
      const b = e.target.closest('button'); if (!b || b.disabled) return;
      e.stopPropagation();
      if (b.dataset.x) { x = +b.dataset.x; draw(); return; }
      if (b.dataset.gm) { try { localStorage.setItem('mkg:game', b.dataset.gm); } catch (e2) {} draw(); return; }
      if (b.dataset.pplay) { startPair(); return; }
      if (b.dataset.bs != null) { bShop = b.dataset.bs; try { localStorage.setItem('mkg:bShop', bShop); } catch (e2) {} const y = window.scrollY; draw(); window.scrollTo(0, y); return; }
      if (b.dataset.how) { intro(); return; }
      if (b.dataset.prac) { if (!introSeen()) intro(() => play(o, { practice: true })); else play(o, { practice: true }); return; }
      if (b.dataset.play) { if (!introSeen()) intro(start); else start(); }
    };
    async function startPair() {
      try { await loadPair(); } catch (e) { if (window.uiAlert) window.uiAlert('เปิดเกมจับคู่ไม่สำเร็จ ลองใหม่อีกครั้ง'); return; }
      const r = await o.api('gstart', { x: x, game: 'pair' });
      if (!r || !r.run) return;
      if (r.album) { o.gc = r.album.gc; o.done && o.done(r); }
      draw();
      window.MKPair.play(o, { run: r.run, x: x, again: startPair, coins: () => { const g = o.gc || {}; return (+g.c || 0) + (+g.sc || 0); }, after: r2 => { if (r2 && r2.album) { o.gc = r2.album.gc; o.done && o.done(r2); } board = null; draw(); loadBoard(); } });
    }
    async function start() {
      const r = await o.api('gstart', { x: x });
      if (!r || !r.run) return;
      if (r.album) { o.gc = r.album.gc; o.done && o.done(r); }
      draw();
      play(o, { run: r.run, x: x, again: start, coins: () => { const g = o.gc || {}; return (+g.c || 0) + (+g.sc || 0); }, after: r2 => { if (r2 && r2.album) { o.gc = r2.album.gc; o.done && o.done(r2); } board = null; draw(); loadBoard(); } });
    }
    draw(); loadBoard();
    return { refresh: gc2 => { if (gc2) o.gc = gc2; draw(); } };
  }

  /* ───── 🎮 เล่น (เต็มจอ) ───── */
  function play(o, P) {
    css();
    const practice = !!P.practice, pk = practice ? (P.shop || pracShop()) : (P.run.shop && P.run.shop.k) || 'mart';
    const S = practice ? shopDef(pk, P.ymd) : Object.assign(shopDef(pk), P.run.shop || {}), KIND = (P.run && P.run.kind) || gameKind(S.k, S.pos);
    const qs = practice ? genQs(60, pk, null, P.ymd) : P.run.qs;
    const SEC = ((P.run && P.run.sec) || 60) * 1000, BON = ((P.run && P.run.bonus) || (S.pos ? 1 : 3)) * 1000, COMBO = ((P.run && P.run.combo) || 3) * 1000;
    const d = document.createElement('dialog'); d.className = 'mkg-d no-drag s-' + S.k; d.setAttribute('aria-label', 'แมวทอนเงิน · ' + S.name);
    document.body.appendChild(d);
    let cur = null, i = practice && P.skip ? Math.min(50, P.skip) : 0, give = {}, ans = [], ok = 0, streak = 0, maxC = 0, score = 0, tips = 0, bonusMs = 0;
    let t0 = 0, raf = 0, over = false, busy = true, fbT = 0, closed = false, pushed = false, timers = [];
    let held = false, holdStart = 0, holdUntil = 0, heldTotal = 0, custStart = 0, custHeld = 0, mood = '';
    const misses = [];
    const ownHist = !document.querySelector('script[src*="hk.js"]');   // เว็บกลุ่มปิด dialog ด้วยปุ่มย้อนกลับเองอยู่แล้ว
    const q$ = s => d.querySelector(s);
    const now = () => performance.now();
    const later = (fn, ms) => { const t = setTimeout(() => { timers = timers.filter(x => x !== t); fn(); }, ms); timers.push(t); return t; };
    /* ⏱ นาฬิกา: นับเฉพาะเวลาที่เดินจริง (ไม่นับช่วงหยุดตอนลูกค้าเดิน/ทำท่า) */
    function settle() {
      if (held && now() >= holdUntil) {
        heldTotal += holdUntil - holdStart; custHeld += holdUntil - holdStart; held = false;
        const c = q$('.mkg-clock'); c && c.classList.remove('hold'); const dw = q$('.mkg-drawer'); dw && dw.classList.remove('hold');
      }
    }
    let pauseAt = 0, hinted = false;   // โหมดฝึก: หยุดตอนเปิดหน้าถามปิดร้าน
    const active = () => { settle(); return (pauseAt || now()) - t0 - heldTotal - (held ? (pauseAt || now()) - holdStart : 0); };
    const left = () => SEC + bonusMs - active();
    function hold(ms) {
      if (!t0) return;
      settle();
      const room = Math.max(0, HOLD_MAX - custHeld - (held ? now() - holdStart : 0));
      ms = Math.min(ms, room); if (ms <= 0) return;
      if (!held) { held = true; holdStart = now(); holdUntil = now() + ms; } else holdUntil = Math.max(holdUntil, now() + ms);
      const c = q$('.mkg-clock'); c && c.classList.add('hold'); const dw = q$('.mkg-drawer'); dw && dw.classList.add('hold');
    }
    function shell() {
      d.innerHTML = `<div class="mkg-p">
        <div class="mkg-hud"><button type="button" class="mkg-q" data-q="1" aria-label="ปิดร้าน (จบรอบ)">✕</button>
          <div class="mkg-clock" role="timer" aria-label="เวลาที่เหลือ"><span class="s num">${SEC / 1000}</span><span class="bar"><i style="width:100%"></i></span></div>
          <div class="mkg-sc"><b class="num" data-s="sc">0</b><small>คะแนน</small></div></div>
        <div class="mkg-shopbar"><span class="shop">${SHOP_IC[S.k] || '🏪'} ${esc(S.name)}${S.special ? '<em>แต้ม ×2</em>' : ''}${practice ? '<em>ฝึก</em>' : ''}</span><span>คนที่ <b class="num" data-s="n">1</b> · ถูก <b class="num" data-s="ok">0</b></span><span class="mkg-combo" aria-label="คอมโบ" data-s="cb"></span></div>
        <div class="mkg-scene-w" data-scene="1">${C.scene(S.k, S.fair, [star, fake].filter(Boolean).map(x => x.folk))}${boardHtml(S)}<div class="mkg-fans" data-fans="1" aria-hidden="true">${star && !star.wander && star.fans.length ? C.fansSvg(star, S.k) : ''}</div><div class="mkg-line" data-line="1" aria-hidden="true"></div><div class="mkg-cwr" data-cw="1"></div></div>
        <div class="mkg-ctr${S.pos ? ' pos' : ''}" data-ctr="1"></div>
        <div class="mkg-tray"><span class="lb">ถาด<br>ทอน</span><div class="mkg-chips" data-chips="1"></div><span class="sum num" data-s="sum"></span></div>
        <div class="mkg-drawer" aria-label="ลิ้นชักเก็บเงิน"><div class="mkg-row notes">${NOTES.map((v, kk) => `<button type="button" data-k="${kk + 6}" data-nv="${v}" aria-label="หยิบแบงก์ ${mname(v)}">${money(v)}</button>`).join('')}</div><div class="mkg-row coins">${COINS.map((v, kk) => `<button type="button" data-k="${kk + 1}" data-nv="${v}" aria-label="หยิบเหรียญ ${mname(v)}">${money(v)}</button>`).join('')}</div></div>
        <div class="mkg-act"><button type="button" class="mkg-clr" data-clr="1">ล้างถาด</button><button type="button" class="mkg-ok" data-ok="1">ทอนเงิน ✓</button></div>
        <p class="mkg-keys" aria-hidden="true">คีย์ลัด: 1–5 เหรียญ · 6–9 แบงก์ · Enter ทอนเงิน · ⌫ เอาชิ้นล่าสุดออก · C ล้างถาด</p>
      </div>`;
      combo();
    }
    function combo() { const n = streak % 5, full = streak > 0 && n === 0, m = Math.min(3, 1 + Math.floor(Math.max(0, streak - 1) / 5)); q$('[data-s="cb"]').innerHTML = Array.from({ length: 5 }, (_, j) => `<i class="${j < (full ? 5 : n) ? 'on' : ''}"></i>`).join('') + (m > 1 ? `<b>×${m}</b>` : ''); }
    function face(cls, md, line, kind) {   // ลูกค้า: ท่าทาง + สีหน้า + คำพูด/ความคิด
      mood = md || '';
      const cw = q$('[data-cw]'); if (!cw) return;
      cw.innerHTML = `<div class="mkg-cust ${cls || 'idle'}">${cur.star && (starDone || md === 'happy') ? `<span class="mkg-reg star">✦ ${esc(cur.star)} · ${esc(cur.role)}</span>` : cur.reg ? `<span class="mkg-reg">★ ${cur.role ? `${esc(cur.reg)} · ${esc(cur.role)}` : `ลูกค้าประจำ · ${esc(cur.reg)}`}</span>` : ''}${C.cat(cur, md)}</div>`;
      const old = q$('.mkg-bub'); if (old) old.remove();
      if (line) { const b = document.createElement('div'); b.className = 'mkg-bub' + (kind === 'think' ? ' think' : '') + (cls === 'in' ? ' late' : ''); b.textContent = line; q$('[data-scene]').appendChild(b); }
      if (cls && cls !== 'idle' && cls !== 'tap') later(() => { const c = q$('.mkg-cust'); if (c && !over && !/out/.test(c.className)) c.className = 'mkg-cust ' + (mood === 'wait' || mood === 'mad' ? 'tap' : 'idle'); }, 680);
    }
    function hearts() { if (calm()) return; const h = document.createElement('div'); h.className = 'mkg-hearts'; h.innerHTML = ['💗', '💛', '💚'].map((x, j) => `<i style="--x:${(j - 1) * 30}px;animation-delay:${j * 0.08}s;left:${(j - 1) * 14}px">${x}</i>`).join(''); q$('[data-scene]').appendChild(h); later(() => h.remove(), 1200); }
    const payHtml = y => { const g = split(y, ALLM.concat([100000])); return Object.keys(g).sort((a, b) => b - a).map(k => Array.from({ length: g[k] }, () => money(+k, 'sm')).join('')).join(''); };
    /* 🧍🧍 คิว: ลูกค้าคนถัดไป 2 คนยืนต่อแถวด้านหลัง (เป็นลูกค้าจริงที่จะมาคิดเงิน) · คนหน้าเดินออก → คิวขยับขึ้นมาทีละช่อง */
    const custs = [], recentReg = [], FEST = C.festGame ? C.festGame(practice && P.ymd ? P.ymd : undefined) : '';
    const star = C.starPick && (!practice || window.MKCAST_STAR) ? C.starPick(S.k) : null, starAt = star ? (window.MKCAST_STAR ? 1 : 2 + Math.floor(Math.random() * 5)) : -1; let starDone = false;   // ✦ ดารามาคนที่ 3-7 (รอบจริงเท่านั้น)
    const fake = C.fakePick ? C.fakePick(S.k, FEST) : null, fakeAt = !fake ? -1 : window.MKCAST_FAKE ? 1 : starAt > -1 ? starAt + 2 + Math.floor(Math.random() * 2) : 1 + Math.floor(Math.random() * 5);   // 😷 คนใส่แมสก์ที่ไม่ใช่ดารา
    const deck = C.folkDeck ? C.folkDeck(S.k, FEST, star, fake) : null;   // 🐾 ร้านที่มีลูกค้าเป็นตัวละครของเรา
    const custOf = j => {
      if (custs[j]) return custs[j];
      if (j === starAt) { C.folkLoad(star); return (custs[j] = star); }
      if (j === fakeAt) { C.folkLoad(fake); return (custs[j] = fake); }
      const fk = deck && deck(); if (fk) return (custs[j] = fk);
      const pool = C.REGULARS.filter(x => !x.folk && recentReg.indexOf(x.n) < 0), fav = pool.filter(x => x.shop === S.k);
      const pick2 = Math.random() < (fav.length ? .16 : .1) ? (fav.length && Math.random() < .6 ? fav : pool) : null;
      let c = pick2 && pick2.length ? Object.assign({}, pick2[Math.floor(Math.random() * pick2.length)]) : C.random();
      if (c.reg) { recentReg.push(c.reg); if (recentReg.length > 4) recentReg.shift(); }
      if (FEST && C.dress) c = C.dress(c, FEST);   // 🎉 ช่วงเทศกาลลูกค้าทุกร้านแต่งตัวตามเทศกาล (3 ใน 4 คน)
      return (custs[j] = c);
    };
    const QP = [[0, 42.42, 1], [30, 47, .84], [50, 51, .7], [140, 51, .7]];   // ช่องคิว: [x%, y%, ขนาด] · 0 = หน้าเคาน์เตอร์
    let queue = [];
    function qPos(o, p) { o.pos = p; const P2 = QP[Math.min(p, 3)], fans = star && !star.wander, x = fans && p === 2 ? 38 : fans && p === 1 ? 24 : P2[0]; o.el.style.transform = `translate(${x}%, ${(P2[1] + (p === 0 && C.folkLift ? C.folkLift(custs[o.j]) : 0)).toFixed(2)}%) scale(${P2[2]})`; o.el.style.zIndex = String(10 - p); o.el.classList.toggle('far', p >= 2); }
    function qWalk(o, p, ms) { o.el.classList.add('walking'); qPos(o, p); later(() => o.el.classList.remove('walking'), ms || 760); }
    function qAdd(j, p, from) {
      const box = q$('[data-line]'); if (!box || j >= qs.length) return;
      const el = document.createElement('div'); el.className = 'mkg-qc'; el.innerHTML = C.catFull(custOf(j), { w: 200 }); box.appendChild(el);
      const o = { el: el, j: j, pos: p }; queue.push(o);
      if (from == null || calm()) { qPos(o, p); return; }
      el.style.transition = 'none'; qPos(o, from); void el.offsetWidth; el.style.transition = ''; qWalk(o, p, 1100);
    }
    function qAdvance(done) {   // คิวขยับ: คนแรกเดินมาหน้าเคาน์เตอร์ · คนหลังขยับตาม · คนใหม่เดินมาต่อท้าย
      const front = queue.find(o => o.pos === 1);
      queue.forEach(o => qWalk(o, o.pos - 1));
      qAdd(i + 2, 2, 3);
      later(() => { if (front) { front.el.remove(); queue = queue.filter(o => o !== front); } done(!!front); }, calm() ? 40 : 720);
    }
    function cust(first, walked) {
      const q = qs[i], mv = !calm();
      // ⏱ ตัดยอดช่วงหยุดของลูกค้าคนก่อนก่อนรีเซ็ตโควตา (เดิมยกไปกินโควตาคนใหม่ นาฬิกาเลยเดินตอนแสดงผล)
      settle(); if (held) { const t = now(); heldTotal += t - holdStart; holdStart = t; }
      cur = custOf(i); custHeld = 0; hinted = false; { const h = q$('.mkg-hint'); if (h) h.remove(); }
      face(mv && !walked ? 'in' : 'idle', '', C.say(cur, cur.reg && Math.random() < .7 ? 'reg' : 'hi', S.k));
      if (first) { qAdd(i + 1, 1, mv ? 3 : null); later(() => qAdd(i + 2, 2, mv ? 3 : null), mv ? 380 : 0); }
      q$('[data-ctr]').innerHTML = `<div class="mkg-top2">${S.pos ? posHtml(S, q) : ''}<div class="mkg-its">${S.k === 'tea' ? teaHtml(S, q) : q.it.map((a, k) => itemHtml(S, a, k)).join('')}</div></div>
        <div class="mkg-paid" aria-label="ลูกค้าจ่าย ${baht(q.y)} ${CUR}"><span class="lb">ลูกค้าจ่าย</span><span class="pays">${payHtml(q.y)}</span><b class="num">${baht(q.y)}<small class="cur">${CUR}</small></b></div>`;
      { const n = q.it.reduce((t, x) => t + (Array.isArray(x) ? (+x[1] || 1) : (+x.n || 1)), 0); q$('[data-ctr]').classList.toggle('dense', q.it.length > 3 || n > 15); }   // ของเยอะ = ย่อ ไม่ดันลิ้นชักหลุดจอ
      q$('[data-s="n"]').textContent = i + 1;
      if (!first) hold(mv ? Math.min(1100, 500 + q.it.length * 120) : 300);
      custStart = t0 ? active() : 0;
    }
    function tray() {
      const s = sumOf(give), ch = q$('[data-chips]');
      q$('[data-s="sum"]').textContent = practice ? baht(s) + ' ' + CUR : cntOf(give) ? `${cntOf(give)} ชิ้น` : '';
      const ks = Object.keys(give).filter(k => give[k] > 0).sort((a, b) => b - a);
      ch.innerHTML = ks.length ? ks.map(k => `<button type="button" data-rm="${k}" aria-label="เอา ${mname(+k)} ออก 1 ${+k >= 2000 ? 'ใบ' : 'เหรียญ'} (มี ${give[k]})">${money(+k, 'sm')}${give[k] > 1 ? `<em>×${give[k]}</em>` : ''}</button>`).join('') : '<span class="none">แตะเงินในลิ้นชักเพื่อหยิบทอน</span>';
    }
    function fb(txt, good, sub) {
      const sh = q$('[data-scene]'); const old = sh.querySelector('.mkg-fb'); if (old) old.remove();
      const f = document.createElement('div'); f.className = 'mkg-fb ' + (good ? 'ok' : 'no') + (sub ? ' long' : ''); f.innerHTML = esc(txt) + (sub ? `<small>${esc(sub)}</small>` : ''); sh.appendChild(f);
      clearTimeout(fbT); fbT = setTimeout(() => f.remove(), sub ? 2300 : 1000);
    }
    function plus(ms, label) { const c = q$('.mkg-clock'); if (!c || !ms) return; const p = document.createElement('span'); p.className = 'mkg-plus'; p.textContent = `+${ms / 1000} วิ${label ? ' ' + label : ''}`; c.appendChild(p); later(() => p.remove(), 1150); }
    function fly(fromEl, toEl, v) {   // เงินลอยจากลิ้นชักไปถาดทอน
      if (calm() || !fromEl || !toEl) return;
      const a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect(), f = document.createElement('div');
      f.className = 'mkg-fly'; f.innerHTML = money(v); f.style.left = (a.left + a.width / 2 - 24) + 'px'; f.style.top = (a.top + a.height / 2 - 16) + 'px';
      d.appendChild(f); requestAnimationFrame(() => { f.style.transform = `translate(${b.left + b.width / 2 - a.left - a.width / 2}px,${b.top + b.height / 2 - a.top - a.height / 2}px) scale(.7)`; f.style.opacity = '.2'; });
      later(() => f.remove(), 460);
    }
    let stack = [], lastAnsT = 0, fastN = 0, BR = { base: 0, tip: 0, speed: 0 };   // ลำดับเงินที่หยิบ (ปุ่ม ⌫ เอาชิ้นล่าสุดออก)
    function addM(v, b) { if (over || busy || held) return; give[v] = (give[v] || 0) + 1; stack.push(v); sfx(+v >= 2000 ? 'note' : 'coin'); tap(); if (b) fly(b, q$('.mkg-tray'), +v); tray(); }
    function rmM(v) { if (over || !give[v]) return; give[v]--; if (!give[v]) delete give[v]; const i2 = stack.lastIndexOf(v); if (i2 > -1) stack.splice(i2, 1); sfx('rm'); tray(); if (!d.contains(document.activeElement) || document.activeElement === d) { const k = q$('[data-ok]'); k && k.focus({ preventScroll: true }); } }
    function starGift() {   // ✦ ดึงแมสก์ลงยิ้มให้ + ของที่ระลึก · ขาจร = คนในคิวตกใจ · ขาประจำ = แฟนคลับรีบหลบ
      const key = C.starGive(cur, S.k, FEST), sc = q$('[data-scene]'), f = q$('.mkg-fans');
      if (f) f.classList.add('duck');
      if (cur.wander) queue.forEach((o2, n) => { const c2 = custs[o2.j]; if (!c2 || !c2.folk) return; const old = o2.el.innerHTML; later(() => { o2.el.innerHTML = `<div style="padding-bottom:70%">${C.cat(c2, 'wow')}</div>`; }, 160 + n * 170); later(() => { o2.el.innerHTML = old; }, 1500); });
      if (!key) return;
      const g2 = document.createElement('div'); g2.className = 'mkg-gift'; g2.innerHTML = `<div>${C.starItem(cur, key, S.k)}</div><b>ได้ของที่ระลึก</b><small>${esc(C.starItemName(cur, key, S.k))}</small>`; sc.appendChild(g2); later(() => g2.remove(), 2300);
    }
    function submit() {
      if (cur && cur.reg && !busy && !over && !held && sumOf(give) > 0) regCount(cur.reg);
      if (over || busy || held) return;
      const q = qs[i], need = q.y - q.p, s = sumOf(give);
      if (!s) { fb('ยังไม่ได้หยิบเงินทอน', false); return; }
      const tNow = Math.round(active()), dt = tNow - lastAnsT; lastAnsT = tNow;
      ans.push({ g: Object.assign({}, give), t: tNow });
      const good = s === need;
      if (good) {
        ok++; streak++; maxC = Math.max(maxC, streak); const tip = cntOf(give) === minCoins(need); if (tip) tips++;
        const m = Math.min(3, 1 + Math.floor((streak - 1) / 5)), sp = gameSpeedPt(dt, KIND), add = 10 * m + (tip ? 5 : 0) + sp; score += add; if (sp === 5) fastN++;
        BR.base += 10 * m; BR.tip += tip ? 5 : 0; BR.speed += sp;
        let gain = BON; if (streak % 5 === 0) gain += COMBO; bonusMs += gain;
        sfx('till'); tap(15); ding(streak % 5 === 0); fb(`+${add}${tip ? ' 💡' : ''}${sp ? ' ⚡' : ''}`, true); plus(gain, streak % 5 === 0 ? 'คอมโบ!' : ''); hearts();
        if (cur.star) { starDone = true; starGift(); }
        face('hop', 'happy', C.say(cur, tip ? 'tip' : 'ok'));
        hold(calm() ? 250 : cur.star ? 2100 : cur.fake != null ? 1700 : 950);
      } else {
        streak = 0; sfx('no'); buzz(); misses.push({ q: q, gave: s });
        const how = `ต้องทอน ${baht(need)} = ` + Object.keys(split(need)).sort((a, b) => b - a).map(v => { const n = split(need)[v], nm = v < 100 ? v + ' เหมียว' : v / 100; return n > 1 ? `${nm}×${n}` : nm; }).join(' + ');
        if (s > need) { fb(`ทอนเกิน ${baht(s - need)} ${CUR}`, false, how); face('', 'wow', C.think(), 'think'); }   // ทอนเกิน: ลูกค้าคิดในใจ ไม่พูดออกมา
        else { fb(`ทอนขาด ${baht(need - s)} ${CUR}`, false, how); face('no', 'mad', C.say(cur, 'short')); }
        hold(calm() ? 300 : 1700);
      }
      give = {}; i++; q$('[data-s="ok"]').textContent = ok; q$('[data-s="sc"]').textContent = fmt(score); combo(); tray();
      if (i >= qs.length) { finish(); return; }
      busy = true; { const dw = q$('.mkg-drawer'); dw && dw.classList.add('busy'); }
      later(() => {   // ลูกค้าเดินออก แล้วคนต่อไปเดินเข้า
        if (over) return;
        const c = q$('.mkg-cust'); if (c && !calm()) c.className = 'mkg-cust out';
        later(() => { if (over) return; hold(calm() ? 100 : 760); qAdvance(w => { if (!over) { busy = false; { const dw = q$('.mkg-drawer'); dw && dw.classList.remove('busy'); } cust(false, w); } }); }, calm() ? 50 : 360);
      }, calm() ? 200 : good ? (custs[i - 1] && custs[i - 1].star ? 1800 : custs[i - 1] && custs[i - 1].fake != null ? 1400 : 560) : 800);
    }
    function tick() {
      if (over) return;
      const l = left(), c = q$('.mkg-clock');
      if (l <= 0) { finish(); return; }
      c.querySelector('.bar i').style.width = Math.min(100, l / SEC * 100) + '%';
      c.classList.toggle('low', l < 10000);
      c.querySelector('.s').textContent = Math.ceil(l / 1000);
      if (!held && !busy && cur) {   // ลูกค้ารอนาน → เริ่มหงุดหงิด (ไม่มีผลกับคะแนน)
        const w = active() - custStart;
        if (practice && w > 10000 && !hinted) { hinted = true; const t = q$('.mkg-tray'); if (t) { const h = document.createElement('div'); h.className = 'mkg-hint'; h.textContent = `💡 ต้องทอน ${baht(qs[i].y - qs[i].p)} ${CUR}`; t.appendChild(h); } }
        if (w > 20000 && mood !== 'mad') face('tap', 'mad', C.say(cur, 'late'));
        else if (w > 12000 && !mood) face('tap', 'wait', C.say(cur, 'wait'));
      }
      raf = requestAnimationFrame(tick);
    }
    async function finish(quit) {
      if (over) return; over = true; cancelAnimationFrame(raf); timers.forEach(clearTimeout); timers = [];
      { const cf = q$('.mkg-cf'); if (cf) cf.remove(); }   // หน้าถามปิดร้านค้างอยู่ตอนหมดเวลา = เอาออก ไม่ทับหน้าผล
      const p = q$('.mkg-p'); if (!p) return;
      const box = document.createElement('div'); box.className = 'mkg-res'; p.appendChild(box);
      let res;
      if (practice) res = { ok: ok, score: score, tips: tips, maxCombo: maxC, fast: fastN, br: BR, medal: gameMedalOf(score, KIND), pt: 0 };
      else {
        box.innerHTML = `<div class="big" aria-hidden="true">🧮</div><h2>กำลังนับเงินในลิ้นชัก…</h2>`;
        const r = await o.api('gend', { id: P.run.id, ans: ans });
        if (!r) { box.innerHTML = `<div class="big" aria-hidden="true">📶</div><h2>ส่งผลไม่สำเร็จ</h2><p>เช็กอินเทอร์เน็ตแล้วกดส่งอีกครั้ง</p><div class="btns"><button type="button" class="mkg-go" data-retry="1">ส่งผลอีกครั้ง</button><button type="button" class="mkg-prac" data-close="1">ปิด</button></div>`; d._retry = () => { box.remove(); over = false; finish(quit); }; return; }
        res = r.result || {}; P.after && P.after(r);
      }
      const M = MEDAL[res.medal];
      let gain;
      if (!practice && res.void) gain = `<div class="mkg-gain">⏱ เวลารอบนี้ไม่ตรงกับนาฬิกาจริง เลยไม่นับแต้ม</div>`;
      else if (!practice) gain = (res.week ? `<div class="mkg-gain rec">⭐ ดาวสัปดาห์ครบขั้น ได้${res.week.pt ? ' ' + res.week.pt + ' แต้ม' : ' ตั๋ว ' + res.week.t + ' ใบ'}</div>` : '') + (res.gt ? '<div class="mkg-gain rec">ได้ตั๋วพิเศษ 1 ใบ สำหรับตู้เทพและมาร</div>' : '') + (res.pt ? `<div class="mkg-gain">⭐ ได้ ${res.pt} แต้ม${res.x > 1 || res.fairX > 1 ? ` (${[res.x > 1 ? `หยอด ×${res.x}` : '', res.fairX > 1 ? 'ซุ้มงานวัด ×2' : ''].filter(Boolean).join(' · ')})` : ''}</div>` : '') + `${res.record ? `<div class="mkg-gain rec">🏆 สถิติใหม่! (เดิม ${fmt(res.prev)})${res.ticket ? ' · ได้ตั๋ว 1 ใบ 🎟' : ''}</div>` : ''}`;
      else gain = `<div class="mkg-gain">โหมดฝึก · ไม่ได้แต้ม${M ? ` (ถ้าเล่นจริงได้${M[1]})` : ''}</div>`;
      { const th = (GAME_RULE[res.kind || KIND] || GAME_RULE.add).medal, sc = +res.score || 0, nx = th.findIndex(v => sc < v);
        const b2 = res.br || {}, parts = [['ทอนถูก+คอมโบ', b2.base], ['ทิป 💡', b2.tip], ['ความไว ⚡', b2.speed]].filter(x => x[1] != null);
        gain += `<div class="mkg-brk">${parts.map(x => `<span>${x[0]}<b class="num">${fmt(x[1] || 0)}</b></span>`).join('')}</div>`
          + `<div class="mkg-next">${nx < 0 ? '🥇 ได้เหรียญสูงสุดแล้ว' : `อีก <b class="num">${fmt(th[nx] - sc)}</b> คะแนน ได้${['🥉 ทองแดง', '🥈 เงิน', '🥇 ทอง'][nx]} (เกณฑ์ร้านนี้ ${th.join(' / ')})`}</div>`; }
      if (M) ding(true);
      if (M && res.medal === 'gold' && !calm()) { try { window.MKCat && MKCat.rain && MKCat.rain(); } catch (e) {} }
      const missHtml = misses.length ? `<details class="mkg-miss"><summary>ดูคนที่ทอนผิด (${misses.length})</summary>${misses.slice(0, 8).map(m => `<div>${m.q.it.map(a => esc(S.it[a[0]][1]) + (a[1] > 1 ? ' ×' + a[1] : '')).join(' · ')}<br>ราคา ${baht(m.q.p)} · จ่าย ${baht(m.q.y)} → ต้องทอน <b>${baht(m.q.y - m.q.p)}</b> (ทอนไป ${baht(m.gave)}) ${CUR}</div>`).join('')}</details>` : '';
      const bf = C.boss ? C.boss(S.k, 0, M ? 'happy' : quit ? '' : 'wow') : '';
      box.innerHTML = `<div class="big${bf ? ' bs' : ''}" aria-hidden="true">${bf}<span>${M ? M[0] : bf ? '' : '🐾'}</span></div><h2>${quit ? 'ปิดร้านแล้ว' : 'หมดเวลา!'}${M ? ' · ' + M[1] : ''}</h2>
        <div class="n num">${res.ok || 0} <small>คน ที่ทอนถูก</small></div>
        <div class="grid"><div><b class="num">${fmt(res.score)}</b><small>คะแนน</small></div><div><b class="num">${res.maxCombo != null ? res.maxCombo : maxC}</b><small>คอมโบสูงสุด</small></div><div><b class="num">${res.tips || 0}</b><small>ทิป</small></div></div>
        ${gain}${missHtml}
        <div class="btns">${practice ? `<button type="button" class="mkg-go" data-again="1">ฝึกอีกรอบ</button>` : (P.again && P.coins && P.coins() >= (P.x || 1) ? `<button type="button" class="mkg-go" data-replay="1">เล่นอีกรอบ · หยอด ${P.x || 1} เหรียญ</button>` : '')}<button type="button" class="${practice || (P.again && P.coins && P.coins() >= (P.x || 1)) ? 'mkg-prac' : 'mkg-go'}" data-close="1">กลับตู้เกม</button></div>`;
      const f = box.querySelector('[data-replay],[data-again],[data-close]'); f && f.focus();
    }
    function askQuit() {
      if (over) { close(); return; }
      const p = q$('.mkg-p'); if (p.querySelector('.mkg-cf')) return;
      const c = document.createElement('div'); c.className = 'mkg-cf';
      c.innerHTML = `<div><p><b>ปิดร้านตอนนี้?</b></p><p style="font-size:14px;color:#4f5650">${practice ? 'โหมดฝึก ไม่เสียอะไร' : 'นับเฉพาะลูกค้าที่ทอนไปแล้ว · เหรียญที่หยอดไม่คืน'}</p><button type="button" class="mkg-go" data-endnow="1">ปิดร้าน</button><button type="button" class="mkg-prac" data-resume="1">ขายต่อ</button></div>`;
      p.appendChild(c); c.querySelector('[data-resume]').focus();
      if (practice && t0 && !pauseAt) pauseAt = now();
    }
    function close(keep) {
      if (closed) return; closed = true; cancelAnimationFrame(raf); timers.forEach(clearTimeout);
      if (!over && !practice) finish(true);
      try { if (d.open) d.close(); } catch (e) {}
      d.remove(); removeEventListener('popstate', onPop);
      if (ownHist && pushed && !keep && history.state && history.state.mkg) { pushed = false; try { history.back(); } catch (e) {} }
    }
    d.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.nv) { addM(b.dataset.nv, b); return; }
      if (b.dataset.rm) { rmM(b.dataset.rm); return; }
      if (b.dataset.clr) { if (Object.keys(give).length) sfx('rm'); give = {}; stack = []; tray(); return; }
      if (b.dataset.ok) { submit(); return; }
      if (b.dataset.q) { askQuit(); return; }
      if (b.dataset.resume) { b.closest('.mkg-cf').remove(); if (pauseAt) { const dt = now() - pauseAt; heldTotal += dt; if (held) { holdStart += dt; holdUntil += dt; } pauseAt = 0; } { const k = q$('[data-ok]'); k && k.focus({ preventScroll: true }); } return; }
      if (b.dataset.endnow) { b.closest('.mkg-cf').remove(); finish(true); return; }
      if (b.dataset.retry && d._retry) { d._retry(); return; }
      if (b.dataset.again) { close(true); play(o, { practice: true }); return; }
      if (b.dataset.replay) { close(); P.again && setTimeout(P.again, 50); return; }
      if (b.dataset.close) { close(); return; }
    });
    d.addEventListener('cancel', e => { e.preventDefault(); askQuit(); });
    d.addEventListener('keydown', e => {
      if (e.altKey || e.ctrlKey || e.metaKey || over || q$('.mkg-cf') || q$('.mkg-res')) return;
      const KEYS = { 1: 50, 2: 100, 3: 200, 4: 500, 5: 1000, 6: 2000, 7: 5000, 8: 10000, 9: 50000 };
      const dg = /^(Digit|Numpad)([1-9])$/.exec(e.code || '') , kk = dg ? dg[2] : e.key;   // แป้นไทยก็กด 1–9 ได้ (ใช้ตำแหน่งแป้น)
      if (e.key === ' ' && e.target && e.target.closest && e.target.closest('[data-nv],[data-q]')) { e.preventDefault(); return; }   // Space ไม่กดเหรียญ/ปิดร้านซ้ำ
      if (KEYS[kk]) { e.preventDefault(); const b = q$(`[data-nv="${KEYS[kk]}"]`); addM(String(KEYS[kk]), b); return; }
      if (e.key === 'Enter') { e.preventDefault(); submit(); return; }
      if (e.key === 'Backspace') { e.preventDefault(); if (stack.length) rmM(stack[stack.length - 1]); return; }
      if (e.code === 'KeyC' || e.key === 'c' || e.key === 'C') { e.preventDefault(); if (Object.keys(give).length) sfx('rm'); give = {}; stack = []; tray(); }
    });
    d.addEventListener('close', () => { if (closed) return; closed = true; timers.forEach(clearTimeout); if (!over && !practice) finish(true).then(() => d.remove()); else d.remove(); removeEventListener('popstate', onPop); });
    const onPop = () => { if (!ownHist || closed) return; pushed = false; if (over) close(); else { try { history.pushState({ mkx: 'game', mkg: 1 }, ''); pushed = true; } catch (e) {} askQuit(); } };
    if (ownHist) { if (history.state && history.state.mkg) pushed = true; else { try { history.pushState({ mkx: 'game', mkg: 1 }, ''); pushed = true; } catch (e) {} } addEventListener('popstate', onPop); }
    // 📱 สลับแอป/โทรเข้าระหว่างเล่นจริง = จบรอบทันที (ไม่งั้นนาฬิกาเดินต่อจนหลังบ้านตัดเป็นโมฆะ เสียเหรียญฟรี)
    const onVis = () => { if (document.hidden && !practice && t0 && !over && !closed) finish(true); };
    document.addEventListener('visibilitychange', onVis);
    d.addEventListener('close', () => document.removeEventListener('visibilitychange', onVis));
    shell(); tray();
    try { d.showModal(); } catch (e) { d.setAttribute('open', ''); }
    cust(true);
    const begin = () => { t0 = now(); busy = false; { const dw = q$('.mkg-drawer'); dw && dw.classList.remove('busy'); } custStart = 0; tick(); };
    const api = () => ({ el: d, close: close, state: () => ({ i, ok, score, ans, held, busy, left: left(), need: qs[i] ? qs[i].y - qs[i].p : 0 }) });
    if (P.instant) { begin(); return api(); }
    const cd = document.createElement('div'); cd.className = 'mkg-321'; q$('.mkg-p').appendChild(cd);
    { const bi = Math.random() < .5 ? 0 : 1, bs = C.boss && C.boss(S.k, bi, 'happy'); if (bs) { const w = document.createElement('div'); w.className = 'mkg-boss'; w.innerHTML = `<em>${bi && S.k !== 'fair' ? 'วันนี้ฝากเคาน์เตอร์ด้วยนะ' : 'ฝากร้านด้วยนะ'}</em>${bs}`; q$('.mkg-p').appendChild(w); later(() => w.remove(), 2500); } }   // เจ้าของร้าน/ลูกจ้างทักก่อนเปิดร้าน
    let n = 3; const step = () => { if (closed) return; if (n === 0) { cd.remove(); begin(); return; } cd.innerHTML = `<span>${n}</span>`; n--; later(step, calm() ? 450 : 650); };
    step();
    return api();
  }

  window.MKGame = { lobby: lobby, play: play, genQs: genQs };
})();
