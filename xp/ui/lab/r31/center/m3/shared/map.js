/* r11 C — 낮 지도(카드 OS의 내비 카드 안). OSM 실제 데이터(r9 hwy-data.js, © OpenStreetMap contributors · ODbL)
   mode 'top' = 위에서 본 진행 방향 위 지도, 'persp' = 하늘 · 안개 · 입체 건물이 있는 원근 지도
   이름표는 눕히지 않고 화면에 바로 섬(양산 내비 방식) */
(function () {
  const D = window.HWY_DATA, R = D.route, C = D.cum, EX = D.exitAt, LEN = C[C.length - 1];
  const DAY = {
    ground: '#ECEBE4', park: '#C7DFB5', parkEdge: '#B6D3A2', water: '#AEC3BC', roof: '#DDDAD1', wall: '#C4C0B5', wallDark: '#B3AEA2',
    casing: { motorway: '#7F7B72', motorway_link: '#8E8A80', secondary: '#A39E92', tertiary: '#B8B3A7', tertiary_link: '#B8B3A7', secondary_link: '#B8B3A7', residential: '#CFCBC1', unclassified: '#CFCBC1', living_street: '#D8D5CC', service: '#DAD7CE' },
    fill: { motorway: '#FFFFFF', motorway_link: '#FFFFFF', secondary: '#FFFFFF', tertiary: '#FFFFFF', residential: '#FFFFFF', service: '#F7F6F2' },
    path: '#CFCBC0', lane: '#FFFFFF', edge: '#FFFFFF', asph: '#CFCDC6', asphOpp: '#B4B1A9', route: '#FFD400', halo: '#16191C', label: '#3B3E42', labelMajor: '#16191C', parkLabel: '#4E6B3C',
    labelHalo: '#FFFFFF', bstroke: '#CBC7BC', waterLabel: '#3E6A5E', shadow: '#000', tree1: '#8C9A82', tree2: '#9DAA93', tree3: '#7E8F78', tree4: '#93A389', verge: '#C9D8BC'
  };
  // 밤: r11 A 어두운 지도 팔레트(a.js C)를 따름
  const NIGHT = {   // M2: r9 센터 어두운 지도 색 그대로(r9/center/shared/center.js MAPVAR) — 바탕 #0E1012 · 블록 #1E2124 · 길 #2E3236
    ground: '#0E1012', park: '#131916', parkEdge: '#17201B', water: '#10171D', roof: '#1E2124', wall: '#181B1E', wallDark: '#141618',
    casing: { motorway: '#16191B', motorway_link: '#16191B', secondary: '#16191B', tertiary: '#16191B', tertiary_link: '#16191B', secondary_link: '#16191B', residential: '#16191B', unclassified: '#16191B', living_street: '#16191B', service: '#16191B' },
    fill: { motorway: '#3A3F44', motorway_link: '#3A3F44', secondary: '#33373B', tertiary: '#33373B', tertiary_link: '#33373B', secondary_link: '#33373B', residential: '#2E3236', unclassified: '#2E3236', living_street: '#2A2E32', service: '#272A2E' },
    path: '#202427', lane: 'rgba(243,245,246,.42)', edge: 'rgba(243,245,246,.62)', asph: '#25282B', asphOpp: '#1F2225', route: '#FFD400', halo: '#0A0B0C',
    label: '#858C93', labelMajor: '#A3AAB1', parkLabel: '#6F8A73', labelHalo: '#0E1012', bstroke: '#2B2F33', waterLabel: '#6F858C', shadow: '#000', tree1: '#131916', tree2: '#17201B', tree3: '#131916', tree4: '#17201B', verge: '#131916'
  };


  const WID = { motorway: 18, motorway_link: 10, trunk: 14, primary: 14, secondary: 13, tertiary: 10, tertiary_link: 7, secondary_link: 7, residential: 7, unclassified: 6, living_street: 5, service: 4 };
  const RANK = { service: 0, living_street: 0, unclassified: 1, residential: 1, tertiary_link: 2, secondary_link: 2, tertiary: 3, secondary: 4, motorway_link: 5, motorway: 6 };
  const PED = ['footway', 'path', 'steps', 'cycleway', 'pedestrian', 'bridleway', 'track'];
  const LW = 3.6, NL = 4, laneOff = i => (i - (NL + 1) / 2) * LW;

  function at(s) { s = Math.max(0, Math.min(LEN, s)); let i = 1; while (i < R.length - 1 && C[i] < s) i++; const a = R[i - 1], b = R[i], L = C[i] - C[i - 1] || 1, t = (s - C[i - 1]) / L; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
  function dir(s) { const a = at(s - 14), b = at(s + 14); return Math.atan2(b[1] - a[1], b[0] - a[0]); }
  function offAt(s, off) { const q = at(s), a = dir(s); return [q[0] - Math.sin(a) * off, q[1] + Math.cos(a) * off]; }
  function offsetLine(pts, off) { return pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)]; const g = Math.atan2(b[1] - a[1], b[0] - a[0]); return [p[0] - Math.sin(g) * off, p[1] + Math.cos(g) * off]; }); }
  function lanePlan(steps) { return s => { if (s <= steps[0][0]) return steps[0][1]; for (let i = 1; i < steps.length; i++) if (s <= steps[i][0]) { const [a, oa] = steps[i - 1], [b, ob] = steps[i]; const t = (1 - Math.cos(Math.PI * (s - a) / (b - a))) / 2; return oa + (ob - oa) * t; } return steps[steps.length - 1][1]; }; }
  const cen = p => [p.reduce((a, q) => a + q[0], 0) / p.length, p.reduce((a, q) => a + q[1], 0) / p.length];
  const area = p => Math.abs(p.reduce((a, q, i) => { const r = p[(i + 1) % p.length]; return a + q[0] * r[1] - r[0] * q[1]; }, 0) / 2);

  /* o: { W, H, mode, s (경로 위 내 차 m) | center:[x,y] + heading(rad), z(top: px/m), cx, cy(내 차 화면 자리),
          cam:{h, d, pitch(deg), f}, ribbon:{from,to,off(fn)}, band:{from,to,off,w}, lanes:bool, labels:[...], extra(fn) } */
  function render(el, o) {
    const COL = o.theme === 'day' ? DAY : NIGHT;   // M2: 기본 어두운 지도
    const rnd = (x, y) => { const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return v - Math.floor(v); };   // 시드 고정 무작위(위치 해시)
    const W = o.W, H = o.H, mode = o.mode || 'top';
    const me = o.center || at(o.s), hd = o.heading ?? dir(o.s);
    const fx = Math.cos(hd), fy = Math.sin(hd), rx = -Math.sin(hd), ry = Math.cos(hd);
    const loc = q => { const dx = q[0] - me[0], dy = q[1] - me[1]; return [dx * rx + dy * ry, dx * fx + dy * fy]; };   // [오른쪽 X, 앞 Y]
    const cam = Object.assign({ h: 60, d: 70, pitch: 38, f: 900, near: -40, far: 1400 }, o.cam || {});
    const th = cam.pitch * Math.PI / 180, cs = Math.cos(th), sn = Math.sin(th);
    const cx = o.cx ?? W / 2, cy = o.cy ?? H * .72, z = o.z || 1;
    let horizon = null;
    // 원근: 카메라는 내 차 뒤 d m, 높이 h m. 내 차 자리가 (cx, cy)에 오도록 cy0를 맞춤
    const depthOf = (X, Y, hgt = 0) => (cam.h - hgt) * sn + (Y + cam.d) * cs;
    const projP = (X, Y, hgt = 0) => { const dz = depthOf(X, Y, hgt); const up = -(cam.h - hgt) * cs + (Y + cam.d) * sn; return [X * cam.f / dz, -up * cam.f / dz, dz]; };
    let oy = 0;
    if (mode === 'persp') { const c0 = projP(0, 0); oy = cy - c0[1]; horizon = oy - cam.f * sn / cs; }
    const prj = (L, hgt = 0) => mode === 'persp' ? (() => { const p = projP(L[0], L[1], hgt); return [cx + p[0], oy + p[1], p[2]]; })() : [cx + L[0] * z, cy - L[1] * z, 1];
    const scaleAt = L => mode === 'persp' ? cam.f / depthOf(L[0], L[1]) : z;
    const Ymin = mode === 'persp' ? Math.max(cam.near, -cam.d + 6) : -1e9, Ymax = mode === 'persp' ? cam.far : 1e9;
    // 앞뒤 자르기(Y 기준)
    function clipLine(L) { const out = []; let cur = []; for (let i = 0; i < L.length; i++) { const p = L[i]; const ins = p[1] >= Ymin && p[1] <= Ymax; if (i > 0) { const q = L[i - 1], qin = q[1] >= Ymin && q[1] <= Ymax; if (ins !== qin) { const lim = (p[1] < Ymin || q[1] < Ymin) ? Ymin : Ymax; const t = (lim - q[1]) / (p[1] - q[1]); const m = [q[0] + (p[0] - q[0]) * t, lim]; cur.push(m); if (!ins) { out.push(cur); cur = []; } } } if (ins) cur.push(p); } if (cur.length > 1) out.push(cur); return out.filter(c => c.length > 1); }
    function clipPoly(P) { const cut = (pts, keep, lim) => { const r = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; const ai = keep(a), bi = keep(b); if (ai) r.push(a); if (ai !== bi) { const t = (lim - a[1]) / (b[1] - a[1]); r.push([a[0] + (b[0] - a[0]) * t, lim]); } } return r; }; let p = cut(P, q => q[1] >= Ymin, Ymin); if (p.length > 2) p = cut(p, q => q[1] <= Ymax, Ymax); return p.length > 2 ? p : null; }
    const pathOf = (pts, close) => pts.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('') + (close ? 'Z' : '');
    const bound = o.bound || Math.max(W, H) * 1.2 / (mode === 'persp' ? 1 : z) + 200;
    const near = f => { let ok = false; for (const q of f.p) { const L = loc(q); if (mode === 'persp' ? (L[1] > Ymin - 50 && L[1] < Ymax + 50 && Math.abs(L[0]) < L[1] * 1.6 + 400) : (Math.abs(L[0]) < bound && Math.abs(L[1]) < bound)) { ok = true; break; } } return ok; };
    // 진출로 과장(예시): 실제 연결로가 본선과 13 m 안쪽으로 나란히 가서 화면에서 안 갈라져 보임 → at 뒤로 오른쪽으로 벌림
    const bend = o.bend; let bendPt = (q) => q;
    if (bend) { const B0 = at(bend.at), a0 = dir(bend.at), ux = Math.cos(a0), uy = Math.sin(a0), vx = -Math.sin(a0), vy = Math.cos(a0);
      bendPt = q => { const t = (q[0] - B0[0]) * ux + (q[1] - B0[1]) * uy; if (t <= 0) return q; const k = Math.min(1, t / bend.len), e = bend.off * (1 - Math.cos(Math.PI * k)) / 2; return [q[0] + vx * e, q[1] + vy * e]; }; }
    const F = D.features.filter(near).filter(f => !o.skip || !o.skip(f)).map(f => bend && bend.ids.has(f.id) ? Object.assign({}, f, { p: f.p.map(bendPt) }) : f);
    let g = '';
    // 바탕 · 하늘
    if (mode === 'persp') {
      g += `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C9D3D1"/><stop offset="1" stop-color="#E9ECE7"/></linearGradient>
        <linearGradient id="fog" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9ECE7" stop-opacity="1"/><stop offset="1" stop-color="#E9ECE7" stop-opacity="0"/></linearGradient></defs>`;
      g += `<rect width="${W}" height="${H}" fill="${COL.ground}"/>`;
    } else g += `<rect width="${W}" height="${H}" fill="${COL.ground}"/>`;
    const poly = (f, fill, stroke) => { const p = clipPoly(f.p.map(loc)); if (!p) return ''; return `<path d="${pathOf(p.map(q => prj(q)), 1)}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="1"` : ''}/>`; };
    F.filter(f => f.k === 'park').forEach(f => g += poly(f, COL.park, COL.parkEdge));
    F.filter(f => f.k === 'water').forEach(f => g += poly(f, COL.water));
    // 길: 등급 낮은 것부터, 겉선 → 속
    const roads = F.filter(f => f.k === 'road' && !PED.includes(f.s)).sort((a, b) => (RANK[a.s] ?? 0) - (RANK[b.s] ?? 0));
    const peds = F.filter(f => f.k === 'road' && PED.includes(f.s));
    const strokeRoad = (f, extra, color, wmul = 1) => {
      let s = ''; const w = (WID[f.s] || 4) * wmul * (mode === 'top' && f.s === 'motorway' ? 1.5 : 1) * (bend && bend.mul && bend.ids.has(f.id) ? bend.mul : 1);
      clipLine(f.p.map(loc)).forEach(L => {
        if (mode === 'top') { s += `<path d="${pathOf(L.map(q => prj(q)))}" stroke="${color}" stroke-width="${(w * z + extra).toFixed(1)}"/>`; return; }
        // 원근: 길 양쪽 가장자리를 m 단위로 밀어 면으로(가장자리가 매끈하게)
        const ww = w + (extra ? 1.2 : 0); const dense = []; for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 12)); for (let k = 0; k < n; k++) dense.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } dense.push(L[L.length - 1]);
        const A = offsetLine(dense, -ww / 2), B = offsetLine(dense, ww / 2); const pts = A.concat(B.reverse()); if (pts.some(q => q[1] < Ymin - 1)) { const c = clipPoly(pts); if (!c) return; s += `<path d="${pathOf(c.map(q => prj(q)), 1)}" fill="${color}" stroke="none"/>`; return; }
        s += `<path d="${pathOf(pts.map(q => prj(q)), 1)}" fill="${color}" stroke="none"/>`;
      });
      return s;
    };
    g += '<g fill="none" stroke-linecap="round" stroke-linejoin="round">';
    peds.forEach(f => clipLine(f.p.map(loc)).forEach(L => g += `<path d="${pathOf(L.map(q => prj(q)))}" stroke="${COL.path}" stroke-width="${mode === 'top' ? Math.max(1, 1.2 * z).toFixed(1) : 1}" stroke-dasharray="${mode === 'top' ? (2.4 * z).toFixed(1) + ' ' + (2 * z).toFixed(1) : '3 3'}"/>`));
    const cas = mode === 'top' ? Math.max(2, z * 1.4) : 3;
    roads.forEach(f => g += strokeRoad(f, cas, COL.casing[f.s] || COL.casing.residential));
    const opp = f => { const a = loc(f.p[0]), b = loc(f.p[f.p.length - 1]); return b[1] - a[1] < 0; };
    roads.forEach(f => g += strokeRoad(f, 0, (mode === 'persp' && f.s.startsWith('motorway')) ? (f.s === 'motorway' && opp(f) ? COL.asphOpp : COL.asph) : (COL.fill[f.s] || COL.fill.residential)));
    // 고속도로 차로선
    if (o.lanes) {
      const half = NL * LW / 2;
      F.filter(f => f.k === 'road' && f.s === 'motorway').filter(f => { const a = loc(f.p[0]), b = loc(f.p[f.p.length - 1]); return b[1] - a[1] > 0; }).forEach(f => {
        [-half, half].forEach(off => clipLine(offsetLine(f.p, off).map(loc)).forEach(L => g += `<path d="${pathOf(L.map(q => prj(q)))}" stroke="${COL.edge}" stroke-width="2"/>`));
        for (let i = 1; i < NL; i++) clipLine(offsetLine(f.p, -half + i * LW).map(loc)).forEach(L => { // 점선: 원근에서도 길이가 줄게 나눠 그림
          for (let j = 1; j < L.length; j++) { const a = L[j - 1], b = L[j], len = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let t = 0; t < len; t += 20) { const t1 = Math.min(len, t + 8); const A = prj([a[0] + (b[0] - a[0]) * t / len, a[1] + (b[1] - a[1]) * t / len]), B = prj([a[0] + (b[0] - a[0]) * t1 / len, a[1] + (b[1] - a[1]) * t1 / len]); g += `<path d="M${A[0].toFixed(1)} ${A[1].toFixed(1)}L${B[0].toFixed(1)} ${B[1].toFixed(1)}" stroke="${COL.lane}" stroke-width="2" stroke-linecap="butt"/>`; } }
        });
      });
    }
    g += '</g>';
    // 길가(원근): 반대 차로 바깥 방음벽 · 나무 줄, 우리 쪽 연결로 바깥 나무 줄 — 먼 것부터
    if (mode === 'persp' && o.roadside) {
      const items = [];
      const lineAt = (pts, off) => clipLine(offsetLine(pts, off).map(loc));
      const mw = F.filter(f => f.k === 'road' && f.s === 'motorway');
      const strip = (pts, o1, o2) => { const A = offsetLine(pts, o1), B = offsetLine(pts, o2); clipLine(A.map(loc)).length && (() => { const poly2 = clipPoly(A.concat(B.reverse()).map(loc)); if (poly2) g += `<path d="${pathOf(poly2.map(q => prj(q)), 1)}" fill="${COL.verge}"/>`; })(); };
      mw.filter(f => opp(f)).forEach(f => { strip(f.p, WID.motorway / 2 + 1, WID.motorway / 2 + 40); strip(f.p, -WID.motorway / 2 - 6, -WID.motorway / 2 + 2.5); });
      mw.filter(f => opp(f)).forEach(f => {
        lineAt(f.p, WID.motorway / 2 + 2).forEach(L => { for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 10)); for (let k = 0; k < n; k++) { const p0 = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n], p1 = [a[0] + (b[0] - a[0]) * (k + 1) / n, a[1] + (b[1] - a[1]) * (k + 1) / n]; if (p0[1] < 3 || p1[1] < 3) continue; items.push({ d: (p0[1] + p1[1]) / 2, s: `<path d="${pathOf([prj(p0), prj(p1), prj(p1, 4.5), prj(p0, 4.5)], 1)}" fill="#ABA89F" stroke="#ABA89F" stroke-width=".6"/><path d="${pathOf([prj(p0, 4.5), prj(p1, 4.5)])}" stroke="#8C8980" stroke-width="2" fill="none"/>` }); } } });
        lineAt(f.p, WID.motorway / 2 + 9).forEach(L => tree(L, 13));
      });
      F.filter(f => f.k === 'road' && f.s === 'motorway_link').forEach(f => lineAt(f.p, 18).forEach(L => tree(L, 13)));
      if (o.roadside.sameMaxY) mw.filter(f => !opp(f)).forEach(f => lineAt(f.p, WID.motorway / 2 + 12).forEach(L => tree(L, 12, o.roadside.sameMaxY)));
      function tree(L, step, maxY = 1e9) { for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i], len = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len; let t = 0; while (t < len) { const q0 = [a[0] + ux * t, a[1] + uy * t]; const r1 = rnd(Math.round(q0[0]), Math.round(q0[1])), r2 = rnd(Math.round(q0[1]), Math.round(q0[0]) + 7), r3 = rnd(Math.round(q0[0]) + 3, Math.round(q0[1]) - 5); t += step * (.35 + r1 * 1.3);
          if (r3 < .18) continue;                                    // 가끔 빈자리
          const q = [q0[0] + uy * (r2 - .5) * 6, q0[1] - ux * (r2 - .5) * 6]; if (q[1] < 4 || q[1] > maxY) continue;
          const sz = .7 + r2 * .8 + r1 * .4, k = scaleAt(q), base = prj(q), kind = r3 < .45 ? 0 : r3 < .78 ? 1 : 2;   // 0 둥근 나무 · 1 키 큰 나무 · 2 낮은 덤불
          const hh = kind === 1 ? 4.2 * sz : kind === 0 ? 2.2 * sz : .9 * sz, rx = (kind === 1 ? 2.2 : kind === 0 ? 3.6 : 4.8) * k * sz, ry = (kind === 1 ? 3.4 : kind === 0 ? 2.0 : 1.2) * k * sz;
          const c = prj(q, hh), col1 = [COL.tree1, COL.tree3, COL.tree1][kind], col2 = [COL.tree2, COL.tree4, COL.tree2][kind];
          items.push({ d: q[1], s: `<ellipse cx="${base[0].toFixed(1)}" cy="${base[1].toFixed(1)}" rx="${(rx * 1.15).toFixed(1)}" ry="${(1.4 * k * sz).toFixed(1)}" fill="${COL.shadow}" fill-opacity=".08"/>` + (kind === 1 ? `<path d="M${base[0].toFixed(1)} ${base[1].toFixed(1)}L${c[0].toFixed(1)} ${(c[1] + ry * .6).toFixed(1)}" stroke="#7D7768" stroke-width="${Math.max(1, .35 * k).toFixed(1)}"/>` : '') + `<ellipse cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="${col1}"/><ellipse cx="${(c[0] - rx * .2).toFixed(1)}" cy="${(c[1] - ry * .22).toFixed(1)}" rx="${(rx * .72).toFixed(1)}" ry="${(ry * .66).toFixed(1)}" fill="${col2}"/>` }); } } }
      items.sort((a, b) => b.d - a.d).forEach(it => g += it.s);
    }
    // 건물: 원근은 입체(먼 것부터), 위 지도는 평면 + 옅은 그림자
    const blds = F.filter(f => f.k === 'building').map(f => { const L = f.p.map(loc); const c = cen(L); return { f, L, c, a: area(f.p) }; }).filter(b => mode === 'top' || (b.c[1] > 5 && b.c[1] < Ymax));
    if (mode === 'persp') {
      blds.sort((a, b) => b.c[1] - a.c[1]).forEach(b => {
        const hgt = b.a > 1500 ? 42 : b.a > 600 ? 24 : b.a > 200 ? 12 : 7;
        const P = b.L; if (P.some(q => q[1] < 2)) return;
        const walls = P.map((q, i) => { const r = P[(i + 1) % P.length]; return { q, r, d: (q[1] + r[1]) / 2 }; }).sort((a, b2) => b2.d - a.d);
        walls.forEach(w => { const A = prj(w.q), B = prj(w.r), Bt = prj(w.r, hgt), At = prj(w.q, hgt); const nx = w.r[1] - w.q[1]; g += `<path d="${pathOf([A, B, Bt, At], 1)}" fill="${nx > 0 ? COL.wall : COL.wallDark}"/>`; });
        g += `<path d="${pathOf(P.map(q => prj(q, hgt)), 1)}" fill="${COL.roof}"/>`;
      });
    } else {
      blds.forEach(b => { const p = b.L.map(q => prj(q)); g += `<path d="${pathOf(p.map(q => [q[0] + 1.5, q[1] + 2]), 1)}" fill="${COL.shadow}" fill-opacity=".06"/><path d="${pathOf(p, 1)}" fill="${COL.roof}" stroke="${COL.bstroke}" stroke-width="1"/>`; });
    }
    // 경로(겉선 검정 + 노랑)
    const segPt = (s, off) => { const q = offAt(s, off); return bend && s > bend.at ? bendPt(q) : q; };
    const seg = (a, b, off, step = 5) => { const pts = []; for (let s = a; s <= b; s += step) pts.push(segPt(s, off ? off(s) : 0)); pts.push(segPt(b, off ? off(b) : 0)); return pts; };
    const ribbon = (pts, wm, col, halo, hcol = COL.halo) => { let s = ''; clipLine(pts.map(loc)).forEach(L => { if (mode === 'top') { const d = pathOf(L.map(q => prj(q))); s += `<path d="${d}" stroke="${hcol}" stroke-width="${(wm * z + halo).toFixed(1)}"/><path d="${d}" stroke="${col}" stroke-width="${(wm * z).toFixed(1)}"/>`; } else { let a = '', b = ''; for (let i = 1; i < L.length; i++) { const m = [(L[i - 1][0] + L[i][0]) / 2, (L[i - 1][1] + L[i][1]) / 2], k = scaleAt(m), A = prj(L[i - 1]), B = prj(L[i]); const d = `M${A[0].toFixed(1)} ${A[1].toFixed(1)}L${B[0].toFixed(1)} ${B[1].toFixed(1)}`; a += `<path d="${d}" stroke="${hcol}" stroke-width="${(wm * k + halo * Math.min(1, k / 2)).toFixed(1)}"/>`; b += `<path d="${d}" stroke="${col}" stroke-width="${(wm * k).toFixed(1)}"/>`; } s += a + b; } }); return s; };
    /* r25 경로 선: 클러스터 r24와 같은 꺾임 — 바깥은 각, 안쪽은 곡선 (화면 좌표) */
    const simp = (p, e) => { if (p.length < 3) return p; const a = p[0], b = p[p.length - 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let m = 0, k = 0; for (let i = 1; i < p.length - 1; i++) { const d = Math.abs((p[i][0] - a[0]) * (b[1] - a[1]) - (p[i][1] - a[1]) * (b[0] - a[0])) / l; if (d > m) { m = d; k = i; } } return m > e ? simp(p.slice(0, k + 1), e).slice(0, -1).concat(simp(p.slice(k), e)) : [a, b]; };
    const strip = (pts, w, eps) => { const P = simp(pts, eps), L = [], Rr = [], h = w / 2, u = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l, l]; };
      P.forEach((p, i) => { if (!i || i === P.length - 1) { const d = i ? u(P[i - 1], p) : u(p, P[1]); L.push([p[0] + d[1] * h, p[1] - d[0] * h]); Rr.push([p[0] - d[1] * h, p[1] + d[0] * h]); return; }
        const a = u(P[i - 1], p), b = u(p, P[i + 1]), cr = a[0] * b[1] - a[1] * b[0], ct = a[0] * b[0] + a[1] * b[1], ang = Math.atan2(Math.abs(cr), ct), t = h * Math.tan(ang / 2), sg = cr > 0 ? 1 : -1;   // sg 1 = 오른쪽으로 꺾임
        const O = [p[0] + a[1] * h * sg + a[0] * t, p[1] - a[0] * h * sg + a[1] * t], I = [p[0] - a[1] * h * sg - a[0] * t, p[1] + a[0] * h * sg - a[1] * t];
        const out = sg > 0 ? L : Rr, inn = sg > 0 ? Rr : L; if (ang < .3) { out.push(O); inn.push(I); return; }
        const lim = Math.min(a[2], b[2]) * .45, e = Math.min(w * (ang > 1.1 ? 1.5 : 1), lim), k = Math.min(e * 2 - w * (ang > 1.1 ? .6 : .3), lim * 1.6);
        out.push([O[0] - a[0] * e, O[1] - a[1] * e], [O[0] + b[0] * e, O[1] + b[1] * e]);
        for (let j = 0; j <= 14; j++) { const q = j / 14, v = 1 - q, A = [I[0] - a[0] * k, I[1] - a[1] * k], B = [I[0] + b[0] * k, I[1] + b[1] * k]; inn.push([v * v * A[0] + 2 * v * q * I[0] + q * q * B[0], v * v * A[1] + 2 * v * q * I[1] + q * q * B[1]]); } });
      return L.concat(Rr.reverse()); };
    g += '<g fill="none" stroke-linecap="round" stroke-linejoin="round">';
    if (o.ribbon) { const rb = o.ribbon; const rp = rb.pts || seg(rb.from, rb.to, rb.off); if (mode === 'top' && rb.px) { const pg = pathOf(strip(rp.map(q => prj(loc(q))), rb.px, rb.eps || 3), 1); g += `<path d="${pg}" fill="${COL.route}" stroke="${COL.halo}" stroke-width="${rb.halo ?? 4}" stroke-linejoin="miter" paint-order="stroke"/>`; } else g += ribbon(rp, rb.w || 3.2, COL.route, rb.halo ?? 5); }
    if (o.band) { const b = o.band; const pts = seg(b.from, b.to, b.off, 3); if (b.road != null) { const rp = seg(b.road, b.to, b.off, 3); g += ribbon(rp, 9, COL.asph, 6, COL.edge); } g += ribbon(pts, b.w || 2.6, COL.route, 4);
      // 갈매기(검정 V) — 진행 방향을 가리킴
      for (let s = b.from + 10; s < b.to - 6; s += (b.chev || 14)) { const c = segPt(s, b.off(s)), a2 = dir(s) + (bend && s > bend.at && s < bend.at + bend.len ? Math.atan2(bend.off * Math.PI / 2 * Math.sin(Math.PI * (s - bend.at) / bend.len) / bend.len, 1) : 0), L = (b.w || 2.6) / 2 * .95; const f = [c[0] + Math.cos(a2) * L, c[1] + Math.sin(a2) * L]; const l = [c[0] + Math.sin(a2) * L - Math.cos(a2) * L * .6, c[1] - Math.cos(a2) * L - Math.sin(a2) * L * .6]; const r = [c[0] - Math.sin(a2) * L - Math.cos(a2) * L * .6, c[1] + Math.cos(a2) * L - Math.sin(a2) * L * .6]; const Ls = [l, f, r].map(loc); if (Ls.some(q => q[1] < Ymin)) continue; const k = scaleAt(Ls[1]); g += `<path d="${pathOf(Ls.map(q => prj(q)))}" stroke="${COL.halo}" stroke-width="${Math.max(2, .5 * k).toFixed(1)}" stroke-linecap="butt" stroke-linejoin="miter"/>`; } }
    g += '</g>';
    // 하늘 · 안개(원근)
    if (mode === 'persp') { const hy = Math.max(0, horizon); g += `<rect x="0" y="${(hy + 70).toFixed(0)}" width="${W}" height="${o.fog || 140}" fill="url(#fog)"/><rect width="${W}" height="${(hy + 72).toFixed(0)}" fill="url(#sky)"/>`;
      g += `<rect x="0" y="${(hy + 70).toFixed(0)}" width="${W}" height="2" fill="#E9ECE7"/>`; }
    // 덧그림은 하늘 · 안개 위에(지평선 위로 솟는 입체 건물 · 표지 문형이 하늘에 가리지 않게)
    if (o.extra) g += o.extra({ loc, prj, scaleAt, pathOf, offAt, at, dir, me, clipLine, segPt, F, opp, strip });
    // 이름표(바로 섬)
    let lab = '';
    const placed = [];
    const fits = (x, y, w, h) => { if (x - w / 2 < 8 || x + w / 2 > W - 8 || y - h < 8 || y > H - 8) return false; for (const p of placed) if (Math.abs(p[0] - x) < (p[2] + w) / 2 + 8 && Math.abs(p[1] - y) < (p[3] + h) / 2 + 6) return false; return true; };
    const keepOut = o.keepOut || [];
    const inKeep = (x, y, w, h) => keepOut.some(k => x + w / 2 > k[0] && x - w / 2 < k[0] + k[2] && y > k[1] && y - h < k[1] + k[3]);
    const text = (x, y, s, size, col, weight = 600, rot = 0) => { const w = s.length * size * .92, h = size * 1.2; if (!fits(x, y, w, h) || inKeep(x, y, w, h)) return false; placed.push([x, y, w, h]); lab += `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" font-size="${size}" font-weight="${weight}" fill="${col}" stroke="${COL.labelHalo}" stroke-width="4" stroke-linejoin="round" paint-order="stroke"${rot ? ` transform="rotate(${rot.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})"` : ''}>${s}</text>`; return true; };
    (o.labels || []).forEach(L => { const q = prj(loc(L.at)); if (L.pin) { placed.push([q[0], q[1], L.pinW || 40, L.pinH || 40]); return; } text(q[0] + (L.dx || 0), q[1] + (L.dy || 0), L.t, L.size || 18, L.col || COL.labelMajor, L.w || 600); });
    if (o.autoLabels !== false) {
      const named = {}; F.filter(f => f.k === 'road' && f.n && !PED.includes(f.s) && f.s !== 'service').forEach(f => { const k = f.n; const len = f.p.reduce((a, q, i) => i ? a + Math.hypot(q[0] - f.p[i - 1][0], q[1] - f.p[i - 1][1]) : 0, 0); if (!named[k] || named[k].len < len) named[k] = { f, len }; });
      Object.values(named).sort((a, b) => (RANK[b.f.s] ?? 0) - (RANK[a.f.s] ?? 0) || b.len - a.len).forEach(({ f }) => {
        const Ls = clipLine(f.p.map(loc)); if (!Ls.length) return; const L = Ls.sort((a, b) => b.length - a.length)[0];
        const tries = [.5, .3, .7, .15, .85];
        for (const t of tries) { const i = Math.max(1, Math.min(L.length - 1, Math.round(t * (L.length - 1)))); const a = prj(L[i - 1]), b = prj(L[i]); const x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2; let ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; if (ang > 90) ang -= 180; if (ang < -90) ang += 180; const sz = (RANK[f.s] ?? 0) >= 4 ? (o.labelBig || 18) : (o.labelSmall || 16); if (mode === 'persp' && y < (horizon ?? 0) + 110) continue; const rot = mode === 'top' && Math.abs(ang) < 60 ? ang : 0; if (mode === 'top' && Math.abs(ang) >= 60) continue; if (text(x, y + sz * .35, f.n, sz, (RANK[f.s] ?? 0) >= 4 ? COL.labelMajor : COL.label, 600, rot)) break; }
      });
      F.filter(f => (f.k === 'park' || f.k === 'water') && f.n && area(f.p) > 8000).forEach(f => { const c = cen(f.p.map(loc)); if (c[1] < Ymin || c[1] > Ymax) return; const q = prj(c); if (mode === 'persp' && q[1] < (horizon ?? 0) + 110) return; text(q[0], q[1], f.n.replace(/\(.*\)/, ''), o.labelSmall || 16, f.k === 'park' ? COL.parkLabel : COL.waterLabel, 600); });
    }
    el.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="display:block">${g}${lab}</svg>`;
    return { prj: (L, hh) => prj(loc(L), hh || 0), loc, horizon, segPt };
  }
  // 경로 점에서 같은 방향 고속도로 가운데선까지 옆 거리(오른쪽 +) — 차로 위치를 도로에 맞추려고
  function mwShift(s0) { const q = at(s0), a = dir(s0), rx = -Math.sin(a), ry = Math.cos(a); let best = null;
    D.features.filter(f => f.k === 'road' && f.s === 'motorway').forEach(f => { for (let i = 1; i < f.p.length; i++) { const A = f.p[i - 1], B = f.p[i]; const vx = B[0] - A[0], vy = B[1] - A[1]; if (vx * Math.cos(a) + vy * Math.sin(a) <= 0) continue; const L2 = vx * vx + vy * vy, t = Math.max(0, Math.min(1, ((q[0] - A[0]) * vx + (q[1] - A[1]) * vy) / L2)); const px = A[0] + vx * t, py = A[1] + vy * t, d = Math.hypot(px - q[0], py - q[1]); if (!best || d < best.d) best = { d, off: (px - q[0]) * rx + (py - q[1]) * ry }; } });
    return best ? best.off : 0; }
  const stripOf = (pts, w) => { const P = pts, L = [], Rr = [], h = w / 2, u = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l, l]; };
      P.forEach((p, i) => { if (!i || i === P.length - 1) { const d = i ? u(P[i - 1], p) : u(p, P[1]); L.push([p[0] + d[1] * h, p[1] - d[0] * h]); Rr.push([p[0] - d[1] * h, p[1] + d[0] * h]); return; }
        const a = u(P[i - 1], p), b = u(p, P[i + 1]), cr = a[0] * b[1] - a[1] * b[0], ct = a[0] * b[0] + a[1] * b[1], ang = Math.atan2(Math.abs(cr), ct), t = h * Math.tan(ang / 2), sg = cr > 0 ? 1 : -1;   // sg 1 = 오른쪽으로 꺾임
        const O = [p[0] + a[1] * h * sg + a[0] * t, p[1] - a[0] * h * sg + a[1] * t], I = [p[0] - a[1] * h * sg - a[0] * t, p[1] + a[0] * h * sg - a[1] * t];
        const out = sg > 0 ? L : Rr, inn = sg > 0 ? Rr : L; if (ang < .3) { out.push(O); inn.push(I); return; }
        const lim = Math.min(a[2], b[2]) * .45, e = Math.min(w * (ang > 1.1 ? 1.5 : 1), lim), k = Math.min(e * 2 - w * (ang > 1.1 ? .6 : .3), lim * 1.6);
        out.push([O[0] - a[0] * e, O[1] - a[1] * e], [O[0] + b[0] * e, O[1] + b[1] * e]);
        for (let j = 0; j <= 14; j++) { const q = j / 14, v = 1 - q, A = [I[0] - a[0] * k, I[1] - a[1] * k], B = [I[0] + b[0] * k, I[1] + b[1] * k]; inn.push([v * v * A[0] + 2 * v * q * I[0] + q * q * B[0], v * v * A[1] + 2 * v * q * I[1] + q * q * B[1]]); } });
      return L.concat(Rr.reverse()); };
  const stripPath = (pts, w) => '<path d="' + stripOf(pts, w).map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('') + 'Z" fill="#FFD400" stroke="#0E1012" stroke-width="3" paint-order="stroke"/>';
  window.CMap = { stripPath, mwShift, render, at, dir, offAt, lanePlan, laneOff, EX, LEN, D };
})();
