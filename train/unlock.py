"""Turn a small finished (integer) model back into a trainable (decimal) one.
   python3 unlock.py MODEL.lstm OUT.lstm
Every weight is stored as a whole number and a scale. Multiply them back."""
import struct,sys
import numpy as np
b=open(sys.argv[1],'rb').read(); out=bytearray(); i=last=0; n=0
while i<len(b)-20:
    if b[i] in (0x81,0x85):
        d1,d2=struct.unpack_from('<ii',b,i+1); s=i+10
        if 1<=d1<=2000 and 1<=d2<=2000 and s+d1*d2+4<len(b):
            k,=struct.unpack_from('<I',b,s+d1*d2); e=s+d1*d2+4
            if d1<=k<=d1+64 and e+8*k<=len(b):
                sc=np.frombuffer(b,'<f8',k,e)[:d1]
                if np.isfinite(sc).all() and (sc>=0).all() and sc.max()<100:
                    w=np.frombuffer(b,'i1',d1*d2,s).reshape(d1,d2)*sc[:,None]
                    out+=b[last:i]+bytes([b[i]&~1])+struct.pack('<iid',d1,d2,0.)+w.astype('<f8').tobytes()
                    i=last=e+8*k; n+=1; print('matrix',d1,d2,'max',abs(w).max()); continue
    i+=1
tail=bytearray(b[last:]); print('tail',len(tail),bytes(tail[:120]))
out+=tail; open(sys.argv[2],'wb').write(out); print(n,'matrices')
# clear the "finished" flag that follows the network description
o=bytearray(open(sys.argv[2],'rb').read()); s=o.rfind(b'O1c1]')+5; o[s]&=0xFE; open(sys.argv[2],'wb').write(o)
