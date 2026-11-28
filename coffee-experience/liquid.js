import * as T from 'three';
import {CONFIG,ease,range} from './config.js';
import {INNER,radiusAt} from './cup.js';
import {surfaceVertex,surfaceFragment,streamVertex,streamFragment} from './shaders.js';
export function createLiquid(cup,scene,environment){
 const clip=new T.Plane(new T.Vector3(0,-1,0),0);
 const volumeMaterial=new T.MeshPhysicalMaterial({color:CONFIG.colors.espresso,roughness:.24,clearcoat:1,clippingPlanes:[clip],side:T.DoubleSide});
 const volume=new T.Mesh(new T.LatheGeometry(INNER.map(([r,y])=>new T.Vector2(Math.max(0,r-.005),y)),80),volumeMaterial);cup.add(volume);
 // Canvas is only a small procedural latte-art mask, never a rendered cup frame.
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512;const ctx=canvas.getContext('2d');ctx.translate(256,256);ctx.fillStyle='#fff';
 // Rounded nested hearts resemble poured microfoam rather than a sharp stencil.
 for(let i=0;i<7;i++){const s=1-i*.105;ctx.save();ctx.translate(0,i*9-30);ctx.scale(s,s);ctx.fillStyle=i%2?'rgba(170,107,53,1)':'#fff';ctx.beginPath();ctx.moveTo(0,135);ctx.bezierCurveTo(-30,105,-150,35,-140,-42);ctx.bezierCurveTo(-130,-122,-35,-125,0,-62);ctx.bezierCurveTo(35,-125,130,-122,140,-42);ctx.bezierCurveTo(150,35,30,105,0,135);ctx.fill();ctx.restore()}
 // Only the white foam contributes to the alpha mask.
 // Canvas coordinates for getImageData are unaffected by its transform.
 const mask=ctx.getImageData(0,0,512,512);for(let i=0;i<mask.data.length;i+=4){if(mask.data[i]<220)mask.data[i+3]=0}ctx.putImageData(mask,0,0);
 const pattern=new T.CanvasTexture(canvas);
 const uniforms={uTime:{value:0},uRadius:{value:.1},uPour:{value:0},uFoam:{value:0},uImpact:{value:new T.Vector2()},uMilk:{value:0},uArt:{value:0},uEspresso:{value:new T.Color(CONFIG.colors.espresso)},uLatte:{value:new T.Color(CONFIG.colors.latte)},uEnv:{value:environment},uPattern:{value:pattern}};
 const material=new T.ShaderMaterial({uniforms,vertexShader:surfaceVertex,fragmentShader:surfaceFragment,side:T.DoubleSide});
 // Concentric subdivisions let the vertex shader bend the entire surface,
 // not merely the centre and rim of a single triangle fan.
 const disk=new T.Mesh(new T.RingGeometry(0,1,96,24),material);disk.rotation.x=-Math.PI/2;cup.add(disk);
 const foamMaterial=new T.MeshStandardMaterial({color:'#dec49f',roughness:.88,transparent:true,opacity:0});
 const foam=new T.Mesh(new T.CylinderGeometry(1,1,1,80,1,true),foamMaterial);cup.add(foam);
 const streamUniforms={uTime:{value:0},uRadius:{value:CONFIG.streamEspresso},uMilk:{value:0}};
 const stream=new T.Mesh(new T.CylinderGeometry(1,1,1,16,48,true),new T.ShaderMaterial({uniforms:streamUniforms,vertexShader:streamVertex,fragmentShader:streamFragment}));scene.add(stream);
 const up=new T.Vector3(0,1,0),direction=new T.Vector3(),impact=new T.Vector3();
 return {impact,pattern,stream,level:CONFIG.liquidBottom,update(p,recipe,time,source){
  const level=CONFIG.liquidBottom+recipe.fill*(CONFIG.liquidTop-CONFIG.liquidBottom);
  this.level=level;const r=Math.max(.01,radiusAt(level)-.013),thickness=recipe.foam*CONFIG.foamThickness;
  volume.visible=disk.visible=recipe.fill>.003;clip.constant=level+cup.position.y;
  volumeMaterial.color.copy(uniforms.uEspresso.value).lerp(uniforms.uLatte.value,recipe.milk);
  disk.position.y=level+thickness;disk.scale.set(r,r,1);foam.position.y=level+thickness/2;foam.scale.set(r,Math.max(.0001,thickness),r);foamMaterial.opacity=recipe.foam*.9;
  const pouring=(p>.105&&p<.345)||(p>.36&&p<.595);uniforms.uTime.value=time;uniforms.uRadius.value=1;uniforms.uPour.value=pouring?1:0;uniforms.uMilk.value=recipe.milk;uniforms.uFoam.value=recipe.foam;uniforms.uArt.value=recipe.art;
  // Impact is in cup local space, then transformed to world space for the stream.
  impact.set(p<.35?.10:-.10,level+thickness,0);
  uniforms.uImpact.value.set(impact.x/r,-impact.z/r);
  cup.localToWorld(impact);
  stream.visible=pouring;direction.copy(source).sub(impact);stream.position.copy(source).add(impact).multiplyScalar(.5);stream.scale.y=direction.length();stream.quaternion.setFromUnitVectors(up,direction.normalize());
  const taper=p<.35?Math.min(range(p,.10,.13),1-range(p,.325,.35)):Math.min(range(p,.35,.38),1-range(p,.575,.60));
  streamUniforms.uRadius.value=(p<.35?CONFIG.streamEspresso:CONFIG.streamMilk)*ease(taper);streamUniforms.uMilk.value=p>=.35?1:0;streamUniforms.uTime.value=time;
 },dispose(){pattern.dispose()}};
}
