/* 12 내렸을 때 — 탭마다 손 사진 속 화면에서 실제 화면이 누르면 → 바뀌고 → 결과로 움직임 */
(()=>{
const J=window.HANDS,SEQ={
 today:[{s:'home',hold:1600,tap:[333,627]},{s:'newsite',t:'push',hold:2600}],
 card:[{s:'card',hold:1700,tap:[100,712]},{s:'door',t:'sheet',hold:2800}],
 scan:[{s:'scan',hold:2000},{s:'scanfound',t:'fade',hold:1500,tap:[195,783]},{flash:1}],
 check:[{s:'check',hold:1700,tap:[195,712]},{s:'check2',t:'fade',hold:2800}],
 site:[{s:'r61_zone',hold:1700,tap:[195,403]},{s:'r61_site',t:'push',hold:2800}],
 me:[{s:'r61_score',hold:1700,tap:[195,600]},{s:'r61_appeal',t:'push',hold:2800}],
 ai:[{v:'media/tabs/ai.mp4',tap:[294,83],at:850}]};
const W=390,H=848,root=document.getElementById('tabs');if(!root)return;
const stage=root.querySelector('.hstage'),tabs=[...root.querySelectorAll('[role=tab]')];
function solve(A,b){const n=b.length;for(let i=0;i<n;i++){let m=i;for(let r=i+1;r<n;r++)if(Math.abs(A[r][i])>Math.abs(A[m][i]))m=r;[A[i],A[m]]=[A[m],A[i]];[b[i],b[m]]=[b[m],b[i]];for(let r=i+1;r<n;r++){const f=A[r][i]/A[i][i];for(let c=i;c<n;c++)A[r][c]-=f*A[i][c];b[r]-=f*b[i]}}const x=Array(n);for(let i=n-1;i>=0;i--){let s=b[i];for(let c=i+1;c<n;c++)s-=A[i][c]*x[c];x[i]=s/A[i][i]}return x}
function m3d(q){const s=[[0,0],[W,0],[W,H],[0,H]],A=[],b=[];for(let i=0;i<4;i++){const[x,y]=s[i],[u,v]=q[i];A.push([x,y,1,0,0,0,-u*x,-u*y]);b.push(u);A.push([0,0,0,x,y,1,-v*x,-v*y]);b.push(v)}
 const h=solve(A,b);return `matrix3d(${h[0]},${h[3]},0,${h[6]},${h[1]},${h[4]},0,${h[7]},0,0,1,0,${h[2]},${h[5]},0,1)`}
let cur=null,timer=0,run=0;
const img=s=>`media/tabs/${s}.webp`;
function build(k){
 const p=J[k];stage.style.aspectRatio=`${p.w}/${p.h}`;stage.style.setProperty('--ar',p.w/p.h);const sc=stage.getBoundingClientRect().width/p.w;
 stage.innerHTML=`<img class="ph0" src="media/hands/${k}.jpg" alt="">
  <div class="sw" style="-webkit-mask-image:url(media/hands/${k}_m.png);mask-image:url(media/hands/${k}_m.png)"><div class="dk"></div></div>
  <img class="gl" src="media/hands/${k}_g.png" alt="">`;
 const dk=stage.querySelector('.dk');dk.style.transform=m3d(p.q.map(([x,y])=>[x*sc,y*sc]));return dk}
function tapAt(dk,[x,y]){const t=document.createElement('i');t.className='tp';t.style.left=x+'px';t.style.top=y+'px';dk.appendChild(t);
 t.animate([{transform:'translate(-50%,-50%) scale(.4)',opacity:0},{transform:'translate(-50%,-50%) scale(1)',opacity:1,offset:.35},{transform:'translate(-50%,-50%) scale(.82)',opacity:1,offset:.6},{transform:'translate(-50%,-50%) scale(1.25)',opacity:0}],{duration:700,easing:'ease-out'}).finished.then(()=>t.remove())}
const wait=ms=>new Promise(r=>{timer=setTimeout(r,ms)});
async function play(k){
 const my=++run;clearTimeout(timer);const dk=build(k),seq=SEQ[k];
 if(seq[0].v){dk.innerHTML=`<video src="${seq[0].v}" muted playsinline></video>`;const v=dk.querySelector('video');
  const go=()=>{if(my!==run)return;v.currentTime=0;v.play().catch(()=>{});setTimeout(()=>{if(my===run)tapAt(dk,seq[0].tap)},seq[0].at)};
  v.addEventListener('ended',()=>setTimeout(go,1600));go();return}
 const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
 while(my===run){
  dk.innerHTML='';let top=null;
  for(const f of seq){
   if(my!==run)return;
   if(f.flash){const fl=document.createElement('i');fl.className='fl';dk.appendChild(fl);fl.animate([{opacity:0},{opacity:.95,offset:.25},{opacity:0}],{duration:520,easing:'ease-out'});await wait(1400);continue}
   const el=document.createElement('img');el.src=img(f.s);el.alt='';dk.appendChild(el);
   if(top&&!RM){const t=f.t||'fade';
    const kf=t==='push'?[[{transform:'translateX(100%)'},{transform:'none'}],[{transform:'none'},{transform:'translateX(-28%)'}]]
     :t==='sheet'?[[{transform:'translateY(100%)'},{transform:'none'}],null]:[[{opacity:0},{opacity:1}],null];
    el.animate(kf[0],{duration:t==='fade'?380:440,easing:'cubic-bezier(.2,.8,.2,1)'});if(kf[1])top.animate(kf[1],{duration:440,easing:'cubic-bezier(.2,.8,.2,1)',fill:'forwards'});
    await wait(460);if(my!==run)return;top.remove()}
   top=el;await wait(f.hold||1500);if(my!==run)return;
   if(f.tap){const t=document.createElement('i');t.className='tp';t.style.left=f.tap[0]+'px';t.style.top=f.tap[1]+'px';dk.appendChild(t);
    t.animate([{transform:'translate(-50%,-50%) scale(.4)',opacity:0},{transform:'translate(-50%,-50%) scale(1)',opacity:1,offset:.35},{transform:'translate(-50%,-50%) scale(.82)',opacity:1,offset:.6},{transform:'translate(-50%,-50%) scale(1.25)',opacity:0}],{duration:700,easing:'ease-out'});
    await wait(520);t.remove()}
  }
  await wait(900);
 }
}
function pick(b){tabs.forEach(t=>t.setAttribute('aria-selected',t===b?'true':'false'));cur=b.dataset.k;
 root.querySelectorAll('.tcap').forEach(c=>c.hidden=c.dataset.k!==cur);play(cur)}
tabs.forEach(b=>b.addEventListener('click',()=>pick(b)));
root.querySelector('[role=tablist]').addEventListener('keydown',e=>{const i=tabs.indexOf(document.activeElement);if(i<0)return;
 if(e.key==='ArrowDown'||e.key==='ArrowRight'){e.preventDefault();tabs[(i+1)%tabs.length].focus();pick(tabs[(i+1)%tabs.length])}
 if(e.key==='ArrowUp'||e.key==='ArrowLeft'){e.preventDefault();tabs[(i-1+tabs.length)%tabs.length].focus();pick(tabs[(i-1+tabs.length)%tabs.length])}});
let seen=false;new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting&&!seen){seen=true;pick(tabs[0])}}),{threshold:.2}).observe(stage);
addEventListener('resize',()=>{if(cur)play(cur)});
})();
