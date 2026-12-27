/* แมวกวัก — 💬 แจ้งปัญหา / เสนอแนะ (ใช้ร่วมกันทั้งแอปและเว็บหาร · โหลดตอนกดเท่านั้น)
 * MKFb.open({ send: async payload => ({id, thanked}), page, cv, bill, kind })
 * payload = {kind:'bug'|'idea', text, img?, mime?, page, cv, ua, errs[], bill}
 * ไม่ส่งรายการเงิน · error ล่าสุดอ่านจาก sessionStorage 'mk:errs' (hub.js / hk.js เก็บไว้) */
(() => {
  if (window.MKFb) return;
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const MAX = 1000;
  const CSS = `
.mkfb{border:0;padding:0;margin:auto auto 0;width:min(520px,100%);max-height:92vh;border-radius:20px 20px 0 0;background:#fffdf8;color:#1c1f1c;font:500 15px/1.5 'IBM Plex Sans Thai Looped',Anuphan,system-ui,sans-serif;box-shadow:0 -8px 30px rgba(0,0,0,.18);overflow:auto}
@media (min-width:600px){.mkfb{margin:auto;border-radius:20px}}
.mkfb::backdrop{background:rgba(20,22,20,.45)}
.mkfb-in{padding:18px 18px calc(18px + env(safe-area-inset-bottom))}
.mkfb-hd{display:flex;align-items:center;gap:10px;margin-bottom:12px}
.mkfb-hd h2{font:700 19px/1.3 Anuphan,system-ui,sans-serif;margin:0;flex:1}
.mkfb-x{all:unset;cursor:pointer;width:44px;height:44px;display:grid;place-items:center;border-radius:12px;font-size:18px;color:#5f645e}
.mkfb-x:focus-visible,.mkfb button:focus-visible,.mkfb textarea:focus-visible{outline:2px solid #c8551d;outline-offset:2px}
.mkfb-kind{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px}
.mkfb-kind button{all:unset;box-sizing:border-box;cursor:pointer;min-height:56px;border:1.5px solid #d9ddd4;border-radius:14px;padding:8px 12px;text-align:center;font:600 15px/1.3 Anuphan,system-ui,sans-serif;background:#fff}
.mkfb-kind button small{display:block;font:500 12px/1.3 'IBM Plex Sans Thai Looped',system-ui,sans-serif;color:#5f645e;margin-top:2px}
.mkfb-kind button[aria-pressed="true"]{border-color:#1c1f1c;background:#1c1f1c;color:#fff}
.mkfb-kind button[aria-pressed="true"] small{color:#d8dbd4}
.mkfb label.mkfb-l{display:block;font:600 14px Anuphan,system-ui,sans-serif;margin:4px 0 6px}
.mkfb textarea{box-sizing:border-box;width:100%;min-height:120px;resize:vertical;border:1.5px solid #d9ddd4;border-radius:14px;padding:12px;font:inherit;color:inherit;background:#fff}
.mkfb-cnt{text-align:right;font-size:12px;color:#5f645e;margin-top:2px}
.mkfb-cnt.over{color:#b3261e}
.mkfb-img{display:flex;align-items:center;gap:10px;margin:8px 0 12px}
.mkfb-img button{all:unset;cursor:pointer;box-sizing:border-box;min-height:44px;padding:8px 14px;border:1.5px dashed #b9bdb4;border-radius:12px;font:600 14px Anuphan,system-ui,sans-serif}
.mkfb-img img{width:56px;height:56px;object-fit:cover;border-radius:10px;border:1px solid #d9ddd4}
.mkfb-img .rm{border-style:solid;min-height:44px;padding:8px 12px;font-size:13px}
.mkfb-note{font-size:12.5px;color:#5f645e;background:#f4f2ec;border-radius:12px;padding:10px 12px;margin:0 0 14px}
.mkfb-err{color:#b3261e;font-size:14px;margin:0 0 10px}
.mkfb-mine{all:unset;cursor:pointer;box-sizing:border-box;display:flex;align-items:center;gap:8px;width:100%;min-height:44px;padding:8px 12px;margin:-4px 0 12px;border-radius:12px;background:#f4f2ec;font:600 14px Anuphan,system-ui,sans-serif}
.mkfb-mine span{margin-left:auto;color:#5f645e;font-weight:500}
.mkfb-back{all:unset;cursor:pointer;min-height:44px;display:inline-flex;align-items:center;padding:0 8px 0 0;font:600 14px Anuphan,system-ui,sans-serif;color:#5f645e}
.mkfb-li{border:1.5px solid #e3e0d8;border-radius:14px;padding:12px;margin:0 0 10px;background:#fff;overflow:hidden}
.mkfb-sc{margin:-12px -12px 10px}
.mkfb-li .t{margin:6px 0 8px;font-size:14px;white-space:pre-wrap;word-break:break-word}
.mkfb-li .m{display:flex;align-items:center;gap:8px;font-size:12px;color:#5f645e}
.mkfb-st{display:inline-block;font:600 12.5px Anuphan,system-ui,sans-serif;padding:3px 10px;border-radius:99px}
.mkfb-st.new{background:#fde7d9;color:#8a3a12}.mkfb-st.doing{background:#fff1c7;color:#6b4b00}.mkfb-st.done{background:#e3f0e4;color:#2f6b3e}.mkfb-st.skip{background:#eceae4;color:#5f645e}
.mkfb-st.idea.new{background:#efe6fb;color:#5b2f9a}.mkfb-st.idea.done{background:#fff0c2;color:#7a5200}
.mkfb-dots{display:flex;gap:4px;margin-left:auto}.mkfb-dots i{width:22px;height:5px;border-radius:3px;background:#e3e0d8}.mkfb-dots i.on{background:#2f8a4a}.mkfb-dots.bug i.on.p{background:#d6453d}.mkfb-dots.idea i.on.p{background:#8e5bd1}.mkfb-dots.idea i.on{background:#e0a63a}
.mkfb-note2{font-size:13px;background:#f1f8f2;border-radius:10px;padding:8px 10px;margin-top:8px}
.mkfb-empty{text-align:center;color:#5f645e;padding:24px 8px}
.mkfb-ok .mkfb-mine{margin:4px 0 10px;justify-content:center}
.mkfb-go{all:unset;box-sizing:border-box;cursor:pointer;display:block;width:100%;text-align:center;min-height:50px;padding:13px;border-radius:14px;background:#1c1f1c;color:#fff;font:700 16px Anuphan,system-ui,sans-serif}
.mkfb-go[disabled]{opacity:.5;cursor:default}
.mkfb-ok{text-align:center;padding:8px 4px 4px}
.mkfb-ok .art{margin:-18px -18px 10px;border-radius:20px 20px 0 0;overflow:hidden}
.mkfb-ok .art .fbart{border-radius:20px 20px 0 0}
.mkfb-ok h3{font:700 20px/1.35 Anuphan,system-ui,sans-serif;margin:4px 0 6px}
.mkfb-ok p{margin:0 0 6px;color:#3d423c}
.mkfb-ok .ref{font-size:12.5px;color:#5f645e;margin-bottom:16px}
@media (prefers-color-scheme: dark){
.mkfb{background:#1a1e1b;color:#eef0ec}
.mkfb-kind button,.mkfb textarea{background:#232825;border-color:#3a403b;color:#eef0ec}
.mkfb-kind button small,.mkfb-cnt,.mkfb-x,.mkfb-ok .ref{color:#a9aea7}
.mkfb-kind button[aria-pressed="true"]{background:#eef0ec;color:#1a1e1b;border-color:#eef0ec}
.mkfb-kind button[aria-pressed="true"] small{color:#454a44}
.mkfb-note,.mkfb-mine{background:#232825;color:#d5d9d2}
.mkfb-li{background:#232825;border-color:#3a403b}
.mkfb-note2{background:#1f3a26}
.mkfb-mine span,.mkfb-back,.mkfb-li .m{color:#a9aea7}
.mkfb-go{background:#eef0ec;color:#1a1e1b}
.mkfb-img button{border-color:#4a504b}
.mkfb-ok p{color:#cfd3cc}
}`;
  let css = false;
  function addCss() {
    if (css) return; css = true;
    const st = document.createElement('style'); st.id = 'mkfbCss'; st.textContent = CSS; document.head.appendChild(st);
    try { if (window.hubTheme) hubTheme.set(hubTheme.get()); } catch (e) {}   // แอปตั้งโหมดสีเอง = ให้แผ่นนี้ตามด้วย
  }
  const dev = () => {
    const u = navigator.userAgent || '';
    const os = /iPhone|iPad/.test(u) ? 'iPhone/iPad' : /Android/.test(u) ? 'Android' : /Mac/.test(u) ? 'Mac' : /Windows/.test(u) ? 'Windows' : 'เครื่องอื่น';
    return os + (/Line\//.test(u) ? ' · ใน LINE' : (matchMedia('(display-mode: standalone)').matches ? ' · แอปบนหน้าจอ' : ' · เบราว์เซอร์'));
  };
  const errs = () => { try { return (JSON.parse(sessionStorage.getItem('mk:errs') || '[]') || []).slice(-3); } catch (e) { return []; } };
  /** ย่อรูปให้ยาวสุด 1400px · JPEG ไม่เกิน ~900KB (base64) */
  function shrink(file) {
    return new Promise((ok, no) => {
      if (!/^image\//.test(file.type)) return no(new Error('แนบได้เฉพาะรูปภาพ'));
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = () => {
        const k = Math.min(1, 1400 / Math.max(img.naturalWidth, img.naturalHeight));
        const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
        const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
        let q = .82, d = c.toDataURL('image/jpeg', q);
        while (d.length > 900000 && q > .4) { q -= .1; d = c.toDataURL('image/jpeg', q); }
        ok(d);
      };
      img.onerror = () => { URL.revokeObjectURL(url); no(new Error('เปิดรูปนี้ไม่ได้ ลองรูปอื่นนะ')); };
      img.src = url;
    });
  }
  let artP = null;
  const art = () => window.FBART ? Promise.resolve() : (artP = artP || new Promise(ok => {
    const me = document.querySelector('script[src*="mkfb.js"]'), q = me ? (me.getAttribute('src').split('?')[1] || '') : '';
    const sc = document.createElement('script'); sc.src = 'fbart.js' + (q ? '?' + q : ''); sc.onload = ok; sc.onerror = () => { artP = null; ok(); }; document.head.appendChild(sc);
  }));
  function open(o) {
    o = o || {};
    addCss(); art();
    const st = { kind: o.kind === 'idea' ? 'idea' : 'bug', text: '', img: '' };
    const d = document.createElement('dialog');
    d.className = 'mkfb'; d.setAttribute('aria-labelledby', 'mkfbT');
    const close = () => { try { d.close(); } catch (e) {} d.remove(); };
    const ph = () => st.kind === 'bug' ? 'เช่น กดปุ่มจ่ายแล้วหน้าค้าง · ยอดในบิลไม่ตรง · ขึ้นข้อความแปลกๆ' : 'เช่น อยากให้แยกบิลตามร้าน · อยากให้มีโหมดทริป';
    const paint = () => {
      const n = st.text.trim().length;
      d.innerHTML = `<div class="mkfb-in">
        <div class="mkfb-hd"><h2 id="mkfbT">แจ้งปัญหา / เสนอแนะ</h2><button type="button" class="mkfb-x" data-x aria-label="ปิด">✕</button></div>
        ${o.mine ? `<button type="button" class="mkfb-mine" data-mine>📋 เรื่องที่ฉันแจ้ง<span>ดูสถานะ ›</span></button>` : ''}
        <div class="mkfb-kind" role="radiogroup" aria-label="เรื่องที่จะบอก">
          <button type="button" role="radio" data-k="bug" aria-pressed="${st.kind === 'bug'}" aria-checked="${st.kind === 'bug'}">🐞 เจอปัญหา<small>ใช้งานไม่ได้ ผิด หรือแปลก</small></button>
          <button type="button" role="radio" data-k="idea" aria-pressed="${st.kind === 'idea'}" aria-checked="${st.kind === 'idea'}">💡 อยากให้มี<small>ไอเดีย หรือสิ่งที่อยากให้ปรับ</small></button>
        </div>
        <label class="mkfb-l" for="mkfbTx">${st.kind === 'bug' ? 'เกิดอะไรขึ้น' : 'อยากให้มีอะไร'}</label>
        <textarea id="mkfbTx" maxlength="${MAX + 50}" placeholder="${E(ph())}">${E(st.text)}</textarea>
        <div class="mkfb-cnt${n > MAX ? ' over' : ''}" aria-live="polite">${n.toLocaleString('th-TH')} / ${MAX.toLocaleString('th-TH')}</div>
        <div class="mkfb-img">${st.img ? `<img src="${st.img}" alt="ภาพที่แนบ"><button type="button" class="rm" data-rm>เอารูปออก</button>` : `<button type="button" data-pick>📷 แนบภาพหน้าจอ (ไม่บังคับ)</button>`}<input type="file" accept="image/*" hidden></div>
        <p class="mkfb-note">แนบไปให้อัตโนมัติ: เวอร์ชัน ${E(String(o.cv || '-').replace(/^v(\d+)(\d)(\d)$/, '$1.$2.$3'))} · หน้า ${E(o.page || '-')} · ${E(dev())}${errs().length ? ' · ข้อผิดพลาดล่าสุด ' + errs().length + ' รายการ' : ''}${o.bill ? ' · รหัสบิล' : ''} — ไม่ส่งรายการเงินของคุณ</p>
        <p class="mkfb-err" role="alert" hidden></p>
        <button type="button" class="mkfb-go" data-go${n < 3 || n > MAX ? ' disabled' : ''}>ส่งให้แมวกวัก</button>
      </div>`;
      const tx = d.querySelector('textarea');
      tx.oninput = () => {
        st.text = tx.value; const m = st.text.trim().length, c = d.querySelector('.mkfb-cnt');
        c.textContent = m.toLocaleString('th-TH') + ' / ' + MAX.toLocaleString('th-TH'); c.classList.toggle('over', m > MAX);
        d.querySelector('[data-go]').disabled = m < 3 || m > MAX;
      };
      const fi = d.querySelector('input[type=file]');
      fi.onchange = async () => { const f = fi.files && fi.files[0]; if (!f) return; try { st.img = await shrink(f); paint(); } catch (e) { err(e.message); } };
    };
    const err = m => { const p = d.querySelector('.mkfb-err'); if (p) { p.textContent = m; p.hidden = !m; } };
    const done = r => {
      const bug = st.kind === 'bug';
      d.innerHTML = `<div class="mkfb-in mkfb-ok" role="status">
        <div class="art" aria-hidden="true">${window.FBART ? FBART.html(bug ? 'bugReport' : 'ideaSent') : ''}</div>
        <h3>${bug ? 'ขอบคุณที่แจ้งปัญหานะ' : 'ขอบคุณสำหรับคำแนะนำนะ'}</h3>
        <p>${bug ? 'ตำรวจเหมียวรับแจ้งความแล้ว 🚓 จะออกตามจับเต่าทองตัวนี้ให้' : 'แมวกวักได้รับใบสมัครไอเดียของคุณแล้ว 📮 จะอ่านทุกไอเดียอย่างตั้งใจ'}</p>
        <p>${r && r.thanked ? (bug ? 'ถ้าแก้เสร็จจะบอกในแชท LINE แมวกวัก พร้อมรางวัลตั๋วสุ่มการ์ดแมว 🎁' : 'ถ้าได้รับอนุมัติ ไอเดียจะได้เข้าชิงรางวัลเหมียวเบล 🏅 จะบอกในแชท LINE แมวกวัก') : (bug ? 'เรื่องนี้ถึงทีมแล้ว' : 'ไอเดียนี้ถึงทีมแล้ว')}</p>
        ${r && r.oaAdd ? `<a class="mkfb-mine mkfb-add" href="${E(r.oaAdd)}" target="_blank" rel="noopener" style="background:#06c755;color:#fff;flex-direction:column;gap:2px;padding:10px 12px;text-align:center"><b>➕ แอดแมวกวักเป็นเพื่อน</b><span style="margin:0;color:#eafff1;font-size:13px">รับข่าวทาง LINE เมื่อ${bug ? 'แก้เสร็จ' : 'ได้รับอนุมัติ'}</span></a>` : ''}
        <div class="ref">เลขเรื่อง ${E(r && r.id || '-')}</div>
        ${o.mine ? '<button type="button" class="mkfb-mine" data-mine>📋 ดูสถานะเรื่องที่ฉันแจ้ง</button>' : ''}
        <button type="button" class="mkfb-go" data-x>ปิด</button></div>`;
      d.querySelector('[data-x]').focus();
    };
    const ST = { bug: { new: '📋 รับแจ้งความแล้ว', doing: '🚓 กำลังตามจับ', done: '🔒 จับเข้าคุกแล้ว · แก้แล้ว', skip: 'ยังไม่ได้แก้ตอนนี้' }, idea: { new: '📮 รับใบสมัครแล้ว', doing: '📜 เข้าชิงเหมียวเบล', done: '🏅 ได้รางวัลเหมียวเบล', skip: 'เก็บไว้พิจารณาภายหลัง' } };
    const thd = a => { try { return new Date(String(a).slice(0, 10) + 'T00:00:00').toLocaleDateString('th-TH', { day: 'numeric', month: 'short' }); } catch (e) { return ''; } };
    async function mine() {
      d.innerHTML = `<div class="mkfb-in"><div class="mkfb-hd"><button type="button" class="mkfb-back" data-new>‹ แจ้งเรื่องใหม่</button><h2 id="mkfbT" style="text-align:center">เรื่องที่ฉันแจ้ง</h2><button type="button" class="mkfb-x" data-x aria-label="ปิด">✕</button></div><div class="mkfb-list" aria-live="polite"><p class="mkfb-empty">กำลังโหลด…</p></div></div>`;
      const box = d.querySelector('.mkfb-list');
      try {
        const [res] = await Promise.all([o.mine(), art()]);
        const L = (res || {}).mine || [];
        box.innerHTML = L.length ? L.map(x => {
          const k = x.kind === 'idea' ? 'idea' : 'bug', st = ST[k][x.status] ? x.status : 'new', n = { new: 1, doing: 2, done: 3, skip: 1 }[st];
          const sc = st === 'skip' || !window.FBART ? '' : FBART.html({ bug: { new: 'bugReport', doing: 'bugChase', done: 'bugDone' }, idea: { new: 'ideaSent', doing: 'ideaNom', done: 'ideaDone' } }[k][st]);
          return `<div class="mkfb-li">${sc ? `<div class="mkfb-sc" aria-hidden="true">${sc}</div>` : ''}<div class="m"><span class="mkfb-st ${k} ${st}">${ST[k][st]}</span>${st !== 'skip' ? `<span class="mkfb-dots ${k}" aria-label="ขั้น ${n} จาก 3">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}${i <= n && n < 3 ? ' p' : ''}"></i>`).join('')}</span>` : ''}</div>
            <p class="t">${k === 'idea' ? '💡' : '🐞'} ${E(x.text)}</p>
            ${x.note ? `<div class="mkfb-note2">${k === 'idea' ? '✨ สิ่งที่ทำแล้ว' : '🛠 สิ่งที่แก้'}: ${E(x.note)}</div>` : ''}
            ${x.rw ? `<div class="mkfb-note2" style="background:#fff4d6;color:#6b4b00">🎁 ได้รางวัลแล้ว รับตั๋วสุ่มการ์ดแมวได้ที่หน้ากิจกรรม → ภารกิจ</div>` : ''}
            <div class="m" style="margin-top:8px">${thd(x.at)} · ${E(x.id)}</div></div>`;
        }).join('') : '<p class="mkfb-empty">ยังไม่เคยแจ้งเรื่องไหน<br>เจอปัญหาหรือมีไอเดีย บอกแมวกวักได้เลย</p>';
      } catch (x) { box.innerHTML = `<p class="mkfb-err">${E(x && x.message || 'โหลดไม่สำเร็จ')}</p>`; }
    }
    d.addEventListener('click', async e => {
      if (e.target.closest('[data-mine]')) return mine();
      if (e.target.closest('[data-new]')) { paint(); return; }
      if (e.target === d || e.target.closest('[data-x]')) return close();
      const k = e.target.closest('[data-k]'); if (k) { st.kind = k.dataset.k; paint(); d.querySelector('textarea').focus(); return; }
      if (e.target.closest('[data-pick]')) return d.querySelector('input[type=file]').click();
      if (e.target.closest('[data-rm]')) { st.img = ''; paint(); return; }
      const go = e.target.closest('[data-go]');
      if (go && !go.disabled) {
        go.disabled = true; go.textContent = 'กำลังส่ง…'; err('');
        try {
          const r = await o.send({ kind: st.kind, text: st.text.trim().slice(0, MAX), img: st.img ? st.img.split(',')[1] : '', mime: st.img ? 'image/jpeg' : '',
            page: String(o.page || '').slice(0, 60), cv: String(o.cv || ''), ua: dev() + ' · ' + (navigator.userAgent || '').slice(0, 150), errs: errs(), bill: o.bill || '' });
          done(r);
        } catch (x) { go.disabled = false; go.textContent = 'ส่งให้แมวกวัก'; err(x && x.message || 'ส่งไม่สำเร็จ ลองใหม่อีกครั้ง'); }
      }
    });
    d.addEventListener('cancel', e => { e.preventDefault(); close(); });
    paint(); document.body.appendChild(d); d.showModal();
    if (o.startMine && o.mine) { mine(); return; }   // 📣 เปิดจากป้าย "เรื่องที่คุณแจ้งแก้แล้ว" = ไปหน้าสถานะเลย
    setTimeout(() => { const t = d.querySelector('textarea'); if (t) t.focus(); }, 50);
  }
  window.MKFb = { open: open };
})();
