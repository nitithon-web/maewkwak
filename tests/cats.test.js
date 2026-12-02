// หมวดที่เดาจากคำในแอป (mcore.js KW) ต้องตรงกับหลังบ้าน (Money.gs MONEY_CATS)
const fs = require('fs'), path = require('path'), R = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const grab = (src, name) => { const i = src.indexOf(name); let d = 0, j = src.indexOf('{', i); for (let k = j; k < src.length; k++) { if (src[k] === '{') d++; else if (src[k] === '}' && !--d) return src.slice(j, k + 1); } };
const A = eval('(' + grab(R('mcore.js'), 'const KW =') + ')'), B = eval('(' + grab(R('apps-script/Money.gs'), 'const MONEY_CATS =') + ')');
const sig = o => JSON.stringify(Object.keys(o).map(t => [t, o[t].map(x => [x[0], x[1].source, x[1].flags])]));
const same = sig(A) === sig(B);
console.log((same ? '✅' : '❌') + ' หมวดเดาจากคำ แอป = หลังบ้าน');
process.exitCode = same ? 0 : 1;
