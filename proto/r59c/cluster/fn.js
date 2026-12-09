/* r50 아래 기능 아이콘 : NEXT 아이콘처럼 48 격자 · 굵기 4 · 각진 끝 */
const r1=v=>Math.round(v*100)/100,S=c=>`fill="none" stroke="${c}" stroke-width="4" stroke-linejoin="miter" stroke-linecap="butt"`;
/* r58 NEXT 다듬기 : tt.js와 같은 규칙(획 4 · 끝 자름 · ↗↙ 깎임 · 기운 획 4.4 · 틈 4) */
const SK=(c,w=4)=>`fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="miter" stroke-miterlimit="8" stroke-linecap="butt"`;
const A=(c,x,y,h)=>{const k=h/16,P=(a,b)=>`${r1(x+a*k)} ${r1(y+b*k)}`;return `<path d="M${P(0,16)}L${P(5.4,0)}L${P(8.6,0)}L${P(14,16)}L${P(10.2,16)}L${P(9.2,12.6)}L${P(4.8,12.6)}L${P(3.8,16)}Z M${P(5.8,9.6)}L${P(8.2,9.6)}L${P(7,5.6)}Z" fill="${c}" fill-rule="evenodd"/>`};
const arc=(cx,cy,r,a0,a1)=>{const P=a=>`${r1(cx+r*Math.cos(a*Math.PI/180))} ${r1(cy+r*Math.sin(a*Math.PI/180))}`;return `M${P(a0)}A${r} ${r} 0 ${Math.abs(a1-a0)>180?1:0} 1 ${P(a1)}`};
const FB={
 /* 크루즈 : 270° 눈금 호(아래가 열림) + ↗ 45° 바늘 + 네모 축. 시각 보정 : 아래가 비어 무게중심이 위로 떠서 3.5 내림 */
 cc:c=>`<path d="${arc(24,27.5,18,135,405)}" ${SK(c)}/><path d="M24 27.5L33.5 18" ${SK(c,4.4)}/><path d="M20.5 24H27.5V31H20.5Z" fill="${c}"/>`,
 /* 차로 유지 : 양쪽 차선(기운 획 4.4) + 가운데 탑차 = 상자 면(↗↙ 깎임). 24px에서 선 상자는 숫자 0처럼 읽혀 면으로 */
 lka:c=>`<path d="M6 44L15 4 M42 44L33 4" ${SK(c,4.4)}/><path d="M17 17H27.5L31 20.5V36H20.5L17 32.5Z" fill="${c}"/>`,
 /* 오토홀드 : 원 + 안의 A + 양옆 괄호 호. NEXT 확인처럼 ↗에 틈을 냈더니 24px에서 「@」로 읽혀 닫은 원으로 */
 ah:c=>`<circle cx="24" cy="24" r="12" ${SK(c)}/><path d="${arc(24,24,19.5,140,220)} ${arc(24,24,19.5,-40,40)}" ${SK(c)}/>`+A(c,18.3,17.5,13),
 /* 주차 센서 : 위 탑차 상자 면(차로 유지와 같은 모양) + 아래로 퍼지는 동심 호 둘(NEXT 소리 물결과 같은 호) */
 ps:c=>`<path d="M15 6H29.5L33 9.5V23H18.5L15 19.5Z" fill="${c}"/><path d="${arc(24,15,17,50,130)} ${arc(24,15,27,58,122)}" ${SK(c)}/>`};
export const FN={cc:'크루즈',lka:'차로 유지',ps:'주차 센서',ah:'오토홀드'};
export const fn=(n,x,y,z,c)=>`<g transform="translate(${r1(x)} ${r1(y)}) scale(${r1(z/48*1000)/1000})">${FB[n](c)}</g>`;
