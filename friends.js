/* 👥 หน้าเพื่อน (v258 แยกจากหน้ากิจกรรม) · ตัวหน้าอยู่ใน mkcard.js activity({solo:'friends'}) */
(function () {
  const box = document.getElementById('frBox');
  if (!cfg.key) { showStatus('เข้าสู่ระบบด้วย LINE ก่อน แล้วเพิ่มเพื่อนได้เลย'); if (window.hubLogin) setTimeout(() => window.hubLogin(), 300); return; }
  if (!window.MKCard) { showStatus('โหลดหน้าเพื่อนไม่สำเร็จ ลองเปิดใหม่อีกครั้ง'); return; }
  MKCard.activity(box, { call: (op, b) => api('money_gacha', Object.assign({ op }, b || {})).catch(e => ({ ok: false, error: e.message })), heading: false, event: false, tab: 'friends', solo: 'friends', snap: window.hubSnap || null });
})();
