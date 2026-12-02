// ทดสอบกฎปัดเศษฝั่งเว็บ (hk.js spread) + แอป (owe.js payerRoundUp) ให้ตรงกัน
const fs = require('fs'), path = require('path');
const grab = (file, name) => { const s = fs.readFileSync(path.join(__dirname, '..', file), 'utf8'); const i = s.indexOf('function ' + name + '('); let d = 0, j = s.indexOf('{', i); for (let k = j; k < s.length; k++) { if (s[k] === '{') d++; else if (s[k] === '}' && !--d) return s.slice(i, k + 1); } };
const spread = eval('(' + grab('hk.js', 'spread') + ')'), up = eval('(' + grab('owe.js', 'payerRoundUp') + ')');
let fail = 0; const ok = (c, m) => { if (!c) fail = 1; console.log((c ? '✅' : '❌') + ' ' + m); };
const L = n => Array.from({ length: n }, (_, i) => ({ key: 'k' + i }));
for (const [R, n] of [[10000, 3], [10050, 3], [9999, 7], [200, 3], [100, 2], [123456, 5]]) {
  const out = {}, l = L(n); spread(R, l, 'k0', () => 1, out);
  const v = l.map(p => out[p.key]); const s = v.reduce((a, b) => a + b, 0);
  ok(s === R && v[0] >= 0 && v.slice(1).every(x => x % 100 === 0), `เว็บ ${R / 100}฿/${n} = ${v.map(x => x / 100)} รวมครบ`);
  const r = up({ total: R, shares: Object.fromEntries(l.map(p => [p.key, R / n])) }, { method: 'equal', payer: 'k0' });
  ok(Object.values(r.shares).reduce((a, b) => a + b, 0) === R && l.slice(1).every(p => r.shares[p.key] === out[p.key] || Math.abs(r.shares[p.key] - out[p.key]) < 1e-9 || R / n % 100 === 0), `แอปตรงกับเว็บ (${l.map(p => r.shares[p.key] / 100)})`);
}
process.exitCode = fail;
// โหมดเมนู: คนจ่ายก่อนกินด้วย = เพื่อนปัดขึ้น คนจ่ายก่อนได้เศษ (ถ่วงตามยอดเมนู)
{ const out = {}, l = [{ key: 'me' }, { key: 'a' }, { key: 'b' }], sub = { me: 10050, a: 12025, b: 7925 };
  spread(30000, l, 'me', p => sub[p.key], out);
  ok(out.a % 100 === 0 && out.b % 100 === 0 && out.me + out.a + out.b === 30000 && out.me >= 0, 'เว็บโหมดเมนู ปัดขึ้น รวมครบ (' + [out.me, out.a, out.b].map(x => x / 100) + ')'); }
process.exitCode = fail;
