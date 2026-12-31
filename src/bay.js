import * as T from 'three'
import {headlands,piers} from './harbor.js'
import {coastline,viaduct} from './headlands.js'
import {generator, ground, SEA, END, clamp, mix} from './course.js'
import {moonlight,moonWater,skyLights} from './twilight.js'
import {seededNoise,prop} from './art.js'

const skyVS=`
varying vec3 vRay;
void main(){
 vRay=position;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 gl_Position.z=gl_Position.w*.999999;
}`
const skyPS=moonlight+`
uniform float night;
uniform float district;
uniform sampler2D dirt;
varying vec3 vRay;
float cloud(vec2 p){
 float b=0.;
 mat2 m=mat2(1.63,-1.23,1.23,1.63);
 for(int i=0;i<5;i++){
  b+=texture2D(dirt,p/256.).r*exp2(-float(i));
  p=m*p;
 }
 return b*.516;
}
void main(){
 vec3 d=normalize(vRay);
 float a=clamp(d.y,0.,1.);
 vec3 sun=normalize(vec3(-.345,.201,-.93));
 float diff=length(d-sun);
 vec3 horizon=mix(vec3(.61,.74,.89),vec3(1.,.58,.26),1.-smoothstep(.2,1.15,diff));
 vec3 base=mix(horizon,vec3(.045,.229,.54),smoothstep(.0,.48,pow(a,.77)));
 base=mix(base,vec3(.017,.148,.44),smoothstep(.4,.96,a));
 vec2 pos=d.xz/max(.014,a+.037);
 float haze=cloud(pos*2.+4.);
 float t=smoothstep(.015,.205,a)*smoothstep(.45,.69,haze);
 vec3 cumulus=mix(vec3(.37,.45,.65),vec3(1.4,1.04,.68),smoothstep(.41,.70,haze+cloud(pos*6.+8.)*.095));
 vec3 col=mix(base,cumulus,t);
 col+=vec3(1.,.56,.16)*pow(max(1.-diff*.92,0.),5.)*.95;
 col+=vec3(1.,.68,.37)*(.018/(diff*diff+.008)+11.*(1.-smoothstep(.023,.026,diff)));
 if(night>0.){
  vec3 late=afterglow(d,a,t,haze);
  // Keep the weather, silhouette and moon. Change the hour on the two hills.
  if(district==1.){
   float value=dot(late,vec3(.31,.50,.19));
   vec3 blue=mix(vec3(.094,.62,.88),vec3(.32,.45,1.),smoothstep(.08,.32,a));
   late=mix(late,blue*value,.94)+vec3(.002,.014,.036);
   late+=vec3(.14,.2,.25)*smoothstep(.65,1.6,value);
  }else if(district==2.){
   float glow=exp(-abs(a-.061)*8.);
   late=late*vec3(1.18,.69,.52)+glow*vec3(.64,.135,.018);
   late+=vec3(.09,.018,.012)*smoothstep(.05,.39,a);
  }
  col=mix(col,late,night);
 }
 gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`
function harbor(scene,noise,night){
 const sea=new T.Mesh(new T.PlaneGeometry(3400,3520),new T.ShaderMaterial({
  uniforms:{night,dirt:{value:noise},clock:{value:0}},vertexShader:`
    varying vec3 vWorld;
    void main(){vec4 world=modelMatrix*vec4(position,1.);vWorld=world.xyz;gl_Position=projectionMatrix*viewMatrix*world;}`,
  fragmentShader:`
  varying vec3 vWorld;
  uniform sampler2D dirt;
  uniform float night;
  uniform float clock;
  void main(){
   vec3 d=normalize(vWorld-cameraPosition);
   vec2 st=vWorld.xz;
   vec2 uv=st*vec2(.78,4.);
   float n=texture2D(dirt,(uv+vec2(.82,-.63)*clock)/256.).r;
   float m=texture2D(dirt,(uv*1.83-vec2(.43,.88)*clock)/256.).r;
   float e=texture2D(dirt,(st*.19+clock*.18)/256.).r;
   float f=pow(1.-abs(d.y),5.);
   vec3 deep=mix(vec3(.003,.051,.097),vec3(.012,.205,.26),e);
   vec3 water=mix(deep,vec3(.256,.464,.576),f+.12*n);
   float path=exp(-19.*pow(abs(d.x+.35+.26*(e-.5)),1.54));
   water+=vec3(1.,.66,.25)*(.42*path+smoothstep(.47,.82,n*.38+m*.62)*path*4.2);
   water+=vec3(.42,.75,.73)*(.55*smoothstep(.776,.93,(m+n)*.5));
   // Mirror the bridge on its actual plane. Broken edges follow the same
   // swell as the flecks of sunlight, without an extra reflection pass.
   vec2 axis=vec2(.99280864,.1197122);
   vec2 normal=vec2(-axis.y,axis.x);
   vec2 offset=st-vec2(85.,-1516.);
   float across=dot(normal,offset);
   float pathLength=-across/(dot(normal,d.xz)+.0001);
   float rough=clamp(.046*abs(pathLength),4.6,18.);
   float waver=(n+m-1.)*rough+(e-.5)*2.1;
   float x=abs(dot(axis,offset+d.xz*pathLength)+waver);
   float h=abs(d.y)*pathLength+waver*.86;
   float deck=(1.-smoothstep(2.6,5.9,abs(h-43.)))*step(x,716.);
   float tower=(1.-smoothstep(5.,10.,abs(x-229.)))*step(h,135.);
   float cableHeight=x<229.?52.+80.*pow(x/229.,2.):51.+81.*pow(max(0.,1.-(x-229.)/315.),2.);
   float cord=(1.-smoothstep(1.1,3.8,abs(cableHeight-h)))*step(x,542.);
   float gate=max(deck,max(tower,cord*.67))*step(0.,pathLength);
   gate*=smoothstep(.26,.55,(m+n)*.5)*(.46+.32*f);
   water=mix(water,vec3(.466,.047,.024)+.049*(e+n),gate);
   water*=1.-.24*(1.-smoothstep(5.,14.,abs(across-9.)));
   water=mix(water,vec3(.77,.79,.78),smoothstep(270.,1300.,distance(vWorld,cameraPosition)));
   ${moonWater}
   gl_FragColor=vec4(water,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`}))
 sea.rotation.x=-Math.PI/2;sea.position.set(0,SEA,-END-1040);scene.add(sea)
 return sea
}
function distant(root,b,opacity=1){
 const obj=b.finish()
 for(const m of obj.children){
  m.material=new T.MeshLambertMaterial({vertexColors:true,fog:false,side:T.DoubleSide,transparent:opacity<1,opacity})
  m.castShadow=m.receiveShadow=false
 }
 root.add(obj)
 return obj
}
function bridge(scene){
 const b=prop('Suspension bridge'),ox=85,oz=-END-420
 const paint=0xe34725,shadow=0x9e3b2b,rope=0xce563b,span=229,height=127,deck=43
 for(const x of [-span,span]){
  for(const z of [-8,8]){
   b.box(x,0,z,12,22,10,0x76565b)
   b.box(x,height*.5+7,z,6.6,height,5,paint)
   for(let j=0;j<3;j++)b.box(x+(j-1)*2.1,height*.5+7,z+2.55,.47,height,.4,shadow)
   b.box(x,height+7.7,z,6.6,1.38,6,shadow)
   b.box(x,25,z,9,47,7,paint)
  }
  for(const y of [23,36,67,82,96,109,121,131])b.box(x,y,0,5.4,3.8,14,paint)
 }
 b.box(0,deck,0,2120,3.4,19,shadow)
 for(const z of [-8,8]){
  b.box(0,deck+1.94,z,2120,1.48,1.5,paint)
  for(const f of [-1,1]){
   b.box(805*f,deck-.24,z,500,2.77,1.52,shadow)
   for(let j=0;j<8;j++)b.box(f*(550+70*j),deck*.5,z,4.35,deck,4.61,0xaf553e)
  }
  for(let i=-548;i<548;i+=9){
   const H=x=>Math.abs(x)<span?52+80*(x/span)**2:51+81*(Math.max(0,1-(Math.abs(x)-span)/315))**2
   b.rod([i,H(i),z],[i+9,H(i+9),z],.85,paint,5)
   b.box(i,(deck+H(i))/2,z,.33,H(i)-deck,.4,rope)
  }
 }
 const o=distant(scene,b)
 o.position.set(ox,SEA,oz);o.rotation.y=-.12
 return o
}
function towers(scene){
 const b=prop('Bay skyline')
 const x=-88,y=ground(752),z=-756
 for(let k=0;k<52;k++){
  const w=mix(38,1,k/52)
  b.box(x,y+k*3,z,w,3.06,w,0xe3dcd1)
  if(k<42)b.box(x,y+k*3+.4,z,w+.14,1.16,w+.14,0x52667b)
 }
 for(const i of [-1,1])b.box(x+i*7,y+87,z,6,48,9,0xdacdb8)
 b.cap(93,ground(864),-869,18,126,0x5d879b,16,14)
 for(let i=0;i<34;i++)b.cap(93,ground(864)+i*4.05,-869,18.14-i*.13,1.1,0x9dbace,16)
 b.cap(93,ground(864)+125,-869,13.8,13,0xacc5c8,16,8)
 const o=b.finish()
 for(const m of o.children){
  m.material=new T.MeshLambertMaterial({vertexColors:true})
  m.material.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <fog_fragment>', 'gl_FragColor.rgb = mix(gl_FragColor.rgb,vec3(.76,.80,.83),.73*smoothstep(62.,800.,vFogDepth));')
  }
  m.castShadow=false
 }
 scene.add(o)
}
export function makeBay(scene,night){
 const rng=generator(17),dirt=seededNoise(rng)
 const sky=new T.Mesh(new T.SphereGeometry(1950,32,14),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{night,district:{value:0},dirt:{value:dirt}},vertexShader:skyVS,fragmentShader:skyPS
 }))
 sky.frustumCulled=false;sky.renderOrder=10;scene.add(sky)
 scene.background=new T.Color(0xbde5ef)
 scene.fog=new T.FogExp2(0xbcc9d3,.00389)
 const hemi=new T.HemisphereLight(0xa3ceff,0xe3bccf,.95)
 const sun=new T.DirectionalLight(0xffbf7c,5.25)
 const fill=new T.DirectionalLight(0xbde0ff,.5)
 fill.position.set(4,3,7)
 sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-27,right:27,top:28,bottom:-28,near:3,far:144})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.mapSize.set(1536,1536)
 sun.shadow.bias=-.00016
 sun.shadow.normalBias=.031
 sun.shadow.radius=2
 scene.add(hemi,sun,sun.target,fill)
 const applyLight=skyLights(scene,hemi,sun,fill,night)
 const sea=harbor(scene,dirt,night),gate=bridge(scene)
 const lantern=coastline(scene),drive=viaduct(gate)
 headlands(scene,rng)
 const harborArt=piers(scene)
 towers(scene)
 return (cam,time,s,above=0,track)=>{
  const district=track==='seriesB'?1:track==='demoDay'?2:0
  sky.material.uniforms.district.value=district
  applyLight(district)
  scene.fog.density=mix(.00335,.00182,clamp(above/57))
  sky.position.copy(cam.position)
  harborArt(time,s);lantern(time,s);drive(time,s)
  const aim=Math.round((s+13)*4)*.25
  const y=ground(aim)
  const x=clamp(cam.position.x,-48,48)
  sun.target.position.set(x,y,-aim)
  sun.position.set(x-37,y+33,-aim-48)
  sea.material.uniforms.clock.value=time
  const t=clamp(s/END)
  gate.children[0].material.color.setRGB(.6+.4*t,.66+.34*t,.78+.22*t)
  return sun
 }
}
