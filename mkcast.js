/* 🎭 ของกลางสำหรับเกมทุกเกม (หน้ากิจกรรม) — ตัวละคร · สินค้า · เงินไทย · ฉากร้าน · ใช้ซ้ำได้ ไม่ผูกกับเกมไหน
 * MKCast.random(opts)            สุ่มลูกค้าแมว {breed, body, outfit, acc[], pose, voice, id}
 * MKCast.cat(spec, mood)         SVG ช่วงหัวถึงไหล่ · mood: '' | 'happy' | 'mad' | 'wow' | 'wait'
 * MKCast.say(spec, kind, shop)   บทพูด (hi | ok | tip | short | wait | late) · MKCast.think() ความคิดในใจตอนทอนเกิน
 * MKCast.item(icon, size)        SVG สินค้า (วาดเอง ไม่ใช้อีโมจิ) · MKCast.skewer(food, สี) ไม้หม่าล่า
 * MKCast.shops / shopDef(k, 'YYYY-MM-DD') / fairOf(date)   สินค้าทุกร้าน · ซุ้มเปลี่ยนตามเทศกาล (ตรุษจีน/ลอยกระทงคำนวณจากดวงจันทร์)
 * MKCast.money(สตางค์, cls)       SVG เหรียญ/แบงก์ไทย (ขนาดเหรียญตามจริง 16–26 มม.) · MKCast.scene(k, fair) ฉากหลังร้าน
 * หลักการ: การแต่งตัว ท่าทาง คำพูด ไม่ผูกกับเพศ สุ่มอิสระทุกอย่าง · ราคาอ้างอิงราคาจริงปี 2569 (ต้องตรงกับหลังบ้าน Gacha.gs GAME_SHOPS · tests/game.test.js ตรวจ)
 * รายการสินค้า: [ไอคอน, ชื่อ, ราคา (กวัก = หน่วยเงินสมมติ · 1 กวัก = 100 เหมียว · 0.5 = 50 เหมียว), หน่วยบนป้าย, สีไม้หม่าล่า g/r/y, จำนวนสูงสุดที่ซื้อจริง] */
(function () {
  if (window.MKCast) return;
  const K = '#1c1f1c';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pick = (a, r) => a[Math.floor((r || Math.random)() * a.length)];
  let uid = 0; const nid = p => (p || 'mk') + (++uid);

  /* ═════════════ 🐱 ลูกค้าแมว ═════════════ */
  // head: round | wedge (หัวลิ่ม) | heart (หน้ารูปหัวใจ) | flat (หน้าแบน) · eyeKey = จุดจำอยู่ที่ตา (ห้ามแว่นกันแดด/ห้ามหลับตา)
  const BREEDS = {
    black: { n: 'แมวดำ', fur: '#2b2b30', eye: '#f2c230', nose: '#d87a8c', dark: 1, rim: '#5a6a8a' },
    orange: { n: 'แมวส้ม', fur: '#f39a3d', eye: '#c9b03a', pat: 'tabby', pc: '#c8641a', chin: '#fff3e2' },
    calico: { n: 'แมวสามสี', fur: '#fbf6ee', eye: '#e3a92b', pat: 'calico', earL: '#f29a3c', earR: '#2b2b30' },
    tux: { n: 'แมววัว', fur: '#2b2b30', eye: '#8fd14f', pat: 'tux', nose: '#f08aa0', dark: 1 },
    siam: { n: 'วิเชียรมาศ', fur: '#f4e7d0', eye: '#4ea3ff', pat: 'point', pc: '#4a2e1e', head: 'wedge', earK: 1.25, almond: 1, eyeKey: 1 },
    korat: { n: 'โคราช', fur: '#9aa6b4', eye: '#5fcf63', pat: 'silver', head: 'heart', bigEye: 1, eyeKey: 1 },
    manee: { n: 'ขาวมณี', fur: '#ffffff', eye: '#4ea3ff', eye2: '#f2c230', eyeKey: 1 },
    brit: { n: 'บริติชช็อตแฮร์', fur: '#75828f', eye: '#e8801f', head: 'round', earK: 0.75, cheek: 1, bigEye: 1 },
    fold: { n: 'สก็อตติชโฟลด์', fur: '#dccdb8', eye: '#f2b23a', fold: 1, head: 'round', pat: 'tabby', pc: '#b49b7c', bigEye: 1 },
    persian: { n: 'เปอร์เซีย', fur: '#fff5e6', eye: '#e98a2b', head: 'flat', earK: 0.6, ruff: 1, bigEye: 1 },
    sphynx: { n: 'สฟิงซ์', fur: '#efc2ad', eye: '#8fd46a', earK: 1.5, wrinkle: 1, bald: 1, lemon: 1, noHat: 1 },
    bengal: { n: 'เบงกอล', fur: '#e3b064', eye: '#7cc35a', pat: 'spots', pc: '#4a2a0c', pc2: '#b8742a', chin: '#fbecd0', mascara: 1 }
  };
  const BODY = { thin: { n: 'ตัวเล็ก', hw: 0.84, sw: 0.7, hy: 1.06 }, mid: { n: 'ตัวกลาง', hw: 1, sw: 1, hy: 1 }, fat: { n: 'ตัวใหญ่', hw: 1.12, sw: 1.3, hy: 1, cheek: 1, chinFold: 1 } };
  const OUTFITS = { student: 'นักเรียน', office: 'พนักงานออฟฟิศ', rider: 'วินมอเตอร์ไซค์', apron: 'ผ้ากันเปื้อน', hawaii: 'เสื้อลายดอก', hoodie: 'ฮู้ดดี้', jersey: 'เสื้อบอล', chef: 'เชฟ', doctor: 'หมอ', worker: 'ช่าง', farmer: 'ชาวสวน', tank: 'เสื้อกล้าม', sweater: 'สเวตเตอร์', thai: 'ผ้าขาวม้าพาดบ่า' };
  const ACC = { glasses: 'แว่นตา', shades: 'แว่นกันแดด', earring: 'ต่างหู', bow: 'โบว์', flower: 'ดอกไม้ทัดหู', cap: 'หมวกแก๊ป', beanie: 'หมวกไหมพรม', phones: 'หูฟัง', blush: 'บลัชออน', liner: 'อายไลเนอร์', lash: 'ขนตา', brow: 'คิ้วเข้ม', hijab: 'ฮิญาบ', elder: 'วัยเก๋า', aid: 'เครื่องช่วยฟัง', pin: 'เข็มกลัดสีรุ้ง' };
  const POSES = { none: 'ยืนเฉยๆ', wave: 'โบกมือ', phone: 'ถือมือถือ', peace: 'ชูสองนิ้ว', cheek: 'เท้าคาง', wallet: 'ถือกระเป๋าตังค์' };
  const HEADWEAR = ['cap', 'beanie', 'hijab'];

  function random(o) {
    o = o || {}; const r = o.rnd || Math.random;
    const breed = o.breed || pick(Object.keys(BREEDS), r), B = BREEDS[breed], body = o.body || pick(['thin', 'mid', 'mid', 'fat'], r);
    const outfit = o.outfit || pick(Object.keys(OUTFITS), r), acc = [];
    const pool = ['glasses', 'shades', 'earring', 'bow', 'flower', 'cap', 'beanie', 'phones', 'blush', 'liner', 'lash', 'brow', 'hijab', 'elder', 'aid'];
    const n = r() < 0.2 ? 0 : r() < 0.65 ? 1 : 2;
    for (let i = 0; i < n * 4 && acc.length < n; i++) {
      const a = pick(pool, r);
      if (acc.indexOf(a) > -1) continue;
      if (HEADWEAR.indexOf(a) > -1 && (acc.some(x => HEADWEAR.indexOf(x) > -1) || /^(chef|worker|farmer|hoodie)$/.test(outfit) || B.noHat)) continue;   // ชุดเชฟ/ช่าง/ชาวสวนมีหมวกของมัน · สฟิงซ์หูใหญ่ไม่ใส่หมวก
      if ((a === 'shades' && (acc.indexOf('glasses') > -1 || acc.indexOf('elder') > -1 || B.eyeKey)) || ((a === 'glasses' || a === 'elder') && acc.indexOf('shades') > -1)) continue;   // แมวที่จำกันที่ตา ห้ามแว่นกันแดด
      if ((a === 'phones' && acc.indexOf('hijab') > -1) || (a === 'hijab' && acc.indexOf('phones') > -1)) continue;
      acc.push(a);
    }
    const june = new Date().getMonth() === 5;
    if (o.pin || (june ? r() < 0.35 : r() < 0.06)) acc.push('pin');
    return { breed: breed, body: body, outfit: outfit, acc: o.acc || acc, pose: o.pose || pick(['none', 'none', 'wave', 'phone', 'peace', 'cheek', 'wallet'], r), voice: o.voice || pick(['ครับ', 'ค่ะ', 'จ้า', 'นะคะ', 'คร้าบ', 'ค่า', 'จ้ะ', 'นะ'], r), id: o.id != null ? o.id : Math.floor(r() * 1e9) };
  }

  function headPath(kind, cx, cy, rx, ry) {
    if (kind === 'wedge') return `M${cx} ${cy + ry} C${cx - rx * 0.55} ${cy + ry} ${cx - rx} ${cy + ry * 0.2} ${cx - rx * 0.96} ${cy - ry * 0.25} C${cx - rx * 0.9} ${cy - ry * 0.85} ${cx - rx * 0.45} ${cy - ry} ${cx} ${cy - ry} C${cx + rx * 0.45} ${cy - ry} ${cx + rx * 0.9} ${cy - ry * 0.85} ${cx + rx * 0.96} ${cy - ry * 0.25} C${cx + rx} ${cy + ry * 0.2} ${cx + rx * 0.55} ${cy + ry} ${cx} ${cy + ry}Z`;
    if (kind === 'heart') return `M${cx} ${cy + ry * 1.02} C${cx - rx * 0.5} ${cy + ry * 0.9} ${cx - rx * 1.02} ${cy + ry * 0.35} ${cx - rx} ${cy - ry * 0.2} C${cx - rx * 0.98} ${cy - ry * 0.8} ${cx - rx * 0.6} ${cy - ry * 1.02} ${cx - rx * 0.3} ${cy - ry * 0.98} C${cx - rx * 0.12} ${cy - ry * 0.95} ${cx} ${cy - ry * 0.86} ${cx} ${cy - ry * 0.82} C${cx} ${cy - ry * 0.86} ${cx + rx * 0.12} ${cy - ry * 0.95} ${cx + rx * 0.3} ${cy - ry * 0.98} C${cx + rx * 0.6} ${cy - ry * 1.02} ${cx + rx * 0.98} ${cy - ry * 0.8} ${cx + rx} ${cy - ry * 0.2} C${cx + rx * 1.02} ${cy + ry * 0.35} ${cx + rx * 0.5} ${cy + ry * 0.9} ${cx} ${cy + ry * 1.02}Z`;
    const k = 0.5523, rX = rx * (kind === 'round' ? 1.04 : 1), rY = kind === 'flat' ? ry * 0.94 : ry;
    return `M${cx - rX} ${cy} C${cx - rX} ${cy - rY * k} ${cx - rX * k} ${cy - rY} ${cx} ${cy - rY} C${cx + rX * k} ${cy - rY} ${cx + rX} ${cy - rY * k} ${cx + rX} ${cy} C${cx + rX} ${cy + rY * k} ${cx + rX * k} ${cy + rY} ${cx} ${cy + rY} C${cx - rX * k} ${cy + rY} ${cx - rX} ${cy + rY * k} ${cx - rX} ${cy}Z`;
  }

  /* 🚶 แมวเต็มตัวกำลังเดิน (ตัวประกอบในฉาก) · ขา/แขนแกว่งสลับ · ใส่กางเกง/รองเท้าตามชุด · bag = หิ้วตะกร้า */
  /* ═════════════ 🐾 ตัวละครของเรา (ภาพ folk/ · bNNN = ครึ่งตัว 4 สีหน้าเรียงกัน · fNNN = เต็มตัว · ตัวหลักมีชุดเทศกาล) ═════════════
     แถว: [เลขภาพ, ส่วนสูงซม., คำลงท้าย, ร้านที่ไปบ่อย, ใส่หมวกเพิ่มได้, ตัวหลัก, อายุ, บทบาทลูกค้าประจำ, ร้านประจำ, ชื่อลูกค้าประจำ] · ร้าน a หม่าล่า b มินิมาร์ท c โชห่วย d แผงผัก e ชานม f งานวัด
     มีชื่อเฉพาะลูกค้าประจำ (เจ้าของสั่ง 26 ธ.ค. 2569) · ชื่อและเรื่องของตัวอื่นห้ามใส่ลงรีโป */
  const FOLK = [
    [1,177,"ครับ","aef",1,1,26,"",""],[2,175,"ครับ","aef",1,1,25,"",""],[3,156,"ค่ะ","acdef",1,1,25,"",""],[4,165,"ค่ะ","aef",1,1,26,"",""],[7,174,"ครับ","ab",1,0,27,"ไรเดอร์หมวกส้ม","a","พี่ทอน"],[8,160,"ค่ะ","ae",1,0,21,"",""],
    [9,172,"ครับ","a",1,0,21,"",""],[10,166,"ค่ะ","a",1,0,36,"ผู้จัดการงานด่วน","a","พี่เดดไลน์"],[11,174,"ครับ","ab",1,0,31,"คนกลับดึกทุกคืน","a","โอที"],[12,180,"ครับ","ae",1,0,19,"นักศึกษาสายเกม","a","เลฟ"],[13,167,"ค่ะ","a",1,0,19,"",""],[16,174,"ครับ","ab",1,0,28,"",""],
    [19,168,"ค่ะ","a",1,0,26,"คนทำเกมตอนตีสอง","a","นาโน"],[20,173,"ครับ","a",1,0,22,"",""],[21,162,"ค่ะ","a",1,0,25,"",""],[23,178,"ครับ","a",1,0,23,"",""],[25,162,"ค่ะ","a",1,0,27,"",""],[26,175,"ครับ","a",1,0,31,"",""],
    [27,174,"ครับ","a",1,0,25,"",""],[28,173,"ครับ","a",1,0,33,"",""],[29,171,"ค่ะ","a",1,0,28,"",""],[30,176,"ครับ","a",1,0,24,"ตำรวจจักรยาน","a","หมู่ทิกเก็ต"],[31,163,"ค่ะ","a",1,0,24,"",""],[32,172,"ครับ","a",1,0,28,"หัวหน้าก๊วนแบด","a","พี่ซีก"],
    [33,171,"ครับ","ab",1,0,27,"",""],[34,162,"ค่ะ","abe",1,0,18,"เด็ก ม.6 อ่านสอบดึก","b","คิวอาร์"],[35,173,"ครับ","d",1,0,38,"",""],[36,174,"ครับ","",1,0,21,"",""],[37,183,"ครับ","bf",1,1,26,"",""],[38,170,"ครับ","bf",1,1,24,"",""],
    [41,173,"ครับ","b",1,0,57,"รปภ. กะดึก","b","ลุงสำรอง"],[42,170,"ครับ","b",1,0,52,"",""],[43,180,"ครับ","b",1,0,32,"หมอเวรดึก","b","หมออิ่ม"],[44,174,"ครับ","be",1,0,29,"พยาบาลห้องฉุกเฉิน","b","วาลู"],[45,168,"ครับ","bc",1,0,57,"ลุงขับแท็กซี่","b","ลุงมิเตอร์"],[46,183,"ครับ","b",1,0,37,"",""],
    [47,169,"ค่ะ","b",1,0,25,"",""],[48,168,"ค่ะ","b",1,0,26,"",""],[49,175,"ครับ","b",1,0,35,"",""],[50,185,"ครับ","b",1,0,33,"",""],[51,172,"ครับ","bc",1,0,50,"",""],[52,167,"ครับ","b",1,0,54,"พี่เก็บขยะตีสี่","b","พ่อเปี่ยม"],
    [53,179,"ครับ","b",1,0,29,"",""],[54,163,"ค่ะ","be",1,0,28,"",""],[55,171,"ค่ะ","b",1,0,39,"",""],[56,177,"ครับ","bc",1,0,41,"ช่างไฟสายกาแฟกระป๋อง","b","ช่างเบิก"],[57,173,"ค่ะ","b",1,0,35,"",""],[58,170,"ค่ะ","b",1,0,30,"",""],
    [59,167,"ค่ะ","b",1,0,27,"",""],[60,166,"ค่ะ","b",1,0,26,"",""],[61,176,"ครับ","bf",1,0,28,"",""],[62,174,"ครับ","b",1,0,32,"",""],[63,171,"ครับ","b",1,0,27,"",""],[147,173,"ครับ","bf",1,0,52,"ลุงปั๊มน้ำมัน","b","ลุงเต็มถัง"],
    [64,167,"ค่ะ","",1,0,36,"",""],[65,171,"ครับ","",1,0,20,"",""],[66,152,"จ้ะ","cd",1,0,62,"ป้าร้านตามสั่ง","c","ป้าตำลึง"],[67,168,"จ้ะ","c",1,0,66,"",""],[68,158,"จ้ะ","c",1,0,58,"",""],[69,146,"จ้ะ","c",1,0,77,"อาม่าสอนภาษาจีน","c","อาม่าทองก้อน"],
    [70,148,"จ้ะ","c",1,0,74,"ยายร้านถ่ายรูป","c","ยายเบี้ยหวัด"],[71,168,"จ้ะ","c",1,0,80,"ปู่ซ่อมนาฬิกา","c","ปู่พดด้วง"],[72,154,"จ้ะ","c",1,0,82,"",""],[73,160,"ค่ะ","c",1,0,57,"",""],[74,172,"ค่ะ","c",1,0,55,"",""],[75,162,"ค่ะ","cd",1,0,49,"",""],
    [76,160,"ค่ะ","c",1,0,56,"แม่บ้านตึกข้างๆ","c","แม่ทิป"],[77,172,"ครับ","c",1,0,55,"พี่บุรุษไปรษณีย์","c","พ่อเต็มบาท"],[78,160,"ค่ะ","c",1,0,54,"",""],[79,160,"ค่ะ","cd",1,0,48,"แม่ค้าลอดช่อง","d","แม่ลดหย่อน"],[80,128,"ค่ะ","cf",1,0,10,"",""],[81,130,"ครับ","cf",1,0,10,"เด็ก ป.4 สายขนม","c","น้องโทเค็น"],
    [82,118,"ค่ะ","cf",1,0,7,"",""],[83,126,"ครับ","cf",1,0,9,"",""],[84,142,"ครับ","cf",1,0,12,"",""],[85,150,"ครับ","cf",1,0,13,"",""],[86,190,"ครับ","cd",1,1,25,"เชฟผ้าโพกแดง","d","ปอนด์"],[87,156,"จ้ะ","c",1,0,62,"ครูภาษาไทยเกษียณ","c","แม่เงินกลม"],
    [88,166,"ครับ","c",1,0,52,"",""],[89,158,"ค่ะ","c",1,0,49,"",""],[90,170,"ครับ","c",1,0,55,"",""],[91,150,"จ้ะ","c",1,0,78,"",""],[92,158,"จ้ะ","cd",1,0,61,"",""],[93,173,"ครับ","cf",1,0,27,"",""],
    [94,183,"ครับ","c",1,0,27,"",""],[95,172,"ครับ","",1,0,55,"",""],[96,154,"ค่ะ","f",1,0,15,"",""],[97,186,"ครับ","d",1,0,47,"หัวหน้าเชฟหนวดงอน","d","เชฟมาร์ก"],[98,162,"ค่ะ","d",1,0,48,"เจ๊ร้านส้มตำ","d","เจ๊เฟื้อง"],[99,178,"ครับ","d",1,0,38,"เจ้าของร้านหมูกระทะ","d","พี่ด้วง"],
    [100,161,"ค่ะ","d",1,0,52,"",""],[101,154,"ค่ะ","d",1,0,50,"",""],[102,156,"ค่ะ","d",1,0,49,"",""],[103,174,"จ้ะ","d",1,0,59,"ครูคหกรรม","d","ป้าชั่งเงิน"],[104,177,"ครับ","d",1,0,32,"",""],[105,155,"ค่ะ","d",1,0,57,"",""],
    [107,163,"ค่ะ","d",1,0,50,"",""],[108,161,"จ้ะ","d",1,0,58,"",""],[109,174,"ครับ","d",1,0,61,"คุณหมอเด็ก","d","หมออวย"],[110,157,"ค่ะ","d",1,0,46,"",""],[111,170,"ครับ","d",1,0,52,"พ่อร้านชาบู","d","พ่อเก็บหอม"],[112,158,"ค่ะ","d",1,0,49,"",""],
    [113,158,"ค่ะ","d",1,0,47,"",""],[114,178,"ครับ","d",1,0,62,"",""],[115,160,"ค่ะ","def",1,0,31,"",""],[116,166,"ค่ะ","d",1,0,21,"",""],[117,163,"ค่ะ","de",1,0,29,"",""],[118,165,"ค่ะ","d",1,0,44,"",""],
    [119,157,"ค่ะ","d",1,0,53,"",""],[169,167,"จ้ะ","d",1,0,59,"",""],[120,157,"ค่ะ","",1,0,56,"",""],[121,178,"ครับ","f",1,0,17,"",""],[122,161,"ค่ะ","e",1,0,22,"สาวโรงหนัง","e","น้องเสี้ยว"],[123,160,"ค่ะ","e",1,0,24,"ลูกสาวร้านชาบู","e","น้องอัฐ"],
    [124,165,"ค่ะ","e",1,0,20,"ช่างแต่งหน้างานรำ","e","โกลดี้"],[125,164,"ค่ะ","e",1,0,21,"ช่างทำเล็บ","e","สลิป"],[130,166,"ค่ะ","ef",1,0,17,"นักเรียนแลกเปลี่ยน","e","ควาชา"],[131,170,"ครับ","e",1,0,16,"สารวัตรนักเรียน","e","น้องเตือน"],[132,158,"ค่ะ","ef",1,0,14,"ผู้รักษาประตูตัวน้อย","f","น้องมีเก็บ"],[133,165,"ค่ะ","e",1,0,26,"ช่างทำผม","e","ปัน"],
    [135,169,"ค่ะ","e",1,0,25,"",""],[136,166,"ค่ะ","e",1,0,28,"พยาบาลเยี่ยมบ้าน","e","ดิวี่"],[137,162,"ค่ะ","e",1,0,30,"",""],[138,158,"ค่ะ","e",1,0,22,"",""],[139,161,"ค่ะ","e",1,0,17,"",""],[140,167,"ค่ะ","e",1,0,29,"",""],
    [141,163,"ค่ะ","",1,0,30,"",""],[142,120,"ครับ","f",1,0,8,"น้อง ป.2 ชอบรถไฟ","f","น้องเช็คอิน"],[143,116,"ค่ะ","f",1,0,7,"น้อง ป.1 ตัวจิ๋ว","f","น้องซีโอดี"],[146,178,"ครับ","f",1,0,54,"พ่อค้าดอกไม้","f","พ่อทองม้วน"],[148,174,"ครับ","f",1,0,31,"ครูสอนเลข","f","ครูคลัง"],[149,177,"ครับ","f",1,0,49,"",""],
    [150,156,"ค่ะ","f",1,0,48,"น้าไอติมกะทิ","f","น้าอบทอง"],[151,175,"ครับ","f",1,0,48,"ลุงเจ้าของสนามบอล","f","ลุงมัดจำ"],[152,172,"ครับ","",1,0,46,"",""]];
  // ดารา: [เลขภาพ, ส่วนสูง, คำลงท้าย, ชื่อ, บทบาท, ร้านประจำ ('' = ขาจร), ของประจำตัว, แฟนคลับที่มาแอบมอง]
  const STARS = [
    [40,173,"ค่ะ","ลิร่า","ลีดเดอร์วง MONEKO","","card",[]],[39,170,"ค่ะ","โครน","วง MONEKO","b","card",[31,41,99]],[6,163,"ค่ะ","เหมาเหมา","วง MONEKO","e","card",[125,9,139]],[5,178,"ครับ","วอน","นักบอลธนา ยูไนเต็ด","","scarf",[]],[14,174,"ครับ","โบนัส","นักบอลธนา ยูไนเต็ด","","scarf",[]],[15,184,"ครับ","ตู้เซฟ","ผู้รักษาประตูและมือกลอง","","stick",[]],
    [153,165,"ครับ","ต้น","นักบอลทรัพย์ทวี ซิตี้","","scarf",[]],[22,180,"ครับ","ค้ำ","นักบอลทรัพย์ทวี ซิตี้","","scarf",[]],[134,163,"ค่ะ","เก๊","นางแบบ","","pola",[]],[154,182,"ครับ","โปร","นายแบบ","","pola",[]],[155,181,"ครับ","ทองเอก","นักแสดง","","script",[]],[106,160,"จ้ะ","แม่ทองกวาว","นางเอกรุ่นใหญ่","d","script",[112,119,68]],
    [18,168,"ค่ะ","ริน","นักร้องนำวงทอนไม่ครบ","a","pick",[8,11,65]],[17,185,"ครับ","รูเบิล","มือเบสวงทอนไม่ครบ","a","string",[65,8,10]],[156,167,"ค่ะ","ดีนาร์","ศิลปินเดี่ยว","","mic",[]],[157,179,"ครับ","เรียล","แร็ปเปอร์","","mic",[]],[158,173,"ค่ะ","คีนา","นักแสดงและนักร้อง","","script",[]],[129,172,"ค่ะ","ฟรังก์","วง LIVRE","e","card",[140,136,44]],
    [128,169,"ค่ะ","เอกู","วง LIVRE","","card",[]],[127,158,"ค่ะ","นัยรา","วง LIVRE","","card",[]],[126,162,"ค่ะ","ปูลา","วง LIVRE","","card",[]],[159,181,"ครับ","มานัต","วง VAULT","","card",[]],[160,175,"ครับ","ดรัม","วง VAULT","","card",[]],[161,178,"ครับ","เก้า","วง VAULT","","card",[]],
    [162,176,"ครับ","เทงเก","วง VAULT","b","card",[33,34]],[144,174,"ครับ","หัว","วงหัวก้อย","f","fan",[28,98,101]],[145,162,"ค่ะ","ก้อย","วงหัวก้อย","f","fan",[28,101,130]],[163,170,"ค่ะ","ออเรีย","นักร้องเสียงทรงพลัง","c","note",[70,74,77]],[164,180,"ครับ","กิลเดอร์","นักร้องโฟล์ก","c","note",[71,90,94]],[165,179,"ครับ","โคบัน","นักแสดงซีรีส์","d","script",[169,112]],
    [166,172,"ค่ะ","เลโอนา","นางร้ายในจอ","","script",[]],[167,168,"ครับ","น้าปึก","ตลกและพิธีกร","","mic",[]],[24,164,"ค่ะ","โดเนท","นักรีวิวอาหาร","","chop",[]],[168,175,"ค่ะ","กะรัต","นักพากย์บอล","","pass",[]]];
  const FOLK_BOSS = {mala:[35,36],mart:[64,65],chow:[95,96],veg:[120,121],tea:[141,116],fair:[152,152]};
  const FOLK_ON = { mala: 'a', mart: 'b', chow: 'c', veg: 'd', tea: 'e', fair: 'f' };   // ร้านที่เปลี่ยนเป็นตัวละครแล้ว (ทำทีละร้าน)
  const FOLK_FEST = { songkran: 'song', krathong: 'loy', cny: 'cny', halloween: 'hallo', xmas: 'xmas', newyear: 'ny' };
  const FOLK_V = 5; let folkDead = false;   // โหลดภาพไม่ได้ (ออฟไลน์) = กลับไปใช้แมวสุ่มแบบเดิม
  const folkBase = (() => { try { return document.currentScript.src.replace(/[^/]*$/, ''); } catch (e) { return ''; } })();
  const folkSrc = (c, k) => `${folkBase}folk/${c.star ? (k === 'b' ? 's' : 't') : c.fake != null ? (k === 'b' ? 'd' : 'e') : k}${String(c.folk).padStart(3, '0')}${c.fsit || ''}.webp?f=${FOLK_V}`;
  const folkOf = (r, fest) => ({ folk: r[0], cm: r[1], voice: r[2], acc: [], fsit: r[5] && FOLK_FEST[fest] || '', reg: r[9] || undefined, n: r[9], role: r[7], shop: r[8] });
  const folkGot = {};
  function folkLoad(c) { [folkSrc(c, 'f'), folkSrc(c, 'b')].forEach(u => { if (folkGot[u]) return; const i = folkGot[u] = new Image(); i.onerror = () => { folkDead = true; }; i.src = u; }); }
  /* คนในฉากหลัง = คนละกลุ่มกับลูกค้าที่มาคิดเงิน (คนเดียวกันอยู่สองที่พร้อมกันไม่ได้) */
  const bgRow = r => !r[8] && !r[5] && r[6] >= 15 && r[0] % 4 === 1;
  const folkBg = (shop, n, used) => { const L = FOLK_ON[shop]; if (!L || folkDead) return null; const w = FOLK.filter(r => r[3].indexOf(L) > -1 && bgRow(r) && used.indexOf(r[0]) < 0); if (!w.length) FOLK.forEach(r => { if (r[3] && r[3].indexOf(L) < 0 && !r[8] && !r[5] && r[6] >= 15 && used.indexOf(r[0]) < 0) w.push(r); }); if (!w.length) return null; const r = w[Math.abs(Math.round(n)) % w.length]; used.push(r[0]); return folkOf(r); };   // used = คนที่อยู่ในฉากแล้ว ไม่ให้ซ้ำ
  /* ✦ ดารา (เจ้าของสั่ง 26 ธ.ค. 2569): ขาประจำ = มีร้านโปรด ราว 1 ใน 8 รอบ แฟนคลับมาแอบมองอยู่ก่อน · ขาจร = โผล่ร้านไหนก็ได้ ราว 1 ใน 25 รอบ คนในคิวตกใจ · รอบละไม่เกิน 1 คน · ไม่มีผลกับคะแนน
     ภาพ sNNN = ครึ่งตัว 4 จังหวะ (แมสก์ · ตกใจ · ไม่พอใจ · ดึงแมสก์ลงยิ้ม) tNNN = เต็มตัว */
  const starOf = (r, wander) => ({ folk: r[0], cm: r[1], voice: r[2], acc: [], fsit: '', star: r[3], role: r[4], own: r[6], fans: r[7], wander: !!wander });
  function starPick(shop) {
    const L = FOLK_ON[shop], T = typeof window !== 'undefined' && window.MKCAST_STAR; if (!L || folkDead) return null;   // MKCAST_STAR = 'home' | 'wander' ดูตัวอย่าง
    const x = Math.random(), kind = T || (x < .125 ? 'home' : x < .165 ? 'wander' : ''); if (!kind) return null;
    const P = STARS.filter(r => kind === 'home' ? r[5] === L : !r[5]); return P.length ? starOf(pick(P), kind === 'wander') : null;
  }
  /* 😷 หลอก (เจ้าของสั่ง 26 ธ.ค. 2569): คนธรรมดาใส่แมสก์เพราะเป็นหวัด แพ้ฝุ่น ฯลฯ · ราว 1 ใน 4 รอบ · ทักแบบเดียวกับดาราขาจร พอทอนถูกถึงดึงแมสก์ลงเฉลย · ภาพ dNNN / eNNN · {เลขภาพ: เหตุผล} */
  const RUNKIDS = {chow: [82, 83], veg: [80, 81], fair: [80, 83]};   // เด็กที่วิ่งเล่นอยู่ในฉากหลัง ไม่มาต่อคิว
  const FAKES = {33: 0, 25: 1, 16: 0, 57: 2, 59: 3, 60: 0, 94: 1, 89: 0, 68: 3, 117: 4, 118: 4, 115: 0, 137: 1, 140: 0, 135: 1, 61: 2, 149: 4, 93: 5};
  const FAKE_WHY = ['ฮัดเช้ย! ไม่ใช่ดารา{p} แค่เป็นหวัด', 'ไม่ใช่คนดัง{p} แพ้ฝุ่นเฉยๆ', 'เพิ่งถอนฟันมา{p} หน้ายังบวมอยู่เลย', 'วันนี้ไม่ได้แต่งหน้า{p} อย่าเพิ่งมอง', 'ลืมถอดแมสก์{p} เพิ่งเลิกงาน', 'ฝุ่นเยอะ{p} เลยใส่ไว้ก่อน'];
  function fakePick(shop, fest) { const L = FOLK_ON[shop], T = typeof window !== 'undefined' && window.MKCAST_FAKE; if (!L || folkDead || (!T && Math.random() > .25)) return null; const P = FOLK.filter(r => FAKES[r[0]] != null && r[3].indexOf(L) > -1); if (!P.length) return null; const c = folkOf(pick(P)); c.fake = FAKES[c.folk]; c.fsit = ''; c.reg = undefined; c.role = ''; return c; }
  /* รอบหนึ่งไม่ซ้ำหน้า: สลับไพ่รายชื่อร้านนั้น · ลูกค้าประจำของร้านขึ้นมาเร็วกว่า · แฟนคลับที่แอบมองอยู่ไม่มาต่อคิว */
  function folkDeck(shop, fest, star, fake) {
    const L = FOLK_ON[shop]; if (!L || folkDead) return null;
    const no = star && !star.wander ? star.fans : [];
    const w = FOLK.filter(r => r[3].indexOf(L) > -1 && !bgRow(r) && no.indexOf(r[0]) < 0 && !(fake && fake.folk === r[0]) && (RUNKIDS[shop] || []).indexOf(r[0]) < 0).map(r => ({ r: r, s: Math.random() * (r[8] === L ? .7 : fest && r[5] && FOLK_FEST[fest] ? .7 : 1) })).sort((a, b) => a.s - b.s).map(x => x.r);
    let i = 0;
    return () => { if (folkDead) return null; const r = w[i++ % w.length], c = folkOf(r, fest); if (r[8] !== L) { c.reg = undefined; c.role = ''; } folkLoad(c); return c; };
  }
  /* แฟนคลับ 2-3 คน ผลัดกันย่องออกมาจากหลังเสาทีละคน (เต็มตัว เท้าติดพื้น) แล้วกลับไปหลบ */
  const POST = { mala: ['#6a6a78', '#8d8d9c'], mart: ['#dfe6ec', '#ffffff'], chow: ['#a06a38', '#c58a50'], veg: ['#2f7d55', '#5aa57c'], tea: ['#c98d62', '#e5b48c'], fair: ['#d8342a', '#ffffff'] };   // เสาของแต่ละร้าน
  function fansSvg(c, shop) {
    const [pc, pl] = POST[shop] || POST.mala, F = c.fans.map(n => FOLK.find(r => r[0] === n)).filter(Boolean).map(r => folkOf(r)), n = F.length;
    return `<svg viewBox="0 0 110 340" width="110" height="340" aria-hidden="true">`
      + F.map((f, i) => { folkLoad(f); const w = 102, h = w * 330 / 200; return `<g class="mkf-fan" style="--d:${(i * 2.6 + .3).toFixed(1)}s;--n:${(n * 2.6).toFixed(1)}s">${folkFull(f, { w: w, x: 40 - w / 2, y: 334 - h * 318 / 330 })}</g>`; }).join('')
      + `<path d="M80 -40h34v378h-34z" fill="${pc}" stroke="${K}" stroke-width="3"/><path d="M87 -38v374" stroke="${pl}" stroke-width="${shop === 'fair' ? 8 : 3.500}"/><path d="M74 328h40v12h-40z" fill="${pc}" stroke="${K}" stroke-width="3"/></svg>`;
  }
  const STAR_SAY = {
    home: ['เหมือนเดิมนะ{p}', 'แวะมาอีกแล้ว{p} เบาๆ นะ', 'จำกันได้ด้วยเหรอ{p}'], wander: ['เพิ่งเคยมาครั้งแรก{p}', 'ผ่านมาพอดี{p} แวะหน่อย', 'เพิ่งเลิกงาน{p} เห็นร้านยังเปิดอยู่'],
    ok: ['ชู่ว… อย่าบอกใครนะ{p}', 'ขอบคุณ{p} เก็บไว้เป็นที่ระลึกนะ{p2}'], short: ['เอ๊ะ ยังไม่ครบ{p}', 'ขาดไปนิดนึง{p}'] };
  const FOLK_REG = () => FOLK.filter(r => r[8] && Object.keys(FOLK_ON).some(k => FOLK_ON[k] === r[8])).map(r => Object.assign(folkOf(r), { shop: Object.keys(FOLK_ON).find(k => FOLK_ON[k] === r[8]) }));
  /* ครึ่งตัวหลังเคาน์เตอร์: คนสูงหัวอยู่สูง เด็กหัวอยู่ต่ำ ตามส่วนสูงจริง */
  function folkBust(c, mood) {
    const m = (c.star || c.fake != null ? { happy: 3, mad: 2, wow: 1 } : { happy: 1, mad: 2, wow: 3 })[mood] || 0, s = .75, y = 92 + (165 - c.cm) * .62 - 190 * s;
    return `<svg class="mkc-cust" viewBox="0 -18 200 190" role="img" aria-label="ลูกค้า" overflow="visible" style="overflow:visible"><g class="${GAIT[c.folk] && !c.star ? 'gs gs-' + GAIT[c.folk] : ''}"><svg x="10" y="${y.toFixed(1)}" width="180" height="243.75" viewBox="0 0 240 325"><image href="${folkSrc(c, 'b')}" x="${-240 * m}" width="960" height="325" preserveAspectRatio="none"/></svg></g></svg>`;
  }
  /* เต็มตัว ขาครบ เท้าติดพื้นเส้นเดียวกันทุกคน (สูงต่ำต่างกันที่หัว) · คิว = เท้าที่ 216.5 · ฉากหลัง (o.y มีค่า) = เท้าที่ 300 เหมือนแมวสุ่ม · เดิน = ยกขาสลับข้าง */
  const Q_FOOT = 216.5;
  const GAIT = {'1': 'lazy', '40': 'light', '37': 'straight', '3': 'skip', '4': 'slouch', '38': 'soft', '86': 'heavy', '5': 'jog', '39': 'swag', '6': 'hop', '2': 'lazy'};   // ท่าเดิน/ท่ายืนตามนิสัยของตัวหลัก (CSS .gt-* .gs-*) · ท่ามืออยู่ในภาพแล้ว
  function folkFull(c, o) {
    const g = o.y != null, H = Math.round(c.cm * 1.84 - 138) + 194, s = g ? .9 : .75, id = nid('mkf'), cut = H - 50, im = `<image href="${folkSrc(c, 'f')}" width="240" height="${H}" preserveAspectRatio="none"/>`;
    return `<svg viewBox="0 -18 200 330" width="${o.w || 40}" height="${((o.w || 40) * 330 / 200).toFixed(1)}" x="${o.x || 0}" y="${o.y || 0}" overflow="visible" aria-hidden="true"><defs><clipPath id="${id}a"><rect y="${cut - 14}" width="120" height="70"/></clipPath><clipPath id="${id}b"><rect x="120" y="${cut - 14}" width="120" height="70"/></clipPath><clipPath id="${id}t"><path d="M0 -20H240V${cut}H0Z"/></clipPath></defs>`
      + `<g class="${GAIT[c.folk] && !c.star ? 'gt gt-' + GAIT[c.folk] : ''}"><g transform="translate(${100 - 120 * s} ${((g ? 300 : Q_FOOT) - (H - 4) * s).toFixed(1)}) scale(${s})"><g class="mkf-a"><g clip-path="url(#${id}a)">${im}</g></g><g class="mkf-b"><g clip-path="url(#${id}b)">${im}</g></g><g clip-path="url(#${id}t)">${im}</g></g></g></svg>`;
  }
  /* ตัวเล็กก้าวขึ้นม้านั่งหน้าเคาน์เตอร์ (ตัวสูงก้มนิดหน่อย) ให้หน้าอยู่ในระดับที่คุยกันได้ · คืนค่าเป็น % ของความสูงภาพในคิว */
  const folkLift = c => c && c.folk ? ((92 + (165 - c.cm) * .62 - 190 * .75) - (Q_FOOT - (Math.round(c.cm * 1.84 - 138) + 190) * .75)) / 330 * 100 : 0;
  const PANTS = { student: '#1f3a8a', office: '#2f3e5c', rider: '#2a2f38', chef: '#3a3a3a', doctor: '#5a6b7c', worker: '#3d5a80', farmer: '#1f2a44', thai: '#7a4a2a' };
  const SHIRT = { student: '#ffffff', office: '#2f3e5c', rider: '#ff7a1a', apron: '#f7d9e3', hawaii: '#2bb3a3', hoodie: '#6c63c9', jersey: '#e53935', chef: '#ffffff', doctor: '#ffffff', worker: '#f5c400', farmer: '#1f2a44', sweater: '#c0392b', thai: '#e8dcc6' };
  function catFull(c, o) {
    o = o || {}; c = c || random(); if (c.folk) return folkFull(c, o); const posed = c.pose && c.pose !== 'none';
    const B = BREEDS[c.breed] || BREEDS.orange, Y = BODY[c.body] || BODY.mid, L = 100 - 72 * Y.sw, R = 100 + 72 * Y.sw, F = B.fur;
    const shirt = c.outfit === 'tank' ? F : (SHIRT[c.outfit] || (FC[c.outfit] ? fcol(c)[0] : c.outfit === 'fsabai' ? '#f6e6c8' : '#9aa3ad')), pants = PANTS[c.outfit] || ['#3d5a80', '#2a2f38', '#6b4a2a', '#5a6b7c'][c.breed.length % 4], line = B.dark ? '#050505' : K;
    const sk = `stroke="${line}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
    const leg = (x, cls) => `<g transform="translate(${x} 228)"><g class="${cls}"><path d="M-13 0 h26 l-2 64 h-22z" fill="${pants}" ${sk}/><path d="M-15 62 h30 q4 0 4 6 v4 h-36 v-4 q0 -6 2 -6z" fill="#2a2a2a" ${sk}/></g></g>`;
    const arm = (x, cls, bag) => `<g transform="translate(${x} 176)"><g class="${cls}"><path d="M-9 0 q-2 34 0 58 h18 q2 -24 0 -58z" fill="${F}" ${sk}/><path d="M-10 0 h20 l-1 20 h-18z" fill="${shirt}" ${sk}/><circle cy="60" r="9" fill="${F}" ${sk}/>${bag ? `<g transform="translate(0 64)"><path d="M-16 4 h32 l-4 22 h-24z" fill="#e53935" ${sk}/><path d="M-12 4 q12 -14 24 0" fill="none" stroke="#e53935" stroke-width="4"/><path d="M-13 12 h26 M-12 19 h24" stroke="#fff" stroke-width="2" opacity=".6"/></g>` : ''}</g></g>`;
    const torso = `<path d="M${L + 8} 160 Q${L + 2} 200 ${L + 14} 236 H${R - 14} Q${R - 2} 200 ${R - 8} 160Z" fill="${shirt}" ${sk}/>${c.outfit === 'apron' ? `<path d="M${L + 22} 170 H${R - 22} V232 H${L + 22}Z" fill="#fff" opacity=".7"/>` : ''}<path d="M${L + 14} 222 H${R - 14}" stroke="#2a2a2a" stroke-width="7"/>`;
    const head = cat(c, o.mood || '').replace(/^<svg class="mkc-cust" viewBox="0 -18 200 190"/, '<svg x="0" y="-18" width="200" height="190" viewBox="0 -18 200 190"');
    return `<svg viewBox="0 -18 200 330" width="${o.w || 40}" height="${((o.w || 40) * 330 / 200).toFixed(1)}" x="${o.x || 0}" y="${o.y || 0}" overflow="visible" aria-hidden="true">${arm(L + 16, 'mkg-armB')}${leg(82, 'mkg-legA')}${leg(118, 'mkg-legB')}${torso}${posed ? '' : arm(R - 16, 'mkg-armA', o.bag)}${head}</svg>`;
  }
  function cat(c, mood) {
    if (c && c.folk) return folkBust(c, mood);
    c = c || random(); const B = BREEDS[c.breed] || BREEDS.orange, Y = BODY[c.body] || BODY.mid, id = nid('mkc');
    const has = a => (c.acc || []).indexOf(a) > -1;
    const rx = 47 * Y.hw * (B.head === 'round' ? 1.08 : B.head === 'wedge' ? 0.92 : 1), ry = 41 * Y.hy * (B.head === 'wedge' ? 1.06 : 1), cx = 100, cy = 80;
    const fur = B.fur, line = B.dark ? '#050505' : K, L = 100 - 72 * Y.sw, R = 100 + 72 * Y.sw;
    const HP = headPath(B.head, cx, cy, rx, ry), P = [], pad = B.dark ? '#6b4a55' : '#f6b7c3';
    P.push(`<defs><clipPath id="${id}"><path d="${HP}"/></clipPath>${c.outfit === 'thai' || c.outfit === 'farmer' ? plaidDef(id + 'p') : ''}</defs>`);
    const shoulder = `M${L} 172 Q${L + 4} 126 100 120 Q${R - 4} 126 ${R} 172Z`;
    if (c.outfit === 'hoodie') P.push(`<path d="M${100 - 54 * Y.hw} 114 Q100 ${cy - 62} ${100 + 54 * Y.hw} 114Z" fill="#6c63c9" stroke="${K}" stroke-width="3"/>`);
    if (has('hijab')) P.push(`<path d="M${cx - rx - 10} ${cy + 8} Q${cx - rx - 14} ${cy - ry - 18} ${cx} ${cy - ry - 16} Q${cx + rx + 14} ${cy - ry - 18} ${cx + rx + 10} ${cy + 8} L${R - 6} 172 H${L + 6}Z" fill="#3fa38f" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>`);
    P.push(outfitSvg(c, shoulder, L, R, B, id));
    /* หู */
    const ek = B.earK || 1, ex = rx * (B.head === 'round' ? 0.7 : 0.62), ey = cy - ry * 0.6;
    const ear = s => {
      const bx = cx + s * ex, tipx = cx + s * (ex + 10 * ek), tipy = ey - 40 * ek, ec = s < 0 ? B.earL : B.earR;
      const col = ec || (B.pat === 'point' ? B.pc : B.pat === 'tux' ? '#2b2b30' : fur);
      const tipPath = B.head === 'heart' ? `Q${tipx - s * 5} ${tipy - 4} ${tipx} ${tipy} Q${tipx + s * 5} ${tipy + 4}` : `L${tipx} ${tipy} L`;
      return `<path d="M${bx - s * 22 * ek} ${ey + 8} ${tipPath} ${bx + s * 14} ${ey - 2}Z" fill="${col}" stroke="${line}" stroke-width="3" stroke-linejoin="round"/><path d="M${bx - s * 12 * ek} ${ey + 3} L${tipx - s * 2} ${tipy + 12 * ek} L${bx + s * 6} ${ey - 2}Z" fill="${pad}"/>`;
    };
    if (!B.fold) P.push(ear(-1), ear(1));
    /* แผงคอเปอร์เซีย (หยักที่แก้มและคอ ไม่ใช่วงกลมรอบหัว) */
    if (B.ruff) { let z = `M${cx - rx - 4} ${cy - 2}`; for (let i = 1; i <= 12; i++) { const t = Math.PI * (1 - i / 12), o = i % 2 ? 14 : 4; z += ` L${(cx + Math.cos(t) * (rx + o)).toFixed(1)} ${(cy + 4 + Math.sin(t) * (ry + o)).toFixed(1)}`; } P.push(`<path d="${z}Z" fill="${fur}" stroke="${K}" stroke-width="2.6" stroke-linejoin="round"/>`); }
    const cheeky = Y.cheek || B.cheek;
    if (cheeky) P.push(`<ellipse cx="${cx - rx * 0.78}" cy="${cy + ry * 0.42}" rx="16" ry="13" fill="${fur}" stroke="${line}" stroke-width="3"/><ellipse cx="${cx + rx * 0.78}" cy="${cy + ry * 0.42}" rx="16" ry="13" fill="${fur}" stroke="${line}" stroke-width="3"/>`);
    P.push(`<path d="${HP}" fill="${fur}" stroke="${line}" stroke-width="3"/>`);
    if (cheeky) P.push(`<ellipse cx="${cx - rx * 0.78}" cy="${cy + ry * 0.42}" rx="13" ry="10" fill="${fur}"/><ellipse cx="${cx + rx * 0.78}" cy="${cy + ry * 0.42}" rx="13" ry="10" fill="${fur}"/>`);
    /* ลายขน (ตัดตามทรงหัว) */
    let pat = '';
    if (B.pat === 'tabby') pat = `<path d="M100 ${cy - ry} v17 M88 ${cy - ry + 2} l3 14 M112 ${cy - ry + 2} l-3 14" stroke="${B.pc}" stroke-width="5" stroke-linecap="round"/><path d="M${cx - rx} ${cy + 2} h15 M${cx - rx} ${cy + 12} h12 M${cx + rx} ${cy + 2} h-15 M${cx + rx} ${cy + 12} h-12" stroke="${B.pc}" stroke-width="4" stroke-linecap="round"/>`;
    if (B.pat === 'calico') pat = `<path d="M58 34 Q86 30 94 56 Q76 66 54 58Z" fill="#f29a3c"/><path d="M150 40 Q128 34 116 56 Q132 70 156 64Z" fill="#2b2b30"/><path d="M60 92 Q70 84 78 96 Q70 106 60 100Z" fill="#2b2b30"/>`;
    if (B.pat === 'tux') pat = `<path d="M100 ${cy - 24} Q86 ${cy + 4} 68 ${cy + 46} H132 Q114 ${cy + 4} 100 ${cy - 24}Z" fill="#fff"/>`;
    if (B.pat === 'point') pat = `<defs><radialGradient id="${id}m" cx="50%" cy="55%" r="55%"><stop offset="0" stop-color="${B.pc}"/><stop offset=".6" stop-color="${B.pc}" stop-opacity=".92"/><stop offset="1" stop-color="${B.pc}" stop-opacity="0"/></radialGradient></defs><path d="M100 ${cy - 28} L${cx + rx * 0.7} ${cy + 2} L100 ${cy + ry + 4} L${cx - rx * 0.7} ${cy + 2}Z" fill="url(#${id}m)"/>`;   // มาส์กรูปข้าวหลามตัดคลุมตาและจมูก
    if (B.pat === 'silver') { pat = `<g stroke="#e6ebf1" stroke-width="2" stroke-linecap="round" opacity=".65">`; for (let i = 0; i < 10; i++) pat += `<path d="M${(cx - rx * 0.75 + i * rx * 0.17).toFixed(1)} ${cy - ry * 0.68 + (i % 3) * 7} l2 -4"/>`; pat += '</g>'; }
    if (B.pat === 'spots') pat = [[72, 52], [128, 54], [62, 82], [138, 84], [100, 44], [84, 64], [116, 66]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="6.5" ry="5" fill="${B.pc2}" stroke="${B.pc}" stroke-width="2.6"/>`).join('');
    if (B.chin) pat += `<ellipse cx="100" cy="${cy + ry * 0.66}" rx="${rx * 0.38}" ry="${ry * 0.32}" fill="${B.chin}"/>`;
    if (B.wrinkle) pat += `<path d="M80 ${cy - 28} q20 -6 40 0 M84 ${cy - 21} q16 -5 32 0 M${cx - rx * 0.62} ${cy + 18} q6 4 4 10 M${cx + rx * 0.62} ${cy + 18} q-6 4 -4 10" stroke="#c98d78" stroke-width="2.3" fill="none" stroke-linecap="round"/>`;
    if (has('elder')) pat += `<ellipse cx="100" cy="${cy + ry * 0.55}" rx="${rx * 0.42}" ry="${ry * 0.3}" fill="#d9dcdf" opacity=".85"/>`;
    if (pat) P.push(`<g clip-path="url(#${id})">${pat}</g><path d="${HP}" fill="none" stroke="${line}" stroke-width="3"/>`);
    if (B.rim) P.push(`<path d="M${cx - rx * 0.8} ${cy - ry * 0.55} Q${cx} ${cy - ry * 1.12} ${cx + rx * 0.8} ${cy - ry * 0.55}" fill="none" stroke="${B.rim}" stroke-width="2" opacity=".7"/>`);
    if (Y.chinFold) P.push(`<path d="M${cx - 16} ${cy + ry + 3} Q${cx} ${cy + ry + 9} ${cx + 16} ${cy + ry + 3}" fill="none" stroke="${line}" stroke-width="2" opacity=".55"/>`);
    if (B.fold) {   // หูพับคว่ำมาข้างหน้า ปลายชี้หาตา
      const f = s => `<path d="M${cx + s * rx * 0.74} ${cy - ry * 0.6} C${cx + s * rx * 0.84} ${cy - ry * 1.04} ${cx + s * rx * 0.3} ${cy - ry * 1.12} ${cx + s * rx * 0.22} ${cy - ry * 0.8} C${cx + s * rx * 0.36} ${cy - ry * 0.7} ${cx + s * rx * 0.5} ${cy - ry * 0.62} ${cx + s * rx * 0.74} ${cy - ry * 0.6}Z" fill="${fur}" stroke="${K}" stroke-width="2.8" stroke-linejoin="round"/><path d="M${cx + s * rx * 0.62} ${cy - ry * 0.76} q${-s * 8} -6 ${-s * 14} -2" stroke="${K}" stroke-width="1.6" fill="none"/>`;
      P.push(f(-1), f(1));
    }
    /* หน้า */
    const eL = 82 - (Y.hw - 1) * 30, eR = 118 + (Y.hw - 1) * 30, eY = B.head === 'flat' ? cy + 2 : cy - 2, ink = B.dark ? '#eee' : K;
    const mo = (mood === 'happy' && B.eyeKey) ? 'happyOpen' : mood;   // แมวที่จำกันที่ตา ยิ้มด้วยปากแต่ลืมตา
    const eye = (x, col, s) => {
      if (mo === 'happy') return `<path d="M${x - 8} ${eY + 2} Q${x} ${eY - 8} ${x + 8} ${eY + 2}" stroke="${ink}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
      const big = B.bigEye ? 1.18 : 1, w = 8 * big, hh = (mo === 'mad' || mo === 'wait' ? 6 : mo === 'wow' ? 10.5 : 9) * big;
      let e = (B.almond || B.lemon)
        ? `<path d="M${x - w - 1} ${eY + 1} Q${x} ${eY - hh - 3} ${x + w + 1} ${eY - 1} Q${x} ${eY + hh} ${x - w - 1} ${eY + 1}Z" fill="${col}" stroke="${K}" stroke-width="2.2" transform="rotate(${B.almond ? -s * 12 : 0} ${x} ${eY})"/>`
        : `<ellipse cx="${x}" cy="${eY}" rx="${w}" ry="${hh}" fill="${col}" stroke="${K}" stroke-width="2.2"/>`;
      e += `<ellipse cx="${x}" cy="${eY}" rx="${mo === 'wow' ? 2.2 : 3.2 * big}" ry="${Math.max(2, hh - 2)}" fill="#111"/><circle cx="${x + 2.5}" cy="${eY - 3}" r="2.1" fill="#fff"/>`;
      if (mo === 'mad') e += `<path d="M${x - 10} ${eY - 10 - (s > 0 ? -2 : 2)} L${x + 10} ${eY - 10 + (s > 0 ? -2 : 2)}" stroke="${ink}" stroke-width="3.4" stroke-linecap="round"/>`;
      if (mo === 'wait') e += `<path d="M${x - 9} ${eY - 6} h18" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>`;
      if (has('lash')) e += `<path d="M${x + s * 7} ${eY - 7} l${s * 5} -4 M${x + s * 8} ${eY - 3} l${s * 6} -1" stroke="${K}" stroke-width="2.2" stroke-linecap="round"/>`;
      if (has('liner') || B.mascara) e += `<path d="M${x + s * 7} ${eY + 2} l${s * 7} ${B.mascara ? 6 : -3}" stroke="${B.mascara ? B.pc : '#3a2a5a'}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
      return e;
    };
    P.push(eye(eL, B.eye, -1), eye(eR, B.eye2 || B.eye, 1));
    if (has('brow') && mo !== 'mad') P.push(`<path d="M${eL - 9} ${eY - 15} q9 -5 18 0 M${eR - 9} ${eY - 15} q9 -5 18 0" stroke="${B.dark ? '#ddd' : '#3a2a1a'}" stroke-width="4.2" fill="none" stroke-linecap="round"/>`);
    if (has('blush')) P.push(`<ellipse cx="${eL - 6}" cy="${eY + 16}" rx="8" ry="4.5" fill="#ff7aa2" opacity=".55"/><ellipse cx="${eR + 6}" cy="${eY + 16}" rx="8" ry="4.5" fill="#ff7aa2" opacity=".55"/>`);
    const nY = B.head === 'flat' ? cy + 9 : cy + 14;
    P.push(`<path d="M95 ${nY} h10 l-5 6z" fill="${B.nose || '#f08aa0'}" stroke="${K}" stroke-width="1.8" stroke-linejoin="round"/>`);
    P.push((mo === 'happy' || mo === 'happyOpen') ? `<path d="M90 ${nY + 8} Q100 ${nY + 21} 110 ${nY + 8}Z" fill="#e2566b" stroke="${K}" stroke-width="2.4" stroke-linejoin="round"/>`
      : mo === 'mad' ? `<path d="M92 ${nY + 13} Q100 ${nY + 8} 108 ${nY + 13}" fill="none" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/>`
        : mo === 'wow' ? `<ellipse cx="100" cy="${nY + 13}" rx="4" ry="5.5" fill="#e2566b" stroke="${K}" stroke-width="2"/>`
          : mo === 'wait' ? `<path d="M94 ${nY + 11} h12" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/>`
            : `<path d="M100 ${nY + 6} q-5 6 -10 2 M100 ${nY + 6} q5 6 10 2" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/>`);
    if (!B.bald) P.push(`<path d="M${cx - rx + 6} ${nY - 2} l-18 -4 M${cx - rx + 6} ${nY + 4} l-18 2 M${cx + rx - 6} ${nY - 2} l18 -4 M${cx + rx - 6} ${nY + 4} l18 2" stroke="${B.dark ? '#bbb' : '#6b5a4a'}" stroke-width="1.8" stroke-linecap="round"/>`);
    if (mo === 'mad') P.push(`<path d="M${cx + rx - 6} ${cy - ry + 8} l6 -6 m-2 8 l8 -2 m-10 -2 l4 -8" stroke="#e5484d" stroke-width="3" stroke-linecap="round"/>`);
    if (mo === 'wait') P.push(`<path class="mkc-sweat" d="M${cx + rx - 2} ${cy - ry * 0.4} q6 8 0 12 q-6 -4 0 -12z" fill="#7cc4ff" stroke="${K}" stroke-width="1.6"/>`);
    P.push(accSvg(c, B, cx, cy, rx, ry, eL, eR, eY, L, R));
    P.push(poseSvg(c, B, R, L, line, pad));
    return `<svg class="mkc-cust" viewBox="0 -18 200 190" role="img" aria-label="ลูกค้า${esc(B.n)}">${P.join('')}</svg>`;
  }
  function plaidDef(pid) {   // ลายตารางผ้าขาวม้า
    return `<pattern id="${pid}" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#d94a3a"/><rect width="16" height="5" y="5" fill="#2f7d4f" opacity=".85"/><rect width="5" height="16" x="5" fill="#2f5fa8" opacity=".7"/><path d="M0 2.5h16M2.5 0v16" stroke="#fff" stroke-width="1.4" opacity=".8"/></pattern>`;
  }
  /* 🎉 ลูกค้าแต่งตัวตามเทศกาล (เกมทอนเงิน · เจ้าของตัดสิน 16 ธ.ค. 2569) · เทศกาลละ 1 อย่างเด่น ไม่ยัด
   * ปฏิทิน = ชุดเดียวกับเกมจับคู่ (Gacha.gs PAIR_FEST_FIX / PAIR_LUNAR / PAIR_LUNAR_WIN · tests เช็กว่าตรงกัน) · แต่งตัวอย่างเดียว ไม่เกี่ยวคะแนน */
  const FEST_FIX = { valentine: ['02-10', '02-15', '02-14'], songkran: ['04-10', '04-17', '04-13'], labour: ['04-28', '05-02', '05-01'], pride: ['06-01', '06-30', '06-01'],
    catday: ['08-04', '08-10', '08-08'], halloween: ['10-25', '10-31', '10-31'], xmas: ['12-20', '01-02', '12-25'] };
  const FEST_LUNAR = { 2026: { krathong: '2026-11-24' }, 2027: { cny: '2027-02-06', moon: '2027-09-15', krathong: '2027-11-13' } };
  const FEST_WIN = { cny: [3, 7], moon: [5, 2], krathong: [4, 1] };
  let festLunar = FEST_LUNAR;
  function setLunar(o) { if (!o || typeof o !== 'object') return; const m = JSON.parse(JSON.stringify(FEST_LUNAR)); Object.keys(o).forEach(y => { if (/^20\d\d$/.test(y) && o[y] && typeof o[y] === 'object') { m[y] = Object.assign({}, m[y]); Object.keys(o[y]).forEach(k => { if (FEST_WIN[k] && /^\d{4}-\d\d-\d\d$/.test(o[y][k])) m[y][k] = o[y][k]; }); } }); festLunar = m; }   // วันที่ผู้ดูแลแก้ (หลังบ้านส่งมากับ gboard)
  function festNow(ymd) {
    if (typeof window !== 'undefined' && window.MKCAST_FEST !== undefined) return window.MKCAST_FEST;   // ดูตัวอย่าง (?fest=)
    ymd = ymd || ymdNow(); const md = ymd.slice(5);
    for (const k in FEST_FIX) { const [a, b] = FEST_FIX[k]; if (a <= b ? md >= a && md <= b : md >= a || md <= b) return k; }
    const t = Date.UTC(+ymd.slice(0, 4), +ymd.slice(5, 7) - 1, +ymd.slice(8, 10)), y = +ymd.slice(0, 4);
    for (const yy of [y - 1, y, y + 1]) { const L = festLunar[yy] || {}; for (const k in L) { const w = FEST_WIN[k] || [3, 3], d = L[k].split('-').map(Number), n = Math.round((t - Date.UTC(d[0], d[1] - 1, d[2])) / 864e5); if (n >= -w[0] && n <= w[1]) return k; } }
    return '';
  }
  /* 🎉 เทศกาลของเกมทอนเงิน (เจ้าของสั่ง 26 ธ.ค. 2569): แยกคริสต์มาส/ปีใหม่ · วันหนึ่งมีเทศกาลเดียว ปีที่ชนกันแบ่งช่วงให้ (festNow เดิมคงไว้ เพราะเกมจับคู่ต้องตรงกับหลังบ้าน) */
  const FEST_BIG = ['cny', 'valentine', 'songkran', 'pride', 'halloween', 'krathong', 'xmas', 'newyear'];   // มีของที่ระลึกให้เก็บ
  function festGame(ymd) {
    if (typeof window !== 'undefined' && window.MKCAST_FEST !== undefined) return window.MKCAST_FEST;
    ymd = ymd || ymdNow(); const D = 864e5, y0 = +ymd.slice(0, 4), U = s => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) / D, t = U(ymd), W = [];
    const fix = Object.assign({}, FEST_FIX, { xmas: ['12-20', '12-27', '12-25'], newyear: ['12-28', '01-03', '01-01'] });
    [y0 - 1, y0, y0 + 1].forEach(y => {
      for (const k in fix) { const [a, b, m] = fix[k], s = U(y + '-' + a), nx = v => U((v < a ? y + 1 : y) + '-' + v); W.push({ k: k, a: s, b: nx(b), m: nx(m) }); }
      const L = festLunar[y] || {}; for (const k in L) { const w = FEST_WIN[k] || [3, 3], m = U(L[k]); W.push({ k: k, a: m - w[0], b: m + w[1], m: m }); }
    });
    W.sort((p, q) => p.m - q.m);
    for (let i = 1; i < W.length; i++) { const p = W[i - 1], q = W[i]; if (p.b < q.a) continue; q.a = Math.max(q.a, p.m + 1); p.b = q.a - 1; p.a = Math.min(p.a, q.a - 5); q.b = Math.max(q.b, q.a + 4); }
    const hit = W.find(w => t >= w.a && t <= w.b); return hit ? hit.k : '';
  }
  // ชุด (outfit) หรือ ของบนหัว/ตัว (acc) · hatP = โอกาสใส่หมวกเพิ่ม
  const FEST_LOOK = { newyear: { acc: 'fparty', hat: 1 }, valentine: { acc: 'fheart', hat: 1 }, songkran: { outfit: 'fsong' }, labour: { acc: 'flany' }, pride: { acc: 'pin' }, catday: { acc: 'fparty', hat: 1 },
    moon: { acc: 'flamp' }, halloween: { acc: 'fwitch', hat: 1 }, krathong: { outfit: 'fsabai' }, cny: { outfit: 'fqipao' }, xmas: { outfit: 'fknit', also: 'fsanta', alsoP: 0.5 } };
  const FEST_NAME = { valentine: 'วาเลนไทน์', songkran: 'สงกรานต์', labour: 'วันแรงงาน', pride: 'เดือนไพรด์', catday: 'วันแมวสากล', moon: 'ไหว้พระจันทร์', halloween: 'ฮาโลวีน', krathong: 'ลอยกระทง', cny: 'ตรุษจีน', xmas: 'คริสต์มาส–ปีใหม่' };
  const FEST_DRESS_P = 0.75;   // ลูกค้าแต่งตัว 3 ใน 4 (ที่เหลือแต่งปกติ ให้ยังหลากหลาย)
  const OWN_HAT = /^(chef|worker|farmer|hoodie)$/;
  function dress(c, fk, r) {
    r = r || Math.random; const L = FEST_LOOK[fk];
    if (!L || !c || c.fest || r() > FEST_DRESS_P) return c;
    const B = BREEDS[c.breed] || {}, fv = Math.floor(r() * 12), acc = (c.acc || []).slice();
    const canHat = !B.noHat && acc.indexOf('hijab') < 0 && !OWN_HAT.test(L.outfit || c.outfit);
    let a = Array.isArray(L.acc) ? L.acc[fv % L.acc.length] : L.acc;
    if (L.hat && !canHat) return c;   // ใส่หมวกไม่ได้ (ฮิญาบ สฟิงซ์ ชุดที่มีหมวกเอง) = แต่งปกติ
    if (!a && L.also && canHat && r() < L.alsoP) a = L.also;
    const n = Object.assign({}, c, { fest: fk, fv: fv });
    if (L.outfit) n.outfit = L.outfit;
    if (a && (L.hat || a === L.also)) ['cap', 'beanie', 'bow', 'flower', 'phones'].forEach(x => { const i = acc.indexOf(x); if (i > -1) acc.splice(i, 1); });
    if (a === 'flamp') ['flower', 'bow'].forEach(x => { const i = acc.indexOf(x); if (i > -1) acc.splice(i, 1); });
    if (L.outfit === 'fsabai' && acc.indexOf('flower') < 0 && canHat) acc.push('flower');
    if (a && acc.indexOf(a) < 0) acc.push(a);
    n.acc = acc; return n;
  }
  const FC = {
    fsong: [['#ff5a8a', '#ffe14a'], ['#2fb0e0', '#ff7ab0'], ['#ffb02a', '#ffffff'], ['#7a4fd1', '#ffe14a'], ['#2ec08a', '#ff5a5a'], ['#ff7a3a', '#5ad0ff']],
    fsabai: [['#d23a55', '#f6c443'], ['#7a3fb0', '#f6c443'], ['#1f7a6a', '#f6c443'], ['#e07a2a', '#fff3c4'], ['#2f5fb0', '#f6c443'], ['#d9468f', '#f6c443']],
    fqipao: [['#c8242c', '#f6c443'], ['#d8262c', '#f6c443'], ['#1f6a4a', '#f6c443'], ['#b81c2a', '#f6c443'], ['#d9468f', '#f6c443'], ['#c8242c', '#f6c443']],
    fknit: [['#c8242c', '#fff'], ['#1f6a3a', '#fff'], ['#2a4a8a', '#fff'], ['#c8242c', '#2e8a4a'], ['#e0628a', '#fff'], ['#6a3a1a', '#f6c443']]
  };
  const fcol = c => (FC[c.outfit] || [['#9aa3ad', '#fff']])[(c.fv | 0) % 6];
  const bloom = (x, y, col, r) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(a => `<ellipse cy="${-r}" rx="${(r * .62).toFixed(1)}" ry="${r}" fill="${col}" transform="rotate(${a})"/>`).join('')}<circle r="${(r * .5).toFixed(1)}" fill="#fff6c8"/></g>`;
  function festOutfit(c, L, R) {
    const o = c.outfit, [a, b] = fcol(c), W = R - L;
    if (o === 'fsong') return [[.17, 150, 8], [.83, 152, 8], [.38, 164, 6.5], [.64, 162, 6.5], [.08, 166, 5], [.93, 166, 5]].map(([f, y, r]) => bloom((L + W * f).toFixed(1), y, b, r)).join('')
      + `<path d="M84 122 L92 148 L100 138 L108 148 L116 122" fill="#fff" stroke="${K}" stroke-width="2.6" stroke-linejoin="round"/>`;
    if (o === 'fsabai') return `<path d="M${L + 34} 123 Q${L + 46} 120 86 126 L${R - 4} 172 H${R - 50} L${L + 26} 133Z" fill="${a}" stroke="${K}" stroke-width="2.8" stroke-linejoin="round"/><path d="M86 126 L${R - 4} 172" stroke="${b}" stroke-width="4"/><path d="M${L + 30} 129 L${R - 56} 172" stroke="${b}" stroke-width="2" stroke-dasharray="2 5"/>`
      + `<path d="M76 124 Q100 140 124 124" fill="none" stroke="#f6c443" stroke-width="4"/><circle cx="100" cy="136" r="4.6" fill="#f6c443" stroke="${K}" stroke-width="1.5"/>`;
    if (o === 'fqipao') return [[.2, 152], [.78, 158], [.32, 168], [.9, 146]].map(([f, y]) => `<g transform="translate(${(L + W * f).toFixed(1)} ${y})" fill="none" stroke="${b}" stroke-width="1.8" opacity=".8"><circle r="4"/><path d="M-4 0 h8 M0 -4 v8"/></g>`).join('')
      + `<path d="M100 134 Q116 136 ${R - 26} 150" fill="none" stroke="${b}" stroke-width="3.2"/>` + [[108, 136], [118, 140]].map(([x, y]) => `<g transform="translate(${x} ${y})"><path d="M-5 0 h10" stroke="${b}" stroke-width="2.4"/><circle r="2.2" fill="${b}" stroke="${K}" stroke-width="1"/></g>`).join('')
      + `<path d="M80 121 Q100 131 120 121 L121 130 Q100 141 79 130Z" fill="${a}" stroke="${K}" stroke-width="2.4" stroke-linejoin="round"/><path d="M81 126 Q100 136 119 126" fill="none" stroke="${b}" stroke-width="2"/>`;
    if (o === 'fknit') {
      const n = Math.max(6, Math.round(W / 13)), zig = Array.from({ length: n + 1 }, (_, i) => `${(L + 8 + (W - 16) * i / n).toFixed(1)},${i % 2 ? 152 : 144}`).join(' ');
      return `<polyline points="${zig}" fill="none" stroke="${b}" stroke-width="3.6" stroke-linejoin="round"/>` + [.3, .5, .7].map(f => { const x = (L + W * f).toFixed(1); return `<g stroke="${b}" stroke-width="2.2" stroke-linecap="round" transform="translate(${x} 163)"><path d="M-5 0 h10 M0 -5 v10 M-3.5 -3.5 l7 7 M3.5 -3.5 l-7 7"/></g>`; }).join('')
        + `<path d="M80 122 Q100 136 120 122" fill="none" stroke="${b}" stroke-width="6"/><path d="M80 122 Q100 136 120 122" fill="none" stroke="${K}" stroke-width="1.4" stroke-dasharray="3 3"/>`;
    }
    return '';
  }
  function festAcc(c, cx, cy, rx, ry, R) {
    const has = a => (c.acc || []).indexOf(a) > -1; let s = '';
    const band = col => `<path d="M${cx - rx * 0.93} ${cy - ry * 0.28} Q${cx} ${cy - ry * 1.42} ${cx + rx * 0.93} ${cy - ry * 0.28}" fill="none" stroke="${K}" stroke-width="8" stroke-linecap="round"/><path d="M${cx - rx * 0.93} ${cy - ry * 0.28} Q${cx} ${cy - ry * 1.42} ${cx + rx * 0.93} ${cy - ry * 0.28}" fill="none" stroke="${col}" stroke-width="4" stroke-linecap="round"/>`;
    const heart = (x, y, sz, col) => `<path transform="translate(${x} ${y}) scale(${sz})" d="M0 6 C-9 0 -10 -7 -5 -9 C-2 -10 0 -8 0 -6 C0 -8 2 -10 5 -9 C10 -7 9 0 0 6Z" fill="${col}" stroke="${K}" stroke-width="${(2.2 / sz).toFixed(2)}" stroke-linejoin="round"/>`;
    const top = cy - ry * 0.98;
    if (has('fheart')) {   // 💝 ที่คาดผมหัวใจเด้งสปริง
      const col = ['#e5304a', '#ff5c8a', '#d23a55'][(c.fv | 0) % 3];
      s += band(col) + [-1, 1].map(k => { const bx = cx + k * rx * 0.22, hx = cx + k * rx * 0.34, hy = top - 26; return `<path d="M${bx} ${top + 1} q${k * -5} -6 0 -10 q${k * 5} -4 0 -9 q${k * -4} -3 ${hx - bx} ${hy - top + 13}" fill="none" stroke="#5a5f66" stroke-width="2"/>` + heart(hx, hy, 1.45, col); }).join('');
    }
    if (has('fparty')) {   // 🐾 วันแมว: หมวกกรวยปาร์ตี้ ลายอุ้งเท้า
      const [p, q] = [['#ff7ab0', '#fff'], ['#5ab8ff', '#fff'], ['#ffd23f', '#e5484d'], ['#7a4fd1', '#ffd23f']][(c.fv | 0) % 4];
      const bx = cx + rx * 0.06, by = top + 8, tx = bx + 8, ty = by - 50;
      s += `<path d="M${bx - 19} ${by} L${tx} ${ty} L${bx + 19} ${by}Z" fill="${p}" stroke="${K}" stroke-width="3" stroke-linejoin="round"/><path d="M${bx - 12} ${by - 16} L${bx + 14} ${by - 20} M${bx - 6} ${by - 33} L${bx + 10} ${by - 36}" stroke="${q}" stroke-width="3.4" stroke-linecap="round"/>`
        + `<g transform="translate(${bx + 1} ${by - 8})" fill="${q}" stroke="${K}" stroke-width=".9"><ellipse rx="3.4" ry="2.8"/><circle cx="-3.6" cy="-3.8" r="1.4"/><circle cx="0" cy="-5" r="1.4"/><circle cx="3.6" cy="-3.8" r="1.4"/></g>`
        + `<path d="M${bx - 21} ${by + 1} Q${bx} ${by + 7} ${bx + 21} ${by + 1}" fill="none" stroke="${K}" stroke-width="2.2"/>` + `<circle cx="${tx}" cy="${ty - 3}" r="6.5" fill="${q}" stroke="${K}" stroke-width="2.6"/>`;
    }
    if (has('flamp')) {   // 🌕 ไหว้พระจันทร์: โคมกระดาษกลมติดผมข้างหัว
      const col = ['#ff6a3a', '#e5304a', '#ffb02a'][(c.fv | 0) % 3], x = cx - rx * 0.66, y = cy - ry * 0.74;
      s += `<g transform="translate(${x} ${y}) rotate(-12) scale(1.2)"><path d="M0 -16 v-6" stroke="${K}" stroke-width="2"/><rect x="-7" y="-17" width="14" height="5" rx="1.5" fill="#d9a21a" stroke="${K}" stroke-width="1.8"/><ellipse rx="14" ry="12" fill="${col}" stroke="${K}" stroke-width="2.4"/><path d="M-7 -10 Q-10 0 -7 10 M0 -12 V12 M7 -10 Q10 0 7 10" fill="none" stroke="${K}" stroke-width="1.2" opacity=".55"/><ellipse cx="-5" cy="-4" rx="3" ry="5" fill="#fff" opacity=".35"/><rect x="-7" y="11" width="14" height="5" rx="1.5" fill="#d9a21a" stroke="${K}" stroke-width="1.8"/><path d="M-2 16 v9 M0 16 v11 M2 16 v9" stroke="#d9a21a" stroke-width="1.6" stroke-linecap="round"/></g>`;
    }
    if (has('fwitch')) {   // 🎃 หมวกแม่มด ปีกกว้าง ปลายพับ
      const band2 = ['#ff7a1a', '#9a5ad0', '#3fae5a'][(c.fv | 0) % 3], by = cy - ry * 0.58;
      s += `<path d="M${cx - 30} ${by - 4} Q${cx - 6} ${by - 64} ${cx + 18} ${by - 74} Q${cx + 34} ${by - 72} ${cx + 38} ${by - 58} Q${cx + 22} ${by - 62} ${cx + 18} ${by - 50} Q${cx + 26} ${by - 22} ${cx + 32} ${by - 4}Z" fill="#2a2440" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>`
        + `<path d="M${cx - 28} ${by - 14} Q${cx} ${by - 20} ${cx + 30} ${by - 14} L${cx + 31} ${by - 6} Q${cx} ${by - 12} ${cx - 29} ${by - 6}Z" fill="${band2}" stroke="${K}" stroke-width="2"/>`
        + `<ellipse cx="${cx}" cy="${by}" rx="${rx * 1.25}" ry="9" fill="#2a2440" stroke="${K}" stroke-width="3"/><path d="M${cx + 10} ${by - 15} l3 3 3 -3 -1 4 3 2 -4 0 -1 4 -1 -4 -4 0 3 -2z" fill="#ffd23f"/>`;
    }
    if (has('fsanta')) {   // 🎅 หมวกซานต้า
      const by = cy - ry * 0.55;
      s += `<path d="M${cx - rx * 0.86} ${by} Q${cx - rx * 0.6} ${by - 50} ${cx + 8} ${by - 54} Q${cx + rx * 0.9} ${by - 50} ${cx + rx * 1.12} ${by - 18} Q${cx + rx * 0.7} ${by - 34} ${cx + rx * 0.56} ${by - 28} Q${cx + rx * 0.86} ${by - 14} ${cx + rx * 0.86} ${by}Z" fill="#d8262c" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>`
        + `<rect x="${cx - rx * 0.96}" y="${by - 6}" width="${rx * 1.92}" height="14" rx="7" fill="#fff" stroke="${K}" stroke-width="2.8"/><circle cx="${cx + rx * 1.14}" cy="${by - 14}" r="8" fill="#fff" stroke="${K}" stroke-width="2.8"/>`;
    }
    if (has('flany')) {   // 👷 วันแรงงาน: สายคล้องบัตรพนักงาน
      const col = ['#2f7fe0', '#e5484d', '#2e9a4e', '#ff7a1a', '#7a4fd1', '#1aa3a3'][(c.fv | 0) % 6];
      s += `<path d="M86 123 L94 150 M114 123 L106 150" stroke="${col}" stroke-width="4" stroke-linecap="round"/><rect x="88" y="148" width="24" height="24" rx="3" fill="#fff" stroke="${K}" stroke-width="2.2"/><rect x="88" y="148" width="24" height="7" rx="3" fill="${col}"/><rect x="91" y="158" width="8" height="9" rx="1.5" fill="#cfd6dd"/><path d="M102 160 h7 M102 164 h5" stroke="#8a94a6" stroke-width="1.8" stroke-linecap="round"/><circle cx="100" cy="151.5" r="1.6" fill="#fff"/>`;
    }
    return s;
  }
  function outfitSvg(c, shoulder, L, R, B, id) {
    const o = c.outfit, F = B.fur;
    const base = { student: '#ffffff', office: '#2f3e5c', rider: '#f4f4f4', apron: '#f7d9e3', hawaii: '#2bb3a3', hoodie: '#6c63c9', jersey: '#e53935', chef: '#ffffff', doctor: '#ffffff', worker: '#f5c400', farmer: '#1f2a44', tank: F, sweater: '#c0392b', thai: '#e8dcc6', fsabai: '#f6e6c8' }[o] || (FC[o] ? fcol(c)[0] : '#9aa3ad');
    let s = `<path d="${shoulder}" fill="${base}" stroke="${K}" stroke-width="3"/>`;
    const neck = `<path d="M84 124 L100 146 L116 124" fill="${F}" stroke="${K}" stroke-width="2.6" stroke-linejoin="round"/>`;
    if (o === 'student') s += neck + `<path d="M84 124 L100 146 L116 124 L122 130 L100 156 L78 130Z" fill="#fff" stroke="${K}" stroke-width="2.4"/><rect x="${L + 22}" y="146" width="20" height="16" rx="2" fill="#fff" stroke="${K}" stroke-width="2"/><text x="${R - 34}" y="150" font-family="Anuphan,sans-serif" font-size="9" font-weight="700" fill="#1f3a8a">ส.ก.</text>`;
    if (o === 'office') s += `<path d="M84 124 L100 150 L116 124Z" fill="#fff" stroke="${K}" stroke-width="2.4"/><path d="M96 130 h8 l2 6 -6 30 -6 -30z" fill="#c0392b" stroke="${K}" stroke-width="2"/><path d="M84 124 L74 172 M116 124 L126 172" stroke="#1b2740" stroke-width="5"/>`;
    if (o === 'rider') s += neck + `<path d="M${L + 2} 172 Q${L + 6} 128 86 123 L92 172Z M${R - 2} 172 Q${R - 6} 128 114 123 L108 172Z" fill="#ff7a1a" stroke="${K}" stroke-width="2.6" stroke-linejoin="round"/><rect x="${L + 22}" y="142" width="22" height="13" rx="3" fill="#fff" stroke="${K}" stroke-width="1.6"/><text x="${L + 33}" y="152.5" text-anchor="middle" font-family="Anuphan,sans-serif" font-weight="800" font-size="10" fill="${K}">${10 + ((c.id | 0) % 90)}</text>`;
    if (o === 'apron') s += neck + `<path d="M80 172 L84 132 H116 L120 172Z" fill="#fff" stroke="${K}" stroke-width="2.4"/><path d="M84 132 L76 122 M116 132 L124 122" stroke="${K}" stroke-width="3"/><path d="M88 150 h24 v12 h-24z" fill="#f7d9e3" stroke="${K}" stroke-width="1.6"/>`;
    if (o === 'hawaii') s += neck + [[70, 146], [128, 140], [112, 162], [84, 164], [140, 160], [96, 138]].map(([x, y]) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(a => `<ellipse rx="2.6" ry="4.4" transform="rotate(${a}) translate(0 -3.6)" fill="#ffd54a"/>`).join('')}<circle r="2" fill="#e5484d"/></g>`).join('');
    if (o === 'hoodie') s += neck + `<path d="M92 132 v26 M108 132 v26" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><circle cx="92" cy="160" r="2.6" fill="#fff"/><circle cx="108" cy="160" r="2.6" fill="#fff"/>`;
    if (o === 'jersey') s += neck + `<path d="M${L + 10} 150 H${R - 10}" stroke="#fff" stroke-width="7"/><text x="100" y="168" text-anchor="middle" font-family="Anuphan,sans-serif" font-weight="800" font-size="16" fill="#fff">${((c.id | 0) % 23) + 1}</text>`;
    if (o === 'chef') s += `<path d="M84 124 L100 140 L116 124" fill="#e53935" stroke="${K}" stroke-width="2.4"/>` + [150, 163].map(y => `<circle cx="90" cy="${y}" r="3" fill="${K}"/><circle cx="110" cy="${y}" r="3" fill="${K}"/>`).join('');
    if (o === 'doctor') s += `<path d="M84 124 L100 146 L116 124" fill="#8ec5ff" stroke="${K}" stroke-width="2.4"/><path d="M84 124 L92 172 M116 124 L108 172" stroke="${K}" stroke-width="2.4"/><path d="M78 132 q-6 26 14 30 q14 -2 12 -18" fill="none" stroke="#3a3f45" stroke-width="3"/><circle cx="104" cy="144" r="4" fill="#9aa3ad" stroke="${K}" stroke-width="1.6"/>`;
    if (o === 'worker') s += neck + `<path d="M${L + 14} 140 H${R - 14} M${L + 8} 158 H${R - 8}" stroke="#d9dde2" stroke-width="5"/>`;
    if (o === 'farmer') s += `<path d="M84 124 Q100 136 116 124" fill="none" stroke="${K}" stroke-width="2.4"/><path d="M76 124 Q100 140 124 124 L126 132 Q100 148 74 132Z" fill="url(#${id}p)" stroke="${K}" stroke-width="2"/>`;   // ม่อฮ่อม + ผ้าขาวม้าคาดคอ
    if (o === 'tank') s += `<path d="M80 124 Q100 146 120 124 L${R - 26} 172 H${L + 26}Z" fill="#fafafa" stroke="${K}" stroke-width="2.6" stroke-linejoin="round"/>`;
    if (o === 'sweater') s += neck + `<path d="M${L + 6} 150 H${R - 6}" stroke="#fff" stroke-width="3" stroke-dasharray="6 5"/>`;
    if (o === 'thai') s += neck + `<path d="M${L + 4} 136 L${L + 22} 126 L${R - 8} 166 L${R - 24} 172Z" fill="url(#${id}p)" stroke="${K}" stroke-width="2.2" stroke-linejoin="round"/>`;
    if (FC[o] || o === 'fsabai') s += (o === 'fknit' || o === 'fsong' ? neck : '') + festOutfit(c, L, R);
    return s;
  }
  function accSvg(c, B, cx, cy, rx, ry, eL, eR, eY, L, R) {
    const has = a => (c.acc || []).indexOf(a) > -1; let s = '';
    if (has('glasses') || has('elder')) s += `<g fill="rgba(255,255,255,.15)" stroke="${has('elder') ? '#8a6a3c' : K}" stroke-width="2.6"><circle cx="${eL}" cy="${eY}" r="12"/><circle cx="${eR}" cy="${eY}" r="12"/></g><path d="M${eL + 12} ${eY} h${eR - eL - 24}" stroke="${K}" stroke-width="2.6"/>${has('elder') ? `<path d="M${eL - 12} ${eY} q-14 30 -2 56 M${eR + 12} ${eY} q14 30 2 56" fill="none" stroke="#c9a24a" stroke-width="1.6" stroke-dasharray="2 2"/>` : ''}`;
    if (has('shades')) s += `<path d="M${eL - 14} ${eY - 8} h${eR - eL + 28} v6 q-2 12 -14 12 q-10 0 -12 -10 h${-(eR - eL - 28)} q-2 10 -12 10 q-12 0 -14 -12z" fill="#1d2430" stroke="${K}" stroke-width="2"/><path d="M${eL - 8} ${eY - 3} l5 -3" stroke="#fff" stroke-width="2" opacity=".6"/>`;
    if (has('earring')) s += `<circle cx="${cx - rx * 0.9}" cy="${cy + 10}" r="4" fill="#f2c230" stroke="${K}" stroke-width="1.6"/><circle cx="${cx + rx * 0.9}" cy="${cy + 10}" r="4" fill="#f2c230" stroke="${K}" stroke-width="1.6"/>`;
    if (has('aid')) s += `<path d="M${cx + rx - 2} ${cy - 6} q8 2 6 12 q-2 4 -6 2" fill="#d6b48a" stroke="${K}" stroke-width="2"/>`;
    if (has('bow')) s += `<g transform="translate(${cx + rx * 0.55} ${cy - ry * 0.82}) rotate(18)"><path d="M0 0 L-14 -9 V9Z M0 0 L14 -9 V9Z" fill="#ff5c8a" stroke="${K}" stroke-width="2.2" stroke-linejoin="round"/><circle r="4" fill="#ff8fb0" stroke="${K}" stroke-width="2"/></g>`;
    if (has('flower')) s += `<g transform="translate(${cx - rx * 0.62} ${cy - ry * 0.78})">${[0, 72, 144, 216, 288].map(a => `<ellipse rx="5" ry="8" transform="rotate(${a}) translate(0 -7)" fill="#fff" stroke="${K}" stroke-width="1.5"/>`).join('')}<circle r="4" fill="#f2c230"/></g>`;
    if (has('cap')) s += `<path d="M${cx - rx * 0.92} ${cy - ry * 0.35} Q${cx} ${cy - ry * 1.55} ${cx + rx * 0.92} ${cy - ry * 0.35}Z" fill="#2f80ed" stroke="${K}" stroke-width="3"/><path d="M${cx - rx * 0.2} ${cy - ry * 0.38} q${rx * 0.9} -6 ${rx * 1.25} 8 q-${rx * 0.5} 6 -${rx * 1.25} -2z" fill="#1c5fc0" stroke="${K}" stroke-width="2.6"/>`;
    if (has('beanie')) s += `<path d="M${cx - rx * 0.95} ${cy - ry * 0.3} Q${cx} ${cy - ry * 1.7} ${cx + rx * 0.95} ${cy - ry * 0.3}Z" fill="#ff9a3c" stroke="${K}" stroke-width="3"/><rect x="${cx - rx}" y="${cy - ry * 0.48}" width="${rx * 2}" height="12" rx="6" fill="#e07a1f" stroke="${K}" stroke-width="2.6"/><circle cx="${cx}" cy="${cy - ry * 1.28}" r="7" fill="#fff" stroke="${K}" stroke-width="2.4"/>`;
    if (has('hijab')) s += `<path d="M${cx - rx - 4} ${cy + 6} Q${cx - rx - 6} ${cy - ry - 8} ${cx} ${cy - ry - 8} Q${cx + rx + 6} ${cy - ry - 8} ${cx + rx + 4} ${cy + 6} Q${cx + rx * 0.9} ${cy - ry * 0.55} ${cx} ${cy - ry * 0.78} Q${cx - rx * 0.9} ${cy - ry * 0.55} ${cx - rx - 4} ${cy + 6}Z" fill="#3fa38f" stroke="${K}" stroke-width="2.6" stroke-linejoin="round"/>`;
    if (has('phones')) s += `<path d="M${cx - rx * 0.95} ${cy} Q${cx} ${cy - ry * 1.5} ${cx + rx * 0.95} ${cy}" fill="none" stroke="#3a3f45" stroke-width="6"/><rect x="${cx - rx - 8}" y="${cy - 10}" width="14" height="22" rx="6" fill="#e5484d" stroke="${K}" stroke-width="2.4"/><rect x="${cx + rx - 6}" y="${cy - 10}" width="14" height="22" rx="6" fill="#e5484d" stroke="${K}" stroke-width="2.4"/>`;
    if (has('pin')) s += `<g transform="translate(${R - 34} 146)"><circle r="8" fill="#fff" stroke="${K}" stroke-width="2"/>${RB.map((col, i) => `<rect x="-6" y="${-6 + i * 2}" width="12" height="2" fill="${col}"/>`).join('')}</g>`;
    s += festAcc(c, cx, cy, rx, ry, R);
    if (c.outfit === 'chef') s += `<path d="M${cx - rx * 0.6} ${cy - ry * 0.75} h${rx * 1.2} v-10 q12 -8 4 -22 q-6 -12 -18 -6 q-8 -14 -22 -4 q-14 -10 -22 4 q-12 -6 -18 6 q-8 14 4 22z" fill="#fff" stroke="${K}" stroke-width="2.8"/>`;
    if (c.outfit === 'worker') s += `<path d="M${cx - rx * 0.95} ${cy - ry * 0.35} Q${cx} ${cy - ry * 1.6} ${cx + rx * 0.95} ${cy - ry * 0.35}Z" fill="#ffd400" stroke="${K}" stroke-width="3"/><rect x="${cx - rx - 4}" y="${cy - ry * 0.42}" width="${rx * 2 + 8}" height="8" rx="4" fill="#ffd400" stroke="${K}" stroke-width="2.6"/>`;
    if (c.outfit === 'farmer') {   // งอบไทย: ทรงกว้าง ปีกลาด ยอดมน มีลายสาน
      const y0 = cy - ry * 0.42, w = rx * 1.45, top = cy - ry * 1.12;
      s += `<path d="M${cx - w} ${y0} Q${cx} ${top - 6} ${cx + w} ${y0} Q${cx} ${y0 - 10} ${cx - w} ${y0}Z" fill="#e3c27a" stroke="${K}" stroke-width="3" stroke-linejoin="round"/><path d="M${cx - w * 0.8} ${y0 - 4} Q${cx} ${top} ${cx + w * 0.8} ${y0 - 4}" fill="none" stroke="#b8963e" stroke-width="2" stroke-dasharray="4 3"/><ellipse cx="${cx}" cy="${top + 4}" rx="${rx * 0.38}" ry="7" fill="#d4ae5c" stroke="${K}" stroke-width="2.4"/>`;
    }
    return s;
  }
  function poseSvg(c, B, R, L, line, pad) {
    const p = c.pose, F = B.fur;
    const paw = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r || 0})"><ellipse rx="13" ry="12" fill="${F}" stroke="${line}" stroke-width="2.8"/><ellipse cy="3" rx="4.5" ry="3.5" fill="${pad}"/><circle cx="-6" cy="-5" r="2.2" fill="${pad}"/><circle cy="-7" r="2.2" fill="${pad}"/><circle cx="6" cy="-5" r="2.2" fill="${pad}"/></g>`;
    const arm = d => `<path d="${d}" stroke="${line}" stroke-width="23" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${F}" stroke-width="17" fill="none" stroke-linecap="round"/>`;
    if (p === 'wave') return `<g class="mkc-wave">${arm(`M${R - 22} 160 Q${R + 2} 124 ${R} 96`)}${paw(R, 88, -12)}</g><path d="M${R + 16} 72 q6 -4 8 -12 M${R + 20} 82 q8 0 12 -6" stroke="#9aa3ad" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
    if (p === 'phone') return arm(`M${L + 14} 172 Q${L + 18} 156 ${L + 30} 150`) + `<g transform="translate(${L + 34} 138) rotate(-10)"><rect x="-11" y="-20" width="22" height="38" rx="5" fill="#1d2430" stroke="${K}" stroke-width="2.4"/><rect x="-8" y="-16" width="16" height="28" rx="2" fill="#8ec5ff"/></g>` + paw(L + 32, 154, 0);
    if (p === 'peace') return arm(`M${R - 18} 172 Q${R - 8} 140 ${R - 12} 118`) + `<g transform="translate(${R - 12} 112) rotate(10)"><rect x="-9" y="-30" width="7" height="22" rx="3.5" fill="${F}" stroke="${line}" stroke-width="2.4"/><rect x="2" y="-30" width="7" height="22" rx="3.5" fill="${F}" stroke="${line}" stroke-width="2.4"/></g>` + paw(R - 12, 112, 10);
    if (p === 'cheek') return arm(`M${L + 20} 172 Q${L + 26} 140 ${L + 34} 118`) + paw(L + 36, 112, 20);
    if (p === 'wallet') return arm(`M${L + 16} 172 Q${L + 24} 158 ${L + 40} 152`) + `<g transform="translate(${L + 48} 146) rotate(-8)"><rect x="-16" y="-10" width="32" height="20" rx="4" fill="#7a4a2b" stroke="${K}" stroke-width="2.5"/><path d="M-16 -2h32" stroke="${K}" stroke-width="1.6"/></g>` + paw(L + 40, 152, -10);
    return '';
  }

  /* ═════════════ ✦ ของที่ระลึกจากดารา (คนละไม่เกิน 6 ช่อง: ลายเซ็น · ของประจำตัว · แบบทอง + เทศกาลไม่เกิน 3, ขาจร 1) ═════════════
     ช่องเทศกาลที่ยังไม่ได้ = เว้นว่าง ห้ามใบ้ว่าเทศกาลไหน (เจ้าของสั่ง) · เก็บในเครื่อง LS mkg:star {เลขภาพ: {n ครั้ง, sig ร้าน, own, gold, f:[เทศกาล]}} */
  const STAR_LS = 'mkg:star';
  const starSeen = () => { try { return JSON.parse(localStorage.getItem(STAR_LS) || '{}') || {}; } catch (e) { return {}; } };
  const OWN_NAME = { pick: 'ปิ๊กกีตาร์', string: 'สายเบสเส้นเก่า', stick: 'ไม้กลอง', mic: 'ไมค์จิ๋ว', note: 'โน้ตเพลงเขียนมือ', fan: 'พัดหมอลำ', chop: 'ตะเกียบคู่โปรด', pass: 'บัตรห้องพากย์', script: 'บทหน้าที่ชอบ', pola: 'โพลารอยด์', scarf: 'ผ้าพันคอทีม', card: 'การ์ดรูป' };
  const FEST_ITEM = { cny: 'ซองแดงวันตรุษจีน', valentine: 'การ์ดวาเลนไทน์', songkran: 'พวงมาลัยสงกรานต์', pride: 'ริบบิ้นไพรด์', halloween: 'ฟักทองฮาโลวีน', krathong: 'กระทงจิ๋ว', xmas: 'การ์ดคริสต์มาส', newyear: 'การ์ดอวยพรปีใหม่' };
  const SIG_ON = { mala: 'ใบเสร็จหม่าล่า', mart: 'ถุงมินิมาร์ท', chow: 'ถุงกระดาษโชห่วย', veg: 'ป้ายราคาผัก', tea: 'แก้วชานม', fair: 'ตั๋วงานวัด' };
  function starSign(n, col, w) {   // ลายเซ็นประจำตัว: เส้นเดียวต่อเนื่อง หน้าตาคงที่ต่อคน
    const R = i => { const x = Math.sin((n + 3) * 91.7 + i * 47.3) * 43758.5453; return x - Math.floor(x); }; let x = -17; const y = (4 + R(2) * 6).toFixed(1), d0 = [`M-30 ${(R(1) * 8 - 2).toFixed(1)}C-34 -26 -14 -28 -17 ${y}`, `M-32 -14Q-20 -24 -14 -16T-26 -2Q-10 -6 -14 6T-34 8M-17 ${y}`, `M-22 -22Q-36 -20 -32 -4T-17 ${y}`, `M-34 8L-26 -22 -17 ${y}M-31 -4L-20 -7M-17 ${y}`, `M-30 -20V8M-36 -18Q-12 -26 -16 -10T-30 -6L-17 ${y}`][n % 5]; let d = d0;
    const k = 3 + Math.floor(R(3) * 2); for (let i = 0; i < k; i++) { const st = 36 / k, h = 6 + R(i + 5) * 13; d += `S${(x + st * .9).toFixed(1)} ${(-h).toFixed(1)} ${(x + st).toFixed(1)} ${(3 + R(i + 11) * 4).toFixed(1)}`; x += st; }
    d += `Q${x + 8} ${-4 - R(20) * 8} ${x + 14} -2`; const u = R(21) > .5 ? `M-26 14Q0 ${8 + R(22) * 4} 30 12` : `M-22 13Q6 20 34 6`;
    return `<path d="${d}${u}" fill="none" stroke="${col}" stroke-width="${w || 2.6}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  const svgS = (b, r) => `<svg viewBox="0 0 100 100" aria-hidden="true"><g transform="rotate(${r || 0} 50 50)" stroke-linejoin="round" stroke-linecap="round">${b}</g></svg>`;
  function starItem(c, key, shop) {
    const n = c.folk, k = `stroke="${K}" stroke-width="2.6"`, sg = (x, y, z, col, r) => `<g transform="translate(${x} ${y}) rotate(${r || -6}) scale(${z})">${starSign(n, col || '#2a3a8a')}</g>`, tilt = (n * 7 + key.length * 5) % 11 - 5;
    if (key === 'sig') return svgS((shop === 'tea' ? `<path d="M28 18h44l-6 68H34z" fill="#fbe9cf" ${k}/><path d="M24 12h52v9H24z" fill="#fff" ${k}/>` : shop === 'fair' ? `<path d="M10 28h80v12a9 9 0 0 0 0 18v12H10V58a9 9 0 0 0 0-18z" fill="#ffd9a0" ${k}/>` : shop === 'mart' || shop === 'chow' ? `<path d="M22 26l6-10h44l6 10v62H22z" fill="${shop === 'mart' ? '#f4f8ff' : '#e0bd8a'}" ${k}/><path d="M22 26h56" ${k} fill="none"/>` : shop === 'veg' ? `<path d="M16 24h68v44H16z" fill="#fff7d6" ${k}/><path d="M50 68v24" ${k}/>`
      : `<path d="M24 8h52v78l-6.500 5-6.500-5-6.500 5-6.500-5-6.500 5-6.500-5-6.500 5-6.500-5z" fill="#fffdf6" ${k}/><path d="M33 20h34M33 28h22M61 28h6M33 35h18M61 35h6" stroke="#b9b3a4" stroke-width="2.4"/><path d="M33 80h34" stroke="#b9b3a4" stroke-width="2.4" stroke-dasharray="3 4"/>`) + sg(50, 58, .78), tilt);
    if (key === 'gold') return svgS(`<path d="M10 20h80v60H10z" fill="#2b2430" ${k}/><path d="M15 25h70v50H15z" fill="none" stroke="#e7b93c" stroke-width="2"/><path d="M22 70l6-6M72 36l6-6M24 34l3 3" stroke="#fff3c0" stroke-width="2"/>` + sg(50, 52, 1, '#f3cc55'), tilt);
    if (key.slice(0, 2) === 'f:') {
      const f = key.slice(2), bg = { cny: '#d8342a', valentine: '#ffd3e0', songkran: '#cdeffb', pride: '#fff', halloween: '#3a2566', krathong: '#24345c', xmas: '#1f6a4a', newyear: '#2c2a5a' }[f] || '#fff', dark = /cny|halloween|krathong|xmas|newyear/.test(f);
      const m = { cny: '<circle cx="50" cy="34" r="13" fill="#ffd35c"/><path d="M44 34h12M50 28v12" stroke="#c8242c" stroke-width="3"/>', valentine: '<path d="M50 48C30 34 36 18 50 28 64 18 70 34 50 48z" fill="#e5304a"/>', songkran: [0, 1, 2, 3, 4].map(i => `<circle cx="${32 + i * 9}" cy="${28 + Math.sin(i * .8) * 9}" r="6" fill="${i % 2 ? '#fff' : '#ffc02a'}" stroke="#8a6a1a" stroke-width="1.200"/>`).join('') + '<path d="M50 40v10" stroke="#e5304a" stroke-width="5"/>', pride: RB.map((q, i) => `<path d="M20 ${20 + i * 4.500}h60" stroke="${q}" stroke-width="4.600"/>`).join(''), halloween: '<ellipse cx="50" cy="34" rx="17" ry="13" fill="#ff9a2c"/><path d="M41 32l4-5 4 5zM52 32l4-5 4 5zM41 38q9 7 18 0z" fill="#3a2320"/><path d="M50 21v-5" stroke="#6fae4a" stroke-width="4"/>', krathong: '<path d="M30 40l-4-10 9 4 4-9 6 7 5-10 5 10 6-7 4 9 9-4-4 10z" fill="#3f9a4a"/><path d="M50 26v-10" stroke="#ffe9b0" stroke-width="3"/><circle cx="50" cy="13" r="3.500" fill="#ffb01f"/>', xmas: '<path d="M50 14L36 32h7L32 46h36L57 32h7z" fill="#4fb36a"/><path d="M47 46h6v6h-6z" fill="#8a5a34"/><circle cx="50" cy="14" r="4" fill="#ffd35c"/><circle cx="45" cy="38" r="2.500" fill="#ff6a5a"/><circle cx="56" cy="41" r="2.500" fill="#ffd35c"/>', newyear: Array.from({ length: 12 }, (_, i) => `<path d="M${(50 + 6 * Math.cos(i * .5236)).toFixed(1)} ${(33 + 6 * Math.sin(i * .5236)).toFixed(1)}L${(50 + 17 * Math.cos(i * .5236)).toFixed(1)} ${(33 + 17 * Math.sin(i * .5236)).toFixed(1)}" stroke="${['#ffd35c', '#ff8fb3', '#8fd8ff'][i % 3]}" stroke-width="3"/>`).join('') }[f] || '';
      return svgS(`<path d="M18 8h64v84H18z" fill="${bg}" ${k}/>${m}` + sg(50, 72, .8, dark ? '#fff3c4' : '#2a3a8a'), tilt);
    }
    const o = c.own, A = {   // ของประจำตัว
      pick: `<path d="M50 88C30 70 12 42 22 24 32 10 68 10 78 24 88 42 70 70 50 88z" fill="#d8342a" ${k}/><path d="M30 26q8-8 20-8" stroke="#ff9a8a" stroke-width="4" fill="none"/>` + sg(50, 44, .72, '#fff'),
      string: `<circle cx="50" cy="46" r="32" fill="none" stroke="${K}" stroke-width="9"/><circle cx="50" cy="46" r="32" fill="none" stroke="#c9ced8" stroke-width="4"/><circle cx="50" cy="46" r="25" fill="none" stroke="${K}" stroke-width="6"/><circle cx="50" cy="46" r="25" fill="none" stroke="#e6d3a0" stroke-width="2.600"/><path d="M76 66l12 18" stroke="${K}" stroke-width="6"/><path d="M76 66l12 18" stroke="#c9ced8" stroke-width="2.600"/><path d="M16 66h50v24H16z" fill="#fffaf0" ${k}/>` + sg(41, 77, .6),
      stick: `<path d="M20 86L74 20" stroke="${K}" stroke-width="13"/><path d="M20 86L74 20" stroke="#e8c48a" stroke-width="8"/><ellipse cx="78" cy="15" rx="7" ry="9" transform="rotate(40 78 15)" fill="#e8c48a" ${k}/><path d="M34 90L88 40" stroke="${K}" stroke-width="13"/><path d="M34 90L88 40" stroke="#f0d4a0" stroke-width="8"/>` + sg(56, 64, .62, '#2a3a8a', -46),
      mic: `<path d="M42 44h16l-4 44h-8z" fill="#3a3f4c" ${k}/><circle cx="50" cy="30" r="18" fill="#c9ced8" ${k}/><path d="M36 24q14 8 28 0M34 34q16 8 32 0" stroke="#8a90a0" stroke-width="2" fill="none"/>` + sg(50, 66, .5, '#ffe9a8', -90),
      fan: `<path d="M50 88L10 38Q50 0 90 38z" fill="#ffd35c" ${k}/><path d="M50 88L28 24M50 88L50 18M50 88L72 24" stroke="#c98a1c" stroke-width="2.400"/>` + sg(50, 42, .78),
      chop: `<path d="M36 90L30 10M56 90L62 10" stroke="${K}" stroke-width="9"/><path d="M36 90L30 10M56 90L62 10" stroke="#c9813a" stroke-width="5"/><path d="M22 44h52v20H22z" fill="#fffaf0" ${k}/>` + sg(48, 55, .6),
      pass: `<path d="M34 2L50 22 66 2" fill="none" stroke="#d8342a" stroke-width="6"/><path d="M22 22h56v68H22z" fill="#fff" ${k}/><path d="M22 22h56v16H22z" fill="#2f6fd0" ${k}/>` + sg(50, 66, .78),
      scarf: `<path d="M30 8h22v66H30z" fill="#24345c" ${k}/><path d="M50 8h22v52H50z" fill="#c8e62e" ${k}/><path d="M32 78v10M38 78v10M44 78v10M50 78v8M54 64v10M60 64v10M66 64v10" ${k}/>` + sg(41, 42, .6, '#fff', -84) };
    if (A[o]) return svgS(A[o], tilt);
    if (o === 'pola' || o === 'card') return svgS(`<path d="M20 8h60v84H20z" fill="${o === 'card' ? '#f1e3ff' : '#fff'}" ${k}/><svg x="26" y="14" width="48" height="50" viewBox="48 70 144 150"><rect x="0" y="0" width="240" height="325" fill="#bfe0f0"/><image href="${folkSrc(c, 'b')}" x="-720" width="960" height="325" preserveAspectRatio="none"/></svg><path d="M26 14h48v50H26z" fill="none" stroke="${K}" stroke-width="1.800"/>` + sg(50, 78, .7), tilt);
    return svgS(`<path d="M20 6h60v88H20z" fill="#fffdf6" ${k}/>` + (o === 'note' ? [0, 1, 2].map(i => `<path d="M28 ${22 + i * 14}h44M28 ${26 + i * 14}h44" stroke="#b9b3a4" stroke-width="1.400"/><circle cx="${36 + i * 9}" cy="${26 + i * 14}" r="3.200" fill="${K}"/><path d="M${39 + i * 9} ${26 + i * 14}v-10" stroke="${K}" stroke-width="1.800"/>`).join('') : '<path d="M30 18h40M30 28h32M30 38h38M30 48h26" stroke="#b9b3a4" stroke-width="3"/><path d="M29 38h41" stroke="#ffe14a" stroke-width="8" opacity=".6"/>') + sg(52, 74, .78), tilt);
  }
  const starItemName = (c, key, shop) => key === 'sig' ? 'ลายเซ็นบน' + (SIG_ON[shop] || 'ใบเสร็จ') : key === 'gold' ? 'ลายเซ็นทอง' : key.slice(0, 2) === 'f:' ? FEST_ITEM[key.slice(2)] : OWN_NAME[c.own] || 'ของประจำตัว';
  /* ทอนให้ดาราถูก = ได้ครั้งละ 1 ชิ้น ไม่ซ้ำ · คืน null = ครบแล้ว/ยังไม่ถึงคิว */
  function starGive(c, shop, fest) {
    const M = starSeen(), o = M[c.folk] = Object.assign({ n: 0, f: [] }, M[c.folk]); o.n++; if (!Array.isArray(o.f)) o.f = [];
    const max = STARS.some(r => r[0] === c.folk && r[5]) ? 3 : 1; let key = null;
    if (FEST_BIG.indexOf(fest) > -1 && o.f.length < max && o.f.indexOf(fest) < 0 && Math.random() < (fest === 'pride' ? .3 : .6)) { key = 'f:' + fest; o.f.push(fest); }
    else if (c.wander && !o.gold) { key = 'gold'; o.gold = 1; }
    else if (!o.sig) { key = 'sig'; o.sig = shop; }
    else if (!o.own) { key = 'own'; o.own = 1; }
    else if (!o.gold && o.n >= 10) { key = 'gold'; o.gold = 1; }
    try { localStorage.setItem(STAR_LS, JSON.stringify(M)); } catch (e) {}
    return key;
  }
  /* 🧑‍🍳 เจ้าของร้าน/ลูกจ้าง (i = 0 เจ้าของ 1 ลูกจ้าง) */
  function boss(shop, i, mood) { const B2 = FOLK_BOSS[/^(mala|mart|chow|veg|tea)$/.test(shop) ? shop : 'fair'], r = !folkDead && B2 && FOLK.find(x => x[0] === B2[i || 0]); if (!r) return ''; const c = folkOf(r); folkLoad(c); return folkBust(c, mood); }
  /* สมุดลูกค้าประจำ แยกตามร้าน (seen = {ชื่อ: ครั้ง}) · ยังไม่เจอ = เงาดำ */
  function regBook(seen) {
    const ks = Object.keys(FOLK_ON), nm = k => k === 'fair' ? 'งานวัด' : shops[k].name;
    return `<div class="mks-book reg"><div class="mks-h"><b>★ ลูกค้าประจำ</b><span>เจอแล้ว ${REGULARS.filter(x => seen[x.n]).length} จาก ${REGULARS.length} คน</span></div>` + ks.map(k => { const L = REGULARS.filter(x => x.shop === k), h = L.filter(x => seen[x.n]).length; return `<div class="mks-pg"><div class="mks-sh"><b>${nm(k)}</b><span class="${h === L.length ? 'full' : ''}">${h === L.length ? 'ครบแล้ว ✓' : h + '/' + L.length}</span></div><div class="mks-rg">${L.map(x => { const n = seen[x.n] || 0; return `<div class="${n ? '' : 'un'}"><span class="ph">${folkBust(x, n ? 'happy' : '')}</span>${n ? `<b>${x.n}</b><small>${x.role}<br>มา ${n} ครั้ง</small>` : ''}</div>`; }).join('')}</div></div>`; }).join('') + '</div>';
  }
  /* หน้าพิเศษ: คนที่เจอแล้ว = รูปกับ 6 ช่อง · ยังไม่เจอ = เงาดำ ไม่บอกชื่อ */
  function starBook() {
    const M = starSeen(), L = STARS.filter(r => M[r[0]] || (r[5] && Object.keys(FOLK_ON).some(k => FOLK_ON[k] === r[5])) || !r[5]), met = L.filter(r => M[r[0]]).sort((a, b) => M[b[0]].n - M[a[0]].n), un = L.filter(r => !M[r[0]]);
    const slot = (c, key, shop) => key ? `<div class="sl"><i class="tp"></i>${starItem(c, key, shop)}<small>${starItemName(c, key, shop)}</small></div>` : '<div class="sl no"></div>';
    return `<div class="mks-book"><div class="mks-h"><b>✦ ดาราที่แวะมา</b><span>เจอแล้ว ${met.length} จาก ${L.length} คน</span></div>`
      + met.map(r => { const c = starOf(r), o = M[r[0]], f = o.f || [], max = r[5] ? 3 : 1; return `<div class="mks-pg"><div class="mks-who"><span class="ph">${folkBust(c, 'happy')}</span><div><b>${r[3]}</b><small>${r[4]}</small><small>เจอ ${o.n} ครั้ง</small></div></div><div class="mks-gr">${slot(c, o.sig && 'sig', o.sig)}${slot(c, o.own && 'own')}${slot(c, o.gold && 'gold')}${Array.from({ length: max }, (_, i) => slot(c, f[i] && 'f:' + f[i])).join('')}</div></div>`; }).join('')
      + (un.length ? `<p class="mks-un-t">ยังไม่เจออีก ${un.length} คน</p><div class="mks-un">${un.slice(0, 12).map(r => `<span>${folkBust(starOf(r), '')}</span>`).join('')}</div>` : '') + '</div>';
  }

  /* ═════════════ 💬 คำพูด + ความคิด ═════════════ */
  const LINES = {
    reg: ['มาอีกแล้ว{p}', 'ร้านประจำเลย{p}', 'วันนี้ก็มาอุดหนุน{p}', 'จำกันได้ไหม{p}', 'เหมือนเดิม{p}'],
    hi: ['คิดเงินด้วย{p}', 'เอาแค่นี้{p}', 'รับตามนี้{p}', 'วันนี้คนเยอะจัง คิดเงินเลย{p}', 'สวัสดี{p}', 'ขอถุงด้วย{p}', 'ไม่เอาถุง{p} ช่วยลดโลกร้อน', 'คิดตังค์หน่อย{p}'],
    mala: ['เผ็ดน้อยหน่อย{p}', 'นับไม้ดีๆ {p}', 'ขอน้ำจิ้มเยอะๆ{p}'],
    mart: ['อุ่นข้าวกล่องด้วย{p}', 'มีแสตมป์ไหม{p}', 'สะสมแต้มด้วย{p}'],
    chow: ['เจ้าของไม่อยู่เหรอ{p}', 'แถมลูกอมได้ไหม{p}', 'ขอติดไว้ก่อนได้ไหม{p} ล้อเล่น'],
    veg: ['แถมพริกหน่อยได้ไหม{p}', 'ผักสดดีจัง{p}', 'ลดหน่อยได้ไหม{p} ล้อเล่น'],
    tea: ['หวานน้อย{p}', 'ขอไข่มุกเยอะๆ{p}', 'น้ำแข็งน้อย{p}'],
    fair: ['สนุกจังเลย{p}', 'งานปีนี้คนเยอะมาก{p}', 'ขอลุ้นหน่อย{p}'],
    ok: ['ขอบคุณ{p}', 'ครบเป๊ะเลย{p}', 'ไวมาก!', 'แล้วเจอกัน{p}', 'บริการดีจัง{p}', 'ขอบใจ{p}'],
    tip: ['ทอนเหรียญน้อย กระเป๋าเบาเลย{p}', 'ทอนสวยมาก{p}'],
    short: ['เอ๊ะ ยังไม่ครบ{p}', 'ขาดไปนิดนึง{p}', 'นับใหม่อีกทีได้ไหม{p}'],
    wait: ['รีบหน่อย{p}', 'นานจัง{p}', 'คิดอยู่เหรอ{p}'],
    late: ['รอนานแล้ว{p}!', 'เดี๋ยวรถติด{p}', 'ฮึ่ม…']
  };
  const THINK = ['เงียบไว้… ได้ชานมฟรีแก้วนึง 555', 'แคชเชียร์ใจดีจัง หรือว่าตาฝาด', 'รีบเดินออกเลยดีกว่า', 'วันนี้ดวงดีจริงๆ ยิ้มไว้ก่อน', 'ถือว่าเป็นทิปขากลับละกัน', 'ทำหน้านิ่งไว้… นิ่งไว้…', 'โอ้โห ได้กำไรตั้งแต่เช้า', 'เดี๋ยวคืนก็ได้… พรุ่งนี้… มั้ง'];
  const QEND = { 'ค่ะ': 'คะ', 'ค่า': 'คะ', 'นะคะ': 'คะ', 'นะ': '', 'จ้ะ': 'จ๊ะ', 'จ้า': 'จ๊ะ' };
  /* ⭐ ลูกค้าประจำ 8 ตัว (หน้าตาตายตัว · ชอบร้านหนึ่งเป็นพิเศษ) · ชื่อเล่นไม่ผูกเพศ */
  const REGULARS = [
    { n: 'ข้าวปั้น', breed: 'manee', body: 'fat', outfit: 'student', acc: ['bow'], pose: 'wave', voice: 'จ้า', shop: 'mart' },
    { n: 'มะม่วง', breed: 'orange', body: 'mid', outfit: 'rider', acc: ['cap'], pose: 'phone', voice: 'ครับ', shop: 'mala' },
    { n: 'ทองหยิบ', breed: 'siam', body: 'thin', outfit: 'office', acc: ['glasses'], pose: 'wallet', voice: 'ค่ะ', shop: 'tea' },
    { n: 'โอวัลติน', breed: 'brit', body: 'fat', outfit: 'sweater', acc: ['beanie'], pose: 'none', voice: 'คร้าบ', shop: 'chow' },
    { n: 'บัวลอย', breed: 'persian', body: 'mid', outfit: 'apron', acc: ['flower', 'blush'], pose: 'cheek', voice: 'นะคะ', shop: 'veg' },
    { n: 'ถั่วแดง', breed: 'bengal', body: 'thin', outfit: 'jersey', acc: ['phones'], pose: 'peace', voice: 'จ้ะ', shop: 'fair' },
    { n: 'ส้มโอ', breed: 'calico', body: 'mid', outfit: 'farmer', acc: [], pose: 'none', voice: 'จ้า', shop: 'veg' },
    { n: 'ขนมครก', breed: 'black', body: 'mid', outfit: 'chef', acc: ['elder'], pose: 'wave', voice: 'นะ', shop: 'mala' }
  ].map((x, i) => Object.assign({ id: 700 + i, reg: x.n }, x));
  FOLK_REG().forEach(x => { for (let i = REGULARS.length - 1; i >= 0; i--) if (!REGULARS[i].folk && REGULARS[i].shop === x.shop) REGULARS.splice(i, 1); });
  REGULARS.unshift.apply(REGULARS, FOLK_REG());   // ร้านที่ทำแล้ว ลูกค้าประจำ = ตัวละครของเรา
  function say(c, kind, shop) {
    const st = c && c.fake != null ? (kind === 'ok' || kind === 'tip' ? [FAKE_WHY[c.fake]] : kind === 'hi' || kind === 'reg' ? STAR_SAY.wander : null) : c && c.star && (kind === 'hi' || kind === 'reg' ? STAR_SAY[c.wander ? 'wander' : 'home'] : STAR_SAY[kind === 'tip' ? 'ok' : kind]);
    const pool = st || (kind === 'hi' && LINES[shop] && Math.random() < 0.5 ? LINES[shop] : LINES[kind]) || LINES.hi;
    const s = pick(pool); let p = (c && c.voice) || 'จ้า';
    const p2 = QEND[p] != null ? QEND[p] : p;
    if (/(ไหม|เหรอ|นะ)\{p\}/.test(s)) p = p2;   // คำถามลงท้าย "คะ" ไม่ใช่ "ค่ะ"
    return s.replace('{p}', p).replace('{p2}', p2).replace(/\s+/g, ' ').trim();
  }
  const think = () => pick(THINK);

  /* ═════════════ 🏪 สินค้าทุกร้าน (ราคาจริงปี 2569 · ต้องตรงกับหลังบ้าน Gacha.gs) ═════════════ */
  const shops = {
    mala: { name: 'หม่าล่าเสียบไม้', it: [['enoki', 'เห็ดเข็มทอง', 10, '', 'g', 15], ['cabbage', 'ผักกาด', 10, '', 'g', 15], ['fishcake', 'เต้าหู้ปลา', 10, '', 'g', 15], ['ball', 'ลูกชิ้นปลา', 10, '', 'g', 15], ['morning', 'ผักบุ้ง', 10, '', 'g', 10], ['tofu', 'เต้าหู้', 10, '', 'g', 10], ['babycorn', 'ข้าวโพดอ่อน', 10, '', 'g', 10], ['porkball', 'ลูกชิ้นหมู', 10, '', 'g', 15], ['sausage', 'ไส้กรอกชีส', 15, '', 'r', 10], ['pork', 'หมูสามชั้น', 15, '', 'r', 10], ['bacon', 'เบคอนพันเห็ด', 15, '', 'r', 10], ['crab', 'ปูอัด', 15, '', 'r', 10], ['cheeseball', 'ชีสบอล', 15, '', 'r', 10], ['chix', 'อกไก่', 15, '', 'r', 10], ['shrimp', 'กุ้ง', 20, '', 'y', 6], ['beef', 'เนื้อวัว', 20, '', 'y', 6], ['squid', 'ปลาหมึก', 20, '', 'y', 6], ['lamb', 'เนื้อแกะ', 20, '', 'y', 6], ['glass', 'วุ้นเส้น', 10, '', '', 2], ['rice', 'ข้าวสวย', 10, '', '', 3], ['water', 'น้ำเปล่า', 7, 'ขวดละ', '', 3], ['can:#e53935:SODA', 'น้ำอัดลม', 18, 'กระป๋องละ', '', 3], ['cup:#e5484d:soda', 'น้ำแดงโซดา', 20, 'แก้วละ', '', 3], ['cup:#e8762b:', 'ชาไทย', 25, 'แก้วละ', '', 3]] },
    mart: { name: 'มินิมาร์ท', it: [['water', 'น้ำดื่ม', 7, '', '', 6], ['milk', 'นมกล่อง', 12.5, '', '', 6], ['cupnoodle', 'บะหมี่คัพ', 15, '', '', 4], ['can:#7a4a2b:COFFEE', 'กาแฟกระป๋อง', 15, '', '', 4], ['can:#e53935:SODA', 'น้ำอัดลม', 17, '', '', 4], ['choco', 'ช็อกโกแลต', 20, '', '', 3], ['icecream', 'ไอศกรีมแท่ง', 20, '', '', 3], ['bottle:#a8d672:#2e7d32:ชาเขียว', 'ชาเขียวขวด', 20, '', '', 3], ['chips', 'มันฝรั่งทอด', 20, '', '', 4], ['hotdog', 'ไส้กรอก', 25, '', '', 3], ['onigiri', 'ข้าวปั้น', 22.5, '', '', 3], ['sandwich', 'แซนด์วิช', 29, '', '', 3], ['bag:#fff3d6:ขนมปัง', 'ขนมปังแผ่น', 29, '', '', 2], ['brush', 'แปรงสีฟัน', 35, '', '', 2], ['bento', 'ข้าวกล่อง', 45, '', '', 3], ['tube', 'ยาสีฟัน', 42.5, '', '', 2], ['tissue', 'ทิชชู่ 6 ม้วน', 89, '', '', 1], ['shampoo', 'แชมพู', 129, '', '', 1]] },
    chow: { name: 'โชห่วย', it: [['candy', 'ลูกอม', 1, 'เม็ดละ', '', 10], ['match', 'ไม้ขีด', 1, 'กลักละ', '', 2], ['egg', 'ไข่ไก่', 5, 'ฟองละ', '', 10], ['candle', 'เทียน', 5, 'เล่มละ', '', 4], ['noodlepack', 'บะหมี่ซอง', 7, 'ซองละ', '', 10], ['msg', 'ผงชูรส', 10, 'ซองละ', '', 2], ['soap', 'สบู่', 15, 'ก้อนละ', '', 3], ['balm', 'ยาหม่อง', 15, 'ตลับละ', '', 2], ['water', 'น้ำดื่ม', 5, 'ขวดละ', '', 6], ['bottle:#e0b23a:#2e7d32:เก๊กฮวย', 'น้ำเก๊กฮวย', 10, 'ขวดละ', '', 4], ['ice', 'น้ำแข็ง', 10, 'ถุงละ', '', 2], ['can:#e53935:SODA', 'น้ำอัดลม', 15, 'กระป๋องละ', '', 4], ['tin', 'ปลากระป๋อง', 20, 'กระป๋องละ', '', 6], ['bottle:#7a3b12:#c0392b:น้ำปลา', 'น้ำปลาขวดเล็ก', 20, 'ขวดละ', '', 2], ['bottle:#2a1a10:#2f7d4f:ซีอิ๊ว', 'ซีอิ๊ว', 25, 'ขวดละ', '', 2], ['bag:#ffffff:น้ำตาล', 'น้ำตาลทราย 1 กก.', 25, 'ถุงละ', '', 2], ['bag:#f4ecd8:ข้าวหอม', 'ข้าวหอมมะลิ 1 กก.', 45, 'ถุงละ', '', 3], ['oil', 'น้ำมันปาล์ม', 51, 'ขวดละ', '', 2]] },
    veg: { name: 'ตลาดแผงผักสด', it: [['bunch:#6bbf4e:#e8f5d8:scallion', 'ต้นหอม', 10, 'กำละ', '', 2], ['bunch:#4f9a3a:#4f9a3a:coriander', 'ผักชี', 10, 'กำละ', '', 2], ['bunch:#3f8f32:#bfe3a0:morning', 'ผักบุ้ง', 10, 'กำละ', '', 3], ['bunch:#2f7d32:#7fbf5a:kale', 'คะน้า', 10, 'กำละ', '', 3], ['beans', 'ถั่วฝักยาว', 10, 'กำละ', '', 3], ['bunch:#3f8f32:#8a3a7a:basil', 'โหระพา', 10, 'กำละ', '', 2], ['vbag:#8fcf5a:eggplant', 'มะเขือเปราะ', 20, 'ถุงละ', '', 2], ['lime', 'มะนาว', 4, 'ลูกละ', '', 10], ['corn', 'ข้าวโพด', 10, 'ฝักละ', '', 5], ['vbag:#e5302a:chili', 'พริกขี้หนู', 10, 'ถุงละ', '', 2], ['vbag:#5aa83c:cucumber', 'แตงกวา', 20, 'ถุงละ', '', 2], ['vbag:#e5484d:tomato', 'มะเขือเทศ', 20, 'ถุงละ', '', 2], ['vbag:#a8325a:shallot', 'หอมแดง', 20, 'ถุงละ', '', 2], ['cabbagehead', 'กะหล่ำปลี', 25, 'หัวละ', '', 2], ['vbag:#f1ead8:garlic', 'กระเทียม', 25, 'ถุงละ', '', 2], ['vbag:#e3c27a:ginger', 'ขิง', 20, 'ถุงละ', '', 2], ['banana', 'กล้วยน้ำว้า', 40, 'หวีละ', '', 2], ['melon', 'แตงโม', 69, 'ลูกละ', '', 1]] },
    tea: { name: 'ชานมไข่มุก', it: [['cup:#f6e04a:lemon', 'ชามะนาว', 25, 'แก้วละ', '', 3], ['cup:#5a2a10:', 'ชาดำเย็น', 25, 'แก้วละ', '', 3], ['cup:#e8762b:', 'ชาไทย', 30, 'แก้วละ', '', 3], ['cup:#f3efe6:', 'นมสดเย็น', 30, 'แก้วละ', '', 3], ['cup:#8a5a3a:', 'กาแฟเย็น', 35, 'แก้วละ', '', 3], ['cup:#9fcf6a:', 'ชาเขียว', 30, 'แก้วละ', '', 3], ['cup:#ff9fbf:', 'นมชมพู', 30, 'แก้วละ', '', 3], ['cup:#c8a07a:', 'ชานมไต้หวัน', 35, 'แก้วละ', '', 3], ['cup:#6b3e26:', 'โกโก้', 35, 'แก้วละ', '', 3], ['cup:#d9b48a:brown', 'บราวน์ชูการ์', 40, 'แก้วละ', '', 3], ['cup:#ff5c7a:soda', 'สตรอว์เบอร์รีโซดา', 40, 'แก้วละ', '', 3], ['cup:#7fb04a:foam', 'มัทฉะลาเต้', 55, 'แก้วละ', '', 2], ['top:pearl', 'ไข่มุก', 5, '+', '', 3], ['top:konjac', 'บุก', 10, '+', '', 3], ['top:jelly', 'เยลลี่', 10, '+', '', 3], ['top:pudding', 'พุดดิ้ง', 10, '+', '', 3], ['top:whip', 'วิปครีม', 10, '+', '', 3], ['top:cheese', 'ชีสโฟม', 15, '+', '', 3]] }
  };
  const FAIR_BASE = { k: 'fair', name: 'ซุ้มงานวัด', it: [['ballstick', 'ลูกชิ้นปิ้ง', 10, 'ไม้ละ', '', 10], ['tokyo', 'ขนมโตเกียว', 10, 'ชิ้นละ', '', 6], ['drinkbag:#ff5c7a', 'น้ำหวาน', 15, 'ถุงละ', '', 3], ['chicken', 'ไก่ทอด', 20, 'ไม้ละ', '', 4], ['sausagestick', 'ไส้กรอกทอด', 20, 'ไม้ละ', '', 4], ['cotton:#ff9fd0', 'สายไหม', 20, 'ถุงละ', '', 2], ['icecream', 'ไอติมหลอด', 10, 'แท่งละ', '', 3], ['squidgrill', 'ปลาหมึกย่าง', 50, 'ไม้ละ', '', 2], ['quail', 'ไข่นกกระทา', 20, 'ถาดละ', '', 2], ['balloon:#3b8bff', 'ลูกโป่ง', 40, 'ลูกละ', '', 2], ['popcorn', 'ข้าวโพดคั่ว', 30, 'ถุงละ', '', 2]] };
  const FAIR = [
    { k: 'newyear', from: '12-28', to: '01-03', name: 'ซุ้มปีใหม่', it: [['hamper', 'กระเช้าปีใหม่', 499, 'ชุดละ', '', 1], ['sparkler', 'ไฟเย็น', 20, 'แพ็กละ', '', 3], ['calendar', 'ปฏิทิน', 59, 'เล่มละ', '', 2], ['orange', 'ส้ม', 60, 'กิโลละ', '', 3], ['balloon:#f2c230', 'ลูกโป่ง', 40, 'ลูกละ', '', 2], ['squidgrill', 'ปลาหมึกย่าง', 50, 'ไม้ละ', '', 2]] },
    { k: 'kids', from: '01-08', to: '01-11', name: 'ซุ้มวันเด็ก', it: [['balloon:#ff5c8a', 'ลูกโป่ง', 40, 'ลูกละ', '', 2], ['bubble', 'เป่าฟอง', 20, 'ขวดละ', '', 2], ['icecream', 'ไอศกรีม', 15, 'แท่งละ', '', 3], ['toy', 'ของเล่น', 39, 'ชิ้นละ', '', 2], ['lolli', 'อมยิ้ม', 10, 'อันละ', '', 4], ['squidgrill', 'ปลาหมึกย่าง', 50, 'ไม้ละ', '', 2]] },
    { k: 'cny', lunar: 'cny', name: 'ซุ้มตรุษจีน', it: [['orange', 'ส้ม', 60, 'กิโลละ', '', 3], ['angpao', 'ซองอั่งเปา', 20, 'แพ็กละ', '', 3], ['lantern', 'โคมแดง', 59, 'ใบละ', '', 2], ['kheng', 'ขนมเข่ง', 20, 'ชิ้นละ', '', 5], ['squidgrill', 'ปลาหมึกย่าง', 50, 'ไม้ละ', '', 2]] },
    { k: 'valentine', from: '02-10', to: '02-15', name: 'ซุ้มวาเลนไทน์', it: [['rose', 'กุหลาบ', 50, 'ดอกละ', '', 3], ['chocobox', 'ช็อกโกแลต', 59, 'กล่องละ', '', 2], ['card:#ff5c8a', 'การ์ด', 25, 'ใบละ', '', 2], ['teddy', 'ตุ๊กตาหมี', 199, 'ตัวละ', '', 1], ['squidgrill', 'ปลาหมึกย่าง', 50, 'ไม้ละ', '', 2]] },
    { k: 'water', from: '04-10', to: '04-17', name: 'ซุ้มสงกรานต์', it: [['gun', 'ปืนฉีดน้ำ', 99, 'กระบอกละ', '', 2], ['powder', 'ดินสอพอง', 10, 'ถุงละ', '', 3], ['bowl', 'ขันน้ำ', 39, 'ใบละ', '', 2], ['pouch', 'ซองกันน้ำ', 29, 'ซองละ', '', 3], ['garland:#f2c230', 'พวงมาลัย', 20, 'พวงละ', '', 3], ['shirt:#2bb3a3', 'เสื้อลายดอก', 150, 'ตัวละ', '', 2], ['squidgrill', 'ปลาหมึกย่าง', 50, 'ไม้ละ', '', 2]] },
    { k: 'pride', from: '06-01', to: '06-30', name: 'ซุ้มเดือนไพรด์', it: [['flag:rainbow', 'ธงสีรุ้ง', 39, 'ผืนละ', '', 3], ['fan', 'พัดสีรุ้ง', 59, 'อันละ', '', 2], ['pin', 'เข็มกลัดสีรุ้ง', 29, 'อันละ', '', 3], ['ribbon', 'ริบบิ้นสีรุ้ง', 20, 'เส้นละ', '', 3], ['cotton:rainbow', 'สายไหมสีรุ้ง', 25, 'ถุงละ', '', 2], ['cupcake', 'คัพเค้กสีรุ้ง', 35, 'ชิ้นละ', '', 3], ['squidgrill', 'ปลาหมึกย่าง', 50, 'ไม้ละ', '', 2]] },
    { k: 'mother', from: '08-09', to: '08-12', name: 'ซุ้มวันแม่', it: [['garland:#ffffff', 'พวงมาลัยมะลิ', 40, 'พวงละ', '', 2], ['jasmine', 'ดอกมะลิ', 20, 'ถุงละ', '', 2], ['card:#5aa9ff', 'การ์ดวันแม่', 25, 'ใบละ', '', 2], ['gift:#5aa9ff', 'ของขวัญ', 149, 'ชิ้นละ', '', 1], ['squidgrill', 'ปลาหมึกย่าง', 50, 'ไม้ละ', '', 2]] },
    { k: 'halloween', from: '10-25', to: '10-31', name: 'ซุ้มฮาโลวีน', it: [['pumpkin', 'ฟักทอง', 59, 'ลูกละ', '', 2], ['mask', 'หน้ากาก', 49, 'อันละ', '', 2], ['lolli', 'ขนม', 10, 'ชิ้นละ', '', 6], ['broom', 'ไม้กวาดแม่มด', 79, 'อันละ', '', 1], ['squidgrill', 'ปลาหมึกย่าง', 50, 'ไม้ละ', '', 2]] },
    { k: 'loy', lunar: 'loy', name: 'ซุ้มลอยกระทง', it: [['krathong', 'กระทงใบตอง', 59, 'ใบละ', '', 3], ['krathongbread', 'กระทงขนมปัง', 30, 'ใบละ', '', 3], ['incense', 'ธูปเทียน', 10, 'ชุดละ', '', 3], ['sparkler', 'ไฟเย็น', 20, 'แพ็กละ', '', 2], ['squidgrill', 'ปลาหมึกย่าง', 50, 'ไม้ละ', '', 2]] },
    { k: 'father', from: '12-03', to: '12-06', name: 'ซุ้มวันพ่อ', it: [['canna', 'ดอกพุทธรักษา', 20, 'ดอกละ', '', 3], ['flag:yellow', 'ธงสีเหลือง', 20, 'ผืนละ', '', 3], ['card:#f2c230', 'การ์ดวันพ่อ', 25, 'ใบละ', '', 2], ['shirt:#f2c230', 'เสื้อเหลือง', 199, 'ตัวละ', '', 1], ['squidgrill', 'ปลาหมึกย่าง', 50, 'ไม้ละ', '', 2]] },
    { k: 'xmas', from: '12-15', to: '12-27', name: 'ซุ้มคริสต์มาส', it: [['tree', 'ต้นคริสต์มาสต้นเล็ก', 159, 'ต้นละ', '', 1], ['santahat', 'หมวกซานตา', 49, 'ใบละ', '', 3], ['cookie', 'คุกกี้ขิง', 25, 'ชิ้นละ', '', 4], ['bell', 'กระดิ่ง', 35, 'อันละ', '', 2]] }
  ];
  /* จันทรคติ (เหมือน mkcat.js lunar) · ตรุษจีน = เดือนดับแรกตั้งแต่ 21 ม.ค. (−2..+3 วัน) · ลอยกระทง = เพ็ญแรกของ พ.ย. (−2..+1 วัน) */
  const SYN = 29.530588853, NM0 = Date.UTC(2000, 0, 6, 18, 14) / 864e5;
  function lunarDay(y, m0, d, phase, tz) { const from = Date.UTC(y, m0, d) - tz * 36e5, k = Math.ceil((from / 864e5 - NM0) / SYN - phase); const t = new Date((NM0 + (k + phase) * SYN) * 864e5 + tz * 36e5); return Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate()); }
  function lunarFest(ymd) {
    const a = ymd.split('-').map(Number), t = Date.UTC(a[0], a[1] - 1, a[2]), dd = x => Math.round((t - x) / 864e5);
    const c = dd(lunarDay(a[0], 0, 21, 0, 8)); if (c >= -2 && c <= 3) return 'cny';
    const l = dd(lunarDay(a[0], 10, 1, 0.5, 7)); if (l >= -2 && l <= 1) return 'loy';
    return '';
  }
  const ymdNow = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  function fairOf(ymd) {
    ymd = ymd || ymdNow(); if (ymd.length === 5) ymd = '2026-' + ymd;
    const lf = lunarFest(ymd); if (lf) return FAIR.find(x => x.lunar === lf);
    const md = ymd.slice(5);
    return FAIR.find(x => x.from && (x.from <= x.to ? md >= x.from && md <= x.to : md >= x.from || md <= x.to)) || FAIR_BASE;
  }
  const POS = { mart: 1 };   // ร้านที่มีจอบอกยอด (ร้านอื่นดูป้ายแล้วบวกเอง)
  function shopDef(k, ymd) { if (k === 'fair') { const f = fairOf(ymd); return { k: 'fair', name: f.name, it: f.it, fair: f.k, special: true, pos: false }; } const S = shops[k] || shops.mart; return { k: k, name: S.name, it: S.it, pos: !!POS[k] }; }

  /* ═════════════ 🛍 วาดสินค้า (viewBox 0 0 48 48 · ลายเส้นเดียวกับแมว) ═════════════ */
  const st = w => `stroke="${K}" stroke-width="${w || 2.2}" stroke-linejoin="round" stroke-linecap="round"`;
  const lbl = (x, y, t, col, fs) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Anuphan,sans-serif" font-weight="800" font-size="${fs || 6}" fill="${col || K}">${esc(t)}</text>`;
  const RB = ['#e5484d', '#ff9a3c', '#f2c230', '#3fae5a', '#3b6fd1', '#8b55c9'];
  const ICON = {
    cup: (c, t, lid) => `<path d="M13 14.5 L16.6 42.6 Q24 44.6 31.4 42.6 L35 14.5Z" fill="${c}" ${st()}/>${t === 'brown' ? '<path d="M15 18 q4 6 2 12 M33 18 q-4 6 -2 12" stroke="#6b3e26" stroke-width="2.4" fill="none"/><g fill="#2b1a10"><circle cx="19" cy="38" r="2.2"/><circle cx="24" cy="39" r="2.2"/><circle cx="29" cy="38" r="2.2"/></g>' : ''}${t === 'soda' ? '<circle cx="22" cy="28" r="1.4" fill="#fff"/><circle cx="27" cy="22" r="1.2" fill="#fff"/><circle cx="26" cy="33" r="1.1" fill="#fff"/>' : ''}${t === 'lemon' ? '<circle cx="28" cy="22" r="4" fill="#fff6b0" stroke="#d4b500" stroke-width="1.2"/><path d="M28 18v8M24 22h8" stroke="#d4b500" stroke-width=".8"/>' : ''}${t === 'foam' ? '<path d="M14.5 17 H33.5 L33 21 H15Z" fill="#fff8e6"/>' : ''}<path d="M16 19 L18.4 40" stroke="#fff" stroke-width="2" opacity=".4"/>${lid === 'dome' ? `<path d="M12.4 14.5 Q12.6 3.6 24 3.6 Q35.4 3.6 35.6 14.5Z" fill="rgba(255,255,255,.4)" ${st(1.6)}/><path d="M15.6 12 Q16.4 6.4 21 5.6" stroke="#fff" stroke-width="1.6" fill="none" opacity=".8"/>` : ''}<path d="M11.6 14.5 H36.4" stroke="${K}" stroke-width="3.4" stroke-linecap="round"/>${lid === 'dome' ? '' : `<path d="M12.6 14.4 H35.4" stroke="#ffd6e6" stroke-width="1.4"/><g fill="#ff8fb1"><circle cx="17" cy="14.4" r=".6"/><circle cx="21" cy="14.4" r=".6"/><circle cx="30" cy="14.4" r=".6"/></g>`}<path d="M26.6 ${lid === 'dome' ? 4.6 : 14} L30.6 1" stroke="${K}" stroke-width="5.6" stroke-linecap="round"/><path d="M26.6 ${lid === 'dome' ? 4.6 : 14} L30.6 1" stroke="#ff6b8a" stroke-width="3.4" stroke-linecap="round"/><path d="M27.3 9.4 l1.4 .5 M28.4 5.6 l1.4 .5" stroke="#fff" stroke-width="1" opacity=".7"/>`,
    top: t => `<path d="M10 22 Q10 42 24 42 Q38 42 38 22Z" fill="#fff" ${st()}/>${{ pearl: '<g fill="#2b1a10" stroke="#000" stroke-width=".6"><circle cx="18" cy="28" r="4"/><circle cx="26" cy="27" r="4"/><circle cx="30" cy="33" r="4"/><circle cx="21" cy="35" r="4"/></g>', konjac: '<g fill="#d9c4a0" stroke="#8a6a3c" stroke-width="1"><rect x="14" y="24" width="9" height="9" rx="2"/><rect x="25" y="23" width="9" height="9" rx="2"/><rect x="20" y="32" width="9" height="8" rx="2"/></g>', jelly: '<g stroke="#000" stroke-width=".6"><rect x="14" y="24" width="8" height="8" rx="2" fill="#8b55c9"/><rect x="25" y="23" width="8" height="8" rx="2" fill="#3fae5a"/><rect x="20" y="32" width="8" height="8" rx="2" fill="#ff5c8a"/></g>', pudding: '<path d="M16 38 L19 25 H29 L32 38Z" fill="#f6d36b" stroke="#8a6a3c" stroke-width="1.4"/><path d="M19 25 H29 L28 28 H20Z" fill="#8a4a1a"/>', whip: '<path d="M14 36 Q14 28 20 28 Q19 20 26 20 Q33 20 32 28 Q36 29 34 36Z" fill="#fff" stroke="#aaa" stroke-width="1.4"/>', cheese: '<path d="M14 32 Q14 24 24 24 Q34 24 34 32 Q24 38 14 32Z" fill="#fff4d6" stroke="#d4a64a" stroke-width="1.4"/><circle cx="20" cy="29" r="1.2" fill="#d4a64a"/><circle cx="28" cy="28" r="1.2" fill="#d4a64a"/>' }[t] || ''}<text x="38" y="16" text-anchor="middle" font-family="Anuphan,sans-serif" font-weight="800" font-size="12" fill="#2f7d4f">+</text>`,
    water: () => `<path d="M19 8 h10 v4 l3 4 v26 q0 3 -3 3 h-10 q-3 0 -3 -3 v-26 l3 -4z" fill="#d6efff" ${st()}/><rect x="19" y="4" width="10" height="5" rx="1.5" fill="#3b8bff" ${st(1.8)}/><rect x="16" y="22" width="16" height="10" fill="#3b8bff"/>${lbl(24, 29.5, 'น้ำ', '#fff', 6)}`,
    milk: () => `<path d="M15 14 L24 8 L33 14 V42 H15Z" fill="#fff" ${st()}/><path d="M15 14 H33" ${st(1.6)}/><rect x="15" y="24" width="18" height="12" fill="#3b8bff"/>${lbl(24, 32, 'นม', '#fff', 7)}<path d="M28 4 L30 12" stroke="#e5484d" stroke-width="2.4" stroke-linecap="round"/>`,
    cupnoodle: () => `<path d="M12 14 L16 43 H32 L36 14Z" fill="#fff" ${st()}/><rect x="13" y="20" width="22" height="9" fill="#e53935"/>${lbl(24, 27, 'บะหมี่', '#fff', 6)}<ellipse cx="24" cy="14" rx="12.5" ry="3.5" fill="#f2c230" ${st(1.8)}/>`,
    can: (c, t) => `<rect x="15" y="9" width="18" height="33" rx="4" fill="${c}" ${st()}/><ellipse cx="24" cy="10" rx="9" ry="2.6" fill="#c9cfd6" ${st(1.6)}/><rect x="15" y="20" width="18" height="10" fill="rgba(255,255,255,.85)"/>${lbl(24, 27.5, t || '', c, 5.2)}<path d="M18 13 V38" stroke="#fff" stroke-width="2" opacity=".35"/>`,
    choco: () => `<rect x="9" y="16" width="30" height="16" rx="2" fill="#6b3e26" ${st()}/><rect x="9" y="16" width="16" height="16" fill="#c0392b" ${st(1.8)}/>${lbl(17, 26.5, 'ช็อก', '#fff', 5.4)}<path d="M27 19v10M32 19v10M27 24h10" stroke="#4a2a18" stroke-width="1.4"/>`,
    chips: () => `<path d="M13 8 Q24 5 35 8 L33 42 Q24 45 15 42Z" fill="#f2c230" ${st()}/><path d="M13 8 l2 -3 M35 8 l-2 -3" ${st(1.6)}/><ellipse cx="24" cy="27" rx="7" ry="5" fill="#ffe8a0" ${st(1.4)}/>${lbl(24, 17, 'มันฝรั่ง', '#c0392b', 5)}`,
    hotdog: () => `<path d="M10 26 Q10 18 24 18 Q38 18 38 26 Q38 34 24 34 Q10 34 10 26Z" fill="#e8b46a" ${st()}/><path d="M8 25 Q8 21 24 21 Q40 21 40 25 Q40 29 24 29 Q8 29 8 25Z" fill="#c0392b" ${st(1.8)}/><path d="M14 24 q3 -2 6 0 t6 0 t6 0" stroke="#f2c230" stroke-width="1.6" fill="none"/>`,
    onigiri: () => `<path d="M24 8 Q36 26 37 36 Q37 42 24 42 Q11 42 11 36 Q12 26 24 8Z" fill="#fff" ${st()}/><path d="M16 30 H32 V42 Q24 43 16 42Z" fill="#1d2430"/><path d="M24 8 Q36 26 37 36 Q37 42 24 42 Q11 42 11 36 Q12 26 24 8Z" fill="none" ${st()}/>`,
    sandwich: () => `<path d="M8 38 L24 10 L40 38Z" fill="#f4dca8" ${st()}/><path d="M11 33 H37" stroke="#7fbf5a" stroke-width="3"/><path d="M13 29 H35" stroke="#f2c230" stroke-width="2.4"/><path d="M8 38 L24 10 L40 38Z" fill="none" ${st()}/>`,
    brush: () => `<rect x="21" y="16" width="6" height="28" rx="3" fill="#3b8bff" ${st()}/><rect x="20" y="5" width="8" height="12" rx="2" fill="#fff" ${st(1.8)}/><path d="M21 7h6M21 10h6M21 13h6" stroke="#8ec5ff" stroke-width="1.4"/>`,
    tube: () => `<path d="M10 22 L34 18 L34 30 L10 26Z" fill="#fff" ${st()}/><rect x="34" y="19" width="6" height="10" rx="1.5" fill="#3b8bff" ${st(1.8)}/><path d="M6 20 L10 22 L10 26 L6 28Z" fill="#e5e5e5" ${st(1.6)}/><path d="M14 22.5 L30 20 V28 L14 25.5Z" fill="#3b8bff"/>${lbl(22, 26, 'ยาสีฟัน', '#fff', 4.4)}`,
    bento: () => `<rect x="8" y="14" width="32" height="24" rx="3" fill="#1d2430" ${st()}/><rect x="10" y="16" width="16" height="20" fill="#fff"/><rect x="28" y="16" width="10" height="9" fill="#e8762b"/><rect x="28" y="27" width="10" height="9" fill="#7fbf5a"/><path d="M8 14 Q24 8 40 14" fill="none" stroke="#8ec5ff" stroke-width="2"/>`,
    tissue: () => `<rect x="6" y="13" width="36" height="25" rx="4" fill="#e8f3ff" ${st()}/>${[[13, 20], [24, 20], [35, 20], [13, 31], [24, 31], [35, 31]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#fff" ${st(1.2)}/><circle cx="${x}" cy="${y}" r="1.6" fill="#cfe0f0"/>`).join('')}`,
    shampoo: () => `<path d="M16 16 Q16 12 20 12 H28 Q32 12 32 16 V42 H16Z" fill="#8b55c9" ${st()}/><rect x="20" y="5" width="8" height="7" fill="#fff" ${st(1.8)}/><path d="M28 7 h6" ${st(2)}/><rect x="18" y="22" width="12" height="12" rx="2" fill="#fff"/>${lbl(24, 30, 'แชมพู', '#8b55c9', 3.8)}`,
    candy: () => `<path d="M8 18 L14 24 L8 30Z M40 18 L34 24 L40 30Z" fill="#ff5c8a" ${st(1.8)}/><ellipse cx="24" cy="24" rx="11" ry="8" fill="#ff8fb0" ${st()}/><path d="M17 20 q7 8 14 0" stroke="#fff" stroke-width="2" fill="none"/>`,
    match: () => `<rect x="10" y="15" width="28" height="18" rx="2" fill="#f2c230" ${st()}/><rect x="10" y="15" width="28" height="5" fill="#c0392b"/><path d="M14 27 l14 -4" stroke="#8a4a1a" stroke-width="2"/><circle cx="29" cy="22.5" r="2" fill="#c0392b"/>`,
    egg: () => `<path d="M24 8 Q35 10 35 28 Q35 41 24 41 Q13 41 13 28 Q13 10 24 8Z" fill="#f3d9b4" ${st()}/><path d="M18 16 q-3 6 -2 12" stroke="#fff" stroke-width="2.4" fill="none" opacity=".7"/>`,
    candle: () => `<rect x="20" y="16" width="8" height="28" rx="1" fill="#fff" ${st()}/><path d="M24 15 V11" ${st(1.6)}/><path d="M24 2 Q29 8 24 12 Q19 8 24 2Z" fill="#ff9a3c" ${st(1.4)}/>`,
    noodlepack: () => `<rect x="9" y="12" width="30" height="26" rx="2" fill="#f2c230" ${st()}/><path d="M9 16 H39 M9 34 H39" stroke="#c8961a" stroke-width="1.4" stroke-dasharray="2 2"/><ellipse cx="24" cy="25" rx="9" ry="5" fill="#e5484d"/>${lbl(24, 27, 'บะหมี่', '#fff', 5)}`,
    msg: () => `<path d="M14 8 H34 L32 42 H16Z" fill="#fff" ${st()}/><rect x="15" y="16" width="18" height="12" fill="#e5484d"/>${lbl(24, 24.5, 'ผงชูรส', '#fff', 4.4)}<path d="M14 8 h20" stroke="#e5484d" stroke-width="3"/>`,
    soap: () => `<rect x="9" y="16" width="30" height="18" rx="7" fill="#ffc1d6" ${st()}/><path d="M15 22 q9 -4 18 0" stroke="#fff" stroke-width="2.4" fill="none"/>${lbl(24, 30, 'สบู่', '#c2185b', 6)}`,
    balm: () => `<ellipse cx="24" cy="30" rx="13" ry="7" fill="#2f7d4f" ${st()}/><path d="M11 24 V30 M37 24 V30" ${st()}/><ellipse cx="24" cy="24" rx="13" ry="7" fill="#3fae5a" ${st()}/><circle cx="24" cy="24" r="4" fill="#f2c230"/>`,
    tin: () => `<ellipse cx="24" cy="31" rx="15" ry="7" fill="#c9cfd6" ${st()}/><path d="M9 25 V31 M39 25 V31" ${st()}/><path d="M9 25 Q9 32 24 32 Q39 32 39 25" fill="#e53935"/><ellipse cx="24" cy="25" rx="15" ry="7" fill="#dfe3e8" ${st()}/><path d="M17 23 q7 -4 14 0 q-7 4 -14 0" fill="#f2c230" ${st(1)}/>`,
    bottle: (c, cap, t) => `<path d="M20 6 h8 v6 q5 3 5 9 v20 q0 3 -3 3 h-12 q-3 0 -3 -3 v-20 q0 -6 5 -9z" fill="${c}" ${st()}/><rect x="20" y="3" width="8" height="5" rx="1" fill="${cap}" ${st(1.6)}/><rect x="16" y="24" width="16" height="11" fill="#fff8e6" stroke="${K}" stroke-width="1"/>${lbl(24, 31.5, t || '', '#7a3b12', 4.6)}`,
    ice: () => `<path d="M11 12 H37 L35 42 Q24 45 13 42Z" fill="rgba(225,242,255,.75)" ${st()}/><g fill="#fff" stroke="#9cc6e6" stroke-width="1.1"><rect x="15" y="26" width="8" height="8" rx="2" transform="rotate(-8 19 30)"/><rect x="24" y="24" width="8" height="8" rx="2" transform="rotate(10 28 28)"/><rect x="19" y="33" width="8" height="7" rx="2"/><rect x="27" y="33" width="6" height="6" rx="2"/></g><path d="M14 12 Q24 6 34 12" fill="none" stroke="#3b8bff" stroke-width="2.4"/><path d="M15 16 L17 38" stroke="#fff" stroke-width="2" opacity=".7"/>`,
    bag: (c, t) => `<path d="M12 10 H36 L38 42 H10Z" fill="${c}" ${st()}/><path d="M12 10 Q24 14 36 10" fill="none" ${st(1.6)}/><rect x="15" y="22" width="18" height="10" rx="2" fill="#2f7d4f"/>${lbl(24, 29, t || '', '#fff', 5)}`,
    oil: () => `<path d="M18 7 h12 v5 q4 2 4 7 v22 q0 3 -3 3 h-14 q-3 0 -3 -3 v-22 q0 -5 4 -7z" fill="#f6d04a" ${st()}/><rect x="18" y="3" width="12" height="5" rx="1.5" fill="#e5484d" ${st(1.6)}/><rect x="15" y="22" width="18" height="10" fill="#fff"/>${lbl(24, 29, 'น้ำมันพืช', '#c0392b', 4.2)}`,
    bunch: (c, c2, k) => { let s = ''; for (let i = 0; i < 6; i++) { const x = 12 + i * 4.5; s += k === 'scallion' ? `<path d="M${x} 44 L${x + 2} 6" stroke="${i % 2 ? c : '#8ad06b'}" stroke-width="3.6" stroke-linecap="round"/>` : `<path d="M24 42 Q${x - 6} 26 ${x} 10" stroke="${c2}" stroke-width="2" fill="none"/>${k === 'basil' ? `<path d="M${x} ${8 + (i % 2) * 5} q4 5 0 10 q-4 -5 0 -10z" fill="${c}" ${st(1.2)}/>` : `<ellipse cx="${x}" cy="${12 + (i % 2) * 5}" rx="${k === 'coriander' ? 4 : 5}" ry="${k === 'kale' ? 7 : 5}" fill="${c}" ${st(1.4)}/>`}`; } return s + (k === 'scallion' ? '<path d="M12 40 Q24 46 38 40" stroke="#fff" stroke-width="5" stroke-linecap="round"/>' : '') + `<rect x="18" y="30" width="12" height="4" rx="2" fill="#e5484d" ${st(1.2)}/>`; },
    beans: () => `<path d="M10 42 Q14 20 30 6 M14 43 Q20 22 34 8 M18 44 Q26 24 38 10" stroke="#4f9a3a" stroke-width="3.4" fill="none" stroke-linecap="round"/><rect x="14" y="30" width="12" height="4" rx="2" fill="#e5484d" transform="rotate(-35 20 32)"/>`,
    lime: () => `<circle cx="24" cy="26" r="14" fill="#7cc35a" ${st()}/><path d="M24 12 q4 -6 9 -6 q-2 6 -9 6" fill="#3f8f32" ${st(1.4)}/><circle cx="19" cy="21" r="3" fill="#fff" opacity=".45"/>`,
    corn: () => `<path d="M24 6 Q34 16 32 34 Q30 43 24 43 Q18 43 16 34 Q14 16 24 6Z" fill="#f6d04a" ${st()}/><path d="M20 14 v26 M24 10 v32 M28 14 v26" stroke="#d4a020" stroke-width="1.2"/><path d="M16 34 Q8 26 12 12 Q18 24 22 40Z M32 34 Q40 26 36 12 Q30 24 26 40Z" fill="#7fbf5a" ${st(1.6)}/>`,
    vbag: (c, k) => `<path d="M11 14 L37 14 L35 42 Q24 45 13 42Z" fill="rgba(235,245,255,.6)" ${st()}/>${k === 'chili' ? '<path d="M15 26 q3 -6 7 -4 M24 30 q4 -5 8 -3 M17 34 q4 -4 8 -2 M27 22 q3 -5 6 -2" stroke="#e5302a" stroke-width="3.2" stroke-linecap="round" fill="none"/>' : k === 'ginger' ? '<g fill="#e3c27a" stroke="#9a7a3a" stroke-width="1.1"><path d="M15 32 q-1 -6 4 -6 q2 -5 6 -2 q5 -3 7 2 q4 1 2 6 q-2 5 -8 3 q-4 3 -8 1 q-4 0 -3 -4z"/><path d="M19 26 q1 -3 3 -3 M27 24 q2 -2 3 0" fill="none"/></g>' : k === 'eggplant' ? '<g stroke="#2f6d22" stroke-width="1"><circle cx="19" cy="29" r="5.4" fill="#a9d97a"/><circle cx="29" cy="28" r="5.4" fill="#8fcf5a"/><circle cx="24" cy="36" r="5.4" fill="#9ad36a"/></g><g fill="#3f7d2a"><path d="M17 24 h4 l-2 2z"/><path d="M27 23 h4 l-2 2z"/><path d="M22 31 h4 l-2 2z"/></g>' : k === 'garlic' ? '<g fill="#f6f0e0" stroke="#bfae8a" stroke-width="1"><path d="M18 34 q-5 -7 2 -12 q7 5 2 12z"/><path d="M28 36 q-5 -7 2 -12 q7 5 2 12z"/></g>' : k === 'cucumber' ? '<g fill="#5aa83c" stroke="#2f6d22" stroke-width="1"><rect x="14" y="22" width="20" height="6" rx="3" transform="rotate(-15 24 25)"/><rect x="15" y="30" width="20" height="6" rx="3" transform="rotate(8 24 33)"/></g>' : `<g fill="${c}" stroke="${K}" stroke-width="1.2"><circle cx="19" cy="28" r="5"/><circle cx="29" cy="27" r="5"/><circle cx="24" cy="35" r="5"/></g>`}<path d="M15 14 Q24 8 33 14" fill="none" stroke="#e5484d" stroke-width="2.4"/>`,
    cabbagehead: () => `<circle cx="24" cy="26" r="16" fill="#b9e08a" ${st()}/><path d="M24 10 Q16 26 24 42 M24 10 Q32 26 24 42 M10 22 Q24 18 38 22" stroke="#7fbf5a" stroke-width="2" fill="none"/>`,
    banana: () => `<path d="M8 20 Q20 44 40 30 Q24 36 14 18Z" fill="#f6d04a" ${st()}/><path d="M12 16 Q24 38 42 24 Q26 30 18 14Z" fill="#f2c230" ${st()}/><path d="M10 18 l-3 -4 M14 16 l-2 -5" ${st(2.4)}/>`,
    melon: () => `<ellipse cx="24" cy="26" rx="17" ry="14" fill="#3f8f32" ${st()}/><path d="M12 18 q4 8 0 16 M20 13 q4 13 0 26 M28 13 q-4 13 0 26 M36 18 q-4 8 0 16" stroke="#1f5a1a" stroke-width="2.2" fill="none"/>`,
    glass: () => `<path d="M8 22 Q8 40 24 40 Q40 40 40 22Z" fill="#fff" ${st()}/><path d="M12 25 q4 6 8 0 t8 0 t8 0" stroke="#d9cfb8" stroke-width="2.2" fill="none"/><path d="M13 31 q4 5 8 0 t8 0 t7 0" stroke="#d9cfb8" stroke-width="2.2" fill="none"/>`,
    rice: () => `<path d="M8 24 Q8 40 24 40 Q40 40 40 24Z" fill="#fff" ${st()}/><path d="M9 24 Q12 12 24 12 Q36 12 39 24Z" fill="#fbfbf6" ${st(1.6)}/><g fill="#e0dbc8"><ellipse cx="18" cy="19" rx="1.4" ry="2.6"/><ellipse cx="24" cy="16" rx="1.4" ry="2.6"/><ellipse cx="30" cy="20" rx="1.4" ry="2.6"/></g>`,
    drinkbag: c => `<path d="M14 16 Q12 40 24 42 Q36 40 34 16Z" fill="${c}" opacity=".85" ${st()}/><path d="M14 16 Q24 20 34 16" fill="none" ${st(1.6)}/><path d="M22 18 Q18 10 24 6 Q30 10 26 18" fill="none" stroke="${K}" stroke-width="1.6"/><path d="M28 18 L34 2" stroke="#3b8bff" stroke-width="2.6" stroke-linecap="round"/><g fill="#fff" opacity=".7"><rect x="18" y="26" width="5" height="5" rx="1"/><rect x="25" y="30" width="5" height="5" rx="1"/></g>`,
    ballstick: () => `<path d="M24 46 V6" stroke="#c8a36a" stroke-width="2.4"/><g fill="#c9915a" ${st(1.6)}><circle cx="24" cy="12" r="5"/><circle cx="24" cy="22" r="5"/><circle cx="24" cy="32" r="5"/></g>`,
    tokyo: () => `<path d="M8 30 Q8 18 24 18 Q40 18 40 30Z" fill="#f4c57a" ${st()}/><path d="M8 30 H40 Q40 34 24 34 Q8 34 8 30Z" fill="#e8a24a" ${st()}/><path d="M14 27 q10 -6 20 0" stroke="#fff3a0" stroke-width="3" fill="none"/>`,
    chicken: () => `<path d="M24 46 V24" stroke="#c8a36a" stroke-width="2.4"/><path d="M14 22 Q12 6 24 6 Q36 6 34 22 Q24 28 14 22Z" fill="#d48a3a" ${st()}/><path d="M18 12 l2 3 M26 10 l2 3 M22 18 l2 2" stroke="#a65e1a" stroke-width="1.6"/>`,
    sausagestick: () => `<path d="M24 46 V30" stroke="#c8a36a" stroke-width="2.4"/><rect x="18" y="5" width="12" height="27" rx="6" fill="#c0392b" ${st()}/><path d="M20 12 l8 3 M20 19 l8 3" stroke="#7a1f14" stroke-width="1.4"/>`,
    cotton: c => `<path d="M24 46 V30" stroke="#c8a36a" stroke-width="2"/>${c === 'rainbow' ? RB.map((col, i) => `<circle cx="${14 + (i % 3) * 10}" cy="${12 + Math.floor(i / 3) * 10}" r="8" fill="${col}" opacity=".85"/>`).join('') : `<circle cx="18" cy="16" r="9" fill="${c}"/><circle cx="30" cy="16" r="9" fill="${c}"/><circle cx="24" cy="24" r="9" fill="${c}"/>`}<path d="M10 16 Q10 4 24 4 Q38 4 38 16 Q38 32 24 32 Q10 32 10 16Z" fill="rgba(255,255,255,.25)" ${st(1.8)}/>`,
    dart: () => `<circle cx="24" cy="24" r="16" fill="#fff" ${st()}/><circle cx="24" cy="24" r="10" fill="#e5484d"/><circle cx="24" cy="24" r="5" fill="#fff"/><circle cx="24" cy="24" r="2" fill="#e5484d"/><path d="M30 18 L42 6" stroke="${K}" stroke-width="2"/><path d="M42 6 l-5 0 l5 -5z" fill="#3b8bff"/>`,
    fish: () => `<path d="M10 14 Q24 10 38 14 L36 42 Q24 45 12 42Z" fill="rgba(200,235,255,.7)" ${st()}/><path d="M16 30 Q22 24 28 30 Q22 36 16 30Z M28 30 l5 -4 v8z" fill="#ff7a1a" ${st(1.2)}/>`,
    quail: () => `<rect x="8" y="22" width="32" height="12" rx="3" fill="#fff" ${st()}/><g fill="#f6e3c4" ${st(1.2)}><circle cx="15" cy="26" r="4"/><circle cx="24" cy="26" r="4"/><circle cx="33" cy="26" r="4"/></g><g fill="#f2c230"><circle cx="15" cy="26" r="1.8"/><circle cx="24" cy="26" r="1.8"/><circle cx="33" cy="26" r="1.8"/></g>`,
    balloon: c => `<path d="M24 34 Q28 40 24 46" stroke="${K}" stroke-width="1.4" fill="none"/><path d="M24 4 Q38 4 38 18 Q38 30 24 34 Q10 30 10 18 Q10 4 24 4Z" fill="${c}" ${st()}/><path d="M17 12 q2 -4 6 -4" stroke="#fff" stroke-width="2.4" fill="none" opacity=".7"/>`,
    popcorn: () => `<path d="M12 18 L16 44 H32 L36 18Z" fill="#fff" ${st()}/><path d="M17 18 L20 44 M24 18 V44 M31 18 L28 44" stroke="#e5484d" stroke-width="3"/><g fill="#fff4c8" ${st(1.2)}><circle cx="16" cy="15" r="5"/><circle cx="24" cy="12" r="5"/><circle cx="32" cy="15" r="5"/></g>`,
    hamper: () => `<path d="M8 24 H40 L36 44 H12Z" fill="#c9915a" ${st()}/><path d="M12 30 H36 M13 36 H35" stroke="#8a5a2b" stroke-width="1.6"/><path d="M10 24 Q24 2 38 24" fill="none" ${st(2.4)}/><circle cx="18" cy="20" r="5" fill="#ff9a3c" ${st(1.2)}/><rect x="25" y="12" width="8" height="12" fill="#e5484d" ${st(1.2)}/>`,
    sparkler: () => `<path d="M14 44 L30 12" stroke="#7a7f86" stroke-width="2.4"/><g stroke="#f2c230" stroke-width="2" stroke-linecap="round"><path d="M32 8 l4 -5 M34 12 l7 0 M32 15 l4 5 M28 8 l-2 -6 M27 13 l-6 2"/></g><circle cx="31" cy="11" r="3" fill="#fff6b0"/>`,
    calendar: () => `<rect x="9" y="10" width="30" height="32" rx="2" fill="#fff" ${st()}/><rect x="9" y="10" width="30" height="9" fill="#e5484d" ${st(2)}/><path d="M16 6 v8 M32 6 v8" ${st(2.4)}/>${lbl(24, 36, '1', '#e5484d', 14)}`,
    orange: () => `<circle cx="24" cy="26" r="15" fill="#ff9a1a" ${st()}/><path d="M24 11 q2 -5 7 -5" stroke="#3f8f32" stroke-width="2.4" fill="none"/><path d="M26 10 q7 -2 9 2 q-6 2 -9 -2" fill="#3f8f32"/><circle cx="19" cy="21" r="3" fill="#fff" opacity=".4"/>`,
    bubble: () => `<rect x="18" y="16" width="12" height="26" rx="3" fill="#8ec5ff" ${st()}/><rect x="20" y="10" width="8" height="6" fill="#e5484d" ${st(1.6)}/><circle cx="12" cy="10" r="5" fill="rgba(200,230,255,.5)" ${st(1)}/><circle cx="36" cy="8" r="4" fill="rgba(255,200,240,.5)" ${st(1)}/>`,
    icecream: () => `<rect x="16" y="6" width="16" height="26" rx="7" fill="#ff8fb0" ${st()}/><path d="M24 32 V44" stroke="#c8a36a" stroke-width="3"/><path d="M16 14 h16" stroke="#6b3e26" stroke-width="5"/>`,
    toy: () => `<rect x="12" y="20" width="24" height="16" rx="4" fill="#3b8bff" ${st()}/><circle cx="18" cy="38" r="4" fill="#1d2430" ${st(1.4)}/><circle cx="30" cy="38" r="4" fill="#1d2430" ${st(1.4)}/><rect x="17" y="12" width="14" height="10" rx="2" fill="#8ec5ff" ${st(1.6)}/>`,
    lolli: () => `<path d="M24 26 V46" stroke="#e8e0d0" stroke-width="3" stroke-linecap="round"/><circle cx="24" cy="16" r="12" fill="#ff5c8a" ${st()}/><path d="M24 16 m-7 0 a7 7 0 1 1 7 7 a4 4 0 1 1 -4 -4" stroke="#fff" stroke-width="2.2" fill="none"/>`,
    angpao: () => `<rect x="12" y="8" width="24" height="34" rx="2" fill="#e53935" ${st()}/><path d="M12 8 L24 20 L36 8" fill="#c62828" ${st(1.6)}/><circle cx="24" cy="30" r="5" fill="#f2c230"/>`,
    lantern: () => `<path d="M24 4 V9" ${st(1.6)}/><rect x="17" y="8" width="14" height="4" fill="#f2c230" ${st(1.4)}/><ellipse cx="24" cy="25" rx="14" ry="13" fill="#e53935" ${st()}/><path d="M24 12 V38 M17 14 Q12 25 17 36 M31 14 Q36 25 31 36" stroke="#a51d1d" stroke-width="1.4" fill="none"/><rect x="17" y="37" width="14" height="4" fill="#f2c230" ${st(1.4)}/>`,
    kheng: () => `<path d="M10 28 Q10 18 24 18 Q38 18 38 28 V34 Q24 40 10 34Z" fill="#8a4a1a" ${st()}/><ellipse cx="24" cy="27" rx="14" ry="6" fill="#a8622a" ${st(1.6)}/><circle cx="24" cy="26" r="3" fill="#e53935"/>`,
    rose: () => `<path d="M24 22 V46" stroke="#3f8f32" stroke-width="2.6"/><path d="M24 34 q-8 -4 -10 2 q6 2 10 -2" fill="#3f8f32"/><path d="M14 14 Q14 4 24 6 Q34 4 34 14 Q34 24 24 24 Q14 24 14 14Z" fill="#e5304a" ${st()}/><path d="M19 12 q5 -5 10 0 q-5 5 -10 0" stroke="#a51d2e" stroke-width="1.6" fill="none"/>`,
    chocobox: () => `<path d="M24 12 Q36 6 39 18 Q40 30 24 42 Q8 30 9 18 Q12 6 24 12Z" fill="#c62828" ${st()}/><path d="M24 12 V42" stroke="#f2c230" stroke-width="2.4"/>`,
    card: c => `<rect x="9" y="12" width="30" height="24" rx="2" fill="#fff" ${st()}/><path d="M9 12 L24 26 L39 12" fill="none" ${st(1.8)}/><path d="M24 32 q-4 -4 -6 -1 q-2 3 6 7 q8 -4 6 -7 q-2 -3 -6 1z" fill="${c}"/>`,
    teddy: () => `<circle cx="14" cy="12" r="5" fill="#a8743a" ${st(1.6)}/><circle cx="34" cy="12" r="5" fill="#a8743a" ${st(1.6)}/><circle cx="24" cy="18" r="11" fill="#c9915a" ${st()}/><ellipse cx="24" cy="36" rx="11" ry="10" fill="#c9915a" ${st()}/><circle cx="20" cy="17" r="1.6" fill="${K}"/><circle cx="28" cy="17" r="1.6" fill="${K}"/><ellipse cx="24" cy="22" rx="4" ry="3" fill="#f3d9b4"/><path d="M18 30 h12" stroke="#e5484d" stroke-width="3"/>`,
    gun: () => `<path d="M8 20 H34 Q40 20 40 26 V28 H30 L26 40 H18 L20 28 H8Z" fill="#3b8bff" ${st()}/><rect x="14" y="10" width="14" height="10" rx="5" fill="#f2c230" ${st(1.8)}/><path d="M40 24 h5" stroke="#7cc4ff" stroke-width="2" stroke-dasharray="2 2"/>`,
    powder: () => `<path d="M12 12 H36 L32 42 H16Z" fill="rgba(235,245,255,.7)" ${st()}/><g fill="#f6f6f6" stroke="#bbb" stroke-width="1"><path d="M17 36 L21 24 L25 36Z"/><path d="M24 38 L28 26 L32 38Z"/></g>`,
    bowl: () => `<path d="M6 20 H42 Q40 40 24 40 Q8 40 6 20Z" fill="#d9a441" ${st()}/><path d="M10 24 Q24 30 38 24" stroke="#fff3c4" stroke-width="2" fill="none"/><ellipse cx="24" cy="20" rx="18" ry="4" fill="#f2c96a" ${st(1.8)}/>`,
    pouch: () => `<rect x="14" y="8" width="20" height="34" rx="3" fill="rgba(200,230,255,.6)" ${st()}/><rect x="17" y="14" width="14" height="22" rx="2" fill="#1d2430"/><path d="M14 13 H34" stroke="#3b8bff" stroke-width="3"/><path d="M24 8 Q24 2 30 2" stroke="#3b8bff" stroke-width="2" fill="none"/>`,
    garland: c => `<path d="M24 4 Q8 10 12 28 Q16 40 24 44 Q32 40 36 28 Q40 10 24 4" fill="none" stroke="${c === '#ffffff' ? '#ececec' : c}" stroke-width="7"/><path d="M24 4 Q8 10 12 28 Q16 40 24 44 Q32 40 36 28 Q40 10 24 4" fill="none" stroke="${K}" stroke-width="1" stroke-dasharray="3 3"/><circle cx="24" cy="44" r="4" fill="#e5484d" ${st(1.2)}/>`,
    shirt: c => `<path d="M16 8 L8 14 L12 22 L16 20 V42 H32 V20 L36 22 L40 14 L32 8 Q24 14 16 8Z" fill="${c}" ${st()}/><g fill="#fff"><circle cx="20" cy="26" r="2.4"/><circle cx="28" cy="32" r="2.4"/><circle cx="22" cy="37" r="2"/></g>`,
    flag: c => `<path d="M12 6 V46" stroke="#8a6a3c" stroke-width="2.6"/>${c === 'rainbow' ? RB.map((col, i) => `<rect x="13" y="${8 + i * 3.6}" width="26" height="3.7" fill="${col}"/>`).join('') : '<rect x="13" y="8" width="26" height="21" fill="#f2c230"/>'}<rect x="13" y="8" width="26" height="21.5" fill="none" ${st(1.6)}/>`,
    fan: () => `<path d="M24 40 L6 14 Q24 2 42 14Z" fill="#fff" ${st()}/>${RB.map((col, i) => `<path d="M24 40 L${7 + i * 6} 13 L${13 + i * 6} 10Z" fill="${col}"/>`).join('')}<path d="M24 40 V46" stroke="#8a6a3c" stroke-width="3"/>`,
    pin: () => `<circle cx="24" cy="24" r="15" fill="#fff"/>${RB.map((col, i) => `<rect x="11" y="${15 + i * 3}" width="26" height="3" fill="${col}"/>`).join('')}<circle cx="24" cy="24" r="15" fill="none" ${st()}/>`,
    ribbon: () => `<path d="M24 22 L14 44 L20 42 L24 46 Z M24 22 L34 44 L28 42 L24 46Z" fill="#8b55c9" ${st(1.6)}/><path d="M24 22 Q10 6 8 14 Q8 22 24 22 Q40 22 40 14 Q38 6 24 22Z" fill="#f2c230" ${st()}/><path d="M12 14 h6 M30 14 h6" stroke="#e5484d" stroke-width="3"/>`,
    cupcake: () => `<path d="M12 26 L16 44 H32 L36 26Z" fill="#ffc1d6" ${st()}/><path d="M17 26 L19 44 M24 26 V44 M31 26 L29 44" stroke="#e58aa8" stroke-width="1.4"/>${RB.slice(0, 4).map((col, i) => `<path d="M${11 + i} ${26 - i * 4} Q24 ${18 - i * 4} ${37 - i} ${26 - i * 4}" stroke="${col}" stroke-width="4" fill="none" stroke-linecap="round"/>`).join('')}`,
    jasmine: () => `<path d="M11 14 L37 14 L35 42 Q24 45 13 42Z" fill="rgba(235,245,255,.6)" ${st()}/><g fill="#fff" stroke="#bbb" stroke-width="1">${[[18, 26], [27, 24], [22, 33], [30, 33]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4"/>`).join('')}</g>`,
    gift: c => `<rect x="9" y="18" width="30" height="24" rx="2" fill="${c}" ${st()}/><rect x="7" y="13" width="34" height="7" rx="1.5" fill="${c}" ${st()}/><path d="M24 13 V42" stroke="#f2c230" stroke-width="4"/><path d="M24 13 Q16 2 13 9 Q14 13 24 13 Q34 13 35 9 Q32 2 24 13Z" fill="#f2c230" ${st(1.6)}/>`,
    pumpkin: () => `<ellipse cx="24" cy="28" rx="17" ry="13" fill="#ff8a1a" ${st()}/><path d="M24 15 Q18 28 24 41 M24 15 Q30 28 24 41 M12 22 Q16 30 12 36 M36 22 Q32 30 36 36" stroke="#d45f0a" stroke-width="1.6" fill="none"/><path d="M24 15 q0 -6 4 -9" stroke="#3f8f32" stroke-width="3" fill="none"/>`,
    mask: () => `<path d="M6 18 Q24 10 42 18 Q42 32 30 32 Q26 26 24 26 Q22 26 18 32 Q6 32 6 18Z" fill="#8b55c9" ${st()}/><ellipse cx="16" cy="21" rx="5" ry="4" fill="#fff" ${st(1.4)}/><ellipse cx="32" cy="21" rx="5" ry="4" fill="#fff" ${st(1.4)}/>`,
    broom: () => `<path d="M34 4 L18 30" stroke="#8a5a2b" stroke-width="3.4" stroke-linecap="round"/><path d="M14 26 L22 32 L14 46 Q8 44 6 40Z" fill="#e3c27a" ${st()}/><path d="M12 32 L8 42 M16 34 L12 44" stroke="#b8963e" stroke-width="1.4"/>`,
    krathong: () => `<ellipse cx="24" cy="36" rx="18" ry="6" fill="#3f8f32" ${st()}/>${[0, 1, 2, 3, 4].map(i => `<path d="M${10 + i * 7} 34 L${13 + i * 7} 22 L${16 + i * 7} 34Z" fill="#6bbf4e" ${st(1.2)}/>`).join('')}<circle cx="18" cy="26" r="4" fill="#ffd400" ${st(1.2)}/><circle cx="30" cy="26" r="4" fill="#ff5c8a" ${st(1.2)}/><path d="M24 24 V10" stroke="#fff" stroke-width="2.4"/><path d="M24 4 Q27 8 24 10 Q21 8 24 4Z" fill="#ff9a3c"/>`,
    krathongbread: () => `<ellipse cx="24" cy="34" rx="18" ry="8" fill="#d9a441" ${st()}/><ellipse cx="24" cy="31" rx="14" ry="5" fill="#f2c96a"/><path d="M24 26 V12" stroke="#fff" stroke-width="2.4"/><path d="M24 6 Q27 10 24 12 Q21 10 24 6Z" fill="#ff9a3c"/>`,
    incense: () => `<path d="M16 44 L18 12 M24 44 V10 M32 44 L30 12" stroke="#c0392b" stroke-width="2.4"/><path d="M18 12 q-3 -5 1 -9 M24 10 q3 -5 -1 -8" stroke="#bbb" stroke-width="1.4" fill="none"/><rect x="34" y="20" width="6" height="22" fill="#f2c230" ${st(1.4)}/>`,
    squidgrill: () => `<path d="M24 46 V30" stroke="#c8a36a" stroke-width="2.4"/><path d="M16 30 Q14 8 24 4 Q34 8 32 30Z" fill="#e8a24a" ${st()}/><path d="M18 30 v8 M22 30 v10 M26 30 v10 M30 30 v8" stroke="#c96a1a" stroke-width="2.4" stroke-linecap="round"/>`,
    canna: () => `<path d="M24 22 V46" stroke="#3f8f32" stroke-width="2.6"/><path d="M24 38 q-10 -2 -12 -10 q8 0 12 10" fill="#5aa83c"/><path d="M24 22 Q14 18 16 8 Q22 12 24 22 Q26 10 32 6 Q34 16 24 22 Q32 20 36 26 Q28 28 24 22Z" fill="#f2c230" ${st(1.6)}/>`,
    tree: () => `<path d="M24 4 L38 30 H10Z" fill="#2f7d4f" ${st()}/><path d="M24 14 L40 40 H8Z" fill="#3f8f5a" ${st()}/><rect x="20" y="40" width="8" height="6" fill="#8a5a2b" ${st(1.4)}/><circle cx="20" cy="30" r="2" fill="#e5484d"/><circle cx="29" cy="34" r="2" fill="#f2c230"/>`,
    santahat: () => `<path d="M8 36 Q20 4 38 14 Q30 18 34 36Z" fill="#e53935" ${st()}/><rect x="6" y="34" width="32" height="8" rx="4" fill="#fff" ${st(1.8)}/><circle cx="38" cy="14" r="4" fill="#fff" ${st(1.6)}/>`,
    cookie: () => `<circle cx="24" cy="11" r="6" fill="#c9844a" ${st()}/><path d="M24 17 L34 21 L30 25 L32 40 L26 40 L24 32 L22 40 L16 40 L18 25 L14 21Z" fill="#c9844a" ${st()}/><path d="M18 24 h12" stroke="#fff" stroke-width="1.6" stroke-dasharray="2 2"/>`,
    bell: () => `<path d="M12 36 Q14 12 24 10 Q34 12 36 36Z" fill="#f2c230" ${st()}/><rect x="10" y="35" width="28" height="4" rx="2" fill="#d4a020" ${st(1.6)}/><circle cx="24" cy="42" r="3" fill="#d4a020" ${st(1.4)}/>`
  };
  /* 🧋 แก้วชานมใส่ท็อปปิ้งในแก้ว (ไข่มุก/บุก/เยลลี่/พุดดิ้งจมก้น · ชีสโฟมลอยหน้า · วิปครีมใต้ฝาโดม) */
  const TOPIN = {
    pearl: '<g fill="#2b1a10" stroke="#000" stroke-width=".5"><circle cx="19.5" cy="40" r="2.2"/><circle cx="24" cy="40.4" r="2.2"/><circle cx="28.5" cy="40" r="2.2"/><circle cx="21.5" cy="36.4" r="2.2"/><circle cx="26.5" cy="36.6" r="2.2"/></g><g fill="#fff" opacity=".5"><circle cx="19" cy="39.2" r=".6"/><circle cx="23.5" cy="39.6" r=".6"/><circle cx="28" cy="39.2" r=".6"/></g>',
    konjac: '<g fill="#e6d4b0" fill-opacity=".9" stroke="#8a6a3c" stroke-width=".8"><rect x="18" y="36" width="5" height="5" rx="1.2"/><rect x="24" y="37" width="5" height="5" rx="1.2"/><rect x="21" y="31.5" width="5" height="5" rx="1.2"/></g>',
    jelly: '<g stroke="#000" stroke-width=".5"><rect x="18" y="36.5" width="5" height="5" rx="1.2" fill="#8b55c9"/><rect x="24.5" y="37" width="5" height="5" rx="1.2" fill="#3fae5a"/><rect x="21" y="31.5" width="5" height="5" rx="1.2" fill="#ff5c8a"/><rect x="26" y="32" width="4.4" height="4.4" rx="1.2" fill="#ffd54a"/></g>',
    pudding: '<g fill="#f6d36b" stroke="#c99a3a" stroke-width=".8"><path d="M17.6 42.4 q-.6 -4 2.4 -5 q3 -.6 4 2.2 q.4 3 -1.4 3.2z"/><path d="M23.6 42.6 q0 -4.4 3.4 -4.6 q3.2 .2 2.8 4.4z"/><path d="M20.4 37.6 q.6 -3.6 3.8 -3.2 q2.8 .8 2 3.6 q-3 1.4 -5.8 -.4z"/></g><path d="M21 35.4 q1.6 -.8 3 0" stroke="#a8642a" stroke-width="1" fill="none"/>',
    cheese: '<path d="M14.2 14.6 Q15.6 9.6 24 9.4 Q32.4 9.6 33.8 14.6 L33 23.4 Q24 26.2 15 23.4Z" fill="#fff4d6" stroke="#d4a64a" stroke-width="1"/><path d="M17 12.6 q7 -2.4 14 0" stroke="#fff" stroke-width="1.4" fill="none" opacity=".9"/><g fill="#d4a64a"><circle cx="20" cy="18.6" r=".8"/><circle cx="27" cy="18" r=".8"/><circle cx="23.5" cy="21" r=".7"/><circle cx="29" cy="21.4" r=".6"/></g>',
    whip: '<path d="M14 14.6 Q14 10 18.2 10.6 Q19.4 6.4 24 6.8 Q28.6 6.4 29.8 10.6 Q34 10 34 14.6Z" fill="#fff" stroke="#c9c9c9" stroke-width="1"/><path d="M18 12.4 q3 -2 6 0 q3 -2 6 0" fill="none" stroke="#d9d9d9" stroke-width=".9"/><path d="M14 14.6 H34 L33.6 18 H14.4Z" fill="#fff" opacity=".9"/>'
  };
  function teaCup(icon, tops, size) {
    const p = String(icon || '').split(':');
    const dome = (tops || []).some(t => t === 'whip' || t === 'cheese'),   // วิป/ชีสโฟม = ฝาโดม (ซีลฟิล์มไม่ได้)
      body = ICON.cup(p[1], p[2], dome ? 'dome' : ''), cut = body.indexOf('<path d="M16 19');   // ท็อปปิ้งอยู่ใต้ฝา
    return `<svg class="mki" viewBox="0 0 48 48" width="${size || 48}" height="${size || 48}" aria-hidden="true">${body.slice(0, cut)}${(tops || []).map(t => TOPIN[t] || '').join('')}${body.slice(cut)}</svg>`;
  }
  function item(icon, size) {   // icon = 'ชนิด:ค่า1:ค่า2:ค่า3'
    const p = String(icon || '').split(':'), f = ICON[p[0]];
    return `<svg class="mki" viewBox="0 0 48 48" width="${size || 48}" height="${size || 48}" aria-hidden="true">${f ? f(p[1], p[2], p[3]) : `<circle cx="24" cy="24" r="14" fill="#ddd" ${st()}/>`}</svg>`;
  }
  /* 🍢 ไม้หม่าล่า: อาหาร 3 ชิ้น + ปลายไม้ (เขียว = วงกลม · แดง = สี่เหลี่ยม · ทอง = ดาว ช่วยคนตาบอดสี) */
  const STICK = { g: '#3fae5a', r: '#e5484d', y: '#f2c230' };
  const FOOD = { enoki: ['#f6efd6', 'enoki'], cabbage: ['#d9efb8', 'leaf'], fishcake: ['#f3e2c0', 'cake'], ball: ['#efe6d6', 'ball'], morning: ['#7fbf5a', 'leaf'], sausage: ['#e0623a', 'sausage'], pork: ['#f2c2a8', 'slice'], bacon: ['#e88a74', 'roll'], crab: ['#ff7a5a', 'cake'], shrimp: ['#ff8a5a', 'shrimp'], beef: ['#b04a3a', 'slice'], squid: ['#f3e6d6', 'ring'], tofu: ['#f8f0d0', 'cake'], babycorn: ['#f2d36b', 'sausage'], porkball: ['#d9b08a', 'ball'], cheeseball: ['#ffcf5a', 'ball'], chix: ['#f3d0a8', 'slice'], lamb: ['#a8483a', 'slice'] };
  function tipSvg(col, x, y, s) { s = s || 1; return col === 'g' ? `<circle cx="${x}" cy="${y}" r="${4 * s}" fill="${STICK.g}" ${st(1.2)}/>` : col === 'r' ? `<rect x="${x - 4 * s}" y="${y - 4 * s}" width="${8 * s}" height="${8 * s}" fill="${STICK.r}" ${st(1.2)}/>` : `<path d="M${x} ${y - 5.5 * s} l${1.8 * s} ${3.8 * s} h${4 * s} l${-3.2 * s} ${2.6 * s} l${1.2 * s} ${4 * s} l${-3.8 * s} ${-2.4 * s} l${-3.8 * s} ${2.4 * s} l${1.2 * s} ${-4 * s} l${-3.2 * s} ${-2.6 * s} h${4 * s}z" fill="${STICK.y}" ${st(1)}/>`; }
  function skewer(food, col, h) {
    const F = FOOD[food] || ['#ddd', 'ball'], c = F[0], t = F[1]; let f = '';
    for (let i = 0; i < 3; i++) {
      const y = 10 + i * 12;
      f += t === 'ball' ? `<circle cx="10" cy="${y}" r="5.5" fill="${c}" ${st(1.4)}/>` : t === 'sausage' ? `<rect x="5" y="${y - 6}" width="10" height="11" rx="5" fill="${c}" ${st(1.4)}/>` : t === 'enoki' ? `<path d="M5 ${y + 5} V${y - 5} M8 ${y + 5} V${y - 6} M11 ${y + 5} V${y - 6} M14 ${y + 5} V${y - 5}" stroke="${c}" stroke-width="2.2"/><path d="M4 ${y + 5} V${y - 6} M15 ${y + 5} V${y - 6}" stroke="${K}" stroke-width=".8"/>` : t === 'leaf' ? `<path d="M10 ${y - 6} Q17 ${y} 10 ${y + 6} Q3 ${y} 10 ${y - 6}Z" fill="${c}" ${st(1.2)}/>` : t === 'shrimp' ? `<path d="M5 ${y - 4} Q15 ${y - 6} 14 ${y + 2} Q12 ${y + 6} 7 ${y + 4}" fill="none" stroke="${c}" stroke-width="4.5" stroke-linecap="round"/>` : t === 'ring' ? `<circle cx="10" cy="${y}" r="5" fill="none" stroke="${c}" stroke-width="3"/><circle cx="10" cy="${y}" r="6.4" fill="none" stroke="${K}" stroke-width=".8"/>` : t === 'roll' ? `<rect x="5" y="${y - 5}" width="10" height="10" rx="3" fill="${c}" ${st(1.2)}/><path d="M5 ${y - 1} h10" stroke="#fff" stroke-width="1.4"/>` : `<rect x="4" y="${y - 5}" width="12" height="10" rx="${t === 'cake' ? 2 : 1}" fill="${c}" ${st(1.4)}/>`;
    }
    return `<svg class="mks" viewBox="0 0 20 66" width="${Math.round((h || 66) * 20 / 66)}" height="${h || 66}" aria-hidden="true"><path d="M10 2 V58" stroke="#c8a36a" stroke-width="2.4" stroke-linecap="round"/>${f}${tipSvg(col, 10, 60)}</svg>`;
  }
  const tipIcon = (col, px) => `<svg viewBox="0 0 16 16" width="${px || 14}" height="${px || 14}" aria-hidden="true">${tipSvg(col, 8, 8, 1.3)}</svg>`;

  /* ═════════════ 💵 เงินไทย (หน่วยสตางค์ · เหรียญขนาดตามจริง) ═════════════ */
  const COIN = { 25: { d: 16, a: '#f3c48a', b: '#a8642a', t: '25', u: 'เหมียว' }, 50: { d: 18, a: '#f6cf92', b: '#a86a2a', t: '50', u: 'เหมียว' }, 100: { d: 20, a: '#ffffff', b: '#9aa3ad', t: '1', u: 'กวัก' }, 200: { d: 21.75, a: '#fff2b8', b: '#c99a22', t: '2', u: 'กวัก' }, 500: { d: 24, a: '#ffffff', b: '#8f98a2', t: '5', u: 'กวัก', ring: '#c98a5a' }, 1000: { d: 26, a: '#fff3c0', b: '#c9a034', t: '10', u: 'กวัก', bi: 1 } };
  const NOTE_C = { 2000: ['#2f9a5a', '#1d6b3c', '#c8ecd6'], 5000: ['#3b6fd1', '#22479a', '#d6e2ff'], 10000: ['#d9473f', '#9a2620', '#ffd8d2'], 50000: ['#8b55c9', '#5a2f8f', '#ebdcff'], 100000: ['#8a6a3c', '#5a4220', '#f2e6cc'] };
  function money(v, cls) {
    const g = nid('mg');
    if (COIN[v]) {
      const C = COIN[v], px = Math.round(C.d * 1.9);
      return `<svg class="mkg-m coin v${v}${cls ? ' ' + cls : ''}" viewBox="0 0 48 48" width="${px}" height="${px}" aria-hidden="true"><defs><radialGradient id="${g}" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="${C.a}"/><stop offset="1" stop-color="${C.b}"/></radialGradient>${C.bi ? `<radialGradient id="${g}s" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#8f98a2"/></radialGradient>` : ''}</defs>${C.bi ? `<circle cx="24" cy="24" r="22" fill="url(#${g}s)"/><circle cx="24" cy="24" r="15" fill="url(#${g})" stroke="#8a6a1a" stroke-width="1"/>` : `<circle cx="24" cy="24" r="22" fill="url(#${g})"/>`}<circle cx="24" cy="24" r="22.6" fill="none" stroke="${K}" stroke-width="2"/><circle cx="24" cy="24" r="20.2" fill="none" stroke="rgba(0,0,0,.3)" stroke-width="1.6" stroke-dasharray="1.1 1.5"/>${C.ring ? `<circle cx="24" cy="24" r="21.4" fill="none" stroke="${C.ring}" stroke-width="1.2" opacity=".75"/>` : ''}<text x="24" y="${C.u === 'เหมียว' ? 25.5 : 27}" text-anchor="middle" font-family="Anuphan,sans-serif" font-weight="800" font-size="${C.t.length > 1 ? 15 : 19}" fill="rgba(0,0,0,.74)">${C.t}</text><text x="24" y="${C.u === 'เหมียว' ? 36 : 38}" text-anchor="middle" font-family="Anuphan,sans-serif" font-weight="700" font-size="${C.u === 'เหมียว' ? 6.6 : 7.5}" fill="rgba(0,0,0,.62)">${C.u}</text><path d="M12 15 Q17 9 24 8" stroke="#fff" stroke-width="2.4" fill="none" opacity=".8" stroke-linecap="round"/></svg>`;
    }
    const N = NOTE_C[v] || NOTE_C[2000], t = v / 100;
    return `<svg class="mkg-m note v${v}${cls ? ' ' + cls : ''}" viewBox="0 0 96 48" width="64" height="32" aria-hidden="true"><defs><linearGradient id="${g}" x1="0" x2="1"><stop offset="0" stop-color="${N[0]}"/><stop offset=".6" stop-color="${N[2]}"/><stop offset="1" stop-color="${N[0]}"/></linearGradient><pattern id="${g}p" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 6 L6 0" stroke="${N[1]}" stroke-width=".6" opacity=".35"/></pattern></defs><rect x="1.5" y="1.5" width="93" height="45" rx="5" fill="url(#${g})" stroke="${K}" stroke-width="2.4"/><rect x="5" y="5" width="86" height="38" rx="3" fill="url(#${g}p)" stroke="${N[1]}" stroke-width="1.2"/><ellipse cx="68" cy="24" rx="13" ry="15" fill="${N[2]}" stroke="${N[1]}" stroke-width="1.6"/><g fill="${N[1]}" opacity=".55"><path d="M60 19 l1 -9 6 5z M76 19 l-1 -9 -6 5z"/><ellipse cx="68" cy="24" rx="9" ry="8"/></g><g fill="${N[2]}"><circle cx="64.6" cy="23" r="1.6"/><circle cx="71.4" cy="23" r="1.6"/><path d="M66.6 27 h2.8 l-1.4 1.6z"/></g><path d="M62 34 q6 4 12 0" stroke="${N[1]}" stroke-width="1.4" fill="none" opacity=".6"/><text x="28" y="31" text-anchor="middle" font-family="Anuphan,sans-serif" font-weight="800" font-size="${t >= 1000 ? 18 : 21}" fill="#fff" stroke="${N[1]}" stroke-width="3" paint-order="stroke">${t}</text><text x="28" y="41.5" text-anchor="middle" font-family="Anuphan,sans-serif" font-weight="800" font-size="7" fill="${N[1]}">กวัก</text><text x="90" y="13" text-anchor="end" font-family="Anuphan,sans-serif" font-weight="800" font-size="8" fill="${N[1]}">${t}</text></svg>`;
  }

  /* ═════════════ 🏬 ฉากหลังร้าน (viewBox 400×220 · ตัดให้เต็มกรอบ) ═════════════ */
  /* ฉากหลังร้าน · viewBox 400×220 (slice: ของสำคัญอยู่ x 60–340, y 35–185) · แมวยืนกลางจอ = กลางฉากเว้นโล่ง มีแสงส่องหลัง */
  function scene(k, fair, skip) {
    const W = 400, H = 220, U = 'mks' + k + (fair || '');
    let defs = '', n = 0;
    const stops = a => a.map(([o, c, op]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${op == null ? 1 : op}"/>`).join('');
    const rg = a => { const id = U + 'r' + n++; defs += `<radialGradient id="${id}">${stops(a)}</radialGradient>`; return `url(#${id})`; };
    const lg = (a, x2, y2) => { const id = U + 'l' + n++; defs += `<linearGradient id="${id}" x1="0" y1="0" x2="${x2 == null ? 0 : x2}" y2="${y2 == null ? 1 : y2}">${stops(a)}</linearGradient>`; return `url(#${id})`; };
    const glow = (x, y, r, c, a) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${rg([[0, c, a == null ? .7 : a], [1, c, 0]])}"/>`;
    const L = w => `stroke="${K}" stroke-width="${w || 1.6}" stroke-linejoin="round" stroke-linecap="round"`;
    const R = i => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };   // สุ่มแบบตายตัว
    const hi = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(w, h) / 2}" fill="#fff" opacity=".45"/>`;
    const bokeh = (cnt, cols, y0, y1, seed) => Array.from({ length: cnt }, (_, i) => glow((R(seed + i) * 400).toFixed(0), (y0 + R(seed + i + 50) * (y1 - y0)).toFixed(0), (6 + R(seed + i + 90) * 12).toFixed(0), cols[i % cols.length], .55)).join('');
    const scallop = (y, h, cnt, fillA, fillB) => { let s = ''; const w = W / cnt; for (let i = 0; i < cnt; i++) s += `<path d="M${i * w} 0 H${(i + 1) * w} V${y} Q${(i + .5) * w} ${y + h} ${i * w} ${y}Z" fill="${i % 2 ? fillB : fillA}" ${L(1.4)}/>`; return s; };
    const shade = (y, h, a) => `<rect y="${y}" width="${W}" height="${h}" fill="${lg([[0, '#000', 0], [1, '#000', a]])}"/>`;
    let s = '', spot = '#fff', spotA = .3;

    // ตัวประกอบ (แมวลูกค้าคนอื่น · ครึ่งตัว) · yb = ขอบล่าง · ไกล = เล็ก + จาง
    const base = Math.floor(Math.random() * 1e6), sr = m => () => { m = (m * 16807 + 11) % 2147483647; return m / 2147483647; };
    const bgUsed = (skip || []).slice();   // คนที่จะมาเป็นลูกค้ารอบนี้ ไม่โผล่ในฉากหลังซ้ำ
    const extra = (seed, x, yb, w, o) => { o = o || {}; const c = folkBg(k, seed + base, bgUsed) || random({ rnd: sr(seed * 7919 + 13 + base), pose: o.pose || 'none' }), h = w * .95; return `<g opacity="${o.op == null ? 1 : o.op}"><g class="mkg-bob" style="--t:${(3.2 + R(seed) * 1.8).toFixed(1)}s;animation-delay:-${(R(seed + 5) * 3).toFixed(1)}s">` + cat(c, o.mood || '').replace(/^<svg class="mkc-cust" /, `<svg x="${(x - w / 2).toFixed(1)}" y="${(yb - h).toFixed(1)}" width="${w}" height="${h.toFixed(1)}" `) + '</g></g>'; };
    /* คนในฉาก ยืนเต็มตัว foot = เส้นพื้นที่เท้าแตะ · ของที่วาดทับทีหลัง (โต๊ะ แผง) บังให้เอง */
    const stand = (seed, x, foot, w, o) => { o = o || {}; const c = folkBg(k, seed + base, bgUsed) || random({ rnd: sr(seed * 7919 + 13 + base), pose: 'none' }); return `<g opacity="${o.op == null ? 1 : o.op}">${o.seat ? `<path d="M${x - 11} ${foot - 13}h22v4h-22z M${x - 9} ${foot - 9}l-3 9h3.500l2 -9z M${x + 9} ${foot - 9}l3 9h-3.500l-2 -9z" fill="${o.seat}" ${L(1)}/>` : ''}<ellipse cx="${x}" cy="${foot}" rx="${(w * .3).toFixed(1)}" ry="${(w * .045).toFixed(1)}" fill="#000" opacity=".22"/><g class="mkg-still">${catFull(c, { w: w, x: x - w / 2, y: foot - w * 1.65 * 318 / 330 })}</g></g>`; };
    /* 🏃 เด็กสองคนวิ่งไล่กัน (เต็มตัว) วิ่งไปแล้ววิ่งกลับ */
    const runners = (y, w) => (RUNKIDS[k] || []).map((id, i) => { const r = folkDead ? null : FOLK.find(x => x[0] === id); if (!r) return ''; bgUsed.push(id); return `<g class="mkg-runb" style="animation-delay:-${(15 * R(base % 97) - i * .75).toFixed(2)}s"><g class="mkf-run" style="animation-delay:-${i * .13}s">${catFull(folkOf(r), { w: w, x: -w / 2, y: y + i * 2 - w * 1.65 * 318 / 330 })}</g></g>`; }).join('');
    const walker = (seed, yb, w, o) => { o = o || {}; const c = folkBg(k, seed + base + 1, bgUsed) || random({ rnd: sr(seed * 7919 + 29 + base), pose: 'none' }), h = w * 330 / 200; return `<g opacity="${o.op == null ? 1 : o.op}"><g class="mkg-walk" style="--t:${o.t || 20}s;animation-delay:-${(R(seed) * 18).toFixed(1)}s${o.rev ? ';animation-direction:reverse' : ''}"><g class="mkg-step">${catFull(c, { w: w, x: -w / 2, y: (yb - h + w * 18 / 200).toFixed(1), bag: o.basket })}</g></g></g>`; };   // คนเดินผ่าน (เต็มตัว ขาก้าว)
    const clip = (x, y, w, h) => { const id = U + 'c' + n++; defs += `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath>`; return `clip-path="url(#${id})"`; };
    const haze = (c, a) => `<rect width="${W}" height="${H}" fill="${c}" opacity="${a}"/>`;
    const basket = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-12 0 h24 l-3 14 h-18z" fill="#e53935" ${L(1.2)}/><path d="M-9 0 q9 -12 18 0" fill="none" stroke="#e53935" stroke-width="2"/><path d="M-10 5 h20 M-9 9 h18" stroke="#fff" stroke-width="1" opacity=".6"/></g>`;
    /* 🚕 รถในฉากหลัง (หันขวา · คนขับนั่งฝั่งไกลเพราะพวงมาลัยขวา) · เมืองไทยขับชิดซ้าย: เลนใกล้เราวิ่งขวาไปซ้าย เลนไกลวิ่งซ้ายไปขวา · เลนเดียวกันความเร็วเท่ากัน เว้นระยะ ไม่ทับกัน */
    const wheel = x => `<circle cx="${x}" r="5.600" fill="#24242c" ${L(1)}/><circle cx="${x}" r="2.300" fill="#c9ced8"/>`, headS = (x, y, c, r) => `<path d="M${x - r} ${y - r * .3}l${r * .15} -${r * 1.1} ${r * .8} ${r * .5}zM${x + r} ${y - r * .3}l-${r * .15} -${r * 1.1} -${r * .8} ${r * .5}z" fill="${c}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
    const VEH = {
      /* 🛵 มอเตอร์ไซค์ครอบครัว + คนขี่ใส่หมวกกันน็อก เท้าวางที่พัก · box = คนส่งของ มีกล่องท้าย (วาดที่ 100 หน่วย = ยาว 1.9 เมตร แล้วย่อ) */
      moto: (c, box, rev) => { const st = '#2a2a33', me = '#b9c0cc', sh = box || ['#f4ead8', '#ffd9a0', '#cfe3f4'][String(c).charCodeAt(2) % 3], fur = ['#e8a85a', '#8f8a94', '#f1dfc4'][String(c).charCodeAt(1) % 3], k = w => `stroke="${K}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
        const wh = x => `<g transform="translate(${x} -15)"><circle r="15" fill="none" ${k(9)}/><circle r="15" fill="none" stroke="${st}" stroke-width="5"/><circle r="11" fill="none" stroke="${me}" stroke-width="2"/><g class="mkg-spk"><path d="M-10 0H10M0 -10V10M-7 -7L7 7M7 -7L-7 7" stroke="${me}" stroke-width="1.500"/></g><circle r="3.600" fill="${me}" ${k(1.600)}/></g>`;
        const limb = (d, col, w) => `<path d="${d}" fill="none" ${k(w + 5)}/><path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
        return `<ellipse cy="6" rx="18" ry="1.500" fill="#000" opacity=".25"/><g transform="translate(0 6) scale(.33)">${glow(56, -44, 26, '#fff3c0', .7)}
        ${box ? '' : `<path d="M-30 -52Q-58 -46 -54 -66Q-52 -76 -60 -80" fill="none" ${k(10)}/><path d="M-30 -52Q-58 -46 -54 -66Q-52 -76 -60 -80" fill="none" stroke="${fur}" stroke-width="5.500" stroke-linecap="round"/>`}
        ${wh(-35)}${wh(35)}
        <path d="M-35 -15L-4 -20" ${k(7)}/><path d="M-35 -15L-4 -20" stroke="${me}" stroke-width="3.500"/>
        <path d="M-32 -40L-35 -17" ${k(6)}/><path d="M-32 -40L-35 -17" stroke="#e5484d" stroke-width="3" stroke-dasharray="2.500 1.500"/>
        <path d="M-10 -27H14L16 -14Q3 -8 -8 -14z" fill="#8f97a5" ${k(2.500)}/><path d="M-5 -22H12M-4 -18H12" stroke="#5c6472" stroke-width="1.600"/>
        <path d="M8 -12Q-10 -5 -24 -9L-52 -14V-22L-24 -17Q-8 -12 8 -17z" fill="${me}" ${k(2.200)}/>
        <path d="M35 -15L22 -56" ${k(8)}/><path d="M35 -15L22 -56" stroke="${me}" stroke-width="4"/>
        <path d="M19 -27Q34 -42 53 -22L48 -19Q35 -33 22 -23z" fill="${c}" ${k(2.500)}/>
        <path d="M-54 -46Q-42 -40 -32 -30L-4 -26Q6 -26 10 -34L16 -54L27 -56Q30 -40 21 -24L14 -20H-6Q-34 -20 -44 -34z" fill="${c}" ${k(3)}/><path d="M-40 -36Q-24 -24 -2 -23" fill="none" stroke="#fff" stroke-width="2.200" opacity=".7"/>
        <path d="M-48 -47Q-26 -53 0 -45Q4 -40 -2 -39L-38 -40Q-48 -42 -48 -47z" fill="#2a2a33" ${k(2.200)}/>
        <path d="M-58 -48L-50 -44L-52 -38L-58 -40z" fill="#ff4d4d" ${k(1.800)}/><path d="M-52 -36L-58 -24" ${k(5)}/><g transform="translate(-58 -24)${rev ? ' scale(-1 1)' : ''}"><rect x="-6" y="0" width="10" height="8" rx="1" fill="#fff" ${k(1.500)}/></g>
        <path d="M14 -60Q24 -68 33 -58L32 -46Q24 -43 17 -48z" fill="${c}" ${k(2.500)}/><circle cx="32" cy="-53" r="5.500" fill="#fff8d0" ${k(2)}/>
        <path d="M20 -62L14 -78" ${k(2.400)}/><ellipse cx="13" cy="-80" rx="5.500" ry="4" fill="#cfe3f0" ${k(1.800)}/>
        ${box ? `<path d="M-52 -50H-26" ${k(4)}/><rect x="-62" y="-90" width="34" height="38" rx="3" fill="${box}" ${k(3)}/><path d="M-62 -80H-28" stroke="${K}" stroke-width="1.800"/><g fill="#fff"><ellipse cx="-45" cy="-62" rx="5" ry="4"/><circle cx="-51" cy="-68" r="2"/><circle cx="-47" cy="-71" r="2"/><circle cx="-42.500" cy="-71" r="2"/><circle cx="-38.500" cy="-68" r="2"/></g>` : ''}
        ${limb('M-14 -48L10 -41L4 -20', '#3d5a80', 9)}<path d="M-2 -19H13Q14 -13 11 -13H-2z" fill="#fff" ${k(2.400)}/>
        <path d="M-24 -46Q-26 -72 -14 -82Q0 -88 4 -78Q6 -64 -4 -44Q-14 -40 -24 -46z" fill="${sh}" ${k(3)}/>
        ${limb('M-6 -76L6 -62L19 -61', sh, 7.500)}<circle cx="20" cy="-61" r="4.600" fill="${fur}" ${k(2.200)}/>
        <circle cx="-2" cy="-99" r="18" fill="${fur}" ${k(3)}/><path d="M12 -99Q20 -97 18 -91Q14 -85 6 -85" fill="#fff6ea"/><path d="M17.500 -96l3 1.500-2.500 2.500z" fill="#e0707a"/><ellipse cx="9" cy="-99" rx="2.600" ry="4" fill="#2a2320"/><path d="M12 -89Q15 -87 17 -89" fill="none" ${k(1.600)}/>
        <path d="M3 -83Q-18 -78 -22 -98Q-24 -120 -2 -121Q16 -120 18 -105L5 -106Q0 -96 3 -83z" fill="${c}" ${k(3)}/><path d="M-17 -112L-16 -128L-5 -120zM3 -121L12 -128L13 -115z" fill="${c}" ${k(2.600)}/><path d="M-19 -101Q-10 -106 2 -104" fill="none" stroke="#fff" stroke-width="2.600" opacity=".8"/><path d="M4 -106L19 -106Q23 -100 21 -95L8 -97z" fill="#cfeaf6" opacity=".6" ${k(1.600)}/><path d="M1 -86L8 -82" ${k(2.600)}/></g>`.replace(/\n\s+/g, ''); },
      car: (c, taxi, rev) => `<ellipse cy="6" rx="34" ry="2" fill="#000" opacity=".25"/><path d="M-33 1V-7q0 -4 5 -5l9 -1 8 -9q2 -2 5 -2h13q4 0 6 3l7 8 9 2q5 1 5 5v6z" fill="${c}" ${L(1.300)}/>${taxi ? `<path d="M-32 -4h65v5h-65z" fill="${taxi}"/>` : ''}<path d="M-15 -13l6 -7q1 -1 3 -1h5v8z M2 -21h7q3 0 4 2l5 6h-16z" fill="#cfeaf6" ${L(1)}/>${headS(7, -15, '#4a4452', 3.200)}<path d="M2 -13h16v2h-16z" fill="${c}"/><path d="M34 -7h-4v3h4z" fill="#fff3b0"/><path d="M-33 -7h3v3h-3z" fill="#e5484d"/>${taxi ? `<g transform="translate(1 -27)${rev ? ' scale(-1 1)' : ''}"><rect x="-9" y="-3" width="18" height="6" rx="1.500" fill="#fff6c8" ${L(.9)}/><text y="1.800" text-anchor="middle" font-size="4.800" font-weight="800" fill="#2a2320" font-family="Anuphan,sans-serif">TAXI</text></g>` : ''}${wheel(-19)}${wheel(20)}`,
      bus: (c, c2, rev) => `<ellipse cy="6" rx="66" ry="2.400" fill="#000" opacity=".25"/><rect x="-64" y="-41" width="128" height="43" rx="5" fill="${c}" ${L(1.500)}/><path d="M-63 -13H63v7H-63z" fill="${c2}"/>${[0, 1, 2, 3, 4].map(i => `<rect x="${-59 + i * 19}" y="-34" width="16" height="15" rx="2" fill="#cfeaf6" ${L(.9)}/>` + (i !== 2 ? headS(-51 + i * 19, -23, ['#4a4452', '#5f5560', '#3f4a58', '#574a44', '#4a5548'][i], 3.800) : '')).join('')}<rect x="38" y="-34" width="12" height="34" rx="1.500" fill="#b9dcea" ${L(1)}/><path d="M44 -34v34" stroke="${K}" stroke-width=".8"/><path d="M53 -34h9q2 0 2 2v13h-11z" fill="#cfeaf6" ${L(1)}/>${headS(57.500, -22.500, '#4a4452', 3.200)}<path d="M64 -9h-4v3h4z" fill="#fff3b0"/>${wheel(-40)}${wheel(27)}` };
    const lane = (y, rev, T, list, sc) => { const ph = R(base % 89 + y); return list.map((v, i) => `<g class="mkg-drive${rev ? ' rev' : ''}" style="--t:${T}s;animation-delay:-${(T * ((i + R(y + i) * .3) / list.length + ph)).toFixed(1)}s"><g transform="translate(0 ${(y - 5.600 * (sc || 1)).toFixed(1)}) scale(${(rev ? -1 : 1) * (sc || 1)} ${sc || 1})">${VEH[v[0]](v[1], v[2], rev)}</g></g>`).join(''); };

    const shophouse = (x, w, h, base, top, lit, seed) => { let o = `<rect x="${x}" y="${top}" width="${w}" height="${base - top}" fill="${h}"/>`; const fl = Math.floor((base - top - 26) / 22); for (let f = 0; f < fl; f++) for (let j = 0; j < 2; j++) { const on = R(seed + f * 3 + j) < lit; o += `<rect x="${x + 6 + j * (w / 2 - 2)}" y="${top + 8 + f * 22}" width="${w / 2 - 12}" height="13" rx="1" fill="${on ? '#ffd27a' : 'rgba(0,0,0,.25)'}" opacity="${on ? .85 : 1}"/>`; } return o; };

    if (k === 'mala') {
      spot = '#ffb35c'; spotA = .3;
      // ฟ้ากลางคืน + ตึกแถวฝั่งตรงข้ามถนน
      s += `<rect width="${W}" height="${H}" fill="${lg([[0, '#0b0a24'], [.5, '#22163a'], [1, '#3a1d2e']])}"/>` + Array.from({ length: 16 }, (_, i) => `<circle cx="${(R(i) * 400).toFixed(0)}" cy="${(R(i + 30) * 40).toFixed(0)}" r=".8" fill="#fff" opacity=".6"/>`).join('');
      s += [[0, 64, '#2a2140', 46], [62, 58, '#33274a', 30], [118, 70, '#2c2242', 38], [186, 60, '#372a4c', 24], [244, 92, '#2a2140', 50], [334, 70, '#33274a', 34]].map(([x, w, c, t], i) => shophouse(x, w, c, 140, t, .55, i * 9)).join('');
      // ชั้นล่างของตึก: ร้านสะดวกซื้อเปิดไฟ · ร้านปิดประตูม้วน · ร้านก๋วยเตี๋ยว
      s += `<rect x="248" y="112" width="86" height="28" fill="#f4fbff"/><rect x="248" y="106" width="86" height="7" fill="#0f9d8a"/><rect x="248" y="113" width="86" height="2" fill="#ff8a1f"/>${glow(291, 128, 50, '#cff4ff', .5)}<g fill="#7fb0c9" opacity=".6">${[0, 1, 2, 3].map(i => `<rect x="${254 + i * 20}" y="118" width="14" height="18"/>`).join('')}</g><rect x="66" y="116" width="50" height="24" fill="#5a5260"/>${[0, 1, 2, 3, 4, 5].map(i => `<path d="M66 ${119 + i * 4} h50" stroke="#3e3846" stroke-width="1"/>`).join('')}<rect x="122" y="114" width="64" height="26" fill="#ffcf7a" opacity=".8"/><rect x="122" y="108" width="64" height="7" fill="#c62828"/>`;
      // เสาไฟ + สายไฟ
      s += `<path d="M-4 52 Q100 64 210 50 T404 56 M-4 58 Q120 72 230 58 T404 62" stroke="#0e0a18" stroke-width="1.1" fill="none"/><path d="M226 30 V142" stroke="#1a1626" stroke-width="3"/><path d="M226 38 h22" stroke="#1a1626" stroke-width="2.4"/>` + glow(248, 44, 60, '#ffe2a0', .4) + `<ellipse cx="248" cy="40" rx="6" ry="2.4" fill="#fff6d0"/>`;
      s += haze('#2a1638', .22);
      // ถนน + มอไซค์วิ่งผ่าน + ฟุตปาธ
      s += `<rect y="140" width="${W}" height="22" fill="#25232e"/>${Array.from({ length: 8 }, (_, i) => `<rect x="${i * 54 + 6}" y="150" width="26" height="2.4" fill="#e8e0b0" opacity=".7"/>`).join('')}${lane(153, 0, 27, [['car', '#e8e4da'], ['moto', '#e53935'], ['car', '#ff5fa2', '#ff5fa2']], .85)}${lane(161, 1, 31, [['bus', '#d8443a', '#f4ead8'], ['moto', '#3b8bff', '#ff8a3d'], ['car', '#3fae5a', '#ffd54a']])}<rect y="162" width="${W}" height="30" fill="${lg([[0, '#6a5a5e'], [1, '#4a3e44']])}"/><path d="M0 162 H400" stroke="#8a7a7e" stroke-width="2"/>`;
      // โต๊ะสแตนเลส + เก้าอี้พลาสติก มีแมวนั่งกิน
      s += stand(31, 122, 188, 66, { seat: '#e53935' }) + `<g transform="translate(122 170)"><ellipse rx="24" ry="5" fill="#d9e0e4" ${L(1.2)}/><path d="M0 4 V20 M-10 20 h20" ${L(1.4)}/><path d="M-9 -3 q9 -6 18 0 v2 h-18z" fill="#fff" ${L(1)}/><g class="mkg-eat"><path d="M-6 -6 l-3 -10 M4 -6 l5 -9" stroke="#c8a36a" stroke-width="1.4"/></g><rect x="-34" y="4" width="14" height="14" rx="2" fill="#e53935" ${L(1)}/><rect x="22" y="6" width="14" height="13" rx="2" fill="#3b8bff" ${L(1)}/></g>`;
      // ถังน้ำแข็งแช่น้ำเปล่า/น้ำอัดลม (ลูกค้าหยิบเอง)
      s += `<g transform="translate(76 192)"><path d="M-26 -30 h52 v30 h-52z" fill="#2e6fd1" ${L(1.6)}/><path d="M-26 -30 h52" stroke="#fff" stroke-width="2.4"/><path d="M-22 -30 q22 -8 44 0" fill="#e8f6ff" opacity=".9"/>${[[-16, '#d8f0ff', '#3b8bff'], [-7, '#e53935', '#c62828'], [2, '#d8f0ff', '#3b8bff'], [11, '#2e7d32', '#1b5e20'], [18, '#e53935', '#c62828']].map(([x, c, cap], i) => `<rect x="${x}" y="${-48 + (i % 2) * 4}" width="7" height="${20 - (i % 2) * 4}" rx="2" fill="${c}" ${L(.9)}/><rect x="${x + 1.5}" y="${-51 + (i % 2) * 4}" width="4" height="4" fill="${cap}" ${L(.6)}/>`).join('')}<path d="M-26 -30 q26 -10 52 0" fill="#eef9ff" opacity=".85" ${L(.8)}/><rect x="-14" y="-20" width="28" height="9" rx="2" fill="#fff"/><text y="-13" text-anchor="middle" font-size="6.5" font-weight="800" fill="#2e6fd1" font-family="Anuphan,sans-serif">น้ำเย็น</text></g>`;
      // กันสาดร้านเรา + โคมแดง (ด้านบน)
      s += `${scallop(20, 8, 10, '#d7322b', '#a91e1e')}<rect width="${W}" height="20" fill="${lg([[0, '#fff', .15], [1, '#000', .2]])}"/>` + [70, 150, 250, 330].map(x => glow(x, 40, 28, '#ff5a3c', .4) + `<g transform="translate(${x} 22)"><g class="mkg-swing" style="animation-delay:-${(x / 90).toFixed(1)}s"><path d="M0 0 v5" ${L(1.1)}/><ellipse cy="16" rx="10" ry="11" fill="${lg([[0, '#ff6b4a'], [1, '#c41f1f']], 1, 0)}" ${L(1.3)}/><path d="M-5 7 Q-8 16 -5 25 M0 5 V27 M5 7 Q8 16 5 25" stroke="#8a1414" stroke-width=".8" fill="none"/><rect x="-5" y="4" width="10" height="3" rx="1" fill="#f2c230" ${L(.9)}/><rect x="-5" y="25" width="10" height="3" rx="1" fill="#f2c230" ${L(.9)}/></g></g>`).join('');
      // หม้อซุปฝั่งเรา (มุมขวาล่าง) ไอลอย
      s += `<g transform="translate(338 206)"><path d="M-54 0 Q-52 30 0 32 Q52 30 54 0Z" fill="${lg([[0, '#6b7178'], [1, '#2f3439']], 1, 0)}" ${L(2)}/><ellipse rx="54" ry="11" fill="${rg([[0, '#ff6a3d'], [.7, '#c62f1e'], [1, '#8f1d12']])}" ${L(1.8)}/>${[[-30, -16], [-12, -8], [6, -20], [24, -6]].map(([x, a], i) => `<g transform="translate(${x} 0) rotate(${a})"><path d="M0 0 V-30" stroke="#c8a36a" stroke-width="1.8"/><rect x="-4" y="-22" width="8" height="11" rx="3" fill="${['#f4a8a0', '#f5d79b', '#c9e6a4', '#e8c3a0'][i]}" ${L(.9)}/><circle cy="-32" r="2" fill="${['#e5484d', '#3fae5a', '#f2c230', '#3fae5a'][i]}" ${L(.6)}/></g>`).join('')}<g fill="#ffb199"><circle cx="-16" cy="1" r="3" class="mkg-boil"/><circle cx="14" cy="3" r="2.4" class="mkg-boil b2"/></g><g fill="none" stroke="#fff" stroke-width="4" opacity=".4" stroke-linecap="round"><path class="mkg-steam" d="M-20 -14 q-9 -14 0 -26 q9 -12 0 -24"/><path class="mkg-steam s2" d="M16 -16 q-9 -14 0 -26 q9 -12 0 -24"/></g></g>`;
    }

    if (k === 'mart') {
      spot = '#ffffff'; spotA = .3;
      s += `<rect width="${W}" height="${H}" fill="${lg([[0, '#f4f8f9'], [1, '#e2eaec']])}"/><rect width="${W}" height="20" fill="#e6ebee"/><path d="M0 20 H400" stroke="#b9c3c8" stroke-width="1.4"/>` + [70, 200, 330].map(x => glow(x, 20, 56, '#ffffff', .9) + `<rect x="${x - 36}" y="6" width="72" height="8" rx="4" fill="#fff" stroke="#c8d2d6" stroke-width="1.2"/>`).join('');
      // ประตูกระจกทางเข้า เห็นถนนข้างนอก
      s += `<g><rect x="118" y="30" width="164" height="156" fill="${lg([[0, '#bfe4ff'], [.55, '#e8f6ff'], [.56, '#c9c4bc'], [1, '#a9a49c']])}"/>` + [[118, 40, '#e8d8c0', 40], [160, 34, '#d9c3a8', 54], [196, 48, '#f0e2c8', 36], [246, 36, '#d2bea0', 48]].map(([x, w, c, t]) => `<rect x="${x}" y="${t}" width="${w}" height="${116 - t}" fill="${c}"/>` + [0, 1, 2].map(f => `<rect x="${x + 6}" y="${t + 8 + f * 18}" width="${w - 12}" height="10" fill="#7fa9c4" opacity=".7"/>`).join('')).join('') + `<circle cx="146" cy="96" r="20" fill="#4f9a3a"/><circle cx="160" cy="86" r="14" fill="#5fb04a"/><path d="M150 112 V122" stroke="#6b4a2a" stroke-width="4"/><rect x="118" y="116" width="164" height="8" fill="#9a958c"/>` + `<g ${clip(118, 30, 164, 156)}><rect x="118" y="120" width="164" height="13" fill="#77757a"/><path d="M118 126.500h164" stroke="#f0ead0" stroke-width="1" stroke-dasharray="10 8"/>${lane(132, 1, 29, [['car', '#ffd54a', '#3fae5a'], ['moto', '#8b55c9', '#2fa36b'], ['bus', '#d8443a', '#f4ead8'], ['car', '#f4f0e6']], .8)}${walker(57, 146, 44, { op: .9, t: 16 })}${walker(59, 150, 46, { op: .85, t: 22, rev: 1 })}</g>` + haze('#fff', .28).replace('<rect ', '<rect x="118" y="30" width="164" height="156" ').replace(` width="${W}" height="${H}"`, '') + `<path d="M140 34 L176 182 M152 34 L188 182 M226 34 L262 182" stroke="#fff" stroke-width="6" opacity=".35"/><rect x="118" y="30" width="164" height="156" fill="none" stroke="#5a656b" stroke-width="5"/><path d="M200 30 V186" stroke="#5a656b" stroke-width="4"/><rect x="186" y="98" width="4" height="30" rx="2" fill="#cfd8dc" ${L(.8)}/><rect x="210" y="98" width="4" height="30" rx="2" fill="#cfd8dc" ${L(.8)}/><circle cx="140" cy="56" r="11" fill="#e53935"/><text x="140" y="55" text-anchor="middle" font-size="7.5" font-weight="800" fill="#fff" font-family="Anuphan,sans-serif">24</text><text x="140" y="63" text-anchor="middle" font-size="5" font-weight="800" fill="#fff" font-family="Anuphan,sans-serif">ชม.</text><rect x="168" y="110" width="22" height="9" rx="2" fill="#fff" opacity=".9"/><text x="179" y="117" text-anchor="middle" font-size="6" font-weight="800" fill="#e53935" font-family="Anuphan,sans-serif">ผลัก</text><rect x="210" y="110" width="22" height="9" rx="2" fill="#fff" opacity=".9"/><text x="221" y="117" text-anchor="middle" font-size="6" font-weight="800" fill="#2e6fd1" font-family="Anuphan,sans-serif">ดึง</text><rect x="244" y="44" width="28" height="36" rx="2" fill="#ffe14d" ${L(1)}/><text x="258" y="58" text-anchor="middle" font-size="6.5" font-weight="800" fill="#e53935" font-family="Anuphan,sans-serif">ซื้อ 2</text><text x="258" y="70" text-anchor="middle" font-size="6.5" font-weight="800" fill="${K}" font-family="Anuphan,sans-serif">ถูกกว่า</text></g><rect y="30" width="118" height="8" fill="#0f9d8a"/><rect x="282" y="30" width="118" height="8" fill="#0f9d8a"/><rect y="38" width="118" height="2.4" fill="#ff8a1f"/><rect x="282" y="38" width="118" height="2.4" fill="#ff8a1f"/>`;
      // หัวชั้นวางขนม (ซ้าย)
      const prod = (x, y, i) => { const c = ['#e53935', '#f2c230', '#3b8bff', '#3fae5a', '#ff8a1f', '#8b55c9', '#ff5c8a', '#2ec4b6'][Math.floor(R(i + 9) * 8)]; return R(i) < .5 ? `<path transform="translate(${x} ${y})" d="M0 4 Q6 1 12 4 L13 20 Q6 22 -1 20Z" fill="${c}" ${L(.9)}/>` : `<rect x="${x}" y="${y + 2}" width="11" height="18" rx="1.5" fill="${c}" ${L(.9)}/>`; };
      s += `<g><rect x="40" y="48" width="74" height="138" fill="#cfd9dd" ${L(1.6)}/>` + [0, 1, 2, 3].map(r => `<rect x="42" y="${52 + r * 32}" width="70" height="30" fill="#f4f7f8"/>` + Array.from({ length: 5 }, (_, i) => prod(46 + i * 13.5, 56 + r * 32, r * 7 + i)).join('') + `<rect x="42" y="${78 + r * 32}" width="70" height="5" fill="#fbd34d"/>`).join('') + `</g>`;
      // ตู้ไอศกรีม (ขวา)
      s += `<g transform="translate(318 186)"><rect x="-38" y="-34" width="76" height="34" rx="4" fill="#fff" ${L(1.6)}/><rect x="-34" y="-46" width="68" height="14" rx="3" fill="${lg([[0, '#e9f8ff'], [1, '#bfe6fa']])}" ${L(1.2)}/>${[-26, -14, -2, 10, 22].map((x, i) => `<rect x="${x}" y="-44" width="9" height="10" rx="2" fill="${['#ff8fb0', '#8b55c9', '#ffd54a', '#3fae5a', '#ff8a1f'][i]}"/>`).join('')}<rect x="-30" y="-24" width="60" height="12" rx="2" fill="#3b8bff"/><text y="-15" text-anchor="middle" font-size="7" font-weight="800" fill="#fff" font-family="Anuphan,sans-serif">ไอศกรีม</text></g>`;
      // ตู้แช่เครื่องดื่มผนังขวา (มุมเอียง)
      s += `<g><path d="M296 44 L356 34 V170 L296 160Z" fill="#39444b" ${L(1.6)}/><path d="M300 50 L352 42 V164 L300 156Z" fill="${lg([[0, '#e9f8ff'], [1, '#a9dcf5']])}"/>` + [0, 1, 2, 3].map(r => `<path d="M300 ${78 + r * 26} L352 ${72 + r * 26}" stroke="#86b9d4" stroke-width="2"/>` + [0, 1, 2, 3].map(i => `<rect x="${304 + i * 12}" y="${62 + r * 26 - i * 1.6}" width="7" height="16" rx="2.4" fill="${['#e53935', '#3fae5a', '#f2c230', '#3b8bff', '#fff'][(i + r) % 5]}" ${L(.7)}/>`).join('')).join('') + `<path d="M310 48 L326 160" stroke="#fff" stroke-width="4" opacity=".35"/></g>`;
      // คนเลือกของ + คิวถือตะกร้า
      s += `<rect y="186" width="${W}" height="34" fill="${lg([[0, '#f2f5f6'], [.12, '#d5dde0'], [1, '#aebbc0']])}"/><path d="M0 186 H400" stroke="#fff" stroke-width="1.6"/>`;
      s += stand(52, 112, 193, 62) + stand(54, 300, 195, 62);
    }

    if (k === 'chow') {
      spot = '#ffd98a'; spotA = .26;
      // ในร้าน (ตึกแถว) มองออกไปหน้าร้าน: ถนนกลางวัน ตึกแถวไม้ฝั่งตรงข้าม เสาไฟสายพันกัน
      s += `<rect width="${W}" height="${H}" fill="#5a3a22"/><rect x="62" y="30" width="276" height="158" fill="${lg([[0, '#9fd4ff'], [.5, '#dff1ff'], [1, '#fff4dc']])}"/>`;
      s += [[56, 70, '#c98a4a', '#2e7d6a'], [126, 64, '#e0c08a', '#8a3a2a'], [190, 72, '#b97a44', '#2e5f8a'], [262, 80, '#d8b27a', '#3f7d2a']].map(([x, w, c, sh]) => `<rect x="${x}" y="54" width="${w}" height="96" fill="${c}"/><rect x="${x}" y="54" width="${w}" height="6" fill="#7a4a2a"/>` + [0, 1].map(j => `<rect x="${x + 8 + j * (w / 2 - 4)}" y="66" width="${w / 2 - 12}" height="22" fill="${sh}"/><path d="M${x + 8 + j * (w / 2 - 4) + (w / 2 - 12) / 2} 66 v22" stroke="#00000055"/>`).join('') + `<rect x="${x + 4}" y="96" width="${w - 8}" height="10" fill="#fff" opacity=".85"/><rect x="${x + 4}" y="110" width="${w - 8}" height="40" fill="#3a3030" opacity=".55"/>`).join('');
      s += `<g transform="translate(110 150)"><circle cy="-46" r="22" fill="#4f9a3a"/><circle cx="14" cy="-56" r="15" fill="#5fb04a"/><circle cx="-14" cy="-52" r="14" fill="#3f8f32"/><path d="M0 -26 V0" stroke="#6b4a2a" stroke-width="5"/></g><path d="M262 40 V150" stroke="#9a9a9a" stroke-width="4"/><path d="M250 50 h24" stroke="#8a8a8a" stroke-width="3"/><g fill="none" stroke="#2a2a2a" stroke-width="1">${[0, 1, 2, 3, 4].map(i => `<path d="M62 ${44 + i * 3} Q160 ${62 + i * 4} 262 ${48 + i * 2} T338 ${50 + i * 4}"/>`).join('')}<path d="M256 54 q10 8 0 14 q-10 6 4 12 q10 4 -2 8"/></g>`;
      s += `<rect x="62" y="148" width="276" height="22" fill="#b8b2a8"/>${Array.from({ length: 6 }, (_, i) => `<rect x="${66 + i * 48}" y="158" width="24" height="2" fill="#fff" opacity=".7"/>`).join('')}<rect x="62" y="170" width="276" height="18" fill="#d8d0c0"/><g transform="translate(296 170)"><circle cx="-12" r="6" fill="#333"/><circle cx="12" r="6" fill="#333"/><path d="M-14 -6 h22 l6 -10 h-8 l-4 4 h-16z" fill="#2e6fd1" ${L(1)}/><rect x="-10" y="-12" width="12" height="4" rx="2" fill="#222"/></g>`;
      s += `<g ${clip(62, 30, 276, 158)}>${lane(157, 0, 27, [['car', '#ffd54a', '#3fae5a'], ['moto', '#e53935'], ['car', '#8fb0d8']], .85)}${lane(168, 1, 33, [['moto', '#3fae5a', '#e0457b'], ['bus', '#e07a2a', '#fff4e0'], ['car', '#ff5fa2', '#ff5fa2']])}${runners(178, 50)}${walker(66, 183, 50, { t: 18 })}</g>`;
      s += haze('#fff8e8', .18).replace('<rect ', '<rect x="62" y="30" width="276" height="158" ').replace(` width="${W}" height="${H}"`, '');
      // ประตูเหล็กยืดพับข้างๆ + วงกบ + ขนมแขวนหน้าร้าน
      s += [[62, 16], [322, 16]].map(([x, w]) => `<rect x="${x}" y="30" width="${w}" height="158" fill="#8a9096"/>` + Array.from({ length: 13 }, (_, i) => `<path d="M${x} ${34 + i * 12} l${w} 6 l-${w} 6" stroke="#5a6066" stroke-width="1.4" fill="none"/>`).join('')).join('') + `<rect x="50" y="22" width="300" height="10" fill="#3e6b5a" ${L(1.2)}/><rect x="50" y="22" width="12" height="166" fill="#3e6b5a"/><rect x="338" y="22" width="12" height="166" fill="#3e6b5a"/>`;
      s += [112, 124, 280, 292].map((x, c) => `<path d="M${x} 32 V${84 + (c % 2) * 12}" stroke="#555" stroke-width="1"/>` + Array.from({ length: 4 + (c % 2) }, (_, i) => `<g transform="translate(${x} ${36 + i * 12}) rotate(${(R(i + c * 9) - .5) * 14})" opacity=".95"><g class="mkg-swing sm" style="animation-delay:-${(i * .4 + c).toFixed(1)}s"><path d="M-5 0 h10 l-1 10 h-8z" fill="${['#ff5c8a', '#f2c230', '#3fae5a', '#ff8a1f', '#3b8bff'][(i + c) % 5]}" ${L(.9)}/><circle cy="5" r="2" fill="#fff" opacity=".85"/></g></g>`).join('')).join('');
      // ชั้นของข้างร้าน (ซ้าย)
      s += `<g><rect x="40" y="70" width="58" height="118" fill="#8a5a2b" ${L(1.4)}/>` + [0, 1, 2].map(r => `<rect x="43" y="${74 + r * 36}" width="52" height="32" fill="#6e4422"/><rect x="40" y="${104 + r * 36}" width="58" height="4" fill="#a8723f"/>` + (r === 0 ? [0, 1, 2].map(i => `<rect x="${46 + i * 16}" y="82" width="13" height="22" rx="3" fill="rgba(240,250,255,.55)" ${L(.9)}/><rect x="${47 + i * 16}" y="79" width="11" height="4" rx="1" fill="#e53935"/><circle cx="${52 + i * 16}" cy="97" r="2.6" fill="#ff5c8a"/><circle cx="${55 + i * 16}" cy="92" r="2.6" fill="#f2c230"/>`).join('') : r === 1 ? [0, 1, 2, 3].map(i => `<rect x="${45 + i * 12.5}" y="114" width="11" height="16" rx="1" fill="${['#ffd54a', '#e53935', '#ffd54a', '#3fae5a'][i]}" ${L(.8)}/>`).join('') : [0, 1, 2, 3].map(i => `<path d="M${48 + i * 12} 150 h6 v4 q4 2 4 6 v12 h-14 v-12 q0 -4 4 -6z" fill="${['#7a3b12', '#2a1a10', '#7a3b12', '#e0b23a'][i]}" ${L(.8)}/>`).join(''))).join('') + `</g><g transform="translate(84 40) scale(.6)"><rect x="-20" width="40" height="50" fill="#fff" ${L(1.4)}/><rect x="-20" width="40" height="11" fill="#e53935" ${L(1.4)}/><text y="9" text-anchor="middle" font-size="7.5" font-family="Anuphan,sans-serif" font-weight="800" fill="#fff">ธันวาคม</text><text y="34" text-anchor="middle" font-size="17" font-family="Anuphan,sans-serif" font-weight="800">2569</text></g>`;
      // ตู้แช่เก่า (ขวา) แช่เก๊กฮวย น้ำแดง น้ำอัดลม · แมวกวักบนตู้
      s += `<g transform="translate(300 72)"><rect x="-4" y="112" width="58" height="6" fill="#000" opacity=".25"/><rect width="50" height="114" rx="9" fill="${lg([[0, '#f3ece0'], [1, '#d8cdb8']], 1, 0)}" ${L(1.8)}/><rect x="4" y="6" width="42" height="12" rx="3" fill="#c94a3a"/><text x="25" y="15" text-anchor="middle" font-size="7.5" font-weight="800" fill="#fff" font-family="Anuphan,sans-serif">เย็นฉ่ำ</text><rect x="5" y="22" width="40" height="82" rx="4" fill="${lg([[0, '#e2f3ff'], [1, '#b6d9ee']])}" ${L(1.2)}/>${[0, 1, 2].map(r => `<path d="M7 ${48 + r * 26} h36" stroke="#8ab4cc" stroke-width="1.6"/>` + [0, 1, 2, 3].map(i => { const kind = (i + r) % 4, c = ['#e0b23a', '#c62828', '#2e7d32', '#e0b23a'][kind]; return `<rect x="${9 + i * 9}" y="${31 + r * 26}" width="6" height="17" rx="2" fill="${c}" ${L(.7)}/><rect x="${10 + i * 9}" y="${28 + r * 26}" width="4" height="4" fill="${kind === 1 ? '#ffd54a' : '#2e7d32'}" ${L(.5)}/>`; }).join('')).join('')}<path d="M12 26 L24 100" stroke="#fff" stroke-width="3" opacity=".4"/><rect x="40" y="52" width="3" height="24" rx="1.5" fill="#b0b0b0"/><circle cx="12" cy="108" r="1.6" fill="#a8642a" opacity=".7"/><circle cx="38" cy="10" r="1.4" fill="#a8642a" opacity=".6"/></g>`;
      s += `<g transform="translate(325 60)"><rect x="-10" y="-2" width="20" height="14" rx="6" fill="#fffaf0" ${L(1.2)}/><circle cy="-10" r="9" fill="#fffaf0" ${L(1.2)}/><path d="M-8 -14 l2 -7 5 4 M8 -14 l-2 -7 -5 4" fill="#fffaf0" ${L(1.1)}/><path d="M-4 -11 q1.5 1 3 0 M1 -11 q1.5 1 3 0" stroke="${K}" stroke-width=".9" fill="none"/><path d="M-9 0 h18" stroke="#e53935" stroke-width="2.4"/><circle cy="3" r="2" fill="#f2c230"/><g class="mkg-beckon"><path d="M8 2 Q13 -2 12 -11" stroke="${K}" stroke-width="4.6" stroke-linecap="round" fill="none"/><path d="M8 2 Q13 -2 12 -11" stroke="#fffaf0" stroke-width="2.6" stroke-linecap="round" fill="none"/></g></g>`;
      // ไฟหลอดห้อย + ลูกค้าคนอื่นเลือกของหน้าตู้ / เดินผ่านหน้าร้าน
      s += glow(200, 24, 50, '#ffe2a0', .6) + `<g transform="translate(200 0)"><g class="mkg-swing sm"><path d="M0 0 V18" stroke="#333" stroke-width="1"/><circle cy="22" r="5" fill="#fff6d0" ${L(.8)}/></g></g>`;
      s += `<rectt y="186" width="${W}" height="34" fill="${lg([[0, '#9a948a'], [1, '#6a645a']])}"/>${stand(61, 160, 194, 60)}<g transform="translate(116 188)"><path d="M-20 0 Q-22 -22 -14 -27 h28 Q22 -22 20 0z" fill="#f2ead8" ${L(1.3)}/><rect x="-12" y="-19" width="24" height="10" rx="2" fill="#2e7d32"/><text y="-11.5" text-anchor="middle" font-size="6" font-weight="800" fill="#fff" font-family="Anuphan,sans-serif">ข้าวหอม</text></g>`;
    }

    if (k === 'veg') {
      spot = '#fff1c8'; spotA = .26;
      // ทางเดินในตลาดสด: หลังคาสังกะสี โครงเหล็ก หลอดไฟห้อย
      s += `<rect width="${W}" height="${H}" fill="${lg([[0, '#5a5048'], [.3, '#cdbb98'], [1, '#e6d6b2']])}"/><rect width="${W}" height="30" fill="${lg([[0, '#9aa3a8'], [1, '#6e777c']])}"/>${Array.from({ length: 20 }, (_, i) => `<path d="M${i * 20} 0 V30" stroke="#c8d0d4" stroke-width="2" opacity=".6"/>`).join('')}<path d="M0 30 L200 48 L400 30 M0 30 H400 M100 39 L100 30 M300 39 L300 30" stroke="#3a3a3a" stroke-width="2" fill="none"/><g opacity=".22" fill="#fff8d8"><path d="M150 30 h22 l40 160 h-40z"/><path d="M258 30 h16 l30 160 h-30z"/></g>`;
      // แผงไกลๆ (จาง)
      s += [[60, '#e5484d'], [140, '#3b8bff'], [220, '#f2c230'], [300, '#3fae5a']].map(([x, c]) => `<rect x="${x}" y="78" width="70" height="40" fill="#efe2c6"/><rect x="${x}" y="74" width="70" height="8" fill="${c}"/>${[0, 1, 2, 3].map(i => `<circle cx="${x + 12 + i * 15}" cy="110" r="6" fill="${['#ff9a1a', '#e5484d', '#6bbf4e', '#f2c230'][(i + x) % 4]}"/>`).join('')}`).join('') + haze('#e6d6b2', .45);
      // แผงฝั่งตรงข้าม: ผลไม้ (ซ้าย) · ของแห้ง + ตู้แช่เก่าขายน้ำ (ขวา)
      s += stand(71, 136, 160, 60);   // แม่ค้าแผงตรงข้าม ยืนหลังแผง (แผงบังช่วงล่าง)
      s += `<g><rect x="44" y="132" width="120" height="44" fill="#b07a44" ${L(1.4)}/><rect x="40" y="126" width="128" height="8" fill="#8a5a2b" ${L(1.2)}/>` + [[62, '#ff9a1a'], [96, '#e53935'], [130, '#f2c230']].map(([x, c]) => [[0, 0], [-8, 0], [8, 0], [-4, -7], [4, -7], [0, -13]].map(([dx, dy]) => `<circle cx="${x + dx}" cy="${124 + dy}" r="5" fill="${c}" ${L(.8)}/>`).join('')).join('') + `<rect x="70" y="138" width="40" height="12" rx="2" fill="#d9b98a" ${L(1)}/><text x="90" y="147" text-anchor="middle" font-size="7" font-weight="800" fill="#3a2410" font-family="Itim,Anuphan,sans-serif">ส้ม โลละ 60</text>${glow(104, 96, 40, '#ff6a5a', .3)}<path d="M104 48 V86" stroke="#333" stroke-width="1"/><path d="M96 86 h16 l-3 8 h-10z" fill="#e53935" ${L(1)}/></g>`;
      s += `<g><rect x="240" y="96" width="56" height="80" fill="#8a5a2b" ${L(1.4)}/>` + [0, 1, 2].map(r => `<rect x="243" y="${100 + r * 25}" width="50" height="22" fill="#6e4422"/>` + [0, 1, 2].map(i => `<path d="M${246 + i * 16} ${121 + r * 25} q0 -14 6 -16 q6 2 6 16z" fill="${['#f4ecd8', '#e3c27a', '#c8a07a'][(i + r) % 3]}" ${L(.8)}/>`).join('')).join('') + `</g><g transform="translate(298 82)"><rect width="46" height="94" rx="8" fill="${lg([[0, '#f3ece0'], [1, '#d4c8b0']], 1, 0)}" ${L(1.6)}/><rect x="4" y="5" width="38" height="10" rx="2" fill="#2e7d6a"/><rect x="5" y="19" width="36" height="66" rx="3" fill="${lg([[0, '#e2f3ff'], [1, '#b6d9ee']])}" ${L(1)}/>${[0, 1].map(r => `<path d="M7 ${48 + r * 24} h32" stroke="#8ab4cc" stroke-width="1.4"/>` + [0, 1, 2, 3].map(i => `<rect x="${9 + i * 8}" y="${32 + r * 24}" width="5.5" height="15" rx="2" fill="${['#e0b23a', '#d8f0ff', '#e0b23a', '#c62828'][(i + r) % 4]}" ${L(.6)}/>`).join('')).join('')}<path d="M10 22 L20 84" stroke="#fff" stroke-width="3" opacity=".4"/></g>`;
      // ทางเดินพื้นปูนเปียก
      s += `<rect y="176" width="${W}" height="14" fill="#9a958c"/><ellipse cx="150" cy="182" rx="30" ry="3" fill="#fff" opacity=".25"/><ellipse cx="290" cy="184" rx="22" ry="2.4" fill="#fff" opacity=".22"/>`;
      // คนเดินในตลาด + คิว
      s += walker(74, 181, 54, { t: 30, rev: 1 }) + runners(183, 54) + stand(73, 222, 185, 60) + basket(237, 166) + stand(75, 338, 186, 60) + walker(72, 188, 60, { t: 24 });
      // หลอดไฟห้อยของตลาด
      s += [120, 290].map(x => `<path d="M${x} 38 V54" stroke="#333" stroke-width="1"/>` + glow(x, 58, 34, '#ffe2a0', .55) + `<circle cx="${x}" cy="58" r="4.4" fill="#fff6d0" ${L(.8)}/>`).join('');
      // กันสาดแผงเรา (บน) + กล้วยหวี + ตาชั่งแขวน (ฝั่งเรา)
      s += `${scallop(22, 9, 8, '#2e8b3d', '#f7fff4')}<rect width="${W}" height="22" fill="${lg([[0, '#fff', .15], [1, '#000', .15]])}"/>`;
      s += `<g transform="translate(70 26)"><g class="mkg-swing sm"><path d="M0 0 V10" ${L(1.4)}/><path d="M0 10 V28" stroke="#6b4a2a" stroke-width="3"/>${[[-14, 16, -30], [-6, 20, -15], [4, 21, 5], [13, 18, 22], [-10, 32, -24], [0, 35, -2], [10, 33, 18]].map(([x, y, a]) => `<path transform="translate(${x} ${y}) rotate(${a})" d="M0 0 Q8 10 4 25 Q-5 15 -4 2Z" fill="${lg([[0, '#ffe066'], [1, '#e8b92a']], 1, 0)}" ${L(1)}/>`).join('')}</g></g><g transform="translate(332 24)"><g class="mkg-swing sm" style="animation-delay:-1.2s"><path d="M0 0 V12" ${L(1.4)}/><circle cy="27" r="15" fill="#e53935" ${L(1.8)}/><circle cy="27" r="10.5" fill="#fff" ${L(1.1)}/><path d="M0 27 L5 22" stroke="#e53935" stroke-width="1.6"/><path d="M0 42 V48 M-14 48 h28 l-5 9 h-18z" fill="#cfd8dc" ${L(1.2)}/></g></g>`;
      s += `<rect y="190" width="${W}" height="30" fill="${lg([[0, '#9b6a3a'], [1, '#6b4422']])}"/>`;
    }

    if (k === 'tea') {
      spot = '#ffd6e6'; spotA = .3;
      // ที่นั่งในร้าน + กระจกเห็นถนนตอนเย็น
      s += `<rect width="${W}" height="${H}" fill="${lg([[0, '#ffe3ec'], [1, '#ffd0e0']])}"/><rect y="132" width="${W}" height="56" fill="${lg([[0, '#d9a67a'], [1, '#b8845a']])}"/><path d="M0 132 H400" stroke="#8a5a3a" stroke-width="2"/>${Array.from({ length: 20 }, (_, i) => `<path d="M${i * 20} 134 V188" stroke="#a8744a" stroke-width="1"/>`).join('')}`;
      s += `<g><rect x="74" y="34" width="252" height="92" fill="${lg([[0, '#ff9d6b'], [.5, '#ffc7a0'], [1, '#ffe6c8']])}"/>` + glow(250, 92, 30, '#fff3c0', .8) + [[74, 46, '#c46a6a', 56], [120, 56, '#b45a6a', 46], [176, 40, '#a85a72', 62], [216, 60, '#c47070', 50], [276, 50, '#b25e6e', 58]].map(([x, w, c, t]) => `<rect x="${x}" y="${t}" width="${w}" height="${126 - t}" fill="${c}" opacity=".75"/>` + [0, 1].map(f => `<rect x="${x + 6}" y="${t + 6 + f * 16}" width="${w - 12}" height="8" fill="#ffe0a0" opacity=".7"/>`).join('')).join('') + `<rect x="74" y="112" width="252" height="14" fill="#6a5560" opacity=".7"/><g ${clip(74, 34, 252, 92)}>${lane(124, 1, 29, [['car', '#ff5fa2', '#ff5fa2'], ['bus', '#3f7fc0', '#fff4e0'], ['moto', '#ff5c8a'], ['car', '#f4f0e6']], .8)}${walker(86, 126, 42, { t: 17, op: .9 })}</g><rect x="74" y="34" width="252" height="92" fill="#fff" opacity=".18"/><path d="M110 36 L140 124 M124 36 L154 124 M250 36 L280 124" stroke="#fff" stroke-width="5" opacity=".3"/><rect x="74" y="34" width="252" height="92" fill="none" stroke="#fff" stroke-width="6"/><path d="M158 34 V126 M242 34 V126" stroke="#fff" stroke-width="4"/><g transform="translate(200 62)" fill="none" stroke="#fff" stroke-width="2" opacity=".9"><path d="M-9 -12 h18 l-2 22 h-14z M3 -12 l4 -8"/><circle cx="-3" cy="5" r="1.4"/><circle cx="2" cy="6" r="1.4"/></g><text x="200" y="88" text-anchor="middle" font-size="10" font-family="Itim,Anuphan,sans-serif" fill="#fff" opacity=".95">ชานมไข่มุก</text></g>`;
      // โคมไฟห้อย
      s += [118, 282].map(x => `<path d="M${x} 0 V16" stroke="#5a3a2a" stroke-width="1.2"/>` + glow(x, 26, 40, '#ffe7a8', .7) + `<path d="M${x - 12} 28 Q${x} 10 ${x + 12} 28Z" fill="#f2c230" ${L(1.3)}/><circle cx="${x}" cy="29" r="3" fill="#fff8d0"/>`).join('');
      // โต๊ะ + แมวนั่งดูดชา
      const table = (x, y, dl) => `<g transform="translate(${x} ${y})"><ellipse rx="26" ry="6" fill="#fff" ${L(1.3)}/><path d="M0 6 V26 M-10 26 h20" ${L(1.6)}/><g class="mkg-sip" style="animation-delay:-${dl || 0}s"><path d="M-8 -14 h9 l-1 13 h-7z" fill="#e8762b" ${L(.9)}/><path d="M-3 -14 l3 -6" stroke="#ff5c8a" stroke-width="1.6"/></g><path d="M8 -12 h8 l-1 11 h-6z" fill="#c8a07a" ${L(.9)}/><circle cx="11" cy="-4" r="1.2" fill="#3a2010"/><circle cx="13" cy="-3" r="1.2" fill="#3a2010"/></g>`;
      s += stand(81, 114, 187, 66, { seat: '#fff' }) + table(114, 162) + stand(83, 292, 187, 66, { seat: '#fff' }) + table(292, 162, 3);
      // ต้นไม้ + คิว
      s += `<g transform="translate(52 188)">${[[-14, -40, -30], [0, -50, 0], [14, -42, 28], [-6, -30, -12], [8, -30, 16]].map(([x, y, a]) => `<ellipse transform="translate(${x} ${y}) rotate(${a})" rx="8" ry="14" fill="#3fae5a" ${L(1.2)}/>`).join('')}<path d="M-14 -22 h28 l-4 22 h-20z" fill="#fff" ${L(1.4)}/><path d="M-14 -14 h28" stroke="#ff8fb1" stroke-width="3"/></g>`;
      s += `<rect y="188" width="${W}" height="32" fill="${lg([[0, '#f6e4d2'], [1, '#d9b896']])}"/><path d="M0 188 H400" stroke="#fff" stroke-width="1.4"/>`;
    }

    if (k === 'fair') {
      const f = fair || 'fair';
      const night = !/^(water|mother|kids|valentine|father)$/.test(f);
      const sky = { fair: ['#120f3a', '#4a2a7a', '#8a3a6a'], water: ['#7cc8ff', '#c9ecff', '#fff6d8'], halloween: ['#140d26', '#3a1a4a', '#7a3a1a'], xmas: ['#0a1f2e', '#163d4a', '#2a5a5a'], valentine: ['#ff9dbb', '#ffc8d8', '#fff0f4'], newyear: ['#0b0f33', '#2a246a', '#5a2f7a'], mother: ['#9cc4ff', '#cfe2ff', '#f2f7ff'], pride: ['#1f1450', '#4a2a8a', '#8a3a7a'], father: ['#ffd35c', '#ffe9a0', '#fff8e0'], cny: ['#3a0808', '#7a1414', '#b82020'], loy: ['#06102a', '#0f2350', '#1f3a6a'], kids: ['#9fdcff', '#d6f1ff', '#fffbe6'] }[f] || ['#120f3a', '#4a2a7a', '#8a3a6a'];
      const cols = f === 'pride' ? RB : f === 'father' ? ['#f2c230', '#ffffff'] : f === 'cny' ? ['#f2c230', '#e53935'] : f === 'water' ? ['#3b8bff', '#ffffff', '#3fae5a'] : f === 'mother' ? ['#5b8def', '#ffffff'] : f === 'valentine' ? ['#ff4f7a', '#ffffff', '#ff9dbb'] : f === 'xmas' ? ['#e53935', '#2e7d32', '#f2c230'] : f === 'halloween' ? ['#ff8a1f', '#5a2a7a'] : ['#e53935', '#f2c230', '#3b8bff', '#3fae5a'];
      s += `<rect width="${W}" height="${H}" fill="${lg([[0, sky[0]], [.6, sky[1]], [1, sky[2]]])}"/>`;
      if (night) s += Array.from({ length: 34 }, (_, i) => `<circle cx="${(R(i) * 400).toFixed(0)}" cy="${(R(i + 40) * 110).toFixed(0)}" r="${(.5 + R(i + 80) * 1.1).toFixed(1)}" fill="#fff" opacity="${(.4 + R(i + 7) * .6).toFixed(2)}"/>`).join('');
      else s += glow(330, 40, 80, '#fffbe0', .9) + [[60, 56], [240, 36], [150, 80]].map(([x, y]) => `<g fill="#fff" opacity=".9"><ellipse cx="${x}" cy="${y}" rx="26" ry="10"/><ellipse cx="${x + 14}" cy="${y - 7}" rx="15" ry="11"/><ellipse cx="${x - 12}" cy="${y - 4}" rx="12" ry="8"/></g>`).join('');
      // ชิงช้าสวรรค์ไกลๆ
      if (/^(fair|newyear|kids|pride|valentine)$/.test(f)) s += glow(316, 92, 86, night ? '#ffcf6b' : '#ffffff', night ? .3 : .25) + `<g transform="translate(316 92)" opacity="${night ? .9 : .65}"><g class="mkg-spin"><circle r="62" fill="none" stroke="${night ? '#ffd98a' : '#fff'}" stroke-width="2.4"/><circle r="10" fill="none" stroke="${night ? '#ffd98a' : '#fff'}" stroke-width="2"/>${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6, x = (Math.cos(a) * 62).toFixed(1), y = (Math.sin(a) * 62).toFixed(1); return `<path d="M0 0 L${x} ${y}" stroke="${night ? '#ffd98a' : '#fff'}" stroke-width="1.2"/><g transform="translate(${x} ${y})"><g class="mkg-cabin"><path d="M0 0 V2" stroke="${night ? '#ffd98a' : '#fff'}" stroke-width="1"/><rect x="-6" y="1" width="12" height="10" rx="3" fill="${cols[i % cols.length]}" ${L(.8)}/></g></g>${night ? `<circle cx="${x}" cy="${y}" r="2" fill="#fff6c0"/>` : ''}`; }).join('')}</g><path d="M-34 108 L0 0 L34 108" stroke="${night ? '#ffd98a' : '#fff'}" stroke-width="3" fill="none"/></g>`;
      // เต็นท์ร้านอื่นด้านหลัง
      s += [[-10, cols[0]], [70, cols[1 % cols.length]], [250, cols[2 % cols.length]]].map(([x, c]) => `<g opacity="${night ? .75 : .6}"><path d="M${x} 150 L${x + 40} 116 L${x + 80} 150z" fill="${c}"/><path d="M${x + 20} 133 L${x + 40} 116 L${x + 60} 133" stroke="#fff" stroke-width="3" fill="none" opacity=".6"/><rect x="${x + 6}" y="150" width="68" height="34" fill="${night ? '#2a1f40' : '#f2e6cc'}"/>${night ? glow(x + 40, 160, 26, '#ffcf6b', .45) : ''}</g>`).join('');
      if (night) s += bokeh(12, ['#ffcf6b', '#ff7aa8', '#7ad7ff', '#fff2b0'], 110, 170, 21);
      if (f === 'pride') s += `<g opacity=".95">${RB.map((col, i) => `<path d="M-4 ${70 + i * 5} Q200 ${40 + i * 5} 404 ${70 + i * 5}" stroke="${col}" stroke-width="5" fill="none"/>`).join('')}</g>` + [70, 330].map(x => `<g transform="translate(${x} 100)"><path d="M0 0 V60" ${L(1.4)}/>${RB.map((c, i) => `<rect x="1" y="${i * 4}" width="30" height="4" fill="${c}"/>`).join('')}<rect x="1" width="30" height="24" fill="none" ${L(1)}/></g>`).join('');
      if (f === 'loy') s += glow(320, 46, 60, '#fff3b8', .55) + `<circle cx="320" cy="46" r="22" fill="#fff8d6"/><circle cx="313" cy="41" r="4" fill="#efe4b8"/><circle cx="326" cy="52" r="3" fill="#efe4b8"/><rect y="150" width="${W}" height="70" fill="${lg([[0, '#163a6a'], [1, '#0a1c3a']])}"/><path class="mkg-shim" d="M300 152 h40 M290 162 h60 M306 172 h28" stroke="#fff6c0" stroke-width="2" opacity=".5"/>` + [[60, 168], [150, 160], [240, 172]].map(([x, y]) => glow(x, y - 16, 22, '#ffb347', .6) + `<g transform="translate(${x} ${y})"><g class="mkg-float" style="animation-delay:-${(x / 60).toFixed(1)}s"><path d="M-16 0 q16 8 32 0 l-4 -6 h-24z" fill="#3f8f32" ${L(1)}/>${[-10, -4, 2, 8].map(px => `<path d="M${px} -6 l3 -8 3 8z" fill="#5fb04a" ${L(.6)}/>`).join('')}<circle cy="-10" r="3" fill="#ff6fa0"/><path d="M0 -12 V-20" stroke="#fff" stroke-width="2"/><path class="mkg-flame" d="M0 -20 q-2 -4 0 -7 q2 3 0 7z" fill="#ffcc4d"/></g></g>`).join('');
      if (f === 'water') s += [40, 120, 210, 290, 360, 80, 250].map((x, i) => `<g class="mkg-drop" style="--t:${(1.6 + R(i) * 1.2).toFixed(1)}s;animation-delay:-${(R(i + 4) * 2).toFixed(1)}s"><path d="M${x} ${40 + (i % 3) * 14} q6 13 0 20 q-6 -7 0 -20z" fill="#5fb6ff" opacity=".8"/></g>`).join('') + `<g transform="translate(60 150)" opacity=".9"><path d="M-30 0 h60 l-6 30 h-48z" fill="#3b8bff" ${L(1.2)}/><path d="M-28 4 h56" stroke="#9fd2ff" stroke-width="3"/></g>`;
      if (f === 'cny') s += [50, 130, 270, 350].map((x, i) => glow(x, 78, 30, '#ff4a2a', .55) + `<g transform="translate(${x} ${70 + (i % 2) * 8 - 34})"><g class="mkg-swing" style="animation-delay:-${i * .7}s"><g transform="translate(0 34)"><path d="M0 -34 V-18" stroke="#f2c230" stroke-width="1.6"/><ellipse rx="17" ry="18" fill="${lg([[0, '#ff6040'], [1, '#c41616']], 1, 0)}" stroke="#f2c230" stroke-width="2"/><path d="M-9 -16 Q-13 0 -9 16 M9 -16 Q13 0 9 16" stroke="#f2c230" stroke-width="1" fill="none"/><text y="5" text-anchor="middle" font-size="13" font-weight="800" fill="#f2c230" font-family="serif">福</text><path d="M-3 18 v8 M0 18 v10 M3 18 v8" stroke="#f2c230" stroke-width="1.2"/></g></g></g>`).join('');
      if (f === 'father') s += [[46, 150], [354, 150], [90, 160], [310, 160]].map(([x, y], i) => `<g transform="translate(${x} ${y})"><path d="M0 0 V-40" stroke="#3f8f32" stroke-width="3"/><ellipse cx="-6" cy="-20" rx="5" ry="12" fill="#4fa34a" transform="rotate(-20 -6 -20)"/>${[0, 1, 2, 3, 4].map(j => `<ellipse rx="5" ry="10" transform="translate(0 -44) rotate(${j * 72}) translate(0 -7)" fill="#f2c230" ${L(.8)}/>`).join('')}<circle cy="-44" r="3" fill="#e8762b"/></g>`).join('') + [130, 270].map(x => `<g transform="translate(${x} 74)"><path d="M0 0 V40" ${L(1.4)}/><path d="M1 0 h28 v18 h-28z" fill="#f2c230" ${L(1.2)}/></g>`).join('');
      if (f === 'mother') s += `<g>${Array.from({ length: 9 }, (_, i) => `<circle cx="${30 + i * 42}" cy="${74 + Math.sin(i / 8 * Math.PI) * 14}" r="6" fill="#fff" ${L(.8)}/><circle cx="${30 + i * 42}" cy="${74 + Math.sin(i / 8 * Math.PI) * 14}" r="2" fill="#f2f0d0"/>`).join('')}<path d="M30 74 Q200 102 366 74" stroke="#3f8f32" stroke-width="1.2" fill="none"/></g>`;
      if (f === 'kids') s += [[60, '#ff5c8a'], [96, '#f2c230'], [300, '#3b8bff'], [340, '#3fae5a']].map(([x, c], i) => `<g transform="translate(${x} ${70 + (i % 2) * 14})"><path d="M0 16 q4 30 -2 70" stroke="#777" stroke-width="1" fill="none"/><ellipse rx="13" ry="16" fill="${c}" ${L(1.2)}/><ellipse cx="-4" cy="-6" rx="3" ry="5" fill="#fff" opacity=".5"/></g>`).join('');
      if (f === 'valentine') s += [[50, 80], [110, 60], [290, 70], [350, 90], [200, 50]].map(([x, y], i) => `<path transform="translate(${x} ${y}) scale(${.8 + (i % 2) * .4})" d="M0 6 C-12 -4 -6 -14 0 -7 C6 -14 12 -4 0 6Z" fill="${i % 2 ? '#ff4f7a' : '#fff'}" ${L(1)}/>`).join('');
      if (f === 'xmas') s += Array.from({ length: 34 }, (_, i) => `<circle class="mkg-snow" style="--t:${(6 + R(i) * 5).toFixed(1)}s;animation-delay:-${(R(i + 9) * 10).toFixed(1)}s" cx="${(R(i + 3) * 400).toFixed(0)}" cy="${(R(i + 60) * 60 - 40).toFixed(0)}" r="${(1 + R(i) * 1.8).toFixed(1)}" fill="#fff" opacity=".85"/>`).join('') + `<g transform="translate(340 150)"><path d="M0 -70 L26 -20 h-10 L34 14 h-68 l18 -34 h-10z" fill="#2e7d32" ${L(1.6)}/>${[[-8, -36, '#e53935'], [10, -14, '#f2c230'], [-14, 4, '#3b8bff'], [16, 6, '#e53935']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="3" fill="${c}" ${L(.6)}/>`).join('')}<path d="M0 -78 l3 6 h6 l-5 4 2 6 -6 -4 -6 4 2 -6 -5 -4 h6z" fill="#f2c230" ${L(.8)}/><rect x="-6" y="14" width="12" height="10" fill="#7a4a2b"/></g>`;
      if (f === 'halloween') s += `<circle cx="320" cy="44" r="20" fill="#ffe7a8" opacity=".9"/>` + [[50, 168], [90, 172], [330, 170]].map(([x, y]) => `<g class="mkg-flick" style="animation-delay:-${(x / 70).toFixed(1)}s">` + glow(x, y - 8, 22, '#ff8a1f', .6) + '</g>' + `<g transform="translate(${x} ${y})"><ellipse cy="-10" rx="14" ry="11" fill="#ff8a1f" ${L(1.2)}/><path d="M-5 -14 l3 3 h-6z M5 -14 l3 3 h-6z M-6 -6 q6 4 12 0" fill="#ffe14d" stroke="#ffe14d"/><path d="M0 -21 v-5" stroke="#3f8f32" stroke-width="2.4"/></g>`).join('');
      if (f === 'newyear') s += [[70, 50, '#ffd54a'], [150, 30, '#ff5c8a'], [270, 40, '#7ad7ff']].map(([x, y, c], i) => `<g transform="translate(${x} ${y})"><g class="mkg-burst" style="animation-delay:-${i * 1.1}s">` + glow(0, 0, 30, c, .35) + `<g stroke="${c}" stroke-width="1.6" stroke-linecap="round">${Array.from({ length: 12 }, (_, i) => `<path d="M${(Math.cos(i * .524) * 6).toFixed(1)} ${(Math.sin(i * .524) * 6).toFixed(1)} L${(Math.cos(i * .524) * 18).toFixed(1)} ${(Math.sin(i * .524) * 18).toFixed(1)}"/>`).join('')}</g></g></g>`).join('');
      // ฝูงคนในลานงาน (ไกล = เงา · ใกล้ = แมวลูกค้าคนอื่น) + คิว
      s += `<rect y="168" width="${W}" height="24" fill="${lg(night ? [[0, '#16303c'], [1, '#24505c']] : [[0, '#c8b79c'], [1, '#a8957a']])}"/>`;
      s += `<g fill="${night ? '#1a1430' : '#8a7a90'}" opacity="${night ? .85 : .45}">${Array.from({ length: 16 }, (_, i) => { const x = 8 + i * 25 + R(i + 3) * 8, y = 166 + R(i) * 5; return `<circle cx="${x.toFixed(0)}" cy="${(y - 12).toFixed(0)}" r="7"/><path d="M${(x - 6).toFixed(0)} ${(y - 18).toFixed(0)} l2 -6 3 4 M${(x + 6).toFixed(0)} ${(y - 18).toFixed(0)} l-2 -6 -3 4"/><path d="M${(x - 10).toFixed(0)} ${(y + 4).toFixed(0)} q10 -17 20 0z M${(x - 7).toFixed(0)} ${(y + 3).toFixed(0)} h5 v7 h-6 v-2 h1z M${(x + 7).toFixed(0)} ${(y + 3).toFixed(0)} h-5 v7 h6 v-2 h-1z"/>`; }).join('')}</g>` + walker(99, 182, 52, { t: 34, rev: 1 }) + stand(91, 116, 187, 58) + stand(93, 292, 187, 58) + runners(188, 56) + walker(97, 189, 60, { t: 26 });
      // โครงซุ้ม: ระบายผ้า + เสาไม้ + หลอดไฟ
      s += `<path d="M18 30 V200 M382 30 V200" stroke="#8a5a2b" stroke-width="7"/><path d="M18 30 V200 M382 30 V200" stroke="${K}" stroke-width="1.2" opacity=".5"/>` + scallop(30, 10, 10, cols[0], cols[1 % cols.length]) + `<rect width="${W}" height="30" fill="${lg([[0, '#fff', .22], [1, '#000', .18]])}"/>` + Array.from({ length: 21 }, (_, i) => { const x = 4 + i * 19.6, y = 44 + Math.sin(i / 20 * Math.PI * 4) * 3, c = ['#ffe36b', '#ff8fb1', '#8fe3ff', '#b6ff8f'][i % 4]; return (night ? glow(x, y, 9, c, .6) : '') + `<circle cx="${x}" cy="${y}" r="2.8" fill="${c}" ${L(.7)} class="mkg-bulb" style="animation-delay:${(i % 4) * 0.25}s"/>`; }).join('') + `<path d="M0 42 Q100 50 200 42 T400 42" stroke="#2a2a2a" stroke-width="1" fill="none"/>`;
      s += `<rect y="190" width="${W}" height="30" fill="${lg([[0, '#b27a44'], [1, '#6e4422']])}"/>`;
    }

    // แสงส่องหลังแมว + ขอบมืด (ให้แมวเด่น)
    s += glow(200, 150, 130, spot, spotA) + `<rect width="${W}" height="${H}" fill="${rg([[0, '#000', 0], [.62, '#000', 0], [1, '#000', .32]])}"/>` + shade(196, 24, .28);
    return `<svg class="mkg-scene" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>${defs}</defs>${s}</svg>`;
  }

  window.MKCast = { fakePick, folkLift, boss, regBook, starGive, starItem, starItemName, starBook, starSeen, folkDeck, starPick, STARS, starOf, folkLoad, fansSvg, festGame, FEST_BIG, FOLK, FOLK_BOSS, REGULARS, random, cat, catFull, say, think, item, teaCup, skewer, tipIcon, money, scene, shops, FAIR, FAIR_BASE, fairOf, lunarFest, festNow, setLunar, dress, FEST_NAME, FEST_FIX, FEST_LUNAR, FEST_WIN, shopDef, POS, BREEDS, BODY, OUTFITS, ACC, POSES, LINES, THINK, STICK, COIN };
})();
