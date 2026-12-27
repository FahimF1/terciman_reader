"""Letters and words wrong. Same letter in two codes (ه/ە, ك/ک, ى/ی, ،/,) counts as the same.
   python3 score.py TESSDATA_DIR MODEL name name ..."""
import sys,re,subprocess,json,unicodedata
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0,str(Path(__file__).parent))
from PIL import Image
from lines import cut
P=Path(__file__).parent.parent/'private'
M=str.maketrans({'ە':'ه','ة':'ه','ۀ':'ه','ي':'ی','ى':'ی','ك':'ک','گ':'ک','ڃ':'ج','ڇ':'ج','ڄ':'ج','ۉ':'و','ۆ':'و','ڼ':'ن','ڵ':'ل','،':',','ـ':None,'\u200c':None,'\u200f':None,'\u200e':None,'\u202b':None,'\u202c':None,'*':None})
def norm(s): return ' '.join(unicodedata.normalize('NFC',s).translate(M).split())
def ed(a,b):
    p=list(range(len(b)+1))
    for i,x in enumerate(a,1):
        q=[i]
        for j,y in enumerate(b,1): q.append(min(p[j]+1,q[-1]+1,p[j-1]+(x!=y)))
        p=q
    return p[-1]
letters=lambda s: re.sub(r'[^\u0621-\u06d5\u0660-\u0669]','',s)
def words(s): return [w for w in (letters(x) for x in s.split()) if w]
def read(d,m,f): return subprocess.run(['tesseract',str(f),'-','--tessdata-dir',d,'-l',m,'--psm','13'],capture_output=True,text=True,env={'OMP_THREAD_LIMIT':'1','PATH':'/usr/local/bin:/usr/bin:/bin'}).stdout.strip().replace('\n',' ')
def run(d,m,names,show=0):
    L=[];pics=[]
    for n in names:
        T=(P/f'typed/{n}.txt').read_text(encoding='utf8').splitlines(); C=cut(Image.open(P/f'cols/{n}.png')); assert len(T)==len(C),(n,len(T),len(C))
        for i,(t,c) in enumerate(zip(T,C)):
            if t=='#': continue
            f=f'/tmp/s_{n}_{i}.png'; c.save(f); L.append((n,i,t));pics.append(f)
    with ThreadPoolExecutor(2) as x: R=list(x.map(lambda f:read(d,m,f),pics))
    e=N=we=wn=0;out=[]
    for (n,i,t),r in zip(L,R):
        a,b=letters(norm(t)),letters(norm(r)); k=ed(a,b); A,B=words(norm(t)),words(norm(r)); w=ed(A,B)
        e+=k;N+=len(a);we+=w;wn+=len(A); out.append((n,i,k,t,r))
    return dict(lines=len(L),letters=N,letters_wrong=e,letter_pct=round(100*e/N,2),words=wn,words_wrong=we,word_pct=round(100*we/wn,2)),out
if __name__=='__main__':
    s,o=run(sys.argv[1],sys.argv[2],sys.argv[3:]); print(sys.argv[2],s); json.dump(o,open(f'/tmp/out_{sys.argv[2]}.json','w'),ensure_ascii=False)
