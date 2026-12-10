/* r50 클러스터 다섯 영역 : ① 위 상태 · ② 왼쪽 에너지 · ③ 가운데 주행 · ④ 오른쪽 주행 데이터 · ⑤ 아래 기능
   전기 탑차라 연료 → 구동 배터리 하나로, 엔진 온도 → 배터리 온도, 연비 → 전비(km/kWh) */
import {tt,sig,WARN,LAMP,TC} from './tt.js';import {fn,FN} from './fn.js';import {zd} from './road.js';
export const W='#F4F6F7',G='#868D94',L2='#C9CED2',OFF='#50565C',DIM='#2A2D30',R='#E5322D';
const r1=v=>Math.round(v*100)/100;
export const ic=(n,x,y,z,f)=>`<path d="${NEXT50[n]}" transform="translate(${r1(x)} ${r1(y)}) scale(${r1(z/48*1000)/1000})" fill="${f}" fill-rule="evenodd"/>`;
export const T=(x,y,z,t,f,a='start',w=400,ls=-.02)=>`<text x="${r1(x)}" y="${r1(y)}" font-size="${z}" fill="${f}" text-anchor="${a}" font-weight="${w}" letter-spacing="${r1(z*ls)}">${t}</text>`;
/* 값 + 단위 한 덩어리. u = [[글, 단위?], …] 글은 흰 큰 글, 단위는 회색 작은 글 */
export const VU=(x,y,z,parts,a='start',f=W,w=500)=>`<text x="${r1(x)}" y="${r1(y)}" text-anchor="${a}" font-weight="${w}" fill="${f}" letter-spacing="${r1(-z*.03)}">`+parts.map(([t,u],i)=>`<tspan font-size="${z}"${i?' dx="'+r1(z*.12)+'"':''}>${t}</tspan>`+(u?`<tspan font-size="${r1(Math.max(13,z*.46))}" fill="${G}" font-weight="400" dx="${r1(z*.1)}" letter-spacing="0">${u}</tspan>`:'')).join('')+`</text>`;
/* 숫자 폭(Wanted Sans 500, 84 기준 실측 근사) */
export const nw=(n,z=84)=>[...String(n)].reduce((a,c)=>a+(c==='1'?30:c==='.'||c===','?20:47),0)*z/84;
export const num=(x,y,n,z=84,a='start',f=W)=>`<text x="${r1(x)}" y="${r1(y)}" font-size="${z}" font-weight="500" fill="${f}" text-anchor="${a}" letter-spacing="${r1(-z*.043)}">${n}</text>`;

/* 차 상태(장면마다 같은 값, 예시) */
export const CAR0={bat:78,rng:312,tmp:32,odo:'12,480',avg:'5.8',time:['1','24']};
export const CAR={...CAR0};
/* 주행 시간 : 1시간이 안 되면 분만 */
const TM=()=>+CAR.time[0]?[[CAR.time[0],'시간'],[CAR.time[1],'분']]:[[CAR.time[1],'분']];
/* 장면 다섯. k = 길 그림 종류(road.js), ev = 회전까지 m */
const LANES={a:['직진','직진','우회전'],t:[2],me:1};
export const SC={
 all:{t:'모든 표시 켜 보기',k:'idle',spd:82,lim:100,g:'D',sig:'H',beam:['hb','lb'],auto:1,warn:['belt','tire','door'],cc:90,lka:1,ps:1,ah:1,mode:'에코',lead:42,nav:{ic:'오른쪽 비스듬히',n:'1.2',u:'km',lab:'중동IC'},eff:'6.1'},
 cruise:{t:'고속 주행',k:'idle',spd:82,lim:100,g:'D',beam:['lb'],auto:1,warn:['tire'],cc:90,lka:1,mode:'에코',lead:42,nav:{ic:'오른쪽 비스듬히',n:'1.2',u:'km',lab:'중동IC'},eff:'6.1'},
 turn:{t:'회전 앞 · 차로 바꾸기',k:'drive',ev:[[500]],evd:150,spd:46,lim:50,g:'D',sig:'R',beam:['lb'],auto:1,lka:1,mode:'에코',lead:12,lanes:LANES,nav:{ic:'우회전',n:'500',u:'m',lab:'길주로'},eff:'7.4'},
 hold:{t:'신호 대기 · 오토홀드',k:'idle',still:1,spd:0,g:'D',beam:['lb'],auto:1,lka:1,ah:1,mode:'에코',lead:9,nav:{ic:'도착',n:'1.2',u:'km',lab:'104동'},eff:null},
 stop:{t:'배송지 정차',k:'park',still:1,spd:0,g:'P',sig:'H',auto:1,warn:['belt','door'],ps:1,mode:'에코',nav:{ic:'도착',n:'',u:'',lab:'104동 도착'},eff:null}};
export const KEYS=['all','cruise','turn','hold','stop'];

/* ───────── r52 플로우 : 1회전 하루 (01 유저플로우 K0~K7 · 02 「세 기기 같은 이야기」 값) ─────────
   상동 3구역 1회전 · 정차 12곳 · 첫 정차 상동호수공원 북측 104동 앞 · 탑차 높이 2.6 m
   두 번째 정차 중동 그린타운(지하 입구 2.3 m → 정문 밖). 시각 · 배터리 · 거리는 예시 */
const L2LANE={a:['직진','우회전'],t:[1],me:0};
export const FLOW={
 k0:{id:'K0',t:'대기',at:'8:48',k:'park',still:1,spd:0,g:'P',beam:['lb'],auto:1,warn:['belt'],mode:'에코',
  nav:{ic:'도착',seq:[['n','4.2'],['u','km'],['l','104동 앞'],['g','9:02 도착']]},eff:null,
  car:{bat:92,rng:368,tmp:24,odo:'12,462',avg:'6.0',time:['0','0']}},
 k1:{id:'K1',t:'주행',at:'8:51',k:'idle',spd:38,lim:50,g:'D',beam:['lb'],auto:1,lka:1,mode:'에코',lead:24,
  nav:{ic:'도착',seq:[['n','3.9'],['u','km'],['l','104동 앞'],['g','9:02 도착']]},eff:'6.8',
  car:{bat:92,rng:366,tmp:25,odo:'12,463',avg:'6.0',time:['0','3']}},
 k1h:{id:'K1',t:'신호 대기',at:'8:55',k:'idle',still:1,spd:0,g:'D',beam:['lb'],auto:1,lka:1,ah:1,mode:'에코',lead:9,
  nav:{ic:'도착',seq:[['n','2.4'],['u','km'],['l','104동 앞'],['g','9:02 도착']]},eff:null,
  car:{bat:91,rng:364,tmp:25,odo:'12,464',avg:'6.0',time:['0','7']}},
 k2:{id:'K2',t:'갈림길',at:'8:58',k:'drive',ev:[[300]],evd:150,spd:23,lim:30,g:'D',sig:'R',beam:['lb'],auto:1,lka:1,mode:'에코',lead:12,lanes:L2LANE,
  nav:{seq:[['n','300'],['u','m'],['l','상동로']]},eff:'7.4',
  car:{bat:91,rng:362,tmp:26,odo:'12,466',avg:'6.1',time:['0','10']}},
 k3:{id:'K3',t:'단지 접근',at:'9:00',k:'idle',spd:18,lim:30,g:'D',beam:['lb'],auto:1,lka:1,mode:'에코',
  nav:{ic:'도착',seq:[['w','104동 앞'],['n','540'],['u','m'],['g','약 2분']]},eff:'8.2',
  car:{bat:90,rng:360,tmp:26,odo:'12,466',avg:'6.1',time:['0','12']}},
 k4:{id:'K4',t:'정차',at:'9:02',k:'park',still:1,spd:0,g:'P',sig:'H',beam:['lb'],auto:1,warn:['belt','door'],ps:1,mode:'에코',
  nav:null,eff:null,
  car:{bat:90,rng:360,tmp:26,odo:'12,467',avg:'6.1',time:['0','14']}},
 k6:{id:'K6',t:'연결 끊김',at:'9:59',k:'idle',spd:34,lim:50,g:'D',beam:['lb'],auto:1,lka:1,mode:'에코',lead:30,off:1,
  nav:{ic:'도착',seq:[['n','1.6'],['u','km'],['l','그린타운 정문 밖'],['g','10:05 도착']]},eff:'6.6',
  car:{bat:89,rng:356,tmp:25,odo:'12,468',avg:'6.1',time:['0','17']}},
 k5:{id:'K5',t:'진입 불가',at:'10:03',k:'block',ev:[[28]],spd:14,lim:30,g:'D',beam:['lb'],auto:1,lka:1,mode:'에코',
  nav:{sign:'2.3',seq:[['r','2.3'],['ru','m']]},eff:'8.6',
  car:{bat:88,rng:354,tmp:26,odo:'12,470',avg:'6.1',time:['0','21']}},
 k7:{id:'K7',t:'복귀 주행',at:'11:42',k:'idle',spd:46,lim:60,g:'D',beam:['lb'],auto:1,lka:1,cc:60,mode:'에코',lead:36,
  /* r61 : 센터 T6(11:40 · 캠프까지 5.2 km, OSM 길 실측)과 맞춰 6.8 → 4.6 km · 11:58 → 11:55 */
  nav:{ic:'홈',seq:[['n','4.6'],['u','km'],['g','11:55 도착']]},eff:'6.3',
  car:{bat:71,rng:284,tmp:29,odo:'12,503',avg:'5.9',time:['1','24']}}};
export const FKEYS=Object.keys(FLOW);
/* r53 : 배터리가 낮을 때(예시) — 게이지 표현 비교용 */
FLOW.low={...FLOW.k1,id:'K1',t:'배터리 낮음',at:'예시',eff:'3.2',car:{bat:18,rng:64,tmp:27,odo:'12,498',avg:'5.9',time:['1','12']}};
Object.assign(SC,FLOW);
/* r61 예외 장면(예시 값) — 에너지 : 남은 길보다 주행 가능 거리가 짧아 가는 길의 충전소에 들름 · 충전 중
   18 % × 71.2 kWh × 5.0 km/kWh ≈ 64 km < 남은 길 72 km. 충전 17 → 40 % = 16.4 kWh ÷ 약 96 kW ≈ 10분(14:16 → 14:26) */
SC.e1={id:'E1',t:'배터리 부족 · 충전소로',at:'14:12',k:'idle',spd:42,lim:50,g:'D',beam:['lb'],auto:1,lka:1,mode:'에코',short:1,
 nav:{ic:'충전',seq:[['n','0.6'],['u','km'],['l','상동 급속 충전소'],['g','14:14 도착']]},eff:'5.4',
 car:{bat:18,rng:64,tmp:27,odo:'12,548',avg:'5.0',time:['5','24']}};
SC.e2={id:'E2',t:'충전 중',at:'14:21',k:'park',still:1,spd:0,g:'P',beam:[],auto:0,warn:['belt'],mode:'에코',
 chg:{min:5,to:40,end:'14:26',kw:96,kwh:'8.0'},nav:null,eff:null,car:{bat:28,rng:100,tmp:31,odo:'12,549',avg:'5.0',time:['5','26']}};
/* 브레이크 계통 이상(달리는 중) · 회생제동 단계를 바꾼 순간(2초) */
SC.brk={...FLOW.k1,id:'—',t:'브레이크 계통 이상',warn:['brake']};
SC.rg={...FLOW.k1,id:'—',t:'회생제동 바꿈',rg:3,rgPop:1};

/* 앞차 : 무채색 덩어리 뒷모습 + 거리. 길 그림(SVG) 층에 그려 탑차보다 뒤에 놓임 */
export function lead(proj,s,lab=1){if(!s.lead||!OPT.lead)return '';const z=zd(s.lead)-1.4,[cx,by]=proj(0,0,z),w=proj(.92,0,z)[0]-proj(-.92,0,z)[0],u=v=>r1(v*w),X=v=>r1(cx+v*w),Y=v=>r1(by-v*w);
 let h=`<path d="M${X(-.5)} ${Y(0)}V${Y(.4)}L${X(-.43)} ${Y(.44)}L${X(-.35)} ${Y(.74)}H${X(.35)}L${X(.43)} ${Y(.44)}L${X(.5)} ${Y(.4)}V${Y(0)}Z" fill="#5B6168"/>`
  +`<path d="M${X(-.37)} ${Y(.47)}L${X(-.31)} ${Y(.69)}H${X(.31)}L${X(.37)} ${Y(.47)}Z" fill="#202427"/>`
  +`<path d="M${X(-.45)} ${Y(.3)}H${X(-.27)}V${Y(.36)}H${X(-.45)}Z M${X(.27)} ${Y(.3)}H${X(.45)}V${Y(.36)}H${X(.27)}Z" fill="#A3AAB1"/>`;
 /* r51 : 오른쪽으로 꺾는 길이면 거리 글은 왼쪽에 (꺾이는 노란 선과 겹치지 않게) */
 if(lab)h+=s.k==='drive'?VU(cx-w/2-28,by-w*.16,17,[[s.lead,'m']],'end',L2,500):VU(cx+w/2+12,by-w*.16,17,[[s.lead,'m']],'start',L2,500);
 return h}

/* 위 상태 : 자리 고정, 켜진 것만 그림 */
const on=(s,n)=>n==='pb'?(OPT.pb&&s.g==='P'&&!s.pbOff)||(s.warn||[]).includes(n):(s.warn||[]).includes(n);
export const lamps=(s,n)=>n==='al'?!!s.auto:(s.beam||[]).includes(n);
/* r61 : 브레이크 계통 이상(빨강) · 주차 브레이크(빨강)를 안전띠 옆에. 빨강을 가운데 쪽, 주황을 바깥쪽 */
export const TELL={warn:['belt','brake','pb','tire','door'],lamp:['hb','lb','al']};
export const tw=(s,x0,y,z,step,dir=1)=>TELL.warn.map((n,i)=>on(s,n)?tt(n,x0+dir*i*step-(dir<0?z:0),y,z,WARN[n].c):'').join('');
export const tl=(s,x0,y,z,step,dir=1)=>TELL.lamp.map((n,i)=>lamps(s,n)?tt(n,x0+dir*i*step-(dir<0?z:0),y,z,LAMP[n].c):'').join('');
/* 아래 기능 : 늘 같은 자리, 켜짐 흰 · 꺼짐 어두운 회색 */
export const fc=(s,n)=>s[n]?W:OFF;
export const PRND=(s,x,y,z=19,step=23)=>'PRND'.split('').map((c,i)=>T(x+i*step,y,z,c,c===s.g?W:OFF,'middle',c===s.g?600:400)).join('');
export const limit=(s,cx,cy,r=16)=>s.lim?`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${R}" stroke-width="3"/>`+T(cx,cy+(s.lim>99?4.6:5.4),s.lim>99?r*.84:r*.98,s.lim,W,'middle',600):'';
/* 차로 줄 : 가야 할 차로만 흰색, 나머지 꺼진 색, 사이는 점선 */
export function laneRow(L,cx,y,z,step){if(!L)return '';const n=L.a.length,x0=cx-((n-1)*step+z)/2;let h='';
 L.a.forEach((a,i)=>{const x=x0+i*step;h+=ic(a,x,y,z,L.t.includes(i)?W:OFF);if(i)h+=`<path d="M${r1(x-(step-z)/2)} ${r1(y+z*.12)}V${r1(y+z*.92)}" stroke="#3A3F45" stroke-width="2" stroke-dasharray="4 4"/>`});return h}
/* 글 폭 : 불러온 서체로 잼 */
const CX2=document.createElement('canvas').getContext('2d');
export const mw=(t,z,w=400,ls=-.02)=>{CX2.font=`${w} ${z}px "Wanted Sans"`;return CX2.measureText(String(t)).width+String(t).length*ls*z};
export const asc=(t,z,w=500)=>{CX2.font=`${w} ${z}px "Wanted Sans"`;return CX2.measureText(String(t)).actualBoundingBoxAscent};
/* 길 안내 한 줄 : [아이콘 · 차로 줄 · 높이 제한 표지] + 조각들. cx = 가운데, mx = 쓸 수 있는 폭
   조각 : n 숫자(흰 19 · 500) · u 단위(회색 13) · l 이름(밝은 회색 18) · g 보조(회색 16) · r 경고(빨강 18 · 600)
   폭이 넘치면 뒤쪽 보조(g)부터 뺌 — 판단 숫자 · 이름은 남김 */
/* 조각 = [종류, 글, 짧은 글?] */
const NS0={ru:[13,400,R,0],n:[19,500,W,-.02],u:[13,400,G,0],l:[18,400,L2,-.02],g:[16,400,G,-.02],r:[18,600,R,-.02],w:[18,500,W,-.02]};
/* r54 : 줄인 위계 — 숫자 · 이름 · 경고를 한 크기(16), 단위 12, 보조 14 */
const NSLO={ru:[12,400,R,0],n:[16,500,W,-.02],u:[12,400,G,0],l:[16,400,L2,-.02],g:[14,400,G,-.02],r:[16,600,R,-.02],w:[16,500,W,-.02]};
let NS=NS0;
export const navSeq=N=>N.seq||[...(N.n?[['n',N.n],['u',N.u]]:[]),['l',N.lab]];
/* 차높이 제한 표지(빨간 테 원 + 숫자 + 위 ▼ 아래 ▲) */
export const hsign=(cx,cy,r,v)=>`<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r}" fill="#0A0B0C" stroke="${R}" stroke-width="3"/>`+T(cx,cy+r*.3,r*.78,v,W,'middle',600,-.04)+`<path d="M${r1(cx-r*.26)} ${r1(cy-r*.62)}H${r1(cx+r*.26)}L${r1(cx)} ${r1(cy-r*.42)}Z M${r1(cx-r*.26)} ${r1(cy+r*.62)}H${r1(cx+r*.26)}L${r1(cx)} ${r1(cy+r*.42)}Z" fill="${W}"/>`;
export function navLine(s,cx,y,z=24,mx=380,ns=NS0){const N=s.nav;if(!N)return '';NS=ns;const st=z+8,lw=s.lanes?(s.lanes.a.length-1)*st+z:N.sign?z+4:z;
 let q=navSeq(N).filter(x=>x[1]!==''&&x[1]!=null);
 const gap=(a,b)=>(a==='n'||a==='r')&&(b==='u'||b==='ru')?3:a==='u'||b==='u'||a==='ru'?7:9,pw=x=>mw(x[1],NS[x[0]][0],NS[x[0]][1],NS[x[0]][3]);
 const tot=q=>lw+10+q.reduce((a,x,i)=>a+pw(x)+(i?gap(q[i-1][0],x[0]):0),0);
 while(tot(q)>mx&&q.some(x=>x[0]==='g')){const i=q.map(x=>x[0]).lastIndexOf('g');q.splice(i,1)}
 /* 그래도 넘치면 짧은 글(세 번째 값)로, 그래도 넘치면 경고(r)가 있을 때만 이름(l)을 뺌 */
 if(tot(q)>mx)q=q.map(x=>x[2]?[x[0],x[2]]:x);
 while(tot(q)>mx&&q.some(x=>x[0]==='r')&&q.some(x=>x[0]==='l')){const i=q.map(x=>x[0]).lastIndexOf('l');q.splice(i,1)}
 const x0=cx-tot(q)/2,bl=y+z*.79;let x=x0+lw+10,t='';
 q.forEach((p,i)=>{if(i)x+=gap(q[i-1][0],p[0]);const [fz,fw,fc,ls]=NS[p[0]];t+=`<text x="${r1(x)}" y="${r1(bl)}" font-size="${fz}" font-weight="${fw}" fill="${fc}" letter-spacing="${r1(fz*ls)}">${p[1]}</text>`;x+=pw(p)});
 const lead=s.lanes?laneRow(s.lanes,x0+lw/2,y,z,st):N.sign?ic('높이 제한',x0,y-2,z+4,R):ic(N.ic,x0,y,z,W);
 return lead+t}

/* ───────── 시안마다 장면 카메라 : fov · 아래로 내림(dy) · 먼 길 끝(yT) ───────── */
export const CV={a:{fov:46,dy:60,yT:194,yI:242},b:{fov:44,dy:54,yT:178,yI:228,clip:[204,596]},c:{fov:47,dy:60,yT:186,yI:236},d:{fov:50,dy:52,yT:170,yI:218,clip:[280,520]}};

/* ───────── A · 가운데 축 (m105) ─────────
   위 줄 양 끝 지시등, 안쪽에 경고(왼쪽) · 조명(오른쪽). 가운데 위 속도, 그 아래 길 안내 한 줄, 길 그림 안에 차로 · 앞차.
   왼쪽 에너지는 왼쪽 맞춤, 오른쪽 주행 데이터는 오른쪽 맞춤, 아래 기능은 탑차 양옆으로 */
/* r51 막대 : 끝을 NEXT 상자처럼 45° 깎음. dir=-1 이면 오른쪽에서 왼쪽으로 참 */
const cutBar=(x0,y,len,f,hh=8,dir=1)=>{const P=(a,b)=>dir>0?[x0+a,y+b]:[x0+len-a,y+b],poly=q=>'M'+q.map(([x,y])=>r1(x)+' '+r1(y)).join('L')+'Z',e=Math.max(hh,len*f);
 return `<path d="${poly([P(0,0),P(len,0),P(len-hh,hh),P(0,hh)])}" fill="${DIM}"/>`+(f>0?`<path d="${poly([P(0,0),P(e,0),P(e-hh,hh),P(0,hh)])}" fill="${W}"/>`:'')};
/* ───────── A · 세 숫자 한 줄 (m105 가운데 축 + m104 값마다 막대) ─────────
   배터리 · 속도 · 순간 전비 세 큰 숫자를 한 기준선에 세움. 양쪽 숫자 밑 막대와 가운데 길 안내가 둘째 줄,
   보조 값은 셋째 줄부터. 막대 끝은 상자 모서리처럼 45° 깎임 */
const AY=138;
function A(s,p){let h='';
 h+=sig(s,34,740,16,26)+tw(s,84,16,26,38)+tl(s,716,16,26,38,-1);
 h+=num(400,AY,s.spd,84,'middle')+T(400+nw(s.spd)/2+8,AY,20,'km/h',G)+limit(s,400-nw(s.spd)/2-34,AY-26,16);
 h+=navLine(s,400,AY+18,24,292);
 const L=40,Rx=760,BL=200,ef=s.eff?Math.min(1,parseFloat(s.eff)/10):0;
 /* ② 에너지 */
 h+=T(L,AY-62,15,'배터리',G)+VU(L,AY,56,[[CAR.bat,'%']])+cutBar(L,AY+20,BL,CAR.bat/100)
  +T(L,AY+80,15,'주행 가능 거리',G)+VU(L,AY+108,24,[[CAR.rng,'km']])+T(L,AY+138,15,'배터리 온도',G)+VU(L,AY+166,24,[[CAR.tmp,'°C']]);
 /* ④ 주행 데이터 */
 h+=T(Rx,AY-62,15,'순간 전비',G,'end')+VU(Rx,AY,56,[[s.eff||'-','km/kWh']],'end',s.eff?W:OFF)+cutBar(Rx-BL,AY+20,BL,ef,8,-1)
  +T(Rx,AY+80,15,'평균 전비',G,'end')+VU(Rx,AY+108,24,[[CAR.avg,'km/kWh']],'end')
  +T(Rx-140,AY+138,15,'주행 시간',G,'end')+VU(Rx-140,AY+166,24,TM(),'end')+T(Rx,AY+138,15,'누적 주행 거리',G,'end')+VU(Rx,AY+166,24,[[CAR.odo,'km']],'end');
 /* ⑤ 기능 */
 const by=354,bz=24;h+=fn('cc',40,by,bz,fc(s,'cc'))+(s.cc?T(70,by+18.5,17,s.cc,W,'start',600):'')+fn('lka',108,by,bz,fc(s,'lka'))+fn('ah',148,by,bz,fc(s,'ah'))+fn('ps',188,by,bz,fc(s,'ps'))
  +T(642,by+18.5,17,s.mode,W,'end',600)+PRND(s,678,by+18.5);
 return h}

/* 길 안내를 장면 속 그 자리에 : 회전 = 꺾이는 곳 오른쪽, 곧은 길 = 먼 길 끝 위 */
function navAt(s,p,proj,yEnd){const N=s.nav;if(!N)return '';let x,y;
 if(p&&p.ev&&s.k==='drive'){[x,y]=p.ev;x+=34;y-=46}else{const q=proj(0,0,-15);x=q[0]+22;y=Math.max(yEnd,q[1])-34}
 const lw=s.lanes?(s.lanes.a.length-1)*30+24:28;if(s.lanes)x-=lw-28;
 return (s.lanes?laneRow(s.lanes,x+lw/2,y+2,24,30):ic(N.ic,x,y,28,W))+(N.n?VU(x+lw+8,y+21,20,[[N.n,N.u]],'start',W,500):'')+T(x+lw+8,y+(N.n?42:21),N.n?14:17,N.lab,N.n?L2:W,'start',N.n?400:500)}

/* ───────── B · 양 끝 판 (m130) ─────────
   왼쪽 · 오른쪽 영역이 화면 끝에 붙은 판(바탕보다 한 단 밝음, 안쪽 위 모서리만 45° 깎임).
   판 안 글은 장면 쪽으로 모임(왼쪽 판 오른쪽 맞춤 · 오른쪽 판 왼쪽 맞춤), 판 바깥 끝에 세로 막대.
   길 안내는 장면 속 회전 자리에, 차로는 길 바닥에. 아래 기능은 낱말로 */
/* r51 : 판을 한 단 더 어둡게(#101214 → #0B0D0F), 폭 214 → 204, 위아래 안쪽 모서리 둘 다 45° 깎아 상자 모양으로 */
const PB='#0B0D0F',PY0=62,PY1=336,PW=204,CUT=12;
function B_BG(s){const q=(a)=>a.map(([x,y])=>x+' '+y).join('L');return `<path d="M${q([[0,PY0],[PW-CUT,PY0],[PW,PY0+CUT],[PW,PY1-CUT],[PW-CUT,PY1],[0,PY1]])}Z" fill="${PB}"/><path d="M${q([[800,PY0],[800-PW+CUT,PY0],[800-PW,PY0+CUT],[800-PW,PY1-CUT],[800-PW+CUT,PY1],[800,PY1]])}Z" fill="${PB}"/>`}
const vbar=(x,y0,y1,f,w=4)=>`<rect x="${x}" y="${y0}" width="${w}" height="${y1-y0}" fill="#24272A"/><rect x="${x}" y="${r1(y1-(y1-y0)*f)}" width="${w}" height="${r1((y1-y0)*f)}" fill="${W}"/>`;
function B(s,p,proj){let h='';
 h+=sig(s,22,752,16,26)+tw(s,64,16,26,36)+tl(s,710,16,26,36,-1);
 h+=num(400,128,s.spd,84,'middle')+T(400+nw(s.spd)/2+8,128,20,'km/h',G)+limit(s,400-nw(s.spd)/2-34,102,16);
 h+=navLine(s,400,148,24,364);
 const L=PW-20;h+=vbar(22,PY0+26,PY1-24,CAR.bat/100)+T(L,98,15,'배터리',G,'end')+VU(L,148,48,[[CAR.bat,'%']],'end')
  +T(L,206,15,'주행 가능 거리',G,'end')+VU(L,236,26,[[CAR.rng,'km']],'end')+T(L,274,15,'배터리 온도',G,'end')+VU(L,304,26,[[CAR.tmp,'°C']],'end');
 const Rr=800-PW+20,ef=s.eff?Math.min(1,parseFloat(s.eff)/10):0;h+=vbar(772,PY0+26,PY1-24,ef)+T(Rr,98,15,'순간 전비',G)+VU(Rr,148,48,[[s.eff||'-','km/kWh']],'start',s.eff?W:OFF)
  +T(Rr,196,14,'평균 전비',G)+VU(Rr,220,21,[[CAR.avg,'km/kWh']])+T(Rr,250,14,'누적 주행 거리',G)+VU(Rr,274,21,[[CAR.odo,'km']])+T(Rr,304,14,'주행 시간',G)+VU(Rr,328,21,TM());
 const by=378,wd=(x,t,c)=>T(x,by,15,t,c,'start',c===W?600:400);
 h+=wd(22,'크루즈',fc(s,'cc'))+(s.cc?T(72,by,15,s.cc,W,'start',600):'')+wd(110,'차로 유지',fc(s,'lka'))+wd(180,'오토홀드',fc(s,'ah'))+wd(548,'주차 센서',fc(s,'ps'));
 h+=T(658,by,15,s.mode,W,'end',600)+PRND(s,688,by,17,22);
 return h}

/* ───────── C · 상자 틀 (m124 괄호 + NEXT 상자 모티프) ─────────
   화면 전체를 배송 상자 틀 하나로 : 윗변 가운데 ▼ 홈이 속도를 가리키고, 네 모서리는 45° 깎임.
   틀의 왼쪽 변 = 배터리 잔량, 오른쪽 변 = 순간 전비. 변 자체가 게이지라 따로 막대가 없음 */
const FX0=24,FX1=776,FY0=52,FY1=338,FC=16,NW=20,ND=10,FT='#2A2D30';
/* r51 : 이어진 틀 선 대신 네 모서리 꺾쇠 + 윗변 ▼ 홈 조각만. 양 변은 게이지 바탕이라 아주 흐린 선으로 남김 */
const CL=30,TRK='#191C1F';
function C_BG(s){const st=`fill="none" stroke="${FT}" stroke-width="4"`,cor=(x,y,dx,dy)=>`<path d="M${x} ${y+dy*(FC+CL)}V${y+dy*FC}L${x+dx*FC} ${y}H${x+dx*(FC+CL)}" ${st}/>`;
 return `<path d="M${FX0} ${FY0+FC+CL}V${FY1-FC-CL} M${FX1} ${FY0+FC+CL}V${FY1-FC-CL}" stroke="${TRK}" stroke-width="4"/>`
  +cor(FX0,FY0,1,1)+cor(FX1,FY0,-1,1)+cor(FX0,FY1,1,-1)+cor(FX1,FY1,-1,-1)
  +`<path d="M${400-NW-44} ${FY0}H${400-NW}L400 ${FY0+ND}L${400+NW} ${FY0}H${400+NW+44}" ${st}/>`}
function C(s,p,proj){let h='';
 const g=(x,f)=>{/* 변 게이지 : 아래 모서리 깎임 끝에서 위로 f 만큼 흰색 */const y1=FY1-FC,y0=FY0+FC,y=y1-(y1-y0)*f;return `<path d="M${x} ${r1(y)}V${y1}" stroke="${W}" stroke-width="4"/>`};
 h+=g(FX0,CAR.bat/100)+g(FX1,s.eff?Math.min(1,parseFloat(s.eff)/10):0);
 h+=sig(s,24,750,14,26)+tw(s,68,14,26,36)+tl(s,706,14,26,36,-1);
 h+=num(400,132,s.spd,84,'middle')+T(400+nw(s.spd)/2+8,132,20,'km/h',G)+limit(s,400-nw(s.spd)/2-34,106,16);
 h+=navLine(s,400,152,24,360);
 const y1=FY1-FC,y0=FY0+FC,lv=f=>y1-(y1-y0)*f,bb=f=>Math.max(124,Math.min(214,lv(f)+17)),fb=CAR.bat/100,fe=s.eff?Math.min(1,parseFloat(s.eff)/10):0;
 const tick=(x,f,d)=>`<path d="M${x} ${r1(lv(f))}H${x+d*12}" stroke="${W}" stroke-width="4"/>`;
 const L=50;h+=tick(FX0,fb,1)+T(L,bb(fb)-52,15,'배터리',G)+VU(L,bb(fb),48,[[CAR.bat,'%']]);
 const row=(x,y,a,v,al)=>al==='end'?T(x-200,y,14,a,G)+VU(x,y,17,v,'end'):T(x,y,14,a,G)+VU(x+200,y,17,v,'end');
 h+=row(L,290,'주행 가능 거리',[[CAR.rng,'km']])+row(L,316,'배터리 온도',[[CAR.tmp,'°C']]);
 const Rx=750;h+=tick(FX1,fe,-1)+T(Rx,bb(fe)-52,15,'순간 전비',G,'end')+VU(Rx,bb(fe),48,[[s.eff||'-','km/kWh']],'end',s.eff?W:OFF);
 h+=row(Rx,264,'평균 전비',[[CAR.avg,'km/kWh']],'end')+row(Rx,290,'누적 주행 거리',[[CAR.odo,'km']],'end')+row(Rx,316,'주행 시간',TM(),'end');
 const by=356,bz=24;h+=fn('cc',FX0,by,bz,fc(s,'cc'))+(s.cc?T(FX0+30,by+18.5,17,s.cc,W,'start',600):'')+fn('lka',FX0+68,by,bz,fc(s,'lka'))+fn('ah',FX0+108,by,bz,fc(s,'ah'))+fn('ps',FX0+148,by,bz,fc(s,'ps'))
  +T(FX1-112,by+18.5,17,s.mode,W,'end',600)+PRND(s,FX1-78,by+18.5,19,23);
 return h}

/* ───────── D · 가운데 띠 (m139 02 MINIMAL) ─────────
   가운데 영역만 한 단 밝은 세로 띠, 그 안에 속도 · 길 안내 · 장면. 양옆은 가는 가로선 게이지 하나씩과 숫자 몇 개.
   방향지시등은 띠 바로 바깥 위, 경고 · 조명은 바깥쪽으로 */
/* r51 : 띠 폭 276 → 240, 양옆 자리가 넓어진 만큼 글을 키움(큰 숫자 48 → 56, 표 값 17 → 22, 이름 14 → 15) */
const DX0=280,DX1=520,DC=14;
/* r53 : 양쪽 큰 숫자 밑 가로선 게이지 대신 다른 표현. OPT.g = line(전) · fill 숫자 채움 · cell 칸 · hatch 빗금 면 · none 숫자만
   f = 0~1 (배터리 잔량 · 순간 전비 ÷ 10) */
export const OPT={g:'none',c:'lo',lead:0,bi:1,pb:1,rg:'b'};
/* r61 : pb = P에서 주차 브레이크 등 켬(0 = 전처럼 안 켬), rg = 회생제동 표시(0 없음 · a PRND 앞 칸 · b D 옆 숫자) */
/* r57 : K5 진입 불가 = NEXT 「높이 제한」 아이콘(빨강) + 2.3 m만. 빨간 원 표지 · 「이 차는 못 들어가요」 뺌 */
/* r56 : 사용자 「나」 선택 → bi 기본 1. K4 정차는 상자 수를 클러스터에서 뺌(센터 T3 · 폰 동 카드가 이미 보여 줌) */
/* r55 : 아이콘이 이미 말하는 글 빼기 — 첫 정차 · 세울 곳(도착 표시) · 상자(배송 상자) · 캠프(홈) · 높이 제한 2.3 m(높이 제한 표지).
   bi = 1 이면 나 : 왼쪽 「배터리」 글 대신 NEXT 배터리 아이콘(안이 잔량만큼 참) + 위 알림 글도 뺌(경고등이 ① 줄에 이미 켜짐, 폰 연결 끊김은 아이콘만) */
const BAT0='M8.686 36L42 36L42 29L46 29L46 19L42 19L42 16.686L37.314 12L4 12L4 31.314ZM8 28L8 16L34 16A4 4 0 0 1 38 20L38 32L12 32A4 4 0 0 1 8 28Z';
function batIc(x,y,z,f,c){const k=z/48,w=26*Math.max(0,Math.min(1,f)),e=10+w;
 return `<g transform="translate(${r1(x)} ${r1(y)}) scale(${r1(k*1000)/1000})"><path d="${BAT0}" fill="${G}" fill-rule="evenodd"/>${w>2.5?`<path d="M10 18H${r1(e)}V27.5L${r1(e-2.5)} 30H10Z" fill="${c}"/>`:w>0?`<rect x="10" y="18" width="${r1(w)}" height="12" fill="${c}"/>`:''}</g>`}
/* r54 : 사용자 「다 · 숫자만」 선택 → 기본값. c = 가운데 글 위계(hi 전 · lo 줄임), lead = 앞차 그림(0 뺌 · 1 전) */
const LOWC='#FFA41C',lowc=(f,side)=>side==='l'&&f<.2?LOWC:W,DIMN='#62686E',PL='#181B1E',PE='#0A0B0C';
function bigD(x,y,parts,a,f,on,side){const z=56,m=OPT.g;
 if(m==='fill'&&on){const A=asc(parts[0][0],z),top=y-A*f,id='gf'+side;
  return VU(x,y,z,parts,a,lowc(f,side)===W?DIMN:'#6E4A12')+`<clipPath id="${id}"><rect x="0" y="${r1(top)}" width="800" height="${r1(y+40-top)}"/></clipPath><g clip-path="url(#${id})">`+VU(x,y,z,parts,a,lowc(f,side))+'</g>'}
 if(m==='none'&&on)return VU(x,y,z,parts,a,lowc(f,side));
 return VU(x,y,z,parts,a,on?W:OFF)}
/* 기둥 : 숫자 키만 한 기둥 하나를 숫자 바로 앞(바깥쪽)에, 아래부터 흰 면이 참. 바깥 위 모서리 45° 깎임(띠와 같은 규칙) */
function cells(x,y1,f,side){const w=16,hh=r1(asc('0',56)),c=6,y0=y1-hh,yf=r1(y1-hh*f),q=a=>a.map(([x,y])=>r1(x)+' '+r1(y)).join('L');
 const box=side==='l'?[[x,y1],[x,y0],[x+w-c,y0],[x+w,y0+c],[x+w,y1]]:[[x+w,y1],[x+w,y0],[x+c,y0],[x,y0+c],[x,y1]],id='cb'+side;
 return `<clipPath id="${id}"><path d="M${q(box)}Z"/></clipPath><g clip-path="url(#${id})"><rect x="${x}" y="${y0}" width="${w}" height="${hh}" fill="#2A2D30"/><rect x="${x}" y="${yf}" width="${w}" height="${r1(y1-yf)}" fill="${lowc(f,side)}"/></g>`}
/* 바탕 면 : 양쪽 자리 전체가 통(아주 어두운 면), 아래부터 f 만큼 한 단 밝은 면이 참. 통 윗변 안쪽 모서리 45° 깎임 */
function hatch(x0,x1,f,side){const y1=340,y0=60,top=y1-(y1-y0)*f,c=14,q=(a)=>a.map(([x,y])=>r1(x)+' '+r1(y)).join('L');
 const sh=side==='l'?[[x0,y1],[x0,y0],[x1-c,y0],[x1,y0+c],[x1,y1]]:[[x1,y1],[x1,y0],[x0+c,y0],[x0,y0+c],[x0,y1]],id='pl'+side;
 return `<clipPath id="${id}"><path d="M${q(sh)}Z"/></clipPath><g clip-path="url(#${id})"><rect x="${x0}" y="${y0}" width="${x1-x0}" height="${y1-y0}" fill="${PE}"/>${f>0?`<rect x="${x0}" y="${r1(top)}" width="${x1-x0}" height="${r1(y1-top)}" fill="${PL}"/>`:''}</g>`}
/* r61 회생제동 : 단계 0~3 · i-PEDAL(i) — 단계 수는 기아 다른 차 설명서 관행(예시), PV5 단계 수는 확인 못 함
   a = 모드 글 뒤에 「회생」 + 깎인 칸 셋(켜진 칸 = 단계) · b = PRND 끝 D 옆에 작은 숫자(D 일 때만) · 0 = 전처럼 없음 */
const RGC=(x,y,n,lit,w=8,hh=13,gap=3,c=3)=>Array.from({length:n},(_,i)=>{const X=x+i*(w+gap);return `<path d="M${r1(X)} ${r1(y+hh)}V${r1(y)}H${r1(X+w-c)}L${r1(X+w)} ${r1(y+c)}V${r1(y+hh)}Z" fill="${i<lit?W:'#2E3236'}"/>`}).join('');
function rgShow(s,R0,Rx,by){const v=OPT.rg,lv=s.rg??2,isD=s.g==='D';
 if(v==='b'){const x0=Rx-69-16;let h=PRND(s,x0,by+18.5,19,23);if(isD)h+=lv==='i'?T(Rx,by+18.5,13,'i',L2,'end',600):T(Rx,by+18.5,13,lv,L2,'end',600);return h}
 let h=PRND(s,Rx-69,by+18.5,19,23);if(v==='a'&&isD){const x=R0+mw(s.mode,17,600)+18;h+=T(x,by+18.5,14,'회생',G)+(lv==='i'?T(x+mw('회생',14)+8,by+18.5,14,'i-PEDAL',W,'start',600):RGC(x+mw('회생',14)+8,by+6,3,lv))}
 return h}
/* 바꾼 순간 2초 : 길 안내 줄 자리에 「회생제동」 + 큰 칸 셋 + 단계 숫자 */
function rgPop(s,cx,y){const lv=s.rg??2,w=22,gap=5,lab=lv==='i'?'i-PEDAL':String(lv),tw=mw('회생제동',16,500),cw=3*w+2*gap,nwid=mw(lab,16,600),tot=tw+12+cw+12+nwid,x0=cx-tot/2;
 return T(x0,y+16,16,'회생제동',L2,'start',500)+RGC(x0+tw+12,y+3.5,3,lv==='i'?3:lv,w,13,gap,4)+T(x0+tw+12+cw+12,y+16,16,lab,W,'start',600)}
function D_BG(s){const H=window.__HE||400;return `<path d="M${DX0} 0H${DX1}V${H-DC}L${DX1-DC} ${H}H${DX0+DC}L${DX0} ${H-DC}Z" fill="#0E1012"/>`}
function D(s,p,proj){let h='';
 h+=sig(s,DX0-36,DX1+10,16,26)+tw(s,DX0-72,16,26,36,-1)+tl(s,DX1+50,16,26,36);
 if(s.chg){/* r61 충전 중 : 속도 자리에 다 되기까지 남은 분, 그 아래 한 줄 = 충전 아이콘 + 목표 % + 끝나는 시각 */const C=s.chg,sz=64,hw=nw(C.min,sz)/2;
  h+=num(400,112,C.min,sz,'middle')+T(400+hw+6,112,16,'분',G)+navLine({nav:{ic:'충전',seq:[['l',C.to+' %까지'],['g',C.end+' 끝나요']]}},400,132,20,226,NSLO)}
 else if(OPT.c==='lo'){const sz=64,hw=nw(s.spd,sz)/2;h+=num(400,112,s.spd,sz,'middle')+T(400+hw+6,112,16,'km/h',G)+limit(s,400-hw-24,92,12.5)+(s.rgPop&&OPT.rg!=='0'?rgPop(s,400,132):navLine(s,400,132,20,226,NSLO))}
 else h+=num(400,120,s.spd,84,'middle')+T(400+nw(s.spd)/2+8,120,20,'km/h',G)+limit(s,400-nw(s.spd)/2-30,94,15)+navLine(s,400,138,24,226);
 const line=(x0,x1,y,f,rev)=>`<rect x="${x0}" y="${y}" width="${x1-x0}" height="3" fill="#2E3236"/>`+(rev?`<rect x="${r1(x1-(x1-x0)*f)}" y="${y}" width="${r1((x1-x0)*f)}" height="3" fill="${W}"/>`:`<rect x="${x0}" y="${y}" width="${r1((x1-x0)*f)}" height="3" fill="${W}"/>`);
 const row=(x0,x1,y,a,v,f=W)=>T(x0,y,15,a,G)+VU(x1,y,22,v,'end',f);
 const L=36,LR=DX0-30,fb=CAR.bat/100,fe=s.eff?Math.min(1,parseFloat(s.eff)/10):0,g=OPT.g;
 if(g==='hatch')h=hatch(16,DX0-16,fb,'l')+hatch(DX1+16,784,fe,'r')+h;
 const cl=g==='cell'?28:0;h+=(OPT.bi?batIc(L-2.2,108.5,26,fb,fb<.2?LOWC:L2)+(s.chg?ic('충전',L+26,109.5,24,W):''):T(L,128,15,'배터리',G))+bigD(L+cl,184,[[CAR.bat,'%']],'start',fb,1,'l')+(g==='line'?line(L,LR,202,fb):g==='cell'?cells(L,184,fb,'l'):'')
  +row(L,LR,244,'주행 가능 거리',[[CAR.rng,'km']],s.short?LOWC:W)+row(L,LR,278,'배터리 온도',[[CAR.tmp,'°C']]);
 const R0=DX1+30,Rx=764;h+=(s.chg?T(Rx,128,15,'충전 속도',G,'end')+bigD(Rx,184,[[s.chg.kw,'kW']],'end',1,1,'r')+row(R0,Rx,244,'충전한 양',[[s.chg.kwh,'kWh']])
  :T(Rx,128,15,'순간 전비',G,'end')+bigD(Rx-cl,184,[[s.eff||'-','km/kWh']],'end',fe,!!s.eff,'r')+(g==='line'?line(R0,Rx,202,fe,1):g==='cell'?cells(Rx-16,184,fe,'r'):'')
  +row(R0,Rx,244,'평균 전비',[[CAR.avg,'km/kWh']]))+row(R0,Rx,278,'누적 주행 거리',[[CAR.odo,'km']])+row(R0,Rx,312,'주행 시간',TM());
 const by=358,bz=24;h+=fn('cc',L,by,bz,fc(s,'cc'))+(s.cc?T(L+30,by+18.5,17,s.cc,W,'start',600):'')+fn('lka',L+68,by,bz,fc(s,'lka'))+fn('ah',L+108,by,bz,fc(s,'ah'))+fn('ps',L+148,by,bz,fc(s,'ps'))
  +T(R0,by+18.5,17,s.mode,W,'start',600)+rgShow(s,R0,Rx,by);
 return h}

/* 이상 알림 : 켜진 경고 가운데 하나를 위 줄 가운데 한 줄로. 달리는 중 안전띠 > 적재함 문 > 타이어 */
const MSG={brake:'브레이크 이상 · 안전한 곳에 세워요',belt:'안전띠를 매 주세요',door:'적재함 문이 열려 있어요',tire:'타이어 공기압이 낮아요',off:'폰 연결이 끊겼어요'};
export function alertMsg(s){const w=s.warn||[];return w.includes('brake')?'brake':(s.spd>0&&w.includes('belt'))?'belt':w.includes('door')?'door':s.off?'off':w.includes('tire')?'tire':w.includes('belt')?'belt':null}
const alert=(s,cx,y)=>{const n=alertMsg(s);if(!n)return '';/* r61 브레이크 이상은 아이콘만으로 할 일(세우기)을 말하지 못해 글을 남김 */if(n==='brake')return T(cx,y,15,MSG.brake,WARN.brake.c,'middle',600);if(OPT.bi)return n==='off'?ic('오프라인',cx-11,y-17,22,L2):'';if(n==='off'){const w=mw(MSG.off,15,500),x0=cx-(w+26)/2;return ic('오프라인',x0,y-15,20,L2)+T(x0+26,y,15,MSG.off,L2,'start',500)}return T(cx,y,15,MSG[n],WARN[n].c,'middle',500)};
export const hud=(v,s,p,proj)=>{Object.assign(CAR,CAR0,s.car||{});return ({a:A,b:B,c:C,d:D}[v]||A)(s,p,proj)+alert(s,400,34)};
export const BG=(v,s)=>({b:B_BG,c:C_BG,d:D_BG}[v]||(()=>''))(s);
