// อ่านยอดเงินจากข้อความ: แอป (mcore.js + money.js) กับแชท LINE (Chat.gs + Money.gs) ต้องได้เหมือนกัน
const fs = require('fs'), path = require('path'), vm = require('vm'), R = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
let bad = 0, n = 0; const ok = (c, t) => { n++; if (!c) { bad++; console.log('❌ ' + t); } };
const mc = R('mcore.js'), ch = R('apps-script/Chat.gs'), mo = R('money.js'), mg = R('apps-script/Money.gs');
const cut = s => { const i = s.indexOf('const RX_ ='), j = s.indexOf('function moneyMany_('); return s.slice(i, s.indexOf('\n}\n', j) + 3); };
ok(cut(mc).trim() === cut(ch).trim(), 'ตัวมาสก์เลขใน mcore.js กับ Chat.gs ไม่เหมือนกัน');
const NOW = '2027-01-02T05:00:00Z';
class D extends Date { constructor(...a) { a.length ? super(...a) : super(NOW); } static now() { return Date.parse(NOW); } }
const a = { Date: D, qType: 'out', qCat: '' }; vm.createContext(a);
vm.runInContext(`const pad=x=>String(x).padStart(2,'0');const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());const today=()=>ymd(new Date());` + mc.slice(mc.indexOf('const normNum ='), mc.indexOf('const esc = s =>')) + mo.slice(mo.indexOf('function quickOf('), mo.indexOf("$('#qType')", mo.indexOf('function quickOf('))) + ';this.P=parseQuick;this.B=parseBaht;', a);
const b = {}; vm.createContext(b);
vm.runInContext(cut(ch) + `;const todayStr_=()=>'2027-01-02',addDays_=()=>'2027-01-01',moneyAll_=()=>[],moneyGuessCat_=()=>'',moneySave_=x=>x;this.SP=moneySplit_;this.MM=moneyMany_;` + mg.slice(mg.indexOf('function moneyFromChat_('), mg.indexOf('function moneyMonth_(')) + ';this.P=moneyFromChat_;', b);
[['120 ข้าว', 120, 'ข้าว'], ['50 บะหมี่', 50, 'บะหมี่'], ['120 บุฟเฟต์', 120, 'บุฟเฟต์'], ['ข้าว 2 จาน 120', 120], ['iPhone 15 32900', 32900], ['7-11 45', 45], ['100+50 ข้าว', 150, 'ข้าว'], ['รับประทานอาหาร 100', 100, 'รับประทานอาหาร', 'out'], ['รับ 500 ขายของ', 500, 'ขายของ', 'in'], ['1,250.50 ค่าไฟ', 1250.5, 'ค่าไฟ'], ['60 บาท กาแฟ', 60, 'กาแฟ'], ['กาแฟ 60บ.', 60, 'กาแฟ'], ['+300 คืนเงิน', 300, 'คืนเงิน', 'in'],
  ['1.5k ค่าโรงแรม', 1500, 'ค่าโรงแรม'], ['มัดจำรถ 2 หมื่น', 20000, 'มัดจำรถ'], ['1 แสน ดาวน์รถ', 100000], ['ค่าเทอม 3 พัน', 3000, 'ค่าเทอม'], ['กาแฟ ๖๐', 60, 'กาแฟ'], ['ปาร์ตี้ 31 ธ.ค. 1500', 1500], ['น้ำมัน 95 1000', 1000], ['ค่าห้อง 305 4500', 4500], ['ค่าห้อง 4500', 4500, 'ค่าห้อง'],
  ['เงินเดือนเข้า 30000', 30000, null, 'in'], ['ได้โบนัส 20000', 20000, null, 'in'], ['แม่ให้ 1000', 1000, null, 'in'], ['รับค่าจ้าง 1500', 1500, null, 'in'], ['ให้แม่ 2000', 2000, 'ให้แม่', 'out'], ['เงินเดือนแม่บ้าน 9000', 9000, null, 'out'], ['ข้าว 60 เมื่อวาน', 60, 'ข้าว'], ['25/12 ข้าว 60', 60, 'ข้าว'], ['ข้าว 60 25/12', 60, 'ข้าว'], ['เสื้อ 2 ตัว 500', 500], ['ตั๋วหนัง 2 ที่ 440', 440], ['ค่าน้ำ 95', 95, 'ค่าน้ำ']].forEach(([t, amt, note, type]) => {
  [['แอป', a.P(t)], ['แชท', b.P(t)]].forEach(([w, r]) => { ok(r && r.amount === amt, `${w} "${t}" ได้ ${r && r.amount} ควรเป็น ${amt}`); if (note) ok(r.note === note, `${w} "${t}" ชื่อ "${r.note}" ควรเป็น "${note}"`); if (type && !(w === 'แชท' && type === 'in')) ok(r.type === type, `${w} "${t}" ชนิด ${r.type}`); });
});
[['ไข่ 30 ฟอง 120',120,'out'],['ข้าวเหนียวหมูปิ้ง 5 ไม้ 50',50,'out'],['กาแฟ 250 กรัม 180',180,'out'],['รับยาที่โรงพยาบาล 300',300,'out'],['รับพัสดุ 459',459,'out'],['รับ 450',450,'in'],['รับทิป 60',60,'in'],['ถูกหวยกิน 500',500,'out'],['โบนัสพนักงาน 5000',5000,'out'],['ขายเสื้อได้ 450 บาท',450,'in'],['เสื้อ 590 ลดเหลือ 390',390,'out'],['ทอง 1 บาท 42000',42000,'out'],['ค่าธรรมเนียม 10.35',10.35,'out'],['วิ่ง 10k ค่าสมัคร 600',600,'out']].forEach(([t, v, ty]) => {
  [['แอป', a.P(t)], ['แชท', b.P(t)]].forEach(([w, r]) => ok(r && r.amount === v && (r.type || 'out') === ty, `${w} "${t}" ได้ ${r && r.type} ${r && r.amount}`)); ok(b.SP(t).length === 1, `แยกผิด "${t}"`); });
[['หมู 1/2 กิโล 90', ''], ['ค่างวด 3/10 2500', ''], ['เมื่อวานกินข้าว 50', '2027-01-01']].forEach(([t, d]) => ok((a.P(t).date === '2027-01-02' ? '' : a.P(t).date) === d, `วันที่ "${t}" ได้ ${a.P(t).date}`));
{ const M = t => b.MM(t, '2027-01-02').map(p => (p.type || 'out') + p.amount + (p.date ? '@' + p.date.slice(8) : '')).join(' ');
  [['รับ ขายเสื้อ 500 ขายรองเท้า 300', 'in500 in300'], ['เมื่อวาน ข้าวมัน 50 ชาเย็น 25', 'out50@01 out25@01'], ['ข้าว 60 กาแฟ 45 เมื่อวาน', 'out60@01 out45@01'], ['ตั๋วหนัง 240 ป๊อปคอร์น 2 ถัง 180', 'out240 out180'], ['เงินเดือน 20000, ค่าห้อง 4500', 'in20000 out4500'], ['รับ เงินเดือน 20000 ค่าห้อง 4500', 'in20000 out4500'], ['25/12 ข้าว 60 กาแฟ 45', 'out60@25 out45@25']].forEach(([t, w]) => ok(M(t) === w, `หลายรายการ "${t}" ได้ ${M(t)} ควร ${w}`)); }
ok(b.P('ข้าว 60 เมื่อวาน').date === '2027-01-01' && b.P('25/12 ข้าว 60').date === '2026-12-25', 'วันที่ในแชท');
[['ข้าว 60, กาแฟ 45, แท็กซี่ 120', 3], ['ข้าว 60\nกาแฟ 45', 2], ['ข้าว 60 กาแฟ 45', 2], ['ค่าไฟ 1,250.50', 1], ['ลดราคา 50 เหลือ 120', 1], ['iPhone 15 32900', 1], ['ข้าว 2 จาน 120', 1], ['ค่าห้อง 305 4500', 1], ['ชาบู กับ ต้น 500', 1], ['หมู ไก่ ผัก 300', 1]].forEach(([t, k]) => ok(b.SP(t).length === k, `แยกรายการ "${t}" ได้ ${JSON.stringify(b.SP(t))}`));
const H = vm.runInContext('x => /\\d/.test(maskNum_(moneyNum_(x)))', b);
['OTP 482913', 'เดิน 10000 ก้าว', 'แบต 20%', 'https://shopee.co.th/a-123', 'นัดหมอ 18.30', 'โทร 08' + '12345678', '5555', 'ห้อง 302'].forEach(t => ok(!H(t), `"${t}" ไม่ใช่เงิน แต่อ่านเป็นเงิน`));
ok(a.P('31/12 500 ข้าว').date === '2026-12-31', '31/12 พิมพ์วันที่ 2 ม.ค. ต้องเป็นปีก่อน ได้ ' + a.P('31/12 500 ข้าว').date);
ok(a.P('31/2 500 ข้าว').date === '' && a.P('31/2 500 ข้าว').amount === 500, '31/2 ไม่มีจริง');
[['๒๕๐', 250], ['250 บาท', 250], ['฿250', 250], ['1,599', 1599], ['-250', -250], ['.5', 0.5]].forEach(([t, v]) => ok(a.B(t) === v, `parseBaht "${t}" ได้ ${a.B(t)}`));
['abc', '', '12a', '1.2.3'].forEach(t => ok(isNaN(a.B(t)), `parseBaht "${t}" ต้องอ่านไม่ออก`));
console.log(bad ? `ไม่ผ่าน ${bad}` : `ผ่าน ${n} ข้อ`); process.exit(bad ? 1 : 0);
