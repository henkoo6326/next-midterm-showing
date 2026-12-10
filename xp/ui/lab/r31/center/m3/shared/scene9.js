/* r9 주행 장면 공통 — C1 · C2 · C3 가 같이 씀
   zoom(): 갈림목 확대 3D(road3d9) + 표지 문(트러스 보 · 기둥 · 녹색 표지 2장)
   tmap(): 눕힌 평면 지도(heading-up) + 우리 탑차 렌더
   head(): 기어 · 아이콘 채우기
   (예시) 표지 글 「판교」 · 유도선 위치 · 연결로 벌림 과장 — r8 drive C와 같음
   경로 · 유도 띠 · 표지 화살 = 포인트 노랑(사용자 2026-12-03). 실제 노면 분홍은 글로만 */
(function () {
  function head(gear) {
    const g = document.getElementById('gear'); if (g) g.innerHTML = ['P', 'R', 'N', 'D'].map(x => `<span class="${x === gear ? 'on' : ''}">${x}</span>`).join('');
    document.querySelectorAll('[data-i]').forEach(el => { if (!el.querySelector('svg')) el.insertAdjacentHTML('afterbegin', NEXT50icon(el.dataset.i, +(el.dataset.s || 24))); });
  }
  function zoom(host, box, o = {}) {
    const W = box.clientWidth, Hh = box.clientHeight, sv = DR.EX - (o.back ?? 150);
    const z3 = R3.draw(box, Object.assign({ W, H: Hh, s: sv, F: 560, Hc: 8, back: 12, hy: 150, cx: W * .40, w0: 44, cmp: .34, splay: .16, lanePath: DR.lane, decel: true, truckLanes: true,
      lineW: .28, buildings: true, bScale: .6, barriers: true, lamp: true, poles: true, far: 520, fogH: 120,
      band: [{ from: sv + (o.flat ? -20 : 8), to: DR.BAND.to, mineFrom: DR.BAND.mineFrom, off: DR.bandOff, mine: true, color: DR.Y, w: o.bw || .62 }],
      ribbonW: o.bw || .62, routeEnd: DR.EX + 300, truck: DR.TRUCK, truckAhead: 4, camX: DR.L4, truckW: 2.5, truckSquash: 1 }, o.r3 || {}));
    if (o.flat) { const [fx, fy, fh, ff] = o.flat; host.insertAdjacentHTML('beforeend', `<div class="gs" style="left:${fx}px;top:${fy}px;height:${fh}px;font-size:${ff}px;transform:translateX(-50%);z-index:4">중동(상동)<span class="ar" style="color:${DR.Y}">${NEXT50icon('오른쪽 비스듬히', ff + 4)}</span></div>`); return z3; }
    // 표지 문: 판이 보에 매달림(보가 판 위 1/5 쯤을 지남). 왼쪽 = 본선 판교(흰 직진), 오른쪽 = 연결로 중동(상동)(노랑 화살)
    const sg = DR.EX - (o.sign ?? 122), Lp = z3.P(sg, -R3.HALF - 1.4, 8.4), Rp = z3.P(sg, R3.HALF + 5, 8.4);
    const g0 = z3.P(sg, -R3.HALF - 1.4, 0), g1 = z3.P(sg, R3.HALF + 5, 0), mid = z3.P(sg, R3.HALF - .4, 8.4);
    const bh = o.bh ?? 52, by = Lp[1] - 24, k = z3.scaleAt(sg, 0), pw = Math.max(6, k * .35), lw = o.lw ?? 150;
    const bw = Rp[0] - Lp[0] + 16;
    host.insertAdjacentHTML('beforeend', `<div class="gantry" style="left:${box.offsetLeft}px;top:${box.offsetTop}px">`
      + `<div class="post" style="left:${Lp[0] - pw / 2}px;top:${Lp[1] - 4}px;width:${pw}px;height:${g0[1] - Lp[1] + 4}px"></div><div class="post" style="left:${Rp[0] - pw / 2}px;top:${Rp[1] - 4}px;width:${pw}px;height:${g1[1] - Rp[1] + 4}px"></div>`
      + `<svg class="beam" style="left:${Lp[0] - 8}px;top:${Lp[1] - 14}px" width="${bw}" height="18" viewBox="0 0 ${bw} 18"><rect width="${bw}" height="3" fill="#4A5056"/><rect y="15" width="${bw}" height="3" fill="#3A3F44"/>`
      + Array.from({ length: Math.floor((bw - 16) / 14) }, (_, i) => `<path d="M${8 + i * 14} 3L${15 + i * 14} 15L${22 + i * 14} 3" stroke="#353A3E" stroke-width="2" fill="none"/>`).join('') + `</svg>`
      + (o.one ? '' : `<div class="gs" style="left:${mid[0] - 10 - lw}px;top:${by}px;width:${lw}px;height:${bh}px;font-size:24px;opacity:.78">판교<span class="ar" style="margin-left:auto">${NEXT50icon('직진', 28)}</span></div>`)
      + `<div class="gs" style="left:${mid[0] + 2}px;top:${by}px;height:${bh}px;font-size:${o.fs || 24}px${o.one ? ';transform:translateX(-50%)' : ''}">중동(상동)<span class="ar" style="color:${DR.Y}">${NEXT50icon('오른쪽 비스듬히', 28)}</span></div></div>`);
    return z3;
  }
  function tmap(box, cv, o = {}) {
    const st = DR.S.k2;
    HWY.tilted(box, Object.assign({ s: st.s, z: 3, carY: box.clientHeight * .8, tilt: 58, persp: 760, over: 2.6, deep: 3.4, below: 80, lanes: true, lanePath: DR.lane2D, decel: { from: DR.EX - 230, to: DR.EX + 4 },
      band: [{ from: DR.BAND.from, to: DR.BAND.to, mine: true, color: DR.Y, w: 4.4, off: DR.band2D, chev: 12 }], ribbonW: 4.4, routeEnd: DR.LEN, pins: [['me', HWY.offAt(st.s, DR.L3)]] }, o));
    const me = HWY.pinXY(box, 'me', cv), tw = o.tw ?? 34;
    cv.insertAdjacentHTML('beforeend', `<img src="${DR.TRUCK}" alt="우리 차 1톤 탑차" style="position:absolute;z-index:${o.tz ?? 6};left:${me[0] - tw / 2}px;top:${me[1] - tw * .76}px;width:${tw}px;height:${tw * 2}px;filter:drop-shadow(0 6px 6px rgba(0,0,0,.8))">`);
    return me;
  }
  window.SC9 = { head, zoom, tmap };
})();
