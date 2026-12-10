/* r6 센터 공통 — 지도(원본 center-icons.html 과 같은 OSM 데이터 · 같은 색) · 아이콘 · 상태 */
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  // 원본 center-icons.html A+C 어두운 지도 색 그대로, 길은 노랑(r9 포인트 노랑 하나로)
  const MAPVAR = { '#EAF0F3': '#0E1012', '#CDE3D4': '#131916', '#B4D7E8': '#10171D', '#D7E0E6': '#1E2124', '#C3CED6': '#2B2F33',
    '#FFF': '#2E3236', '#FFFFFF': '#2E3236', '#D0D9DF': '#16191B', '#E2E8DF': '#202427', '#526C7E': '#858C93', '#287CE5': '#FFD400' };
  const mk = (tag, at) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(at)) e.setAttribute(k, v); return e; };
  function paint(s, W) {
    s.querySelector('title')?.remove();
    s.querySelectorAll('[fill],[stroke]').forEach(n => { for (const a of ['fill', 'stroke']) { const v = (n.getAttribute(a) || '').toUpperCase(); if (MAPVAR[v]) n.style[a] = MAPVAR[v]; } });
    // 나침반 · 축척(작은 글) 숨김 — 24px 아래 글은 쓰지 않음
    s.querySelectorAll(`svg > g[transform^="translate(${W - 34} 45)"], svg > g[transform^="translate(24 "]`).forEach(x => x.style.display = 'none');
    s.querySelectorAll('.nx-sangdong-route-halo').forEach(x => { x.style.stroke = '#0A0B0C'; });
  }
  // 주행: 진행 방향이 위, 내 차는 (W*.5, H*.78)
  function drive(el, W, H, opt = {}) {
    el.innerHTML = NextSangdongMap.render({ width: W, height: H, theme: 'light', attribution: false, labels: false, mode: 'drive', target: '104', progress: opt.progress ?? .25 });
    const s = el.querySelector('svg'); paint(s, W);
    s.querySelectorAll('[data-demo-stop]').forEach(x => x.style.display = 'none');
    const car = s.querySelector('.nx-sangdong-vehicle');
    const z = opt.zoom || 1, cx = opt.carX ?? W * .5, cy = opt.carY ?? H * .78;
    { const ax = W * .5, ay = H * .78; s.setAttribute('viewBox', `${ax - cx / z} ${ay - cy / z} ${W / z} ${H / z}`); }
    if (car && opt.marker) { car.setAttribute('transform', car.getAttribute('transform') + ` scale(${(1 / z).toFixed(3)})`); car.querySelector('circle').style.fill = '#F3F5F6'; car.querySelector('circle').style.stroke = '#0A0B0C'; car.querySelector('path').style.fill = '#0A0B0C'; }
    else if (car) car.style.display = 'none';
    s.querySelectorAll('.nx-sangdong-route').forEach(x => x.setAttribute('stroke-width', (opt.route || 6) / z));
    s.querySelectorAll('.nx-sangdong-route-halo').forEach(x => x.setAttribute('stroke-width', (opt.route || 6) / z + 6 / z));
    if (opt.ahead) { // 지나온 길은 지움: 내 차 앞(위)쪽만
      const ay = H * .78, cp = mk('clipPath', { id: 'ahead' }); cp.appendChild(mk('rect', { x: -9999, y: -9999, width: 99999, height: 9999 + ay - 40 / z }));
      s.insertBefore(cp, s.firstChild); s.querySelectorAll('.nx-sangdong-route, .nx-sangdong-route-halo').forEach(x => x.setAttribute('clip-path', 'url(#ahead)'));
      s.querySelectorAll('circle[r="7"]').forEach(c => c.style.display = 'none');
    }
    return s;
  }
  // 전체 보기(경로 처음~끝), 경로 가운데를 (ax, ay)에 두고 z배
  function overview(el, W, H, opt = {}) {
    el.innerHTML = NextSangdongMap.render({ width: W, height: H, theme: 'light', attribution: false, labels: false, mode: 'overview', target: '104', progress: 0, returning: !!opt.returning });
    const s = el.querySelector('svg'); paint(s, W);
    s.querySelectorAll('[data-demo-stop]').forEach(x => x.style.display = 'none');
    const route = s.querySelector('.nx-sangdong-route');
    const b = route.getBBox(); const cx = b.x + b.width / 2, cy = b.y + b.height / 2;
    const z = opt.zoom || 1, ax = opt.ax ?? W / 2, ay = opt.ay ?? H / 2;
    s.setAttribute('viewBox', `${cx - ax / z} ${cy - ay / z} ${W / z} ${H / z}`);
    s.querySelectorAll('.nx-sangdong-route').forEach(x => x.setAttribute('stroke-width', (opt.route || 6) / z));
    s.querySelectorAll('.nx-sangdong-route-halo').forEach(x => x.setAttribute('stroke-width', (opt.route || 6) / z + 6 / z));
    const car = s.querySelector('.nx-sangdong-vehicle');
    if (car) { car.setAttribute('transform', car.getAttribute('transform') + ` scale(${(1 / z).toFixed(3)})`); car.querySelectorAll('[stroke]').forEach(n => n.style.stroke = '#F3F5F6'); car.querySelector('path').style.fill = '#0A0B0C'; car.querySelector('circle').style.fill = '#F3F5F6'; }
    s.querySelectorAll('circle[r="7"]').forEach(c => { c.setAttribute('r', 9 / z); c.setAttribute('stroke-width', 4 / z); c.style.fill = '#0A0B0C'; c.dataset.end = 1; });
    return s;
  }
  // 정차: 104동 앞으로 당긴 지도 + 104동(판상형) + 입구 + 걷는 길(원본 park() 와 같은 계산)
  function park(el, W, H, opt = {}) {
    const SC = Math.min(W / 1050, H / 740), SX = W * .5, SY = H * .52, Z = opt.zoom || 2.2, AX = opt.ax ?? W * .5, AY = opt.ay ?? H * .5;
    el.innerHTML = NextSangdongMap.render({ width: W, height: H, theme: 'light', attribution: false, labels: false, mode: 'parked', target: opt.target || '104', progress: 1, hideRoute: true });
    const s = el.querySelector('svg'); paint(s, W);
    s.querySelectorAll('[data-demo-stop]').forEach(x => x.style.display = 'none');
    s.setAttribute('viewBox', `${SX - AX / Z} ${SY - AY / Z} ${W / Z} ${H / Z}`);
    const car = s.querySelector('.nx-sangdong-vehicle');
    const m = /rotate\(([-\d.]+)\)/.exec(car ? car.getAttribute('transform') : ''), ph = ((m ? +m[1] : 0) - 90) * Math.PI / 180;
    let ux = [Math.cos(ph), Math.sin(ph)]; if (ux[0] > 0) ux = [-ux[0], -ux[1]];
    let vy = [-ux[1], ux[0]]; if (vy[1] > 0) vy = [-vy[0], -vy[1]];
    const P = (lx, ly) => [SX + lx * ux[0] + ly * vy[0], SY + lx * ux[1] + ly * vy[1]];
    const d = 'M' + [P(-52, 24), P(40, 24), P(40, 46), P(-52, 46)].map(q => q.map(n => n.toFixed(1)).join(' ')).join('L') + 'Z';
    const g = mk('g', {}); s.insertBefore(g, car ? (car.parentNode === s ? car : car.parentNode) : null);
    g.appendChild(mk('path', { d, fill: 'rgba(243,245,246,.10)', stroke: '#F3F5F6', 'stroke-width': (2 / Z).toFixed(2), 'data-bldg': 1 }));
    const [dx, dy] = P(-30, 24);
    if (!opt.noWalk) g.appendChild(mk('path', { d: `M${SX} ${SY}L${dx} ${dy}`, fill: 'none', stroke: '#FFD400', 'stroke-width': (4 / Z).toFixed(2), 'stroke-dasharray': `${(7 / Z).toFixed(2)} ${(6 / Z).toFixed(2)}`, 'stroke-linecap': 'round' }));
    const door = mk('circle', { cx: dx, cy: dy, r: 7 / Z, fill: '#F3F5F6', stroke: '#0A0B0C', 'stroke-width': 3 / Z, 'data-door': 1 }); if (!opt.noWalk) g.appendChild(door);
    if (opt.noBldg) g.querySelector('[data-bldg]').remove();
    // 세울 곳: 내 차 자리 흰 테
    if (car) { car.innerHTML = `<rect x="-11" y="-20" width="22" height="40" rx="4" fill="#F3F5F6" stroke="#0A0B0C" stroke-width="3"/>`; car.setAttribute('transform', car.getAttribute('transform') + ` scale(${(1.6 / Z).toFixed(3)})`); }
    // 걷는 거리는 원본(1280×640)과 같은 축척으로 셈 — 방향마다 같은 45 m
    const SC0 = Math.min(1280 / 1050, 640 / 740), walk = Math.max(5, Math.round(Math.hypot(dx - SX, dy - SY) / SC0 / 5) * 5);
    const bl = P(-6, 35);
    return { svg: s, walk, door: [dx, dy], car: [SX, SY], mid: [(dx + SX) / 2, (dy + SY) / 2], bldg: bl };
  }
  // SVG 좌표 → 캔버스(1280×720) 좌표
  function toCanvas(svg, cv, x, y) {
    const M = svg.getScreenCTM(), base = cv.getBoundingClientRect(), k = base.width / cv.offsetWidth;
    const pt = svg.createSVGPoint(); pt.x = x; pt.y = y; const r = pt.matrixTransform(M);
    return [(r.x - base.left) / k, (r.y - base.top) / k];
  }
  function icons(root) {
    root.querySelectorAll('[data-i]').forEach(el => { if (!el.querySelector('svg')) el.insertAdjacentHTML('afterbegin', NEXT50icon(el.dataset.i, +(el.dataset.s || 24))); });
  }
  window.NextR6Center = { drive, overview, park, toCanvas, icons };
})();
