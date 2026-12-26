/* แอปเงิน: ตัวเก็บไฟล์ในเครื่อง (v243)
 * เปิดจากเครื่องทันที (ไม่รอเน็ต) · ติดตั้งเวอร์ชันใหม่เบื้องหลัง: ดึงทุกไฟล์สด แล้วเช็กลายนิ้วมือ (SHA-1) ต้องตรงชุดทุกไฟล์ ไม่ตรง = ไม่ติดตั้ง (กันไฟล์เก่า/ใหม่ปนกัน)
 * ติดตั้งเสร็จแล้วรอ (หน้าแอปขึ้นแถบ "มีเวอร์ชันใหม่" → แตะ = ข้อความ skip) · hk.html/hk.js (แอปเล็กใน LINE) ใช้เน็ตก่อน ช้าเกิน 3 วิใช้ของในเครื่อง
 * ไฟล์นี้สร้างด้วย build_sw.py (อย่าแก้ HASH เอง) */
const VER = '243';
const CACHE = 'ngoen-v' + VER;
const HASH = {
 "bgpat.css": "07587d6af1c5",
 "money.html": "8391c9f0e002",
 "split.html": "e3015138210f",
 "vault.html": "b08fc157e9a2",
 "hk.html": "5f524ae86c02",
 "hk.js": "82567a1aaae2",
 "hkhead.js": "6ca89cd3309a",
 "hkld.js": "0fe207cc1780",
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
 "manifest.json": "9972460c302f",
 "style.css": "28dd1ce870c8",
 "hub.js": "a4784f596919",
 "mcore.js": "aa73c9da74d3",
 "money.js": "65dbd51895d0",
 "owe.js": "d5ab51a55ec1",
 "scat.js": "e948cb655edc",
 "qrcode.js": "e84be42f244b",
 "vault.js": "252c48c22962",
 "admin.html": "2c5a085fecbf",
 "admin.js": "9ba684b2882a",
 "chars.html": "44f05d726a63",
 "chars.js": "f55abd0f0999",
 "acct.js": "09c14cfbde1d",
 "mkcat.js": "c7f509d532d2",
 "mkcard.js": "540ec3d88a9b",
 "mkcast.js": "ab053b5d03b5",
 "mkgame.js": "1313b6b35389",
 "mkpair.js": "b8b051eed608",
 "eventbg.js": "173a56d4ccc8",
 "activity.html": "c24042ab599b",
 "activity.js": "5fa0072e1bcf",
 "me.html": "079014a2d445",
 "me.js": "17f5bcce8846",
 "mkscene.js": "5bd0bc909d5c",
 "mextra.js": "3e571e7a8276",
 "mkfb.js": "bae1cd43ba1d",
 "fbart.js": "d5e5b63d9cb8",
 "eatfx.js": "122ab5aa1b87",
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
    // ⚡ ไฟล์ที่ไม่เปลี่ยน (ลายนิ้วมือตรงกับในแคชเก่า) = คัดลอกจากแคชเก่า · ที่เปลี่ยนดึงใหม่ทีละ 6 ไฟล์พร้อมกัน (เดิมโหลดใหม่ทั้งชุด ~1MB ทีละไฟล์)
    const olds = (await caches.keys()).filter(k => k.startsWith('ngoen-') && k !== CACHE);
    const reuse = async f => {
      const href = new URL(f, self.registration.scope).href;
      for (const k of olds) {
        const r = await (await caches.open(k)).match(href); if (!r) continue;
        const buf = await r.arrayBuffer();
        if ((await sha1(buf)) === HASH[f]) { await c.put(href, new Response(buf, { headers: { 'Content-Type': r.headers.get('Content-Type') || 'text/html' } })); return true; }
      }
      return false;
    };
    const get = async f => {
      if (await reuse(f)) return;
      const res = await fetch(new Request(f + '?sw=' + VER, { cache: 'reload' }));
      if (!res.ok) throw new Error('fetch ' + f + ' ' + res.status);
      const buf = await res.clone().arrayBuffer();
      if ((await sha1(buf)) !== HASH[f]) throw new Error('ไฟล์ยังไม่ตรงชุด ' + f);   // GitHub ยังอัปไม่ครบ/แคชเก่า → ไม่ติดตั้ง ลองใหม่รอบหน้า
      await c.put(new URL(f, self.registration.scope).href, new Response(buf, { headers: { 'Content-Type': res.headers.get('Content-Type') || 'text/html' } }));
    };
    const todo = Object.keys(HASH);
    await Promise.all(Array.from({ length: 6 }, async () => { while (todo.length) await get(todo.shift()); }));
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
const keyOf = req => { const u = new URL(req.url); u.search = ''; u.hash = ''; if (u.href === self.registration.scope || u.href === self.registration.scope + 'index.html') u.href = new URL('money.html', self.registration.scope).href; return u.href; };
function timed(req, ms) {
  const net = fetch(req);
  return new Promise(resolve => {
    let done = false;
    const use = r => { if (!done && r) { done = true; resolve(r); } };
    const t = setTimeout(() => caches.match(keyOf(req)).then(use), ms);
    net.then(r => { if (!r.ok) return caches.match(keyOf(req)).then(h => { clearTimeout(t); use(h || r); }); clearTimeout(t); use(r); })   // GitHub ตอบ 404/503 = ใช้ของในเครื่องแทน.catch(() => { clearTimeout(t); caches.match(keyOf(req)).then(r => use(r || Response.error())); });
  });
}
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // 📥 แชร์รูปสลิปจากแอปอื่น (manifest share_target): เก็บไฟล์ไว้ในแคช mk-share แล้วพาไปหน้าเงิน (#share อ่านต่อ)
  if (e.request.method === 'POST' && url.origin === location.origin && url.searchParams.has('share')) {
    e.respondWith((async () => {
      try {
        const fd = await e.request.formData(), c = await caches.open('mk-share');
        const fs = fd.getAll('file').filter(f => f && f.size).slice(0, 10);
        for (let i = 0; i < fs.length; i++) await c.put(new URL('mk-share/' + Date.now() + '-' + i, self.registration.scope).href, new Response(fs[i], { headers: { 'Content-Type': fs[i].type || 'image/jpeg', 'X-Name': encodeURIComponent(fs[i].name || 'slip.jpg') } }));
      } catch (er) {}
      return Response.redirect(new URL('money.html#share', self.registration.scope).href, 303);
    })());
    return;
  }
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.searchParams.has('sw') || url.searchParams.has('fix')) return;
  // hk.html ดึงเน็ตก่อน → ไฟล์ที่ hk.html เรียก (mkcat qrcode mkcard eventbg ...) ต้องเน็ตก่อนด้วย ไม่งั้น hk.js ใหม่ทำงานกับ mkcat เก่า
  let fromHk = false; try { fromHk = /\/hk\.html$/.test(new URL(e.request.referrer || 'about:blank').pathname); } catch (er) {}
  // ⚡ ไฟล์ที่ hk.html เรียกพร้อม ?v= ตรงกับรุ่นของตัวเก็บไฟล์นี้ = ไฟล์ในแคชคือรุ่นเดียวกันพอดี (ตรวจ SHA-1 ตอนติดตั้งแล้ว) → ใช้ในเครื่องทันที ไม่ต้องรอเน็ต (v197)
  if (fromHk && url.searchParams.get('v') === VER) { e.respondWith(caches.open(CACHE).then(c => c.match(keyOf(e.request))).then(hit => hit || timed(e.request, 3000))); return; }
  if (NET_FIRST.test(url.pathname) || fromHk) { e.respondWith(timed(e.request, 3000)); return; }
  e.respondWith(caches.open(CACHE).then(c => c.match(keyOf(e.request))).then(hit => hit || fetch(e.request)));
});
