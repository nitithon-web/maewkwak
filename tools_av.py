#!/usr/bin/env python3
"""🙋 รูปแทนตัวจากตัวละครเด่นในเกม: ตัดเฉพาะหัวจาก folk/bNNN.webp (สีหน้าแรก) → av/NNN.webp (224px · NNNxmas = ชุดเทศกาล)
ไม่ใส่ชื่อหรือเรื่องของตัวละคร (รีโปเปิดสาธารณะ) · เพิ่ม/ลดตัว: แก้ P แล้วรัน แล้วแก้ AVF ใน mkcat.js กับ GACHA_AVF ใน Gacha.gs ให้ตรงกัน"""
import os, glob
from PIL import Image
P = '001 002 003 004 005 006 037 038 039 040 080 081 086 094 019 020 021 012 050 046 097 098 119 139 007 010 011 029 030 043 048 055 077 090 104 109 118 136 147 149 008 013 016 023 027 031 033 034 059 060 061 096 102 110 111 122 123 124 125 130 132 140 141 143 169 042 045 053 066 067 068 069 070 071 072 073 074 091 103 146 151 001cny 006cny 002cny 040hallo 003hallo 039hallo 005song 003song 004loy 006loy 040ny 001ny 003xmas 040xmas 086xmas'.split()
FIX = {21: 60, 27: 60}   # ผมทรงสูง: เลื่อนกรอบลง
os.makedirs('av', exist_ok=True)
for f in glob.glob('av/*'): os.remove(f)
for v in P:
    n = int(v[:3])
    m = Image.open(f'folk/b{v}.webp').convert('RGBA'); q = m.crop((0, 0, m.width // 4, m.height)); cx = q.width // 2
    a = q.getchannel('A').point(lambda v: 255 if v > 60 else 0); top = a.getbbox()[1]; b = a.tobytes(); w = q.width
    def span(y):
        r = b[y * w:(y + 1) * w]; L = r.rfind(b'\0', 0, cx) + 1; R = r.find(b'\0', cx); return L, (w if R < 0 else R)
    S = {y: span(y) for y in range(top, min(q.height, top + 330))}; wd = lambda y: S[y][1] - S[y][0]; k = FIX.get(n, 0)
    ym = max((y for y in S if top + k < y < top + 210 + k), key=wd); neck = min((y for y in S if ym + 20 < y < ym + 120), key=wd)
    if n in FIX: neck = max(neck, top + 262)
    fl, fr = S[ym]; bot = neck + 6; px = q.load()
    for y in range(ym, q.height):   # ลบหางที่โผล่ข้างไหล่ (ส่วนที่ไม่ติดกับแกนกลาง)
        if y < neck - 46: continue
        l, r = S.get(y, (0, w))
        for x in list(range(0, max(0, l - 1))) + list(range(min(w, r + 1), w)): px[x, y] = (0, 0, 0, 0)
    s = int(max((fr - fl) * 1.2, (bot - top) * 1.03)); cxh = (fl + fr) // 2   # หน้ากว้างเท่ากันทุกตัว · หมวก/ผมสูง = ย่อให้พอดี
    o = Image.new('RGBA', (s, s)); o.paste(q, (s // 2 - cxh, s // 2 - (top + bot) // 2 + int(s * .01))); o.resize((224, 224), Image.LANCZOS).save(f'av/{v}.webp', quality=84)
print(len(P), 'ตัว', sum(os.path.getsize(f) for f in glob.glob('av/*')), 'ไบต์')
