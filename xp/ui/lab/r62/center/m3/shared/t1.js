/* r11 C — T1 평소 주행(지도 풀폭) · theme 'night'면 밤 판 */
window.T1 = function (theme) {
  const night = theme === 'night';
  const S = CMap.LEN - 1800;           // 다음 정차까지 1.8 km
  const toExit = Math.round((CMap.EX - S) / 10) * 10;
  OS.build({ mode: 'drive', theme, gear: 'D', time: '8:57', mid: '다음 정차 104동 앞 · 1.8 km · 9:02 도착', split: 1,
    nav(el, w, h) {
      const m = document.createElement('div'); m.className = 'fill'; el.appendChild(m);
      const cx = w * .33, cy = 505;    // 경로를 왼쪽으로 — 오른쪽 블록이 차게(왼쪽 아래 빈 땅 줄임)
      const r = CMap.render(m, { theme, W: w, H: h, mode: 'top', s: S, z: .72, labelBig: 20, labelSmall: 18, cx, cy,
        ribbon: { from: S, to: CMap.LEN, w: 15 }, lanes: false,
        labels: [{ at: CMap.at(CMap.EX), t: '중동IC', size: 22, dy: -10 }],
        keepOut: [[0, 0, 420, 240], [cx - 60, cy - 70, 120, 150]] });
      const dp = r.prj(CMap.D.stop), M = 44, px = Math.max(M, Math.min(w - M - 90, dp[0])), py = Math.max(52, Math.min(h - M, dp[1]));
      el.insertAdjacentHTML('beforeend', `<div style="position:absolute;left:${px - 28}px;top:${py - 28}px;width:56px;height:56px;border-radius:28px;background:${night ? '#F3F5F6' : '#16191C'};color:${night ? '#16191C' : '#fff'};display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 4px ${night ? '#121416' : '#fff'}">${OS.I('도착', 30)}</div>` + OS.mapText(px + 84, py, '104동'));
      el.insertAdjacentHTML('beforeend', `<img class="truck" src="../../../r6/shared/vehicle/truck_rear_top.png" style="left:${cx - 26}px;top:${cy - 74}px;width:52px">`
        + `<div class="turn" style="padding:22px 30px 26px"><div class="row" style="gap:16px">${OS.I('오른쪽 비스듬히', 80)}<div class="d" style="font-size:96px">${toExit}<small>m</small></div></div><div class="to" style="font-size:24px;color:var(--on);margin-top:10px">중동IC로 나가요</div></div>`);
    }
  });
};
