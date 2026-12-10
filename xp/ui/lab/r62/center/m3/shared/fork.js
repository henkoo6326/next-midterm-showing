/* r28 주행 지도: 넓은 길 + 갈림길 앞길 칸 + 멈추면 물러나 104동까지
   좌표: 갈림길 300 m 앞이 원점, 앞 = +y(m), 오른쪽 = +x(m). 길 자리는 OSM, 길 폭 · 연결로 각도 · 옆길 자리는 (예시) 과장 */
(function () {
  const B = 1.75, EXY = 300, LX = 20, SL = .56, l = Math.hypot(SL, 1), DX = SL / l, DZ = 1 / l, ANG = Math.atan2(SL, 1);
  const XS = 66, YJ = EXY + (XS - LX) / SL, YT = 1055, XD = 130, LY = YT - 8, RT = 14, ZP = 4, HW = 28, RW = 15, GAPR = 8, OPP = -HW * 2 - GAPR;
  const W0 = 1248, W1 = 924, H = 572, GAP = 16, X0 = 16, WW = 308, ZD = 2.6, ZO = .84, TILT = 42, PER = 1100;
  const HIDE = new Set([47703161, 47703162, 1312144121, 1312144123, 1312144122, 1312144120, 1339858905, 1339858914, 1339858913, 1339858906, 265615084, 292823997, 292823999, 292824001, 264256377, 71499933, 71499951, 200887838, 200887844, 1339858904, 1339858908, 1203989958]);
  const lerp = (a, b, t) => a + (b - a) * t, cl = x => Math.max(0, Math.min(1, x)), ss = x => { x = cl(x); return x * x * (3 - 2 * x); }, ease = x => { x = cl(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const LR = (XS - LX) / DX, VTX = [[LX, -1200], [LX, EXY], [XS, YJ], [XS, LY], [XD, LY]], CUM = [-1500, 0, LR, LR + LY - YJ, LR + LY - YJ + XD - XS];
  /* 길주로 우회전: 모퉁이 앞뒤 14 m를 곡선으로 */
  const CT = CUM[3], bz = s => cl((s - CT + RT) / (2 * RT));
  const posAt = s => { if (s > CT - RT && s < CT + RT) { const t = bz(s), v = 1 - t; return [v * v * XS + 2 * v * t * XS + t * t * (XS + RT), v * v * (LY - RT) + 2 * v * t * LY + t * t * LY]; } for (let i = 1; i < VTX.length; i++) if (s <= CUM[i] || i === VTX.length - 1) { const t = (s - CUM[i - 1]) / (CUM[i] - CUM[i - 1]), a = VTX[i - 1], b = VTX[i]; return [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]; } };
  const smLine = () => { const SM = [[XS + RW - 1, YT], [120, YT]]; for (let i = 0; i <= 24; i++) { const t = i / 24, v = 1 - t; SM.push([v * v * 150 + 2 * v * t * 270 + t * t * 400, v * v * YT + 2 * v * t * YT + t * t * 1087]); } SM.push([508, 1110]); return SM; };   // 길주로 가운데 선
  const ramp = s => ANG * (ss((s + 20) / 46) - ss((s - LR + 20) / 46)), turnT = s => Math.atan2(bz(s), 1 - bz(s)), turnM = s => Math.PI / 2 * ss((s - CT + RT) / (2 * RT + 12));
  const headAt = s => ramp(s) * .3 + turnM(s);
  /* 시간표 */
  const V = 55, D0 = 640, SSTOP = LR + 550 - YJ, DEC = 120, tA = (D0 + SSTOP - DEC) / V, tB = 2 * DEC / V, tS = tA + tB, HOLD = 5.4, tG = tS + HOLD, ACC = 24;
  /* 다시 출발 → 길주로 우회전 → 104동 앞에 세움 */
  const VT = 18, AD = 30, SE = CUM[4], s1 = SSTOP + V * V / (2 * ACC), t1 = tG + V / ACC, s2 = CT - RT - 6 - (V * V - VT * VT) / (2 * AD), t2 = t1 + (s2 - s1) / V, t3 = t2 + (V - VT) / AD, s3 = CT - RT - 6, s4 = SE - 28, t4 = t3 + (s4 - s3) / VT, tP = t4 + 2 * (SE - s4) / VT;
  const sAt = t => t <= tA ? -D0 + V * t : t <= tS ? SSTOP - DEC * Math.pow(1 - (t - tA) / tB, 2) : t <= tG ? SSTOP : t <= t1 ? SSTOP + ACC * Math.pow(t - tG, 2) / 2 : t <= t2 ? s1 + V * (t - t1) : t <= t3 ? s2 + V * (t - t2) - AD * Math.pow(t - t2, 2) / 2 : t <= t4 ? s3 + VT * (t - t3) : t <= tP ? SE - (SE - s4) * Math.pow(1 - (t - t4) / (tP - t4), 2) : SE;
  const tO = (D0 - 400) / V, tC = (D0 + 6) / V, TI = 7.6, T_PARK = tP + 4.2, T_BACK = T_PARK + 3.2;
  /* 출발 전(-TI ~ 0): 2.4초 그대로 → 1초 동안 칸이 넓어짐(D) → 1.8초 동안 트럭이 고속도로까지 → 2.4초 동안 트럭 쪽으로 당김
     복귀(T_PARK 뒤): 1.6초 동안 지도 칸이 넓어지고 노란 선이 정문 밖까지 */
  const intro = t => { const a = t + TI; return { p0: 1 - ease((a - 2.4) / 1), w: ease((a - 3.4) / 1.8), o: 1 - ease((a - 5.2) / 2.4) }; };
  window.FORK = { TI, tS, tG, tO, tC, tT: t3, tP, T_END: tG + 2.4, T_PARK, T_BACK, T_ALL: T_BACK + 3, at: t => ({ t, s: t < 0 ? -D0 : sAt(t), ...(t < 0 ? intro(t) : { p0: 0, w: 1, o: 0 }), r: ease((t - T_PARK - .2) / 1.6), k: ease((t - tO) / .7) * (1 - ease((t - tC) / .6)), u: ease((t - tS - .4) / 1.3) * (1 - ease((t - tG + .15) / 1)), p: ease((t - tP - .5) / 1.3) }), tOf: d => (D0 - d) / V };
  window.FORK.init = function (O = {}) {
    const SPLIT = O.split || .2, drag = !!O.drag, NP = Math.round((W0 - GAP) * SPLIT), WP = W0 - GAP - NP;   // 정차: 지도 칸 · 업무 칸 폭
    OS.build({ mode: 'drive', gear: 'D', time: '8:58', mid: '', split: .75, nav() {}, work() {} });
    const cv = document.getElementById('cv'), nav = document.getElementById('nav'), work = document.getElementById('work'), mid = cv.querySelector('.mid');
    /* 주행 · 정차 윗줄과 아랫줄을 겹쳐 두고 서서히 바꿈 */
    cv.className = 'night';
    const wrap = (cls, els) => { const d = document.createElement('div'); d.className = cls; els.forEach(e => d.appendChild(e)); cv.appendChild(d); return d; };
    const uiD = wrap('drive', [cv.querySelector('.bar'), cv.querySelector('.dock')]), uiP = document.createElement('div'); uiP.className = 'park';
    uiP.innerHTML = `<div class="bar"><div class="gear"><b>P</b><span>R</span><span>N</span><span>D</span></div><div class="mid">${O.mid || (drag ? '손잡이를 놓으면 지도가 38 %로 넓어져요' : '1회전 · 정차 1 / 12')}</div><div class="right"><span>${OS.I('신호', 24)}</span><span>폰 연결됨</span><span class="t">${O.time || '9:02'}</span></div></div>${OS.dockHTML('park')}`; cv.appendChild(uiP);
    const pk = document.createElement('div'); pk.className = 'card work'; pk.style.cssText = `left:1280px;width:${WP}px;clip-path:${OS.shape(WP, H, '')}`;
    const T0W = `<div class="w" style="padding:36px 44px"><div class="h" style="font-size:44px"><span class="g">첫 정차는</span></div><div class="big" style="font-size:96px;margin-top:10px">104동 앞</div>${OS.aux(['4.8 km', '9:02 도착', '상자 13개'], 'left:44px;bottom:44px')}</div><div class="art" style="right:-70px;bottom:104px">${OS.art('탑차', 320)}</div>`;
    /* r60 높이 제한: 빨간 원 도로 표지 → NEXT 「높이 제한」(클러스터 K5와 같은 짝 · 같은 빨강). ?hs=0 = r31 그대로 · a 아이콘 + 큰 숫자 · c 거리 먼저(기본) · b 큰 그림(검토 후 뺌, 비교용으로만 남김) */
    const HS = new URLSearchParams(location.search).get('hs') || window.HS0 || 'c', RD = '#E5322D', HD = `<div class="h" style="font-size:44px"><span class="g">중동 그린타운은</span><br>정문 밖에 세워요</div>`;
    const T4W = HS === '0' ? `<div class="w" style="padding:36px 44px"><div class="h" style="font-size:44px"><span class="g">중동 그린타운은</span><br>정문 밖에 세워요</div><div class="row" style="margin-top:36px;gap:32px"><svg class="sign" style="flex:none" width="168" height="168" viewBox="0 0 168 168" aria-label="높이 제한 2.3 m"><circle cx="84" cy="84" r="82" fill="#fff"/><circle cx="84" cy="84" r="74" fill="#fff" stroke="#E5322D" stroke-width="16"/><path d="M79 20H89V34H99L84 50L69 34H79Z" fill="#16191C"/><path d="M79 148H89V134H99L84 118L69 134H79Z" fill="#16191C"/><text x="84" y="101" text-anchor="middle" font-size="50" font-weight="600" letter-spacing="-2" fill="#16191C">2.3<tspan font-size="30">m</tspan></text></svg><div style="font-size:24px;line-height:36px;color:var(--ink2)">지하 입구 높이 제한<br>이 차는 2.6 m라 못 들어가요</div></div>${OS.aux(['세울 곳까지 120 m'], 'left:44px;bottom:44px')}</div>`
      : HS === 'b' ? `<div class="w" style="padding:36px 44px">${HD}<div class="big" style="font-size:96px;margin-top:28px">2.3<span style="font-size:44px;margin-left:8px">m</span></div>${OS.aux(['지하 입구 높이 제한'], 'left:44px;bottom:84px')}${OS.aux(['<span class="g">세울 곳까지 120 m</span>'], 'left:44px;bottom:44px')}</div><div class="art hs" style="right:${window.HSR ?? 64}px;bottom:${window.HSB ?? 64}px;color:${window.HSC || '#F3F5F6'}">${OS.I('높이 제한', window.HSZ || 280)}</div>`
      : HS === 'c' ? `<div class="w" style="padding:36px 44px">${HD}<div class="big" style="font-size:96px;margin-top:28px">120<span style="font-size:44px;margin-left:8px">m</span></div>${OS.aux([`<b class="hsi" style="color:${RD}">${OS.I('높이 제한', 30)}2.3 m</b>`, '<span class="g">지하 입구 높이 제한</span>'], 'left:44px;bottom:44px')}</div>`
      : `<div class="w" style="padding:36px 44px">${HD}<div class="big hsa" style="font-size:96px;margin-top:28px"><span class="hsi" style="color:${RD}">${OS.I('높이 제한', window.HSA || 80)}</span>2.3<span style="font-size:44px;margin-left:8px">m</span></div>${OS.aux(['지하 입구 높이 제한'], 'left:44px;bottom:84px')}${OS.aux(['<span class="g">세울 곳까지 120 m</span>'], 'left:44px;bottom:44px')}</div>`;
    const WS = [.47, SPLIT, .42].map(f => W0 - GAP - Math.round((W0 - GAP) * f));
    pk.innerHTML = [T0W, `<div class="w" style="padding:36px 44px"><div class="h" style="font-size:44px"><span class="g">104동 서쪽</span><br>공동현관으로 걸어가요</div><div class="big" style="font-size:96px;margin-top:28px">45<span style="font-size:44px;margin-left:8px">m</span></div>
      ${OS.aux(['상자 9개', '누를 층 12 · 8 · 3'], 'left:44px;bottom:84px')}${OS.aux(['<span class="g">다음 105동 · 상자 4개</span>'], 'left:44px;bottom:44px')}</div><div class="art" style="right:${drag ? 28 : 64}px;bottom:-64px">${OS.art('공동현관', 400)}</div>`, T4W].map((h, i) => `<div class="fill" style="background:inherit;right:auto;width:${WS[i]}px">${h}</div>`).join(''); cv.appendChild(pk);
    cv.insertAdjacentHTML('beforeend', `<div class="seam ${drag ? 'drag' : ''}" style="left:${X0 + NP + GAP / 2 - 52}px;z-index:8"><div class="hit"></div><div class="tab">${OS.I('뒤로', 16)}${OS.I('다음', 16)}</div></div>` + (drag ? `<div class="snaps">${[.38, .5, .7].map(q => `<i style="left:${(X0 + (W0 - GAP) * q + GAP / 2 - 16).toFixed(0)}px"></i>`).join('')}</div>` : ''));
    const seam = cv.querySelector('.seam'), cw = [...pk.children], pmid = uiP.querySelector('.mid'), ptime = uiP.querySelector('.t');
    nav.innerHTML = `<div class="fill" style="overflow:hidden;isolation:isolate;z-index:0"><div class="ci" style="position:absolute;left:0;top:0;width:0;height:0;transform-origin:0 0;will-change:transform"><div class="pl lo" style="position:absolute;left:0;top:0;transform-origin:0 0;will-change:transform"></div><div class="pl hi" style="position:absolute;left:0;top:0;transform-origin:0 0;will-change:transform,opacity"></div><div class="pl pz" style="position:absolute;left:0;top:0;transform-origin:0 0;will-change:transform,opacity"></div><div class="pl nw" style="position:absolute;left:0;top:0;transform-origin:0 0;will-change:transform,opacity"></div></div></div>
      <svg class="rt" width="${W0}" height="${H}" viewBox="0 0 ${W0} ${H}" style="position:absolute;left:0;top:0;z-index:1"><path fill="#FFD400"/><g class="wk" fill="#FFD400" stroke="#0E1012" stroke-width="1.5"></g></svg>
      <div class="fill tf" style="background:linear-gradient(#0A0B0C,rgba(10,11,12,0) 20%);pointer-events:none;z-index:2"></div>`;
    const ci = nav.querySelector('.ci'), lo = nav.querySelector('.lo'), hi = nav.querySelector('.hi'), pz = nav.querySelector('.pz'), nw = nav.querySelector('.nw'), wk = nav.querySelector('.wk'), rt = nav.querySelector('.rt path'), tf = nav.querySelector('.tf');
    let STRIP;
    /* 길 그림 */
    const roads = big => ({ prj, pathOf, strip, loc }) => { STRIP = strip;
      const C = '#3A3F44', E = '#16191B', G = '#6B7279', P = pts => pathOf(pts.map(q => prj(q))), px = m => (m * B).toFixed(1), Y0 = -1500, Y1 = 2600, ew = big ? 1.5 : 2.4;
      const line = (pts, w) => ['stroke="' + E + '" stroke-width="' + (w * B + 4), 'stroke="#34383D" stroke-width="' + w * B].map(a => `<path d="${P(pts)}" fill="none" ${a}" stroke-linejoin="round"/>`);
      const SM = smLine();
      const K = line([[-205, 610], [-60, 608], [XS, 607]], 10), D = line([[-120, 304], [-50, 304]], 10), J = line([[-451, 1031], [-265, 1047], [-86, 1053], [XS, YT], ...SM], 30);
      let s = K.join('') + D.join('') + J[0] + J[1];
      const n = [DZ, -DX], rq = (o, t) => [LX + DX * t + n[0] * o, EXY + DZ * t + n[1] * o], cut = (o, x) => { const q = rq(o, 0); return [x, q[1] + (x - q[0]) / DX * DZ]; };
      const a = cut(RW, HW), nose = cut(-RW, HW), jl = cut(-RW, XS - RW), jr = cut(RW, XS + RW);
      const our = [[-HW, Y0], [-HW, Y1], [HW, Y1], nose, jl, [XS - RW, Y1], [XS + RW, Y1], jr, a, [HW, Y0]];
      s += `<g stroke="${E}" stroke-width="4" paint-order="stroke" stroke-linejoin="round"><path d="${P([[OPP - HW, Y0], [OPP - HW, Y1], [OPP + HW, Y1], [OPP + HW, Y0]])}Z" fill="#2C3034"/><path d="${P(our)}Z" fill="${C}"/></g>`;
      const e = 1.6; s += `<g fill="none" stroke="${G}" stroke-width="${ew}" stroke-linejoin="round"><path d="${P([[-HW + e, Y0], [-HW + e, Y1]])}"/><path d="${P([[HW - e, Y0], cut(RW - e, HW - e), cut(RW - e, XS + RW - e), [XS + RW - e, Y1]])}"/><path d="${P([[HW - e, Y1], cut(-RW + e, HW - e), cut(-RW + e, XS - RW + e), [XS - RW + e, Y1]])}"/></g>`;
      /* 교차로 안은 선 없이 */
      const box = (y, h, w) => `<path d="${P([[XS - RW - 2, y - h], [XS - RW - 2, y + h], [XS + w, y + h], [XS + w, y - h]])}Z" fill="${C}"/>`;
      s += `<path d="${P([[XS - RW - .5, 607 - 5], [XS - RW - .5, 607 + 5], [XS, 607 + 5], [XS, 607 - 5]])}Z" fill="${C}"/>` + `<path d="${P([[XS - RW - 1, YT - 15], [XS - RW - 1, YT + 15], [XS + RW + 1, YT + 15], [XS + RW + 1, YT - 15]])}Z" fill="${C}"/>`;
      s += `<path d="${P([[XS - RW + 3, 594], [XS + RW - 3, 594]])}" stroke="#F3F5F6" stroke-opacity=".7" stroke-width="${big ? 3 : 2.4}" fill="none"/>`;
      { const JX = SM, off = (L, o) => L.map((q, i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [q[0] - (b[1] - a[1]) / l * o, q[1] + (b[0] - a[0]) / l * o]; });
        s += `<path d="${P([...off(JX, 15), ...off(JX, -15).reverse()])}Z" fill="${C}"/><g fill="none" stroke="${G}" stroke-width="${ew}"><path d="${P(off(JX, 15 - e))}"/><path d="${P(off(JX, e - 15))}"/></g>`;
        s += `<path d="${P([[XS - RW + 3, YT - 20], [XS + RW - 3, YT - 20]])}" stroke="#F3F5F6" stroke-opacity=".7" stroke-width="${big ? 3 : 2.4}" fill="none"/>`;
        s += `<path d="${P([[XS + RW + 1, YT], ...JX.slice(1)])}" stroke="rgba(243,245,246,.3)" stroke-width="${big ? 1.6 : 1.4}" fill="none"/>`; }
      /* 차로 점선: 넓게 볼 때만 */
      if (big) { const dash = x => { let q = ''; for (let y = -450; y < 1450; y += 22) q += P([[x, y], [x, y + 9]]); return q; }; s += `<path d="${dash(-HW + 14) + dash(0) + dash(HW - 14)}" stroke="rgba(243,245,246,.2)" stroke-width="1.6" fill="none"/>`; }
      return s; };
    const inBox = (f, loc) => f.p.some(q => { const L = loc(q); return L[0] > OPP - HW - 4 && L[0] < XS + RW + 4; });
    const me = CMap.at(CMap.EX - 300), hd = CMap.dir(CMap.EX - 300), rx = -Math.sin(hd), ry = Math.cos(hd), locX = q => (q[0] - me[0]) * rx + (q[1] - me[1]) * ry;
    const skip = f => (f.k === 'road' && (f.s.startsWith('motorway') || HIDE.has(f.id))) || ((f.k === 'building' || f.k === 'water') && f.p.some(q => { const x = locX(q); return x > OPP - HW - 4 && x < XS + RW + 4; }));
    function layer(host, x0, x1, y0, y1, sc, big) {
      const W = (x1 - x0) * B, Hh = (y1 - y0) * B, d = document.createElement('div');
      CMap.render(d, { theme: 'night', W, H: Hh, mode: 'top', s: CMap.EX - 300, z: B, cx: -x0 * B, cy: y1 * B, autoLabels: false, bound: 3200, skip, extra: roads(big) });
      const sv = d.querySelector('svg'); host.style.width = W + 'px'; host.style.height = Hh + 'px'; host.dataset.x = -x0 * B; host.dataset.y = y1 * B;
      return new Promise(res => { const im = new Image(); im.onload = () => { const n = Math.ceil(Hh * sc / 4000), th = Hh / n; for (let i = 0; i < n; i++) { const c = document.createElement('canvas'), ov = i < n - 1 ? 1 : 0; c.width = Math.round(W * sc); c.height = Math.round((th + ov) * sc); c.style.cssText = `position:absolute;left:0;top:${i * th}px;width:${W}px;height:${th + ov}px`; c.getContext('2d').drawImage(im, 0, -i * th * sc, W * sc, Hh * sc); host.appendChild(c); } res(); }; im.src = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(sv)], { type: 'image/svg+xml' })); });
    }
    /* 출발 전 넓은 지도(r30 t0map과 같은 그림): 화면 px 굵기 = 출발 전 배율 기준 */
    function north(host, x0, x1, y0, y1, sc) {
      const W = (x1 - x0) * B, Hh = (y1 - y0) * B, K = B / ((H - 166) / (VTX[4][1] - NORTH.path[0][1])), X = q => [(q[0] - x0) * B, (y1 - q[1]) * B];
      const Pp = (p, c) => p.map((q, i) => { const v = X(q); return (i ? 'L' : 'M') + v[0].toFixed(0) + ' ' + v[1].toFixed(0); }).join('') + (c ? 'Z' : '');
      const ST = { residential: [1, '#202427'], unclassified: [1, '#202427'], tertiary_link: [1.4, '#2A2E32'], secondary_link: [1.4, '#2A2E32'], primary_link: [1.4, '#2A2E32'], tertiary: [2, '#2A2E32'], secondary: [2.8, '#2E3236'], primary: [3.6, '#33373B'], trunk: [3.8, '#33373B'], trunk_link: [1.6, '#2E3236'], motorway_link: [2.4, '#3A3F44'], motorway: [5, '#3A3F44'] };
      let g = `<rect width="${W}" height="${Hh}" fill="#0E1012"/>`; for (const [k, p] of NORTH.f) if (k === 'park') g += `<path d="${Pp(p, 1)}" fill="#131916"/>`; for (const [k, p] of NORTH.f) if (k === 'water') g += `<path d="${Pp(p, 1)}" fill="#10171D"/>`;
      g += '<g fill="none" stroke-linecap="round" stroke-linejoin="round">'; for (const t in ST) { const Rr = NORTH.f.filter(f => f[0] === t), [sw, c] = ST[t]; if (sw > 1.9) Rr.forEach(f => g += `<path d="${Pp(f[1])}" stroke="#16191B" stroke-width="${((sw + 2.2) * K).toFixed(1)}"/>`); Rr.forEach(f => g += `<path d="${Pp(f[1])}" stroke="${c}" stroke-width="${(sw * K).toFixed(1)}"/>`); } g += '</g>';
      host.style.width = W + 'px'; host.style.height = Hh + 'px'; host.dataset.x = -x0 * B; host.dataset.y = y1 * B;
      const sv = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Hh}" viewBox="0 0 ${W} ${Hh}">${g}</svg>`;
      return new Promise(res => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = Math.round(W * sc); c.height = Math.round(Hh * sc); c.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${Hh}px`; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); host.appendChild(c); res(); }; im.src = URL.createObjectURL(new Blob([sv], { type: 'image/svg+xml' })); });
    }
    const ready = Promise.all([north(nw, -6400, 7200, -6000, 2800, .16), layer(lo, -1500, 1500, -700, 1900, .8, 0), ...(O.still ? [] : [layer(hi, -430, 640, O.y0 ?? -420, 1500, 2.5, 1)]), layer(pz, 20, 640, 800, 1260, 5, 1)]);
    work.style.background = '#0C0E0F';
    const pin = (c, i) => `<div class="${c}" style="position:absolute;width:48px;height:48px;margin:-24px 0 0 -24px;border-radius:24px;background:#F3F5F6;color:#16191C;display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 4px #0E1012;z-index:3">${OS.I(i, 26)}</div>`;
    nav.insertAdjacentHTML('beforeend', [['ic', '중동IC'], ['ds', '104동']].map(([c, t]) => `<div class="mtxt ${c}" style="z-index:3;font-size:24px">${t}</div>`).join('') + pin('pd', '도착') + pin('pt', '탑차') + pin('pw', '공동현관')
      + `<img class="truck" src="img/truck.png" style="left:0;top:0;width:47px;z-index:3;transform-origin:50% 80%;filter:drop-shadow(0 6px 6px rgba(0,0,0,.8))">`
      + [['오른쪽 비스듬히', '4차로로 나가요'], ['우회전', '길주로로 우회전해요'], ['도착', '104동 앞에 세워요']].map(([i, t]) => `<div class="turn" style="padding:22px 30px 26px;z-index:6;width:386px"><div class="row" style="gap:16px">${OS.I(i, 80)}<div class="d"><span></span><small>m</small></div></div><div class="to" style="color:var(--on);font-size:24px;margin-top:10px">${t}</div></div>`).join(''));
    work.innerHTML = '<div class="fill ah"></div>';
    const $ = c => nav.querySelector(c), ah = work.firstChild, lic = $('.mtxt.ic'), lds = $('.mtxt.ds'), pd = $('.pd'), pt = $('.pt'), pw = $('.pw'), tk = $('.truck'), tn = [...nav.querySelectorAll('.turn')], num = tn.map(e => e.querySelector('.d span'));
    const DOOR = [XD + 32, LY - 31.6], NEXT = 120;
    /* 복귀: 길주로를 따라 정문 밖까지 120 m */
    const NP4 = []; { const L = [[XD, YT]]; for (const q of smLine()) if (q[0] > XD) L.push(q); let d = 0; NP4.push([XD, LY, 0]);
      for (let i = 1; i < L.length; i++) { const A = L[i - 1], b = L[i], l = Math.hypot(b[0] - A[0], b[1] - A[1]), v = Math.min(1, (NEXT - d) / l), ux = (b[0] - A[0]) / l, uy = (b[1] - A[1]) / l; d += l * v; NP4.push([A[0] + ux * l * v + uy * 8, A[1] + uy * l * v - ux * 8, d]); if (d >= NEXT - .01) break; } }
    const cut4 = r => { const L = NP4.filter(q => q[2] <= NEXT * r); const i = L.length; if (i < NP4.length && i) { const A = NP4[i - 1], b = NP4[i], t = (NEXT * r - A[2]) / (b[2] - A[2]); L.push([lerp(A[0], b[0], t), lerp(A[1], b[1], t), NEXT * r]); } return L.map(q => [q[0], q[1]]); };
    /* 출발 전: 캠프 → 고속도로(주행 화면 첫 자리)까지 실제 길, 그 뒤는 주행 지도의 선과 같게 */
    const P0 = posAt(-D0), NB = NORTH.path.filter(q => q[1] < -1250).map(q => [q[0] + (LX - q[0]) * ss((q[1] + 2300) / 1000), q[1]]).concat([[LX, -1200], P0]),   // 실제 고속도로 선을 주행 지도 차로 자리로 서서히 옮김
    NBL = [0]; for (let i = 1; i < NB.length; i++) NBL.push(NBL[i - 1] + Math.hypot(NB[i][0] - NB[i - 1][0], NB[i][1] - NB[i - 1][1]));
    /* 목업 체험(XP)용: 남은 거리(머리줄과 같은 값) — 클러스터도 이 값을 그대로 씀 */
    window.FORK.remain = t => { const a = window.FORK.at(t); return t < 0 ? (1 - a.w) * NBL[NBL.length - 1] + D0 + SE : SE - a.s; };
    const ROUTE = NB.concat(VTX.slice(1)), at0 = f => { const d = f * NBL[NBL.length - 1]; let i = 1; while (i < NB.length - 1 && NBL[i] < d) i++; const t = (d - NBL[i - 1]) / (NBL[i] - NBL[i - 1] || 1); return { p: [lerp(NB[i - 1][0], NB[i][0], t), lerp(NB[i - 1][1], NB[i][1], t)], i }; };
        /* 칸 폭: 출발 전 47 % · 104동 앞 20 % · 복귀 42 % */
    const N0 = Math.round((W0 - GAP) * .47), N4 = Math.round((W0 - GAP) * .42), A0 = NORTH.path[0], AE = [XD, LY];
    const Z0 = (H - 74 - 92) / (AE[1] - A0[1]), F0 = [430, A0[1] + (H - 74 - H / 2) / Z0];   // 출발 전 지도: 칸 가운데에 이 점, 1 m = Z0 px
    const zoomAbout = (A, Bp, za, zb, z) => { const k = (1 / z - 1 / za) / (1 / zb - 1 / za || 1); return [lerp(A[0], Bp[0], k), lerp(A[1], Bp[1], k), k]; };
    function draw({ t = 0, s, k, u, p = 0, p0 = 0, w = 1, o = 0, r = 0 }) {
      const d = -s, q = ss((s - CT - RT) / (SE - CT - RT)), lay = Math.max(p, p0), tgt = p0 > 0 ? N0 : lerp(NP, N4, r);
      const wn = lay > 0 ? lerp(W0, tgt, lay) : lerp(W0, W1, k);
      /* 주행 카메라 */
      let cx = lay > 0 && p0 === 0 ? lerp(.46 * W0, lerp(NP * (O.cx || .3), N4 * .44, r), p) : lerp(lerp(.46 * W0, .56 * W1, k), .6 * W0, u), py = p > 0 ? lerp(486, lerp(O.py || 416, 470, r), p) : lerp(486, 496, u);
      let z = Math.exp(lerp(lerp(Math.log(ZD), Math.log(lerp(O.z || ZP, 3.1, r)), q), Math.log(ZO), u)) / B, th = lerp(TILT, 0, u), pos = posAt(s), a = headAt(s);
      /* 출발 전 카메라: 위에서 넓게, 칸 가운데에 F0 */
      if (o > 0) { const zo = Z0 / B, zz = Math.exp(lerp(Math.log(z), Math.log(zo), o)), m = zoomAbout(pos, F0, z, zo, zz); cx = lerp(cx, wn / 2, m[2]); py = lerp(py, H / 2, m[2]); pos = [m[0], m[1]]; z = zz; th = lerp(th, 0, Math.min(1, o * 1.6)); }
      nav.style.width = wn + 'px'; nav.style.clipPath = OS.shape(wn, H, lay > 0 ? 'right' : '', cl((lay - .9) / .1)); work.style.left = X0 + wn + GAP + 'px'; work.style.visibility = lay > 0 ? 'hidden' : ''; ah.style.opacity = cl((k - .3) / .6).toFixed(3);
      const wp = W0 - GAP - wn; pk.style.left = X0 + wn + GAP + 'px'; pk.style.width = wp + 'px'; pk.style.clipPath = OS.shape(wp, H, 'left', cl((lay - .9) / .1)); pk.style.visibility = lay > 0 ? '' : 'hidden';
      cw[0].style.opacity = t < 0 ? 1 : 0; cw[1].style.opacity = t < 0 ? 0 : 1 - cl(r * 2); cw[2].style.opacity = t < 0 ? 0 : cl(r * 2 - 1);
      seam.style.left = X0 + wn + GAP / 2 - 52 + 'px'; seam.style.opacity = cl((lay - .95) / .05); seam.style.visibility = lay > .94 ? '' : 'hidden'; uiD.style.opacity = 1 - cl(lay * 2.4); uiP.style.opacity = cl(lay * 2.4 - .7);
      const ph = t < 0 ? 0 : r < .5 ? 1 : 2; if (ph !== draw.ph) { draw.ph = ph; pmid.textContent = O.mid || ['1회전 · 정차 12곳', drag ? '손잡이를 놓으면 지도가 38 %로 넓어져요' : '1회전 · 정차 1 / 12', '1회전 · 정차 2 / 12'][ph]; ptime.textContent = ['8:48', '9:02', '9:52'][ph]; }
      ci.style.transform = `translate(${cx.toFixed(2)}px,${py.toFixed(2)}px) perspective(${PER}px) rotateX(${th.toFixed(3)}deg)`;
      for (const e of [lo, hi, pz, nw]) if (e.dataset.x) e.style.transform = `rotate(${(-a).toFixed(5)}rad) scale(${z.toFixed(5)}) translate(${(-e.dataset.x - pos[0] * B).toFixed(2)}px,${(-e.dataset.y + pos[1] * B).toFixed(2)}px)`;
      const ov = cl((o - .3) / .45); nw.style.opacity = ov.toFixed(3); lo.style.opacity = (1 - ov).toFixed(3);
      hi.style.opacity = ((1 - cl((u - .45) / .4)) * (1 - cl(o / .3))).toFixed(3); pz.style.opacity = O.still ? 1 : cl((z * B - 2.9) / .7).toFixed(3);
      const ca = Math.cos(a), sa = Math.sin(a), c = Math.cos(th * Math.PI / 180), n = Math.sin(th * Math.PI / 180);
      const proj = q => { const x = (q[0] - pos[0]) * B * z, y = -(q[1] - pos[1]) * B * z, X = ca * x + sa * y, Y = -sa * x + ca * y, f = PER / Math.max(60, PER - Y * n); return [cx + X * f, py + Y * c * f]; };
      /* 남은 길만 노란 선: 바깥 각 · 안쪽 곡선 */
      const tt = bz(s), arc = tt > 0 && tt < 1, w0 = at0(w), tpos = t < 0 ? (w < 1 ? w0.p : P0) : posAt(s);
      const rest = t < 0 ? [tpos, ...(w < 1 ? NB.slice(w0.i) : []), ...VTX.slice(1)] : s >= SE - 1 ? (r > .01 ? cut4(r) : [pos]) : arc ? [pos, [lerp(XS, XS + RT, tt), LY], [XS + RT + 1, LY], VTX[4]] : [pos, ...VTX.filter((_, i) => CUM[i] > s + .5)];
      const lw = (o > 0 ? lerp(13, 6, ss(o)) : lerp(13, 8, u)) / (B * z);
      rt.setAttribute('d', rest.length > 1 ? 'M' + STRIP(rest.map(q => [q[0], -q[1]]), lw, o > .5 ? 2 / (B * z) : .01).map(q => proj([q[0], -q[1]]).map(v => v.toFixed(1)).join(' ')).join('L') + 'Z' : '');
      tf.style.opacity = (1 - Math.max(u, o) * .8) * (1 - p * .6);
      const rot = (ramp(s) * .7 + turnT(s) - turnM(s)) * .55, tp = proj(tpos), uo = Math.max(u, cl((o - .1) / .25));
      tk.style.transform = `translate(${tp[0] - 23.5}px,${tp[1] - 66}px) rotate(${rot.toFixed(4)}rad) scale(${lerp(lerp(1, 1.12, q), .6, uo)})`; tk.style.opacity = 1 - cl((uo - .4) / .35); pt.style.opacity = cl((uo - .55) / .35); pt.style.left = tp[0] + 'px'; pt.style.top = tp[1] + 'px';
      const put = (e, p, o) => { e.style.left = p[0].toFixed(1) + 'px'; e.style.top = p[1].toFixed(1) + 'px'; e.style.opacity = o.toFixed(3); };
      const qi = proj([LX + DX * 60 + 34, EXY + DZ * 60]); put(lic, [qi[0] + 46, qi[1]], s > LR || o > 0 ? 0 : cl((qi[1] - 14) / 26) * cl((420 - qi[1]) / 60) * (1 - u) * cl((wn - 60 - qi[0]) / 30));
      const qd = proj([XD, LY]), near = cl((qd[1] - 34) / 30) * cl((SE - s - 40) / 12), dv = Math.max(u, cl(o * 3), near); put(pd, qd, dv); put(lds, [qd[0] + 66, qd[1]], dv); lds.textContent = '104동';
      /* 세운 뒤: 걸어갈 45 m → 복귀하면 정문 밖 */
      const wkp = cl((p - .55) / .45) * (1 - cl(r * 2.5)), fr = posAt(SE); pw.style.transform = `scale(${lerp(.7, 1, wkp)})`; put(pw, proj(DOOR), wkp);
      if (r > 0) { const e = proj(NP4[NP4.length - 1]), rv = cl((r - .6) / .4); put(pd, e, rv); put(lds, [e[0] + 78, e[1]], rv); lds.textContent = '정문 밖'; }
      let dots = ''; if (wkp > 0) for (let i = 0; i < 6; i++) { const v = .31 + i * .083; if ((i + 1) / 6 > cl((p - .55) / .45) + .001) break; const P = proj([lerp(fr[0], DOOR[0], v), lerp(fr[1], DOOR[1], v)]); dots += `<circle cx="${P[0].toFixed(1)}" cy="${P[1].toFixed(1)}" r="4.8"/>`; } wk.innerHTML = dots; wk.style.opacity = wkp;
      const v = cl(s / 12 + .5), v2 = cl((s - CT + 4) / 8 + .5), po = cl((SE - s - 5) / 6) * (1 - cl(o * 3)); tn[0].style.opacity = (1 - v) * po; tn[1].style.opacity = v * (1 - v2) * po; tn[2].style.opacity = v2 * po;
      num[0].textContent = Math.max(0, Math.round(d / 10) * 10); num[1].textContent = Math.max(0, Math.round((CT - s) / 10) * 10); num[2].textContent = Math.max(0, Math.round((SE - s) / 10) * 10);
      const km = t < 0 ? (1 - w) * NBL[NBL.length - 1] + D0 + SE : SE - s; mid.textContent = `다음 정차 104동 앞 · ${km >= 1000 ? (km / 1000).toFixed(1) + ' km · ' : km >= 5 ? Math.round(km / 10) * 10 + ' m · ' : ''}9:02 도착`;
      uiD.querySelector('.t').textContent = t < 0 ? '8:' + Math.round(lerp(48, 58, w)) : s > SSTOP + 1 ? '9:01' : '8:58';
      if (k > .02) { const f = Math.max(8, d); AHEAD(ah, WW, H, { F: 430, hy: 44, Hc: 12, b: 11, cx: WW * .4, yTop: 108, yIn: 176, sign: [32, 52, 24], zc: 3 + 23 * (1 - Math.exp(-f / 190)), roll: D0 - f }); }
    }
    draw.ready = ready; return draw;
  };
})();
