/* 🧩 จับคู่แมว (ตู้เกม) — โหลดตอนเปิดเกมนี้เท่านั้น (mkgame.js loadPair) · ต้องมี MKCast (mkcast.js) ก่อน
 * ตัวเกม (PAIR-ENGINE) = tools_pair_engine.js ซิงก์ด้วย tools_game_sync.py ให้ตรงกับหลังบ้าน (Gacha.gs) ทุกตัวอักษร
 * ธีม 16 แบบ (MKPairThemes): ปกติ 5 · งานวัด · เทศกาล 10 · หลังบ้านเลือกธีมให้ (run.theme) */
/* 🎨 ธีมไพ่จับคู่แมว 5 แบบ · แต่ละธีม = tile(k) คืน SVG ทั้งใบ (viewBox 0 0 100 108) + board (CSS ฉากโต๊ะ)
 * k = 0..11 (12 หน้า) · ทุกหน้าในธีมเดียวกันต้องแยกออกง่าย: ต่างกันอย่างน้อย 2 อย่าง (สายพันธุ์ + สี/ของ) */
(() => {
  const K = '#1c1f1c';
  const BR = ['orange', 'black', 'calico', 'tux', 'siam', 'korat', 'manee', 'brit', 'fold', 'persian', 'sphynx', 'bengal'];
  const head = (k, vb, extra, o) => MKCast.cat(Object.assign({ breed: BR[k], body: 'mid', outfit: 'tank', acc: [], pose: 'none' }, o || {}), (o && o.mood) || '')
    .replace(/^<svg class="mkc-cust" viewBox="0 -18 200 190"/, `<svg viewBox="${vb}"`).replace(/<\/svg>$/, (extra || '') + '</svg>');
  const nest = (svg, x, y, w, h) => svg.replace(/^<svg /, `<svg x="${x}" y="${y}" width="${w}" height="${h}" `);
  let uid = 0; const id = p => p + (++uid);

  /* ───────── 🀄 ไพ่นกกระจอกแมว ───────── */
  const MJ_BG = ['#ffd9a8', '#ffe27a', '#ffc9d6', '#bfe7ff', '#d8ccff', '#c6f0c0', '#ffb8a8', '#fff0b0', '#b8e6e0', '#e9c8f0', '#cfe0ff', '#f6e2c4'];
  const MJ_COL = ['#e0623a', '#c8322c', '#d9468f', '#2f7fe0', '#7a4fd1', '#2e9a4e', '#e5484d', '#d9a21a', '#1f9a8a', '#a347c2', '#3b6fd1', '#b8742a'];
  const collar = (col, dark) => `<path d="M62 116 Q100 134 138 116 L140 126 Q100 146 60 126Z" fill="${col}" stroke="${K}" stroke-width="3" stroke-linejoin="round"/><circle cx="100" cy="138" r="9" fill="#f6c443" stroke="${K}" stroke-width="3"/><path d="M93 136 h14" stroke="${K}" stroke-width="2"/><circle cx="100" cy="142" r="2" fill="${K}"/>`
    + `<ellipse cx="70" cy="96" rx="8" ry="5" fill="#ff8fa3" opacity="${dark ? .5 : .35}"/><ellipse cx="130" cy="96" rx="8" ry="5" fill="#ff8fa3" opacity="${dark ? .5 : .35}"/>`;
  const mahjong = k => {
    const g = id('mj');
    return `<svg viewBox="0 0 100 108"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffdf6"/><stop offset=".85" stop-color="#f1e5ca"/></linearGradient></defs>
      <rect x="3" y="9" width="94" height="96" rx="12" fill="#cdb385" stroke="${K}" stroke-width="3"/>
      <rect x="3" y="3" width="94" height="96" rx="12" fill="url(#${g})" stroke="${K}" stroke-width="3"/>
      <circle cx="50" cy="48" r="35" fill="${MJ_BG[k]}" stroke="rgba(28,31,28,.3)" stroke-width="1.5"/><circle cx="40" cy="36" r="14" fill="#fff" opacity=".35"/>
      ${nest(head(k, '34 -12 132 162', collar(MJ_COL[k], MKCast.BREEDS[BR[k]].dark)), 6, 4, 88, 92)}</svg>`;
  };

  /* ───────── 🃏 ไพ่โป๊กเกอร์แมว: K Q J × ♠♥♦♣ (4 สีดอก ไม่สับสนแดง/ดำ) ───────── */
  const SUIT = [['♠', '#1f2a44'], ['♥', '#d23a33'], ['♦', '#1f6fd1'], ['♣', '#2a8a45']];
  const ROLE = ['K', 'Q', 'J'];
  const crown = c => `<path d="M64 30 L70 4 L86 22 L100 -4 L114 22 L130 4 L136 30 Z" fill="#f6c443" stroke="${K}" stroke-width="3.5" stroke-linejoin="round"/><path d="M64 30 H136" stroke="${K}" stroke-width="3.5"/><circle cx="100" cy="17" r="5" fill="${c}" stroke="${K}" stroke-width="2"/><circle cx="76" cy="21" r="3.5" fill="#fff"/><circle cx="124" cy="21" r="3.5" fill="#fff"/>`;
  const tiara = c => `<path d="M70 34 Q100 6 130 34 Q100 22 70 34Z" fill="#e9eef5" stroke="${K}" stroke-width="3" stroke-linejoin="round"/><path d="M100 4 l7 11 -7 11 -7 -11z" fill="${c}" stroke="${K}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="82" cy="24" r="3" fill="${c}"/><circle cx="118" cy="24" r="3" fill="${c}"/>`;
  const beret = c => `<path d="M58 36 Q62 6 104 6 Q140 8 142 32 Q100 22 58 36Z" fill="${c}" stroke="${K}" stroke-width="3.5" stroke-linejoin="round"/><path d="M128 14 Q160 -14 168 4 Q150 4 136 20" fill="#fff" stroke="${K}" stroke-width="2.5" stroke-linejoin="round"/>`;
  const robe = c => `<path d="M28 172 Q34 132 70 124 L100 140 L130 124 Q166 132 172 172Z" fill="${c}" stroke="${K}" stroke-width="3.5" stroke-linejoin="round"/>`
    + `<path d="M62 122 Q100 152 138 122" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round"/><path d="M62 122 Q100 152 138 122" fill="none" stroke="${K}" stroke-width="2" stroke-dasharray="1 9" stroke-linecap="round"/>`;
  const poker = k => {
    const r = Math.floor(k / 4), [sym, c] = SUIT[k % 4], R = ROLE[r];
    const hat = r === 0 ? crown(c) : r === 1 ? tiara(c) : beret(c);
    const idx = (x, y, rot) => `<g transform="translate(${x} ${y}) rotate(${rot})"><text x="0" y="0" font-size="17" font-weight="900" text-anchor="middle" fill="${c}" font-family="Georgia,serif">${R}</text><text x="0" y="15" font-size="14" text-anchor="middle" fill="${c}">${sym}</text></g>`;
    return `<svg viewBox="0 0 100 108"><rect x="4" y="6" width="92" height="98" rx="10" fill="rgba(0,0,0,.35)"/>
      <rect x="3" y="3" width="92" height="98" rx="10" fill="#fffdf8" stroke="${K}" stroke-width="3"/>
      <rect x="20" y="9" width="58" height="86" rx="5" fill="${c}" opacity=".1" stroke="${c}" stroke-width="1.5"/>
      ${nest(head(k, '14 -18 172 190', robe(c) + hat, { breed: BR[(k * 5) % 12] }), 14, 14, 70, 78)}
      ${idx(12, 20, 0)}${idx(86, 84, 180)}</svg>`;
  };

  /* ───────── 📮 แสตมป์แมว: ขอบหยัก · สีพิมพ์ 12 สี · ราคาหน้าดวง ───────── */
  const ST = [['#e86a4a', 3], ['#3a6fb0', 5], ['#d9a21a', 2], ['#2e8a6a', 10], ['#8a4fb8', 1], ['#c23a5a', 4], ['#3a9ab8', 6], ['#6a8a2a', 8], ['#b8742a', 9], ['#5a5aa8', 12], ['#d0577a', 15], ['#2a7a4a', 20]];
  const perf = () => { let d = 'M6 6'; const n = 7, m = 8, s = 88 / n, t = 96 / m;
    for (let i = 0; i < n; i++) d += ` h${s / 2 - 3} a3 3 0 0 0 6 0 h${s / 2 - 3}`;
    for (let i = 0; i < m; i++) d += ` v${t / 2 - 3} a3 3 0 0 0 0 6 v${t / 2 - 3}`;
    for (let i = 0; i < n; i++) d += ` h-${s / 2 - 3} a3 3 0 0 0 -6 0 h-${s / 2 - 3}`;
    for (let i = 0; i < m; i++) d += ` v-${t / 2 - 3} a3 3 0 0 0 0 -6 v-${t / 2 - 3}`;
    return d + 'Z'; };
  const PERF = perf();
  const stamp = k => {
    const [c, v] = ST[k], g = id('st');
    return `<svg viewBox="0 0 100 108"><path d="${PERF}" transform="translate(1.5 3)" fill="rgba(0,0,0,.3)"/><path d="${PERF}" fill="#fbf6ea" stroke="#b9ab8c" stroke-width="1"/>
      <defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity=".95"/><stop offset="1" stop-color="${c}" stop-opacity=".7"/></linearGradient></defs>
      <rect x="14" y="14" width="72" height="80" fill="url(#${g})" stroke="${K}" stroke-width="2"/>
      <rect x="17" y="17" width="66" height="74" fill="none" stroke="#fff" stroke-width="1.2" opacity=".7"/>
      ${nest(head(k, '22 -14 156 176', `<path d="M40 172 Q60 130 100 128 Q140 130 160 172Z" fill="#fff" opacity=".18"/>`), 18, 24, 64, 70)}
      <rect x="16" y="16" width="${v > 9 ? 21 : 15}" height="13" rx="2" fill="#fbf6ea" stroke="${K}" stroke-width="1.5"/><text x="${v > 9 ? 26.5 : 23.5}" y="26.5" font-size="11" font-weight="900" text-anchor="middle" fill="${c}" font-family="Georgia,serif">${v}</text>
      <rect x="14" y="83" width="72" height="11" fill="#fbf6ea" opacity=".92"/><text x="50" y="91.5" font-size="7.5" font-weight="800" text-anchor="middle" fill="${c}">ไปรษณีย์แมว</text></svg>`;
  };

  /* ───────── 👾 พิกเซลแมว 8-bit: สไปรต์ 16×16 วาดเป็นช่องสี่เหลี่ยม (คมทุกขนาดจอ) ───────── */
  const SPR = [
    '................', '.oo..........oo.', '.opo........opo.', '.oppo......oppo.', '.offfoooooofffo.', 'offffffffffffffo', 'offffffffffffffo', 'offeeffffffeeffo',
    'offekffffffekffo', 'offffffffffffffo', 'offfffwnnwfffffo', 'offffwwwwwwffffo', '.offfwwwwwwfffo.', '..offffffffffo..', '...oooooooooo...', '................'];
  // fur, ear, eye, ลาย (s = จุดลาย), สีลาย, พื้นจอ, สีนีออนกรอบ
  const PX = [['#f39a3d', '#ffb8c6', '#3ad06a', 'tabby', '#b8561a', '#1b2a52', '#ffb03a'], ['#2b2b38', '#ff8fb0', '#ffe14a', '', '', '#2a1446', '#ff5fd2'], ['#fbf6ee', '#ffb8c6', '#3a8ad0', 'calico', '', '#0f3a3a', '#3affd2'],
    ['#2b2b38', '#ff8fb0', '#7cf05a', 'tux', '', '#13243a', '#5ac8ff'], ['#f4e7d0', '#c89a8a', '#4aa0ff', 'point', '#4a2e1e', '#3a1420', '#ff6a5a'], ['#9aa6b4', '#ffb8c6', '#5aff7a', '', '', '#122e1c', '#7cff5a'],
    ['#ffffff', '#ffb8c6', '#4aa0ff', 'odd', '', '#3a2a10', '#ffd23a'], ['#75828f', '#ffb8c6', '#ff9a2a', '', '', '#2a1a3a', '#b07aff'], ['#dccdb8', '#ffb8c6', '#ffc23a', 'fold', '#a8906a', '#102a3a', '#3ad0ff'],
    ['#fff1dc', '#ffb8c6', '#ff8a2a', 'fluff', '', '#3a1030', '#ff7ad0'], ['#efc2ad', '#ff9ab0', '#8aff5a', 'bald', '#d89a88', '#10302a', '#5affb0'], ['#e3b064', '#ffb8c6', '#7cd05a', 'spots', '#4a2a0c', '#2a2010', '#ffaa3a']];
  const pixel = k => {
    const [fur, ear, eye, pat, pc, bg, neon] = PX[k], R = [];
    SPR.forEach((row, y) => [...row].forEach((ch, x) => {
      let c = null;
      if (ch === 'o') c = '#0c0c12'; else if (ch === 'p') c = pat === 'point' ? pc : ear; else if (ch === 'f') c = fur; else if (ch === 'w') c = '#fff6ec'; else if (ch === 'n') c = '#ff6a8a';
      else if (ch === 'e') c = pat === 'odd' && x > 7 ? '#ffd23a' : eye; else if (ch === 'k') c = '#0c0c12';
      if (ch === 'f') {
        if (pat === 'tabby' && ((y === 5 && (x === 5 || x === 7 || x === 8 || x === 10)) || (y === 6 && (x === 7 || x === 8)) || (y === 9 && (x === 1 || x === 14)))) c = pc;
        if (pat === 'calico' && ((x < 6 && y < 8) )) c = '#f29a3c'; if (pat === 'calico' && x > 10 && y < 9) c = '#2b2b38';
        if (pat === 'tux' && y >= 10 && x >= 4 && x <= 11) c = '#fff6ec';
        if (pat === 'spots' && [[3,5],[12,5],[2,9],[13,9],[6,5],[9,6],[4,12],[11,12],[3,6],[12,6]].some(([a, b]) => a === x && b === y)) c = pc;
        if (pat === 'bald' && y === 5 && x >= 5 && x <= 10 && x % 2 === 0) c = pc;
        if (pat === 'fluff' && (x === 1 || x === 14) && y >= 9 && y <= 11) c = '#fff';
      }
      // วิเชียรมาศ: หน้ากากเข้มรูปข้าวหลามตัดกลางหน้า (ตาฟ้ากับจมูกยังเห็น) + หูเข้ม
      if (pat === 'point' && (ch === 'f' || ch === 'w') && Math.abs(x - 7.5) + Math.abs(y - 9.5) <= 3.5) c = Math.abs(x - 7.5) + Math.abs(y - 9.5) <= 2.5 ? pc : '#8a5a3e';
      if (pat === 'fold' && y >= 1 && y <= 3) c = null;                 // หูพับ
      if (pat === 'fold' && y === 4 && (ch === '.' || ch === 'o') && x > 0 && x < 15) c = ch === 'o' ? '#0c0c12' : null;
      if (c) R.push(`<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${c}"/>`);
    }));
    if (pat === 'fold') R.push(`<path d="M2 4 h3 v1 h-3z M11 4 h3 v1 h-3z" fill="${fur}"/><path d="M2 3 h3 v1 h-3z M11 3 h3 v1 h-3z" fill="#0c0c12"/>`);
    const scan = Array.from({ length: 27 }, (_, i) => `<rect x="8" y="${8 + i * 3.4}" width="84" height="1.2" fill="#000" opacity=".22"/>`).join('');
    return `<svg viewBox="0 0 100 108" shape-rendering="crispEdges"><rect x="3" y="7" width="94" height="98" fill="#05050a"/>
      <rect x="3" y="3" width="94" height="98" fill="${neon}"/><rect x="7" y="7" width="86" height="90" fill="#0c0c12"/><rect x="10" y="10" width="80" height="84" fill="${bg}"/>
      <rect x="12" y="12" width="4" height="4" fill="${neon}"/><rect x="84" y="12" width="4" height="4" fill="${neon}"/><rect x="12" y="88" width="4" height="4" fill="${neon}"/><rect x="84" y="88" width="4" height="4" fill="${neon}"/>
      <svg x="14" y="16" width="72" height="72" viewBox="0 0 16 16">${R.join('')}</svg>${scan}</svg>`;
  };

  /* ───────── 🖼 หอศิลป์แมว: ภาพเหมือนในกรอบ 3 ทรง · ฉากหลังภาพวาดคนละโทน ───────── */
  const ART = [['#2a4a6a', '#6a9ac8', 'office', ['glasses']], ['#5a2a2a', '#c86a4a', 'thai', ['flower']], ['#2a5a4a', '#8ac8a0', 'sweater', ['bow']], ['#4a3a6a', '#a08ad0', 'office', ['earring']],
    ['#6a4a1a', '#e0b060', 'thai', []], ['#2a3a5a', '#7aa0d0', 'sweater', ['elder']], ['#5a2a4a', '#d07aa0', 'apron', ['bow']], ['#3a4a2a', '#a0b870', 'office', ['beanie']],
    ['#1a4a5a', '#5ab0c8', 'hawaii', ['flower']], ['#4a1a2a', '#b05070', 'sweater', ['earring']], ['#3a3a3a', '#a0a0a0', 'thai', ['glasses']], ['#5a3a1a', '#c8905a', 'student', ['bow']]];
  const FR = [
    (g) => `<rect x="4" y="4" width="92" height="100" fill="url(#${g})" stroke="${K}" stroke-width="3"/><rect x="10" y="10" width="80" height="88" fill="none" stroke="#7a5410" stroke-width="2"/>`,
    (g) => `<ellipse cx="50" cy="54" rx="46" ry="50" fill="url(#${g})" stroke="${K}" stroke-width="3"/><ellipse cx="50" cy="54" rx="40" ry="44" fill="none" stroke="#7a5410" stroke-width="2"/>`,
    (g) => `<path d="M4 20 Q4 4 20 4 H80 Q96 4 96 20 V88 Q96 104 80 104 H20 Q4 104 4 88Z" fill="url(#${g})" stroke="${K}" stroke-width="3"/><path d="M4 20 h8 M88 20 h8 M4 88 h8 M88 88 h8" stroke="#7a5410" stroke-width="3"/>`];
  const CLIP = ['<rect x="13" y="13" width="74" height="82"/>', '<ellipse cx="50" cy="54" rx="37" ry="41"/>', '<rect x="13" y="13" width="74" height="82" rx="10"/>'];
  const gallery = k => {
    const [d, l, outfit, acc] = ART[k], f = k % 3, g = id('gf'), p = id('gp'), c = id('gc');
    return `<svg viewBox="0 0 100 108"><defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9a0"/><stop offset=".35" stop-color="#d9a21a"/><stop offset=".6" stop-color="#ffe08a"/><stop offset="1" stop-color="#9a6a10"/></linearGradient>
      <radialGradient id="${p}" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="${l}"/><stop offset="1" stop-color="${d}"/></radialGradient><clipPath id="${c}">${CLIP[f]}</clipPath></defs>
      <g transform="translate(2 4)" opacity=".35">${FR[f]('x').replace(/url\(#x\)/, '#000')}</g>${FR[f](g)}
      <g clip-path="url(#${c})"><rect x="0" y="0" width="100" height="108" fill="url(#${p})"/><path d="M0 96 Q50 70 100 96 V108 H0Z" fill="${d}" opacity=".5"/>
      ${nest(head(k, '0 -10 200 182', '', { outfit, acc, breed: BR[(k * 7) % 12] }), 8, 14, 84, 84)}<rect x="0" y="0" width="100" height="108" fill="#fff5d8" opacity=".08"/></g></svg>`;
  };


  /* ───────── 🌌 กลุ่มดาวแมว: 12 กลุ่มดาว = 12 ท่าแมว (รูปทรงต่างกัน + สีดาวต่างกัน) ───────── */
  const CONS = [
    // นั่งมองขวา
    [[[58, 24], [61, 12], [66, 20], [72, 13], [75, 26], [70, 35], [60, 34], [58, 24]], [[62, 35], [50, 46], [44, 66], [46, 84], [70, 84], [72, 62], [68, 40]], [[46, 84], [30, 84], [24, 74], [28, 66]]],
    // หมอบเป็นก้อนขนมปัง
    [[[28, 44], [32, 30], [42, 40], [58, 40], [68, 30], [72, 44], [80, 58], [78, 76], [50, 80], [22, 76], [20, 58], [28, 44]], [[40, 56]], [[60, 56]]],
    // หน้าตรง
    [[[26, 32], [32, 12], [44, 26], [56, 26], [68, 12], [74, 32], [78, 50], [66, 70], [50, 76], [34, 70], [22, 50], [26, 32]], [[40, 46]], [[60, 46]], [[46, 58], [50, 62], [54, 58]], [[18, 56], [36, 58]], [[64, 58], [82, 56]]],
    // ยืดตัว
    [[[6, 58], [10, 38], [19, 48], [28, 40], [31, 58], [20, 66], [6, 58]], [[15, 54]], [[28, 54], [42, 66], [60, 50], [78, 42], [90, 26]], [[32, 60], [28, 84]], [[40, 64], [40, 84]], [[66, 48], [68, 84]], [[74, 44], [80, 84]]],
    // กระโดด
    [[[72, 32], [74, 12], [83, 24], [92, 12], [95, 32], [85, 42], [72, 32]], [[82, 30]], [[74, 36], [58, 30], [40, 38], [24, 56], [10, 72]], [[80, 40], [92, 54]], [[44, 40], [34, 62]], [[40, 40], [22, 44]]],
    // นอนขด
    [[[50, 24], [70, 30], [80, 50], [72, 72], [50, 80], [28, 72], [20, 50], [28, 32], [42, 30]], [[42, 30], [36, 20], [46, 28], [52, 22], [52, 34], [44, 42], [36, 36], [42, 30]], [[58, 56], [50, 62], [40, 58]]],
    // เดินหางชี้ฟ้า
    [[[68, 44], [70, 26], [79, 36], [88, 26], [92, 44], [80, 54], [68, 44]], [[80, 42]], [[68, 48], [56, 44], [30, 44], [22, 30], [24, 12]], [[30, 44], [30, 66]], [[38, 46], [40, 66]], [[60, 46], [60, 66]], [[68, 48], [72, 66]]],
    // เล่นไหมพรม
    [[[24, 26], [26, 14], [32, 22], [38, 14], [42, 28], [36, 36], [26, 34], [24, 26]], [[30, 36], [22, 56], [26, 80], [50, 80], [52, 56], [40, 38]], [[46, 56], [66, 62]], [[72, 60], [82, 56], [90, 64], [88, 76], [76, 80], [68, 72], [72, 60]], [[76, 64], [84, 74]]],
    // แมวกับปลา
    [[[16, 34], [20, 18], [30, 28], [42, 28], [52, 18], [56, 34], [54, 50], [36, 58], [18, 50], [16, 34]], [[30, 40]], [[44, 40]], [[56, 70], [72, 60], [88, 70], [72, 80], [56, 70]], [[56, 70], [48, 62], [48, 78], [56, 70]]],
    // แมวกวักยกแขน (แขนตรง ไม่พับ)
    [[[30, 34], [32, 14], [43, 24], [57, 24], [68, 14], [70, 34], [66, 48], [50, 52], [34, 48], [30, 34]], [[43, 36]], [[57, 36]], [[34, 50], [26, 68], [30, 86], [70, 86], [74, 68], [66, 50]], [[68, 52], [80, 38], [84, 22]], [[44, 64], [56, 64], [56, 74], [44, 74], [44, 64]]],
    // แมวนั่งบนจันทร์เสี้ยว
    [[[58, 12], [38, 22], [28, 46], [36, 70], [58, 84], [46, 64], [44, 42], [58, 12]], [[60, 44], [62, 32], [67, 40], [72, 32], [75, 46], [68, 52], [60, 44]], [[66, 52], [58, 64], [52, 66]], [[74, 50], [84, 62]]],
    // แอบมองหลังกำแพง
    [[[8, 64], [92, 64]], [[28, 64], [32, 42], [38, 26], [46, 40], [54, 40], [62, 26], [68, 42], [72, 64]], [[42, 52]], [[58, 52]], [[36, 70], [36, 76]], [[64, 70], [64, 76]]]
  ];
  const SC = ['#ffd86a', '#8fd0ff', '#ff9ad0', '#7cf0b8', '#c8a8ff', '#ffab5a', '#ffffff', '#5ae8ff', '#ff8a7a', '#c8f05a', '#a88aff', '#fff07a'];
  const constellation = k => {
    const c = SC[k], g = id('cs'), bg = id('cb'), lines = CONS[k].filter(p => p.length > 1), dots = []; CONS[k].forEach(p => p.forEach(q => dots.push(q)));
    const uniq = [...new Map(dots.map(q => [q.join(','), q])).values()];
    const pl = p => p.map(q => q.join(' ')).join(' ');
    const sky = Array.from({ length: 14 }, (_, i) => { const x = (i * 37 + k * 13) % 84 + 8, y = (i * 53 + k * 29) % 88 + 8; return `<circle cx="${x}" cy="${y}" r="${i % 3 ? .6 : 1}" fill="#fff" opacity=".5"/>`; }).join('');
    return `<svg viewBox="0 0 100 108"><defs><radialGradient id="${bg}" cx=".5" cy=".4" r=".75"><stop offset="0" stop-color="#22306a"/><stop offset="1" stop-color="#0a0f2a"/></radialGradient>
      <filter id="${g}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.2"/></filter></defs>
      <rect x="4" y="7" width="92" height="98" rx="14" fill="rgba(0,0,0,.45)"/>
      <rect x="3" y="3" width="94" height="98" rx="14" fill="url(#${bg})" stroke="#d9b45a" stroke-width="2.5"/><rect x="7" y="7" width="86" height="90" rx="11" fill="none" stroke="#d9b45a" stroke-width=".8" opacity=".6"/>
      ${sky}<g transform="translate(0 2)">
      <g filter="url(#${g})" opacity=".9">${lines.map(p => `<polyline points="${pl(p)}" fill="none" stroke="${c}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`).join('')}</g>
      ${lines.map(p => `<polyline points="${pl(p)}" fill="none" stroke="${c}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" opacity=".95"/>`).join('')}
      ${uniq.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 5 ? 2.2 : 3.2}" fill="#fff" stroke="${c}" stroke-width="1.4"/>`).join('')}</g></svg>`;
  };


  /* ───────── 🎄 คริสต์มาส–ปีใหม่ (พิเศษ ×2): ลูกบอลประดับต้นคริสต์มาส แมวอยู่ข้างใน · สีบอล + ลายขอบ + สายพันธุ์ ───────── */
  const XB = [['#d23a33', 'stripe'], ['#1f7a4a', 'dot'], ['#2f6fd1', 'flake'], ['#d9a21a', 'star'], ['#8a3fc2', 'stripe'], ['#e0628a', 'dot'],
    ['#1aa3a3', 'flake'], ['#c8322c', 'star'], ['#3a8a2a', 'stripe'], ['#5a4ad0', 'dot'], ['#e07a2a', 'flake'], ['#b8b8c8', 'star']];
  const xmas = k => {
    const [c, pat] = XB[k], g = id('xb'), cl = id('xc');
    const deco = pat === 'stripe' ? `<path d="M8 88 Q50 98 92 88 M8 96 Q50 106 92 96" stroke="#fff" stroke-width="3" fill="none" opacity=".85"/><path d="M8 92 Q50 102 92 92" stroke="#f6c443" stroke-width="2" fill="none"/>`
      : pat === 'dot' ? [[20, 70], [34, 80], [50, 84], [66, 80], [80, 70], [27, 90], [73, 90]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#fff" opacity=".9"/>`).join('')
      : pat === 'flake' ? [[22, 74], [50, 86], [78, 74]].map(([x, y]) => `<g stroke="#fff" stroke-width="1.8" stroke-linecap="round" opacity=".95"><path d="M${x - 6} ${y} h12 M${x} ${y - 6} v12 M${x - 4} ${y - 4} l8 8 M${x + 4} ${y - 4} l-8 8"/></g>`).join('')
      : [[22, 74], [50, 87], [78, 74]].map(([x, y]) => `<path d="M${x} ${y - 6} l1.8 4 4.4 .5 -3.3 3 1 4.3 -3.9 -2.3 -3.9 2.3 1 -4.3 -3.3 -3 4.4 -.5z" fill="#fff6c8"/>`).join('');
    return `<svg viewBox="0 0 100 108"><defs><radialGradient id="${g}" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".18" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity="1"/></radialGradient>
      <clipPath id="${cl}"><circle cx="50" cy="62" r="42"/></clipPath></defs>
      <path d="M50 0 V10" stroke="#d9a21a" stroke-width="2"/><circle cx="50" cy="64" r="43" fill="rgba(0,0,0,.35)" transform="translate(2 4)"/>
      <circle cx="50" cy="62" r="43" fill="url(#${g})" stroke="${K}" stroke-width="3"/>
      <g clip-path="url(#${cl})"><circle cx="50" cy="54" r="30" fill="#fff" opacity=".22"/>${nest(head(k, '34 -12 132 162', `<ellipse cx="70" cy="96" rx="8" ry="5" fill="#ff8fa3" opacity=".4"/><ellipse cx="130" cy="96" rx="8" ry="5" fill="#ff8fa3" opacity=".4"/>`), 16, 22, 68, 70)}${deco}</g>
      ${nest(`<svg viewBox="34 -12 132 162"><path d="M62 40 Q70 0 106 -2 Q138 0 150 24 Q156 40 146 52 Q140 30 126 22 Q132 34 138 40Z" fill="#d8262c" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><path d="M56 42 Q100 26 144 42 L142 54 Q100 40 58 54Z" fill="#fff" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><circle cx="148" cy="54" r="10" fill="#fff" stroke="${K}" stroke-width="4"/></svg>`, 16, 22, 68, 70)}
      <ellipse cx="34" cy="40" rx="10" ry="6" fill="#fff" opacity=".55" transform="rotate(-30 34 40)"/>
      <rect x="40" y="10" width="20" height="13" rx="3" fill="#f6c443" stroke="${K}" stroke-width="2.5"/><path d="M44 10 v13 M50 10 v13 M56 10 v13" stroke="#b8861a" stroke-width="1.5"/>
      <path d="M44 6 Q50 -2 56 6" fill="none" stroke="${K}" stroke-width="2.5"/></svg>`;
  };


  /* ═════════ 🎊 เทศกาล (พิเศษ ×2) ═════════ */
  const CROP = '34 -12 132 162', blush = `<ellipse cx="70" cy="96" rx="8" ry="5" fill="#ff8fa3" opacity=".4"/><ellipse cx="130" cy="96" rx="8" ry="5" fill="#ff8fa3" opacity=".4"/>`;
  const shade = (x, y, w, h, rx) => `<rect x="${x + 2}" y="${y + 4}" width="${w}" height="${h}" rx="${rx}" fill="rgba(0,0,0,.35)"/>`;

  /* 💝 วาเลนไทน์: แมวโผล่จากซองจดหมาย ปิดผนึกครั่งรูปหัวใจ */
  const VAL = [['#ffd6e0', '#d23a55'], ['#fff1e6', '#c8322c'], ['#e8dcff', '#8a3fc2'], ['#ffe6f0', '#e0628a'], ['#fdf3d8', '#d9a21a'], ['#dff3ff', '#2f6fd1'],
    ['#ffe0d6', '#e0623a'], ['#e6f7e6', '#2e9a4e'], ['#f6e0ff', '#b23ab8'], ['#fff6f0', '#a8242c'], ['#ffe9c8', '#b8742a'], ['#ececf6', '#5a4ad0']];
  const valentine = k => {
    const [p, s] = VAL[k];   // s = สีครั่ง = สีหัวใจบนที่คาดผม
    return `<svg viewBox="0 0 100 108">${shade(5, 40, 90, 62, 6)}
      <path d="M5 62 L50 30 L95 62Z" fill="${s}" opacity=".35" stroke="${K}" stroke-width="2.5" stroke-linejoin="round"/>
      ${nest(head(k, CROP, blush + `<path d="M58 46 Q100 14 142 46" fill="none" stroke="${K}" stroke-width="8" stroke-linecap="round"/><path d="M58 46 Q100 14 142 46" fill="none" stroke="${s}" stroke-width="4" stroke-linecap="round"/><path d="M78 26 Q70 12 74 0 M122 26 Q130 12 126 0" fill="none" stroke="${K}" stroke-width="2.5"/>` + [74, 126].map(x => `<path d="M${x} 8 C${x - 14} -2 ${x - 12} -16 ${x - 4} -15 C${x - 1} -15 ${x} -12 ${x} -10 C${x} -12 ${x + 1} -15 ${x + 4} -15 C${x + 12} -16 ${x + 14} -2 ${x} 8Z" fill="${s}" stroke="${K}" stroke-width="3"/>`).join('')), 14, -4, 72, 80)}
      <path d="M5 62 H95 V102 H5Z" fill="${p}" stroke="${K}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M5 62 L50 86 L95 62" fill="none" stroke="${K}" stroke-width="2" opacity=".55"/><path d="M5 102 L38 82 M95 102 L62 82" stroke="${K}" stroke-width="1.5" opacity=".35"/>
      <circle cx="50" cy="86" r="10" fill="${s}" stroke="${K}" stroke-width="2"/><path d="M50 91.5 C43.5 87 42.5 82.5 46 80.5 C48 79.5 50 81 50 82 C50 81 52 79.5 54 80.5 C57.5 82.5 56.5 87 50 91.5Z" fill="#fff" opacity=".9"/></svg>`;
  };

  /* 💦 สงกรานต์: แมวในขันเงิน/ทอง/นาก ลายไทย + หยดน้ำสีประจำใบ + ดอกไม้ทัดหู */
  const SK = [['#d8dde6', '#8a94a6', '#4ab0ff'], ['#f3d27a', '#b8861a', '#ff6a8a'], ['#e0b49a', '#9a5a3a', '#5ad0a0'], ['#d8dde6', '#8a94a6', '#ffb03a'],
    ['#f3d27a', '#b8861a', '#7a8aff'], ['#e0b49a', '#9a5a3a', '#4ab0ff'], ['#d8dde6', '#8a94a6', '#ff6a8a'], ['#f3d27a', '#b8861a', '#5ad0a0'],
    ['#e0b49a', '#9a5a3a', '#ffb03a'], ['#d8dde6', '#8a94a6', '#c87aff'], ['#f3d27a', '#b8861a', '#4ab0ff'], ['#e0b49a', '#9a5a3a', '#ff6a8a']];
  const songkran = k => {
    const [a, b, w] = SK[k], g = id('sk');
    const drops = [[14, 20], [86, 16], [90, 44]].map(([x, y], i) => `<path d="M${x} ${y - 6} Q${x + 5} ${y + 1} ${x} ${y + 4} Q${x - 5} ${y + 1} ${x} ${y - 6}Z" fill="${w}" stroke="${K}" stroke-width="1.2" opacity="${i % 2 ? .8 : 1}"/>`).join('');
    const kanok = Array.from({ length: 7 }, (_, i) => `<path d="M${16 + i * 11} 88 q4 -6 8 0 q-4 6 -8 0z" fill="none" stroke="${b}" stroke-width="1.4"/>`).join('');
    return `<svg viewBox="0 0 100 108"><defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${b}"/><stop offset=".35" stop-color="#fff"/><stop offset=".55" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
      ${shade(3, 3, 94, 98, 14)}<rect x="3" y="3" width="94" height="98" rx="14" fill="#e6f6ff" stroke="${K}" stroke-width="2.5"/>
      <path d="M3 30 Q25 24 50 30 T97 30" fill="none" stroke="${w}" stroke-width="2" opacity=".5"/>${drops}
      ${nest(head(k, CROP, `<g fill="#fff" stroke="rgba(60,60,80,.35)" stroke-width="1.5"><path d="M50 94 q12 -16 30 -6 q-6 16 -30 6z"/><path d="M120 88 q18 -10 30 6 q-20 10 -30 -6z"/><path d="M90 50 q10 -8 20 0 q-10 8 -20 0z"/><circle cx="58" cy="106" r="3"/><circle cx="144" cy="106" r="3"/><circle cx="112" cy="40" r="2.5"/></g>`, { acc: ['flower'] }), 12, -2, 76, 84)}
      <path d="M8 72 H92 Q90 101 50 101 Q10 101 8 72Z" fill="url(#${g})" stroke="${K}" stroke-width="2.5" stroke-linejoin="round"/>
      <ellipse cx="50" cy="72" rx="42" ry="6" fill="${a}" stroke="${K}" stroke-width="2.5"/>${kanok}</svg>`;
  };

  /* 👷 วันแรงงาน: บัตรพนักงานคล้องสาย · แมวใส่ชุดอาชีพ + หมวกประจำอาชีพ */
  const capPolice = `<path d="M60 40 Q100 4 140 40 Z" fill="#2a3a5a" stroke="${K}" stroke-width="3.5"/><path d="M56 42 H144 L138 50 H62Z" fill="#1c1f1c"/><circle cx="100" cy="28" r="6" fill="#f6c443" stroke="${K}" stroke-width="2"/>`;
  const capNurse = `<path d="M66 34 L72 14 H128 L134 34 Q100 26 66 34Z" fill="#fff" stroke="${K}" stroke-width="3.5" stroke-linejoin="round"/><path d="M100 17 v12 M94 23 h12" stroke="#d23a33" stroke-width="4"/>`;
  const capPost = `<path d="M60 40 Q62 12 100 10 Q138 12 140 40Z" fill="#d23a33" stroke="${K}" stroke-width="3.5"/><path d="M56 40 H144 Q146 48 136 48 H64 Q54 48 56 40Z" fill="#1c1f1c"/><path d="M90 24 h20 v10 h-20z" fill="#fff" stroke="${K}" stroke-width="2"/>`;
  const helmet = `<path d="M54 44 Q56 4 100 2 Q144 4 146 44Z" fill="#f5c400" stroke="${K}" stroke-width="3.5"/><path d="M48 44 H152" stroke="${K}" stroke-width="7" stroke-linecap="round"/><path d="M100 4 V40" stroke="#c99a00" stroke-width="5"/>`;
  const JOBS = [['chef', '', 'เชฟ', '#e0623a'], ['doctor', '', 'หมอ', '#2f7fe0'], ['doctor', capNurse, 'พยาบาล', '#e0628a'], ['rider', '', 'วิน', '#ff7a1a'], ['farmer', '', 'ชาวนา', '#3a8a2a'], ['tank', helmet, 'ช่าง', '#d9a21a'],
    ['office', '', 'ออฟฟิศ', '#5a5aa8'], ['apron', '', 'แม่ค้า', '#d9468f'], ['jersey', '', 'นักกีฬา', '#d23a33'], ['office', capPolice, 'ตำรวจ', '#2a3a5a'], ['student', '', 'ครู', '#2e8a6a'], ['tank', capPost, 'ไปรษณีย์', '#c8322c']];
  const labour = k => {
    const [outfit, hat, name, c] = JOBS[k];
    return `<svg viewBox="0 0 100 108"><path d="M30 0 L44 14 M70 0 L56 14" stroke="${c}" stroke-width="5"/>${shade(6, 10, 88, 94, 9)}
      <rect x="6" y="10" width="88" height="94" rx="9" fill="#fff" stroke="${K}" stroke-width="2.5"/><rect x="6" y="10" width="88" height="16" rx="9" fill="${c}"/><rect x="6" y="18" width="88" height="8" fill="${c}"/>
      <rect x="40" y="6" width="20" height="9" rx="2" fill="#c8ccd4" stroke="${K}" stroke-width="2"/><rect x="45" y="13" width="10" height="5" rx="2" fill="#fff" stroke="${K}" stroke-width="1.5"/>
      <rect x="18" y="30" width="64" height="56" rx="4" fill="${c}" opacity=".16"/>
      ${nest(head(k, '30 -18 140 178', hat, { outfit, breed: BR[(k * 5 + 3) % 12] }), 10, 24, 80, 66)}
      <rect x="6" y="86" width="88" height="18" fill="#fff"/><text x="50" y="99" font-size="11" font-weight="900" text-anchor="middle" fill="${c}">${name}</text></svg>`;
  };

  /* 🌈 ไพรด์: ผ้าพันคอลายธงไพรด์ 12 ธง */
  const FLAGS = [['#e53935', '#fb8c00', '#fdd835', '#43a047', '#1e88e5', '#8e24aa'], ['#5bcefa', '#f5a9b8', '#ffffff', '#f5a9b8', '#5bcefa'], ['#d60270', '#9b4f96', '#0038a8'], ['#ff218c', '#ffd800', '#21b1ff'],
    ['#d52d00', '#ff9a56', '#ffffff', '#d362a4', '#a30262'], ['#fcf434', '#ffffff', '#9c59d1', '#2c2c2c'], ['#000000', '#a3a3a3', '#ffffff', '#800080'], ['#3da542', '#a7d379', '#ffffff', '#a9a9a9', '#000000'],
    ['#ff76a4', '#ffffff', '#c011d7', '#000000', '#2f3cbe'], ['#000000', '#bcc4c7', '#ffffff', '#b7f684', '#ffffff', '#bcc4c7', '#000000'], ['#ffd800', '#7902aa', '#ffd800'], ['#078d70', '#98e8c1', '#ffffff', '#7bade2', '#3d1a78']];
  // แต่งตัวหลากหลาย: ไม่ผูกเพศกับของ (เน็กไทคู่ขนตางอน · เสื้อกีฬาคู่โบว์ · คิ้วเข้มคู่ดอกไม้ทัดหู ฯลฯ)
  const PRIDE_LOOK = [['office', ['lash', 'earring']], ['jersey', ['bow']], ['hawaii', ['flower', 'brow']], ['sweater', ['bow', 'glasses']], ['office', ['flower', 'liner']], ['hoodie', ['earring', 'lash']],
    ['student', ['brow', 'bow']], ['tank', ['beanie', 'blush', 'earring']], ['office', ['bow', 'brow']], ['jersey', ['lash', 'flower']], ['sweater', ['cap', 'earring']], ['hawaii', ['liner', 'brow']]];
  const pride = k => {
    const f = FLAGS[k], n = f.length, rb = id('pr'), [outfit, acc] = PRIDE_LOOK[k];
    const badge = `<g transform="translate(70 76)"><path d="M0 9 C-11 2 -11 -8 -4 -9 C-1 -9 0 -6 0 -5 C0 -6 1 -9 4 -9 C11 -8 11 2 0 9Z" fill="#fff" stroke="${K}" stroke-width="2"/><clipPath id="${rb}c"><path d="M0 7 C-9 1 -9 -6 -4 -7 C-1 -7 0 -5 0 -4 C0 -5 1 -7 4 -7 C9 -6 9 1 0 7Z"/></clipPath><g clip-path="url(#${rb}c)">${f.map((c, i) => `<rect x="-10" y="${-8 + i * 16 / n}" width="20" height="${16 / n + .4}" fill="${c}"/>`).join('')}</g></g>`;
    return `<svg viewBox="0 0 100 108"><defs><linearGradient id="${rb}" x1="0" y1="0" x2="0" y2="1">${f.map((c, i) => `<stop offset="${i / n}" stop-color="${c}"/><stop offset="${(i + 1) / n}" stop-color="${c}"/>`).join('')}</linearGradient></defs>
      ${shade(3, 3, 94, 98, 14)}<rect x="3" y="3" width="94" height="98" rx="14" fill="url(#${rb})" stroke="${K}" stroke-width="2.5"/><rect x="9" y="9" width="82" height="86" rx="9" fill="#fffaf2" stroke="${K}" stroke-width="1.5"/>
      ${nest(head(k, '16 -20 168 194', blush, { outfit, acc, breed: BR[(k * 5 + 1) % 12] }), 9, 10, 82, 86)}${badge}</svg>`;
  };
  /* 🌕 ไหว้พระจันทร์: ขนมไหว้พระจันทร์ลายพิมพ์หน้าแมว (สีน้ำตาลอบ) + ชิ้นที่ตัดเห็นไส้ */
  const FILL = [['#f2c94c', 'โหลวเหนียว'], ['#7a2a2a', 'ถั่วแดง'], ['#7cb35a', 'ชาเขียว'], ['#9a6ac8', 'เผือก'], ['#e8a33a', 'ไข่เค็ม'], ['#e8dcc0', 'ทุเรียน'],
    ['#c8522a', 'ส้ม'], ['#5a3a2a', 'งาดำ'], ['#f08aa0', 'ชมพู'], ['#d8b45a', 'ธัญพืช'], ['#3a8a8a', 'ใบเตย'], ['#b8862a', 'กาแฟ']];
  const CRUST = [['#e8a04a', '#8a4a10'], ['#f6c8d6', '#b04a6a'], ['#c8e6a8', '#4a7a2a'], ['#d8c8f0', '#6a4aa0'], ['#c98a3c', '#6a3a0a'], ['#fff6e6', '#a08a6a'],
    ['#f6d68a', '#9a6a10'], ['#a8d8e8', '#2a6a8a'], ['#b8743a', '#4a2408'], ['#ffe0b8', '#b06a2a'], ['#e8b8e8', '#8a3a8a'], ['#d8a85a', '#7a4a10']];
  const mooncake = k => {
    const [fc] = FILL[k], [cr, ink] = CRUST[k], fl = id('mf'), g = id('mg');
    const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255);
    const [r, gg, b] = hex(ink);
    let edge = ''; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; edge += `<circle cx="${50 + Math.cos(a) * 38}" cy="${52 + Math.sin(a) * 38}" r="9" fill="${cr}" stroke="${K}" stroke-width="2"/>`; }
    return `<svg viewBox="0 0 100 108"><defs><filter id="${fl}"><feColorMatrix type="matrix" values="${(.35 * (1 - r)).toFixed(2)} ${(.35 * (1 - r)).toFixed(2)} ${(.35 * (1 - r)).toFixed(2)} 0 ${r.toFixed(2)}  ${(.35 * (1 - gg)).toFixed(2)} ${(.35 * (1 - gg)).toFixed(2)} ${(.35 * (1 - gg)).toFixed(2)} 0 ${gg.toFixed(2)}  ${(.35 * (1 - b)).toFixed(2)} ${(.35 * (1 - b)).toFixed(2)} ${(.35 * (1 - b)).toFixed(2)} 0 ${b.toFixed(2)}  0 0 0 1 0"/></filter>
      <radialGradient id="${g}" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".25" stop-color="${cr}"/><stop offset="1" stop-color="${cr}"/></radialGradient></defs>
      <circle cx="52" cy="56" r="47" fill="rgba(0,0,0,.35)"/>${edge}<circle cx="50" cy="52" r="38" fill="url(#${g})" stroke="${K}" stroke-width="2.5"/><circle cx="50" cy="52" r="33" fill="none" stroke="${ink}" stroke-width="1.6" opacity=".6"/>
      <g filter="url(#${fl})" opacity=".9">${nest(head(k, CROP, ''), 18, 16, 64, 70)}</g>
      <path d="M70 84 L96 70 Q100 90 82 100Z" fill="${fc}" stroke="${K}" stroke-width="2"/><path d="M70 84 L96 70" stroke="${cr}" stroke-width="4"/><circle cx="84" cy="88" r="4" fill="#f29a3c" opacity="${k === 4 ? 1 : 0}"/></svg>`;
  };

  /* 🎃 ฮาโลวีน: แมวในชุดแฟนซีโผล่จากฟักทองแกะสลัก */
  const witch = `<path d="M50 40 H150 Q140 30 120 28 L104 -14 L82 26 Q60 30 50 40Z" fill="#3a2a5a" stroke="${K}" stroke-width="3.5" stroke-linejoin="round"/><path d="M80 30 H122 V36 H80Z" fill="#9a5ad0"/>`;
  const horns = `<path d="M62 30 Q54 6 70 0 Q70 16 78 28Z M138 30 Q146 6 130 0 Q130 16 122 28Z" fill="#d23a33" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>`;
  const vamp = `<path d="M40 172 L50 112 L80 130 L100 118 L120 130 L150 112 L160 172Z" fill="#1c1f2a" stroke="${K}" stroke-width="3.5" stroke-linejoin="round"/><path d="M50 112 L80 130 L100 118 L120 130 L150 112 L140 104 L100 112 L60 104Z" fill="#c8242c" stroke="${K}" stroke-width="2.5"/>`;
  const mummy = `<g stroke="#bdb3a0" stroke-width="2" fill="#f3ecdc"><path d="M52 58 Q100 40 148 58 L148 68 Q100 50 52 68Z"/><path d="M54 92 Q100 108 146 88 L146 98 Q100 118 54 102Z"/></g>`;
  const pirate = `<path d="M56 42 Q60 10 100 8 Q140 10 144 42Z" fill="#1c1f2a" stroke="${K}" stroke-width="3.5"/><circle cx="100" cy="26" r="7" fill="#fff"/><path d="M60 64 L140 92" stroke="${K}" stroke-width="3"/><ellipse cx="118" cy="78" rx="11" ry="9" fill="#1c1f2a"/>`;
  const halo = `<ellipse cx="100" cy="0" rx="30" ry="8" fill="none" stroke="#ffd23f" stroke-width="5"/>`;
  const HW = [witch, horns, vamp, mummy, pirate, halo];
  const PUMP = ['#f2791f', '#8fbf4a', '#f2791f', '#efe6d0', '#9a5ad0', '#f2791f', '#8fbf4a', '#efe6d0', '#f2791f', '#9a5ad0', '#8fbf4a', '#f2791f'];
  const halloween = k => {
    const pc = PUMP[k];
    return `<svg viewBox="0 0 100 108">${shade(3, 3, 94, 98, 14)}<rect x="3" y="3" width="94" height="98" rx="14" fill="#2a1a40" stroke="${K}" stroke-width="2.5"/>
      ${nest(head(k, '30 -20 140 176', HW[k % 6] + blush, { breed: BR[(k * 7 + 2) % 12] }), 16, 4, 68, 82)}
      <path d="M10 80 Q10 66 30 66 Q40 62 50 66 Q60 62 70 66 Q90 66 90 80 Q90 102 70 102 Q60 104 50 102 Q40 104 30 102 Q10 102 10 80Z" fill="${pc}" stroke="${K}" stroke-width="2.5"/>
      <path d="M30 68 Q26 84 30 100 M50 66 V102 M70 68 Q74 84 70 100" fill="none" stroke="${K}" stroke-width="1.2" opacity=".35"/>
      <path d="M28 80 l6 -6 6 6z M60 80 l6 -6 6 6z" fill="#ffd23f" stroke="${K}" stroke-width="1.5"/><path d="M34 90 l5 4 5 -4 5 4 5 -4 5 4 5 -4" fill="none" stroke="#ffd23f" stroke-width="3" stroke-linejoin="round"/></svg>`;
  };

  /* 🪷 ลอยกระทง: แมวนั่งในกระทงใบตอง ดอกไม้ + เทียน สีประจำใบ */
  const KT = [['#ffd23f', '#ff6a3a'], ['#b87aff', '#ffd23f'], ['#ff8ab8', '#ffffff'], ['#ffffff', '#ff6a8a'], ['#ff6a3a', '#7ad0ff'], ['#ffd23f', '#b87aff'],
    ['#7ad0ff', '#ffd23f'], ['#ff8ab8', '#ff6a3a'], ['#b87aff', '#ffffff'], ['#ff6a3a', '#ffd23f'], ['#ffffff', '#b87aff'], ['#7ad0ff', '#ff8ab8']];
  const krathong = k => {
    const [fl, cd] = KT[k];
    const petals = Array.from({ length: 9 }, (_, i) => { const x = 10 + i * 10; return `<path d="M${x} 80 L${x + 5} 64 L${x + 10} 80Z" fill="${i % 2 ? '#4a9a3a' : '#2f7a2a'}" stroke="${K}" stroke-width="1.6" stroke-linejoin="round"/>`; }).join('');
    const flowers = [[22, 76], [50, 80], [78, 76]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="${fl}" stroke="${K}" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="2" fill="#f6c443"/>`).join('');
    return `<svg viewBox="0 0 100 108">${shade(3, 3, 94, 98, 14)}<rect x="3" y="3" width="94" height="98" rx="14" fill="#0f1e3a" stroke="${K}" stroke-width="2.5"/>
      <path d="M3 92 Q25 88 50 92 T97 92 V101 H3Z" fill="#1a3a5a"/><path d="M20 96 h14 M60 98 h18" stroke="#ffd23f" stroke-width="1.5" opacity=".6"/>
      <path d="M86 18 V36" stroke="${cd}" stroke-width="5"/><path d="M86 10 Q90 16 86 19 Q82 16 86 10Z" fill="#ffd23f"/><circle cx="86" cy="15" r="9" fill="#ffd23f" opacity=".25"/>
      <ellipse cx="50" cy="94" rx="38" ry="6" fill="#ffd23f" opacity=".18"/><circle cx="86" cy="15" r="16" fill="#ffd23f" opacity=".12"/>${nest(head(k, CROP, blush), 12, 2, 76, 84)}
      <path d="M8 80 H92 Q88 96 50 96 Q12 96 8 80Z" fill="#3a8a2a" stroke="${K}" stroke-width="2.5"/>${petals}${flowers}</svg>`;
  };


  /* 🧧 ตรุษจีน: ไพ่นกกระจอกหน้าแดงทอง · แมวชุดคอจีน + หมวกจีน/ปิ่น + ของมงคลประจำใบ + 福 */
  const cap = c => `<path d="M60 36 Q62 8 100 6 Q138 8 140 36 Q100 28 60 36Z" fill="#1c1f2a" stroke="${K}" stroke-width="3.5"/><path d="M60 36 Q100 28 140 36" stroke="${c}" stroke-width="5" fill="none"/><circle cx="100" cy="4" r="7" fill="${c}" stroke="${K}" stroke-width="2.5"/>`;
  const pin = c => `<path d="M118 22 L150 6" stroke="#f6c443" stroke-width="5" stroke-linecap="round"/><circle cx="148" cy="8" r="7" fill="${c}" stroke="${K}" stroke-width="2.5"/><path d="M142 14 l-4 10 M148 15 l-1 11" stroke="${c}" stroke-width="2.5"/>`;
  const qipao = c => `<path d="M28 172 Q34 134 70 124 L100 132 L130 124 Q166 134 172 172Z" fill="${c}" stroke="${K}" stroke-width="3.5" stroke-linejoin="round"/><path d="M80 126 L100 140 L120 126" fill="none" stroke="#f6c443" stroke-width="4"/><circle cx="114" cy="148" r="4" fill="#f6c443" stroke="${K}" stroke-width="1.5"/>`;
  const LUCK = [
    `<circle cx="0" cy="2" r="9" fill="#ff9a1a" stroke="${K}" stroke-width="2"/><path d="M0 -7 q4 -5 8 -3 q-4 4 -8 3z" fill="#3a9a3a" stroke="${K}" stroke-width="1.2"/>`,
    `<rect x="-7" y="-10" width="14" height="20" rx="2" fill="#d23a33" stroke="${K}" stroke-width="2"/><circle cx="0" cy="-1" r="4" fill="#f6c443"/>`,
    `<ellipse cx="0" cy="1" rx="9" ry="8" fill="#e5302a" stroke="${K}" stroke-width="2"/><path d="M-9 1 h18 M0 -7 v-4 M0 9 v6" stroke="#f6c443" stroke-width="2"/>`,
    `<path d="M-10 4 Q-8 -6 0 -4 Q8 -6 10 4 Q0 8 -10 4Z" fill="#f6c443" stroke="${K}" stroke-width="2"/><ellipse cx="0" cy="-3" rx="5" ry="3" fill="#ffe08a" stroke="${K}" stroke-width="1.5"/>`,
    `<rect x="-4" y="-10" width="8" height="18" rx="2" fill="#d23a33" stroke="${K}" stroke-width="2"/><path d="M0 -10 q3 -4 6 -2" stroke="${K}" stroke-width="1.5" fill="none"/><rect x="-4" y="-4" width="8" height="3" fill="#f6c443"/>`,
    `<path d="M0 8 L-11 -6 Q0 -12 11 -6Z" fill="#f6c443" stroke="${K}" stroke-width="2" stroke-linejoin="round"/><path d="M0 8 L-5 -9 M0 8 L0 -10 M0 8 L5 -9" stroke="#c8322c" stroke-width="1.2"/>`];
  const CNY_C = ['#c8242c', '#1f6a4a', '#c8242c', '#d9468f', '#c8242c', '#2f5fb0', '#c8242c', '#7a3fb0', '#c8242c', '#1f6a4a', '#c8242c', '#d9a21a'];
  const cny = k => {
    const g = id('cn'), c = CNY_C[k], hat = k % 2 ? pin(k % 4 === 1 ? '#d23a33' : '#f6c443') : cap(k % 4 === 0 ? '#d23a33' : '#f6c443');
    return `<svg viewBox="0 0 100 108"><defs><radialGradient id="${g}" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#e8443a"/><stop offset="1" stop-color="#9a1018"/></radialGradient></defs>
      <rect x="3" y="9" width="94" height="96" rx="12" fill="#cdb385" stroke="${K}" stroke-width="3"/><rect x="3" y="3" width="94" height="96" rx="12" fill="#fffaf0" stroke="${K}" stroke-width="3"/>
      <rect x="9" y="9" width="82" height="84" rx="8" fill="url(#${g})" stroke="#f6c443" stroke-width="2.5"/>
      ${nest(head(k, '16 -22 168 196', qipao(c) + hat + blush, { breed: BR[(k * 7 + 5) % 12] }), 12, 12, 76, 80)}
      <text x="17" y="24" font-size="13" font-weight="900" text-anchor="middle" fill="#f6c443" font-family="serif">福</text>
      <g transform="translate(80 80)"><circle r="12" fill="#fff6dc" stroke="#f6c443" stroke-width="2"/>${LUCK[k % 6]}</g></svg>`;
  };

  /* 🐾 วันแมวสากล (8 ส.ค.): ปาร์ตี้วันเกิดแมวทั้งโลก · หมวกปาร์ตี้คนละลาย + ของขวัญประจำใบ */
  const PARTY = [['#e5484d', '#ffd23f'], ['#2f7fe0', '#ffffff'], ['#2e9a4e', '#ffd23f'], ['#8a3fc2', '#ff9ad0'], ['#ff7a1a', '#ffffff'], ['#1aa3a3', '#ffd23f'],
    ['#d9468f', '#ffffff'], ['#5a4ad0', '#ffd23f'], ['#d9a21a', '#e5484d'], ['#c8322c', '#ffffff'], ['#3a8a2a', '#ff9ad0'], ['#2a3a5a', '#ffd23f']];
  const GIFT = [
    `<path d="M-10 4 Q-2 -8 8 0 Q12 4 8 8 Q-2 12 -10 4Z" fill="#7ab8e0" stroke="${K}" stroke-width="2"/><path d="M8 0 L14 -4 L14 8Z" fill="#7ab8e0" stroke="${K}" stroke-width="2"/><circle cx="-4" cy="2" r="1.5" fill="${K}"/>`,
    `<circle r="9" fill="#ff6a8a" stroke="${K}" stroke-width="2"/><path d="M-8 -3 Q0 3 8 -4 M-7 4 Q0 -2 7 5" stroke="#fff" stroke-width="1.5" fill="none"/><path d="M6 6 q6 4 10 0" stroke="#ff6a8a" stroke-width="2" fill="none"/>`,
    `<rect x="-9" y="-6" width="18" height="15" fill="#5ad0a0" stroke="${K}" stroke-width="2"/><path d="M0 -6 V9 M-9 1 H9" stroke="#e5484d" stroke-width="3"/><path d="M0 -6 q-7 -6 -7 -1 q0 2 7 1 q7 -6 7 -1 q0 2 -7 1" fill="#e5484d" stroke="${K}" stroke-width="1.2"/>`,
    `<ellipse cy="-2" rx="8" ry="10" fill="#ffd23f" stroke="${K}" stroke-width="2"/><path d="M0 8 q-2 4 1 8" stroke="${K}" stroke-width="1.5" fill="none"/>`];
  const catday = k => {
    const [a, b] = PARTY[k], h = id('ph');
    const hat = `<defs><pattern id="${h}" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="12" height="12" fill="${a}"/><rect width="5" height="12" fill="${b}"/></pattern></defs>
      <path d="M78 30 L104 -30 L124 30Z" fill="url(#${h})" stroke="${K}" stroke-width="3.5" stroke-linejoin="round" transform="rotate(12 100 30)"/><circle cx="116" cy="-28" r="8" fill="${b}" stroke="${K}" stroke-width="2.5"/>`;
    const conf = [[16, 18, '#ff6a8a'], [84, 14, '#5ac8ff'], [12, 52, '#ffd23f'], [88, 46, '#7cf05a'], [22, 34, '#b87aff'], [80, 30, '#ff9a1a']].map(([x, y, c], i) => `<rect x="${x}" y="${y}" width="5" height="3" fill="${c}" transform="rotate(${i * 37} ${x} ${y})"/>`).join('');
    return `<svg viewBox="0 0 100 108">${shade(3, 3, 94, 98, 14)}<rect x="3" y="3" width="94" height="98" rx="14" fill="#fff6e6" stroke="${K}" stroke-width="2.5"/>${conf}
      ${nest(head(k, '30 -36 140 186', hat + blush), 14, 2, 72, 92)}
      <rect x="3" y="80" width="94" height="21" rx="0" fill="${a}"/><rect x="3" y="80" width="94" height="21" fill="none" stroke="${K}" stroke-width="2.5"/><path d="M3 101 h94" stroke="${K}" stroke-width="2.5"/>
      <text x="38" y="95.5" font-size="12" font-weight="900" text-anchor="middle" fill="#fff" stroke="${K}" stroke-width="2.4" paint-order="stroke">8.8</text>
      <g transform="translate(76 86)">${GIFT[k % 4]}</g></svg>`;
  };


  /* 🎄 คริสต์มาส v2: แมวโผล่จากถุงเท้าคริสต์มาส (สี + ลายถุง + สายพันธุ์) */
  const SOCK = [['#d8262c', 'stripe', '#fff'], ['#1f7a4a', 'dot', '#fff'], ['#d8262c', 'flake', '#fff'], ['#1f7a4a', 'stripe', '#d8262c'], ['#2f5fb0', 'flake', '#fff'], ['#d9a21a', 'dot', '#d8262c'],
    ['#8a1a2a', 'stripe', '#f6c443'], ['#d8262c', 'dot', '#1f7a4a'], ['#1f7a4a', 'flake', '#f6c443'], ['#5a3fb0', 'stripe', '#fff'], ['#e0628a', 'dot', '#fff'], ['#2a5a3a', 'stripe', '#d8262c']];
  const xmas2 = k => {
    const [c, pat, p] = SOCK[k], cl = id('sk');
    const body = 'M22 56 H76 V80 Q76 88 84 90 L90 92 Q99 96 95 103 Q91 108 80 106 L40 106 Q22 104 22 88Z';
    const deco = pat === 'stripe' ? [64, 76, 88, 100].map(y => `<rect x="0" y="${y}" width="100" height="5" fill="${p}"/>`).join('')
      : pat === 'dot' ? [[32, 68], [52, 72], [70, 66], [40, 86], [62, 90], [84, 98], [30, 100]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.2" fill="${p}"/>`).join('')
      : [[36, 72], [62, 80], [44, 96], [80, 100]].map(([x, y]) => `<g stroke="${p}" stroke-width="1.8" stroke-linecap="round"><path d="M${x - 5} ${y} h10 M${x} ${y - 5} v10 M${x - 3.5} ${y - 3.5} l7 7 M${x + 3.5} ${y - 3.5} l-7 7"/></g>`).join('');
    const cuff = Array.from({ length: 7 }, (_, i) => `<circle cx="${21 + i * 9.6}" cy="${i % 2 ? 50 : 52}" r="7.5" fill="#fffaf2"/>`).join('');
    return `<svg viewBox="0 0 100 108"><defs><clipPath id="${cl}"><path d="${body}"/></clipPath></defs>
      <path d="M26 44 Q20 30 30 26" fill="none" stroke="#c9a24a" stroke-width="2.5"/>
      <path d="${body}" transform="translate(2 3)" fill="rgba(0,0,0,.35)"/>
      ${nest(head(k, CROP, blush), 16, -4, 68, 74)}
      <path d="${body}" fill="${c}" stroke="${K}" stroke-width="2.8" stroke-linejoin="round"/><g clip-path="url(#${cl})">${deco}</g><path d="${body}" fill="none" stroke="${K}" stroke-width="2.8" stroke-linejoin="round"/>
      <rect x="14" y="42" width="70" height="18" rx="9" fill="#fffaf2" stroke="${K}" stroke-width="2.5"/>${cuff}<rect x="14" y="42" width="70" height="18" rx="9" fill="none" stroke="${K}" stroke-width="2.5"/></svg>`;
  };

  /* 💦 สงกรานต์ v2: แมวใส่เสื้อลายดอกสีสด · น้ำสาดเป็นวงหลังหัว */
  const FLORAL = [['#ff5a8a', '#ffe14a'], ['#2fb0e0', '#ff7ab0'], ['#ffb02a', '#ffffff'], ['#7a4fd1', '#ffe14a'], ['#2ec08a', '#ff5a5a'], ['#ff7a3a', '#5ad0ff'],
    ['#e83a5a', '#ffffff'], ['#3a7ae0', '#ffe14a'], ['#a8d83a', '#ff5a8a'], ['#d84ab0', '#5ad0ff'], ['#1aa3a3', '#ffe14a'], ['#ffd23f', '#e8443a']];
  const flower = (x, y, c, r) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="${-r}" rx="${r * .62}" ry="${r}" fill="${c}" transform="rotate(${a})"/>`).join('')}<circle r="${r * .5}" fill="#fff6c8"/></g>`;
  const songkran2 = k => {
    const [a, f] = FLORAL[k], g = id('sw');
    const shirt = `<path d="M24 172 Q30 132 68 122 L100 140 L132 122 Q170 132 176 172Z" fill="${a}" stroke="${K}" stroke-width="3.5" stroke-linejoin="round"/>
      ${flower(52, 150, f, 9)}${flower(150, 152, f, 9)}${flower(80, 166, f, 7)}${flower(126, 166, f, 7)}${flower(40, 168, f, 6)}
      <path d="M68 122 L86 150 L100 140 L114 150 L132 122" fill="#fff" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>`;
    const splash = Array.from({ length: 14 }, (_, i) => { const an = i / 14 * Math.PI * 2, r1 = 30, r2 = i % 2 ? 44 : 39; return `${(50 + Math.cos(an) * (i % 2 ? r2 : r1)).toFixed(1)},${(44 + Math.sin(an) * (i % 2 ? r2 : r1)).toFixed(1)}`; }).join(' ');
    return `<svg viewBox="0 0 100 108"><defs><radialGradient id="${g}" cx=".5" cy=".35" r=".8"><stop offset="0" stop-color="#bff0ff"/><stop offset="1" stop-color="#2aa0d8"/></radialGradient></defs>
      ${shade(3, 3, 94, 98, 14)}<rect x="3" y="3" width="94" height="98" rx="14" fill="url(#${g})" stroke="${K}" stroke-width="2.5"/>
      <polygon points="${splash}" fill="#fff" opacity=".7" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>
      ${[[14, 16], [86, 14], [12, 60], [90, 62]].map(([x, y]) => `<path d="M${x} ${y - 6} Q${x + 5} ${y + 1} ${x} ${y + 4} Q${x - 5} ${y + 1} ${x} ${y - 6}Z" fill="#fff" stroke="#1a7ab0" stroke-width="1.2"/>`).join('')}
      ${nest(head(k, '16 -20 168 194', blush + shirt, { acc: ['flower'] }), 8, 6, 84, 96)}</svg>`;
  };

  /* 🪷 ลอยกระทง v2: แมวชุดไทยห่มสไบ · พระจันทร์เต็มดวง · กระทงลอยแสงเทียน */
  const SABAI = [['#d23a55', '#f6c443'], ['#7a3fb0', '#f6c443'], ['#1f7a6a', '#f6c443'], ['#e07a2a', '#fff3c4'], ['#2f5fb0', '#f6c443'], ['#b8862a', '#fff3c4'],
    ['#d9468f', '#f6c443'], ['#3a8a2a', '#fff3c4'], ['#a8242c', '#f6c443'], ['#5a4ad0', '#fff3c4'], ['#1aa3a3', '#f6c443'], ['#8a5a2a', '#fff3c4']];
  const krathong2 = k => {
    const [c, gold] = SABAI[k], g = id('kt');
    const dress = `<path d="M24 172 Q30 132 68 122 L100 132 L132 122 Q170 132 176 172Z" fill="#f6e6c8" stroke="${K}" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M64 122 Q76 120 84 126 L168 172 H120 L56 132Z" fill="${c}" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M84 126 L168 172" stroke="${gold}" stroke-width="4"/><path d="M60 128 L120 172" stroke="${gold}" stroke-width="2" stroke-dasharray="2 5"/>
      <path d="M74 124 Q100 140 126 124" fill="none" stroke="#f6c443" stroke-width="4"/><circle cx="100" cy="136" r="5" fill="#f6c443" stroke="${K}" stroke-width="1.5"/>`;
    return `<svg viewBox="0 0 100 108"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a2a5a"/><stop offset="1" stop-color="#0a1430"/></linearGradient></defs>
      ${shade(3, 3, 94, 98, 14)}<rect x="3" y="3" width="94" height="98" rx="14" fill="url(#${g})" stroke="${K}" stroke-width="2.5"/>
      <circle cx="76" cy="24" r="14" fill="#fff3c4"/><circle cx="76" cy="24" r="20" fill="#fff3c4" opacity=".15"/>
      ${nest(head(k, '16 -20 168 194', blush + dress, { acc: ['flower'] }), 6, 4, 84, 96)}
      <path d="M3 90 H97 V87 Q97 101 83 101 H17 Q3 101 3 87Z" fill="#14305a"/>
      <g transform="translate(22 90) scale(1.35)"><ellipse cx="0" cy="3" rx="13" ry="3" fill="#ffd23f" opacity=".25"/><path d="M-11 0 H11 Q9 5 0 5 Q-9 5 -11 0Z" fill="#3a8a2a" stroke="${K}" stroke-width="1.5"/>
      ${[-8, -3, 2, 7].map(x => `<path d="M${x} 0 l2.5 -6 2.5 6z" fill="#4a9a3a" stroke="${K}" stroke-width="1"/>`).join('')}<circle cx="0" cy="-2" r="2.4" fill="${c}"/><path d="M4 -4 v-7" stroke="#fff" stroke-width="2"/><path d="M4 -14 q2 2 0 3 q-2 -1 0 -3z" fill="#ffd23f"/><circle cx="4" cy="-12" r="5" fill="#ffd23f" opacity=".3"/></g></svg>`;
  };


  /* 🎄 คริสต์มาส v3: เสื้อไหมพรมคริสต์มาส 12 สี + หมวก/ที่คาดหัว 6 แบบ · คืนหิมะตก */
  const KNIT = [['#c8242c', '#fff'], ['#1f6a3a', '#fff'], ['#2a4a8a', '#fff'], ['#c8242c', '#2e8a4a'], ['#e0628a', '#fff'], ['#6a3a1a', '#f6c443'],
    ['#1f6a3a', '#d8262c'], ['#5a3fa0', '#fff'], ['#d9a21a', '#c8242c'], ['#2a7a8a', '#fff'], ['#8a1a2a', '#f6c443'], ['#3a3a4a', '#d8262c']];
  const XHAT = [
    `<path d="M62 40 Q70 0 106 -2 Q138 0 150 24 Q156 40 146 52 Q140 30 126 22 Q132 34 138 40Z" fill="#d8262c" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><path d="M56 42 Q100 26 144 42 L142 54 Q100 40 58 54Z" fill="#fff" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><circle cx="148" cy="54" r="10" fill="#fff" stroke="${K}" stroke-width="4"/>`,
    `<g fill="none" stroke="#7a4a1a" stroke-width="7" stroke-linecap="round"><path d="M72 36 Q60 16 66 0 M66 14 L52 6 M64 4 L70 -8"/><path d="M128 36 Q140 16 134 0 M134 14 L148 6 M136 4 L130 -8"/></g><circle cx="100" cy="91" r="7" fill="#e5302a" stroke="${K}" stroke-width="2.5"/><circle cx="98" cy="89" r="2" fill="#fff" opacity=".8"/>`,
    `<path d="M60 40 L86 -6 Q90 -14 96 -4 L140 40Z" fill="#2e9a4e" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><path d="M56 40 h88 l-4 10 h-80z" fill="#d8262c" stroke="${K}" stroke-width="3.5"/><circle cx="90" cy="-8" r="6" fill="#f6c443" stroke="${K}" stroke-width="2.5"/>`,
    `<path d="M58 42 Q60 8 100 6 Q140 8 142 42Z" fill="#fff" stroke="${K}" stroke-width="4"/><path d="M62 30 H138" stroke="#d8262c" stroke-width="6"/><path d="M58 42 H142" stroke="${K}" stroke-width="8" stroke-linecap="round"/><path d="M58 42 H142" stroke="#d8262c" stroke-width="4" stroke-linecap="round"/><circle cx="100" cy="2" r="11" fill="#fff" stroke="${K}" stroke-width="3.5"/>`,
    `<path d="M58 70 Q60 20 100 18 Q140 20 142 70" fill="none" stroke="${K}" stroke-width="8"/><path d="M58 70 Q60 20 100 18 Q140 20 142 70" fill="none" stroke="#d8262c" stroke-width="4"/><circle cx="56" cy="76" r="14" fill="#fff" stroke="${K}" stroke-width="3.5"/><circle cx="144" cy="76" r="14" fill="#fff" stroke="${K}" stroke-width="3.5"/>`,
    `<g stroke="${K}" stroke-width="2.5" stroke-linejoin="round"><path d="M72 36 q-10 -14 4 -20 q2 10 10 14z M128 36 q10 -14 -4 -20 q-2 10 -10 14z M96 28 q-6 -16 4 -20 q4 10 4 20z" fill="#2e8a3a"/></g><circle cx="90" cy="34" r="5" fill="#d8262c" stroke="${K}" stroke-width="2"/><circle cx="102" cy="32" r="5" fill="#d8262c" stroke="${K}" stroke-width="2"/><circle cx="111" cy="36" r="5" fill="#d8262c" stroke="${K}" stroke-width="2"/>`];
  const xmas3 = k => {
    const [a, b] = KNIT[k], g = id('xs');
    const zig = Array.from({ length: 13 }, (_, i) => `${20 + i * 13},${i % 2 ? 150 : 140}`).join(' ');
    const flakes = [60, 100, 140].map(x => `<g stroke="${b}" stroke-width="2.4" stroke-linecap="round"><path d="M${x - 6} 160 h12 M${x} 154 v12 M${x - 4} 156 l8 8 M${x + 4} 156 l-8 8"/></g>`).join('');
    const sweater = `<path d="M24 172 Q30 130 68 120 Q100 132 132 120 Q170 130 176 172Z" fill="${a}" stroke="${K}" stroke-width="3.5" stroke-linejoin="round"/>
      <polyline points="${zig}" fill="none" stroke="${b}" stroke-width="4" stroke-linejoin="round"/>${flakes}
      <path d="M68 120 Q100 136 132 120" fill="none" stroke="${b}" stroke-width="6"/><path d="M68 120 Q100 136 132 120" fill="none" stroke="${K}" stroke-width="1.5" stroke-dasharray="3 3"/>`;
    const snow = Array.from({ length: 16 }, (_, i) => `<circle cx="${(i * 31 + k * 7) % 88 + 6}" cy="${(i * 47 + k * 13) % 84 + 6}" r="${i % 3 ? 1.2 : 2}" fill="#fff" opacity=".75"/>`).join('');
    return `<svg viewBox="0 0 100 108"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e3a6a"/><stop offset="1" stop-color="#3a6a9a"/></linearGradient></defs>
      ${shade(3, 3, 94, 98, 14)}<rect x="3" y="3" width="94" height="98" rx="14" fill="url(#${g})" stroke="${K}" stroke-width="2.5"/>${snow}
      <path d="M3 86 Q30 80 50 86 T97 84 V87 Q97 101 83 101 H17 Q3 101 3 87Z" fill="#f2f6ff"/>
      ${nest(head(k, '16 -26 168 200', blush + sweater + XHAT[k % 6], { breed: BR[(k * 7 + 3) % 12] }), 8, 4, 84, 97)}</svg>`;
  };

  /* 🐾 วันแมวสากล v3: แมวรอบโลก · แลนด์มาร์ก 12 แห่ง ฟ้าคนละสี */
  const LM = [
    ['#ffb38a', '#ff7aa8', 'M70 98 L78 54 L80 54 L86 98 M74 76 H84 M72 88 H86 M78 54 L79 30 L80 54'],                                   // หอไอเฟล
    ['#ffd98a', '#ff9a4a', 'M52 98 L74 58 L96 98Z M80 98 L90 76 L100 98Z'],                                                           // พีระมิด
    ['#bfe0ff', '#ffb8d0', 'M48 98 L70 58 Q74 54 78 58 L100 98Z M64 70 Q74 64 84 70 L78 58 Q74 54 70 58Z'],                            // ฟูจิ
    ['#9ac8ff', '#e8f0ff', 'M76 98 V50 H88 V98Z M76 50 L82 36 L88 50Z M82 60 m-4 0 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0'],                      // บิ๊กเบน
    ['#ffe6c8', '#ffb8a0', 'M54 98 V74 H98 V98Z M62 74 Q76 46 90 74Z M74 52 L76 44 L78 52 M56 74 V60 M96 74 V60'],                       // ทัชมาฮาล
    ['#8ad8ff', '#d8f0ff', 'M50 98 Q62 70 72 98Z M64 98 Q78 62 90 98Z M80 98 Q90 78 100 98Z'],                                           // ซิดนีย์
    ['#c8e8a0', '#ffe6a0', 'M44 98 L54 84 H62 L70 76 H78 L86 70 H100 V98Z M58 84 V80 M74 76 V72 M92 70 V66'],                            // กำแพงเมืองจีน
    ['#ffcf8a', '#ff9a6a', 'M54 98 V66 Q76 56 98 66 V98Z M58 72 h36 M58 82 h36 M62 72 v20 M70 72 v20 M78 72 v20 M86 72 v20'],            // โคลอสเซียม
    ['#bfe0ff', '#fff3c4', 'M72 98 L78 52 H88 L84 98Z M76 60 h11 M75 70 h11 M74 80 h11'],                                               // หอเอนปิซา
    ['#ffd0a0', '#ffa860', 'M66 98 L70 74 L76 40 L82 74 L86 98Z M60 98 L64 82 L68 98 M84 98 L88 82 L92 98'],                             // วัดอรุณ
    ['#a8e0ff', '#c8f0c8', 'M70 98 L74 66 H86 L90 98Z M80 64 L66 48 M80 64 L94 50 M80 64 L72 80 M80 64 L90 80'],                         // กังหันลม
    ['#ffb08a', '#8ab8ff', 'M44 80 H100 M58 98 V56 M86 98 V56 M58 58 Q72 74 86 58 M44 66 Q58 70 58 58 M86 58 Q100 70 100 66']];          // โกลเดนเกต
  const catday3 = k => {
    const [s1, s2, path] = LM[k], g = id('lm');
    return `<svg viewBox="0 0 100 108"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s1}"/><stop offset="1" stop-color="${s2}"/></linearGradient></defs>
      ${shade(3, 3, 94, 98, 14)}<rect x="3" y="3" width="94" height="98" rx="14" fill="url(#${g})" stroke="${K}" stroke-width="2.5"/>
      <g transform="translate(-2 2)"><path d="${path}" fill="rgba(40,30,70,.55)" stroke="rgba(40,30,70,.75)" stroke-width="2.4" stroke-linejoin="round"/></g>
      <path d="M3 92 H97 V87 Q97 101 83 101 H17 Q3 101 3 87Z" fill="rgba(40,30,70,.35)"/>
      ${nest(head(k, '16 -20 168 194', blush), 5, 28, 60, 72)}
      <g transform="translate(78 16)"><rect x="-14" y="-8" width="28" height="15" rx="7.5" fill="#fff" stroke="${K}" stroke-width="2"/><text x="0" y="3.5" font-size="10" font-weight="900" text-anchor="middle" fill="#d23a55">8.8</text></g></svg>`;
  };


  /* 🎪 งานวัด (พิเศษ ×2 นอกเทศกาล · คู่กับซุ้มงานวัดเกมทอนเงิน): เสื้อม่อฮ่อม + ผ้าขาวม้าพันคอ 12 ลาย · ไฟงานวัด */
  const PKM = [['#d8262c', '#2a6ad0'], ['#2e9a4e', '#d8262c'], ['#ff7a1a', '#7a3fb0'], ['#2a6ad0', '#ffd23f'], ['#d9468f', '#2e9a4e'], ['#7a3fb0', '#ff7a1a'],
    ['#1aa3a3', '#d8262c'], ['#ffd23f', '#2a6ad0'], ['#a8242c', '#ffd23f'], ['#3a8a2a', '#ff6a8a'], ['#e05a2a', '#1aa3a3'], ['#5a4ad0', '#ffd23f']];
  const GLOW = ['#c84a6a', '#3a8aa8', '#c8862a', '#7a4ab8', '#3a9a6a', '#b84a3a', '#4a6ad0', '#a83a8a', '#2a9a9a', '#c86a2a', '#6a8a2a', '#8a4ac8'];
  const fair = k => {
    const [a, b] = PKM[k], g = id('fa'), pl = id('fp');
    const shirt = `<path d="M24 172 Q30 130 68 120 L100 132 L132 120 Q170 130 176 172Z" fill="#243a6a" stroke="${K}" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M100 132 V172" stroke="#1a2a4e" stroke-width="3"/>${[144, 158].map(y => `<circle cx="100" cy="${y}" r="3" fill="#e8eef8" stroke="${K}" stroke-width="1.2"/>`).join('')}
      <defs><pattern id="${pl}" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="${a}"/><rect width="5" height="14" fill="${b}" opacity=".85"/><rect width="14" height="5" fill="${b}" opacity=".85"/><rect width="2" height="14" x="9" fill="#fff" opacity=".6"/><rect width="14" height="2" y="9" fill="#fff" opacity=".6"/></pattern></defs>
      <path d="M54 112 Q100 140 146 112 L150 132 Q100 162 50 132Z" fill="url(#${pl})" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M114 136 L130 172 L110 172 L104 142Z" fill="url(#${pl})" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>`;
    const bulbs = ['#ff5a5a', '#ffd23f', '#5ad0ff', '#7cf05a', '#ff7ad0', '#ffb03a'];
    const lights = `<path d="M3 14 Q27 28 50 14 T97 14" fill="none" stroke="#1c1f1c" stroke-width="1.2"/>` + [10, 22, 34, 50, 64, 76, 90].map((x, i) => { const y = 14 + Math.sin((x - 3) / 47 * Math.PI) * 7 * (x < 50 ? 1 : 1); return `<circle cx="${x}" cy="${y + 3}" r="5" fill="${bulbs[(i + k) % 6]}" opacity=".3"/><circle cx="${x}" cy="${y + 3}" r="2.4" fill="${bulbs[(i + k) % 6]}"/>`; }).join('');
    return `<svg viewBox="0 0 100 108"><defs><radialGradient id="${g}" cx=".5" cy=".9" r=".9"><stop offset="0" stop-color="${GLOW[k]}"/><stop offset="1" stop-color="#1a1030"/></radialGradient></defs>
      ${shade(3, 3, 94, 98, 14)}<rect x="3" y="3" width="94" height="98" rx="14" fill="url(#${g})" stroke="${K}" stroke-width="2.5"/>
      <g opacity=".25" stroke="#ffd98a" stroke-width="1.2" fill="none"><circle cx="78" cy="56" r="20"/><path d="M78 36 V76 M58 56 H98 M64 42 L92 70 M92 42 L64 70"/></g>
      ${lights}${nest(head(k, '16 -20 168 194', blush + shirt, { breed: BR[(k * 5 + 4) % 12] }), 8, 10, 84, 92)}</svg>`;
  };

  window.MKPairThemes = {
    star: { name: '🌌 กลุ่มดาว', tile: constellation, board: 'radial-gradient(ellipse at 30% 20%, rgba(140,120,255,.35), transparent 50%), radial-gradient(ellipse at 75% 80%, rgba(80,200,255,.25), transparent 55%), linear-gradient(160deg, #141a44, #070a1e)', frame: ['#2a2f55', '#d9b45a'], page: 'linear-gradient(#0a0c22, #04050f)' },
    fair: { name: '🎪 งานวัด (×2)', tile: fair, board: 'radial-gradient(circle at 15% 8%, rgba(255,210,80,.35) 0 4px, transparent 5px) 0 0/40px 40px, radial-gradient(circle at 60% 12%, rgba(255,90,140,.3) 0 4px, transparent 5px) 0 0/52px 52px, radial-gradient(ellipse at 50% 110%, #8a3a7a, #2a1448 70%)', frame: ['#7a1a2a', '#ffd23f'], page: 'linear-gradient(#1a0c2a, #0a0614)' },
    valentine: { name: '💝 วาเลนไทน์ (×2)', tile: valentine, board: 'radial-gradient(circle at 15% 20%, rgba(255,255,255,.18) 0 3px, transparent 4px) 0 0/44px 44px, radial-gradient(ellipse at 50% 30%, #e0628a, #a8244e 80%)', frame: ['#7a1a3a', '#f6c4d6'], page: 'linear-gradient(#3a0a1e, #1e0510)' },
    songkran: { name: '💦 สงกรานต์ (×2)', tile: songkran2, board: 'radial-gradient(ellipse at 50% 30%, #6ac8f0, #2a8ac0 80%)', frame: ['repeating-linear-gradient(90deg, #c8322c 0 12px, #2f5fb0 12px 24px, #2e9a4e 24px 36px, #f6c443 36px 48px)', '#fff'], page: 'linear-gradient(#0e3a5a, #062238)' },
    labour: { name: '👷 วันแรงงาน (×2)', tile: labour, board: 'linear-gradient(#a9aeb6, #8a9098)', frame: ['repeating-linear-gradient(45deg, #f5c400 0 12px, #1c1f1c 12px 24px)', '#fff'], page: 'linear-gradient(#3a3e46, #22252a)' },
    pride: { name: '🌈 ไพรด์ (×2)', tile: pride, board: 'linear-gradient(160deg, #ffd6d6, #ffe9c8, #fff8c8, #d8f6d8, #d6e8ff, #ead6ff)', frame: ['linear-gradient(90deg, #e53935, #fb8c00, #fdd835, #43a047, #1e88e5, #8e24aa)', '#fff'], page: 'linear-gradient(#2a1a3a, #140a1e)' },
    catday: { name: '🐾 วันแมวสากล (×2)', tile: catday3, board: 'repeating-radial-gradient(ellipse at 50% 120%, transparent 0 46px, rgba(255,255,255,.06) 46px 48px), repeating-linear-gradient(90deg, transparent 0 46px, rgba(255,255,255,.05) 46px 48px), linear-gradient(#2a3a7a, #161e48)', frame: ['#d23a55', '#ffd23f'], page: 'linear-gradient(#1a0816, #0a0208)' },
    moon: { name: '🌕 ไหว้พระจันทร์ (×2)', tile: mooncake, board: 'radial-gradient(circle at 92% 6%, #fff3c4 0 20px, rgba(255,240,180,.18) 22px, transparent 44px), linear-gradient(#1a1e4a, #0a0c24)', frame: ['#8a1a1a', '#f6c443'], page: 'linear-gradient(#0c0e26, #040510)' },
    halloween: { name: '🎃 ฮาโลวีน (×2)', tile: halloween, board: 'radial-gradient(ellipse at 50% 20%, #5a2a8a, #2a0e4a 75%)', frame: ['#1c1f1c', '#f2791f'], page: 'linear-gradient(#140a24, #080410)' },
    krathong: { name: '🪷 ลอยกระทง (×2)', tile: krathong2, board: 'radial-gradient(ellipse at 50% 100%, rgba(255,210,80,.25), transparent 60%), linear-gradient(#0f1e3a, #1a3a5a)', frame: ['#2a4a2a', '#f6c443'], page: 'linear-gradient(#06101e, #020610)' },
    cny: { name: '🧧 ตรุษจีน · นกกระจอก (×2)', tile: cny, board: 'radial-gradient(circle at 12% 0%, #ffd23f 0 6px, #e5302a 7px 16px, transparent 17px), radial-gradient(circle at 88% 0%, #ffd23f 0 6px, #e5302a 7px 16px, transparent 17px), radial-gradient(ellipse at 50% 40%, #c8242c, #8a0e14 80%)', frame: ['#f6c443', '#8a5a0a'], page: 'linear-gradient(#2a0608, #140203)' },
    xmas: { name: '🎄 คริสต์มาส–ปีใหม่ (×2)', tile: xmas3, board: 'radial-gradient(circle at 20% 15%, rgba(255,255,255,.2) 0 2px, transparent 3px) 0 0/34px 34px, radial-gradient(circle at 70% 60%, rgba(255,255,255,.15) 0 1.5px, transparent 2.5px) 0 0/23px 23px, linear-gradient(#10264a, #1e4a72)', frame: ['#c8242c', '#f6f6f6'], page: 'linear-gradient(#0c1e2e, #050e16)' },
    poker: { name: '🃏 โป๊กเกอร์', tile: poker, board: 'radial-gradient(ellipse at 50% 35%, #a8242c, #6e1018 75%, #4a0a10)', frame: ['#3a2a14', '#d9a21a'], page: 'linear-gradient(#0e1a14, #060c09)' },
    stamp: { name: '📮 แสตมป์', tile: stamp, board: 'linear-gradient(135deg, #e8d6b0, #d8c094)', frame: ['repeating-linear-gradient(45deg, #c8322c 0 10px, #fbf3e2 10px 20px, #2f5fb0 20px 30px, #fbf3e2 30px 40px)', '#fbf3e2'], page: 'linear-gradient(#5a4a3a, #3a2e22)' },
    pixel: { name: '👾 พิกเซล', tile: pixel, board: 'linear-gradient(#0c0c1e, #120a28)', frame: ['#2a2a40', '#ff5fd2'], page: 'linear-gradient(#05050c, #0c0618)' },
    gallery: { name: '🖼 หอศิลป์', tile: gallery, board: 'radial-gradient(ellipse at 50% 20%, #3a5a4a, #1e3a2e 70%)', frame: ['#3a2410', '#b8862a'], page: 'linear-gradient(#2a1a14, #140c08)' }
  };
})();

(() => {
  if (window.MKPair) return;
  const MKPairThemes = window.MKPairThemes;
  /* PAIR-ENGINE:BEGIN — สร้างจาก tools_pair_engine.js ด้วย tools_game_sync.py ห้ามแก้ตรงนี้ */
  /* 🧩 ตัวเกมจับคู่แมว — ใช้ร่วมกันทั้งหน้าเว็บ (mkpair.js) และหลังบ้าน (Gacha.gs ช่วง PAIR-ENGINE)
   * ห้ามแก้ใน Gacha.gs ตรงๆ: แก้ที่นี่แล้วรัน `python3 tools_game_sync.py` (คัดลอกไป Gacha.gs) · check.sh ตรวจว่าซิงก์
   * กระดาน 6×9 = 54 ไพ่ 12 หน้า (หน้า 0–2 มีละ 6 · 3–11 มีละ 4) · ต่อเส้นหักมุมไม่เกิน 2 ครั้ง ผ่านช่องว่าง/อ้อมขอบ
   * ทุกการสุ่ม (วางกระดาน · สลับเองตอนไม่มีคู่ · กดสลับ) ใช้ตัวสุ่มตัวเดียวจาก seed ตามลำดับ → หลังบ้านเล่นซ้ำได้ตรงทุกตา */
  var PAIR = { COLS: 6, ROWS: 9, SEC: 120, HINTS: 3, MIXES: 1, COMBO_MS: 4000, MEDAL: { b: 250, g: 550 } };
  function pairRng(seed) { var s = seed | 0; return function () { s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function pairCount(k) { return k < 3 ? 6 : 4; }
  function pairPath(g, a, b) {
    var C = PAIR.COLS, R = PAIR.ROWS, W = C + 2, H = R + 2;
    var at = function (x, y) { return (x < 1 || y < 1 || x > C || y > R) ? null : g[(y - 1) * C + (x - 1)]; };
    var sx = a % C + 1, sy = Math.floor(a / C) + 1, tx = b % C + 1, ty = Math.floor(b / C) + 1;
    var D = [[1, 0], [-1, 0], [0, 1], [0, -1]], best = {}, q = [];
    for (var d = 0; d < 4; d++) q.push([sx, sy, d, 0, [[sx, sy]]]);
    while (q.length) {
      var it = q.shift(), x = it[0], y = it[1], dd = it[2], t = it[3], pts = it[4], nx = x + D[dd][0], ny = y + D[dd][1];
      if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      if (nx === tx && ny === ty) return pts.concat([[nx, ny]]);
      if (at(nx, ny) !== null) continue;
      var key = nx + ',' + ny + ',' + dd; if (key in best && best[key] <= t) continue; best[key] = t;
      for (var d2 = 0; d2 < 4; d2++) {
        if (d2 === (dd ^ 1)) continue;
        var t2 = t + (d2 === dd ? 0 : 1); if (t2 > 2) continue;
        var p2 = d2 === dd ? pts : pts.concat([[nx, ny]]);
        if (d2 === dd) q.unshift([nx, ny, d2, t2, p2]); else q.push([nx, ny, d2, t2, p2]);
      }
    }
    return null;
  }
  function pairFind(g) {
    for (var i = 0; i < g.length; i++) { if (g[i] === null) continue; for (var j = i + 1; j < g.length; j++) if (g[j] === g[i] && pairPath(g, i, j)) return [i, j]; }
    return null;
  }
  /** สลับเฉพาะช่องที่มีไพ่ จนมีคู่ให้เก็บ (≤50 ครั้ง) */
  function pairShuffle(g, r) {
    var idx = [], vals = [];
    for (var i = 0; i < g.length; i++) if (g[i] !== null) { idx.push(i); vals.push(g[i]); }
    for (var n = 0; n < 50; n++) {
      for (var k = vals.length - 1; k > 0; k--) { var j = Math.floor(r() * (k + 1)), tmp = vals[k]; vals[k] = vals[j]; vals[j] = tmp; }
      for (var m = 0; m < idx.length; m++) g[idx[m]] = vals[m];
      if (!idx.length || pairFind(g)) break;
    }
    return g;
  }
  /** กระดานเริ่มจาก seed (คืน {g, r} · r ใช้ต่อสำหรับสลับในรอบนั้น) */
  function pairNew(seed) {
    var r = pairRng(seed), g = [];
    for (var k = 0; k < 12; k++) for (var n = 0; n < pairCount(k); n++) g.push(k);
    for (var i = g.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = g[i]; g[i] = g[j]; g[j] = t; }
    if (!pairFind(g)) pairShuffle(g, r);
    return { g: g, r: r };
  }
  function pairComboX(c) { return Math.min(4, 1 + Math.floor(c / 3)); }
  function pairMedal(score, clear) { return clear && score >= PAIR.MEDAL.g ? 'g' : clear ? 's' : score >= PAIR.MEDAL.b ? 'b' : ''; }
  /** ▶ เล่นซ้ำบันทึกของเครื่อง · log = [{a,b,t} เก็บคู่ | {x:1,t} แตะคู่หน้าเหมือนที่ต่อไม่ได้ | {h:1,t} ใบ้ | {m:1,t} สลับ] · t = มิลลิวินาทีนับจากเริ่ม เรียงจากน้อยไปมาก
   * คืน {ok, why?, score, pairs, maxC, clear, bonus, medal, end} */
  function pairReplay(seed, log) {
    var st = pairNew(seed), g = st.g, r = st.r, end = PAIR.SEC * 1000;
    var score = 0, combo = 0, maxC = 0, pairs = 0, last = -1e9, hints = 0, mixes = 0, prevT = 0;
    for (var i = 0; i < (log || []).length; i++) {
      var e = log[i] || {}, t = Math.floor(Number(e.t) || 0);
      if (t < prevT || t > end) return { ok: false, why: 'time' }; prevT = t;
      if (e.h) { if (++hints > PAIR.HINTS) return { ok: false, why: 'hint' }; combo = 0; continue; }
      if (e.m) { if (++mixes > PAIR.MIXES) return { ok: false, why: 'mix' }; pairShuffle(g, r); continue; }
      if (e.x) { combo = 0; continue; }
      var a = Math.floor(Number(e.a)), b = Math.floor(Number(e.b));
      if (!(a >= 0 && b >= 0 && a < g.length && b < g.length) || a === b || g[a] === null || g[a] !== g[b] || !pairPath(g, a, b)) return { ok: false, why: 'move', i: i };
      combo = t - last < PAIR.COMBO_MS ? combo + 1 : 1; last = t; maxC = Math.max(maxC, combo);
      score += 10 * pairComboX(combo); pairs++;
      g[a] = null; g[b] = null;
      var left = false; for (var z = 0; z < g.length; z++) if (g[z] !== null) { left = true; break; }
      if (!left) { var bonus = Math.ceil((end - t) / 1000) * 2; score += bonus; return { ok: true, score: score, pairs: pairs, maxC: maxC, clear: true, bonus: bonus, medal: pairMedal(score, true), end: t }; }
      if (!pairFind(g)) pairShuffle(g, r);
    }
    return { ok: true, score: score, pairs: pairs, maxC: maxC, clear: false, bonus: 0, medal: pairMedal(score, false), end: end };
  }
  /* PAIR-ENGINE:END */
  /* ═════════ 🎮 หน้าเล่นเต็มจอ ═════════ */
  const $ = (r, s) => r.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let cssDone = false;
  function css() {
    if (cssDone) return; cssDone = true;
    const st = document.createElement('style');
    st.textContent = `
.mkp { position: fixed; inset: 0; z-index: 9000; display: flex; flex-direction: column; font-family: inherit; color: #1c1f1c; user-select: none; -webkit-user-select: none; overscroll-behavior: none; touch-action: manipulation; }
.mkp-top { padding: calc(8px + env(safe-area-inset-top)) 12px 4px; max-width: 520px; width: 100%; margin: 0 auto; box-sizing: border-box; }
.mkp-ttl { text-align: center; color: #ffd98a; font-weight: 800; font-size: 14px; margin: 0 0 6px; text-shadow: 0 2px 0 rgba(0,0,0,.5); }
.mkp-hud { display: grid; grid-template-columns: 1fr auto 1fr; gap: 8px; align-items: center; }
.mkp-plq { background: #fbf3e2; border: 2.5px solid #1c1f1c; border-radius: 12px; padding: 3px 10px 4px; line-height: 1.1; box-shadow: 0 3px 0 rgba(0,0,0,.35); }
.mkp-plq small { display: block; font-size: 11px; font-weight: 700; opacity: .6; } .mkp-plq b { font-size: 22px; font-weight: 800; font-variant-numeric: tabular-nums; }
.mkp-plq.tm { text-align: right; } .mkp-plq.low b { color: #c8322c; }
.mkp-cb { width: 50px; height: 50px; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #ffe39a, #e8b53a 55%, #b9831c); border: 3px solid #1c1f1c; display: grid; place-items: center; font-weight: 900; font-size: 16px; box-shadow: 0 3px 0 rgba(0,0,0,.35); transition: transform .15s; }
.mkp-cb.pop { transform: scale(1.25); }
.mkp-bar { height: 7px; margin-top: 8px; background: rgba(0,0,0,.35); border-radius: 4px; overflow: hidden; } .mkp-bar i { display: block; height: 100%; background: linear-gradient(90deg, #ffd23f, #e8b53a); transition: width .2s linear; }
.mkp-wrap { flex: 1; display: grid; place-items: center; padding: 18px 20px 24px; min-height: 0; }
.mkp-board { position: relative; border-radius: 14px; }
.mkp-t { position: absolute; padding: 0; border: 0; background: none; cursor: pointer; transition: transform .12s; border-radius: 10px; }
.mkp-t svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; }
.mkp-t.sel { transform: translateY(-4px) scale(1.06); box-shadow: 0 0 0 4px #e8b53a, 0 0 18px 6px rgba(255,210,80,.6); z-index: 2; }
.mkp-t.hint { animation: mkpHint .6s ease-in-out 3; } @keyframes mkpHint { 50% { transform: translateY(-5px); box-shadow: 0 0 0 4px #7cf0a0, 0 0 16px 4px rgba(124,240,160,.6); } }
.mkp-t.bad { animation: mkpBad .3s; } @keyframes mkpBad { 25% { transform: translateX(-4px); } 75% { transform: translateX(4px); } }
.mkp-t.gone { pointer-events: none; animation: mkpGone .38s ease-in forwards; } @keyframes mkpGone { 35% { transform: scale(1.15) translateY(-4px); } 100% { transform: scale(.2) rotate(14deg); opacity: 0; } }
.mkp-line { position: absolute; inset: 0; pointer-events: none; z-index: 5; overflow: visible; width: 100%; height: 100%; }
.mkp-line path { fill: none; stroke: #fff; stroke-width: 7; stroke-linecap: round; stroke-linejoin: round; filter: drop-shadow(0 0 6px #ffcf4a); } .mkp-line path.in { stroke: #e8b53a; stroke-width: 3; filter: none; }
.mkp-line circle { fill: #e8b53a; stroke: #fff; stroke-width: 3; }
.mkp-pts { position: absolute; z-index: 6; transform: translate(-50%, -50%); font-weight: 900; font-size: 15px; color: #e8b53a; background: #1c1f1c; border-radius: 999px; padding: 2px 9px; pointer-events: none; animation: mkpPts .8s ease-out forwards; white-space: nowrap; }
@keyframes mkpPts { 0% { opacity: 0; transform: translate(-50%, -30%) scale(.6); } 25% { opacity: 1; transform: translate(-50%, -60%) scale(1.1); } 100% { opacity: 0; transform: translate(-50%, -140%); } }
.mkp-tools { display: flex; gap: 10px; padding: 6px 12px calc(14px + env(safe-area-inset-bottom)); max-width: 520px; width: 100%; margin: 0 auto; box-sizing: border-box; }
.mkp-tools button { flex: 1; min-height: 46px; border: 2.5px solid #1c1f1c; border-radius: 12px; background: linear-gradient(#fffaf0, #f0e2c4); font: inherit; font-weight: 800; font-size: 15px; box-shadow: 0 3px 0 rgba(0,0,0,.45); cursor: pointer; color: #1c1f1c; }
.mkp-tools button:disabled { opacity: .45; }
.mkp-toast { position: absolute; left: 50%; top: 42%; transform: translate(-50%, -50%); z-index: 8; background: #1c1f1c; color: #fff; font-weight: 800; padding: 10px 18px; border-radius: 14px; opacity: 0; pointer-events: none; transition: opacity .2s; text-align: center; }
.mkp-toast.on { opacity: 1; }
.mkp-sheet { position: absolute; inset: 0; z-index: 10; display: flex; align-items: flex-end; background: rgba(15,20,35,.6); }
.mkp-card { width: 100%; max-width: 520px; margin: 0 auto; background: #fbf3e2; border-top: 3px solid #1c1f1c; border-radius: 22px 22px 0 0; padding: 22px 20px calc(24px + env(safe-area-inset-bottom)); box-sizing: border-box; }
.mkp-card h2 { margin: 0 0 4px; font-size: 22px; text-align: center; } .mkp-card p { margin: 0 0 12px; opacity: .78; line-height: 1.55; text-align: center; }
.mkp-medal { font-size: 50px; text-align: center; line-height: 1; margin-bottom: 6px; }
.mkp-res { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin: 12px 0 14px; text-align: center; }
.mkp-res div { background: #fff; border: 2px solid #1c1f1c; border-radius: 12px; padding: 8px 4px; } .mkp-res b { display: block; font-size: 22px; } .mkp-res span { font-size: 12px; opacity: .7; }
.mkp-btns { display: grid; gap: 10px; }
.mkp-btn { width: 100%; min-height: 50px; border: 3px solid #1c1f1c; border-radius: 14px; background: #e8b53a; font: inherit; font-size: 17px; font-weight: 800; box-shadow: 0 4px 0 #1c1f1c; cursor: pointer; color: #1c1f1c; }
.mkp-btn.ghost { background: #fff; }
.mkp-btn:disabled { opacity: .5; }
@media (prefers-reduced-motion: reduce) { .mkp-t, .mkp-t.gone { transition: none; animation-duration: .01s; } }`;
    document.head.appendChild(st);
  }
  const MEDAL_UI = { bronze: ['🥉', 'ทองแดง'], silver: ['🥈', 'เงิน'], gold: ['🥇', 'ทอง'] };

  /** o = {api}, P = {run, x, again(), after(r), coins()} */
  function play(o, P) {
    css();
    const run = P.run, T = MKPairThemes[run.theme] || MKPairThemes.star, C = PAIR.COLS, R = PAIR.ROWS;
    const root = document.createElement('div'); root.className = 'mkp'; root.style.background = T.page; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'จับคู่แมว');
    root.innerHTML = `<div class="mkp-top"><p class="mkp-ttl">${run.x2 ? '🎊 ' : '🐾 '}จับคู่แมว · ${esc(T.name.replace(/ \(.*\)$/, ''))}${run.x2 ? ' · แต้ม ×2' : ''}</p>
      <div class="mkp-hud"><div class="mkp-plq"><small>คะแนน</small><b data-sc>0</b></div><div class="mkp-cb" data-cb>×1</div><div class="mkp-plq tm" data-tmb><small>เวลา</small><b data-tm>${PAIR.SEC}</b></div></div>
      <div class="mkp-bar"><i data-bar style="width:100%"></i></div></div>
      <div class="mkp-wrap"><div class="mkp-board" data-board><svg class="mkp-line" data-line></svg></div></div>
      <div class="mkp-tools"><button type="button" data-hint>💡 ใบ้ (${PAIR.HINTS})</button><button type="button" data-mix>🔀 สลับ (${PAIR.MIXES})</button><button type="button" data-quit>ออก</button></div>
      <div class="mkp-toast" data-toast></div>`;
    document.body.appendChild(root);
    const prevOv = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden';
    const board = $(root, '[data-board]'), line = $(root, '[data-line]');
    // กระดาน (เหมือนหลังบ้านทุกช่อง)
    const s0 = pairNew(run.seed), st = { g: s0.g, r: s0.r, el: [], sel: null, score: 0, combo: 0, maxC: 0, pairs: 0, last: -1e9, hints: 0, mixes: 0, log: [], t0: performance.now(), run: true, px: 0, py: 0, cell: 50 };
    const now = () => Math.min(PAIR.SEC * 1000, Math.round(performance.now() - st.t0));
    const fr = T.frame[0];
    board.style.background = T.board;
    if (fr.indexOf('gradient') > -1) { board.style.border = '11px solid transparent'; board.style.borderImage = fr + ' 11'; board.style.boxShadow = '0 0 0 3px #1c1f1c, 0 12px 0 14px rgba(0,0,0,.35)'; }
    else board.style.boxShadow = `inset 0 0 0 2px rgba(0,0,0,.35), inset 0 8px 18px rgba(0,0,0,.35), 0 0 0 3px #1c1f1c, 0 0 0 11px ${fr}, 0 0 0 12px ${T.frame[1]}, 0 0 0 14px #1c1f1c, 0 12px 0 14px rgba(0,0,0,.35)`;
    st.g.forEach((k, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'mkp-t'; b.setAttribute('aria-label', 'ไพ่แบบที่ ' + (k + 1)); b.innerHTML = T.tile(k); b.addEventListener('pointerdown', e => { e.preventDefault(); tap(i); }); board.appendChild(b); st.el.push(b); });
    const gap = 4;
    function layout() {
      const w = $(root, '.mkp-wrap'), cs = getComputedStyle(w), aw = w.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), ah = w.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      st.cell = Math.max(34, Math.min(66, Math.floor(Math.min(aw / (C + 1), (ah / (R + 1) - gap) / 1.08 + gap) - gap)));
      st.px = st.cell + gap; st.py = Math.round(st.cell * 1.08) + gap;
      board.style.width = (C + 1) * st.px + 'px'; board.style.height = (R + 1) * st.py + 'px';
      st.el.forEach((el, i) => { const x = i % C, y = Math.floor(i / C); Object.assign(el.style, { left: (x + .5) * st.px + gap / 2 + 'px', top: (y + .5) * st.py + gap / 2 + 'px', width: st.cell + 'px', height: Math.round(st.cell * 1.08) + 'px' }); });
    }
    const center = (gx, gy) => [(gx - .5) * st.px + gap / 2 + st.cell / 2, (gy - .5) * st.py + gap / 2 + Math.round(st.cell * 1.08) / 2];
    const repaint = () => st.g.forEach((k, i) => { if (k !== null) st.el[i].innerHTML = T.tile(k); });
    let tt = 0; const toast = m => { const t = $(root, '[data-toast]'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 1100); };
    const comboX = () => pairComboX(st.combo);
    function hud() {
      $(root, '[data-sc]').textContent = st.score;
      const left = Math.max(0, PAIR.SEC * 1000 - (performance.now() - st.t0)), s = Math.ceil(left / 1000);
      $(root, '[data-tm]').textContent = s; $(root, '[data-tmb]').classList.toggle('low', s <= 10);
      $(root, '[data-bar]').style.width = Math.min(100, left / (PAIR.SEC * 10)) + '%';
      const cb = $(root, '[data-cb]'), tx = '×' + comboX(); if (cb.textContent !== tx) { cb.textContent = tx; cb.classList.add('pop'); setTimeout(() => cb.classList.remove('pop'), 150); }
      const h = $(root, '[data-hint]'), m = $(root, '[data-mix]');
      h.textContent = '💡 ใบ้ (' + (PAIR.HINTS - st.hints) + ')'; h.disabled = st.hints >= PAIR.HINTS || !st.run;
      m.textContent = '🔀 สลับ (' + (PAIR.MIXES - st.mixes) + ')'; m.disabled = st.mixes >= PAIR.MIXES || !st.run;
    }
    function draw(pts) {
      const d = pts.map(([x, y], i) => { const [cx, cy] = center(x, y); return (i ? 'L' : 'M') + cx.toFixed(1) + ' ' + cy.toFixed(1); }).join(' ');
      const e1 = center(pts[0][0], pts[0][1]), e2 = center(pts[pts.length - 1][0], pts[pts.length - 1][1]);
      line.innerHTML = `<path d="${d}"/><path class="in" d="${d}"/><circle cx="${e1[0]}" cy="${e1[1]}" r="6"/><circle cx="${e2[0]}" cy="${e2[1]}" r="6"/>`;
      clearTimeout(st.lt); st.lt = setTimeout(() => { line.innerHTML = ''; }, 380);
    }
    function tap(i) {
      if (!st.run || st.g[i] === null) return;
      const el = st.el[i];
      if (st.sel === null) { st.sel = i; el.classList.add('sel'); return; }
      if (st.sel === i) { el.classList.remove('sel'); st.sel = null; return; }
      const a = st.sel, same = st.g[a] === st.g[i], pa = same ? pairPath(st.g, a, i) : null;
      st.el[a].classList.remove('sel');
      if (!pa) {
        if (same) { [a, i].forEach(k => { st.el[k].classList.remove('bad'); void st.el[k].offsetWidth; st.el[k].classList.add('bad'); }); toast('เส้นหักเกิน 2 ครั้ง หรือมีแมวขวาง'); st.sel = null; st.combo = 0; st.log.push({ x: 1, t: now() }); }
        else { st.sel = i; el.classList.add('sel'); }
        hud(); return;
      }
      const t = now(); draw(pa);
      st.combo = t - st.last < PAIR.COMBO_MS ? st.combo + 1 : 1; st.last = t; st.maxC = Math.max(st.maxC, st.combo);
      const pt = 10 * comboX(); st.score += pt; st.pairs++; st.log.push({ a: a, b: i, t: t });
      const [cx, cy] = center(pa[pa.length - 1][0], pa[pa.length - 1][1]);
      const p = document.createElement('div'); p.className = 'mkp-pts'; p.style.left = cx + 'px'; p.style.top = cy + 'px'; p.textContent = '+' + pt; board.appendChild(p); setTimeout(() => p.remove(), 820);
      [a, i].forEach(k => { st.g[k] = null; st.el[k].classList.add('gone'); });
      st.sel = null;
      if (navigator.vibrate) try { navigator.vibrate(10); } catch (e) {}
      if (st.g.every(v => v === null)) { hud(); return finish(true, t); }
      if (!pairFind(st.g)) { pairShuffle(st.g, st.r); setTimeout(() => { if (st.run) { repaint(); toast('ไม่มีคู่ให้เก็บแล้ว · สลับให้ใหม่'); } }, 380); }
      hud();
    }
    $(root, '[data-hint]').onclick = () => { if (!st.run || st.hints >= PAIR.HINTS) return; const p = pairFind(st.g); if (!p) return; st.hints++; st.combo = 0; st.log.push({ h: 1, t: now() }); p.forEach(k => { st.el[k].classList.remove('hint'); void st.el[k].offsetWidth; st.el[k].classList.add('hint'); }); hud(); };
    $(root, '[data-mix]').onclick = () => { if (!st.run || st.mixes >= PAIR.MIXES) return; st.mixes++; if (st.sel !== null) { st.el[st.sel].classList.remove('sel'); st.sel = null; } st.log.push({ m: 1, t: now() }); pairShuffle(st.g, st.r); repaint(); hud(); };
    $(root, '[data-quit]').onclick = () => { if (!st.run) return close(); if (window.askOk) window.askOk('ออกตอนนี้ = จบรอบนี้ ส่งคะแนนที่เก็บได้', { ok: 'จบรอบ', cancel: 'เล่นต่อ' }).then(y => { if (y) finish(false); }); else finish(false); };
    function close() { document.documentElement.style.overflow = prevOv; removeEventListener('resize', layout); document.removeEventListener('visibilitychange', vis); root.remove(); }
    function vis() { if (document.hidden && st.run) finish(false); }   // สลับแอปตอนเล่น = จบรอบ (เหมือนทอนเงิน)
    document.addEventListener('visibilitychange', vis);
    function tick() { if (!st.run) return; hud(); if (performance.now() - st.t0 >= PAIR.SEC * 1000) finish(false); else setTimeout(tick, 200); }
    async function finish(clear) {
      if (!st.run) return; st.run = false; hud();
      const sh = document.createElement('div'); sh.className = 'mkp-sheet'; sh.innerHTML = `<div class="mkp-card"><div class="mkp-medal">⏳</div><h2>กำลังส่งคะแนน…</h2></div>`; root.appendChild(sh);
      let r = null, err = '';
      try { r = await o.api('gend', { id: run.id, log: st.log }); } catch (e) { err = e.message || 'ส่งคะแนนไม่สำเร็จ'; }
      if (!r || !r.result) {   // 📶 ส่งไม่ผ่าน = เก็บคะแนนไว้ กดส่งซ้ำได้ (เดิมคะแนนหาย)
        sh.innerHTML = `<div class="mkp-card"><div class="mkp-medal">📶</div><h2>ส่งคะแนนไม่สำเร็จ</h2><p>${esc(err || 'เช็กอินเทอร์เน็ตแล้วกดส่งอีกครั้งภายใน 1 นาที')}</p><div class="mkp-btns"><button type="button" class="mkp-btn" data-retry>ส่งอีกครั้ง</button><button type="button" class="mkp-btn ghost" data-close>ปิด</button></div></div>`;
        $(sh, '[data-close]').onclick = close; $(sh, '[data-retry]').onclick = () => { sh.remove(); st.run = true; finish(clear); };
        return;
      }
      const res = r && r.result;
      if (res && P.after) P.after(r);
      const m = res && MEDAL_UI[res.medal], coins = P.coins ? P.coins() : 0;
      const parts = [];
      if (res && res.void) parts.push('รอบนี้เป็นโมฆะ (เวลาหรือการกดไม่ตรงกับที่ระบบบันทึก)');
      if (res && res.bonus) parts.push('เวลาเหลือ โบนัส +' + res.bonus);
      if (res && res.pt) parts.push('ได้ ' + res.pt + ' แต้ม' + (res.x > 1 ? ' (×' + res.x + ')' : '') + (res.x2 ? ' · ธีมพิเศษ ×2' : ''));
      if (res && res.week) parts.push('⭐ ดาวสัปดาห์ครบขั้น ได้' + (res.week.pt ? ' ' + res.week.pt + ' แต้ม' : ' ตั๋ว ' + res.week.t + ' ใบ'));
      if (res && res.ticket) parts.push('🎟 สถิติใหม่ ได้ตั๋ว 1 ใบ');
      if (res && !res.void && !m) parts.push(res.clear ? '' : 'อีก ' + Math.max(0, PAIR.MEDAL.b - res.score) + ' คะแนนได้เหรียญทองแดง · เก็บหมดกระดานได้เหรียญเงิน');
      sh.innerHTML = `<div class="mkp-card"><div class="mkp-medal">${m ? m[0] : res && res.void ? '⚠️' : '🐾'}</div>
        <h2>${err ? 'ส่งคะแนนไม่สำเร็จ' : res && res.clear ? 'เก็บหมดกระดาน!' : 'หมดรอบ'}${m ? ' · เหรียญ' + m[1] : ''}</h2>
        ${res ? `<div class="mkp-res"><div><b>${res.score}</b><span>คะแนน</span></div><div><b>${res.pairs || 0}/27</b><span>คู่ที่เก็บได้</span></div><div><b>${res.maxC || 0}</b><span>คอมโบสูงสุด</span></div></div>` : ''}
        <p>${esc(err || parts.filter(Boolean).join(' · '))}</p>
        <div class="mkp-btns"><button type="button" class="mkp-btn" data-again${coins >= (P.x || 1) ? '' : ' disabled'}>${coins >= (P.x || 1) ? 'เล่นอีกรอบ (ใช้ ' + (P.x || 1) + ' เหรียญ)' : 'เหรียญหมดแล้ว'}</button><button type="button" class="mkp-btn ghost" data-close>กลับตู้เกม</button></div></div>`;
      $(sh, '[data-close]').onclick = close;
      $(sh, '[data-again]').onclick = () => { close(); P.again && P.again(); };
    }
    addEventListener('resize', layout);
    layout(); hud(); tick();
    return { close: close };
  }
  window.MKPair = { play: play, themes: MKPairThemes, engine: { pairNew: pairNew, pairReplay: pairReplay } };
})();
