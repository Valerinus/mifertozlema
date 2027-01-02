{
const D=window.ADAT,T=window.TERKEP,$=i=>document.getElementById(i);
const all=matchMedia('(prefers-reduced-motion:reduce)').matches;
const INK='#f8eef4',INK2='#d3bfd0',INK3='#aa93aa',LINE='#4a3357';
const DISP='"Sofia Sans Extra Condensed","Arial Narrow",Impact,sans-serif',BODY='"Sofia Sans",system-ui,sans-serif';
const V={cov:{n:'Koronavírus',c:'#ea5f92'},infa:{n:'Influenza A',c:'#3f97e0'},infb:{n:'Influenza B',c:'#b9862c'},rsv:{n:'RSV',c:'#19a08c'}};
const W={kalici:{n:'Norovírus',c:'#8fae33'},rota:{n:'Rotavírus',c:'#e07b54'},hepa:{n:'Hepatitis A',c:'#c9b23c'},morb:{n:'Kanyaró',c:'#e2636f'}};
const VK=Object.keys(V),SZ=['','#4c9f70','#e6cf4d','#f0913a','#f0413c'],SN=['','alacsony','mérsékelt','emelkedett','magas'];
const sz=n=>n.toLocaleString('hu-HU'),tz=n=>n.toLocaleString('hu-HU',{maximumFractionDigits:1});
const rgba=(h,a)=>`rgba(${[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))},${a})`,TAU=Math.PI*2;
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const HO=['jan.','febr.','márc.','ápr.','máj.','jún.','júl.','aug.','szept.','okt.','nov.','dec.'];
const tolig=n=>n+(n===20||n===30||[3,6,8].includes(n%10)?'-tól':'-től'),evben=e=>e+([0,3,6,8].includes(e%10)?'-ban':'-ben');
const hetfo=(e,w)=>{const d=new Date(e,0,4);d.setDate(4-(d.getDay()+6)%7+(w-1)*7);return d};
const nap=(x,n=0)=>{const d=new Date(x+'T12:00');d.setDate(d.getDate()+n);return d};
function isoHet(d){const t=new Date(d);t.setDate(t.getDate()+3-(t.getDay()+6)%7);const e=new Date(t.getFullYear(),0,4,12);return[t.getFullYear(),1+Math.round(((t-e)/864e5-3+(e.getDay()+6)%7)/7)]}
const nevelo=n=>n===1||String(n)[0]==='5'?'az':'a',Nagy=x=>x[0].toUpperCase()+x.slice(1);
document.querySelectorAll('[data-t]').forEach(e=>{e.textContent=D.szoveg[e.dataset.t]||''});
let mag=7;const rnd=()=>(mag=(mag*16807)%2147483647)/2147483647;

// ---- jelenetmotor: csak az fut, ami látszik ----
const jel=[];
function jelenet(id,arany,rajz){
  const c=$(id),x=c.getContext('2d'),j={c,x,rajz,lat:false,w:0,h:0,kell:true};
  j.meret=()=>{const w=c.clientWidth,h=Math.round(arany(w)),d=Math.min(devicePixelRatio||1,2);if(!w)return;c.style.height=h+'px';c.width=w*d;c.height=h*d;j.w=w;j.h=h;j.d=d;j.kell=true;j.uj&&j.uj()};
  j.ujra=()=>{j.kell=true};
  new ResizeObserver(()=>{if(c.clientWidth!==j.w)j.meret()}).observe(c);
  new IntersectionObserver(e=>{j.lat=e[0].isIntersecting;j.kell=true},{rootMargin:'80px'}).observe(c);
  j.meret();jel.push(j);return j}
let elozo=0;
function kor(t){const dt=Math.min(.05,(t-elozo)/1000);elozo=t;
  for(const j of jel)if(j.lat&&j.w&&(!all||j.kell)){j.kell=false;j.x.setTransform(j.d,0,0,j.d,0,0);j.x.clearRect(0,0,j.w,j.h);j.rajz(j.x,j.w,j.h,t/1000,all?0:dt)}
  requestAnimationFrame(kor)}

// ---- vírusrajz ----
const sp={};
function virus(k,m){const id=k+m;if(sp[id])return sp[id];
  const c=document.createElement('canvas'),n=c.width=c.height=Math.ceil(m*2),x=c.getContext('2d'),r=n*.29,col=(V[k]||W[k]||{c:'#c9a3d6'}).c;k={hcov:'cov',hepa:'rhino',morb:'piv'}[k]||k;x.translate(n/2,n/2);x.lineCap='round';
  const gomb=(a,b)=>{const g=x.createRadialGradient(-a*.35,-b*.4,a*.1,0,0,a*1.15);g.addColorStop(0,'#fff');g.addColorStop(.25,rgba(col,1));g.addColorStop(1,'#1d1225');x.fillStyle=col;x.beginPath();x.ellipse(0,0,a,b,0,0,TAU);x.fill();x.globalAlpha=.62;x.fillStyle=g;x.fill();x.globalAlpha=1};
  x.strokeStyle=col;x.fillStyle=col;
  if(k==='rsv'){const L=n*.4,h=n*.15;x.rotate(-.5);x.lineWidth=n*.02;for(let i=-9;i<=9;i++)for(const s of[-1,1]){const px=i/9*L*.92,py=s*h*Math.sqrt(1-(i/11)**2);x.beginPath();x.moveTo(px,py);x.lineTo(px*1.04,py+s*n*.055);x.stroke();x.beginPath();x.arc(px*1.04,py+s*n*.06,n*.014,0,TAU);x.fill()}gomb(L,h)}
  else if(k==='rhino'||k==='adeno'){const R2=k==='rhino'?n*.33:n*.3,S=[...Array(6)].map((_,i)=>{const a=i/6*TAU+TAU/12;return[Math.cos(a)*R2,Math.sin(a)*R2]});if(k==='adeno'){x.lineWidth=n*.018;for(const[a,b]of S){x.beginPath();x.moveTo(a,b);x.lineTo(a*1.42,b*1.42);x.stroke();x.beginPath();x.arc(a*1.45,b*1.45,n*.028,0,TAU);x.fill()}}
    x.beginPath();S.forEach((q,i)=>x[i?'lineTo':'moveTo'](q[0],q[1]));x.closePath();const g=x.createLinearGradient(-R2,-R2,R2,R2);g.addColorStop(0,'#f3e2f8');g.addColorStop(.4,col);g.addColorStop(1,'#5d3a70');x.fillStyle=g;x.fill();x.strokeStyle='rgba(29,18,37,.55)';x.lineWidth=n*.012;x.lineJoin='round';
    const m3=S.map(q=>[q[0]*.52,q[1]*.52]);x.beginPath();[0,2,4].forEach((i,j)=>x[j?'lineTo':'moveTo'](m3[i][0],m3[i][1]));x.closePath();x.stroke();[0,2,4].forEach(i=>{for(const j of[i,(i+1)%6,(i+5)%6]){x.beginPath();x.moveTo(m3[i][0],m3[i][1]);x.lineTo(S[j][0],S[j][1]);x.stroke()}})}
  else if(k==='piv'||k==='hmpv'){const p=k==='piv',f=a=>r*(p?1.08+.13*Math.sin(a*3+.6)+.08*Math.sin(a*5):1.02+.03*Math.sin(a*4));x.lineWidth=n*.02;const M=p?30:22;for(let i=0;i<M;i++){const a=i/M*TAU,q=f(a),h=n*(p?.05:.075);x.beginPath();x.moveTo(Math.cos(a)*q,Math.sin(a)*q);x.lineTo(Math.cos(a)*(q+h),Math.sin(a)*(q+h));x.stroke();if(!p){x.beginPath();x.arc(Math.cos(a)*(q+h),Math.sin(a)*(q+h),n*.018,0,TAU);x.fill()}}
    x.beginPath();for(let i=0;i<=60;i++){const a=i/60*TAU;x[i?'lineTo':'moveTo'](Math.cos(a)*f(a),Math.sin(a)*f(a))}const g=x.createRadialGradient(-r*.35,-r*.4,r*.1,0,0,r*1.3);g.addColorStop(0,'#fff');g.addColorStop(.3,col);g.addColorStop(1,'#5d3a70');x.fillStyle=g;x.fill()}
  else if(k==='rota'){const R=n*.36;x.lineWidth=n*.035;x.beginPath();x.arc(0,0,R,0,TAU);x.stroke();x.lineWidth=n*.03;for(let i=0;i<14;i++){const a=i/14*TAU;x.beginPath();x.moveTo(Math.cos(a)*r*.7,Math.sin(a)*r*.7);x.lineTo(Math.cos(a)*R,Math.sin(a)*R);x.stroke();x.beginPath();x.arc(Math.cos(a)*(R+n*.035),Math.sin(a)*(R+n*.035),n*.016,0,TAU);x.fill()}gomb(r*.78,r*.78)}
  else if(k==='kalici'){gomb(r*1.08,r*1.08);const p=[[0,0],...[...Array(6)].map((_,i)=>[Math.cos(i/6*TAU+.3)*r*.62,Math.sin(i/6*TAU+.3)*r*.62])];for(const[a,b]of p){x.fillStyle=rgba('#1d1225',.55);x.beginPath();x.arc(a,b,r*.23,0,TAU);x.fill();x.strokeStyle=rgba('#ffffff',.5);x.lineWidth=n*.012;x.beginPath();x.arc(a,b,r*.23,.5,2.7);x.stroke()}x.strokeStyle=col;x.lineWidth=n*.05;for(let i=0;i<12;i++){const a=i/12*TAU;x.beginPath();x.moveTo(Math.cos(a)*r*1.05,Math.sin(a)*r*1.05);x.lineTo(Math.cos(a)*r*1.2,Math.sin(a)*r*1.2);x.stroke()}}
  else{const N=k==='cov'?15:k==='infa'?26:20,b=k==='infb'?r*.84:r;
    for(let i=0;i<N;i++){const a=i/N*TAU,ux=Math.cos(a),uy=Math.sin(a),x0=ux*r*.95,y0=uy*b*.95,h=k==='cov'?n*.13:n*.095;
      x.lineWidth=n*(k==='cov'?.022:.024);x.beginPath();x.moveTo(x0,y0);x.lineTo(x0+ux*h,y0+uy*h);x.stroke();
      if(k==='cov'){for(const s of[-.42,0,.42]){x.beginPath();x.arc(x0+Math.cos(a+s)*h*1.12,y0+Math.sin(a+s)*h*1.12,n*.024,0,TAU);x.fill()}}
      else if(i%4===0){x.beginPath();x.arc(x0+ux*h,y0+uy*h,n*.032,0,TAU);x.fill()}}
    gomb(r,b);x.fillStyle=rgba('#1d1225',.3);for(let i=0;i<7;i++){const a=i*2.4,q=r*.62*Math.sqrt(i/7);x.beginPath();x.arc(Math.cos(a)*q,Math.sin(a)*q,n*.022,0,TAU);x.fill()}}
  return sp[id]=c}
function uszo(x,k,px,py,m,a){const s=virus(k,m>60?160:m>20?64:28);x.save();x.translate(px,py);x.rotate(a);x.drawImage(s,-m/2,-m/2,m,m);x.restore()}
{let s='';for(let i=0;i<10;i++){const a=i/10*TAU;s+=`<path d="M${30+Math.cos(a)*7} ${91+Math.sin(a)*7}L${30+Math.cos(a)*11.5} ${91+Math.sin(a)*11.5}"/>`}$('hviri').innerHTML=s}

// ---- fejléc ----
{const a=nap(D.tol),z=nap(D.ig),k=nap(D.kozles),kv=isoHet(nap(D.tol,7))[1],m=new Date();m.setHours(12,0,0,0);const n=Math.round((m-z)/864e5);
 $('hetcim').textContent=D.het+'. hét';$('ut1').textContent=`${HO[a.getMonth()]} ${a.getDate()}${a.getMonth()===z.getMonth()?'':'.'}–${a.getMonth()===z.getMonth()?'':HO[z.getMonth()]+' '}${z.getDate()}.`;$('ut2').textContent=`${HO[k.getMonth()]} ${k.getDate()}.`;$('ut3').textContent=`${nevelo(kv)} ${kv}. hét`;
 $('kora').textContent=n<=0?'friss adat':n<=16?`a mintavétel ${n} napja zárult`:`${n} napos adat, azóta lehet frissebb`}

// ---- térkép ----
const HE=D.helyek,U=51;let reteg='cov',het=U,ki=HE.findIndex(h=>h.n==='Nyíregyháza');
const HK=[...Array(52)].map((_,i)=>isoHet(nap(D.tol,(i-51)*7))),hetnev=i=>`${HK[i][0]}. ${HK[i][1]}. hét`,szint=(h,i)=>+h.sor[i],van=(k,h)=>D.kimutatva[k].includes(h.n);
const fej=i=>HE.filter(h=>szint(h,i)>=3).length;
{const f=fej(U),m=HE.filter(h=>szint(h,U)===4).map(h=>h.n),fel=HE.filter(h=>h.irany>0).length,le=HE.filter(h=>h.irany<0).length,r=HK[U-4][1];
 $('tlead').textContent=`A 22 mérőpontból ${f} helyen emelkedett vagy magas a koronavírus szintje. Négy hete, ${nevelo(r)} ${r}. héten még ${fej(U-4)} ilyen volt. `+(m.length?`A legtöbb vírust ${m.join(m.length===2?' és ':', ')} szennyvizében mérték. `:'')+`A mennyiség ${fel} ponton nőtt, ${le} ponton csökkent, a többin stagnált.`}
$('reteg').innerHTML=VK.map(k=>`<button data-k="${k}" aria-pressed="${k==='cov'}"><i style="--c:${V[k].c}"></i>${V[k].n}</button>`).join('');
$('reteg').onclick=e=>{const b=e.target.closest('button');if(!b)return;valt(b.dataset.k)};
function valt(k){reteg=k;for(const b of $('reteg').children)b.setAttribute('aria-pressed',b.dataset.k===k);if(k!=='cov'){const v=HE.findIndex(h=>van(k,h));if(v>=0&&!van(k,HE[ki]))ki=v}frissit()}
const vonal=(x,p,s,oy,zar)=>{x.beginPath();for(let i=0;i<p.length;i+=2)i?x.lineTo(p[i]*s,p[i+1]*s+oy):x.moveTo(p[i]*s,p[i+1]*s+oy);if(zar)x.closePath()};
const bpx=T.varos.Budapest,bk=[(Math.min(...bpx.filter((_,i)=>i%2<1))+Math.max(...bpx.filter((_,i)=>i%2<1)))/2,(Math.min(...bpx.filter((_,i)=>i%2))+Math.max(...bpx.filter((_,i)=>i%2)))/2];
let L={};
function elrend(w){const sm=w<640,s=w/1000,oy=sm?98:0,l=sm?{x:w*.2+8,y:76,r:68}:{x:235*s,y:118*s,r:106*s};return{sm,s,oy,l}}
const tj=jelenet('tcan',w=>{L=elrend(w);return T.h*L.s+L.oy},terkepRajz);
let alap=null;tj.uj=()=>{alap=null};
function hely(h){return h.lupe?[L.l.x+h.lupe[0]*L.l.r,L.l.y+h.lupe[1]*L.l.r]:[h.xy[0]*L.s,h.xy[1]*L.s+L.oy]}
const allapot=h=>reteg==='cov'?szint(h,U):van(reteg,h)?3:0,szin=h=>reteg==='cov'?SZ[szint(h,U)]:van(reteg,h)?V[reteg].c:'#6b5578';
const sugar=h=>{const a=allapot(h),f=L.sm?1:clamp(L.s*1.05,.8,1.15);return(L.sm?[4,6.5,8.5,11,14]:[6,11,15,20,27])[a]*f};
function alaprajz(w,h){const c=document.createElement('canvas');c.width=w*tj.d;c.height=h*tj.d;const x=c.getContext('2d');x.scale(tj.d,tj.d);const{s,oy,l}=L;
  x.lineJoin='round';vonal(x,T.hatar,s,oy,1);const g=x.createLinearGradient(0,oy,0,h);g.addColorStop(0,'#38204a');g.addColorStop(1,'#2a1636');x.fillStyle=g;x.fill();
  x.strokeStyle='#553a66';x.lineWidth=.8;for(const m of T.megye){vonal(x,m,s,oy,1);x.stroke()}
  x.strokeStyle='#4f7a80';for(const f of T.folyo){x.lineWidth=f[0]==='kis'?.8:L.sm?1.6:2.6;vonal(x,f[1],s,oy);x.stroke()}
  x.fillStyle='#4f7a80';for(const t of T.to){vonal(x,t,s,oy,1);x.fill()}
  for(const v of HE){const p=v.n==='Budapest agglomeráció'?bpx:T.varos[v.n];if(!p)continue;vonal(x,p,s,oy,1);x.fillStyle=rgba(szin(v),.42);x.fill()}
  x.strokeStyle='#b99ac6';x.lineWidth=L.sm?1.2:1.8;vonal(x,T.hatar,s,oy,1);x.stroke();
  // nagyító
  const bx=bk[0]*s,by=bk[1]*s+oy,a=Math.atan2(by-l.y,bx-l.x);x.strokeStyle='#b99ac6';x.lineWidth=1.2;x.setLineDash([4,4]);x.beginPath();x.moveTo(l.x+Math.cos(a)*l.r,l.y+Math.sin(a)*l.r);x.lineTo(bx,by);x.stroke();x.setLineDash([]);
  x.fillStyle='#22122d';x.beginPath();x.arc(l.x,l.y,l.r,0,TAU);x.fill();x.save();x.clip();const z=l.r*1.62/Math.max(...[0,1].map(q=>{const a=bpx.filter((_,i)=>i%2===q);return Math.max(...a)-Math.min(...a)}));
  x.beginPath();for(let i=0;i<bpx.length;i+=2)x[i?'lineTo':'moveTo'](l.x+(bpx[i]-bk[0])*z,l.y+(bpx[i+1]-bk[1])*z);x.closePath();x.fillStyle='#38204a';x.fill();x.strokeStyle='#553a66';x.stroke();
  x.strokeStyle='#4f7a80';x.lineWidth=l.r*.05;const du=T.folyo.find(f=>f[0]==='Duna')[1];x.beginPath();for(let i=0;i<du.length;i+=2)x[i?'lineTo':'moveTo'](l.x+(du[i]-bk[0])*z,l.y+(du[i+1]-bk[1])*z);x.stroke();x.restore();
  x.strokeStyle='#b99ac6';x.lineWidth=2;x.beginPath();x.arc(l.x,l.y,l.r,0,TAU);x.stroke();
  // feliratok, ütközés nélkül
  const F=L.sm?14:16,hsz=[];x.font=`700 ${F}px ${BODY}`;x.textBaseline='middle';x.lineJoin='round';
  for(const v of HE){const[p,q]=hely(v),r=sugar(v);hsz.push([p-r,q-r,p+r,q+r])}
  hsz.push([l.x-l.r,l.y-l.r,l.x+l.r,l.y+l.r]);
  const sor=[...HE.keys()].sort((a,b)=>(b===ki)-(a===ki)||allapot(HE[b])-allapot(HE[a])||(HE[a].n.length-HE[b].n.length));
  for(const i of sor){const v=HE[i];if(v.lupe||(v.n==='Budapest agglomeráció'&&L.sm&&i!==ki))continue;const[p,q]=hely(v),r=sugar(v)+4,n=v.n==='Budapest agglomeráció'?'Bp. agglomeráció':v.n,tw=x.measureText(n).width;
    for(const[ax,ay]of[[p+r,q],[p-r-tw,q],[p-tw/2,q+r+F*.45],[p-tw/2,q-r-F*.45]]){const b=[ax-1,ay-F*.5,ax+tw+1,ay+F*.5];if(b[0]<1||b[2]>w-1||b[3]>h-1||hsz.some(o=>b[0]<o[2]&&b[2]>o[0]&&b[1]<o[3]&&b[3]>o[1]))continue;
      hsz.push(b);x.strokeStyle='rgba(23,14,30,.85)';x.lineWidth=4;x.strokeText(n,ax,ay);x.fillStyle=i===ki?'#fff':INK2;x.fillText(n,ax,ay);break}}
  x.font=`700 ${F}px ${BODY}`;x.fillStyle=INK2;x.fillText('Budapest',l.x+l.r+8,l.y-l.r*.45);x.font=`400 14px ${BODY}`;x.fillStyle=INK3;x.fillText('három tisztítótelep',l.x+l.r+8,l.y-l.r*.45+18);
  return c}
const hossz=p=>{const o=[0];for(let i=2;i<p.length;i+=2)o.push(o[o.length-1]+Math.hypot(p[i]-p[i-2],p[i+1]-p[i-1]));return o};
const nagyf=T.folyo.filter(f=>f[0]!=='kis').map(f=>({p:f[1],o:hossz(f[1])}));
function pont(f,d){const o=f.o;let i=1;while(i<o.length-1&&o[i]<d)i++;const t=(d-o[i-1])/(o[i]-o[i-1]||1);return[lerp(f.p[2*i-2],f.p[2*i],t),lerp(f.p[2*i-1],f.p[2*i+1],t)]}
function terkepRajz(x,w,h,t){
  if(!alap)alap=alaprajz(w,h);x.drawImage(alap,0,0,w,h);
  x.fillStyle='#c4e6dc';for(const f of nagyf){const H=f.o[f.o.length-1];for(let d=(t*26)%34;d<H;d+=34){const[a,b]=pont(f,d);x.globalAlpha=.85;x.beginPath();x.arc(a*L.s,b*L.s+L.oy,L.sm?1.1:1.8,0,TAU);x.fill()}}x.globalAlpha=1;
  HE.forEach((v,i)=>{const[p,q]=hely(v),r=sugar(v),a=allapot(v),c=szin(v);
    if(a>=(reteg==='cov'?4:3)||(reteg==='cov'&&a===3&&v.irany>0)){const f=(t*.45+i*.37)%1;x.strokeStyle=rgba(c,(1-f)*.75);x.lineWidth=1.6;x.beginPath();x.arc(p,q,r*(1+f*(a===4?1.5:.7)),0,TAU);x.stroke()}
    x.fillStyle=a?'#1d1225':'#2a1636';x.beginPath();x.arc(p,q,r,0,TAU);x.fill();x.fillStyle=rgba(c,a?.38:.15);x.fill();x.lineWidth=i===ki?3:1.8;x.strokeStyle=i===ki?'#fff':c;x.stroke();
    if(i===ki){x.lineWidth=2;x.strokeStyle=c;x.beginPath();x.arc(p,q,r-3,0,TAU);x.stroke()}
    const n=[0,1,2,4,7][a],m=L.sm?6.5:9.5;for(let j=0;j<n;j++){const o=i*1.7+j*2.39,k=r*.62*Math.sqrt((j+.4)/n);uszo(x,reteg,p+Math.cos(o+t*(.35+j*.05)*(j%2?1:-1))*k,q+Math.sin(o*1.3+t*(.4+j*.04))*k,m,t*.5+o)}
    if(reteg==='cov'){const y=q-r*.72,z=p+r*.85,e=L.sm?4:6;x.fillStyle=INK;x.strokeStyle='#170e1e';x.lineWidth=2.5;x.beginPath();if(v.irany>0){x.moveTo(z,y-e);x.lineTo(z+e,y+e*.7);x.lineTo(z-e,y+e*.7)}else if(v.irany<0){x.moveTo(z,y+e);x.lineTo(z+e,y-e*.7);x.lineTo(z-e,y-e*.7)}else x.rect(z-e,y-e*.3,e*2,e*.65);x.closePath();x.stroke();x.fill()}
  })}
function legkoz(e){const b=tj.c.getBoundingClientRect(),px=e.clientX-b.left,py=e.clientY-b.top;let m=1e9,r=-1;HE.forEach((h,i)=>{const[a,c]=hely(h),d=Math.hypot(a-px,c-py);if(d<m){m=d;r=i}});return m<46?r:-1}
tj.c.addEventListener('click',e=>{const i=legkoz(e);if(i>=0){ki=i;frissit()}});
tj.c.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){const i=legkoz(e);if(i>=0&&i!==ki){ki=i;frissit()}}});
function lap(){const h=HE[ki],s=szint(h,U);$('lap').style.setProperty('--sz',reteg==='cov'?SZ[s]:van(reteg,h)?V[reteg].c:LINE);
  const ir=h.irany>0?'▲ emelkedik':h.irany<0?'▼ csökken':'■ stagnál',masik=VK.slice(1).filter(k=>van(k,h)).map(k=>V[k].n);let e=1;while(e<=U&&h.sor[U-e]===h.sor[U])e++;
  $('lap').innerHTML=`<h3>${h.n}</h3><dl><dt>Hét</dt><dd>${hetnev(U)}</dd><dt>Koronavírus</dt><dd><i class="pont" style="--c:${SZ[s]}"></i> ${SN[s]}</dd><dt>Irány</dt><dd>${ir}</dd><dt>Ezen a szinten</dt><dd>${e>U?'legalább ':''}${e} hete</dd><dt>Kimutatható még</dt><dd>${masik.join(', ')||'más nem'}</dd></dl><p class="apro" style="text-align:left">Koppints egy másik mérőpontra a térképen.</p>`}
// ---- hőtérkép ----
let HB=96;const hj=jelenet('hcan',w=>22*(w<640?17:20)+20,(x,w,h)=>{const sm=w<640,rh=sm?17:20;HB=sm?98:170;const cw=(w-HB)/52;x.textBaseline='middle';
  HE.forEach((v,r)=>{x.font=`${r===ki?700:400} ${sm?13:14.5}px ${BODY}`;x.fillStyle=r===ki?'#fff':INK2;x.fillText(sm?v.n.replace('Budapest agglomeráció','Bp. agglom.').replace('Budapest','Bp.'):v.n,0,r*rh+rh/2+1);
    for(let i=0;i<52;i++){x.globalAlpha=i>het?.22:1;x.fillStyle=SZ[szint(v,i)];x.fillRect(HB+i*cw,r*rh+1,cw-(sm?.6:1.5),rh-2)}x.globalAlpha=1;
    if(r===ki){x.strokeStyle='#fff';x.lineWidth=1.5;x.strokeRect(HB-1,r*rh+.5,w-HB,rh-1)}});
  x.strokeStyle='#fff';x.lineWidth=2;x.strokeRect(HB+het*cw-1,0,Math.max(cw,4)+1,22*rh);
  x.font=`400 13px ${BODY}`;x.fillStyle=INK3;let em2=-1;for(let i=0;i<52;i++){const d=nap(D.tol,(i-51)*7);if(d.getMonth()%3===0&&d.getMonth()!==em2&&d.getDate()<9&&i<49){em2=d.getMonth();x.fillText(HO[em2],HB+i*cw,22*rh+12)}}});
const hval=e=>{const b=hj.c.getBoundingClientRect(),i=Math.floor((e.clientX-b.left-HB)/((b.width-HB)/52)),r=clamp(Math.floor((e.clientY-b.top)/(hj.w<640?17:20)),0,21);allj();ki=r;if(i>=0)het=clamp(i,0,51);frissit()};
let huz=false;hj.c.addEventListener('pointerdown',e=>{huz=true;hval(e)});hj.c.addEventListener('pointermove',e=>{if(huz)hval(e)});addEventListener('pointerup',()=>huz=false);addEventListener('pointercancel',()=>huz=false);
let ido=0;function allj(){clearInterval(ido);ido=0;$('lejatsz').textContent='Lejátszás'}
$('lejatsz').onclick=()=>{if(ido)return allj();if(het>=U)het=0;$('lejatsz').textContent='Megállít';ido=setInterval(()=>{if(het>=U)return allj();het++;evfr()},230);evfr()};
$('hetcs').oninput=e=>{allj();het=+e.target.value;evfr()};
// az év saját kis térképe: a pöttyök a kiválasztott hét szintjéhez igazodnak
const er=HE.map(h=>szint(h,U)),ej=jelenet('evcan',w=>T.h*w/1000,(x,w,h,t,dt)=>{const s=w/1000,f=clamp(w/480,.75,1.25);x.lineJoin='round';vonal(x,T.hatar,s,0,1);x.fillStyle='#2f1b3c';x.fill();x.strokeStyle='#553a66';x.lineWidth=.7;for(const m of T.megye){vonal(x,m,s,0,1);x.stroke()}
  x.fillStyle='#4f7a80';for(const q of T.to){vonal(x,q,s,0,1);x.fill()}vonal(x,T.hatar,s,0,1);x.strokeStyle='#b99ac6';x.lineWidth=1.3;x.stroke();
  const hol=v=>v.lupe?[bk[0]*s+v.lupe[0]*24*f,bk[1]*s+v.lupe[1]*24*f]:[v.xy[0]*s,v.xy[1]*s];
  HE.forEach((v,i)=>{const a=szint(v,het);er[i]=all?a:er[i]+(a-er[i])*Math.min(1,(dt||.016)*9);const[p,q]=hol(v),r=[0,5,8,12,17][Math.floor(er[i])]*(1-er[i]%1)+[5,8,12,17,17][Math.floor(er[i])]*(er[i]%1),R=r*f*(v.lupe?.72:1);
   if(a===4&&!all){const k=(t*.6+i*.3)%1;x.strokeStyle=rgba(SZ[4],1-k);x.lineWidth=1.5;x.beginPath();x.arc(p,q,R*(1+k),0,TAU);x.stroke()}
   x.fillStyle=SZ[a];x.beginPath();x.arc(p,q,R,0,TAU);x.fill();x.strokeStyle=i===ki?'#fff':'#1d1225';x.lineWidth=i===ki?2.5:1.2;x.stroke()});
  const v=HE[ki],[p,q]=hol(v);x.font=`700 ${w<640?14:15}px ${BODY}`;x.textBaseline='middle';const b=x.measureText(v.n).width,y=q<34?q+26*f:q-22*f,X=clamp(p-b/2,3,w-b-3);x.strokeStyle='rgba(23,14,30,.9)';x.lineWidth=4;x.strokeText(v.n,X,y);x.fillStyle='#fff';x.fillText(v.n,X,y)});
const SJ=[1,2,3,4].map(i=>`<span><i class="pont" style="--c:${SZ[i]}"></i>${SN[i]}</span>`).join('');$('jel').innerHTML=SJ+'<span>▲ emelkedik</span><span>▼ csökken</span><span>▬ stagnál</span>';$('jel2').innerHTML=SJ;
function evfr(){hj.ujra();ej.ujra();$('hetcs').value=het;$('hetfelirat').textContent=`${hetnev(het)}: ${fej(het)} helyen emelkedett vagy magas`;$('evhely').textContent=`${HE[ki].n} ezen a héten: ${SN[szint(HE[ki],het)]}. Bökj a hőtérkép egy sorára, ha másik hely érdekel.`}
function frissit(){alap=null;tj.ujra();lap();evfr()}
$('ttab').innerHTML='<tr><th>Mérőpont</th><th>Koronavírus</th><th>Irány</th><th>Más kimutatott vírus</th></tr>'+HE.map(h=>`<tr><td>${h.n}</td><td>${SN[szint(h,U)]}</td><td>${h.irany>0?'emelkedik':h.irany<0?'csökken':'stagnál'}</td><td>${VK.slice(1).filter(k=>van(k,h)).map(k=>V[k].n).join(', ')||'nincs'}</td></tr>`).join('');

// ---- víruskártyák ----
const KA=D.kartya;
$('vk').innerHTML=KA.map(([k,a,b,c])=>`<article><canvas id="v_${k}" aria-hidden="true"></canvas><h3>${V[k].n}</h3><div class="num" style="margin-top:8px">${a} / 22</div><p style="margin:2px 0 0;color:var(--ink)">${b}</p><p>${c}</p></article>`).join('');
KA.forEach(([k],n)=>{const bab=[...Array(9)].map(()=>({x:rnd(),y:rnd(),m:9+rnd()*16,v:.3+rnd()}));jelenet('v_'+k,()=>170,(x,w,h,t)=>{const g=x.createRadialGradient(w/2,h/2,8,w/2,h/2,h*.8);g.addColorStop(0,rgba(V[k].c,.3));g.addColorStop(1,rgba(V[k].c,0));x.fillStyle=g;x.fillRect(0,0,w,h);
  x.globalAlpha=.5;for(const b of bab)uszo(x,k,(b.x*w+t*6*b.v)%(w+30)-15,b.y*h+Math.sin(t*b.v+b.x*9)*8,b.m,t*.3*b.v);x.globalAlpha=1;uszo(x,k,w/2,h/2+Math.sin(t*.9+n)*5,150,t*.16*(n%2?-1:1))})});

// ---- pozitivitás ----
let pt0=0;const pj=jelenet('pcan',w=>w<640?270:330,(x,w,h,t)=>{if(!pt0)pt0=t;const l=34,r=w<640?96:140,b=30,tp=14,X=i=>l+i/6*(w-l-r),PM=Math.max(30,Math.ceil(Math.max(...D.pozCov,...D.pozInf)/10)*10),Y=v=>h-b-v/PM*(h-b-tp),pr=all?6:Math.min(6,(t-pt0)*2.2);
  x.font=`400 13px ${BODY}`;x.textBaseline='middle';x.lineWidth=1;for(let v=0;v<=PM;v+=PM>40?20:10){x.strokeStyle=v?'#3d2649':LINE;x.beginPath();x.moveTo(l,Y(v));x.lineTo(w-r+14,Y(v));x.stroke();x.fillStyle=INK3;x.fillText(v+'%',0,Y(v))}
  x.textAlign='center';D.hetek.forEach((k,i)=>{x.fillText(k+'.',X(i),h-11)});x.textAlign='left';
  for(const[k,a]of[['cov',D.pozCov],['infa',D.pozInf]]){const vg=Math.floor(pr),f=pr-vg;x.strokeStyle=V[k].c;x.lineWidth=2.5;x.lineJoin='round';x.beginPath();x.moveTo(X(0),Y(a[0]));for(let i=1;i<=vg;i++)x.lineTo(X(i),Y(a[i]));const hx=X(pr),hy=Y(vg<6?lerp(a[vg],a[vg+1],f):a[6]);x.lineTo(hx,hy);x.stroke();for(let i=0;i<=Math.min(vg,5);i++){x.fillStyle=V[k].c;x.beginPath();x.arc(X(i),Y(a[i]),4,0,TAU);x.fill()}
    uszo(x,k,hx,hy,34,t*.8);if(pr>=6){const fel=(k==='cov')===(D.pozCov[6]>=D.pozInf[6])?-20:20;x.fillStyle=INK;x.font=`900 28px ${DISP}`;x.fillText(tz(a[6])+'%',hx+22,hy+fel*.6);x.font=`400 14px ${BODY}`;x.fillStyle=INK2;x.fillText(k==='cov'?'koronavírus':'influenza',hx+22,hy+fel*.6+fel*.95);x.font=`400 13px ${BODY}`}}
  if(pr>=6&&pj.ki!=null){const i=pj.ki;x.strokeStyle=INK3;x.lineWidth=1;x.beginPath();x.moveTo(X(i),tp);x.lineTo(X(i),h-b);x.stroke();x.font=`700 14px ${BODY}`;const s=`${D.hetek[i]}. hét: korona ${tz(D.pozCov[i])}%, influenza ${tz(D.pozInf[i])}%`,tw=x.measureText(s).width,bx=clamp(X(i)-tw/2,2,w-tw-10);x.fillStyle='#170e1e';x.fillRect(bx-6,2,tw+12,24);x.fillStyle=INK;x.fillText(s,bx,14)}});
pj.c.addEventListener('pointermove',e=>{const b=pj.c.getBoundingClientRect(),r=pj.w<640?96:140;pj.ki=clamp(Math.round((e.clientX-b.left-34)/(pj.w-34-r)*6),0,6);pj.ujra()});pj.c.addEventListener('pointerleave',()=>{pj.ki=null;pj.ujra()});

// ---- egyik sem ----
{const h=D.egyeb.hu,g=D.egyeb.de,sza=v=>v/h.minta*100,KK=[['rhino','Rhinovírus','A klasszikus nátha: folyó orr, kaparó torok, ritkán láz.'],['hcov','Szezonális koronavírus','A Covid régi rokonai. Megfázást okoznak, évek óta velünk élnek.'],['piv','Parainfluenza','Rekedtség, ugató köhögés, főleg kisgyerekeknél.'],['adeno','Adenovírus','Láz, torokfájás, néha kötőhártya-gyulladással.'],['hmpv','hMPV','Az RSV rokona, köhögéssel és nehéz légzéssel járhat.']];
 const c=Math.round(sza(h.cov)),i=Math.round(sza(h.inf)),e=Math.max(0,100-c-i-Math.round(sza(h.negativ))),hely=[...Array(c).fill('cov'),...Array(i).fill('infa'),...KK.filter(q=>h[q[0]]).map(q=>q[0]).slice(0,e)];while(hely.length<c+i+e)hely.push('rhino');while(hely.length<100)hely.push('');
 for(let a=99;a>0;a--){const b=Math.floor(rnd()*(a+1));[hely[a],hely[b]]=[hely[b],hely[a]]}
 jelenet('mcan',w=>w,(x,w,H,t)=>{const s=w/10;hely.forEach((k,j)=>{const a=(j%10+.5)*s,b=((j/10|0)+.5)*s,r=s*.42;x.fillStyle=k?'#2a1636':'#20132a';x.beginPath();x.arc(a,b,r,0,TAU);x.fill();x.lineWidth=1.3;x.strokeStyle=k?rgba(V[k]?V[k].c:'#c9a3d6',.8):'#4a3357';x.stroke();
   if(k)uszo(x,k,a+Math.sin(t*.8+j)*r*.14,b+Math.cos(t*.7+j*1.7)*r*.14,s*.74,t*.35*(j%2?1:-1)+j);else{x.fillStyle='#7d6488';x.font=`700 ${s*.42}px ${DISP}`;x.textAlign='center';x.textBaseline='middle';x.fillText('?',a,b+s*.02);x.textAlign='left'}})});
 const friss=Date.now()-hetfo(g.ev,g.het)<45*864e5;$('nemj').hidden=!friss;document.querySelector('[data-t=egyikde]').hidden=!friss;
 $('mjel').innerHTML=[['var(--cov)',`koronavírus ${c}`],['var(--infa)',`influenza ${i}`],['#c9a3d6',`más vírus ${e}`],['#4a3357',`nem találtak semmit ${100-c-i-e}`]].map(q=>`<span><i class="pont" style="--c:${q[0]}"></i>${q[1]}</span>`).join('')+`<span>100 mintára vetítve, ${h.het}. hét</span>`;
 const mx=Math.max(...KK.map(q=>friss?g[q[0]]:sza(h[q[0]])),1);$('kik').innerHTML=KK.map(([k,n,l])=>`<div><canvas id="k_${k}" aria-hidden="true"></canvas><b>${n}</b><p>${l}</p><div><div class="sav" style="--c:#f8eef4"><span>nálunk</span><i style="width:${sza(h[k])/mx*100}%"></i><b>${tz(Math.round(sza(h[k])*10)/10)}%</b></div>${friss?`<div class="sav" style="--c:#c9a3d6"><span>Németország</span><i style="width:${g[k]/mx*100}%"></i><b>${g[k]}%</b></div>`:''}</div></div>`).join('');
 KK.forEach(([k],n)=>jelenet('k_'+k,()=>64,(x,w,H,t)=>uszo(x,k,w/2,H/2+Math.sin(t+n)*2,62,t*.25*(n%2?1:-1))))}

// ---- élő számláló a heti átlagból ----
{const a=D.ari[D.ari.length-1],h=D.hetek[D.hetek.length-1],k0=Date.now(),e=$('miosz');let v=0;
 $('miof').textContent=`Becslés, nem élő mérés: ${nevelo(h)} ${h}. heti ${sz(a)} esetből számolt átlag.`;
 setInterval(()=>{const n=Math.floor((Date.now()-k0)/1000*a/604800);if(n===v)return;v=n;e.textContent=sz(n);e.classList.remove('ug');void e.offsetWidth;e.classList.add('ug')},250)}

// ---- friss hírek ----
{const B=window.BEALLITAS||{};if(B.elo){const FA={til:['látogatási tilalom','#f0413c'],leg:['légúti','#a36fd6'],has:['hányás, hasmenés','#93a52e'],mas:['más fertőzés','#e6a13a'],fel:['feloldott tilalom','#4c9f70'],olt:['oltás','#58b7d3']},HN=['jan.','febr.','márc.','ápr.','máj.','jún.','júl.','aug.','szept.','okt.','nov.','dec.'];
 const MI=['Szabolcs-Szatmár-Bereg','Békés','Hajdú-Bihar','Csongrád-Csanád','Csongrád-Csanád','Győr-Moson-Sopron','Vas','Bács-Kiskun','Zala','Somogy','Baranya','Borsod-Abaúj-Zemplén','Nógrád','Komárom-Esztergom','Pest','Jász-Nagykun-Szolnok','Fejér','Veszprém','Tolna','Heves'];
 let H=null,megye='',mind=false,sor=0,j=null;const mikor=t=>{const p=Math.max(0,Math.round((Date.now()-t)/6e4)),d=new Date(t);return p<2?'most':p<60?p+' perce':p<1440?Math.floor(p/60)+' órája':`${HN[d.getMonth()]} ${d.getDate()}.`};
 const pt=(p,x,y)=>{let b=false;for(let i=0,k=p.length-2;i<p.length;k=i,i+=2)if(p[i+1]>y!==p[k+1]>y&&x<(p[k]-p[i])*(y-p[i+1])/(p[k+1]-p[i+1])+p[i])b=!b;return b};
 // megyénként a legfontosabb hír színe: tilalom, aztán a legfrissebb
 const M={},el=(n,a,...g)=>{const e=document.createElement(n);Object.assign(e,a);e.append(...g);return e},jel2=k=>{const i=el('i',{className:'pont'});i.style.setProperty('--c',FA[k][1]);return i};
 const lista=()=>{const L=H.hir.filter(h=>!megye||h.m===megye),n=mind?L.length:6;$('hilist').replaceChildren(...L.slice(0,n).map(h=>{const a=el('a',{href:h.u,rel:'noopener',target:'_blank',textContent:h.c});return el('li',{},el('small',{},jel2(h.k),el('span',{textContent:`${FA[h.k][0]} · ${h.m&&T.mk[h.m]?h.m+' · ':''}${h.f}${h.n>1?` és még ${h.n-1} lap`:''} · ${mikor(h.t)}`})),a)}));
  $('hitobb').hidden=!megye&&L.length<=6;$('hitobb').textContent=megye?`Minden megye (${H.hir.length} hír)`:mind?'Kevesebb':`Mind a ${L.length} hír`};
 $('hitobb').onclick=()=>{if(megye)megye='';else mind=!mind;lista();j.ujra()};
 const rajz=(x,w,h,t)=>{const s=w/1000,sm=w<560;x.lineJoin='round';vonal(x,T.hatar,s,0,1);x.fillStyle='#33203f';x.fill();
  T.megye.forEach((p,i)=>{const q=M[MI[i]];vonal(x,p,s,0,1);if(q){x.fillStyle=rgba(FA[q.k][1],all?.42:.34+.12*Math.sin(t*2+i));x.fill()}x.strokeStyle='#6b4a78';x.lineWidth=.8;x.stroke()});
  for(const[n,p]of T.lyuk){const q=M[n];vonal(x,p,s,0,1);x.fillStyle='#33203f';x.fill();if(q){x.fillStyle=rgba(FA[q.k][1],.42);x.fill()}x.strokeStyle=n==='Budapest'?'#8d679b':'rgba(107,74,120,.45)';x.lineWidth=.8;x.stroke()}
  vonal(x,T.hatar,s,0,1);x.strokeStyle='#cdb0d2';x.lineWidth=sm?1.2:1.7;x.stroke();
  for(const m in M){const q=M[m],[a,b]=T.mk[m],X=a*s,Y=b*s,R=sm?10:17,c=FA[q.k][1];if(!all){const f=(t*.55+a*.003)%1;x.strokeStyle=rgba(c,1-f);x.lineWidth=2;x.beginPath();x.arc(X,Y,R+f*R*1.5,0,TAU);x.stroke()}
   x.fillStyle=c;x.beginPath();x.arc(X,Y,R,0,TAU);x.fill();if(m===megye){x.strokeStyle='#fff';x.lineWidth=2.5;x.stroke()}
   if(q.k==='til'){x.fillStyle='#fff';x.fillRect(X-R*.58,Y-R*.17,R*1.16,R*.34)}else{x.fillStyle='#1d1225';x.font=`900 ${R*1.25}px ${DISP}`;x.textAlign='center';x.textBaseline='middle';x.fillText(q.n,X,Y+R*.06);x.textAlign='left';x.textBaseline='alphabetic'}}};
 const kiir=()=>{for(const k in M)delete M[k];for(const h of H.hir)if(h.m&&T.mk[h.m]){const q=M[h.m]||(M[h.m]={k:h.k,n:0});q.n++;if(h.k==='til'&&q.k!=='fel')q.k='til'}
  const het=H.hir.length,ti=Object.keys(M).filter(m=>M[m].k==='til');
  $('hiido').textContent=`Utoljára ${mikor(H.ido)} néztük át, ${H.jo} forrásból`;
  $('hilead').textContent=`Az elmúlt hét napban ${het} hír szólt fertőzésekről${H.hir.some(h=>h.k==='olt')?' vagy oltásról':''}. `+(ti.length?`Látogatási tilalomról innen írtak: ${ti.join(', ')}. `:'')+'Bökj egy világító megyére, vagy görgess a listában.';
  const van=new Set(H.hir.map(h=>h.k));$('hijel').innerHTML=Object.keys(FA).filter(k=>van.has(k)).map(k=>`<span><i class="pont" style="--c:${FA[k][1]}"></i>${FA[k][0]}</span>`).join('')+'<span>a szám a hírek száma</span>';lista()};
 const cim=()=>{const L=H.hir.slice(0,5),h=L[sor++%L.length];$('hisor').querySelector('b').textContent=Date.now()-h.t<1728e5?'Friss hír':'Hír';$('hicim').replaceChildren(h.c+' ',el('small',{textContent:`${h.f}, ${mikor(h.t)}`}))};
 const jo3=d=>d&&Array.isArray(d.hir)&&d.hir.length&&d.ido&&d.hir.every(h=>FA[h.k]&&typeof h.c==='string'&&/^https:\/\//.test(h.u)&&h.t>0);
 const oltir=L=>{L=(Array.isArray(L)?L:[]).filter(h=>typeof h.c==='string'&&/^https:\/\//.test(h.u)&&h.t>0).slice(0,5);$('olthir').hidden=!L.length;$('oltlista').replaceChildren(...L.map(h=>el('li',{},el('small',{},el('span',{textContent:`${h.f}${h.n>1?` és még ${h.n-1} lap`:''} · ${mikor(h.t)}`})),el('a',{href:h.u,rel:'noopener',target:'_blank',textContent:h.c}))))};
 const hoz=async()=>{try{const r=await fetch(B.elo+'/hirek',{credentials:'omit',referrerPolicy:'origin'}),d=await r.json();if(r.ok)oltir(d.olt);if(r.ok&&Array.isArray(d.hir)&&Array.isArray(d.olt))d.hir=[...d.hir,...d.olt].sort((a,b)=>b.t-a.t);/* a friss oltási hír itt is hír, lent csak a régebbiekkel együtt külön lista is van */if(!r.ok||!jo3(d))return;d.hir=d.hir.filter(h=>Date.now()-h.t<6048e5);$('hirek').hidden=$('hinav').hidden=$('hisor').hidden=!d.hir.length;if(!d.hir.length)return;const e=!H;H=d;if(megye&&!d.hir.some(h=>h.m===megye))megye='';
  if(e){j=jelenet('hican',w=>T.h*w/1000,rajz);j.c.addEventListener('click',v=>{const b=j.c.getBoundingClientRect(),px=(v.clientX-b.left)/b.width*1000,py=(v.clientY-b.top)/b.width*1000;
    const q=T.mk.Budapest,l=T.lyuk.find(z=>pt(z[1],px,py)),i=T.megye.findIndex(p=>pt(p,px,py)),m=Math.hypot(px-q[0],py-q[1])<34?'Budapest':l?l[0]:i>=0?MI[i]:'';megye=M[m]&&m!==megye?m:'';lista();j.ujra()});
   cim();if(!all)setInterval(()=>{if(document.hidden||H.hir.length<2)return;$('hicim').style.opacity=0;setTimeout(()=>{cim();$('hicim').style.opacity=1},350)},7e3);if(location.hash==='#hirek')$('hirek').scrollIntoView()}
  kiir();j.ujra()}catch(e){}};
 hoz();setInterval(()=>{if(!document.hidden)hoz()},6e5)}}

// ---- te hogy vagy ma? ----
{const B=window.BEALLITAS||{},K=B.kezelo||{};if(B.elo&&K.nev&&K.email){$('te').hidden=$('tenav').hidden=false;
 const TU={ok:['Jól vagyok','#4c9f70','jól van'],torok:['Kapar a torkom','#f0913a','kapar a torka'],natha:['Folyik az orrom','#c9a3d6','folyik az orra'],kohoges:['Köhögök','#3f97e0','köhög'],laz:['Lázas vagyok','#f0413c','lázas'],has:['Hányok, megy a hasam','#8fae33','hányás, hasmenés']};
 const MI=['Szabolcs-Szatmár-Bereg','Békés','Hajdú-Bihar','Csongrád-Csanád','Csongrád-Csanád','Győr-Moson-Sopron','Vas','Bács-Kiskun','Zala','Somogy','Baranya','Borsod-Abaúj-Zemplén','Nógrád','Komárom-Esztergom','Pest','Jász-Nagykun-Szolnok','Fejér','Veszprém','Tolna','Heves'];
 const ABC=Object.keys(T.mk).sort((a,b)=>a.localeCompare(b,'hu')),be=new Set(),ma=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()},ELEG=30;
 let A=null,megye='',lattuk=new Set(),hull=[],elso=true,kuldes=false,hibas=false;const olv=k=>{try{return localStorage.getItem(k)}catch(e){return null}},ir2=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
 $('teme').insertAdjacentHTML('beforeend',ABC.map(m=>`<option>${m}</option>`).join(''));megye=T.mk[olv('mfl-megye')]?olv('mfl-megye'):'';$('teme').value=megye;
 $('tun').innerHTML=Object.keys(TU).map(k=>`<button data-k="${k}" aria-pressed="false"><i style="--c:${TU[k][1]}"></i>${TU[k][0]}</button>`).join('');
 const kesz=()=>olv('mfl-jelzes')===ma(),te=()=>kesz()?'':' Bökd be te is, három másodperc.',gomb2=()=>{const z=kesz();for(const b of $('tun').children){b.setAttribute('aria-pressed',be.has(b.dataset.k));b.disabled=z}$('kuld').disabled=z||kuldes||!be.size||!megye;if(z&&!$('teuz').textContent)$('teuz').textContent='Ma már jeleztél, köszönjük. Holnap újra megkérdezzük.'};
 $('tun').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const k=b.dataset.k;if(be.has(k))be.delete(k);else{if(k==='ok')be.clear();else be.delete('ok');be.add(k)}gomb2()};
 const valaszt=m=>{megye=m;$('teme').value=m;if(m)ir2('mfl-megye',m);gomb2();j.ujra()};$('teme').onchange=e=>valaszt(e.target.value);
 // térkép
 const pt=(p,x,y)=>{let b=false;for(let i=0,k=p.length-2;i<p.length;k=i,i+=2)if(p[i+1]>y!==p[k+1]>y&&x<(p[k]-p[i])*(y-p[i+1])/(p[k+1]-p[i+1])+p[i])b=!b;return b},arany2=m=>{const q=A&&A.megye[m];return q&&!q.keves?(q.beteg||0)/q.fo:null};
 const potty=[];for(const m of ABC)for(let i=0;i<9;i++)potty.push({m,i,a:rnd()*TAU,r:10+rnd()*(m==='Budapest'?12:26),v:.25+rnd()*.5});
 const j=jelenet('telcan',w=>T.h*w/1000,(x,w,h,t)=>{const s=w/1000,sm=w<560;x.lineJoin='round';vonal(x,T.hatar,s,0,1);x.fillStyle='#33203f';x.fill();
  T.megye.forEach((p,i)=>{const a=arany2(MI[i]);vonal(x,p,s,0,1);if(a!=null){x.fillStyle=rgba('#f0413c',.08+.62*a);x.fill()}x.strokeStyle='#6b4a78';x.lineWidth=.8;x.stroke()});
  T.megye.forEach((p,i)=>{if(MI[i]===megye){vonal(x,p,s,0,1);x.strokeStyle='#fff';x.lineWidth=2.2;x.stroke()}});
  for(const[n,p]of T.lyuk){const a=arany2(n);vonal(x,p,s,0,1);x.fillStyle='#33203f';x.fill();if(a!=null){x.fillStyle=rgba('#f0413c',.08+.62*a);x.fill()}x.strokeStyle=n!=='Budapest'?'rgba(107,74,120,.45)':megye===n?'#fff':'#8d679b';x.lineWidth=n===megye&&n==='Budapest'?2.2:.8;x.stroke()}
  vonal(x,T.hatar,s,0,1);x.strokeStyle='#cdb0d2';x.lineWidth=sm?1.2:1.7;x.stroke();
  if(A)for(const p of potty){const q=A.megye[p.m];if(!q||q.keves||p.i>=Math.min(9,Math.ceil(q.fo/4)))continue;const ks=Object.keys(TU).filter(k=>q[k]),ossz=ks.reduce((n,k)=>n+q[k],0);let c=(p.i+.5)/Math.min(9,Math.ceil(q.fo/4))*ossz,k=ks[0];for(const z of ks){k=z;c-=q[z];if(c<=0)break}
   const[mx,my]=T.mk[p.m];x.fillStyle=TU[k][1];x.beginPath();x.arc((mx+Math.cos(p.a+t*p.v)*p.r)*s,(my+Math.sin(p.a*1.7+t*p.v)*p.r*.8)*s,sm?2.6:4,0,TAU);x.fill()}
  hull=hull.filter(q=>t-q.t0<2.4||all&&t-q.t0<.1);for(const q of hull){if(q.t0===0)q.t0=t;const f=(t-q.t0)/2.4,[mx,my]=q.m?T.mk[q.m]:[500,h/s/2];x.strokeStyle=rgba(q.c,1-f);x.lineWidth=2.5;for(const g of[0,.25]){const z=clamp(f-g,0,1);x.beginPath();x.arc(mx*s,my*s,(8+z*(q.m?90:260))*s+3,0,TAU);x.stroke()}}
  if(!A||!(A.orszag.fo>0)){x.font=`900 ${sm?22:32}px ${DISP}`;x.textAlign='center';x.fillStyle=INK;x.fillText(hibas?'most nem érhető el':A?'még senki nem jelzett ma':'betöltés',w/2,h/2);x.textAlign='left'}});
 j.c.addEventListener('click',e=>{const b=j.c.getBoundingClientRect(),px=(e.clientX-b.left)/b.width*1000,py=(e.clientY-b.top)/b.width*1000,q=T.mk.Budapest;if(Math.hypot(px-q[0],py-q[1])<34)return valaszt('Budapest');const l=T.lyuk.find(z=>pt(z[1],px,py));if(l)return valaszt(l[0]);const i=T.megye.findIndex(p=>pt(p,px,py));if(i>=0)valaszt(MI[i])});
 const rajzol=()=>{const O=(A&&A.orszag)||{},n=O.fo||0;
  $('telead').textContent=n>=ELEG?`${sz(n)} látogató jelzett az elmúlt 24 órában, ${Math.round((O.beteg||0)/n*100)} százalékuk érzi betegnek magát.${te()}`:n?`Még gyűjtjük: eddig ${n} jelzés jött az elmúlt 24 órában. ${ELEG}-nál mutatjuk meg az arányokat.${te()}`:'A hivatalos számok hetente jönnek, a torkod viszont ma kapar. Bökd be, hogy vagy, három másodperc.';
  $('arsor').innerHTML=n>=ELEG?Object.keys(TU).map(k=>[k,(O[k]||0)/n*100]).sort((a,b)=>b[1]-a[1]).map(([k,p])=>`<div><span>${TU[k][2]}</span><s style="--c:${TU[k][1]}"><i style="width:${p}%"></i></s><b>${Math.round(p)}%</b></div>`).join(''):'';
  const F=(A&&A.friss||[]).slice(0,4);$('efriss').innerHTML=F.map(f=>`<li class="${!elso&&!lattuk.has(f.id)?'uj':''}"><i class="pont" style="--c:${TU[f.t[0]][1]}"></i><span>${f.perc?f.perc+' perce':'most'}: ${f.t.filter(k=>TU[k]).map(k=>TU[k][2]).join(', ')}${f.m&&T.mk[f.m]?' · '+f.m:''}</span></li>`).join('');
  for(const f of A&&A.friss||[]){if(!lattuk.has(f.id)&&!elso)hull.push({m:T.mk[f.m]?f.m:null,c:TU[f.t[0]][1],t0:0});lattuk.add(f.id)}elso=false;j.ujra()};
 const jo2=d=>d&&d.orszag&&d.megye&&Array.isArray(d.friss)&&d.friss.every(f=>Array.isArray(f.t)&&f.t.length&&f.t.every(k=>TU[k]));
 const hoz=async()=>{try{const r=await fetch(B.elo+'/ma',{cache:'no-store',credentials:'omit',referrerPolicy:'origin'});const d=await r.json();if(!r.ok||!jo2(d))throw 0;A=d;hibas=false;rajzol()}catch(e){hibas=!A;if(!A)rajzol()}};
 let latszik=false,ut=0;new IntersectionObserver(e=>{latszik=e[0].isIntersecting;if(latszik&&Date.now()-ut>15e3){ut=Date.now();hoz()}},{rootMargin:'200px'}).observe($('te'));
 setInterval(()=>{if(latszik&&!document.hidden&&Date.now()-ut>19e3){ut=Date.now();hoz()}},5e3);
 $('kuld').onclick=async()=>{if(!be.size||!megye||kuldes)return;kuldes=true;gomb2();$('teuz').textContent='Küldöm…';let u='Nem sikerült elküldeni. Próbáld újra egy perc múlva.';
  try{const r=await fetch(B.elo+'/jelzes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({t:[...be],m:megye}),credentials:'omit',referrerPolicy:'origin'}),d=await r.json();
   if(r.ok&&d.koszi){ir2('mfl-jelzes',ma());u=be.has('ok')?'Köszönjük, beleszámoltunk. Maradj is így!':'Köszönjük, beleszámoltunk. Jobbulást!';setTimeout(hoz,5200)}else if(r.status===429)u='Innen ma már sok jelzés jött, vagy túl sokan jeleznek egyszerre. Próbáld később.'}catch(e){}
  kuldes=false;$('teuz').textContent=u;gomb2()};
 gomb2();rajzol()}}

// ---- hasmenésjárványok ----
if(D.jelent){const J=D.jelent,H=J.hetek,U2=H.length-1,mk=T.mk,GY=J.jarvany.map((q,i)=>({...q,i:H.findIndex(h=>h[0]===q.ev&&h[1]===q.het),s:0,x:0,y:0,r:0,f:i*1.7})).filter(q=>q.i>=0&&mk[q.m]);
 const TI={kalici:{n:'kalicivírust talált a labor',c:W.kalici.c},rota:{n:'rotavírust talált a labor',c:W.rota.c},adeno:{n:'adenovírust talált a labor',c:'#c9a3d6'},bakt:{n:'baktérium, nem vírus',c:'#e07b54'},'':{n:'ismeretlen, vagy még vizsgálták',c:'#a58bb5'}};
 let hi=U2,v=GY.filter(q=>q.k==='kalici').sort((a,b)=>b.i-a.i||b.b-a.b)[0]||GY[GY.length-1],ido2=0,alap2=null;const hn=i=>`${H[i][1]}. hét`;
 $('jcs').max=U2;$('jcs').value=U2;$('jido').textContent=`${nevelo(H[0][1])} ${hn(0).replace('hét','héttől')} ${nevelo(H[U2][1])} ${hn(U2).replace('hét','hétig')}`;
 const j=jelenet('jcan',w=>T.h*w/1000,(x,w,h,t,dt)=>{if(!alap2)rajz2(w,h);x.drawImage(alap2,0,0,w,h);
  for(const q of GY){const cel=q.i<=hi?1:0;q.s=all?cel:q.s+(cel-q.s)*Math.min(1,dt*6);if(q.s<.02)continue;const c=TI[q.k].c,r=q.r*q.s,friss=hi-q.i<4;
   if(q.s<.97&&cel){x.fillStyle=c;x.globalAlpha=1-q.s;for(let i=0;i<9;i++){const a=i/9*TAU+q.f,z=q.r*(.5+q.s*1.2);x.beginPath();x.arc(q.x+Math.cos(a)*z,q.y+Math.sin(a)*z,2.2,0,TAU);x.fill()}x.globalAlpha=1}
   if(q.i===hi){const f=(t*.5+q.f)%1;x.strokeStyle=rgba(c,(1-f)*.8);x.lineWidth=1.8;x.beginPath();x.arc(q.x,q.y,r*(1+f*.6),0,TAU);x.stroke()}
   x.fillStyle='#1d1225';x.beginPath();x.arc(q.x,q.y,r,0,TAU);x.fill();x.fillStyle=rgba(c,friss?.42:.24);x.fill();x.lineWidth=q===v?3:1.8;x.strokeStyle=q===v?'#fff':c;x.setLineDash(q.k?[]:[4,4]);x.stroke();x.setLineDash([]);
   const n=q.k?Math.min(9,3+Math.round(q.b/40)):0,m=clamp(r*.42,7,15);for(let i=0;i<n;i++){const a=i/n*TAU+t*(.35+(q.i%3)*.08),z=r*.72,px=q.x+Math.cos(a)*z,py=q.y+Math.sin(a)*z;if(q.k==='bakt'){x.save();x.translate(px,py);x.rotate(a*2+t);x.fillStyle=c;x.beginPath();x.roundRect(-m*.45,-m*.18,m*.9,m*.36,m*.18);x.fill();x.restore()}else uszo(x,q.k,px,py,m,t*.6+i)}
   if(r>8.4){const F=clamp(r*.86,12.5,32);x.font=`900 ${F}px ${DISP}`;x.textAlign='center';x.textBaseline='middle';x.lineWidth=4;x.strokeStyle='rgba(23,14,30,.85)';x.strokeText(q.b,q.x,q.y+1);x.fillStyle='#fff';x.fillText(q.b,q.x,q.y+1);x.textAlign='left'}}});
 j.uj=()=>{alap2=null};
 function rajz2(w,h){const s=w/1000,sm=w<640;alap2=document.createElement('canvas');alap2.width=w*j.d;alap2.height=h*j.d;const x=alap2.getContext('2d');x.scale(j.d,j.d);x.lineJoin='round';
  vonal(x,T.hatar,s,0,1);x.fillStyle='#4a1d3d';x.fill();x.strokeStyle='#6d3a5c';x.lineWidth=.8;for(const m of T.megye){vonal(x,m,s,0,1);x.stroke()}x.fillStyle='#4f7a80';for(const q of T.to){vonal(x,q,s,0,1);x.fill()}x.strokeStyle='#4f7a80';for(const f of T.folyo)if(f[0]!=='kis'){x.lineWidth=sm?1.4:2.2;vonal(x,f[1],s,0);x.stroke()}
  x.strokeStyle='#d3a5bd';x.lineWidth=sm?1.2:1.8;vonal(x,T.hatar,s,0,1);x.stroke();
  for(const q of GY){[q.x,q.y]=mk[q.m].map(z=>z*s);q.x+=Math.cos(q.f)*3;q.y+=Math.sin(q.f)*3;q.r=Math.max(sm?9:14,Math.sqrt(q.b)*(sm?1.42:2.5*Math.min(1,s*1.15)))}
  for(let n=0;n<260;n++){for(const a of GY)for(const b of GY){if(a===b)continue;const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,o=a.r+b.r+3-d;if(o>0){a.x-=dx/d*o*.25;a.y-=dy/d*o*.25;b.x+=dx/d*o*.25;b.y+=dy/d*o*.25}}
   for(const q of GY){const[a,b]=mk[q.m];q.x=clamp(q.x+(a*s-q.x)*.03,q.r+2,w-q.r-2);q.y=clamp(q.y+(b*s-q.y)*.03,q.r+2,h-q.r-2)}}}
 const lap2=()=>{if(!v){$('jlap').innerHTML='<p>Ebben az időszakban nem jelentettek tömeges járványt.</p>';return}const q=v;$('jlap').style.setProperty('--sz',TI[q.k].c);$('jlap').innerHTML=`<h3>${q.m}</h3><dl><dt>Hol</dt><dd>${q.h}</dd><dt>Jelentve</dt><dd>${q.ev}. ${hn(q.i)}</dd><dt>Beteg</dt><dd>${sz(q.b)} fő</dd><dt>Érintett</dt><dd>${sz(q.e)} fő</dd><dt>Kórokozó</dt><dd><i class="pont" style="--c:${TI[q.k].c}"></i> ${TI[q.k].n}</dd></dl><p class="apro">Bökj egy másik buborékra.</p>`;j.ujra()};
 const fr=()=>{const l=GY.filter(q=>q.i<=hi);$('jcs').value=hi;$('jhet').textContent=`${H[hi][0]}. ${hn(hi)}: eddig ${l.length} járvány, ${sz(l.reduce((a,q)=>a+q.b,0))} beteg`;j.ujra()};
 const al2=()=>{clearInterval(ido2);ido2=0;$('jjatsz').textContent='Lejátszás'};
 $('jjatsz').onclick=()=>{if(ido2)return al2();if(hi>=U2)hi=-1;$('jjatsz').textContent='Megállít';const lep=()=>{if(hi>=U2)return al2();hi++;fr()};lep();ido2=setInterval(lep,650)};
 $('jcs').oninput=e=>{al2();hi=+e.target.value;fr()};
 j.c.addEventListener('click',e=>{const b=j.c.getBoundingClientRect(),px=e.clientX-b.left,py=e.clientY-b.top,l=GY.filter(q=>q.i<=hi).map(q=>[Math.hypot(q.x-px,q.y-py)-q.r,q]).sort((a,b)=>a[0]-b[0])[0];if(l&&l[0]<18){v=l[1];lap2()}});
 $('jjel').innerHTML=Object.keys(TI).filter(k=>GY.some(q=>q.k===k)).map(k=>`<span><i class="pont" style="--c:${TI[k].c}"></i>${TI[k].n}</span>`).join('')+'<span>a szám a betegeké</span>';
 $('jtab').innerHTML='<tr><th>Hét</th><th>Megye</th><th>Hol</th><th>Beteg</th><th>Kórokozó</th></tr>'+[...GY].reverse().map(q=>`<tr><td>${hn(q.i)}</td><td>${q.m}</td><td>${q.h}</td><td>${sz(q.b)}</td><td>${q.k?TI[q.k].n:'–'}</td></tr>`).join('');lap2();fr();

 // ---- a többi jelentendő vírus ----
 const LE={vari:['Bárányhimlő','viszkető, hólyagos kiütés'],rota:['Rotavírus','hányás és hasmenés, főleg kisgyerekeknél'],hepa:['Hepatitis A','fertőző májgyulladás, piszkos kézzel és étellel terjed'],hepe:['Hepatitis E','májgyulladás, jellemzően nem jól átsütött disznó- vagy vadhúsból'],menin:['Savós agyhártyagyulladás','többnyire vírus okozza'],enc:['Agyvelőgyulladás','részben kullancs terjesztette vírus'],mpox:['Mpox','közeli testi érintkezéssel terjed'],
  morb:['Kanyaró'],rub:['Rubeola'],mumpsz:['Mumpsz'],hepb:['Hepatitis B, heveny'],hepc:['Hepatitis C, heveny'],vhl:['Behurcolt vérzéses láz','jellemzően dengue'],hanta:['Hantavírus']};
 const X={...J.lista,mpox:{sor:J.mpox}},ut=k=>X[k].sor[U2]||0,ossz=k=>X[k].sor.slice(-4).reduce((a,b)=>a+(b||0),0),nagy=['vari','rota','hepa','hepe','menin','enc','mpox'].sort((a,b)=>ut(b)-ut(a)||ossz(b)-ossz(a));
 const e0=new Date(Date.UTC(H[U2][0],0,4)),hk=new Date(e0);hk.setUTCDate(e0.getUTCDate()-(e0.getUTCDay()+6)%7+(H[U2][1]-1)*7);const hv=new Date(hk);hv.setUTCDate(hk.getUTCDate()+6);$('tido').textContent=`${hn(U2)}, ${HO[hk.getUTCMonth()]} ${hk.getUTCDate()}. – ${HO[hv.getUTCMonth()]} ${hv.getUTCDate()}.`;
 const sorok=(nagy,X,LE)=>nagy.map(k=>{const q=X[k],m=Math.max(...q.sor,q.med||0,1);return`<div><div><b>${LE[k][0]}</b><small>${LE[k][1]}</small></div><div class="o" role="img" aria-label="Az utolsó ${H.length} hét: ${q.sor.map(z=>z??'nincs adat').join(', ')}">${q.sor.map(z=>z==null?'<i class="n"></i>':`<i style="height:${z/m*100}%"></i>`).join('')}${q.med>0?`<u style="bottom:${q.med/m*100}%"></u>`:''}</div><div class="e"><div class="num">${sz(q.sor[U2]||0)}</div><small>${q.med!=null?`szokásos: ${sz(q.med)}, ${evben(H[U2][0])} ${sz(q.ossz)}`:`15 hét alatt ${sz(q.sor.reduce((a,b)=>a+(b||0),0))}`}</small></div></div>`}).join('');
 $('tob').innerHTML=sorok(nagy,X,LE);
 $('ritkev').textContent=H[U2][0];
 $('keves').innerHTML=['hepb','hepc','vhl','mumpsz','morb','rub','hanta'].map(k=>`<div><b>${sz(X[k].ossz)}</b>${LE[k][0]}<small>${LE[k][1]?LE[k][1]+', ':''}${evben(H[U2][0]-1)} ugyaneddig ${sz(X[k].osszTavaly)}</small></div>`).join('');
 // ---- baktériumok ugyanabból a táblából ----
 if(J.bakt&&J.bakt.hetek[J.bakt.hetek.length-1][1]===H[U2][1]){const B=J.bakt.lista,BE={skar:['Skarlát','torokgyulladás apró piros kiütéssel, főleg óvodásoknál és kisiskolásoknál'],camp:['Campylobacter','hasmenés, jellemzően nem jól átsütött csirkétől'],salm:['Szalmonella','hasmenés és láz, gyakran nyers tojástól'],ecol:['Kórokozó E. coli','bélfertőzés, néha véres hasmenéssel'],lyme:['Lyme-kór','kullancs terjeszti, nyáron sokkal több'],legi:['Legionella','tüdőgyulladás, meleg víz párájával belélegezve'],gmen:['Gennyes agyhártyagyulladás','láz, fejfájás, merev tarkó: azonnal mentőt kell hívni']},
   RI={pert:['Szamárköhögés','csecsemőknek a legveszélyesebb'],yers:['Yersinia','hasmenés, főleg sertéshústól'],qlaz:['Q-láz','kecskétől, juhtól'],list:['Listeria','várandósoknak különösen veszélyes'],orni:['Papagájkór','madaraktól'],tula:['Nyúlpestis','nyúltól, kullancstól'],lept:['Leptospira','rágcsálók vizeletétől'],shig:['Vérhas','Shigella okozza']},b=k=>B[k].sor[U2]||0;
  $('bob').innerHTML=sorok(Object.keys(BE).sort((a,c)=>b(c)-b(a)||B[c].ossz-B[a].ossz),B,BE);$('bakt').hidden=false;
  $('keves').innerHTML+=Object.keys(RI).sort((a,c)=>B[c].ossz-B[a].ossz).map(k=>`<div><b>${sz(B[k].ossz)}</b>${RI[k][0]}<small>${RI[k][1]}, ${evben(H[U2][0]-1)} ugyaneddig ${sz(B[k].osszTavaly)}</small></div>`).join('')}}
else for(const i of['has','tobbi'])$(i).hidden=true;

// ---- szomszédok ----
{const S=window.SZOMSZED,O=D.szomszed.lista,C=D.has||{},NE=C.nep||{};let r='cov',val='HU';const bv={};
 // bejelentett esetek: heti átlag 100 ezer lakosra
 const HB2=['január','február','március','április','május','június','július','augusztus','szeptember','október','november','december'],raga=n=>HB2[n-1]+(/[aáoóuú][^eéiíöőüű]*$/.test(HB2[n-1])?'ban':'ben');
 const hetek2=(a,b)=>`${nevelo(a)} ${a===b?a:a+'–'+b}. héten`,hetente=(k,db,nap,info)=>({p:db/(nap/7)/(NE[k]*10),info:`${sz(db)} eset ${info}`});
 for(const o of O){const k=o.k;
  if(k==='HU'&&D.jelent){const H=D.jelent.hetek,u=H.length-1;for(const q of['rota','hepa']){const s=D.jelent.lista[q].sor.slice(-4),jo=s.filter(v=>v!=null);if(jo.length)o[q]=hetente(k,jo.reduce((a,b)=>a+b,0),jo.length*7,hetek2(H[u-3][1],H[u][1]))}o.norohiany='nincs külön szám'}
  if(k==='AT'&&C.AT){const n=new Date(C.AT.ev,C.AT.ho,0).getDate();for(const[q,f]of[['noro','noro'],['rota','rota'],['hepa','hepa']])o[q]=hetente(k,C.AT[f],n,raga(C.AT.ho))}
  if(k==='SI'&&C.SI){const c=C.SI.cum,z=c[c.length-1],e=c.find(v=>v[0]===z[0]&&z[1]-v[1]<=5&&v[1]<z[1]);if(e)['noro','rota'].forEach((q,i)=>o[q]=hetente(k,Math.max(0,z[2+i]-e[2+i]),(z[1]-e[1])*7,hetek2(e[1]+1,z[1])))}
  if(C.kanyaro&&C.kanyaro.db[k]!=null)o.morb={p:C.kanyaro.db[k]/NE[k],info:`${sz(C.kanyaro.db[k])} eset 12 hónap alatt`}}
 const RE={cov:{n:'Koronavírus',c:V.cov.c,v:'cov'},inf:{n:'Influenza',c:V.infa.c,v:'infa'},rsv:{n:'RSV',c:V.rsv.c,v:'rsv'},noro:{n:'Norovírus (kalici)',c:W.kalici.c,v:'kalici'},rota:{n:'Rotavírus',c:W.rota.c,v:'rota'},hepa:{n:'Hepatitis A',c:W.hepa.c,v:'hepa'},morb:{n:'Kanyaró',c:W.morb.c,v:'morb'}};
 for(const k in RE)if(!O.some(o=>o[k]))delete RE[k];
 const sza=()=>['cov','inf','rsv'].includes(r),euv=()=>sza()?D.szomszed.eu[r]:r==='morb'?C.kanyaro.eu:null,csucs=()=>Math.max(euv()||0,...O.map(o=>o[r]?o[r].p:0),1e-9),ir=v=>sza()?tz(v)+'%':v&&v<1?v.toLocaleString('hu-HU',{maximumSignificantDigits:v<.1?1:2}):tz(v);
 $('szr').innerHTML=Object.keys(RE).map(k=>`<button data-k="${k}" aria-pressed="${k===r}"><i style="--c:${RE[k].c}"></i>${RE[k].n}</button>`).join('');
 const benne=(p,x,y)=>{let b=false;for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)if((p[i+1]>y)!==(p[j+1]>y)&&x<(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1])+p[i])b=!b;return b};
 for(const o of O){const p=S.orszag[o.k].p.reduce((a,b)=>b.length>a.length?b:a),xs=p.filter((_,i)=>i%2<1),ys=p.filter((_,i)=>i%2),q=[],a=Math.max(0,Math.min(...xs)),b=Math.min(1000,Math.max(...xs)),c=Math.max(0,Math.min(...ys)),d=Math.min(S.h,Math.max(...ys)),[lx,ly]=S.orszag[o.k].c;let n=0;while(q.length<16&&n++<3000){const x=a+rnd()*(b-a),y=c+rnd()*(d-c);if(benne(p,x,y)&&!(Math.abs(x-lx)<62&&Math.abs(y-ly)<42)&&q.every(z=>Math.hypot(z[0]-x,z[1]-y)>19))q.push([x,y,rnd()*TAU])}bv[o.k]=q}
 const kc=()=>RE[r].c,kk=()=>RE[r].v;
 const j=jelenet('sccan',w=>S.h*w/1000+(w<640?0:0),(x,w,H,t)=>{const s=w/1000,sm=w<640;x.fillStyle='#1d0f27';x.fillRect(0,0,w,H);x.lineJoin='round';x.fillStyle='#2b1937';x.strokeStyle='#3f284e';x.lineWidth=1;for(const p of S.hatter){vonal(x,p,s,0,1);x.fill();x.stroke()}
   for(const o of O){const e=o[r];for(const p of S.orszag[o.k].p){vonal(x,p,s,0,1);x.fillStyle='#2b1937';x.fill();if(e){x.fillStyle=rgba(kc(),.1+.75*Math.min(1,e.p/(sza()?50:csucs())));x.fill()}else{x.save();x.clip();x.strokeStyle='#5a4168';x.lineWidth=1;x.beginPath();for(let q=-H;q<w;q+=9){x.moveTo(q,H);x.lineTo(q+H,0)}x.stroke();x.restore()}vonal(x,p,s,0,1);x.strokeStyle='#8d6f9c';x.lineWidth=1;x.stroke()}}
   for(const k of['HU',val])for(const p of S.orszag[k].p){vonal(x,p,s,0,1);x.strokeStyle='#fff';x.lineWidth=k===val?2.6:1.6;x.stroke()}
   for(const o of O){const e=o[r];if(!e)continue;bv[o.k].slice(0,sza()?Math.round(e.p/4):Math.ceil(e.p/csucs()*13)).forEach(([a,b,f],i)=>uszo(x,kk(),a*s+Math.sin(t*.7+f)*3,b*s+Math.cos(t*.6+f)*3,sm?11:24,t*.4+f))}
   x.textAlign='center';x.textBaseline='middle';for(const o of O){const e=o[r],[a,b]=(sm&&{SI:[150,302],HR:[372,356]}[o.k])||S.orszag[o.k].c,F=sm?20:38,G=sm?12.500:16;x.lineWidth=4;x.strokeStyle='rgba(23,14,30,.88)';x.font=`900 ${F}px ${DISP}`;const n=e?(sza()?Math.round(e.p)+'%':ir(e.p)):o[r+'hiany']||'nincs adat';if(!e)x.font=`600 ${G}px ${BODY}`;x.strokeText(n,a*s,b*s-(sm?4:6));x.fillStyle='#fff';x.fillText(n,a*s,b*s-(sm?4:6));x.font=`600 ${G}px ${BODY}`;const y=b*s+(sm?10:20);x.strokeText(o.n,a*s,y);x.fillStyle=INK2;x.fillText(o.n,a*s,y)}x.textAlign='left'});
 const lista=()=>{const eu=euv(),m=csucs()*1.02,L=O.filter(o=>o[r]||o[r+'hiany']).sort((a,b)=>(b[r]?b[r].p:-1)-(a[r]?a[r].p:-1)),nincs=O.filter(o=>!L.includes(o)).map(o=>o.n);$('orsz').innerHTML=L.map(o=>{const e=o[r];return`<div class="${o.k===val?'mi1':''}" data-k="${o.k}"><span>${o.n}</span><div class="s" style="--c:${kc()}">${e&&e.p?`<i style="width:${e.p/m*100}%"></i>`:''}${eu!=null?`<u style="left:${eu/m*100}%"></u>`:''}</div><b>${e?ir(e.p):'–'}</b><small>${!e?'csak a tömeges járványokból látszik, lásd feljebb':e.info||`${sz(e.db)} mintából, ${e.het}. hét${e.db<60?' · kevés minta, ugrálhat':''}${e.mas?' · nem háziorvosi minták':''}`}</small></div>`}).join('')+(nincs.length?`<p class="apro">Nem találtunk friss, nyilvános adatot: ${nincs.join(', ')}.</p>`:'');
   $('szmi').textContent=sza()?'A vizsgált légúti minták hány százalékában van ott a vírus':r==='morb'?'Eset egymillió lakosra, tizenkét hónap alatt':'Bejelentett eset hetente, százezer lakosra';
   $('szap').textContent=sza()?`Szaggatott vonal: az uniós átlag, ${tz(eu)}%. A sávok alatt a vizsgált minták száma áll. A „nem háziorvosi” adat kórházi és egyéb laborvizsgálatokból jön, ezért nem vethető össze közvetlenül a többivel.`
     :r==='morb'?`Szaggatott vonal: az uniós átlag, ${tz(eu)}. Az ECDC utólag ellenőrzött havi adata ${raga(+C.kanyaro.ig.slice(5,7)).replace(/b[ae]n$/,'')} végéig, a magyar heti jelentés gyanús eseteit nem számolja bele. Szerbiáról és Ukrajnáról ebben nincs adat.`
     :'A különbség nagy része abból jön, ki mennyit tesztel és mit kell jelenteni, ezért ez nem rangsor. Csak azok az országok szerepelnek, amelyek rendszeresen és nyilvánosan közlik a számokat.';j.ujra()};
 $('szr').onclick=e=>{const b=e.target.closest('button');if(!b)return;r=b.dataset.k;for(const q of $('szr').children)q.setAttribute('aria-pressed',q===b);lista()};
 j.c.addEventListener('click',e=>{const b=j.c.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*1000,y=(e.clientY-b.top)/b.width*1000;const o=O.find(o=>S.orszag[o.k].p.some(p=>benne(p,x,y)));if(o){val=o.k;lista()}});lista()}

// ---- cső és görbék ----
const G=D.gorbe,N=D.gorbe.cov.length;let gh=N-1;const gd=i=>{const d=new Date(G.kezdet+'T12:00');d.setDate(d.getDate()+i*7);return d},GM=Math.max(3.1,...VK.flatMap(k=>G[k]).map(v=>v*1.05));
const db=(k,i)=>Math.round(G[k][i]*15+(G[k][i]>.04?1:0)),reszt=[];VK.forEach(k=>{for(let i=0;i<50;i++)reszt.push({k,i,x:rnd(),y:rnd(),v:.6+rnd()*.8,f:rnd()*TAU,a:0})});reszt.sort((a,b)=>a.f-b.f);
const cj=jelenet('ccan',w=>w<640?230:300,(x,w,h,t,dt)=>{const m=h*.13,a=h-m*.9,falv=11;
  x.fillStyle='#2b0d23';x.fillRect(0,0,w,h);x.fillStyle='#5a3a58';x.fillRect(0,m-falv,w,a-m+2*falv);x.fillStyle='#7d5a7a';x.fillRect(0,m-falv,w,3);for(let i=60;i<w;i+=210){x.fillStyle='#6d4b6b';x.fillRect(i,m-falv-6,22,a-m+2*falv+12);x.fillStyle='#8f6b8c';x.fillRect(i,m-falv-6,4,a-m+2*falv+12)}
  x.save();x.beginPath();x.rect(0,m,w,a-m);x.clip();x.fillStyle='#150c14';x.fillRect(0,m,w,a-m);const vz=m+(a-m)*.17,hul=p=>vz+Math.sin(p*.018+t*1.7)*4+Math.sin(p*.007-t)*4;
  const g=x.createLinearGradient(0,vz,0,a);g.addColorStop(0,'#5f8175');g.addColorStop(.25,'#3b5a55');g.addColorStop(1,'#1c2e31');x.fillStyle=g;x.beginPath();x.moveTo(0,a);for(let p=0;p<=w+8;p+=8)x.lineTo(p,hul(p));x.lineTo(w,a);x.fill();x.strokeStyle='#a9cfc0';x.lineWidth=2;x.beginPath();for(let p=0;p<=w+8;p+=8)x[p?'lineTo':'moveTo'](p,hul(p));x.stroke();
  x.strokeStyle='rgba(169,207,192,.2)';x.lineWidth=2;for(let i=0;i<16;i++){const p=((i*137+t*(46+i%5*14))%(w+120))-90,q=vz+22+(i*53%(a-vz-34));x.beginPath();x.moveTo(p,q);x.lineTo(p+34+i%3*20,q);x.stroke()}
  const s0=w<640?.72:1.3;for(const r of reszt){const cel=r.i<db(r.k,gh)?1:0;r.a=all?cel:r.a+(cel-r.a)*Math.min(1,dt*4);r.x+=dt*r.v*52/w;if(r.x>1.06)r.x=-.06;if(r.a<.02)continue;x.globalAlpha=r.a;const M=(26+r.v*18)*s0;uszo(x,r.k,r.x*w,vz+M*.6+r.y*(a-vz-M*1.15)+Math.sin(t*r.v+r.f)*5,M,t*.5*r.v+r.f)}
  x.globalAlpha=1;x.restore()});
const gj=jelenet('gcan',w=>w<640?270:330,(x,w,h)=>{const l=w<640?46:62,r=12,b=26,X=i=>l+i/(N-1)*(w-l-r),Y=v=>h-b-v/GM*(h-b-16);x.textBaseline='middle';x.font=`400 13px ${BODY}`;
  for(const[v,n]of[[0,'1700'],[1,'10 ezer'],[(5-G.alja)/(4-G.alja),'100 ezer']]){x.strokeStyle=v?'#54264a':'#7a4a70';x.lineWidth=1;x.beginPath();x.moveTo(l,Y(v));x.lineTo(w-r,Y(v));x.stroke();x.fillStyle=INK2;x.fillText(n,0,Y(v))}
  let e=-1;for(let i=0;i<N;i++){const d=gd(i);if(d.getMonth()!==e&&d.getMonth()%3===0&&d.getDate()<8){e=d.getMonth();x.fillStyle=INK2;x.textAlign='center';x.fillText((e===0?d.getFullYear()+' ':'')+HO[e],clamp(X(i),l+16,w-20),h-9)}}x.textAlign='left';
  for(const k of['infb','rsv','infa','cov']){x.strokeStyle=V[k].c;x.lineWidth=k==='cov'?3:2;x.lineJoin='round';for(const[a,z,o]of[[0,gh,1],[gh,N-1,.3]]){x.globalAlpha=o;x.beginPath();for(let i=a;i<=z;i++)x[i===a?'moveTo':'lineTo'](X(i),Y(G[k][i]));x.stroke()}x.globalAlpha=1}
  x.strokeStyle='#fff';x.lineWidth=1;x.beginPath();x.moveTo(X(gh),8);x.lineTo(X(gh),h-b);x.stroke();for(const k of VK){x.fillStyle=V[k].c;x.strokeStyle='#321029';x.lineWidth=2;x.beginPath();x.arc(X(gh),Y(G[k][gh]),5.500,0,TAU);x.fill();x.stroke()}});
const PO=D.pontos||{},kozolt=(k,i)=>{const p=PO[k];return p&&p.length?p[i-N+p.length]:null},ertek=k=>{const q=kozolt(k,gh);if(q)return sz(Math.round(q));const e=10**(G.alja+G[k][gh]*(4-G.alja)),m=10**(Math.floor(Math.log10(e))-1);return'kb. '+(e>=1e4?sz(Math.round(e/m)*m/1000)+' ezer':sz(Math.round(e/m)*m))};
{const d=gd(0),n=VK.every(k=>(PO[k]||[]).filter(Boolean).length>=N);$('gido').textContent=`${N} hét, ${d.getFullYear()}. ${HO[d.getMonth()]} ${tolig(d.getDate())}`;
 $('gpont').textContent='A számok az ONI közölt, simított értékei'+(n?'. ':', a „kb.” jelűeket a grafikonjáról olvastuk le. ')}
function gfr(){const d=gd(gh),hh=isoHet(d),hn=`${hh[0]}. ${hh[1]}. hét`;$('ghet').textContent=`${hn}, ${HO[d.getMonth()]} ${tolig(d.getDate())}`;$('ghetcs').value=gh;$('olv').innerHTML=VK.map(k=>`<div style="--c:${V[k].c}"><b>${ertek(k)}</b>${V[k].n}, példány literenként</div>`).join('');gj.ujra();cj.ujra()}
$('ghetcs').max=N-1;let gi=0;const gall=()=>{clearInterval(gi);gi=0;$('gjatsz').textContent='Lejátszás'};
$('gjatsz').onclick=()=>{if(gi)return gall();if(gh>=N-1)gh=0;$('gjatsz').textContent='Megállít';gi=setInterval(()=>{if(gh>=N-1)return gall();gh++;gfr()},130)};
$('ghetcs').oninput=e=>{gall();gh=+e.target.value;gfr()};
let gz=false;const gv=e=>{const b=gj.c.getBoundingClientRect(),l=gj.w<640?46:62;gall();gh=clamp(Math.round((e.clientX-b.left-l)/(gj.w-l-12)*(N-1)),0,N-1);gfr()};
gj.c.addEventListener('pointerdown',e=>{gz=true;gv(e)});gj.c.addEventListener('pointermove',e=>{if(gz||e.pointerType==='mouse')gv(e)});addEventListener('pointerup',()=>gz=false);addEventListener('pointercancel',()=>gz=false);
{let s='';for(let i=0;i<36;i++){const be=(i*7)%5<2;s+=`<circle ${be?'class="vil"':'opacity=".28"'} cx="${6+i%6*10}" cy="${6+(i/6|0)*10}" r="3.800" fill="${be?'#ea5f92':'#d3bfd0'}"/>`}$('pcr').innerHTML=s}

// ---- rendelő ----
document.querySelectorAll('[data-f]').forEach(e=>{const v=D.figyelo&&D.figyelo[e.dataset.f];e.textContent=v?sz(v)+' ':''});
const MX=Math.max(...D.ari,D.viszony.ertek)*1.08,U7=D.ari.length-1;$('arisz').textContent=sz(D.ari[U7]);$('arisz').dataset.sz=D.ari[U7];$('ilisz').textContent=sz(D.ili[U7]);$('ilisz').dataset.sz=D.ili[U7];$('arif').textContent=`ember fordult orvoshoz akut légúti tünetekkel ${nevelo(D.hetek[U7])} ${D.hetek[U7]}. héten, nagyjából minden ${Math.round(D.nepesseg/D.ari[U7])}. lakos`;
$('osz').innerHTML=D.ari.map((v,i)=>`<div><i style="height:${v/MX*88}%;animation-delay:${i*70}ms"><u style="height:${D.ili[i]/v*100}%"></u><b>${sz(Math.round(v/1000))}</b></i></div>`).join('')+`<div class="von" style="bottom:${D.viszony.ertek/MX*88}%;height:0;display:block"><span>${D.viszony.felirat}</span></div>`;
$('hetf').innerHTML=D.hetek.map(h=>`<span>${h}. hét</span>`).join('');
new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){$('osz').parentNode.classList.add('van');o.disconnect()}},{threshold:.2}).observe($('osz'));
document.querySelectorAll('[data-sz]').forEach(el=>{if(all)return;const c=+el.dataset.sz;new IntersectionObserver((e,o)=>{if(!e[0].isIntersecting)return;o.disconnect();const t0=performance.now();(function f(t){const p=clamp((t-t0)/1100,0,1);el.textContent=sz(Math.round(c*(1-(1-p)**3)));if(p<1)requestAnimationFrame(f)})(t0)}).observe(el)});
const pof=[];let kovp=0;jelenet('ecan',w=>w<640?2*(44+(w/2-14)*1.03+22):44+(w/4-26)*1.03+10,(x,w,h,t,dt)=>{const os=w<640?2:4,cw=w/os,ch=h/(4/os),cel=(cw-(os===2?14:26))/10,b=[];
  D.kor.forEach(([n,v],g)=>{const gx=g%os*cw,gy=(g/os|0)*ch,sza=v/1000;x.textBaseline='alphabetic';x.fillStyle=INK;x.font=`900 34px ${DISP}`;x.fillText(tz(sza),gx,gy+30);const tw=x.measureText(tz(sza)).width;x.font=`400 15px ${BODY}`;x.fillStyle=INK2;x.fillText(n,gx+tw+8,gy+29);
    for(let i=0;i<100;i++){const px=gx+(i%10+.5)*cel,py=gy+44+((i/10|0)+.5)*cel*1.02,tel=clamp(sza-i,0,1),bill=tel?Math.sin(t*3+i*2+g)*.06:0,s=cel*.42,em=c=>{x.fillStyle=c;x.beginPath();x.arc(px+bill*s*4,py-s*.52,s*.42,0,TAU);x.fill();x.beginPath();x.moveTo(px-s*.62,py+s);x.lineTo(px-s*.62,py+s*.45);x.quadraticCurveTo(px,py-s*.35,px+s*.62,py+s*.45);x.lineTo(px+s*.62,py+s);x.fill()};
      em('#4b3357');if(tel){x.save();x.beginPath();x.rect(px-s,py+s-s*2.1*tel,s*2,s*2.1);x.clip();em('#ff8f7a');x.restore();b.push([px,py-s*.4,s])}}});
  if(!all){kovp-=dt;if(kovp<0){kovp=.28+rnd()*.5;const q=b[Math.floor(rnd()*b.length)],ir=rnd()<.5?-1:1;for(let i=0;i<9;i++)pof.push({x:q[0]+ir*q[2]*.4,y:q[1],vx:ir*(20+rnd()*34),vy:(rnd()-.6)*18,e:1})}
    for(let i=pof.length-1;i>=0;i--){const p=pof[i];p.e-=dt*1.1;if(p.e<=0){pof.splice(i,1);continue}p.x+=p.vx*dt*p.e;p.y+=p.vy*dt;x.globalAlpha=p.e*.8;x.fillStyle='#ffc2b5';x.beginPath();x.arc(p.x,p.y,1+(1-p.e)*2.6,0,TAU);x.fill()}x.globalAlpha=1}});

// ---- kórházi monitor ----
const SM=Math.max(...D.sari),SH=D.sariHetek||D.hetek,SU=SH[SH.length-1];{const{cov,inf}=D.korhaz,o=D.sari[6],m=Math.max(0,o-cov-inf),r=[[cov,'#c23a6d','koronavírus'],[inf,'#2472b3','influenza'],[m,'#6b4f79','más kórokozó, vagy egyik sem igazolt']];
 $('agycim').textContent=`${Nagy(nevelo(SU))} ${SU}. hét ${o} betege`;$('agy').innerHTML=r.map(q=>`<div style="flex:${q[0]};background:${q[1]}">${q[0]}</div>`).join('');$('agyf').innerHTML=r.map(q=>`<div style="flex:${q[0]}">${q[2]}</div>`).join('')}
jelenet('kcan',w=>w<640?230:290,(x,w,h,t)=>{x.strokeStyle='#241430';x.lineWidth=1;for(let i=.5;i<w;i+=22){x.beginPath();x.moveTo(i,0);x.lineTo(i,h);x.stroke()}for(let i=.5;i<h;i+=22){x.beginPath();x.moveTo(0,i);x.lineTo(w,i);x.stroke()}
  const al=h-56,n=7,sw=w/n,mx=al-46,dob=(u,A)=>{const g=(c,s,a)=>a*Math.exp(-(((u-c)/s)**2));return g(.24,.045,.09*A+4)-g(.42,.018,.1*A+3)+Math.max(0,1-Math.abs(u-.5)/.05)*A-g(.585,.022,.17*A+4)+g(.78,.06,.15*A+6)};
  const Y=px=>{const i=clamp(Math.floor(px/sw),0,n-1);return al-dob(px/sw-i,D.sari[i]/SM*mx)};const fp=all?w:(t*w/7)%(w*1.15);
  x.lineJoin='round';x.strokeStyle='#5d3a63';x.lineWidth=2;x.beginPath();for(let p=0;p<=w;p+=1)x[p?'lineTo':'moveTo'](p,Y(p));x.stroke();
  const far=all?w:w*.62;for(let q=0;q<30;q++){const a=fp-far*(1-q/30),b=fp-far*(1-(q+1)/30);if(b<0||a>w)continue;x.strokeStyle=`rgba(255,143,122,${all?1:(q+1)/30})`;x.lineWidth=2.8;x.beginPath();for(let p=Math.max(0,a);p<=Math.min(w,b)+1;p+=1)x[p===Math.max(0,a)?'moveTo':'lineTo'](p,Y(p));x.stroke()}
  if(!all&&fp<=w){x.fillStyle='#fff';x.beginPath();x.arc(fp,Y(fp),4.500,0,TAU);x.fill()}
  x.textAlign='center';D.sari.forEach((v,i)=>{const px=(i+.5)*sw;x.fillStyle=INK;x.font=`900 ${w<640?25:34}px ${DISP}`;x.fillText(v,px,al-v/SM*mx-9);x.font=`400 ${w<640?13:14.500}px ${BODY}`;x.fillStyle=INK3;x.fillText(w<640?SH[i]+'.':SH[i]+'. hét',px,h-12)});x.textAlign='left'});

// ---- mentőhívások: egy autó tíz napi hívás ----
{const M=D.mento,kora=M?(Date.now()-hetfo(...M.hetek[M.hetek.length-1]))/6048e5:99;
 if(M&&kora<8){$('mento').hidden=false;const H=M.hetek.slice(-11),I=M.inf.slice(-11),N=H.length,u=N-1,mx=Math.ceil(Math.max(...I)/10),e=v=>sz(Math.round(v)),q=I[u]/I[u-4];let t0=null;
  $('mlead').textContent=`${Nagy(nevelo(H[u][1]))} ${H[u][1]}. héten naponta átlagosan ${e(I[u])} hívás futott be, négy héttel korábban ${e(I[u-4])}.${q>1.25?' Enyhe tünetekkel ne a mentőt, hanem a háziorvost vagy az ügyeletet hívd.':''} Koronavírus miatt ugyanekkor naponta ${e(M.cov[M.cov.length-1])} hívás jött.`;
  const auto=(x,m,f,kek)=>{const h=m*.5;x.fillStyle=f?'#f8eef4':'#a790b3';x.beginPath();x.moveTo(0,h*.84);x.lineTo(0,h*.16);x.lineTo(m*.66,h*.16);x.lineTo(m*.84,h*.42);x.lineTo(m*.98,h*.52);x.lineTo(m*.98,h*.84);x.closePath();x.fill();
   x.fillStyle=f?'#d8332f':'#7b3a52';x.fillRect(0,h*.56,m*.98,h*.13);x.fillRect(m*.25,h*.25,m*.06,h*.25);x.fillRect(m*.19,h*.345,m*.18,h*.07);x.fillStyle='#1d1225';x.beginPath();x.moveTo(m*.64,h*.25);x.lineTo(m*.79,h*.45);x.lineTo(m*.57,h*.45);x.lineTo(m*.57,h*.25);x.fill();
   for(const c of[.2,.78]){x.fillStyle='#1d1225';x.beginPath();x.arc(m*c,h*.86,h*.17,0,TAU);x.fill();x.fillStyle='#8d7a99';x.beginPath();x.arc(m*c,h*.86,h*.07,0,TAU);x.fill()}
   x.fillStyle=kek?'#63b3ff':'#2c4b78';x.fillRect(m*.42,h*.02,m*.14,h*.14);if(kek){x.globalAlpha*=.35;x.beginPath();x.arc(m*.49,h*.08,h*.34,0,TAU);x.fill();x.globalAlpha/=.35}};
  jelenet('mentocan',w=>{const m=Math.min(46,w/N*.84);return mx*m*.62+62},(x,w,h,t)=>{const sw=w/N,m=Math.min(46,sw*.84),sm=m*.62,al=h-30;if(t0===null)t0=t;
   I.forEach((v,i)=>{const db=Math.ceil(v/10-.05),l=i*sw+(sw-m)/2,f=i===u;
    for(let k=0;k<db;k++){const y=al-(k+1)*sm+sm*.12,p=all?1:clamp((t-t0-i*.05-k*.07)/.9,0,1),be=1-(1-p)**3,a=clamp(v/10-k,0,1);if(!p)continue;
     x.save();if(a<1){x.beginPath();x.rect(l-w,y-sm,w+m*a,sm*2);x.clip()}x.translate(l-(1-be)*(l+m),y);x.globalAlpha=f?1:.72;auto(x,m,f,f&&!all&&Math.sin(t*9+k*2.3)>.25);x.restore()}
    x.fillStyle=LINE;x.fillRect(l,al,m,2);const top=al-db*sm-9;x.textAlign='center';x.fillStyle=f?INK:INK2;x.font=`900 ${w<640?(f?24:17):(f?36:24)}px ${DISP}`;x.fillText(Math.round(v),l+m/2,top);x.fillStyle=INK3;x.font=`400 ${w<640?13:14.5}px ${BODY}`;x.fillText(w<640?H[i][1]+'.':H[i][1]+'. hét',l+m/2,h-8)});x.textAlign='left'})}}

// ---- kórházi járványok: minden ablak egy járvány ----
{const K=D.korjarv;if(!K)$('kj').hidden=true;else{
 const T4=[['legu','légúti','#a36fd6'],['hany','hányós-hasmenéses','#93a52e'],['bakt','kórházi baktérium','#c94a3d'],['mas','egyéb','#d3bfd0']],N5=K.ev.length;let e=N5-1;
 const db=i=>T4.map(q=>K[q[0]][i]),MX=Math.max(...K.ev.map((_,i)=>db(i).reduce((a,b)=>a+b))),fe=new Float32Array(MX),mi=new Uint8Array(MX).fill(4),kov=new Uint8Array(MX).fill(4),kes=Array.from({length:MX},()=>rnd());let t0=-9,uj=true;
 const rag=y=>[3,6,8].includes(y%10)||y%100===20||y%100===30?'ban':'ben',osz=(w)=>w<640?28:47;
 function frissul(){const d=db(e),o=K.ossz[e],r=K.apolt[e]+K.dolg[e];uj=true;for(const b of $('kjev').children)b.setAttribute('aria-pressed',+b.dataset.i===e);
  $('kjlead').textContent=`${K.ev[e]}-${rag(K.ev[e])} ${o} járvány tört ki a hazai kórházakban, átlagosan hetente ${Math.round(o/52)}. Az érintett ${sz(r)} emberből ${sz(K.dolg[e])} ott dolgozott.`;
  $('kjjel').innerHTML=T4.map((q,i)=>`<span><i class="pont" style="--c:${q[2]}"></i>${q[1]} ${d[i]}</span>`).join('')}
 $('kjev').innerHTML=K.ev.map((y,i)=>`<button data-i="${i}">${y}</button>`).join('');$('kjev').onclick=v=>{const b=v.target.closest('button');if(b){e=+b.dataset.i;frissul();aj.ujra()}};
 const aj=jelenet('ablak',w=>{const n=osz(w),c=(w-24)/n;return Math.ceil(MX/n)*c*(w<640?1.12:1)+(w<640?58:74)},(x,w,h,t,dt)=>{
  if(uj){uj=false;t0=t;let k=0;const d=db(e);mi.forEach((_,i)=>{while(k<4&&i>=d.slice(0,k+1).reduce((a,b)=>a+b,0))k++;kov[i]=k})}
  const n=osz(w),c=(w-24)/n,cy=c*(w<640?1.12:1),S=Math.ceil(MX/n),fold=h-10,teto=fold-S*cy-8,m=w<640?7:10;
  x.fillStyle='#1a0e22';x.fillRect(4,teto,w-8,fold-teto);x.fillStyle='#4a3357';x.fillRect(0,teto-5,w,5);x.fillRect(0,fold,w,3);
  const kx=w/2,ky=teto-(w<640?24:32),g=all?1:.8+.2*Math.sin(t*2.4);x.fillStyle='#4a3357';x.fillRect(kx-1,ky,2,teto-ky);x.fillStyle='#2a1636';x.strokeStyle=rgba('#f8eef4',g);x.lineWidth=1.5;x.beginPath();x.rect(kx-m*1.3,ky-m*1.3,m*2.6,m*2.6);x.fill();x.stroke();x.fillStyle=rgba('#f8eef4',g);x.font=`900 ${m*2.2}px ${DISP}`;x.textAlign='center';x.textBaseline='middle';x.fillText('H',kx,ky+m*.12);x.textAlign='left';x.textBaseline='alphabetic';
  x.fillStyle='#33203f';for(let i=0;i<S*n;i++)x.fillRect(12+i%n*c+c*.19,fold-6-((i/n|0)+1)*cy+cy*.17,c*.62,cy*.66);
  for(let i=0;i<MX;i++){const a=kov[i]<4?1:0;if(all){mi[i]=kov[i];fe[i]=a}else if(t-t0>kes[i]*.7){if(mi[i]!==kov[i]){fe[i]-=dt*5;if(fe[i]<=.06){fe[i]=0;mi[i]=kov[i]}}else fe[i]=clamp(fe[i]+(a?dt*4:-dt*4),0,1)}
   const ox=i%n,oy=i/n|0,px=12+ox*c,py=fold-6-(oy+1)*cy,ww=c*.62,hh=cy*.66;
   if(fe[i]>.02&&mi[i]<4){const v=all?1:.86+.14*Math.sin(t*(1+kes[i]*2)+kes[i]*40);x.globalAlpha=fe[i]*v;x.fillStyle=T4[mi[i]][2];x.fillRect(px+c*.19,py+cy*.17,ww,hh);x.globalAlpha=1}}
 });
 $('kjb').textContent=`${K.ev[N5-1]}-${rag(K.ev[N5-1])}`;$('kjn').innerHTML=[['cdi','C. difficile-fertőzés: makacs, néha súlyos hasmenés, jellemzően antibiotikum-kezelés után'],['mrk','fertőzés olyan baktériumtól, amin több antibiotikum sem fog'],['vaf','véráramfertőzés: a baktérium a vérbe is bejutott']].map(q=>`<div><div class="num">${sz(K[q[0]][N5-1])}</div><span>${q[1]}</span></div>`).join('');frissul()}}

// ---- fecskendő és szimuláció ----
{const m=new Date().getMonth();$('oltt').hidden=m>1&&m<9}   // az oltási tanács csak októbertől februárig látszik
const OL=D.oltas;$('oltas').hidden=$('oltnav').hidden=!OL;
{const A=D.oltoanyag||{},L=[],ma=new Date();
 for(const[k,n]of[['inf','influenza'],['cov','Covid']]){const q=A[k];if(!q||ma>new Date(+q.szezon.slice(0,4)+1,7,31))continue;const z=q.szezon+'-'+({0:'as',3:'as',5:'ös',6:'os',8:'as'}[+q.szezon.slice(-1)]||'es'),d=q.kelt?` (${q.kelt.slice(0,4)}. ${HO[+q.kelt.slice(5,7)-1]} ${+q.kelt.slice(8)}.)`:'';
  if(q.eddig)L.push([q.eddig,`ember kapott eddig ${n}oltást a ${z} szezonban, az ONI szerint${d}.`]);
  if(q.adag)L.push([q.adag,`adag ${n}-oltóanyag van a ${z} szezonra, az ONI közleménye szerint${d}. Ez nagyjából minden ${Math.round(D.nepesseg/q.adag)}. emberre elég.${q.plusz?` Szükség esetén még ${sz(q.plusz)} adag jöhet.`:''}`]);
  if(q.elozo)L.push([q.elozo.db,`ember kapott ${n}oltást a ${q.elozo.szezon}-es szezonban, az ONI szerint.`])}
 $('oltadag').hidden=!L.length;for(const[v,t]of L){const d=document.createElement('div'),b=document.createElement('div'),s=document.createElement('span');b.className='num';b.textContent=sz(v);s.textContent=t;d.append(b,s);$('oltadag').append(d)}}
const BT={inf:{n:'influenza',R:1.3,h:.5,c:'#3f97e0',e:[...(OL?[[OL.inf.p,`65+ nálunk, ${OL.inf.ev}`],...(OL.inf.csucs.ev!==OL.inf.ev?[[OL.inf.csucs.p,`65+ nálunk, ${OL.inf.csucs.ev}`]]:[]),[OL.inf.eu.p,`uniós átlag, ${OL.inf.eu.ev}`]]:[]),[75,'uniós cél']],m:'Feltevés: egy beteg átlagosan 1,3 embert fertőz meg, az oltás az esetek felében véd. Kerekített irodalmi értékek.'},kan:{n:'kanyaró',R:15,h:.97,c:'#f0413c',e:[...(OL?[[OL.kan.p,`nálunk, ${OL.kan.ev}`]]:[]),[95,'95%'],[80,'80%'],[50,'50%']],m:'Feltevés: egy beteg átlagosan 15 embert fertőz meg, a két adag oltás 97 százalékban véd. Kerekített irodalmi értékek.'}};
let bt='inf',lef=BT.inf.e[0][0];const NE=400,kusz=b=>(1-1/b.R)/b.h*100;let em=[],hul=[],nyil=[],sall='vár',kv=0;
const fj=jelenet('fcan',()=>158,(x,w,h,t)=>{const l=w*.13,r=w*.86,y=46,H=54,X=v=>l+v/100*(r-l),b=BT[bt],p=X(lef);x.strokeStyle=INK2;x.lineWidth=2.5;x.beginPath();x.moveTo(0,y+H/2);x.lineTo(l-16,y+H/2);x.stroke();x.fillStyle=INK2;x.fillRect(l-18,y+H/2-7,18,14);
  x.fillStyle='#1d1225';x.fillRect(l,y,r-l,H);if(p>l){const g=x.createLinearGradient(0,y,0,y+H);g.addColorStop(0,'#fbe3ee');g.addColorStop(.45,'#e9a9c6');g.addColorStop(1,'#b96a93');x.fillStyle=g;x.fillRect(l,y,p-l,H);x.fillStyle='rgba(255,255,255,.65)';for(let i=0;i<9;i++){const q=(i*61+7)%97/97*(p-l),f=(t*.22*(1+i%3*.3)+i*.21)%1;x.beginPath();x.arc(l+q,y+H-4-f*(H-8),1.6+i%3,0,TAU);x.fill()}}
  x.strokeStyle='#3b2348';x.lineWidth=2;for(let v=10;v<100;v+=10){x.strokeStyle=v<lef?'#5a2b45':'#8f7a92';x.beginPath();x.moveTo(X(v),y+H);x.lineTo(X(v),y+H-(v%50?12:20));x.stroke()}
  x.strokeStyle=INK;x.lineWidth=3;x.strokeRect(l,y,r-l,H);x.fillStyle='#6b4f79';x.fillRect(p,y+3,12,H-6);x.fillStyle=INK2;x.fillRect(p+12,y+H/2-5,Math.max(10,w-10-p-12),10);x.fillRect(w-11,y+4,11,H-8);x.fillRect(r-2,y-9,8,H+18);
  const k=Math.min(100,kusz(b)),kx=X(k);x.strokeStyle='#fff';x.setLineDash([5,4]);x.lineWidth=2;x.beginPath();x.moveTo(kx,y-6);x.lineTo(kx,y+H+16);x.stroke();x.setLineDash([]);x.font=`600 14.5px ${BODY}`;x.fillStyle=INK;const s=`efölött elhal: ${Math.round(k)}%`,tw=x.measureText(s).width;x.textBaseline='middle';x.fillText(s,clamp(kx-tw/2,0,w-tw),y+H+28);
  x.font=`900 36px ${DISP}`;x.fillStyle=INK;const q=tz(lef)+'%',qw=x.measureText(q).width;x.fillText(q,clamp(p-qw/2,l,w-qw),y-24)});
function ujnep(){const o=[...Array(NE).keys()];for(let i=NE-1;i>0;i--){const j=Math.random()*(i+1)|0;[o[i],o[j]]=[o[j],o[i]]}const n=Math.round(lef/100*NE);em=Array(NE).fill(null).map(()=>({o:0,v:0,s:0}));for(let i=0;i<n;i++){em[o[i]].o=1;em[o[i]].v=Math.random()<BT[bt].h?1:0}hul=[];nyil=[];sall='vár'}
const lep=(e,h,b,ny)=>{const u=[];for(const i of h){let c=Math.floor(b.R)+(Math.random()<b.R%1?1:0);while(c--){const j=Math.random()*NE|0;if(ny)ny.push([i,j,1]);if(!e[j].s&&!e[j].v){e[j].s=1;u.push(j)}}e[i].s=2}return u};
const magok=e=>{const h=[];while(h.length<4){const j=Math.random()*NE|0;if(!e[j].s&&!e[j].v){e[j].s=1;h.push(j)}if(e.every(q=>q.v||q.s))break}return h};
function atlag(){const b=BT[bt];let s=0;for(let f=0;f<150;f++){const e=Array(NE).fill(null).map(()=>({s:0,v:Math.random()<lef/100*b.h?1:0}));let h=magok(e);while(h.length)h=lep(e,h,b);s+=e.filter(q=>q.s).length}return Math.round(s/150)}
const sj=jelenet('scan',w=>w<640?w*.92:w*.6,(x,w,h,t,dt)=>{const os=w<640?20:25,so=Math.ceil(NE/os),cx=(w-20)/os,cy=(h-20)/so,r=Math.min(cx,cy)*.3,P=i=>[10+(i%os+.5)*cx,10+((i/os|0)+.5)*cy],c=BT[bt].c;
  if(sall==='fut'){kv-=all?1:dt;if(kv<=0){kv=.62;nyil=nyil.filter(n=>n[2]>.5);hul=lep(em,hul,BT[bt],nyil);if(nyil.length>260)nyil=nyil.slice(-260);if(!hul.length)vege();sj.kell=true}}
  for(const n of nyil){n[2]-=dt*1.8;if(n[2]<=0)continue;const[a,b]=P(n[0]),[d,e]=P(n[1]);x.strokeStyle=rgba(c,n[2]*.5);x.lineWidth=1.2;x.beginPath();x.moveTo(a,b);x.quadraticCurveTo((a+d)/2,(b+e)/2-26,d,e);x.stroke()}
  em.forEach((e,i)=>{const[a,b]=P(i);if(e.s===1){const f=.5+.5*Math.sin(t*9+i);x.fillStyle=rgba(c,.35);x.beginPath();x.arc(a,b,r*(1.7+f*.5),0,TAU);x.fill()}x.beginPath();x.arc(a,b,r,0,TAU);x.fillStyle=e.s===1?'#fff':e.s===2?c:e.o?'#e9a9c6':'#5a4266';x.fill()})});
function vege(){sall='kész';const n=em.filter(e=>e.s).length,o=em.filter(e=>e.s&&e.o).length;$('simki').innerHTML=`Ebben a futásban a 400 emberből <b>${n}</b> kapta el${o?`, közülük ${o} oltott volt, akinél nem hatott az oltás`:''}. 150 futás átlaga: <b>${atlag()}</b> fő.`;$('indit').textContent='Még egyszer'}
$('indit').onclick=()=>{ujnep();hul=magok(em);sall='fut';kv=.5;$('simki').textContent='Négy beteg érkezik…';sj.kell=true;if(all){while(hul.length)hul=lep(em,hul,BT[bt]);vege()}};
function oltfr(){const b=BT[bt];$('lefed').value=lef;$('elore').innerHTML=b.e.map(([v,n])=>`<button data-v="${v}" aria-pressed="${Math.abs(v-lef)<.05}">${/%/.test(n)?n:`${n}: ${tz(v)}%`}</button>`).join('');$('simmag').textContent=b.m+' Rózsaszín: oltott, lila: oltatlan, színes: átesett rajta.';for(const q of $('bet').children)q.setAttribute('aria-pressed',q.dataset.b===bt);ujnep();$('indit').textContent='Indíts járványt';$('simki').textContent=`400 ember, ${tz(lef)}% oltva. ${lef>=kusz(b)?'Ennyi oltásnál a járvány várhatóan elhal.':'Ennyi oltásnál a járvány még terjedni tud.'}`;fj.ujra();sj.ujra()}
$('bet').onclick=e=>{const b=e.target.dataset.b;if(b){bt=b;lef=BT[b].e[0][0];oltfr()}};$('elore').onclick=e=>{const v=e.target.dataset.v;if(v){lef=+v;oltfr()}};$('lefed').oninput=e=>{const b=$('fcan').clientWidth;lef=+e.target.value;oltfr()};
{const f=$('lefed'),hu=e=>{const b=f.getBoundingClientRect(),l=.13,r=.86;lef=Math.round(clamp(((e.clientX-b.left)/b.width-l)/(r-l),0,1)*100);oltfr()};let g=false;f.addEventListener('pointerdown',e=>{e.preventDefault();f.focus();g=true;f.setPointerCapture(e.pointerId);hu(e)});f.addEventListener('pointermove',e=>{if(g)hu(e)});for(const v of['pointerup','pointercancel'])f.addEventListener(v,()=>g=false);f.style.touchAction='pan-y'}

for(const[u,n,l]of D.forrasok){const li=document.createElement('li'),a=document.createElement('a');a.href=u;a.textContent=n;li.append(a,': '+l);$('forr').append(li)}
// ---- látogatásszámláló: süti nélkül, csak az éles címen, és csak ha a beallitas.js-ben van kód ----
{const k=(window.BEALLITAS||{}).goatcounter,el=/(^|\.)mifertozlema\.hu$/.test(location.hostname);$('adatv').textContent=k?'Az oldal nem használ sütit. A látogatások számát a GoatCounter méri, személyes azonosító nélkül. ':'Az oldal nem használ sütit. ';{const b=window.BEALLITAS||{};if((b.kezelo||{}).nev&&b.kezelo.email)$('adatv').insertAdjacentHTML('beforeend','<a href="adatkezeles.html">Adatkezelési tájékoztató</a>')}
 if(k&&el&&!navigator.webdriver){let r='';try{r=document.referrer?new URL(document.referrer).origin:''}catch(e){}new Image().src=`https://${encodeURIComponent(k)}.goatcounter.com/count?p=${encodeURIComponent(location.pathname)}&t=${encodeURIComponent(document.title)}&r=${encodeURIComponent(r)}&s=${screen.width}&rnd=${Math.random().toString(36).slice(2,8)}`}}
frissit();gfr();oltfr();requestAnimationFrame(kor);
// ha közben új változat került ki, a tárolt vagy nyitva hagyott régi oldal újratölti magát; kitöltés közben nem
{const en=document.querySelector('meta[name=valtozat]')?.content;let mikor=0;
 const nez=async()=>{if(!en||document.hidden||Date.now()-mikor<12e4)return;mikor=Date.now();try{const r=await fetch('valtozat.txt',{cache:'no-store'}),v=(await r.text()).trim();if(r.ok&&/^[0-9a-f]{12}$/.test(v)&&v!==en&&!document.querySelector('#te [aria-pressed=true]'))location.reload()}catch(e){}};
 if(performance.getEntriesByType('navigation')[0]?.type!=='reload')nez();else mikor=Date.now();document.addEventListener('visibilitychange',nez);addEventListener('pageshow',e=>{if(e.persisted)nez()})}
document.fonts&&document.fonts.ready.then(()=>{alap=null;jel.forEach(j=>j.kell=true)});
}
