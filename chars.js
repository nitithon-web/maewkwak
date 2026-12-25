/* แมวกวัก — 🎭 คลังตัวละคร (เจ้าของเท่านั้น: ต้องมี key ของเครื่องนี้) · หลังบ้าน money_chars (Admin.gs) · ภาพและข้อมูลอยู่ในไดรฟ์เจ้าของ ไม่อยู่ในรีโป */
(() => {
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cfg = (() => { try { return JSON.parse(localStorage.getItem('cfg') || '{}'); } catch (e) { return {}; } })();
async function api(op, body) {
  const r = await fetch(window.JK_MONEY_API, { method: 'POST', body: JSON.stringify(Object.assign({ action: 'money_chars', key: cfg.key, op }, body || {})), redirect: 'follow' });
  const d = await r.json();
  if (!d.ok) throw new Error(d.busy ? 'ระบบกำลังยุ่ง ลองใหม่อีกครั้ง' : d.error || 'ทำรายการไม่สำเร็จ');
  return d;
}
const col = (c, d) => /^#[0-9a-f]{6}$/i.test(c || '') ? c : d;
const src = svg => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg || '');   // ใส่ผ่าน <img> เท่านั้น = สคริปต์ในภาพรันไม่ได้
const img = (svg, alt, cls) => svg ? `<img src="${src(svg)}" alt="${esc(alt)}" class="${cls || ''}" draggable="false">` : `<span class="ch-noimg">ไม่มีภาพ</span>`;
const F = [['role', 'บทบาท'], ['quote', 'คำติดปาก'], ['cm', 'ส่วนสูง (ซม.)'], ['age', 'อายุ'], ['job', 'อาชีพ'], ['study', 'เรียน'], ['mean', 'ชื่อแปลว่า'], ['weak', 'จุดอ่อน']];
const LS = [['trait', 'นิสัย'], ['like', 'ชอบ'], ['dislike', 'ไม่ชอบ'], ['pay', 'เวลาหารเงิน'], ['rel', 'ความสัมพันธ์']];
let list = [], cur = null, vi = 0, face = -1, edit = false;

// ภาพเต็มตัวทุกตัววาดบนสเกลเดียวกัน (1.811 หน่วยต่อ ซม.) = เทียบส่วนสูงได้ตรงๆ จาก viewBox
function vbH(svg) { const m = /viewBox="([-\d.]+) ([-\d.]+) ([\d.]+) ([\d.]+)"/.exec(svg || ''); return m ? { w: +m[3], h: +m[4] } : { w: 260, h: 370 }; }
function lineup() {
  const a = list.filter(c => c.front).slice().sort((x, y) => (y.cm || 0) - (x.cm || 0));
  if (a.length < 2) return '';
  return `<section class="ad-sec"><h2>ยืนเทียบกัน</h2><div class="ch-line" tabindex="0" aria-label="ภาพเทียบส่วนสูง เลื่อนดูได้">${a.map(c => { return `<button type="button" data-id="${esc(c.id)}"><img src="${src(c.front)}" alt="" style="height:${Math.round(vbH(c.front).h * .42)}px" draggable="false"><b style="color:${col(c.color, '#333')}">${esc(c.name)}</b><small>${c.cm || '-'} ซม.</small></button>`; }).join('')}</div></section>`;
}
function drawList() {
  cur = null; $('#chSub').textContent = `เห็นเฉพาะคุณ · ${list.length} ตัวละคร`; document.title = 'ตัวละคร · แมวกวัก';
  $('#ch').innerHTML = (list.length ? lineup() + `<section class="ad-sec"><h2>แตะเพื่อดูโมเดล</h2><div class="ch-grid">${list.map(c => `<button type="button" class="ch-card" data-id="${esc(c.id)}" style="background:${col(c.bg, '#eee')}">${img(c.front, c.name)}<b style="color:${col(c.color, '#333')}">${esc(c.name)}</b><small>${esc(c.role || '')}</small></button>`).join('')}</div></section>`
    : `<section class="ad-sec"><h2>ยังไม่มีตัวละคร</h2><p class="st-mute">นำเข้าไฟล์ตัวละคร (.json) ที่ได้จาก Claude ครั้งเดียว แล้วดูได้จากทุกเครื่องของคุณ</p></section>`)
    + `<section class="ad-sec"><h2>จัดการ</h2><p class="st-mute">ข้อมูลเก็บในไดรฟ์ของคุณ คนอื่นเปิดไม่ได้ · นำเข้าซ้ำ = อัปเดตภาพและข้อมูลของตัวเดิม</p><div class="ad-btns"><button type="button" class="btn ${list.length ? '' : 'primary '}sm" id="chImp">นำเข้าไฟล์ตัวละคร</button>${list.length ? '<button type="button" class="btn sm" id="chExp">สำรองเป็นไฟล์</button>' : ''}</div><p class="st-mute" id="chProg" role="status"></p><input type="file" id="chFile" accept=".json,application/json" hidden></section>`;
}
function stage() {
  const v = (cur.art && cur.art.views) || [], f = (cur.art && cur.art.faces) || [];
  const on = face >= 0 && f[face] ? f[face] : v[vi] || ['', ''];
  $('#chImg').innerHTML = img(on[1], cur.name + ' ' + on[0]);
  $('#chLab').textContent = on[0] || '';
  const r = $('#chRot'); if (r) r.value = vi;
  document.querySelectorAll('[data-face]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.face === face)));
}
function info() {
  const c = cur;
  if (!edit) return `<section class="ad-sec"><h2>ข้อมูล</h2><dl class="ch-dl">${F.filter(([k]) => c[k]).map(([k, l]) => `<dt>${l}</dt><dd>${esc(c[k])}</dd>`).join('')}</dl></section>
    ${LS.filter(([k]) => (c[k] || []).length).map(([k, l]) => `<section class="ad-sec ch-half"><h2>${l}</h2><ul>${c[k].map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>`).join('')}
    ${c.note ? `<section class="ad-sec"><h2>โน้ต</h2><p class="ch-note">${esc(c.note)}</p></section>` : ''}
    <section class="ad-sec"><div class="ad-btns"><button type="button" class="btn sm" id="chEdit">แก้ข้อมูล</button><button type="button" class="btn sm" id="chPng">บันทึกภาพนี้</button><button type="button" class="mini danger" id="chDel">ลบตัวละคร</button></div></section>`;
  return `<form class="ad-sec ch-form" id="chForm"><h2>แก้ข้อมูล</h2>
    <label>ชื่อ<input name="name" value="${esc(c.name)}" maxlength="40" required></label><label>ชื่ออังกฤษ<input name="en" value="${esc(c.en)}" maxlength="40"></label>
    ${F.map(([k, l]) => `<label>${l}<input name="${k}" value="${esc(c[k])}" ${k === 'cm' ? 'type="number" inputmode="numeric" min="50" max="300"' : 'maxlength="120"'}></label>`).join('')}
    ${LS.map(([k, l]) => `<label>${l} <small>(บรรทัดละข้อ)</small><textarea name="${k}" rows="3">${esc((c[k] || []).join('\n'))}</textarea></label>`).join('')}
    <label>โน้ตของคุณ<textarea name="note" rows="4" maxlength="3000" placeholder="ไอเดียตอน บทพูด เรื่องที่อยากเล่า">${esc(c.note)}</textarea></label>
    <div class="ad-btns"><button class="btn primary sm" id="chSave">บันทึก</button><button type="button" class="mini" id="chCancel">ยกเลิก</button></div></form>`;
}
function drawOne() {
  const c = cur, v = (c.art && c.art.views) || [], f = (c.art && c.art.faces) || [], it = (c.art && c.art.items) || [];
  $('#chSub').textContent = 'เห็นเฉพาะคุณ' + (c.updated ? ' · แก้ล่าสุด ' + String(c.updated).slice(0, 10) : ''); document.title = c.name + ' · ตัวละคร';
  $('#ch').innerHTML = `<button type="button" class="mini" id="chBack">‹ ทุกตัวละคร</button>
  <section class="ch-stage" style="background:${col(c.bg, '#eee')}"><div class="ch-h"><b style="color:${col(c.color, '#333')}">${esc(c.name)}</b><span>${esc(c.en || '')}${c.cm ? ' · ' + c.cm + ' ซม.' : ''}</span></div>
    <div id="chImg" class="ch-img"></div><p id="chLab" class="ch-lab" role="status"></p>
    ${v.length > 1 ? `<div class="ch-rot"><button type="button" id="chL" aria-label="หมุนไปทางซ้าย">‹</button><input type="range" id="chRot" min="0" max="${v.length - 1}" step="1" value="${vi}" aria-label="หมุนตัวละคร"><button type="button" id="chR" aria-label="หมุนไปทางขวา">›</button></div><p class="ch-tip">ลากที่ตัวละครเพื่อหมุน</p>` : ''}</section>
  ${f.length ? `<section class="ad-sec"><h2>สีหน้า</h2><div class="ch-faces">${f.map((x, i) => `<button type="button" data-face="${i}" aria-pressed="false">${img(x[1], '')}<small>${esc(x[0])}</small></button>`).join('')}</div></section>` : ''}
  ${it.length ? `<section class="ad-sec"><h2>ของคู่ตัว</h2><div class="ch-items">${it.map(x => img(x, 'ของคู่ตัว')).join('')}</div></section>` : ''}
  <div id="chInfo" class="ch-info">${info()}</div>`;
  stage(); scrollTo(0, 0);
  // ลากหมุน
  const im = $('#chImg'); let x0 = null;
  im.onpointerdown = e => { if (v.length < 2) return; x0 = e.clientX; im.setPointerCapture(e.pointerId); };
  im.onpointermove = e => { if (x0 == null) return; const s = Math.trunc((e.clientX - x0) / 36); if (s) { x0 = e.clientX; turn(s); } };
  im.onpointerup = im.onpointercancel = () => { x0 = null; };
}
function turn(s) { const n = cur.art.views.length; face = -1; vi = ((vi + s) % n + n) % n; stage(); }
async function openOne(id) {
  $('#ch').innerHTML = '<section class="ad-sec"><p class="st-mute">กำลังเปิดโมเดล…</p></section>';
  try { cur = (await api('get', { id })).char; vi = 0; face = -1; edit = false; drawOne(); }
  catch (e) { await uiAlert(e.message); drawList(); }
}
async function load() {
  try { list = (await api('list')).chars || []; drawList(); }
  catch (e) { $('#chSub').textContent = 'เห็นเฉพาะคุณ'; $('#ch').innerHTML = `<section class="ad-sec"><p class="st-mute">โหลดไม่ได้: ${esc(e.message)}</p></section>`; }
}
async function importFile(file) {
  let d; try { d = JSON.parse(await file.text()); } catch (e) { return uiAlert('ไฟล์นี้ไม่ใช่ไฟล์ตัวละคร'); }
  const a = d && d.app === 'maewkwak-chars' && Array.isArray(d.chars) ? d.chars : null;
  if (!a || !a.length) return uiAlert('ไฟล์นี้ไม่ใช่ไฟล์ตัวละคร');
  const same = a.filter(c => list.some(x => x.id === c.id)).map(c => c.name);
  if (same.length && !(await askOk(`มี ${same.join(' ')} อยู่แล้ว\nนำเข้าทับ = ภาพและข้อมูลเป็นของไฟล์นี้ (โน้ตของคุณเก็บไว้เหมือนเดิม)`, { ok: 'นำเข้าทับ' }))) return;
  const p = $('#chProg'), b = $('#chImp'); b.disabled = true; let i = 0;
  try {
    for (const c of a) { p.textContent = `กำลังเก็บ ${c.name} (${++i}/${a.length})`; const o = Object.assign({}, c); if (!o.note) delete o.note; await api('save', { char: o }); }
    list = (await api('list')).chars || []; drawList(); $('#chProg').textContent = `เก็บครบ ${a.length} ตัวแล้ว`;
  } catch (e) { p.textContent = ''; b.disabled = false; uiAlert(`เก็บได้ ${i - 1} จาก ${a.length} ตัว: ${e.message}\nกดนำเข้าไฟล์เดิมอีกครั้งเพื่อทำต่อ`); }
}
function dl(blob, name) { const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 9000); }
async function png() {
  const f = face >= 0 ? cur.art.faces[face] : cur.art.views[vi], b = vbH(f[1]), k = 1600 / b.h, im = new Image();
  im.src = src(f[1].replace('<svg ', `<svg width="${Math.round(b.w * k)}" height="1600" `)); await im.decode();
  const c = document.createElement('canvas'); c.width = Math.round(b.w * k); c.height = 1600; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
  c.toBlob(x => x ? dl(x, `${cur.name} ${f[0]}.png`) : uiAlert('บันทึกภาพไม่ได้'), 'image/png');
}
document.addEventListener('click', async e => {
  const t = e.target.closest('button'); if (!t || !t.closest('main,header')) return;
  if (t.id === 'chRe') { if (edit && !(await askOk('ทิ้งที่แก้ไว้?', { ok: 'ทิ้ง', danger: true }))) return; edit = false; $('#chSub').textContent = 'เห็นเฉพาะคุณ · กำลังโหลด…'; return cur ? openOne(cur.id) : load(); }
  if (t.dataset.id) return openOne(t.dataset.id);
  if (t.dataset.face) { face = face === +t.dataset.face ? -1 : +t.dataset.face; stage(); return $('.ch-stage').scrollIntoView({ block: 'start', behavior: 'smooth' }); }
  switch (t.id) {
    case 'chBack': if (edit && !(await askOk('ทิ้งที่แก้ไว้?', { ok: 'ทิ้ง', danger: true }))) return; edit = false; drawList(); return scrollTo(0, 0);
    case 'chL': return turn(-1); case 'chR': return turn(1);
    case 'chImp': return $('#chFile').click();
    case 'chEdit': edit = true; $('#chInfo').innerHTML = info(); return $('#chForm').scrollIntoView({ block: 'start' });
    case 'chCancel': edit = false; $('#chInfo').innerHTML = info(); return;
    case 'chPng': return png().catch(() => uiAlert('บันทึกภาพไม่ได้'));
    case 'chExp': { t.disabled = true; try { const a = []; for (const c of list) { $('#chProg').textContent = `กำลังรวม ${c.name}`; a.push((await api('get', { id: c.id })).char); } dl(new Blob([JSON.stringify({ app: 'maewkwak-chars', v: 1, chars: a })], { type: 'application/json' }), 'ตัวละครแก๊งแมวกวัก.json'); $('#chProg').textContent = 'สำรองแล้ว'; } catch (x) { uiAlert(x.message); } t.disabled = false; return; }
    case 'chDel': if (!(await askOk(`ลบ ${cur.name}?\nไฟล์ไปอยู่ถังขยะไดรฟ์ กู้ได้ 30 วัน`, { ok: 'ลบ', danger: true }))) return; t.disabled = true; try { list = (await api('del', { id: cur.id })).chars || []; drawList(); } catch (x) { t.disabled = false; uiAlert(x.message); } return;
  }
});
document.addEventListener('input', e => { if (e.target.id === 'chRot') { face = -1; vi = +e.target.value; stage(); } });
document.addEventListener('change', e => { if (e.target.id === 'chFile' && e.target.files[0]) { const f = e.target.files[0]; importFile(f); e.target.value = ''; } });
document.addEventListener('submit', async e => {
  if (e.target.id !== 'chForm') return; e.preventDefault();
  const o = { id: cur.id }, d = new FormData(e.target); for (const [k, v] of d) o[k] = LS.some(x => x[0] === k) ? String(v).split('\n').map(x => x.trim()).filter(Boolean) : String(v).trim();
  const b = $('#chSave'); b.disabled = true; b.textContent = 'กำลังบันทึก…';
  try { cur = (await api('save', { char: o })).char; const m = Object.assign({}, cur, { front: ((cur.art && cur.art.views[0]) || [])[1] || '' }); delete m.art; list = list.map(x => x.id === cur.id ? m : x); edit = false; drawOne(); }
  catch (x) { b.disabled = false; b.textContent = 'บันทึก'; uiAlert(x.message); }
});
if (!cfg.key) { $('#chSub').textContent = 'เห็นเฉพาะเจ้าของ'; $('#ch').innerHTML = '<section class="ad-sec"><p class="st-mute">หน้านี้เปิดได้เฉพาะเจ้าของแอป</p></section>'; if (window.hubLoaded) window.hubLoaded(); }
else load();
})();
