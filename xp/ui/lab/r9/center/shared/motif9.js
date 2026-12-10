/* r9 판 실루엣 — r8 motif.js M5(판 = 상자)의 sil · inset 을 복사해 새 크기로
   배송 아이콘 부품: 바깥 TL · BR 직각, TR · BL 45° 깎임, 윗변 ▼ 홈. 판 경계에 회색 선
   r8 M5: 깎임 56 · 홈 위 160 / 아래 96 · 깊이 40 · 선 3px → r9: 깎임 36(= 판 반경 12 × 3) · 홈 위 120 / 아래 72 · 깊이 24 · 선 2px. 카드 · 작은 상자는 깎임 24(= 8 × 3) · 홈 96 / 48 · 깊이 24 (00_진단 V2 「알아보는 부분 24px 이상」은 지킴) */
(function () {
  const f = n => +n.toFixed(2);
  function sil(w, h, k = [0, 0, 0, 0], n) {
    const [tl, tr, br, bl] = k.map(Math.abs), sg = k.map(Math.sign);
    const arc = (r, x, y) => `A${f(r)} ${f(r)} 0 0 1 ${f(x)} ${f(y)}`;
    const go = (s, r, x, y) => s > 0 ? `L${f(x)} ${f(y)}` : s < 0 ? arc(r, x, y) : '';
    let p = `M${f(tl)} 0`;
    if (n) p += `H${f(n.x - n.a)}L${f(n.x - n.b)} ${f(n.d)}H${f(n.x + n.b)}L${f(n.x + n.a)} 0`;
    p += `H${f(w - tr)}` + go(sg[1], tr, w, tr);
    p += `V${f(h - br)}` + go(sg[2], br, w - br, h);
    p += `H${f(bl)}` + go(sg[3], bl, 0, h - bl);
    p += `V${f(tl)}` + go(sg[0], tl, tl, 0) + 'Z';
    return p;
  }
  function inset(w, h, k, n, t) {
    const o = t / 2, kk = k.map(v => v > 0 ? Math.max(0, v - o * 0.83) : v < 0 ? Math.min(0, v + o) : 0);
    const nn = n && { x: n.x - o, a: n.a - o * 0.4, b: n.b + o * 0.4, d: n.d };
    return { d: sil(w - t, h - t, kk, nn), tf: `translate(${o} ${o})` };
  }
  // 판 하나를 상자 실루엣으로: el 은 position:absolute 판. o.C 깎임 · o.notch {x(비율), a, b, d} · o.t 선 굵기 · o.col 선 색
  function box(el, o = {}) {
    const w = el.offsetWidth, h = el.offsetHeight, C = o.C ?? 36, k = o.k || [0, C, 0, C];
    const n = o.notch === false ? null : Object.assign({ a: 60, b: 36, d: 24 }, o.notch || {}, { x: w * ((o.notch && o.notch.x) ?? .5) });
    el.style.clipPath = `path('${sil(w, h, k, n)}')`;
    const t = o.t ?? 2, q = inset(w, h, k, n, t);
    el.insertAdjacentHTML('beforeend', `<svg class="mf" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="position:absolute;left:0;top:0;z-index:${o.z ?? 9};pointer-events:none" aria-hidden="true"><path d="${q.d}" transform="${q.tf}" fill="none" stroke="${o.col || '#80878E'}" stroke-width="${t}"/></svg>`);
    return { w, h, n, k };
  }
  window.MF9 = { sil, inset, box };
})();
