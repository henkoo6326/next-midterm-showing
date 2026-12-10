/* r11 C — 카드 OS 뼈대: 상태 줄 · 카드 두 장 · 두 카드 사이 홈 손잡이 · 운전석 쪽부터 독
   OS.build({ mode:'drive'|'park', gear, mid, time, split(내비 카드 몫 0~1), drag, nav(el, w, h), work(el, w, h) }) */
(function () {
  /* r60 시각 보정 — NEXT 세트 모양은 그대로 두고 센터에서 쓸 때만 크기 · 자리 · 옆 여백을 맞춤(?op=0 = 보정 전)
     [배율, x 이동, y 이동, 왼쪽 여백, 오른쪽 여백] 단위는 48 격자. 배율은 (48 격자) 가운데를 기준으로 */
  const OPON = new URLSearchParams(location.search).get('op') !== '0';
  const OPTIC = window.OPTIC || {};
  const I = (n, s) => {
    const o = OPON && OPTIC[n]; if (!o) return window.NEXT50icon(n, s);
    const [k, dx, dy, ml = 0, mr = 0] = o, u = s / 48, m = (ml || mr) ? `;margin:0 ${(mr * u).toFixed(2)}px 0 ${(ml * u).toFixed(2)}px` : '';
    return `<svg width="${s}" height="${s}" viewBox="0 0 48 48" aria-hidden="true" focusable="false" style="overflow:visible${m}"><path d="${window.NEXT50[n]}" fill="currentColor" fill-rule="evenodd" transform="translate(${24 + dx} ${24 + dy}) scale(${k}) translate(-24 -24)"/></svg>`;
  };
  const X0 = 16, X1 = 1264, GAP = 16, TOP = 60, H = 572, R = 32, CW = 40, CH = 56;   // CW · CH = 홈 빗변
  // 둥근 네모(28) + 한쪽 위 모서리만 상자 틀 홈 빗변
  // 32 초타원(폰 C′ · B 값): 모서리를 원보다 각지게 — 3차 곡선 손잡이를 모서리 쪽으로(원 0.55 → 0.30)
  // q = 깎인 정도(0 둥근 모서리 → 1 홈 빗변): 정차로 바뀔 때 모서리가 서서히 깎임
  function shapeD(w, h, cut, q = 1) {
    const r = R, k = 0.30, ql = cut === 'left' ? q : 0, qr = cut === 'right' ? q : 0, m = (a, b, t) => a + (b - a) * t;
    const lx = m(r, CW, ql), ly = m(r, CH, ql), rx = m(r, CW, qr), ry = m(r, CH, qr);
    return `M${lx} 0L${w - rx} 0C${w - m(r * k, CW * 2 / 3, qr)} ${m(0, CH / 3, qr)} ${w - m(0, CW / 3, qr)} ${m(r * k, CH * 2 / 3, qr)} ${w} ${ry}`
      + `L${w} ${h - r}C${w} ${h - r * k} ${w - r * k} ${h} ${w - r} ${h}L${r} ${h}C${r * k} ${h} 0 ${h - r * k} 0 ${h - r}`
      + `L0 ${ly}C${m(0, CW / 3, ql)} ${m(r * k, CH * 2 / 3, ql)} ${m(r * k, CW * 2 / 3, ql)} ${m(0, CH / 3, ql)} ${lx} 0Z`;
  }
  const shape = (w, h, cut, q) => `path('${shapeD(w, h, cut, q)}')`;
  // 주인 카드 2px 먹 테(낮만): 같은 모양 선 4px를 카드 clip이 반으로 잘라 안쪽 2px만 보임
  const inkRim = (w, h, cut) => `<svg class="rim" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><path d="${shapeD(w, h, cut)}" fill="none" stroke="#16191C" stroke-width="4"/></svg>`;
  function dockHTML(mode) {
    const park = mode === 'park';
    const it = (icon, n, s, cls = '') => `<div class="it ${cls}">${I(icon, 30)}${n ? `<span class="n">${n}</span>` : ''}${s ? `<span class="s${s.on ? ' on' : ''}">${s.t || s}</span>` : ''}</div>`;
    return `<div class="dock">
      <div class="it temp"><span class="pm">${I('빼기', 28)}</span><span class="n">21.5°</span><span class="pm">${I('더하기', 28)}</span></div>
      <div class="it">${I('공조 바람', 30)}<span class="s">자동</span></div>
      <div class="sep"></div>
      ${it('김서림 제거', '', '꺼짐')}
      ${it('소리', '12', '')}
      ${it('전화', '', '연결')}
      ${park ? it('카메라', '', '주변') + it('설정', '', '') : ''}
      <div class="right">
        <div class="it">${I('공조 바람', 30)}<span class="n">21.5°</span></div>
      </div></div>`;
  }
  function build(o) {
    const cv = document.getElementById('cv');
    o.theme = 'night';   // M2: 어두운 판만
    cv.className = o.mode + ' night';
    const park = o.mode === 'park', solo = o.split >= 1;       // 주행 = 지도 풀폭(카드 한 장), 정차 = 두 장 + 홈 손잡이
    const total = X1 - X0 - (solo ? 0 : GAP), wn = solo ? X1 - X0 : Math.round(total * o.split), ww = solo ? 0 : total - wn, xs = X0 + wn + GAP / 2;
    const cut = park && !solo;                                  // 깎임 · 걸이는 정차 화면, 걸이 자리 한 곳만
    const gearHTML = ['P', 'R', 'N', 'D'].map(g => g === o.gear ? `<b>${g}</b>` : `<span>${g}</span>`).join('');
    cv.innerHTML = `<div class="bar"><div class="gear">${gearHTML}</div><div class="mid">${o.mid || ''}</div>
        <div class="right"><span>${I('신호', 24)}</span><span>폰 연결됨</span><span class="t">${o.time}</span></div></div>
      <div class="card nav" id="nav" style="left:${X0}px;width:${wn}px;clip-path:${shape(wn, H, cut ? 'right' : '')}"></div>
      ${solo ? '' : `<div class="card work" id="work" style="left:${X0 + wn + GAP}px;width:${ww}px;clip-path:${shape(ww, H, cut ? 'left' : '')}"></div>`}
      ${cut ? `<div class="seam ${o.drag ? 'drag' : ''}" style="left:${xs - 52}px"><div class="hit"></div><div class="tab">${I('뒤로', 16)}${I('다음', 16)}</div></div>` : ''}
      ${o.drag ? `<div class="snaps">${[.38, .5, .7].map(p => `<i class="${Math.abs(p - o.split) < .02 ? 'on' : ''}" style="left:${(X0 + total * p + GAP / 2 - 16).toFixed(0)}px"></i>`).join('')}</div>` : ''}
      ${dockHTML(o.mode)}`;
    const nav = document.getElementById('nav'), work = document.getElementById('work');
    if (o.nav) o.nav(nav, wn, H);
    if (o.work && work) o.work(work, ww, H);
    return { nav, work, wn, ww, xs };
  }
  // 아래 보조 줄: 판 · 칸 없이 글(+아이콘) 사이 1px 세로 구분 — r11 A의 줄 문법
  const aux = (items, style = '') => `<div class="aux" style="${style}">${items.map((t, i) => (i ? '<i class="sep1"></i>' : '') + `<span>${t}</span>`).join('')}</div>`;
  // 지도 위 이름: 판 없이 글 + 흰 번짐
  const mapText = (x, y, t, size = 24) => `<div class="mtxt" style="left:${x}px;top:${y}px;font-size:${size}px">${t}</div>`;
  const FACE = { '공동현관': [[11, 6, 26, 40]], '탑차': [[6, 10.75, 18, 20], [31, 19.75, 11, 10]], '배송': [[5.44, 7.5, 37, 33]] };
  const art = (n, s) => { const d = window.NEXT50[n]; return `<svg width="${s}" height="${s}" viewBox="0 0 48 48" aria-hidden="true">${(FACE[n] || []).map(r => `<rect x="${r[0]}" y="${r[1]}" width="${r[2]}" height="${r[3]}" fill="#2C3035"/>`).join('')}<path d="${d}" fill="#F3F5F6" fill-rule="evenodd"/></svg>`; };
  window.OS = { build, shape, dockHTML, I, H, R, aux, mapText, art };
})();
