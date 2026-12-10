/* r8 drive — 중동IC 고속도로 지도(OSM 실제 도로 모양) + 차로 · 색깔 유도선 그리기
   데이터: hwy-data.js (vendor/sangdong-map.js 와 같은 OSM 원본에서 잘라 옴, © OpenStreetMap contributors · ODbL)
   경로: 수도권제1순환고속도로 남쪽 방향(OSM way 47702844) → 중동IC 진출(47703157 · 1206165482 · 47703159, 「중동(상동)」 2차로) → 순환서로 → 길주로 → 104동
   색깔 유도선 위치 · 길이는 매뉴얼 기준(진출 시점 100 m 앞 ~ 노즈 뒤 10 m)을 따른 (예시) — 실제 중동IC 도색 여부는 확인 못 함 */
(function () {
  const D = window.HWY_DATA, R = D.route, C = D.cum, EX = D.exitAt;
  // 색: 지도 바탕은 r7 center.js 어두운 지도 그대로
  const COL = { ground: '#0E1012', park: '#131916', water: '#10171D', bldg: '#1E2124', bedge: '#2B2F33', road: '#2E3236', redge: '#16191B', path: '#202427',
    asph: '#25282B', lane: 'rgba(243,245,246,.55)', edge: 'rgba(243,245,246,.75)', route: '#FFD400', halo: '#0A0B0C' };   // r9: 경로 · 유도 띠 = 포인트 노랑(사용자 결정 2026-12-03)
  const LW = 3.6, NL = 4;                    // 차로 폭(m) · 본선 차로 수(OSM lanes=4)
  const laneOff = i => (i - (NL + 1) / 2) * LW;   // 진행 방향 오른쪽 +, i = 1(왼쪽 끝) … 4(오른쪽 끝)
  const WID = { motorway: 17, motorway_link: 8, trunk: 14, primary: 14, secondary: 12, tertiary: 10, tertiary_link: 7, secondary_link: 7, residential: 7, unclassified: 6, living_street: 6, service: 4 };
  const PED = ['footway', 'path', 'steps', 'cycleway', 'pedestrian', 'bridleway', 'track'];

  // 경로 위 s(m) 지점 · 방향
  function at(s) {
    s = Math.max(0, Math.min(C[C.length - 1], s)); let i = 1; while (i < R.length - 1 && C[i] < s) i++;
    const a = R[i - 1], b = R[i], L = C[i] - C[i - 1] || 1, t = (s - C[i - 1]) / L;
    return { p: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], ang: Math.atan2(b[1] - a[1], b[0] - a[0]) };
  }
  // 부드러운 방향(앞뒤 평균) — 꺾임에서 띠가 튀지 않게
  function dir(s) { const a = at(s - 12).p, b = at(s + 12).p; return Math.atan2(b[1] - a[1], b[0] - a[0]); }
  // 경로를 따라가며 옆으로 off(m) 밀린 점 (y가 남쪽 +, 진행 방향 오른쪽 = (-sin, cos))
  function offAt(s, off) { const q = at(s).p, a = dir(s); return [q[0] - Math.sin(a) * off, q[1] + Math.cos(a) * off]; }
  // 임의 폴리라인 옆으로 밀기
  function offsetLine(pts, off) {
    return pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)]; const g = Math.atan2(b[1] - a[1], b[0] - a[0]); return [p[0] - Math.sin(g) * off, p[1] + Math.cos(g) * off]; });
  }
  const way = id => D.features.find(f => f.id === id);

  /* 지도 그리기
     o.s: 우리 차 위치(경로 m) · o.z: 1 m 당 px · o.ax/ay: 우리 차 화면 자리 · o.W/H
     o.lanes: 본선 차로선 · o.band: 유도선 [{from, to, lane, color}] · o.ribbon: 흰 경로 리본 · o.north: 북쪽 위(heading-up 아님) */
  function svg(o) {
    const W = o.W, H = o.H, z = o.z, s0 = o.s, me = at(s0).p, rot = o.north ? 0 : -dir(s0) - Math.PI / 2;
    const co = Math.cos(rot), si = Math.sin(rot);
    const T = q => { const x = q[0] - me[0], y = q[1] - me[1]; return [o.ax + (co * x - si * y) * z, o.ay + (si * x + co * y) * z]; };
    const P = pts => pts.map((q, i) => { const t = T(q); return (i ? 'L' : 'M') + t[0].toFixed(1) + ' ' + t[1].toFixed(1); }).join('');
    const inView = f => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; f.p.forEach(q => { const t = T(q); x0 = Math.min(x0, t[0]); x1 = Math.max(x1, t[0]); y0 = Math.min(y0, t[1]); y1 = Math.max(y1, t[1]); }); return x1 > -300 && x0 < W + 300 && y1 > -300 && y0 < H + 300; };
    const F = D.features.filter(inView);
    let g = `<rect width="${W}" height="${H}" fill="${COL.ground}"/>`;
    F.filter(f => f.k === 'park').forEach(f => g += `<path d="${P(f.p)}Z" fill="${COL.park}"/>`);
    F.filter(f => f.k === 'water').forEach(f => g += `<path d="${P(f.p)}Z" fill="${COL.water}"/>`);
    F.filter(f => f.k === 'building').forEach(f => g += `<path d="${P(f.p)}Z" fill="${COL.bldg}" stroke="${COL.bedge}" stroke-width="${Math.max(.6, .35 * z).toFixed(2)}"/>`);
    const roads = F.filter(f => f.k === 'road');
    const w = f => (WID[f.s] || 3) * z;
    g += '<g fill="none" stroke-linecap="round" stroke-linejoin="round">';
    roads.filter(f => !PED.includes(f.s)).forEach(f => g += `<path d="${P(f.p)}" stroke="${COL.redge}" stroke-width="${(w(f) + Math.max(2, .8 * z)).toFixed(1)}"/>`);
    roads.filter(f => PED.includes(f.s)).forEach(f => g += `<path d="${P(f.p)}" stroke="${COL.path}" stroke-width="${Math.max(1, 1.6 * z).toFixed(1)}" stroke-dasharray="${(2 * z).toFixed(1)} ${(2 * z).toFixed(1)}"/>`);
    roads.filter(f => !PED.includes(f.s) && !f.s.startsWith('motorway')).forEach(f => g += `<path d="${P(f.p)}" stroke="${COL.road}" stroke-width="${w(f).toFixed(1)}"/>`);
    // 고속도로: 아스팔트 조금 더 어둡게 + 차로선
    roads.filter(f => f.s.startsWith('motorway')).forEach(f => g += `<path d="${P(f.p)}" stroke="${COL.asph}" stroke-width="${w(f).toFixed(1)}"/>`);
    if (o.lanes) {
      roads.filter(f => f.s === 'motorway').forEach(f => {
        const half = NL * LW / 2;
        [-half, half].forEach(off => g += `<path d="${P(offsetLine(f.p, off))}" stroke="${COL.edge}" stroke-width="${Math.max(1, .18 * z).toFixed(2)}"/>`);
        for (let i = 1; i < NL; i++) g += `<path d="${P(offsetLine(f.p, -half + i * LW))}" stroke="${COL.lane}" stroke-width="${Math.max(1, .14 * z).toFixed(2)}" stroke-dasharray="${(8 * z).toFixed(1)} ${(12 * z).toFixed(1)}" stroke-linecap="butt"/>`;
      });
      roads.filter(f => f.s === 'motorway_link').forEach(f => [-4, 4].forEach(off => g += `<path d="${P(offsetLine(f.p, off))}" stroke="${COL.edge}" stroke-opacity=".6" stroke-width="${Math.max(1, .16 * z).toFixed(2)}"/>`));
    }
    // 감속차로: 진출 노즈 앞 o.decel.len(m) 동안 본선 오른쪽에 한 차로가 생겨 남 (모양은 (예시))
    if (o.decel) { const { from, to } = o.decel, half = NL * LW / 2, L = [], Rr = [];
      for (let s = from; s <= to; s += 5) { const t = Math.min(1, (s - from) / 60); L.push(offAt(s, half)); Rr.push(offAt(s, half + LW * t)); }
      g += `<path d="${P(L.concat(Rr.reverse()))}Z" fill="${COL.asph}" stroke="none"/>`;
      const seg2 = []; for (let s = from + 60; s <= to; s += 5) seg2.push(offAt(s, half + LW));
      g += `<path d="${P(seg2)}" stroke="${COL.edge}" stroke-width="${Math.max(1, .18 * z).toFixed(2)}"/>`;
      const seg3 = []; for (let s = from; s <= to; s += 5) seg3.push(offAt(s, half));
      g += `<path d="${P(seg3)}" stroke="${COL.lane}" stroke-width="${Math.max(1, .14 * z).toFixed(2)}" stroke-dasharray="${(3 * z).toFixed(1)} ${(3 * z).toFixed(1)}" stroke-linecap="butt"/>`; }
    g += '</g>';
    // 경로 · 유도선 (흰 리본 → 유도선 구간에선 유도선 색으로 바뀜)
    const seg = (a, b, offFn, step = 6) => { const pts = []; for (let s = a; s <= b; s += step) pts.push(offAt(s, offFn(s))); pts.push(offAt(b, offFn(b))); return pts; };
    const bands = o.band || [];
    const lanePath = o.lanePath || (() => 0);
    let ov = '<g fill="none" stroke-linecap="round" stroke-linejoin="round">';
    if (o.ribbon !== false) {
      const end = o.routeEnd ?? C[C.length - 1];
      // 리본은 유도선 앞까지만, 유도선 끝난 뒤 다시 이어짐
      const cuts = bands.filter(b => b.mine).map(b => [b.from, b.to]);
      let pieces = [[s0, end]];
      cuts.forEach(([a, b]) => { pieces = pieces.flatMap(([x, y]) => (b <= x || a >= y) ? [[x, y]] : [[x, a], [b, y]].filter(([m, n]) => n - m > 1)); });
      const rw = o.ribbonW || 2.2;   // m
      pieces.forEach(([a, b]) => { const d = P(seg(a, b, lanePath)); ov += `<path d="${d}" stroke="${COL.halo}" stroke-opacity=".9" stroke-width="${(rw * z + 6).toFixed(1)}"/><path d="${d}" stroke="${COL.route}" stroke-width="${(rw * z).toFixed(1)}"/>`; });
    }
    bands.forEach(b => {
      const d = P(seg(Math.max(b.from, o.bandFromMe ? s0 : -1e9), b.to, b.off || lanePath, 4));
      const bw = (b.w || 1.6) * z;
      ov += `<path d="${d}" stroke="${COL.halo}" stroke-opacity=".55" stroke-width="${(bw + 4).toFixed(1)}"/><path d="${d}" stroke="${b.color}" stroke-width="${bw.toFixed(1)}" stroke-linecap="butt"/>`;
      // 갈매기 표시(흰 V, 실제 도색처럼 일정 간격) — 매뉴얼 2.3.4: 본선 100 km/h 이상 6.5 m 간격(화면에선 크게 벌려 그림)
      if (b.chev) for (let s = b.from + 6; s < b.to - 4; s += b.chev) {
        const c = offAt(s, (b.off || lanePath)(s)), a2 = dir(s), L = (b.w || 1.6) / 2;
        const f = [c[0] + Math.cos(a2) * L * .9, c[1] + Math.sin(a2) * L * .9];
        const l = [c[0] + Math.sin(a2) * L - Math.cos(a2) * 0, c[1] - Math.cos(a2) * L];
        const r = [c[0] - Math.sin(a2) * L, c[1] + Math.cos(a2) * L];
        ov += `<path d="${P([l, f, r])}" stroke="${b.chevCol || '#16191C'}" stroke-opacity=".9" stroke-width="${Math.max(1.5, .35 * z).toFixed(1)}" stroke-linecap="butt" stroke-linejoin="miter"/>`;
      }
    });
    ov += '</g>';
    // 표시할 점(화면 좌표로 돌려줌)
    const pins = {}; (o.pins || []).forEach(([k, q]) => pins[k] = T(q));
    return { html: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${g}${ov}${Object.entries(pins).map(([k, t]) => `<circle data-pin="${k}" cx="${t[0].toFixed(1)}" cy="${t[1].toFixed(1)}" r="1" fill="none"/>`).join('')}</svg>`, T, pins };
  }

  // 차로 바꾸기 길: from 차로 → to 차로를 a~b(m) 사이에서 부드럽게, 진출 노즈 뒤로는 연결로 가운데(0)
  function lanePlan(steps) {
    // steps: [[s, off], ...] 사이를 코사인으로 이음
    return s => { if (s <= steps[0][0]) return steps[0][1]; for (let i = 1; i < steps.length; i++) if (s <= steps[i][0]) { const [a, oa] = steps[i - 1], [b, ob] = steps[i]; const t = (1 - Math.cos(Math.PI * (s - a) / (b - a))) / 2; return oa + (ob - oa) * t; } return steps[steps.length - 1][1]; };
  }

  // 원근으로 눕힌 지도: box 안에 svg를 크게 그려 rotateX로 눕힘. 우리 차 자리는 그대로
  function tilted(box, o) {
    const W = box.clientWidth, H = box.clientHeight, k = o.over || 2.6;
    const SW = Math.round(W * k), SH = Math.round(H * k * (o.deep || 1.6));
    const ax = SW / 2, ay = SH - (H - o.carY) - (o.below || 0);
    const r = svg(Object.assign({}, o, { W: SW, H: SH, ax, ay }));
    box.innerHTML = `<div class="tilt" style="position:absolute;left:${(W - SW) / 2}px;top:${H - SH + (o.below || 0)}px;width:${SW}px;height:${SH}px;transform-origin:${ax}px ${ay}px;transform:perspective(${o.persp || 900}px) rotateX(${o.tilt || 55}deg)">${r.html}</div>`;
    return r;
  }
  // 화면(캔버스) 좌표로: data-pin 원의 화면 위치
  function pinXY(root, key, cv) {
    const el = root.querySelector(`[data-pin="${key}"]`); if (!el) return null;
    const b = el.getBoundingClientRect(), c = cv.getBoundingClientRect(), s = c.width / cv.offsetWidth;
    return [(b.left + b.width / 2 - c.left) / s, (b.top + b.height / 2 - c.top) / s];
  }
  window.HWY = { D, at, dir, offAt, svg, tilted, pinXY, lanePlan, laneOff, COL, EX, LEN: C[C.length - 1], way };
})();
