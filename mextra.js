/* แมวกวัก — ส่วนเสริมหน้าเงิน (โหลดต่อจาก money.js)
 * 👛 กระเป๋าเงิน: ยอดคงเหลือต่อกระเป๋า · โอนระหว่างกระเป๋า (type 'tr': pay = ต้นทาง, cat = ปลายทาง · ไม่นับรายรับ/รายจ่าย)
 *    บัตรเครดิต: ยอดรอบนี้ตามวันตัดรอบ (cut) + วันครบกำหนด (due) · จ่ายบัตร = โอนจากบัญชีเข้าบัตร
 * 🗑 ถังขยะ: รายการที่ลบเก็บไว้ในเครื่อง 30 วัน กู้คืนได้ (สลิปกลับมาด้วย · หลังบ้านดึงจากถังขยะไดรฟ์)
 * 📅 รายงานปี · 🗓 สรุปสัปดาห์ (ในแอป ไม่ส่ง LINE)
 * ใช้ของจาก money.js/mcore.js: items mcfg api render upsert esc baht today ymd sum icon catGroup toast askOk showStatus uid LS month
 */
(() => {
const KINDS = { cash: ['💵', 'เงินสด'], bank: ['🏦', 'บัญชีธนาคาร'], card: ['💳', 'บัตรเครดิต'], ewallet: ['📱', 'e-Wallet'] };
const W = () => (mcfg.wallets || []).filter(w => w && w.name);
const live = () => W().filter(w => !w.off);
const S = v => Math.round(Number(v || 0) * 100);
const fmtD = s => { const d = new Date(s + 'T12:00:00'); return d.getDate() + ' ' + d.toLocaleDateString('th-TH', { month: 'short' }); };
const addD = (s, n) => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return ymd(d); };

/* ---------- 👛 ยอดต่อกระเป๋า ---------- */
function balS(w) {
  let b = S(w.open);
  items.forEach(x => {
    if (x.type === 'tr') { if (x.pay === w.name) b -= S(x.amount); if (x.cat === w.name) b += S(x.amount); return; }
    if (x.pay !== w.name) return;
    b += x.type === 'in' ? S(x.amount) : -S(x.amount);
  });
  return b;
}
/** บัตร: รอบปัจจุบัน (ตัดรอบวันที่ cut) → ใช้ไปเท่าไร · ครบกำหนดจ่ายวันไหน */
function cardCycle(w) {
  if (w.kind !== 'card' || !w.cut) return null;
  const t = today(), y = +t.slice(0, 4), m = +t.slice(5, 7), d = +t.slice(8, 10);
  const cutOf = (yy, mm) => { const last = new Date(yy, mm, 0).getDate(); return `${yy}-${String(mm).padStart(2, '0')}-${String(Math.min(w.cut, last)).padStart(2, '0')}`; };
  let prevCut = d > w.cut ? cutOf(y, m) : cutOf(m === 1 ? y - 1 : y, m === 1 ? 12 : m - 1);
  const nextCut = d > w.cut ? cutOf(m === 12 ? y + 1 : y, m === 12 ? 1 : m + 1) : cutOf(y, m);
  const spentS = items.filter(x => x.type === 'out' && x.pay === w.name && x.date > prevCut && x.date <= t).reduce((a, x) => a + S(x.amount), 0);
  let dueDate = '';
  if (w.due) { const pc = new Date(prevCut + 'T12:00:00'); let dd = new Date(pc.getFullYear(), pc.getMonth() + (w.due <= w.cut ? 1 : 0), w.due, 12); dueDate = ymd(dd); }
  const billS = items.filter(x => x.type === 'out' && x.pay === w.name && x.date > addD(prevCut, -40) && x.date <= prevCut).length ? Math.max(0, -balS(w) - spentS) : 0;   // ยอดที่ยังไม่ได้จ่ายของรอบที่ตัดแล้ว
  return { spentS, nextCut, prevCut, dueDate, billS };
}

window.walletPick = () => { const ws = live(); if (!ws.length) return ''; return (qWal && ws.some(w => w.name === qWal)) ? qWal : (mcfg.wdef && ws.some(w => w.name === mcfg.wdef) ? mcfg.wdef : ''); };
let qWal = LS.get('qWal', '');

/* แผ่นจด: ชิปเลือกกระเป๋า (มีตั้งแต่ 2 กระเป๋า) */
function paintJodWallets() {
  let box = document.getElementById('qWal');
  const ws = live();
  if (ws.length < 2) { if (box) box.remove(); return; }
  if (!box) { box = document.createElement('div'); box.id = 'qWal'; box.className = 'when-chips mx-qwal'; box.setAttribute('role', 'radiogroup'); box.setAttribute('aria-label', 'จ่าย/รับเข้ากระเป๋าไหน'); const at = document.getElementById('qCats'); if (!at) return; at.after(box); }
  const cur = walletPick();
  box.innerHTML = ws.map(w => `<button type="button" data-w="${esc(w.name)}" class="${w.name === cur ? 'on' : ''}" aria-pressed="${w.name === cur}">${KINDS[w.kind] ? KINDS[w.kind][0] : '👛'} ${esc(w.name)}</button>`).join('');
  box.onclick = e => { const b = e.target.closest('[data-w]'); if (!b) return; qWal = b.dataset.w; LS.set('qWal', qWal); paintJodWallets(); };
}
/* แผ่นแก้รายการ: ช่อง "ช่องทาง" มีชื่อกระเป๋าให้เลือก */
function fillPaySelect() {
  const sel = document.querySelector('#mForm select[name="pay"], form select[name="pay"]'); if (!sel) return;
  const v = sel.value, ws = W().map(w => w.name);
  const base = ['เงินสด', 'โอน', 'บัตรเครดิต', 'QR/พร้อมเพย์'];
  const opts = ['', ...ws, ...base.filter(b => !ws.includes(b))];
  if (v && !opts.includes(v)) opts.push(v);
  sel.innerHTML = opts.map(o => `<option value="${esc(o)}">${o ? esc(o) : '-'}</option>`).join('');
  sel.value = v;
}
document.addEventListener('focusin', e => { if (e.target && e.target.matches && e.target.matches('select[name="pay"]')) fillPaySelect(); });
new MutationObserver(() => { const d = document.querySelector('dialog[open] select[name="pay"]'); if (d && !d.dataset.mx) { d.dataset.mx = '1'; fillPaySelect(); setTimeout(() => { d.dataset.mx = ''; }, 500); } }).observe(document.body, { attributes: true, subtree: true, attributeFilter: ['open'] });

function walletCard() {
  const ws = W();
  const c = document.createElement('section'); c.className = 's-card mx-wal'; c.id = 'mxWal';
  if (!ws.length) {
    c.innerHTML = `<h3>👛 กระเป๋าเงิน</h3><p class="hint">แยกยอดเงินสด บัญชีธนาคาร บัตรเครดิต ดูว่าแต่ละที่เหลือเท่าไร · โอนระหว่างกระเป๋าไม่นับเป็นรายจ่าย</p><button type="button" class="ghost" data-mx="wset">＋ ตั้งกระเป๋าเงิน</button>`;
  } else {
    const rows = ws.filter(w => !w.off).map(w => {
      const b = balS(w), cy = cardCycle(w);
      const sub = w.kind === 'card'
        ? (cy ? `รอบนี้ใช้ไป ${baht(cy.spentS / 100)} · ตัดรอบ ${fmtD(cy.nextCut)}${cy.billS ? ` · <b class="mx-due">ยอดต้องจ่าย ${baht(cy.billS / 100)}${cy.dueDate ? ' ภายใน ' + fmtD(cy.dueDate) : ''}</b>` : ''}` : 'ตั้งวันตัดรอบได้ที่ ⚙')
        : (KINDS[w.kind] || ['', ''])[1];
      return `<div class="mx-wrow"><span class="mx-wic" aria-hidden="true">${(KINDS[w.kind] || ['👛'])[0]}</span><span class="mx-wn"><b>${esc(w.name)}${w.name === mcfg.wdef ? ' <em>ตั้งต้น</em>' : ''}</b><small>${sub}</small></span><b class="mx-wb ${b < 0 ? 'neg' : ''}">${w.kind === 'card' && b < 0 ? 'ค้าง ' + baht(-b / 100) : baht(b / 100)}</b></div>`;
    }).join('');
    const tot = ws.filter(w => !w.off).reduce((a, w) => a + balS(w), 0);
    c.innerHTML = `<h3>👛 กระเป๋าเงิน <small>รวม ${baht(tot / 100)}</small></h3>${rows}
      <div class="mx-wact"><button type="button" class="ghost" data-mx="tr">⇄ โอน / จ่ายบัตร</button><button type="button" class="link-btn" data-mx="wset">⚙ จัดการกระเป๋า</button></div>`;
  }
  return c;
}

/* ---------- ⚙ จัดการกระเป๋า ---------- */
function dlg(id, html, bind) {
  let d = document.getElementById(id);
  if (!d) { d = document.createElement('dialog'); d.id = id; document.body.appendChild(d); }
  d.innerHTML = html; bind && bind(d);
  try { d.showModal(); } catch (e) { d.setAttribute('open', ''); }
  return d;
}
function openWallets() {
  let draft = JSON.parse(JSON.stringify(W()));
  if (!draft.length) draft = [{ id: uid().slice(0, 10), name: 'เงินสด', kind: 'cash', open: 0 }, { id: uid().slice(0, 10), name: 'ธนาคาร', kind: 'bank', open: 0 }];
  let def = mcfg.wdef || (draft[0] && draft[0].name) || '';
  const paint = d => {
    d.querySelector('#mxWRows').innerHTML = draft.map((w, i) => `<div class="mx-wed" data-i="${i}">
      <div class="mx-wl1"><select data-f="kind" aria-label="ชนิด">${Object.entries(KINDS).map(([k, v]) => `<option value="${k}"${w.kind === k ? ' selected' : ''}>${v[0]} ${v[1]}</option>`).join('')}</select>
        <input data-f="name" maxlength="30" placeholder="ชื่อ เช่น กสิกร, บัตร KTC" value="${esc(w.name)}" aria-label="ชื่อกระเป๋า"></div>
      <div class="mx-wl2"><label>ยอดยกมา <input data-f="open" inputmode="decimal" value="${w.open || ''}" placeholder="${w.kind === 'card' ? 'ยอดค้าง (ติดลบ)' : '0'}"></label>
        ${w.kind === 'card' ? `<label>ตัดรอบวันที่ <input data-f="cut" inputmode="numeric" value="${w.cut || ''}" placeholder="25"></label><label>จ่ายภายในวันที่ <input data-f="due" inputmode="numeric" value="${w.due || ''}" placeholder="10"></label>` : ''}</div>
      <div class="mx-wl3"><label class="mx-def"><input type="radio" name="mxdef" value="${i}"${w.name && w.name === def ? ' checked' : ''}> ใช้ตอนจดเป็นค่าเริ่ม</label><label><input type="checkbox" data-f="off"${w.off ? ' checked' : ''}> ซ่อน</label><button type="button" class="ck-x" data-x="${i}" aria-label="ลบกระเป๋านี้">🗑</button></div></div>`).join('');
  };
  dlg('mxWDlg', `<form method="dialog"><h2 tabindex="-1" autofocus>👛 กระเป๋าเงิน</h2>
    <p class="hint">ยอดยกมา = เงินที่มีอยู่ตอนเริ่มใช้ (บัตรเครดิตใส่ยอดค้างเป็นค่าติดลบ เช่น -3500) · ยอดคงเหลือคิดจากรายการที่จดด้วยกระเป๋านั้น</p>
    <div id="mxWRows"></div><button type="button" class="ghost" id="mxWAdd">＋ เพิ่มกระเป๋า</button>
    <div class="dlg-actions"><span class="spacer"></span><button type="button" class="ghost" value="x" id="mxWX">ยกเลิก</button><button type="button" class="primary" id="mxWOk">บันทึก</button></div></form>`, d => {
    paint(d);
    d.querySelector('#mxWRows').addEventListener('input', e => { const r = e.target.closest('[data-i]'), f = e.target.dataset.f; if (!r || !f) return; const w = draft[+r.dataset.i]; if (f === 'off') w.off = e.target.checked; else w[f] = e.target.value; });
    d.querySelector('#mxWRows').addEventListener('change', e => { const r = e.target.closest('[data-i]'); if (!r) return; if (e.target.name === 'mxdef') def = draft[+e.target.value].name; if (e.target.dataset.f === 'kind') { draft[+r.dataset.i].kind = e.target.value; paint(d); } });
    d.querySelector('#mxWRows').addEventListener('click', async e => { const x = e.target.closest('[data-x]'); if (!x) return; const w = draft[+x.dataset.x]; const used = items.some(it => it.pay === w.name || (it.type === 'tr' && it.cat === w.name)); if (used && !(await askOk(`ลบ "${w.name}"? รายการที่จดไว้ยังอยู่ แต่จะไม่นับยอดในกระเป๋านี้ (เลือก "ซ่อน" แทนก็ได้)`, { ok: 'ลบ', danger: true }))) return; draft.splice(+x.dataset.x, 1); paint(d); });
    d.querySelector('#mxWAdd').onclick = () => { draft.push({ id: uid().slice(0, 10), name: '', kind: 'bank', open: 0 }); paint(d); const ins = d.querySelectorAll('[data-f=name]'); ins[ins.length - 1].focus(); };
    d.querySelector('#mxWX').onclick = () => d.close();
    d.querySelector('#mxWOk').onclick = async () => {
      const names = draft.map(w => String(w.name || '').trim()).filter(Boolean);
      if (new Set(names).size !== names.length) { showStatus('ชื่อกระเป๋าซ้ำกัน'); return; }
      const badW = draft.find(w => String(w.name || '').trim() && String(w.open || '').trim() && isNaN(parseBaht(w.open)));
      if (badW) { showStatus('ยอดยกมาของ ' + badW.name + ' ต้องเป็นตัวเลข'); return; }
      const ws = draft.filter(w => String(w.name || '').trim()).map(w => ({ ...w, name: w.name.trim(), open: parseBaht(w.open || '0') || 0, cut: parseInt(w.cut) || 0, due: parseInt(w.due) || 0 }));
      const ren = {}; W().forEach(o => { const n = ws.find(w => w.id && w.id === o.id); if (n && n.name !== o.name) ren[o.name] = n.name; });   // ✏️ เปลี่ยนชื่อ = รายการที่จดไว้ย้ายตาม (หลังบ้านทำพร้อมบันทึก)
      if (ren[def]) def = ren[def];
      if (!ws.some(w => w.name === def)) def = ws[0] ? ws[0].name : '';
      try { const r = await api('money_cfg_set', { wallets: ws, wdef: def }); mcfg.wallets = r.wallets || ws; mcfg.wdef = r.wdef != null ? r.wdef : def; LS.set('moneyCfg', mcfg);
        if (Object.keys(ren).length) { items.forEach(x => { if (ren[x.pay]) x.pay = ren[x.pay]; if (x.type === 'tr' && ren[x.cat]) x.cat = ren[x.cat]; }); LS.set('money', items); LS.set('moneyVer', ''); } d.close(); render(); toast('👛 บันทึกกระเป๋าแล้ว'); }
      catch (err) { showStatus('บันทึกไม่สำเร็จ: ' + err.message); }
    };
  });
}

/* ---------- ⇄ โอนระหว่างกระเป๋า / จ่ายบัตร ---------- */
window.mxTransfer = function (x) {
  const ws = W();
  if (ws.length < 2) { openWallets(); toast('ตั้งกระเป๋าอย่างน้อย 2 กระเป๋าก่อนนะ'); return; }
  const ed = x && x.type === 'tr' ? x : null;
  const card = ws.find(w => w.kind === 'card' && cardCycle(w) && cardCycle(w).billS);
  const from = ed ? ed.pay : (ws.find(w => w.kind === 'bank') || ws[0]).name;
  const to = ed ? ed.cat : (card ? card.name : (ws.find(w => w.name !== from) || ws[1]).name);
  const amt = ed ? ed.amount : (card ? (cardCycle(card).billS / 100) : '');
  const opt = sel => ws.map(w => `<option${w.name === sel ? ' selected' : ''}>${esc(w.name)}</option>`).join('');
  dlg('mxTDlg', `<form method="dialog"><h2 tabindex="-1" autofocus>⇄ ${ed ? 'แก้การโอน' : 'โอนระหว่างกระเป๋า'}</h2>
    <p class="hint">ย้ายเงินของตัวเอง เช่น ถอนเงินสด เติม e-Wallet จ่ายบัตรเครดิต · ไม่นับเป็นรายรับ/รายจ่าย</p>
    <div class="row"><label>จาก <select id="mxTF">${opt(from)}</select></label><label>ไป <select id="mxTT">${opt(to)}</select></label></div>
    <div class="row"><label>ยอด <input id="mxTA" inputmode="decimal" placeholder="0" value="${esc(amt || '')}"></label><label>วันที่ <input id="mxTD" type="date" value="${esc(ed ? ed.date : today())}"></label></div>
    <label>บันทึก (ไม่ใส่ก็ได้) <input id="mxTN" maxlength="80" value="${esc(ed ? ed.note || '' : '')}" placeholder="เช่น จ่ายบัตรรอบ พ.ย."></label>
    <div class="dlg-actions">${ed ? '<button type="button" class="danger" id="mxTDel">ลบ</button>' : ''}<span class="spacer"></span><button type="button" class="ghost" id="mxTX">ยกเลิก</button><button type="button" class="primary" id="mxTOk">บันทึก</button></div></form>`, d => {
    d.querySelector('#mxTX').onclick = () => d.close();
    const dl = d.querySelector('#mxTDel'); if (dl) dl.onclick = () => { d.close(); del(ed.id); toast('ลบการโอนแล้ว', () => { upsert(ed); render(); api('money_save', { item: ed }).catch(() => {}); }); };
    d.querySelector('#mxTOk').onclick = async () => {
      const f = d.querySelector('#mxTF').value, t = d.querySelector('#mxTT').value, a = parseBaht(d.querySelector('#mxTA').value);
      if (f === t) { showStatus('เลือกกระเป๋าต้นทางกับปลายทางคนละอัน'); return; }
      if (!(a > 0)) { showStatus('ใส่ยอดที่โอน'); d.querySelector('#mxTA').focus(); return; }
      const it = { id: ed ? ed.id : uid(), type: 'tr', pay: f, cat: t, amount: String(a), date: d.querySelector('#mxTD').value || today(), note: d.querySelector('#mxTN').value.trim(), file: ed ? ed.file || null : null };
      upsert(it); d.close(); render();
      try { const r = await api('money_save', { item: it }); if (r && r.item) { upsert(r.item); render(); } toast(`⇄ ${f} → ${t} ${baht(a)}`); }
      catch (err) { showStatus('บันทึกไม่สำเร็จ: ' + err.message); }
    };
  });
};

/* ---------- 🗑 ถังขยะ (ในเครื่อง 30 วัน) ---------- */
const TK = 'trash', KEEP = 30 * 864e5;
const trash = () => LS.get(TK, []).filter(t => t && t.item && Date.now() - t.at < KEEP);
window.mxTrash = item => { const t = trash().filter(x => x.item.id !== item.id); t.unshift({ item, at: Date.now() }); LS.set(TK, t.slice(0, 100)); };
function openTrash() {
  const paint = d => {
    const t = trash();
    d.querySelector('#mxTrRows').innerHTML = t.length ? t.map((x, i) => `<div class="mx-trr"><span class="mx-wic" aria-hidden="true">${x.item.type === 'tr' ? '⇄' : icon(x.item.type, x.item.cat)}</span><span class="mx-wn"><b>${esc(x.item.type === 'tr' ? x.item.pay + ' → ' + x.item.cat : x.item.note || x.item.cat || 'รายการ')}</b><small>${fmtD(x.item.date)} · ลบเมื่อ ${new Date(x.at).toLocaleDateString('th-TH', { day: 'numeric', month: 'short' })} · เหลืออีก ${Math.max(1, Math.ceil((KEEP - (Date.now() - x.at)) / 864e5))} วัน</small></span><b class="mx-wb">${x.item.type === 'in' ? '+' : x.item.type === 'tr' ? '' : '−'}${baht(x.item.amount)}</b><button type="button" class="ghost mx-rs" data-r="${i}">กู้คืน</button></div>`).join('')
      : (window.MKScene ? MKScene.empty('search', 'ถังขยะว่าง', 'รายการที่ลบจะอยู่ที่นี่ 30 วัน กู้คืนได้') : '<p class="hint">ถังขยะว่าง</p>');
    const clr = d.querySelector('#mxTrClr'); if (clr) clr.hidden = !t.length;
  };
  dlg('mxTrDlg', `<form method="dialog"><h2 tabindex="-1" autofocus>🗑 ถังขยะ</h2><p class="hint">รายการที่ลบในเครื่องนี้ เก็บไว้ 30 วัน · กู้คืนแล้วสลิปกลับมาด้วย</p>
    <div id="mxTrRows" class="mx-trs"></div>
    <div class="dlg-actions"><button type="button" class="link-btn" id="mxTrClr">ล้างถังขยะ</button><span class="spacer"></span><button type="button" class="primary" id="mxTrX">ปิด</button></div></form>`, d => {
    paint(d);
    d.querySelector('#mxTrX').onclick = () => d.close();
    d.querySelector('#mxTrClr').onclick = async () => { if (!(await askOk('ล้างถังขยะ? รายการในนี้จะกู้คืนไม่ได้อีก', { ok: 'ล้าง', danger: true }))) return; LS.set(TK, []); paint(d); render(); };
    d.querySelector('#mxTrRows').addEventListener('click', async e => {
      const b = e.target.closest('[data-r]'); if (!b) return;
      const t = trash(), x = t[+b.dataset.r]; if (!x) return;
      b.disabled = true;
      upsert(x.item); render();
      try { const r = await api('money_save', { item: x.item }); if (r && r.item) upsert(r.item); LS.set(TK, trash().filter(y => y.item.id !== x.item.id)); paint(d); render(); toast('↩ กู้คืน ' + (x.item.note || 'รายการ') + ' แล้ว'); }
      catch (err) { b.disabled = false; showStatus('กู้คืนไม่สำเร็จ: ' + err.message); }
    });
  });
}

/* ---------- 📅 รายงานปี ---------- */
function openYear(y) {
  y = y || +today().slice(0, 4);
  const yr = String(y), py = String(y - 1);
  const inY = (x, yy) => String(x.date || '').slice(0, 4) === yy;
  const L = items.filter(x => inY(x, yr)), P = items.filter(x => inY(x, py));
  const tot = (l, t) => l.filter(x => x.type === t).reduce((a, x) => a + S(x.amount), 0);
  const I = tot(L, 'in'), O = tot(L, 'out'), pI = tot(P, 'in'), pO = tot(P, 'out');
  const months = Array.from({ length: 12 }, (_, i) => { const m = yr + '-' + String(i + 1).padStart(2, '0'); const ml = L.filter(x => String(x.date).slice(0, 7) === m); return { i, in: tot(ml, 'in'), out: tot(ml, 'out') }; });
  const max = Math.max(1, ...months.map(m => Math.max(m.in, m.out)));
  const byCat = (l) => { const o = {}; l.filter(x => x.type === 'out').forEach(x => { const g = catGroup('out', x.cat); o[g] = (o[g] || 0) + S(x.amount); }); return o; };
  const cc = byCat(L), pc = byCat(P);
  const top = Object.entries(cc).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const pct = (a, b) => !b ? '' : `<small class="${a > b ? 'up' : 'down'}">${a > b ? '▲' : '▼'} ${Math.abs(Math.round((a - b) / b * 100))}%</small>`;
  const MN = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
  const has = L.length > 0, nowY = +today().slice(0, 4);
  const used = months.filter(m => m.in || m.out).length || 1;
  dlg('mxYDlg', `<form method="dialog"><div class="mx-yh"><button type="button" class="mini" id="mxYP" aria-label="ปีก่อน">‹</button><h2 tabindex="-1" autofocus>📅 รายงานปี ${y + 543}</h2><button type="button" class="mini" id="mxYN" aria-label="ปีถัดไป"${y >= nowY ? ' disabled' : ''}>›</button></div>
    ${!has ? (window.MKScene ? MKScene.empty('money', 'ยังไม่มีรายการปีนี้', '') : '<p class="hint">ยังไม่มีรายการปีนี้</p>') : `
    <div class="mx-ysum"><div><span>รายรับ</span><b class="in">${baht(I / 100)}</b>${pct(I, pI)}</div><div><span>รายจ่าย</span><b class="out">${baht(O / 100)}</b>${pct(O, pO)}</div><div><span>เหลือ</span><b class="${I - O < 0 ? 'out' : ''}">${baht((I - O) / 100)}</b><small>${I ? 'เก็บได้ ' + Math.round((I - O) / I * 100) + '%' : ''}</small></div></div>
    <p class="hint">เฉลี่ยใช้เดือนละ ${baht(O / used / 100)}${pP(pO) ? ' · ปีก่อน ' + baht(pO / 100) : ''}</p>
    <div class="mx-ybars" role="img" aria-label="รายรับ รายจ่าย รายเดือน">${months.map(m => `<div class="mx-yb" title="${MN[m.i]}: รับ ${baht(m.in / 100)} · จ่าย ${baht(m.out / 100)}"><span class="i" style="height:${Math.round(m.in / max * 100)}%"></span><span class="o" style="height:${Math.round(m.out / max * 100)}%"></span><em>${MN[m.i].replace('.', '').slice(0, 2)}</em></div>`).join('')}</div>
    <div class="mx-ylg"><span><i class="i"></i>รายรับ</span><span><i class="o"></i>รายจ่าย</span></div>
    <h3 class="mx-yt">ใช้จ่ายมากสุด</h3>
    ${top.map(([k, v]) => `<div class="mx-ycat"><span>${icon('out', k)} ${esc(k)}</span><span class="mx-ybar"><i style="width:${Math.round(v / (top[0][1] || 1) * 100)}%"></i></span><b>${baht(v / 100)}</b>${pct(v, pc[k] || 0)}</div>`).join('')}`}
    <div class="dlg-actions"><span class="spacer"></span><button type="button" class="primary" id="mxYX">ปิด</button></div></form>`, d => {
    d.querySelector('#mxYX').onclick = () => d.close();
    d.querySelector('#mxYP').onclick = () => openYear(y - 1);
    const n = d.querySelector('#mxYN'); if (n) n.onclick = () => openYear(y + 1);
  });
  function pP(v) { return v > 0; }
}

/* ---------- 🗓 สรุปสัปดาห์ (ในแอป · จันทร์ถึงวันนี้ เทียบช่วงเดียวกันสัปดาห์ก่อน) ---------- */
function weekInfo() {
  const t = today(), d = new Date(t + 'T12:00:00'), k = (d.getDay() + 6) % 7;
  const from = addD(t, -k), pFrom = addD(from, -7), pTo = addD(t, -7);
  const L = items.filter(x => x.type === 'out' && x.date >= from && x.date <= t), P = items.filter(x => x.type === 'out' && x.date >= pFrom && x.date <= pTo);
  const O = L.reduce((a, x) => a + S(x.amount), 0), pO = P.reduce((a, x) => a + S(x.amount), 0);
  const c = {}; L.forEach(x => { const g = catGroup('out', x.cat); c[g] = (c[g] || 0) + S(x.amount); });
  const topC = Object.entries(c).sort((a, b) => b[1] - a[1])[0];
  // สัปดาห์ที่แล้วทั้งสัปดาห์ (ไว้โชว์วันจันทร์)
  const lw = items.filter(x => x.type === 'out' && x.date >= pFrom && x.date <= addD(from, -1));
  const lwO = lw.reduce((a, x) => a + S(x.amount), 0), lwc = {}; lw.forEach(x => { const g = catGroup('out', x.cat); lwc[g] = (lwc[g] || 0) + S(x.amount); });
  return { O, pO, n: L.length, topC, k, from, lwO, lwN: lw.length, lwTop: Object.entries(lwc).sort((a, b) => b[1] - a[1])[0] };
}
function weekCard() {
  const w = weekInfo();
  const c = document.createElement('section'); c.className = 's-card mx-week';
  const diff = w.pO ? Math.round((w.O - w.pO) / w.pO * 100) : null;
  c.innerHTML = `<h3>🗓 สัปดาห์นี้ <small>${fmtD(w.from)} – วันนี้</small></h3>
    <p class="mx-wk"><b>${baht(w.O / 100)}</b> <span>${w.n} รายการ</span>${diff == null ? '' : ` <small class="${diff > 0 ? 'up' : 'down'}">${diff > 0 ? '▲' : '▼'} ${Math.abs(diff)}% จากช่วงเดียวกันสัปดาห์ก่อน</small>`}</p>
    ${w.topC ? `<p class="hint">ใช้กับ ${icon('out', w.topC[0])} ${esc(w.topC[0])} มากสุด ${baht(w.topC[1] / 100)}</p>` : ''}`;
  return c;
}
/* วันจันทร์–อังคาร: แถบสรุปสัปดาห์ที่แล้วบนหน้ารายการ (ปิดได้ สัปดาห์ละครั้ง) */
function weekBanner() {
  const w = weekInfo(), key = 'wkSeen';
  let el = document.getElementById('mxWkBan');
  if (w.k > 1 || !w.lwN || LS.get(key, '') === w.from || view !== 'list') { if (el) el.remove(); return; }
  const list = document.getElementById('vList'); if (!list) return;
  if (!el) { el = document.createElement('div'); el.id = 'mxWkBan'; el.className = 's-card mx-wkban'; el.setAttribute('role', 'status'); list.before(el); }
  el.innerHTML = `<span>🗓 สัปดาห์ที่แล้วใช้ไป <b>${baht(w.lwO / 100)}</b> · ${w.lwN} รายการ${w.lwTop ? ` · มากสุด ${esc(w.lwTop[0])}` : ''}</span><button type="button" class="link-btn" aria-label="ปิดสรุปสัปดาห์">ปิด</button>`;
  el.querySelector('button').onclick = () => { LS.set(key, w.from); el.remove(); };
}

/* 🍱 แยกค่าอาหารเป็นมื้อ ตามเวลาที่จด (เฉพาะรายการที่จดวันเดียวกับวันที่ของรายการ · จดย้อนหลัง = ไม่รู้มื้อ ไม่นับ) */
const MEALS = [['เช้า', '🌅', 5, 11], ['กลางวัน', '☀️', 11, 15], ['เย็น', '🌆', 15, 21], ['ดึก', '🌙', 21, 29]];
function mealOf(x) {
  const c = String(x.created || '');
  let d, h;
  if (/Z$|[+-]\d\d:?\d\d$/.test(c)) { const t = new Date(c); if (isNaN(t)) return -1; d = ymd(t); h = t.getHours(); }
  else { const m = c.match(/^(\d{4}-\d\d-\d\d)[T ](\d\d):/); if (!m) return -1; d = m[1]; h = +m[2]; }
  if (d !== String(x.date || '').slice(0, 10)) return -1;
  if (h < 5) h += 24;
  return MEALS.findIndex(m => h >= m[2] && h < m[3]);
}
function mealCard() {
  const food = items.filter(x => x.type === 'out' && inMonth(x, month) && catGroup('out', x.cat) === 'อาหาร');
  const sum = MEALS.map(() => ({ s: 0, n: 0 }));
  let known = 0;
  food.forEach(x => { const i = mealOf(x); if (i < 0) return; const a = Math.round(Number(x.amount) * 100) || 0; sum[i].s += a; sum[i].n++; known += a; });
  if (!known || sum.filter(x => x.n).length < 2) return null;   // ข้อมูลน้อยเกิน = ไม่ขึ้น
  const max = Math.max(...sum.map(x => x.s)), all = food.reduce((t, x) => t + (Math.round(Number(x.amount) * 100) || 0), 0);
  const c = document.createElement('section'); c.className = 's-card mx-meal';
  c.innerHTML = `<h3>🍱 ค่าอาหารแยกมื้อ</h3>` + MEALS.map((m, i) => `<div class="mx-ml"><span>${m[1]} ${m[0]}</span><i><b style="width:${max ? Math.round(sum[i].s / max * 100) : 0}%"></b></i><em>${baht(sum[i].s / 100)}<small>${sum[i].n} ครั้ง${sum[i].n ? ' · เฉลี่ย ' + baht(Math.round(sum[i].s / sum[i].n) / 100) : ''}</small></em></div>`).join('')
    + (known < all ? `<p class="hint">นับจากรายการที่จดวันเดียวกับวันที่กิน ${baht(known / 100)} จาก ${baht(all / 100)} · จดย้อนหลังไม่รู้มื้อ</p>` : '');
  return c;
}

/* ---------- วาดเพิ่มหลัง render() ---------- */
window.mxPaint = function (v) {
  paintJodWallets();
  weekBanner();
  if (v !== 'chart') return;
  const box = document.getElementById('vChart'); if (!box) return;
  box.querySelectorAll('.mx-wal, .mx-week, .mx-tools, .mx-meal').forEach(e => e.remove());
  const tools = document.createElement('div'); tools.className = 'mx-tools';
  const n = trash().length;
  tools.innerHTML = `<button type="button" class="ghost" data-mx="year">📅 รายงานปี</button><button type="button" class="ghost" data-mx="trash">🗑 ถังขยะ${n ? ' (' + n + ')' : ''}</button>`;
  /* 📊 v219 กราฟ/งบขึ้นก่อน เครื่องมือไปล่างสุด: สัปดาห์นี้ → (งบ กราฟหมวด …) → มื้ออาหาร → กระเป๋า → ปุ่มเครื่องมือ */
  const wc = walletCard(), hasW = W().length;
  if (hasW) box.prepend(wc);
  if (month === today().slice(0, 7)) box.prepend(weekCard());
  const mc = mealCard(); if (mc) box.append(mc);
  if (!hasW) box.append(wc);
  const mo = box.querySelector('.mo-tools'); if (mo) box.append(mo);
  box.append(tools);
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-mx]'); if (!b) return;
  const k = b.dataset.mx;
  if (k === 'wset') openWallets(); else if (k === 'tr') mxTransfer(); else if (k === 'trash') openTrash(); else if (k === 'year') openYear(+String(month || today()).slice(0, 4));
});
try { render(); } catch (e) {}
})();
