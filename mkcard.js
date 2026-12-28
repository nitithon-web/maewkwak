/* แมวกวัก — 🃏 การ์ดสะสม + กาชา (ไฟล์เดียว ใส่ CSS เอง · โหลดต่อจาก mkcat.js · ใช้ MKCat.catSVG วาดแมว)
 * การ์ด 10 ท่า × 5 ระดับ = 50 ใบ · id `p{0..9}-{n|r|e|l|m}` · เลขการ์ด No.01–50 = ท่า×5 + ระดับ + 1
 * MKCard.card(id, {size:'s'|'m'|'l', owned, count}) → HTML · MKCard.TIERS · MKCard.POSES · MKCard.info(id)
 * MKCard.thanks(el|null, {name, amount, tickets, onSpin}) → Promise 'spin' | 'close'
 * MKCard.spin(el|null, {id, isNew, count}, {tickets, onAgain, onAlbum, onClose}) → Promise 'again' | 'album' | 'close'
 *   ผลสุ่มมาจากหลังบ้านเท่านั้น (หน้านี้ไม่สุ่มระดับเอง) · แตะจอ = ข้าม · ลดการเคลื่อนไหว = ขึ้นการ์ดเลย
 * MKCard.album(el|null, data) → {el, update(data), close()} · data = ข้อมูล `album` จากหลังบ้าน {t, c, pt, swap, ptOf, pity, rates, got}
 *   หรือแบบสั้น {have:{id:n}, tickets} · ตัวเลือก onSpin() onSwap(cards|null) onClose()
 * el = null → เปิดเต็มจอ (ใช้หน้าต่างเดียวร่วมกัน ปิดด้วย MKCard.close())
 */
(() => {
if (window.MKCard) return;
const K = '#1c1f1c', W = '#fffdf8';
const MK = () => window.MKCat || {};
let UID = 0;

/* ระดับ */
const TIERS = [
  { k: 'n', en: 'Normal', th: 'ธรรมดา', stars: 1, color: '#8d949b', cap: '#e9edf0', pt: 1 },
  { k: 'r', en: 'Rare', th: 'หายาก', stars: 2, color: '#2f7fe0', cap: '#4aa3ff', pt: 2 },
  { k: 'e', en: 'Epic', th: 'หายากมาก', stars: 3, color: '#8a4dff', cap: '#a46bff', pt: 4 },
  { k: 'l', en: 'Legend', th: 'ตำนาน', stars: 4, color: '#d99a12', cap: '#f6c443', pt: 10 },
  { k: 'm', en: 'Mythic', th: 'ในตำนาน', stars: 5, color: '#e0458f', cap: 'rainbow', pt: 30 }
];
const TI = { n: 0, r: 1, e: 2, l: 3, m: 4 };
const RATES = [{ k: 'm', p: 0.5 }, { k: 'l', p: 3 }, { k: 'e', p: 10 }, { k: 'r', p: 26.5 }, { k: 'n', p: 60 }];

/* ท่า: ชื่อ · ชื่อสั้น · ชื่อแบบของแต่ละระดับ (v) · ข้อความการ์ด (f) */
const POSES = [
  { name: 'แมวกวักนอนหลับ', short: 'นอนหลับ',
    v: ['กอดหมอนนอน', 'คืนพระจันทร์', 'หมอนเหรียญทอง', 'ราชันแห่งการนอน', 'หลับบนจันทร์เสี้ยว'],
    f: ['หลับปุ๋ย แต่ใจยังนับเงินอยู่', 'ขออีกห้านาที… เงินไม่หนีไปไหนหรอก', 'กอดหมอนเหรียญ ฝันเห็นแต่เลขเด็ด', 'นอนบนผ้าไหม ตื่นมาก็รวยแล้ว', 'หลับบนจันทร์เสี้ยว ฝันเป็นเงินล้านทั้งจักรวาล'] },
  { name: 'แมวกวักอ่านการ์ตูน', short: 'อ่านการ์ตูน',
    v: ['เล่มแรก', 'ฉากปัง!', 'แว่นหนอนหนังสือ', 'ฉบับทองคำ', 'คัมภีร์ความรวย'],
    f: ['อ่านเพลินจนลืมกวัก', 'ตอนนี้มันส์มาก อย่าเพิ่งเรียก!', '555+ เล่มนี้ขำจนน้ำตาไหล', 'ฉบับพิมพ์ทอง หายากกว่าเงินเก็บ', 'อ่านจบหนึ่งหน้า รวยขึ้นหนึ่งชาติ'] },
  { name: 'แมวกวักกินราเมง', short: 'กินราเมง',
    v: ['ชามแรกของเดือน', 'ร้านราเมงหน้าปากซอย', 'ผ้าคาดหัวสู้ตาย', 'ชามทองฮ่องเต้', 'ราเมงทางช้างเผือก'],
    f: ['ซู้ดดด… อิ่มแล้วค่อยหาเงินต่อ', 'ไข่ยางมะตูมคือความสุขที่จับต้องได้', 'กินให้หมดชาม แรงจะได้มากวักเงิน', 'ชามทองคำ ซดหมดถ้วยได้โชคทั้งปี', 'น้ำซุปเนบิวลา เส้นยาวเท่าทางช้างเผือก'] },
  { name: 'แมวกวักเล่นเกม', short: 'เล่นเกม',
    v: ['เครื่องเกมพกพา', 'คอมโบไม่หยุด', 'หมวกเกมเมอร์', 'เครื่องเกมทองคำ', 'เกมโฮโลแกรมจักรวาล'],
    f: ['อีกด่านเดียวแล้วนอน (โกหก)', 'กดคอมโบติด เหรียญไหลเข้ากระเป๋า', 'แชมป์ประจำกลุ่ม ไม่เคยแพ้ใคร', 'เล่นเกมยังได้เหรียญทองเลย', 'ด่านสุดท้ายของจักรวาล ผ่านด้วยมือเดียว'] },
  { name: 'แมวกวักฟังเพลง', short: 'ฟังเพลง',
    v: ['หูฟังตัวเก่ง', 'เพลย์ลิสต์วันเงินออก', 'ดีเจแว่นดำ', 'หูฟังทองคำ', 'ดีเจดวงดาว'],
    f: ['ฟังเพลงเพราะ ๆ ใจเย็นลงเยอะ', 'เพลงโปรดวนไป เงินเดือนเข้ามา', 'เปิดเพลงมันส์ เงินเต้นเข้าบัญชี', 'ทุกจังหวะเป็นเสียงเหรียญกระทบกัน', 'เปิดเพลงให้ดาวทั้งฟ้าเต้นตาม'] },
  { name: 'แมวกวักยกดัมเบล', short: 'ยกดัมเบล',
    v: ['วันแรกเข้ายิม', 'เหงื่อแห่งความขยัน', 'แชมป์เข็มขัดทอง', 'ดัมเบลทองคำ', 'ดัมเบลดวงดาว'],
    f: ['กล้ามมา เงินก็ต้องมา', 'ยกทีละเซ็ต ออมทีละบาท', 'เข็มขัดแชมป์ หนักกว่ากระเป๋าตังค์', 'ทองทั้งตัว ทองทั้งดัมเบล', 'ยกดาวเคราะห์ได้ทั้งดวง ยังไม่เหนื่อย'] },
  { name: 'แมวกวักทำอาหาร', short: 'ทำอาหาร',
    v: ['ไข่ดาวมือใหม่', 'ไข่เจียวไฟแรง', 'เชฟกะเพราไข่ดาว', 'กระทะทองคำ', 'ผัดดาวตก'],
    f: ['ทำกินเอง ประหยัดไปอีกมื้อ', 'ไฟแรงแบบนี้ ไข่เจียวฟูแน่นอน', 'กะเพราไข่ดาว เมนูกู้ชีพสิ้นเดือน', 'ทอดไข่ในกระทะทอง ไข่ก็กลายเป็นทอง', 'ผัดดาวตกให้ฟ้าทั้งฟ้าอิ่ม'] },
  { name: 'แมวกวักรดน้ำต้นเงิน', short: 'รดน้ำต้นเงิน',
    v: ['ต้นกล้าเหรียญ', 'สวนหลังบ้าน', 'หมวกชาวสวน', 'ต้นทองคำ', 'ต้นไม้หยกสวรรค์'],
    f: ['รดน้ำทุกวัน เดี๋ยวก็ออกดอกออกผล', 'เงินออมก็เหมือนต้นไม้ ต้องรอให้โต', 'ใบเป็นแบงก์ ผลเป็นเหรียญ', 'ต้นนี้ออกผลเป็นทองแท่ง', 'รดด้วยละอองดาว ผลิดอกเป็นโชคลาภ'] },
  { name: 'แมวกวักถ่ายเซลฟี่', short: 'ถ่ายเซลฟี่',
    v: ['รูปแรกของวัน', 'มุมหวาน', 'อินฟลูฯ ตัวท็อป', 'กล้องทองคำ', 'เซลฟี่กับดวงจันทร์'],
    f: ['หล่อแบบนี้ต้องถ่ายเก็บไว้', 'มุมนี้แหละ ใช่เลย!', 'ยอดไลก์เยอะกว่ายอดเงินในบัญชี', 'แฟลชทองคำ ถ่ายทีไรรวยทุกรูป', 'ถ่ายคู่กับจันทร์ ทั้งจักรวาลกดไลก์'] },
  { name: 'แมวกวักนั่งนับเงิน', short: 'นับเงิน',
    v: ['นับแบงก์ย่อย', 'แบงก์พันเรียงหน้า', 'แว่นนักบัญชี', 'กองทองท่วมหัว', 'เงินทองจากฟากฟ้า'],
    f: ['ยี่สิบ ห้าสิบ ร้อย… ครบทุกบาท', 'นับเงินทีไร ยิ้มไม่หุบทุกที', 'จดครบทุกบาท ไม่มีหลุดสักสลึง', 'นับทองจนมือเมื่อย ยังไม่หมดกอง', 'เงินทองหล่นจากฟ้า นับไม่ไหวแล้ว'] }
];

/* ───────── ตัวช่วยวาด ───────── */
const pick = (t, a) => a[Math.min(t, a.length - 1)];
const rnd = seed => { let s = seed % 2147483647 || 7; return () => (s = s * 16807 % 2147483647) / 2147483647; };
const spk = (x, y, k, c, s) => `<path d="M${x} ${y - k}Q${x + k * .18} ${y - k * .18} ${x + k} ${y}Q${x + k * .18} ${y + k * .18} ${x} ${y + k}Q${x - k * .18} ${y + k * .18} ${x - k} ${y}Q${x - k * .18} ${y - k * .18} ${x} ${y - k}Z" fill="${c || '#fff'}" stroke="${s || '#e0a400'}" stroke-width="${(k / 5).toFixed(1)}" stroke-linejoin="round"/>`;
const coin = (x, y, r, c) => `<g><circle cx="${x}" cy="${y}" r="${r}" fill="${c || '#e9b544'}" stroke="${K}" stroke-width="${Math.max(2, r / 5).toFixed(1)}"/><circle cx="${x}" cy="${y}" r="${(r * .62).toFixed(1)}" fill="none" stroke="#b9821f" stroke-width="${(r / 9).toFixed(1)}"/><text x="${x}" y="${(y + r * .38).toFixed(1)}" text-anchor="middle" font-size="${(r * 1.05).toFixed(1)}" font-weight="700" fill="${K}" font-family="Anuphan,sans-serif">฿</text></g>`;
const star5 = (x, y, r, fill, sw) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; d += (i ? 'L' : 'M') + (x + Math.cos(a) * q).toFixed(1) + ' ' + (y + Math.sin(a) * q).toFixed(1); } return `<path d="${d}Z" fill="${fill}" stroke="${K}" stroke-width="${sw || 3}" stroke-linejoin="round"/>`; };
const note = (x, y, c, n, rot, w) => { w = w || 60; const h = w * .5; return `<g transform="translate(${x} ${y}) rotate(${rot || 0})"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="3" fill="${c}" stroke="${K}" stroke-width="3"/><rect x="${-w / 2 + 4}" y="${-h / 2 + 4}" width="${w - 8}" height="${h - 8}" rx="2" fill="none" stroke="rgba(255,255,255,.75)" stroke-width="1.6"/><circle cx="${w * .2}" r="${h * .26}" fill="rgba(255,255,255,.6)"/><text x="${-w * .12}" y="${h * .17}" text-anchor="middle" font-size="${h * .46}" font-weight="700" fill="${K}" font-family="Anuphan,sans-serif">${n}</text></g>`; };
const zzz = (x, y, k, c) => [0, 1, 2].map(i => `<text x="${x + i * 17 * k}" y="${y - i * 16 * k}" font-size="${(28 - i * 7) * k}" font-weight="700" fill="${c || '#3b63c4'}" stroke="#fff" stroke-width="${3.5 * k}" paint-order="stroke" font-family="Anuphan,sans-serif">Z</text>`).join('');
const mnote = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M6 -26 V0 M6 -26 L22 -20 V-12 L6 -18" fill="none" stroke="${K}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 -26 V0 M6 -26 L22 -20 V-12 L6 -18" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="0" cy="1" rx="8" ry="6" transform="rotate(-20)" fill="${c}" stroke="${K}" stroke-width="3.5"/></g>`;
const heart = (x, y, k, c) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 9 C-14 0 -14 -10 -7 -10 C-3 -10 0 -7 0 -4 C0 -7 3 -10 7 -10 C14 -10 14 0 0 9Z" fill="${c || '#ff5d8f'}" stroke="${K}" stroke-width="${(2.6 / k).toFixed(2)}" stroke-linejoin="round"/>`;
const GOLD = '#f2c14e', GOLD2 = '#c98a1e';
const ingot = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-22 -4 C-20 10 -12 14 0 14 C12 14 20 10 22 -4 C16 0 10 0 8 -2 L-8 -2 C-10 0 -16 0 -22 -4Z" fill="${GOLD}" stroke="${K}" stroke-width="3" stroke-linejoin="round"/><ellipse cy="-4" rx="9" ry="8" fill="#f7d466" stroke="${K}" stroke-width="3"/><path d="M-4 -8 q2 -3 6 -3" stroke="#fff8d6" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>`;
const goldbar = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-20 8 L-13 -8 H13 L20 8Z" fill="${GOLD}" stroke="${K}" stroke-width="3" stroke-linejoin="round"/><path d="M-9 -4 H4" stroke="#fff6cf" stroke-width="2.6" stroke-linecap="round"/></g>`;
const planet = (x, y, r, c1, c2, ring) => `<g>${ring ? `<ellipse cx="${x}" cy="${y}" rx="${r * 1.75}" ry="${r * .5}" transform="rotate(-18 ${x} ${y})" fill="none" stroke="${K}" stroke-width="${r / 4.5 + 3}"/><ellipse cx="${x}" cy="${y}" rx="${r * 1.75}" ry="${r * .5}" transform="rotate(-18 ${x} ${y})" fill="none" stroke="${ring}" stroke-width="${r / 4.5}"/>` : ''}<circle cx="${x}" cy="${y}" r="${r}" fill="${c1}" stroke="${K}" stroke-width="${Math.max(2.5, r / 7).toFixed(1)}"/><path d="M${x - r * .8} ${y - r * .15} Q${x} ${y + r * .2} ${x + r * .85} ${y - r * .25}" fill="none" stroke="${c2}" stroke-width="${r / 5}" stroke-linecap="round"/><circle cx="${x - r * .35}" cy="${y - r * .4}" r="${r * .18}" fill="rgba(255,255,255,.6)"/></g>`;

/* ของบนหัว (อยู่ในกลุ่มหัวของแมว) */
const nightcap = (c, brim, pom) => `<g><path d="M86 64 C92 26 140 10 176 36 C194 48 206 70 212 92" fill="${c}" stroke="${K}" stroke-width="5.5" stroke-linejoin="round" stroke-linecap="round"/><path d="M86 64 C92 26 140 10 176 36 C190 46 198 56 202 66 L178 70 Q130 50 86 70Z" fill="${c}"/>
  <path d="M112 30 C132 22 154 24 170 34" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="5" stroke-linecap="round"/>${pom}
  <path d="M80 72 Q128 48 182 68" fill="none" stroke="${K}" stroke-width="20" stroke-linecap="round"/><path d="M80 72 Q128 48 182 68" fill="none" stroke="${brim}" stroke-width="12" stroke-linecap="round"/></g>`;
const glasses = (lens) => `<g><circle cx="108" cy="96" r="15" fill="${lens || 'rgba(210,235,255,.35)'}" stroke="${K}" stroke-width="4.2"/><circle cx="148" cy="96" r="15" fill="${lens || 'rgba(210,235,255,.35)'}" stroke="${K}" stroke-width="4.2"/><path d="M123 95 q5 -3 10 0 M93 92 L78 87 M163 92 L178 87" fill="none" stroke="${K}" stroke-width="4" stroke-linecap="round"/><path d="M100 89 l6 -4 M140 89 l6 -4" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></g>`;
const shades = (dy, fr) => `<g transform="translate(0 ${dy || 0})"><path d="M90 87 H124 V95 Q123 110 107 110 Q92 110 90 95Z M132 87 H166 V95 Q164 110 149 110 Q133 110 132 95Z" fill="#1d1f2b" stroke="${fr || K}" stroke-width="4" stroke-linejoin="round"/><path d="M124 91 H132 M90 89 L76 86 M166 89 L180 86" stroke="${fr || K}" stroke-width="4" stroke-linecap="round"/><path d="M96 92 l8 -2 M138 92 l8 -2" stroke="rgba(255,255,255,.7)" stroke-width="2.6" stroke-linecap="round"/></g>`;
const headband = (c, dot) => `<g><path d="M74 72 Q128 50 182 72" fill="none" stroke="${K}" stroke-width="15" stroke-linecap="round"/><path d="M74 72 Q128 50 182 72" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round"/>${dot ? `<circle cx="128" cy="61" r="6" fill="${dot}" stroke="${K}" stroke-width="2"/>` : ''}<path d="M180 72 l16 -6 l-4 14Z M182 74 l18 8 l-12 6Z" fill="${c}" stroke="${K}" stroke-width="3" stroke-linejoin="round"/></g>`;
const chefhat = (tall, star) => `<g><path d="M88 64 C70 58 66 ${tall ? 14 : 30} 88 ${tall ? 10 : 24} C90 ${tall ? -14 : 4} 116 ${tall ? -22 : -4} 128 ${tall ? -6 : 10} C142 ${tall ? -22 : -4} 168 ${tall ? -14 : 4} 168 ${tall ? 10 : 24} C190 ${tall ? 14 : 30} 186 58 168 64Z" fill="#fff" stroke="${K}" stroke-width="5.5" stroke-linejoin="round"/>
  <path d="M104 ${tall ? 14 : 28} q4 12 2 26 M150 ${tall ? 14 : 28} q-4 12 -2 26" fill="none" stroke="#dcd6ca" stroke-width="3" stroke-linecap="round"/>
  <rect x="86" y="52" width="84" height="20" rx="5" fill="#fff" stroke="${K}" stroke-width="5"/><path d="M106 55 v14 M128 55 v14 M150 55 v14" stroke="#dcd6ca" stroke-width="3"/>${star || ''}</g>`;
const strawhat = (band) => `<g><path d="M88 60 Q88 20 128 18 Q168 20 168 60Z" fill="#efcf7a" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><path d="M89 50 Q128 44 167 50 L168 60 Q128 54 88 60Z" fill="${band}" stroke="${K}" stroke-width="3"/>
  <ellipse cx="128" cy="62" rx="84" ry="15" fill="#efcf7a" stroke="${K}" stroke-width="5"/><path d="M60 62 Q128 72 196 62" fill="none" stroke="#c9a24a" stroke-width="2.4"/><path d="M98 30 q12 -6 26 -6" stroke="#fff3c4" stroke-width="3.5" fill="none" stroke-linecap="round"/></g>`;
const cap = (c) => `<g><path d="M78 66 Q82 22 128 20 Q174 22 178 66Z" fill="${c}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><path d="M128 20 V64 M102 26 Q96 44 96 64 M154 26 Q160 44 160 64" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="2.4"/><circle cx="128" cy="20" r="5" fill="${c}" stroke="${K}" stroke-width="3"/>
  <path d="M74 66 Q128 56 182 66 Q190 74 176 78 Q128 70 80 78 Q66 74 74 66Z" fill="${c}" stroke="${K}" stroke-width="4.5" stroke-linejoin="round"/><text x="128" y="52" text-anchor="middle" font-size="18" font-weight="700" fill="#fff" font-family="Anuphan,sans-serif">฿</text></g>`;
const phones = (band, cup, cup2) => `<g><path d="M74 96 C62 14 194 14 182 96" fill="none" stroke="${K}" stroke-width="14" stroke-linecap="round"/><path d="M74 96 C62 14 194 14 182 96" fill="none" stroke="${band}" stroke-width="7" stroke-linecap="round"/>
  <rect x="56" y="74" width="28" height="48" rx="13" fill="${cup}" stroke="${K}" stroke-width="5"/><rect x="172" y="74" width="28" height="48" rx="13" fill="${cup}" stroke="${K}" stroke-width="5"/>
  <path d="M63 86 v24 M193 86 v24" stroke="${cup2 || 'rgba(255,255,255,.45)'}" stroke-width="4" stroke-linecap="round"/></g>`;

/* ───────── ฉากหลังตามระดับ ───────── */
const THEME = [   // [r1, r2, e1, e2] ไล่สีพื้นหลังของ Rare / Epic
  ['#2a3a78', '#5266b8', '#2b1d63', '#6a3fb0'],
  ['#cfe8ff', '#8fc3f2', '#ffd9ec', '#c79bf0'],
  ['#ffd9a8', '#f29a5a', '#ffd0c4', '#e0533f'],
  ['#c6f3e6', '#56c2a6', '#3b2a7a', '#d25bd6'],
  ['#e5d4ff', '#a27be6', '#1f2348', '#d43f9f'],
  ['#dceeff', '#9cc6ec', '#ffe0b8', '#ef7b3f'],
  ['#dff5ec', '#a3dcc6', '#fff0c8', '#f0a33a'],
  ['#d6f0ff', '#8fd0f5', '#e9f7d0', '#8fcf5a'],
  ['#ffe0ec', '#f79bbd', '#ffe3f7', '#b07ae8'],
  ['#dcf3dd', '#7fcf8a', '#e9f6d8', '#3fa65a']
];
function bgLayer(p, t, u, vb) {
  const [x, y, w, h] = vb, cx = 128, cy = 130, R = rnd(p * 97 + t * 13 + 5);
  const rect = f => `<rect x="${x - 2}" y="${y - 2}" width="${w + 4}" height="${h + 4}" fill="${f}"/>`;
  if (t === 0) return `<defs><radialGradient id="${u}b" cx="50%" cy="42%" r="70%"><stop offset="0" stop-color="#fffdf7"/><stop offset="1" stop-color="#ece4d2"/></radialGradient></defs>${rect(`url(#${u}b)`)}
    ${Array.from({ length: 18 }, () => `<circle cx="${(x + R() * w).toFixed(0)}" cy="${(y + R() * h).toFixed(0)}" r="${(2 + R() * 3).toFixed(1)}" fill="#d9cfb9" opacity=".55"/>`).join('')}`;
  if (t === 3) {
    const rays = Array.from({ length: 24 }, (_, i) => { const a0 = (i * 15 - 3.5) * Math.PI / 180, a1 = (i * 15 + 3.5) * Math.PI / 180, L = 420; return `<path d="M${cx} ${cy}L${(cx + Math.cos(a0) * L).toFixed(0)} ${(cy + Math.sin(a0) * L).toFixed(0)}L${(cx + Math.cos(a1) * L).toFixed(0)} ${(cy + Math.sin(a1) * L).toFixed(0)}Z" fill="#fff6c8" opacity="${i % 2 ? .35 : .6}"/>`; }).join('');
    return `<defs><radialGradient id="${u}b" cx="${((cx - x) / w * 100).toFixed(0)}%" cy="${((cy - y) / h * 100).toFixed(0)}%" r="75%"><stop offset="0" stop-color="#fff6cf"/><stop offset=".45" stop-color="#f6c443"/><stop offset="1" stop-color="#b8700c"/></radialGradient></defs>${rect(`url(#${u}b)`)}<g class="mkr-rays">${rays}</g>
      <circle cx="${cx}" cy="${cy}" r="96" fill="#fff8dc" opacity=".45"/>`;
  }
  if (t === 4) {
    const stars = Array.from({ length: 46 }, () => { const sx = x + R() * w, sy = y + R() * h, r = .8 + R() * 1.8; return `<circle cx="${sx.toFixed(0)}" cy="${sy.toFixed(0)}" r="${r.toFixed(1)}" fill="#fff" opacity="${(.45 + R() * .55).toFixed(2)}"/>`; }).join('');
    return `<defs><radialGradient id="${u}b" cx="50%" cy="38%" r="80%"><stop offset="0" stop-color="#5a2f9e"/><stop offset=".55" stop-color="#21135a"/><stop offset="1" stop-color="#090520"/></radialGradient>
      <radialGradient id="${u}n1"><stop offset="0" stop-color="#ff6fd8" stop-opacity=".55"/><stop offset="1" stop-color="#ff6fd8" stop-opacity="0"/></radialGradient>
      <radialGradient id="${u}n2"><stop offset="0" stop-color="#4fe3ff" stop-opacity=".45"/><stop offset="1" stop-color="#4fe3ff" stop-opacity="0"/></radialGradient></defs>${rect(`url(#${u}b)`)}
      <ellipse cx="${x + w * .2}" cy="${y + h * .3}" rx="${w * .38}" ry="${h * .22}" fill="url(#${u}n1)"/><ellipse cx="${x + w * .82}" cy="${y + h * .62}" rx="${w * .36}" ry="${h * .26}" fill="url(#${u}n2)"/>
      <ellipse cx="${x + w * .6}" cy="${y + h * .12}" rx="${w * .3}" ry="${h * .12}" fill="url(#${u}n1)" opacity=".6"/>${stars}
      ${spk(x + w * .1, y + h * .1, 7, '#fff', '#ffe08a')}${spk(x + w * .92, y + h * .2, 6, '#fff', '#9fe8ff')}${spk(x + w * .08, y + h * .78, 5, '#fff', '#ffb3ec')}`;
  }
  const th = THEME[p], c1 = th[t === 1 ? 0 : 2], c2 = th[t === 1 ? 1 : 3];
  let deco = '';
  const ink = t === 2 ? 'rgba(255,255,255,.22)' : 'rgba(255,255,255,.5)';
  switch (p) {
    case 0: deco = `<path d="M30 -6 a30 30 0 1 0 22 50 a24 24 0 1 1 -22 -50Z" transform="translate(-36 -24)" fill="#ffe9a8" stroke="${K}" stroke-width="3"/>` + Array.from({ length: 12 }, () => spk((x + R() * w).toFixed(0) * 1, (y + R() * h * .6).toFixed(0) * 1, 3 + R() * 4, '#fff', 'rgba(255,255,255,.4)')).join(''); break;
    case 1: for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) deco += `<circle cx="${x + 12 + i * 38 + (j % 2) * 19}" cy="${y + 12 + j * 34}" r="${4 + (j % 3)}" fill="${ink}"/>`; break;
    case 2: deco = `<path d="M${x} ${y} H${x + w} V${y + 40} H${x}Z" fill="${t === 1 ? '#3a4a8a' : '#2b1d14'}"/>` + [0, 1, 2].map(i => `<path d="M${x + i * w / 3 + 4} ${y + 30} h${w / 3 - 8} v34 q-${w / 6 - 4} 10 -${w / 3 - 8} 0Z" fill="${t === 1 ? '#3a4a8a' : '#8f1f1f'}" stroke="${K}" stroke-width="2.5"/>`).join('') + `<text x="${x + w / 2}" y="${y + 56}" text-anchor="middle" font-size="20" font-weight="700" fill="#fff" font-family="Anuphan,sans-serif">ราเมง</text>` + (t === 2 ? [x + 22, x + w - 22].map(lx => `<g><path d="M${lx} ${y + 70} v8" stroke="${K}" stroke-width="2"/><ellipse cx="${lx}" cy="${y + 96}" rx="15" ry="19" fill="#e8503a" stroke="${K}" stroke-width="3"/><path d="M${lx - 14} ${y + 96} h28" stroke="#ffd36e" stroke-width="2"/></g>`).join('') : ''); break;
    case 3: deco = Array.from({ length: 22 }, () => { const s = 6 + Math.floor(R() * 3) * 5; return `<rect x="${(x + R() * w).toFixed(0)}" y="${(y + R() * h).toFixed(0)}" width="${s}" height="${s}" fill="${ink}"/>`; }).join('') + (t === 2 ? `<path d="${Array.from({ length: 9 }, (_, i) => `M${x} ${y + h * .55 + i * i * 4} H${x + w}`).join(' ')} ${Array.from({ length: 13 }, (_, i) => `M${cx + (i - 6) * 14} ${y + h * .55} L${cx + (i - 6) * 70} ${y + h}`).join(' ')}" stroke="#ff8af0" stroke-opacity=".45" stroke-width="2" fill="none"/>` : ''); break;
    case 4: deco = Array.from({ length: 16 }, (_, i) => { const hh = 30 + R() * 110; return `<rect x="${x + 6 + i * (w / 16)}" y="${y + h - hh}" width="${w / 16 - 6}" height="${hh}" rx="3" fill="${ink}"/>`; }).join(''); break;
    case 5: deco = Array.from({ length: 8 }, (_, i) => `<rect x="${x + i * w / 8}" y="${y}" width="${w / 16}" height="${h}" fill="${ink}" opacity=".5"/>`).join('') + `<path d="M${x} ${y + h * .78} H${x + w}" stroke="${ink}" stroke-width="6"/>`; break;
    case 6: for (let i = 0; i < 10; i++) for (let j = 0; j < 9; j++) deco += `<rect x="${x + i * 36 + 2}" y="${y + j * 36 + 2}" width="32" height="32" rx="4" fill="${ink}" opacity="${(i + j) % 2 ? .55 : .9}"/>`; break;
    case 7: deco = `<circle cx="${x + 44}" cy="${y + 50}" r="26" fill="#ffe27a" stroke="${K}" stroke-width="3"/><path d="M${x} ${y + h - 40} Q${x + w * .3} ${y + h - 70} ${x + w * .6} ${y + h - 48} T${x + w} ${y + h - 56} V${y + h} H${x}Z" fill="${t === 1 ? '#7fcf6a' : '#6ab04c'}" stroke="${K}" stroke-width="3"/>` + (t === 2 ? `<path d="M${x + w * .55} ${y + 40} q20 -16 40 0 q20 -16 40 0" fill="#fff" stroke="${K}" stroke-width="3" opacity=".9"/>` : ''); break;
    case 8: deco = Array.from({ length: 10 }, () => heart((x + R() * w).toFixed(0) * 1, (y + R() * h).toFixed(0) * 1, .8 + R() * 1.1, ink)).join('').replace(new RegExp(`stroke="${K}"`, 'g'), 'stroke="none"'); break;
    case 9: deco = Array.from({ length: 14 }, () => `<text x="${(x + R() * w).toFixed(0)}" y="${(y + R() * h).toFixed(0)}" font-size="${(18 + R() * 18).toFixed(0)}" font-weight="700" fill="${ink}" font-family="Anuphan,sans-serif" transform="rotate(${(R() * 40 - 20).toFixed(0)})">฿</text>`).join(''); break;
  }
  const beams = t === 2 ? `<path d="M${x + w * .1} ${y} L${x + w * .3} ${y} L${x + w * .7} ${y + h} L${x + w * .45} ${y + h}Z M${x + w * .6} ${y} L${x + w * .68} ${y} L${x + w * .98} ${y + h} L${x + w * .88} ${y + h}Z" fill="#fff" opacity=".16"/>` : '';
  return `<defs><linearGradient id="${u}b" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>${rect(`url(#${u}b)`)}${deco}${beams}
    <ellipse cx="${cx}" cy="${cy + 10}" rx="118" ry="112" fill="#fff" opacity="${t === 1 ? .22 : .14}"/>`;
}

/* ───────── 10 ท่า · คืน {x0, w, back, front, cat, tuft} ───────── */
const SURF = ['#9aa3aa', '#4aa3ff', '#8a4dff', GOLD, '#7b5cff'];
const POSE = [
  /* 0 นอนหลับ: กอดหมอน หมวกนอน ผ้าห่ม */
  t => {
    const pom = pick(t, [`<circle cx="212" cy="96" r="11" fill="#fff" stroke="${K}" stroke-width="4.5"/>`, `<circle cx="212" cy="96" r="11" fill="#fff" stroke="${K}" stroke-width="4.5"/>`, coin(212, 96, 13), coin(212, 96, 13, '#ffd75e'), star5(212, 96, 15, '#ffe27a', 3.5)]);
    const hat = pick(t, [nightcap('#5b7fd6', '#fff', pom), nightcap('#3d5bb8', '#fff', pom), nightcap('#6a3fb0', '#ffe08a', pom), nightcap('#c0392b', GOLD, pom), nightcap('#2a1b5e', '#d9c8ff', pom)])
      + (t === 4 ? [[110, 34], [150, 26], [176, 48]].map(([a, b]) => spk(a, b, 5, '#ffe9a8', '#ffe9a8')).join('') : '')
      + (t === 3 ? `<path d="M112 22 l6 -16 8 10 6 -14 6 14 8 -10 4 16Z" fill="${GOLD}" stroke="${K}" stroke-width="3.5" stroke-linejoin="round" transform="rotate(14 128 14)"/>` : '');
    const pillow = c => `<path d="M68 166 Q128 154 188 166 Q196 192 188 218 Q128 228 68 218 Q60 192 68 166Z" fill="${c}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><path d="M78 172 Q128 164 178 172" fill="none" stroke="rgba(255,255,255,.6)" stroke-width="4" stroke-linecap="round"/><path d="M78 176 Q128 168 178 176 Q184 192 178 210 Q128 219 78 210 Q72 192 78 176Z" fill="none" stroke="rgba(28,31,28,.28)" stroke-width="2" stroke-dasharray="5 4"/><path d="M68 166 l-7 -6 M188 166 l7 -6 M68 218 l-7 5 M188 218 l7 5" stroke="${K}" stroke-width="4" stroke-linecap="round"/>`;
    const hold = pick(t, [
      pillow('#f4f1ea') + heart(128, 194, 1.5, '#f6a5b8'),
      pillow('#cfe0ff') + [[96, 184], [128, 198], [158, 180], [142, 210], [108, 208]].map(([a, b]) => star5(a, b, 6, '#ffe27a', 1.8)).join(''),
      `<ellipse cx="128" cy="192" rx="58" ry="32" fill="#e9b544" stroke="${K}" stroke-width="5"/><ellipse cx="128" cy="192" rx="44" ry="22" fill="none" stroke="#b9821f" stroke-width="3"/><text x="128" y="204" text-anchor="middle" font-size="34" font-weight="700" fill="${K}" font-family="Anuphan,sans-serif">฿</text><path d="M86 178 q10 -8 24 -10" stroke="#fff3c4" stroke-width="4" fill="none" stroke-linecap="round"/>`,
      pillow('#c0392b') + `<path d="M80 174 Q128 166 176 174 M80 210 Q128 218 176 210" fill="none" stroke="${GOLD}" stroke-width="3.5"/>` + [[66, 166], [190, 166], [66, 218], [190, 218]].map(([a, b]) => `<path d="M${a} ${b} l${a < 128 ? -8 : 8} ${b < 190 ? -6 : 8}" stroke="${GOLD}" stroke-width="5" stroke-linecap="round"/><circle cx="${a}" cy="${b}" r="4.5" fill="${GOLD}" stroke="${K}" stroke-width="2"/>`).join(''),
      star5(128, 192, 46, '#ffe27a', 5) + `<path d="M112 186 q4 4 8 0 M136 186 q4 4 8 0" fill="none" stroke="${K}" stroke-width="3" stroke-linecap="round"/><path d="M122 198 q6 5 12 0" fill="none" stroke="${K}" stroke-width="3" stroke-linecap="round"/>`
    ]);
    const blanket = c => `<path d="M-80 232 C0 220 70 240 128 230 C190 220 240 240 320 226 L320 300 L-80 300Z" fill="${c}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>`;
    const front = pick(t, [
      blanket('#a9c6f0') + `<path d="M-40 246 l20 -6 M40 244 l20 -4 M200 244 l20 -6" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/>`,
      blanket('#5b7fd6') + [[-20, 244], [60, 242], [180, 238], [250, 240]].map(([a, b]) => star5(a, b, 6, '#ffe27a', 1.8)).join('') + `<g transform="translate(-14 196)"><path d="M-14 -14 l-6 -6 M14 -14 l6 -6" stroke="${K}" stroke-width="5" stroke-linecap="round"/><circle r="20" fill="#e8503a" stroke="${K}" stroke-width="4"/><circle r="14" fill="#fff" stroke="${K}" stroke-width="2.5"/><path d="M0 -9 V0 L6 4" stroke="${K}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M-12 20 l-4 6 M12 20 l4 6" stroke="${K}" stroke-width="4" stroke-linecap="round"/></g>`,
      blanket('#7b4fc9') + [-40, 20, 80, 140, 200, 260].map((a, i) => coin(a, 246 + (i % 2) * 4, 7)).join(''),
      blanket('#9c1f1f') + `<path d="M-80 238 C0 226 70 246 128 236 C190 226 240 246 320 232" fill="none" stroke="${GOLD}" stroke-width="5"/>`,
      `<path d="M-80 236 q20 -26 50 -10 q14 -26 46 -8 q18 -22 48 -2 q24 -24 54 0 q22 -20 50 0 q24 -24 52 -4 q24 -16 40 6 L320 300 L-80 300Z" fill="#f3ecff" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><path d="M-40 250 q20 -10 40 0 M100 252 q24 -10 48 0 M220 250 q20 -8 40 0" fill="none" stroke="#c9b8f2" stroke-width="4" stroke-linecap="round"/>`
    ]) + zzz(214, 44, .9, t === 4 ? '#ffe27a' : t === 3 ? '#8a4b00' : '#3b63c4');
    const back = t === 4 ? `<path d="M128 -26 a134 134 0 1 0 104 218 a108 108 0 1 1 -104 -218Z" fill="#ffe9a8" stroke="#ffd36e" stroke-width="4" opacity=".95"/>` : '';
    return { x0: -37, w: 330, cat: { face: 'sleep', hat, held: `<!--m:palm2--><g>${hold}</g>` }, back, front };
  },
  /* 1 อ่านการ์ตูน: สองมือถือหนังสือ */
  t => {
    const cv = pick(t, ['#e8503a', '#ffd43b', '#7b4fc9', GOLD, '#2a1b5e']);
    let cover = `<rect x="72" y="146" width="112" height="72" rx="4" fill="${cv}" stroke="${K}" stroke-width="5"/><path d="M80 148 V216" stroke="rgba(0,0,0,.22)" stroke-width="6"/>`;
    if (t === 0) cover += `<rect x="88" y="154" width="86" height="18" rx="3" fill="#fff" stroke="${K}" stroke-width="3"/><text x="131" y="168" text-anchor="middle" font-size="13" font-weight="700" fill="${K}" font-family="Anuphan,sans-serif">การ์ตูน</text><circle cx="131" cy="196" r="13" fill="#fff" stroke="${K}" stroke-width="3"/><path d="M125 194 v1 M137 194 v1 M126 200 q5 4 10 0" stroke="${K}" stroke-width="3" stroke-linecap="round" fill="none"/>`;
    if (t === 1) cover += `<path d="M131 168 l7 12 14 -6 -4 14 14 6 -14 6 4 14 -14 -6 -7 12 -7 -12 -14 6 4 -14 -14 -6 14 -6 -4 -14 14 6Z" fill="#fff" stroke="${K}" stroke-width="3" stroke-linejoin="round"/><text x="131" y="198" text-anchor="middle" font-size="15" font-weight="700" fill="#e8503a" font-family="Anuphan,sans-serif">ปัง!</text><text x="131" y="162" text-anchor="middle" font-size="11" font-weight="700" fill="${K}" font-family="Anuphan,sans-serif">การ์ตูนแมว</text>`;
    if (t === 2) cover += `<text x="131" y="166" text-anchor="middle" font-size="12" font-weight="700" fill="#fff" font-family="Anuphan,sans-serif">การ์ตูน ภาค 2</text><circle cx="131" cy="194" r="16" fill="#ffd43b" stroke="${K}" stroke-width="3"/><text x="131" y="200" text-anchor="middle" font-size="16" font-weight="700" fill="${K}" font-family="Anuphan,sans-serif">฿</text>`;
    if (t === 3) cover += `<rect x="86" y="152" width="90" height="60" rx="4" fill="none" stroke="#fff3c4" stroke-width="3"/><path d="M131 176 l11 10 -11 16 -11 -16Z" fill="#7fdcff" stroke="${K}" stroke-width="3" stroke-linejoin="round"/><text x="131" y="167" text-anchor="middle" font-size="12" font-weight="700" fill="#8a4b00" font-family="Anuphan,sans-serif">ฉบับทอง</text>`;
    if (t === 4) cover += `<circle cx="131" cy="182" r="22" fill="none" stroke="#ffe08a" stroke-width="3"/><circle cx="131" cy="182" r="15" fill="none" stroke="#ffe08a" stroke-width="2" stroke-dasharray="4 4"/><text x="131" y="190" text-anchor="middle" font-size="22" font-weight="700" fill="#ffe08a" font-family="Anuphan,sans-serif">฿</text>${[[76, 150], [180, 150], [76, 214], [180, 214]].map(([a, b]) => `<path d="M${a} ${b} l${a < 128 ? 12 : -12} 0 M${a} ${b} l0 ${b < 180 ? 12 : -12}" stroke="${GOLD}" stroke-width="5" stroke-linecap="round"/>`).join('')}`;
    const book = `<g transform="rotate(-4 128 186)"><path d="M74 214 H184 V222 H74Z" fill="#fff" stroke="${K}" stroke-width="3.5"/>${cover}</g>`;
    const hat = t === 2 ? glasses() : '';
    let front = '', back = '';
    if (t === 1) front = `<g transform="translate(-10 210) rotate(-10)"><path d="M-24 -30 L24 -30 L20 30 L-20 30Z" fill="#ffd43b" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><path d="M-24 -30 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6 l6 6" fill="#ffd43b" stroke="${K}" stroke-width="3"/><text y="6" text-anchor="middle" font-size="13" font-weight="700" fill="#e8503a" font-family="Anuphan,sans-serif">ขนม</text><ellipse cx="0" cy="-36" rx="8" ry="5" fill="#ffc94a" stroke="${K}" stroke-width="2.5"/></g>`;
    if (t === 2) front = `<g><path d="M196 22 h76 a12 12 0 0 1 12 12 v26 a12 12 0 0 1 -12 12 h-48 l-14 14 v-14 h-14 a12 12 0 0 1 -12 -12 v-26 a12 12 0 0 1 12 -12Z" fill="#fff" stroke="${K}" stroke-width="4"/><text x="234" y="56" text-anchor="middle" font-size="22" font-weight="700" fill="#e0458f" font-family="Anuphan,sans-serif">555+</text></g>` + [0, 1, 2].map(i => `<rect x="-30" y="${226 - i * 14}" width="58" height="14" rx="2" fill="${['#e8503a', '#3fa65a', '#4aa3ff'][i]}" stroke="${K}" stroke-width="3" transform="rotate(${i * 3 - 3} 0 ${232 - i * 14})"/>`).join('');
    if (t === 4) front = `<g>${['฿', '✦', '฿', '✧', '฿'].map((s, i) => `<text x="${80 + i * 24}" y="${118 - (i % 2) * 22}" text-anchor="middle" font-size="${16 + (i % 2) * 4}" font-weight="700" fill="#ffe08a" stroke="#7b5cff" stroke-width="3" paint-order="stroke" font-family="Anuphan,sans-serif" opacity=".95">${s}</text>`).join('')}</g>`;
    if (t === 4) back = `<ellipse cx="128" cy="160" rx="80" ry="54" fill="#ffe08a" opacity=".25"/>`;
    return { x0: -37, w: 330, cat: { face: 'cheer', hat, held: `<!--m:palm2--><g>${book}</g>` }, back, front, tuft: t === 3 };
  },
  /* 2 กินราเมง: ชามสองมือ ซดเส้น */
  t => {
    const bowl = pick(t, ['#fbfbf8', '#e8503a', '#24262b', GOLD, '#2a1b5e']), band = pick(t, ['#4aa3ff', '#fff', GOLD, '#c0392b', '#ffe08a']);
    const soup = pick(t, ['#f2c879', '#e9a24a', '#d98a3a', '#f6d77a', `url(#S)`]);
    const noodle = t === 4 ? '#9ff3ff' : t === 3 ? '#fff0a8' : '#ffe08a';
    const top = t === 0 ? `<path d="M104 182 h8 M120 184 h6 M140 180 h8" stroke="#3fa65a" stroke-width="5" stroke-linecap="round"/>`
      : t === 4 ? planet(106, 180, 11, '#ff8ad6', '#c04fa0', '#ffe08a') + spk(152, 180, 7, '#fff', '#9ff3ff')
      : `<ellipse cx="104" cy="181" rx="13" ry="9" fill="#fff" stroke="${K}" stroke-width="3"/><circle cx="104" cy="181" r="5.5" fill="${t === 3 ? GOLD : '#ffb21e'}"/><circle cx="148" cy="182" r="9" fill="#fff" stroke="${K}" stroke-width="3"/><path d="M144 182 q4 -5 8 0 q-4 4 -6 0" fill="none" stroke="#ff7fa0" stroke-width="2.4"/><rect x="160" y="160" width="14" height="24" rx="2" fill="#244a2f" stroke="${K}" stroke-width="3" transform="rotate(12 167 172)"/>`;
    const sticks = `<path d="M150 186 L214 116 M160 188 L224 124" stroke="${K}" stroke-width="8" stroke-linecap="round"/><path d="M150 186 L214 116 M160 188 L224 124" stroke="${t === 3 ? GOLD : t === 4 ? '#d9c8ff' : '#b98a5a'}" stroke-width="4" stroke-linecap="round"/>`;
    const slurp = `<path d="M123 124 C118 140 132 150 120 182 M131 124 C136 142 122 154 132 182" fill="none" stroke="${K}" stroke-width="8" stroke-linecap="round"/><path d="M123 124 C118 140 132 150 120 182 M131 124 C136 142 122 154 132 182" fill="none" stroke="${noodle}" stroke-width="4" stroke-linecap="round"/>`;
    const steam = t === 4 ? [spk(80, 150, 5, '#fff', '#9ff3ff'), spk(178, 146, 6, '#fff', '#ffb3ec'), spk(90, 128, 4, '#fff', '#ffe08a')].join('')
      : `<path d="M86 170 q-8 -12 0 -22 q8 -10 0 -22 M176 170 q8 -12 0 -22 q-8 -10 0 -22" fill="none" stroke="rgba(255,255,255,.9)" stroke-width="5" stroke-linecap="round"/><path d="M86 170 q-8 -12 0 -22 q8 -10 0 -22 M176 170 q8 -12 0 -22 q-8 -10 0 -22" fill="none" stroke="#b9c2c9" stroke-width="2" stroke-linecap="round" stroke-dasharray="3 5"/>`;
    const grad = t === 4 ? `<defs><linearGradient id="S" x1="0" x2="1"><stop offset="0" stop-color="#ff6fd8"/><stop offset=".5" stop-color="#7b5cff"/><stop offset="1" stop-color="#4fe3ff"/></linearGradient></defs>` : '';
    const held = `<!--m:palm2--><g>${grad}${sticks}<ellipse cx="128" cy="184" rx="58" ry="13" fill="${soup}" stroke="${K}" stroke-width="4"/>
      <path d="M84 184 q8 -6 16 0 t16 0 t16 0 t16 0 t16 0 t8 -2" fill="none" stroke="${noodle}" stroke-width="3.5" stroke-linecap="round"/>${top}
      <path d="M70 184 Q72 228 128 230 Q184 228 186 184 Q128 200 70 184Z" fill="${bowl}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>
      <path d="M76 202 Q128 216 180 202" fill="none" stroke="${band}" stroke-width="5"/>${t === 4 ? [[96, 214], [128, 222], [160, 214], [112, 206], [146, 208]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="1.8" fill="#fff"/>`).join('') : ''}
      ${slurp}${steam}</g>`;
    const hat = t === 2 ? headband('#fff', '#e8503a') : '';
    let front = t === 1 || t === 2 ? `<text x="204" y="66" font-size="21" font-weight="700" fill="${t === 1 ? '#e8503a' : '#fff'}" stroke="${K}" stroke-width="4" paint-order="stroke" font-family="Anuphan,sans-serif" transform="rotate(8 204 66)">ซู้ดด!</text>` : '';
    if (t === 2) front += `<g transform="translate(-6 222)"><ellipse rx="34" ry="12" fill="#fff" stroke="${K}" stroke-width="4"/>${[-14, 0, 14].map(a => `<path d="M${a - 9} 0 q9 -14 18 0 q-9 6 -18 0Z" fill="#f2d39a" stroke="${K}" stroke-width="2.5"/>`).join('')}</g>`;
    return { x0: -37, w: 330, cat: { face: 'cheer', hat, held }, front, tuft: t === 3 };
  },
  /* 3 เล่นเกม: เครื่องเกมสองมือ */
  t => {
    const body = pick(t, ['#b8c0c6', '#2fb39a', '#7b4fc9', GOLD, '#2a1b5e']);
    const scr = pick(t, ['#bfe3c0', '#c8f5ff', '#ffd6f5', '#fff3c4', '#1c1145']);
    const game = t === 3 ? coin(128, 204, 11) : t === 4 ? planet(128, 204, 9, '#ff8ad6', '#c04fa0', '#9ff3ff') + spk(112, 196, 3, '#fff', '#fff') + spk(146, 212, 3, '#fff', '#fff')
      : `<rect x="106" y="214" width="44" height="6" fill="#3fa65a"/><rect x="${t ? 136 : 114}" y="200" width="10" height="10" fill="#e8503a"/><rect x="118" y="194" width="8" height="8" fill="${K}"/><path d="M104 192 h12" stroke="#e8503a" stroke-width="3"/>`;
    const held = `<!--m:fist2--><g><rect x="70" y="168" width="22" height="10" rx="4" fill="${body}" stroke="${K}" stroke-width="3.5"/><rect x="164" y="168" width="22" height="10" rx="4" fill="${body}" stroke="${K}" stroke-width="3.5"/>
      <rect x="60" y="176" width="136" height="56" rx="24" fill="${body}" stroke="${K}" stroke-width="5"/><rect x="98" y="183" width="60" height="42" rx="5" fill="#1d2430" stroke="${K}" stroke-width="3"/>
      <rect x="102" y="187" width="52" height="34" rx="2" fill="${scr}"/>${game}<path d="M104 189 l10 0" stroke="rgba(255,255,255,.7)" stroke-width="2"/></g>`;
    const hat = t === 2 ? cap('#e8503a') : '';
    let front = '', back = '';
    if (t === 1) front = `<text x="192" y="40" font-size="22" font-weight="700" fill="#ffe27a" stroke="${K}" stroke-width="4.5" paint-order="stroke" font-family="Anuphan,sans-serif" transform="rotate(10 192 40)">คอมโบ!</text>` + [[-22, 60], [-4, 36]].map(([a, b]) => `<path d="M${a} ${b} h6 v-6 h6 v6 h6 v6 h-6 v6 h-6 v-6 h-6Z" fill="#ff5d8f" stroke="${K}" stroke-width="2"/>`).join('');
    if (t === 2) front = `<g transform="translate(-14 214)"><path d="M-18 -26 H18 V-8 Q18 8 0 8 Q-18 8 -18 -8Z" fill="${GOLD}" stroke="${K}" stroke-width="4"/><path d="M-18 -20 q-12 0 -10 10 q2 8 10 6 M18 -20 q12 0 10 10 q-2 8 -10 6" fill="none" stroke="${K}" stroke-width="3.5"/><rect x="-6" y="8" width="12" height="10" fill="${GOLD2}" stroke="${K}" stroke-width="3"/><rect x="-16" y="18" width="32" height="10" rx="2" fill="#7a5230" stroke="${K}" stroke-width="3"/><text y="-6" text-anchor="middle" font-size="12" font-weight="700" fill="${K}" font-family="Anuphan,sans-serif">1</text></g><text x="196" y="40" font-size="24" font-weight="700" fill="#fff" stroke="${K}" stroke-width="4.5" paint-order="stroke" font-family="Anuphan,sans-serif" transform="rotate(10 196 40)">ชนะ!</text>`;
    if (t === 4) back = `<path d="M8 54 L62 -18 L120 6Z" fill="#9ff3ff" opacity=".18"/>` + `<g opacity=".95">${planet(30, 2, 22, '#7b5cff', '#c8b6ff', '#9ff3ff')}</g>` + `<path d="M104 186 L20 40 M152 186 L60 -10" stroke="#9ff3ff" stroke-width="2" stroke-dasharray="4 6" opacity=".7"/>`;
    return { x0: -37, w: 330, cat: { face: 'grin', hat, held }, back, front, tuft: t === 3 };
  },
  /* 4 ฟังเพลง: หูฟัง มือขวาถือมือถือ */
  t => {
    const hp = pick(t, [['#8d949b', '#c9ced1'], ['#ff6f91', '#ffd0dc'], ['#1d1f2b', GOLD], [GOLD, '#fff3c4'], ['#d9c8ff', '#7b5cff']]);
    let hat = phones(hp[0], hp[1]);
    if (t === 4) hat = phones('#d9c8ff', '#7b5cff', '#ffe08a') + planet(70, 98, 9, '#ff8ad6', '#c04fa0', '#ffe08a') + planet(186, 98, 9, '#4fe3ff', '#1f9ac0', '#ffe08a');
    if (t === 2) hat += shades();
    const phoneC = pick(t, ['', '#2f3542', '#1d1f2b', GOLD, '#2a1b5e']);
    const held = t === 0 ? '' : `<!--m:grip--><g><path d="M208 150 C204 128 196 120 186 116" fill="none" stroke="${K}" stroke-width="3"/><rect x="192" y="146" width="30" height="58" rx="6" fill="${phoneC}" stroke="${K}" stroke-width="4.5"/><rect x="197" y="152" width="20" height="38" rx="2" fill="${t === 3 ? '#fff3c4' : t === 4 ? '#ff8ad6' : '#ffd0dc'}"/><path d="M203 178 v-16 l9 -3 v14" fill="none" stroke="${K}" stroke-width="2.6"/><circle cx="201" cy="178" r="3" fill="${K}"/><circle cx="210" cy="174" r="3" fill="${K}"/></g>`;
    const nc = pick(t, ['#3a3f45', '#ff6f91', '#ff8af0', GOLD, '#ffe08a']);
    let front = mnote(-22, 96, .9, nc) + mnote(214, 44, .9, nc) + (t ? mnote(244, 16, .75, nc) : '');
    let back = '';
    if (t === 4) back = `<path d="${[0, 1, 2].map(i => `M-60 ${60 + i * 26} q40 -30 80 0 t80 0 t80 0 t80 0 t80 0`).join(' ')}" fill="none" stroke="#ff8ad6" stroke-width="4" opacity=".5"/>`;
    if (t === 2) back = `<g opacity=".9">${[-28, 0, 28].map((dx, i) => `<rect x="${dx - 8 - 10}" y="${210 - [60, 90, 40][i]}" width="16" height="${[60, 90, 40][i]}" fill="#ff8af0" opacity=".35"/>`).join('')}</g>`;
    return { x0: -37, w: 330, cat: { face: 'cheer', hat, held }, back, front };
  },
  /* 5 ยกดัมเบล: แขนเบ่ง มือขวาถือดัมเบล */
  t => {
    const pl = pick(t, ['#6b737a', '#2f7fe0', '#d33a2c', GOLD, '']);
    let held;
    if (t === 4) held = `<!--m:grip--><g><rect x="156" y="205" width="90" height="10" rx="5" fill="#9ff3ff" stroke="${K}" stroke-width="3.5"/>${planet(154, 210, 22, '#7b5cff', '#c8b6ff', '#ffe08a')}${planet(250, 210, 20, '#ff8ad6', '#c04fa0')}</g>`;
    else held = `<!--m:grip--><g><rect x="152" y="204" width="96" height="12" rx="4" fill="${t === 3 ? GOLD2 : '#8a9399'}" stroke="${K}" stroke-width="4"/>
      <rect x="148" y="184" width="16" height="52" rx="4" fill="${pl}" stroke="${K}" stroke-width="4"/><rect x="163" y="190" width="9" height="40" rx="3" fill="${pl}" stroke="${K}" stroke-width="3.5"/>
      <rect x="236" y="184" width="16" height="52" rx="4" fill="${pl}" stroke="${K}" stroke-width="4"/><rect x="228" y="190" width="9" height="40" rx="3" fill="${pl}" stroke="${K}" stroke-width="3.5"/>
      <path d="M152 190 v20 M240 190 v20" stroke="rgba(255,255,255,.5)" stroke-width="3" stroke-linecap="round"/></g>`;
    const hat = t === 1 ? headband('#2f7fe0') : t === 2 ? headband('#d33a2c') : '';
    const sweat = `<path d="M188 62 C182 72 182 78 188 80 C194 78 194 72 188 62Z" fill="#9fd8f5" stroke="#3b8fc8" stroke-width="2.5" stroke-linejoin="round"/>`;
    let front = t < 3 ? sweat : '';
    if (t === 1) front += `<g transform="translate(-14 214)"><rect x="-12" y="-30" width="24" height="56" rx="7" fill="#9fd8f5" stroke="${K}" stroke-width="4" opacity=".95"/><rect x="-7" y="-40" width="14" height="12" rx="3" fill="#2f7fe0" stroke="${K}" stroke-width="3.5"/><path d="M-6 -16 v26" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>`;
    if (t === 2) front += `<g><path d="M58 228 Q128 238 200 228 L200 252 L58 252Z" fill="#c0392b" stroke="${K}" stroke-width="4.5" stroke-linejoin="round"/><ellipse cx="128" cy="240" rx="28" ry="17" fill="${GOLD}" stroke="${K}" stroke-width="4.5"/><ellipse cx="128" cy="240" rx="19" ry="10" fill="none" stroke="${GOLD2}" stroke-width="2.5"/><text x="128" y="247" text-anchor="middle" font-size="17" font-weight="700" fill="${K}" font-family="Anuphan,sans-serif">฿</text><text x="198" y="56" font-size="22" font-weight="700" fill="#fff" stroke="${K}" stroke-width="4.5" paint-order="stroke" font-family="Anuphan,sans-serif">สู้ ๆ!</text></g>`;
    return { x0: -37, w: 330, cat: { face: 'grin', flex: true, hat, held }, front, tuft: t >= 3 };
  },
  /* 6 ทำอาหาร: หมวกเชฟ กระทะในมือยก ตะหลิวมือขวา */
  t => {
    const pan = pick(t, ['#2b2f33', '#3a3f45', '#2b2f33', GOLD, '#2a1b5e']);
    const food = pick(t, [
      `<path d="M-14 -14 c10 -12 30 -8 30 6 c4 14 -18 18 -30 10 c-10 -4 -8 -12 0 -16Z" fill="#fff" stroke="${K}" stroke-width="3.5"/><circle cx="2" cy="-6" r="8" fill="#ffb21e" stroke="${K}" stroke-width="3"/>`,
      `<path d="M-22 0 c0 -16 44 -16 44 0 c0 10 -44 10 -44 0Z" fill="#ffd34a" stroke="${K}" stroke-width="3.5"/><path d="M-12 -4 q6 -4 12 0 M4 -6 q5 -3 10 1" stroke="#e9a020" stroke-width="2.4" fill="none"/>`,
      `<path d="M-14 -14 c10 -12 30 -8 30 6 c4 14 -18 18 -30 10 c-10 -4 -8 -12 0 -16Z" fill="#fff" stroke="${K}" stroke-width="3.5"/><circle cx="2" cy="-6" r="8" fill="#ffb21e" stroke="${K}" stroke-width="3"/><path d="M-30 -16 q-6 -8 2 -12 q4 6 -2 12Z M26 -24 q8 -6 12 2 q-6 4 -12 -2Z" fill="#3fa65a" stroke="${K}" stroke-width="2.4"/>`,
      `<ellipse rx="16" ry="20" fill="${GOLD}" stroke="${K}" stroke-width="3.5"/><path d="M-6 -10 q4 -6 10 -6" stroke="#fff8d6" stroke-width="3" fill="none" stroke-linecap="round"/>`,
      `<circle r="15" fill="#ffd34a" stroke="${K}" stroke-width="3.5"/><path d="M-10 -4 q10 6 20 -2" stroke="#ff9f1a" stroke-width="3" fill="none"/>${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M0 -19 L0 -26" stroke="#ffd34a" stroke-width="3.5" stroke-linecap="round" transform="rotate(${a})"/>`).join('')}`
    ]);
    const trail = t === 4 ? `<path d="M-40 34 Q-60 0 -44 -40" fill="none" stroke="#ff8ad6" stroke-width="6" stroke-linecap="round" opacity=".7"/>` : `<path d="M-60 14 q-8 -16 -2 -30 M-6 14 q8 -16 2 -30" fill="none" stroke="${K}" stroke-width="3" stroke-linecap="round" opacity=".5"/>`;
    const flame = t >= 1 ? `<g transform="translate(-34 56)">${[-22, -8, 6, 20].map((a, i) => `<path d="M${a - 8} 0 Q${a} -${18 + (i % 2) * 8} ${a + 8} 0Z" fill="${t === 4 ? '#b07bff' : t === 3 ? '#ffd34a' : '#ff8a1f'}" stroke="${K}" stroke-width="2.5" stroke-linejoin="round"/>`).join('')}</g>` : '';
    const inArm = `<!--m:raise--><g><path d="M64 46 L-6 38" stroke="${K}" stroke-width="12" stroke-linecap="round"/><path d="M64 46 L-6 38" stroke="${t === 3 ? GOLD2 : '#7a5230'}" stroke-width="6" stroke-linecap="round"/>
      ${flame}<path d="M-70 34 Q-34 74 2 34Z" fill="${pan}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><ellipse cx="-34" cy="34" rx="36" ry="9" fill="${t === 3 ? '#ffe08a' : t === 4 ? '#4a2f9e' : '#4b5157'}" stroke="${K}" stroke-width="5"/>
      <g transform="translate(-30 2) rotate(-18)">${food}</g>${trail}</g>`;
    const held = `<!--m:grip--><g><path d="M198 236 L212 150" stroke="${K}" stroke-width="12" stroke-linecap="round"/><path d="M198 236 L212 150" stroke="${t === 3 ? GOLD2 : '#7a5230'}" stroke-width="6" stroke-linecap="round"/><g transform="rotate(9 214 132)"><rect x="200" y="108" width="30" height="42" rx="5" fill="${t === 3 ? GOLD : '#c9ced1'}" stroke="${K}" stroke-width="4.5"/><path d="M209 116 v24 M221 116 v24" stroke="${K}" stroke-width="3" stroke-linecap="round"/></g></g>`;
    const hat = chefhat(t >= 2, t === 2 ? coin(128, 34, 10) : t === 3 ? coin(128, 34, 10, '#ffd75e') : t === 4 ? star5(128, 30, 13, '#ffe27a', 3) : '');
    let front = '';
    if (t === 1) front = `<g transform="translate(-56 224) rotate(-20)"><path d="M-22 0 Q0 -16 24 -4 Q6 8 -22 0Z" fill="#e8302a" stroke="${K}" stroke-width="3.5"/><path d="M22 -4 q6 -6 4 -12" stroke="#3fa65a" stroke-width="4" fill="none" stroke-linecap="round"/></g>`;
    if (t === 2) front = `<g transform="translate(-44 226)"><ellipse rx="44" ry="13" fill="#fff" stroke="${K}" stroke-width="4"/><path d="M-30 -2 q30 -22 60 0Z" fill="#fff" stroke="${K}" stroke-width="3"/><path d="M-26 -4 q10 -8 20 -2 q8 -10 22 -2" fill="none" stroke="#6b3a1a" stroke-width="7" stroke-linecap="round"/><path d="M-18 -10 l6 -4 M4 -12 l6 -4" stroke="#3fa65a" stroke-width="4" stroke-linecap="round"/><path d="M8 -18 c6 -8 18 -6 18 2 c2 8 -10 10 -18 6 c-6 -2 -4 -6 0 -8Z" fill="#fff" stroke="${K}" stroke-width="2.6"/><circle cx="16" cy="-14" r="4" fill="#ffb21e"/></g>`;
    return { x0: -84, w: 340, cat: { face: t === 0 ? 'proud' : 'cheer', hat, inArm, held }, front };
  },
  /* 7 รดน้ำต้นเงิน: บัวรดน้ำมือขวา + ต้นไม้ในกระถาง */
  t => {
    const canC = pick(t, ['#9aa3aa', '#3fa65a', '#e8503a', GOLD, '#7b5cff']);
    const drop = t === 4 ? (x, y) => spk(x, y, 4, '#fff', '#9ff3ff') : (x, y) => `<path d="M${x} ${y - 6} C${x - 4} ${y} ${x - 4} ${y + 4} ${x} ${y + 4} C${x + 4} ${y + 4} ${x + 4} ${y} ${x} ${y - 6}Z" fill="#7cc4f2" stroke="${K}" stroke-width="1.8"/>`;
    const held = `<!--m:grip--><g><path d="M220 190 Q240 158 258 190" fill="none" stroke="${K}" stroke-width="10" stroke-linecap="round"/><path d="M220 190 Q240 158 258 190" fill="none" stroke="${canC}" stroke-width="5" stroke-linecap="round"/>
      <path d="M254 206 L284 178 L292 186 L262 216Z" fill="${canC}" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><ellipse cx="290" cy="180" rx="7" ry="11" transform="rotate(45 290 180)" fill="${canC}" stroke="${K}" stroke-width="4"/>
      <rect x="212" y="186" width="50" height="46" rx="9" fill="${canC}" stroke="${K}" stroke-width="5"/><path d="M220 196 v26" stroke="rgba(255,255,255,.5)" stroke-width="4" stroke-linecap="round"/>
      ${drop(298, 194)}${drop(306, 204)}${drop(294, 210)}</g>`;
    const leaf = pick(t, [r => coin(0, 0, r), r => coin(0, 0, r), r => coin(0, 0, r), r => coin(0, 0, r, '#ffd75e'), r => star5(0, 0, r * 1.25, '#ffe27a', 2.5)]);
    const pts = t === 0 ? [[300, 176, 10], [322, 166, 9], [310, 152, 9]] : [[296, 170, 10], [324, 162, 10], [312, 144, 10], [286, 148, 9], [330, 140, 8]];
    const stems = pts.map(([a, b]) => `M309 214 Q${(a + 309) / 2} ${b + 30} ${a} ${b}`).join(' ');
    let crown = t >= 2 && t <= 3 ? `<path d="M309 214 V150" stroke="#7a5230" stroke-width="8" stroke-linecap="round"/><circle cx="309" cy="140" r="${t === 3 ? 38 : 34}" fill="${t === 3 ? '#6ab04c' : '#5fae4e'}" stroke="${K}" stroke-width="4"/>` : '';
    if (t === 4) crown = `<path d="M309 214 V150" stroke="#2fa38a" stroke-width="8" stroke-linecap="round"/><circle cx="309" cy="138" r="38" fill="#4fd1a8" stroke="${K}" stroke-width="4"/><circle cx="309" cy="138" r="38" fill="none" stroke="#c8fff0" stroke-width="2" stroke-dasharray="3 6"/>`;
    const fruit = t === 2 ? note(296, 124, '#c8b49a', '1000', -14, 34) + note(324, 146, '#ef8a8a', '100', 16, 30) + coin(300, 156, 9) + coin(326, 120, 8)
      : t === 3 ? ingot(296, 128, .7) + ingot(324, 148, .62) + goldbar(306, 156, .6) + coin(326, 118, 8, '#ffd75e')
      : t === 4 ? star5(296, 126, 10, '#ffe27a', 2.5) + star5(326, 146, 9, '#ffe27a', 2.5) + star5(312, 112, 8, '#ffb3ec', 2.5) + ingot(300, 152, .55)
      : `<path d="${stems}" fill="none" stroke="#3f8a43" stroke-width="4" stroke-linecap="round"/>` + pts.map(([a, b, r]) => `<g transform="translate(${a} ${b})">${leaf(r)}</g>`).join('');
    const pot = `<path d="M286 214 H332 L326 246 H292Z" fill="${t === 4 ? '#f3ecff' : t === 3 ? GOLD : '#d9774a'}" stroke="${K}" stroke-width="4.5" stroke-linejoin="round"/><rect x="282" y="208" width="54" height="10" rx="3" fill="${t === 4 ? '#d9c8ff' : t === 3 ? GOLD2 : '#c0603a'}" stroke="${K}" stroke-width="4"/>`;
    let front = crown + fruit + pot;
    if (t === 1) front += `<g transform="translate(262 40)"><path d="M0 0 C-14 -14 -22 4 -8 6 C-22 10 -12 22 0 4Z M0 0 C14 -14 22 4 8 6 C22 10 12 22 0 4Z" fill="#ffb3d9" stroke="${K}" stroke-width="2.5"/><path d="M0 -4 v12" stroke="${K}" stroke-width="3" stroke-linecap="round"/></g>`;
    const hat = t === 2 ? strawhat('#e8503a') : '';
    return { x0: -22, w: 376, cat: { face: 'cheer', hat, held }, front, tuft: t === 3 };
  },
  /* 8 ถ่ายเซลฟี่: มือถือในมือยก */
  t => {
    const cs = pick(t, ['#5f6870', '#ff8fb8', '#1d1f2b', GOLD, '#2a1b5e']);
    const ears = t === 1 ? `<path d="M22 -42 l6 -14 l8 12Z M48 -42 l8 -14 l6 14Z" fill="${cs}" stroke="${K}" stroke-width="3.5" stroke-linejoin="round"/>` : '';
    const flash = t >= 1 ? `<g transform="translate(56 -36)">${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M0 -8 L0 -${t >= 3 ? 30 : 18}" stroke="${t >= 3 ? '#fff3a8' : '#fff'}" stroke-width="${t >= 3 ? 5 : 3.5}" stroke-linecap="round" transform="rotate(${a})"/>`).join('')}<circle r="7" fill="#fffbe0"/></g>` : '';
    const inArm = `<!--m:raise--><g transform="rotate(-10 40 40)">${ears}<rect x="16" y="-46" width="48" height="90" rx="10" fill="${cs}" stroke="${K}" stroke-width="5"/>
      <rect x="22" y="-40" width="20" height="22" rx="6" fill="#1d1f2b" stroke="${K}" stroke-width="2.5"/><circle cx="32" cy="-34" r="4" fill="#3d4a6b"/><circle cx="32" cy="-23" r="4" fill="#3d4a6b"/><circle cx="50" cy="-36" r="3" fill="#fffbe0"/>
      ${t === 4 ? spk(40, 6, 6, '#fff', '#ffe08a') + `<circle cx="28" cy="12" r="2" fill="#fff"/><circle cx="52" cy="-6" r="1.8" fill="#fff"/>` : t === 3 ? `<path d="M24 -8 l12 -10 M24 4 l22 -18" stroke="#fff3c4" stroke-width="3" stroke-linecap="round"/>` : `<text x="40" y="8" text-anchor="middle" font-size="14" font-weight="700" fill="rgba(255,255,255,.6)" font-family="Anuphan,sans-serif">฿</text>`}</g>${flash}`;
    const hat = t === 2 ? shades(-44, K) : '';
    let front = '', back = '';
    if (t === 1) front = heart(214, 40, 1.6) + heart(242, 18, 1.1) + heart(250, 60, .9);
    if (t >= 2) front = `<g transform="translate(${t === 4 ? 194 : 186} ${t === 4 ? 104 : 28})"><rect x="0" y="-18" width="${t === 2 ? 92 : 82}" height="34" rx="17" fill="#fff" stroke="${K}" stroke-width="4"/>${heart(20, 0, 1.15, '#ff3b6b')}<text x="${t === 2 ? 60 : 56}" y="8" text-anchor="middle" font-size="20" font-weight="700" fill="${K}" font-family="Anuphan,sans-serif">${t === 2 ? '9.9K' : t === 3 ? '1M' : '∞'}</text><path d="M14 16 l-6 12 l16 -12" fill="#fff" stroke="${K}" stroke-width="4" stroke-linejoin="round"/></g>`;
    if (t === 4) back = planet(214, 16, 34, '#fff3c4', '#e6cf7a') + `<circle cx="204" cy="8" r="6" fill="#e6cf7a" opacity=".7"/><circle cx="226" cy="30" r="4" fill="#e6cf7a" opacity=".7"/>`;
    return { x0: -50, w: 340, cat: { face: 'cheer', hat, inArm }, back, front, tuft: t === 3 };
  },
  /* 9 นับเงิน: พัดแบงก์สองมือ */
  t => {
    const sets = pick(t, [
      [['#8fd19e', '20'], ['#8ab8e8', '50'], ['#ef8a8a', '100']],
      [['#8fd19e', '20'], ['#ef8a8a', '100'], ['#b79be0', '500'], ['#c8b49a', '1000'], ['#c8b49a', '1000']],
      [['#ef8a8a', '100'], ['#b79be0', '500'], ['#c8b49a', '1000'], ['#c8b49a', '1000'], ['#c8b49a', '1000']],
      [['#c8b49a', '1000'], ['#c8b49a', '1000'], ['#c8b49a', '1000'], ['#c8b49a', '1000'], ['#c8b49a', '1000']],
      [['#ffe08a', '฿'], ['#ffd0f2', '฿'], ['#c8f5ff', '฿'], ['#ffd0f2', '฿'], ['#ffe08a', '฿']]
    ]);
    const n = sets.length, step = n === 3 ? 22 : 17;
    const fan = sets.map(([c, v], i) => { const a = (i - (n - 1) / 2) * step; return `<g transform="rotate(${a} 128 226)"><rect x="106" y="142" width="44" height="80" rx="4" fill="${c}" stroke="${K}" stroke-width="3.5"/><rect x="111" y="147" width="34" height="70" rx="2" fill="none" stroke="rgba(255,255,255,.75)" stroke-width="1.8"/><circle cx="128" cy="190" r="10" fill="rgba(255,255,255,.55)"/><text x="128" y="166" text-anchor="middle" font-size="${v.length > 3 ? 12 : 14}" font-weight="700" fill="${K}" font-family="Anuphan,sans-serif">${v}</text></g>`; }).join('');
    const held = `<!--m:palm2--><g>${fan}</g>`;
    const hat = t === 2 ? glasses('rgba(255,240,200,.3)').replace(/stroke="#1c1f1c" stroke-width="4.2"/g, `stroke="${GOLD2}" stroke-width="4.2"`) : '';
    const stack = (x, k, c) => `<g transform="translate(${x} 246)">${Array.from({ length: k }, (_, i) => `<ellipse cy="${-i * 9 - 6}" rx="22" ry="7" fill="${c || '#e9b544'}" stroke="${K}" stroke-width="3"/>`).join('')}<text y="${-k * 9 + 1}" text-anchor="middle" font-size="9" font-weight="700" fill="${K}" font-family="Anuphan,sans-serif">฿</text></g>`;
    let front = '';
    if (t === 0) front = stack(-6, 2);
    if (t === 1) front = stack(-10, 4) + stack(30, 2);
    if (t === 2) front = stack(-14, 5) + `<g transform="translate(262 216)"><path d="M-26 28 C-34 0 -18 -18 -8 -22 L8 -22 C18 -18 34 0 26 28Z" fill="#c8a26b" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><path d="M-10 -22 L-14 -32 Q0 -38 14 -32 L10 -22" fill="#b38d57" stroke="${K}" stroke-width="3.5" stroke-linejoin="round"/><text y="16" text-anchor="middle" font-size="26" font-weight="700" fill="#7a5230" font-family="Anuphan,sans-serif">฿</text></g>`;
    if (t === 3) front = goldbar(-20, 238, 1.2) + goldbar(20, 238, 1.2) + goldbar(0, 222, 1.2) + ingot(262, 228, 1.1);
    if (t === 4) front = ingot(-10, 30, 1.1) + ingot(250, 0, .9) + `<g transform="translate(8 220) rotate(-12)"><rect x="-30" y="-18" width="60" height="36" rx="4" fill="#d9f2e0" stroke="${K}" stroke-width="3.5"/><rect x="-30" y="-18" width="60" height="10" rx="3" fill="#3fa65a" stroke="${K}" stroke-width="3"/><text y="12" text-anchor="middle" font-size="13" font-weight="700" fill="${K}" font-family="Anuphan,sans-serif">999999</text></g>` + spk(24, -6, 6, '#fff', '#ffe08a');
    return { x0: -37, w: 330, cat: { face: 'smug', hat, held }, front, tuft: t === 3 };
  }
];

/* ภาพในการ์ด · sil = เงาดำ (การ์ดที่ยังไม่มี) */
const ARTH = 330 / 1.12;
function art(p, t, o) {
  o = o || {};
  const u = 'mkd' + (++UID), P = POSE[p](t);
  const w = P.w, h = w / 1.12, x0 = P.x0, y0 = 248 - h, vb = [x0, y0, w, h];
  const C = MK().catSVG;
  let cat = C ? C(P.cat) : '';
  let defs = '';
  if (!o.sil && t === 3) { defs += `<linearGradient id="${u}g" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="#ffe69a"/><stop offset=".55" stop-color="#f6c443"/><stop offset="1" stop-color="#e0a52a"/></linearGradient>`; cat = cat.split(`"${W}"`).join(`"url(#${u}g)"`); }
  if (!o.sil && t === 4) { defs += `<linearGradient id="${u}g" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#f6efff"/><stop offset="1" stop-color="#dcd0ff"/></linearGradient>`; cat = cat.split(`"${W}"`).join(`"url(#${u}g)"`).split('fill="#785a28"').join('fill="#5b3fa0"').split('stroke="#785a28"').join('stroke="#5b3fa0"'); }
  const halo = t === 4 && !o.sil ? `<g class="mkr-halo"><circle cx="128" cy="96" r="104" fill="none" stroke="#ffe9a8" stroke-width="5" opacity=".9"/><circle cx="128" cy="96" r="112" fill="none" stroke="#ffe9a8" stroke-width="2" stroke-dasharray="2 9" opacity=".8"/></g>` : '';
  const shadow = `<ellipse cx="128" cy="250" rx="96" ry="8" fill="rgba(0,0,0,.14)"/>`;
  const fx = o.sil ? '' : t === 2 ? [spk(x0 + w * .1, y0 + h * .18, 9), spk(x0 + w * .9, y0 + h * .42, 7), spk(x0 + w * .14, y0 + h * .62, 6)].join('')
    : t === 3 ? `<g class="mkr-sp">${[spk(x0 + w * .08, y0 + h * .2, 11), spk(x0 + w * .92, y0 + h * .3, 9), spk(x0 + w * .1, y0 + h * .7, 8), spk(x0 + w * .9, y0 + h * .78, 7)].join('')}</g>` : '';
  const scene = `${P.back || ''}${halo}${shadow}<g class="mkr-cat${P.tuft && !o.sil ? ' tuftOn' : ''}">${cat}</g>${P.front || ''}${fx}`;
  if (o.sil) return `<svg class="mkr" viewBox="${vb.map(v => +v.toFixed(1)).join(' ')}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><rect x="${x0 - 2}" y="${y0 - 2}" width="${w + 4}" height="${h + 4}" fill="#262b36"/><g class="silh">${scene}</g></svg>`;
  return `<svg class="mkr" viewBox="${vb.map(v => +v.toFixed(1)).join(' ')}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><defs>${defs}</defs>${bgLayer(p, t, u, vb)}${scene}</svg>`;
}

/* ───────── การ์ด ───────── */
const parse = id => { const q = /^g(\d\d)([nrelm])$/.exec(String(id || '')); if (q) return { id: q[0], g: +q[1], t: TI[q[2]], k: q[2] }; const m = /^p(\d)-?([nrelm])$/.exec(String(id || '')); return m ? { p: +m[1], t: TI[m[2]], k: m[2] } : null; };
const num = (p, t) => 'No.' + String(p * 5 + t + 1).padStart(2, '0');
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const stars = n => '★'.repeat(n);
const phr = s => String(s).split(' ').map(w => `<span class="nw">${esc(w)}</span>`).join(' ');
function info(id) {
  const c = parse(id); if (!c) return null; if (c.g) return ginfo(c);
  const P = POSES[c.p], T = TIERS[c.t];
  return { id, pose: c.p, tier: c.k, no: num(c.p, c.t), name: P.name, short: P.short, variant: P.v[c.t], flavor: P.f[c.t], tierEn: T.en, tierTh: T.th, stars: T.stars, color: T.color, pt: T.pt };
}
function card(id, o) {
  o = o || {};
  const c = parse(id); if (!c) return ''; if (c.g) return gcard(c, o);
  const size = /^(s|m|l)$/.test(o.size) ? o.size : 'm', owned = o.owned !== false, no = num(c.p, c.t);
  if (!owned) return `<div class="mkcard sz-${size} unk" data-id="${id}"><div class="mkc-fr"><div class="mkc-top"><span class="mkc-no">${no}</span></div><div class="mkc-art">${art(c.p, 0, { sil: 1 })}<b class="mkc-q">?</b></div>
    <div class="mkc-nm"><span class="l">???</span><span class="s">???</span></div><div class="mkc-tr"><b>ยังไม่มี</b></div><div class="mkc-fl">หมุนกาชาเพื่อสะสมการ์ดใบนี้</div></div></div>`;
  const P = POSES[c.p], T = TIERS[c.t], cnt = +o.count || 0;
  const foil = c.t >= 3 ? `<i class="mkc-foil"></i>` : '';
  const pts = c.t === 4 ? `<i class="mkc-pt" style="left:12%;top:20%"></i><i class="mkc-pt" style="left:82%;top:14%;animation-delay:.7s"></i><i class="mkc-pt" style="left:70%;top:62%;animation-delay:1.3s"></i><i class="mkc-pt" style="left:18%;top:70%;animation-delay:2s"></i>` : '';
  return `<div class="mkcard sz-${size} t-${c.k}" data-id="${id}"><div class="mkc-fr">
    <div class="mkc-top"><span class="mkc-no">${no}</span><span class="mkc-st" aria-label="${T.stars} ดาว">${stars(T.stars)}</span></div><div class="mkc-art">${art(c.p, c.t)}${foil}${pts}</div>
    <div class="mkc-nm"><span class="l">${esc(P.name)}</span><span class="s">${esc(P.short)}</span></div>
    <div class="mkc-tr"><b>${T.en.toUpperCase()}</b><span>${esc(P.v[c.t])}</span></div>
    <div class="mkc-fl">${phr(P.f[c.t])}</div></div>${cnt > 1 ? `<span class="mkc-cnt">×${cnt}</span>` : ''}</div>`;
}
/* ───────── ⚡ ตู้เทพและมาร: การ์ด 48 ใบ รหัส g01n…g48m · ภาพ gc/NN.webp · ชื่อ/เรื่องมาจากหลังบ้านเฉพาะใบที่มี (ไม่อยู่ในรีโป) ───────── */
const GTX = {}, GPT = { n: 3, r: 5, e: 12, l: 30, m: 100 };
const GBASE = (() => { const me = [...document.scripts].find(x => /mkcard\.js/.test(x.src)); return me ? me.src.replace(/mkcard\.js.*$/, '') : ''; })();
const GTK = `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M4 15h40v7a4 4 0 0 0 0 8v7H4v-7a4 4 0 0 0 0-8z" fill="#7a4be0" stroke="${K}" stroke-width="2.2" stroke-linejoin="round"/><path d="M33 16v20" stroke="#ffe08a" stroke-width="2" stroke-dasharray="3 3"/><path d="M19 18l2.4 5 5.4.7-4 3.7 1 5.4-4.8-2.7-4.8 2.7 1-5.4-4-3.7 5.4-.7z" fill="#ffd447" stroke="#7a5200" stroke-width="1.2" stroke-linejoin="round"/></svg>`;
const GROUPS = (() => { const g = n => 'g' + String(n).padStart(2, '0'), o = []; for (let i = 0; i < 8; i++) o.push({ s: 'god', ids: [...'elm'].map((k, j) => g(22 + i * 3 + j) + k) }); o.push({ s: 'mara', ids: [g(46) + 'l', g(47) + 'm', g(48) + 'm'] }); for (let i = 0; i < 7; i++) o.push({ s: 'mara', ids: [...'nre'].map((k, j) => g(i * 3 + j + 1) + k) }); return o; })();
const GIDS = GROUPS.reduce((a, g) => a.concat(g.ids), []);
const gkind = n => n > 21 && n < 46 ? 'เทพ' : 'มาร';
const ginfo = c => { const T = TIERS[c.t], x = GTX[c.g] || []; return { id: c.id, god: c.g, tier: c.k, no: 'No.' + String(c.g).padStart(2, '0'), sec: c.g === 48, name: x[0] || gkind(c.g) + ' No.' + String(c.g).padStart(2, '0'), short: x[0] || gkind(c.g) + ' ' + c.g, variant: x[1] || '', flavor: x[2] || '', tierEn: c.g === 48 ? 'Secret' : T.en, tierTh: T.th, stars: 0, color: T.color, pt: GPT[c.k] }; };
function gcard(c, o) {
  const size = /^(s|m|l)$/.test(o.size) ? o.size : 'm', I = ginfo(c), kd = gkind(c.g), cnt = +o.count || 0;
  if (o.owned === false) return `<div class="mkcard sz-${size} unk gd${I.sec ? ' sec' : ''}" data-id="${c.id}"><div class="mkc-fr"><div class="mkc-top"><span class="mkc-no">${I.sec ? 'No.??' : I.no}</span></div><div class="mkc-art"><i class="mkc-gl">${GTK}</i><b class="mkc-q">?</b></div>
    <div class="mkc-nm"><span class="l">???</span><span class="s">???</span></div><div class="mkc-tr"><b>${I.tierEn.toUpperCase()}</b></div><div class="mkc-fl">${I.sec ? 'การ์ดลับ' : 'เปิดตู้เทพและมารเพื่อสะสมใบนี้'}</div></div></div>`;
  return `<div class="mkcard sz-${size} t-${c.k} gd${I.sec ? ' sec' : ''}" data-id="${c.id}"><div class="mkc-fr"><div class="mkc-top"><span class="mkc-no">${I.no}</span><span class="mkc-no">${kd}</span></div><div class="mkc-art"><img class="mkc-gi" alt="" draggable="false" loading="${size === 's' ? 'lazy' : 'eager'}" decoding="async" src="${GBASE}gc/${String(c.g).padStart(2, '0')}.webp">${c.t >= 3 ? '<i class="mkc-foil"></i>' : ''}</div>
    <div class="mkc-nm"><span class="l">${esc(I.name)}</span><span class="s">${esc(I.short)}</span></div><div class="mkc-tr"><b>${I.tierEn.toUpperCase()}</b><span>${esc(I.variant)}</span></div>${I.flavor ? `<div class="mkc-fl">${phr(I.flavor)}</div>` : ''}</div>${cnt > 1 ? `<span class="mkc-cnt">×${cnt}</span>` : ''}</div>`;
}
const tline = I => I.god ? `${I.tierEn.toUpperCase()}${I.variant ? ' · ' + esc(I.variant) : ''}` : `${'★'.repeat(I.stars)} ${I.tierEn.toUpperCase()} · ${I.tierTh}`;
const ALL = []; for (let p = 0; p < 10; p++) for (const k of 'nrelm') ALL.push(`p${p}${k}`);   // รูปแบบเดียวกับหลังบ้าน (p0n) · รับ p0-n ได้ด้วย
const alt = id => (id.includes('-') ? id.replace('-', '') : id.replace(/^(p\d)/, '$1-'));
const getC = (c, id) => Math.max(0, +((c || {})[id] != null ? c[id] : (c || {})[alt(id)]) || 0);

/* ───────── หน้าต่างเต็มจอ (ใช้ร่วมกัน) ───────── */
const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const soundOn = () => { try { return MK().soundOn ? MK().soundOn() : true; } catch (e) { return true; } };
const ding = big => { if (soundOn() && MK().ding) MK().ding(big); };
let OV = null, ovPrevFocus = null;
function mount(el) {
  if (el) { el.innerHTML = ''; return el; }
  if (!OV || !OV.isConnected) {
    ovPrevFocus = document.activeElement;
    OV = document.createElement('div'); OV.className = 'mkcard-ov'; OV.setAttribute('role', 'dialog'); OV.setAttribute('aria-modal', 'true');
    document.body.appendChild(OV); document.documentElement.classList.add('mkcard-lock');
  }
  OV.innerHTML = '';
  return OV;
}
function close() {
  if (!OV) return; const o = OV; OV = null;
  o.classList.add('out'); document.documentElement.classList.remove('mkcard-lock');
  setTimeout(() => o.remove(), 260);
  try { ovPrevFocus && ovPrevFocus.focus && ovPrevFocus.focus(); } catch (e) {}
}
const isOv = el => el && el.classList && el.classList.contains('mkcard-ov');

/* ───────── 🙏 ขอบคุณ ───────── */
function thanks(el, o) {
  o = o || {};
  const host = mount(el), tk = Math.max(0, +o.tickets || 0);
  const baht = o.amount == null || o.amount === '' ? '' : Number(o.amount).toLocaleString('th-TH', { maximumFractionDigits: 2 });
  const heldHeart = `<!--m:grip--><g class="mkt-heart">${heart(170, 202, 3, '#ff5d8f')}<path d="M156 186 q6 -6 12 -4" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/></g>`;
  const C = MK().catSVG;
  host.insertAdjacentHTML('beforeend', `<div class="mkt${isOv(host) ? ' ov' : ''}">
    <div class="mkt-cat"><svg viewBox="-36 -36 328 290" aria-hidden="true">${C ? C({ face: 'cheer', held: heldHeart }) : ''}</svg>
      <i class="mkt-h" style="left:18%;animation-delay:.2s">💖</i><i class="mkt-h" style="left:72%;animation-delay:.9s">✨</i><i class="mkt-h" style="left:58%;animation-delay:1.6s">💛</i></div>
    <h2 class="mkt-t">ขอบคุณที่จ่ายนะ 🙏</h2>
    <p class="mkt-s">${o.name ? `<b>${esc(o.name)}</b> ` : ''}${baht ? `จ่ายแล้ว <b class="num">฿${baht}</b> ` : ''}แมวกวักจดไว้ให้เรียบร้อย</p>
    ${tk ? `<div class="mkt-tk"><span>🎟</span> ได้ตั๋วกาชา! ตอนนี้มีตั๋ว <b>${tk}</b> ใบ</div>
    <button type="button" class="mk-btn gold big mkt-go">🎰 หมุนกาชา (มีตั๋ว ${tk} ใบ)</button>` : ''}
    <button type="button" class="mk-btn ghost mkt-later">${tk ? 'ไว้ทีหลัง' : 'ปิด'}</button></div>`);
  const root = host.querySelector('.mkt:last-child');
  return new Promise(res => {
    const go = root.querySelector('.mkt-go'), later = root.querySelector('.mkt-later');
    if (go) {
      go.addEventListener('click', () => {
        go.disabled = true; go.classList.add('wait'); go.innerHTML = '<i class="mk-spin"></i> กำลังเตรียมตู้กาชา…';
        ding(false); if (typeof o.onSpin === 'function') o.onSpin(); res('spin');
      });
      setTimeout(() => go.focus({ preventScroll: true }), 60);
    }
    later.addEventListener('click', () => { if (typeof o.onClose === 'function') o.onClose(); if (isOv(host)) close(); res('close'); });
  });
}

/* ───────── 🎰 ตู้กาชา ───────── */
const machineSVG = god => god ? machSVG().split('#e8503a').join('#6a3fd0').split('#f06a4f').join('#8d63ee').split('#c63a28').join('#46259a').split('#f6b1a2').join('#d9c6ff').split('#ff9b85').join('#b79bff').replace('กาชาแมวกวัก', 'เทพและมาร').replace(/id="mm/g, 'id="mg').replace(/url\(#mm/g, 'url(#mg') : machSVG();
function machSVG() {
  const caps = [[96, 214, '#4aa3ff', -20], [134, 222, '#ff8fb8', 10], [172, 216, '#e9edf0', 30], [208, 206, '#a46bff', -10], [116, 186, '#f6c443', 40], [156, 190, '#3fbf8f', -30], [194, 178, '#e9edf0', 15], [82, 182, '#ff8a3d', -35], [136, 160, '#4aa3ff', 25], [176, 150, '#e9edf0', -15], [108, 150, '#ffd43b', 5], [218, 172, '#ff8fb8', 50], [150, 240, '#a46bff', 0], [190, 236, '#4aa3ff', 20], [112, 240, '#ffd43b', -40]];
  return `<svg class="mm" viewBox="0 0 300 430" aria-hidden="true">
  <defs><clipPath id="mmclip"><circle cx="150" cy="176" r="100"/></clipPath><radialGradient id="mmglass" cx="38%" cy="30%" r="80%"><stop offset="0" stop-color="#ffffff" stop-opacity=".7"/><stop offset=".5" stop-color="#d9f0ff" stop-opacity=".35"/><stop offset="1" stop-color="#9cc9e8" stop-opacity=".45"/></radialGradient>
   <linearGradient id="mmbase" x1="0" x2="1"><stop offset="0" stop-color="#f06a4f"/><stop offset=".7" stop-color="#e8503a"/><stop offset="1" stop-color="#c63a28"/></linearGradient></defs>
  <ellipse cx="150" cy="418" rx="118" ry="9" fill="rgba(0,0,0,.25)"/>
  <g class="mm-glow"><circle cx="150" cy="176" r="118" fill="#fff"/></g>
  <circle cx="150" cy="176" r="104" fill="#eaf6ff" stroke="${K}" stroke-width="7"/>
  <g clip-path="url(#mmclip)"><g class="mm-caps">${caps.map(([x, y, c, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><circle r="19" fill="#fff" stroke="${K}" stroke-width="3.5"/><path d="M-19 0 A19 19 0 0 1 19 0Z" fill="${c}" stroke="${K}" stroke-width="3.5"/><path d="M-10 -9 q4 -5 10 -6" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/></g>`).join('')}</g></g>
  <circle cx="150" cy="176" r="104" fill="url(#mmglass)"/><path d="M84 120 Q100 92 132 82" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".85"/><circle cx="74" cy="146" r="5" fill="#fff" opacity=".85"/>
  <g class="mm-top"><path d="M84 66 L94 14 L130 46Z M216 66 L206 14 L170 46Z" fill="#e8503a" stroke="${K}" stroke-width="6" stroke-linejoin="round"/><path d="M96 52 L100 30 L116 44Z M204 52 L200 30 L184 44Z" fill="#f6b1a2"/>
   <path d="M60 104 C64 46 236 46 240 104 Q150 120 60 104Z" fill="#e8503a" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>
   <path d="M118 84 q8 -9 16 0 M166 84 q8 -9 16 0" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/><path d="M145 92 h10 l-5 5Z" fill="${K}"/><circle cx="108" cy="96" r="6" fill="#f6b1a2"/><circle cx="192" cy="96" r="6" fill="#f6b1a2"/>
   <path d="M82 76 q20 -14 46 -18" stroke="#ff9b85" stroke-width="5" fill="none" stroke-linecap="round"/></g>
  <rect x="66" y="270" width="168" height="18" rx="6" fill="${GOLD}" stroke="${K}" stroke-width="5"/>
  <rect x="52" y="284" width="196" height="128" rx="24" fill="url(#mmbase)" stroke="${K}" stroke-width="6"/>
  <rect x="84" y="296" width="132" height="26" rx="13" fill="#fff4d6" stroke="${K}" stroke-width="3.5"/><text x="150" y="315" text-anchor="middle" font-size="15" font-weight="700" fill="${K}" font-family="Anuphan,sans-serif">กาชาแมวกวัก</text>
  <g class="mm-chute"><rect x="70" y="338" width="62" height="58" rx="14" fill="#2b2f38" stroke="${K}" stroke-width="5"/><rect x="78" y="346" width="46" height="24" rx="8" fill="#3d4350"/></g>
  <g class="mm-knob"><circle cx="190" cy="364" r="32" fill="#fff8e6" stroke="${K}" stroke-width="5"/><circle cx="190" cy="364" r="22" fill="none" stroke="${GOLD}" stroke-width="4"/><rect x="183" y="334" width="14" height="60" rx="7" fill="${GOLD}" stroke="${K}" stroke-width="4"/><circle cx="190" cy="364" r="6" fill="${K}"/></g>
  <rect x="226" y="334" width="8" height="24" rx="3" fill="${K}"/>
  ${[[88, 402], [214, 402]].map(([a, b]) => `<g fill="#c63a28"><ellipse cx="${a}" cy="${b}" rx="6" ry="4"/></g>`).join('')}
</svg>`;
}
function capSVG(k, u) {
  const top = k === 'x' ? '#e8503a' : k === 'm' ? `url(#${u}rb)` : k === 'l' ? `url(#${u}gd)` : TIERS[TI[k]].cap;
  return `<svg viewBox="-44 -44 88 88" aria-hidden="true"><defs><linearGradient id="${u}rb" x1="0" x2="1" y1="0" y2=".4"><stop offset="0" stop-color="#ff5fa2"/><stop offset=".25" stop-color="#ffc94a"/><stop offset=".5" stop-color="#5ee38a"/><stop offset=".75" stop-color="#4fb4ff"/><stop offset="1" stop-color="#b06bff"/></linearGradient>
   <linearGradient id="${u}gd" x1="0" x2=".6" y1="0" y2="1"><stop offset="0" stop-color="#fff1b0"/><stop offset=".5" stop-color="#f6c443"/><stop offset="1" stop-color="#d0901a"/></linearGradient></defs>
   <g class="cb"><path d="M-36 0 A36 36 0 0 0 36 0Z" fill="#fbfbf8" stroke="${K}" stroke-width="5"/><path d="M-26 12 q8 10 20 12" stroke="#d8dde1" stroke-width="5" fill="none" stroke-linecap="round"/></g>
   <g class="ct"><path class="ctop" d="M-36 0 A36 36 0 0 1 36 0Z" fill="${top}" stroke="${K}" stroke-width="5"/><path d="M-22 -16 q8 -10 20 -12" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".85"/>${k === 'x' ? `<g fill="#fff" opacity=".9"><ellipse cx="8" cy="-12" rx="7" ry="6"/><ellipse cx="-1" cy="-21" rx="3" ry="3.6"/><ellipse cx="7" cy="-25" rx="3" ry="3.6"/><ellipse cx="15" cy="-24" rx="3" ry="3.6"/><ellipse cx="21" cy="-18" rx="3" ry="3.6"/></g>` : ''}</g>
   <path d="M-37 0 H37" stroke="${K}" stroke-width="6"/></svg>`;
}
const BACK = `<div class="mkg-back"><div class="bk-in"><svg viewBox="-50 -50 100 100" aria-hidden="true"><circle r="40" fill="none" stroke="#f6d27a" stroke-width="3"/><circle r="33" fill="none" stroke="#f6d27a" stroke-width="1.5" stroke-dasharray="3 4"/>
  <g fill="#f6d27a"><ellipse cx="0" cy="8" rx="13" ry="11"/><ellipse cx="-14" cy="-8" rx="5.5" ry="7"/><ellipse cx="-5" cy="-16" rx="5.5" ry="7"/><ellipse cx="6" cy="-16" rx="5.5" ry="7"/><ellipse cx="15" cy="-8" rx="5.5" ry="7"/></g></svg><b>แมวกวัก</b><small>การ์ดสะสม</small></div></div>`;
/* 🟡 แคปซูลกาชาปอง (ลูกบอล) · look = {col สีพลาสติก, gold, flaw: seam|glint|paw (ลูกหลอก: Epic+ ที่แต่งเป็นลูกธรรมดา)} · .ct ฝาบน / .cb ฝาล่าง แยกออกตอนเปิด */
const CAP_COLS = ['#ff9eb5', '#8fd3ff', '#9be3b0', '#8fe3d8', '#c7a6ff', '#c9d2de'];   // ชมพู ฟ้า เขียว มิ้นต์ ม่วง เทา · ห้ามเหลือง/พีช/ส้ม/ครีม (กันสับสนกับลูกทอง)
function capBall(look, u) {
  const g = look.gold, top = g ? `url(#${u}g)` : look.col, bot = g ? '#fff3cf' : '#f4f7f9';
  const paw = look.flaw === 'paw' ? '#fbe9b8' : g ? '#fff8dc' : '#fff';
  return `<svg class="ball" viewBox="-44 -44 88 88" aria-hidden="true"><defs><linearGradient id="${u}g" x1="0" x2=".6" y1="0" y2="1"><stop offset="0" stop-color="#fff1b0"/><stop offset=".5" stop-color="#f6c443"/><stop offset="1" stop-color="#c98a1e"/></linearGradient>
    <radialGradient id="${u}s" cx="35%" cy="25%" r="70%"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
   <g class="lt"><circle r="30" fill="#fff6cf"/></g>
   <g class="cb"><path d="M-34 0 A34 34 0 0 0 34 0Z" fill="${bot}" stroke="${K}" stroke-width="4.5"/><path d="M-24 12 q8 10 20 12" stroke="${g ? '#f2d58a' : '#d8dde1'}" stroke-width="4.5" fill="none" stroke-linecap="round"/></g>
   <g class="ct"><path class="ctop" d="M-34 0 A34 34 0 0 1 34 0Z" fill="${top}" stroke="${K}" stroke-width="4.5"/>
    <g fill="${paw}" opacity=".92"><ellipse cx="0" cy="-12" rx="7" ry="6"/><ellipse cx="-9" cy="-20" rx="3" ry="3.6"/><ellipse cx="-3" cy="-25" rx="3" ry="3.6"/><ellipse cx="3" cy="-25" rx="3" ry="3.6"/><ellipse cx="9" cy="-20" rx="3" ry="3.6"/></g>
    <path d="M-22 -16 q6 -9 16 -11" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/></g>
   <path class="seam" d="M-35 0 H35" stroke="${K}" stroke-width="5"/>${look.flaw === 'seam' ? '<path d="M-32 -2.2 H32" stroke="#e6cf8e" stroke-width="1.1" opacity=".9"/>' : ''}
   <circle r="34" fill="url(#${u}s)" pointer-events="none"/>
   ${look.flaw === 'glint' ? `<g class="glint"><path d="M20 -15 l1.3 3.3 3.3 1.3 -3.3 1.3 -1.3 3.3 -1.3 -3.3 -3.3 -1.3 3.3 -1.3Z" fill="#fff0b3" stroke="#d9b04a" stroke-width=".6"/></g>` : ''}
   <g class="crk" fill="none" stroke="#f6c443" stroke-width="2.4" stroke-linecap="round"><path d="M-30 -4 l6 -8 4 5 6 -9 M8 -6 l5 -7 5 6 6 -8"/></g></svg>`;
}
const PITY_TXT = { e: 'การันตี Epic+', l: 'การันตี Legend+', m: 'การันตี Mythic', g: 'การันตีเทพ' };
const capLooks = list => list.map((r, i) => { const q = parse(r.id).t, disg = q >= 2 && !r.pity && Math.random() < 0.25; return { col: CAP_COLS[(i * 7 + Math.floor(Math.random() * 6)) % 6], gold: q >= 2 && !disg, disg, flaw: disg ? ['seam', 'glint', 'paw'][Math.floor(Math.random() * 3)] : '' }; });

function spin(el, result, opt) {
  opt = opt || {};
  const host = mount(el), list = (Array.isArray(result) ? result : [result]).filter(r => r && parse(r.id));
  if (!list.length) { host.insertAdjacentHTML('beforeend', '<div class="mkg-err">ไม่พบการ์ดใบนี้</div>'); return Promise.resolve('close'); }
  const multi = list.length > 1;
  const rk = r => { const q = parse(r.id); return q.t + (q.g > 21 && q.g < 46 ? .5 : 0); }, best = list.reduce((a, r) => (rk(r) > rk(a) ? r : a), list[0]);   // ระดับเท่ากัน เทพมาก่อนมาร
  const c = parse(best.id), k = c.k, t = c.t, I = info(best.id), u = 'mkg' + (++UID), tk = Math.max(0, +opt.tickets || 0);
  const looks = capLooks(list);   // หน้าตาแคปซูล (สุ่มในเครื่อง ไม่เกี่ยวกับผลสุ่มการ์ด)
  if (opt.disg != null) looks.forEach((L, i) => { const d = Array.isArray(opt.disg) ? opt.disg[i] : opt.disg; if (parse(list[i].id).t >= 2 && !list[i].pity) { L.disg = !!d; L.gold = !L.disg; L.flaw = L.disg ? (typeof d === 'string' ? d : 'seam') : ''; } });   // ทดสอบ: true | 'seam'|'glint'|'paw' | [ต่อลูก]
  const bestI = list.indexOf(best);
  const hint = multi ? looks.some(L => L.gold) : looks[0].gold;   // ก่อนแตะ: Epic ขึ้นไปเป็นลูกทองเรืองเหมือนกันหมด (ยกเว้นลูกหลอก) · Normal/Rare เป็นพลาสติกสี
  const againN = multi ? (tk >= list.length ? list.length : tk >= 1 ? 1 : 0) : (tk >= 1 ? 1 : 0);
  const isNew = !!best.isNew, cnt = Math.max(1, +best.count || 1);
  const ov = isOv(host);
  const newN = list.filter(r => r.isNew).length;
  /* 🎫 บอกให้ชัดว่าใบไหนมาจากการันตี · ตู้เทพ: ถ้าได้เทพเองก่อนครบรอบ การันตีไม่ถูกใช้ ต้องบอกด้วย ไม่งั้นดูเหมือนลืมติดป้าย */
  const sures = list.map((r, i) => PITY_TXT[r.pity] ? `ใบที่ ${i + 1} ${PITY_TXT[r.pity]}` : '').filter(Boolean), luck = c.g ? list.map((r, i) => !r.pity && gkind(parse(r.id).g) === 'เทพ' ? i + 1 : 0).filter(Boolean) : [];
  const sureTxt = !multi ? '' : sures.length ? '🎫 ' + sures.join(' · ') : luck.length ? `ได้เทพจากการสุ่มเอง ใบที่ ${luck.join(', ')} จึงไม่ได้ใช้การันตี` : '';
  const infoHtml = multi
    ? `<div class="mkg-tier">ได้ ${list.length} ใบ · ใหม่ ${newN} · ซ้ำ ${list.length - newN}</div><div class="mkg-name">สูงสุด ${c.g ? '' : '★'.repeat(TIERS[t].stars) + ' '}${TIERS[t].en.toUpperCase()} <span>· ${esc(I.short)}</span></div>${sureTxt ? `<div class="mkg-sub mkg-sure">${sureTxt}</div>` : ''}<div class="mkg-sub">แตะการ์ดเพื่อดูใกล้ ๆ</div>`
    : `<span class="mkg-badge ${isNew ? 'new' : 'dup'}">${isNew ? 'ใหม่!' : `ซ้ำ ×${cnt}`}</span>
      <div class="mkg-tier">${c.g ? I.tierEn.toUpperCase() : `${'★'.repeat(TIERS[t].stars)} ${TIERS[t].en.toUpperCase()} · ${TIERS[t].th}`}</div>
      <div class="mkg-name">${esc(I.name)} ${I.variant ? `<span>· ${esc(I.variant)}</span>` : ''}</div>${!isNew ? `<div class="mkg-sub">ใบซ้ำแลกเป็นแต้มได้ ${I.pt} แต้ม</div>` : ''}`;
  const cards = multi
    ? `<div class="mkg-multi">${list.map((r, i) => { const q = parse(r.id), L = looks[i]; return `<button type="button" class="mkg-mc t-${q.k}${L.gold ? ' hint' : ''}" data-i="${i}"${PITY_TXT[r.pity] ? ' data-pity="1"' : ''} style="--rot:${Math.round(Math.random() * 40 - 20)}deg;--dy:${Math.round(Math.random() * 6 - 3)}px" aria-label="แคปซูลที่ ${i + 1}${PITY_TXT[r.pity] ? ' ' + PITY_TXT[r.pity] : ''} แตะเพื่อเปิด"><span class="mkg-ballw"><span class="mkg-ballr">${capBall(L, u + 'b' + i)}</span></span><span class="mkg-flip"><span class="mkg-front">${card(r.id, { size: 's' })}</span></span>${PITY_TXT[r.pity] ? `<b class="mkg-pity" style="--pd:${i * 120 + 2700}ms" aria-hidden="true">${PITY_TXT[r.pity]}</b>` : ''}${r.isNew ? '<b class="mkg-new">ใหม่</b>' : ''}</button>`; }).join('')}</div>`
    : `<div class="mkg-cw"><div class="mkg-flip">${BACK}<div class="mkg-front">${card(best.id, { size: 'l' })}</div></div></div>`;
  host.insertAdjacentHTML('beforeend', `<div class="mkg t-${k}${ov ? ' ov' : ''}${multi ? ' multi' : ''}${hint ? ' hint' : ''}" tabindex="-1" role="group" aria-label="กาชาแมวกวัก">
    <div class="mkg-bg"></div><div class="mkg-dim"></div>
    <div class="mkg-beams"><i></i></div>
    <div class="mkg-mach">${machineSVG(!!c.g)}</div>
    <div class="mkg-cap"><div class="mkg-capin">${capSVG(t === 4 ? 'l' : k, u)}<div class="mkg-capm">${capSVG('m', u + 'x')}</div><div class="mkg-capx${looks[0].disg ? ' disg' : ''}">${multi ? capSVG('x', u + 'n') : capBall(looks[0], u + 'n')}</div></div></div>
    <div class="mkg-ring"></div><div class="mkg-flash"></div>
    ${cards}
    <div class="mkg-parts">${t >= 2 ? Array.from({ length: t === 4 ? 16 : 9 }, (_, i) => `<i style="--x:${(Math.cos(i * 2.4) * (36 + (i % 3) * 8)).toFixed(0)}vmin;--y:${(Math.sin(i * 2.4) * (30 + (i % 4) * 7)).toFixed(0)}vmin;animation-delay:${(i % 5) * .25}s"></i>`).join('') : ''}</div>
    <div class="mkg-tap" aria-hidden="true">แตะเพื่อเปิด</div>${!multi && PITY_TXT[best.pity] ? `<div class="mkg-ptag">🎫 ${PITY_TXT[best.pity]}</div>` : ''}
    <div class="mkg-info" aria-live="polite">${infoHtml}</div>
    ${multi ? `<div class="mkg-gb"><span class="mkg-left" aria-live="polite">แตะแคปซูลลูกไหนก็ได้เพื่อเปิด</span><button type="button" class="mk-btn gold mkg-openall">เปิดทั้งหมด</button></div>` : ''}
    <div class="mkg-btns">${againN ? `<button type="button" class="mk-btn gold mkg-again" data-n="${againN}">🎰 หมุนอีก${againN > 1 ? ' ×' + againN : ''} (เหลือตั๋ว${c.g ? 'พิเศษ ' : ' '}${tk} ใบ)</button>` : ''}<button type="button" class="mk-btn ${againN ? 'ghost' : 'gold'} mkg-album">📖 ดูสมุดสะสม</button>${ov || opt.onClose ? `<button type="button" class="mk-btn ghost mkg-close">ปิด</button>` : ''}</div>
    <div class="mkg-skip">แตะเพื่อข้าม</div><div class="mkg-zoom" hidden></div></div>`);
  const R = host.querySelector('.mkg:last-child'), Q = s => R.querySelector(s);
  const setSh = () => { if (R.isConnected) R.style.setProperty('--sh', R.clientHeight + 'px'); }; setSh(); addEventListener('resize', setSh);
  const mach = Q('.mkg-mach'), capEl = Q('.mkg-cap'), flash = Q('.mkg-flash'), ring = Q('.mkg-ring');
  const target = Q('.mkg-cw') || Q('.mkg-multi'), mcs = [...R.querySelectorAll('.mkg-mc')];
  /* สถานะ: intro (ตู้หมุน) → wait (รอแตะแคปซูล) → opening → end · ×10: intro → grid (แตะเปิดทีละใบ) → end */
  let CS = 1.7, st = 'intro', anims = [], timers = [], phase = 0, abortRes = null, abortP = null, at = '', allMode = false;
  const newPhase = () => { if (abortRes) abortRes(); abortP = new Promise(r => { abortRes = r; }); return ++phase; };
  const stopAll = () => { anims.forEach(a => { try { a.cancel(); } catch (e) {} }); anims = []; timers.forEach(clearTimeout); timers = []; };
  const A = (node, kf, o2) => { if (!node || !node.animate) return { finished: Promise.resolve() }; const a = node.animate(kf, Object.assign({ fill: 'forwards' }, o2)); anims.push(a); return a; };
  const wait = ms => { const p = abortP; return Promise.race([new Promise(r => timers.push(setTimeout(r, ms))), p]); };
  const fin = a => { const p = abortP; return Promise.race([a.finished.catch(() => {}), p]); };
  const skipLbl = s => { const e = Q('.mkg-skip'); if (e) e.textContent = s; };
  let res, finishP = new Promise(r => { res = r; });

  function final(fx) {
    if (st === 'end') return; st = 'end'; newPhase(); stopAll();
    R.classList.remove('dimmed', 'waiting', 'grid'); R.classList.add('open', 'end');
    mcs.forEach(m => m.classList.add('shown'));
    if (fx && t >= 3) { R.classList.add('boom'); if (MK().rain) MK().rain(t === 4 ? 36 : 22); else ding(true); }
    else if (fx) ding(t >= 2);
    const b = Q('.mkg-again') || Q('.mkg-album'); setTimeout(() => b && b.focus({ preventScroll: true }), 50);
  }
  function geo() {
    const sr = R.getBoundingClientRect(), ch = R.querySelector('.mm-chute').getBoundingClientRect();
    const cx = ch.left + ch.width / 2 - sr.left, cy = ch.top + ch.height * .45 - sr.top;
    capEl.style.left = cx + 'px'; capEl.style.top = cy + 'px';
    const dx = sr.width / 2 - cx, dy = sr.height * (multi ? .40 : .41) - cy;
    at = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
    if (!multi) {   // ลูกเดี่ยว = ขนาดเดียวกับลูกใน ×10: วัดจากตารางจำลองที่มองไม่เห็น
      const pr = document.createElement('div'); pr.className = 'mkg-multi'; pr.style.visibility = 'hidden'; pr.innerHTML = '<span class="mkg-mc"><span class="mkg-ballw"></span></span>' + '<span class="mkg-mc"></span>'.repeat(4);
      R.appendChild(pr); const bw = pr.querySelector('.mkg-ballw').getBoundingClientRect().width; pr.remove();
      const cw = capEl.querySelector('.mkg-capx').getBoundingClientRect().width / (parseFloat(getComputedStyle(capEl).transform.split(',')[0].replace('matrix(', '')) || 1);
      if (bw > 0 && cw > 0) CS = bw / cw;
    }
    return { dx, dy };
  }
  /* แคปซูลรอแตะกลางจอ */
  function enterWait() {
    newPhase(); stopAll();
    mach.style.opacity = '0'; capEl.style.opacity = '1'; capEl.style.transform = `${at} scale(${CS})`;
    st = 'wait'; R.classList.add('waiting'); if (hint) R.classList.add('dimmed'); skipLbl('');
  }
  async function open() {
    const my = newPhase(); st = 'opening';
    if (!multi && looks[0].disg && !RM()) {   // ลูกหลอก: เปลือกธรรมดาร้าว แสงทองทะลัก ก่อนเผยระดับจริง
      R.classList.remove('waiting'); const cx = capEl.querySelector('.mkg-capx'); cx.classList.add('crack'); R.classList.add('hint', 'dimmed'); ding(false);
      await fin(A(capEl, [{ transform: `${at} scale(${CS})` }, { transform: `${at} scale(${CS * 1.07}) rotate(-6deg)` }, { transform: `${at} scale(${CS * 1.05}) rotate(6deg)` }, { transform: `${at} scale(${CS * 1.06})` }], { duration: 520 }));
      if (my !== phase) return;
      A(flash, [{ opacity: 0 }, { opacity: .6 }, { opacity: 0 }], { duration: 320 });
      await wait(320); if (my !== phase) return;
    }
    R.classList.remove('waiting'); R.classList.add('open', 'charge'); ding(false);
    if (t >= 3) R.classList.add('dimmed');
    const wob = [1, 1, 2, 3, 4][t], ampl = [6, 8, 10, 12, 14][t];
    for (let i = 0; i < wob; i++) {
      const s = CS * (1 + i * .035);
      await fin(A(capEl, [{ transform: `${at} scale(${s}) rotate(0)`, opacity: 1 }, { transform: `${at} scale(${s * 1.025}) rotate(${-ampl - i * 2}deg)`, opacity: 1 }, { transform: `${at} scale(${s}) rotate(${ampl + i * 2}deg)`, opacity: 1 }, { transform: `${at} scale(${s * 1.035}) rotate(0)`, opacity: 1 }], { duration: Math.max(240, 360 - i * 40), easing: 'ease-in-out' }));
      if (my !== phase) return;
      if (t === 4 && i === 1) {   // เห็นเป็นทองก่อน แล้วแตกเป็นรุ้ง
        A(flash, [{ opacity: 0 }, { opacity: .8 }, { opacity: 0 }], { duration: 380 });
        R.classList.add('rainbow'); ding(false);
        await wait(240); if (my !== phase) return;
      }
    }
    pop();
    target.style.visibility = 'visible';
    const flip = target.querySelector('.mkg-flip');
    await fin(A(target, [{ transform: 'translate(-50%,-50%) scale(.25) rotate(-10deg)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1.06) rotate(2deg)', opacity: 1, offset: .7 }, { transform: 'translate(-50%,-50%) scale(1) rotate(0)', opacity: 1 }], { duration: 480, easing: 'cubic-bezier(.2,1.2,.4,1)' }));
    if (my !== phase) return;
    if (t >= 3) { await wait(t === 4 ? 420 : 260); if (my !== phase) return; }
    await fin(A(flip, [{ transform: 'rotateY(180deg) scale(1)' }, { transform: 'rotateY(90deg) scale(1.08)', offset: .5 }, { transform: 'rotateY(0deg) scale(1)' }], { duration: t >= 3 ? 720 : 520, easing: 'cubic-bezier(.4,0,.2,1)' }));
    flip.style.transform = 'rotateY(0deg)';
    if (my !== phase) return;
    final(true);
  }
  function pop() {
    R.classList.add('popped');
    capEl.querySelectorAll('.ct').forEach(n => A(n, [{ transform: 'translate(0,0) rotate(0)' }, { transform: 'translate(-26px,-46px) rotate(-38deg)', opacity: 0 }], { duration: 520, easing: 'cubic-bezier(.2,.7,.4,1)' }));
    capEl.querySelectorAll('.cb').forEach(n => A(n, [{ transform: 'translate(0,0) rotate(0)' }, { transform: 'translate(22px,40px) rotate(30deg)', opacity: 0 }], { duration: 520, easing: 'cubic-bezier(.2,.7,.4,1)' }));
    A(capEl, [{ transform: `${at} scale(${CS * 1.12})`, opacity: 1 }, { transform: `${at} scale(${CS * 1.24})`, opacity: 0 }], { duration: 520, easing: 'ease-in' });
    A(ring, [{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 1 }, { transform: 'translate(-50%,-50%) scale(2.6)', opacity: 0 }], { duration: 620, easing: 'ease-out' });
    A(flash, [{ opacity: 0 }, { opacity: R.classList.contains('open') && t >= 3 ? .95 : .5, offset: .2 }, { opacity: 0 }], { duration: R.classList.contains('open') && t >= 3 ? 700 : 420 });
  }
  /* ×10: แคปซูลแตกเป็นการ์ดคว่ำ 10 ใบ แล้วรอแตะ */
  async function toGrid(skip) {
    const my = newPhase();
    if (skip) { stopAll(); mach.style.opacity = '0'; }
    capEl.style.opacity = '0';
    st = 'grid'; R.classList.add('grid'); skipLbl('');
    target.style.visibility = 'visible'; target.style.opacity = '1';
    if (skip || RM()) return;
    /* แคปซูลหล่นจากตู้ทีละลูก เด้งแล้ววางเรียงสองแถว */
    const balls = mcs.map(m => m.querySelector('.mkg-ballw')), ch = R.querySelector('.mm-chute').getBoundingClientRect();
    const ox = ch.left + ch.width / 2, oy = ch.top + ch.height * .5;
    await Promise.race([Promise.all(balls.map((b, i) => { const r = b.getBoundingClientRect(), dx = ox - (r.left + r.width / 2), dy = oy - (r.top + r.height / 2);   // ออกจากช่องตู้ แล้วพุ่งโค้งไปลงที่
      return A(b, [{ transform: `translate(${dx}px,${dy}px) scale(.35) rotate(-320deg)`, opacity: 0 }, { transform: `translate(${dx}px,${dy + 8}px) scale(.45) rotate(-280deg)`, opacity: 1, offset: .12 }, { transform: `translate(${dx * .45}px,${Math.min(dy, 0) * .5 - 70}px) scale(.85) rotate(-110deg)`, offset: .45 }, { transform: 'translate(0,0) scale(1.06,.9) rotate(0deg)', offset: .72 }, { transform: 'translate(0,-12px) scale(.97,1.03)', offset: .86 }, { transform: 'translate(0,0) scale(1)', opacity: 1 }], { duration: 720, delay: i * 120, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'backwards' }).finished; })), abortP]);
    if (my !== phase) return;
    balls.forEach(b => b.getAnimations().forEach(a => a.cancel()));
  }
    function left() { return mcs.filter(m => !m.classList.contains('shown') && !m.classList.contains('flipping')); }
  /* เปิดแคปซูล: สั่น → (ลูกหลอก: ร้าวแสงทอง) → บิดฝาแยก แสงทะลัก → การ์ดเด้งออกจากในลูกแล้วพลิกเข้าที่ */
  async function flipOne(m, quick) {
    if (st !== 'grid' || m.classList.contains('shown') || m.classList.contains('flipping')) return;
    const i = +m.dataset.i, q = parse(list[i].id).t, L = looks[i], f = m.querySelector('.mkg-flip'), bw = m.querySelector('.mkg-ballw'), br = m.querySelector('.mkg-ballr');
    const ct = m.querySelector('.ct'), cb = m.querySelector('.cb'), lt = m.querySelector('.lt'), ball = m.querySelector('.ball');
    m.classList.add('flipping'); m.setAttribute('aria-label', `${info(list[i].id).name} ${TIERS[q].en}${list[i].isNew ? ' ใหม่' : ''}`);
    const an = (n, kf, o2) => n.animate(kf, Object.assign({ fill: 'forwards' }, o2));
    if (!RM()) {
      const sp = quick ? .55 : 1;
      await an(br, [{ transform: 'rotate(var(--rot))' }, { transform: 'rotate(calc(var(--rot) - 14deg))' }, { transform: 'rotate(calc(var(--rot) + 12deg))' }, { transform: 'rotate(calc(var(--rot) - 8deg))' }, { transform: 'rotate(0deg)' }], { duration: 420 * sp, easing: 'ease-in-out' }).finished.catch(() => {});
      if (L.disg && !quick) { m.classList.add('crack'); ding(false); await an(br, [{ transform: 'scale(1)' }, { transform: 'scale(1.12) rotate(-5deg)' }, { transform: 'scale(1.08) rotate(5deg)' }, { transform: 'scale(1.1)' }], { duration: 480 }).finished.catch(() => {}); }
      else if (L.disg) m.classList.add('crack');
      m.classList.add('opening');
      an(ct, [{ transform: 'translate(0,0) rotate(0)' }, { transform: 'translate(0,-6px) rotate(-18deg)', offset: .35 }, { transform: 'translate(-10px,-40px) rotate(-55deg)', opacity: 0 }], { duration: 520 * sp, easing: 'cubic-bezier(.3,.6,.4,1)' });
      an(cb, [{ transform: 'translate(0,0)' }, { transform: 'translate(0,4px) rotate(8deg)', offset: .35 }, { transform: 'translate(8px,26px) rotate(25deg)', opacity: 0 }], { duration: 520 * sp, easing: 'cubic-bezier(.3,.6,.4,1)' });
      an(lt, [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1.3)', offset: .4 }, { opacity: 0, transform: 'scale(2)' }], { duration: 600 * sp });
      await new Promise(r => setTimeout(r, 200 * sp));
      const a1 = an(f, [{ transform: 'translateY(30%) scale(.15) rotateY(90deg)', opacity: 0 }, { transform: 'translateY(-12%) scale(1.12) rotateY(40deg)', opacity: 1, offset: .55 }, { transform: 'translateY(0) scale(1) rotateY(0deg)', opacity: 1 }], { duration: (q >= 3 ? 620 : 460) * sp, easing: 'cubic-bezier(.2,1.1,.4,1)' });
      an(bw, [{ opacity: 1 }, { opacity: 0 }], { duration: 400 * sp, delay: 150 * sp });
      await a1.finished.catch(() => {});
    }
    f.style.transform = 'none'; f.style.opacity = '1'; f.getAnimations().forEach(a => a.cancel());
    m.classList.remove('flipping', 'opening'); m.classList.add('shown');
    if (q >= 3 && !quick && !RM()) A(flash, [{ opacity: 0 }, { opacity: .45 }, { opacity: 0 }], { duration: 360 });
    if (q >= 2) ding(q >= 3); else if (!quick) ding(false);
    const n = mcs.filter(x => !x.classList.contains('shown')).length, lb = Q('.mkg-left');
    if (lb) lb.textContent = n ? `เหลืออีก ${n} ลูก` : '';
    if (!n && st === 'grid') { const my = phase; timers.push(setTimeout(() => { if (my === phase) final(true); }, 450)); }
  }
  async function openAll() {
    if (allMode) { left().forEach(m => { m.classList.add('shown'); }); return final(true); }
    allMode = true; const ob = Q('.mkg-openall'); if (ob) ob.textContent = 'แตะเพื่อเปิดทันที';
    const order = left().sort((a, b) => parse(list[a.dataset.i].id).t - parse(list[b.dataset.i].id).t || a.dataset.i - b.dataset.i);
    for (const m of order) { if (st !== 'grid') return; flipOne(m, true); await new Promise(r => setTimeout(r, 150)); }
  }

  R.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (st === 'intro') { return multi ? toGrid(true) : enterWait(); }
    if (st === 'wait') return open();
    if (st === 'opening') return final(true);
    if (st === 'grid') {
      if (b && b.classList.contains('mkg-openall')) return openAll();
      const m = e.target.closest('.mkg-mc');
      if (m) return m.classList.contains('shown') ? zoomShow(list[m.dataset.i].id) : flipOne(m);
      if (!Q('.mkg-zoom').hidden) return zoomHide();
      return;
    }
    if (!b) { if (e.target.closest('.mkg-zoom')) zoomHide(); return; }
    if (b.classList.contains('mkg-zx')) return zoomHide();
    if (b.classList.contains('mkg-mc')) return zoomShow(list[b.dataset.i].id);
    if (b.classList.contains('mkg-again')) { b.disabled = true; b.innerHTML = '<i class="mk-spin"></i> กำลังหมุน…'; if (opt.onAgain) opt.onAgain(+b.dataset.n); return finish('again'); }
    if (b.classList.contains('mkg-album')) { if (opt.onAlbum) opt.onAlbum(); return finish('album'); }
    if (b.classList.contains('mkg-close')) { if (opt.onClose) opt.onClose(); return finish('close'); }
  });
  R.addEventListener('keydown', e => {
    const go = e.key === 'Enter' || e.key === ' ';
    if (st === 'intro' && (go || e.key === 'Escape')) { e.preventDefault(); multi ? toGrid(true) : enterWait(); }
    else if (st === 'wait' && (go || e.key === 'Escape')) { e.preventDefault(); open(); }
    else if (st === 'opening' && (go || e.key === 'Escape')) { e.preventDefault(); final(true); }
    else if (e.key === 'Escape' && !Q('.mkg-zoom').hidden) zoomHide();
    else if (st === 'grid' && e.key === 'Escape') { e.preventDefault(); openAll(); }   // ปุ่มกลับตอนเหลือลูกยังไม่เปิด = เปิดให้หมด แล้วกดอีกทีค่อยปิด
    else if (st === 'end' && e.key === 'Escape' && (ov || opt.onClose)) { if (opt.onClose) opt.onClose(); finish('close'); }
  });
  function finish(act) { removeEventListener('resize', setSh); if (act === 'close' && ov) close(); res(act); }
  function zoomShow(id) {
    const z = Q('.mkg-zoom'); z.hidden = false;
    const r = list.find(x => x.id === id) || {};
    z.innerHTML = `<div class="mkg-zc">${card(id, { size: 'l' })}<div class="mkg-zt">${r.isNew ? '<b class="mkg-badge new">ใหม่!</b>' : ''} ${esc(info(id).variant)}</div><button type="button" class="mk-btn ghost mkg-zx">ปิด</button></div>`;
    setTimeout(() => { const b = z.querySelector('.mkg-zx'); b && b.focus({ preventScroll: true }); }, 30);
  }
  function zoomHide() { const z = Q('.mkg-zoom'); z.hidden = true; z.innerHTML = ''; }

  async function run() {
    R.focus({ preventScroll: true });
    const { dx, dy } = geo();
    if (RM()) { return multi ? toGrid(true) : enterWait(); }
    const my = newPhase();
    const knob = R.querySelector('.mm-knob'), capsIn = R.querySelector('.mm-caps'), glow = R.querySelector('.mm-glow');
    await fin(A(mach, [{ transform: 'translate(-50%,-46%) scale(.9)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,1.4,.4,1)' }));
    if (my !== phase) return;
    if (hint) {   // Epic ขึ้นไป: ตู้สั่น + เรืองทองแบบเดียวกันทุกระดับ
      A(glow, [{ opacity: 0 }, { opacity: .85 }, { opacity: .45 }, { opacity: .85 }], { duration: 800, iterations: 2 });
      await fin(A(mach, Array.from({ length: 9 }, (_, i) => ({ transform: `translate(calc(-50% + ${i % 2 ? 4 : -4}px),-50%) rotate(${i % 2 ? 1.2 : -1.2}deg)` })).concat([{ transform: 'translate(-50%,-50%)' }]), { duration: 700 }));
      if (my !== phase) return;
    }
    A(capsIn, [{ transform: 'translate(0,0)' }, { transform: 'translate(-6px,-10px) rotate(-6deg)' }, { transform: 'translate(5px,-4px) rotate(5deg)' }, { transform: 'translate(-3px,-12px) rotate(-3deg)' }, { transform: 'translate(0,0)' }], { duration: 900, easing: 'ease-in-out' });
    A(mach, [{ transform: 'translate(-50%,-50%) scale(1)' }, { transform: 'translate(-50%,-50%) scale(1.02,.98)' }, { transform: 'translate(-50%,-50%) scale(.99,1.01)' }, { transform: 'translate(-50%,-50%) scale(1)' }], { duration: 900 });
    await fin(A(knob, [{ transform: 'rotate(0)' }, { transform: 'rotate(-20deg)', offset: .15 }, { transform: 'rotate(360deg)' }], { duration: 950, easing: 'cubic-bezier(.5,0,.3,1)' }));
    if (my !== phase) return;
    if (multi) { A(mach, [{ opacity: 1 }, { opacity: 1, offset: .55 }, { opacity: 0 }], { duration: 2000, easing: 'ease-in' }); return toGrid(false); }   // ตู้ค่อย ๆ จางขณะแคปซูลไหลออก
    await fin(A(capEl, [{ transform: 'translate(-50%,-80%) scale(.5)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(.62)', opacity: 1, offset: .35 }, { transform: 'translate(-50%,10%) scale(.66)', opacity: 1, offset: .7 }, { transform: 'translate(-50%,-6%) scale(.66)', opacity: 1, offset: .85 }, { transform: 'translate(-50%,0%) scale(.66)', opacity: 1 }], { duration: 620, easing: 'ease-in' }));
    if (my !== phase) return;
    A(mach, [{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }, { transform: 'translate(-50%,-38%) scale(.86)', opacity: 0 }], { duration: 480, easing: 'ease-in' });
    await fin(A(capEl, [{ transform: 'translate(-50%,0%) scale(.66)', opacity: 1 }, { transform: `translate(calc(-50% + ${dx * .5}px), calc(-50% + ${dy * .5 - 60}px)) scale(1.2) rotate(-8deg)`, opacity: 1, offset: .55 }, { transform: `${at} scale(${CS}) rotate(0)`, opacity: 1 }], { duration: 620, easing: 'cubic-bezier(.3,.6,.3,1)' }));
    if (my !== phase) return;
    if (multi) return;
    enterWait();
  }
  requestAnimationFrame(() => run().catch(() => (multi ? toGrid(true) : enterWait())));
  return finishP;
}

/* ───────── 📖 สมุดสะสม ───────── */
function album(el, data) {
  const host = mount(el), ov = isOv(host);
  let D = norm(data || {}), view = 'all', zi = -1, zList = [], sel = {};
  const root = document.createElement('div'); root.className = 'mka' + (ov ? ' ov' : '');
  host.appendChild(root);
  function norm(d) {
    const c = d.c && typeof d.c === 'object' ? d.c : d.have && typeof d.have === 'object' ? d.have : {};
    const ptOf = d.ptOf || { n: 1, r: 2, e: 4, l: 10, m: 30 };
    return { c, t: Math.max(0, +(d.t != null ? d.t : d.tickets) || 0), total: +d.total || 50, pt: Math.max(0, +d.pt || 0), swap: +d.swap || 5, ptOf, pity: d.pity || null, rates: Array.isArray(d.rates) && d.rates.length ? d.rates : null, got: Array.isArray(d.got) ? d.got : [], daily: d.daily, embed: !!d.embed,
      onSpin: d.onSpin, onSwap: d.onSwap, onClose: d.onClose };
  }
  const cntOf = id => getC(D.c, id);
  const spare = id => Math.max(0, cntOf(id) - 1);
  function draw() {
    const have = ALL.filter(id => cntOf(id) > 0).length, pct = Math.round(have / D.total * 100);
    const tc = TIERS.map(T => ALL.filter(id => id.endsWith(T.k) && cntOf(id) > 0).length);
    const chips = [['all', 'ทั้งหมด', `${have}/${D.total}`]].concat(TIERS.map((T, i) => [T.k, T.en, `${tc[i]}/10`]));
    let body = '';
    if (view === 'swap') body = swapHtml();
    else if (view === 'all') body = POSES.map((P, p) => {
      const ids = 'nrelm'.split('').map(k => `p${p}${k}`), got = ids.filter(id => cntOf(id) > 0).length;
      return `<section class="mka-sec"><div class="mka-sh"><b>${got ? esc(P.name) : '???'}</b><span class="mka-sn">${num(p, 0).slice(3)}–${num(p, 4).slice(3)}</span><span class="mka-sc${got === 5 ? ' full' : ''}">${got === 5 ? 'ครบชุด ✓' : got + '/5'}</span></div>
        <div class="mka-row">${ids.map(id => slot(id)).join('')}</div></section>`;
    }).join('');
    else body = `<div class="mka-grid">${ALL.filter(id => id.endsWith(view)).map(id => slot(id)).join('')}</div>`;
    const pity = D.pity ? `<div class="mka-pity">${D.pity.e != null ? `<span>อีก <b>${D.pity.e}</b> ครั้ง การันตี Epic ขึ้นไป</span>` : ''}${D.pity.l != null ? `<span>อีก <b>${D.pity.l}</b> ครั้ง การันตี Legend ขึ้นไป</span>` : ''}</div>` : '';
    const spareN = ALL.reduce((s, id) => s + spare(id), 0);
    if (D.embed) { root.classList.add('embed'); root.innerHTML = `<div class="mka-pg e"><span>สะสมแล้ว <b>${have}/${D.total}</b></span><i><em style="width:${pct}%"></em></i></div><div class="mka-chips" role="tablist">${chips.map(([v, l, n]) => `<button type="button" role="tab" aria-selected="${view === v}" class="mka-chip${view === v ? ' on' : ''}${v !== 'all' ? ' c-' + v : ''}" data-v="${v}">${l} <small>${n}</small></button>`).join('')}</div><div class="mka-body">${body}</div><div class="mka-zoom" hidden></div>`; return; }
    root.innerHTML = `<div class="mka-top">${ov ? `<button type="button" class="mka-x" aria-label="ปิด">✕</button>` : ''}
      <div class="mka-hd"><h2>สมุดสะสมแมวกวัก</h2><div class="mka-pg"><span>สะสมแล้ว <b>${have}/${D.total}</b></span><i><em style="width:${pct}%"></em></i></div></div>
      <button type="button" class="mk-btn gold mka-spin"${D.t ? '' : ' disabled'}>🎰 หมุน<small>ตั๋ว ${D.t} ใบ</small></button></div>
      <div class="mka-pts"><div class="mka-ptm" aria-label="แต้ม ${D.pt} จาก ${D.swap}"><span>แต้มแลกตั๋ว</span>${Array.from({ length: D.swap }, (_, i) => `<i class="${i < D.pt ? 'on' : ''}"></i>`).join('')}<b>${D.pt}/${D.swap}</b></div>
        <button type="button" class="mka-tab${view === 'swap' ? ' on' : ''}" data-v="swap">♻ แลกใบซ้ำ${spareN ? ` <em>${spareN}</em>` : ''}</button></div>
      ${pity}
      <div class="mka-chips" role="tablist">${chips.map(([v, l, n]) => `<button type="button" role="tab" aria-selected="${view === v}" class="mka-chip${view === v ? ' on' : ''}${v !== 'all' ? ' c-' + v : ''}" data-v="${v}">${l} <small>${n}</small></button>`).join('')}</div>
      <div class="mka-body">${body}</div>
      <details class="mka-rate"><summary>อัตราการออก</summary><table>${(D.rates || RATES).map(r => { const T = TIERS[TI[r.k]] || TIERS[0]; return `<tr><td><span class="mka-dot c-${T.k}"></span>${esc(r.name || T.en)} <small>${esc(r.th || T.th)}</small></td><td class="num">${r.p}%</td><td class="num">${(D.ptOf[T.k] || T.pt)} แต้ม/ใบซ้ำ</td></tr>`; }).join('')}</table>
        <p>ทุก 5 แต้ม = ตั๋ว 1 ใบ · แต้มที่เหลือเก็บไว้ต่อ</p></details>
      ${D.got.length ? `<details class="mka-rate"><summary>ตั๋วที่ได้ล่าสุด</summary><ul class="mka-got">${D.got.slice(0, 8).map(g => `<li><span>${esc(g.why || '')}</span><b>+${+g.n || 0}</b></li>`).join('')}</ul></details>` : ''}
      <div class="mka-zoom" hidden></div>`;
  }
  function slot(id) {
    const n = cntOf(id), I = info(id);
    return `<button type="button" class="mka-slot" data-id="${id}" aria-label="${n ? `${I.no} ${I.name} ${I.tierEn}${n > 1 ? ` มี ${n} ใบ` : ''}` : `${I.no} ยังไม่มี`}">${card(id, { size: 's', owned: n > 0, count: n })}</button>`;
  }
  function swapHtml() {
    const nr = ALL.filter(id => /[nr]$/.test(id)), nrN = nr.reduce((s, id) => s + spare(id), 0), nrPt = nr.reduce((s, id) => s + spare(id) * D.ptOf[id.slice(-1)], 0);
    const hi = ALL.filter(id => /[elm]$/.test(id) && spare(id) > 0);
    const selPt = Object.keys(sel).reduce((s, id) => s + (sel[id] || 0) * D.ptOf[id.slice(-1)], 0);
    const prev = pt => { const tot = D.pt + pt; return `${pt} แต้ม → ตั๋ว <b>${Math.floor(tot / D.swap)}</b> ใบ${tot % D.swap ? ` · เหลือ ${tot % D.swap} แต้ม` : ''}`; };
    return `<div class="mka-swap"><p class="mka-note">การ์ดในสมุดจะเหลือไว้อย่างน้อย 1 ใบเสมอ · Normal ${D.ptOf.n} · Rare ${D.ptOf.r} · Epic ${D.ptOf.e} · Legend ${D.ptOf.l} · Mythic ${D.ptOf.m} แต้ม</p>
      <div class="mka-sw1"><div><b>Normal / Rare ซ้ำ ${nrN} ใบ</b><span>${nrN ? prev(nrPt) : 'ยังไม่มีใบซ้ำ'}</span></div><button type="button" class="mk-btn ink mka-auto"${nrN ? '' : ' disabled'}>แลกใบซ้ำ Normal/Rare ทั้งหมด</button></div>
      <h3>Epic / Legend / Mythic ซ้ำ <small>เลือกเองทีละใบ</small></h3>
      ${hi.length ? `<div class="mka-sel">${hi.map(id => { const I = info(id), s = sel[id] || 0; return `<div class="mka-si" data-id="${id}"><div class="mka-sc2">${card(id, { size: 's', count: cntOf(id) })}</div><div class="mka-sd"><b>${esc(I.short)}</b><span class="c-${I.tier}">${I.tierEn} · ${D.ptOf[I.tier]} แต้ม</span><small>มี ${cntOf(id)} ใบ · แลกได้ ${spare(id)}</small>
        <div class="mka-step"><button type="button" data-d="-1" aria-label="ลด"${s ? '' : ' disabled'}>−</button><output>${s}</output><button type="button" data-d="1" aria-label="เพิ่ม"${s < spare(id) ? '' : ' disabled'}>＋</button></div></div></div>`; }).join('')}</div>
        <div class="mka-sw2"><span>${selPt ? prev(selPt) : 'ยังไม่ได้เลือก'}</span><button type="button" class="mk-btn gold mka-pick"${selPt ? '' : ' disabled'}>แลกใบที่เลือก</button></div>` : `<p class="mka-empty">ยังไม่มีใบซ้ำระดับ Epic ขึ้นไป</p>`}</div>`;
  }
  function zoom(id) {
    zList = view === 'all' || view === 'swap' ? ALL : ALL.filter(x => x.endsWith(view));
    zi = zList.indexOf(id); if (zi < 0) return;
    drawZoom();
  }
  function drawZoom() {
    const z = root.querySelector('.mka-zoom'), id = zList[zi], n = cntOf(id), I = info(id);
    z.hidden = false;
    z.innerHTML = `<div class="mkz-bd"></div><div class="mkz-in" role="dialog" aria-modal="true" aria-label="${n ? esc(I.name) : I.no}">
      <button type="button" class="mkz-x" aria-label="ปิด">✕</button>
      <div class="mkz-card t-${n ? I.tier : 'u'}">${card(id, { size: 'l', owned: n > 0, count: n })}</div>
      <div class="mkz-meta">${n ? `<div class="mkz-tier c-${I.tier}">${'★'.repeat(I.stars)} ${I.tierEn.toUpperCase()} · ${I.tierTh}</div><div class="mkz-nm">${esc(I.name)}</div><div class="mkz-v">${esc(I.variant)} · ${I.no}</div><p class="mkz-f">“${esc(I.flavor)}”</p><div class="mkz-c">มีอยู่ <b>${n}</b> ใบ${n > 1 ? ` · ใบซ้ำแลกได้ ${(n - 1) * D.ptOf[I.tier]} แต้ม` : ''}</div>`
        : `<div class="mkz-nm">${I.no} · ยังไม่มีการ์ดใบนี้</div><p class="mkz-f">หมุนกาชาเพื่อสะสมให้ครบ 50 ใบ</p>`}</div>
      <div class="mkz-nav"><button type="button" class="mkz-p" aria-label="ใบก่อน">‹</button><span>${zi + 1}/${zList.length}</span><button type="button" class="mkz-n" aria-label="ใบถัดไป">›</button></div></div>`;
    const cardEl = z.querySelector('.mkz-card');
    if (n && !RM()) {
      cardEl.addEventListener('pointermove', e => { const r = cardEl.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; cardEl.style.setProperty('--rx', (-y * 14).toFixed(1) + 'deg'); cardEl.style.setProperty('--ry', (x * 18).toFixed(1) + 'deg'); cardEl.style.setProperty('--mx', ((x + .5) * 100).toFixed(0) + '%'); cardEl.classList.add('tilt'); });
      cardEl.addEventListener('pointerleave', () => { cardEl.classList.remove('tilt'); cardEl.style.removeProperty('--rx'); cardEl.style.removeProperty('--ry'); });
    }
    let sx = null;
    z.querySelector('.mkz-in').addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
    z.querySelector('.mkz-in').addEventListener('touchend', e => { if (sx == null) return; const d = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(d) > 50) step(d < 0 ? 1 : -1); });
    setTimeout(() => { const b = z.querySelector('.mkz-x'); b && b.focus({ preventScroll: true }); }, 30);
  }
  const step = d => { zi = (zi + d + zList.length) % zList.length; drawZoom(); };
  const unzoom = () => { const z = root.querySelector('.mka-zoom'); if (!z || z.hidden) return; const id = zList[zi]; z.hidden = true; z.innerHTML = ''; zi = -1; const b = root.querySelector(`.mka-slot[data-id="${id}"]`); b && b.focus({ preventScroll: true }); };
  async function doSwap(cards) {
    if (typeof D.onSwap !== 'function') return;
    root.classList.add('is-busy');
    try { const r = await D.onSwap(cards); if (r && typeof r === 'object') { const keep = { onSpin: D.onSpin, onSwap: D.onSwap, onClose: D.onClose }; D = norm(Object.assign({}, r, keep)); sel = {}; ding(false); draw(); } }
    finally { root.classList.remove('is-busy'); }
  }
  root.addEventListener('click', e => {
    const b = e.target.closest('button, .mkz-bd'); if (!b) return;
    if (b.classList.contains('mkz-bd') || b.classList.contains('mkz-x')) return unzoom();
    if (b.classList.contains('mkz-p')) return step(-1);
    if (b.classList.contains('mkz-n')) return step(1);
    if (b.classList.contains('mka-x')) { if (D.onClose) D.onClose(); return close(); }
    if (b.classList.contains('mka-spin')) { if (D.onSpin) D.onSpin(); return; }
    if (b.dataset.v) { view = b.dataset.v === view && view === 'swap' ? 'all' : b.dataset.v; draw(); const f = root.querySelector(`[data-v="${view}"]`); f && f.focus({ preventScroll: true }); return; }
    if (b.classList.contains('mka-slot')) return zoom(b.dataset.id);
    if (b.classList.contains('mka-auto')) return doSwap(null);
    if (b.classList.contains('mka-pick')) { const c = {}; Object.keys(sel).forEach(id => { if (sel[id] > 0) c[id] = sel[id]; }); const pts = Object.keys(c).reduce((s2, id) => s2 + c[id] * D.ptOf[id.slice(-1)], 0); askSwap(root, `แลกการ์ดที่เลือกเป็น <b>${pts}</b> แต้ม · การ์ดใบแรกยังอยู่ในสมุด`).then(ok => ok && doSwap(c)); return; }
    if (b.dataset.d) { const id = b.closest('.mka-si').dataset.id; sel[id] = Math.max(0, Math.min(spare(id), (sel[id] || 0) + +b.dataset.d)); const y = window.scrollY; draw(); window.scrollTo(0, y); const nb = root.querySelector(`.mka-si[data-id="${id}"] [data-d="${b.dataset.d}"]`); (nb && !nb.disabled ? nb : root.querySelector(`.mka-si[data-id="${id}"] output`)) && (nb && !nb.disabled ? nb : root.querySelector('.mka-pick')).focus({ preventScroll: true }); }
  });
  root.addEventListener('keydown', e => {
    const z = root.querySelector('.mka-zoom'); if (!z || z.hidden) { if (e.key === 'Escape' && ov) close(); return; }
    if (e.key === 'Escape') unzoom(); else if (e.key === 'ArrowLeft') step(-1); else if (e.key === 'ArrowRight') step(1);
  });
  draw();
  return { el: root, update(d) { const keep = { onSpin: D.onSpin, onSwap: D.onSwap, onClose: D.onClose }; D = norm(Object.assign({}, d, keep)); sel = {}; draw(); }, close: () => (ov ? close() : root.remove()) };
}

/* ───────── ❓ ยืนยันก่อนแลกการ์ด Epic ขึ้นไป (ไม่ต้องถามอีกวันนี้ = LS mk:swapAsk) ───────── */
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
function askSwap(rootEl, summary, o) {
  o = o || {}; const KEY = o.key || 'mk:swapAsk';
  let skip = ''; try { skip = localStorage.getItem(KEY) || ''; } catch (e) {}
  if (skip === today()) return Promise.resolve(true);
  return new Promise(res => {
    const d = document.createElement('div'); d.className = 'mkx-dlg'; d.setAttribute('role', 'alertdialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'mkxDlgT');
    d.innerHTML = `<div class="mkx-dbd"></div><div class="mkx-dbox"><div class="mkx-dic" aria-hidden="true">${o.ic || '🙀'}</div><h3 id="mkxDlgT">${o.title || 'แน่ใจไหม? การ์ด Epic ขึ้นไปหายากนะ'}</h3><p>${summary}</p>
      <label class="mkx-chk"><input type="checkbox"> ไม่ต้องถามอีกวันนี้</label>
      <div class="mkx-drow"><button type="button" class="mk-btn ghost" data-a="0">ยกเลิก</button><button type="button" class="mk-btn ink" data-a="1">${o.yes || 'แลกเลย'}</button></div></div>`;
    (rootEl || document.body).appendChild(d);
    const prev = document.activeElement;
    const done = ok => { if (ok && d.querySelector('input').checked) { try { localStorage.setItem(KEY, today()); } catch (e) {} } d.remove(); try { prev && prev.focus && prev.focus({ preventScroll: true }); } catch (e) {} res(ok); };
    d.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) done(b.dataset.a === '1'); else if (e.target.classList.contains('mkx-dbd')) done(false); });
    d.addEventListener('keydown', e => { if (e.key === 'Escape') done(false); });
    setTimeout(() => d.querySelector('[data-a="0"]').focus(), 30);
  });
}

/* ───────── 📅 ปฏิทินเช็กอิน (ตราปั๊มอุ้งเท้า) ───────── */
const TH_M = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
const TH_MS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
const TH_W = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'];
const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const pd = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, m - 1, d || 1); };
const hsh = s => { let h = 7; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) % 997; return h; };
/* ตราปั๊ม: วงขอบหมึกแตก + อุ้งเท้า · เอียงตามวันที่ */
const STAMP = (key, cls) => { const r = (hsh(key) % 24) - 12, gap = hsh(key + 'g') % 40; return `<svg class="stp${cls ? ' ' + cls : ''}" viewBox="-20 -20 40 40" style="--r:${r}deg" aria-hidden="true">
  <circle r="16.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-dasharray="${18 + gap / 10} 1.6 ${7 + gap / 8} 1.2 30 2" stroke-linecap="round"/><circle r="13" fill="none" stroke="currentColor" stroke-width=".9" opacity=".6"/>
  <g fill="currentColor"><ellipse cx="0" cy="3.6" rx="5.6" ry="4.8"/><ellipse cx="-6.2" cy="-3" rx="2.2" ry="2.8" transform="rotate(-20 -6.2 -3)"/><ellipse cx="-2.2" cy="-6.6" rx="2.2" ry="2.8" transform="rotate(-6 -2.2 -6.6)"/><ellipse cx="2.4" cy="-6.6" rx="2.2" ry="2.8" transform="rotate(6 2.4 -6.6)"/><ellipse cx="6.4" cy="-3" rx="2.2" ry="2.8" transform="rotate(20 6.4 -3)"/></g>
  <g fill="var(--stp-paper,#fff)" opacity=".75"><circle cx="${-3 + gap % 5}" cy="4" r=".9"/><circle cx="11" cy="${-8 + gap % 6}" r=".8"/><circle cx="-12" cy="6" r=".7"/><circle cx="2" cy="-7" r=".55"/></g></svg>`; };
const GIFT = `<svg class="gft" viewBox="0 0 16 16" aria-hidden="true"><rect x="2" y="6" width="12" height="9" rx="1.5" fill="#f6c443" stroke="#1c1f1c" stroke-width="1.3"/><rect x="1.2" y="4" width="13.6" height="3.4" rx="1" fill="#e8503a" stroke="#1c1f1c" stroke-width="1.3"/><path d="M8 4 V15" stroke="#e8503a" stroke-width="2"/><path d="M8 4 C5 0 2.5 2.5 5 4 M8 4 C11 0 13.5 2.5 11 4" fill="none" stroke="#1c1f1c" stroke-width="1.3"/></svg>`;
function calRw(r) { if (!r) return ''; if (r.t) return `+${r.t} ตั๋ว`; if (r.pt) return `+${r.pt} แต้ม`; if (r.g) return `+${(INV[r.g] || [r.g])[0]}`; return ''; }

/* ───────── 🎪 หน้ากิจกรรม (กาชา · สมุด · ร้านแต้ม · ภารกิจ · ฉายา) ───────── */
const INV = { g_e: ['การันตี Epic+', '💜'], g_l: ['การันตี Legend+', '🌟'], g_m: ['การันตี Mythic', '🌈'] };
const SHOP_IC = { ticket: '🎟', gticket: GTK, g_e: '💜', g_l: '🌟', g_m: '🌈' };
const CATS = ['จ่ายไว', 'จ่ายบิล', 'ใจดี', 'สะสม', 'ดวง', 'ขาประจำ', 'เพื่อน', 'ช่วยแมวกวัก', 'ล้อเลียน'];
const CAT_IC = { 'ช่วยแมวกวัก': '🐞', 'จ่ายไว': '⚡', 'จ่ายบิล': '🧾', 'ใจดี': '💝', 'สะสม': '📖', 'ดวง': '🍀', 'ขาประจำ': '📅', 'เพื่อน': '👥', 'ล้อเลียน': '🤪' };
const TABS = [['gacha', 'กาชา', '🎰'], ['album', 'สมุดสะสม', '📖'], ['shop', 'ร้านแต้ม', '⭐'], ['ach', 'ภารกิจ', '🏅'], ['title', 'ฉายา', '🏷']];
/* 🏠 โฮมกิจกรรม: หน้าย่อย [ชื่อ, ไอคอนวาด] · ไอคอน SVG ลายเส้นเดียวกับแมว (หมึก #1c1f1c) */
const SUB = { god: 'ตู้เทพและมาร', gacha: 'กาชาปอง', album: 'สมุดสะสม', ach: 'ภารกิจ', cal: 'ปฏิทินเช็กอิน', shop: 'ร้านแลกแต้ม', title: 'ฉายา', game: 'ตู้เกม', friends: 'เพื่อน' };
const HI = {
  god: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 2l4 7 8-3-1 8 9 1-5 7 6 6-8 3 1 9-8-2-6 7-6-7-8 2 1-9-8-3 6-6-5-7 9-1-1-8 8 3z" fill="#ffd447" stroke="${K}" stroke-width="2" stroke-linejoin="round"/><path d="M13 17l2-7 7 5h4l7-5 2 7c2 3 2 6 1 9-2 6-7 8-12 8s-10-2-12-8c-1-3-1-6 1-9z" fill="#fff" stroke="${K}" stroke-width="2.2" stroke-linejoin="round"/><path d="M16.500 23q2.500-3 5 0M26.500 23q2.500-3 5 0" fill="none" stroke="${K}" stroke-width="2" stroke-linecap="round"/><path d="M22.500 27h3L24 28.700z" fill="${K}"/></svg>`,
  gacha: `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="13" y="4" width="22" height="5" rx="2.5" fill="#ffc93d" stroke="${K}" stroke-width="2"/><circle cx="24" cy="20" r="12" fill="#e9f4ff" stroke="${K}" stroke-width="2.2"/><g stroke="${K}" stroke-width="1.3"><circle cx="19" cy="24" r="4" fill="#ff5d7a"/><circle cx="28" cy="25" r="4" fill="#4aa3ff"/><circle cx="24" cy="17" r="4" fill="#ffc93d"/></g><path d="M16 14a10 10 0 0 1 6-4" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none"/><rect x="9" y="30" width="30" height="15" rx="3" fill="#e8443a" stroke="${K}" stroke-width="2.2"/><circle cx="18" cy="38" r="4" fill="#fff" stroke="${K}" stroke-width="1.8"/><path d="M14.5 38h7" stroke="${K}" stroke-width="2" stroke-linecap="round"/><rect x="26" y="34" width="9" height="8" rx="2" fill="#2a1d3a" stroke="${K}" stroke-width="1.6"/></svg>`,
  album: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M6 10c6-3 12-3 18 1v31c-6-4-12-4-18-1z" fill="#ffd9e6" stroke="${K}" stroke-width="2.2" stroke-linejoin="round"/><path d="M42 10c-6-3-12-3-18 1v31c6-4 12-4 18-1z" fill="#fff4d6" stroke="${K}" stroke-width="2.2" stroke-linejoin="round"/><rect x="28" y="15" width="10" height="13" rx="1.5" fill="#8a4dff" stroke="${K}" stroke-width="1.6"/><path d="M33 18l1 2 2 .3-1.5 1.4.4 2-1.9-1-1.9 1 .4-2L30 20.3l2-.3z" fill="#ffe066"/><g fill="#e8443a"><ellipse cx="15" cy="25" rx="3.6" ry="3"/><circle cx="11.2" cy="20.6" r="1.4"/><circle cx="13.8" cy="18.8" r="1.4"/><circle cx="16.8" cy="18.8" r="1.4"/><circle cx="19.2" cy="20.8" r="1.4"/></g></svg>`,
  ach: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M14 4h8l4 14h-8zM34 4h-8l-4 14h8z" fill="#4aa3ff" stroke="${K}" stroke-width="2" stroke-linejoin="round"/><path d="M22 4l2 7 2-7" fill="#e8443a"/><circle cx="24" cy="30" r="13" fill="#f6c443" stroke="${K}" stroke-width="2.4"/><circle cx="24" cy="30" r="8.5" fill="none" stroke="#c98d12" stroke-width="1.8"/><path d="M24 24l1.9 3.8 4.1.6-3 2.9.7 4.1-3.7-2-3.7 2 .7-4.1-3-2.9 4.1-.6z" fill="#fff6c8" stroke="#a06c00" stroke-width="1"/></svg>`,
  cal: `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="6" y="9" width="36" height="33" rx="5" fill="#fff" stroke="${K}" stroke-width="2.2"/><path d="M6 14a5 5 0 0 1 5-5h26a5 5 0 0 1 5 5v5H6z" fill="#3fbf7a" stroke="${K}" stroke-width="2.2"/><path d="M15 5v8M33 5v8" stroke="${K}" stroke-width="2.6" stroke-linecap="round"/><g fill="#d7dde3"><circle cx="13" cy="26" r="2"/><circle cx="20" cy="26" r="2"/><circle cx="13" cy="34" r="2"/></g><g transform="translate(30 31) rotate(-12)" fill="#e8443a"><circle r="8.5" fill="none" stroke="#e8443a" stroke-width="1.8"/><ellipse cy="2" rx="3.4" ry="2.9"/><circle cx="-3.8" cy="-2.2" r="1.3"/><circle cx="-1.3" cy="-4.2" r="1.3"/><circle cx="1.4" cy="-4.2" r="1.3"/><circle cx="3.9" cy="-2.2" r="1.3"/></g></svg>`,
  shop: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 18h32l-3 24H11z" fill="#ff8a3d" stroke="${K}" stroke-width="2.2" stroke-linejoin="round"/><path d="M17 18v-4a7 7 0 0 1 14 0v4" fill="none" stroke="${K}" stroke-width="2.4" stroke-linecap="round"/><circle cx="24" cy="30" r="8" fill="#ffd447" stroke="${K}" stroke-width="2"/><path d="M24 25.5l1.4 2.8 3 .4-2.2 2.1.5 3-2.7-1.4-2.7 1.4.5-3-2.2-2.1 3-.4z" fill="#fff6c8" stroke="#a06c00" stroke-width=".9"/></svg>`,
  title: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M6 10h20l16 16-16 16L6 26z" transform="rotate(-8 24 26)" fill="#b57edc" stroke="${K}" stroke-width="2.2" stroke-linejoin="round"/><circle cx="13" cy="16" r="3" fill="#fff" stroke="${K}" stroke-width="1.8" transform="rotate(-8 24 26)"/><path d="M16 27h14M18 32h9" stroke="#fff" stroke-width="2.6" stroke-linecap="round" transform="rotate(-8 24 26)"/></svg>`,
  friends: `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="17" cy="17" r="7" fill="#ffd9a8" stroke="${K}" stroke-width="2.2"/><circle cx="32" cy="19" r="6" fill="#bfe3ff" stroke="${K}" stroke-width="2.2"/><path d="M5 40c1-8 6-13 12-13s11 5 12 13z" fill="#ff9a6b" stroke="${K}" stroke-width="2.2" stroke-linejoin="round"/><path d="M24 40c1-7 4-11 8-11s9 4 10 11z" fill="#4aa3ff" stroke="${K}" stroke-width="2.2" stroke-linejoin="round"/></svg>`,
  game: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M14 15h20c6 0 9 6 10 14 1 7-3 10-6 8l-6-5H16l-6 5c-3 2-7-1-6-8 1-8 4-14 10-14z" fill="#9aa3ad" stroke="${K}" stroke-width="2.2" stroke-linejoin="round"/><path d="M14 21v8M10 25h8" stroke="${K}" stroke-width="2.4" stroke-linecap="round"/><circle cx="32" cy="22" r="2.2" fill="#fff"/><circle cx="36" cy="27" r="2.2" fill="#fff"/></svg>`
};
const rwText = r => { if (!r) return ''; const a = []; if (+r.t) a.push(`🎟 ${r.t}`); if (+r.pt) a.push(`⭐ ${r.pt}`); const g = r.g; if (g) { if (typeof g === 'string') a.push(`${(INV[g] || [g, '🎁'])[1]} ${(INV[g] || [g])[0]}`); else Object.keys(g).forEach(k => { if (+g[k]) a.push(`${(INV[k] || [k, '🎁'])[1]} ${(INV[k] || [k])[0]}${+g[k] > 1 ? ' ×' + g[k] : ''}`); }); } return a.join(' · '); };

let gameP = null;
function loadGame() {   // 🕹 mkgame.js เวอร์ชันเดียวกับ mkcard.js
  if (window.MKGame) return Promise.resolve();
  if (gameP) return gameP;
  const me = [...document.scripts].find(x => /mkcard\.js/.test(x.src)), v = me ? me.src.split('?')[1] || '' : '';
  const one = f => new Promise((ok, no) => { if (f === 'mkcast.js' && window.MKCast) return ok(); const sc = document.createElement('script'); sc.src = (me ? me.src.replace(/mkcard\.js.*$/, '') : '') + f + (v ? '?' + v : ''); sc.onload = ok; sc.onerror = () => no(new Error('โหลดเกมไม่สำเร็จ')); document.head.appendChild(sc); });
  gameP = one('mkcast.js').then(() => one('mkgame.js')).catch(e => { gameP = null; throw e; });   // ตัวละคร/สินค้ากลาง (mkcast.js) ก่อน แล้วค่อยเกม
  return gameP;
}
function activity(el, o) {
  o = o || {};
  const host = mount(el), ov = isOv(host), call = o.call;
  const root = document.createElement('div'); root.className = 'mkx' + (ov ? ' ov' : '') + (o.heading === false && !ov ? ' flush' : '');
  host.appendChild(root);
  /* 🎪 ป้ายงาน + พื้นหลังล็อกตามเทศกาล (eventbg.js) · event:false = ไม่ใช้ */
  let evb = null, pvT = 0;
  if (!ov && o.event !== false && window.MKEventBg) { const slot = document.createElement('div'); host.insertBefore(slot, root); evb = window.MKEventBg.mount(slot, o.event || {}); if (evb) evb.mini(SUB[o.tab]); }
  let A = null, tab = SUB[o.tab] ? o.tab : 'home', busy = false, sel = {}, bq = {}, FR = null, albumView = null, toastT = 0, calYM = '', calCur = '', pressed = false;
  let calOpen = true; try { calOpen = localStorage.getItem('mk:calOpen') !== '0'; } catch (e) {}   // เปิดเต็มเดือน เห็นรางวัลทุกวันพิเศษ (ย่อเองได้)
  root.innerHTML = `<div class="mkx-load" role="status"><i class="mk-spin"></i> กำลังเปิดกิจกรรม…</div>`;

  const toast = (msg, kind) => {
    let t = root.querySelector('dialog[open] .mkx-toast') || root.querySelector('.mkx-toast'); if (!t) return;
    t.className = 'mkx-toast show' + (kind ? ' ' + kind : ''); t.textContent = msg;
    clearTimeout(toastT); toastT = setTimeout(() => { t.className = 'mkx-toast'; }, 3200);
  };
  const gainText = (b, a) => { if (!b || !a) return ''; const x = []; const dt = (+a.t || 0) - (+b.t || 0), dp = (+a.pt || 0) - (+b.pt || 0); if (dt > 0) x.push(`ตั๋ว +${dt}`); if (dp > 0) x.push(`แต้ม +${dp}`); { const dg = (+(a.god || {}).t || 0) - (+(b.god || {}).t || 0); if (dg > 0) x.push(`ตั๋วพิเศษ +${dg}`); } Object.keys(INV).forEach(k => { const d = ((a.inv || {})[k] || 0) - ((b.inv || {})[k] || 0); if (d > 0) x.push(`${INV[k][0]} +${d}`); }); return x.join(' · '); };
  async function api(op, body, quiet) {
    if (busy) return null; busy = true; root.classList.add('is-busy');
    try {
      const r = await call(op, body || {});
      if (!r || r.ok === false || r.err || r.error) throw new Error((r && (r.err || r.error || r.msg)) || 'ทำรายการไม่สำเร็จ');
      return r;
    } catch (e) { if (!quiet) toast('😿 ' + (e && e.message || 'ทำรายการไม่สำเร็จ ลองใหม่อีกครั้ง'), 'bad'); return null; }
    finally { busy = false; root.classList.remove('is-busy'); }
  }
  let mut = 0;   // นับครั้งที่ข้อมูลเปลี่ยน (ผลดึงเบื้องหลังที่มาช้ากว่าการกดของผู้ใช้ = ทิ้ง)
  const gtx = () => { if (A && A.god && A.god.tx) Object.assign(GTX, A.god.tx); };
  const setA = r => { if (r && r.album) { A = r.album; gtx(); mut++; if (o.snap) o.snap.set('act', A); } };
  const idle = async () => { while (busy) await new Promise(x => setTimeout(x, 150)); };

  root.addEventListener('submit', async e => {
    const f = e.target.closest('[data-frp]'); if (!f) return;
    e.preventDefault();
    const v = String(f.c.value || '').trim(), m = v.match(/[?&]f=([A-Za-z0-9_-]+)/), code = m ? m[1] : /^[A-Za-z0-9_-]{4,40}$/.test(v) ? v : '';
    if (!code) { toast('ลิงก์ไม่ถูกต้อง · ใช้ลิงก์ชวนที่เพื่อนส่งมา', 'bad'); return; }
    await frDo('add', { code }, '🤝 เป็นเพื่อนกันแล้ว');
  });
  async function load() {
    if (o.solo) { const c = o.snap && o.snap.get('fr'); if (c && c.v) { FR = c.v; draw(); FR = null; const r = await call('friends', {}).catch(() => null); if (!root.isConnected) return; if (r && r.friends) { FR = r.friends; o.snap.set('fr', FR); if (!sh) drawTab(); } else { FR = c.v; toast('อัปเดตไม่สำเร็จ · กำลังแสดงข้อมูลล่าสุดที่มี', 'bad'); } return; } A = {}; draw(); return; }
    // ⚡ v257 มีภาพล่าสุด = ขึ้นเลย แล้วดึงของใหม่เบื้องหลัง (ไม่ล็อกปุ่ม) · ตู้เกมรอข้อมูลสดเสมอ (จำนวนเหรียญต้องตรง)
    const s = o.snap && tab !== 'game' ? o.snap.get('act') : null;
    if (s && s.v && s.v.c) {
      A = s.v; gtx(); if (!s.today) A.daily = false; draw();
      if (notYet()) { await daily(soft); if (A.daily) return; }   // ⚡ v259 ยังไม่เช็กอินวันนี้ = เรียก daily ทีเดียว (ได้สมุดมาด้วย เดิมเรียก 2 รอบต่อกัน)
      const m0 = mut, was = JSON.stringify(A), r = await call('album', {}).catch(() => null);
      if (!root.isConnected) return;
      if (!r || !r.album) { toast('อัปเดตไม่สำเร็จ · กำลังแสดงข้อมูลล่าสุดที่มี', 'bad'); return; }
      if (mut === m0) { setA(r); if (JSON.stringify(A) !== was) soft(); }
      if (!A.daily) { await idle(); await daily(soft); }
      return;
    }
    if (notYet() && await daily(draw)) return;
    const r = await api('album', {}, true);
    if (!r || !r.album) { root.innerHTML = `<div class="mkx-load">โหลดกิจกรรมไม่สำเร็จ<button type="button" class="mk-btn ink mkx-retry">ลองใหม่</button></div>`; return; }
    setA(r);
    if (!A.daily && await daily(draw)) return;
    draw();
  }
  // วาดใหม่เบื้องหลัง: ไม่แตะแท็บที่กำลังเล่น/พิมพ์/โหลดเองอยู่
  const soft = () => { if (tab === 'game' || tab === 'friends' || busy || Object.keys(sel).length || root.contains(document.activeElement) && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) return; draw(); };
  // ในแอป: เครื่องนี้ยังไม่เช็กอินวันนี้ (ตัวจดเดียวกับ hub.js) · เว็บกลุ่มไม่มี snap = ถาม album ก่อนเหมือนเดิม
  const ymd0 = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const notYet = () => { try { return !!o.snap && localStorage.getItem('mk:checkin') !== ymd0(); } catch (e) { return false; } };
  async function daily(paint) {
    { const d = await api('daily', {}, true); if (d && d.album) { try { if (o.snap) localStorage.setItem('mk:checkin', ymd0()); } catch (e) {} setA(d); A.daily = true; pressed = true; paint(); pressed = false; const D2 = d.daily || {}, x = []; if (+D2.got) x.push(`ลุ้นได้ตั๋ว ${+D2.got} ใบ`); if (D2.special) x.push(`${D2.special.name} ${calRw(D2.special)}`); if (D2.monthly) x.push(`ครบ ${D2.monthly.n} วัน ${calRw(D2.monthly.rw)}`); if (+D2.gt) x.push(`ตั๋วพิเศษ +${+D2.gt}`); if (D2.bless && MK().bless) MK().bless(D2.bless); setTimeout(() => { ding(!!(D2.special || D2.monthly)); toast(`🐾 ประทับตราวันนี้แล้ว${x.length ? ' · ' + x.join(' · ') : ''}`); }, 650); return true; } }
    return false;
  }
  const cnt = id => getC(A.c, id);
  const ptOf = k => +((A.ptOf || {})[k]) || TIERS[TI[k]].pt;

  /* ───── 🏠 โฮมกิจกรรม ───── */
  /** วันที่ยังประทับได้อีกในเดือนนี้ (ไม่นับวันนี้ถ้าประทับแล้ว) · นับใหม่ทุกต้นเดือน */
  const monLeft = C => { const d = C.today ? pd(C.today) : new Date(); return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate() - d.getDate() + (A.daily ? 0 : 1); };
  function calLine() {
    const streak = Math.max(0, +A.dStreak || 0), C = A.cal || {};
    const inM = Math.max(0, +C.inMonth || 0), mon = Array.isArray(C.monthly) ? C.monthly : [], nx = mon.find(x => !x.got && inM < x.n);
    return nx && nx.n - inM <= monLeft(C) ? `อีก ${nx.n - inM} วันได้ ${nx.rw && nx.rw.g ? 'การันตี' : calRw(nx.rw)}` : streak ? `ติดต่อกัน ${streak} วัน` : 'ประทับตราทุกวัน';
  }
  /* ⚡ ตู้เทพและมาร */
  let gTab = 'god';
  const godTile = () => { const G = A.god, h = Object.keys(G.c || {}).length; return `<button type="button" class="mkh-g gd" data-go="god"><span class="mkh-gi" aria-hidden="true">${HI.god}</span><span class="mkh-gt"><b>ตู้เทพและมาร</b><small>${G.first ? `เปิดตู้ใหม่ แจกตั๋วพิเศษ ${G.first} ใบ` : `ตั๋วพิเศษ ${+G.t || 0} ใบ · การ์ด ${h}/${G.total}`}</small></span><span class="mkh-gb">${G.first ? 'รับเลย' : +G.t ? 'เปิดตู้' : 'ดูตู้'}</span></button>`; };
  function godHtml() {
    const G = A.god || {}, t = +G.t || 0, c = G.c || {}, W = G.week || {}, own = GIDS.filter(id => c[id]), pt = +A.pt || 0, cost = +G.cost || 10;
    const wk = (k, l) => { const w = W[k] || [0, 0]; return `<li><span>${l}</span><b class="${w[0] >= w[1] ? 'ok' : ''}">${w[0]}/${w[1]} สัปดาห์นี้</b></li>`; };
    return sec('', `<div class="mkd-hero" aria-hidden="true">${[45, 24, 33].map((n, i) => `<img alt="" src="${GBASE}gc/${n}.webp" class="h${i}">`).join('')}</div>
      <div class="mkd-st"><span class="mkd-tk">${GTK}</span><b class="num">${t}</b><small>ตั๋วพิเศษ</small><em>${G.pity <= 1 ? 'ครั้งหน้าได้เทพแน่' : `อีก ${G.pity} ครั้งได้เทพแน่`}</em></div><p class="mkx-note">ได้เทพเมื่อไร การันตีเริ่มนับ 10 ใหม่ · ใบที่มาจากการันตีมีป้ายทอง</p>
      <button type="button" class="mk-btn ink big mkd-10" data-gpull="10"${t >= 10 ? '' : ' disabled'}>เปิด 10 ครั้ง<small>${t >= 10 ? 'ได้เทพแน่อย่างน้อย 1 องค์' : `ขาดอีก ${10 - t} ใบ`}</small></button>
      <button type="button" class="mk-btn ghost mkd-1" data-gpull="1"${t >= 1 ? '' : ' disabled'}>เปิด 1 ครั้ง</button>`, 'mkx-gacha mkd')
      + (G.end ? sec('ตอนจบของหมอก', `<p class="mkd-end">${esc(G.end)}</p>`) : '')
      + sec(`การ์ดเทพและมาร <small>${own.length}/${G.total}</small>`, `<div class="mkd-tabs" role="group" aria-label="เลือกหมวด">${[['god', `เทพ ${+G.gods || 0}/8`], ['mara', 'มาร']].map(x => `<button type="button" aria-pressed="${gTab === x[0]}" data-gtab="${x[0]}">${x[1]}</button>`).join('')}</div>
        ${gTab === 'god' && !G.end ? `<p class="mkx-note">มีเทพครบ 8 องค์ (ระดับไหนก็ได้) = ปลดล็อกตอนจบและการ์ดลับ</p>` : ''}<div class="mkd-gr">${GROUPS.filter(g => g.s === gTab).map(g => g.ids.filter(id => c[id] || !info(id).sec).map(id => `<button type="button" class="mkx-hc" data-zoom="${id}" aria-label="${c[id] ? esc(info(id).name) + ' ' + info(id).tierEn : 'ยังไม่มี ' + info(id).no}">${card(id, { size: 's', owned: !!c[id], count: c[id] })}</button>`).join('')).join('')}</div>${c.g48m ? '' : `<button type="button" class="mkd-sec" data-zoom="g48m"><span class="mkd-sq">?</span><span><b>การ์ดลับ</b><small>ไม่มีใครรู้ว่าคืออะไร จนกว่าจะปลดล็อกตอนจบ</small></span></button>`}`)
      + (+G.spare ? sec('แลกใบซ้ำเป็นแต้ม', `<div class="mka-sw1"><div><b>ซ้ำ ${G.spare} ใบ</b><span>ได้ ${G.sparePt} แต้ม · เหลือไว้อย่างละ 1 ใบ</span></div><button type="button" class="mk-btn ink mkd-swap">แลกทั้งหมด</button></div>`) : '')
      + sec('หาตั๋วพิเศษ', `<ul class="mkd-ls">${wk('game', 'ได้เหรียญรางวัลในตู้เกม +1')}${wk('fast', 'จ่ายบิลภายใน 24 ชั่วโมง +1')}<li><span>เช็กอินครบ 7 / 14 / 21 / 28 วัน +1</span></li><li><span>วันพิเศษในปฏิทิน +1</span></li><li><span>เทพมาประทานพรตอนเปิดแอป</span><b>นานๆ ที</b></li></ul>
        <div class="mkd-act"><button type="button" class="mk-btn ghost" data-go="game">ไปตู้เกม</button><button type="button" class="mk-btn ink" data-gbuy="1"${pt >= cost ? '' : ' disabled'}>แลก ${cost} แต้ม</button></div><p class="mkx-note">แลกแต้มได้ตั๋วพิเศษ 1 ใบ · ตอนนี้มี ${pt} แต้ม</p>`)
      + sec('อัตราการออก', `<table class="mkx-rate">${(G.rates || []).map(r => `<tr><td><span class="mka-dot c-${r.k}"></span>${TIERS[TI[r.k]].en} <small>${{ m: 'ร่างตื่นของเทพและหมอก', l: 'เหตุการณ์ในตำนาน', e: 'ตำหนักเทพ และมาร 7 ตัว', r: 'มาร 7 ตัว', n: 'มาร 7 ตัว' }[r.k]}</small></td><td class="num">${r.p}%</td></tr>`).join('')}</table><p class="mkx-note">อัตราต่อครั้ง ยังไม่รวมการันตีเทพใน 10 ครั้ง · การ์ดลับ 1 ใบไม่อยู่ในการสุ่ม ได้เมื่อมีเทพครบ 8 องค์ · แต้มใบซ้ำ ${TIERS.map(T => `${T.en} ${(G.ptOf || GPT)[T.k]}`).join(' · ')}</p>`);
  }
  async function gpull(n) {
    const r = await api('gpull', { n }); if (!r) return; setA(r);
    const L = (r.pulls || []).filter(p => parse(p.id)).map(p => ({ id: p.id, isNew: !!p.isNew, count: +((A.god.c || {})[p.id]) || 1, pity: p.pity || '' }));
    L.forEach(p => { const im = new Image(); im.src = `${GBASE}gc/${p.id.slice(1, 3)}.webp`; });
    const act = await spin(null, L.length > 1 ? L : L[0], { tickets: +A.god.t || 0 });
    if (r.secret) await spin(null, { id: r.secret, isNew: true, count: 1 }, { tickets: 0 });   // 🤫 เทพครบ 8 องค์
    draw(); if (act === 'again') return gpull(L.length > 1 && +A.god.t >= 10 ? 10 : 1);
    close();
  }
  async function godOpen() {   // เข้าตู้ครั้งแรก = รับตั๋วเปิดตู้ (หลังบ้านให้ครั้งเดียว)
    const n = A.god && A.god.first; if (!n) return; const r = await api('gopen', {}, true); if (!r || !root.isConnected) return; setA(r); if (tab === 'god') drawTab(); toast(`🎁 รับตั๋วพิเศษเปิดตู้ ${n} ใบแล้ว`); ding(true);
  }
  function homeHtml() {
    const t = +A.t || 0, pt = +A.pt || 0, have = ALL.filter(id => cnt(id) > 0).length, tot = +A.total || 50;
    const ach = Array.isArray(A.ach) ? A.ach : [], can = ach.filter(a => a.can).length, done = ach.filter(a => (+a.done || 0) >= (a.n || []).length && (a.n || []).length).length;
    const nT = Array.isArray(A.titles) ? A.titles.length : 0;
    const up = window.MKEventBg && evb ? window.MKEventBg.upcoming() : null;
    // v260: เล่นก่อน (กาชา → สมุดสะสม → เกม/เช็กอิน) · ที่เหลือเป็นแถวแบบหน้าตั้งค่า · ตัวเลขอยู่ที่เดียวไม่ซ้ำ
    const G = A.gc || {}, coin = (+G.c || 0) + (+G.sc || 0), cv = IC('next'), rk = 'melrn';
    const own = ALL.filter(id => cnt(id) > 0).sort((a, b) => rk.indexOf(a.slice(-1)) - rk.indexOf(b.slice(-1)) || (a < b ? 1 : -1)), show = own.slice(0, 5).concat(ALL.filter(id => !cnt(id)).slice(0, Math.max(0, 5 - own.length)));
    const C = A.cal || {}, td = C.today ? pd(C.today) : new Date(), days = new Set((C.days || []).map(String));
    const week = Array.from({ length: 7 }, (_, i) => { const d = new Date(td.getFullYear(), td.getMonth(), td.getDate() - td.getDay() + i), t0 = ymd(d) === ymd(td), ok = days.has(ymd(d)) || (t0 && A.daily); return `<i class="${ok ? 'ok' : ''}${t0 ? ' td' : ''}"></i>`; }).join('');
    const row = (k, val, hot) => `<button type="button" class="mkh-r c-${k}" data-go="${k}"><span class="mkh-ic">${HI[k]}</span><b>${SUB[k]}</b><span class="mkh-v${hot ? ' hot' : ''}">${val}</span><span class="mkh-cv" aria-hidden="true">${cv}</span></button>`;
    return `<nav class="mkh-grid" aria-label="เมนูกิจกรรม">
        <button type="button" class="mkh-g" data-go="gacha"><span class="mkh-gi" aria-hidden="true">${HI.gacha}</span><span class="mkh-gt"><b>กาชาปอง</b><small>${t ? `มีตั๋ว ${t} ใบ${A.pity && A.pity.e ? `<br>${A.pity.e === 1 ? 'ครั้งหน้าได้ Epic แน่' : `อีก ${A.pity.e} ครั้งได้ Epic`}` : ''}` : 'ยังไม่มีตั๋ว · จ่ายบิลหรือเช็กอินเพื่อรับ'}</small></span><span class="mkh-gb">${t ? 'หมุนเลย' : 'ดูตู้'}</span></button>
        ${A.god ? godTile() : ''}
        <button type="button" class="mkh-p wide" data-go="album"><span class="mkh-ph"><b>สมุดสะสม</b><span>${have}/${tot} ใบ</span><span class="mkh-cv" aria-hidden="true">${cv}</span></span>
          <span class="mkh-cds" aria-hidden="true">${show.map(id => card(id, { size: 's', owned: cnt(id) > 0 })).join('')}</span><span class="mkh-bar" aria-hidden="true"><i style="width:${Math.min(100, have / tot * 100).toFixed(0)}%"></i></span></button>
        <button type="button" class="mkh-p" data-go="game"><span class="mkh-ph"><b>ตู้เกม</b><span class="mkh-cv" aria-hidden="true">${cv}</span></span><span class="mkh-pi" aria-hidden="true">${HI.game}</span><small>${coin ? `มี ${coin} เหรียญ เล่นได้เลย` : 'เหรียญหมด พรุ่งนี้ได้ใหม่'}</small></button>
        <button type="button" class="mkh-p" data-go="cal"><span class="mkh-ph"><b>เช็กอิน</b><span class="mkh-cv" aria-hidden="true">${cv}</span></span><span class="mkh-wk" aria-hidden="true"><b>${+A.dStreak || 0}</b><em>วันติดกัน</em><span>${week}</span></span><small>${calLine()}</small></button>
      </nav>
      <div class="mkh-ls">${row('ach', can ? `รับได้ ${can}` : ach.length ? `${done}/${ach.length}` : '', can)}${row('shop', `${pt} แต้ม`)}${row('title', A.title ? esc(A.title) : nT ? `มี ${nT}` : 'ยังไม่มี')}${row('friends', 'การ์ดและคะแนน')}</div>
      ${up ? `<button type="button" class="mkh-next" data-pv="${up.key}" aria-label="ดูตัวอย่างธีม${esc(up.label)} อีก ${up.days} วัน"><span class="mkh-nt">ธีมถัดไป <b>${esc(up.label)}</b> อีก ${up.days} วัน</span><span class="mkh-np">${pvT ? 'กำลังดู…' : 'ดูตัวอย่าง'}</span></button>` : ''}`;
  }
  function subHead() {
    if (o.solo) return '';
    return `<div class="mkx-subh"><button type="button" class="mkx-back" data-home="1" aria-label="กลับหน้ากิจกรรม">${(window.ICO && window.ICO.back) || '<span aria-hidden="true">‹</span>'}</button><h2 class="mkx-subt"><span class="mkx-subi">${HI[tab] || ''}</span>${SUB[tab] || ''}</h2></div>`;
  }
  /* เปลี่ยนหน้า: ปุ่มย้อนกลับของเครื่อง/เบราว์เซอร์ = กลับโฮม (history.pushState · o.hash = ใส่ #หน้า ใน URL) */
  const hashOf = p => o.hash ? (p === 'home' ? location.pathname + location.search : '#' + p) : location.href;
  function go(p, how) {
    p = SUB[p] ? p : 'home';
    if (how === 'push' && p !== 'home') { try { history.pushState({ mkx: p }, '', hashOf(p)); } catch (e) {} }
    else if (how === 'replace') { try { history.replaceState(p === 'home' ? null : { mkx: p }, '', hashOf(p)); } catch (e) {} }
    tab = p; sel = {}; if (p === 'cal') { calOpen = true; calYM = ''; }
    if (!A) return;
    draw(true); window.scrollTo(0, 0);
    const f = root.querySelector(p === 'home' ? '.mkh-grid [data-go]' : '.mkx-back'); f && f.focus({ preventScroll: true });
  }
  const onPop = e => {
    if (!root.isConnected) { removeEventListener('popstate', onPop); return; }
    const h = o.hash ? location.hash.slice(1) : '', p = (e.state && e.state.mkx) || (SUB[h] ? h : 'home');
    if (p !== tab) go(p);
  };
  addEventListener('popstate', onPop);
  // 🌙 เปิดค้างข้ามเที่ยงคืน แล้วกลับเข้าแอป = เช็กอินวันใหม่ให้ (เดิมต้องโหลดหน้าใหม่ เสี่ยงเสียวันติดกัน)
  const onVis = async () => { if (!root.isConnected) { document.removeEventListener('visibilitychange', onVis); return; } if (document.hidden || !A || tab === 'game' || !notYet()) return; await idle(); if (notYet()) { A.daily = false; await daily(soft); } };
  document.addEventListener('visibilitychange', onVis);
  const cameFrom = (() => { try { const r = document.referrer && new URL(document.referrer); return !!r && r.origin === location.origin && r.pathname !== location.pathname && o.hash && tab !== 'home'; } catch (e) { return false; } })(); let direct = cameFrom;   // เปิดหน้าย่อยตรงๆ จากหน้าอื่น (ฉัน → สมุดการ์ด) = ‹ กลับหน้าที่มา
  function backHome() { if (history.state && history.state.mkx || direct && history.length > 1) history.back(); else go('home', 'replace'); }
  function preview(k) {
    if (!evb) return;
    const up = window.MKEventBg.upcoming();
    clearTimeout(pvT);
    evb.set({ date: up && up.key === k ? up.date : window.MKEventBg.sample(k), theme: k, preview: true, previewText: up ? `อีก ${up.days} วันจะเปลี่ยนเป็นธีมนี้` : '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
    pvT = setTimeout(() => { pvT = 0; if (evb) evb.set({ date: null, theme: '', preview: false }); const b = root.querySelector('.mkh-np'); if (b) b.textContent = 'ดูตัวอย่าง'; }, 6000);
    const b = root.querySelector('.mkh-np'); if (b) b.textContent = 'กำลังดู…';
  }
  function head() {
    const inv = A.inv || {}, invs = Object.keys(INV).filter(k => +inv[k] > 0);
    const streak = Math.max(0, +A.dStreak || 0), canAch = (A.ach || []).filter(a => a.can).length;
    return `${o.heading === false && !(ov || o.onClose) ? '' : `<div class="mkx-hd${o.heading === false ? ' nh' : ''}">${ov || o.onClose ? `<button type="button" class="mkx-x" aria-label="ปิด">✕</button>` : ''}${o.heading === false ? '<span class="mkx-sp"></span>' : '<h2>กิจกรรมแมวกวัก</h2>'}${A.title ? `<span class="mkx-ttl">🏷 ${esc(A.title)}</span>` : ''}</div>`}
      <div class="mkx-stats" style="--n:${invs.length ? 4 : 3}"><div class="mkx-st"><span>🎟</span><b class="num">${+A.t || 0}</b><small>ตั๋ว</small></div><div class="mkx-st"><span>⭐</span><b class="num">${+A.pt || 0}</b><small>แต้ม</small></div>
        <div class="mkx-st"><span>📖</span><b class="num">${ALL.filter(id => cnt(id) > 0).length}<em>/${+A.total || 50}</em></b><small>การ์ด</small></div>
        ${invs.length ? `<div class="mkx-st g"><span>🎫</span><b class="num">${invs.map(k => `<i title="${INV[k][0]}">${INV[k][1]}${inv[k]}</i>`).join(' ')}</b><small>การันตี</small></div>` : ''}</div>
`;
  }
  function calHtml() {
    const streak = Math.max(0, +A.dStreak || 0), C = A.cal;
    const st = `<b>${A.daily ? `เช็กอินวันนี้แล้ว ✓${streak ? ` · ติดต่อกัน ${streak} วัน` : ''}` : 'เช็กอินอัตโนมัติทุกวันที่เปิดแอป'}</b>`;
    if (!C || !C.today) return `<div class="mkx-daily done"><div class="mkx-dl">${st}<div class="mkx-dots" aria-label="เช็กอินติดต่อกัน ${streak} วัน">${Array.from({ length: 7 }, (_, i) => `<i class="${i < (streak % 7 || (streak ? 7 : 0)) ? 'on' : ''}">${i + 1}</i>`).join('')}</div></div></div>`;
    const td = pd(C.today), days = new Set((C.days || []).map(String)), sp = C.special || {};
    const curYM = C.today.slice(0, 7); if (!calYM || (calYM === calCur && calCur !== curYM)) calYM = curYM; calCur = curYM;
    const minD = (C.days || []).map(String).sort()[0] || C.today, minYM = minD.slice(0, 7);
    const vm = pd(calYM + '-01'), y = vm.getFullYear(), m = vm.getMonth();
    const cell = d => {
      const k = ymd(d), inM = !calOpen || d.getMonth() === m, isT = k === C.today, fut = d > td, got = days.has(k) || (isT && A.daily);
      const s = sp[k.slice(5)], lab = `${d.getDate()} ${TH_MS[d.getMonth()]}${got ? ' · ประทับแล้ว' : ''}${s ? ` · ${s.name} ${calRw(s)}` : ''}`;
      return `<div class="mkc-d${inM ? '' : ' out'}${isT ? ' today' : ''}${fut ? ' fut' : ''}${got ? ' got' : ''}${s ? ' sp' : ''}" role="gridcell" aria-label="${esc(lab)}"${s ? ` title="${esc(s.name)} ${calRw(s)}"` : ''}><span class="n">${d.getDate()}</span>${s ? GIFT : ''}${got ? STAMP(k, isT && pressed ? 'press' : '') : ''}</div>`;
    };
    let grid;
    if (calOpen) {
      const first = new Date(y, m, 1), start = new Date(y, m, 1 - first.getDay()), last = new Date(y, m + 1, 0), rows = Math.ceil((first.getDay() + last.getDate()) / 7);
      grid = Array.from({ length: rows * 7 }, (_, i) => cell(new Date(start.getFullYear(), start.getMonth(), start.getDate() + i))).join('');
    } else {
      const s0 = new Date(td.getFullYear(), td.getMonth(), td.getDate() - td.getDay());
      grid = Array.from({ length: 7 }, (_, i) => cell(new Date(s0.getFullYear(), s0.getMonth(), s0.getDate() + i))).join('');
    }
    const sy = calOpen ? y : td.getFullYear(), sm = calOpen ? m : td.getMonth();
    const spKeys = Object.keys(sp).filter(md => +md.slice(0, 2) === sm + 1).sort(), tmd = C.today.slice(5);
    const spShow = calOpen ? spKeys : spKeys.filter(md => md === tmd).concat(spKeys.filter(md => md > tmd).slice(0, 1));
    const spList = spShow.map(md => { const dd = new Date(sy, sm, +md.slice(3)), k = ymd(dd), isT = k === C.today, got = days.has(k) || (isT && A.daily), past = dd < td && !isT; return `<li class="${got ? 'got' : past ? 'miss' : 'up'}">${GIFT}<span>${dd.getDate()} ${TH_MS[sm]} · ${esc(sp[md].name)}</span><b>${got ? '✓ ' : ''}${calRw(sp[md])}</b></li>`; }).join('');
    const inM = Math.max(0, +C.inMonth || 0), mon = Array.isArray(C.monthly) ? C.monthly : [], top = Math.max(28, ...mon.map(x => +x.n || 0));
    const nextM = mon.find(x => !x.got && inM < x.n);
    return `<section class="mkx-cal${calOpen ? ' open' : ''}" aria-label="ปฏิทินเช็กอิน"><div class="mkc-h"><div class="mkc-st">${st}<span>${nextM && nextM.n - inM <= monLeft(C) ? `อีก ${nextM.n - inM} วัน ได้ ${calRw(nextM.rw)}` : nextM ? 'เดือนนี้ครบขั้นถัดไปไม่ทันแล้ว เริ่มนับใหม่วันที่ 1' : 'เปิดแอปทุกวัน ประทับตราสะสมรางวัล'}</span></div><button type="button" class="mkc-tg" data-cal="tg" aria-expanded="${calOpen}">${calOpen ? 'ย่อ ▴' : 'ดูปฏิทิน ▾'}</button></div>
      ${calOpen ? `<div class="mkc-mh"><button type="button" class="mkc-nv" data-cal="prev" aria-label="เดือนก่อน"${calYM > minYM ? '' : ' disabled'}>‹</button><b>${TH_M[m]} ${y + 543}</b><button type="button" class="mkc-nv" data-cal="next" aria-label="เดือนถัดไป"${calYM < curYM ? '' : ' disabled'}>›</button></div>` : ''}
      <div class="mkc-g" role="grid"><div class="mkc-w" role="row">${TH_W.map(w => `<span role="columnheader">${w}</span>`).join('')}</div><div class="mkc-ds" role="row">${grid}</div></div>
      ${spList ? `<ul class="mkc-sp" aria-label="วันพิเศษ">${spList}</ul>` : ''}
      ${mon.length && (!calOpen || calYM === curYM) ? `<div class="mkc-mo"><div class="mkc-mt">ประทับแล้ว <b>${inM}</b> วันเดือนนี้</div><div class="mkc-bar"><i style="width:${Math.min(100, inM / top * 100).toFixed(1)}%"></i>${mon.map(x => `<span class="mkc-ms${x.got ? ' got' : inM >= x.n ? ' can' : ''}" style="left:${(x.n / top * 100).toFixed(1)}%"><em>${x.got ? '✓' : x.n}</em><small>${x.rw && x.rw.g ? 'การันตี' : calRw(x.rw)}</small></span>`).join('')}</div></div>` : ''}</section>`;
  }
  function draw(top) {
    const y = window.scrollY, home = tab === 'home';
    if (evb) evb.mini(!home);
    root.classList.toggle('home', home);
    root.innerHTML = (home ? homeHtml() : subHead() + (tab === 'gacha' ? head() : '') + `<div class="mkx-p" id="mkxP" role="region" aria-label="${SUB[tab]}"></div>`) + `<div class="mkx-toast" role="status" aria-live="polite"></div>`;
    if (!home) drawTab();
    if (!top) window.scrollTo(0, y);
  }
  function drawTab() {
    const P = root.querySelector('.mkx-p'); albumView = null;
    if (tab === 'god' && !A.god) { P.innerHTML = '<p class="mka-empty">ตู้นี้ยังไม่เปิด</p>'; return; }
    if (tab === 'god') { P.innerHTML = godHtml(); if (A.god.first) setTimeout(godOpen, 60); }
    else if (tab === 'gacha') P.innerHTML = gachaHtml();
    else if (tab === 'album') { P.innerHTML = ''; albumView = album(P, { c: A.c, total: A.total, embed: true }); }
    else if (tab === 'shop') P.innerHTML = shopHtml();
    else if (tab === 'ach') P.innerHTML = achHtml();
    else if (tab === 'cal') P.innerHTML = calHtml();
    else if (tab === 'friends') { P.innerHTML = friendsHtml(); if (sh && FR) shOpen(true); if (!FR) loadFriends(); }
    else if (tab === 'game') {   // 🕹 ตู้เกม (mkgame.js โหลดตอนเข้าหน้านี้)
      P.innerHTML = `<div class="mkx-load" role="status"><i class="mk-spin"></i> กำลังเปิดตู้เกม…</div>`;
      loadGame().then(() => { if (tab !== 'game' || !P.isConnected) return; window.MKGame.lobby(P, { gc: A.gc || {}, api: (op, b) => api(op, b), done: r => setA(r) }); })
        .catch(() => { P.innerHTML = `<div class="mkx-load">เปิดตู้เกมไม่สำเร็จ<button type="button" class="mk-btn ink" data-go="game">ลองใหม่</button></div>`; });
    }
    else P.innerHTML = titleHtml();
  }
  const sec = (title, body, cls) => `<section class="mkx-sec${cls ? ' ' + cls : ''}">${title ? `<h3>${title}</h3>` : ''}${body}</section>`;

  function gachaHtml() {
    const t = +A.t || 0, inv = A.inv || {}, pity = A.pity || {};
    const rates = Array.isArray(A.rates) && A.rates.length ? A.rates : RATES;
    const hist = (A.hist || []).map(h => typeof h === 'string' ? h : h && h.id).filter(id => parse(id)).slice(0, 10);
    const guar = Object.keys(INV).filter(k => +inv[k] > 0);
    return sec('', `<div class="mkx-mach">${machineSVG()}</div>
      <div class="mkx-pull"><button type="button" class="mk-btn ink big" data-pull="1"${t >= 1 ? '' : ' disabled'}>หมุน ×1<small>ใช้ตั๋ว 1</small></button><button type="button" class="mk-btn ink big" data-pull="10"${t >= 10 ? '' : ' disabled'}>หมุน ×10<small>การันตี Epic ขึ้นไป</small></button></div>
      ${t < 1 ? `<p class="mkx-note c">ยังไม่มีตั๋ว · ได้ตั๋วจากการจ่ายบิล เช็กอิน ภารกิจ หรือแลกแต้มในร้าน</p>` : ''}
      ${guar.length ? `<div class="mkx-guar">${guar.map(k => `<button type="button" class="mkx-gbtn g-${k}" data-use="${k}"><span>${INV[k][1]}</span><b>ใช้ตั๋ว${INV[k][0]}</b><small>มี ${inv[k]} ใบ · หมุน 1 ครั้ง</small></button>`).join('')}</div>` : ''}
      ${pity.e != null || pity.l != null ? `<div class="mkx-pity"><h4>การันตี</h4>${[['e', 10, 'Epic'], ['l', 80, 'Legend']].filter(x => pity[x[0]] != null).map(([k, n, T]) => { const L = Math.max(1, Math.min(n, +pity[k] || n)); return `<div><span><b>${T} ขึ้นไป</b> แน่นอนภายใน ${n} ครั้ง</span><em>${L === 1 ? 'ครั้งหน้าได้แน่' : `อีก ${L} ครั้ง`}</em><i aria-hidden="true"><u style="width:${((n - L) / n * 100).toFixed(0)}%;background:${TIERS.find(t => t.k === k).color}"></u></i></div>`; }).join('')}</div>` : ''}`, 'mkx-gacha')
      + (hist.length ? sec('ได้ล่าสุด', `<div class="mkx-hist">${hist.map(id => `<button type="button" class="mkx-hc" data-zoom="${id}" aria-label="${esc(info(id).name)} ${info(id).tierEn}">${card(id, { size: 's' })}</button>`).join('')}</div>`) : '')
      + sec('อัตราการออก', `<table class="mkx-rate">${rates.map(r => { const T = TIERS[TI[r.k]] || TIERS[0]; return `<tr><td><span class="mka-dot c-${T.k}"></span>${esc(r.name || T.en)} <small>${esc(r.th || T.th)}</small></td><td class="num">${r.p}%</td></tr>`; }).join('')}</table><p class="mkx-note">อัตราต่อการหมุนหนึ่งครั้ง ยังไม่รวมการันตี · การ์ดละท่ามี 5 ระดับ · ระดับสุ่มจากระบบหลังบ้านทุกครั้ง</p>`);
  }
  /* 👥 เพื่อน: ดูฉายา การ์ดที่สะสม ตู้เกมสัปดาห์นี้ · เทียบกับเรา · แตะชื่อ = เปิดดูการ์ดเด่น */
  let sh = null;   // แผ่นที่เปิดอยู่: {k:'add'} ชวนเพื่อน · {k:'fr', uid} การ์ดเพื่อน
  async function loadFriends() { await idle(); const r = await api('friends', {}); FR = (r && r.friends) || { me: null, list: [], fail: !r }; if (o.solo && r && r.friends && o.snap) o.snap.set('fr', FR); if (tab === 'friends') { const y = window.scrollY; drawTab(); window.scrollTo(0, y); } }
  document.addEventListener('mk:profile', e => { if (!root.isConnected || !FR || !FR.me) return; FR.me.av = e.detail.av; FR.me.avc = e.detail.avc; if (tab === 'friends') { const y = window.scrollY; drawTab(); window.scrollTo(0, y); } });
  const AVC = ['#ffe7c2', '#d8f2e2', '#dbeafe', '#fde2e4', '#ede4ff', '#fff4b8', '#e2e8f0', '#ffd8c2'];
  const hue = n => AVC[[...String(n || '?')].reduce((a, c) => a + c.codePointAt(0), 0) % AVC.length];
  const avHtml = (f, cls) => `<span class="mkf-av${cls ? ' ' + cls : ''}" aria-hidden="true" style="background:${f.av ? AVC[+f.avc || 0] || AVC[0] : hue(f.name)}">${/^f\d/.test(f.av) && window.MKCat && MKCat.av ? MKCat.av(f.av) : f.av ? esc(f.av) : esc((f.name || '?').trim().charAt(0))}</span>`;
  const IC = k => (window.ICO && window.ICO[k]) || '';
  /* 👥 เพื่อน v258: คำขอ → ชวนเพื่อน → รายชื่อ (แตะ = การ์ดเพื่อน) → คนที่อาจรู้จัก · โปรไฟล์ของเราแก้ที่ ตั้งค่า → โปรไฟล์ ที่เดียว */
  /** 🎂 อีกกี่วันถึงวันเกิด (เพื่อนเปิดให้เห็นเท่านั้น · ไม่มีปี) */
  const bdIn = f => { if (!f.bd) return null; const n = new Date(), t = new Date(n.getFullYear(), n.getMonth(), n.getDate()), m = +f.bd.slice(0, 2) - 1, d = +f.bd.slice(3); let x = new Date(t.getFullYear(), m, d); if (x < t) x = new Date(t.getFullYear() + 1, m, d); return Math.round((x - t) / 864e5); };
  function friendsHtml() {
    if (!FR) return `<p class="mka-empty">กำลังโหลดเพื่อน…</p>`;
    if (FR.fail) return `<p class="mka-empty">โหลดรายชื่อเพื่อนไม่สำเร็จ<br><button type="button" class="mk-btn ink sm" data-frr="1">ลองใหม่</button></p>`;
    const L = FR.list || [], me = FR.me, req = FR.reqIn || [], sug = FR.suggest || [];
    const all = (me ? [me] : []).concat(L).sort((a, b) => b.have - a.have || (a.me ? -1 : b.me ? 1 : a.name.localeCompare(b.name, 'th')));
    const row = (f, i) => `<button type="button" class="mkf-h${f.me ? ' me' : ''}" data-sh="fr:${f.me ? 'me' : esc(f.uid || '')}"><i class="mkf-no${i < 3 ? ' t' + (i + 1) : ''}">${i + 1}</i>${avHtml(f)}<span class="mkf-n"><b>${esc(f.name)}</b><small${bdIn(f) != null && bdIn(f) < 8 ? ' class="bd"' : ''}>${bdIn(f) === 0 ? '🎂 วันนี้วันเกิด' : bdIn(f) != null && bdIn(f) < 8 ? `🎂 วันเกิดอีก ${bdIn(f)} วัน` : f.title ? esc(f.title) : `เช็กอินติดกัน ${f.dStreak || 0} วัน`}</small></span><span class="mkf-sc"><b>${f.have}</b><small>/${f.total} ใบ</small></span><span class="mkf-cv" aria-hidden="true">${IC('next')}</span></button>`;
    return (req.length ? sec(`คำขอเป็นเพื่อน <span class="mkx-ptb">${req.length}</span>`, `<div class="mkf-list">${req.map(x => `<div class="mkf-q">${avHtml(x)}<span class="mkf-n"><b>${esc(x.name)}</b><small>อยากเป็นเพื่อนกับคุณ</small></span><button type="button" class="mk-btn ghost sm" data-fra="decline:${esc(x.uid)}">ไม่รับ</button><button type="button" class="mk-btn ink sm" data-fra="accept:${esc(x.uid)}">รับ</button></div>`).join('')}</div>`) : '')
      + `<section class="mkx-sec mkf-inv"><div><h3>ชวนเพื่อนมาแมวกวัก</h3><p>เพื่อนกดลิงก์แล้วเป็นเพื่อนกันทันที หารบิลและจดยืม-คืนด้วยกันได้เลย</p></div><div class="mkf-2"><button type="button" class="mk-btn ink" data-frs="share">${IC('link')} ส่งลิงก์ชวน</button><button type="button" class="mk-btn ghost" data-sh="add">${IC('qr')} QR ของฉัน</button></div><button type="button" class="mkf-link" data-sh="add">มีลิงก์ชวนจากเพื่อนแล้ว? ใส่ที่นี่</button></section>`
      + sec(`เพื่อน <span class="mkx-ptb">${L.length}</span>`, `<div class="mkf-list">${all.map(row).join('')}</div>${L.length ? '' : '<p class="mkx-note c">ยังไม่มีเพื่อน · ส่งลิงก์ชวนด้านบน แล้วมาสะสมการ์ดแข่งกัน</p>'}`)
      + (sug.length ? sec('คนที่อาจรู้จัก', `<p class="mkx-note">เคยอยู่กลุ่ม LINE เดียวกัน</p><div class="mkf-list">${sug.map(x => `<div class="mkf-q">${avHtml(x)}<span class="mkf-n"><b>${esc(x.name)}</b></span>${x.sent ? '<span class="mkf-sent">รอตอบรับ</span>' : `<button type="button" class="mk-btn ghost sm" data-fra="add:${esc(x.uid)}">เพิ่มเพื่อน</button>`}</div>`).join('')}</div>`) : '')
      + `<p class="mkx-note c"><button type="button" class="mkf-link" data-frr="1">โหลดใหม่</button></p>`;
  }
  function shHtml() {
    const wrap = (t, b) => `<div class="ui-head"><h2 tabindex="-1" autofocus>${t}</h2><button type="button" class="icon-btn ui-x" data-sh="x" aria-label="ปิด">✕</button></div><div class="mkf-shb">${b}</div><div class="mkx-toast" role="status" aria-live="polite"></div>`;
    const me = FR.me || {};
    if (sh.k === 'add') return wrap('เพิ่มเพื่อน', `<div class="mkf-qr"><canvas id="mkfQr" width="1" height="1" role="img" aria-label="QR ชวนเป็นเพื่อนของคุณ"></canvas><b>ให้เพื่อนสแกนด้วยกล้องหรือ LINE</b><small>เป็นเพื่อนกันทันที ไม่ต้องรอกดรับ</small></div>
      <div class="mkf-2"><button type="button" class="mk-btn ink" data-frs="share">ส่งลิงก์</button><button type="button" class="mk-btn ghost" data-frs="copy">คัดลอกลิงก์</button></div>
      <form class="mkf-paste" data-frp="1"><label for="mkfCode">ใส่ลิงก์ชวนที่เพื่อนส่งมา</label><div><input id="mkfCode" name="c" inputmode="url" autocomplete="off" autocapitalize="off" placeholder="วางลิงก์หรือรหัส"><button type="submit" class="mk-btn ink sm">เพิ่ม</button></div></form>
      <p class="mkx-note c">ลิงก์หลุดไปถึงคนที่ไม่รู้จัก? <button type="button" class="mkf-link" data-frs="renew">เปลี่ยนลิงก์ใหม่</button></p>`);
    const f = sh.uid === 'me' ? me : (FR.list || []).find(x => x.uid === sh.uid); if (!f) return '';
    const st = (t, v) => `<div><dd>${v}</dd><dt>${t}</dt></div>`, d = f.have - (me.have || 0);
    return wrap(f.me ? 'ฉัน' : 'เพื่อน', `<div class="mkf-hero">${avHtml(f, 'xl')}<b>${esc(f.name)}</b>${f.real ? `<small>ชื่อที่เขาตั้ง: ${esc(f.real)}</small>` : ''}${f.title ? `<em>${esc(f.title)}</em>` : ''}${f.bd ? `<small>🎂 ${bdIn(f) === 0 ? 'วันนี้วันเกิด' : 'วันเกิด ' + +f.bd.slice(3) + ' ' + TH_MS[+f.bd.slice(0, 2) - 1]}</small>` : ''}</div>
      <dl class="mkf-st">${st('การ์ด', `${f.have}<i>/${f.total}</i>`)}${st('ตู้เกมสัปดาห์นี้', f.gsc || '-')}${st('เช็กอินติดกัน', `${f.dStreak || 0}<i> วัน</i>`)}</dl>
      ${f.me ? '' : `<p class="mkx-note c">${d === 0 ? 'สะสมการ์ดเท่ากันพอดี' : d > 0 ? `เขานำคุณอยู่ ${d} ใบ` : `คุณนำเขาอยู่ ${-d} ใบ`}</p>`}
      ${(f.top || []).length ? `<h4>การ์ดเด่น</h4><div class="mkf-top">${f.top.map(id => card(id, { size: 's', owned: true })).join('')}</div><div class="mkf-tiers">${TIERS.slice().reverse().filter(T => (f.tiers || {})[T.k]).map(T => `<span class="mkf-t" style="--tc:${T.color}">${T.en} ${f.tiers[T.k]}</span>`).join('')}</div>` : '<p class="mkx-note c">ยังไม่มีการ์ด</p>'}
      ${f.me ? '<div class="mkf-acts"><button type="button" data-pf="edit">แก้โปรไฟล์</button></div>' : f.uid ? `<div class="mkf-acts"><button type="button" data-al="${esc(f.uid)}">${f.real ? 'แก้ชื่อเรียก' : 'ตั้งชื่อเรียก'}</button><button type="button" class="bad" data-fra="del:${esc(f.uid)}" data-nm="${esc(f.name)}">ลบเพื่อน</button></div>` : ''}`);
  }
  function shOpen(still) {
    const P = root.querySelector('.mkx-p'), old = root.querySelector('.mkf-sh'), y = old ? (old.querySelector('.mkf-shb') || {}).scrollTop || 0 : 0; if (old) old.remove();
    const h = P && shHtml(); if (!h) { sh = null; return; }
    const d = document.createElement('dialog'); d.className = 'ui-dlg mkf-sh' + (still ? ' still' : ''); d.innerHTML = h;
    d.addEventListener('click', e => { if (e.target === d) d.close(); }); d.addEventListener('close', () => { sh = null; d.remove(); });
    P.appendChild(d); d.showModal(); if (still) d.querySelector('.mkf-shb').scrollTop = y; if (sh.k === 'add') frQr();
  }
  function frQr() {
    const c = root.querySelector('#mkfQr');
    if (!c || !FR || !FR.url || typeof qrcode !== 'function') { if (c) c.hidden = true; return; }
    try { const q = qrcode(0, 'M'); q.addData(FR.url); q.make(); const n = q.getModuleCount(), cell = 4, pad = 2 * cell; c.width = c.height = n * cell + pad * 2; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#111'; for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) g.fillRect(pad + k * cell, pad + r * cell, cell, cell); } catch (e) { c.hidden = true; }
  }
  async function frDoOp(op, body) {
    const r = await api(op, body || {});
    if (!r) return false;
    if (r.friends) FR = r.friends;
    const y = window.scrollY; drawTab(); window.scrollTo(0, y);
    toast(r.msg || 'เรียบร้อย');
    return true;
  }
  async function frDo(fop, body, okMsg) {
    const r = await api('fr', Object.assign({ fop }, body || {}));
    if (!r) return false;
    if (r.friends) FR = r.friends;
    const y = window.scrollY; drawTab(); window.scrollTo(0, y);
    toast(r.msg || okMsg || 'เรียบร้อย');
    return true;
  }
  function shopHtml() {
    const pt = +A.pt || 0;
    const nr = ALL.filter(id => /[nr]$/.test(id)), nrN = nr.reduce((s, id) => s + Math.max(0, cnt(id) - 1), 0), nrPt = nr.reduce((s, id) => s + Math.max(0, cnt(id) - 1) * ptOf(id.slice(-1)), 0);
    const hi = ALL.filter(id => /[elm]$/.test(id) && cnt(id) > 1);
    const selPt = Object.keys(sel).reduce((s, id) => s + (sel[id] || 0) * ptOf(id.slice(-1)), 0);
    const shop = Array.isArray(A.shop) ? A.shop : [];
    const swap = !nrN && !hi.length ? sec('แลกใบซ้ำเป็นแต้ม', '<p class="mkx-note">ยังไม่มีใบซ้ำ · หมุนกาชาได้การ์ดซ้ำเมื่อไร เอามาแลกแต้มตรงนี้ได้</p>') : sec('แลกใบซ้ำเป็นแต้ม', `<p class="mkx-note">การ์ดในสมุดเหลือไว้อย่างน้อย 1 ใบเสมอ · ${TIERS.map(T => `${T.en} ${ptOf(T.k)}`).join(' · ')} แต้ม</p>
      <div class="mka-sw1"><div><b>Normal / Rare ซ้ำ ${nrN} ใบ</b><span>${nrN ? `ได้ ${nrPt} แต้ม` : 'ยังไม่มีใบซ้ำ'}</span></div>${nrN ? '<button type="button" class="mk-btn ink mkx-auto">แลกใบซ้ำ Normal/Rare ทั้งหมด</button>' : ''}</div>
      <h4>Epic / Legend / Mythic ซ้ำ <small>เลือกทีละใบ</small></h4>
      ${hi.length ? `<div class="mka-sel">${hi.map(id => { const I = info(id), s = sel[id] || 0, sp = cnt(id) - 1; return `<div class="mka-si" data-id="${id}"><button type="button" class="mka-sc2" data-zoom="${id}" aria-label="ดู ${esc(I.name)}">${card(id, { size: 's', count: cnt(id) })}</button><div class="mka-sd"><b>${esc(I.short)}</b><span class="c-${I.tier}">${I.tierEn} · ${ptOf(I.tier)} แต้ม/ใบ</span><small>มี ${cnt(id)} ใบ · แลกได้ ${sp}</small>
        <div class="mka-step"><button type="button" data-d="-1" aria-label="ลด ${esc(I.short)} ${I.tierEn}"${s ? '' : ' disabled'}>−</button><output aria-live="polite">${s}</output><button type="button" data-d="1" aria-label="เพิ่ม ${esc(I.short)} ${I.tierEn}"${s < sp ? '' : ' disabled'}>＋</button></div></div></div>`; }).join('')}</div>
        <div class="mka-sw2${selPt ? ' stk' : ''}"><span>${selPt ? `เลือกแล้ว <b>${selPt}</b> แต้ม` : 'ยังไม่ได้เลือก'}</span><button type="button" class="mk-btn ink mkx-pick"${selPt ? '' : ' disabled'}>แลกใบที่เลือก</button></div>` : `<p class="mka-empty">ยังไม่มีใบซ้ำระดับ Epic ขึ้นไป</p>`}`);
    return sec(`แลกของ <span class="mkx-ptb">⭐ ${pt} แต้ม</span>`, shop.length ? `<div class="mkx-shop">${shop.map(it => {
        // 🛒 แลกทีละหลายชิ้น: − จำนวน + · ปุ่ม "สูงสุด" · ปุ่มแลกบอกแต้มที่ใช้จริง (หลังบ้านรับครั้งละไม่เกิน 20)
        const cost = +it.cost || 0, max = cost > 0 ? Math.min(20, Math.floor(pt / cost)) : 0, can = max > 0;
        const q = Math.max(1, Math.min(max || 1, bq[it.id] || 1));
        return `<div class="mkx-item" data-bid="${esc(it.id)}"><span class="mkx-ic" aria-hidden="true">${SHOP_IC[it.id] || '🎁'}</span><div class="mkx-it"><b>${esc(it.name)}</b><small>${cost} แต้ม/ชิ้น${can ? ` · แลกได้สูงสุด ${max}` : ` · ขาดอีก ${Math.max(0, cost - pt)} แต้ม`}</small>${can ? `<div class="mkx-qty" role="group" aria-label="จำนวน ${esc(it.name)}"><button type="button" data-bq="-1" aria-label="ลด"${q > 1 ? '' : ' disabled'}>−</button><output aria-live="polite">${q}</output><button type="button" data-bq="1" aria-label="เพิ่ม"${q < max ? '' : ' disabled'}>+</button>${max > 2 ? `<button type="button" class="mkx-max" data-bq="max"${q < max ? '' : ' disabled'}>สูงสุด</button>` : ''}</div>` : ''}</div><button type="button" class="mk-btn ink sm" data-buy="${esc(it.id)}"${can ? '' : ' disabled'}>แลก${can && q > 1 ? ` ${q}` : ''}${can ? `<small>${cost * q} แต้ม</small>` : ''}</button></div>`; }).join('')}</div>` : `<p class="mka-empty">ร้านยังไม่เปิด</p>`) + swap;
  }
  function achHtml() {
    const ach = Array.isArray(A.ach) ? A.ach : [], can = ach.filter(a => a.can).length;
    const cats = CATS.concat([...new Set(ach.map(a => a.cat))].filter(c => !CATS.includes(c)));
    const one = a => {
      const n = Array.isArray(a.n) ? a.n : [], steps = n.length, dn = Math.min(steps, +a.done || 0), cl = Math.min(steps, +a.claimed || 0);
      const nxt = a.next != null ? +a.next : (n[dn] != null ? n[dn] : n[steps - 1]), v = +a.v || 0, max = dn >= steps;
      const pct = max ? 100 : Math.max(0, Math.min(100, nxt ? v / nxt * 100 : 0));
      const rw = (a.rw || [])[a.can ? cl : Math.min(dn, steps - 1)], tt = (a.tt || [])[a.can ? cl : Math.min(dn, steps - 1)];
      return `<div class="mkx-ach${a.fun ? ' fun' : ''}${a.can ? ' can' : ''}${max && !a.can ? ' max' : ''}"><div class="mkx-at"><b>${esc(a.name)}</b><span class="num">${max ? 'ครบแล้ว' : `${v}/${nxt}`}</span></div>
        <div class="mkx-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${max ? v : nxt}" aria-valuenow="${v}" aria-label="${esc(a.name)}"><i style="width:${pct.toFixed(0)}%"></i></div>
        <div class="mkx-ab"><span class="mkx-sd" aria-label="ขั้น ${dn}/${steps}">${n.map((x, i) => `<i class="${i < cl ? 'cl' : i < dn ? 'dn' : ''}" title="${x}"></i>`).join('')}</span><span class="mkx-rw">${rw ? (a.can ? 'รับได้ ' : 'รางวัล ') + rwText(rw) : ''}${tt ? ` · 🏷 ${esc(tt)}` : ''}</span>
          ${a.can ? `<button type="button" class="mk-btn ink sm" data-claim="${esc(a.id)}">รับรางวัล</button>` : ''}</div></div>`;
    };
    return `${can ? `<div class="mkx-claimall"><span>มีรางวัลรอรับ <b>${can}</b> ภารกิจ</span><button type="button" class="mk-btn ink" data-claim="">🎁 รับทั้งหมด</button></div>` : ''}
      <div class="mkx-lucky"><span aria-hidden="true">🔮</span><div><b>หมอดูแมวกวัก</b><small>ทายดวงวันนี้ บางทีก็มีของแถม</small></div><button type="button" class="mk-btn ghost sm mkx-luck">ดูดวง</button></div>`
      + cats.map(c => { const L = ach.filter(a => a.cat === c); return L.length ? sec(`${esc(c)} <small>${L.filter(a => (+a.done || 0) >= (a.n || []).length).length}/${L.length}</small>`, L.slice().sort((x, y) => !!y.can - !!x.can).map(one).join(''), c === 'ล้อเลียน' ? 'fun' : 'achs') : ''; }).join('')
      + (ach.length ? '' : `<p class="mka-empty">ยังไม่มีภารกิจ</p>`);
  }
  function titleHtml() {
    const T = Array.isArray(A.titles) ? A.titles : [], cur = A.title || '';
    return sec('ฉายาของฉัน', `<p class="mkx-note">ฉายาจะขึ้นข้างชื่อในเว็บหารกันของกลุ่ม · ได้ฉายาใหม่จากภารกิจ</p>
      <div class="mkx-prev">ตัวอย่าง: <b>${esc(o.name || 'ชื่อของฉัน')}</b>${cur ? ` <span class="mkx-ttl">🏷 ${esc(cur)}</span>` : ' <small>(ไม่ใช้ฉายา)</small>'}</div>
      ${T.length ? `<div class="mkx-titles" role="radiogroup" aria-label="เลือกฉายา"><button type="button" role="radio" aria-checked="${!cur}" class="mkx-tt${!cur ? ' on' : ''}" data-title="">ไม่ใช้ฉายา</button>
      ${T.map(x => `<button type="button" role="radio" aria-checked="${cur === x.t}" class="mkx-tt${cur === x.t ? ' on' : ''}${x.fun ? ' fun' : ''}" data-title="${esc(x.t)}"><b>${esc(x.t)}</b>${x.ach ? `<small>${esc(((A.ach || []).find(a => a.id === x.ach) || {}).name || '')}</small>` : ''}</button>`).join('')}</div>` : `<p class="mka-empty">ยังไม่มีฉายา ทำภารกิจให้ครบขั้นเพื่อปลดล็อก</p><button type="button" class="mk-btn ink" data-go="ach" style="width:100%">ไปทำภารกิจ</button>`}`);
  }
  function zoomCard(id) {
    const I = info(id), n = I.god ? +((A.god || {}).c || {})[id] || 0 : cnt(id), hid = I.god && !n;
    const d = document.createElement('div'); d.className = 'mka-zoom mkx-z';
    d.innerHTML = `<div class="mkz-bd"></div><div class="mkz-in" role="dialog" aria-modal="true" aria-label="${hid ? 'การ์ดที่ยังไม่มี' : esc(I.name)}"><button type="button" class="mkz-x" aria-label="ปิด">✕</button><div class="mkz-card">${card(id, { size: 'l', owned: n > 0, count: n })}</div>
      <div class="mkz-meta"><div class="mkz-tier c-${I.tier}">${hid ? I.tierEn.toUpperCase() : tline(I)}</div><div class="mkz-nm">${hid ? 'ยังไม่มีใบนี้' : esc(I.name)}</div><div class="mkz-v">${I.god ? (hid && I.sec ? 'ปลดล็อกตอนจบเพื่อเปิดดู' : I.no) : `${esc(I.variant)} · ${I.no}`}</div>${hid || !I.flavor ? '' : `<p class="mkz-f">“${esc(I.flavor)}”</p>`}${n ? `<div class="mkz-c">มีอยู่ <b>${n}</b> ใบ</div>` : ''}</div></div>`;
    root.appendChild(d);
    const prev = document.activeElement;
    const x = () => { d.remove(); try { prev && prev.focus({ preventScroll: true }); } catch (e) {} };
    d.addEventListener('click', e => { if (e.target.closest('.mkz-x') || e.target.classList.contains('mkz-bd')) x(); });
    d.addEventListener('keydown', e => { if (e.key === 'Escape') x(); });
    setTimeout(() => d.querySelector('.mkz-x').focus({ preventScroll: true }), 30);
  }

  async function pull(body) {
    const before = A;
    const r = await api('pull', body); if (!r) return;
    setA(r);
    const pulls = (r.pulls || []).filter(p => parse(p && p.id)).map(p => ({ id: p.id, isNew: !!p.isNew, count: cnt(p.id), pity: p.pity || '' }));
    if (!pulls.length) { draw(); toast('ไม่ได้การ์ด ลองใหม่อีกครั้ง', 'bad'); return; }
    const act = await spin(null, pulls.length > 1 ? pulls : pulls[0], { tickets: +A.t || 0 });
    if (act === 'again') { const n = pulls.length > 1 && (+A.t || 0) >= pulls.length ? pulls.length : 1; draw(); return pull({ n }); }
    close();
    if (act === 'album') { tab = 'album'; try { history.replaceState({ mkx: 'album' }, '', hashOf('album')); } catch (e) {} }
    draw();
    const g = gainText(before, A); if (g) toast('🎁 ' + g);
  }

  root.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.classList.contains('mkx-retry')) { root.innerHTML = `<div class="mkx-load" role="status"><i class="mk-spin"></i> กำลังเปิดกิจกรรม…</div>`; return load(); }
    if (b.classList.contains('mkx-x')) { if (o.onClose) o.onClose(); if (ov) close(); return; }
    if (b.dataset.cal) { const c2 = b.dataset.cal; if (c2 === 'tg') { calOpen = !calOpen; calYM = ''; try { localStorage.setItem('mk:calOpen', calOpen ? '1' : '0'); } catch (e) {} } else { const d = pd(calYM + '-01'); d.setMonth(d.getMonth() + (c2 === 'prev' ? -1 : 1)); calYM = ymd(d).slice(0, 7); } const y = window.scrollY; draw(); window.scrollTo(0, y); const f = root.querySelector(`[data-cal="${c2}"]`); f && !f.disabled && f.focus({ preventScroll: true }); return; }
    if (b.dataset.go === 'friends' && window.JK_APP === 'money') { location.href = 'friends.html'; return; }   // 👥 v258 หน้าเพื่อนแยกออกจากงานเทศกาล
    if (b.dataset.go) { go(b.dataset.go, 'push'); return; }
    if (b.dataset.home) { backHome(); return; }
    if (b.dataset.pv) { preview(b.dataset.pv); return; }
    if (b.dataset.tab) { tab = b.dataset.tab; sel = {}; draw(); const f = root.querySelector(`[data-tab="${tab}"]`); f && f.focus({ preventScroll: true }); return; }
    if (b.dataset.zoom) return zoomCard(b.dataset.zoom);
    if (b.classList.contains('mkx-checkin')) { const bf = A; const r = await api('daily'); if (r) { setA(r); draw(); ding(false); toast(`🐾 เช็กอินแล้ว! ${gainText(bf, A) || ''} · ติดต่อกัน ${+A.dStreak || 1} วัน`); } return; }
    if (b.dataset.gpull) return gpull(+b.dataset.gpull);
    if (b.dataset.gtab) { gTab = b.dataset.gtab; const y = window.scrollY; drawTab(); window.scrollTo(0, y); const f = root.querySelector(`[data-gtab="${gTab}"]`); f && f.focus({ preventScroll: true }); return; }
    if (b.dataset.gbuy) { const r = await api('buy', { item: 'gticket', n: 1 }); if (r) { setA(r); const y = window.scrollY; drawTab(); window.scrollTo(0, y); ding(false); toast('ได้ตั๋วพิเศษ 1 ใบ'); } return; }
    if (b.classList.contains('mkd-swap')) { const g = A.god || {}; if (!(await askSwap(root, `แลกการ์ดเทพและมารที่ซ้ำ ${g.spare} ใบ เป็น <b>${g.sparePt}</b> แต้ม · เหลือไว้อย่างละ 1 ใบ`))) return; const r = await api('gswap', {}); if (r) { setA(r); drawTab(); ding(false); toast(`♻ แลกแล้ว ได้ ${r.swapped.pts} แต้ม`); } return; }
    if (b.dataset.pull) return pull({ n: +b.dataset.pull });
    if (b.dataset.use) return pull({ use: b.dataset.use });
    if (b.classList.contains('mkx-auto')) { const bf = A; const r = await api('swap', {}); if (r) { setA(r); draw(); ding(false); toast(`♻ แลกแล้ว ได้ ${(r.swapped && r.swapped.pts) || ((+A.pt || 0) - (+bf.pt || 0))} แต้ม`); } return; }
    if (b.classList.contains('mkx-pick')) {
      const cards = {}; Object.keys(sel).forEach(id => { if (sel[id] > 0) cards[id] = sel[id]; });
      const sum = TIERS.slice(2).map(T => { const n = Object.keys(cards).filter(id => id.endsWith(T.k)).reduce((s, id) => s + cards[id], 0); return n ? `${T.en} ×${n}` : ''; }).filter(Boolean).join(', ');
      const pts = Object.keys(cards).reduce((s, id) => s + cards[id] * ptOf(id.slice(-1)), 0);
      if (!(await askSwap(root, `แลก ${sum} เป็น <b>${pts}</b> แต้ม · การ์ดใบแรกยังอยู่ในสมุด`))) return;
      const bf = A; const r = await api('swap', { cards }); if (r) { setA(r); sel = {}; draw(); ding(false); toast(`♻ แลกแล้ว ได้ ${(r.swapped && r.swapped.pts) || ((+A.pt || 0) - (+bf.pt || 0))} แต้ม`); }
      return;
    }
    if (b.dataset.d) { const id = b.closest('.mka-si').dataset.id; sel[id] = Math.max(0, Math.min(cnt(id) - 1, (sel[id] || 0) + +b.dataset.d)); const y = window.scrollY; drawTab(); window.scrollTo(0, y); const nb = root.querySelector(`.mka-si[data-id="${id}"] [data-d="${b.dataset.d}"]`); (nb && !nb.disabled ? nb : root.querySelector(`.mka-si[data-id="${id}"] [data-d="${-b.dataset.d}"]`) || root.querySelector('.mkx-pick')).focus({ preventScroll: true }); return; }
    if (b.dataset.bq) {
      const row = b.closest('[data-bid]'), id = row.dataset.bid, it = (A.shop || []).find(x => x.id === id) || {}, max = Math.min(20, Math.floor((+A.pt || 0) / (+it.cost || 1)));
      bq[id] = b.dataset.bq === 'max' ? max : Math.max(1, Math.min(max, (bq[id] || 1) + +b.dataset.bq));
      const y = window.scrollY; drawTab(); window.scrollTo(0, y);
      const nb = root.querySelector(`[data-bid="${id}"] [data-bq="${b.dataset.bq}"]`); (nb && !nb.disabled ? nb : root.querySelector(`[data-buy="${id}"]`)).focus({ preventScroll: true });
      return;
    }
    if (b.dataset.buy) {
      const id = b.dataset.buy, it = (A.shop || []).find(x => x.id === id) || {}, n = Math.max(1, Math.min(20, bq[id] || 1));
      if (n > 1 && !(await askSwap(root, `<b>${esc(it.name || 'ของ')} × ${n}</b> ใช้ ${(+it.cost || 0) * n} แต้ม (เหลือ ${(+A.pt || 0) - (+it.cost || 0) * n} แต้ม)`, { ic: '🛍', title: 'แลกทีเดียวหลายชิ้น?', key: 'mk:buyAsk' }))) return;
      const bf = A; const r = await api('buy', { item: id, n }); if (r) { bq[id] = 1; setA(r); draw(); ding(false); toast('🛍 ' + (gainText(bf, A) || `แลกแล้ว ${n} ชิ้น`)); }
      return;
    }
    if (b.dataset.sh) { const [k, u] = b.dataset.sh.split(':'); if (k === 'x') { const d = root.querySelector('.mkf-sh'); if (d) d.close(); return; } sh = { k, uid: u || '' }; shOpen(); return; }
    if (b.dataset.al) { const f = (FR.list || []).find(x => x.uid === b.dataset.al) || {}, t = window.askText ? await window.askText('ชื่อเรียก ' + (f.real || f.name) + '\nคุณเห็นคนเดียว · เว้นว่าง = ใช้ชื่อที่เขาตั้ง', f.real ? f.name : '') : null; if (t != null) await frDoOp('alias', { uid: b.dataset.al, name: String(t).trim().slice(0, 20) }); return; }
    if (b.dataset.pf) { const d = root.querySelector('.mkf-sh'); if (d) d.close(); if (window.hubSettings) window.hubSettings('profile'); return; }
    if (b.dataset.frr) { FR = null; drawTab(); loadFriends(); return; }
    if (b.dataset.fra) {
      const [fop, id] = b.dataset.fra.split(':');
      if (fop === 'del' && !(await askSwap(root.querySelector('dialog[open]') || root, `${esc(b.dataset.nm || 'เพื่อนคนนี้')} จะหายจากรายชื่อเพื่อน · รายการยืม-คืนที่มีอยู่ยังอยู่ครบ`, { ic: '👋', title: 'ลบเพื่อน?', yes: 'ลบเพื่อน', key: 'mk:frDelAsk' }))) return;
      await frDo(fop, { uid: id }, { accept: '🤝 เป็นเพื่อนกันแล้ว', decline: 'ไม่รับคำขอแล้ว', add: 'ส่งคำขอแล้ว รอเขากดรับ', del: 'ลบเพื่อนแล้ว' }[fop]);
      return;
    }
    if (b.dataset.frs) {
      const url = FR && FR.url, text = 'มาเป็นเพื่อนกันในแมวกวัก สะสมการ์ดแมว แข่งตู้เกม และจดยืม-คืนกันได้ 🐱\n' + url;
      if (b.dataset.frs === 'renew') { if (await askSwap(root.querySelector('dialog[open]') || root, 'ลิงก์และ QR เดิมจะใช้ไม่ได้ เพื่อนที่ได้ลิงก์เก่าไปต้องขอใหม่', { ic: '🔄', title: 'ขอลิงก์ชวนใหม่?', yes: 'ขอลิงก์ใหม่', key: 'mk:frRenewAsk' })) await frDo('code', {}); return; }
      if (b.dataset.frs === 'share' && navigator.share) { try { await navigator.share({ text }); } catch (e) {} return; }
      try { await navigator.clipboard.writeText(b.dataset.frs === 'share' ? text : url); toast('คัดลอกลิงก์ชวนแล้ว · ส่งให้เพื่อนได้เลย'); } catch (e) { toast('คัดลอกไม่ได้ · กดค้างที่ลิงก์เพื่อคัดลอก', 'bad'); }
      return;
    }
    if (b.dataset.claim != null) {
      const r = await api('claim', b.dataset.claim ? { id: b.dataset.claim } : {}); if (!r) return;
      setA(r); draw(); ding(true);
      const c = r.claimed || {}; const tts = (c.titles || []).filter(Boolean);
      toast(`🎁 ได้ ${rwText(c) || 'รางวัล'}${tts.length ? ` · ฉายาใหม่ “${tts.join('”, “')}”` : ''}`);
      return;
    }
    if (b.classList.contains('mkx-luck')) {
      const r = await api('fortune'); if (!r) return; setA(r);
      const L = r.lucky || {};
      const d = document.createElement('div'); d.className = 'mkx-dlg';
      d.innerHTML = `<div class="mkx-dbd"></div><div class="mkx-dbox" role="dialog" aria-modal="true" aria-labelledby="mkxLk"><div class="mkx-dic" aria-hidden="true">🔮</div><h3 id="mkxLk">หมอดูแมวกวักทำนายว่า…</h3><p class="mkx-lmsg">${esc(L.msg || 'ดวงวันนี้ดีพอใช้')}</p>${L.reward && rwText(L.reward) ? `<p class="mkx-lrw">🎁 ${rwText(L.reward)}</p>` : ''}<div class="mkx-drow"><button type="button" class="mk-btn ink" data-a="1">โอเค</button></div></div>`;
      draw(); root.appendChild(d);
      const x = () => d.remove(); d.addEventListener('click', ev => { if (ev.target.closest('[data-a]') || ev.target.classList.contains('mkx-dbd')) x(); }); d.addEventListener('keydown', ev => { if (ev.key === 'Escape') x(); });
      setTimeout(() => d.querySelector('[data-a]').focus(), 30);
      return;
    }
    if (b.dataset.title != null) { const r = await api('title', { title: b.dataset.title }); if (r) { setA(r); if (r.album && r.album.title === undefined) A.title = b.dataset.title; draw(); toast(b.dataset.title ? `🏷 ใช้ฉายา “${b.dataset.title}” แล้ว` : 'เลิกใช้ฉายาแล้ว'); } }
  });
  root.addEventListener('keydown', e => {
    const t = e.target.closest('.mkx-tab'); if (!t || !/^(ArrowLeft|ArrowRight)$/.test(e.key)) return;
    const i = TABS.findIndex(x => x[0] === tab), j = (i + (e.key === 'ArrowRight' ? 1 : -1) + TABS.length) % TABS.length;
    tab = TABS[j][0]; sel = {}; draw(); root.querySelector(`[data-tab="${tab}"]`).focus();
  });
  load();
  return { el: root, refresh: load, tab: k => go(k, 'push'), home: () => go('home', 'replace'), event: evb, close: () => { removeEventListener('popstate', onPop); if (evb) evb.destroy(); return ov ? close() : root.remove(); } };
}

/* ───────── CSS ───────── */
const CSS = `
.mkcard{--tc:#8d949b;position:relative;display:block;width:100%;aspect-ratio:5/7;container-type:inline-size;font-family:Anuphan,'IBM Plex Sans Thai Looped',system-ui,sans-serif;color:#1c1f1c;-webkit-user-select:none;user-select:none;text-align:left}
.mkcard.sz-m{width:180px}.mkcard.sz-l{width:min(300px,78vw)}
.mkcard .mkc-fr{position:absolute;inset:0;display:flex;flex-direction:column;gap:2cqw;padding:4.5cqw;border-radius:6cqw;background:#ece7dc;box-shadow:inset 0 0 0 .7cqw #c9c0ad,0 1px 2px rgba(0,0,0,.12),0 6px 16px -8px rgba(0,0,0,.35);overflow:hidden;isolation:isolate}
.mkcard .mkc-art{position:relative;flex:1 1 auto;min-height:0;border-radius:3.5cqw;overflow:hidden;box-shadow:0 0 0 .7cqw #1c1f1c;margin:.7cqw .7cqw 0}
.mkcard .mkr{position:absolute;inset:0;width:100%;height:100%;display:block}
.mkcard .mkr .eyeO,.mkcard .mkr .eyeS,.mkcard .mkr .eyeW,.mkcard .mkr .mouthO,.mkcard .mkr .yawn,.mkcard .mkr .aF,.mkcard .mkr .hl,.mkcard .mkr .tuft{display:none}
.mkcard.t-l .mkr .hl,.mkcard.t-m .mkr .hl{display:inline}.mkcard .mkr .tuftOn .tuft{display:inline}
.mkcard.t-m .mkr .hl{fill:#fff}.mkcard.t-l .mkr .hl{fill:#fff8d6}
.mkcard .silh [fill]:not([fill="none"]){fill:#3a4150!important}.mkcard .silh [stroke]:not([stroke="none"]){stroke:#3a4150!important}.mkcard .silh text{display:none}
.mkcard .mkc-top{flex:none;display:flex;align-items:center;justify-content:space-between;gap:2cqw;margin:-1cqw .5cqw -.6cqw;min-height:7cqw}
.mkcard .mkc-no{font:700 5.4cqw/1 Anuphan,sans-serif;padding:1.1cqw 2.4cqw;border-radius:9cqw;background:#fffdf8;color:#1c1f1c;box-shadow:0 0 0 .5cqw rgba(28,31,28,.85);letter-spacing:.02em}
.mkcard .mkc-st{font:700 5.4cqw/1 system-ui,sans-serif;padding:1.1cqw 2.2cqw;border-radius:9cqw;background:#1c1f1c;color:#ffd75e;letter-spacing:-.04em}
.mkcard .mkc-nm{flex:none;font-weight:700;font-size:8.2cqw;line-height:1.15;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:1.6cqw 2cqw;border-radius:3cqw;background:#fffdf8;box-shadow:0 0 0 .6cqw #1c1f1c}
.mkcard .mkc-nm .s{display:none}
.mkcard .mkc-tr{flex:none;display:flex;align-items:center;gap:2cqw;justify-content:center;font-size:4.8cqw;line-height:1.1;white-space:nowrap;overflow:hidden}
.mkcard .mkc-tr b{font-weight:700;letter-spacing:.12em;padding:.9cqw 2.6cqw;border-radius:9cqw;background:var(--tc);color:#fff}
.mkcard .mkc-tr span{overflow:hidden;text-overflow:ellipsis;color:rgba(28,31,28,.75);font-weight:600}
.mkcard .mkc-fl{flex:none;font:500 5.2cqw/1.35 'IBM Plex Sans Thai Looped',Anuphan,sans-serif;text-align:center;padding:1.8cqw 3cqw;border-radius:3cqw;background:rgba(255,255,255,.65);color:#3a3f39;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:calc(5.2cqw * 1.35 * 2 + 3.6cqw)}
.mkcard .nw{white-space:nowrap}
.mkcard .mkc-cnt{position:absolute;right:-2%;bottom:-1.5%;z-index:3;font:700 12px/1 Anuphan,sans-serif;background:#e8503a;color:#fff;border:2px solid #fff;border-radius:999px;padding:3px 7px;box-shadow:0 2px 6px rgba(0,0,0,.25)}
.mkcard.sz-l .mkc-cnt{font-size:15px;padding:5px 10px}.mkcard.sz-s .mkc-cnt{font-size:11.5px;padding:2px 6px}
/* เล็ก: เหลือภาพ ชื่อสั้น ดาว */
@container (max-width:150px){.mkcard .mkc-fl,.mkcard .mkc-tr span{display:none}.mkcard .mkc-nm .l{display:none}.mkcard .mkc-nm .s{display:inline}.mkcard .mkc-nm{font-size:11cqw;padding:2cqw}.mkcard .mkc-tr{font-size:7.5cqw}.mkcard .mkc-st{font-size:8cqw}.mkcard .mkc-no{font-size:8cqw;padding:1.6cqw 3cqw}.mkcard .mkc-fr{gap:3cqw;padding:5cqw}}
@container (max-width:84px){.mkcard .mkc-cnt{bottom:auto;top:-5%;right:-6%}.mkcard .mkc-nm,.mkcard .mkc-tr{display:none}.mkcard .mkc-no{font-size:10cqw;padding:1.5cqw 3cqw}.mkcard .mkc-st{display:none}.mkcard .mkc-top{margin:-2cqw 0 0;min-height:0}.mkcard .mkc-fr{padding:6cqw;border-radius:8cqw}.mkcard .mkc-art{border-radius:5cqw}.mkcard .mkc-fr::after{content:'';position:absolute;left:7cqw;right:7cqw;bottom:3cqw;height:7cqw;border-radius:4cqw;background:var(--tc);box-shadow:0 0 0 1px rgba(0,0,0,.35)}.mkcard .mkc-fr{padding-bottom:13cqw}.mkcard.unk .mkc-fr::after{background:#4d5463}}
/* ระดับ */
.mkcard.t-n{--tc:#9aa1a8}
.mkcard.t-r{--tc:#2f7fe0}
.mkcard.t-r .mkc-fr{background:linear-gradient(145deg,#fbfcfd 0%,#b3bdc8 22%,#eef2f6 46%,#8f9ba8 72%,#e3e8ee 100%);box-shadow:inset 0 0 0 .7cqw #6f7c89,0 1px 2px rgba(0,0,0,.14),0 8px 18px -8px rgba(30,60,110,.45)}
.mkcard.t-r .mkc-nm{background:#eef5fd}
.mkcard.t-e{--tc:#8a4dff}
.mkcard.t-e .mkc-fr{background:linear-gradient(145deg,#fff2bf 0%,#d9a520 26%,#fff3c4 50%,#b8860b 76%,#ffe58a 100%);box-shadow:inset 0 0 0 .7cqw #8a5a00,inset 0 0 0 2.4cqw rgba(138,77,255,.18),0 1px 2px rgba(0,0,0,.14),0 10px 20px -8px rgba(110,50,200,.5)}
.mkcard.t-e .mkc-nm{background:#3b2370;color:#fff;box-shadow:0 0 0 .6cqw #1c1f1c,inset 0 0 0 .8cqw #d9a520}
.mkcard.t-e .mkc-fl{background:rgba(255,255,255,.72)}.mkcard.t-e .mkc-tr span{color:#4a2a00}
.mkcard.t-l{--tc:linear-gradient(90deg,#b8700c,#f6c443,#b8700c)}
.mkcard.t-l .mkc-fr{background:radial-gradient(circle at 50% 0,#fff6cf 0,transparent 40%),repeating-linear-gradient(45deg,rgba(255,255,255,.18) 0 1.4cqw,transparent 1.4cqw 2.8cqw),linear-gradient(145deg,#ffe58a 0%,#c9850e 24%,#fff1b0 48%,#a8680a 74%,#ffd75e 100%);box-shadow:inset 0 0 0 .8cqw #6b3e00,inset 0 0 0 2cqw #ffe9a8,inset 0 0 0 2.7cqw #8a5a00,0 1px 2px rgba(0,0,0,.2),0 12px 24px -8px rgba(200,130,0,.6)}
.mkcard.t-l .mkc-tr b{background:linear-gradient(90deg,#8a5a00,#f6c443 40%,#fff1b0 50%,#f6c443 60%,#8a5a00);color:#3a2200}
.mkcard.t-l .mkc-nm{background:linear-gradient(#5a1a0b,#3a0f06);color:#ffe08a;box-shadow:0 0 0 .6cqw #1c1f1c,inset 0 0 0 .8cqw #f6c443}
.mkcard.t-l .mkc-tr span{color:#4a2a00}.mkcard.t-l .mkc-fl{background:rgba(255,248,220,.82)}
.mkcard.t-l .mkc-fr::before{content:'';position:absolute;left:50%;top:1.2cqw;width:7cqw;height:7cqw;margin-left:-3.5cqw;transform:rotate(45deg);background:linear-gradient(135deg,#ff8a8a,#c81e3a);box-shadow:0 0 0 .6cqw #6b3e00,0 0 3cqw rgba(255,80,80,.6);z-index:2}
.mkcard.t-m{--tc:linear-gradient(90deg,#ff5fa2,#ffc94a,#5ee38a,#4fb4ff,#b06bff)}
.mkcard.t-m .mkc-fr{padding:2.3cqw;background:linear-gradient(#170d3a,#170d3a) padding-box,conic-gradient(from var(--mkh,0deg),#ff5fa2,#ffc94a,#5ee38a,#4fb4ff,#b06bff,#ff5fa2) border-box;border:2.2cqw solid transparent;box-shadow:0 1px 2px rgba(0,0,0,.2),0 0 18px -4px rgba(176,107,255,.7),0 12px 28px -8px rgba(80,30,160,.7);color:#fff}
.mkcard.t-m .mkc-art{box-shadow:0 0 0 .7cqw #ffe9a8}
.mkcard.t-m .mkc-nm{background:linear-gradient(90deg,#2a1b5e,#3d2486,#2a1b5e);color:#fff;box-shadow:0 0 0 .6cqw #ffe9a8}
.mkcard.t-m .mkc-nm .l,.mkcard.t-m .mkc-nm .s{background:linear-gradient(90deg,#ffd6f0,#fff3c4,#c8fff0,#d6e4ff);-webkit-background-clip:text;background-clip:text;color:transparent}
.mkcard.t-m .mkc-tr b{background:linear-gradient(90deg,#ff5fa2,#ffc94a,#5ee38a,#4fb4ff,#b06bff);color:#170d3a}.mkcard.t-m .mkc-tr span{color:#e4dcff}
.mkcard.t-m .mkc-fl{background:rgba(255,255,255,.1);color:#efeaff}
.mkcard.t-m .mkc-fr::before{content:'✦';position:absolute;left:50%;top:-.4cqw;transform:translateX(-50%);font-size:6cqw;line-height:1;color:#fff3c4;text-shadow:0 0 2cqw #ff8ad6;z-index:2}
@property --mkh{syntax:'<angle>';inherits:false;initial-value:0deg}
@keyframes mkcHue{to{--mkh:360deg}}
.mkcard.t-m .mkc-fr{animation:mkcHue 6s linear infinite}
/* ฟอยล์ */
.mkcard .mkc-foil{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:1}
.mkcard .mkc-foil::before{content:'';position:absolute;top:-20%;bottom:-20%;left:-60%;width:45%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.75) 45%,rgba(255,255,255,.95) 50%,rgba(255,255,255,.75) 55%,transparent);transform:skewX(-18deg) translateX(0);animation:mkcSweep 3.6s cubic-bezier(.4,0,.2,1) infinite;mix-blend-mode:soft-light}
@keyframes mkcSweep{0%,55%{transform:skewX(-18deg) translateX(0)}100%{transform:skewX(-18deg) translateX(420%)}}
.mkcard.t-m .mkc-foil::before{width:100%;left:-100%;background:linear-gradient(110deg,transparent 0,rgba(255,95,162,.55) 15%,rgba(255,201,74,.55) 30%,rgba(94,227,138,.55) 45%,rgba(79,180,255,.55) 60%,rgba(176,107,255,.55) 75%,transparent 90%);mix-blend-mode:color-dodge;opacity:.55;animation:mkcHolo 5s linear infinite;transform:none}
@keyframes mkcHolo{from{transform:translateX(0)}to{transform:translateX(200%)}}
.mkcard .mkc-pt{position:absolute;z-index:2;width:2.6cqw;height:2.6cqw;pointer-events:none;background:radial-gradient(circle,#fff 0 30%,rgba(255,255,255,0) 70%);animation:mkcTw 2.6s ease-in-out infinite}
.mkcard .mkc-pt::before,.mkcard .mkc-pt::after{content:'';position:absolute;left:50%;top:50%;width:300%;height:.5cqw;background:linear-gradient(90deg,transparent,#fff,transparent);transform:translate(-50%,-50%)}.mkcard .mkc-pt::after{transform:translate(-50%,-50%) rotate(90deg)}
@keyframes mkcTw{0%,100%{opacity:0;transform:scale(.4)}50%{opacity:1;transform:scale(1)}}
.mkcard.unk .mkc-fr{background:linear-gradient(160deg,#3a3f4b,#23272f);box-shadow:inset 0 0 0 .7cqw #4d5463,0 1px 2px rgba(0,0,0,.2)}
.mkcard.unk .mkc-art{box-shadow:0 0 0 .7cqw #12151a}
.mkcard.unk .mkc-q{position:absolute;inset:0;display:grid;place-items:center;font:700 34cqw/1 Anuphan,sans-serif;color:rgba(255,255,255,.88);text-shadow:0 0 0 #000,0 .8cqw 0 rgba(0,0,0,.4)}
.mkcard.unk .mkc-nm{background:#2f3540;color:#8f97a6;box-shadow:0 0 0 .6cqw #12151a}.mkcard.unk .mkc-tr b{background:#4d5463;color:#c4cad4}.mkcard.unk .mkc-fl{background:rgba(255,255,255,.06);color:#9aa2b0}
.mkcard.unk .mkc-no{background:#4d5463;color:#fff;box-shadow:none}.mkcard.t-m .mkc-no{background:#2a1b5e;color:#fff;box-shadow:0 0 0 .5cqw #ffe9a8}.mkcard.t-m .mkc-st{background:#2a1b5e;box-shadow:0 0 0 .5cqw #ffe9a8}.mkcard.t-l .mkc-st,.mkcard.t-e .mkc-st{background:#3a2200}
/* ปุ่มรวม */
.mk-btn{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:12px 22px;border-radius:999px;font:700 16px/1.2 Anuphan,sans-serif;cursor:pointer;text-align:center;transition:transform .12s,filter .12s;-webkit-tap-highlight-color:transparent}
.mk-btn:active{transform:scale(.97)}.mk-btn:focus-visible{outline:3px solid #4fb4ff;outline-offset:3px}
.mkx .mk-btn.mk-btn[disabled]{opacity:1;background:var(--x-soft);color:var(--x-mute);box-shadow:none}.mk-btn[disabled]{opacity:.5;cursor:default;transform:none}
.mk-btn.gold{background:linear-gradient(180deg,#ffe58a,#f6c443 55%,#e0a52a);color:#3a2200;box-shadow:inset 0 0 0 2px #8a5a00,0 3px 0 #8a5a00,0 8px 18px -6px rgba(200,130,0,.6)}
.mk-btn.gold:active{box-shadow:inset 0 0 0 2px #8a5a00,0 1px 0 #8a5a00}
.mk-btn.ink{background:var(--ink,var(--text,#1c1f1c));color:var(--on-ink,var(--bg,#fff))}
.mk-btn.ghost{background:transparent;color:inherit;box-shadow:inset 0 0 0 1.5px currentColor;opacity:.85}
.mk-btn.big{min-height:56px;font-size:18px;padding:14px 26px}
.mk-btn.wait{opacity:.85}
.mk-spin{width:16px;height:16px;border-radius:50%;border:2.5px solid currentColor;border-right-color:transparent;animation:mkSpin .7s linear infinite;display:inline-block}
@keyframes mkSpin{to{transform:rotate(360deg)}}
/* เต็มจอ */
.mkcard-ov{position:fixed;inset:0;z-index:110;overflow:auto;-webkit-overflow-scrolling:touch;background:rgba(14,12,24,.6);animation:mkFade .22s ease-out;overscroll-behavior:contain}
.mkcard-ov.out{opacity:0;transition:opacity .25s}
html.mkcard-lock,html.mkcard-lock body{overflow:hidden}
@keyframes mkFade{from{opacity:0}}
/* ขอบคุณ */
.mkt{display:flex;flex-direction:column;align-items:center;text-align:center;gap:10px;padding:20px 20px 24px;color:var(--ink,var(--text,#1c1f1c));font-family:Anuphan,sans-serif}
.mkt.ov{min-height:100%;justify-content:center;background:radial-gradient(circle at 50% 30%,#fff9e8,#f6ecd2 70%);color:#1c1f1c}
.mkt-cat{position:relative;width:min(240px,62vw)}.mkt-cat svg{display:block;width:100%;height:auto;overflow:visible}
.mkt-cat .arm{transform-box:view-box;transform-origin:100px 152px;animation:mktArm 1.1s ease-in-out infinite}
.mkt-cat .paw{transform-box:fill-box;transform-origin:50% 100%;animation:mktPaw 1.1s ease-in-out infinite}
.mkt-cat .head{transform-box:fill-box;transform-origin:50% 100%;animation:mktBow 2.4s ease-in-out infinite}
.mkt-cat .kit{transform-box:fill-box;transform-origin:50% 100%;animation:mktBody 2.4s ease-in-out infinite}
.mkt-cat .tail{transform-box:fill-box;transform-origin:0% 100%;animation:mktTail 1.4s ease-in-out infinite alternate}
.mkt-cat .mkt-heart{transform-box:fill-box;transform-origin:50% 50%;animation:mktBeat 1.2s ease-in-out infinite}
.mkt-cat .eyeO,.mkt-cat .eyeS,.mkt-cat .eyeW,.mkt-cat .mouthO,.mkt-cat .yawn,.mkt-cat .aF,.mkt-cat .hl,.mkt-cat .tuft{display:none}
@keyframes mktArm{0%,100%{transform:rotate(0)}50%{transform:rotate(-8deg)}}
@keyframes mktPaw{0%,100%{transform:none}45%,55%{transform:scaleY(.62) skewX(-4deg)}}
@keyframes mktBow{0%,18%,70%,100%{transform:none}32%,56%{transform:translateY(9px) rotate(-3deg) scale(.98)}}
@keyframes mktBody{0%,18%,70%,100%{transform:none}32%,56%{transform:scale(1.015,.975)}}
@keyframes mktTail{from{transform:rotate(-6deg)}to{transform:rotate(12deg)}}
@keyframes mktBeat{0%,100%{transform:scale(1)}15%{transform:scale(1.14)}30%{transform:scale(.98)}45%{transform:scale(1.08)}}
.mkt-h{position:absolute;bottom:40%;font-style:normal;font-size:22px;opacity:0;animation:mktFloat 2.6s ease-out infinite}
@keyframes mktFloat{0%{opacity:0;transform:translateY(0) scale(.6)}20%{opacity:1}100%{opacity:0;transform:translateY(-90px) scale(1.1)}}
.mkt-t{margin:0;font:700 26px/1.25 Anuphan,sans-serif;animation:mktIn .5s .1s both cubic-bezier(.2,1.3,.4,1)}
.mkt-s{margin:0;font:500 15px/1.5 'IBM Plex Sans Thai Looped',Anuphan,sans-serif;color:var(--mute,var(--muted,#5f645e));max-width:320px}.mkt.ov .mkt-s{color:#5f645e}
.mkt-tk{display:inline-flex;align-items:center;gap:8px;font:600 15px Anuphan,sans-serif;background:#fff4d6;color:#6b4a00;border:1.5px dashed #d9a520;border-radius:12px;padding:8px 14px;margin-top:4px;animation:mktIn .5s .35s both cubic-bezier(.2,1.3,.4,1)}
.mkt-tk span{font-size:20px}
.mkt-go{width:min(340px,100%);margin-top:6px;animation:mktIn .5s .5s both cubic-bezier(.2,1.3,.4,1),mktPulse 1.8s 1.2s ease-in-out infinite}
.mk-btn.mkt-later{min-height:44px;font-weight:600;font-size:15px;box-shadow:none;text-decoration:underline;text-underline-offset:3px;opacity:.7}
@keyframes mktIn{from{opacity:0;transform:translateY(12px) scale(.94)}}
@keyframes mktPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.03)}}
/* กาชา */
.mkg{position:relative;width:100%;height:100%;min-height:min(620px,100vh);min-height:min(620px,100dvh);overflow:hidden;outline:none;color:#fff;font-family:Anuphan,sans-serif;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation;border-radius:inherit}
.mkg.ov{position:absolute;inset:0;min-height:0}
.mkg-bg{position:absolute;inset:0;background:radial-gradient(circle at 50% 38%,#3a2f6b 0,#1d1638 55%,#0e0b1d 100%)}
.mkg-bg::after{content:'';position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.5) 1px,transparent 1.5px),radial-gradient(rgba(255,255,255,.3) 1px,transparent 1.5px);background-size:46px 46px,29px 29px;background-position:0 0,13px 17px;opacity:.5}
.mkg-dim{position:absolute;inset:0;background:#05030c;opacity:0;transition:opacity .6s}
.mkg.dimmed .mkg-dim{opacity:.55}
.mkg-mach{position:absolute;left:50%;top:47%;width:min(270px,68vw,calc(var(--sh, 640px) * .5));transform:translate(-50%,-50%);will-change:transform;filter:drop-shadow(0 18px 30px rgba(0,0,0,.45))}
.mkg-mach .mm{display:block;width:100%;height:auto}
.mkg .mm-knob{transform-box:view-box;transform-origin:190px 364px}
.mkg .mm-caps{transform-box:view-box;transform-origin:150px 200px}
.mkg .mm-glow{opacity:0;filter:blur(14px)}
.mkg.pre-l .mm-glow circle{fill:#ffd34a}.mkg.pre-m .mm-glow circle{fill:#ff8ad6}
.mkg-cap{position:absolute;left:50%;top:80%;width:46px;height:46px;opacity:0;transform:translate(-50%,-50%) scale(.6);will-change:transform;z-index:3}
.mkg-capin{position:absolute;inset:0}.mkg-capin>svg,.mkg-capm svg,.mkg-capx svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.mkg-capx{position:absolute;inset:0;transition:opacity .3s}.mkg.open .mkg-capx{opacity:0}
.mkg.waiting .mkg-capin{animation:mkBob 1.6s ease-in-out infinite}@keyframes mkBob{50%{transform:translateY(-7px) rotate(-4deg)}}
.mkg-tap{position:absolute;left:0;right:0;top:calc(41% + 58px);text-align:center;font:700 19px Anuphan,sans-serif;color:#fff;text-shadow:0 2px 8px rgba(0,0,0,.5);opacity:0;pointer-events:none;z-index:6;transition:opacity .3s}
.mkg.waiting .mkg-tap{opacity:1;animation:mkTapP 1.4s ease-in-out infinite}@keyframes mkTapP{50%{opacity:.5}}
.mkg.waiting.hint .mkg-cap::before{opacity:.9;animation:mkGlow .6s ease-in-out infinite alternate}
.mkg-beams{transition:opacity .6s}.mkg.waiting.hint .mkg-beams{opacity:.5}.mkg.open.charge:not(.t-n):not(.t-r) .mkg-beams{opacity:1}
.mkg-capm{position:absolute;inset:0;opacity:0;transition:opacity .25s}
.mkg.rainbow .mkg-capm{opacity:1}.mkg.rainbow .mkg-capm .ctop{animation:mkRb 1s linear infinite}
@keyframes mkRb{to{filter:hue-rotate(360deg)}}
.mkg-cap::before{content:'';position:absolute;inset:-60%;border-radius:50%;opacity:0;transition:opacity .4s;background:radial-gradient(circle,var(--gl,#fff) 0,transparent 65%)}
.mkg.charge .mkg-cap::before{opacity:.9;animation:mkGlow .5s ease-in-out infinite alternate}
@keyframes mkGlow{to{transform:scale(1.15)}}
.mkg{--gl:rgba(255,255,255,.35);--bm:rgba(255,255,255,.14)}.mkg.hint{--gl:rgba(255,205,70,.95);--bm:rgba(255,205,70,.45)}
.mkg.open.t-n{--gl:rgba(255,255,255,.45);--bm:rgba(255,255,255,.18)}.mkg.open.t-r{--gl:rgba(74,163,255,.75);--bm:rgba(74,163,255,.35)}.mkg.open.t-e{--gl:rgba(164,107,255,.85);--bm:rgba(176,120,255,.42)}
.mkg.open.t-l{--gl:rgba(255,205,70,.95);--bm:rgba(255,205,70,.5)}.mkg.open.t-m{--gl:rgba(255,205,70,.95);--bm:rgba(255,205,70,.5)}
.mkg.open.t-m.rainbow{--gl:rgba(255,140,220,.95)}
.mkg-ring{position:absolute;left:50%;top:41%;width:220px;height:220px;border-radius:50%;opacity:0;pointer-events:none;border:6px solid var(--gl);box-shadow:0 0 30px var(--gl),inset 0 0 30px var(--gl);z-index:4}
.mkg-flash{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:6}
.mkg-beams{position:absolute;left:50%;top:41%;width:180vmax;height:180vmax;transform:translate(-50%,-50%);opacity:0;pointer-events:none;z-index:1}
.mkg-beams i{position:absolute;inset:0;border-radius:50%;background:repeating-conic-gradient(from 0deg,var(--bm) 0 7deg,transparent 7deg 20deg);-webkit-mask:radial-gradient(circle,#000 0,rgba(0,0,0,.6) 18%,transparent 42%);mask:radial-gradient(circle,#000 0,rgba(0,0,0,.6) 18%,transparent 42%);animation:mkRot 14s linear infinite}
.mkg.t-m.rainbow .mkg-beams i,.mkg.t-m.end .mkg-beams i{background:repeating-conic-gradient(from 0deg,rgba(255,95,162,.5) 0 6deg,transparent 6deg 12deg,rgba(255,201,74,.5) 12deg 18deg,transparent 18deg 24deg,rgba(94,227,138,.5) 24deg 30deg,transparent 30deg 36deg,rgba(79,180,255,.5) 36deg 42deg,transparent 42deg 48deg,rgba(176,107,255,.5) 48deg 54deg,transparent 54deg 60deg)}
@keyframes mkRot{to{transform:rotate(360deg)}}
.mkg-cw{position:absolute;left:50%;top:41%;width:min(250px,62vw,calc((var(--sh, 640px) - 330px) * .714));aspect-ratio:5/7;transform:translate(-50%,-50%);visibility:hidden;perspective:1200px;z-index:5}
.mkg-flip{position:absolute;inset:0;transform-style:preserve-3d;transform:rotateY(180deg)}
.mkg-back,.mkg-front{position:absolute;inset:0;-webkit-backface-visibility:hidden;backface-visibility:hidden}
.mkg-front .mkcard{width:100%}
.mkg-back{transform:rotateY(180deg);border-radius:6%;background:radial-gradient(circle at 50% 40%,#3d2a7a,#1a1240 70%);box-shadow:inset 0 0 0 5px #f6d27a,inset 0 0 0 9px #1a1240,inset 0 0 0 11px #c9a24a,0 10px 30px rgba(0,0,0,.5);display:grid;place-items:center;overflow:hidden}
.mkg-back::before{content:'';position:absolute;inset:14px;border-radius:4%;background-image:radial-gradient(rgba(246,210,122,.25) 1.2px,transparent 1.6px);background-size:14px 14px}
.bk-in{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;color:#f6d27a}.bk-in svg{width:56%;min-width:90px}.bk-in b{font:700 22px Anuphan,sans-serif;letter-spacing:.04em}.bk-in small{font-size:12px;opacity:.8;letter-spacing:.2em}
.mkg-parts{position:absolute;left:50%;top:41%;width:0;height:0;z-index:4;pointer-events:none}
.mkg-parts i{position:absolute;width:10px;height:10px;margin:-5px;opacity:0;background:radial-gradient(circle,#fff 0 25%,var(--gl) 40%,transparent 70%)}
.mkg.end .mkg-parts i{animation:mkPart 2.6s ease-out infinite}
@keyframes mkPart{0%{opacity:0;transform:translate(0,0) scale(.4)}15%{opacity:1}100%{opacity:0;transform:translate(var(--x),var(--y)) scale(1.2)}}
.mkg-info{position:absolute;left:50%;top:calc(41% + min(250px,62vw,calc((var(--sh, 640px) - 330px) * .714)) * .7 + 14px);transform:translateX(-50%);width:min(92%,420px);text-align:center;opacity:0;z-index:6;pointer-events:none}
.mkg-badge{display:inline-block;font:700 18px/1 Anuphan,sans-serif;padding:7px 16px;border-radius:999px;margin-bottom:6px}
.mkg-badge.new{background:linear-gradient(180deg,#ff7a7a,#e8303a);color:#fff;box-shadow:0 0 0 2px #fff,0 4px 14px rgba(232,48,58,.6)}
.mkg-badge.dup{background:#fff;color:#3a3f45;box-shadow:0 0 0 2px rgba(255,255,255,.4)}
.mkg-tier{font:700 14px/1.3 Anuphan,sans-serif;letter-spacing:.06em;color:#ffd75e}
.mkg.t-n .mkg-tier{color:#d5d9de}.mkg.t-r .mkg-tier{color:#8cc7ff}.mkg.t-e .mkg-tier{color:#d3b6ff}
.mkg.t-m .mkg-tier{background:linear-gradient(90deg,#ff8ac0,#ffd75e,#8affb0,#8ccfff,#d3a6ff);-webkit-background-clip:text;background-clip:text;color:transparent}
.mkg-name{font:700 18px/1.35 Anuphan,sans-serif}.mkg-name span{font-weight:500;opacity:.8;font-size:15px}
.mkg-sub{font-size:13px;opacity:.75;margin-top:2px}
.mkg-btns{position:absolute;left:50%;width:min(420px,calc(100% - 32px));bottom:max(18px,env(safe-area-inset-bottom));display:grid;grid-template-columns:1fr 1fr;gap:10px;opacity:0;transform:translate(-50%,20px);z-index:7;pointer-events:none}
.mkg-btns .mk-btn{min-width:0;padding:12px 10px}.mkg-btns .mk-btn:first-child:not(:last-child){grid-column:1/-1}.mkg-btns .mk-btn:first-child:nth-last-child(2):not(.mkg-again){grid-column:auto}.mkg-btns .mk-btn:only-child{grid-column:1/-1}.mkg-btns .mk-btn.ghost{color:#fff}
.mkg-skip{position:absolute;left:0;right:0;bottom:max(16px,env(safe-area-inset-bottom));text-align:center;font-size:13px;color:rgba(255,255,255,.55);z-index:7;transition:opacity .3s}
.mkg.end{cursor:default}
.mkg.end .mkg-skip{opacity:0}
.mkg.end .mkg-mach,.mkg.end .mkg-cap{opacity:0!important}
.mkg.end .mkg-cw{visibility:visible;transform:translate(-50%,-50%)!important;opacity:1!important}
.mkg.end .mkg-flip{transform:none!important}
.mkg.end .mkg-info{opacity:1;animation:mkUp .45s cubic-bezier(.2,1.3,.4,1)}
.mkg.end .mkg-badge{animation:mkPop .5s .15s both cubic-bezier(.2,1.6,.4,1)}
.mkg.end .mkg-btns{opacity:1;transform:translate(-50%,0);pointer-events:auto;transition:opacity .35s .25s,transform .35s .25s cubic-bezier(.2,1.2,.4,1)}
.mkg.end:not(.t-n) .mkg-beams{opacity:1}
.mkg.end.t-n .mkg-beams{opacity:.3}
.mkg.end.t-l .mkg-cw,.mkg.end.t-m .mkg-cw{filter:drop-shadow(0 0 22px var(--gl))}
.mkg.end.t-m .mkg-bg{background:radial-gradient(circle at 50% 38%,#5a2f9e 0,#21135a 50%,#090520 100%)}
.mkg.end.t-l .mkg-bg{background:radial-gradient(circle at 50% 38%,#6b4a12 0,#2a1d0a 55%,#120c04 100%)}
.mkg.boom .mkg-cw{animation:mkBoom .6s cubic-bezier(.2,1.5,.4,1)}
@keyframes mkBoom{from{transform:translate(-50%,-50%) scale(.92)}}
@keyframes mkUp{from{opacity:0;transform:translate(-50%,14px)}}
@keyframes mkPop{from{opacity:0;transform:scale(.3) rotate(-12deg)}}
.mkg-err{padding:40px;text-align:center}
@media (max-height:600px){.mkg-cw{top:38%}.mkg-info{top:calc(38% + min(250px,62vw,calc((var(--sh, 640px) - 330px) * .714)) * .7 + 10px)}.mkg-name{font-size:16px}.mkg-btns .mk-btn{min-height:44px;padding:10px 16px;font-size:15px}}
/* สมุดสะสม */
.mka{--a-ink:var(--ink,var(--text,#1c1f1c));--a-mute:var(--mute,var(--muted,#5f645e));--a-card:var(--card,#fff);--a-line:var(--line,#d9ddd4);--a-bg:var(--bg,#eef0ec);color:var(--a-ink);font-family:Anuphan,'IBM Plex Sans Thai Looped',sans-serif;max-width:760px;margin:0 auto;padding:12px 12px 28px;display:flex;flex-direction:column;gap:12px}
.mka.ov{background:var(--a-bg);min-height:100%;max-width:none;padding:12px max(12px,calc((100% - 760px) / 2)) 32px}
.mka.is-busy{opacity:.6;pointer-events:none}
.mka-top{display:flex;align-items:center;gap:10px}
.mka-x{all:unset;box-sizing:border-box;width:44px;height:44px;display:grid;place-items:center;border-radius:12px;cursor:pointer;font-size:18px;flex:none}
.mka-x:focus-visible,.mka-chip:focus-visible,.mka-slot:focus-visible,.mka-tab:focus-visible,.mkz-in button:focus-visible,.mka-step button:focus-visible{outline:3px solid #4fb4ff;outline-offset:2px}
.mka-hd{flex:1;min-width:0}.mka-hd h2{margin:0;font:700 20px/1.25 Anuphan,sans-serif}
.mka-pg{display:flex;align-items:center;gap:8px;font-size:13px;color:var(--a-mute);margin-top:4px}.mka-pg b{color:var(--a-ink)}
.mka-pg i{flex:1;max-width:220px;height:8px;border-radius:8px;background:var(--a-line);overflow:hidden}.mka-pg em{display:block;height:100%;border-radius:8px;background:linear-gradient(90deg,#f6c443,#e0a52a)}
.mka-spin{flex:none;flex-direction:column;gap:0;min-height:52px;padding:6px 16px;font-size:16px}.mka-spin small{font-size:11.5px;font-weight:600;opacity:.85}
.mka-pts{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.mka-ptm{flex:1;min-width:200px;display:flex;align-items:center;gap:5px;font-size:13px;color:var(--a-mute);background:var(--a-card);border:1px solid var(--a-line);border-radius:12px;padding:8px 12px}
.mka-ptm span{margin-right:4px}.mka-ptm b{margin-left:auto;color:var(--a-ink)}
.mka-ptm i{width:14px;height:14px;border-radius:50%;border:2px solid #d9a520;background:transparent}.mka-ptm i.on{background:radial-gradient(circle at 35% 30%,#ffe58a,#e0a52a);border-color:#8a5a00}
.mka-tab{all:unset;box-sizing:border-box;min-height:44px;display:inline-flex;align-items:center;gap:6px;padding:8px 14px;border-radius:12px;background:var(--a-card);border:1px solid var(--a-line);font:600 14px Anuphan,sans-serif;cursor:pointer}
.mka-tab.on{background:var(--a-ink);color:var(--a-card);border-color:var(--a-ink)}
.mka-tab em{font-style:normal;font-size:12px;background:#e8503a;color:#fff;border-radius:999px;padding:1px 7px}
.mka-pity{display:flex;flex-wrap:wrap;gap:6px}.mka-pity span{font-size:12.5px;padding:5px 10px;border-radius:999px;background:var(--a-card);border:1px solid var(--a-line);color:var(--a-mute)}.mka-pity b{color:#8a4dff}.mka-pity span+span b{color:#c9850e}
.mka-chips{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;margin:0 -12px;padding:2px 12px}.mka-chips::-webkit-scrollbar{display:none}
.mka-chip{all:unset;box-sizing:border-box;flex:none;min-height:40px;display:inline-flex;align-items:center;gap:6px;padding:6px 13px;border-radius:999px;border:1px solid var(--a-line);background:var(--a-card);font:600 14px Anuphan,sans-serif;cursor:pointer;white-space:nowrap}
.mka-chip small{font-size:11.5px;color:var(--a-mute);font-weight:600}
.mka-chip.on{background:var(--a-ink);color:var(--a-card);border-color:var(--a-ink)}.mka-chip.on small{color:inherit;opacity:.75}
.mka-chip.c-n::before,.mka-chip.c-r::before,.mka-chip.c-e::before,.mka-chip.c-l::before,.mka-chip.c-m::before,.mka-dot{content:'';width:10px;height:10px;border-radius:50%;flex:none;display:inline-block}
.c-n.mka-chip::before,.mka-dot.c-n{background:#8d949b}.c-r.mka-chip::before,.mka-dot.c-r{background:#2f7fe0}.c-e.mka-chip::before,.mka-dot.c-e{background:#8a4dff}.c-l.mka-chip::before,.mka-dot.c-l{background:linear-gradient(135deg,#ffe58a,#d99a12)}.c-m.mka-chip::before,.mka-dot.c-m{background:conic-gradient(#ff5fa2,#ffc94a,#5ee38a,#4fb4ff,#b06bff,#ff5fa2)}
.mka-body{display:flex;flex-direction:column;gap:14px}
.mka-sec{background:var(--a-card);border:1px solid var(--a-line);border-radius:16px;padding:10px 10px 12px}
.mka-sh{display:flex;align-items:baseline;gap:8px;padding:0 2px 8px;font-size:15px}.mka-sh b{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mka-sn{font-size:12px;color:var(--a-mute)}.mka-sc{font-size:12px;font-weight:700;color:var(--a-mute);background:var(--a-bg);border-radius:999px;padding:2px 9px}.mka-sc.full{background:linear-gradient(90deg,#ffe58a,#f6c443);color:#5a3a00}
.mka-row{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}
.mka-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:10px}
@media (min-width:600px){.mka-row{gap:10px}.mka-grid{grid-template-columns:repeat(auto-fill,minmax(130px,1fr))}}
.mka-slot{all:unset;box-sizing:border-box;display:block;cursor:pointer;border-radius:8px;transition:transform .15s;-webkit-tap-highlight-color:transparent}
.mka-slot:active{transform:scale(.96)}
@media (hover:hover){.mka-slot:hover{transform:translateY(-3px)}}
.mka-rate{background:var(--a-card);border:1px solid var(--a-line);border-radius:14px;padding:0 14px;font-size:14px}
.mka-rate summary{min-height:44px;display:flex;align-items:center;font-weight:600;cursor:pointer}
.mka-rate table{width:100%;border-collapse:collapse;margin-bottom:6px}.mka-rate td{padding:7px 0;border-top:1px solid var(--a-line)}.mka-rate td small{color:var(--a-mute)}.mka-rate td.num{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap;padding-left:10px}
.mka-rate .mka-dot{margin-right:8px;vertical-align:-1px}.mka-rate p{margin:4px 0 12px;font-size:12.5px;color:var(--a-mute)}
.mka-got{list-style:none;margin:0 0 10px;padding:0}.mka-got li{display:flex;justify-content:space-between;padding:6px 0;border-top:1px solid var(--a-line)}.mka-got b{color:#c9850e}
.mka-swap{background:var(--a-card);border:1px solid var(--a-line);border-radius:16px;padding:14px;display:flex;flex-direction:column;gap:12px}
.mka-swap h3{margin:4px 0 0;font:700 15px Anuphan,sans-serif}.mka-swap h3 small{font-weight:500;color:var(--a-mute);font-size:12.5px;margin-left:6px}
.mka-note{margin:0;font-size:12.5px;color:var(--a-mute);line-height:1.5}
.mka-sw1{display:flex;flex-direction:column;gap:10px;padding:12px;border-radius:12px;background:var(--a-bg)}
.mka-sw1>div{display:flex;flex-direction:column;gap:2px}.mka-sw1 span,.mka-sw2 span{font-size:13px;color:var(--a-mute)}.mka-sw1 span b,.mka-sw2 span b{color:var(--a-ink);font-size:15px}
.mka-sel{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:8px}
.mka-si{display:flex;gap:10px;align-items:center;padding:8px;border-radius:12px;border:1px solid var(--a-line)}
.mka-sc2{width:64px;flex:none}.mka-sd{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px;font-size:13px}.mka-sd b{font-size:15px}.mka-sd small{color:var(--a-mute)}
.mka-sd .c-e{color:#8a4dff;font-weight:700}.mka-sd .c-l{color:#c9850e;font-weight:700}.mka-sd .c-m{color:#e0458f;font-weight:700}
.mka-step{display:flex;align-items:center;gap:6px;margin-top:4px}.mka-step button{all:unset;box-sizing:border-box;width:40px;height:40px;display:grid;place-items:center;border-radius:10px;border:1px solid var(--a-line);font-size:20px;cursor:pointer;background:var(--a-bg)}.mka-step button[disabled]{opacity:.35;cursor:default}
.mka-step output{min-width:28px;text-align:center;font:700 17px Anuphan,sans-serif}
.mka-sw2.stk{position:sticky;bottom:8px;z-index:2}.mka-sw2{display:flex;align-items:center;gap:10px;justify-content:space-between;flex-wrap:wrap;padding:10px 12px;border-radius:14px;background:var(--a-card);box-shadow:0 0 0 1px var(--a-line),0 8px 20px -10px rgba(0,0,0,.35)}
.mka-empty{margin:0;font-size:13px;color:var(--a-mute);padding:10px 0}
.mka-zoom{position:fixed;inset:0;z-index:115;display:grid;place-items:center}
.mka-zoom[hidden]{display:none}
.mkz-bd{position:absolute;inset:0;background:rgba(12,10,22,.94);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);animation:mkFade .2s}
.mkz-in{position:relative;display:flex;flex-direction:column;align-items:center;gap:12px;padding:56px 16px 16px;width:min(420px,100%);max-height:100%;overflow:auto;color:#fff;animation:mkUpZ .3s cubic-bezier(.2,1.2,.4,1)}
@keyframes mkUpZ{from{opacity:0;transform:translateY(20px) scale(.96)}}
.mkz-x{all:unset;position:absolute;right:10px;top:8px;width:44px;height:44px;display:grid;place-items:center;border-radius:50%;font-size:20px;cursor:pointer;background:rgba(255,255,255,.12)}
.mkz-card{perspective:900px;width:min(300px,74vw,calc((100vh - 290px) * .714));width:min(300px,74vw,calc((100dvh - 290px) * .714));min-width:180px}
.mkz-card .mkcard{width:100%;transition:transform .25s ease-out;transform:rotateX(var(--rx,0)) rotateY(var(--ry,0))}
.mkz-card.tilt .mkcard{transition:none}
.mkz-meta{text-align:center;display:flex;flex-direction:column;gap:2px;max-width:340px}
.mkz-tier{font:700 13px Anuphan,sans-serif;letter-spacing:.06em}.mkz-tier.c-n{color:#c4c9cf}.mkz-tier.c-r{color:#8cc7ff}.mkz-tier.c-e{color:#d3b6ff}.mkz-tier.c-l{color:#ffd75e}.mkz-tier.c-m{background:linear-gradient(90deg,#ff8ac0,#ffd75e,#8affb0,#8ccfff,#d3a6ff);-webkit-background-clip:text;background-clip:text;color:transparent}
.mkz-nm{font:700 19px/1.3 Anuphan,sans-serif}.mkz-v{font-size:13.5px;opacity:.75}.mkz-f{margin:6px 0 2px;font:500 15px/1.5 'IBM Plex Sans Thai Looped',sans-serif;opacity:.92}.mkz-c{font-size:13.5px;opacity:.8}
.mkz-nav{display:flex;align-items:center;gap:18px;font-size:13px;opacity:.85}.mkz-nav button{all:unset;width:48px;height:44px;display:grid;place-items:center;font-size:28px;cursor:pointer;border-radius:12px;background:rgba(255,255,255,.1)}
.mkx-cal{background:var(--x-card);border:1px solid var(--x-line);border-radius:16px;padding:12px 12px 14px;display:flex;flex-direction:column;gap:10px;--stp-paper:var(--x-bg)}
.mkc-h{display:flex;align-items:center;gap:10px}
.mkc-st{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}.mkc-st b{font:700 15px/1.35 Anuphan,sans-serif}.mkc-st span{font-size:12.5px;color:var(--x-mute)}
.mkc-tg{all:unset;box-sizing:border-box;min-height:40px;padding:6px 12px;border-radius:10px;font:600 13px Anuphan,sans-serif;border:1px solid var(--x-line);cursor:pointer;white-space:nowrap;flex:none}
.mkc-tg:focus-visible,.mkc-nv:focus-visible{outline:3px solid #4fb4ff;outline-offset:2px}
.mkc-mh{display:flex;align-items:center;justify-content:space-between}.mkc-mh b{font:700 15px Anuphan,sans-serif}
.mkc-nv{all:unset;width:44px;height:36px;display:grid;place-items:center;border-radius:10px;font-size:22px;cursor:pointer;background:var(--x-bg)}.mkc-nv[disabled]{opacity:.3;cursor:default}
.mkc-g{display:flex;flex-direction:column;gap:4px}
.mkc-w,.mkc-ds{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}
.mkc-w span{text-align:center;font:600 11.5px Anuphan,sans-serif;color:var(--x-mute)}
.mkc-d{position:relative;aspect-ratio:1/1;max-height:54px;border-radius:10px;background:var(--x-bg);display:grid;place-items:center;overflow:visible}
.mkc-d .n{position:absolute;left:5px;top:4px;font:600 11px/1 Anuphan,sans-serif;color:var(--x-mute);z-index:1}
.mkc-d.out{opacity:.35}.mkc-d.out.today{box-shadow:none}
.mkc-d.today{box-shadow:inset 0 0 0 2px var(--x-ink);background:var(--x-card)}.mkc-d.today .n{color:var(--x-ink);font-weight:700}
.mkc-d.fut{background:transparent;box-shadow:inset 0 0 0 1px var(--x-line)}
.mkc-d.sp.fut{box-shadow:inset 0 0 0 1.5px #e0a52a}
.mkc-d .stp{width:74%;height:74%;margin:12% 0 0 6%;color:#c8323a;transform:rotate(var(--r));opacity:.9}
.mkc-d .gft{position:absolute;right:3px;top:3px;width:13px;height:13px;z-index:1}
.stp.press{animation:mkPress .6s .15s cubic-bezier(.2,.9,.3,1.3) both}
@keyframes mkPress{0%{transform:rotate(var(--r)) scale(2.8);opacity:0}55%{transform:rotate(var(--r)) scale(.88);opacity:1}78%{transform:rotate(var(--r)) scale(1.06)}100%{transform:rotate(var(--r)) scale(1);opacity:.9}}
.mkc-d:has(.press)::after{content:'';position:absolute;inset:4%;border-radius:50%;border:2px solid #c8323a;pointer-events:none;animation:mkInk .6s .45s ease-out both}
@keyframes mkInk{from{transform:scale(.7);opacity:.8}to{transform:scale(1.5);opacity:0}}
.mkc-sp{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:5px}
.mkc-sp li{display:flex;align-items:center;gap:8px;font-size:13px}.mkc-sp .gft{width:16px;height:16px;flex:none}.mkc-sp span{flex:1;min-width:0}.mkc-sp b{font:700 12.5px Anuphan,sans-serif;white-space:nowrap}
.mkc-sp li.miss{opacity:.5}.mkc-sp li.got b{color:#2f9447}.mkc-sp li.up b{color:#c9850e}
.mkc-mo{display:flex;flex-direction:column;gap:6px;padding-bottom:20px}
.mkc-mt{font-size:13px;color:var(--x-mute)}.mkc-mt b{color:var(--x-ink);font-size:15px}
.mkc-bar{position:relative;height:8px;border-radius:8px;background:var(--x-soft);margin:6px 14px 0 4px}
.mkc-bar>i{position:absolute;left:0;top:0;bottom:0;border-radius:8px;background:#c8323a}
.mkc-ms{position:absolute;top:50%;transform:translate(-50%,-50%)}
.mkc-ms em{width:24px;height:24px;border-radius:50%;display:grid;place-items:center;font:700 11px/1 Anuphan,sans-serif;font-style:normal;background:var(--x-card);border:2px solid var(--x-line);color:var(--x-mute)}
.mkc-ms.can em{border-color:#c8323a;color:#c8323a}.mkc-ms.got em{background:#c8323a;border-color:#c8323a;color:#fff}
.mkc-ms small{position:absolute;top:27px;left:50%;transform:translateX(-50%);white-space:nowrap;font:600 10.5px Anuphan,sans-serif;color:var(--x-mute)}
.mkc-ms:last-child small{left:auto;right:-6px;transform:none}
@media (prefers-color-scheme: dark){.mkc-d .stp,.mkc-ms.got em{color:#ff6b72}.mkc-bar>i{background:#ff6b72}}
/* กาชา ×10 */
.mkg-multi{position:absolute;left:50%;top:40%;transform:translate(-50%,-50%);width:min(560px,calc(100% - 24px));display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;visibility:hidden;z-index:5}
.mkg-mc{all:unset;position:relative;display:block;aspect-ratio:5/7;perspective:700px;cursor:pointer;-webkit-tap-highlight-color:transparent}
.mkg-mc:focus-visible{outline:3px solid #4fb4ff;outline-offset:3px;border-radius:8px}
.mkg-mc .mkg-flip{position:absolute;inset:0;transform-style:preserve-3d;transform:rotateY(180deg)}
.mkg-mc .mkg-back,.mkg-mc .mkg-front{position:absolute;inset:0;-webkit-backface-visibility:hidden;backface-visibility:hidden}.mkg-mc.shown .mkg-flip{transform:none!important}.mkg-mc.shown .mkg-back{display:none}
.mkg-back.sm{transform:rotateY(180deg);border-radius:8%;box-shadow:inset 0 0 0 3px #f6d27a,inset 0 0 0 5px #1a1240,0 4px 12px rgba(0,0,0,.4)}
.mkg-back.sm::before{inset:7px;background-size:9px 9px}
.mkg-back.sm::after{content:'🐾';position:absolute;inset:0;display:grid;place-items:center;font-size:20px;filter:sepia(1) saturate(3) hue-rotate(5deg)}
.mkg-mc .mkg-front .mkcard{width:100%}
.mkg.grid .mkg-multi{visibility:visible}.mkg-mc.shown .mkg-flip{transform:none}
.mkg-mc.hint:not(.shown)::before{content:'';position:absolute;inset:-4px;border-radius:10%;box-shadow:0 0 18px 7px rgba(255,200,50,.95),inset 0 0 0 3px #ffd75e;animation:mkHintP 1.2s ease-in-out infinite;pointer-events:none;z-index:1}@keyframes mkHintP{50%{opacity:.65;box-shadow:0 0 26px 10px rgba(255,200,50,.75),inset 0 0 0 3px #ffd75e}}
.mkg-mc:not(.shown) .mkg-new{opacity:0!important}
.mkg-mc.hint:not(.shown){z-index:2}.mkg-mc.hint:not(.shown) .mkg-back.sm{background:radial-gradient(circle at 50% 45%,#8a6a1a,#3d2a7a 75%);box-shadow:inset 0 0 0 3px #ffd75e,inset 0 0 0 5px #1a1240,0 0 22px 6px rgba(255,200,50,.85)}
.mkg-gb{position:absolute;left:50%;transform:translateX(-50%);bottom:max(18px,env(safe-area-inset-bottom));width:min(420px,calc(100% - 32px));display:flex;flex-direction:column;align-items:center;gap:8px;opacity:0;pointer-events:none;z-index:7;transition:opacity .3s}
.mkg.grid .mkg-gb{opacity:1;pointer-events:auto}.mkg.end .mkg-gb{display:none}.mkg-gb .mk-btn{width:100%}.mkg-left{font:600 14px Anuphan,sans-serif;color:rgba(255,255,255,.85)}
.mkg.grid .mkg-mc:not(.shown){cursor:pointer}@media (hover:hover){.mkg.grid .mkg-mc:not(.shown):hover{transform:translateY(-3px)}}
.mkg-new{position:absolute;top:-7px;right:-5px;z-index:3;font:700 11px/1 Anuphan,sans-serif;background:#e8303a;color:#fff;border:2px solid #fff;border-radius:999px;padding:3px 7px;white-space:nowrap;opacity:0}
.mkg-mc.shown .mkg-new,.mkg.end .mkg-new{opacity:1;transition:opacity .2s}.mkg-mc[data-pity] .mkg-new{top:auto;bottom:-7px}
.mkg-mc.t-l.shown,.mkg.end .mkg-mc.t-l{filter:drop-shadow(0 0 10px rgba(255,205,70,.9))}
.mkg-mc.t-m.shown,.mkg.end .mkg-mc.t-m{filter:drop-shadow(0 0 12px rgba(255,140,220,.95))}
.mkg-mc.t-e.shown,.mkg.end .mkg-mc.t-e{filter:drop-shadow(0 0 8px rgba(164,107,255,.8))}
.mkg.end .mkg-multi{visibility:visible;opacity:1!important}
.mkg.end .mkg-mc,.mkg.grid .mkg-mc{opacity:1}.mkg.end .mkg-mc{transform:none!important}.mkg.end .mkg-mc .mkg-flip{transform:none!important}
/* 🎫 แคปซูลการันตี */
.mkg-pity{position:absolute;left:50%;top:-22px;transform:translateX(-50%);z-index:4;white-space:nowrap;font:700 10.5px/1 Anuphan,sans-serif;color:#3a2200;background:linear-gradient(180deg,#fff1b0,#f6c443);border:1.5px solid #8a5a00;border-radius:6px;padding:4px 6px 3px;box-shadow:0 2px 6px rgba(0,0,0,.4);pointer-events:none;opacity:0;animation:mkPtIn .35s var(--pd,0ms) cubic-bezier(.2,1.5,.4,1) forwards}
.mkg-pity::after{content:'';position:absolute;left:50%;bottom:-6px;width:8px;height:8px;margin-left:-4px;background:#f6c443;border-right:1.5px solid #8a5a00;border-bottom:1.5px solid #8a5a00;transform:rotate(45deg)}
@keyframes mkPtIn{from{opacity:0;transform:translate(-50%,6px) scale(.6)}to{opacity:1;transform:translate(-50%,0) scale(1)}}
.mkg-sure{font-weight:700;color:#ffe08a}
.mkg.end .mkg-mc[data-pity] .mkg-front{outline:3px solid #f6c443;outline-offset:3px;border-radius:9px}
.mkg.grid .mkg-mc[data-pity] .mkg-ballr{outline:2px dashed rgba(255,226,122,.9);outline-offset:4px;border-radius:50%}
.mkg-mc.shown .mkg-pity,.mkg.end .mkg-pity{opacity:1;animation:none}
.mkg-ptag{position:absolute;left:50%;top:calc(41% + 92px);transform:translateX(-50%);z-index:7;white-space:nowrap;font:700 15px/1 Anuphan,sans-serif;color:#3a2200;background:linear-gradient(180deg,#fff1b0,#f6c443);border:2px solid #8a5a00;border-radius:999px;padding:7px 14px 6px;box-shadow:0 0 18px rgba(255,200,60,.6);opacity:0;transition:opacity .3s;pointer-events:none}
.mkg.waiting .mkg-ptag,.mkg.open:not(.end) .mkg-ptag{opacity:1}.mkg.popped:not(.end) .mkg-ptag{opacity:0}
.mkg.end .mkg-ptag{top:calc(41% - min(250px,62vw,calc((var(--sh, 640px) - 330px) * .714)) * .7 - 40px);opacity:1}
@media (max-width:360px){.mkg-pity{font-size:9.5px;padding:3px 4px 2px;top:-19px}}
@media (prefers-reduced-motion: reduce){.mkg-pity{opacity:1;animation:none}.mkg-mc.shown .mkg-pity,.mkg.end .mkg-pity,.mkg.end .mkg-ptag{animation:none}}
/* 🟡 แคปซูลกาชาปอง (×10 + ลูกเดี่ยว) */
.mkg-mc .mkg-flip{transform:none;opacity:0}.mkg-mc.shown .mkg-flip,.mkg.end .mkg-mc .mkg-flip{opacity:1}
.mkg-mc.hint:not(.shown)::before{display:none}
.mkg-ballw{position:absolute;left:-6%;right:-6%;top:calc(50% - 56% + var(--dy,0px));aspect-ratio:1/1;display:block;z-index:2;pointer-events:none}
.mkg-ballr{position:absolute;inset:0;display:block;transform:rotate(var(--rot,0deg))}
.mkg-ballw::after{content:'';position:absolute;left:22%;right:22%;bottom:2%;height:7%;border-radius:50%;background:rgba(0,0,0,.3);filter:blur(2px);z-index:-1}
.mkg-ballr .ball,.mkg-capx .ball{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.mkg-mc.shown .mkg-ballw,.mkg.end .mkg-ballw{display:none}
.ball .lt{opacity:0;transform-box:fill-box;transform-origin:50% 50%}
.ball .crk{opacity:0;transition:opacity .2s}
.mkg-mc.crack .ball .crk,.mkg-capx.crack .ball .crk{opacity:1}
.mkg-mc.crack .ball .ctop,.mkg-capx.crack .ball .ctop{fill:#f6c443;transition:fill .35s .15s}
.mkg-mc.crack .mkg-ballr,.mkg-capx.crack{filter:drop-shadow(0 0 10px rgba(255,205,70,.95))}
.ball .ct,.ball .cb{transform-box:view-box;transform-origin:0 0}
/* ลูกทอง (Epic+) เรืองอุ่น ๆ · Normal/Rare ไม่มีแสง */
.mkg-mc.hint:not(.shown) .mkg-ballr{filter:drop-shadow(0 0 6px rgba(255,200,60,.85)) drop-shadow(0 0 16px rgba(255,190,40,.55));animation:mkCapG 1.8s ease-in-out infinite}
@keyframes mkCapG{50%{filter:drop-shadow(0 0 9px rgba(255,210,80,1)) drop-shadow(0 0 22px rgba(255,190,40,.7))}}
.mkg-capx .ball{filter:none}.mkg.hint .mkg-capx:not(.disg) .ball{filter:drop-shadow(0 0 6px rgba(255,200,60,.85))}
/* ลูกหลอก: ประกายทองแวบทุก ~3.5 วิ */
.ball .glint{transform-box:fill-box;transform-origin:50% 50%;opacity:0;animation:mkGlint 3.6s ease-in-out infinite}
@keyframes mkGlint{0%,86%,100%{opacity:0;transform:scale(.3) rotate(0)}89%{opacity:1;transform:scale(1.15) rotate(45deg)}92%{opacity:.6;transform:scale(.8) rotate(80deg)}95%{opacity:0;transform:scale(.4) rotate(90deg)}}
.mkg.grid .mkg-mc:not(.shown):active .mkg-ballr{transform:rotate(var(--rot,0deg)) scale(.94)}
.mkg-multi{row-gap:18px}
@media (prefers-reduced-motion: reduce){.ball .glint{animation:none;opacity:1}}
.mkg.multi .mkg-info{top:auto;bottom:calc(max(18px,env(safe-area-inset-bottom)) + 124px)}
.mkg.multi.end .mkg-info{animation:mkUpM .45s cubic-bezier(.2,1.3,.4,1)}
@keyframes mkUpM{from{opacity:0;transform:translate(-50%,14px)}to{transform:translate(-50%,0)}}
.mkg.multi .mkg-ring,.mkg.multi .mkg-beams,.mkg.multi .mkg-parts{top:40%}
.mkg-zoom{position:absolute;inset:0;z-index:9;background:rgba(5,3,12,.85);display:grid;place-items:center;padding:16px;cursor:default}
.mkg-zoom[hidden]{display:none}
.mkg-zc{display:flex;flex-direction:column;align-items:center;gap:10px;animation:mkUpZ .3s cubic-bezier(.2,1.2,.4,1)}
.mkg-zc .mkcard{width:min(280px,72vw,calc((100vh - 200px) * .714))}
.mkg-zt{font-size:14px;opacity:.9;display:flex;align-items:center;gap:8px}.mkg-zt .mkg-badge{margin:0;font-size:14px;padding:4px 10px}
.mkg-zc .mk-btn{color:#fff;min-width:140px}
/* หน้ากิจกรรม (แบบสมุดพกงาน: พื้นเทา การ์ดขาวเส้นบาง ปุ่มหมึก) */
.mkx{--x-ink:var(--ink,var(--text,#1c1f1c));--x-on:var(--on-ink,var(--card,#fff));--x-mute:var(--mute,var(--muted,#5f645e));--x-card:var(--card,#fff);--x-line:var(--line,#d9ddd4);--x-bg:var(--bg,#eef0ec);--x-soft:var(--soft,var(--sunken,#e4e9e3));--a-ink:var(--x-ink);--a-mute:var(--x-mute);--a-card:var(--x-card);--a-line:var(--x-line);--a-bg:var(--x-bg);
  position:relative;color:var(--x-ink);font-family:'IBM Plex Sans Thai Looped',Anuphan,system-ui,sans-serif;max-width:560px;margin:0 auto;padding:12px 14px 96px;display:flex;flex-direction:column;gap:12px}
.mkx.flush{padding:0 0 24px}.mkx.flush .mkx-stats{margin:0}.mkx.ov{background:var(--x-bg);min-height:100%;max-width:none;padding:12px max(14px,calc((100% - 560px) / 2)) 96px}
.mkx.is-busy .mkx-p,.mkx.is-busy .mkx-daily{opacity:.6;pointer-events:none}
.mkx .mk-btn.ink{background:var(--x-ink);color:var(--x-on);box-shadow:none;border-radius:12px}
.mkx .mk-btn.ghost{border-radius:12px;box-shadow:inset 0 0 0 1px var(--x-line);opacity:1}
.mkx .mk-btn.sm{min-height:40px;padding:8px 14px;font-size:14px}
.mkx .mk-btn.big{flex-direction:column;gap:0;min-height:60px;font-size:18px}.mkx .mk-btn.big{line-height:1.5}.mkx .mk-btn.big small{font:600 12px/1.5 Anuphan,sans-serif;opacity:.75}
.mkx h2{margin:0;font:700 20px/1.25 Anuphan,sans-serif;flex:1}
.mkx-load{display:flex;flex-direction:column;align-items:center;gap:14px;padding:60px 0;color:var(--x-mute);font:600 15px Anuphan,sans-serif}
.mkx-hd{display:flex;align-items:center;gap:8px;min-height:44px}
.mkx-sp{flex:1}.mkx-hd.nh{min-height:0}.mkx-x{all:unset;box-sizing:border-box;width:44px;height:44px;display:grid;place-items:center;border-radius:12px;cursor:pointer;font-size:18px;flex:none;margin-left:-8px}
.mkx-ttl{font:600 12.5px Anuphan,sans-serif;padding:4px 10px;border-radius:999px;background:var(--x-card);border:1px solid var(--x-line);white-space:nowrap;max-width:46%;overflow:hidden;text-overflow:ellipsis}
.mkx-stats{display:grid;grid-template-columns:repeat(var(--n,4),minmax(0,1fr));gap:6px}@media (max-width:360px){.mkx-st b{font-size:16px}.mkx-st{padding:7px 8px;border-radius:12px}.mkx-st small{font-size:11px}}
.mkx-st{min-width:0;display:grid;grid-template-columns:auto 1fr;grid-template-rows:auto auto;column-gap:6px;align-items:center;background:var(--x-card);border:1px solid var(--x-line);border-radius:14px;padding:8px 10px;overflow:hidden}
.mkx-st span{grid-row:1/3;font-size:17px}@media (max-width:380px){.mkx-st{grid-template-columns:1fr}.mkx-st span{display:none}}.mkx-st b i{font-style:normal;font-size:14px;white-space:nowrap}.mkx-st b{font:700 18px/1.1 Anuphan,sans-serif}.mkx-st b em{font-style:normal;font-size:12px;color:var(--x-mute)}.mkx-st small{font-size:11.5px;color:var(--x-mute);white-space:nowrap}
.mkx-daily{display:flex;align-items:center;gap:12px;background:var(--x-card);border:1px solid var(--x-line);border-radius:16px;padding:12px 14px}
.mkx-dl{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.mkx-dl b{font:700 15px Anuphan,sans-serif}.mkx-dl>span{font-size:12.5px;color:var(--x-mute)}
.mkx-dots{display:flex;gap:4px;margin-top:4px}.mkx-dots i{width:22px;height:22px;border-radius:50%;display:grid;place-items:center;font:700 10px Anuphan,sans-serif;font-style:normal;color:var(--x-mute);background:var(--x-soft)}.mkx-dots i.on{background:var(--x-ink);color:var(--x-on)}
.mkx-daily .mk-btn{flex:none}
.mkx-tabs{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:3px;padding:4px;background:var(--x-soft);border-radius:14px;position:sticky;top:0;z-index:4;box-shadow:0 0 0 6px var(--x-bg)}
.mkx-tabs::-webkit-scrollbar{display:none}
.mkx-tab{all:unset;box-sizing:border-box;min-width:0;min-height:52px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:5px 2px;border-radius:10px;font:600 12.5px/1.2 Anuphan,sans-serif;color:var(--x-mute);cursor:pointer;white-space:nowrap;position:relative}
.mkx-tab span{font-size:18px;line-height:1.1}.mkx-tab.on{background:var(--x-card);color:var(--x-ink);box-shadow:0 1px 2px rgba(0,0,0,.08),0 0 0 1px var(--x-line)}
.mkx-tab em{position:absolute;top:3px;right:calc(50% - 22px);font-style:normal;font-size:10.5px;line-height:1;background:#e8503a;color:#fff;border-radius:999px;padding:2px 5px;border:1.5px solid var(--x-soft)}
.mkx-tab:focus-visible,.mkx-x:focus-visible,.mkx-tt:focus-visible,.mkx-gbtn:focus-visible,.mkx-hc:focus-visible,.mka-sc2:focus-visible,.mkx-chk input:focus-visible{outline:3px solid #4fb4ff;outline-offset:2px}
.mkx-p{display:flex;flex-direction:column;gap:12px;min-width:0}.mkx-p>*,.mka,.mka-chips,.mka-body,.mka-sec{min-width:0}
.mkx-sec{background:var(--x-card);border:1px solid var(--x-line);border-radius:16px;padding:14px}
.mkx-sec h3{margin:0 0 10px;font:700 15px/1.3 Anuphan,sans-serif;display:flex;align-items:center;gap:6px}.mkx-sec h3 small{font-weight:600;color:var(--x-mute);font-size:12.5px;margin-left:auto}
.mkx-sec h4{margin:14px 0 8px;font:700 14px Anuphan,sans-serif}.mkx-sec h4 small{font-weight:500;color:var(--x-mute);font-size:12.5px;margin-left:6px}
.mkx-note{margin:0 0 10px;font-size:12.5px;line-height:1.5;color:var(--x-mute)}.mkx-note.c{text-align:center;margin:10px 0 0}
.mkx-gacha{display:flex;flex-direction:column;align-items:center}
.mkx-mach{width:min(180px,48vw);margin:4px 0 12px}.mkx-mach .mm{display:block;width:100%;height:auto}
.mkx-pull{display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%}
.mkx-guar{display:flex;flex-direction:column;gap:8px;width:100%;margin-top:10px}
.mkx-gbtn{all:unset;box-sizing:border-box;display:grid;grid-template-columns:auto 1fr;column-gap:10px;align-items:center;min-height:52px;padding:8px 14px;border-radius:12px;border:1.5px solid var(--x-line);cursor:pointer}
.mkx-gbtn span{grid-row:1/3;font-size:24px}.mkx-gbtn b{font:700 15px Anuphan,sans-serif}.mkx-gbtn small{font-size:12px;color:var(--x-mute)}
.mkx-gbtn.g-g_e{border-color:#a46bff}.mkx-gbtn.g-g_l{border-color:#e0a52a}.mkx-gbtn.g-g_m{border-image:linear-gradient(90deg,#ff5fa2,#ffc94a,#5ee38a,#4fb4ff,#b06bff) 1;border-radius:0}
.mkx-pity{display:grid;gap:14px;width:100%;margin-top:16px;text-align:left}.mkx-pity h4{margin:0}
.mkx-pity div{display:grid;grid-template-columns:1fr auto;gap:6px 10px;align-items:baseline;font-size:calc(14px * var(--fs,1));line-height:1.5;color:var(--x-mute)}.mkx-pity b{color:var(--x-ink)}.mkx-pity em{font-style:normal;font-weight:700;color:var(--x-ink)}.mkx-pity i{grid-column:1/-1;height:6px;border-radius:6px;background:var(--x-soft);overflow:hidden}.mkx-pity u{display:block;height:100%;border-radius:6px}
.mkx-hist{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}
.mkx-hc,.mka-sc2{all:unset;box-sizing:border-box;display:block;cursor:pointer;border-radius:8px}.mka-sc2{width:64px;flex:none}
.mkx-rate{width:100%;border-collapse:collapse;font-size:14px}.mkx-rate td{padding:8px 0;border-top:1px solid var(--x-line)}.mkx-rate tr:first-child td{border-top:0}.mkx-rate td.num{text-align:right;font-variant-numeric:tabular-nums;font-weight:700}.mkx-rate small{color:var(--x-mute)}.mkx-rate .mka-dot{margin-right:8px;vertical-align:-1px}
.mkx-rate+.mkx-note{margin:8px 0 0}
.mkx .mka-sw1{background:var(--x-bg)}
.mkx .mka-sel{grid-template-columns:repeat(auto-fill,minmax(240px,1fr))}
.mkx .mka-sw2{margin-top:10px;background:var(--x-card)}
.mkx-ptb{margin-left:auto;font:700 13px Anuphan,sans-serif;padding:3px 10px;border-radius:999px;background:var(--x-bg)}
.mkx-shop{display:flex;flex-direction:column}
.mkx-qty{display:flex;align-items:center;gap:6px;margin-top:6px}.mkx-qty button{min-width:40px;min-height:40px;border-radius:10px;border:1px solid var(--x-line);background:var(--x-card,#fff);color:inherit;font:inherit;font-size:18px;font-weight:700}.mkx-qty button:disabled{opacity:.35}.mkx-qty output{min-width:28px;text-align:center;font-weight:700;font-variant-numeric:tabular-nums}.mkx-qty .mkx-max{font-size:calc(12.5px * var(--fs,1));font-weight:600;padding:0 10px}
.mkx-item [data-buy]{display:grid;justify-items:center;line-height:1.15;min-width:76px;min-height:48px}.mkx-item [data-buy] small{font-size:calc(11px * var(--fs,1));opacity:.8;font-weight:500}
.mkf-list{display:grid}.mkf-list>*+*{border-top:1px solid var(--x-line)}
.mkf-h{display:grid;grid-template-columns:20px 44px minmax(0,1fr) auto 18px;gap:12px;align-items:center;width:100%;min-height:64px;padding:9px 0;border:0;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer}.mkf-h.me{background:color-mix(in srgb,#2fa86a 11%,transparent);margin:0 -14px;padding:9px 14px;width:calc(100% + 28px)}
.mkf-no{font-style:normal;font-weight:700;text-align:center;color:var(--x-mute);font-size:calc(14px * var(--fs,1))}.mkf-no.t1{color:#c98a00}.mkf-no.t2{color:#7d8794}.mkf-no.t3{color:#b0673a}
.mkf-av{width:44px;height:44px;border-radius:50%;display:grid;place-items:center;color:#6b3d00;font-weight:700;font-size:21px}.mkf-av.xl{width:88px;height:88px;font-size:44px}
.mkf-n{display:grid;min-width:0;line-height:1.4}.mkf-n b{line-height:1.6;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:calc(15.5px * var(--fs,1))}.mkf-n small{font-size:calc(12.5px * var(--fs,1));color:var(--x-mute);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mkf-sc b{font-size:calc(16px * var(--fs,1));font-variant-numeric:tabular-nums}.mkf-sc small{font-size:calc(12px * var(--fs,1));color:var(--x-mute)}.mkf-cv{color:var(--x-mute);display:grid}.mkf-cv svg{width:18px;height:18px}
.c-friends{--hc:#2f8fe0}
.mkf-q{display:flex;gap:10px;align-items:center;min-height:64px;padding:8px 0}.mkf-q .mkf-n{flex:1}.mkf-q .mk-btn{flex:none;padding-left:14px;padding-right:14px}.mkf-n small.bd{color:var(--x-ink);font-weight:600}.mkf-sent{color:var(--x-mute);font-size:calc(13px * var(--fs,1))}
.mkf-inv{display:grid;gap:12px}.mkf-inv h3{margin:0 0 2px}.mkf-inv p{margin:0;color:var(--x-mute);font-size:calc(13.5px * var(--fs,1));line-height:1.55}.mkf-inv .mkf-link{justify-self:center;min-height:44px}
.mkf-2{display:grid;grid-template-columns:1fr 1fr;gap:8px}.mkf-2 .mk-btn{padding:11px 8px;font-size:calc(15px * var(--fs,1));border-radius:14px}.mkf-2 svg{width:19px;height:19px}
.mkf-shb{display:grid;gap:16px;padding:18px 20px calc(24px + env(safe-area-inset-bottom));overflow:auto;overscroll-behavior:contain}.mkf-shb h4{margin:0 0 -6px;font-size:calc(14px * var(--fs,1))}.mkf-shb>.mk-btn{width:100%}.mkf-sh.still,.mkf-sh.still::backdrop{animation:none!important}
.mkf-qr{display:grid;justify-items:center;gap:4px;text-align:center}.mkf-qr canvas{width:min(224px,62vw);height:auto;aspect-ratio:1;border-radius:18px;background:#fff;image-rendering:pixelated;border:1px solid var(--x-line);margin-bottom:8px}.mkf-qr small{color:var(--x-mute);font-size:calc(13px * var(--fs,1))}
.mkf-hero{display:grid;justify-items:center;gap:4px;text-align:center}.mkf-hero>b{font-size:calc(21px * var(--fs,1));margin-top:6px}.mkf-hero small{color:var(--x-mute);font-size:calc(13px * var(--fs,1))}.mkf-hero em{font-style:normal;font-weight:600;font-size:calc(13px * var(--fs,1));padding:3px 12px;border-radius:99px;background:var(--x-soft)}
.mkf-st{display:grid;grid-template-columns:repeat(3,1fr);margin:0;padding:12px 0;border-radius:16px;background:var(--x-soft);text-align:center}.mkf-st div+div{border-left:1px solid var(--x-line)}.mkf-st dd{margin:0;font-weight:700;font-size:calc(19px * var(--fs,1));font-variant-numeric:tabular-nums}.mkf-st i{font-style:normal;font-weight:500;font-size:calc(12.5px * var(--fs,1));color:var(--x-mute)}.mkf-st dt{font-size:calc(12px * var(--fs,1));color:var(--x-mute)}
.mkf-top{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.mkf-tiers{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}.mkf-t{font-size:calc(12px * var(--fs,1));font-weight:600;padding:3px 9px;border-radius:999px;color:var(--x-ink);background:color-mix(in srgb,var(--tc,#999) 20%,transparent)}
.mkf-shb .mkf-paste{display:grid;gap:6px;padding:0}.mkf-paste label{font-size:calc(13.5px * var(--fs,1));font-weight:600;color:var(--x-ink)}.mkf-paste div{display:flex;gap:8px}.mkf-paste input{flex:1;min-width:0;min-height:46px;border-radius:12px;border:1px solid var(--x-line);padding:0 14px;font:inherit;font-size:16px;background:var(--x-soft);color:inherit}
.mkf-acts{border-radius:16px;overflow:hidden;background:var(--x-soft)}.mkf-acts button{width:100%;min-height:50px;border:0;background:none;color:var(--ink-money,#2b4fbf);font:inherit;font-weight:600;cursor:pointer}.mkf-acts button+button{border-top:1px solid var(--x-line)}.mkf-acts .bad{color:var(--danger,#b42318)}.mkf-shb>p{margin:-6px 0}
.mkf-link{border:0;background:none;color:color-mix(in srgb,#1b6fc0 82%,var(--text,#000));font:inherit;text-decoration:underline;min-height:44px;padding:0 8px;cursor:pointer}.mkf-del{margin:0;text-align:right}
.mkx-item{display:flex;align-items:center;gap:12px;padding:10px 0;border-top:1px solid var(--x-line)}.mkx-item:first-child{border-top:0;padding-top:2px}
.mkx-ic{font-size:26px;width:44px;height:44px;display:grid;place-items:center;border-radius:12px;background:var(--x-bg);flex:none}
.mkx-it{flex:1;min-width:0;display:flex;flex-direction:column}.mkx-it b{font:700 15px Anuphan,sans-serif}.mkx-it small{font-size:12.5px;color:var(--x-mute)}
.mkx-claimall{display:flex;align-items:center;gap:10px;justify-content:space-between;flex-wrap:wrap;padding:12px 14px;border-radius:16px;background:var(--x-ink);color:var(--x-on)}
.mkx-claimall .mk-btn.ink{background:var(--x-on);color:var(--x-ink)}
.mkx-lucky{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:16px;background:var(--x-card);border:1px dashed var(--x-line)}
.mkx-lucky>span{font-size:28px}.mkx-lucky>div{flex:1;display:flex;flex-direction:column}.mkx-lucky b{font:700 15px Anuphan,sans-serif}.mkx-lucky small{font-size:12.5px;color:var(--x-mute)}
.mkx-sec.achs h3{color:var(--x-mute);font-size:calc(13.5px * var(--fs,1));font-weight:600;margin-bottom:12px}.mkx-ach{padding:14px 0;border-top:1px solid var(--x-line);display:flex;flex-direction:column;gap:6px}
.mkx-sec h3+.mkx-ach{border-top:0;padding-top:0}.mkx-ach:last-child{padding-bottom:0}
.mkx-at{display:flex;align-items:baseline;gap:8px}.mkx-at b{flex:1;font:700 14.5px/1.35 Anuphan,sans-serif}.mkx-at span{font:700 13px Anuphan,sans-serif;color:var(--x-mute);white-space:nowrap}
.mkx-bar{height:6px;border-radius:6px;background:var(--x-soft);overflow:hidden}.mkx-bar i{display:block;height:100%;border-radius:6px;background:#d6412f;transition:width .4s}
.mkx-ach.can .mkx-bar i{background:#2f9447}.mkx-ach.max .mkx-at span{color:#2f9447}
.mkx-ab{display:flex;align-items:center;gap:8px;flex-wrap:wrap;min-height:24px}
.mkx-sd{display:flex;gap:4px}.mkx-sd i{width:7px;height:7px;border-radius:50%;background:var(--x-soft);box-shadow:inset 0 0 0 1.5px var(--x-line)}.mkx-sd i.dn{background:#2f9447;box-shadow:none}.mkx-sd i.cl{background:#d6412f;box-shadow:none}
.mkx-rw{flex:1;min-width:0;font-size:12.5px;color:var(--x-mute)}
.mkx-ach .mk-btn.sm{margin-left:auto}
.mkx-sec.fun{background:repeating-linear-gradient(-45deg,var(--x-card) 0 14px,rgba(255,214,0,.08) 14px 28px);border:2px dashed #e0a52a}
.mkx-sec.fun h3{font-family:Anuphan,sans-serif;transform:rotate(-1.5deg);transform-origin:left}
.mkx-ach.fun .mkx-at b::after{content:' 😹';font-size:13px}
.mkx-ach.fun .mkx-bar i{background:repeating-linear-gradient(45deg,#e0a52a 0 8px,#f6c443 8px 16px)}
.mkx-prev{padding:12px;border-radius:12px;background:var(--x-bg);font-size:14px;margin-bottom:12px;display:flex;align-items:center;gap:6px;flex-wrap:wrap}.mkx-prev small{color:var(--x-mute)}
.mkx-titles{display:flex;flex-wrap:wrap;gap:8px}
.mkx-tt{all:unset;box-sizing:border-box;min-height:44px;display:flex;flex-direction:column;justify-content:center;padding:6px 14px;border-radius:12px;border:1px solid var(--x-line);cursor:pointer;font:600 14px Anuphan,sans-serif;max-width:100%}
.mkx-tt b{font-weight:700}.mkx-tt small{font:500 11.5px 'IBM Plex Sans Thai Looped',sans-serif;color:var(--x-mute)}
.mkx-tt.on{background:var(--x-ink);color:var(--x-on);border-color:var(--x-ink)}.mkx-tt.on small{color:inherit;opacity:.75}
.mkx-tt.fun{border-style:dashed;border-color:#e0a52a}.mkx-tt.fun b::before{content:'🤪 '}
.mkx-toast{position:fixed;left:50%;bottom:calc(16px + env(safe-area-inset-bottom));transform:translate(-50%,30px);z-index:118;width:max-content;max-width:min(92vw,440px);padding:12px 16px;border-radius:14px;background:var(--x-ink);color:var(--x-on);font:600 14px/1.45 Anuphan,sans-serif;box-shadow:0 10px 30px -8px rgba(0,0,0,.45);opacity:0;pointer-events:none;transition:opacity .25s,transform .25s}
.mkx-toast.show{opacity:1;transform:translate(-50%,0)}.mkx-toast.bad{background:#b42318;color:#fff}
.mkx-dlg{position:fixed;inset:0;z-index:125;display:grid;place-items:center;padding:16px}
.mkx-dbd{position:absolute;inset:0;background:rgba(10,8,20,.55);animation:mkFade .2s}
.mkx-dbox{position:relative;width:min(360px,100%);background:var(--card,#fff);color:var(--ink,var(--text,#1c1f1c));border-radius:18px;padding:20px 18px 16px;text-align:center;display:flex;flex-direction:column;gap:8px;box-shadow:0 20px 50px -10px rgba(0,0,0,.5);animation:mkUpZ .25s cubic-bezier(.2,1.2,.4,1)}
.mkx-dic{font-size:40px;line-height:1}.mkx-dbox h3{margin:0;font:700 18px/1.35 Anuphan,sans-serif}.mkx-dbox p{margin:0;font-size:14px;line-height:1.5;color:var(--mute,var(--muted,#5f645e))}
.mkx-chk{display:flex;align-items:center;justify-content:center;gap:8px;min-height:44px;font-size:14px;cursor:pointer}.mkx-chk input{width:20px;height:20px;accent-color:var(--ink,var(--text,#1c1f1c))}
.mkx-drow{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:4px}.mkx-drow .mk-btn{border-radius:12px}.mkx-drow .mk-btn.ink{background:var(--ink,var(--text,#1c1f1c));color:var(--on-ink,var(--card,#fff));box-shadow:none}.mkx-drow .mk-btn.ghost{box-shadow:inset 0 0 0 1px var(--line,#d9ddd4);opacity:1}
.mkx-drow:has(>:only-child){grid-template-columns:1fr}
.mkx-lmsg{font:600 16px/1.5 Anuphan,sans-serif!important;color:inherit!important}.mkx-lrw{font-weight:700;color:#2f9447!important}
.mka.embed{padding:0;max-width:none;margin:0;width:100%}.mka-pg.e{margin:0}.mka.embed .mka-chips{margin:0 -14px;padding:2px 14px}
@media (max-width:360px){.mkx{padding:10px 10px 96px}.mkx-tab{font-size:11.5px}.mkx-st{padding:8px 9px}.mkx-st span{font-size:17px}.mkx-daily{flex-wrap:wrap}.mkx-daily .mk-btn{width:100%}}
@media (prefers-color-scheme: dark){.mka-sc.full{color:#3a2200}.mkt:not(.ov) .mkt-tk{background:#3a2e10;color:#ffe08a}}
@media (prefers-reduced-motion: reduce){.mkcard *,.mkcard .mkc-fr,.mkt *,.mkg *,.mka *,.mkx *,.mkx-dlg *{animation:none!important;transition:none!important}.mkcard .mkc-foil,.mkcard .mkc-pt{display:none}}
/* 🏠 โฮมกิจกรรม */
.mkx.home{gap:12px}
.mkh-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.mkh-g{all:unset;box-sizing:border-box;grid-column:1/-1;display:flex;align-items:center;gap:14px;min-height:108px;padding:14px 16px;border-radius:20px;cursor:pointer;color:#fff;background:linear-gradient(135deg,#d6412f,#a3264b);transition:transform .15s;-webkit-tap-highlight-color:transparent}
.mkh-gi{flex:none;width:80px;height:80px;border-radius:22px;background:rgba(255,255,255,.18);display:grid;place-items:center}.mkh-gi svg{width:66px;height:66px}
.mkh-gt{flex:1;min-width:0;display:grid;gap:2px}.mkh-gt b{font:700 calc(22px * var(--fs,1))/1.35 Anuphan,sans-serif}.mkh-gt small{font-size:calc(14px * var(--fs,1));line-height:1.45}
.mkh-gb{flex:none;padding:12px 16px;border-radius:999px;background:#fff;color:#8c1d3c;font:700 calc(15px * var(--fs,1))/1.2 Anuphan,sans-serif}
.mkh-p{all:unset;box-sizing:border-box;display:flex;flex-direction:column;gap:10px;min-width:0;padding:14px;border-radius:20px;background:var(--x-card);border:1px solid var(--x-line);color:var(--x-ink);cursor:pointer;transition:transform .15s;-webkit-tap-highlight-color:transparent}
.mkh-p.wide{grid-column:1/-1}.mkh-p small{font-size:calc(13px * var(--fs,1));line-height:1.45;color:var(--x-mute)}
.mkh-g:active,.mkh-p:active{transform:scale(.98)}.mkh-g:focus-visible,.mkh-p:focus-visible,.mkh-r:focus-visible,.mkh-next:focus-visible{outline:3px solid var(--x-ink);outline-offset:2px}
.mkh-ph{display:flex;align-items:center;gap:8px}.mkh-ph b{flex:1;font:700 calc(17px * var(--fs,1))/1.4 Anuphan,sans-serif}.mkh-ph>span{font-size:calc(14px * var(--fs,1));color:var(--x-mute)}
.mkh-cv{display:grid;place-items:center;color:var(--x-mute)}.mkh-cv svg{width:18px;height:18px}
.mkh-cds{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;pointer-events:none}.mkh-cds>*{width:100%!important;min-width:0}
.mkh-bar{display:block;height:6px;border-radius:3px;background:var(--x-soft);overflow:hidden}.mkh-bar i{display:block;height:100%;border-radius:3px;background:#d6412f}
.mkh-pi{height:58px;display:grid;place-items:center}.mkh-pi svg{width:62px;height:62px}
.mkh-wk{height:58px;display:grid;grid-template-columns:auto 1fr;column-gap:6px;align-content:center;align-items:baseline}.mkh-wk b{font:700 calc(28px * var(--fs,1))/1.1 Anuphan,sans-serif}.mkh-wk em{font-style:normal;font-size:calc(13px * var(--fs,1));color:var(--x-mute)}.mkh-wk>span{grid-column:1/-1;display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin-top:8px}.mkh-wk i{height:8px;border-radius:4px;background:var(--x-soft)}.mkh-wk i.ok{background:#2f9e55}.mkh-wk i.td:not(.ok){box-shadow:inset 0 0 0 1.5px var(--x-mute)}
.mkh-ls{background:var(--x-card);border:1px solid var(--x-line);border-radius:20px;overflow:hidden}
.mkh-r{all:unset;box-sizing:border-box;width:100%;display:flex;align-items:center;gap:12px;min-height:60px;padding:8px 14px;cursor:pointer;position:relative;color:var(--x-ink);-webkit-tap-highlight-color:transparent}.mkh-r:active{background:var(--x-soft)}
.mkh-r+.mkh-r::before{content:"";position:absolute;top:0;left:66px;right:0;border-top:1px solid var(--x-line)}
.mkh-ic{width:40px;height:40px;flex:none;border-radius:12px;display:grid;place-items:center;background:color-mix(in srgb,var(--hc) 20%,var(--x-card))}.mkh-ic svg{width:30px;height:30px}
.mkh-r b{flex:none;font:600 calc(16px * var(--fs,1))/1.5 Anuphan,sans-serif}.mkh-v{flex:1;min-width:0;text-align:right;font-size:calc(14px * var(--fs,1));line-height:1.5;color:var(--x-mute);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mkh-v.hot{flex:none;margin-left:auto;padding:3px 10px;border-radius:999px;background:#d6283b;color:#fff;font-weight:700}
.c-ach{--hc:#f0a800}.c-shop{--hc:#ff7a2e}.c-title{--hc:#a35bd6}
.mkh-next{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:10px;min-height:52px;padding:6px 8px 6px 16px;border-radius:16px;background:var(--x-card);border:1px solid var(--x-line);color:var(--x-mute);cursor:pointer}
.mkh-nt{flex:1;min-width:0;font-size:calc(14px * var(--fs,1));line-height:1.5}.mkh-nt b{color:var(--x-ink)}
.mkh-np{flex:none;padding:10px 14px;border-radius:999px;background:var(--x-soft);color:var(--x-ink);font:600 calc(13px * var(--fs,1))/1.2 Anuphan,sans-serif}
@media (max-width:350px){.mkh-gi{width:60px;height:60px}.mkh-gi svg{width:50px;height:50px}.mkh-g{gap:10px;padding:12px}}
@media (prefers-reduced-motion: reduce){.mkh-g,.mkh-p{transition:none}}
.mkx-subh{display:flex;align-items:center;gap:8px}
.mkx-back{all:unset;box-sizing:border-box;flex:none;width:44px;height:44px;display:grid;place-items:center;border-radius:50%;background:var(--x-card);border:1px solid var(--x-line);cursor:pointer;color:var(--x-ink)}.mkx-back svg{width:22px;height:22px}
.mkx-back span{font-size:20px;line-height:.8}.mkx-back:focus-visible{outline:2px solid var(--x-ink);outline-offset:2px}
.mkx-subt{display:flex;align-items:center;gap:8px;margin:0;font:700 22px/1.2 Anuphan,sans-serif}.mkx-subi svg{width:34px;height:34px;display:block}
.mkcard .mkc-gi{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
.mkcard.gd.t-n .mkc-fr{background:#e9e2f2}.mkcard.t-m.gd .mkc-no{background:#2a1b5e;color:#fff;box-shadow:0 0 0 .5cqw #ffe9a8}
.mkcard.gd.unk .mkc-art{background:radial-gradient(circle at 50% 45%,#54408a,#241a42)}.mkc-gl{position:absolute;inset:18% 20%;opacity:.16}.mkc-gl svg{width:100%;height:100%}
.mkcard.gd.sec:not(.unk) .mkc-fr{background:linear-gradient(#fffaf0,#fff3d6) padding-box,conic-gradient(from var(--mkh,0deg),#ffd447,#fff,#d9c6ff,#fff,#ffd447) border-box}.mkcard.gd.sec:not(.unk) .mkc-nm{background:#fff;box-shadow:0 0 0 .6cqw #c98a1e}.mkcard.gd.sec:not(.unk) .mkc-nm span{background:none;color:#5a3a86}.mkcard.gd.sec .mkc-tr b{background:linear-gradient(90deg,#c98a1e,#ffd447,#c98a1e);color:#3a2200}.mkcard.gd.sec:not(.unk) .mkc-tr span{color:#5a3a86}.mkcard.gd.sec:not(.unk) .mkc-fl{background:#fff;color:#3a2a5a}.mkcard.gd.sec:not(.unk) .mkc-no{background:#fff;color:#1c1f1c}
.mkh-g.gd{background:linear-gradient(120deg,#3b2480,#6a3fd0 60%,#b0702a);color:#fff}.mkh-g.gd .mkh-gt small{color:#e9e0ff}.mkh-g.gd .mkh-gb{background:#ffd447;color:#2a1b5e}
.mkd.mkx-gacha{align-items:stretch}.mkd .mkd-hero{position:relative;height:190px;border-radius:18px;overflow:hidden;background:linear-gradient(160deg,#2a1760,#6a3fd0)}
.mkd-hero img{position:absolute;top:14px;width:46%;height:162px;object-fit:cover;border-radius:14px;border:3px solid #ffe08a;box-shadow:0 8px 20px rgba(0,0,0,.4)}
.mkd-hero .h0{left:2%;transform:rotate(-6deg)}.mkd-hero .h2{right:2%;transform:rotate(6deg)}.mkd-hero .h1{left:27%;z-index:1}
.mkd-st{display:flex;align-items:center;gap:8px;margin:14px 2px 10px}.mkd-tk{width:38px;height:38px;flex:none}.mkd-tk svg,.mkx-ic svg{width:100%;height:100%;display:block}.mkd-st b{font:700 26px/1 Anuphan,sans-serif}.mkd-st small{font-size:14px;color:var(--x-mute)}.mkd-st em{margin-left:auto;font-style:normal;font-weight:600;font-size:14px}
.mkd .mkd-10{width:100%}.mkd .mkd-1{width:100%;margin-top:8px;min-height:48px}
.mkd-tabs{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;border-radius:14px;background:var(--x-soft);margin-bottom:12px}.mkd-tabs button{all:unset;box-sizing:border-box;text-align:center;min-height:44px;line-height:44px;border-radius:11px;font-weight:600;font-size:15px;cursor:pointer;color:var(--x-mute)}.mkd-tabs button[aria-pressed=true]{background:var(--x-card);color:var(--x-ink);box-shadow:0 1px 4px rgba(0,0,0,.14)}.mkd-tabs button:focus-visible{outline:2px solid var(--x-ink)}
.mkd-gr{display:grid;grid-template-columns:repeat(3,1fr);gap:12px 10px}.mkd-gr .mkx-hc{width:100%}
.mkd-sec{all:unset;box-sizing:border-box;width:100%;display:flex;align-items:center;gap:14px;margin-top:14px;padding:12px 14px;border-radius:16px;cursor:pointer;background:linear-gradient(110deg,#1d1238,#4a2f7c);color:#fff}.mkd-sec:focus-visible{outline:2px solid var(--x-ink);outline-offset:2px}.mkd-sq{flex:none;width:48px;height:64px;display:grid;place-items:center;border-radius:9px;border:2px solid #ffd447;color:#ffd447;font:700 28px Anuphan,sans-serif}.mkd-sec b{display:block;font-size:17px}.mkd-sec small{font-size:14px;line-height:1.5;color:#e4dcff}
.mkd-ls{list-style:none;margin:0;padding:0}.mkd-ls li{display:flex;justify-content:space-between;gap:10px;align-items:center;min-height:44px;border-bottom:1px solid var(--x-line);font-size:15px;line-height:1.5}.mkd-ls li:last-child{border:0}.mkd-ls b{flex:none;font-size:13px;color:var(--x-mute)}.mkd-ls b.ok{color:#1f8a4c}
.mkd-act{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}.mkd-act+.mkx-note{margin-top:10px}.mkd-end{margin:0;font-size:16px;line-height:1.8}
.mkx-p .mkx-cal .mkc-tg{display:none}

`;
const st = document.createElement('style'); st.id = 'mkcardCss'; st.textContent = CSS;
(document.head || document.documentElement).appendChild(st);

window.MKCard = { GIDS, card, info, art, thanks, spin, album, activity, close, TIERS, POSES, RATES, IDS: ALL, parse };
})();
