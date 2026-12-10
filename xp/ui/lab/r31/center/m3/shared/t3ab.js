/* r11 M 라운드 7 — T3 다른 짜임 두 안
   T3a: 지금 선 자리(차 뒤 위)에서 본 원근 — 공동현관이 앞, 걷는 길은 땅 위 노랑 점, 동은 낮 톤 입체 덩어리
   T3b: 손잡이로 지도를 좁힌 상태 — 지도는 가는 띠, 업무 카드에 문 아이콘과 45 m를 크게 */
(function () {
  // 단지 동 배치는 (예시) — OSM에 이 단지 건물이 없어 판상형으로 그림(t3.js와 같은 값)
  const B = [
    { n: '104동', c: [150, -312], L: 72, D: 22, h: 44, me: 1 },
    { n: '105동', c: [262, -342], L: 56, D: 20, h: 44 },
    { n: '106동', c: [160, -398], L: 66, D: 20, h: 44 },
  ];
  const DOOR = [126, -301], CAR = CMap.D.stop;
  const foot = b => { const n = 4, uw = b.L / n, off = i => (i % 2 ? 2 : -1.2), top = [], bot = [];
    for (let i = 0; i < n; i++) { const x0 = -b.L / 2 + i * uw, x1 = x0 + uw, o2 = off(i); top.push([x0, -b.D / 2 + o2], [x1, -b.D / 2 + o2]); bot.unshift([x1, b.D / 2 + o2 * .6], [x0, b.D / 2 + o2 * .6]); }
    return top.concat(bot).map(q => [b.c[0] + q[0], b.c[1] + q[1]]); };

  function work(el, w, h, wide) {
    el.innerHTML = `<div class="w" style="padding:36px 44px">
      <div class="row" style="justify-content:space-between"><div class="k">104동 앞에 왔어요</div><div class="row" style="font-size:24px;color:var(--ink2);gap:10px">${OS.I('알림', 26)}<span>운전하는 동안 온 안내가 2건 있어요</span></div></div>
      <div class="h" style="margin-top:14px;font-size:44px"><span class="g">104동 서쪽</span><br>공동현관으로 걸어가요</div>
      <div class="row" style="margin-top:14px;gap:40px;align-items:flex-end">
        <div class="big" style="font-size:96px">45<span style="font-size:44px;margin-left:8px">m</span></div>
        <div class="btn" style="margin-bottom:6px">${OS.I('도착', 30)}세운 곳 바꾸기</div>
      </div>
      ${OS.aux(['상자 9 · 누를 층 12 · 8 · 3'], 'left:44px;top:378px')}
      ${OS.aux(['<span class="g">다음 105동 · 상자 4</span>'], 'left:44px;top:418px')}
      </div>
      <div class="art" style="right:${wide ? 40 : -44}px;bottom:${wide ? -60 : -130}px">${OS.art('공동현관', wide ? 420 : 340)}</div>`;
  }

  // T3a — 원근: 카메라는 차 뒤 위, 공동현관 쪽을 봄
  window.T3A = function (theme) {
    const night = theme === 'night';
    const hd = Math.atan2(DOOR[1] - CAR[1], DOOR[0] - CAR[0]);
    OS.build({ mode: 'park', theme, gear: 'P', time: '9:02', mid: '1회전 · 정차 1 / 12', split: 0.42,
      nav(el, w, h) {
        const m = document.createElement('div'); m.className = 'fill'; el.appendChild(m);
        const cx = w * .5, cy = h * .86;
        const r = CMap.render(m, { theme, W: w, H: h, mode: 'persp', center: CAR, heading: hd, cx, cy, cam: { h: 16, d: 26, pitch: 12, f: 520, far: 420 }, fog: 50,
          labelBig: 20, labelSmall: 20, autoLabels: false,
          extra: ({ loc, prj, pathOf }) => {
            let s = '';
            // 걷는 길: 땅 위 노랑 점(차 → 공동현관)
            const n = 16; for (let i = 1; i < n; i++) { const t = i / n, q = [CAR[0] + (DOOR[0] - CAR[0]) * t, CAR[1] + (DOOR[1] - CAR[1]) * t]; const L = loc(q); if (L[1] < 2) continue; const p = prj(L), k = 520 / Math.max(5, L[1] + 26);
              s += `<ellipse cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" rx="${(0.55 * k * 1.6).toFixed(1)}" ry="${(0.55 * k * .5).toFixed(1)}" fill="#FFD400" stroke="#16191C" stroke-width="1.2"/>`; }
            // 동: 입체 덩어리(먼 것부터) — 낮 톤, 층 줄로 질감
            const items = B.map(b => { const P = foot(b).map(loc); return { b, P, d: P.reduce((a, q) => a + q[1], 0) / P.length }; }).sort((a, b2) => b2.d - a.d);
            items.forEach(({ b, P }) => {
              if (P.every(q => q[1] < 2)) return;
              const walls = P.map((q, i) => { const r2 = P[(i + 1) % P.length]; return { q, r2, d: (q[1] + r2[1]) / 2, nx: r2[1] - q[1], ny: -(r2[0] - q[0]) }; }).sort((a, b2) => b2.d - a.d);
              walls.forEach(wl => { if (wl.q[1] < 2 || wl.r2[1] < 2) return;
                const A = prj(wl.q), Bq = prj(wl.r2), Bt = prj(wl.r2, b.h), At = prj(wl.q, b.h), lit = wl.nx > 0;
                s += `<path d="${pathOf([A, Bq, Bt, At], 1)}" fill="${night ? (lit ? '#3A4046' : '#2E3338') : (lit ? '#E6E3DA' : '#D2CEC3')}" stroke="${night ? '#22262A' : '#BDB8AC'}" stroke-width=".8"/>`;
                for (let f = 3; f < b.h; f += 3) { const a1 = prj(wl.q, f), b1 = prj(wl.r2, f); s += `<path d="M${a1[0].toFixed(1)} ${a1[1].toFixed(1)}L${b1[0].toFixed(1)} ${b1[1].toFixed(1)}" stroke="${night ? '#262A2F' : '#C9C5BA'}" stroke-width=".7"/>`; } });
              s += `<path d="${pathOf(P.map(q => prj(q, b.h)), 1)}" fill="${night ? '#41474E' : '#EFEDE6'}" stroke="${night ? '#22262A' : '#BDB8AC'}" stroke-width=".8"/>`;
              const top = prj(loc([b.c[0], b.c[1] + b.D / 2]), b.h + 4);
              s += `<text x="${top[0].toFixed(1)}" y="${top[1].toFixed(1)}" text-anchor="middle" font-size="${b.me ? 30 : 20}" font-weight="600" fill="${b.me ? (night ? '#FFFFFF' : '#16191C') : (night ? '#8A9198' : '#7A7F86')}" stroke="${night ? '#131A16' : '#FFFFFF'}" stroke-width="5" stroke-linejoin="round" paint-order="stroke">${b.n}</text>`;
            });
            return s;
          } });
        const d = r.prj(DOOR, 2.6), c = r.prj(CAR);
        el.insertAdjacentHTML('beforeend', `<div style="position:absolute;left:${d[0] - 28}px;top:${d[1] - 56}px;width:56px;height:56px;border-radius:28px;background:#16191C;color:#FFFFFF;display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 4px #FFFFFF">${OS.I('공동현관', 32)}</div>`
          + `<img class="truck" src="../../../r6/shared/vehicle/truck_rear_top.png" style="left:${c[0] - 44}px;top:${c[1] - 120}px;width:88px">`);
      },
      work(el, w, h) { work(el, w, h, false); } });
  };

  // T3b — 손잡이로 지도를 왼쪽 끝까지 좁힘: 지도는 가는 띠(길 · 문 핀 · 차), 업무 카드가 주인
  window.T3B = function (theme, drag) {
    OS.build({ mode: 'park', theme, gear: 'P', time: '9:02', mid: drag ? '손잡이를 놓으면 지도가 38 %로 넓어져요' : '1회전 · 정차 1 / 12', split: drag ? 0.30 : 0.17, drag,
      nav(el, w, h) {
        const m = document.createElement('div'); m.className = 'fill'; el.appendChild(m);
        const cx = w * .5, cy = h * .5;
        const r = CMap.render(m, { theme, W: w, H: h, mode: 'top', center: [(CAR[0] + DOOR[0]) / 2, (CAR[1] + DOOR[1]) / 2], heading: Math.atan2(DOOR[1] - CAR[1], DOOR[0] - CAR[0]), z: 3.2, cx, cy, autoLabels: false,
          extra: ({ loc, prj }) => { let s = ''; const n = 12; for (let i = 1; i < n; i++) { const t = i / n, q = prj(loc([CAR[0] + (DOOR[0] - CAR[0]) * t, CAR[1] + (DOOR[1] - CAR[1]) * t])); s += `<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="5" fill="#FFD400" stroke="#16191C" stroke-width="1.5"/>`; } return s; } });
        const d = r.prj(DOOR), c = r.prj(CAR);
        el.insertAdjacentHTML('beforeend', `<div style="position:absolute;left:${d[0] - 28}px;top:${d[1] - 28}px;width:56px;height:56px;border-radius:28px;background:#F3F5F6;color:#16191C;display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 4px #0E1012">${OS.I('공동현관', 32)}</div>`
          + `<img class="truck" src="../../../r6/shared/vehicle/truck_rear_top.png" style="left:${c[0] - 26}px;top:${c[1] - 40}px;width:52px">`);
      },
      work(el, w, h) { work(el, w, h, w > 900); } });
  };
})();
