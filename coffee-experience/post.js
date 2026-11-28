import * as T from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {SMAAPass} from 'three/addons/postprocessing/SMAAPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {CONFIG} from './config.js';
export function createPost(renderer,scene,camera){
 const bloomComposer=new EffectComposer(renderer);bloomComposer.renderToScreen=false;
 bloomComposer.addPass(new RenderPass(scene,camera));
 const bloom=new UnrealBloomPass(new T.Vector2(1,1),CONFIG.bloomStrength,.6,.3);bloomComposer.addPass(bloom);
 const composer=new EffectComposer(renderer);composer.addPass(new RenderPass(scene,camera));
 const composite=new ShaderPass({uniforms:{tDiffuse:{value:null},tBloom:{value:bloomComposer.renderTarget2.texture},uTime:{value:0}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D tDiffuse,tBloom;uniform float uTime;varying vec2 vUv;void main(){vec4 base=texture2D(tDiffuse,vUv);vec3 c=base.rgb+texture2D(tBloom,vUv).rgb;float v=1.-smoothstep(.25,.85,length(vUv-.5))*.22;float grain=(fract(sin(dot(vUv+uTime,vec2(12.9898,78.233)))*43758.5453)-.5)*.006;gl_FragColor=vec4(c*v+grain,base.a);}' });composer.addPass(composite);
 const smaa=new SMAAPass(1,1);composer.addPass(smaa);composer.addPass(new OutputPass());
 let enabled=true;
 return {setEnabled(value){enabled=value},resize(w,h,dpr){composer.setPixelRatio(dpr);composer.setSize(w,h);bloomComposer.setPixelRatio(Math.min(dpr,1));bloomComposer.setSize(w,h)},render(time){if(!enabled){renderer.render(scene,camera);return}const mask=camera.layers.mask;camera.layers.set(1);bloomComposer.render();camera.layers.mask=mask;composite.uniforms.uTime.value=time;composer.render()},dispose(){for(const c of [composer,bloomComposer]){c.passes.forEach(p=>p.dispose?.());c.dispose()}}};
}
