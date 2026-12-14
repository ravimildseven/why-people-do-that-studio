// Solves a 9:16 two-shot: camera aim + Aaji/Dev spots so the jars stay clear between them, faces left of x 930,
// feet above y 1470. Run from the repo root: node episodes/p05-reused-oil/kitchen-test/solve-two-shot.mjs
import * as THREE from 'three';
const W=1080,H=1920;
const mk=(pos,tg,fov)=>{const k=new THREE.PerspectiveCamera(fov,W/H,0.1,400);k.position.set(...pos);k.lookAt(new THREE.Vector3(...tg));k.updateMatrixWorld();k.updateProjectionMatrix();return k;};
const P=(k,p)=>{const v=new THREE.Vector3(...p).project(k);return [(v.x+1)/2*W,(1-v.y)/2*H];};
const fig=(k,x,z)=>{const f=P(k,[x,0,z]),h=P(k,[x,1.9,z]);const px=f[1]-h[1];return {l:f[0]-px*0.21,r:f[0]+px*0.21,feet:f[1],px};};
let best=null;
for(let tx=-0.4;tx<=0.3;tx+=0.05)for(let cx=1.6;cx<=3.2;cx+=0.4){
 const k=mk([cx,3.1,6.6],[tx,0.98,-0.5],40);
 const jl=P(k,[-0.43-0.125,1.32,-1.0])[0], jr=P(k,[-0.11+0.125,1.32,-1.0])[0];
 for(let ax=-1.2;ax<=-0.4;ax+=0.05)for(let az=-0.3;az<=0.8;az+=0.1)for(let dx=0.2;dx<=1.2;dx+=0.05)for(let dz=-0.3;dz<=0.8;dz+=0.1){
  if(dx>0.75&&dz<-0.1)continue; // basket
  const a=fig(k,ax,az),d=fig(k,dx,dz);
  if(a.l<20||a.r>jl-15||d.l<jr+15||d.r>915||a.feet>1470||d.feet>1470)continue;
  const s=Math.min(a.px,d.px)-Math.abs(a.px-d.px)*0.5;
  if(!best||s>best.s)best={s,cam:[[cx,3.1,6.6],[+tx.toFixed(2),0.98,-0.5]],A:[+ax.toFixed(2),+az.toFixed(2)],D:[+dx.toFixed(2),+dz.toFixed(2)],a:Math.round(a.px),d:Math.round(d.px),j:[Math.round(jl),Math.round(jr)],ar:Math.round(a.r),dl:Math.round(d.l),dr:Math.round(d.r)};
 }}
console.log(JSON.stringify(best));
