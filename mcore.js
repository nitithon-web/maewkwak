/* แมวกวัก — ตัวช่วยร่วมของหน้าเงิน / หารกัน (โหลดก่อน money.js / split.js) */
const $ = s => document.querySelector(s);
const LS = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); return true; }
    catch (e) {   // 🩹 ที่เก็บเต็ม (เดิมเงียบ แคชค้างของเก่า) → เตือนครั้งเดียวต่อการเปิดหน้า
      if (!LS.full) { LS.full = 1; setTimeout(() => { try { showStatus('ที่เก็บข้อมูลในเครื่องเต็ม เครื่องนี้จำข้อมูลใหม่ไม่ได้ ลองลบรูปพื้นหลังในตั้งค่า'); } catch (x) {} }, 0); }
      return false;
    }
  },
};
const DEFAULT_URL = 'https://script.google.com/macros/s/AKfycbwzD8Bffxcrd4Md_RgM-XcxiBWssGCvqV3zasNlXL-UR1Ulet2XySmBAz5MV6iERtJA/exec';
const cfg = LS.get('cfg', { url: '', key: '' });
if (!cfg.url) cfg.url = DEFAULT_URL;

/* หมวด 2 ชั้น: [กลุ่ม, ไอคอน, [[หมวดย่อย, ไอคอน]]] · ชื่อกลุ่มเลือกเป็นหมวดทั่วไปได้ · ชุดเดียวกับ MONEY_TREE ใน Money.gs (tests/cats.test.js ตรวจ) */
const CAT_TREE = {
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
/* ชื่อหมวดเดิม (ก่อน v178) → กลุ่มใหม่ ใช้ตอนย้ายรายการเก่า (moneyRecat) */
const CAT_OLD = { 'เครื่องดื่ม/กาแฟ': 'เครื่องดื่ม', 'ค่าเช่าห้อง': 'ค่าเช่า', 'ค่าน้ำไฟ/โทรศัพท์': 'ค่าบิล', 'บันเทิง/ท่องเที่ยว': 'บันเทิง' };
/* CATS[type] = [[ชื่อ, ไอคอน, กลุ่ม]] เรียงกลุ่มแล้วตามด้วยหมวดย่อยของกลุ่มนั้น */
const CATS = {};
const CAT_GRP = { out: {}, in: {} };
['out', 'in'].forEach(t => { CATS[t] = []; CAT_TREE[t].forEach(([g, ic, subs]) => { CATS[t].push([g, ic, g]); CAT_GRP[t][g] = g; subs.forEach(([n, si]) => { CATS[t].push([n, si, g]); CAT_GRP[t][n] = g; }); }); });
/** กลุ่มของหมวด (หมวดที่ตั้งชื่อเองหรือชื่อเดิม = ตัวมันเอง / กลุ่มใหม่ที่ย้ายไป) */
const catGroup = (type, cat) => { const c = String(cat || '').trim() || 'อื่นๆ', t = type === 'in' ? 'in' : 'out'; return CAT_GRP[t][c] || CAT_GRP[t][CAT_OLD[c]] || c; };
const catSubs = (type, g) => ((CAT_TREE[type === 'in' ? 'in' : 'out'].find(x => x[0] === g) || [0, 0, []])[2]).map(x => x[0]);
/* คำเดาหมวด (หมวดย่อยก่อน คำกว้างทีหลัง): ชุดเดียวกับ MONEY_CATS ใน Money.gs (tests/cats.test.js ตรวจว่าตรงกัน แก้ที่หนึ่งต้องแก้อีกที่) */
const KW = {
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
const icon = (type, cat) => ((CATS[type] || []).find(c => c[0] === cat) || (CATS[type] || []).find(c => c[0] === CAT_OLD[cat]) || [0, type === 'in' ? '💰' : (cat ? '🏷' : '📦')])[1];

let items = LS.get('money', []);
let view = LS.get('moneyView', 'list');

/* ---------- ช่วยเหลือ ---------- */
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
// 🕐 วันที่ตามเวลาไทยเสมอ (หลังบ้านใช้ Asia/Bangkok · ไปต่างประเทศแล้วจดตอนใกล้เที่ยงคืนจะไม่ลงคนละวัน/เดือน)
const today = () => { try { return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Bangkok' }); } catch (e) { return ymd(new Date()); } };
const baht = n => { const v = Number(n || 0); return '฿' + v.toLocaleString('th-TH', Number.isInteger(v) ? {} : { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
const sum = list => Math.round(list.reduce((s, x) => s + Math.round(Number(x.amount || 0) * 100), 0)) / 100;   // รวมเป็นสตางค์ กันทศนิยมเพี้ยน (0.1+0.2)
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random()).replace(/[-.]/g, '');
const monthName = m => new Date(m + '-01T00:00:00').toLocaleDateString('th-TH', { month: 'long', year: 'numeric' });
const monthShort = m => new Date(m + '-01T00:00:00').toLocaleDateString('th-TH', { month: 'short' });
const addMonth = (m, n) => { const [y, mo] = m.split('-').map(Number); const d = new Date(y, mo - 1 + n, 1); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; };
const inMonth = (x, m) => (x.date || '').slice(0, 7) === m;
const dayLabel = s => { const t = today(); const y = ymd(new Date(Date.now() - 864e5)); const d = new Date(s + 'T00:00:00'); return (s === t ? 'วันนี้ · ' : s === y ? 'เมื่อวาน · ' : '') + d.toLocaleDateString('th-TH', { weekday: 'short', day: 'numeric', month: 'short' }); };
/* เลขไทย ๑๒๓ → 123 · ตัด ฿ ออก (พิมพ์ยอดจากแป้นไทย) */
const normNum = s => String(s ?? '').replace(/[๐-๙]/g, d => '๐๑๒๓๔๕๖๗๘๙'.indexOf(d)).replace(/฿\s*/g, '');
/* >>> มาสก์เลขที่ไม่ใช่เงิน: ต้องเหมือน Chat.gs ทุกตัวอักษร (tests/parse.test.js เทียบให้) */
/* RX_: เครื่องรุ่นเก่า (iOS ต่ำกว่า 16.4) ไม่รู้จัก (?<!…) ในตัวค้นหา → ข้ามกฎนั้น ไม่ให้ทั้งไฟล์พัง · ห้ามเขียน /(?<!…)/ ตรงๆ */
const RX_ = (s, f) => { try { return new RegExp(s, f); } catch (e) { return /$^/g; } };
const NOT_BAHT = '(?!\\s*(?:บาท|บ\\.|บ(?![ก-๙])|฿))';
const NUM_MASK = [
  /https?:\/\/\S+/gi, /(?:otp|รหัส\s*otp|รหัสยืนยัน)\D{0,8}\d+/gi,                                  // ลิงก์ · รหัส OTP
  /\d[\d,]*(?:\.\d+)?\s*(?:ก้าว|%|เปอร์เซ็น(?:ต์)?|กม\.?|กิโลเมตร|km|แคล(?:อรี่)?|องศา|ซม\.?|มล\.?|ml|กรัม|cc|ซีซี|mg|มก\.?|btu|บีทียู|lbs?|oz|นิ้ว|วัตต์|[gmt]b|gen|hz|mah)(?![ก-๙a-z])/gi,       // ไม่ใช่เงิน
  /(?:เบนซิน|น้ำมัน|โซฮอล์|ดีเซล|ปตท\.?|ปั๊ม)\s*(?:91|95|20|85|7)(?=\s+\D*\d)/g, /(?:ห้อง|บ้านเลขที่)\s*\d{2,4}(?=\s+\d{3,})/g,   // น้ำมัน 95 1000 · ค่าห้อง 305 4500
  RX_(String.raw`(?<!\d)7\s*-\s*(?:11|eleven)(?!\d)`, 'gi'),                                                         // 7-11 = ชื่อร้าน
  /\d{1,4}\s*[\/\-]\s*\d{1,2}\s*[\/\-]\s*\d{2,4}/g,                                            // 25/12/2569
  RX_(String.raw`(?<![\d.,])[1-3]\s*(?:\+|แถม)\s*1(?![\d.,])`, 'g'), /ทอง\s*[\d.]+\s*(?:บาท|สลึง)(?=\s+\d{4,})/g,                             // โปร 1+1 · ทอง 1 บาท 42000
  /(?:ไซส์|ไซซ์|size|งวด(?:ที่)?|ม\.|ตี|ทะเบียน\s*[ก-๙\d]{0,4})\s*\d{1,2}(?:\/\d{1,2})?(?![\d,.]*\d)/gi, /(?:คะแนน(?:สอบ)?|หวยออก|เลขบัญชี|ทะเบียน\s*[ก-๙\d]{1,4})\s*[\d\-]+/g,
  /(?:ปีใหม่|สมาชิก|รุ่น)\s*(?:25|20)\d\d(?=\s+\D*\d)/g, /\b(?!\d+(?:b|thb|baht)\b|(?:thb|b)\d+\b)(?=[a-z\d]*[a-z])(?=[a-z\d]*\d)[a-z\d]{2,6}\b(?=\s.*\d)/gi,   // A4 · 9W · 5w30
  RX_(String.raw`(?<![\d.,\-])\d\s*-\s*\d(?![\d\-.,])`, 'g'), /^\s*5{3,}\s*$/,                                               // บอล 3-1 · 555
  RX_('(?<!\\d)\\d{1,2}\\/\\d{1,2}(?!\\d)', 'g'),                                          // 25/12
  RX_(String.raw`(?<!\d)\d{1,2}\s*(?:ม\.ค\.?|ก\.พ\.?|มี\.ค\.?|เม\.ย\.?|พ\.ค\.?|มิ\.ย\.?|ก\.ค\.?|ส\.ค\.?|ก\.ย\.?|ต\.ค\.?|พ\.ย\.?|ธ\.ค\.?|(?:มกรา|กุมภา|มีนา|เมษา|พฤษภา|มิถุนา|กรกฎา|สิงหา|กันยา|ตุลา|พฤศจิกา|ธันวา)(?:คม|ยน|พันธ์)?)(?:\s*(?:25\d\d|20\d\d))?`, 'g'),   // 25 ธ.ค. 2569
  RX_('(?<!\\d)(?:[01]?\\d|2[0-4]):[0-5]\\d(?!\\d)', 'g'), RX_('(?<!\\d)(?:[01]?\\d|2[0-4])\\.[0-5]\\d(?!\\d)(?=\\s*(?:น\\.|-)|\\s+\\d)', 'g'),   // ค่าแท็กซี่ 22:15 180
  RX_('(?<!\\d)(?<!(?:ดอกเบี้ย(?:เข้า)?|ค่า[ก-๙]+)\\s*)(?:[01]?\\d|2[0-4])[:.][0-5]\\d(?!\\d)' + NOT_BAHT, 'g'),                   // 18.00 18:30 (45.50 = เงิน)
  RX_(String.raw`(?<![\d.,])\d{1,2}\s*(?:ทุ่ม|โมง|นาฬิกา|น\.|นาที|ชั่วโมง|ชม\.?|ขวบ)`, 'g'),                          // 2 ทุ่ม
  RX_(String.raw`(?<![\d.,])\d{1,2}\s*(?:วัน|คืน|เดือน|ปี|อาทิตย์|สัปดาห์)(?!\s*(?:นี้|ก่อน|ที่|หน้า|จันทร์|อังคาร|พุธ|พฤหัส|ศุกร์|เสาร์|อาทิตย์))`, 'g'),   // 3 วัน (แต่ "ข้าว 60 วันนี้" = เงิน)
  RX_(String.raw`(?<![\d.,])\d{1,2}(?:\.\d{1,2})?\s*(?:หน้า|เข็ม|เข่ง|รีม|แกลลอน|ปอนด์|ฟอง|ไม้|แผง|โหล|กำ|ก้อน|หวี|ช่อ|หัว|ดวง|ม้วน|กระถาง|หน่วย|แถว|ตลับ|กระสอบ|ถัง|เหยือก|ขัน|ชาม|ถ้วย|ก้าน|ลัง|ปี๊บ|จาน|แก้ว|ตัว|แผ่น|ชุด|เส้น|ที่|ผืน|เครื่อง|เม็ด|แท่ง|หลอด|ซอง|มื้อ|เที่ยว|ลิตร|เมตร|ขีด|โล|ขวด|ชิ้น|กล่อง|ถุง|อัน|ใบ|เล่ม|ห่อ|แพ็ค|แพค|กระป๋อง|ลูก|คู่|คน|ครั้ง|รอบ|กิโล|กก\.?)(?![ก-๙])`, 'g'),   // 2 จาน
  RX_(String.raw`(?<!\d)0\d{1,2}[\s\-]?\d{3}[\s\-]?\d{3,4}(?!\d)`, 'g'),                                             // เบอร์โทร
  RX_(String.raw`(?<![\d.,])\d{8,}(?![\d,])`, 'g'),                                                               // เลขยาว = เลขบัญชี/เลขพัสดุ
  RX_('(?:เลขห้อง|เลขที่|เลขโต๊ะ|(?<!ค่า|จอง|เช่า)ห้อง|ห้องที่|(?<!สาม)ชั้น|(?<!ข้าว)ซอย|หมู่|(?<!ค่า)(?:เบอร์|โทร)|รหัส|ข้อ|(?<!จอง)โต๊ะ|คิว|ครั้งที่|รอบที่|วันที่|สาย|อายุ|ตอนที่|ตอน|บทที่|พ\\.ศ\\.|ค\\.ศ\\.)\\s*\\d+(?![\\d,.]*\\d)' + NOT_BAHT, 'g'),
  RX_('(?:iphone|ไอโฟน|ipad|ios|android|galaxy|windows|ps|ver(?:sion)?|v|ep)\\.?\\s*\\d{1,2}(?![\\d,.]*\\d)' + NOT_BAHT, 'gi'),   // iphone 16 (แต่ iphone 29900 = เงิน)
  /ปี\s*(?:25|20)\d\d(?!\d)/g, RX_(String.raw`(?<!\d)5{4,}\+?(?!\d)|555\+`, 'g'),                                    // 5555 = หัวเราะ
];
function maskNum_(text) { let s = String(text); NUM_MASK.forEach(re => { s = s.replace(re, m => ' '.repeat(m.length)); }); return s; }
/* ---------- อ่าน "ข้าว 60" ให้เป็นรายการเงิน (ใช้ร่วมกันทั้งแชทและแอป · ไม่แตะของนอกบล็อกนี้) ---------- */
/** เลขไทย · 1.5k / 2 หมื่น / 3 พัน · 100+50 → ตัวเลขธรรมดา */
function moneyNum_(t) {
  let s = String(t == null ? '' : t).replace(/[๐-๙]/g, d => '๐๑๒๓๔๕๖๗๘๙'.indexOf(d)).replace(/฿\s*/g, '');
  const U = { k: 1e3, 'พัน': 1e3, 'หมื่น': 1e4, 'แสน': 1e5, 'ล้าน': 1e6 }, r = v => String(Math.round(v * 100) / 100);
  if (/วิ่ง|มาราธอน/.test(s)) s = s.replace(/(\d)\s*k(?![a-z0-9])/gi, '$1 กม.');   // วิ่ง 10k = ระยะทาง
  s = s.replace(RX_(String.raw`(?<![\d.,])(\d+(?:\.\d+)?)(?:k(?![a-z0-9])|\s*(พัน|หมื่น|แสน|ล้าน)(?![ก-๙]|\s*\d))`, 'gi'), (m, n, u) => r(Number(n) * U[u || 'k']));
  return s.replace(RX_(String.raw`(?<![\d.,/-])\d+(?:\.\d{1,2})?(?:\s*\+\s*\d+(?:\.\d{1,2})?)+(?![\d,/])`, 'g'), m => /^[1-3]\s*\+\s*1$/.test(m) ? m : r(m.split('+').reduce((a, x) => a + Number(x), 0)));
}
/** คำที่แปลว่าเงินเข้า แม้ไม่ได้พิมพ์ "รับ" นำหน้า */
const MONEY_IN = /^(?:ได้(?:รับ)?(?:เงิน|โบนัส|ค่า|คืน|ทิป|เงินคืน)|เงินเดือน(?!\s*(?:แม่บ้าน|พนักงาน|ลูกน้อง|คนงาน|คนขับ|พี่เลี้ยง))|โบนัส(?!\s*(?:พนักงาน|ลูกน้อง|แม่บ้าน|คนงาน|ทีม))|เงินเข้า(?!\s*(?:กองทุน|พอร์ต|บัญชี(?:ลูก|แม่|พ่อ)))|เงินปันผล|ปันผล|ดอกเบี้ยเข้า|ถูกหวย(?!\s*กิน)|ถูกรางวัล|คืนภาษี|(?:ได้)?ภาษีคืน|ลูกค้า(?:โอน|จ่าย)|(?:ขาย|เบิก)[ก-๙]*ได้(?=\s|\d)|รับ(?:ค่าจ้าง|ค่าแรง|เงิน|โอน|จ้าง))|^(?:แม่|พ่อ|ปู่|ย่า|ตา|ยาย|ลุง|ป้า|น้า|อา|พี่|แฟน|ที่บ้าน)\s*(?:โอน)?(?:ให้(?:เงิน|มา)?|มา)\s*\d|(?:เงินเดือน|เงิน|โอน|ค่าคอม|ค่าจ้าง|ค่าแรง)เข้า(?:\s|\d|$)/;
/** คำนำหน้าบอกประเภท · "รับ" นับเป็นรายรับเมื่อตามด้วยช่องว่าง ตัวเลข หรือคำเงิน (รับยา รับพัสดุ รับรถ = รายจ่าย) */
const PRE_IN = /^(?:\+|รายรับ|รับ(?=\s|\d|$|เงิน|ค่า|ทิป|โอน|จ้าง|ดอกเบี้ย|โบนัส|คืน|ปันผล|มัดจำ|ชำระ|รางวัล))\s*/, PRE_OUT = /^(?:-|รายจ่าย|จ่าย)\s*/;
const moneyBare_ = t => { const s = String(t).trim(); return s.replace(PRE_IN.test(s) ? PRE_IN : PRE_OUT, ''); };
/** {type:'in'|'out'|'', date:'YYYY-MM-DD'|'', amount:number|null, note} · today = วันนี้ (YYYY-MM-DD) */
function moneyParse_(text, today) {
  const p2 = n => (n < 10 ? '0' : '') + n, day = (y, m, d) => { const x = new Date(Date.UTC(y, m - 1, d)); return x.getUTCMonth() === m - 1 && x.getUTCDate() === d ? x.getUTCFullYear() + '-' + p2(m) + '-' + p2(d) : ''; };
  const back = n => { const q = today.split('-').map(Number), x = new Date(Date.UTC(q[0], q[1] - 1, q[2] - n)); return x.toISOString().slice(0, 10); };
  // 1/2 กิโล · งวด 3/10 = ไม่ใช่วันที่ · กลางประโยครับเฉพาะที่เป็นวันที่ชัด (มีปี หรือวันเกิน 12)
  const dOk = m => { const e = m.index + m[0].length, af = s.slice(e); if (m[4]) return true; if (/งวด|ผ่อน/.test(s) || /^\s*(?:กิโล|โล|ขีด|ลิตร|ถ้วย|ช้อน|ตัว|จาน|แพ็ค|ลูก|หน้า|วัน|ชั่วโมง|ซีก)/.test(af)) return false; return m.index === 0 || !af.trim() || +m[2] > 12; };
  let s = moneyNum_(text).trim(), type = '', auto = false, date = '', m;
  if ((m = s.match(PRE_IN))) { type = 'in'; s = s.slice(m[0].length); }
  else if ((m = s.match(PRE_OUT))) { type = 'out'; s = s.slice(m[0].length); }
  if ((m = s.match(/^()(เมื่อวานซืน|เมื่อวาน(?:นี้)?|วันนี้)/) || s.match(/(^|\s)(เมื่อวานซืน|เมื่อวาน(?:นี้)?|วันนี้)(?=\s|\d|$)/))) { date = m[2] === 'วันนี้' ? '' : back(m[2] === 'เมื่อวานซืน' ? 2 : 1); s = (s.slice(0, m.index) + ' ' + s.slice(m.index + m[0].length)).trim(); }
  else if ((m = s.match(/(^|\s)(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?(?=\s|$)/)) && dOk(m)) {   // วันที่ต้องมีจริง · ยังมาไม่ถึง = ของปีก่อน (2 ม.ค. พิมพ์ 31/12)
    const y0 = Number(today.slice(0, 4)); let y = m[4] ? Number(m[4]) : y0; if (m[4] && y < 100) y += y > 43 ? 1957 : 2000; if (y > 2400) y -= 543;
    let d = day(y, +m[3], +m[2]); if (d && !m[4] && d > today) d = day(y0 - 1, +m[3], +m[2]);
    if (d) { date = d; s = (s.slice(0, m.index) + ' ' + s.slice(m.index + m[0].length)).trim(); }
  }
  if (!type && MONEY_IN.test(s)) { type = 'in'; auto = true; }   // auto = เดาจากคำ (ไม่ได้พิมพ์ รับ/จ่าย เอง)
  const AMT = /(\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?|\d+(?:\.\d{1,2})?)\s*(บาท|บ\.|บ(?![ก-๙]))?/, k = maskNum_(s), f = k.match(/(?:เหลือ|\sจ่าย(?!.*ทอน)|รวม(?:เป็น)?|จำนวน|เป็นเงิน)\s*(?=\d)/), am = f ? AMT.exec(' '.repeat(f.index + f[0].length) + k.slice(f.index + f[0].length)) : k.match(AMT) || s.match(AMT);   // ข้ามเลขที่ไม่ใช่เงินก่อน (ข้าว 2 จาน 120 = 120)
  if (!am) return { type: type, auto: auto, date: date, amount: null, note: s };
  return { type: type, auto: auto, date: date, amount: Number(am[1].replace(/,/g, '')), note: (s.slice(0, am.index) + ' ' + s.slice(am.index + am[0].length)).replace(/\s+/g, ' ').trim() };
}
/** "ข้าว 60, กาแฟ 45" / "ข้าว 60 กาแฟ 45" → แยกเป็นหลายรายการ · ไม่แน่ใจ = [ข้อความเดิม] */
function moneySplit_(text) {
  const s = moneyNum_(text).trim(), has = x => /\d/.test(maskNum_(x)) && /[ก-๙a-z]/i.test(x);
  if (/เหลือ|ทอน|ลด|จาก|ถึง|แบ่ง|งวด|รวม|หาร|ยืม|คืน|\sจ่าย\s*\d|(?:โอน|ฝาก|เติม)\S*\s+บัญชี/.test(s)) return [String(text)];
  let a = s.split(/\s*(?:\n|,(?!\d{3}(?!\d))|\s(?:และ|กับ)\s)\s*/).filter(Boolean);
  if (a.length > 1 && a.every(has)) return a.slice(0, 12);
  const cl = x => x.replace(/^\s*\+\s*/, '');   // "ข้าว 45 +ไข่ดาว 10" = ของสองอย่าง ไม่ใช่รายรับ
  const k = maskNum_(s), re = /[^\d]*[ก-๙a-z][^\d]*?\d[\d,]*(?:\.\d{1,2})?(?:\s*(?:บาท|บ\.|บ(?![ก-๙])))?(?=\s|$)/gi; a = []; let m, end = 0;
  while ((m = re.exec(k))) { a.push(s.slice(end, m.index + m[0].length).trim()); end = m.index + m[0].length; }
  return a.length > 1 && !k.slice(end).trim() && a.every(has) ? a.slice(0, 12).map((x, i) => i ? cl(x) : x) : [String(text)];
}
/** ข้อความเดียว → รายการที่อ่านแล้วทั้งหมด · วันที่กับ "รับ …" หน้าประโยคใช้กับทุกรายการ */
function moneyMany_(text, today) {
  const one = moneyParse_(text, today), s0 = moneyNum_(text).trim();
  const dt = one.date ? s0.replace(/^(?:เมื่อวานซืน|เมื่อวาน(?:นี้)?|วันนี้)|(?:^|\s)(?:เมื่อวานซืน|เมื่อวาน(?:นี้)?|วันนี้)(?=\s|$)|^\d{1,2}\/\d{1,2}(?:\/\d{2,4})?(?=\s)|\s\d{1,2}\/\d{1,2}(?:\/\d{2,4})?$/, ' ').trim() : text;
  const parts = moneySplit_(dt); if (parts.length < 2) return [one];
  const inAll = /^(?:\+|รายรับ|รับ)\s/.test(dt);
  return parts.map((p, i) => { const q = moneyParse_(p, today); return Object.assign(q, { date: q.date || one.date, type: q.type || (i && inAll && !/^(?:ค่า|ซื้อ|จ่าย)/.test(p) ? 'in' : '') }); });
}
/* <<< */
/** ยอดเงินที่คนพิมพ์: "๒๕๐" "1,599" "฿250" "250 บาท" → 250 · อ่านไม่ออก = NaN */
const parseBaht = v => { const t = normNum(v).replace(/[,\s]/g, '').replace(/(บาท|บ\.?)$/, ''); return /^[+-]?(\d+\.?\d*|\.\d+)$/.test(t) ? Math.round(Number(t) * 100) / 100 : NaN; };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* เรียกหลังบ้าน: หมดเวลา 25 วิ · ข้อความไทยเสมอ · ระบบไม่ว่าง = ลองใหม่ 2 ครั้ง
 * คำสั่งบันทึก = ขึ้นหน้าแมวจดบันทึก "กำลังบันทึก… รอสักครู่" (เฉพาะที่ช้ากว่า 250ms) */
const SAVE_ACT = /^(money_save|money_delete|owe_save|owe_delete|money_cfg_set|money_flink|vault_save|vault_save_many|vault_delete)$/;
async function apiCall(body, opt = {}) {
  // 📨 ส่งให้เพื่อน (money_fr) = "กำลังส่ง… / ✓ ส่งแล้ว"
  const send = body.action === 'money_fr' && /^(share|unshare|new|pay|ok|forgive|reject|ack|add|accept|decline|del)$/.test(body.op || '');
  const sv = opt.saving !== false && (send || SAVE_ACT.test(body.action)) && window.MKCat && MKCat.saving
    ? MKCat.saving(opt.say || (send ? 'กำลังส่ง… รอสักครู่นะ' : ''), opt.done || (send ? '✓ ส่งแล้ว' : '')) : null;
  try {
    for (let n = 0; ; n++) {
      const ac = window.AbortController ? new AbortController() : null, tm = ac ? setTimeout(() => ac.abort(), opt.timeout || 25000) : 0;
      let res, d = null;
      try { res = await fetch(cfg.url, { method: 'POST', body: JSON.stringify(body), redirect: 'follow', signal: ac ? ac.signal : undefined }); }
      catch (e) { clearTimeout(tm); throw new Error(e && e.name === 'AbortError' ? 'ระบบตอบช้าเกินไป ลองใหม่อีกครั้ง' : navigator.onLine ? 'ติดต่อระบบไม่ได้ ลองใหม่อีกครั้ง' : 'ไม่มีเน็ต ลองใหม่เมื่อมีสัญญาณ'); }
      try { d = await res.json(); } catch (e) {} finally { clearTimeout(tm); }
      if (!d || d.busy) {
        if (n < 2) { await new Promise(r => setTimeout(r, 1500 * (n + 1))); continue; }
        throw new Error(d ? 'ระบบกำลังยุ่ง ลองใหม่อีกครั้ง' : 'ระบบหลังบ้านตอบไม่ถูกต้อง ลองใหม่อีกครั้ง');
      }
      if (!d.ok) throw new Error(d.error || 'ทำรายการไม่สำเร็จ');
      if (sv) sv(d.queued ? 'queued' : 'ok');
      if (body.action === 'money_save' && !d.queued && window.flyCoin) setTimeout(() => window.flyCoin($('#toast:not([hidden])')), sv ? 520 : 0);   // 🪙 เหรียญลงปุ่มเงิน
      return d;
    }
  } catch (e) { if (sv) sv('err'); if (SAVE_ACT.test(body.action)) LS.set('moneyVer', ''); throw e; }   // บันทึกพลาด = รอบหน้าดึงเต็ม
}
async function api(action, payload = {}, opt) { return apiCall({ action, key: cfg.key, ...payload }, opt); }
function showStatus(msg, ok) {
  // 🈳 error ภาษาโปรแกรม (Cannot read properties… / Failed to fetch) ไม่ขึ้นให้ผู้ใช้เห็นดิบๆ → ข้อความไทย + ส่งรายงาน
  if (!ok && msg && /(Cannot read|undefined|null|is not a function|is not defined|TypeError|SyntaxError|Unexpected token|Failed to fetch|NetworkError|Load failed)/i.test(String(msg))) {
    try { window.hubReportErr && window.hubReportErr(String(msg)); } catch (e) {}
    const head = String(msg).split(':')[0];
    msg = (/[\u0E00-\u0E7F]/.test(head) && head !== String(msg) ? head + ': ' : '') + (/fetch|network|load failed/i.test(String(msg)) ? 'เชื่อมต่อไม่ได้ ลองใหม่อีกครั้ง' : 'ระบบขัดข้อง ลองใหม่อีกครั้ง');
  }
  // 🩹 มีแผ่น/หน้าต่างเปิดอยู่ = ข้อความเตือนขึ้นในแผ่นนั้น (เดิมไปขึ้นที่ #status หลังแผ่น มองไม่เห็น แล้วค้างอยู่หลังปิด)
  const dlg = !ok && msg ? [...document.querySelectorAll('dialog[open]')].pop() : null;
  const jod = !ok && msg && !dlg && document.body.classList.contains('jod') && !(typeof jodClosing !== 'undefined' && jodClosing) ? document.querySelector('.mo-comp') : null;
  const host = dlg ? (dlg.querySelector('form') || dlg) : jod;
  if (host) {
    let e = host.querySelector(':scope > .dlg-err');
    if (!e) { e = document.createElement('p'); e.className = 'dlg-err'; e.setAttribute('role', 'alert'); const act = host.querySelector(':scope > .dlg-actions'), q = jod && host.querySelector(':scope > #mQuick'); host.insertBefore(e, q ? q.nextSibling : act || null); }   // แผ่นจด: ใต้ช่องพิมพ์ (ไม่ให้คีย์บอร์ดบัง)
    e.textContent = msg;
    const close = () => { e.textContent = ''; };
    (dlg || document).addEventListener(dlg ? 'close' : 'input', close, { once: true });
    if (dlg) dlg.addEventListener('input', close, { once: true });
    return;
  }
  const el = $('#status'); el.textContent = msg || ''; el.hidden = !msg; el.classList.toggle('ok', !!ok);
}
function upsert(m) { const i = items.findIndex(x => x.id === m.id); if (i > -1) items[i] = m; else items.push(m); LS.set('money', items); }

async function sync() {
  if (!cfg.key) { showStatus('ยังไม่ได้เข้าสู่ระบบ แตะ เข้าสู่ระบบด้วย LINE'); return; }
  $('#btnSync').classList.add('spin');
  try {
    // ดึงเต็มทุก 6 ชม. เสมอ (กันในเครื่องเพี้ยนแล้วค้างตลอด)
    const fresh = Date.now() - LS.get('moneyVerAt', 0) < 6 * 36e5;
    const r = await api('money_list', { ver: items.length && fresh ? LS.get('moneyVer', '') : '' });
    if (!r.same) LS.set('moneyVerAt', Date.now());
    if (!r.same && Array.isArray(r.items)) { items = r.items; LS.set('money', items); }
    if (r.ver) LS.set('moneyVer', r.ver);
    showStatus(''); render();
    document.dispatchEvent(new Event('m:synced'));   // หน้าเงินรอข้อมูลสดก่อนเตือนรายการประจำ
  }
  catch (e) { showStatus('ดึงข้อมูลไม่สำเร็จ: ' + e.message); }
  finally { $('#btnSync').classList.remove('spin'); }
}

/* เดาหมวด: เคยจดชื่อนี้ไว้หมวดไหน → ใช้หมวดนั้น · ไม่งั้นดูจากคำ */
function guessCat(type, note) {
  const t = String(note || '').trim();
  if (!t) return '';
  const hit = [...items].reverse().find(x => x.type === type && x.cat && String(x.note).trim() === t);
  const r = (KW[type] || []).find(x => x[1].test(t));
  if (hit && CAT_OLD[hit.cat]) return r && catGroup(type, r[0]) === catGroup(type, hit.cat) ? r[0] : CAT_OLD[hit.cat];   // ชื่อหมวดเดิม → หมวดใหม่
  if (hit) return hit.cat;
  return r ? r[0] : '';
}

let busyTick = null;
function busyStart(img, pose) {
  const t0 = Date.now();
  const card = document.querySelector('#busy .busy-card');
  if (window.MKCat && card) {   // 🐱 แมวนักสืบส่องใบเสร็จ (หรือท่าที่ส่งมา)
    let c = card.querySelector('.busy-cat');
    if (!c) { c = document.createElement('div'); c.className = 'busy-cat'; card.insertBefore(c, card.firstChild); }
    c.innerHTML = MKCat.raw(pose || 'detective', { small: true });
    card.classList.add('has-cat');
  }
  $('#busyImg').hidden = !img;
  if (img) $('#busyImg').src = img;
  const steps = [[0, 'กำลังส่งรูป…'], [2, 'กำลังอ่านสลิป…'], [6, 'กำลังหายอดเงิน วันที่…'], [14, 'ใกล้เสร็จแล้ว…']];
  const tick = () => { const s = Math.floor((Date.now() - t0) / 1000); $('#busyMsg').textContent = steps.filter(x => s >= x[0]).pop()[1]; $('#busySub').textContent = s + ' วินาที · ปกติใช้ราว 5–10 วินาที'; };
  clearInterval(busyTick); tick(); busyTick = setInterval(tick, 500);
  $('#busy').hidden = false;
}
function busyEnd() { clearInterval(busyTick); $('#busy').hidden = true; }
async function prepare(file) {
  if (file.type === 'application/pdf') {
    if (file.size > 10 * 1024 * 1024) throw new Error('PDF ใหญ่เกิน 10MB');
    return { mime: 'application/pdf', data: await toB64(file), thumb: '' };
  }
  const img = await new Promise((ok, bad) => { const u = URL.createObjectURL(file); const i = new Image(); i.onload = () => { URL.revokeObjectURL(u); ok(i); }; i.onerror = () => bad(new Error('เปิดรูปนี้ไม่ได้')); i.src = u; });
  return { mime: 'image/jpeg', data: draw(img, 1800, 0.82).split(',')[1], thumb: draw(img, 160, 0.6) };
}
function draw(img, max, q) {
  const r = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement('canvas');
  c.width = Math.round(img.naturalWidth * r); c.height = Math.round(img.naturalHeight * r);
  const ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', q);
}
const toB64 = file => new Promise((ok, bad) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = () => bad(new Error('อ่านไฟล์ไม่ได้')); r.readAsDataURL(file); });

/* แถบแจ้ง + ยกเลิก/แก้ */
let toastTimer = null;
let TOAST_EL = null;
function toast(msg, undo, edit) {
  // มีแผ่นเปิดอยู่ = ย้ายป้ายเข้าไปในแผ่น (เดิมอยู่หลังแผ่น มองไม่เห็นและกดยกเลิกไม่ได้)
  TOAST_EL = TOAST_EL || $('#toast'); const host = [...document.querySelectorAll('dialog[open]')].pop() || document.body;
  if (TOAST_EL.parentNode !== host || !TOAST_EL.isConnected) host.appendChild(TOAST_EL);
  if (host !== document.body) host.addEventListener('close', () => { if (host.contains(TOAST_EL)) document.body.appendChild(TOAST_EL); }, { once: true });
  $('#toastMsg').textContent = msg;
  $('#toastUndo').textContent = '↩ ยกเลิก';
  $('#toastUndo').hidden = !undo;   // ไม่มีอะไรให้ยกเลิก = ไม่โชว์ปุ่ม (เดิมโชว์ทุกครั้ง กดแล้วแค่ซ่อน)
  $('#toastUndo').onclick = () => { $('#toast').hidden = true; undo && undo(); };
  $('#toastMsg').style.cursor = edit ? 'pointer' : '';
  $('#toastMsg').onclick = () => { if (!edit) return; $('#toast').hidden = true; edit(); };
  const t = $('#toast'); t.hidden = false;
  try { t.getAnimations().forEach(a => a.cancel()); t.animate([{ opacity: 0, transform: 'translate(-50%, 8px)' }, { opacity: 1, transform: 'translate(-50%, 0)' }], { duration: 200, easing: 'cubic-bezier(.2,.9,.25,1)' }); } catch (e) {}
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, Math.max(5000, msg.length * 70));
}

/* ---------- ตัวเลือกด่วน 2 บรรทัด: ⭐ ใช้บ่อย / 🕘 ล่าสุด + ＋ ดูเพิ่มเติม (ใช้กับชื่อคน รายละเอียด และหมวดรายรับ-จ่าย) ----------
 * stats = [{ key, label, n (จำนวนครั้ง), last ('YYYY-MM-DD...') }] · onPick(key) · opts: per, plus:false, on (key ที่เลือกอยู่), keepOrder (ที่เหลือคงลำดับเดิม) */
function quickPick(box, stats, onPick, opts) {
  if (!box) return;
  opts = opts || {};
  const PER = opts.per || 3, plus = opts.plus === false ? '' : '＋ ';
  const freq = stats.slice().sort((x, y) => y.n - x.n || String(y.last).localeCompare(String(x.last))).slice(0, PER);
  const used = new Set(freq.map(s => s.key));
  const recent = stats.filter(s => !used.has(s.key) && s.last).sort((x, y) => String(y.last).localeCompare(String(x.last)) || y.n - x.n).slice(0, PER);
  recent.forEach(s => used.add(s.key));
  const rest = stats.filter(s => !used.has(s.key));
  if (!opts.keepOrder) rest.sort((x, y) => String(x.label).localeCompare(String(y.label), 'th'));
  const more = box.dataset.more === '1';
  const chip = s => `<button type="button" data-add="${esc(s.key)}"${opts.on === s.key ? ' class="on"' : ''}>${plus}${esc(s.label)}</button>`;
  const row = (label, list) => list.length ? `<div class="pk-row"><span class="pk-l">${label}</span><div class="pk-c">${list.map(chip).join('')}</div></div>` : '';
  box.classList.add('s-pick');
  box.innerHTML = !stats.length ? '' : row('ใช้บ่อย', freq) + row('ล่าสุด', recent) +
    (rest.length ? `<button type="button" class="pk-more" data-more>${more ? '▴ ซ่อน' : `＋ ดูเพิ่มเติม (${rest.length})`}</button>` + (more ? `<div class="pk-all">${rest.map(chip).join('')}</div>` : '') : '');
  box.onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.more !== undefined) { box.dataset.more = more ? '' : '1'; quickPick(box, stats, onPick, opts); return; }
    if (b.dataset.add) onPick(b.dataset.add);
  };
}
