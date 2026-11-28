export const noiseGLSL=`
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);}
float fbm(vec2 p){return .57*noise(p)+.28*noise(p*2.03)+.15*noise(p*4.07);}
`;
export const surfaceVertex=`
uniform float uTime,uRadius,uPour,uFoam;uniform vec2 uImpact;varying vec2 vUv;varying vec3 vWorld;
void main(){vUv=uv;vec3 p=position;float d=length(p.xy-uImpact);float r=length(p.xy)/uRadius;
 p.z+=sin(d*38.-uTime*8.)*exp(-d*5.)*.006*uPour;
 p.z+=pow(clamp(r,0.,1.),18.)*.010;
 vec4 world=modelMatrix*vec4(p,1.);vWorld=world.xyz;gl_Position=projectionMatrix*viewMatrix*world;
}`;
export const surfaceFragment=`
uniform float uTime,uMilk,uFoam,uArt,uPour;uniform vec3 uEspresso,uLatte;uniform samplerCube uEnv;uniform sampler2D uPattern;
varying vec2 vUv;varying vec3 vWorld;
${noiseGLSL}
void main(){
 vec2 uv=vUv;float n=fbm(uv*14.+vec2(uTime*.035));
 float swirls=sin(length(uv-.5)*33.+atan(uv.y-.5,uv.x-.5)*3.+n*4.);
 float blend=clamp(uMilk+(n-.5)*.32*sin(uMilk*3.14159)+swirls*.06*sin(uMilk*3.14159),0.,1.);
 vec3 color=mix(uEspresso,uLatte,blend);
 float radius=length(uv-.5);
 float crema=smoothstep(.30,.49,radius)*(.25+.2*noise(uv*43.));
 color=mix(color,vec3(.37,.19,.065),crema*(1.-uMilk*.7));
 color*=.90+.18*fbm(uv*28.);
 color=mix(color,color*1.05+vec3(.015),uFoam*.45);
 vec2 ripple=vec2(sin(uv.y*42.+uTime*3.),cos(uv.x*39.-uTime*2.))*.0015*uPour;
 // Tiny uneven edges and a soft milk bleed avoid a printed decal appearance.
 vec2 artUV=uv+ripple+vec2(noise(uv*24.),noise(uv.yx*27.))*.007-.0035;
 float art=texture2D(uPattern,artUV).a*.5;
 art+=(texture2D(uPattern,artUV+vec2(.0018,0.)).a+texture2D(uPattern,artUV-vec2(.0018,0.)).a)*.25;
 float reveal=smoothstep(0.,.045,uArt*1.25-(1.-uv.y)-noise(uv*60.)*.10);
 color=mix(color,vec3(.79,.70,.54)*(.97+.06*noise(uv*170.)),art*reveal*uFoam);
 // Sparse microbubbles, strongest near the meniscus, not coarse grain.
 vec2 cell=floor(uv*155.),local=fract(uv*155.)-.5;
 float bubbleRadius=.10+hash(cell)*.15;
 float bubble=exp(-pow((length(local)-bubbleRadius)*48.,2.))*step(.91,hash(cell+17.));
 color+=bubble*(.012+.025*smoothstep(.3,.48,radius));
 vec3 normal=normalize(vec3((noise(uv*85.)-.5)*.009,1.,(noise(uv.yx*85.)-.5)*.009));
 vec3 viewDir=normalize(cameraPosition-vWorld);float fresnel=pow(1.-max(dot(normal,viewDir),0.),4.);
 vec3 reflected=textureCube(uEnv,reflect(-viewDir,normal)).rgb;
 color=mix(color,reflected,clamp(.035+fresnel*.22,0.,.26));
 vec3 halfVector=normalize(viewDir+normalize(vec3(-3.,4.,2.)));
 color+=vec3(1.,.86,.65)*pow(max(dot(normal,halfVector),0.),110.)*.15;
 gl_FragColor=vec4(color,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
export const streamVertex=`
uniform float uTime,uRadius;varying vec2 vUv;varying vec3 vNormal;
${noiseGLSL}
void main(){vUv=uv;vec3 p=position;float t=clamp(p.y+.5,0.,1.);
 float taper=mix(.72,1.,t);p.xz*=uRadius*taper*(1.+.035*sin(t*65.-uTime*23.));
 p.x+=(noise(vec2(t*19.,uTime*3.))-.5)*.006*sin(t*3.14159);p.z+=(noise(vec2(t*13.,-uTime*2.))-.5)*.004*sin(t*3.14159);
 vNormal=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`;
export const streamFragment=`
uniform float uTime,uMilk;varying vec2 vUv;varying vec3 vNormal;
void main(){float flow=.94+.06*sin(vUv.y*95.+uTime*27.);float shine=pow(max(0.,dot(normalize(vNormal),normalize(vec3(-.4,.4,1.)))),18.);
 vec3 c=mix(vec3(.13,.045,.014),vec3(.77,.69,.53),uMilk)*flow+shine*.24;gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
export const steamVertex=`
attribute float aSeed;uniform float uTime,uOpacity,uDpr;varying float vAlpha,vSeed;
${noiseGLSL}
vec2 curl(vec2 q){float e=.01;return vec2(noise(q+vec2(0.,e))-noise(q-vec2(0.,e)),-noise(q+vec2(e,0.))+noise(q-vec2(e,0.)))/(2.*e);}
void main(){float age=fract(uTime*.13+aSeed);vec3 p=position;
 p.y+=age*1.45;p.x+=sin(age*7.+aSeed*30.)*(.08+age*.15);p.z+=cos(age*6.+aSeed*20.)*.13;p.xz+=curl(vec2(age*3.,aSeed*20.+uTime*.1))*.07*age;
 vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=min(180.,(220.+age*280.)*uDpr/-mv.z);
 vAlpha=sin(age*3.14159)*uOpacity;vSeed=aSeed;
}`;
export const steamFragment=`
uniform float uTime;varying float vAlpha,vSeed;
${noiseGLSL}
void main(){vec2 p=gl_PointCoord;float edge=1.-smoothstep(0.,.5,length((p-.5)*vec2(1.3,1.)));float smoke=fbm(p*3.+vec2(vSeed*30.,-uTime*.3));float a=edge*edge*smoke*vAlpha*.34;
 gl_FragColor=vec4(vec3(.95,.90,.82),a);
}`;
