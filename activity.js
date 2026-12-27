/* 🎁 หน้ากิจกรรมในแอป: การ์ดแมวสะสม (mkcard.js) · คุยกับหลังบ้านผ่าน money_gacha (บัญชีผู้ใช้ → acct.js ส่งต่อเป็น app_gacha) */
(function () {
  const box = document.getElementById('actBox'), ev = { header: document.querySelector('header.top'), safe: true };   // 🎪 ป้ายงาน + พื้นหลังล็อก (eventbg.js)
  if (!cfg.key || !window.MKCard) { if (window.MKEventBg) MKEventBg.mount(box, ev); }
  if (!cfg.key) { showStatus('เข้าสู่ระบบด้วย LINE ก่อน แล้วสะสมการ์ดแมวได้เลย'); if (window.hubLogin) setTimeout(() => window.hubLogin(), 300); return; }
  if (!window.MKCard) { showStatus('โหลดหน้ากิจกรรมไม่สำเร็จ ลองเปิดใหม่อีกครั้ง'); return; }
  const call = (op, b) => api('money_gacha', Object.assign({ op: op }, b || {})).catch(e => ({ ok: false, error: e.message })).then(r => { if (window.hubLoaded) window.hubLoaded('money_gacha'); return r; });   // ปิดแมวรอโหลด (บัญชีผู้ใช้ไม่ผ่านตัวดักของ hub.js)
  if (location.hash === '#friends') { location.replace('friends.html'); return; }
  let name = '';
  try { const u = JSON.parse(localStorage.getItem('m:user') || 'null'); name = (u && (u.nick || u.name)) || ''; } catch (e) {}
  const tab = (location.hash.slice(1) || '').replace(/[^a-z]/g, '');
  MKCard.activity(box, { call: call, name: name, heading: false, hash: true, snap: window.hubSnap || null, event: ev, tab: ['gacha', 'album', 'shop', 'ach', 'title', 'cal', 'game', 'friends'].indexOf(tab) >= 0 ? tab : undefined });
})();
