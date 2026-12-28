/* แมวกวัก — 🔐 บัญชี (โหลดต่อจาก hub.js ก่อนสคริปต์ของหน้า)
 * เข้าสู่ระบบด้วย LINE (hk.html?login=1) · เจ้าของ = key เดิม (ชีตหลัก) · ผู้ใช้ = key "u-<sess>" + ข้อมูลส่วนตัวในไดรฟ์ของเขาเอง
 * ผู้ใช้: ดักคำขอไปหลังบ้าน → ข้อมูลเงิน/ค้างกัน/ตู้รหัส อ่านเขียนไฟล์ Google Sheets ในไดรฟ์ (สิทธิ์ drive.file)
 *         ของที่ใช้ร่วมกัน (เพื่อน ยืม-คืน) + AI ส่งไปหลังบ้านด้วย sess
 * ไดรฟ์: เก็บในเครื่องก่อน (LS m:dcache) แล้วค่อยส่งขึ้นชีต · token หมดอายุ (1 ชม.) = เก็บรอไว้ แตะแถบด้านบนเพื่อส่งต่อ */
(() => {
if (window.JK_APP !== 'money') return;
const API = window.JK_MONEY_API;
const CID = '200297864300-hp400pp1hvb6shd8gcomqtofb7a08ddi.apps.googleusercontent.com';   // Google OAuth client (ไม่ใช่ความลับ)
const SCOPE = 'https://www.googleapis.com/auth/drive.file';
const TABS = ['Money', 'Owe', 'Vault', 'Cfg'];
const L = {
  get(k, d) { try { const v = localStorage.getItem('m:' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('m:' + k, JSON.stringify(v)); return true; } catch (e) { return false; } },   // false = ที่เก็บเต็ม (คนเรียกต้องบอกผู้ใช้)
  del(k) { try { localStorage.removeItem('m:' + k); } catch (e) {} },
};
const cfg = L.get('cfg', {});
const ROLE = window.JK_ROLE = !cfg.key ? 'none' : /^u-/.test(cfg.key) ? 'user' : 'owner';
const SESS = ROLE === 'user' ? cfg.key.slice(2) : '';
const page = () => (location.pathname.split('/').pop() || 'money.html') + (location.hash || '');
const loginUrl = () => 'hk.html?login=1&back=' + encodeURIComponent(page());
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const stamp = () => { const d = new Date(); return today() + 'T' + d.toTimeString().slice(0, 8); };
const rid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random()).replace(/[-.]/g, '').slice(0, 24);

/* ===================== เข้าสู่ระบบ (ยังไม่มีบัญชีในเครื่องนี้) ===================== */
const linkConnect = window.hubConnect;   // วางลิงก์ส่วนตัวแบบเดิม (เจ้าของ)
window.hubLogin = () => {
  if (document.getElementById('acLogin')) return;
  const d = document.createElement('dialog');
  d.id = 'acLogin'; d.className = 'ac-login';
  d.innerHTML = `<form method="dialog">
    <img src="jod.png?v=261" alt="" width="96" height="96">
    <h2>เข้าสู่ระบบแมวกวัก</h2>
    <p>จดรายรับรายจ่าย ออมเงิน หารบิล และยืม-คืนกับเพื่อน ข้อมูลส่วนตัวเก็บในไดรฟ์ของคุณเอง</p>
    <a class="ac-line" href="${loginUrl()}">เข้าสู่ระบบด้วย LINE</a>
    <button type="button" class="ac-alt" id="acLink">เจ้าของระบบ: วางลิงก์ส่วนตัวแทน</button>
    <a class="ac-alt" href="privacy.html">นโยบายความเป็นส่วนตัว</a>
  </form>`;
  document.body.appendChild(d);
  d.querySelector('#acLink').onclick = () => { d.close(); d.remove(); linkConnect && linkConnect(); };
  d.addEventListener('cancel', e => e.preventDefault());
  try { d.showModal(); } catch (e) { d.setAttribute('open', ''); }
};
addEventListener('pageshow', e => { if (e.persisted) document.dispatchEvent(new Event('visibilitychange')); });   // กดกลับมาหน้าเดิมที่เบราว์เซอร์เก็บไว้ = ดึงใหม่ (เดิมโชว์ของเก่า)
if (ROLE === 'none') window.hubConnect = () => window.hubLogin();

/* ===================== ⚙ ตั้งค่า → บัญชี ===================== */
/* ข้อมูลบัญชีให้หน้าตั้งค่า (hub.js) วาดเอง */
window.acctInfo = () => { const u = L.get('user', {}), dv = L.get('drive', null); return { role: ROLE, name: u.name || '', drive: dv ? { id: dv.id, email: dv.email || '' } : null, dirty: L.get('dirty', []).length, login: ROLE === 'none' ? loginUrl() : '' }; };
const CLEAR = ['money', 'owe', 'moneyCfg', 'ppId', 'ppSrv', 'ppChecked', 'frData', 'gpools', 'moneyView', 'moneyVer', 'moneyVerAt'];
window.acctAct = async (k, dlg) => {
  if (k === 'drive') { dlg && dlg.close(); return driveConnect(); }
  if (k === 'delete') {   // 🗑 ลบบัญชีและข้อมูลของฉัน (PDPA)
    if (ROLE !== 'user') { uiAlert('บัญชีเจ้าของลบจากแอปไม่ได้'); return; }
    if (!(await askOk('ลบบัญชีแมวกวักของคุณ?\n\nจะลบ: ชื่อเล่น พร้อมเพย์/บัญชีรับเงิน การ์ดสะสม เพื่อน และข้อมูลในเครื่องนี้\nไม่ลบ: บิลในกลุ่มและรายการยืม-คืนที่มีคนอื่นอยู่ด้วย (เป็นบันทึกของเพื่อน)\n\nข้อมูลเงินในไดรฟ์ของคุณเลือกลบได้ในขั้นถัดไป', { ok: 'ต่อไป', danger: true }))) return;
    const t = await askText('พิมพ์คำว่า ลบบัญชี เพื่อยืนยัน', '');
    if (String(t || '').trim() !== 'ลบบัญชี') { if (t != null) showStatus('ยังไม่ได้ลบ (พิมพ์ไม่ตรง)'); return; }
    try { await remote({ action: 'app_delete', confirm: 'ลบบัญชี' }); }
    catch (e) { showStatus('ลบบัญชีไม่สำเร็จ: ' + e.message); return; }
    const dv = L.get('drive', null);
    if (dv && tok && (await askOk('ลบข้อมูลแมวกวักในไดรฟ์ของคุณด้วยไหม?\nไฟล์ข้อมูล ไฟล์สำรองทุกสัปดาห์ และโฟลเดอร์สลิป\n(ย้ายไปถังขยะของไดรฟ์ กู้คืนได้ 30 วัน)', { ok: 'ลบทั้งหมด', cancel: 'เก็บไว้', danger: true }))) {
      try {
        const ids = [dv.id];
        for (const v of ['data', 'bak', 'slips']) ((await g('https://www.googleapis.com/drive/v3/files?q=' + encodeURIComponent("appProperties has { key='maewkwak' and value='" + v + "' } and trashed=false") + '&fields=files(id)&spaces=drive')).files || []).forEach(f => { if (!ids.includes(f.id)) ids.push(f.id); });
        for (const id of ids) await g('https://www.googleapis.com/drive/v3/files/' + id, { method: 'PATCH', body: JSON.stringify({ trashed: true }) });
      } catch (e) { await uiAlert('ลบไฟล์ในไดรฟ์ไม่ครบ ลบเองได้ในไดรฟ์ของคุณ ค้นคำว่า "แมวกวัก"'); }
    } else if (dv && !tok) await uiAlert('ไฟล์ในไดรฟ์ของคุณยังอยู่ (การเชื่อมหมดเวลาแล้ว)\nถ้าอยากลบ เปิดไดรฟ์แล้วค้นคำว่า "แมวกวัก"');
    ['cfg', 'user', 'drive', 'gtok', 'dcache', 'dirty', 'cfgd', 'pulled', 'slipdir', 'nudged', 'intro'].forEach(L.del);
    CLEAR.forEach(x => { try { localStorage.removeItem(x); } catch (e) {} });
    Object.keys(localStorage).filter(x => /^(vault|hub|hk:|m:|trash|qWal|wkSeen)/.test(x)).forEach(x => localStorage.removeItem(x));
    try { sessionStorage.clear(); } catch (e) {}
    await uiAlert('ลบบัญชีแล้ว ขอบคุณที่ใช้แมวกวัก 🐱');
    location.href = 'money.html';
    return;
  }
  if (k !== 'logout') return;
  let ob = 0; try { ob = JSON.parse(localStorage.getItem('hubOutbox') || '[]').length; } catch (e) {}
  const dirty = L.get('dirty', []).length + ob + (((L.get('vaultAlt', null) || {}).items || []).length);   // รวมรหัสที่พักรอรวมตู้
  if (!(await askOk(dirty ? `ยังมี ${dirty} รายการที่ยังไม่ได้บันทึกขึ้นไดรฟ์ ออกตอนนี้รายการนั้นจะหาย\nออกจากระบบ?` : 'ออกจากระบบเครื่องนี้? ข้อมูลไม่หาย เข้าใหม่ด้วย LINE ได้ตลอด'))) return;
  if (ROLE === 'user') { try { await remote({ action: 'app_logout' }); } catch (e) {} }
  if (window.hubPushOff) await window.hubPushOff();   // 🔔 ออกแล้วเครื่องนี้ต้องไม่ได้แจ้งเตือนต่อ
  ['cfg', 'user', 'drive', 'gtok', 'dcache', 'dirty', 'cfgd', 'pulled', 'slipdir', 'drev', 'base', 'vaultAlt'].forEach(L.del); try { localStorage.removeItem('mk:checkin'); } catch (e) {}
  CLEAR.forEach(x => { try { localStorage.removeItem(x); } catch (e) {} });
  Object.keys(localStorage).filter(x => /^(vault|hub|hk:|m:)/.test(x)).forEach(x => localStorage.removeItem(x));   // 🧹 รวมกล่องรอส่ง/แคชเว็บหาร (เดิมค้าง คนถัดไปบนเครื่องเดียวกันเห็น)
  try { sessionStorage.clear(); } catch (e) {}
  try { await caches.delete('mk-chars'); } catch (e) {}   // 🎭 คลังตัวละครของเจ้าของต้องไม่ค้างให้คนถัดไปเห็น
  location.href = 'money.html';
};

if (ROLE !== 'user') return;

/* ===================== ผู้ใช้: ส่งของที่ใช้ร่วมกันไปหลังบ้านด้วย sess ===================== */
const nativeFetch = window.fetch.bind(window);
/** ส่งแบบมีหมดเวลา (เดิมหลังบ้าน/ไดรฟ์ค้าง = รอไม่จบ) */
async function timed(url, opt, ms) {
  const ac = window.AbortController ? new AbortController() : null, tm = ac ? setTimeout(() => ac.abort(), ms) : 0;
  try { const r = await nativeFetch(url, Object.assign({}, opt, ac ? { signal: ac.signal } : {})); const t = await r.text(); return { status: r.status, ok: r.ok, text: t }; }
  catch (e) { throw new Error(e && e.name === 'AbortError' ? 'ระบบตอบช้าเกินไป ลองใหม่อีกครั้ง' : navigator.onLine ? 'ติดต่อระบบไม่ได้ ลองใหม่อีกครั้ง' : 'ไม่มีเน็ต ลองใหม่เมื่อมีสัญญาณ'); }
  finally { clearTimeout(tm); }
}
async function remote(b) {
  const body = Object.assign({}, b, { sess: SESS });
  delete body.key;
  const r = await timed(API, { method: 'POST', body: JSON.stringify(body), redirect: 'follow' }, /snap|ai_|slip/.test(body.action + (body.slip ? 'slip' : '')) ? 90e3 : 25e3);
  let d; try { d = JSON.parse(r.text); } catch (e) { throw new Error('ระบบหลังบ้านตอบไม่ถูกต้อง ลองใหม่อีกครั้ง'); }
  if (!d.ok) {
    if (/เข้าสู่ระบบใหม่/.test(d.error || '')) { L.del('cfg'); setTimeout(() => window.hubLogin(), 0); }
    throw new Error(d.error || 'ทำรายการไม่สำเร็จ');
  }
  return d;
}

/* ===================== ไดรฟ์: Google Identity Services + Sheets ===================== */
let tok = (() => { const t = L.get('gtok', null); return t && t.exp > Date.now() + 60e3 ? t.t : ''; })();
function gisLoad() {
  if (window.google && google.accounts && google.accounts.oauth2) return Promise.resolve();
  return new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.onload = res; s.onerror = () => rej(new Error('โหลดหน้าเชื่อม Google ไม่ได้')); document.head.appendChild(s); });
}
let tokClient = null;
const tokLeft = () => { const t = L.get('gtok', null); return t ? t.exp - Date.now() : 0; };
function saveTok(r) { tok = r.access_token; L.set('gtok', { t: tok, exp: Date.now() + (Number(r.expires_in) || 3600) * 1000 }); }
async function askToken(first) {
  await gisLoad();
  return askTokenNow(first);
}
/* เรียกตรงในจังหวะที่ผู้ใช้แตะ (ต้องโหลดสคริปต์ Google ไว้แล้ว) ไม่งั้นเบราว์เซอร์บล็อกหน้าต่าง */
function askTokenNow(first) {
  return new Promise((res, rej) => {
    tokClient = google.accounts.oauth2.initTokenClient({ client_id: CID, scope: SCOPE, include_granted_scopes: false,
      callback: r => { if (r.error || !r.access_token) return rej(new Error(r.error === 'access_denied' ? 'ไม่ได้อนุญาตไดรฟ์' : 'เชื่อมไดรฟ์ไม่สำเร็จ')); if (!google.accounts.oauth2.hasGrantedAllScopes(r, SCOPE)) return rej(new Error('ต้องติ๊กอนุญาตไดรฟ์ด้วย')); res(r); },
      error_callback: e => rej(new Error(e && e.type === 'popup_closed' ? 'ปิดหน้าต่างก่อนเชื่อมเสร็จ' : 'เปิดหน้าต่างเชื่อมไม่ได้ (ลองปิดตัวบล็อกป๊อปอัป)')) });
    tokClient.requestAccessToken({ prompt: first ? 'consent' : '' });
  });
}
async function g(url, opt) {
  if (!tok) throw Object.assign(new Error('ต้องเชื่อมไดรฟ์ก่อน'), { auth: true });
  const o = Object.assign({ headers: {} }, opt || {});
  o.headers = Object.assign({ Authorization: 'Bearer ' + tok }, o.body && typeof o.body === 'string' ? { 'Content-Type': 'application/json' } : {}, o.headers);
  const r = await timed(url, o, /upload/.test(url) ? 90e3 : 30e3);
  if (r.status === 401) { tok = ''; L.del('gtok'); throw Object.assign(new Error('ไดรฟ์หมดเวลา แตะแถบด้านบนเพื่อเชื่อมต่อ'), { auth: true }); }
  const t = r.text;
  let j = {}, bad = false;
  try { j = t ? JSON.parse(t) : {}; } catch (e) { bad = true; }
  if (!r.ok) throw Object.assign(new Error('ไดรฟ์: ' + ((j.error && j.error.message) || r.status)), { status: r.status });
  if (bad) throw new Error('ไดรฟ์ตอบไม่ถูกต้อง ลองใหม่อีกครั้ง');
  return j;
}
const SH = id => 'https://sheets.googleapis.com/v4/spreadsheets/' + id;
async function ensureSheet() {
  let dv = L.get('drive', null);
  if (dv && dv.id) return dv;
  const q = encodeURIComponent("appProperties has { key='maewkwak' and value='data' } and trashed=false");
  const found = await g('https://www.googleapis.com/drive/v3/files?q=' + q + '&fields=files(id,name)&spaces=drive');
  let id = found.files && found.files[0] && found.files[0].id;
  if (!id) {
    const s = await g('https://sheets.googleapis.com/v4/spreadsheets', { method: 'POST', body: JSON.stringify({ properties: { title: 'แมวกวัก - ข้อมูลของฉัน', locale: 'th_TH' }, sheets: TABS.map(t => ({ properties: { title: t } })) }) });
    id = s.spreadsheetId;
    await g(SH(id) + '/values:batchUpdate', { method: 'POST', body: JSON.stringify({ valueInputOption: 'RAW', data: TABS.map(t => ({ range: t + '!A1:C1', values: [['id', 'data', 'updated']] })) }) });
    await g('https://www.googleapis.com/drive/v3/files/' + id, { method: 'PATCH', body: JSON.stringify({ appProperties: { maewkwak: 'data' }, description: 'ข้อมูลของแอปแมวกวัก (แก้ในแอปเท่านั้น)' }) });
  }
  let email = '';
  try { email = ((await g('https://www.googleapis.com/drive/v3/about?fields=user(emailAddress)')).user || {}).emailAddress || ''; } catch (e) {}
  dv = { id, email, at: stamp() };
  L.set('drive', dv);
  return dv;
}

/* ข้อมูลในเครื่อง: dcache = {Money:{id:v}, Owe:{id:v}, Vault:{id:v}, Cfg:{id:v}} · dirty = [[tab,id]] ที่ยังไม่ส่งขึ้นชีต · rows = เลขแถวในชีต */
let DB = L.get('dcache', null) || { Money: {}, Owe: {}, Vault: {}, Cfg: {} };
let ROWS = null;
/* 🗃 หลายหน้า/หลายแท็บใช้ข้อมูลก้อนเดียวกัน (m:dcache): ก่อนอ่าน/เขียนทุกครั้งเช็กเลขรุ่น m:drev ถ้าหน้าอื่นเขียนไปแล้ว = หยิบของล่าสุดก่อน (เดิมหน้าที่เปิดค้างเขียนทับทั้งก้อน ของหาย) */
let REV = L.get('drev', 0), PULLED = 0;
function fresh() { const r = L.get('drev', 0); if (r === REV) return; REV = r; DB = Object.assign({ Money: {}, Owe: {}, Vault: {}, Cfg: {} }, L.get('dcache', null) || {}); }
const saveDB = () => { const r = Date.now() + Math.random(); if (!L.set('dcache', DB) || !L.set('drev', r)) return false; REV = r; return true; };   // เขียนไม่เข้า (เต็ม) = ห้ามขยับเลขรุ่น ไม่งั้นรอบหน้าโหลดของเก่าทับ
const FULL = 'ที่เก็บข้อมูลในเครื่องเต็ม รายการนี้ยังไม่ได้บันทึก · ลบรูปพื้นหลังในตั้งค่า หรือล้างข้อมูลเว็บอื่น แล้วลองใหม่';
/* BASE = ค่าก่อนแก้ในเครื่องนี้ (เฉพาะที่ยังไม่ได้ส่งขึ้นไดรฟ์) ไว้รวมกับที่อีกเครื่องแก้ทีละช่อง */
const baseGet = () => L.get('base', {}), bk = (t, id) => t + '|' + id;
function baseKeep(t, id, old) { if (t === 'Vault' || old === undefined || L.get('dirty', []).some(x => x[0] === t && x[1] === id)) return; const b = baseGet(); b[bk(t, id)] = old; L.set('base', b); }
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
/* SEEN = ค่าที่หน้านี้เห็นอยู่บนจอ · บันทึกจากหน้าที่เปิดค้าง = รวมกับของล่าสุดโดยเทียบกับที่เห็น (เดิมส่งของเก่าทั้งใบทับที่อีกเครื่องเพิ่งรับคืน) */
const SEEN = { Money: {}, Owe: {}, cfg: null };
const seeAll = t => { SEEN[t] = Object.assign({}, DB[t]); };
function onSeen(t, id, v) { const o = SEEN[t][id], c = DB[t][id], out = o && c && !same(o, c) ? merge3(o, c, v) : v; SEEN[t][id] = out; return out; }
/** รวมค่าตั้ง (งบ/ประจำ/เป้า/กระเป๋า) ทีละรายการ · เป้าออมที่ฝากคนละเครื่อง = บวกส่วนต่างของทั้งสองฝั่ง */
function cfgMerge(b, cloud, mine, keys) {
  const out = Object.assign({}, cloud);
  keys.forEach(k => {
    const o = b[k], c = cloud[k], m = mine[k]; if (m === undefined || same(m, o)) return;
    if (c === undefined || same(c, o)) { out[k] = m; return; }
    if (k === 'budgets') out[k] = merge3(o || {}, c || {}, m || {});
    else if (Array.isArray(m) && Array.isArray(c)) {
      out[k] = merge3({ x: o || [] }, { x: c }, { x: m }).x || m;
      if (k === 'goals') out[k] = out[k].map(g => { const f = l => (l || []).find(x => x.id === g.id), go = f(o), gc = f(c), gm = f(m); if (!go || !gc || !gm || same(gc, gm) || same(gc, go) || same(gm, go)) return g;
        return Object.assign({}, g, { saved: Math.max(0, Math.round(((+gc.saved || 0) + (+gm.saved || 0) - (+go.saved || 0)) * 100) / 100), log: (gc.log || []).concat((gm.log || []).slice((go.log || []).length)).slice(-60) }); });
    } else out[k] = m;
  });
  return out;
}
/** รวมสามทาง: ช่องที่เครื่องนี้แก้ = ของเครื่องนี้ · ช่องอื่น = ของในไดรฟ์ · รายการย่อยที่มี id (การคืนเงิน) รวมทั้งสองฝั่ง */
function merge3(b, cloud, mine) {
  const out = Object.assign({}, cloud);
  new Set(Object.keys(mine).concat(Object.keys(b))).forEach(k => {
    if (same(mine[k], b[k])) return;
    const m = mine[k], c = cloud[k], o = b[k];
    if (Array.isArray(m) && Array.isArray(c) && m.concat(c).every(x => x && x.id)) { const was = new Set((o || []).map(x => x.id)), now = new Set(m.map(x => x.id)), ci = new Set(c.map(x => x.id)); out[k] = c.filter(x => now.has(x.id) || !was.has(x.id)).map(x => m.find(y => y.id === x.id && !same(y, (o || []).find(z => z.id === x.id))) || x).concat(m.filter(x => !ci.has(x.id) && !was.has(x.id))); }
    else if (m === undefined) delete out[k]; else out[k] = m;
  });
  return out;
}
// 🔢 [tab, id, seq]: แก้ซ้ำระหว่างกำลังส่ง = seq ใหม่ → ไม่ถูกลบออกจากคิวหลังส่งเสร็จ (เดิมการแก้ครั้งหลังหาย)
let SEQ = Date.now();
function markDirty(tab, id, gone) { const d = L.get('dirty', []).filter(x => !(x[0] === tab && x[1] === id)); SEQ = Math.max(SEQ + 1, Date.now()); d.push([tab, id, SEQ, gone ? 1 : 0]); const ok = L.set('dirty', d); window.hubRepaint && window.hubRepaint(); return ok; }
let DUPS = [];   // แถวซ้ำ (ไอดีเดียวกันหลายแถว เช่น append สำเร็จแต่คำตอบหาย แล้วส่งซ้ำ) → ล้างแถวเก่าตอนส่งรอบถัดไป
async function pull() {
  const dv = L.get('drive', null);
  const r = await g(SH(dv.id) + '/values:batchGet?' + TABS.map(t => 'ranges=' + encodeURIComponent(t + '!A2:C')).join('&'));
  if (!Array.isArray(r.valueRanges) || r.valueRanges.length !== TABS.length) throw new Error('ไดรฟ์ตอบไม่ครบ ลองใหม่อีกครั้ง');   // ไม่ครบ = ห้ามถือว่าว่าง
  fresh();   // หน้าอื่นอาจเขียนระหว่างรอ
  let dirty = L.get('dirty', []); const F = { Money: {}, Owe: {}, Vault: {}, Cfg: {} }, BASE = baseGet();
  DUPS = [];
  ROWS = { Money: {}, Owe: {}, Vault: {}, Cfg: {}, next: {} };
  r.valueRanges.forEach((vr, i) => {
    const t = TABS[i], vals = vr.values || [];
    vals.forEach((row, j) => { if (!row[0]) return; if (ROWS[t][row[0]]) DUPS.push(`${t}!A${ROWS[t][row[0]]}:C${ROWS[t][row[0]]}`); ROWS[t][row[0]] = j + 2; try { F[t][row[0]] = JSON.parse(row[1] || '{}'); } catch (e) {} });
    ROWS.next[t] = vals.length + 2;
  });
  // 🔐 ตู้รหัสคนละใบ: ไดรฟ์มีตู้อยู่แล้ว แต่เครื่องนี้ตั้งตู้ใหม่ตอนยังไม่ได้เชื่อม → ใช้ตู้ในไดรฟ์ · ของในเครื่องพักไว้ (m:vaultAlt) ให้ vault.js ถามรหัสเดิมแล้วรวมให้ (เดิมทับกัน เปิดไม่ได้ทั้งคู่)
  const cv = F.Cfg.vault, mv = DB.Cfg.vault, bv = BASE['Cfg|vault'];
  if (cv && cv.salt && mv && mv.salt && cv.salt !== mv.salt && dirty.some(x => x[0] === 'Cfg' && x[1] === 'vault') && !(bv && bv.salt === cv.salt)) {
    const its = dirty.filter(x => x[0] === 'Vault' && DB.Vault[x[1]]).map(x => DB.Vault[x[1]]);
    if (!its.length || L.set('vaultAlt', { app: 'maewkwak-vault', v: 1, salt: mv.salt, check: mv.check, items: its.concat(((L.get('vaultAlt', null) || {}).salt === mv.salt ? L.get('vaultAlt', null).items : [])) })) {
      dirty = dirty.filter(x => !(x[0] === 'Vault' || (x[0] === 'Cfg' && x[1] === 'vault'))); L.set('dirty', dirty); its.forEach(x => delete DB.Vault[x.id]); DB.Cfg.vault = cv;
    }
  }
  const cf = F.Cfg.cfg, lone = !!cf && !!DB.Cfg.cfg && dirty.some(x => x[0] === 'Cfg' && x[1] === 'cfg');
  // สร้างไฟล์ใหม่แล้วเจอไฟล์ที่อีกเครื่องสร้างไว้ก่อน: รายการที่ไฟล์นั้นมี = เชื่อไฟล์ ไม่เอาของเก่าในเครื่องนี้ทับ
  { const n0 = dirty.length; dirty = dirty.filter(x => !(x[4] && F[x[0]][x[1]] !== undefined)); if (dirty.length !== n0) L.set('dirty', dirty); }
  dirty.forEach(([t, id, , gone]) => {   // ของในเครื่องที่ยังไม่ส่ง ชนะ · อีกเครื่องแก้รายการเดียวกันด้วย = รวมทีละช่อง
    if (id in DB[t]) { const mine = DB[t][id], c = F[t][id], b = BASE[bk(t, id)]; if ((t === 'Money' || t === 'Owe') && c && b && !same(c, b)) { F[t][id] = merge3(b, c, mine); BASE[bk(t, id)] = c; } else F[t][id] = mine; }
    else if (gone !== 0) delete F[t][id];
  });
  if (lone) {
    const cb = BASE['Cfg|cfg'], ks = L.get('cfgd', null);
    if (cb && L.get('pulled', 0)) { F.Cfg.cfg = cfgMerge(cb, cf, DB.Cfg.cfg, ks || Object.keys(DB.Cfg.cfg)); BASE['Cfg|cfg'] = cf; }
    else F.Cfg.cfg = cfgJoin(cf, DB.Cfg.cfg, ks, !L.get('pulled', 0));
  }
  L.set('base', BASE);
  L.set('pulled', 1); PULLED = Date.now();
  DB = F; if (!saveDB()) showFull();
}
let fullTold = false;
function showFull() { if (fullTold) return; fullTold = true; setTimeout(() => { try { showStatus('ที่เก็บข้อมูลในเครื่องเต็ม · ข้อมูลในไดรฟ์ยังอยู่ครบ แต่จดเพิ่มในเครื่องนี้อาจไม่เข้า ลบรูปพื้นหลังในตั้งค่าแล้วลองใหม่'); } catch (e) {} }, 0); }
/** 📄 ไฟล์ข้อมูลในไดรฟ์ถูกลบ → สร้างใหม่แล้วส่งของในเครื่องขึ้นทั้งหมด (เดิมค้าง "รอส่ง" ตลอด) */
let rebuilt = false;
async function rebuild() {
  if (rebuilt) return false; rebuilt = true;
  fresh();
  // เข้าคิวส่งใหม่ทั้งหมดก่อน แล้วค่อยลืมไฟล์เดิม (สลับลำดับ = ปิดแอปกลางทางแล้วของหายหมด) · ช่องที่ 5 = มาจากการสร้างใหม่ ไม่ใช่การแก้จริง
  { const d = L.get('dirty', []), has = new Set(d.map(x => bk(x[0], x[1]))); let q = Math.max(SEQ, Date.now()); TABS.forEach(t => Object.keys(DB[t]).forEach(id => { if (!has.has(bk(t, id))) d.push([t, id, ++q, 0, 1]); })); SEQ = q; if (!L.set('dirty', d)) throw new Error(FULL); }
  L.del('drive'); L.del('slipdir'); ROWS = null;
  await ensureSheet();
  await pull(); toastA('ไฟล์เดิมในไดรฟ์หายไป สร้างใหม่และเก็บข้อมูลให้แล้ว'); return true;
}
const pullSafe = async () => { try { await pull(); } catch (e) { if (e.status !== 404 || !(await rebuild())) throw e; } };
/* 🛡 งบ/เป้าออม/กระเป๋า/พร้อมเพย์อยู่แถวเดียวกัน: ทับเฉพาะช่องที่แก้ในเครื่องนี้ (เดิมเครื่องใหม่ตั้งพร้อมเพย์ก่อนต่อไดรฟ์ = งบกับเป้าออมในไดรฟ์หาย)
   เครื่องที่ยังไม่เคยดึงไดรฟ์ = รายการในไดรฟ์ที่เครื่องนี้ไม่มี เก็บไว้ด้วย */
function cfgJoin(cloud, mine, keys, first) {
  const out = Object.assign({}, cloud);
  (keys || Object.keys(mine)).forEach(k => {
    let v = mine[k]; if (v === undefined) return;
    if (first) {
      const o = cloud[k];
      if (Array.isArray(v) && Array.isArray(o)) v = v.concat(o.filter(x => !v.some(y => y.id === x.id)));
      else if (k === 'budgets' && o) v = Object.assign({}, o, v);
      else if (!keys && !v && o) v = o;
    }
    out[k] = v;
  });
  return out;
}
let syncing = null, RT = 0;
function sync() {
  if (syncing) return syncing.then(() => L.get('dirty', []).length ? sync() : null);
  syncing = (async () => {
    if (!tok || !L.get('drive', null)) return;
    // ก่อนเขียน: ดึงของล่าสุดมารวมก่อน (เกิน 30 วิ หรือแก้ค่าตั้งที่อยู่แถวเดียวกัน) กันทับของที่อีกเครื่องเพิ่งแก้
    if (!L.get('dirty', []).length && ROWS) return;
    const p0 = PULLED;
    if (!ROWS || Date.now() - PULLED > 30e3 || L.get('dirty', []).some(x => x[0] === 'Cfg' || x[3] || bk(x[0], x[1]) in baseGet())) await pullSafe();
    fresh();
    const dv = L.get('drive', null);
    const list = L.get('dirty', []);
    // 🛡 แถวที่จำไว้ต้องยังเป็นไอดีเดิม (อีกเครื่อง/คนแก้ชีตเองทำแถวเลื่อน) → ไม่ตรง = ดึงใหม่ก่อนเขียน กันเขียนทับรายการอื่น
    const chk = list.filter(([t, id]) => ROWS[t][id]).map(([t, id]) => [t, id, ROWS[t][id]]);
    if (chk.length > 60 && PULLED === p0) await pullSafe();   // ถามทีละแถวเยอะเกิน ลิงก์จะยาวเกิน
    else if (chk.length && PULLED === p0) {
      const r = await g(SH(dv.id) + '/values:batchGet?' + chk.map(([t, , row]) => 'ranges=' + encodeURIComponent(`${t}!A${row}`)).join('&'));
      if ((r.valueRanges || []).some((vr, i) => String(((vr.values || [])[0] || [])[0] || '') !== chk[i][1])) await pullSafe();
    }
    const sent = {}; list.forEach(([t, id]) => { if (DB[t][id] !== undefined) sent[bk(t, id)] = JSON.parse(JSON.stringify(DB[t][id])); });
    const data = DUPS.map(range => ({ range, values: [['', '', 'x']] })), adds = [];
    DUPS = [];
    list.forEach(([t, id, , gone]) => {
      const v = DB[t][id], row = ROWS[t][id];
      if (v === undefined) { if (gone === 0) return;   // ไม่ได้สั่งลบ แค่ไม่มีในเครื่อง = ไม่แตะของในไดรฟ์
        if (row) { data.push({ range: `${t}!A${row}:C${row}`, values: [['', '', 'x']] }); delete ROWS[t][id]; } }
      else if (row) data.push({ range: `${t}!A${row}:C${row}`, values: [[id, JSON.stringify(v), stamp()]] });
      else adds.push([t, id, v]);
    });
    if (data.length) await g(SH(dv.id) + '/values:batchUpdate', { method: 'POST', body: JSON.stringify({ valueInputOption: 'RAW', data }) });
    // ➕ แถวใหม่: ให้ Sheets หาแถวว่างเอง (append) · เดิมจองเลขแถวจากตอน pull ล่าสุด → เปิด 2 เครื่องจดพร้อมกัน = เขียนทับแถวเดียวกัน รายการหาย
    // ส่งเป็นชุดละ 200 แถวต่อแท็บ (เดิมทีละคำขอ จดเยอะแล้วค่อยเชื่อม = ชนโควตา)
    for (const t of TABS) {
      const a = adds.filter(x => x[0] === t);
      for (let i = 0; i < a.length; i += 200) {
        const part = a.slice(i, i + 200);
        const r = await g(SH(dv.id) + '/values/' + encodeURIComponent(t + '!A:C') + ':append?valueInputOption=RAW&insertDataOption=OVERWRITE', { method: 'POST', body: JSON.stringify({ values: part.map(([, id, v]) => [id, JSON.stringify(v), stamp()]) }) });
        const m = String((r.updates && r.updates.updatedRange) || '').match(/![A-Z]+(\d+)/);
        if (m) { part.forEach(([, id], n) => { ROWS[t][id] = +m[1] + n; }); ROWS.next[t] = Math.max(ROWS.next[t] || 0, +m[1] + part.length); }
      }
    }
    const left = L.get('dirty', []).filter(x => !list.some(y => y[0] === x[0] && y[1] === x[1] && y[2] === x[2]));   // แก้ใหม่ระหว่างส่ง (seq ไม่ตรง) = เก็บไว้ส่งรอบหน้า
    L.set('dirty', left); { const b = baseGet(); list.forEach(x => { const k = bk(x[0], x[1]); if (left.some(y => y[0] === x[0] && y[1] === x[1]) && sent[k] !== undefined && x[0] !== 'Vault') b[k] = sent[k]; else delete b[k]; }); L.set('base', b); }   // แก้ซ้ำระหว่างส่ง = ฐานใหม่คือค่าที่เพิ่งส่ง (เดิมกดยกเลิกแล้วไม่ถูกยกเลิก)
    RT = 0; if (!left.some(x => x[0] === 'Cfg' && x[1] === 'cfg')) L.del('cfgd');
    window.hubRepaint && window.hubRepaint();
    banner();
    weeklyBackup();
  })().catch(e => { if (e.auth) banner(); else { console.warn(e); if (RT < 5 && navigator.onLine) setTimeout(sync, 15e3 * Math.pow(2, RT++)); } }).finally(() => { syncing = null; });   // หลุด/โควตาเต็ม = ลองใหม่เอง 15 วิ 30 วิ 1 นาที …
  return syncing;
}
/* 💾 สำรองไฟล์ข้อมูลในไดรฟ์ของผู้ใช้ สัปดาห์ละครั้ง เก็บ 4 ฉบับล่าสุด (สำเนาอยู่ในไดรฟ์ของเขาเอง) */
let bakBusy = false;
async function weeklyBackup() {
  const dv = L.get('drive', null), last = L.get('bak', '');
  if (bakBusy || !dv || !tok || (last && Date.now() - new Date(last).getTime() < 7 * 864e5)) return;
  bakBusy = true;
  try {
    const q = encodeURIComponent("appProperties has { key='maewkwak' and value='bak' } and trashed=false");
    await g('https://www.googleapis.com/drive/v3/files/' + dv.id + '/copy', { method: 'POST', body: JSON.stringify({ name: 'แมวกวัก - สำรอง ' + today(), appProperties: { maewkwak: 'bak' } }) });
    const list = ((await g('https://www.googleapis.com/drive/v3/files?q=' + q + '&orderBy=createdTime desc&fields=files(id,createdTime)&spaces=drive')).files || []);
    for (const f of list.slice(4)) { try { await g('https://www.googleapis.com/drive/v3/files/' + f.id, { method: 'PATCH', body: JSON.stringify({ trashed: true }) }); } catch (e) {} }
    L.set('bak', new Date().toISOString());
  } catch (e) { console.warn('backup', e); } finally { bakBusy = false; }
}
window.acctPending = () => L.get('dirty', []).length;

let ready = null;
function boot() {
  if (!ready) ready = (async () => { if (tok && L.get('drive', null)) { try { await pullSafe(); await sync(); } catch (e) { if (!e.auth) console.warn(e); } } banner(); })();
  return ready;
}
/** กดรีเฟรช/กลับเข้าแอป: ดึงของจากอีกเครื่อง (ไม่ถี่กว่า 3 วิ) */
let agn = null;
function again() { if (!agn) agn = again_().finally(() => { agn = null; }); return agn; }   // หลายคำขอพร้อมกันใช้การดึงรอบเดียว
async function again_() { if (!tok || !L.get('drive', null) || !ROWS || Date.now() - PULLED < 3e3) return; try { await pullSafe(); } catch (e) { if (!e.auth) console.warn(e); banner(); } }
async function driveConnect() {
  if (/\bLine\//i.test(navigator.userAgent)) { uiAlert('Google ไม่ให้เชื่อมไดรฟ์ในเบราว์เซอร์ของ LINE\nกด ⋯ มุมขวาบน → "เปิดในเบราว์เซอร์อื่น" (Safari/Chrome) แล้วเชื่อมไดรฟ์อีกครั้ง'); return; }
  try {
    const first = !L.get('drive', null);
    const r = await askToken(first);
    saveTok(r);
    const had = !!L.get('drive', null);
    const close = window.MKCat ? MKCat.overlay('rocket', had ? 'ต่อไดรฟ์ของคุณ…' : 'สร้างสมุดเงินในไดรฟ์ของคุณ…', 300) : () => {};   // 🚀
    try { await ensureSheet(); ROWS = null; await pullSafe(); await sync(); } finally { close(); }
    toastA(had ? 'เชื่อมไดรฟ์ต่อแล้ว' : 'เชื่อมไดรฟ์แล้ว เริ่มจดได้เลย');
    setTimeout(() => location.reload(), 600);
  } catch (e) { toastA(e.message); }
}
/* 🔄 ต่อไดรฟ์อัตโนมัติ: แตะครั้งแรกในแอป (หมดอายุแล้ว หรือเหลือไม่ถึง 5 นาที) → ขอ token ใหม่เงียบๆ (เคยอนุญาตแล้ว หน้าต่าง Google วาบแล้วปิดเอง) */
let renewAt = 0;
function autoRenew(e) {
  if (!L.get('drive', null) || /\bLine\//i.test(navigator.userAgent)) return;
  if (tok && tokLeft() > 5 * 60e3) return;
  if (Date.now() - renewAt < 60e3 || !(window.google && google.accounts && google.accounts.oauth2)) return;
  if (e && e.target && e.target.closest && e.target.closest('#acBar, #acIntro, [data-acct]')) return;   // ปุ่มที่ทำเองอยู่แล้ว
  renewAt = Date.now();
  askTokenNow(false).then(r => { saveTok(r); ROWS = null; return pullSafe().then(sync); }).then(() => { banner(); window.dispatchEvent(new Event('mk:drive')); }).catch(() => banner());
}
gisLoad().catch(() => {});   // โหลดไว้ก่อน ให้ปุ่มเชื่อมไดรฟ์เปิดหน้าต่างได้ทันทีในจังหวะที่แตะ
if (L.get('drive', null)) { ['pointerdown', 'keydown'].forEach(t => document.addEventListener(t, autoRenew, true)); }
setInterval(() => { if (tok && tokLeft() < 60e3) { tok = ''; banner(); } }, 30e3);

function toastA(t) { if (typeof window.toast === 'function') { try { window.toast(t); return; } catch (e) {} } uiAlert(t); }
window.acctDriveConnect = driveConnect;

/* แถบเตือนบนสุด */
function banner() {
  if (!L.get('intro', false)) { intro(); return; }
  const dv = L.get('drive', null), dirty = L.get('dirty', []).length;
  let el = document.getElementById('acBar');
  const need = !dv ? 'none' : !tok ? 'expired' : '';
  if (!need) { if (el) el.remove(); return; }
  if (!document.body) return document.addEventListener('DOMContentLoaded', banner, { once: true });
  if (!el) { el = document.createElement('div'); el.id = 'acBar'; el.className = 'ac-bar'; el.setAttribute('role', 'status'); document.body.prepend(el); }
  el.innerHTML = need === 'none'
    ? (dirty ? `<span>⚠ ยังไม่ได้สำรอง ${dirty} รายการ · อยู่ในเครื่องนี้เท่านั้น ลบ LINE/เปลี่ยนเครื่องแล้วหาย</span><button type="button">สำรองลงไดรฟ์</button>`
      : `<span>📝 จดได้เลย · เชื่อมไดรฟ์ไว้สำรองข้อมูล (เก็บในไดรฟ์ของคุณเอง)</span><button type="button">เชื่อมไดรฟ์</button>`)
    : `<span>🔄 แตะที่ไหนก็ได้เพื่อเชื่อมไดรฟ์ต่อ${dirty ? ` · รอส่ง ${dirty} รายการ` : ''}</span><button type="button">เชื่อมต่อ</button>`;
  el.classList.toggle('soft', need === 'expired' || (need === 'none' && !dirty));
  el.querySelector('button').onclick = driveConnect;
}

/* 👋 หน้าแนะนำผู้ใช้ใหม่ (ครั้งแรกหลังเข้าสู่ระบบ) 3 แผ่น แล้วพาไปเชื่อมไดรฟ์ */
const INTRO = [
  ['jod.png?v=261', 'จดเงินง่ายๆ', 'พิมพ์ "120 ข้าวมันไก่" หรือถ่ายสลิป แมวกวักอ่านยอดให้เอง ดูสรุปรายเดือน ตั้งงบ และออมเงินเป็นเป้า'],
  ['jod-cheer.png?v=261', 'หารบิลกับเพื่อน', 'หารค่าข้าว ค่าตีแบด ค่าทริปในกลุ่ม LINE ใครจ่ายแล้ว ใครยังไม่จ่าย แมวกวักจำและทวงให้'],
  ['jod-gold.png?v=261', 'ยืม-คืนเห็นทั้งสองฝั่ง', 'จดยืมกับเพื่อนในแมวกวัก ยอดขึ้นทั้งสองฝั่ง แจ้งคืนและยืนยันได้เอง ไม่ต้องจำ'],
];
function intro() {
  if (document.getElementById('acIntro')) return;
  if (!document.body) return document.addEventListener('DOMContentLoaded', intro, { once: true });
  let i = 0;
  const u = L.get('user', {});
  const d = document.createElement('dialog');
  d.id = 'acIntro'; d.className = 'ac-intro';
  const paint = () => {
    const last = i === INTRO.length;
    d.innerHTML = last
      ? `<div class="ai-in"><img src="jod.png?v=261" alt="" width="132" height="132"><h2>เก็บข้อมูลไว้ที่ไหน?</h2><p>ข้อมูลเงินของคุณเก็บในไดรฟ์ Google ของคุณเอง แมวกวักเห็นเฉพาะไฟล์ที่สร้างให้ ไม่เห็นไฟล์อื่น</p>
        <button type="button" class="ai-go" data-k="drive">เชื่อมไดรฟ์ แล้วเริ่มจด</button><button type="button" class="ai-skip" data-k="later">จดในเครื่องก่อน ค่อยเชื่อมทีหลัง</button>
        <div class="ai-dots">${INTRO.concat([0]).map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div></div>`
      : `<div class="ai-in"><img src="${INTRO[i][0]}" alt="" width="132" height="132"><h2>${i === 0 && u.name ? 'สวัสดี ' + esc(u.name) + ' · ' : ''}${INTRO[i][1]}</h2><p>${INTRO[i][2]}</p>
        <button type="button" class="ai-go" data-k="next">ถัดไป</button><button type="button" class="ai-skip" data-k="end">ข้าม</button>
        <div class="ai-dots">${INTRO.concat([0]).map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div></div>`;
  };
  paint();
  d.addEventListener('click', e => {
    const k = (e.target.closest('[data-k]') || {}).dataset; if (!k) return;
    if (k.k === 'next') { i++; paint(); }
    else if (k.k === 'end') { i = INTRO.length; paint(); }
    else { L.set('intro', true); d.close(); d.remove(); if (k.k === 'drive') driveConnect(); else banner(); }
  });
  let x0 = null;
  d.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  d.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (dx < -50 && i < INTRO.length) { i++; paint(); } else if (dx > 50 && i > 0) { i--; paint(); } });
  d.addEventListener('cancel', e => e.preventDefault());
  document.body.appendChild(d);
  try { d.showModal(); } catch (e) { d.setAttribute('open', ''); }
}
window.acctIntro = () => { L.del('intro'); intro(); };

/* ===================== คำสั่งของหน้า → ข้อมูลในไดรฟ์ ===================== */
const NOT_OWNER = 'ใช้ได้เฉพาะเจ้าของระบบ';
// 📝 จดในเครื่องได้เลยแม้ยังไม่เชื่อมไดรฟ์ (8 ธ.ค. 2569 · เดิมจดไม่ได้) · เชื่อมทีหลัง = ของที่จดไว้ส่งขึ้นไดรฟ์ทั้งหมด (dirty)
const canWrite = () => {};
function put(t, id, v) {
  fresh(); const old = DB[t][id]; baseKeep(t, id, old); DB[t][id] = v;
  if (!saveDB() || !markDirty(t, id)) { if (old === undefined) delete DB[t][id]; else DB[t][id] = old; saveDB(); throw new Error(FULL); }
  sync(); localNudge();
}
function del(t, id) { fresh(); baseKeep(t, id, DB[t][id]); delete DB[t][id]; saveDB(); markDirty(t, id, 1); sync(); localNudge(); }
/* ยังไม่เชื่อมไดรฟ์: อัปเดตแถบ "ยังไม่ได้สำรอง N รายการ" · ครบ 5 รายการชวนเชื่อมหนึ่งครั้ง */
function localNudge() {
  if (L.get('drive', null)) return;
  try { banner(); } catch (e) {}
  const n = L.get('dirty', []).length;
  if (n >= 5 && !L.get('nudged', false) && typeof askOk === 'function') {
    L.set('nudged', true);
    setTimeout(async () => { if (await askOk(`จดไปแล้ว ${n} รายการ เก็บไว้ในเครื่องนี้เท่านั้น\nถ้าลบ LINE หรือเปลี่ยนเครื่อง ข้อมูลจะหาย\n\nเชื่อมไดรฟ์ Google ของคุณเพื่อสำรองไหม?`, { ok: 'เชื่อมไดรฟ์', cancel: 'ไว้ทีหลัง' })) driveConnect(); }, 800);
  }
}
const list = t => Object.values(DB[t]);
function moneyNorm(t, cur) {
  const now = stamp(), m = cur ? Object.assign({}, cur) : { id: t.id || rid(), type: 'out', amount: '0', created: now, file: null };
  ['date', 'cat', 'note', 'pay'].forEach(k => { if (t[k] !== undefined) m[k] = String(t[k]).trim().slice(0, 300); });
  if (t.type !== undefined) m.type = t.type === 'in' ? 'in' : t.type === 'tr' ? 'tr' : 'out';
  if (t.amount !== undefined) { const a = Number(String(t.amount).replace(/[,\s]/g, '')); if (!(a >= 0)) throw new Error('จำนวนเงินไม่ถูกต้อง'); m.amount = String(Math.round(a * 100) / 100); }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(m.date || ''))) m.date = today();
  m.updated = now;
  return m;
}
function cfgGet() { const c = DB.Cfg.cfg || {}; return { budgets: c.budgets || {}, recur: c.recur || [], pp: c.pp || '', goals: c.goals || [], wallets: c.wallets || [], wdef: c.wdef || '' }; }
/* 🛡 เหมือน moneyCfgKeep_/moneyGoalsMerge_ ใน Money.gs (แก้ให้เหมือนกัน) */
function cfgKeep(oldR, newR) { const o = {}; (oldR || []).forEach(r => { o[r.id] = r; }); const later = (a, b) => !!a && (String(a).charAt(0) === 'w') === (String(b || '').charAt(0) === 'w') && String(a).length === String(b || a).length && String(a) > String(b || ''); (newR || []).forEach(r => { const q = o[r.id]; if (!q || (q.freq || 'm') !== (r.freq || 'm')) return; if (later(q.last, r.last)) r.last = String(q.last); if (later(q.nag, r.nag)) r.nag = String(q.nag); }); }
function goalsMerge(oldG, inG, outG) {
  const o = {}; (oldG || []).forEach(x => { o[x.id] = x; });
  outG.forEach(x => { const src = inG.find(y => String(y.id) === x.id), q = o[x.id]; if (!q || !src || src._b === undefined || src._b === null) return;
    x.saved = Math.max(0, Math.round(((Number(q.saved) || 0) + (Number(src.saved) || 0) - (Number(src._b) || 0)) * 100) / 100);
    x.log = (q.log || []).concat(x.log.slice(Math.min(Math.max(0, Number(src._bl) || 0), x.log.length))).slice(-60); });
}
/* 👛 กระเป๋าเงิน (เหมือน moneyWalletsNorm_ ใน Money.gs) */
function walletsNorm(ws) { return (Array.isArray(ws) ? ws : []).slice(0, 12).map(w => ({ id: String(w.id || rid().slice(0, 10)), name: String(w.name || '').trim().slice(0, 30), kind: ['cash', 'bank', 'card', 'ewallet'].indexOf(w.kind) > -1 ? w.kind : 'cash', open: Math.round((Number(w.open) || 0) * 100) / 100, cut: Math.min(31, Math.max(0, Number(w.cut) || 0)), due: Math.min(31, Math.max(0, Number(w.due) || 0)), off: !!w.off })).filter(w => w.name); }
function cfgSet(p) {
  const c = cfgGet();
  const old = JSON.parse(JSON.stringify({ recur: c.recur || [], goals: c.goals || [] }));
  if (p.budgets) { const b = {}; Object.keys(p.budgets).forEach(k => { const v = Number(String(p.budgets[k]).replace(/[,\s]/g, '')); if (k && v > 0) b[String(k).slice(0, 40)] = Math.round(v); }); c.budgets = b; }
  if (p.recur) c.recur = p.recur.slice(0, 50).map(r => ({ id: String(r.id || rid().slice(0, 12)), note: String(r.note || '').trim().slice(0, 80), cat: String(r.cat || '').slice(0, 40),
    amount: Math.max(0, Number(String(r.amount).replace(/[,\s]/g, '')) || 0), day: Math.min(31, Math.max(1, Number(r.day) || 1)), type: r.type === 'in' ? 'in' : 'out', vary: !!r.vary, auto: !!r.auto && !r.vary, last: String(r.last || ''), nag: String(r.nag || ''), freq: ['w', 'y'].indexOf(r.freq) > -1 ? r.freq : 'm', wd: Math.min(6, Math.max(0, Number(r.wd) || 0)), mon: Math.min(12, Math.max(1, Number(r.mon) || 1)), until: /^\d{4}-\d{2}-\d{2}$/.test(String(r.until || '')) ? String(r.until) : '' })).filter(r => r.note && (r.amount || r.vary));
  if (p.goals) c.goals = p.goals.slice(0, 20).map(x => ({ id: String(x.id || rid().slice(0, 12)), name: String(x.name || '').trim().slice(0, 60), target: Math.max(0, Number(x.target) || 0), saved: Math.max(0, Number(x.saved) || 0),
    by: /^\d{4}-\d{2}$/.test(String(x.by || '')) ? String(x.by) : '', log: (Array.isArray(x.log) ? x.log : []).slice(-60).map(y => ({ d: String(y.d || '').slice(0, 10), a: Number(y.a) || 0 })) })).filter(x => x.name && x.target);
  if (p.goals) goalsMerge(old.goals, p.goals, c.goals);
  if (p.wallets) {
    const was = c.wallets || [], ren = {}; c.wallets = walletsNorm(p.wallets);
    was.forEach(o => { const n = c.wallets.find(w => w.id === o.id); if (n && n.name && n.name !== o.name) ren[o.name] = n.name; });
    if (Object.keys(ren).length) list('Money').forEach(m => { const tr = m.type === 'tr' && ren[m.cat]; if (ren[m.pay] || tr) put('Money', m.id, Object.assign({}, m, { pay: ren[m.pay] || m.pay, cat: tr ? ren[m.cat] : m.cat, updated: stamp() })); });   // ✏️ เปลี่ยนชื่อกระเป๋า = รายการเดิมย้ายตาม
  }
  if (p.wdef !== undefined) c.wdef = String(p.wdef || '').slice(0, 30);
  if (p.recur) cfgKeep(old.recur, c.recur);
  {   // หน้าเปิดค้าง: รวมกับที่อีกเครื่องแก้ไปแล้ว (เทียบกับค่าที่หน้านี้เห็น)
    const s = SEEN.cfg, now = cfgGet(), mine = Object.assign({}, c), ks = ['budgets', 'recur', 'goals', 'wallets'].filter(k => p[k]);
    if (s) ks.forEach(k => { if (same(s[k], now[k])) return; const g = {}; if (k === 'goals') c.goals.forEach(x => { g[x.id] = x; }); c[k] = cfgMerge(s, now, mine, [k])[k]; if (k === 'goals') c.goals = c.goals.map(x => (g[x.id] && (now.goals || []).some(y => y.id === x.id) ? Object.assign({}, x, { saved: g[x.id].saved, log: g[x.id].log }) : x)); });
    SEEN.cfg = Object.assign({}, s || now, ...ks.map(k => ({ [k]: k === 'budgets' ? mine[k] : c[k] })));
  }
  if (p.pp !== undefined) { const d = String(p.pp || '').replace(/\D/g, ''); if (d && !/^(0\d{9}|\d{13}|\d{15})$/.test(d)) throw new Error('พร้อมเพย์ต้องเป็นเบอร์ 10 หลัก หรือเลข 13/15 หลัก'); c.pp = d; }
  L.set('cfgd', [...new Set((L.get('cfgd', null) || []).concat(['budgets', 'recur', 'goals', 'wallets', 'wdef', 'pp'].filter(k => p[k] !== undefined)))]);
  put('Cfg', 'cfg', c);
  return c;
}
/* 📎 สลิปค้างกัน → โฟลเดอร์ "แมวกวัก - สลิป" ในไดรฟ์ของผู้ใช้เอง */
async function slipFolder() {
  const c = L.get('slipdir', '');
  if (c) return c;
  const q = encodeURIComponent("appProperties has { key='maewkwak' and value='slips' } and trashed=false");
  const f = ((await g('https://www.googleapis.com/drive/v3/files?q=' + q + '&fields=files(id)&spaces=drive')).files || [])[0];
  const id = f ? f.id : (await g('https://www.googleapis.com/drive/v3/files?fields=id', { method: 'POST', body: JSON.stringify({ name: 'แมวกวัก - สลิป', mimeType: 'application/vnd.google-apps.folder', appProperties: { maewkwak: 'slips' } }) })).id;
  L.set('slipdir', id);
  return id;
}
async function slipUp(p) {
  const mime = String(p.mime || 'image/jpeg');
  if (!/^(image\/|application\/pdf)/.test(mime)) throw new Error('รองรับเฉพาะรูปและ PDF');
  const date = /^\d{4}-\d{2}-\d{2}$/.test(String(p.date || '')) ? String(p.date) : today();
  const name = [date, 'คืนเงิน', String(p.label || '').replace(/[\\/:*?"<>|#]/g, ' ').slice(0, 40).trim()].join('_') + (mime === 'application/pdf' ? '.pdf' : '.jpg');
  const up = async dir => {
    const bin = Uint8Array.from(atob(String(p.data || '')), ch => ch.charCodeAt(0));
    const fd = new FormData();
    fd.append('metadata', new Blob([JSON.stringify({ name, parents: [dir] })], { type: 'application/json' }));
    fd.append('file', new Blob([bin], { type: mime }));
    return g('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,webViewLink', { method: 'POST', body: fd });
  };
  let r;
  try { r = await up(await slipFolder()); } catch (e) { if (e.auth) throw e; L.del('slipdir'); r = await up(await slipFolder()); }
  return { id: r.id, url: r.webViewLink || 'https://drive.google.com/file/d/' + r.id + '/view', mime, thumb: String(p.thumb || '').slice(0, 12000) };
}
const VID = id => /^[A-Za-z0-9]{8,64}$/.test(String(id || ''));
async function handle(b) {
  fresh();
  const a = String(b.action || '');
  if (/^(money_list|money_cfg|owe_list|vault_list)$/.test(a)) { await boot(); await again(); fresh(); setTimeout(() => window.hubLoaded && window.hubLoaded(a), 0); }
  switch (a) {
    case 'money_list': seeAll('Money'); return { items: list('Money') };
    case 'app_bills': return remote(b);
    case 'feedback': case 'feedback_mine': return remote(b);   // 💬 แจ้งปัญหา / เสนอแนะ (หลังบ้าน Admin.gs)
    case 'money_save': { canWrite(); const id = b.item && b.item.id; const m = onSeen('Money', id || '', moneyNorm(b.item || {}, id && DB.Money[id])); put('Money', m.id, m); SEEN.Money[m.id] = m; return { item: m }; }
    case 'money_delete': canWrite(); del('Money', String(b.id)); return {};
    case 'money_recat': {   // 🗂 ย้ายหมวดหลายรายการ (ชุดเดียวกับ moneyRecat_ หลังบ้านเจ้าของ)
      canWrite(); let n = 0;
      (Array.isArray(b.changes) ? b.changes : []).slice(0, 5000).forEach(c => { const m = c && DB.Money[String(c.id)]; const cat = String((c && c.cat) || '').trim().slice(0, 40); if (m && m.cat !== cat) { DB.Money[m.id] = Object.assign({}, m, { cat: cat, updated: stamp() }); markDirty('Money', m.id); n++; } });
      if (n) { saveDB(); sync(); }
      const cfg = (b.budgets || b.recur) ? cfgSet({ budgets: b.budgets, recur: b.recur }) : null;
      return Object.assign({ n: n }, cfg || {});
    }
    case 'money_cfg': return SEEN.cfg = cfgGet();
    case 'money_cfg_set': canWrite(); return cfgSet(b);
    case 'owe_list': seeAll('Owe'); return { docs: list('Owe') };
    case 'owe_save': {
      canWrite();
      const out = [].concat(b.docs || []).map(d => {
        if (!d || !/^(debt|split|tpl|person)$/.test(d.kind)) throw new Error('ข้อมูลไม่ถูกต้อง');   // person = ชื่อที่ผูกกับเพื่อน
        const id = VID(d.id) ? String(d.id) : rid(), doc = onSeen('Owe', id, Object.assign({}, d, { id }));
        doc.updated = stamp();
        if (JSON.stringify(doc).length > 45000) throw new Error('ข้อมูลยาวเกินไป');
        put('Owe', doc.id, doc); return doc;
      });
      return { docs: out };
    }
    case 'owe_delete': canWrite(); [].concat(b.ids || []).forEach(id => del('Owe', String(id))); return {};
    case 'vault_list': { const v = DB.Cfg.vault || {}; return { salt: v.salt || '', check: v.check || '', items: list('Vault') }; }
    case 'vault_init': canWrite(); if ((DB.Cfg.vault || {}).salt) throw new Error('ตั้งรหัสหลักไว้แล้ว'); put('Cfg', 'vault', { salt: String(b.salt), check: String(b.check) }); return {};
    case 'vault_save': { canWrite(); const it = b.item || {}; if (!VID(it.id) || !it.iv || !it.ct) throw new Error('ข้อมูลไม่ถูกต้อง'); put('Vault', it.id, { id: it.id, iv: it.iv, ct: it.ct, updated: stamp() }); return {}; }
    case 'vault_save_many': { canWrite(); const items = b.items || []; items.forEach(it => { if (!VID(it.id) || !it.iv || !it.ct) throw new Error('ข้อมูลไม่ถูกต้อง'); put('Vault', it.id, { id: it.id, iv: it.iv, ct: it.ct, updated: stamp() }); }); return { saved: items.length }; }
    case 'vault_delete': canWrite(); del('Vault', String(b.id)); return {};
    case 'vault_reset': { canWrite(); const ids = Object.keys(DB.Vault); ids.forEach(id => del('Vault', id)); del('Cfg', 'vault'); return { removed: ids.length }; }
    case 'money_snap': {
      canWrite();
      const r = await remote({ action: 'app_snap', type: b.type, data: b.data, mime: b.mime, files: b.files ? b.files.map(f => ({ data: f.data, mime: f.mime })) : undefined });
      const t = b.item || {}, x = r.read || {};
      const m = moneyNorm({ id: t.id, type: b.type === 'in' ? 'in' : 'out', date: t.date || x.date || today(), amount: t.amount !== undefined && t.amount !== null && t.amount !== '' ? t.amount : (x.amount || 0),
        note: t.note || x.note || (b.type === 'in' ? 'รายรับ' : 'รายจ่าย'), cat: t.cat || x.cat || '', pay: t.pay || x.pay || '' });
      put('Money', m.id, m);
      return { item: m, ocr: r.ocr || {}, parts: r.parts || [] };
    }
    case 'money_flink': {
      const d = DB.Owe[String(b.id)];
      if (!d || d.kind !== 'debt') throw new Error('ไม่พบรายการนี้');
      if (d.gbill || d.splitId) throw new Error('รายการนี้มาจากบิลหาร เพื่อนเห็นในบิลอยู่แล้ว');   // กันยอดซ้ำ 2 ที่
      if (d.status === 'forgiven') throw new Error('รายการนี้ไม่ทวงแล้ว');
      const S = v => Math.round(Number(String(v || '').replace(/[,\s฿]/g, '')) * 100) || 0;
      const paid = (d.payments || []).map(x => ({ amtS: S(x.amount), at: x.date || '' })).filter(x => x.amtS > 0);
      if (S(d.amount) - paid.reduce((a, x) => a + x.amtS, 0) <= 0) throw new Error('รายการนี้คืนครบแล้ว');
      const r = await remote({ action: 'money_fr', op: 'share', with: b.with, notify: b.notify !== false, delOwe: false, items: [{ src: { id: d.id, doc: d }, dir: d.dir === 'me' ? 'me' : 'they', amtS: S(d.amount), title: d.title || '', date: d.date || '', due: d.due || '', paid }] });   // ทางเดียวกับ "ส่งให้เพื่อน" = ยอดที่คืนแล้วติดไปด้วย
      if (!(r.shared || []).length) throw new Error(r.msg || 'ส่งไม่สำเร็จ');
      del('Owe', d.id);
      return { fr: r.fr, msg: 'ลิงก์กับเพื่อนแล้ว', docs: list('Owe') };
    }
    case 'money_fr': {   // 🔗 ส่ง/ดึงกลับรายการเดิม: ตรงกลางผ่านหลังบ้าน แต่ลบ/กู้เอกสารในไดรฟ์ของผู้ใช้ที่เครื่องนี้
      if (b.op === 'share') {
        const r = await remote(Object.assign({}, b, { delOwe: false }));
        (r.shared || []).forEach(x => del('Owe', x.srcId));
        return Object.assign(r, { docs: list('Owe') });
      }
      if (b.op === 'unshare') {
        const r = await remote(b);
        (r.restore || []).forEach(d => put('Owe', d.id, d));
        return Object.assign(r, { docs: list('Owe') });
      }
      return remote(b);
    }
    case 'ai_read': case 'ai_voice': return remote(b);
    case 'money_gpools': return remote(b);
    case 'money_gacha': return remote(Object.assign({}, b, { action: 'app_gacha' }));   // 🎁 กิจกรรม: การ์ด/ภารกิจของบัญชีนี้ (หลังบ้าน Gacha.gs)
    case 'owe_slip': canWrite(); return { file: await slipUp(b) };
    default: throw new Error(NOT_OWNER);
  }
}

/* ดักคำขอของหน้าที่ส่งไปหลังบ้าน */
const below = window.fetch;
window.fetch = function (input, init) {
  const url = typeof input === 'string' ? input : input && input.url;
  if (!url || url.indexOf(API) !== 0 || !init || typeof init.body !== 'string') return below.apply(this, arguments);
  let b;
  try { b = JSON.parse(init.body); } catch (e) { return below.apply(this, arguments); }
  const reply = o => new Response(JSON.stringify(o), { status: 200, headers: { 'Content-Type': 'application/json' } });
  const cut = init.signal ? new Promise((_, no) => { const f = () => no(Object.assign(new Error('AbortError'), { name: 'AbortError' })); if (init.signal.aborted) f(); else init.signal.addEventListener('abort', f, { once: true }); }) : null;
  const run = handle(b).then(o => reply(Object.assign({ ok: true }, o))).catch(e => reply({ ok: false, error: String(e.message || e) }));
  return cut ? Promise.race([run, cut]) : run;
};
window.addEventListener('online', () => sync());
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') sync(); });
boot();
})();
