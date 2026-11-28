import * as T from 'three';
import {CONFIG} from './config.js';
export function createCamera(){
 const camera=new T.PerspectiveCamera(35,1,.08,40);
 const path=new T.CatmullRomCurve3([[.5,3.1,6.5],[.2,3.8,5.6],[-.15,4.6,4.6],[.3,6.4,1.2],[.8,6.0,1.7],[1.2,3.6,6.4]].map(v=>new T.Vector3(...v)));
 const targets=new T.CatmullRomCurve3([[0,.5,0],[0,.55,0],[0,.6,0],[0,.7,0],[0,.7,0],[0,.7,0]].map(v=>new T.Vector3(...v)));
 let damped=0,initialized=false;const pointer=new T.Vector2(),smoothed=new T.Vector2();
 function move(event){if(event.pointerType==='mouse')pointer.set(event.clientX/innerWidth*2-1,event.clientY/innerHeight*2-1)}addEventListener('pointermove',move,{passive:true});
 return {camera,update(progress,dt,aspect,reduced){
  damped=reduced||!initialized?progress:T.MathUtils.lerp(damped,progress,1-Math.pow(1-CONFIG.cameraDamping,dt*60));initialized=true;if(Math.abs(damped-progress)<.0001)damped=progress;
  const pos=path.getPoint(damped),target=targets.getPoint(damped);smoothed.lerp(pointer,.05);
  const mobile=aspect<.85,scale=mobile?Math.max(1.32,.78/aspect):.94;
  pos.multiplyScalar(scale);pos.x+=smoothed.x*CONFIG.parallax;pos.z+=smoothed.y*CONFIG.parallax;
  camera.position.copy(pos);camera.lookAt(target);return damped;
 },resize(w,h){camera.aspect=w/h;camera.setViewOffset(w,h,w/h<.85?0:-w*.20,0,w,h);camera.updateProjectionMatrix()},dispose(){removeEventListener('pointermove',move)}};
}
