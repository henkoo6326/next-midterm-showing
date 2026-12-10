/* r8 drive 공통 — 시나리오 수치 · 표지판 · 작은 부품
   시나리오(예시): 캠프 → 수도권제1순환고속도로 남쪽 방향(본선 4차로 · 최고 100, OSM) → 중동IC 「중동(상동)」 진출 → 순환서로 → 길주로 → 104동
   K1 = 다음 정차 1.8 km(05 결정) · K2 = 갈림길 300 m 전(02 결정) · T1 = K2와 같은 순간 */
(function () {
  const H = window.HWY, EX = H.EX, LEN = H.LEN;
  const L3 = H.laneOff(3), L4 = H.laneOff(4), DEC = L4 + 3.6;
  const S = {
    k1: { s: LEN - 1800, spd: 88, lim: 100 },
    k2: { s: EX - 300, spd: 82, lim: 100 },
  };
  S.k1.toExit = Math.round((EX - S.k1.s) / 10) * 10;            // 중동IC 진출까지
  S.k2.toStop = (Math.round((LEN - S.k2.s) / 100) / 10).toFixed(1); // 다음 정차까지 km
  // 우리 차 차로: 3차로(화물차 = 오른쪽 차로) → 진출 앞 4차로 → 감속차로 → 노즈 지나 연결로
  const lane = H.lanePlan([[EX - 300, L3], [EX - 240, L4], [EX - 70, L4], [EX - 5, DEC], [EX, DEC], [EX + .5, 0]]);
  // 유도선이 칠해진 차로: 4차로 → 노즈 앞에서 감속차로 → 연결로
  const bandOff = H.lanePlan([[EX - 330, L4], [EX - 70, L4], [EX - 5, DEC], [EX, DEC], [EX + .5, 0]]);
  // 유도선 (예시): 매뉴얼 2.3.5 나 「진출로 감속차로 시점 전방 100 m부터 진출 지점(노즈) 통과 후 10 m까지」를 화면에선 노즈 뒤로 길게 이어 그림
  // 평면 지도(실제 모양 그대로)용: 노즈 뒤에서 천천히 연결로 가운데로
  const lane2D = H.lanePlan([[EX - 300, L3], [EX - 240, L4], [EX - 70, L4], [EX - 5, DEC], [EX + 40, DEC], [EX + 260, 0]]);
  const band2D = H.lanePlan([[EX - 330, L4], [EX - 70, L4], [EX - 5, DEC], [EX + 40, DEC], [EX + 260, 0]]);
  const BAND = { from: EX - 330, to: EX + 160, mineFrom: EX - 240, off: bandOff };
  // r9: 포인트 노랑 하나로(사용자 2026-12-03 「우리 포인트 컬러는 노란색」). 경로 · 유도 띠 · 표지 화살 = 노랑
  const Y = '#FFD400';
  // 고속도로 녹색 표지판 문법: 녹색 판 + 흰 글 + 화살표(유도선 색, 매뉴얼 2.3.8)
  function sign(o = {}) {
    const fs = o.fs || 28, ic = o.ic || 32;
    return `<div class="gsign${o.cls ? ' ' + o.cls : ''}" style="--fs:${fs}px">`
      + (o.ref ? `<span class="gref">${o.ref}</span>` : '')
      + `<b>${o.t || '중동(상동)'}</b>`
      + `<span class="garr" style="color:${o.col || Y}">${NEXT50icon(o.arrow || '오른쪽 비스듬히', ic)}</span></div>`;
  }
  const CSS = `
  .gsign { display: inline-flex; align-items: center; gap: 12px; padding: 8px 14px 8px 18px; border-radius: 4px; background: #0E6B47; box-shadow: inset 0 0 0 2px rgba(243,245,246,.9), 0 6px 14px rgba(0,0,0,.45); color: #F3F5F6; white-space: nowrap; }
  .gsign b { font-size: var(--fs); font-weight: 600; line-height: 1.2; letter-spacing: -0.02em; }
  .gsign .garr { display: inline-flex; padding: 2px; border-radius: 4px; background: #0A0B0C; }
  .gsign .gref { display: inline-grid; place-items: center; min-width: 34px; height: 34px; border-radius: 4px; background: #F3F5F6; color: #0E6B47; font-size: 22px; font-weight: 600; }
  .gbar { display: inline-block; width: 44px; height: 14px; border-radius: 4px; background: ${Y}; vertical-align: middle; }
  .ex-note { position: absolute; z-index: 6; font-size: 24px; line-height: 32px; color: #A3AAB1; white-space: nowrap; }
  `;
  document.head.insertAdjacentHTML('beforeend', `<style>${CSS}</style>`);
  window.DR = { S, lane, bandOff, lane2D, band2D, BAND, Y, sign, L3, L4, DEC, EX, LEN, TRUCK: '../../../r6/shared/vehicle/truck_rear_top.png', TRUCK34: '../../../r6/shared/vehicle/truck_34.png' };
})();
