// อ่านยอดเงินจากข้อความ: แอป (mcore.js + money.js) กับแชท LINE (Chat.gs + Money.gs) ต้องได้เหมือนกัน
const fs = require('fs'), path = require('path'), vm = require('vm'), R = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
let bad = 0, n = 0; const ok = (c, t) => { n++; if (!c) { bad++; console.log('❌ ' + t); } };
const mc = R('mcore.js'), ch = R('apps-script/Chat.gs'), mo = R('money.js'), mg = R('apps-script/Money.gs');
const cut = s => s.slice(s.indexOf('const NOT_BAHT ='), s.indexOf('\n', s.indexOf('function maskNum_(')));
ok(cut(mc).trim() === cut(ch).trim(), 'ตัวมาสก์เลขใน mcore.js กับ Chat.gs ไม่เหมือนกัน');
const NOW = '2027-01-02T05:00:00Z';
class D extends Date { constructor(...a) { a.length ? super(...a) : super(NOW); } static now() { return Date.parse(NOW); } }
const a = { Date: D, qType: 'out' }; vm.createContext(a);
vm.runInContext(`const pad=x=>String(x).padStart(2,'0');const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());const today=()=>ymd(new Date());` + mc.slice(mc.indexOf('const normNum ='), mc.indexOf('const esc = s =>')) + mo.slice(mo.indexOf('function parseQuick('), mo.indexOf("$('#qType')", mo.indexOf('function parseQuick('))) + ';this.P=parseQuick;this.B=parseBaht;', a);
const b = {}; vm.createContext(b);
vm.runInContext(cut(ch) + `;const todayStr_=()=>'2027-01-02',addDays_=()=>'2027-01-01',moneyAll_=()=>[],moneyGuessCat_=()=>'',moneySave_=x=>x;` + mg.slice(mg.indexOf('function moneyFromChat_('), mg.indexOf('function moneyMonth_(')) + ';this.P=moneyFromChat_;', b);
[['120 ข้าว', 120, 'ข้าว'], ['50 บะหมี่', 50, 'บะหมี่'], ['120 บุฟเฟต์', 120, 'บุฟเฟต์'], ['ข้าว 2 จาน 120', 120], ['iPhone 15 32900', 32900], ['7-11 45', 45], ['100+50 ข้าว', 150, 'ข้าว'], ['รับประทานอาหาร 100', 100, 'รับประทานอาหาร', 'out'], ['รับ 500 ขายของ', 500, 'ขายของ', 'in'], ['1,250.50 ค่าไฟ', 1250.5, 'ค่าไฟ'], ['60 บาท กาแฟ', 60, 'กาแฟ'], ['กาแฟ 60บ.', 60, 'กาแฟ'], ['+300 คืนเงิน', 300, 'คืนเงิน', 'in']].forEach(([t, amt, note, type]) => {
  [['แอป', a.P(t)], ['แชท', b.P(t)]].forEach(([w, r]) => { ok(r && r.amount === amt, `${w} "${t}" ได้ ${r && r.amount} ควรเป็น ${amt}`); if (note) ok(r.note === note, `${w} "${t}" ชื่อ "${r.note}" ควรเป็น "${note}"`); if (type) ok(r.type === type, `${w} "${t}" ชนิด ${r.type}`); });
});
ok(a.P('31/12 500 ข้าว').date === '2026-12-31', '31/12 พิมพ์วันที่ 2 ม.ค. ต้องเป็นปีก่อน ได้ ' + a.P('31/12 500 ข้าว').date);
ok(a.P('31/2 500 ข้าว').date === '' && a.P('31/2 500 ข้าว').amount === 500, '31/2 ไม่มีจริง');
[['๒๕๐', 250], ['250 บาท', 250], ['฿250', 250], ['1,599', 1599], ['-250', -250], ['.5', 0.5]].forEach(([t, v]) => ok(a.B(t) === v, `parseBaht "${t}" ได้ ${a.B(t)}`));
['abc', '', '12a', '1.2.3'].forEach(t => ok(isNaN(a.B(t)), `parseBaht "${t}" ต้องอ่านไม่ออก`));
console.log(bad ? `ไม่ผ่าน ${bad}` : `ผ่าน ${n} ข้อ`); process.exit(bad ? 1 : 0);
