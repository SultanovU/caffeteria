import * as T from 'three';
import {CONFIG,range} from './config.js';
import {steamVertex,steamFragment} from './shaders.js';
const seed=i=>((Math.sin(i*127.1+311.7)*43758.5453)%1+1)%1;
export function bounce(t,height,ground){const hit=Math.sqrt(2*(height-ground)/9.8);if(t<0)return height;if(t<hit)return height-4.9*t*t;const q=t-hit;return ground+Math.abs(Math.sin(q*15))*.10*Math.exp(-q*7)}
export function createParticles(scene,cup){
 const dummy=new T.Object3D();
 const splash=new T.InstancedMesh(new T.SphereGeometry(.011,6,4),new T.MeshStandardMaterial({color:'#b07843',roughness:.28}),CONFIG.splashCount);splash.instanceMatrix.setUsage(T.DynamicDrawUsage);splash.frustumCulled=false;scene.add(splash);
 const powder=new T.InstancedMesh(new T.IcosahedronGeometry(.007,0),new T.MeshStandardMaterial({color:'#8b4922',roughness:1}),CONFIG.powderCount);powder.instanceMatrix.setUsage(T.DynamicDrawUsage);powder.frustumCulled=false;cup.add(powder);
 const beans=[];const beanMaterial=new T.MeshPhysicalMaterial({color:'#30160d',roughness:.48,clearcoat:.2});
 for(let i=0;i<CONFIG.beanCount;i++){
  const bean=new T.Group();const g=new T.SphereGeometry(1,16,12);
  // Two lobes leave a curved seam rather than using a flat oval placeholder.
  for(const s of [-1,1]){const lobe=new T.Mesh(g,beanMaterial);lobe.scale.set(.026,.026,.052);lobe.position.x=s*.022;bean.add(lobe)}cup.add(bean);beans.push(bean);
 }
 const pos=new Float32Array(CONFIG.steamCount*3),seeds=new Float32Array(CONFIG.steamCount);
 for(let i=0;i<CONFIG.steamCount;i++){pos[i*3]=(seed(i)-.5)*.36;pos[i*3+2]=(seed(i+71)-.5)*.36;seeds[i]=i/CONFIG.steamCount}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('aSeed',new T.BufferAttribute(seeds,1));
 const sm=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uTime:{value:0},uOpacity:{value:0},uDpr:{value:1}},vertexShader:steamVertex,fragmentShader:steamFragment});
 const steam=new T.Points(g,sm);steam.frustumCulled=false;steam.layers.enable(1);cup.add(steam);
 let quality=1;
 return {steam,setQuality(q){quality=q;g.setDrawRange(0,Math.floor(CONFIG.steamCount*q))},update(p,time,liquid,recipe,dpr){
  const pouring=(p>.105&&p<.345)||(p>.36&&p<.595);splash.visible=pouring;splash.count=Math.floor(CONFIG.splashCount*quality);
  for(let i=0;i<splash.count;i++){const a=seed(i+4)*Math.PI*2,t=(time*2+seed(i))%.55,v=.30+seed(i+19)*.2;dummy.position.set(liquid.impact.x+Math.cos(a)*v*t,liquid.impact.y+.7*t-2.8*t*t,liquid.impact.z+Math.sin(a)*v*t);dummy.scale.setScalar(Math.max(0,1-t/.55));dummy.updateMatrix();splash.setMatrixAt(i,dummy.matrix)}splash.instanceMatrix.needsUpdate=true;
  powder.visible=p>=.75;powder.count=Math.floor(CONFIG.powderCount*quality);
  for(let i=0;i<powder.count;i++){const t=(p-.75)*15-seed(i)*.36,a=seed(i+9)*Math.PI*2,r=.17+seed(i+3)*.40;dummy.position.set(Math.cos(a)*r,bounce(t,2.4,liquid.level+CONFIG.foamThickness+.008),Math.sin(a)*r);dummy.scale.setScalar(t<0?0:1);dummy.rotation.set(i,t*3,i*.4);dummy.updateMatrix();powder.setMatrixAt(i,dummy.matrix)}powder.instanceMatrix.needsUpdate=true;
  beans.forEach((bean,i)=>{const t=(p-.78)*17-i*.043,a=i*2.399;bean.visible=t>=0&&p<.94;const sink=range(p,.86,.94)*.25;bean.position.set(Math.cos(a)*.42,bounce(t,2.6,liquid.level+CONFIG.foamThickness+.04)-sink,Math.sin(a)*.42);const rot=Math.min(Math.max(t,0),.82);bean.rotation.set(rot*5+i,rot*2,i*.8)});
  steam.position.y=liquid.level+CONFIG.foamThickness;sm.uniforms.uTime.value=time;sm.uniforms.uOpacity.value=recipe.finish*.28;sm.uniforms.uDpr.value=dpr;
 }};
}
