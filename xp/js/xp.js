/* NEXT 목업 체험: 실사 목업 위에 실제 UI(클러스터 r32 · 센터 r31 · AI r45)를 원근 그대로 얹고,
 * 센터의 시간표(FORK)를 기준 시계로 써서 클러스터 숫자 · 창밖 영상 · 자막을 같은 순간에 맞춘다.
 * 사용: init(root, base) — root 안에서만 요소를 찾고, base는 자산 경로 앞에 붙임(단독 페이지 '', 쇼잉 웹 'xp2/') */
export async function init(root = document, base = '') {
const $ = (s, r = root) => r.querySelector(s), $$ = (s, r = root) => [...r.querySelectorAll(s)];
const stage = $('[data-stage]'), view = $('[data-view]'), world = $('[data-world]'), sky = $('[data-sky]');
const ifCl = $('[data-screen="cluster"]'), ifCe = $('[data-screen="center"]'), ifA1 = $('[data-screen="ai1"]'), ifA2 = $('[data-screen="ai2"]');
const skyV = $('video', sky);            // 창밖: 네비 시간표로 미리 구운 영상 하나(영상 0초 = 시나리오 t −7.6)
const SKY0 = -7.6;
{ // 시안 비교: ?sky=A → assets/video/sky_A.mp4 (단독 페이지에서만)
  const q = new URLSearchParams(location.search).get('sky');
  if (q && /^[A-Za-z0-9_]+$/.test(q)) { skyV.poster = base + `assets/video/sky_${q}.jpg`; skyV.src = base + `assets/video/sky_${q}.mp4`; }
}
const capEl = $('[data-cap]'), capTime = $('[data-cap-time]'), capText = $('[data-cap-text]');
const gate = $('[data-gate]'), startBtn = $('[data-start]'), startLabel = $('[data-start-label]'), goBtn = $('[data-go]');
const playBtn = $('[data-play]'), chips = $$('[data-jump]'), track = $('[data-track]'), zoomBtn = $('[data-zoom]');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ss = x => { x = clamp(x); return x * x * (3 - 2 * x); };

/* ---------- 원근: 사각형(w×h) → 네 점 ---------- */
function homography(src, dst) {
  // src, dst: [[x,y]×4]. 8×8 풀이
  const A = [], b = [];
  for (let i = 0; i < 4; i++) {
    const [x, y] = src[i], [u, v] = dst[i];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v);
  }
  for (let c = 0; c < 8; c++) {           // 가우스 소거
    let p = c; for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    [A[c], A[p]] = [A[p], A[c]]; [b[c], b[p]] = [b[p], b[c]];
    for (let r = 0; r < 8; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let k = c; k < 8; k++) A[r][k] -= f * A[c][k]; b[r] -= f * b[c]; }
  }
  const h = b.map((v, i) => v / A[i][i]);
  return [[h[0], h[1], h[2]], [h[3], h[4], h[5]], [h[6], h[7], 1]];
}
const apply = (H, x, y) => { const w = H[2][0] * x + H[2][1] * y + H[2][2]; return [(H[0][0] * x + H[0][1] * y + H[0][2]) / w, (H[1][0] * x + H[1][1] * y + H[1][2]) / w]; };
function matrix3d(w, h, quad) {
  const H = homography([[0, 0], [w, 0], [w, h], [0, h]], quad);
  const m = [H[0][0], H[1][0], 0, H[2][0], H[0][1], H[1][1], 0, H[2][1], 0, 0, 1, 0, H[0][2], H[1][2], 0, H[2][2]];
  return `matrix3d(${m.map(v => +v.toFixed(10)).join(',')})`;
}

/* ---------- 배치(목업 픽셀 좌표) ---------- */
let L; const Q = {};
// 클러스터 화면 높이(800 기준): 위 800×400은 r61 그대로, 아래 80은 가운데 판·길을 이어 그림(index.html ?he= 와 같게)
const CL_HE = 480;
// 화면 iframe을 '보이는 크기 그대로' 그리게 함: 1280×720을 그린 뒤 4배 줄이면 글자·선이 깨지고 움직일 때 지글거림
// → iframe 폭 = 화면에 보이는 폭(CSS px). 원근(matrix3d)은 그 크기에서 네 점으로
const quadW = q => (Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) + Math.hypot(q[2][0] - q[3][0], q[2][1] - q[3][1])) / 2;
let lastScreenK = 0;
function sizeScreens(k) {
  if (!Q.center || Math.abs(k - lastScreenK) < 1e-4) return; lastScreenK = k;
  const wc = Math.max(160, Math.round(quadW(Q.center) * k)), hc = Math.round(wc * 720 / 1280);
  for (const f of [ifCe, ifA1, ifA2]) { f.style.width = wc + 'px'; f.style.height = hc + 'px'; f.style.transform = matrix3d(wc, hc, Q.center); }
  const wk = Math.max(120, Math.round(quadW(Q.cluster) * k)), hk = Math.round(wk * CL_HE / 800);
  ifCl.style.width = wk + 'px'; ifCl.style.height = hk + 'px'; ifCl.style.transform = matrix3d(wk, hk, Q.cluster);
  lastCl = -99; lastCe = null;      // 크기 바뀌면 두 화면 다시 그림
}
async function layout() {
  L = await (await fetch(base + 'assets/layout.json')).json();
  // 센터: 유리 사다리꼴 안에 16:9 화면(가로 꽉, 위아래 검은 테)
  const GQ = L.centerQuad, GU = homography([[0, 0], [1, 0], [1, 1], [0, 1]], GQ);
  const wTop = Math.hypot(GQ[1][0] - GQ[0][0], GQ[1][1] - GQ[0][1]), wBot = Math.hypot(GQ[2][0] - GQ[3][0], GQ[2][1] - GQ[3][1]);
  const hL = Math.hypot(GQ[3][0] - GQ[0][0], GQ[3][1] - GQ[0][1]), hR = Math.hypot(GQ[2][0] - GQ[1][0], GQ[2][1] - GQ[1][1]);
  const aspect = ((wTop + wBot) / 2) / ((hL + hR) / 2), m = .012, fw = 1 - 2 * m, fh = Math.min(1, fw * aspect / (1280 / 720)), v0 = (1 - fh) / 2;
  const cq = [[m, v0], [1 - m, v0], [1 - m, v0 + fh], [m, v0 + fh]].map(([u, v]) => apply(GU, u, v));
  Q.center = cq;
  // 클러스터: 유리 전체에 매핑(운전대 림·허브가 가리는 게 맞음). 왼쪽·위·아래 변은 tools/masks.py 실측,
  // 림 아래 오른쪽 변은 센터 유리와 같은 세로 소실점(센터 좌우 변 교점 ≈ (1611, −7102), 같은 대시보드 기울기)으로 모이게 — 평행사변형 말고 원근
  // 12-10: 왼 변 x = 481 − 0.1239(y − 795) → 소실점 높이에서 (1459, −7102). 위 너비는 그대로(2:1), 오른 변 = TR에서 소실점으로
  const VP = [1459, -7102], HS = -.002;   // 가로선 기울기 = 센터 유리 위·아래 변(−0.0024 · −0.0005)과 같게 — 클러스터 위 변(−0.03)을 따르면 글줄이 기울어 보임(12-10 사용자)
  const lx = y => 481 - .1239 * (y - 795), ty = x => 772 + HS * (x - 483), bty = x => 1068.1 + HS * (x - 447.2);
  const meet = (f) => { let y = 780; for (let i = 0; i < 8; i++) y = f(lx(y)); return [lx(y), y]; };
  const TL = meet(ty), BL = meet(bty), TR = [1064.2, ty(1064.2)], rx = y => TR[0] + (VP[0] - TR[0]) * (y - TR[1]) / (VP[1] - TR[1]);
  let yb = 1060; for (let i = 0; i < 8; i++) yb = bty(rx(yb));
  const KQ = [TL, TR, [rx(yb), yb], BL], KU = homography([[0, 0], [1, 0], [1, 1], [0, 1]], KQ);
  // 화면 배율 SK(유리 너비 대비) 0.84: 가운데 열이 운전대 사이 보이는 자리 가운데 쪽에 오게, 오른쪽 칸은 림에 가림(12-10 사용자). 2:1 유지(유리 실측 너비 581 · 높이 295)
  const SK = +(new URLSearchParams(location.search).get('sk') || .84), U0 = .008, U1 = U0 + SK, DV = SK * 581 / 295 / 2, V0 = 0, V1 = V0 + DV * CL_HE / 400;   // 아래로 늘린 화면(CL_HE)은 에어백·스포크 뒤까지   // 위는 유리 위 변에 붙임(가운데 판이 위까지), 남는 아래는 허브 쪽
  const kq = [[U0, V0], [U1, V0], [U1, V1], [U0, V1]].map(([u, v]) => apply(KU, u, v));
  Q.cluster = kq;
  for (const n of ['cluster', 'center']) {
    const b = L[n], box = { left: b.x + 'px', top: b.y + 'px', width: b.w + 'px', height: b.h + 'px' };
    for (const el of [$(`[data-back="${n}"]`), $(`[data-glare="${n}"]`), $(`[data-sheen="${n}"]`)]) Object.assign(el.style, box);
  }
  fit();
}
// 좁은 화면: 두 화면이 있는 대시보드 쪽만 잘라 크게(목업 픽셀 x 200~2150, y 0~1250)
const CROP_M = { x: 200, y: 0, w: 1950, h: 1250 };
// 가까이 보기(데스크톱): 두 화면이 있는 대시보드 쪽으로 다가감. 무대 비율(2944:1648) 그대로 자름
const CROP_Z = { x: 360, y: 430, w: 1760, h: 1760 * 1648 / 2944 };
let zoomed = false;
function fit() {
  const sw = view.clientWidth, c = sw < 760 ? CROP_M : zoomed ? CROP_Z : { x: 0, y: 0, w: 2944, h: 1648 }, k = sw / c.w;
  world.style.transform = `translate(${(-c.x * k).toFixed(2)}px,${(-c.y * k).toFixed(2)}px) scale(${k})`;
  sizeScreens(k);
}
new ResizeObserver(fit).observe(stage);
if (zoomBtn) zoomBtn.addEventListener('click', () => {
  zoomed = !zoomed; zoomBtn.setAttribute('aria-pressed', String(zoomed)); zoomBtn.textContent = zoomed ? '전체 보기' : '가까이 보기';
  if (!reduce) { world.classList.add('is-moving'); setTimeout(() => world.classList.remove('is-moving'), 950); }
  fit();
});

/* ---------- 두 화면 준비 ---------- */
const ready = (ifr, test) => new Promise(res => {
  const poll = () => { try { if (test(ifr.contentWindow)) return res(ifr.contentWindow); } catch (e) {} setTimeout(poll, 80); };
  poll();
});
let CE, CL, F;

/* ---------- 장면 ---------- */
// 시각 t는 센터 시간표(FORK) 초. 출발 전 −7.6 → 출발 0 → 갈림길 11.6 → 신호 18.6~24 → 우회전 34.6~36.2 → 104동 앞 40.4 → 정차 44.6 → 복귀 47.8
const SCENES = [
  { id: 'depart', from: -99, to: 0.4 },
  { id: 'hwy', from: 0.4, to: 10.9 },
  { id: 'ramp', from: 10.9, to: 17.4 },
  { id: 'signal', from: 17.4, to: 25.0 },
  { id: 'city', from: 25.0, to: 35.3, xf: .45 },
  { id: 'arrive', from: 35.3, to: 99, xf: .45 },
];
const XF = .9;                     // 장면 사이 겹침(초)
const CHIP_T = [-7.6, 4.2, 17.8, 31.6, 38.6];
const HOLD_D = -5.4, HOLD_SIGNAL = 21.2;   // 기다리는 곳: 기어 D 직전, 신호 대기
const CAPS = [   // [시작 시각, 글] · 자막 시각은 센터 화면 시계에서 그대로 읽음
  [-99, '첫 정차는 104동 앞이고 상자는 13개예요'],
  [-4.4, 'D로 바꾸면 지도 칸이 넓어지고 차가 길을 따라가요'],
  [0.6, '갈림길까지 남은 거리가 두 화면에서 같이 줄어들어요'],
  [6.2, '갈림길에서는 4차로로 나가라고 미리 알려요'],
  [12.0, '갈림길을 지나면 다음 안내가 길주로 우회전으로 바뀌어요'],
  [18.7, '신호에 멈추면 지도가 물러나 104동까지 남은 길을 보여 줘요'],
  [24.4, '출발하면 길주로 우회전까지 남은 거리가 다시 줄어들어요'],
  [33.4, '길주로로 우회전해요'],
  [36.6, '104동 앞에 가까워지면 세울 곳을 미리 알려요'],
  [40.6, '세우면 센터는 걸어갈 공동현관과 상자 수로 바뀌어요'],
];
const TEND = 44.7;   // 104동 앞 정차 화면까지(그 뒤 센터는 9:52 다음 단지라 여기서 끝냄)

/* 이동 거리 s(t), 속도 v(t): 센터 시간표에서 그대로 */
const sAt = t => F.at(t).s;
const vAt = t => (sAt(t + .05) - sAt(t - .05)) / .1;
const r10 = d => String(Math.max(0, Math.round(d / 10) * 10));

function clusterState(t) {
  const s = sAt(t), v = vAt(t), ST = CL.CL.ST;
  if (t < 0) {   // 출발 전·빨리 감기: 센터 머리줄과 같은 남은 거리(센터 FORK.remain)
    const km = F.remain ? F.remain(t) : 4800, far = km >= 1000;
    const st = { ...ST.idle, g: t < HOLD_D + .3 ? 'P' : 'D', n: far ? (km / 1000).toFixed(1) : r10(km), u: far ? 'km' : 'm' };
    return ['idle', st];
  }
  if (s < 0) {
    const d = -s; return ['fork', { ...ST.fork, n: r10(d), ev: [[Math.min(d, 640)]], spd: Math.round(82 * clamp(v / 55, 0, 1.2)) }, { roll: 640 - d }];
  }
  if (s < 755) {   // 센터 fork.js와 같은 전환점: 우회전 카드 → 104동 카드 중심이 s = CT − 4 = 755
    const d = 759 - s, brake = t > 14 && t < 18.7;
    const spd = Math.round(50 * clamp(v / 55, 0, 1.2));
    return ['drive', { ...ST.drive, n: r10(d), ev: [[Math.max(d, 8)]], spd, brake, lim: 50 }, { roll: 759 - d }];
  }
  if (t < F.tP) {
    const d = 823 - s; return ['near', { ...ST.near, n: r10(Math.max(d, 0)), ev: [[Math.max(d, 8)]], spd: Math.round(18 * clamp(v / 18, 0, 1.4)), brake: v < 14 }];
  }
  return ['park', { ...ST.park }];
}

/* ---------- 창밖 영상 ---------- */
let curScene = null;
function sceneWeights(t) {
  const w = {};
  for (const sc of SCENES) {
    const xf = sc.xf || XF, xp = SCENES[SCENES.indexOf(sc) - 1]?.xf || XF;
    const a = ss((t - sc.from + xp / 2) / xp), b = 1 - ss((t - sc.to + xf / 2) / xf);
    w[sc.id] = Math.min(a, b);
  }
  return w;
}
function updateSky(t, playing) {
  // 회전·흔들림·흐림은 영상에 이미 구워져 있음 → 재생 위치만 시나리오 시각에 묶음
  const target = Math.max(0, t - SKY0);
  if (playing) {
    if (skyV.paused) { skyV.currentTime = target; skyV.play().catch(() => {}); }
    else if (Math.abs(skyV.currentTime - target) > .2) skyV.currentTime = target;   // 늦거나 앞서면 바로잡음
  } else {
    if (!skyV.paused) skyV.pause();
    if (Math.abs(skyV.currentTime - target) > .05 && !skyV.seeking) skyV.currentTime = target;
  }
}

/* ---------- 시계 ---------- */
let capNow = null, capTimer = 0;
// 줄바꿈: 숫자+단위, 짧은 꾸밈+이름은 붙여서 한 줄에(줄 중간 끊김 방지)
const nb = s => s.replace(/(\d) (m|km)\b/g, '$1\u00a0$2').replace(/(두|첫|다음) (화면|정차|안내)/g, '$1\u00a0$2').replace(/(\d+동) (앞)/g, '$1\u00a0$2').replace(/(길주로|104동)(까지|로) /g, '$1$2\u00a0').replace(/남긴 기록/g, '남긴\u00a0기록').replace(/온 요청 (\d)/g, '온\u00a0요청\u00a0$1').replace(/한 줄씩/g, '한\u00a0줄씩');
function centerClock() {   // 센터 윗줄 중 지금 보이는 줄의 시계
  const bars = [...CE.document.querySelectorAll('.bar')];
  const vis = bars.find(b => +getComputedStyle(b.closest('.drive,.park') || b).opacity > .5) || bars[0];
  const m = vis && vis.textContent.match(/(\d{1,2}:\d{2})\s*$/); return m ? m[1] : '';
}
let t = -7.6, playing = false, holding = null, started = false, last = 0, lastCl = -1, lastClAt = 0, lastCe = null;
function render() {
  // 시각이 바뀔 때만 다시 그림. 클러스터(WebGL)는 초당 20번까지
  if (t !== lastCe) { CE.__go(Math.min(Math.max(t, -F.TI), F.T_ALL)); lastCe = t; }
  const now = performance.now();
  if (t !== lastCl && (now - lastClAt > 48 || Math.abs(t - lastCl) > .5)) { const [k, s, o] = clusterState(t); CL.CL.show(k, s, o); lastCl = t; lastClAt = now; }
  updateSky(t, playing && !holding);
  // 자막
  let c = CAPS[0]; for (const x of CAPS) if (t >= x[0]) c = x;
  if (aiOn) c = AI_CAP[aiOn];
  if (c !== capNow) {
    capNow = c; capEl.classList.remove('on'); clearTimeout(capTimer);
    capTimer = setTimeout(() => { capText.textContent = nb(c[1]); capEl.classList.add('on'); }, capText.textContent ? 200 : 0);
  }
  const clock = centerClock(); if (clock && capTime.textContent !== clock) capTime.textContent = clock;
  // 장면 칩
  let ci = 0; CHIP_T.forEach((ct, i) => { if (t >= ct - .01) ci = i; });
  chips.forEach((b, i) => b.setAttribute('aria-current', i === ci ? 'step' : 'false'));
  track.style.width = (clamp((t + 7.6) / (TEND + 7.6)) * 100).toFixed(2) + '%';
}
function loop(now) {
  const dt = Math.min(.1, (now - last) / 1000 || 0); last = now;
  if (playing && !holding) {
    const next = t + dt;
    if (!passed.d && t < HOLD_D && next >= HOLD_D) { t = HOLD_D; hold('d'); }
    else if (!passed.sig && t < HOLD_SIGNAL && next >= HOLD_SIGNAL) { t = HOLD_SIGNAL; hold('sig'); }
    else t = next;
    if (t >= TEND) { t = TEND; setPlaying(false); showEnd(); }
  }
  render();
  requestAnimationFrame(loop);
}
const passed = { d: false, sig: false };
function hold(which) {
  holding = which; goBtn.hidden = false;
  if (which === 'd') setAI('ai1');
  goBtn.textContent = which === 'd' ? 'D로 출발' : '신호 바뀜 · 출발';
  goBtn.focus({ preventScroll: true });
}
goBtn.addEventListener('click', () => {
  if (holding === 'end') { jump(-7.6); setPlaying(true); return; }
  passed[holding] = true; holding = null; goBtn.hidden = true; setAI(null);
});
// AI 센터 화면(r45): 출발 전 D 대기 동안 C1, 104동 앞에 서면 C2
const AI_CAP = { ai1: [-1, 'AI가 처음 가는 단지에 기사들이 남긴 기록을 모아 세울 곳부터 알려 줘요'], ai2: [-1, 'AI가 운전하는 동안 온 요청 2건을 한 줄씩 줄여 보여 줘요'] };
let aiOn = null;
function setAI(which) {
  aiOn = which; ifA1.classList.toggle('on', which === 'ai1'); ifA2.classList.toggle('on', which === 'ai2');
  capNow = null;
}
function showEnd() { goBtn.hidden = false; holding = 'end'; goBtn.textContent = '처음부터 다시'; setAI('ai2'); }
function setPlaying(p) {
  playing = p; playBtn.setAttribute('aria-pressed', String(!p)); playBtn.setAttribute('aria-label', p ? '일시정지' : '재생');
  playBtn.classList.toggle('is-paused', !p);
}
playBtn.addEventListener('click', () => {
  if (!started) return start();
  if (t >= TEND) { jump(-7.6); setPlaying(true); return; }
  setPlaying(!playing);
});
function jump(to) {
  t = to; holding = null; goBtn.hidden = true; setAI(null);
  passed.d = to > HOLD_D; passed.sig = to > HOLD_SIGNAL;
  try { skyV.currentTime = Math.max(0, to - SKY0); } catch (e) {}
  lastCl = -99; lastCe = null;
}
chips.forEach((b, i) => b.addEventListener('click', () => { if (!started) start(); jump(CHIP_T[i]); setPlaying(true); }));
function start() {
  started = true; gate.classList.add('off'); stage.classList.remove('is-idle'); setPlaying(true);
}
startBtn.addEventListener('click', start);
// 키보드: 스페이스 재생·멈춤, ←/→ 장면 이동, 엔터 대기 중 출발
document.addEventListener('keydown', e => {
  const rb = stage.getBoundingClientRect(); if (rb.bottom < 0 || rb.top > innerHeight) return;
  if (e.target.closest && e.target.closest('input,textarea,select')) return;
  if (!started && (e.key === 'Enter' || e.key === ' ') && document.activeElement === startBtn) return;
  if (e.key === ' ' && !(e.target.closest && e.target.closest('button'))) { e.preventDefault(); playBtn.click(); }
  else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    let ci = 0; CHIP_T.forEach((ct, i) => { if (t >= ct - .01) ci = i; });
    const ni = Math.max(0, Math.min(CHIP_T.length - 1, ci + (e.key === 'ArrowRight' ? 1 : -1)));
    if (ni !== ci || e.key === 'ArrowLeft') { e.preventDefault(); chips[ni].click(); }
  } else if (e.key === 'Enter' && holding && !goBtn.hidden && document.activeElement !== goBtn) { e.preventDefault(); goBtn.click(); }
});
document.addEventListener('visibilitychange', () => { if (document.hidden && playing) setPlaying(false); });
// 쇼잉 페이지에 끼웠을 때: 화면 밖으로 나가면 멈춤
if ('IntersectionObserver' in window) new IntersectionObserver(es => { es.forEach(e => { if (!e.isIntersecting && playing) setPlaying(false); }); }).observe(stage);

/* ---------- 시작 ---------- */
  await layout();
  [CE, CL] = await Promise.all([ready(ifCe, w => w.__ready && w.FORK), ready(ifCl, w => w.ready && w.CL), ready(ifA1, w => w.__ready), ready(ifA2, w => w.__ready)]);
  F = CE.FORK;
  ifCe.classList.add('on'); ifCl.classList.add('on');
  render(); requestAnimationFrame(n => { last = n; loop(n); });
  skyV.currentTime = 0;
  startBtn.disabled = false; startLabel.textContent = '체험하기';
  // 프레임 렌더(발표 영상용): 시각 t의 장면을 정확히 그림. 창밖 영상 위치 = 장면이 보이기 시작한 뒤 재생 빠르기를 적분한 값
  function clipTime(id, tt, off = 0) {
    const sc = SCENES.find(x => x.id === id), t0 = Math.max(sc.from - XF, -7.6), moving = id === 'hwy' || id === 'ramp' || id === 'city';
    if (!moving) return Math.max(0, tt - t0 + off);
    let acc = 0; for (let u = t0; u < tt; u += .04) { const r = vAt(u) / 55; acc += (r >= .07 ? Math.min(r, 1.6) : 0) * .04; }
    return acc;
  }
  async function frame(tt, ai = null, off = 0) {
    playing = false; holding = null; goBtn.hidden = true; t = tt; passed.d = passed.sig = true;
    setAI(ai); lastCe = null; lastCl = -99; lastClAt = 0;
    skyV.pause(); const ct = Math.max(0, tt - SKY0), waits = [];
    if (Math.abs(skyV.currentTime - ct) > .005) waits.push(new Promise(r => { skyV.addEventListener('seeked', r, { once: true }); setTimeout(r, 3000); skyV.currentTime = ct; }));
    await Promise.all(waits);
    render();
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  }
  window.__xp = { get t() { return t; }, jump, setPlaying, start, go: () => goBtn.click(), frame };
}
