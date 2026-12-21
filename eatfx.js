/* 🎊 แมวกวักจับฉลาก (กินไหนดี) — ฉากสุ่ม 6 แบบบนเวทีม่านแดงไฟทอง
 * EatFX.play(style, items[{n,e}], win, {title, how}) → Promise (ปิดเมื่อกด "เยี่ยม!" หรือ 8 วิ)
 * ผลมาจากหลังบ้านเสมอ (win) · ฉากแค่แสดง · style ว่าง/'auto' = แมวเลือกให้ · ลดการเคลื่อนไหว = ข้ามไปประกาศผล
 * โหลดตอนใช้ (hk.js eatFx()) · ห้ามใส่ใน hk.html */
(function () {
  const STY = [['slot', '🎰', 'สล็อตแมวกวัก'], ['wheel', '🎡', 'วงล้อนำโชค'], ['gacha', '🥚', 'ตู้กาชาปอง'], ['box', '📦', 'กล่องจับฉลาก'], ['lights', '💡', 'ไฟวิ่ง'], ['ang', '🧧', 'ซองแดงนำโชค']];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const ease = t => 1 - Math.pow(1 - t, 3);
  const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CSS = `
.rf{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:#1a0606;overflow:hidden;font-family:inherit;color:#fff;animation:rfIn .35s ease}
@keyframes rfIn{from{opacity:0}to{opacity:1}}
.rf-cur{position:absolute;top:0;bottom:0;width:26%;background:repeating-linear-gradient(90deg,#8e1010 0 14px,#b31616 14px 26px,#7a0c0c 26px 34px);box-shadow:inset -12px 0 24px rgba(0,0,0,.45);z-index:1}
.rf-cur.l{left:0;border-radius:0 0 60% 0}.rf-cur.r{right:0;border-radius:0 0 0 60%;box-shadow:inset 12px 0 24px rgba(0,0,0,.45)}
.rf-top{position:absolute;left:0;right:0;top:0;height:46px;background:repeating-linear-gradient(90deg,#b31616 0 30px,#8e1010 30px 60px);border-bottom:4px solid #e0a526;z-index:2;border-radius:0 0 50% 50%/0 0 26px 26px}
.rf-bulbs{position:absolute;left:8px;right:8px;top:54px;height:14px;display:flex;justify-content:space-between;z-index:2}
.rf-bulbs i{width:10px;height:10px;border-radius:50%;background:#ffd76a;box-shadow:0 0 10px #ffcf40;animation:rfB 1s infinite}
.rf-bulbs i:nth-child(2n){animation-delay:.5s}
@keyframes rfB{0%,100%{opacity:1}50%{opacity:.25}}
.rf-in{position:relative;z-index:3;width:min(92vw,400px);display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center;padding:84px 0 20px}
.rf-h{font-size:22px;font-weight:700;color:#ffd76a;text-shadow:0 2px 0 #6b0a0a,0 0 18px rgba(255,200,60,.5);letter-spacing:.5px}
.rf-sub{font-size:13px;opacity:.85;max-width:90%}
.rf-scene{position:relative;width:100%;min-height:300px;display:flex;align-items:center;justify-content:center}
.rf-say{font-size:15px;color:#ffe9a8;min-height:22px}
.rf-say i{animation:rfB .9s infinite;font-style:normal}.rf-say i:nth-child(2){animation-delay:.3s}.rf-say i:nth-child(3){animation-delay:.6s}
.rf-floor{position:absolute;left:0;right:0;bottom:0;height:18%;background:linear-gradient(#4a2a10,#2a1606);z-index:1;border-top:4px solid #e0a526}
.rf-spot{position:absolute;left:50%;top:-10%;width:140%;height:120%;transform:translateX(-50%);background:radial-gradient(ellipse at 50% 55%,rgba(255,240,180,.28),transparent 55%);z-index:2;pointer-events:none;opacity:.7}
.rf-cat{position:absolute;bottom:4%;width:86px;height:86px;z-index:4}
.rf-cat.l{left:2%}.rf-cat.r{right:2%;transform:scaleX(-1)}
.rf-cat.wave{animation:rfWave .5s ease-in-out infinite alternate}
@keyframes rfWave{from{transform:rotate(-4deg)}to{transform:rotate(4deg)}}
.rf-cat.r.wave{animation:rfWaveR .5s ease-in-out infinite alternate}
@keyframes rfWaveR{from{transform:scaleX(-1) rotate(-4deg)}to{transform:scaleX(-1) rotate(4deg)}}
/* slot */
.rf-slot{background:linear-gradient(#ffd76a,#c98d12);padding:12px;border-radius:22px;box-shadow:0 10px 0 #7a4f06,0 0 30px rgba(255,200,60,.35);position:relative}
.rf-win{width:250px;height:84px;overflow:hidden;border-radius:12px;background:#fff8e6;box-shadow:inset 0 8px 14px rgba(0,0,0,.25),inset 0 -8px 14px rgba(0,0,0,.25);position:relative}
.rf-win::after{content:'';position:absolute;left:0;right:0;top:50%;height:2px;background:rgba(179,22,22,.35)}
.rf-strip{will-change:transform}
.rf-cell{height:84px;display:flex;align-items:center;justify-content:center;gap:8px;font-size:22px;font-weight:700;color:#3a1a00;padding:0 10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rf-lever{position:absolute;right:-26px;top:6px;width:10px;height:70px;background:#ccc;border-radius:5px;transform-origin:bottom center;transition:transform .35s}
.rf-lever::before{content:'';position:absolute;top:-16px;left:-8px;width:26px;height:26px;border-radius:50%;background:#e23b3b;box-shadow:inset -4px -4px 0 rgba(0,0,0,.2)}
.rf-lever.pull{transform:rotate(38deg) scaleY(.7)}
/* wheel */
.rf-wheel-w{position:relative;width:280px;height:280px}
.rf-wheel{width:100%;height:100%;border-radius:50%;border:8px solid #ffd76a;box-shadow:0 0 0 4px #7a0c0c,0 0 30px rgba(255,200,60,.45);position:relative;transition:transform 4.6s cubic-bezier(.12,.62,.08,1)}
.rf-wl{position:absolute;left:50%;top:50%;width:46%;height:22px;margin-top:-11px;transform-origin:0 50%;display:flex;align-items:center;justify-content:flex-end;padding-right:12px;font-size:12px;font-weight:700;color:#3a1a00;white-space:nowrap;overflow:hidden}
.rf-hub{position:absolute;left:50%;top:50%;width:62px;height:62px;margin:-31px;border-radius:50%;background:radial-gradient(#fff4c8,#e0a526);border:4px solid #7a0c0c;display:grid;place-items:center;font-size:26px;z-index:2}
.rf-ptr{position:absolute;left:50%;top:-22px;transform:translateX(-50%);font-size:40px;z-index:3;filter:drop-shadow(0 3px 0 #7a0c0c)}
/* gacha */
.rf-gm{position:relative;width:210px;height:290px}
.rf-dome{position:absolute;left:15px;top:0;width:180px;height:180px;border-radius:50%;background:radial-gradient(circle at 35% 30%,rgba(255,255,255,.55),rgba(255,255,255,.12) 45%,rgba(255,255,255,.06));border:6px solid #ffd76a;overflow:hidden}
.rf-dome.shake .rf-cap{animation:rfJig .18s infinite alternate}
@keyframes rfJig{from{transform:translate(-3px,2px) rotate(-8deg)}to{transform:translate(3px,-3px) rotate(8deg)}}
.rf-cap{position:absolute;width:38px;height:38px;border-radius:50%;background:linear-gradient(var(--c) 50%,#fff8e6 50%);border:2px solid rgba(0,0,0,.15)}
.rf-body{position:absolute;left:5px;top:150px;width:200px;height:140px;background:linear-gradient(#d42a2a,#8e1010);border-radius:16px 16px 22px 22px;border:4px solid #ffd76a}
.rf-knob{position:absolute;left:68px;top:24px;width:56px;height:56px;border-radius:50%;background:#ffd76a;border:4px solid #7a4f06;transition:transform 1.4s ease-in-out}
.rf-knob::after{content:'';position:absolute;left:23px;top:4px;width:8px;height:40px;background:#7a4f06;border-radius:4px}
.rf-knob.turn{transform:rotate(720deg)}
.rf-tray{position:absolute;left:62px;bottom:10px;width:76px;height:34px;background:#3a0606;border-radius:10px}
.rf-drop{position:absolute;left:86px;top:200px;width:40px;height:40px;border-radius:50%;background:linear-gradient(#e0a526 50%,#fff8e6 50%);border:2px solid rgba(0,0,0,.2);opacity:0;z-index:5;transition:transform .9s cubic-bezier(.3,1.4,.5,1),opacity .2s}
.rf-drop.go{opacity:1;transform:translateY(42px)}
.rf-drop.big{transition:transform .6s;transform:translateY(-60px) scale(2.6)}
/* box */
.rf-box{position:relative;width:220px;height:250px}
.rf-bx{position:absolute;left:10px;bottom:0;width:200px;height:150px;background:linear-gradient(#d42a2a,#8e1010);border:5px solid #ffd76a;border-radius:10px;display:grid;place-items:center;font-size:42px;z-index:3}
.rf-bx::before{content:'';position:absolute;top:-5px;left:50px;width:100px;height:14px;background:#2a0404;border-radius:7px}
.rf-paw{position:absolute;left:78px;top:-40px;font-size:62px;z-index:2;transition:transform .7s ease}
.rf-paw.in{transform:translateY(120px)}
.rf-paw.shake{animation:rfJig .12s infinite alternate}
.rf-tk{position:absolute;left:60px;top:40px;width:100px;height:30px;background:#fff8e6;border:2px dashed #e0a526;border-radius:6px;z-index:2;opacity:0;transform:scaleY(.2);transition:all .6s}
.rf-tk.up{opacity:1;transform:translateY(-30px) scaleY(.3)}
.rf-fly{position:absolute;font-size:14px;color:#3a1a00;background:#fff8e6;padding:4px 8px;border-radius:6px;white-space:nowrap;z-index:1;transition:transform .8s ease-in,opacity .8s}
/* lights */
.rf-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;width:100%}
.rf-gc{background:#3a0b0b;border:2px solid #6b1a1a;border-radius:12px;padding:10px 4px;min-height:74px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font-size:12px;font-weight:600;transition:all .08s;overflow:hidden}
.rf-gc b{font-size:22px}
.rf-gc.hot{background:#ffd76a;color:#3a1a00;border-color:#fff;box-shadow:0 0 22px #ffcf40;transform:scale(1.06)}
/* ang */
.rf-angs{position:relative;width:300px;height:240px}
.rf-env{position:absolute;width:84px;height:110px;background:linear-gradient(#d42a2a,#a51414);border-radius:8px;border:2px solid #ffd76a;transition:transform .32s ease-in-out;box-shadow:0 6px 0 rgba(0,0,0,.25)}
.rf-env::before{content:'';position:absolute;left:0;right:0;top:0;height:44px;background:#b81818;clip-path:polygon(0 0,100% 0,50% 100%);border-bottom:2px solid #ffd76a}
.rf-env::after{content:'🐾';position:absolute;left:50%;top:30px;transform:translateX(-50%);width:30px;height:30px;border-radius:50%;background:#ffd76a;display:grid;place-items:center;font-size:15px}
.rf-env.pick{z-index:4;box-shadow:0 0 30px #ffcf40}
/* reveal */
.rf-rv{display:flex;flex-direction:column;align-items:center;gap:10px;animation:rfPop .55s cubic-bezier(.3,1.6,.5,1)}
@keyframes rfPop{from{transform:scale(.3);opacity:0}to{transform:scale(1);opacity:1}}
.rf-rk{font-size:15px;color:#ffe9a8}
.rf-card{background:linear-gradient(#fff8e6,#ffe6a0);color:#3a1a00;border-radius:22px;padding:18px 26px;border:5px solid #ffd76a;box-shadow:0 0 0 4px #7a0c0c,0 0 50px rgba(255,200,60,.7);max-width:320px}
.rf-card .e{font-size:56px;line-height:1.1}.rf-card .n{font-size:28px;font-weight:800;line-height:1.25;word-break:break-word}
.rf-ok{margin-top:6px;background:#ffd76a;color:#3a1a00;border:0;border-radius:999px;padding:12px 34px;font:inherit;font-weight:700;font-size:16px;min-height:48px;box-shadow:0 5px 0 #7a4f06;cursor:pointer}
.rf-coin{position:fixed;top:-40px;z-index:10000;font-size:26px;pointer-events:none;animation:rfFall linear forwards}
@keyframes rfFall{to{transform:translateY(110vh) rotate(720deg)}}
.rf-skip{position:absolute;right:12px;top:10px;z-index:6;background:rgba(0,0,0,.35);color:#fff;border:0;border-radius:999px;padding:6px 12px;font:inherit;font-size:12px;min-height:32px}
.rf .eat-ic{width:34px;height:34px;border-radius:10px;display:inline-grid;place-items:center;flex:none;background:color-mix(in srgb,var(--c) 18%,#fff8e6);color:var(--c)}
.rf .eat-ic svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.rf-wl .eat-ic{width:20px;height:20px;border-radius:6px;background:rgba(255,255,255,.7)}.rf-wl .eat-ic svg{width:14px;height:14px}
.rf-fly .eat-ic{width:18px;height:18px;border-radius:5px;vertical-align:middle}.rf-fly .eat-ic svg{width:13px;height:13px}
.rf-gc b{font-size:0}.rf-gc .eat-ic{width:36px;height:36px}
.rf-card .e{font-size:0}.rf-card .e .eat-ic{width:86px;height:86px;border-radius:24px;background:#fff;box-shadow:0 4px 0 rgba(0,0,0,.08)}.rf-card .e .eat-ic svg{width:58px;height:58px;stroke-width:2}
@media (prefers-reduced-motion:reduce){.rf,.rf *{animation:none!important;transition:none!important}}
`;
  function inject() { if (document.getElementById('rfcss')) return; const s = document.createElement('style'); s.id = 'rfcss'; s.textContent = CSS; document.head.appendChild(s); }
  /** เลือกไม่เกิน max ตัวเลือก (มีผู้ชนะเสมอ) สลับลำดับ → {list, wi} */
  function pick(items, w, max) {
    let idx = items.map((x, i) => i);
    if (idx.length > max) { const others = idx.filter(i => i !== w).sort(() => Math.random() - .5).slice(0, max - 1); idx = others.concat([w]); }
    idx.sort(() => Math.random() - .5);
    return { list: idx.map(i => items[i]), wi: idx.indexOf(w) };
  }
  const CAP_C = ['#e23b3b', '#e0a526', '#3b8fe2', '#3bbf6a', '#b05cd6', '#ff8a3d'];

  const SCENES = {
    async slot(sc, items, w) {
      const R = 7, L = items.length, seq = []; for (let r = 0; r < R; r++) items.forEach(x => seq.push(x));
      sc.innerHTML = `<div class="rf-slot"><div class="rf-win"><div class="rf-strip">${seq.map(x => `<div class="rf-cell"><span>${x.e}</span><span>${esc(x.n)}</span></div>`).join('')}</div></div><div class="rf-lever"></div></div>`;
      const st = sc.querySelector('.rf-strip'), lv = sc.querySelector('.rf-lever'), H = 84, to = ((R - 1) * L + w) * H;
      await wait(250); lv.classList.add('pull'); await wait(350); lv.classList.remove('pull');
      const D = 3800, t0 = performance.now();
      await new Promise(ok => { const f = now => { const t = Math.min(1, (now - t0) / D); st.style.transform = 'translateY(' + (-to * ease(t)) + 'px)'; if (t < 1) requestAnimationFrame(f); else ok(); }; requestAnimationFrame(f); });
      await wait(500);
    },
    async wheel(sc, items, w) {
      const P = pick(items, w, 12), n = P.list.length, seg = 360 / n, cols = ['#ffd76a', '#e23b3b', '#fff4c8', '#c41e1e'];
      const grad = P.list.map((x, i) => `${cols[i % (n % 2 && i === n - 1 ? 3 : 4)]} ${i * seg}deg ${(i + 1) * seg}deg`).join(',');
      sc.innerHTML = `<div class="rf-wheel-w"><div class="rf-ptr">🐾</div><div class="rf-wheel" style="background:conic-gradient(${grad})">${P.list.map((x, i) => `<div class="rf-wl" style="transform:rotate(${i * seg + seg / 2 - 90}deg);color:${i % 4 === 1 || i % 4 === 3 ? '#fff' : '#3a1a00'}">${x.e} ${esc(x.n.slice(0, 9))}</div>`).join('')}</div><div class="rf-hub">🐱</div></div>`;
      const wh = sc.querySelector('.rf-wheel');
      await wait(120);
      wh.style.transform = 'rotate(' + (360 * 7 + (360 - (P.wi * seg + seg / 2)) + (Math.random() - .5) * seg * .6) + 'deg)';
      await wait(4900);
    },
    async gacha(sc, items, w) {
      sc.innerHTML = `<div class="rf-gm"><div class="rf-dome">${Array.from({ length: 14 }, (_, i) => `<span class="rf-cap" style="--c:${CAP_C[i % 6]};left:${10 + (i * 37) % 130}px;top:${40 + ((i * 53) % 110)}px"></span>`).join('')}</div><div class="rf-body"><div class="rf-knob"></div><div class="rf-tray"></div></div><div class="rf-drop"></div></div>`;
      const dome = sc.querySelector('.rf-dome'), kn = sc.querySelector('.rf-knob'), dr = sc.querySelector('.rf-drop');
      await wait(200); dome.classList.add('shake'); kn.classList.add('turn');
      await wait(1600); dome.classList.remove('shake');
      dr.classList.add('go'); await wait(1000);
      dr.classList.add('big'); await wait(700);
    },
    async box(sc, items, w) {
      const fl = items.slice(0, 8);
      sc.innerHTML = `<div class="rf-box">${fl.map((x, i) => `<span class="rf-fly" style="left:${(i * 47) % 170}px;top:${-40 - (i % 3) * 26}px">${x.e} ${esc(x.n.slice(0, 8))}</span>`).join('')}<div class="rf-paw">🐾</div><div class="rf-tk"></div><div class="rf-bx">🐱</div></div>`;
      const fly = [...sc.querySelectorAll('.rf-fly')], paw = sc.querySelector('.rf-paw'), tk = sc.querySelector('.rf-tk');
      await wait(200);
      fly.forEach((f, i) => setTimeout(() => { f.style.transform = `translate(${100 - parseInt(f.style.left)}px, ${170 + Math.random() * 20}px) scale(.4)`; f.style.opacity = '0'; }, i * 140));
      await wait(1300); paw.classList.add('in'); await wait(700);
      paw.classList.add('shake'); await wait(1200); paw.classList.remove('shake'); paw.classList.remove('in');
      tk.classList.add('up'); await wait(800);
    },
    async lights(sc, items, w) {
      const P = pick(items, w, 12);
      sc.innerHTML = `<div class="rf-grid">${P.list.map(x => `<div class="rf-gc"><b>${x.e}</b><span>${esc(x.n.slice(0, 14))}</span></div>`).join('')}</div>`;
      const cs = [...sc.querySelectorAll('.rf-gc')], n = cs.length, total = n * 4 + P.wi;
      for (let s = 0; s <= total; s++) { cs.forEach(c => c.classList.remove('hot')); cs[s % n].classList.add('hot'); await wait(55 + Math.pow(s / total, 3) * 420); }
      await wait(600);
    },
    async ang(sc, items, w) {
      const n = Math.min(6, Math.max(3, items.length)), pos = i => ({ x: (i % 3) * 104, y: Math.floor(i / 3) * 124 });
      sc.innerHTML = `<div class="rf-angs">${Array.from({ length: n }, () => '<div class="rf-env"></div>').join('')}</div>`;
      const es = [...sc.querySelectorAll('.rf-env')]; let at = es.map((e, i) => i);
      const place = () => es.forEach((e, i) => { const p = pos(at[i]); e.style.transform = `translate(${p.x}px,${p.y}px)`; });
      place(); await wait(400);
      for (let r = 0; r < 9; r++) { const a = Math.floor(Math.random() * n); let b = Math.floor(Math.random() * n); if (b === a) b = (a + 1) % n; const t = at[a]; at[a] = at[b]; at[b] = t; place(); await wait(300 - r * 12); }
      const k = Math.floor(Math.random() * n), p = pos(at[k]);
      es[k].classList.add('pick'); es[k].style.transform = `translate(${p.x}px,${p.y - 26}px) scale(1.15)`;
      await wait(900);
    }
  };

  function coins() { for (let i = 0; i < 30; i++) { const c = document.createElement('span'); c.className = 'rf-coin'; c.textContent = i % 5 ? '🪙' : '✨'; c.style.left = Math.random() * 100 + 'vw'; c.style.animationDuration = 2 + Math.random() * 2 + 's'; c.style.animationDelay = Math.random() * .8 + 's'; document.body.appendChild(c); setTimeout(() => c.remove(), 5000); } }

  async function play(style, items, w, o) {
    inject(); o = o || {};
    const key = STY.some(s => s[0] === style) ? style : STY[Math.floor(Math.random() * STY.length)][0];
    const meta = STY.find(s => s[0] === key), win = items[w] || items[0];
    const root = document.createElement('div'); root.className = 'rf'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'แมวกวักจับฉลาก');
    root.innerHTML = `<div class="rf-spot"></div><div class="rf-top"></div><div class="rf-bulbs">${'<i></i>'.repeat(14)}</div><div class="rf-cur l"></div><div class="rf-cur r"></div><div class="rf-floor"></div>
      <img class="rf-cat l wave" src="jod.png?v=3" alt=""><img class="rf-cat r wave" src="jod-cheer.png?v=3" alt="">
      <button type="button" class="rf-skip">ข้าม ⏭</button>
      <div class="rf-in"><div class="rf-h">🎊 แมวกวักจับฉลาก 🎊</div><div class="rf-sub">${meta[1]} ${esc(meta[2])}${o.title ? ' · ' + esc(o.title) : ''}</div><div class="rf-scene"></div><div class="rf-say">${o.how === 'tie' ? 'คะแนนเสมอ แมวขอชี้ขาด' : 'กำลังลุ้น'}<i>.</i><i>.</i><i>.</i></div></div>`;
    document.body.appendChild(root);
    const sc = root.querySelector('.rf-scene');
    let skipped = false;
    root.querySelector('.rf-skip').onclick = () => { skipped = true; };
    if (!RM()) { let t = 0; try { await Promise.race([SCENES[key](sc, items, w), new Promise(r => { t = setInterval(() => { if (skipped) r(); }, 100); })]); } catch (e) { console.warn(e); } clearInterval(t); }
    root.querySelector('.rf-skip').remove();
    root.querySelector('.rf-say').textContent = '';
    sc.innerHTML = `<div class="rf-rv"><div class="rf-rk">🎉 ได้แล้ว!</div><div class="rf-card"><div class="e">${win.e}</div><div class="n">${esc(win.n)}</div></div><button type="button" class="rf-ok">เยี่ยม! 🐾</button></div>`;
    if (!RM()) coins();
    await new Promise(ok => { const done = () => { clearTimeout(t); root.remove(); ok(); }; const t = setTimeout(done, 9000); root.querySelector('.rf-ok').onclick = done; root.querySelector('.rf-ok').focus(); });
  }
  window.EatFX = { styles: STY, play: play };
})();
