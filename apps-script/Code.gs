/**
 * แมวกวัก — หลังบ้าน (Google Apps Script, บัญชี บัญชีเจ้าของ)
 * - API ของหน้าเว็บ https://nitithon-web.github.io/maewkwak/ (คำสั่ง money_* owe_* vault_* hk_* ai_*)
 * - LINE OA แมวกวัก (webhook): จดเงินทางแชท + หารกันในกลุ่ม
 * - สรุปเงินตอนเช้า + เตือนหารในกลุ่ม + สำรองชีตทุกสัปดาห์
 */

const BACKEND_VER = 116;   // เพิ่มทุกครั้งที่ deploy (โชว์ในหน้าสถานะระบบ)
             // ดึงประชุมล่วงหน้ากี่วัน
const TZ = 'Asia/Bangkok';
          // ส่งสรุปงานวันนี้ตอน 7 โมงเช้า
     // ตรวจงานที่ต้องเตือนทุก 15 นาที
const props = PropertiesService.getScriptProperties();
const APP_URL = 'https://nitithon-web.github.io/maewkwak/';   // 🐱 หน้าเว็บแมวกวัก (รีโป nitithon-web/maewkwak)
const MONEY_ACTIONS = /^(status|ai_debug|ai_status|ai_health|ai_flag|ai_regress|ai_compare|ai_bench|ai_read|ai_reread|ai_voice|backup_now|backup_check|money_\w+|owe_\w+|hk_setup|vault_\w+|client_err|feedback|feedback_mine)$/;   // คำสั่งจากหน้าเว็บที่รับ

/** ลิงก์ส่วนตัว: ฝัง API key ไว้หลัง # (ไม่ถูกส่งไปที่เซิร์ฟเวอร์) เปิดแล้วใช้ได้ทันที */
function magicMsg_() {
  return '🐱 ลิงก์เข้าแอป แมวกวัก ของคุณ\n' + APP_URL + '#k=' + props.getProperty('API_KEY') +
    '\n\nเปิดแล้วกด "เพิ่มไปยังหน้าจอโฮม" จะได้ไอคอนแอป' +
    '\n• ถ้าเปิดจากไอคอนหน้าจอโฮมแล้วข้อมูลไม่ขึ้น ให้กดค้างที่ลิงก์นี้ คัดลอก แล้ววางในหน้าต่างเชื่อมเครื่องของแอป' +
    '\n⚠️ อย่าส่งต่อลิงก์นี้ให้คนอื่น';
}

/** กด Run ถ้าลิงก์หลุดไปถึงคนอื่น: เปลี่ยนรหัสใหม่ ทุกเครื่องต้องเปิดลิงก์ใหม่จาก LINE */
function resetApiKey() {
  props.setProperty('API_KEY', Utilities.getUuid().replace(/-/g, ''));
  Logger.log('เปลี่ยน API key แล้ว พิมพ์ "ลิงก์" ในแชท LINE เพื่อรับลิงก์ใหม่');
}

/* ===================== โควตาข้อความ LINE ===================== */

/** { limit, used } ของเดือนนี้ (limit 0 = ไม่จำกัด) เก็บแคช 10 นาที */
function quota_() {
  const cache = CacheService.getScriptCache();
  const hit = cache.get('quota');
  if (hit) return JSON.parse(hit);
  const token = props.getProperty('LINE_TOKEN');
  if (!token || token.indexOf('ใส่') === 0) return null;
  const opt = { headers: { Authorization: 'Bearer ' + token }, muteHttpExceptions: true };
  try {
    const q = JSON.parse(UrlFetchApp.fetch('https://api.line.me/v2/bot/message/quota', opt).getContentText());
    const u = JSON.parse(UrlFetchApp.fetch('https://api.line.me/v2/bot/message/quota/consumption', opt).getContentText());
    const out = { limit: q.type === 'limited' ? Number(q.value) || 0 : 0, used: Number(u.totalUsage) || 0 };
    cache.put('quota', JSON.stringify(out), 600);
    return out;
  } catch (e) {
    return null;
  }
}

function quotaText_(q) {
  if (!q) return 'ดูโควตาไม่ได้ (เช็ค LINE_TOKEN)';
  if (!q.limit) return '📊 โควตา LINE เดือนนี้: ใช้ไป ' + q.used + ' (ไม่จำกัด)';
  const pct = Math.round(q.used * 100 / q.limit);
  return (pct >= 80 ? '⚠️' : '📊') + ' โควตา LINE เดือนนี้: ' + q.used + '/' + q.limit + ' (' + pct + '%)' +
    (pct >= 80 ? '\nใกล้เต็มแล้ว ข้อความตอบกลับในแชทยังใช้ได้ไม่จำกัด' : '');
}

/** #17 หน้าปัดน้ำมัน · #38 ระบบยุ่ง (เครื่องถ่ายเอกสาร) */
function quotaFlex_(q) {
  if (!q) return { type: 'text', text: quotaText_(q) };
  const pct = q.limit ? Math.round(q.used * 100 / q.limit) : 0, hot = pct >= 80;
  return oaCard_({ theme: hot ? 'pop' : 'mint', hero: '17', alt: quotaText_(q), kicker: 'โควตา LINE เดือนนี้', title: q.limit ? 'ใช้ไป ' + pct + '%' : 'ไม่จำกัด',
    sub: q.limit ? q.used + ' จาก ' + q.limit + ' ข้อความ' : 'ใช้ไป ' + q.used + ' ข้อความ',
    body: hot ? [{ t: 'note', x: 'ใกล้เต็มแล้ว ข้อความตอบกลับในแชทยังใช้ได้ไม่จำกัด งดการ์ดรางวัล/สรุปปีไว้ก่อน' }] : [] });
}
function failFlex_(text) {
  return oaCard_({ theme: 'receipt', hero: '38-1', alt: text || 'ทำไม่สำเร็จ', kicker: 'ทำไม่สำเร็จ', title: 'เครื่องรวนนิดหน่อย ลองใหม่อีกครั้งนะ', sub: text || 'ส่งข้อความเดิมอีกครั้งได้เลย' });
}
function busyFlex_(text) {
  return oaCard_({ theme: 'receipt', hero: '38', alt: text || 'ระบบกำลังยุ่ง', kicker: 'ขอเวลาแป๊บ', title: 'คิวแน่นนิดหน่อย', sub: text || 'ระบบกำลังยุ่ง ส่งข้อความเดิมอีกครั้งได้เลย' });
}

/* ===================== ติดตั้งครั้งแรก (กด Run) ===================== */

/* ===================== Web app ===================== */

function doGet() {
  return ContentService.createTextOutput('Task API ทำงานอยู่');
}

/** 🔐 webhook มาจาก LINE จริงไหม: true = รหัสตรง · false = ตั้งรหัสไว้แต่ไม่ตรง (ทิ้ง) · null = ยังไม่ได้ตั้ง WEBHOOK_SECRET (รับไว้ก่อน + หน้าสถานะเตือน) */
/** ⚡ เปิดชีตครั้งเดียวต่อคำขอ (เดิมเปิดใหม่ 8–9 ครั้งต่อคำขอ) */
let SS_MEMO = null;
/** ล้างค่าที่จำไว้ (เรียกหลังได้ล็อก) */
function memoReset_() { GRP_MEMO = null; LNK_MEMO = null; GRP_ARC_MEMO = null; SLIPQ_MEMO = null; HKU_MEMO = null; LG_MEMO = null; }
function ss_() { if (!SS_MEMO) { const id = props.getProperty('SHEET_ID'); SS_MEMO = id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet(); } return SS_MEMO; }

function webhookOk_(e) {
  const sec = String(props.getProperty('WEBHOOK_SECRET') || '').trim();
  if (!sec) return null;
  const got = String((e && e.parameter && e.parameter.wh) || '');
  if (got.length !== sec.length) return false;
  let d = 0; for (let i = 0; i < sec.length; i++) d |= sec.charCodeAt(i) ^ got.charCodeAt(i);
  return d === 0;
}

/** กด Run ครั้งเดียว: สร้างรหัสลับ webhook แล้วดู Log → เอา URL ไปวางใน LINE Developers Console → Messaging API → Webhook URL */
function makeWebhookSecret() {
  let sec = props.getProperty('WEBHOOK_SECRET');
  if (!sec) { sec = Utilities.getUuid().replace(/-/g, ''); props.setProperty('WEBHOOK_SECRET', sec); }
  Logger.log('Webhook URL ใหม่ = (URL deployment เดิม)?wh=' + sec + '\nวางใน LINE Developers Console แล้วกด Verify');
}

/** event นี้ทำไปแล้วหรือยัง (จำไว้ 6 ชม.) · ไม่มีไอดี = ถือว่ายังไม่เคย */
function whSeen_(id) {
  if (!id) return false;
  const c = CacheService.getScriptCache(), k = 'wh:' + id;
  try { if (c.get(k)) return true; c.put(k, '1', 21600); } catch (e) {}
  return false;
}
/** 🐞 error จากหน้าเว็บ → แท็บ ErrLog (เก็บ 500 แถวล่าสุด) */
function clientErr_(b, who) {
  const ss = ss_();
  let sh = ss.getSheetByName('ErrLog');
  if (!sh) { sh = ss.insertSheet('ErrLog'); sh.appendRow(['at', 'who', 'page', 'cv', 'msg', 'src', 'ua']); }
  const cut = s => String(s == null ? '' : s).replace(/^[=+\-@\t\r]/, "'$&").slice(0, 300);
  sh.appendRow([stamp_(), cut(who), cut(b.page), cut(b.cv), cut(b.msg), cut(b.src), cut(b.ua)]);
  const n = sh.getLastRow(); if (n > 600) sh.deleteRows(2, n - 500);
  return {};
}

/** 🔔 แจ้งเตือนบนเครื่องส่งท้ายสุด หลังปล่อยล็อกแล้ว (Push.gs) */
function doPost(e) { try { return doPost0_(e); } finally { wpFlush_(); } }
function doPost0_(e) {
  let body;
  try {
    body = JSON.parse(e.postData.contents);
  } catch (err) {
    return json_({ ok: false, error: 'bad json' });
  }

  Object.keys(body || {}).forEach(k => { if (/^__/.test(k)) delete body[k]; });   // 🔐 ช่องภายใน (__pre ฯลฯ) ห้ามส่งมาจากเครื่อง

  // ข้อความจาก LINE webhook (มี destination เสมอ)
  if (body.destination !== undefined && Array.isArray(body.events)) {
    // 🔐 Apps Script อ่าน header ลายเซ็นของ LINE ไม่ได้ → ใส่รหัสลับไว้ท้าย webhook URL (…/exec?wh=รหัส) แล้วเช็กตรงนี้
    const wh = webhookOk_(e);
    // 🔐 ไม่ตรง = ทิ้ง · ยังไม่ตั้งรหัสแต่มีเจ้าของแล้ว = ทิ้งด้วย (ปิดไว้ก่อน ไม่เปิดรับใครก็ได้)
    if (wh === false || (wh === null && props.getProperty('LINE_USER_ID'))) { console.warn('webhook: รหัส wh ไม่ตรง/ไม่ได้ตั้ง ทิ้ง ' + body.events.length + ' events'); return json_({ ok: true }); }
    // 🔁 LINE ส่งซ้ำ (redelivery / ตอบช้า) → ข้าม event ที่เคยทำแล้ว (เดิมจดเงินซ้ำ)
    const evs = body.events.filter(ev => !whSeen_(ev && ev.webhookEventId));
    if (evs.length) handleLine_(evs, wh === true);
    return json_({ ok: true });
  }

  // 👥 แอปหารกันในไลน์ (LIFF): ยืนยันตัวตนด้วย ID token ของ LINE ไม่ใช้ key · hk_cfg บอกแค่ไอดีแอปเล็ก
  if (body.action === 'hk_cfg') return json_({ ok: true, liffId: props.getProperty('LIFF_ID') || '' });
  if (/^hk_/.test(String(body.action || '')) && body.action !== 'hk_setup') {   // hk_setup = ของเจ้าของ ต้องมี key
    try { const o = hkApi_(body); if (o && o.msg) o.msg = oaUriOnly_(o.msg); return json_(Object.assign({ ok: true }, o)); }
    catch (err) { return json_({ ok: false, error: String(err && err.message || err) }); }
  }

  // 🔐 บัญชีผู้ใช้ (Account.gs): ล็อกอินด้วย LINE · ผู้ใช้ที่ไม่ใช่เจ้าของใช้ sess แทน key
  if (body.action === 'app_login' || (body.sess && !body.key)) {
    try { return json_(Object.assign({ ok: true }, body.action === 'app_login' ? appLogin_(body) : appApi_(body))); }
    catch (err) { return json_({ ok: false, error: String(err && err.message || err) }); }
  }

  // คำขอจากหน้าเว็บ
  if (!body.key || body.key !== props.getProperty('API_KEY')) {
    return json_({ ok: false, error: 'API key ไม่ถูกต้อง' });
  }

  if (!MONEY_ACTIONS.test(String(body.action || ''))) return json_({ ok: false, error: 'ไม่มีคำสั่งนี้' });

  // งานช้าที่ไม่แก้ชีต (AI/OCR) ทำนอกล็อก ไม่ให้คำขออื่น (และ LINE) ต้องรอจนหมดเวลา
  try {
    switch (body.action) {
      case 'money_push': return json_({ ok: true, ...wpApi_(body) });   // 🔔 แจ้งเตือนบนเครื่อง (เจ้าของ)
      case 'ai_debug':   return json_({ ok: true, ...aiDebug_() });
      case 'ai_bench':   return json_({ ok: true, ...aiBench_(body.id, body.model, body.think) });
      case 'ai_status':  return json_({ ok: true, ai: !!props.getProperty('GEMINI_API_KEY'), model: props.getProperty('GEMINI_MODEL') || AI_MODELS[0] });
      case 'ai_compare': return json_({ ok: true, ai: !!props.getProperty('GEMINI_API_KEY'), results: aiCompare_(body.ids, body.data, body.mime) });
      case 'ai_reread':  adminAiCount_(props.getProperty('LINE_USER_ID') || 'owner'); return json_({ ok: true, ...aiReread_(body) });
      case 'ai_read':    adminAiCount_(props.getProperty('LINE_USER_ID') || 'owner'); return json_({ ok: true, ...aiReadUpload_(body) });
      case 'ai_flag':    return json_({ ok: true, ...aiFlag_(body) });       // 🧪 ปุ่ม AI อ่านผิด → เก็บเข้าชุดตัวอย่าง
      case 'ai_regress': return json_({ ok: true, ...aiRegress_(body) });    // 🧪 อ่านชุดตัวอย่างซ้ำทั้งหมด
      case 'ai_health':  return json_({ ok: true, ...aiHealthInfo_() });
      case 'ai_voice':   return json_({ ok: true, ...aiVoice_(body) });   // 🎙 ปุ่มไมค์ในแอป
      // 📖 อ่านอย่างเดียว ไม่ต้องรอล็อก (เปิดแอปยิง 5 คำขอพร้อมกัน เดิมต่อคิวทีละคำขอ + ชน busy)
      case 'money_list': {   // ⚡ ข้อมูลไม่เปลี่ยนตั้งแต่ครั้งก่อน (ver ตรง) = ไม่ต้องอ่านชีต
        adminSeen_(props.getProperty('LINE_USER_ID') || 'owner');
        const ver = moneyVer_();
        if (body.ver && body.ver === ver) return json_({ ok: true, same: true, ver: ver, bv: BACKEND_VER });
        return json_({ ok: true, items: moneyAll_(), ver: ver, bv: BACKEND_VER });
      }
      case 'owe_list':     return json_({ ok: true, docs: oweAll_() });
      case 'money_cfg':    { const c = moneyCfg_(); return json_({ ok: true, budgets: c.budgets, recur: c.recur, pp: c.pp || '', goals: c.goals || [], wallets: c.wallets || [], wdef: c.wdef || '' }); }
      case 'vault_list':   return json_({ ok: true, ...vaultList_(body.space) });
      case 'client_err':   return json_({ ok: true, ...clientErr_(body, 'owner') });
      case 'money_chars':  if (/^(list|get|meta)$/.test(String(body.op || 'list'))) return json_({ ok: true, ...charApi_(body) }); break;   // 🎭 ตัวละคร (อ่านอย่างเดียว = นอกล็อก)
      case 'feedback_mine': return json_({ ok: true, ...fbMine_(props.getProperty('LINE_USER_ID') || 'owner') });
      case 'money_fb_ai':  adminAiCount_(props.getProperty('LINE_USER_ID') || 'owner'); fbTriage_(!!body.all); return json_(Object.assign({ ok: true }, adminInfo_()));   // 🤖 ให้ AI คัดเรื่องที่แจ้ง (นอกล็อก · AI ช้า)
      case 'feedback':     return json_({ ok: true, ...fbSave_(body, { src: 'owner', uid: props.getProperty('LINE_USER_ID') || 'owner', name: 'คุณ' }) });   // 💬 แจ้งปัญหา (Admin.gs)
      case 'money_fr':   fdPrep_(frOwner_(), body); break;   // 🔍 สลิปแจ้งคืนเพื่อน: AI อ่านนอกล็อก
      case 'money_snap': adminAiCount_(props.getProperty('LINE_USER_ID') || 'owner'); body.__pre = preRead_(body, () => moneyFolder_(), moneyCatList_(body.type === 'in' ? 'in' : 'out')); break;
    }
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  }

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return json_({ ok: false, busy: true, error: 'ระบบกำลังยุ่ง ลองใหม่อีกครั้ง' });
  memoReset_();   // ตอบเป็น JSON เสมอ (เดิม waitLock โยน error = Google ส่งหน้า HTML)
  try {
    switch (body.action) {
      case 'vault_list':   return json_({ ok: true, ...vaultList_(body.space) });
      case 'vault_init':   vaultInit_(body.salt, body.check, body.space); return json_({ ok: true });
      case 'vault_save':   vaultSave_(body.item, body.space); return json_({ ok: true });
      case 'vault_save_many': return json_({ ok: true, saved: vaultSaveMany_(body.items, body.space) });
      case 'vault_delete': vaultDelete_(body.id, body.space); return json_({ ok: true });
      case 'vault_reset':  return json_({ ok: true, removed: vaultReset_(body.space) });
      case 'money_list':   adminSeen_(props.getProperty('LINE_USER_ID') || 'owner'); return json_({ ok: true, items: moneyAll_() });
      case 'money_chars':  return json_(Object.assign({ ok: true }, charApi_(body)));   // 🎭 ตัวละคร เฉพาะเจ้าของ (Admin.gs)
      case 'money_admin':  return json_(Object.assign({ ok: true }, adminInfo_()));   // 🛡 หน้าผู้ดูแล (Admin.gs)
      case 'money_admin_set': return json_(Object.assign({ ok: true }, adminSet_(body)));
      case 'money_fr':     return json_(Object.assign({ ok: true }, frRoute_(String(body.op || ''), frOwner_(), body)));   // 👥 เพื่อนในแมวกวัก (Friend.gs)
      case 'money_gacha':  return json_(Object.assign({ ok: true }, gachaApi_(frOwner_().uid, String(body.op || ''), body)));   // 🎰 การ์ดแมวสะสม (Gacha.gs)
      case 'money_richmenu': return json_(Object.assign({ ok: true }, richMenuSetup_()));   // 📱 ตั้งเมนูด้านล่างแชท OA
      case 'money_flink':  return json_(Object.assign({ ok: true }, frLinkOwe_(body)));   // 🔗 ลิงก์ค้างกันเดิมกับเพื่อน
      case 'money_gpools': return json_({ ok: true, pools: grpOwnerPools_() });   // 🏦 กองกลางในกลุ่ม LINE ที่เจ้าของอยู่ (ดูจากแอป)
      case 'backup_now':   return json_({ ok: true, id: weeklyBackup_(true) });
      case 'backup_check': return json_(Object.assign({ ok: true }, { check: backupCheck_() }));
      case 'money_cfg':    { const c = moneyCfg_(); return json_({ ok: true, budgets: c.budgets, recur: c.recur, pp: c.pp || '', goals: c.goals || [], wallets: c.wallets || [], wdef: c.wdef || '' }); }
      case 'status':       return json_({ ok: true, ...statusInfo_() });
      case 'hk_setup': {   // 👥 ตั้งค่าแอปหารกันในไลน์: ไอดีแอปเล็ก + Channel ID ของ LINE Login (ไม่ใช่ความลับ)
        if (body.channel && !/^\d{6,14}$/.test(String(body.channel))) throw new Error('Channel ID ไม่ถูกต้อง');   // ตรวจให้ครบก่อนบันทึก
        if (body.liffId != null) { if (body.liffId && !/^\d{6,14}-[A-Za-z0-9]{4,16}$/.test(String(body.liffId))) throw new Error('LIFF ID ไม่ถูกต้อง'); props.setProperty('LIFF_ID', String(body.liffId)); }
        if (body.channel != null) { if (body.channel && !/^\d{6,14}$/.test(String(body.channel))) throw new Error('Channel ID ไม่ถูกต้อง'); props.setProperty('LIFF_CHANNEL', String(body.channel)); }
        return json_({ ok: true, liffId: props.getProperty('LIFF_ID') || '', channel: !!props.getProperty('LIFF_CHANNEL'), groups: Object.keys(grpCfg_()).length });
      }
      case 'money_cfg_set': return json_({ ok: true, ...moneyCfgSet_(body) });
      case 'money_save':   return json_({ ok: true, item: moneySave_(body.item) });
      case 'money_delete': moneyDelete_(body.id); return json_({ ok: true });
      case 'money_recat': {   // 🗂 ย้ายหมวดหลายรายการ + งบ/รายการประจำที่ผูกชื่อหมวดเดิม (ครั้งเดียวจบ)
        const n = moneyRecat_(body.changes);
        const cfg = (body.budgets || body.recur) ? moneyCfgSet_({ budgets: body.budgets, recur: body.recur }) : null;
        return json_(Object.assign({ ok: true, n: n }, cfg || {}));
      }
      case 'owe_list':     return json_({ ok: true, docs: oweAll_() });
      case 'owe_save': {
        const saved = oweSave_(body.docs, true);
        try { oweSyncGroup_(saved); } catch (e) { console.warn('oweSyncGroup: ' + e); }   // 🔗 รับคืนครบในแอป = ติ๊ก "ได้เงินแล้ว" ในบิลกลุ่มด้วย (แมวหยุดทวง)
        return json_({ ok: true, docs: saved });
      }
      case 'owe_delete':   oweDelete_(body.ids); return json_({ ok: true });
      case 'owe_slip':     return json_({ ok: true, file: oweSlip_(body) });
      case 'money_snap':   return json_({ ok: true, ...moneySnap_(body) });
      default:       return json_({ ok: false, error: 'unknown action' });
    }
  } catch (err) {
    return json_({ ok: false, error: String(err.message || err) });
  } finally {
    lock.releaseLock();
  }
}

/* ===================== LINE webhook ===================== */

/** ทำทีละข้อความ: ใบหนึ่งพลาด ใบอื่นไม่หายตาม + บอกคนส่งเสมอ (เดิมชีตล้มชั่วขณะ = เงียบ แล้ว LINE ส่งซ้ำก็ถูกข้าม) */
function handleLine_(events, verified) {
  events.forEach(ev => {
    try { handleLineOne_(ev, verified); }
    catch (err) {
      console.error('line: ' + (err && err.stack || err));
      try { if (ev.replyToken) reply_(ev.replyToken, '🙀 ระบบสะดุดชั่วคราว รายการนี้อาจยังไม่ได้จด\nรอสักครู่แล้วส่งใหม่อีกครั้ง (เช็กในแอปก่อนได้ กันจดซ้ำ)'); } catch (e) {}
    }
  });
}
function handleLineOne_(ev, verified) {
    // 👥 กลุ่ม/ห้องแชท → หารกันในกลุ่ม (Group.gs) แยกจากแชทส่วนตัวของเจ้าของทั้งหมด
    const st = ev.source && ev.source.type;
    if (st === 'group' || st === 'room') {
      try { grpHandle_(ev); } catch (err) { console.error('group: ' + (err.stack || err)); const t0 = String((ev.message && ev.message.text) || '').trim(); if (ev.replyToken && (ev.type === 'postback' || /^(หาร|จ่ายแล้ว|โอนแล้ว|ทวง|ค้าง|ใครค้าง)(\s|$)/.test(t0))) { try { reply_(ev.replyToken, 'ระบบสะดุดชั่วคราว ลองส่งอีกครั้งนะ'); } catch (e) {} } }
      LINE_SENDER = null;   // แชทส่วนตัวในชุดเดียวกันใช้ชื่อบัญชีตามเดิม
      return;
    }
    // 🔔 แอด/บล็อก OA → จำไว้ว่าได้รับแจ้งเตือนไหม (Friend.gs)
    if ((ev.type === 'follow' || ev.type === 'unfollow') && ev.source && ev.source.userId) {
      try { frOaSet_(ev.source.userId, ev.type === 'follow'); } catch (e) {}
      const ow = props.getProperty('LINE_USER_ID');
      if (ev.type === 'follow' && ow && ev.source.userId !== ow && ev.replyToken) { try { frWelcome_(ev.replyToken); } catch (e) {} }
      return;
    }
    if (ev.type !== 'postback' && (ev.type !== 'message' || !ev.message)) return;
    const uid = ev.source && ev.source.userId;
    if (!uid) return;

    // คนแรกที่ทักมา = เจ้าของระบบ
    let owner = props.getProperty('LINE_USER_ID');
    if (!owner) {
      // 🔐 ยึดเป็นเจ้าของได้เฉพาะ webhook ที่ยืนยันแล้ว (กันคนปลอมข้อความมาเป็นคนแรก)
      if (!verified) { console.warn('ยังไม่มีเจ้าของ แต่ webhook ยังไม่ได้ตั้ง WEBHOOK_SECRET → ไม่ตั้งเจ้าของ'); return; }
      props.setProperty('LINE_USER_ID', uid);
      owner = uid;
      reply_(ev.replyToken, ['🔗 เชื่อมบัญชีเรียบร้อย\n\n' + MONEY_HELP, magicMsg_()]);
      return;
    }
    if (uid !== owner) {   // เพื่อนที่แอด OA ทักมา = ตอบต้อนรับ + ปุ่มเปิดเว็บ (แชทนี้จดเงินได้เฉพาะเจ้าของ)
      try { frOaSet_(uid, true); } catch (e) {}
      if (ev.type === 'message') frWelcome_(ev.replyToken, ev.message && ev.message.text, uid);
      return;
    }

    // รูป/ไฟล์ใบเสร็จ และการแตะปุ่มเลือกบิล
    if (ev.type !== 'postback' && (ev.message.type === 'image' || ev.message.type === 'file')) {
      // รับรูปหลายรูปพร้อมกันได้: ไม่ล็อกตอนอ่านรูป (อ่าน ~10 วิ/รูป) เพราะไม่ได้เขียนชีต
      try { billFromLineMedia_(ev); }
      catch (err) { reply_(ev.replyToken, 'รับรูปไม่สำเร็จ: ' + (err.message || err) + '\nลองส่งรูปนี้ใหม่อีกครั้ง'); }
      return;
    }
    // 🎙 ข้อความเสียง → AI ฟัง (นอกล็อก) แล้วทำเหมือนพิมพ์
    if (ev.type !== 'postback' && ev.message.type === 'audio') {
      try { lineVoice_(ev); }
      catch (err) { reply_(ev.replyToken, '🎙 ฟังเสียงไม่สำเร็จ: ' + (err.message || err) + '\nลองพิมพ์แทน หรือส่งเสียงใหม่อีกครั้ง'); }
      return;
    }
    if (ev.type === 'postback') {
      const lk = LockService.getScriptLock();
      if (!lk.tryLock(25000)) { reply_(ev.replyToken, 'ระบบกำลังยุ่ง แตะปุ่มเดิมอีกครั้งได้เลย'); return; }
      memoReset_();
      try {
        if (!routePostback_(ev)) billPostback_(ev);
      } catch (err) {
        reply_(ev.replyToken, 'ทำรายการไม่สำเร็จ: ' + (err.message || err));
      } finally {
        lk.releaseLock();
      }
      return;
    }
    if (ev.message.type !== 'text') return;

    const text = ev.message.text.trim();
    moneyLineText_(ev, text);
}

/* ===================== แจ้งเตือน ===================== */

/** สรุปงานวันนี้ + งานค้าง + ใกล้กำหนด ส่ง 1 ข้อความตอนเช้า (ไม่มีอะไร = ไม่ส่ง) */
function morningSummary() {
  // 🔒 จดรายการประจำ + แก้ค่าตั้ง → ต้องถือล็อก (เดิมไม่ล็อก ชนกับการจดจากแอปได้)
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(60000)) { console.warn('morning: ล็อกไม่ว่าง'); return; }
  memoReset_();
  try { moneyMorning_(); } finally { lock.releaseLock(); wpFlush_(); }
}

function daysBetween_(a, b) {
  return Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 86400000);
}

/** เตือนงานที่ถึงเวลาใน 15 นาทีข้างหน้า รวมเป็น 1 ข้อความ */
function checkReminders() {
  try { fbDigest_(); } catch (e) { console.warn('fbDigest: ' + e); }   // 💬 สรุปแจ้งปัญหา 20:00 + AI คัด (นอกล็อก เพราะ AI ช้า)
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return;
  memoReset_();
  try {
    props.setProperty('LAST_TICK', stamp_());   // หน้าสถานะระบบ: รอบเตือนล่าสุด
    try { quotaWatch_(); } catch (e) { console.warn('quotaWatch: ' + e); }    // 🔔 เตือนโควตาใกล้เต็ม
    try { grpYearly_(); } catch (e) { console.warn('grpYearly: ' + e); }      // 🎊 สรุปปีของกลุ่ม คืน 31 ธ.ค.
    try { grpDaily_(); } catch (e) { console.warn('grpDaily: ' + e); }        // 👥 ทวงคนที่ยังไม่จ่ายในกลุ่ม 09:00 (วันที่ 1 3 5 7 แล้วทุก 7 วัน)
    try { weeklyBackup_(); } catch (e) { console.warn('backup: ' + e); }
    try { grpArchive_(); } catch (e) { console.warn('grpArchive: ' + e); }
    try { const d = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd'); if (props.getProperty('PROPS_BK') !== d) { propsBackup_(); props.setProperty('PROPS_BK', d); } } catch (e) { console.warn('propsBackup: ' + e); }   // 💾 ค่าตั้งวันละครั้ง     // 💾 สำรองชีตทุกวันอาทิตย์
    try { splitMonthly_(); } catch (e) { console.warn('splitMonthly: ' + e); }  // 🗓 ชุดที่หารทุกเดือน
    try { grpRecurring_(); } catch (e) { console.warn('grpRec: ' + e); }      // 🔁 บิลประจำเดือนในกลุ่ม LINE
  } finally {
    lock.releaseLock();
    wpFlush_();
  }
}

/* ===================== Google Calendar ===================== */

/* ===================== รหัสผ่าน (เก็บเฉพาะข้อมูลที่เข้ารหัสแล้ว) ===================== */
// ถอดรหัสได้เฉพาะในเครื่องที่รู้รหัสหลักเท่านั้น หลังบ้านอ่านไม่ได้ และไม่มีคำสั่ง LINE ที่แตะส่วนนี้

const VAULT_HEADERS = ['id', 'iv', 'ct', 'updated'];

/** ตู้รหัสส่วนตัว (ตู้เดียว · ชื่อแท็บ/ค่าตั้งเดิมจากตอนย้ายมา) */
function vs_() {
  return { sheet: 'Vault2', salt: 'VAULT2_SALT', check: 'VAULT2_CHECK' };
}

function vaultSheet_(space) {
  const V = vs_(space);
  const id = props.getProperty('SHEET_ID');
  const ss = ss_();
  let sh = ss.getSheetByName(V.sheet);
  if (!sh) {
    sh = ss.insertSheet(V.sheet);
    sh.getRange(1, 1, sh.getMaxRows(), VAULT_HEADERS.length).setNumberFormat('@');
    sh.getRange(1, 1, 1, VAULT_HEADERS.length).setValues([VAULT_HEADERS]).setFontWeight('bold');
    sh.setFrozenRows(1);
    sh.hideSheet();
  }
  return sh;
}

function vaultList_(space) {
  const V = vs_(space), sh = vaultSheet_(space);
  const last = sh.getLastRow();
  const items = last < 2 ? [] : sh.getRange(2, 1, last - 1, VAULT_HEADERS.length).getDisplayValues()
    .filter(r => r[0]).map(r => ({ id: r[0], iv: r[1], ct: r[2], updated: r[3] }));
  return { salt: props.getProperty(V.salt) || '', check: props.getProperty(V.check) || '', items: items };
}

function vaultInit_(salt, check, space) {
  const V = vs_(space);
  if (props.getProperty(V.salt)) throw new Error('ตั้งรหัสหลักไว้แล้ว');
  if (!/^[A-Za-z0-9+/=]{16,64}$/.test(String(salt || '')) || !check) throw new Error('ข้อมูลไม่ถูกต้อง');
  props.setProperty(V.salt, salt);
  props.setProperty(V.check, String(check));
  vaultSheet_(space);
}

function vaultSave_(it, space) {
  if (!props.getProperty(vs_(space).salt)) throw new Error('ยังไม่ได้ตั้งรหัสหลัก');
  if (!it || !/^[A-Za-z0-9]{8,64}$/.test(String(it.id || '')) || !it.iv || !it.ct) throw new Error('ข้อมูลไม่ถูกต้อง');
  if (String(it.ct).length > 40000) throw new Error('ข้อมูลยาวเกินไป');
  const sh = vaultSheet_(space);
  const row = [String(it.id), String(it.iv), String(it.ct), stamp_()];
  const last = sh.getLastRow();
  const ids = last < 2 ? [] : sh.getRange(2, 1, last - 1, 1).getDisplayValues().map(r => r[0]);
  const i = ids.indexOf(String(it.id));
  const r = i < 0 ? last + 1 : i + 2;
  sh.getRange(r, 1, 1, VAULT_HEADERS.length).setNumberFormat('@').setValues([row]);
}

/** นำเข้าหลายรายการ (รายการใหม่ทั้งหมด เข้ารหัสมาจากเครื่องแล้ว) */
function vaultSaveMany_(list, space) {
  if (!props.getProperty(vs_(space).salt)) throw new Error('ยังไม่ได้ตั้งรหัสหลัก');
  if (!Array.isArray(list) || !list.length) return 0;
  if (list.length > 500) throw new Error('นำเข้าได้ครั้งละไม่เกิน 500 รายการ');
  const now = stamp_();
  const rows = list.map(it => {
    if (!it || !/^[A-Za-z0-9]{8,64}$/.test(String(it.id || '')) || !it.iv || !it.ct || String(it.ct).length > 40000) throw new Error('ข้อมูลไม่ถูกต้อง');
    return [String(it.id), String(it.iv), String(it.ct), now];
  });
  const lock = LockService.getScriptLock(), mine = !lock.hasLock();   // doPost ถือล็อกอยู่แล้ว = ไม่ขอซ้อน/ไม่ปล่อยก่อนเวลา
  if (mine && !lock.tryLock(20000)) throw new Error('ระบบกำลังยุ่ง ลองใหม่อีกครั้ง');
  if (mine) memoReset_();
  try {
    const sh = vaultSheet_(space), last = sh.getLastRow();
    // ไอดีเดิม = เขียนทับแถวเดิม (นำเข้าซ้ำไม่เกิดแถวซ้ำ) · ใหม่ = ต่อท้าย
    const ids = last > 1 ? sh.getRange(2, 1, last - 1, 1).getDisplayValues().map(r => r[0]) : [];
    const fresh = [];
    const upd = [];
    rows.forEach(r => { const i = ids.indexOf(r[0]); if (i > -1) upd.push([i, r]); else fresh.push(r); });
    if (upd.length) {   // ⚡ เขียนทับทั้งช่วงครั้งเดียว (เดิมทีละแถว 500 ครั้ง)
      const lo = Math.min(...upd.map(x => x[0])), hi = Math.max(...upd.map(x => x[0]));
      const rg = sh.getRange(lo + 2, 1, hi - lo + 1, VAULT_HEADERS.length), cur = rg.getDisplayValues();
      upd.forEach(([i, r]) => { cur[i - lo] = r; });
      rg.setNumberFormat('@').setValues(cur);
    }
    if (fresh.length) sh.getRange(sh.getLastRow() + 1, 1, fresh.length, VAULT_HEADERS.length).setNumberFormat('@').setValues(fresh);
  } finally { if (mine) lock.releaseLock(); }
  return rows.length;
}

/** ลืมรหัสหลัก: ลบรหัสหลักและรายการที่เข้ารหัสไว้ทั้งหมด (ถอดรหัสไม่ได้อยู่แล้ว) แล้วตั้งใหม่ได้ */
function vaultReset_(space) {
  const V = vs_(space), sh = vaultSheet_(space);
  const last = sh.getLastRow();
  const n = last < 2 ? 0 : last - 1;
  if (n) sh.deleteRows(2, n);
  props.deleteProperty(V.salt);
  props.deleteProperty(V.check);
  return n;
}

function vaultDelete_(id, space) {
  const sh = vaultSheet_(space);
  const last = sh.getLastRow();
  if (last < 2) return;
  const ids = sh.getRange(2, 1, last - 1, 1).getDisplayValues().map(r => r[0]);
  const i = ids.indexOf(String(id));
  if (i > -1) sh.deleteRow(i + 2);
}

/* ===================== Sheet ===================== */

/* ===================== LINE API ===================== */

let REPLY_PREFIX = '';   // 🎙 เสียง: ต่อหน้าข้อความตอบแรก
let LINE_SENDER = null;  // 🐱 ในกลุ่ม: ตอบในชื่อ/รูป "แมวกวัก" แทนชื่อบัญชี (Group.gs ตั้งค่า)
function line_(path, payload) {
  if (path === 'push' && payload && payload.to && payload.to === props.getProperty('LINE_USER_ID')) { try { wpFromLine_(payload.messages); } catch (e) { console.warn('wpFromLine: ' + e); } }   // 🔔 เด้งบนเครื่องด้วย (ถึงแม้โควตา LINE เต็ม)
  if (LINE_SENDER && payload && Array.isArray(payload.messages)) payload.messages.forEach(m => { if (!m.sender) m.sender = LINE_SENDER; });
  if (path === 'reply' && REPLY_PREFIX && payload && payload.messages && payload.messages[0] && payload.messages[0].type !== 'text') { payload.messages = [{ type: 'text', text: REPLY_PREFIX.trim().slice(0, 1000) }].concat(payload.messages).slice(0, 5); REPLY_PREFIX = ''; }   // 🎙 การ์ด: บอก "ได้ยินว่า…" เป็นข้อความก่อน
  if (path === 'reply' && REPLY_PREFIX && payload && payload.messages && payload.messages[0] && payload.messages[0].type === 'text') {
    payload.messages[0].text = (REPLY_PREFIX + payload.messages[0].text).slice(0, 4900);
    REPLY_PREFIX = '';
  }
  const token = props.getProperty('LINE_TOKEN');
  if (!token || token.indexOf('ใส่') === 0) {
    console.warn('ยังไม่ได้ตั้ง LINE_TOKEN');
    return;
  }
  const res = UrlFetchApp.fetch('https://api.line.me/v2/bot/message/' + path, {
    method: 'post',
    contentType: 'application/json',
    headers: { Authorization: 'Bearer ' + token },
    payload: JSON.stringify(payload),
    muteHttpExceptions: true,
  });
  if (res.getResponseCode() !== 200) { console.error('LINE ' + path + ': ' + res.getContentText()); PUSH_KIND = ''; return false; }
  if (path === 'push' && payload && payload.to) { try { const to = String(payload.to), grp = /^[CR]/.test(to); pushUse_(PUSH_KIND || (grp ? 'group' : to === props.getProperty('LINE_USER_ID') ? 'owner' : 'user'), grp ? to : '', grp ? grpSize_(to) : 1); } catch (e) { console.warn('pushUse: ' + e); } }
  PUSH_KIND = '';
  return true;
}

/* ===================== 📨 นับข้อความ push (โควตา LINE OA) ===================== */
/* LINE นับ push ตามจำนวนผู้รับ: เข้ากลุ่ม 20 คน = 20 ข้อความ · ตอบแชท (reply) / ส่งผ่าน liff = ฟรี
 * prop PUSH_USE = {ym, k:{ประเภท: ข้อความ}, g:{gid: {n: ข้อความ, c: ครั้ง}}, t: รวม} · เดือนก่อนเก็บใน PUSH_USE_PREV (หน้าผู้ดูแล) */
let PUSH_KIND = '';   // ป้ายประเภทของ push ถัดไป (ตั้งก่อนเรียก line_ · ไม่ตั้ง = group/user)
function pushUseGet_() {
  let u = {}; try { u = JSON.parse(props.getProperty('PUSH_USE') || '{}') || {}; } catch (e) { }
  const ym = Utilities.formatDate(new Date(), TZ, 'yyyy-MM');
  if (u.ym !== ym) { if (u.ym) props.setProperty('PUSH_USE_PREV', JSON.stringify(u)); u = { ym: ym, k: {}, g: {}, t: 0 }; }
  return u;
}
function pushUse_(kind, gid, n) {
  n = Math.max(1, Math.round(Number(n) || 1));
  const l = LockService.getScriptLock(), mine = !l.hasLock() && l.tryLock(3000);   // ถือล็อกอยู่แล้ว (ในคำขอ) = เขียนได้เลย
  try {
    const u = pushUseGet_();
    u.k[kind] = (u.k[kind] || 0) + n; u.t = (u.t || 0) + n;
    if (gid) { const x = u.g[gid] = u.g[gid] || { n: 0, c: 0 }; x.n += n; x.c++; }
    props.setProperty('PUSH_USE', JSON.stringify(u));
  } finally { if (mine) l.releaseLock(); }
}
/** จำนวนคนในกลุ่ม/ห้อง (ถาม LINE ฟรี · จำไว้ 6 ชม. + prop GRP_SIZE) · ถามไม่ได้ = จำนวนชื่อที่บอทเคยเห็น */
function grpSize_(gid) {
  const c = CacheService.getScriptCache(), ck = 'gsz:' + String(gid).slice(-20), hit = c.get(ck);
  if (hit) return Number(hit);
  let n = 0;
  try {
    const res = UrlFetchApp.fetch('https://api.line.me/v2/bot/' + (/^R/.test(gid) ? 'room' : 'group') + '/' + gid + '/members/count', { headers: { Authorization: 'Bearer ' + props.getProperty('LINE_TOKEN') }, muteHttpExceptions: true });
    if (res.getResponseCode() === 200) n = Number(JSON.parse(res.getContentText()).count) || 0;
  } catch (e) { }
  let m = {}; try { m = JSON.parse(props.getProperty('GRP_SIZE') || '{}') || {}; } catch (e) { }
  if (n) { if (!m[gid] || m[gid][0] !== n) { m[gid] = [n, todayStr_()]; props.setProperty('GRP_SIZE', JSON.stringify(m)); } }
  else n = (m[gid] && m[gid][0]) || Object.keys(((grpCfg_()[gid] || {}).seen) || {}).length || 10;
  c.put(ck, String(n), 21600);
  return n;
}

/** 📨 โควตาข้อความ LINE เดือนนี้เกิน 80% = งด push ประเภทสนุก (การ์ดรางวัล สรุปปี) เก็บไว้ให้ทวง/แจ้งเตือนสำคัญ */
function pushFunOk_() { return !(Number(props.getProperty('QUOTA_PCT')) >= 0.8); }
/** push = นับโควตา */
function push_(text) {
  const to = props.getProperty('LINE_USER_ID');
  if (!to) { console.warn('ยังไม่มี LINE_USER_ID (ให้ทักแชท OA ก่อน)'); return; }
  line_('push', { to: to, messages: [{ type: 'text', text: String(text).slice(0, 4900) }] });
  CacheService.getScriptCache().remove('quota');   // ให้ตัวนับโควตาอัปเดต
}

/** push การ์ดถึงเจ้าของ (นับโควตาเหมือน push_) */
function pushCard_(msg) {
  const to = props.getProperty('LINE_USER_ID');
  if (!to) return;
  const ok = line_('push', { to: to, messages: [].concat(msg).slice(0, 5) });
  CacheService.getScriptCache().remove('quota');
  return ok;
}

/** reply = ไม่นับโควตา (ส่งได้หลายข้อความในครั้งเดียว สูงสุด 5) */
function reply_(token, text) {
  const list = [].concat(text).slice(0, 5);
  line_('reply', { replyToken: token, messages: list.map(t => ({ type: 'text', text: String(t).slice(0, 4900) })) });
}

/* ===================== Helpers ===================== */

/** วันที่แบบย่อ ไม่มีปี เช่น 28/10 10:00 */
function fmt_(date, time) {
  let out = '';
  if (date) {
    const p = date.split('-');
    out = (+p[2]) + '/' + (+p[1]);
  }
  if (time) out += (out ? ' ' : '') + time;
  return out;
}

function todayStr_() { return Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd'); }
function stamp_() { return Utilities.formatDate(new Date(), TZ, "yyyy-MM-dd'T'HH:mm:ss"); }
function pad_(n) { return String(n).padStart(2, '0'); }
function addDays_(ymd, n) {
  const p = ymd.split('-').map(Number);
  return Utilities.formatDate(new Date(Date.UTC(p[0], p[1] - 1, p[2] + n)), 'UTC', 'yyyy-MM-dd');
}
function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/* ===================== 💾 สำรองชีตทุกสัปดาห์ ===================== */
/* วันอาทิตย์ตั้งแต่ 02:00 ทำสำเนาทั้งไฟล์ไว้ที่ "แมวกวัก - สำรองข้อมูล" (ข้างไฟล์ชีต) เก็บ 8 สัปดาห์ล่าสุด ตู้รหัสในชีตเป็นข้อมูลเข้ารหัสอยู่แล้ว */
function weeklyBackup_(force) {
  const now = new Date();
  const hr = Number(Utilities.formatDate(now, TZ, 'H'));
  const ymd = Utilities.formatDate(now, TZ, 'yyyy-MM-dd');
  if (!force && (hr < 2 || props.getProperty('BACKUP_SENT') === ymd)) return '';   // 💾 ทุกคืนหลังตี 2 (เดิมสัปดาห์ละครั้ง = เสียข้อมูลได้ถึง 7 วัน)
  const id = props.getProperty('SHEET_ID') || SpreadsheetApp.getActiveSpreadsheet().getId();
  const src = DriveApp.getFileById(id);
  const NAME = 'แมวกวัก - สำรองข้อมูล';
  let folder;
  const fid = props.getProperty('BACKUP_FOLDER_ID');
  try { if (fid) folder = DriveApp.getFolderById(fid); } catch (e) { folder = null; }
  if (!folder || folder.isTrashed()) {
    const parent = src.getParents().hasNext() ? src.getParents().next() : DriveApp.getRootFolder();
    const it = parent.getFoldersByName(NAME);
    folder = it.hasNext() ? it.next() : parent.createFolder(NAME);
    props.setProperty('BACKUP_FOLDER_ID', folder.getId());
  }
  try { propsBackup_(); } catch (e) { console.warn('propsBackup: ' + e); }   // ค่าตั้งใน Script Properties ไปอยู่ในไฟล์สำรองด้วย
  { const c = {}; ss_().getSheets().forEach(sh => { c[sh.getName()] = Math.max(0, sh.getLastRow() - 1); }); props.setProperty('BACKUP_ROWS', JSON.stringify(c)); }   // จำนวนแถวตอนสำรอง ไว้เทียบว่าสำเนาครบจริง
  const copy = src.makeCopy(src.getName() + ' (สำรอง ' + ymd + ')', folder);
  // เก็บ 8 ฉบับล่าสุด (เฉพาะสำเนาที่ระบบสร้าง ชื่อขึ้นต้นตามไฟล์ต้นฉบับ + "(สำรอง ")
  const old = [], files = folder.getFiles(), pre = src.getName() + ' (สำรอง ';
  while (files.hasNext()) { const f = files.next(); if (f.getName().indexOf(pre) === 0) old.push(f); }
  old.sort((a, b) => b.getDateCreated() - a.getDateCreated()).slice(14).forEach(f => f.setTrashed(true));   // เก็บ 14 วันล่าสุด (แท็บ Props ในแต่ละฉบับ = ประวัติค่าตั้งย้อนหลัง)
  props.setProperty('BACKUP_SENT', ymd);
  return copy.getId();
}

/* 💾 สำรอง Script Properties (ค่าตั้งเงิน ตั้งค่ากลุ่ม เกลือตู้รหัส ฯลฯ) ลงแท็บ Props · ไม่รวมค่าลับ (เจ้าของใส่เองอยู่แล้ว)
 * กู้: รัน propsRestore() ใน editor (เขียนกลับเฉพาะคีย์ที่หายไป ไม่ทับของที่มีอยู่) */
const PROPS_SECRET = /^(LINE_TOKEN|GEMINI_API_KEY|API_KEY|WEBHOOK_SECRET|LINE_CHANNEL_SECRET|WP_KEY|WP_SUBS)$/;
function propsBackup_() {
  const ss = ss_();
  let sh = ss.getSheetByName('Props'); if (!sh) sh = ss.insertSheet('Props');
  const all = props.getProperties();
  // 🛡 ค่าสำคัญที่เคยสำรองไว้แต่ตอนนี้หายไป = เก็บฉบับเดิมไว้ในแท็บ (เดิมถูกเขียนทับ กู้ไม่ได้)
  if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, 2).getDisplayValues().forEach(([k, v]) => { if (/^(VAULT\w*_(SALT|CHECK)|MONEY_CFG|LINE_USER_ID|LIFF_ID|LIFF_CHANNEL|SHEET_ID)$/.test(k) && !(k in all)) { all[k] = v; console.warn('propsBackup: ค่า ' + k + ' หายไป เก็บฉบับสำรองเดิมไว้'); } });
  const rows = Object.keys(all).filter(k => !PROPS_SECRET.test(k)).sort().map(k => [k, all[k], stamp_()]);
  sh.clearContents(); sh.getRange(1, 1, 1, 3).setValues([['key', 'value', 'at']]);
  if (rows.length) sh.getRange(2, 1, rows.length, 3).setNumberFormat('@').setValues(rows);
  return rows.length;
}
function propsRestore() {
  const ss = ss_();
  const sh = ss.getSheetByName('Props'); if (!sh || sh.getLastRow() < 2) { Logger.log('ไม่มีแท็บ Props'); return; }
  const have = props.getProperties(); let n = 0;
  sh.getRange(2, 1, sh.getLastRow() - 1, 2).getValues().forEach(([k, v]) => { if (k && !(k in have) && !PROPS_SECRET.test(k)) { props.setProperty(String(k), String(v)); n++; } });
  Logger.log('กู้คืน ' + n + ' ค่า');
}

/* ===================== 🧪 ทดสอบกู้ข้อมูลสำรอง (อ่านอย่างเดียว ไม่แก้ชีตจริง) ===================== */
/** เปิดไฟล์สำรองล่าสุด อ่านทุกแท็บทุกแถว เทียบกับชีตจริง → บอกว่ากู้กลับได้ครบไหม */
function backupCheck_() {
  const fid = props.getProperty('BACKUP_FOLDER_ID');
  if (!fid) return { ok: false, why: 'ยังไม่เคยสำรอง (กด สำรองตอนนี้ ก่อน)' };
  const id = props.getProperty('SHEET_ID') || SpreadsheetApp.getActiveSpreadsheet().getId();
  const live = SpreadsheetApp.openById(id), pre = DriveApp.getFileById(id).getName() + ' (สำรอง ';
  const files = DriveApp.getFolderById(fid).getFiles(), list = [];
  while (files.hasNext()) { const f = files.next(); if (f.getName().indexOf(pre) === 0 && !f.isTrashed()) list.push(f); }
  if (!list.length) return { ok: false, why: 'ไม่พบไฟล์สำรองในโฟลเดอร์' };
  list.sort((a, b) => b.getDateCreated() - a.getDateCreated());
  const bk = SpreadsheetApp.openById(list[0].getId()), tabs = [];
  let ok = true, want = {}; try { want = JSON.parse(props.getProperty('BACKUP_ROWS') || '{}'); } catch (e) {}
  live.getSheets().forEach(sh => {
    const name = sh.getName(), b = bk.getSheetByName(name), liveRows = Math.max(0, sh.getLastRow() - 1);
    if (!b) { tabs.push({ name: name, live: liveRows, backup: null, ok: false }); ok = false; return; }
    const vals = b.getLastRow() > 1 ? b.getRange(1, 1, b.getLastRow(), Math.max(1, b.getLastColumn())).getValues() : [[]];   // อ่านจริงทั้งแท็บ
    const head = (vals[0] || []).join('|') === sh.getRange(1, 1, 1, Math.max(1, sh.getLastColumn())).getValues()[0].join('|');
    const bkRows = Math.max(0, vals.length - 1), good = liveRows === 0 && bkRows === 0 ? true : head && (want[name] != null ? bkRows >= want[name] : bkRows > 0);
    if (!good) ok = false;
    tabs.push({ name: name, live: liveRows, backup: bkRows, head: head, ok: good });
  });
  const res = { ok: ok, file: list[0].getName(), url: list[0].getUrl(), date: Utilities.formatDate(list[0].getDateCreated(), TZ, 'yyyy-MM-dd HH:mm'), copies: list.length, tabs: tabs, at: stamp_() };
  props.setProperty('BACKUP_CHECK', JSON.stringify({ ok: ok, at: res.at, date: res.date }));
  return res;
}
/** รันใน editor ได้: ดูผลใน Execution log */
function backupCheck() { const r = backupCheck_(); console.log(JSON.stringify(r, null, 1)); return r; }

/* ===================== 🔔 เตือนโควตา (LINE / Gemini / Drive) ส่ง LINE หาเจ้าของ ===================== */
/** วันละครั้งในรอบเตือน: LINE ใช้ ≥80% (เดือนละครั้งต่อระดับ 80/95) · Gemini ติดโควตา (429) วันนี้ ≥3 ครั้ง · Drive ≥80% */
function quotaWatch_() {
  const now = new Date(), ymd = Utilities.formatDate(now, TZ, 'yyyy-MM-dd'), ym = ymd.slice(0, 7);
  if (props.getProperty('QUOTA_CHECKED') === ymd + Utilities.formatDate(now, TZ, 'H')) return;
  props.setProperty('QUOTA_CHECKED', ymd + Utilities.formatDate(now, TZ, 'H'));   // ชั่วโมงละครั้ง
  const msgs = [];
  try {
    const q = quota_();
    if (q && q.limit) {
      props.setProperty('QUOTA_PCT', String(Math.round(q.used / q.limit * 1000) / 1000));   // ให้ pushFunOk_ ใช้ตัดของสนุกตอนโควตาใกล้เต็ม
      const pct = q.used / q.limit, lv = pct >= 0.95 ? 95 : pct >= 0.8 ? 80 : 0, key = ym + ':' + lv;
      if (lv && props.getProperty('QUOTA_WARN_LINE') !== key && !(lv === 80 && props.getProperty('QUOTA_WARN_LINE') === ym + ':95')) {
        props.setProperty('QUOTA_WARN_LINE', key);
        msgs.push('📨 โควตา LINE เดือนนี้ใช้ไป ' + Math.round(pct * 100) + '% (' + q.used + '/' + q.limit + ')' + (lv === 95 ? '\nใกล้เต็มแล้ว ถ้าเต็มการ์ดทวงและการ์ดรางวัลจะส่งไม่ได้จนต้นเดือนหน้า' : '\nการทวงและการ์ดในกลุ่มนับตามจำนวนคนในกลุ่ม'));
      }
    }
  } catch (e) {}
  try {
    const h = aiHealth_();
    if (h.d === ymd) {
      const q429 = Object.keys(h.m || {}).reduce((a, k) => a + ((h.m[k] || {}).q || 0), 0);
      if (q429 >= 3 && props.getProperty('QUOTA_WARN_AI') !== ymd) {
        props.setProperty('QUOTA_WARN_AI', ymd);
        msgs.push('🤖 Gemini ตอบว่าใช้ถี่/โควตาเต็ม ' + q429 + ' ครั้งวันนี้ (สำเร็จ ' + (h.ok || 0) + ' ครั้ง)\nอ่านใบเสร็จอาจช้าหรือไม่ได้ ระบบลองรุ่นสำรองให้เองแล้ว');
      }
    }
  } catch (e) {}
  try {
    const used = DriveApp.getStorageUsed(), lim = DriveApp.getStorageLimit();
    if (lim && used / lim >= 0.8 && props.getProperty('QUOTA_WARN_DRIVE') !== ym) {
      props.setProperty('QUOTA_WARN_DRIVE', ym);
      msgs.push('💾 พื้นที่ Google Drive ใช้ไป ' + Math.round(used * 100 / lim) + '% แล้ว (รูปสลิป/ใบเสร็จเก็บที่นี่)');
    }
  } catch (e) {}
  if (msgs.length) push_('🔔 แมวกวักเตือนโควตา\n' + msgs.join('\n\n') + '\n\nดูทั้งหมด: แอป → ⚙ ตั้งค่า → สถานะระบบและโควตา');
  return msgs;
}

/* ===================== 🩺 สถานะระบบ (บอกแค่ว่าตั้งค่าแล้วหรือยัง ไม่ส่งค่าลับออกไป) ===================== */
/** 📊 โควตา/พื้นที่ของหลังบ้าน (ดูในแอป: ตั้งค่า → สถานะระบบและโควตา) */
function statusQuota_(P) {
  const o = {};
  try { o.drive = { used: DriveApp.getStorageUsed(), limit: DriveApp.getStorageLimit() }; } catch (e) {}
  try {
    const id = P.SHEET_ID, ss = id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
    o.cells = ss.getSheets().reduce((a, sh) => a + sh.getMaxRows() * sh.getMaxColumns(), 0);
  } catch (e) {}
  o.props = Object.keys(P).reduce((a, k) => a + k.length + String(P[k]).length, 0);
  o.groupsCfg = Object.keys(P).filter(k => k.indexOf('LG_') === 0).reduce((a, k) => Math.max(a, Utilities.newBlob(String(P[k])).getBytes().length), 0);   // กลุ่มที่ตั้งค่าใหญ่สุด (ไบต์)
  o.groupsCfgMax = GRP_PROP_MAX;
  try {
    const c = grpCfg_(), all = grpRows_('all');
    o.groups = { on: Object.keys(c).filter(g => c[g].on).length, all: Object.keys(c).length,
      pools: all.filter(x => x.kind === 'pool' && x.status === 'open').length, recs: all.filter(x => x.kind === 'grec' && x.on && !x.deleted).length,
      open: all.filter(x => !x.kind && x.status === 'open').length };
  } catch (e) {}
  return o;
}
function statusInfo_() {
  const P = props.getProperties(), has = k => !!(P[k] && String(P[k]).trim() && String(P[k]).indexOf('ใส่') !== 0);
  let triggers = [];
  try { triggers = ScriptApp.getProjectTriggers().map(t => t.getHandlerFunction()); } catch (e) {}
  let quota = null;
  try { quota = quota_(); } catch (e) {}
  const counts = {};
  try {
    const id = P.SHEET_ID, ss = id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
    ss.getSheets().forEach(sh => { counts[sh.getName()] = Math.max(0, sh.getLastRow() - 1); });
  } catch (e) {}
  let mail = '';
  try { mail = Session.getEffectiveUser().getEmail(); } catch (e) {}
  return {
    ver: BACKEND_VER, now: stamp_(), account: mail,
    line: { token: has('LINE_TOKEN'), owner: has('LINE_USER_ID'), quota: quota },
    ai: (() => { const o = { key: has('GEMINI_API_KEY'), model: P.GEMINI_MODEL || AI_MODELS[0], day: adminAiDay_() }; try { o.health = aiHealthInfo_(); } catch (e) {} try { o.samples = aiSamples_().length; } catch (e) {} return o; })(),
    lastTick: P.LAST_TICK || '', weeklySent: P.WEEKLY_SENT || '', backup: P.BACKUP_SENT || '', backupCheck: (() => { try { return JSON.parse(P.BACKUP_CHECK || 'null'); } catch (e) { return null; } })(),
    vault: { personal: has('VAULT2_SALT') },
    security: { webhook: has('WEBHOOK_SECRET'), dev: P.HK_DEV === '1', devSince: P.HK_DEV_SINCE || '' },   // 🔐 หน้าสถานะเตือนถ้ายังไม่ล็อก webhook หรือเปิดโหมดทดสอบค้าง
    triggers: triggers, rows: counts, ...statusQuota_(P),
  };
}
