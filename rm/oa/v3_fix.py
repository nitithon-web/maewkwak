# เรียง chunk ให้เหมือนชุดที่ใช้ใน LINE อยู่แล้ว: IHDR PLTE tRNS acTL fcTL IDAT …
import struct,zlib,hashlib
from PIL import Image
for k in ('28','28-1','28-2'):
    f=f'/home/claude/maewkwak/oa2a-{k}.png'; h=lambda:[hashlib.md5((lambda i:(i.seek(q),i.convert('RGB'))[1])(Image.open(f)).tobytes()).hexdigest() for q in range(12)]
    a=h(); d=open(f,'rb').read(); p=8; c=[]
    while p<len(d):
        n=struct.unpack('>I',d[p:p+4])[0]; t=d[p+4:p+8]; b=d[p+8:p+8+n]; p+=12+n
        if t==b'fcTL': b=b[:20]+struct.pack('>HH',1,5)+b[24:]
        c.append((t,b))
    pre=[x for x in c if x[0] in(b'PLTE',b'tRNS')]; c=[c[0]]+pre+[x for x in c[1:] if x not in pre]
    open(f,'wb').write(d[:8]+b''.join(struct.pack('>I',len(b))+t+b+struct.pack('>I',zlib.crc32(t+b)) for t,b in c))
    print(k,'ภาพเหมือนเดิมทุกจังหวะ' if h()==a else 'ภาพเปลี่ยน!',len(open(f,'rb').read()))
