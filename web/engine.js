const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const say=t=>$('stat').textContent=t;
let W,cur=[],busy=false;
function engine(){ // one worker, built from code already inside this page
  return W??=(async()=>{
    const src=new TextDecoder().decode(b64($('wk').textContent));
    const head='const M=Uint8Array.from(atob("'+$('model').textContent+'"),c=>c.charCodeAt(0));self.fetch=async()=>new Response(M);\n'; // the worker gets its model from here, never the network
    const url=URL.createObjectURL(new Blob([head,src],{type:'text/javascript'}));
    const w=await Tesseract.createWorker('terciman',1,{langPath:'https://local.invalid',workerPath:url,workerBlobURL:false,corePath:'inline.js',cacheMethod:'none',gzip:false});
    await w.setParameters({tessedit_pageseg_mode:'13',preserve_interword_spaces:'0'});
    return w})().catch(e=>{W=null;throw e});
}
async function prep(src,r){ // cut out the marked part, in grey
  const im=new Image();im.src=src;await im.decode();
  r??=[0,0,1,1];const sx=r[0]*im.naturalWidth,sy=r[1]*im.naturalHeight,sw=r[2]*im.naturalWidth,sh=r[3]*im.naturalHeight;
  const k=Math.min(1,3000/Math.max(sw,sh)),c=document.createElement('canvas');c.width=sw*k;c.height=sh*k;
  const x=c.getContext('2d',{alpha:false});x.imageSmoothingQuality='high';x.drawImage(im,sx,sy,sw,sh,0,0,c.width,c.height);return c;
}
function findLines(c){ // printed lines repeat at an even distance: find it, then the middle of each line
  const w=c.width,h=c.height,d=c.getContext('2d').getImageData(0,0,w,h).data,g=new Float32Array(w*h),hist=new Uint32Array(256);
  for(let i=0;i<g.length;i++){g[i]=d[i*4]*.299+d[i*4+1]*.587+d[i*4+2]*.114;hist[g[i]|0]++}
  let paper=255,n=0;while(paper>0&&(n+=hist[paper])<g.length*.15)paper--;
  const ink=new Float32Array(h);for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(g[y*w+x]<paper-65)ink[y]++;
  const mean=ink.reduce((a,b)=>a+b,0)/h,cor=[];let per=0,best=0;
  for(let l=20;l<Math.min(140,h/2.2);l++){let s=0;for(let y=0;y+l<h;y++)s+=(ink[y]-mean)*(ink[y+l]-mean);cor[l]=s/(h-l)}
  const top=Math.max(...cor.filter(v=>v!=null),0);
  for(let l=22;l<cor.length-1;l++)if(cor[l]>top*.72&&cor[l]>=cor[l-1]&&cor[l]>=cor[l+1]){per=l;best=cor[l];break}
  if(!per||h/per<7){ // a few loose lines: split at the empty rows instead
    const runs=[];let max=Math.max(...ink)*.02+1;for(let y=0;y<h;y++)if(ink[y]>max){const p=runs.at(-1);if(p&&y-p[1]<h*.025)p[1]=y;else runs.push([y,y])}
    const tall=Math.max(...runs.map(r=>r[1]-r[0]));
    return runs.filter(r=>r[1]-r[0]>tall*.4).map(([a,b])=>[Math.max(0,a-8),Math.min(h,b+8)])}
  const sg=per*.16,R=Math.ceil(sg*3),sm=new Float32Array(h);
  for(let y=0;y<h;y++){let a=0,b=0;for(let k=-R;k<=R;k++){const q=y+k;if(q<0||q>=h)continue;const v=Math.exp(-k*k/(2*sg*sg));a+=v*ink[q];b+=v}sm[y]=a/b}
  const max=Math.max(...sm),pk=[];for(let y=1;y<h-1;y++)if(sm[y]>max*.1&&sm[y]>=sm[y-1]&&sm[y]>sm[y+1])pk.push(y);
  const keep=[];for(const y of pk.sort((a,b)=>sm[b]-sm[a]))if(keep.every(q=>Math.abs(q-y)>=per*.65))keep.push(y);
  return keep.sort((a,b)=>a-b).map(y=>[Math.max(0,Math.round(y-per*.62)),Math.min(h,Math.round(y+per*.6))]);
}
function strip(c,[a,b],full=0){ // one line, 72 px tall, with the blank paper beside it cut away
  const h=b-a,w=c.width,d=c.getContext('2d').getImageData(0,a,w,h).data,g=new Uint8Array(w*h),hist=new Uint32Array(256);
  for(let i=0;i<g.length;i++){g[i]=d[i*4]*.299+d[i*4+1]*.587+d[i*4+2]*.114;hist[g[i]]++}
  let paper=255,n=0;while(paper>0&&(n+=hist[paper])<g.length*.15)paper--;
  const ink=x=>{let s=0;for(let y=h*.12|0;y<h*.9;y++)if(g[y*w+x]<paper-65)s++;return s},runs=[];
  for(let x=0;x<w;x++){const v=ink(x);if(v<2)continue;const r=runs.at(-1);if(r&&x-r[1]<h*2.2){r[1]=x;r[2]+=v}else runs.push([x,x,v])}
  const r=runs.sort((p,q)=>q[2]-p[2])[0]||[0,w-1],p=h*14/72,x0=Math.max(0,r[0]-p),x1=Math.min(w,r[1]+p);
  const H=72,k=H/Math.max(h,full),o=document.createElement('canvas');o.width=Math.max(8,(x1-x0)*k);o.height=H;
  const x=o.getContext('2d',{alpha:false});x.filter='grayscale(1)';x.imageSmoothingQuality='high';x.fillStyle=`rgb(${paper},${paper},${paper})`;x.fillRect(0,0,o.width,H);x.drawImage(c,x0,a,x1-x0,h,0,a?0:H-h*k,o.width,h*k);return o} // a line cut short at the edge keeps its size
let SRC='',rect=null;
function load(src,demo){ // show a picture; a newspaper page waits for one column to be marked
  SRC=src;rect=null;$('sel').hidden=true;$('pic').src=src;$('cred').hidden=!demo;$('ar').value='';find();$('cropbar').hidden=false;$('box').className='on';
  if(demo)read();else say('Drag across one column of text, then press Read the marked part. With a keyboard, focus the picture and use the arrow keys.');
}
async function read(r){
  if(busy||!SRC)return;busy=true;say('Starting the reader…');const t=performance.now();
  try{const c=await prep(SRC,r);const w=await engine();const L=findLines(c),got=[],per=L.map(l=>l[1]-l[0]).sort((p,q)=>p-q)[L.length>>1],full=L.length>6?per:0;for(let i=0;i<L.length;i++){say('Reading line '+(i+1)+' of '+L.length);got.push((await w.recognize(strip(c,L[i],full))).data.text.trim().replace(/\s*\n\s*/g,' '))}
    $('ar').value=got.filter(Boolean).join('\n').replace(/[\u200e\u200f\u202a-\u202e]/g,'').replace(/,/g,'،').replace(/[«»()]/g,c=>({'«':'»','»':'«','(':')',')':'('})[c]).replace(/ +([،.؛:!؟])/g,'$1').replace(/[ڃڇڄ]/g,'ج').replace(/[ۉۆ]/g,'و').replace(/ڼ/g,'ن').replace(/\n{2,}/g,'\n').trim();
    find();say($('ar').value?'Done in '+((performance.now()-t)/1000).toFixed(1)+' seconds. Compare it with the picture.':'No text found. Try a closer, flatter photo.');
  }catch(e){say('That picture could not be read. Try a JPEG or PNG.');console.error(e)}
  busy=false;
}
{let p=null;const at=e=>{const b=$('pic').getBoundingClientRect(),f=v=>Math.max(0,Math.min(1,v));return[f((e.clientX-b.left)/b.width),f((e.clientY-b.top)/b.height)]};
$('box').onpointerdown=e=>{if(!SRC)return;p=at(e);$('box').setPointerCapture(e.pointerId)};
$('box').onpointermove=e=>{if(!p)return;const q=at(e);rect=[Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.abs(p[0]-q[0]),Math.abs(p[1]-q[1])];const s=$('sel');s.hidden=false;['left','top','width','height'].forEach((k,i)=>s.style[k]=rect[i]*100+'%')};
$('box').onpointerup=$('box').onpointercancel=()=>{p=null;if(rect&&(rect[2]<.02||rect[3]<.005)){rect=null;$('sel').hidden=true}}}
const mark=()=>{const e=$('sel');e.hidden=false;['left','top','width','height'].forEach((k,i)=>e.style[k]=rect[i]*100+'%')};
$('box').onkeydown=e=>{ // the same marking without a mouse or touch
  if(!SRC)return;if(e.key==='Enter'){e.preventDefault();return rect?read(rect):say('Press an arrow key first to mark a part.')}
  const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!d)return;e.preventDefault();
  if(!rect)rect=[.52,.18,.36,.7];else{const i=e.shiftKey?2:0;[0,1].forEach(j=>{const v=rect[i+j]+d[j]*.01;rect[i+j]=i?Math.max(.03,Math.min(1-rect[j],v)):Math.max(0,Math.min(1-rect[2+j],v))})}
  mark();say('Marked part: '+Math.round(rect[0]*100)+'% from the left, '+Math.round(rect[1]*100)+'% from the top, '+Math.round(rect[2]*100)+'% wide, '+Math.round(rect[3]*100)+'% tall.')};
$('col').onclick=()=>rect?read(rect):say('Drag across the picture first to mark a column.');
$('all').onclick=()=>read();

// Search treats look-alike letters as one, so ك and ک, ى and ی, ه and ە all match.
const FOLD={'ە':'ه','ة':'ه','ۀ':'ه','ھ':'ه','ي':'ی','ى':'ی','ك':'ک','گ':'ک','أ':'ا','إ':'ا'};
const fold=s=>[...s].map(c=>FOLD[c]||c);
function find(){const o=$('hits'),q=fold($('q').value.trim().replace(/\u200c/g,'')),lines=$('ar').value.split('\n');o.replaceChildren();let n=0;if(!q.length){$('qn').textContent='';return}
  for(const l of lines){const ch=[...l],idx=[],f=[];ch.forEach((c,i)=>{if(c!=='\u200c'){f.push(FOLD[c]||c);idx.push(i)}});let last=0,row=null;
    for(let i=0;i+q.length<=f.length;i++)if(q.every((c,k)=>c===f[i+k])){n++;row??=document.createElement('div');const m=document.createElement('mark'),a=idx[i],b=idx[i+q.length-1]+1;row.append(ch.slice(last,a).join(''));m.textContent=ch.slice(a,b).join('');row.append(m);last=b;i+=q.length-1}
    if(row){row.append(ch.slice(last).join(''));o.append(row)}}
  $('qn').textContent=n?'Found '+n+(n===1?' time.':' times.'):'Not found.'}
$('q').oninput=find;$('ar').oninput=find;
$('file').onchange=e=>{const f=e.target.files[0];if(!f)return;$('hint').textContent='Drag across one column, right up to the printed rules on both sides, then read it.';load(URL.createObjectURL(f));$('box').scrollIntoView({block:'center'});e.target.value=''};
$('demo').onclick=()=>{$('hint').textContent='A sample column.';load(DEMO,true);$('box').scrollIntoView({block:'center'})};
$('copy').onclick=async()=>{const t=$('ar').value;if(!t)return say('Read a page first.');try{await navigator.clipboard.writeText(t);say('Copied.')}catch{$('ar').focus();$('ar').select();say('Text selected. Copy it from here.')}};
