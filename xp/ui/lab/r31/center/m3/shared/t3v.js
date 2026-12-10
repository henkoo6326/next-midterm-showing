/* r12 M3 — T3 정차 세 안
   A 정리형: 가는 지도 띠 + 큰 문장(문 아이콘은 한 단 낮춤)
   B 사진형: 공동현관 사진이 카드 바탕, 글은 왼쪽
   C 지도형: 지도를 넓히고 업무 카드에 동 순서 */
(function () {
  /* 길주로 서쪽 차로(OSM 실제 선 [170,-264], 방향 -172°) 가장자리에 차를 세움. 공동현관은 거기서 45 m(예시 위치) */
  const CAR = [170, -267], DOOR = [139, -299.6], HD = -172 * Math.PI / 180;
  const IMG = '../../../img/v7/src_arrive.jpg';
  /* 지도: 차가 선 방향(길주로 서쪽)이 위. 탑차가 길과 나란히 서고 공동현관은 오른쪽 앞 */
  function map(el, w, h, z, cx, cy, labels) {
    const m = document.createElement('div'); m.className = 'fill'; el.appendChild(m);
    const r = CMap.render(m, { theme: 'night', W: w, H: h, mode: 'top', center: CAR, heading: HD, z, cx, cy, autoLabels: !!labels, labelBig: 24, labelSmall: 20, keepOut: [[cx - 70, cy - 90, 140, 180]],
      extra: ({ loc, prj }) => { let s = ''; const n = Math.max(8, Math.round(65 * z / 17));
        for (let i = 1; i < n; i++) { const t = i / n; if (t < .2) continue; const q = prj(loc([CAR[0] + (DOOR[0] - CAR[0]) * t, CAR[1] + (DOOR[1] - CAR[1]) * t])); s += `<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="5" fill="#FFD400" stroke="#0E1012" stroke-width="1.5"/>`; } return s; } });
    const d = r.prj(DOOR), c = r.prj(CAR), tw = Math.max(44, Math.min(64, 8 * z));
    el.insertAdjacentHTML('beforeend', `<div style="position:absolute;left:${d[0] - 28}px;top:${d[1] - 28}px;width:56px;height:56px;border-radius:28px;background:#F3F5F6;color:#16191C;display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 4px #0E1012">${OS.I('공동현관', 32)}</div>`
      + `<img class="truck" src="img/truck.png" style="left:${c[0] - tw / 2}px;top:${c[1] - tw}px;width:${tw}px">`);
    return { d, c };
  }
  const head = (pad, notice) => `<div class="row" style="justify-content:space-between"><div class="k">104동 앞에 왔어요</div>${notice ? `<div class="row" style="font-size:24px;color:var(--ink2);gap:10px">${OS.I('알림', 26)}<span>운전하는 동안 온 안내가 2건 있어요</span></div>` : ''}</div>`;
  const say = `<div class="h" style="font-size:44px"><span class="g">104동 서쪽</span><br>공동현관으로 걸어가요</div>`;
  const main = `<div class="row" style="margin-top:14px;gap:40px;align-items:flex-end"><div class="big" style="font-size:96px">45<span style="font-size:44px;margin-left:8px">m</span></div><div class="btn b56" style="margin-bottom:10px">${OS.I('도착', 24)}세운 곳 바꾸기</div></div>`;
  const base = { mode: 'park', gear: 'P', time: '9:02', mid: '1회전 · 정차 1 / 12' };

  const only = `<div class="big" style="font-size:96px;margin-top:28px">45<span style="font-size:44px;margin-left:8px">m</span></div>`;
  window.T3V = {
    M(drag) { OS.build(Object.assign({}, base, drag ? { split: .3, drag: true, mid: '손잡이를 놓으면 지도가 38 %로 넓어져요' } : { split: .2 }, {
      nav(el, w, h) { map(el, w, h, 2.9, w * .26, h * .62); },
      work(el, w) { el.innerHTML = `<div class="w" style="padding:36px 44px">${say}${only}
        ${OS.aux(['상자 9개', '누를 층 12 · 8 · 3'], 'left:44px;bottom:84px')}${OS.aux(['<span class="g">다음 105동 · 상자 4개</span>'], 'left:44px;bottom:44px')}</div>
        <div class="art" style="right:${drag ? 28 : 64}px;bottom:-64px">${OS.art('공동현관', 400)}</div>`; } })); },
    A() { OS.build(Object.assign({}, base, { split: .2,
      nav(el, w, h) { map(el, w, h, 2.9, w * .26, h * .62); },
      work(el, w) { el.innerHTML = `<div class="w" style="padding:36px 44px">${head(0, 1)}${say}${main}
        ${OS.aux(['상자 9개', '누를 층 12 · 8 · 3'], 'left:44px;bottom:84px')}${OS.aux(['<span class="g">다음 105동 · 상자 4개</span>'], 'left:44px;bottom:44px')}</div>
        <div class="art soft" style="right:36px;bottom:-64px">${OS.art('공동현관', 360)}</div>`; } })); },
    B(drag) { OS.build(Object.assign({}, base, drag ? { split: .34, drag: true, mid: '손잡이를 놓으면 지도가 38 %로 넓어져요' } : { split: .2 }, {
      nav(el, w, h) { map(el, w, h, 2.9, w * .26, h * .62); },
      work(el, w) { el.innerHTML = `<div class="pic"><img src="${IMG}" alt=""></div><div class="w" style="padding:36px 44px">${head(0, 0)}${say}${main}
        ${OS.aux(['상자 9개', '누를 층 12 · 8 · 3'], 'left:44px;bottom:84px')}${OS.aux(['<span class="g">다음 105동 · 상자 4개</span>'], 'left:44px;bottom:44px')}
        <div class="memo">${OS.I('공동현관', 26)}<span>경비실 옆 통로로 들어가요</span></div></div>`; } })); },
    C() { OS.build(Object.assign({}, base, { split: .5,
      nav(el, w, h) { map(el, w, h, 5, w * .3, h * .7, 1); },
      work(el, w) { el.innerHTML = `<div class="w" style="padding:36px 40px">${head(0, 0)}${say}${main}
        <div class="ord"><div class="o on"><b>104동</b><span>상자 9개</span><span>12 · 8 · 3층</span></div><div class="o"><b>105동</b><span>상자 4개</span><span>2 · 5 · 7층</span></div></div>
        ${OS.aux([`${OS.I('공동현관', 26)}경비실 옆 통로로 들어가요`], 'left:40px;bottom:36px')}</div>`; } })); },
  };
})();
