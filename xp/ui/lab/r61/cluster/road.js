/* 길 그래픽. 바닥 좌표를 화면으로 옮겨 SVG 로 그림. 선 굵기와 꺾임은 화면 기준 */
const Y='#FFD400',R='#E5322D',r1=v=>Math.round(v*10)/10,mix=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export const zd=d=>-3.6-13.8*(1-Math.exp(-Math.max(0,d)/135));
/* 꺾인 선을 굵기 있는 면으로. 점 [x,y,굵기] */
function band(p){const n=p.length,A=[],B=[];for(let i=0;i<n;i++){const [x,y,w]=p[i];const un=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [-(b[1]-a[1])/l,(b[0]-a[0])/l]};let nx,ny,k=1;if(i===0)[nx,ny]=un(p[0],p[1]);else if(i===n-1)[nx,ny]=un(p[n-2],p[n-1]);else{const a=un(p[i-1],p[i]),b=un(p[i],p[i+1]);nx=a[0]+b[0];ny=a[1]+b[1];const l=Math.hypot(nx,ny)||1;nx/=l;ny/=l;k=1/Math.max(.4,nx*a[0]+ny*a[1])}A.push([x+nx*w/2*k,y+ny*w/2*k]);B.unshift([x-nx*w/2*k,y-ny*w/2*k])}return [...A,...B]}
const pl=(p,c)=>'M'+p.map(q=>r1(q[0])+' '+r1(q[1])).join('L')+(c?'Z':'');
/* 모서리를 살짝 굴린 선 */
function rd(p,r,c=0){let d='';const n=p.length;p.forEach((b,i)=>{if(!c&&(i===0||i===n-1)){d+=(i?'L':'M')+r1(b[0])+' '+r1(b[1]);return}const a=p[(i-1+n)%n],e=p[(i+1)%n],l=Math.hypot(a[0]-b[0],a[1]-b[1])||1,m=Math.hypot(e[0]-b[0],e[1]-b[1])||1,q=Math.min(r,l/2,m/2);const s=[b[0]+(a[0]-b[0])/l*q,b[1]+(a[1]-b[1])/l*q],t=[b[0]+(e[0]-b[0])/m*q,b[1]+(e[1]-b[1])/m*q];d+=(i?'L':'M')+r1(s[0])+' '+r1(s[1])+`Q${r1(b[0])} ${r1(b[1])} ${r1(t[0])} ${r1(t[1])}`});return d+(c?'Z':'')}
const CX=.8,CZ=2.1,ZP=-7.4,LW=1.8,ED='#A3AAB1';
export function road(k,s,o,proj){
 const P=(x,z,y=0)=>proj(x,y,z),Yz=z=>P(0,z)[1],pw=(m,z)=>P(m/2,z)[0]-P(-m/2,z)[0];
 const z0=9,zf=-40,ev=s.ev&&s.ev[0],ze=ev?zd(ev[0]):0,tn=k==='drive',fk=k==='fork',pk=k==='park';
 /* r46 B 안 : 차로 셋(지금 차로 가운데). RW = 바깥 차로 끝 */
 const LN=!!(o&&o.lanes&&s.lanes&&(tn||fk)),LO=3.2,RW=LN?LW+LO:LW,LX=LW+LO/2;
 const a0=P(RW,z0),a1=P(RW,zf),xR=y=>a0[0]+(a1[0]-a0[0])*(y-a0[1])/(a1[1]-a0[1]),xL=y=>800-xR(y);
 const b=1.75,yC=ev?Yz(ze):0,yA=ev?Yz(ze+b):0,yB=ev?Yz(ze-b):0;
 /* 먼 길이 사라지는 자리 */
 const YT=(o&&o.yT)||60,yTop=tn?Math.max(P(RW,ze-b-CZ)[1]-34,YT):fk?Yz(ze-5.5)-12:k==='near'?yC-82:k==='block'?Math.max(yC-70,o&&o.yT||0):pk?Math.max(Yz(-12.5),o&&o.yT||0):YT,yIn=tn?P(RW,ze-b-CZ)[1]+1:fk?Yz(ze-2.6):k==='near'?yC-8:k==='block'?yC-6:pk?Yz(-7.2):((o&&o.yI)||150);
 const yb=(window.__HE||400)+4,yb1=(window.__HE||400)+4;
 const G=(id,y1,y2,st)=>`<linearGradient id="${id}" x1="0" x2="0" y1="${r1(y1)}" y2="${r1(y2)}" gradientUnits="userSpaceOnUse">${st.map(([o,c,q])=>`<stop offset="${r1(o*1000)/1000}" stop-color="${c}"${q===undefined?'':` stop-opacity="${q}"`}/>`).join('')}</linearGradient>`;
 const H=(id,x1,x2,st)=>G(id,0,0,st).replace('x1="0" x2="0"',`x1="${r1(x1)}" x2="${r1(x2)}"`);
 const at=y=>cl((y-yTop)/(yb-yTop));
 let d=G('fl',yTop,yb,[[0,'#2A2E33',0],[at(yIn),'#24282C',1],[at(yb1),'#2A2E33',1],[1,'#2A2E33',1]])+G('ed',yTop,yb,[[0,ED,0],[at(yIn),ED,LN?.3:.62],[at(yb1),ED,LN?.45:.95],[1,ED,LN?.45:.95]])+G('ln',yTop,yb,[[0,ED,0],[at(yIn),ED,.62],[at(yb1),ED,.95],[1,ED,.95]]),h='';
 const main=[[xL(yb),yb],[xL(yTop),yTop],[xR(yTop),yTop],[xR(yb),yb]];
 h+=`<path d="${pl(main,1)}" fill="url(#fl)"/>`;
 const EW=1.7,edge=(p,g='ed',r=5)=>`<path d="${rd(p,r)}" fill="none" stroke="url(#${g})" stroke-width="${EW}" stroke-linejoin="round"/>`;
 h+=edge([[xL(yb),yb],[xL(yTop),yTop]]);
 let c=0,xE=0,ram=null;
 const bz=(a,m,b)=>{const r=[];for(let i=0;i<=18;i++){const t=i/18,u=1-t;r.push([u*u*a[0]+2*u*t*m[0]+t*t*b[0],u*u*a[1]+2*u*t*m[1]+t*t*b[1]])}return r};
 if(tn){xE=Math.min(LN?660:585,xR(yB)+mix(150,130,cl((ev[0]-50)/400)));
  const n1=P(RW,ze+b+CZ),n2=P(RW+CX,ze+b),f1=P(RW+CX,ze-b),f2=P(RW,ze-b-CZ);
  d+=H('mx',n2[0],xE,[[0,'#fff',1],[.2,'#fff',.92],[1,'#fff',0]])+`<mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="800" height="410"><rect width="800" height="${r1(yA+1)}" fill="url(#mx)"/><rect y="${r1(yA-8)}" width="${r1(n2[0])}" height="430" fill="#fff"/><rect y="${r1(yA+1)}" width="800" height="430" fill="#fff"/></mask>`;
  h=`<path d="${pl([[xL(yb),yb],[xL(yTop),yTop],[xR(yTop),yTop],f2,f1,[xE,yB],[xE,yA],n2,n1,[xR(yb),yb]],1)}" fill="url(#fl)" mask="url(#m)"/>`+edge([[xL(yb),yb],[xL(yTop),yTop]]);
  h+=`<g mask="url(#m)">${edge([[xR(yb),yb],n1,n2,[xE,yA]],'ed',1.5)}${edge([[xE,yB],f1,f2,[xR(yTop),yTop]],'ed',1.5)}</g>`}
 else if(fk){const a=ze+1.6,q=(x,z)=>P(x,z),L=24,o1=q(RW,a+2.2),o2=q(RW+14.85,a-L),oM=q(RW+8.05,a-12),g1=q(RW+10.9,a-L),g2=q(RW,a-4.6);
  d+=H('mx',o1[0]+20,Math.min(oM[0],LN?660:590),[[0,'#fff',1],[.15,'#fff',.95],[.62,'#fff',0],[1,'#fff',0]])+`<mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="800" height="${(window.__HE||400)}"><rect width="800" height="${(window.__HE||400)}" fill="url(#mx)"/></mask>`;
  d+=G('f2',Math.min(o2[1],yTop),yb,[[0,'#24282C',1],[1,'#2A2E33',1]]);
  h+=`<g mask="url(#m)"><path d="${pl([[o1[0]-2,o1[1]],o2,g1,[g2[0]-2,g2[1]]],1)}" fill="url(#f2)"/>${edge([[xR(yb),yb],o1,o2],'ed2',3)}${edge([g1,g2],'ed2')}</g>`+edge([g2,[xR(yTop),yTop]]);d+=G('ed2',0,400,[[0,ED,.8],[1,ED,.95]])}
 else h+=edge([[xR(yb),yb],[xR(yTop),yTop]]);
 /* 상자 홈 가로선 */
 {const off=pk?12:(o.roll||0)%25;let py=1e3;for(let m=-75-off;m<700;m+=25){const z=m<0?-3.6-m*.12:zd(m),y=Yz(z);if(z>8.6||y<yTop)continue;if(pk&&z<ZP+.7)continue;if(LN&&z<-3)continue;const gap=py-y;py=y;if(tn&&z<ze+b+CZ*.75)continue;if((fk&&z<ze+1.2)||((k==='near'||k==='block')&&(z<ze+.7)))continue;const al=cl((gap-3.5)/9)*.62*cl((y-yIn+26)/26);if(al<.04)continue;h+=`<path d="${rd(notch(P,z),2)}" fill="none" stroke="#868D94" stroke-width="1.1" opacity="${r1(al*10)/10||.1}"/>`}}
 /* r46 B 안 : 차선 점선 · 노면 화살 · 트럭 옆 바깥 차로는 아래로 갈수록 어둡게 */
 if(LN){const zE=tn?ze+b+CZ:ze+1.6+2.2,lx=y=>{const A=P(-LW,z0),B=P(-LW,zf);return A[0]+(B[0]-A[0])*(y-A[1])/(B[1]-A[1])};
  for(const x of [-LW,LW])for(let z=z0-.4;z>zE+.4;z-=3.2){const z2=Math.max(z-1.8,zE+.4),A=P(x,z),B=P(x,z2);if(B[1]<yTop)continue;h+=`<path d="M${r1(A[0])} ${r1(A[1])}L${r1(B[0])} ${r1(B[1])}" stroke="url(#ln)" stroke-width="${EW}"/>`}
  const zA=Math.max(zE+4.6,-9.2),AR={'직진':[[-.2,0],[.2,0],[.2,2.5],[.62,2.5],[0,4],[-.62,2.5],[-.2,2.5]],'우회전':[[-.2,0],[.2,0],[.2,2.3],[.7,2.3],[.7,1.9],[1.45,2.5],[.7,3.1],[.7,2.7],[-.2,2.7]],'오른쪽 비스듬히':[[-.2,0],[.2,0],[.2,1.43],[.92,2.4],[1.18,2.2],[1.25,3.2],[.32,2.83],[.58,2.63],[-.2,1.56]]};
  /* 가야 할 차로는 노란 선이 화살 노릇. 나머지 차로만 노면 화살(꺼진 색) */
  s.lanes.a.forEach((n,i)=>{if(s.lanes.t.includes(i))return;const X=(i-s.lanes.me)*LX,pts=(AR[n]||AR['직진']).map(([u,w])=>P(X+u*1.15,zA-w*1.15));h+=`<path d="${pl(pts,1)}" fill="#5E646A" opacity=".8"/>`});
  const yF=Yz(1.2),ov=(a)=>`<path d="${pl(a,1)}" fill="url(#fo)"/>`;d+=G('fo',yF,(window.__HE||400)-16,[[0,'#000',0],[1,'#000',1]]);
  h+=ov([[-2,yF],[lx(yF)-2.5,yF],[lx((window.__HE||400)+4)-2.5,(window.__HE||400)+4],[-2,(window.__HE||400)+4]])+ov([[802,yF],[800-lx(yF)+2.5,yF],[800-lx((window.__HE||400)+4)+2.5,(window.__HE||400)+4],[802,(window.__HE||400)+4]])}
 /* 할 일까지 노란 선 하나 */
 if(ev){const col=s.red?R:Y,zs=-2.4,w=z=>pw(.22,z);
  const g=.11,gz=.185,xw=x=>{const a=P(0,ze)[0],m=P(1,ze)[0]-a;return (x-a)/m};
  if(LN){/* 지금 차로에서 가야 할 차로로 옮긴 뒤 꺾음 */
   const X=(s.lanes.t[0]-s.lanes.me)*LX,ss=t=>t*t*(3-2*t),C=[];let x1,z1,gx0,gx1;
   for(let z=zs;z>=-9.6;z-=.2)C.push([X*ss(cl((-2.6-z)/7)),z]);
   if(tn){const oz=1.4,ox=.9,xe=xw(Math.min(xE-26,xR(yC)+90));for(let z=-9.8;z>ze+oz+.2;z-=.4)C.push([X,z]);for(let i=0;i<=12;i++){const t=i/12,u=1-t;C.push([u*u*X+2*u*t*X+t*t*(X+ox),u*u*(ze+oz)+2*u*t*ze+t*t*ze])}C.push([xe,ze]);gx0=P(X+ox,ze)[0];gx1=P(xe,ze)[0]}
   else{const a=ze+1.6,bz=a+1.4,ex=RW+2.3,ez=a-5.6,l=Math.hypot(ex-X,ez-bz),dx=(ex-X)/l,dz=(ez-bz)/l,k2=1.6;for(let z=-9.8;z>bz+k2+.2;z-=.4)C.push([X,z]);for(let i=0;i<=10;i++){const t=i/10,u=1-t;C.push([u*u*X+2*u*t*X+t*t*(X+dx*k2),u*u*(bz+k2)+2*u*t*bz+t*t*(bz+dz*k2)])}C.push([ex,ez]);gx0=P(X,bz)[0];gx1=P(ex,ez)[0]}
   const D=C.filter((q,i)=>!i||Math.hypot(q[0]-C[i-1][0],q[1]-C[i-1][1])>.02),Lf=[],Rt=[];
   D.forEach((q,i)=>{const a=D[Math.max(0,i-1)],c=D[Math.min(D.length-1,i+1)],l=Math.hypot(c[0]-a[0],c[1]-a[1])||1,nx=-(c[1]-a[1])/l,nz=(c[0]-a[0])/l;Lf.push(P(q[0]+nx*g,q[1]+nz*g));Rt.unshift(P(q[0]-nx*g,q[1]-nz*g))});
   d+=H('yl',gx0,gx1,[[0,col,1],[tn?.35:.5,col,1],[1,col,0]]);h+=`<path d="${pl([...Lf,...Rt],1)}" fill="url(#yl)"/>`}
  else if(tn){const xe=xw(Math.min(xE-26,xR(yC)+90)),ox=.72,oz=1.3,rx=2*ox-2.36*g,rz=2*oz-2.36*gz,zo=ze-gz,zi=ze+gz,z1=Math.max(zs,zi+rz+.1);
   const out=[[-g,z1],[-g,zo+oz],[-g+ox,zo],[xe,zo]],inn=[[xe,zi],...bz([g+rx,zi],[g,zi],[g,zi+rz]),[g,z1]];
   d+=H('yl',P(1,ze)[0],P(xe,ze)[0],[[0,col,1],[.35,col,1],[1,col,0]]);h+=`<path d="${pl([...out,...inn].map(q=>P(...q)),1)}" fill="url(#yl)"/>`}
  else if(fk){const a=ze+1.6,ex=LW+2.3,ez=a-5.6,bx=0,bzz=a+1.4,l=Math.hypot(ex,ez-bzz),dx=ex/l,dz=(ez-bzz)/l,n=[-dz,dx],G2=.13;
   /* 바깥(왼쪽) = 각, 안쪽(오른쪽) = 곡선 */
   const lf=[ex-n[0]*G2,ez-n[1]*G2],rg=[ex+n[0]*G2,ez+n[1]*G2];
   const hit=(x,p)=>{const t=(x-p[0])/dx;return [x,p[1]+dz*t]};const oc=hit(-g,lf),ic=hit(g,rg),e=1.15,k2=2.2;
   const inn=bz([ic[0]+dx*k2,ic[1]+dz*k2],ic,[g,ic[1]+k2]);
   d+=H('yl',P(0,bzz)[0],P(ex,ez)[0],[[0,col,1],[.5,col,1],[1,col,0]]);h+=`<path d="${pl([[-g,zs],[-g,oc[1]+e],[oc[0]+dx*e,oc[1]+dz*e],lf,rg,...inn,[g,zs]].map(q=>P(...q)),1)}" fill="url(#yl)"/>`}
  else{const N=notch(P,ze),yn=N[2][1];h+=`<path d="${pl(band([[400,Yz(zs),w(zs)],[400,yn,w(ze)]]),1)}" fill="${col}"/><path d="${rd(N,3)}" fill="none" stroke="${s.red?R:'#F4F6F7'}" stroke-width="3" stroke-linejoin="round"/>`}}
 if(k==='block'){const H0=2.3,X=LW+.1;h+=`<path d="${pl([P(-X,ze),P(-X,ze,H0),P(X,ze,H0),P(X,ze)])}" fill="none" stroke="${R}" stroke-width="4" stroke-linejoin="round"/>`}
 /* 출발 전 : 갈 길 한 줄이 앞으로 곧게, 멀수록 흐려짐 */
 if(k==='idle'){const zs=-2.4,zt=-16.2,w=z=>pw(.22,z),y0=Yz(zs),y1=Yz(zt);d+=G('yl',y1,y0,[[0,Y,0],[.55,Y,.9],[1,Y,1]]);h+=`<path d="${pl(band([[400,y0,w(zs)],[400,y1,w(zt)]]),1)}" fill="url(#yl)"/>`}
 /* 정차 : 노란 줄 없이 정지선 앞에 섬 */
 if(pk)h+=`<path d="${rd(notch(P,ZP),3)}" fill="none" stroke="#F4F6F7" stroke-width="3" stroke-linejoin="round"/>`;
 return `<defs>${d}</defs><g opacity="${o.vis===undefined?1:r1(o.vis*100)/100}">${h}</g>`}
const notch=(P,z)=>[[-LW,z],[-.62,z],[-.34,z+.46],[.34,z+.46],[.62,z],[LW,z]].map(q=>P(...q));
