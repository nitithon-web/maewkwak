/* แมวกวัก — หารกันในกลุ่ม LINE (แอปเล็กในไลน์ / LIFF)
 * โหมดคนจ่ายก่อน: สร้างบิล ตั้งยอดทุกคน ติดตาม ยืนยันได้เงิน ทวง
 * โหมดคนที่ต้องจ่าย: เห็นเฉพาะยอดของตัวเอง เลือกจ่าย โอน/สแกน QR (แนบสลิปให้ตรวจ) หรือ เงินสด แล้วกด ฉันจ่ายแล้ว
 * ยืนยันตัวตนด้วย ID token ของ LINE (ไม่มี key ในหน้านี้) · ?dev=Uxxxx = ทดสอบนอกไลน์ (หลังบ้านต้องเปิด HK_DEV)
 */
const API_URL = 'https://script.google.com/macros/s/AKfycbwzD8Bffxcrd4Md_RgM-XcxiBWssGCvqV3zasNlXL-UR1Ulet2XySmBAz5MV6iERtJA/exec';   // 💰 ระบบเงิน
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const toS = v => Math.round(Number(String(v == null ? '' : v).replace(/[๐-๙]/g, d => '๐๑๒๓๔๕๖๗๘๙'.indexOf(d)).replace(/[,\s฿]|บาท/g, '')) * 100) || 0;
const baht = s => '฿' + (s / 100).toLocaleString('th-TH', { minimumFractionDigits: s % 100 ? 2 : 0, maximumFractionDigits: 2 });
const plain = s => (s / 100).toFixed(2).replace(/\.00$/, '');
const fmtDur = ms => { const m = Math.round((ms || 0) / 6e4); return m < 1 ? 'ทันที' : m < 60 ? m + ' นาที' : m < 1440 ? Math.round(m / 6) / 10 + ' ชม.' : Math.round(m / 144) / 10 + ' วัน'; };
const todayTH = () => new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
const thDate = d => { try { return new Date(d + 'T00:00:00').toLocaleDateString('th-TH', { day: 'numeric', month: 'short' }); } catch (e) { return d; } };
/* ✏️ ไอคอนเส้นชุดเดียวกันทั้งเว็บ (24×24 · เส้น 1.8) แทนอีโมจิในปุ่มนำทาง */
const ICO = (d, z) => `<svg width="${z || 20}" height="${z || 20}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const IC = {
  bowl: '<path d="M3.5 12h17c0 4.4-3.8 8-8.5 8s-8.5-3.6-8.5-8z"/><path d="M8 20.5h8M9 8.5c-.8-1.2.6-1.9-.1-3.5M12.5 8.5c-.8-1.2.6-1.9-.1-3.5M16 8.5c-.8-1.2.6-1.9-.1-3.5"/>',
  friends: '<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.8-3.4 3-5.2 5.5-5.2s4.7 1.8 5.5 5.2"/><circle cx="16.5" cy="9" r="2.6"/><path d="M15.6 13.9c2.4-.3 4.3 1.2 4.9 4.1"/>',
  chart: '<path d="M4 20h16"/><rect x="5.5" y="11" width="3" height="6.5" rx="1"/><rect x="10.5" y="6.5" width="3" height="11" rx="1"/><rect x="15.5" y="13.5" width="3" height="4" rx="1"/>',
  gift: '<rect x="4" y="9" width="16" height="4" rx="1"/><path d="M5.5 13v6.5h13V13M12 9v10.5"/><path d="M12 9c-1.5-3.6-6-4-5.6-1.2C6.7 9.4 12 9 12 9zM12 9c1.5-3.6 6-4 5.6-1.2C17.3 9.4 12 9 12 9z"/>',
  book: '<path d="M5 4.5h10.5a2 2 0 0 1 2 2V20H7a2 2 0 0 1-2-2z"/><path d="M5 18a2 2 0 0 1 2-2h10.5M9 8.5h5M9 11.5h3.5"/>',
  out: '<path d="M7 17L17 7M9 7h8v8"/>',
  in: '<path d="M17 7L7 17M15 17H7V9"/>',
  bell: '<path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 1.5H5z"/><path d="M10 20a2.2 2.2 0 0 0 4 0"/>',
  pen: '<path d="M4.5 19.5l1-4L15.8 5.2a2 2 0 0 1 2.9 0l.1.1a2 2 0 0 1 0 2.9L8.5 18.5z"/><path d="M13.8 7.2l3 3"/>',
  send: '<path d="M20 4L9.5 14.5M20 4l-6.5 16-4-5.5L4 10.5z"/>',
  receipt: '<path d="M6 3.5h12v17l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4-2 1.4z"/><path d="M9 8h6M9 11.5h6M9 15h3.5"/>',
  slip: '<path d="M14 3.5H7a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8.5z"/><path d="M14 3.5v5h5M9 13l2 2 4-4"/>',
  qr: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2.5v2.5H14zM18 18h2M20 14v2M14 20h2"/>',
  clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>',
  cloud: '<path d="M7 18.5h10a4 4 0 0 0 .6-8A5.6 5.6 0 0 0 6.8 9.4 4.6 4.6 0 0 0 7 18.5z"/><path d="M9.5 14.5l5-5M14.5 14.5l-5-5"/>'
};
const CHECK = '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 7.3l2.6 2.6L11 4.2" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';

/** ธนาคาร: ป้ายวงกลมสีประจำธนาคาร + ตัวย่อ (ไม่ใช่โลโก้จริง) · รหัสตรงกับ HK_BANKS ใน Group.gs */
const BANKS = [['kbank', 'กสิกรไทย', 'KB', '#1b8a3a'], ['scb', 'ไทยพาณิชย์', 'SCB', '#4e2a84'], ['bbl', 'กรุงเทพ', 'BBL', '#1e4598'], ['ktb', 'กรุงไทย', 'KTB', '#0e9bd8'],
  ['bay', 'กรุงศรีอยุธยา', 'BAY', '#f2b705', '#3b2a00'], ['ttb', 'ทหารไทยธนชาต', 'ttb', '#1450e0'], ['gsb', 'ออมสิน', 'GSB', '#e0157f'], ['baac', 'ธ.ก.ส.', 'ธกส', '#3f8f3a'],
  ['ghb', 'อาคารสงเคราะห์', 'GHB', '#f07c00'], ['uob', 'ยูโอบี', 'UOB', '#0b3979'], ['cimb', 'ซีไอเอ็มบี', 'CIMB', '#7b1f2b'], ['kkp', 'เกียรตินาคินภัทร', 'KKP', '#5b4f96'],
  ['lhb', 'แลนด์ แอนด์ เฮ้าส์', 'LH', '#5f6368'], ['tisco', 'ทิสโก้', 'TISCO', '#12549f'], ['icbc', 'ไอซีบีซี', 'ICBC', '#c40d1e'], ['other', 'อื่นๆ', '฿', '#5f645e']];
const bankOf = c => BANKS.find(b => b[0] === c) || BANKS[BANKS.length - 1];
/** ป้ายธนาคาร: ถ้ามีไฟล์ banks/<รหัส>.png (เจ้าของใส่เอง) จะโชว์รูปนั้นทับ ไม่มี = วงกลมสี+ตัวย่อ */
const bankBadge = (c, size) => { const b = bankOf(c), z = size || 36; return `<span aria-hidden="true" style="position:relative;width:${z}px;height:${z}px;border-radius:50%;background:${b[3]};color:${b[4] || '#fff'};display:inline-grid;place-items:center;flex:none;overflow:hidden;font:700 ${Math.round(z * (b[2].length > 3 ? 0.26 : 0.32))}px Anuphan,sans-serif;letter-spacing:-.2px">${b[2]}${BANK_IMG[b[0]] ? `<img src="banks/${b[0]}.png" alt="" data-rmerr style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;background:#fff">` : ''}</span>`; };
const BANK_IMG = {};   // ใส่รหัสธนาคารที่มีไฟล์ banks/<รหัส>.png จริง เช่น { kbank: 1 } (ยังไม่มี = ไม่เรียกไฟล์ ไม่เกิด 404 ทุกครั้งที่วาดป้าย)
const fmtAcct = a => String(a).length === 10 ? a.replace(/^(\d{3})(\d)(\d{5})(\d)$/, '$1-$2-$3-$4') : a;
async function copyText(t, msg) { try { await navigator.clipboard.writeText(t); toast(msg || 'คัดลอกแล้ว'); } catch (e) { (await askText('คัดลอกจากช่องนี้', t)); } }

let Q = new URLSearchParams(location.search);
let IDT = '', LIFF = false, G = '', HKEY = '';
/* 🐞 error ในเว็บ → หลังบ้าน (แท็บ ErrLog · hk_err) ไม่เกิน 5 ครั้งต่อการเปิดหน้า · ไม่ส่งข้อมูลเงิน แค่ข้อความ+ไฟล์+บรรทัด (เดิมเว็บพังที่เครื่องเพื่อนแล้วเราไม่รู้) */
(() => {
  let n = 0; const seen = {}, F = window.fetch.bind(window);
  const send = (msg, src) => {
    msg = String(msg || '').slice(0, 300);
    if (!msg || /^Script error\.?$|ResizeObserver loop/.test(msg)) return;   // error ข้ามโดเมน (liff sdk) ไม่มีรายละเอียดให้แก้
    try { const L = JSON.parse(sessionStorage.getItem('mk:errs') || '[]'); L.push(msg.slice(0, 200)); sessionStorage.setItem('mk:errs', JSON.stringify(L.slice(-3))); } catch (e) { }   // 💬 ติดไปกับแจ้งปัญหา
    if (seen[msg] || n >= 5 || !navigator.onLine) return; seen[msg] = 1; n++;
    const v = (document.querySelector('script[src*="hk.js"]') || {}).src || '';
    F(window.HK_API || API_URL, { method: 'POST', body: JSON.stringify({ action: 'hk_err', idt: IDT, msg, src: String(src || '').slice(0, 200), page: 'hk' + (location.search.match(/[?&](b|p|sq|act)=/) ? ':' + RegExp.$1 : ''), cv: (v.match(/v=(\d+)/) || [])[1] || '', ua: navigator.userAgent.slice(0, 120) }), redirect: 'follow' }).catch(() => { });
  };
  window.addEventListener('error', e => { if (e && e.message) send(e.message, (e.filename || '').split('/').pop() + ':' + e.lineno + ':' + e.colno); });
  window.addEventListener('unhandledrejection', e => { const r = e && e.reason; send('promise: ' + (r && r.message || r), r && r.stack && String(r.stack).split('\n')[1]); });
})();
const LIFF_ID = '2012774388-IyXrJ3Zn';   // ไอดีแอปเล็ก (ไม่ใช่ความลับ) · ใส่ไว้ตรงนี้ ไม่ต้องถามหลังบ้านก่อน = เปิดเร็วขึ้น 1 รอบ
let home = null, view = null, stack = [];

/* ---------- 🌗 หน้าตา ตามเครื่อง / สว่าง / มืด (LS hk:theme · ค่าเริ่ม = ตามเครื่อง) ----------
 * CSS โหมดมืดเขียนไว้ใน @media (prefers-color-scheme: dark) ทุกที่ → เลือกเอง = เปลี่ยนเงื่อนไขของ media นั้นเป็น all / not all (รวมสไตล์ที่ mkcat/กล่องถามใส่ทีหลัง) */
const THEME_MQ = new WeakMap();
function hkThemeApply() {
  let t = 'auto'; try { t = localStorage.getItem('hk:theme') || 'auto'; } catch (e) {}
  const walk = rules => { for (const r of rules) { if (r.media && r.cssRules) { const o = THEME_MQ.get(r) || r._o || r.media.mediaText; if (/prefers-color-scheme:\s*dark/.test(o)) { THEME_MQ.set(r, o); const want = t === 'dark' ? 'all' : t === 'light' ? 'not all' : o; if (r.media.mediaText !== want) r.media.mediaText = want; } } } };
  for (const sh of document.styleSheets) { try { walk(sh.cssRules); } catch (e) {} }
  const dark = t === 'dark' || (t === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.style.colorScheme = t === 'auto' ? '' : t;
  document.querySelectorAll('meta[name="theme-color"]').forEach(m => { if (t === 'auto') { if (m.dataset.media) m.media = m.dataset.media; } else { if (!m.dataset.media) m.dataset.media = m.media; m.media = (m.content === '#ffffff') === !dark ? 'all' : 'not all'; } });
}
function hkTheme(v) {
  if (v === undefined) { try { return localStorage.getItem('hk:theme') || 'auto'; } catch (e) { return 'auto'; } }
  try { if (v === 'auto') localStorage.removeItem('hk:theme'); else localStorage.setItem('hk:theme', v); } catch (e) {}
  hkThemeApply();
}
hkThemeApply();
new MutationObserver(() => hkThemeApply()).observe(document.head, { childList: true });
/* ---------- 🎊 พื้นหลังตามเทศกาล (CSS ใน hk.html) · ?fest=<ชื่อ> = ดูตัวอย่าง ---------- */
const BG_FX = {"payday": {"img": "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Ccircle cx='12' cy='12' r='10' fill='%23f2bd4b' stroke='%23b9821f' stroke-width='1.6'/%3E%3Ccircle cx='12' cy='12' r='6.5' fill='none' stroke='%23b9821f' stroke-width='1.3'/%3E%3Cpath d='M8.5 7.5l3 -1.5l-5 10' stroke='%23fff6d3' stroke-width='1.6' stroke-linecap='round' fill='none'/%3E%3C/svg%3E\")", "n": 7, "m": "fall", "t": "coin"}, "santa": {"img": "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cg stroke='%23fff' stroke-width='2' stroke-linecap='round'%3E%3Cpath d='M12 2v20M3.3 7l17.4 10M3.3 17l17.4-10'/%3E%3C/g%3E%3Ccircle cx='12' cy='12' r='2.6' fill='%23fff'/%3E%3C/svg%3E\")", "n": 16, "m": "fall", "t": "snow"}, "newyear": {"img": "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M12 1l2.2 8.8L23 12l-8.8 2.2L12 23l-2.2-8.8L1 12l8.8-2.2z' fill='%23f5c14a'/%3E%3C/svg%3E\")", "n": 12, "m": "float", "t": "spark"}, "father": {"img": "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M12 1l2.2 8.8L23 12l-8.8 2.2L12 23l-2.2-8.8L1 12l8.8-2.2z' fill='%23f5c14a'/%3E%3C/svg%3E\")", "n": 8, "m": "float", "t": "spark"}, "valentine": {"img": "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M12 21s-7.5-4.6-9.6-9.4C.9 8 3 4.5 6.6 4.5c2.2 0 3.6 1.3 5.4 3.4 1.8-2.1 3.2-3.4 5.4-3.4 3.6 0 5.7 3.5 4.2 7.1C19.5 16.4 12 21 12 21z' fill='%23f07a95'/%3E%3Cpath d='M7 8c1-1.6 3-1.6 4 0' stroke='%23fff' stroke-opacity='.6' stroke-width='1.6' fill='none' stroke-linecap='round'/%3E%3C/svg%3E\")", "n": 10, "m": "rise", "t": "heart"}, "angpao": {"img": "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 30'%3E%3Cpath d='M12 1v3' stroke='%23b9821f' stroke-width='1.5'/%3E%3Crect x='8' y='3.5' width='8' height='2.5' rx='1' fill='%23e5a93b'/%3E%3Cellipse cx='12' cy='14' rx='8.5' ry='8' fill='%23d8392e'/%3E%3Cpath d='M12 6.5v15M7 8.5c-1.5 3.5-1.5 7.5 0 11M17 8.5c1.5 3.5 1.5 7.5 0 11' stroke='%23a8241c' stroke-width='1' fill='none'/%3E%3Crect x='8' y='21.5' width='8' height='2.5' rx='1' fill='%23e5a93b'/%3E%3Cpath d='M12 24v5' stroke='%23e5a93b' stroke-width='1.5'/%3E%3C/svg%3E\")", "n": 6, "m": "float", "t": "lantern"}, "water": {"img": "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 26'%3E%3Cpath d='M10 1C7 7 3 11 3 16a7 7 0 0 0 14 0c0-5-4-9-7-15z' fill='%235ab8e8' fill-opacity='.85'/%3E%3Cpath d='M7 15c0 2 1 3.5 2.5 4' stroke='%23fff' stroke-width='1.6' fill='none' stroke-linecap='round'/%3E%3C/svg%3E\")", "n": 12, "m": "fall", "t": "drop"}, "mother": {"img": "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cg fill='%23fff' stroke='%23c9d6e8' stroke-width='.8'%3E%3Cellipse cx='12' cy='6.5' rx='3.4' ry='5.5' transform='rotate%280 12 12%29'/%3E%3Cellipse cx='12' cy='6.5' rx='3.4' ry='5.5' transform='rotate%2872 12 12%29'/%3E%3Cellipse cx='12' cy='6.5' rx='3.4' ry='5.5' transform='rotate%28144 12 12%29'/%3E%3Cellipse cx='12' cy='6.5' rx='3.4' ry='5.5' transform='rotate%28216 12 12%29'/%3E%3Cellipse cx='12' cy='6.5' rx='3.4' ry='5.5' transform='rotate%28288 12 12%29'/%3E%3C/g%3E%3Ccircle cx='12' cy='12' r='2.4' fill='%23f6d36b'/%3E%3C/svg%3E\")", "n": 9, "m": "fall", "t": "jasmine"}, "kinje": {"img": "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 24'%3E%3Cpath d='M3 2v21' stroke='%238a5a2b' stroke-width='1.6'/%3E%3Cpath d='M4 3h13l-3 5 3 5H4z' fill='%23f2c430' stroke='%23c99a10' stroke-width='.8'/%3E%3Ccircle cx='10' cy='8' r='2.2' fill='%23d8392e'/%3E%3C/svg%3E\")", "n": 6, "m": "float", "t": "flag"}, "halloween": {"img": "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 20'%3E%3Cpath d='M16 6c1-2 2-2 2.6 0 3-3 7-4 11-2-2 1-3 3-3 5-2-1-4-1-5 1-1-1-3-2-5.6-.6C15 8 13 7 12 8c-1-2-3-2-5-1 0-2-1-4-3-5 4-2 8-1 11 2 .6-2 1.6-2 2.6 0z' fill='%233b2d52'/%3E%3C/svg%3E\")", "n": 6, "m": "float", "t": "bat"}, "loy": {"img": "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cdefs%3E%3CradialGradient id='g'%3E%3Cstop offset='0' stop-color='%23fff4c2'/%3E%3Cstop offset='.35' stop-color='%23ffc65a'/%3E%3Cstop offset='1' stop-color='%23ffc65a' stop-opacity='0'/%3E%3C/radialGradient%3E%3C/defs%3E%3Ccircle cx='12' cy='12' r='12' fill='url%28%2523g%29'/%3E%3C/svg%3E\")", "n": 10, "m": "rise", "t": "orb"}, "bday": {"img": "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 30'%3E%3Cellipse cx='10' cy='10' rx='8' ry='9.5' fill='%237fb6f0'/%3E%3Cpath d='M10 19.5l-1.5 2h3z' fill='%237fb6f0'/%3E%3Cpath d='M10 21.5c-2 3 2 4 0 8' stroke='%239aa2a7' stroke-width='.9' fill='none'/%3E%3Cellipse cx='7' cy='6.5' rx='2' ry='3' fill='%23fff' fill-opacity='.5'/%3E%3C/svg%3E\")", "n": 8, "m": "rise", "t": "balloon"}};
/* 🎨 ฉากหัวหน้า (เฉพาะหน้าแรก/หน้ารอโหลด · มุมขวาบน ไม่ทับหัวข้อ) · viewBox 400×130 กว้างเท่าคอลัมน์เนื้อหา
 * ทุกชิ้นมีเหตุผลที่อยู่ตรงนั้น: ของห้อยมีเชือกจากขอบบน · ลูกโป่งมีเชือกลงไปหลังการ์ด · ดอกไม้ไฟ/พระจันทร์/โคมลอยอยู่บนฟ้า · ต่ำสุด y≈58 (การ์ดบังที่เหลือ) */
const BG_BAND = (() => {
  const cloud = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})" fill="${c}"><ellipse cx="0" cy="0" rx="26" ry="11"/><ellipse cx="-14" cy="-6" rx="12" ry="10"/><ellipse cx="8" cy="-10" rx="15" ry="13"/></g>`;
  const sun = (x, y, r, c, g) => `<circle cx="${x}" cy="${y}" r="${r * 1.9}" fill="${g}" opacity=".35"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const hang = (x, len, inner, dl, k) => `<g class="bd-sw" style="animation-delay:${dl || 0}s"><path d="M${x} -2V${len}" stroke="${k || '#b9821f'}" stroke-width="1.2"/><g transform="translate(${x} ${len})">${inner}</g></g>`;
  const coin = r => `<circle r="${r}" cx="0" cy="${r}" fill="#f2bd4b" stroke="#a8761c" stroke-width="1.4"/><circle r="${r * .66}" cx="0" cy="${r}" fill="none" stroke="#a8761c" stroke-width="1.1"/><path d="M${-r * .45} ${r * .45}q${r * .3} ${-r * .35} ${r * .7} ${-r * .2}" stroke="#fff6d3" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
  const bauble = (r, c) => `<rect x="-3" y="0" width="6" height="4" rx="1" fill="#c9a24a"/><circle cx="0" cy="${4 + r}" r="${r}" fill="${c}" stroke="#1d1a16" stroke-opacity=".25"/><ellipse cx="${-r * .35}" cy="${4 + r * .6}" rx="${r * .22}" ry="${r * .35}" fill="#fff" opacity=".55"/>`;
  const lantern = k => `<g transform="scale(${k})"><rect x="-6" y="0" width="12" height="4" rx="1.5" fill="#e5a93b"/><ellipse cx="0" cy="17" rx="14" ry="13" fill="#d8392e"/><path d="M0 4v26M-8 7c-3 6-3 14 0 20M8 7c3 6 3 14 0 20" stroke="#a8241c" stroke-width="1.2" fill="none"/><rect x="-6" y="29" width="12" height="4" rx="1.5" fill="#e5a93b"/><path d="M0 33v10" stroke="#e5a93b" stroke-width="2"/></g>`;
  const burst = (x, y, r, c, dl) => `<g transform="translate(${x} ${y})"><g class="bd-fw" style="animation-delay:${dl}s" stroke="${c}" stroke-width="2" stroke-linecap="round">${Array.from({ length: 12 }, (_, i) => `<path d="M0 ${-r * .4}V${-r}" transform="rotate(${i * 30})"/>`).join('')}${Array.from({ length: 12 }, (_, i) => `<circle cx="0" cy="${-r * 1.15}" r="1.4" fill="${c}" stroke="none" transform="rotate(${i * 30 + 15})"/>`).join('')}</g></g>`;
  const heart = (x, y, k, c) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 10s-13-7.6-16.4-15.6C-19-11.4-15-17-9-17c4 0 6.6 2.4 9 5.6 2.4-3.2 5-5.6 9-5.6 6 0 10 5.6 7.4 11.6C13 2.4 0 10 0 10z" fill="${c}"/>`;
  const balloon = (x, y, c, ax) => `<path d="M${x} ${y + 16} q${(ax - x) * .3} 30 ${ax - x} 80" stroke="#8d949a" stroke-width=".9" fill="none"/><path d="M${x - 2.5} ${y + 17}h5l-2.5-3z" fill="${c}"/><ellipse cx="${x}" cy="${y}" rx="12" ry="15" fill="${c}"/><ellipse cx="${x - 4}" cy="${y - 6}" rx="2.6" ry="4.6" fill="#fff" opacity=".5"/>`;
  const swag = (x1, x2, y, dip, n, bead) => { let o = `<path d="M${x1} ${y} Q${(x1 + x2) / 2} ${y + dip * 2} ${x2} ${y}" stroke="#7a6a3a" stroke-width="1" fill="none"/>`; for (let i = 0; i <= n; i++) { const t = i / n, xx = x1 + (x2 - x1) * t, yy = y + 2 * dip * 2 * t * (1 - t) / 1; o += bead(xx.toFixed(1), yy.toFixed(1), i); } return o; };
  const marigold = (x, y) => `<g transform="translate(${x} ${y})"><circle r="5.2" fill="#f39a1e"/><circle r="3.4" fill="#f7c948"/><circle r="1.4" fill="#e07a12"/></g>`;
  const jasmine = (x, y) => `<g transform="translate(${x} ${y})"><circle r="3.6" fill="#fff" stroke="#c9d6e8" stroke-width=".8"/><circle r="1.2" fill="#f6e7a8"/></g>`;
  const khom = (x, y, k, dl) => `<g class="bd-up" style="animation-delay:${dl}s"><g transform="translate(${x} ${y}) scale(${k})"><circle cx="0" cy="2" r="22" fill="#ffc65a" opacity=".22"/><path d="M-11 12C-14 -4 -9 -16 0 -16S14 -4 11 12z" fill="#f6a347"/><path d="M-6 10C-8 -2 -5 -12 0 -12S8 -2 6 10z" fill="#ffd27a" opacity=".75"/><path d="M-10 12h20" stroke="#a8641c" stroke-width="1.6" stroke-linecap="round"/><path d="M0 4c-3 3-3 6 0 8 3-2 3-5 0-8z" fill="#fff4c2"/></g></g>`;
  const bat = (x, y, k) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 0c1-2 2-2 2.6 0 3-3 7-4 11-2-2 1-3 3-3 5-2-1-4-1-5 1-1-1-3-2-5.6-.6C-1 2-3 1-4 2c-1-2-3-2-5-1 0-2-1-4-3-5 4-2 8-1 11 2 .6-2 1.6-2 2.6 0z" fill="#3b2d52"/>`;
  return {
    base: `${sun(352, 34, 17, '#f7d77a', '#fbe6a6')}${cloud(318, 50, .8, '#fff')}${cloud(238, 26, .5, '#fff')}`,
    payday: `${sun(374, 22, 13, '#f7d77a', '#fbe6a6')}${hang(258, 18, coin(10), 0)}${hang(296, 30, coin(13), -.6)}${hang(336, 14, coin(11), -1.2)}`,
    santa: `${hang(320, 8, `<g transform="translate(0 20)">${Array.from({ length: 18 }, (_, i) => { const a = i * 20; return `<ellipse cx="0" cy="-15" rx="4.2" ry="7" fill="${i % 2 ? '#4f8a5c' : '#2f6b3e'}" transform="rotate(${a})"/>`; }).join('')}${[30, 110, 200, 290].map(a => `<circle cx="0" cy="-15" r="2.3" fill="#d8392e" transform="rotate(${a})"/>`).join('')}<path d="M0 13 l-9 -6 q-3 6 0 9z M0 13 l9 -6 q3 6 0 9z" fill="#d8392e"/><path d="M0 13 l-5 12 M0 13 l5 12" stroke="#d8392e" stroke-width="3" stroke-linecap="round"/><circle cx="0" cy="13" r="3" fill="#b3261e"/></g>`, 0, '#8a6a2a')}${hang(268, 18, bauble(7, '#e5a93b'), -.7, '#8a6a2a')}${hang(370, 12, bauble(6.5, '#5b8fc7'), -1.4, '#8a6a2a')}`,
    newyear: `${burst(320, 34, 26, '#9b7bff', 0)}${burst(372, 20, 16, '#f7c948', -.8)}${burst(256, 26, 14, '#ff6f91', -1.6)}`,
    father: `${swag(214, 400, 0, 16, 16, (x, y) => marigold(x, y))}${hang(307, 30, '<path d="M-4 0h8l-4 18z" fill="#f7c948"/><circle cy="2" r="4" fill="#f39a1e"/>', -.5, '#c9862a')}`,
    valentine: `${cloud(372, 18, .45, '#fff')}<g class="bd-sw2">${balloon(306, 34, '#f07a95', 330)}${heart(346, 26, 1.05, '#e85d7d')}<path d="M346 37 q-6 30 -16 81" stroke="#8d949a" stroke-width=".9" fill="none"/>${heart(272, 44, .7, '#f7a6b8')}<path d="M272 52 q20 30 58 66" stroke="#8d949a" stroke-width=".9" fill="none"/></g>`,
    angpao: `${hang(262, 6, lantern(.6), 0)}${hang(304, 16, lantern(.75), -.5)}${hang(348, 4, lantern(.88), -1)}${hang(384, 22, lantern(.6), -1.5)}`,
    water: `${sun(366, 22, 14, '#ffd86b', '#ffe9a8')}<path class="bd-flow" d="M408 62 Q336 -10 258 46" stroke="#5ab8e8" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-dasharray="10 7"/>${[[252, 50, 3.4], [244, 42, 2.4], [262, 56, 2.6], [246, 56, 2], [256, 40, 1.8]].map(([x, y, r]) => `<circle class="bd-drop" cx="${x}" cy="${y}" r="${r}" fill="#5ab8e8" opacity=".85"/>`).join('')}`,
    mother: `${sun(370, 20, 11, '#e9f0fb', '#dbe7f7')}<g class="bd-sw">${Array.from({ length: 9 }, (_, i) => { const t = i / 8, a = Math.PI * t; return jasmine((320 - 16 * Math.sin(a) - 2).toFixed(1), (2 + 40 * t).toFixed(1)) + jasmine((320 + 16 * Math.sin(a) + 2).toFixed(1), (2 + 40 * t).toFixed(1)); }).join('')}<circle cx="320" cy="46" r="6" fill="#d8566c"/><circle cx="320" cy="46" r="3" fill="#b83a52"/><path d="M316 50l-5 12M324 50l5 12" stroke="#6f9fd8" stroke-width="3" stroke-linecap="round"/></g>`,
    kinje: `${hang(330, 14, '<rect x="-17" y="0" width="34" height="42" rx="2" fill="#f2c430" stroke="#d8392e" stroke-width="2"/><text x="0" y="29" text-anchor="middle" font-family="Anuphan,sans-serif" font-weight="700" font-size="21" fill="#d8392e">เจ</text>', 0, '#8a6a2a')}`,
    halloween: `<circle cx="354" cy="30" r="34" fill="#f3d08a" opacity=".25"/><circle cx="354" cy="30" r="19" fill="#f6dc9c"/><circle cx="348" cy="25" r="3.4" fill="#e8c27a"/><circle cx="360" cy="36" r="2.4" fill="#e8c27a"/>${bat(312, 22, .9)}${bat(388, 46, .7)}<g class="bd-bob"><path d="M262 -2V36" stroke="#6b6370" stroke-width=".8"/><g transform="translate(262 40)" stroke="#2c2433" stroke-width="1.3" stroke-linecap="round" fill="none"><path d="M-3 -1l-6 -5M-3 1l-7 0M-3 2l-6 5M3 -1l6 -5M3 1l7 0M3 2l6 5"/></g><ellipse cx="262" cy="41" rx="4.4" ry="5.2" fill="#2c2433"/></g>`,
    loy: `<circle cx="352" cy="32" r="40" fill="#fff1c2" opacity=".35"/><circle cx="352" cy="32" r="20" fill="#fff6d8"/>${khom(286, 40, .9, 0)}${khom(318, 18, .62, -2.5)}`,
    bday: `<g class="bd-sw2">${balloon(298, 36, '#ff8fab', 336)}${balloon(326, 24, '#7fb6f0', 336)}${balloon(352, 38, '#f7c948', 336)}${balloon(378, 26, '#9b7bff', 336)}</g>`
  };
})();
(function festBg() {
  const ok = ['payday', 'santa', 'newyear', 'father', 'valentine', 'angpao', 'water', 'mother', 'kinje', 'halloween', 'loy', 'bday'];
  let f = Q.get('fest') || '';
  if (!ok.includes(f)) { try { f = (window.MKCat && MKCat.season && MKCat.season()) || ''; } catch (e) { f = ''; } }
  const band = document.createElement('div'); band.id = 'hkband'; band.setAttribute('aria-hidden', 'true');
  band.innerHTML = `<svg viewBox="0 0 400 130" preserveAspectRatio="xMidYMin meet">${BG_BAND[ok.includes(f) ? f : 'base']}</svg>`;
  document.body.prepend(band);
  if (!ok.includes(f)) return;
  document.documentElement.dataset.fest = f;
  const F = BG_FX[f]; if (!F) return;
  const R = (a, b) => a + Math.random() * (b - a), box = document.createElement('div'); box.id = 'hkbg'; box.setAttribute('aria-hidden', 'true');
  const small = F.t === 'snow' || F.t === 'spark' || F.t === 'drop';
  for (let i = 0; i < F.n; i++) {
    const x = ((i + R(0.1, 0.9)) / F.n * 100).toFixed(1), sz = small ? R(9, 18) : R(16, 28), d = F.m === 'float' ? R(6, 10) : F.m === 'rise' ? R(13, 21) : R(9, 16);
    const el = document.createElement('i'), v = { '--x': x + '%', '--s': sz.toFixed(0) + 'px', '--img': F.img, '--d': d.toFixed(1) + 's', '--dl': (-R(0, d)).toFixed(1) + 's', '--dx': R(-40, 40).toFixed(0) + 'px', '--r': R(-200, 200).toFixed(0) + 'deg', '--o': R(0.45, 0.85).toFixed(2), '--a': F.m === 'float' ? 'bgFloat' : F.m === 'rise' ? 'bgRise' : 'bgFall' };
    if (F.m === 'float') { v['--y0'] = R(26, 86).toFixed(0) + 'vh'; el.style.top = '0'; }
    Object.keys(v).forEach(k => el.style.setProperty(k, v[k]));
    box.appendChild(el);
  }
  document.body.prepend(box);
})();
/** 🎉 อนุภาคพุ่งจากปุ่ม (ส่งบิล / แจ้งจ่าย / ยืนยันได้เงิน) · ของตามเทศกาล ไม่มีเทศกาล = เหรียญ */
function fxBurst(el, n) {
  try {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const F = BG_FX[document.documentElement.dataset.fest] || BG_FX.payday, r = (el && el.getBoundingClientRect) ? el.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2, box = document.createElement('div'); box.className = 'hk-burst'; box.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < (n || 16); i++) {
      const a = -Math.PI / 2 + (Math.random() - .5) * Math.PI * 1.3, v = 90 + Math.random() * 130, e = document.createElement('i');
      [['--img', F.img], ['--x', cx + 'px'], ['--y', cy + 'px'], ['--tx', (Math.cos(a) * v).toFixed(0) + 'px'], ['--ty', (Math.sin(a) * v).toFixed(0) + 'px'], ['--r', ((Math.random() - .5) * 540).toFixed(0) + 'deg'], ['--s', (14 + Math.random() * 12).toFixed(0) + 'px'], ['--dl', (Math.random() * 80).toFixed(0) + 'ms']].forEach(([k, v2]) => e.style.setProperty(k, v2));
      box.appendChild(e);
    }
    document.body.appendChild(box); setTimeout(() => box.remove(), 1500);
  } catch (e) {}
}
/** 🔢 ยอดในการ์ดหน้าแรกนับขึ้นตอนเปิดครั้งแรก */
function countUp(root) {
  if (countUp.done || matchMedia('(prefers-reduced-motion: reduce)').matches) return; countUp.done = 1;
  root.querySelectorAll('.hero .big').forEach(el => {
    const m = /^(฿)([\d,]+)$/.exec(el.textContent.trim()); if (!m) return;
    const to = Number(m[2].replace(/,/g, '')), t0 = performance.now(), D = 650; if (!to) return;
    const step = t => { const k = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - k, 3); el.textContent = m[1] + Math.round(to * e).toLocaleString('en-US'); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
}
/* ---------- 🐱 หน้ารอโหลด (CSS ใน hk.html) · ก a = เปิดเว็บ · ข b = กองกลาง · ค c = บิล/สรุป ---------- */
const LD_SAY = { a: ['แมวกวักกำลังนับเหรียญ…', 'กวักเงินกลับมาให้อยู่…', 'เปิดสมุดหนี้แป๊บนึง…'], b: ['กำลังยกยอดให้…', 'ทวงแล้วมีคนคืน…', 'เบ่งอีกนิด ใกล้เสร็จแล้ว…'], c: ['นับเหรียญทีละบาท…', 'ใครยังไม่จ่าย แมวรู้นะ…', 'กำลังรวมยอดของบิล…'] };
function loader(k, small) {
  if (window.MKCat) { const p = k === 'f' ? 'friends' : k === 'b' ? 'piggy' : k === 'c' ? 'calc' : 'wave';   // 🏮 ร้านแมวกวัก (mkcat.js MKCat.shop · CSS .p-shop ใน hk.html) · small = มุมเคาน์เตอร์
    return `<div class="mkc-wrap shopw${small ? ' sm' : ''}">${MKCat.shop ? MKCat.shop(p, { small, k }) : MKCat.html(p, { small })}</div>`; }
  const img = { a: 'jod.png?v=261', b: 'jod-flex.png?v=261', c: 'jod-cheer.png?v=261' }[k];
  const extra = k === 'a' ? '<span class="co">฿</span><span class="co">฿</span><span class="co">฿</span>' : k === 'b' ? '<span class="sw"></span><span class="sw"></span>' : '<div class="stk"><i></i><i></i><i></i><i></i><i></i></div>';
  return `<div class="ld ${k}${small ? ' sm' : ''}" role="status" data-k="${k}" data-t0="${Date.now()}"><div class="cat"><img src="${img}" alt="">${extra}<span class="sh"></span></div><div class="say"><span>${LD_SAY[k][0]}</span></div></div>`;
}
setInterval(() => document.querySelectorAll('.ld').forEach(el => {
  const L = LD_SAY[el.dataset.k] || LD_SAY.a, t0 = Number(el.dataset.t0) || (el.dataset.t0 = Date.now());
  const i = (Number(el.dataset.i) || 0) + 1; el.dataset.i = i;
  const say = el.querySelector('.say');
  if (say) say.innerHTML = '<span>' + (Date.now() - t0 > 8000 ? 'เน็ตช้านิดนึง รอแป๊บนะ…' : L[i % L.length]) + '</span>';
}), 1600);

/* ---------- ต่อระบบ ---------- */
const HK_SAVE = /^hk_(slipq_to|create|edit|paid|ok|claim|claim_ok|void|settle|settle_ok|refund|rec_set|defer|me_set|pool_new|pool_add|pool_ok|pool_close|pool_cancel|units|over|gset)$/;
/** 🔁 access token ของ LIFF (สำรองตอน ID token หมดอายุ ~1 ชม. · หลังบ้านตรวจกับ LINE ว่าเป็นของช่องเรา) */
function hkAt() { try { return LIFF && liff.getAccessToken ? liff.getAccessToken() || '' : ''; } catch (e) { return ''; } }
async function call(action, payload, tries) {
  // ✍️ คำสั่งบันทึก = หน้าแมวจดบันทึก "กำลังบันทึก… รอสักครู่" (เฉพาะที่ช้ากว่า 250ms · ครั้งแรกเท่านั้น ไม่ซ้อนตอนลองใหม่)
  const frSend = action === 'hk_fr' && /^(share|unshare|new|pay|ok|forgive|reject|ack|add|accept|decline|del)$/.test((payload || {}).op || '');
  if (!tries && (frSend || HK_SAVE.test(action)) && window.MKCat && MKCat.saving) {
    const sv = frSend ? MKCat.saving('กำลังส่ง… รอสักครู่นะ', '✓ ส่งแล้ว') : MKCat.saving();
    try { const d = await call(action, payload, 1e-9); sv('ok'); return d; } catch (e) { sv('err'); throw e; }
  }
  // 🩹 ข้อความภาษาไทยเสมอ (เดิมขึ้น "Unexpected token '<'" / "Failed to fetch") · หมดเวลา 25 วิ · ระบบไม่ว่าง = ลองใหม่เอง 2 ครั้ง
  const ac = window.AbortController ? new AbortController() : null, tm = ac ? setTimeout(() => ac.abort(), 25000) : 0;
  let res, d;
  try { res = await fetch(window.HK_API || API_URL, { method: 'POST', body: JSON.stringify(Object.assign({ action, idt: IDT, iat: hkAt(), g: G }, payload || {})), redirect: 'follow', signal: ac ? ac.signal : undefined }); }
  catch (e) { clearTimeout(tm); throw new Error(e && e.name === 'AbortError' ? 'ระบบตอบช้าเกินไป ลองใหม่อีกครั้ง' : 'เน็ตหลุด ตรวจสัญญาณแล้วลองใหม่'); }
  try { d = await res.json(); } catch (e) { d = null; } finally { clearTimeout(tm); }
  if (!d || d.busy) {
    if ((tries || 0) < 2) { await new Promise(r => setTimeout(r, 2000)); return call(action, payload, (tries || 0) + 1); }
    throw new Error(d ? 'ระบบกำลังยุ่ง ลองใหม่อีกครั้ง' : 'ระบบหลังบ้านไม่ตอบ ลองใหม่อีกครั้ง');
  }
  if (!d.ok) throw new Error(d.error || 'ทำรายการไม่สำเร็จ');
  aiSee(d);
  return d;   // ⚡ ข้อมูลมา = เข้าหน้าเลย ไม่รอแมวโชว์จบ (v255)
}
/* 🤝 ขออนุญาตก่อนส่งรูปให้ AI (ครั้งเดียว · หลังบ้านกันซ้ำอีกชั้น aiOk_) · AIST: '' ยังไม่เคยตอบ · '0' ไม่อนุญาต · '1' อนุญาต · 'own' เจ้าของแอป
 * force = งานที่ต้องใช้ AI (อ่านใบเสร็จ) ถามใหม่แม้เคยไม่อนุญาต · ไม่ force (แนบสลิป) = เคยไม่อนุญาตแล้วไม่ถามซ้ำ · คืน true/false */
let AIST = null;
const aiSee = d => { const x = d && (d.bill && d.bill.ai != null ? d.bill.ai : d.me && d.me.ai != null ? d.me.ai : null); if (x != null) AIST = x; };
async function aiGate(force) {
  const st = AIST != null ? AIST : (home && home.me && home.me.ai) || '';
  if (/^(1|own)$/.test(st)) return true;
  if (st === '0' && !force) return false;
  const yes = await askOk('ให้ AI ช่วยอ่านรูปให้ไหม\n\nรูปสลิปหรือใบเสร็จที่คุณเลือกจะถูกส่งไปที่ Google Gemini เพื่ออ่านยอด วันที่ และชื่อ\n\nไม่อนุญาตก็ใช้ได้ครบ แค่ใส่ยอดเองและให้เพื่อนกดยืนยัน เปลี่ยนใจได้ที่รูปโปรไฟล์มุมขวาบน', { ok: 'อนุญาต', cancel: 'ไม่ใช้ AI', danger: false });
  try { const r = await call('hk_me_set', { ai: yes ? 1 : 0 }, 1e-9); if (home) home.me = r.me; AIST = r.me.ai; } catch (e) { if (yes) throw e; AIST = '0'; }
  return yes;
}
function toast(t, o) {
  if (o && o.low && document.querySelector('.toast')) return;   // ข้อความไม่สำคัญ (เช่นเช็กอิน) ไม่ทับข้อความที่ขึ้นอยู่
  document.querySelectorAll('.toast').forEach(x => x.remove());   // ไม่ซ้อนกัน
  const el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); el.textContent = t;
  const ft = $('#foot'); if (ft && !ft.classList.contains('hide')) el.style.bottom = (ft.offsetHeight + 16) + 'px';   // ไม่บังปุ่มล่าง
  document.body.appendChild(el); setTimeout(() => el.remove(), Math.max(2600, String(t).length * 60));
}
function busy(btn, on) { if (!btn) return; btn.disabled = on; if (on) { btn.dataset.t = btn.textContent; btn.textContent = 'กำลังส่ง…'; } else if (btn.dataset.t) btn.textContent = btn.dataset.t; }
/** อยู่ในแชทกลุ่มของ LINE ที่ส่งข้อความเองได้ไหม (ใช้บอกหลังบ้านว่าไม่ต้อง push) */
function inChat() { try { const c = LIFF && liff.isInClient() && liff.getContext && liff.getContext(); return !!(c && /^(group|room)$/.test(c.type)); } catch (e) { return false; } }
/** 🏆 การ์ดโพเดียมจากหลังบ้าน → ส่งเองในแชท (ไม่กินโควตา) · ส่งไม่ได้ = ให้หลังบ้าน push */
/** 🧺 ยืนยันหลายคนติดกัน = ส่งการ์ด "จ่ายแล้ว ✓" ใบเดียว (ใบล่าสุดมีชื่อทุกคนที่ยืนยันในช่วงนั้นแล้ว) · รอ 4 วิ · ออกจากหน้า = ส่งทันที */
let okQ = null;
function okFlush() { if (!okQ) return; clearTimeout(okQ.t); const m = okQ.m; okQ = null; postToChat(m); }
document.addEventListener('visibilitychange', () => { if (document.hidden) okFlush(); });
function okLater(msg) { if (okQ) clearTimeout(okQ.t); okQ = { m: msg, t: setTimeout(okFlush, 4000) }; }
async function podiumOut(d, bid) { if (d && d.okMsg && !d.podium) { okLater(d.okMsg); return; } if (d && d.podium) okQ = (okQ && clearTimeout(okQ.t), null); if (!d || !d.podium) return; if (!(await postToChat(d.podium))) { try { await call('hk_podium', { b: bid }); } catch (e) {} } }
async function postToChat(msgs) {
  if (!LIFF || !liff.isInClient()) return false;
  const ctx = liff.getContext && liff.getContext();
  if (!ctx || !/^(group|room|utou)$/.test(ctx.type)) return false;
  try { await liff.sendMessages([].concat(msgs)); return true; } catch (e) { console.warn(e); return false; }
}

async function boot() {
  let early = null;
  try {
    if (Q.get('dev')) IDT = 'dev:' + Q.get('dev');
    else {
      if (!window.liff) throw new Error('เปิดหน้านี้จากในไลน์ครับ');
      let id = LIFF_ID;
      if (!id) { const cfg = await call('hk_cfg'); id = cfg.liffId; }
      if (!id) throw new Error('ยังไม่ได้ตั้งค่าแอปหารกัน');
      await liff.init({ liffId: id });
      LIFF = true;
      if (!liff.isLoggedIn()) { liff.login({ redirectUri: location.href }); return; }
      IDT = liff.getIDToken();
      Q = new URLSearchParams(location.search);
    }
    if (Q.get('login')) { await appLogin(); return; }   // 🔐 เข้าสู่ระบบแอปแมวกวักด้วย LINE (acct.js)
    G = Q.get('g') || '';
    try { if (location.search && !Q.get('dev')) { const keep = new URLSearchParams(); ['g', 'b', 'p', 'fr', 'f', 'act', 'sq', 'to'].forEach(k => { if (Q.get(k)) keep.set(k, Q.get(k)); }); history.replaceState(history.state, '', location.pathname + (keep.toString() ? '?' + keep : '')); } } catch (e) {}   // ซ่อน ?liff.state=… แต่เก็บกลุ่ม/บิลไว้ (กดลองใหม่แล้วไม่หาย)   // ซ่อนลิงก์ยาว ?liff.state=… (จำค่าไว้ใน Q แล้ว)
    let sub = IDT.startsWith('dev:') ? IDT.slice(4) : '';
    try { if (!sub) sub = (liff.getDecodedIDToken() || {}).sub || ''; } catch (e) {}
    HKEY = sub ? 'hk:home:' + sub.slice(-12) + ':' + G : '';
    // ⚡ เคยเปิดแล้ว = โชว์ของเดิมทันที แล้วค่อยอัปเดตเบื้องหลัง (ไม่ต้องดูวงหมุน)
    let cached = null;
    try { cached = HKEY && JSON.parse(localStorage.getItem(HKEY) || 'null'); } catch (e) {}
    if (cached && cached.me) {
      home = cached;
      refreshing(true);
      loadHome().then(() => { refreshing(false); if (view && view.name === 'home' && !$('#dlg').open && !/INPUT|SELECT|TEXTAREA/.test((document.activeElement || {}).tagName || '')) drawHome(); })
        .catch(e => { refreshing(false); toast('อัปเดตไม่สำเร็จ: ' + e.message); });
    } else {
      // ⚡ เปิดจากการ์ดบิล/กองกลางครั้งแรก: ขอหน้าแรกกับบิลพร้อมกัน (เดิมรอหน้าแรกเสร็จก่อนแล้วค่อยขอบิล = รอสองรอบ)
      const only = !['sq', 'f', 'fr', 'rc', 'pd', 'eat'].some(k => Q.get(k));
      if (only && Q.get('b')) early = call('hk_bill', { b: Q.get('b') });
      else if (only && Q.get('p')) early = call('hk_pool', { p: Q.get('p') });
      if (early) early.catch(() => {});   // พลาด = openBill/openPool เป็นคนบอก
      await loadHome();
    }
    gachaBoot();
    if (Q.get('sq')) await openSlipQ(Q.get('sq'), Q.get('to'));
    else if (Q.get('f')) await openFriends(true, Q.get('f'));
    else if (Q.get('fr')) await openFriends(true);
    else if (Q.get('rc') && home.group) await openRcq(Q.get('rc'));
    else if (Q.get('pd')) show({ name: 'pd', id: Q.get('pd') }, true);
    else if (Q.get('eat')) show({ name: 'eat', id: Q.get('eat'), k: Q.get('k') || 'shop', t: Q.get('t') || '' }, true);
    else if (Q.get('b')) { await openBill(Q.get('b'), true, early); if (Q.get('ok')) okFromCard(Q.get('ok')); }
    else if (Q.get('p')) await openPool(Q.get('p'), true, early);
    else if (Q.get('act')) show({ name: 'act' }, true);
    else if (Q.get('v') === 'new' && home.group) openCreate(null, true);
    else show('home', true);
  } catch (e) { errPage(e); }
}
async function loadHome() {
  home = await call('hk_home');
  try { if (HKEY) localStorage.setItem(HKEY, JSON.stringify(home)); } catch (e) {}
}
/** ป้ายเล็กบนหัว "กำลังอัปเดต" ตอนโชว์ของเดิมแล้วดึงของใหม่อยู่ */
function refreshing(on) {
  let el = $('#upd');
  if (on && !el) { el = document.createElement('span'); el.id = 'upd'; el.className = 'upd'; el.setAttribute('role', 'status'); el.textContent = 'กำลังอัปเดต…'; $('.top').insertBefore(el, $('#meBtn')); }
  if (!on && el) el.remove();
}

/** หน้า error ที่มีทางไปต่อ (เดิมเหลือข้อความลอยๆ ไม่มีปุ่ม) */
/* 💬 แจ้งปัญหา / เสนอแนะ (mkfb.js โหลดตอนกด) · error ในหน้าเก็บ 3 อันล่าสุดไว้ติดไปด้วย */
(() => { const keep = m => { try { const L = JSON.parse(sessionStorage.getItem('mk:errs') || '[]'); L.push(String(m || '').slice(0, 200)); sessionStorage.setItem('mk:errs', JSON.stringify(L.slice(-3))); } catch (e) {} };
  window.addEventListener('error', e => { if (e && e.message) keep(e.message + ' @' + (e.filename || '').split('/').pop() + ':' + e.lineno); });
  window.addEventListener('unhandledrejection', e => { const r = e && e.reason; keep('promise: ' + (r && r.message || r)); }); })();
let fbP = null;
async function fbOpen(bill, startMine) {
  const me = document.querySelector('script[src*="hk.js"]'), q = me ? (me.getAttribute('src').split('?')[1] || '') : '';
  try {
    fbP = fbP || new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = 'mkfb.js' + (q ? '?' + q : ''); sc.onload = ok; sc.onerror = () => { fbP = null; no(new Error('โหลดหน้าแจ้งปัญหาไม่สำเร็จ ตรวจเน็ตแล้วลองใหม่')); }; document.head.appendChild(sc); });
    await fbP;
  } catch (e) { toast(e.message); return; }
  MKFb.open({ page: 'hk' + (view && view.name ? ':' + view.name : ''), cv: (q.match(/v=(\d+)/) || [])[1] ? 'v' + q.match(/v=(\d+)/)[1] : '', bill: bill || '', send: p => call('hk_feedback', p), mine: () => call('hk_feedback_mine'), startMine: !!startMine });
}
/* 📣 เรื่องที่ฉันแจ้ง แก้แล้ว/อนุมัติ → ป้ายบนหน้าแรก (ไม่ต้องแอดเพื่อน ไม่ใช้โควตา LINE) · แตะ = ดูสถานะ + ล้างป้าย */
function fbNewsBanner() {
  const L = (home && home.fbNews) || []; if (!L.length || $('#fbNews')) return;
  const tix = L.reduce((t, x) => t + (x.n || 0), 0), done = L.filter(x => x.st === 'done'), nom = L.filter(x => x.st === 'doing');
  const t = done.length ? (done.some(x => x.kind === 'bug') ? '🎉 ปัญหาที่คุณแจ้งแก้แล้ว' : '🏅 ไอเดียของคุณทำเสร็จแล้ว') : '📜 ไอเดียของคุณผ่านการอนุมัติ';
  const sub = (L.length > 1 ? L.length + ' เรื่อง · ' : '') + (tix ? 'ได้ตั๋วสุ่มการ์ดแมว ' + tix + ' ใบ (ใช้ในแอปแมวกวัก)' : 'แตะดูว่าแก้อะไรไปบ้าง');
  const b = document.createElement('button'); b.type = 'button'; b.id = 'fbNews'; b.className = 'row-btn sec item';
  b.style.cssText = 'background:color-mix(in srgb,#f7c948 18%,var(--card));border:1.5px solid color-mix(in srgb,#f7c948 60%,transparent)';
  b.innerHTML = `<div class="mid"><div class="nm">${esc(t)}</div><div class="lbl">${esc(sub)}</div></div><span class="lnk">ดู</span>`;
  b.onclick = () => { b.remove(); if (home) home.fbNews = null; call('hk_fb_seen').catch(() => { }); fbOpen('', true); };
  b.style.margin = '0 0 12px'; let at = $('#app').querySelector('.sec'); while (at && at.parentElement !== $('#app')) at = at.parentElement;   // วางเต็มแถวก่อนกล่องยอด (ไม่แทรกในตาราง)
  if (at) at.before(b); else $('#app').prepend(b);
}
const fbLink = bill => `<button type="button" class="fb-link" data-fb="${esc(bill || '')}">💬 แจ้งปัญหา / เสนอแนะ</button>`;
document.addEventListener('click', e => { const b = e.target.closest('[data-fb]'); if (b) fbOpen(b.dataset.fb); });
function errPage(e) {
  $('#app').innerHTML = `<div class="sec msg err-pg"><span class="err-ic" aria-hidden="true">${ICO(IC.cloud, 30)}</span>${esc(e && e.message || 'ทำรายการไม่สำเร็จ')}</div>
    <div style="display:flex;gap:10px;justify-content:center;margin:14px 0"><button type="button" class="btn ink" id="errRe">ลองใหม่</button>${G ? '<button type="button" class="btn" id="errHome">กลับหน้าแรก</button>' : ''}</div>${IDT ? fbLink() : ''}`;
  $('#errRe').onclick = () => location.reload();
  const h = $('#errHome'); if (h) h.onclick = () => { const u = new URL(location.href); ['b', 'p', 'f', 'act', 'fr', 'sq', 'to'].forEach(k => u.searchParams.delete(k)); location.replace(u.href); };
}
/* ---------- เปลี่ยนหน้า ---------- */
/* ปุ่มย้อนกลับของเครื่อง (Android) = ย้อนหน้าในเว็บ ไม่ใช่ปิดเว็บ: ทุกหน้าที่ซ้อนเพิ่ม history 1 ขั้น */
let hDepth = 0;
function show(v, root) {
  if (root) stack = [];
  else if (view) { stack.push(view); const push = () => { try { history.pushState({ hk: 1 }, ''); hDepth++; } catch (e) {} }; if (dlgSkip) setTimeout(push, 60); else push(); }   // แผ่นเพิ่งปิด (กำลังถอย history ของแผ่น) = รอให้ถอยเสร็จก่อน
  view = v; draw();
}
/* 💬 กล่องถาม/แจ้งของแอปเอง แทน confirm/alert/prompt ของเครื่อง (ใน LINE/PWA iOS หัวกล่องขึ้นชื่อเว็บ ดูไม่เป็นแอป)
 * askOk(ข้อความ, {ok, cancel, danger}) → Promise<bool> · uiAlert(ข้อความ) → Promise · askText(ข้อความ, ค่าเดิม) → Promise<string|null> */
(() => {
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let css = false;
  const ensure = () => {
    if (css) return; css = true;
    const st = document.createElement('style');
    st.textContent = `.ask-d{border:0;border-radius:20px;padding:0;width:min(360px,calc(100vw - 32px));max-width:none;margin:auto;background:var(--card,#fff);color:var(--text,var(--ink,#1c1f1c));box-shadow:0 12px 40px rgba(0,0,0,.25)}
.ask-d::backdrop{background:rgba(0,0,0,.42)}
.ask-d::before,.ask-d::after{display:none!important}
.ask-d form{display:flex;flex-direction:column;gap:14px;padding:20px 18px 16px}
.ask-d p{margin:0;font-size:16px;line-height:1.55;white-space:pre-line;overflow-wrap:anywhere}
.ask-d input{font:inherit;font-size:16px;padding:12px 12px;border-radius:12px;border:1.5px solid rgba(127,127,127,.35);background:transparent;color:inherit;width:100%;box-sizing:border-box}
.ask-d .ask-b{display:flex;gap:10px;justify-content:flex-end}
.ask-d button{font:inherit;font-weight:600;min-height:44px;min-width:88px;padding:0 16px;border-radius:12px;border:1.5px solid rgba(127,127,127,.3);background:transparent;color:inherit;cursor:pointer}
.ask-d button.ok{background:var(--ink,#1c1f1c);color:var(--card,#fff);border-color:transparent}
.ask-d button.ok.danger{background:#d64545;color:#fff}
@media (prefers-color-scheme:dark){.ask-d{background:#23262a;color:#eef0ec}.ask-d button.ok{background:#eef0ec;color:#1c1f1c}}
@media (prefers-reduced-motion:no-preference){.ask-d[open]{animation:askIn .18s cubic-bezier(.2,.9,.25,1)}@keyframes askIn{from{opacity:0;transform:scale(.96)}}}`;
    document.head.appendChild(st);
  };
  const open = (msg, o) => new Promise(res => {
    ensure();
    const d = document.createElement('dialog'); d.className = 'ask-d'; d.setAttribute('aria-label', String(msg).slice(0, 80));
    const danger = o.danger != null ? o.danger : /ลบ|ทิ้ง|ออกจาก/.test(String(msg)) && !o.alert;
    d.innerHTML = `<form method="dialog"><p>${/^[^\n]+\n\n/.test(msg) ? '<b>' + E(msg).replace('\n\n', '</b>\n\n') : E(msg)}</p>${o.text ? `<input type="text" value="${E(o.def || '')}" enterkeyhint="done">` : ''}
      <div class="ask-b">${o.alert ? '' : `<button type="button" class="no">${E(o.cancel || 'ยกเลิก')}</button>`}<button type="submit" class="ok${danger ? ' danger' : ''}">${E(o.ok || (o.alert ? 'ตกลง' : danger ? 'ยืนยัน' : 'ตกลง'))}</button></div></form>`;
    let val = o.alert ? true : o.text ? null : false;
    const inp = d.querySelector('input');
    d.querySelector('form').addEventListener('submit', () => { val = o.text ? inp.value : true; });
    const no = d.querySelector('.no'); if (no) no.onclick = () => { val = o.text ? null : false; d.close(); };
    d.addEventListener('close', () => { d.remove(); res(val); });
    document.body.appendChild(d); d.showModal();
    if (inp) { inp.focus(); inp.select(); } else d.querySelector('.ok').focus();
  });
  window.askOk = (msg, o) => open(msg, o || {});
  window.uiAlert = msg => open(msg, { alert: true });
  window.askText = (msg, def) => open(msg, { text: true, def: def });
})();
async function leaveOk() {   // ออกจากหน้าสร้างบิลที่กรอกไว้แล้ว = ถามก่อน (เดิมหายเงียบ)
  if (!view || view.name !== 'create' || !cs || cs.sent) return true;
  const filled = cs.title || cs.total || (cs.items || []).length || (cs.parts || []).length;
  return !filled || (await askOk('ออกจากหน้านี้? บิลที่กรอกไว้จะหาย'));
}
function backNow() { view = stack.pop() || { name: 'home' }; if (typeof view === 'string') view = { name: view }; draw(); }
async function back() {
  if (!(await leaveOk())) return;
  if (hDepth > 0) { cs && (cs.sent = true); history.back(); return; }   // popstate ทำ backNow ต่อ
  backNow();
}
addEventListener('popstate', async () => {
  if (dlgSkip) { dlgSkip = false; return; }   // ปิดแผ่นเอง แล้วถอย history ของแผ่นออก
  const dl = [...document.querySelectorAll('dialog[open]')].pop();
  if (dl) { if (dl.id === 'dlg') { dlgPop = true; dl.close(); } else { dl.close(); try { history.pushState({ hk: 1 }, ''); } catch (e) {} } return; }   // มีแผ่นเปิดอยู่ = ปิดแผ่นก่อน
  if (hDepth > 0) hDepth--;
  if (!(await leaveOk())) { try { history.pushState({ hk: 1 }, ''); hDepth++; } catch (e) {} return; }
  backNow();
});
$('#back').onclick = back;
$('#meBtn').onclick = () => openMe();
function draw() {
  if (typeof view === 'string') view = { name: view };
  $('#back').classList.toggle('hide', !stack.length && view.name === 'home');
  document.body.dataset.v = view.name;   // 🎨 ฉากหัวหน้าเฉพาะหน้าแรก (หน้าอื่นหัวข้อยาว/มีป้ายด้านขวา)   // เปิดจากการ์ด (บิล/กอง/เพื่อน) ก็กลับหน้าแรกได้
  $('#foot').classList.add('hide');
  scrollTo(0, 0);
  const A = $('#app'); A.classList.remove('enter'); void A.offsetWidth; A.classList.add('enter'); clearTimeout(draw.t); draw.t = setTimeout(() => A.classList.remove('enter'), 600);
  ({ eat: drawEat, pd: () => openPd(view.id), slipq: drawSlipQ, act: drawAct, friends: drawFriends, gsum: drawGsum, net: drawNet, home: drawHome, create: drawCreate, track: drawTrack, pay: drawPay, peek: drawPeek, poolNew: drawPoolNew, pool: drawPool, join: drawJoin }[view.name] || drawHome)();
}
function foot(html) { $('#footIn').innerHTML = html; $('#foot').classList.remove('hide', 'fab', 'mini'); }
/* ➕ หน้าแรก: ปุ่มสร้างบิลลอยมุมขวา เลื่อนลง = หดเป็นปุ่มกลม ＋ เลื่อนขึ้น = กางคืน (ไม่บังรายการ) */
(() => { let y0 = 0; addEventListener('scroll', () => { const f = $('#foot'); if (!f || !f.classList.contains('fab')) return; const y = scrollY; if (y > 140 && y > y0 + 4) f.classList.add('mini'); else if (y < y0 - 4 || y < 60) f.classList.remove('mini'); y0 = y; }, { passive: true }); })();

/* ===================== 🧾 สลิปที่ดูไม่ออกว่าโอนให้ใคร (ปุ่ม "โอนให้ X" ในการ์ด #30-3) =====================
 * เปิดจาก ?sq=<id>&to=<ลำดับ> · คนส่งสลิป = เลือก/ยืนยันผู้รับ → แมวตรวจสลิปกับบิลของคนนั้น · คนอื่น = หน้า "ปุ่มนี้สำหรับ X" (ไม่ส่งอะไรในกลุ่ม) */
const SQ_ART = {
  /* ช่องรับจดหมายไม้ 3 ช่อง · ช่องกลางมีป้ายชื่อ + สลิปเสียบอยู่ = ของคนนั้น */
  notyou: who => `<svg viewBox="0 0 260 150" width="240" aria-hidden="true">
    <rect x="34" y="20" width="192" height="116" rx="10" fill="#c99a62" stroke="#1c1f1c" stroke-width="3"/>
    ${[0, 1, 2].map(i => `<rect x="${46 + i * 60}" y="34" width="48" height="66" rx="5" fill="#6e4a26" stroke="#1c1f1c" stroke-width="2.4"/>`).join('')}
    <path d="M114 40 h32 l-3 46 h-26z" fill="#fff" stroke="#1c1f1c" stroke-width="2.4"/><path d="M121 50 h18 M121 58 h14 M121 66 h18" stroke="#3b5b8c" stroke-width="2.4" stroke-linecap="round"/>
    <rect x="106" y="106" width="48" height="22" rx="11" fill="#fffaf0" stroke="#1c1f1c" stroke-width="2.4"/><text x="130" y="122" text-anchor="middle" font-family="Anuphan" font-weight="700" font-size="14" fill="#c8372d">${esc(String(who || '?').replace(/^[เแโใไ]+/, '').slice(0, 1))}</text>
    <rect x="54" y="106" width="32" height="22" rx="11" fill="#e9dcc5" stroke="#1c1f1c" stroke-width="2"/><rect x="174" y="106" width="32" height="22" rx="11" fill="#e9dcc5" stroke="#1c1f1c" stroke-width="2"/>
    <path d="M20 136 H240" stroke="#1c1f1c" stroke-width="3" stroke-linecap="round"/></svg>`,
  /* สลิปซีดข้างนาฬิกาทรายที่ทรายหมดแล้ว */
  gone: () => `<svg viewBox="0 0 260 150" width="240" aria-hidden="true">
    <g transform="rotate(-6 100 76)"><rect x="56" y="18" width="92" height="118" rx="8" fill="#f3efe6" stroke="#1c1f1c" stroke-width="3"/><rect x="59" y="21" width="86" height="18" fill="#c7cbd3"/><path d="M70 60 h64 M70 74 h48 M70 98 h60" stroke="#c7cbd3" stroke-width="5" stroke-linecap="round"/></g>
    <g transform="translate(182 30)"><rect x="-26" y="0" width="52" height="8" rx="3" fill="#8a5a2b" stroke="#1c1f1c" stroke-width="2.4"/><rect x="-26" y="92" width="52" height="8" rx="3" fill="#8a5a2b" stroke="#1c1f1c" stroke-width="2.4"/>
      <path d="M-18 8 C-18 34 -2 40 -2 50 C-2 60 -18 66 -18 92 H18 C18 66 2 60 2 50 C2 40 18 34 18 8z" fill="#eaf4fb" stroke="#1c1f1c" stroke-width="2.6"/><path d="M-15 92 C-12 80 -4 76 0 76 C4 76 12 80 15 92z" fill="#e7b44c"/></g>
    <path d="M20 140 H240" stroke="#1c1f1c" stroke-width="3" stroke-linecap="round"/></svg>`,
  /* สลิปที่ประทับตราเขียวแล้ว */
  done: () => `<svg viewBox="0 0 260 150" width="240" aria-hidden="true">
    <g transform="rotate(4 130 76)"><rect x="82" y="16" width="96" height="122" rx="8" fill="#fbfcfe" stroke="#1c1f1c" stroke-width="3"/><rect x="85" y="19" width="90" height="20" fill="#3b5b8c"/><path d="M96 60 h68 M96 74 h50 M96 116 h40" stroke="#c3c9d2" stroke-width="5" stroke-linecap="round"/>
      <g transform="translate(140 96) rotate(-12)" opacity=".92"><rect x="-38" y="-17" width="76" height="34" rx="8" fill="none" stroke="#23955a" stroke-width="3.4"/><text x="0" y="6" text-anchor="middle" font-family="Anuphan" font-weight="700" font-size="15" fill="#23955a">เลือกแล้ว</text></g></g>
    <path d="M20 140 H240" stroke="#1c1f1c" stroke-width="3" stroke-linecap="round"/></svg>`
};
async function openSlipQ(sq, to) {
  try { const d = await call('hk_slipq', { sq }); show({ name: 'slipq', sq, d, pick: Number(to) || 0 }, true); }
  catch (e) { errPage(e); }
}
function drawSlipQ() {
  const v = view, d = v.d, A = $('#app');
  $('#ttl').textContent = 'สลิปนี้โอนให้ใคร';
  $('#foot').classList.add('hide');
  const home = `<button type="button" class="btn" id="sqHome">กลับหน้าแรกของกลุ่ม</button>`;
  const page = (art, h, p, btn) => `<div class="sec sq-pg">${art}<h1 class="sq-h">${h}</h1><p class="sq-p">${p}</p>${btn || ''}</div>`;
  if (v.res) {   // หลังยืนยันแล้ว
    const r = v.res, payer = esc(r.payer || d.payers[r.to] || '');
    const t = { paid: ['✅ แมวตรวจสลิปแล้ว ติ๊กจ่ายให้เรียบร้อย', 'บิลของ ' + payer + ' ขึ้นว่าจ่ายแล้ว ถ้าเงินไม่เข้า ' + payer + ' ยกเลิกได้'],
      part: ['💸 จ่ายไปบางส่วนแล้ว', 'ยังขาดอีก ' + baht(r.leftS || 0) + ' โอนเพิ่มแล้วส่งสลิปมาได้เลย'],
      over: ['🪙 จ่ายครบแล้ว โอนเกินมา ' + baht(r.overS || 0), 'เลือกได้ในกลุ่มว่าจะขอคืน เก็บไว้หักบิลหน้า หรือไม่ต้องคืน'],
      told: ['🧾 แจ้งจ่ายให้แล้ว', (r.why ? 'แมวตรวจสลิปไม่ผ่าน (' + esc(r.why) + ') · ' : '') + 'รอ ' + payer + ' เช็กเงินเข้าแล้วกดยืนยัน'],
      none: ['ไม่มีบิลที่ยังค้าง ' + payer + ' แล้ว', 'อาจจ่ายครบไปแล้ว ดูยอดของฉันที่หน้าแรกได้'] }[r.res] || ['บันทึกแล้ว', ''];
    A.innerHTML = page(SQ_ART.done(), t[0], t[1], home);
  } else if (d.st === 'notyou') {
    A.innerHTML = page(SQ_ART.notyou(d.who), 'ปุ่มนี้สำหรับ ' + esc(d.who), 'สลิป ' + baht(d.amt) + ' ใบนี้ ' + esc(d.who) + ' เป็นคนส่ง จึงให้ ' + esc(d.who) + ' เลือกเองว่าโอนให้ใคร · คุณไม่ต้องทำอะไร', home);
  } else if (d.st === 'gone') {
    A.innerHTML = page(SQ_ART.gone(), 'สลิปนี้หมดเวลาแล้ว', 'เลือกผู้รับได้ภายใน 3 วันหลังส่งรูป · ถ้ายังไม่ได้แจ้งจ่าย ส่งรูปสลิปใหม่ในกลุ่มได้เลย', home);
  } else if (d.st === 'done') {
    A.innerHTML = page(SQ_ART.done(), 'สลิปนี้เลือกแล้ว', 'โอนให้ ' + esc(d.payers[d.to] || '') + ' · ดูสถานะได้ที่หน้าแรก', home);
  } else {
    A.innerHTML = `<div class="sec sq-me">
        <div class="sq-amt"><span class="lbl">สลิปที่ส่งในกลุ่ม</span><b class="num">${baht(d.amt)}</b></div>
        ${d.thumb ? `<img class="sq-img" alt="รูปสลิปที่ส่ง" src="data:image/jpeg;base64,${d.thumb}">` : ''}
      </div>
      <div class="sec sq-box"><div class="sec-h" style="padding:0 0 6px">โอนให้ใคร</div>
        <div class="sq-list" role="radiogroup" aria-label="โอนให้ใคร">${d.payers.map((n, i) => `<button type="button" class="item row-btn sq-opt${i === v.pick ? ' on' : ''}" role="radio" aria-checked="${i === v.pick}" data-i="${i}">${avatar(n)}<b>${esc(n)}</b><span class="sq-dot" aria-hidden="true"></span></button>`).join('')}</div>
        <p class="sq-note">แมวจะตรวจสลิปกับบิลที่คุณค้างคนนี้ ผ่านแล้วติ๊กจ่ายให้และแจ้งในกลุ่มเอง</p></div>`;
    foot(`<button type="button" class="btn ink big" id="sqGo">ยืนยัน โอนให้ ${esc(d.payers[v.pick] || '')}</button>`);
    A.querySelectorAll('.sq-opt').forEach(b => b.onclick = () => { v.pick = Number(b.dataset.i); drawSlipQ(); });
    $('#sqGo').onclick = async e => {
      const btn = e.currentTarget; busy(btn, true);
      try {
        const r = await call('hk_slipq_to', { sq: v.sq, to: v.pick, inChat: inChat() });
        if (r.msgs && r.msgs.length) postToChat(r.msgs).catch(() => {});
        if (/paid|over/.test(r.res)) fxBurst(btn, 14);
        v.res = r; loadHome().catch(() => {}); drawSlipQ();
      } catch (er) { busy(btn, false); toast(er.message); }
    };
  }
  const h = $('#sqHome'); if (h) h.onclick = () => { const u = new URL(location.href); ['sq', 'to'].forEach(k => u.searchParams.delete(k)); history.replaceState(null, '', u.href); show('home', true); };
}

/* ===================== ยอดของฉัน ===================== */
/** หน้าแรก: ทางลัดย่อเป็นไอคอนแถวเดียว (เดิมเป็นแถวยาวทีละอัน ดัน "ต้องจ่าย" ลงไปไกล) */
/** 📌 รอคุณ: สิ่งที่ต้องทำตอนนี้ รวมไว้บนสุด แตะแล้วไปทำได้ทันที (เจ้าของสั่ง 21 ธ.ค. 2569) */
function todoBox() {
  const t = [], cf = (home.get || []).filter(x => x.toldN), pay = (home.owe || []).filter(x => x.st === 'wait');
  const nCf = cf.reduce((a, x) => a + x.toldN, 0), sPay = pay.reduce((a, x) => a + x.dueS, 0);
  if (nCf) t.push(['cf', '✅', `ยืนยันว่าได้เงิน ${nCf} คน`, cf.length === 1 ? cf[0].title : `${cf.length} บิล · เช็กยอดในแอปธนาคารแล้วกดยืนยัน`]);
  if (pay.length) t.push(['pay', '💸', `จ่าย ${baht(sPay)}`, pay.length === 1 ? 'ให้ ' + pay[0].payer + ' · ' + pay[0].title : pay.length + ' บิล']);
  const fp = (home.fr || {}).pend; if (fp) t.push(['frp', '📨', 'ยืนยันยอดค้างจากเพื่อน', fp + ' รายการ · ถูกต้องแล้วยอดขึ้นตรงกันทั้งสองฝั่ง']);
  const eo = eatLive().find(e => !e.mine && e.st === 'open'); if (eo) t.push(['eat', eo.kind === 'go' ? '🧭' : '🍜', (eo.mode === 'spin' ? 'ช่วยเสนอก่อนสุ่ม: ' : 'โหวต: ') + eo.title, eo.v ? eo.v + ' คนเลือกแล้ว · แตะเข้าร่วม' : 'ยังไม่มีใครเลือก · แตะเข้าร่วม']);
  if (home.me && !(home.me.snd || []).length) t.push(['name', '✍️', 'ใส่ชื่อจริงตามบัญชีธนาคาร', 'ครั้งเดียว แมวตรวจสลิปให้อัตโนมัติ']);
  if (!t.length) return '';
  return `<div class="sec list todo"><div class="sec-h">รอคุณ<span class="cnt">${t.length}</span></div>${t.map(x => `<button class="row-btn item" type="button" data-todo="${x[0]}"><span class="todo-ic" aria-hidden="true">${x[1]}</span><div class="mid"><div class="nm">${esc(x[2])}</div><div class="lbl">${esc(x[3])}</div></div><span class="chev" aria-hidden="true">›</span></button>`).join('')}</div>`;
}
function todoGo(k) {
  const cf = (home.get || []).filter(x => x.toldN), pay = (home.owe || []).filter(x => x.st === 'wait');
  if (k === 'name') return nameForm();
  if (k === 'frp') return openFriends();
  if (k === 'eat') { const eo = eatLive().find(e => !e.mine && e.st === 'open'); return eo ? show({ name: 'eat', id: eo.id }) : eatGo(); }
  const list = k === 'cf' ? cf : pay;
  if (list.length === 1) return openBill(list[0].id);
  const fd = $('#oweFold'); if (k === 'pay' && fd) fd.open = true;
  const sec = [...document.querySelectorAll('#app .sec-h')].find(h => h.textContent.indexOf(k === 'cf' ? 'รอรับคืน' : 'ต้องจ่าย') === 0);
  if (sec) { sec.parentElement.scrollIntoView({ behavior: 'smooth', block: 'start' }); sec.parentElement.classList.add('flash'); setTimeout(() => sec.parentElement.classList.remove('flash'), 1400); }
}
/* 🍜 ทางลัดกินไหนดีในหน้าแรก (home.eat จาก eatOpen_ · BACKEND 88) */
function eatLive() { return (home.eat || []).filter(e => e.st !== 'done'); }
function eatSub() { const o = eatLive()[0], d = (home.eat || []).find(e => e.st === 'done'); return o ? (o.st === 'due' ? 'หมดเวลา · ดูผล' : (o.mode === 'spin' ? 'รอสุ่ม' : 'โหวตอยู่') + ' · ' + o.v + ' คน') : d && d.win ? 'ได้ ' + d.win : 'โหวต · สุ่ม'; }
function eatGo() { const o = eatLive()[0] || (home.eat || [])[0]; show(o ? { name: 'eat', id: o.id } : { name: 'eat', id: 'new', k: 'type' }); }
function quickTiles() {
  const f = home.fr || {}, fr = f.req ? '🤝 ' + f.req + ' คำขอ' : f.pend ? '📨 ' + f.pend : f.wait ? 'รอยืนยัน ' + f.wait : f.getS || f.oweS ? baht((f.getS || 0) - (f.oweS || 0)) : f.n ? f.n + ' คน' : 'ชวนเพื่อน';
  const t = (id, ic, nm, sub, dot) => `<button type="button" class="qt qt-${id}" id="${id}"><span class="qi" aria-hidden="true">${ICO(IC[ic], 22)}</span><b>${nm}</b><small>${esc(sub)}</small>${dot ? '<i class="qd" aria-label="มีเรื่องใหม่"></i>' : ''}</button>`;
  return `<div class="qtiles">${t('frGo', 'friends', 'เพื่อน', fr, f.req || f.pend || f.wait)}${home.group ? t('gSum', 'chart', 'สรุปกลุ่ม', 'เดือนนี้') : ''}${home.group ? t('eatGo', 'bowl', 'กินไหน<br>ไปไหน', eatSub(), eatLive().some(e => !e.mine && e.st === 'open')) : ''}${t('appGo', 'book', 'แอปแมวกวัก', 'จดเงิน · การ์ดแมว')}</div>`;
}
/* 🪙 เงินที่โอนเกิน: คนโอนเกินเลือก ขอคืน / เก็บไว้หักบิลหน้า / ไม่ต้องคืน · ขอคืน = คนได้เงินโอนคืนแล้วกดแจ้ง → คนโอนเกินกดได้คืน */
function overLine(x) {
  if (x.mine) return x.st === 'ask' ? 'โอนเกินให้ ' + x.with + ' · เลือกว่าจะเอาไงดี' : x.st === 'keep' ? '🐷 เก็บไว้กับ ' + x.with + ' หักบิลหน้า' : x.rst === 'told' ? x.with + ' แจ้งว่าโอนคืนแล้ว · เช็กแล้วกดได้คืน' : 'รอ ' + x.with + ' โอนคืน';
  return x.st === 'ask' ? x.with + ' โอนเกินมา · รอเขาเลือก' : x.st === 'keep' ? '🐷 เก็บเงินของ ' + x.with + ' ไว้หักบิลหน้า' : x.rst === 'told' ? 'แจ้งโอนคืน ' + x.with + ' แล้ว · รอเขายืนยัน' : '💸 ต้องโอนคืน ' + x.with;
}
async function overAct(b, k, op, redraw) {
  const ask = { gift: 'ไม่ต้องให้ ' + b.payer + ' คืนเงินส่วนเกินใช่ไหม?', sent: 'โอนคืนให้เขาแล้วใช่ไหม?', got: 'ได้เงินคืนเข้าบัญชีแล้วใช่ไหม?' }[op];
  if (ask && !(await askOk(ask))) return;
  try { const d = await call('hk_over', { b: b.id, k: k, op: op }); view.bill = d.bill; if (d.msg || d.text) postToChat(d.msg || { type: 'text', text: d.text }).catch(() => {}); toast({ refund: 'ขอเงินคืนแล้ว', keep: 'เก็บไว้หักบิลหน้าแล้ว', gift: 'บันทึกว่าไม่ต้องคืนแล้ว', sent: 'แจ้งว่าโอนคืนแล้ว', got: 'เรียบร้อย ได้เงินคืนแล้ว' }[op] || 'บันทึกแล้ว'); loadHome().catch(() => {}); redraw(); } catch (e) { toast(e.message); }
}
function drawHome() {
  $('#ttl').textContent = home.group && home.group.name ? 'หารกัน · ' + home.group.name : 'หารกัน';
  const due = home.owe.reduce((s, x) => s + x.dueS, 0), get = home.get.reduce((s, x) => s + x.leftS, 0);
  const oweRows = home.owe.map(x => `<button class="row-btn item" type="button" data-bill="${esc(x.id)}">
      ${avatar(x.payer)}<div class="mid"><div class="nm">${esc(x.title)}</div><div class="lbl">จ่ายให้ ${esc(x.payer)} · ${esc([x.group, thDate(x.date)].filter(Boolean).join(' · '))}${x.partS && x.st === 'wait' ? ' · 💸 จ่ายมาแล้ว ' + baht(x.partS) : ''}</div></div>
      ${x.st === 'wait' ? `<div class="amt">${baht(x.dueS)}</div>` : `<span class="pill ${x.st === 'ok' ? 'ok' : 'soft'}">${x.st === 'ok' ? 'ได้รับแล้ว' : 'แจ้งจ่ายแล้ว'}</span>`}</button>`).join('');
  const getL = home.get.filter(x => x.n || x.leftS), getN = getL.length;   // 0/0 (ไม่มีใครต้องจ่าย เช่น กองกลางที่ยังไม่มีคนลง) ไม่ขึ้น · กองกลางอยู่กล่องกองกลางแล้ว
  const getRows = getL.map(x => `<button class="row-btn item" type="button" data-bill="${esc(x.id)}">
      <span class="ring" style="--p:${x.n ? Math.round(x.okN / x.n * 100) : 100}" aria-hidden="true"><b>${x.okN}/${x.n}</b></span><div class="mid"><div class="nm">${esc(x.title)}</div><div class="lbl">${esc([x.group, thDate(x.date)].filter(Boolean).join(' · '))}<span class="sr"> · ได้แล้ว ${x.okN}/${x.n}</span>${x.toldN ? ' · แจ้งโอน ' + x.toldN + ' คน' : ''}</div></div>
      ${x.leftS ? `<div class="amt">${baht(x.leftS)}</div>` : '<span class="pill ok">ครบแล้ว</span>'}</button>`).join('');
  // กล่อง "รอคุณ" บอกยอดต้องจ่ายแล้ว = พับรายการต้องจ่ายไว้ (แตะ "จ่าย ฿…" ในกล่องรอคุณ = กางให้)
  const oweFold = home.owe.length > 0 && home.owe.some(x => x.st === 'wait') && /data-todo="pay"/.test(todoBox());
  $('#app').innerHTML = `
    <h1>ยอดของฉัน</h1>
    <div class="hero">
      <div class="sec"><div class="lbl hl">ต้องจ่าย<span class="hi out">${ICO(IC.out, 16)}</span></div><div class="big">${baht(due)}</div><div class="lbl">${home.owe.filter(x => x.st === 'wait').length} บิล</div></div>
      <div class="dark"><div class="lbl hl">รอรับคืน<span class="hi in">${ICO(IC.in, 16)}</span></div><div class="big">${baht(get)}</div><div class="lbl">${home.get.filter(x => x.leftS).length} บิล · ฉันจ่ายก่อน</div></div>
    </div>
    ${todoBox()}
    ${(home.unclaimed || []).length ? `<div class="sec list"><div class="sec-h">✋ ชื่อในบิลที่ยังไม่มีเจ้าของ</div><div class="lbl" style="padding:2px 16px 8px">คนจ่ายก่อนพิมพ์ชื่อไว้ ถ้าเป็นคุณ กด "นี่คือฉัน" ยอดจะย้ายมาเป็นของคุณ</div>${home.unclaimed.map((x, i) => `<div class="item"><div class="mid"><div class="nm">${esc(x.name)} · ${baht(x.amtS)}</div><div class="lbl">${esc(x.title)} · ${esc(x.payer)}จ่ายก่อน${x.date ? ' · ' + thDate(x.date) : ''}</div></div><button type="button" class="btn sm" data-claim="${i}">นี่คือฉัน</button></div>`).join('')}</div>` : ''}
    ${oweFold ? `<details class="sec list fold" id="oweFold"><summary class="sec-h">ต้องจ่าย<span class="cnt">${home.owe.length}</span><span class="fold-s">${baht(due)} · ดูรายการ</span></summary>${oweRows}</details>` : `<div class="sec list"><div class="sec-h">ต้องจ่าย${home.owe.length ? `<span class="cnt">${home.owe.length}</span>` : ''}</div>${oweRows || '<div class="empty">ไม่มียอดที่ต้องจ่าย</div>'}</div>`}
    <div class="sec list"><div class="sec-h">รอรับคืน (ฉันจ่ายก่อน)${getN ? `<span class="cnt">${getN}</span>` : ''}</div>${getRows || '<div class="empty">ยังไม่มีบิลที่คุณจ่ายก่อน</div>'}</div>
    ${(home.over || []).length ? `<div class="sec list"><div class="sec-h">🪙 เงินที่โอนเกิน</div>${home.over.map(x => `<button class="row-btn item" type="button" data-bill="${esc(x.id)}"><div class="mid"><div class="nm">${esc(overLine(x))}</div><div class="lbl">${esc(x.title)}</div></div><div class="amt">${baht(x.st === 'keep' ? x.creditS : x.s)}</div></button>`).join('')}</div>` : ''}
    ${netBlock()}
    ${quickTiles()}
    ${home.badge && home.badge.n ? `<div class="sec" style="padding:12px 14px;display:flex;gap:12px;align-items:center">${tierPic(home.badge.tier, 64) || `<img src="${home.badge.tier && home.badge.tier.img ? home.badge.tier.img : home.badge.first ? 'jod-gold.png?v=261' : 'jod.png?v=261'}" alt="" width="56" height="56">`}<div class="mid"><div class="nm" style="font-weight:600">🏅 เหรียญของฉันในกลุ่มนี้ ${home.badge.s ? esc(home.badge.s) : ''}</div>${home.badge.tier ? `<div class="nm" style="font-size:14px">${esc(home.badge.tier.e + ' ' + home.badge.tier.name)}</div>` : ''}<div class="lbl">ที่ 1 × ${home.badge.first} · จ่ายเฉลี่ย ${fmtDur(home.badge.avg)} · จ่ายไวติดกัน ${home.badge.streak} บิล</div><div class="lbl" style="font-size:11.5px">${esc(home.badgeHelp || '')}</div></div></div>` : ''}
    ${(home.recs || []).length ? `<div class="sec list"><div class="sec-h">🔁 บิลประจำเดือนในกลุ่มนี้</div>${home.recs.map(x => { const c = catOf(x.cat); return `<div class="item"><span class="pl-ic" aria-hidden="true">${c ? c[1] : '🔁'}</span><div class="mid"><div class="nm">${esc(x.title)}${x.on ? '' : ' <span class="pill soft">หยุดไว้</span>'}</div><div class="lbl">ทุกวันที่ ${x.day} · ${x.totalS == null ? 'ซ่อนยอดรวม' : baht(x.totalS)} · ${x.n} คน · ${esc(x.payer)}จ่ายก่อน</div></div>${x.mine ? `<button type="button" class="btn sm" data-rec="${esc(x.id)}">จัดการ</button>` : ''}</div>`; }).join('')}</div>` : ''}
    ${home.group ? `<div class="sec list"><div class="sec-h">🏦 กองกลางในกลุ่มนี้</div>${(home.pools || []).map(x => `<button class="row-btn item" type="button" data-pool="${esc(x.id)}"><div class="mid"><div class="nm">${esc(x.name)}${x.status === 'closed' ? ' <span class="pill soft">ปิดแล้ว</span>' : ''}</div><div class="lbl">${esc(x.holder)}ถือกอง${x.myBalS ? ' · ของฉัน' + (x.myBalS > 0 ? 'เหลือ ' : 'ใช้เกิน ') + baht(Math.abs(x.myBalS)) : ''}</div></div><div class="amt">${baht(x.leftS)}</div></button>`).join('') || '<div class="empty">ยังไม่มีกองกลาง</div>'}<button class="row-btn item" type="button" id="newPool"><span class="lnk" style="padding:0">+ สร้างกองกลาง (ทุกคนลงเงินก่อน แล้วจ่ายจากกอง)</span></button></div>` : ''}
    ${home.me.ppSet || home.me.qr || home.me.qrImg || home.me.bank ? '' : `<button class="row-btn sec item" type="button" id="setPay"><div class="mid"><div class="nm">ตั้งช่องทางรับเงิน</div><div class="lbl">อัปรูป QR ใส่พร้อมเพย์ หรือเลขบัญชีธนาคาร เพื่อนจะได้จ่ายง่าย</div></div><span class="lnk">ตั้งเลย</span></button>`}`;
  $('#app').querySelectorAll('[data-bill]').forEach(b => b.onclick = () => openBill(b.dataset.bill));
  $('#app').querySelectorAll('[data-claim]').forEach(btn => btn.onclick = async () => {
    const x = home.unclaimed[+btn.dataset.claim];
    if (!x || !(await askOk(`ยืนยันว่า "${x.name}" ในบิล ${x.title} คือคุณ\nยอด ${baht(x.amtS)} จะย้ายมาอยู่ในยอดที่คุณต้องจ่าย`))) return;
    btn.disabled = true;
    try { const r = await call('hk_claim', { b: x.b, k: x.k }); home = r.home; toast(r.claimed); drawHome(); }
    catch (e) { btn.disabled = false; toast(e.message); }
  });
  $('#app').querySelectorAll('[data-todo]').forEach(b => b.onclick = () => todoGo(b.dataset.todo));
  $('#app').querySelectorAll('[data-pool]').forEach(b => b.onclick = () => openPool(b.dataset.pool));
  const gs = $('#gSum'); if (gs) gs.onclick = () => openGsum();
  $('#app').querySelectorAll('[data-rec]').forEach(b => b.onclick = () => recMenu((home.recs || []).find(x => x.id === b.dataset.rec)));
  $('#app').querySelectorAll('[data-net]').forEach(b => b.onclick = () => show({ name: 'net', x: (home.net || []).find(x => x.uid === b.dataset.net) }));
  const np = $('#newPool'); if (np) np.onclick = () => { ps = { name: '', each: '', my: '', equal: true, people: ((home.group && home.group.members) || []).map(m => ({ uid: m.uid, name: m.name, on: false, inS: '' })) }; show({ name: 'poolNew' }); };
  const sp = $('#setPay'); if (sp) sp.onclick = () => openMe();
  const fe = $('#frGo'); if (fe) fe.onclick = () => openFriends();
  const ag = $('#appGo'); if (ag) ag.onclick = () => openApp('money.html');
  foot(home.group ? '<button class="btn ink" type="button" id="newBill">สร้างบิลใหม่ (ฉันจ่ายก่อน)</button>' : '<div class="lbl" style="text-align:center">สร้างบิลได้จากในกลุ่ม: พิมพ์ หาร แล้วกดสร้างบิลใหม่</div>');
  const eg = $('#eatGo'); if (eg) eg.onclick = eatGo;
  const nb = $('#newBill'); if (nb) { nb.onclick = () => openCreate(); nb.setAttribute('aria-label', 'สร้างบิลใหม่ (ฉันจ่ายก่อน)'); nb.innerHTML = '<span class="fab-p" aria-hidden="true">＋</span><span class="fab-t">สร้างบิลใหม่ (ฉันจ่ายก่อน)</span>'; $('#foot').classList.add('fab'); }
  $('#app').insertAdjacentHTML('beforeend', fbLink());
  fbNewsBanner();
  introOnce();
  countUp($('#app'));
}
/** 👋 เปิดเว็บครั้งแรก: แนะนำ 3 แผ่น (หาร · จ่าย · ทวงให้เอง) แล้วไม่ขึ้นอีก */
function introOnce() {
  try { if (localStorage.getItem('hk:intro') || document.querySelector('.hk-intro')) { acctAskOnce(); return; } } catch (e) { return; }
  const S = [['🧾', 'หารบิลในกลุ่ม', 'ใครจ่ายก่อนกด "สร้างบิล" ถ่ายใบเสร็จให้แมวกวักอ่าน แล้วเลือกวิธีหาร เท่ากัน / ตามชั่วโมง / ตามเมนู'],
    ['💸', 'จ่ายง่าย ไม่ต้องจำเลขบัญชี', 'แตะบิลที่ต้องจ่าย สแกน QR หรือคัดลอกยอด แนบสลิปแล้วแมวกวักตรวจให้เอง'],
    ['🐱', 'ไม่ต้องทวงเอง', 'แมวกวักเตือนในกลุ่มให้ตามรอบ จ่ายไวได้เหรียญทอง จ่ายช้าแมวจะโกรธ 😾']];
  let i = 0;
  const d = document.createElement('div'); d.className = 'hk-intro'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'แนะนำการใช้งาน');
  const paint = () => { const x = S[i]; d.innerHTML = `<div class="hk-in"><div class="hk-ic" aria-hidden="true">${x[0]}</div><h2>${x[1]}</h2><p>${x[2]}</p>
    <div class="hk-dots">${S.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>
    <div class="row2"><button type="button" class="btn" data-skip>ข้าม</button><button type="button" class="btn ink" data-next>${i < S.length - 1 ? 'ต่อไป' : 'เริ่มใช้เลย'}</button></div></div>`;
    d.querySelector('[data-skip]').onclick = done; d.querySelector('[data-next]').onclick = () => { if (i < S.length - 1) { i++; paint(); } else done(); }; };
  const done = () => { try { localStorage.setItem('hk:intro', '1'); } catch (e) {} d.remove(); setTimeout(acctAskOnce, 350); };
  paint(); document.body.appendChild(d);
}

/* 🧾 เข้าครั้งแรก: ชวนใส่ชื่อบัญชี (เรื่องที่ผู้ใช้แจ้ง · เจ้าของสั่ง 14 ธ.ค. 2569) · ถามครั้งเดียวต่อเครื่อง (LS hk:acctAsk) ไม่ถามถ้าใส่ครบแล้ว */
function acctAskOnce() {
  const m = home && home.me;
  if (!m || !home.group || document.querySelector('dialog[open], .hk-intro') || view.name !== 'home') return;
  try { if (localStorage.getItem('hk:acctAsk')) return; } catch (e) { return; }
  const needRecv = !m.holder && !(m.bank && m.bank.holder), needSnd = !(m.snd || []).length;
  if (!needRecv && !needSnd) return;
  try { localStorage.setItem('hk:acctAsk', '1'); } catch (e) {}
  nameForm();
}
/** 🧾 แผ่นเล็ก: ชื่อจริงตามบัญชีธนาคาร = ข้อมูลเดียวที่แมวใช้ตรวจสลิป (ทั้งตอนเราโอน และตอนเพื่อนโอนให้เรา)
   กรอกน้อยที่สุด: ชื่อ + นามสกุลภาษาไทย · อังกฤษซ่อนไว้ เปิดเฉพาะคนที่สลิปขึ้นชื่ออังกฤษ (เจ้าของสั่ง 21 ธ.ค. 2569) */
function nameForm(done) {
  const m = (home && home.me) || {};
  const sp = t => { const i = String(t || '').indexOf(' '); return i < 0 ? [t || '', ''] : [t.slice(0, i), t.slice(i + 1)]; };
  const th = sp((m.snd || [])[0] || m.holder || ''), en = sp((m.snd || [])[1]), lock = m.sndNext;
  const inp = (id, ph, v, lang) => `<input id="${id}" type="text" maxlength="30" lang="${lang}" ${lang === 'en' ? 'autocapitalize="words"' : ''} placeholder="${ph}" value="${esc(v)}" ${lock ? 'readonly' : ''} style="flex:1;min-width:0;min-height:44px">`;
  dlg(`<div style="text-align:center">${window.MKCat ? MKCat.html('detective', { small: true, calm: true }) : ''}</div>
    <h1 style="font-size:18px;text-align:center">ชื่อจริงตามบัญชีธนาคาร</h1>
    <div class="lbl" style="text-align:center;line-height:1.5">ใส่ครั้งเดียว แมวตรวจสลิปให้อัตโนมัติ ทั้งตอนคุณโอน และตอนเพื่อนโอนให้คุณ</div>
    <div style="display:flex;gap:8px;margin-top:10px">${inp('nfF', 'ชื่อ', th[0], 'th')}${inp('nfL', 'นามสกุล', th[1], 'th')}</div>
    <div id="nfEn" ${en[0] ? '' : 'hidden'} style="margin-top:8px"><div class="lbl">ชื่อภาษาอังกฤษ (ถ้าสลิปธนาคารของคุณขึ้นเป็นอังกฤษ)</div><div style="display:flex;gap:8px">${inp('nfEF', 'First name', en[0], 'en')}${inp('nfEL', 'Last name', en[1], 'en')}</div></div>
    ${en[0] ? '' : `<button type="button" class="lnk" id="nfEnBtn" style="min-height:40px;align-self:center">+ สลิปของฉันขึ้นชื่อภาษาอังกฤษ</button>`}
    ${lock ? `<div class="lbl" style="text-align:center">แก้ได้อีกครั้งวันที่ ${esc(lock)}</div>` : ''}
    <div class="row2"><button class="btn" type="button" id="nfNo">${lock ? 'ปิด' : 'ไว้ทีหลัง'}</button>${lock ? '' : '<button class="btn ink" type="button" id="nfGo">บันทึก</button>'}</div>`, d => {
    d.querySelectorAll('.say').forEach(x => x.remove());
    const eb = $('#nfEnBtn'); if (eb) eb.onclick = () => { $('#nfEn').hidden = false; eb.remove(); $('#nfEF').focus(); };
    $('#nfNo').onclick = () => d.close();
    const go = $('#nfGo'); if (go) go.onclick = async () => {
      const v = id => ($('#' + id) ? $('#' + id).value : '').trim().replace(/\s+/g, ' ');
      const snd = { thF: v('nfF'), thL: v('nfL'), enF: v('nfEF'), enL: v('nfEL') };
      if (!snd.thF && !snd.enF) return toast('ใส่ชื่อก่อนครับ');
      const p = { snd: snd, inChat: inChat() };
      if (!m.holder && snd.thF && snd.thL) p.holder = snd.thF + ' ' + snd.thL;   // ชื่อบัญชีรับเงิน = ชื่อเดียวกัน (ยังไม่เคยใส่)
      busy(go, true);
      try {
        const res = await call('hk_me_set', p); home.me = res.me; d.close();
        const rc = res.me.rechk || [], okN = rc.filter(x => x.ok).length;
        rc.forEach(x => { if (x.msg) postToChat(x.msg).catch(() => {}); });
        toast(okN ? '✓ บันทึกแล้ว · แมวตรวจสลิปผ่าน ติ๊กจ่ายให้ ' + okN + ' บิล' : '✓ บันทึกแล้ว แมวจะตรวจสลิปให้อัตโนมัติ');
        if (okN) fxBurst(document.body, 16);
        if (view.bill && view.bill.id) { try { const d2 = await call('hk_bill', { b: view.bill.id }); view.bill = d2.bill; } catch (e) {} }
        loadHome().catch(() => {}); draw(); done && done();
      } catch (e) { toast(e.message); busy(go, false); }
    };
  });
}

/* ---------- 🔁 บิลประจำเดือน + 📊 สรุปกลุ่ม ---------- */
function recMenu(x) {
  if (!x) return;
  dlg(`<h1 style="font-size:18px">🔁 ${esc(x.title)}</h1><div class="lbl">ทุกวันที่ ${x.day} ของเดือน · ${baht(x.totalS)}</div>
    <label class="field"><span class="lbl">วันที่สร้างบิล (1–28)</span><input id="rDay" class="num" type="number" min="1" max="28" value="${x.day}"></label>
    <button type="button" class="btn ink" id="rSave">บันทึกวันที่</button>
    <button type="button" class="btn" id="rOn">${x.on ? 'หยุดไว้ก่อน' : 'เปิดใช้อีกครั้ง'}</button>
    <button type="button" class="btn" id="rDel" style="color:var(--bad)">ลบบิลประจำเดือนนี้</button>
    <button type="button" class="btn" id="rX">ปิด</button>`, d => {
    const go = async body => { try { const r = await call('hk_rec_set', Object.assign({ id: x.id }, body)); home.recs = r.recs; d.close(); toast('บันทึกแล้ว'); drawHome(); } catch (e) { toast(e.message); } };
    $('#rX').onclick = () => d.close();
    $('#rSave').onclick = () => go({ day: Number($('#rDay').value) || x.day });
    $('#rOn').onclick = () => go({ on: !x.on });
    $('#rDel').onclick = async () => { if ((await askOk('ลบ ' + x.title + '? บิลที่สร้างไปแล้วยังอยู่'))) go({ del: true }); };
  });
}
const TH_MON = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
const ymOf = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
async function openGsum(ym) {
  $('#app').innerHTML = loader('c', true);
  try { const d = await call('hk_gsum', { ym: ym || ymOf(new Date()) }); if (view && view.name === 'gsum') { view.sum = d.sum; view.hall = d.hall; view.set = d.set; draw(); } else show({ name: 'gsum', sum: d.sum, hall: d.hall, set: d.set }); }
  catch (e) { toast(e.message); draw(); }
}
function drawGsum() {
  const m = view.sum, [y, mo] = m.ym.split('-').map(Number);
  $('#ttl').textContent = 'สรุปกลุ่ม';
  const bar = (label, v, max, ic) => `<div class="pl-bar"><div class="pl-bl"><span>${ic ? ic + ' ' : ''}${esc(label)}</span><span class="num">${baht(v)}</span></div><div class="pl-tr"><i style="width:${max ? Math.max(3, Math.round(v * 100 / max)) : 0}%"></i></div></div>`;
  const cMax = Math.max(0, ...m.cats.map(x => x[1])), pMax = Math.max(0, ...m.payers.map(x => x[1])), dMax = Math.max(0, ...m.days.map(x => x[1]));
  const now = ymOf(new Date());
  $('#app').innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between"><button type="button" class="btn sm" id="gPrev" aria-label="เดือนก่อน">‹</button><h1 style="margin:0">${TH_MON[mo - 1]} ${y + 543}</h1><button type="button" class="btn sm" id="gNext" aria-label="เดือนถัดไป" ${m.ym >= now ? 'disabled' : ''}>›</button></div>
    <div class="hero">
      <div class="sec"><div class="lbl">กลุ่มใช้ไป</div><div class="big">${baht(m.totalS)}</div><div class="lbl">${m.n} บิล</div></div>
      <div class="dark"><div class="lbl">ยังค้างจ่ายกัน</div><div class="big">${baht(m.waitS)}</div><div class="lbl">${m.waitS ? 'ดูของตัวเองที่หน้าแรก' : 'จ่ายครบแล้ว 🎉'}</div></div>
    </div>
    ${m.n ? `<div class="sec pl-dash"><div class="sec-h" style="padding:0 0 4px">ใช้ไปกับอะไร</div>${m.cats.map(([k, v]) => { const c = catOf(k); return bar(c ? c[2] : 'อื่นๆ', v, cMax, c ? c[1] : '🧾'); }).join('')}</div>
    <div class="sec pl-dash"><div class="sec-h" style="padding:0 0 4px">ใครออกก่อน</div>${m.payers.map(([k, v]) => bar(k, v, pMax)).join('')}</div>
    ${m.days.length > 1 ? `<div class="sec pl-dash"><div class="sec-h" style="padding:0 0 4px">รายวัน</div>${m.days.map(([d, v]) => bar(thDate(d), v, dMax)).join('')}</div>` : ''}` : '<div class="sec"><div class="empty">เดือนนี้กลุ่มยังไม่มีบิล</div></div>'}
    <div class="lbl" style="padding:0 4px">ไม่รวมเงินลงกอง/เติมกอง · ยอดของแต่ละคนดูได้เฉพาะตัวเองที่หน้าแรก · พิมพ์ สรุปกลุ่ม ในแชทได้เหมือนกัน</div>`;
  const H = view.hall;
  if (H && (H.top.length || H.sleepy || H.fast)) $('#app').insertAdjacentHTML('beforeend', `<div class="sec list"><div class="sec-h">🏆 ทำเนียบแมวกวักของกลุ่ม</div>
    ${H.top.map((p, i) => `<div class="item"><span class="pl-ic" aria-hidden="true">${['👑', '🥈', '🥉'][i]}</span><div class="mid"><div class="nm">${esc(p.name)} ${p.badge ? `<span class="lbl">${esc(p.badge)}</span>` : ''}</div><div class="lbl">แมวทองคำ ${p.first} ครั้ง · จ่ายเฉลี่ย ${fmtDur(p.avg)}${p.tier ? ' · ' + esc(p.tier.e + ' ' + p.tier.name) : ''}</div></div></div>`).join('')}
    ${H.fast ? `<div class="item" style="background:color-mix(in srgb, #f7c948 18%, var(--card))">${tierPic(H.fast.tier, 52) || `<img src="${H.fast.tier && H.fast.tier.img || 'jod-flash.png?v=261'}" alt="" width="48" height="48">`}<div class="mid"><div class="nm">${esc(H.fast.tier ? H.fast.tier.e + ' ' + H.fast.tier.name : '⚡ แมวไว')}ประจำกลุ่ม · ${esc(H.fast.name)}</div><div class="lbl">จ่ายเฉลี่ย ${fmtDur(H.fast.avg)} (${H.fast.n} บิล)</div></div></div>` : ''}
    ${H.sleepy ? `<div class="item" style="background:color-mix(in srgb,#5aa9e6 16%,var(--card))">${tierPic(H.sleepy.tier, 52) || `<img src="${H.sleepy.tier && H.sleepy.tier.img || 'jod-sleep.png?v=261'}" alt="" width="48" height="48">`}<div class="mid"><div class="nm">${esc(H.sleepy.tier ? H.sleepy.tier.e + ' ' + H.sleepy.tier.name : '😴 แมวหลับ')}ประจำกลุ่ม · ${esc(H.sleepy.name)}</div><div class="lbl">จ่ายเฉลี่ย ${fmtDur(H.sleepy.avg)} (${H.sleepy.n} บิล)</div></div></div>` : ''}
    <div class="lbl" style="padding:6px 14px 10px">${esc(H.help)}</div></div>`);
  if (view.set) {   // ⚙ แอดมินกลุ่ม: เวลาทวง + ทำเนียบ (เดิมพิมพ์ในแชท)
    const S = view.set, now0 = S.nag ? S.nagH : 0, tb = (h, t) => `<button type="button" class="gs-b" data-nagh="${h}" aria-pressed="${now0 === h}">${t}</button>`;
    $('#app').insertAdjacentHTML('beforeend', `<div class="sec gs"><div class="sec-h" style="padding:0 0 2px">ตั้งค่ากลุ่ม</div><div class="lbl">เห็นเฉพาะแอดมินกลุ่ม</div>
      <div class="gs-t">แมวทวงคนที่ค้างให้เอง</div><div class="gs-r">${tb(0, 'ไม่ทวง')}${tb(9, '9:00')}${tb(12, '12:00')}${tb(15, '15:00')}${tb(18, '18:00')}</div>
      <div class="gs-t">ทำเนียบแมวไว / แมวหลับ</div><div class="gs-r"><button type="button" class="gs-b" data-hall="0" aria-pressed="${!S.hall}">ปิด</button><button type="button" class="gs-b" data-hall="1" aria-pressed="${S.hall}">เปิด</button></div></div>`);
    const save = async p => { try { const d = await call('hk_gset', p); view.set = d.set; if (p.hall !== undefined) openGsum(m.ym); else draw(); toast('บันทึกแล้ว'); } catch (e) { toast(e.message); } };
    document.querySelectorAll('.gs-b[data-nagh]').forEach(b => b.onclick = () => { if (b.getAttribute('aria-pressed') !== 'true') save({ nagH: +b.dataset.nagh }); });
    document.querySelectorAll('.gs-b[data-hall]').forEach(b => b.onclick = () => { if (b.getAttribute('aria-pressed') !== 'true') save({ hall: b.dataset.hall === '1' }); });
  }
  $('#foot').classList.add('hide');
  const shift = k => { const d = new Date(y, mo - 1 + k, 1); openGsum(ymOf(d)); };
  $('#gPrev').onclick = () => shift(-1);
  $('#gNext').onclick = () => shift(1);
}
/* ---------- 🔁 รวมยอดกับเพื่อน (หักลบกัน โอนทีเดียว) ---------- */
function netUseful(x) { return x.toldInS || (x.iOweS && x.theyOweS) || x.n >= 2; }
function netBlock() {
  const list = (home.net || []).filter(netUseful);
  if (!list.length) return '';
  return `<div class="sec list"><div class="sec-h">🔁 รวมยอดกับเพื่อน · หักลบแล้วโอนทีเดียว</div>${list.map(x => `<button class="row-btn item" type="button" data-net="${esc(x.uid)}">
    <div class="mid"><div class="nm">${esc(x.name)}</div><div class="lbl">${[x.iOweS ? 'คุณค้าง ' + baht(x.iOweS) : '', x.theyOweS ? 'ค้างคุณ ' + baht(x.theyOweS) : '', x.toldInS ? (x.netWaitS > -1 ? 'หักลบแล้ว โอนมา ' + baht(x.netWaitS) + ' รอคุณยืนยัน' : 'แจ้งโอนมา ' + baht(x.toldInS) + ' รอคุณยืนยัน') : ''].filter(Boolean).join(' · ')}${x.n ? ' · ' + x.n + ' บิล' : ''}</div></div>
    ${x.iOweS || x.theyOweS ? `<div class="amt" style="color:${x.netS > 0 ? 'var(--bad)' : x.netS < 0 ? 'var(--ok)' : 'inherit'}">${x.netS > 0 ? 'โอน ' + baht(x.netS) : x.netS < 0 ? 'รับ ' + baht(-x.netS) : 'หักพอดี'}</div>` : '<span class="pill soft">รอยืนยัน</span>'}</button>`).join('')}</div>`;
}
function drawNet() {
  const x = view.x, net = x.netS, pay = x.pay || {};
  $('#ttl').textContent = 'รวมยอดกับ ' + x.name;
  let qr = '';
  payCanvas = null;
  if (net > 0) {
    const text = pay.qr ? emvAmount(pay.qr, net) : pay.pp ? ppPayload(pay.pp, net) : '';
    if (text) { try { payCanvas = qrCanvas(text, 'จ่าย ' + baht(net), 'รวมยอดกับ ' + x.name); qr = `<img alt="QR จ่าย ${baht(net)} ให้ ${esc(x.name)}" src="${payCanvas.toDataURL('image/png')}">`; } catch (e) {} }
  }
  const row = b => `<div class="item"><div class="mid"><div class="nm">${esc(b.title)}</div><div class="lbl">${esc(thDate(b.date))} · ${b.dir === 'out' ? 'คุณค้าง' + esc(x.name) : esc(x.name) + 'ค้างคุณ'}</div></div><div class="amt" style="color:${b.dir === 'out' ? 'var(--bad)' : 'var(--ok)'}">${b.dir === 'out' ? '−' : '+'}${baht(b.amtS)}</div></div>`;
  $('#app').innerHTML = `
    <h1>รวมยอดกับ ${esc(x.name)}</h1>
    ${x.bills.length ? `<div class="sec qrbox">
      <div class="lbl">${net > 0 ? 'คุณโอนให้ ' + esc(x.name) + ' ครั้งเดียว' : net < 0 ? esc(x.name) + ' ต้องโอนให้คุณ' : 'หักลบกันพอดี'}</div>
      <div class="due">${baht(Math.abs(net))}</div>
      <div class="brk">${x.iOweS ? `<div><span>คุณค้าง ${esc(x.name)}</span><span class="num">${baht(x.iOweS)}</span></div>` : ''}${x.theyOweS ? `<div><span>${esc(x.name)} ค้างคุณ</span><span class="num">− ${baht(x.theyOweS)}</span></div>` : ''}</div>
      ${qr ? `<div style="margin-top:10px">${qr}</div><div class="lbl" style="text-align:center">${pay.qr ? 'QR ของ ' : 'พร้อมเพย์ของ '}${esc(x.name)} · ใส่ยอด ${baht(net)} ให้แล้ว</div>` : net > 0 && pay.bank ? `<div class="lbl" style="text-align:center">โอนเข้า ${esc(pay.bank.name)} ${esc(fmtAcct(pay.bank.acct))}${pay.bank.holder ? ' ' + esc(pay.bank.holder) : ''}</div>` : net > 0 ? `<div class="lbl" style="text-align:center">${esc(x.name)} ยังไม่ได้ตั้งช่องทางรับเงิน ถามเจ้าตัวได้เลย</div>` : ''}
    </div>
    <div class="sec list"><div class="sec-h">บิลที่รวมกัน ${x.n} บิล</div>${x.bills.map(row).join('')}</div>
    <div class="lbl" style="padding:0 4px">กดแล้ว: บิลที่ ${esc(x.name)} ค้างคุณถือว่าได้รับแล้ว ส่วนบิลที่คุณค้างเป็น "แจ้งจ่ายแล้ว" รอ ${esc(x.name)} กดยืนยันในเว็บ</div>` : ''}
    ${x.toldInS ? `<div class="sec item"><div class="mid"><div class="nm">${x.netWaitS > -1 ? esc(x.name) + ' หักลบยอดแล้ว โอนมา ' + baht(x.netWaitS) : esc(x.name) + ' แจ้งโอนมาแล้ว ' + baht(x.toldInS)}</div><div class="lbl">${x.netWaitS > -1 ? 'ยอดบิลรวม ' + baht(x.toldInS) + ' หักกับที่คุณค้างแล้ว · ' : ''}ได้รับเงินแล้ว กดยืนยันทีเดียวทุกบิล</div></div><button class="btn sm ink" type="button" id="netOk">ได้รับแล้ว</button></div>` : ''}`;
  const ok = $('#netOk'); if (ok) ok.onclick = async () => {
    busy(ok, true);
    try { const d0 = await call('hk_settle_ok', { with: x.uid, inChat: inChat() }); if (d0.msg) postToChat(d0.msg).catch(() => {}); await loadHome(); toast('ยืนยันแล้ว'); show('home', true); } catch (e) { toast(e.message); busy(ok, false); }
  };
  if (!x.bills.length) { $('#foot').classList.add('hide'); return; }
  foot(`${payCanvas ? '<button class="btn" type="button" id="netQr">บันทึกรูป QR</button>' : ''}<button class="btn ink" type="button" id="netGo">${net > 0 ? 'โอน ' + baht(net) + ' แล้ว ปิดยอดทั้งหมด' : net < 0 ? 'ได้รับ ' + baht(-net) + ' แล้ว ปิดยอดทั้งหมด' : 'หักลบกัน ปิดยอดทั้งหมด'}</button>`);
  const sq = $('#netQr'); if (sq) sq.onclick = saveQr;
  $('#netGo').onclick = async () => {
    if (!(await askOk(net > 0 ? 'โอน ' + baht(net) + ' ให้ ' + x.name + ' แล้ว?' : net < 0 ? 'ได้รับ ' + baht(-net) + ' จาก ' + x.name + ' แล้ว?' : 'หักลบยอดกับ ' + x.name + ' ทั้งหมด?'))) return;
    const b = $('#netGo'); busy(b, true);
    try { const d = await call('hk_settle', { with: x.uid }); if (window.MKCat) MKCat.ding(true); await postToChat(d.msg); await loadHome(); toast('ปิดยอดกับ ' + x.name + ' แล้ว'); show('home', true); }
    catch (e) { toast(e.message); busy(b, false); }
  };
}
/* ⚡ จำบิลที่เคยเปิดไว้ในเครื่อง (v265): เปิดซ้ำ = โชว์ชื่อบิล รายการ รายชื่อคนทันที แล้วรอยอดล่าสุดจากระบบ
 * ไม่เก็บและไม่โชว์ ยอดเงิน QR เลขบัญชี สถานะจ่าย ปุ่มทุกปุ่ม จนกว่าจะได้ข้อมูลล่าสุด · แยกตามบัญชี LINE · ≤12 บิล ≤60 วัน */
const billBox = () => (HKEY ? 'hk:bills:' + HKEY.split(':')[2] : '');
function billMem() { try { const L = JSON.parse(localStorage.getItem(billBox()) || '[]'); return Array.isArray(L) ? L.filter(x => x && x.id && Date.now() - x.at < 60 * 864e5) : []; } catch (e) { return []; } }
function billForget(id) { if (!billBox()) return; try { localStorage.setItem(billBox(), JSON.stringify(billMem().filter(x => x.id !== id))); } catch (e) {} }
function billKeep(b) {
  if (!billBox() || !b || !b.id) return;
  const s = (t, n) => String(t == null ? '' : t).slice(0, n || 60), F = b.full;
  const it = b.parts && b.parts.length ? b.parts.map(x => [x.cat, x.name]) : F && F.items && F.items.length ? F.items.map(x => ['', x.name]) : [];
  const x = { id: b.id, at: Date.now(), title: s(b.title), group: s(b.group), date: b.date || '', payer: s(b.payer), own: !!b.isPayer, it: it.slice(0, 20).map(a => [s(a[0], 12), s(a[1])]),
    ppl: (b.isPayer ? groupsOf(b).filter(g => g.k !== 'self') : F ? F.rows : b.others || []).slice(0, 30).map(r => s(r.name)) };
  try { localStorage.setItem(billBox(), JSON.stringify([x].concat(billMem().filter(y => y.id !== b.id)).slice(0, 12))); } catch (e) {}
}
function drawPeek() {
  const b = view.mem, bar = w => `<span class="sk" style="width:${w}"></span>`;
  $('#ttl').textContent = b.title;
  $('#app').innerHTML = `<div class="cr-head"><div style="min-width:0"><h1>${esc(b.title)}</h1><div class="sub">${esc([b.group, b.date ? thDate(b.date) : ''].filter(Boolean).join(' · '))}${b.own ? ' · คุณจ่ายก่อน' : ''}</div></div><span class="pill ${b.own ? 'ink' : 'soft'}">${b.own ? 'คนจ่ายก่อน' : 'คนที่ต้องจ่าย'}</span></div>
    <div class="sec qrbox pk" role="status" aria-live="polite">${b.own ? '' : `<div class="lbl pay-to">บิลของ ${avatar(b.payer)}<b>${esc(b.payer)}</b></div>`}
      ${view.err ? `<div style="text-align:center;padding:8px 0"><b>ดูยอดล่าสุดไม่ได้</b><div class="lbl">${esc(view.err)}</div></div><button type="button" class="btn ink" id="pkRe" style="min-height:44px">ลองใหม่</button>` : `${bar('150px')}${b.own ? '' : '<span class="sk qr"></span>'}<div class="lbl">กำลังดูยอดล่าสุด…</div>`}</div>
    ${b.it.length ? `<div class="sec list"><div class="sec-h">รายการในบิลนี้</div>${b.it.map(([c, n]) => { const k = catOf(c); return `<div class="item"><span class="pl-ic" aria-hidden="true">${k ? k[1] : '🧾'}</span><div class="mid"><div class="nm">${esc(n)}</div></div></div>`; }).join('')}</div>` : ''}
    ${b.ppl.length ? `<div class="sec list"><div class="sec-h">${b.own ? 'แต่ละคน' : 'คนในบิล'}</div>${b.ppl.map(n => `<div class="item">${avatar(n)}<div class="mid"><div class="nm">${esc(n)}</div></div>${view.err ? '' : bar('64px')}</div>`).join('')}</div>` : ''}`;
  const r = $('#pkRe'); if (r) r.onclick = () => peekLoad(view);
}
/** ดึงบิลล่าสุดมาแทนหน้าเดิม · ผู้ใช้ออกไปหน้าอื่นแล้ว = ไม่ดึงกลับมา */
async function peekLoad(v, first) {
  if (v.err) { v.err = ''; if (view === v) drawPeek(); }
  refreshing(true);
  try {
    const d = await (first || call('hk_bill', { b: v.mem.id }));
    if (!d.bill) { billForget(v.mem.id); if (view === v) { view = { name: 'join', j: d.join }; draw(); } return; }   // ชื่อถูกเอาออกจากบิล = เลือกชื่อใหม่
    billKeep(d.bill); if (view !== v) return;
    const y = scrollY; view = { name: d.bill.isPayer ? 'track' : 'pay', bill: d.bill }; draw(); $('#app').classList.remove('enter'); scrollTo(0, y);
  } catch (e) {
    const gone = /ไม่พบบิล|ไม่ได้อยู่ในบิล/.test(e.message); if (gone) billForget(v.mem.id);
    if (view !== v) return;
    if (gone) { if (stack.length) { toast(e.message); back(); } else errPage(e); } else { v.err = e.message; drawPeek(); }
  } finally { refreshing(false); }
}
async function openBill(id, root, early) {
  const m = billMem().find(x => x.id === id);
  if (m) { const v = { name: 'peek', mem: m }; show(v, root); return peekLoad(v, early); }
  $('#app').innerHTML = loader('c', true);
  try {
    const d = await (early || call('hk_bill', { b: id }));
    if (!d.bill && d.join) return show({ name: 'join', j: d.join }, root);
    show({ name: d.bill.isPayer ? 'track' : 'pay', bill: d.bill }, root);
  } catch (e) { if (root) errPage(e); else { toast(e.message); draw(); } }   // เปิดบิลไม่ได้ = บอกแล้วอยู่หน้าเดิม (เดิมขึ้นข้อความแล้วหายเองไม่มีปุ่ม)
}

/** ✋ เปิดการ์ดบิลที่ยังไม่มีบัญชีเรา: เลือกชื่อที่คนจ่ายก่อนพิมพ์ไว้ → รอเขายืนยัน (เดิมขึ้นแค่ "คุณไม่ได้อยู่ในบิลนี้" ไปต่อไม่ได้) */
function drawJoin() {
  const j = view.j, P = esc(j.payer), rows = j.rows || [];
  $('#ttl').textContent = j.title; $('#foot').classList.add('hide');
  const [t, d] = j.req ? ['รอ ' + P + ' ยืนยัน', 'ส่งไปแล้วว่าคุณคือ "' + esc(j.req) + '" พอ ' + P + ' ยืนยัน เปิดการ์ดบิลนี้อีกครั้งจะเห็นยอดและ QR']
    : rows.length ? ['ชื่อไหนคือคุณ', P + ' พิมพ์ชื่อไว้เอง แตะชื่อของคุณ แล้วรอ ' + P + ' ยืนยัน'] : [j.open ? 'บิลนี้ไม่มีชื่อคุณ' : 'บิลนี้ปิดแล้ว', j.open ? 'คุณไม่ต้องจ่ายบิลนี้ ถ้าคิดว่าควรมี บอก ' + P + ' ให้เพิ่มชื่อได้เลย' : 'ไม่มียอดที่คุณต้องจ่าย'];
  $('#app').innerHTML = `<div class="lbl">${esc(j.title)} · ${P} จ่ายก่อน</div>
    <div class="sec" style="padding:18px 16px;text-align:center"><img src="${j.req || rows.length ? 'jod.png?v=261' : 'jod-cheer.png?v=261'}" alt="" width="88" height="88"><h1 style="font-size:20px;margin:6px 0 4px">${t}</h1><div class="lbl">${d}</div></div>
    ${!j.req && rows.length ? `<div class="sec list">${rows.map(r => `<button class="row-btn item" style="align-items:center" type="button" data-jn="${esc(r.k)}">${avatar(r.name)}<div class="mid"><div class="nm">${esc(r.name)}</div></div>${r.amtS ? `<div class="amt">${baht(r.amtS)}</div>` : ''}</button>`).join('')}</div>` : ''}
    <button class="btn" type="button" id="jnHome">${!j.req && rows.length ? 'ไม่มีชื่อฉัน · ไปหน้าแรก' : 'ไปหน้าแรก'}</button>`;
  $('#jnHome').onclick = () => { stack = []; view = { name: 'home' }; draw(); };
  $('#app').querySelectorAll('[data-jn]').forEach(x => x.onclick = async () => {
    const r = rows.find(q => q.k === x.dataset.jn);
    if (!r || !(await askOk(`คุณคือ "${r.name}" ใช่ไหม\n${j.payer} จะได้รับแจ้งให้ยืนยัน`, { ok: 'ใช่ ฉันเอง' }))) return;
    x.disabled = true;
    try { const q = await call('hk_claim', { b: j.id, k: r.k }); if (q.home) home = q.home; j.req = r.name; drawJoin(); toast('ส่งให้ ' + j.payer + ' ยืนยันแล้ว'); } catch (e) { x.disabled = false; toast(e.message); }
  });
}

/* ===================== โหมดคนจ่ายก่อน: สร้าง / แก้บิล ===================== */
let cs = null;
/* 🏷 หมวด → หมวดย่อย (แตะแล้วตั้งชื่อบิล + วิธีหารให้) · ตรงกับหมวดในแอป (scat.js) */
const HK_CATS = [
  ['food', '🍜', 'อาหาร', [['ชาบู/หมูกระทะ', 'items'], ['ร้านอาหาร', 'items'], ['บุฟเฟ่ต์', 'equal', 'หัว', 1], ['เดลิเวอรี่', 'items'], ['กาแฟ/ขนม', 'items']]],
  ['mart', '🏪', 'ร้านสะดวกซื้อ', [['ร้านสะดวกซื้อ', 'items'], ['ซูเปอร์มาร์เก็ต', 'items']]],
  ['sport', '🏸', 'กีฬา', [['ค่าคอร์ท', 'hours', 'ชม.', 1], ['ลูกแบด', 'equal', 'ลูก', 1], ['ค่าสนาม', 'hours', 'ชม.', 1], ['ฟุตซอล', 'hours', 'ชม.', 1], ['ค่าโค้ช', 'hours', 'ชม.', 1], ['เช่าอุปกรณ์', 'equal'], ['ค่าน้ำ/น้ำแข็ง', 'equal']]],
  ['play', '🎳', 'เล่นด้วยกัน', [['โบว์ลิ่ง', 'equal', 'เกม', 1], ['สนุกเกอร์/พูล', 'hours', 'ชม.', 1], ['บอร์ดเกมคาเฟ่', 'hours', 'ชม.', 1], ['ห้องเกม/Escape room', 'equal']]],
  ['karaoke', '🎤', 'คาราโอเกะ', [['ค่าห้อง', 'hours', 'ชม.', 1], ['เครื่องดื่ม', 'equal'], ['อาหาร', 'items']]],
  ['drink', '🍻', 'ปาร์ตี้', [['เบียร์/เหล้า', 'share'], ['มิกเซอร์/น้ำแข็ง', 'equal'], ['ค่าเข้าร้าน', 'equal']]],
  ['ride', '🚕', 'เดินทาง', [['แท็กซี่/Grab', 'equal'], ['ค่าน้ำมัน', 'equal'], ['ทางด่วน', 'equal'], ['ค่าจอดรถ', 'equal']]],
  ['trip', '🧳', 'ทริป', [['ค่าที่พัก', 'hours', 'คืน', 1], ['เช่ารถ', 'hours', 'วัน', 1], ['ค่าตั๋ว', 'equal'], ['ค่ากิจกรรม', 'equal']]],
  ['movie', '🎬', 'หนัง/คอนเสิร์ต', [['ตั๋วหนัง', 'equal'], ['ป๊อปคอร์น', 'equal'], ['บัตรคอนเสิร์ต', 'equal'], ['งานอีเวนต์', 'equal']]],
  ['sub', '📺', 'สมาชิกรายเดือน', [['Netflix', 'equal'], ['YouTube Premium', 'equal'], ['Spotify Family', 'equal'], ['iCloud', 'equal'], ['แอป AI', 'equal']]],
  ['home', '🏠', 'บ้าน', [['ค่าเน็ต', 'equal'], ['ค่าไฟ', 'equal'], ['ค่าน้ำ', 'equal'], ['ค่าส่วนกลาง', 'equal']]],
  ['buy', '🛍', 'ซื้อรวม/สั่งของ', [['สั่งของออนไลน์', 'items'], ['ค่าส่ง', 'equal'], ['ซื้อของเข้าบ้าน', 'items']]],
  ['gift', '🎁', 'ของขวัญ', [['ของขวัญวันเกิด', 'equal'], ['เค้ก', 'equal'], ['ซองงาน', 'equal']]],
];
const catOf = k => HK_CATS.find(c => c[0] === k);
const MODES = [['equal', 'เท่ากัน'], ['share', 'สัดส่วน'], ['hours', 'ชั่วโมง'], ['items', 'เมนู'], ['custom', 'รายคน']];
function openCreate(bill, root) {
  const mem = (home.group && home.group.members) || [];
  const me = { key: 'me', uid: '', name: (home.me.disp || 'ฉัน'), me: true, on: true, units: 2, custom: '' };
  if (!bill) {
    let lastM = null; try { lastM = JSON.parse(localStorage.getItem('hk:mode:' + G) || 'null'); } catch (e) {}
    let lastP = []; try { lastP = JSON.parse(localStorage.getItem('hk:ppl:' + G) || '[]') || []; } catch (e) {}
    if (lastM && !/^(equal|share|hours)$/.test(lastM.mode)) lastM = null;   // เมนู/รายคน ต้องกรอกใหม่ทุกบิล ไม่จำ
    cs = { fx: null, edit: null, title: '', total: '', touched: false, mode: lastM ? lastM.mode : 'equal', unit: lastM && lastM.unit || 'ชม.', selfUnits: true, cat: '', calc: false, rate: '', qty: '', parts: null, cur: 0, billTitle: '', rcpt: '', rcptImg: '', hadRcpt: false, items: [], people: [me].concat(mem.map(m => ({ key: m.uid, uid: m.uid, name: m.name, on: lastP.indexOf(m.uid) > -1, units: 2, custom: '' }))) };
  } else {
    const rows = bill.rows || [];
    cs = { edit: bill.id, title: bill.title, total: plain(bill.totalS), touched: true, mode: bill.mode, unit: bill.unit || 'ชม.', selfUnits: !!bill.selfUnits, hideOthers: !!bill.hideOthers, cat: bill.cat || '', rcpt: '', rcptImg: '', hadRcpt: !!bill.rcpt,
      items: (bill.items || []).map(it => ({ name: it.name, price: plain(it.priceS), who: it.who.map(k => k) })), people: [] };
    me.on = bill.payerIn; me.units = bill.payerUnits || 2; me.share = bill.mode === 'share' ? bill.payerUnits || 1 : 1; me.custom = plain(bill.payerShareS);
    cs.people.push(me);
    rows.forEach(r => cs.people.push({ key: r.k, uid: r.uid, name: r.name, on: true, units: r.units || 2, share: bill.mode === 'share' ? r.units || 1 : 1, custom: plain(r.amtS), out: r.out, byUid: r.byMe ? 'me' : r.byUid || '' }));
    mem.forEach(m => { if (!cs.people.some(p => p.uid === m.uid)) cs.people.push({ key: m.uid, uid: m.uid, name: m.name, on: false, units: 2, custom: '' }); });
    cs.fx = bill.fx ? { code: bill.fx.code, rate: bill.fx.rate } : null;
    Object.assign(cs, { calc: !!bill.calc, rate: bill.calc ? plain(bill.calc.rateS) : '', qty: bill.calc && bill.calc.qty ? String(bill.calc.qty) : '', parts: null, cur: 0, billTitle: '' });
    if (bill.calc && bill.calc.unit) cs.unit = bill.calc.unit;
    if (bill.parts && bill.parts.length > 1) {   // 🧩 บิลหลายรายการ: คืนแต่ละรายการให้แก้ต่อ
      cs.billTitle = bill.title;
      cs.parts = bill.parts.map(pt => {
        const pp = {};
        cs.people.forEach(p => { const v = (pt.sh || {})[p.key] || 0; pp[p.key] = { on: v > 0, units: (pt.u || {})[p.key] || 2, share: pt.mode === 'share' ? (pt.u || {})[p.key] || 1 : 1, custom: v ? plain(v) : '' }; });
        return { title: pt.name, total: plain(pt.totalS), touched: true, mode: pt.mode, unit: pt.unit || 'ชม.', cat: pt.cat || '', calc: !!pt.rateS, rate: pt.rateS ? plain(pt.rateS) : '', qty: pt.qty ? String(pt.qty) : '',
          items: (pt.items || []).map(it => ({ name: it.name, price: plain(it.priceS), who: it.who.slice() })), pp: pp };
      });
      partLoad(cs.parts[0]);
    }
  }
  show({ name: 'create' }, root);
}

function spread(R, list, payerKey, w, out) {
  if (!list.length) return;
  const W = list.reduce((s, p) => s + w(p), 0) || 1;
  let sum = 0;
  const payer = list.find(p => p.key === payerKey);
  if (payer && list.length > 1) {
    // 🪙 กฎปัดเศษ (เจ้าของตัดสิน 3 ธ.ค. 2569): เพื่อนปัดขึ้นเป็นบาทเต็ม คนจ่ายก่อนได้เศษ · ส่วนของคนจ่ายก่อนติดลบ (บิลเล็กมาก) = ถอยไปปัดลง
    const up = list.filter(p => p !== payer).map(p => [p, Math.ceil(R * w(p) / W / 100) * 100]), upSum = up.reduce((a, x) => a + x[1], 0);
    const pick = R - upSum >= 0 ? up : list.filter(p => p !== payer).map(p => [p, Math.floor(R * w(p) / W / 100) * 100]);
    pick.forEach(([p, v]) => { out[p.key] = v; sum += v; });
    out[payer.key] = R - sum;
  } else {
    list.forEach(p => { out[p.key] = Math.floor(R * w(p) / W); sum += out[p.key]; });
    let extra = R - sum;
    for (let i = 0; extra > 0; i = (i + 1) % list.length) { out[list[i].key]++; extra--; }
  }
}
/** 🧮 ราคาต่อหน่วย × จำนวน (ตามชั่วโมง: ไม่ใส่จำนวน = ใช้ชั่วโมงของคนที่อยู่นานสุด) */
function calcQty() {
  const q = Number(String(cs.qty).replace(/[^\d.]/g, ''));
  if (q > 0) return q;
  return cs.mode === 'hours' ? Math.max(0, ...cs.people.filter(p => p.on).map(p => p.units)) : 0;
}
/* ---------- 💱 เงินต่างประเทศ: ช่องยอดทุกช่องเป็นสกุลนั้น แล้วแปลงเป็นบาทด้วยเรตที่ใส่ (เรตเริ่มต้นเป็นค่าประมาณ แก้ได้ · จำเรตล่าสุดในเครื่อง) ---------- */
const FX = [['JPY', '¥', 'เยน', 0.24], ['KRW', '₩', 'วอน', 0.025], ['USD', '$', 'ดอลลาร์', 35], ['EUR', '€', 'ยูโร', 38], ['CNY', '¥', 'หยวน', 4.9], ['SGD', 'S$', 'ดอลลาร์สิงคโปร์', 26], ['TWD', 'NT$', 'ดอลลาร์ไต้หวัน', 1.1], ['HKD', 'HK$', 'ดอลลาร์ฮ่องกง', 4.5], ['VND', '₫', 'ดอง', 0.0014], ['MYR', 'RM', 'ริงกิต', 7.7], ['GBP', '£', 'ปอนด์', 44], ['LAK', '₭', 'กีบ', 0.0016]];
const fxOf = c => FX.find(x => x[0] === c);
const fxRate = () => cs.fx && cs.fx.rate > 0 ? cs.fx.rate : 1;
const fxS = v => Math.round(toS(v) * fxRate());
const fxTxt = (f, origS) => { const x = fxOf(f.code) || [f.code, f.code]; return (origS != null ? x[1] + (origS / 100).toLocaleString('th-TH', { maximumFractionDigits: 2 }) + ' · ' : '') + '1 ' + f.code + ' = ' + f.rate + ' บาท'; };
function fxLast(code, rate) { try { const o = JSON.parse(localStorage.getItem('hk:fx') || '{}'); if (rate) { o[code] = rate; localStorage.setItem('hk:fx', JSON.stringify(o)); } return o[code]; } catch (e) { return null; } }
function fxBlock() {
  if (!cs.fx) return `<button type="button" class="lnk tap" id="fxOn" style="align-self:flex-start;padding:0">💱 จ่ายเป็นเงินต่างประเทศ (ทริปต่างประเทศ)</button>`;
  return `<div style="display:flex;gap:8px;align-items:flex-end;flex-wrap:wrap">
    <label class="field" style="flex:1.3;min-width:120px"><span class="lbl">สกุลเงิน</span><select id="fxCode" style="border:0;border-bottom:1px solid var(--line);background:transparent;font:inherit;color:inherit;padding:6px 0">${FX.map(x => `<option value="${x[0]}" ${cs.fx.code === x[0] ? 'selected' : ''}>${x[1]} ${x[2]}</option>`).join('')}</select></label>
    <label class="field" style="flex:1;min-width:90px"><span class="lbl">1 ${esc(cs.fx.code)} = กี่บาท</span><input id="fxRate" class="num" type="text" inputmode="decimal" value="${esc(String(cs.fx.rate))}"></label>
    <button type="button" class="lnk" id="fxOff" style="padding:0 0 8px">ใช้บาท</button></div>
    <div style="display:flex;gap:14px;flex-wrap:wrap"><button type="button" class="lnk" id="fxLive" style="padding:0">🌐 ดึงเรตวันนี้</button><button type="button" class="lnk" id="fxPaid" style="padding:0">💳 ใส่ยอดบาทที่จ่ายจริง</button></div>
    ${cs.fx.note ? `<div class="lbl">${esc(cs.fx.note)}</div>` : ''}
    <div class="lbl" id="fxEq">ยอดที่ใส่เป็น${esc((fxOf(cs.fx.code) || [])[2] || cs.fx.code)} · เพื่อนโอนเป็นบาทตามเรตนี้ (เช็กเรตจริงก่อนส่ง)</div>`;
}
function compute() {
  const on = cs.people.filter(p => p.on), amt = {}, sub = {};
  if (cs.calc) { const t = Math.round(toS(cs.rate) * calcQty()); cs.total = t ? plain(t) : ''; cs.touched = true; }
  let T = fxS(cs.total);
  let orphan = 0;
  if (cs.mode === 'items') {
    const keys = on.map(p => p.key);
    let itemsS = 0;
    cs.items.forEach(it => {
      const P = toS(it.price), who = it.who.filter(k => keys.indexOf(k) > -1);
      itemsS += P;
      if (!who.length) { if (P > 0) orphan++; return; }   // เมนูที่ยังไม่มีใครกิน = ห้ามส่ง (เดิมเกลี่ยให้ทุกคนเงียบๆ)
      const o = {}; spread(P, who.map(k => ({ key: k })), null, () => 1, o);
      who.forEach(k => { sub[k] = (sub[k] || 0) + o[k]; });
    });
    if (!cs.touched) { cs.total = itemsS ? plain(itemsS) : ''; T = fxS(cs.total); }
    const got = Object.values(sub).reduce((s, x) => s + x, 0);
    if (got && T) spread(T, on.filter(p => sub[p.key]), 'me', p => sub[p.key], amt);   // 🪙 ปัดขึ้นแบบเดียวกับโหมดอื่น (คนจ่ายก่อนได้เศษ) เมื่อคนจ่ายก่อนกินด้วย
  } else if (cs.mode === 'custom') {
    on.forEach(p => { if (!p.me) amt[p.key] = fxS(p.custom); });
    const others = Object.values(amt).reduce((s, x) => s + x, 0);
    const me = on.find(p => p.me);
    if (me) amt.me = Math.max(0, T - others);
  } else spread(T, on, 'me', p => cs.mode === 'hours' ? p.units : cs.mode === 'share' ? (p.share || 1) : 1, amt);
  const sum = on.reduce((s, p) => s + (amt[p.key] || 0), 0);
  return { T, amt, sub, sum, diff: T - sum, orphan };
}
const DISC_RE = /^\s*(?:ส่วนลด|ลด\s|discount|disc\.?\s|โปรโมชั่น|โปร\s|คูปอง|coupon|[A-Za-z0-9]{1,6}\s?(?:ลด|คูปอง))/i;
function discTarget(discName, list) {   // เหมือน owe.js: ชื่อซ้อนกัน หรือคำร่วมยาว ≥4 ตัว
  const norm = t => String(t || '').toLowerCase().replace(DISC_RE, '').replace(/^\s*\d+\s*[×x]\s*/, '').replace(/\d+\s*(บ|บาท)?$/, '').replace(/[^\p{L}\p{N}]+/gu, '');
  const k = norm(discName);
  if (k.length < 2) return null;
  const common = (a, b) => { let best = 0; for (let i = 0; i < a.length; i++) for (let j = i + best + 1; j <= a.length; j++) { if (b.includes(a.slice(i, j))) best = j - i; else break; } return best; };
  let pick = null, score = 0;
  list.forEach(it => { const n = norm(it.name); if (!n) return; const sc = n.includes(k) || k.includes(n) ? 99 : common(k, n); if (sc >= 4 && sc > score) { pick = it; score = sc; } });
  return pick;
}
function itemsTotal() { return cs.items.reduce((s, it) => s + toS(it.price), 0); }
function byName(uid) { if (uid === 'me') return 'ฉัน'; const p = cs.people.find(x => x.uid === uid); return p ? p.name : ''; }

/* ---------- 🧩 หลายรายการในบิลเดียว: รายการที่เปิดอยู่ใช้ช่องเดิมของ cs ส่วนรายการอื่นเก็บเป็นภาพไว้ใน cs.parts ---------- */
const PART_F = ['title', 'total', 'touched', 'mode', 'unit', 'cat', 'calc', 'rate', 'qty'];
function partSnap() {
  const o = { items: cs.items.map(it => ({ name: it.name, price: it.price, who: it.who.slice() })), pp: {} };
  PART_F.forEach(f => { o[f] = cs[f]; });
  cs.people.forEach(p => { o.pp[p.key] = { on: p.on, units: p.units, custom: p.custom, share: p.share || 1 }; });
  return o;
}
function partLoad(o) {
  PART_F.forEach(f => { cs[f] = o[f]; });
  cs.items = o.items.map(it => ({ name: it.name, price: it.price, who: it.who.slice() }));
  cs.people.forEach(p => { const x = o.pp[p.key]; if (x) Object.assign(p, x); else Object.assign(p, { on: false, units: 2, custom: '', share: 1 }); });
}
function partGo(i) { cs.parts[cs.cur] = partSnap(); cs.cur = i; partLoad(cs.parts[i]); drawCreate(); window.scrollTo(0, 0); }
function partAdd() {
  if (!cs.parts) { cs.parts = [partSnap()]; cs.cur = 0; }
  cs.parts[cs.cur] = partSnap();
  const n = { title: '', total: '', touched: false, mode: 'equal', unit: 'ชม.', cat: cs.cat, calc: false, rate: '', qty: '', items: [], pp: {} };
  cs.people.forEach(p => { n.pp[p.key] = { on: p.on, units: 2, custom: '', share: p.share || 1 }; });   // คนเดิมทุกคน เอาออกได้
  cs.parts.push(n); cs.cur = cs.parts.length - 1; partLoad(n); cs.selfUnits = false;
  drawCreate(); window.scrollTo(0, 0); setTimeout(() => { const t = $('#cTitle'); if (t) t.focus(); }, 50);
}
async function partDel() {
  if (!cs.parts || !(await askOk('ลบรายการ "' + (cs.title || 'รายการ ' + (cs.cur + 1)) + '" ออกจากบิล?'))) return;
  cs.parts.splice(cs.cur, 1); cs.cur = Math.max(0, cs.cur - 1); partLoad(cs.parts[cs.cur]);
  if (cs.parts.length === 1) cs.parts = null;
  drawCreate();
}
/** คิดทุกรายการ → ยอดรวมของแต่ละคนทั้งบิล */
function computeAll() {
  if (!cs.parts) { const r = compute(); return { list: [r], T: r.T, amt: r.amt, bad: r.T && r.diff === 0 && !r.orphan ? -1 : 0 }; }
  cs.parts[cs.cur] = partSnap();
  const list = cs.parts.map((pt, i) => { partLoad(pt); const r = compute(); cs.parts[i] = partSnap(); return r; });
  partLoad(cs.parts[cs.cur]);
  const amt = {};
  list.forEach(r => Object.keys(r.amt).forEach(k => { amt[k] = (amt[k] || 0) + (r.amt[k] || 0); }));
  return { list: list, T: list.reduce((a, r) => a + r.T, 0), amt: amt, bad: list.findIndex(r => !(r.T && r.diff === 0 && !r.orphan)) };
}
const autoTitle = () => cs.parts.map((pt, i) => pt.title.trim() || 'รายการ ' + (i + 1)).join(' + ').slice(0, 60);
function partsBar() {
  if (!cs.parts) return '';
  const A = computeAll();
  return `<div class="sec" style="padding:12px 14px 10px;display:flex;flex-direction:column;gap:10px">
    <div class="sec-h" style="padding:0">รายการในบิลนี้ ${cs.parts.length} รายการ · แตะเพื่อสลับ</div>
    <div class="chips" style="padding:0">${cs.parts.map((pt, i) => `<button type="button" class="chip" data-part="${i}" aria-pressed="${i === cs.cur}">${i + 1}. ${esc(pt.title || 'รายการ')} ${A.list[i].T ? baht(A.list[i].T) : ''}${A.list[i].T && A.list[i].diff === 0 ? '' : ' ⚠️'}</button>`).join('')}<button type="button" class="chip" id="partAdd2">+ เพิ่มรายการ</button></div>
    <label class="field"><span class="lbl">ชื่อบิล (ขึ้นในการ์ดในกลุ่ม)</span><input id="cBill" type="text" maxlength="60" placeholder="${esc(autoTitle())}" value="${esc(cs.billTitle)}"></label>
  </div>`;
}
/** 🙋 เลือกคนจ่ายก่อน: ฉัน (ปกติ) หรือเพื่อนในกลุ่ม = เปิดบิลแทน ต้องให้เพื่อนคนนั้นกดยืนยันก่อนบิลจะเริ่มทวง */
function pickPayer() {
  const ms = cs.people.filter(p => !p.me && p.uid && !p.out);
  dlg(`<h1 style="font-size:18px">ใครจ่ายไปก่อน?</h1>
    <div class="lbl">ถ้าเพื่อนเป็นคนจ่าย คุณเปิดบิลแทนได้ · บิลจะยังไม่ทวงใคร จนกว่าคนจ่ายก่อนกดยืนยัน (เงินเข้าบัญชีของคนนั้น)</div>
    <div class="sec list" style="margin-top:8px"><button type="button" class="row-btn item" data-pp=""><div class="mid"><div class="nm">ฉันจ่ายเอง</div></div>${cs.forUid ? '' : '<span class="pill ok">เลือกอยู่</span>'}</button>
    ${ms.map(p => `<button type="button" class="row-btn item" data-pp="${esc(p.uid)}">${avatar(p.name)}<div class="mid"><div class="nm">${esc(p.name)}</div></div>${cs.forUid === p.uid ? '<span class="pill ok">เลือกอยู่</span>' : ''}</button>`).join('')}</div>
    <button class="btn" type="button" id="ppNo">ปิด</button>`, d => {
    $('#ppNo').onclick = () => d.close();
    d.querySelectorAll('[data-pp]').forEach(x => x.onclick = () => {
      const u = x.dataset.pp, p = cs.people.find(q => q.uid === u);
      cs.forUid = u || ''; cs.forName = p ? p.name : '';
      if (p && !p.on) p.on = true;   // คนจ่ายก่อนส่วนใหญ่หารด้วย (เอาติ๊กออกได้)
      d.close(); drawCreate();
    });
  });
}
/** ⚙️ หน้าสร้างบิลสั้นลง (v214): ค่าอะไร · ยอด · ใครหาร ก่อน ที่เหลือพับใน "ตัวเลือกเพิ่มเติม" (เปิดเองเมื่อใช้อยู่) */
function crMoreOpen() { return cs.moreOpen != null ? cs.moreOpen : !!(cs.hideOthers || cs.repeat || cs.edit); }
function crMoreSum() {
  const c = catOf(cs.cat), on = [c ? c[1] + ' ' + c[2] : '', cs.hideOthers ? '🙈 ซ่อนยอด' : '', cs.repeat ? '🔁 ทุกเดือน' : ''].filter(Boolean);
  return on.length ? on.join(' · ') : 'หมวด · หลายรายการ · ซ่อนยอด · ทำซ้ำทุกเดือน · ช่องทางรับเงิน';
}
function drawCreate() {
  const again = !!$('#cTitle'), keepX = ($('#catRow') || {}).scrollLeft || 0, keepY = window.scrollY;   // แตะหมวดแล้วไม่เด้งกลับหน้าสุด
  $('#ttl').textContent = cs.edit ? 'แก้บิล' : 'สร้างบิล';
  const mem = cs.people.filter(p => !p.me && !p.out);
  $('#app').innerHTML = `
    <div class="cr-head"><div><h1>${cs.edit ? 'แก้บิล' : 'สร้างบิล'}</h1><div class="sub">${home.group && home.group.name ? esc(home.group.name) + ' · ' : ''}${cs.pool ? 'จ่ายจากกองกลาง' : cs.forUid ? esc(cs.forName) + ' จ่ายไปก่อน · ส่งให้ ' + esc(cs.forName) + ' ยืนยัน' : 'คุณจ่ายไปก่อน เพื่อนโอนคืน'}</div></div>${cs.pool ? '<span class="pill ink">🏦 จ่ายจากกอง</span>' : cs.edit || cs.parts || cs.pdId ? '<span class="pill ink">คนจ่ายก่อน</span>' : `<button type="button" class="pill ink" id="crPayer" aria-label="เลือกคนจ่ายก่อน" style="border:0;cursor:pointer;min-height:32px">จ่ายก่อน: ${cs.forUid ? esc(cs.forName) : 'ฉัน'} ▾</button>`}</div>
    ${cs.pool ? `<div class="sec" style="padding:10px 14px"><div class="nm">🏦 จ่ายจากกองกลาง "${esc(cs.poolName)}"</div><div class="lbl">${cs.poolEq ? 'กองนี้หารเท่ากันทั้งกอง: บิลนี้หารเท่ากันทุกคนในกอง ' + cs.poolN + ' คน' : 'ไม่มีใครต้องโอน ระบบจดว่าแต่ละคนใช้เงินกองเท่าไหร่ ไว้คิดตอนปิดกอง'} · ส่งการ์ดแจ้งในกลุ่มให้เอง</div></div>` : ''}
    ${partsBar()}
    <div class="sec" style="padding:12px 14px;display:flex;flex-direction:column;gap:10px">
      ${cs.parts ? `<div style="display:flex;justify-content:space-between;align-items:center"><span class="sec-h" style="padding:0">รายการที่ ${cs.cur + 1}</span><button type="button" class="lnk" id="partDel" style="padding:0;color:var(--bad)">ลบรายการนี้</button></div>` : ''}
      <div style="display:flex;gap:12px">
        <label class="field" style="flex:1.4"><span class="lbl">ค่าอะไร</span><input id="cTitle" type="text" maxlength="60" placeholder="เช่น ชาบู ค่าคอร์ท" value="${esc(cs.title)}"></label>
        <label class="field cr-amt" style="flex:1" data-cur="${cs.fx ? esc((fxOf(cs.fx.code) || [0, '', cs.fx.code])[1] || '') : '฿'}"><span class="lbl">${cs.calc ? 'ยอด (คิดให้)' : 'ยอดรวม'}${cs.fx ? ' (' + esc((fxOf(cs.fx.code) || [0, cs.fx.code])[1]) + ')' : ''}</span><input id="cTotal" class="num" type="text" inputmode="decimal" placeholder="0" value="${esc(cs.total)}" ${cs.calc ? 'readonly' : ''}></label>
      </div>
      ${cs.calc ? `<div class="calc" style="display:flex;gap:8px;align-items:flex-end;flex-wrap:wrap">
        <label class="field" style="flex:1.2;min-width:96px"><span class="lbl">ราคาต่อ<input id="cUnit" type="text" maxlength="8" value="${esc(cs.unit)}" aria-label="หน่วย" style="width:3.6em;border:0;border-bottom:1px dashed var(--line);background:transparent;font:inherit;color:inherit;padding:0 2px"></span><input id="cRate" class="num" type="text" inputmode="decimal" placeholder="0" value="${esc(cs.rate)}"></label>
        <span style="padding-bottom:8px" aria-hidden="true">×</span>
        <label class="field" style="flex:1;min-width:80px"><span class="lbl">ใช้ไปกี่${esc(cs.unit)}</span><input id="cQty" class="num" type="text" inputmode="decimal" placeholder="${cs.mode === 'hours' ? String(calcQty() || 0) : '0'}" value="${esc(cs.qty)}"></label>
        <button type="button" class="lnk" id="calcOff" style="padding:0 0 8px">ใส่ยอดเอง</button>
      </div>${cs.mode === 'hours' ? '<div class="lbl">ไม่ใส่จำนวน = ใช้เวลาของคนที่อยู่นานสุด แล้วหารตามชั่วโมงของแต่ละคน</div>' : ''}` : `<button type="button" class="lnk tap" id="calcOn" style="align-self:flex-start;padding:0">🧮 คิดจากราคาต่อหน่วย (เช่น ลูกละ 80 × 4 ลูก)</button>`}
      ${cs.pool && cs.fx ? '' : (cs.calc || cs.fx) ? fxBlock() : ''}
    </div>
    ${cs.edit ? '' : histBlock()}
    ${rcptBlock()}
    ${cs.poolEq ? `<div class="sec list" id="people"><div class="item"><div class="mid"><div class="nm">หารเท่ากัน ${cs.poolN} คน</div><div class="lbl">${esc(cs.people.filter(p => p.on).map(p => p.me ? 'ฉัน' : p.name).join(', '))}</div></div><div class="amt" id="eqEach"></div></div></div>` : `<div class="tabs" role="group" aria-label="วิธีหาร">${MODES.map(([k, l]) => `<button type="button" class="tab" data-mode="${k}" aria-pressed="${cs.mode === k}">${l}</button>`).join('')}</div>
    ${cs.mode === 'items' && cs.touched && itemsTotal() && itemsTotal() !== toS(cs.total) ? `<div class="lbl" style="margin:-4px 4px 0">เมนูรวม ${baht(itemsTotal())} ไม่เท่ายอดบิล ส่วนต่าง (ค่าบริการ/ส่วนลด) แบ่งตามสัดส่วนที่แต่ละคนกิน</div>` : ''}
    <div class="lbl" style="margin:-4px 4px 0">${{ equal: 'ทุกคนที่ติ๊กจ่ายเท่ากัน เศษอยู่กับคนจ่ายก่อน', hours: 'กด − + ปรับจำนวนชั่วโมงของแต่ละคน มาน้อยจ่ายน้อย', share: 'กด − + ใส่สัดส่วน เช่น มาเป็นคู่นับ 2 เด็กนับ 0.5 ไม่ดื่มนับ 0.5', items: 'ใส่เมนู แล้วแตะชื่อคนที่กินเมนูนั้น เมนูที่กินด้วยกันหารเท่ากัน', custom: 'รู้ยอดของแต่ละคนอยู่แล้ว (เช่น ต่างคนต่างซื้อ) ใส่ยอดของเพื่อนแต่ละคน ที่เหลือเป็นส่วนของคุณ' }[cs.mode]}</div>
    ${cs.mode === 'hours' && !cs.parts ? `<label class="cr-opt"><input type="checkbox" id="selfU" ${cs.selfUnits ? 'checked' : ''}> ให้เพื่อนกดแก้ชั่วโมงของตัวเองได้ (จนกว่าจะมีคนจ่าย)</label>` : ''}
    ${cs.mode === 'items' ? itemsBlock() : ''}
    <div class="sec list" id="people">
      ${(() => { const ms = cs.people.filter(p => !p.me && !p.out && !p.byUid); if (ms.length < 2 || cs.poolEq) return ''; const all = ms.every(p => p.on); return `<button type="button" class="row-btn item" id="pAll" style="justify-content:space-between"><span class="lbl">${ms.filter(p => p.on).length}/${ms.length} คนในกลุ่ม</span><span class="lnk" style="padding:0">${all ? 'เอาออกทั้งหมด' : '✓ เลือกทุกคน'}</span></button>`; })()}
      ${cs.people.map(personRow).join('')}
      <button type="button" class="row-btn item" id="addOut"><span class="lnk" style="padding:0">+ เพิ่มคนนอกกลุ่ม</span></button>
    </div>
    ${mem.length ? '<div class="lbl" style="padding:0 4px">ไม่เห็นชื่อใคร ให้คนนั้นแตะ "✋ ฉันอยู่ในกลุ่มนี้" ในการ์ดของแมวกวัก หรือเพิ่มเป็นคนนอกกลุ่มไปก่อน</div>' : '<div class="lbl" style="padding:0 4px">ยังไม่มีชื่อเพื่อนในกลุ่ม ให้เพื่อนแตะ "✋ ฉันอยู่ในกลุ่มนี้" ในการ์ดของแมวกวัก (พิมพ์ แมวกวัก ในกลุ่มเพื่อเรียกการ์ด) แล้วกลับมาที่หน้านี้ใหม่</div>'}`}
    ${cs.parts ? '<div class="sec list" id="allSum"></div>' : ''}
    <details class="cr-more" id="crMore" ${crMoreOpen() ? 'open' : ''}><summary><span class="nm">ตัวเลือกเพิ่มเติม</span><span class="lbl">${esc(crMoreSum())}</span></summary>
    ${(cs.calc || cs.fx || cs.pool) ? '' : `<div class="sec" style="padding:10px 14px">${fxBlock()}</div>`}
    ${catBlock()}
    ${cs.poolEq || cs.parts ? '' : `<button type="button" class="row-btn item" id="partAdd" style="width:100%;background:var(--card);border:1px solid var(--line);border-radius:16px;text-align:left;font:inherit;color:inherit"><span class="mid" style="display:flex;flex-direction:column;gap:2px"><span class="nm">+ เพิ่มรายการในบิลนี้</span><span class="lbl">เช่น ค่าคอร์ท + ค่าลูก + ข้าว + ค่ารถ แต่ละรายการเลือกหมวดและวิธีหารเองได้</span></span></button>`}
    ${cs.pool ? '' : `<div class="sec cr-rep"><input type="checkbox" id="cHide" ${cs.hideOthers ? 'checked' : ''} aria-labelledby="cHideT"><span class="mid"><label class="nm" id="cHideT" for="cHide" style="display:block;cursor:pointer">🙈 ซ่อนยอดของคนอื่น</label><span class="lbl" style="display:block">เพื่อนเห็นแค่ยอดของตัวเอง ไม่เห็นยอดรวม</span></span></div>`}
    ${cs.pool || cs.edit ? '' : `<div class="sec cr-rep"><input type="checkbox" id="cRep" ${cs.repeat ? 'checked' : ''} aria-labelledby="cRepT"><span class="mid"><label class="nm" id="cRepT" for="cRep" style="display:block;cursor:pointer">🔁 ทำซ้ำทุกเดือน</label><span class="lbl" style="display:block">แมวกวักสร้างบิลนี้ใหม่และส่งเข้ากลุ่มให้ทุกเดือน</span><label class="day">ส่งทุกวันที่ <input id="cRepDay" class="num" type="number" inputmode="numeric" min="1" max="28" value="${cs.repeatDay || Math.min(28, new Date().getDate())}"> ของเดือน</label></span></div>`}
    ${cs.pool ? '' : payBlock()}
    </details>`;
  bindCreate();
  const cp = $('#crPayer'); if (cp) cp.onclick = pickPayer;
  const cm = $('#crMore'); if (cm) cm.ontoggle = () => { cs.moreOpen = cm.open; };
  const rp = $('#cRep'); if (rp) { rp.onchange = () => { cs.repeat = rp.checked; }; $('#cRepDay').oninput = e => { cs.repeatDay = Math.min(28, Math.max(1, Number(e.target.value) || 1)); }; }
  if (again) { const cr = $('#catRow'); if (cr) cr.scrollLeft = keepX; window.scrollTo(0, keepY); }
  const su = $('#selfU'); if (su) su.onchange = () => { cs.selfUnits = su.checked; };
  const ho = $('#cHide'); if (ho) ho.onchange = () => { cs.hideOthers = ho.checked; };
  foot(`<div class="sum"><span class="lbl" id="fl"></span><span id="fr" style="font-weight:600"></span></div><button class="btn ink" type="button" id="send">${cs.pool ? 'บันทึกบิลจากกอง' : cs.edit ? 'บันทึกและส่งบิลเข้ากลุ่ม' : 'ส่งบิลเข้ากลุ่ม'}</button>`);
  const cr = $('#catRow'); if (cr && !again) { const on = cr.querySelector('[aria-pressed="true"]'); if (on) cr.scrollLeft = Math.max(0, on.offsetLeft - 14); }
  $('#send').onclick = submitCreate;
  refresh();
}
function histChip(x, i, row) { const c = catOf(x.cat); return `<button type="button" class="chip" data-hist="${row}:${i}" style="flex:none" aria-pressed="${cs.title === x.name}">${c ? c[1] + ' ' : ''}${esc(x.name)}${x.rateS ? ' · ' + baht(x.rateS) + '/' + esc(x.unit || 'หน่วย') : ''}</button>`; }
function catBlock() {
  const c = catOf(cs.cat), H = home.hist || { top: [], recent: [] };
  const mine = c ? (H.top.concat(H.recent)).filter(x => x.cat === cs.cat && !c[3].some(d => d[0] === x.name)) : [];
  const row = (label, list, key) => list.length ? `<div class="lbl" style="padding:0 14px">${label}</div><div class="chips" style="flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none">${list.map((x, i) => histChip(x, i, key)).join('')}</div>` : '';
  return `<div class="sec" style="padding:12px 0 2px;display:flex;flex-direction:column;gap:6px">
    <div class="lbl" style="padding:0 14px">หมวด</div>
    <div class="chips" id="catRow" style="flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none">${HK_CATS.map(x => `<button type="button" class="chip" data-cat="${x[0]}" aria-pressed="${cs.cat === x[0]}" style="flex:none">${x[1]} ${esc(x[2])}</button>`).join('')}</div>
    ${c ? `<div class="chips">${c[3].map((x, i) => `<button type="button" class="chip" data-subcat="${i}" aria-pressed="${cs.title === x[0]}">${esc(x[0])}${x[3] ? ' · ราคาต่อ' + esc(x[2]) : x[1] === 'hours' ? ' · ต่อ' + esc(x[2]) : ''}</button>`).join('')}${mine.map(x => `<button type="button" class="chip" data-hist="cat:${esc(x.name)}" aria-pressed="${cs.title === x.name}">${esc(x.name)}</button>`).join('')}<button type="button" class="chip" id="ownName">+ ตั้งชื่อเอง</button></div>` : ''}</div>`;
}
/** ⚡ บิลที่ใช้บ่อย/ล่าสุด แตะแล้วกรอกให้ (อยู่นอกตัวเลือกเพิ่มเติม · ช่วยให้สร้างเร็ว) */
function histBlock() {
  const H = home.hist || { top: [], recent: [] };
  const row = (label, list, key) => list.length ? `<div class="lbl" style="padding:0 14px">${label}</div><div class="chips" style="flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none">${list.map((x, i) => histChip(x, i, key)).join('')}</div>` : '';
  const h = row('ใช้บ่อยในกลุ่มนี้', H.top, 'top') + row('ล่าสุด', H.recent, 'recent');
  return h ? `<div class="sec" style="padding:10px 0 6px;display:flex;flex-direction:column;gap:6px">${h}</div>` : '';
}
function rcptBlock() {
  const has = cs.rcptImg || cs.rcpt || (cs.hadRcpt && !cs.rcpt);
  return `<div class="sec item" style="padding:10px 14px;gap:12px">
    ${cs.rcptImg ? `<img src="${cs.rcptImg}" alt="รูปใบเสร็จ" style="width:46px;height:46px;object-fit:cover;border-radius:8px;flex:none">` : `<span class="tile-ic" aria-hidden="true">${ICO(IC.receipt, 22)}</span>`}
    <div class="mid"><div class="nm">${has ? 'แนบรูปใบเสร็จแล้ว' : 'รูปใบเสร็จ'}</div><div class="lbl">${has ? 'เพื่อนในบิลกดดูรูปได้' : 'AI อ่านยอดและเมนูให้ เพื่อนในบิลกดดูรูปได้'}</div></div>
    <button type="button" class="btn sm" id="rcBtn">${has ? 'เปลี่ยนรูป' : '📷 ถ่าย / เลือกรูป'}</button></div>`;
}
/** 👤 วงกลมตัวอักษรแรกของชื่อ (ข้ามสระหน้า เ แ โ ใ ไ) สีตามชื่อ */
function avatar(name, me) {
  const n = String(name || '?').trim(), ch = (n.replace(/^[เแโใไ]+/, '').match(/[ก-ฮA-Za-z0-9]/) || [n[0] || '?'])[0];
  let h = 0; for (const c of n) h = (h * 31 + c.charCodeAt(0)) % 360;
  return `<span class="av${me ? ' me' : ''}" style="--h:${h}" aria-hidden="true">${esc(ch.toUpperCase())}</span>`;
}
function personRow(p) {
  const i = cs.people.indexOf(p);
  let sub = '';
  if (p.me) sub = (cs.forUid ? 'ส่วนของคุณ (คุณเปิดบิลแทน)' : 'คุณจ่ายก่อน') + (p.on ? '' : ' · ไม่ได้หารด้วย');
  else if (cs.forUid && p.uid === cs.forUid) sub = '💳 จ่ายก่อน · ' + (p.on ? 'หารด้วย' : 'ไม่ได้หารด้วย');
  else if (p.out) sub = `ไม่อยู่ในกลุ่ม · <button type="button" class="lnk" data-by="${i}" style="padding:0;font-size:12px">${p.byUid ? esc(byName(p.byUid)) + ' จ่ายแทน' : 'ตามเก็บเอง'} (เปลี่ยน)</button>`;
  return `<div class="item ${p.on ? '' : 'off'}">
    <button type="button" class="chk${cs.popI === i ? ' pop' : ''}" data-on="${i}" aria-pressed="${p.on}" aria-label="${p.on ? 'เอาออก' : 'ใส่'} ${esc(p.name)}">${CHECK}</button>
    ${avatar(p.me ? 'ฉัน' : p.name, p.me)}
    <div class="mid ${p.on ? '' : 'dim'}"><div class="nm">${esc(p.name)}${p.me ? ' (ฉัน)' : ''}</div><div class="lbl" data-sub="${i}">${sub}</div></div>
    ${cs.mode === 'share' && p.on ? `<div class="step"><button type="button" data-sdec="${i}" aria-label="ลดสัดส่วนของ ${esc(p.name)}">−</button><span class="num">${p.share || 1} ส่วน</span><button type="button" data-sinc="${i}" aria-label="เพิ่มสัดส่วนของ ${esc(p.name)}">+</button></div>` : ''}
    ${cs.mode === 'hours' && p.on ? `<div class="step"><button type="button" data-dec="${i}" aria-label="ลดของ ${esc(p.name)}">−</button><span class="num">${p.units} ${esc(cs.unit)}</span><button type="button" data-inc="${i}" aria-label="เพิ่มของ ${esc(p.name)}">+</button></div>` : ''}
    ${cs.mode === 'custom' && p.on && !p.me ? `<label><span class="sr">ยอดของ ${esc(p.name)}</span><input class="amt-in num" type="text" inputmode="decimal" data-cus="${i}" value="${esc(p.custom)}" placeholder="0"></label>` : ''}
    <div class="amt ${p.on ? '' : 'dim'}" style="min-width:64px" data-amt="${esc(p.key)}">—</div>
  </div>`;
}
function itemsBlock() {
  const on = cs.people.filter(p => p.on);
  return `<div class="sec list" id="items">
    <div class="sec-h" style="display:flex;justify-content:space-between;align-items:center"><span>เมนู</span><button type="button" class="lnk" id="readRc" style="padding:4px 0">อ่านจากรูปใบเสร็จ</button></div>
    ${cs.items.map((it, j) => `<div>
      <div class="item" style="padding-bottom:6px">
        <label style="flex:1"><span class="sr">ชื่อเมนู</span><input type="text" data-iname="${j}" value="${esc(it.name)}" placeholder="ชื่อเมนู" style="width:100%;border:0;border-bottom:1px solid var(--line);padding:4px 0;font-weight:600;background:transparent"></label>
        <label><span class="sr">ราคา</span><input class="amt-in num" type="text" inputmode="decimal" data-iprice="${j}" value="${esc(it.price)}" placeholder="ราคา"></label>
        <button type="button" class="ib" data-idel="${j}" aria-label="ลบเมนู ${esc(it.name)}" style="min-width:36px;height:36px"><svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      </div>
      <div class="chips">${on.map(p => `<button type="button" class="chip" data-iwho="${j}" data-k="${esc(p.key)}" aria-pressed="${it.who.indexOf(p.key) > -1}">${esc(p.me ? 'ฉัน' : p.name)}</button>`).join('')}
        <button type="button" class="chip" data-iall="${j}">ทุกคน</button></div>
    </div>`).join('')}
    <button type="button" class="row-btn item" id="addItem"><span class="lnk" style="padding:0">+ เพิ่มเมนู</span></button>
  </div>`;
}
function payBlock() {
  const m = home.me, parts = [];
  if (m.qr) parts.push('QR รับเงิน (ใส่ยอดให้เอง)'); else if (m.qrImg) parts.push('รูป QR'); else if (m.ppSet) parts.push('พร้อมเพย์ ' + m.pp);
  if (m.bank) parts.push(m.bank.name + ' ' + fmtAcct(m.bank.acct));
  return `<div class="sec item">${m.bank ? bankBadge(m.bank.code, 34) : ''}<div class="mid"><div class="nm">รับเงินด้วย</div><div class="lbl">${esc(parts.join(' · ') || 'ยังไม่ได้ตั้ง เพื่อนจะไม่มี QR หรือเลขบัญชีให้โอน')}</div></div><button type="button" class="lnk" id="chgPay">${parts.length ? 'เปลี่ยน' : 'ตั้งเลย'}</button></div>`;
}
function bindCreate() {
  const A = $('#app');
  $('#cTitle').oninput = e => { cs.title = e.target.value; };
  $('#cTotal').oninput = e => { if (cs.calc) return; cs.total = e.target.value; cs.touched = true; refresh(); };
  const on = (id, f) => { const el = $(id); if (el) el.onclick = f; };
  on('#calcOn', () => { cs.calc = true; if (!cs.rate && toS(cs.total)) cs.rate = cs.total; drawCreate(); const r = $('#cRate'); if (r) r.focus(); });
  on('#calcOff', () => { cs.calc = false; drawCreate(); });
  on('#fxOn', () => { const c = 'JPY', last = fxLast(c); cs.fx = { code: c, rate: last || fxOf(c)[3], note: last ? 'เรตที่ใช้ครั้งก่อน' : 'เรตประมาณ กด ดึงเรตวันนี้ ถ้าอยากได้เรตจริง' }; drawCreate(); });
  on('#fxOff', () => { cs.fx = null; drawCreate(); });
  on('#fxLive', async () => {
    const b = $('#fxLive'); b.textContent = 'กำลังดึงเรต…';
    try { const r = await call('hk_fx', { code: cs.fx.code }); cs.fx.rate = r.rate; cs.fx.note = 'เรตกลางตลาด ' + (r.at || 'วันนี้') + ' · บัตร/ร้านแลกเงินมักแพงกว่า 1–3%'; fxLast(cs.fx.code, r.rate); drawCreate(); }
    catch (e) { toast(e.message); b.textContent = '🌐 ดึงเรตวันนี้'; }
  });
  on('#fxPaid', async () => {   // บัตรตัดจริงกี่บาท → คิดเรตกลับ (ยุติธรรมสุด เพื่อนจ่ายตามที่จ่ายจริง)
    const f = cs.parts ? cs.parts.reduce((a, pt, i) => a + toS(i === cs.cur ? cs.total : pt.total), 0) : toS(cs.total);
    if (!f) { toast('ใส่ยอดเป็น' + ((fxOf(cs.fx.code) || [])[2] || cs.fx.code) + 'ก่อน'); return; }
    const v = (await askText('ยอดที่จ่ายจริงเป็นบาท (บัตรตัด/แลกเงิน)', ''));
    const thb = toS(v || '');
    if (!thb) return;
    cs.fx.rate = Math.round(thb / f * 1e9) / 1e9; cs.fx.note = 'เรตจากยอดที่จ่ายจริง ' + baht(thb); fxLast(cs.fx.code, cs.fx.rate); drawCreate();
  });
  const fc = $('#fxCode'); if (fc) fc.onchange = () => { const last = fxLast(fc.value); cs.fx = { code: fc.value, rate: last || fxOf(fc.value)[3], note: last ? 'เรตที่ใช้ครั้งก่อน' : 'เรตประมาณ กด ดึงเรตวันนี้ ถ้าอยากได้เรตจริง' }; drawCreate(); };
  const fr2 = $('#fxRate'); if (fr2) fr2.oninput = e => { const v = Number(String(e.target.value).replace(/[^\d.]/g, '')); if (v > 0) { cs.fx.rate = v; cs.fx.note = ''; fxLast(cs.fx.code, v); } refresh(); };
  const ci = (id, f) => { const el = $(id); if (el) el.oninput = e => { cs[f] = e.target.value; refresh(); }; };
  ci('#cRate', 'rate'); ci('#cQty', 'qty');
  const cu = $('#cUnit'); if (cu) cu.oninput = e => { cs.unit = e.target.value.trim() || 'หน่วย'; };
  on('#partAdd', partAdd); on('#partAdd2', partAdd); on('#partDel', partDel);
  A.querySelectorAll('[data-part]').forEach(b => b.onclick = () => partGo(+b.dataset.part));
  const cb = $('#cBill'); if (cb) cb.oninput = e => { cs.billTitle = e.target.value; };
  on('#ownName', () => { cs.title = ''; const t = $('#cTitle'); t.value = ''; t.focus(); t.placeholder = 'ตั้งชื่อเอง เช่น ค่าเช่าไม้'; });
  A.querySelectorAll('[data-hist]').forEach(b => b.onclick = () => {
    const H = home.hist || { top: [], recent: [] }, [row, i] = b.dataset.hist.split(/:(.*)/s);
    const x = row === 'cat' ? H.top.concat(H.recent).find(y => y.name === i) : H[row][+i];
    if (!x) return;
    cs.title = x.name; if (x.cat) cs.cat = x.cat;
    if (!cs.poolEq) { cs.mode = x.mode || 'equal'; if (x.unit) cs.unit = x.unit; }
    if (x.rateS) { cs.calc = true; cs.rate = plain(x.rateS); cs.qty = ''; }
    if (cs.mode === 'items' && !cs.items.length) { cs.items.push({ name: '', price: '', who: [] }); cs.touched = !!toS(cs.total); }
    drawCreate();
  });
  A.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { cs.mode = b.dataset.mode; if (cs.mode === 'items' && !cs.items.length) { cs.items.push({ name: '', price: '', who: [] }); cs.touched = !!toS(cs.total); } drawCreate(); });
  const pa = $('#pAll'); if (pa) pa.onclick = () => {   // 👥 เลือก/เอาออกทุกคนในกลุ่มทีเดียว
    const ms = cs.people.filter(p => !p.me && !p.out && !p.byUid), on = !ms.every(p => p.on);
    ms.forEach(p => { p.on = on; if (!on) cs.items.forEach(it => { it.who = it.who.filter(k => k !== p.key); }); });
    drawCreate();
  };
  A.querySelectorAll('[data-on]').forEach(b => b.onclick = () => { const p = cs.people[+b.dataset.on]; p.on = !p.on; if (!p.on) cs.items.forEach(it => { it.who = it.who.filter(k => k !== p.key); }); cs.popI = +b.dataset.on; drawCreate(); cs.popI = null; });
  A.querySelectorAll('[data-inc]').forEach(b => b.onclick = () => { const p = cs.people[+b.dataset.inc]; p.units = Math.min(24, p.units + 0.5); drawCreate(); });
  A.querySelectorAll('[data-dec]').forEach(b => b.onclick = () => { const p = cs.people[+b.dataset.dec]; p.units = Math.max(0.5, p.units - 0.5); drawCreate(); });
  A.querySelectorAll('[data-sinc]').forEach(b => b.onclick = () => { const p = cs.people[+b.dataset.sinc]; p.share = Math.min(10, (p.share || 1) + 0.5); drawCreate(); });
  A.querySelectorAll('[data-sdec]').forEach(b => b.onclick = () => { const p = cs.people[+b.dataset.sdec]; p.share = Math.max(0.5, (p.share || 1) - 0.5); drawCreate(); });
  A.querySelectorAll('[data-cus]').forEach(i => i.oninput = () => { cs.people[+i.dataset.cus].custom = i.value; refresh(); });
  A.querySelectorAll('[data-by]').forEach(b => b.onclick = () => pickBy(cs.people[+b.dataset.by]));
  A.querySelectorAll('[data-cat]').forEach(b => b.onclick = () => { cs.cat = cs.cat === b.dataset.cat ? '' : b.dataset.cat; drawCreate(); });
  A.querySelectorAll('[data-subcat]').forEach(b => b.onclick = () => {
    const x = catOf(cs.cat)[3][+b.dataset.subcat];
    cs.title = x[0];
    if (x[2]) cs.unit = x[2];
    if (x[3]) { cs.calc = true; cs.qty = ''; }
    if (x[1] === 'hours') cs.mode = 'hours';
    else if (x[1] === 'share') cs.mode = 'share';
    else if (x[1] === 'items') { cs.mode = 'items'; if (!cs.items.length) { cs.items.push({ name: '', price: '', who: [] }); cs.touched = !!toS(cs.total); } }
    else cs.mode = 'equal';
    if (cs.poolEq) cs.mode = 'equal';   // กองหารเท่ากันทั้งกอง: เลือกหมวดย่อยได้แค่ชื่อ
    drawCreate();
  });
  $('#rcBtn').onclick = () => readReceipt($('#rcBtn'));
  const ao = $('#addOut'); if (ao) ao.onclick = addOutsider;
  const cp = $('#chgPay'); if (cp) cp.onclick = () => openMe();
  if (cs.mode === 'items') {
    A.querySelectorAll('[data-iname]').forEach(i => i.oninput = () => { cs.items[+i.dataset.iname].name = i.value; });
    A.querySelectorAll('[data-iprice]').forEach(i => i.oninput = () => { cs.items[+i.dataset.iprice].price = i.value; refresh(); });
    A.querySelectorAll('[data-idel]').forEach(b => b.onclick = () => { cs.items.splice(+b.dataset.idel, 1); drawCreate(); });
    A.querySelectorAll('[data-iwho]').forEach(b => b.onclick = () => { const it = cs.items[+b.dataset.iwho], k = b.dataset.k, x = it.who.indexOf(k); if (x > -1) it.who.splice(x, 1); else it.who.push(k); b.setAttribute('aria-pressed', x < 0); refresh(); });
    A.querySelectorAll('[data-iall]').forEach(b => b.onclick = () => { const it = cs.items[+b.dataset.iall]; it.who = cs.people.filter(p => p.on).map(p => p.key); drawCreate(); });
    $('#addItem').onclick = () => { cs.items.push({ name: '', price: '', who: [] }); drawCreate(); const ins = A.querySelectorAll('[data-iname]'); ins[ins.length - 1].focus(); };
    $('#readRc').onclick = () => readReceipt($('#readRc'));
  }
}
function refresh() {
  const all = computeAll(), r = cs.parts ? all.list[cs.cur] : all.list[0];
  if (cs.calc) { const t = $('#cTotal'); if (t) t.value = cs.total; }
  const fe = $('#fxEq'); if (fe && cs.fx) fe.textContent = '≈ ' + baht(r.T) + ' · เพื่อนโอนเป็นบาทตามเรตนี้ (เช็กเรตจริงก่อนส่ง)';
  cs.people.forEach(p => { const el = $(`[data-amt="${CSS.escape(p.key)}"]`); if (el) el.textContent = p.on ? baht(r.amt[p.key] || 0) : '—'; });
  if (cs.mode === 'items' && !cs.touched) { const t = $('#cTotal'); if (t && document.activeElement !== t) t.value = cs.total; }
  // คนที่จ่ายแทนคนนอกกลุ่ม: บอกยอดที่ต้องโอนรวม
  cs.people.forEach((p, i) => {
    if (p.me || p.out || !p.on) return;
    if (cs.forUid && p.uid === cs.forUid) return;   // 🙋 คนจ่ายก่อน (เปิดบิลแทน) ไม่มีปุ่มให้คนอื่นจ่ายแทน
    const prox = cs.people.filter(o => o.on && o !== p && o.byUid && o.byUid === p.uid);   // 🤝 คนที่ p จ่ายแทน (นอกกลุ่ม + เพื่อนในกลุ่ม)
    const el = $(`[data-sub="${i}"]`);
    if (!el) return;
    const own = p.byUid ? `<button type="button" class="lnk" data-by="${i}" style="padding:0;font-size:12px">${esc(byName(p.byUid))} จ่ายแทน (เปลี่ยน)</button>`
      : `<button type="button" class="lnk" data-by="${i}" style="padding:0;font-size:12px">ให้คนอื่นจ่ายแทน</button>`;
    el.innerHTML = (prox.length ? 'โอนรวม ' + baht((r.amt[p.key] || 0) + prox.reduce((s, o) => s + (r.amt[o.key] || 0), 0)) + ' (รวมของ ' + esc(prox.map(o => o.name).join(', ')) + ') · ' : '') + own;
    const bb = el.querySelector('[data-by]'); if (bb) bb.onclick = () => pickBy(p);
  });
  const others = cs.people.filter(p => !p.me && p.byUid !== 'me' && (cs.parts ? (all.amt[p.key] || 0) > 0 : p.on));
  const fl = $('#fl'), fr = $('#fr');
  const as = $('#allSum');
  if (as) as.innerHTML = `<div class="sec-h">รวมทั้งบิล ${baht(all.T)}</div>` + cs.people.filter(p => (all.amt[p.key] || 0) > 0).map(p => `<div class="item"><div class="mid"><div class="nm">${esc(p.me ? 'ฉัน' : p.name)}</div><div class="lbl">${esc(cs.parts.map((pt, i) => (all.list[i].amt[p.key] || 0) ? (pt.title || 'รายการ ' + (i + 1)) + ' ' + baht(all.list[i].amt[p.key]) : '').filter(Boolean).join(' · '))}</div></div><div class="amt">${baht(all.amt[p.key])}</div></div>`).join('');
  if (cs.parts) {
    if (fl) fl.textContent = others.length + ' คน' + (cs.pool ? 'ใช้ร่วมกัน' : 'ต้องจ่ายให้คุณ · รวม ' + baht(others.reduce((a, p) => a + (all.amt[p.key] || 0), 0)));
    if (fr) { const ok = all.bad < 0; fr.textContent = ok ? 'ครบ ' + cs.parts.length + ' รายการ ' + baht(all.T) : 'รายการที่ ' + (all.bad + 1) + ' ยังไม่ครบ'; fr.style.color = ok ? 'var(--ok)' : 'var(--hint)'; }
    const s2 = $('#send'); if (s2) s2.disabled = !(all.bad < 0 && (cs.pool || others.some(p => (all.amt[p.key] || 0) > 0)));
    return r;
  }
  const ee = $('#eqEach'); if (ee) ee.textContent = r.T ? 'คนละ ' + baht(Math.floor(r.T / Math.max(1, cs.poolN))) : '';
  const owers = cs.forUid ? cs.people.filter(p => p.on && p.uid !== cs.forUid && p.byUid !== cs.forUid) : others;   // 🙋 เปิดบิลแทน: คนที่ต้องโอนให้คนจ่ายก่อน (รวมตัวเรา)
  if (fl) fl.textContent = cs.pool ? 'จ่ายจากกอง · ' + (others.length + 1) + ' คนใช้ร่วมกัน' : owers.length + ' คนต้องจ่ายให้' + (cs.forUid ? ' ' + cs.forName : 'คุณ') + ' · รวม ' + baht(owers.reduce((s, p) => s + (r.amt[p.key] || 0), 0));
  const anyone = others.some(p => (r.amt[p.key] || 0) > 0);
  // แบบรายคน: ติ๊กเพื่อนแต่ยังไม่ใส่ยอด = ยังส่งไม่ได้ (เดิมส่งได้ เพื่อนได้บิล ฿0)
  const zero = cs.mode === 'custom' && !cs.pool ? others.filter(p => !(r.amt[p.key] > 0)) : [];
  const ready = r.T && r.diff === 0 && !r.orphan && anyone && !zero.length;
  if (fr) { fr.textContent = !r.T ? 'ใส่ยอดรวม' : zero.length && r.diff === 0 ? 'ยังไม่ใส่ยอดของ ' + zero.map(p => p.name).slice(0, 3).join(', ') + ' (เอาติ๊กออกถ้าไม่ต้องจ่าย)' : r.orphan ? 'เมนูที่ยังไม่เลือกคน ' + r.orphan + ' รายการ' : r.diff > 0 ? 'ยังขาด ' + baht(r.diff) : r.diff < 0 ? 'เกิน ' + baht(-r.diff) : !anyone ? 'ติ๊กเพื่อนที่หารด้วย' : 'ยอดครบ ' + baht(r.T); fr.style.color = ready ? 'var(--ok)' : r.diff < 0 ? 'var(--bad)' : 'var(--hint)'; }
  const s = $('#send'); if (s) { if (!s.dataset.lbl) s.dataset.lbl = s.textContent; s.disabled = !ready; s.textContent = ready ? s.dataset.lbl : (fr && fr.textContent && !/^ยอดครบ/.test(fr.textContent) ? fr.textContent : s.dataset.lbl); }   // ปุ่มกดไม่ได้ = บอกว่าขาดอะไร
  return r;
}
/* แผ่น (dialog) = 1 ขั้นใน history → ปุ่มย้อนของเครื่องปิดแผ่น (เดิมบนหน้าแรกกดย้อนแล้วเว็บปิด) */
let dlgPop = false, dlgSkip = false;
function dlg(html, bind) {
  $('#dlgIn').innerHTML = html; const d = $('#dlg');
  if (!d.open) {
    d.showModal();
    try { history.pushState({ hk: 1, dlg: 1 }, ''); } catch (e) {}
    d.addEventListener('close', () => { if (dlgPop) { dlgPop = false; return; } if (history.state && history.state.dlg) { dlgSkip = true; history.back(); } }, { once: true });
  }
  bind && bind(d);
}
function byOptions(sel, who) {
  const mem = cs.people.filter(p => !p.me && !p.out && p !== who && !p.byUid);   // คนที่มีคนจ่ายแทนอยู่แล้ว จ่ายแทนคนอื่นต่อไม่ได้ (กันซ้อน)
  return `<option value="">${who && !who.out ? 'จ่ายเอง' : 'ไม่มี (ฉันตามเก็บเอง)'}</option><option value="me" ${sel === 'me' ? 'selected' : ''}>ฉันจ่ายแทน</option>` + mem.map(p => `<option value="${esc(p.uid)}" ${sel === p.uid ? 'selected' : ''}>${esc(p.name)} จ่ายแทน</option>`).join('');
}
function addOutsider() {
  dlg(`<h1 style="font-size:18px">เพิ่มคนนอกกลุ่ม</h1>
    <label class="field"><span class="lbl">ชื่อ</span><input id="oName" type="text" maxlength="30" placeholder="เช่น ต้น"></label>
    <label class="field"><span class="lbl">ใครจ่ายแทน</span><select id="oBy">${byOptions('')}</select></label>
    <div class="lbl">ยอดของคนนี้จะไปรวมกับคนที่จ่ายแทน และตอนทวงจะแท็กคนนั้น</div>
    <div class="row2"><button class="btn" type="button" id="oX">ยกเลิก</button><button class="btn ink" type="button" id="oOk">เพิ่ม</button></div>`, d => {
    $('#oName').focus();
    $('#oX').onclick = () => d.close();
    $('#oOk').onclick = () => {
      const n = $('#oName').value.trim().replace(/^\+/, '');
      if (!n) return $('#oName').focus();
      if (cs.people.some(p => p.out && p.name === n)) { toast('มีชื่อนี้แล้ว'); return; }
      cs.people.push({ key: 'o:' + n, uid: '', name: n, on: true, units: 2, custom: '', out: true, byUid: $('#oBy').value });
      d.close(); drawCreate();
    };
  });
}
function pickBy(p) {
  dlg(`<h1 style="font-size:18px">ใครจ่ายแทน ${esc(p.name)}</h1>
    <label class="field"><span class="lbl">เลือก</span><select id="oBy">${byOptions(p.byUid, p)}</select></label>
    <div class="lbl">ยอดของ ${esc(p.name)} จะไปรวมกับคนที่จ่ายแทน ตอนทวงจะทวงคนนั้นแทน</div>
    <div class="row2">${p.out ? '<button class="btn" type="button" id="oDel">เอาออกจากบิล</button>' : '<button class="btn" type="button" id="oX">ยกเลิก</button>'}<button class="btn ink" type="button" id="oOk">ตกลง</button></div>`, d => {
    $('#oOk').onclick = () => { p.byUid = $('#oBy').value; if (p.byUid) cs.people.forEach(o => { if (o !== p && o.byUid && o.byUid === p.uid) o.byUid = p.byUid; }); d.close(); drawCreate(); };
    const del = $('#oDel'); if (del) del.onclick = () => { cs.people.splice(cs.people.indexOf(p), 1); d.close(); drawCreate(); };
    const x = $('#oX'); if (x) x.onclick = () => d.close();
  });
}

async function shrink(file, max, q) {
  const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = URL.createObjectURL(file); });
  const s = Math.min(1, max / Math.max(img.width, img.height));
  const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  URL.revokeObjectURL(img.src);
  return c.toDataURL('image/jpeg', q || 0.82).split(',')[1];
}
function pickFile() {
  return new Promise(ok => { const f = $('#file'); f.value = ''; f.onchange = () => ok(f.files[0] || null); f.click(); });
}
async function readReceipt(b) {
  try { if (!(await aiGate(true))) return toast('ใส่ยอดเองได้เลย'); } catch (e) { return toast(e.message); }
  const file = await pickFile();
  if (!file) return;
  if (b) { b.textContent = 'กำลังอ่าน…'; b.disabled = true; }
  try {
    const data = await shrink(file, 1600, 0.85);
    cs.rcptImg = 'data:image/jpeg;base64,' + await shrink(file, 160, 0.7);
    // 🔍 AI อ่าน 5–10 วิ: แมวนักสืบเต็มจอ (เดิมบอกแค่ข้อความบนปุ่ม)
    const ov = window.MKCat && MKCat.overlay ? MKCat.overlay('detective', 'ส่องใบเสร็จทีละบรรทัด… รอสักครู่นะ', 300) : null;
    let r; try { r = await call('hk_read', { data: data, keep: true }); } finally { if (ov) ov(); }
    applyReceipt(r);
  } catch (e) { toast(e.message); }
  drawCreate();
}
/** 🧾 ใบเสร็จที่ส่งในกลุ่ม (การ์ด "หารบิลนี้" ?rc=) → หน้าสร้างบิลที่กรอกให้แล้ว · เฉพาะคนส่งรูป */
async function openRcq(id) {
  $('#app').innerHTML = loader('c', true);
  try {
    const d = await call('hk_rcq', { id: id });
    if (d.notyou) { toast('ใบเสร็จนี้ของ ' + d.who + ' · ให้ ' + d.who + ' แตะ "หารบิลนี้" เอง'); return show('home', true); }
    openCreate(null, true);
    applyReceipt(d.r);
  } catch (e) { toast(e.message); show('home', true); }
}
/** 🙋 ข้อเสนอเปิดบิลแทน (?pd=): คนจ่ายก่อน = ตรวจแล้วยืนยัน/ไม่ใช่ · คนเปิด = รอ/ยกเลิก · คนอื่น = ดูอย่างเดียว */
async function openPd(id, root) {
  $('#app').innerHTML = loader('c', true);
  let d; try { d = (await call('hk_pd', { id: id, op: 'view' })).pd; } catch (e) { toast(e.message); stack = []; view = { name: 'home' }; return draw(); }
  $('#ttl').textContent = 'เปิดบิลแทน';
  const P = esc(d.forName), rows = [`<div class="item"><div class="mid"><div class="nm">${P} (จ่ายก่อน)</div></div><div class="amt">${d.payerShareS ? baht(d.payerShareS) : '—'}</div></div>`]
    .concat(d.rows.map(r => `<div class="item"><div class="mid"><div class="nm">${esc(r.name)}</div><div class="lbl">โอนให้ ${P}</div></div><div class="amt">${baht(r.amtS)}</div></div>`)).join('');
  $('#app').innerHTML = `<div class="cr-head"><div style="min-width:0"><h1>${esc(d.title)}</h1><div class="sub">${esc(d.by)} เปิดบิลนี้แทน ${P} · ยอดรวม ${baht(d.totalS)}</div></div></div>
    <div class="sec" style="padding:12px 14px"><div class="nm">${d.mine ? '🙋 ตรวจว่าถูกต้องไหม' : '⏳ รอ ' + P + ' ยืนยัน'}</div><div class="lbl">${d.mine ? 'กดยืนยัน = บิลนี้เป็นของคุณ เพื่อนโอนเข้าบัญชีคุณ แมวตรวจสลิปและทวงให้ · ยอดผิด ยืนยันแล้วกดแก้บิลได้' : 'บิลยังไม่ทวงใคร จนกว่า ' + P + ' จะกดยืนยัน (ภายใน 3 วัน)'}</div></div>
    <div class="sec list"><div class="sec-h">ยอดของแต่ละคน</div>${rows}</div>
    ${d.mine ? '<button class="btn ink" type="button" id="pdOk">✅ ถูกต้อง เปิดบิลเลย</button><button class="btn" type="button" id="pdEd">✏️ แก้ไขก่อนยืนยัน</button><button class="btn ghost" type="button" id="pdNo">ไม่ใช่บิลที่ฉันจ่าย</button>' : d.maker ? '<button class="btn" type="button" id="pdNo">ยกเลิกบิลที่เปิดแทน</button>' : ''}
    <button class="btn ghost" type="button" id="pdHome">กลับหน้าแรก</button>`;
  $('#foot').classList.add('hide');
  $('#pdHome').onclick = () => { stack = []; view = { name: 'home' }; draw(); };
  const ok = $('#pdOk'); if (ok) ok.onclick = async () => {
    busy(ok, true);
    try {
      const r = await call('hk_pd', { id: id, op: 'ok', inChat: inChat() });
      fxBurst(ok, 22); const sent = await postToChat(r.msg);
      toast(sent ? 'เปิดบิลแล้ว ส่งเข้ากลุ่มแล้ว' : 'เปิดบิลแล้ว');
      await loadHome(); stack = [{ name: 'home' }]; view = { name: 'track', bill: r.bill, unsent: !sent ? r.msg : null }; draw();
    } catch (e) { toast(e.message); busy(ok, false); }
  };
  const ed = $('#pdEd'); if (ed) ed.onclick = () => pdEdit(id, d);
  const no = $('#pdNo'); if (no) no.onclick = async () => {
    if (!(await askOk(d.mine ? 'บอกกลุ่มว่าบิล "' + d.title + '" ไม่ใช่บิลที่คุณจ่ายก่อน? ข้อเสนอนี้จะถูกลบ' : 'ยกเลิกบิล "' + d.title + '" ที่เปิดแทน ' + d.forName + '?', { danger: true }))) return;
    busy(no, true);
    try { const r = await call('hk_pd', { id: id, op: 'no', inChat: inChat() }); if (r.msg) postToChat(r.msg).catch(() => {}); toast('ลบแล้ว'); stack = []; view = { name: 'home' }; draw(); }
    catch (e) { toast(e.message); busy(no, false); }
  };
}
/** ✏️ แก้ข้อเสนอก่อนยืนยัน: เปิดหน้าสร้างบิลแบบ "รายคน" ใส่ยอดเดิมของทุกคนไว้ให้ · กดส่ง = ยืนยันด้วยยอดที่แก้ (hk_pd ok + edit) */
function pdEdit(id, d) {
  const e = d.edit || {};
  openCreate();
  cs.pdId = id; cs.title = e.title || d.title; cs.total = plain(e.totalS || d.totalS); cs.touched = true; cs.mode = 'custom';
  cs.cat = e.cat || cs.cat; cs.hideOthers = !!e.hideOthers; if (e.rcpt) cs.rcpt = e.rcpt;
  const me = cs.people.find(p => p.me); me.on = (e.payerShareS || 0) > 0; me.custom = plain(e.payerShareS || 0);
  cs.people.forEach(p => { if (!p.me) { p.on = false; p.custom = ''; } });
  (e.members || []).forEach(x => {
    let p = x.uid ? cs.people.find(q => q.uid === x.uid) : null;
    if (!p) { p = { key: x.uid || 'o:' + x.name, uid: x.uid || '', name: x.name || 'เพื่อน', out: !x.uid, units: 2, custom: '' }; cs.people.push(p); }
    p.on = true; p.custom = plain(x.amtS || 0); p.byUid = x.byUid || '';
  });
  drawCreate();
  toast('แก้ยอดได้เลย กดส่ง = ยืนยันเปิดบิลด้วยยอดใหม่');
}
/* ===================== 🍜 กินไหนดี: เสนอ + โหวต + สุ่ม ===================== */
let eatTimer = null, eatFxP = null;
const EAT_MAX = 12;   // = Group.gs EAT_MAX
/** ประเภทที่ติ๊กให้ตอนเปิด: ประจำของกลุ่มก่อน แล้วเติมให้ครบ 8 (เหลือที่ให้เพื่อนเสนอ) */
const GO_TYPES = ['คาเฟ่/ของหวาน', 'คาราโอเกะ', 'ดูหนัง', 'ตีแบด', 'พิกเกิลบอล', 'เตะบอล', 'นั่งชิลฟังเพลง', 'เดินห้าง', 'บอร์ดเกม', 'โบว์ลิ่ง', 'ดูซีรีส์ที่บ้าน', 'ไปเที่ยวทะเล'];   // 🧭 ไปไหนต่อดี = Group.gs GO_TYPES
const eatWhat = k => k === 'go' ? 'ที่ไป' : k === 'type' ? 'ประเภท' : 'ร้าน';
const eatSeed = (h, k) => { if (k === 'shop') return []; const l = ((h.favs || {})[k] || []).slice(0, 8); (k === 'go' ? h.goTypes || GO_TYPES : h.types).forEach(n => { if (l.length < 8 && !l.some(x => x.toLowerCase() === n.toLowerCase())) l.push(n); }); return l; };
function eatFx() {   // 🎊 ฉากจับฉลาก (eatfx.js โหลดตอนใช้)
  const me = document.querySelector('script[src*="hk.js"]'), q = me ? (me.getAttribute('src').split('?')[1] || '') : '';
  return eatFxP = eatFxP || new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = 'eatfx.js' + (q ? '?' + q : ''); sc.onload = () => ok(window.EatFX); sc.onerror = () => { eatFxP = null; no(new Error('โหลดฉากสุ่มไม่สำเร็จ')); }; document.head.appendChild(sc); });
}
/** เล่นฉากจับฉลากครั้งเดียวต่อโหวต (คนเปิดเห็นตอนกด · คนอื่นเห็นตอนเปิดหน้าหลังสุ่ม) · ชนะโหวตตรงๆ = ไม่เล่น */
async function eatShow(e) {
  if (!e || e.st !== 'done' || e.win < 0 || e.how === 'vote') return;
  const k = 'hk:eatSeen:' + e.id; try { if (localStorage.getItem(k)) return; localStorage.setItem(k, '1'); } catch (er) {}
  try { const F = await eatFx(); await F.play(e.sty, e.opts.map(o => ({ n: o.n, e: eatEmo(o.n, e.kind) })), e.win, { title: e.title, how: e.how, seed: e.id }); } catch (er) { console.warn(er); }
}
function eatStop() { clearInterval(eatTimer); eatTimer = null; }
async function drawEat() {
  eatStop();
  $('#ttl').textContent = (view.eat ? view.eat.kind : view.k) === 'go' ? 'ไปไหนต่อดี' : 'กินไหนดี';
  if (view.id === 'new') return drawEatNew();
  if (!view.eat) {
    $('#app').innerHTML = loader('c', true);
    try { view.eat = (await call('hk_eat', { op: 'view', id: view.id, inChat: inChat() })).eat; } catch (e) { toast(e.message); stack = []; view = { name: 'home' }; return draw(); }
  }
  if (view.eat.kind === 'go') $('#ttl').textContent = 'ไปไหนต่อดี';
  paintEat();
  eatShow(view.eat);
}
function drawEatNew() {
  const k = view.k === 'type' || view.k === 'go' ? view.k : 'shop', G = k === 'go', what = eatWhat(k);
  view.mins = view.mins == null ? 15 : view.mins;
  view.seed = view.seed || [];
  const paint = (hist, types) => {
    view.extra = view.extra || {}; const ex = view.extra[k] = view.extra[k] || [];   // ➕ v223 พิมพ์เพิ่มร้าน/ประเภทเองก่อนเปิด
    const favs = ((view.hist || {}).favs || {})[k] || [], isFav = n => favs.some(f => f.toLowerCase() === n.toLowerCase());   // ⭐ ร้าน/ประเภทประจำของกลุ่ม ขึ้นก่อน (จำเฉพาะที่กดดาว)
    const base = G ? (view.hist || {}).goTypes || GO_TYPES : k === 'type' ? types : [];
    const pool = favs.slice(); (k === 'shop' ? hist : base).concat(ex).forEach(n => { if (!pool.some(x => x.toLowerCase() === n.toLowerCase())) pool.push(n); });
    const chip = n => { const star = base.indexOf(n) < 0, f = isFav(n); return `<span class="eat-cw${star ? ' st' : ''}"><button type="button" class="chip" data-es="${esc(n)}" aria-pressed="${view.seed.indexOf(n) > -1}">${eatEmo(n, k, 1)}${esc(n)}</button>${star ? `<button type="button" class="eat-star" data-ef="${esc(n)}" aria-pressed="${f}" aria-label="${f ? 'เลิกเป็น' : 'ตั้งเป็น'}${what}ประจำ: ${esc(n)}">${f ? '★' : '☆'}</button>` : ''}</span>`; };
    $('#app').innerHTML = `<div class="eat-hero"><div class="eat-k">${G ? '🧭 ไปไหนต่อดี' : '🍜 กินไหนดี'} · ${view.mode === 'spin' ? 'แมวสุ่มให้ทั้งกลุ่ม' : 'โหวตกันทั้งกลุ่ม'}</div><h1 class="eat-t">${G ? 'กินเสร็จแล้ว ไปไหนต่อดี?' : k === 'type' ? 'มื้อนี้กินอะไรดี?' : 'มื้อนี้กินร้านไหนดี?'}</h1><div class="eat-meta"><span>ใครก็เสนอได้</span>${view.mode === 'spin' ? '<span>คนเปิดเป็นคนกดสุ่ม</span>' : '<span>คนละ 1 เสียง</span>'}<span>เปลี่ยนใจทีหลังได้</span></div></div>
      <div class="eat-modes" role="group" aria-label="วิธีเลือก"><button type="button" class="eat-md" data-emd="vote" aria-pressed="${view.mode !== 'spin'}"><b>🗳 โหวต</b><span>ทุกคนเสนอ + โหวต<br>เสียงมากสุดชนะ</span></button><button type="button" class="eat-md" data-emd="spin" aria-pressed="${view.mode === 'spin'}"><b>🎲 สุ่ม</b><span>ทุกคนเสนอเข้าวงล้อ<br>แมวสุ่มให้</span></button></div>
      <div class="tabs" role="group" aria-label="เลือกอะไร"><button type="button" class="tab" data-ek="type" aria-pressed="${k === 'type'}">🍜 อาหาร</button><button type="button" class="tab" data-ek="shop" aria-pressed="${k === 'shop'}">🏪 ร้าน</button><button type="button" class="tab" data-ek="go" aria-pressed="${G}">🧭 ไปไหนต่อ</button></div>
      <div class="sec" style="padding:12px 14px;display:flex;flex-direction:column;gap:8px"><div class="nm">${G ? 'ที่ไปให้เลือก' : k === 'type' ? 'ประเภทอาหาร' : 'ร้านให้เลือก'} <span class="eat-cnt" id="eCnt">${view.seed.length}/${EAT_MAX}</span> <span class="lbl">แตะชื่อเพื่อเลือก · แตะ ☆ ให้กลุ่มจำเป็น${what}ประจำ</span></div>
        <div class="chips">${pool.length ? pool.map(chip).join('') : '<span class="lbl">ยังไม่มีประวัติร้านในกลุ่มนี้ พิมพ์ชื่อร้านเพิ่มได้เลย หรือเปิดไว้ก่อนให้เพื่อนช่วยเสนอ</span>'}</div>
        <div class="eat-add"><input id="eAdd" type="text" maxlength="30" aria-label="เพิ่มตัวเลือก" placeholder="${G ? 'เพิ่มที่ไป เช่น สวนสนุก' : k === 'type' ? 'เพิ่มประเภท เช่น ข้าวมันไก่' : 'เพิ่มชื่อร้าน เช่น เจ๊ไฝ'}"><button type="button" class="btn sm ink" id="eAddB">＋ เพิ่ม</button></div></div>
      <div class="sec" style="padding:12px 14px;display:flex;flex-direction:column;gap:10px">
        <label class="field"><span class="lbl">หัวข้อ (ไม่ใส่ก็ได้)</span><input id="eTitle" type="text" maxlength="40" placeholder="${G ? 'ไปไหนต่อดี' : k === 'type' ? 'มื้อนี้กินอะไรดี' : 'มื้อนี้กินร้านไหนดี'}" value="${esc(view.t ? 'กิน' + view.t + ' ร้านไหนดี' : '')}"></label>
        <div><div class="lbl">${view.mode === 'spin' ? 'สุ่มเองเมื่อครบเวลา (หรือกดสุ่มก่อนก็ได้)' : 'ปิดโหวตใน'}</div><div class="chips">${[0, 10, 15, 30, 60].map(m => `<button type="button" class="chip" data-em="${m}" aria-pressed="${view.mins === m}">${m ? m + ' นาที' : 'ไม่ตั้งเวลา'}</button>`).join('')}</div></div>
      </div>`;
    const lv = eatLive(); if (lv.length) $('#app').querySelector('.eat-hero').insertAdjacentHTML('afterend', `<div class="sec list"><div class="sec-h">เปิดอยู่ในกลุ่มตอนนี้<span class="cnt">${lv.length}</span></div>${lv.map(e => `<button type="button" class="row-btn item" data-eo="${esc(e.id)}"><span class="todo-ic" aria-hidden="true">${e.mode === 'spin' ? '🎲' : '🗳'}</span><div class="mid"><div class="nm">${esc(e.title)}</div><div class="lbl">${e.st === 'due' ? 'หมดเวลาแล้ว · ดูผล' : e.n + ' ตัวเลือก · ' + e.v + ' คนเลือกแล้ว'}</div></div><span class="chev" aria-hidden="true">›</span></button>`).join('')}<div class="lbl" style="padding:8px 14px 10px">เข้าร่วมอันที่เปิดอยู่ได้เลย ไม่ต้องเปิดซ้ำ</div></div>`);
    document.querySelectorAll('[data-eo]').forEach(b => b.onclick = () => show({ name: 'eat', id: b.dataset.eo }));
    foot(`<button class="btn ink" type="button" id="eGo">${view.mode === 'spin' ? '🎲 ชวนเพื่อนเสนอแล้วสุ่ม' : '🗳 เปิดโหวตในกลุ่ม'}</button>`);
    document.querySelectorAll('[data-emd]').forEach(b => b.onclick = () => { view.mode = b.dataset.emd; paint(hist, types); });
    document.querySelectorAll('[data-ek]').forEach(b => b.onclick = () => { view.k = b.dataset.ek; view.t = ''; view.seed = view.hist ? eatSeed(view.hist, view.k) : []; drawEatNew(); });
    document.querySelectorAll('[data-em]').forEach(b => b.onclick = () => { view.mins = +b.dataset.em; paint(hist, types); });
    const addOne = () => { const n = $('#eAdd').value.trim().replace(/\s+/g, ' ').slice(0, 30); if (!n) return; if (view.seed.length >= EAT_MAX && !view.seed.some(x => x.toLowerCase() === n.toLowerCase())) return toast('เลือกได้ไม่เกิน ' + EAT_MAX + ' ตัวเลือก แตะอันที่ไม่เอาออกก่อน'); if (pool.some(x => x.toLowerCase() === n.toLowerCase())) { if (view.seed.indexOf(n) < 0) view.seed.push(n); } else { ex.push(n); view.seed.push(n); } paint(hist, types); setTimeout(() => { const i = $('#eAdd'); if (i) i.focus(); }, 30); };
    $('#eAddB').onclick = addOne; $('#eAdd').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); addOne(); } };
    document.querySelectorAll('[data-ef]').forEach(b => b.onclick = async () => {
      const n = b.dataset.ef, on = !isFav(n); b.disabled = true;
      try { const d = await call('hk_eat', { op: 'fav', kind: k, name: n, on: on }); view.hist = Object.assign({ hist, types }, view.hist, { favs: d.favs }); if (!on && !pool.some(x => x !== n && x.toLowerCase() === n.toLowerCase()) && ex.indexOf(n) < 0) ex.push(n); toast(on ? '⭐ จำ ' + n + ' เป็น' + what + 'ประจำของกลุ่มแล้ว' : 'เอา ' + n + ' ออกจากรายการประจำแล้ว'); const ti = $('#eTitle').value; paint(hist, types); $('#eTitle').value = ti; }
      catch (e) { toast(e.message); b.disabled = false; }
    });
    document.querySelectorAll('[data-es]').forEach(b => b.onclick = () => { const n = b.dataset.es, i = view.seed.indexOf(n); if (i < 0 && view.seed.length >= EAT_MAX) return toast('เลือกได้ไม่เกิน ' + EAT_MAX + ' ตัวเลือก แตะอันที่ไม่เอาออกก่อน'); if (i > -1) view.seed.splice(i, 1); else view.seed.push(n); b.setAttribute('aria-pressed', i < 0); $('#eCnt').textContent = view.seed.length + '/' + EAT_MAX; });
    $('#eGo').onclick = async () => {
      const btn = $('#eGo'); busy(btn, true);
      try {
        const d = await call('hk_eat', { op: 'new', kind: k, mode: view.mode === 'spin' ? 'spin' : 'vote', title: $('#eTitle').value, mins: view.mins, opts: view.seed, inChat: inChat() });
        const sent = d.msg ? await postToChat(d.msg) : true;
        toast(sent ? 'ส่งเข้ากลุ่มแล้ว' : 'เปิดแล้ว');
        view = { name: 'eat', id: d.eat.id, eat: d.eat }; stack = [{ name: 'home' }]; draw();
      } catch (e) { toast(e.message); busy(btn, false); }
    };
  };
  if (view.hist) return paint(view.hist.hist, view.hist.types);
  $('#app').innerHTML = loader('c', true);
  call('hk_eat', { op: 'hist' }).then(h => { view.hist = h; if (!view.seed.length) view.seed = eatSeed(h, k); paint(h.hist, h.types); }).catch(e => { toast(e.message); paint([], []); });
}
/* 🍽 ไอคอนเส้นชุดเดียว (viewBox 32 · เส้น 2) ในกรอบมนสีอ่อนตามประเภท · ร้าน = หน้าร้านหูแมว */
const EAT_ICO = [
  [/คาราโอเกะ|ร้องเพลง|ฟังเพลง|ดนตรี/, '#a8327e', 'M20 4a6 6 0 1 1-4 10.5L7 25l-3-3L14.500 12A6 6 0 0 1 20 4zM15 9l8 8M24 21v6M24 21l4 1.500M22 27a2 1.500 0 1 0 2 0'],
  [/ดูหนัง|โรงหนัง|ภาพยนตร์/, '#b0203a', 'M4 10h24v5a2.500 2.500 0 0 0 0 5v5H4v-5a2.500 2.500 0 0 0 0-5zM20 11v13M12 14l4 3.500-4 3.500z'],
  [/แบด/, '#1f7fc0', 'M9 5l4 12M23 5l-4 12M16 4v13M9 5h14M11 11h10M12 17h8v3a4 4 0 0 1-8 0z'],
  [/พิกเกิล|เทนนิส|ปิงปอง/, '#6a3fc0', 'M8 4h9a4 4 0 0 1 4 4v7a4 4 0 0 1-4 4h-2v8h-5v-8H8a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4zM25 19a3 3 0 1 0 .01 0'],
  [/บอล/, '#2f7d2f', 'M16 4a12 12 0 1 0 .01 0zM16 11l5 3.600-2 5.800h-6l-2-5.800zM16 4v7M27.400 12.500L21 14.600M23 25.700l-4-5.300M9 25.700l4-5.300M4.600 12.500L11 14.600'],
  [/ห้าง|ช้อป/, '#c2486a', 'M6 11h20l-2 16H8zM11 14V9a5 5 0 0 1 10 0v5'],
  [/บอร์ดเกม|เกม/, '#c98a12', 'M7 7h18v18H7zM11.500 11.500h.01M20.500 11.500h.01M16 16h.01M11.500 20.500h.01M20.500 20.500h.01'],
  [/โบว์ลิ่ง/, '#3f6fb0', 'M12 11a8 8 0 1 0 .01 0zM10 15h.01M14 15h.01M12 18h.01M24 27h-4c-1-5 1-7 1-10s-1-4-1-7 1-5 2-5 2 2 2 5-1 4-1 7 2 5 1 10z'],
  [/ซีรีส์|ที่บ้าน|อยู่บ้าน/, '#3a4fc0', 'M4 7h24v15H4zM11 27h10M16 22v5M14 11l5 3.500-5 3.500z'],
  [/เที่ยว|ภูเขา|แคมป์|ต่างจังหวัด/, '#17807e', 'M3 26L12 10l5 8 3-5 9 13zM23 5a3 3 0 1 0 .01 0'],
  [/ชาบู|สุกี้/, '#e5533d', 'M5 15h22v3a9 9 0 0 1-9 9h-4a9 9 0 0 1-9-9zM3 16h2M27 16h2M16 15v12M11 11c-1.2-1.6.8-2.6-.2-5M16 11c-1.2-1.6.8-2.6-.2-5M21 11c-1.2-1.6.8-2.6-.2-5'],
  [/หมูกระทะ/, '#d9672a', 'M3 23h26M6 23a10 10 0 0 1 20 0M11 15l2 3M16 13v4M21 15l-2 3M8 27h16'],
  [/ปิ้งย่าง|ย่าง|bbq|เนื้อย่าง/i, '#c2491d', 'M5 19h22M8 19l2 8M24 19l-2 8M10 27h12M6 6l20 7M11 7.2l3 1-1 3-3-1zM17.5 9.4l3 1-1 3-3-1z'],
  [/ส้มตำ|อีสาน/, '#3f9b48', 'M5 17h22l-3 9H8zM21 3l-5 12M14 9c-3-1-5 1-5 4 3 0 5-1 5-4z'],
  [/ญี่ปุ่น|ซูชิ|ราเมง|ญป/, '#d6455f', 'M6 19h20v5a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2zM5 19c3-6 19-6 22 0M15 19v7M12 15.5l2 2.5M18 14.5l2 2.5'],
  [/เกาหลี/, '#e07b2d', 'M5 15h22c0 7-5 11-11 11S5 22 5 15zM13 12.5a3 2 0 1 0 6 0 3 2 0 1 0-6 0M9 15l2-3M23 15l-2-3M25 3l-5 9'],
  [/ก๋วยเตี๋ยว|บะหมี่|เส้น/, '#c98a12', 'M5 16h22c0 6-5 10-11 10S5 22 5 16zM8 16c2-2.5 3.5 2.5 5.5 0s3.5 2.5 5.5 0 3.5 2.5 5 0M19 3l-3 11M25 4l-5 10'],
  [/ตามสั่ง|ข้าว|กะเพรา/, '#d8a20e', 'M3 21c0-3.3 5.8-6 13-6s13 2.7 13 6-5.8 6-13 6-13-2.7-13-6zM10 17c0-3 3-5 6-5s6 2 6 5M16 11a2.5 2.5 0 1 0 .01 0'],
  [/บุฟเฟ่ต์/, '#8b5bd6', 'M4 23h24M6 23a10 10 0 0 1 20 0M16 11v2M13.5 11h5M7 27h18'],
  [/ทะเล|กุ้ง|ปู|หอย/, '#2f86c9', 'M24 8c-8 0-14 5-14 12 0 3 2 5 5 5M14 13l3 3M12 17l4 1M12 21l4-1M15 25l-3 3M15 25l1 4M24 8l4-3M24 8l4 1M21 11.5h.01'],
  [/คาเฟ่|หวาน|เค้ก|ไอติม|ขนม/, '#a0643a', 'M6 14h16v6a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6zM22 16h2a3 3 0 0 1 0 6h-2M14 11l-2-2a1.6 1.6 0 0 1 2-2.4 1.6 1.6 0 0 1 2 2.4z'],
  [/ฟาสต์|เบอร์เกอร์|พิซซ่า|ไก่ทอด/, '#e0582f', 'M6 15a10 7 0 0 1 20 0zM6 18c2 1.2 3-1 5 0s3-1 5 0 3-1 5 0 3-1 5 0M5 21h22M7 24h18a2 2 0 0 1-2 3H9a2 2 0 0 1-2-3z'],
  [/หม่าล่า|จีน|ติ่มซำ|เสฉวน/, '#d1352b', 'M20 8c-6 2-11 8-12 16 5-3 11-8 13-14zM20 8c1-2 3-3 5-3M6 27l3-3'],
  [/สเต๊ก|เนื้อ/, '#9c4a2a', 'M6 13c4-5 15-6 20 0 3 4 0 10-6 11-8 1-17-4-14-11zM12 15a3 3 0 1 0 6 0 3 3 0 1 0-6 0'],
  [/กาแฟ|ชา|เครื่องดื่ม/, '#7a5230', 'M7 12h14l-2 15H9zM21 15h2a3 3 0 0 1 0 6h-3M12 8c-1-1.5 1-2.5 0-4M16 8c-1-1.5 1-2.5 0-4']];
const EAT_ICO_GO = ['#17807e', 'M16 28C10 21 7 17 7 13a9 9 0 0 1 18 0c0 4-3 8-9 15zM16 10a3 3 0 1 0 .01 0'];
const EAT_ICO_FOOD = ['#c9921a', 'M10 4v8a3 3 0 0 0 6 0V4M13 4v24M22 4c-3 0-4 4-4 7s2 4 4 4 4-1 4-4-1-7-4-7zM22 15v13'];
const EAT_ICO_SHOP = ['#b3261e', 'M5 10h22l-2-5H7zM5 10a2.75 2.75 0 0 0 5.5 0 2.75 2.75 0 0 0 5.5 0 2.75 2.75 0 0 0 5.5 0 2.75 2.75 0 0 0 5.5 0M7 13v13h18V13M13 26v-7h6v7M7.5 5l1.5-3 1.5 3M21.5 5l1.5-3 1.5 3'];
function eatEmo(n, k, sm) {
  const hit = EAT_ICO.find(x => x[0].test(n)), base = k === 'go' ? EAT_ICO_GO : k === 'type' ? EAT_ICO_FOOD : EAT_ICO_SHOP, c = hit ? hit[1] : base[0], d = hit ? hit[2] : base[1];
  return `<span class="eat-ic${sm ? ' sm' : ''}" style="--c:${c}"><svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="${d}"/></svg></span>`;
}
const eatAv = n => `<span class="eat-av" title="${esc(n)}">${esc((String(n || '?').trim().replace(/^[เแโใไ]+/, '') || '?').slice(0, 1).toUpperCase())}</span>`;
function paintEat() {
  $('#foot').classList.add('hide');
  const e = view.eat, open = e.st === 'open', max = Math.max(0, ...e.opts.map(o => o.c));
  const order = e.opts.map((o, i) => i); if (!open) order.sort((a, b) => e.opts[b].c - e.opts[a].c);   // จบแล้ว = เรียงคะแนน
  const left = e.end ? Math.max(0, e.end - e.now - (Date.now() - (view.eatAt || (view.eatAt = Date.now())))) : 0;
  const mmss = ms => { const t = Math.ceil(ms / 1000); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
  const W = !open && e.win > -1 ? e.opts[e.win] : null, grid = e.kind !== 'shop' || e.opts.length > 6, SP = e.mode === 'spin', what = eatWhat(e.kind);
  $('#app').innerHTML = `
    <div class="eat-hero${W ? ' done' : ''}">
      <div class="eat-k">${SP ? '🎲 สุ่ม' : '🗳 โหวต'}${what === 'ประเภท' ? 'ประเภทอาหาร' : what} · ${esc(e.by)} เปิด</div>
      <h1 class="eat-t">${esc(e.title)}${open && e.mine ? ' <button type="button" class="eat-te" id="eTitleE" aria-label="แก้หัวข้อ">✎</button>' : ''}</h1>
      <div class="eat-meta">${SP ? '' : `<span>🗳 ${e.voters} คนโหวตแล้ว</span>`}<span>${e.opts.length}${open ? '/' + (e.max || EAT_MAX) : ''} ตัวเลือก</span>${open && e.end ? `<span class="eat-clock" aria-live="polite">⏳ <b>${mmss(left)}</b></span>` : open ? '<span>ไม่จำกัดเวลา</span>' : '<span>ได้ผลแล้ว</span>'}</div>
    </div>
    ${W ? `<div class="eat-win" role="status"><img src="jod-cheer.png?v=261" alt="" width="84" height="84"><div class="eat-wk">${e.how === 'spin' ? '🎲 แมวสุ่มได้' : e.how === 'tie' ? '⚖️ คะแนนเสมอ แมวสุ่มชี้ขาด' : '🗳 ชนะโหวต'}</div>
      <div class="eat-wn"><span aria-hidden="true">${eatEmo(W.n, e.kind)}</span> ${esc(W.n)}</div>${SP ? '' : `<div class="eat-wv">${W.c} เสียง${W.who.length ? ' · ' + esc(W.who.join(', ')) : ''}</div>`}
      <button class="btn ink" type="button" id="eNext">${e.kind === 'type' ? '🏪 เลือกร้าน' + esc(W.n) + 'ต่อ' : e.kind === 'go' ? '🧾 เสร็จแล้ว หารบิลนี้' : '🧾 กินเสร็จแล้ว หารร้านนี้'}</button>${e.kind === 'shop' ? '\n      <button class="btn" type="button" id="eGoNext">🧭 กินเสร็จ ไปไหนต่อดี</button>' : ''}
      <button class="lnk" type="button" id="eAgain">🔄 เอาใหม่ ใช้ตัวเลือกเดิม</button>
      <button class="lnk" type="button" id="eFav">${e.fav ? '★ เป็น' + what + 'ประจำของกลุ่มแล้ว' : '☆ ให้กลุ่มจำเป็น' + what + 'ประจำ'}</button></div>` : ''}
    ${open ? `<div class="eat-add"><input id="eAdd" type="text" maxlength="40" aria-label="เสนอ${what}" placeholder="${e.kind === 'go' ? '＋ เสนอที่ไป เช่น สวนสนุก' : e.kind === 'type' ? '＋ เสนอประเภท เช่น หม่าล่า' : '＋ เสนอร้าน เช่น ชาบูชิ สยาม'}"><button class="btn sm ink" type="button" id="eAddGo">เสนอ</button></div>
      <div class="eat-hint">${SP ? 'ใครก็เสนอ' + what + 'เข้าวงล้อได้' + (e.mine ? ' · เสนอครบแล้วกด 🎲 สุ่มเลย' : '') : e.my > -1 ? '✓ คุณโหวต <b>' + esc(e.opts[e.my].n) + '</b> · แตะอันอื่นเพื่อเปลี่ยน' : 'แตะเพื่อโหวต · คนละ 1 เสียง'}</div>` : ''}
    <div class="${grid ? 'eat-grid' : 'eat-list'}" id="eList">${e.opts.length ? order.map(i => {
      const o = e.opts[i], lead = o.c > 0 && o.c === max;
      return `<div class="eat-ow${o.ed ? ' ed' : ''}"><button type="button" class="eat-o${e.my === i ? ' me' : ''}${e.win === i ? ' win' : ''}${lead ? ' lead' : ''}" data-ev="${i}" ${open && !SP ? '' : 'disabled'} aria-pressed="${e.my === i}" aria-label="${esc(o.n)} ${o.c} เสียง">
        <span class="eat-e" aria-hidden="true">${eatEmo(o.n, e.kind)}</span>${lead && !W && !SP ? '<span class="eat-crown" aria-hidden="true">👑</span>' : ''}${e.my === i ? '<span class="eat-ck" aria-hidden="true">✓</span>' : ''}
        <span class="eat-n">${esc(o.n)}</span>
        ${SP ? `<span class="lbl">เสนอโดย ${esc(o.by)}</span>` : `<span class="eat-bar"><i style="width:${max ? Math.round(o.c / max * 100) : 0}%"></i></span>
        <span class="eat-f"><span class="eat-avs">${o.who.slice(0, 4).map(eatAv).join('')}${o.who.length > 4 ? '<span class="eat-av more">+' + (o.who.length - 4) + '</span>' : ''}</span><b class="eat-c">${o.c}</b></span>`}
      </button>${o.ed ? `<button type="button" class="eat-ed" data-ee="${i}" aria-label="แก้หรือลบ ${esc(o.n)}">✎</button>` : ''}</div>`; }).join('') : '<div class="empty">ยังไม่มีตัวเลือก ช่วยกันเสนอได้เลย</div>'}</div>`;
  if (open && e.mine) foot(SP ? `<div class="row2"><button class="btn" type="button" id="eMode" data-to="vote">🗳 เปลี่ยนเป็นโหวต</button><button class="btn ink" type="button" id="eSpin">🎲 สุ่มเลย</button></div>`
    : `<div class="row2"><button class="btn" type="button" id="eSpin">🎲 สุ่มแทน</button><button class="btn ink" type="button" id="eClose">🛑 ปิดโหวต สรุป</button></div>`);
  else if (open) foot(`<div class="lbl" style="text-align:center">${SP ? esc(e.by) + ' จะกดสุ่ม' : esc(e.by) + ' จะปิดโหวตหรือสุ่ม'}${e.end ? ' · หมดเวลาแมว' + (SP ? 'สุ่ม' : 'สรุป') + 'ให้เอง' : ''}</div>`);
  const act = async (op, x, btn) => {
    if (btn) busy(btn, true);
    try {
      const d = await call('hk_eat', Object.assign({ op: op, id: e.id, inChat: inChat() }, x || {}));
      if (d.eat.st === 'done' && e.st === 'open') await eatShow(d.eat);   // 🎊 เพิ่งได้ผล = ฉากจับฉลาก
      view.eat = d.eat; view.eatAt = Date.now();
      if (d.msg) postToChat(d.msg).catch(() => {});
      if (d.eat.st === 'done' && op !== 'view') fxBurst(document.body, 24);
      paintEat();
    } catch (err) { toast(err.message); if (btn) busy(btn, false); }
  };
  document.querySelectorAll('[data-ev]').forEach(b => b.onclick = () => act('vote', { i: +b.dataset.ev, n: e.opts[+b.dataset.ev].n }));
  document.querySelectorAll('[data-ee]').forEach(b => b.onclick = () => {   // ✏️ แก้ชื่อ / ลบรายการ
    const o = e.opts[+b.dataset.ee], n = o.n;
    dlg(`<h1 style="font-size:18px">แก้ไข${what}</h1><label class="field"><span class="lbl">ชื่อ${what}</span><input id="edN" type="text" maxlength="40" value="${esc(n)}"></label>${o.c ? `<div class="lbl">มี ${o.c} เสียงโหวตอยู่ · แก้ชื่อ = เสียงอยู่ครบ · ลบ = เสียงของรายการนี้หายไป</div>` : ''}
      <button class="btn ink" type="button" id="edOk">บันทึก</button><button class="btn danger" type="button" id="edDel">🗑 ลบออกจากรายการ</button><button class="btn" type="button" id="edNo">ยกเลิก</button>`, d => {
      const ok = () => { const v = $('#edN').value.replace(/\s+/g, ' ').trim(); if (!v) return toast('พิมพ์ชื่อก่อน'); d.close(); if (v !== n) act('edit', { n: n, name: v }); };
      $('#edOk').onclick = ok; $('#edN').onkeydown = ev => { if (ev.key === 'Enter') { ev.preventDefault(); ok(); } }; $('#edNo').onclick = () => d.close(); $('#edDel').onclick = () => { d.close(); act('del', { n: n }); };
    });
  });
  const te = $('#eTitleE'); if (te) te.onclick = () => dlg(`<h1 style="font-size:18px">แก้หัวข้อ</h1><label class="field"><span class="lbl">หัวข้อ</span><input id="edN" type="text" maxlength="40" value="${esc(e.title)}"></label><button class="btn ink" type="button" id="edOk">บันทึก</button><button class="btn" type="button" id="edNo">ยกเลิก</button>`, d => { $('#edOk').onclick = () => { const v = $('#edN').value.trim(); d.close(); if (v && v !== e.title) act('title', { name: v }); }; $('#edNo').onclick = () => d.close(); });
  const ad = $('#eAddGo'); if (ad) { const go = () => { const v = $('#eAdd').value.trim(); if (v) act('add', { name: v, vote: e.mode === 'spin' ? 0 : 1 }, ad); }; ad.onclick = go; $('#eAdd').onkeydown = ev => { if (ev.key === 'Enter') go(); }; }
  const sp = $('#eSpin'); if (sp) sp.onclick = () => {
    if (e.opts.length < 2) { toast('ใส่อย่างน้อย 2 ' + what + 'ก่อนสุ่มนะ'); const i = $('#eAdd'); if (i) i.focus(); return; }   // 🎲 เลือกวิธีสุ่ม (6 แบบ หรือให้แมวเลือก)
    eatFx().catch(() => {});
    const ST = [['', '🐱', 'ให้แมวเลือกวิธีให้'], ['slot', '🃏', 'ลุ้นไพ่รอยัล'], ['wheel', '🎡', 'วงล้อนำโชค'], ['gacha', '🥚', 'ตู้กาชาปอง'], ['box', '🎟', 'ตู้เป่าฉลาก'], ['lights', '💡', 'ป้ายไฟตลาดนัด'], ['ang', '🧧', 'ต้นส้มซองแดง']];
    dlg(`<h1 style="font-size:18px">🎊 สุ่มแบบไหนดี?</h1><div class="lbl">ทุกคนจะเห็นฉากเดียวกัน · ผลสุ่มยุติธรรมทุกแบบ</div>
      <div class="eat-sty">${ST.map(x => `<button type="button" class="eat-sb" data-sty="${x[0]}"><span>${x[1]}</span>${esc(x[2])}</button>`).join('')}</div>
      <button class="btn" type="button" id="styNo">ยกเลิก</button>`, d => {
      $('#styNo').onclick = () => d.close();
      d.querySelectorAll('[data-sty]').forEach(b => b.onclick = () => { d.close(); act('spin', { sty: b.dataset.sty }, sp); });
    });
  };
  const md = $('#eMode'); if (md) md.onclick = () => act('mode', { mode: md.dataset.to }, md);
  const cl = $('#eClose'); if (cl) cl.onclick = async () => { if (await askOk('ปิดโหวตแล้วสรุปเลย? (' + (e.kind === 'shop' ? 'ร้าน' : 'อัน') + 'ที่ได้เสียงมากสุดชนะ · เสมอ = แมวสุ่มชี้ขาด)', { ok: 'ปิดโหวต' })) act('close', null, cl); };
  const ag = $('#eAgain'); if (ag) ag.onclick = () => { const l = e.opts.map(o => o.n); show({ name: 'eat', id: 'new', k: e.kind, mode: e.mode, seed: l.slice(), extra: { [e.kind]: l } }); };
  const fv = $('#eFav'); if (fv) fv.onclick = async () => { busy(fv, true); try { const on = !e.fav; await call('hk_eat', { op: 'fav', kind: e.kind, name: W.n, on: on }); e.fav = on; toast(on ? '⭐ จำ ' + W.n + ' ไว้แล้ว รอบหน้าขึ้นให้เลือก' : 'เอาออกจากรายการประจำแล้ว'); paintEat(); } catch (x) { toast(x.message); busy(fv, false); } };
  const gn = $('#eGoNext'); if (gn) gn.onclick = () => show({ name: 'eat', id: 'new', k: 'go' });
  const nx = $('#eNext'); if (nx) nx.onclick = () => { if (e.kind === 'type') { view = { name: 'eat', id: 'new', k: 'shop', t: W.n }; draw(); } else { openCreate(); cs.title = W.n; drawCreate(); } };
  if (open) {
    eatStop();
    const tid = eatTimer = setInterval(() => {
      if (view.name !== 'eat' || view.eat !== e || eatTimer !== tid) { clearInterval(tid); if (eatTimer === tid) eatTimer = null; return; }   // ตัวจับเวลาของหน้าเก่า = หยุดเฉพาะตัวเอง
      const c = $('.eat-clock'); const l = e.end ? e.end - e.now - (Date.now() - view.eatAt) : 1;
      if (c) c.textContent = '⏳ ' + mmss(Math.max(0, l));
      const typing = $('#eAdd') && ($('#eAdd').value.trim() || document.activeElement === $('#eAdd'));   // ⌨️ กำลังพิมพ์ชื่อร้าน = ยังไม่วาดใหม่ (เดิมข้อความหายทุก 8 วิ)
      if ((e.end && l <= 0) || (!typing && (Date.now() - view.eatAt) > 8000)) { eatStop(); act('view'); }   // ดึงผลโหวตใหม่ทุก 8 วิ · หมดเวลา = ปิดเอง
    }, 1000);
  }
}
/** ใส่ผลอ่านใบเสร็จลงฟอร์มสร้างบิล (จากรูปที่เลือกเอง หรือใบเสร็จที่ส่งในกลุ่ม) */
function applyReceipt(r) {
  try {
    if (r.rcpt) cs.rcpt = r.rcpt;
    if (!r.ok2) { if (r.rcpt) toast('เก็บรูปใบเสร็จแล้ว แต่ AI อ่านไม่ได้ ใส่ยอดเองได้เลย'); drawCreate(); return; }
    let discTotal = 0, billDisc = 0;
    if (!(r.items && r.items.length)) cs.items = [];   // รูปใหม่ไม่มีรายการ = ล้างของรูปเก่า
    if (r.items && r.items.length) {
      const dishes = r.items.filter(it => !DISC_RE.test(it.name)), discs = r.items.filter(it => DISC_RE.test(it.name));
      // ส่วนลดที่บอกชื่อเมนู → หักจากเมนูนั้น · ไม่บอก (เช่น Meal Deal) → ส่วนลดท้ายบิล หารตามสัดส่วน
      dishes.forEach(it => { discTotal += it.cut || 0; });   // ส่วนลดที่หลังบ้านหักจากเมนูให้แล้ว
      discs.forEach(d => {
        const t = discTarget(d.name, dishes);
        discTotal += d.price;
        if (t) { t.price = Math.max(0, Math.round((t.price - d.price) * 100) / 100); t.cut = (t.cut || 0) + d.price; } else billDisc += d.price;
      });
      cs.items = [];
      dishes.forEach(it => {   // 3 จาน = แยก 3 แถว ให้แตะคนกินทีละจาน
        const q = Math.round(it.qty || 1), P = toS(it.price), tag = it.cut ? ' (ลด ' + plain(toS(it.cut)) + ')' : '';
        if (q > 1 && q <= 10 && Math.abs(q - (it.qty || 1)) < 0.01) {
          const o = {}; spread(P, Array.from({ length: q }, (x, i) => ({ key: i })), null, () => 1, o);
          for (let i = 0; i < q; i++) cs.items.push({ name: it.name + ' (' + (i + 1) + '/' + q + ')' + tag, price: plain(o[i]), who: [] });
        } else cs.items.push({ name: it.name + (it.qty > 1 ? ' x' + it.qty : '') + tag, price: String(it.price), who: [] });
      });
      if (r.service) cs.items.push({ name: 'ค่าบริการ', price: String(r.service), who: cs.people.filter(p => p.on).map(p => p.key) });
    }
    const itemsS = cs.items.reduce((x, it) => x + toS(it.price), 0);
    if (cs.items.length) {   // ยอดบิล = เมนู − ส่วนลดท้ายบิล (AI มักเอา "ยอดรวม" ก่อนลดมา)
      cs.total = plain(itemsS - toS(billDisc) - toS(r.discount || 0)); cs.touched = !!(billDisc || r.discount);
    } else if (r.amount) { cs.total = String(r.amount); cs.touched = true; }
    if (r.amount || itemsS) cs.calc = false;   // ยอดจากใบเสร็จชนะการคิดราคาต่อหน่วย
    if (!cs.title && r.vendor) cs.title = r.vendor;
    if (r.check && !r.check.ok && cs.items.length) toast('⚠️ เมนูที่อ่านได้รวมแล้วไม่ตรงยอดใบเสร็จ (ต่าง ' + baht(toS(Math.abs(r.check.diff))) + ') เช็กเมนูกับใบเสร็จอีกครั้ง');
    else toast(cs.items.length ? 'อ่านได้ ' + cs.items.length + ' รายการ' + (discTotal ? ' หักส่วนลด ' + baht(toS(discTotal)) + ' แล้ว' : '') + (cs.mode === 'items' ? ' แตะชื่อคนที่กินแต่ละเมนู' : '') : 'อ่านได้แค่ยอดรวม');
  } catch (e) { toast(e.message); }
  drawCreate();
  if (cs.items.length > 1 && cs.mode !== 'items' && r.ok2) askOk('อ่านได้ ' + cs.items.length + ' เมนู อยากหารแบบไหน?', { ok: 'ใครกินอันไหนจ่ายอันนั้น', cancel: 'หารเท่ากัน' }).then(y => { if (y) { cs.mode = 'items'; drawCreate(); toast('แตะชื่อคนที่กินแต่ละเมนู'); } });
}

async function submitCreate() {
  const r = refresh(), btn = $('#send');
  if (!cs.parts && !cs.title.trim()) { $('#cTitle').focus(); toast('ใส่ชื่อบิลก่อน เช่น ชาบู'); return; }
  const me = cs.people.find(p => p.me);
  const itemsFor = k => cs.mode === 'items' ? cs.items.filter(it => it.who.indexOf(k) > -1).map(it => it.name || 'เมนู') : [];
  if (cs.parts) {   // 🧩 หลายรายการ: ยอดของแต่ละคน = ผลรวมทุกรายการ
    const all = computeAll();
    if (all.bad > -1) { partGo(all.bad); toast('รายการที่ ' + (all.bad + 1) + ' ยอดยังไม่ครบ'); return; }
    const big = cs.parts.map((pt, i) => [pt, all.list[i].T]).sort((x, y) => y[1] - x[1])[0][0];
    const payload = { fx: cs.fx ? { code: cs.fx.code, rate: cs.fx.rate, origS: cs.parts.reduce((a, pt) => a + toS(pt.total), 0) } : null, repeatDay: cs.repeat ? cs.repeatDay || Math.min(28, new Date().getDate()) : 0, hideOthers: !!cs.hideOthers, b: cs.edit || '', pool: cs.pool || '', title: (cs.billTitle.trim() || autoTitle()), totalS: all.T, mode: 'custom', unit: '', selfUnits: false, cat: big.cat || '', rcpt: cs.rcpt, keepRcpt: cs.hadRcpt && !cs.rcpt,
      payerIn: (all.amt.me || 0) > 0, payerShareS: all.amt.me || 0, payerUnits: 0, payerItems: [], items: [],
      members: cs.people.filter(p => !p.me && (all.amt[p.key] || 0) > 0).map(p => ({ uid: p.uid, name: p.name, byUid: p.byUid || '', amtS: all.amt[p.key], units: 0, items: [] })),
      parts: cs.parts.map((pt, i) => {
        const sh = {}, u = {};
        Object.keys(all.list[i].amt).forEach(k => { if (all.list[i].amt[k]) sh[k] = all.list[i].amt[k]; });
        if (pt.mode === 'hours' || pt.mode === 'share') Object.keys(pt.pp).forEach(k => { if (pt.pp[k].on) u[k] = pt.mode === 'share' ? pt.pp[k].share || 1 : pt.pp[k].units; });
        const q = Number(String(pt.qty).replace(/[^\d.]/g, '')) || (pt.mode === 'hours' ? Math.max(0, ...Object.values(pt.pp).filter(x => x.on).map(x => x.units)) : 0);
        return { name: pt.title.trim() || 'รายการ ' + (i + 1), cat: pt.cat, mode: pt.mode, unit: pt.mode === 'share' ? 'ส่วน' : pt.unit, rateS: pt.calc ? toS(pt.rate) : 0, qty: pt.calc ? q : 0, totalS: all.list[i].T, sh: sh, u: u,
          items: pt.mode === 'items' ? pt.items.map(it => ({ name: it.name || 'เมนู', priceS: toS(it.price), who: it.who })) : [] };
      }) };
    return sendCreate(payload, $('#send'));
  }
  const payload = {
    fx: cs.fx ? { code: cs.fx.code, rate: cs.fx.rate, origS: toS(cs.total) } : null,
    rateS: cs.calc ? toS(cs.rate) : 0, qty: cs.calc ? calcQty() : 0, calcUnit: cs.unit, hideOthers: !!cs.hideOthers, repeatDay: cs.repeat ? cs.repeatDay || Math.min(28, new Date().getDate()) : 0,
    b: cs.edit || '', pool: cs.pool || '', title: cs.title.trim(), totalS: r.T, mode: cs.mode, unit: cs.mode === 'share' ? 'ส่วน' : cs.unit, selfUnits: cs.mode === 'hours' && cs.selfUnits, cat: cs.cat, rcpt: cs.rcpt, keepRcpt: cs.hadRcpt && !cs.rcpt, payerIn: me.on, payerShareS: me.on ? r.amt.me || 0 : 0, payerUnits: cs.mode === 'share' ? me.share || 1 : cs.mode === 'hours' ? me.units : 0, payerItems: itemsFor('me'),
    members: cs.people.filter(p => p.on && !p.me).map(p => ({ uid: p.uid, name: p.name, byUid: p.byUid || '', amtS: r.amt[p.key] || 0, units: cs.mode === 'hours' ? p.units : cs.mode === 'share' ? p.share || 1 : 0, items: itemsFor(p.key) })),
    items: cs.mode === 'items' ? cs.items.map(it => ({ name: it.name || 'เมนู', priceS: toS(it.price), who: it.who })) : [],
  };
  return sendCreate(payload, btn);
}
async function sendCreate(payload, btn) {
  // 🔁 รหัสคำขอ: กดส่งซ้ำ / เน็ตหลุดแล้วลองใหม่ = หลังบ้านไม่สร้างบิลซ้ำ
  if (!cs.edit) { cs.rid = cs.rid || (Date.now().toString(36) + Math.random().toString(36).slice(2, 10)); payload.rid = cs.rid; }
  busy(btn, true);
  try {
    if (cs.pdId) {   // ✏️ แก้ข้อเสนอแล้วยืนยัน (ฉันเป็นคนจ่ายก่อน)
      const d = await call('hk_pd', { id: cs.pdId, op: 'ok', edit: payload, inChat: inChat() });
      cs.sent = true; fxBurst(btn, 22);
      const sent = await postToChat(d.msg);
      toast(sent ? 'เปิดบิลแล้ว ส่งเข้ากลุ่มแล้ว' : 'เปิดบิลแล้ว');
      await loadHome(); stack = [{ name: 'home' }]; view = { name: 'track', bill: d.bill, unsent: !sent ? d.msg : null }; return draw();
    }
    if (cs.forUid && !cs.edit && !cs.pool && !cs.parts) {   // 🙋 เปิดบิลแทน = ส่งข้อเสนอให้คนจ่ายก่อนยืนยัน
      const d = await call('hk_propose', Object.assign({}, payload, { forUid: cs.forUid }));
      cs.sent = true;
      const sent = await postToChat(d.msg);
      toast(sent ? 'ส่งให้ ' + d.forName + ' ยืนยันในกลุ่มแล้ว' : 'บันทึกแล้ว · บอก ' + d.forName + ' ให้เปิดลิงก์ยืนยัน');
      stack = [{ name: 'home' }]; view = { name: 'pd', id: d.pd }; await loadHome().catch(() => {}); return draw();
    }
    const d = await call(cs.edit ? 'hk_edit' : 'hk_create', payload);
    cs.sent = true;
    try { if (!cs.edit && !cs.parts && G) localStorage.setItem('hk:mode:' + G, JSON.stringify({ mode: cs.mode, unit: cs.unit })); } catch (e) {}
    try { if (!cs.edit && !cs.pool && G) localStorage.setItem('hk:ppl:' + G, JSON.stringify(cs.people.filter(p => p.on && p.uid && !p.me).map(p => p.uid))); } catch (e) {}   // 👥 จำคนหารบิลล่าสุดของกลุ่ม   // จำวิธีหารล่าสุดของกลุ่มนี้
    if (window.MKCat) MKCat.ding();
    if (d.pool) {   // 🏦 บิลจากกอง: แจ้งกลุ่ม แล้วกลับหน้ากอง (ส่งไม่ออก = มีปุ่มส่งอีกครั้ง)
      const sent = await postToChat(d.msg);
      toast(cs.edit ? 'แก้บิลจากกองแล้ว' : 'บันทึกบิลจากกองแล้ว');
      stack = [{ name: 'home' }];
      view = { name: 'pool', pool: d.pool, unsent: sent ? null : d.msg };
      draw();
      return;
    }
    fxBurst(btn, 22);
    const sent = await postToChat(d.msg);
    toast(sent ? 'ส่งบิลเข้ากลุ่มแล้ว' : 'บันทึกบิลแล้ว');
    await loadHome();
    stack = [{ name: 'home' }];   // มีปุ่มย้อนกลับหน้าแรก (iPhone ใน LINE ไม่มีปุ่มย้อนของเครื่อง)
    view = { name: 'track', bill: d.bill, unsent: !sent ? d.msg : null };
    draw();
  } catch (e) { toast(e.message); busy(btn, false); }
}

/* ===================== 🏦 กองกลาง ===================== */
let ps = null;
function drawPoolNew() {
  const add = ps.add;   // เพิ่มคน / เก็บเงินเพิ่ม ของกองที่เปิดอยู่
  $('#ttl').textContent = add ? 'เพิ่มคน / เก็บเงินเพิ่ม' : 'สร้างกองกลาง';
  const on = ps.people.filter(p => p.on);
  const sum = toS(ps.my) + on.reduce((x, p) => x + toS(p.inS), 0);
  $('#app').innerHTML = `
    <h1>${add ? 'เพิ่มคน / เก็บเงินเพิ่ม' : 'สร้างกองกลาง'}</h1>
    <div class="lbl" style="padding:0 4px">${add ? `กอง "${esc(add.name)}" · ติ๊กคนใหม่ที่จะเข้ากอง หรือคนเดิมที่จะเก็บเงินเพิ่ม ใส่ยอดที่ต้องโอนรอบนี้ (คนใหม่ใส่ 0 ได้ถ้ายังไม่เก็บ) ระบบส่งบิล "ลงกองเพิ่ม" เข้ากลุ่ม` : 'คุณเป็นคนถือเงินกอง เพื่อนจะได้บิล "ลงกอง" ให้โอนเข้าคุณ แล้วค่าใช้จ่ายระหว่างทริปให้คุณกด "จ่ายจากกอง" จบทริปกดปิดกอง ระบบคิดให้ว่าใครเติม ใครได้คืน · ในกลุ่มโชว์แค่ยอดรวม ยอดของแต่ละคนดูได้ในหน้ากอง (ทุกคนในกองเห็นเหมือนกัน)'}</div>
    <div class="sec" style="padding:12px 14px;display:flex;gap:12px">
      ${add ? '' : `<label class="field" style="flex:1.4"><span class="lbl">ชื่อกอง</span><input id="pName" type="text" maxlength="40" placeholder="เช่น ทริปเขาใหญ่" value="${esc(ps.name)}"></label>`}
      <label class="field" style="flex:1"><span class="lbl">${add ? 'เก็บเพิ่มคนละ (บาท)' : 'ลงคนละ (บาท)'}</span><input id="pEach" class="num" type="text" inputmode="decimal" placeholder="0" value="${esc(ps.each)}"></label>
    </div>
    ${add ? '' : `<label class="sec fxrow" style="padding:12px 14px;display:flex;gap:10px;align-items:center;flex-wrap:wrap"><span class="mid" style="flex:1 1 180px;min-width:0"><span class="nm">💱 ทริปต่างประเทศ</span><span class="lbl" style="display:block">บิลจากกองใส่ยอดเป็นสกุลนี้ เงินลงกองยังเป็นบาท</span></span><select id="pFx" style="flex:0 0 auto;min-height:44px;border:1px solid var(--line);border-radius:10px;background:var(--card);font:inherit;color:inherit;padding:6px 8px"><option value="">บาท</option>${FX.map(x => `<option value="${x[0]}" ${ps.fx && ps.fx.code === x[0] ? 'selected' : ''}>${x[1]} ${x[2]}</option>`).join('')}</select></label>
    ${ps.fx ? `<label class="sec field" style="padding:12px 14px"><span class="lbl">เรต 1 ${esc(ps.fx.code)} = กี่บาท</span><input id="pFxRate" class="num" type="text" inputmode="decimal" value="${esc(String(ps.fx.rate))}"></label>` : ''}`}
    ${add ? '' : `<button type="button" class="sec row-btn pl-sw" id="pEq" aria-pressed="${ps.equal}"><span class="sw" aria-hidden="true"></span><span class="mid"><span class="nm">หารเท่ากันทั้งกอง</span><span class="lbl">${ps.equal ? 'ไปด้วยกันทุกที่ ทุกบิลหารเท่ากันทุกคนในกอง เหลือคืนตามที่ลง ขาดเติมเท่ากัน' : 'ปิดอยู่: แต่ละบิลเลือกคนและวิธีหารเองได้ (เช่น มีคนไม่ได้กินบางมื้อ)'}</span></span></button>`}
    <div class="sec list">
      <div class="item"><div class="mid"><div class="nm">${esc(home.me.disp || 'ฉัน')} (ฉัน)</div><div class="lbl">ถือเงินกอง · ส่วนที่ฉันลงเอง</div></div><input class="amt-in num" data-pmy inputmode="decimal" placeholder="0" value="${esc(ps.my)}"></div>
      ${ps.people.map((p, i) => `<div class="item ${p.on ? '' : 'dim'}"><button type="button" class="chk" data-pon="${i}" aria-pressed="${p.on}" aria-label="${esc(p.name)} ลงกอง">${p.on ? '✓' : ''}</button><div class="mid"><div class="nm">${esc(p.name)}</div>${p.inPool ? '<div class="lbl">อยู่ในกองแล้ว</div>' : add && p.on ? '<div class="lbl">คนใหม่</div>' : ''}</div>${p.on ? `<input class="amt-in num" data-pin="${i}" inputmode="decimal" placeholder="0" value="${esc(p.inS)}">` : ''}</div>`).join('') || '<div class="empty">ยังไม่มีชื่อเพื่อนในกลุ่ม ให้เพื่อนแตะ "✋ ฉันอยู่ในกลุ่มนี้" ในการ์ดของแมวกวักก่อน</div>'}
    </div>`;
  const A = $('#app');
  if (!add) {
    $('#pName').oninput = e => { ps.name = e.target.value; }; $('#pEq').onclick = () => { ps.equal = !ps.equal; drawPoolNew(); };
    $('#pFx').onchange = e => { const c = e.target.value; ps.fx = c ? { code: c, rate: fxLast(c) || fxOf(c)[3] } : null; drawPoolNew(); };
    const pr = $('#pFxRate'); if (pr) pr.oninput = e => { const v = Number(String(e.target.value).replace(/[^\d.]/g, '')); if (v > 0) { ps.fx.rate = v; fxLast(ps.fx.code, v); } };
  }
  $('#pEach').oninput = e => { ps.each = e.target.value; if (!add) { ps.my = ps.each; A.querySelector('[data-pmy]').value = ps.each; } ps.people.forEach(p => { if (p.on) p.inS = ps.each; }); A.querySelectorAll('[data-pin]').forEach(i => { i.value = ps.each; }); sumFoot(); };
  A.querySelector('[data-pmy]').oninput = e => { ps.my = e.target.value; sumFoot(); };
  A.querySelectorAll('[data-pon]').forEach(b => b.onclick = () => { const p = ps.people[+b.dataset.pon]; p.on = !p.on; if (p.on && !p.inS) p.inS = ps.each; drawPoolNew(); });
  A.querySelectorAll('[data-pin]').forEach(i => i.oninput = () => { ps.people[+i.dataset.pin].inS = i.value; sumFoot(); });
  function sumFoot() { const t = toS(ps.my) + ps.people.filter(p => p.on).reduce((x, p) => x + toS(p.inS), 0); const el = $('#pSum'); if (el) el.textContent = 'รวมเงินกอง ' + baht(t); }
  foot(`<div class="sum"><span class="lbl">${on.length} คน${add ? 'ในรอบนี้' : 'ลงกอง + คุณ'}</span><span id="pSum" style="font-weight:600">รวมเงินกอง ${baht(sum)}</span></div><button class="btn ink" type="button" id="pGo">${add ? 'บันทึกและส่งบิลลงกองเพิ่มเข้ากลุ่ม' : 'สร้างกองและส่งบิลลงกองเข้ากลุ่ม'}</button>`);
  $('#pGo').onclick = async () => {
    if (add) {
      const members = ps.people.filter(p => p.on).map(p => ({ uid: p.uid, inS: toS(p.inS) }));
      if (!members.length && !toS(ps.my)) { toast('ติ๊กคนใหม่ หรือคนที่จะเก็บเงินเพิ่ม'); return; }
      const b = $('#pGo'); busy(b, true);
      try {
        const d = await call('hk_pool_add', { p: add.id, myInS: toS(ps.my), members: members });
        const sent = d.msg.length ? await postToChat(d.msg) : true;
        toast('บันทึกแล้ว');
        stack = [{ name: 'home' }]; view = { name: 'pool', pool: d.pool, unsent: sent ? null : d.msg }; draw();
      } catch (e) { toast(e.message); busy(b, false); }
      return;
    }
    if (!ps.name.trim()) { $('#pName').focus(); toast('ตั้งชื่อกองก่อน'); return; }
    const members = ps.people.filter(p => p.on).map(p => ({ uid: p.uid, inS: toS(p.inS) }));
    if (!members.length) { toast('แตะเลือกเพื่อนที่ลงกองอย่างน้อย 1 คน'); return; }
    const b = $('#pGo'); busy(b, true);
    try {
      const d = await call('hk_pool_new', { name: ps.name.trim(), myInS: toS(ps.my), members: members, equal: ps.equal, fx: ps.fx || null });
      const sent = d.msg ? await postToChat(d.msg) : true;
      toast(sent ? 'สร้างกองแล้ว ส่งบิลลงกองเข้ากลุ่มแล้ว' : 'สร้างกองแล้ว');
      await loadHome();
      stack = [{ name: 'home' }]; view = { name: 'pool', pool: d.pool, unsent: sent ? null : d.msg }; draw();
    } catch (e) { toast(e.message); busy(b, false); }
  };
}
/** แดชบอร์ดกองกลาง: หลอดใช้ไป/ลงกอง + ใช้ตามหมวด + ใช้รายวัน (คิดจากบิลที่จ่ายจากกอง) */
function poolDash(P) {
  const pct = P.inS > 0 ? Math.min(100, Math.round(P.spentS * 100 / P.inS)) : (P.spentS ? 100 : 0), over = P.leftS < 0;
  const n = P.rows.length || 1;
  const bar = (label, v, max, ic) => `<div class="pl-bar"><div class="pl-bl"><span>${ic ? ic + ' ' : ''}${esc(label)}</span><span class="num">${baht(v)}</span></div><div class="pl-tr"><i style="width:${max ? Math.max(3, Math.round(v * 100 / max)) : 0}%"></i></div></div>`;
  const by = (key) => { const m = {}; P.bills.forEach(b => { const k = key(b); m[k] = (m[k] || 0) + b.totalS; }); return Object.entries(m); };
  const cats = by(b => b.cat || '').sort((a, b) => b[1] - a[1]);
  const days = by(b => b.date).sort((a, b) => a[0] < b[0] ? -1 : 1);
  const cMax = Math.max(0, ...cats.map(x => x[1])), dMax = Math.max(0, ...days.map(x => x[1]));
  return `<div class="sec pl-dash">
      <div class="pl-bl"><span class="lbl">ใช้ไปแล้ว ${pct}%</span><span class="lbl">${over ? 'ใช้เกินกอง ' + baht(-P.leftS) : 'เฉลี่ยคนละ ' + baht(Math.round(P.spentS / n))}</span></div>
      <div class="pl-tr big ${over ? 'over' : ''}" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="ใช้เงินกองไป ${pct}%"><i style="width:${Math.max(pct, P.spentS ? 2 : 0)}%"></i></div>
      ${P.status === 'open' && P.planS > P.inS ? `<div class="lbl">ยังไม่โอนลงกอง ${baht(P.planS - P.inS)}${P.toldS ? ' (แจ้งโอนแล้ว รอยืนยัน ' + baht(P.toldS) + ')' : ''}</div>` : ''}
    </div>
    ${cats.length ? `<div class="sec pl-dash"><div class="sec-h" style="padding:0 0 4px">ใช้ไปกับอะไร</div>${cats.map(([k, v]) => { const c = catOf(k); return bar(c ? c[2] : 'อื่นๆ', v, cMax, c ? c[1] : '🧾'); }).join('')}</div>` : ''}
    ${days.length > 1 ? `<div class="sec pl-dash"><div class="sec-h" style="padding:0 0 4px">ใช้รายวัน</div>${days.map(([d, v]) => bar(thDate(d), v, dMax)).join('')}</div>` : ''}`;
}
/** 🐷 กระปุกกองกลาง: ขนาดหมู = เงินที่อยู่ในกองตอนนี้ (ลงแล้ว − ใช้ไป) เทียบกับกองเต็ม (ยอดที่ตั้งไว้ให้ลง หรือยอดที่ลงจริงถ้ามากกว่า) */
function poolPig(P) {
  if (!window.MKCat || !MKCat.piggyBank) return '';
  const full = Math.max(P.planS || 0, P.inS || 0), cash = Math.max(0, P.leftS || 0), r = full > 0 ? cash / full : 0;
  /* 🫙 กระปุกใส · จำบิลที่เห็นแล้ว + ยอดเหลือต่อกอง (LS hk:poolSeen:<id>) → เปิดครั้งถัดไป บิลใหม่ = เงินไหลออกไปที่ไอคอนบิล + ใบเสร็จ · ยอดเพิ่ม = เงินหล่นเข้าช่อง
     ปิดกองแล้ว = หมูแตก กองเงินแยกไปที่แต่ละคน · ค้อนทุบเล่นครั้งเดียวต่อเครื่อง (LS hk:poolSmash:<id>) */
  const LS = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { } return null; };
  const sk = 'hk:poolSeen:' + P.id, ids = (P.bills || []).map(b => b.id);
  let seen = null; try { seen = JSON.parse(LS(sk) || 'null'); } catch (e) { }
  const o = { w: 200, leftS: cash, fullS: full, label: `เหลือในกอง ${baht(cash)}${full ? ' จาก ' + baht(full) : ''}` };
  if (P.status !== 'open') {
    const mk = 'hk:poolSmash:' + P.id, back = P.rows.filter(x => x.balS > 0 && !x.holder).reduce((s, x) => s + x.balS, 0);
    o.closed = { smash: !LS(mk), rows: P.rows.map(x => ({ name: x.name, amtS: x.balS, holder: x.holder, me: x.me })) };
    o.label = `ปิดกองแล้ว${back ? ' · คืนรวม ' + baht(back) : ''}`;
    LS(mk, '1');
  } else if (seen && Array.isArray(seen.ids)) {
    o.prevS = +seen.left || 0;
    o.paid = (P.bills || []).filter(b => !seen.ids.includes(b.id)).sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0).map(b => ({ title: b.title, totalS: b.totalS, cat: b.cat }));
  }
  const h = MKCat.piggyBank(r, o);
  LS(sk, JSON.stringify({ ids, left: cash }));
  return `<div class="sec pl-pig">${h}</div>`;
}
async function openPool(id, root, early) {
  $('#app').innerHTML = loader('b', true);
  try { const d = await (early || call('hk_pool', { p: id })); show({ name: 'pool', pool: d.pool }, root); }
  catch (e) { toast(e.message); if (root) show('home', true); else draw(); }
}
function drawPool() {
  const P = view.pool, open = P.status === 'open', H = P.isHolder;
  $('#foot').classList.add('hide');   // ล้างแถบล่างเดิมก่อน (เดิมปิดกองแล้วปุ่มค้าง "กำลังส่ง…")
  $('#ttl').textContent = '🏦 ' + P.name;
  const TOP = { wait: ['รอเติม', 'soft'], told: ['แจ้งเติมแล้ว', 'soft'], ok: ['เติมแล้ว ✓', 'ok'] }, REF = { wait: ['รอคืน', 'soft'], sent: ['โอนคืนแล้ว', 'soft'], got: ['ได้คืนแล้ว ✓', 'ok'] };
  const row = r => {
    const st = !open && r.topup ? TOP[r.topup] : !open && r.refund ? REF[r.refund] : null;
    const owe = r.planS - r.inS - r.toldS;
    const btn = open && H && !r.holder && r.toldS ? `<button type="button" class="btn sm ink" data-pok="${esc(r.k)}">ได้รับแล้ว</button>`
      : open && H && !r.holder && owe > 0 ? `<button type="button" class="btn sm" data-pok="${esc(r.k)}" data-all="1">รับเงินสด</button>` : '';
    return `<div class="item"><div class="mid"><div class="nm">${esc(r.name)}${r.holder ? ' <span class="pill soft">ถือกอง</span>' : ''}${r.me ? ' (ฉัน)' : ''}</div>
      <div class="lbl">ลง ${baht(r.inS)}${r.toldS ? ' · แจ้งโอน ' + baht(r.toldS) + ' รอยืนยัน' : ''}${open && owe > 0 ? ' · ยังไม่โอน ' + baht(owe) : ''} · ใช้ ${baht(r.useS)}</div>
      ${st ? `<span class="pill ${st[1]}" style="margin-top:4px;display:inline-block">${st[0]}</span>` : ''}</div>
      ${btn || `<div class="amt" style="color:${r.balS < 0 ? 'var(--bad)' : r.balS > 0 ? 'var(--ok)' : 'inherit'}">${r.balS > 0 ? (open ? 'เหลือ ' : 'ได้คืน ') : r.balS < 0 ? (open ? 'ขาด ' : 'เติม ') : ''}${baht(Math.abs(r.balS))}</div>`}</div>`;
  };
  const mine = P.rows.find(r => r.me);
  $('#app').innerHTML = `
    ${view.unsent ? `<div class="err">ยังไม่ได้ส่งการ์ดเข้ากลุ่ม <button type="button" class="lnk" id="pResend" style="padding:0">ส่งเข้ากลุ่ม</button></div>` : ''}
    <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px"><div><h1>${esc(P.name)}</h1><div class="sub">${esc(P.holder)}ถือเงินกอง${P.equal ? ' · หารเท่ากันทั้งกอง' : ''}${P.fx ? ' · 💱 ' + esc(fxTxt(P.fx)) : ''}</div></div><span class="pill ${open ? 'ink' : 'soft'}">${open ? 'เปิดอยู่' : 'ปิดแล้ว'}</span></div>
    ${!open && mine && !mine.holder && mine.topup === 'wait' && P.topup ? `<button type="button" class="btn ink" id="pTop">เติมกอง ${baht(-mine.balS)} → ${esc(P.holder)}</button>` : ''}
    <div class="hero">
      <div class="sec"><div class="lbl">ลงกองแล้ว</div><div class="big">${baht(P.inS)}</div><div class="lbl">ใช้ไป ${baht(P.spentS)}</div></div>
      <div class="dark"><div class="lbl">${P.leftS >= 0 ? 'เงินกองเหลือ' : 'กองขาด'}</div><div class="big">${baht(Math.abs(P.leftS))}</div><div class="lbl">${P.bills.length} บิลจากกอง</div></div>
    </div>
    ${poolPig(P)}
    ${poolDash(P)}
    <div class="sec list"><div class="sec-h">แต่ละคน (ลง − ใช้)${P.rounds > 1 ? ' · เก็บเงิน ' + P.rounds + ' รอบ' : ''}</div>${P.rows.map(row).join('')}</div>
    <div class="sec list"><div class="sec-h">บิลที่จ่ายจากกอง${open && H ? ' · แตะเพื่อแก้หรือลบ' : ''}</div>${P.bills.map(b => { const c = catOf(b.cat); const inner = `<span class="pl-ic" aria-hidden="true">${c ? c[1] : '🧾'}</span><div class="mid"><div class="nm">${esc(b.title)}</div><div class="lbl">${esc(thDate(b.date))}${c ? ' · ' + esc(c[2]) : ''}</div></div><div class="amt">${baht(b.totalS)}</div>`; return open && H ? `<button type="button" class="row-btn item" data-pb="${esc(b.id)}">${inner}</button>` : `<div class="item">${inner}</div>`; }).join('') || '<div class="empty">ยังไม่มีบิลที่จ่ายจากกอง</div>'}</div>
    ${!open && P.refunds.length ? `<div class="sec list"><div class="sec-h">คืนเงินจากกอง</div>${P.refunds.map(r => `<div class="item"><div class="mid"><div class="nm">${esc(P.holder)} คืน ${esc(r.name)}${r.me ? ' (ฉัน)' : ''}</div><div class="lbl">${r.got ? 'ได้รับคืนแล้ว ✓' : r.done ? 'โอนคืนแล้ว รอ' + esc(r.name) + 'กดรับ' : 'ยังไม่ได้คืน'}</div></div><span class="num h">${baht(r.amtS)}</span>${r.me && !r.got ? `<button type="button" class="btn sm ink" data-rf="${esc(r.k)}">ได้รับคืนแล้ว</button>` : H && !r.got ? `<button type="button" class="btn sm ${r.done ? '' : 'ink'}" data-rf="${esc(r.k)}" data-done="${r.done ? 1 : ''}">${r.done ? 'โอนแล้ว ✓' : 'โอนคืนแล้ว'}</button>` : ''}</div>`).join('')}</div>` : ''}
    <div class="sec list">
      ${open && H ? '<button type="button" class="row-btn item" id="pAdd"><span class="lnk" style="padding:0">+ เพิ่มคน / เก็บเงินลงกองเพิ่ม</span></button>' : ''}
      <button type="button" class="row-btn item" id="pCard"><span class="lnk" style="padding:0">ส่งการ์ดสรุปกองเข้ากลุ่ม</span></button>
      ${open && H ? '<button type="button" class="row-btn item" id="pCancel"><span class="lnk" style="padding:0;color:var(--bad)">ยกเลิกกองนี้</span></button>' : ''}
    </div>
    <div class="lbl" style="padding:0 4px">${open ? (P.toldS ? 'มีคนแจ้งโอนลงกองที่ยังไม่ได้ยืนยัน กด "ได้รับแล้ว" ก่อนปิดกอง · ' : '') + 'ปิดกองเมื่อจบทริป: คนที่ใช้เกินจะได้บิล "เติมกอง" ส่วนคนที่เหลือ คนถือกองคืนให้ คนที่ยังไม่โอนลงกอง คิดรวมในยอดเติมให้เลย' : 'ปิดกองแล้ว ยอดของแต่ละคนเป็นยอดตอนปิด'}</div>`;
  const A = $('#app');
  const reload = d => { view.pool = d.pool; drawPool(); };
  A.querySelectorAll('[data-rf]').forEach(b => b.onclick = async () => {
    busy(b, true);
    try { reload(await call('hk_refund', { p: P.id, k: b.dataset.rf, undo: !!b.dataset.done })); } catch (e) { toast(e.message); busy(b, false); }
  });
  A.querySelectorAll('[data-pok]').forEach(b => b.onclick = async () => {
    if (b.dataset.all && !(await askOk('ได้รับเงินลงกองจากคนนี้ครบแล้ว (เงินสด/โอนแล้วไม่ได้กดแจ้ง)?'))) return;
    busy(b, true);
    try { const d0 = await call('hk_pool_ok', { p: P.id, k: b.dataset.pok, all: !!b.dataset.all, inChat: inChat() }); if (d0.msg) postToChat(d0.msg).catch(() => {}); reload(d0); toast('ยืนยันแล้ว'); } catch (e) { toast(e.message); busy(b, false); }
  });
  A.querySelectorAll('[data-pb]').forEach(b => b.onclick = () => poolBillMenu(P, b.dataset.pb));
  const tp = $('#pTop'); if (tp) tp.onclick = () => openBill(P.topup);
  const rs = $('#pResend'); if (rs) rs.onclick = async () => { const ok = await postToChat(view.unsent); if (ok) { view.unsent = null; toast('ส่งแล้ว'); drawPool(); } else toast('ส่งได้เมื่อเปิดหน้านี้จากในกลุ่ม LINE'); };
  $('#pCard').onclick = async () => {
    try { const d = await call('hk_pool_card', { p: P.id }); const ok = await postToChat(d.msg); if (ok) toast('ส่งการ์ดเข้ากลุ่มแล้ว'); else { view.unsent = d.msg; toast('ส่งได้เมื่อเปิดหน้านี้จากในกลุ่ม LINE'); drawPool(); } } catch (e) { toast(e.message); }
  };
  const pa = $('#pAdd'); if (pa) pa.onclick = () => {
    const inPool = new Set(P.members.map(m => m.uid));
    const all = ((home.group && home.group.members) || []).map(m => ({ uid: m.uid, name: m.name, on: false, inS: '', inPool: inPool.has(m.uid) }));
    P.members.forEach(m => { if (!all.some(x => x.uid === m.uid)) all.push({ uid: m.uid, name: m.name, on: false, inS: '', inPool: true }); });
    all.sort((x, y) => (y.inPool ? 1 : 0) - (x.inPool ? 1 : 0));
    ps = { add: P, each: '', my: '', people: all };
    show({ name: 'poolNew' });
  };
  const pc = $('#pCancel'); if (pc) pc.onclick = async () => {
    if (!(await askOk('ยกเลิกกอง ' + P.name + '?\nบิลลงกองจะถูกยกเลิก ใครโอนมาแล้วต้องคืนกันเอง (ยกเลิกได้เฉพาะกองที่ยังไม่มีบิลจ่ายจากกอง)'))) return;
    try { const d = await call('hk_pool_cancel', { p: P.id }); await postToChat(d.msg); await loadHome(); toast('ยกเลิกกองแล้ว'); show('home', true); } catch (e) { toast(e.message); }
  };
  if (H && open) {
    foot(`<button class="btn ink" type="button" id="pSpend">+ จ่ายบิลจากกองนี้</button><button class="btn" type="button" id="pClose">ปิดกองและคิดเงินคืน/เติม</button>`);
    $('#pSpend').onclick = () => { openCreate(); poolCs(P); drawCreate(); };
    $('#pClose').onclick = async () => {
      if (P.toldS) { toast('ยังมีคนแจ้งโอนลงกองที่ยังไม่ได้ยืนยัน กด "ได้รับแล้ว" ก่อน'); return; }
      if (!(await askOk('ปิดกอง ' + P.name + '?\nหลังปิดจะจ่าย แก้ หรือลบบิลจากกองไม่ได้ ระบบส่งการ์ดสรุปและบิลเติมกองเข้ากลุ่ม'))) return;
      const b = $('#pClose'); busy(b, true);
      try { const d = await call('hk_pool_close', { p: P.id }); const sent = await postToChat(d.msg); await loadHome(); view.pool = d.pool; view.unsent = sent ? null : d.msg; toast('ปิดกองแล้ว'); drawPool(); }
      catch (e) { toast(e.message); busy(b, false); }
    };
  }
}
/** ตั้งหน้าสร้างบิลให้เป็นบิลจากกอง: คนในบิล = คนในกองเท่านั้น */
function poolCs(P) {
  cs.pool = P.id; cs.poolName = P.name; if (!cs.edit) cs.cat = 'trip';
  const inPool = new Set(P.members.map(m => m.uid));
  const had = new Set(cs.people.filter(p => p.on).map(p => p.uid));
  cs.people = cs.people.filter(p => p.me || inPool.has(p.uid));
  P.members.forEach(m => { if (!cs.people.some(p => p.uid === m.uid)) cs.people.push({ key: m.uid, uid: m.uid, name: m.name, on: true, units: 2, custom: '' }); });
  cs.people.forEach(p => { p.on = cs.edit ? (p.me || had.has(p.uid)) : true; });
  cs.poolEq = !!P.equal; cs.poolN = P.members.length + 1;
  if (P.fx && !cs.edit) cs.fx = { code: P.fx.code, rate: P.fx.rate };
  if (cs.poolEq) { cs.mode = 'equal'; cs.people.forEach(p => { p.on = true; }); }
}
function poolBillMenu(P, id) {
  dlg(`<h1 style="font-size:18px">บิลจากกอง</h1><div class="lbl">${esc((P.bills.find(b => b.id === id) || {}).title || '')}</div>
    <button type="button" class="btn ink" id="pbEdit">แก้บิล</button><button type="button" class="btn" id="pbDel" style="color:var(--bad)">ลบบิลนี้ออกจากกอง</button><button type="button" class="btn" id="pbX">ปิด</button>`, d => {
    $('#pbX').onclick = () => d.close();
    $('#pbEdit').onclick = async () => {
      d.close();
      try { const r = await call('hk_bill', { b: id }); openCreate(r.bill); poolCs(P); drawCreate(); } catch (e) { toast(e.message); }
    };
    $('#pbDel').onclick = async () => {
      if (!(await askOk('ลบบิลนี้ออกจากกอง? ยอดของทุกคนจะคิดใหม่'))) return;
      d.close();
      try { const r = await call('hk_void', { b: id, inChat: inChat() }); billForget(id); if (r.msg) postToChat(r.msg).catch(() => {}); view.pool = r.pool; toast('ลบบิลแล้ว'); drawPool(); } catch (e) { toast(e.message); }
    };
  });
}

/* ===================== โหมดคนจ่ายก่อน: ติดตาม ===================== */
function groupsOf(bill) {   // รวมแถวตามคนที่ต้องโอน (คนนอกกลุ่มที่มีคนจ่ายแทน ไปรวมกับคนนั้น)
  const g = {};
  bill.rows.forEach(r => {
    const k = r.byMe ? 'self' : r.byUid ? 'r:' + r.byUid : r.uid ? 'r:' + r.uid : r.k;
    const x = g[k] = g[k] || { k: k, name: r.byMe ? 'ฉันจ่ายแทน' : r.by || r.name, rows: [], sumS: 0 };
    x.rows.push(r); x.sumS += r.amtS;
  });
  return Object.values(g).map(x => Object.assign(x, { st: x.rows.every(r => r.st === 'ok') ? 'ok' : x.rows.some(r => r.st === 'wait') ? (x.rows.some(r => r.st === 'told') ? 'told' : 'wait') : 'told', slip: x.rows.some(r => r.slip), extra: x.rows.filter(r => r.by || r.byMe).map(r => r.name) }));
}
/** 🧩 รายการในบิล + 🧮 ราคาต่อหน่วย (คนจ่ายก่อนเห็นยอดรายการ · เพื่อนเห็นส่วนของตัวเองในแต่ละรายการ) */
function calcTxt(x) { return x && x.rateS ? esc(x.unit || 'หน่วย') + 'ละ ' + baht(x.rateS) + (x.qty ? ' × ' + x.qty + ' ' + esc(x.unit || '') : '') : ''; }
/** 🙏 ขอเลื่อนจ่าย: เลือกวัน (พรุ่งนี้ ถึง 14 วัน) → ไม่ถูกทวง ไม่นับว่าช้า · แจ้งในกลุ่มจากบัญชีเรา */
function askDefer(b) {
  const day = n => new Date(Date.now() + 7 * 3600e3 + n * 864e5).toISOString().slice(0, 10);
  const dow = new Date(todayTH() + 'T00:00:00').getDay(), toFri = ((5 - dow + 7) % 7) || 7;
  const opts = [['พรุ่งนี้', day(1)], ['ศุกร์นี้', day(toFri)], ['อีก 7 วัน', day(7)], ['อีก 14 วัน', day(14)]].filter((x, i, a) => a.findIndex(y => y[1] === x[1]) === i);
  dlg(`<h1 style="font-size:18px">🙏 ขอเลื่อนจ่าย ${esc(b.title)}</h1>
    <div class="lbl">แมวกวักจะไม่ทวงในกลุ่ม และไม่นับว่าจ่ายช้า จนถึงวันที่เลือก · ${esc(b.payer)} จะเห็นในกลุ่มว่าขอเลื่อน</div>
    <div style="display:flex;flex-wrap:wrap;gap:8px">${opts.map(([t, d]) => `<button type="button" class="btn sm" data-d="${d}">${t} · ${esc(thDate(d))}</button>`).join('')}</div>
    <label class="field"><span class="lbl">หรือเลือกวัน</span><input id="dfDate" type="date" min="${day(1)}" max="${day(14)}"></label>
    <button type="button" class="btn ink" id="dfGo" disabled>ขอเลื่อน</button><button type="button" class="btn" id="dfX">ยกเลิก</button>`, d => {
    let pick = '';
    const go = d.querySelector('#dfGo');
    const set = v => { pick = v; go.disabled = !v; go.textContent = v ? 'ขอเลื่อนถึง ' + thDate(v) : 'ขอเลื่อน'; d.querySelectorAll('[data-d]').forEach(x => x.classList.toggle('ink', x.dataset.d === v)); };
    d.querySelectorAll('[data-d]').forEach(x => x.onclick = () => set(x.dataset.d));
    d.querySelector('#dfDate').onchange = e => { const v = e.target.value; if (v && (v < day(1) || v > day(14))) { toast('ขอเลื่อนได้ตั้งแต่พรุ่งนี้ถึง 14 วัน'); e.target.value = ''; return; } set(v); };   // iOS ไม่สน min/max
    d.querySelector('#dfX').onclick = () => d.close();
    go.onclick = async () => {
      busy(go, true);
      try { const r = await call('hk_defer', { b: b.id, until: pick }); view.bill = r.bill; await postToChat(r.msg); d.close(); toast('ขอเลื่อนถึง ' + thDate(pick) + ' แล้ว'); loadHome().catch(() => {}); drawPay(); }
      catch (e) { toast(e.message); busy(go, false); }
    };
  });
}
/** ⚡🐢 รูประดับความไวแบบขยับได้ (mkcat.js MKCat.tier) · '' = ใช้รูปเดิม */
function tierPic(tr, w) { return tr && window.MKCat && MKCat.tier ? MKCat.tier(tr.name, { w }) : ''; }
/** 💢 ค้างนาน: 3 วัน = แมวเบ่ง · 5 วันขึ้นไป = แมวโกรธหน้าแดงควันออกหู */
/** 🧭 สลิปไม่ผ่าน → บอกว่าต้องทำอะไรต่อ ตามเหตุผล (v217 · เหตุผลจากคำตอบตอนส่ง เก็บในเครื่อง 3 วัน) */
function whyBox(b, st) {
  if (st !== 'told' || (b.mine || []).some(r => r.nameMiss) || (b.mine || []).every(m => m.via === 'cash')) return '';
  let x = null; try { x = JSON.parse(localStorage.getItem('hk:why:' + b.id) || 'null'); } catch (e) {}
  if (!x || !x.w || Date.now() - x.at > 3 * 864e5) return '';
  const w = x.w, P = esc(b.payer), re = '<button class="btn sm ink" type="button" data-why-re>ส่งสลิปใหม่</button>';
  const [t, d, btn] = /ยังไม่ได้ใส่ชื่อบัญชีรับเงิน|ชื่อผู้รับ/.test(w) ? ['ไม่ต้องทำอะไรเพิ่ม', 'แมวยังไม่รู้ชื่อบัญชีของ ' + P + ' เลยติ๊กให้เองไม่ได้ · ' + P + ' เช็กเงินเข้าแล้วกดยืนยันเอง', '']
    : /ชื่อผู้โอน/.test(w) ? ['ใส่ชื่อจริงตามบัญชีที่ใช้โอน', 'แล้วแมวจะตรวจใหม่ให้เอง', '<button class="btn sm ink" type="button" data-why-name>ใส่ชื่อจริง</button>']
    : /อ่าน.*ไม่ได้|ไม่ชัด/.test(w) ? ['แมวอ่านสลิปไม่ออก', 'ส่งรูปสลิปจากแอปธนาคารแบบเต็มใบ ไม่ครอป ไม่ถ่ายจากจอ', re]
    : /เคยส่งมาแล้ว|เคยใช้/.test(w) ? ['สลิปนี้เคยใช้แล้ว', 'ถ้าโอนบิลนี้แยกอีกครั้ง ส่งสลิปของรอบนี้ · ถ้าส่งผิดรูป เลือกรูปใหม่', re]
    : /วันที่|เก่ากว่า/.test(w) ? ['วันที่ในสลิปไม่ตรงกับบิล', 'ถ้าส่งสลิปผิดใบ เลือกรูปใหม่ · ถ้าถูกแล้ว รอ ' + P + ' ยืนยันได้เลย', re]
    : /ยอด/.test(w) ? ['ยอดในสลิปไม่ตรงกับที่ต้องจ่าย', 'ถ้าส่งสลิปผิดใบ เลือกรูปใหม่ · ถ้าโอนไม่ครบ โอนเพิ่มแล้วส่งสลิปใบใหม่', re]
    : /ไม่ได้ให้ AI/.test(w) ? ['ส่งสลิปให้ ' + P + ' แล้ว', P + ' เช็กเงินเข้าแล้วกดยืนยันให้ คุณไม่ต้องทำอะไรเพิ่ม', '']
    : /ครบแล้ว|วันละ/.test(w) ? ['วันนี้แมวตรวจสลิปครบโควตาแล้ว', P + ' เช็กเงินเข้าแล้วกดยืนยันเองได้', '']
    : ['แมวยังติ๊กให้ไม่ได้', P + ' เช็กเงินเข้าแล้วกดยืนยันเองได้ · หรือส่งสลิปใหม่', re];
  return `<div class="sec item" role="note" style="gap:10px;flex-wrap:wrap"><div class="mid" style="flex:1 1 200px"><div class="nm">🧭 ${t}</div><div class="lbl">เหตุผล: ${esc(w)} · ${d}</div></div>${btn}</div>`;
}
function madBanner(b, st) {
  if (st !== 'wait' || !b.date) return '';
  const df = (b.mine || []).map(m => m.defer || '').filter(d => d >= todayTH()).sort()[0];
  if (df) return `<div class="mad" style="background:color-mix(in srgb,#5aa9e6 16%,var(--card));color:var(--ink)" role="status"><img src="jod-sleep.png?v=261" alt=""><div><b>🙏 ขอเลื่อนไว้ถึง ${esc(thDate(df))}</b><span>แมวกวักจะไม่ทวง และไม่นับว่าจ่ายช้าจนถึงวันนั้น</span></div></div>`;
  const days = Math.round((Date.parse(new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10)) - Date.parse(b.date)) / 864e5);
  if (days < 3) return '';
  const lv3 = days >= 5;
  const live = window.MKCat && MKCat.mood ? MKCat.mood(lv3 ? 'mad2' : 'mad1', { w: 46 }) : '';   // 🐱 แมวขยับได้ (mkcat.js)
  return `<div class="mad${lv3 ? ' lv3' : ''}${live ? ' live' : ''}" role="status">${live || (lv3 ? '<span class="mcat"><img src="jod-mad.png?v=261" alt=""><span class="st l"><i></i><i></i><i></i></span><span class="st r"><i></i><i></i><i></i></span></span>' : '<img src="jod-flex.png?v=261" alt="">')}<div><b>${lv3 ? '💢 แมวกวักโกรธแล้ว!' : '😾 ผ่านมา ' + days + ' วันแล้วนะ'}</b><span>ค้าง ${esc(b.payer)} มา ${days} วัน${lv3 ? ' จ่ายด่วนเลย' : ' จ่ายหน่อยนะ'}</span></div></div>`;
}
/** 🔎 ยอดรวมบิล (ตัวเลข) + ดูเพิ่มเติม = ที่มาของยอด + ยอดของทุกคน · คนในบิลเท่านั้น (หลังบ้านส่ง b.full มาให้) */
function fullView(b) {
  const F = b.full;
  if (!F) return '';
  const open = !!view.more;
  const n = F.rows.length;
  let src = '';
  if (open) {
    const ln = (nm, sub, amt) => `<div class="item" style="padding:8px 14px"><div class="mid"><div class="nm">${nm}</div>${sub ? `<div class="lbl">${sub}</div>` : ''}</div>${amt != null ? `<div class="amt">${baht(amt)}</div>` : ''}</div>`;
    if (F.parts.length) src = F.parts.map(pt => { const c = catOf(pt.cat); return ln((c ? c[1] + ' ' : '') + esc(pt.name), calcTxt(pt), pt.totalS); }).join('');
    else if (F.items.length) src = F.items.map(it => ln(esc(it.name), it.n ? 'แบ่ง ' + it.n + ' คน' : '', it.priceS)).join('');
    else if (b.calc && b.calc.rateS) src = ln(esc(b.title), calcTxt(Object.assign({}, b.calc, { unit: b.calc.unit || b.unit })), b.totalS);
    else { const md = MODES.find(x => x[0] === F.mode); src = ln(esc(b.title), md ? 'หารแบบ' + md[1] + ' · ' + n + ' คน' : n + ' คน', b.totalS); }
    if (b.fx) src += `<div class="lbl" style="padding:6px 14px">💱 ยอดเดิม ${esc(fxTxt(b.fx, b.fx.origS))}</div>`;
  }
  const det = r => [r.units ? r.units + ' ' + esc(F.unit || b.unit || '') : '', r.items && r.items.length ? esc(r.items.join(', ')) : '', r.by ? esc(r.by) + 'จ่ายแทน' : '', r.defer && r.defer >= todayTH() ? '🙏 ขอเลื่อนถึง ' + esc(thDate(r.defer)) : ''].filter(Boolean).join(' · ');
  const pill = r => r.payer ? '<span class="pill soft">จ่ายก่อน</span>' : `<span class="pill ${r.st === 'wait' ? 'warn' : 'ok'}">${r.st === 'wait' ? 'ยังไม่จ่าย' : r.st === 'ok' ? 'ได้รับแล้ว' : 'จ่ายแล้ว'}</span>`;
  const rows = open ? F.rows.map(r => `<div class="item" style="padding:8px 14px${r.me ? ';background:var(--ok-bg)' : ''}"><div class="mid"><div class="nm">${esc(r.name)}${r.me ? ' <span class="lbl">(ฉัน)</span>' : ''}${r.badge ? ` <span class="lbl">${esc(r.badge)}</span>` : ''}</div>${det(r) ? `<div class="lbl">${det(r)}</div>` : ''}</div><div style="display:flex;flex-direction:column;align-items:flex-end;gap:2px"><span class="amt">${baht(r.amtS)}</span>${pill(r)}</div></div>`).join('') : '';
  return `<div class="sec list">
    <button type="button" class="row-btn item" id="moreBtn" aria-expanded="${open}" style="width:100%"><div class="mid"><div class="lbl">ยอดรวมบิล · ${n} คน</div><div class="h num" style="font-size:20px;font-weight:700">${baht(b.totalS)}</div></div><span class="lnk" style="padding:0">${open ? 'ซ่อน' : 'ดูเพิ่มเติม'}</span></button>
    ${open ? `<div class="sec-h">ที่มาของยอด</div>${src}<div class="sec-h">ทุกคนในบิล</div>${rows}` : ''}
  </div>`;
}
function partsView(b) {
  if (b.parts && b.parts.length) return (b.fx ? `<div class="lbl">💱 ยอดเดิม ${esc(fxTxt(b.fx, b.fx.origS))} · แปลงเป็นบาทแล้ว</div>` : '') + `<div class="sec list"><div class="sec-h">รายการในบิลนี้${b.isPayer ? '' : ' (ส่วนของฉัน)'}</div>${b.parts.map(pt => { const c = catOf(pt.cat); const ct = calcTxt(pt);
    return `<div class="item"><span class="pl-ic" aria-hidden="true">${c ? c[1] : '🧾'}</span><div class="mid"><div class="nm">${esc(pt.name)}</div><div class="lbl">${[ct, !b.isPayer && pt.units ? pt.units + ' ' + esc(pt.unit) : ''].filter(Boolean).join(' · ') || (c ? esc(c[2]) : '')}</div></div><div class="amt">${baht(b.isPayer ? pt.totalS : pt.mineS)}</div></div>`; }).join('')}</div>`;
  return (b.fx ? `<div class="lbl">💱 ยอดเดิม ${esc(fxTxt(b.fx, b.fx.origS))}</div>` : '') + (b.calc && b.calc.rateS ? `<div class="lbl">🧮 ${calcTxt(Object.assign({}, b.calc, { unit: b.calc.unit || b.unit }))}</div>` : '');
}
/** ✋ โหมดยืนยันเอง: แมวอ่านสลิปให้ดูประกอบ (เห็นเฉพาะคนจ่ายก่อน) */
function slipHint(x) {
  const r = x.rows.find(r => r.auto);
  const why = (x.rows.find(r => r.slipWhy) || {}).slipWhy, from = (x.rows.find(r => r.slipFrom) || {}).slipFrom;
  if (!r && from) return '🧾 ชื่อในสลิป <b>' + esc(from) + '</b> ไม่ตรงกับ ' + esc(x.name) + ' (ข้ออื่นผ่านหมด) · ถ้าเป็นคนเดียวกัน เช็กเงินเข้าแล้วกด ✓ แมวจะจำชื่อนี้ในกลุ่มนี้';
  if (!r && why) return '⚠ แมวตรวจสลิปไม่ผ่าน: ' + esc(why) + ' · เช็กยอดในแอปธนาคารก่อนกด ✓';
  if (!r) return 'แจ้งจ่ายแล้ว · เช็กยอดในแอปธนาคารก่อนกด';
  const amt = x.rows.reduce((s, q) => Math.max(s, q.slipAmt || 0), 0);
  if (amt && amt !== x.sumS) return '🔍 แมวอ่านสลิปได้ ' + baht(amt) + ' (ต้องจ่าย ' + baht(x.sumS) + ') · เช็กเงินเข้าก่อนกด ✓';
  return '🔍 แมวดูสลิปแล้ว ยอด ชื่อ วันที่ตรง · เช็กเงินเข้าแล้วกด ✓';
}
/** 🏷 ป้ายสั้นในแถวหน้าติดตาม (v219) · รายละเอียดเต็มอยู่ในแผ่น trackDetail */
function slipTag(x) {
  const r = x.rows.find(r => r.auto), why = x.rows.some(r => r.slipWhy), from = x.rows.some(r => r.slipFrom);
  if (!r && from) return '⚠️ ชื่อในสลิปไม่ตรง';
  if (!r && why) return '⚠️ สลิปยังไม่ผ่าน';
  if (!r) return x.slip ? '🧾 แนบสลิปแล้ว' : '🧾 แจ้งจ่ายแล้ว';
  const amt = x.rows.reduce((s, q) => Math.max(s, q.slipAmt || 0), 0);
  return amt && amt !== x.sumS ? '⚠️ สลิป ' + baht(amt) : '✅ สลิปตรง';
}
/** 📋 แผ่นรายละเอียดของคนที่แจ้งจ่าย: เหตุผลเต็ม · ดูสลิป · ยืนยัน · ไม่ผ่าน (ย้ายออกจากแถว กันกดพลาด) */
function trackDetail(k) {
  const x = groupsOf(view.bill).find(g => g.k === k); if (!x) return;
  const cash = x.rows.some(r => r.via === 'cash');
  dlg(`<div class="nm" style="font:600 17px Anuphan,sans-serif">${esc(x.name)} แจ้งจ่าย ${baht(x.sumS)}</div>
    <div class="lbl" style="font-size:14px;line-height:1.55">${x.rows.some(r => r.netAmt != null) ? '🔁 หักลบยอดกันแล้ว ต้องโอนจริง <b>' + baht(Math.max(...x.rows.map(r => r.netAmt || 0))) + '</b> (รวมทุกบิลที่หักกัน) · ได้รับครบแล้วกดยืนยัน · ถ้าตีกลับ ยอดที่หักกันไว้จะกลับมาค้างทั้งสองฝั่ง' : cash ? 'แจ้งว่าจ่ายเงินสดแล้ว · ได้รับแล้วกดยืนยัน' : slipHint(x)}</div>
    ${x.slip ? `<button type="button" class="btn" id="tdSlip">🧾 ดูสลิป</button>` : ''}
    <button type="button" class="btn ink" id="tdOk">ยืนยันได้เงิน</button>
    <button type="button" class="btn" id="tdRej" style="color:var(--red,#c94a3a)">ยังไม่ได้รับเงิน / สลิปไม่ผ่าน</button>
    <button type="button" class="lnk" id="tdNo" style="align-self:center">ปิด</button>`, d => {
    $('#tdNo').onclick = () => d.close();
    const sl = $('#tdSlip'); if (sl) sl.onclick = () => showSlip(k);   // แผ่นเดิมเปลี่ยนเนื้อหา (ไม่ปิด-เปิดใหม่ กันชน history)
    $('#tdOk').onclick = () => { d.close(); setOk(k, false, document.querySelector('[data-ok="' + CSS.escape(k) + '"]') || document.createElement('button')); };
    $('#tdRej').onclick = () => askReject(k, x.name, x.sumS, null);
  });
}
/** 🧾 ชื่อจริงที่แมวจำไว้ในกลุ่มนี้ + ✕ ลบ (จำผิด) */
function sndLine(r, who) {
  if (!r || !(r.sndG || []).length) return '';
  return `<div class="lbl" style="display:flex;flex-wrap:wrap;gap:4px 8px;align-items:center">🧾 แมวจำชื่อในสลิปของ ${esc(who)}: ${r.sndG.map(n => `<span style="white-space:nowrap">${esc(n)} <button type="button" class="lnk" data-snddel="${esc(r.uid)}" data-n="${esc(n)}" aria-label="ลบชื่อ ${esc(n)} ที่แมวจำไว้" style="padding:0 6px;min-height:32px;font-size:13px;color:var(--red,#c94a3a)">✕</button></span>`).join('')}</div>`;
}
document.addEventListener('click', async e => {   // ✍️ คนจ่ายก่อนใส่ชื่อจริงตามบัญชีให้เพื่อน
  const t = e.target.closest && e.target.closest('[data-sndadd]'); if (!t || !view.bill) return;
  const n = await askText('ชื่อตามบัญชีธนาคารของ ' + t.dataset.who + ' (ตามที่ขึ้นในสลิป เช่น นางสาว ชุติกาญจน์ ส.)', '');
  if (!n || !n.trim()) return;
  try { const d = await call('hk_snd_add', { b: view.bill.id, k: t.dataset.sndadd, n: n.trim() }); toast('🧾 จำแล้ว: ' + d.name); view.bill = d.bill; drawTrack(); }
  catch (er) { toast(er.message); }
});
document.addEventListener('click', async e => {   // 🧾 จำชื่อจากสลิปที่ส่งมาก่อน
  const t = e.target.closest && e.target.closest('[data-sndslip]'); if (!t || !view.bill) return;
  busy(t, true);
  try { if (!(await aiGate(true))) return busy(t, false); const d = await call('hk_snd_slip', { b: view.bill.id, k: t.dataset.sndslip }); toast('🧾 จำแล้ว: ' + d.name); view.bill = d.bill; drawTrack(); }
  catch (er) { toast(er.message); busy(t, false); }
});
document.addEventListener('click', async e => {
  const t = e.target.closest && e.target.closest('[data-snddel]'); if (!t) return;
  const n = t.dataset.n, u = t.dataset.snddel;
  if (!(await askOk('ลบชื่อ "' + n + '" ที่แมวจำไว้?\nครั้งหน้าสลิปที่ใช้ชื่อนี้จะต้องกดยืนยันเองอีกครั้ง', { ok: 'ลบชื่อ', danger: true }))) return;
  try {
    await call('hk_snd_del', { u: u, n: n, b: view.bill && view.bill.id });
    toast('ลบชื่อ ' + n + ' แล้ว');
    if (view.name === 'track' && view.bill) { const d = await call('hk_bill', { b: view.bill.id }); view.bill = d.bill; drawTrack(); }
    else { t.closest('span') && t.closest('span').remove(); if (home && home.me) home.me.sndG = (home.me.sndG || []).filter(x => x !== n); }
  } catch (er) { toast(er.message); }
});
/** 🏆 แก้เวลาแจ้งจ่ายของแต่ละคน (เติมให้จากเวลาโอนในสลิป/ประวัติ) แล้วส่งโพเดียมฉบับแก้ไขเข้ากลุ่ม */
async function podiumFix(bid) {
  let d; try { d = await call('hk_podium_times', { b: bid }); } catch (e) { return toast(e.message); }
  const loc = t => String(t || '').slice(0, 16);
  dlg(`<h1 style="font-size:18px">🏆 แก้เวลาแล้วส่งโพเดียมใหม่</h1>
    <div class="lbl">ใส่เวลาที่แต่ละคนโอน/แจ้งจ่ายจริง (แมวเติมให้จากสลิปและประวัติแล้ว ตรวจก่อนส่ง)</div>
    ${d.rows.map(r => `<label class="field"><span class="lbl">${esc(r.name)} · ${esc(r.src)}</span><input type="datetime-local" data-pk="${esc(r.k)}" value="${esc(loc(r.best))}" min="${esc(loc(d.created))}" style="min-height:44px"></label>`).join('')}
    ${d.fixed ? `<div class="lbl">ส่งฉบับแก้ไขไปแล้ว ${d.fixed} ครั้ง (สูงสุด 3)</div>` : ''}
    <div class="row2"><button class="btn" type="button" value="cancel" id="pfNo">ยกเลิก</button><button class="btn ink" type="button" id="pfGo">ส่งโพเดียมใหม่</button></div>`, dd => {
    $('#pfNo').onclick = () => dd.close();
    $('#pfGo').onclick = async () => {
      const times = {}; dd.querySelectorAll('[data-pk]').forEach(i => { if (i.value) times[i.dataset.pk] = i.value; });
      busy($('#pfGo'), true);
      try {
        const r = await call('hk_podium_fix', { b: bid, times: times, inChat: inChat() });
        let sent = !!r.pushed; if (r.msg) sent = await postToChat(r.msg);
        if (!sent && r.msg) { const r2 = await call('hk_podium_fix', { b: bid, times: times }); sent = !!r2.pushed; }
        dd.close(); toast(sent ? '🏆 ส่งโพเดียมฉบับแก้ไขเข้ากลุ่มแล้ว' : 'บันทึกเวลาแล้ว แต่ส่งเข้ากลุ่มไม่ได้'); fxBurst(document.body, 20);
      } catch (e) { toast(e.message); busy($('#pfGo'), false); }
    };
  });
}
function drawTrack() {
  const b = view.bill; billKeep(b);
  $('#ttl').textContent = b.title;
  const gs = groupsOf(b).filter(x => x.k !== 'self');
  const total = gs.reduce((s, x) => s + x.sumS, 0), got = gs.reduce((s, x) => s + (x.st === 'ok' ? x.sumS : Math.min(x.sumS, (b.part || {})[x.k] || 0)), 0);   // 💸 จ่ายมาบางส่วนนับด้วย
  const row = x => `<div class="item">
    ${avatar(x.name)}<div class="mid"><div class="nm">${esc(x.name)} <span class="num h">${baht(x.sumS)}</span></div>
      <div class="lbl">${x.extra.length ? 'รวมของ' + esc(x.extra.join(', ')) + ' · ' : ''}${x.st === 'ok' ? (x.rows.some(r => r.auto) ? `🔍 แมวกวักตรวจสลิปแล้ว · เงินไม่เข้า? <button type="button" class="lnk" data-rej="${esc(x.k)}" data-nm="${esc(x.name)}" data-s="${x.sumS}" style="padding:0;font-size:12.5px;color:var(--red,#c94a3a)">แจ้งไม่ผ่าน</button>` : 'ยืนยันแล้ว') : x.st === 'told' ? (x.rows.some(r => r.via === 'cash') ? '💵 แจ้งว่าจ่ายเงินสด' : slipTag(x)) + ` · <button type="button" class="lnk" data-tkd="${esc(x.k)}" style="padding:0;font-size:12.5px;min-height:32px">รายละเอียด</button>` : ((b.part || {})[x.k] ? '💸 จ่ายมาแล้ว ' + baht(b.part[x.k]) + ' · ขาดอีก ' + baht(Math.max(0, x.sumS - b.part[x.k])) : x.rows.some(r => r.rej) ? '↩ ตีกลับแล้ว · ' + esc(REJ_TXT[x.rows.find(r => r.rej).rej] || '') + ' · รอแจ้งจ่ายใหม่' : x.rows.find(r => r.defer && r.defer >= todayTH()) ? '🙏 ขอเลื่อนจ่ายถึง ' + esc(thDate(x.rows.find(r => r.defer && r.defer >= todayTH()).defer)) : 'ยังไม่จ่าย')}
      ${x.slip && x.st !== 'told' ? ` · <button type="button" class="lnk" data-slip="${esc(x.k)}" style="padding:0;font-size:12.5px">ดูสลิป</button>` : ''}</div>
      ${sndLine(x.rows.find(r => (r.sndG || []).length), x.name) || (b.isPayer && x.st === 'ok' && x.rows.some(r => r.uid) ? (x.slip ? `<button type="button" class="lnk" data-sndslip="${esc((x.rows.find(r => r.slip) || x.rows[0]).k)}" style="padding:0;min-height:36px;font-size:13px">🧾 ให้แมวจำชื่อจากสลิปนี้</button> · ` : '') + `<button type="button" class="lnk" data-sndadd="${esc(x.rows[0].k)}" data-who="${esc(x.name)}" style="padding:0;min-height:36px;font-size:13px">✍️ ใส่ชื่อจริง</button>` : '')}</div>
    ${x.st === 'ok' ? `<button type="button" class="pill ok" data-undo="${esc(x.k)}" style="border:0;cursor:pointer" aria-label="ยกเลิกการยืนยันของ ${esc(x.name)}">✓ ได้รับแล้ว</button>` : `<span class="tk-act"><button type="button" class="btn sm ${x.st === 'told' ? 'ink' : ''}" data-ok="${esc(x.k)}" data-st="${esc(x.st)}" data-nm="${esc(x.name)}">ยืนยันได้เงิน</button></span>`}
  </div>`;
  $('#app').innerHTML = `
    <div class="cr-head"><div style="min-width:0"><h1>${esc(b.title)}</h1><div class="sub">${esc([b.group, thDate(b.date)].filter(Boolean).join(' · '))} · คุณจ่ายก่อน</div></div><span class="pill ink">คนจ่ายก่อน</span></div>
    ${b.needAcct ? `<div class="sec" style="padding:12px 14px;display:flex;gap:10px;align-items:center;background:color-mix(in srgb,#f7c948 14%,var(--card))"><span style="flex:1">🔍 ใส่ชื่อบัญชีธนาคารที่รับเงิน แมวกวักจะตรวจสลิปแล้วติ๊กว่าจ่ายแล้วให้เอง</span><button type="button" class="btn sm ink" id="needAcct">ใส่ชื่อบัญชี</button></div>` : ''}
    ${partsView(b)}
    ${b.rcpt ? '<button type="button" class="lnk" id="seeRc" style="align-self:flex-start;padding:0">🧾 ดูรูปใบเสร็จ</button>' : ''}
    ${view.unsent ? `<div class="err">ยังไม่ได้ส่งการ์ดบิลเข้ากลุ่ม <button type="button" class="lnk" id="resend" style="padding:0">ส่งเข้ากลุ่ม</button></div>` : ''}
    <div class="sec tk-hero"><div class="tk-top"><div><div class="lbl">ได้คืนแล้ว</div><div class="big num">${baht(got)}<span class="of"> / ${baht(total)}</span></div></div><div class="tk-bill"><div class="lbl">ยอดบิล</div><div class="num h">${baht(b.totalS)}</div></div></div>
      <div class="bar"><i style="width:${total ? Math.round(got / total * 100) : 100}%"></i></div><div class="lbl tk-n">${gs.filter(x => x.st === 'ok').length === gs.length && gs.length ? '🎉 ได้คืนครบทุกคนแล้ว' : 'ยืนยันแล้ว ' + gs.filter(x => x.st === 'ok').length + '/' + gs.length + ' คน'}</div></div>
    ${(b.rows || []).filter(r => r.claimReq).map(r => `<div class="sec list"><div class="item"><div class="mid"><div class="nm">✋ ${esc(r.claimReq)} บอกว่าแถว "${esc(r.name)}" คือเขา</div><div class="lbl">ยอด ${baht(r.amtS)} · ยืนยันแล้วยอดนี้จะเป็นของบัญชี LINE ของเขา</div></div><button type="button" class="btn sm" data-cl="${esc(r.k)}" data-clok="0">ไม่ใช่</button><button type="button" class="btn sm ink" data-cl="${esc(r.k)}" data-clok="1">ใช่</button></div></div>`).join('')}
    ${(b.over || []).map(o => { const n = esc(o.name || 'เพื่อน');
      if (o.st === 'refund' && o.rst !== 'ok') { const pay = o.pay || {}, txt = o.rst === 'wait' ? (pay.qr ? emvAmount(pay.qr, o.rs) : pay.pp ? ppPayload(pay.pp, o.rs) : '') : '';
        let qr = ''; if (txt) { try { qr = `<img alt="QR คืนเงิน ${baht(o.rs)} ให้ ${n}" src="${qrCanvas(txt, 'คืน ' + baht(o.rs), n).toDataURL('image/png')}" style="width:180px;align-self:center">`; } catch (e) {} }
        return `<div class="sec" style="padding:12px 14px;display:flex;flex-direction:column;gap:10px"><div><b>💸 ต้องโอนคืน ${n} ${baht(o.rs)}</b><div class="lbl">${n} โอนเกินมาแล้วขอเงินส่วนเกินคืน${o.rst === 'told' ? ' · แจ้งว่าโอนคืนแล้ว รอ ' + n + ' ยืนยัน' : ''}</div></div>${qr}${o.rst === 'wait' && pay.bank ? `<div class="lbl">${esc(pay.bank.name)} ${esc(fmtAcct(pay.bank.acct))}</div>` : ''}${o.rst === 'wait' ? `<button type="button" class="btn sm ink" data-ov="${esc(o.k)}" data-op="sent">โอนคืนแล้ว</button>` : ''}</div>`; }
      return `<div class="lbl" style="padding:0 4px">🪙 ${n} โอนเกิน ${baht(o.s)} · ${o.st === 'ask' ? 'รอ ' + n + ' เลือกว่าขอคืน เก็บไว้หักบิลหน้า หรือไม่ต้องคืน' : o.st === 'keep' ? '🐷 เก็บไว้หักบิลหน้า' : o.st === 'gift' ? '🎁 ไม่ต้องคืน' : '✅ คืนแล้ว'}</div>`; }).join('')}
    ${(() => { const ready = gs.filter(x => x.st === 'told'); return ready.length >= 2 ? `<button class="btn ink" type="button" id="okAll" data-ks="${esc(ready.map(x => x.k).join('|'))}" style="min-height:48px">✓ ยืนยันทุกคนที่แจ้งจ่าย (${ready.length} คน · ${baht(ready.reduce((a, x) => a + x.sumS, 0))})</button>` : ''; })()}
    <div class="sec list"><div class="sec-h">แต่ละคน</div>${gs.map(row).join('') || '<div class="empty">ไม่มีใครต้องจ่าย</div>'}</div>
    <div class="row2"><button class="btn" type="button" id="nag">${ICO(IC.bell, 18)}ทวงในกลุ่ม</button><button class="btn" type="button" id="edit">${ICO(IC.pen, 18)}แก้บิล</button></div>
    <button class="btn" type="button" id="card">${ICO(IC.send, 18)}ส่งการ์ดบิลอีกครั้ง</button>
    ${b.status === 'done' ? `<button class="btn" type="button" id="podFix">🏆 แก้เวลาแล้วส่งโพเดียมใหม่</button>` : ''}
    <button class="lnk" type="button" id="del" style="color:var(--bad);align-self:center;padding:12px 8px">🗑 ลบบิลนี้</button>
    <div class="lbl" style="padding:0 4px">ทวงในกลุ่มจะแท็กเฉพาะคนที่ยังไม่จ่าย และไม่โชว์ยอดของใคร</div>`;
  const A = $('#app');
  const oa = $('#okAll'); if (oa) oa.onclick = async () => {   // ✓ ยืนยันทุกคนที่แจ้งจ่ายทีเดียว (โชว์รายชื่อ+สถานะสลิปให้เช็กก่อน)
    const ks = oa.dataset.ks.split('|'), G2 = groupsOf(view.bill).filter(x => ks.indexOf(x.k) > -1);
    const amtOf = x => x.rows.reduce((s, q) => Math.max(s, q.slipAmt || 0), 0);
    const tag = x => amtOf(x) && amtOf(x) !== x.sumS ? '⚠️ สลิป ' + baht(amtOf(x)) + ' ไม่ตรงยอด' : x.rows.some(r => r.netAmt != null) ? '🔁 หักลบกัน ต้องโอนจริง ' + baht(Math.max(...x.rows.map(r => r.netAmt || 0))) : x.rows.some(r => r.auto) && !x.rows.some(r => r.slipFrom || r.slipWhy) ? '✅ สลิปผ่าน' : x.rows.some(r => r.slip) ? '⚠️ สลิปยังไม่ผ่าน' : x.rows.some(r => r.via === 'cash') ? '💵 เงินสด' : '❔ ไม่มีสลิป';
    if (!(await askOk('เช็กในแอปธนาคารว่าเงินเข้าครบแล้ว\n\n' + G2.map(x => '• ' + x.name + ' ' + baht(x.sumS) + ' · ' + tag(x)).join('\n') + '\n\nยืนยันทั้ง ' + ks.length + ' คน? (ถ้าไม่แน่ใจบางคน กดยืนยันทีละคนที่แถวของคนนั้นแทน)', { ok: 'ยืนยันทั้งหมด' }))) return;
    busy(oa, true);
    try { const bid = view.bill.id, d = await call('hk_ok', { b: bid, ks: ks, inChat: inChat() }); fxBurst(oa, 20); view.bill = d.bill; podiumOut(d, bid); loadHome().catch(() => {}); drawTrack(); }
    catch (e) { toast(e.message); busy(oa, false); }
  };
  A.querySelectorAll('[data-ok]').forEach(x => x.onclick = async () => { if (x.dataset.st !== 'told' && !(await askOk(x.dataset.nm + ' ยังไม่ได้แจ้งจ่าย · ได้รับเงินแล้วจริงไหม?'))) return; setOk(x.dataset.ok, false, x); });   // ยังไม่แจ้ง = ถามก่อน (กันกดพลาด)
  A.querySelectorAll('[data-rej]').forEach(x => x.onclick = () => askReject(x.dataset.rej, x.dataset.nm, +x.dataset.s, x));
  A.querySelectorAll('[data-undo]').forEach(x => x.onclick = async () => { if ((await askOk('ยกเลิกการยืนยันว่าได้เงินแล้ว?'))) setOk(x.dataset.undo, true, x); });
  A.querySelectorAll('[data-slip]').forEach(x => x.onclick = () => showSlip(x.dataset.slip));
  A.querySelectorAll('[data-tkd]').forEach(x => x.onclick = () => trackDetail(x.dataset.tkd));
  A.querySelectorAll('[data-ov]').forEach(x => x.onclick = () => overAct(b, x.dataset.ov, x.dataset.op, drawTrack));   // 🪙 คนได้เงินกดโอนคืนแล้ว
  A.querySelectorAll('[data-cl]').forEach(x => x.onclick = async () => {   // ✋ ยืนยันคำขอ "นี่คือฉัน"
    try { const d = await call('hk_claim_ok', { b: b.id, k: x.dataset.cl, ok: x.dataset.clok === '1' }); view.bill = d.bill; toast(x.dataset.clok === '1' ? 'ยืนยันแล้ว' : 'ปฏิเสธแล้ว'); drawTrack(); } catch (e) { toast(e.message); }
  });
  $('#nag').onclick = async () => {
    if (!gs.some(x => x.st === 'wait')) { toast('ทุกคนแจ้งจ่ายแล้ว'); return; }
    const ok = await postToChat({ type: 'text', text: 'ทวงหน่อย ' + b.title });
    toast(ok ? 'ส่งแล้ว บอทจะแท็กคนที่ยังไม่จ่าย' : 'เปิดจากในกลุ่มก่อน หรือพิมพ์ ทวง ในกลุ่ม');
  };
  $('#edit').onclick = () => openCreate(b);
  const sr = $('#seeRc'); if (sr) sr.onclick = () => showRcpt(b);
  const pf = $('#podFix'); if (pf) pf.onclick = () => podiumFix(b.id);
  $('#card').onclick = async () => { try { const d = await call('hk_card', { b: b.id }); const ok = await postToChat(d.msg); toast(ok ? 'ส่งแล้ว' : 'เปิดจากในกลุ่มก่อนจึงส่งได้'); } catch (e) { toast(e.message); } };
  $('#del').onclick = async () => {
    if (!(await askOk('ลบบิล ' + b.title + '?\nถ้ามีคนโอนมาแล้ว ต้องคืนเงินกันเอง'))) return;
    try { const r0 = await call('hk_void', { b: b.id, inChat: inChat() }); billForget(b.id); if (r0.msg) await postToChat(r0.msg); await loadHome(); toast('ลบบิลแล้ว'); show('home', true); } catch (e) { toast(e.message); }
  };
  const rs = $('#resend'); if (rs) rs.onclick = async () => { const ok = await postToChat(view.unsent); if (ok) { view.unsent = null; drawTrack(); } else toast('ส่งได้เมื่อเปิดจากในกลุ่ม'); };
}
/** ❌ แจ้งว่าการจ่ายไม่ผ่าน (เลือกเหตุผล) → แถวกลับเป็นยังไม่จ่าย + แมวกวักบอกเพื่อนคนเดียวทาง LINE */
const REJ_TXT = { none: 'ยังไม่ได้รับเงิน', fake: 'สลิปไม่ผ่านการตรวจ' };   // ยอดขาด/เกิน แมวจัดการเองอยู่แล้ว (จ่ายบางส่วน / โอนเกิน)
function askReject(k, name, sumS, btn) {
  let why = '';
  const opt = (w, ic, t, d) => `<button type="button" class="chip" role="radio" data-why="${w}" aria-checked="false" aria-pressed="false" style="text-align:left;padding:11px 12px;border-radius:12px">${ic} <b>${t}</b><br><span class="lbl" style="color:inherit;opacity:.8">${d}</span></button>`;
  dlg(`<div class="nm" style="font:600 17px Anuphan,sans-serif">การจ่ายของ ${esc(name)} ${baht(sumS)} ไม่ผ่านเพราะ</div>
    <div role="radiogroup" aria-label="เหตุผล" id="rjW" style="display:grid;gap:6px">
      ${opt('none', '💸', 'ยังไม่ได้รับเงิน', 'เช็กบัญชีแล้วเงินไม่เข้า')}
      ${opt('fake', '🚫', 'สลิปไม่ถูกต้อง', 'สลิปดูไม่จริง หรือไม่ใช่การโอนให้ฉัน')}
    </div>
    <div class="lbl">แถวนี้จะกลับเป็น "ยังไม่จ่าย" แมวกวักบอก ${esc(name)} คนเดียวทาง LINE ไม่ประกาศในกลุ่ม</div>
    <div class="row2"><button class="btn" type="button" id="rjX">ยกเลิก</button><button class="btn ink" type="button" id="rjOk" disabled>ส่งกลับให้ ${esc(name)}</button></div>`, d => {
    $('#rjX').onclick = () => d.close();
    document.querySelectorAll('#rjW [data-why]').forEach(b => b.onclick = () => { why = b.dataset.why; document.querySelectorAll('#rjW [data-why]').forEach(x => { const on = x === b; x.setAttribute('aria-checked', on); x.setAttribute('aria-pressed', on); }); $('#rjOk').disabled = false; });
    $('#rjOk').onclick = async () => {
      const ok = $('#rjOk'); busy(ok, true);
      try { const d2 = await call('hk_ok', { b: view.bill.id, k: k, reject: why }); d.close(); view.bill = d2.bill; toast('ส่งกลับให้ ' + name + ' แล้ว · แมวกวักบอกเขาทาง LINE'); loadHome().catch(() => {}); drawTrack(); }
      catch (e) { toast(e.message); busy(ok, false); }
    };
  });
}
/** ✅ จากปุ่ม "ได้รับเงินแล้ว" ในการ์ดแจ้งจ่าย (ลิงก์ ?b=&ok=<uid>) = ถามยืนยันครั้งเดียวแล้วติ๊กให้ */
async function okFromCard(uid) {
  if (!view || view.name !== 'track' || !view.bill) return;
  const x = groupsOf(view.bill).find(g => g.k === 'r:' + uid);
  if (!x) return;
  if (x.st === 'ok') return toast('✓ ยืนยันได้รับเงินจาก ' + x.name + ' ไปแล้ว');
  if (x.st !== 'told') return toast(x.name + ' ยกเลิกการแจ้งจ่ายแล้ว');
  if (!(await askOk('ได้รับเงินจาก ' + x.name + ' ' + baht(x.sumS) + ' แล้วใช่ไหม?\nเช็กในแอปธนาคารก่อนกดยืนยันนะครับ', { ok: 'ได้รับแล้ว' }))) return;
  setOk(x.k, false, document.querySelector('[data-ok="' + CSS.escape(x.k) + '"]') || document.createElement('button'));
}
async function setOk(k, undo, btn) {
  busy(btn, true);
  try { const bid = view.bill.id, d = await call('hk_ok', { b: bid, k: k, undo: !!undo, inChat: inChat() }); if (!undo) fxBurst(btn, 14); view.bill = d.bill; podiumOut(d, bid); loadHome().catch(() => {}); drawTrack(); }
  catch (e) { toast(e.message); busy(btn, false); }
}
async function showSlip(k) {
  dlg('<div class="spin" role="status" aria-label="กำลังโหลด"></div>');
  try {
    const d = await call('hk_slip', { b: view.bill.id, k: k });
    dlg(`<img alt="สลิปโอนเงิน" src="data:image/jpeg;base64,${d.data}" style="width:100%;border-radius:10px"><button class="btn" type="button" id="dX">ปิด</button>`, dd => { $('#dX').onclick = () => dd.close(); });
  } catch (e) { $('#dlg').close(); toast(e.message); }
}

/* ===================== โหมดคนที่ต้องจ่าย ===================== */
function crc16(s) { let c = 0xFFFF; for (let i = 0; i < s.length; i++) { c ^= s.charCodeAt(i) << 8; for (let j = 0; j < 8; j++) c = c & 0x8000 ? ((c << 1) ^ 0x1021) & 0xFFFF : (c << 1) & 0xFFFF; } return c.toString(16).toUpperCase().padStart(4, '0'); }
function ppPayload(id, amountS) {
  const f = (t, v) => t + String(v.length).padStart(2, '0') + v;
  const acc = id.length === 10 ? f('01', '0066' + id.slice(1)) : id.length === 13 ? f('02', id) : f('03', id);
  const s = f('00', '01') + f('01', amountS ? '12' : '11') + f('29', f('00', 'A000000677010111') + acc) + f('58', 'TH') + f('53', '764') + (amountS ? f('54', (amountS / 100).toFixed(2)) : '') + '6304';
  return s + crc16(s);
}
/** QR รับเงินที่อัปไว้ (EMVCo) → ใส่ยอดเข้าไป */
function emvAmount(s, amountS) {
  const t = []; let i = 0;
  while (i < s.length) { const id = s.substr(i, 2), n = parseInt(s.substr(i + 2, 2), 10); if (!/^\d\d$/.test(id) || isNaN(n)) return ''; t.push([id, s.substr(i + 4, n)]); i += 4 + n; }
  if (i !== s.length) return '';
  const f = t.filter(x => x[0] !== '54' && x[0] !== '63');
  const p = f.find(x => x[0] === '01'); if (p) p[1] = '12'; else f.splice(1, 0, ['01', '12']);
  let at = f.findIndex(x => +x[0] > 54); if (at < 0) at = f.length;
  f.splice(at, 0, ['54', (amountS / 100).toFixed(2)]);
  const str = f.map(x => x[0] + String(x[1].length).padStart(2, '0') + x[1]).join('') + '6304';
  return str + crc16(str);
}
function qrCanvas(text, label, sub) {
  const q = qrcode(0, 'M'); q.addData(text); q.make();
  const n = q.getModuleCount(), cell = 8, pad = 4 * cell, W = n * cell + pad * 2, H = W + 70;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.fillStyle = '#0b2c5f';
  for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) g.fillRect(pad + k * cell, pad + r * cell, cell, cell);
  g.textAlign = 'center'; g.font = 'bold 26px sans-serif'; g.fillText(label, W / 2, W + 18);
  g.font = '18px sans-serif'; g.fillStyle = '#555'; g.fillText(String(sub || '').slice(0, 32), W / 2, W + 48);
  return c;
}
let payCanvas = null;
function drawPay() {
  const b = view.bill, pay = b.pay || {}; billKeep(b);
  // 🤝 จ่ายเผื่อเพื่อนในบิล: เลือกแล้วยอด/QR รวมของเพื่อน (ส่ง for ไปกับ hk_paid)
  if (view.covBill !== b.id) { view.covBill = b.id; view.cov = []; }
  const covAll = (b.cover || []), covOn = covAll.filter(c => view.cov.indexOf(c.k) > -1);
  view.cov = covOn.map(c => c.k);
  const due = b.dueS + covOn.reduce((t, c) => t + c.amtS, 0);
  $('#ttl').textContent = b.title;
  $('#foot').classList.add('hide');
  const st = due ? 'wait' : b.mine.every(m => m.st === 'ok') ? 'ok' : 'told';
  const own = b.canUnits && st === 'wait' ? b.mine.find(m => !m.byMe) : null;
  if (own && view.uDraft == null) view.uDraft = own.units || 1;
  const brkCov = covOn.map(c => `<div><span>${esc(c.name)} <span class="lbl">จ่ายเผื่อ</span></span><span class="num">${baht(c.amtS)}</span></div>`).join('');
  const covBox = b.dueS && covAll.length ? `<div class="sec" style="padding:12px 14px;display:flex;flex-direction:column;gap:8px">
      <div class="lbl">🤝 จ่ายเผื่อเพื่อนด้วยไหม · แตะชื่อ ยอดจะรวมให้ เพื่อนไม่ถูกทวง</div>
      <div style="display:flex;flex-wrap:wrap;gap:8px">${covAll.map(c => `<button type="button" class="btn sm ${view.cov.indexOf(c.k) > -1 ? 'ink' : ''}" data-cov="${esc(c.k)}" aria-pressed="${view.cov.indexOf(c.k) > -1}">${view.cov.indexOf(c.k) > -1 ? '✓ ' : '+ '}${esc(c.name)} ${baht(c.amtS)}</button>`).join('')}</div></div>` : '';
  const brk = b.mine.map(m => {
    const what = m.byMe ? `${esc(m.name)} <span class="lbl">ฉันจ่ายแทน</span>` : 'ของฉัน';
    if (m === own) return `<div style="align-items:center"><span>${what}</span><span class="step"><button type="button" id="uDec" aria-label="ลดชั่วโมง">−</button><span class="num">${view.uDraft} ${esc(b.unit)}</span><button type="button" id="uInc" aria-label="เพิ่มชั่วโมง">+</button></span><span class="num">${baht(m.amtS)}</span></div>`;
    const det = m.units ? ' · ' + m.units + ' ' + esc(b.unit) : m.items && m.items.length ? ' · ' + esc(m.items.join(', ')) : '';
    return `<div><span>${what}${det}</span><span class="num">${baht(m.amtS)}</span></div>`;
  }).join('');
  // 💸 จ่ายมาแล้วบางส่วน (สลิปขาด) / 🐷 หักจากเงินที่โอนเกินบิลก่อน · 🪙 โอนเกิน
  const partLn = st === 'wait' && b.partS ? [b.creditS ? `<div><span>🐷 หักเงินที่โอนเกินครั้งก่อน</span><span class="num">−${baht(b.creditS)}</span></div>` : '', b.partS - (b.creditS || 0) > 0 ? `<div><span>💸 จ่ายมาแล้ว</span><span class="num">−${baht(b.partS - (b.creditS || 0))}</span></div>` : ''].join('') : '';
  const ov = b.over, ovLn = ov && st !== 'wait' ? `<div class="sec" style="padding:12px 14px;display:flex;flex-direction:column;gap:8px;text-align:left;align-self:stretch"><b>🪙 โอนเกินมา ${baht(ov.s)}</b>${
    ov.st === 'ask' ? `<div class="lbl">เป็นเงินของคุณ เลือกได้เลย</div><button type="button" class="btn sm ink" data-ovp="refund">💸 ขอเงินคืน ${baht(ov.s)}</button><div class="row2"><button type="button" class="btn sm" data-ovp="keep">🐷 เก็บไว้หักบิลหน้า</button><button type="button" class="btn sm" data-ovp="gift">🎁 ไม่ต้องคืน</button></div>`
    : ov.st === 'keep' ? `<div class="lbl">🐷 เก็บไว้กับ ${esc(b.payer)} หักบิลหน้าให้เอง${ov.creditS ? ' · เหลือ ' + baht(ov.creditS) : ' · หักครบแล้ว'}</div>${ov.creditS ? `<button type="button" class="btn sm" data-ovp="refund">เปลี่ยนเป็นขอเงินคืน ${baht(Math.min(ov.creditS, ov.s))}</button>` : ''}`
    : ov.st === 'gift' ? `<div class="lbl">🎁 ไม่ต้องคืน ใจดีสุดๆ</div>`
    : ov.rst === 'ok' ? `<div class="lbl">✅ ได้เงินคืน ${baht(ov.rs)} แล้ว</div>`
    : ov.rst === 'told' ? `<div class="lbl">${esc(b.payer)} แจ้งว่าโอนคืน ${baht(ov.rs)} แล้ว เช็กบัญชีแล้วกดยืนยัน</div><button type="button" class="btn sm ink" data-ovp="got">ได้เงินคืนแล้ว</button>`
    : `<div class="lbl">💸 ขอคืนแล้ว รอ ${esc(b.payer)} โอนคืน ${baht(ov.rs)}</div>`}</div>` : '';
  const uNote = own ? `<div class="lbl" style="text-align:center">${view.uDraft !== own.units ? `<button class="btn sm ink" type="button" id="uSave">อัปเดตเป็น ${view.uDraft} ${esc(b.unit)}</button>` : `มาน้อยกว่านี้/นานกว่านี้? กด − + แก้ชั่วโมงของคุณได้ จนกว่าจะมีคนจ่าย`}</div>` : '';
  let qr = '', qrNote = '', noWay = false, how = '';
  payCanvas = null; payQrImg = "";
  const cash = view.method === 'cash';
  if (st === 'wait' && cash) qrNote = 'ยื่นเงินสดให้ ' + esc(b.payer) + ' แล้วกด ฉันจ่ายแล้ว · ' + esc(b.payer) + ' จะกดยืนยันว่าได้รับ';
  else if (st === 'wait') {
    const text = pay.qr ? emvAmount(pay.qr, due) : pay.pp ? ppPayload(pay.pp, due) : '';
    if (text) {
      try { payCanvas = qrCanvas(text, 'จ่าย ' + baht(due), b.title); qr = `<img alt="QR จ่าย ${baht(due)} ให้ ${esc(b.payer)}" src="${payCanvas.toDataURL('image/png')}">`; qrNote = (pay.qr ? 'QR ของ ' : 'พร้อมเพย์ของ ') + esc(b.payer) + ' · ใส่ยอด ' + baht(due) + ' ให้แล้ว'; } catch (e) {}
    } else if (pay.qrImg) { qr = '<div id="qrImg"><div class="spin" role="status" aria-label="กำลังโหลด QR"></div></div>'; qrNote = 'QR ของ ' + esc(b.payer) + ' · ตอนโอนพิมพ์ยอด ' + baht(due) + ' เอง'; }
    else if (!pay.bank) qrNote = esc(b.payer) + ' ยังไม่ได้ตั้ง QR พร้อมเพย์ หรือเลขบัญชี แตะขอได้เลย หรือถ้าโอนแล้วแนบสลิปได้';
    noWay = !text && !pay.qrImg && !pay.bank;
  }
  // 🔰 คนที่ยังไม่เคยจ่ายในเว็บนี้ = บอก 3 ขั้น (อยู่ในเครื่องเดียวกัน สแกนจอตัวเองไม่ได้)
  try { if (st === 'wait' && !cash && (qr || pay.bank) && !localStorage.getItem('hk:paidOnce')) how = `<ol class="how3" aria-label="วิธีจ่าย">${(qr ? ['บันทึกรูป QR', 'เลือกรูปนี้ในแอปธนาคาร', 'กลับมาแนบสลิป'] : ['คัดลอกเลขบัญชี', 'โอนในแอปธนาคาร', 'กลับมาแนบสลิป']).map((x, i) => `<li><b>${i + 1}</b>${x}</li>`).join('')}</ol>`; } catch (e) {}
  // 🏦 บัญชีแบบแถวเดียว (v213 · หน้าจ่ายจบในจอเดียว)
  const bankCard = st === 'wait' && !cash && pay.bank ? `<div class="sec bankrow">
      <div class="lbl">${qr ? 'หรือโอนเข้าบัญชี' : 'โอนเข้าบัญชี'}</div>
      <div style="display:flex;align-items:center;gap:10px">${bankBadge(pay.bank.code, 36)}<div style="flex:1;min-width:0"><div class="h num" style="font-size:17px;font-weight:700;letter-spacing:.3px">${esc(fmtAcct(pay.bank.acct))}</div><div class="lbl" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(pay.bank.name)}${pay.bank.holder ? ' · ' + esc(pay.bank.holder) : ''}</div></div>
        <button class="btn sm" type="button" id="cpAcct">คัดลอก</button></div>
      <button class="lnk" type="button" id="cpAmt" style="align-self:flex-start;padding:0;min-height:32px">คัดลอกยอด ${baht(due)}</button>
    </div>` : '';
  const others = (b.others || []).map(o => `<div class="item" style="padding:8px 14px"><div class="mid">${esc(o.name)}</div><span class="pill ${o.st === 'wait' ? 'warn' : 'ok'}">${o.st === 'wait' ? 'ยังไม่จ่าย' : o.st === 'ok' ? 'ได้รับแล้ว' : 'จ่ายแล้ว'}</span></div>`).join('');
  $('#app').innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px"><div class="lbl">${esc([b.title, b.group].filter(Boolean).join(' · '))}${b.full ? '' : ' · เห็นเฉพาะยอดของคุณ'}</div></div>
    ${st === 'wait' && (b.mine || []).some(r => r.rej) ? `<div class="err" role="status">↩ ${esc(b.payer)} แจ้งว่า${esc(REJ_TXT[(b.mine.find(r => r.rej) || {}).rej] || 'การจ่ายไม่ผ่าน')} · ลองเช็กการโอนอีกครั้ง แล้วแจ้งจ่ายใหม่ (ถ้าโอนแล้วจริง แนบสลิปตัวจริงหรือคุยกับ ${esc(b.payer)})</div>` : ''}
    ${madBanner(b, st)}
    ${st === 'told' && (b.mine || b.rows || []).some(r => r.nameMiss) ? `<div class="sec item" role="note" style="gap:10px;flex-wrap:wrap"><div class="mid" style="flex:1 1 200px"><div class="nm">🧾 แมวยังไม่ติ๊กให้ เพราะชื่อผู้โอนในสลิปไม่ตรงกับชื่อของคุณ</div><div class="lbl">แมวอ่านชื่อในสลิปได้ว่า <b>${esc(((b.mine || b.rows || []).find(r => r.myFrom) || {}).myFrom || '')}</b> · ใส่ชื่อจริงตามบัญชีของคุณ แล้วกดตรวจใหม่ (หรือรอ ${esc(b.payer)} กดยืนยันเอง)</div></div><div class="row2" style="flex:1 1 100%"><button type="button" class="btn sm" id="goSnd" style="min-height:44px">ใส่/แก้ชื่อจริง</button><button type="button" class="btn sm ink" id="reChk" style="min-height:44px">🔄 ให้แมวตรวจใหม่</button></div></div>` : ''}
    ${whyBox(b, st)}
    ${st === 'wait' && b.net ? `<div class="sec item" role="note" style="gap:10px"><div class="mid"><div class="nm">🔁 มีบิลที่ ${esc(b.payer)} ค้างคุณ ${baht(b.net.theyOweS)}</div><div class="lbl">${b.net.netS > 0 ? 'หักกันแล้วโอนแค่ ' + baht(b.net.netS) + ' ได้ (ปิดทุกบิลกับ ' + esc(b.payer) + ' พร้อมกัน)' : b.net.netS < 0 ? 'หักกันแล้วคุณไม่ต้องโอน · ' + esc(b.payer) + ' โอนให้คุณ ' + baht(-b.net.netS) : 'หักกันแล้วพอดี ไม่ต้องโอนสักบาท'}</div></div><button type="button" class="btn sm ink" id="goNet" style="min-height:44px">ไปหน้ารวมยอด</button></div>` : ''}
    <div class="sec qrbox">
      ${st !== 'wait' ? '<img src="jod-cheer.png?v=261" alt="" style="width:88px;height:88px;image-rendering:auto">' : ''}
      ${st === 'wait' ? `<div class="tabs" role="group" aria-label="ช่องทางจ่าย" style="align-self:stretch;margin-bottom:10px"><button type="button" class="tab" data-m="transfer" aria-pressed="${!cash}">โอน / สแกน QR</button><button type="button" class="tab" data-m="cash" aria-pressed="${cash}">เงินสด</button></div>` : ''}
      <div class="lbl pay-to">${st === 'wait' ? 'ต้องจ่ายให้ ' + avatar(b.payer) + '<b>' + esc(b.payer) + '</b>' : st === 'told' ? (b.mine.some(m => m.via === 'cash') ? 'แจ้งจ่ายเงินสดแล้ว' : 'แจ้งจ่ายแล้ว') + ' รอ ' + esc(b.payer) + ' ยืนยัน' : esc(b.payer) + ' ได้รับเงินแล้ว'}</div>
      <div class="due">${baht(st === 'wait' ? due : b.sumS)}</div>
      ${st === 'wait' && !own && !brkCov && !partLn && b.mine.length === 1 && !b.mine[0].byMe && !b.mine[0].units && !(b.mine[0].items || []).length ? '' : `<div class="brk">${brk}${st === 'wait' ? brkCov + partLn : ''}</div>`}${st === 'wait' && b.partS ? '<div class="lbl" style="text-align:center">ยังขาดอีก ' + baht(due) + ' · โอนส่วนที่ขาดแล้วแนบสลิปได้เลย</div>' : ''}${ovLn}
      ${uNote}
      ${qr ? `<div style="margin-top:10px">${qr}</div>${payCanvas ? `<button class="btn sm" type="button" id="saveQr" style="align-self:center;margin-top:8px">${ICO(IC.qr, 16)}บันทึกรูป QR</button>` : ''}${!payCanvas && pay.qrImg ? `<button class="btn sm ink" type="button" id="cpAmt2" style="align-self:center;margin-top:8px">คัดลอกยอด ${baht(due)} ไว้ใส่ตอนโอน</button>` : ''}` : ''}
      ${qrNote && !(how && payCanvas) ? `<div class="lbl" style="text-align:center">${qrNote}</div>` : ''}
      ${noWay ? `<button class="btn ink" type="button" id="askWay" style="margin-top:10px">ขอช่องทางโอนจาก ${esc(b.payer)}</button>` : ''}
      ${how}
    </div>
    ${bankCard}
    ${st === 'wait' ? covBox : ''}
    ${st === 'told' && !b.mine.some(m => m.via === 'cash') ? `<button class="btn" type="button" id="slip2">ส่งสลิปให้แมวกวักตรวจ</button>` : ''}
    ${st === 'wait' && !(b.mine || []).some(m => m.defer && m.defer >= todayTH()) ? `<button type="button" class="btn ghost" id="defer">${ICO(IC.clock, 18)}ขอเลื่อนจ่าย</button>` : ''}
    ${st === 'told' ? '<button type="button" class="lnk" id="unpaid" style="align-self:center">ยังไม่ได้จ่าย? ยกเลิกการแจ้งจ่าย</button>' : ''}
    <div class="sec-t">รายละเอียดบิล</div>   <!-- ยอด+QR ขึ้นก่อน รายละเอียดตามหลัง -->
    ${partsView(b)}
    ${fullView(b)}
    ${b.rcpt ? '<button type="button" class="lnk" id="seeRc" style="align-self:flex-start;padding:0">🧾 ดูรูปใบเสร็จ</button>' : ''}
    ${others && !b.full ? `<div class="sec list"><div class="sec-h">คนอื่นในบิล</div>${others}</div>` : ''}`;
  document.querySelectorAll('#app [data-cov]').forEach(x => x.onclick = () => { const k = x.dataset.cov, i = view.cov.indexOf(k); if (i > -1) view.cov.splice(i, 1); else view.cov.push(k); drawPay(); });
  const dfb = $('#defer'); if (dfb) dfb.onclick = () => askDefer(b);
  const ub = $('#unpaid'); if (ub) ub.onclick = async () => {   // ↩️ กดฉันจ่ายแล้วผิด
    if (!(await askOk('ยกเลิกการแจ้งจ่าย ' + b.title + '? ' + b.payer + ' จะเห็นว่ายังไม่ได้จ่าย'))) return;
    try { const d = await call('hk_paid', { b: b.id, undo: true, inChat: inChat() }); if (d.msg) postToChat(d.msg).catch(() => {}); view.bill = d.bill; toast('ยกเลิกการแจ้งจ่ายแล้ว'); loadHome().catch(() => {}); drawPay(); } catch (e) { toast(e.message); }
  };
  const rck = $('#reChk'); if (rck) rck.onclick = async () => {   // 🔄 ตรวจชื่อในสลิปใหม่ (หลังแก้ชื่อ)
    busy(rck, true);
    try {
      const d = await call('hk_recheck', { b: view.bill.id, inChat: inChat() });
      (d.rechk || []).forEach(x => { if (x.msg) postToChat(x.msg).catch(() => {}); });
      const okN = (d.rechk || []).filter(x => x.ok).length;
      if (d.bill) view.bill = d.bill;
      if (okN) { toast('✓ แมวตรวจผ่านแล้ว ติ๊กจ่ายให้ ' + okN + ' บิล'); fxBurst(document.body, 16); loadHome().catch(() => {}); }
      else await uiAlert('ชื่อยังไม่ตรงครับ\nชื่อที่แมวรู้จักของคุณ: ' + ((d.names || []).join(', ') || '(ยังไม่มี)') + '\nใส่ชื่อให้ตรงกับในสลิป (ชื่อจริงตามบัญชีธนาคาร) แล้วกดตรวจใหม่');
      drawPay();
    } catch (e) { toast(e.message); busy(rck, false); }
  };
  const gsn = $('#goSnd'); if (gsn) gsn.onclick = () => nameForm();
  document.querySelectorAll('#app [data-why-re]').forEach(x => x.onclick = () => { const s2 = $('#slip2'); if (s2) s2.click(); });
  document.querySelectorAll('#app [data-why-name]').forEach(x => x.onclick = () => nameForm());
  const mb = $('#moreBtn'); if (mb) mb.onclick = () => { view.more = !view.more; const y = scrollY; drawPay(); scrollTo(0, y); };
  if (st === 'wait') {
    // 📎 โอนเสร็จ = แนบสลิปปุ่มเดียว ส่งให้แมวตรวจทันที (ไม่ต้องกดซ้ำ) · ไม่มีสลิปค่อยกดว่าจ่ายแล้ว
    foot(cash ? `<button class="btn ink" type="button" id="paid">ฉันจ่ายเงินสดแล้ว</button>`
      : `<button class="btn ink" type="button" id="slip">${ICO(IC.slip, 18)}โอนแล้ว · แนบสลิป</button><button class="lnk" type="button" id="paid" style="display:grid;place-items:center;margin:0 auto -6px;padding:0 12px;min-height:44px">ไม่มีสลิป? กดว่าจ่ายแล้ว</button>`);
    $('#paid').onclick = async () => { if ((await askOk('แจ้ง ' + (b.payer || 'คนจ่ายก่อน') + ' ว่าจ่าย ' + baht(due) + (cash ? ' เป็นเงินสด' : '') + ' แล้ว?' + (cash || slipData ? '' : '\n(แนบสลิปด้วยได้ ระบบตรวจให้อัตโนมัติ)')))) markPaid(); };
    $('#app').querySelectorAll('[data-m]').forEach(t => t.onclick = () => { view.method = t.dataset.m; drawPay(); });
    const gn = $('#goNet'); if (gn) gn.onclick = async () => {   // 🔁 ไปหน้ารวมยอดกับคนจ่ายก่อน (ดึงหน้าแรกใหม่ถ้ายังไม่มีข้อมูล)
      const find = () => (home && home.net || []).find(x => x.uid === b.net.uid);
      let x = find();
      if (!x) { gn.disabled = true; try { await loadHome(); x = find(); } catch (e) { toast(e.message); } gn.disabled = false; }
      if (x) show({ name: 'net', x: x }); else toast('เปิดหน้ารวมยอดจากหน้าแรกของกลุ่มได้เลย');
    };
    const aw = $('#askWay'); if (aw) aw.onclick = async () => {   // 💬 ขอเลขบัญชี: ส่งข้อความในนามตัวเองในกลุ่ม (ฟรี) · ไม่ได้อยู่ในแชท = คัดลอกให้
      const text = b.payer + ' ช่วยใส่บัญชีหรือ QR รับเงินหน่อย จะโอนค่า ' + b.title + ' ให้\nhttps://liff.line.me/' + LIFF_ID + '?g=' + encodeURIComponent(G);
      if (!inChat()) return copyText(text, 'คัดลอกข้อความแล้ว วางส่งให้ ' + b.payer + ' ได้เลย');
      if (!(await askOk('ส่งข้อความนี้ในกลุ่ม?\n\n' + text.split('\n')[0], { ok: 'ส่ง' }))) return;
      if (await postToChat({ type: 'text', text })) { aw.disabled = true; aw.textContent = '✓ ส่งแล้ว'; toast('ส่งแล้ว ' + b.payer + ' ใส่บัญชีเมื่อไหร่ เปิดการ์ดบิลนี้อีกครั้งได้เลย'); } else copyText(text, 'คัดลอกข้อความแล้ว วางส่งในกลุ่มได้เลย');
    };
    const sl = $('#slip'); if (sl) sl.onclick = attachSlip;
    // 🧾 ยังไม่ได้ใส่ชื่อบัญชีที่ใช้โอน + ชื่อ LINE ดูไม่เหมือนชื่อจริง = ชวนใส่ (แมวจะติ๊กสลิปให้ได้เอง)
    if (!cash && home.me && !(home.me.snd || []).length && !(() => { try { return localStorage.getItem('hk:sndAsk'); } catch (e) { return 1; } })() && sl) {
      const tip = document.createElement('button'); tip.type = 'button'; tip.className = 'lnk'; tip.style.cssText = 'display:block;margin:8px auto 0;min-height:44px';
      tip.textContent = '🧾 ใส่ชื่อบัญชีที่ใช้โอน ให้แมวยืนยันสลิปได้ทันที';
      tip.onclick = () => { try { localStorage.setItem('hk:sndAsk', '1'); } catch (e) {} nameForm(); };
      const qb = $('#app .qrbox'); if (qb) qb.after(tip);
    }
    const sq = $('#saveQr'); if (sq) sq.onclick = saveQr;
    const ca = $('#cpAcct'); if (ca) ca.onclick = () => copyText(pay.bank.acct, 'คัดลอกเลขบัญชีแล้ว');
    const cm = $('#cpAmt'); if (cm) cm.onclick = () => copyText(plain(due), 'คัดลอกยอดแล้ว');
    const cm2 = $('#cpAmt2'); if (cm2) cm2.onclick = () => copyText(plain(due), 'คัดลอกยอดแล้ว · วางตอนโอนในแอปธนาคาร');
    if (!cash && pay.qrImg && !pay.qr && !pay.pp) loadQrImg();
  }
  $('#app').querySelectorAll('[data-ovp]').forEach(x => x.onclick = () => overAct(b, 'r:me', x.dataset.ovp, drawPay));
  const sr = $('#seeRc'); if (sr) sr.onclick = () => showRcpt(b);
  const s2 = $('#slip2');
  if (s2) s2.onclick = async () => { try { if (!(await aiGate(true))) return; } catch (e) { return toast(e.message); } await attachSlip(); if (slipData) markPaid(s2); };
  if (own) {
    $('#uDec').onclick = () => { view.uDraft = Math.max(0.5, view.uDraft - 0.5); drawPay(); };
    $('#uInc').onclick = () => { view.uDraft = Math.min(24, view.uDraft + 0.5); drawPay(); };
    const us = $('#uSave');
    if (us) us.onclick = async () => {
      busy(us, true);
      try { const d = await call('hk_units', { b: b.id, units: view.uDraft, inChat: inChat() }); if (d.msg) postToChat(d.msg).catch(() => {}); view.bill = d.bill; view.uDraft = null; toast('อัปเดตชั่วโมงแล้ว ยอดของทุกคนคำนวณใหม่'); drawPay(); }
      catch (e) { toast(e.message); busy(us, false); }
    };
  }
}
async function showRcpt(b) {
  dlg('<div class="spin" role="status" aria-label="กำลังโหลดรูปใบเสร็จ"></div>');
  try {
    const d = await call('hk_rcptimg', { b: b.id });
    dlg(`<img class="photo" alt="รูปใบเสร็จ ${esc(b.title)}" src="data:image/jpeg;base64,${d.data}" style="width:100%;border-radius:10px"><button class="btn" type="button" id="rcClose" style="margin-top:10px">ปิด</button>`, d2 => { d2.querySelector('#rcClose').onclick = () => d2.close(); });
  } catch (e) { $('#dlg').close(); toast(e.message); }
}
async function loadQrImg() {
  try { const d = await call('hk_qrimg', { b: view.bill.id }); const el = $('#qrImg'); if (el) { payQrImg = 'data:image/jpeg;base64,' + d.data; el.innerHTML = `<img class="photo" alt="QR รับเงินของ ${esc(view.bill.payer)}" src="${payQrImg}"><button class="btn" type="button" id="saveQrImg" style="margin-top:10px;width:100%;min-height:44px">${ICO(IC.qr, 18)}บันทึกรูป QR</button>`; const sb = $('#saveQrImg'); if (sb) sb.onclick = saveQr; } }
  catch (e) { const el = $('#qrImg'); if (el) el.textContent = e.message; }
}
let payQrImg = '';   // 🖼 QR ที่คนจ่ายก่อนอัปเป็นรูป (ไม่ใช่ QR ที่แมวสร้างจากพร้อมเพย์) · บันทึก/แชร์ได้เหมือนกัน (เจ้าของแจ้ง 21 ธ.ค. 2569)
function saveQr() {
  if (!payCanvas && payQrImg) { fetch(payQrImg).then(r => r.blob()).then(b => qrOut(b, 'jpg')); return; }
  payCanvas.toBlob(blob => qrOut(blob, 'png'));
}
async function qrOut(blob, ext) {
  {
    const file = new File([blob], 'qr-' + plain(view.bill ? view.bill.dueS : view.x ? view.x.netS : 0) + '.' + ext, { type: ext === 'jpg' ? 'image/jpeg' : 'image/png' });
    try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file] }); return; } } catch (e) { if (e.name === 'AbortError') return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    toast('ถ้าบันทึกไม่ได้ ให้กดค้างที่รูป QR แล้วเลือกบันทึกรูป');
  }
}
let slipData = '';
async function attachSlip() {
  const f = await pickFile();
  if (!f) return;
  slipData = await shrink(f, 1200, 0.8);
  const sb = $('#footIn #slip'); if (sb && !$('#foot').classList.contains('hide')) return markPaid(sb);   // แนบแล้วส่งเลย แมวตรวจให้ทันที
}
async function markPaid(b2) {
  const btn = b2 && b2.nodeType ? b2 : $('#paid'); busy(btn, true);
  try {
    const cash = view.method === 'cash';
    if (!cash && slipData) await aiGate();   // 🤝 ไม่อนุญาต = ส่งสลิปให้คนจ่ายก่อนยืนยันเอง
    const d = await call('hk_paid', { b: view.bill.id, slip: cash ? '' : slipData || '', via: cash ? 'cash' : 'transfer', inChat: inChat(), for: (view.covBill === view.bill.id && view.cov) || [] });
    view.cov = []; if (!cash) try { localStorage.setItem('hk:paidOnce', '1'); } catch (e) {}
    try { const kk = 'hk:why:' + view.bill.id; if (d.why && !d.auto && !d.part && !d.over) localStorage.setItem(kk, JSON.stringify({ w: String(d.why).slice(0, 200), at: Date.now() })); else localStorage.removeItem(kk); } catch (e) {}   // 🧭 เก็บเหตุผลที่สลิปไม่ผ่าน ไว้บอกว่าต้องทำอะไรต่อ
    slipData = '';
    if (window.MKCat) MKCat.ding(!!d.auto);
    fxBurst(btn, 18);
    view.bill = d.bill;
    if (d.msg || d.text) await postToChat(d.msg || { type: 'text', text: d.text });
    podiumOut(d, d.bill && d.bill.id);   // 🏆 ครบทุกคน = การ์ดโพเดียมส่งต่อท้าย
    toast(d.part ? '💸 ' + d.why + ' · โอนส่วนที่ขาดแล้วแนบสลิปมาได้เลย' : d.over ? 'จ่ายครบแล้ว 🪙 โอนเกินมา ' + baht(d.over) + ' เลือกได้เลยว่าจะขอคืน เก็บไว้หักบิลหน้า หรือไม่ต้องคืน' : d.auto ? 'แมวกวักตรวจสลิปละเอียดแล้ว ติ๊กจ่ายให้เรียบร้อย' : /ไม่ได้ให้ AI/.test(d.why || '') ? 'ส่งสลิปให้ ' + view.bill.payer + ' แล้ว รอยืนยัน' : d.why ? d.why + ' · แจ้ง ' + view.bill.payer + ' ให้ยืนยันแทน' : 'แจ้ง ' + view.bill.payer + ' แล้ว');
    loadHome().catch(() => {});
    drawPay();
    if (d.ticket) setTimeout(() => toast('🎟 ได้ตั๋วสุ่มการ์ดแมว · ไปหมุนได้ในแอปแมวกวัก', { low: true }), 2800);   // 🎁 กิจกรรมย้ายไปอยู่ในแอป (10 ธ.ค. 2569) · เว็บได้ตั๋วเหมือนเดิม
  } catch (e) { toast(e.message); busy(btn, false); }
}

/* ===================== 🎁 กิจกรรม → ย้ายไปอยู่ในแอป (เจ้าของตัดสิน 10 ธ.ค. 2569) =====================
   เว็บทำหน้าที่หารในกลุ่มอย่างเดียว · ตั๋วยังได้จากเว็บเหมือนเดิม (จ่ายบิล · เจอของ 1%) แต่หมุน/สะสมการ์ด/ภารกิจ/ฉายา/เช็กอิน อยู่ใน activity.html
   ลิงก์เก่า ?act=1 และการ์ด LINE เดิม = หน้าบอกทาง + ปุ่มเปิดในแอป */
const APP_BASE = location.origin + location.pathname.replace(/hk\.html$/, '');
function openApp(page) { const u = APP_BASE + (page || 'money.html'); if (LIFF && liff.openWindow) liff.openWindow({ url: u, external: true }); else location.href = u; }
function drawAct() {
  $('#ttl').textContent = 'กิจกรรม';
  $('#app').innerHTML = `<div class="sec moved" style="padding:16px 16px 18px">${window.MKCat ? '<div style="display:flex;justify-content:center">' + MKCat.html('wave', { small: true, calm: true, say: 'ไปหมุนการ์ดในแอปกัน' }) + '</div>' : ''}
    <h2 style="font-size:19px;margin:6px 0 4px;text-align:center">กิจกรรมย้ายไปอยู่ในแอปแล้ว</h2>
    <p class="lbl" style="text-align:center;margin:0 0 14px">การ์ดแมว ตั๋ว ภารกิจ และฉายาของคุณอยู่ครบ เข้าแอปด้วย LINE บัญชีเดิมก็เจอเลย</p>
    <button class="btn ink" type="button" id="mvApp" style="width:100%">${ICO(IC.gift, 18)}เปิดกิจกรรมในแอป</button>
    <button class="btn" type="button" id="mvHome" style="width:100%;margin-top:8px">กลับหน้าหารกัน</button></div>`;
  $('#mvApp').onclick = () => openApp('activity.html');
  $('#mvHome').onclick = () => { const u = new URL(location.href); u.searchParams.delete('act'); history.replaceState(null, '', u.href); show('home', true); };
}
/* 🍀 เจอของ 1% ในหน้ารอโหลด = ได้ตั๋ว (ถี่ผิดปกติ = แมวตำรวจ) · ไม่มีเช็กอินรายวันในเว็บแล้ว (อยู่ในแอป) */
function gachaBoot() {
  document.addEventListener('mk:lucky', async () => {
    let r; try { r = await call('hk_gacha', { op: 'lucky' }); } catch (e) { return; }
    const x = r && r.ok && r.lucky;
    if (!x) return;
    if (x.suspect && window.MKCat && MKCat.police) MKCat.police(x.msg); else if (x.msg) toast(x.msg + ' · ใช้ตั๋วได้ในแอปแมวกวัก');
  });
}

document.addEventListener('click', e => { if (e.target && e.target.id === 'needAcct') nameForm(); });
/* ===================== ชื่อ + ช่องทางรับเงิน ===================== */
/* 👤 ชื่อและการรับเงิน (v261): เมนูหัวข้อ → แตะเข้าไปแก้ทีละเรื่อง (เดิมแผ่นยาวแผ่นเดียว) · ทุกหัวข้ออยู่ในแผ่นเดียวกัน ซ่อน/โชว์ด้วย data-mp · กลับ = วาดใหม่ ทิ้งที่ยังไม่บันทึก */
function openMe(at) {
  if (!home) { toast('รอโหลดข้อมูลก่อนนะ'); return; }
  const m = home.me;
  const cur = m.qr ? 'QR รับเงิน (ใส่ยอดให้เพื่อนได้)' : m.qrImg ? 'รูป QR (เพื่อนต้องพิมพ์ยอดเอง)' : m.ppSet ? 'พร้อมเพย์ ' + m.pp : 'ยังไม่ได้ตั้ง';
  let pick = m.bank ? m.bank.code : '';
  const mi = (k, ic, t, v, warn) => `<button type="button" class="me-r" data-go="${k}"><span aria-hidden="true">${ic}</span><b>${t}</b><i${warn ? ' class="w"' : ''}>${esc(v)}</i><u aria-hidden="true">›</u></button>`;
  const noPay = !m.qr && !m.qrImg && !m.ppSet && !m.bank, both = (m.qr || m.ppSet || m.qrImg) && m.bank;
  dlg(`<div class="me-h"><button type="button" class="ib" id="mBack" aria-label="กลับ" hidden>‹</button><h1 style="font-size:18px" id="mTtl">ฉัน</h1><button type="button" class="ib" id="mX" aria-label="ปิด">✕</button></div>
    <nav id="mMenu">
      <div class="me-g">${mi('name', '🙂', 'ชื่อที่เพื่อนเห็น', m.nick || m.name || 'ยังไม่ได้ตั้ง')}</div>
      <div class="sec-h" style="padding:12px 4px 4px">รับเงิน</div>
      <div class="me-g">${mi('qr', '🔳', 'QR หรือพร้อมเพย์', m.qr || m.qrImg ? 'มี QR แล้ว' : m.ppSet ? m.pp : 'เพิ่ม', noPay)}${mi('bank', '🏦', 'บัญชีธนาคาร', m.bank ? m.bank.name : 'เพิ่ม', noPay)}${both ? mi('show', '👁', 'ให้เพื่อนเห็นช่องทางไหน', (m.hide || [])[0] === 'bank' ? 'QR' : (m.hide || [])[0] === 'qr' ? 'บัญชี' : 'ทั้งสองแบบ') : ''}</div>
      <div class="sec-h" style="padding:12px 4px 4px">สลิป</div>
      <div class="me-g">${mi('snd', '🧾', 'ชื่อจริงในสลิปของฉัน', (m.snd || []).filter(Boolean)[0] || 'เพิ่ม')}${mi('man', '✅', 'เมื่อเพื่อนส่งสลิปมา', m.man ? 'ฉันยืนยันเอง' : 'แมวตรวจให้')}${m.ai === 'own' ? '' : mi('ai', '✨', 'ให้ AI อ่านรูปที่ฉันส่ง', m.ai === '1' ? 'อนุญาต' : 'ปิด')}</div>
      <div class="sec-h" style="padding:12px 4px 4px">ทั่วไป</div>
      <div class="me-g">${mi('theme', '🌓', 'หน้าตาเว็บ', { auto: 'ตามเครื่อง', light: 'สว่าง', dark: 'มืด' }[hkTheme()] || 'ตามเครื่อง')}</div>
    </nav>
    <section data-mp="name" hidden>    <label class="field"><span class="lbl">ชื่อที่เพื่อนเห็น (ชื่อ LINE: ${esc(m.name || '-')})</span><input id="mNick" type="text" maxlength="30" value="${esc(m.nick)}" placeholder="${esc(m.name || 'ชื่อเล่น')}"></label>
    <div class="lbl">ถ้าเพื่อนเคยใส่ชื่อนี้เป็น "คนนอกกลุ่ม" ไว้ ยอดนั้นจะย้ายมาเป็นของบัญชีนี้</div>
    </section><section data-mp="qr" hidden><div class="sec-h" style="padding:6px 0 0;font-weight:600;color:var(--ink)"><span class="lbl" style="font-weight:400">ตอนนี้: ${esc(cur)}</span></div>
    <button class="btn" type="button" id="mQr">อัปรูป QR รับเงิน (จากแอปธนาคาร)</button>
    <label class="field"><span class="lbl">หรือใส่พร้อมเพย์ (เบอร์ 10 หลัก / เลข 13 หลัก)</span><input id="mPp" type="text" inputmode="numeric" placeholder="08xxxxxxxx"></label>
    </section><section data-mp="bank" hidden><div class="lbl">มีพร้อมกับ QR ได้ เพื่อนเลือกจ่ายทางที่สะดวก</div>
    <div role="group" aria-label="เลือกธนาคาร" id="mBanks" style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px">${BANKS.map((b, i) => `<button type="button" class="chip" data-bank="${b[0]}" aria-pressed="${pick === b[0]}" data-more="${i >= 7 ? 1 : ''}" style="display:${i >= 7 && BANKS.findIndex(x => x[0] === pick) < 7 ? 'none' : 'flex'};flex-direction:column;align-items:center;gap:4px;padding:8px 2px;border-radius:12px;text-align:center">${bankBadge(b[0], 30)}<span style="font-size:11px;line-height:1.2;overflow-wrap:anywhere">${esc(b[1])}</span></button>`).join('')}${BANKS.findIndex(x => x[0] === pick) < 7 ? `<button type="button" class="chip" id="mBankMore" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:8px 2px;border-radius:12px;font-size:12px">⋯<span style="font-size:11px">ธนาคารอื่น</span></button>` : ''}</div>
    <label class="field"><span class="lbl">เลขบัญชี</span><input id="mAcct" class="num" type="text" inputmode="numeric" placeholder="xxx-x-xxxxx-x" value="${esc(m.bank ? fmtAcct(m.bank.acct) : '')}"></label>
    <label class="field"><span class="lbl">ชื่อบัญชีที่รับเงิน (ให้เพื่อนเช็กก่อนโอน + แมวกวักใช้ตรวจสลิป)</span><input id="mHolder" type="text" maxlength="60" placeholder="เช่น นาย ก. ใจดี" value="${esc(m.holder || (m.bank ? m.bank.holder : ''))}"></label>
    ${m.bank ? '<button class="lnk" type="button" id="mNoBank" style="align-self:flex-start">ลบบัญชีธนาคาร</button>' : ''}
    </section><section data-mp="snd" hidden>${(() => { const sp = t => { const i = String(t || '').indexOf(' '); return i < 0 ? [t || '', ''] : [t.slice(0, i), t.slice(i + 1)]; }, th = sp((m.snd || [])[0]), en = sp((m.snd || [])[1]), ro = m.sndNext ? 'readonly' : '';
      const f = (id, lab, v, ph, im) => `<label class="field" style="flex:1;min-width:0"><span class="lbl">${lab}</span><input id="${id}" type="text" maxlength="30" ${im} placeholder="${ph}" value="${esc(v)}" ${ro}></label>`;
      return `<div class="lbl">ชื่อจริงตามสลิป ให้แมวติ๊กสลิปของฉันได้เอง · เปลี่ยนได้ 3 ครั้งใน 30 วัน</div>
      <div style="display:flex;gap:8px">${f('mThF', 'ชื่อ (ไทย)', th[0], 'ติณณภพ', 'lang="th"')}${f('mThL', 'นามสกุล (ไทย)', th[1], 'ใจดี', 'lang="th"')}</div>
      <div style="display:flex;gap:8px">${f('mEnF', 'ชื่อ (อังกฤษ)', en[0], 'Tinnapop', 'lang="en" autocapitalize="words"')}${f('mEnL', 'นามสกุล (อังกฤษ)', en[1], 'Jaidee', 'lang="en" autocapitalize="words"')}</div>
      ${m.sndNext ? `<div class="lbl">เปลี่ยนได้อีกครั้ง ${esc(m.sndNext)}</div>` : ''}
      ${(m.sndG || []).length ? sndLine({ uid: m.uid || '', sndG: m.sndG }, 'ฉัน (ในกลุ่มนี้)') : ''}`; })()}
    </section><section data-mp="show" hidden>${both ? `    <div role="radiogroup" aria-label="ช่องทางที่ให้เพื่อนเห็น" id="mShow" class="tabs">${[['', 'ทั้งสองแบบ'], ['bank', 'QR อย่างเดียว'], ['qr', 'บัญชีอย่างเดียว']].map(([k, l]) => `<button type="button" class="tab" role="radio" data-hide="${k}" aria-checked="${((m.hide || [])[0] || '') === k}" aria-pressed="${((m.hide || [])[0] || '') === k}">${l}</button>`).join('')}</div>
    <div class="lbl">ซ่อนแค่ในหน้าจ่ายของเพื่อน ข้อมูลยังเก็บไว้ · ต้องเหลืออย่างน้อย 1 ช่องทาง</div>` : ''}
    </section><section data-mp="man" hidden>
    <div role="radiogroup" aria-label="วิธียืนยันสลิป" id="mMan" style="display:grid;gap:6px">
      <button type="button" class="chip" role="radio" data-man="0" aria-checked="${!m.man}" aria-pressed="${!m.man}" style="text-align:left;padding:10px 12px;border-radius:12px">🤖 <b>ให้แมวตรวจให้</b><br><span class="lbl" style="color:inherit;opacity:.8">สลิปผ่านการตรวจละเอียด = ติ๊กจ่ายแล้วให้เลย (กด ✓ ยกเลิกได้)</span></button>
      <button type="button" class="chip" role="radio" data-man="1" aria-checked="${!!m.man}" aria-pressed="${!!m.man}" style="text-align:left;padding:10px 12px;border-radius:12px">✋ <b>ยืนยันเองทุกใบ</b><br><span class="lbl" style="color:inherit;opacity:.8">แมวยังอ่านสลิปให้ดูประกอบ แต่รอฉันกด ✓ ทุกครั้ง</span></button>
    </div>
    </section><section data-mp="ai" hidden>${m.ai === 'own' ? '' : `    <div class="tabs" role="radiogroup" aria-label="ให้ AI อ่านรูป" id="mAi">${[['1', 'อนุญาต'], ['0', 'ไม่ใช้ AI']].map(([k, l]) => `<button type="button" class="tab" role="radio" data-ai="${k}" aria-checked="${(m.ai === '1') === (k === '1')}" aria-pressed="${(m.ai === '1') === (k === '1')}">${l}</button>`).join('')}</div>
    <div class="lbl">รูปสลิปและใบเสร็จจะถูกส่งไปที่ Google Gemini เพื่ออ่านยอด วันที่ และชื่อ · <a href="privacy.html" style="color:inherit;display:inline-block;padding:12px 0">นโยบายความเป็นส่วนตัว</a></div>`}
    </section><section data-mp="theme" hidden><div class="lbl">จำไว้ในเครื่องนี้ เปลี่ยนแล้วใช้ได้ทันที</div>
    <div class="tabs" role="radiogroup" aria-label="หน้าตาเว็บ" id="mTheme">${[['auto', 'ตามเครื่อง'], ['light', '☀️ สว่าง'], ['dark', '🌙 มืด']].map(([k, l]) => `<button type="button" class="tab" role="radio" data-theme="${k}" aria-checked="${hkTheme() === k}" aria-pressed="${hkTheme() === k}">${l}</button>`).join('')}</div>
    </section><button class="btn ink" type="button" id="mOk" hidden>บันทึก</button>`, d => {
    const TT = { name: 'ชื่อที่เพื่อนเห็น', qr: 'QR หรือพร้อมเพย์', bank: 'บัญชีธนาคาร', show: 'ให้เพื่อนเห็นช่องทางไหน', snd: 'ชื่อจริงในสลิปของฉัน', man: 'เมื่อเพื่อนส่งสลิปมา', ai: 'ให้ AI อ่านรูปที่ฉันส่ง', theme: 'หน้าตาเว็บ' };
    const go = k => { $('#mMenu').hidden = true; $('#mTtl').textContent = TT[k]; $('#mBack').hidden = false; document.querySelectorAll('#dlgIn [data-mp]').forEach(x => { x.hidden = x.dataset.mp !== k; }); $('#mOk').hidden = k === 'theme'; d.scrollTop = 0; };
    document.querySelectorAll('#mMenu [data-go]').forEach(b => b.onclick = () => go(b.dataset.go));
    $('#mBack').onclick = () => openMe();
    if (at && TT[at]) go(at);
    document.querySelectorAll('#mTheme [data-theme]').forEach(b => b.onclick = () => { hkTheme(b.dataset.theme); document.querySelectorAll('#mTheme [data-theme]').forEach(x => { const on = x.dataset.theme === b.dataset.theme; x.setAttribute('aria-checked', on); x.setAttribute('aria-pressed', on); }); });
    $('#mX').onclick = () => d.close();
    let ai = null; document.querySelectorAll('#mAi [data-ai]').forEach(b => b.onclick = () => { ai = b.dataset.ai; document.querySelectorAll('#mAi [data-ai]').forEach(x => { const on = x === b; x.setAttribute('aria-checked', on); x.setAttribute('aria-pressed', on); }); });
    let man = !!m.man, hide = (m.hide || [])[0] || '';
    document.querySelectorAll('#mShow [data-hide]').forEach(b => b.onclick = () => { hide = b.dataset.hide; document.querySelectorAll('#mShow [data-hide]').forEach(x => { const on = x.dataset.hide === hide; x.setAttribute('aria-checked', on); x.setAttribute('aria-pressed', on); }); });
    document.querySelectorAll('#mMan [data-man]').forEach(b => b.onclick = () => { man = b.dataset.man === '1'; document.querySelectorAll('#mMan [data-man]').forEach(x => { const on = (x.dataset.man === '1') === man; x.setAttribute('aria-checked', on); x.setAttribute('aria-pressed', on); }); });
    const bm = $('#mBankMore'); if (bm) bm.onclick = () => { document.querySelectorAll('#mBanks [data-more="1"]').forEach(x => x.style.display = 'flex'); bm.remove(); };   // 🏦 v219 โชว์ 7 ธนาคารหลัก + ⋯
    document.querySelectorAll('#mBanks [data-bank]').forEach(b => b.onclick = () => { pick = b.dataset.bank; document.querySelectorAll('#mBanks [data-bank]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
    const nb = $('#mNoBank'); if (nb) nb.onclick = async () => { try { const res = await call('hk_me_set', { acct: '' }); home.me = res.me; d.close(); toast('ลบบัญชีธนาคารแล้ว'); draw(); } catch (e) { toast(e.message); } };
    $('#mQr').onclick = async () => {
      const f = await pickFile(); if (!f) return;
      $('#mQr').textContent = 'กำลังอ่าน QR…';
      try {
        let text = '';
        if ('BarcodeDetector' in window) { try { const r = await new BarcodeDetector({ formats: ['qr_code'] }).detect(await createImageBitmap(f)); text = (r[0] && r[0].rawValue) || ''; } catch (e) {} }
        const res = text && /^000201/.test(text) ? await call('hk_me_set', { qr: text }) : await call('hk_me_set', { qrImg: await shrink(f, 900, 0.9) });
        home.me = res.me;
        toast(res.me.qr ? 'บันทึก QR แล้ว เพื่อนจะได้ QR พร้อมยอด' : 'บันทึกรูป QR แล้ว (เครื่องนี้อ่าน QR ไม่ได้ เพื่อนต้องพิมพ์ยอดเอง)');
        d.close(); draw();
      } catch (e) { toast(e.message); $('#mQr').textContent = 'อัปรูป QR รับเงิน (จากแอปธนาคาร)'; }
    };
    $('#mOk').onclick = async () => {
      const p = {}, nick = $('#mNick').value.trim(), pp = $('#mPp').value.trim();
      const acct = $('#mAcct').value.replace(/\D/g, ''), holder = $('#mHolder').value.trim();
      if (nick !== m.nick) p.nick = nick;
      if (pp) p.pp = pp;
      if (acct && (!m.bank || acct !== m.bank.acct || pick !== m.bank.code || holder !== m.bank.holder)) {
        if (!pick) { toast('เลือกธนาคารก่อนครับ'); return; }
        Object.assign(p, { acct: acct, bank: pick, acctName: holder });
      } else if (!acct && holder !== (m.holder || '')) p.holder = holder;   // ใช้พร้อมเพย์/QR อย่างเดียวก็ใส่ชื่อบัญชีได้
      if (man !== !!m.man) p.man = man;
      if (ai != null && ai !== m.ai) p.ai = +ai;
      if ($('#mShow') && hide !== ((m.hide || [])[0] || '')) p.hide = hide ? [hide] : [];
      const sv = id => $(id).value.trim().replace(/\s+/g, ' '), snd = { thF: sv('#mThF'), thL: sv('#mThL'), enF: sv('#mEnF'), enL: sv('#mEnL') };   // 🧾 ชื่อบัญชีที่ใช้โอน ไทย + อังกฤษ
      if ([[snd.thF, snd.thL].filter(Boolean).join(' '), [snd.enF, snd.enL].filter(Boolean).join(' ')].join('|') !== [(m.snd || [])[0] || '', (m.snd || [])[1] || ''].join('|')) p.snd = snd;
      if (!Object.keys(p).length) return d.close();
      try {
        p.inChat = inChat(); const res = await call('hk_me_set', p); home.me = res.me; d.close();
        (res.me.rechk || []).forEach(x => { if (x.msg) postToChat(x.msg).catch(() => {}); });
        const rc = res.me.rechk || [], okN = rc.filter(x => x.ok).length;   // 🧾 ตรวจสลิปที่ค้างเพราะชื่อซ้ำให้แล้ว
        toast(res.me.claimed || (rc.length ? '✓ แมวตรวจสลิปใหม่แล้ว · ' + (okN ? 'ติ๊กจ่ายให้ ' + okN + ' บิล' : '') + (rc.length - okN ? (okN ? ' · ' : '') + 'รอ ' + rc.find(x => !x.ok).payer + ' กดยืนยัน ' + (rc.length - okN) + ' บิล' : '') : 'บันทึกแล้ว'));
        if (okN && window.fxBurst) fxBurst(document.body, 16);
        await loadHome();
        if (view.bill && view.bill.id) { try { const d2 = await call('hk_bill', { b: view.bill.id }); view.bill = d2.bill; } catch (e) {} }
        draw();
      }
      catch (e) { toast(e.message); }
    };
  });
}

/* ===================== 👥 เพื่อนในแมวกวัก + 🔗 ค้างกันที่ลิงก์ถึงกัน ===================== */
let FR = null;
async function frCall(op, body, btn) {
  busy(btn, true);
  try {
    const r = await call('hk_fr', Object.assign({ op }, body || {}));
    FR = r.fr;
    if (home && FR) { const all = FR.debts.filter(x => x.status === 'open'), o = all.filter(x => !(x.ack === false && !x.byMe)); home.fr = { n: FR.friends.length, getS: o.filter(x => x.dir === 'they').reduce((s, x) => s + x.leftS, 0), oweS: o.filter(x => x.dir === 'me').reduce((s, x) => s + x.leftS, 0), wait: o.filter(x => x.dir === 'they' && x.toldS).length, pend: all.length - o.length, req: (FR.reqIn || []).length }; }
    if (r.msg) toast(r.msg);
    return r;
  } catch (e) { toast(e.message); throw e; }
  finally { busy(btn, false); }
}
async function openFriends(root, code) {
  if (!FR) { $('#app').innerHTML = loader('f'); await frCall('friends'); show({ name: 'friends' }, root); }
  else { show({ name: 'friends' }, root); frCall('friends').then(() => { if (view && view.name === 'friends' && !$('#dlg').open) draw(); }).catch(() => {}); }
  if (code) {
    try {
      const p = (await call('hk_fr', { op: 'peek', code })).peek;
      if (p.self) toast('นี่คือลิงก์ชวนของคุณเอง ส่งให้เพื่อนกดนะ');
      else if (p.already) toast('เป็นเพื่อนกับ ' + p.name + ' อยู่แล้ว');
      else dlg(`<h1 style="font-size:18px">เพิ่ม ${esc(p.name)} เป็นเพื่อน?</h1>
        <div class="lbl">เป็นเพื่อนกันแล้ว จดยืม-คืนกันได้ ยอดจะขึ้นทั้งในเว็บของคุณและของ ${esc(p.name)} กดแจ้งคืนหรือยืนยันได้ทั้งสองฝั่ง</div>
        <div class="row2"><button class="btn" type="button" id="fpX">ไม่ใช่ตอนนี้</button><button class="btn ink" type="button" id="fpOk">เป็นเพื่อนกัน</button></div>`, d => {
        $('#fpX').onclick = () => d.close();
        $('#fpOk').onclick = async e => { try { await frCall('add', { code }, e.target); d.close(); draw(); } catch (x) {} };
      });
    } catch (e) { toast(e.message); }
  }
}
const frTag = x => x.app === false ? '<span class="pill warn">⏳ ยังไม่เคยเปิด</span>' : x.oa === false ? '<span class="pill soft">🔕 ไม่ได้รับแจ้งเตือน</span>' : x.app && x.oa ? '<span class="pill ok">✅ ใช้แล้ว</span>' : '';
const frNudge = x => x.app === false ? `<button class="btn sm" type="button" data-frinv="${esc(x.uid)}">ส่งลิงก์</button>` : x.oa === false ? `<button class="btn sm" type="button" data-froa="${esc(x.uid)}">ชวนแอด OA</button>` : '';
async function frShareOa() {
  const text = 'แอด LINE แมวกวักไว้นะ จะได้รับแจ้งตอนจดยืม-คืนกัน 🐱\n' + FR.oaUrl;
  try { if (LIFF && liff.isApiAvailable && liff.isApiAvailable('shareTargetPicker')) { await liff.shareTargetPicker([{ type: 'text', text }]); return; } } catch (e) {}
  try { if (navigator.share) { await navigator.share({ text }); return; } } catch (e) { if (e.name === 'AbortError') return; }
  copyText(FR.oaUrl, 'คัดลอกลิงก์แอด OA แล้ว');
}
const frSt = x => x.status === 'reject' ? 'ไม่ใช่ของเขา' : x.status === 'forgiven' ? 'ไม่ทวงแล้ว' : x.status === 'done' ? 'คืนครบแล้ว' : '';
function frDebtRow(x, i) {
  const open = x.status === 'open';
  const head = x.dir === 'they' ? `${esc(x.with.name)} ยืมฉัน` : `ฉันยืม ${esc(x.with.name)}`;
  const meta = [x.title, thDate(x.date), x.due && open ? 'นัดคืน ' + thDate(x.due) : '', x.paidS && open ? 'คืนแล้ว ' + baht(x.paidS) + ' จาก ' + baht(x.amtS) : ''].filter(Boolean).map(esc).join(' · ');
  let act = '';
  if (open && x.dir === 'they') {
    act = x.toldS ? `<div class="lbl" style="color:var(--warn)">${esc(x.with.name)} แจ้งคืน ${baht(x.toldS)}${frHow(x) ? ' · ' + frHow(x) : ''} เช็กแล้วกดยืนยัน</div>${(x.pays || []).some(p => p.st === 'told' && p.slip) ? `<button class="btn sm" type="button" data-fd="slip:${i}" style="width:100%;margin-bottom:6px">🧾 ดูสลิป</button>` : ''}<div class="row2"><button class="btn sm" type="button" data-fd="no:${i}">ยังไม่ได้รับ</button><button class="btn sm ink" type="button" data-fd="ok:${i}">ยืนยันได้รับ</button></div>`
      : `<div class="row2"><button class="btn sm" type="button" data-fd="more:${i}">อื่นๆ</button><button class="btn sm" type="button" data-fd="got:${i}">ได้รับเงินแล้ว</button></div>`;
    if (x.ask) act = `<div class="lbl">กดถูกต้อง แล้วเขาจะเห็นบัญชีรับเงินของคุณไว้โอนคืน</div><button class="btn sm ink" type="button" data-fpok="${esc(x.id)}" style="width:100%">ถูกต้อง</button>` + act;
  } else if (open) {
    const room = x.leftS - x.toldS;
    act = (x.toldS ? `<div class="lbl">แจ้งคืนแล้ว ${baht(x.toldS)} รอ ${esc(x.with.name)} ยืนยัน</div>` : '') + `<div class="row2"><button class="btn sm" type="button" data-fd="more:${i}">อื่นๆ</button>${room > 0 ? `<button class="btn sm ink" type="button" data-fd="pay:${i}">แจ้งว่าคืนแล้ว</button>` : ''}</div>`;
  }
  const warn = open && x.with.app === false ? `<div class="lbl" style="color:var(--warn)">⏳ ${esc(x.with.name)}ยังไม่เคยเปิดเว็บ จะเห็นรายการนี้เมื่อเปิดครั้งแรก</div>` : '';
  return `<div class="item" style="flex-wrap:wrap"><div class="mid"><div class="nm">${head}</div><div class="lbl">${meta}</div>${warn}</div>
    ${open ? `<div class="amt">${baht(x.leftS)}</div>` : `<span class="pill ${x.status === 'done' ? 'ok' : 'soft'}">${frSt(x)}</span>`}
    ${act ? `<div style="flex-basis:100%;display:flex;flex-direction:column;gap:6px">${act}</div>` : ''}</div>`;
}
/* 📜 ข้อความประวัติการส่ง (ฝั่งเว็บ) */
function frLogT(x) {
  const nm = esc(x.with.name), n = x.items.length, sum = x.items.reduce((a, i) => a + (i.s || 0), 0), what = n + ' รายการ ' + baht(sum), tt = x.items.slice(0, 3).map(i => esc(i.t)).filter(Boolean).join(', ');
  const T = { sent: x.byMe ? '📤 ส่งให้ ' + nm + ' ยืนยัน ' + what : '📥 ' + nm + ' ส่งมาให้คุณยืนยัน ' + what, ack: x.byMe ? '✅ คุณยืนยันรายการจาก ' + nm + ' ' + what : '✅ ' + nm + ' ยืนยันแล้ว ' + what,
    back: x.byMe ? '↩️ คุณแจ้ง ' + nm + ' ว่าไม่ใช่ของคุณ ' + what : '↩️ ' + nm + ' แจ้งว่าไม่ใช่ของเขา ' + what, pull: x.byMe ? '🔙 ดึงกลับจาก ' + nm + ' ' + what : '🔙 ' + nm + ' ดึงรายการกลับ ' + what };
  return (T[x.ev] || esc(x.ev)) + (tt ? '<div class="lbl">' + tt + '</div>' : '');
}
const frLogAt = t => { const d = new Date(String(t).replace(' ', 'T') + '+07:00'); return isNaN(d) ? String(t) : d.toLocaleString('th-TH', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); };
function drawFriends() {
  $('#ttl').textContent = 'เพื่อนในแมวกวัก';
  const F = FR, pend = F.debts.filter(x => x.status === 'open' && x.ack === false && !x.byMe);   // 📨 เพื่อนส่งรายการเก่ามา รอเรายืนยัน
  const open = F.debts.filter(x => x.status === 'open' && pend.indexOf(x) < 0), done = F.debts.filter(x => x.status !== 'open');
  const get = open.filter(x => x.dir === 'they').reduce((s, x) => s + x.leftS, 0), owe = open.filter(x => x.dir === 'me').reduce((s, x) => s + x.leftS, 0);
  const pendBy = {}; pend.forEach(x => { (pendBy[x.with.uid] = pendBy[x.with.uid] || { name: x.with.name, list: [] }).list.push(x); });
  const pendHtml = Object.keys(pendBy).map(u => { const g = pendBy[u], tot = g.list.reduce((a, x) => a + x.leftS, 0);
    return `<div class="sec list" style="border:2px solid var(--link)"><div class="sec-h">📨 ${esc(g.name)} ส่งรายการยืม-คืนมาให้ยืนยัน ${g.list.length} รายการ รวม ${baht(tot)}</div>
      <div class="lbl" style="padding:0 16px 6px">ถ้าถูกต้อง ยอดนี้จะขึ้นในรายการของคุณ · ถ้าไม่ใช่ กดตีกลับได้ทีละรายการ</div>
      ${g.list.map(x => `<div class="item"><div class="mid"><div class="nm">${x.dir === 'me' ? 'ฉันยืม ' + esc(g.name) : esc(g.name) + ' ยืมฉัน'} ${baht(x.leftS)}</div><div class="lbl">${esc([x.title, thDate(x.date), x.paidS ? 'คืนแล้ว ' + baht(x.paidS) : ''].filter(Boolean).join(' · '))}</div></div>
        <button class="btn sm" type="button" data-fpno="${esc(x.id)}">ไม่ใช่ของฉัน</button><button class="btn sm ink" type="button" data-fpok="${esc(x.id)}">ถูกต้อง</button></div>`).join('')}
      ${g.list.length > 1 ? `<div style="padding:8px 16px 12px"><button class="btn ink" type="button" style="width:100%" data-fpall="${esc(u)}">ถูกต้องทั้งหมด</button></div>` : ''}</div>`; }).join('');
  /* 👋 v219 ยังไม่มีเพื่อนและยังไม่มีรายการ = ชวนเพื่อนขึ้นก่อน ไม่โชว์ยอด ฿0 กับกล่องว่าง */
  const fresh = !F.friends.length && !F.debts.length && !(F.reqIn || []).length;
  const inviteHtml = `
    <div class="sec" style="padding:14px 16px;display:flex;flex-direction:column;gap:10px;align-items:center">
      <div class="sec-h" style="padding:0;align-self:flex-start">ชวนเพื่อน</div>
      <div id="frQr" style="width:180px"></div>
      <div class="lbl" style="text-align:center">ให้เพื่อนสแกน หรือส่งลิงก์ไปในแชท เพื่อนกดแล้วเป็นเพื่อนกันทันที</div>
      <div class="row2" style="width:100%"><button class="btn" type="button" id="frCopy">คัดลอกลิงก์</button><button class="btn ink" type="button" id="frShare">ส่งลิงก์ชวน</button></div>
      <button class="lnk" type="button" id="frRenew">ขอลิงก์ใหม่ (ลิงก์เก่าจะใช้ไม่ได้)</button>
    </div>
`, sugHtml = `    ${F.suggest.length ? `<div class="sec list"><div class="sec-h">คนที่เคยอยู่กลุ่มเดียวกัน</div>${F.suggest.map(s => `<div class="item"><div class="mid"><div class="nm">${esc(s.name)} ${frTag(s)}</div><div class="lbl">${esc(s.groups.join(' · '))}</div></div>${s.sent ? '<span class="pill soft">ส่งคำขอแล้ว</span>' : `<button class="btn sm" type="button" data-fradd="${esc(s.uid)}">+ ขอเป็นเพื่อน</button>`}</div>`).join('')}</div>` : ''}`;
  $('#app').innerHTML = fresh ? `
    <h1>เพื่อนในแมวกวัก</h1>
    <div class="lbl" style="padding:0 2px">เป็นเพื่อนกันแล้วจดยืม-คืนกันได้ ยอดขึ้นตรงกันทั้งสองฝั่ง</div>
${inviteHtml}${sugHtml}` : `
    <h1>เพื่อนในแมวกวัก</h1>
    <div class="hero"><div class="sec"><div class="lbl">เพื่อนค้างฉัน</div><div class="big">${baht(get)}</div></div><div class="dark"><div class="lbl">ฉันค้างเพื่อน</div><div class="big">${baht(owe)}</div></div></div>
    ${(F.reqIn || []).length ? `<div class="sec list"><div class="sec-h">🤝 ขอเป็นเพื่อนกับคุณ</div>${F.reqIn.map(s => `<div class="item"><div class="mid"><div class="nm">${esc(s.name)}</div><div class="lbl">ส่งคำขอมาในแมวกวัก</div></div><button class="btn sm ghost" type="button" data-frno="${esc(s.uid)}">ไม่รับ</button><button class="btn sm ink" type="button" data-frok="${esc(s.uid)}">รับ</button></div>`).join('')}</div>` : ''}
    ${pendHtml}
    ${frAutos(F).length ? `<div class="sec list"><div class="sec-h">✅ แมวตรวจสลิปแล้ว ปิดยอดให้</div>${frAutos(F).map(o => `<div class="item" style="flex-wrap:wrap"><div class="mid"><div class="nm">${esc(o.x.with.name)} คืน ${baht(o.p.amtS)}</div><div class="lbl">${esc([o.x.title, thDate(o.p.at)].filter(Boolean).join(' · '))}</div></div><div class="row2" style="flex-basis:100%"><button class="btn sm" type="button" data-fau="no:${esc(o.x.id)}:${esc(o.p.id)}">ยังไม่ได้รับเงิน</button><button class="btn sm" type="button" data-fau="slip:${esc(o.x.id)}:${esc(o.p.id)}">🧾 ดูสลิป</button></div></div>`).join('')}</div>` : ''}
    <div class="sec list"><div class="sec-h">ยืม-คืนกับเพื่อน</div>
      ${open.map(x => frDebtRow(x, F.debts.indexOf(x))).join('') || `<div class="empty">${F.friends.length ? 'ไม่มียอดค้างกับเพื่อน' : 'เพิ่มเพื่อนก่อน แล้วจดยืม-คืนกันได้'}</div>`}
      ${done.length ? `<details style="padding:4px 16px 10px"><summary class="lbl">จบแล้ว ${done.length} รายการ</summary>${done.map(x => frDebtRow(x, F.debts.indexOf(x))).join('')}</details>` : ''}
    </div>
    ${(F.log || []).length ? `<div class="sec list"><details><summary class="sec-h" style="cursor:pointer">📜 ประวัติการส่ง/ยืนยัน (${F.log.length})</summary>${F.log.map(x => `<div class="item"><div class="mid"><div class="nm" style="font-weight:500">${frLogT(x)}</div><div class="lbl">${esc(frLogAt(x.at))}</div></div></div>`).join('')}</details></div>` : ''}
    <div class="sec list"><div class="sec-h">เพื่อน ${F.friends.length} คน</div>
      ${F.friends.length ? '<div class="lbl" style="padding:2px 16px 6px">✅ ใช้แล้ว · 🔕 ใช้แล้วแต่ยังไม่ได้แอด OA (ไม่ได้รับแจ้งเตือน) · ⏳ ยังไม่เคยเปิดเว็บ</div>' : ''}
      ${F.friends.map(f => `<div class="item"><div class="mid"><div class="nm">${esc(f.name)} ${frTag(f)}</div>${f.since ? `<div class="lbl">เป็นเพื่อนตั้งแต่ ${thDate(f.since)}</div>` : ''}</div>${frNudge(f)}<button class="btn sm" type="button" data-frdel="${esc(f.uid)}" aria-label="ลบ ${esc(f.name)} ออกจากเพื่อน">ลบ</button></div>`).join('') || '<div class="empty">ยังไม่มีเพื่อน ส่งลิงก์ชวนด้านล่าง หรือเพิ่มจากคนที่เคยหารด้วย</div>'}
    </div>
${inviteHtml}${sugHtml}`;
  const c = qrCanvas(F.url, 'แมวกวัก', 'เป็นเพื่อนกับ ' + F.name); c.style.width = '100%'; c.style.height = 'auto'; c.setAttribute('aria-label', 'QR ชวนเป็นเพื่อน'); $('#frQr').appendChild(c);
  $('#frCopy').onclick = () => copyText(F.url, 'คัดลอกลิงก์ชวนแล้ว');
  $('#frShare').onclick = () => frShare();
  $('#frRenew').onclick = async e => { if (!(await askOk('ขอลิงก์ใหม่? ลิงก์และ QR เดิมที่เคยส่งไปจะใช้ไม่ได้'))) return; try { await frCall('code', {}, e.target); draw(); } catch (x) {} };
  $('#app').querySelectorAll('[data-fradd]').forEach(b => b.onclick = async () => { try { await frCall('add', { uid: b.dataset.fradd }, b); draw(); } catch (x) {} });
  $('#app').querySelectorAll('[data-frok],[data-frno]').forEach(b => b.onclick = async () => { const ok = !!b.dataset.frok; try { await frCall(ok ? 'accept' : 'decline', { uid: b.dataset.frok || b.dataset.frno }, b); draw(); } catch (x) {} });
  $('#app').querySelectorAll('[data-frinv]').forEach(b => b.onclick = () => frShare());
  $('#app').querySelectorAll('[data-froa]').forEach(b => b.onclick = () => frShareOa());
  $('#app').querySelectorAll('[data-frdel]').forEach(b => b.onclick = async () => { const f = F.friends.find(x => x.uid === b.dataset.frdel); if (!(await askOk('ลบ ' + f.name + ' ออกจากเพื่อน?'))) return; try { await frCall('del', { uid: f.uid }, b); draw(); } catch (x) {} });
  $('#app').querySelectorAll('[data-fau]').forEach(b => b.onclick = async () => {
    const [k, id, pid] = b.dataset.fau.split(':'), x = F.debts.find(q => q.id === id), p = x && x.pays.find(q => q.id === pid); if (!p) return;
    if (k === 'slip') return frSlip(x, b, pid);
    if (!(await askOk('แจ้ง ' + x.with.name + ' ว่ายังไม่ได้รับเงิน ' + baht(p.amtS) + '? ยอดนี้จะกลับมาค้างเหมือนเดิม'))) return;
    try { await frCall('ok', { id, pid, no: true }, b); draw(); } catch (e) {}
  });
  $('#app').querySelectorAll('[data-fd]').forEach(b => b.onclick = () => frAct(b.dataset.fd.split(':')[0], F.debts[+b.dataset.fd.split(':')[1]], b));
  $('#app').querySelectorAll('[data-fpok]').forEach(b => b.onclick = async () => { try { await frCall('ack', { ids: [b.dataset.fpok] }, b); drawFriends(); } catch (x) {} });
  $('#app').querySelectorAll('[data-fpall]').forEach(b => b.onclick = async () => { try { await frCall('ack', { ids: pendBy[b.dataset.fpall].list.map(x => x.id) }, b); drawFriends(); } catch (x) {} });
  $('#app').querySelectorAll('[data-fpno]').forEach(b => b.onclick = async () => { const x = pend.find(y => y.id === b.dataset.fpno); if (!(await askOk('ตีกลับรายการ ' + baht(x.leftS) + (x.title ? ' (' + x.title + ')' : '') + '? แจ้ง ' + x.with.name + ' ให้'))) return; try { await frCall('reject', { id: x.id }, b); drawFriends(); } catch (y) {} });
  foot(F.friends.length ? '<button class="btn ink" type="button" id="fdNew">+ จดยืม / ให้ยืม กับเพื่อน</button>' : '<button class="btn ink" type="button" id="fdInv">ส่งลิงก์ชวนเพื่อน</button>');
  const nb = $('#fdNew'); if (nb) nb.onclick = () => frNew();
  const iv = $('#fdInv'); if (iv) iv.onclick = () => frShare();
}
async function frShare() {
  const text = 'มาเป็นเพื่อนกันในแมวกวัก จดยืม-คืนกันได้ ยอดขึ้นทั้งสองฝั่ง 🐱\n' + FR.url;
  try { if (LIFF && liff.isApiAvailable && liff.isApiAvailable('shareTargetPicker')) { await liff.shareTargetPicker([{ type: 'text', text }]); return; } } catch (e) {}
  try { if (navigator.share) { await navigator.share({ text }); return; } } catch (e) { if (e.name === 'AbortError') return; }
  copyText(FR.url, 'คัดลอกลิงก์แล้ว วางในแชทให้เพื่อนได้เลย');
}
/** 💵/🏦 แจ้งคืนเพื่อน: เงินสด หรือ โอน + แนบสลิป (แบบหารในกลุ่ม · v223) */
function frHow(x) { const t = (x.pays || []).filter(p => p.st === 'told'); if (!t.length) return ''; const s = t.find(p => p.slip); return s ? (s.chk ? '✅ สลิปตรง' : '⚠️ ' + (s.why || 'โอน · มีสลิป')) : t.every(p => p.via === 'cash') ? '💵 เงินสด' : t.some(p => p.via === 'transfer') ? '🏦 โอน · ไม่มีสลิป' : ''; }
/** ✅ ยอดที่แมวตรวจสลิปแล้วปิดให้ใน 7 วัน (ฝั่งคนให้ยืม) → ดูสลิป / บอกว่ายังไม่ได้รับ (v224 · BACKEND 90) */
function frAutos(F) { const lim = Date.now() - 7 * 864e5, out = []; (F ? F.debts : []).forEach(x => { if (x.dir === 'they') (x.pays || []).forEach(p => { if (p.auto && p.st === 'ok' && new Date(p.at + 'T00:00:00+07:00') >= lim) out.push({ x, p }); }); }); return out; }
async function frSlip(x, btn, pid) {
  const p = (x.pays || []).find(q => q.slip && (pid ? q.id === pid : q.st === 'told')); if (!p) return;
  busy(btn, true);
  try { const r = await call('hk_fr', { op: 'slip', id: x.id, pid: p.id }); busy(btn, false); dlg(`<h1 style="font-size:18px">🧾 สลิปที่ ${esc(x.with.name)} แจ้งคืน</h1><img class="photo" alt="สลิป" src="data:image/jpeg;base64,${r.data}" style="max-height:70vh;object-fit:contain"><button class="btn" type="button" id="fsX">ปิด</button>`, d => { $('#fsX').onclick = () => d.close(); }); }
  catch (e) { busy(btn, false); toast(e.message); }
}
/* 💳 โอนคืนเพื่อน: บัญชี/QR ที่เพื่อนตั้งไว้ (v258) */
async function frPayTo(id) {
  let pay, wait, r0; try { r0 = await call('hk_fr', { op: 'payto', id }); pay = r0.pay || {}; wait = r0.wait; } catch (e) { const x = $('#fpTo'); if (x) x.hidden = true; return; }
  const box = $('#fpTo'); if (!box) return;
  if (wait) {
    box.innerHTML = `<div class="nm">รอ ${esc(r0.who)} กด "ถูกต้อง" ก่อน 1 ครั้ง</div><div class="lbl">แล้วบัญชีกับ QR ของเขาจะขึ้นตรงนี้ ครั้งต่อไปไม่ต้องรออีก</div><button class="btn sm ink" type="button" id="fpAsk" style="margin-top:8px">ส่งลิงก์ให้เขากด</button>`;
    $('#fpAsk').onclick = async () => { const text = 'แมวกวัก: เราจดไว้ว่ายังค้างเงินเธออยู่ ช่วยเปิดลิงก์นี้แล้วกด "ถูกต้อง" ให้หน่อย เราจะได้เห็นบัญชีไว้โอนคืน ' + r0.url; try { if (navigator.share) { await navigator.share({ text }); return; } } catch (e) { if (e.name === 'AbortError') return; } copyText(text, 'คัดลอกข้อความแล้ว ส่งให้เพื่อนได้เลย'); };
    return;
  }
  if (!pay.bank && !pay.pp && !pay.qr) { box.innerHTML = '<div class="lbl">เพื่อนยังไม่ได้ตั้งบัญชีรับเงินที่ใช้ตรงนี้ได้ ถามเลขจากเขาได้เลย</div>'; return; }
  const line = (t, v, ic) => `<div style="display:flex;align-items:center;gap:10px;padding:6px 0">${ic}<div style="flex:1;min-width:0"><div class="h num" style="font-size:17px;font-weight:700">${esc(v)}</div><div class="lbl">${esc(t)}</div></div><button class="btn sm" type="button" data-cp="${esc(v.replace(/\D/g, ''))}">คัดลอก</button></div>`;
  box.innerHTML = (pay.bank ? line(pay.bank.name + (pay.bank.holder ? ' · ' + pay.bank.holder : ''), fmtAcct(pay.bank.acct), bankBadge(pay.bank.code, 34)) : '') + (pay.pp ? line('พร้อมเพย์', pay.pp, bankBadge('other', 34)) : '') + (pay.pp || pay.qr ? '<img id="fpQr" alt="QR โอนคืนเพื่อน" style="display:block;width:190px;margin:8px auto 0;border-radius:12px"><div class="lbl" style="text-align:center">QR ใส่ยอดให้แล้ว</div>' : '');
  box.querySelectorAll('[data-cp]').forEach(b => b.onclick = () => copyText(b.dataset.cp, 'คัดลอกแล้ว'));
  const im = $('#fpQr'), inp = $('#faAmt'), draw = () => { const s = toS(inp.value), t = s > 0 ? (pay.qr ? emvAmount(pay.qr, s) : ppPayload(pay.pp, s)) : ''; im.style.display = t ? 'block' : 'none'; if (t) im.src = qrCanvas(t, 'โอน ' + baht(s), '').toDataURL('image/png'); };
  if (im) { try { draw(); } catch (e) { im.remove(); return; } inp.addEventListener('input', () => { try { draw(); } catch (e) { im.style.display = 'none'; } }); }
}
function frPayDlg(title, max, id) {
  let via = 'transfer', slip = null;
  return new Promise(res => dlg(`<h1 style="font-size:18px">${esc(title)}</h1>
    <label class="field"><span class="lbl">ยอด (บาท) เหลือ ${baht(max)}</span><input id="faAmt" class="num" type="text" inputmode="decimal" value="${plain(max)}"></label>
    <div class="lbl">คืนแบบไหน</div>
    <div class="chips" id="fpVia"><button type="button" class="chip" data-v="transfer" aria-pressed="true">🏦 โอน</button><button type="button" class="chip" data-v="cash" aria-pressed="false">💵 เงินสด</button></div>
    <div id="fpTo">${id ? '<div class="lbl">กำลังหาบัญชีของเพื่อน…</div>' : ''}</div>
    <div id="fpSlipRow"><button class="btn" type="button" id="fpSlip" style="width:100%">📎 แนบสลิป</button><div class="lbl" id="fpSlipT" style="text-align:center;margin-top:4px">แนบสลิปแล้วแมวตรวจให้ ถ้าตรงปิดยอดให้ทันที</div></div>
    <div class="row2"><button class="btn" type="button" id="faX">ยกเลิก</button><button class="btn ink" type="button" id="faOk">แจ้งว่าคืนแล้ว</button></div>`, d => {
    document.querySelectorAll('#fpVia [data-v]').forEach(b => b.onclick = () => { via = b.dataset.v; document.querySelectorAll('#fpVia [data-v]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); $('#fpSlipRow').hidden = $('#fpTo').hidden = via === 'cash'; });
    if (id) frPayTo(id);
    $('#fpSlip').onclick = async () => { const f = await pickFile(); if (!f) return; try { slip = await shrink(f, 1600, 0.82); $('#fpSlip').textContent = '📎 เปลี่ยนรูป'; $('#fpSlipT').textContent = '✓ แนบสลิปแล้ว'; } catch (e) { toast('อ่านรูปไม่ได้ ลองรูปอื่น'); } };
    $('#faX').onclick = () => { d.close(); res(null); };
    $('#faOk').onclick = () => { const s = toS($('#faAmt').value); if (s <= 0 || s > max) { toast('ยอดต้องไม่เกิน ' + baht(max)); return; } d.close(); res({ s, via, slip: via === 'cash' ? null : slip }); };
  }));
}
function frAmt(title, max) {
  return new Promise(res => dlg(`<h1 style="font-size:18px">${esc(title)}</h1>
    <label class="field"><span class="lbl">ยอด (บาท) เหลือ ${baht(max)}</span><input id="faAmt" class="num" type="text" inputmode="decimal" value="${plain(max)}"></label>
    <div class="row2"><button class="btn" type="button" id="faX">ยกเลิก</button><button class="btn ink" type="button" id="faOk">ตกลง</button></div>`, d => {
    $('#faX').onclick = () => { d.close(); res(0); };
    $('#faOk').onclick = () => { const s = toS($('#faAmt').value); if (s <= 0 || s > max) { toast('ยอดต้องไม่เกิน ' + baht(max)); return; } d.close(); res(s); };
  }));
}
async function frAct(k, x, btn) {
  try {
    if (k === 'ok' || k === 'no') { if (k === 'no' && !(await askOk('แจ้ง ' + x.with.name + ' ว่ายังไม่ได้รับเงิน ' + baht(x.toldS) + '?'))) return; await frCall('ok', { id: x.id, no: k === 'no' }, btn); }
    else if (k === 'pay') { const r = await frPayDlg('คืนเงิน ' + x.with.name, x.leftS - x.toldS, x.id); if (!r) return; if (r.slip) await aiGate(); await frCall('pay', Object.assign({ id: x.id, amtS: r.s, via: r.via }, r.slip ? { slip: r.slip } : {}), btn); }
    else if (k === 'slip') await frSlip(x, btn);
    else if (k === 'got') { const s = await frAmt('ได้รับเงินคืนจาก ' + x.with.name, x.leftS); if (!s) return; await frCall('pay', { id: x.id, amtS: s }, btn); }
    else if (k === 'more') {
      const can = x.byMe ? ['del', 'ลบรายการนี้ (จดผิด)'] : x.dir === 'me' && !x.paidS ? ['reject', 'ไม่ใช่ของฉัน (แจ้งเพื่อน)'] : null;
      dlg(`<h1 style="font-size:18px">${esc(x.title || (x.dir === 'they' ? x.with.name + ' ยืมฉัน' : 'ฉันยืม ' + x.with.name))}</h1>
        <div class="lbl">ยอด ${baht(x.amtS)} · ${thDate(x.date)}${x.byMe ? ' · คุณเป็นคนจด' : ' · ' + esc(x.with.name) + 'เป็นคนจด'}</div>
        ${(x.pays || []).map(p => `<div class="lbl">${thDate(p.at)} คืน ${baht(p.amtS)} ${p.st === 'ok' ? '✓' : '(รอยืนยัน)'}</div>`).join('')}
        ${x.dir === 'they' ? '<button class="btn" type="button" id="fmF">ไม่ทวงแล้ว</button>' : ''}
        ${can ? `<button class="btn" type="button" id="fmD">${can[1]}</button>` : ''}
        <button class="btn" type="button" id="fmX">ปิด</button>`, d => {
        $('#fmX').onclick = () => d.close();
        const f = $('#fmF'); if (f) f.onclick = async () => { if (!(await askOk('ไม่ทวง ' + baht(x.leftS) + ' แล้ว? ยอดนี้จะปิดทั้งสองฝั่ง'))) return; try { await frCall('forgive', { id: x.id }, f); d.close(); draw(); } catch (e) {} };
        const dd = $('#fmD'); if (dd) dd.onclick = async () => { if (!(await askOk(can[1] + '?'))) return; try { await frCall('reject', { id: x.id }, dd); d.close(); draw(); } catch (e) {} };
      });
      return;
    }
    draw();
  } catch (e) {}
}
function frNew() {
  const st = { dir: 'they', with: FR.friends.length === 1 ? FR.friends[0].uid : '' };
  dlg(`<h1 style="font-size:18px">จดยืม / ให้ยืม</h1>
    <div role="group" aria-label="ใครยืมใคร" style="display:flex;gap:6px"><button type="button" class="chip" data-dir="they" aria-pressed="true">เพื่อนยืมฉัน</button><button type="button" class="chip" data-dir="me" aria-pressed="false">ฉันยืมเพื่อน</button></div>
    <label class="field"><span class="lbl">เพื่อน</span><select id="fnW"><option value="">เลือกเพื่อน</option>${FR.friends.map(f => `<option value="${esc(f.uid)}"${f.uid === st.with ? ' selected' : ''}>${esc(f.name)}</option>`).join('')}</select></label>
    <label class="field"><span class="lbl">ยอด (บาท)</span><input id="fnA" class="num" type="text" inputmode="decimal" placeholder="0"></label>
    <label class="field"><span class="lbl">เรื่อง (ไม่ใส่ก็ได้)</span><input id="fnT" type="text" maxlength="60" placeholder="เช่น ค่าตั๋วคอนเสิร์ต"></label>
    <label class="field"><span class="lbl">นัดคืน (ไม่ใส่ก็ได้)</span><input id="fnD" type="date" min="${todayTH()}"></label>
    <div class="lbl" id="fnTip">เพื่อนจะได้รับแจ้งใน LINE และเห็นยอดในเว็บของเขา ถ้าจดผิด เพื่อนกด "ไม่ใช่ของฉัน" ได้</div>
    <div class="row2"><button class="btn" type="button" id="fnX">ยกเลิก</button><button class="btn ink" type="button" id="fnOk">บันทึก</button></div>`, d => {
    d.querySelectorAll('[data-dir]').forEach(b => b.onclick = () => { st.dir = b.dataset.dir; d.querySelectorAll('[data-dir]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
    $('#fnX').onclick = () => d.close();
    const tip = () => { const f = FR.friends.find(x => x.uid === $('#fnW').value); $('#fnTip').textContent = !f ? 'เพื่อนจะได้รับแจ้งใน LINE และเห็นยอดในเว็บของเขา' : f.app === false ? '⏳ ' + f.name + 'ยังไม่เคยเปิดเว็บ บันทึกได้ แต่เขาจะเห็นเมื่อเปิดครั้งแรก (ส่งลิงก์ชวนให้ด้วย)' : f.oa === false ? '🔕 ' + f.name + 'ยังไม่ได้แอด OA จะไม่ได้รับแจ้ง แต่เห็นยอดในเว็บ' : f.name + 'จะได้รับแจ้งใน LINE และเห็นยอดในเว็บ ถ้าจดผิด เขากด "ไม่ใช่ของฉัน" ได้'; };
    $('#fnW').onchange = tip; tip();
    $('#fnOk').onclick = async e => {
      const w = $('#fnW').value, a = toS($('#fnA').value);
      if (!w) { toast('เลือกเพื่อนก่อน'); return; }
      if (a <= 0) { toast('ใส่ยอดเงิน'); return; }
      try { await frCall('new', { with: w, dir: st.dir, amtS: a, title: $('#fnT').value.trim(), due: $('#fnD').value }, e.target); d.close(); draw(); } catch (x) {}
    };
  });
}

/* ===================== 🔐 เข้าสู่ระบบแอปด้วย LINE (hk.html?login=1&back=money.html) ===================== */
async function appLogin() {
  $('#ttl').textContent = 'เข้าสู่ระบบ';
  $('#app').innerHTML = loader('a');
  try {
    const r = await call('app_login');
    const back = /^(money|split|vault|admin|me|friends|activity)\.html(#[a-z]+)?$/.test(Q.get('back') || '') ? Q.get('back') : 'money.html';
    // 🔐 เครื่องนี้มีข้อมูลของอีกคนค้างอยู่ (หมดอายุแล้วไม่ได้กดออก) = ล้างก่อน (เดิมคนใหม่เห็นและเขียนลงไดรฟ์ของคนเก่า)
    let was = null, wait = 0; try { was = JSON.parse(localStorage.getItem('m:user') || 'null'); wait = JSON.parse(localStorage.getItem('m:dirty') || '[]').length + ((JSON.parse(localStorage.getItem('m:vaultAlt') || 'null') || {}).items || []).length; } catch (e) {}
    const me0 = String(r.uid || '');
    if ((was && (String(was.uid || '') !== me0 || was.role !== r.role)) || (!was && localStorage.getItem('m:dcache'))) {
      if (wait && !(await askOk('เครื่องนี้ยังมี ' + wait + ' รายการของ' + ((was && was.name) ? ' ' + was.name : 'คนก่อนหน้า') + ' ที่ยังไม่ได้ขึ้นไดรฟ์\nเข้าเป็น ' + (r.name || 'บัญชีนี้') + ' แล้วรายการนั้นจะหาย', { ok: 'เข้าเลย', cancel: 'ยังก่อน', danger: true }))) { location.replace('money.html'); return; }
      const old = ['money', 'owe', 'moneyCfg', 'ppId', 'ppSrv', 'ppChecked', 'frData', 'gpools', 'moneyView', 'moneyVer', 'moneyVerAt', 'mk:checkin', 'fdfDone', 'oldHide', 'gearnJod'];
      Object.keys(localStorage).filter(k => old.includes(k) || /^(vault|hub|m:|trash|qWal|wkSeen)/.test(k)).forEach(k => localStorage.removeItem(k));
      try { await caches.delete('mk-chars'); } catch (e) {}
    }
    localStorage.setItem('m:cfg', JSON.stringify({ url: API_URL, key: r.role === 'owner' ? r.key : 'u-' + r.sess }));
    localStorage.setItem('m:user', JSON.stringify({ name: r.name || '', uid: r.uid || '', role: r.role }));
    $('#app').innerHTML = `<div class="sec msg">เข้าสู่ระบบแล้ว${r.name ? ' · ' + esc(r.name) : ''} กำลังเปิดแอป…</div>`;
    location.replace(back);
  } catch (e) { $('#app').innerHTML = `<div class="sec msg">เข้าสู่ระบบไม่สำเร็จ: ${esc(e.message)}<br><a href="money.html">กลับไปหน้าแอป</a></div>`; }
}

boot();
