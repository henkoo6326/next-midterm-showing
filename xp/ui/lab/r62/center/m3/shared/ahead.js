/* r26 앞길(좁은 칸): 바닥 좌표(x 오른쪽 m, z 앞 m) → 화면. x 0 = 4차로 가운데. 갈라지는 각도는 (예시) 과장 */
window.AHEAD = function (el, w, h, o) {
  const { F, hy, Hc, b, cx, yTop, yIn, zc = 21, sl = .62, yl = .36 } = o, Y = '#FFD400', id = 'a' + Math.round(w);
  const P = (x, z) => [cx + F * x / (z + b), hy + F * Hc / (z + b)], zAt = y => F * Hc / (y - hy) - b, z0 = zAt(h + 8), zf = 260;
  const d = (p, c) => 'M' + p.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L') + (c ? 'Z' : ''), g = (p, c = 1) => d(p.map(q => P(...q)), c);
  const l = Math.hypot(sl, 1), dx = sl / l, dz = 1 / l, n = [dz, -dx], L = 1.8, RW = o.rw || 2.7, end = 46, seg = t => [dx * t, zc + dz * t];
  const off = (s, t) => [seg(t)[0] + n[0] * s, seg(t)[1] + n[1] * s], hitX = (s, x) => { const q = off(s, 0), t = (x - q[0]) / dx; return [x, q[1] + dz * t]; };
  const r0 = hitX(RW, L), nose = hitX(-RW, L), rE = off(RW, end), lE = off(-RW, end);
  let s = `<path d="${g([[-12.6, z0], [-12.6, zf], [L, zf], [L, z0]])}" fill="url(#${id}f)"/><path d="${g([[L - .1, r0[1]], rE, lE, [L - .1, nose[1]]])}" fill="url(#${id}f)"/>`;
  s += `<path d="${g([[-12.6, z0], [-12.6, zf], [-5.4, zf], [-5.4, z0]])}" fill="#040506" fill-opacity=".62"/>`;
  const ro = o.roll || 0; for (let z = Math.ceil(z0 / 7) * 7 - ro % 7; z < 90; z += 7) s += `<path d="${g([[-12.2, z], [-5.8, z + 4], [-5.8, z + 4.5], [-12.2, z + .5]])}" fill="#F3F5F6" fill-opacity=".2"/>`;
  const E = .13, edge = (p, q) => s += `<path d="${g([[p[0] - E / 2, p[1]], [q[0] - E / 2, q[1]], [q[0] + E / 2, q[1]], [p[0] + E / 2, p[1]]])}" fill="#F3F5F6" fill-opacity=".78"/>`;
  edge([-12.6, z0], [-12.6, zf]); edge([L, z0], r0); edge(r0, rE); edge(nose, [L, zf]); edge(nose, lE);
  for (const x of [-9, -5.4, -1.8]) for (let z = Math.floor(z0 / 9) * 9 - ro % 9; z < 150; z += 9) { const a = Math.max(z, z0), e = z + 4; if (e > a) s += `<path d="${g([[x - .075, a], [x - .075, e], [x + .075, e], [x + .075, a]])}" fill="#F3F5F6" fill-opacity=".5"/>`; }
  /* 노란 선: 바깥 각 · 안쪽 곡선 */
  const G = yl / 2, G2 = G * 1.5, lf = k => [seg(k)[0] - n[0] * G2, seg(k)[1] - n[1] * G2], rg = k => [seg(k)[0] + n[0] * G2, seg(k)[1] + n[1] * G2];
  const hx = (x, p) => { const t = (x - p[0]) / dx; return [x, p[1] + dz * t]; }, oc = hx(-G, lf(0)), ic = hx(G, rg(0)), e1 = 2.6, k1 = 4.6, A = [G, ic[1] - k1], B = [ic[0] + dx * k1, ic[1] + dz * k1], inn = [];
  for (let i = 0; i <= 16; i++) { const t = i / 16, u = 1 - t; inn.push([u * u * B[0] + 2 * u * t * ic[0] + t * t * A[0], u * u * B[1] + 2 * u * t * ic[1] + t * t * A[1]]); }
  const body = s; s = `<path d="${g([[-G, z0], [-G, oc[1] - e1], [oc[0] + dx * e1, oc[1] + dz * e1], lf(end), rg(end), ...inn, [G, z0]])}" fill="${Y}"/>`;
  const st = y => (Math.max(0, y) / h).toFixed(3);
  el.innerHTML = (`<svg class="ahsv" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="position:absolute;left:0;top:0;display:block"><defs><linearGradient id="${id}f" x1="0" x2="0" y1="0" y2="${h}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#1B1E21"/><stop offset="1" stop-color="#2A2E33"/></linearGradient>
    <linearGradient id="${id}g" x1="0" x2="0" y1="0" y2="${h}" gradientUnits="userSpaceOnUse"><stop offset="${st(yTop)}" stop-color="#fff" stop-opacity="0"/><stop offset="${st(yIn)}" stop-color="#fff"/></linearGradient><mask id="${id}m" maskUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="url(#${id}g)"/></mask></defs>
    <rect width="${w}" height="${h}" fill="#0C0E0F"/><g mask="url(#${id}m)">${body}${s}</g></svg>`
    + `<div class="gs" style="left:${o.sign[3] || w / 2}px;top:${o.sign[0]}px;height:${o.sign[1]}px;font-size:${o.sign[2]}px;transform:translateX(-50%);box-shadow:inset 0 0 0 2px rgba(243,245,246,.92),inset 0 0 0 4px #0B6B46">중동(상동)<span class="ar" style="color:${Y}">${OS.I('오른쪽 비스듬히', o.sign[2] + 4)}</span></div>`);
};
