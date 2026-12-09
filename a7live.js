/* 12-09 a7에서 가져온 움직이는 목업 : 피그마_목업 판 위에 화면을 matrix3d로 얹고, 걸음마다 화면이 바뀜
   판 · 화면 꼭짓점 = next-showing-lab-1209 tools/fig_comp.py live */
(() => {
const LV = {"camp":{"w":1228,"h":1480,"q":[[244.33,117.22],[900.97,78.61],[972.4,1347.28],[319.48,1384.76]],"ui":[780,1688]},
  "mount":{"w":880,"h":1060,"q":[[211.69,84],[664.75,84],[667.85,964],[209.27,964]],"ui":[780,1688]},
  "yard":{"w":1800,"h":692,"q":[[827.11,79.49],[1083.33,68.99],[979.33,622.47],[713.1,616.31]],"ui":[780,1688]},
  "hall":{"w":1800,"h":1012,"q":[[562.17,177.75],[942.5,109.57],[1242.75,927.44],[851.84,1017.59]],"ui":[780,1688]},
  "hand":{"w":1800,"h":1012,"q":[[698.3,69.11],[1102.5,69.11],[1102.5,888.75],[698.3,888.75]],"ui":[780,1688]},
  "ctr":{"w":1792,"h":1008,"q":[[382.99,149.51],[1349.5,273.24],[1231.14,881.43],[258.44,711.12]],"ui":[1600,900]}};

/* 판 위 화면 자리 : 사각형 → 네 꼭짓점 호모그래피 → matrix3d (판은 cover로 들어가니 같은 비율로) */
function homog(src, dst) {
  const A = [], B = [];
  for (let i = 0; i < 4; i++) { const [x, y] = src[i], [X, Y] = dst[i]; A.push([x, y, 1, 0, 0, 0, -x * X, -y * X]); B.push(X); A.push([0, 0, 0, x, y, 1, -x * Y, -y * Y]); B.push(Y) }
  for (let c = 0; c < 8; c++) {
    let p = c; for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    [A[c], A[p]] = [A[p], A[c]]; [B[c], B[p]] = [B[p], B[c]];
    for (let r = 0; r < 8; r++) if (r !== c) { const k = A[r][c] / A[c][c]; for (let q = c; q < 8; q++) A[r][q] -= k * A[c][q]; B[r] -= k * B[c] }
  }
  return B.map((v, i) => v / A[i][i]);
}
function fit(el) {
  const L = LV[el.dataset.k], cw = el.clientWidth, ch = el.clientHeight; if (!cw || !L) return;
  const s = Math.max(cw / L.w, ch / L.h), ox = (cw - L.w * s) / 2, oy = (ch - L.h * s) / 2, [uw, uh] = L.ui;
  const h = homog([[0, 0], [uw, 0], [uw, uh], [0, uh]], L.q.map(([x, y]) => [x * s + ox, y * s + oy]));
  el.querySelector('.scr').style.transform = `matrix3d(${h[0]},${h[3]},0,${h[6]},${h[1]},${h[4]},0,${h[7]},0,0,1,0,${h[2]},${h[5]},0,1)`;
}
const ro = new ResizeObserver(es => es.forEach(e => fit(e.target)));
document.querySelectorAll('.mk').forEach(el => { fit(el); ro.observe(el) });

/* 센터 AI 영상 바꾸기 */
document.querySelectorAll('.aisw [role=tab]').forEach(b => b.onclick = () => {
  document.querySelectorAll('.aisw [role=tab]').forEach(o => o.setAttribute('aria-selected', o === b));
  const v = b.closest('.duo').querySelector('video'); v.poster = b.dataset.p; v.src = b.dataset.v; v.play().catch(() => {});
});

/* 걸음 엔진 : 보이는 동안만 돌고, 걸음을 누르면 그 걸음부터 */
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, ms));
function show(mkEl, name, tr) {
  if (!mkEl) return; const ls = [...mkEl.querySelectorAll('.ly[data-s]')], nx = ls.find(l => l.dataset.s === name), cur = ls.filter(l => l.classList.contains('on') && l !== nx);
  if (nx && nx.classList.contains('on')) return;
  if (tr === 'push' && nx && !still) { nx.classList.add('r'); nx.offsetWidth; nx.classList.remove('r'); nx.classList.add('on'); cur.forEach(l => { l.classList.remove('on'); l.classList.add('l'); setTimeout(() => l.classList.remove('l'), 650) }) }
  else { cur.forEach(l => l.classList.remove('on')); if (nx) nx.classList.add('on') }
}
function tap(mkEl, xy) { const t = mkEl && mkEl.querySelector('.tap'); if (!t || !xy || still) return; t.style.left = xy[0] + 'px'; t.style.top = xy[1] + 'px'; t.classList.remove('go'); t.offsetWidth; t.classList.add('go') }
function runner(root, devs, init, steps, dwell) {
  const btn = [...root.querySelectorAll('.stp button')]; let tok = 0, live = false;
  const state = i => { const st = { ...init }; for (let k = 0; k <= i; k++) for (const d in devs) if (steps[k][d] !== undefined) st[d] = steps[k][d]; return st };
  const vd = root.querySelector('.vdesc');
  const mark = (i, ms) => { if (vd && btn[i]) { const n = document.createElement('b'); n.textContent = btn[i].querySelector('p').textContent; vd.replaceChildren(n, btn[i].dataset.d || '') } btn.forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', k === i); const f = b.querySelector('b'); f.style.transition = 'none'; f.style.width = k < i ? '100%' : '0'; if (k === i) { f.offsetWidth; f.style.transition = ms ? `width ${ms}ms linear` : 'none'; f.style.width = '100%' } }) };
  async function pre(my) { if (!steps.pre) return true; await wait(steps.pre.wait); if (my !== tok) return false; tap(devs.p, steps.pre.tap); await wait(450); return my === tok }
  async function play(from) {
    const my = ++tok; let i = from;
    const st = state(from - 1); for (const d in devs) show(devs[d], st[d], 'fade');
    if (from === 0 && !(await pre(my))) return;
    while (my === tok) {
      const s = steps[i]; for (const d in devs) if (s[d] !== undefined) show(devs[d], s[d], s.tr || 'fade');
      const dw = s.dwell || dwell; mark(i, still ? 0 : dw); if (still) return;
      await wait(dw); if (my !== tok) return;
      if (s.tap) { tap(devs.p, s.tap); await wait(480); if (my !== tok) return }
      i++;
      if (i >= steps.length) { await wait(700); if (my !== tok) return; i = 0; const s0 = state(-1); for (const d in devs) show(devs[d], s0[d], 'fade'); if (!(await pre(my))) return }
    }
  }
  btn.forEach((b, k) => b.onclick = () => play(k));
  const st0 = state(-1); for (const d in devs) show(devs[d], st0[d]); mark(0, 0);
  new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !live) { live = true; play(0) } else if (!e.isIntersecting && live) { live = false; tok++ } }), { threshold: .35 }).observe(root);
}

const FL = [
  { init: { p: 'p_home', c: 'c_t1' }, steps: [{ p: 'p_home', tap: [666, 1254] }, { p: 'p_aisite', tr: 'push' }, { c: 'c_t4' }] },
  { init: { p: 'p_drive', c: 'c_t1' }, steps: [{ p: 'p_drive' }, { c: 'c_s2' }, { p: 'p_aireq' }] },
  { init: { p: 'p_idle' }, steps: [{ p: 'p_idle', tap: [588, 168] }, { p: 'p_result', tap: [705, 954] }, { p: 'p_closed' }] }];
document.querySelectorAll('[data-flow]').forEach(root => {
  const k = root.dataset.flow, ms = [...root.querySelectorAll('.mk')];
  if (k === 'tabs') {
    const T = ['home', 'card', 'scan', 'check', 'r61_site', 'r61_score', 'dayend'], TAP = [[210, 750], [630, 1422], null, [387, 1569], [525, 1569], [108, 1569], null];
    return runner(root, { p: ms[0] }, { p: T[0] }, T.map((n, i) => ({ p: n, tap: TAP[i], tr: i == 1 ? 'push' : 'fade' })), 2200);
  }
  if (k === 'ai') {
    const S = ['p_listen', 'p_think', 'p_speak', 'p_result', 'p_closed'], D = [1500, 1500, 2200, 2600, 2600];
    const steps = S.map((n, i) => ({ p: n, tap: n === 'p_result' ? [705, 954] : null, dwell: D[i] }));
    steps.pre = { tap: [588, 168], wait: 1100 };
    return runner(root, { p: ms[0] }, { p: 'p_idle' }, steps, 2200);
  }
  const F = FL[+k], devs = { p: ms[0] }; if (ms[1]) devs.c = ms[1];
  runner(root, devs, F.init, F.steps, 2600);
});
})();
