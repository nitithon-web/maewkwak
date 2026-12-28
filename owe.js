/* แมวกวัก — 🤝 ค้างกัน: ให้ยืม / ยืมเขา / หารกัน (เท่ากัน · ระบุเอง · ตามเมนู · ทริปหลายบิล) + ทยอยคืน
 * ใช้ตัวช่วยจาก money.js: $, api, baht, esc, uid, today, toast, showStatus, items, upsert, guessCat, prepare
 * หลักบัญชี: ให้ยืม/รับคืน ไม่นับเป็นรายจ่าย/รายรับ · หารกัน = จดรายจ่ายเฉพาะส่วนของเรา · "ไม่ทวงแล้ว" = ย้ายยอดที่เหลือไปเป็นรายจ่าย
 */
const ME = 'ฉัน';   // ค่าภายใน (ห้ามเปลี่ยน) ชื่อที่แสดงตั้งได้ที่ myName()
const myName = () => { try { return (localStorage.getItem('myName') || '').trim(); } catch (e) { return ''; } };
const who = p => p === ME ? (myName() || ME) : p === '__pool' ? '🏦 กองกลาง' : p;   // ชื่อที่แสดงในหน้าจอ
const whoMsg = p => p === ME ? (myName() || 'ผม') : p === '__pool' ? 'กองกลาง' : p;   // ชื่อในข้อความที่ส่งเพื่อน
let owe = LS.get('owe', []);
let oweLoaded = false;

/* ---------- เงินเป็นสตางค์ (กันเศษทศนิยมเพี้ยน) ---------- */
let FRD = LS.get('frData', null);   // 👥 เพื่อนในแมวกวัก (ประกาศก่อน renderOwe ถูกเรียก)
const toS = v => Math.round(Number(String(v ?? '').replace(/[๐-๙]/g, d => '๐๑๒๓๔๕๖๗๘๙'.indexOf(d)).replace(/[,\s฿]|บาท/g, '')) * 100) || 0;
const fromS = s => s / 100;
const bahtS = s => baht(fromS(s));

const debts = () => owe.filter(d => d.kind === 'debt');
const splits = () => owe.filter(d => d.kind === 'split');
const paidS = d => (d.payments || []).reduce((s, p) => s + toS(p.amount), 0);
const leftS = d => d.status === 'forgiven' || d.status === 'void' ? 0 : Math.max(0, toS(d.amount) - paidS(d));   // void = บิลกลุ่มถูกลบ เก็บเป็นประวัติ
const isOpen = d => d.status !== 'forgiven' && d.status !== 'void' && leftS(d) > 0;
const peopleAll = () => [...new Set(owe.flatMap(d => d.kind === 'debt' ? [d.person] : (d.people || [])).filter(p => p && p !== ME))].sort((a, b) => a.localeCompare(b, 'th'));
const initial = n => (String(n || '?').trim().replace(/^[เแโใไ]/, '') || '?').charAt(0);
const fmtD = s => s ? new Date(s + 'T00:00:00').toLocaleDateString('th-TH', { day: 'numeric', month: 'short' }) : '';

async function syncOwe() {
  if (!cfg.key) return;
  // ⚡ v259 ขอเพื่อนพร้อมกัน (เดิมรอ owe_list เสร็จก่อน = ช้าเป็นสองเท่า) แต่ใส่ผลหลัง owe_list เสมอ กันของเก่าทับของใหม่
  const fr = $('#owFr') ? api('money_fr', { op: 'friends' }).then(r => ({ r }), e => ({ e })) : null;
  try {
    owe = (await api('owe_list')).docs; LS.set('owe', owe); oweLoaded = true; rerender();
    if (fr) { const x = await fr; if (x.r) frSet(x.r); else if (!/LINE ของคุณ/.test(x.e.message)) console.warn(x.e); }
  }
  catch (e) { showStatus('ดึงข้อมูลค้างกันไม่สำเร็จ: ' + e.message); }
}
function putLocal(docs) { docs.forEach(d => { const i = owe.findIndex(x => x.id === d.id); if (i > -1) owe[i] = d; else owe.push(d); }); LS.set('owe', owe); }
async function saveDocs(docs) {
  putLocal(docs); rerender();
  try { const r = await api('owe_save', { docs }); putLocal(r.docs); }
  catch (e) { showStatus('บันทึกไม่สำเร็จ: ' + e.message); }
}
async function delDocs(ids) {
  owe = owe.filter(d => !ids.includes(d.id)); LS.set('owe', owe); rerender();
  try { await api('owe_delete', { ids }); } catch (e) { showStatus('ลบไม่สำเร็จ: ' + e.message); }
}
/* รายจ่ายในหน้าเงิน (ส่วนของเราในบิลหาร / ยอดที่ไม่ทวงแล้ว) */
function rerender() { if ($('#vOwe') && view === 'owe') renderOwe(); if ($('#spList')) renderSplits(); }
async function moneyPut(id, data) {
  const m = { id: id || uid(), type: 'out', pay: '', ...data };
  upsert(m);
  try { const r = await api('money_save', { item: m }); upsert(r.item); } catch (e) { showStatus('จดรายจ่ายไม่สำเร็จ: ' + e.message); }
  return m.id;
}
async function moneyDel(id) {
  if (!id) return;
  items = items.filter(x => x.id !== id); LS.set('money', items);
  try { await api('money_delete', { id }); } catch (e) {}
}

/* ---------- 💳 QR พร้อมเพย์ (แนบในข้อความทวง) · เลขเก็บที่หลังบ้าน (MONEY_CFG) + เครื่องนี้ ไม่อยู่ใน repo ---------- */
const ppId = () => String(LS.get('ppId', '') || '');
const ppMask = d => d.length === 10 ? d.slice(0, 3) + '-xxx-' + d.slice(6) : 'xxxx' + d.slice(-4);
function ppPayload(id, amountS) {
  const f = (t, v) => t + String(v.length).padStart(2, '0') + v;
  const acc = id.length === 10 ? f('01', '0066' + id.slice(1)) : id.length === 13 ? f('02', id) : f('03', id);
  let s = f('00', '01') + f('01', amountS ? '12' : '11') + f('29', f('00', 'A000000677010111') + acc) + f('58', 'TH') + f('53', '764') +
    (amountS ? f('54', (amountS / 100).toFixed(2)) : '') + '6304';
  let crc = 0xFFFF;
  for (let i = 0; i < s.length; i++) { crc ^= s.charCodeAt(i) << 8; for (let j = 0; j < 8; j++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xFFFF : (crc << 1) & 0xFFFF; }
  return s + crc.toString(16).toUpperCase().padStart(4, '0');
}
function ppCanvas(id, amountS) {
  const q = qrcode(0, 'M'); q.addData(ppPayload(id, amountS)); q.make();
  const n = q.getModuleCount(), cell = 8, pad = 4 * cell, W = n * cell + pad * 2, H = W + 64;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#0b2c5f';
  for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) g.fillRect(pad + k * cell, pad + r * cell, cell, cell);
  g.fillStyle = '#0b2c5f'; g.textAlign = 'center';
  g.font = 'bold 26px sans-serif'; g.fillText(amountS ? 'พร้อมเพย์ ' + fromS(amountS).toLocaleString('th-TH', { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + ' บาท' : 'พร้อมเพย์', W / 2, W + 18);
  g.font = '18px sans-serif'; g.fillStyle = '#555'; g.fillText(ppMask(id), W / 2, W + 46);
  return c;
}
async function ppSet() {
  const v = (await askText('เบอร์พร้อมเพย์ของคุณ (10 หลัก) หรือเลข 13 หลักที่ผูกพร้อมเพย์\nเก็บในระบบหลังบ้านของคุณ ใช้ทำ QR ให้เพื่อนสแกนโอน · เว้นว่าง = ลบ', ppId()));
  if (v === null) return false;
  const d = v.replace(/\D/g, '');
  if (d && !/^(0\d{9}|\d{13}|\d{15})$/.test(d)) { uiAlert('ต้องเป็นเบอร์ 10 หลัก หรือเลข 13 หลักครับ'); return false; }
  LS.set('ppId', d);
  try { await api('money_cfg_set', { pp: d }); } catch (e) { showStatus('บันทึกพร้อมเพย์ไม่สำเร็จ: ' + e.message); }
  return true;
}
/* แก้เบอร์ = หน้า ตั้งค่า → การรับ-จ่ายเงิน ที่เดียว (ชุดเดียวกับเว็บกลุ่ม) */
function ppEdit(box, amountS, label) {
  if (!window.hubSettings) { ppSet().then(ok => { if (ok) ppBox(box, amountS, label); }); return; }
  document.addEventListener('mk:pp', () => { if (box.isConnected) ppBox(box, amountS, label); }, { once: true });
  window.hubSettings('pay');
}
/** กล่อง QR ใต้ข้อความทวง / สรุปบิล · amountS = 0 → QR ไม่ระบุยอด */
function ppBox(box, amountS, label) {
  if (!box) return;
  const id = ppId();
  if (!id) {
    box.innerHTML = `<button type="button" class="link-btn pp-set">💳 ตั้งเบอร์พร้อมเพย์ เพื่อแนบ QR ให้เพื่อนสแกนโอน</button>`;
    box.querySelector('.pp-set').onclick = () => ppEdit(box, amountS, label);
    return;
  }
  let c;
  try { c = ppCanvas(id, amountS); } catch (e) { box.innerHTML = ''; return; }
  box.innerHTML = `<div class="pp-row"><img alt="QR พร้อมเพย์" class="pp-img"><div class="pp-side"><b>💳 QR พร้อมเพย์</b><small>${amountS ? 'ยอด ' + bahtS(amountS) + ' · ' : ''}${esc(ppMask(id))}</small>
    <button type="button" class="mini pp-share">📤 ส่งรูป QR</button><button type="button" class="link-btn pp-chg">เปลี่ยนเบอร์</button></div></div>`;
  box.querySelector('.pp-img').src = c.toDataURL('image/png');
  box.querySelector('.pp-chg').onclick = () => ppEdit(box, amountS, label);
  box.querySelector('.pp-share').onclick = () => c.toBlob(async b => {
    const name = `promptpay-${label || 'qr'}${amountS ? '-' + fromS(amountS) : ''}.png`.replace(/[\\/:*?"<>|\s]+/g, '-');
    const file = new File([b], name, { type: 'image/png' });
    try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file] }); return; } } catch (e) { if (e.name === 'AbortError') return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }, 'image/png');
}
if (!ppId() && !LS.get('ppChecked', false) && typeof cfg !== 'undefined' && cfg.key) api('money_cfg').then(r => { LS.set('ppChecked', true); if (r.pp) LS.set('ppId', r.pp); }).catch(() => {});

/* ---------- ภาพรวม ---------- */
/* 🕰 ค้างนาน: เพื่อนค้างเราเกิน OLD_DAYS วันโดยไม่มีวันนัด = ป้ายบนการ์ด + แถวต้องจัดการในหน้าเงิน (ไม่ส่ง LINE · เจ้าของตัดสิน 14 ธ.ค. 2569) */
const OLD_DAYS = 30;
const oldDays = s => s ? Math.floor((new Date(today() + 'T00:00:00') - new Date(String(s).slice(0, 10) + 'T00:00:00')) / 864e5) : 0;
function byPerson() {
  const map = {};
  debts().forEach(d => {
    const p = map[d.person] = map[d.person] || { name: d.person, they: 0, me: 0, all: [], open: [], total: 0, paid: 0, due: '' };
    p.all.push(d);
    if (isOpen(d)) {
      p.open.push(d);
      p[d.dir] += leftS(d);
      p.total += toS(d.amount); p.paid += paidS(d);
      if (d.due && (!p.due || d.due < p.due)) p.due = d.due;
      if (d.dir === 'they' && !d.due && d.date && (!p.old || d.date < p.old)) p.old = d.date;   // 🕰 เพื่อนค้างโดยไม่มีวันนัด · วันที่เก่าสุด
    }
  });
  return Object.values(map);
}

/* 🔗 เชื่อมชื่อในค้างกันกับเพื่อนในแมวกวัก (เอกสาร kind:'person' {name, uid, fname}) · การ์ดเดียวรวมรายการส่วนตัว + ที่เห็นทั้งสองฝั่ง */
const persons = () => owe.filter(d => d.kind === 'person');
const nk = t => String(t || '').toLowerCase().replace(/\s+/g, '');
const aliasOf = name => persons().find(a => nk(a.name) === nk(name)) || null;
const frOf = uid => FRD ? FRD.debts.filter(x => x.with.uid === uid) : [];
function frMerge(ps) {
  const used = new Set();
  persons().forEach(a => {
    if (used.has(a.uid)) return; used.add(a.uid);
    const list = frOf(a.uid).filter(x => x.status === 'open');
    let p = ps.find(x => nk(x.name) === nk(a.name));
    if (!p) { if (!list.length) return; p = { name: a.name, they: 0, me: 0, all: [], open: [], total: 0, paid: 0, due: '' }; ps.push(p); }
    p.fr = list;
    list.forEach(x => { p[x.dir] += x.leftS; p.total += x.amtS; p.paid += x.paidS; if (x.due && (!p.due || x.due < p.due)) p.due = x.due; });
  });
  ps.forEach(p => { p.fr = p.fr || []; p.alias = aliasOf(p.name); });
  return ps;
}
function renderOwe() {
  const ps = frMerge(byPerson());
  /* ⚖️ v221 ยอดบนสุด = หักลบรายคนแล้ว (อ๊อกค้างเรา 1,049 เราค้างอ๊อก 500.50 → อ๊อกค้างเรา 548.50 ช่องเดียว) + ชื่อคนที่มียอดใต้ตัวเลข ไม่มียอด = ไม่ขึ้น */
  const fo = frOpen(), nets = ps.map(p => ({ n: p.name, v: p.they - p.me })).concat(fo.list.filter(x => !(x.ack === false && !x.byMe)).map(x => ({ n: x.with.name, v: x.dir === 'they' ? x.leftS : -x.leftS })));   // ยังไม่ยืนยัน = อยู่ในกล่องยืนยัน ไม่นับในยอดบน
  const by = {}; nets.forEach(x => { by[x.n] = (by[x.n] || 0) + x.v; });
  const pos = Object.keys(by).filter(k => by[k] > 0).sort((a, b) => by[b] - by[a]), neg = Object.keys(by).filter(k => by[k] < 0).sort((a, b) => by[a] - by[b]);
  const T = pos.reduce((s, k) => s + by[k], 0), M = -neg.reduce((s, k) => s + by[k], 0);
  $('#owThey').textContent = bahtS(T);
  $('#owMe').textContent = bahtS(M);
  $('#owThey').classList.toggle('zero', !T); $('#owMe').classList.toggle('zero', !M);
  const who = (id, ks) => { const box = $(id).parentElement; let w = box.querySelector('.ow-who'); if (!w) { w = document.createElement('span'); w.className = 'ow-who'; box.appendChild(w); }
    w.innerHTML = ks.slice(0, 3).map(k => `<span>${esc(k)} <b>${bahtS(Math.abs(by[k]))}</b></span>`).join('') + (ks.length > 3 ? `<span>+ อีก ${ks.length - 3} คน</span>` : ''); w.hidden = !ks.length; };
  who('#owThey', pos); who('#owMe', neg);
  $('#owPeople').innerHTML = peopleAll().map(p => `<option value="${esc(p)}">`).join('');
  renderInbox(); renderAuto();
  const open = ps.filter(p => p.open.length || p.fr.length).sort((a, b) => (b.they + b.me) - (a.they + a.me));
  const closed = ps.filter(p => !p.open.length && !p.fr.length);
  const box = $('#owList');
  if (!open.length && fo.list.length) box.innerHTML = '';   // มียอดกับเพื่อน (อยู่กล่องเพื่อน/กล่องยืนยัน) = ไม่ขึ้น "ยังไม่มีใครค้างกัน"
  else if (!open.length) {
    const E = window.MKScene;
    box.innerHTML = debts().length
      ? (E ? E.empty('owe', 'ไม่มีใครค้างแล้ว', 'เคลียร์ครบทุกคน เก่งมาก 🎉') : '<p class="empty">ไม่มีใครค้างแล้ว 🎉</p>')
      : (E ? E.empty('owe', 'ยังไม่มีใครค้างกัน', 'แตะ ให้ยืม หรือ ยืมเขา ด้านบนเพื่อเริ่มจด<br>หารบิลกับเพื่อนอยู่ที่ปุ่ม หารบิล ด้านบน') : '<p class="empty">ยังไม่มีรายการ<br>แตะ 💸 ให้ยืม · 🙏 ยืมเขา ด้านบนเพื่อเริ่มจด</p>');
  } else box.innerHTML = '';
  open.forEach(p => box.appendChild(personCard(p)));
  $('#owClosed').hidden = !closed.length;
  $('#owClosed summary').textContent = `▾ ปิดบัญชีแล้ว ${closed.length} คน`;
  $('#owClosedList').innerHTML = '';
  closed.forEach(p => $('#owClosedList').appendChild(personCard(p, true)));
  const hint = $('#owSplitHint'); if (hint) hint.hidden = !splits().length;
  renderFr();
}

/** 📨 v221 หน้ายืนยันยอดค้าง: เพื่อนส่งรายการมาให้ยืนยัน = กล่องเด่นบนสุด (ถูกต้อง / ไม่ใช่ของฉัน / ถูกต้องทั้งหมด) · ไม่มี = หาย */
function renderAuto() {   // ✅ แมวตรวจสลิปแล้วปิดยอดให้ (7 วัน) · กดรับทราบ = ซ่อนในเครื่องนี้
  let box = $('#owAuto'); const L = $('#owList'); if (!L) return;
  if (!box) { box = document.createElement('div'); box.id = 'owAuto'; L.before(box); }
  const seen = LS.get('owAutoSeen', []) || [], list = frAutos(FRD).filter(o => !seen.includes(o.p.id));
  box.hidden = !list.length;
  box.innerHTML = list.length ? `<section class="ow-inbox ow-auto"><b>✅ แมวตรวจสลิปแล้ว ปิดยอดให้</b>${list.map(o => `<div class="ow-ib-r" style="flex-wrap:wrap;justify-content:flex-end"><div class="grow" style="flex-basis:100%"><b>${esc(o.x.with.name)} คืน ${bahtS(o.p.amtS)}</b><div class="meta">${esc([o.x.title, fmtD(o.p.at)].filter(Boolean).join(' · '))}</div></div><button type="button" class="mini" data-fslip="${esc(o.x.id)}:${esc(o.p.id)}">🧾 ดูสลิป</button><button type="button" class="mini" data-au="no:${esc(o.x.id)}:${esc(o.p.id)}">ยังไม่ได้รับ</button><button type="button" class="mini pri" data-au="ok:${esc(o.x.id)}:${esc(o.p.id)}">รับทราบ</button></div>`).join('')}</section>` : '';
  box.querySelectorAll('[data-au]').forEach(b => b.onclick = async () => {
    const [k, id, pid] = b.dataset.au.split(':'), o = list.find(q => q.p.id === pid);
    if (k === 'ok') { LS.set('owAutoSeen', seen.concat(pid).slice(-60)); return renderAuto(); }
    if (await askOk('แจ้ง ' + o.x.with.name + ' ว่ายังไม่ได้รับเงิน ' + bahtS(o.p.amtS) + '? ยอดนี้จะกลับมาค้างเหมือนเดิม')) { try { await frOp('ok', { id, pid, no: true }, b); } catch (e) {} }
  });
}
function renderInbox() {
  let box = $('#owInbox'); const L = $('#owList'); if (!L) return;
  if (!box) { box = document.createElement('div'); box.id = 'owInbox'; L.before(box); }
  const pend = FRD ? FRD.debts.filter(x => x.status === 'open' && x.ack === false && !x.byMe) : [];
  const asks = FRD ? FRD.debts.filter(x => x.ask && pend.indexOf(x) < 0) : [];   // 💳 เพื่อนจดว่ายืมเรา: กดครั้งแรกครั้งเดียว เขาจะเห็นบัญชีเราไว้โอนคืน
  if (!pend.length && !asks.length) { box.innerHTML = ''; box.hidden = true; return; }
  box.hidden = false;
  const by = {}; pend.forEach(x => { (by[x.with.uid] = by[x.with.uid] || { name: x.with.name, list: [] }).list.push(x); });
  box.innerHTML = Object.keys(by).map(u => { const g = by[u], net = g.list.reduce((a, x) => a + (x.dir === 'they' ? x.leftS : -x.leftS), 0);
    return `<section class="ow-inbox"><b>📨 ${esc(g.name)} ส่งยอดค้างมาให้ยืนยัน</b><div class="meta">${g.list.length} รายการ · ${net >= 0 ? esc(g.name) + ' ค้างคุณ' : 'คุณค้าง ' + esc(g.name)} ${bahtS(Math.abs(net))} · ถูกต้องแล้วยอดจะขึ้นตรงกันทั้งสองฝั่ง</div>
      ${g.list.map(x => `<div class="ow-ib-r"><div class="grow"><b>${x.dir === 'me' ? 'คุณค้าง ' + esc(g.name) : esc(g.name) + ' ค้างคุณ'} ${bahtS(x.leftS)}</b><div class="meta">${esc([x.title, fmtD(x.date)].filter(Boolean).join(' · '))}</div></div>
        <button type="button" class="mini" data-ib="rej:${esc(x.id)}">ไม่ใช่</button><button type="button" class="mini pri" data-ib="ack:${esc(x.id)}">ถูกต้อง</button></div>`).join('')}
      ${g.list.length > 1 ? `<button type="button" class="mini pri ow-ib-all" data-iball="${esc(u)}">✓ ถูกต้องทั้งหมด ${g.list.length} รายการ</button>` : ''}</section>`; }).join('') + (asks.length ? `<section class="ow-inbox"><b>เพื่อนจดว่ายืมคุณ</b><div class="meta">กดถูกต้อง แล้วเขาจะเห็นบัญชีรับเงินของคุณไว้โอนคืน</div>${asks.map(x => `<div class="ow-ib-r"><div class="grow"><b>${esc(x.with.name)} ค้างคุณ ${bahtS(x.leftS)}</b><div class="meta">${esc([x.title, fmtD(x.date)].filter(Boolean).join(' · '))}</div></div><button type="button" class="mini pri" data-ib="ack:${esc(x.id)}">ถูกต้อง</button></div>`).join('')}</section>` : '');
  box.querySelectorAll('[data-ib]').forEach(b => b.onclick = () => { const [k, id] = b.dataset.ib.split(':'); frAct(k, FRD.debts.find(x => x.id === id), b); });
  box.querySelectorAll('[data-iball]').forEach(b => b.onclick = async () => { const ids = by[b.dataset.iball].list.map(x => x.id); try { await frOp('ack', { ids }, b, { done: '✓ ยืนยันแล้ว ' + ids.length + ' รายการ' }); } catch (e) {} });
}
function personCard(p, closed) {
  const el = document.createElement('div');
  el.className = 'ow-card' + (closed ? ' closed' : '');
  const net = p.they - p.me;
  const sub = p.open.map(d => d.title || (d.splitId ? 'หารกัน' : d.dir === 'they' ? 'ยืม' : 'เรายืม')).concat((p.fr || []).map(x => x.title || 'ยืม-คืน')).filter((x, i, a) => a.indexOf(x) === i).slice(0, 3).join(' · ')
    + (p.alias ? ' · 🔗 ' + p.alias.fname : '');
  // 🧮 v221 แยกยอดให้เห็นว่าหักลบอะไรกันบ้าง (มีทั้งสองฝั่ง หรือมีส่วนที่เห็นทั้งสองฝั่ง)
  const frL = p.fr || [], fT = frL.filter(x => x.dir === 'they').reduce((a, x) => a + x.leftS, 0), fM = frL.filter(x => x.dir === 'me').reduce((a, x) => a + x.leftS, 0);
  const lT = p.they - fT, lM = p.me - fM;
  const parts = [lT ? 'เขาค้าง ' + bahtS(lT) : '', lM ? 'เราค้าง ' + bahtS(lM) : '', fT ? '🔗 เขาค้าง (เห็นทั้งสองฝั่ง) ' + bahtS(fT) : '', fM ? '🔗 เราค้าง (เห็นทั้งสองฝั่ง) ' + bahtS(fM) : ''].filter(Boolean);
  const brk = !closed && parts.length > 1 ? `<div class="meta ow-brk">${parts.map(esc).join(' · ')} → ${p.they >= p.me ? 'เขาค้างเรา' : 'เราค้างเขา'} ${bahtS(Math.abs(p.they - p.me))}</div>` : '';
  const pct = p.total ? Math.round(p.paid / p.total * 100) : 0;
  // ⏳ งานที่รอเรา: เพื่อนแจ้งคืนมา / เพื่อนจดรายการรอเรายืนยัน → ปุ่มเด่นบนการ์ด (เดิมซ่อนอยู่ลึกในแผ่นรายคน)
  const fr = p.fr || [], told = fr.filter(x => x.dir === 'they' && x.toldS).reduce((s, x) => s + x.toldS, 0), inbox = fr.filter(x => x.ack === false && !x.byMe).length;
  const wait = closed ? '' : told ? `⏳ ${p.alias ? p.alias.fname : p.name} แจ้งคืน ${bahtS(told)} · แตะยืนยัน` : inbox ? `📨 ${p.alias ? p.alias.fname : p.name} จดไว้ ${inbox} รายการ · รอคุณยืนยัน` : '';
  const tag = closed ? '<span class="tag ok">ครบแล้ว</span>' : p.paid ? '<span class="tag">ทยอยคืน</span>' : p.me && !p.they ? '<span class="tag">เราค้าง</span>' : '';
  el.innerHTML = `<div class="ow-row"><span class="av${net < 0 ? ' neg' : ''}">${esc(initial(p.name))}</span>
    <div class="ow-mid"><b>${esc(p.name)}</b> ${tag}<div class="meta">${closed ? 'ไม่มียอดค้าง' : esc(sub)}${p.due && !closed ? (p.due < today() ? ` · <span class="due late">เลยนัด ${Math.round((new Date(today() + 'T00:00:00') - new Date(p.due + 'T00:00:00')) / 864e5)} วัน</span>` : ' · นัดคืน ' + fmtD(p.due)) : ''}${!closed && !p.due && p.they && oldDays(p.old) >= OLD_DAYS ? ` · <span class="due late">ค้างมา ${oldDays(p.old)} วัน</span>` : ''}</div>${brk}</div>
    ${closed ? '' : `<b class="${net >= 0 ? 'in' : 'out'}">${bahtS(Math.abs(net))}</b>`}</div>
    ${closed ? '' : `<div class="ow-bar"><i style="width:${pct}%"></i></div>
    <div class="btns"><button type="button" class="mini p">💵 ${net >= 0 ? 'รับคืน' : 'จ่ายคืน'}</button>${net > 0 ? '<button type="button" class="mini n">💬 ทวง</button>' : ''}</div>${wait ? `<button type="button" class="mini pri ow-wait">${esc(wait)}</button>` : ''}`}`;
  // 🔗 ชื่อตรงกับเพื่อนในแมวกวักแต่ยังไม่ได้เชื่อม = ชวนเชื่อม (แตะเดียว)
  const sg = !closed && !p.alias && FRD && FRD.friends.find(f => nk(f.name) === nk(p.name) && !persons().some(a => a.uid === f.uid));
  if (sg) { const b = document.createElement('button'); b.type = 'button'; b.className = 'mini ow-sg'; b.textContent = '🔗 น่าจะเป็น ' + sg.name + ' ในแมวกวัก · เชื่อม'; b.onclick = ev => { ev.stopPropagation(); pName = p.name; linkPerson(p.name); }; el.querySelector('.ow-mid').appendChild(b); }
  el.querySelector('.ow-row').onclick = () => openPerson(p.name);
  if (!closed) {
    el.querySelector('.p').onclick = () => openPerson(p.name, true);
    // ✅ ครบแล้ว ย้ายไปอยู่ในแผ่นรับคืน (ปุ่ม "ทั้งหมด ฿…") v219 · การ์ดเหลือ 2 ปุ่ม กันกดพลาด
    const nb = el.querySelector('.n'); if (nb) nb.onclick = () => openPerson(p.name, false, true);
    const wb = el.querySelector('.ow-wait'); if (wb) wb.onclick = () => openPerson(p.name);
  }
  return el;
}

/* ---------- ให้ยืม / ยืมเขา ---------- */
let oEditing = null;
function openLoan(dir, d) {
  oEditing = d || null;
  const f = $('#oForm').elements;
  const v = d ? d.dir : dir;
  $('#oForm').dataset.dir = v;
  paintDir();
  f.person.value = d ? d.person : '';
  f.amount.value = d ? d.amount : '';
  f.date.value = d ? d.date : today();
  f.title.value = d ? d.title || '' : '';
  f.due.value = d ? d.due || '' : '';
  f.note.value = d ? d.note || '' : '';
  $('#oDel').hidden = !d;
  paintLoanPick();
  $('#oTitle').textContent = d ? 'แก้รายการ' : v === 'they' ? '💸 ให้ยืม' : '🙏 ยืมเขา';
  $('#oDlg').showModal();
}
function paintLoanPick() {
  const f = $('#oForm').elements, box = $('#oPick');
  if (!box) return;
  const cur = f.person.value.trim();
  // 👥 เพื่อนในแมวกวักขึ้นในแถวเลือกชื่อด้วย (ป้าย 🔗) = ปุ่มจดเดียวใช้ได้ทั้งจดเองและส่งให้เพื่อนเห็น
  const known = new Set(peopleStats().map(x => nk(x.name)));
  const frs = FRD ? FRD.friends.filter(x => !known.has(nk(x.name)) && !persons().some(a => a.uid === x.uid) && nk(x.name) !== nk(cur)) : [];
  const pick = n => { f.person.value = n; paintLoanPick(); f.amount.focus(); };
  quickPick(box, peopleStats().filter(s => s.name !== cur).map(s => ({ key: s.name, label: (aliasOf(s.name) ? '🔗 ' : '') + s.name, n: s.n, last: s.last })), pick, { plus: false });
  if (frs.length) {
    const r = document.createElement('div'); r.className = 'pk-row';
    r.innerHTML = `<span class="pk-l">👥 เพื่อน</span><div class="pk-c">${frs.map(x => `<button type="button" data-fr="${esc(x.name)}">🔗 ${esc(x.name)}</button>`).join('')}</div>`;
    r.onclick = e => { const b = e.target.closest('[data-fr]'); if (b) { e.stopPropagation(); pick(b.dataset.fr); } };
    box.classList.add('s-pick'); box.appendChild(r);
  }
  loanFrTarget();
}
/** ชื่อนี้เป็นเพื่อนในแมวกวักไหม (ผูกชื่อไว้ หรือชื่อตรงกับเพื่อน) → สวิตช์ "ส่งให้ X เห็นด้วย" */
function loanTarget(name) {
  if (!FRD || !name) return null;
  const al = aliasOf(name); if (al && FRD.friends.some(x => x.uid === al.uid)) return { uid: al.uid, name: al.fname };
  const f = FRD.friends.find(x => nk(x.name) === nk(name)); return f ? { uid: f.uid, name: f.name } : null;
}
function loanFrTarget() {
  const f = $('#oForm').elements; let row = $('#oFr');
  if (!row) { row = document.createElement('label'); row.id = 'oFr'; row.className = 'cchk'; $('#oPick').after(row); }
  const t = !oEditing && loanTarget(f.person.value.trim());
  row.hidden = !t;
  if (t && row.dataset.uid !== t.uid) { row.dataset.uid = t.uid; row.innerHTML = `<input type="checkbox" name="toFr" checked><span>👥 ส่งให้ <b>${esc(t.name)}</b> เห็นด้วย <small>(เขากดยืนยัน/แจ้งคืนในเว็บได้ · ไม่ติ๊ก = จดไว้ในแอปของฉันอย่างเดียว)</small></span>`; }
  if (!t) row.dataset.uid = '';
}
if ($('#oDlg')) $('#oForm').elements.person.addEventListener('input', () => paintLoanPick());
function paintDir() { $('#oDir').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === $('#oForm').dataset.dir)); }
if ($('#oDlg')) $('#oDir').onclick = e => { const b = e.target.closest('button'); if (b) { $('#oForm').dataset.dir = b.dataset.v; paintDir(); } };
if ($('#oDlg')) $('#oCancel').onclick = () => $('#oDlg').close();
if ($('#oDlg')) $('#oForm').addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target.elements;
  const a = toS(f.amount.value);
  if (!(a > 0)) { uiAlert('ใส่จำนวนเงินด้วยครับ'); return; }
  const d = Object.assign(oEditing || { id: uid(), kind: 'debt', payments: [], status: 'open', created: today() }, {
    person: f.person.value.trim(), dir: e.target.dataset.dir, amount: fromS(a), date: f.date.value || today(),
    title: f.title.value.trim(), due: f.due.value, note: f.note.value.trim(),
  });
  if (!d.person) return;
  const tg = !oEditing && loanTarget(d.person), sendFr = tg && f.toFr && f.toFr.checked;
  if (sendFr) {
    const sb = e.target.querySelector('[type=submit]');   // ส่งผ่านแล้วค่อยปิดแผ่น (เดิมปิดก่อน ระบบไม่ว่าง = รายการหาย)
    frOp('new', { with: tg.uid, dir: d.dir, amtS: a, title: d.title, due: d.due, date: d.date }, sb).then(() => $('#oDlg').close()).catch(() => {});
    return;
  }
  d.status = d.status === 'forgiven' ? 'forgiven' : leftS(d) ? 'open' : 'done';
  $('#oDlg').close();
  saveDocs([d]);
  toast(`${d.dir === 'they' ? '💸 ' + d.person + ' ยืม' : '🙏 ยืม ' + d.person} ${bahtS(a)}`, () => delDocs([d.id]));
});
if ($('#oDlg')) $('#oDel').onclick = async () => {
  if (!oEditing) return;
  if (oEditing.splitId) { uiAlert('รายการนี้มาจากบิลหารกัน ให้ลบหรือแก้ที่บิลแทน'); return; }
  if (!(await askOk('ลบรายการนี้ (รวมประวัติการคืน)?'))) return;
  const d = oEditing; $('#oDlg').close(); moneyDel(d.moneyId); delDocs([d.id]);
  if ($('#pDlg').open) $('#pDlg').close();
};
document.querySelectorAll('.ow-new').forEach(b => b.onclick = () => b.dataset.k === 'split' ? (location.href = 'split.html') : openLoan(b.dataset.k));

/** 🧾 v221 รายการจากหารบิลกับคนนี้ที่ยังค้าง → ยอดรวมหักลบแล้ว (ส่งให้เพื่อนยืนยันเป็นรายการเดียว) */
function splitNet(name) {
  const list = debts().filter(d => nk(d.person) === nk(name) && isOpen(d) && d.splitId && !d.gbill);
  const net = list.reduce((a, d) => a + (d.dir === 'they' ? leftS(d) : -leftS(d)), 0);
  const ds = list.map(d => d.date).filter(Boolean).sort();
  return { list, net, from: ds[0] || '', to: ds[ds.length - 1] || '' };
}
/* ---------- รายละเอียดคน + ทยอยคืน ---------- */
let pName = '', pSlip = null;
function openPerson(name, focusPay, focusNudge) {
  pName = name; pSlip = null;
  $('#pSlipBtn').textContent = '📷 แนบ';
  paintPerson();
  $('#pDlg').showModal();
  if (focusPay) setTimeout(() => $('#pAmt').focus(), 80);
  if (focusNudge) setTimeout(() => $('#pNudge').scrollIntoView({ block: 'center' }), 80);
}
function paintPerson() {
  const p = byPerson().find(x => x.name === pName) || { name: pName, they: 0, me: 0, all: [], open: [], total: 0, paid: 0 };
  const P = frMerge(byPerson()).find(x => x.name === pName) || { fr: [], alias: aliasOf(pName) };
  const net = p.they - p.me, dir = net >= 0 ? 'they' : 'me';
  let lk = $('#pLink');
  if (!lk) { lk = document.createElement('div'); lk.id = 'pLink'; lk.className = 'p-link'; $('#pBal').after(lk); }
  // 📨 ส่งใหม่ได้เสมอ: รายการส่วนตัวที่ยังค้าง (รวมที่เพื่อนเคยตีกลับ แล้วกลับมาเป็นของเรา) → ส่งให้เพื่อนยืนยันอีกรอบ
  const canShare = P.alias ? debts().filter(d => nk(d.person) === nk(pName) && isOpen(d) && !d.gbill && !d.splitId) : [];
  const bounced = canShare.filter(d => /แจ้งว่าไม่ใช่ของเขา/.test(d.note || '')).length;
  lk.innerHTML = P.alias ? `🔗 คือ <b>${esc(P.alias.fname)}</b> ในแมวกวัก <button type="button" class="link-btn" data-lk>แก้</button>`
      + (canShare.length + (P.alias && splitNet(pName).net ? 1 : 0) ? `<div><button type="button" class="mini pri" data-sh>📨 ส่งให้ ${esc(P.alias.fname)} ยืนยัน (${canShare.length + (splitNet(pName).net ? 1 : 0)})</button>${bounced ? ` <span class="meta">${esc(P.alias.fname)} เคยตีกลับ ${bounced} รายการ</span>` : ''}</div>` : '')
    : FRD && FRD.friends.length ? '<button type="button" class="mini" data-lk>🔗 เชื่อมกับเพื่อนในแมวกวัก</button>' : '';
  const lb0 = lk.querySelector('[data-lk]'); if (lb0) lb0.onclick = () => P.alias ? editLink(pName) : linkPerson(pName);
  const sh0 = lk.querySelector('[data-sh]'); if (sh0) sh0.onclick = () => shareStep(pName, P.alias, null);
  $('#pAv').textContent = initial(pName);
  $('#pAv').classList.toggle('neg', net < 0);
  $('#pName').textContent = pName;
  const N = P.fr && P.fr.length ? P.they - P.me : net, Tt = P.fr && P.fr.length ? P.total : p.total;
  $('#pBal').innerHTML = !p.open.length && !(P.fr || []).length ? 'ไม่มียอดค้าง ✓' : `${N >= 0 ? 'ค้างเราอยู่' : 'เราค้างอยู่'} <b class="${N >= 0 ? 'in' : 'out'}">${bahtS(Math.abs(N))}</b> จาก ${bahtS(Tt)}${(P.fr || []).length ? ' <span class="meta">(รวมที่ ' + esc(P.alias.fname) + ' เห็นด้วย)</span>' : ''}`;
  $('#pBar').style.width = (p.total ? Math.round(p.paid / p.total * 100) : 0) + '%';
  $('#pPay').hidden = !p.open.length;
  $('#pPayTitle').textContent = dir === 'they' ? '💵 รับคืนเงิน' : '💵 เราจ่ายคืน';
  const left = Math.abs(net);
  const opts = [...new Set([left, ...[100, 200, 500, 1000].map(x => x * 100).filter(x => x < left)].slice(0, 4))];
  $('#pAmts').innerHTML = opts.map(s => `<button type="button" data-s="${s}">${s === left ? 'ทั้งหมด ' : ''}${bahtS(s)}</button>`).join('') + (p.open.length ? `<button type="button" data-all="1">✅ ${dir === 'they' ? 'ได้คืนครบแล้ว' : 'คืนครบแล้ว'}</button>` : '');
  $('#pAmts').onclick = e => { const b = e.target.closest('button'); if (b && b.dataset.all) { $('#pDlg').close(); settleAll(pName); return; } if (b) { $('#pAmt').value = fromS(+b.dataset.s); $('#pAmts').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); } };
  $('#pAmt').value = ''; $('#pDate').value = today();
  // ที่ยังค้าง
  $('#pOpen').innerHTML = p.open.length ? '' : '<p class="hint">—</p>';
  p.open.sort((a, b) => a.date.localeCompare(b.date)).forEach(d => {
    const el = document.createElement('div');
    el.className = 'p-debt';
    el.innerHTML = `<div class="grow"><b>${esc(d.title || (d.dir === 'they' ? 'ยืม' : 'เรายืม'))}</b><div class="meta">${fmtD(d.date)} · ${d.dir === 'they' ? 'เขาค้าง' : 'เราค้าง'} ${bahtS(leftS(d))} จาก ${bahtS(toS(d.amount))}${d.due ? ' · นัดคืน ' + fmtD(d.due) : ''}</div></div>
      <button type="button" class="mini e" aria-label="แก้">✏️</button>${FRD && FRD.friends.length && !d.splitId && !d.gbill ? '<button type="button" class="mini l" aria-label="ลิงก์กับเพื่อนในแมวกวัก">🔗</button>' : ''}<button type="button" class="mini f">${d.dir === 'they' ? 'ไม่ทวงแล้ว' : 'เขายกให้'}</button>`;
    el.querySelector('.e').onclick = () => d.splitId ? ($('#sDlg') ? openSplit(splits().find(s => s.id === d.splitId)) : (location.href = 'split.html#' + d.splitId)) : ($('#oDlg') ? openLoan(null, d) : (location.href = 'money.html'));
    el.querySelector('.f').onclick = () => forgive(d);
    const lb = el.querySelector('.l'); if (lb) lb.onclick = () => frLink(d);
    $('#pOpen').appendChild(el);
  });
  // 👥 รายการที่เพื่อนเห็นด้วย (เชื่อมชื่อแล้ว)
  if ((P.fr || []).length) {
    const h = document.createElement('p'); h.className = 'hint'; h.textContent = '👥 ที่ ' + P.alias.fname + ' เห็นด้วย'; $('#pOpen').appendChild(h);
    P.fr.forEach(x => {
      const el = document.createElement('div'); el.className = 'p-debt';
      const inbox = x.ack === false && !x.byMe;   // 📨 เพื่อนจดว่าเราค้าง รอเรายืนยัน
      const st = inbox ? '📨 ' + P.alias.fname + ' จดไว้ · รอคุณยืนยัน' : x.ack === false ? '⏳ รอ ' + P.alias.fname + ' ยืนยัน' : x.toldS ? (x.dir === 'they' ? P.alias.fname + ' แจ้งคืน ' + bahtS(x.toldS) : 'แจ้งคืนแล้ว ' + bahtS(x.toldS) + ' รอยืนยัน') + (frHow(x) ? ' · ' + frHow(x) : '') : '';
      el.innerHTML = `<div class="grow"><b>${esc(x.title || (x.dir === 'they' ? 'ยืม' : 'เรายืม'))}</b><div class="meta">${fmtD(x.date)} · ${x.dir === 'they' ? 'เขาค้าง' : 'เราค้าง'} ${bahtS(x.leftS)} จาก ${bahtS(x.amtS)}${st ? ' · ' + esc(st) : ''}</div></div>
        ${inbox ? '<button type="button" class="mini" data-k="rej">ไม่ใช่ของฉัน</button><button type="button" class="mini pri" data-k="ack">ถูกต้อง</button>' : x.dir === 'they' && x.ack === false ? '' : x.dir === 'they' && x.toldS ? frSlipBtn(x) + '<button type="button" class="mini pri" data-k="ok">ยืนยันได้รับ</button>' : x.dir === 'they' ? '<button type="button" class="mini pri" data-k="got">ได้รับ</button>' : x.leftS > x.toldS ? '<button type="button" class="mini pri" data-k="pay">แจ้งคืน</button>' : ''}<button type="button" class="mini" data-k="more">อื่นๆ</button>`;
      el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => frAct(b.dataset.k, x, b));
      $('#pOpen').appendChild(el);
    });
  }
  // 📜 ประวัติการส่งให้เพื่อนยืนยัน (ส่งเมื่อไหร่ · ยืนยัน/ตีกลับเมื่อไหร่)
  const lg = P.alias && P.alias.uid && FRD && FRD.log ? FRD.log.filter(x => x.with.uid === P.alias.uid) : [];
  if (lg.length) {
    const h = document.createElement('details'); h.className = 'p-log';
    h.innerHTML = `<summary class="hint">📜 ประวัติการส่งกับ ${esc(P.alias.fname)} (${lg.length})</summary>` + lg.map(x => `<div class="p-log-i"><span>${frLogT(x, P.alias.fname)}</span><small>${esc(frLogAt(x.at))}</small></div>`).join('');
    $('#pOpen').appendChild(h);
  }
  // ประวัติ
  const ev = [];
  p.all.forEach(d => {
    ev.push({ date: d.date, html: `${d.dir === 'they' ? (d.splitId ? 'หาร' : 'ยืม') : (d.splitId ? 'เราค้าง (หาร)' : 'เรายืม')} <b>${bahtS(toS(d.amount))}</b> <span class="meta">${esc(d.title || '')}${d.status === 'forgiven' ? ' · ไม่ทวงแล้ว' : ''}</span>` });
    (d.payments || []).forEach(x => ev.push({ date: x.date, pay: 1, d, x, html: `${d.dir === 'they' ? 'คืน' : 'เราจ่ายคืน'} <b class="in">${bahtS(toS(x.amount))}</b> <span class="meta">${esc(x.via || '')}</span>${x.file ? ` <a class="tag ok" href="${esc(x.file.url)}" target="_blank" rel="noopener">สลิป</a>` : ''}` }));
  });
  ev.sort((a, b) => b.date.localeCompare(a.date));
  $('#pTl').innerHTML = '';
  ev.forEach(e => {
    const el = document.createElement('p');
    if (e.pay) el.className = 'pay';
    el.innerHTML = `${fmtD(e.date)} · ${e.html}` + (e.pay ? ' <button type="button" class="link-btn">ลบ</button>' : '');
    if (e.pay) el.querySelector('.link-btn').onclick = async () => { if ((await askOk('ลบการคืนเงินครั้งนี้?'))) { e.d.payments = e.d.payments.filter(y => y !== e.x); e.d.status = leftS(e.d) ? 'open' : 'done'; saveDocs([e.d]); paintPerson(); } };
    $('#pTl').appendChild(el);
  });
  // ข้อความทวง
  const msg = net > 0
    ? `${pName} ยอดค้าง${p.open.filter(d => d.dir === 'they').map(d => d.title).filter(Boolean).slice(0, 3).join(', ') ? ' (' + p.open.filter(d => d.dir === 'they').map(d => d.title).filter(Boolean).slice(0, 3).join(', ') + ')' : ''} เหลือ ${fromS(net).toLocaleString('th-TH', { minimumFractionDigits: net % 100 ? 2 : 0 })} บาทนะ สะดวกโอนเมื่อไหร่บอกได้เลย 🙏`
    : '';
  $('#pNudge').hidden = !msg;
  $('#pMsg').textContent = msg;
  if (msg) ppBox($('#pQr'), net, pName);
  $('#pLine').href = 'https://line.me/R/share?text=' + encodeURIComponent(msg);
}
$('#pCopy').onclick = async () => { try { await navigator.clipboard.writeText($('#pMsg').textContent); $('#pCopy').textContent = '✓ คัดลอกแล้ว'; setTimeout(() => $('#pCopy').textContent = '📋 คัดลอก', 1500); } catch {} };
$('#pClose').onclick = () => $('#pDlg').close();
$('#pSlipBtn').onclick = () => $('#pSlip').click();
$('#pSlip').addEventListener('change', async e => {
  const file = e.target.files[0]; e.target.value = '';
  if (!file) return;
  try { pSlip = await prepare(file); $('#pSlipBtn').textContent = '📎 แนบแล้ว'; } catch (err) { uiAlert(err.message); }
});

/* จ่ายคืน: ตัดรายการเก่าสุดก่อน (FIFO) */
function applyPay(name, amountS, date, via, file) {
  const p = byPerson().find(x => x.name === name);
  if (!p) return [];
  const net = p.they - p.me, dir = net >= 0 ? 'they' : 'me';
  let rest = amountS;
  const changed = [];
  // คืนครบยอดสุทธิ + ค้างกันสองทาง = ปิดทั้งสองฝั่ง (เดิมเหลือการ์ดค้าง ฿0)
  if (amountS === Math.abs(net) && net && p.they && p.me) {
    let f = file || null;
    p.open.forEach(d => { d.payments = [...(d.payments || []), { id: uid(), date, amount: fromS(leftS(d)), via: d.dir === dir ? via : 'หักลบกัน', file: d.dir === dir ? f : null }]; if (d.dir === dir) f = null; d.status = 'done'; changed.push(d); });
    return changed;
  }
  p.open.filter(d => d.dir === dir).sort((a, b) => a.date.localeCompare(b.date)).forEach(d => {
    if (rest <= 0) return;
    const take = Math.min(rest, leftS(d));
    d.payments = [...(d.payments || []), { id: uid(), date, amount: fromS(take), via, file: file || null }];
    d.status = leftS(d) ? 'open' : 'done';
    rest -= take;
    changed.push(d);
  });
  return changed;
}
$('#pSave').onclick = async () => {
  const a = toS($('#pAmt').value);
  if (!(a > 0)) { uiAlert('ใส่ยอดที่คืนครับ'); return; }
  const p = byPerson().find(x => x.name === pName);
  const left = Math.abs(p.they - p.me);
  if (a > left && !(await askOk(`ยอดเกินที่ค้าง (${bahtS(left)}) จะบันทึกแค่ ${bahtS(left)} ต่อไหม?`))) return;
  const btn = $('#pSave'); btn.disabled = true;
  let file = null;
  try {
    if (pSlip) { btn.textContent = 'กำลังส่งสลิป…'; file = (await api('owe_slip', { ...pSlip, date: $('#pDate').value, label: pName })).file; }
  } catch (e) { showStatus('ส่งสลิปไม่สำเร็จ: ' + e.message); }
  const changed = applyPay(pName, Math.min(a, left), $('#pDate').value || today(), $('#pVia').value, file);
  btn.disabled = false; btn.textContent = 'บันทึก';
  pSlip = null; $('#pSlipBtn').textContent = '📷 แนบ';
  if (window.MKCat) MKCat.ding();
  await saveDocs(changed);
  paintPerson();
  toast(`💵 ${pName} ${p.they >= p.me ? 'คืน' : 'รับเงินจากเรา'} ${bahtS(Math.min(a, left))}`);
};
async function settleAll(name) {
  // 🔗 มีส่วนที่เพื่อนเห็นด้วย (เชื่อมแล้ว) = ต้องจัดการในแผ่นรายคน (เดิมปิดแค่ส่วนที่จดเอง ยอดที่ถามไม่ตรงการ์ด)
  const P = frMerge(byPerson()).find(x => x.name === name);
  if (P && (P.fr || []).some(x => x.status === 'open')) { toast('มีรายการที่ ' + (P.alias ? P.alias.fname : 'เพื่อน') + ' เห็นด้วย · ยืนยันทีละรายการในหน้านี้'); openPerson(name, true); return; }
  const p = byPerson().find(x => x.name === name);
  if (!p) return;
  const net = p.they - p.me;
  if (!(await askOk(`${name} ${net >= 0 ? 'คืนเงิน' : 'ได้รับเงินจากเรา'}ครบ ${bahtS(Math.abs(net))} แล้วใช่ไหม?`))) return;
  // ปิดทั้งสองฝั่ง (หักกลบ) แล้วบันทึกยอดสุทธิที่จ่ายจริง
  const changed = p.open.map(d => { d.payments = [...(d.payments || []), { id: uid(), date: today(), amount: fromS(leftS(d)), via: 'ครบ' }]; d.status = 'done'; return d; });
  saveDocs(changed);
  toast(`✅ ${name} ครบแล้ว`, () => { changed.forEach(d => { d.payments.pop(); d.status = 'open'; }); saveDocs(changed); });
}
async function forgive(d) {
  const left = leftS(d);
  const q = d.dir === 'they'
    ? `ไม่ทวง ${d.person} แล้ว?\nยอดที่เหลือ ${bahtS(left)} จะจดเป็นรายจ่ายของเรา (หมวด ${d.cat || 'อื่นๆ'})`
    : `${d.person} ยกยอด ${bahtS(left)} ให้เราแล้ว?\nยอดนี้จะจดเป็นรายรับ (หมวด ได้รับให้)`;
  if (!(await askOk(q + '\n\nกดแล้วยังกด ↩ ยกเลิก ได้ทันที', { ok: d.dir === 'they' ? 'ไม่ทวงแล้ว' : 'เขายกให้แล้ว', cancel: 'ยังก่อน', danger: true }))) return;
  const was = { status: d.status, moneyId: d.moneyId || '', forgiven: d.forgiven };
  if (d.dir === 'they') d.moneyId = await moneyPut(d.moneyId, { date: today(), amount: fromS(left), cat: d.cat || 'อื่นๆ', note: `ยกให้ ${d.person}${d.title ? ': ' + d.title : ''}` });
  else if (left) d.moneyId = await moneyPut(d.moneyId, { type: 'in', date: today(), amount: fromS(left), cat: 'ได้รับให้', note: `${d.person} ยกให้${d.title ? ': ' + d.title : ''}` });   // 🧧 เงินที่ยืมมาแล้วไม่ต้องคืน = รายรับ
  d.status = 'forgiven';
  d.forgiven = fromS(left);
  await saveDocs([d]);
  paintPerson();
  // ↩️ กดพลาด = ยกเลิกได้: ค้างกลับเหมือนเดิม + ลบรายจ่าย/รายรับที่เพิ่งจด
  toast((d.dir === 'they' ? 'ไม่ทวง ' : 'รับยกให้จาก ') + d.person + ' ' + bahtS(left) + ' แล้ว', async () => {
    if (d.moneyId && d.moneyId !== was.moneyId) moneyDel(d.moneyId);
    d.status = was.status || 'open'; d.moneyId = was.moneyId; if (was.forgiven === undefined) delete d.forgiven; else d.forgiven = was.forgiven;
    await saveDocs([d]);
    if ($('#pDlg') && $('#pDlg').open) paintPerson();
    toast('↩ ยกเลิกแล้ว ' + d.person + ' ยังค้าง ' + bahtS(leftS(d)));
  });
}

/* ---------- 🍜 หารกัน ---------- */
let sp = null;     // บิลหารที่กำลังแก้
const blankBill = payer => ({ id: uid(), title: '', payer: payer || ME, method: 'equal', total: '', who: [...sp.people], custom: {}, items: [], lines: [], svc: false, vat: false, disc: '' });
async function openSplit(s, silent) {
  if (s && !silent) {
    const ds = debts().filter(d => d.splitId === s.id);
    if (ds.some(d => (d.payments || []).length || d.status === 'forgiven')) {
      if (!(await askOk('บิลนี้มีคนคืนเงินแล้ว ถ้าแก้ยอด ประวัติการคืนจะยังอยู่ แต่ยอดค้างจะคำนวณใหม่ ต่อไหม?'))) return;
    }
  }
  sp = s ? JSON.parse(JSON.stringify(s)) : { id: uid(), kind: 'split', title: '', date: today(), people: [ME], bills: [], transfers: [] };
  if (!sp.bills.length) sp.bills.push(blankBill(ME));
  // บิลเก่า: บรรทัดส่วนลดที่ AI อ่านเป็นเมนู (ไม่มีใครกิน) + ส่วนลดท้ายบิลยอดเดียวกัน = ส่วนลดซ้ำ
  // → ย้ายไปเป็นส่วนลดของเมนูก่อนหน้า แล้วลดส่วนลดท้ายบิลลง (มีผลเมื่อกดบันทึก)
  let fixed = 0;
  sp.bills.forEach(b => {
    if (b.method !== 'menu') return;
    const out = [];
    let bd = toS(b.disc);
    b.items.forEach(it => {
      const old = DISC_RE.test(it.name || '') && !(it.who || []).filter(p => sp.people.includes(p)).length;
      const prev = old ? discTarget(it.name, b.items.filter(x => x !== it && !DISC_RE.test(x.name || ''))) : null;   // ต้องชื่อตรงกันเท่านั้น
      if (old && prev && bd >= toS(it.price)) { prev.disc = String(fromS(toS(prev.disc) + toS(it.price))); prev.discNote = prev.discNote || it.name; bd -= toS(it.price); fixed++; return; }
      out.push(it);
    });
    b.items = out; b.disc = bd ? String(fromS(bd)) : '';
  });
  if (fixed) setTimeout(() => toast(`🏷 ย้ายส่วนลด ${fixed} บรรทัดไปไว้ที่เมนูของมันแล้ว ตรวจแล้วกดบันทึก`), 300);
  const f = $('#sForm').elements;
  f.title.value = sp.title; f.date.value = sp.date;
  f.date.oninput = () => { sp.dateTouched = true; };
  $('#sDel').hidden = !s;
  if (s && !sp.cat && typeof scatGuess === 'function') sp.cat = scatGuess(sp.title);   // บิลเก่าที่ยังไม่มีหมวด
  if (typeof paintCat === 'function') paintCat();
  paintSplit();
  if (!silent) $('#sDlg').showModal();
}
if ($('#sDlg')) $('#sCancel').onclick = () => $('#sDlg').close();
if ($('#sDlg')) $('#sAddP').onclick = () => addPerson($('#sNewP').value);
if ($('#sDlg')) $('#sNewP').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); addPerson($('#sNewP').value); } });
/** ชื่อของฉัน (แสดงแทน "ฉัน" ในหน้าจอ และแทน "ผม" ในข้อความที่ส่งเพื่อน) — จำไว้ในเครื่อง */
async function setMyName() {
  const cur = myName();
  const n = (await askText('ชื่อของคุณ (แสดงแทน "ฉัน" และใช้ในข้อความที่ส่งเพื่อน)\nเว้นว่าง = ใช้ "ฉัน" / "ผม" เหมือนเดิม', cur));
  if (n === null) return;
  const v = n.trim().slice(0, 30);
  if (v && v !== ME && peopleAll().includes(v) && !(await askOk(`มีเพื่อนชื่อ "${v}" อยู่แล้ว ใช้ชื่อนี้เป็นชื่อคุณเองใช่ไหม?`))) return;
  try { v ? localStorage.setItem('myName', v) : localStorage.removeItem('myName'); } catch (e) {}
  if ($('#sDlg') && $('#sDlg').open) paintSplit();
  rerender();
  if (typeof paintDetail === 'function' && $('#dDlg') && $('#dDlg').open) paintDetail();
}
/** ชื่อที่เคยใส่: นับจากบิลหาร + รายการค้างกัน → { name, n (ใช้กี่ครั้ง), last (วันล่าสุด) } */
function peopleStats() {
  const m = {};
  owe.forEach(d => {
    const names = d.kind === 'debt' ? [d.person] : (d.people || []);
    const dt = String(d.date || d.created || '');
    names.forEach(p => {
      if (!p || p === ME || p === myName()) return;
      const s = m[p] || (m[p] = { name: p, n: 0, last: '' });
      s.n++; if (dt > s.last) s.last = dt;
    });
  });
  return Object.values(m);
}
/** ชื่อที่เคยใส่เป็นปุ่ม 2 บรรทัด (ใช้บ่อย / ล่าสุด) ที่เหลืออยู่ใน ＋ ดูเพิ่มเติม */
function paintPick() {
  quickPick($('#sPick'), peopleStats().filter(s => !sp.people.includes(s.name)).map(s => ({ key: s.name, label: s.name, n: s.n, last: s.last })), n => addPerson(n));
}
function addPerson(n) {
  n = String(n || '').trim();
  $('#sNewP').value = '';
  if (n && (n === myName() || n === 'ผม')) n = ME;   // พิมพ์ชื่อตัวเอง = ฉัน
  if (!n || sp.people.includes(n)) { paintSplit(); return; }
  sp.people.push(n);
  sp.bills.forEach(b => { if (b.method !== 'custom') b.who.push(n); b.items.forEach(it => it.all && it.who.push(n)); });
  paintSplit();
}
if ($('#sDlg')) $('#sAddBill').onclick = () => { sp.bills.push(blankBill(sp.people.find(p => p !== ME) || ME)); paintSplit(); };

/* แบ่งสตางค์ให้ลงตัวพอดียอดรวม (เศษไปที่ยอดที่ตัดทิ้งมากสุด) */
function apportion(totalS, weights, unit) {
  const W = weights.reduce((s, w) => s + w, 0);
  if (!W) return weights.map(() => 0);
  const u = unit || 1;
  const raw = weights.map(w => totalS * w / W / u);
  const base = raw.map(Math.floor);
  let rest = Math.round(totalS / u) - base.reduce((s, x) => s + x, 0);
  raw.map((r, i) => [r - base[i], i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (rest > 0) { base[i]++; rest--; } });
  return base.map(x => x * u);
}
const DISC_RE = /^\s*(?:ส่วนลด|ลด\s|discount|disc\.?\s|โปรโมชั่น|โปร\s|คูปอง|coupon|[A-Za-z0-9]{1,6}\s?(?:ลด|คูปอง))/i;   // AMBลด…, 7ลด…
/* หาเมนูที่บรรทัดส่วนลดพูดถึง เช่น "ส่วนลดน้ำแร่เพอร์ร่า 1500" → "2× น้ำแร่เพอร์ร่า 1500" */
function discTarget(discName, list) {
  const norm = t => String(t || '').toLowerCase().replace(DISC_RE, '').replace(/^\s*\d+\s*[×x]\s*/, '').replace(/\d+\s*(บ|บาท)?$/, '').replace(/[^\p{L}\p{N}]+/gu, '');
  const k = norm(discName);
  if (k.length < 2) return null;
  // ชื่อซ้อนกัน หรือมีคำร่วมกันยาว ≥4 ตัว (เช่น "คูปองชีสไบท์Line" → "ชีสไบท์(หมูผสมไก่)")
  const common = (a, b) => { let best = 0; for (let i = 0; i < a.length; i++) for (let j = i + best + 1; j <= a.length; j++) { if (b.includes(a.slice(i, j))) best = j - i; else break; } return best; };
  let pick = null, score = 0;
  list.forEach(it => {
    const n = norm(it.name);
    if (!n) return;
    const sc = n.includes(k) || k.includes(n) ? 99 : common(k, n);
    if (sc >= 4 && sc > score) { pick = it; score = sc; }
  });
  return pick;
}
const itemNetS = it => Math.max(0, toS(it.price) - toS(it.disc));
/* ส่วนของคนหนึ่งในเมนูหนึ่ง: ราคา และส่วนลด (สตางค์) เช่น น้ำ 40 ลด 8 หาร 2 → [2000, 400] */
function itemPartS(it, p, people) {
  const w = (it.who || []).filter(x => people.includes(x));
  const i = w.indexOf(p);
  if (i < 0) return null;
  return [apportion(toS(it.price), w.map(() => 1))[i], apportion(toS(it.disc), w.map(() => 1))[i]];
}
const num = sS => fromS(sS).toLocaleString('th-TH', { maximumFractionDigits: 2 });
/* ส่วนลดทั้งหมดของบิลหาร: ส่วนลดรายเมนู + ส่วนลดท้ายบิล → กล่องกดดูได้ว่าลดจากอะไรบ้าง */
function discBox(bills, people, key) {
  const rows = [];
  let loose = 0;
  (bills || []).forEach((b, bi) => {
    const tag = bills.length > 1 && b.title ? ` · ${b.title}` : '';
    if (b.method === 'menu') {
      // รวมส่วนลดชื่อเดียวกันในบิลเดียวกัน (โปรจับคู่ลดหลายเมนู = 1 บรรทัด)
      const byName = new Map();
      (b.items || []).forEach(it => {
        if (DISC_RE.test(it.name || '') && !(it.who || []).filter(p => people.includes(p)).length) return;   // บรรทัดส่วนลดแบบเก่า = แค่ชื่อของส่วนลดท้ายบิล ไม่นับซ้ำ
        if (!toS(it.disc)) return;
        const named = Array.isArray(it.discs) && it.discs.length && it.discs.reduce((x, d) => x + toS(d.a), 0) === toS(it.disc);
        const list = named ? it.discs.map(d => ({ n: d.n || 'ส่วนลด', s: toS(d.a) })) : [{ n: it.discNote || 'ส่วนลด', s: toS(it.disc) }];
        list.forEach(d => {
          const g = byName.get(d.n) || { n: d.n, s: 0, items: [], who: new Set() };
          g.s += d.s; g.items.push(it.name || 'เมนู');
          (it.who || []).filter(p => people.includes(p)).forEach(p => g.who.add(p));
          byName.set(d.n, g);
        });
      });
      byName.forEach(g => {
        const w = [...g.who];
        const by = !w.length ? 'ยังไม่มีคนกิน' : w.length === people.length && people.length > 1 ? 'ทุกคน' : w.map(who).join(', ');
        rows.push({ t: g.n + tag, n: `ลด ${g.items.join(' + ')} · ${by}`, s: g.s });
      });
    }
    if (!toS(b.disc)) return;
    const named = Array.isArray(b.discs) && b.discs.length && b.discs.reduce((x, d) => x + toS(d.a), 0) === toS(b.disc);
    const list = named ? b.discs.map((d, di) => ({ name: d.n || 'ส่วนลด', s: toS(d.a), di })) : [{ name: oldDiscNames(b, people) || 'ส่วนลดท้ายบิล', s: toS(b.disc), di: -1 }];
    list.forEach(d => {
      const canMove = key === 'edit' && b.method === 'menu' && (b.items || []).some(it => toS(it.price));
      if (canMove) loose++;
      rows.push({ t: d.name + tag, n: b.method === 'menu' ? 'ยังไม่รู้ว่าลดเมนูไหน · ตอนนี้หารตามสัดส่วนที่กิน' : 'หักจากยอดรวม', s: d.s,
        sel: canMove ? `<div class="disc-pick" data-b="${bi}" data-d="${d.di}"><span>ส่วนลดนี้ลดเมนูไหน (เลือกได้หลายเมนู ถ้าเป็นโปรจับคู่)</span><div class="when-chips wrap">${b.items.map((it, ii) => toS(it.price) ? `<button type="button" data-ii="${ii}">${esc(it.name || 'เมนู ' + (ii + 1))}</button>` : '').join('')}</div><button type="button" class="ghost disc-apply" disabled>ใช้กับเมนูที่เลือก</button></div>` : '' });
    });
  });
  if (!rows.length) return '';
  const tot = rows.reduce((x, r) => x + r.s, 0);
  const open = discOpen[key] !== undefined ? discOpen[key] : loose > 0;
  return `<details class="disc-box"${open ? ' open' : ''} data-key="${key}"><summary><span>🏷 ส่วนลดรวม <small>${rows.length} รายการ · แตะดู</small></span><b>−${bahtS(tot)}</b></summary>
    ${loose ? '<p class="disc-hint">ส่วนลดที่ยังไม่รู้ว่าลดเมนูไหน แตะเลือกเมนูได้ ส่วนลดจะหักเฉพาะคนที่กินเมนูนั้น</p>' : ''}
    ${rows.map(r => `<div class="disc-r"><span>${esc(r.t)}<small>${esc(r.n)}</small>${r.sel || ''}</span><b>−${num(r.s)}</b></div>`).join('')}</details>`;
}
/* ย้ายส่วนลดท้ายบิลไปเป็นส่วนลดของเมนูที่เลือก (หลายเมนู = แบ่งตามราคาที่เหลือ) · คืน true ถ้าย้ายได้ */
function moveBillDisc(b, di, idx, people, quiet) {
  const d = di >= 0 && b.discs ? b.discs[di] : { n: oldDiscNames(b, people) || 'ส่วนลดท้ายบิล', a: b.disc };
  const aS = toS(d.a), its = idx.map(i => b.items[i]).filter(Boolean);
  const room = its.reduce((x, it) => x + itemNetS(it), 0);
  if (!its.length || !aS) return false;
  if (aS > room) { if (!quiet) uiAlert(`ส่วนลด ${num(aS)} มากกว่าราคาที่เหลือของเมนูที่เลือก (${num(room)}) เลือกเพิ่ม หรือแก้ราคาก่อน`); return false; }
  const parts = apportion(aS, its.map(it => itemNetS(it) || 1));
  its.forEach((it, i) => {
    if (!parts[i]) return;
    if (!Array.isArray(it.discs)) it.discs = toS(it.disc) ? [{ n: it.discNote || 'ส่วนลด', a: it.disc }] : [];
    it.discs.push({ n: d.n, a: String(fromS(parts[i])) });
    it.disc = String(fromS(toS(it.disc) + parts[i]));
    it.discNote = it.discs.map(x => x.n).join(', ');
  });
  if (di >= 0 && b.discs) b.discs.splice(di, 1); else b.discs = [];
  const left = toS(b.disc) - aS;
  b.disc = left > 0 ? String(fromS(left)) : '';
  if (!left) b.discs = [];
  return true;
}
document.addEventListener('click', e => {
  const box = e.target.closest && e.target.closest('.disc-pick');
  if (!box || typeof sp === 'undefined') return;
  const chip = e.target.closest('button[data-ii]');
  if (chip) { chip.classList.toggle('on'); box.querySelector('.disc-apply').disabled = !box.querySelector('button[data-ii].on'); return; }
  if (e.target.closest('.disc-apply')) {
    const b = sp.bills[+box.dataset.b];
    const idx = [...box.querySelectorAll('button[data-ii].on')].map(x => +x.dataset.ii);
    if (b && moveBillDisc(b, +box.dataset.d, idx, sp.people)) paintSplit();
  }
});
const discOpen = {};
/* ชื่อบรรทัดส่วนลดแบบเก่า (AI เคยอ่านเป็นเมนูที่ไม่มีใครกิน) ใช้เป็นชื่อของส่วนลดท้ายบิล */
const oldDiscNames = (b, people) => (b.items || []).filter(it => DISC_RE.test(it.name || '') && !(it.who || []).filter(p => people.includes(p)).length).map(it => it.name).join(', ');
document.addEventListener('toggle', e => { const d = e.target; if (d.classList && d.classList.contains('disc-box')) discOpen[d.dataset.key] = d.open; }, true);
/* 🪙 กฎปัดเศษ (เจ้าของตัดสิน 3 ธ.ค. 2569): เพื่อนปัดขึ้นเป็นบาทเต็ม คนจ่ายก่อนได้เศษ (ตรงกับเว็บในกลุ่มและหลังบ้าน)
 * ไม่ใช้กับ "รายคน" (ยอดที่พิมพ์เอง) และบิลที่จ่ายจากกองกลาง · ส่วนของคนจ่ายก่อนติดลบ = ใช้ยอดตามจริง */
function payerRoundUp(r, b) {
  if (!r || b.method === 'custom' || !b.payer || b.payer === '__pool' || !(b.payer in r.shares)) return r;
  const keys = Object.keys(r.shares).filter(p => p !== b.payer);
  if (!keys.length) return r;
  const up = {}; let sum = 0;
  keys.forEach(p => { up[p] = Math.ceil(r.shares[p] / 100) * 100; sum += up[p]; });
  const mine = r.total - sum;
  if (mine < 0) return r;
  return Object.assign({}, r, { shares: Object.assign({}, r.shares, up, { [b.payer]: mine }) });
}
function billShares(b) { return payerRoundUp(billSharesRaw(b), b); }
function billSharesRaw(b) {
  if (b.method === 'unit' && typeof unitShares === 'function') return unitShares(b);
  const sh = {};
  if (b.method === 'custom') {
    sp.people.forEach(p => { const v = toS(b.custom[p]); if (v) sh[p] = v; });
    return { shares: sh, total: Object.values(sh).reduce((s, v) => s + v, 0) };
  }
  if (b.method === 'menu') {
    const sub = {};
    // ราคาเมนูหักส่วนลดของเมนูนั้นก่อน แล้วค่อยหารกับคนกิน
    b.items.forEach(it => { const w = it.who.filter(p => sp.people.includes(p)); const parts = apportion(itemNetS(it), w.map(() => 1)); w.forEach((p, i) => { sub[p] = (sub[p] || 0) + parts[i]; }); });
    const subT = Object.values(sub).reduce((s, v) => s + v, 0);
    let tot = subT * (b.svc ? 1.1 : 1) * (b.vat ? 1.07 : 1) - toS(b.disc);
    const whole = b.items.every(it => toS(it.price) % 100 === 0 && toS(it.disc) % 100 === 0) && toS(b.disc) % 100 === 0;
    tot = whole ? Math.round(tot / 100) * 100 : Math.round(tot);
    const names = Object.keys(sub), rp = b.payer && b.payer !== '__pool' && names.includes(b.payer) && names.length > 1;   // มีคนจ่ายก่อนอยู่ในบิล = แบ่งเป็นสตางค์ก่อน แล้ว payerRoundUp ปัดเพื่อนขึ้นตามกฎเดียวกับหารเท่ากัน
    const parts = apportion(Math.max(0, tot), names.map(p => sub[p]), whole && !rp ? 100 : 1);
    names.forEach((p, i) => { sh[p] = parts[i]; });
    return { shares: sh, total: Math.max(0, tot) };
  }
  const who = b.who.filter(p => sp.people.includes(p));
  const T = toS(b.total);
  const parts = apportion(T, who.map(() => 1), T % (100 * who.length) === 0 ? 100 : 1);
  who.forEach((p, i) => { sh[p] = parts[i]; });
  return { shares: sh, total: T };
}
/* หักลบให้โอนน้อยครั้งที่สุด */
function settle(net) {
  const cr = Object.entries(net).filter(([, v]) => v > 0).map(([p, v]) => ({ p, v })).sort((a, b) => b.v - a.v);
  const db = Object.entries(net).filter(([, v]) => v < 0).map(([p, v]) => ({ p, v: -v })).sort((a, b) => b.v - a.v);
  const out = [];
  while (cr.length && db.length) {
    const c = cr[0], d = db[0], x = Math.min(c.v, d.v);
    if (x > 0) out.push({ from: d.p, to: c.p, amountS: x });
    c.v -= x; d.v -= x;
    if (!c.v) cr.shift();
    if (!d.v) db.shift();
    cr.sort((a, b) => b.v - a.v); db.sort((a, b) => b.v - a.v);
  }
  return out;
}
function calcSplit() {
  const share = {}, paid = {};
  let total = 0;
  sp.bills.forEach(b => {
    const r = billShares(b);
    b._total = r.total; b._shares = r.shares;
    total += r.total;
    paid[b.payer] = (paid[b.payer] || 0) + r.total;
    Object.entries(r.shares).forEach(([p, v]) => { share[p] = (share[p] || 0) + v; });
  });
  const net = {};
  sp.people.forEach(p => { net[p] = (paid[p] || 0) - (share[p] || 0); });
  const pool = typeof poolAdjust === 'function' ? poolAdjust(net, paid) : null;   // 🏦 กองกลาง (scat.js)
  const tr = settle(net);
  return { share, paid, total, pool, transfers: typeof roundTransfers === 'function' ? roundTransfers(tr) : tr };
}

function chipsHtml(sel, cls) {
  return sp.people.map(p => `<button type="button" class="${cls || ''}${sel.includes(p) ? ' on' : ''}" data-p="${esc(p)}">${esc(who(p))}</button>`).join('');
}
function paintSplit() {
  $('#sPeople').innerHTML = sp.people.map(p => `<button type="button" class="on${p === ME ? ' me' : ''}" data-p="${esc(p)}">${esc(who(p))}${p === ME ? ' (แก้ชื่อ)' : ' ✕'}</button>`).join('');
  paintPick();
  if (typeof paintPool === 'function') paintPool();
  $('#sPeople').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.p === ME) { setMyName(); return; }
    const n = b.dataset.p;
    sp.people = sp.people.filter(x => x !== n);
    sp.bills.forEach(bl => { bl.who = bl.who.filter(x => x !== n); bl.items.forEach(it => { it.who = it.who.filter(x => x !== n); }); delete bl.custom[n]; if (bl.payer === n) bl.payer = ME; });
    paintSplit();
  };
  const box = $('#sBills');
  box.innerHTML = '';
  const many = sp.bills.length > 1;
  sp.bills.forEach((b, bi) => {
    const el = document.createElement('div');
    el.className = 's-bill';
    el.innerHTML = `
      ${many ? `<div class="s-bh"><input class="s-btitle" placeholder="บิลที่ ${bi + 1} เช่น ที่พัก" value="${esc(b.title)}"><button type="button" class="mini s-rm" aria-label="ลบบิล">🗑</button></div>` : ''}
      <div class="s-rcpt">${b.file ? `<a href="${esc(b.file.url)}" target="_blank" rel="noopener" class="s-rthumb">${b.file.thumb ? `<img src="${b.file.thumb}" alt="">` : '🧾'}</a>` : ''}
        <button type="button" class="s-read">${b.file ? '📷 อ่านใบเสร็จใหม่' : '📷 ถ่าย/อัปใบเสร็จ ให้ AI อ่านเมนู'}</button>
        ${b.rTotal ? `<small>ยอดในใบเสร็จ ${bahtS(toS(b.rTotal))}</small>` : ''}
        ${b.aiCheck && !b.aiCheck.ok ? `<small class="s-warn">⚠️ เมนูที่ AI อ่านรวมกันแล้วไม่ตรงยอด (ต่าง ${bahtS(toS(Math.abs(b.aiCheck.diff)))}) เช็กเมนูกับใบเสร็จก่อนบันทึก</small>` : ''}
        ${b.file && b.file.id ? `<button type="button" class="link-btn s-flag" ${b.flagged ? 'disabled' : ''}>${b.flagged ? '✓ ส่งให้ทดสอบแล้ว' : 'AI อ่านผิด?'}</button>` : ''}</div>
      <label>ใครจ่ายไปก่อน <select class="s-payer">${(sp.pool && sp.pool.on ? ['__pool'] : []).concat(sp.people).map(p => `<option value="${esc(p)}" ${p === b.payer ? 'selected' : ''}>${esc(who(p))}</option>`).join('')}</select></label>
      <div class="seg s-method">${[['equal', 'เท่ากัน'], ['menu', 'ตามเมนู'], ['unit', 'ชม./ชิ้น'], ['custom', 'รายคน']].map(([v, t]) => `<button type="button" data-v="${v}" class="${b.method === v ? 'on' : ''}">${t}</button>`).join('')}</div>
      <div class="s-sug when-chips wrap"></div>
      <div class="s-body"></div>`;
    const body = el.querySelector('.s-body');
    if (b.method === 'equal') {
      body.innerHTML = `<label>ยอดรวม <input class="s-total" inputmode="decimal" placeholder="0" value="${esc(b.total)}"></label><span class="lbl">หารกับใคร</span><div class="when-chips wrap s-who">${chipsHtml(b.who)}</div>`;
      body.querySelector('.s-total').oninput = e => { b.total = e.target.value; paintSum(); };
      body.querySelector('.s-who').onclick = e => { const c = e.target.closest('button'); if (!c) return; const p = c.dataset.p; b.who = b.who.includes(p) ? b.who.filter(x => x !== p) : [...b.who, p]; c.classList.toggle('on'); paintSum(); };
    } else if (b.method === 'unit' && typeof unitBody === 'function') {
      unitBody(b, body);
    } else if (b.method === 'custom') {
      body.innerHTML = sp.people.map(p => `<label class="s-cust"><span>${esc(who(p))}</span><input inputmode="decimal" data-p="${esc(p)}" placeholder="0" value="${esc(b.custom[p] || '')}"></label>`).join('');
      body.querySelectorAll('input').forEach(i => i.oninput = () => { b.custom[i.dataset.p] = i.value; paintSum(); });
    } else {
      body.innerHTML = b.items.map((it, ii) => `<div class="s-item" data-i="${ii}">
          <div class="s-ih"><input class="s-iname" placeholder="ชื่อเมนู" value="${esc(it.name)}"><input class="s-iprice" inputmode="decimal" placeholder="ราคา" value="${esc(it.price)}"><label class="s-dl${toS(it.disc) ? ' on' : ''}" title="ส่วนลดของเมนูนี้ (บาท)"><small>ลด</small><input class="s-idisc" inputmode="decimal" placeholder="0" value="${esc(it.disc || '')}"></label><button type="button" class="mini s-irm" aria-label="ลบเมนู">✕</button></div>
          <div class="when-chips wrap s-iwho">${chipsHtml(it.who)}</div></div>`).join('') +
        `<button type="button" class="ghost s-iadd">＋ เพิ่มเมนู</button>
         <div class="when-chips wrap s-extra"><button type="button" data-x="svc" class="${b.svc ? 'on' : ''}">Service 10%</button><button type="button" data-x="vat" class="${b.vat ? 'on' : ''}">VAT 7%</button></div>
         <label>ส่วนลด (บาท) <input class="s-disc" inputmode="decimal" placeholder="0" value="${esc(b.disc)}"></label>`;
      body.querySelectorAll('.s-item').forEach(row => {
        const it = b.items[+row.dataset.i];
        row.querySelector('.s-iname').oninput = e => { it.name = e.target.value; };
        row.querySelector('.s-iprice').oninput = e => { it.price = e.target.value; paintSum(); };
        row.querySelector('.s-idisc').oninput = e => { it.disc = e.target.value; it.discs = null; e.target.parentNode.classList.toggle('on', !!toS(it.disc)); paintSum(); };
        row.querySelector('.s-irm').onclick = () => { b.items.splice(+row.dataset.i, 1); paintSplit(); };
        row.querySelector('.s-iwho').onclick = e => { const c = e.target.closest('button'); if (!c) return; const p = c.dataset.p; it.who = it.who.includes(p) ? it.who.filter(x => x !== p) : [...it.who, p]; it.all = it.who.length === sp.people.length; c.classList.toggle('on'); paintSum(); };
      });
      body.querySelector('.s-iadd').onclick = () => { b.items.push({ name: '', price: '', who: [...sp.people], all: true }); paintSplit(); setTimeout(() => { const ins = el.querySelectorAll('.s-iname'); ins[ins.length - 1]?.focus(); }, 30); };
      body.querySelector('.s-extra').onclick = e => { const c = e.target.closest('button'); if (!c) return; b[c.dataset.x] = !b[c.dataset.x]; c.classList.toggle('on'); paintSum(); };
      body.querySelector('.s-disc').oninput = e => { b.disc = e.target.value; b.discs = null; paintSum(); };
    }
    if (typeof paintSug === 'function') paintSug(b, el.querySelector('.s-sug'));
    el.querySelector('.s-payer').onchange = e => { b.payer = e.target.value; paintSum(); };
    el.querySelector('.s-read').onclick = () => readReceiptFor(b);
    const fl = el.querySelector('.s-flag');
    if (fl) fl.onclick = () => flagReceipt(b);
    el.querySelector('.s-method').onclick = e => {
      const c = e.target.closest('button'); if (!c) return;
      b.method = c.dataset.v;
      if (b.method === 'menu' && !b.items.length) b.items.push({ name: '', price: '', who: [...sp.people], all: true });
      if (b.method === 'unit' && !(b.lines || []).length && typeof newLine === 'function') { const c = scatOf(sp.cat); b.lines = [newLine(c && c.method === 'unit' ? c.sug[0] : null)]; }
      if (b.method === 'custom' && b.total && !Object.keys(b.custom).length) { const r = billShares({ ...b, method: 'equal' }); Object.entries(r.shares).forEach(([p, v]) => { b.custom[p] = fromS(v); }); }
      paintSplit();
    };
    const t = el.querySelector('.s-btitle'); if (t) t.oninput = e => { b.title = e.target.value; };
    const rm = el.querySelector('.s-rm'); if (rm) rm.onclick = () => { sp.bills.splice(bi, 1); paintSplit(); };
    box.appendChild(el);
  });
  paintSum();
}
/* 📷 อ่านใบเสร็จด้วย AI → เติมชื่อร้าน ยอด และรายการเมนู */
let readTarget = null;
function readReceiptFor(b) {
  readTarget = b;
  let inp = $('#sFile');
  if (!inp) { inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*,application/pdf'; inp.id = 'sFile'; inp.hidden = true; document.body.appendChild(inp); inp.addEventListener('change', onReceiptFile); }
  inp.click();
}
async function onReceiptFile(e) {
  const file = e.target.files[0]; e.target.value = '';
  const b = readTarget;
  if (!file || !b) return;
  try { if (!(await aiGate(true))) return; } catch (e) { uiAlert(e.message); return; }
  let p;
  try { p = await prepare(file); } catch (err) { uiAlert(err.message); return; }
  busyStart(p.thumb);
  $('#busyMsg').textContent = 'AI กำลังอ่านใบเสร็จ…';
  try {
    const r = await api('ai_read', { data: p.data, mime: p.mime, thumb: p.thumb, for: 'split' });
    const o = r.ocr || {};
    b.file = r.file;
    b.aiCheck = o.check || null; b.flagged = false;
    if (o.amount) b.rTotal = Number(o.amount);
    if (!b.title && o.vendor && sp.bills.length > 1) b.title = o.vendor;
    if (!$('#sForm').elements.title.value.trim() && (o.vendor || o.desc)) $('#sForm').elements.title.value = o.vendor || o.desc;
    if (o.date && !sp.dateTouched) $('#sForm').elements.date.value = o.date;
    const items = (o.items || []).filter(it => it.price > 0);
    if (items.length >= 2) {
      b.method = 'menu';
      b.items = [];
      let extraDisc = 0;
      const billDiscs = (o.discList || []).map(d => ({ n: d.n, a: String(d.a) }));
      items.forEach(it => {
        // บรรทัดส่วนลดที่ AI แยกมาเป็นเมนู → ย้ายไปเป็นส่วนลดของเมนูก่อนหน้า (ไม่มีให้เป็นส่วนลดท้ายบิล)
        // ส่วนลดที่ไม่ระบุเมนู (เช่น Meal Deal) = ส่วนลดท้ายบิล หารตามสัดส่วนที่กิน
        if (DISC_RE.test(it.name)) { const prev = discTarget(it.name, b.items); if (prev) { prev.disc = String(fromS(toS(prev.disc) + toS(it.price))); prev.discNote = prev.discNote ? prev.discNote + ', ' + it.name : it.name; (prev.discs = prev.discs || []).push({ n: it.name, a: String(it.price) }); } else { extraDisc += it.price; billDiscs.push({ n: it.name, a: String(it.price) }); } return; }
        b.items.push({ name: (it.qty > 1 ? it.qty + '× ' : '') + it.name, price: String(it.price), disc: it.disc ? String(it.disc) : '', discNote: it.discNote || '', discs: (it.discs || []).map(d => ({ n: d.n, a: String(d.a) })), who: [...sp.people], all: true });
      });
      // ค่าบริการ / VAT ที่ยังไม่รวมในราคาเมนู
      const itemSum = items.filter(it => !DISC_RE.test(it.name)).reduce((s2, it) => s2 + it.price, 0);
      const discSum = items.reduce((s2, it) => s2 + (DISC_RE.test(it.name) ? it.price : it.disc || 0), 0) + (o.discount || 0);
      // ใบเสร็จที่ส่วนลดอยู่ใต้ "ยอดรวม" (เช่น 7-Eleven): AI มักเอายอดก่อนลดมา → ยอดจริง = ยอดรวม − ส่วนลด
      if (discSum && Math.abs(Number(o.amount || 0) - itemSum) < 0.5) b.rTotal = Math.round((itemSum - discSum) * 100) / 100;
      b.svc = !!o.service && Math.abs(o.service - itemSum * 0.1) <= Math.max(2, itemSum * 0.01);
      b.vat = o.vat === 'yes' && o.pricesIncVat === false;
      if (o.discount || extraDisc) { b.disc = String((o.discount || 0) + extraDisc); b.discs = billDiscs.length ? billDiscs : [{ n: 'ส่วนลดท้ายบิล', a: b.disc }]; }
      else { b.disc = ''; b.discs = []; }
      b.pays = (o.payList || []).map(d => ({ n: d.n, a: String(d.a) }));
    } else if (o.amount) { b.method = 'equal'; b.total = String(o.amount); }
    if (typeof scatFromReceipt === 'function') scatFromReceipt(o);
    paintSplit();
    const msg = !r.ai ? '⚠️ ยังไม่ได้ตั้งค่า AI (อ่านแบบเดิม) ตรวจรายการอีกครั้ง'
      : o.via === 'ocr' ? '⚠️ ตอนนี้ AI ไม่ตอบ อ่านได้แค่ยอดรวม ลองกดอ่านใบเสร็จใหม่อีกครั้งในอีกสักครู่'
      : items.length >= 2 ? `🧾 AI อ่านได้ ${items.length} รายการ${items.some(it => it.disc) ? ` (มีส่วนลด ${items.filter(it => it.disc).length} รายการ)` : ''} แตะชื่อคนใต้แต่ละเมนูให้ตรงกับคนกิน`
      : o.amount ? `🧾 อ่านยอดได้ ${bahtS(toS(o.amount))} (ไม่เจอรายการเมนู)` : '📷 เก็บรูปแล้ว แต่อ่านไม่ได้ กรอกเองได้เลย';
    toast(o.check && !o.check.ok && items.length >= 2 ? `⚠️ AI อ่านได้ ${items.length} รายการ แต่รวมแล้วไม่ตรงยอดใบเสร็จ (ต่าง ${bahtS(toS(Math.abs(o.check.diff)))}) เช็กเมนูอีกครั้ง ถ้าผิดกด "AI อ่านผิด?"` : msg);
  } catch (err) { showStatus('อ่านใบเสร็จไม่สำเร็จ: ' + err.message); }
  finally { busyEnd(); }
}

/* 🧪 AI อ่านผิด → ส่งรูปเข้าชุดใบเสร็จตัวอย่าง (หลังบ้านใช้ทดสอบ AI ซ้ำทุกครั้งที่ปรับ) */
async function flagReceipt(b) {
  if (!b.file || !b.file.id) return;
  const amt = (await askText('ยอดที่ถูกต้องในใบเสร็จ (ไม่ทราบเว้นว่างได้)', b.rTotal ? String(b.rTotal) : ''));
  if (amt === null) return;
  const note = (await askText('อ่านผิดตรงไหน (เช่น ส่วนลดหาย, เมนูขาด) เว้นว่างได้', '')) || '';
  try {
    const r = await api('ai_flag', { fileId: b.file.id, amount: amt, note: note });
    b.flagged = true; paintSplit();
    toast(`🧪 เก็บเป็นใบตัวอย่างแล้ว (มี ${r.count} ใบ) ไว้ทดสอบ AI รอบหน้า`);
  } catch (err) { showStatus('ส่งไม่สำเร็จ: ' + err.message); }
}

function paintSum() {
  const r = calcSplit();
  // ใต้ชื่อแต่ละคน: กินอะไรบ้าง คนละเท่าไหร่ (มีส่วนลดแสดงแบบ 20−4)
  const ate = {};
  sp.bills.filter(b => b.method === 'menu').forEach(b => b.items.forEach(it => {
    const w = it.who.filter(p => sp.people.includes(p));
    w.forEach(p => { const [pr, ds] = itemPartS(it, p, sp.people); if (pr || ds) (ate[p] = ate[p] || []).push(esc(`${it.name || 'เมนู'} ${num(pr)}`) + (ds ? `<i class="neg">−${num(ds)}</i>` : '')); });
  }));
  const rows = sp.people.map(p => `<div><span>${esc(who(p))}${ate[p] ? `<small>${ate[p].join(' · ')}</small>` : ''}</span><b>${bahtS(r.share[p] || 0)}</b></div>`).join('');
  const tr = r.transfers.length ? '<h4>สรุปโอนให้จบ</h4>' + r.transfers.map(t => `<div><span>${esc(who(t.from))} → ${esc(who(t.to))}</span><b>${bahtS(t.amountS)}</b></div>`).join('') : '';
  const mine = r.share[ME] || 0;
  const rcpt = sp.bills.reduce((s2, b) => s2 + toS(b.rTotal || 0), 0);
  const diff = rcpt && Math.abs(rcpt - r.total) >= 100 ? `<p class="note warn">⚠️ ยอดที่หาร ${bahtS(r.total)} ไม่ตรงกับยอดในใบเสร็จ ${bahtS(rcpt)} (ต่าง ${bahtS(Math.abs(rcpt - r.total))}) ลองเช็ก Service / VAT / ส่วนลด หรือเมนูที่ขาด</p>` : '';
  const pays = sp.bills.map((b, bi) => (b.pays || []).length ? `<p class="note">💳 คนจ่ายใช้ ${esc(b.pays.map(d => d.n).join(', '))} ${bahtS(b.pays.reduce((x, d) => x + toS(d.a), 0))} แทนเงินสด · นับเป็นเงินที่${esc(who(b.payer))}ออกก่อน เพื่อนจ่ายตามราคาจริง <button type="button" class="link-btn pay-share" data-b="${bi}">หารเป็นส่วนลดทุกคนแทน</button></p>` : '').join('');
  $('#sSum').innerHTML = `<h4>ส่วนของแต่ละคน</h4>${rows}<div class="tot"><span>รวม</span><b>${bahtS(r.total)}</b></div>${discBox(sp.bills, sp.people, 'edit')}${pays}${diff}${tr}${typeof sumExtra === 'function' && (r.transfers.length || sp.round || r.pool) ? sumExtra(r) : ''}
    <p class="note">📒 จดลงรายจ่ายเฉพาะส่วนของเรา <b>${bahtS(mine)}</b> · ที่เหลือเป็น "ค้างกัน" ไม่ทำให้ยอดใช้จ่ายเพี้ยน</p>`;
}

if ($('#sDlg')) $('#sForm').addEventListener('submit', async e => { e.preventDefault(); await saveSplit(); });
/* บันทึกบิลหาร (sp) + ยอดค้าง + รายจ่ายส่วนของเรา · quiet = ใช้ตอนจัดบิลเก่าอัตโนมัติ */
async function saveSplit(quiet) {
  const f = $('#sForm').elements;
  sp.title = f.title.value.trim(); sp.date = f.date.value || today();
  if (!sp.title) { f.title.focus(); return; }
  if (sp.people.length < 2) { uiAlert('เพิ่มชื่อเพื่อนที่หารด้วยก่อนครับ'); return; }
  const r = calcSplit();
  if (!r.total) { uiAlert('ยังไม่มียอดเงินครับ'); return; }
  // 🛡 ยอดที่ไม่มีใครรับ / ติดลบ = ไม่ให้บันทึก (เดิมหายเงียบ ๆ)
  for (const b of sp.bills) {
    const neg = [b.total, ...Object.values(b.custom || {}), ...(b.items || []).map(it => it.price), ...(b.lines || []).map(l => l.price)].some(v => toS(v) < 0);
    const lone = b.method === 'menu' ? (b.items || []).filter(it => toS(it.price) > 0 && !(it.who || []).some(p => sp.people.includes(p))) : [];
    const none = !['menu', 'unit', 'custom'].includes(b.method) && toS(b.total) > 0 && !(b.who || []).some(p => sp.people.includes(p));
    if (neg || lone.length || none) { uiAlert(neg ? 'ยอดเงินติดลบไม่ได้ ถ้าเป็นส่วนลดใส่ในช่องส่วนลด' : lone.length ? 'ยังไม่ได้เลือกว่าใครกิน: ' + lone.map(it => it.name || 'เมนู ' + num(toS(it.price))).join(', ') : 'เลือกคนที่หารด้วยก่อน' + (b.title ? ' (' + b.title + ')' : '')); return; }
  }
  const old = debts().filter(d => d.splitId === sp.id);
  // 🛡 คนที่คืนเงินมาแล้ว: เอาออกจากบิล หรือลดยอดให้ต่ำกว่าที่คืนแล้ว = ยอดหาย (ไม่มีใครรู้ว่าต้องคืนส่วนเกิน) → ไม่ให้บันทึก (เช็กก่อนแก้ข้อมูลจริง)
  const nextS = {}; r.transfers.filter(t => t.from === ME || t.to === ME).forEach(t => { nextS[(t.from === ME ? t.to : t.from) + '|' + (t.from === ME ? 'me' : 'they')] = t.amountS; });
  const mvd = old.filter(d => (d.payments || []).some(x => x.moved));
  if (mvd.length && mvd.some(d => toS(d.amount) !== (nextS[d.person + '|' + d.dir] || 0))) { uiAlert('บิลนี้ส่งยอดรวมให้ ' + mvd.map(d => d.person).join(', ') + ' ไปแล้ว ถ้าจะแก้ยอด ไปที่ ค้างกัน → แตะชื่อ → ดึงยอดรวมกลับก่อน'); return; }
  const lost = old.filter(d => paidS(d) > 0 && d.status !== 'void' && !(paidS(d) <= (nextS[d.person + '|' + d.dir] || 0)));
  // รายการค้างที่เกี่ยวกับเรา (เก็บประวัติการคืนเดิมถ้าคนเดิม ทิศเดิม)
  if (lost.length) {
    uiAlert(lost.map(d => `${d.person} ${d.dir === 'they' ? 'คืนเงินเรามาแล้ว' : 'ได้รับเงินจากเราแล้ว'} ${bahtS(paidS(d))}`).join('\n') + '\n\nแก้บิลให้ยอดของคนนี้ไม่ต่ำกว่าที่คืนแล้ว หรือยกเลิกการคืนเงินในหน้าค้างกันก่อน');
    return;
  }
  const newDebts = r.transfers.filter(t => t.from === ME || t.to === ME).map(t => {
    const person = t.from === ME ? t.to : t.from, dir = t.from === ME ? 'me' : 'they';
    const prev = old.find(d => d.person === person && d.dir === dir);
    const d = Object.assign(prev || { id: uid(), kind: 'debt', payments: [], created: today() }, { person, dir, amount: fromS(t.amountS), date: sp.date, title: sp.title, splitId: sp.id });
    d.status = prev && prev.status === 'forgiven' ? 'forgiven' : leftS(d) ? 'open' : 'done';
    return d;
  });
  const gone = old.filter(d => !newDebts.includes(d)).map(d => d.id);
  const prevTr = sp.transfers || [];
  sp.transfers = r.transfers.map(t => ({ from: t.from, to: t.to, amount: fromS(t.amountS), done: !!(prevTr.find(x => x.from === t.from && x.to === t.to && x.done)) }));
  sp.bills.forEach(b => { b.shares = Object.fromEntries(Object.entries(b._shares).map(([p, v]) => [p, fromS(v)])); b.sum = fromS(b._total); delete b._shares; delete b._total; });
  sp.total = fromS(r.total);
  const mine = r.share[ME] || 0;
  if (mine) sp.moneyId = await moneyPut(sp.moneyId, { date: sp.date, amount: fromS(mine), cat: (typeof scatMoney === 'function' && scatMoney(sp)) || guessCat('out', sp.title) || 'อาหาร', note: `${sp.title} (หาร ${sp.people.length} คน · ส่วนของฉัน)` });
  else if (sp.moneyId) { moneyDel(sp.moneyId); sp.moneyId = ''; }
  $('#sDlg').close();
  if (sp.fromMoney) { if (sp.fromMoney !== sp.moneyId) moneyDel(sp.fromMoney); delete sp.fromMoney; }   // รายจ่ายเต็มยอดเดิม → แทนด้วยส่วนของเรา (ไม่นับซ้ำ)
  old.filter(d => gone.includes(d.id) && d.moneyId).forEach(d => moneyDel(d.moneyId));   // รายจ่าย/รายรับจาก "ไม่ทวงแล้ว" ของรายการที่หายไปจากบิล
  newDebts.forEach(d => { if (d.status === 'forgiven' && d.moneyId) { const left = Math.max(0, toS(d.amount) - paidS(d)); d.forgiven = fromS(left); if (left) moneyPut(d.moneyId, { ...(d.dir === 'me' ? { type: 'in', cat: 'ได้รับให้' } : { cat: 'อื่นๆ' }), date: today(), amount: fromS(left), note: d.dir === 'me' ? `${d.person} ยกให้: ${sp.title}` : `ยกให้ ${d.person}: ${sp.title}` }); else { moneyDel(d.moneyId); d.moneyId = ''; } } });   // แก้บิลหลัง "ไม่ทวงแล้ว" = ปรับยอดตาม
  if (gone.length) await delDocs(gone);
  await saveDocs([sp, ...newDebts]);
  if (quiet) return mine;
  toast(`🍜 ${sp.title} · จดรายจ่ายส่วนของเรา ${bahtS(mine)}`);
  if ($('#pDlg').open) paintPerson();
  if ($('#dDlg')) openDetail(sp.id);
  return mine;
}
if ($('#sDlg')) $('#sDel').onclick = async () => {
  const rel = sp ? debts().filter(d => d.splitId === sp.id) : [], mvd = rel.filter(d => (d.payments || []).some(x => x.moved));
  if (mvd.length && !(await askOk('บิลนี้ส่งยอดรวมให้ ' + mvd.map(d => d.person).join(', ') + ' ไปแล้ว ลบบิลแล้วยอดฝั่งเพื่อนยังอยู่\nถ้าไม่อยากเก็บเงินแล้ว ดึงยอดรวมกลับในหน้า ค้างกัน → แตะชื่อ ก่อน', { ok: 'ลบเฉพาะบิล', danger: 1 }))) return;
  if (!sp || (!mvd.length && !(await askOk(`ลบบิล "${sp.title}" และยอดค้างที่มาจากบิลนี้ทั้งหมด?`)))) return;
  const ids = [sp.id, ...rel.map(d => d.id)];
  moneyDel(sp.moneyId);
  rel.forEach(d => { if (d.moneyId) moneyDel(d.moneyId); });   // รายจ่ายจาก "ไม่ทวงแล้ว" ไม่ค้างเป็นรายการกำพร้า
  $('#sDlg').close();
  if ($('#pDlg').open) $('#pDlg').close();
  await delDocs(ids);
};


/* ===================== 🍜 หน้า "หาร" (split.html) ===================== */
function payDebt(d, amountS, date, via, file) {
  const take = Math.min(amountS, leftS(d));
  if (take <= 0) return null;
  d.payments = [...(d.payments || []), { id: uid(), date: date || today(), amount: fromS(take), via: via || 'โอน', file: file || null }];
  d.status = leftS(d) ? 'open' : 'done';
  return d;
}
function splitDebt(s, t) { return debts().find(d => d.splitId === s.id && d.person === (t.from === ME ? t.to : t.from) && d.dir === (t.from === ME ? 'me' : 'they')); }
function splitProgress(s) {
  const tr = s.transfers || [];
  const done = tr.filter(t => (t.from === ME || t.to === ME) ? (() => { const d = splitDebt(s, t); return !d || !isOpen(d); })() : t.done).length;
  return { done, all: tr.length };
}

function renderSplits() {
  const q = ($('#spQ') ? $('#spQ').value : '').trim().toLowerCase();
  const all = splits();
  const list = all.filter(s => !q || [s.title, ...(s.people || []), ...(s.bills || []).map(b => b.title || '')].join(' ').toLowerCase().includes(q)).sort((a, b) => String(b.date).localeCompare(String(a.date)) || String(b.id).localeCompare(String(a.id)));
  // ยอดหลังหักลบกันรายคน (อ๊อก ค้างเรา 50 แต่เราค้างอ๊อก 30 → นับเป็นอ๊อกค้างเรา 20)
  const nets = balances().me.map(p => p.they - p.me);
  const T = nets.filter(n => n > 0).reduce((s, n) => s + n, 0);
  const M = -nets.filter(n => n < 0).reduce((s, n) => s + n, 0);
  $('#spThey').textContent = bahtS(T); $('#spMe').textContent = bahtS(M);
  $('#spThey').classList.toggle('zero', !T); $('#spMe').classList.toggle('zero', !M);
  const hero = $('#spThey').closest('.ow-hero'); if (hero) hero.hidden = !all.length && !T && !M;   // 🧹 v219 ยังไม่มีบิล = ไม่โชว์ ฿0/฿0 ให้ปุ่มเริ่มหารขึ้นบนสุด
  renderBalances();
  if ($('#owPeople')) $('#owPeople').innerHTML = peopleAll().map(p => `<option value="${esc(p)}">`).join('');
  const box = $('#spList');
  if ($('#spCount')) $('#spCount').textContent = all.length ? `${q ? list.length + '/' : ''}${all.length} บิล` : '';
  const E = window.MKScene;
  box.innerHTML = list.length ? '' : q ? (E ? E.empty('search', 'ไม่พบบิลที่ค้นหา', 'ลองค้นด้วยชื่อร้านหรือชื่อเพื่อน') : '<p class="empty">ไม่พบบิลที่ค้นหา</p>')
    : (E ? E.empty('split', 'ยังไม่มีบิลหาร', 'แตะ ถ่ายใบเสร็จ หรือ หารบิลใหม่ ด้านบน') : '<p class="empty">ยังไม่มีบิลหาร<br>แตะ ถ่ายใบเสร็จ หรือ หารบิลใหม่ ด้านบน</p>');
  const fixN = oldDiscBills().length;
  if (fixN && !q) { const fx = document.createElement('div'); fx.className = 'note sp-fix'; fx.innerHTML = `🏷 มีบิลเก่า ${fixN} บิลที่ส่วนลดอาจยังไม่ได้อยู่กับเมนูที่ถูก <button type="button" class="link-btn">จัดเลย</button>`; fx.querySelector('button').onclick = () => fixOldDiscounts(); box.appendChild(fx); }
  const open = [], closed = [];
  list.forEach(s => { const pg = splitProgress(s); (pg.done < pg.all ? open : closed).push([s, pg]); });
  const card = ([s, pg]) => {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'ow-card sp-card' + (pg.done >= pg.all ? ' closed' : '');
    const mine = toS((s.bills || []).reduce((x, b) => x + Number((b.shares || {})[ME] || 0), 0));
    const pics = (s.bills || []).filter(b => b.file && b.file.thumb).slice(0, 1).map(b => `<img src="${b.file.thumb}" alt="">`).join('');
    el.innerHTML = `<div class="ow-row">${pics ? `<span class="sp-pic">${pics}</span>` : `<span class="av">${(typeof scatIcon === 'function' && scatIcon(s)) || '🍜'}</span>`}
      <div class="ow-mid"><b>${esc(s.title)}</b> ${pg.all ? (pg.done >= pg.all ? '<span class="tag ok">โอนครบ</span>' : `<span class="tag">รอโอน ${pg.all - pg.done}</span>`) : ''}
      <div class="meta">${fmtD(s.date)} · ${(s.people || []).length} คน${(s.bills || []).length > 1 ? ' · ' + s.bills.length + ' บิล' : ''} · ส่วนเรา ${bahtS(mine)}</div></div>
      <b>${bahtS(toS(s.total))}</b></div>
      ${pg.all ? `<div class="ow-bar"><i style="width:${Math.round(pg.done / pg.all * 100)}%"></i></div>` : ''}`;
    el.onclick = () => openDetail(s.id);
    return el;
  };
  open.forEach(x => box.appendChild(card(x)));
  if (closed.length) {
    const det = document.createElement('details');
    det.className = 'ow-closed';
    if (q || !open.length) det.open = true;
    det.innerHTML = `<summary>▾ โอนครบแล้ว ${closed.length} บิล</summary><div></div>`;
    closed.forEach(x => det.lastElementChild.appendChild(card(x)));
    box.appendChild(det);
  }
  if (typeof scatRender === 'function') scatRender();
}

if ($('#spQ')) $('#spQ').addEventListener('input', () => renderSplits());

/* ---------- 🤝 ยอดค้างจากบิลหาร: ใครค้างเรา · เราค้างใคร · เพื่อนค้างกันเอง (หักลบกันให้) ---------- */
const balOpen = {};
function balances() {
  const me = {}, pairs = {};
  debts().filter(d => d.splitId && isOpen(d)).forEach(d => {
    const p = me[d.person] = me[d.person] || { name: d.person, they: 0, me: 0, rows: [] };
    p[d.dir] += leftS(d);
    p.rows.push({ kind: 'debt', d, dir: d.dir, s: leftS(d), title: d.title || 'หารกัน', date: d.date });
  });
  splits().forEach(sp0 => (sp0.transfers || []).forEach(t => {
    if (t.from === ME || t.to === ME || t.done || !toS(t.amount)) return;
    const [a, b] = [t.from, t.to].sort((x, y) => x.localeCompare(y, 'th'));
    const k = a + '|' + b;
    const g = pairs[k] = pairs[k] || { a, b, ab: 0, ba: 0, rows: [] };
    if (t.from === a) g.ab += toS(t.amount); else g.ba += toS(t.amount);
    g.rows.push({ kind: 'tr', s: sp0, t, from: t.from, to: t.to, amt: toS(t.amount), title: sp0.title || 'หารกัน', date: sp0.date });
  }));
  return { me: Object.values(me), pairs: Object.values(pairs) };
}
function renderBalances() {
  const box = $('#spBal');
  if (!box) return;
  const { me, pairs } = balances();
  if (!me.length) { box.innerHTML = ''; return; }
  const W = who(ME);
  const card = (key, name, cls, amtTxt, sub, rows, btn) => `<details class="bal ${cls}" data-key="${esc(key)}"${balOpen[key] ? ' open' : ''}>
      <summary><span class="av">${esc(initial(name))}</span><div class="bal-mid"><b>${esc(name)}</b><small>${sub}</small></div><b class="bal-amt">${amtTxt}</b></summary>
      <div class="bal-rows">${rows}</div>${btn}</details>`;
  const row = (title, date, txt, txtCls, act) => `<div class="bal-r"><span>${esc(title)}<small>${fmtD(date)}</small></span><b class="${txtCls}">${txt}</b>${act}</div>`;
  const theyOwe = me.filter(p => p.they - p.me > 0).sort((x, y) => (y.they - y.me) - (x.they - x.me));
  const iOwe = me.filter(p => p.they - p.me < 0).sort((x, y) => (x.they - x.me) - (y.they - y.me));
  const even = me.filter(p => p.they === p.me);
  const meCard = p => {
    const net = p.they - p.me, both = p.they && p.me;
    const sub = both ? `ค้างเรา ${num(p.they)} · เราค้าง ${num(p.me)} → หักลบกันแล้ว` : `${p.rows.length} บิล`;
    const amt = net > 0 ? `ค้างเรา ${bahtS(net)}` : net < 0 ? `เราค้าง ${bahtS(-net)}` : 'หักลบกันพอดี';
    const rows = p.rows.sort((a, b) => String(a.date).localeCompare(String(b.date))).map(r => row(r.title, r.date, (r.dir === 'they' ? '+' : '−') + num(r.s), r.dir === 'they' ? 'in' : 'out',
      `<button type="button" class="mini" data-pay="${esc(r.d.id)}">✓ ${r.dir === 'they' ? 'ได้แล้ว' : 'จ่ายแล้ว'}</button>`)).join('');
    const how = net > 0 ? `${p.name} โอนให้${W} ${bahtS(net)}` : net < 0 ? `${W}โอนให้ ${p.name} ${bahtS(-net)}` : 'หักลบกันพอดี ไม่ต้องโอน';
    return card('me:' + p.name, p.name, net > 0 ? 'pos' : net < 0 ? 'neg' : 'zero', amt, sub, rows,
      `<div class="bal-foot">${both ? `<p class="bal-net">${num(p.they)} − ${num(p.me)} = <b>${bahtS(Math.abs(net))}</b> · ${esc(how)}</p>` : ''}<button type="button" class="mini bal-clear" data-clear="${esc(p.name)}">✅ เคลียร์กันแล้ว${net ? ' (' + esc(how) + ')' : ''}</button></div>`);
  };
  const pairCard = g => {
    const net = g.ab - g.ba, [from, to] = net >= 0 ? [g.a, g.b] : [g.b, g.a];
    const both = g.ab && g.ba;
    const rows = g.rows.sort((a, b) => String(a.date).localeCompare(String(b.date))).map((r, i) => row(r.title, r.date, `${esc(r.from)} → ${esc(r.to)} ${num(r.amt)}`, '',
      `<button type="button" class="mini" data-tr="${esc(g.a + '|' + g.b)}|${i}">✓ โอนแล้ว</button>`)).join('');
    return card('pair:' + g.a + '|' + g.b, `${g.a} ↔ ${g.b}`, 'pair', net ? `${esc(from)} → ${esc(to)} ${bahtS(Math.abs(net))}` : 'หักลบกันพอดี',
      both ? `${esc(g.a)}→${esc(g.b)} ${num(g.ab)} · ${esc(g.b)}→${esc(g.a)} ${num(g.ba)} → หักลบกันแล้ว` : `${g.rows.length} บิล`, rows,
      `<div class="bal-foot"><button type="button" class="mini bal-clear" data-clearpair="${esc(g.a + '|' + g.b)}">✅ เคลียร์กันแล้ว</button></div>`);
  };
  box.innerHTML = (theyOwe.length ? `<h3>💰 ใครค้าง${esc(W)} <small>${bahtS(theyOwe.reduce((s, p) => s + p.they - p.me, 0))}</small></h3>${theyOwe.map(meCard).join('')}` : '')
    + (iOwe.length ? `<h3>🙏 ${esc(W)}ค้างใคร <small>${bahtS(iOwe.reduce((s, p) => s + p.me - p.they, 0))}</small></h3>${iOwe.map(meCard).join('')}` : '')
    + (even.length ? even.map(meCard).join('') : '');   // เพื่อนค้างกันเอง: ไม่แสดง (เจ้าของขอเฉพาะยอดของเรา)
  box.__pairs = pairs;
}
if ($('#spBal')) {
  $('#spBal').addEventListener('toggle', e => { const d = e.target; if (d.classList && d.classList.contains('bal')) balOpen[d.dataset.key] = d.open; }, true);
  $('#spBal').addEventListener('click', async e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.pay) {   // จ่าย/ได้รายบิล
      const d = debts().find(x => x.id === b.dataset.pay);
      if (!d) return;
      const amt = leftS(d);
      payDebt(d, amt, today(), 'ครบ');
      await saveDocs([d]);
      toast(`✓ ${d.title || 'หารกัน'} ${d.dir === 'they' ? d.person + ' จ่ายแล้ว' : 'เราจ่าย ' + d.person + ' แล้ว'} ${bahtS(amt)}`, async () => { d.payments.pop(); d.status = 'open'; await saveDocs([d]); });
    }
    if (b.dataset.clear) {   // เคลียร์ทุกบิลกับคนนี้ (หักลบกันแล้วจ่ายส่วนต่าง)
      const name = b.dataset.clear;
      const list = debts().filter(d => d.splitId && d.person === name && isOpen(d));
      const they = list.filter(d => d.dir === 'they').reduce((s, d) => s + leftS(d), 0), mine = list.filter(d => d.dir === 'me').reduce((s, d) => s + leftS(d), 0);
      const net = they - mine;
      if (!(await askOk(`เคลียร์กับ ${name} ทั้งหมด ${list.length} บิล?\n${they && mine ? `หักลบกัน ${num(they)} − ${num(mine)} แล้ว ` : ''}${net > 0 ? `${name} โอนให้เรา ${bahtS(net)}` : net < 0 ? `เราโอนให้ ${name} ${bahtS(-net)}` : 'ไม่ต้องโอน'} แล้วใช่ไหม?`))) return;
      const both = they && mine;
      list.forEach(d => payDebt(d, leftS(d), today(), both ? 'หักลบ' : 'ครบ'));
      await saveDocs(list);
      toast(`✅ เคลียร์กับ ${name} แล้ว`, async () => { list.forEach(d => { d.payments.pop(); d.status = 'open'; }); await saveDocs(list); });
    }
    if (b.dataset.tr || b.dataset.clearpair) {   // เพื่อนโอนกันเอง
      const pairs = $('#spBal').__pairs || [];
      const [a, c, i] = (b.dataset.tr || b.dataset.clearpair).split('|');
      const g = pairs.find(x => x.a === a && x.b === c);
      if (!g) return;
      const rows = b.dataset.tr ? [g.rows[+i]] : g.rows;
      if (b.dataset.clearpair && !(await askOk(`${a} กับ ${c} เคลียร์กันแล้ว (${rows.length} บิล)?`))) return;
      rows.forEach(r => { r.t.done = true; });
      const docs = [...new Set(rows.map(r => r.s))];
      await saveDocs(docs);
      toast(b.dataset.tr ? `✓ ${rows[0].from} → ${rows[0].to} โอนแล้ว` : `✅ ${a} กับ ${c} เคลียร์กันแล้ว`, async () => { rows.forEach(r => { r.t.done = false; }); await saveDocs(docs); });
    }
  });
}

let dId = '', dSlipFor = null;
function openDetail(id) {
  dId = id;
  paintDetail();
  if (!$('#dDlg').open) $('#dDlg').showModal();
}
function paintDetail() {
  const s = splits().find(x => x.id === dId);
  if (!s) { if ($('#dDlg').open) $('#dDlg').close(); return; }
  const sIc = (typeof scatIcon === 'function' && scatIcon(s)) || '🍜';
  $('#dTitle').textContent = sIc + ' ' + s.title;
  $('#dMeta').textContent = `${fmtD(s.date)} · รวม ${bahtS(toS(s.total))} · ${(s.people || []).length} คน`;
  // ใบเสร็จ
  const pics = (s.bills || []).filter(b => b.file);
  $('#dPics').innerHTML = pics.map(b => `<a href="${esc(b.file.url)}" target="_blank" rel="noopener" class="s-rthumb">${b.file.thumb ? `<img src="${b.file.thumb}" alt="">` : '🧾'}<small>${esc(b.title || 'ใบเสร็จ')}</small></a>`).join('');
  $('#dPics').hidden = !pics.length;
  // รายการ + ส่วนของแต่ละคน (พร้อมว่าแต่ละคนกินอะไร)
  const share = {}, eaten = {};
  const bills = s.bills || [];
  (s.bills || []).forEach(b => Object.entries(b.shares || {}).forEach(([p, v]) => { share[p] = (share[p] || 0) + toS(v); }));
  const whoList = (w, people) => !w || !w.length ? '-' : people && w.length === people.length ? 'ทุกคน' : w.map(who).join(', ');
  $('#dItems').innerHTML = bills.map(b => {
    const totS = toS(b.total) || Object.values(b.shares || {}).reduce((x, v) => x + toS(v), 0);
    const head = `<div class="di-h">${bills.length > 1 ? `<b>${esc(b.title || 'บิล')}</b>` : ''}<small>จ่ายไปก่อน: ${esc(who(b.payer || ME))}</small></div>`;
    let body = '';
    if (b.method === 'menu') {
      const items = (b.items || []).filter(it => it.name || toS(it.price));
      const isOldDisc = it => DISC_RE.test(it.name || '') && !(it.who || []).filter(p => (s.people || []).includes(p)).length;
      const subS = items.reduce((x, it) => x + (isOldDisc(it) ? 0 : itemNetS(it)), 0);
      items.forEach(it => {
        const w = (it.who || []).filter(p => (s.people || []).includes(p));
        // เช่น "น้ำเพอร่า 20−4" = ส่วนของคนนี้ 20 บาท ลด 4 บาท
        w.forEach(p => { const [pr, ds] = itemPartS(it, p, s.people || []); (eaten[p] = eaten[p] || []).push(esc(`${it.name || 'เมนู'} ${num(pr)}`) + (ds ? `<i class="neg">−${num(ds)}</i>` : '') + (w.length > 1 ? ` (หาร ${w.length})` : '')); });
      });
      const oldNames = oldDiscNames(b, s.people || []);
      body = items.map(it => isOldDisc(it)
        ? (toS(b.disc) ? '' : `<div class="di-r muted"><span>${esc(it.name)}<small>ยังไม่ได้หัก · กด แก้บิล แล้วใส่ในช่อง "ลด" ของเมนูนั้น</small></span><b>${bahtS(toS(it.price))}</b></div>`)
        : `<div class="di-r"><span>${esc(it.name || 'เมนู')}<small>${esc(whoList((it.who || []).filter(p => (s.people || []).includes(p)), s.people))}</small>${toS(it.disc) ? `<em class="di-off">🏷 ลด ${num(toS(it.disc))}${it.discNote ? ' · ' + esc(it.discNote) : ''}</em>` : ''}</span><b>${toS(it.disc) ? `<s>${num(toS(it.price))}</s> ` : ''}${bahtS(itemNetS(it))}</b></div>`).join('') +
        ((b.svc || b.vat || toS(b.disc)) ? `<div class="di-r sub sum"><span>รวมค่าอาหาร</span><b>${bahtS(subS)}</b></div>` : '') +
        (b.svc ? `<div class="di-r sub"><span>Service 10%</span><b>${bahtS(Math.round(subS * 0.1))}</b></div>` : '') +
        (b.vat ? `<div class="di-r sub"><span>VAT 7%</span><b>${bahtS(Math.round(subS * (b.svc ? 1.1 : 1) * 0.07))}</b></div>` : '') +
        (toS(b.disc) ? (Array.isArray(b.discs) && b.discs.length && b.discs.reduce((x, d) => x + toS(d.a), 0) === toS(b.disc)
          ? b.discs.map(d => `<div class="di-r sub disc"><span>🏷 ${esc(d.n || 'ส่วนลด')}<small>หารตามสัดส่วนที่กิน</small></span><b>−${bahtS(toS(d.a))}</b></div>`).join('')
          : `<div class="di-r sub disc"><span>🏷 ${esc(oldNames || 'ส่วนลดท้ายบิล')}</span><b>−${bahtS(toS(b.disc))}</b></div>`) : '');
    } else if (b.method === 'unit' && typeof unitDetail === 'function') {
      body = unitDetail(b, s, eaten);
    } else if (b.method === 'custom') {
      body = `<div class="di-r"><span>ระบุยอดเองรายคน</span><b></b></div>`;
      Object.keys(b.shares || {}).forEach(p => { (eaten[p] = eaten[p] || []).push(esc(bills.length > 1 ? (b.title || 'บิล') + ' (ระบุเอง)' : 'ระบุยอดเอง')); });
    } else {
      const w = (b.who || []).filter(p => (s.people || []).includes(p));
      body = `<div class="di-r"><span>หารเท่ากัน ${w.length} คน<small>${esc(whoList(w, s.people))}</small></span><b>คนละ ${bahtS(w.length ? Math.round(totS / w.length) : 0)}</b></div>`;
      w.forEach(p => { (eaten[p] = eaten[p] || []).push(esc(bills.length > 1 ? (b.title || 'บิล') + ` (หาร ${w.length})` : `หาร ${w.length} คน`)); });
    }
    return `<div class="di-bill">${head}${body}<div class="di-r tot"><span>ยอดเต็ม${bills.length > 1 ? 'บิลนี้' : ''}</span><b>${bahtS(totS)}</b></div></div>`;
  }).join('') + (bills.length > 1 ? `<div class="di-r tot all"><span>รวมทุกบิล</span><b>${bahtS(toS(s.total))}</b></div>` : '') + discBox(bills, s.people || [], 'detail');
  $('#dShares').innerHTML = (s.people || []).map(p => `<div><span>${esc(who(p))}${eaten[p] && eaten[p].length ? `<small>${eaten[p].join(' · ')}</small>` : ''}</span><b>${bahtS(share[p] || 0)}</b></div>`).join('') +
    `<div class="tot"><span>รวม</span><b>${bahtS(Object.values(share).reduce((x, v) => x + v, 0))}</b></div>`;
  if (typeof poolDetail === 'function') $('#dItems').insertAdjacentHTML('beforeend', poolDetail(s));
  // การโอน
  const box = $('#dTr');
  box.innerHTML = (s.transfers || []).length ? '' : '<p class="hint">ไม่มีใครต้องโอน (ทุกคนจ่ายส่วนตัวเองแล้ว)</p>';
  (s.transfers || []).forEach((t, i) => {
    const mine = t.from === ME || t.to === ME;
    const d = mine ? splitDebt(s, t) : null;
    const amtS = toS(t.amount);
    const leftT = d ? leftS(d) : (t.done ? 0 : amtS);
    const paid = amtS - leftT;
    const slips = d ? (d.payments || []).filter(x => x.file) .map(x => x.file) : (t.file ? [t.file] : []);
    const el = document.createElement('div');
    el.className = 'd-tr' + (leftT ? '' : ' ok');
    const moved = d && (d.payments || []).some(x => x.moved);
    const verb = moved ? 'ย้ายไปยอดรวมกับเพื่อนแล้ว' : t.to === ME ? 'ได้รับแล้ว' : t.from === ME ? 'จ่ายแล้ว' : 'โอนแล้ว';
    el.innerHTML = `<div class="d-row"><span class="d-who">${esc(who(t.from))} <i>→</i> ${esc(who(t.to))}</span><b>${bahtS(amtS)}</b></div>
      <div class="meta">${leftT ? (paid ? `ได้แล้ว ${bahtS(paid)} · เหลือ ${bahtS(leftT)}` : 'ยังไม่ได้โอน') : '✓ ' + verb}${d && d.status === 'forgiven' ? ' · ไม่ทวงแล้ว' : ''}
        ${slips.map(f => ` <a class="tag ok" href="${esc(f.url)}" target="_blank" rel="noopener">สลิป</a>`).join('')}</div>
      ${leftT ? `<div class="btns"><button type="button" class="mini p">✓ ${verb}</button><button type="button" class="mini sl">📎 แนบสลิป</button>${d ? '<button type="button" class="mini pt">ทยอย…</button>' : ''}</div>`
        : (!d ? '<div class="btns"><button type="button" class="mini un">↩ ยังไม่ได้โอน</button></div>' : '')}`;
    const done = async file => {
      if (d) { payDebt(d, leftT, today(), file ? 'โอน' : 'ครบ', file); await saveDocs([d]); }
      else { t.done = true; if (file) t.file = file; await saveDocs([s]); }
      paintDetail();
      toast(`✓ ${t.from} → ${t.to} ${bahtS(leftT)}`);
    };
    const q = sel => el.querySelector(sel);
    if (q('.p')) q('.p').onclick = () => done(null);
    if (q('.sl')) q('.sl').onclick = () => { dSlipFor = done; $('#dSlip').click(); };
    if (q('.pt')) q('.pt').onclick = () => openPerson(t.from === ME ? t.to : t.from, true);
    if (q('.un')) q('.un').onclick = async () => { t.done = false; delete t.file; await saveDocs([s]); paintDetail(); };
    box.appendChild(el);
  });
  // ข้อความสรุปส่งเข้ากลุ่ม
  const menu = (s.bills || []).filter(b => b.method === 'menu').flatMap(b => (b.items || []).filter(it => it.name || toS(it.price)).map(it => `• ${it.name || 'เมนู'} ${num(toS(it.price))}${toS(it.disc) ? ' ลด ' + num(toS(it.disc)) : ''}${(it.who || []).length && (it.who || []).length < (s.people || []).length ? ' (' + it.who.map(whoMsg).join(', ') + ')' : ''}`));
  const lines = [`${sIc} ${s.title} (${fmtD(s.date)}) รวม ${fromS(toS(s.total)).toLocaleString('th-TH')} บาท`]
    .concat((() => { const all = menu.concat(typeof unitMsgLines === 'function' ? unitMsgLines(s) : []); return all.length ? ['', 'รายการ:'].concat(all) : []; })())
    .concat(typeof poolMsgLines === 'function' ? poolMsgLines(s) : [])
    .concat(['', 'ส่วนของแต่ละคน:'])
    .concat((s.people || []).map(p => `• ${whoMsg(p)} ${fromS(share[p] || 0).toLocaleString('th-TH')}`))
    .concat((s.transfers || []).length ? ['', 'โอนให้จบ:'].concat(s.transfers.map(t => { const d = t.from === ME || t.to === ME ? splitDebt(s, t) : null, l = d ? (isOpen(d) ? leftS(d) : 0) : t.done ? 0 : toS(t.amount); return `• ${whoMsg(t.from)} → ${whoMsg(t.to)} ${l && l < toS(t.amount) ? 'เหลือ ' + num(l) + ' บาท (จาก ' + num(toS(t.amount)) + ')' : Number(t.amount).toLocaleString('th-TH') + ' บาท' + (l ? '' : ' ✓')}`; })) : []);
  const msg = lines.join('\n');
  $('#dMsg').textContent = msg;
  const toMe = (s.transfers || []).filter(t => t.to === ME).map(t => { const d = splitDebt(s, t); return d ? (isOpen(d) ? leftS(d) : 0) : t.done ? 0 : toS(t.amount); }).filter(v => v > 0);   // ยอดที่ยังเหลือจริง (เดิม QR ใส่ยอดเต็มทั้งที่จ่ายมาแล้ว)
  if ($('#dQr')) { $('#dQr').hidden = !toMe.length; if (toMe.length) ppBox($('#dQr'), new Set(toMe).size === 1 ? toMe[0] : 0, s.title); }
  $('#dLine').href = 'https://line.me/R/share?text=' + encodeURIComponent(msg);
}
if ($('#dDlg')) {
  $('#dClose').onclick = () => { $('#dDlg').close(); history.replaceState(null, '', location.pathname); };
  $('#dEdit').onclick = () => { const s = splits().find(x => x.id === dId); if (s) { $('#dDlg').close(); openSplit(s); } };
  $('#dDel').onclick = async () => { const s = splits().find(x => x.id === dId); if (!s) return; sp = s; $('#sDel').onclick(); $('#dDlg').close(); };
  $('#dCopy').onclick = async () => { try { await navigator.clipboard.writeText($('#dMsg').textContent); $('#dCopy').textContent = '✓ คัดลอกแล้ว'; setTimeout(() => $('#dCopy').textContent = '📋 คัดลอก', 1500); } catch {} };
  $('#dSlip').addEventListener('change', async e => {
    const f = e.target.files[0]; e.target.value = '';
    if (!f || !dSlipFor) return;
    let p; try { p = await prepare(f); } catch (err) { uiAlert(err.message); return; }
    busyStart(p.thumb, 'rocket'); $('#busyMsg').textContent = 'กำลังเก็บสลิป…';
    try { const r = await api('owe_slip', { ...p, date: today(), label: 'หาร' }); await dSlipFor(r.file); }
    catch (err) { showStatus('แนบสลิปไม่สำเร็จ: ' + err.message); }
    finally { busyEnd(); dSlipFor = null; }
  });
  $('#spNew').onclick = () => openSplit();
  $('#spSnap').onclick = () => { openSplit(); setTimeout(() => readReceiptFor(sp.bills[0]), 60); };
  // เปิดจากลิงก์ split.html#<id>
  const h = location.hash.slice(1);
  if (/^new\?/.test(h)) setTimeout(async () => {   // 🍜 "หารรายการนี้" จากหน้าเงิน: ใส่ชื่อ ยอด วันที่ให้ · บันทึกแล้วรายจ่ายเดิมถูกแทนด้วยส่วนของเรา
    const q = new URLSearchParams(h.slice(4)); history.replaceState(null, '', location.pathname);
    await openSplit();
    const f = $('#sForm').elements;
    sp.title = q.get('t') || ''; f.title.value = sp.title;
    if (/^\d{4}-\d{2}-\d{2}$/.test(q.get('d') || '')) { sp.date = q.get('d'); f.date.value = sp.date; }
    if (sp.bills[0]) sp.bills[0].total = q.get('a') || '';
    sp.fromMoney = q.get('mid') || '';
    paintSplit();
    setTimeout(() => { const n = $('#sNewP'); n && n.focus(); }, 80);
    toast('เลือกคนที่หารด้วย แล้วกดบันทึก · รายจ่ายเดิมจะเหลือแค่ส่วนของคุณ');
  }, 300);
  else if (h) setTimeout(() => { if (splits().some(x => x.id === h)) openDetail(h); }, 300);
}

/* 📅 แผ่นรับคืน: ปุ่ม วันนี้ / เมื่อวาน ข้างช่องวันที่ (ช่องวันที่ของเครื่องถูกตัดบนจอเล็ก) */
(() => {
  const pd = $('#pDate'); if (!pd || pd.dataset.chips) return; pd.dataset.chips = '1';
  const row = document.createElement('div'); row.className = 'when-chips p-dchips'; row.setAttribute('role', 'group'); row.setAttribute('aria-label', 'เลือกวันที่รับคืน');
  row.innerHTML = '<button type="button" data-dd="0">วันนี้</button><button type="button" data-dd="1">เมื่อวาน</button><button type="button" data-dd="x">เลือกวัน…</button>';
  (pd.closest('.row') || pd.parentNode).after(row);
  const mark = () => { const y = new Date(today() + 'T12:00:00'); y.setDate(y.getDate() - 1); row.querySelectorAll('[data-dd]').forEach(b => b.classList.toggle('on', b.dataset.dd === '0' ? pd.value === today() : b.dataset.dd === '1' ? pd.value === ymd(y) : !!pd.value && pd.value !== today() && pd.value !== ymd(y))); };
  row.onclick = e => {
    const b = e.target.closest('[data-dd]'); if (!b) return;
    if (b.dataset.dd === 'x') { try { pd.showPicker(); } catch (er) { pd.focus(); } return; }
    const d = new Date(today() + 'T12:00:00'); d.setDate(d.getDate() - Number(b.dataset.dd)); pd.value = ymd(d); mark();
  };
  pd.addEventListener('change', mark); pd.addEventListener('focus', mark);
  new MutationObserver(mark).observe(pd.closest('dialog') || document.body, { attributes: true, attributeFilter: ['open'] });
})();

// เริ่มทำงานหลังประกาศทุกฟังก์ชัน/ค่าคงที่แล้ว (เดิมเรียกกลางไฟล์ ทำให้ split.html พังทั้งหน้า: splitDebt ยังไม่ถูกประกาศ)
rerender();
/* ===================== 👥 เพื่อนในแมวกวัก + 🔗 ค้างกันที่ลิงก์ถึงกัน (หลังบ้าน Friend.gs · ข้อมูลอยู่ตรงกลาง เพื่อนเห็นในเว็บของเขา) ===================== */
/* 💸 "ไม่ทวงแล้ว" ที่กดจากเว็บ (หรือเครื่องอื่น) → ยอดที่เหลือเป็นรายจ่ายหมวด อื่นๆ เหมือนกดในแอป · id คงที่ fdf<id> = ไม่จดซ้ำ */
const FDF_FROM = '2026-12-03';   // ก่อนวันนี้แอปจดด้วย id สุ่ม ไม่ย้อนจด (กันซ้ำ)
function fdfMark(id) { const s = LS.get('fdfDone', []); if (!s.includes(id)) { s.push(id); LS.set('fdfDone', s.slice(-300)); } }
function fdfSync() {
  if (!FRD || typeof moneyPut !== 'function' || typeof items === 'undefined') return;
  const done = LS.get('fdfDone', []);
  FRD.debts.filter(x => x.status === 'forgiven' && x.dir === 'they' && x.forgivenS > 0 && String(x.closed || '') >= FDF_FROM && !done.includes(x.id)).forEach(x => {
    fdfMark(x.id);
    if (items.some(m => m.id === 'fdf' + x.id)) return;
    moneyPut('fdf' + x.id, { date: x.closed || today(), amount: String(fromS(x.forgivenS)), note: 'ไม่ทวงแล้ว · ' + x.with.name + (x.title ? ' (' + x.title + ')' : ''), cat: 'อื่นๆ' });
  });
}
/* คนที่เชื่อมชื่อแล้วรวมอยู่ในการ์ดคนนั้น (ไม่นับซ้ำในกล่องเพื่อน/ยอดหัว) */
function frOpen() { const lu = new Set(persons().map(a => a.uid)), o = FRD ? FRD.debts.filter(x => x.status === 'open' && !lu.has(x.with.uid)) : []; return { list: o, getS: o.filter(x => x.dir === 'they').reduce((s, x) => s + x.leftS, 0), oweS: o.filter(x => x.dir === 'me').reduce((s, x) => s + x.leftS, 0) }; }
function frSet(r) {
  if (r.fr) { FRD = r.fr; LS.set('frData', FRD); } if (r.docs) { owe = r.docs; LS.set('owe', owe); } if (r.msg) toast(r.msg); rerender();
  fdfSync();
  // 🔗 เพื่อนตีกลับรายการที่ส่งไป = ดึงกลับเป็นของส่วนตัวให้เอง (ยอดไม่หาย)
  const back = FRD ? FRD.debts.filter(x => x.status === 'back' && x.src) : [];
  if (back.length && !frSet.busy) { frSet.busy = true; api('money_fr', { op: 'unshare', ids: back.map(x => x.id) }).then(frSet).catch(e => console.warn(e)).finally(() => { frSet.busy = false; }); }
  if ($('#pDlg') && $('#pDlg').open && typeof paintPerson === 'function') paintPerson();
  return r;
}
async function syncFr() { try { frSet(await api('money_fr', { op: 'friends' })); } catch (e) { if (!/LINE ของคุณ/.test(e.message)) console.warn(e); } }
async function frOp(op, body, btn, opt) {
  if (btn) btn.disabled = true;
  try { return frSet(await api('money_fr', Object.assign({ op }, body || {}), opt)); }
  catch (e) { showStatus(e.message); throw e; }
  finally { if (btn) btn.disabled = false; }
}
/* 📜 ข้อความประวัติการส่ง */
function frLogT(x, nm) {
  const n = x.items.length, sum = x.items.reduce((a, i) => a + (i.s || 0), 0), what = `${n} รายการ ${bahtS(sum)}`, tt = x.items.slice(0, 3).map(i => esc(i.t)).filter(Boolean).join(', ');
  const T = { sent: x.byMe ? `📤 ส่งให้ ${esc(nm)} ยืนยัน ${what}` : `📥 ${esc(nm)} ส่งมาให้ยืนยัน ${what}`, ack: x.byMe ? `✅ คุณยืนยัน ${what}` : `✅ ${esc(nm)} ยืนยันแล้ว ${what}`,
    back: x.byMe ? `↩️ คุณแจ้งว่าไม่ใช่ของคุณ ${what}` : `↩️ ${esc(nm)} แจ้งว่าไม่ใช่ของเขา ${what}`, pull: x.byMe ? `🔙 ดึงกลับเป็นของส่วนตัว ${what}` : `🔙 ${esc(nm)} ดึงกลับ ${what}` };
  return (T[x.ev] || esc(x.ev)) + (tt ? `<br><small class="meta">${tt}</small>` : '');
}
function frLogAt(t) { const d = new Date(String(t).replace(' ', 'T') + '+07:00'); return isNaN(d) ? String(t) : d.toLocaleString('th-TH', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); }
function frTagT(x) { return x.app === false ? '⏳ ยังไม่เคยเปิด' : x.oa === false ? '🔕 ไม่ได้รับแจ้งเตือน' : x.app && x.oa ? '✅ ใช้แล้ว' : ''; }
function frHead(x) { return x.dir === 'they' ? `${esc(x.with.name)} ยืมเรา` : `เรายืม ${esc(x.with.name)}`; }   // function (ไม่ใช่ const) = เรียกได้ตั้งแต่ rerender() ตอนโหลด (เคย error ตอนมีข้อมูลเพื่อนในเครื่อง)
function renderFr() {
  const box = $('#owFr'); if (!box) return;
  if (!FRD) { box.innerHTML = ''; return; }
  const fo = frOpen(); fo.list = fo.list.filter(x => !(x.ack === false && !x.byMe));   // รอเรายืนยัน = อยู่กล่องยืนยันด้านบนแล้ว ไม่ขึ้นซ้ำ
  if (!fo.list.length) {   // 👥 v221 ไม่มียอดกับเพื่อน = ไม่ขึ้นกล่อง เหลือปุ่มเล็กแถวเดียว
    box.innerHTML = `<div class="ow-fr-b ow-fr-mini">${FRD.friends.length ? '<button type="button" class="mini" id="frNewB">+ จดกับเพื่อนในแมวกวัก</button>' : ''}<button type="button" class="mini" id="frInvB">👥 ชวนเพื่อน / รายชื่อ</button></div>`;
    const nb0 = $('#frNewB'); if (nb0) nb0.onclick = () => ($('#oDlg') ? openLoan('they') : frNew());
    $('#frInvB').onclick = () => frPeople();
    return;
  }
  box.innerHTML = `<section class="ow-fr"><div class="ow-fr-h"><b>👥 เพื่อนในแมวกวัก</b><small>${FRD.friends.length} คน · ยอดขึ้นทั้งสองฝั่ง</small></div>
    ${fo.list.map(x => `<div class="ow-fr-r"><div class="grow"><b>${frHead(x)}</b><div class="meta">${esc([x.title, fmtD(x.date), x.due ? 'นัดคืน ' + fmtD(x.due) : '', x.paidS ? 'คืนแล้ว ' + bahtS(x.paidS) : ''].filter(Boolean).join(' · '))}</div>
      ${x.with.app === false ? `<div class="meta warn">⏳ ${esc(x.with.name)}ยังไม่เคยเปิดเว็บ จะเห็นเมื่อเปิดครั้งแรก</div>` : ''}
      ${x.toldS ? `<div class="meta warn">${x.dir === 'they' ? esc(x.with.name) + ' แจ้งคืน ' + bahtS(x.toldS) + ' เช็กแล้วกดยืนยัน' : 'แจ้งคืนแล้ว ' + bahtS(x.toldS) + ' รอยืนยัน'}${frHow(x) ? ' · ' + frHow(x) : ''}</div>` : ''}</div>
      <b class="${x.dir === 'they' ? 'in' : 'out'}">${bahtS(x.leftS)}</b>
      <div class="btns">${x.dir === 'they' && x.toldS ? `${frSlipBtn(x)}<button type="button" class="mini" data-fa="no:${x.id}">ยังไม่ได้รับ</button><button type="button" class="mini pri" data-fa="ok:${x.id}">ยืนยันได้รับ</button>`
        : x.dir === 'they' ? `<button type="button" class="mini" data-fa="more:${x.id}">อื่นๆ</button>${x.ack === false && x.byMe ? '<span class="meta warn">รอ ' + esc(x.with.name) + ' ยืนยัน</span>' : `<button type="button" class="mini pri" data-fa="got:${x.id}">ได้รับเงินแล้ว</button>`}`
        : `<button type="button" class="mini" data-fa="more:${x.id}">อื่นๆ</button>${x.leftS > x.toldS ? `<button type="button" class="mini pri" data-fa="pay:${x.id}">แจ้งว่าคืนแล้ว</button>` : ''}`}</div></div>`).join('')}
    ${!fo.list.length ? `<p class="hint">${FRD.friends.length ? 'ไม่มียอดค้างกับเพื่อน · รายการเดิมด้านบนกด 🔗 ในหน้าคนนั้นเพื่อลิงก์กับเพื่อนได้' : 'ชวนเพื่อนที่ใช้ LINE มาเป็นเพื่อนกัน จดยืม-คืนแล้วเพื่อนเห็นยอดและกดแจ้งคืนได้เอง'}</p>` : ''}
    <div class="ow-fr-b">${FRD.friends.length ? '<button type="button" class="mini pri" id="frNewB">+ จดกับเพื่อน</button>' : ''}<button type="button" class="mini" id="frInvB">ชวนเพื่อน / รายชื่อ</button></div></section>`;
  box.querySelectorAll('[data-fa]').forEach(b => b.onclick = () => { const [k, id] = b.dataset.fa.split(':'); frAct(k, FRD.debts.find(x => x.id === id), b); });
  const nb = $('#frNewB'); if (nb) nb.onclick = () => ($('#oDlg') ? openLoan('they') : frNew());   // ฟอร์มเดียวกับ ให้ยืม/ยืมเขา (เลือกเพื่อน 🔗 = ส่งให้เห็น)
  $('#frInvB').onclick = () => frPeople();
}
function frDlg(html, bind) { const d = $('#frDlg'); $('#frForm').innerHTML = html; bind(d); if (!d.open) d.showModal(); return d; }
/** 💵/🏦 วิธีคืนที่เพื่อนแจ้ง + ปุ่มดูสลิป (v223 · BACKEND 89) */
function frHow(x) { const t = (x.pays || []).filter(p => p.st === 'told'); if (!t.length) return ''; const s = t.find(p => p.slip); return s ? (s.chk ? '✅ สลิปตรง' : '⚠️ ' + (s.why || 'โอน · มีสลิป')) : t.every(p => p.via === 'cash') ? '💵 เงินสด' : t.some(p => p.via === 'transfer') ? '🏦 โอน · ไม่มีสลิป' : ''; }
/** ✅ ยอดที่แมวตรวจสลิปแล้วปิดให้ใน 7 วัน (ฝั่งคนให้ยืม) → ดูสลิป / บอกว่ายังไม่ได้รับ (v224 · BACKEND 90) */
function frAutos(F) { const lim = Date.now() - 7 * 864e5, out = []; (F ? F.debts : []).forEach(x => { if (x.dir === 'they') (x.pays || []).forEach(p => { if (p.auto && p.st === 'ok' && new Date(p.at + 'T00:00:00+07:00') >= lim) out.push({ x, p }); }); }); return out; }
function frSlipBtn(x, attr) { const p = (x.pays || []).find(q => q.st === 'told' && q.slip); return p ? `<button type="button" class="mini" ${attr || 'data-fslip'}="${esc(x.id)}:${esc(p.id)}">🧾 ดูสลิป</button>` : ''; }
async function frShowSlip(v, btn) {
  const [id, pid] = String(v).split(':'); if (btn) btn.disabled = true;
  try { const r = await api('money_fr', { op: 'slip', id, pid }); frDlg(`<h2>🧾 สลิปที่แจ้งคืน</h2><img src="data:image/jpeg;base64,${r.data}" alt="สลิป" style="width:100%;border-radius:12px;max-height:70vh;object-fit:contain"><div class="dlg-actions"><span class="spacer"></span><button type="button" class="primary" data-x>ปิด</button></div>`, d => { d.querySelector('[data-x]').onclick = () => d.close(); }); }
  catch (e) { showStatus(e.message); } finally { if (btn) btn.disabled = false; }
}
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-fslip]'); if (b) { e.stopPropagation(); frShowSlip(b.dataset.fslip, b); } });
/** แจ้งคืนเพื่อน: ยอด + 💵 เงินสด / 🏦 โอน (แนบสลิปได้) แบบหารในกลุ่ม · คืน {s, via, slip} */
/* 💳 โอนคืนเพื่อน: บัญชี/QR ที่เพื่อนตั้งไว้ (ชุดเดียวกับเว็บกลุ่ม) · QR ใส่ยอดให้ */
const ppCrc = s => { let c = 0xFFFF; for (let i = 0; i < s.length; i++) { c ^= s.charCodeAt(i) << 8; for (let j = 0; j < 8; j++) c = c & 0x8000 ? ((c << 1) ^ 0x1021) & 0xFFFF : (c << 1) & 0xFFFF; } return c.toString(16).toUpperCase().padStart(4, '0'); };
function emvAmount(s, amountS) {
  const t = []; let i = 0;
  while (i < s.length) { const id = s.substr(i, 2), n = parseInt(s.substr(i + 2, 2), 10); if (!/^\d\d$/.test(id) || isNaN(n)) return ''; t.push([id, s.substr(i + 4, n)]); i += 4 + n; }
  if (i !== s.length) return '';
  const f = t.filter(x => x[0] !== '54' && x[0] !== '63');
  const p = f.find(x => x[0] === '01'); if (p) p[1] = '12'; else f.splice(1, 0, ['01', '12']);
  let at = f.findIndex(x => +x[0] > 54); if (at < 0) at = f.length;
  f.splice(at, 0, ['54', (amountS / 100).toFixed(2)]);
  const str = f.map(x => x[0] + String(x[1].length).padStart(2, '0') + x[1]).join('') + '6304';
  return str + ppCrc(str);
}
async function frPayTo(d, id) {
  const box = d.querySelector('#fpTo'), inp = d.querySelector('[name=a]'); let pay, wait, r0;
  try { r0 = await api('money_fr', { op: 'payto', id }); pay = r0.pay || {}; wait = r0.wait; } catch (e) { box.hidden = true; return; }
  if (!box.isConnected) return;
  if (wait) {   // ครั้งแรกกับเพื่อนคนนี้: ให้เขากดถูกต้องก่อน 1 ครั้ง
    box.innerHTML = `<b>รอ ${esc(r0.who)} กด "ถูกต้อง" ก่อน 1 ครั้ง</b><small>แล้วบัญชีกับ QR ของเขาจะขึ้นตรงนี้ ครั้งต่อไปไม่ต้องรออีก</small><button type="button" class="mini pri" data-ask>ส่งลิงก์ให้เขากด</button>`;
    box.querySelector('[data-ask]').onclick = async e => { const text = 'แมวกวัก: เราจดไว้ว่ายังค้างเงินเธออยู่ ช่วยเปิดลิงก์นี้แล้วกด "ถูกต้อง" ให้หน่อย เราจะได้เห็นบัญชีไว้โอนคืน ' + r0.url; try { if (navigator.share) { await navigator.share({ text }); return; } } catch (x) { if (x.name === 'AbortError') return; } try { await navigator.clipboard.writeText(text); e.target.textContent = '✓ คัดลอกข้อความแล้ว'; } catch (x) { showStatus('คัดลอกไม่ได้'); } };
    return;
  }
  if (!pay.bank && !pay.pp && !pay.qr) { box.innerHTML = `<small>${pay.qrImg ? 'เพื่อนตั้งเป็นรูป QR ไว้ เปิดดูได้ในเว็บแมวกวักใน LINE' : 'เพื่อนยังไม่ได้ตั้งบัญชีรับเงิน ถามเลขจากเขาได้เลย'}</small>`; return; }
  const line = (t, v, c) => `<div class="fp-ln"><span><b>${esc(v)}</b><small>${esc(t)}</small></span><button type="button" class="mini" data-cp="${esc(c)}">คัดลอก</button></div>`;
  box.innerHTML = (pay.bank ? line(pay.bank.name + (pay.bank.holder ? ' · ' + pay.bank.holder : ''), pay.bank.acct, pay.bank.acct) : '') + (pay.pp ? line('พร้อมเพย์', pay.pp, pay.pp) : '') + (pay.pp || pay.qr ? '<img class="fp-qr" alt="QR โอนคืนเพื่อน"><small class="fp-c"></small>' : '');
  box.querySelectorAll('[data-cp]').forEach(b => b.onclick = async () => { try { await navigator.clipboard.writeText(b.dataset.cp); b.textContent = '✓ แล้ว'; } catch (e) { b.textContent = 'กดค้างที่เลข'; } setTimeout(() => { b.textContent = 'คัดลอก'; }, 1800); });
  const im = box.querySelector('.fp-qr'), draw = () => {
    const s = toS(inp.value), t = s > 0 ? (pay.qr ? emvAmount(pay.qr, s) : ppPayload(pay.pp, s)) : ''; im.hidden = !t; box.querySelector('.fp-c').textContent = t ? 'สแกนหรือบันทึกรูปไปเปิดในแอปธนาคาร · ใส่ยอด ' + bahtS(s) + ' ให้แล้ว' : ''; if (!t) return;
    const q = qrcode(0, 'M'); q.addData(t); q.make(); const n = q.getModuleCount(), c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = (n + 8) * 8; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#0b2c5f'; for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) g.fillRect((k + 4) * 8, (r + 4) * 8, 8, 8); im.src = c.toDataURL('image/png');
  };
  if (im) { try { draw(); inp.addEventListener('input', () => { try { draw(); } catch (e) { im.hidden = true; } }); } catch (e) { im.hidden = true; } }
}
function frPayDlg(title, max, id) {
  let via = 'transfer', slip = null;
  return new Promise(res => frDlg(`<h2 tabindex="-1" autofocus>${esc(title)}</h2><label>จำนวนเงิน (เหลือ ${bahtS(max)}) <input name="a" inputmode="decimal" value="${fromS(max)}"></label>
    <div class="lbl" style="margin-top:6px">คืนแบบไหน</div>
    <div class="chips" id="fpVia" style="margin:0;padding:2px 0 4px"><button type="button" class="chip on" data-v="transfer">🏦 โอน</button><button type="button" class="chip" data-v="cash">💵 เงินสด</button></div>
    <div id="fpTo" class="fp-to" role="status"><small>กำลังหาบัญชีของเพื่อน…</small></div>
    <div id="fpSlipRow" style="display:flex;gap:8px;align-items:center;margin-top:8px"><button type="button" class="mini pri" id="fpSlip">📎 แนบสลิป</button><span class="meta" id="fpSlipT">แนบสลิปแล้วแมวตรวจให้ ถ้าตรงปิดยอดให้ทันที</span></div>
    <input type="file" accept="image/*" id="fpFile" hidden>
    <div class="dlg-actions"><span class="spacer"></span><button type="button" class="ghost" data-x>ยกเลิก</button><button type="button" class="primary" data-ok>แจ้งว่าคืนแล้ว</button></div>`, d => {
    if (id) frPayTo(d, id); else d.querySelector('#fpTo').remove();
    const row = d.querySelector('#fpSlipRow'), fi = d.querySelector('#fpFile');
    d.querySelectorAll('#fpVia [data-v]').forEach(b => b.onclick = () => { via = b.dataset.v; d.querySelectorAll('#fpVia [data-v]').forEach(x => x.classList.toggle('on', x === b)); row.style.display = via === 'cash' ? 'none' : 'flex'; const to = d.querySelector('#fpTo'); if (to) to.style.display = via === 'cash' ? 'none' : ''; });
    d.querySelector('#fpSlip').onclick = () => { fi.value = ''; fi.click(); };
    fi.onchange = async () => { const f = fi.files[0]; if (!f) return; try { slip = (await prepare(f)).data; d.querySelector('#fpSlip').textContent = '📎 เปลี่ยนรูป'; d.querySelector('#fpSlipT').textContent = '✓ แนบสลิปแล้ว'; } catch (e) { showStatus(e.message); } };
    d.querySelector('[data-x]').onclick = () => { d.close(); res(null); };
    d.querySelector('[data-ok]').onclick = () => { const s = toS(d.querySelector('[name=a]').value); if (s <= 0 || s > max) { showStatus('ยอดต้องไม่เกิน ' + bahtS(max)); return; } d.close(); res({ s, via, slip: via === 'cash' ? null : slip }); };
  }));
}
function frAmt(title, max) {
  return new Promise(res => frDlg(`<h2>${esc(title)}</h2><label>จำนวนเงิน (เหลือ ${bahtS(max)}) <input name="a" inputmode="decimal" value="${fromS(max)}"></label>
    <div class="dlg-actions"><span class="spacer"></span><button type="button" class="ghost" data-x>ยกเลิก</button><button type="button" class="primary" data-ok>ตกลง</button></div>`, d => {
    d.querySelector('[data-x]').onclick = () => { d.close(); res(0); };
    d.querySelector('[data-ok]').onclick = () => { const s = toS(d.querySelector('[name=a]').value); if (s <= 0 || s > max) { showStatus('ยอดต้องไม่เกิน ' + bahtS(max)); return; } d.close(); res(s); };
  }));
}
async function frAct(k, x, btn) {
  if (!x) return;
  try {
    if (k === 'ack') await frOp('ack', { ids: [x.id] }, btn, { done: '✓ ยืนยันแล้ว' });
    else if (k === 'rej') { if ((await askOk('แจ้ง ' + x.with.name + ' ว่ารายการ ' + bahtS(x.amtS) + ' ไม่ใช่ของคุณ?'))) await frOp('reject', { id: x.id }, btn); }
    else if (k === 'ok') await frOp('ok', { id: x.id }, btn);
    else if (k === 'no') { if ((await askOk('แจ้ง ' + x.with.name + ' ว่ายังไม่ได้รับเงิน ' + bahtS(x.toldS) + '?'))) await frOp('ok', { id: x.id, no: true }, btn); }
    else if (k === 'pay') { const r = await frPayDlg('คืนเงิน ' + x.with.name, x.leftS - x.toldS, x.id); if (r && r.slip) await aiGate(); if (r) await frOp('pay', Object.assign({ id: x.id, amtS: r.s, via: r.via }, r.slip ? { slip: r.slip } : {}), btn, r.slip ? { say: 'แมวกำลังตรวจสลิป… รอสักครู่', done: '✓ ส่งแล้ว' } : { say: 'กำลังแจ้ง ' + x.with.name + '…', done: '✓ แจ้งคืนแล้ว · รอ ' + x.with.name + ' ยืนยัน' }); }
    else if (k === 'got') { const s = await frAmt('ได้รับเงินคืนจาก ' + x.with.name, x.leftS); if (s) await frOp('pay', { id: x.id, amtS: s }, btn); }
    else if (k === 'more') {
      const del = x.byMe ? ['reject', 'ลบรายการนี้ (จดผิด)'] : x.dir === 'me' && !x.paidS ? ['reject', 'ไม่ใช่ของเรา (แจ้งเพื่อน)'] : null;
      frDlg(`<h2>${x.title ? esc(x.title) : frHead(x)}</h2><p class="hint">${frHead(x)} ${bahtS(x.amtS)} · ${fmtD(x.date)} · ${x.byMe ? 'เราเป็นคนจด' : esc(x.with.name) + 'เป็นคนจด'}</p>
        ${(x.pays || []).map(p => `<p class="hint">${fmtD(p.at)} คืน ${bahtS(p.amtS)} ${p.st === 'ok' ? '✓' : '(รอยืนยัน)'}</p>`).join('')}
        <div class="dlg-actions">${x.dir === 'they' ? '<button type="button" class="danger" data-f>ไม่ทวงแล้ว</button>' : ''}${del ? `<button type="button" class="danger" data-d>${del[1]}</button>` : ''}<span class="spacer"></span><button type="button" class="ghost" data-x>ปิด</button></div>`, d => {
        d.querySelector('[data-x]').onclick = () => d.close();
        const f = d.querySelector('[data-f]'); if (f) f.onclick = async () => {
          if (!(await askOk('ไม่ทวง ' + bahtS(x.leftS) + ' แล้ว? ยอดนี้จะปิดทั้งสองฝั่ง และจดเป็นรายจ่าย (หมวด อื่นๆ)'))) return;
          const r = await frOp('forgive', { id: x.id }, f); d.close();
          if (r.forgivenS && typeof moneyPut === 'function') { fdfMark(x.id); moneyPut('fdf' + x.id, { date: today(), amount: String(fromS(r.forgivenS)), note: 'ไม่ทวงแล้ว · ' + x.with.name + (x.title ? ' (' + x.title + ')' : ''), cat: 'อื่นๆ', created: new Date().toISOString() }); }
        };
        const dd = d.querySelector('[data-d]'); if (dd) dd.onclick = async () => { if ((await askOk(del[1] + '?'))) { await frOp('reject', { id: x.id }, dd); d.close(); } };
      });
    }
  } catch (e) {}
}
function frNew() {
  let dir = 'they';
  frDlg(`<h2>จดกับเพื่อนในแมวกวัก</h2>
    <div class="seg" id="frDir"><button type="button" data-v="they" class="on">💸 ให้เขายืม</button><button type="button" data-v="me">🙏 เรายืมเขา</button></div>
    <label>เพื่อน <select name="w">${FRD.friends.map(f => `<option value="${esc(f.uid)}">${esc(f.name)}</option>`).join('')}</select></label>
    <div class="row"><label>จำนวนเงิน <input name="a" inputmode="decimal" placeholder="0"></label><label>นัดคืน <input name="due" type="date"></label></div>
    <label>ค่าอะไร <input name="t" maxlength="60" placeholder="เช่น ค่าตั๋ว"></label>
    <p class="hint">เพื่อนได้รับแจ้งใน LINE และเห็นยอดในเว็บหารกันของเขา ถ้าจดผิด เพื่อนกด "ไม่ใช่ของฉัน" ได้</p>
    <div class="dlg-actions"><span class="spacer"></span><button type="button" class="ghost" data-x>ยกเลิก</button><button type="button" class="primary" data-ok>บันทึก</button></div>`, d => {
    d.querySelectorAll('#frDir button').forEach(b => b.onclick = () => { dir = b.dataset.v; d.querySelectorAll('#frDir button').forEach(x => x.classList.toggle('on', x === b)); });
    d.querySelector('[data-x]').onclick = () => d.close();
    d.querySelector('[data-ok]').onclick = async e => {
      const f = d.querySelector('form') || $('#frForm'), a = toS(f.a.value);
      if (a <= 0) { showStatus('ใส่จำนวนเงิน'); return; }
      try { await frOp('new', { with: f.w.value, dir, amtS: a, title: f.t.value.trim(), due: f.due.value }, e.target); d.close(); } catch (x) {}
    };
  });
}
function frPeople() {
  frDlg(`<h2>👥 เพื่อนในแมวกวัก</h2>
    ${(FRD.reqIn || []).length ? `<h3>🤝 ขอเป็นเพื่อนกับคุณ</h3>${FRD.reqIn.map(s => `<div class="fr-p"><span>${esc(s.name)}</span><span style="display:flex;gap:6px"><button type="button" class="mini" data-rno="${esc(s.uid)}">ไม่รับ</button><button type="button" class="mini pri" data-rok="${esc(s.uid)}">รับ</button></span></div>`).join('')}` : ''}
    <div class="fr-qr"><canvas id="frQrC" aria-label="QR ชวนเป็นเพื่อน"></canvas><p class="hint">ให้เพื่อนสแกนด้วยกล้องหรือ LINE หรือส่งลิงก์ไปในแชท เพื่อนกดแล้วเป็นเพื่อนกันทันที</p></div>
    <div class="dlg-actions"><button type="button" class="ghost" data-renew>ลิงก์ใหม่</button><span class="spacer"></span><button type="button" class="ghost" data-copy>คัดลอก</button><button type="button" class="primary" data-share>ส่งลิงก์</button></div>
    <h3>เพื่อน ${FRD.friends.length} คน</h3>
    ${FRD.friends.length ? '<p class="hint">✅ ใช้แล้ว · 🔕 ใช้แล้วแต่ยังไม่ได้แอด OA (ไม่ได้รับแจ้งเตือน) · ⏳ ยังไม่เคยเปิดเว็บ</p>' : ''}
    ${FRD.friends.map(f => `<div class="fr-p"><span>${esc(f.name)} <small>${frTagT(f)}</small></span><span>${f.app === false ? '<button type="button" class="mini" data-share>ส่งลิงก์</button>' : f.oa === false ? '<button type="button" class="mini" data-oa>ชวนแอด OA</button>' : ''}<button type="button" class="mini" data-del="${esc(f.uid)}">ลบ</button></span></div>`).join('') || '<p class="hint">ยังไม่มี</p>'}
    ${FRD.suggest.length ? `<h3>คนที่เคยอยู่กลุ่มเดียวกัน</h3>${FRD.suggest.map(s => `<div class="fr-p"><span>${esc(s.name)} <small>${esc([frTagT(s), ...s.groups].filter(Boolean).join(' · '))}</small></span>${s.sent ? '<small>ส่งคำขอแล้ว</small>' : `<button type="button" class="mini pri" data-add="${esc(s.uid)}">+ ขอเป็นเพื่อน</button>`}</div>`).join('')}` : ''}
    <div class="dlg-actions"><span class="spacer"></span><button type="button" class="ghost" data-x>ปิด</button></div>`, d => {
    try { const q = qrcode(0, 'M'); q.addData(FRD.url); q.make(); const n = q.getModuleCount(), c = d.querySelector('#frQrC'), cell = 6, pad = 3 * cell; c.width = c.height = n * cell + pad * 2; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#111'; for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) g.fillRect(pad + k * cell, pad + r * cell, cell, cell); } catch (e) {}
    d.querySelector('[data-x]').onclick = () => d.close();
    d.querySelector('[data-copy]').onclick = async () => { try { await navigator.clipboard.writeText(FRD.url); toast('คัดลอกลิงก์ชวนแล้ว'); } catch (e) { (await askText('คัดลอกลิงก์', FRD.url)); } };
    d.querySelectorAll('[data-oa]').forEach(b => b.onclick = async () => { const text = 'แอด LINE แมวกวักไว้นะ จะได้รับแจ้งตอนจดยืม-คืนกัน 🐱\n' + FRD.oaUrl; try { if (navigator.share) { await navigator.share({ text }); return; } } catch (e) { if (e.name === 'AbortError') return; } location.href = 'https://line.me/R/share?text=' + encodeURIComponent(text); });
    d.querySelectorAll('[data-share]').forEach(b => b.onclick = async () => { const text = 'มาเป็นเพื่อนกันในแมวกวัก จดยืม-คืนกันได้ ยอดขึ้นทั้งสองฝั่ง 🐱\n' + FRD.url; try { if (navigator.share) { await navigator.share({ text }); return; } } catch (e) { if (e.name === 'AbortError') return; } location.href = 'https://line.me/R/share?text=' + encodeURIComponent(text); });
    d.querySelector('[data-renew]').onclick = async e => { if ((await askOk('ขอลิงก์ใหม่? ลิงก์และ QR เดิมจะใช้ไม่ได้'))) { await frOp('code', {}, e.target).catch(() => {}); frPeople(); } };
    d.querySelectorAll('[data-add]').forEach(b => b.onclick = async () => { await frOp('add', { uid: b.dataset.add }, b).catch(() => {}); frPeople(); });
    d.querySelectorAll('[data-rok],[data-rno]').forEach(b => b.onclick = async () => { await frOp(b.dataset.rok ? 'accept' : 'decline', { uid: b.dataset.rok || b.dataset.rno }, b).catch(() => {}); frPeople(); });
    d.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => { const f = FRD.friends.find(x => x.uid === b.dataset.del); if ((await askOk('ลบ ' + f.name + ' ออกจากเพื่อน?'))) { await frOp('del', { uid: f.uid }, b).catch(() => {}); frPeople(); } });
  });
}
/** ลิงก์ค้างกันเดิม (ชื่อที่พิมพ์เอง) กับเพื่อนในแมวกวัก → ย้ายไปอยู่ตรงกลาง เพื่อนเห็นและกดแจ้งคืนได้ */
/** 🔗 ขั้น 1: "อ๊อก คือใครในแมวกวัก?" → ขั้น 2: ส่งรายการที่ยังค้างให้เพื่อนเห็นไหม */
function linkPerson(name, keep) {
  const cur = aliasOf(name), guess = cur ? FRD.friends.find(f => f.uid === cur.uid) : FRD.friends.find(f => nk(f.name) === nk(name));
  frDlg(`<h2>${esc(name)} คือใครในแมวกวัก?</h2>
    <label>เพื่อน <select name="w">${FRD.friends.map(f => `<option value="${esc(f.uid)}"${guess && guess.uid === f.uid ? ' selected' : ''}>${esc(f.name)}${guess && guess.uid === f.uid ? ' (น่าจะใช่)' : ''}</option>`).join('')}</select></label>
    <p class="hint">เชื่อมแล้วยอดของ ${esc(name)} กับเพื่อนคนนี้จะรวมเป็นการ์ดเดียว ยอดรวมไม่เปลี่ยน แก้หรือยกเลิกได้ทีหลัง · ยังไม่เป็นเพื่อน? ชวนจาก "ชวนเพื่อน / รายชื่อ" ก่อน</p>
    <div class="dlg-actions"><span class="spacer"></span><button type="button" class="ghost" data-x>ยกเลิก</button><button type="button" class="primary" data-ok>ต่อไป</button></div>`, dl => {
    dl.querySelector('[data-x]').onclick = () => dl.close();
    dl.querySelector('[data-ok]').onclick = async () => {
      const uidF = $('#frForm').w.value, f = FRD.friends.find(x => x.uid === uidF);
      const doc = Object.assign(cur || { id: 'al' + uid(), kind: 'person', name: name }, { uid: uidF, fname: f.name, at: today() });
      await saveDocs([doc]);
      shareStep(name, doc, dl);
    };
  });
}
function shareStep(name, al, dl) {
  const can = debts().filter(d => nk(d.person) === nk(name) && isOpen(d) && !d.gbill && !d.splitId);
  const sn = splitNet(name), snA = Math.abs(sn.net), snT = 'หารบิลรวม ' + sn.list.length + ' รายการ' + (sn.from ? ' (' + fmtD(sn.from) + (sn.to !== sn.from ? '–' + fmtD(sn.to) : '') + ')' : '');
  const kept = debts().filter(d => nk(d.person) === nk(name) && d.gbill && isOpen(d)).length;
  if (!can.length && !snA) { if (dl) dl.close(); toast(dl ? 'เชื่อม ' + name + ' กับ ' + al.fname + ' แล้ว' : 'ไม่มีรายการที่ส่งได้'); paintPerson(); return; }
  frDlg(`<h2>ส่งรายการที่ยังค้างให้ ${esc(al.fname)} เห็นด้วยไหม?</h2>
    ${can.map(d => `<label class="cchk"><input type="checkbox" name="s" value="${esc(d.id)}" checked><span>${esc(d.title || (d.dir === 'they' ? 'ยืม' : 'เรายืม'))} · ${d.dir === 'they' ? 'เขาค้าง' : 'เราค้าง'} ${bahtS(leftS(d))} <small>${fmtD(d.date)}</small></span></label>`).join('')}
    ${snA ? `<label class="cchk"><input type="checkbox" name="sp" checked><span>🧾 ${esc(snT)} · หักลบแล้ว ${sn.net > 0 ? 'เขาค้าง' : 'เราค้าง'} ${bahtS(snA)}</span></label>
      <details class="hint" style="margin:-4px 0 6px 30px"><summary>ดูรายการ</summary>${sn.list.map(d => `<div>${fmtD(d.date)} ${esc(d.title || 'หารกัน')} · ${d.dir === 'they' ? 'เขาค้าง' : 'เราค้าง'} ${bahtS(leftS(d))}</div>`).join('')}</details>` : ''}
    <p class="hint">รายการที่จบแล้วเก็บเป็นประวัติส่วนตัว ${esc(al.fname)} ไม่เห็น${snA ? ' · หารบิลส่งเป็นยอดเดียว ' + esc(al.fname) + ' ยืนยันครั้งเดียว บิลเดิมขึ้นว่า "ย้ายไปยอดรวมแล้ว"' : ''}${kept ? ' · บิลจากกลุ่ม LINE ' + kept + ' รายการอยู่ที่เว็บกลุ่ม' : ''} · ถ้า ${esc(al.fname)} ตีกลับ รายการจะกลับมาเป็นของคุณเอง</p>
    <label class="cchk"><input type="checkbox" name="n" checked><span>แจ้ง ${esc(al.fname)} ใน LINE (1 ข้อความ)</span></label>
    <div class="dlg-actions"><button type="button" class="ghost" data-x>${dl ? 'รวมแค่ในแอปของฉัน' : 'ยกเลิก'}</button><span class="spacer"></span><button type="button" class="primary" data-ok>ส่งให้ ${esc(al.fname)} ยืนยัน</button></div>`, d2 => {
    d2.querySelector('[data-x]').onclick = () => { d2.close(); if (dl) toast('เชื่อมแล้ว · รายการยังเป็นของส่วนตัว'); paintPerson(); };
    d2.querySelector('[data-ok]').onclick = async e => {
      const f = $('#frForm'), ids = [...f.querySelectorAll('[name=s]:checked')].map(x => x.value);
      const items = can.filter(d => ids.includes(d.id)).map(d => ({ src: { id: d.id, doc: d }, dir: d.dir, amtS: toS(d.amount), title: d.title || '', date: d.date, due: d.due || '',
        paid: (d.payments || []).map(x => ({ amtS: toS(x.amount), at: x.date })).filter(x => x.amtS > 0) }));
      const useSp = snA && f.sp && f.sp.checked;
      if (useSp) { const sid = 'spn' + uid(), sdoc = { id: sid, kind: 'debt', person: name, dir: sn.net > 0 ? 'they' : 'me', amount: fromS(snA), date: today(), title: snT, payments: [], status: 'open', created: today() };
        items.push({ src: { id: sid, doc: sdoc }, dir: sdoc.dir, amtS: snA, title: snT, date: today(), due: '', paid: [] }); }
      if (!items.length) { showStatus('เลือกอย่างน้อย 1 รายการ'); return; }
      try {
        await frOp('share', { with: al.uid, notify: f.n.checked, items, delOwe: true }, e.target, { say: 'กำลังส่งให้ ' + (al.fname || 'เพื่อน') + '… รอสักครู่', done: '✓ ส่งให้ ' + (al.fname || 'เพื่อน') + ' แล้ว · รอเขายืนยัน' });
        if (useSp) {   // บิลหารเดิม: ปิดยอดของคนนี้ว่า "ย้ายไปยอดรวมกับเพื่อนแล้ว" (ไม่นับซ้ำ · เพื่อนตีกลับ = ยอดรวมกลับมาเป็นของเราเอง)
          const ids = sn.list.map(d => d.id), mv = owe.filter(d => ids.includes(d.id)).map(d => Object.assign({}, d, { payments: (d.payments || []).concat([{ id: uid(), date: today(), amount: fromS(leftS(d)), via: 'ย้ายไปยอดรวมกับ ' + (al.fname || 'เพื่อน'), moved: 1 }]) }));
          if (mv.length) await saveDocs(mv);
        }
        d2.close(); rerender();
      } catch (x) {}
    };
  });
}
/** แก้การเชื่อม: เปลี่ยนเพื่อน / ยกเลิก (ดึงรายการที่ส่งไปกลับได้ถ้าเพื่อนยังไม่ยืนยัน) */
function editLink(name) {
  const al = aliasOf(name); if (!al) return;
  const sent = FRD ? FRD.debts.filter(x => x.src && nk(x.src.person) === nk(name) && x.with.uid === al.uid) : [];
  const pull = sent.filter(x => (x.ack === false || x.status === 'back') && !(x.pays || []).some(y => !y.byMe));
  frDlg(`<h2>${esc(name)} ↔ ${esc(al.fname)}</h2>
    <p class="hint">${sent.length ? 'ส่งให้ ' + esc(al.fname) + ' ไปแล้ว ' + sent.length + ' รายการ · ดึงกลับเป็นของส่วนตัวได้ ' + pull.length + ' รายการ' + (sent.length > pull.length ? ' · อีก ' + (sent.length - pull.length) + ' รายการ ' + esc(al.fname) + ' ยืนยัน/แจ้งคืนแล้ว จะอยู่ในส่วนเพื่อนต่อ' : '') : 'ยังไม่ได้ส่งรายการให้ ' + esc(al.fname)}</p>
    <div class="dlg-actions" style="flex-wrap:wrap"><button type="button" class="ghost" data-x>ปิด</button><span class="spacer"></span><button type="button" class="ghost" data-c>เปลี่ยนเป็นเพื่อนคนอื่น</button><button type="button" class="danger" data-u>ยกเลิกการเชื่อม</button></div>`, dl => {
    dl.querySelector('[data-x]').onclick = () => dl.close();
    const unlink = async (btn, then) => {
      if (pull.length && (await askOk('ดึงรายการที่ส่งให้ ' + al.fname + ' กลับเป็นของส่วนตัว ' + pull.length + ' รายการด้วยไหม?\nตกลง = ดึงกลับ · ยกเลิก = ปล่อยไว้กับเพื่อน แค่เลิกรวมชื่อ'))) { try { await frOp('unshare', { ids: pull.map(x => x.id) }, btn); } catch (e) { return; } }
      await delDocs([al.id]);
      if (then) then(); else { dl.close(); toast('ยกเลิกการเชื่อมแล้ว'); paintPerson(); }
    };
    dl.querySelector('[data-u]').onclick = async e => { if ((await askOk('ยกเลิกการเชื่อม ' + name + ' กับ ' + al.fname + '?'))) unlink(e.target); };
    dl.querySelector('[data-c]').onclick = e => unlink(e.target, () => linkPerson(name));
  });
}
function frLink(d) {
  const guess = FRD.friends.find(f => f.name.replace(/\s/g, '').toLowerCase() === String(d.person || '').replace(/\s/g, '').toLowerCase());
  frDlg(`<h2>🔗 ลิงก์กับเพื่อนในแมวกวัก</h2>
    <p class="hint">${esc(d.title || (d.dir === 'they' ? 'ยืม' : 'เรายืม'))} · ${esc(d.person)} · เหลือ ${bahtS(leftS(d))} จาก ${bahtS(toS(d.amount))}</p>
    <label>เพื่อนคนไหน <select name="w">${FRD.friends.map(f => `<option value="${esc(f.uid)}"${guess && guess.uid === f.uid ? ' selected' : ''}>${esc(f.name)}</option>`).join('')}</select></label>
    <label class="fr-chk"><input type="checkbox" name="n" checked> แจ้งเพื่อนใน LINE</label>
    <p class="hint">รายการนี้จะย้ายไปส่วน "เพื่อนในแมวกวัก" ยอดที่คืนแล้วติดไปด้วย เพื่อนเห็นยอดในเว็บของเขาและกดแจ้งคืนเองได้</p>
    <div class="dlg-actions"><span class="spacer"></span><button type="button" class="ghost" data-x>ยกเลิก</button><button type="button" class="primary" data-ok>ลิงก์</button></div>`, dl => {
    dl.querySelector('[data-x]').onclick = () => dl.close();
    dl.querySelector('[data-ok]').onclick = async e => {
      const f = $('#frForm'); e.target.disabled = true;
      try { frSet(await api('money_flink', { id: d.id, with: f.w.value, notify: f.n.checked })); dl.close(); if ($('#pDlg') && $('#pDlg').open) $('#pDlg').close(); }
      catch (x) { showStatus(x.message); e.target.disabled = false; }
    };
  });
}

syncOwe();
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') syncOwe(); });

/* 💳 เหรียญ/แต้มที่คนจ่ายใช้แทนเงินสด → เปลี่ยนเป็นส่วนลดที่หารทุกคน (ถ้าตกลงกันแบบนั้น) */
document.addEventListener('click', e => {
  const btn = e.target.closest && e.target.closest('.pay-share');
  if (!btn || typeof sp === 'undefined') return;
  const b = sp.bills[+btn.dataset.b];
  if (!b || !(b.pays || []).length) return;
  const named = Array.isArray(b.discs) && b.discs.reduce((x, d) => x + toS(d.a), 0) === toS(b.disc) ? b.discs : (toS(b.disc) ? [{ n: oldDiscNames(b, sp.people) || 'ส่วนลดท้ายบิล', a: b.disc }] : []);
  b.discs = named.concat(b.pays);
  b.disc = String(fromS(b.discs.reduce((x, d) => x + toS(d.a), 0)));
  b.pays = [];
  paintSplit();
});

/* 🏷 จัดส่วนลดของบิลหารเก่าให้ถูกเมนู: ให้ AI อ่านรูปใบเสร็จเดิมซ้ำ แล้วย้ายส่วนลดไปที่เมนู
 * เปลี่ยนเฉพาะ "ส่วนลดอยู่ที่เมนูไหน" เท่านั้น ยอดรวมต้องเท่าเดิม ไม่เท่า = ข้าม แล้วบอกให้เปิดดูเอง */
const normName = t => String(t || '').toLowerCase().replace(/^\s*\d+\s*[×x]\s*/, '').replace(/[^\p{L}\p{N}]+/gu, '');
function oldDiscBills() {
  return splits().filter(s => (s.bills || []).some(b => b.method === 'menu' && b.file && b.file.id && !b.discFixed));
}
async function fixOldDiscounts() {
  const list = oldDiscBills(), report = [];
  if (!list.length) return;
  if (!(await askOk(`ให้ AI อ่านใบเสร็จของบิลหารเก่า ${list.length} บิลซ้ำ แล้วย้ายส่วนลดไปไว้ที่เมนูที่ถูกต้อง?\n\nยอดรวมของบิลจะไม่เปลี่ยน เปลี่ยนแค่ว่าใครได้ส่วนลด ยอดค้างกันกับรายจ่ายของคุณจะอัปเดตตาม ประวัติการโอนคืนเดิมยังอยู่`))) return;
  busyStart('');
  try {
  for (const s0 of list) {
    openSplit(s0, true);
    const before = toS((s0.bills || []).reduce((x, b) => x + Number((b.shares || {})[ME] || 0), 0));
    let changed = false, note = '';
    for (const b of sp.bills) {
      if (b.method !== 'menu' || !b.file || !b.file.id || b.discFixed) continue;
      $('#busyMsg') && ($('#busyMsg').textContent = `AI กำลังอ่านใบเสร็จ ${s0.title}…`);
      let o;
      try { o = (await api('ai_reread', { fileId: b.file.id })).ocr || {}; } catch (err) { note = 'อ่านใบเสร็จไม่ได้ (' + err.message + ')'; continue; }
      const its = (o.items || []).filter(it => it.price > 0 && !/^(ส่วนลด|สวนลด|ส่วนลค)/.test(String(it.name || '').trim()));
      const savedGross = b.items.reduce((x, it) => x + toS(it.price), 0);
      const savedDisc = b.items.reduce((x, it) => x + toS(it.disc), 0) + toS(b.disc);
      const newGross = its.reduce((x, it) => x + toS(it.price), 0);
      const newDisc = its.reduce((x, it) => x + toS(it.disc || 0), 0) + toS(o.discount || 0);
      // ชื่อตรง → ชื่อคล้าย → ราคาเท่ากันชิ้นเดียว (AI อ่านชื่อเพี้ยนได้ เช่น ฟุตลอง/ฟุดลอง)
      const used = new Set(), pairs = its.map(it => [it, null]);
      const take = (pr, fn) => { if (pr[1]) return; const x = b.items.find(x => !used.has(x) && fn(x, pr[0])); if (x) { used.add(x); pr[1] = x; } };
      pairs.forEach(pr => take(pr, (x, it) => normName(x.name) === normName(it.name)));
      pairs.forEach(pr => take(pr, (x, it) => normName(x.name).includes(normName(it.name)) || normName(it.name).includes(normName(x.name))));
      pairs.forEach(pr => { if (pr[1]) return; const same = b.items.filter(x => !used.has(x) && toS(x.price) === toS(pr[0].price)); if (same.length === 1) { used.add(same[0]); pr[1] = same[0]; } });
      const unmatched = pairs.filter(([it, x]) => toS(it.disc) && !x).map(([it]) => it.name);
      if (Math.abs(newGross - savedGross) > 100 || Math.abs(newDisc - savedDisc) > 100 || unmatched.length) {
        note = unmatched.length ? `หาเมนู "${unmatched[0]}" ในบิลไม่เจอ ใช้ส่วนลดตามที่บันทึกไว้` : `AI อ่านใหม่ได้ยอดไม่ตรงกับที่บันทึก (ส่วนลด ${bahtS(newDisc)} / บันทึก ${bahtS(savedDisc)}) ใช้ส่วนลดตามที่บันทึกไว้`;
        b.discFixed = 1; changed = true; continue;
      }
      b.items.forEach(x => { x.disc = ''; x.discs = []; x.discNote = ''; });
      pairs.forEach(([it, x]) => {
        if (!x || !toS(it.disc)) return;
        x.discs = x.discs.concat((it.discs || [{ n: it.discNote || 'ส่วนลด', a: it.disc }]).map(d => ({ n: d.n, a: String(d.a) })));
        x.disc = String(fromS(x.discs.reduce((y, d) => y + toS(d.a), 0)));
        x.discNote = x.discs.map(d => d.n).join(', ');
      });
      b.discs = (o.discList || []).map(d => ({ n: d.n, a: String(d.a) }));
      b.disc = b.discs.length ? String(fromS(b.discs.reduce((y, d) => y + toS(d.a), 0))) : '';
      if (o.payList && o.payList.length) b.pays = o.payList.map(d => ({ n: d.n, a: String(d.a) }));
      b.discFixed = 1; changed = true;
    }
    if (!changed) { report.push(`• ${s0.title} ${fmtD(s0.date)}: ${note || 'ไม่มีอะไรต้องแก้'}`); continue; }
    const after = await saveSplit(true);
    report.push(`• ${s0.title} ${fmtD(s0.date)}: ${note ? note + ' · ' : ''}ส่วนของคุณ ${bahtS(before)} → ${bahtS(after)}`);
  }
  } finally { busyEnd(); }
  uiAlert('🏷 จัดส่วนลดบิลเก่าแล้ว\n\n' + report.join('\n'));
  if (typeof renderSplits === 'function' && $('#spList')) renderSplits();
}
