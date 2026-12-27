// The night town. One moon (top right) lights everything. Used by both pages and by the film.
// From the UI aesthetics list: limited palette, one light source, parallax layers, soft pulsing
// lanterns, emissive glow, height fog, birds, and falling letters in place of falling petals.
const LET=[...'ترجمانغزەكلدبوسشقەيپچ'];
function rnd(i){const x=Math.sin(i*127.1+11.7)*43758.5453;return x-Math.floor(x)}
function glow(X,x,y,r,c,a){const g=X.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'rgba(255,190,70,0)');X.save();X.globalAlpha*=a;X.globalCompositeOperation='lighter';X.fillStyle=g;X.fillRect(x-r,y-r,2*r,2*r);X.restore()}
function town(X,w,h,t,o={}){
  const u=Math.max(h/600,w/1500),base=h*(o.base??1),mx=w*.86,my=h*(w<h*1.2?.1:.2),sh=o.shift||0;X.save();
  let g=X.createLinearGradient(0,0,0,h);g.addColorStop(0,'#071630');g.addColorStop(.55,'#123a73');g.addColorStop(1,'#2f7ab5');X.fillStyle=g;X.fillRect(0,0,w,h);
  for(let i=0;i<70;i++){X.globalAlpha=.35+.5*Math.abs(Math.sin(t*.6+i*2.1));X.fillStyle='#dff1ff';const s=(rnd(i)*1.6+.7)*u;X.fillRect(rnd(i+90)*w,rnd(i+200)*h*.5,s,s)}X.globalAlpha=1;
  g=X.createRadialGradient(mx,my,0,mx,my,230*u);g.addColorStop(0,'rgba(214,236,255,.55)');g.addColorStop(1,'rgba(214,236,255,0)');X.fillStyle=g;X.fillRect(0,0,w,h);
  X.fillStyle='#f4f8ff';X.beginPath();X.arc(mx,my,38*u,0,7);X.fill();
  const hill=(y,a,f,p,c)=>{X.fillStyle=c;X.beginPath();X.moveTo(0,h);for(let x=0;x<=w+12;x+=12)X.lineTo(x,base-y*u-a*u*(Math.sin((x/u+p)*f)+.45*Math.sin((x/u+p)*f*2.3+1)));X.lineTo(w,h);X.fill()};
  hill(205,42,.0052,100+sh*.2,'#2a64a0');hill(150,34,.0068,500+sh*.45,'#1c4c86');
  g=X.createLinearGradient(0,base-190*u,0,base-60*u);g.addColorStop(0,'rgba(124,196,238,0)');g.addColorStop(1,'rgba(124,196,238,.28)');X.fillStyle=g;X.fillRect(0,base-190*u,w,140*u);
  // houses, lit edge on the moon side
  const n=Math.ceil(w/(74*u))+4,off=(sh*.8*u)%(74*u);
  for(let i=-1;i<n;i++){const k=i+Math.floor(sh*.8/74),x=i*74*u-off,bw=(56+rnd(k)*26)*u,bh=(52+rnd(k+7)*54)*u,y=base-bh-14*u;
    if(k%7===3){const s=x+bw*.5;X.fillStyle='#0f3264';X.fillRect(s-8*u,base-255*u,16*u,250*u);X.fillRect(s-14*u,base-196*u,28*u,8*u);X.beginPath();X.moveTo(s-10*u,base-255*u);X.lineTo(s,base-306*u);X.lineTo(s+10*u,base-255*u);X.fill();X.fillStyle='#7cc4ee';X.fillRect(s+6*u,base-253*u,2*u,240*u)}
    X.fillStyle='#0f3264';X.fillRect(x,y,bw,bh+20*u);X.fillStyle='#174680';X.beginPath();X.moveTo(x-7*u,y);X.lineTo(x+bw*.5,y-24*u);X.lineTo(x+bw+7*u,y);X.fill();X.strokeStyle='#7cc4ee';X.lineWidth=2*u;X.beginPath();X.moveTo(x+bw*.5,y-24*u);X.lineTo(x+bw+7*u,y);X.stroke();
    for(let j=0;j<2;j++)if(rnd(k*3+j)>.35){const q=.72+.28*Math.sin(t*1.3+k*2+j);X.globalAlpha=q;X.fillStyle='#ffc53d';const a=x+(12+j*24)*u,b=y+18*u;X.fillRect(a,b,12*u,17*u);X.globalAlpha=1;glow(X,a+6*u,b+8*u,34*u,'rgba(255,190,70,.5)',q)}}
  hill(16,9,.011,sh*1.2,'#081a38');
  for(let i=0;i<5;i++){const x=((rnd(i)*w*1.2+t*(26+i*5)*u)%(w*1.2))-w*.1,y=h*(.2+.05*i)+10*u*Math.sin(t+i),f=6*u*Math.sin(t*7+i*2);X.strokeStyle='#dff1ff';X.globalAlpha=.75;X.lineWidth=2.4*u;X.beginPath();X.moveTo(x-11*u,y-f);X.quadraticCurveTo(x-4*u,y-5*u,x,y);X.quadraticCurveTo(x+4*u,y-5*u,x+11*u,y-f);X.stroke()}X.globalAlpha=1;
  if(o.letters!==0){X.textAlign='center';X.direction='rtl';for(let i=0;i<(o.letters||20);i++){const sp=16+rnd(i+5)*20,y=((rnd(i+31)*h+t*sp*u)%(h*1.15))-h*.08,x=rnd(i+61)*w+24*u*Math.sin(t*.5+i);X.save();X.translate(x,y);X.rotate(.5*Math.sin(t*.7+i*1.7));X.globalAlpha=.3+.45*rnd(i+3);X.fillStyle=i%3?'#ffc53d':'#dff1ff';X.font=`${(22+rnd(i+17)*26)*u}px Ami,serif`;X.fillText(LET[i%LET.length],0,0);X.restore()}}
  X.restore()}
function hero(c){const still=matchMedia('(prefers-reduced-motion:reduce)').matches;let vis=true,last=0;const X=c.getContext('2d');
  const size=()=>{const k=Math.min(1.5,devicePixelRatio||1);c.width=c.clientWidth*k;c.height=c.clientHeight*k;if(still)town(X,c.width,c.height,3)};
  const ob=new ResizeObserver(size);ob.observe(c);const io=new IntersectionObserver(e=>vis=e[0].isIntersecting);io.observe(c);
  document.fonts.load('30px Ami','ت').then(()=>{size();if(still)return;requestAnimationFrame(function f(n){if(vis&&!document.hidden&&n-last>40){last=n;town(X,c.width,c.height,n/1000,{shift:scrollY*.25+n/1000*5})}requestAnimationFrame(f)})})}
