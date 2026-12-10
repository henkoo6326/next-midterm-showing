/* r61 센터 새 장면 공용 — 위에서 본 지도(T0MAP과 같은 색 · 같은 아이콘 · 가는 쪽이 위) + 카드 부품
   NMAP(el, w, h, { route, pins, pad, done, dim }) : route = OSM 좌표(m) 점 목록, 첫 점 → 끝 점 방향이 화면 위 */
(function () {
  const ST = { residential: [1, '#202427'], unclassified: [1, '#202427'], living_street: [1, '#202427'], tertiary_link: [1.4, '#2A2E32'], secondary_link: [1.4, '#2A2E32'], primary_link: [1.4, '#2A2E32'], tertiary: [2, '#2A2E32'], secondary: [2.8, '#2E3236'], primary: [3.6, '#33373B'], trunk: [3.8, '#33373B'], trunk_link: [1.6, '#2E3236'], motorway_link: [2.4, '#3A3F44'], motorway: [5, '#3A3F44'] };
  const simp = (p, e) => { if (p.length < 3) return p; const a = p[0], b = p[p.length - 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let m = 0, k = 0; for (let i = 1; i < p.length - 1; i++) { const d = Math.abs((p[i][0] - a[0]) * (b[1] - a[1]) - (p[i][1] - a[1]) * (b[0] - a[0])) / l; if (d > m) { m = d; k = i; } } return m > e ? simp(p.slice(0, k + 1), e).slice(0, -1).concat(simp(p.slice(k), e)) : [a, b]; };
  const pin = (p, i, o = {}) => `<div style="position:absolute;left:${(p[0] - 24).toFixed(1)}px;top:${(p[1] - 24).toFixed(1)}px;width:48px;height:48px;border-radius:24px;background:${o.bg || '#F3F5F6'};color:${o.fg || '#16191C'};display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 4px #0E1012;z-index:3">${OS.I(i, 26)}</div>`;
  function NMAP(el, w, h, o) {
    const N = NORTH, R = o.route, A = o.a || R[0], B = o.b || R[R.length - 1], al = Math.atan2(B[0] - A[0], B[1] - A[1]), ca = Math.cos(al), sa = Math.sin(al);
    const rot = q => [q[0] * ca - q[1] * sa, q[0] * sa + q[1] * ca], P0 = R.concat((o.pins || []).map(p => p.p)).concat(o.fit || []).map(rot);
    const [pt, pr, pb, pl] = o.pad || [96, 80, 80, 80], mnx = Math.min(...P0.map(q => q[0])), mxx = Math.max(...P0.map(q => q[0])), mny = Math.min(...P0.map(q => q[1])), mxy = Math.max(...P0.map(q => q[1]));
    const z = Math.min((w - pl - pr) / Math.max(1, mxx - mnx), (h - pt - pb) / Math.max(1, mxy - mny), o.zmax || 9), cx = pl + (w - pl - pr) / 2, cy = pt + (h - pt - pb) / 2, mx = (mnx + mxx) / 2, my = (mny + mxy) / 2;
    const X = q => { const r = rot(q); return [cx + (r[0] - mx) * z, cy - (r[1] - my) * z]; };
    const vis = p => p.some(q => { const s = X(q); return s[0] > -200 && s[0] < w + 200 && s[1] > -200 && s[1] < h + 200; });
    const Pp = (p, c) => p.map((q, i) => { const s = X(q); return (i ? 'L' : 'M') + s[0].toFixed(1) + ' ' + s[1].toFixed(1); }).join('') + (c ? 'Z' : '');
    const K = Math.min(2.6, Math.max(1, Math.sqrt(z / 0.104)));   // 크게 볼수록 길도 조금 굵게(T0 배율 0.104 px/m 기준)
    let g = `<rect width="${w}" height="${h}" fill="#0E1012"/>`;
    for (const [k, p] of N.f) if (k === 'park' && vis(p)) g += `<path d="${Pp(p, 1)}" fill="#131916"/>`;
    for (const [k, p] of N.f) if (k === 'water' && vis(p)) g += `<path d="${Pp(p, 1)}" fill="#10171D"/>`;
    g += '<g fill="none" stroke-linecap="round" stroke-linejoin="round">';
    for (const t in ST) { const Rr = N.f.filter(f => f[0] === t && vis(f[1])), [sw, c] = ST[t]; if (sw > 1.9) Rr.forEach(f => g += `<path d="${Pp(f[1])}" stroke="#16191B" stroke-width="${((sw + 2.2) * K).toFixed(1)}"/>`); Rr.forEach(f => g += `<path d="${Pp(f[1])}" stroke="${c}" stroke-width="${(sw * K).toFixed(1)}"/>`); }
    g += '</g>';
    /* 지나온 길 · 비교용 길 : 회색 띠 */
    for (const d of o.done || []) g += `<path d="${Pp(simp(d, 2 / z))}" fill="none" stroke="${o.doneC || '#5B6168'}" stroke-width="${o.doneW || 6}" stroke-linejoin="round" stroke-linecap="round"${o.doneDash ? ` stroke-dasharray="${o.doneDash}"` : ''}/>`;
    if (!o.noRoute) for (const leg of (o.legs || [R])) { const S = simp(leg.map(X), 2.4); g += o.dim ? `<path d="${S.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('')}" fill="none" stroke="#6B7178" stroke-width="6" stroke-linejoin="round"/>` : CMap.stripPath(S, o.lw || 8); }
    el.innerHTML = `<div class="fill"><svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="display:block">${g}</svg></div>`
      + (o.pins || []).map(p => { const s = X(p.p); return pin(s, p.ic, p) + (p.t ? OS.mapText(s[0] + (p.dx ?? (34 + p.t.length * 12)), s[1] + (p.dy || 0), p.t) : ''); }).join('')
      + (o.tf === 0 ? '' : `<div class="fill" style="background:linear-gradient(#0A0B0C,rgba(10,11,12,0) 18%);pointer-events:none"></div>`);
    return { X, z };
  }
  /* 노란 주 버튼 : 폰 kb와 같은 규칙(둥근 판 + 오른쪽 아래만 깎임) */
  const btn = (t, ic, st = '') => `<div class="btn b61" style="${st}">${ic ? OS.I(ic, 28) : ''}${t}</div>`;
  /* 페이지 틀 : P 정차 = 지도 칸 + 업무 카드, 높이 572 */
  function page(o) {
    const r = OS.build(Object.assign({ mode: 'park', gear: 'P', time: '9:02', mid: '', split: .42 }, o));
    if (o.bar) { const b = document.querySelector('.bar .right'); b.innerHTML = o.bar; }
    if (o.dockOn) { const d = (window.NEXT50[o.dockOn] || '').slice(0, 24), it = [...document.querySelectorAll('.dock .it')].find(e => e.textContent.includes(o.dockOn) || (d && e.innerHTML.includes(d))); if (it) it.classList.add('on'); }
    window.__ready = 1; return r;
  }
  window.R61 = { NMAP, btn, page, simp };
})();
