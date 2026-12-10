/* r9 정차(T3) 내용 — r7 R7.D.T3 · 02 화면설계 사양 · 05 결정과 같은 글을 새 크기 단계로
   T3 = 104동 앞에 도착(P). 업무 버튼은 화면에 하나(노랑 면 + 검은 글), 경로 · 걷는 길은 노랑 선 */
(function () {
  const ic = (n, s) => window.NEXT50icon(n, s);
  const P = {
    jd: (o = {}) => `<div class="jd"><p class="k">공동현관까지 걸어서</p><p class="v"><b data-walk>45</b><span>m</span></p><p class="to">104동 서쪽 공동현관</p>${o.noS ? '' : '<p class="s">동 2개 · 10가구 · 상자 13개</p>'}</div>`,
    btn: () => `<div class="bt" role="button">${ic('도착', 24)}세운 곳 바꾸기</div>`,
    list: (o = {}) => `<div class="ls"><h2>이번 정차 동 순서</h2><ul><li><b>104동</b><span>서쪽 공동현관</span><span class="f">누를 층 12 · 8 · 3</span></li><li class="nx"><b>105동</b><span>4가구</span><span class="f">누를 층 2 · 5 · 7</span></li></ul></div>`,
    next: (o = {}) => o.two ? `<p class="nxs">다음 정차 중동 그린타운</p><p class="nxs"><span class="ng">${ic('높이 제한', 20)}</span>높이 제한 <em>2.3 m</em></p>`
      : `<p class="nxs">다음 정차 중동 그린타운 · <span class="ng">${ic('높이 제한', 20)}</span>높이 제한 <em>2.3 m</em></p>`,
    foot: () => `<p class="tS t2 nw">1회전 정차 <b style="color:var(--t1);font-weight:600">1</b> / 12</p>`,
    memo: () => `<img src="../../../img/mj/bg_arrive.jpg" alt="104동 서쪽 공동현관" style="object-position:50% 62%"><div class="tx"><p>공동현관 메모</p><b>경비실 옆 통로로 들어가요</b></div>`,
  };
  // 정차 지도: r6 park()(OSM 상동 · 104동 · 공동현관 · 걷는 길) + 칩 · 동 이름
  function map(box, cv, o = {}) {
    const C = NextR6Center, W = box.clientWidth, H = box.clientHeight;
    const r = C.park(box, W, H, { ax: o.ax ?? W * .5, ay: o.ay ?? H * .55, zoom: o.zoom || 2.6, target: '104' });
    const w = cv.querySelector('[data-walk]'); if (w) w.textContent = r.walk;
    return new Promise(res => requestAnimationFrame(() => {
      const [mx, my] = C.toCanvas(r.svg, cv, r.mid[0], r.mid[1]), [bx, by] = C.toCanvas(r.svg, cv, r.bldg[0], r.bldg[1]);
      cv.insertAdjacentHTML('beforeend', `<span class="mk chip" style="left:${mx + (o.chipDx ?? 56)}px;top:${my + (o.chipDy ?? 0)}px">${r.walk} m</span><span class="mk blabel" style="left:${bx}px;top:${by}px">104동</span>`);
      res(r); }));
  }
  window.T3 = { P, map };
})();
