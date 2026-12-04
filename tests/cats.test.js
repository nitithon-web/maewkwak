// หมวดที่เดาจากคำในแอป (mcore.js KW) ต้องตรงกับหลังบ้าน (Money.gs MONEY_CATS)
const fs = require('fs'), path = require('path'), R = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const grab = (src, name) => { const i = src.indexOf(name); let d = 0, j = src.indexOf('{', i); for (let k = j; k < src.length; k++) { if (src[k] === '{') d++; else if (src[k] === '}' && !--d) return src.slice(j, k + 1); } };
const A = eval('(' + grab(R('mcore.js'), 'const KW =') + ')'), B = eval('(' + grab(R('apps-script/Money.gs'), 'const MONEY_CATS =') + ')');
const sig = o => JSON.stringify(Object.keys(o).map(t => [t, o[t].map(x => [x[0], x[1].source, x[1].flags])]));
const TA = eval('(' + grab(R('mcore.js'), 'const CAT_TREE =') + ')'), TB = eval('(' + grab(R('apps-script/Money.gs'), 'const MONEY_TREE =') + ')');
const names = T => new Set(['out', 'in'].flatMap(t => T[t].flatMap(g => [t + ':' + g[0]].concat(g[2].map(x => t + ':' + x[0])))));
const kwOk = ['out', 'in'].every(t => A[t].every(x => names(TA).has(t + ':' + x[0])));
const same = sig(A) === sig(B) && JSON.stringify(TA) === JSON.stringify(TB) && kwOk;
if (!kwOk) console.log('❌ มีคำเดาที่ชี้ไปหมวดที่ไม่อยู่ในต้นไม้');
console.log((same ? '✅' : '❌') + ' หมวด + คำเดา แอป = หลังบ้าน');
process.exitCode = same ? 0 : 1;
