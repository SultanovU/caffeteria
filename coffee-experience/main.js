import * as T from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {CONFIG,recipe,range,ease} from './config.js';
import {createCup} from './cup.js';
import {createLiquid} from './liquid.js';
import {createParticles} from './particles.js';
import {createCamera} from './camera.js';
import {createTimeline} from './timeline.js';
import {createPost} from './post.js';
import {createStudio} from './studio.js';
import './style.css';

const host=document.querySelector('#coffee-stage');
if(host)mount(host);
export function mount(host){
 const orderURL=host.dataset.orderUrl||'menu/index.html?v=10';
 host.className='ritual-stage';
 host.innerHTML='<a class="ritual-skip" href="#after-coffee">Пропустить приготовление ↓</a><div class="ritual-copy"><p class="ritual-kicker">COFFEETERIA · COFFEE RITUAL</p><h2 class="ritual-heading">Ваш кофе.</h2><p class="ritual-description">Маленький ритуал, которому хочется уделить время.</p></div><p class="ritual-fallback" role="status">На этом устройстве 3D недоступно.</p><div class="ritual-footer"><div><span class="ritual-step">01 / 06</span><p class="ritual-hint">Листайте, чтобы приготовить</p><div class="ritual-meter" aria-hidden="true"><span></span></div></div><a class="ritual-order">Заказать ↗</a></div>';
 host.querySelector('.ritual-order').href=orderURL;
 let after=host.nextElementSibling;if(!after){after=document.createElement('div');host.after(after)}after.id='after-coffee';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let renderer,timeline,post,raf=0,disposed=false,active=true;
 function fallback(error){console.warn('Coffee scene fallback:',error?.message||error);host.dataset.engine='fallback';host.querySelector('.ritual-order').style.opacity='1';host.querySelector('.ritual-order').style.pointerEvents='auto';host.querySelector('.ritual-order').tabIndex=0;timeline?.disable();if(renderer)renderer.domElement.hidden=true;cancelAnimationFrame(raf)}
 try{
  const canvas=document.createElement('canvas'),context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'high-performance'});if(!context)throw new Error('WebGL2 unavailable');
  renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true});renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=CONFIG.exposure;renderer.localClippingEnabled=true;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  canvas.setAttribute('role','img');canvas.setAttribute('aria-label','3D coffee preparation');host.prepend(canvas);
  const scene=new T.Scene(),rig=createCamera(),camera=rig.camera;
  // PMREM gives physically-based materials studio reflections. A small cubemap
  // supplies the same environment to the custom fluid shader.
  const room=new RoomEnvironment();const pmrem=new T.PMREMGenerator(renderer);const environment=pmrem.fromScene(room,.035);scene.environment=environment.texture;
  const cubeTarget=new T.WebGLCubeRenderTarget(128,{type:T.HalfFloatType});const cubeCamera=new T.CubeCamera(.1,100,cubeTarget);cubeCamera.update(renderer,room);room.dispose();pmrem.dispose();
  scene.environmentIntensity=.65;
  scene.add(new T.HemisphereLight(0xffeed5,0x53321d,.65));
  // Left window key and amber shelf bounce match the photographed cafe.
  const key=new T.DirectionalLight(0xffedcf,2.1);key.position.set(-3,4,2);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-2.8,right:2.8,top:2.8,bottom:-2.8,near:.1,far:20});key.shadow.normalBias=.012;key.shadow.bias=-.0001;key.shadow.radius=5;scene.add(key);
  const rim=new T.DirectionalLight(0xffc589,.8);rim.position.set(2,3,-3);scene.add(rim);
  createStudio(scene);
  const cup=createCup();scene.add(cup.group,cup.saucer,cup.contact,cup.pitcher);
  const ground=new T.Mesh(new T.PlaneGeometry(30,30),new T.ShadowMaterial({opacity:.24}));ground.rotation.x=-Math.PI/2;ground.position.y=-.043;ground.receiveShadow=true;scene.add(ground);
  const liquid=createLiquid(cup.group,scene,cubeTarget.texture),particles=createParticles(scene,cup.group);
  let mobile=host.clientWidth<760,dpr=Math.min(devicePixelRatio,mobile?CONFIG.mobileDpr:CONFIG.desktopDpr),quality=1;
  const weak=(navigator.hardwareConcurrency||4)<=4||mobile;
  // Weak devices retain native MSAA and skip the costly post-processing chain.
  if(!weak)post=createPost(renderer,scene,camera);
  function resize(){mobile=host.clientWidth<760;dpr=Math.min(dpr,mobile?CONFIG.mobileDpr:CONFIG.desktopDpr);const w=host.clientWidth,h=host.clientHeight;renderer.setPixelRatio(dpr);renderer.setSize(w,h,false);rig.resize(w,h);post?.resize(w,h,dpr)}
  resize();timeline=createTimeline(host,reduced);
  const ro=new ResizeObserver(resize);ro.observe(host);
  const intersection=new IntersectionObserver(([entry])=>{active=entry.isIntersecting},{rootMargin:'150px'});intersection.observe(host);
  const source=new T.Vector3();let last=performance.now(),fpsTime=0,fpsFrames=0,time=0;
  function frame(now){
   if(disposed)return;raf=requestAnimationFrame(frame);const elapsed=(now-last)/1000,dt=Math.min(.05,elapsed);last=now;
   if(!active||document.hidden){fpsFrames=0;fpsTime=0;return}
   if(!reduced.matches)time+=dt;const p=reduced.matches?1:timeline.state.p,r=recipe(p);if(reduced.matches)timeline.renderText();
   cup.update(p,r.finish);const milkArc=ease(range(p,.33,.39)),milkExit=ease(range(p,.58,.64));
   cup.pitcher.visible=p>.33&&p<.64;cup.pitcher.position.set(-1.1+milkArc*.22-milkExit*.65,2.20+(1-milkArc)*.5+milkExit*.55,.12);cup.pitcher.rotation.z=-.48*milkArc+.35*milkExit;cup.pitcher.rotation.y=.12;
   scene.updateMatrixWorld(true);
   if(p<.35)source.set(.10,3.1,0);else cup.tip.getWorldPosition(source);
   liquid.update(p,r,time,source);particles.update(p,time,liquid,r,dpr);rig.update(p,dt,camera.aspect,reduced.matches);
   if(post)post.render(time);else renderer.render(scene,camera);
   fpsFrames++;fpsTime+=elapsed;
   if(fpsTime>3){const fps=fpsFrames/fpsTime;host.dataset.fps=Math.round(fps);if(fps<CONFIG.lowFps&&quality===1){quality=.6;dpr=Math.max(CONFIG.minDpr,dpr*.75);particles.setQuality(quality);post?.setEnabled(false);resize();host.dataset.quality='adaptive'}fpsTime=0;fpsFrames=0}
  }
  host.dataset.engine='three-webgl2';host.dataset.quality=weak?'mobile':'full';raf=requestAnimationFrame(frame);
  const lost=e=>{e.preventDefault();fallback('WebGL context lost')};canvas.addEventListener('webglcontextlost',lost);
  function dispose(){if(disposed)return;disposed=true;cancelAnimationFrame(raf);timeline.dispose();ro.disconnect();intersection.disconnect();rig.dispose();post?.dispose();liquid.dispose();const geometries=new Set(),materials=new Set();scene.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)[].concat(o.material).forEach(m=>materials.add(m))});geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());environment.dispose();cubeTarget.dispose();renderer.dispose();canvas.removeEventListener('webglcontextlost',lost)}
  host.disposeCoffeeScene=dispose;
  addEventListener('pagehide',e=>{if(!e.persisted)dispose()},{once:true});
 }catch(error){fallback(error);renderer?.dispose()}
}
