/* 🧩 ตัวเกมจับคู่แมว — ใช้ร่วมกันทั้งหน้าเว็บ (mkpair.js) และหลังบ้าน (Gacha.gs ช่วง PAIR-ENGINE)
 * ห้ามแก้ใน Gacha.gs ตรงๆ: แก้ที่นี่แล้วรัน `python3 tools_game_sync.py` (คัดลอกไป Gacha.gs) · check.sh ตรวจว่าซิงก์
 * กระดาน 6×9 = 54 ไพ่ 12 หน้า (หน้า 0–2 มีละ 6 · 3–11 มีละ 4) · ต่อเส้นหักมุมไม่เกิน 2 ครั้ง ผ่านช่องว่าง/อ้อมขอบ
 * ทุกการสุ่ม (วางกระดาน · สลับเองตอนไม่มีคู่ · กดสลับ) ใช้ตัวสุ่มตัวเดียวจาก seed ตามลำดับ → หลังบ้านเล่นซ้ำได้ตรงทุกตา */
var PAIR = { COLS: 6, ROWS: 9, SEC: 120, HINTS: 3, MIXES: 1, COMBO_MS: 4000, MEDAL: { b: 250, g: 550 } };
function pairRng(seed) { var s = seed | 0; return function () { s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function pairCount(k) { return k < 3 ? 6 : 4; }
function pairPath(g, a, b) {
  var C = PAIR.COLS, R = PAIR.ROWS, W = C + 2, H = R + 2;
  var at = function (x, y) { return (x < 1 || y < 1 || x > C || y > R) ? null : g[(y - 1) * C + (x - 1)]; };
  var sx = a % C + 1, sy = Math.floor(a / C) + 1, tx = b % C + 1, ty = Math.floor(b / C) + 1;
  var D = [[1, 0], [-1, 0], [0, 1], [0, -1]], best = {}, q = [];
  for (var d = 0; d < 4; d++) q.push([sx, sy, d, 0, [[sx, sy]]]);
  while (q.length) {
    var it = q.shift(), x = it[0], y = it[1], dd = it[2], t = it[3], pts = it[4], nx = x + D[dd][0], ny = y + D[dd][1];
    if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
    if (nx === tx && ny === ty) return pts.concat([[nx, ny]]);
    if (at(nx, ny) !== null) continue;
    var key = nx + ',' + ny + ',' + dd; if (key in best && best[key] <= t) continue; best[key] = t;
    for (var d2 = 0; d2 < 4; d2++) {
      if (d2 === (dd ^ 1)) continue;
      var t2 = t + (d2 === dd ? 0 : 1); if (t2 > 2) continue;
      var p2 = d2 === dd ? pts : pts.concat([[nx, ny]]);
      if (d2 === dd) q.unshift([nx, ny, d2, t2, p2]); else q.push([nx, ny, d2, t2, p2]);
    }
  }
  return null;
}
function pairFind(g) {
  for (var i = 0; i < g.length; i++) { if (g[i] === null) continue; for (var j = i + 1; j < g.length; j++) if (g[j] === g[i] && pairPath(g, i, j)) return [i, j]; }
  return null;
}
/** สลับเฉพาะช่องที่มีไพ่ จนมีคู่ให้เก็บ (≤50 ครั้ง) */
function pairShuffle(g, r) {
  var idx = [], vals = [];
  for (var i = 0; i < g.length; i++) if (g[i] !== null) { idx.push(i); vals.push(g[i]); }
  for (var n = 0; n < 50; n++) {
    for (var k = vals.length - 1; k > 0; k--) { var j = Math.floor(r() * (k + 1)), tmp = vals[k]; vals[k] = vals[j]; vals[j] = tmp; }
    for (var m = 0; m < idx.length; m++) g[idx[m]] = vals[m];
    if (!idx.length || pairFind(g)) break;
  }
  return g;
}
/** กระดานเริ่มจาก seed (คืน {g, r} · r ใช้ต่อสำหรับสลับในรอบนั้น) */
function pairNew(seed) {
  var r = pairRng(seed), g = [];
  for (var k = 0; k < 12; k++) for (var n = 0; n < pairCount(k); n++) g.push(k);
  for (var i = g.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = g[i]; g[i] = g[j]; g[j] = t; }
  if (!pairFind(g)) pairShuffle(g, r);
  return { g: g, r: r };
}
function pairComboX(c) { return Math.min(4, 1 + Math.floor(c / 3)); }
function pairMedal(score, clear) { return clear && score >= PAIR.MEDAL.g ? 'g' : clear ? 's' : score >= PAIR.MEDAL.b ? 'b' : ''; }
/** ▶ เล่นซ้ำบันทึกของเครื่อง · log = [{a,b,t} เก็บคู่ | {x:1,t} แตะคู่หน้าเหมือนที่ต่อไม่ได้ | {h:1,t} ใบ้ | {m:1,t} สลับ] · t = มิลลิวินาทีนับจากเริ่ม เรียงจากน้อยไปมาก
 * คืน {ok, why?, score, pairs, maxC, clear, bonus, medal, end} */
function pairReplay(seed, log) {
  var st = pairNew(seed), g = st.g, r = st.r, end = PAIR.SEC * 1000;
  var score = 0, combo = 0, maxC = 0, pairs = 0, last = -1e9, hints = 0, mixes = 0, prevT = 0;
  for (var i = 0; i < (log || []).length; i++) {
    var e = log[i] || {}, t = Math.floor(Number(e.t) || 0);
    if (t < prevT || t > end) return { ok: false, why: 'time' }; prevT = t;
    if (e.h) { if (++hints > PAIR.HINTS) return { ok: false, why: 'hint' }; combo = 0; continue; }
    if (e.m) { if (++mixes > PAIR.MIXES) return { ok: false, why: 'mix' }; pairShuffle(g, r); continue; }
    if (e.x) { combo = 0; continue; }
    var a = Math.floor(Number(e.a)), b = Math.floor(Number(e.b));
    if (!(a >= 0 && b >= 0 && a < g.length && b < g.length) || a === b || g[a] === null || g[a] !== g[b] || !pairPath(g, a, b)) return { ok: false, why: 'move', i: i };
    combo = t - last < PAIR.COMBO_MS ? combo + 1 : 1; last = t; maxC = Math.max(maxC, combo);
    score += 10 * pairComboX(combo); pairs++;
    g[a] = null; g[b] = null;
    var left = false; for (var z = 0; z < g.length; z++) if (g[z] !== null) { left = true; break; }
    if (!left) { var bonus = Math.ceil((end - t) / 1000) * 2; score += bonus; return { ok: true, score: score, pairs: pairs, maxC: maxC, clear: true, bonus: bonus, medal: pairMedal(score, true), end: t }; }
    if (!pairFind(g)) pairShuffle(g, r);
  }
  return { ok: true, score: score, pairs: pairs, maxC: maxC, clear: false, bonus: 0, medal: pairMedal(score, false), end: end };
}
