/* r30 출발 전 지도: 주행 지도와 같은 색 · 같은 방향(가는 쪽이 위) · 같은 아이콘, 노란 선은 바깥 각 · 안쪽 곡선 */
window.T0MAP = function (el, w, h) {
  const N = NORTH, A = N.path[0], B = N.path[N.path.length - 1], y0 = h - 74, y1 = 92, z = (y0 - y1) / (B[1] - A[1]), xm = 430, cx = w * .5, X = q => [cx + (q[0] - xm) * z, y0 - (q[1] - A[1]) * z];
  const C = '#3A3F44', P = (p, c) => p.map((q, i) => { const s = X(q); return (i ? 'L' : 'M') + s[0].toFixed(1) + ' ' + s[1].toFixed(1); }).join('') + (c ? 'Z' : '');
  const ST = { residential: [1, '#202427'], unclassified: [1, '#202427'], living_street: [1, '#202427'], tertiary_link: [1.4, '#2A2E32'], secondary_link: [1.4, '#2A2E32'], primary_link: [1.4, '#2A2E32'], tertiary: [2, '#2A2E32'], secondary: [2.8, '#2E3236'], primary: [3.6, '#33373B'], trunk: [3.8, '#33373B'], trunk_link: [1.6, '#2E3236'], motorway_link: [2.4, C], motorway: [5, C] }, O = Object.keys(ST);
  let g = `<rect width="${w}" height="${h}" fill="#0E1012"/>`;
  for (const [k, p] of N.f) if (k === 'park') g += `<path d="${P(p, 1)}" fill="#131916"/>`; for (const [k, p] of N.f) if (k === 'water') g += `<path d="${P(p, 1)}" fill="#10171D"/>`;
  g += '<g fill="none" stroke-linecap="round" stroke-linejoin="round">';
  for (const t of O) { const R = N.f.filter(f => f[0] === t), [sw, c] = ST[t]; if (sw > 1.9) R.forEach(f => g += `<path d="${P(f[1])}" stroke="#16191B" stroke-width="${sw + 2.2}"/>`); R.forEach(f => g += `<path d="${P(f[1])}" stroke="${c}" stroke-width="${sw}"/>`); }
  g += '</g>';
  /* 경로: 짧은 굽이는 펴고, 꺾이는 곳은 주행 화면과 같은 모양 */
  const simp = (p, e) => { if (p.length < 3) return p; const a = p[0], b = p[p.length - 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let m = 0, k = 0; for (let i = 1; i < p.length - 1; i++) { const d = Math.abs((p[i][0] - a[0]) * (b[1] - a[1]) - (p[i][1] - a[1]) * (b[0] - a[0])) / l; if (d > m) { m = d; k = i; } } return m > e ? simp(p.slice(0, k + 1), e).slice(0, -1).concat(simp(p.slice(k), e)) : [a, b]; };
  const sp = X(A), rp = N.path.map(X), fi = rp.findIndex((q, i) => i && rp.slice(i).every(v => Math.hypot(v[0] - sp[0], v[1] - sp[1]) > 24));
  g += CMap.stripPath(simp([sp, ...rp.slice(fi)], 2.2), 6);
  const pin = (p, i) => `<div style="position:absolute;left:${p[0] - 24}px;top:${p[1] - 24}px;width:48px;height:48px;border-radius:24px;background:#F3F5F6;color:#16191C;display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 4px #0E1012">${OS.I(i, 26)}</div>`, a = X(A), b = X(B);
  el.innerHTML = `<div class="fill"><svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="display:block">${g}</svg></div>` + pin(a, '탑차') + pin(b, '도착') + OS.mapText(b[0] + 66, b[1], '104동');
};
