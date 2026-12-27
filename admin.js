/* แมวกวัก — 🛡 หน้าผู้ดูแล (เจ้าของเท่านั้น: ต้องมี key ของเครื่องนี้) · หลังบ้าน money_admin / money_admin_set (Admin.gs) */
(() => {
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cfg = (() => { try { return JSON.parse(localStorage.getItem('cfg') || '{}'); } catch (e) { return {}; } })();
async function api(action, body) {
  const r = await fetch(window.JK_MONEY_API, { method: 'POST', body: JSON.stringify(Object.assign({ action, key: cfg.key }, body || {})), redirect: 'follow' });
  const d = await r.json();
  if (!d.ok) throw new Error(d.error || 'ทำรายการไม่สำเร็จ');
  return d;
}
const n = v => Number(v || 0).toLocaleString('th-TH');
const baht = s => '฿' + (Number(s || 0) / 100).toLocaleString('th-TH', { maximumFractionDigits: 2 });
const gb = b => b >= 1e9 ? (b / 1e9).toFixed(1) + ' GB' : Math.round(b / 1e6) + ' MB';
const thd = d => { try { return new Date(String(d).slice(0, 10) + 'T00:00:00').toLocaleDateString('th-TH', { day: 'numeric', month: 'short' }); } catch (e) { return d; } };
const ago = s => { if (!s) return 'ยังไม่เคย'; const t = new Date(String(s).replace(' ', 'T')); if (isNaN(t)) return esc(s); const m = Math.round((Date.now() - t) / 6e4); return m < 1 ? 'เมื่อกี้' : m < 60 ? m + ' นาทีที่แล้ว' : m < 1440 ? Math.round(m / 60) + ' ชม.ที่แล้ว' : Math.round(m / 1440) + ' วันที่แล้ว'; };
function bar(label, used, limit, txt, note) {
  const p = limit ? Math.min(100, Math.round(used / limit * 100)) : 0, cls = p >= 95 ? 'bad' : p >= 80 ? 'warn' : '';
  return `<div class="st-row"><div class="st-top"><span>${label}</span><b class="${cls}">${txt}</b></div>${limit ? `<div class="st-bar ${cls}"><i style="width:${p}%"></i></div>` : ''}${note ? `<p class="st-mute">${note}</p>` : ''}</div>`;
}
const kpi = (v, l, sub) => `<div class="ad-k"><b>${v}</b><span>${l}</span>${sub ? `<small>${sub}</small>` : ''}</div>`;
const row = (l, v, cls) => `<div class="st-row"><div class="st-top"><span>${l}</span><b class="${cls || ''}">${v}</b></div></div>`;

function userRow(u) {
  const lim = u.lim == null ? set0().aiDay : u.lim;
  const tags = [u.app ? 'แอป ' + u.app + ' เครื่อง' : '', u.web ? 'เว็บ' : ''].filter(Boolean).join(' · ') || 'ยังไม่เคยเปิด';
  const opts = [['', 'ค่ากลาง (' + set0().aiDay + ')'], ...[0, 5, 10, 20, 30, 50].map(n => [String(n), n ? n + ' รูป/วัน' : 'ปิด AI'])];
  return `<details class="ad-u${u.off ? ' off' : ''}" data-uid="${esc(u.uid)}"><summary><span class="ad-un">${esc(u.name)}${u.off ? ' <em>ระงับ</em>' : ''}</span><small>${u.last ? thd(u.last) : '-'}</small><small class="ad-ua${u.ai && u.ai >= lim ? ' bad' : ''}">AI ${n(u.ai)}/${lim}</small></summary>
    <p class="st-mute">${tags}</p>
    <label class="ad-f">AI อ่านใบเสร็จต่อวัน <select data-u="lim">${opts.map(([v, l]) => `<option value="${v}"${(u.lim == null ? '' : String(u.lim)) === v ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
    <div class="ad-f" style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">🎁 เติมของ <select data-g="k"><option value="t">ตั๋วสุ่ม</option><option value="pt">แต้ม</option><option value="g_e">ใบการันตี Epic</option><option value="g_l">ใบการันตี Legend</option></select><input data-g="n" type="number" min="1" max="50" value="1" inputmode="numeric" style="width:64px" aria-label="จำนวน"><input data-g="why" placeholder="เหตุผล เช่น ช่วยทดสอบ" style="flex:1;min-width:120px" aria-label="เหตุผล"><button type="button" class="mini" data-g="go">เติม</button></div>
    <div class="ad-btns"><button type="button" class="mini" data-u="logout"${u.app ? '' : ' disabled'}>ออกจากระบบทุกเครื่อง</button><button type="button" class="mini${u.off ? '' : ' danger'}" data-u="off">${u.off ? 'เลิกระงับ' : 'ระงับการใช้แอป'}</button></div>
  </details>`;
}
/** 🎁 ประวัติเติมของ + เพดานกันเฟ้อ (หลังบ้าน GACHA_GRANT_CAP) */
function grantLog() {
  const g = (D && D.grants) || [], cap = (D && D.grantCap) || {}, nm = {};
  ((D && D.users && D.users.list) || []).forEach(u => { nm[u.uid] = u.name; });
  const lb = { t: 'ตั๋ว', pt: 'แต้ม', g_e: 'การันตี Epic', g_l: 'การันตี Legend' };
  const capTxt = Object.keys(cap).map(k => `${lb[k]} ≤ ${cap[k][0]}/${cap[k][1]} วัน`).join(' · ');
  return `<p class="st-mute" style="margin-top:10px">🎁 เพดานเติมต่อคน (กันเฟ้อ): ${capTxt || '-'}</p>` + (g.length ? `<div class="st-mute">${g.map(x => `${thd(x.d)} · ${esc(nm[x.uid] || x.uid.slice(0, 6))} · ${Object.keys(lb).filter(k => x[k]).map(k => lb[k] + ' ' + x[k]).join(', ')} · ${esc(x.why)}`).join('<br>')}</div>` : '');
}
function aiChart(days, rpd) {
  if (!days.length) return '';
  const mx = Math.max(rpd || 0, ...days.map(x => x.n), 1);
  return `<div class="ad-chart" role="img" aria-label="จำนวนครั้งที่ใช้ AI รายวัน">${days.map(x => `<div class="ad-col" title="${thd(x.d)}: ${n(x.n)} ครั้ง"><b>${x.n ? n(x.n) : ''}</b><i style="height:${Math.max(2, Math.round(x.n / mx * 90))}px"${x.n >= rpd * 0.8 ? ' class="warn"' : ''}></i><small>${Number(String(x.d).slice(8))}</small></div>`).join('')}</div>
    <p class="st-mute">ใช้ AI ย้อนหลัง ${days.length} วัน (ครั้ง/วัน) · ความสูงเทียบกับโควตา ${n(rpd)}</p>`;
}
const numOf = (s, nm) => { const v = String($(s).value).trim(); if (!v || !(Number(v) >= 0)) { $(s).focus(); throw new Error('ใส่ตัวเลข: ' + nm); } return Number(v); };   // ช่องว่าง ≠ 0 (เดิมปิด AI ทุกคนเงียบๆ)
const set0 = () => (D && D.settings) || { aiDay: 30 };
async function userSet(uid, patch, el) {
  if (patch.off && !(await askOk('ระงับคนนี้? เขาจะใช้แอปและ AI ไม่ได้ และถูกออกจากระบบทุกเครื่อง (หารในกลุ่ม LINE ยังใช้ได้)'))) return;
  if (patch.logout && !(await askOk('ให้คนนี้ออกจากระบบทุกเครื่อง? ต้องล็อกอินด้วย LINE ใหม่'))) return;
  el && (el.disabled = true);
  try { D = await api('money_admin_set', { user: Object.assign({ uid }, patch) }); draw(); const d = document.querySelector(`.ad-u[data-uid="${uid}"]`); if (d) d.open = true; }
  catch (e) { uiAlert(e.message); el && (el.disabled = false); }
}
/** 💬 แจ้งปัญหา / เสนอแนะ (แท็บ Feedback) */
const FB_ST = { new: 'ใหม่', doing: 'จะแก้', done: 'แก้แล้ว', skip: 'ไม่แก้' }, FB_STI = { new: 'ใหม่', doing: 'อนุมัติ · เข้าชิง', done: 'ได้รางวัลแล้ว', skip: 'ไม่ทำ' }, FB_SRC = { app: 'แอป', web: 'เว็บหาร', owner: 'คุณ' };
/** ปุ่มตามขั้น: ปัญหา = จะแก้/ไม่แก้ → แก้แล้ว (+การ์ด) · ไอเดีย = อนุมัติ (+การ์ดเข้าชิง)/ไม่ทำ → ทำแล้ว (+การ์ดเหมียวเบล) */
function fbBtns(x) {
  const b = (fs, t, tell, pri) => `<button type="button" class="mini${pri ? ' pri' : ''}" data-fs="${fs}"${tell ? ' data-tell="1"' : ''}>${t}</button>`;
  const idea = x.kind === 'idea', T = x.canTell;
  if (x.status === 'new' || x.status === 'skip') return idea
    ? (T ? b('doing', '✅ อนุมัติ · ส่งการ์ด + ตั๋ว 2 ใบ', 1, 1) : '') + b('doing', T ? 'อนุมัติ · ไม่ส่งการ์ด' : 'อนุมัติ') + (x.status === 'new' ? b('skip', 'ไม่ทำ') : '')
    : b('doing', '🛠 จะแก้', 0, 1) + (x.status === 'new' ? b('skip', 'ไม่แก้') : '');
  if (x.status === 'doing') return (T ? b('done', idea ? '🏅 ทำแล้ว · ส่งการ์ดแจ้งข่าว' : '✅ แก้แล้ว · ส่งการ์ด + ตั๋ว 1 ใบ', 1, 1) : '') + b('done', T ? (idea ? 'ทำแล้ว · ไม่ส่งการ์ด' : 'แก้แล้ว · ไม่ส่งการ์ด') : (idea ? 'ทำแล้ว' : 'แก้แล้ว')) + b('skip', idea ? 'ไม่ทำแล้ว' : 'ไม่แก้แล้ว');
  if (x.status === 'done' && T && !x.told) return b('done', idea ? '🏅 ส่งการ์ดเหมียวเบลตอนนี้' : '✅ ส่งการ์ดบอกเขาตอนนี้', 1, 1);
  return '';
}
let FB_SORT = 'ai';
function fbSec() {
  const L = (D && D.feedback) || [], open = L.filter(x => x.status === 'new' || x.status === 'doing');
  const item = x => `<details class="ad-u fb-i" data-fb="${esc(x.id)}"${x.status === 'new' ? ' open' : ''}><summary><span class="ad-un">${x.kind === 'idea' ? '💡' : '🐞'} ${esc(x.name || 'ไม่มีชื่อ')} <em class="fb-st fb-${esc(x.status)}">${(x.kind === 'idea' ? FB_STI : FB_ST)[x.status] || esc(x.status)}</em></span><small>${thd(x.at)}</small></summary>
    <p style="white-space:pre-wrap;margin:6px 0">${esc(x.text)}</p>
    ${x.ai ? `<div class="fb-ai"><div class="fb-ai-h"><b class="fb-v v-${esc(x.ai.verdict)}">🤖 ${esc(x.ai.verdict)}</b><span>${'★'.repeat(x.ai.worth || 0)}${'☆'.repeat(5 - (x.ai.worth || 0))}</span><small>${esc(x.ai.type)} · รุนแรง${esc(x.ai.severity)} · งาน${esc(x.ai.effort)}</small></div><p><b>${esc(x.ai.summary)}</b></p><p class="st-mute">${esc(x.ai.why)}</p>${x.ai.next ? `<p class="st-mute">➡️ ${esc(x.ai.next)}</p>` : ''}${x.ai.dup ? `<p class="st-mute">🔁 ซ้ำกับ ${esc(x.ai.dup)}</p>` : ''}</div>` : ''}
    <p class="st-mute">${esc(x.id)} · ${FB_SRC[x.src] || esc(x.src)} · ${esc(x.page || '-')} · ${esc(x.cv || '-')} · ${esc(x.ua || '')}${x.bill ? ' · บิล ' + esc(x.bill) : ''}</p>
    ${x.errs && x.errs.length ? `<p class="st-mute">ข้อผิดพลาดล่าสุด: ${x.errs.map(esc).join(' | ')}</p>` : ''}
    ${x.img ? `<p><a href="${esc(x.img)}" target="_blank" rel="noopener">📎 ดูภาพที่แนบ</a></p>` : ''}
    <label class="ad-f">บันทึกของคุณ <input data-fb-note value="${esc(x.note || '')}" maxlength="500" placeholder="เช่น แก้ใน v186"></label>
    <div class="ad-btns">${fbBtns(x)}<button type="button" class="mini" data-fs="">บันทึกโน้ต</button></div>
    ${(() => { const o = L.filter(y => y.id !== x.id && (y.kind === 'idea') === (x.kind === 'idea') && !y.dup); return o.length ? `<div class="ad-btns"><select data-fb-dup aria-label="เรื่องต้นทาง"><option value="">${x.dup ? '— เลิกผูกเรื่องซ้ำ —' : '🔁 ซ้ำกับเรื่อง…'}</option>${o.map(y => `<option value="${esc(y.id)}"${y.id === x.dup ? ' selected' : ''}>${esc(y.id)} · ${esc(y.text.slice(0, 40))}</option>`).join('')}</select><button type="button" class="mini" data-fbdup="">ตั้งเรื่องซ้ำ</button></div><p class="st-mute">เรื่องซ้ำที่แจ้งก่อนต้นทางเสร็จ = ได้รางวัลและการ์ดเหมือนต้นทาง · แจ้งหลังต้นทางเสร็จแล้ว = ไม่ทำ</p>` : ''; })()}
    ${x.dup ? `<p class="st-mute">🔁 ซ้ำกับ ${esc(x.dup)}</p>` : ''}${x.told || x.rw || x.nom ? `<p class="st-mute">${[x.nom ? '📜 ส่งการ์ดเข้าชิงแล้ว' : '', x.rw ? '🎁 ให้รางวัลภารกิจแล้ว' : '', x.told ? '✓ ส่งการ์ดแก้แล้ว/รางวัลแล้ว' : ''].filter(Boolean).join(' · ')}</p>` : ''}
  </details>`;
  return `<section class="ad-sec" id="fb"><h2>💬 แจ้งปัญหา / เสนอแนะ</h2>
    <p class="st-mute">${open.length ? 'รอดู ' + open.length + ' เรื่อง' : 'ไม่มีเรื่องค้าง'} · สรุปส่งทาง LINE วันละครั้งตอน 20:00 (วันไหนไม่มีเรื่องจะไม่ส่ง) · กด "แก้แล้ว" = คนแจ้งได้รางวัลภารกิจ (ตั๋วสุ่ม/ฉายา) อัตโนมัติ เรื่องละครั้ง · ไม่ทำ = ไม่ได้</p>
    ${D.fbAi && D.fbAi.text ? `<div class="fb-sum"><b>🤖 AI สรุปเรื่องที่ค้าง</b><p>${esc(D.fbAi.text)}</p><small class="st-mute">คัดล่าสุด ${ago(D.fbAi.at)}</small></div>` : ''}
    <div class="ad-btns"><button type="button" class="mini pri" data-fbai="">🤖 ให้ AI คัดเรื่องใหม่</button><button type="button" class="mini" data-fbai="all">คัดใหม่ทั้งหมด</button>
      <button type="button" class="mini" data-fbsort="${FB_SORT === 'ai' ? 'new' : 'ai'}">เรียง: ${FB_SORT === 'ai' ? 'AI แนะนำก่อน' : 'ใหม่สุดก่อน'}</button></div><p class="st-mute" id="fbMsg"></p>
    ${L.length ? `<div class="ad-users">${(FB_SORT === 'ai' ? L.slice().sort((a, b) => ((b.status === 'new' || b.status === 'doing') - (a.status === 'new' || a.status === 'doing')) || ((b.ai ? b.ai.worth : 0) - (a.ai ? a.ai.worth : 0))) : L).map(item).join('')}</div>` : '<p class="st-mute">ยังไม่มีใครแจ้ง</p>'}
  </section>`;
}
let D = null;
/* 📨 กลุ่ม LINE: ใครใช้ กลุ่มไหนกินโควตา · ปิดส่งเองรายกลุ่ม */
const PK = { nag: 'ทวงในกลุ่ม', podium: 'การ์ดจ่ายครบ', rec: 'บิลประจำในกลุ่ม', slip: 'ผลสลิป', year: 'สรุปปี', group: 'อื่นๆ ในกลุ่ม', friend: 'แจ้งเตือนเพื่อน', feedback: 'การ์ดแจ้งปัญหา', owner: 'ถึงคุณ', user: 'ถึงผู้ใช้อื่น' };
function grpSec() {
  const P = D.push, G = D.groups || [];
  if (!P) return '';
  const ks = Object.keys(P.k || {}).sort((a, b) => P.k[b] - P.k[a]);
  const gRow = g => `<details class="ad-u gq${g.on ? '' : ' off'}" data-gid="${esc(g.gid)}"><summary><span><b>${esc(g.name)}</b> <small>${n(g.n)} คน${g.on ? '' : ' · ปิดหาร'}</small></span><small>${n(g.msgs)} ข้อความ</small></summary>
    <div class="ad-li"><span>บิลเดือนนี้ / ยังเปิด</span><small>${n(g.month)} / ${n(g.open)}</small></div>
    <div class="ad-li"><span>บิลประจำในกลุ่ม</span><small>${n(g.recs)}</small></div>
    <div class="ad-li"><span>ส่งเองเดือนนี้</span><small>${n(g.pushes)} ครั้ง = ${n(g.msgs)} ข้อความ</small></div>
    <div class="ad-li"><span>รอตอบกลับในกลุ่ม</span><small>${n(g.pend)} ข้อความ</small></div>
    <div class="ad-li"><span>บิลล่าสุด</span><small>${g.last ? thd(g.last) : '-'}</small></div>
    <label class="ad-f ad-chk"><input type="checkbox" data-gpush ${g.push ? 'checked' : ''}> ส่งเข้ากลุ่มเองได้ (ปิด = รอตอบกลับตอนมีคนพิมพ์ในกลุ่ม ไม่กินโควตา)</label></details>`;
  return `<section class="ad-sec" id="grp"><h2>กลุ่ม LINE และโควตาข้อความ</h2>
    <div class="ad-kpis">${kpi(n(P.t), 'ข้อความเดือนนี้', 'คาดสิ้นเดือน ~' + n(P.fc))}${kpi(n(G.filter(g => g.on).length), 'กลุ่มเปิดหาร', 'ทั้งหมด ' + n(G.length))}${kpi(n(G.filter(g => g.on && g.n > P.big).length), 'กลุ่มใหญ่', 'เกิน ' + P.big + ' คน = ไม่ส่งเอง')}${P.prevYm ? kpi(n(P.prevT), 'เดือนก่อน', esc(P.prevYm)) : ''}</div>
    ${ks.length ? `<details class="ad-more" open><summary>ใช้ไปกับอะไร (เดือนนี้)</summary>${ks.map(k => `<div class="ad-li"><span>${esc(PK[k] || k)}</span><small>${n(P.k[k])}</small></div>`).join('')}</details>` : '<p class="st-mute">เดือนนี้ยังไม่ได้ส่งข้อความเอง</p>'}
    ${G.length ? `<p class="st-mute">เรียงตามข้อความที่ใช้ · ส่งเข้ากลุ่ม 1 ครั้งนับตามจำนวนคนในกลุ่ม · ตอบกลับในแชทไม่นับ</p><div class="ad-users">${G.map(gRow).join('')}</div>` : '<p class="st-mute">ยังไม่มีกลุ่ม</p>'}
    <label class="ad-f">กลุ่มที่มีคนเกินเท่านี้ ไม่ส่งเข้ากลุ่มเอง (รอตอบกลับ) <input id="sBig" type="number" min="2" max="500" inputmode="numeric" value="${P.big}"></label>
    <label class="ad-f">กลุ่มเล็กส่งเองได้ไม่เกิน (ครั้ง/กลุ่ม/วัน · 0 = ไม่ส่งเองเลย) <input id="sPd" type="number" min="0" max="20" inputmode="numeric" value="${P.perDay}"></label>
    <div class="ad-btns"><button type="button" class="mini pri" id="sGrp">บันทึก</button></div></section>`;
}
/* 🧩 วันเทศกาลจันทรคติ (เกมจับคู่ธีมพิเศษ + ชุดลูกค้าเกมทอนเงิน) · หลังบ้าน adminSet_ pairLunar · ว่าง = ใช้ค่าในโค้ด */
const LUNAR_K = [['cny', '🧧 ตรุษจีน', 'ช่วง 3 วันก่อน ถึง 7 วันหลัง'], ['moon', '🌕 ไหว้พระจันทร์', 'ช่วง 5 วันก่อน ถึง 2 วันหลัง'], ['krathong', '🪷 ลอยกระทง', 'ช่วง 4 วันก่อน ถึง 1 วันหลัง']];
const FEST_TH = { valentine: 'วาเลนไทน์', songkran: 'สงกรานต์', labour: 'วันแรงงาน', pride: 'เดือนไพรด์', catday: 'วันแมวสากล', halloween: 'ฮาโลวีน', xmas: 'คริสต์มาส–ปีใหม่', cny: 'ตรุษจีน', moon: 'ไหว้พระจันทร์', krathong: 'ลอยกระทง' };
function lunarSec() {
  const L = D.pairLunar; if (!L) return '';
  const y0 = new Date().getFullYear(), ys = [y0, y0 + 1], f = D.pairFest;
  return `<section class="ad-sec" id="lunar"><h2>วันเทศกาลจันทรคติ (เกม)</h2>
    <p class="st-mute">ใช้กับธีมพิเศษเกมจับคู่ (แต้ม ×2) และชุดลูกค้าเกมทอนเงิน · วันที่เป็นวันจริงของเทศกาล ระบบนับช่วงก่อน/หลังให้เอง · ว่าง = ไม่มีเทศกาลนั้นในปีนั้น (หรือใช้ค่าในโค้ด)</p>
    <div class="ad-li"><span>วันนี้</span><small>${f ? esc(FEST_TH[f.k] || f.k) + (f.day ? ' · วันจริง' : ' · อยู่ในช่วงเทศกาล') : 'ไม่ใช่ช่วงเทศกาล'}</small></div>
    ${ys.map(y => `<h3 class="ad-h3">ปี ${y + 543}</h3>${LUNAR_K.map(([k, nm, win]) => `<label class="ad-f">${nm} <small class="st-mute">${win}</small><input type="date" data-ly="${y}" data-lk="${k}" min="${y}-01-01" max="${y}-12-31" value="${esc(((L[y] || {})[k]) || '')}"></label>`).join('')}`).join('')}
    <div class="ad-btns"><button type="button" class="mini pri" id="sLunar">บันทึกวันเทศกาล</button></div></section>`;
}
async function load() {
  $('#adSub').textContent = 'เห็นเฉพาะคุณ · กำลังโหลด…';
  try { D = await api('money_admin'); draw(); }
  catch (e) { $('#ad').innerHTML = `<section class="ad-sec"><p class="st-mute">โหลดไม่ได้: ${esc(e.message)}</p></section>`; $('#adSub').textContent = 'เห็นเฉพาะคุณ'; }
}
function draw() {
  const S = D.status || {}, U = D.users || {}, A = D.ai || {}, F = D.friends, B = D.bills, G = S.groups || {}, q = (S.line || {}).quota, h = (S.ai || {}).health || {}, set = D.settings || {};
  $('#adSub').textContent = 'เห็นเฉพาะคุณ · หลังบ้านเวอร์ชัน ' + window.hubVer(S.ver) + ' · ข้อมูล ' + String(S.now || '').replace('T', ' ').slice(11, 16);
  const tickBad = !S.lastTick || Date.now() - new Date(String(S.lastTick).replace(' ', 'T')) > 3600e3;
  const aiP = A.rpd ? Math.round(A.callsToday / A.rpd * 100) : 0;
  $('#ad').innerHTML = `${fbSec()}${grpSec()}${lunarSec()}
  <section class="ad-sec"><h2>ผู้ใช้</h2>
    <div class="ad-kpis">${kpi(n(U.total), 'ทั้งหมด', 'เคยเปิดเว็บหรือแอป')}${kpi(n(U.today), 'วันนี้')}${kpi(n(U.d7), '7 วัน')}${kpi(n(U.d30), '30 วัน')}</div>
    ${(U.list || []).length ? `<p class="st-mute">แตะชื่อเพื่อตั้ง AI รายคน ระงับ หรือให้ออกจากระบบ</p><div class="ad-users">${U.list.map(userRow).join('')}</div>${grantLog()}` : '<p class="st-mute">ยังไม่มีเพื่อนเข้าใช้ ตัวเลขจะขึ้นเมื่อมีคนเปิดเว็บหรือแอป</p>'}
  </section>
  <section class="ad-sec"><h2>โควตา</h2>
    ${q ? bar('ข้อความ LINE เดือนนี้', q.used, q.limit, q.limit ? n(q.used) + ' / ' + n(q.limit) : n(q.used) + ' (ไม่จำกัด)', 'การ์ดทวง รางวัล แจ้งเตือนเพื่อน นับตามจำนวนคนที่ได้รับ · ข้อความตอบกลับไม่นับ') : row('ข้อความ LINE', 'ดูไม่ได้', 'bad')}
    ${bar('AI วันนี้ (Gemini)', A.callsToday, A.rpd, n(A.callsToday) + ' / ' + n(A.rpd) + ' ครั้ง', 'โควตารีเซ็ต 15:00 ทุกวัน · ใบเสร็จในหน้าหาร 1 รูป = 3 ครั้ง · สลิป 1 ถึง 2 ครั้ง' + (A.q429 ? ' · <b class="bad">โดนปฏิเสธเพราะโควตา ' + A.q429 + ' ครั้ง</b>' : ''))}
    ${S.drive ? bar('พื้นที่ Google Drive', S.drive.used, S.drive.limit, gb(S.drive.used) + (S.drive.limit ? ' / ' + gb(S.drive.limit) : '')) : ''}
    ${S.cells ? bar('ขนาดชีตข้อมูล', S.cells, 1e7, n(S.cells) + ' / 10 ล้านช่อง') : ''}
    ${S.props != null ? bar('ที่เก็บตั้งค่า (Script Properties)', S.props, 500000, n(S.props) + ' / 500,000') : ''}
    ${S.groupsCfg != null ? bar('ตั้งค่ากลุ่ม LINE', S.groupsCfg, 9000, n(S.groupsCfg) + ' / 9,000') : ''}
  </section>
  <section class="ad-sec"><h2>AI อ่านใบเสร็จ</h2>
    ${row('key ที่ระบบใช้', A.key4 ? 'ลงท้าย …' + esc(A.key4) : '<span class="bad">ยังไม่ได้ตั้ง</span>')}
    ${row('รุ่นที่ใช้ตอนนี้', esc(h.use || (S.ai || {}).model || '-') + (h.switched ? ' (สลับไปรุ่นสำรอง)' : ''))}
    ${row('วันนี้', 'สำเร็จ ' + n(h.ok) + ' · ไม่ตอบ ' + n(h.fail), h.fail >= 3 ? 'bad' : '')}
    ${aiChart(A.days || [], A.rpd)}
    ${row('เพื่อนอ่านได้คนละ', set.aiDay ? set.aiDay + ' รูป/วัน' : '<span class="bad">ปิดอยู่</span>')}
    ${(A.people || []).length ? `<details class="ad-more" open><summary>ใช้ AI วันนี้ (รายคน)</summary>${A.people.map(p => `<div class="ad-li"><span>${esc(p.name)}</span><small>${n(p.n)} รูป</small></div>`).join('')}</details>` : '<p class="st-mute">วันนี้ยังไม่มีใครใช้ AI</p>'}
    <p class="st-mute">ดูโควตาจริงที่ AI Studio → Rate Limit แล้วเทียบ 4 ตัวท้ายของ key ให้ตรงกับโปรเจกต์</p>
  </section>
  <section class="ad-sec"><h2>การใช้งาน</h2>
    <div class="ad-kpis">
      ${F ? kpi(n(F.pairs), 'คู่เพื่อน', n(F.people) + ' คนมีเพื่อน') : ''}
      ${F ? kpi(n(F.open), 'ยืม-คืนค้าง', baht(F.openS) + (F.wait ? ' · รอยืนยัน ' + F.wait : '')) : ''}
      ${B ? kpi(n(B.month), 'บิลเดือนนี้', baht(B.monthS)) : ''}
      ${B ? kpi(n(B.waitPeople), 'คนยังไม่จ่าย', 'ในบิลเดือนนี้') : ''}
      ${kpi(n(G.on), 'กลุ่มเปิดหาร', 'บิลเปิด ' + n(G.open))}
      ${kpi(n(G.pools), 'กองกลางเปิด', 'บิลประจำ ' + n(G.recs))}
    </div>
  </section>
  <section class="ad-sec"><h2>รอบทำงาน</h2>
    ${row('รอบเตือน (ทุก 15 นาที)', ago(S.lastTick), tickBad ? 'bad' : '')}
    ${row('ตัวตั้งเวลา', esc((S.triggers || []).join(', ') || 'ไม่มี'), (S.triggers || []).length ? '' : 'bad')}
    ${row('สำรองชีตล่าสุด', esc(S.backup || 'ยังไม่เคย'))}
    ${row('ทดสอบกู้ล่าสุด', S.backupCheck ? thd(S.backupCheck.at) + ' · ' + (S.backupCheck.ok ? '✅ อ่านได้ครบ' : '<span class="bad">⚠️ มีปัญหา</span>') : 'ยังไม่เคย')}
    ${row('เมนูด้านล่างแชท OA', set.richMenu ? 'ตั้งแล้ว ' + thd(set.richMenu.at) : 'ยังไม่ได้ตั้ง', set.richMenu ? '' : 'warn')}
    <div class="ad-btns"><button type="button" class="mini" data-do="backup_now">💾 สำรองตอนนี้</button><button type="button" class="mini" data-do="backup_check">🧪 ทดสอบกู้</button><button type="button" class="mini" data-do="money_richmenu">📱 ตั้งเมนูแชทใหม่</button></div>
    <p class="st-mute" id="adMsg"></p>
  </section>
  <section class="ad-sec"><h2>ตั้งค่า</h2>
    <label class="ad-f">เพื่อนใช้ AI อ่านใบเสร็จได้คนละ (รูป/วัน, 0 = ปิด) <input id="sDay" type="number" min="0" max="100" inputmode="numeric" value="${set.aiDay ?? ''}"></label>
    <label class="ad-f">โควตา AI ต่อวันของโปรเจกต์ (ดูจาก AI Studio) <input id="sRpd" type="number" min="1" inputmode="numeric" value="${set.aiRpd ?? ''}"></label>
    <label class="ad-f">กันโควตา AI ไว้ให้คุณ (ครั้ง/วัน · ผู้ใช้อื่นใช้ได้ไม่เกินโควตา − ส่วนนี้) <input id="sRes" type="number" min="0" inputmode="numeric" value="${set.aiReserve ?? ''}"></label>
    <label class="ad-f ad-chk"><input id="sNot" type="checkbox" ${set.frNotify ? 'checked' : ''}> แจ้งเตือนเพื่อนทาง LINE เมื่อจดยืม-คืน (ใช้โควตา)</label>
    <div class="ad-btns"><button type="button" class="mini pri" id="sSave">บันทึกตั้งค่า</button></div>
  </section>`;
  document.querySelectorAll('[data-do]').forEach(b => b.onclick = async () => {
    const a = b.dataset.do, msg = $('#adMsg');
    if (a === 'money_richmenu' && !(await askOk('ตั้งเมนูด้านล่างแชท OA ใหม่จากรูปในรีโป?'))) return;
    b.disabled = true; msg.textContent = 'กำลังทำ…';
    try {
      const r = await api(a);
      msg.textContent = a === 'backup_check' ? (r.check && r.check.file ? (r.check.ok ? '✅ ไฟล์สำรองอ่านได้ครบ ' : '⚠️ บางแท็บไม่ตรง ') + r.check.file : (r.check && r.check.why) || 'ทดสอบไม่ได้') : a === 'backup_now' ? '💾 สำรองแล้ว' : '📱 ตั้งเมนูใหม่แล้ว';
      const keep = msg.textContent; setTimeout(async () => { await load(); const m2 = $('#adMsg'); if (m2) m2.textContent = keep; }, 800);
    } catch (e) { msg.textContent = 'ไม่สำเร็จ: ' + e.message; }
    finally { b.disabled = false; }
  });
  document.querySelectorAll('.ad-u:not(.fb-i):not(.gq)').forEach(d => {
    const uid = d.dataset.uid;
    d.querySelector('[data-u="lim"]').onchange = e => userSet(uid, { lim: e.target.value === '' ? null : Number(e.target.value) }, e.target);
    d.querySelector('[data-u="logout"]').onclick = e => userSet(uid, { logout: true }, e.target);
    d.querySelector('[data-u="off"]').onclick = e => userSet(uid, { off: !d.classList.contains('off') }, e.target);
    d.querySelector('[data-g="go"]').onclick = async e => {
      const k = d.querySelector('[data-g="k"]').value, n = Number(d.querySelector('[data-g="n"]').value), why = d.querySelector('[data-g="why"]').value.trim();
      if (!why) { uiAlert('ใส่เหตุผลที่เติมให้ด้วย'); return; }
      if (!(await askOk(`เติม ${d.querySelector('[data-g="k"]').selectedOptions[0].text} ${n} ให้คนนี้?`))) return;
      e.target.disabled = true;
      try { D = await api('money_admin_set', { grant: { uid, [k]: n, why } }); draw(); uiAlert('เติมแล้ว'); }
      catch (er) { uiAlert(er.message); e.target.disabled = false; }
    };
  });
  document.querySelectorAll('[data-fbsort]').forEach(b => b.onclick = () => { FB_SORT = b.dataset.fbsort; draw(); const f = document.getElementById('fb'); if (f) f.scrollIntoView(); });
  document.querySelectorAll('[data-fbai]').forEach(b => b.onclick = async () => {
    b.disabled = true; const m = document.getElementById('fbMsg'); if (m) m.textContent = '🤖 AI กำลังอ่านเรื่องที่แจ้ง… (ราว 10–30 วินาที)';
    try { D = await api('money_fb_ai', { all: b.dataset.fbai === 'all' }); draw(); const f = document.getElementById('fb'); if (f) f.scrollIntoView(); }
    catch (e) { if (m) m.textContent = 'ไม่สำเร็จ: ' + e.message; b.disabled = false; }
  });
  document.querySelectorAll('.fb-i [data-fbdup]').forEach(b => b.onclick = async () => {
    const box = b.closest('.fb-i'), id = box.dataset.fb, dup = box.querySelector('[data-fb-dup]').value, tell = !!dup && await askOk('ถ้าต้นทางอนุมัติ/แก้แล้ว ส่งการ์ดให้คนแจ้งเรื่องนี้ด้วยไหม?', { ok: 'ส่งการ์ด', cancel: 'ไม่ส่ง' });
    b.disabled = true;
    try { D = await api('money_admin_set', { fb: { id, dup, tell } }); draw(); if (D.fbTold) uiAlert('ส่งการ์ดให้เขาแล้ว'); else if (D.fbLate) uiAlert('ต้นทางทำเสร็จก่อนเรื่องนี้แจ้งเข้ามา = ตั้งเป็นไม่ทำ (ไม่มีรางวัล)'); }
    catch (e) { uiAlert(e.message); b.disabled = false; }
  });
  document.querySelectorAll('.fb-i [data-fs]').forEach(b => b.onclick = async () => {
    const box = b.closest('.fb-i'), id = box.dataset.fb, tell = !!b.dataset.tell;
    if (tell && !(await askOk('ส่งการ์ดให้คนแจ้งทาง LINE? (ใช้โควตา 1 ข้อความ)'))) return;
    b.disabled = true;
    try {
      D = await api('money_admin_set', { fb: Object.assign({ id, note: box.querySelector('[data-fb-note]').value, tell }, b.dataset.fs ? { status: b.dataset.fs } : {}) });
      draw(); if (D.fbTold) uiAlert('ส่งการ์ดให้เขาแล้ว');
      const n = document.querySelector(`.fb-i[data-fb="${id}"]`); if (n) n.open = true;
    } catch (e) { uiAlert(e.message); b.disabled = false; }
  });
  document.querySelectorAll('[data-gpush]').forEach(c => c.onchange = async () => {
    const gid = c.closest('[data-gid]').dataset.gid; c.disabled = true;
    try { D = await api('money_admin_set', { grp: { gid, push: c.checked } }); draw(); const x = document.querySelector(`[data-gid="${gid}"]`); if (x) x.open = true; }
    catch (e) { uiAlert(e.message); c.checked = !c.checked; c.disabled = false; }
  });
  if ($('#sGrp')) $('#sGrp').onclick = async e => {
    e.target.disabled = true;
    try { D = await api('money_admin_set', { grpBig: numOf('#sBig', 'จำนวนคนในกลุ่ม'), grpPushDay: numOf('#sPd', 'ครั้งต่อวัน') }); draw(); uiAlert('บันทึกแล้ว'); }
    catch (x) { uiAlert(x.message); e.target.disabled = false; }
  };
  if ($('#sLunar')) $('#sLunar').onclick = async e => {
    const o = {}; document.querySelectorAll('[data-ly]').forEach(i => { (o[i.dataset.ly] = o[i.dataset.ly] || {})[i.dataset.lk] = i.value || ''; });
    e.target.disabled = true;
    try { D = await api('money_admin_set', { pairLunar: o }); draw(); uiAlert('บันทึกวันเทศกาลแล้ว'); }
    catch (x) { uiAlert(x.message); e.target.disabled = false; }
  };
  $('#sSave').onclick = async e => {
    e.target.disabled = true;
    try { D = await api('money_admin_set', { aiDay: numOf('#sDay', 'รูปต่อคนต่อวัน'), aiRpd: numOf('#sRpd', 'โควตา AI ต่อวัน'), aiReserve: numOf('#sRes', 'กันไว้ให้เจ้าของ'), frNotify: $('#sNot').checked }); draw(); $('#adMsg') && ($('#adMsg').textContent = 'บันทึกตั้งค่าแล้ว'); }
    catch (x) { uiAlert(x.message); e.target.disabled = false; }
  };
}
$('#adRe').onclick = load;
if (!cfg.key) $('#ad').innerHTML = '<section class="ad-sec"><h2>เฉพาะผู้ดูแล</h2><p class="st-mute">หน้านี้เปิดได้เฉพาะเครื่องของเจ้าของที่เชื่อมแอปแล้ว</p></section>';
else load().then(() => { if (location.hash === '#fb') { const f = document.getElementById('fb'); if (f) f.scrollIntoView(); } });
})();
