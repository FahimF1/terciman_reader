"""Real printed lines, each shown several times with small changes. python3 real.py OUT_FOLDER COPIES name name ..."""
import os,random,sys
from pathlib import Path
import numpy as np
from bidi.algorithm import get_display
from PIL import Image,ImageFilter
from lines import find_lines,trim
P=Path(__file__).parent.parent/'private'
def vary(im,top,bottom,step,rnd,noise):
    j=int(step*.09)
    c=im.crop((0,max(0,top+rnd.randint(-j,j)),im.width,min(im.height,bottom+rnd.randint(-j,j))))
    c=c.rotate(rnd.uniform(-.6,.6),3,fillcolor=int(np.percentile(np.asarray(c),80)))
    h=rnd.randint(56,84); c=c.resize((max(8,int(c.width*rnd.uniform(.93,1.07)*h/c.height)),h),3)
    x=np.asarray(c,float); x=(x-x.mean())*rnd.uniform(.75,1.35)+x.mean()+rnd.uniform(-25,25)+noise.normal(0,rnd.uniform(0,5),x.shape)
    c=Image.fromarray(np.clip(x,0,255).astype('uint8'))
    if rnd.random()<.4: c=c.filter(ImageFilter.GaussianBlur(rnd.uniform(.2,.9)))
    return trim(c,rnd.randint(4,26)) if rnd.random()<.75 else c
folder,copies,names=sys.argv[1],int(sys.argv[2]),sys.argv[3:]
os.makedirs(folder,exist_ok=True); rnd,noise,n=random.Random(3),np.random.default_rng(5),0
for name in names:
    im=Image.open(P/f'cols/{name}.png').convert('L'); step,found=find_lines(im); T=(P/f'typed/{name}.txt').read_text(encoding='utf8').splitlines(); assert len(T)==len(found)
    for (a,b),t in zip(found,T):
        if t=='#': continue
        for _ in range(copies+(6 if len(t)<16 else 0)):
            c=vary(im,a,b,step,rnd,noise); base=f'{folder}/{n:05d}'; c.save(base+'.png'); v=get_display(t.replace('،',','),base_dir='R')
            Path(base+'.box').write_text(f'WordStr 0 0 {c.width} {c.height} 0 #{v}\n\t 0 0 {c.width} {c.height} 0\n',encoding='utf8'); n+=1
print(n,'pictures')
