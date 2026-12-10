/* r9 center — r8 drive road3d.js 복사본을 다듬음: 하늘 · 안개(먼 연결로가 가늘게 모이는 끝을 덮음) · 아스팔트 원근 명암 · 콘크리트 중앙 분리대 · 가드레일 · 전조등 빛 · 벽 면 명암
   r8 원문 주석 ↓
   r8 drive — 3D 뒤따라 보기(우리 차 뒤 위에서 앞을 봄). 지도 재료는 hwy-data.js 의 OSM 실제 도로 · 건물
   좌표: 우리 차 기준 앞 f(m) · 오른쪽 x(m). 화면: X = cx + F·x / D, Y = hy + F·(Hc − 높이) / D, D = 늘임(f) + back
   (예시 과장) 1) 먼 곳 거리를 눌러(늘임) 300 m 앞 갈림목이 화면 안에 들어오게
                2) 진출 연결로를 본선 오른쪽 끝에서 시작해 실제보다 크게 벌어지게 — 화면에 (예시)로 적음
   필요: hwy-data.js · hwy.js(HWY.at/dir/offAt/lanePlan/laneOff) */
(function () {
  const H = window.HWY, D0 = H.D, EX = H.EX;
  const LW = 3.6, NL = 4, HALF = NL * LW / 2;
  const EXIT_IDS = [47703157, 1206165482, 47703159];
  const PED = ['footway', 'path', 'steps', 'cycleway', 'pedestrian', 'bridleway', 'track'];
  const WID = { motorway: 17, motorway_link: 9, trunk: 14, primary: 14, secondary: 12, tertiary: 10, tertiary_link: 7, secondary_link: 7, residential: 7, unclassified: 6, living_street: 6, service: 4 };
  const C0 = { sky0: '#060708', sky1: '#161A1E', ground: '#0C0E0F', wallL: '#111315', barrier: '#2A2E32', barrierTop: '#4A5056', rail: '#5E646A', park: '#111714', water: '#0E151A', road: '#2A2E32', roadEdge: '#141618', asph: '#1F2225', wall: '#181B1E', roof: '#22262A', roofEdge: '#30353A',
    line: 'rgba(243,245,246,.62)', edge: 'rgba(243,245,246,.85)', route: '#FFD400', dim: 'rgba(4,5,6,.86)' };

  function make(o) {
    const s0 = o.s, me = H.at(s0).p, a = H.dir(s0), ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux;
    const back = o.back ?? 14, F = o.F ?? 520, Hc = o.Hc ?? 12, cx = o.cx, hy = o.hy, W0 = o.w0 ?? 40, cmp = o.cmp ?? .45;
    const fNose = (() => { const p = H.at(EX).p; return (p[0] - me[0]) * ux + (p[1] - me[1]) * uy; })();
    const kx = o.splay ?? .22, sx0 = o.splay0 ?? HALF + LW / 2;   // 연결로 벌림(예시)
    const warp = f => f < W0 ? f : W0 + (f - W0) * cmp;
    const toF = (q, isExit) => { const dx = q[0] - me[0], dy = q[1] - me[1]; let f = dx * ux + dy * uy, x = dx * nx + dy * ny;
      if (isExit && f > fNose - 5) { const t = Math.max(0, f - fNose); x = sx0 + t * kx + x * .3; } return [f, x]; };
    const near = 1.5 - back;   // f 가 이보다 작으면 카메라 뒤
    const proj = (f, x, z = 0) => { const Dd = warp(f) + back; return [cx + F * (x - (o.camX || 0)) / Dd, hy + F * (Hc - z) / Dd]; };
    const dens = (pts, step = 6) => { const out = []; for (let i = 0; i < pts.length - 1; i++) { const [a1, b1] = pts[i], [a2, b2] = pts[i + 1], L = Math.hypot(a2 - a1, b2 - b1), n = Math.max(1, Math.ceil(L / step)); for (let k = 0; k < n; k++) out.push([a1 + (a2 - a1) * k / n, b1 + (b2 - b1) * k / n]); } out.push(pts[pts.length - 1]); return out; };
    // 다각형을 f > near 로 자름 (Sutherland–Hodgman, 평면 하나)
    const clip = poly => { const out = []; for (let i = 0; i < poly.length; i++) { const A = poly[i], B = poly[(i + 1) % poly.length], ia = A[0] > near, ib = B[0] > near;
      if (ia) out.push(A); if (ia !== ib) { const t = (near - A[0]) / (B[0] - A[0]); out.push([near, A[1] + (B[1] - A[1]) * t]); } } return out; };
    const far = o.far ?? 900;
    const pathOf = (poly, z = 0) => poly.map((q, i) => { const p = proj(q[0], q[1], z); return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('') + 'Z';
    // 프레임 폴리라인 → 폭 w(m) 띠 다각형
    function ribbon(fp, w, wFn) {
      if (fp.length < 2) return null; const L = [], R = [];
      fp.forEach((p, i) => { const A = fp[Math.max(0, i - 1)], B = fp[Math.min(fp.length - 1, i + 1)], g = Math.atan2(B[1] - A[1], B[0] - A[0]), ww = (wFn ? wFn(i) : w) / 2;
        // 프레임에서 (f, x): 진행 = (cos g, sin g), 오른쪽 = (-sin g, cos g)
        L.push([p[0] + Math.sin(g) * ww, p[1] - Math.cos(g) * ww]); R.push([p[0] - Math.sin(g) * ww, p[1] + Math.cos(g) * ww]); });
      const c = clip(L.concat(R.reverse())); return c.length > 2 ? c : null;
    }
    const featFrame = f => { const ex = EXIT_IDS.includes(f.id); return dens(f.p.map(q => toF(q, ex))); };
    const inBox = fp => fp.some(q => q[0] > near && q[0] < far && Math.abs(q[1]) < (o.side ?? 260) + q[0] * 1.2);

    let svg = '';
    const add = s => svg += s;
    // 땅
    const horizon = hy + F * Hc / (warp(far) + back);   // 가장 먼 곳의 화면 높이
    add(`<defs><linearGradient id="r9sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C0.sky0}"/><stop offset="1" stop-color="${C0.sky1}"/></linearGradient>`
      + `<linearGradient id="r9asph" gradientUnits="userSpaceOnUse" x1="0" y1="${o.H}" x2="0" y2="${horizon}"><stop offset="0" stop-color="#2B2F33"/><stop offset=".55" stop-color="#202326"/><stop offset="1" stop-color="#16181A"/></linearGradient>`
      + `<linearGradient id="r9fog" gradientUnits="userSpaceOnUse" x1="0" y1="${horizon - 40}" x2="0" y2="${horizon + (o.fogH ?? 90)}"><stop offset="0" stop-color="${C0.sky1}" stop-opacity="1"/><stop offset=".35" stop-color="${C0.sky1}" stop-opacity=".85"/><stop offset="1" stop-color="${C0.sky1}" stop-opacity="0"/></linearGradient>`
      + `<radialGradient id="r9lamp" cx=".5" cy="1" r=".75"><stop offset="0" stop-color="#F3F5F6" stop-opacity=".10"/><stop offset=".6" stop-color="#F3F5F6" stop-opacity=".03"/><stop offset="1" stop-color="#F3F5F6" stop-opacity="0"/></radialGradient></defs>`);
    add(`<rect width="${o.W}" height="${o.H}" fill="${C0.ground}"/><rect width="${o.W}" height="${Math.max(0, horizon + 2)}" fill="url(#r9sky)"/>`);
    const F_ = D0.features;
    F_.filter(f => f.k === 'park' || f.k === 'water').forEach(f => { const fp = clip(dens(f.p.map(q => toF(q)), 15)); if (fp.length > 2 && inBox(fp)) add(`<path d="${pathOf(fp)}" fill="${f.k === 'park' ? C0.park : C0.water}"/>`); });
    // 길(고속도로 외): 테두리 → 면
    const roads = F_.filter(f => f.k === 'road' && !PED.includes(f.s));
    const rfr = roads.map(f => ({ f, fp: featFrame(f) })).filter(r => inBox(r.fp));
    rfr.filter(r => !r.f.s.startsWith('motorway')).forEach(r => { const rb = ribbon(r.fp, (WID[r.f.s] || 4) + 1.2); if (rb) add(`<path d="${pathOf(rb)}" fill="${C0.roadEdge}"/>`); });
    rfr.filter(r => !r.f.s.startsWith('motorway')).forEach(r => { const rb = ribbon(r.fp, WID[r.f.s] || 4); if (rb) add(`<path d="${pathOf(rb)}" fill="${C0.road}"/>`); });
    // 고속도로 본선 · 연결로 아스팔트
    rfr.filter(r => r.f.s.startsWith('motorway')).forEach(r => { const rb = ribbon(r.fp, r.f.s === 'motorway' ? HALF * 2 + 2.4 : (o.rampW ?? 9)); if (rb) add(`<path d="${pathOf(rb)}" fill="url(#r9asph)"/>`); });
    // 감속차로(예시): 본선 오른쪽, EX-230 ~ 노즈, 앞 60 m 동안 넓어짐
    const decel = o.decel ? (() => { const L = [], R = []; for (let s = EX - 230; s <= EX + 4; s += 5) { const t = Math.min(1, (s - (EX - 230)) / 60); L.push(toF(H.offAt(s, HALF))); R.push(toF(H.offAt(s, HALF + LW * t + .6))); } const c = clip(L.concat(R.reverse())); return c.length > 2 ? c : null; })() : null;
    if (decel) add(`<path d="${pathOf(decel)}" fill="url(#r9asph)"/>`);
    // 본선 차로선: 내 쪽 본선(47702844)만 실제 간격 점선(8 m 칠 · 12 m 빔), 반대쪽은 테두리만
    const mainS = (s, off) => toF(H.offAt(s, off));
    const sA = Math.max(0, s0 - back - 10), sB = Math.min(EX + 10, s0 + (o.laneFar ?? 600));
    const lineW = o.lineW ?? .22;
    const solid = (off, a, b, w, col) => { const fp = []; for (let s = a; s <= b; s += 4) fp.push(mainS(s, off)); const rb = ribbon(fp, w); if (rb) add(`<path d="${pathOf(rb)}" fill="${col}"/>`); };
    // 화물차 지정차로 밖(1 · 2차로) 어둡게 — 별표 9: 편도 4차로 고속도로에서 화물차는 3 · 4차로
    if (o.truckLanes) { const fp = []; for (let s = sA; s <= sB; s += 5) fp.push(mainS(s, -HALF + LW)); const rb = ribbon(fp, LW * 2); if (rb) add(`<path d="${pathOf(rb)}" fill="${C0.dim}"/>`);
      // 빗금(차로 안 사선) — 어둡게 한 칸이 「그림자」가 아니라 「표시」로 읽히게
      for (let s = Math.ceil(sA / 6) * 6; s < sB; s += 6) { const p1 = mainS(s, -HALF + .4), p2 = mainS(s + 4, -HALF + LW * 2 - .4); const rb2 = ribbon(dens([p1, p2], 2), .4); if (rb2) add(`<path d="${pathOf(rb2)}" fill="rgba(243,245,246,.26)"/>`); } }
    solid(-HALF, sA, sB, lineW * 1.3, C0.edge); solid(HALF, sA, o.decel ? EX - 230 : sB, lineW * 1.3, C0.edge);
    for (let i = 1; i < NL; i++) { const off = -HALF + i * LW; for (let s = Math.floor(sA / 20) * 20; s < sB; s += 20) { const fp = [mainS(s, off), mainS(s + 8, off)]; if (fp[1][0] < near) continue; const rb = ribbon(dens(fp, 2), lineW); if (rb) add(`<path d="${pathOf(rb)}" fill="${C0.line}"/>`); } }
    if (o.decel) { for (let s = EX - 230; s < EX; s += 6) { const fp = [mainS(s, HALF), mainS(s + 3, HALF)]; const rb = ribbon(dens(fp, 1.5), lineW * 1.4); if (rb) add(`<path d="${pathOf(rb)}" fill="${C0.line}"/>`); } solid(HALF + LW + .6, EX - 170, EX + 4, lineW * 1.3, C0.edge); }
    // 콘크리트 중앙 분리대(본선 왼쪽 끝 바깥 0.6 m, 높이 0.9 m) · 가드레일(감속차로 끝 바깥, 0.8 m) — 깊이 단서 (예시)
    const wallAlong = (offFn, a, b, h, face, top, step = 4) => { let d = '', dt = ''; let prev = null;
      for (let s = a; s <= b; s += step) { const q = toF(H.offAt(s, offFn(s)), s > EX); if (q[0] < near || q[0] > far) { prev = null; continue; }
        if (prev) { const p1 = proj(prev[0], prev[1]), p2 = proj(q[0], q[1]), p3 = proj(q[0], q[1], h), p4 = proj(prev[0], prev[1], h);
          d += `M${p1[0].toFixed(1)} ${p1[1].toFixed(1)}L${p2[0].toFixed(1)} ${p2[1].toFixed(1)}L${p3[0].toFixed(1)} ${p3[1].toFixed(1)}L${p4[0].toFixed(1)} ${p4[1].toFixed(1)}Z`;
          dt += `M${p4[0].toFixed(1)} ${p4[1].toFixed(1)}L${p3[0].toFixed(1)} ${p3[1].toFixed(1)}`; }
        prev = q; }
      if (d) add(`<path d="${d}" fill="${face}"/><path d="${dt}" stroke="${top}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`); };
    if (o.barriers) {
      wallAlong(() => -HALF - .6, sA, sB, .9, C0.barrier, C0.barrierTop);
      wallAlong(s => s < EX - 230 ? HALF + .5 : HALF + LW + 1.1, sA, EX - 8, .8, '#1B1E21', C0.rail);
    }
    // 전조등 빛(가까운 노면만 아주 옅게)
    if (o.lamp) add(`<ellipse cx="${cx}" cy="${o.H + 30}" rx="${o.W * .42}" ry="${o.H * .42}" fill="url(#r9lamp)"/>`);
    // 건물: 바닥 → 벽 → 지붕, 먼 것부터
    const blds = F_.filter(f => f.k === 'building').map(f => ({ f, fp: clip(f.p.map(q => toF(q))) })).filter(b => b.fp.length > 2 && inBox(b.fp))
      .map(b => { const area = Math.abs(b.f.p.reduce((s, q, i, A) => { const r = A[(i + 1) % A.length]; return s + q[0] * r[1] - r[0] * q[1]; }, 0)) / 2; return Object.assign(b, { h: area > 500 ? 30 + (b.f.id % 5) * 6 : area > 150 ? 12 : 6, d: Math.min(...b.fp.map(q => q[0])) }); })
      .sort((p, q) => q.d - p.d);
    if (o.buildings !== false) blds.forEach(b => { const fp = b.fp, h = b.h * (o.bScale ?? 1); let walls = '';
      let walls2 = '';
      for (let i = 0; i < fp.length; i++) { const A = fp[i], B = fp[(i + 1) % fp.length]; const p1 = proj(A[0], A[1]), p2 = proj(B[0], B[1]), p3 = proj(B[0], B[1], h), p4 = proj(A[0], A[1], h);
        const q = `M${p1[0].toFixed(1)} ${p1[1].toFixed(1)}L${p2[0].toFixed(1)} ${p2[1].toFixed(1)}L${p3[0].toFixed(1)} ${p3[1].toFixed(1)}L${p4[0].toFixed(1)} ${p4[1].toFixed(1)}Z`;
        // 카메라 쪽(가까운 면)은 한 단 밝게, 옆면은 어둡게 — 면 방향으로 명암 두 단
        if (Math.abs(B[1] - A[1]) > Math.abs(B[0] - A[0])) walls2 += q; else walls += q; }
      add(`<path d="${walls2}" fill="${C0.wallL}"/><path d="${walls}" fill="${C0.wall}"/><path d="${pathOf(fp, h)}" fill="${C0.roof}" stroke="${C0.roofEdge}" stroke-width=".8"/>`); });
    // 경로 리본(흰) · 유도선 띠
    const lane = o.lanePath || (() => 0);
    const atRoute = (s, off) => toF(H.offAt(s, off), s > EX);
    const routeFP = (a, b, offFn, step = 3) => { const fp = []; for (let s = a; s <= b; s += step) fp.push(atRoute(s, offFn(s))); return fp; };
    const bands = o.band || [];
    if (o.ribbon !== false) {
      let pieces = [[s0 + (o.ribbonFrom ?? 5), o.routeEnd ?? EX + 400]];
      bands.filter(b => b.mine).forEach(({ from: a0, mineFrom, to: b1 }) => { const a1 = mineFrom ?? a0; pieces = pieces.flatMap(([x, y]) => (b1 <= x || a1 >= y) ? [[x, y]] : [[x, a1], [b1, y]].filter(([m, n]) => n - m > 1)); });
      pieces.forEach(([a1, b1]) => { const rb = ribbon(routeFP(a1, b1, lane), o.ribbonW ?? 1.4); if (rb) add(`<path d="${pathOf(rb)}" fill="${C0.route}" fill-opacity="${o.ribbonOp ?? .92}"/>`); });
    }
    bands.forEach(b => {
      const fp = routeFP(Math.max(b.from, s0 - back), b.to, b.off || lane, 2); const rb = ribbon(fp, b.w ?? 2.4);
      if (rb) add(`<path d="${pathOf(rb)}" fill="${b.color}"/>`);
      // 갈매기(흰 V) — 실제 간격 6.5 m(100 km/h)보다 크게 벌려 화면에서 셀 수 있게 (예시)
      if (b.chev) for (let s = Math.ceil(b.from / b.chev) * b.chev; s < b.to - 2; s += b.chev) { if (s < s0 - 2) continue;
        const c = atRoute(s, (b.off || lane)(s)), c2 = atRoute(s + 1, (b.off || lane)(s + 1)), g = Math.atan2(c2[1] - c[1], c2[0] - c[0]), hw = (b.w ?? 2.4) / 2, len = b.chevL ?? 1.6;
        const tip = [c[0] + Math.cos(g) * len, c[1] + Math.sin(g) * len];
        const l = [c[0] + Math.sin(g) * hw, c[1] - Math.cos(g) * hw], r = [c[0] - Math.sin(g) * hw, c[1] + Math.cos(g) * hw];
        const th = b.chevW ?? .55, l2 = [l[0] + Math.cos(g) * th, l[1] + Math.sin(g) * th], r2 = [r[0] + Math.cos(g) * th, r[1] + Math.sin(g) * th], tip2 = [tip[0] + Math.cos(g) * th, tip[1] + Math.sin(g) * th];
        if (l[0] < near || r[0] < near) continue;
        add(`<path d="${pathOf([l, tip, r, r2, tip2, l2])}" fill="${b.chevCol || '#16191C'}" fill-opacity=".9"/>`); }
    });
    // 수평선 도시 불빛(아주 옅은 띠)
    if (o.fog !== false) add(`<rect x="0" y="${(horizon - 26).toFixed(1)}" width="${o.W}" height="36" fill="url(#r9hz)"/><defs><linearGradient id="r9hz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2A3036" stop-opacity="0"/><stop offset=".7" stop-color="#2A3036" stop-opacity=".55"/><stop offset="1" stop-color="#2A3036" stop-opacity="0"/></linearGradient></defs>`);
    // 안개: 수평선 둘레를 하늘 색으로 덮어 먼 연결로 · 차로선이 한 점으로 모이는 끝을 지움
    if (o.fog !== false) add(`<rect x="0" y="${Math.max(0, horizon - 40)}" width="${o.W}" height="${(o.fogH ?? 90) + 40}" fill="url(#r9fog)"/>`);
    // 가로등(중앙 분리대 위, 36 m 간격, 높이 10 m · 팔 2 m) + 노면 빛 웅덩이 — 먼 곳으로 작아지는 반복이 깊이를 만듦 (예시)
    if (o.poles) { let pl = '', glow = '';
      for (let s = Math.ceil((s0 + 6) / 36) * 36; s < Math.min(EX + 60, s0 + 420); s += 36) {
        const b = toF(H.offAt(s, -HALF - .6)); if (b[0] < near + 2 || b[0] > far) continue;
        const arm = toF(H.offAt(s, -HALF + 1.6));
        const p0 = proj(b[0], b[1], 0), p1 = proj(b[0], b[1], 10), p2 = proj(arm[0], arm[1], 10), k = F / (warp(b[0]) + back);
        const op = Math.max(.15, Math.min(1, 1 - (b[0] - 60) / 360)).toFixed(2);
        pl += `<g opacity="${op}"><path d="M${p0[0].toFixed(1)} ${p0[1].toFixed(1)}L${p1[0].toFixed(1)} ${p1[1].toFixed(1)}L${p2[0].toFixed(1)} ${p2[1].toFixed(1)}" stroke="#3A3F44" stroke-width="${Math.max(1, k * .22).toFixed(1)}" fill="none" stroke-linecap="round"/>`
          + `<ellipse cx="${p2[0].toFixed(1)}" cy="${(p2[1] + k * .1).toFixed(1)}" rx="${Math.max(1.5, k * .5).toFixed(1)}" ry="${Math.max(1, k * .14).toFixed(1)}" fill="#E8ECEF"/></g>`;
        const g = toF(H.offAt(s, -HALF + 2.4)), gp = proj(g[0], g[1], 0);
        glow += `<ellipse cx="${gp[0].toFixed(1)}" cy="${gp[1].toFixed(1)}" rx="${(k * 7).toFixed(1)}" ry="${(k * 7 * (F * Hc / (warp(g[0]) + back) / (k * 7) * .2 + .12)).toFixed(1)}" fill="url(#r9pool)"/>`;
      }
      add(`<defs><radialGradient id="r9pool"><stop offset="0" stop-color="#F3F5F6" stop-opacity=".09"/><stop offset="1" stop-color="#F3F5F6" stop-opacity="0"/></radialGradient></defs>` + glow + pl); }
    const P = (s, off, z = 0) => { const q = atRoute(s, off); return proj(q[0], q[1], z); };
    const scaleAt = (s, off) => { const q = atRoute(s, off); return F / (warp(q[0]) + back); };   // 1 m 당 px
    return { svg, P, scaleAt, proj, toF, fNose, horizon };
  }

  // box 에 그려 넣음. 우리 차는 truck_rear_top 렌더를 차로 위에
  function draw(box, o) {
    const W = o.W ?? box.clientWidth, Hh = o.H ?? box.clientHeight;
    const r = make(Object.assign({ W, H: Hh, cx: W / 2, hy: Hh * .2 }, o));
    let html = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Hh}" viewBox="0 0 ${W} ${Hh}" style="position:absolute;left:0;top:0">${r.svg}</svg>`;
    if (o.truck) { const off = (o.lanePath || (() => 0))(o.s); const [tx, ty] = r.P(o.s + (o.truckAhead ?? 3), off), k = r.scaleAt(o.s + (o.truckAhead ?? 3), off), w = k * (o.truckW ?? 2.3);
      html += `<div class="r3-sh" style="position:absolute;left:${tx - w * .7}px;top:${ty - w * .25}px;width:${w * 1.4}px;height:${w * .5}px;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.75),rgba(0,0,0,0))"></div>`
        + `<img class="r3-truck" src="${o.truck}" alt="우리 차 1톤 탑차" style="position:absolute;left:${tx - w / 2}px;top:${ty - w * 728 / 412 * (o.truckSquash ?? .78)}px;width:${w}px;height:${w * 728 / 412 * (o.truckSquash ?? .78)}px;filter:drop-shadow(0 6px 8px rgba(0,0,0,.6))">`; }
    box.innerHTML = html;
    return r;
  }
  window.R3 = { HALFW: HALF,  make, draw, C: C0, EX, LW, HALF, laneOff: H.laneOff };
})();
