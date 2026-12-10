/* r26 갈림길: 지도가 주인, 앞길은 오른쪽에 좁게 */
window.T1F = function (kind) {
  const solo = kind === 'b';
  function turn(el) { el.insertAdjacentHTML('beforeend', `<div class="turn" style="padding:22px 30px 26px;z-index:6"><div class="row" style="gap:16px">${OS.I('오른쪽 비스듬히', 80)}<div class="d">300<small>m</small></div></div>
      <div class="to" style="color:var(--on);font-size:24px;margin-top:10px">4차로로 나가요</div></div>`); }
  function map(el, w, h, fx) {
    const IH = Math.round(h * 1.9), IW = Math.round(w * 2.0), dx = (IW - w) / 2, cxi = w * fx + dx, S = CMap.EX - 300;
    el.insertAdjacentHTML('beforeend', `<div class="fill" style="overflow:hidden"><div class="ci" style="position:absolute;left:${-dx}px;top:${h - IH + 60}px;width:${IW}px;height:${IH}px;transform-origin:${cxi}px ${IH * .86}px;transform:perspective(1100px) rotateX(38deg)"></div></div>
      <div class="fill" style="background:linear-gradient(#0A0B0C,rgba(10,11,12,0) 16%);pointer-events:none"></div>`);
    const box = el.querySelector('.ci'), lane = CMap.lanePlan([[CMap.EX - 70, DR.L4], [CMap.EX - 5, DR.DEC], [CMap.EX + 70, 0]]);
    const r = CMap.render(box, { theme: 'night', W: IW, H: IH, mode: 'top', s: S, z: 1.75, cx: cxi, cy: IH * .86, autoLabels: false, lanes: true, bend: { at: CMap.EX - 20, len: 300, off: 90, mul: 2, ids: new Set([47703157, 1206165482, 47703159]) }, ribbon: { from: S, to: CMap.EX + 420, off: lane, px: 10, eps: .8, halo: 4 } });
    const q = r.prj(r.segPt(CMap.EX + 130, 0)), dot = document.createElement('i'); dot.style.cssText = `position:absolute;left:${q[0]}px;top:${q[1]}px;width:1px;height:1px`; box.appendChild(dot);
    const db = dot.getBoundingClientRect(), eb = el.getBoundingClientRect(); el.insertAdjacentHTML('beforeend', OS.mapText(db.left - eb.left + 70, db.top - eb.top + 14, '중동IC'));
    const cx = w * fx + DR.L4 * 1.75 * .95, cy = h + 60 - IH * .14, tw = 62;
    el.insertAdjacentHTML('beforeend', `<img class="truck" src="img/truck.png" style="left:${cx - tw / 2}px;top:${cy - tw * 1.3}px;width:${tw}px;filter:drop-shadow(0 6px 6px rgba(0,0,0,.8))">`);
    turn(el);
  }
  OS.build({ mode: 'drive', gear: 'D', time: '8:58', mid: `다음 정차 104동 앞 · ${DR.S.k2.toStop} km · 9:02 도착`, split: solo ? 1 : kind === 'a2' ? .8 : .75,
    nav(el, w, h) { map(el, w, h, solo ? .46 : .56);
      if (solo) { const W = 376, H = 212; el.insertAdjacentHTML('beforeend', `<div class="win" style="position:absolute;right:20px;top:20px;width:${W}px;height:${H}px;border-radius:22px;overflow:hidden;background:#0C0E0F;box-shadow:0 10px 24px rgba(0,0,0,.5)"></div>`); AHEAD(el.querySelector('.win'), W, H, { F: 270, hy: -8, Hc: 9.5, b: 11.5, cx: W * .36, yTop: 14, yIn: 64, sign: [148, 44, 20, W - 92] }); } },
    work(el, w, h) { AHEAD(el, w, h, { F: 430, hy: 44, Hc: 12, b: 11, cx: w * (kind === 'a2' ? .37 : .4), yTop: 108, yIn: 176, sign: [32, 52, 24] }); } });
};
