/* r9 C1-a 디벨롭 — 주행 중 내비가 주인 판(사용자 2026-12-03 「주행중일 때 그래도 네비게이션이 더 잘 보여야」)
   상황 두 장: K1 = 평소(다음 정차 1.8 km, 중동IC까지 960 m) · K2 = 갈림목 300 m 전
   1 떠 있는 판단 묶음 · 2 확대가 지도 위로 펼쳐짐 · 3 상황별 비율 바꿈 · 4 판단 띠
   내비 면적 = [data-nav] 칸(판 안으로 자름)에서 [data-ov](판단 카드 · 띠)를 뺀 넓이 ÷ 화면, window.NAVR 로 냄 */
(function () {
  const ic = (n, s) => NEXT50icon(n, s);
  const PW = 1176, PH = 652;
  const K = {
    K1: () => ({ s: DR.S.k1.s, mid: '', exit: DR.S.k1.toExit }),
    K2: () => ({ s: DR.S.k2.s, mid: `다음 정차 <b>${DR.S.k2.toStop} km</b> · 104동까지` }),
  };
  // 판단 묶음 글
  const J = {
    K1: (o = {}) => `<p class="k">다음 정차</p><p class="v"><b>1.8</b><span>km</span></p><p class="to">104동까지</p>${o.noS ? '' : '<p class="s">9:02 도착</p>'}`,
    K2: (o = {}) => `<div class="tbt"><div class="r1"><span class="ic">${ic('오른쪽 비스듬히', 48)}</span><b class="tN">300</b><span class="u">m</span></div><p class="r2 tH">중동IC로 나가요</p>${o.noS ? '' : '<p class="r3 tB">4차로 분홍 유도선 따라가요</p>'}</div>`,
  };
  // 눕힌 지도: 판 안 x 위치(carX)에 우리 차, s 는 상황별
  function tmap(host, cv, s, o = {}) {
    const x = o.x ?? 0, w = o.w ?? PW, carX = o.carX ?? w * .5;
    host.insertAdjacentHTML('beforeend', `<div class="m" data-nav style="left:${x}px;top:0;width:${w}px;height:${PH}px"><div class="mi" style="position:absolute;top:0;height:${PH}px;left:${carX - w}px;width:${2 * w}px"></div></div>`);
    const box = host.querySelector('.m:last-of-type .mi');
    HWY.tilted(box, Object.assign({ s, z: 2.2, carY: PH * .8, tilt: 56, persp: 900, over: 2.2, deep: 3.4, below: 70, lanes: true, lanePath: DR.lane2D, decel: { from: DR.EX - 230, to: DR.EX + 4 },
      band: [{ from: DR.BAND.from, to: DR.BAND.to, mine: true, color: DR.Y, w: 4.4, off: DR.band2D, chev: 12 }], ribbonW: 4.4, routeEnd: DR.LEN, pins: [['me', HWY.offAt(s, DR.lane2D(s))]] }, o.map || {}));
    const me = HWY.pinXY(box, 'me', cv), tw = o.tw ?? 38;
    cv.insertAdjacentHTML('beforeend', `<img src="${DR.TRUCK}" alt="우리 차 1톤 탑차" style="position:absolute;z-index:6;left:${me[0] - tw / 2}px;top:${me[1] - tw * .76}px;width:${tw}px;height:${tw * 2}px;filter:drop-shadow(0 6px 6px rgba(0,0,0,.8))">`);
  }
  // 평소(K1) 지도: 상동 OSM 도시 지도(r6 drive, 경로 = 노랑) — 고속도로 조각 데이터(hwy-data)는 갈림목 둘레만 있어서 1.8 km 앞 평소 화면엔 이 지도를 씀
  function cmap(host, cv, o = {}) {
    const x = o.x ?? 0, w = o.w ?? PW, carX = o.carX ?? w * .5, IH = Math.round(PH * 1.9), IW = Math.round(Math.max(w, PW * .6) * 2.2), dx = (IW - w) / 2, cxi = carX + dx;
    host.insertAdjacentHTML('beforeend', `<div class="m" data-nav style="left:${x}px;top:0;width:${w}px;height:${PH}px"><div class="ci" style="position:absolute;left:${-dx}px;top:${PH - IH + 60}px;width:${IW}px;height:${IH}px;transform-origin:${cxi}px ${IH * .86}px;transform:perspective(1100px) rotateX(${o.tilt ?? 38}deg)"></div></div>`);
    const box = host.querySelector('.m:last-of-type .ci');
    const svg = NextR6Center.drive(box, IW, IH, { progress: .25, zoom: o.zoom || 2.2, route: 14, carX: cxi, carY: IH * .86, marker: true, ahead: true });
    const car = svg.querySelector('.nx-sangdong-vehicle'); const b = car.getBoundingClientRect(), c = cv.getBoundingClientRect(), k = c.width / 1280;
    car.style.opacity = 0;
    const cx = (b.left + b.width / 2 - c.left) / k, cy = (b.top + b.height / 2 - c.top) / k, tw = o.tw ?? 38;
    cv.insertAdjacentHTML('beforeend', `<img src="${DR.TRUCK}" alt="우리 차 1톤 탑차" style="position:absolute;z-index:6;left:${cx - tw / 2}px;top:${cy - tw * .9}px;width:${tw}px;height:${tw * 2}px;filter:drop-shadow(0 6px 6px rgba(0,0,0,.8))">`);
  }
  function zoomIn(host, x, y, w, h, r3, cls = '') {
    host.insertAdjacentHTML('beforeend', `<div class="z ${cls}" data-nav style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"></div>`);
    const z = host.querySelector('.z:last-of-type');
    SC9.zoom(host, z, { r3: Object.assign({ F: 620, hy: 140, cx: w * .56 }, r3 || {}), lw: 150 });
    // 표지 문은 host 기준 좌표라 z 위치만큼 밀어 줌
    const g = host.querySelector('.gantry:last-of-type'); g.style.left = x + 'px'; g.style.top = y + 'px';
    return z;
  }
  const card = (host, x, y, w, html, cls = '') => host.insertAdjacentHTML('beforeend', `<div class="jc ${cls}" data-ov style="left:${x}px;top:${y}px;width:${w}px">${html}</div>`);

  const V = {
    // 1 떠 있는 판단 묶음: 평소 = 지도가 판 전체, 갈림목 = 3D 확대가 판 전체. 판단 묶음은 운전석 쪽 위 작은 카드
    1(np, cv, S, k) {
      if (S === 'K1') { cmap(np, cv, { carX: PW * .56 }); card(np, 24, 32, 300, J.K1()); }
      else { zoomIn(np, 0, 0, PW, PH, { cx: PW * .58 }); card(np, 24, 32, 420, J.K2()); }
    },
    // 2 확대가 지도 위로 펼쳐짐: 지도는 두 장 모두 판 전체, 갈림목에서 확대 카드가 오른쪽 위에 열림. 판단 카드는 작게(보조 없음)
    2(np, cv, S, k) {
      if (S === 'K1') cmap(np, cv, { carX: PW * .5 }); else tmap(np, cv, k.s, { carX: PW * .24, map: { z: 3 } });
      if (S === 'K1') card(np, 24, 32, 260, J.K1({ noS: true }));
      else { np.insertAdjacentHTML('beforeend', `<div class="zc" style="left:${PW - 24 - 700}px;top:32px;width:700px;height:460px"></div>`);
        const zc = np.querySelector('.zc'); zoomIn(zc, 0, 0, 700, 460, { F: 520, hy: 120, cx: 700 * .42 }); zc.querySelector('.z').removeAttribute('data-nav'); zc.dataset.nav = '';
        card(np, 24, 32, 380, J.K2({ noS: true })); }
    },
    // 3 상황별 비율: 평소 = 지도 72 | 판단 칸 28, 갈림목 = 지도 38 | 확대 62 로 뒤집힘. 판단 묶음은 지도 칸 위
    3(np, cv, S, k) {
      if (S === 'K1') { const mw = Math.round(PW * .72); cmap(np, cv, { w: mw, carX: mw * .55 });
        // 평소엔 판단 묶음이 지도 위에 뜨지 않고 오른쪽 칸(28)에 자리 잡음 — 주행 중 센터는 지도 + 카드 하나(01 규칙)
        np.insertAdjacentHTML('beforeend', `<div class="split" style="left:${mw}px"></div><div class="gl jcol" data-ov style="left:${mw + 2}px;width:${PW - mw - 2}px;top:0;bottom:0"><div class="jc" style="position:static;background:none;box-shadow:none;padding:0">${J.K1()}</div></div>`); }
      else { const mw = Math.round(PW * .38); tmap(np, cv, k.s, { w: mw, carX: mw * .5, map: { z: 3 } });
        np.insertAdjacentHTML('beforeend', `<div class="split" style="left:${mw}px"></div>`); zoomIn(np, mw + 2, 0, PW - mw - 2, PH, { cx: (PW - mw) * .42, F: 600 });
        card(np, 20, 28, mw - 40, J.K2()); }
    },
    // 4 판단 띠: 판 위쪽 띠 한 줄(숫자 · 판단 글 · 보조), 아래는 평소 = 지도, 갈림목 = 3D 확대가 판 폭 전체
    4(np, cv, S, k) {
      const bh = 96;
      if (S === 'K1') { cmap(np, cv, { carX: PW * .5 });
        np.insertAdjacentHTML('beforeend', `<div class="band" data-ov><span class="k tB t2 nw">다음 정차</span><b class="tN">1.8</b><span class="u">km</span><span class="tH nw">104동까지</span><span class="sub">9:02 도착</span></div>`); }
      else { zoomIn(np, 0, 0, PW, PH, { cx: PW * .56, hy: 170 });
        np.insertAdjacentHTML('beforeend', `<div class="band" data-ov><span class="ic">${ic('오른쪽 비스듬히', 48)}</span><b class="tN">300</b><span class="u">m</span><span class="tH nw">중동IC로 나가요</span><span class="sub">4차로 분홍 유도선 따라가요</span></div>`); }
      np.querySelectorAll('.m, .z').forEach(e => { if (!e.closest('.zc')) { e.style.top = '0px'; } });
    },
  };

  function navRatio(cv) {
    const c = cv.getBoundingClientRect(), k = c.width / 1280, R = e => { const b = e.getBoundingClientRect(); return [(b.left - c.left) / k, (b.top - c.top) / k, (b.right - c.left) / k, (b.bottom - c.top) / k]; };
    const np = R(document.getElementById('np')), nav = [...cv.querySelectorAll('[data-nav]')].map(R), ov = [...cv.querySelectorAll('[data-ov]')].map(R);
    const inn = (p, r) => p[0] >= r[0] && p[0] < r[2] && p[1] >= r[1] && p[1] < r[3];
    let a = 0, b = 0, n = 0;
    for (let y = 2; y < 720; y += 4) for (let x = 2; x < 1280; x += 4) { n++; const p = [x, y]; if (!inn(p, np) || !nav.some(r => inn(p, r))) continue; a++; if (!ov.some(r => inn(p, r))) b++; }
    return { withOverlay: +(100 * a / n).toFixed(1), clear: +(100 * b / n).toFixed(1) };
  }

  function run(v, S) {
    const cv = document.querySelector('.cv'); cv.dataset.s = 'T1'; cv.dataset.k = S;
    const k = K[S]();
    cv.innerHTML = `<div class="dock thin" id="dock" aria-label="기본 기능"></div>
      <div class="st"><p class="gear" id="gear"></p><p class="mid">${k.mid}</p><p class="rt"><span class="cn"><span data-i="신호" data-s="24"></span>폰 연결됨</span><span>${S === 'K1' ? '8:55' : '8:58'}</span></p></div>
      <section class="pn np" id="np"></section>`;
    SC9.head('D');
    DK9.build(document.getElementById('dock'), ['plus', 'temp', 'minus', '|', 'defrost', '|', 'sound', '|', 'phone']);
    document.fonts.ready.then(() => {
      const np = document.getElementById('np');
      V[v](np, cv, S, k);
      MF9.box(np, { t: 3, col: '#A3AAB1' });   // 주인 판 = 내비 판
      window.NAVR = navRatio(cv);
      document.body.dataset.ready = 1;
    });
  }
  window.C1AN = { run, V, navRatio };
})();
