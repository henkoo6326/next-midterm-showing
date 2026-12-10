/* r9 c1a3 디벨롭(c1a3a ~ c1a3e) — 「상황 → 비율」 규칙이 시안마다 다름
   상황: P 평소(r7 T1 도시 경로 · 다음 정차 1.8 km, 예시) · A 갈림목 1 km 전(중동IC 960 m, 고속도로) · B 갈림목 300 m 전 · T3 정차(104동 앞)
   위계형: 주인 판 하나만 상자 실루엣 + 한 단 밝은 면 + 밝은 선 3px, 나머지 판은 반경 12
   판 배치표 L 은 index.html 의 비율 띠 그림에도 그대로 쓰여요(같은 숫자) */
(function () {
  const ic = (n, s) => NEXT50icon(n, s);
  const PX = 92, PY = 56, PW = 1176, PH = 652;
  // 판 안 칸: t = city(도시 지도) · hwy(고속도로 눕힌 지도) · zoom(갈림목 3D) · zoomJ(3D + 판단 띠 흡수) · judge(판단 칸) · stop(다음 정차 묶음 + 사진)
  // x · w · y · h 는 판 대비 %(합 100), 세로 분할이면 y/h 생략
  const L = {
    a: { name: '3단 세로 비율', rule: '확대가 가운데에서 자라고 판단 칸은 끝까지 오른쪽 독립',
      P: [['city', 0, 72], ['judge', 72, 28]], A: [['hwy', 0, 46], ['zoom', 46, 30], ['judge', 76, 24]], B: [['hwy', 0, 22], ['zoom', 22, 52], ['judge', 74, 26]], T3: 'L34',
      move: 'A: 판단 칸은 그대로, 지도 오른쪽 끝에서 확대 칸이 0 → 30 %로 0.4초 동안 벌어짐 · B: 지도가 왼쪽으로 22 %까지 밀리며 확대가 52 %로 0.4초' },
    b: { name: '아래에서 올라오는 확대', rule: '판단 띠는 판 위쪽에 고정, 확대가 판 아래에서 위로 올라오며 지도를 위로 밀어 올림(가로 분할)',
      P: [['band'], ['city', 0, 100, 15, 85]], A: [['band'], ['hwy', 0, 100, 15, 60], ['zoom', 0, 100, 75, 25]], B: [['band'], ['hwy', 0, 100, 15, 30], ['zoom', 0, 100, 45, 55]], T3: 'H',
      move: 'A: 확대가 판 아래 가장자리에서 25 %까지 0.4초 동안 올라옴 · B: 55 %까지 더 올라오고 지도는 위로 30 %만 남음' },
    c: { name: '운전석 쪽에서 열림', rule: '왼쪽(운전석 쪽) 판단 칸이 자라서 확대가 되고, 판단 묶음은 확대 안으로 흡수',
      P: [['judge', 0, 28], ['city', 28, 72]], B: [['zoomJ', 0, 62], ['hwy', 62, 38]], T3: 'L34',
      move: 'B: 왼쪽 판단 칸이 오른쪽으로 0.5초 동안 28 → 62 %까지 넓어지며 3D 확대로 바뀌고, 판단 글은 확대 위쪽 띠로 그대로 남음' },
    d: { name: '흡수 후 정차에 다시 뒤집힘', rule: '오른쪽 판단 칸이 갈림목에 확대 안으로 흡수, 정차하면 판단이 66 %로 다시 커짐',
      P: [['city', 0, 72], ['judge', 72, 28]], B: [['hwy', 0, 38], ['zoomJ', 38, 62]], T3: 'R66',
      move: 'B: 판단 칸이 왼쪽으로 0.5초 동안 28 → 62 %까지 넓어지며 확대가 됨 · T3: P에 들어가면 판 경계가 반대로 34 | 66까지 움직이고 지도가 작은 판으로' },
    e: { name: '먼 길엔 다음 정차 묶음', rule: '평소(다음 정차가 멀 때)엔 다음 정차 묶음이 주인 칸, 갈림목이 가까울수록 지도 → 확대에 자리를 내줌',
      P: [['stop', 0, 62], ['city', 62, 38]], A: [['stop', 0, 36], ['hwy', 36, 64]], B: [['zoomJ', 0, 70], ['hwy', 70, 30]], T3: 'L66',
      move: 'A: 정차 묶음이 62 → 36 %로 0.4초 동안 줄며 사진이 먼저 사라짐 · B: 정차 묶음이 왼쪽 밖으로 밀려나고 그 자리에 확대가 70 %로 · T3: 정차 묶음이 66 %로 돌아옴' },
  };
  const ST = {
    P: { mid: '', time: '8:55' },
    A: { mid: '', time: '8:57' },
    B: { mid: () => `다음 정차 <b>${DR.S.k2.toStop} km</b> · 104동까지`, time: '8:58' },
  };
  const J = {
    P: () => `<p class="k">다음 정차</p><p class="v"><b>1.8</b><span>km</span></p><p class="to">104동까지</p><p class="s">9:02 도착</p>`,
    A: () => `<div class="tbt"><div class="r1"><span class="ic">${ic('오른쪽 비스듬히', 48)}</span><b class="tN">${DR.S.k1.toExit}</b><span class="u">m</span></div><p class="r2 tH">중동IC로 나가요</p><p class="r3 tB">다음 정차 1.8 km</p></div>`,
    B: (narrow) => `<div class="tbt"><div class="r1"><span class="ic">${ic('오른쪽 비스듬히', 48)}</span><b class="tN">300</b><span class="u">m</span></div><p class="r2 tH">중동IC로 나가요</p><p class="r3 tB">${narrow ? '분홍 유도선 따라가요' : '4차로 분홍 유도선 따라가요'}</p></div>`,
  };
  const pct = (v, T) => Math.round(T * v / 100);

  function tmap(host, cv, s, x, y, w, h, z = 3) {
    host.insertAdjacentHTML('beforeend', `<div class="m" data-nav style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"><div class="mi" style="position:absolute;top:0;height:${h}px;left:${-w * .5}px;width:${2 * w}px"></div></div>`);
    const box = host.querySelector('.m:last-of-type .mi');
    HWY.tilted(box, { s, z, carY: h * .8, tilt: 56, persp: 900, over: 2.2, deep: 3.4, below: 70, lanes: true, lanePath: DR.lane2D, decel: { from: DR.EX - 230, to: DR.EX + 4 },
      band: [{ from: DR.BAND.from, to: DR.BAND.to, mine: true, color: DR.Y, w: 4.4, off: DR.band2D, chev: 12 }], ribbonW: 4.4, routeEnd: DR.LEN, pins: [['me', HWY.offAt(s, DR.lane2D(s))]] });
    const me = HWY.pinXY(box, 'me', cv), tw = Math.min(38, h * .1);
    cv.insertAdjacentHTML('beforeend', `<img src="${DR.TRUCK}" alt="우리 차 1톤 탑차" style="position:absolute;z-index:6;left:${me[0] - tw / 2}px;top:${me[1] - tw * .76}px;width:${tw}px;height:${tw * 2}px;filter:drop-shadow(0 6px 6px rgba(0,0,0,.8))">`);
  }
  function cmap(host, cv, x, y, w, h) {
    const IH = Math.round(h * 1.9), IW = Math.round(Math.max(w, PW * .6) * 2.2), dx = (IW - w) / 2, cxi = w * .5 + dx;
    host.insertAdjacentHTML('beforeend', `<div class="m" data-nav style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"><div class="ci" style="position:absolute;left:${-dx}px;top:${h - IH + 60}px;width:${IW}px;height:${IH}px;transform-origin:${cxi}px ${IH * .86}px;transform:perspective(1100px) rotateX(38deg)"></div></div>`);
    const box = host.querySelector('.m:last-of-type .ci');
    const svg = NextR6Center.drive(box, IW, IH, { progress: .25, zoom: 2.2, route: 14, carX: cxi, carY: IH * .86, marker: true, ahead: true });
    const car = svg.querySelector('.nx-sangdong-vehicle'), b = car.getBoundingClientRect(), c = cv.getBoundingClientRect(), k = c.width / 1280;
    car.style.opacity = 0; svg.querySelectorAll('text').forEach(t => t.remove());   // 나침반 N 등 24px 아래 글 지움
    const cx = (b.left + b.width / 2 - c.left) / k, cy = (b.top + b.height / 2 - c.top) / k, tw = 38;
    if (cy < PY + y + h) cv.insertAdjacentHTML('beforeend', `<img src="${DR.TRUCK}" alt="우리 차 1톤 탑차" style="position:absolute;z-index:6;left:${cx - tw / 2}px;top:${cy - tw * .9}px;width:${tw}px;height:${tw * 2}px;filter:drop-shadow(0 6px 6px rgba(0,0,0,.8))">`);
  }
  function zoom(host, x, y, w, h, judged) {
    // 칸 밖으로 표지판이 넘치지 않게 칸 크기 틀(.zw, overflow hidden) 안에 그림
    host.insertAdjacentHTML('beforeend', `<div class="zw" style="position:absolute;overflow:hidden;left:${x}px;top:${y}px;width:${w}px;height:${h}px"><div class="z" data-nav style="left:0;top:0;width:${w}px;height:${h}px"></div></div>`);
    const zw = host.querySelector('.zw:last-of-type'), z = zw.querySelector('.z');
    const top = judged ? 136 : 0, F = Math.min(620, w * .9, h * 1.6), hy = Math.min(Math.max(90, h * .2), h * .32) + top * .55;
    SC9.zoom(zw, z, { r3: Object.assign({ F, hy, cx: w * .5 }, h < 260 ? { truck: null } : {}), lw: Math.min(150, w * .3), bh: 48 });   // 낮은 미리 보기 띠에선 탑차를 빼서 잘린 차가 안 보이게
    if (judged) zw.insertAdjacentHTML('beforeend', `<div class="zj" data-ov style="left:0;top:0;width:${w}px">${J.B(w < 560)}</div>`);
  }
  function judge(host, x, y, w, h, S, tag = 'judge') {
    host.insertAdjacentHTML('beforeend', `<div class="jcol ${tag}" data-ov style="left:${x}px;top:${y}px;width:${w}px;height:${h}px">${tag === 'stop' ? '' : (S === 'P' ? `<div class="jc0">${J.P()}</div>` : J[S](w < 330))}</div>`);
  }
  function stop(host, x, y, w, h, S) {
    host.insertAdjacentHTML('beforeend', `<div class="jcol stop" data-ov style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"><div class="jc0">${J.P()}</div>${w > 380 ? `<div class="sph"><img src="../../../img/mj/bg_arrive.jpg" alt="104동 서쪽 공동현관 미리 보기" style="object-position:50% 62%"></div>` : ''}</div>`);
  }
  function band(host, S) {
    const j = S === 'P' ? `<span class="tB t2 nw">다음 정차</span><b class="tN">1.8</b><span class="u">km</span><span class="tH nw">104동까지</span><span class="sub">9:02 도착</span>`
      : S === 'A' ? `<span class="ic">${ic('오른쪽 비스듬히', 48)}</span><b class="tN">${DR.S.k1.toExit}</b><span class="u">m</span><span class="tH nw">중동IC로 나가요</span><span class="sub">다음 정차 1.8 km</span>`
      : `<span class="ic">${ic('오른쪽 비스듬히', 48)}</span><b class="tN">300</b><span class="u">m</span><span class="tH nw">중동IC로 나가요</span><span class="sub">4차로 분홍 유도선 따라가요</span>`;
    host.insertAdjacentHTML('beforeend', `<div class="band3" data-ov>${j}</div>`);
  }

  function t1(v, S, cv) {
    const st = ST[S], k = (S === 'P' ? null : S === 'A' ? DR.S.k1 : DR.S.k2);
    cv.innerHTML = `<div class="dock thin" id="dock" aria-label="기본 기능"></div>
      <div class="st"><p class="gear" id="gear"></p><p class="mid">${typeof st.mid === 'function' ? st.mid() : (v === 'e' && S === 'A' ? `중동IC <b>${DR.S.k1.toExit} m</b> 앞에서 나가요` : st.mid)}</p><p class="rt"><span class="cn"><span data-i="신호" data-s="24"></span>폰 연결됨</span><span>${st.time}</span></p></div>
      <section class="pn np" id="np" data-panel></section>`;
    SC9.head('D');
    DK9.build(document.getElementById('dock'), ['plus', 'temp', 'minus', '|', 'defrost', '|', 'sound', '|', 'phone']);
    return () => {
      const np = document.getElementById('np'), cells = L[v][S];
      cells.forEach(c => {
        const [t, x0, w0, y0, h0] = c; if (t === 'band') return band(np, S);
        const x = pct(x0, PW), w = pct(w0, PW) - (x0 + w0 < 100 ? 2 : 0), y = y0 === undefined ? 0 : pct(y0, PH), h = h0 === undefined ? PH : pct(h0, PH) - (y0 + h0 < 100 ? 2 : 0);
        if (t === 'city') cmap(np, cv, x, y, w, h);
        else if (t === 'hwy') tmap(np, cv, k.s, x, y, w, h, w < 400 ? 2.6 : 3);
        else if (t === 'zoom') zoom(np, x, y, w, h, false);
        else if (t === 'zoomJ') zoom(np, x, y, w, h, true);
        else if (t === 'judge') judge(np, x, y, w, h, S);
        else if (t === 'stop') stop(np, x, y, w, h, S);
        // 칸 사이 선
        if (x0 + w0 < 100 && y0 === undefined) np.insertAdjacentHTML('beforeend', `<div class="split" style="left:${x + w}px"></div>`);
        if (y0 !== undefined && y0 + h0 < 100) np.insertAdjacentHTML('beforeend', `<div class="splith" style="top:${y + h}px"></div>`);
      });
      MF9.box(np, { t: 3, col: '#A3AAB1' });
    };
  }

  // 정차 T3 배치: L34 = 판단 34 | 지도 66(c1a) · L66 = 판단 66 | 지도 34 · R66 = 지도 34 | 판단 66 · H = 판단 위 | 지도 아래
  function t3(v, cv) {
    const kind = L[v].T3;
    cv.innerHTML = `<div class="dock" id="dock" aria-label="기본 기능"></div>
      <div class="st"><p class="gear" id="gear"></p><p class="mid" style="color:var(--t1);font-weight:600">104동 앞에 왔어요</p><p class="rt"><span class="cn"><span data-i="신호" data-s="24"></span>폰 연결됨</span><span>9:02</span></p></div>
      <section class="pn jp t3-${kind}" id="jp" data-panel><div class="c1"><div id="jd"></div><div id="act"></div></div><div class="c2"><div id="ls"></div></div><div class="bot" id="bot"></div></section>
      <section class="pn mp3 t3-${kind} rr" id="mp" data-panel><div class="m" id="m" data-nav></div><div class="memo" id="memo"></div></section>`;
    const $ = id => document.getElementById(id);
    $('jd').innerHTML = T3.P.jd(); $('act').innerHTML = T3.P.btn(); $('ls').innerHTML = T3.P.list(); $('bot').innerHTML = T3.P.next({ two: kind !== 'L34' }) + T3.P.foot(); $('memo').innerHTML = T3.P.memo();
    SC9.head('P');
    DK9.build($('dock'), ['fanT', '|', 'defrost', '|', 'sound', '|', 'phone', '|', 'camera', '|', 'settings']);
    return async () => {
      const mp = $('mp'), w = mp.offsetWidth, h = mp.offsetHeight;
      await T3.map($('m'), cv, { ax: w * .48, ay: h * .5, zoom: kind === 'H' ? 2.2 : 2.6, chipDx: kind === 'L66' || kind === 'R66' ? 40 : 56 });
      const jp = $('jp'); jp.style.background = '#1B1E21'; MF9.box(jp, { t: 3, col: '#A3AAB1' });
      $('memo').classList.add('rr');   // 주인 판 말고는 모두 반경 12(위계형)
    };
  }

  function navRatio(cv) {
    const c = cv.getBoundingClientRect(), k = c.width / 1280, R = e => { const b = e.getBoundingClientRect(); return [(b.left - c.left) / k, (b.top - c.top) / k, (b.right - c.left) / k, (b.bottom - c.top) / k]; };
    const P = [...cv.querySelectorAll('[data-panel]')].map(R), nav = [...cv.querySelectorAll('[data-nav]')].map(R), ov = [...cv.querySelectorAll('[data-ov]')].map(R);
    const inn = (p, r) => p[0] >= r[0] && p[0] < r[2] && p[1] >= r[1] && p[1] < r[3];
    let a = 0, b = 0, n = 0;
    for (let y = 2; y < 720; y += 4) for (let x = 2; x < 1280; x += 4) { n++; const p = [x, y]; if (!P.some(r => inn(p, r)) || !nav.some(r => inn(p, r))) continue; a++; if (!ov.some(r => inn(p, r))) b++; }
    return { withOverlay: +(100 * a / n).toFixed(1), clear: +(100 * b / n).toFixed(1) };
  }

  function run(v, S) {
    const cv = document.querySelector('.cv'); cv.dataset.s = S === 'T3' ? 'T3' : 'T1'; cv.dataset.k = S; cv.classList.add('v3-' + v);
    const after = S === 'T3' ? t3(v, cv) : t1(v, S, cv);
    document.fonts.ready.then(async () => { await after(); window.NAVR = navRatio(cv); document.body.dataset.ready = 1; });
  }
  window.C1A3 = { run, L };
})();
