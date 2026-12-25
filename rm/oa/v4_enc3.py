import sys
KS=tuple(sys.argv[1].split(','))
ONCE=('42','21','21-1','35','35-1')
import io,os
import numpy as np
from apng import APNG,PNG
from playwright.sync_api import sync_playwright
from PIL import Image
O='/home/claude/tools/bill/'
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1024,'height':546});g.set_content('<body style="margin:0"></body>');[g.add_script_tag(path='/home/claude/tools/bill/'+z) for z in ('bill.js','eat.js','sw.js')]
    for L,k in tuple((q,q) for q in KS):
        fr=[]
        for i in range(12):
            g.evaluate("([L,t])=>{document.body.innerHTML=draw(L,t)}",[L,i/12+.02]); fr.append(Image.open(io.BytesIO(g.screenshot())).convert('RGB'))
        for col in (250,220,190,160,128,110,96,80,64):
            s=Image.new('RGB',(1024,546*4)); [s.paste(fr[z].crop((130,0,1010,546)).crop((0,0,620,546)),(0 if q%2 else 0,546*q)) for q,z in enumerate((0,4,8))]; s.paste(fr[0],(0,546*3)); s.paste(fr[4].crop((0,0,400,546*1)),(620,0)); s.paste(fr[4].crop((160,120,440,540)),(620,546)); s.paste(fr[4].crop((160,120,440,540)),(620,546*2)); s.paste(fr[0].crop((640,120,1010,340)).resize((400,546)),(622,546))
            pal=s.quantize(col,method=Image.Quantize.MEDIANCUT,kmeans=4,dither=0); A=[np.asarray(f.quantize(palette=pal,dither=0)) for f in fr]; pl=(pal.getpalette()+[0]*768)[:768]; TR=255
            an=APNG(); prev=None
            for a in A:
                if prev is None: d=a; x=y=0
                else:
                    ch=a!=prev; ch=ch if ch.any() else np.eye(546,1024,dtype=bool)&(np.arange(1024)==0); ys,xs=np.where(ch); y,Y,x,X=ys.min(),ys.max()+1,xs.min(),xs.max()+1; d=np.where(ch,a,TR)[y:Y,x:X]
                im=Image.fromarray(d.astype('uint8'),'P'); im.putpalette(pl); bio=io.BytesIO(); im.save(bio,'PNG',optimize=False,compress_level=9,transparency=TR,bits=8)
                an.append(PNG.from_bytes(bio.getvalue()),delay=200,delay_den=1000,x_offset=int(x),y_offset=int(y),blend_op=0 if prev is None else 1,depose_op=0); prev=a
            an.num_plays=1 if k in ONCE else 0; f=O+f'oa2a-{k}.png'; an.save(f); z=os.path.getsize(f)
            if z<=290000: break
        q=fr[-1 if k in ONCE else 0].quantize(128,dither=0); q.save(O+f'oa2-{k}.png',optimize=True); print(k,col,z,os.path.getsize(O+f'oa2-{k}.png'),Image.open(f).n_frames)
exec(open('/home/claude/maewkwak/rm/oa/v3_fix.py').read().replace("('28','28-1','28-2')",repr(KS)).replace('/home/claude/maewkwak/oa2a','/home/claude/tools/bill/oa2a'))
