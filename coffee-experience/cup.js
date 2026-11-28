import * as T from 'three';
import { CONFIG } from './config.js';
// Shared inner profile makes the liquid and the ceramic cavity agree exactly.
export const INNER=[[.0,.22],[.40,.22],[.49,.29],[.57,.43],[.66,.66],[.735,.90],[.77,1.09]];
export function radiusAt(y){for(let i=1;i<INNER.length;i++){if(y<=INNER[i][1]){const [r0,y0]=INNER[i-1],[r1,y1]=INNER[i];return r0+(r1-r0)*Math.max(0,(y-y0)/(y1-y0||1))}}return .77}
function lathe(points,material,segments=96){
 const geometry=new T.LatheGeometry(points.map(([r,y])=>new T.Vector2(r,y)),segments);
 // Height-based UVs avoid stretched speckles on the sparsely sampled interior.
 const ys=points.map(p=>p[1]),min=Math.min(...ys),height=Math.max(...ys)-min||1;
 const uv=geometry.attributes.uv,pos=geometry.attributes.position;
 for(let i=0;i<uv.count;i++)uv.setY(i,(pos.getY(i)-min)/height);
 return new T.Mesh(geometry,material);
}
export function createCup(){
 const group=new T.Group();
 // Subtle seeded glaze relief: real material shading, no photograph overlay.
 const noise=new Uint8Array(128*128*4);let seed=73;
 for(let i=0;i<noise.length;i+=4){seed=(1664525*seed+1013904223)>>>0;const v=110+(seed>>>24)%36;noise[i]=noise[i+1]=noise[i+2]=v;noise[i+3]=255}
 const glaze=new T.DataTexture(noise,128,128,T.RGBAFormat);glaze.wrapS=glaze.wrapT=T.RepeatWrapping;glaze.repeat.set(5,3);glaze.needsUpdate=true;
 glaze.magFilter=T.LinearFilter;glaze.minFilter=T.LinearFilter;
 const ceramic=new T.MeshPhysicalMaterial({color:CONFIG.colors.ceramic,roughness:.32,clearcoat:.65,clearcoatRoughness:.19,bumpMap:glaze,bumpScale:.0012,envMapIntensity:.65,sheen:.08,sheenColor:new T.Color('#f3e5d0'),side:T.DoubleSide});
 const speckles=document.createElement('canvas');speckles.width=speckles.height=1024;const brush=speckles.getContext('2d');brush.fillStyle='#fff9ed';brush.fillRect(0,0,1024,1024);
 const random=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
 for(let i=0;i<2200;i++){brush.fillStyle=`rgba(96,67,41,${.12+random()*.25})`;brush.beginPath();brush.arc(random()*1024,random()*1024,.25+random()*1.1,0,Math.PI*2);brush.fill()}
 const speckleMap=new T.CanvasTexture(speckles);speckleMap.colorSpace=T.SRGBColorSpace;ceramic.map=speckleMap;
 ceramic.addEventListener('dispose',()=>{glaze.dispose();speckleMap.dispose()});
 const outer=[[0,.08],[.39,.08],[.45,.10],[.50,.17],[.58,.31],[.68,.55],[.78,.88],[.817,1.08],[.816,1.115],[.797,1.13],[.778,1.12],[.77,1.09]];
 // Smooth the exterior profile without changing the shared liquid cavity.
 const profile=new T.SplineCurve(outer.map(([r,y])=>new T.Vector2(r,y))).getPoints(160).map(v=>[Math.max(0,v.x),v.y]);
 const body=lathe([...profile,...INNER.slice(0,-1).reverse()],ceramic,128);body.castShadow=true;body.receiveShadow=true;group.add(body);
 // A ceramic foot physically joins the cup to the saucer instead of floating.
 const foot=lathe([[.29,.028],[.37,.028],[.40,.045],[.40,.086],[.32,.095],[.29,.028]],ceramic);foot.castShadow=true;foot.receiveShadow=true;group.add(foot);
 const curve=new T.CatmullRomCurve3([[.76,.94,0],[1.06,1.00,0],[1.26,.80,0],[1.21,.53,0],[.98,.37,0],[.65,.42,0]].map(p=>new T.Vector3(...p)));
 const handle=new T.Mesh(new T.TubeGeometry(curve,64,.073,16,false),ceramic);handle.castShadow=true;group.add(handle);
 const saucer=lathe([[0,-.025],[.52,-.025],[.96,.0],[1.32,.06],[1.37,.105],[1.35,.14],[1.24,.12],[.79,.035],[.47,.028],[0,.028]],ceramic);saucer.castShadow=true;saucer.receiveShadow=true;
 // Real contact-shadow footprint (shader), reinforced by the key-light shadow.
 const contact=new T.Mesh(new T.PlaneGeometry(3.4,3.4),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{opacity:{value:.38}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 vUv;uniform float opacity;void main(){float r=length((vUv-.5)*2.);gl_FragColor=vec4(.04,.02,.01,(1.-smoothstep(.1,.9,r))*opacity);}' }));contact.rotation.x=-Math.PI/2;contact.position.y=-.041;
 const pitcher=new T.Group();
 const metal=new T.MeshPhysicalMaterial({color:0xb6b0a5,metalness:.9,roughness:.23,clearcoat:.3,side:T.DoubleSide});
 const pitcherBody=lathe([[0,-.38],[.24,-.38],[.29,-.29],[.26,.26],[.245,.30],[.225,.30],[.24,-.28],[0,-.34]],metal,64);pitcher.add(pitcherBody);
 const spoutShape=new T.Shape();spoutShape.moveTo(.17,.12);spoutShape.lineTo(.44,.29);spoutShape.lineTo(.23,.31);spoutShape.closePath();
 const spout=new T.Mesh(new T.ExtrudeGeometry(spoutShape,{depth:.13,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.018,bevelThickness:.012}),metal);spout.position.z=-.065;pitcher.add(spout);
 const pHandle=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[-.24,.22,0],[-.45,.18,0],[-.44,-.18,0],[-.25,-.23,0]].map(p=>new T.Vector3(...p))),24,.027,8,false),metal);pitcher.add(pHandle);
 const tip=new T.Object3D();tip.position.set(.43,.28,0);pitcher.add(tip);pitcher.traverse(o=>{if(o.isMesh)o.castShadow=true});
 return {group,saucer,contact,pitcher,tip,update(p,finish){group.position.y=0;group.rotation.y=-.12+p*.28;}};
}
