# บัญชีผู้ใช้ (acct.js · Account.gs · ไดรฟ์ของผู้ใช้)

(ย้ายมาจาก CLAUDE.md 2 ธ.ค. 2569 · เนื้อหาเดิมทุกบรรทัด)

- 🔐 **บัญชีผู้ใช้ (ขั้นที่ 2 แยกบัญชี)** · ไม่มีบัญชีในเครื่อง = หน้าต่าง "เข้าสู่ระบบด้วย LINE" (`hubLogin` ใน acct.js แทน hubConnect · ลิงก์ส่วนตัวแบบเดิมยังวางได้) → `hk.html?login=1&back=<หน้า>` (LIFF ใช้ได้นอก LINE) → หลังบ้าน `app_login` (Account.gs): เจ้าของ = คืน `API_KEY` เดิม · คนอื่น = session (hash เก็บในแท็บ Link kind `sess`, 10 เครื่อง/คน) → LS `m:cfg.key` = `u-<sess>` + `m:user`
  · `acct.js` (โหลดต่อจาก hub.js ใน money/split/vault): `JK_ROLE` owner/user/none · ⚙ ตั้งค่า → หมวด **บัญชี** (`acctHtml`/`acctAct`: เชื่อมไดรฟ์ / เปิดชีต / ออกจากระบบ ล้างแคชเครื่อง) · ผู้ใช้: ดัก fetch ไปหลังบ้าน → money_* owe_* vault_* อ่านเขียน **Google Sheets ในไดรฟ์ของเขา** (GIS token client, Client ID `200297864300-hp400pp1hvb6shd8gcomqtofb7a08ddi`, scope `drive.file`, โปรเจกต์ Google Cloud `maewkwak` ของ บัญชีเจ้าของ) ไฟล์ "แมวกวัก - ข้อมูลของฉัน" (appProperties maewkwak=data) แท็บ Money Owe Vault Cfg (id, data JSON, updated)
  · เก็บในเครื่องก่อน LS `m:dcache` + `m:dirty` แล้ว `sync` ขึ้นชีต (batchUpdate ตามแถว `ROWS`) · `pull` ตอนเปิดหน้า (ของในเครื่องที่ยังไม่ส่งชนะ) · token 1 ชม. (LS `m:gtok`) หมดอายุ = แถบ `#acBar` "แตะเพื่อเชื่อมต่อ" รายการที่จดระหว่างนั้นรอส่ง · **ยังไม่เคยเชื่อมไดรฟ์ = จดไม่ได้ + แถบเตือน** (เจ้าของตัดสิน) · เบราว์เซอร์ LINE เชื่อมไดรฟ์ไม่ได้ (Google บล็อก) → บอกให้เปิดใน Safari/Chrome · เว็บมีปุ่ม 📒 แอปจดเงินของฉัน (`liff.openWindow external`)
  · ผู้ใช้ส่งไปหลังบ้านด้วย `sess` (`appApi_`): money_fr · `app_snap` (อ่านสลิปด้วย AI ไม่เก็บรูป → แอปจดเอง) · ai_read · ai_voice · app_logout · AI นับโควตาเดียวกับเว็บ `HK_AI_DAY` (`aiQuota_`) · money_gpools · ไม่มี: สรุปเช้า (เจ้าของตัดสิน ประหยัดโควตา) · หน้าผู้ดูแล
  · 🔄 ต่อไดรฟ์อัตโนมัติ (`autoRenew` ใน acct.js): token หมดหรือเหลือ < 5 นาที → แตะครั้งแรกที่ไหนก็ได้ = ขอ token ใหม่เงียบๆ (ต้องโหลด GIS ไว้ก่อน เรียกในจังหวะแตะ) · แถบ `#acBar` เป็นทางสำรอง
  · 💾 สำรองไฟล์ข้อมูลในไดรฟ์ผู้ใช้สัปดาห์ละครั้ง (`weeklyBackup`: Drive copy appProperties maewkwak=bak, เก็บ 4 ฉบับ, LS `m:bak`) · ⏳ ป้ายซิงก์บนหัวนับรอส่งขึ้นไดรฟ์ (`acctPending` → `hubRepaint`)
  · 👋 หน้าแนะนำผู้ใช้ใหม่ 3 แผ่น + แผ่นเชื่อมไดรฟ์ (`intro`, LS `m:intro`) ก่อนแถบเตือน · 📥 `app_bills` (Account.gs `appBills_`) ส่วนของฉันในบิลหารกลุ่ม → หน้าเงิน แท็บสรุป ปุ่ม `#goBills` (`openBillImport`, id `hkb<บิล>` ไม่จดซ้ำ) เฉพาะบัญชีผู้ใช้
  · 📎 แนบสลิปค้างกัน (`owe_slip` ใน acct.js `slipUp`): อัปเข้าโฟลเดอร์ "แมวกวัก - สลิป" ในไดรฟ์ผู้ใช้ (appProperties maewkwak=slips, LS `m:slipdir`) · 🏦 กองกลางในกลุ่ม `money_gpools` → `grpOwnerPools_(me.uid)`
  · 🚫 ผู้ใช้ที่ถูกระงับ (`adminOff_`) ใช้แอป/AI ไม่ได้ (`sessUser_` + ล็อกอิน) · หารในกลุ่ม LINE ยังใช้ได้
  · 🛡 กันโควตา AI ให้เจ้าของ `aiReserveOk_`: ผู้ใช้อื่น (แอป + เว็บ) ใช้ได้ถึง `AI_RPD` − `AI_RESERVE` (ค่าเริ่ม 100) ตั้งได้ในหน้าผู้ดูแล
  · หน้านโยบายความเป็นส่วนตัว `privacy.html` (ใช้ใน Branding ของ Google Auth Platform)
