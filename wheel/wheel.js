/* 운전대 · 손 선 그림 + 클러스터 프로토타입 맞물림 (NEXT 쇼잉 「달릴 때」)
   왼쪽 : 기아 PV5 운전대(피그마 목업 2k_5 · F9) + 레퍼런스 2 쥔 손을 따 낸 흰 선 그림(art.js, trace/kia2.py)
          닿는 곳 = 손가락 뒤 흰 점 · 둘레 고리, 움직임 = 가는 선 + 작은 채운 삼각 화살 (레퍼런스 1 손 그림 방식)
          엄지는 림 위에 곧게, 집게손가락은 림 뒤에서 안쪽 가장자리로 나와 레버에 닿음. 크루즈는 엄지를 굽혀 아래 버튼을 누름
          운전대를 돌리면 손은 림과 같이, 팔은 덜 돌아 손목이 꺾임
   오른쪽 : r59c 클러스터 live.html — 손이 닿는 순간 장면을 바꿈(같은 출처 iframe, show(key))
   그림 좌표 939 × 469 */
import { ART } from './art.js';

const { W: VW, H: VH, CX, CY } = ART;
const r2 = v => Math.round(v * 100) / 100;
const D2R = Math.PI / 180;
const pt = p => r2(p[0]) + ' ' + r2(p[1]);
const rotAbout = (p, th, c) => { const k = Math.cos(th * D2R), s = Math.sin(th * D2R), x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * k - y * s, c[1] + x * s + y * k]; };
const rot = (p, th) => rotAbout(p, th, [CX, CY]);
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];

/* 점 → 곡선 : 구심 Catmull-Rom → 3차 베지어 (간격이 고르지 않아도 꼬이지 않음) */
const crd = a => {
  const n = a.length;
  if (n < 3) return 'M' + pt(a[0]) + 'L' + pt(a[n - 1]);
  const P = i => i < 0 ? [2 * a[0][0] - a[1][0], 2 * a[0][1] - a[1][1]] : i >= n ? [2 * a[n - 1][0] - a[n - 2][0], 2 * a[n - 1][1] - a[n - 2][1]] : a[i];
  let d = 'M' + pt(a[0]);
  for (let i = 0; i < n - 1; i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    const l1 = Math.sqrt(Math.hypot(p1[0] - p0[0], p1[1] - p0[1])) || 1e-3, l2 = Math.sqrt(Math.hypot(p2[0] - p1[0], p2[1] - p1[1])) || 1e-3, l3 = Math.sqrt(Math.hypot(p3[0] - p2[0], p3[1] - p2[1])) || 1e-3;
    const b1 = [0, 1].map(j => (l1 * l1 * p2[j] - l2 * l2 * p0[j] + (2 * l1 * l1 + 3 * l1 * l2 + l2 * l2) * p1[j]) / (3 * l1 * (l1 + l2)));
    const b2 = [0, 1].map(j => (l3 * l3 * p1[j] - l2 * l2 * p3[j] + (2 * l3 * l3 + 3 * l3 * l2 + l2 * l2) * p2[j]) / (3 * l3 * (l3 + l2)));
    d += 'C' + pt(b1) + ' ' + pt(b2) + ' ' + pt(p2);
  }
  return d;
};

/* 닿는 점 : 레버 끝(림 안쪽 가장자리, 엄지 위) · 버튼(왼쪽 판 윗줄). 레버 · 버튼은 그리지 않음 — 손과 운전대만 */
const T = ART.touch, FG = ART.fingers;
const unit = v => { const L = Math.hypot(v[0], v[1]) || 1; return [v[0] / L, v[1] / L]; };
const uR = unit(sub(FG.R.tip0, FG.R.base)), nR = [-uR[1], uR[0]];   // 오른손 집게 방향(레버 축)

/* 화살 : 가는 선 + 작은 채운 삼각(레퍼런스 1) */
const HL = 10, HW = 8;
const head = (e, ang) => {
  const c = Math.cos(ang), s = Math.sin(ang), b = [e[0] - HL * c, e[1] - HL * s], n = [-s * HW / 2, c * HW / 2];
  return `M${pt(e)}L${pt([b[0] + n[0], b[1] + n[1]])}L${pt([b[0] - n[0], b[1] - n[1]])}Z`;
};
/* 점 목록의 앞쪽 k(0~1)만 — 화살이 그려지며 자람 */
const partial = (ps, k) => {
  const L = [0]; for (let i = 1; i < ps.length; i++) L.push(L[i - 1] + Math.hypot(ps[i][0] - ps[i - 1][0], ps[i][1] - ps[i - 1][1]));
  const want = L[L.length - 1] * Math.max(0, Math.min(1, k)), out = [ps[0]];
  for (let i = 1; i < ps.length; i++) {
    if (L[i] <= want) { out.push(ps[i]); continue; }
    const f = (want - L[i - 1]) / (L[i] - L[i - 1] || 1); out.push([ps[i - 1][0] + (ps[i][0] - ps[i - 1][0]) * f, ps[i - 1][1] + (ps[i][1] - ps[i - 1][1]) * f]); break;
  }
  return out;
};
/* 점 목록 → 선(머리 길이만큼 덜) + 머리 */
const arrow = ps => {
  const q = ps.slice(); let need = HL * .8;
  if (q.length < 2) return { d: '', h: '' };
  const e = q[q.length - 1];
  let j = q.length - 2; while (j > 0 && Math.hypot(e[0] - q[j][0], e[1] - q[j][1]) < 4) j--;
  const ang = Math.atan2(e[1] - q[j][1], e[0] - q[j][0]);
  while (q.length > 1) { const p = q[q.length - 1], o = q[q.length - 2], l = Math.hypot(p[0] - o[0], p[1] - o[1]); if (l > need) { q[q.length - 1] = [p[0] + (o[0] - p[0]) * need / l, p[1] + (o[1] - p[1]) * need / l]; break; } need -= l; q.pop(); }
  return { d: 'M' + q.map(pt).join('L'), h: head(e, ang) };
};
const ellPts = (c, rx, ry, a0, a1, rotDeg = 0, n = 40) => {
  const out = [], k = Math.cos(rotDeg * D2R), s = Math.sin(rotDeg * D2R);
  for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * D2R, x = rx * Math.cos(a), y = ry * Math.sin(a); out.push([c[0] + x * k - y * s, c[1] + x * s + y * k]); }
  return out;
};

/* 움직임 도구 */
const cl = x => x <= 0 ? 0 : x >= 1 ? 1 : x;
const io = x => { x = cl(x); return x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2; };   // 천천히-빨리-천천히
const out3 = x => 1 - (1 - cl(x)) ** 3;
const back = x => { x = cl(x); const c = 1.9; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };   // 살짝 넘쳤다 제자리
const seg = (t, a, b) => io((t - a) / (b - a));
const hold = (t, a, b, c, d) => seg(t, a, b) * (1 - seg(t, c, d));
const TURN = 11;   // 운전대 돌리는 각(도)

/* 장면 다섯 : from → (손이 닿는 at) → to.  f(t) = 그 순간의 모양
   reach = 손끝이 레버 · 버튼으로 가는 정도, dot = 닿는 점(pop = 나타남), press = 누름, ring = 고리 시간
   up · twist · arc = 움직임 화살(grow = 자람, a = 보임) */
export const STEPS = [
  { k: 'go', tab: '8:48 출발', lab: '오른쪽 레버를 돌려 D로 바꿔요', from: 'k0', to: 'k1', at: 1.75, dur: 6.4,
    f: t => ({ reachR: hold(t, .45, 1.15, 2.9, 3.5), act: t > .35 && t < 3.6 ? 'R' : '', dot: t > 1.05 && t < 3.0 ? 'R' : '', pop: (t - 1.05) / .3, fade: seg(t, 2.7, 3.0),
      twist: seg(t, 1.3, 2.25), tw: { grow: seg(t, 1.3, 2.25), a: hold(t, 1.25, 1.4, 2.6, 2.9) } }) },
  { k: 'fork', tab: '8:58 갈림길', lab: '왼쪽 레버를 올려 오른쪽 지시등을 켜요', from: 'k1', to: 'k2', at: 1.45, dur: 7.8,
    f: t => ({ reachL: hold(t, .4, 1.0, 1.95, 2.55), act: t > .3 && t < 6.4 ? 'L' : '', sig: seg(t, 1.1, 1.45) * (1 - seg(t, 6.0, 6.3)), dot: t > .95 && t < 2.1 ? 'L' : '', pop: (t - .95) / .3, fade: seg(t, 1.85, 2.1),
      up: { grow: seg(t, 1.1, 1.5), a: hold(t, 1.05, 1.2, 1.95, 2.25) },
      th: TURN * (seg(t, 3.0, 4.3) - seg(t, 5.0, 6.2)), arc: { grow: seg(t, 2.95, 4.2), a: hold(t, 2.9, 3.05, 4.45, 4.85), dir: 1 } }) },
  { k: 'stop', tab: '9:02 정차', lab: '오른쪽 레버 끝을 눌러 P에 둬요', from: 'k3', to: 'k4', at: 1.55, dur: 6.0,
    f: t => ({ reachR: hold(t, .45, 1.15, 2.6, 3.2), act: t > .35 && t < 3.3 ? 'R' : '', dot: t > 1.05 && t < 2.8 ? 'R' : '', pop: (t - 1.05) / .3, fade: seg(t, 2.5, 2.8),
      press: hold(t, 1.4, 1.52, 1.66, 1.9), ring: t - 1.5 }) },
  { k: 'low', tab: '10:03 낮은 입구', lab: '낮은 입구는 지나쳐 정문 밖으로 가요', from: 'k5a', to: 'k5', at: 1.1, dur: 7.2,
    f: t => ({ th: -TURN * (seg(t, 2.2, 3.5) - seg(t, 4.6, 5.8)), arc: { grow: seg(t, 2.15, 3.4), a: hold(t, 2.1, 2.25, 3.7, 4.1), dir: -1 } }) },
  { k: 'cruise', tab: '11:42 돌아가는 길', lab: '엄지로 크루즈를 켜요', from: 'k7a', to: 'k7', at: 1.3, dur: 6.0,
    f: t => ({ reachC: hold(t, .45, 1.05, 2.45, 3.0), act: t > .35 && t < 3.2 ? 'C' : '', dot: t > 1.0 && t < 2.6 ? 'C' : '', pop: (t - 1.0) / .3, fade: seg(t, 2.35, 2.6),
      press: hold(t, 1.2, 1.3, 1.42, 1.65), ring: t - 1.28 }) }];

/* ── 그리기 ── */
export function mount(root) {
  const svg = root.querySelector('svg.wh');
  svg.setAttribute('viewBox', `0 0 ${VW} ${VH}`);
  svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
  const P = (d, c = '') => `<path${c ? ` class="${c}"` : ''} d="${d}"/>`;
  const hand = k => `<g id="h${k}" class="hand"><path class="fill nos"/><path class="hl"/></g>`;
  const fing = k => `<g id="f${k}" class="hand"><path class="fill nos"/><path class="hl"/></g>`;
  // 쌓는 순서 : 닿는 점 → 집게손가락(림 뒤) → 운전대(림 · 바퀴살을 바탕색으로 채워 손가락을 가림) → 고리 → 손 → 손등 위 림 바깥선 → 화살
  svg.innerHTML = `
  <g id="tch"><circle id="dot" class="dot" r="12"/></g>
  <g id="fgs">${fing('L')}${fing('R')}</g>
  <g id="whl"><path class="band" fill-rule="evenodd" d="${ART.fill}"/>${ART.wheel.map(d => P(d)).join('')}${ART.soft.map(d => P(d, 'soft')).join('')}${ART.logo.map(d => P(d)).join('')}${ART.icons.map(d => P(d, 'ico')).join('')}</g>
  <g id="rgs"><circle id="rg1" class="rg" r="26"/><circle id="rg2" class="rg" r="42"/><circle id="dotc" class="dot" r="12"/></g>
  ${hand('L')}${hand('R')}
  <g id="rov">${ART.rimOver.map(d => P(d)).join('')}</g>
  <g id="fx"><path id="ar" class="ar"/><path id="arh" class="hd"/></g>`;
  const $ = s => svg.querySelector(s);
  const el = { whl: $('#whl'), rov: $('#rov'), dot: $('#dot'), dotc: $('#dotc'), rg1: $('#rg1'), rg2: $('#rg2'), ar: $('#ar'), arh: $('#arh') };
  const HP = { L: [...$('#hL').children], R: [...$('#hR').children] }, FP = { L: [...$('#fL').children], R: [...$('#fR').children] };
  const CRU = T.C;

  /* 손 한 짝 점 옮기기 : (1) 엄지 당김(가우스) (2) 림과 같이 돌되 손에서 멀수록 덜 돎 */
  const ss = t => { t = cl(t); return t * t * (3 - 2 * t); };
  const mover = (k, th, pulls, bend = 0) => {
    const A = ART.hands[k].anchor, Bd = ART.hands[k].bend;
    return p => {
      let q = p;
      for (const [c, v, sg] of pulls) { const dx = p[0] - c[0], dy = p[1] - c[1], w = Math.exp(-(dx * dx + dy * dy) / (2 * sg * sg)); q = add(q, v, w); }
      if (bend && Bd && p[1] < Bd.ymax + 14) {   // 엄지 굽힘 : 밑동 둘레로 돌림(끝 쪽일수록 많이, 손바닥 쪽은 서서히 0)
        const w = ss((p[0] - Bd.x0) / (Bd.x1 - Bd.x0)) * (1 - ss((p[1] - Bd.ymax) / 14));
        q = rotAbout(q, Bd.ang * bend * w, Bd.pivot);
      }
      const da = Math.hypot(p[0] - A[0], p[1] - A[1]), w = da < 80 ? 1 : Math.max(.3, 1 - (da - 80) / 300 * .7);
      return rot(q, th * w);
    };
  };
  function drawHand(k, th, pulls, bend = 0) {
    const H = ART.hands[k], F = mover(k, th, pulls, bend);
    let fill = '', line = '';
    H.seg.forEach(([kind, ps], i) => {
      const q = ps.map(F), d = kind === 'line' ? crd(q) : 'M' + q.map(pt).join('L');
      fill += i ? 'L' + d.slice(1) : d;
      if (kind === 'line') line += d;
    });
    HP[k][0].setAttribute('d', fill + 'Z');
    HP[k][1].setAttribute('d', line);
  }
  /* 집게손가락 : 림 뒤 밑동 → 끝(둥근). tip = 쉴 때 자리에서 닿는 점 쪽으로 */
  function drawFinger(k, th, tip) {
    const G = FG[k], B = G.base, u = unit(sub(tip, B)), n = [-u[1], u[0]], hw = G.w / 2, F = mover(k, th, []);
    const a = [add(B, n, hw * 1.08), add(tip, n, hw)], cap = [];
    for (let i = 1; i < 12; i++) { const t = Math.PI / 2 - Math.PI * i / 12; cap.push(add(tip, [u[0] * Math.cos(t) * hw + n[0] * Math.sin(t) * hw, u[1] * Math.cos(t) * hw + n[1] * Math.sin(t) * hw])); }
    const b = [add(tip, n, -hw), add(B, n, -hw * 1.08)];
    const q = [...a, ...cap, ...b].map(F), d = crd(q);
    FP[k][0].setAttribute('d', d + 'Z'); FP[k][1].setAttribute('d', d);
  }

  function draw(S) {
    const th = S.th || 0;   // 쉬는 동안은 완전히 멈춤(계속 흔들면 가는 선이 지글거림)
    el.whl.setAttribute('transform', `rotate(${r2(th)} ${CX} ${CY})`);
    el.rov.setAttribute('transform', `rotate(${r2(th)} ${CX} ${CY})`);
    // 닿는 점 : 지시등은 위로 올라감, 기어는 누르면 안으로
    const sig = S.sig || 0, press = S.press || 0, pr = press * 4;
    const tipL = [T.L[0], T.L[1] - sig * 8], tipR = [T.R[0] + uR[0] * pr, T.R[1] + uR[1] * pr];
    // 집게손가락 : 쉴 땐 림 안쪽에 끝만, 닿을 땐 점 바로 앞까지(점이 손끝 뒤로 반쯤)
    const kL = io(S.reachL || 0), kR = io(S.reachR || 0);
    const gL = [tipL[0] - 5, tipL[1] + 1], gR = [tipR[0] + 5, tipR[1] + 1];
    drawFinger('L', th, add(FG.L.tip0, sub(gL, FG.L.tip0), kL));
    const roll = Math.sin((S.twist || 0) * Math.PI) * 3;
    drawFinger('R', th, add(add(FG.R.tip0, sub(gR, FG.R.tip0), kR), nR, roll * kR));
    // 엄지 : 아래 버튼으로 굽혀 누름(엄지 끝 둘레를 통째로)
    drawHand('L', th, [], io(S.reachC || 0) * (1 + .06 * press)); drawHand('R', th, []);
    // 닿는 점 : 살짝 넘치며 나타남, 누를 때 오므림
    const cruW = rot(CRU, th);
    const dp = S.dot === 'L' ? tipL : S.dot === 'R' ? tipR : S.dot === 'C' ? cruW : null;
    const on = S.dot === 'C' ? el.dotc : el.dot, off = S.dot === 'C' ? el.dot : el.dotc;   // 레버 점은 손가락 뒤(림 뒤 층), 버튼 점은 운전대 위 · 엄지 뒤
    off.setAttribute('opacity', 0); on.setAttribute('opacity', dp ? r2(1 - (S.fade || 0)) : 0);
    if (dp) { on.setAttribute('cx', r2(dp[0])); on.setAttribute('cy', r2(dp[1])); on.setAttribute('r', r2(Math.max(0, 12 * back(S.pop || 0) * (1 - .14 * press)))); }
    // 고리 : 점에서 퍼져 제자리(레퍼런스 1 「click」)
    [[el.rg1, 0, 26], [el.rg2, .12, 42]].forEach(([c, dl, R]) => {
      const t = S.ring === undefined || !dp ? -1 : S.ring - dl, on = t > 0;
      const g = out3(t / .45), a = on ? cl(t / .12) * (1 - (S.fade || 0)) : 0;
      c.setAttribute('opacity', r2(a)); c.setAttribute('r', r2(12 + (R - 12) * g));
      if (dp) { c.setAttribute('cx', r2(dp[0])); c.setAttribute('cy', r2(dp[1])); }
    });
    // 움직임 화살 : 그려지며 자람
    let A = null;
    if (S.up && S.up.a > 0) {   // 지시등 : 점을 지나 위로
      A = { a: S.up.a, ps: partial([[tipL[0], tipL[1] - 4], [tipL[0], tipL[1] - 50]], .25 + .75 * S.up.grow) };
    } else if (S.tw && S.tw.a > 0) {   // 기어 : 레버 끝을 감아 도는 호
      const c = [T.R[0] + uR[0] * 3, T.R[1] + uR[1] * 3], ang = Math.atan2(nR[1], nR[0]) / D2R;
      A = { a: S.tw.a, ps: partial(ellPts(c, 22, 9, 120, 410, ang, 60), .2 + .8 * S.tw.grow) };
    } else if (S.arc && S.arc.a > 0) {   // 운전대 돌림 : 림 위 호, 돌리는 쪽으로 자람
      const ps = ART.arc.slice();
      A = { a: S.arc.a, ps: partial(S.arc.dir > 0 ? ps : ps.reverse(), .15 + .85 * S.arc.grow) };
    }
    const o = A ? arrow(A.ps) : null;
    el.ar.setAttribute('opacity', A ? r2(A.a) : 0); el.arh.setAttribute('opacity', A ? r2(A.a) : 0);
    if (o) { el.ar.setAttribute('d', o.d); el.arh.setAttribute('d', o.h); }
  }
  draw({});
  return { draw, svg, pulse: () => {} };
}

/* ── 장면 돌리기 : 탭 · 진행 막대 · iframe 맞물림 ── */
export function run(root) {
  const W = mount(root), fr = root.querySelector('iframe'), tabs = [...root.querySelectorAll('[role=tab]')], lab = root.querySelector('.wlab b'), no = root.querySelector('.wlab span');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let i = 0, t0 = performance.now(), shown = null, fired = false, vis = false, pausedAt = 0;
  const show = k => { const w = fr.contentWindow; if (w && w.ready && w.show) { if (shown !== k) { w.show(k); shown = k; } return true; } return false; };
  const pick = j => {
    i = (j + STEPS.length) % STEPS.length; t0 = performance.now(); fired = false;
    tabs.forEach((b, n) => { b.setAttribute('aria-selected', n === i); b.style.setProperty('--p', 0); });
    lab.textContent = STEPS[i].lab; no.textContent = String(i + 1).padStart(2, '0');
  };
  tabs.forEach((b, n) => b.addEventListener('click', () => pick(n)));
  new IntersectionObserver(es => es.forEach(e => {
    const was = vis; vis = e.isIntersecting;
    if (!vis && was) pausedAt = performance.now();
    if (vis && !was && pausedAt) { t0 += performance.now() - pausedAt; pausedAt = 0; }
  }), { threshold: .25 }).observe(root);
  pick(0);
  window.__wheel = { pick, set: (j, t) => { pick(j); t0 = performance.now() - t * 1000; } };   // 검수용
  const loop = now => {
    requestAnimationFrame(loop);
    if (!vis) return;
    const s = STEPS[i];
    if (still) { show(s.to); W.draw({}); return; }
    const t = (now - t0) / 1000;
    if (t >= s.dur) { pick(i + 1); return; }
    if (t < s.at) { fired = false; show(s.from); }
    else if (!fired && show(s.to)) { fired = true; W.pulse(); }
    W.draw(s.f(t));
    tabs[i]?.style.setProperty('--p', r2(Math.min(1, t / s.dur)));
  };
  requestAnimationFrame(loop);
}
