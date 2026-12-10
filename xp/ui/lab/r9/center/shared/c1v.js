/* r9 C1 변주 — 같은 뼈대(C1)에 NEXT 「배송」 아이콘 부품을 서로 다르게 나눠 씀
   부품(next-icons50.js 「배송」 48 격자): ① 상자 틀 ↗↙ 45° 깎임 ② 윗변 ▼ 홈 ③ ↘ 라벨 막대(오른쪽 아래 한 모서리만 깎음) — 새 장식 없음
   규칙: 반경 4 · 8 · 12, 깎임 = 반경 × 3(12 · 24 · 36), 글 N56 · H32 · B24 · S20, 노랑(주행 = 선, 정차 누를 곳 = 면 + 검은 글)
   a 위계형 · b 부품 나눠 쓰기 · c 경계형 · d 선형 · e 크기 대비형. 쓴 부품은 window.MFC 에 셈 */
(function () {
  const G55 = '#80878E';
  const MFC = window.MFC = { '상자 실루엣 판': 0, '깎인 판(홈 없음)': 0, '↗↙ 깎임(모서리)': 0, '▼ 홈': 0, '↘ 라벨': 0, '틀 선 조각': 0, '반경 판': 0 };
  const reg = (k, n = 1) => MFC[k] += n;
  const ic = (n, s) => NEXT50icon(n, s);
  const ST = { T1: { gear: 'D', mid: '다음 정차 <b id="nx"></b> · 104동까지', time: '8:58' }, T3: { gear: 'P', mid: '104동 앞에 왔어요', time: '9:02' } };

  function dom(cv, S) {
    const s = ST[S];
    let h = `<div class="dock" id="dock" aria-label="기본 기능"></div>
      <div class="st"><p class="gear" id="gear"></p><p class="mid">${s.mid}</p><p class="rt"><span class="cn"><span data-i="신호" data-s="24"></span>폰 연결됨</span><span>${s.time}</span></p></div>`;
    if (S === 'T1') h += `<section class="pn mp" id="mp"><div class="tb tbt" id="tb">
        <div class="r1" id="jn"><span class="ic" data-i="오른쪽 비스듬히" data-s="48"></span><b class="tN">300</b><span class="u">m</span></div>
        <p class="r2 tH"><span id="jt">중동IC로 나가요</span></p><p class="r3 tB">4차로 분홍 유도선 따라가요</p></div><div class="m" id="m"></div></section>
      <section class="pn zm vig" id="zm"><div class="z" id="z"></div></section>`;
    else h += `<section class="pn lp" id="lp"><div id="jd"></div><div id="act"></div><div id="ls"></div><div class="bot" id="bot"></div></section>
      <section class="pn mp" id="mp"><div class="m" id="m"></div><div class="memo" id="memo"></div></section>`;
    cv.innerHTML = h;
    const $ = id => document.getElementById(id);
    if (S === 'T3') { $('jd').innerHTML = T3.P.jd(); $('act').innerHTML = T3.P.btn(); $('ls').innerHTML = T3.P.list(); $('bot').innerHTML = T3.P.next() + T3.P.foot(); $('memo').innerHTML = T3.P.memo();
      const t = cv.querySelector('.jd .to'); t.innerHTML = `<span id="jt">${t.textContent}</span>`; }
    SC9.head(s.gear);
    DK9.build($('dock'), S === 'T1' ? ['plus', 'temp', 'minus', '|', 'defrost', '|', 'sound', '|', 'phone'] : ['fanT', '|', 'defrost', '|', 'sound', '|', 'phone', '|', 'camera', '|', 'settings']);
    if (S === 'T1') $('nx').textContent = DR.S.k2.toStop + ' km';
  }
  async function draw(cv, S) {
    const $ = id => document.getElementById(id);
    if (S === 'T1') { SC9.tmap($('m'), cv); SC9.zoom($('zm'), $('z')); }
    else { const w = $('mp').offsetWidth, h = $('mp').offsetHeight; await T3.map($('m'), cv, { ax: w * .42, ay: h * .5, zoom: 2.6 }); }
  }
  // 판 = 주인 판(T1 지도 + 판단 판 · T3 판단 판) / 둘째 판(T1 확대 · T3 지도)
  const owner = () => document.getElementById(document.querySelector('.cv').dataset.s === 'T1' ? 'mp' : 'lp');
  const second = () => document.getElementById(document.querySelector('.cv').dataset.s === 'T1' ? 'zm' : 'mp');
  const memo = () => document.getElementById('memo');
  const svgOver = (inner, z = 20) => document.querySelector('.cv').insertAdjacentHTML('beforeend', `<svg data-motif width="1280" height="720" viewBox="0 0 1280 720" style="position:absolute;left:0;top:0;z-index:${z};pointer-events:none" aria-hidden="true">${inner}</svg>`);
  const fullBox = (el, o) => { MF9.box(el, o); reg('↗↙ 깎임(모서리)', 2); if (!o || o.notch !== false) { reg('상자 실루엣 판'); reg('▼ 홈'); } else reg('깎인 판(홈 없음)'); };
  const plain = el => { el.classList.add('rr'); reg('반경 판'); };

  const V = {
    // a 위계형: 판단 숫자가 든 「주인 판」 하나만 상자 실루엣(깎임 둘 + 홈), 나머지 판은 반경 12 판 · 선 없음
    a(cv, S) { const o = owner(); o.style.background = '#1B1E21'; fullBox(o, { t: 3, col: '#A3AAB1' }); plain(second()); second().style.background = '#101214'; if (S === 'T3') plain(memo()); },   // 주인 판은 한 단 밝은 면 + 밝은 선 3px, 나머지는 한 단 어두운 반경 판
    // b 부품 나눠 쓰기: 판 = 깎임만(홈 없음) · 홈 = 판단 숫자 머리 짧은 선에만 · ↘ 라벨 = 판단 글 · 업무 버튼에만
    b(cv, S) {
      [owner(), second()].forEach(el => fullBox(el, { notch: false })); if (S === 'T3') plain(memo());
      const head = document.getElementById(S === 'T1' ? 'jn' : 'jd'), num = head.querySelector(S === 'T1' ? '.tN' : '.v b');
      const c = cv.getBoundingClientRect(), hb = head.getBoundingClientRect(), nb = num.getBoundingClientRect(), k = c.width / 1280;
      const x0 = (hb.left - c.left) / k, y = (hb.top - c.top) / k - 30, nx = (nb.left + nb.width / 2 - c.left) / k, x1 = x0 + 220;
      svgOver(`<path d="M${x0} ${y}H${nx - 30}L${nx - 12} ${y + 24}H${nx + 12}L${nx + 30} ${y}H${x1}" fill="none" stroke="${G55}" stroke-width="2"/>`);
      reg('▼ 홈'); reg('틀 선 조각');
      document.getElementById('jt').classList.add('lab'); reg('↘ 라벨');
      const bt = cv.querySelector('.bt'); if (bt) { bt.classList.add('cut'); reg('↘ 라벨'); }
    },
    // c 경계형: 화면 바깥 틀(1280 × 720 전체) 하나만 상자 실루엣 선, 홈은 위 줄 글을 가리킴. 안쪽 판은 반경 12 판
    c(cv, S) {
      const t = 3, i = 6 + t / 2, W = 1280 - i, H = 720 - i, C = 36, x = 684, a = 60, b = 36, d = 24;
      svgOver(`<path d="M${i} ${i}H${x - a}L${x - b} ${i + d}H${x + b}L${x + a} ${i}H${W - C}L${W} ${i + C}V${H}H${i + C}L${i} ${H - C}Z" fill="none" stroke="${G55}" stroke-width="${t}"/>`);
      reg('상자 실루엣 판'); reg('↗↙ 깎임(모서리)', 2); reg('▼ 홈');
      [owner(), second()].forEach(plain); if (S === 'T3') plain(memo());
    },
    // d 선형: 판 면 없이 위 줄 아래 선(홈) + ↗ 깎임 선 + 판 사이 선 + ↙ 깎임 선. 그림은 가장자리가 바탕으로 녹음
    d(cv, S) {
      const y = 52, C = 36, x0 = 96, x1 = 1268, xm = 506, yb = 708, nx = 684;
      svgOver(`<g fill="none" stroke="${G55}" stroke-width="2"><path d="M${x0} ${y}H${nx - 60}L${nx - 36} ${y + 24}H${nx + 36}L${nx + 60} ${y}H${x1 - C}L${x1} ${y + C}V${y + C + 48}"/>`
        + `<path d="M${xm} ${y + 40}V${yb - C}"/><path d="M${x0} ${yb - C - 48}V${yb - C}L${x0 + C} ${yb}H${x0 + C + 48}"/></g>`);
      reg('틀 선 조각', 4); reg('▼ 홈'); reg('↗↙ 깎임(모서리)', 2);
      if (S === 'T3') memo().classList.add('rr2');
    },
    // e 크기 대비형: 가장 큰 판 하나만 큰 상자(깎임 36 · 큰 홈), 작은 요소(기본 기능 칸 · 업무 버튼 · 칩 · 메모)는 작은 깎임 12만, 나머지 판은 반경 12
    e(cv, S) {
      const big = S === 'T1' ? second() : document.getElementById('mp');
      fullBox(big, { notch: { a: 108, b: 60, d: 36 } });
      plain(S === 'T1' ? owner() : document.getElementById('lp'));
      const small = [...cv.querySelectorAll('.hit .pl, .bt, .chip')]; if (S === 'T3') small.push(memo());
      small.forEach(el => el.classList.add('sc')); reg('↗↙ 깎임(모서리)', small.length * 2);
    },
  };

  function run(v, S) {
    const cv = document.querySelector('.cv'); cv.dataset.s = S; cv.classList.add('v-' + v);
    dom(cv, S);
    document.fonts.ready.then(async () => { await draw(cv, S); V[v](cv, S); document.body.dataset.ready = 1; });
  }
  window.C1V = { run, V };
})();
