#!/usr/bin/env python3
"""🙋 รูปแทนตัวจากตัวละครเด่นในเกม: ตัดเฉพาะหัวจาก folk/bNNN.webp (สีหน้าแรก) → av/NNN.webp (224px)
ไม่ใส่ชื่อหรือเรื่องของตัวละคร (รีโปเปิดสาธารณะ) · เพิ่ม/ลดตัว: แก้ P แล้วรัน แล้วแก้ AVF ใน mkcat.js กับ GACHA_AVF ใน Gacha.gs ให้ตรงกัน"""
import os, glob
from PIL import Image
P = [1, 2, 3, 4, 5, 6, 37, 38, 39, 40, 80, 81, 86, 94, 19, 20, 21, 12, 50, 46, 97, 98, 119, 139]
FIX = {21: 60, 27: 60}   # ผมทรงสูง: เลื่อนกรอบลง
os.makedirs('av', exist_ok=True)
for f in glob.glob('av/*'): os.remove(f)
for n in P:
    m = Image.open(f'folk/b{n:03d}.webp').convert('RGBA'); q = m.crop((0, 0, m.width // 4, m.height)); cx = q.width // 2
    a = q.getchannel('A').point(lambda v: 255 if v > 60 else 0); top = a.getbbox()[1]; b = a.tobytes(); w = q.width
    def span(y):
        r = b[y * w:(y + 1) * w]; L = r.rfind(b'\0', 0, cx) + 1; R = r.find(b'\0', cx); return L, (w if R < 0 else R)
    S = {y: span(y) for y in range(top, min(q.height, top + 330))}; wd = lambda y: S[y][1] - S[y][0]; k = FIX.get(n, 0)
    ym = max((y for y in S if top + k < y < top + 210 + k), key=wd); neck = min((y for y in S if ym + 20 < y < ym + 120), key=wd)
    if n in FIX: neck = max(neck, top + 262)
    L = min(S[y][0] for y in S if y <= neck); R = max(S[y][1] for y in S if y <= neck); bot = neck + 10
    s = int(max(bot - top, R - L) * 1.08); y0 = bot - s if bot - top < s else top - 4
    o = Image.new('RGBA', (s, s)); o.paste(q, (s // 2 - (L + R) // 2, -y0)); o.resize((224, 224), Image.LANCZOS).save(f'av/{n:03d}.webp', quality=84)
print(len(P), 'ตัว', sum(os.path.getsize(f) for f in glob.glob('av/*')), 'ไบต์')
