import * as T from 'three'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import day from '../art/kloppenheim_03_puresky_1k.hdr'
import {celebration} from './fireworks.js'
import {makeBay} from './bay.js'
import {outskirts} from './outskirts/index.js'
import {avenues} from './avenues.js'
import {makeRoad} from './road.js'
import {streets} from './urban.js'
import {office,ferry} from './office.js'
import {campus} from './campus.js'
import {evenings} from './afterhours.js'
import {lightWindows} from './city/night.js'
import {storeCity} from './detail.js'
import {objects} from './objects.js'
import {createCrowd} from './crowd/index.js'
import {ground} from './course.js'
import {avenueSet} from './avenueSet.js'
import {demodaySet} from './demodaySet.js'

function finishing(renderer){
 if(!renderer.extensions.has('EXT_color_buffer_float')){
  return {resize(){},render:(scene,cam)=>renderer.render(scene,cam)}
 }
 const hdr=()=>new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter})
 const rt=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:true,minFilter:T.LinearFilter,magFilter:T.LinearFilter,samples:Math.min(2,renderer.capabilities.maxSamples)})
 const wide=hdr(),glowA=hdr()
 const camera=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const quad=new T.PlaneGeometry(2,2)
 const vs='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}'
 const pass=(fragmentShader,uniforms)=>new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,vertexShader:vs,fragmentShader})
 const lift=pass(`uniform sampler2D tex;uniform float threshold;varying vec2 vUv;
  void main(){vec3 c=texture2D(tex,vUv).rgb;float l=max(c.r,max(c.g,c.b));
   float b=max(l-threshold,0.);
   gl_FragColor=vec4(c*(b/(1.+b*.68))/max(l,.001),1.);}`,{tex:{value:rt.texture},threshold:{value:.72}})
 const blur=pass(`uniform sampler2D tex;uniform vec2 step;varying vec2 vUv;
  void main(){vec3 c=texture2D(tex,vUv).rgb*.227;
   c+=(texture2D(tex,vUv+step).rgb+texture2D(tex,vUv-step).rgb)*.194;
   c+=(texture2D(tex,vUv+step*2.).rgb+texture2D(tex,vUv-step*2.).rgb)*.121;
   c+=(texture2D(tex,vUv+step*3.).rgb+texture2D(tex,vUv-step*3.).rgb)*.054;
   c+=(texture2D(tex,vUv+step*4.).rgb+texture2D(tex,vUv-step*4.).rgb)*.016;
   gl_FragColor=vec4(c,1.);}`,{tex:{value:null},step:{value:new T.Vector2()}})
 const grade=pass(`uniform sampler2D tex;uniform sampler2D bloom;uniform float strength;uniform float night;varying vec2 vUv;
  vec3 displayColor(vec3 c){
   vec3 light=max(c-.68,0.);
   return pow(clamp(min(c,vec3(.68))+.32*light/(light+.32),0.,1.),vec3(1./2.2));
  }
  void main(){
   vec3 c=texture2D(tex,vUv).rgb+texture2D(bloom,vUv).rgb*strength;
   c=displayColor(c);
   float l=dot(c,vec3(.2126,.7152,.0722));
   c=mix(vec3(l),c,mix(1.095,1.14,night));
   c=(c-.5)*mix(1.045,1.068,night)+.5;
   float open=smoothstep(.0,.34,l),high=smoothstep(.52,1.,l);
   c+=vec3(-.014,.003,.032)*open*(1.-high)*(.55+.45*night)+vec3(.038,.014,-.016)*high;
   vec2 q=vUv-.5;q.x*=1.14;
   c*=1.-mix(.17,.34,night)*smoothstep(.24,.86,length(q));
   float grain=fract(sin(dot(floor(vUv*vec2(640.,400.))+floor(fract(vUv)*vec2(640.,400.))*7.3,vec2(12.9898,78.233)))*43758.5453);
   c+=(grain-.5)*.011;
   gl_FragColor=vec4(clamp(c,0.,1.),1.);}`,{tex:{value:rt.texture},bloom:{value:glowA.texture},strength:{value:.5},night:{value:0}})
 const scene=new T.Scene(),plane=new T.Mesh(quad,grade)
 plane.frustumCulled=false;scene.add(plane)
 const draw=(mat,target)=>{plane.material=mat;renderer.setRenderTarget(target);renderer.clear();renderer.render(scene,camera)}
 let width=1,height=1
 return {
  resize(w,h){
   width=Math.max(1,Math.round(w));height=Math.max(1,Math.round(h))
   rt.setSize(width,height)
   const qw=Math.max(1,width>>2),qh=Math.max(1,height>>2)
   for(const t of [wide,glowA])t.setSize(qw,qh)
  },
  render(sc,cam,night){
   if(renderer.getScissorTest()||renderer.getRenderTarget())return renderer.render(sc,cam)
   renderer.setRenderTarget(rt);renderer.clear();renderer.render(sc,cam)
   draw(lift,wide)
   const step=blur.uniforms.step.value
   const qw=wide.width,qh=wide.height
   blur.uniforms.tex.value=wide.texture;step.set(1.55/qw,0);draw(blur,glowA)
   blur.uniforms.tex.value=glowA.texture;step.set(0,1.55/qh);draw(blur,wide)
   grade.uniforms.tex.value=rt.texture
   grade.uniforms.bloom.value=wide.texture
   grade.uniforms.strength.value=T.MathUtils.lerp(.25,.55,night)
   grade.uniforms.night.value=night
   plane.material=grade
   renderer.setRenderTarget(null);renderer.clear();renderer.render(scene,camera)
  }
 }
}
export async function environment(canvas,course,stage){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',alpha:false,stencil:false})
 renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.toneMappingExposure=1.1
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 const finish=finishing(renderer)
 const scene=new T.Scene()
 const env=new HDRLoader().parse(day.buffer.slice(day.byteOffset,day.byteOffset+day.byteLength))
 const skyTex=new T.DataTexture(env.data,env.width,env.height,T.RGBAFormat,T.HalfFloatType)
 skyTex.mapping=T.EquirectangularReflectionMapping
 skyTex.flipY=true;skyTex.needsUpdate=true
 scene.environment=skyTex
 scene.environmentIntensity=.405
 scene.environmentRotation.y=2.15
 const camera=new T.PerspectiveCamera(60,1,.065,2500)
 const night={value:0}
 const bay=makeBay(scene,night)
 await stage('Painting the city…')
 const road=makeRoad(scene,streets)
 await stage('Opening the side streets…')
 const drawAvenues=avenues(scene,road)
 const officeExterior=campus(scene)
 const edges=outskirts(scene)
 edges.shadeHorizon()
 await stage('Boarding the ferry…')
 const officeRoot=office(scene),boat=ferry(scene)
 const drawProps=objects(scene,course,night)
 storeCity(scene)
 lightWindows(scene,night)
 const evening=evenings(scene,night,road.lane)
 const crowds=[createCrowd({ground,seed:757})]
 scene.add(crowds[0].root)
 const sets={},builders={seriesB:avenueSet,demoDay:demodaySet}
 function resize(width,height,ratio=1){
  renderer.setPixelRatio(ratio)
  renderer.setSize(width,height,false)
  camera.aspect=width/height
  camera.updateProjectionMatrix()
  finish.resize(width*ratio,height*ratio)
 }
 function paint(g,t,s=g.lead.s,far=220,view=0,film=false){
  const above=Math.max(0,g.lead.y-ground(s))
  bay(camera,t,s,above);boat(g.boatTime??g.time);road.update(s,far,g.free||film||!!g.track,above,g.lead.x,t)
  drawAvenues(g,t,far,above)
  edges(s,g.lead.x,t)
  officeExterior(s,g.free,film)
  officeRoot.visible=g.free||film?s<far:s<19
  const set=g.track&&(sets[g.track.key]??=builders[g.track.key](scene,night))
  for(const s of Object.values(sets))s.root.visible=s===set
  if(g.track){
   // Hide the main street's props while the other course is running.
   drawProps({...g,lead:{...g.lead,s:-9999},free:false},t,0)
   set.update(g,t,far)
  }else drawProps(g,t,far)
  evening(g)
  if(!crowds[view]){
   crowds[view]=createCrowd({ground,seed:757})
   scene.add(crowds[view].root)
  }
  for(const [i,c] of crowds.entries())c.root.visible=i===view
  crowds[view].update({x:g.lead.x,s,time:t,speed:g.lead.v,free:g.free||!!g.track})
  finish.render(scene,camera,night.value)
 }
 return {renderer,camera,scene,resize,paint,night,salute:celebration(scene,night),setShow:drawAvenues.setShow}
}
