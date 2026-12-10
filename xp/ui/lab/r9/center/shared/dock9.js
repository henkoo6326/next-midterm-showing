/* r9 기본 기능 — r8 dock 결과(분석.md 4장 목록)를 새 크기로
   보이는 판 56 × 56 · 아이콘 32 · 누르는 범위 76 × 76 · 누르는 범위 사이 24(피치 100)
   주행(T1): 온도 + · 21° · 온도 − · 김서림 · 소리 · 전화 / 정차(T3): 공조 21° · 김서림 · 소리 · 전화 · 카메라 · 설정
   주행 중 업무 누를 곳 0 은 그대로, 차 기본 기능은 예외(r8 dock 분석 2장) */
(function () {
  const ic = (n, s) => window.NEXT50icon(n, s);
  const NAME = { fan: ['공조 바람', '공조'], defrost: ['김서림 제거', '앞 유리 김서림 제거'], sound: ['소리', '소리'], phone: ['전화', '전화'], camera: ['카메라', '뒤 카메라'], settings: ['설정', '설정'], plus: ['더하기', '온도 올리기'], minus: ['빼기', '온도 내리기'] };
  const hit = (k, extra = '') => `<div class="hit" role="button" aria-label="${NAME[k][1]}"><div class="pl">${ic(NAME[k][0], 32)}${extra}</div></div>`;
  // list: 'plus' 'temp' 'minus' 'defrost' … 그리고 '|' = 누르는 범위 사이(24)
  function build(el, list, o = {}) {
    let h = '';
    list.forEach((k, i) => {
      if (k === '|') { h += '<div class="gap"></div>'; return; }
      if (k === 'temp') { h += `<p class="tv">21<small>°</small></p>`; return; }
      if (k === 'fanT') { h += `<div class="hit" role="button" aria-label="공조"><div class="pl" style="display:flex;flex-direction:column;gap:0">${ic('공조 바람', 24)}<span style="font-size:20px;line-height:22px;font-weight:600">21°</span></div></div>`; return; }
      h += hit(k);
    });
    el.innerHTML = h;
    if (new URLSearchParams(location.search).get('hit') === '1') document.querySelector('.cv').classList.add('showhit');
  }
  window.DK9 = { build };
})();
