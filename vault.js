/* แมวกวัก — ตู้รหัสส่วนตัว
 * เข้ารหัส/ถอดรหัสในเครื่องเท่านั้น (PBKDF2-SHA256 → AES-256-GCM)
 * Google Sheet เก็บแค่ข้อมูลที่เข้ารหัสแล้ว รหัสหลักไม่ถูกส่งไปที่ไหน
 */
const $ = s => document.querySelector(s);
const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
};
const DEFAULT_URL = 'https://script.google.com/macros/s/AKfycbwzD8Bffxcrd4Md_RgM-XcxiBWssGCvqV3zasNlXL-UR1Ulet2XySmBAz5MV6iERtJA/exec';
const cfg = LS.get('cfg', { url: '', key: '' });
if (!cfg.url) cfg.url = DEFAULT_URL;

const ITER = 310000;               // รอบของ PBKDF2 (ยิ่งมากยิ่งเดายาก)
const CHECK_TEXT = 'jodngan-vault-ok';
const LOCK_IDLE_MS = 5 * 60 * 1000;    // ไม่ได้ใช้ 5 นาที = ล็อก
const LOCK_HIDDEN_MS = 60 * 1000;      // สลับไปแอปอื่นเกิน 1 นาที = ล็อก
/* หมวดตั้งต้น + คำที่ใช้เดาหมวดจากชื่อ/เว็บ/อีเมล */
/* หมวดชุดเดิม (ไม่ใช้แล้ว ตู้นี้ใช้ CAT_RULES_PERSONAL) */
const CAT_RULES_WORK = [
  ['🏢 ระบบบริษัท', /tibd|erp|\bhr\b|intranet|ระบบ|portal|admin|odoo|sap|backoffice|หลังบ้าน/i],
  ['📧 อีเมลงาน', /mail|outlook|gmail|workspace|อีเมล|exchange|zimbra/i],
  ['🌐 เว็บไซต์/โดเมน', /wordpress|wp-admin|domain|โดเมน|godaddy|namecheap|cloudflare|hosting|cpanel|plesk|เว็บ|website|wix|webflow/i],
  ['☁️ คลาวด์/เซิร์ฟเวอร์', /aws|azure|gcp|google cloud|firebase|vercel|netlify|railway|digitalocean|server|vps|ssh|database|github|gitlab|apps script/i],
  ['🛠 เครื่องมือทำงาน', /slack|teams|zoom|notion|trello|asana|jira|clickup|canva|figma|adobe|miro|drive|dropbox|onedrive|chatgpt|claude|openai|capcut/i],
  ['📣 เพจ/โซเชียล/โฆษณา', /facebook|\bfb\b|page|เพจ|meta|business|ads|instagram|tiktok|line oa|line official|youtube|linkedin|x\.com|twitter/i],
  ['💳 การเงิน/ชำระเงิน', /bank|ธนาคาร|chillpay|omise|2c2p|stripe|paypal|payment|ชำระ|kbiz|business net|bizchannel|cash/i],
  ['🧾 ภาษี/ราชการ', /สรรพากร|rd\.go|ภาษี|e-?filing|dbd|พาณิชย์|ประกันสังคม|sso|go\.th|ราชการ|e-?tax/i],
  ['🤝 ลูกค้า/พาร์ทเนอร์', /ลูกค้า|client|partner|vendor|supplier|ซัพ|โครงการ|project/i],
  ['🖨 อุปกรณ์/Wi-Fi ออฟฟิศ', /wifi|wi-fi|router|printer|ปริ้น|เครื่องพิมพ์|cctv|กล้อง|nas|switch|vpn/i],
];
const CAT_RULES_PERSONAL = [
  ['📧 อีเมล/บัญชีหลัก', /gmail|outlook|hotmail|yahoo|mail|อีเมล|proton|apple id|icloud|google|microsoft/i],
  ['🏦 ธนาคาร/บัตร', /bank|ธนาคาร|กสิกร|kbank|k plus|kplus|scb|ไทยพาณิชย์|กรุงเทพ|bbl|กรุงไทย|ktb|krungthai|ttb|กรุงศรี|krungsri|ออมสิน|gsb|uob|cimb|ธกส|baac|mymo|paotang|เป๋าตัง|บัตร|card|visa|master|truemoney|true money|wallet|rabbit|line ?pay|paypal|shopeepay/i],
  ['📈 ลงทุน', /หุ้น|ลงทุน|กองทุน|fund|stock|settrade|streaming|bitkub|binance|crypto|คริปโต|finnomena|dime|webull|ทอง|gold|innovestx/i],
  ['💬 โซเชียล/แชท', /facebook|\bfb\b|instagram|\big\b|tiktok|twitter|x\.com|threads|\bline\b|ไลน์|discord|telegram|whatsapp|messenger|pantip|reddit|linkedin/i],
  ['🛒 ช้อปปิ้ง/เดลิเวอรี่', /shopee|lazada|amazon|aliexpress|temu|central|ikea|lotus|bigc|makro|tops|uniqlo|nike|adidas|ช้อป|shop|grab|lineman|line man|foodpanda|robinhood|starbucks|the1/i],
  ['🎬 ดูหนัง/ฟังเพลง', /netflix|spotify|disney|hbo|\bmax\b|prime video|viu|wetv|iqiyi|trueid|monomax|apple music|joox|youtube/i],
  ['🎮 เกม', /steam|epic|playstation|psn|xbox|nintendo|garena|riot|valorant|rov|genshin|hoyoverse|roblox|minecraft|battle\.net|ubisoft|เกม/i],
  ['✈️ เดินทาง', /airasia|thai airways|การบินไทย|nok|lion|bangkok airways|agoda|booking|traveloka|trip\.com|airbnb|klook|bolt|bts|mrt|รถไฟ|โรงแรม/i],
  ['📱 มือถือ/เน็ต/บ้าน', /\bais\b|true\b|dtac|\bnt\b|3bb|ทรู|เอไอเอส|ดีแทค|internet|wifi|wi-fi|router|การไฟฟ้า|\bpea\b|\bmea\b|ประปา|คอนโด|นิติ|บ้าน|tapo|xiaomi|smart|ทีวี/i],
  ['🏛 ราชการ/สุขภาพ/ประกัน', /สรรพากร|ภาษี|ประกันสังคม|go\.th|ไทยดี|thaid|หมอพร้อม|กยศ|โรงพยาบาล|hospital|ประกัน|insurance|aia|เมืองไทย|allianz|fwd|คลินิก|ฟิตเนส|fitness|gym/i],
  ['🎓 เรียน/แอปอื่นๆ', /udemy|coursera|skooldio|duolingo|มหาวิทยาลัย|\.ac\.th|เรียน|คอร์ส|chatgpt|openai|claude|canva|notion|dropbox/i],
];
/* 🗂 หมวดย่อย (ตู้ส่วนตัว): เก็บใน it.sub (เข้ารหัสไปด้วย) · รายการเก่าที่ไม่มี sub = เดาให้ตอนแสดง ไม่ต้องบันทึกใหม่ */
const SUB_RULES = {
  '📧 อีเมล/บัญชีหลัก': [['Google', /gmail|google|youtube/i], ['Apple', /apple|icloud/i], ['Microsoft', /outlook|hotmail|microsoft|live\.com/i], ['อีเมลอื่น', /yahoo|proton|mail|อีเมล/i]],
  '🏦 ธนาคาร/บัตร': [['บัตรเครดิต', /บัตร|card|credit|ktc|aeon|อิออน|first ?choice|citi|amex/i], ['e-Wallet', /truemoney|ทรูมันนี่|wallet|rabbit|line ?pay|shopee ?pay|paypal|เป๋าตัง|paotang/i], ['แอปธนาคาร', /bank|ธนาคาร|กสิกร|kbank|k ?plus|scb|ไทยพาณิชย์|กรุงเทพ|bbl|กรุงไทย|ktb|krungthai|ttb|กรุงศรี|krungsri|ออมสิน|gsb|ธกส|uob|cimb|kkp|เกียรตินาคิน|tisco/i]],
  '📈 ลงทุน': [['คริปโต', /bitkub|binance|crypto|คริปโต|okx|bybit|coinbase|metamask/i], ['ทอง', /ทอง|gold|ฮั่วเซ่งเฮง/i], ['หุ้น/กองทุน', /หุ้น|กองทุน|fund|stock|settrade|streaming|finnomena|dime|webull|innovestx|ลงทุน/i]],
  '💬 โซเชียล/แชท': [['Facebook/IG', /facebook|\bfb\b|instagram|\big\b|messenger|threads/i], ['LINE', /\bline\b|ไลน์/i], ['TikTok/X', /tiktok|twitter|x\.com/i], ['แชท/ชุมชน', /discord|telegram|whatsapp|pantip|reddit|linkedin/i]],
  '🛒 ช้อปปิ้ง/เดลิเวอรี่': [['เดลิเวอรี่', /grab|lineman|line man|foodpanda|robinhood/i], ['ช้อปออนไลน์', /shopee|lazada|amazon|aliexpress|temu/i], ['ร้าน/สมาชิก', /central|ikea|lotus|bigc|makro|tops|uniqlo|nike|adidas|starbucks|7-?eleven|the ?1|shop|ช้อป/i]],
  '🎬 ดูหนัง/ฟังเพลง': [['ฟังเพลง', /spotify|apple music|joox/i], ['ดูหนัง/ซีรีส์', /netflix|disney|hbo|\bmax\b|prime video|viu|wetv|iqiyi|trueid|monomax|youtube/i]],
  '🎮 เกม': [['คอนโซล', /playstation|psn|xbox|nintendo/i], ['PC', /steam|epic|battle\.net|ubisoft|riot|valorant/i], ['มือถือ', /garena|rov|genshin|hoyoverse|roblox|minecraft/i]],
  '✈️ เดินทาง': [['สายการบิน', /airasia|thai airways|การบินไทย|nok|lion|bangkok airways/i], ['ที่พัก/ทัวร์', /agoda|booking|airbnb|โรงแรม|traveloka|trip\.com|klook/i], ['เดินทางในเมือง', /bolt|bts|mrt|รถไฟ|grab/i]],
  '📱 มือถือ/เน็ต/บ้าน': [['มือถือ', /\bais\b|true\b|dtac|ทรู|เอไอเอส|ดีแทค/i], ['เน็ตบ้าน/Wi-Fi', /3bb|\bnt\b|internet|wifi|wi-fi|router/i], ['บ้าน/คอนโด', /การไฟฟ้า|\bpea\b|\bmea\b|ประปา|คอนโด|นิติ|บ้าน/i]],
  '🏛 ราชการ/สุขภาพ/ประกัน': [['ราชการ/ภาษี', /สรรพากร|ภาษี|ประกันสังคม|go\.th|ไทยดี|thaid|กยศ/i], ['สุขภาพ', /หมอพร้อม|โรงพยาบาล|hospital|คลินิก/i], ['ประกัน', /ประกัน|insurance|\baia\b|\bfwd\b|allianz/i]],
  '🎓 เรียน/แอปอื่นๆ': [['เรียน', /udemy|coursera|skooldio|duolingo|มหาวิทยาลัย|\.ac\.th|เรียน|คอร์ส/i], ['แอปทำงาน/AI', /chatgpt|openai|claude|canva|notion|dropbox/i]],
};
function guessSub(o, c) {
  const rs = SUB_RULES[c || o.cat] || [], t = [o.name, o.url, o.user && /@/.test(o.user) ? o.user.split('@')[1] : ''].filter(Boolean).join(' ');
  const r = t && rs.find(x => x[1].test(t));
  return r ? r[0] : '';
}
const subOf = it => it.sub || guessSub(it);
let space = 'personal';   // ตู้รหัสส่วนตัว
const rules = () => space === 'personal' ? CAT_RULES_PERSONAL : CAT_RULES_WORK;
const defaultCats = () => [...rules().map(r => r[0]), '🔖 อื่นๆ'];
const LEGACY_CATS = { 'งาน': '🏢 ระบบบริษัท', '🏢 งาน': '🏢 ระบบบริษัท', 'ธนาคาร/การเงิน': '💳 การเงิน/ชำระเงิน', 'อีเมล': '📧 อีเมลงาน', 'โซเชียล': '📣 เพจ/โซเชียล/โฆษณา', 'ช้อปปิ้ง': '🔖 อื่นๆ', 'อื่นๆ': '🔖 อื่นๆ', '🏦 ธนาคาร': '🏦 ธนาคาร/บัตร', '💳 บัตร/e-Wallet': '🏦 ธนาคาร/บัตร', '📧 อีเมล': '📧 อีเมล/บัญชีหลัก', '🛒 ช้อปปิ้ง': '🛒 ช้อปปิ้ง/เดลิเวอรี่', '🍜 อาหาร/เดลิเวอรี่': '🛒 ช้อปปิ้ง/เดลิเวอรี่' };
function guessVaultCat(o) {
  // ชื่อ/เว็บก่อน (Netflix ที่ใช้อีเมล @gmail ต้องเป็นหมวดดูหนัง ไม่ใช่อีเมล) แล้วค่อยดูโดเมนอีเมล
  const tries = [[o.name, o.url].filter(Boolean).join(' '), o.user && /@/.test(o.user) && !(o.name || o.url) ? o.user.split('@')[1] : ''];
  for (const t of tries) { const r = t && rules().find(x => x[1].test(t)); if (r) return r[0]; }
  return '';
}

let vault = null;        // { salt, check, items:[{id, iv, ct}] } จากเซิร์ฟเวอร์
let key = null;          // CryptoKey (อยู่ในหน่วยความจำเท่านั้น)
let items = [];          // รายการที่ถอดรหัสแล้ว
let cat = '';
let subSel = '';
let editing = null;
let idleTimer = null, hiddenTimer = null, hiddenAt = 0;
const stash = { work: null, personal: null };   // สถานะของตู้ที่ไม่ได้เปิดอยู่ (กุญแจอยู่ในหน่วยความจำเท่านั้น)
const SPACE_NAME = { work: 'ตู้รหัส', personal: 'ตู้รหัส' };   // ตู้เดียว
function paintSpace() {
  document.querySelectorAll('#vSpace button').forEach(b => b.classList.toggle('on', b.dataset.s === space));
  document.body.classList.toggle('vault-personal', space === 'personal');
  $('#vTitle').textContent = 'ตู้รหัส';
  $('#vSetupTitle').textContent = 'ตั้งรหัสหลัก · ' + SPACE_NAME[space];
  const minLen = space === 'personal' ? 8 : 12;
  ['p1', 'p2'].forEach(n => { $('#vSetup').elements[n].minLength = minLen; $('#vSetup').elements[n].placeholder = `อย่างน้อย ${minLen} ตัว`; });
  $('#vSetupHint').textContent = space === 'personal'
    ? 'รหัสหลักยาวอย่างน้อย 8 ตัว ทุกรายการเข้ารหัสในเครื่องก่อนบันทึก รหัสหลักไม่ถูกส่งไปที่ไหน'
    : 'รหัสหลักยาวอย่างน้อย 12 ตัว รหัสหลักไม่ถูกส่งไปที่ไหน';
  $('#vUnlockTitle').textContent = SPACE_NAME[space] + ' ล็อกอยู่';   // SPACE_NAME มี 🔒 อยู่แล้ว
  $('#vSub').textContent = 'มีแค่คุณที่เปิดดูได้';
  if (window.MKScene) ['#vSetupTitle', '#vUnlockTitle'].forEach(id => {   // 🔐 ภาพตู้เซฟเหนือหัวข้อ (ใส่ครั้งเดียว)
    const h = $(id); if (!h || h.previousElementSibling && h.previousElementSibling.classList.contains('v-art')) return;
    h.insertAdjacentHTML('beforebegin', `<div class="v-art">${MKScene.svg('vault')}</div>`);
  });
}
async function switchSpace(s) {
  if (s === space) return;
  stash[space] = { vault, key, items, cat };
  if ($('#vDlg').open) $('#vDlg').close();
  space = s;
  try { localStorage.setItem('vaultSpace', s); } catch {}
  const st = stash[s] || { vault: null, key: null, items: [], cat: '' };
  ({ vault, key, items, cat } = st);
  editing = null;
  $('#vSearch').value = '';
  $('#vList').innerHTML = '';
  paintSpace();
  showStatus('');
  if (vault && key) { show('#vMain'); render(); } else await load();
}

/* ---------- base64 / crypto ---------- */
const enc = new TextEncoder(), dec = new TextDecoder();
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const rand = n => crypto.getRandomValues(new Uint8Array(n));

async function deriveKey(password, saltB64) {
  const base = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: unb64(saltB64), iterations: ITER, hash: 'SHA-256' },
    base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function encryptJSON(k, obj) {
  const iv = rand(12);
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, enc.encode(JSON.stringify(obj)));
  return { iv: b64(iv), ct: b64(ct) };
}
async function decryptJSON(k, iv, ct) {
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(iv) }, k, unb64(ct));
  return JSON.parse(dec.decode(pt));
}

/* ---------- API ---------- */
async function api(action, payload = {}) {
  const sv = /^vault_(save|save_many|delete)$/.test(action) && window.MKCat && MKCat.saving ? MKCat.saving() : null;
  const ac = window.AbortController ? new AbortController() : null, tm = ac ? setTimeout(() => ac.abort(), 25000) : 0;
  try {
    let res, data = null;
    try { res = await fetch(cfg.url, { method: 'POST', body: JSON.stringify({ action, key: cfg.key, ...(action.startsWith('vault_') ? { space } : {}), ...payload }), redirect: 'follow', signal: ac ? ac.signal : undefined }); }
    catch (e) { throw new Error(e && e.name === 'AbortError' ? 'ระบบตอบช้าเกินไป ลองใหม่อีกครั้ง' : 'ติดต่อระบบไม่ได้ ตรวจสอบเน็ตแล้วลองใหม่'); }
    try { data = await res.json(); } catch (e) {}
    if (!data) throw new Error('ระบบหลังบ้านตอบไม่ถูกต้อง ลองใหม่อีกครั้ง');
    if (data.busy) throw new Error('ระบบกำลังยุ่ง ลองใหม่อีกครั้ง');
    if (!data.ok) throw new Error(data.error || 'เกิดข้อผิดพลาด');
    if (sv) sv('ok');
    return data;
  } catch (e) { if (sv) sv('err'); throw e; }
  finally { clearTimeout(tm); }
}
function showStatus(msg, ok) {
  // แผ่นเปิดอยู่ = ขึ้นข้อความในแผ่นนั้น (ที่ #status หลังแผ่นมองไม่เห็น)
  document.querySelectorAll('.dlg-err').forEach(e => e.remove());
  const d = !ok && msg ? [...document.querySelectorAll('dialog[open]')].pop() : null;
  if (d) { const h = d.querySelector('form') || d, e = document.createElement('p'); e.className = 'dlg-err'; e.setAttribute('role', 'alert'); e.textContent = msg; h.insertBefore(e, h.querySelector(':scope > .dlg-actions')); return; }
  const el = $('#status');
  el.textContent = msg || '';
  el.hidden = !msg;
  el.classList.toggle('ok', !!ok);
}

/* ---------- หน้าจอ ---------- */
function show(id) {
  ['#vNoLink', '#vSetup', '#vUnlock', '#vMain'].forEach(s => { $(s).hidden = s !== id; });
  $('#btnLock').hidden = id !== '#vMain';
  if (id === '#vUnlock') setTimeout(() => $('#vUnlock').elements.pw.focus(), 50);
  if (id === '#vSetup') setTimeout(() => $('#vSetup').elements.p1.focus(), 50);
}

/* 🔓 ออกจากแอปแล้วกลับมาภายใน N นาที (ตั้งได้ ค่าเริ่ม 5) ไม่ต้องใส่รหัสหลักใหม่
   เก็บกุญแจแบบดึงค่าออกมาไม่ได้ (non-extractable CryptoKey) ไว้ใน IndexedDB ของเครื่องนี้ + เวลาหมดอายุ · ล็อกเอง/ไม่ได้ใช้ 5 นาที = ลบทิ้งทันที */
const GRACE_OPT = [0, 1, 5, 15];
const graceMin = () => { const v = localStorage.getItem('v:grace'); return v !== null && GRACE_OPT.includes(Number(v)) ? Number(v) : 5; };
function gOp(mode, fn) {
  return new Promise((ok, no) => {
    const o = indexedDB.open('mk-vault', 1);
    o.onupgradeneeded = () => o.result.createObjectStore('k');
    o.onerror = () => no(o.error);
    o.onsuccess = () => { const db = o.result, tx = db.transaction('k', mode), req = fn(tx.objectStore('k')); tx.oncomplete = () => { db.close(); ok(req && req.result); }; tx.onerror = tx.onabort = () => { db.close(); no(tx.error); }; };
  });
}
let graceAt = 0;
async function graceSave() {
  if (!key || !vault || !vault.salt || !graceMin()) return graceDrop();
  graceAt = Date.now();
  try { await gOp('readwrite', st => st.put({ key, salt: vault.salt, until: Date.now() + graceMin() * 60000 }, space)); } catch (e) {}
}
async function graceDrop() { try { await gOp('readwrite', st => st.clear()); } catch (e) {} }
async function graceLoad() {
  if (!graceMin() || !window.indexedDB) return null;
  try {
    const r = await gOp('readonly', st => st.get(space));
    if (!r || !r.key || r.until < Date.now() || r.salt !== vault.salt) { if (r) graceDrop(); return null; }
    const c = JSON.parse(vault.check);
    return (await decryptJSON(r.key, c.iv, c.ct)).t === CHECK_TEXT ? r.key : null;
  } catch (e) { return null; }
}
async function load() {
  if (!cfg.key) { show('#vNoLink'); return; }
  try {
    vault = await api('vault_list');
  } catch (e) {
    showStatus('โหลดไม่สำเร็จ: ' + e.message);
    return;
  }
  if (!key && vault.salt) { const k = await graceLoad(); if (k) { key = k; touch(); graceSave(); } }
  show(vault.salt ? (key ? '#vMain' : '#vUnlock') : '#vSetup');
  if (key) await decryptAll();
}

async function decryptAll() {
  const out = [];
  let bad = 0;
  for (const it of vault.items) {
    try { const d = await decryptJSON(key, it.iv, it.ct); d.cat = LEGACY_CATS[d.cat] || d.cat; out.push({ id: it.id, updated: it.updated, ...d }); }
    catch { bad++; }
  }
  items = out;
  if (bad) showStatus(`ถอดรหัสไม่ได้ ${bad} รายการ`);
  render(); setTimeout(altAsk, 400);
}
/* 🔐 เครื่องนี้เคยตั้งตู้แยกตอนยังไม่เชื่อมไดรฟ์ (acct.js พักไว้ใน m:vaultAlt) → ถามรหัสหลักเดิมของเครื่องนี้ แล้วย้ายเข้าตู้หลัก */
let altShown = false;
async function altAsk() {
  let a = null; try { a = JSON.parse(localStorage.getItem('m:vaultAlt') || 'null'); } catch (e) {}
  if (altShown || !key || !a || !a.items || !a.items.length || document.querySelector('dialog[open]')) return; altShown = true;
  if (!(await askOk(`เครื่องนี้มีรหัส ${a.items.length} รายการที่เก็บไว้ก่อนเชื่อมไดรฟ์\nใส่รหัสหลักเดิมของเครื่องนี้เพื่อย้ายเข้าตู้`, { ok: 'ย้ายเลย', cancel: 'ไว้ทีหลัง' }))) return;
  $('#btnBak').click(); bakPending = a; $('#bakPwRow').hidden = false; $('#bakPw').value = ''; $('#bakInfo').textContent = 'ใส่รหัสหลักเดิมของเครื่องนี้'; $('#bakPw').focus();
}

/* ตั้งรหัสหลักครั้งแรก */
$('#vSetup').addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target.elements;
  if (f.p1.value !== f.p2.value) { showStatus('รหัสหลักทั้งสองช่องไม่ตรงกัน'); return; }
  if (f.p1.value.length < (space === 'personal' ? 8 : 12)) { showStatus(`รหัสหลักของ${SPACE_NAME[space]}ต้องยาวอย่างน้อย ${space === 'personal' ? 8 : 12} ตัว`); return; }
  if (window.JK_ROLE === 'user' && window.acctInfo && !window.acctInfo().drive && !(await askOk('ยังไม่ได้เชื่อมไดรฟ์ ตู้นี้จะอยู่ในเครื่องนี้เท่านั้น\nถ้าเคยตั้งตู้ในอีกเครื่องแล้ว ให้เชื่อมไดรฟ์ก่อน จะได้ใช้ตู้เดิม', { ok: 'ตั้งในเครื่องนี้', cancel: 'ยังก่อน' }))) return;
  showStatus('กำลังตั้งค่า…', true);
  const salt = b64(rand(16));
  const k = await deriveKey(f.p1.value, salt);
  const check = JSON.stringify(await encryptJSON(k, { t: CHECK_TEXT }));
  try {
    await api('vault_init', { salt, check });
  } catch (err) { showStatus('ตั้งค่าไม่สำเร็จ: ' + err.message); return; }
  f.p1.value = f.p2.value = '';
  key = k; graceSave();
  showStatus('');
  touch();
  await load();
});

/* ปลดล็อก */
$('#vUnlock').addEventListener('submit', async e => {
  e.preventDefault();
  const pw = e.target.elements.pw;
  showStatus('กำลังปลดล็อก…', true);
  const close = window.MKCat ? MKCat.overlay('magic', 'ร่ายมนต์เปิดตู้…', 350) : () => {};   // 🎩 ขึ้นเฉพาะตอนช้า
  try {
    const k = await deriveKey(pw.value, vault.salt);
    const c = JSON.parse(vault.check);
    const v = await decryptJSON(k, c.iv, c.ct);
    if (v.t !== CHECK_TEXT) throw new Error();
    key = k;
    graceSave();
    close();
  } catch {
    close();
    showStatus('รหัสหลักไม่ถูกต้อง');
    const tip = $('#pwTip'); if (tip) tip.hidden = false;   // คำแนะนำขึ้นหลังพิมพ์ผิดเท่านั้น
    pw.select();
    return;
  }
  pw.value = '';
  showStatus('');
  show('#vMain');
  touch();
  await decryptAll();
});

/* ลืมรหัสหลัก: กู้ไม่ได้ (เข้ารหัสในเครื่อง) → ลบทั้งหมดแล้วตั้งรหัสใหม่ */
$('#btnForgot').onclick = async () => {
  const n = (vault && vault.items || []).length;
  const msg = n
    ? `[${SPACE_NAME[space]}] รหัสหลักกู้คืนไม่ได้ เพราะไม่ได้ถูกส่งไปเก็บที่ไหน\n\nถ้าตั้งใหม่ รหัสผ่านที่เก็บไว้ ${n} รายการจะถูกลบทั้งหมด และกู้คืนไม่ได้\n\nพิมพ์คำว่า ลบ เพื่อยืนยัน`
    : 'ยังไม่มีรหัสผ่านที่เก็บไว้ ตั้งรหัสหลักใหม่ได้เลย\n\nพิมพ์คำว่า ลบ เพื่อยืนยัน';
  if (((await askText(msg)) || '').trim() !== 'ลบ') return;
  try {
    await api('vault_reset');
    key = null;
    showStatus('ลบแล้ว ตั้งรหัสหลักใหม่ได้เลย', true);
    await load();
  } catch (e) { showStatus('ทำไม่สำเร็จ: ' + e.message); }
};

/* ล็อก: ล้างกุญแจและข้อมูลที่ถอดรหัสแล้วออกจากหน่วยความจำ */
function lock() {
  key = null;
  graceDrop();
  items = [];
  ['work', 'personal'].forEach(s => { if (stash[s]) { stash[s].key = null; stash[s].items = []; } });
  editing = null;
  if ($('#vDlg').open) $('#vDlg').close();
  if ($('#vImp').open) { $('#impText').value = ''; impRows = []; $('#impList').innerHTML = ''; $('#vImp').close(); }
  $('#vList').innerHTML = '';
  $('#vSearch').value = '';
  clearTimeout(idleTimer);
  if (vault && vault.salt) show('#vUnlock');
}
$('#btnLock').onclick = lock;
function touch() {
  clearTimeout(idleTimer);
  if (key) idleTimer = setTimeout(lock, LOCK_IDLE_MS);
  if (key && Date.now() - graceAt > 20000) graceSave();   // ยืดเวลาจำกุญแจ (ไม่เกินทุก 20 วิ)
}
['pointerdown', 'keydown', 'scroll'].forEach(ev => document.addEventListener(ev, touch, { passive: true }));
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') { hiddenAt = Date.now(); if (key) graceSave(); hiddenTimer = setTimeout(lock, graceMin() ? graceMin() * 60000 : LOCK_HIDDEN_MS); }
  else { clearTimeout(hiddenTimer); if (key && hiddenAt && Date.now() - hiddenAt > (graceMin() ? graceMin() * 60000 : LOCK_HIDDEN_MS)) lock(); hiddenAt = 0; }   // เครื่องพักตัวจับเวลา = เช็กตอนกลับมาด้วย
});

/* ---------- รายการ ---------- */
const catsOf = () => [...new Set([...items.map(i => i.cat || '🔖 อื่นๆ')])].sort((a, b) => a.localeCompare(b, 'th'));

const FIX = '\u0000fix';
function render() {
  // หมวด
  const nav = $('#vCats');
  nav.innerHTML = '';
  const cats = catsOf();
  if (cat && cat !== FIX && !cats.includes(cat)) cat = '';
  const fixN = items.filter(needFix).length;
  if (cat === FIX && !fixN) cat = '';
  [['ทั้งหมด', '', items.length], ...(fixN ? [['⚠️ ควรเปลี่ยน', FIX, fixN]] : []), ...cats.map(c => [c, c, items.filter(i => (i.cat || '🔖 อื่นๆ') === c).length])].forEach(([label, val, n]) => {
    const b = document.createElement('button');
    b.className = 'chip' + (cat === val ? ' on' : '');
    b.innerHTML = '<span></span><span class="n"></span>';
    b.firstChild.textContent = label;
    b.lastChild.textContent = n;
    b.onclick = () => { if (cat !== val) subSel = ''; cat = val; render(); };
    nav.appendChild(b);
  });


  // หมวดย่อยของหมวดที่เลือก (มีอย่างน้อย 1 รายการที่มีหมวดย่อย)
  let sn = $('#vSubs');
  if (!sn) { sn = document.createElement('nav'); sn.id = 'vSubs'; sn.className = 'chips v-subs'; sn.setAttribute('aria-label', 'หมวดย่อย'); nav.after(sn); }
  sn.innerHTML = '';
  const inCat = cat && cat !== FIX ? items.filter(i => (i.cat || '🔖 อื่นๆ') === cat) : [];
  const subs = [...new Set(inCat.map(subOf).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'th'));
  if (subSel && !subs.includes(subSel)) subSel = '';
  sn.hidden = !subs.length;
  if (subs.length) [['ทั้งหมด', '', inCat.length], ...subs.map(x => [x, x, inCat.filter(i => subOf(i) === x).length]), ...(inCat.some(i => !subOf(i)) ? [['ไม่มีหมวดย่อย', '\u0000', inCat.filter(i => !subOf(i)).length]] : [])].forEach(([label, val, n]) => {
    const b = document.createElement('button');
    b.className = 'chip sm' + (subSel === val ? ' on' : '');
    b.innerHTML = '<span></span><span class="n"></span>';
    b.firstChild.textContent = label; b.lastChild.textContent = n;
    b.onclick = () => { subSel = val; render(); };
    sn.appendChild(b);
  });

  // รายการ
  const q = $('#vSearch').value.trim().toLowerCase();
  const list = items
    .filter(i => !cat || (cat === FIX ? needFix(i) : (i.cat || '🔖 อื่นๆ') === cat))
    .filter(i => !subSel || cat === FIX || (subSel === '\u0000' ? !subOf(i) : subOf(i) === subSel))
    .filter(i => !q || [i.name, i.user, i.url, i.note, i.cat, subOf(i)].join(' ').toLowerCase().includes(q))
    .sort((a, b) => (a.cat || '🔖 อื่นๆ').localeCompare(b.cat || '🔖 อื่นๆ', 'th') || (subOf(a) || '\uffff').localeCompare(subOf(b) || '\uffff', 'th') || a.name.localeCompare(b.name, 'th'));

  const box = $('#vList');
  box.innerHTML = '';
  $('#vSub').textContent = `${items.length} รายการ · มีแค่คุณที่เปิดดูได้`;
  const E = window.MKScene;
  if (!items.length) { box.innerHTML = E ? E.empty('vault', 'ตู้ยังว่างอยู่', 'กด ＋ เพื่อเก็บรหัสผ่านแรก ทุกอย่างเข้ารหัสในเครื่องก่อนส่ง') : '<p class="empty">ยังไม่มีรหัสผ่าน กด ＋ เพื่อเพิ่ม</p>'; return; }
  if (!list.length) { box.innerHTML = E ? E.empty('search', 'ไม่พบรายการที่ค้นหา', 'ลองพิมพ์ชื่อเว็บหรือชื่อผู้ใช้') : '<p class="empty">ไม่พบรายการที่ค้นหา</p>'; return; }

  let last = null, wrap = null;
  for (const it of list) {
    const c = (it.cat || '🔖 อื่นๆ') + (subOf(it) ? ' · ' + subOf(it) : '');
    if (c !== last) {
      last = c;
      const sec = document.createElement('section');
      sec.className = 'group';
      sec.innerHTML = '<h3></h3><div class="items"></div>';
      sec.querySelector('h3').textContent = c;
      box.appendChild(sec);
      wrap = sec.querySelector('.items');
    }
    wrap.appendChild(row(it));
  }
}

function row(it) {
  const el = document.createElement('div');
  el.className = 'item v-item';
  const av = document.createElement('span');
  av.className = 'avatar';
  av.textContent = (it.name || '?').trim().charAt(0).toUpperCase();
  { let h = 0; for (const ch of String(it.name || '')) h = (h * 31 + ch.codePointAt(0)) >>> 0; av.dataset.h = h % 8; av.style.setProperty('--av', ['#0f766e', '#2563eb', '#7c3aed', '#db2777', '#ea580c', '#ca8a04', '#16a34a', '#0891b2'][h % 8]); }   // สีอวตารตามชื่อ แยกง่าย
  const body = document.createElement('button');
  body.className = 'body';
  body.innerHTML = '<span class="title"></span><span class="meta"></span>';
  body.querySelector('.title').textContent = it.name;
  body.querySelector('.meta').textContent = it.user || (it.url ? it.url.replace(/^https?:\/\//, '') : '');
  if (needFix(it)) { const w = document.createElement('span'); w.className = 'pw-warn'; w.textContent = reuseOf(it).length ? 'ใช้ซ้ำ' : 'รหัสอ่อน'; body.querySelector('.title').appendChild(w); }
  body.onclick = () => openDlg(it);
  const acts = document.createElement('span');
  acts.className = 'v-acts';
  if (it.user) acts.appendChild(copyBtn('👤', 'คัดลอกผู้ใช้', it.user));
  if (it.pass) acts.appendChild(copyBtn('🔑', 'คัดลอกรหัส', it.pass));
  el.append(av, body, acts);
  return el;
}

function copyBtn(icon, label, value) {
  // ไอคอนเส้นชุดเดียวกับทั้งแอป + ป้ายคำใต้ไอคอน (ผู้ใช้ / รหัส) · คัดลอกแล้วขึ้น ✓ และแจ้ง
  const b = document.createElement('button');
  b.className = 'edit-btn v-copy';
  b.type = 'button';
  b.setAttribute('aria-label', label);
  b.title = label;
  const kind = icon === '🔑' ? 'key' : 'user', I = window.ICO || {};
  const paint = ok => { b.innerHTML = (ok === undefined ? (I[kind] || icon) : ok ? (I.check || '✓') : '✗') + `<small>${kind === 'key' ? 'รหัส' : 'ผู้ใช้'}</small>`; };
  paint();
  b.onclick = async () => {
    try { await navigator.clipboard.writeText(value); paint(true); showStatus(label.replace('คัดลอก', 'คัดลอก') + 'แล้ว', true); setTimeout(() => showStatus(''), 1500); }
    catch { paint(false); }
    setTimeout(() => paint(), 1500);
  };
  return b;
}
$('#vSearch').addEventListener('input', render);

/* ---------- เพิ่ม / แก้ไข ---------- */
const dlg = $('#vDlg'), form = $('#vForm');
function openDlg(it) {
  editing = it || null;
  const f = form.elements;
  $('#vDlgTitle').textContent = it ? 'แก้ไขรหัส' : 'เพิ่มรหัส';
  $('#btnVDelete').hidden = !it;
  $('#btnVMove').hidden = true;   // ตู้เดียว ไม่มีที่ให้ย้าย
  f.name.value = it ? it.name : '';
  $('#vCatIn').value = it ? (it.cat || '') : (cat && cat !== FIX ? cat : '');
  $('#vSubIn').value = it ? (it.sub || '') : (subSel && subSel !== '\u0000' ? subSel : '');
  paintCatChips();
  f.user.value = it ? (it.user || '') : '';
  f.pass.value = it ? (it.pass || '') : '';
  f.url.value = it ? (it.url || '') : '';
  f.note.value = it ? (it.note || '') : '';
  f.pass.type = 'password';
  $('#btnShow').textContent = 'แสดง';
  paintMeter();
  dlg.showModal();
}
$('#btnAdd').onclick = () => openDlg(null);
$('#btnVCancel').onclick = () => { editing = null; dlg.close(); };
$('#btnShow').onclick = () => {
  const p = form.elements.pass;
  p.type = p.type === 'password' ? 'text' : 'password';
  $('#btnShow').textContent = p.type === 'password' ? 'แสดง' : 'ซ่อน';
};
/* สุ่มรหัส 20 ตัว มีครบ ตัวใหญ่ ตัวเล็ก ตัวเลข สัญลักษณ์ (ไม่มีตัวที่สับสน 0/O 1/l/I) · สุ่มแบบไม่เอียง */
function genPass(n = 20) {
  const sets = ['ABCDEFGHJKLMNPQRSTUVWXYZ', 'abcdefghijkmnopqrstuvwxyz', '23456789', '!@#$%&*-_?'];
  const all = sets.join('');
  const pick = str => { const lim = 256 - (256 % str.length); for (;;) { const x = rand(1)[0]; if (x < lim) return str[x % str.length]; } };
  const out = sets.map(pick);
  while (out.length < n) out.push(pick(all));
  for (let i = out.length - 1; i > 0; i--) { const j = rand(1)[0] % (i + 1); [out[i], out[j]] = [out[j], out[i]]; }
  return out.join('');
}
$('#btnGen').onclick = () => {
  form.elements.pass.value = genPass(20);
  form.elements.pass.type = 'text';
  $('#btnShow').textContent = 'ซ่อน';
  paintMeter();
};

/* ---------- 🩺 ความแข็งแรงของรหัส + รหัสซ้ำ (ตรวจในเครื่องเท่านั้น) ---------- */
const COMMON = /^(123456|password|qwerty|abc123|111111|000000|iloveyou|admin|welcome|letmein|12345678|123123|1q2w3e|asdf)/i;
function pwScore(p) {
  p = String(p || '');
  if (!p) return 0;
  const cls = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter(r => r.test(p)).length;
  let sc = p.length >= 16 ? 3 : p.length >= 12 ? 2 : p.length >= 8 ? 1 : 0;
  sc += cls >= 3 ? 1 : 0;
  if (COMMON.test(p) || /^(\d+|[a-z]+)$/i.test(p) || /(.)\1{3,}/.test(p) || /^0\d{9}$/.test(p)) sc = Math.min(sc, 1);
  return Math.max(1, Math.min(4, sc));   // 1 อ่อน · 2 พอใช้ · 3 ดี · 4 แข็งแรง
}
const PW_LBL = ['', '🔴 อ่อน', '🟠 พอใช้', '🟢 ดี', '🟢 แข็งแรง'];
const reuseOf = it => it.pass ? items.filter(x => x !== it && x.id !== it.id && x.pass === it.pass) : [];
const needFix = it => it.pass && (pwScore(it.pass) <= 1 || reuseOf(it).length > 0);
function paintMeter() {
  const p = form.elements.pass.value, m = $('#pwMeter');
  m.hidden = !p;
  if (!p) return;
  const sc = pwScore(p);
  const dup = items.filter(x => x.pass === p && (!editing || x.id !== editing.id));
  m.className = 'pw-meter s' + sc;
  m.querySelector('small').textContent = PW_LBL[sc] + (dup.length ? ` · ⚠️ ใช้ซ้ำกับ ${dup.slice(0, 2).map(x => x.name).join(', ')}${dup.length > 2 ? ' …' : ''}` : '') + (sc <= 2 ? ' · แตะ "สุ่ม" ได้รหัสที่แข็งแรง' : '');
}
form.elements.pass.addEventListener('input', paintMeter);

let vBusy = false;
form.addEventListener('submit', async ev => {
  ev.preventDefault();   // 🔐 ปิดแผ่นเมื่อบันทึกผ่านแล้วเท่านั้น (เดิมปิดก่อน พลาดแล้วรหัสหาย)
  if (!key || vBusy) return;
  const sb = form.querySelector('[type=submit]');
  const f = form.elements;
  const data = {
    name: f.name.value.trim(), cat: $('#vCatIn').value.trim() || guessVaultCat({ name: f.name.value, url: f.url.value, user: f.user.value }) || '🔖 อื่นๆ', user: f.user.value.trim(),
    pass: f.pass.value, url: f.url.value.trim(), note: f.note.value,
  };
  data.sub = ($('#vSubIn').value.trim() || guessSub(data)).slice(0, 40);
  if (!data.sub) delete data.sub;
  const id = editing ? editing.id : (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random()).replace(/-/g, '');
  const sealed = await encryptJSON(key, data);
  vBusy = true; if (sb) { sb.disabled = true; }
  try {
    await api('vault_save', { item: { id, ...sealed } });
    const vi = vault.items.findIndex(x => x.id === id);
    if (vi > -1) vault.items[vi] = { id, ...sealed }; else vault.items.push({ id, ...sealed });
    const i = items.findIndex(x => x.id === id);
    if (i > -1) items[i] = { id, ...data }; else items.push({ id, ...data });
    editing = null; dlg.close(); render(); showStatus('');
  } catch (e) { showStatus('ยังไม่ได้บันทึก: ' + e.message + ' · ข้อมูลยังอยู่ในแผ่นนี้ กดบันทึกอีกครั้ง'); }
  finally { vBusy = false; if (sb) sb.disabled = false; }
});

$('#btnVDelete').onclick = async () => {
  if (!editing || !(await askOk('ลบรหัสนี้?'))) return;
  const id = editing.id;
  try { await api('vault_delete', { id }); } catch (e) { showStatus('ยังไม่ได้ลบ: ' + e.message); return; }
  items = items.filter(x => x.id !== id);
  vault.items = vault.items.filter(x => x.id !== id);
  editing = null;
  dlg.close();
  render();
};


/* ---------- เลือกหมวดแบบแตะ (แทน datalist ที่ Chrome เอาช่องเดารหัสมาบัง) ---------- */
function allVaultCats() {
  const used = items.map(i => i.cat).filter(Boolean);
  // หมวดที่ใช้บ่อยขึ้นก่อน แล้วตามด้วยหมวดตั้งต้นที่เหลือ
  const cnt = {}; used.forEach(c => { cnt[c] = (cnt[c] || 0) + 1; });
  const mine = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a]);
  return [...new Set([...mine, ...defaultCats()])];
}
function catChips(box, getVal, setVal) {
  const cur = getVal();
  const all = allVaultCats();
  const open = box.dataset.open === '1';
  const LIMIT = 8;
  let list = open ? all : all.slice(0, LIMIT);
  if (cur && !list.includes(cur)) list = [...list, cur];
  box.innerHTML = '';
  list.forEach(c => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = c; b.className = c === cur ? 'on' : '';
    b.onclick = () => { setVal(getVal() === c ? '' : c); catChips(box, getVal, setVal); };
    box.appendChild(b);
  });
  if (all.length > LIMIT) {
    const m = document.createElement('button');
    m.type = 'button'; m.className = 'more';
    m.textContent = open ? '▴ ย่อ' : `▾ อีก ${all.length - list.length} หมวด`;
    m.onclick = () => { box.dataset.open = open ? '' : '1'; catChips(box, getVal, setVal); };
    box.appendChild(m);
  }
}
function paintCatChips() { catChips($('#vCatChips'), () => $('#vCatIn').value.trim(), v => { $('#vCatIn').value = v; paintSubChips(); }); paintSubChips(); }
/** หมวดย่อยของหมวดที่เลือก: ที่ตั้งไว้ + ที่เคยใช้ · หมวดไม่มีหมวดย่อย = ซ่อนช่อง */
function paintSubChips() {
  const c = $('#vCatIn').value.trim(), box = $('#vSubChips'), inp = $('#vSubIn');
  const opts = [...new Set((SUB_RULES[c] || []).map(x => x[0]).concat(items.filter(i => (i.cat || '') === c && i.sub).map(i => i.sub)))];
  $('#vSubField').hidden = !opts.length && !inp.value.trim();
  const cur = inp.value.trim();
  box.innerHTML = '';
  opts.forEach(x => { const b = document.createElement('button'); b.type = 'button'; b.textContent = x; b.className = x === cur ? 'on' : ''; b.onclick = () => { inp.value = inp.value.trim() === x ? '' : x; paintSubChips(); }; box.appendChild(b); });
}
$('#vCatIn').addEventListener('input', paintCatChips);
$('#vSubIn').addEventListener('input', paintSubChips);
/* ยังไม่ได้เลือกหมวด: พิมพ์ชื่อ/เว็บแล้วเดาให้ */
['name', 'url', 'user'].forEach(n => form.elements[n].addEventListener('change', () => {
  if ($('#vCatIn').value.trim() || editing) return;
  const g = guessVaultCat({ name: form.elements.name.value, url: form.elements.url.value, user: form.elements.user.value });
  if (g) { $('#vCatIn').value = g; paintCatChips(); }
}));
['name', 'url', 'user'].forEach(n => form.elements[n].addEventListener('change', () => {
  if ($('#vSubIn').value.trim()) return;
  const g = guessSub({ name: form.elements.name.value, url: form.elements.url.value, user: form.elements.user.value }, $('#vCatIn').value.trim());
  if (g) { $('#vSubIn').value = g; paintSubChips(); }
}));

/* ---------- นำเข้า: วางหลายรายการ (แยกช่องในเครื่องนี้ แล้วเข้ารหัสก่อนส่ง) ---------- */
const FIELD_ALIASES = {
  name: /^(name|title|account|ชื่อ|ชื่อบัญชี|บัญชี|แอป|app|service|บริการ)$/i,
  url: /^(url|website|web|site|login_uri|login uri|link|เว็บ|เว็บไซต์|ลิงก์|ลิงค์)$/i,
  user: /^(user|username|user ?name|login|login_username|email|e-mail|id|ผู้ใช้|ชื่อผู้ใช้|อีเมล|ไอดี|ยูส|ยูสเซอร์)$/i,
  pass: /^(pass|password|pwd|pw|login_password|รหัส|รหัสผ่าน|พาส|พาสเวิร์ด)$/i,
  note: /^(note|notes|extra|comment|โน้ต|โน๊ต|หมายเหตุ)$/i,
  cat: /^(category|folder|grouping|group|tag|หมวด|หมวดหมู่|กลุ่ม)$/i,
};
const fieldOf = h => Object.keys(FIELD_ALIASES).find(k => FIELD_ALIASES[k].test(String(h).trim()));
const looksUrl = s => (/^(https?:\/\/|www\.)\S+$/i.test(s) || /^[\w-]+(\.[\w-]+)*\.[a-z]{2,}(\/\S*)?$/i.test(s)) && !/@/.test(s);
const isEmail = s => /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(s);
const looksUser = s => isEmail(s) || /^0\d{8,9}$/.test(s);

/** แยกบรรทัดแบบ CSV (รองรับ "ข้อความ, ที่มีจุลภาค") */
function splitDelim(line, d) {
  if (d !== ',') return line.split(d === '|' ? /\s*\|\s*/ : d).map(x => x.trim());
  const out = []; let cur = '', q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) { if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; }
    else if (c === '"' && !cur.trim()) { q = true; cur = ''; }
    else if (c === ',') { out.push(cur.trim()); cur = ''; }
    else cur += c;
  }
  out.push(cur.trim());
  return out;
}
const delimOf = line => line.includes('\t') ? '\t' : line.includes('|') ? '|' : line.includes(',') ? ',' : line.includes(';') ? ';' : '';

function nameFrom(o) {
  if (o.name) return o.name;
  if (o.url) { try { const h = new URL(/^http/i.test(o.url) ? o.url : 'https://' + o.url).hostname.replace(/^(www|accounts?|login|m)\./, ''); return h.split('.')[0].replace(/^./, c => c.toUpperCase()); } catch {} }
  if (/@/.test(o.user || '')) return o.user.split('@')[1].split('.')[0].replace(/^./, c => c.toUpperCase());
  return '';
}

/** ไม่มีหัวตาราง: เดาว่าช่องไหนคืออะไร (ลำดับปกติ ชื่อ · ผู้ใช้ · รหัส · เว็บ · โน้ต) */
function guessFields(parts) {
  parts = parts.filter(x => x !== '');
  const o = {};
  const ui = parts.findIndex(looksUrl);
  if (ui > -1) o.url = parts.splice(ui, 1)[0];
  if (parts.length === 1) { o.pass = parts[0]; }
  else if (parts.length === 2) {
    // ผู้ใช้ + รหัส หรือ ชื่อ + รหัส
    if (looksUser(parts[0]) || o.url) { o.user = parts[0]; o.pass = parts[1]; }
    else { o.name = parts[0]; o.pass = parts[1]; }
  } else if (parts.length >= 3) {
    if (looksUser(parts[0]) && !looksUser(parts[1])) { o.user = parts[0]; o.pass = parts[1]; o.name = parts[2]; parts = parts.slice(3); }
    else { [o.name, o.user, o.pass] = parts; parts = parts.slice(3); }
    if (parts.length) o.note = parts.join(' · ');
  }
  return o;
}

function parseImport(text) {
  const lines = String(text).replace(/\r/g, '').split('\n');
  const nonEmpty = lines.filter(l => l.trim());
  if (!nonEmpty.length) return [];
  const out = [];
  // 1) มีหัวตาราง
  const d0 = delimOf(nonEmpty[0]);
  if (d0) {
    const head = splitDelim(nonEmpty[0], d0).map(fieldOf);
    if (head.includes('pass') && head.filter(Boolean).length >= 2) {
      for (const l of nonEmpty.slice(1)) {
        const parts = splitDelim(l, d0), o = {};
        head.forEach((f, i) => { if (f && parts[i]) o[f] = o[f] ? o[f] + ' · ' + parts[i] : parts[i]; });
        if (o.pass || o.user) out.push(o);
      }
      return out;
    }
  }
  // 2) แยกเป็นก้อนตามบรรทัดว่าง แล้วดูแต่ละก้อนว่าเป็นแบบไหน
  const blocks = String(text).replace(/\r/g, '').split(/\n\s*\n/).map(bl => bl.split('\n').map(l => l.trim()).filter(Boolean)).filter(bl => bl.length);
  for (const bl of blocks) {
    const labeled = bl.some(l => labelOf(l));
    const delimAll = bl.every(l => delimOf(l));
    // บรรทัดละรายการ (คั่นด้วย tab | , หรือเว้นวรรคแบบ "ชื่อ user รหัส")
    const multiTok = bl.filter(l => /\s/.test(l) && !labelOf(l) && rowLike(l)).length;
    if (!labeled && (delimAll || (bl.length === 1 && (delimOf(bl[0]) || multiTok)) || multiTok > bl.length / 2)) {
      bl.forEach(l => { const o = parseLine(l); if (o.pass || o.user) out.push(o); });
    } else {
      parseFree(bl, out);   // บรรทัดละช่อง (ชื่อ / user / รหัส / ลิงก์ ...) หรือมีป้าย user: pass:
    }
  }
  return out;
}

/* "user: abc" / "ยูส abc" / "รหัส 1234" → ['user','abc'] */
function labelOf(l) {
  let m = l.match(/^\s*([^:：=]{1,20}?)\s*[:：=]\s*(.*)$/);
  if (m && fieldOf(m[1])) return [fieldOf(m[1]), m[2].trim()];
  m = l.match(/^\s*(\S+)\s+(\S.*)$/);
  if (m && fieldOf(m[1]) && fieldOf(m[1]) !== 'name') return [fieldOf(m[1]), m[2].trim()];
  return null;
}
/* บรรทัดนี้ดูเหมือน "ทั้งรายการในบรรทัดเดียว" ไหม: มีหลายคำ และคำท้ายดูเป็นรหัส หรือมีอีเมล/ลิงก์อยู่ข้างใน */
function rowLike(l) {
  const w = l.split(/\s+/);
  if (w.length < 2) return false;
  return w.some(x => looksUser(x) || looksUrl(x)) || secretLike(w[w.length - 1]);
}
const hasThai = s => /[฀-๿]/.test(s);
/* ดูเหมือนรหัส: คำเดียว มีตัวเลขหรือสัญลักษณ์ปน */
const secretLike = s => !/\s/.test(s) && !hasThai(s) && /\d|[^A-Za-z0-9]/.test(s) && !looksUrl(s) && !isEmail(s);
/* ดูเหมือนชื่อรายการ: มีภาษาไทย / มีเว้นวรรค / ขึ้นต้นตัวใหญ่ไม่มีตัวเลข เช่น Gmail, Shopee */
const nameLike = s => !looksUrl(s) && !/@/.test(s) && !/\d/.test(s.replace(/\s.*/, '')) && (hasThai(s) || /\s/.test(s) || /^[A-Z][A-Za-z.&'-]*$/.test(s));

/** บรรทัดละช่อง เช่น
 *  Gmail ↵ me@gmail.com ↵ Pass1234 ↵ https://gmail.com   (ไม่เว้นบรรทัดระหว่างรายการก็ได้ ระบบตัดเมื่อเจอชื่อใหม่) */
function parseFree(lines, out) {
  let g = {};
  const has = () => g.name || g.user || g.pass || g.url;
  const push = () => { if (g.pass || g.user) out.push(g); else if (g.name && out.length && !out[out.length - 1].note) out[out.length - 1].note = g.name; g = {}; };
  lines.forEach((l, i) => {
    const lab = labelOf(l);
    if (lab) {
      const [f, v] = lab;
      if (f === 'note') { g.note = g.note ? g.note + '\n' + v : v; return; }
      if (g[f] || (f === 'name' && has())) push();
      g[f] = v;
      return;
    }
    const next = lines[i + 1] && !labelOf(lines[i + 1]) ? lines[i + 1] : '';
    if (looksUrl(l)) { if (g.url) push(); g.url = l; return; }
    if (looksUser(l)) {
      if (g.user && !g.pass) { g.pass = l; return; }     // เบอร์โทรเป็นรหัสก็มี
      if (g.user) push();
      g.user = l; return;
    }
    const plainName = (!has() || g.pass) && !secretLike(l) && !looksUser(l) && next && (looksUser(next) || secretLike(next) || looksUrl(next));
    if (plainName || (nameLike(l) && !(g.user && !g.pass && secretLike(l)))) {
      if (has()) push();
      g.name = l; return;
    }
    // ที่เหลือ = user หรือ รหัส
    if (!g.user && !g.pass && next && !looksUrl(next) && !nameLike(next) && !looksUser(next)) { g.user = l; return; }
    if (!g.pass) { g.pass = l; return; }
    push(); g.user = l;
  });
  push();
}

function parseKvBlock(lines, KV, out) {
  let cur = null;
  const push = () => { if (cur && (cur.pass || cur.user)) out.push(cur); cur = null; };
  for (const l of lines) {
    const m = l.match(KV), f = m && fieldOf(m[1]);
    if (f) {
      if (!cur) cur = {};
      if (cur[f] && f !== 'note') { const keepName = null; push(); cur = {}; }   // ช่องซ้ำ = รายการใหม่
      cur[f] = cur[f] ? cur[f] + '\n' + m[2].trim() : m[2].trim();
    } else {
      if (cur && (cur.pass || cur.user)) push();
      if (!cur) cur = {};
      if (!cur.name) cur.name = l.trim().replace(/[:：]$/, ''); else cur.note = (cur.note ? cur.note + '\n' : '') + l.trim();
    }
  }
  push();
}

function parseLine(l) {
  const d = delimOf(l);
  if (d) return guessFields(splitDelim(l, d));
  // คั่นด้วยช่องว่าง: คำท้าย = รหัส, คำก่อนท้าย = ผู้ใช้ (ถ้าดูเหมือน), ที่เหลือ = ชื่อ
  const w = l.trim().split(/\s+/);
  if (w.length < 2) return guessFields(w);
  const pass = w.pop();
  const ascii = x => /^[\x21-\x7e]+$/.test(x);
  const user = w.length > 1 && (looksUser(w[w.length - 1]) || w.length > 2 || (ascii(w[0]) && ascii(w[1]))) ? w.pop() : (w.length === 1 && looksUser(w[0]) ? w.pop() : '');
  return guessFields([w.join(' '), user, pass]);
}

let impRows = [];
const imp = $('#vImp');
const impKey = o => (nameFrom(o) + '|' + (o.user || '')).toLowerCase();

$('#btnImp').onclick = () => { if (!key) return; impStep(1); imp.showModal(); setTimeout(() => $('#impText').focus(), 50); };
function impStep(n) {
  $('#impStep1').hidden = n !== 1; $('#impStep2').hidden = n !== 2;
  $('#impBack').hidden = n !== 2;
  $('#impNext').textContent = n === 1 ? 'อ่านข้อมูล' : 'บันทึก';
  $('#impNext').dataset.step = n;
}
function impClose() { $('#impText').value = ''; impRows = []; $('#impList').innerHTML = ''; imp.close(); }
$('#impCancel').onclick = impClose;
$('#impBack').onclick = () => impStep(1);

function renderImp() {
  const have = new Set(items.map(impKey));
  const box = $('#impList');
  box.innerHTML = '';
  impRows.forEach((o, i) => {
    const dup = have.has(impKey(o));
    if (o.on === undefined) o.on = !dup && !!nameFrom(o) && !!o.pass;
    const el = document.createElement('label');
    el.className = 'imp-row' + (o.on ? '' : ' off');
    el.innerHTML = '<input type="checkbox"><span class="imp-b"><input class="imp-name" placeholder="ตั้งชื่อ"><small></small></span><span class="imp-side"><span class="imp-flag"></span><button type="button" class="mini imp-sw" title="สลับ ผู้ใช้ ↔ รหัส">⇄</button></span>';
    const cb = el.querySelector('input[type=checkbox]');
    cb.checked = o.on;
    cb.onchange = () => { o.on = cb.checked; el.classList.toggle('off', !o.on); impSum(); };
    const nm = el.querySelector('.imp-name');
    nm.value = nameFrom(o);
    nm.oninput = () => { o.name = nm.value.trim(); };
    nm.onclick = e => e.preventDefault();
    if (!o.cat) o.cat = guessVaultCat(o);
    el.querySelector('small').textContent = [o.user || '(ไม่มีผู้ใช้)', o.pass ? '•'.repeat(Math.min(10, o.pass.length)) : '(ไม่มีรหัส)', o.url ? o.url.replace(/^https?:\/\//, '') : '', o.cat || ''].filter(Boolean).join(' · ');
    el.querySelector('.imp-sw').onclick = e => { e.preventDefault(); [o.user, o.pass] = [o.pass || '', o.user || '']; o.on = undefined; renderImp(); };
    el.querySelector('.imp-flag').textContent = dup ? 'มีแล้ว' : !nameFrom(o) ? 'ใส่ชื่อ' : !o.pass ? 'ไม่มีรหัส' : '';
    box.appendChild(el);
  });
  impSum();
}
function impSum() {
  const n = impRows.filter(o => o.on).length;
  $('#impSum').textContent = `อ่านได้ ${impRows.length} รายการ · เลือกไว้ ${n} รายการ — ติ๊กออกรายการที่ไม่ต้องการ แก้ชื่อได้ตรงนี้ ส่วนอื่นแก้ทีหลังได้`;
  if ($('#impNext').dataset.step === '2') { $('#impNext').textContent = n ? `บันทึก ${n} รายการ` : 'บันทึก'; $('#impNext').disabled = !n; }
}

$('#impNext').onclick = async () => {
  if ($('#impNext').dataset.step !== '2') {
    impRows = parseImport($('#impText').value);
    if (!impRows.length) { uiAlert('อ่านไม่เจอรายการ ลองให้แต่ละบรรทัดมี ผู้ใช้ และ รหัส คั่นด้วย Tab, | หรือ ,'); return; }
    impStep(2); renderImp();
    catChips($('#impCats'), () => $('#impCat').value, v => { $('#impCat').value = v; });
    return;
  }
  if (!key) return;
  const def = $('#impCat').value.trim();
  const pick = impRows.filter(o => o.on);
  const miss = pick.filter(o => !nameFrom(o));
  if (miss.length) { uiAlert(`ยังมี ${miss.length} รายการที่ไม่มีชื่อ ใส่ชื่อก่อนนะครับ`); return; }
  const btn = $('#impNext'); btn.disabled = true; btn.textContent = 'กำลังเข้ารหัส…';
  const sealedAll = [], plain = [];
  for (const o of pick) {
    const data = { name: nameFrom(o), cat: o.cat || def || '🔖 อื่นๆ', user: o.user || '', pass: o.pass || '', url: o.url || '', note: o.note || '' };
    const id = (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random()).replace(/[^A-Za-z0-9]/g, '');
    sealedAll.push({ id, ...(await encryptJSON(key, data)) });
    plain.push({ id, ...data });
  }
  btn.textContent = 'กำลังบันทึก…';
  try {
    for (let i = 0; i < sealedAll.length; i += 100) await api('vault_save_many', { items: sealedAll.slice(i, i + 100) });
    vault.items.push(...sealedAll);
    items.push(...plain);
    impClose(); render();
    showStatus(`✓ นำเข้าแล้ว ${plain.length} รายการ`, true);
    setTimeout(() => showStatus(''), 4000);
  } catch (e) { showStatus('นำเข้าไม่สำเร็จ: ' + e.message); }
  finally { btn.disabled = false; impSum(); }
};

/* ---------- ย้ายรายการไปอีกตู้ (ต้องปลดล็อกทั้งสองตู้) ---------- */
$('#btnVMove').onclick = async () => {
  if (!editing || !key) return;
  const other = space === 'work' ? 'personal' : 'work';
  const st = stash[other];
  if (!st || !st.key || !st.vault) { uiAlert(`ต้องปลดล็อก${SPACE_NAME[other]}ก่อน\n\nใส่รหัสหลัก แล้วกลับมากดย้ายอีกครั้ง`); return; }
  const it = editing;
  const f = form.elements;
  const data = { name: f.name.value.trim() || it.name, cat: '', user: f.user.value.trim(), pass: f.pass.value, url: f.url.value.trim(), note: f.note.value };
  const R = other === 'personal' ? CAT_RULES_PERSONAL : CAT_RULES_WORK;
  const g = R.find(x => x[1].test([data.name, data.url].join(' ')));
  data.cat = g ? g[0] : '🔖 อื่นๆ';
  if (!(await askOk(`ย้าย "${data.name}" ไป${SPACE_NAME[other]}?`))) return;
  try {
    const sealed = await encryptJSON(st.key, data);
    await api('vault_save', { item: { id: it.id, ...sealed }, space: other });
    await api('vault_delete', { id: it.id });
    st.vault.items.push({ id: it.id, ...sealed });
    st.items.push({ id: it.id, ...data });
    items = items.filter(x => x.id !== it.id);
    vault.items = vault.items.filter(x => x.id !== it.id);
    editing = null;
    dlg.close();
    render();
    showStatus(`✓ ย้าย "${data.name}" ไป${SPACE_NAME[other]}แล้ว`, true);
  } catch (e) { showStatus('ย้ายไม่สำเร็จ: ' + e.message); }
};
{ const vs = document.getElementById('vSpace'); if (vs) vs.hidden = true; }
paintSpace();

/* ---------- เริ่มต้น ---------- */
if (!window.crypto || !crypto.subtle) {
  showStatus('เบราว์เซอร์นี้ไม่รองรับการเข้ารหัส');
} else {
  load();
}
/* sw ลงทะเบียนใน hub.js (hubSw) */


/* ---------- 💾 ไฟล์สำรอง (ข้อมูลที่เข้ารหัสแล้วจากเซิร์ฟเวอร์ ไม่ถอดรหัสออกมา) ---------- */
$('#btnBak').onclick = () => { $('#bakPwRow').hidden = true; bakPending = null; $('#bakSpace').textContent = SPACE_NAME[space]; $('#bakInfo').textContent = `${vault.items.length} รายการ`; $('#bakDlg').showModal(); };
$('#bakSave').onclick = () => {
  const data = { app: 'maewkwak-vault', v: 1, space, iter: ITER, salt: vault.salt, check: vault.check, saved: new Date().toISOString(), items: vault.items };
  const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `maewkwak-vault-${new Date().toISOString().slice(0, 10)}.json`;
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  $('#bakInfo').textContent = `✅ ดาวน์โหลดแล้ว ${vault.items.length} รายการ (เข้ารหัสอยู่)`;
};
$('#bakLoad').onclick = () => { $('#bakFile').value = ''; $('#bakFile').click(); };
$('#bakFile').addEventListener('change', async e => {
  const file = e.target.files[0];
  if (!file || !key) return;
  let bk;
  try { bk = JSON.parse(await file.text()); } catch { $('#bakInfo').textContent = 'ไฟล์ไม่ถูกต้อง'; return; }
  if (!/^(maewkwak|jodkrob)-vault$/.test(bk.app || '') ||   // jodkrob = ไฟล์สำรองรุ่นเก่า
      !Array.isArray(bk.items) || !bk.salt) { $('#bakInfo').textContent = 'ไม่ใช่ไฟล์สำรองตู้รหัส'; return; }
  // ไฟล์จากตู้เดียวกัน (salt เดียวกัน) ใช้กุญแจที่เปิดอยู่ได้เลย · ตู้อื่น/รหัสหลักเก่า ให้เจ้าของพิมพ์รหัสหลักของไฟล์นั้นเองในช่องด้านล่าง
  if (bk.salt !== vault.salt) { bakPending = bk; $('#bakPwRow').hidden = false; $('#bakPw').value = ''; $('#bakPw').focus(); return; }
  restoreFrom(bk, key);
});
let bakPending = null;
$('#bakPwGo').onclick = async () => {
  const bk = bakPending, pw = $('#bakPw').value;
  if (!bk || !pw) return;
  let k;
  try { k = await deriveKey(pw, bk.salt); const c = typeof bk.check === 'string' ? JSON.parse(bk.check) : bk.check; await decryptJSON(k, c.iv, c.ct); }
  catch { $('#bakInfo').textContent = '❌ รหัสหลักของไฟล์สำรองไม่ถูกต้อง'; return; }
  $('#bakPw').value = ''; $('#bakPwRow').hidden = true; bakPending = null;
  restoreFrom(bk, k);
};
async function restoreFrom(bk, k) {
  const have = new Set(items.map(i => i.id));
  const sig = i => [i.name, i.user, i.pass].join('\u0001');
  const haveSig = new Set(items.map(sig));
  const add = [];
  for (const x of bk.items) {
    let o; try { o = await decryptJSON(k, x.iv, x.ct); } catch { continue; }
    if (have.has(x.id) || haveSig.has(sig(o))) continue;
    add.push({ id: x.id, ...o });
  }
  if (!add.length) { $('#bakInfo').textContent = '👍 ทุกรายการในไฟล์มีอยู่ในตู้แล้ว'; return; }
  if (!(await askOk(`กู้คืน ${add.length} รายการที่ยังไม่มีในตู้นี้?\n(รายการที่มีอยู่แล้วจะไม่ถูกแตะ)`))) return;
  let ok = 0;
  for (const it of add) {
    const { id, ...data } = it;
    const sealed = await encryptJSON(key, data);
    try { await api('vault_save', { item: { id, ...sealed } }); vault.items.push({ id, ...sealed }); items.push(it); ok++; } catch (err) { showStatus('กู้คืนบางรายการไม่สำเร็จ: ' + err.message); }
  }
  render();
  if (ok === add.length) { try { const a = JSON.parse(localStorage.getItem('m:vaultAlt') || 'null'); if (a && a.salt === bk.salt) localStorage.removeItem('m:vaultAlt'); } catch (e) {} }
  $('#bakInfo').textContent = `✅ กู้คืนแล้ว ${ok} รายการ`;
}


/* ---------- 👆 ปลดล็อกด้วยนิ้ว / ใบหน้า (WebAuthn PRF) ----------
 * ได้กุญแจลับจากชิปความปลอดภัยของเครื่อง (ต้องสแกนนิ้ว/หน้าทุกครั้ง) → ใช้เข้ารหัส "รหัสหลัก" เก็บไว้ในเครื่องนี้เท่านั้น (LS vaultBio:<ตู้>)
 * รหัสหลักไม่ถูกส่งไปไหน · ตั้งรหัสหลักใหม่/ลบตู้ = salt เปลี่ยน → ข้อมูลเดิมใช้ไม่ได้เอง */
const bioKey = () => 'vaultBio:' + space;
const bioGet = () => { try { const b = JSON.parse(localStorage.getItem(bioKey()) || 'null'); return b && vault && b.salt === vault.salt ? b : null; } catch { return null; } };
let bioOk = null;
async function bioSupported() {
  if (bioOk !== null) return bioOk;
  try { bioOk = !!(window.PublicKeyCredential && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()); } catch { bioOk = false; }
  return bioOk;
}
async function prfOut(credId, prfSalt) {
  const a = await navigator.credentials.get({ publicKey: { challenge: rand(32), allowCredentials: [{ type: 'public-key', id: credId }], userVerification: 'required', timeout: 60000, extensions: { prf: { eval: { first: prfSalt } } } } });
  const r = a.getClientExtensionResults();
  const out = r.prf && r.prf.results && r.prf.results.first;
  if (!out) throw new Error('เครื่อง/เบราว์เซอร์นี้ยังไม่รองรับการปลดล็อกแบบนี้');
  return out;
}
const prfAes = async out => crypto.subtle.importKey('raw', await crypto.subtle.digest('SHA-256', out), 'AES-GCM', false, ['encrypt', 'decrypt']);
async function bioPaint() {
  const sup = await bioSupported(), on = !!bioGet();
  $('#btnBio').hidden = !(sup && on);
  if (!$('#bioState')) return;
  $('#bioState').textContent = !sup ? 'เครื่องนี้ไม่มีสแกนนิ้ว/ใบหน้า หรือเบราว์เซอร์ไม่รองรับ' : on ? '✅ เปิดใช้แล้วในเครื่องนี้ · หน้าล็อกจะมีปุ่ม 👆' : 'ยังไม่ได้เปิด · ปลดล็อกได้โดยไม่ต้องพิมพ์รหัสหลักทุกครั้ง';
  $('#bioOn').hidden = !sup || on; $('#bioOff').hidden = !on;
}
$('#bioGo').onclick = async () => {
  const pw = $('#bioPw').value;
  if (!pw || !vault) return;
  try {
    const k = await deriveKey(pw, vault.salt); const c = JSON.parse(vault.check);
    if ((await decryptJSON(k, c.iv, c.ct)).t !== CHECK_TEXT) throw new Error();
  } catch { $('#bioState').textContent = '❌ รหัสหลักไม่ถูกต้อง'; return; }
  try {
    const ps = rand(32);
    const cred = await navigator.credentials.create({ publicKey: {
      rp: { name: 'แมวกวัก ตู้รหัส' }, user: { id: rand(16), name: 'maewkwak-vault', displayName: SPACE_NAME[space] },
      challenge: rand(32), pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
      authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'preferred' },
      timeout: 60000, extensions: { prf: { eval: { first: ps } } } } });
    const ext = cred.getClientExtensionResults();
    if (!ext.prf || ext.prf.enabled === false) throw new Error('เครื่อง/เบราว์เซอร์นี้ยังไม่รองรับการปลดล็อกแบบนี้');
    const out = (ext.prf.results && ext.prf.results.first) || await prfOut(cred.rawId, ps);
    const sealed = await encryptJSON(await prfAes(out), { pw });
    localStorage.setItem(bioKey(), JSON.stringify({ id: b64(cred.rawId), ps: b64(ps), salt: vault.salt, ...sealed }));
    $('#bioPw').value = '';
    await bioPaint();
  } catch (e) { $('#bioState').textContent = '❌ เปิดไม่สำเร็จ: ' + (e.name === 'NotAllowedError' ? 'ยกเลิกการสแกน' : e.message); }
};
$('#bioOff').onclick = () => { localStorage.removeItem(bioKey()); bioPaint(); };
/* ⏱ จำการปลดล็อกเมื่อออกจากแอป */
(() => {
  const sel = $('#graceSel'); if (!sel) return;
  sel.value = String(graceMin());
  $('#btnBak').addEventListener('click', () => { sel.value = String(graceMin()); });
  sel.onchange = () => { localStorage.setItem('v:grace', sel.value); if (graceMin()) graceSave(); else graceDrop(); };
})();
$('#btnBio').onclick = async () => {
  const b = bioGet(); if (!b) return bioPaint();
  try {
    const { pw } = await decryptJSON(await prfAes(await prfOut(unb64(b.id), unb64(b.ps))), b.iv, b.ct);
    const f = $('#vUnlock'); f.elements.pw.value = pw; f.requestSubmit();
  } catch (e) { showStatus(e.name === 'NotAllowedError' ? 'ยกเลิกการสแกน พิมพ์รหัสหลักแทนได้' : 'ปลดล็อกด้วยนิ้ว/หน้าไม่สำเร็จ: ' + e.message); }
};
// โชว์ปุ่มทุกครั้งที่หน้าล็อกขึ้น / สลับตู้ · เปิดเองอัตโนมัติ 1 ครั้งเมื่อเข้าหน้า
new MutationObserver(() => { if (!$('#vUnlock').hidden) bioPaint(); }).observe($('#vUnlock'), { attributes: true, attributeFilter: ['hidden'] });
$('#btnBak').addEventListener('click', bioPaint);
