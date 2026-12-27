/* 🙋 หน้า "ฉัน": โปรไฟล์ (ชื่อที่เพื่อนเห็น + รูปแทนตัว) · ทางเข้าเพื่อน ตู้รหัส สมุดการ์ด ฉายา · ตั้งค่าอยู่ที่ ⚙ ด้านบน */
(function () {
  const AVC = ['#ffe7c2', '#d8f2e2', '#dbeafe', '#fde2e4', '#ede4ff', '#fff4b8', '#e2e8f0', '#ffd8c2'];
  const $ = s => document.querySelector(s), set = (s, t) => { const e = $(s); if (e) e.textContent = t; };
  if (!cfg.key) { set('#meName', 'ยังไม่ได้เข้าสู่ระบบ'); set('#meSub', 'เข้าสู่ระบบด้วย LINE เพื่อใช้โปรไฟล์และเพื่อน'); if (window.hubLogin) setTimeout(() => window.hubLogin(), 300); return; }
  const g = (op, b) => api('money_gacha', Object.assign({ op }, b || {}));
  function paint(p, f) {
    const P = (p && p.profile) || {}, F = (f && f.friends) || {}, me = F.me || {};
    set('#meName', P.nick || P.name || 'ฉัน');
    set('#meSub', (me.title ? 'ฉายา ' + me.title + ' · ' : '') + 'ชื่อที่เพื่อนเห็นในแมวกวักและเว็บกลุ่ม');
    if (!P.nick) {   // 🙋 v219 ยังไม่ตั้งชื่อเล่น = ชวนตั้ง (ปุ่มเด่น)
      set('#meSub', 'ยังไม่ได้ตั้งชื่อและรูป · ตั้งแล้วเพื่อนจำคุณได้ง่ายขึ้น');
      const a = document.querySelector('#mePf .ui-mini'); if (a) { a.textContent = 'ตั้งชื่อ/รูป'; a.style.cssText = 'background:var(--ink);color:var(--on-ink);border-color:var(--ink);font-weight:600;text-decoration:none'; }
    }
    const av = $('.me-av'); if (av) { av.textContent = P.av || (P.nick || P.name || '?').trim().charAt(0); av.style.background = AVC[+P.avc || 0]; }
    const n = (F.list || []).length, rq = (F.reqIn || []).length;
    set('#meFr', (rq ? `มีคำขอเป็นเพื่อน ${rq} คน · ` : '') + (n ? `เพื่อน ${n} คน` : 'ยังไม่มีเพื่อน · ส่งลิงก์ชวนได้'));
    { const o = document.querySelector('.me-list .me-dot'); if (o) o.remove(); }
    if (rq) { const a = document.querySelector('.me-list a[href="activity.html#friends"] b'); if (a) a.insertAdjacentHTML('beforeend', ` <i class="me-dot">${rq}</i>`); }
    if (me.total) set('#meAlb', `สะสมแล้ว ${me.have}/${me.total} ใบ`);
    if (me.title) set('#meTtl', 'ใช้อยู่: ' + me.title);
  }
  (async () => {
    const S = window.hubSnap, s = S && S.get('me');
    if (s && s.v) { try { paint(s.v.p, s.v.f); } catch (e) {} }   // ⚡ v257 ขึ้นข้อมูลล่าสุดทันที แล้วอัปเดตตามหลัง
    try {
      const [p, f] = await Promise.all([g('profile'), g('friends').catch(() => null)]);
      const f2 = f || (s && s.v && s.v.f) || null;
      paint(p, f2);
      if (S) { const F = (f2 && f2.friends) || {}, n = x => Array.from({ length: (x || []).length }, () => 0); S.set('me', { p: { profile: (p && p.profile) || {} }, f: { friends: { me: F.me, list: n(F.list), reqIn: n(F.reqIn) } } }); }   // เก็บแค่จำนวนเพื่อน ไม่เก็บรายชื่อ
      if (window.hubLoaded) window.hubLoaded('money_gacha');
    } catch (e) { if (!s) set('#meSub', 'โหลดไม่สำเร็จ ลองใหม่อีกครั้ง'); showStatus(e.message); }
  })();
})();
