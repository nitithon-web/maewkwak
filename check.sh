#!/usr/bin/env bash
# ตรวจรีโปแมวกวักก่อน/หลังอัปขึ้นระบบ
#   ./check.sh          ตรวจในเครื่อง: ไวยากรณ์ js, รวม .gs, ลายนิ้วมือ sw.js, ?v= ตรงกัน, หาค่าลับหลุด
#   ./check.sh --gs     + สร้าง out/รหัส.gs (รวมตามลำดับ) ไว้วางทับในโปรเจกต์ Apps Script
#   ./check.sh --live   + เทียบ SHA-1 ทุกไฟล์ใน sw.js กับเว็บจริง (รันหลัง push ทุกครั้ง)
set -u
cd "$(dirname "$0")"
GS_ORDER="Code Slip Money Chat Owe Ai Group Line Friend Admin Account Gacha Push"
SITE="https://nitithon-web.github.io/maewkwak/"
fail=0
ok()  { printf '  ✅ %s\n' "$1"; }
bad() { printf '  ❌ %s\n' "$1"; fail=1; }

echo "1) ไวยากรณ์ js"
n=0; for f in *.js; do if node --check "$f" 2>/tmp/chk.err; then n=$((n+1)); else bad "$f: $(head -3 /tmp/chk.err | tr '\n' ' ')"; fi; done
ok "ผ่าน $n ไฟล์"

echo "2) หลังบ้าน apps-script/*.gs"
tmp=$(mktemp --suffix=.js)
for g in $GS_ORDER; do [ -f "apps-script/$g.gs" ] || bad "ไม่มี apps-script/$g.gs"; cat "apps-script/$g.gs"; echo; done > "$tmp"
for f in apps-script/*.gs; do b=$(basename "$f" .gs); case " $GS_ORDER " in *" $b "*) ;; *) bad "$f ไม่อยู่ในลำดับรวม (แก้ GS_ORDER + CLAUDE.md)";; esac; done
if node --check "$tmp" 2>/tmp/chk.err; then ok "รวมแล้ว $(wc -l < "$tmp") บรรทัด · BACKEND_VER $(grep -o 'BACKEND_VER = [0-9]*' apps-script/Code.gs | grep -o '[0-9]*$')"; else bad "รวมแล้วไวยากรณ์ผิด: $(head -3 /tmp/chk.err | tr '\n' ' ')"; fi
if [ "${1:-}" = "--gs" ]; then mkdir -p out; cp "$tmp" "out/รหัส.gs"; ok "สร้าง out/รหัส.gs แล้ว (out/ ไม่ขึ้นรีโป)"; fi
if [ -f tests/rounding.test.js ]; then if node tests/rounding.test.js > /tmp/chk.rt 2>&1; then ok "ทดสอบปัดเศษเว็บ=แอป ผ่าน $(grep -c '✅' /tmp/chk.rt) ข้อ"; else bad "ทดสอบปัดเศษไม่ผ่าน: $(grep '❌' /tmp/chk.rt | head -2 | tr '\n' ' ')"; fi; fi
python3 - <<'PY' || bad "คลาส CSS ใน mkgame.js ซ้ำกับ mkcard.js (โหลดหน้าเดียวกัน ทับกัน)"
import re, sys
f = lambda n: set(re.findall(r'(?:^|[}\n])\s*\.(mkg-[a-z]+)\s*\{', open(n, encoding='utf8').read()))
x = f('mkgame.js') & f('mkcard.js'); print('  ซ้ำ:', x) if x else None; sys.exit(1 if x else 0)
PY
if [ -f tests/parse.test.js ]; then if node tests/parse.test.js > /tmp/chk.ps 2>&1; then ok "อ่านยอดเงินจากข้อความ แอป = แชท $(tail -1 /tmp/chk.ps)"; else bad "อ่านยอดเงินจากข้อความ"; cat /tmp/chk.ps; fi; fi
if [ -f tests/ai_consent.test.js ]; then if node tests/ai_consent.test.js > /tmp/chk.ac 2>&1; then ok "ขออนุญาตก่อนส่งให้ AI $(tail -1 /tmp/chk.ac)"; else bad "ขออนุญาตก่อนส่งให้ AI ไม่ผ่าน: $(grep "❌" /tmp/chk.ac | head -2)"; fi; fi
if [ -f tests/cats.test.js ]; then if node tests/cats.test.js > /tmp/chk.ct 2>&1; then ok "หมวดเดาจากคำ แอป = หลังบ้าน"; else bad "หมวดเดาจากคำไม่ตรง (mcore.js KW vs Money.gs MONEY_CATS)"; fi; fi
if [ -f tests/friend_slip.test.js ]; then if node tests/friend_slip.test.js > /tmp/chk.fs 2>&1; then ok "สลิปแจ้งคืนเพื่อน + ร้านประจำ $(tail -1 /tmp/chk.fs)"; else bad "สลิปแจ้งคืนเพื่อนไม่ผ่าน: $(grep "❌" /tmp/chk.fs | head -2)"; fi; fi
if [ -f tests/bill_hero.test.js ]; then if node tests/bill_hero.test.js > /tmp/chk.bh 2>&1 && grep -q "ผิด 0" /tmp/chk.bh; then ok "ภาพการ์ดเปิดบิลตามชื่อ $(tail -1 /tmp/chk.bh)"; else bad "ภาพการ์ดเปิดบิล: $(tail -2 /tmp/chk.bh)"; fi; fi
if [ -f tests/eat_go.test.js ]; then if node tests/eat_go.test.js > /tmp/chk.eg 2>&1; then ok "ไปไหนต่อดี + ภาพการ์ดผล $(tail -1 /tmp/chk.eg)"; else bad "ไปไหนต่อดี ไม่ผ่าน: $(grep "❌" /tmp/chk.eg | head -2)"; fi; fi
if [ -f tests/eat_edit.test.js ]; then if node tests/eat_edit.test.js > /tmp/chk.ee 2>&1; then ok "กินไหนดี แก้/ลบรายการ $(tail -1 /tmp/chk.ee)"; else bad "กินไหนดี แก้/ลบรายการ ไม่ผ่าน: $(grep "❌" /tmp/chk.ee | head -2)"; fi; fi
if [ -f tests/chat_cmd.test.js ]; then if node tests/chat_cmd.test.js > /tmp/chk.cc 2>&1; then ok "คีย์ลัดในแชท $(tail -1 /tmp/chk.cc)"; else bad "คีย์ลัดในแชท ไม่ผ่าน: $(grep "❌" /tmp/chk.cc | head -2)"; fi; fi
if [ -f tests/chat_guard.test.js ]; then if node tests/chat_guard.test.js > /tmp/chk.cg 2>&1; then ok "กันพลาดในแชท (BACKEND 93) $(tail -1 /tmp/chk.cg)"; else bad "กันพลาดในแชท (BACKEND 93) ไม่ผ่าน: $(grep "❌" /tmp/chk.cg | head -2)"; fi; fi
if [ -f tests/slip_e2e.test.js ]; then cat apps-script/{Code,Slip,Money,Chat,Owe,Ai,Group,Line,Friend,Admin,Account,Gacha,Push}.gs > /tmp/chk.all.gs; node tests/slip_e2e.test.js /tmp/chk.all.gs > /tmp/chk.se 2>&1; if grep -q " / 0 ไม่ผ่าน" /tmp/chk.se; then ok "สลิปครบวงจร $(tail -1 /tmp/chk.se)"; else bad "สลิปครบวงจร ไม่ผ่าน: $(grep "❌" /tmp/chk.se | head -2)"; fi; fi
if [ -f tools_game_sync.py ]; then if python3 tools_game_sync.py --check >/tmp/chk.gs2 2>&1; then ok "ตู้เกม: สินค้า/ตัวสร้างโจทย์ หน้าเว็บ = หลังบ้าน"; else bad "ตู้เกมไม่ตรง: $(cat /tmp/chk.gs2 | tail -1)"; fi; fi
if [ -f tests/backend.test.js ]; then
  if node tests/backend.test.js "$tmp" > /tmp/chk.test 2>&1; then ok "ทดสอบหลังบ้าน ผ่าน $(grep -c '✅' /tmp/chk.test) ข้อ (tests/backend.test.js)"; else bad "ทดสอบหลังบ้านไม่ผ่าน: $(grep '❌' /tmp/chk.test | head -3 | tr '\n' ' ')$(tail -2 /tmp/chk.test | tr '\n' ' ')"; fi
fi
if [ -f tests/push.test.js ]; then if node tests/push.test.js > /tmp/chk.pu 2>&1; then ok "แจ้งเตือนบนเครื่อง $(tail -1 /tmp/chk.pu)"; else bad "แจ้งเตือนบนเครื่อง: $(grep "❌\|Error" /tmp/chk.pu | head -2)"; fi; fi
if [ -f tests/payme.test.js ]; then if node tests/payme.test.js > /tmp/chk.pm 2>&1; then ok "การรับ-จ่ายเงินในแอป $(tail -1 /tmp/chk.pm)"; else bad "การรับ-จ่ายเงินในแอป ไม่ผ่าน: $(tail -3 /tmp/chk.pm)"; fi; fi
if [ -f tests/speed.test.js ]; then if node tests/speed.test.js > /tmp/chk.sp 2>&1; then ok "อ่านชีตไม่ซ้ำต่อคำขอ $(tail -1 /tmp/chk.sp)"; else bad "อ่านชีตซ้ำ/ช้า: $(grep "❌" /tmp/chk.sp | head -2)"; fi; fi
if [ -f tests/chars.test.js ]; then if node tests/chars.test.js "$tmp" > /tmp/chk.ch 2>&1; then ok "คลังตัวละคร เจ้าของเท่านั้น $(tail -1 /tmp/chk.ch)"; else bad "คลังตัวละคร ไม่ผ่าน: $(grep '❌' /tmp/chk.ch | head -2)$(tail -1 /tmp/chk.ch)"; fi; fi
if [ -f tests/god.test.js ]; then if node tests/god.test.js "$tmp" > /tmp/chk.gd 2>&1; then ok "ตู้เทพและมาร $(tail -1 /tmp/chk.gd) $(grep -c '✅' /tmp/chk.gd) ข้อ"; else bad "ตู้เทพและมาร: $(grep "❌\|Error" /tmp/chk.gd | head -3)"; fi; fi
if [ -f tests/backend2.test.js ]; then   # ชุดทดสอบแยก harness สด (ประหยัดโควตา LINE · error เว็บ · จดรับคืนในแอป · คนนอกบิล)
  if node tests/backend2.test.js "$tmp" > /tmp/chk.t2 2>&1; then ok "ทดสอบหลังบ้านชุด 2 ผ่าน $(grep -c '✅' /tmp/chk.t2) ข้อ"; else bad "ทดสอบหลังบ้านชุด 2 ไม่ผ่าน: $(grep '❌' /tmp/chk.t2 | head -3 | tr '\n' ' ')$(tail -2 /tmp/chk.t2 | tr '\n' ' ')"; fi
fi
if [ -f tests/fuzz_group.test.js ]; then   # 🎲 สุ่มใช้งานบิลกลุ่ม 8 ชุด × 1,500 ขั้น: ค้างกัน/รายจ่ายในแอปต้องตรงกับบิลทุกขั้น
  fz=0; for s in 1 2 3 4 5 6 7 8; do node tests/fuzz_group.test.js "$tmp" $s 1500 > /tmp/chk.fz 2>&1 || { fz=1; break; }; done
  if [ $fz = 0 ]; then ok "สุ่มใช้งานบิลกลุ่ม 8 ชุด ค้างกันตรงบิลทุกขั้น"; else bad "สุ่มบิลกลุ่มเจอยอดไม่ตรง: $(tail -2 /tmp/chk.fz | tr '\n' ' ')"; fi
fi
rm -f "$tmp"

echo "3) sw.js + ?v="
python3 - <<'PY' || fail=1
import re, hashlib, json, sys, glob
s = open('sw.js').read()
ver = re.search(r"const VER = '(\d+)'", s).group(1)
H = json.loads(re.search(r'const HASH = (\{.*?\});', s, re.S).group(1))
err = 0
for f, h in H.items():
    try: a = hashlib.sha1(open(f, 'rb').read()).hexdigest()[:12]
    except FileNotFoundError: print('  ❌ sw.js อ้างถึงไฟล์ที่ไม่มี', f); err = 1; continue
    if a != h: print('  ❌ ลายนิ้วมือไม่ตรง', f, '→ รัน python3 build_sw.py', ver, 'ใหม่ (ท้ายสุด)'); err = 1
vs = {}
for f in glob.glob('*.html'):
    for v in re.findall(r'\.(?:js|css)\?v=(\d+)', open(f).read()): vs.setdefault(v, set()).add(f)
if len(vs) > 1: print('  ❌ ?v= ไม่ตรงกัน', {k: sorted(x) for k, x in vs.items()}); err = 1
elif vs and list(vs)[0] != ver: print('  ❌ ?v=' + list(vs)[0], 'แต่ sw.js เป็น v' + ver); err = 1
if not err: print('  ✅ sw.js v' + ver, len(H), 'ไฟล์ตรงหมด · ?v=' + ver + ' ทุก html')
sys.exit(err)
PY

echo "4) ค่าลับหลุด (รีโปสาธารณะ)"
hits=$(grep -rnIE "AIza[0-9A-Za-z_-]{30,}|ya29\.[0-9A-Za-z_-]{20,}|\?wh=[0-9a-f]{16,}|#k=[0-9a-f]{20,}|Bearer [A-Za-z0-9+/=]{40,}|\b0[689][0-9]-?[0-9]{3}-?[0-9]{4}\b" --exclude-dir=.git --exclude-dir=out --exclude=check.sh --exclude=qrcode.js . | grep -v "vault.html.*0812345678" || true)
if [ -n "$hits" ]; then bad "เจอข้อความที่หน้าตาเหมือนค่าลับ:"; echo "$hits" | cut -c1-160 | sed 's/^/     /'; else ok "ไม่พบ"; fi

if [ "${1:-}" = "--live" ]; then
  echo "5) เทียบเว็บจริง $SITE"
  python3 - "$SITE" <<'PY' || fail=1
import re, json, hashlib, sys, urllib.request, time
site = sys.argv[1]
H = json.loads(re.search(r'const HASH = (\{.*?\});', open('sw.js').read(), re.S).group(1))
H['sw.js'] = hashlib.sha1(open('sw.js', 'rb').read()).hexdigest()[:12]
bad = []
for f, h in H.items():
    try: b = urllib.request.urlopen(site + f + '?chk=' + str(int(time.time())), timeout=20).read()
    except Exception as e: bad.append(f + ' (' + str(e)[:40] + ')'); continue
    if hashlib.sha1(b).hexdigest()[:12] != h: bad.append(f)
if bad: print('  ❌ บนเว็บยังไม่ตรง', len(bad), 'ไฟล์:', ', '.join(bad), '→ รอ 1–2 นาทีแล้วรันใหม่'); sys.exit(1)
print('  ✅ เว็บจริงตรงในเครื่องครบ', len(H), 'ไฟล์')
PY
fi

echo; [ $fail = 0 ] && echo "✅ ผ่านทั้งหมด" || echo "❌ มีจุดต้องแก้"
exit $fail
