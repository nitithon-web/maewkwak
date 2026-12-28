#!/usr/bin/env python3
"""สร้าง sw.js จาก tools_sw_template.js: ใส่เวอร์ชัน + ลายนิ้วมือ SHA-1 ของทุกไฟล์ที่เก็บในเครื่อง
ใช้: python3 build_sw.py 124   (รันหลังแก้ไฟล์อื่นเสร็จ และหลังเปลี่ยน ?v= ใน html)"""
import hashlib, json, sys, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
VER = sys.argv[1]
FILES = ['bgpat.css', 'privacy.html', 'terms.html', 'money.html', 'split.html', 'vault.html', 'hk.html', 'hk.js', 'hkhead.js', 'hkld.js', 'jod.png', 'jod-flex.png', 'jod-cheer.png', 'jod-angry.png', 'jod-mad.png', 'jod-sleep.png', 'jod-gold.png', 'jod-silver.png', 'jod-bronze.png', 'jod-flash.png', 'jod-turtle.png', 'jod-snail.png', 'jod-sloth.png', 'manifest.json', 'style.css', 'hub.js', 'mcore.js', 'money.js', 'owe.js', 'scat.js', 'qrcode.js', 'vault.js', 'admin.html', 'admin.js', 'chars.html', 'chars.js', 'acct.js', 'mkcat.js', 'mkcard.js', 'mkcast.js', 'mkgame.js', 'mkpair.js', 'eventbg.js', 'activity.html', 'activity.js', 'me.html', 'me.js', 'friends.html', 'friends.js', 'mkscene.js', 'mextra.js', 'mkfb.js', 'fbart.js', 'eatfx.js', 'icon-192.png', 'icon-512.png', 'icon-180.png', 'icon-mask-512.png']
h = {f: hashlib.sha1(open(f, 'rb').read()).hexdigest()[:12] for f in FILES}
t = open('tools_sw_template.js').read().replace('__VER__', VER).replace('__HASH__', json.dumps(h, indent=1))
open('sw.js', 'w').write(t)
json.dump({'ver': VER, 'hash': h}, open('/tmp/sw_hash.json', 'w'))
print('sw.js v' + VER, len(h), 'files')
