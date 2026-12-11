/* hk.html ส่วนหัว (แยกจาก inline เพื่อใช้ CSP ไม่ให้สคริปต์แปลกปลอมทำงาน · v197) */
(function () {
  // 🌗 ธีมที่เลือกเอง: สลับ @media (prefers-color-scheme: dark) ก่อนวาดหน้า
  try { var t = localStorage.getItem('hk:theme'); if (t === 'light' || t === 'dark') { for (var i = 0; i < document.styleSheets.length; i++) { var R; try { R = document.styleSheets[i].cssRules; } catch (e) { continue; } for (var j = 0; j < R.length; j++) { var r = R[j]; if (r.media && /prefers-color-scheme:\s*dark/.test(r.media.mediaText)) { r._o = r.media.mediaText; r.media.mediaText = t === 'dark' ? 'all' : 'not all'; } } } document.documentElement.style.colorScheme = t; } } catch (e) {}
  // 🎊 ดูตัวอย่างเทศกาล ?fest=
  try { var f = new URLSearchParams(location.search).get('fest'); if (/^(payday|santa|newyear|father|valentine|angpao|water|mother|kinje|halloween|loy|bday|none)$/.test(f || '')) window.MKCAT_FEST = f === 'none' ? '' : f; } catch (e) {}
  // 🔤 ฟอนต์ Google โหลดไม่บล็อก (แทน onload= ในแท็ก)
  try { var l = document.getElementById('gfont'); if (l) { if (l.sheet) l.media = 'all'; else l.addEventListener('load', function () { l.media = 'all'; }); } } catch (e) {}
  // 🖼 รูปที่โหลดไม่ได้ + data-rmerr = เอาออก (แทน onerror= ในแท็ก)
  document.addEventListener('error', function (e) { var x = e.target; if (x && x.hasAttribute && x.hasAttribute('data-rmerr')) x.remove(); }, true);
})();
