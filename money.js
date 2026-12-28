/* แมวกวัก — รายรับ-รายจ่ายส่วนตัว (ตัวช่วยอยู่ใน mcore.js) */
let month = '';
let qType = 'out', qCat = '';
let editing = null;
let calDay = '';
let qDate = '';   // วันที่ที่จะจด (ว่าง = วันนี้)


/* ---------- แสดงผล ---------- */
/* ตัวเลขวิ่งไปหายอดใหม่ เมื่อยอดเปลี่ยน (จด/ลบ/เลื่อนเดือน) · ปิดถ้าเครื่องตั้งลดการเคลื่อนไหว */
function countTo(el, to, fmt) {
  const from = el.__v;
  el.__v = to;
  cancelAnimationFrame(el.__raf);
  if (from === undefined || from === to || matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = fmt(to); return; }
  const t0 = performance.now(), dur = 520;
  const step = now => {
    const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
    el.textContent = fmt(k < 1 ? Math.round(from + (to - from) * e) : to);
    if (k < 1) el.__raf = requestAnimationFrame(step);
  };
  el.__raf = requestAnimationFrame(step);
}
function render() {
  if (!month) month = today().slice(0, 7);
  const cur = today().slice(0, 7);
  $('#mLabel').textContent = (innerWidth < 370 ? monthShort(month) + ' ' + (+month.slice(0, 4) + 543) : monthName(month)) + (month === cur ? ' · เดือนนี้' : '');   // จอแคบ = ชื่อเดือนย่อ ไม่ตัดคำ
  $('#mNext').disabled = month >= cur;
  const mm = items.filter(x => inMonth(x, month));
  // เดือนนี้ = เทียบช่วงวันเดียวกันของเดือนก่อน (เดิมเทียบ 3 วันกับทั้งเดือน ขึ้น ▼98% ต้นเดือน)
  const curM = month === today().slice(0, 7), dd = today().slice(8, 10);
  const prev = items.filter(x => inMonth(x, addMonth(month, -1)) && (!curM || String(x.date).slice(8, 10) <= dd));
  const I = sum(mm.filter(x => x.type === 'in')), O = sum(mm.filter(x => x.type === 'out'));
  const pI = sum(prev.filter(x => x.type === 'in')), pO = sum(prev.filter(x => x.type === 'out'));
  countTo($('#sIn'), I, baht);
  countTo($('#sOut'), O, baht);
  [['#sIn', I], ['#sOut', O]].forEach(([k, v]) => $(k).classList.toggle('lng', baht(v).length > 10));   // ยอดยาว = ตัวเล็กลง ไม่ถูกตัด
  countTo($('#sBal'), I - O, v => (v < 0 ? '-' : '') + baht(Math.abs(v)));
  $('#hero').classList.toggle('neg', I - O < 0);
  const cmp = (a, b) => !b ? '' : a > b * 10 ? '▲ มากกว่า 10 เท่า' + (curM ? 'ของช่วงเดียวกันเดือนก่อน' : 'ของเดือนก่อน') : (a >= b ? '▲ ' : '▼ ') + Math.abs(Math.round((a - b) / b * 100)) + (curM ? '% จากช่วงเดียวกันเดือนก่อน' : '% จากเดือนก่อน');
  $('#sInCmp').textContent = cmp(I, pI);
  $('#sOutCmp').textContent = cmp(O, pO);
  // แถบ: ใช้ไปกี่ % ของรายรับ (เกิน 100% = ใช้เกินรายรับ)
  const pct = I ? O / I * 100 : (O ? 100 : 0);
  $('#flowOut').style.width = Math.min(100, pct) + '%';
  $('#flow').classList.toggle('over', I ? O > I : O > 0);
  $('#flow').setAttribute('aria-label', I ? `ใช้ไป ${Math.round(pct)}% ของรายรับ` : 'ยังไม่มีรายรับ');
  $('#sBalNote').textContent = !I && !O ? 'ยังไม่มีรายการเดือนนี้'
    : !I ? 'ยังไม่ได้จดรายรับเดือนนี้'
    : O > I ? `ใช้เกินรายรับ ${baht(O - I)}`
    : `ใช้ไป ${Math.round(pct)}% ของรายรับ`;
  // จดเร็ว
  $('#qType').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === qType));
  $('#mInput').placeholder = qType === 'in' ? '25000 เงินเดือน' : '120 ข้าวมันไก่';
  $('.mo-comp').classList.toggle('is-in', qType === 'in');
  renderQDate();
  renderQCats();
  // มุมมอง
  $('#vTabs').querySelectorAll('button').forEach(c => c.classList.toggle('on', c.dataset.v === view));
  $('#vTabs').hidden = view === 'owe';
  document.querySelectorAll('#mSec a').forEach(a => { if (a.dataset.s === (view === 'owe' ? 'owe' : 'money')) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  { const h1 = document.querySelector('header h1'); if (h1) h1.textContent = view === 'owe' ? 'ค้างกัน' : 'รายรับ-รายจ่าย'; }
  document.querySelectorAll('.tabbar a').forEach(a => { const h = a.getAttribute('href'); if (h === (view === 'owe' ? 'money.html#owe' : 'money.html')) a.setAttribute('aria-current', 'page'); else if (/^money\.html/.test(h)) a.removeAttribute('aria-current'); });
  $('#vList').hidden = view !== 'list';
  { const sb = $('#mSearch'); if (sb) sb.hidden = view !== 'list'; }
  $('#vCal').hidden = view !== 'cal';
  $('#vChart').hidden = view !== 'chart';
  $('#vSave').hidden = view !== 'save';
  $('#vOwe').hidden = view !== 'owe';
  ['#hero', '.m-bar'].forEach(q => { const el = $(q); if (el) el.hidden = view === 'owe'; });
  renderTodo();
  if (view === 'owe' && typeof renderOwe === 'function') renderOwe();
  if (view === 'list') renderList(mm);
  if (view === 'cal') renderCal(mm);
  if (view === 'chart') renderChart(mm);
  if (view === 'save') renderSave(mm);
  try { if (window.mxPaint) mxPaint(view, mm); } catch (e) { console.warn('mx', e); }   // 👛 กระเป๋า · 📅 รายงานปี · 🗑 ถังขยะ (mextra.js)
}

/* หมวดทั้งหมดของประเภทนี้: หมวดตั้งต้น + หมวดที่เคยพิมพ์เอง (อื่นๆ อยู่ท้ายสุด) */
function allCats(type) {
  const base = CATS[type].map(c => c[0]);
  const used = [...new Set(items.filter(x => x.type === type).map(x => String(x.cat || '').trim()).filter(c => c && !base.includes(c)))];
  if (qCat && type === qType && !base.includes(qCat) && !used.includes(qCat)) used.push(qCat);
  return base.slice(0, -1).concat(used, base.slice(-1));
}
let qGrp = '', catsOpen = false;
/* หมวดที่โชว์ก่อนตอนยังไม่เคยจด (ไม่งั้นเรียงตามที่ใช้บ่อย) */
const CAT_START = { out: ['อาหาร', 'กาแฟ', 'เดินทาง', 'ของใช้', 'ค่าบิล', 'ช้อปปิ้ง', 'บันเทิง'], in: ['เงินเดือน', 'งานเสริม/ฟรีแลนซ์', 'ขายของ', 'ได้เงินคืน'] };
/* หมวดเรียงตามที่ใช้บ่อย (90 วันล่าสุด) · โชว์ 7 อันแรก ที่เหลือกด "หมวดอื่น" */
function catsByUse(type) {
  const since = ymd(new Date(Date.now() - 90 * 864e5)), n = {};
  items.forEach(x => { if (x.type === type && x.cat && x.date >= since) n[x.cat] = (n[x.cat] || 0) + 1; });
  const all = allCats(type), pri = c => { const i = (CAT_START[type] || []).indexOf(c); return i < 0 ? 99 : i; }, base = all.map((c, i) => [c, i]);
  return base.sort((a, b) => (n[b[0]] || 0) - (n[a[0]] || 0) || pri(a[0]) - pri(b[0]) || a[1] - b[1]).map(x => x[0]);
}
/** ชั่วโมงที่จด (เวลาไทยของเครื่อง) จาก created: ISO ลงท้าย Z = แปลงเป็นเวลาเครื่อง · yyyy-MM-ddTHH:mm:ss = ตามที่เขียน */
function hourOf(s) {
  s = String(s || '');
  if (/Z$|[+-]\d\d:?\d\d$/.test(s)) { const d = new Date(s); return isNaN(d) ? -1 : d.getHours(); }
  const m = s.match(/[T ](\d{2}):/);
  return m ? +m[1] : -1;
}
/* ⚡ จดบ่อย: รายการเดิมที่จดซ้ำ (ชื่อ+ยอดเดียวกัน ≥2 ครั้งใน 60 วัน) แตะเดียวจดเลย (ยกเลิกได้จาก toast) */
function renderQFreq() {
  let box = $('#qFreq');
  if (!box) { box = document.createElement('div'); box.id = 'qFreq'; box.className = 'mo-freq'; $('#qCats').before(box); }
  const since = ymd(new Date(Date.now() - 60 * 864e5)), m = {}, nowH = new Date().getHours();
  items.forEach(x => {
    if (x.type !== qType || x.date < since || !x.note || /^(รายจ่าย|รายรับ)$/.test(x.note) || x.goal || x.hkb) return;
    const k = x.note.trim() + '|' + Number(x.amount);
    const o = m[k] = m[k] || { note: x.note.trim(), amount: Number(x.amount), cat: x.cat || '', n: 0, near: 0, last: '' };
    o.n++; if (x.date > o.last) { o.last = x.date; o.cat = x.cat || o.cat; }
    const h = hourOf(x.created);   // 🕘 จดช่วงเวลาใกล้ตอนนี้ (±2 ชม.) = ขึ้นก่อน เช้ากาแฟ เที่ยงข้าว
    if (h > -1) { const dh = Math.abs(h - nowH); if (Math.min(dh, 24 - dh) <= 2) o.near++; }
  });
  const sc = o => o.n + o.near * 1.5;
  const top = Object.values(m).filter(o => o.n >= 2 && o.amount > 0).sort((a, b) => sc(b) - sc(a) || b.n - a.n || b.last.localeCompare(a.last)).slice(0, 6);
  box.hidden = !top.length;
  box.innerHTML = top.length ? `<span class="lbl">⚡ ${top[0].near ? 'จดบ่อยช่วงนี้' : 'จดบ่อย'}</span>` + top.map((o, i) => `<button type="button" data-qf="${i}" title="แตะเพื่อจดทันที">${esc(icon(qType, o.cat))} ${esc(o.note)} <b>${esc(baht(o.amount))}</b></button>`).join('') : '';
  box.querySelectorAll('[data-qf]').forEach(b => b.onclick = () => {
    const o = top[+b.dataset.qf]; qCat = o.cat; $('#mInput').value = o.amount + ' ' + o.note;
    $('#mQuick').requestSubmit ? $('#mQuick').requestSubmit() : $('#mQuick').dispatchEvent(new Event('submit', { cancelable: true }));
  });
}
function renderQCats() {
  const box = $('#qCats');
  try { renderQFreq(); } catch (e) { console.warn(e); }
  box.innerHTML = '';
  const list = catsByUse(qType);
  const SHOW = 7;
  const chip = (c, label) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = '<span class="ic"></span><span></span>';
    b.firstChild.textContent = icon(qType, c);
    b.lastChild.textContent = label || c;
    b.classList.toggle('on', qCat === c);
    b.setAttribute('aria-pressed', qCat === c);
    b.onclick = () => { qCat = qCat === c ? '' : c; renderQCats(); $('#mInput').focus(); };
    return b;
  };
  if (catsOpen) {
    // 🗂 v259: ค้นหา + ตารางกลุ่ม · แตะกลุ่ม = เลือกหมวดกลุ่มนั้นและกางหมวดย่อยใต้แถว (เดิมโชว์ทุกหมวดเรียงยาว)
    const own = list.filter(c => !CAT_GRP[qType][c]), T = CAT_TREE[qType].concat(own.length ? [['ตั้งเอง', '🏷', own.map(c => [c, icon(qType, c)])]] : []);
    const f = document.createElement('input'); f.type = 'search'; f.className = 'qc-q'; f.placeholder = 'ค้นหาหมวด เช่น ตัดผม'; f.setAttribute('aria-label', 'ค้นหาหมวด'); f.autocomplete = 'off'; box.appendChild(f);
    const body = document.createElement('div'); body.className = 'qc-body'; box.appendChild(body);
    const paint = () => {
      const q = f.value.trim().toLowerCase(); body.innerHTML = '';
      if (q) {
        const hit = [...new Set(T.flatMap(([g, , subs]) => [g].concat(subs.map(x => x[0]))))].filter(c => c !== 'ตั้งเอง' && c.toLowerCase().includes(q)), k = guessCat(qType, q); if (k && k !== 'อื่นๆ' && !hit.includes(k)) hit.push(k);
        const row = document.createElement('div'); row.className = 'qc-sub'; hit.slice(0, 12).forEach(c => row.appendChild(chip(c)));
        if (!hit.length) { row.innerHTML = '<small>ไม่พบ กด "ตั้งชื่อเอง" ด้านล่างได้เลย</small>'; } body.appendChild(row); return;
      }
      const cur = qGrp || (qCat ? (own.includes(qCat) ? 'ตั้งเอง' : catGroup(qType, qCat)) : ''), grid = document.createElement('div'); grid.className = 'qc-grid'; body.appendChild(grid);
      const at = T.findIndex(x => x[0] === cur), sub = at > -1 ? T[at][2] : [];
      T.forEach(([g, ic, subs], n) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'qc-t' + (g === cur ? ' on' : ''); b.innerHTML = '<span class="ic"></span><span></span>'; b.firstChild.textContent = ic; b.lastChild.textContent = g; if (subs.length) b.setAttribute('aria-expanded', String(g === cur)); else b.setAttribute('aria-pressed', String(g === cur));
        b.onclick = () => { if (g === cur) { qGrp = ''; qCat = ''; } else { qGrp = g; qCat = g === 'ตั้งเอง' ? '' : g; } paint(); };
        grid.appendChild(b);
        if (sub.length && n === Math.min(T.length - 1, Math.floor(at / 4) * 4 + 3)) { const row = document.createElement('div'); row.className = 'qc-sub'; if (cur !== 'ตั้งเอง') row.appendChild(chip(cur, 'ทั่วไป')); sub.forEach(x => row.appendChild(chip(x[0]))); grid.appendChild(row); }
      });
    };
    f.oninput = paint; paint();
  } else {
    let shown = list.slice(0, SHOW);
    if (qCat && !shown.includes(qCat)) shown = shown.concat(qCat);
    shown.forEach(c => box.appendChild(chip(c)));
  }
  if (list.length > SHOW) {
    const m = document.createElement('button');
    m.type = 'button'; m.className = 'more';
    m.textContent = catsOpen ? 'ย่อ' : 'หมวดทั้งหมด';
    m.onclick = () => { catsOpen = !catsOpen; qGrp = ''; renderQCats(); };
    box.appendChild(m);
  }
  const w = document.createElement('button');
  w.type = 'button'; w.className = 'more';
  w.textContent = 'ตั้งชื่อเอง';
  w.onclick = async () => {
    const v = ((await askText('ชื่อหมวด (เช่น ค่าขนม, ของฝาก)')) || '').trim().slice(0, 40);
    if (!v) return;
    qCat = v; renderQCats(); $('#mInput').focus();
  };
  box.appendChild(w);
}

/* สีประจำหมวด (ตรงกับกราฟ) */
function catColor(type, cat) {
  // สีตามกลุ่ม (หมวดย่อยในกลุ่มเดียวกันสีเดียวกัน) · หมวดตั้งเองต่อท้าย
  const t = type === 'in' ? 'in' : 'out', g = catGroup(t, cat), gi = CAT_TREE[t].findIndex(x => x[0] === g);
  const i = gi >= 0 ? gi : CAT_TREE[t].length + Math.max(0, allCats(t).indexOf(cat));
  return t === 'in' ? ['#15803d', '#0f766e', '#0891b2', '#65a30d', '#2563eb', '#7c3aed', '#b45309', '#78716c'][i % 8] : PALETTE[i % PALETTE.length];
}

function row(x) {
  const el = document.createElement('div');
  el.className = 'item mo-item';
  el.innerHTML = '<span class="mo-ic"></span><button class="body"><span class="title"></span><span class="meta"></span></button><b class="mo-amt"></b>';
  const ic = el.querySelector('.mo-ic');
  ic.textContent = icon(x.type, x.cat);
  ic.style.setProperty('--c', catColor(x.type, x.cat));
  if (x.type === 'tr') {   // ⇄ โอนระหว่างกระเป๋า: ไม่ใช่รายรับ/รายจ่าย
    el.querySelector('.title').textContent = '⇄ ' + (x.pay || '?') + ' → ' + (x.cat || '?');
    el.querySelector('.meta').textContent = x.note || 'โอนระหว่างกระเป๋า';
    const a = el.querySelector('.mo-amt'); a.textContent = Number(x.amount || 0).toLocaleString('th-TH', { maximumFractionDigits: 2 }); a.classList.add('tr');
    const ic = el.querySelector('.mo-ic'); if (ic) ic.textContent = '⇄';
    const open = () => window.mxTransfer && mxTransfer(x);
    el.querySelector('.body').onclick = () => { if (el.classList.contains('sw')) { el.classList.remove('sw'); return; } open(); };
    if (ic) ic.onclick = open;
    swipeRow(el, x);
    return el;
  }
  el.querySelector('.title').textContent = x.note || x.cat || (x.type === 'in' ? 'รายรับ' : 'รายจ่าย');
  el.querySelector('.meta').textContent = [x.cat || 'ไม่มีหมวด', x.pay, x.file ? (Array.isArray(x.file) ? '📎 ' + x.file.length + ' ไฟล์' : '📎 สลิป') : ''].filter(Boolean).join('  ·  ');
  const a = el.querySelector('.mo-amt');
  a.textContent = (x.type === 'in' ? '+' : '−') + Number(x.amount || 0).toLocaleString('th-TH', { maximumFractionDigits: 2 });
  a.classList.add(x.type === 'in' ? 'in' : 'out');
  el.querySelector('.body').onclick = () => { if (el.classList.contains('sw')) { el.classList.remove('sw'); return; } openDlg(x); };
  el.querySelector('.mo-ic').onclick = () => openDlg(x);
  swipeRow(el, x);
  return el;
}
/* 👈 ปัดซ้าย = ปุ่ม แก้ / ลบ (ลบแล้วยกเลิกได้จาก toast) · ปัดขวาหรือแตะ = ปิด */
function swipeRow(el, x) {
  const act = document.createElement('div'); act.className = 'mo-act';
  const canSplit = x.type === 'out' && !x.goal && !/\(หาร \d+ คน/.test(String(x.note || ''));   // 🍜 หารรายการนี้ (รายจ่ายที่ยังไม่ได้มาจากบิลหาร)
  const W = canSplit ? 210 : 140;
  act.innerHTML = (canSplit ? '<button type="button" class="s">🍜 หาร</button>' : '') + '<button type="button" class="e">✏️ แก้</button><button type="button" class="d">🗑 ลบ</button>';
  el.style.setProperty('--swx', W + 'px');
  if (canSplit) act.querySelector('.s').onclick = () => {   // ส่งชื่อ ยอด วันที่ ไปหน้าหาร · บันทึกบิลแล้วรายการเดิมถูกแทนด้วยส่วนของเรา
    el.classList.remove('sw');
    const q = new URLSearchParams({ t: x.note || x.cat || '', a: String(x.amount || ''), d: x.date || '', mid: x.id });
    location.href = 'split.html#new?' + q.toString();
  };
  el.appendChild(act); act.inert = true;   // ซ่อนอยู่ = ไม่ให้แป้นพิมพ์/โปรแกรมอ่านจอไปเจอ
  el.addEventListener('transitionend', () => { act.inert = !el.classList.contains('sw'); });
  act.querySelector('.e').onclick = () => { el.classList.remove('sw'); openDlg(x); };
  act.querySelector('.d').onclick = () => {
    const keep = Object.assign({}, x);
    // 🐾 แถวปลิวออกขวาแล้วยุบ (รายการข้างล่างเลื่อนขึ้นนุ่มๆ · เดิมหายวับ) · ลดการเคลื่อนไหว = ลบทันที
    let undone = false, gone = false;
    const go = () => { if (undone) { render(); return; } gone = true; del(x.id); };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !el.animate) { el.classList.remove('sw'); go(); }
    else {
      const h = el.offsetHeight;
      el.style.overflow = 'hidden';
      el.animate([{ transform: `translateX(-${W}px)`, opacity: 1 }, { transform: 'translateX(110%) rotate(4deg)', opacity: 0 }], { duration: 220, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' })
        .onfinish = () => { const c = el.animate([{ height: h + 'px', marginBottom: getComputedStyle(el).marginBottom }, { height: '0px', marginBottom: '0px' }], { duration: 180, easing: 'ease-out', fill: 'forwards' }); c.onfinish = go; };
    }
    toast('ลบ ' + (x.note || x.cat || 'รายการ') + ' ' + baht(x.amount) + ' แล้ว', async () => { undone = true; if (!gone) { render(); return; } upsert(keep); render(); try { upsert((await api('money_save', { item: keep })).item); render(); } catch (e) { showStatus('กู้คืนไม่สำเร็จ: ' + e.message); } });
  };
  let x0 = 0, y0 = 0, dx = 0, on = false;
  el.addEventListener('touchstart', e => { const t = e.touches[0]; x0 = t.clientX; y0 = t.clientY; dx = 0; on = null; }, { passive: true });
  el.addEventListener('touchmove', e => {
    const t = e.touches[0], ddx = t.clientX - x0, ddy = t.clientY - y0;
    if (on === null) on = Math.abs(ddx) > 12 && Math.abs(ddx) > Math.abs(ddy) * 1.5;   // แนวนอนชัดๆ เท่านั้น ไม่กวนการเลื่อนขึ้นลง
    if (!on) return;
    dx = ddx; let sx = Math.min(0, (el.classList.contains('sw') ? -W : 0) + dx); if (sx < -W) sx = -W + (sx + W) * 0.3;   // เกินระยะ = มีแรงต้าน (เดิมหยุดดื้อๆ)
    el.style.setProperty('--sx', sx + 'px'); el.classList.add('drag');
  }, { passive: true });
  el.addEventListener('touchend', () => {
    if (!on) return; el.classList.remove('drag'); el.style.removeProperty('--sx');
    const was = el.classList.contains('sw');
    document.querySelectorAll('.mo-item.sw').forEach(o => o !== el && o.classList.remove('sw'));
    el.classList.toggle('sw', was ? dx > -40 && dx < 40 ? true : dx < 0 : dx < -60);
    act.inert = !el.classList.contains('sw');
  });
}
/* 🔎 ค้นหาทุกเดือน (ชื่อ หมวด ยอด) */
let mq = '';
function searchBar() {
  let bar = $('#mSearch');
  if (!bar) {
    bar = document.createElement('div'); bar.id = 'mSearch'; bar.className = 'mo-search';
    bar.innerHTML = '<input type="search" placeholder="ค้นหารายการ เช่น กาแฟ, 65, อาหาร" aria-label="ค้นหารายการทุกเดือน" enterkeyhint="search"><span class="mo-sres" aria-live="polite"></span>';
    $('#vList').before(bar);
    let t = 0;
    bar.querySelector('input').addEventListener('input', e => { clearTimeout(t); t = setTimeout(() => { mq = e.target.value.trim(); render(); }, 180); });
  }
  bar.hidden = view !== 'list';
  return bar;
}
function searchHits(q) {
  const n = q.toLowerCase(), num = Number(q.replace(/[,฿\s]/g, ''));
  return items.filter(x => String(x.note || '').toLowerCase().includes(n) || String(x.cat || '').toLowerCase().includes(n) || (num > 0 && Number(x.amount) === num));
}

function renderList(mm, only) {
  const box = only || $('#vList');
  if (!only) {
    const bar = searchBar(), res = bar.querySelector('.mo-sres');
    if (mq) {
      mm = searchHits(mq);
      const o = sum(mm.filter(x => x.type === 'out')), i = sum(mm.filter(x => x.type === 'in'));
      res.textContent = mm.length ? `พบ ${mm.length} รายการ (ทุกเดือน)${o ? ' · จ่าย ' + baht(o) : ''}${i ? ' · รับ ' + baht(i) : ''}` : 'ไม่พบรายการ';
    } else res.textContent = '';
  }
  box.innerHTML = '';
  if (!mm.length) {
    const E = window.MKScene;
    if (only) box.innerHTML = '<p class="empty">ไม่มีรายการวันนี้</p>';
    else if (mq) box.innerHTML = E ? E.empty('search', 'ไม่พบรายการที่ค้นหา', 'ลองพิมพ์ชื่อ หมวด หรือยอดเงินอื่นดู') : '<p class="empty">ไม่พบรายการที่ค้นหา</p>';
    else box.innerHTML = E ? E.empty('money', 'ยังไม่มีรายการเดือนนี้', 'พิมพ์สั้นๆ เช่น ข้าว 60', '<a class="btn primary" href="#jod" data-jod="1">＋ จดรายการแรก</a>') : '<p class="empty">ยังไม่มีรายการเดือนนี้ แตะ ＋จด ตรงกลางแถบล่าง</p>';
    const j = box.querySelector('[data-jod]'); if (j) j.onclick = e => { e.preventDefault(); typeof openJod === 'function' ? openJod() : (location.hash = 'jod'); };
    return;
  }
  const days = {};
  mm.forEach(x => { (days[x.date] = days[x.date] || []).push(x); });
  Object.keys(days).sort().reverse().forEach(d => {
    const list = days[d].sort((a, b) => (b.created || '').localeCompare(a.created || ''));
    const sec = document.createElement('section');
    sec.className = 'group';
    const o = sum(list.filter(x => x.type === 'out')), i = sum(list.filter(x => x.type === 'in'));
    const dd = new Date(d + 'T00:00:00'), rel = d === today() ? 'วันนี้' : d === ymd(new Date(Date.now() - 864e5)) ? 'เมื่อวาน' : '';
    sec.innerHTML = `<h3 class="mo-day"><b>${dd.getDate()}</b><span class="w">${esc(rel || dd.toLocaleDateString('th-TH', { weekday: 'long' }))}<small>${esc(dd.toLocaleDateString('th-TH', { month: 'short', year: '2-digit' }))}</small></span><span class="t">${i ? '<em class="in">+' + baht(i) + '</em>' : ''}${o ? '<em class="out">−' + baht(o) + '</em>' : ''}</span></h3><div class="items"></div>`;
    list.forEach(x => sec.querySelector('.items').appendChild(row(x)));
    box.appendChild(sec);
  });
}

function renderCal(mm) {
  const box = $('#vCal');
  box.innerHTML = '';
  const [y, m] = month.split('-').map(Number);
  const first = new Date(y, m - 1, 1), days = new Date(y, m, 0).getDate();
  const cal = document.createElement('div');
  cal.className = 'cal';
  const grid = document.createElement('div');
  grid.className = 'cal-grid';
  ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'].forEach(d => { const e = document.createElement('div'); e.className = 'dow'; e.textContent = d; grid.appendChild(e); });
  for (let i = 0; i < first.getDay(); i++) grid.appendChild(document.createElement('div'));
  if (!calDay || calDay.slice(0, 7) !== month) calDay = month === today().slice(0, 7) ? today() : `${month}-01`;
  for (let d = 1; d <= days; d++) {
    const ds = `${month}-${pad(d)}`;
    const list = mm.filter(x => x.date === ds);
    const o = sum(list.filter(x => x.type === 'out')), i = sum(list.filter(x => x.type === 'in'));
    const b = document.createElement('button');
    b.className = 'day mo-dayc' + (ds === today() ? ' today' : '') + (ds === calDay ? ' sel' : '');
    b.innerHTML = `<span class="num">${d}</span>${i ? `<small class="in">+${short$(i)}</small>` : ''}${o ? `<small class="out">-${short$(o)}</small>` : ''}`;
    b.onclick = () => { calDay = ds; qDate = ds === today() ? '' : (ds > today() ? '' : ds); renderQDate(); renderCal(mm); };
    grid.appendChild(b);
  }
  cal.appendChild(grid);
  box.appendChild(cal);
  const h = document.createElement('h3');
  h.className = 'mo-calh';
  h.textContent = dayLabel(calDay);
  box.appendChild(h);
  const holder = document.createElement('div');
  box.appendChild(holder);
  renderList(mm.filter(x => x.date === calDay), holder);
}
const short$ = n => n >= 10000 ? (n / 1000).toFixed(n >= 100000 ? 0 : 1).replace(/\.0$/, '') + 'k' : Math.round(n).toLocaleString('th-TH');

/* ---------- สรุปและกราฟ ---------- */
const PALETTE = ['#ea580c', '#0891b2', '#2563eb', '#ca8a04', '#0d9488', '#db2777', '#7c3aed', '#16a34a', '#e11d48', '#4f46e5', '#c026d3', '#92400e', '#475569', '#94a3b8'];   // สีห่างกันตามกลุ่ม (อาหารส้ม · ค่าบิลเหลืองทอง ไม่ชนกัน)
function donut(parts, total) {
  let a = -Math.PI / 2, out = '';
  const R = 60, r = 38, cx = 70, cy = 70;
  if (parts.length === 1) return `<svg viewBox="0 0 140 140" class="donut"><circle cx="70" cy="70" r="49" fill="none" stroke="${parts[0][2]}" stroke-width="22"/></svg>`;
  parts.forEach(([, v, col]) => {
    const da = v / total * Math.PI * 2, a2 = a + da, big = da > Math.PI ? 1 : 0;
    const p = (rad, ang) => `${cx + rad * Math.cos(ang)},${cy + rad * Math.sin(ang)}`;
    out += `<path d="M${p(R, a)} A${R},${R} 0 ${big} 1 ${p(R, a2)} L${p(r, a2)} A${r},${r} 0 ${big} 0 ${p(r, a)} Z" fill="${col}"/>`;
    a = a2;
  });
  return `<svg viewBox="0 0 140 140" class="donut">${out}</svg>`;
}
function catCard(title, list, type) {
  const by = {}, sub = {};
  list.forEach(x => { const c = String(x.cat || '').trim() || 'อื่นๆ', g = catGroup(type, c), a = Number(x.amount || 0); by[g] = (by[g] || 0) + a; (sub[g] = sub[g] || {})[c] = (sub[g][c] || 0) + a; });
  const parts = Object.entries(by).sort((a, b) => b[1] - a[1]).map(([k, v]) => [k, v, catColor(type, k)]);
  const total = sum(list);
  const card = document.createElement('section');
  card.className = 's-card';
  if (!total) { card.innerHTML = `<h3>${title}</h3><p class="hint">ยังไม่มีข้อมูล</p>`; return card; }
  // แตะกลุ่ม = เปิดดูหมวดย่อย (กลุ่มที่มีหมวดเดียวและเป็นชื่อกลุ่มเอง = ไม่ต้องเปิด)
  card.innerHTML = `<h3>${title} <small>${baht(total)}</small></h3><div class="mo-donut">${donut(parts, total)}<div class="mo-legend">${parts.map(([k, v, col]) => {
    const head = `<i style="background:${col}"></i><span>${icon(type, k)} ${esc(k)}</span><b>${baht(v)}</b><small>${Math.round(v / total * 100)}%</small>`;
    const ss = Object.entries(sub[k] || {}).sort((a, b) => b[1] - a[1]);
    if (ss.length < 2 && (!ss[0] || ss[0][0] === k)) return `<div>${head}</div>`;
    return `<details class="lg-g"><summary>${head}</summary>${ss.map(([c, w]) => `<div class="lg-s"><i></i><span>${icon(type, c)} ${esc(c === k ? 'ทั่วไป' : c)}</span><b>${baht(w)}</b><small>${Math.round(w / total * 100)}%</small></div>`).join('')}</details>`;
  }).join('')}${parts.some(([k]) => { const ss = Object.keys(sub[k] || {}); return ss.length > 1 || (ss[0] && ss[0] !== k); }) ? '<p class="lg-hint">แตะกลุ่มที่มีลูกศรเพื่อดูหมวดย่อย</p>' : ''}</div></div>`;
  return card;
}
function renderChart(mm) {
  const box = $('#vChart');
  box.innerHTML = '';
  // 🎯 งบ + 🔁 รายการประจำ
  const tools = document.createElement('section');
  tools.className = 's-card mo-tools';
  const nb = Object.keys(mcfg.budgets || {}).length, nr = (mcfg.recur || []).length;
  tools.innerHTML = `<button type="button" id="goBud">🎯 งบรายหมวด<small>${nb ? 'ตั้งไว้ ' + nb + ' หมวด' : 'ยังไม่ได้ตั้ง'}</small></button><button type="button" id="goRec">🔁 รายการประจำ<small>${nr ? nr + ' รายการ' : 'เช่น ค่าเน็ต ค่าโทรศัพท์'}</small></button><button type="button" id="goCard">🖼 การ์ดสรุปเดือน<small>ทำรูปไว้แชร์ลงสตอรี่</small></button><button type="button" id="goExp">📤 ส่งออกข้อมูล<small>ไฟล์ CSV เปิดใน Excel ได้</small></button>${window.JK_ROLE === 'user' ? '<button type="button" id="goBills" class="wide">📥 ดึงรายจ่ายจากบิลหาร<small>ส่วนที่คุณจ่ายในบิลกลุ่ม LINE จดเข้าแอปได้เลย ไม่ต้องจดซ้ำ</small></button>' : ''}`;
  const ru = LS.get('recatUndo', null);
  if (ru && Date.now() - ru.at < 14 * 864e5) { tools.insertAdjacentHTML('beforeend', '<button type="button" id="goRecatUndo" class="wide">↩️ ยกเลิกการแยกหมวดย่อย<small>ย้ายรายการเก่ากลับหมวดเดิม (ได้ถึง 14 วันหลังแยก)</small></button>'); tools.querySelector('#goRecatUndo').onclick = async () => { if (await askOk('ย้าย ' + ru.changes.length + ' รายการกลับหมวดเดิม?', { ok: 'ย้ายกลับ' })) recatUndo(); }; }
  tools.querySelector('#goBud').onclick = openBud;
  tools.querySelector('#goRec').onclick = openRec;
  tools.querySelector('#goExp').onclick = openExport;
  tools.querySelector('#goCard').onclick = () => openMonthCard(mm);
  const gb = tools.querySelector('#goBills'); if (gb) gb.onclick = openBillImport;
  box.appendChild(tools);
  const jump = document.createElement('nav'); jump.className = 's-jump'; jump.setAttribute('aria-label', 'ไปยังส่วน');
  box.appendChild(jump);
  const bud = budCard(mm);
  if (bud) box.appendChild(bud);
  box.appendChild(catCard('รายจ่ายแยกหมวด', mm.filter(x => x.type === 'out'), 'out'));
  const rc = recCard();
  if (rc) box.appendChild(rc);
  const sh = shopCard();
  if (sh) box.appendChild(sh);
  const tr = trendCard();
  if (tr) box.appendChild(tr);
  const ins = mm.filter(x => x.type === 'in');
  if (new Set(ins.map(x => catGroup('in', x.cat))).size > 1) box.appendChild(catCard('รายรับแยกหมวด', ins, 'in'));   // หมวดเดียว = วงกลมเต็มวงไม่บอกอะไร
  // 12 เดือน
  const ms = Array.from({ length: 12 }, (_, i) => addMonth(month, i - 11));
  const data = ms.map(m => { const l = items.filter(x => inMonth(x, m)); return [m, sum(l.filter(x => x.type === 'in')), sum(l.filter(x => x.type === 'out'))]; });
  const max = Math.max(1, ...data.flatMap(d => [d[1], d[2]]));
  const card = document.createElement('section');
  card.className = 's-card';
  card.innerHTML = `<h3>ย้อนหลัง 12 เดือน <small><i class="lg in"></i>รายรับ <i class="lg out"></i>รายจ่าย</small></h3><div class="mo-bars">${data.map(([m, i, o]) =>
    `<button class="mo-bar${m === month ? ' on' : ''}" data-m="${m}" title="${monthName(m)}: รับ ${baht(i)} จ่าย ${baht(o)}"><span class="pair"><i class="in" style="height:${i / max * 100}%"></i><i class="out" style="height:${o / max * 100}%"></i></span><span class="m">${monthShort(m)}</span></button>`).join('')}</div>`;
  card.querySelectorAll('.mo-bar').forEach(b => b.onclick = () => { month = b.dataset.m; render(); });
  box.appendChild(card);
  // ตาราง
  const t = document.createElement('section');
  t.className = 's-card';
  t.dataset.jump = 'ตาราง';
  t.innerHTML = `<h3>สรุปรายเดือน</h3><div class="mo-tblw" tabindex="0" role="region" aria-label="ตารางสรุปรายเดือน"><table class="mo-tbl"><thead><tr><th>เดือน</th><th>รายรับ</th><th>รายจ่าย</th><th>คงเหลือ</th></tr></thead><tbody>${data.slice().reverse().filter(d => d[1] || d[2]).map(([m, i, o]) =>
    `<tr><td>${monthName(m)}</td><td class="in">${baht(i)}</td><td class="out">${baht(o)}</td><td class="${i - o < 0 ? 'out' : ''}">${i - o < 0 ? '-' : ''}${baht(Math.abs(i - o))}</td></tr>`).join('') || '<tr><td colspan="4" class="hint">ยังไม่มีข้อมูล</td></tr>'}</tbody></table></div>`;
  box.appendChild(t);
  // 📍 ปุ่มลัดไปแต่ละการ์ด (ชื่อสั้นจากหัวการ์ด)
  const SHORT = [[/งบ/, 'งบ'], [/รายจ่ายแยก/, 'หมวด'], [/จ่ายประจำ/, 'ประจำ'], [/จ่ายบ่อย/, 'ร้าน'], [/แนวโน้ม/, 'แนวโน้ม'], [/รายรับแยก/, 'รายรับ'], [/12 เดือน/, '12 เดือน'], [/สรุปรายเดือน/, 'ตาราง']];
  box.querySelectorAll('.s-card:not(.mo-tools)').forEach(c => {
    const h = c.querySelector('h3'), k = h && SHORT.find(x => x[0].test(h.textContent));
    if (!k) return;
    const b = document.createElement('button'); b.type = 'button'; b.textContent = k[1];
    b.onclick = () => c.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    jump.appendChild(b);
  });
  if (jump.children.length < 3) jump.remove();
}

/* ---------- 🔁 จ่ายประจำ: เดือนนี้เทียบเดือนก่อน (เดือนที่กำลังดู) ---------- */
function recCard() {
  const list = (mcfg.recur || []).filter(r => r.type !== 'in' && recLive(r, month + '-01'));
  if (!list.length) return null;
  const pm = addMonth(month, -1);
  const rows = list.map(r => { const cur = sum(recHits(r, month)), prev = sum(recHits(r, pm)); return { r, cur, prev, est: cur || (r.vary ? prev || r.amount : r.amount) }; }).sort((a, b) => recDueDay(a.r, today()).localeCompare(recDueDay(b.r, today())));
  const est = rows.reduce((t, x) => t + (x.r.freq === 'y' ? Number(x.r.amount || x.est || 0) / 12 : x.r.freq === 'w' ? Number(x.r.amount || x.est || 0) * 52 / 12 : Number(x.est || 0)), 0),   // รายปี/รายสัปดาห์ เฉลี่ยเป็นต่อเดือน
    paid = rows.reduce((t, x) => t + x.cur, 0);
  const c = document.createElement('section');
  c.className = 's-card rec-card';
  c.innerHTML = `<h3>จ่ายประจำ <small>เดือนละประมาณ ${baht(Math.round(est))}</small></h3>
    <p class="rec-sum">จ่ายแล้ว ${rows.filter(x => x.cur).length} จาก ${rows.length} รายการ · ${baht(paid)}</p>
    ${rows.map(({ r, cur, prev }) => {
      const ch = cur && prev ? (cur - prev) / prev : 0;
      const tag = !cur ? `<small class="rec-wait">${month === today().slice(0, 7) ? (r.auto && !r.vary ? 'ระบบจดให้ ' : 'ยังไม่จ่าย · ') + recLabel(r) : 'ไม่ได้จด'}</small>` : prev ? `<small class="${ch > 0.1 ? 'up' : ch < -0.1 ? 'down' : ''}">${ch > 0.1 ? '▲' : ch < -0.1 ? '▼' : '≈'} เดือนก่อน ${baht(prev)}${Math.abs(ch) > 0.1 ? ' (' + (ch > 0 ? '+' : '') + Math.round(ch * 100) + '%)' : ''}</small>` : '<small>เดือนก่อนไม่ได้จด</small>';
      return `<div class="rec-row"><span class="trend-k">${icon('out', r.cat)} ${esc(r.note)}${r.vary ? ' <em class="rec-v">ยอดเปลี่ยน</em>' : ''}</span><span class="trend-v"><b>${cur ? baht(cur) : r.vary ? '—' : baht(r.amount)}</b>${tag}</span></div>`;
    }).join('')}
    <button type="button" class="link-btn" id="recEdit">⚙️ จัดการรายการประจำ</button>`;
  c.querySelector('#recEdit').onclick = openRec;
  return c;
}
/* ---------- 🏪 ร้าน/รายการที่จ่ายบ่อย 90 วัน (ชื่อเดียวกัน ≥3 ครั้ง) ---------- */
const shopKey = n => String(n || '').replace(/^[^\p{L}\p{N}]+/u, '').replace(/[\d,.]+\s*(บาท|บ\.?)?/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
function shopCard() {
  const since = ymd(new Date(Date.now() - 90 * 864e5)), m = {};
  items.forEach(x => {
    if (x.type !== 'out' || x.date < since || x.goal || x.hkb || /^🔁/.test(x.note || '') || ['ค่าบิล', 'บ้าน', 'การเงิน'].includes(catGroup('out', x.cat))) return;   // บิลประจำไม่ใช่ร้าน
    const k = shopKey(x.note);
    if (!k || k.length < 2 || /^(รายจ่าย|อื่นๆ)$/.test(k)) return;
    const o = m[k] = m[k] || { name: '', n: 0, total: 0, last: '', cat: '' };
    o.n++; o.total += Number(x.amount || 0);
    if (x.date >= o.last) { o.last = x.date; o.name = String(x.note).trim(); o.cat = x.cat || o.cat; }
  });
  const top = Object.values(m).filter(o => o.n >= 3).sort((a, b) => b.n - a.n || b.total - a.total).slice(0, 5);
  if (!top.length) return null;
  const c = document.createElement('section');
  c.className = 's-card shop-card';
  c.innerHTML = `<h3>จ่ายบ่อย <small>90 วันล่าสุด</small></h3>${top.map(o => `<div class="rec-row"><span class="trend-k">${icon('out', o.cat)} ${esc(o.name)} <em class="shop-n">×${o.n}</em></span><span class="trend-v"><b>${baht(Math.round(o.total))}</b><small>เฉลี่ยครั้งละ ${baht(Math.round(o.total / o.n))}</small></span></div>`).join('')}`;
  return c;
}

/* ---------- 📈 แนวโน้ม 6 เดือนรายหมวด ---------- */
function trendCard() {
  const ms = Array.from({ length: 6 }, (_, i) => addMonth(month, i - 5));
  const by = {};
  items.filter(x => x.type === 'out' && ms.includes((x.date || '').slice(0, 7))).forEach(x => {
    const k = catGroup('out', x.cat), i = ms.indexOf(x.date.slice(0, 7));
    (by[k] = by[k] || [0, 0, 0, 0, 0, 0])[i] += Number(x.amount || 0);
  });
  const cats = Object.entries(by).map(([k, v]) => {
    const prev = v.slice(2, 5), avg = prev.reduce((a, b) => a + b, 0) / 3, cur = v[5];
    return { k, v, cur, avg, total: v.reduce((a, b) => a + b, 0), ch: avg ? (cur - avg) / avg : (cur ? 1 : 0) };
  }).filter(c => c.total > 0).sort((a, b) => b.total - a.total).slice(0, 7);
  if (!cats.length) return null;
  const c = document.createElement('section');
  c.className = 's-card trend-card';
  const mx = Math.max(...cats.flatMap(x => x.v), 1);
  const up = cats.filter(x => x.avg && x.ch >= 0.2 && x.cur - x.avg >= 300).sort((a, b) => (b.cur - b.avg) - (a.cur - a.avg))[0];
  c.innerHTML = `<h3>แนวโน้ม 6 เดือน <small>${ms.map(monthShort).join(' ')}</small></h3>
    ${up ? `<p class="trend-note">⚠️ <b>${esc(up.k)}</b> เดือนนี้ ${baht(up.cur)} สูงกว่าค่าเฉลี่ย 3 เดือนก่อน ${baht(Math.round(up.cur - up.avg))} (+${Math.round(up.ch * 100)}%)</p>` : ''}
    ${cats.map(x => `<div class="trend-r"><span class="trend-k">${icon('out', x.k)} ${esc(x.k)}</span>
      <span class="spark">${x.v.map((v, i) => `<i style="height:${Math.max(2, Math.round(v / mx * 26))}px"${i === 5 ? ' class="now"' : ''} title="${monthShort(ms[i])} ${baht(v)}"></i>`).join('')}</span>
      <span class="trend-v"><b>${baht(x.cur)}</b><small class="${!x.cur && month === today().slice(0, 7) ? '' : x.ch > 0.15 ? 'up' : x.ch < -0.15 ? 'down' : ''}">${!x.cur && month === today().slice(0, 7) ? 'เดือนนี้ยังไม่มี · เฉลี่ย ' + baht(Math.round(x.avg)) : x.avg ? (x.ch > 0.15 ? '▲' : x.ch < -0.15 ? '▼' : '≈') + ' เฉลี่ย ' + baht(Math.round(x.avg)) : 'ใหม่'}</small></span></div>`).join('')}`;
  return c;
}

/* ---------- 🐷 เป้าออมเงิน (เก็บใน MONEY_CFG.goals) ---------- */
function goalCard(mm) {
  const goals = mcfg.goals || [];
  const net = sum(mm.filter(x => x.type === 'in')) - sum(mm.filter(x => x.type === 'out'));
  const c = document.createElement('section');
  c.className = 's-card goal-card';
  const left = by => { if (!by) return 0; const [y, m] = by.split('-').map(Number), [y0, m0] = today().slice(0, 7).split('-').map(Number); return Math.max(1, (y - y0) * 12 + (m - m0) + 1); };
  c.innerHTML = `<h3>เป้าออมเงิน <button type="button" class="mini" id="goalAdd">＋ ตั้งเป้า</button></h3>` + (goals.length ? goals.map((g, i) => {
    const p = Math.min(100, Math.round(g.saved / g.target * 100)), rest = Math.max(0, g.target - g.saved), n = left(g.by), per = n ? Math.ceil(rest / n) : 0;
    return `<div class="goal" data-i="${i}"><div class="goal-h"><b>${esc(g.name)}</b><span>${baht(g.saved)} <small>/ ${baht(g.target)}</small></span></div>
      <i class="goal-bar"><em style="width:${p}%"></em></i>
      <div class="goal-f"><small>${rest ? (g.by ? `ต้องเก็บเดือนละ ${baht(per)} ถึง ${monthName(g.by)}` : `เหลืออีก ${baht(rest)}`) : '🎉 ครบเป้าแล้ว'}${rest && per && net < per && month === today().slice(0, 7) ? ` · เดือนนี้เหลือ ${baht(net)}` : ''}</small>
      <span>${rest ? '' : `<button type="button" class="mini buy" data-buy="${i}">ซื้อแล้ว</button>`}<button type="button" class="mini" data-dep="${i}">＋ เก็บเพิ่ม</button><button type="button" class="link-btn" data-ed="${i}">แก้</button></span></div></div>`;
  }).join('') : `<p class="hint">ตั้งเป้า เช่น "เที่ยวญี่ปุ่น ฿40,000 ภายใน มี.ค." แล้วบอกได้ว่าต้องเก็บเดือนละเท่าไหร่${net > 0 ? ` · เดือนนี้เหลือ ${baht(net)}` : ''}</p>`);
  c.querySelector('#goalAdd').onclick = () => openGoal(-1);
  c.querySelectorAll('[data-buy]').forEach(b => b.onclick = () => buyGoal(+b.dataset.buy));
  c.querySelectorAll('[data-ed]').forEach(b => b.onclick = () => openGoal(+b.dataset.ed));
  c.querySelectorAll('[data-dep]').forEach(b => b.onclick = async () => {
    const g = mcfg.goals[+b.dataset.dep];
    const v = (await askText(`เก็บเข้า "${g.name}" เพิ่มเท่าไหร่ (ใส่ติดลบ = ถอนออก)`, ''));
    if (v == null || !String(v).trim()) return;
    const a = parseBaht(v);
    if (!a) { showStatus('ใส่ยอดเป็นตัวเลข เช่น 500'); return; }
    const was = Number(g.saved) || 0;
    g.saved = Math.max(0, was + a); g.log = [...(g.log || []), { d: today(), a }];
    saveGoals(); toast(`🐷 ${g.name} ${a > 0 ? '+' : ''}${baht(a)} → ${baht(g.saved)}`);
    if (window.MKCat) { if (was < g.target && g.saved >= g.target) { MKCat.rain(); if (MKCat.transform) MKCat.transform(null, { say: '✨ ครบเป้าแล้ว! แปลงร่างแมวทองคำ' }); toast(`🎉 ครบเป้า "${g.name}" แล้ว! แมวกวักโปรยเหรียญฉลองให้`); } else if (a > 0) MKCat.ding(); }
  });
  return c;
}
/* ซื้อของตามเป้าแล้ว: จดเป็นรายจ่าย (ราคาที่จ่ายจริง) แล้วปิดเป้า · เงินที่เก็บเข้าเป้าก่อนหน้าไม่ได้นับเป็นรายจ่าย จึงนับครั้งเดียวตอนซื้อ */
async function buyGoal(i) {
  const g = (mcfg.goals || [])[i];
  if (!g) return;
  const v = (await askText(`ซื้อ "${g.name}" แล้ว จ่ายจริงเท่าไหร่ (จะจดเป็นรายจ่ายและปิดเป้านี้)`, String(g.target || '')));
  if (v === null) return;
  const a = parseBaht(v);
  if (!(a > 0)) { showStatus('ใส่ราคาที่จ่ายจริงด้วย'); return; }
  const x = { id: uid(), type: 'out', date: today(), amount: String(a), note: g.name, cat: guessCat('out', g.name) || 'อื่นๆ', pay: '', file: null, created: new Date().toISOString() };
  upsert(x);
  mcfg.goals.splice(i, 1);
  saveGoals();
  toast(`🛍 จด ${baht(a)} · ${g.name} และปิดเป้าแล้ว`, () => { del(x.id); mcfg.goals.splice(i, 0, g); saveGoals(); }, () => openDlg(x));
  try { upsert((await api('money_save', { item: x })).item); render(); jodEarn(); }
  catch (e) { showStatus('จดรายจ่ายไม่สำเร็จ: ' + e.message); }
}
/* แท็บ ออม: ยอดรวมที่เก็บไว้ + เดือนนี้ควรเก็บเท่าไหร่ + เป้าแต่ละอัน */
function renderSave(mm) {
  const box = $('#vSave'), goals = mcfg.goals || [];
  box.innerHTML = '';
  const left = by => { if (!by) return 0; const [y, m] = by.split('-').map(Number), [y0, m0] = today().slice(0, 7).split('-').map(Number); return Math.max(1, (y - y0) * 12 + (m - m0) + 1); };
  const saved = goals.reduce((t, g) => t + (Number(g.saved) || 0), 0);
  const need = goals.reduce((t, g) => { const r = Math.max(0, g.target - g.saved), n = left(g.by); return t + (r && n ? Math.ceil(r / n) : 0); }, 0);
  const net = sum(mm.filter(x => x.type === 'in')) - sum(mm.filter(x => x.type === 'out'));
  if (goals.length) {
    const h = document.createElement('section');
    h.className = 's-card sv-sum';
    h.innerHTML = `<div><small>ออมไว้รวม</small><b class="in">${baht(saved)}</b></div><div><small>เดือนนี้ควรเก็บ</small><b>${baht(need)}</b>${need && month === today().slice(0, 7) ? `<small>${net >= need ? 'คงเหลือเดือนนี้พอ' : 'คงเหลือเดือนนี้ ' + baht(Math.max(0, net))}</small>` : ''}</div>`;
    box.appendChild(h);
  }
  if (window.MKCat) {   // 🐷 แมวหยอดกระปุก (ตกแต่ง ไม่เพิ่มพลัง)
    const pig = document.createElement('div'); pig.className = 'sv-pig';
    // 🐷 มีเป้า = กระปุกโตตามเงินที่ออมจริง (สัดส่วนรวมทุกเป้า) · ยังไม่มีเป้า = แมวหยอดกระปุกตกแต่ง
    const tgt = goals.reduce((t, g) => t + (Number(g.target) || 0), 0);
    const bank = goals.length && tgt && MKCat.piggyBank ? MKCat.piggyBank(saved / tgt, { label: Math.round(saved / tgt * 100) + '% ของเป้า', w: 150 }) : '';
    if (bank) pig.innerHTML = bank; else pig.innerHTML = MKCat.raw('piggy', { xs: true, calm: true, acc: '', say: goals.length ? 'หยอดทีละนิด เดี๋ยวก็ถึงเป้า' : 'ตั้งเป้าแรก แล้วมาหยอดกระปุกกัน' });
    box.appendChild(pig);
  }
  box.appendChild(goalCard(mm));
  const p = document.createElement('p');
  p.className = 'hint sv-note';
  p.textContent = 'เงินที่เก็บเข้าเป้าไม่นับเป็นรายจ่าย พอซื้อของจริงกด "ซื้อแล้ว" ระบบจดเป็นรายจ่ายและปิดเป้าให้';
  box.appendChild(p);
}
/* ต้องจัดการ: รายการประจำที่ไม่ได้ตั้งให้จดเอง ใกล้ถึงหรือเลยกำหนดเดือนนี้ แตะแล้วเปิดแผ่นจดพร้อมข้อความ */
let todoOpen = false;
function renderTodo() {
  const box = $('#todo');
  if (!box) return;
  const ym = today().slice(0, 7), d = +today().slice(8, 10);
  const due = view === 'owe' || month !== ym ? [] : recDue(3);
  const bills = view === 'owe' || month !== ym ? [] : billAlerts(ym).filter(b => (LS.get('billHide', {}))[b.k] !== ym);
  const plan = view === 'owe' || month !== ym || LS.get('recat', '') ? [] : recatPlan();
  const dues = view === 'owe' || month !== ym ? [] : dueDebts();
  const olds = view === 'owe' || month !== ym || LS.get('oldHide', '') === ym ? [] : oldDebts();
  // 🎯 งบหมวดที่ใช้ถึง 80% แล้ว (เดือนนี้) · ไม่ส่ง LINE · ปิดได้ทีละหมวดจนสิ้นเดือน
  const hid = LS.get('budHide', {}), buds = view === 'owe' || month !== ym ? [] : budUse(items.filter(x => inMonth(x, ym))).filter(b => b.pct >= 80 && hid[b.k] !== ym);
  const none = !due.length && !dues.length && !olds.length && !buds.length && !bills.length && !plan.length;
  box.hidden = none;
  if (none) { box.innerHTML = ''; return; }
  const when = s => { const n = Math.round((new Date(s + 'T00:00:00') - new Date(today() + 'T00:00:00')) / 864e5); return n < 0 ? 'เลยนัดมา ' + (-n) + ' วัน' : n === 0 ? 'นัดคืนวันนี้' : 'นัดคืนพรุ่งนี้'; };
  box.innerHTML = `<h3>ต้องจัดการ</h3>` + due.map((r, i) => `<button type="button" class="todo-r" data-i="${i}"><span><b>${icon(r.type || 'out', r.cat)} ${esc(r.note)} ${r.vary ? '' : baht(r.amount)}</b><small>${r.vary ? 'ยอดเปลี่ยนทุก' + recPerName(r) + (recLast(r) ? ' · ' + recPerName(r) + 'ก่อน ' + baht(recLast(r)) : '') : 'รายการประจำ'} · ${recLeft(r) < 0 ? 'เลยกำหนดมา ' + (-recLeft(r)) + ' วัน' : recLeft(r) === 0 ? 'ครบกำหนดวันนี้' : 'ครบกำหนดอีก ' + recLeft(r) + ' วัน'}</small></span><em>จดเลย</em></button>`).join('')
    + dues.map((x, i) => `<button type="button" class="todo-r" data-d="${i}"><span><b>${esc(x.they ? x.name + ' ค้างเรา' : 'เราค้าง ' + x.name)} ${baht(x.left)}</b><small>${esc([x.title, when(x.due)].filter(Boolean).join(' · '))}</small></span><em>${x.they ? 'ทวง' : 'ดู'}</em></button>`).join('')
    + buds.map(b => `<div class="todo-r bud" data-b="${esc(b.k)}"><span><b>${icon('out', b.k)} ${esc(b.k)} ${b.used > b.lim ? 'เกินงบ ' + baht(b.used - b.lim) : 'ใช้ไป ' + Math.round(b.pct) + '% ของงบ'}</b><small>${b.used > b.lim ? 'ใช้ ' + baht(b.used) + ' จากงบ ' + baht(b.lim) : 'เหลือ ' + baht(Math.max(0, b.lim - b.used)) + ' จากงบ ' + baht(b.lim)}</small></span><button type="button" class="link-btn" data-bh="${esc(b.k)}">ซ่อน</button></div>`).join('');
  if (olds.length) box.insertAdjacentHTML('beforeend', `<div class="todo-r bud old" role="button" tabindex="0" id="oldGo"><span><b>🕰 เพื่อนค้างเกิน 30 วัน ${olds.length} คน · ${baht(olds.reduce((s, x) => s + x.left, 0) / 100)}</b><small>${esc(olds.slice(0, 3).map(x => x.name).join(' · '))}${olds.length > 3 ? ' …' : ''} · แตะเพื่อทวงหรือตั้งวันนัด</small></span><button type="button" class="link-btn" data-oldh="1">ซ่อน</button></div>`);
  if (bills.length) box.insertAdjacentHTML('beforeend', bills.map(b => `<div class="todo-r bud bill"><span><b>${icon('out', b.k)} ${esc(b.k)} เดือนนี้แพงกว่าปกติ ${Math.round(b.pct * 100)}%</b><small>${baht(b.cur)} · เฉลี่ย ${b.n} เดือนก่อน ${baht(Math.round(b.avg))} · ลองเช็กบิลว่ามีอะไรผิดปกติไหม</small></span><button type="button" class="link-btn" data-billh="${esc(b.k)}">ซ่อน</button></div>`).join(''));
  if (plan.length) box.insertAdjacentHTML('beforeend', `<button type="button" class="todo-r recat" id="recatGo"><span><b>🗂 แยกหมวดย่อยให้รายการเก่า ${plan.length} รายการ</b><small>เช่น ค่าน้ำไฟ → ค่าไฟ / ค่าน้ำ · ดูก่อนได้ ยกเลิกทีหลังได้</small></span><em>ดูเลย</em></button>`);
  const rg = box.querySelector('#recatGo'); if (rg) rg.onclick = openRecat;
  // มากกว่า 1 เรื่อง = ย่อเป็นแถวเดียว บอกจำนวน + เรื่องแรก · แตะเพื่อกาง (รายการอยู่ใกล้ขึ้น · 28 ธ.ค. 2569)
  const rows = [...box.querySelectorAll('.todo-r')], fold = rows.length > 1;
  box.classList.toggle('one', !fold); box.classList.toggle('shut', fold && !todoOpen);
  if (fold) {
    const h = box.querySelector('h3'), m = document.createElement('button'), t1 = rows[0].querySelector('b').textContent.trim().replace(/\s+/g, ' ');
    m.type = 'button'; m.className = 'todo-sum'; m.setAttribute('aria-expanded', String(todoOpen));
    m.innerHTML = `<span><b>ต้องจัดการ ${rows.length} เรื่อง</b><small>${esc(t1)}${rows.length > 1 ? ' และอีก ' + (rows.length - 1) + ' เรื่อง' : ''}</small></span><i aria-hidden="true">${(window.ICO && ICO.next) || '›'}</i>`;
    m.onclick = () => { todoOpen = !todoOpen; renderTodo(); const n = $('#todo .todo-sum'); if (n) n.focus({ preventScroll: true }); };
    h.replaceWith(m);
  }
  const og = box.querySelector('#oldGo'); if (og) og.onclick = og.onkeydown = e => { if (e.type === 'keydown' && e.key !== 'Enter') return; if (e.target.closest('[data-oldh]')) { e.stopPropagation(); LS.set('oldHide', ym); renderTodo(); return; } location.hash = 'owe'; };
  box.querySelectorAll('[data-billh]').forEach(b => b.onclick = e => { e.stopPropagation(); const h = LS.get('billHide', {}); h[b.dataset.billh] = ym; LS.set('billHide', h); renderTodo(); });
  box.querySelectorAll('[data-bh]').forEach(b => b.onclick = e => { e.stopPropagation(); const h = LS.get('budHide', {}); h[b.dataset.bh] = ym; LS.set('budHide', h); renderTodo(); });
  box.querySelectorAll('[data-b]').forEach(b => b.onclick = () => goView('chart'));
  if (due.length) { const rl = document.createElement('button'); rl.type = 'button'; rl.className = 'link-btn'; rl.textContent = 'จัดการรายการประจำ'; rl.onclick = openRec; box.appendChild(rl); }
  box.querySelectorAll('[data-i]').forEach(b => b.onclick = () => jodRec(due[+b.dataset.i]));
  box.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { const x = dues[+b.dataset.d]; location.hash = 'owe'; setTimeout(() => { if (x.person && typeof openPerson === 'function') openPerson(x.person, false, x.they); }, 60); });
}
/* ---------- 🔁 รายการประจำ: จ่ายแล้วหรือยัง · ยอดเท่าเดิม/ยอดเปลี่ยนทุกเดือน ---------- */
/** รายการที่นับว่าเป็นรายการประจำนี้ในเดือน ym (ชื่อตรง หรือ หมวดตรง + ยอดตรง/ยอดเปลี่ยนได้) · ตรงกับ moneyRecPaid_ หลังบ้าน */
/* 🗓 รอบของรายการประจำ: m รายเดือน (ค่าเริ่ม) · w รายสัปดาห์ (wd 0=อาทิตย์) · y รายปี (mon + day) · until = วันสิ้นสุด */
const REC_WD = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสฯ', 'ศุกร์', 'เสาร์'], REC_MON = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
const recD = s => new Date(s + 'T12:00:00');
function recPer(r, ds) {
  const f = r.freq || 'm';
  if (f === 'w') { const d = recD(ds), a = new Date(d); a.setDate(d.getDate() - (d.getDay() + 6) % 7); const b = new Date(a); b.setDate(a.getDate() + 6); return { from: ymd(a), to: ymd(b), key: 'w' + ymd(a) }; }
  if (f === 'y') { const y = ds.slice(0, 4); return { from: y + '-01-01', to: y + '-12-31', key: y }; }
  const m = ds.slice(0, 7); return { from: m + '-01', to: m + '-31', key: m };
}
function recDueDay(r, ds) {
  const f = r.freq || 'm';
  if (f === 'w') { const a = recD(recPer(r, ds).from); a.setDate(a.getDate() + (Number(r.wd || 0) + 6) % 7); return ymd(a); }
  if (f === 'y') { const y = +ds.slice(0, 4), mo = Math.min(12, Math.max(1, +r.mon || 1)); return `${y}-${pad(mo)}-${pad(Math.min(r.day || 1, new Date(y, mo, 0).getDate()))}`; }
  const ym = ds.slice(0, 7); return `${ym}-${pad(Math.min(r.day || 1, new Date(+ym.slice(0, 4), +ym.slice(5, 7), 0).getDate()))}`;
}
const recLive = (r, ds) => !r.until || ds <= r.until;
const recLabel = r => ((r.freq || 'm') === 'w' ? 'ทุกวัน' + REC_WD[+r.wd || 0] : r.freq === 'y' ? 'ทุกปี ' + (r.day || 1) + ' ' + REC_MON[(+r.mon || 1) - 1] : 'ทุกวันที่ ' + (r.day || 1)) + (r.until ? ' · ถึง ' + r.until.split('-').reverse().slice(0, 2).join('/') + '/' + (+r.until.slice(0, 4) + 543) : '');
const recPerName = r => ({ w: 'สัปดาห์', y: 'ปี' })[r.freq] || 'เดือน';
function recHits(r, ym) {
  const per = (r.freq || 'm') === 'm' ? { from: ym + '-01', to: ym + '-31' } : recPer(r, ym === today().slice(0, 7) ? today() : ym + '-28');
  return recHitsIn(r, per.from, per.to);
}
function recHitsIn(r, from, to) {
  // ชื่อตรงต้องอยู่กลุ่มเดียวกัน (ค่าน้ำ ≠ ค่าน้ำมัน) · หมวดตรงนับเฉพาะหมวดย่อย (ชื่อกลุ่ม/ชื่อเดิมกว้างเกิน)
  const full = String(r.note || '').trim(), clash = (mcfg.recur || []).some(o => o !== r && o.id !== r.id && String(o.note || '').trim().slice(0, 6) === full.slice(0, 6));
  const nm = clash ? full : full.slice(0, 6), t = r.type === 'in' ? 'in' : 'out', rg = r.cat ? catGroup(t, r.cat) : '';
  const longer = clash ? (mcfg.recur || []).map(o => String(o.note || '').trim()).filter(n => n.length > full.length && n.includes(full)) : [];   // ค่าเน็ต กับ ค่าเน็ตมือถือ
  const leaf = r.cat && !CAT_OLD[r.cat] && !(CAT_GRP[t][r.cat] === r.cat && catSubs(t, r.cat).length);
  return items.filter(x => x.date >= from && x.date <= to && x.type === t && !x.goal && ((nm && String(x.note || '').includes(nm) && !longer.some(n => String(x.note || '').includes(n)) && (!rg || !x.cat || catGroup(t, x.cat) === rg)) || (leaf && x.cat === r.cat && (r.vary || Number(x.amount) === Number(r.amount)))));
}
const recPaid = (r, ym) => recHits(r, ym).length > 0;
const recLast = r => { if ((r.freq || 'm') === 'm') return sum(recHits(r, addMonth(today().slice(0, 7), -1))); const d = recD(recPer(r, today()).from); d.setDate(d.getDate() - 1); const p = recPer(r, ymd(d)); return sum(recHitsIn(r, p.from, p.to)); };
const recLeft = r => Math.round((recD(recDueDay(r, today())) - recD(today())) / 864e5);   // วันที่เหลือถึงกำหนด (ติดลบ = เลยแล้ว)
/** ที่ยังไม่ได้จดเดือนนี้ และถึงกำหนดภายใน ahead วัน (auto = ระบบจดให้ ไม่ต้องเตือน) */
function recDue(ahead) {
  const t = today(), ym = t.slice(0, 7);
  return (mcfg.recur || []).filter(r => !(r.auto && !r.vary) && recLive(r, t) && recLeft(r) <= ahead && !recPaid(r, ym));
}
/** แตะรายการประจำ = เปิดแผ่นจด (ยอดเปลี่ยน = ใส่แค่ชื่อ ให้พิมพ์ยอดจริงเอง) */
function jodRec(r) {
  qType = r.type || 'out'; qCat = r.cat || ''; render();
  openJod(r.vary ? r.note + ' ' : `${r.amount} ${r.note}`);
  if (r.vary) toast('ใส่ยอดจริงของ' + r.note + 'เดือนนี้' + (recLast(r) ? ' (เดือนก่อน ' + baht(recLast(r)) + ')' : ''));
}
/* 🔔 เปิดแอปแล้วมีรายการประจำถึงวัน/เลยวันยังไม่จด = เด้งเตือนวันละครั้ง (รอข้อมูลสดทั้งรายการและตั้งค่าก่อน) */
let nagReady = { items: false, cfg: false };
document.addEventListener('m:synced', () => { nagReady.items = true; recNag(); });
function recNag() {
  if (!nagReady.items || !nagReady.cfg || view === 'owe' || LS.get('recNag', '') === today() || document.querySelector('dialog[open]') || document.body.classList.contains('jod')) return;
  const list = recDue(0).filter(r => recLeft(r) === 0);   // 🔕 v219 เด้งเฉพาะวันครบกำหนด · เลยกำหนดแล้วอยู่ใน "ต้องจัดการ" อยู่แล้ว ไม่เด้งซ้ำทุกวัน
  if (!list.length) return;
  LS.set('recNag', today());
  let dlg = $('#nagDlg');
  if (!dlg) { dlg = document.createElement('dialog'); dlg.id = 'nagDlg'; document.body.appendChild(dlg); }
  const d = +today().slice(8, 10);
  dlg.innerHTML = `<form method="dialog"><h2 tabindex="-1" autofocus>🔔 ถึงวันจ่ายแล้ว</h2><p class="hint">รายการประจำที่ถึงกำหนดแล้วยังไม่ได้จด แตะเพื่อจด</p><div class="nag-rows">${list.map((r, i) =>
    `<button type="button" class="todo-r" data-n="${i}"><span><b>${icon(r.type || 'out', r.cat)} ${esc(r.note)} ${r.vary ? '' : baht(r.amount)}</b><small>${r.vary ? 'ยอดเปลี่ยนทุก' + recPerName(r) + (recLast(r) ? ' · ' + recPerName(r) + 'ก่อน ' + baht(recLast(r)) : '') : (r.auto ? 'รายการประจำ' : 'ยอดเท่าเดิม')} · ${recLeft(r) < 0 ? 'เลยกำหนดมา ' + (-recLeft(r)) + ' วัน' : 'ครบกำหนดวันนี้'}</small></span><em>จด</em></button>`).join('')}</div>
    <div class="dlg-actions"><span class="spacer"></span><button class="ghost" value="later">ไว้ทีหลัง</button></div></form>`;
  dlg.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { dlg.close(); jodRec(list[+b.dataset.n]); });
  dlg.showModal();
}
/* ⚠️ บิลแพงผิดปกติ: หมวดย่อยในกลุ่มค่าบิล เดือนนี้ > 1.3 เท่าของค่าเฉลี่ย 3 เดือนก่อน (มีข้อมูล ≥2 เดือน และต่างกัน ≥ ฿50) */
function billAlerts(ym) {
  const out = [];
  catSubs('out', 'ค่าบิล').forEach(c => {
    const of = m => sum(items.filter(x => x.type === 'out' && x.cat === c && inMonth(x, m)));
    const cur = of(ym);
    if (!cur) return;
    const prev = [1, 2, 3].map(i => of(addMonth(ym, -i))).filter(v => v > 0);
    if (prev.length < 2) return;
    const avg = prev.reduce((a, b) => a + b, 0) / prev.length;
    if (cur > avg * 1.3 && cur - avg >= 50) out.push({ k: c, cur, avg, n: prev.length, pct: (cur - avg) / avg });
  });
  return out;
}
/* 🗂 ย้ายรายการเก่าเข้าหมวดย่อย: หมวดเดิม (ค่าน้ำไฟ/โทรศัพท์ …) และชื่อกลุ่มที่มีหมวดย่อย → เดาจากชื่อรายการ
   ย้ายได้เฉพาะภายในกลุ่มเดียวกัน (เดาไม่ได้ = ไปชื่อกลุ่ม) · ดูก่อนยืนยัน · ยกเลิกได้ 14 วัน */
const RECAT_BEFORE = '2026-12-05';
function recatGuess(t, note, fall) {
  // ชื่อรายการตรงชื่อหมวด = ใช้หมวดนั้น · ตรงชื่อหมวดเดิม (เช่น "บันเทิง/ท่องเที่ยว") = ไปกลุ่มใหม่ ไม่เดาจากคำในชื่อ
  // ไม่งั้นเดาจากคำ (ข้ามกลุ่มได้ เช่น หมวดเดิมเครื่องดื่มแต่ชื่อ "ข้าวผัด" = อาหาร) · เดาไม่ได้ = กลุ่มของหมวดเดิม
  const n = String(note || '').trim();
  if (!n) return fall;
  if (CAT_GRP[t][n]) return n;
  if (CAT_OLD[n]) return CAT_OLD[n];
  const k = ((KW[t] || []).find(x => x[1].test(n)) || [])[0];
  return k || fall;
}
function recatPlan() {
  const ch = [];
  items.forEach(x => {
    const c = String(x.cat || '').trim(), t = x.type === 'in' ? 'in' : 'out';
    if (!c || !x.id || x.type === 'tr') return;   // โอนระหว่างกระเป๋า: cat = กระเป๋าปลายทาง ไม่ใช่หมวด
    const old = CAT_OLD[c], grp = CAT_GRP[t][c] === c && catSubs(t, c).length && String(x.created || '') < RECAT_BEFORE;   // ชื่อกลุ่มที่จดหลังมีหมวดย่อย = ตั้งใจเลือกกลุ่ม ไม่ย้าย
    if (!old && !grp) return;
    const to = recatGuess(t, x.note, old || c);
    if (to !== c) ch.push({ id: x.id, from: c, cat: to, note: x.note || '', amount: x.amount, date: x.date });
  });
  return ch;
}
function recatCfg() {
  // งบ: ชื่อเดิม → หมวดใหม่ (รวมยอดถ้าซ้ำ) · รายการประจำ: เดาจากชื่อในกลุ่มเดียวกัน
  const B = mcfg.budgets || {}, nb = {};
  let bch = false;
  Object.keys(B).forEach(k => { const n = CAT_OLD[k] || k; if (n !== k) bch = true; nb[n] = (nb[n] || 0) + Number(B[k] || 0); });
  let rch = false;
  const nr = (mcfg.recur || []).map(r => { const t = r.type === 'in' ? 'in' : 'out', c = String(r.cat || ''); if (!CAT_OLD[c] && !(CAT_GRP[t][c] === c && catSubs(t, c).length)) return r; const to = recatGuess(t, r.note, CAT_OLD[c] || c); if (to === c) return r; rch = true; return { ...r, cat: to }; });
  return { budgets: bch ? nb : null, recur: rch ? nr : null };
}
async function openRecat() {
  const plan = recatPlan(), cfgCh = recatCfg();
  if (!plan.length && !cfgCh.budgets && !cfgCh.recur) { LS.set('recat', 'done'); renderTodo(); return; }
  plan.forEach(c => { c.to = c.cat; });   // c.to = ที่เลือกจริง (แก้ทีละรายการได้) · KEEP = ไม่ย้าย
  const KEEP = '\u0000keep';
  const by = {};
  plan.forEach(c => { const k = c.from + '→' + c.cat; (by[k] = by[k] || { from: c.from, to: c.cat, list: [] }).list.push(c); });
  const groups = Object.values(by).sort((a, b) => b.list.length - a.list.length);
  const opts = (cur, from) => `<option value="${KEEP}"${cur === KEEP ? ' selected' : ''}>ไม่ย้าย (คง ${esc(from)})</option>` + CAT_TREE.out.map(([g, , subs]) => subs.length
    ? `<optgroup label="${esc(g)}"><option value="${esc(g)}"${cur === g ? ' selected' : ''}>${esc(g)} (ทั่วไป)</option>${subs.map(([n]) => `<option${cur === n ? ' selected' : ''}>${esc(n)}</option>`).join('')}</optgroup>`
    : `<option${cur === g ? ' selected' : ''}>${esc(g)}</option>`).join('');
  const count = () => plan.filter(c => c.to && c.to !== KEEP && c.to !== c.from).length;
  let dlg = $('#recatDlg');
  if (!dlg) { dlg = document.createElement('dialog'); dlg.id = 'recatDlg'; dlg.className = 'wide'; document.body.appendChild(dlg); }
  dlg.innerHTML = `<form method="dialog"><h2 tabindex="-1" autofocus>🗂 แยกหมวดย่อย</h2>
    <p class="hint">เดาจากชื่อที่จดไว้ ยอดเงินไม่เปลี่ยน · <b>แตะกล่องเพื่อแก้ทีละรายการ</b> หรือเลือก "ไม่ย้าย"${cfgCh.budgets ? ' · ย้ายงบให้ด้วย' : ''}${cfgCh.recur ? ' · ย้ายหมวดรายการประจำให้ด้วย' : ''}</p>
    <div class="recat-rows">${groups.map((g, gi) => `<details class="recat-g" data-g="${gi}"><summary><span>${icon('out', g.from)} ${esc(g.from)}</span><b>→ ${icon('out', g.to)} ${esc(g.to)}</b><small>${g.list.length} รายการ ▾</small></summary>
      <label class="recat-all">ทั้งกล่องนี้ย้ายไป <select data-all="${gi}">${opts(g.to, g.from)}</select></label><div class="recat-list"></div></details>`).join('')}</div>
    <div class="dlg-actions"><button type="button" class="ghost" id="recatSkip">ไม่ต้อง</button><span class="spacer"></span><button class="ghost" value="cancel">ไว้ก่อน</button><button type="button" class="primary" id="recatOk">ย้าย ${count()}</button></div></form>`;
  const paintCount = () => { dlg.querySelector('#recatOk').textContent = `ย้าย ${count()}`; };
  const paintList = gi => {
    const g = groups[gi], box = dlg.querySelector(`[data-g="${gi}"] .recat-list`);
    box.innerHTML = g.list.map((c, i) => `<div class="recat-i"><span><b>${esc(c.note || '—')}</b><small>${esc(c.date || '')} · ${baht(c.amount)}</small></span><select data-i="${i}" aria-label="หมวดของ ${esc(c.note || 'รายการนี้')}">${opts(c.to, c.from)}</select></div>`).join('');
    box.querySelectorAll('select').forEach(sel => sel.onchange = () => { g.list[+sel.dataset.i].to = sel.value; paintCount(); });
  };
  dlg.querySelectorAll('details.recat-g').forEach(d => d.addEventListener('toggle', () => { if (d.open && !d.querySelector('.recat-list').children.length) paintList(+d.dataset.g); }));
  dlg.querySelectorAll('[data-all]').forEach(sel => sel.onchange = () => { const gi = +sel.dataset.all; groups[gi].list.forEach(c => { c.to = sel.value; }); paintList(gi); paintCount(); });
  dlg.querySelector('#recatSkip').onclick = async () => { if (await askOk('ไม่แยกหมวดรายการเก่า? รายการเดิมยังอยู่ครบ ใช้หมวดย่อยได้กับรายการใหม่', { ok: 'ไม่ต้องแยก' })) { LS.set('recat', 'skip'); dlg.close(); renderTodo(); } };
  dlg.querySelector('#recatOk').onclick = async () => {
    const b = dlg.querySelector('#recatOk');
    const go = plan.filter(c => c.to && c.to !== KEEP && c.to !== c.from);
    if (!go.length && !cfgCh.budgets && !cfgCh.recur) { LS.set('recat', 'done'); dlg.close(); renderTodo(); return; }
    b.disabled = true;
    const undo = { at: Date.now(), changes: go.map(c => ({ id: c.id, cat: c.from })), budgets: cfgCh.budgets ? { ...(mcfg.budgets || {}) } : null, recur: cfgCh.recur ? JSON.parse(JSON.stringify(mcfg.recur || [])) : null };
    try {
      await recatApply(go.map(c => ({ id: c.id, cat: c.to })), cfgCh.budgets, cfgCh.recur);
      LS.set('recatUndo', undo); LS.set('recat', 'done'); dlg.close();
      toast(`🗂 แยกหมวดแล้ว ${go.length} รายการ`, () => recatUndo());
    } catch (e) { b.disabled = false; showStatus('ย้ายหมวดไม่สำเร็จ: ' + e.message); }
  };
  dlg.showModal();
}
async function recatApply(changes, budgets, recur) {
  const r = await api('money_recat', { changes, ...(budgets ? { budgets } : {}), ...(recur ? { recur } : {}) });
  const m = {}; changes.forEach(c => { m[c.id] = c.cat; });
  items = items.map(x => Object.prototype.hasOwnProperty.call(m, x.id) ? { ...x, cat: m[x.id] } : x); LS.set('money', items); LS.set('moneyVer', '');
  if (r && r.budgets) mcfg.budgets = r.budgets; else if (budgets) mcfg.budgets = budgets;
  if (r && r.recur) mcfg.recur = r.recur; else if (recur) mcfg.recur = recur;
  LS.set('moneyCfg', mcfg); render();
}
async function recatUndo() {
  const u = LS.get('recatUndo', null);
  if (!u) return;
  try { await recatApply(u.changes, u.budgets, u.recur); LS.del ? LS.del('recatUndo') : LS.set('recatUndo', null); LS.set('recat', ''); toast('↩ ยกเลิกการแยกหมวดแล้ว'); }
  catch (e) { showStatus('ยกเลิกไม่สำเร็จ: ' + e.message); }
}

/** ⏰ ยืม-คืนที่ถึงวันนัด (วันนี้ / พรุ่งนี้ / เลยมาแล้ว) ทั้งค้างกันในแอปและที่ลิงก์กับเพื่อน · ไม่ส่ง LINE */
function dueDebts() {
  const lim = ymd(new Date(Date.now() + 864e5)), out = [];
  try {
    if (typeof owe !== 'undefined' && typeof leftS === 'function') owe.filter(x => x.kind === 'debt' && x.due && x.due <= lim && x.status !== 'forgiven' && leftS(x) > 0)
      .forEach(x => out.push({ they: x.dir === 'they', name: x.person, person: x.person, title: x.title || '', due: x.due, left: leftS(x) / 100 }));
    if (typeof FRD !== 'undefined' && FRD) FRD.debts.filter(x => x.status === 'open' && x.due && x.due <= lim && x.leftS > 0)
      .forEach(x => out.push({ they: x.dir === 'they', name: x.with.name, title: x.title || '', due: x.due, left: x.leftS / 100 }));
  } catch (e) {}
  return out.sort((a, b) => a.due.localeCompare(b.due)).slice(0, 6);
}
/* 🪙 จดเงินครบ 3 รายการในวันนี้ (จดวันนี้ ลงวันที่วันนี้) = เหรียญตู้เกม +1 ครั้งเดียว/วัน · หลังบ้านกันซ้ำอีกชั้น */
async function jodEarn() {
  try {
    const d = today(); if (LS.get('gearnJod', '') === d || typeof api !== 'function') return;
    const n = items.filter(x => x.type !== 'tr' && String(x.date || '').slice(0, 10) === d && hourOf(x.created) > -1 && (String(x.created || '').slice(0, 10) === d || /Z$|[+-]\d\d:?\d\d$/.test(String(x.created || '')))).length;
    if (n < 3) return;
    LS.set('gearnJod', d);
    const r = await api('money_gacha', { op: 'gearn', k: 'jod' });
    if (r && r.earned && typeof toast === 'function') setTimeout(() => toast('🪙 จดครบ 3 รายการวันนี้ ได้เหรียญตู้เกม +' + r.earned), ($('#toast') || {}).hidden ? 0 : 5000);   // รอให้ปุ่มยกเลิกของรายการที่เพิ่งจดหมดเวลาก่อน
  } catch (e) {}
}
/* 🕰 เพื่อนค้างเราเกิน 30 วันโดยไม่มีวันนัด รวมรายคน (ป้ายเดียวในต้องจัดการ · ซ่อนได้ถึงสิ้นเดือน LS oldHide) */
function oldDebts() {
  const lim = ymd(new Date(Date.now() - 30 * 864e5)), m = {};
  const add = (name, left, date) => { const p = m[name] = m[name] || { name, left: 0, date }; p.left += left; if (date < p.date) p.date = date; };
  try {
    if (typeof owe !== 'undefined' && typeof leftS === 'function') owe.filter(x => x.kind === 'debt' && x.dir === 'they' && !x.due && x.date && x.date.slice(0, 10) <= lim && x.status !== 'forgiven' && x.status !== 'void' && leftS(x) > 0)
      .forEach(x => add(x.person, leftS(x), x.date.slice(0, 10)));
    if (typeof FRD !== 'undefined' && FRD) FRD.debts.filter(x => x.status === 'open' && x.dir === 'they' && !x.due && x.date && String(x.date).slice(0, 10) <= lim && x.leftS > 0)
      .forEach(x => add(x.with.name, x.leftS, String(x.date).slice(0, 10)));
  } catch (e) {}
  return Object.values(m).sort((a, b) => b.left - a.left);
}
/* 🐷 ยอดเป้าออมตอนโหลดจากหลังบ้าน → ส่ง _b/_bl ไปด้วย หลังบ้านบวกเฉพาะส่วนต่าง (สองเครื่องเก็บเงินพร้อมกันไม่ทับกัน) */
let goalBase = {};
function goalSnap(gs) { goalBase = {}; (gs || []).forEach(g => { goalBase[g.id] = { s: Number(g.saved) || 0, l: (g.log || []).length }; }); }
async function saveGoals() {
  LS.set('moneyCfg', mcfg); render();
  const send = (mcfg.goals || []).map(g => { const b = goalBase[g.id]; return b ? { ...g, _b: b.s, _bl: b.l } : g; });
  goalSnap(mcfg.goals);   // ส่งแล้วถือว่าฐานใหม่ = ค่าที่ส่ง (กดซ้ำระหว่างรอ/ออฟไลน์ไม่บวกซ้ำ)
  try { const r = await api('money_cfg_set', { goals: send }); if (r && r.goals) { mcfg.goals = r.goals; goalSnap(r.goals); } LS.set('moneyCfg', mcfg); render(); }
  catch (e) { showStatus('บันทึกเป้าออมไม่สำเร็จ: ' + e.message); }
}
let goalI = -1;
function openGoal(i) {
  goalI = i;
  const g = i > -1 ? mcfg.goals[i] : { name: '', target: '', saved: 0, by: '' };
  const f = $('#goalForm').elements;
  f.gname.value = g.name; f.gtarget.value = g.target || ''; f.gsaved.value = g.saved || ''; f.gby.value = g.by || '';
  $('#goalDel').hidden = i < 0;
  $('#goalDlg').showModal();
}
$('#goalCancel').onclick = () => $('#goalDlg').close();
$('#goalDel').onclick = async () => { if (goalI > -1 && (await askOk('ลบเป้านี้?'))) { mcfg.goals.splice(goalI, 1); $('#goalDlg').close(); saveGoals(); } };
$('#goalForm').addEventListener('submit', e => {
  const f = $('#goalForm').elements;
  const num = v => Math.max(0, parseBaht(v) || 0);
  const g = { ...(goalI > -1 ? mcfg.goals[goalI] : { id: uid(), log: [] }), name: f.gname.value.trim(), target: num(f.gtarget.value), saved: num(f.gsaved.value), by: f.gby.value };
  if (!g.name || !g.target) { e.preventDefault(); showStatus(g.name ? 'ใส่ยอดเป้าหมายเป็นตัวเลข' : 'ใส่ชื่อเป้าก่อน'); return; }
  mcfg.goals = mcfg.goals || [];
  if (goalI > -1) mcfg.goals[goalI] = g; else mcfg.goals.push(g);
  saveGoals();
});

/* ---------- 🎯 งบรายหมวด / 🔁 รายการประจำ (เก็บที่หลังบ้าน MONEY_CFG) ---------- */
let mcfg = LS.get('moneyCfg', { budgets: {}, recur: [] });
async function syncCfg() { try { const r = await api('money_cfg'); mcfg = { budgets: r.budgets || {}, recur: r.recur || [], goals: r.goals || [], wallets: r.wallets || [], wdef: r.wdef || '' }; goalSnap(mcfg.goals); LS.set('moneyCfg', mcfg); LS.set('ppId', r.pp || ''); render(); nagReady.cfg = true; setTimeout(recNag, 600); } catch (e) {} }
/* งบตั้งที่กลุ่ม = รวมทุกหมวดย่อยในกลุ่ม · ตั้งที่หมวดย่อย = เฉพาะหมวดนั้น (ตรงกับ moneyBudUsed_ หลังบ้าน) */
function budUse(mm) {
  const keys = mcfg.budgets || {}, by = {};
  mm.filter(x => x.type === 'out').forEach(x => {
    const c = String(x.cat || '').trim() || 'อื่นๆ', g = catGroup('out', c), a = Number(x.amount || 0);
    if (c in keys) by[c] = (by[c] || 0) + a;
    if (g !== c && g in keys) by[g] = (by[g] || 0) + a;
  });
  return Object.entries(keys).map(([k, lim]) => ({ k, lim, used: by[k] || 0, pct: lim ? (by[k] || 0) / lim * 100 : 0 })).sort((a, b) => b.pct - a.pct);
}
const budBar = b => `<div class="bud-r${b.pct >= 100 ? ' over' : b.pct >= 80 ? ' near' : ''}"><span>${icon('out', b.k)} ${esc(b.k)}</span><b>${baht(b.used)} <small>/ ${baht(b.lim)}</small></b><i><em style="width:${Math.min(100, b.pct)}%"></em></i></div>`;
function budCard(mm) {
  const list = budUse(mm);
  if (!list.length) return null;
  const c = document.createElement('section');
  c.className = 's-card bud-card';
  const has = new Set(list.map(b => b.k)), top = list.filter(b => { const g = catGroup('out', b.k); return g === b.k || !has.has(g); });   // หมวดย่อยที่กลุ่มมีงบอยู่แล้ว = ไม่บวกซ้ำ
  const lim = top.reduce((s, b) => s + b.lim, 0), used = top.reduce((s, b) => s + Math.min(b.used, b.lim * 10), 0);
  c.innerHTML = `<h3>งบเดือนนี้ <small>${baht(used)} / ${baht(lim)}</small></h3>${list.map(budBar).join('')}`;
  return c;
}
function openBud() {
  // ตั้งงบที่กลุ่ม (รวมหมวดย่อย) หรือแยกหมวดย่อยก็ได้ · กลุ่มที่ใช้บ่อยขึ้นก่อน
  const by = {}, B = mcfg.budgets || {};
  items.filter(x => x.type === 'out').forEach(x => { const g = catGroup('out', x.cat); by[g] = (by[g] || 0) + 1; });
  const inp = (k, label) => `<label class="bud-in"><span>${icon('out', k)} ${esc(label || k)}</span><input inputmode="numeric" data-k="${esc(k)}" placeholder="—" value="${B[k] || ''}"></label>`;
  const grps = CAT_TREE.out.map(x => x[0]).sort((a, b) => (by[b] || 0) - (by[a] || 0) || (a === 'อื่นๆ') - (b === 'อื่นๆ'));
  const own = allCats('out').filter(c => !CAT_GRP.out[c] && !CAT_OLD[c]);
  const olds = Object.keys(B).filter(k => CAT_OLD[k]);   // งบที่ตั้งไว้กับชื่อหมวดเดิม (ยังไม่ได้ย้าย)
  $('#budRows').innerHTML = grps.map(g => {
    const subs = catSubs('out', g);
    if (!subs.length) return inp(g);
    const open = subs.some(n => B[n]);
    return `<div class="bud-g">${inp(g, g + ' (ทั้งกลุ่ม)')}<details class="bud-subs"${open ? ' open' : ''}><summary>แยกตามหมวดย่อย</summary>${subs.map(n => inp(n)).join('')}</details></div>`;
  }).join('') + own.concat(olds).map(k => inp(k)).join('');
  $('#budDlg').showModal();
}
$('#budCancel').onclick = () => $('#budDlg').close();
$('#budForm').addEventListener('submit', async e => {
  const b = {}; let bad = null;
  $('#budRows').querySelectorAll('input').forEach(i => { if (!i.value.trim()) return; const v = parseBaht(i.value); if (v > 0) b[i.dataset.k] = v; else if (v !== 0) bad = bad || i; });
  if (bad) { e.preventDefault(); showStatus('งบของ ' + bad.dataset.k + ' ต้องเป็นตัวเลข'); bad.focus(); return; }
  mcfg.budgets = b; LS.set('moneyCfg', mcfg); render();
  try { await api('money_cfg_set', { budgets: b }); toast('🎯 บันทึกงบแล้ว'); } catch (e) { showStatus('บันทึกงบไม่สำเร็จ: ' + e.message); }
});
let recDraft = [];
function paintRec() {
  // หมวดแบบกลุ่ม (optgroup) + หมวดที่ตั้งเอง + หมวดเดิมของรายการนี้ (กันค่าหายตอนยังไม่ได้ย้ายหมวด)
  const opts = (t, cur) => CAT_TREE[t].map(([g, , subs]) => subs.length ? `<optgroup label="${esc(g)}"><option value="${esc(g)}">${esc(g)} (ทั่วไป)</option>${subs.map(([n]) => `<option>${esc(n)}</option>`).join('')}</optgroup>` : `<option>${esc(g)}</option>`).join('')
    + [...new Set(allCats(t).filter(c => !CAT_GRP[t][c]).concat(cur && !CAT_GRP[t][cur] ? [cur] : []))].map(c => `<option>${esc(c)}</option>`).join('');
  // ย่อเป็นแถวเดียว (แตะเพื่อแก้) · รายการใหม่/ยังไม่ครบ = เปิดแก้เลย
  const sumRow = (r, i) => `<div class="rec-r rec-closed" data-i="${i}"><button type="button" class="rec-sumrow" data-open="${i}"><span class="ic">${icon(r.type === 'in' ? 'in' : 'out', r.cat)}</span><span><b>${esc(r.note)}</b><small>${esc(recLabel(r))} · ${r.vary ? 'ยอดเปลี่ยนทุกเดือน' + (Number(r.amount) ? ' ~' + baht(r.amount) : '') : baht(r.amount)} · ${r.vary || !r.auto ? 'เตือน' : 'จดให้เอง'}${r.type === 'in' ? ' · รับ' : ''}</small></span><em>✏️</em></button></div>`;
  $('#recRows').innerHTML = recDraft.length ? recDraft.map((r, i) => r.note && !r._open && (Number(r.amount) > 0 || r.vary) ? sumRow(r, i) : `<div class="rec-r" data-i="${i}">
      <div class="rec-l1"><select data-f="type" aria-label="ประเภท"><option value="out"${r.type !== 'in' ? ' selected' : ''}>จ่าย</option><option value="in"${r.type === 'in' ? ' selected' : ''}>รับ</option></select>
        <input data-f="note" aria-label="ชื่อรายการประจำ" placeholder="ชื่อ เช่น ค่าเน็ต" value="${esc(r.note)}"><input data-f="amount" inputmode="decimal" aria-label="${r.vary ? 'ยอดประมาณ' : 'ยอด'}" placeholder="${r.vary ? '~ยอด' : 'ยอด'}" value="${r.amount || ''}"></div>
      <div class="rec-l2"><select data-f="freq" aria-label="ความถี่"><option value="m"${(r.freq || 'm') === 'm' ? ' selected' : ''}>ทุกเดือน</option><option value="w"${r.freq === 'w' ? ' selected' : ''}>ทุกสัปดาห์</option><option value="y"${r.freq === 'y' ? ' selected' : ''}>ทุกปี</option></select>
        ${r.freq === 'w' ? `<select data-f="wd" aria-label="วัน">${REC_WD.map((w, k) => `<option value="${k}"${+r.wd === k ? ' selected' : ''}>วัน${w}</option>`).join('')}</select>`
          : `${r.freq === 'y' ? `<select data-f="mon" aria-label="เดือน">${REC_MON.map((m, k) => `<option value="${k + 1}"${(+r.mon || 1) === k + 1 ? ' selected' : ''}>${m}</option>`).join('')}</select>` : ''}<label>วันที่ <input data-f="day" inputmode="numeric" value="${r.day || 1}"></label>`}</div>
      <div class="rec-l2"><select data-f="cat" aria-label="หมวด">${opts(r.type === 'in' ? 'in' : 'out', r.cat)}</select></div>
      <div class="rec-l3"><span class="rec-kind" role="radiogroup" aria-label="ยอดแต่ละเดือน"><button type="button" data-k="fix" class="${r.vary ? '' : 'on'}" aria-pressed="${!r.vary}">ยอดเท่าเดิม</button><button type="button" data-k="vary" class="${r.vary ? 'on' : ''}" aria-pressed="${!!r.vary}">ยอดเปลี่ยนทุกเดือน</button></span>
        ${r.vary ? '' : `<label class="rec-auto"><input type="checkbox" data-f="auto"${r.auto ? ' checked' : ''}> จดให้เลย</label>`}<label class="rec-until">ถึงวันที่ <input type="date" data-f="until" value="${esc(r.until || '')}" aria-label="วันสิ้นสุด (ไม่ใส่ = ไม่มีกำหนด)"></label><button type="button" class="ck-x" data-x="${i}" aria-label="ลบรายการนี้">🗑</button></div>
      ${r.note ? `<button type="button" class="mini rec-done" data-close="${i}">✓ เสร็จ</button>` : ''}
    </div>`).join('') : '<p class="hint">ยังไม่มีรายการ</p>';
  $('#recRows').querySelectorAll('.rec-r:not(.rec-closed)').forEach(el => { const r = recDraft[el.dataset.i]; const sel = el.querySelector('[data-f=cat]'); sel.value = r.cat || guessCat(r.type, r.note || '') || sel.options[0].value; r.cat = sel.value; });
}
function openRec() { recDraft = JSON.parse(JSON.stringify(mcfg.recur || [])); paintRec(); $('#recDlg').showModal(); }
$('#recAdd').onclick = () => { recDraft.push({ id: uid(), type: 'out', note: '', amount: '', day: new Date().getDate(), cat: '', auto: false }); paintRec(); const l = $('#recRows').lastElementChild; if (l) l.querySelector('[data-f=note]').focus(); };
$('#recRows').addEventListener('input', e => {
  const el = e.target.closest('.rec-r'), f = e.target.dataset.f; if (!el || !f) return;
  const r = recDraft[el.dataset.i]; r[f] = f === 'auto' ? e.target.checked : e.target.value;
  if (f === 'cat') r.catSet = true;
  if (f === 'note' && !r.catSet) { const g = guessCat(r.type, r.note); const sel = el.querySelector('[data-f=cat]'); if (g && [...sel.options].some(o => o.value === g)) { sel.value = g; r.cat = g; } }
});
$('#recRows').addEventListener('change', e => { const el = e.target.closest('.rec-r'), f = e.target.dataset.f; if (!el || !f) return; const r = recDraft[el.dataset.i]; r[f] = f === 'auto' ? e.target.checked : e.target.value; if (f === 'cat') r.catSet = true; if (f === 'type') { r.cat = ''; r.catSet = false; paintRec(); } if (f === 'freq') { if (r.freq === 'w' && r.wd == null) r.wd = new Date().getDay(); if (r.freq === 'y' && !r.mon) r.mon = new Date().getMonth() + 1; paintRec(); } });
$('#recRows').addEventListener('click', async e => {
  const op = e.target.closest('[data-open]'); if (op) { recDraft[+op.dataset.open]._open = true; paintRec(); const el = $('#recRows').querySelector(`.rec-r[data-i="${op.dataset.open}"] [data-f=note]`); if (el) el.focus(); return; }
  const cl = e.target.closest('[data-close]'); if (cl) { recDraft[+cl.dataset.close]._open = false; paintRec(); return; }
  const k = e.target.closest('[data-k]');
  if (k) { const r = recDraft[+k.closest('.rec-r').dataset.i]; r.vary = k.dataset.k === 'vary'; if (r.vary) r.auto = false; paintRec(); return; }
  const b = e.target.closest('[data-x]'); if (b) { const r = recDraft[+b.dataset.x]; if ((r.note || r.amount) && !(await askOk('ลบ ' + (r.note || 'รายการนี้') + '?'))) return; recDraft.splice(+b.dataset.x, 1); paintRec(); } });
$('#recCancel').onclick = () => $('#recDlg').close();
$('#recForm').addEventListener('submit', async e => {
  recDraft.forEach(r => { if (String(r.amount ?? '').trim()) { const v = parseBaht(r.amount); r.amount = v > 0 ? v : r.amount; } });   // 1,599 / ๑๕๙๙ → 1599 (เดิมรายการหายเงียบ)
  const bad = recDraft.findIndex(r => (r.note && !r.vary && !(Number(r.amount) > 0)) || (!r.note && Number(r.amount) > 0));
  if (bad > -1) { e.preventDefault(); recDraft[bad]._open = true; paintRec(); showStatus(recDraft[bad].note ? 'ใส่ยอดของ ' + recDraft[bad].note + ' เป็นตัวเลข' : 'ใส่ชื่อรายการประจำก่อน'); const el = $('#recRows').querySelector(`.rec-r[data-i="${bad}"] [data-f=${recDraft[bad].note ? 'amount' : 'note'}]`); if (el) el.focus(); return; }
  const list = recDraft.filter(r => r.note && (Number(normNum(String(r.amount || ''))) > 0 || r.vary)).map(({ catSet, _open, ...r }) => ({ ...r, amount: Number(normNum(String(r.amount || '')).replace(/,/g, '')) || 0, vary: !!r.vary, auto: !!r.auto && !r.vary, day: Math.min(31, Math.max(1, parseInt(r.day) || 1)), freq: ['w', 'y'].includes(r.freq) ? r.freq : 'm', wd: Math.min(6, Math.max(0, parseInt(r.wd) || 0)), mon: Math.min(12, Math.max(1, parseInt(r.mon) || 1)), until: /^\d{4}-\d{2}-\d{2}$/.test(r.until || '') ? r.until : '' }));
  try { const r = await api('money_cfg_set', { recur: list }); mcfg.recur = r.recur; LS.set('moneyCfg', mcfg); render(); toast('🔁 บันทึกรายการประจำแล้ว'); }
  catch (e) { showStatus('บันทึกไม่สำเร็จ: ' + e.message); }
});
syncCfg();   // ⚡ v259 ยิงพร้อม money_list (เดิมรอ 0.8 วิ)

/* ---------- จดเร็ว ---------- */
/* อ่านข้อความเป็นรายการเงิน: ตัวเดียวกับบอทในแชท (moneyParse_ ใน mcore.js = Chat.gs) · เลือกชนิด/หมวดไว้เอง = เชื่อที่เลือก */
function quickOf(r) { return { type: r.type && !(r.auto && (qType === 'in' || qCat)) ? r.type : qType, date: r.date, amount: r.amount, note: r.note }; }
function parseQuick(text) { return quickOf(moneyParse_(text, today())); }
$('#qType').querySelectorAll('button').forEach(b => b.onclick = () => { qType = b.dataset.v; qCat = ''; qGrp = ''; render(); });
$('#mQuick').addEventListener('submit', async e => {
  e.preventDefault();
  const raw = $('#mInput').value, ps = qCat ? [parseQuick(raw)] : moneyMany_(raw, today()).map(quickOf);
  if (ps.some(p => p.amount === null)) { showStatus('ใส่จำนวนเงินด้วย เช่น 120 ข้าว'); return; }
  if (ps.some(p => !(p.amount > 0)) && !(await askOk('ยอดเป็น 0 บาท จดเลยไหม?', { ok: 'จดเลย' }))) return;
  showStatus('');
  const mk = p => ({ id: uid(), type: p.type, date: p.date || qDate || today(), amount: String(p.amount),
    note: p.note || qCat || (p.type === 'in' ? 'รายรับ' : 'รายจ่าย'), cat: qCat || guessCat(p.type, p.note), pay: (window.walletPick && walletPick()) || '', file: null, created: new Date().toISOString() });
  const xs = ps.map(mk), x = xs[0];
  $('#mInput').value = '';
  qCat = ''; qGrp = '';   // ล้างไฮไลต์กลุ่มด้วย (เดิมค้างเหมือนเลือกอยู่)
  closeJod();
  xs.forEach(upsert);
  if (!inMonth(x, month)) month = x.date.slice(0, 7);
  render();
  if (xs.length > 1) {
    toast(`จด ${xs.length} รายการแล้ว · ${xs.map(q => q.note + ' ' + baht(q.amount)).join(' · ')}`, () => xs.forEach(q => del(q.id)));
    if (window.MKCat) MKCat.ding();
    try { for (const q of xs) upsert((await api('money_save', { item: q })).item); render(); jodEarn(); } catch (err) { showStatus('บันทึกไม่สำเร็จ: ' + err.message); }
    return;
  }
  const dTxt = x.date !== today() ? ' · ลงวันที่ ' + x.date.slice(8) + '/' + x.date.slice(5, 7) : '';
  toast(`${x.type === 'in' ? '💰 รับ' : '💸 จ่าย'} ${baht(x.amount)} · ${x.note}${x.cat ? ' [' + x.cat + ']' : ''}${dTxt}`, () => del(x.id), () => openDlg(x));
  if (window.MKCat) MKCat.ding();
  try { upsert((await api('money_save', { item: x })).item); render(); jodEarn(); }
  catch (err) { showStatus('บันทึกไม่สำเร็จ: ' + err.message); }
});

/* ---------- แก้ไข ---------- */
const dlg = $('#mDlg'), form = $('#mForm');
function openDlg(x) {
  editing = x;
  const f = form.elements;
  ['type', 'date', 'amount', 'note', 'cat', 'pay'].forEach(k => { f[k].value = x[k] ?? ''; });
  if (!Number(x.amount)) f.amount.value = '';
  $('#mDlgTitle').textContent = x.type === 'in' ? 'รายรับ' : 'รายจ่าย';
  $('#mSuggest').hidden = true;
  const ff = $('#fFile');
  ff.hidden = !x.file;
  const fl = !x.file ? [] : Array.isArray(x.file) ? x.file : [x.file];
  ff.innerHTML = fl.length ? `<span class="field-label">สลิป / ใบเสร็จ${fl.length > 1 ? ' (' + fl.length + ' ไฟล์)' : ''}</span>` + fl.map((f, i) => `<a class="mo-file" href="${esc(f.url)}" target="_blank" rel="noopener">${f.thumb ? `<img src="${f.thumb}" alt="">` : `<span class="ficon">${f.mime === 'application/pdf' ? 'PDF' : '🖼'}</span>`}<span>${fl.length > 1 ? 'ไฟล์ ' + (i + 1) + (f.amount ? ' · ' + baht(Number(f.amount)) : '') : 'เปิดดูไฟล์'}</span></a>`).join('') : '';
  paintType(); renderFCats(); paintNotePick(); $('#fMore').open = false; paintMore();
  if (!dlg.open) dlg.showModal();
  if (!Number(x.amount)) setTimeout(() => f.amount.focus(), 50);
}
/** วันที่ + ช่องทาง พับไว้ บอกค่าปัจจุบันบนหัว (v261) */
function paintMore() {
  const f = form.elements, d = f.date.value, t = today(), dt = new Date(d + 'T00:00:00');
  $('#fMoreT').textContent = (!d ? 'ยังไม่เลือกวันที่' : d === t ? 'วันนี้' : dt.toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' })) + ' · ' + (f.pay.value || 'ไม่ระบุช่องทาง');
}
$('#fMore').addEventListener('input', paintMore); $('#fMore').addEventListener('change', paintMore);
form.elements.date.addEventListener('invalid', () => { $('#fMore').open = true; });
function paintType() { const v = form.elements.type.value || 'out'; $('#fType').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === v)); }
/** หมวด: ⭐ ใช้บ่อย / 🕘 ล่าสุด จากที่เคยจด (แยกรายจ่าย/รายรับ) ที่เหลือใน ＋ ดูเพิ่มเติม ตามลำดับเดิม · หมวดที่เลือกอยู่ขึ้นแถวบนเสมอ */
function renderFCats() {
  const box = $('#fCats'), inp = form.elements.cat, type = form.elements.type.value || 'out';
  const cur = inp.value.trim(), all = allCats(type);
  if (cur && !all.includes(cur)) all.splice(all.length - 1, 0, cur);
  const m = {};
  all.forEach(c => { m[c] = { key: c, label: icon(type, c) + ' ' + c, n: 0, last: '' }; });
  items.forEach(x => {
    if ((x.type || 'out') !== type || !x.cat || !m[x.cat]) return;
    const s = m[x.cat], when = String(x.date || '') + String(x.created || '');
    s.n++; if (when > s.last) s.last = when;
  });
  const stats = Object.values(m);
  if (cur && m[cur]) { m[cur].n += 1e6; }   // ที่เลือกอยู่ให้เห็นเสมอ
  quickPick(box, stats, c => { inp.value = inp.value.trim() === c ? '' : c; renderFCats(); }, { plus: false, on: cur, keepOrder: true });
}
form.elements.cat.addEventListener('input', renderFCats);
/** รายละเอียดที่เคยจด (แยกรายจ่าย/รายรับ) เป็นปุ่ม ⭐ ใช้บ่อย / 🕘 ล่าสุด · แตะ = ใส่รายละเอียด + หมวดล่าสุดของรายการนั้น (+ ยอดล่าสุดถ้ายังไม่ได้กรอก) */
function noteStats(type) {
  const m = {};
  items.forEach(x => {
    if ((x.type || 'out') !== type) return;
    const note = String(x.note || '').trim();
    if (!note || note.length > 40) return;
    const k = note.toLowerCase();
    const s = m[k] || (m[k] = { key: note, label: note, n: 0, last: '', cat: '', amount: '' });
    s.n++;
    const when = String(x.date || '') + String(x.created || '');
    if (when >= s.last) { s.last = when; s.cat = x.cat || s.cat; s.amount = x.amount; s.key = note; s.label = note; }
  });
  return Object.values(m);
}
function paintNotePick() {
  const f = form.elements, type = f.type.value || 'out';
  const cur = f.note.value.trim().toLowerCase();
  const stats = noteStats(type).filter(s => s.key.toLowerCase() !== cur);
  quickPick($('#fNotePick'), stats, key => {
    const s = stats.find(x => x.key === key);
    f.note.value = key;
    if (s && s.cat) { f.cat.value = s.cat; renderFCats(); }
    if (s && !Number(f.amount.value) && Number(s.amount)) { f.amount.value = s.amount; }
    paintNotePick();
    setTimeout(() => { f.amount.focus(); f.amount.select(); }, 30);
  }, { plus: false });
}
form.elements.note.addEventListener('input', () => paintNotePick());
$('#fType').querySelectorAll('button').forEach(b => b.onclick = () => { form.elements.type.value = b.dataset.v; form.elements.cat.value = ''; paintType(); renderFCats(); paintNotePick(); });
form.addEventListener('submit', async e => {
  if (!editing) return;
  const f = form.elements, amt = parseBaht(f.amount.value);
  if (!(amt > 0)) { e.preventDefault(); showStatus('ใส่ยอดเงินเป็นตัวเลขมากกว่า 0 เช่น 250 หรือ 1,250.50'); f.amount.focus(); return; }   // เดิม "250 บาท" / เลขไทย กลายเป็น 0 เงียบๆ
  const x = { ...editing, type: f.type.value || 'out', date: f.date.value, note: f.note.value.trim(), cat: f.cat.value.trim(), pay: f.pay.value,
    amount: String(amt) };
  editing = null;
  upsert(x); render();
  try { upsert((await api('money_save', { item: x })).item); render(); jodEarn(); }
  catch (e) { showStatus('บันทึกไม่สำเร็จ: ' + e.message); }
});
$('#btnCancel').onclick = () => { editing = null; dlg.close(); };
$('#btnDel').onclick = async () => {
  if (!editing || !(await askOk('ลบรายการนี้?' + (editing.file ? ' (ไฟล์สลิปจะไปอยู่ถังขยะของ Google Drive)' : '')))) return;
  const id = editing.id;
  editing = null; dlg.close();
  del(id);
};
async function del(id) {
  { const g = items.find(x => x.id === id); if (g && window.mxTrash) mxTrash(g); }   // 🗑 เก็บสำเนาไว้ในถังขยะ 30 วัน
  items = items.filter(x => x.id !== id);
  LS.set('money', items);
  render();
  try { await api('money_delete', { id }); } catch (e) { showStatus('ลบไม่สำเร็จ: ' + e.message); }
}

/* ---------- 📷 สลิป/ใบเสร็จ ---------- */
$('#btnSnap').onclick = () => { $('#mFile').value = ''; $('#mFile').click(); };
$('#mFile').addEventListener('change', () => closeJod());
$('#mFile').addEventListener('change', e => snapFiles([...e.target.files]));
/* 📥 รูปที่แชร์มาจากแกลเลอรี/แอปธนาคาร (manifest share_target → sw เก็บไว้ในแคช mk-share → money.html#share) */
(async () => {
  if (location.hash !== '#share' || !('caches' in window)) return;
  history.replaceState(null, '', location.pathname);
  try {
    const c = await caches.open('mk-share'), keys = await c.keys(), files = [];
    for (const k of keys.slice(0, 10)) { const r = await c.match(k); if (!r) continue; const b = await r.blob(); files.push(new File([b], decodeURIComponent(r.headers.get('X-Name') || 'slip.jpg'), { type: b.type || 'image/jpeg' })); await c.delete(k); }
    if (files.length) setTimeout(() => snapFiles(files), 400);
  } catch (e) { showStatus('เปิดรูปที่แชร์มาไม่สำเร็จ'); }
})();
async function snapFiles(all) {
  const files = all.slice(0, 10);
  if (!files.length) return;
  try { if (!(await aiGate(true))) { showStatus('ไม่ได้ใช้ AI · พิมพ์ยอดจดเองได้เลย'); return; } } catch (e) { showStatus(e.message); return; }
  const p = parseQuick($('#mInput').value);
  let preps;
  try { preps = await Promise.all(files.map(prepare)); } catch (err) { showStatus(err.message); return; }
  // หลายรูป: ถามว่าแยกเป็นทีละรายการ หรือรวมเป็นรายการเดียว
  if (preps.length > 1 && (await askOk(`เลือกมา ${preps.length} รูป จดแบบไหนดี?`, { ok: 'แยก ' + preps.length + ' รายการ', cancel: 'รวมเป็นรายการเดียว' }))) return snapEach(preps, p);
  const prep = preps.length === 1 ? preps[0] : { files: preps };
  busyStart(preps[0].thumb);
  if (preps.length > 1) $('#busyMsg').textContent = `กำลังอ่าน ${preps.length} รูป แล้วรวมยอด…`;
  const item = { id: uid() };
  if (p.note) item.note = p.note;
  if (p.amount !== null) item.amount = p.amount;
  if (p.date || qDate) item.date = p.date || qDate;   // เลือกวันไว้ = ใช้วันนั้น (ไม่งั้นใช้วันที่อ่านจากสลิป)
  if (qCat) item.cat = qCat;
  if (window.walletPick && walletPick()) item.pay = walletPick();
  let res;
  try { res = await api('money_snap', { item, type: qType, ...prep }); }
  catch (err) { busyEnd(); showStatus('อ่านสลิปไม่สำเร็จ: ' + err.message); return; }
  busyEnd();
  if (window.MKCat) MKCat.ding();
  $('#mInput').value = ''; qCat = '';
  const x = res.item, o = res.ocr || {};
  upsert(x);
  if (!inMonth(x, month)) month = x.date.slice(0, 7);
  render();
  openDlg(x);
  const box = $('#mSuggest');
  const got = [o.date && 'วันที่', o.amount && 'ยอดเงิน', o.vendor && 'ชื่อร้าน/ผู้รับ'].filter(Boolean);
  const parts = res.parts || [];
  const sumLine = parts.length > 1 ? `<p>🧾 รวม ${parts.length} รูป: ${parts.map(x => x.amount ? baht(Number(x.amount)) : '?').join(' + ')} = <b>${baht(Number(x.amount || 0))}</b></p>` : '';
  box.innerHTML = `${sumLine}<p>${got.length ? '🔎 อ่านได้: ' + got.join(' · ') : (x.file ? '📷 เก็บรูปแล้ว แต่อ่านข้อมูลไม่ได้' : '📷 อ่านข้อมูลจากรูปไม่ได้ (ไม่ได้เก็บรูปไว้)') + ' กรอกเองได้เลย'}</p><p class="hint">${got.length ? 'บันทึกแล้ว · ตรวจอีกครั้ง ถ้าแก้อะไรกด บันทึก' : 'รูปชัด ไม่เอียง จะอ่านได้ดีขึ้น'}${parts.some(x => !x.amount) ? ' · มีบางรูปอ่านยอดไม่ได้ ตรวจยอดรวมอีกครั้ง' : ''}</p>`;
  box.hidden = false;
}

/** หลายสลิป → อ่านทีละใบ จดแยกรายการ */
async function snapEach(preps, p) {
  const done = [];
  for (let i = 0; i < preps.length; i++) {
    busyStart(preps[i].thumb);
    $('#busyMsg').textContent = `กำลังอ่านสลิป ${i + 1}/${preps.length}…`;
    const item = { id: uid() };
    if (p.date || qDate) item.date = p.date || qDate;
    if (qCat) item.cat = qCat;
    try { const r = await api('money_snap', { item, type: qType, ...preps[i] }); upsert(r.item); done.push(r.item); }
    catch (err) { showStatus(`สลิปที่ ${i + 1} อ่านไม่สำเร็จ: ${err.message}`); }
  }
  busyEnd();
  $('#mInput').value = ''; qCat = '';
  if (done.length && !inMonth(done[done.length - 1], month)) month = done[done.length - 1].date.slice(0, 7);
  view = 'list'; render();
  const bad = done.filter(x => !Number(x.amount));
  toast(`🧾 จดแล้ว ${done.length} รายการ รวม ${baht(done.reduce((s, x) => s + Number(x.amount || 0), 0))}${bad.length ? ` · ${bad.length} ใบอ่านยอดไม่ได้ แตะแก้ในรายการ` : ''}`);
}

/* ---------- เดือน / มุมมอง ---------- */
/* เปลี่ยนเดือน = วันที่จดย้ายไปเดือนนั้นด้วย (จดย้อนหลังง่าย) */
function monthDate(m) {
  if (m === today().slice(0, 7)) return '';
  const [y, mo] = m.split('-').map(Number);
  const last = new Date(y, mo, 0).getDate();
  return `${m}-${pad(Math.min(new Date().getDate(), last))}`;
}
$('#mPrev').onclick = () => { month = addMonth(month, -1); qDate = monthDate(month); render(); };
$('#mNext').onclick = () => { if (month < today().slice(0, 7)) { month = addMonth(month, 1); qDate = monthDate(month); render(); } };
$('#mLabel').onclick = () => { month = today().slice(0, 7); qDate = ''; render(); };

/* วันที่ที่จะจด: วันนี้ / เมื่อวาน / เลือกวัน */
function renderQDate() {
  const d = qDate || today(), y = ymd(new Date(Date.now() - 864e5));
  $('#qdToday').classList.toggle('on', d === today());
  $('#qdYest').classList.toggle('on', d === y);
  const other = d !== today() && d !== y;
  $('#qdPick').classList.toggle('on', other);
  $('#qdPickLbl').textContent = other ? new Date(d + 'T00:00:00').toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: '2-digit' }) : 'เลือกวัน';
  $('#qdInput').value = d;
  $('#qdInput').max = today();
}
$('#qdToday').onclick = () => { qDate = ''; month = today().slice(0, 7); render(); };
$('#qdYest').onclick = () => { qDate = ymd(new Date(Date.now() - 864e5)); month = qDate.slice(0, 7); render(); };
$('#qdInput').addEventListener('change', () => {
  const v = $('#qdInput').value;
  if (!v) return;
  qDate = v === today() ? '' : v;
  month = v.slice(0, 7);
  render();
});

/* แตะแท็บ/ดูทั้งหมด → ถ้าแท็บอยู่ครึ่งล่างจอ เลื่อนขึ้นให้เห็นเนื้อหา (เดิมแตะแล้วเหมือนไม่มีอะไรเกิดขึ้น) */
function goView(v) {
  view = v; LS.set('moneyView', view); render();
  const t = $('#vTabs'); if (t && t.getBoundingClientRect().top > innerHeight * 0.45) t.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}
$('#vTabs').querySelectorAll('button').forEach(c => c.onclick = () => goView(c.dataset.v));
/* แถบบน: รายรับ-จ่าย / หารกัน (หน้าแยก) / ค้างกัน */
function secFromHash() {
  const h = location.hash.slice(1);
  if (h === 'jod') { history.replaceState(null, '', location.pathname + location.search.replace(/[?&]fix=\d+/, '')); if (view === 'owe') view = 'list'; setTimeout(() => openJod(), 0); }
  else if (h === 'owe') view = 'owe';
  else if ((h === 'money' || h === '') && view === 'owe') view = 'list';   // เปิด money.html (ไม่มี #owe) = หน้าเงินเสมอ แม้ครั้งก่อนอยู่หน้าค้างกัน
  else return false;
  LS.set('moneyView', view);
  return true;
}
secFromHash();
window.addEventListener('hashchange', () => { if (secFromHash()) render(); });
// แถบล่าง: อยู่หน้านี้แล้วกด เงิน / ค้างกัน = สลับในหน้าเลย ไม่โหลดใหม่
document.querySelectorAll('.tabbar a[href="money.html"], .tabbar a[href="money.html#owe"]').forEach(a => a.addEventListener('click', e => {
  e.preventDefault();
  const owe = a.getAttribute('href').endsWith('#owe');
  if (document.body.classList.contains('jod')) closeJod();   // แถบล่างใหม่ (v180): ปุ่ม ＋จด แยกจาก เงิน
  history.replaceState(null, '', location.pathname + location.search.replace(/[?&]fix=\d+/, '') + (owe ? '#owe' : ''));
  view = owe ? 'owe' : (view === 'owe' ? 'list' : view); LS.set('moneyView', view); render(); window.scrollTo(0, 0);
}));
/* 📝 แผ่นจด: ปุ่มกลางแถบล่าง · อยู่หน้านี้ = เปิดแผ่นทับหน้าเดิม (หน้าอื่นลิงก์มาที่ money.html#jod) */
function openJod(text) {
  document.body.classList.add('jod'); jodInert(true);
  $('#jodBack').hidden = false;
  if (text !== undefined) $('#mInput').value = text;
  setTimeout(() => $('#mInput').focus(), 60);
}
let jodClosing = false, jodFrom = null;
/** แผ่นจดเปิดอยู่ = ส่วนข้างหลังกด Tab ไปไม่ถึง · ปิดแล้วคืนโฟกัสให้ปุ่มเดิม */
function jodInert(on) {
  const sh = document.querySelector('.mo-comp'); if (!sh) return;
  if (on) jodFrom = document.activeElement;
  for (let n = sh; n && n !== document.body; n = n.parentElement) for (const x of n.parentElement.children) if (x !== n && x.id !== 'jodBack' && !/^(SCRIPT|STYLE|DIALOG)$/.test(x.tagName) && x.id !== 'toast' && x.id !== 'status') x.inert = on;
  if (!on && jodFrom && jodFrom !== document.body && jodFrom.isConnected) { try { jodFrom.focus({ preventScroll: true }); } catch (e) {} jodFrom = null; }
}
function closeJod() {
  if (!document.body.classList.contains('jod') || jodClosing) return;
  $('#mInput').blur();
  const fin = () => { jodClosing = false; document.body.classList.remove('jod'); jodInert(false); $('#jodBack').hidden = true; sh.style.transform = ''; $('#jodBack').style.opacity = ''; };
  const sh = document.querySelector('.mo-comp');
  // 🎞 เลื่อนลงแล้วค่อยหาย (เดิมหายวับ ไม่เหมือนแผ่นอื่น) · ลดการเคลื่อนไหว = ปิดทันที
  if (!sh || !sh.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return fin();
  jodClosing = true;
  const from = getComputedStyle(sh).transform; sh.style.transform = from === 'none' ? '' : from;
  const a = sh.animate([{ transform: from === 'none' ? 'translateY(0)' : from }, { transform: 'translateY(105%)' }], { duration: 200, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' });
  try { $('#jodBack').animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' }); } catch (e) {}
  a.onfinish = () => { a.cancel(); try { $('#jodBack').getAnimations().forEach(x => x.cancel()); } catch (e) {} fin(); };
  setTimeout(() => { if (jodClosing) fin(); }, 400);
}
document.querySelectorAll('.tabbar a[href="money.html#jod"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); document.body.classList.contains('jod') ? closeJod() : openJod(); }));
$('#jodBack').onclick = closeJod;
/* 👇 ปัดแผ่นจดลงเพื่อปิด (ลากจากหัวแผ่น หรือที่ไหนก็ได้ตอนแผ่นเลื่อนอยู่บนสุด) · ฉากหลังกันนิ้วไปเลื่อนหน้าข้างหลัง */
(() => {
  const sh = $('.mo-comp'), bk = $('#jodBack'); if (!sh) return;
  bk.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
  let y0 = 0, dy = 0, on = null, t0 = 0;
  sh.addEventListener('touchstart', e => { if (!document.body.classList.contains('jod')) return; y0 = e.touches[0].clientY; dy = 0; t0 = Date.now(); on = sh.scrollTop <= 0 ? null : false; }, { passive: true });
  sh.addEventListener('touchmove', e => {
    if (on === false || !document.body.classList.contains('jod')) return;
    const d = e.touches[0].clientY - y0;
    if (on === null) { if (Math.abs(d) < 8) return; on = d > 0; if (!on) return; }
    if (e.cancelable) e.preventDefault();   // ลากลง = เลื่อนแผ่น ไม่ใช่เลื่อนหน้า
    dy = Math.max(0, d); sh.style.setProperty('--dy', dy + 'px'); sh.classList.add('drag');
  }, { passive: false });
  sh.addEventListener('touchend', () => {
    if (!on) return; on = null;
    sh.classList.remove('drag');
    const fast = dy > 40 && dy / Math.max(1, Date.now() - t0) > 0.5;   // สะบัดลงเร็ว = ปิด
    if (fast || dy > Math.min(120, sh.offsetHeight * 0.25)) { closeJod(); setTimeout(() => sh.style.removeProperty('--dy'), 250); return; }
    sh.classList.add('snap'); sh.style.setProperty('--dy', '0px'); sh.classList.add('drag');
    setTimeout(() => { sh.classList.remove('drag', 'snap'); sh.style.removeProperty('--dy'); }, 220);
  });
})();
$('#jodClose').onclick = closeJod;
document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('jod') && !document.querySelector('dialog[open]')) closeJod(); });
document.querySelectorAll('#mSec a[href^="money.html#"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); history.replaceState(null, '', '#' + a.dataset.s); secFromHash(); render(); }));
$('#btnSync').onclick = sync;
render();
sync();
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') sync(); });


/* ---------- 📤 ส่งออก CSV (UTF-8 + BOM ให้ Excel อ่านภาษาไทยได้) ---------- */
const csvCell = v => { if (typeof v === 'number') return String(v); const s = String(v ?? ''); return /[",\n\r]/.test(s) || /^[=+\-@]/.test(s) ? '"' + (/^[=+\-@]/.test(s) ? "'" : '') + s.replace(/"/g, '""') + '"' : s; };
function csvDownload(name, rows) {
  const blob = new Blob(['\ufeff' + rows.map(r => r.map(csvCell).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
}
const TYPE_TH = { in: 'รายรับ', out: 'รายจ่าย', tr: 'โอน' }, r2 = v => Math.round(v * 100) / 100;
function exportMoney(scope) {
  const y = month.slice(0, 4);
  const list = items.filter(x => scope === 'all' ? true : scope === 'year' ? (x.date || '').slice(0, 4) === y : inMonth(x, month))
    .sort((a, b) => (a.date || '').localeCompare(b.date || '') || String(a.created || '').localeCompare(String(b.created || '')));
  if (!list.length) { toast('ช่วงนี้ยังไม่มีรายการ'); return; }
  const rows = [['วันที่', 'ประเภท', 'หมวด', 'รายการ', 'ยอด (บาท)', 'ช่องทาง', 'มีสลิป']];
  list.forEach(x => rows.push([x.date || '', TYPE_TH[x.type] || x.type || '', x.cat || '', x.note || '', Number(x.amount || 0), x.pay || '', x.file ? 'มี' : '']));
  const inS = r2(sum(list.filter(x => x.type === 'in'))), outS = r2(sum(list.filter(x => x.type === 'out')));
  rows.push([], ['รวมรายรับ', '', '', '', inS], ['รวมรายจ่าย', '', '', '', outS], ['คงเหลือ', '', '', '', r2(inS - outS)]);
  csvDownload('แมวกวัก-เงิน-' + (scope === 'all' ? 'ทั้งหมด' : scope === 'year' ? y : month) + '.csv', rows);
  toast('📤 ส่งออก ' + list.length + ' รายการแล้ว');
}
async function exportOwe() {
  let docs = LS.get('owe', []);
  try { docs = (await api('owe_list')).docs || docs; } catch (e) {}
  const S = v => Number(v || 0);
  const list = docs.filter(d => d.kind === 'debt').sort((a, b) => (a.date || a.created || '').localeCompare(b.date || b.created || ''));
  if (!list.length) { toast('ยังไม่มีรายการค้างกัน'); return; }
  const rows = [['วันที่', 'คน', 'ใครค้าง', 'เรื่อง', 'ยอด (บาท)', 'จ่ายแล้ว', 'เหลือ', 'สถานะ', 'นัดคืน']];
  list.forEach(d => {
    const st = v => Math.round(S(v) * 100), paidS = (d.payments || []).reduce((s, p) => s + st(p.amount), 0);   // คิดเป็นสตางค์
    const paid = paidS / 100, left = d.status === 'forgiven' || d.status === 'void' ? 0 : Math.max(0, st(d.amount) - paidS) / 100;
    rows.push([d.date || d.created || '', d.person || '', d.dir === 'they' ? 'เขาค้างเรา' : 'เราค้างเขา', d.title || '', S(d.amount), paid, left,
      d.status === 'forgiven' ? 'ไม่ทวงแล้ว' : d.status === 'void' ? 'บิลถูกลบ' : left ? 'ค้างอยู่' : 'จบแล้ว', d.due || '']);
  });
  csvDownload('แมวกวัก-ค้างกัน-' + today() + '.csv', rows);
  toast('📤 ส่งออก ' + list.length + ' รายการแล้ว');
}
function openExport() {
  let d = document.getElementById('expDlg');
  if (!d) { d = document.createElement('dialog'); d.id = 'expDlg'; d.className = 'exp-dlg'; document.body.appendChild(d); }
  d.innerHTML = `<form method="dialog"><h3>📤 ส่งออกข้อมูล</h3>
    <p class="exp-mute">ได้ไฟล์ CSV เปิดด้วย Excel, Numbers หรืออัปขึ้น Google Sheets ได้</p>
    <button type="button" data-s="month">💸 รายรับรายจ่าย ${esc(monthName(month))}</button>
    <button type="button" data-s="year">💸 รายรับรายจ่าย ทั้งปี ${Number(month.slice(0, 4)) + 543}</button>
    <button type="button" data-s="all">💸 รายรับรายจ่าย ทั้งหมด</button>
    <button type="button" data-s="owe">🤝 ค้างกัน ทั้งหมด</button>
    <button class="exp-x">ปิด</button></form>`;
  d.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { const s = b.dataset.s; d.close(); s === 'owe' ? exportOwe() : exportMoney(s); });
  d.showModal();
}


/* ---------- 🖼 การ์ดสรุปเดือน (รูป 1080×1350 ไว้แชร์) · ทำในเครื่อง · เลือกซ่อนตัวเลขได้ ---------- */
async function monthCardCanvas(mm, hide) {
  try { await Promise.all(['700 64px Anuphan', '600 40px Anuphan', '500 32px Anuphan'].map(f => document.fonts.load(f))); } catch (e) {}
  const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'), F = (w, s) => `${w} ${s}px Anuphan, "IBM Plex Sans Thai Looped", sans-serif`;
  const outS = sum(mm.filter(x => x.type === 'out')), inS = sum(mm.filter(x => x.type === 'in'));
  const saved = (mcfg.goals || []).flatMap(x => x.log || []).filter(x => String(x.d).slice(0, 7) === month).reduce((s, x) => s + (Number(x.a) || 0), 0);
  const cats = {}; mm.filter(x => x.type === 'out').forEach(x => { const k = x.cat || 'อื่นๆ'; cats[k] = (cats[k] || 0) + Number(x.amount || 0); });
  const top = Object.entries(cats).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const money = v => hide ? '' : '฿' + Math.round(v).toLocaleString('th-TH');
  g.fillStyle = '#eff2ee'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#1c1f1c'; g.beginPath(); g.roundRect ? g.roundRect(60, 60, W - 120, 430, 48) : g.rect(60, 60, W - 120, 430); g.fill();
  g.fillStyle = '#c9cec7'; g.font = F(600, 40); g.fillText('สรุปเดือน ' + monthName(month), 120, 150);
  g.fillStyle = '#ffffff'; g.font = F(700, 104);
  g.fillText(hide ? (inS ? Math.round(outS / inS * 100) + '% ของรายรับ' : 'เดือนนี้ใช้ไป') : 'ใช้ไป ' + money(outS), 120, 290);
  g.font = F(500, 38); g.fillStyle = '#c9cec7';
  g.fillText(hide ? (mm.length + ' รายการ · ' + top.length + ' หมวดหลัก') : 'รับ ' + money(inS) + '  ·  เหลือ ' + money(inS - outS), 120, 370);
  if (saved > 0) { g.fillStyle = '#e8c062'; g.font = F(600, 38); g.fillText('🐷 ออมได้ ' + (hide ? 'ตามเป้า' : money(saved)), 120, 440); }
  g.fillStyle = '#1c1f1c'; g.font = F(700, 46); g.fillText('ใช้ไปกับอะไรบ้าง', 80, 600);
  const COL = ['#2b4fbf', '#0f766e', '#d97706', '#db2777', '#7c3aed'];
  top.forEach(([k, v], i) => {
    const y = 660 + i * 112, pct = outS ? v / outS : 0;
    g.fillStyle = '#1c1f1c'; g.font = F(600, 38); g.fillText(k, 80, y + 34);
    g.textAlign = 'right'; g.fillText(Math.round(pct * 100) + '%' + (hide ? '' : '  ' + money(v)), W - 80, y + 34); g.textAlign = 'left';
    g.fillStyle = '#dce2db'; g.fillRect(80, y + 54, W - 160, 18);
    g.fillStyle = COL[i]; g.fillRect(80, y + 54, Math.max(8, (W - 160) * pct), 18);
  });
  if (!top.length) { g.fillStyle = '#5a665f'; g.font = F(500, 38); g.fillText('ยังไม่มีรายจ่ายเดือนนี้', 80, 680); }
  try { const img = new Image(); img.src = 'jod.png?v=261'; await img.decode(); g.drawImage(img, W - 300, H - 300, 220, 220); } catch (e) {}
  g.fillStyle = '#1c1f1c'; g.font = F(700, 44); g.fillText('แมวกวัก', 80, H - 120);
  g.fillStyle = '#5a665f'; g.font = F(500, 30); g.fillText('จดเงิน หารบิล ยืม-คืนกับเพื่อน', 80, H - 72);
  return c;
}
function openMonthCard(mm) {
  let d = document.getElementById('cardDlg');
  if (!d) { d = document.createElement('dialog'); d.id = 'cardDlg'; d.className = 'exp-dlg card-dlg'; document.body.appendChild(d); }
  let hide = false, cv = null;
  const paint = async () => {
    d.innerHTML = `<form method="dialog"><h3>🖼 การ์ดสรุป${esc(monthName(month))}</h3><p class="exp-mute">กำลังทำรูป…</p><button class="exp-x">ปิด</button></form>`;
    cv = await monthCardCanvas(mm, hide);
    d.innerHTML = `<form method="dialog"><h3>🖼 การ์ดสรุป${esc(monthName(month))}</h3>
      <img class="card-pv" alt="ตัวอย่างการ์ดสรุปเดือน" src="${cv.toDataURL('image/png')}">
      <div class="seg"><button type="button" data-h="0" class="${hide ? '' : 'on'}">แสดงยอดเงิน</button><button type="button" data-h="1" class="${hide ? 'on' : ''}">ซ่อนตัวเลข</button></div>
      <button type="button" data-k="share">📤 แชร์รูป</button><button class="exp-x">ปิด</button></form>`;
    d.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { hide = b.dataset.h === '1'; paint(); });
    d.querySelector('[data-k="share"]').onclick = () => cv.toBlob(async b => {
      const f = new File([b], 'maewkwak-' + month + '.png', { type: 'image/png' });
      try { if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f] }); return; } } catch (e) { if (e.name === 'AbortError') return; }
      const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    }, 'image/png');
  };
  if (!d.open) d.showModal();
  paint();
}

/* ---------- 📥 ดึงรายจ่ายจากบิลหาร (บัญชีผู้ใช้) · id = hkb<บิล> จดซ้ำไม่ได้ ---------- */
async function openBillImport() {
  let d = document.getElementById('billDlg');
  if (!d) { d = document.createElement('dialog'); d.id = 'billDlg'; d.className = 'exp-dlg'; document.body.appendChild(d); }
  d.innerHTML = '<form method="dialog"><h3>📥 ดึงรายจ่ายจากบิลหาร</h3><p class="exp-mute">กำลังโหลดบิล…</p><button class="exp-x">ปิด</button></form>';
  if (!d.open) d.showModal();
  let bills = [];
  try { bills = (await api('app_bills')).bills || []; } catch (e) { d.querySelector('.exp-mute').textContent = 'โหลดไม่ได้: ' + e.message; return; }
  const fresh = bills.filter(b => !items.some(x => x.id === 'hkb' + b.id));
  d.innerHTML = `<form method="dialog"><h3>📥 ดึงรายจ่ายจากบิลหาร</h3>
    <p class="exp-mute">${fresh.length ? 'ติ๊กบิลที่จะจดเป็นรายจ่ายของคุณ (เฉพาะส่วนของคุณ)' : 'ไม่มีบิลใหม่ จดเข้าแอปหมดทุกบิลแล้ว'}</p>
    <div class="bi-list">${fresh.map((b, i) => `<label class="bi-r"><input type="checkbox" data-i="${i}" checked><span><b>${esc(b.title)}</b><small>${esc([b.group, b.date, b.payer ? 'คุณจ่ายก่อน' : ''].filter(Boolean).join(' · '))}</small></span><em>${baht(b.amount)}</em></label>`).join('')}</div>
    ${fresh.length ? '<button type="button" data-k="go">จดรายการที่ติ๊กไว้</button>' : ''}<button class="exp-x">ปิด</button></form>`;
  const go = d.querySelector('[data-k="go"]');
  if (go) go.onclick = async () => {
    const pick = [...d.querySelectorAll('[data-i]:checked')].map(x => fresh[+x.dataset.i]);
    if (!pick.length) return;
    go.disabled = true; go.textContent = 'กำลังจด…';
    let n = 0;
    for (const b of pick) {
      const x = { id: 'hkb' + b.id, type: 'out', date: b.date, amount: String(b.amount), note: b.title + ' (หาร)', cat: b.cat || guessCat('out', b.title) || 'อื่นๆ', pay: '', file: null, created: new Date().toISOString() };
      try { const r = await api('money_save', { item: x }); upsert(r.item); n++; } catch (e) { showStatus(e.message); break; }
    }
    d.close(); render(); toast('📥 จดจากบิลหารแล้ว ' + n + ' รายการ');
  };
}
