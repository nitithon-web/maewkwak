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
const F = [['role', 'บทบาท'], ['quote', 'คำติดปาก'], ['cm', 'ส่วนสูง (ซม.)'], ['wt', 'น้ำหนัก (กก.)'], ['blood', 'กรุ๊ปเลือด'], ['sex', 'เพศ'], ['age', 'อายุ'], ['born', 'วันเกิด'], ['zod', 'ราศี'], ['nak', 'นักษัตร'], ['mbti', 'MBTI'], ['group', 'กลุ่ม'], ['fam', 'ครอบครัว'], ['job', 'อาชีพ'], ['study', 'เรียน'], ['mean', 'ชื่อแปลว่า'], ['weak', 'จุดอ่อน']];
const LS = [['side', 'งานเสริม'], ['home', 'ที่อยู่'], ['edu', 'ประวัติการเรียน'], ['hob', 'งานอดิเรก'], ['trait', 'นิสัย'], ['like', 'ชอบ'], ['dislike', 'ไม่ชอบ'], ['pay', 'เวลาหารเงิน'], ['rel', 'ความสัมพันธ์']];
let list = [], meta = null, cur = null, vi = 0, face = -1, edit = false, tab = 'all', dtab = 'bio', q = '', grp = '', sex = '', sort = '', kind = {}, openSet = new Set(), back = 0;
const TABS = [['all', 'ทั้งหมด'], ['fam', 'ครอบครัว'], ['rel', 'ความสัมพันธ์'], ['work', 'อาชีพ'], ['club', 'ก๊วน'], ['edu', 'รุ่นเรียน'], ['tall', 'ส่วนสูง'], ['story', 'เรื่องย่อ'], ['file', 'นำเข้า']];
const by = id => list.find(x => x.id === id);
const ageN = c => parseInt(c.age, 10) || 0;
const groups = () => [...new Set(list.map(c => c.group || 'อื่นๆ'))];

/* ---------- ภาพ ---------- */
function vbH(svg) { const m = /viewBox="([-\d.]+) ([-\d.]+) ([\d.]+) ([\d.]+)"/.exec(svg || ''); return m ? { x: +m[1], y: +m[2], w: +m[3], h: +m[4] } : { x: 0, y: 0, w: 260, h: 370 }; }
// ภาพเต็มตัวทุกตัววาดสเกลเดียวกัน (1.72 หน่วยต่อ ซม. ถึงยอดหัว เท้าอยู่ที่ 0) = หาตำแหน่งหัวจากส่วนสูงได้ เด็กตัวเล็กหัวก็ไม่หลุดกรอบ
const heads = {};
function head(c) {
  const sv = c.front || ((c.art && c.art.views && c.art.views[0]) || [])[1] || '';
  if (heads[c.id] && heads[c.id][0] === sv) return heads[c.id][1];
  const b = vbH(sv), m = /viewBox="[^"]+"/.exec(sv); if (!m) return '';
  const s = Math.min(b.w, 236), y = c.cm && b.y < -100 ? Math.max(b.y, -(c.cm * 1.811) - 42) : b.y, x = b.x < -50 ? -s / 2 : b.x + (b.w - s) / 2;
  const u = src(sv.replace(m[0], `viewBox="${x} ${y} ${s} ${s}"`)); heads[c.id] = [sv, u]; return u;
}
const face0 = (c, cls) => `<img src="${head(c)}" alt="" loading="lazy" draggable="false" class="ch-face ${cls || ''}" style="background:${col(c.bg, '#eee')}">`;
const bub = (c, sub) => `<button type="button" class="ch-b" data-id="${esc(c.id)}">${face0(c)}<b>${esc(c.name)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</button>`;
const bubs = (a, sub) => `<div class="ch-bs">${a.map(c => bub(c, sub ? sub(c) : '')).join('')}</div>`;
const txt = c => [c.name, c.en, c.role, c.job, c.group, c.sex, c.mbti, c.zod, c.nak, c.born, c.fam, c.study, (c.hob || []).join(' '), (c.home || []).join(' '), (c.side || []).join(' '), ((meta && meta.work) || []).filter(w => w.k !== 'อาชีพ' && w.m.includes(c.id)).map(w => (w.k === 'แฟนคลับ' ? 'แฟนคลับ' : '') + w.n + ' ' + w.t).join(' ')].join(' ').toLowerCase();
const hit = c => !q || (c._t = c._t || txt(c)).includes(q);
const none = t => `<p class="ch-none">${t}</p>`;

/* ---------- แถบบน ---------- */
function chips(name, opts, val) { return `<div class="ch-chips" role="group">${opts.map(([v, t, n]) => `<button type="button" class="chip${v === val ? ' on' : ''}" aria-pressed="${v === val}" data-set="${name}" data-v="${esc(v)}">${esc(t)}${n != null ? `<span class="n">${n}</span>` : ''}</button>`).join('')}</div>`; }
function drawList() {
  cur = null; edit = false;
  $('#chSub').textContent = `เห็นเฉพาะคุณ · ${list.length} ตัวละคร`; document.title = 'ตัวละคร · แมวกวัก';
  if (!list.length) tab = 'file';
  $('#ch').innerHTML = `<div class="ch-bar">${list.length ? `<input type="search" id="chQ" class="ch-q" placeholder="ค้นหาชื่อ อาชีพ งานอดิเรก ที่อยู่" aria-label="ค้นหาตัวละคร" value="${esc(q)}">` : ''}
    <nav class="ch-tabs" aria-label="ดูแบบไหน">${TABS.map(([k, t]) => `<button type="button" data-tab="${k}" aria-current="${k === tab ? 'page' : 'false'}">${t}</button>`).join('')}</nav></div><div id="chBody"></div>`;
  body(); const on = $('.ch-tabs [aria-current="page"]'); if (on) on.parentNode.scrollLeft = on.offsetLeft - 60;
}
const mid = () => document.querySelectorAll('.ch-tree').forEach(t => { t.scrollLeft = (t.scrollWidth - t.clientWidth) / 2; });   // ผังกว้างกว่าจอ = เริ่มที่กลางผัง
function body() { $('#chBody').innerHTML = ({ all: vAll, fam: vFam, rel: vRel, work: vWork, club: vClub, edu: vEdu, tall: vTall, story: vStory, file: vFile })[tab](); mid(); }
const need = () => none('ยังไม่มีข้อมูลส่วนนี้ เปิดแท็บ นำเข้า แล้วเลือกไฟล์ตัวละครล่าสุด');

/* ---------- ทั้งหมด ---------- */
function vAll() {
  const G = groups(), L = list.filter(c => (!grp || (c.group || 'อื่นๆ') === grp) && (!sex || String(c.sex || '').startsWith(sex)) && hit(c));
  const S = { name: (a, b) => a.name.localeCompare(b.name, 'th'), young: (a, b) => ageN(a) - ageN(b), old: (a, b) => ageN(b) - ageN(a), tall: (a, b) => (b.cm || 0) - (a.cm || 0) }[sort];
  const sub = c => ({ young: c.age, old: c.age, tall: c.cm ? c.cm + ' ซม.' : '' }[sort] || c.job || c.role);
  const sel = (n, v, o) => `<select data-sel="${n}" aria-label="${o[0][1]}">${o.map(([k, t]) => `<option value="${k}"${k === v ? ' selected' : ''}>${t}</option>`).join('')}</select>`;
  let h = chips('grp', [['', 'ทุกกลุ่ม', list.length]].concat(G.map(g => [g, g, list.filter(c => (c.group || 'อื่นๆ') === g).length])), grp)
    + `<div class="ch-sels">${sel('sex', sex, [['', 'ทุกเพศ'], ['หญิง', 'หญิง'], ['ชาย', 'ชาย']])}${sel('sort', sort, [['', 'เรียงตามกลุ่ม'], ['name', 'เรียงตามชื่อ'], ['young', 'อายุน้อยก่อน'], ['old', 'อายุมากก่อน'], ['tall', 'สูงก่อน']])}</div>`;
  if (!L.length) return h + none('ไม่เจอตัวละครที่ตรงกับที่เลือก ลองล้างคำค้นหรือเลือกทุกกลุ่ม');
  if (S) return h + `<section class="ch-sec">${bubs(L.slice().sort(S), sub)}</section>`;
  return h + G.map(g => {
    const A = L.filter(c => (c.group || 'อื่นๆ') === g); if (!A.length) return '';
    const BD = /วง|เกิร์ล|บอย/.test(g) ? bandsOf().filter(w => w.m.filter(i => A.some(c => c.id === i)).length > 1 && !/^(นักร้องเดี่ยว|คู่พระนาง)/.test(w.n) && !/^วงเก่า/.test(w.t)) : [];
    if (BD.length) { const seen = new Set(), H = BD.map(w => { const m = A.filter(c => w.m.includes(c.id) && !seen.has(c.id)); m.forEach(c => seen.add(c.id)); return m.length ? `<h3 class="ch-band">${esc(w.n)} <small>${m.length} คน</small></h3>${bubs(m, S ? sub : c => c.role)}` : ''; }).join(''), rest = A.filter(c => !seen.has(c.id)); return `<section class="ch-sec"><h2>${esc(g)} <small>${A.length} ตัว</small></h2>${H}${rest.length ? `<h3 class="ch-band">เดี่ยว</h3>${bubs(rest, sub)}` : ''}</section>`; }
    const big = g === G[0] || list.filter(c => c.group === g).length < 4, cut = !grp && !q && !big && !openSet.has('g:' + g) && A.length > 12;
    return `<section class="ch-sec"><h2>${esc(g)} <small>${A.length} ตัว</small></h2>${big ? `<div class="ch-grid">${A.map(card).join('')}</div>` : bubs(cut ? A.slice(0, 12) : A, sub)}${cut ? `<button type="button" class="ch-more" data-open="g:${esc(g)}">ดูอีก ${A.length - 12} ตัว</button>` : ''}</section>`;
  }).join('');
}
const card = c => `<button type="button" class="ch-card" data-id="${esc(c.id)}" style="background:${col(c.bg, '#eee')}">${img(c.front, '')}<b style="color:${col(c.color, '#333')}">${esc(c.name)}</b><small>${esc(c.job || c.role || '')}</small></button>`;

/* ---------- แถวพับได้ ใช้ร่วมกันทุกแท็บ ---------- */
function acc(key, title, sub, ids, inner, open) {
  const A = ids.map(by).filter(Boolean), on = open || openSet.has(key);
  return `<details class="ch-acc" data-key="${esc(key)}"${on ? ' open' : ''}><summary><span class="ch-stack">${A.slice(0, 4).map(c => face0(c)).join('')}</span><span class="ch-t"><b>${esc(title)}</b><small>${esc(sub)}</small></span></summary><div class="ch-in">${on ? inner() : ''}</div></details>`;
}
const inner = {};   // เนื้อในวาดตอนกางเท่านั้น
function row(key, title, sub, ids, fn, open) { inner[key] = fn; return acc(key, title, sub, ids, fn, open); }

/* ---------- ครอบครัว: ผังบ้าน ---------- */
const FL = { 'คู่': ['#e0457b', ''], 'แยก': ['#8b8f98', '3 7'], 'ลูก': ['var(--muted)', ''], 'พี่น้อง': ['#1f9a6c', ''], 'ญาติ': ['#1f9a6c', '3 7'] };
const num = v => Math.max(-9999, Math.min(9999, Number(v) || 0));
const path = d => /^[MHVL\d\s.-]+$/.test(String(d)) ? d : '';
function tree(f, me) {
  const M = f.m.map(m => [by(m[0]), num(m[1]), num(m[2]), m[3]]).filter(m => m[0]);
  return `<div class="ch-tree"><svg width="${num(f.w)}" height="${num(f.h)}" viewBox="0 0 ${num(f.w)} ${num(f.h)}" ${f.w <= 400 ? ' class="fit"' : ''} role="group" aria-label="ผังบ้าน${esc(f.n)}">${f.l.map(([d, k]) => { const s = FL[k] || FL['ญาติ']; return `<path d="${path(d)}" fill="none" style="stroke:${s[0]}" stroke-width="3" stroke-linejoin="round"${s[1] ? ` stroke-dasharray="${s[1]}" stroke-linecap="round"` : ''}/>`; }).join('')}
    ${M.map(([c, x, y, r]) => `<g data-go="${esc(c.id)}" tabindex="0" role="button" aria-label="${esc(c.name)}"><circle cx="${x}" cy="${y}" r="32" fill="${col(c.bg, '#eee')}" style="stroke:${c.id === me ? col(c.color, '#333') : 'var(--line-strong)'}" stroke-width="${c.id === me ? 5 : 2}"/><image href="${head(c)}" x="${x - 27}" y="${y - 28}" width="54" height="54"/><text x="${x}" y="${y + 50}">${esc(c.name)}</text><text x="${x}" y="${y + 67}" class="r">${esc(c.id === f.id && !r ? (c.age || '') : r || c.age || '')}</text></g>`).join('')}</svg></div>`;
}
const famLeg = `<p class="ch-leg"><span><i style="background:#e0457b"></i>คู่สมรส</span><span><i class="d" style="color:#8b8f98"></i>แยกกันแล้ว</span><span><i style="background:var(--muted)"></i>พ่อแม่ลูก</span><span><i style="background:#1f9a6c"></i>พี่น้อง</span><span><i class="d" style="color:#1f9a6c"></i>ญาติ</span></p>`;
function vFam() {
  if (!meta || !meta.fam) return need();
  const F = meta.fam.filter(f => !q || f.m.some(m => by(m[0]) && hit(by(m[0]))));
  return `<p class="ch-hint">${F.length} บ้าน แตะชื่อบ้านเพื่อกางผัง แตะหน้าเพื่อดูประวัติ คำใต้ชื่อคือเป็นอะไรกับเจ้าของชื่อบ้าน</p>${famLeg}` + (F.length ? `<section class="ch-sec ch-list">${F.map((f, i) => row('fam:' + f.id, 'บ้าน' + f.n, `${f.m.length} คน · ${new Set(f.m.map(m => m[2])).size} รุ่น`, [f.id].concat(f.m.map(m => m[0]).filter(x => x !== f.id)), () => tree(f, f.id), q ? F.length < 4 : !i && !openSet.size)).join('')}</section>` : none('ไม่เจอบ้านที่ตรงกับคำค้น'));
}

/* ---------- ความสัมพันธ์: จับคู่หน้าสองคน ---------- */
const RC = { 'คู่รัก': '#e0457b', 'รัก': '#e0457b', 'แอบ': '#e0457b', 'ใจ': '#e0457b', 'ไม่': '#6b6f7d', 'งาน': '#c9852a', 'วงการ': '#c9852a', 'แฟนคลับ': '#8a5ac0', 'ลูกค้า': '#8a5ac0' };
const rc = n => { const k = Object.keys(RC).find(x => n.startsWith(x) || n.includes(x)); return k ? RC[k] : '#3f7fd6'; };
function vRel() {
  if (!meta || !meta.rel) return need();
  const R = meta.rel, on = R.some(g => g.n === kind.rel) ? kind.rel : R[0].n, G = q ? R : R.filter(g => g.n === on);
  const pair = (p, c) => { const a = by(p[0]), b = by(p[1]); return !a || !b || !(hit(a) || hit(b)) ? '' : `<article class="ch-pair"><div class="ch-two"><button type="button" data-id="${esc(a.id)}">${face0(a)}<b>${esc(a.name)}</b></button><span style="color:${c}">${esc(p[2])}</span><button type="button" data-id="${esc(b.id)}">${face0(b)}<b>${esc(b.name)}</b></button></div><p>${esc(p[3])}</p></article>`; };
  return (q ? '' : chips('rel', R.map(g => [g.n, g.n, g.p.length]), on)) + (G.map(g => { const h = g.p.map(p => pair(p, rc(g.n))).filter(Boolean), cut = !openSet.has('r:' + g.n) && h.length > 20; return h.length ? `<section class="ch-sec"><h2>${esc(g.n)} <small>${h.length} คู่</small></h2><div class="ch-pairs">${(cut ? h.slice(0, 20) : h).join('')}</div>${cut ? `<button type="button" class="ch-more" data-open="r:${esc(g.n)}">ดูอีก ${h.length - 20} คู่</button>` : ''}</section>` : ''; }).join('') || none('ไม่เจอคู่ที่ตรงกับคำค้น'));
}

/* ---------- อาชีพ / ก๊วน ---------- */
const bandsOf = g => ((meta && meta.work) || []).filter(w => w.k === 'วง' && (!g || String(w.t).split(' · ')[0] === g));   // วงแยกตามชนิด (เกิร์ลกรุ๊ป บอยแบนด์ วงดนตรี …)
function vWork() {
  if (!meta || !meta.work) return need();
  const W = meta.work.map(w => [Object.assign({ k: w.t ? 'ค่าย' : 'อาชีพ' }, w), w.m.map(by).filter(c => c && hit(c))]).filter(x => x[1].length), K = ['วง', 'แฟนคลับ', 'ค่าย', 'อาชีพ'].filter(k => W.some(x => x[0].k === k)), on = K.includes(kind.work) ? kind.work : K[0];
  const rows = A => A.map(([w, m]) => row('w:' + w.n, w.n, `${m.length} คน${/^(วง|แฟนคลับ)$/.test(w.k) && w.t ? ' · ' + w.t.split(' · ').slice(1).join(' · ') : ''}`, m.map(c => c.id), () => bubs(m, c => w.k === 'วง' ? c.role : c.job), !!q)).join('');
  const part = (t, A, u) => A.length ? `<section class="ch-sec ch-list"><h2>${esc(t)} <small>${A.length} ${u || (/อาชีพ/.test(t) ? 'กลุ่ม' : /ค่าย/.test(t) ? 'ค่าย' : 'วง')}</small></h2>${rows(A)}</section>` : '';
  const one = k => { const A = W.filter(x => x[0].k === k); if (k === 'แฟนคลับ') return [...new Set(A.map(x => String(x[0].t).split(' · ')[0]))].map(t => part((t === 'รวมคู่' || /ด้อม/.test(t) ? '' : 'แฟนคลับ') + t, A.filter(x => String(x[0].t).split(' · ')[0] === t), 'บ้าน')).join(''); if (k !== 'วง') return part(k === 'ค่าย' ? 'ค่าย' : 'ดูตามอาชีพ', A); const T = [...new Set(A.map(x => String(x[0].t).split(' · ')[0]))]; const solo = x => /^(นักร้องเดี่ยว|คู่พระนาง)/.test(x[0].n); return T.map(t => part(t, A.filter(x => !solo(x) && String(x[0].t).split(' · ')[0] === t))).join('') + (A.some(solo) ? `<section class="ch-sec ch-list"><h2>เดี่ยวและนักแสดง</h2>${rows(A.filter(solo))}</section>` : ''); };
  return (q ? '' : chips('work', K.map(k => [k, k, W.filter(x => x[0].k === k).length]), on)) + (q ? K.map(one).join('') : one(on)) || none('ไม่เจอวงหรืออาชีพที่ตรงกับคำค้น');
}
const clubIn = k => () => `<p class="ch-when">${esc(k.w)}${k.at ? `<br>ที่ ${esc(k.at)}` : ''}</p>${k.t ? `<p>${esc(k.t)}</p>` : ''}${bubs(k.m.map(by).filter(Boolean), c => c.id === k.m[0] ? 'ตั้งวง' : '')}`;
const clubRow = (k, i) => row('c:' + k.n, k.n, k.m.length + ' คน · ' + k.w, k.m, clubIn(k));
function vClub() {
  if (!meta || !meta.clubs) return need();
  const T = [...new Set(meta.clubs.map(k => k.c))], C = meta.clubs.filter(k => (!kind.club || k.c === kind.club) && (!q || (k.n + k.at + k.t + k.w).toLowerCase().includes(q) || k.m.some(i => by(i) && by(i).name.toLowerCase().includes(q))));
  return chips('club', [['', 'ทุกแบบ', meta.clubs.length]].concat(T.map(t => [t, t, meta.clubs.filter(k => k.c === t).length])), kind.club || '') + (C.length ? T.map(t => { const A = C.filter(k => k.c === t); return A.length ? `<section class="ch-sec ch-list"><h2>${esc(t)}</h2>${A.map(clubRow).join('')}</section>` : ''; }).join('') : none('ไม่เจอก๊วนที่ตรงกับคำค้น'));
}

/* ---------- รุ่นเรียน: อ่านจากประวัติการเรียน "ระดับ: โรงเรียน … (ปีที่เข้า…)" · แถวเดียวกัน = เข้าเรียนปีเดียวกัน ---------- */
function vEdu() {
  const W = ['ประถม', 'มัธยม', 'สายอาชีพ', 'มหาวิทยาลัย', 'ปริญญาโท'], T = {};
  list.forEach(c => (c.edu || []).forEach(x => {
    const m = /^([^:]+): (.+)$/.exec(x); if (!m || !W.includes(m[1])) return;
    const low = m[1] === 'ประถม' || m[1] === 'มัธยม', y = (m[2].match(/25\d\d/) || [''])[0], n = low ? m[2].replace(/ (ป|ม|มศ)\.1-.*/, '') : m[2].match(/^\S+( \([^)]*\))?/)[0], f = low ? '' : m[2].slice(n.length).replace(/\(.*?\)/g, '').replace(/ เอก.*/, '').trim();
    const s = (T[m[1]] = T[m[1]] || {}), q = (s[n] = s[n] || {}); (q[y] = q[y] || []).push([c, f]);
  }));
  const L = W.filter(l => T[l]), on = L.includes(kind.edu) ? kind.edu : L[0]; if (!L.length) return need();
  const A = Object.entries(T[on]).map(([n, Y]) => [n, Object.entries(Y).map(([y, a]) => [y, a.filter(x => hit(x[0]))]).filter(x => x[1].length).sort()]).filter(x => x[1].length).map(x => [...x, x[1].flatMap(y => y[1]).map(z => z[0].id)]).sort((a, b) => b[2].length - a[2].length);
  return chips('edu', L.map(l => [l, l]), on) + `<p class="ch-hint">เรียงตามปีที่เข้าเรียน (พ.ศ.) แถวเดียวกันคือเพื่อนร่วมรุ่น</p>` + (A.length ? `<section class="ch-sec ch-list">${A.map(([n, Y, ids]) => row('e:' + on + n, n, ids.length + ' คน', ids, () => Y.map(([y, a]) => `<div class="ch-yr"><b>${esc(y || '?')}</b>${bubs(a.map(x => x[0]), c => (a.find(x => x[0] === c) || [])[1])}</div>`).join(''), !!q && A.length < 4)).join('')}</section>` : none('ไม่เจอรุ่นที่ตรงกับคำค้น'));
}

/* ---------- ส่วนสูง ---------- */
// มาตรฐานภาพเต็มตัว: 1 ซม. = 1.72 หน่วยภาพ วัดจากพื้น (y = 0) ถึงยอดหัวที่ตาเห็นรวมผม ไม่นับหูกับจุก
const CMU = 1.72, TPX = .7;
function vTall() {
  const G = groups().concat(bandsOf().map(w => w.n).filter(n => !groups().includes(n))), on = G.includes(kind.tall) ? kind.tall : G[0], bw = !groups().includes(on) && bandsOf().find(w => w.n === on), A = list.filter(c => c.front && c.cm && (q ? hit(c) : bw ? bw.m.includes(c.id) : (c.group || 'อื่นๆ') === on)).sort((x, y) => y.cm - x.cm), up = v => (v * CMU * TPX).toFixed(1);
  const top = A.length ? Math.ceil((A[0].cm + 12) / 10) * 10 : 0, R = []; for (let v = 0; v <= top; v += 10) R.push(`<i class="${v % 50 ? '' : 'm'}" style="bottom:${up(v)}px"><span>${v}</span></i>`);
  const who = c => { const v = vbH(c.front), low = (v.y + v.h) * TPX; return `<button type="button" data-id="${esc(c.id)}"><span class="ch-man" style="height:${up(top)}px"><img src="${src(c.front)}" alt="" loading="lazy" style="height:${(v.h * TPX).toFixed(1)}px;bottom:${(-low).toFixed(1)}px" draggable="false"><em style="bottom:${up(c.cm)}px"></em></span><b>${esc(c.name)}</b><small>${c.cm} ซม.</small></button>`; };
  return (q ? '' : chips('tall', G.map(g => [g, g]), on)) + (A.length ? `<section class="ch-sec"><h2>ยืนเทียบกัน <small>สูงไปเตี้ย เลื่อนดูได้</small></h2><div class="ch-tall"><div class="ch-rule" style="height:${up(top)}px" aria-hidden="true">${R.join('')}</div><div class="ch-line" tabindex="0">${A.map(who).join('')}</div></div><p class="ch-hint">เส้นห่างกัน 10 ซม. ขีดแดงคือส่วนสูงของแต่ละตัว วัดถึงยอดหัวรวมผม ไม่นับหูกับจุกผม</p></section>` : none('ไม่เจอตัวละครที่ตรงกับคำค้น'));
}

/* ---------- เรื่องย่อ ---------- */
function vStory() {
  if (!meta || !meta.story) return need();
  let h = '', kv = false; const end = () => { if (kv) { h += '</dl>'; kv = false; } };
  meta.story.forEach(([t, a, b]) => { if (q && !(String(a) + (b || '')).toLowerCase().includes(q)) return; if (t === 'kv') { if (!kv) { h += '<dl class="ch-kv">'; kv = true; } h += `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`; } else { end(); h += t === 'h2' ? `<h2>${esc(a)}</h2>` : t === 'h3' ? `<h3>${esc(a)}</h3>` : `<p>${esc(a)}</p>`; } }); end();
  return h ? `<section class="ch-sec ch-read">${h}</section>` : none('ไม่เจอเรื่องที่ตรงกับคำค้น');
}

/* ---------- นำเข้า ส่งออก ---------- */
function vFile() {
  return `<section class="ad-sec"><h2>${list.length ? 'อัปเดตข้อมูล' : 'ยังไม่มีตัวละคร'}</h2><p class="st-mute">เลือกไฟล์ตัวละคร (.json) ที่ได้จาก Claude ภาพและข้อมูลของตัวเดิมจะถูกแทนด้วยของในไฟล์ โน้ตของคุณเก็บไว้เหมือนเดิม ข้อมูลอยู่ในไดรฟ์ของคุณ คนอื่นเปิดไม่ได้</p>
    <div class="ad-btns"><button type="button" class="btn primary" id="chImp">นำเข้าไฟล์</button>${list.length ? '<button type="button" class="btn" id="chExp">ส่งออกทั้งหมด</button>' : ''}</div><input type="file" id="chFile" accept=".json,application/json" multiple hidden><progress id="chBar" max="1" value="0" hidden></progress><p id="chProg" class="st-mute" role="status"></p></section>`;
}
async function importFiles(files) {
  const a = []; let m = null;
  for (const f of files) { let d; try { d = JSON.parse(await f.text()); } catch (e) { d = null; } if (!d || d.app !== 'maewkwak-chars' || !Array.isArray(d.chars)) return uiAlert(`ไฟล์ ${f.name} ไม่ใช่ไฟล์ตัวละคร`); a.push(...d.chars); if (d.meta) m = d.meta; }
  if (!a.length && !m) return uiAlert('ไฟล์นี้ไม่มีตัวละคร');
  const same = a.filter(c => by(c.id)).length;
  if (same && !(await askOk(`อัปเดต ${same} ตัวเดิม${a.length > same ? ` และเพิ่มใหม่ ${a.length - same} ตัว` : ''}?\nโน้ตของคุณเก็บไว้เหมือนเดิม`, { ok: 'นำเข้า' }))) return;
  const p = $('#chProg'), bar = $('#chBar'), b = $('#chImp'); b.disabled = true; bar.hidden = false; let n = 0;
  const S = []; let g = [], z = 0;   // แบ่งชุดละไม่เกิน 12 ตัวหรือ ~1.2 ล้านตัวอักษร
  a.forEach(c => { const o = Object.assign({}, c); if (!o.note) delete o.note; const l = JSON.stringify(o).length; if (g.length && (g.length >= 12 || z + l > 1200000)) { S.push(g); g = []; z = 0; } g.push(o); z += l; }); if (g.length) S.push(g);
  const go = async (op, body) => { for (let i = 0; ; i++) { try { return await api(op, body); } catch (e) { if (i >= 3) throw e; await new Promise(r => setTimeout(r, 3000 * (i + 1))); } } };
  try {
    p.textContent = `กำลังเก็บ 0/${a.length} ตัว อย่าปิดหน้านี้`;
    if (m) await go('meta_set', { meta: m });
    for (const s of S) { await go('saveMany', { chars: s }); n += s.length; bar.value = n / a.length; p.textContent = `กำลังเก็บ ${n}/${a.length} ตัว อย่าปิดหน้านี้`; }
    await fetchAll(); tab = 'file'; drawList(); $('#chProg').textContent = `เก็บครบ ${a.length} ตัวแล้ว`;
  } catch (e) { p.textContent = ''; b.disabled = false; uiAlert(`เก็บได้ ${n} จาก ${a.length} ตัว: ${e.message}\nกดนำเข้าไฟล์เดิมอีกครั้งเพื่อทำต่อ`); }
}

/* ---------- หน้าตัวละคร ---------- */
const views = () => ((cur.art && cur.art.views) || []);
const turns = () => views().map((v, i) => i).filter(i => !/^ชุด/.test(views()[i][0]));
function stage() {
  const f = (cur.art && cur.art.faces) || [], on = face >= 0 && f[face] ? f[face] : views()[vi] || ['', ''], T = turns();
  $('#chImg').innerHTML = img(on[1], cur.name + ' ' + on[0]); $('#chLab').textContent = on[0] || '';
  const r = $('#chRot'); if (r) r.value = Math.max(0, T.indexOf(vi));
  document.querySelectorAll('[data-face]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.face === face)));
  document.querySelectorAll('[data-wear]').forEach(b => b.setAttribute('aria-pressed', String(face < 0 && +b.dataset.wear === vi)));
}
function turn(s) { const T = turns(), n = T.length; if (!n) return; face = -1; const i = T.indexOf(vi); vi = T[(((i < 0 ? 0 : i + s)) % n + n) % n]; stage(); }
const LC = { 'รัก': '#e0457b', 'ครอบครัว': '#1f9a6c', 'เพื่อน': '#3f7fd6', 'งาน': '#c9852a', 'ปลื้ม': '#8a5ac0', 'ไม่ถูกกัน': '#6b6f7d' }, LK = Object.keys(LC);
function links() { return (cur.links || []).map(l => ({ o: by(l[0]), k: LC[l[1]] ? l[1] : 'เพื่อน', t: l[2], d: l[3], w: +l[4] || 0 })).filter(l => l.o).sort((a, b) => LK.indexOf(a.k) - LK.indexOf(b.k)); }
// เส้นหัวลูกศร w: 1 = ฝ่ายนี้ → เขา · -1 = เขา → ฝ่ายนี้ · 0 = สองทาง
function arrow(x1, y1, x2, y2, ra, rb, c, w, dash) {
  const n = Math.hypot(x2 - x1, y2 - y1), u = (x2 - x1) / n, v = (y2 - y1) / n, h = 13, s = w <= 0, e = w >= 0, f = z => z.toFixed(1);
  const tip = (x, y, k) => `<path d="M${f(x + u * k * h)} ${f(y + v * k * h)}L${f(x - v * 7)} ${f(y + u * 7)}L${f(x + v * 7)} ${f(y - u * 7)}z" fill="${c}"/>`;
  const a = ra + (s ? h : 0) + 3, b = rb + (e ? h : 0) + 3, ax = x1 + u * a, ay = y1 + v * a, bx = x2 - u * b, by2 = y2 - v * b;
  return `<line x1="${f(ax)}" y1="${f(ay)}" x2="${f(bx)}" y2="${f(by2)}" stroke="${c}" stroke-width="4"${dash ? ' stroke-dasharray="7 7"' : ''}/>` + (s ? tip(ax, ay, -1) : '') + (e ? tip(bx, by2, 1) : '');
}
function ego() {
  // คนเยอะ = เพื่อนสนิทก่อน 4 คน แล้วเลือกแบบอื่นสลับกันจนครบ 12 (ข้อมูลเรียงคนสนิทสุดไว้ต้นๆ · คนในบ้านดูที่ผังบ้าน)
  const A0 = links().filter(l => l.k !== 'ครอบครัว'), P0 = A0.length <= 12 ? A0 : A0.filter(l => l.k === 'เพื่อน').slice(0, 4), Z = LK.map(k => A0.filter(l => l.k === k && !P0.includes(l)));
  for (let i = 0; P0.length < 12 && Z.some(a => a[i]); i++) Z.forEach(a => { if (a[i] && P0.length < 12) P0.push(a[i]); });
  const L = P0.sort((a, b) => LK.indexOf(a.k) - LK.indexOf(b.k)), n = L.length; if (!n) return '';
  const two = false, m = 220, y0 = 214, near = Math.floor(n * .4), fc = (x, y, r, c, k) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${col(c.bg, '#eee')}" stroke="${k}" stroke-width="4"/><image href="${head(c)}" x="${x - r * .8}" y="${y - r * .84}" width="${r * 1.6}" height="${r * 1.6}"/>`;
  const P = L.map((l, i) => { const inn = two && Math.round((i + 1) * near / n) > Math.round(i * near / n), r = two ? (inn ? 112 : 186) : n > 6 ? 172 : 142, a = i / n * 2 * Math.PI - Math.PI / 2; return Object.assign({ x: Math.round(m + Math.cos(a) * r), y: Math.round(y0 + Math.sin(a) * r) }, l); });
  return `<svg class="ch-ego" viewBox="0 0 440 460" role="group" aria-label="ผังความสัมพันธ์ของ${esc(cur.name)}">${P.map(p => arrow(m, y0, p.x, p.y, 48, p.y < y0 - 120 ? 48 : 28, LC[p.k], p.w, p.k === 'ไม่ถูกกัน')).join('')}${P.map(p => `<g data-go="${esc(p.o.id)}" tabindex="0" role="button" aria-label="${esc(p.o.name)}">${fc(p.x, p.y, 24, p.o, LC[p.k])}<text x="${p.x}" y="${p.y + 40}">${esc(p.o.name)}</text></g>`).join('')}${fc(m, y0, 42, cur, col(cur.color, '#333'))}</svg>
    <p class="ch-leg">${LK.filter(k => L.some(l => l.k === k)).map(k => `<span><i style="background:${LC[k]}"></i>${k}</span>`).join('')}<span>→ ฝ่ายเดียว</span><span>↔ ทั้งสองฝ่าย</span></p>`;
}
const lkRow = l => `<button type="button" data-id="${esc(l.o.id)}">${face0(l.o)}<span><b>${esc(l.o.name)}</b> <small style="color:${LC[l.k]}">${esc(l.t)}</small><br>${esc(l.d)}</span></button>`;
// "หัวข้อ: รายละเอียด" = แถวมีหัว · ที่เหลือ = ข้อๆ
function lines(a) {
  const K = [], U = []; (a || []).forEach(x => String(x).split(/ · (?=[^:·]{2,18}: )/).forEach(y => { const m = /^([^:]{2,24}): (.+)$/.exec(y); if (m) K.push([m[1], m[2]]); else U.push(y); }));
  return (U.length ? `<ul>${U.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '') + (K.length ? `<dl class="ch-kv">${K.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : '');
}
const sec = (t, h) => h ? `<section class="ad-sec ch-txt"><h2>${t}</h2>${h}</section>` : '';
const myFam = () => meta && meta.fam && meta.fam.find(f => f.m.some(m => m[0] === cur.id));
const myClub = () => ((meta && meta.clubs) || []).filter(k => k.m.includes(cur.id));
const DT = () => [['bio', 'ประวัติ'], ['mind', 'นิสัย'], ['fam', 'ครอบครัว', !!(cur.fam || myFam())], ['rel', 'ความสัมพันธ์', !!((cur.links || []).length || (cur.rel || []).length || myClub().length)], ['art', 'ชุดและสีหน้า', views().length > turns().length || ((cur.art && cur.art.faces) || []).length > 0]].filter(x => x[2] !== false);
function info() {
  const c = cur;
  if (edit) return editForm();
  const dl = a => { const h = a.filter(x => x[1]).map(([l, v]) => `<div><dt>${l}</dt><dd>${esc(v)}</dd></div>`).join(''); return h ? `<dl class="ch-kv">${h}</dl>` : ''; };
  if (dtab === 'mind') return sec('นิสัย', lines(c.trait)) + sec('จุดอ่อน', c.weak ? `<p>${esc(c.weak)}</p>` : '') + sec('ชอบ', lines(c.like)) + sec('ไม่ชอบ', lines(c.dislike)) + sec('งานอดิเรก', lines(c.hob)) + sec('เวลาหารเงิน', lines(c.pay));
  if (dtab === 'fam') { const f = myFam(), L = links().filter(l => l.k === 'ครอบครัว'); return sec('ผังบ้าน', f ? tree(f, c.id) + famLeg + (f.id !== c.id ? `<p class="ch-hint">คำใต้ชื่อคือเป็นอะไรกับ${esc(f.n)}</p>` : '') : '') + sec('เรื่องในบ้าน', c.fam ? `<p>${esc(c.fam)}</p>` : '') + sec('คนในบ้าน', L.length ? `<div class="ch-lk">${L.map(lkRow).join('')}</div>` : ''); }
  if (dtab === 'rel') { const L = links().filter(l => l.k !== 'ครอบครัว'), K = myClub(); return sec('ผังความสัมพันธ์', ego()) + LK.map(k => { const A = L.filter(l => l.k === k); return sec(k === 'ปลื้ม' ? 'คนที่ปลื้มกัน' : k, A.length ? `<div class="ch-lk">${A.map(lkRow).join('')}</div>` : ''); }).join('') + sec('คนรอบตัว', lines(c.rel)) + sec('ก๊วนที่อยู่', K.length ? `<div class="ch-list">${K.map(clubRow).join('')}</div>` : ''); }
  if (dtab === 'art') {
    const f = (c.art && c.art.faces) || [], it = (c.art && c.art.items) || [], w = views().map((v, i) => [v, i]).filter(x => /^ชุด/.test(x[0][0]));
    return sec('ชุด', w.length ? `<div class="ch-wear">${w.map(([v, i]) => `<button type="button" data-wear="${i}" aria-pressed="false"><span style="background:${col(c.bg, '#eee')}">${img(v[1], '')}</span><small>${esc(v[0].replace(/^ชุด/, ''))}</small></button>`).join('')}</div>` : '')
      + sec('สีหน้า', f.length ? `<div class="ch-faces">${f.map((x, i) => `<button type="button" data-face="${i}" aria-pressed="false">${img(x[1], '')}<small>${esc(x[0])}</small></button>`).join('')}</div>` : '') + sec('ของคู่ตัว', it.length ? `<div class="ch-items">${it.map(x => img(x, 'ของคู่ตัว')).join('')}</div>` : '');
  }
  return sec('ประวัติ', c.bio ? `<p class="ch-note">${esc(c.bio)}</p>` : '') + sec('โน้ตของคุณ', c.note ? `<p class="ch-note">${esc(c.note)}</p>` : '')
    + sec('ข้อมูล', dl([['อาชีพ', c.job], ['งานเสริม', (c.side || []).join(' · ')], ['ที่อยู่', (c.home || []).join(' · ')], ['วันเกิด', c.born], ['ราศี', c.zod], ['นักษัตร', c.nak], ['เพศ', c.sex], ['กลุ่ม', c.group], ['ชื่อแปลว่า', c.mean]])) + sec('ประวัติการเรียน', lines((c.edu || []).length ? c.edu : c.study ? [c.study] : []))
    + `<section class="ad-sec"><div class="ad-btns"><button type="button" class="btn sm" id="chEdit">แก้ข้อมูล</button><button type="button" class="btn sm" id="chPng">บันทึกภาพนี้</button><button type="button" class="mini danger" id="chDel">ลบตัวละคร</button></div></section>`;
}
function editForm() {
  const c = cur;
  return `<form class="ad-sec ch-form" id="chForm"><h2>แก้ข้อมูล</h2>
    <label>ชื่อ<input name="name" value="${esc(c.name)}" maxlength="40" required></label><label>ชื่ออังกฤษ<input name="en" value="${esc(c.en)}" maxlength="40"></label>
    ${F.map(([k, l]) => `<label>${l}<input name="${k}" value="${esc(c[k])}" ${k === 'cm' ? 'type="number" inputmode="numeric" min="50" max="300"' : 'maxlength="120"'}></label>`).join('')}
    ${LS.map(([k, l]) => `<label>${l} <small>(บรรทัดละข้อ)</small><textarea name="${k}" rows="4">${esc((c[k] || []).join('\n'))}</textarea></label>`).join('')}
    <label>ประวัติ<textarea name="bio" rows="6" maxlength="1500">${esc(c.bio)}</textarea></label>
    <label>โน้ตของคุณ<textarea name="note" rows="4" maxlength="3000" placeholder="ไอเดียตอน บทพูด เรื่องที่อยากเล่า">${esc(c.note)}</textarea></label>
    <div class="ad-btns"><button class="btn primary sm" id="chSave">บันทึก</button><button type="button" class="mini" id="chCancel">ยกเลิก</button></div></form>`;
}
const drawInfo = () => { $('#chInfo').innerHTML = info(); document.querySelectorAll('[data-dt]').forEach(b => b.setAttribute('aria-current', b.dataset.dt === dtab ? 'page' : 'false')); stage(); mid(); };
function drawOne() {
  const c = cur, T = turns(), D = DT(); if (!D.some(x => x[0] === dtab)) dtab = 'bio';
  $('#chSub').textContent = 'เห็นเฉพาะคุณ' + (c.updated ? ' · แก้ล่าสุด ' + String(c.updated).slice(0, 10) : ''); document.title = c.name + ' · ตัวละคร';
  const i = list.findIndex(x => x.id === c.id), pv = list[(i - 1 + list.length) % list.length], nx = list[(i + 1) % list.length];
  $('#ch').innerHTML = `<div class="ch-nav"><button type="button" class="mini" id="chBack">‹ กลับ</button>${list.length > 1 && pv && nx ? `<span><button type="button" class="mini" data-id="${esc(pv.id)}">‹ ${esc(pv.name)}</button><button type="button" class="mini" data-id="${esc(nx.id)}">${esc(nx.name)} ›</button></span>` : ''}</div>
  <section class="ch-stage" style="background:${col(c.bg, '#eee')}"><div class="ch-h"><b style="color:${col(c.color, '#333')}">${esc(c.name)}</b><span>${esc(c.role || c.en || '')}</span></div>${c.quote ? `<p class="ch-say">“${esc(c.quote)}”</p>` : ''}
    <div id="chImg" class="ch-img"></div><p id="chLab" class="ch-lab" role="status"></p>
    ${T.length > 1 ? `<div class="ch-rot"><button type="button" id="chL" aria-label="หมุนไปทางซ้าย">‹</button><input type="range" id="chRot" min="0" max="${T.length - 1}" step="1" value="0" aria-label="หมุนตัวละคร"><button type="button" id="chR" aria-label="หมุนไปทางขวา">›</button></div>` : ''}
    <ul class="ch-facts">${[c.age, c.cm && c.cm + ' ซม.', c.wt && c.wt + ' กก.', c.blood && 'กรุ๊ป ' + c.blood, c.mbti].filter(Boolean).map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>
  <nav class="ch-tabs ch-dt" aria-label="ข้อมูลตัวละคร">${D.map(([k, t]) => `<button type="button" data-dt="${k}">${t}</button>`).join('')}</nav>
  <div id="chInfo" class="ch-info"></div>`;
  drawInfo();
  const im = $('#chImg'); let x0 = null;   // ลากหมุน
  im.onpointerdown = e => { if (T.length < 2) return; x0 = e.clientX; im.setPointerCapture(e.pointerId); };
  im.onpointermove = e => { if (x0 == null) return; const s = Math.trunc((e.clientX - x0) / 36); if (s) { x0 = e.clientX; turn(s); } };
  im.onpointerup = im.onpointercancel = () => { x0 = null; };
}
async function openOne(id) {
  if (!cur) back = scrollY;
  const c = by(id), old = cur; if (!c && !old) return;
  $('#ch').innerHTML = `<section class="ch-stage" style="background:${col(c && c.bg, '#eee')}"><div class="ch-h"><b style="color:${col(c && c.color, '#333')}">${esc(c ? c.name : '')}</b></div><div class="ch-img">${c ? img(c.front, c.name) : ''}</div><p class="ch-lab">กำลังเปิดประวัติ…</p></section>`; scrollTo(0, 0);
  try { const r = (await api('get', { id })).char; if (location.hash !== '#c=' + id) return; cur = r; vi = 0; face = -1; edit = false; drawOne(); }
  catch (e) { await uiAlert(e.message); history.replaceState(null, '', '#' + tab); route(); }
}
// ที่อยู่หน้า: #fam = แท็บ · #c=รหัส = ตัวละคร → ปุ่มย้อนกลับของเครื่องใช้ได้
const leave = async () => !edit || (await askOk('ทิ้งที่แก้ไว้?', { ok: 'ทิ้ง', danger: true }));
function route() {
  const h = location.hash.slice(1), m = /^c=([a-z0-9-]{2,24})$/.exec(h);
  if (m) return cur && cur.id === m[1] ? null : openOne(m[1]);
  const was = !!cur; tab = TABS.some(t => t[0] === h) ? h : 'all'; drawList(); scrollTo(0, was ? back : 0);
}
async function go(id) { if (!(await leave())) return; edit = false; location.hash = 'c=' + id; }

/* ---------- โหลด: ใช้ของในเครื่องก่อน แล้วค่อยดึงใหม่ ---------- */
const CK = 'mk-chars';
async function fetchAll() {
  const [a, b] = await Promise.all([api('list'), api('meta').catch(() => ({ meta: null }))]); list = a.chars || []; meta = b.meta;
  try { await (await caches.open(CK)).put('/' + CK, new Response(JSON.stringify({ list, meta }))); } catch (e) {}
}
async function load() {
  let had = false;
  try { const r = await (await caches.open(CK)).match('/' + CK); if (r) { const d = await r.json(); list = d.list || []; meta = d.meta; had = list.length > 0; if (had) route(); } } catch (e) {}
  const old = had ? JSON.stringify([list.map(c => c.updated), !!meta]) : '';
  try { await fetchAll(); if (!had || (!cur && old !== JSON.stringify([list.map(c => c.updated), !!meta]))) route(); }
  catch (e) {
    if (/API key|ไม่ถูกต้อง|เข้าสู่ระบบ|เฉพาะ|ไม่ใช่/.test(e.message)) { had = false; list = []; cur = null; try { await caches.delete(CK); } catch (x) {} }   // 🔐 ไม่ใช่เจ้าของแล้ว = ล้างของที่ค้างในเครื่อง
    if (had) return; $('#chSub').textContent = 'เห็นเฉพาะคุณ'; $('#ch').innerHTML = `<section class="ad-sec"><p class="st-mute">โหลดไม่ได้: ${esc(e.message)}</p></section>`; }
}
function dl(blob, name) { const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 9000); }
async function png() {
  const f = face >= 0 ? cur.art.faces[face] : cur.art.views[vi], b = vbH(f[1]), k = 1600 / b.h, im = new Image();
  im.src = src(f[1].replace('<svg ', `<svg width="${Math.round(b.w * k)}" height="1600" `)); await im.decode();
  const c = document.createElement('canvas'); c.width = Math.round(b.w * k); c.height = 1600; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
  c.toBlob(x => x ? dl(x, `${cur.name} ${f[0]}.png`) : uiAlert('บันทึกภาพไม่ได้'), 'image/png');
}
addEventListener('hashchange', route);
document.addEventListener('toggle', e => { const d = e.target; if (!d.classList || !d.classList.contains('ch-acc')) return; const k = d.dataset.key; if (d.open) { openSet.add(k); const b = d.querySelector('.ch-in'); if (!b.innerHTML && inner[k]) { b.innerHTML = inner[k](); mid(); } } else openSet.delete(k); }, true);
document.addEventListener('keydown', e => { const g = e.target.closest && e.target.closest('g[data-go]'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); go(g.dataset.go); } });
document.addEventListener('click', async e => {
  const g = e.target.closest('g[data-go]'); if (g) return go(g.dataset.go);
  const t = e.target.closest('button'); if (!t || !t.closest('main,header')) return;
  const D = t.dataset;
  if (t.id === 'chRe') { if (!(await leave())) return; edit = false; $('#chSub').textContent = 'เห็นเฉพาะคุณ · กำลังโหลด…'; const id = cur && cur.id; try { await fetchAll(); } catch (x) { return uiAlert(x.message); } if (id) { cur = null; return openOne(id); } return drawList(); }
  if (D.id) return go(D.id);
  if (D.tab) { if (D.tab === tab) return scrollTo({ top: 0, behavior: 'smooth' }); location.hash = D.tab; return; }
  if (D.dt) { if (!(await leave())) return; edit = false; dtab = D.dt; return drawInfo(); }
  if (D.set) { const x = t.parentNode.scrollLeft; if (D.set === 'grp') grp = D.v; else kind[D.set] = D.v; body(); const n = document.querySelector(`[data-set="${D.set}"]`); if (n) n.parentNode.scrollLeft = x; return; }
  if (D.open) { openSet.add(D.open); return body(); }
  if (D.face) { face = face === +D.face ? -1 : +D.face; stage(); return $('.ch-stage').scrollIntoView({ block: 'start', behavior: 'smooth' }); }
  if (D.wear) { face = -1; vi = +D.wear; stage(); return $('.ch-stage').scrollIntoView({ block: 'start', behavior: 'smooth' }); }
  switch (t.id) {
    case 'chBack': if (!(await leave())) return; edit = false; location.hash = tab; return;
    case 'chL': return turn(-1); case 'chR': return turn(1);
    case 'chImp': return $('#chFile').click();
    case 'chEdit': edit = true; drawInfo(); return $('#chForm').scrollIntoView({ block: 'start' });
    case 'chCancel': edit = false; drawInfo(); return;
    case 'chPng': return png().catch(() => uiAlert('บันทึกภาพไม่ได้'));
    case 'chExp': { t.disabled = true; try { const a = []; for (const c of list) { $('#chProg').textContent = `กำลังรวม ${c.name}`; a.push((await api('get', { id: c.id })).char); } dl(new Blob([JSON.stringify({ app: 'maewkwak-chars', v: 1, chars: a, meta })], { type: 'application/json' }), 'ตัวละครแก๊งแมวกวัก.json'); $('#chProg').textContent = 'สำรองแล้ว'; } catch (x) { uiAlert(x.message); } t.disabled = false; return; }
    case 'chDel': if (!(await askOk(`ลบ ${cur.name}?\nไฟล์ไปอยู่ถังขยะไดรฟ์ กู้ได้ 30 วัน`, { ok: 'ลบ', danger: true }))) return; t.disabled = true; try { list = (await api('del', { id: cur.id })).chars || []; location.hash = tab; } catch (x) { t.disabled = false; uiAlert(x.message); } return;
  }
});
let qt = 0;
document.addEventListener('input', e => {
  if (e.target.id === 'chRot') { face = -1; vi = turns()[+e.target.value] || 0; stage(); }
  if (e.target.id === 'chQ') { clearTimeout(qt); qt = setTimeout(() => { q = e.target.value.trim().toLowerCase(); body(); }, 160); }
});
document.addEventListener('change', e => {
  const t = e.target; if (t.id === 'chFile' && t.files.length) { importFiles([...t.files]); t.value = ''; }
  if (t.dataset.sel === 'sex') { sex = t.value; body(); } if (t.dataset.sel === 'sort') { sort = t.value; body(); }
});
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
