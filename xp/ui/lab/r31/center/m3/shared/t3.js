/* r11 M — T3 정차(104동 앞) 공용: 비율 split · 끄는 중 drag · theme */
(function () {
  // 단지 동 배치는 (예시) — OSM에 이 단지 건물이 없어 판상형으로 그림
  const B = [
    { n: '104동', c: [150, -312], L: 72, D: 22, me: 1 },
    { n: '105동', c: [262, -342], L: 56, D: 20 },
    { n: '106동', c: [160, -398], L: 66, D: 20 },
  ];
  const DOOR = [126, -301], CAR = CMap.D.stop;
  window.T3 = function (split, drag, theme) {
    const night = theme === 'night';
    OS.build({ mode: 'park', theme, gear: 'P', time: '9:02', mid: drag ? '손잡이를 놓으면 5 : 5로 맞춰요' : '1회전 · 정차 1 / 12', split, drag,
      nav(el, w, h) {
        const m = document.createElement('div'); m.className = 'fill'; el.appendChild(m);
        const cx = w * .5, cy = h * .56;
        const r = CMap.render(m, { theme, W: w, H: h, mode: 'top', center: [182, -300], heading: -Math.PI / 2, z: 1.85, cx, cy, labelBig: 20, labelSmall: 20,
          keepOut: [[0, 0, w, 90]],
          extra: ({ loc, prj, pathOf }) => {
            let s = '';
            const P = pts => pathOf(pts.map(q => prj(loc(q))));
            // 단지 안 (예시): 잔디 · 안길 · 주차 칸
            [[[70, -288], [108, -288], [108, -334], [70, -334]], [[196, -290], [228, -290], [228, -326], [196, -326]], [[70, -378], [132, -378], [132, -432], [70, -432]], [[206, -414], [286, -414], [286, -440], [206, -440]], [[236, -290], [290, -290], [290, -318], [236, -318]]]
              .forEach(q => s += `<path d="${P(q)}Z" fill="${night ? '#1B3123' : '#C7DFB5'}" stroke="${night ? '#21392A' : '#B6D3A2'}"/>`);
            const road = pts => s += `<path d="${P(pts)}" stroke="${night ? '#0B0C0E' : '#CFCBC1'}" stroke-width="${(7 * 1.85 + 3).toFixed(1)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
            const fillR = pts => s += `<path d="${P(pts)}" stroke="${night ? '#3E434A' : '#FFFFFF'}" stroke-width="${(7 * 1.85).toFixed(1)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
            const inner = [[[204, -258], [204, -364], [120, -364]], [[204, -364], [300, -364]]];   // 길주로 → 단지 안, 동쪽 큰길(x 300)로 이어짐
            inner.forEach(road); inner.forEach(fillR);
            // 동: 바닥 면만(판 · 입체 이름 판 없음), 104동만 진하게, 이름은 건물 위 글
            B.forEach(b => { const n = 4, uw = b.L / n, off = i => (i % 2 ? 2 : -1.2), top = [], bot = [];   // 판상형: 세대 묶음마다 앞뒤로 어긋난 바닥
              for (let i = 0; i < n; i++) { const x0 = -b.L / 2 + i * uw, x1 = x0 + uw, o2 = off(i); top.push([x0, -b.D / 2 + o2], [x1, -b.D / 2 + o2]); bot.unshift([x1, b.D / 2 + o2 * .6], [x0, b.D / 2 + o2 * .6]); }
              const p = top.concat(bot).map(q => prj(loc([b.c[0] + q[0], b.c[1] + q[1]])));
              s += `<path d="${pathOf(p.map(q => [q[0] + 3, q[1] + 4]), 1)}" fill="#000" fill-opacity=".08"/><path d="${pathOf(p, 1)}" fill="${night ? '#30353B' : '#D6D3C9'}" stroke="${night ? '#3A3F45' : '#C4C0B5'}" stroke-width="1.5"/>`;
              const c = prj(loc([b.c[0], b.c[1] - b.D / 2 - (b.me ? 10 : 8)])); s += `<text x="${c[0].toFixed(1)}" y="${(c[1] + 9).toFixed(1)}" text-anchor="middle" font-size="${b.me ? 30 : 20}" font-weight="600" fill="${b.me ? (night ? '#FFFFFF' : '#16191C') : (night ? '#8A9198' : '#7A7F86')}" stroke="${night ? '#16191C' : '#FFFFFF'}" stroke-width="5" stroke-linejoin="round" paint-order="stroke">${b.n}</text>`; });
            // 걷는 길: 차 → 서쪽 공동현관(검정 점선)
            const a = prj(loc(CAR)), d = prj(loc(DOOR));
            s += `<path d="M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${d[0].toFixed(1)} ${(d[1] + 22).toFixed(1)}" stroke="${night ? '#F3F5F6' : '#16191C'}" stroke-width="5" stroke-dasharray="2 10" stroke-linecap="round" fill="none"/>`;
            return s;
          } });
        const d = r.prj(DOOR), c = r.prj(CAR);
        el.insertAdjacentHTML('beforeend', `<div style="position:absolute;left:${d[0] - 26}px;top:${d[1] - 4}px;width:52px;height:52px;border-radius:26px;background:${night ? '#F3F5F6' : '#16191C'};color:${night ? '#16191C' : '#FFFFFF'};display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 4px ${night ? '#16191C' : '#FFFFFF'}">${OS.I('공동현관', 30)}</div>`
          + (() => { const a0 = r.prj(CMap.at(CMap.LEN - 12)), ang = Math.atan2(c[1] - a0[1], c[0] - a0[0]) * 180 / Math.PI + 90;
              return `<svg style="position:absolute;left:${c[0] - 30}px;top:${c[1] - 30}px;overflow:visible;filter:drop-shadow(0 3px 4px rgba(0,0,0,.3))" width="60" height="60"><g transform="translate(30 30) rotate(${ang.toFixed(1)})">
                <path d="M0 -24L18 19L0 10L-18 19Z" fill="${night ? '#FFD400' : '#16191C'}" stroke="${night ? '#050607' : '#FFD400'}" stroke-width="4.5" stroke-linejoin="round"/></g></svg>`; })());
      },
      work(el, w, h) {
        const narrow = w < 700;
        el.innerHTML = `<div class="w" style="padding:36px 44px">
          <div class="row" style="justify-content:space-between"><div class="k">104동 앞에 왔어요</div>${narrow ? '' : `<div class="row" style="font-size:24px;color:var(--ink2);gap:10px">${OS.I('알림', 26)}<span>운전하는 동안 온 안내가 2건 있어요</span></div>`}</div>
          <div class="h" style="margin-top:14px;font-size:44px"><span class="g">104동 서쪽</span><br>공동현관으로 걸어가요</div>
          <div class="row" style="margin-top:14px;gap:40px;align-items:flex-end">
            <div class="big" style="font-size:96px">45<span style="font-size:44px;margin-left:8px">m</span></div>
            <div class="btn" style="margin-bottom:6px">${OS.I('도착', 30)}세운 곳 바꾸기</div>
          </div>
          ${OS.aux(['상자 9 · 누를 층 12 · 8 · 3'], 'left:44px;top:378px')}
          ${OS.aux(['<span class="g">다음 105동 · 상자 4</span>'], 'left:44px;top:418px')}
          </div>
          <div class="art" style="right:-44px;bottom:${narrow ? -124 : -130}px">${OS.I('공동현관', narrow ? 320 : 340)}</div>`;
      } });
  };
})();
