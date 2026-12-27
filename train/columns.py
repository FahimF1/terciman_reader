"""Cut one column out of a page, following the printed rules even when they lean.
   Boxes are written in thousandths of the page: right/left edges near the rules, top, bottom."""
import cv2,numpy as np
from PIL import Image
def rules(g):
    bg=cv2.medianBlur(cv2.resize(g,None,fx=.25,fy=.25),51); bg=cv2.resize(bg,(g.shape[1],g.shape[0]))
    d=cv2.subtract(bg,g); m=(d>28).astype('uint8')*255
    v=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((70,1),'uint8'))
    v=cv2.dilate(v,np.ones((90,7),'uint8'))
    n,l,s,_=cv2.connectedComponentsWithStats(v); out=[]
    for i in range(1,n):
        if s[i][3]>500 and s[i][2]<90:
            y,x=np.where(l==i); b,a=np.polyfit(y,x,1); out.append((a,b,s[i][1],s[i][1]+s[i][3]))
    return sorted(out)
def tilt(rs):
    return float(np.median([r[1] for r in rs])) if rs else 0.
def column(path,x0,x1,y0,y1,pad=10):
    """x0,x1,y0,y1 in thousandths. Snaps to a rule when one is within 2% of the edge."""
    g=cv2.imread(str(path),0); H,W=g.shape; rs=rules(g); b=tilt(rs); ym=(y0+y1)/2000*H
    def edge(x,sgn):
        X=x/1000*W; near=[r for r in rs if abs(r[0]+r[1]*ym-X)<.022*W and r[2]<y1/1000*H and r[3]>y0/1000*H]
        if near:
            r=min(near,key=lambda r:abs(r[0]+r[1]*ym-X)); return r[0]+sgn*pad,r[1]
        return X-b*ym,b
    (a0,b0),(a1,b1)=edge(x0,1),edge(x1,-1); T,B=y0/1000*H,y1/1000*H
    k=np.tan(np.arctan(b))
    # rows lean with the page too: shift the right side by the same angle
    src=np.float32([[a0+b0*T,T],[a1+b1*T,T-k*(a1-a0)],[a1+b1*B,B-k*(a1-a0)],[a0+b0*B,B]])
    w,h=int(a1-a0),int(B-T); dst=np.float32([[0,0],[w,0],[w,h],[0,h]])
    return Image.fromarray(cv2.warpPerspective(g,cv2.getPerspectiveTransform(src,dst),(w,h),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE))
