/**
 * แมวกวัก — รายรับ-รายจ่ายส่วนตัว 
 * ข้อมูลอยู่แท็บ "Money" ใน Sheet เดียวกัน · รูปสลิปอยู่ Google Drive โฟลเดอร์ "แมวกวัก - รายรับรายจ่าย"
 */

const MONEY_SHEET = 'Money';
const MONEY_HEADERS = ['id', 'date', 'type', 'amount', 'cat', 'note', 'pay', 'file', 'created', 'updated'];
// type: out = รายจ่าย | in = รายรับ · file: JSON {id,url,thumb,mime} ของสลิป/ใบเสร็จ (ถ้ามี)
const MONEY_FOLDER = 'แมวกวัก - รายรับรายจ่าย';

/* หมวด 2 ชั้น ชุดเดียวกับ CAT_TREE ใน mcore.js (tests/cats.test.js ตรวจ) */
const MONEY_TREE = {
  out: [
    ['อาหาร', '🍚', [['ร้านอาหาร', '🍽'], ['ตลาด/ของสด', '🥬'], ['เดลิเวอรี', '🛵'], ['บุฟเฟต์/ชาบู', '🍲'], ['ขนม/ของว่าง', '🍪'], ['ผลไม้', '🍉']]],
    ['เครื่องดื่ม', '🧃', [['กาแฟ', '☕'], ['ชานม/ชา', '🧋'], ['น้ำดื่ม/น้ำอัดลม', '🥤'], ['เหล้า/เบียร์', '🍺']]],
    ['เดินทาง', '🚗', [['น้ำมัน', '⛽'], ['รถสาธารณะ', '🚇'], ['แท็กซี่/Grab', '🚕'], ['วินมอเตอร์ไซค์', '🏍'], ['ทางด่วน/จอดรถ', '🅿️'], ['รถทัวร์/รถไฟ', '🚆'], ['ตั๋วเครื่องบิน', '✈️'], ['ดูแลรถ', '🔧'], ['ภาษีรถ/พ.ร.บ.', '🚘']]],
    ['ค่าบิล', '🧾', [['ค่าไฟ', '💡'], ['ค่าน้ำ', '🚰'], ['ค่าโทรศัพท์', '📱'], ['ค่าเน็ต', '📶'], ['ค่าแก๊ส', '🔥']]],
    ['บ้าน', '🏠', [['ค่าเช่า', '🔑'], ['ส่วนกลาง', '🏢'], ['ซักผ้า', '🧺'], ['ซ่อม/แต่งบ้าน', '🛋'], ['เครื่องใช้ไฟฟ้า', '🔌'], ['แม่บ้าน/ทำความสะอาด', '🧹'], ['ต้นไม้/สวน', '🪴']]],
    ['ช้อปปิ้ง', '🛍', [['เสื้อผ้า', '👕'], ['รองเท้า/กระเป๋า', '👟'], ['ของใช้', '🧴'], ['ความงาม', '💄'], ['เครื่องประดับ', '💍'], ['ไอที/มือถือ', '💻'], ['ของสะสม', '🧸'], ['ค่าส่งพัสดุ', '📮']]],
    ['ดูแลตัวเอง', '💆', [['ตัดผม', '💇'], ['ทำเล็บ', '💅'], ['นวด/สปา', '🧖'], ['คลินิกความงาม', '✨']]],
    ['สุขภาพ', '🩺', [['ยา/วิตามิน', '💊'], ['หาหมอ', '🏥'], ['ทำฟัน', '🦷'], ['ตัดแว่น', '👓'], ['ตรวจสุขภาพ', '🩸'], ['สุขภาพใจ', '🧠']]],
    ['กีฬา', '🏅', [['ออกกำลังกาย', '🏃'], ['ค่าสนาม', '🏟'], ['อุปกรณ์กีฬา', '🏸']]],
    ['บันเทิง', '🎬', [['หนัง/คอนเสิร์ต', '🎟'], ['สตรีมมิ่ง/แอป', '📺'], ['เที่ยว/ที่พัก', '🏖'], ['สังสรรค์/คาราโอเกะ', '🎤'], ['เติมเกม', '🎮'], ['การ์ด', '🃏'], ['งานอดิเรก', '🎨'], ['หวย/ลอตเตอรี่', '🎫'], ['ดูดวง', '🔮']]],
    ['ครอบครัว', '👨‍👩‍👧', [['นม/ผ้าอ้อม', '🍼'], ['ของใช้/ของเล่นลูก', '🧩'], ['ค่าเลี้ยงดูลูก', '🧒'], ['ดูแลผู้สูงอายุ', '🧓']]],
    ['สัตว์เลี้ยง', '🐶', [['อาหารสัตว์', '🦴'], ['หาหมอสัตว์', '💉'], ['อาบน้ำ/ตัดขน', '🛁'], ['ของใช้สัตว์', '🐈']]],
    ['การศึกษา', '📚', [['ค่าเทอม', '🎓'], ['หนังสือ', '📖'], ['คอร์ส', '🧑‍🏫'], ['ค่าสอบ', '📝'], ['เครื่องเขียน', '🖍']]],
    ['งาน/ธุรกิจ', '💼', [['สำรองจ่าย', '🧷'], ['ต้นทุนขายของ', '🏷'], ['โฆษณา', '📣'], ['ค่าจ้าง', '👷'], ['อุปกรณ์สำนักงาน', '🖨'], ['เลี้ยงลูกค้า', '🥂']]],
    ['ให้/ทำบุญ', '🎁', [['ของขวัญ', '🎀'], ['ทำบุญ', '🙏'], ['ให้ครอบครัว', '👪'], ['งานแต่ง/ใส่ซอง', '💌'], ['งานศพ', '🕯'], ['เลี้ยงเพื่อน', '🍻'], ['ทิป', '🪙']]],
    ['ออม/ลงทุน', '🐷', [['ฝากออม', '🏦'], ['ประกันออมทรัพย์', '☂️'], ['หุ้น/กองทุน', '📈'], ['ทอง', '🥇'], ['คริปโต', '🌐']]],
    ['การเงิน', '💳', [['ผ่อน/บัตรเครดิต', '💳'], ['ผ่อนบ้าน', '🏡'], ['ผ่อนรถ', '🚙'], ['คืนเงินกู้', '🤝'], ['ประกัน', '🛡'], ['ภาษี', '🏛'], ['ค่าธรรมเนียม', '🧮'], ['ค่าปรับ', '🚨']]],
    ['อื่นๆ', '📦', []],
  ],
  in: [['เงินเดือน', '💼', []], ['โบนัส', '🎉', []], ['โอที/เบี้ยเลี้ยง', '⏰', []], ['คอมมิชชัน', '💹', []], ['งานเสริม/ฟรีแลนซ์', '🧑‍💻', []], ['ขายของ', '🏷', []], ['ค่าเช่ารับ', '🏘', []], ['ดอกเบี้ย/ปันผล', '📈', []], ['เบิกคืนบริษัท', '🧷', []], ['ได้เงินคืน', '↩️', []], ['คืนภาษี', '🏛', []], ['ถูกรางวัล', '🎊', []], ['ได้รับให้', '🧧', []], ['ทุน/เงินอุดหนุน', '🎓', []], ['อื่นๆ', '💰', []]],
};
const MONEY_CAT_OLD = { 'เครื่องดื่ม/กาแฟ': 'เครื่องดื่ม', 'ค่าเช่าห้อง': 'ค่าเช่า', 'ค่าน้ำไฟ/โทรศัพท์': 'ค่าบิล', 'บันเทิง/ท่องเที่ยว': 'บันเทิง' };
/** กลุ่มของหมวด (ชื่อเดิม → กลุ่มใหม่ · หมวดที่ตั้งเอง = ตัวมันเอง) */
function moneyCatGroup_(type, cat) {
  const c = String(cat || '').trim() || 'อื่นๆ', c2 = MONEY_CAT_OLD[c] || c;
  for (const [g, , subs] of MONEY_TREE[type === 'in' ? 'in' : 'out']) if (g === c2 || subs.some(s => s[0] === c2)) return g;
  return c;
}
const MONEY_CATS = {
  out: [
    ['อาหารสัตว์', /อาหารแมว|ข้าวแมว|ข้าวหมา|อาหารหมา|อาหารสุนัข|ขนมแมว|ขนมหมา|อาหารสัตว์/i],
    ['หาหมอสัตว์', /สัตวแพทย์|หมอหมา|หมอแมว|คลินิกสัตว์|โรงพยาบาลสัตว์|วัคซีน(?:หมา|แมว|สุนัข)/i],
    ['อาบน้ำ/ตัดขน', /ตัดขน|อาบน้ำ(?:หมา|แมว|สุนัข)|กรูมมิ่ง|grooming/i],
    ['ของใช้สัตว์', /ทรายแมว|ของเล่นแมว|ของเล่นหมา|ปลอกคอ/i],
    ['ประกันออมทรัพย์', /ประกันออม|ออมประกัน|ออม\s*(?:fwd|aia)|ประกันสะสมทรัพย์/i],
    ['ภาษีรถ/พ.ร.บ.', /พ\.?ร\.?บ|ภาษีรถ|ต่อทะเบียน/i],
    ['ผ่อนบ้าน', /ผ่อนบ้าน|ผ่อนคอนโด/i],
    ['ผ่อนรถ', /ผ่อนรถ|งวดรถ|ค่างวดรถ/i],
    ['ค่าปรับ', /ค่าปรับ|ใบสั่ง/i],
    ['สำรองจ่าย', /สำรองจ่าย|ออกให้บริษัท/i],
    ['นม/ผ้าอ้อม', /ผ้าอ้อม|แพมเพิส|นมผง|นมลูก/i],
    ['ตัดแว่น', /ตัดแว่น|แว่นตา|คอนแทคเลนส์|contact\s*lens/i],
    ['สัตว์เลี้ยง', /อาหารแมว|ข้าวแมว|ข้าวหมา|อาหารหมา|อาหารสุนัข|ทรายแมว|ขนมแมว|ขนมหมา|สัตวแพทย์|หมอหมา|หมอแมว|คลินิกสัตว์|โรงพยาบาลสัตว์|ร้านสัตว์|petshop|pet\s*shop/i],
    ['ค่าไฟ', /ค่าไฟ|การไฟฟ้า|กฟน|กฟภ|\bmea\b|\bpea\b/i],
    ['ค่าน้ำ', /ค่าน้ำ(?!มัน|ดื่ม|แข็ง|หอม)|ประปา|กปน|กปภ/i],
    ['ค่าเน็ต', /ค่าเน็ต|เน็ตบ้าน|อินเทอร์เน็ต|อินเตอร์เน็ต|internet|wi-?fi|ไวไฟ|3bb|true\s*online|ไฟเบอร์|fibre|fiber/i],
    ['ค่าโทรศัพท์', /ค่าโทร|ค่ามือถือ|มือถือรายเดือน|เติมเงินมือถือ|เติมเงินโทรศัพท์|\bais\b|\bdtac\b|truemove|ทรูมูฟ|ดีแทค|เอไอเอส|ค่าซิม/i],
    ['ค่าแก๊ส', /ค่าแก๊ส|แก๊สหุงต้ม|ถังแก๊ส|เติมแก๊ส/i],
    ['ดูแลรถ', /ซ่อมรถ|เปลี่ยนยาง|ล้างรถ|น้ำมันเครื่อง|ประกันรถ|พ\.?ร\.?บ|ภาษีรถ|ศูนย์รถ|เช็คระยะ|เช็กระยะ|อู่/i],
    ['ค่าเช่า', /ค่าเช่า|ค่าห้อง|เช่าห้อง|คอนโด|หอพัก|อพาร์ท|ค่าบ้าน/i],
    ['ส่วนกลาง', /ส่วนกลาง|นิติบุคคล/i],
    ['ซักผ้า', /ซักผ้า|ร้านซัก|เครื่องซัก|อบผ้า|ผงซักฟอก|น้ำยาซักผ้า|ปรับผ้านุ่ม|ซักรีด|รีดผ้า|otteri|หยอดเหรียญ/i],
    ['ซ่อม/แต่งบ้าน', /เฟอร์นิเจอร์|ikea|อิเกีย|homepro|โฮมโปร|ไทวัสดุ|ซ่อมบ้าน|ช่างแอร์|ล้างแอร์|ผ้าม่าน|ที่นอน|ของแต่งบ้าน/i],
    ['สตรีมมิ่ง/แอป', /netflix|spotify|youtube|disney|prime\s*video|\bviu\b|wetv|iqiyi|apple\s*music|icloud|google\s*one|chatgpt|canva|สมาชิกรายเดือน|subscription/i],
    ['เติมเกม', /เติมเกม|เติมเพชร|เติมเงินเกม|top-?up|rov|free\s*fire|pubg|genshin|honkai|garena|steam|playstation|psn|nintendo|valorant|razer\s*gold|truemoney\s*game/i],
    ['การ์ด', /การ์ด|โปเกมอน|pokemon|pokémon|yu-?gi-?oh|ยูกิ|tcg|บูสเตอร์|booster|one\s*piece\s*card|magic\s*the\s*gathering/i],
    ['ตั๋วเครื่องบิน', /เครื่องบิน|ตั๋วบิน|airasia|แอร์เอเชีย|nok\s*air|นกแอร์|lion\s*air|ไลอ้อน|vietjet|การบินไทย|thai\s*airways/i],
    ['สังสรรค์/คาราโอเกะ', /คาราโอเกะ|ปาร์ตี้|สังสรรค์/i],
    ['หวย/ลอตเตอรี่', /หวย|ลอตเตอรี่|ล็อตเตอรี่|สลากกินแบ่ง/i],
    ['ดูดวง', /ดูดวง|หมอดู|ดูไพ่/i],
    ['เที่ยว/ที่พัก', /เที่ยว|ทริป|โรงแรม|hotel|agoda|booking|airbnb|ที่พัก|รีสอร์ท/i],
    ['หนัง/คอนเสิร์ต', /หนัง(?!สือ)|โรงหนัง|major|sf\s*cinema|คอนเสิร์ต|บัตรคอน|โบว์ลิ่ง|คาราโอเกะ|สวนสนุก/i],
    ['เดลิเวอรี', /line\s*man|grab\s*food|foodpanda|robinhood|shopee\s*food|เดลิเวอรี|delivery|สั่งอาหาร/i],
    ['น้ำมัน', /น้ำมัน|ปตท|ptt|บางจาก|shell|เชลล์|caltex|คาลเท็กซ์|esso|เอสโซ่|ชาร์จรถ|ev\s*charg/i],
    ['วินมอเตอร์ไซค์', /วินมอไซ|วินมอเตอร์ไซค์|มอไซรับจ้าง|มอเตอร์ไซค์รับจ้าง|ค่าวิน/i],
    ['รถทัวร์/รถไฟ', /รถทัวร์|บขส|ตั๋วรถไฟ|รถไฟ(?!ฟ้า|ใต้ดิน)/i],
    ['แท็กซี่/Grab', /grab|bolt|แท็กซี่|taxi|วินมอไซ|วินมอเตอร์ไซค์|มอไซรับจ้าง|มอเตอร์ไซค์รับจ้าง|indrive/i],
    ['รถสาธารณะ', /bts|mrt|\barl\b|รถไฟ|รถเมล์|รถตู้|รถทัวร์|บขส|เรือด่วน|ค่าเรือ|สองแถว|ตั๋วรถ|rabbit/i],
    ['ทางด่วน/จอดรถ', /ทางด่วน|easy\s*pass|m-?pass|มอเตอร์เวย์|จอดรถ|ที่จอด/i],
    ['กาแฟ', /กาแฟ|coffee|cafe|café|คาเฟ่|starbucks|amazon|อเมซอน|ลาเต้|latte|อเมริกาโน่|americano|มอคค่า|คาปูชิโน่|เอสเปรสโซ่/i],
    ['ชานม/ชา', /ชานม|ชาไข่มุก|ไข่มุก|ชาเย็น|ชาเขียว|ชาไทย|ชาดำ|ชามะนาว|ชาตรามือ|ฉลองกรุง|kamu|เต่าบิน/i],
    ['เหล้า/เบียร์', /เบียร์|beer|เหล้า|ไวน์|wine|ค็อกเทล|cocktail|โซจู|ผับ|บาร์(?!บี)/i],
    ['น้ำดื่ม/น้ำอัดลม', /^น้ำ(?!มัน|ประปา|ยา|หอม|ตก|ท่วม|ไฟ)|น้ำดื่ม|น้ำเปล่า|น้ำแข็ง|น้ำอัดลม|โค้ก|coke|pepsi|เป๊ปซี่|สไปรท์|แฟนต้า|เครื่องดื่ม|น้ำหวาน|น้ำผลไม้|น้ำปั่น|ชูกำลัง|m-?150|กระทิงแดง|เก๊กฮวย/i],
    ['ผลไม้', /ผลไม้|ทุเรียน|แตงโม|มะม่วง|ส้มโอ/i],
    ['บุฟเฟต์/ชาบู', /หมูกระทะ|ชาบู|สุกี้|บุฟเฟ่|บุฟเฟต์|ปิ้งย่าง|หม่าล่า|หมาล่า/i],
    ['ขนม/ของว่าง', /ขนม|เบเกอรี่|bakery|เค้ก|cake|ไอติม|ไอศกรีม|ice\s*cream|โดนัท|donut|ของว่าง|ผลไม้|after\s*you|swensen/i],
    ['ตลาด/ของสด', /ตลาด|ของสด|ผักสด|วัตถุดิบ|หมูสด|ไก่สด|ปลาสด|เนื้อสด|ไข่ไก่|แผงไข่/i],
    ['อาหาร', /ข้าว|สปาเก|พาสต้า|ก๋วยเตี๋ยว|อาหาร|กับข้าว|ส้มตำ|หมูกระทะ|ชาบู|สุกี้|บุฟเฟ่|ร้านอาหาร|มื้อ|kfc|mcdonald|mk\b|เซเว่น|7-?eleven|ราเมง|ซูชิ|พิซซ่า|pizza|burger|เบอร์เกอร์|ไก่ทอด|ปิ้งย่าง|หม่าล่า|หมาล่า|กะเพรา/i],
    ['ตัดผม', /ตัดผม|ทำผม|ทำสีผม|ยืดผม|ดัดผม|ร้านเสริมสวย|บาร์เบอร์|barber/i],
    ['ทำเล็บ', /ทำเล็บ|ต่อเล็บ/i],
    ['นวด/สปา', /นวด|สปา(?!เก)|\bspa\b/i],
    ['คลินิกความงาม', /โบท็อก|ฟิลเลอร์|เลเซอร์|คลินิกความงาม|ร้อยไหม/i],
    ['ความงาม', /เครื่องสำอาง|ลิปสติก|ลิป|เซรั่ม|serum|สกินแคร์|skincare|น้ำหอม|eveandboy|sephora|beautrium/i],
    ['ไอที/มือถือ', /มือถือ|โทรศัพท์|iphone|ipad|samsung|ซัมซุง|โน้ตบุ๊ก|โน้ตบุ๊ค|notebook|laptop|คอมพิวเตอร์|หูฟัง|airpods|ที่ชาร์จ|สายชาร์จ|เคสมือถือ|banana\s*it|\bjib\b|power\s*buy/i],
    ['เครื่องใช้ไฟฟ้า', /พัดลม|ตู้เย็น|เครื่องซักผ้า|หม้อหุงข้าว|ไมโครเวฟ|เครื่องใช้ไฟฟ้า|หม้อทอด/i],
    ['รองเท้า/กระเป๋า', /รองเท้า|กระเป๋า/i],
    ['เครื่องประดับ', /แหวน|สร้อย|ต่างหู|เครื่องประดับ|นาฬิกา/i],
    ['ค่าส่งพัสดุ', /ค่าส่ง|พัสดุ|ไปรษณีย์|\bems\b|kerry|flash\s*express|j&t/i],
    ['เสื้อผ้า', /เสื้อ|กางเกง|กระโปรง|ชุด|รองเท้า|ถุงเท้า|กระเป๋า|uniqlo|h&m|zara|เสื้อผ้า/i],
    ['ของใช้', /ของใช้|สบู่|แชมพู|ยาสีฟัน|แปรงสีฟัน|ทิชชู่|ทิชชู|กระดาษชำระ|ถุงขยะ|โฟมล้างหน้า|ครีม|ผ้าอนามัย|มีดโกน|watsons|วัตสัน|boots|shopee|lazada|lotus|โลตัส|big\s*c|บิ๊กซี|makro|แม็คโคร|tops/i],
    ['อุปกรณ์กีฬา', /อุปกรณ์กีฬา|ไม้แบด|ลูกแบด|ลูกขนไก่|ไม้เทนนิส|ลูกบอล|ฟุตบอล|ดัมเบล|เสื่อโยคะ|จักรยาน|decathlon|super\s*sports|กีฬา/i],
    ['ค่าสนาม', /ค่าสนาม|ค่าคอร์ท|จองสนาม|จองคอร์ท/i],
    ['ออกกำลังกาย', /ฟิตเนส|fitness|gym|ยิม|วิ่ง|ว่ายน้ำ|สระ|โยคะ|yoga|มวย|แบด|ค่าสนาม|ค่าคอร์ท|เทรนเนอร์|ออกกำลัง/i],
    ['ทำฟัน', /ทันตกรรม|ทำฟัน|หมอฟัน|ขูดหินปูน|จัดฟัน|อุดฟัน|ถอนฟัน/i],
    ['ตรวจสุขภาพ', /ตรวจสุขภาพ|ตรวจเลือด/i],
    ['หาหมอ', /หมอ|คลินิก|โรงพยาบาล|รพ\.|ตรวจสุขภาพ|ค่ารักษา/i],
    ['ยา/วิตามิน', /(?:^|\s)ยา(?=$|[\s\d])|ร้านยา|ค่ายา|ยาแก้|ยาลด|ยาดม|ยาหม่อง|วิตามิน|vitamin|อาหารเสริม|เภสัช/i],
    ['ค่าเทอม', /ค่าเทอม|ค่าเรียน|หน่วยกิต|มหาลัย|มหาวิทยาลัย|โรงเรียน/i],
    ['หนังสือ', /หนังสือ|se-?ed|ซีเอ็ด|นายอินทร์|kinokuniya|ebook|นิยาย|มังงะ/i],
    ['ค่าสอบ', /ค่าสมัครสอบ|ค่าสอบ|\btoeic\b|\bielts\b/i],
    ['เครื่องเขียน', /เครื่องเขียน|ปากกา|สมุด|ดินสอ/i],
    ['คอร์ส', /คอร์ส|course|udemy|coursera|เรียนพิเศษ|ติว|ค่าสมัครสอบ|เรียน/i],
    ['ทำบุญ', /ทำบุญ|บริจาค|ใส่บาตร|กฐิน|ผ้าป่า|มูลนิธิ|ถวาย/i],
    ['งานแต่ง/ใส่ซอง', /งานแต่ง|ใส่ซอง|ซองงาน/i],
    ['งานศพ', /งานศพ|พวงหรีด|ฌาปนกิจ/i],
    ['ทิป', /ทิป|\btip\b/i],
    ['ของขวัญ', /ของขวัญ|ของฝาก|gift|วันเกิด|ซองงาน|งานแต่ง|ใส่ซอง|อั่งเปา|แต๊ะเอีย/i],
    ['ให้ครอบครัว', /ให้แม่|ให้พ่อ|ให้ที่บ้าน|ส่งเงินบ้าน|ส่งเงินให้|ค่าขนมลูก|ให้ลูก|ให้น้อง/i],
    ['ผ่อน/บัตรเครดิต', /ผ่อน|ค่างวด|งวดรถ|บัตรเครดิต|จ่ายบัตร|สินเชื่อ|เงินกู้/i],
    ['หุ้น/กองทุน', /หุ้น|กองทุน|\brmf\b|\bssf\b|\bdca\b|ลงทุน/i],
    ['ทอง', /ออมทอง|ซื้อทอง|ทองแท่ง|ทองคำ/i],
    ['คริปโต', /คริปโต|crypto|bitcoin|\bbtc\b|bitkub/i],
    ['ฝากออม', /ฝากออม|ออมเงิน|เงินออม|ฝากประจำ/i],
    ['ประกัน', /ประกัน|เบี้ย|\baia\b|\bfwd\b|allianz/i],
    ['ภาษี', /ภาษี|สรรพากร|\btax\b/i],
    ['ค่าธรรมเนียม', /ค่าธรรมเนียม|ค่าโอน|\bfee\b/i],
    ['ค่าบิล', /รายเดือน|ค่าบิล/i],
  ],
  in: [
    ['เงินเดือน', /เงินเดือน|salary|payroll/i],
    ['โบนัส', /โบนัส|bonus/i],
    ['งานเสริม/ฟรีแลนซ์', /ฟรีแลนซ์|freelance|งานเสริม|ค่าจ้าง|ค่าแรง|รับงาน/i],
    ['ขายของ', /ขาย|ขายของ|ออเดอร์/i],
    ['ดอกเบี้ย/ปันผล', /ดอกเบี้ย|ปันผล|dividend|interest/i],
    ['โอที/เบี้ยเลี้ยง', /โอที|\bot\b|เบี้ยเลี้ยง/i],
    ['คอมมิชชัน', /คอมมิชชั่น|คอมมิชชัน|commission/i],
    ['ค่าเช่ารับ', /ค่าเช่า/i],
    ['ถูกรางวัล', /ถูกหวย|ถูกรางวัล|ถูกลอต/i],
    ['คืนภาษี', /คืนภาษี|ภาษีคืน/i],
    ['ทุน/เงินอุดหนุน', /ทุนการศึกษา|เงินอุดหนุน|คนละครึ่ง|บัตรสวัสดิการ/i],
    ['เบิกคืนบริษัท', /เบิกคืน|เบิกบริษัท|เบิกได้/i],
    ['ได้เงินคืน', /คืน|refund|cashback|เบิกได้/i],
    ['ได้รับให้', /อั่งเปา|แต๊ะเอีย|ของขวัญ|เงินขวัญ|แม่ให้|พ่อให้|ให้มา/i],
  ],
};

/** เดาหมวดจากข้อความ (ประวัติที่เคยจดก่อน แล้วค่อยคำสำคัญ) */
function moneyGuessCat_(type, text, all) {
  const t = String(text || '').trim();
  if (!t) return '';
  const hit = (all || []).slice().reverse().find(x => x.type === type && x.cat && String(x.note).trim() === t);
  const r = (MONEY_CATS[type] || []).find(x => x[1].test(t));
  if (hit && MONEY_CAT_OLD[hit.cat]) return r && moneyCatGroup_(type, r[0]) === moneyCatGroup_(type, hit.cat) ? r[0] : MONEY_CAT_OLD[hit.cat];   // ชื่อหมวดเดิม → หมวดใหม่
  if (hit) return hit.cat;
  return r ? r[0] : '';
}

function moneySheet_() {
  const id = props.getProperty('SHEET_ID');
  const ss = ss_();
  let sh = ss.getSheetByName(MONEY_SHEET);
  if (!sh) {
    sh = ss.insertSheet(MONEY_SHEET);
    sh.getRange(1, 1, sh.getMaxRows(), MONEY_HEADERS.length).setNumberFormat('@');
    sh.getRange(1, 1, 1, MONEY_HEADERS.length).setValues([MONEY_HEADERS]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}

function moneyAll_() {
  const sh = moneySheet_();
  const last = sh.getLastRow();
  if (last < 2) return [];
  return sh.getRange(2, 1, last - 1, MONEY_HEADERS.length).getDisplayValues()
    .filter(r => r[0])
    .map(r => {
      const m = Object.fromEntries(MONEY_HEADERS.map((h, i) => [h, r[i]]));
      try { m.file = m.file ? JSON.parse(m.file) : null; } catch (e) { m.file = null; }
      return m;
    });
}

function moneyRow_(id) {
  const sh = moneySheet_();
  const last = sh.getLastRow();
  if (last < 2 || !id) return 0;
  const i = sh.getRange(2, 1, last - 1, 1).getDisplayValues().map(r => r[0]).indexOf(String(id));
  return i < 0 ? 0 : i + 2;
}

/** เลขรุ่นข้อมูลเงิน: เปลี่ยนทุกครั้งที่จด/ลบ → แอปถามว่า "ยังเหมือนเดิมไหม" ได้โดยไม่ต้องอ่านทั้งแท็บ */
function moneyBump_() { props.setProperty('MONEY_VER', Date.now().toString(36) + Math.random().toString(36).slice(2, 5)); }
function moneyVer_() { let v = props.getProperty('MONEY_VER'); if (!v) { moneyBump_(); v = props.getProperty('MONEY_VER'); } return v; }

function moneyAt_(row) {
  const r = moneySheet_().getRange(row, 1, 1, MONEY_HEADERS.length).getDisplayValues()[0];
  const m = Object.fromEntries(MONEY_HEADERS.map((h, i) => [h, r[i]]));
  try { m.file = m.file ? JSON.parse(m.file) : null; } catch (e) { m.file = null; }
  return m;
}

function moneyWrite_(m, row) {
  const sh = moneySheet_();
  const out = Object.assign({}, m, { file: m.file ? JSON.stringify(m.file) : '' });
  const r = row || sh.getLastRow() + 1;
  sh.getRange(r, 1, 1, MONEY_HEADERS.length).setNumberFormat('@').setValues([MONEY_HEADERS.map(h => String(out[h] == null ? '' : out[h]))]);
  moneyBump_();
}

/** บันทึก (ส่งมาเฉพาะบางช่องได้) */
function moneySave_(t) {
  if (!t) throw new Error('ไม่มีข้อมูล');
  const row = moneyRow_(t.id);
  const cur = row ? moneyAt_(row) : null;   // ⚡ อ่านเฉพาะแถวนั้น (เดิมอ่านทั้งแท็บ)
  const now = stamp_();
  const m = cur || { id: t.id || Utilities.getUuid().replace(/-/g, ''), type: 'out', amount: '0', created: now, file: null };
  if (!cur) {   // ↩️ กดยกเลิกการลบ = แถวเดิมกลับมาพร้อมสลิปและเวลาสร้างเดิม (ลบแล้วสลิปอยู่ในถังขยะไดรฟ์ ดึงคืน)
    if (/^\d{4}-\d{2}-\d{2}/.test(String(t.created || ''))) m.created = String(t.created).slice(0, 30);
    const fs = (Array.isArray(t.file) ? t.file : t.file ? [t.file] : []).filter(f => f && /^[\w-]{10,}$/.test(String(f.id || ''))).slice(0, 5);
    const ok = fs.filter(f => { try { const d = DriveApp.getFileById(f.id); if (d.isTrashed()) d.setTrashed(false); return true; } catch (e) { return false; } })
      .map(f => ({ id: String(f.id), url: String(f.url || '').slice(0, 300), thumb: String(f.thumb || '').slice(0, 300), mime: String(f.mime || '').slice(0, 60) }));
    if (ok.length) m.file = Array.isArray(t.file) ? ok : ok[0];
  }
  ['date', 'cat', 'note', 'pay'].forEach(k => { if (t[k] !== undefined) m[k] = String(t[k]).trim().slice(0, 300); });
  if (t.type !== undefined) m.type = t.type === 'in' ? 'in' : t.type === 'tr' ? 'tr' : 'out';   // tr = โอนระหว่างกระเป๋า (pay = ต้นทาง · cat = ปลายทาง) ไม่นับรายรับ/รายจ่าย
  if (t.amount !== undefined) {
    const a = Number(String(t.amount).replace(/[,\s]/g, ''));
    if (!(a >= 0)) throw new Error('จำนวนเงินไม่ถูกต้อง');
    m.amount = String(Math.round(a * 100) / 100);
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(m.date || ''))) m.date = todayStr_();
  m.updated = now;
  moneyWrite_(m, row);
  return m;
}

function moneyDelete_(id) {
  const row = moneyRow_(id);
  if (!row) return;
  const m = moneyAt_(row);
  if (m && m.file) (Array.isArray(m.file) ? m.file : [m.file]).forEach(f => { if (f && f.id) { try { DriveApp.getFileById(f.id).setTrashed(true); } catch (e) {} } });
  moneySheet_().deleteRow(row);
  moneyBump_();
}

function moneyFolder_(month) {
  let id = props.getProperty('MONEY_FOLDER_ID'), root = null;
  if (id) { try { root = DriveApp.getFolderById(id); } catch (e) { root = null; } }
  if (!root) { root = DriveApp.createFolder(MONEY_FOLDER); props.setProperty('MONEY_FOLDER_ID', root.getId()); }
  if (!month) return root;
  const it = root.getFoldersByName(month);
  return it.hasNext() ? it.next() : root.createFolder(month);
}

/** เก็บไฟล์ในโฟลเดอร์เดือน ตั้งชื่อ แล้วผูกกับรายการ */
function moneyAttach_(m, file, mime, thumb) {
  const name = [m.date, (m.type === 'in' ? '+' : '-') + m.amount + 'บ', String(m.note || m.cat || '').replace(/[\\/:*?"<>|#]/g, ' ').slice(0, 40).trim()].join('_') + (mime === 'application/pdf' ? '.pdf' : '.jpg');
  file.setName(name);
  try { file.moveTo(moneyFolder_(String(m.date).slice(0, 7))); } catch (e) {}
  m.file = { id: file.getId(), url: file.getUrl(), mime: mime, thumb: String(thumb || '').slice(0, 12000) };
  m.updated = stamp_();
  moneyWrite_(m, moneyRow_(m.id));
  return m;
}

/** 📷 สลิป/ใบเสร็จ → รายการใหม่ (อ่านยอด วันที่ ร้าน/ผู้รับเงิน)
 *  ส่งมาหลายรูปพร้อมกัน (p.files) = รวมเป็นรายการเดียว ยอดรวมทุกใบ แนบครบทุกรูป */
function moneySnap_(p) {
  const list = Array.isArray(p.files) && p.files.length ? p.files.slice(0, 10) : [{ data: p.data, mime: p.mime, thumb: p.thumb }];
  const type = p.type === 'in' ? 'in' : 'out';
  const cats = moneyCatList_(type);
  const parts = p.__pre || list.map((f, i) => {
    const mime = String(f.mime || 'image/jpeg');
    if (!/^(image\/|application\/pdf)/.test(mime)) throw new Error('รองรับเฉพาะรูปและ PDF');
    const bytes = Utilities.base64Decode(String(f.data || ''));
    if (bytes.length > 15 * 1024 * 1024) throw new Error('ไฟล์ใหญ่เกิน 15MB');
    const file = moneyFolder_().createFile(Utilities.newBlob(bytes, mime, 'upload'));
    let o = {};
    try { o = readDoc_(file, { cats: cats }); } catch (e) { o = {}; }
    return { file: file, mime: mime, thumb: f.thumb, o: o };
  });
  const os = parts.map(x => x.o);
  const sum = sumDocs_(os);
  const dates = os.map(o => o.date).filter(Boolean).sort();
  const notes = [...new Set(os.map(o => docNote_(o)).filter(Boolean))];
  const first = (k) => (os.find(o => o[k]) || {})[k] || '';
  const text = os.map(o => [o.text || '', o.desc || '', o.vendor || '', (o.items || []).map(i => i.name).join(' ')].join(' ')).join(' ');
  const t = p.item || {};
  const note = t.note || (notes.length > 3 ? notes.slice(0, 3).join(' + ') + ' +' + (notes.length - 3) : notes.join(' + ')) || (type === 'in' ? 'รายรับ' : 'รายจ่าย');
  const m = moneySave_({
    id: t.id, type: type, date: t.date || dates[dates.length - 1] || todayStr_(),
    amount: t.amount !== undefined && t.amount !== null && t.amount !== '' ? t.amount : Math.round(sum * 100) / 100,
    note: note, cat: t.cat || first('cat') || moneyGuessCat_(type, note + ' ' + text.slice(0, 400), moneyAll_()),
    pay: t.pay || first('pay') || (/โอน|พร้อมเพย์|promptpay|transfer/i.test(text) ? 'โอน' : ''),
  });
  moneyAttachAll_(m, parts);
  const ocr = Object.assign({}, os[0] || {}, { amount: sum ? String(sum) : '', vendor: notes.join(' + ') });
  return { item: m, ocr: ocr, parts: os.map(o => ({ amount: o.amount || '', date: o.date || '', note: docNote_(o), via: o.via || '' })) };
}

/** แนบหลายไฟล์ (1 ไฟล์ = เก็บแบบเดิมเป็นออบเจกต์, หลายไฟล์ = อาร์เรย์) */
function moneyAttachAll_(m, parts) {
  if (parts.length === 1) return moneyAttach_(m, parts[0].file, parts[0].mime, parts[0].thumb);
  const folder = moneyFolder_(String(m.date).slice(0, 7));
  m.file = parts.map((x, i) => {
    const base = [m.date, (m.type === 'in' ? '+' : '-') + m.amount + 'บ', String(m.note || m.cat || '').replace(/[\\/:*?"<>|#]/g, ' ').slice(0, 30).trim(), (i + 1) + 'of' + parts.length].join('_');
    x.file.setName(base + (x.mime === 'application/pdf' ? '.pdf' : '.jpg'));
    try { x.file.moveTo(folder); } catch (e) {}
    return { id: x.file.getId(), url: x.file.getUrl(), mime: x.mime, thumb: i < 3 ? String(x.thumb || '').slice(0, 9000) : '', amount: x.o.amount || '' };
  });
  m.updated = stamp_();
  moneyWrite_(m, moneyRow_(m.id));
  return m;
}

/* ===================== LINE ===================== */

/** "จ่าย 120 ข้าว", "-120 ข้าว", "รับ 25000 เงินเดือน", "+500 ขายของ", "จ่าย ข้าว 80" */
function moneyFromChat_(text) {
  let s = String(text).trim(), type = 'out', m;
  if ((m = s.match(/^(รับ(?!ประทาน)|รายรับ|\+)\s*/))) { type = 'in'; s = s.slice(m[0].length); }
  else if ((m = s.match(/^(จ่าย|รายจ่าย|-)\s*/))) { s = s.slice(m[0].length); }
  let date = todayStr_();
  if ((m = s.match(/^(เมื่อวาน|เมื่อวานนี้)\s*/))) { date = addDays_(date, -1); s = s.slice(m[0].length); }
  s = s.replace(/(?<![\d.,/-])\d+(?:\.\d{1,2})?(?:\s*\+\s*\d+(?:\.\d{1,2})?)+(?![\d,/])/g, x => String(Math.round(x.split('+').reduce((t, y) => t + Number(y), 0) * 100) / 100));   // 100+50 = 150
  const AMT = /(\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?|\d+(?:\.\d{1,2})?)\s*(บาท|บ\.|บ(?![ก-๙]))?/, am = maskNum_(s).match(AMT) || s.match(AMT);   // ข้ามเลขที่ไม่ใช่เงินก่อน (25 ธ.ค. ข้าว 60 = 60 · ข้าว 2 จาน 120 = 120)
  if (!am) return null;
  const amount = Number(am[1].replace(/,/g, ''));
  const note = (s.slice(0, am.index) + ' ' + s.slice(am.index + am[0].length)).replace(/\s+/g, ' ').trim();
  const all = moneyAll_();
  const it = moneySave_({ type: type, date: date, amount: amount, note: note || (type === 'in' ? 'รายรับ' : 'รายจ่าย'), cat: moneyGuessCat_(type, note, all) });
  return it;
}

function moneyMonth_(month) {
  const list = moneyAll_().filter(x => String(x.date).slice(0, 7) === month);
  const sum = t => list.filter(x => x.type === t).reduce((s, x) => s + Number(x.amount || 0), 0);
  return { list: list, inc: sum('in'), out: sum('out') };
}

function moneyLineAfter_(it) {
  const m = moneyMonth_(String(it.date).slice(0, 7));
  return (it.type === 'in' ? '💰 รับ ' : '💸 จ่าย ') + fmtBaht_(it.amount) + ' · ' + it.note + (it.cat ? ' [' + it.cat + ']' : '') +
    (it.date !== todayStr_() ? ' · ' + fmt_(it.date, '') : '') +
    '\nเดือนนี้ รับ ' + fmtBaht_(m.inc) + ' · จ่าย ' + fmtBaht_(m.out) + ' · เหลือ ' + fmtBaht_(m.inc - m.out);
}

/** #9 จดเงินสำเร็จ (ใบเสร็จพิมพ์สด) */
function moneySavedFlex_(it, prefix) {
  const m = moneyMonth_(String(it.date).slice(0, 7)), inc = it.type === 'in';
  return oaCard_({ theme: 'receipt', hero: inc ? '9-1' : '9', alt: (inc ? 'รับ ' : 'จ่าย ') + fmtBaht_(it.amount) + ' · ' + it.note, kicker: prefix || 'จดแล้ว ✓',
    title: (inc ? '+' : '−') + fmtBaht_(it.amount), sub: it.note + (it.cat ? ' · ' + it.cat : '') + (it.date !== todayStr_() ? ' · ' + fmt_(it.date, '') : ''),
    body: [{ t: 'kv', r: [['รับเดือนนี้', fmtBaht_(m.inc)], ['จ่ายเดือนนี้', fmtBaht_(m.out)], ['เหลือ', fmtBaht_(m.inc - m.out)]] }, { t: 'note', x: 'จดผิด? แตะปุ่มด้านล่างเปลี่ยนเป็นรับ/จ่าย หรือลบ' }] });
}

/** #12 แยกหมวด (พิซซ่า) */
function moneySummaryFlex_() {
  const m = moneyMonth_(todayStr_().slice(0, 7)), by = {};
  m.list.filter(x => x.type === 'out').forEach(x => { const k = x.cat || 'อื่นๆ'; by[k] = (by[k] || 0) + Number(x.amount || 0); });
  const top = Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 6);
  return oaCard_({ theme: 'peach', hero: '12', alt: 'เงินเดือนนี้ รับ ' + fmtBaht_(m.inc) + ' จ่าย ' + fmtBaht_(m.out), kicker: 'เดือนนี้แบ่งไปไหนบ้าง', title: 'จ่ายไป ' + fmtBaht_(m.out), sub: 'รับ ' + fmtBaht_(m.inc) + ' · เหลือ ' + fmtBaht_(m.inc - m.out),
    body: top.length ? [{ t: 'rows', r: top.map(([k, v]) => [k, fmtBaht_(v) + (m.out ? ' · ' + Math.round(v * 100 / m.out) + '%' : '')]) }] : [{ t: 'note', x: 'ยังไม่มีรายจ่ายเดือนนี้ ลองพิมพ์ จ่าย 120 ข้าว' }],
    btns: [{ label: 'เปิดแอปเงิน', action: { type: 'uri', uri: HK_WEB + 'money.html' } }] });
}

function moneySummaryText_() {
  const month = todayStr_().slice(0, 7);
  const m = moneyMonth_(month);
  const by = {};
  m.list.filter(x => x.type === 'out').forEach(x => { const k = x.cat || 'อื่นๆ'; by[k] = (by[k] || 0) + Number(x.amount || 0); });
  const top = Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 5);
  return '💰 เดือนนี้\nรายรับ ' + fmtBaht_(m.inc) + '\nรายจ่าย ' + fmtBaht_(m.out) + '\nคงเหลือ ' + fmtBaht_(m.inc - m.out) +
    (top.length ? '\n\nจ่ายมากสุด\n' + top.map(([k, v]) => '• ' + k + ' ' + fmtBaht_(v)).join('\n') : '') +
    '\n\nจด: จ่าย 120 ข้าว · รับ 25000 เงินเดือน';
}

/** รูปที่ส่งมาทาง LINE (รอจัด) → รายรับ/รายจ่ายส่วนตัว */
function moneyFromPending_(fid, type, pend) {
  const file = DriveApp.getFileById(fid);
  const o = (pend && pend.ocr) || {};
  const note = (o.via === 'ai' || o.memo ? docNote_(o) : '') || (pend && pend.vendor) || (type === 'in' ? 'รายรับ' : 'รายจ่าย');
  const m = moneySave_({ type: type, date: o.date || todayStr_(), amount: o.amount || 0, note: note,
    cat: (type === 'out' && o.mcat) || moneyGuessCat_(type, note, moneyAll_()), pay: o.pay || (pend && pend.kind === 'slip' ? 'โอน' : '') });
  return moneyAttach_(m, file, (pend && pend.mime) || file.getMimeType(), '');
}

/* ===================== 🎯 งบรายหมวด · 🔁 รายจ่ายประจำ · 📊 สรุปเดือน ===================== */
/* ตั้งค่าเก็บใน Script Property MONEY_CFG = { budgets: {หมวด: บาท}, recur: [{id, note, cat, amount, day, type, auto, last}], warned: {'yyyy-mm': {หมวด: 80|100}}, monthSent } */
function moneyCfg_() {
  let c = {};
  try { c = JSON.parse(props.getProperty('MONEY_CFG') || '{}'); } catch (e) { c = {}; }
  c.budgets = c.budgets || {}; c.recur = Array.isArray(c.recur) ? c.recur : []; c.warned = c.warned || {};
  c.recur.forEach(r => { if (!r.auto && r.nag === undefined) r.nag = r.last || ''; });   // v46: เตือนแล้ว (nag) แยกจากจดแล้ว (last)
  return c;
}
/** 🛡 รวมตั้งค่าที่ส่งมาทั้งชุดกับของเดิม (ใช้ทั้งหลังบ้านและ acct.js — แก้ให้เหมือนกัน)
 *  รายการประจำ: last/nag เอาเดือนที่ใหม่กว่า · เป้าออม: มี _b (ยอดตอนโหลด) = บวกเฉพาะส่วนต่าง กันสองเครื่องเก็บเงินทับกัน */
function moneyCfgKeep_(oldR, newR) {
  const o = {}; (oldR || []).forEach(r => { o[r.id] = r; });
  const later = (a, b) => !!a && (String(a).charAt(0) === 'w') === (String(b || '').charAt(0) === 'w') && String(a).length === String(b || a).length && String(a) > String(b || '');   // เทียบเฉพาะรอบชนิดเดียวกัน (เปลี่ยนความถี่ = ใช้ค่าใหม่)
  (newR || []).forEach(r => { const p = o[r.id]; if (!p || (p.freq || 'm') !== (r.freq || 'm')) return; if (later(p.last, r.last)) r.last = String(p.last); if (later(p.nag, r.nag)) r.nag = String(p.nag); });
}
function moneyGoalsMerge_(oldG, inG, outG) {
  const o = {}; (oldG || []).forEach(g => { o[g.id] = g; });
  outG.forEach((g, i) => {
    const src = inG.find(x => String(x.id) === g.id), p = o[g.id];
    if (!p || !src || src._b === undefined || src._b === null) return;
    g.saved = Math.max(0, Math.round(((Number(p.saved) || 0) + (Number(src.saved) || 0) - (Number(src._b) || 0)) * 100) / 100);
    const bl = Math.max(0, Number(src._bl) || 0);
    g.log = (p.log || []).concat(g.log.slice(Math.min(bl, g.log.length))).slice(-60);
  });
}
function moneyWalletsNorm_(ws) {
  return (Array.isArray(ws) ? ws : []).slice(0, 12).map(w => ({ id: String(w.id || Utilities.getUuid().replace(/-/g, '').slice(0, 10)), name: String(w.name || '').trim().slice(0, 30),
    kind: ['cash', 'bank', 'card', 'ewallet'].indexOf(w.kind) > -1 ? w.kind : 'cash', open: Math.round((Number(w.open) || 0) * 100) / 100,
    cut: Math.min(31, Math.max(0, Number(w.cut) || 0)), due: Math.min(31, Math.max(0, Number(w.due) || 0)), off: !!w.off })).filter(w => w.name);
}
function moneyCfgSet_(p) {
  const c = moneyCfg_();
  const old = JSON.parse(JSON.stringify({ recur: c.recur || [], goals: c.goals || [] }));
  if (p.budgets) {
    const b = {};
    Object.keys(p.budgets).forEach(k => { const v = Number(String(p.budgets[k]).replace(/[,\s]/g, '')); if (k && v > 0) b[String(k).slice(0, 40)] = Math.round(v); });
    c.budgets = b;
  }
  if (p.recur) {
    c.recur = p.recur.slice(0, 50).map(r => ({
      id: String(r.id || Utilities.getUuid().replace(/-/g, '').slice(0, 12)),
      note: String(r.note || '').trim().slice(0, 80), cat: String(r.cat || '').slice(0, 40),
      amount: Math.max(0, Number(String(r.amount).replace(/[,\s]/g, '')) || 0), day: Math.min(31, Math.max(1, Number(r.day) || 1)),
      type: r.type === 'in' ? 'in' : 'out', vary: !!r.vary, auto: !!r.auto && !r.vary, last: String(r.last || ''), nag: String(r.nag || ''),
      freq: ['w', 'y'].indexOf(r.freq) > -1 ? r.freq : 'm', wd: Math.min(6, Math.max(0, Number(r.wd) || 0)), mon: Math.min(12, Math.max(1, Number(r.mon) || 1)), until: /^\d{4}-\d{2}-\d{2}$/.test(String(r.until || '')) ? String(r.until) : '',
    })).filter(r => r.note && (r.amount || r.vary));   // vary = ยอดเปลี่ยนทุกเดือน (ค่าไฟ ค่าน้ำ) จดให้เองไม่ได้ เตือนอย่างเดียว
    moneyCfgKeep_(old.recur, c.recur);   // 🛡 เครื่องที่เปิดค้างไว้นานส่ง last/nag เก่ามา = ไม่ย้อน (กันจดรายการประจำซ้ำทับของที่แก้ไว้)
  }
  // 🐷 เป้าออมเงิน [{id, name, target, saved, by:'yyyy-mm', log:[{d, a}]}]
  if (p.goals) {
    c.goals = p.goals.slice(0, 20).map(g => ({
      id: String(g.id || Utilities.getUuid().replace(/-/g, '').slice(0, 12)), name: String(g.name || '').trim().slice(0, 60),
      target: Math.max(0, Number(g.target) || 0), saved: Math.max(0, Number(g.saved) || 0), by: /^\d{4}-\d{2}$/.test(String(g.by || '')) ? String(g.by) : '',
      log: (Array.isArray(g.log) ? g.log : []).slice(-60).map(x => ({ d: String(x.d || '').slice(0, 10), a: Number(x.a) || 0 })),
    })).filter(g => g.name && g.target);
    moneyGoalsMerge_(old.goals, p.goals, c.goals);
  }
  // 👛 กระเป๋าเงิน [{id, name, kind cash|bank|card|ewallet, open ยอดยกมา, cut วันตัดรอบบัตร, due วันครบกำหนดจ่าย, off ซ่อน}] · wdef = กระเป๋าตั้งต้นตอนจด
  if (p.wallets) {
    const was = c.wallets || []; c.wallets = moneyWalletsNorm_(p.wallets);
    const ren = {}; was.forEach(o => { const n = c.wallets.find(w => w.id === o.id); if (n && n.name && n.name !== o.name) ren[o.name] = n.name; });
    if (Object.keys(ren).length) moneyRenPay_(ren);   // ✏️ เปลี่ยนชื่อกระเป๋า = รายการเดิมย้ายตาม (เดิมยอดหาย)
  }
  if (p.wdef !== undefined) c.wdef = String(p.wdef || '').slice(0, 30);
  // 💳 พร้อมเพย์ของเจ้าของ (เบอร์ 10 หลัก / เลข 13 หลัก / e-wallet 15 หลัก) ใช้ทำ QR ในข้อความทวง
  if (p.pp !== undefined) {
    const d = String(p.pp || '').replace(/\D/g, '');
    if (d && !/^(0\d{9}|\d{13}|\d{15})$/.test(d)) throw new Error('พร้อมเพย์ต้องเป็นเบอร์ 10 หลัก หรือเลข 13/15 หลัก');
    c.pp = d;
  }
  props.setProperty('MONEY_CFG', JSON.stringify(c));
  return { budgets: c.budgets, recur: c.recur, pp: c.pp || '', goals: c.goals || [], wallets: c.wallets || [], wdef: c.wdef || '' };
}
/** 🗓 รอบรายการประจำ (เหมือน recPer/recDueDay ใน money.js): m เดือน · w สัปดาห์ (จันทร์–อาทิตย์, wd 0=อาทิตย์) · y ปี */
function moneyRecPer_(r, ds) {
  const f = r.freq || 'm';
  if (f === 'w') { const d = new Date(ds + 'T12:00:00'), k = (d.getDay() + 6) % 7, from = addDays_(ds, -k); return { from: from, to: addDays_(from, 6), key: 'w' + from }; }
  if (f === 'y') return { from: ds.slice(0, 4) + '-01-01', to: ds.slice(0, 4) + '-12-31', key: ds.slice(0, 4) };
  return { from: ds.slice(0, 7) + '-01', to: ds.slice(0, 7) + '-31', key: ds.slice(0, 7) };
}
function moneyRecDue_(r, ds) {
  const f = r.freq || 'm';
  if (f === 'w') return addDays_(moneyRecPer_(r, ds).from, (Number(r.wd || 0) + 6) % 7);
  const y = Number(ds.slice(0, 4)), mo = f === 'y' ? Math.min(12, Math.max(1, Number(r.mon) || 1)) : Number(ds.slice(5, 7));
  return y + '-' + pad_(mo) + '-' + pad_(Math.min(Number(r.day) || 1, new Date(y, mo, 0).getDate()));
}
/** ทุกเช้า: รายการประจำที่ถึงวัน (auto = จดให้เลย) + เตือนงบใกล้เต็ม + วันที่ 1 สรุปเดือนก่อน → ข้อความรวมไว้ในสรุปตอนเช้า */
function moneyDaily_() {
  const c = moneyCfg_();
  const today = todayStr_(), month = today.slice(0, 7), dd = Number(today.slice(8, 10));
  const lastDay = new Date(Number(today.slice(0, 4)), Number(today.slice(5, 7)), 0).getDate();
  const out = [];
  let changed = false;
  // 🔁 รายการประจำ
  // วันนี้ถึง/เลยวันกำหนดแล้วยังไม่ได้จดเดือนนี้ = ทำ (เดิมต้องตรงวันพอดี ถ้าเช้านั้นระบบไม่รัน = ข้ามทั้งเดือน · ไอดีตายตัวกันจดซ้ำ)
  const mon = moneyMonth_(month).list;
  // รอบ (เดือน/สัปดาห์/ปี) ที่ยังไม่ทำ และถึงวันกำหนดของรอบนี้แล้ว · เลยวันสิ้นสุด (until) = ข้าม
  const due = c.recur.filter(r => { const per = moneyRecPer_(r, today); return (!r.until || today <= r.until) && (r.auto ? r.last : r.nag) !== per.key && today >= moneyRecDue_(r, today); });
  const done = [], remind = [];
  const yearList = due.some(r => r.freq === 'y') ? moneyAll_().filter(x => String(x.date).slice(0, 4) === today.slice(0, 4)) : null;
  due.forEach(r => {
    const per = moneyRecPer_(r, today), inPer = (r.freq || 'm') === 'm' ? mon : (r.freq === 'y' ? yearList : mon.concat(per.from.slice(0, 7) < month ? moneyMonth_(per.from.slice(0, 7)).list : [])).filter(x => x.date >= per.from && x.date <= per.to);
    if (!r.auto) { r.nag = per.key; changed = true; if (!moneyRecPaid_(r, inPer)) remind.push(r); return; }
    if (r.auto && moneyRecPaid_(r, inPer)) { r.last = per.key; changed = true; return; }   // จดเองไปแล้ว (จ่ายก่อนกำหนด) = ไม่จดซ้ำ
    if (r.auto) { moneySave_({ id: 'rc' + String(r.id || r.note).replace(/\W/g, '').slice(0, 24) + per.key.replace(/\W/g, ''), date: today, type: r.type, amount: r.amount, cat: r.cat, note: '🔁 ' + r.note }); done.push(r); }   // ไอดีตายตัวต่อรอบ: รันซ้ำ = ทับรายการเดิม ไม่จดซ้ำ
    r.last = per.key; changed = true;
  });
  if (done.length) out.push('🔁 จดรายการประจำให้แล้ว\n' + done.map(r => '• ' + r.note + ' ' + fmtBaht_(r.amount)).join('\n'));
  if (remind.length) out.push('🔔 ถึงวันจ่ายรายการประจำ\n' + remind.map(r => '• ' + r.note + ' ' + (r.vary ? '(ยอดเปลี่ยนทุกเดือน' + (r.amount ? ' ประมาณ ' + fmtBaht_(r.amount) : '') + ')' : fmtBaht_(r.amount))).join('\n') + '\n(จ่ายแล้วจดในแอปหรือพิมพ์ "จ่าย ' + remind[0].amount + ' ' + remind[0].note + '")');
  // 🎯 งบใกล้เต็ม (เตือนครั้งเดียวต่อระดับ 80% / 100% ต่อเดือน)
  const cats = Object.keys(c.budgets);
  if (cats.length) {
    const by = moneyBudUsed_(mon, cats);
    const w = c.warned[month] = c.warned[month] || {};
    const warns = [];
    cats.forEach(k => {
      const used = by[k] || 0, lim = c.budgets[k], pct = used / lim * 100, lvl = pct >= 100 ? 100 : pct >= 80 ? 80 : 0;
      if (lvl && (w[k] || 0) < lvl) { warns.push((lvl === 100 ? '🔴 ' : '🟡 ') + k + ' ใช้ไป ' + Math.round(pct) + '% (' + fmtBaht_(used) + ' จากงบ ' + fmtBaht_(lim) + ')'); w[k] = lvl; changed = true; }
    });
    if (warns.length) out.push('🎯 งบเดือนนี้\n' + warns.join('\n'));
    Object.keys(c.warned).forEach(k => { if (k < month) delete c.warned[k]; });
  }
  // 📊 วันที่ 1 = สรุปเดือนก่อน
  if (dd === 1 && c.monthSent !== month) {
    const pm = Utilities.formatDate(new Date(Number(today.slice(0, 4)), Number(today.slice(5, 7)) - 2, 15), TZ, 'yyyy-MM');
    const ppm = Utilities.formatDate(new Date(Number(today.slice(0, 4)), Number(today.slice(5, 7)) - 3, 15), TZ, 'yyyy-MM');
    const a = moneyMonth_(pm), b = moneyMonth_(ppm), byG = {}, by = moneyBudUsed_(a.list, Object.keys(c.budgets));
    a.list.filter(x => x.type === 'out').forEach(x => { const k = moneyCatGroup_('out', x.cat); byG[k] = (byG[k] || 0) + Number(x.amount || 0); });
    const top = Object.entries(byG).sort((x, y) => y[1] - x[1]).slice(0, 5);
    const cmp = b.out ? ' (' + (a.out >= b.out ? '▲' : '▼') + Math.abs(Math.round((a.out - b.out) / b.out * 100)) + '% จากเดือนก่อน)' : '';
    const bud = Object.keys(c.budgets).map(k => { const u = by[k] || 0; return (u > c.budgets[k] ? '🔴 ' : '🟢 ') + k + ' ' + fmtBaht_(u) + ' / ' + fmtBaht_(c.budgets[k]); });
    out.push('📊 สรุปเดือน ' + pm + '\nรายรับ ' + fmtBaht_(a.inc) + '\nรายจ่าย ' + fmtBaht_(a.out) + cmp + '\nคงเหลือ ' + fmtBaht_(a.inc - a.out) +
      (top.length ? '\n\nจ่ายมากสุด\n' + top.map(([k, v]) => '• ' + k + ' ' + fmtBaht_(v)).join('\n') : '') + (bud.length ? '\n\nงบรายหมวด\n' + bud.join('\n') : ''));
    c.monthSent = month; changed = true;
  }
  if (changed) props.setProperty('MONEY_CFG', JSON.stringify(c));
  return out.join('\n\n');
}

/** ยอดใช้ต่องบ: งบที่กลุ่ม = รวมทุกหมวดย่อยในกลุ่ม · งบที่หมวดย่อย = เฉพาะหมวดนั้น */
function moneyBudUsed_(list, keys) {
  const out = {};
  (keys || []).forEach(k => { out[k] = 0; });
  (list || []).filter(x => x.type === 'out').forEach(x => {
    const c = String(x.cat || '').trim() || 'อื่นๆ', g = moneyCatGroup_('out', c), a = Number(x.amount || 0);
    if (Object.prototype.hasOwnProperty.call(out, c)) out[c] += a;
    if (g !== c && Object.prototype.hasOwnProperty.call(out, g)) out[g] += a;
  });
  return out;
}
/** รายการประจำนี้จดแล้วในเดือนนั้นไหม (ชื่อตรง หรือ หมวดตรง + ยอดตรง/ยอดเปลี่ยนได้) · ตรงกับ recPaid ใน money.js */
function moneyRecPaid_(r, list, recur) {
  const full = String(r.note || '').trim(), clash = (recur || moneyCfg_().recur || []).some(o => o !== r && o.id !== r.id && String(o.note || '').trim().slice(0, 6) === full.slice(0, 6));   // ผ่อนรถ เก๋ง / ผ่อนรถ กระบะ = ต้องตรงทั้งชื่อ
  const nm = clash ? full : full.slice(0, 6), t = r.type === 'in' ? 'in' : 'out', rg = r.cat ? moneyCatGroup_(t, r.cat) : '';
  const tree = MONEY_TREE[t].find(g => g[0] === r.cat), leaf = r.cat && !MONEY_CAT_OLD[r.cat] && !(tree && tree[2].length);
  return (list || []).some(x => x.type === t && !x.goal && ((nm && String(x.note || '').indexOf(nm) > -1 && (!rg || !x.cat || moneyCatGroup_(t, x.cat) === rg)) || (leaf && x.cat === r.cat && (r.vary || Number(x.amount) === Number(r.amount)))));
}
/** ✏️ เปลี่ยนชื่อกระเป๋าในรายการที่จดไว้ {เดิม: ใหม่} · ช่อง pay ทุกรายการ + ปลายทางของการโอน (cat ของ tr) */
function moneyRenPay_(ren) {
  const sh = moneySheet_(), n = sh.getLastRow() - 1; if (n < 1) return;
  const has = k => Object.prototype.hasOwnProperty.call(ren, k), at = h => MONEY_HEADERS.indexOf(h), rg = sh.getRange(2, 1, n, MONEY_HEADERS.length), v = rg.getDisplayValues(), now = stamp_();
  let k = 0;
  v.forEach(r => { let c = false; if (has(r[at('pay')])) { r[at('pay')] = ren[r[at('pay')]]; c = true; } if (r[at('type')] === 'tr' && has(r[at('cat')])) { r[at('cat')] = ren[r[at('cat')]]; c = true; } if (c) { r[at('updated')] = now; k++; } });
  if (!k) return;
  ['pay', 'cat', 'updated'].forEach(h => sh.getRange(2, at(h) + 1, n, 1).setNumberFormat('@').setValues(v.map(r => [r[at(h)]])));
  moneyBump_();
}
/** 🗂 ย้ายหมวดหลายรายการทีเดียว [{id, cat}] (ย้ายหมวดเก่า → หมวดย่อย / ยกเลิกการย้าย) · เขียนเฉพาะคอลัมน์ cat + updated */
function moneyRecat_(changes) {
  const map = {};
  (Array.isArray(changes) ? changes : []).slice(0, 5000).forEach(c => { if (c && c.id) map[String(c.id)] = String(c.cat || '').trim().slice(0, 40); });
  if (!Object.keys(map).length) return 0;
  const sh = moneySheet_(), n = sh.getLastRow() - 1;
  if (n < 1) return 0;
  const ii = MONEY_HEADERS.indexOf('id'), ci = MONEY_HEADERS.indexOf('cat'), ui = MONEY_HEADERS.indexOf('updated');
  const ids = sh.getRange(2, ii + 1, n, 1).getValues(), cr = sh.getRange(2, ci + 1, n, 1), cats = cr.getValues();
  const ur = sh.getRange(2, ui + 1, n, 1), ups = ur.getValues(), now = stamp_();
  let k = 0;
  ids.forEach((r, i) => { const id = String(r[0]); if (Object.prototype.hasOwnProperty.call(map, id) && String(cats[i][0]) !== map[id]) { cats[i][0] = map[id]; ups[i][0] = now; k++; } });
  if (k) { cr.setNumberFormat('@').setValues(cats); ur.setNumberFormat('@').setValues(ups.map(r => [String(r[0])])); moneyBump_(); }
  return k;
}

/** สรุปเงินของเดือน (ใช้ในข้อความ สรุปเดือน) */
function monthMoney_(month) {
  if (!/^\d{4}-\d{2}$/.test(String(month || ''))) month = todayStr_().slice(0, 7);
  const mm = moneyMonth_(month), byCat = {};
  mm.list.filter(x => x.type === 'out').forEach(x => { const k = moneyCatGroup_('out', x.cat); byCat[k] = (byCat[k] || 0) + Number(x.amount || 0); });
  const pm = Utilities.formatDate(new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)) - 2, 15), TZ, 'yyyy-MM');
  const prev = moneyMonth_(pm);
  const c = moneyCfg_();
  const bu = moneyBudUsed_(mm.list, Object.keys(c.budgets || {}));
  const budgets = Object.keys(c.budgets || {}).map(k => ({ cat: k, limit: c.budgets[k], used: bu[k] || 0 }));
  let they = 0, me = 0, people = [];
  try { people = oweNet_(); people.forEach(p => { if (p.net > 0) they += p.net; else me -= p.net; }); } catch (e) {}
  return {
    money: { inc: mm.inc, out: mm.out, count: mm.list.length, prevInc: prev.inc, prevOut: prev.out,
      cats: Object.entries(byCat).sort((a, b) => b[1] - a[1]).slice(0, 8), budgets: budgets },
    owe: { they: they / 100, me: me / 100, people: people.sort((a, b) => Math.abs(b.net) - Math.abs(a.net)).slice(0, 6).map(p => ({ name: p.name, net: p.net / 100 })) },
  };
}

