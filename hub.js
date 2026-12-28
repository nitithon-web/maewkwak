/* แมวกวัก — ตัวช่วยรวมทุกหน้า (โหลดก่อนสคริปต์อื่นของหน้า)
 * ป้ายสถานะซิงก์ · กล่องรอส่ง · ตั้งค่า (สี/ตัวอักษร/พื้นหลัง) · ไอคอนเส้น · ปุ่มไมค์ · หน้าว่าง · ปุ่มลัด · หน้าต่างเชื่อมเครื่อง */
/* 🐱 แมวกวัก: หลังบ้าน = Apps Script แมวกวัก (บัญชีเจ้าของ) · ลิงก์ส่วนตัว/กล่องรอส่งเก็บชื่อ m:… */
/* 🔤 ฟอนต์ Google โหลดแบบไม่บล็อก (เดิม onload ในแท็ก · CSP ไม่ให้มีโค้ดในแท็ก) */
document.querySelectorAll('link[data-font]').forEach(l => { const on = () => { l.media = 'all'; }; if (l.sheet) on(); else l.addEventListener('load', on, { once: true }); });
/* 🛡 กันเว็บอื่นฝังหน้าแอปใน iframe หลอกให้กด (GitHub Pages ตั้ง frame-ancestors ไม่ได้) */
try { if (window.top !== window.self) { document.documentElement.style.display = 'none'; window.top.location = window.self.location.href; } } catch (e) { document.documentElement.style.display = 'none'; }
window.JK_MONEY_API = 'https://script.google.com/macros/s/AKfycbwzD8Bffxcrd4Md_RgM-XcxiBWssGCvqV3zasNlXL-UR1Ulet2XySmBAz5MV6iERtJA/exec';
window.JK_APP = 'money';
if (window.JK_APP === 'money') {
  window.JK_DEFAULT_URL = window.JK_MONEY_API;
  const NS = { cfg: 1, hubOutbox: 1, hubOutboxFail: 1, vaultSpace: 1 };
  const P = Storage.prototype, g = P.getItem, s = P.setItem, r = P.removeItem;
  const k = (st, x) => st === window.localStorage && NS[x] ? 'm:' + x : x;
  P.getItem = function (x) { return g.call(this, k(this, x)); };
  P.setItem = function (x, v) { return s.call(this, k(this, x), v); };
  P.removeItem = function (x) { return r.call(this, k(this, x)); };
  try {
    const m = location.hash.match(/[#&]k=([A-Za-z0-9]{16,})/);
    if (m) { localStorage.setItem('cfg', JSON.stringify({ url: window.JK_MONEY_API, key: m[1] })); history.replaceState(null, '', location.pathname + location.search); }
    const c = JSON.parse(localStorage.getItem('cfg') || '{}');
    if (c.key && c.url !== window.JK_MONEY_API) localStorage.setItem('cfg', JSON.stringify({ url: window.JK_MONEY_API, key: c.key }));
    window.JK_NOKEY = !c.key && !m;
  } catch (e) {}
  if ('serviceWorker' in navigator) hubSw();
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
  /* 🤝 ขออนุญาตก่อนส่งรูป/เสียงให้ AI (ผู้ใช้ทั่วไป ครั้งเดียว · หลังบ้านกันอีกชั้น aiNeed_ ใน Account.gs) · m:aiok = '1' | '0' จำไว้ในเครื่อง ของจริงอยู่หลังบ้าน
   * force = งานที่ต้องใช้ AI ถามใหม่แม้เคยไม่อนุญาต · ไม่ force (แนบสลิปคืนเพื่อน) = เคยไม่อนุญาตแล้วไม่ถามซ้ำ · คืน true/false */
  window.aiSave = async on => { const r = await window.api('money_gacha', { op: 'payme', set: { ai: on ? 1 : 0 } }); if (!r.pay || r.pay.ai == null) throw new Error('บันทึกไม่สำเร็จ ลองใหม่อีกครั้ง'); try { localStorage.setItem('m:aiok', r.pay.ai); } catch (e) {} return r; };
  window.aiGate = async force => {
    if (window.JK_ROLE !== 'user') return true;
    let v = ''; try { v = localStorage.getItem('m:aiok') || ''; } catch (e) {}
    if (v === '1') return true;
    if (v === '0' && !force) return false;
    const yes = await open('ให้ AI ช่วยอ่านให้ไหม\n\nรูปสลิป ใบเสร็จ หรือเสียงที่คุณเลือกจะถูกส่งไปที่ Google Gemini เพื่ออ่านยอด วันที่ และชื่อ\n\nไม่อนุญาตก็ใช้แอปได้ครบ แค่ใส่เอง เปลี่ยนใจได้ในตั้งค่า', { ok: 'อนุญาต', cancel: 'ไม่ใช้ AI', danger: false });
    try { await window.aiSave(yes); } catch (e) { if (yes) throw e; }
    return yes;
  };
})();

/* 🪙 จดเงินสำเร็จ = เหรียญบินโค้งลงปุ่มเงินกลางแถบล่าง แล้วปุ่มเด้ง (บอกว่าบันทึกแล้วโดยไม่บังจอ) */
let coinAt = 0;
window.flyCoin = function (fromEl) {
  if (Date.now() - coinAt < 700) return; coinAt = Date.now();   // จดหลายรายการรวด = เหรียญเดียว
  try {
    const to = document.querySelector('a.tb-jod'); if (!to || !document.body.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const tr = to.getBoundingClientRect(), fr = fromEl && fromEl.getBoundingClientRect ? fromEl.getBoundingClientRect() : { left: innerWidth / 2 - 14, top: innerHeight * 0.45, width: 28, height: 28 };
    const c = document.createElement('div'); c.className = 'fly-coin'; c.textContent = '฿'; c.setAttribute('aria-hidden', 'true');
    const x0 = fr.left + fr.width / 2 - 14, y0 = fr.top + fr.height / 2 - 14, x1 = tr.left + tr.width / 2 - 14, y1 = tr.top + tr.height / 2 - 14;
    Object.assign(c.style, { left: x0 + 'px', top: y0 + 'px' });
    document.body.appendChild(c);
    const mx = (x1 - x0) * 0.5, my = Math.min(y0, y1) - y0 - 80;
    c.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${mx}px,${my}px) scale(1.15)`, opacity: 1, offset: 0.45 }, { transform: `translate(${x1 - x0}px,${y1 - y0}px) scale(.5)`, opacity: .9 }], { duration: 520, easing: 'cubic-bezier(.3,.7,.4,1)' })
      .onfinish = () => { c.remove(); to.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: 260, easing: 'ease-out' }); };
  } catch (e) {}
};
(() => { const st = document.createElement('style'); st.textContent = '.fly-coin{position:fixed;z-index:120;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font:700 15px/1 system-ui,sans-serif;color:#7a5200;background:radial-gradient(circle at 35% 30%,#fff3b0,#f7c948 55%,#d9a21b);box-shadow:0 2px 6px rgba(0,0,0,.25);pointer-events:none}'; document.head.appendChild(st); })();

/* 🐞 รายงาน error ในหน้า → หลังบ้าน (แท็บ ErrLog) · ไม่เกิน 5 ครั้งต่อการเปิดหน้า · ไม่ส่งข้อมูลเงิน แค่ข้อความ+ไฟล์+บรรทัด */
(() => {
  let n = 0; const seen = {}, F = window.fetch.bind(window);
  const send = (msg, src) => {
    msg = String(msg || '').slice(0, 300);
    try { if (msg) { const L = JSON.parse(sessionStorage.getItem('mk:errs') || '[]'); L.push(msg.slice(0, 200)); sessionStorage.setItem('mk:errs', JSON.stringify(L.slice(-3))); } } catch (e) {}   // 💬 ติดไปกับแจ้งปัญหา
    if (!msg || seen[msg] || n >= 5) return; seen[msg] = 1; n++;
    let key = ''; try { key = (JSON.parse(localStorage.getItem('cfg') || '{}') || {}).key || ''; } catch (e) {}
    if (!key || !navigator.onLine) return;
    const v = (document.querySelector('script[src*="hub.js"]') || {}).src || '';
    F(window.JK_MONEY_API, { method: 'POST', body: JSON.stringify({ action: 'client_err', ...(/^u-/.test(key) ? { sess: key.slice(2) } : { key }), msg, src: String(src || '').slice(0, 200), page: location.pathname.split('/').pop(), cv: (v.match(/v=(\d+)/) || [])[1] || '', ua: navigator.userAgent.slice(0, 120) }), redirect: 'follow' }).catch(() => {});
  };
  window.addEventListener('error', e => { if (e && e.message) send(e.message, (e.filename || '').split('/').pop() + ':' + e.lineno + ':' + e.colno); });
  window.addEventListener('unhandledrejection', e => { const r = e && e.reason; send('promise: ' + (r && r.message || r), r && r.stack && String(r.stack).split('\n')[1]); });
  window.hubReportErr = send;
})();

/* ===================== 🛟 ไฟล์ในเครื่อง: อัปเดตเป็นชุด + ซ่อมตัวเอง =====================
 * sw.js เปิดจากเครื่องทันที · มีเวอร์ชันใหม่ (ติดตั้งครบชุดแล้ว) → แถบ "มีเวอร์ชันใหม่" แตะแล้วสลับ + โหลดใหม่
 * ซ่อมตัวเอง: หน้าที่ขึ้นไม่ใช่หน้าที่กด (ไฟล์ในเครื่องผิดชุด) → ล้างไฟล์ในเครื่อง + โหลดสดจากเน็ต (ครั้งเดียวต่อ 1 นาที) */
function hubSw() {
  const SW = navigator.serviceWorker;
  const show = reg => {
    if (!reg.waiting || document.getElementById('swNew')) return;
    const b = document.createElement('button');
    b.id = 'swNew'; b.type = 'button'; b.className = 'sw-new'; b.textContent = '✨ มีเวอร์ชันใหม่ แตะเพื่ออัปเดต';
    b.onclick = () => { b.textContent = 'กำลังอัปเดต…'; reg.waiting.postMessage('skip'); };
    (document.body ? Promise.resolve() : new Promise(r => document.addEventListener('DOMContentLoaded', r))).then(() => document.body.appendChild(b));
  };
  let reloading = false;
  SW.addEventListener('controllerchange', () => { if (!reloading && document.getElementById('swNew')) { reloading = true; location.reload(); } });
  SW.register('sw.js').then(reg => {
    show(reg);
    reg.addEventListener('updatefound', () => { const w = reg.installing; if (w) w.addEventListener('statechange', () => { if (w.state === 'installed' && SW.controller) show(reg); }); });
    const chk = () => reg.update().catch(() => {});
    chk(); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') chk(); });
  }).catch(() => {});
}
window.hubHeal = async function (why) {
  try {
    const last = Number(sessionStorage.getItem('m:heal') || 0);
    if (Date.now() - last < 60000) return;   // กันวนซ้ำ
    sessionStorage.setItem('m:heal', String(Date.now()));
    if (window.caches) await Promise.all((await caches.keys()).filter(k => k.startsWith('ngoen-')).map(k => caches.delete(k)));
    if (navigator.serviceWorker) await Promise.all((await navigator.serviceWorker.getRegistrations()).map(r => r.unregister()));
  } catch (e) {}
  location.replace(location.pathname + '?fix=' + Date.now() + location.hash);
};
document.addEventListener('DOMContentLoaded', () => {
  const page = (location.pathname.split('/').pop() || 'money.html').replace(/\?.*$/, '');
  const need = { 'money.html': 'money.js', 'split.html': 'scat.js', 'vault.html': 'vault.js' }[page];
  if (!need) return;
  const ok = [...document.scripts].some(sc => (sc.getAttribute('src') || '').split('?')[0] === need);
  if (!ok) window.hubHeal(page);   // เปิด money.html แต่ได้หน้าอื่น = ไฟล์ในเครื่องผิด → ซ่อม
  else if (/[?&]fix=/.test(location.search)) history.replaceState(null, '', location.pathname + location.hash);
});

(() => {
  const get = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ymd = d => d.toLocaleDateString('sv-SE');
  const baht = n => '฿' + Number(n || 0).toLocaleString('th-TH', { maximumFractionDigits: 0 });
  const isApi = u => /script\.google(usercontent)?\.com\/macros\/|x\.test\/exec/.test(String(u && u.url || u || ''));

  /* ---------- 🌗 โหมดกลางวัน / กลางคืน (LS theme: auto | light | dark) ----------
   * ไม่ต้องเขียน CSS ซ้ำ: เปลี่ยนเงื่อนไขของกฎ @media (prefers-color-scheme: dark) ใน style.css
   * บังคับกลางคืน = ใช้กฎมืดเสมอ (all) · บังคับกลางวัน = ไม่ใช้เลย (not all) · อัตโนมัติ = ตามเครื่อง */
  const DARK_Q = '(prefers-color-scheme: dark)';
  function applyTheme(t) {
    const want = t === 'dark' ? 'all' : t === 'light' ? 'not all' : DARK_Q;
    for (const sh of document.styleSheets) {
      let rules; try { rules = sh.cssRules; } catch (e) { continue; }
      const walk = list => { for (const r of list) { if (r.media && r.cssRules) { const mt = r.media.mediaText; if (r.__dk || /prefers-color-scheme:\s*dark/.test(mt)) { r.__dk = 1; r.media.mediaText = want; } else walk(r.cssRules); } } };
      walk(rules);
    }
    const dark = t === 'dark' || (t !== 'light' && matchMedia(DARK_Q).matches);
    document.documentElement.style.colorScheme = t === 'auto' ? '' : (dark ? 'dark' : 'light');
    document.querySelectorAll('meta[name="theme-color"]').forEach(m => { m.media = ''; m.content = dark ? '#111214' : '#f1f2f4'; });
  }
  window.hubTheme = { get: () => get('theme', 'auto'), set: t => { put('theme', t); applyTheme(t); } };
  if (get('theme', 'auto') !== 'auto') applyTheme(get('theme', 'auto'));

  /* ---------- 🎨 ไอคอนเส้นชุดเดียวทั้งแอป (แทนอีโมจิในแถบล่าง/ปุ่มหัวหน้า) ---------- */
  const sv = d => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICO = window.ICO = {
    book: sv('<path d="M5 5.5A1.5 1.5 0 0 1 6.5 4H18v14H6.5A1.5 1.5 0 0 0 5 19.5z"/><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H18v-3"/><path d="M9 8h5"/>'),
    tag: sv('<path d="M3.8 12.2V5a1.2 1.2 0 0 1 1.2-1.2h7.2l8 8a1.4 1.4 0 0 1 0 2l-6.2 6.2a1.4 1.4 0 0 1-2 0z"/><circle cx="8.3" cy="8.3" r="1.4"/>'),
    lend: sv('<path d="M4 12h12"/><path d="M12 7.5 16.5 12 12 16.5"/><path d="M20 5v14"/>'),
    borrow: sv('<path d="M20 12H8"/><path d="M12 7.5 7.5 12 12 16.5"/><path d="M4 5v14"/>'),
    money: sv('<path d="M5 7.5h13.5A1.5 1.5 0 0 1 20 9v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18V6.5A1.5 1.5 0 0 1 5.5 5H16"/><path d="M20 11.5h-3.5a1.8 1.8 0 0 0 0 3.6H20"/>'),
    vault: sv('<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8.2 10.5V8a3.8 3.8 0 0 1 7.6 0v2.5"/><path d="M12 14.4v2.2"/>'),
    users: sv('<circle cx="9" cy="8.5" r="3.1"/><path d="M3.6 19a5.4 5.4 0 0 1 10.8 0"/><path d="M15.3 5.7a3.1 3.1 0 0 1 0 5.7"/><path d="M17.3 13.9A5.4 5.4 0 0 1 20.4 19"/>'),
    cal: sv('<rect x="4" y="5.5" width="16" height="14.5" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>'),
    list: sv('<path d="M9.5 7h10M9.5 12h10M9.5 17h10"/><path d="M5 7h.01M5 12h.01M5 17h.01" stroke-width="2.6"/>'),
    more: sv('<path d="M5.5 12h.01M12 12h.01M18.5 12h.01" stroke-width="3"/>'),
    chart: sv('<path d="M4 20h16"/><path d="M7.5 16.5v-5M12 16.5v-9M16.5 16.5v-7"/>'),
    gear: sv('<path d="M4 7.5h8.5M17.5 7.5H20M4 16.5h2.5M11.5 16.5H20"/><circle cx="15" cy="7.5" r="2.4"/><circle cx="9" cy="16.5" r="2.4"/>'),
    moon: sv('<path d="M19.5 14.2A7.8 7.8 0 1 1 9.8 4.5a6.2 6.2 0 0 0 9.7 9.7Z"/>'),
    text: sv('<path d="M4 18 8.5 6h1L14 18M5.6 14h6.8"/><path d="M15 18l2.8-7.5h.4L21 18M15.9 15.6h4.2"/>'),
    grid: sv('<path d="M6 6h.01M12 6h.01M18 6h.01M6 12h.01M12 12h.01M18 12h.01M6 18h.01M12 18h.01M18 18h.01" stroke-width="2.6"/>'),
    cog: sv('<path d="M12.2 2.5h-.4a1.9 1.9 0 0 0-1.9 1.9v.2a1.9 1.9 0 0 1-.95 1.6l-.4.25a1.9 1.9 0 0 1-1.9 0l-.2-.1a1.9 1.9 0 0 0-2.6.7l-.2.35a1.9 1.9 0 0 0 .7 2.6l.2.1a1.9 1.9 0 0 1 .95 1.65v.5a1.9 1.9 0 0 1-.95 1.65l-.2.1a1.9 1.9 0 0 0-.7 2.6l.2.35a1.9 1.9 0 0 0 2.6.7l.2-.1a1.9 1.9 0 0 1 1.9 0l.4.25a1.9 1.9 0 0 1 .95 1.6v.2a1.9 1.9 0 0 0 1.9 1.9h.4a1.9 1.9 0 0 0 1.9-1.9v-.2a1.9 1.9 0 0 1 .95-1.6l.4-.25a1.9 1.9 0 0 1 1.9 0l.2.1a1.9 1.9 0 0 0 2.6-.7l.2-.35a1.9 1.9 0 0 0-.7-2.6l-.2-.1a1.9 1.9 0 0 1-.95-1.65v-.5a1.9 1.9 0 0 1 .95-1.65l.2-.1a1.9 1.9 0 0 0 .7-2.6l-.2-.35a1.9 1.9 0 0 0-2.6-.7l-.2.1a1.9 1.9 0 0 1-1.9 0l-.4-.25a1.9 1.9 0 0 1-.95-1.6v-.2a1.9 1.9 0 0 0-1.9-1.9z"/><circle cx="12" cy="12" r="3"/>'),
    refresh: sv('<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M19.5 4.5v4.2h-4.2"/>'),
    link: sv('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'),
    mic: sv('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>'),
    split: sv('<path d="M5 12h14"/><circle cx="12" cy="6.3" r="1.5"/><circle cx="12" cy="17.7" r="1.5"/>'),
    cam: sv('<path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2.2l1.5-2h5.6l1.5 2h2.2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z"/><circle cx="12" cy="12.8" r="3.3"/>'),
    plus: sv('<path d="M12 5v14M5 12h14"/>'),
    gift: sv('<rect x="4" y="9" width="16" height="4" rx="1"/><path d="M5.5 13v6.5h13V13M12 9v10.5"/><path d="M12 9c-1.5-3.5-5.5-4-5.5-1.5S10 9 12 9zM12 9c1.5-3.5 5.5-4 5.5-1.5S14 9 12 9z"/>'),
    pulse: sv('<path d="M3 12h4.2l2.3-5.5 5 11 2.3-5.5H21"/>'),
    user: sv('<circle cx="12" cy="8" r="3.6"/><path d="M5 20c.8-3.6 3.6-5.6 7-5.6s6.2 2 7 5.6"/>'),
    key: sv('<circle cx="8" cy="15" r="4"/><path d="M10.8 12.2 19 4M16 7l2.5 2.5M14 9l2 2"/>'),
    paste: sv('<rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4.5V3.5h6v1M9 10h6M9 14h6M9 18h3"/>'),
    save: sv('<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5"/><path d="M5 17v2.5h14V17"/>'),
    check: sv('<path d="M5 12.5 10 17.5 19 7"/>'),
    bell: sv('<path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 1.5H5z"/><path d="M10 20.5h4"/>'),
    palette: sv('<path d="M12 4a8 8 0 1 0 0 16c1.3 0 1.8-.9 1.4-1.9-.5-1.3.3-2.4 1.7-2.4H17a3 3 0 0 0 3-3C20 7.700 16.400 4 12 4z"/><path d="M8 12h.01M10 8.300h.01M14.500 8.300h.01" stroke-width="2.6"/>'),
    sound: sv('<path d="M5 10v4h3l4.500 3.500v-11L8 10z"/><path d="M15.500 9.500a3.500 3.500 0 0 1 0 5M18 7a7 7 0 0 1 0 10"/>'),
    card: sv('<rect x="3.500" y="6" width="17" height="12.500" rx="2.200"/><path d="M3.500 10h17M7 15h3"/>'),
    cloud: sv('<path d="M7.500 18.500a4 4 0 0 1-.4-8 5.200 5.200 0 0 1 10-.3 4.100 4.100 0 0 1-.1 8.300z"/>'),
    chat: sv('<path d="M5 5.500h14a1.500 1.500 0 0 1 1.500 1.500v8a1.500 1.500 0 0 1-1.500 1.500h-6.500L8 20v-3.500H5A1.500 1.500 0 0 1 3.500 15V7A1.500 1.500 0 0 1 5 5.500z"/>'),
    doc: sv('<path d="M7 3.500h7l4 4v13H7z"/><path d="M14 3.500v4h4M10 12h5M10 15.500h5"/>'),
    shield: sv('<path d="M12 3.500 5 6v5.500c0 4.200 2.900 7.300 7 9 4.100-1.700 7-4.800 7-9V6z"/><path d="m9 12 2.200 2.200L15 10.400"/>'),
    tool: sv('<path d="M14.500 6.500a4 4 0 0 1 5-1l-2.700 2.700 1 2 2 .5 0-.1a4 4 0 0 1-5.300 3.700L8.700 20a2 2 0 0 1-2.900-2.800l5.900-5.700a4 4 0 0 1 2.800-5z"/>'),
    face: sv('<circle cx="12" cy="12" r="8"/><path d="M8.500 14.500c1.800 2 5.200 2 7 0M9 10h.01M15 10h.01" />'),
    info: sv('<circle cx="12" cy="12" r="8.500"/><path d="M12 11v5.500M12 7.700h.01"/>'),
    qr: sv('<rect x="4" y="4" width="6.500" height="6.500" rx="1.200"/><rect x="13.500" y="4" width="6.500" height="6.500" rx="1.200"/><rect x="4" y="13.500" width="6.500" height="6.500" rx="1.200"/><path d="M14 14h2.500v2.500M20 14v.01M14 20h.01M17 20h3v-3"/>'),
    back: sv('<path d="M14.500 5.500 8 12l6.500 6.500"/>'),
    next: sv('<path d="m9.500 6 6 6-6 6"/>'),
  };
  const TAB = { 'money.html': 'money', 'vault.html': 'vault', 'split.html': 'split', 'money.html#owe': 'users', 'money.html#jod': 'plus', 'activity.html': 'gift', 'me.html': 'user' };
  document.querySelectorAll('.tabbar a').forEach(a => { const k = TAB[a.getAttribute('href')], sp = a.querySelector('span'); if (k && sp) { sp.innerHTML = ICO[k]; sp.classList.add('ico'); } });
  document.querySelectorAll('[data-ico]').forEach(el => { if (ICO[el.dataset.ico]) el.innerHTML = ICO[el.dataset.ico]; });
  /* 🖊 v259 ไอคอนเส้นแทนอีโมจิในปุ่ม หัวข้อ และป้ายสถานะ ทุกหน้าต่าง (อีโมจิหน้าข้อความ → ICO) · ที่เดียว ไม่ต้องไล่แก้ทุกข้อความ
     ไม่แตะ: หมวดเงิน รายการที่จด ชื่อที่คนพิมพ์ หน้ากิจกรรม/แมว · อีโมจิที่ไม่อยู่ในตาราง = คงเดิม */
  Object.assign(ICO, {
    dice: sv('<rect x="4.5" y="4.5" width="15" height="15" rx="3.5"/><path d="M9 9v.1M15 9v.1M12 12v.1M9 15v.1M15 15v.1" stroke-width="2.600"/>'),
    clip: sv('<path d="M19 11.5l-7.4 7.4a4.6 4.6 0 0 1-6.5-6.5l8-8a3.1 3.1 0 0 1 4.4 4.4l-8 8a1.5 1.5 0 0 1-2.2-2.2l7-7"/>'),
    pen: sv('<path d="M4.5 19.5l1-4L16 5a2.1 2.1 0 0 1 3 3L8.500 18.500z"/><path d="M14 7l3 3"/>'),
    trash: sv('<path d="M5 7h14M10 7V4.500h4V7M7 7l.8 12.500h8.400L17 7M10.500 10.500v5.500M13.500 10.500v5.500"/>'),
    share: sv('<path d="M12 15V4M7.500 8.500 12 4l4.500 4.500"/><path d="M5 13v6.500h14V13"/>'),
    undo: sv('<path d="M8.500 5 4.500 9l4 4"/><path d="M4.500 9H14a5 5 0 0 1 0 10h-3.500"/>'),
    bank: sv('<path d="M4 9.500 12 4.500l8 5zM6 10v7M10 10v7M14 10v7M18 10v7M4 19.500h16"/>'),
    cash: sv('<rect x="3.500" y="6.500" width="17" height="11" rx="1.800"/><circle cx="12" cy="12" r="2.500"/><path d="M6.500 9.500v5M17.500 9.500v5"/>'),
    image: sv('<rect x="4" y="5" width="16" height="14" rx="2"/><circle cx="9" cy="10" r="1.500"/><path d="M4.500 17l4.500-4 3 2.500 3.500-3.500 4 4"/>'),
    clock: sv('<circle cx="12" cy="12" r="8"/><path d="M12 7.500V12l3 2"/>'),
    warn: sv('<path d="M12 4.500 20.500 19h-17z"/><path d="M12 10v4M12 16.600v.1"/>'),
    target: sv('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".6"/>'),
    find: sv('<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>')
  });
  const EMI = { '✅': 'check', '⚠': 'warn', '💸': 'lend', '💰': 'money', '🙏': 'borrow', '📷': 'cam', '🧾': 'doc', '🤝': 'users', '👥': 'users', '📋': 'paste', '🏦': 'bank', '🔗': 'link', '💵': 'cash', '✏': 'pen', '📝': 'pen', '📤': 'share', '📨': 'share', '📎': 'clip',
    '↩': 'undo', '💾': 'save', '📥': 'save', '⬇': 'save', '💳': 'card', '💬': 'chat', '🖼': 'image', '🎙': 'mic', '🎯': 'target', '🐷': 'target', '🔁': 'refresh', '🔄': 'refresh', '⚙': 'gear', '⏳': 'clock', '🕰': 'clock', '⏱': 'clock', '🗑': 'trash', '🔒': 'vault', '🔐': 'vault',
    '🗂': 'grid', '📂': 'grid', '🔔': 'bell', '🔕': 'bell', '🔎': 'find', '🗓': 'cal', '📅': 'cal', '📜': 'list', '📒': 'book', '📊': 'chart', '📈': 'chart', '🍜': 'split', '👆': 'shield', '🔑': 'key', '👤': 'user', '👛': 'money', '💡': 'info', '⬆': 'share', '🕘': 'clock' };
  const EMR = new RegExp('^\\s*(' + Object.keys(EMI).join('|') + ')\\ufe0f?\\s*', 'u');
  const EMT = 'button,h1,h2,h3,h4,summary,small,b,p,label,.chip,.lbl,.hint,.meta,.link-btn', EMX = '#qCats,#sCat,#fCats,.mo-cats,.s-cat,.when-chips,.recat-list,.items,.cal,.donut,.mkx,.mkg-d,.evb,.tabbar,.trend-k,.bud-r,.bud-in,.todo-r>span>b,[contenteditable],[data-noico]';
  const emOne = el => {
    let n = el.firstChild; while (n && n.nodeType === 3 && !n.data.trim()) n = n.nextSibling;
    if (!n || n.nodeType !== 3) return; const m = EMR.exec(n.data); if (!m || !ICO[EMI[m[1]]] || el.closest(EMX)) return;
    const rest = n.data.slice(m[0].length), i = document.createElement('i'); i.className = 'e-ico' + (rest.trim() || n.nextSibling ? '' : ' solo'); i.setAttribute('aria-hidden', 'true'); i.innerHTML = ICO[EMI[m[1]]];
    n.data = rest; el.insertBefore(i, n);
  };
  const emAll = r => { if (r.nodeType !== 1) return; if (r.matches(EMT)) emOne(r); r.querySelectorAll(EMT).forEach(emOne); };
  emAll(document.body);
  new MutationObserver(L => { const s = new Set(); L.forEach(m => { m.addedNodes.forEach(n => { if (n.nodeType === 1) s.add(n); else if (n.nodeType === 3 && m.target.nodeType === 1 && m.target.matches(EMT)) s.add(m.target); }); }); s.forEach(n => { if (n.isConnected) emAll(n); }); }).observe(document.body, { childList: true, subtree: true });

  /* ---------- 🗒 ลายพื้นหลัง (LS bgStyle) + สีพื้น (LS bgTint) ---------- */
  const BGS = [['plain', 'เรียบ'], ['dots', 'ลายจุด'], ['stagger', 'จุดสลับ'], ['lines', 'เส้นบรรทัด'], ['grid', 'ตาราง'], ['diag', 'เส้นเฉียง'], ['waves', 'คลื่น'], ['noise', 'กระดาษสา'],
    ['circles', 'วงกลมซ้อน'], ['hex', 'รังผึ้ง'], ['topo', 'เส้นแผนที่'], ['leaves', 'ใบไม้'], ['sparkle', 'ประกาย'], ['terrazzo', 'หินขัด'], ['memphis', 'รูปทรงสนุก'], ['plaid', 'ผ้าขาวม้า'],
    ['aurora', 'แสงเช้า'], ['lattice', 'ลายไทย'], ['silk', 'ผ้าไหม'], ['seigaiha', 'คลื่นน้ำ'], ['coins', 'เหรียญกวัก'], ['paws', 'อุ้งเท้าแมว'], ['notebook', 'สมุดจด']];
  /* 🎨 ธีม (LS uiPreset): ปุ่มหลัก การ์ดยอดเงิน แถบล่าง ลาย ไปสีเดียวกัน · '' = แมวกวัก (หมึกดำ) */
  const PRESETS = [['', 'แมวกวัก', '#1b1d21', '#f1f2f4', '#16181b'], ['matcha', 'มัทฉะ', 'linear-gradient(135deg,#2f6b4f,#1e4636)', '#eaf3ec', '#2f6b4f'],
    ['andaman', 'ทะเลอันดามัน', 'linear-gradient(135deg,#0e7490,#1e3a8a)', '#e6f2f6', '#0e7490'], ['somtam', 'ส้มตำ', 'linear-gradient(135deg,#c2571a,#9a3412)', '#fbeee4', '#c2571a'],
    ['dusk', 'ม่วงพลบค่ำ', 'linear-gradient(135deg,#6d28d9,#be185d)', '#efebfa', '#6d28d9'], ['gold', 'ทองกวัก', 'linear-gradient(135deg,#3b2a0a,#a16207)', '#f6f0e1', '#a16207'],
    ['sakura', 'ซากุระ', 'linear-gradient(135deg,#be185d,#7e22ce)', '#fbecf3', '#be185d']];
  const applyPreset = () => { const v = get('uiPreset', ''); if (v && PRESETS.some(x => x[0] === v)) document.documentElement.dataset.preset = v; else delete document.documentElement.dataset.preset; };
  applyPreset();
  const TINTS = [['auto', 'ตามธีม'], ['mono', 'เทา'], ['sky', 'ฟ้า'], ['mint', 'มินต์'], ['peach', 'พีช'], ['lavender', 'ลาเวนเดอร์'], ['sand', 'ทราย'],
    ['g-dawn', 'รุ่งเช้า'], ['g-sea', 'ทะเล'], ['g-leaf', 'ใบไม้'], ['g-dusk', 'พลบค่ำ'], ['g-sunset', 'ตะวันตก']];
  // 🎨 ลายใหญ่ (SVG ~43KB) อยู่ใน bgpat.css โหลดเฉพาะตอนใช้ลายเหล่านี้ หรือเปิดตั้งค่า (เดิมทุกหน้าโหลดตลอด)
  const BIG_BG = /^(circles|hex|topo|leaves|sparkle|terrazzo|memphis|plaid)$/;
  const bgCss = () => {
    if (document.getElementById('bgPat')) return;
    const v = ((document.querySelector('script[src*="hub.js"]') || {}).src || '').match(/v=(\d+)/);
    const l = document.createElement('link'); l.id = 'bgPat'; l.rel = 'stylesheet'; l.href = 'bgpat.css' + (v ? '?v=' + v[1] : '');
    document.head.appendChild(l);
  };
  window.hubBgCss = bgCss;
  const applyBg = () => {
    const ph = get('bgPhoto', '');
    let bg = get('bgStyle', 'dots'); if (bg === 'photo' && !ph) bg = 'dots';
    if (document.body.classList.contains('activity')) { document.body.dataset.bg = 'plain'; document.body.dataset.tint = 'mono'; document.body.dataset.soft = '1'; document.documentElement.style.removeProperty('--photo'); return; }   // 🎁 หน้ากิจกรรมล็อกพื้นของตัวเอง
    if (BIG_BG.test(bg)) bgCss();
    document.body.dataset.bg = bg; document.body.dataset.tint = get('bgTint', 'auto'); document.body.dataset.soft = get('bgSoft', true) ? '1' : '';
    if (ph) document.documentElement.style.setProperty('--photo', `url("${ph}")`); else document.documentElement.style.removeProperty('--photo');
  };
  /* 🖼 รูปของฉัน: ย่อเหลือด้านยาว 1400px JPEG แล้วเก็บในเครื่อง (LS bgPhoto) */
  async function pickPhoto() {
    const f = await new Promise(res => { const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.onchange = () => res(i.files[0]); i.click(); });
    if (!f) return false;
    const img = await new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = URL.createObjectURL(f); });
    const k = Math.min(1, 1400 / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(img.src);
    let q = .75, d = c.toDataURL('image/jpeg', q);
    while (d.length > 900000 && q > .4) { q -= .1; d = c.toDataURL('image/jpeg', q); }
    try { localStorage.setItem('bgPhoto', JSON.stringify(d)); } catch (e) { uiAlert('รูปใหญ่เกินที่เครื่องเก็บได้ ลองรูปอื่นครับ'); return false; }
    put('bgStyle', 'photo'); applyBg(); return true;
  }
  window.hubBg = { get: () => get('bgStyle', 'dots'), set: v => { put('bgStyle', v); applyBg(); }, tint: () => get('bgTint', 'auto'), setTint: v => { put('bgTint', v); applyBg(); } };
  applyBg();

  /* ---------- 🔠 ขนาดตัวอักษร (LS fontScale 1 | 1.1 | 1.2) ---------- */
  // ขยายเฉพาะตัวอักษร (ทุก font-size ใน style.css คูณ var(--fs)) ไม่ขยายทั้งหน้า → ช่อง ปุ่ม หน้าต่าง ไม่ล้นจอ
  const applyScale = v => {
    v = Number(v) || 1;
    document.body.style.zoom = '';
    document.documentElement.style.setProperty('--fs', String(v));
    document.documentElement.classList.toggle('fs-lg', v > 1);
  };
  window.hubScale = { get: () => get('fontScale', 1), set: v => { put('fontScale', v); applyScale(v); } };
  applyScale(get('fontScale', 1));

  /* ---------- ⚙ ตั้งค่า (ทุกหน้า): โหมดสี · ขนาดตัวอักษร · ลายพื้นหลัง · สีพื้น · ลิงก์ ---------- */
  function seg(name, opts, cur) {
    return `<div class="ui-seg" role="radiogroup" data-k="${name}">${opts.map(([v, l]) => `<button type="button" role="radio" aria-checked="${String(v) === String(cur)}" data-v="${v}">${l}</button>`).join('')}</div>`;
  }
  /* 🔔 แจ้งเตือนบนเครื่องนี้ (เจ้าของลองก่อน · หลังบ้าน Push.gs) · LS m:wp = ปลายทางของเครื่องนี้ที่หลังบ้านรู้จัก */
  let wpMsg = '', wpBusy = false;
  const wpCan = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  const wpGet = () => { try { return localStorage.getItem('m:wp') || ''; } catch (e) { return ''; } }, wpSet = v => { try { v ? localStorage.setItem('m:wp', v) : localStorage.removeItem('m:wp'); } catch (e) {} };
  const wpBytes = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const wpCall = p => { if (typeof window.api !== 'function') throw new Error('เปิดจากหน้าเงินแล้วลองใหม่'); return window.api('money_push', p); };
  const e2 = t => String(t ?? '').replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
  const wpOn = () => wpCan() && Notification.permission === 'granted' && !!wpGet();
  function wpHtml() {
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent), home = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    const no = !wpCan() ? (ios && !home ? 'เปิดแมวกวักจากไอคอนบนหน้าจอโฮมก่อน ถึงจะเปิดแจ้งเตือนได้' : ios ? 'ต้องใช้ iOS 16.4 ขึ้นไป' : 'เบราว์เซอร์นี้ไม่รองรับแจ้งเตือน')
      : Notification.permission === 'denied' ? 'เครื่องนี้ปิดแจ้งเตือนของแมวกวักไว้ เปิดได้ที่การตั้งค่าของเครื่อง → การแจ้งเตือน → แมวกวัก' : '';
    const on = wpOn(), dis = wpBusy || no ? ' disabled' : '';
    return grp('', tgRow(`data-wp="${on ? 'off' : 'on'}"${dis}`, 'bell', '#e5484d', 'แจ้งเตือนบนเครื่องนี้', on) + (on ? `<button type="button" class="sx-r act" data-wp="test"${dis}>ส่งแจ้งเตือนทดสอบ</button>` : ''), no || (wpMsg ? '' : 'มีตัวเลขบนไอคอนแอปด้วย · ข้อความใน LINE ยังส่งเหมือนเดิม')) +
      `<p class="sx-f" role="status">${e2(wpMsg)}</p>` + grp('จะเด้งเมื่อ', ['เพื่อนแจ้งว่าจ่ายแล้ว', 'มีบิลใหม่ที่คุณต้องจ่าย', 'สรุปเงินตอนเช้า'].map(t => `<div class="sx-r"><span class="sx-ok" aria-hidden="true">${ICO.check}</span><span class="sx-t">${t}</span></div>`).join(''));
  }
  async function wpJoin() {   // สมัครกับเครื่อง แล้วบอกหลังบ้าน (กุญแจเปลี่ยน = สมัครใหม่)
    const pub = (await wpCall({ op: 'key' })).pub, reg = await navigator.serviceWorker.ready; let sub = await reg.pushManager.getSubscription();
    const cur = sub && sub.options && sub.options.applicationServerKey ? btoa(String.fromCharCode(...new Uint8Array(sub.options.applicationServerKey))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') : '';
    if (sub && cur && cur !== pub) { await sub.unsubscribe(); sub = null; }
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: wpBytes(pub) });
    const ua = navigator.userAgent;
    await wpCall({ op: 'on', sub: sub.toJSON(), old: wpGet() !== sub.endpoint ? wpGet() : '', name: /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Android' : 'คอมพิวเตอร์' });
    wpSet(sub.endpoint);
  }
  async function wpAct(op, paint) {
    if (wpBusy) return;
    const ask = op === 'on' ? Notification.requestPermission() : null;   // ต้องถามทันทีที่แตะ (iPhone ไม่ยอมถ้ารอเน็ตก่อน)
    wpBusy = true; wpMsg = 'กำลังทำ…'; paint();
    try {
      if (op === 'on') { if ((await ask) !== 'granted') throw new Error('ยังไม่ได้อนุญาตแจ้งเตือน'); await wpJoin(); wpMsg = 'เปิดแล้ว ลองกด ส่งทดสอบ'; }
      if (op === 'off') { const sub = await (await navigator.serviceWorker.ready).pushManager.getSubscription(), e = sub ? sub.endpoint : wpGet(); await wpCall({ op: 'off', endpoint: e }); if (sub) await sub.unsubscribe(); wpSet(''); wpMsg = 'ปิดแล้ว'; }
      if (op === 'test') { const L = (await wpCall({ op: 'test' })).sent || [], good = L.filter(x => x.code >= 200 && x.code < 300); wpMsg = !L.length ? 'ยังไม่มีเครื่องที่เปิดไว้ ปิดแล้วเปิดใหม่อีกครั้ง' : good.length ? 'ส่งแล้ว ' + good.length + ' เครื่อง' + (good.some(x => x.plain) ? ' (แบบข้อความย่อ)' : '') + ' ถ้าไม่เด้งใน 1 นาที เช็กโหมดห้ามรบกวน' : 'ส่งไม่สำเร็จ รหัส ' + L.map(x => x.code).join(', '); }
    } catch (e) { wpMsg = /ไม่มีคำสั่งนี้/.test(e.message) ? 'หลังบ้านยังเป็นรุ่นเก่า อัปหลังบ้านก่อนแล้วลองใหม่' : 'ไม่สำเร็จ: ' + e.message; }
    finally { wpBusy = false; paint(); }
  }
  window.hubPushOff = async () => { if (!wpGet() || !wpCan()) return; const e = wpGet(); try { const sub = await (await navigator.serviceWorker.ready).pushManager.getSubscription(); if (sub) await sub.unsubscribe(); } catch (x) {} try { await wpCall({ op: 'off', endpoint: e }); } catch (x) {} wpSet(''); };
  // เปิดแอป = ล้างตัวเลขบนไอคอน · ปลายทางของเครื่องเปลี่ยนเอง = สมัครใหม่เงียบ ๆ (ไม่เกินวันละครั้ง)
  if (window.JK_APP === 'money') {
    const seen = () => { if (document.visibilityState !== 'visible') return; try { if (navigator.clearAppBadge) navigator.clearAppBadge().catch(() => {}); if (window.caches) caches.delete('mk-badge').catch(() => {}); } catch (e) {} };
    seen(); document.addEventListener('visibilitychange', seen);
    setTimeout(async () => {
      try {
        if (!wpCan() || window.JK_ROLE !== 'owner' || !wpGet() || Notification.permission !== 'granted' || typeof window.api !== 'function') return;
        const sub = await (await navigator.serviceWorker.ready).pushManager.getSubscription(), d = new Date().toDateString();
        if ((sub && sub.endpoint === wpGet()) || localStorage.getItem('m:wpAt') === d) return;
        localStorage.setItem('m:wpAt', d); await wpJoin();
      } catch (e) {}
    }, 6000);
  }
  /* ⚙ v258 หน้าตั้งค่าแบบรายการ + หน้าย่อย (แบบเดียวกับตั้งค่าของเครื่อง): แถวบอกค่าปัจจุบัน · เปิด/ปิด = สวิตช์ · ออกจากระบบล่างสุดสีแดง
   * หน้า: home profile pay noti look text data(ผู้ใช้) admin(เจ้าของ) · เปิดตรงหน้าได้ hubSettings('pay') */
  const tile = (ic, c) => `<span class="sx-ic" style="--c:${c}" aria-hidden="true">${ICO[ic] || ''}</span>`, NX = `<span class="sx-nx" aria-hidden="true">${ICO.next}</span>`;
  const inRow = (ic, c, t, v, sub) => `${tile(ic, c)}<span class="sx-t">${t}${sub ? `<small>${sub}</small>` : ''}</span>${v ? `<span class="sx-v">${v}</span>` : ''}${NX}`;
  const row = (at, ...r) => `<button type="button" class="sx-r" ${at}>${inRow(...r)}</button>`, aRow = (href, ...r) => `<a class="sx-r" href="${href}">${inRow(...r)}</a>`;
  const tgRow = (at, ic, c, t, on, sub) => `<button type="button" role="switch" aria-checked="${!!on}" class="sx-r" ${at}>${ic ? tile(ic, c) : ''}<span class="sx-t">${t}${sub ? `<small>${sub}</small>` : ''}</span><i class="sx-tg" aria-hidden="true"></i></button>`;
  const grp = (t, body, foot) => `${t ? `<h3 class="sx-h">${t}</h3>` : ''}<div class="sx-g">${body}</div>${foot ? `<p class="sx-f">${foot}</p>` : ''}`;
  let acId = '';
  const acName = a => e2(a.t === 'bank' ? a.bn : a.t === 'pp' ? 'พร้อมเพย์' : 'QR ธนาคาร');
  const bkTile = a => { const b = a.t === 'bank' ? BKC[a.b] || BKC.other : null; return `<span class="sx-bk" style="--c:${b ? b[1] : '#123f7c'}" aria-hidden="true">${b ? b[0] : ICO.qr}</span>`; };
  const acForm = a => grp('', (a.t === 'bank' ? `<label class="sx-r sx-in" for="sxBank"><span>ธนาคาร</span><select id="sxBank"><option value="">เลือก</option>${Object.keys(BKN || {}).map(k => `<option value="${k}"${a.b === k ? ' selected' : ''}>${e2(BKN[k])}</option>`).join('')}</select></label>` + field('sxNo', 'เลขบัญชี', a.v || '', 'ไม่ต้องมีขีด', 'inputmode="numeric" autocomplete="off"') : field('sxNo', 'หมายเลข', '', a.v || 'เบอร์ หรือเลข 13 หลัก', 'inputmode="numeric" autocomplete="off"')) + field('sxHold', 'ชื่อบัญชี', a.n || '', 'ตามบัญชีธนาคาร', 'maxlength="60" autocomplete="off"'), a.t === 'pp' && a.v ? 'พิมพ์หมายเลขเฉพาะเมื่อต้องการเปลี่ยน' : 'เพื่อนใช้ชื่อบัญชีเช็กก่อนโอน');
  const PAR = { name: 'profile', bday: 'profile', avatar: 'profile', acadd: 'pay', aced: 'pay', snd: 'pay' };   // หน้าแม่ของหน้าย่อยชั้นสอง
  const plain = (at, t, v) => `<button type="button" class="sx-r" ${at}><span class="sx-t">${t}</span><span class="sx-v">${v}</span>${NX}</button>`;
  const field = (id, label, val, ph, at) => `<label class="sx-r sx-in" for="${id}">${label ? `<span>${label}</span>` : ''}<input id="${id}" value="${e2(val)}" placeholder="${e2(ph)}" ${at || ''}></label>`;
  const AVC = ['#ffe7c2', '#d8f2e2', '#dbeafe', '#fde2e4', '#ede4ff', '#fff4b8', '#e2e8f0', '#ffd8c2'], MON = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  const BKC = { kbank: ['KB', '#1b8a3a'], scb: ['SCB', '#4e2a84'], bbl: ['BBL', '#1e4598'], ktb: ['KTB', '#0b7fb3'], bay: ['BAY', '#8a6500'], ttb: ['ttb', '#1450e0'], gsb: ['GSB', '#c4126d'], baac: ['ธกส', '#33752f'], ghb: ['GHB', '#b85f00'], uob: ['UOB', '#0b3979'], cimb: ['CIMB', '#7b1f2b'], kkp: ['KKP', '#5b4f96'], lhb: ['LH', '#5f6368'], tisco: ['TISCO', '#12549f'], icbc: ['ICBC', '#c40d1e'], other: ['฿', '#5f645e'] };
  const can = () => typeof window.api === 'function' && /^(owner|user)$/.test(window.JK_ROLE || '');
  const aiLs = () => { try { return localStorage.getItem('m:aiok') || ''; } catch (e) { return ''; } };
  const gc = (op, b) => window.api('money_gacha', Object.assign({ op }, b || {}));
  const snapMe = () => { const s = window.hubSnap && window.hubSnap.get('me'); return (s && s.v && s.v.p && s.v.p.profile) || null; };
  let pg = 'home', ent = 'home', PF = null, PAY = null, BKN = null, D = null, sxMsg = '', sxErr = false;
  const avIn = (av, nm) => /^f\d/.test(av) && window.MKCat && MKCat.av ? MKCat.av(av) : e2(av || (nm || '?').trim().charAt(0));
  const avt = (p, cls) => `<span class="sx-av${cls ? ' ' + cls : ''}" style="background:${AVC[+p.avc || 0] || AVC[0]}" aria-hidden="true">${avIn(p.av, p.nick || p.name)}</span>`;
  const bday = () => { try { return (localStorage.getItem('m:bday') || '').split('-').map(Number); } catch (e) { return []; } };
  const bdOf = () => { const l = bday(), p = PF || {}; return p.bd ? { m: +p.bd.slice(0, 2), d: +p.bd.slice(3), y: +p.bdy || 0, show: !!p.bds } : { m: l[0] || 0, d: l[1] || 0, y: 0, show: true, old: !!l[1] }; };   // old = ตั้งไว้ในเครื่องก่อน v259 ยังไม่เคยส่ง
  const msgHtml = () => `<p class="sx-msg${sxErr ? ' bad' : ''}" role="status">${e2(sxMsg)}</p>`;
  const wait = t => `<p class="sx-wait" role="status">${t}</p>`;
  const payVal = () => { const c = window.hubSnap && window.hubSnap.get('pay'); return c && c.v ? e2(c.v.l || 'ยังไม่ได้ตั้ง') : ''; };
  const PAGES = {
    home: () => {
      const A = window.acctInfo ? window.acctInfo() : null, owner = window.JK_ROLE === 'owner', p = PF || snapMe() || { nick: (() => { try { return localStorage.getItem('m:nick') || ''; } catch (e) { return ''; } })(), name: A && A.name };
      const v = ((document.querySelector('script[src*="hub.js"]') || {}).src || '').match(/v=(\d+)/), th = (PRESETS.find(x => x[0] === get('uiPreset', '')) || [0, ''])[1], fs = +get('fontScale', 1);
      return ['ตั้งค่า', (A && A.role === 'none' ? grp('', `<a class="sx-r act" href="${e2(A.login)}">เข้าสู่ระบบด้วย LINE</a>`, 'เข้าสู่ระบบแล้วใช้ได้ครบทุกอย่าง') : '') +
        (can() ? `<div class="sx-g"><button type="button" class="sx-r sx-me" data-pg="profile">${avt(p, 'm')}<span class="sx-t"><b>${e2(p.nick || p.name || 'โปรไฟล์ของฉัน')}</b><small>แก้ชื่อ รูป และวันเกิด</small></span>${NX}</button></div>` : '') +
        (can() ? grp('เงินและบัญชี', row('data-pg="pay"', 'card', '#1f9d63', 'การรับ-จ่ายเงิน', payVal(), 'บัญชีรับเงิน และชื่อในสลิป') + (A && A.role === 'user' ? row('data-pg="data"', 'cloud', '#3b82d6', 'ข้อมูลและบัญชี', A.drive ? 'เชื่อมไดรฟ์แล้ว' : 'ยังไม่เชื่อมไดรฟ์') : '')) : '') +
        grp('ทั่วไป', (owner && can() ? row('data-pg="noti"', 'bell', '#e5484d', 'แจ้งเตือน', wpOn() ? 'เปิด' : 'ปิด') : '') + (can() && !owner ? row('data-pg="ai"', 'cam', '#2f7de1', 'AI ช่วยอ่านรูปและเสียง', aiLs() === '1' ? 'เปิด' : 'ปิด') : '') + row('data-pg="look"', 'palette', '#8b5cf6', 'หน้าตาแอป', th) + row('data-pg="text"', 'text', '#3b82d6', 'ขนาดตัวอักษร', fs >= 1.2 ? 'ใหญ่มาก' : fs >= 1.1 ? 'ใหญ่' : 'ปกติ') +
          (window.MKCat ? tgRow('data-sw="sound"', 'sound', '#e0713a', 'เสียงและการสั่น', MKCat.soundOn()) : '')) +
        grp('ช่วยเหลือ', row('data-go="fb"', 'chat', '#0d9488', 'แจ้งปัญหา / เสนอแนะ') + (document.getElementById('btnSettings') ? row('data-go="conn"', 'link', '#64748b', 'เชื่อมเครื่อง / ดึงข้อมูลใหม่') : '') + aRow('terms.html', 'doc', '#64748b', 'ข้อตกลงการใช้งาน') + aRow('privacy.html', 'shield', '#64748b', 'นโยบายความเป็นส่วนตัว')) +
        (owner ? grp('เห็นเฉพาะคุณ', row('data-pg="admin"', 'tool', '#475569', 'เครื่องมือผู้ดูแล')) : '') +
        (A && A.role !== 'none' ? `<div class="sx-g"><button type="button" class="sx-r act bad" data-acct="logout">ออกจากระบบ</button></div>` : '') + `<p class="sx-ver">แมวกวัก${v ? ' เวอร์ชัน ' + window.hubVer(v[1]) : ''}</p>`];
    },
    profile: () => {
      const p = PF || snapMe(); if (!p) return ['โปรไฟล์', wait(sxMsg || 'กำลังโหลดโปรไฟล์…')];
      const b = bdOf(), bs = b.d ? b.d + ' ' + MON[b.m - 1] + (b.y ? ' ' + (b.y + 543) : '') : '';
      return ['โปรไฟล์', `<div class="sx-hero"><button type="button" data-pg="avatar" aria-label="เปลี่ยนรูป">${avt(p, 'xl')}<span>เปลี่ยนรูป</span></button></div>` +
        grp('', plain('data-pg="name"', 'ชื่อ', e2(p.nick || p.name || 'ยังไม่ได้ตั้ง')) + plain('data-pg="bday"', 'วันเกิด', bs || 'ยังไม่ได้ตั้ง'), 'เพื่อนเห็นชื่อและรูปนี้ทั้งในแอปและเว็บกลุ่ม')];
    },
    name: () => { const p = PF || snapMe() || {}; return ['ชื่อ', grp('', field('sxNick', '', p.nick || '', p.name || 'ชื่อ LINE', 'maxlength="20" autocomplete="nickname" enterkeyhint="done" aria-label="ชื่อที่เพื่อนเห็น"'), 'ไม่เกิน 20 ตัวอักษร · เว้นว่าง = ใช้ชื่อ LINE') + msgHtml(), 'name']; },
    bday: () => {
      if (!PF) return ['วันเกิด', sxErr ? msgHtml() : wait('กำลังโหลด…')];
      const b = bdOf(), Y = new Date().getFullYear(), opt = (n, cur, f) => Array.from({ length: n }, (_, i) => `<option value="${i + 1}"${cur === i + 1 ? ' selected' : ''}>${f(i)}</option>`).join('');
      return ['วันเกิด', grp('', `<label class="sx-r sx-in" for="sxBd"><span>วันที่</span><select id="sxBd"><option value="0">ไม่ระบุ</option>${opt(31, b.d, i => i + 1)}</select></label><label class="sx-r sx-in" for="sxBm"><span>เดือน</span><select id="sxBm"><option value="0">ไม่ระบุ</option>${opt(12, b.m, i => MON[i])}</select></label><label class="sx-r sx-in" for="sxBy"><span>ปี (พ.ศ.)</span><select id="sxBy"><option value="0">ไม่ระบุ</option>${Array.from({ length: 100 }, (_, i) => `<option value="${Y - i}"${b.y === Y - i ? ' selected' : ''}>${Y - i + 543}</option>`).join('')}</select></label>`, 'แมวจะใส่หมวกฉลองให้ในวันนั้น') + grp('', tgRow('data-sw="bds"', 'users', '#4a7dff', 'ให้เพื่อนเห็นวันเกิด', b.show), 'เพื่อนเห็นแค่วันกับเดือน ไม่เห็นปี' + (b.old ? ' · กดบันทึกเพื่อเริ่มให้เพื่อนเห็น' : '')) + msgHtml(), 'bday'];
    },
    avatar: () => {
      const p = PF || snapMe(); if (!p || !p.avs) return ['เลือกรูป', wait(sxMsg || 'กำลังโหลด…')];
      const cats = window.MKCat && MKCat.avs;
      if (!cats) return ['เลือกรูป', wait('กำลังโหลด…')];
      if (!D) D = { av: p.av || '', avc: +p.avc || 0, tab: (MKCat.avg.find(g => g[2].includes(p.av)) || MKCat.avg[0])[0] };
      const G = MKCat.avg.find(g => g[0] === D.tab), nm = p.nick || p.name, FN = { ny: 'ปีใหม่', cny: 'ตรุษจีน', song: 'สงกรานต์', hallo: 'ฮาโลวีน', loy: 'ลอยกระทง', xmas: 'คริสต์มาส' }; let last = '';
      const cell = (a, i) => { const f = FN[a.replace(/^f\d+/, '')] || '', h = f && f !== last ? `<h4>${f}</h4>` : ''; last = f; return h + `<button type="button" role="radio" aria-checked="${D.av === a}" data-av="${a}" aria-label="${G[1]} ${i + 1}">${avIn(a, nm)}</button>`; };
      return ['เลือกรูป', `<div class="sx-pv">${avt({ av: D.av, avc: D.avc, nick: nm }, 'xl')}<button type="button" class="sx-rnd" data-rnd="1">${ICO.dice}สุ่มให้หน่อย</button></div>` + `<div class="sx-g sx-cols" role="radiogroup" aria-label="สีพื้น">${AVC.map((c, i) => `<button type="button" role="radio" aria-checked="${D.avc === i}" data-avc="${i}" style="--c:${c}" aria-label="สีพื้น ${i + 1}"></button>`).join('')}</div>` + `<div class="sx-tabs" data-k="avt" role="tablist" aria-label="หมวดรูป">${MKCat.avg.map(g => `<button type="button" role="tab" aria-selected="${D.tab === g[0]}" data-v="${g[0]}">${g[1]}</button>`).join('')}</div>` +
        `<div class="sx-avs" style="--av:${AVC[D.avc] || AVC[0]}" role="radiogroup" aria-label="${G[1]}">${G[2].map(cell).join('')}</div>` +
        '' + msgHtml(), 'avatar'];
    },
    ai: () => {
      if (!PAY) return ['AI ช่วยอ่าน', sxErr ? msgHtml() : wait('กำลังโหลด…')];
      return ['AI ช่วยอ่าน', grp('', tgRow('data-sw="ai"', '', '', 'ให้ AI อ่านรูปและเสียง', PAY.ai === '1'), 'เมื่อคุณเลือกรูปสลิป ใบเสร็จ หรืออัดเสียง ไฟล์นั้นจะถูกส่งไปที่ Google Gemini เพื่ออ่านยอด วันที่ และชื่อ แล้วให้คุณตรวจก่อนบันทึก') +
        '<p class="sx-f">ปิดไว้ก็ใช้แอปได้ครบ แค่ใส่ยอดเอง และเพื่อนกดยืนยันสลิปแทน ใช้ค่าเดียวกันกับเว็บแมวกวักใน LINE</p>' + grp('', aRow('privacy.html', 'book', '#64748b', 'นโยบายความเป็นส่วนตัว')) + msgHtml()];
    },
    pay: () => {
      if (!PAY) return ['การรับ-จ่ายเงิน', wait(sxMsg || 'กำลังโหลด…')];
      const m = PAY, L = m.accts || [], nm = (m.snd || []).filter(Boolean);
      return ['การรับ-จ่ายเงิน', `<h3 class="sx-h">รับเงินเข้า</h3><div class="sx-g" role="radiogroup" aria-label="บัญชีที่ใช้รับเงิน">${L.map(a => `<div class="sx-r sx-ac"><button type="button" role="radio" aria-checked="${a.on}" data-use="${a.id}">${bkTile(a)}<span class="sx-t">${acName(a)}<small>${e2([a.v ? (a.t === 'bank' ? '•••• ' + a.v.slice(-4) : a.v) : '', a.n].filter(Boolean).join(' · ')) || 'ยังไม่มีชื่อบัญชี'}</small></span><span class="sx-ok" aria-hidden="true">${a.on ? ICO.check : ''}</span></button><button type="button" class="sx-i" data-ac="${a.id}" aria-label="แก้ไข ${acName(a)}">${ICO.info}</button></div>`).join('')}<button type="button" class="sx-r" data-pg="acadd"><span class="sx-ic sx-add" aria-hidden="true">${ICO.plus}</span><span class="sx-t sx-lk">เพิ่มบัญชี</span></button></div><p class="sx-f">${L.length > 1 ? 'แตะเลือกบัญชีที่ให้เพื่อนโอนเข้า เปลี่ยนได้ตลอด' : L.length ? 'เพื่อนเห็นบัญชีนี้ตอนจะโอนให้คุณ' : 'เพิ่มไว้แล้วเพื่อนจะเห็นตอนโอนให้คุณ ไม่ต้องส่งเลขเอง'}</p>` + msgHtml() +
        grp('ตรวจสลิป', row('data-pg="snd"', 'user', '#8b5cf6', 'ชื่อจริงในสลิป', nm.length ? e2(nm[0]) : '<em>เพิ่ม</em>', 'ไทยและอังกฤษ') + tgRow('data-sw="man"', 'check', '#0d9488', 'ให้แมวตรวจให้', !m.man), m.man ? 'ปิดอยู่ · คุณต้องกดยืนยันเองทุกใบ' : 'สลิปผ่านการตรวจ = ติ๊กจ่ายแล้วให้เลย กดยกเลิกได้') +
        `<p class="sx-f sx-end">ใช้ร่วมกับเว็บแมวกวักใน LINE ตั้งที่เดียวพอ<br>แมวกวักโอนเงินหรือดูยอดในบัญชีไม่ได้</p>`];
    },
    acadd: () => { if (!D) D = { t: 'bank' }; return ['เพิ่มบัญชี', seg('act', [['bank', 'ธนาคาร'], ['pp', 'พร้อมเพย์']], D.t) + '<div style="height:16px"></div>' + acForm({ t: D.t, n: (((PAY || {}).accts || []).find(x => x.n) || {}).n || '' }) + msgHtml(), 'acadd']; },
    aced: () => {
      const a = ((PAY || {}).accts || []).find(x => x.id === acId); if (!a) return ['บัญชี', wait(sxMsg || 'กำลังโหลด…')];
      return [acName(a), (a.t === 'bank' || a.t === 'pp' ? acForm(a) : grp('', field('sxHold', 'ชื่อบัญชี', a.n, 'ตามบัญชีธนาคาร', 'maxlength="60" autocomplete="off"'), 'QR ที่อัปไว้ในเว็บแมวกวัก · เปลี่ยนรูปได้ที่เว็บ')) + grp('', '<button type="button" class="sx-r act bad" data-save="acdel">ลบบัญชีนี้</button>') + msgHtml(), 'aced'];
    },
    snd: () => {
      const m = PAY || {}, sp = t => { const i = String(t || '').indexOf(' '); return i < 0 ? [t || '', ''] : [t.slice(0, i), t.slice(i + 1)]; }, th = sp((m.snd || [])[0]), en = sp((m.snd || [])[1]), at = 'maxlength="30" autocomplete="off"' + (m.sndNext ? ' readonly' : '');
      return ['ชื่อจริงในสลิป', grp('ภาษาไทย', field('sxThF', 'ชื่อ', th[0], 'ตามสลิป', at) + field('sxThL', 'นามสกุล', th[1], 'ตามสลิป', at)) + grp('ภาษาอังกฤษ (ถ้ามี)', field('sxEnF', 'First name', en[0], '', at + ' autocapitalize="words"') + field('sxEnL', 'Last name', en[1], '', at + ' autocapitalize="words"'), m.sndNext ? 'เปลี่ยนได้อีกครั้งวันที่ ' + e2(m.sndNext) : 'แมวใช้เทียบกับสลิปทั้งตอนรับและจ่าย บางธนาคารแสดงชื่ออังกฤษ · เปลี่ยนได้ 3 ครั้งใน 30 วัน') + msgHtml(), m.sndNext ? '' : 'snd'];
    },
    noti: () => ['แจ้งเตือน', wpHtml()],
    look: () => ['หน้าตาแอป', `<h3 class="sx-h">โหมดสี</h3>${seg('theme', [['auto', 'ตามเครื่อง'], ['light', 'สว่าง'], ['dark', 'มืด']], window.hubTheme ? hubTheme.get() : 'auto')}
      <h3 class="sx-h">ธีม</h3><div class="ui-preset" data-k="preset">${PRESETS.map(([v, l, hero, paper, acc]) => `<button type="button" aria-pressed="${v === get('uiPreset', '')}" data-v="${v}"><span class="mk" style="--mk-hero:${hero};--mk-paper:${paper};--mk-acc:${acc}"><i></i><b></b><em></em></span>${l}</button>`).join('')}</div>
      <h3 class="sx-h">ลายพื้นหลัง</h3><div class="ui-sw" data-k="bg">${BGS.map(([v, l]) => `<button type="button" aria-pressed="${v === hubBg.get()}" data-v="${v}"><i class="pv" data-bg="${v}" data-tint="${hubBg.tint()}"></i><span>${l}</span></button>`).join('')}
        <button type="button" aria-pressed="${hubBg.get() === 'photo'}" data-v="photo"><i class="pv pv-photo" data-bg="${get('bgPhoto', '') ? 'photo' : 'plain'}" data-tint="${hubBg.tint()}">${get('bgPhoto', '') ? '' : ICO.cam}</i><span>รูปของฉัน</span></button></div>
      ${hubBg.get() === 'photo' ? `<div class="ui-photo">${seg('soft', [['1', 'จางนุ่ม (อ่านง่าย)'], ['0', 'ชัด']], get('bgSoft', true) ? '1' : '0')}<button type="button" class="ui-mini" data-go="photo">เปลี่ยนรูป</button></div>` : ''}
      <h3 class="sx-h">สีพื้นหลัง</h3><div class="ui-sw tint" data-k="tint">${TINTS.map(([v, l]) => `<button type="button" aria-pressed="${v === hubBg.tint()}" data-v="${v}"><i class="pv" data-bg="${hubBg.get()}" data-tint="${v}"></i><span>${l}</span></button>`).join('')}</div>`],
    text: () => ['ขนาดตัวอักษร', `<div class="sx-g sx-pre"><b>ข้าวมันไก่</b><b class="num">฿60</b><small>ตัวอย่างขนาดที่เลือก</small></div>` + `<div class="sx-g" role="radiogroup" aria-label="ขนาดตัวอักษร" data-k="scale">${[[1, 'ปกติ'], [1.1, 'ใหญ่'], [1.2, 'ใหญ่มาก']].map(([v, l]) => { const on = v === +get('fontScale', 1); return `<button type="button" class="sx-r" role="radio" aria-checked="${on}" data-v="${v}"><span class="sx-t">${l}</span>${on ? `<span class="sx-ok" aria-hidden="true">${ICO.check}</span>` : ''}</button>`; }).join('')}</div>`],
    data: () => { const A = window.acctInfo ? window.acctInfo() : {}, dv = A.drive;
      return ['ข้อมูลและบัญชี', grp('Google ไดรฟ์', `<div class="sx-r">${tile('cloud', '#3b82d6')}<span class="sx-t">${dv ? 'เชื่อมแล้ว' : 'ยังไม่ได้เชื่อม'}<small>${dv ? e2(dv.email || 'ข้อมูลเงินของคุณอยู่ในไดรฟ์ของคุณเอง') : 'จดในเครื่องได้ก่อน เชื่อมไว้สำรองข้อมูล'}${A.dirty ? ` · รอบันทึก ${A.dirty} รายการ` : ''}</small></span></div><button type="button" class="sx-r act" data-acct="drive">${dv ? 'เชื่อมไดรฟ์อีกครั้ง' : 'เชื่อมไดรฟ์'}</button>${dv ? `<a class="sx-r act" href="https://docs.google.com/spreadsheets/d/${e2(dv.id)}" target="_blank" rel="noopener">เปิดชีตข้อมูล</a>` : ''}`, 'แมวกวักเก็บรายรับรายจ่ายไว้ในไดรฟ์ของคุณ คนอื่นไม่เห็น') +
        grp('บัญชี', '<button type="button" class="sx-r act bad" data-acct="delete">ลบบัญชี</button>', 'ลบชื่อ บัญชีรับเงิน การ์ด และเพื่อน · มีให้ยืนยันก่อนลบ')]; },
    admin: () => ['เครื่องมือผู้ดูแล', grp('', row('data-go="stat"', 'pulse', '#1f9d63', 'สถานะระบบและโควตา') + aRow('admin.html', 'users', '#3b82d6', 'ผู้ใช้และการตั้งค่าระบบ') + aRow('chars.html', 'face', '#8b5cf6', 'ตัวละคร'), 'ผู้ใช้คนอื่นไม่เห็นเมนูนี้')]
  };
  function uiPaint(dlg, keep) {
    if (!PAGES[pg]) pg = 'home';
    const b = dlg.querySelector('#uiBody'), y = b.scrollTop, [t, h, save] = PAGES[pg](), home = pg === 'home', sv = dlg.querySelector('.sx-sv');
    dlg.querySelector('h2').textContent = t; dlg.classList.toggle('sx-l2', !home);
    dlg.querySelector('.sx-back').hidden = home; dlg.querySelector('.ui-x').hidden = !home; sv.hidden = !save; sv.dataset.save = save || ''; sv.textContent = 'บันทึก'; sv.disabled = !((save === 'avatar' && D && D.chg) || (save === 'bday' && bdOf().old));
    b.innerHTML = h; b.scrollTop = keep ? y : 0;
    const tb = b.querySelector('.sx-tabs [aria-selected="true"]'); if (tb) tb.parentElement.scrollLeft = tb.offsetLeft - (tb.parentElement.clientWidth - tb.offsetWidth) / 2;
  }
  function uiGo(dlg, to, back) {
    pg = to; D = null; sxMsg = ''; sxErr = false; if (to !== 'noti') wpMsg = '';
    uiPaint(dlg); uiLoad(dlg);
    const b = dlg.querySelector('#uiBody'); b.classList.remove('sx-in-r', 'sx-in-l'); void b.offsetWidth; b.classList.add(back ? 'sx-in-l' : 'sx-in-r');
    dlg.querySelector('h2').focus({ preventScroll: true });
  }
  async function uiLoad(dlg) {   // ดึงเฉพาะหน้าที่ต้องใช้ · ออกจากหน้านั้นแล้ว = ไม่วาดทับ
    const at = pg, top = PAR[at] || at, need = top === 'profile' ? 'profile' : top === 'pay' || top === 'ai' ? 'payme' : ''; if (!need || !can()) return;
    if (top === 'profile' ? PF : PAY) return;
    try {
      const r = await gc(need);
      if (need === 'profile') { PF = r.profile; if (PF.bd) try { localStorage.setItem('m:bday', PF.bd); } catch (x) {} } else { if (!r.pay) throw new Error('หลังบ้านยังเป็นรุ่นเก่า'); PAY = r.pay; BKN = r.banks; paySnap(); ppSync(r); }
      if (pg === at && dlg.open && !D && dlg.querySelector('.sx-sv').disabled) uiPaint(dlg, true);
    } catch (e) { if (pg === at) { sxErr = true; sxMsg = 'โหลดไม่สำเร็จ: ' + e.message; uiPaint(dlg, true); } }
  }
  const paySnap = () => { try { if (PAY.ai != null) localStorage.setItem('m:aiok', PAY.ai); } catch (e) {} const a = (PAY.accts || []).find(x => x.on); if (window.hubSnap) window.hubSnap.set('pay', { l: a ? (a.t === 'bank' ? a.bn : a.t === 'pp' ? 'พร้อมเพย์' : 'QR ธนาคาร') : '' }); };   // เก็บแค่ชื่อธนาคาร ไม่เก็บเลขบัญชี
  const val = id => { const e = document.getElementById(id); return e ? e.value.trim().replace(/\s+/g, ' ') : ''; };
  const ppSync = async r => { const now = String(get('ppId', '') || ''); if (r.ppUse === undefined && now && now === get('ppSrv', '')) r.ppUse = ''; if (r.ppUse === undefined) return; put('ppSrv', r.ppUse); if (now === r.ppUse) return;   /* เบอร์ที่เคยมาจากรายการแล้วถูกลบในเว็บ = ล้างในเครื่องด้วย */ put('ppId', r.ppUse); try { await window.api('money_cfg_set', { pp: r.ppUse }); } catch (e) {} document.dispatchEvent(new Event('mk:pp')); };   // QR ทวงเงินในแอปใช้เบอร์เดียวกับที่ ✓
  async function acSend(a) {
    const r = await gc('payme', { acct: a }); if (!r.pay || !r.pay.accts) throw new Error('หลังบ้านยังเป็นรุ่นเก่า');
    PAY = r.pay; BKN = r.banks; paySnap();
    await ppSync(r);
    return r;
  }
  async function uiSave(dlg, k, btn) {
    const say = (t, bad) => { sxMsg = t; sxErr = !!bad; const m = dlg.querySelector('.sx-msg'); if (m) { m.textContent = t; m.classList.toggle('bad', !!bad); m.scrollIntoView({ block: 'nearest' }); } };
    if (btn.disabled) return; const txt = btn.textContent, from = pg, digits = t => t.replace(/\D/g, '');
    const done = () => { if (dlg.open && pg === from) uiGo(dlg, PAR[from] || 'home', true); };
    try {
      if (k === 'bday') {
        const d = +val('sxBd'), m = +val('sxBm'), y = +val('sxBy'), show = (dlg.querySelector('[data-sw="bds"]') || { getAttribute: () => '' }).getAttribute('aria-checked') === 'true';
        if (!!d !== !!m) return say('เลือกให้ครบทั้งวันที่และเดือน', true);
        if (y && !d) return say('เลือกวันที่และเดือนด้วย', true);
        if (d === 29 && m === 2 && y && new Date(y, 1, 29).getMonth() !== 1) return say('ปีนี้ไม่มีวันที่ 29 ก.พ.', true);
        if (d > [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1]) return say('เดือนนี้ไม่มีวันที่ ' + d, true);
        btn.disabled = true; btn.textContent = 'กำลังบันทึก';
        const np = (await gc('profile', { bd: { d, m, y, show } })).profile; if (np.bd === undefined) throw new Error('หลังบ้านยังเป็นรุ่นเก่า'); PF = np;
        try { if (d) localStorage.setItem('m:bday', String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0')); else localStorage.removeItem('m:bday'); } catch (x) {}
        return done();
      }
      const busyOn = () => { btn.disabled = true; btn.textContent = 'กำลังบันทึก'; };
      if (k === 'name' || k === 'avatar') {
        const set = k === 'name' ? { nick: val('sxNick') } : { av: D.av, avc: D.avc }; busyOn();
        PF = (await gc('profile', set)).profile;
        try { localStorage.setItem('m:nick', PF.nick || ''); } catch (x) {}
        if (window.hubSnap) { const s = window.hubSnap.get('me'); window.hubSnap.set('me', Object.assign({}, s && s.v, { p: { profile: PF } })); }
        document.dispatchEvent(new CustomEvent('mk:profile', { detail: PF })); return done();
      }
      if (/^ac(add|ed|del)$/.test(k)) {
        const a = (PAY.accts || []).find(x => x.id === acId) || {}, t = k === 'acadd' ? D.t : a.t, v = digits(val('sxNo')), n = val('sxHold'), bk = val('sxBank');
        if (k === 'acdel') { if (!(await window.askOk('ลบ ' + (a.bn || 'พร้อมเพย์') + ' ออกจากรายการ?' + (a.on && PAY.accts.length > 1 ? '\nบัญชีถัดไปจะถูกใช้รับเงินแทน' : ''), { ok: 'ลบ', danger: true }))) return; }
        else {
          if (t === 'bank' && !bk) return say('เลือกธนาคารก่อน', true);
          if (t === 'bank' && !/^\d{10,15}$/.test(v)) return say('เลขบัญชีต้องเป็นตัวเลข 10 ถึง 15 หลัก', true);
          if (t === 'pp' && (v || k === 'acadd') && !/^(0\d{9}|\d{13}|\d{15})$/.test(v)) return say('พร้อมเพย์ต้องเป็นเบอร์ 10 หลัก หรือเลข 13 หลัก', true);
          if (!n) return say('ใส่ชื่อบัญชีด้วย เพื่อนใช้เช็กก่อนโอน', true);
        }
        busyOn(); await acSend(k === 'acadd' ? { op: 'add', t, v, b: bk, n } : k === 'aced' ? { op: 'edit', id: acId, v, b: bk, n } : { op: 'del', id: acId }); return done();
      }
      const p = {}, m = PAY;
      if (k === 'snd') { const s = { thF: val('sxThF'), thL: val('sxThL'), enF: val('sxEnF'), enL: val('sxEnL') }; p.snd = s; if ((s.thF && !s.thL) || (s.enF && !s.enL)) return say('ใส่นามสกุลด้วย แมวจะได้แยกคนชื่อซ้ำได้', true); }
      if (!Object.keys(p).length) return done();
      busyOn();
      const r = await gc('payme', { set: p }); if (!r.pay) throw new Error('หลังบ้านยังเป็นรุ่นเก่า');
      PAY = r.pay; BKN = r.banks; paySnap();
      done(); if (r.okN && pg === 'pay') { sxErr = false; sxMsg = 'แมวตรวจสลิปที่ค้างผ่านให้ ' + r.okN + ' บิล'; uiPaint(dlg, true); }
    } catch (e) { btn.disabled = false; btn.textContent = txt; say('บันทึกไม่สำเร็จ: ' + e.message, true); }
  }
  function uiOpen(to) {
    bgCss();   // ตัวอย่างลายในตั้งค่า
    let dlg = document.getElementById('uiDlg');
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 'uiDlg'; dlg.className = 'ui-dlg sx';
      dlg.innerHTML = `<div class="ui-head"><button type="button" class="sx-back" aria-label="กลับ" hidden>${ICO.back}</button><h2 tabindex="-1" autofocus>ตั้งค่า</h2><button type="button" class="icon-btn ui-x" aria-label="ปิด">✕</button><button type="button" class="sx-sv" hidden>บันทึก</button></div><div id="uiBody"></div>`;
      document.body.appendChild(dlg);
      const chg = e => { if (e.target.closest('.sx-in')) dlg.querySelector('.sx-sv').disabled = false; }; dlg.addEventListener('input', chg); dlg.addEventListener('change', chg);
      dlg.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.closest('.sx-in input')) { e.preventDefault(); dlg.querySelector('.sx-sv').click(); } });
      dlg.querySelector('.ui-x').onclick = () => dlg.close();
      dlg.addEventListener('click', async e => {
        if (e.target === dlg) return dlg.close();
        const q = s => e.target.closest(s); let b;
        if (q('.sx-back')) return pg === ent ? dlg.close() : uiGo(dlg, PAR[pg] || 'home', true);
        if ((b = q('[data-pg]'))) return uiGo(dlg, b.dataset.pg);
        if ((b = q('[data-ac]'))) { acId = b.dataset.ac; return uiGo(dlg, 'aced'); }
        if ((b = q('[data-use]'))) {   // เลือกบัญชีรับเงิน: ✓ ย้ายทันที ส่งหลังบ้านตามหลัง · ไม่สำเร็จ = ย้ายกลับ
          const L = PAY.accts, on = L.filter(x => x.on); if (dlg._ac || (on.length === 1 && on[0].id === b.dataset.use)) return;
          const old = L.map(x => x.on), id = b.dataset.use; dlg._ac = 1; L.forEach(x => { x.on = x.id === id; }); sxMsg = ''; uiPaint(dlg, true);
          try { await acSend({ op: 'use', id }); } catch (x) { L.forEach((a, i) => { a.on = old[i]; }); sxErr = true; sxMsg = 'เปลี่ยนไม่สำเร็จ: ' + x.message; try { const r = await gc('payme'); if (r.pay && r.pay.accts) { PAY = r.pay; paySnap(); ppSync(r); if ((r.pay.accts.find(a => a.on) || {}).id === id) { sxErr = false; sxMsg = ''; } } } catch (y) {} }   // ตอบช้าแต่หลังบ้านเปลี่ยนแล้ว = ถามซ้ำก่อนบอกว่าไม่สำเร็จ
          dlg._ac = 0; if (dlg.open && pg === 'pay') uiPaint(dlg, true); return;
        }
        b = q('[data-v]'); const box = b && b.parentElement;
        if (b && box && box.dataset.k) {
          const v = b.dataset.v, k = box.dataset.k;
          if (k === 'avt' && D) D.tab = v;
          if (k === 'act' && D) { D.t = v; sxMsg = ''; }
          if (k === 'theme' && window.hubTheme) hubTheme.set(v);
          if (k === 'scale') hubScale.set(Number(v));
          if (k === 'preset') { put('uiPreset', v); applyPreset(); }
          if (k === 'bg' && v === 'photo' && !get('bgPhoto', '')) { pickPhoto().then(() => uiPaint(dlg, true)); return; }
          if (k === 'bg') hubBg.set(v);
          if (k === 'soft') { put('bgSoft', v === '1'); applyBg(); }
          if (k === 'tint') hubBg.setTint(v);
          uiPaint(dlg, true); return;
        }
        if ((b = q('[data-sw]'))) {
          const on = b.getAttribute('aria-checked') !== 'true';
          if (b.dataset.sw === 'sound') { try { localStorage.setItem('m:sound', on ? '1' : '0'); } catch (x) {} if (on && window.MKCat) MKCat.ding(); b.setAttribute('aria-checked', on); return; }
          if (b.dataset.sw === 'bds') { b.setAttribute('aria-checked', on); dlg.querySelector('.sx-sv').disabled = false; return; }
          if (b.dataset.sw === 'ai') { if (b.disabled) return; b.disabled = true; b.setAttribute('aria-checked', on); try { PAY = (await window.aiSave(on)).pay; } catch (x) { b.setAttribute('aria-checked', !on); const m = dlg.querySelector('.sx-msg'); if (m) { m.textContent = 'เปลี่ยนไม่สำเร็จ: ' + x.message; m.classList.add('bad'); } } b.disabled = false; return; }
          if (b.dataset.sw === 'man') { if (b.disabled) return; b.disabled = true; b.setAttribute('aria-checked', on); try { const r = await gc('payme', { set: { man: !on } }); PAY = r.pay; const f = b.closest('.sx-g').nextElementSibling; if (f) f.textContent = on ? 'สลิปผ่านการตรวจ = ติ๊กจ่ายแล้วให้เลย กดยกเลิกได้' : 'ปิดอยู่ · คุณต้องกดยืนยันเองทุกใบ'; } catch (x) { b.setAttribute('aria-checked', !on); const m = dlg.querySelector('.sx-msg'); if (m) { m.textContent = 'เปลี่ยนไม่สำเร็จ: ' + x.message; m.classList.add('bad'); } } b.disabled = false; return; }   // ไม่วาดใหม่ทั้งหน้า (กันช่องที่พิมพ์ค้างหาย)
        }
        if (q('[data-rnd]') && D) {   // 🎲 สุ่มตัวละคร + สีพื้น (ไม่ซ้ำตัวเดิม · ยังไม่บันทึกจนกว่าจะกด)
          const L = MKCat.avs.filter(a => a !== D.av), a = L[Math.floor(Math.random() * L.length)]; D.av = a; D.avc = Math.floor(Math.random() * AVC.length); D.tab = MKCat.avg.find(g => g[2].includes(a))[0]; D.chg = 1; if (window.MKCat && MKCat.ding) MKCat.ding();
          uiPaint(dlg); const p = dlg.querySelector('.sx-pv .sx-av'), z = dlg.querySelector('[data-rnd]'); if (p) p.classList.add('pop'); if (z) z.focus({ preventScroll: true }); return;
        }
        if ((b = q('[data-av],[data-avc]')) && D) {
          if (b.dataset.av != null) D.av = b.dataset.av; else D.avc = +b.dataset.avc; D.chg = true; dlg.querySelector('.sx-sv').disabled = false;
          b.parentElement.querySelectorAll('[role=radio]').forEach(x => x.setAttribute('aria-checked', x === b));
          const x = dlg.querySelector('.sx-av.xl'), P = PF || snapMe() || {}; x.style.background = AVC[D.avc]; dlg.querySelector('.sx-avs').style.setProperty('--av', AVC[D.avc]); x.innerHTML = avIn(D.av, P.nick || P.name); return;
        }
        if ((b = q('[data-save]'))) return uiSave(dlg, b.dataset.save, b);
        if ((b = q('[data-acct]')) && window.acctAct) { window.acctAct(b.dataset.acct, dlg); return; }
        if ((b = q('[data-wp]'))) { wpAct(b.dataset.wp, () => { if (pg === 'noti') uiPaint(dlg, true); }); return; }
        if (q('[data-go="photo"]')) { pickPhoto().then(() => uiPaint(dlg, true)); return; }
        if (q('[data-go="conn"]')) { dlg.close(); document.getElementById('btnSettings').click(); }
        if (q('[data-go="stat"]')) { dlg.close(); hubStatus(); }
        if (q('[data-go="fb"]')) { dlg.close(); hubFeedback(); }
      });
    }
    pg = typeof to === 'string' && PAGES[to] && (can() || !/^(profile|pay|noti|name|bday|avatar|acadd|aced|snd)$/.test(to)) ? to : 'home'; ent = pg; D = null; sxMsg = ''; sxErr = false; wpMsg = ''; PF = null; PAY = null;
    if (!dlg.open) dlg.showModal(); uiPaint(dlg); uiLoad(dlg);
  }
  window.hubSettings = uiOpen;
  /* 💬 แจ้งปัญหา / เสนอแนะ: โหลด mkfb.js ตอนกด · ส่งด้วย key (เจ้าของ) หรือ sess (ผู้ใช้) · ยังไม่เชื่อมเครื่อง = บอกให้เชื่อมก่อน */
  let fbP = null;
  window.hubFeedback = async function (o) {
    let key = ''; try { key = (JSON.parse(localStorage.getItem('cfg') || '{}') || {}).key || ''; } catch (e) {}
    if (!key) { uiAlert('เชื่อมบัญชี LINE ก่อนนะ แมวกวักจะได้ตอบกลับคุณได้ (⚙ ตั้งค่า → บัญชี)'); return; }
    const v = ((document.querySelector('script[src*="hub.js"]') || {}).src || '').match(/v=(\d+)/);
    try {
      fbP = fbP || new Promise((ok, no) => { const sc = document.createElement('script'); sc.src = 'mkfb.js' + (v ? '?v=' + v[1] : ''); sc.onload = ok; sc.onerror = () => { fbP = null; no(new Error('โหลดหน้าแจ้งปัญหาไม่สำเร็จ ตรวจเน็ตแล้วลองใหม่')); }; document.head.appendChild(sc); });
      await fbP;
    } catch (e) { uiAlert(e.message); return; }
    const post = async (action, p) => {
        if (!navigator.onLine) throw new Error('ออฟไลน์อยู่ ต่อเน็ตแล้วกดส่งอีกครั้งนะ');
        const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 25000);
        let d;
        try {
          const r = await fetch(window.JK_MONEY_API, { method: 'POST', body: JSON.stringify(Object.assign({ action }, /^u-/.test(key) ? { sess: key.slice(2) } : { key }, p || {})), redirect: 'follow', signal: ac.signal });
          d = await r.json();
        } catch (e) { throw new Error(e && e.name === 'AbortError' ? 'ระบบตอบช้าเกินไป ลองใหม่อีกครั้ง' : 'ส่งไม่สำเร็จ ตรวจเน็ตแล้วลองใหม่'); }
        finally { clearTimeout(tm); }
        if (!d || !d.ok) throw new Error((d && d.error) || 'ส่งไม่สำเร็จ ลองใหม่อีกครั้ง');
        return d;
    };
    MKFb.open(Object.assign({ page: location.pathname.split('/').pop() + location.hash.split('?')[0], cv: v ? 'v' + v[1] : '',
      send: p => post('feedback', p), mine: () => post('feedback_mine') }, o || {}));
  };
  (() => {
    const top = document.querySelector('header.top');
    if (!top) return;
    let act = top.querySelector('.top-actions');
    if (!act) { act = document.createElement('div'); act.className = 'top-actions'; top.appendChild(act); }
    const g = document.createElement('button');
    g.type = 'button'; g.className = 'icon-btn ui-gear'; g.title = 'ตั้งค่า'; g.setAttribute('aria-label', 'ตั้งค่า');
    g.innerHTML = ICO.cog; g.onclick = uiOpen;
    act.appendChild(g);
    // ⟳ / 🔒 เป็นไอคอนเส้นชุดเดียวกัน
    act.querySelectorAll('#btnSync').forEach(b => { if (b.textContent.trim() === '⟳') b.innerHTML = ICO.refresh; });
    const lk = document.getElementById('btnLock'); if (lk) lk.innerHTML = ICO.vault;
  })();

  function PAGE_EARLY() { return ['money', 'vault', 'split'].find(c => document.body.classList.contains(c)); }
  /* ---------- 🎙 ปุ่มไมค์ในช่องจด: อัดเสียง → แปลงเป็น WAV 16k → AI ถอด + แปลงเป็นคำสั่ง → ใส่ในช่องให้ตรวจก่อนกด ＋ ---------- */
  (() => {
    const T = { money: ['#mInput', 'จดเงิน'] }[PAGE_EARLY()];
    if (!T || !navigator.mediaDevices || !window.MediaRecorder) return;
    const input = document.querySelector(T[0]);
    if (!input) return;
    const sayQ = new URLSearchParams(location.search).get('say');   // มาจากปุ่ม "ไปหน้า…" ของไมค์หน้าอื่น
    if (sayQ) { history.replaceState(null, '', location.pathname + location.hash); setTimeout(() => { input.value = sayQ; input.focus(); }, 400); }
    const mic = document.createElement('button');
    mic.type = 'button'; mic.className = 'icon-btn mic-btn'; mic.title = 'พูดแทนพิมพ์'; mic.setAttribute('aria-label', 'พูดแทนพิมพ์');
    mic.innerHTML = ICO.mic;
    const wrap = document.createElement('span'); wrap.className = 'in-wrap';
    input.parentElement.insertBefore(wrap, input); wrap.appendChild(input); wrap.appendChild(mic);
    const tip = document.createElement('p'); tip.className = 'mic-tip'; tip.hidden = true;
    input.form.insertAdjacentElement('afterend', tip);
    const say = (h, ms) => { tip.innerHTML = h; tip.hidden = false; clearTimeout(say.t); if (ms) say.t = setTimeout(() => { tip.hidden = true; }, ms); };
    let rec = null, chunks = [], stream = null, timer = null, ph = input.placeholder;
    const stop = () => { if (rec && rec.state === 'recording') rec.stop(); };
    async function toWav(blob) {
      const AC = window.AudioContext || window.webkitAudioContext;
      const ac = new AC(); const buf = await ac.decodeAudioData(await blob.arrayBuffer()); ac.close && ac.close();
      const rate = 16000, len = Math.ceil(buf.duration * rate);
      const off = new OfflineAudioContext(1, len, rate); const src = off.createBufferSource(); src.buffer = buf; src.connect(off.destination); src.start();
      const pcm = (await off.startRendering()).getChannelData(0);
      const dv = new DataView(new ArrayBuffer(44 + pcm.length * 2)), w = (o, t) => [...t].forEach((c, i) => dv.setUint8(o + i, c.charCodeAt(0)));
      w(0, 'RIFF'); dv.setUint32(4, 36 + pcm.length * 2, true); w(8, 'WAVEfmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
      dv.setUint32(24, rate, true); dv.setUint32(28, rate * 2, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true); w(36, 'data'); dv.setUint32(40, pcm.length * 2, true);
      for (let i = 0; i < pcm.length; i++) dv.setInt16(44 + i * 2, Math.max(-1, Math.min(1, pcm[i])) * 0x7fff, true);
      let bin = ''; const u8 = new Uint8Array(dv.buffer);
      for (let i = 0; i < u8.length; i += 0x8000) bin += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
      return { data: btoa(bin), sec: buf.duration };
    }
    mic.onclick = async () => {
      if (rec && rec.state === 'recording') return stop();
      if (mic.classList.contains('busy')) return;
      try { if (!(await window.aiGate(true))) return; } catch (e) { say('🎙 ' + e.message, 5000); return; }
      try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
      catch (e) { say('🎙 ใช้ไมค์ไม่ได้ ลองอนุญาตไมโครโฟนให้แอปในตั้งค่าของเครื่อง', 6000); return; }
      chunks = []; rec = new MediaRecorder(stream);
      rec.ondataavailable = e => e.data.size && chunks.push(e.data);
      rec.onstop = async () => {
        clearTimeout(timer); stream.getTracks().forEach(t => t.stop());
        mic.classList.remove('rec'); mic.classList.add('busy'); input.placeholder = 'กำลังฟัง…';
        say('🎙 กำลังถอดเสียง…');
        try {
          const blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' });
          if (blob.size < 1500) throw new Error('เสียงสั้นเกินไป');
          const wav = await toWav(blob);
          if (wav.sec < 0.6) throw new Error('เสียงสั้นเกินไป');
          if (typeof window.api !== 'function') throw new Error('ยังไม่ได้เชื่อมเครื่อง');
          const r = await window.api('ai_voice', { data: wav.data, mime: 'audio/wav', page: PAGE_EARLY() });
          if (!r.text || !r.cmd) { say('🎙 ไม่ได้ยินคำพูดชัดๆ ลองใหม่ใกล้ไมค์อีกนิด', 5000); return; }
          const cmd = r.cmd;
          input.value = cmd; input.focus(); input.dispatchEvent(new Event('input', { bubbles: true }));
          const esc2 = x => String(x).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
          say(`🎙 ได้ยินว่า "${esc2(r.text)}" · ตรวจแล้วแตะ ＋ เพื่อ${T[1]}`, 12000);
        } catch (e) { say('🎙 ' + (e.message || 'ถอดเสียงไม่สำเร็จ'), 6000); }
        finally { mic.classList.remove('busy'); input.placeholder = ph; }
      };
      rec.start(); mic.classList.add('rec'); input.placeholder = 'กำลังฟัง… แตะไมค์อีกครั้งเมื่อพูดจบ';
      say('🔴 กำลังอัด… พูดได้เลย แล้วแตะไมค์อีกครั้ง (สูงสุด 30 วินาที)');
      timer = setTimeout(stop, 30000);
    };
  })();

  /* ---------- แถบ รายรับ-จ่าย / หารกัน / ค้างกัน + ปุ่มสลิป: ไอคอนเส้น ---------- */
  document.querySelectorAll('#mSec a').forEach(a => { const k = { money: 'money', split: 'split', owe: 'users' }[a.dataset.s]; if (k) a.insertAdjacentHTML('afterbegin', `<i class="sec-ico" aria-hidden="true">${ICO[k]}</i>`); });
  const snap = document.getElementById('btnSnap');
  if (snap && /📷/.test(snap.textContent) && snap.closest('.mo-quick')) snap.innerHTML = ICO.cam + '<small>สลิป</small>';

  /* ---------- ช่องค้นหา: ไอคอนแว่นขยายแบบเส้น ---------- */
  (() => {
    const si = document.getElementById('searchInput');
    if (!si || si.parentElement.classList.contains('srch')) return;
    const w = document.createElement('label'); w.className = 'srch';
    si.parentElement.insertBefore(w, si); w.appendChild(si);
    w.insertAdjacentHTML('afterbegin', `<i aria-hidden="true">${sv('<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>')}</i>`);
  })();

  /* ---------- 🗒 หน้าว่าง: ไอคอนของหมวด + ปุ่มเริ่มใช้ (ไม่ใส่ปุ่มในผลค้นหาที่ไม่เจอ) ---------- */
  const PAGE = ['money', 'vault', 'split'].find(c => document.body.classList.contains(c));
  const START = {
    money: ['＋ จดรายการแรก', () => { if (typeof openJod === 'function') { openJod(); return null; } return document.getElementById('mInput'); }],
    vault: ['＋ เพิ่มรหัสแรก', () => document.getElementById('btnAdd'), true],
  };
  function decorateEmpty(root) {
    (root.querySelectorAll ? root : document).querySelectorAll('.empty:not(.small):not([data-dec])').forEach(el => {
      el.dataset.dec = '1';
      const k = { split: 'money' }[PAGE] || PAGE;
      if (ICO[k]) el.insertAdjacentHTML('afterbegin', `<span class="em-ico" aria-hidden="true">${ICO[k]}</span>`);
      const st = START[PAGE];
      if (!st || /ไม่พบ|ไม่เจอ|ค้นหา|ในโปรเจ็คนี้|ตามที่เลือก/.test(el.textContent)) return;
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'em-go'; b.textContent = st[0];
      b.onclick = () => { const t = st[1](); if (!t) return; if (st[2]) t.click(); else { t.scrollIntoView({ block: 'center' }); t.focus(); } };
      el.appendChild(b);
    });
  }
  new MutationObserver(ms => { if (ms.some(m => m.addedNodes.length)) decorateEmpty(document); }).observe(document.body, { childList: true, subtree: true });
  setTimeout(() => decorateEmpty(document), 0);

  /* ---------- 👆 แผ่นเลื่อน (dialog บนมือถือ): ปัดลงเพื่อปิด ----------
   * เริ่มปัดจากขีดเทา/หัวแผ่น ได้เสมอ · กลางแผ่น = ได้เมื่อเนื้อหาเลื่อนอยู่บนสุดแล้ว (ไม่แย่งการเลื่อนดูเนื้อหา)
   * ปัดเกิน 25% ของความสูงแผ่น หรือ 120px = ปิด · น้อยกว่า = เด้งกลับ (แบบเดียวกับแผ่นจดเงิน) */
  (() => {
    let dlg = null, y0 = 0, x0 = 0, dy = 0, on = null, scroller = null, t0 = 0;
    const sheet = d => d && d.open && window.innerWidth <= 600 && Math.abs(d.getBoundingClientRect().bottom - window.innerHeight) < 4;
    const scrollTopOf = (el, root) => { for (let n = el; n && n !== root.parentNode; n = n.parentNode) { if (n.nodeType !== 1) continue; const cs = getComputedStyle(n); if (/(auto|scroll)/.test(cs.overflowY) && n.scrollHeight > n.clientHeight + 1) return n; } return null; };
    document.addEventListener('touchstart', e => {
      const d = e.target.closest && e.target.closest('dialog[open]');
      dlg = null; on = null; dy = 0;
      if (!sheet(d) || e.touches.length !== 1 || e.target.closest('input[type=range], .no-drag')) return;
      const t = e.touches[0], top = d.getBoundingClientRect().top;
      dlg = d; y0 = t.clientY; x0 = t.clientX; t0 = Date.now(); scroller = scrollTopOf(e.target, d);
      dlg._grab = t.clientY - top < 56 || !scroller || scroller.scrollTop <= 0;   // หัวแผ่น หรือเนื้อหาอยู่บนสุด
    }, { passive: true });
    document.addEventListener('touchmove', e => {
      if (!dlg || !dlg._grab) return;
      const t = e.touches[0], ddy = t.clientY - y0, ddx = t.clientX - x0;
      if (on === null) { if (Math.abs(ddy) < 6 && Math.abs(ddx) < 6) return; on = ddy > 0 && Math.abs(ddy) > Math.abs(ddx); if (!on) { dlg = null; return; } }
      if (scroller && scroller.scrollTop > 0 && t.clientY - dlg.getBoundingClientRect().top >= 56) { dlg = null; return; }
      e.preventDefault();
      dy = Math.max(0, ddy);
      dlg.style.transition = 'none'; dlg.style.animation = 'none'; dlg.style.transform = 'translateY(' + dy + 'px)';
    }, { passive: false });
    const end = () => {
      if (!dlg || !on) { dlg = null; return; }
      const d = dlg, h = d.getBoundingClientRect().height; dlg = null;
      d.style.transition = 'transform .22s cubic-bezier(.2,.9,.25,1)';
      const fast = dy > 40 && dy / Math.max(1, Date.now() - t0) > 0.5;   // ปัดเร็ว (สะบัด) = ปิดแม้ระยะสั้น
      if (fast || dy > Math.min(120, h * 0.25)) {
        d.style.transform = 'translateY(' + h + 'px)';
        setTimeout(() => { d.style.transform = ''; d.style.transition = ''; d.style.animation = ''; const ev = new Event('cancel', { cancelable: true }); if (d.dispatchEvent(ev)) d.close(); }, 220);
      } else {
        d.style.transform = 'translateY(0)';
        setTimeout(() => { d.style.transform = ''; d.style.transition = ''; d.style.animation = ''; }, 230);
      }
    };
    document.addEventListener('touchend', end); document.addEventListener('touchcancel', end);
  })();

  /* ---------- ♿ ปุ่มสลับ (segmented/แท็บ): aria-pressed ตามคลาส on ให้โปรแกรมอ่านจอรู้ว่าเลือกอันไหน ---------- */
  const SEGS = '.seg button, #vTabs button, #qType button, #fType button, #oDir button';
  const ariaSync = () => document.querySelectorAll(SEGS).forEach(b => { const v = String(b.classList.contains('on')); if (b.getAttribute('aria-pressed') !== v) b.setAttribute('aria-pressed', v); });
  new MutationObserver(ms => { if (ms.some(m => m.type === 'attributes' ? m.target.tagName === 'BUTTON' : m.addedNodes.length)) requestAnimationFrame(ariaSync); }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
  setTimeout(ariaSync, 0);

  /* ---------- 1) ป้ายสถานะซิงก์ ---------- */
  let inflight = 0, lastOk = get('hubLastSync', 0), lastErr = '';
  const host = document.querySelector('header.top > div:first-child');
  const pill = document.createElement('button');
  pill.type = 'button'; pill.className = 'sync-pill';
  pill.title = 'สถานะการซิงก์กับระบบ · กดเพื่อดึงใหม่';
  if (host) host.appendChild(pill);
  pill.addEventListener('click', () => { if (get('hubOutboxFail', []).length) { window.hubFails(); return; } if (window.acctPending && window.acctPending()) { window.acctDriveConnect && window.acctDriveConnect(); return; } if (get('hubOutbox', []).length) { window.hubFlush && window.hubFlush(); return; } const b = document.getElementById('btnSync') || document.getElementById('btnReload'); if (b) b.click(); else location.reload(); });
  // หลอดโหลดบางๆ ชิดขอบบนจอ: ขึ้นเมื่อซิงก์นานเกิน 150 ms · เสร็จแล้ววิ่งเต็มหลอดแล้วจางหาย
  const bar = document.createElement('div');
  bar.className = 'sync-bar'; bar.setAttribute('role', 'progressbar'); bar.setAttribute('aria-label', 'กำลังซิงก์');
  bar.innerHTML = '<i></i><b class="sync-coin" aria-hidden="true"><span>฿</span></b><s class="sync-paw" aria-hidden="true"></s><s class="sync-paw p2" aria-hidden="true"></s>';   // 🪙 เหรียญกลิ้งตามหลอด + รอยอุ้งเท้าแมวไล่ตาม
  document.body.appendChild(bar);
  let barT = 0;
  function barPaint() {
    clearTimeout(barT);
    if (inflight) {
      if (!bar.classList.contains('on')) barT = setTimeout(() => { bar.classList.remove('done', 'fail'); bar.classList.add('on'); }, 150);
    } else if (bar.classList.contains('on')) {
      bar.classList.add(lastErr ? 'fail' : 'done');
      barT = setTimeout(() => bar.classList.remove('on', 'done', 'fail'), 650);
    }
  }
  function paint() {
    barPaint();
    if (!host) return;
    let cls = 'ok', txt;
    const nq = get('hubOutbox', []).length + (window.acctPending ? window.acctPending() : 0);   // + รอส่งขึ้นไดรฟ์ (บัญชีผู้ใช้)
    const nf = get('hubOutboxFail', []).length;
    if (nf) { cls = 'warn'; txt = `⚠ ส่งไม่สำเร็จ ${nf} รายการ · แตะดู`; }
    else if (!navigator.onLine) { cls = 'warn'; txt = '📴 ออฟไลน์ · จดไว้ในเครื่อง' + (nq ? ` (รอส่ง ${nq})` : ''); }
    else if (nq && !inflight) { cls = 'warn'; txt = `⏳ รอส่ง ${nq} รายการ · แตะเพื่อส่ง`; }
    else if (inflight) { cls = 'syncing'; txt = 'กำลังซิงก์…'; }
    else if (lastErr) { cls = 'warn'; txt = '⚠ ซิงก์ไม่สำเร็จ · แตะเพื่อลองใหม่'; }
    else if (lastOk) { const d = new Date(lastOk); txt = '✓ ซิงก์แล้ว ' + (ymd(d) === ymd(new Date()) ? d.toTimeString().slice(0, 5) : d.toLocaleDateString('th-TH', { day: 'numeric', month: 'short' })); }
    else { cls = 'idle'; txt = '• ยังไม่ได้ซิงก์'; }
    pill.className = 'sync-pill ' + cls; pill.textContent = txt;
    let k0 = ''; try { k0 = (JSON.parse(localStorage.getItem('cfg') || '{}') || {}).key || ''; } catch (e) {}
    pill.hidden = !k0 || cls !== 'warn';   // ปกติไม่โชว์ (กำลังซิงก์ = หลอดบนจอ) · โชว์เฉพาะตอนมีปัญหาหรือรอส่ง · ยังไม่ได้เข้าสู่ระบบ = ไม่ขึ้น "✓ ซิงก์แล้ว" หลอกตา
    // ＋จด: ตัวเลขรายการที่ยังรอส่ง + จุดเทาตอนออฟไลน์ (เห็นชัดกว่าป้ายเล็กด้านบน)
    document.querySelectorAll('.tabbar a.tb-jod').forEach(f => { f.dataset.q = nq ? String(nq > 99 ? '99+' : nq) : ''; f.classList.toggle('off', !navigator.onLine); f.setAttribute('aria-label', 'จด' + (nq ? ` (รอส่ง ${nq} รายการ)` : '') + (!navigator.onLine ? ' · ออฟไลน์' : '')); });
  }
  const realFetch = window.fetch.bind(window);
  /* 📴 กล่องรอส่ง: เน็ตหลุดตอนบันทึก → เก็บคำขอไว้ในเครื่อง (LS hubOutbox) แล้วตอบแอปว่า "บันทึกแล้ว" ทันที
   * เน็ตกลับมา / เปิดหน้า / ก่อนดึงข้อมูลใหม่ → ส่งออกตามลำดับ (ดึงข้อมูลหลังส่งครบ จึงไม่ทับของที่จดไว้) */
  const QUEUE = /^(money_save|money_delete|owe_save|owe_delete)$/;
  const AUTH = /API key|ลิงก์|เข้าสู่ระบบ|session|หมดอายุ/i;
  const outbox = () => get('hubOutbox', []);
  const fails = () => get('hubOutboxFail', []);
  const keyOf = b => b.action.replace(/_(save|delete)$/, '') + ':' + ((b.item && b.item.id) || b.id || (b.docs && b.docs.map(d => d.id).join(',')) || (b.ids && b.ids.join(',')) || Math.random());
  function enqueue(url, b) {
    // 🩹 รายการเดียวกันซ้ำ (จด → แก้ → ลบ) = เก็บฉบับล่าสุด แล้วย้ายไปท้ายคิว (เดิมแทนที่ตรงตำแหน่งเก่า → ลำดับผิดกับคำสั่งอื่น)
    const k = keyOf(b), q = outbox().filter(x => x.k !== k);
    q.push({ k, url, body: b, at: Date.now() });
    if (!put('hubOutbox', q)) { lastErr = 'ที่เก็บในเครื่องเต็ม · ส่งไม่ได้'; paint(); return new Response(JSON.stringify({ ok: false, error: 'ที่เก็บข้อมูลในเครื่องเต็ม ลบรูปพื้นหลังในตั้งค่าแล้วลองใหม่' }), { headers: { 'Content-Type': 'application/json' } }); }
    paint();
    const echo = { ok: true, queued: true };
    if (b.item) echo.item = b.item;
    if (b.docs) echo.docs = b.docs;
    return new Response(JSON.stringify(echo), { headers: { 'Content-Type': 'application/json' } });
  }
  /* 🩹 ดึงรายการตอนที่ยังมีของรอส่ง → ใส่ของที่รอส่งทับผลจากหลังบ้าน (เดิมผลจากหลังบ้านทับ รายการที่จดออฟไลน์หายจากจอ) */
  function overlayQueue(action, d) {
    const q = outbox(); if (!q.length || !d || !d.ok) return d;
    if (action === 'money_list' && Array.isArray(d.items)) {
      const m = new Map(d.items.map(x => [x.id, x]));
      q.forEach(r => { const x = r.body; if (x.action === 'money_save' && x.item) m.set(x.item.id, x.item); if (x.action === 'money_delete') m.delete(x.id); });
      d.items = [...m.values()];
    }
    if (action === 'owe_list' && Array.isArray(d.docs)) {
      const m = new Map(d.docs.map(x => [x.id, x]));
      q.forEach(r => { const x = r.body; if (x.action === 'owe_save') (x.docs || []).forEach(o => m.set(o.id, o)); if (x.action === 'owe_delete') (x.ids || []).forEach(i => m.delete(i)); });
      d.docs = [...m.values()];
    }
    return d;
  }
  const jsonRes = d => new Response(JSON.stringify(d), { headers: { 'Content-Type': 'application/json' } });
  function failAdd(rec, error) {
    try { localStorage.removeItem('moneyVer'); } catch (e) {}   // ส่งไม่สำเร็จ = รอบหน้าดึงข้อมูลเต็ม
    const f = fails(); f.push({ k: rec.k, url: rec.url, body: rec.body, error: error || 'ส่งไม่สำเร็จ', at: Date.now() }); put('hubOutboxFail', f.slice(-30));
    document.dispatchEvent(new CustomEvent('hub:fail'));
  }
  let flushing = null;
  function flush() {
    if (flushing) return flushing;
    if (!outbox().length || !navigator.onLine) return Promise.resolve();
    const run = async () => {
      inflight++; paint();
      try {
        while (outbox().length && navigator.onLine) {
          const rec = outbox()[0];
          let res;
          const ac = window.AbortController ? new AbortController() : null, tm = ac ? setTimeout(() => ac.abort(), 30000) : 0;
          try { res = await realFetch(rec.url, { method: 'POST', body: JSON.stringify(rec.body), redirect: 'follow', signal: ac ? ac.signal : undefined }); }
          catch (e) { clearTimeout(tm); lastErr = 'ยังส่งไม่ได้'; break; }          // เน็ตยังไม่มา / ช้าเกิน: เก็บไว้ลองรอบหน้า
          let d = null; try { d = await res.json(); } catch (e) {} finally { clearTimeout(tm); }
          if (!d || d.busy) { lastErr = d && d.busy ? 'ระบบกำลังยุ่ง · จะลองส่งใหม่' : 'หลังบ้านตอบไม่ถูกต้อง · จะลองส่งใหม่'; setTimeout(flush, 15000); break; }
          if (d.ok === false && AUTH.test(d.error || '')) {   // 🔑 ลิงก์หมดอายุ: เก็บคิวไว้ (ไม่ทิ้ง) แล้วให้เชื่อมเครื่องใหม่ ส่งต่อเองหลังเชื่อม
            lastErr = 'ต้องเชื่อมเครื่องใหม่ก่อนส่ง'; if (window.hubConnect) window.hubConnect('ลิงก์ที่เครื่องนี้ใช้หมดอายุแล้ว · มีรายการรอส่งอยู่ ขอลิงก์ใหม่แล้วจะส่งให้เอง'); break;
          }
          const q = outbox(); const j = q.findIndex(x => x.k === rec.k && x.at === rec.at); if (j > -1) q.splice(j, 1);
          put('hubOutbox', q);
          if (d.ok === false) { failAdd(rec, d.error); lastErr = d.error || 'ส่งไม่สำเร็จ'; }
          else { lastErr = ''; lastOk = Date.now(); put('hubLastSync', lastOk); }
        }
      } finally { inflight = Math.max(0, inflight - 1); paint(); }
      if (!outbox().length) document.dispatchEvent(new CustomEvent('hub:flushed'));
    };
    // 🔒 เปิดสองแท็บ: ให้ส่งทีละแท็บ (กันส่งรายการเดียวกันซ้ำ)
    flushing = (navigator.locks && navigator.locks.request ? navigator.locks.request('mk-outbox', run) : run()).finally(() => { flushing = null; });
    return flushing;
  }
  window.hubFlush = flush;
  window.hubRepaint = paint;
  /* ⚠ รายการที่หลังบ้านไม่รับ (เดิมหายเงียบ) → แผ่น "ส่งไม่สำเร็จ" ให้ลองใหม่หรือทิ้ง */
  window.hubFails = () => {
    const f = fails(); if (!f.length) return;
    let d = document.getElementById('hubFail');
    if (!d) { d = document.createElement('dialog'); d.id = 'hubFail'; d.className = 'ui-dlg'; document.body.appendChild(d); }
    const name = b => b.item ? `${esc(b.item.note || b.item.cat || 'รายการ')} ${b.item.amount != null ? '฿' + Number(b.item.amount).toLocaleString('th-TH') : ''}` : b.docs ? 'ค้างกัน ' + esc((b.docs[0] && (b.docs[0].person || b.docs[0].title)) || '') : b.action === 'money_delete' || b.action === 'owe_delete' ? 'ลบรายการ' : esc(b.action);
    d.innerHTML = `<form method="dialog"><h2>⚠ ส่งไม่สำเร็จ ${f.length} รายการ</h2>
      <p style="margin:0;color:var(--muted)">รายการเหล่านี้จดไว้ในเครื่อง แต่ระบบไม่รับ ลองส่งใหม่ หรือทิ้งถ้าไม่ต้องการแล้ว</p>
      <div style="display:grid;gap:6px;max-height:50vh;overflow:auto">${f.map((x, i) => `<div class="card" style="padding:10px 12px;display:grid;gap:2px"><b>${name(x.body)}</b><small style="color:var(--danger)">${esc(x.error)}</small>
        <div style="display:flex;gap:6px;justify-content:flex-end"><button type="button" data-fx="${i}">ทิ้ง</button><button type="button" class="primary" data-fr="${i}">ส่งใหม่</button></div></div>`).join('')}</div>
      <div class="dlg-actions"><button value="cancel">ปิด</button></div></form>`;
    d.onclick = e => {
      const r = e.target.closest('[data-fr]'), x = e.target.closest('[data-fx]'); if (!r && !x) return;
      const i = Number((r || x).dataset.fr ?? (r || x).dataset.fx), all = fails(), it = all.splice(i, 1)[0]; put('hubOutboxFail', all);
      if (r && it) { const q = outbox().filter(y => y.k !== it.k); q.push({ k: it.k || keyOf(it.body), url: it.url || cfgUrl(), body: it.body, at: Date.now() }); put('hubOutbox', q); flush(); }
      paint(); if (fails().length) window.hubFails(); else d.close();
    };
    if (!d.open) d.showModal();
  };
  const cfgUrl = () => (outbox()[0] || {}).url || '';
  window.fetch = function (input, init) {
    if (!isApi(input)) return realFetch(input, init);
    let b = null; try { b = JSON.parse(init && init.body || 'null'); } catch (e) {}
    const url = String(input && input.url || input);
    const queueable = b && QUEUE.test(b.action || '');
    if (queueable && (!navigator.onLine || outbox().length)) return Promise.resolve(enqueue(url, b));   // ออฟไลน์ / ยังมีของค้างส่ง = ต่อคิว (รักษาลำดับ)
    const go = () => {
      inflight++; paint();
      return realFetch(input, init).then(async res => {
        let d = null; try { d = await res.clone().json(); } catch (e) {}
        inflight = Math.max(0, inflight - 1);
        // 🩹 บันทึกแล้วหลังบ้านไม่ว่าง / ตอบผิดรูป = เก็บเข้ากล่องรอส่ง (เดิมขึ้น error แล้วรายการที่จดหาย)
        if (queueable && (!d || d.busy)) { lastErr = ''; paint(); setTimeout(flush, 15000); return enqueue(url, b); }
        if (b && window.hubLoaded) window.hubLoaded(b.action);
        lastErr = !d ? 'ตอบกลับไม่ถูกต้อง' : d.ok === false ? (d.error || 'error') : '';
        if (d && d.ok === false && /API key/.test(d.error || '') && window.hubConnect) window.hubConnect('ลิงก์ที่เครื่องนี้ใช้อยู่หมดอายุแล้ว ขอลิงก์ใหม่ได้เลย');
        if (!lastErr) { lastOk = Date.now(); put('hubLastSync', lastOk); }
        paint();
        if (d && b && /^(money_list|owe_list)$/.test(b.action) && outbox().length) return jsonRes(overlayQueue(b.action, d));
        return res;
      }, err => {
        inflight = Math.max(0, inflight - 1);
        if (queueable) { paint(); return enqueue(url, b); }            // ส่งไม่ออก / หมดเวลา = เก็บไว้ก่อน
        if (b && window.hubLoaded) window.hubLoaded(b.action);   // ไม่มีเน็ต = เอาแมวรอโหลดออกให้เห็นข้อความ
        lastErr = String(err && err.message || err); paint(); throw err;
      });
    };
    return outbox().length && navigator.onLine ? flush().then(go) : go();   // ดึงข้อมูลหลังส่งของค้างครบ
  };
  window.addEventListener('online', () => { paint(); flush(); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') flush(); });
  setTimeout(flush, 1500);
  window.addEventListener('online', paint); window.addEventListener('offline', paint);
  setInterval(paint, 60000);
  paint();

  /* ---------- ⚡ ปุ่มลัด (กดค้างไอคอนแอป) ?do=expense|snap ---------- */
  const DO = new URLSearchParams(location.search).get('do');
  if (DO) {
    history.replaceState(null, '', location.pathname + location.hash);
    setTimeout(() => {
      const focus = sel => { const el = document.querySelector(sel); if (el) { el.scrollIntoView({ block: 'center' }); el.focus(); } return el; };
      if (DO === 'expense') { if (typeof openJod === 'function') openJod(); else focus('#mInput'); }
      else if (DO === 'snap') {
        // เบราว์เซอร์ไม่ให้เปิดกล้องเองโดยไม่แตะ → ขึ้นปุ่มใหญ่ให้แตะครั้งเดียว
        const btn = document.getElementById('btnSnap');
        if (!btn) return;
        const tip = document.createElement('button');
        tip.type = 'button'; tip.className = 'do-snap';
        tip.innerHTML = '📷 <b>แตะเพื่อถ่าย / เลือกรูป</b><small>' + 'สลิป / ใบเสร็จ รายจ่ายส่วนตัว' + '</small>';
        tip.onclick = () => { tip.remove(); btn.click(); };
        document.body.appendChild(tip);
        setTimeout(() => tip.remove(), 15000);
      }
    }, 350);
  }
})();

/* 🔗 แอปเงิน: เครื่องที่ยังไม่มีลิงก์ส่วนตัว (หรือ key เก่า) → หน้าต่างเชื่อมเครื่อง
 * แตะขอลิงก์ในแชทแมวกวัก · iPhone ที่เปิดจากไอคอนหน้าจอโฮมเก็บข้อมูลแยกจาก LINE จึงให้วางลิงก์ได้ */
if (window.JK_APP === 'money') {
  window.hubConnect = why => {
    if (document.getElementById('mConnect')) return;
    const d = document.createElement('dialog');
    d.id = 'mConnect';
    d.innerHTML = `<form method="dialog">
      <h2>เชื่อมเครื่องนี้กับแมวกวัก</h2>
      <p style="margin:0">${why || 'เครื่องนี้ยังไม่ได้เชื่อม ข้อมูลเงินของคุณจึงยังไม่ขึ้น'}</p>
      <ol style="margin:0;padding-left:20px;display:grid;gap:4px">
        <li>แตะ <b>ขอลิงก์</b> แล้วส่งคำว่า ลิงก์ ในแชทแมวกวัก</li>
        <li>แตะลิงก์ที่แมวกวักตอบกลับ แอปจะเชื่อมให้เอง</li>
      </ol>
      <a class="btn primary" style="text-align:center" href="https://line.me/R/oaMessage/@912spdex/?${encodeURIComponent('ลิงก์')}">ขอลิงก์ในแชทแมวกวัก</a>
      <label>เปิดจากไอคอนหน้าจอโฮม? กดค้างที่ลิงก์ในแชท เลือกคัดลอก แล้ววางที่นี่
        <input id="mcIn" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="วางลิงก์ที่ได้จากแชท"></label>
      <p id="mcErr" style="margin:0;color:var(--danger)" role="alert"></p>
      <div class="dlg-actions"><button value="cancel" formnovalidate>ไว้ทีหลัง</button><button type="button" id="mcGo" class="primary">เชื่อม</button></div>
    </form>`;
    document.body.appendChild(d);
    d.querySelector('#mcGo').onclick = () => {
      const v = d.querySelector('#mcIn').value.trim();
      const m = v.match(/[#&]k=([A-Za-z0-9]{16,})/) || v.match(/^([A-Za-z0-9]{16,})$/);
      if (!m) { d.querySelector('#mcErr').textContent = 'ไม่พบรหัสในข้อความนี้ คัดลอกลิงก์ทั้งบรรทัดที่ขึ้นต้นด้วย https:// มาวาง'; return; }
      localStorage.setItem('cfg', JSON.stringify({ url: window.JK_MONEY_API, key: m[1] }));
      location.reload();
    };
    d.addEventListener('close', () => d.remove());
    try { d.showModal(); } catch (e) { d.setAttribute('open', ''); }
  };
  const ask = () => { if (window.JK_NOKEY && !/hk\.html/.test(location.pathname)) window.hubConnect(); };
  // รอ acct.js สลับเป็นหน้าล็อกอินก่อน (เดิมแผ่น "เชื่อมเครื่องนี้" ของเจ้าของโผล่ให้ทุกคน)
  if (document.readyState !== 'complete') window.addEventListener('load', ask, { once: true }); else ask();
}

/* ===================== ↩️ ปุ่มกลับ/ปัดขอบจอ = ถอยทีละชั้น (v259) =====================
 * เดิมหน้าต่างซ้อนไม่อยู่ในประวัติของเบราว์เซอร์ → ปัดกลับแล้วข้ามไปทั้งหน้า
 * เปิดหน้าต่าง = วาง "หมุด" {ov:1} ไว้บนประวัติ 1 อัน · กลับ = ถอนหมุด แล้วปิดชั้นบนสุด (ยังมีชั้นเหลือ = วางหมุดใหม่)
 * ปิดด้วยปุ่มเอง = หมุดค้างไว้ก่อน (ไม่เรียก history.back ทันที กันชนกับการเปลี่ยนหน้า) → กลับครั้งต่อไปข้ามหมุดค้างให้เอง */
(() => {
  let on = !!(history.state && history.state.ov);   // ตอนนี้ยืนอยู่บนหมุดไหม
  const pS = history.pushState.bind(history), rS = history.replaceState.bind(history), D = [];
  history.pushState = (st, t, u) => { pS(st, t, u); on = !!(st && st.ov); };
  history.replaceState = (st, t, u) => rS(on ? Object.assign({}, st || {}, { ov: 1 }) : st, t, u);
  const pin = () => { if (!on) { try { history.pushState(Object.assign({}, history.state || {}, { ov: 1 }), ''); } catch (e) {} } };
  const skip = d => d.classList.contains('mkg-d');   // ตู้เกมจัดการปุ่มกลับเอง (ถามก่อนออก)
  const sm = HTMLDialogElement.prototype.showModal;
  HTMLDialogElement.prototype.showModal = function () { sm.call(this); if (skip(this)) return; const i = D.indexOf(this); if (i > -1) D.splice(i, 1); D.push(this); pin(); };
  document.addEventListener('close', e => { const i = D.indexOf(e.target); if (i > -1) D.splice(i, 1); }, true);
  /* ชั้นที่ไม่ใช่ <dialog>: ซูมการ์ดในสมุด · จอเปิดกาชา · เกมจับคู่ · กล่องถามในกิจกรรม → [ตัวกล่อง, วิธีปิด] */
  const LAY = '.mka-zoom,.mkcard-ov,.mkp,.mkx-dlg';
  const esc1 = el => el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
  const HOW = [['.mka-zoom', z => { const x = z.querySelector('.mkz-x'); if (x) x.click(); }], ['.mkcard-ov', z => { const m = z.querySelector('.mkg'); if (m) esc1(m); }],
    ['.mkp', z => { const x = z.querySelector('[data-close]') || z.querySelector('[data-quit]'); if (x) x.click(); }], ['.mkx-dlg', z => esc1(z)]];
  const loose = () => { const L = [...document.querySelectorAll(LAY)].filter(z => !z.closest('[hidden]') && z.childElementCount); return L[L.length - 1]; };
  const shut = z => { const h = HOW.find(x => z.matches(x[0])); if (h) h[1](z); };
  new MutationObserver(L => { if (L.some(m => m.type === 'attributes' ? (m.attributeName === 'hidden' ? m.target.matches('.mka-zoom') && !m.target.hidden : document.body.classList.contains('jod') && m.target === document.body && !/\bjod\b/.test(m.oldValue || '')) : [...m.addedNodes].some(n => n.nodeType === 1 && (n.matches(LAY) || n.querySelector(LAY)) && loose()))) pin(); })
    .observe(document.body, { attributes: true, attributeFilter: ['class', 'hidden'], attributeOldValue: true, childList: true, subtree: true });
  const closeTop = () => {
    const z = loose();
    for (let i = D.length - 1; i >= 0; i--) if (!D[i].open || !D[i].isConnected) D.splice(i, 1);
    const d = D[D.length - 1];
    if (z && (!d || d.contains(z))) { shut(z); return true; }
    if (d) {
      const b = d.id === 'uiDlg' && d.querySelector('.sx-back:not([hidden])');
      if (b) { b.click(); return true; }
      if (d.dispatchEvent(new Event('cancel', { cancelable: true })) && d.open) d.close();
      return true;
    }
    if (document.body.classList.contains('jod') && typeof closeJod === 'function') { closeJod(); return true; }
    return false;
  };
  addEventListener('popstate', e => {
    const was = on; on = !!(e.state && e.state.ov);
    if (on) return;                       // ถอยมาหยุดบนหมุด (จากหน้าย่อยข้างบน)
    if (!was) return;
    e.stopImmediatePropagation();
    if (closeTop()) { if (loose() || D.some(d => d.open) || (document.body.classList.contains('jod') && !(typeof jodClosing !== 'undefined' && jodClosing))) pin(); }
    else history.back();                  // หมุดค้าง = ข้าม
  });
  /* ลูกศร ‹ มุมบนของหน้าเพื่อน/ตู้รหัส: มาจากหน้าไหน กลับหน้านั้น (เดิมไปหน้า "ฉัน" เสมอ) */
  document.querySelectorAll('a.v-back').forEach(a => a.addEventListener('click', e => {
    let same = false; try { same = !!document.referrer && new URL(document.referrer).origin === location.origin && new URL(document.referrer).pathname !== location.pathname; } catch (x) {}
    if (same && history.length > 1) { e.preventDefault(); history.back(); }
  }));
})();

/* ===================== 📊 สถานะระบบและโควตา (แอปเงิน) =====================
 * หลังบ้าน status (statusInfo_ + statusQuota_) · บอกแค่ตัวเลข/ตั้งแล้วหรือยัง ไม่ส่งค่าลับ */
function hubStatus() {
  let d = document.getElementById('stDlg');
  if (!d) { d = document.createElement('dialog'); d.id = 'stDlg'; d.className = 'ui-dlg st-dlg'; document.body.appendChild(d); d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-x]')) d.close(); }); }
  d.innerHTML = '<div class="st-in"><h2>สถานะระบบและโควตา</h2><p class="st-mute">กำลังโหลด…</p></div>';
  if (!d.open) d.showModal();
  const esc2 = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const n = v => Number(v || 0).toLocaleString('th-TH');
  const gb = v => (v / 1073741824).toLocaleString('th-TH', { maximumFractionDigits: v > 1073741824 * 10 ? 0 : 1 }) + ' GB';
  const bar = (label, used, limit, txt, note) => {
    const pct = limit ? Math.min(100, Math.round(used * 100 / limit)) : 0, lv = pct >= 90 ? 'bad' : pct >= 70 ? 'warn' : '';
    return `<div class="st-row"><div class="st-top"><span>${label}</span><b class="${lv}">${txt}</b></div>${limit ? `<div class="st-bar ${lv}"><i style="width:${Math.max(pct, used ? 2 : 0)}%"></i></div>` : ''}${note ? `<div class="st-mute">${note}</div>` : ''}</div>`;
  };
  const when = s => { if (!s) return 'ยังไม่เคย'; const t = new Date(String(s).replace(' ', 'T')); if (isNaN(t)) return esc2(s); const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'เมื่อกี้' : m < 60 ? m + ' นาทีที่แล้ว' : m < 1440 ? Math.round(m / 60) + ' ชม.ที่แล้ว' : Math.round(m / 1440) + ' วันที่แล้ว'; };
  api('status').then(async s => {
    const q = (s.line || {}).quota, ai = s.ai || {}, h = ai.health || {}, g = s.groups || {}, dr = s.drive, sec = s.security;
    let swFail = null;   // 🛠 sw.js จดไว้ถ้าติดตั้งเวอร์ชันใหม่ไม่ผ่าน (ไฟล์บนเว็บยังไม่ครบชุด)
    try { const r = window.caches && await caches.match('mk-swlog'); if (r) swFail = await r.json(); } catch (e) {}
    const rows = Object.entries(s.rows || {}).filter(([k]) => /^(Money|Owe|Group|HkUsers|Vault2|AiSamples)$/.test(k)).map(([k, v]) => k + ' ' + n(v)).join(' · ');
    const tick = s.lastTick ? (Date.now() - new Date(String(s.lastTick).replace(' ', 'T')) > 3600e3 ? 'bad' : '') : 'bad';
    d.innerHTML = `<div class="st-in"><div class="st-head"><h2>สถานะระบบและโควตา</h2><button type="button" class="st-x" data-x aria-label="ปิด">✕</button></div>
      <h3>LINE</h3>
      ${q ? bar('ข้อความที่ส่งเอง เดือนนี้', q.used, q.limit, q.limit ? n(q.used) + ' / ' + n(q.limit) : n(q.used) + ' (ไม่จำกัด)', 'นับการ์ดเตือน สรุปเช้า บิลประจำเดือน · ข้อความตอบกลับในแชทไม่นับ') : `<div class="st-row"><div class="st-top"><span>โควตาข้อความ</span><b class="bad">ดูไม่ได้</b></div><div class="st-mute">เช็ก LINE_TOKEN ใน Script Properties</div></div>`}
      ${g.all != null ? `<div class="st-row"><div class="st-top"><span>กลุ่มที่เปิดหาร</span><b>${n(g.on)} กลุ่ม</b></div><div class="st-mute">บิลเปิดอยู่ ${n(g.open)} · กองกลางเปิด ${n(g.pools)} · บิลประจำเดือน ${n(g.recs)}</div></div>` : ''}
      <h3>AI อ่านใบเสร็จ (Gemini)</h3>
      <div class="st-row"><div class="st-top"><span>วันนี้</span><b class="${h.fail >= 3 ? 'bad' : ''}">สำเร็จ ${n(h.ok)} · ไม่ตอบ ${n(h.fail)}</b></div><div class="st-mute">${ai.key ? 'ตั้ง key แล้ว' : '<b class="bad">ยังไม่ได้ตั้ง GEMINI_API_KEY</b>'} · ใช้รุ่น ${esc2(h.use || ai.model || '-')}${h.switched ? ' (สลับไปรุ่นสำรอง)' : ''} · เว็บในกลุ่มจำกัดคนละ ${n(ai.day != null ? ai.day : 30)} รูป/วัน</div></div>
      <h3>Google</h3>
      ${dr ? bar('พื้นที่ Drive (รูปสลิป/ใบเสร็จ)', dr.used, dr.limit, gb(dr.used) + (dr.limit ? ' / ' + gb(dr.limit) : '')) : ''}
      ${s.cells ? bar('ขนาดชีตข้อมูล', s.cells, 10000000, n(s.cells) + ' / 10 ล้านช่อง', esc2(rows)) : ''}
      ${s.props != null ? bar('ที่เก็บตั้งค่า (Script Properties)', s.props, 500000, n(s.props) + ' / 500,000 ตัวอักษร') : ''}
      ${s.groupsCfg != null ? (s.groupsCfgMax ? bar('ตั้งค่ากลุ่ม LINE (กลุ่มที่ใหญ่สุด)', s.groupsCfg, s.groupsCfgMax, n(s.groupsCfg) + ' / ' + n(s.groupsCfgMax) + ' ไบต์', 'แยกเก็บกลุ่มละช่อง · เต็มแล้วลืมชื่อเก่าสุดเอง ไม่กระทบกลุ่มอื่น') : bar('ตั้งค่ากลุ่ม LINE', s.groupsCfg, 9000, n(s.groupsCfg) + ' / 9,000', 'เก็บรายชื่อคนในกลุ่มละไม่เกิน 40 คน')) : ''}
      ${sec ? `<h3>ความปลอดภัย</h3>
      <div class="st-row"><div class="st-top"><span>ล็อก webhook LINE</span><b class="${sec.webhook ? '' : 'bad'}">${sec.webhook ? '✅ ล็อกแล้ว' : '⚠️ ยังไม่ได้ล็อก'}</b></div><div class="st-mute">${sec.webhook ? 'รับเฉพาะข้อความที่มาจาก LINE จริง (รหัส wh ท้าย Webhook URL)' : 'ใน Apps Script รัน makeWebhookSecret แล้วเอา URL จาก Log ไปวางใน LINE Developers Console → Webhook URL'}</div></div>
      ${sec.dev ? `<div class="st-row"><div class="st-top"><span>โหมดทดสอบเว็บ (HK_DEV)</span><b class="bad">⚠️ เปิดอยู่</b></div><div class="st-mute">ปิดเองภายใน 24 ชม. หลังใช้ครั้งแรก · ปิดทันที = ลบ HK_DEV ใน Script Properties</div></div>` : ''}` : ''}
      ${swFail ? `<div class="st-row"><div class="st-top"><span>อัปเดตแอปในเครื่องนี้</span><b class="bad">⚠️ ติดตั้ง ${window.hubVer(swFail.ver)} ไม่สำเร็จ</b></div><div class="st-mute">${esc2(swFail.err)} · ${esc2(String(swFail.at || '').replace('T', ' ').slice(0, 16))} · จะลองใหม่เองตอนเปิดหน้าครั้งถัดไป</div></div>` : ''}
      <h3>รอบทำงาน</h3>
      <div class="st-row"><div class="st-top"><span>รอบเตือน (ทุก 15 นาที)</span><b class="${tick}">${when(s.lastTick)}</b></div><div class="st-mute">ตัวตั้งเวลา: ${esc2((s.triggers || []).join(', ') || 'ไม่มี')} · Apps Script ให้ตัวตั้งเวลารันรวมวันละ 90 นาที</div></div>
      <div class="st-row"><div class="st-top"><span>สำรองชีตล่าสุด</span><b>${esc2(s.backup || 'ยังไม่เคย')}</b></div>
        <div class="st-mute" id="bkRes">${s.backupCheck ? 'ทดสอบกู้ล่าสุด ' + esc2(String(s.backupCheck.at || '').replace('T', ' ').slice(0, 16)) + ' · ' + (s.backupCheck.ok ? '✅ อ่านได้ครบ' : '<b class="bad">⚠️ มีปัญหา</b>') : 'ยังไม่เคยทดสอบกู้'}</div>
        <button type="button" class="st-btn" id="bkChk">🧪 ทดสอบกู้ข้อมูลสำรอง</button></div>
      <p class="st-mute">หลังบ้านเวอร์ชัน ${window.hubVer(s.ver)} · ${esc2(s.account || '')} · ข้อมูล ${esc2(s.now || '')}</p></div>`;
    const bk = d.querySelector('#bkChk');
    if (bk) bk.onclick = async () => {
      const out = d.querySelector('#bkRes');
      bk.disabled = true; out.textContent = 'กำลังเปิดไฟล์สำรองล่าสุดและอ่านทุกแท็บ…';
      try {
        const c = (await api('backup_check')).check || {};
        if (!c.file) { out.innerHTML = '<b class="bad">' + esc2(c.why || 'ทดสอบไม่ได้') + '</b>'; return; }
        out.innerHTML = (c.ok ? '✅ ไฟล์สำรองอ่านได้ครบ กู้กลับได้' : '<b class="bad">⚠️ บางแท็บไม่ตรง</b>') + '<br>' + esc2(c.file) + ' · เก็บไว้ ' + n(c.copies) + ' ฉบับ<br>' +
          (c.tabs || []).map(t => (t.ok ? '✓ ' : '✗ ') + esc2(t.name) + ' ' + (t.backup == null ? 'ไม่มีในไฟล์สำรอง' : n(t.backup) + ' แถว (ตอนนี้ ' + n(t.live) + ')' + (t.head === false ? ' หัวตารางต่าง' : ''))).join('<br>');
      } catch (e) { out.innerHTML = '<b class="bad">ทดสอบไม่ได้: ' + esc2(e.message) + '</b>'; }
      finally { bk.disabled = false; }
    };
  }).catch(e => { d.innerHTML = `<div class="st-in"><div class="st-head"><h2>สถานะระบบและโควตา</h2><button type="button" class="st-x" data-x aria-label="ปิด">✕</button></div><p class="st-mute">โหลดไม่ได้: ${esc2(e.message)}</p></div>`; });
}
window.hubStatus = hubStatus;


/* ⚡ v257 ภาพล่าสุดของหน้า (กิจกรรม/ฉัน): ขึ้นทันทีแล้วค่อยอัปเดตจากหลังบ้าน · LS hub:snap:<ชื่อ> {w: บัญชี, d: วันที่, v} · บัญชีไม่ตรง = ไม่ใช้ · ออกจากระบบล้างทุกคีย์ hub* */
window.hubVer = n => { const s = String(n || '').replace(/\D/g, ''); return s.length < 3 ? s || '-' : s.slice(0, -2) + '.' + s.slice(-2, -1) + '.' + s.slice(-1); };   // เลขรุ่นที่คนเห็น 258 → 2.5.8 (ในไฟล์ยังนับ ?v=258 เหมือนเดิม)
window.hubSnap = (() => {
  const who = () => { let c = {}, u = {}; try { c = JSON.parse(localStorage.getItem('cfg') || '{}') || {}; u = JSON.parse(localStorage.getItem('m:user') || 'null') || {}; } catch (e) {} return c.key ? (u.uid || u.id || u.name || 'owner') : ''; };
  const day = () => new Date().toDateString();
  return {
    get: k => { try { const s = JSON.parse(localStorage.getItem('hub:snap:' + k) || 'null'), w = who(); return s && w && s.w === w ? { v: s.v, today: s.d === day() } : null; } catch (e) { return null; } },
    set: (k, v) => { const w = who(); if (w) try { localStorage.setItem('hub:snap:' + k, JSON.stringify({ w, d: day(), v })); } catch (e) {} }
  };
})();

/* ===================== 🐱 หน้ารอโหลดครั้งแรก + โครงร่าง · 📲 ชวนติดตั้งแอป (แอปเงิน) ===================== */
if (window.JK_APP === 'money') (() => {
  const pg = (location.pathname.split('/').pop() || 'money.html');
  let cfgK = '';
  try { cfgK = (JSON.parse(localStorage.getItem('cfg') || '{}') || {}).key || ''; } catch (e) {}
  const cacheKey = { 'money.html': 'money', '': 'money', 'index.html': 'money', 'split.html': 'owe', 'activity.html': 'act', 'vault.html': 'vault', 'admin.html': 'admin', 'chars.html': 'chars' }[pg];
  const ALWAYS = { act: 1, vault: 1, admin: 1, chars: 1 };   // หน้าที่ต้องรอหลังบ้านทุกครั้ง = แมวรอโหลดทุกครั้ง
  const snapAct = cacheKey === 'act' && location.hash !== '#game' && !!(window.hubSnap && window.hubSnap.get('act'));   // ⚡ v257 มีภาพล่าสุดของหน้ากิจกรรม = ขึ้นเลย ไม่ต้องมีแมวบัง
  const noCache = cacheKey && !snapAct && (ALWAYS[cacheKey] || !localStorage.getItem(cacheKey));   // 🎁 หน้ากิจกรรมรอหลังบ้านทุกครั้ง = แมวรอโหลดทุกครั้ง
  const SAY = ['แมวกวักกำลังนับเหรียญ…', 'กวักเงินกลับมาให้อยู่…', 'เปิดสมุดบัญชีแป๊บนึง…'];
  let el = null, t1 = 0, t2 = 0;
  const want = { owe: 'owe_list', act: 'money_gacha', vault: 'vault_list', admin: 'money_admin', chars: 'money_chars' }[cacheKey] || 'money_list';   // หน้านี้รอข้อมูลหลักอันไหน
  window.hubLoaded = a => {
    if (a && a !== want) return;
    clearTimeout(t1); clearInterval(t2);
    document.body && document.body.classList.remove('mk-skel');
    if (el) { const x = el; el = null; const out = () => { x.classList.add('out'); setTimeout(() => x.remove(), 350); };
      out(); }   // ⚡ ข้อมูลมา = เข้าหน้าเลย ไม่รอแมวโชว์จบ (v255)
    window.hubLoaded = () => {};
  };
  if (cfgK && noCache) {
    const show = () => {
      el = document.createElement('div');   // โครงร่างวิ่ง (mk-skel) ใส่ตอนแมวหลบแล้วเท่านั้น (ตอนแมวบังเต็มจอ วิ่งไปก็เปลือง CPU)
      el.className = 'mk-load'; el.setAttribute('role', 'status');
      if (window.MKCat) el.innerHTML = MKCat.html((cacheKey === 'money' && location.hash === '#owe' ? 'friends' : { owe: 'calc', act: 'wave', vault: 'magic', admin: 'astro', me: 'friends' }[cacheKey] || 'fish'));   // 🐱 หาร = เครื่องคิดเลข · ค้างกัน = เพื่อน · ตู้รหัส = ร่ายมนต์เปิดตู้ · เงิน = ตกปลา
      else el.innerHTML = '<div class="ld a"><div class="cat"><img src="jod.png?v=261" alt=""><span class="co">฿</span><span class="co">฿</span><span class="co">฿</span><span class="sh"></span></div><div class="say"><span>' + SAY[0] + '</span></div></div>';
      const inner = el.querySelector('.mkc'); if (inner) inner.removeAttribute('role');   // ไม่ให้ประกาศซ้อน (กล่องนอกเป็น status แล้ว)
      document.body.appendChild(el);
      let i = 0;
      if (!window.MKCat) t2 = setInterval(() => { const s = el && el.querySelector('.say'); if (s) s.innerHTML = '<span>' + SAY[++i % SAY.length] + '</span>'; }, 1600);
      t1 = setTimeout(() => { if (el) { document.body.classList.add('mk-skel'); el.classList.add('out'); const x = el; el = null; setTimeout(() => x.remove(), 350); } clearInterval(t2); }, 9000);   // ช้ากว่า 9 วิ = เหลือโครงร่างไว้จนข้อมูลมา
    };
    if (document.body) show(); else document.addEventListener('DOMContentLoaded', show, { once: true });
  }

  /* 📲 ชวนเพิ่มไปหน้าจอโฮม: เปิดวันที่ 2 ขึ้นไป · ยังไม่ได้ติดตั้ง · ไม่ชวนซ้ำ 30 วันหลังกดไว้ทีหลัง */
  let bip = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); bip = e; });
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent), inLine = /\bLine\//i.test(navigator.userAgent);
  const today = new Date().toISOString().slice(0, 10);
  let v = {};
  try { v = JSON.parse(localStorage.getItem('m:visits') || '{}'); } catch (e) {}
  if (v.last !== today) { v.days = (v.days || 0) + 1; v.last = today; try { localStorage.setItem('m:visits', JSON.stringify(v)); } catch (e) {} }
  if (!cfgK || standalone || inLine || v.days < 2 || (v.no && Date.now() - v.no < 30 * 864e5)) return;
  setTimeout(() => {
    if (!bip && !ios) return;
    if (document.querySelector('dialog[open]')) return;
    const c = document.createElement('div');
    c.className = 'mk-inst'; c.setAttribute('role', 'dialog'); c.setAttribute('aria-label', 'เพิ่มแมวกวักไว้หน้าจอโฮม');
    c.innerHTML = '<img src="icon-192.png" alt="" width="44" height="44"><div><b>เพิ่มแมวกวักไว้หน้าจอโฮม</b><small>' + (ios && !bip ? 'แตะปุ่มแชร์ ⬆︎ ของ Safari แล้วเลือก "เพิ่มไปยังหน้าจอโฮม"' : 'เปิดเร็วกว่า และไม่หลุดการเข้าสู่ระบบ') + '</small></div>' + (bip ? '<button type="button" data-k="go">เพิ่มเลย</button>' : '') + '<button type="button" data-k="no" aria-label="ไว้ทีหลัง">✕</button>';
    document.body.appendChild(c);
    c.addEventListener('click', async e => {
      const k = (e.target.closest('[data-k]') || {}).dataset; if (!k) return;
      if (k.k === 'go' && bip) { bip.prompt(); try { await bip.userChoice; } catch (x) {} bip = null; }
      else { v.no = Date.now(); try { localStorage.setItem('m:visits', JSON.stringify(v)); } catch (x) {} }
      c.remove();
    });
  }, 4000);
})();

/* 🎁 กิจกรรม: เปิดแอป = เช็กอินอัตโนมัติวันละครั้ง · เจอของ 1% ในหน้ารอโหลด = รับรางวัล (หลังบ้านตรวจถี่ผิดปกติ → แมวตำรวจ) */
(() => {
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const ready = () => window.api && (window.JK_ROLE === 'owner' || window.JK_ROLE === 'user');
  const note = m => { if (typeof window.toast === 'function') window.toast(m); };
  setTimeout(async () => {
    if (!ready() || document.getElementById('actBox') || localStorage.getItem('mk:checkin') === today()) return;   // หน้ากิจกรรมเช็กอินเองอยู่แล้ว
    try {
      const r = await window.api('money_gacha', { op: 'daily' });
      localStorage.setItem('mk:checkin', today());
      const dy = r && r.daily; if (dy) { const m = [dy.got ? 'ลุ้นได้ตั๋ว 1 ใบ' : '', dy.special ? dy.special.name + ' +' + dy.special.t + ' ตั๋ว' : '', dy.monthly ? 'ประทับครบ ' + dy.monthly.n + ' วันเดือนนี้ ' + (dy.monthly.rw.g ? '+ใบการันตี Epic' : '+' + dy.monthly.rw.t + ' ตั๋ว') : '', dy.gt ? 'ตั๋วพิเศษ +' + dy.gt : ''].filter(Boolean); if (dy.bless && window.MKCat && MKCat.bless) MKCat.bless(dy.bless); if (m.length) note('📅 เช็กอินวันนี้ · ' + m.join(' · ') + ' 🎟'); }
    } catch (e) {}
  }, 2500);
  document.addEventListener('mk:lucky', async () => {
    if (!ready()) return;
    try {
      const r = await window.api('money_gacha', { op: 'lucky' }), x = r && r.lucky;
      if (!x) return;
      if (x.suspect && window.MKCat && MKCat.police) MKCat.police(x.msg); else if (x.msg) note(x.msg);
    } catch (e) {}
  });
})();
