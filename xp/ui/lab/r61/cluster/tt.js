/* r46 표시등 · 경고등 (48 격자, NEXT 아이콘과 같은 굵기 4)
   색은 UN R121 표 1: 방향지시등 초록 · 안전띠 빨강 · 타이어 공기압 노랑
   노랑 경고등은 갈 길 노랑(#FFD400)과 헷갈리지 않게 주황 쪽으로 옮김 */
export const TC={green:'#2FC66C',red:'#E5322D',amber:'#FFA41C'};
const r1=v=>Math.round(v*100)/100;
/* 아이콘 몸통 : 48 격자 SVG 조각. c = 색 */
/* r58 NEXT 다듬기 : 48 격자 · 획 4 · 끝 자름 · 바깥 모서리 ↗↙만 45° 깎음(NEXT 배송 상자 · 배터리와 같은 규칙)
   시각 보정 : 꽉 찬 면(지시등)은 선 아이콘보다 작게, 둥근 것은 4–44 끝까지, 네모는 6–42 안쪽
   기운 획은 4.4(같은 4로 그리면 비스듬한 획이 가늘어 보임) · 틈은 최소 4(24px에서 2px) */
const SK=(c,w=4)=>`fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="miter" stroke-miterlimit="8" stroke-linecap="butt"`;
/* r59 전조등 몸통 : 사용자 「상향 하향 오토라이트는 면으로」 → D 면, 왼쪽 아래 ↙ 깎임(NEXT 바깥 깎임 4.7).
   시각 보정 : 면이라 선 D(22–44)보다 한 단 작게(폭 20 · 높이 26), 빛과 틈 4. 면 D 쪽으로 무게중심이 25.5까지 쏠려 묶음 전체를 1.5 왼쪽으로 */
const LAMPD=c=>`<path d="M21.5 11H27.5C36 11 41.5 16.2 41.5 24C41.5 31.8 36 37 27.5 37H26.2L21.5 32.3Z" fill="${c}"/>`;
/* A : 오토라이트 · 오토홀드 같은 글꼴(획 4 기하 A, 가로획 아래 1/3) */
export const AGLY=(c,x,y,h)=>{const k=h/16,P=(a,b)=>`${Math.round((x+a*k)*100)/100} ${Math.round((y+b*k)*100)/100}`;
 return `<path d="M${P(0,16)}L${P(5.4,0)}L${P(8.6,0)}L${P(14,16)}L${P(10.2,16)}L${P(9.2,12.6)}L${P(4.8,12.6)}L${P(3.8,16)}Z M${P(5.8,9.6)}L${P(8.2,9.6)}L${P(7,5.6)}Z" fill="${c}" fill-rule="evenodd"/>`};
/* r59 타이어 공기압 시안. 느낌표는 NEXT 「경고」와 같은 비율(막대 4×13 · 틈 4 · 점 4×4) */
export const TOPT={tire:'r58'};
const EXC=(c,y=9)=>`<path d="M22 ${y}H26V${y+13}H22Z M22 ${y+17}H26V${y+21}H22Z" fill="${c}"/>`;
const TIRE={
 /* r58 그대로 : 사용자 「타이어 공기압 전 게 더 낫다」(12-09) → 기본값 */
 r58:c=>`<path d="M12 5C6.5 12.5 6.5 27 10.5 34 M36 5C41.5 12.5 41.5 27 37.5 34" ${SK(c,4.4)}/><path d="M8 35H40V39H8Z M10 39H15V42.5H10Z M21.5 39H26.5V42.5H21.5Z M33 39H38V42.5H33Z" fill="${c}"/><path d="M22 9.5H26V24.5H22Z M22 27.5H26V31.5H22Z" fill="${c}"/>`,
 /* 가 · 이어진 단면 : 양옆 곡선과 바닥이 한 획(U)으로 이어지고, 접지면 이 셋이 바닥에 붙음. 전에는 곡선 · 바닥이 떨어져 「( ! )」와 빗처럼 읽힘 */
 a:c=>`<path d="M12.5 5C7 12.5 6 25 9 31.5L11.5 35H36.5L39 31.5C42 25 41 12.5 35.5 5" ${SK(c,4.2)}/><path d="M13 37H18V41H13Z M21.5 37H26.5V41H21.5Z M30 37H35V41H30Z" fill="${c}"/>`+EXC(c,9.5),
 /* 나 · 면 단면 : 타이어 벽을 면으로(옆 6 · 바닥 7), 바닥에 홈 둘, 위 끝은 안쪽으로 기울게 잘라 잘린 느낌 덜기. 면 쪽 흐름(지시등 · 전조등)에 맞춤 */
 b:c=>`<path d="M10.5 4C4 12 3.5 27 7.5 35L10.5 40H37.5L40.5 35C44.5 27 44 12 37.5 4L32 6.5C37 12.5 37.5 24 34.5 31.5L33.2 33H14.8L13.5 31.5C10.5 24 11 12.5 16 6.5Z M17.5 40V36.5H21.5V40Z M26.5 40V36.5H30.5V40Z" fill="${c}" fill-rule="evenodd"/>`+EXC(c,8.5),
 /* 다 · 아래가 부푼 단면 : 위는 좁고 아래로 갈수록 옆이 불룩(공기 빠져 눌린 모양) + 접지면 이 셋. 옆에서 본 바퀴는 24px에서 속도계 · 종처럼 읽혀 버림 */
 c:c=>`<path d="M15.5 5C12.5 11 6 19 6.2 27.5C6.3 32 8.6 35 12.5 35.5H35.5C39.4 35 41.7 32 41.8 27.5C42 19 35.5 11 32.5 5" ${SK(c,4.2)}/><path d="M13 37.5H18V41.5H13Z M21.5 37.5H26.5V41.5H21.5Z M30 37.5H35V41.5H30Z" fill="${c}"/>`+EXC(c,11)};
const BODY={
 /* 방향지시등 : 꽉 찬 화살(신호는 면이 밝아야 함). 머리는 NEXT 화살처럼 45°(꼭짓점 90°), 깎임 없음(NEXT 화살에도 없음) */
 left:c=>`<path d="M4 24L19 9V18H44V30H19V39Z" fill="${c}"/>`,
 right:c=>`<path d="M44 24L29 9V18H4V30H29V39Z" fill="${c}"/>`,
 /* 안전띠 : 머리 · 몸 · 다리 한 덩어리(어깨 ↗ · 발 ↙ 깎임) + 45° 띠. 띠 양옆은 진짜로 비움(검은 획 덮기 X) */
 belt:c=>`<mask id="bm" maskUnits="userSpaceOnUse" x="0" y="0" width="48" height="48"><rect width="48" height="48" fill="#fff"/><path d="M40 11L19 32" stroke="#000" stroke-width="8.4"/></mask><g mask="url(#bm)"><circle cx="26" cy="8.5" r="5" fill="${c}"/><path d="M19 16H31L35 20V38H17V44H12L8 40V31H19Z" fill="${c}"/></g><path d="M40 11L19 32" stroke="${c}" stroke-width="4.4"/>`,
 /* 적재함 문 열림 : 뒤에서 본 적재함 = NEXT 배송 상자 틀(↗↙ 깎임) + 양쪽으로 활짝 열린 뒷문 두 짝(면, 바깥으로 기울어 보임).
    시각 보정 : 닫힌 문을 면으로 칠하면 잉크 45%(다른 것 22~24%)라 틀만. 한 짝만 열면 NEXT 「복사」(겹친 상자)처럼 읽혀 두 짝 */
 door:c=>`<path d="M15 9H29L33 13V37H19L15 33Z" ${SK(c)}/><path d="M11 9L5 13V42L11 38Z M37 9L43 13V42L37 38Z" fill="${c}"/>`,
 /* 타이어 공기압 : r59 시안 셋 — TOPT.tire = a | b | c (아래 TIRE) */
 tire:c=>TIRE[TOPT.tire](c),
 /* 상향등 : D 선 + 곧은 빛 넷(틈 4) */
 hb:c=>LAMPD(c)+`<path d="M4.5 13H17.5 M4.5 20.3H17.5 M4.5 27.7H17.5 M4.5 35H17.5" ${SK(c)}/>`,
 /* 하향등 : 같은 D + 아래로 기운 빛 넷. 기운 띠는 세로 두께 4.4 */
 lb:c=>LAMPD(c)+[10,18,26,34].map(y=>`<path d="M17.5 ${y-2.2}V${y+2.2}L4.5 ${y+7.4}V${y+3}Z" fill="${c}"/>`).join(''),
 /* 오토라이트 : 하향등과 같은 크기의 D + 위 빛 둘 + 왼쪽 아래 A (등을 줄이지 않음) */
 al:c=>LAMPD(c)+[10,18].map(y=>`<path d="M17.5 ${y-2.2}V${y+2.2}L4.5 ${y+7.4}V${y+3}Z" fill="${c}"/>`).join('')+AGLY(c,4,29,15)};
export const TC2={blue:'#3D8BFF'};
export const WARN={belt:{n:'안전띠',c:TC.red},door:{n:'적재함 문 열림',c:TC.amber},tire:{n:'타이어 공기압',c:TC.amber}};
export const LAMP={hb:{n:'상향등',c:'#3D8BFF'},lb:{n:'하향등',c:TC.green},al:{n:'오토라이트',c:TC.green}};

/* r61 브레이크 경고등 : UN R121 표 1 — 25 브레이크 계통 이상 「(!)」 · 28 주차 브레이크 「(P)」 · 26 ABS 「(ABS)」.
   틀은 오토홀드(fn.js ah)와 같은 원 r12 + 양옆 호 r19.5(획 4) — 원 안 기호만 다름. 한 가족으로 읽히게.
   안 기호 : 원 안쪽 지름 20에 맞춰 높이 14(오토홀드 A 13과 한 크기). 「!」 = 막대 4×7 · 틈 3 · 점 4×4(NEXT 경고 비율을 작은 원에 맞춤)
   P = 획 3.2(오토홀드 A와 같은 굵기), 오른쪽 위 ↗ 깎임 */
const arcR=(cx,cy,r,a0,a1)=>{const P=a=>`${r1(cx+r*Math.cos(a*Math.PI/180))} ${r1(cy+r*Math.sin(a*Math.PI/180))}`;return `M${P(a0)}A${r} ${r} 0 0 1 ${P(a1)}`};
/* 시각 보정 : 오토홀드 크기(원 12 · 호 19.5) 그대로면 옆 경고등(면이 많은 안전띠 · 문)보다 가벼워 보여 원 13 · 호 20.5로 한 단 키움 */
const RING=(c,ring=1,r=13,ra=20.5)=>(ring?`<circle cx="24" cy="24" r="${r}" ${SK(c)}/>`:'')+`<path d="${arcR(24,24,ra,140,220)} ${arcR(24,24,ra,-40,40)}" ${SK(c)}/>`;
/* 글자 : 점 목록 → 다각형. q = [[x,y],…] (h 기준 단위), 여러 고리는 evenodd 구멍 */
const GLY=(c,x,y,k,...rings)=>`<path d="${rings.map(q=>'M'+q.map(([a,b])=>r1(x+a*k)+' '+r1(y+b*k)).join('L')+'Z').join(' ')}" fill="${c}" fill-rule="evenodd"/>`;
/* P : 폭 10.6 · 높이 14, 획 3.2 · 위 2.8 구멍, ↗ 깎임 2.2(구멍 모서리와 2.8 떨어짐) */
export const PGLY=(c,x,y,h)=>GLY(c,x,y,h/14,[[0,0],[8.4,0],[10.6,2.2],[10.6,8.8],[3.2,8.8],[3.2,14],[0,14]],[[3.2,3],[7.4,3],[7.4,5.8],[3.2,5.8]]);
/* ABS 글자 셋(높이 10, 획 2.4~2.6) — 24px에서 읽히는지 검수판에서 판단 */
const BGLY=(c,x,y,h)=>GLY(c,x,y,h/10,[[0,0],[5.4,0],[6.8,1.4],[6.8,4.2],[6.2,4.8],[7.4,6],[7.4,10],[0,10]],[[2.6,2.4],[4.4,2.4],[4.4,3.8],[2.6,3.8]],[[2.6,6.1],[4.8,6.1],[4.8,7.6],[2.6,7.6]]);
const SGLY=(c,x,y,h)=>GLY(c,x,y,h/10,[[0,0],[5.6,0],[7,1.4],[7,2.4],[2.4,2.4],[2.4,3.8],[7,3.8],[7,10],[1.4,10],[0,8.6],[0,7.6],[4.6,7.6],[4.6,6.2],[0,6.2]]);
Object.assign(BODY,{
 brake:c=>RING(c)+`<path d="M22 16.5H26V24.5H22Z M22 27.5H26V31.5H22Z" fill="${c}"/>`,
 pb:c=>RING(c)+PGLY(c,18.3,16.5,15),
 abs:c=>RING(c,0,12,19.5)+AGLY(c,10.8,19,10)+BGLY(c,21.15,19,10)+SGLY(c,30.15,19,10)});
Object.assign(WARN,{brake:{n:'브레이크 계통 이상',c:TC.red},pb:{n:'주차 브레이크',c:TC.red},abs:{n:'ABS 이상',c:TC.amber}});
/* x,y = 왼쪽 위, z = 한 변 px */
export const tt=(n,x,y,z,c,cls='',kl='')=>`<g${cls?` class="${cls}"`:''}${kl?` stroke="#0B0C0D" stroke-width="${kl}" stroke-linejoin="round" paint-order="stroke"`:''} transform="translate(${r1(x)} ${r1(y)}) scale(${r1(z/48*1000)/1000})">${BODY[n](c)}</g>`;
/* 지시등 짝. sig = 'L' | 'R' | 'H'(비상등 = 둘 다). 꺼진 쪽은 그리지 않음 */
/* dim = 꺼진 쪽도 같은 자리에 아주 흐리게(PRND 꺼진 글자처럼) */
export const sig=(s,xl,xr,y,z,dim,kl)=>{const on=c=>s.sig&&s.sig!==c,OFF='#2A2E33';return (on('R')?tt('left',xl,y,z,TC.green,'bl',kl):dim?tt('left',xl,y,z,OFF):'')+(on('L')?tt('right',xr,y,z,TC.green,'bl',kl):dim?tt('right',xr,y,z,OFF):'')};
