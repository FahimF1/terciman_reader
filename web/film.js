const CV=$('c'),X=CV.getContext('2d'),INK='#0f2142',PAPER='#fbf1d6',GOLD='#ffc53d',SKY='#7cc4ee',BAD='#c2331f',WH='#f3f7ff',NAVY='#0c2146';
const F=(s,b)=>`${b?800:400} ${s}px Ale,Georgia,serif`,A=s=>`${s}px Ami,serif`;
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ez=v=>{v=cl(v);return v*v*(3-2*v)},at=(t,a,d=.6)=>ez((t-a)/d);
function T(s,x,y,f,c=WH,al='left',rtl){X.font=f;X.fillStyle=c;X.textAlign=al;X.direction=rtl?'rtl':'ltr';X.textBaseline='alphabetic';X.fillText(s,x,y)}
function R(x,y,w,h,f){X.fillStyle=f;X.fillRect(x,y,w,h)}
function box(x,y,w,h,c,lw=6){X.strokeStyle=c;X.lineWidth=lw;X.strokeRect(x,y,w,h)}
function sheet(x,y,w,h){X.save();X.shadowColor='rgba(4,16,38,.65)';X.shadowBlur=34;X.shadowOffsetX=-14;X.shadowOffsetY=20;R(x,y,w,h,PAPER);X.restore()} // light from the top right
const al=(a,f)=>{X.save();X.globalAlpha*=cl(a);f();X.restore()};
const back=t=>{const g=X.createLinearGradient(0,0,0,920);g.addColorStop(0,'#0a1d40');g.addColorStop(1,'#184a86');X.fillStyle=g;X.fillRect(0,0,1920,920);for(let i=0;i<16;i++){X.save();X.globalAlpha=.07;X.translate(rnd(i+61)*1920,((rnd(i)*1000+t*14*(1+rnd(i+4)))%1080)-60);X.rotate(.4*Math.sin(t*.5+i));T(LET[i],0,0,A(70+rnd(i+9)*80),SKY,'center',1);X.restore()}};
const LN=['اخطار','غزتەمز ايچون سپارش ايدلمش اك نفيس','و خوش خط حروفات اوچ بش كونلرە قدر','كلەجكدر.','مشتريلرە يوللانەجق «غزتە آچقيچى»','فورالدە جملە سنوى و آلتى آيلق مشتريلرە','يوللانەجقدر.'];
let INKROW=null;function inkRows(){if(INKROW)return INKROW;const o=document.createElement('canvas');o.width=820;o.height=700;const x=o.getContext('2d',{willReadFrequently:true});x.fillStyle='#fff';x.fillRect(0,0,820,700);x.fillStyle='#000';x.font=A(50);x.direction='rtl';LN.forEach((l,i)=>{x.textAlign=i?'right':'center';x.fillText(l,i?785:410,72+94*i)});const d=x.getImageData(0,0,820,700).data,r=[];for(let y=0;y<700;y++){let n=0;for(let k=0;k<820;k++)if(d[(y*820+k)*4]<128)n++;r.push(n)}return INKROW=r}
const TEACH=[['General Arabic reader','آناطولى متلىء أيران ستلمى كزماتاية',84.7],['Bosnian Arebica model','آناطولى سئلەسى، ايران مئلەسى كرمانيايە',34.5],['Terciman model','آناطولى مسئلەسى، ايران مسئلەسى كرمانيايە',6.9]],TRUE=TEACH[2][1].split(' ');
const S=[
['A newspaper few can read',13,'Terciman was the newspaper of the Crimean Tatars, printed in Bakhchysarai from 1883 to 1918. Its Arabic letters are hard for most people to read today.',t=>{
  town(X,1920,920,t,{shift:t*14,letters:16});const y=940-790*at(t,.8,1.6);sheet(220,y,900,1000);const m=670;
  T('ترجمان',m,y+215,A(190),INK,'center',1);R(270,y+262,800,6,INK);T('ديلدە، فكردە، ايشدە برلك',m,y+345,A(62),INK,'center',1);R(270,y+385,800,3,INK);
  X.save();X.beginPath();X.rect(220,y+390,900,600);X.clip();LN.forEach((l,i)=>T(l,i?1045:m,y+465+72*i,A(44),INK,i?'right':'center',1));X.restore();
  al(at(t,3),()=>{X.shadowColor='#071630';X.shadowBlur=18;T('Terciman',1200,470,F(110,1),GOLD);T('“The interpreter”',1204,540,F(50));X.shadowBlur=0});
  al(at(t,5.4),()=>{X.shadowColor='#071630';X.shadowBlur=18;T('Its motto:',1204,640,F(38));T('“Unity in language,',1204,700,F(46,1));T('thought and work”',1204,756,F(46,1))})}],
['Find the lines',11,'First it finds the lines. Rows full of ink are text and empty rows are gaps, so it cuts one strip for each line.',t=>{
  back(t);const r=inkRows(),X0=940,Y0=120,n=Math.floor(700*at(t,1.2,3.4));sheet(X0,Y0,820,700);LN.forEach((l,i)=>T(l,X0+(i?785:410),Y0+72+94*i,A(50),INK,i?'right':'center',1));
  X.fillStyle=GOLD;for(let y=0;y<n;y+=2)X.fillRect(X0-24-r[y]*1.15,Y0+y,r[y]*1.15,1.7);if(t>1.2&&n<700)R(X0-10,Y0+n-3,840,6,BAD);
  al(at(t,.4),()=>{T('Ink in each row',150,190,F(58,1));T('Long bar: text',150,262,F(46));T('Short bar: a gap',150,322,F(46))});
  LN.forEach((l,i)=>al(at(t,5.4+i*.3,.4),()=>box(X0+14,Y0+14+94*i,792,84,BAD)));al(at(t,8),()=>T('7 lines found',150,720,F(76,1),GOLD))}],
['Read the letters',13,'A small model slides along each line. In every thin strip it guesses which letter it sees.',t=>{
  back(t);const w='غزتەمز ايچون نفيس',c=[...w],size=170;X.font=A(size);X.direction='rtl';const full=X.measureText(w).width,x1=960+full/2;sheet(220,110,1480,320);T(w,x1,320,A(size),INK,'right',1);
  const p=cl((t-1)/9.4)*c.length,i=Math.min(c.length-1,Math.floor(p));X.font=A(size);X.direction='rtl';const pos=k=>x1-X.measureText(w.slice(0,k)).width,a=pos(i),b=pos(i+1),x=a+(b-a)*at(p-i,0,1);
  if(t>.8&&p<c.length){X.save();X.globalCompositeOperation='multiply';R(x-60,130,96,280,'#ffd97a');X.restore();box(x-60,130,96,280,BAD)}
  const K={'غ':['ع','ف'],'ز':['ر','ژ'],'ت':['ن','ث'],'ە':['د','م'],'م':['ە','ف'],'ا':['ل','آ'],'ي':['پ','ب'],'چ':['ج','خ'],'و':['ر','ق'],'ن':['ت','ب'],'ف':['ق','غ'],'س':['ش','ص']}[c[i]];
  if(K&&p<c.length&&t>.8){T('Its best guesses',240,540,F(48,1));[[c[i],.92],[K[0],.24],[K[1],.1]].forEach(([g,v],k)=>{T(g,330,636+k*92,A(76),WH,'center',1);R(410,596+k*92,540*v*cl((p-i)*3),46,k?SKY:GOLD)})}
  al(at(t,1.2),()=>{T('Read so far',1680,540,F(48,1),WH,'right');T(w.slice(0,Math.min(c.length,Math.floor(p+.35))),1680,680,A(110),GOLD,'right',1)});T('Simplified for this film',1680,860,F(34),SKY,'right')}],
['Start from a cousin',12,'It did not start from zero. It began as a copy of a model that reads old Bosnian in Arabic letters. The languages differ, but many letters match.',t=>{
  back(t);sheet(180,170,640,430);T('Bosnian Arebica',500,255,F(52,1),INK,'center');T('Slavic language',500,312,F(40),INK,'center');al(at(t,3,1.2),()=>{sheet(1100,170,640,430);T('Terciman',1420,255,F(52,1),INK,'center');T('Turkic language',1420,312,F(40),INK,'center')});
  const g=[...'مپچكل'];g.forEach((q,i)=>{T(q,268+i*116,490,A(120),INK,'center',1);const k=at(t,3.8+i*.45,1.1);if(k>0){const x=268+i*116+920*k,y=490-190*Math.sin(Math.PI*k);T(q,x,y,A(120),k<1?GOLD:INK,'center',1)}});
  al(at(t,2),()=>T('copy',960,400,F(54,1),GOLD,'center'));al(at(t,7.4),()=>{T('Before any new lessons it already read',960,735,F(50),WH,'center');T('66 of 100 words',960,835,F(92,1),GOLD,'center')})}],
['Teach it',14,'Then it practised on 323 real lines. It looks, guesses, sees the right answer and changes itself a little, thousands of times.',t=>{
  back(t);T('One line, read by each model',130,110,F(56,1));T('Words wrong in 100',1360,110,F(46,1));
  TEACH.forEach(([n,s,e],i)=>al(at(t,.7+i*3.4),()=>{const y=160+i*245;sheet(130,y,1170,205);T(n,165,y+52,F(40,1),INK);let x=1265;s.split(' ').forEach((w,k)=>{X.font=A(66);X.direction='rtl';const ww=X.measureText(w).width+22;T(w,x,y+155,A(66),w===TRUE[k]?INK:BAD,'right',1);x-=ww});const b=330*e/84.7*at(t,1.1+i*3.4,1);R(1360,y+60,b,84,i===2?GOLD:SKY);T(e.toFixed(0),1380+b,y+128,F(78,1),i===2?GOLD:WH)}));}],
['The exam',12,'The exam used 86 lines from an issue it had never seen. It got 93 of 100 words right. On older type it did worse.',t=>{
  back(t);const k=Math.floor(100*at(t,.6,3));for(let i=0;i<k;i++){const x=150+(i%20)*44,y=130+Math.floor(i/20)*84;R(x,y,32,64,i<93?GOLD:'#ffffff00');if(i>=93)box(x+3,y+3,26,58,'#ff9a86',5)}
  al(at(t,3),()=>{T('93 of 100 words',150,680,F(104,1),GOLD);T('fully right, May 1913 pages',154,750,F(48))});
  al(at(t,5.6),()=>{sheet(1180,150,590,560);T('Older type',1475,250,F(56,1),INK,'center');T('29 of 41',1475,420,F(130,1),BAD,'center');T('words right, one',1475,520,F(44),INK,'center');T('January 1913 notice',1475,578,F(44),INK,'center')});al(at(t,8),()=>T('No expert has checked these answers yet',960,860,F(46,1),WH,'center'))}],
['What is next',12,'Next, an expert checks the answers, and the model learns the older type. The aim is to help people search and read these pages again.',t=>{
  town(X,1920,920,t+40,{shift:300+t*14,letters:22,base:1.04});[['An expert checks the test answers','next'],['Teach it the older type, before 1913','next'],['Help people search and read these pages','the goal']].forEach(([a,b],i)=>al(at(t,.6+i*1.1),()=>{const y=100+i*158;sheet(300,y,1320,130);T(a,350,y+82,F(56,1),INK);T(b,1570,y+80,F(42),INK,'right')}));
  al(at(t,4.2),()=>{R(0,600,1920,200,'rgba(7,22,48,.82)');T('Made by Fahim Karim, with assistance from Claude AI',960,680,F(56,1),GOLD,'center');T('Newspaper pages: IRCICA, Istanbul, openaccess.ircica.org',960,750,F(42),WH,'center')})}]];
let q=0;const ST=S.map(s=>{const a=q;q+=s[1];return a}),DUR=q;
function draw(t){t=cl(t,0,DUR-.001);let i=S.length-1;while(ST[i]>t)i--;const u=t-ST[i],[n,d,c,f]=S[i];X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;R(0,0,1920,1080,NAVY);
  X.save();X.beginPath();X.rect(0,0,1920,920);X.clip();al(Math.min(at(u,0,.4),i===S.length-1?1:1-at(u,d-.4,.4)),()=>f(u));X.restore();
  R(0,920,1920,160,'#071630');R(0,920,1920*t/DUR,6,GOLD);T(`${i+1}. ${n}`,60,1016,F(46,1),GOLD);X.font=F(37);const L=[''];c.split(' ').forEach(w=>{const z=L.at(-1)+(L.at(-1)?' ':'')+w;X.measureText(z).width>1200?L.push(w):L[L.length-1]=z});L.forEach((l,k)=>T(l,660,(L.length>2?972:L.length>1?990:1014)+k*(L.length>2?42:50),F(37)));return i}
let t0=8,playing=false,last=0,shown=-1;
S.forEach(([n],i)=>{const b=document.createElement('button');b.type='button';b.textContent=`${i+1}. ${n}`;b.onclick=()=>{t0=ST[i]+.01;go(true)};$('steps').append(b)});
function paint(){const i=draw(t0);$('seek').value=Math.round(1000*t0/DUR);$('seek').setAttribute('aria-valuetext','Step '+(i+1)+': '+S[i][0]);if(i!==shown){shown=i;$('cap').textContent=S[i][2];[...$('steps').children].forEach((b,k)=>b.setAttribute('aria-pressed',k===i))}}
let raf=0;function tick(n){if(!playing)return;const dt=Math.min(.1,(n-last)/1000);if(dt>0){t0+=dt;last=n}if(t0>=DUR){t0=DUR-.01;go(false);return}paint();cancelAnimationFrame(raf);raf=requestAnimationFrame(tick)}
function go(on){playing=on;$('play').textContent=on?'Pause':'Play the film';if(on){last=performance.now();raf=requestAnimationFrame(tick)}else paint()}
$('play').onclick=()=>{if(!playing&&(t0>=DUR-.05||t0===8))t0=0;go(!playing)};CV.onclick=()=>$('play').click();$('seek').oninput=e=>{t0=e.target.value/1000*DUR;if(!playing)paint();last=performance.now()};
window.FILM={draw,DUR,ST};
Promise.all([document.fonts.load(A(54),'ا'),document.fonts.load(F(40)),document.fonts.load(F(40,1))]).catch(()=>{}).then(()=>{INKROW=null;shown=-1;paint();window.READY=1});
