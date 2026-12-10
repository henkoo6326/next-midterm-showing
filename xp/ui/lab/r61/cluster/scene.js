import * as T from 'three';
import {road as roadSvg} from './road.js';
const Y=0xffd400,R=0xe5322d,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
const LW=1.8; // 길 절반 폭
/* 남은 거리(m) → 화면 속 거리. 가까운 곳은 넓게, 먼 곳은 좁게 */
export {zd} from "./road.js";import {zd} from "./road.js";
/* 상태마다 카메라 */
export const CAM={
 drive:{p:[0,8.6,11.6],t:[0,0,-6.2],f:37},fork:{p:[0,8.6,11.6],t:[0,0,-6.2],f:37},near:{p:[0,8.6,11.6],t:[0,0,-4.4],f:34},
 block:{p:[0,8.6,11.6],t:[0,0,-5.2],f:36},
 idle:{p:[0,8.6,11.6],t:[0,0,-6.2],f:37},park:{p:[0,8.6,11.6],t:[0,0,-4.4],f:34}};
export function make(cv,dpr=2){
 const r=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:true});r.setPixelRatio(dpr);r.setSize(800,(window.__HE||400),false);
 
 const sc=new T.Scene();sc.background=null;r.setClearColor(0,0);
 /* 트럭 이미지 : 만들 때 쓴 카메라 자리에 맞춰 세운 판 */
 const ld=new T.TextureLoader(),tx=n=>new Promise(ok=>ld.load('img/'+n+'.png',t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;ok(t)}));
 const REF={rear:{p:[0,8.6,11.6],t:[0,1.0,.35],f:23,a:1},rear34:{p:[7.0,3.5,11],t:[-.1,1.2,.05],f:19,a:1.5}};
 const spr={};const TX={};
 const load=Promise.all(['rear','rear_brake','rear34'].map(async n=>{TX[n]=await tx(n)})).then(()=>{for(const v in REF){const R=REF[v],c=new T.PerspectiveCamera(R.f,R.a,.1,100);c.position.set(...R.p);c.lookAt(...R.t);c.updateMatrixWorld();const P=c.position.clone(),D=new T.Vector3(...R.t).sub(P).length(),h=2*D*Math.tan(R.f*Math.PI/360);const m=new T.Mesh(new T.PlaneGeometry(h*R.a,h),new T.MeshBasicMaterial({map:TX[v],transparent:true,depthWrite:false,depthTest:false,toneMapped:false}));m.position.set(...R.t);m.quaternion.copy(c.quaternion);m.renderOrder=20;m.visible=false;sc.add(m);spr[v]=m}});
 /* 바닥 : 길 안쪽만 먹색, 멀어질수록 검정 */
 const road=new T.Group();sc.add(road);
 const fade=(c,o=1,x={})=>{const m=new T.MeshBasicMaterial(Object.assign({color:c,transparent:true,opacity:o,toneMapped:false,depthWrite:false},x));return m};
 /* 바닥 그림자(바닥에 붙은 어두운 얼룩) */
 const sh=document.createElement('canvas');sh.width=256;sh.height=512;{const c=sh.getContext('2d');c.filter='blur(20px)';c.fillStyle='rgba(0,0,0,.95)';c.fillRect(62,62,132,388);c.filter='blur(9px)';c.fillRect(80,80,96,352)}
 const st=new T.CanvasTexture(sh);const shm=new T.Mesh(new T.PlaneGeometry(3.6,8.6),new T.MeshBasicMaterial({map:st,transparent:true,depthWrite:false,toneMapped:false}));shm.rotation.x=-Math.PI/2;shm.position.set(0,.012,.25);shm.renderOrder=3;sc.add(shm);
 /* 납작한 띠 만들기. 점마다 폭, 멀면 투명 */
 function ribbon(pts,w,col,op,y=.02,ord=2,fz=[-30,-76],fx=0){const n=pts.length,pos=[],cols=[],idx=[];const C=new T.Color(col);
  for(let i=0;i<n;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)];let dx=b[0]-a[0],dz=b[1]-a[1];
   /* 꺾인 곳은 두 방향의 가운데로 */
   let nx,nz,sc2=1;if(i>0&&i<n-1){const p=pts[i-1],q=pts[i],s=pts[i+1];let l1=Math.hypot(q[0]-p[0],q[1]-p[1])||1,l2=Math.hypot(s[0]-q[0],s[1]-q[1])||1;const n1=[-(q[1]-p[1])/l1,(q[0]-p[0])/l1],n2=[-(s[1]-q[1])/l2,(s[0]-q[0])/l2];nx=n1[0]+n2[0];nz=n1[1]+n2[1];const l=Math.hypot(nx,nz)||1;nx/=l;nz/=l;sc2=1/Math.max(.5,nx*n1[0]+nz*n1[1])}else{const l=Math.hypot(dx,dz)||1;nx=-dz/l;nz=dx/l}
   const ww=(typeof w==='function'?w(pts[i],i):w)/2*sc2;const [x,z]=pts[i];
   let o=VIS*op*(typeof fz==='function'?fz(x,z):1-cl((fz[0]-z)/(fz[0]-fz[1])));
   pos.push(x+nx*ww,y,z+nz*ww,x-nx*ww,y,z-nz*ww);for(let k=0;k<2;k++)cols.push(C.r,C.g,C.b,o);if(i<n-1){const v=i*2;idx.push(v,v+1,v+2,v+1,v+3,v+2)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(cols,4));g.setIndex(idx);
  const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,toneMapped:false,side:T.DoubleSide}));m.renderOrder=ord;road.add(m);return m}
 const seg=(a,b,n=24)=>Array.from({length:n+1},(_,i)=>[mix(a[0],b[0],i/n),mix(a[1],b[1],i/n)]);
 const path=(...p)=>{let o=[];for(let i=0;i<p.length-1;i++){const s=seg(p[i],p[i+1],Math.max(2,Math.ceil(Math.hypot(p[i+1][0]-p[i][0],p[i+1][1]-p[i][1])/1.5)));if(i)s.shift();o=o.concat(s)}return o};
 function poly(pts,col,op,y=.004){/* 바닥 면 : [x,z,불투명] 네 점들 */const pos=[],cols=[],idx=[],C=new T.Color(col);pts.forEach(([x,z,o],i)=>{pos.push(x,y,z);cols.push(C.r,C.g,C.b,op*o*VIS)});for(let i=0;i<pts.length-2;i+=2)idx.push(i,i+1,i+2,i+1,i+3,i+2);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(cols,4));g.setIndex(idx);const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,toneMapped:false,side:T.DoubleSide}));m.renderOrder=1;road.add(m)}
 const gtx=(()=>{const cv2=document.createElement('canvas');cv2.width=cv2.height=256;const x=cv2.getContext('2d'),gr=x.createRadialGradient(128,128,0,128,128,128);gr.addColorStop(0,'rgba(62,67,72,.95)');gr.addColorStop(.45,'rgba(40,44,48,.6)');gr.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gr;x.fillRect(0,0,256,256);return new T.CanvasTexture(cv2)})();
 let VIS=1;
 const cam=new T.PerspectiveCamera(30,2,.5,200);
 const pr=new T.Vector3();
 const proj=(x,y,z)=>{pr.set(x,y,z).project(cam);return [(pr.x+1)*400,(1-pr.y)*(window.__HE||400)/2]};
 function draw(k,s,o={}){
  road.traverse(m=>{m.geometry&&m.geometry.dispose();m.material&&m.material.dispose()});road.clear();
  const c=o.cam||CAM[k];cam.fov=o.fov||c.f;cam.position.set(...c.p);cam.lookAt(...c.t);/* r50 : 장면을 아래로 내리기(dy) · 옆으로(dx) *//* 목업 체험: 아래로 늘린 화면(__HE)은 같은 카메라에서 아래만 더 그림 */if(o.dy||o.dx||(window.__HE||400)!==400)cam.setViewOffset(800,400,-(o.dx||0),-(o.dy||0),800,(window.__HE||400));else cam.clearViewOffset();cam.updateProjectionMatrix();cam.updateMatrixWorld();
  const tn0=k==='drive'||k==='fork',q=!!s.still,ev=s.ev&&s.ev[0],d=ev?ev[0]:0,ze=ev?zd(d):-90,FZ=tn0?[ze+2,ze-5.5]:k==='near'?[-9,-19]:k==='block'?[-13,-24]:[-14,-26];
  VIS=o.vis===undefined?1:o.vis;
  const z0=9.5,tn=k==='drive',fk=k==='fork';
  const floor=(al)=>{const m=new T.Mesh(new T.PlaneGeometry(12,14),new T.MeshBasicMaterial({map:gtx,transparent:true,opacity:al,depthWrite:false,toneMapped:false}));m.rotation.x=-Math.PI/2;m.position.y=.002;m.renderOrder=0;road.add(m)};if(VIS<1)floor(1-VIS);
  const svg=roadSvg(k,s,o,proj);
  const on='rear';for(const v in spr){spr[v].visible=v===on;spr[v].material.opacity=o.op===undefined?1:o.op}
  if(spr.rear){const t=s.brake?TX.rear_brake:TX.rear;spr.rear.material.map=t}
  shm.material.opacity=o.op===undefined?1:o.op;
  r.render(sc,cam);
  return {svg,ev:ev?proj(0,0,ze):null,top:ev?proj(0,s.red?2.5:0,ze):null}
 }
 return {draw,proj,renderer:r,cam,load}}
