/* แอปเงิน: ตัวเก็บไฟล์ในเครื่อง (v159)
 * เปิดจากเครื่องทันที (ไม่รอเน็ต) · ติดตั้งเวอร์ชันใหม่เบื้องหลัง: ดึงทุกไฟล์สด แล้วเช็กลายนิ้วมือ (SHA-1) ต้องตรงชุดทุกไฟล์ ไม่ตรง = ไม่ติดตั้ง (กันไฟล์เก่า/ใหม่ปนกัน)
 * ติดตั้งเสร็จแล้วรอ (หน้าแอปขึ้นแถบ "มีเวอร์ชันใหม่" → แตะ = ข้อความ skip) · hk.html/hk.js (แอปเล็กใน LINE) ใช้เน็ตก่อน ช้าเกิน 3 วิใช้ของในเครื่อง
 * ไฟล์นี้สร้างด้วย build_sw.py (อย่าแก้ HASH เอง) */
const VER = '159';
const CACHE = 'ngoen-v' + VER;
const HASH = {
 "money.html": "edaadd60d15a",
 "split.html": "41bacffd7a01",
 "vault.html": "e0fa7e173a0c",
 "hk.html": "dd099c552878",
 "hk.js": "980baa86fb4d",
 "jod.png": "71ef6400d87f",
 "jod-flex.png": "1910a4299331",
 "jod-cheer.png": "fca26bd56cc5",
 "jod-angry.png": "166e16ea4c51",
 "jod-mad.png": "edf71e4335ca",
 "jod-sleep.png": "5bd418a6d470",
 "jod-gold.png": "9789d9f69ec7",
 "jod-silver.png": "f3b36ef5be51",
 "jod-bronze.png": "b87588cafab9",
 "jod-flash.png": "58120c52e52c",
 "jod-turtle.png": "39b74050bb7b",
 "jod-snail.png": "86deaff59ef6",
 "jod-sloth.png": "b3ee213a8729",
 "manifest.json": "9bd7b3b4ea31",
 "style.css": "4f70d0098b0d",
 "hub.js": "ec32bd0b0ed6",
 "mcore.js": "844bff6a54c5",
 "money.js": "d8fd4fd4a77f",
 "owe.js": "f5d6ea5d604d",
 "scat.js": "af401954b3f5",
 "qrcode.js": "e84be42f244b",
 "vault.js": "20ba4fc55eff",
 "admin.html": "ea473ba2daaa",
 "admin.js": "8a3529a651a2",
 "acct.js": "ffa468743e7f",
 "mkcat.js": "e35664280f83",
 "mkcard.js": "1e7956503b5b",
 "eventbg.js": "3b27c46e3083",
 "activity.html": "0a8a5a5f87b6",
 "activity.js": "05ae7a924fa5",
 "icon-192.png": "ff9b9b11a836",
 "icon-512.png": "9a24e3a2b937",
 "icon-180.png": "0992d0e67e43"
};
const LOG = 'mk-swlog', LOG_URL = () => new URL('mk-swlog', self.registration.scope).href;   // แคชแยก ไม่ขึ้นต้น ngoen- = activate ไม่ลบ
const NET_FIRST = /\/(hk\.html|hk\.js)$/;

async function sha1(buf) { const h = await crypto.subtle.digest('SHA-1', buf); return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 12); }
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    try {
    for (const f of Object.keys(HASH)) {
      const res = await fetch(new Request(f + '?sw=' + VER, { cache: 'reload' }));
      if (!res.ok) throw new Error('fetch ' + f + ' ' + res.status);
      const buf = await res.clone().arrayBuffer();
      if ((await sha1(buf)) !== HASH[f]) throw new Error('ไฟล์ยังไม่ตรงชุด ' + f);   // GitHub ยังอัปไม่ครบ/แคชเก่า → ไม่ติดตั้ง ลองใหม่รอบหน้า
      await c.put(new URL(f, self.registration.scope).href, new Response(buf, { headers: { 'Content-Type': res.headers.get('Content-Type') || 'text/html' } }));
    }
    } catch (err) {   // ไม่ครบชุด: ทิ้งของที่โหลดมาครึ่งๆ + จดไว้ให้หน้าสถานะระบบเห็น (ไม่ใช่เงียบหาย)
      await caches.delete(CACHE);
      try { await (await caches.open(LOG)).put(LOG_URL(), new Response(JSON.stringify({ ver: VER, err: String(err && err.message || err), at: new Date().toISOString() }), { headers: { 'Content-Type': 'application/json' } })); } catch (e) {}
      throw err;
    }
    try { await caches.delete(LOG); } catch (e) {}   // ติดตั้งผ่าน = ล้างบันทึกปัญหาเก่า
    if (!self.registration.active) self.skipWaiting();   // ติดตั้งครั้งแรก ใช้ได้เลย
  })());
});
self.addEventListener('message', e => { if (e.data === 'skip') self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('ngoen-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
const keyOf = req => { const u = new URL(req.url); u.search = ''; u.hash = ''; if (u.href === self.registration.scope) u.href = new URL('money.html', self.registration.scope).href; return u.href; };
function timed(req, ms) {
  const net = fetch(req);
  return new Promise(resolve => {
    let done = false;
    const use = r => { if (!done && r) { done = true; resolve(r); } };
    const t = setTimeout(() => caches.match(keyOf(req)).then(use), ms);
    net.then(r => { clearTimeout(t); use(r); }).catch(() => { clearTimeout(t); caches.match(keyOf(req)).then(r => use(r || Response.error())); });
  });
}
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.searchParams.has('sw') || url.searchParams.has('fix')) return;
  if (NET_FIRST.test(url.pathname)) { e.respondWith(timed(e.request, 3000)); return; }
  e.respondWith(caches.open(CACHE).then(c => c.match(keyOf(e.request))).then(hit => hit || fetch(e.request)));
});
