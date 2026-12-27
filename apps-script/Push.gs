/* ===================== 🔔 แจ้งเตือนบนเครื่อง (Web Push · v256 / BACKEND 113) =====================
 * เจ้าของเท่านั้น (ลองเองก่อนเปิดให้พลัส) · ไม่ใช้โควตา LINE · iPhone ต้องเปิดจากไอคอนหน้าจอโฮม iOS 16.4+
 * ส่งตรงไป Apple/Google/Mozilla · เนื้อความเข้ารหัสถึงเครื่อง (RFC 8291) คนกลางอ่านไม่ได้
 * props: WP_KEY กุญแจเซิร์ฟเวอร์ (ลับ สร้างเองครั้งแรกที่เปิดแจ้งเตือน) · WP_SUBS เครื่องที่เปิดไว้ (≤5) · ทั้งคู่ไม่ลงชีตสำรอง (PROPS_SECRET)
 * ส่งหลังปล่อยล็อกเสมอ: wpAdd_ เข้าคิว → wpFlush_ ท้าย doPost / รอบตั้งเวลา · ส่งพลาดไม่กระทบงานหลัก */
const WP_MAX = 5, WP_HOSTS = /^https:\/\/(?:[a-z0-9-]+\.)*(?:push\.apple\.com|fcm\.googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com)\/[!-~]{1,1000}$/;
let WP_Q = [];
const WP_0 = BigInt(0), WP_1 = BigInt(1), WP_2 = BigInt(2), WP_3 = BigInt(3), WP_4 = BigInt(4), WP_8 = BigInt(8), WP_127 = BigInt(127);   // ไม่ใช้รูป 1n (ตัวแก้ไข Apps Script บางรุ่นอ่านไม่ออก)

/* ---------- ไบต์ ---------- */
const wpU_ = a => Array.from(a, x => x & 255), wpS_ = a => a.map(x => x > 127 ? x - 256 : x);   // Apps Script ใช้ไบต์มีเครื่องหมาย
const wpB64_ = a => Utilities.base64EncodeWebSafe(wpS_(a)).replace(/=+$/, '');
const wpUn64_ = s => { s = String(s || '').replace(/=+$/, ''); while (s.length % 4) s += '='; return wpU_(Utilities.base64DecodeWebSafe(s)); };
const wpUtf_ = s => wpU_(Utilities.newBlob(String(s)).getBytes());
const wpBig_ = a => BigInt('0x' + (a.map(x => ('0' + x.toString(16)).slice(-2)).join('') || '0'));
const wpBytes_ = (n, len) => { let h = n.toString(16); while (h.length < len * 2) h = '0' + h; return h.match(/../g).map(x => parseInt(x, 16)); };
const wpSha_ = a => wpU_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, wpS_(a)));
const wpHmac_ = (key, a) => wpU_(Utilities.computeHmacSha256Signature(wpS_(a), wpS_(key)));
/** สุ่ม 32 ไบต์: UUID แบบสุ่มของระบบ 4 ตัว (488 บิต) ย่อด้วย SHA-256 */
const wpRand_ = () => wpSha_(wpUtf_([1, 2, 3, 4].map(() => Utilities.getUuid()).join('')));

/* ---------- เส้นโค้ง P-256 ---------- */
const WP_P = BigInt('0xffffffff00000001000000000000000000000000ffffffffffffffffffffffff'), WP_N = BigInt('0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551'),
  WP_B = BigInt('0x5ac635d8aa3a93e7b3ebbd55769886bc651d06b0cc53b0f63bce3c3e27d2604b'),
  WP_G = [BigInt('0x6b17d1f2e12c4247f8bce6e563a440f277037d812deb33a0f4a13945d898c296'), BigInt('0x4fe342e2fe1a7f9b8ee7eb4a7c0f9e162bce33576b315ececbb6406837bf51f5')];
const wpMod_ = (a, m) => { const r = a % m; return r < WP_0 ? r + m : r; };
function wpInv_(a, m) { let [x, y, u, v] = [wpMod_(a, m), m, WP_1, WP_0]; while (x > WP_1) { const q = y / x; [y, x] = [x, y - q * x]; [v, u] = [u, v - q * u]; } return wpMod_(u, m); }
/** k × จุด (พิกัดจาโคเบียน) */
function wpMul_(k, pt) {
  const p = WP_P, m = x => wpMod_(x, p);
  const dbl = ([X, Y, Z]) => { if (!Z || !Y) return [WP_0, WP_1, WP_0]; const d = m(Z * Z), g = m(Y * Y), b = m(X * g), a = m(WP_3 * (X - d) * (X + d)), x = m(a * a - WP_8 * b); return [x, m(a * (WP_4 * b - x) - WP_8 * g * g), m((Y + Z) * (Y + Z) - g - d)]; };
  const add = (A, B) => { if (!A[2]) return B; const [X, Y, Z] = A, z2 = m(Z * Z), u = m(B[0] * z2), s = m(B[1] * z2 * Z), h = m(u - X), r = m(s - Y); if (!h) return r ? [WP_0, WP_1, WP_0] : dbl(A); const h2 = m(h * h), h3 = m(h * h2), v = m(X * h2), x = m(r * r - h3 - WP_2 * v); return [x, m(r * (v - x) - Y * h3), m(Z * h)]; };
  let R = [WP_0, WP_1, WP_0]; const J = [pt[0], pt[1], WP_1];
  for (const b of k.toString(2)) { R = dbl(R); if (b === '1') R = add(R, J); }
  if (!R[2]) throw new Error('จุดไม่ถูกต้อง');
  const zi = wpInv_(R[2], p), z2 = m(zi * zi); return [m(R[0] * z2), m(R[1] * z2 * zi)];
}
const wpPub_ = pt => [4].concat(wpBytes_(pt[0], 32), wpBytes_(pt[1], 32));
/** 65 ไบต์ → จุด (ต้องอยู่บนเส้นโค้งจริง) */
function wpPoint_(a) {
  if (a.length !== 65 || a[0] !== 4) throw new Error('กุญแจของเครื่องไม่ถูกต้อง');
  const x = wpBig_(a.slice(1, 33)), y = wpBig_(a.slice(33));
  if (x >= WP_P || y >= WP_P || wpMod_(y * y - (x * x * x - WP_3 * x + WP_B), WP_P) !== WP_0) throw new Error('กุญแจของเครื่องไม่ถูกต้อง');
  return [x, y];
}
const wpScalar_ = () => wpMod_(wpBig_(wpRand_().concat(wpRand_().slice(0, 8))), WP_N - WP_1) + WP_1;

/* ---------- AES-128-GCM (เข้ารหัสอย่างเดียว ก้อนเล็ก) ---------- */
let WP_SB = null;
function wpSbox_() {
  if (WP_SB) return WP_SB;
  const s = []; let p = 1, q = 1;
  do { p = (p ^ (p << 1) ^ (p & 128 ? 0x11b : 0)) & 255; q ^= q << 1; q ^= q << 2; q ^= q << 4; q &= 255; if (q & 128) q ^= 9; const r = n => ((q << n) | (q >> (8 - n))) & 255; s[p] = q ^ r(1) ^ r(2) ^ r(3) ^ r(4) ^ 99; } while (p !== 1);
  s[0] = 99; return (WP_SB = s);
}
function wpAes_(key) {
  const S = wpSbox_(), w = key.slice(); let rc = 1;
  for (let i = 16; i < 176; i += 4) { let t = w.slice(i - 4, i); if (i % 16 === 0) { t = [S[t[1]] ^ rc, S[t[2]], S[t[3]], S[t[0]]]; rc = (rc << 1) ^ (rc & 128 ? 0x11b : 0); } for (let j = 0; j < 4; j++) w[i + j] = w[i - 16 + j] ^ t[j]; }
  const x2 = a => ((a << 1) ^ (a & 128 ? 0x11b : 0)) & 255;
  return block => {
    let s = block.map((b, i) => b ^ w[i]);
    for (let r = 1; r <= 10; r++) {
      const t = s.map((_, i) => S[s[(i + 4 * (i % 4)) % 16]]);
      if (r < 10) for (let c = 0; c < 16; c += 4) { const [a, b, d, e] = t.slice(c, c + 4), all = a ^ b ^ d ^ e; t[c] = a ^ all ^ x2(a ^ b); t[c + 1] = b ^ all ^ x2(b ^ d); t[c + 2] = d ^ all ^ x2(d ^ e); t[c + 3] = e ^ all ^ x2(e ^ a); }
      s = t.map((b, i) => b ^ w[r * 16 + i]);
    }
    return s;
  };
}
function wpGcm_(key, iv, plain) {
  const E = wpAes_(key), H = wpBig_(E(Array(16).fill(0))), ctr = n => iv.concat([n >>> 24 & 255, n >>> 16 & 255, n >>> 8 & 255, n & 255]), out = [], R = BigInt(225) << BigInt(120);
  for (let i = 0; i < plain.length; i += 16) { const k = E(ctr(2 + i / 16)); plain.slice(i, i + 16).forEach((b, j) => out.push(b ^ k[j])); }
  const mul = x => { let z = WP_0, v = H; for (let i = WP_127; i >= WP_0; i--) { if ((x >> i) & WP_1) z ^= v; v = v & WP_1 ? (v >> WP_1) ^ R : v >> WP_1; } return z; };
  let y = WP_0; for (let i = 0; i < out.length; i += 16) { const b = out.slice(i, i + 16); while (b.length < 16) b.push(0); y = mul(y ^ wpBig_(b)); }
  y = mul(y ^ BigInt(out.length * 8));
  const e0 = E(ctr(1)); return out.concat(wpBytes_(y, 16).map((b, i) => b ^ e0[i]));
}
/** เนื้อความเข้ารหัสถึงเครื่องเดียว (aes128gcm) · opt ใช้ในชุดทดสอบเท่านั้น */
function wpEncrypt_(sub, text, opt) {
  const ua = wpUn64_(sub.p), auth = wpUn64_(sub.a), d = opt ? wpBig_(wpUn64_(opt.d)) : wpScalar_(), salt = opt ? wpUn64_(opt.salt) : wpRand_().slice(0, 16), as = wpPub_(wpMul_(d, WP_G));
  const secret = wpBytes_(wpMul_(d, wpPoint_(ua))[0], 32), ikm = wpHmac_(wpHmac_(auth, secret), wpUtf_('WebPush: info').concat([0], ua, as, [1])), prk = wpHmac_(salt, ikm);
  const cek = wpHmac_(prk, wpUtf_('Content-Encoding: aes128gcm').concat([0, 1])).slice(0, 16), iv = wpHmac_(prk, wpUtf_('Content-Encoding: nonce').concat([0, 1])).slice(0, 12);
  return salt.concat([0, 0, 16, 0, 65], as, wpGcm_(cek, iv, wpUtf_(text).concat([2])));
}

/* ---------- กุญแจเซิร์ฟเวอร์ + ลายเซ็น ---------- */
function wpKey_() {
  let k = null; try { k = JSON.parse(props.getProperty('WP_KEY') || 'null'); } catch (e) {}
  if (!k || !k.d) { const d = wpScalar_(); k = { d: wpB64_(wpBytes_(d, 32)), pub: wpB64_(wpPub_(wpMul_(d, WP_G))) }; props.setProperty('WP_KEY', JSON.stringify(k)); }
  return k;
}
function wpAuth_(endpoint) {
  const k = wpKey_(), aud = endpoint.match(/^https:\/\/[^/]+/)[0], c = CacheService.getScriptCache(), ck = 'wpj:' + wpB64_(wpSha_(wpUtf_(aud + k.pub))).slice(0, 24);
  let t = c.get(ck);
  if (!t) {
    const enc = o => wpB64_(wpUtf_(JSON.stringify(o))), body = enc({ typ: 'JWT', alg: 'ES256' }) + '.' + enc({ aud: aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: APP_URL }), z = wpBig_(wpSha_(wpUtf_(body))), d = wpBig_(wpUn64_(k.d));
    let r = WP_0, s = WP_0; while (!r || !s) { const n = wpScalar_(); r = wpMod_(wpMul_(n, WP_G)[0], WP_N); s = wpMod_(wpInv_(n, WP_N) * (z + r * d), WP_N); }
    t = body + '.' + wpB64_(wpBytes_(r, 32).concat(wpBytes_(s, 32))); c.put(ck, t, 21600);
  }
  return 'vapid t=' + t + ', k=' + k.pub;
}

/* ---------- เครื่องที่เปิดไว้ + ส่ง ---------- */
function wpSubs_() { try { const a = JSON.parse(props.getProperty('WP_SUBS') || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
/** ส่งถึงทุกเครื่อง → [{name, code, plain}] · 404/410 = เครื่องเลิกรับ ลบออก · ส่งแบบมีเนื้อความไม่ผ่าน = ส่งแบบไม่มีเนื้อความ (เครื่องขึ้นข้อความกลาง) */
function wpSend_(msg) {
  const subs = wpSubs_(); if (!subs.length) return [];
  const text = JSON.stringify({ t: String(msg.t || 'แมวกวัก').slice(0, 80), b: String(msg.b || '').slice(0, 400), u: String(msg.u || 'money.html').slice(0, 200), k: String(msg.k || '').slice(0, 40) }), gone = [];
  const out = subs.map(s => {
    const go = plain => { const head = { Authorization: wpAuth_(s.e), TTL: '43200', Urgency: 'normal' }, o = { method: 'post', headers: head, muteHttpExceptions: true, followRedirects: false };
      if (!plain) { head['Content-Encoding'] = 'aes128gcm'; o.contentType = 'application/octet-stream'; o.payload = Utilities.newBlob(wpS_(wpEncrypt_(s, text)), 'application/octet-stream'); }
      return UrlFetchApp.fetch(s.e, o).getResponseCode(); };
    let code = 0, plain = false;
    try { code = go(false); } catch (e) { console.warn('webpush: ' + e); }
    if (!(code >= 200 && code < 300) && [401, 403, 404, 410, 429].indexOf(code) < 0) { plain = true; try { code = go(true); } catch (e) { console.warn('webpush เปล่า: ' + e); } }
    if (code === 404 || code === 410) gone.push(s.e); else if (!(code >= 200 && code < 300)) console.warn('webpush ' + s.n + ': ' + code);
    return { name: s.n, code: code, plain: plain };
  });
  if (gone.length) wpEdit_(a => a.filter(s => gone.indexOf(s.e) < 0));
  return out;
}
function wpEdit_(fn) {
  const lk = LockService.getScriptLock(), mine = !lk.hasLock(); if (mine && !lk.tryLock(10000)) throw new Error('ระบบกำลังยุ่ง ลองใหม่อีกครั้ง');
  try { const a = fn(wpSubs_()).slice(-WP_MAX); props.setProperty('WP_SUBS', JSON.stringify(a)); return a; } finally { if (mine) lk.releaseLock(); }
}
/** เข้าคิว (ส่งหลังปล่อยล็อก) */
function wpAdd_(t, b, u, k) { if (WP_Q.length < 3) WP_Q.push({ t: t, b: b, u: u, k: k }); }
function wpFlush_() { const q = WP_Q; WP_Q = []; q.forEach(m => { try { wpSend_(m); } catch (e) { console.warn('webpush: ' + e); } }); }
/** ข้อความ LINE ที่ส่งหาเจ้าของ = เด้งบนเครื่องด้วย */
function wpFromLine_(msgs) {
  const m = [].concat(msgs || [])[0]; if (!m) return;
  const s = String(m.altText || m.text || '').replace(/^🐱 /, '').trim(), i = s.indexOf('\n'); if (!s) return;
  wpAdd_(i > 0 ? s.slice(0, i) : 'แมวกวัก', i > 0 ? s.slice(i + 1).trim() : s, /เพื่อน|คืน|ค้าง/.test(s) ? 'money.html#owe' : 'money.html');
}
/** บิลกลุ่มที่เจ้าของเป็นคนจ่ายก่อน: เพื่อนแจ้งจ่าย / สลิปผ่านเอง */
function wpPaid_(b, list, st) {
  const o = props.getProperty('LINE_USER_ID'); if (!o || !b.payer || b.payer.uid !== o) return;
  const a = list.filter(m => m.uid !== o && (st === 'told' || (st === 'ok' && m.auto))); if (!a.length) return;
  const names = [...new Set(a.map(m => m.name))].join(', ');
  wpAdd_(names + (st === 'ok' ? ' จ่ายแล้ว ✓' : ' แจ้งว่าจ่ายแล้ว'), cut_(b.title, 40) + ' ' + grpB_(grpSum_(a)) + (st === 'ok' ? '' : ' · รอคุณยืนยัน'), 'money.html#owe', 'p' + b.id);
}
/** เพื่อนเปิดบิลใหม่ที่เจ้าของต้องจ่าย */
function wpBill_(b) {
  const o = props.getProperty('LINE_USER_ID'); if (!o || !b.payer || b.payer.uid === o) return;
  const mine = grpMine_(b, o, '').filter(m => m.st === 'wait'); if (!mine.length) return;
  wpAdd_(b.payer.name + ' เปิดบิลใหม่', cut_(b.title, 40) + ' · ส่วนของคุณ ' + grpB_(grpSum_(mine)), 'money.html#owe', 'b' + b.id);
}
/** คำสั่งจากแอป (เจ้าของ) */
function wpApi_(body) {
  const op = String(body.op || '');
  if (op === 'key') return { pub: wpKey_().pub };
  if (op === 'on') {
    const s = body.sub || {}, e = String(s.endpoint || ''), k = s.keys || {}; if (!WP_HOSTS.test(e)) throw new Error('เครื่องนี้ใช้บริการแจ้งเตือนที่ยังไม่รองรับ');
    wpPoint_(wpUn64_(k.p256dh)); if (wpUn64_(k.auth).length !== 16) throw new Error('กุญแจของเครื่องไม่ถูกต้อง');
    const n = String(body.name || 'เครื่องนี้').replace(/[<>"'`]/g, '').slice(0, 30), old = String(body.old || '');
    return { n: wpEdit_(a => a.filter(x => x.e !== e && x.e !== old).concat([{ e: e, p: String(k.p256dh), a: String(k.auth), n: n, at: todayStr_() }])).length };
  }
  if (op === 'off') return { n: wpEdit_(a => a.filter(x => x.e !== String(body.endpoint || ''))).length };
  if (op === 'test') return { sent: wpSend_({ t: 'แมวกวักส่งถึงแล้ว 🐾', b: 'แจ้งเตือนบนเครื่องนี้ใช้ได้', u: 'money.html', k: 'test' }) };
  throw new Error('ไม่รู้จักคำสั่งนี้');
}
