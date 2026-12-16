#!/usr/bin/env python3
"""ทำให้ตู้เกม หน้าเว็บ = หลังบ้าน (รันหลังแก้สินค้าใน mkcast.js หรือแก้ตัวสร้างโจทย์ใน tools_game_gen.js)
- คัดลอกรายการสินค้า/ซุ้มเทศกาล/ปฏิทินจันทรคติ จาก mkcast.js → apps-script/Gacha.gs (ระหว่าง GAME-CAT:BEGIN/END)
- คัดลอกตัวสร้างโจทย์ tools_game_gen.js → mkgame.js และ Gacha.gs (ระหว่าง GAME-GEN:BEGIN/END)
check.sh เรียก `python3 tools_game_sync.py --check` ว่าตรงกันแล้ว"""
import re, sys, pathlib
R = pathlib.Path(__file__).parent
cast = (R / 'mkcast.js').read_text()
a = cast.index('  /* ═════════════ 🏪 สินค้าทุกร้าน'); b = cast.index('  /* ═════════════ 🛍 วาดสินค้า')
cat = cast[a:b].rstrip() + '\n'
cat_block = ('/* GAME-CAT:BEGIN — สร้างจาก mkcast.js ด้วย tools_game_sync.py ห้ามแก้ตรงนี้ */\n'
             'const GAME_CAT = (function () {\n' + cat +
             '  return { shops: shops, FAIR: FAIR, FAIR_BASE: FAIR_BASE, fairOf: fairOf, lunarFest: lunarFest, shopDef: shopDef, POS: POS };\n'
             '})();\n/* GAME-CAT:END */')
gen = (R / 'tools_game_gen.js').read_text().strip()
pair = (R / 'tools_pair_engine.js').read_text().strip()
pair_block = '/* PAIR-ENGINE:BEGIN — สร้างจาก tools_pair_engine.js ด้วย tools_game_sync.py ห้ามแก้ตรงนี้ */\n' + pair + '\n/* PAIR-ENGINE:END */'
gen_block = '/* GAME-GEN:BEGIN — สร้างจาก tools_game_gen.js ด้วย tools_game_sync.py ห้ามแก้ตรงนี้ */\n' + gen + '\n/* GAME-GEN:END */'

def put(path, block, tag, indent=''):
    p = R / path; s = p.read_text()
    blk = '\n'.join((indent + l) if l else l for l in block.split('\n'))
    pat = re.compile(r'[ \t]*/\* ' + tag + r':BEGIN.*?/\* ' + tag + r':END \*/', re.S)
    if not pat.search(s): raise SystemExit(f'ไม่พบ {tag} ใน {path}')
    new = pat.sub(lambda m: blk, s, count=1)
    return p, s, new

jobs = [put('apps-script/Gacha.gs', cat_block, 'GAME-CAT'), put('apps-script/Gacha.gs', gen_block, 'GAME-GEN'), put('mkgame.js', gen_block, 'GAME-GEN', '  ')]
if '--check' in sys.argv:
    # ทำทีละไฟล์ต่อกัน (Gacha.gs มี 2 บล็อก)
    g = (R / 'apps-script/Gacha.gs').read_text()
    for tag, blk in (('GAME-CAT', cat_block), ('GAME-GEN', gen_block), ('PAIR-ENGINE', pair_block)):
        m = re.search(r'/\* ' + tag + r':BEGIN.*?/\* ' + tag + r':END \*/', g, re.S)
        if not m or m.group(0) != blk: raise SystemExit(f'Gacha.gs {tag} ไม่ตรง → รัน python3 tools_game_sync.py')
    mg = (R / 'mkgame.js').read_text()
    m = re.search(r'[ \t]*/\* GAME-GEN:BEGIN.*?/\* GAME-GEN:END \*/', mg, re.S)
    want = '\n'.join(('  ' + l) if l else l for l in gen_block.split('\n'))
    if not m or m.group(0) != want: raise SystemExit('mkgame.js GAME-GEN ไม่ตรง → รัน python3 tools_game_sync.py')
    if (R / 'mkpair.js').exists():
        mp = (R / 'mkpair.js').read_text(); m = re.search(r'[ \t]*/\* PAIR-ENGINE:BEGIN.*?/\* PAIR-ENGINE:END \*/', mp, re.S)
        if not m or m.group(0) != '\n'.join(('  ' + l) if l else l for l in pair_block.split('\n')): raise SystemExit('mkpair.js PAIR-ENGINE ไม่ตรง → รัน python3 tools_game_sync.py')
    print('ok'); sys.exit(0)
# เขียน: Gacha.gs สองบล็อกต่อกัน
p = R / 'apps-script/Gacha.gs'; s = p.read_text()
for tag, blk in (('GAME-CAT', cat_block), ('GAME-GEN', gen_block), ('PAIR-ENGINE', pair_block)):
    s = re.sub(r'/\* ' + tag + r':BEGIN.*?/\* ' + tag + r':END \*/', lambda m: blk, s, count=1, flags=re.S)
p.write_text(s)
p = R / 'mkgame.js'; s = p.read_text()
want = '\n'.join(('  ' + l) if l else l for l in gen_block.split('\n'))
s = re.sub(r'[ \t]*/\* GAME-GEN:BEGIN.*?/\* GAME-GEN:END \*/', lambda m: want, s, count=1, flags=re.S)
p.write_text(s)
if (R / 'mkpair.js').exists():
    p = R / 'mkpair.js'; s = p.read_text()
    want = '\n'.join(('  ' + l) if l else l for l in pair_block.split('\n'))
    s = re.sub(r'[ \t]*/\* PAIR-ENGINE:BEGIN.*?/\* PAIR-ENGINE:END \*/', lambda m: want, s, count=1, flags=re.S)
    p.write_text(s)
print('ซิงก์แล้ว')
