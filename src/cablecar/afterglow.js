import * as T from 'three'
import {windows} from './layout.js'

// Keep the illuminated areas on the moving original surfaces. Warm spill
// on the passengers is tied to their normals and the view, so a wave or
// turn reveals a different rim. Polished wood takes a quieter, redder wash.
const riders=`
 vec3 eyeRay=normalize(vViewPosition);
 float facing=clamp(dot(normal,eyeRay),0.,1.);
 float high=smoothstep(-.74,.94,normal.y);
 float bounce=dot(normal,normalize(vec3(-.44,.78,.62)))*.5+.5;
 vec3 paper=mix(vec3(.71,.079,.025),vec3(1.,.616,.297),high);
 vec3 light=diffuseColor.rgb*paper*(.19+.57*bounce);
 light+=vec3(.197,.076,.018)*pow(1.-facing,3.)*high;
 outgoingLight+=railNight*light;
`
const wood=`
 float height=coachPoint.y;
 float band=smoothstep(.71,1.51,height)*(1.-smoothstep(3.12,3.37,height));
 float pane=step(3.51,height)*step(height,3.641)*step(.70,abs(coachPoint.z))
   *step(abs(coachPoint.z),.715)*step(diffuseColor.r,diffuseColor.g);
 float along=mod(coachPoint.x+.274,.548)-.274;
 float filament=exp(-19.*along*along);
 vec3 varnish=diffuseColor.rgb*vec3(.47,.153,.045)*(.24+.76*band);
 vec3 glow=vec3(1.,.21,.035)*(.21+.41*filament)*pane;
 outgoingLight+=railNight*(varnish+glow);
`
function warm(mat,night,cast){
 const key=mat.customProgramCacheKey(),base=mat.onBeforeCompile
 mat.customProgramCacheKey=()=>key+(cast?'/cabin/cast':'/cabin/cedar')
 mat.onBeforeCompile=function(shader,renderer){
  base.call(this,shader,renderer)
  shader.uniforms.railNight=night
  if(!cast){
   shader.vertexShader='varying vec3 coachPoint;\n'+shader.vertexShader.replace(
    '#include <begin_vertex>','#include <begin_vertex>\ncoachPoint=position;')
   shader.fragmentShader='varying vec3 coachPoint;\n'+shader.fragmentShader
  }
  shader.fragmentShader='uniform float railNight;\n'+shader.fragmentShader.replace(
   '#include <opaque_fragment>', 'if(railNight>0.){'+(cast?riders:wood)+'}\n#include <opaque_fragment>')
 }
}

// One transparent draw per lit car. Instanced quads sit on the asphalt
// or face the viewer at a real lamp. The paint and rails still occlude
// light from behind them. Coordinates for the rough sheen are in the city,
// so the pavement stays still as the reflection moves along the alley.
const vertexShader=`
 attribute vec3 anchor;
 attribute vec4 pool;
 uniform float direction;
 varying vec2 point;
 varying vec2 ground;
 varying vec3 hue;
 varying vec2 kind;
 void main(){
  float type=pool.z,lead=step(0.,pool.w*direction);
  vec2 size=pool.xy;
  vec3 local=anchor;
  vec2 square=position.xy*2.;
  vec3 white=vec3(1.,.667,.254);
  vec3 signal=mix(vec3(1.,.048,.008),white,lead);
  float nearRail=step(1.5,type);
  hue=abs(pool.w)>.5?signal:vec3(1.,.298,.062);
  if(type>2.5){
   local.x+=pool.w*(1.17*lead);
   size*=mix(vec2(.62,.85),vec2(1.,1.),lead);
   size.y*=1.+square.x*pool.w*.31;
  }
  if(nearRail>0.)local.xz+=square*vec2(size.x,-size.y);
  vec4 p=modelViewMatrix*vec4(local,1.);
  ground=(modelMatrix*vec4(local,1.)).xz;
  float range=length(p.xyz);
  if(nearRail==0.){
   p.xy+=square*size;
   p.z+=min(.055,range*.012);
  }
  point=square;
  kind=vec2(type,1.-smoothstep(35.,80.,range));
  gl_Position=projectionMatrix*p;
 }`
const fragmentShader=`
 varying vec2 point;
 varying vec2 ground;
 varying vec3 hue;
 varying vec2 kind;
 uniform float railNight;
 float grain(vec2 p){
  vec3 h=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
  h+=dot(h,h.yzx+33.33);
  return fract((h.x+h.y)*h.z);
 }
 void main(){
  float r=dot(point,point);
  float fall=1.-smoothstep(.0,1.,r);
  float amount;
  if(kind.x<1.5){
   float glow=exp(-4.81*r);
   float heart=1.-smoothstep(.0012,.011,r);
   amount=kind.x<.5?.24*glow+1.6*heart:.37*glow+.26*exp(-16.*r);
  }else{
   vec2 grit=floor(ground*vec2(17.,41.));
   float wet=.69+.31*grain(grit);
   float breakUp=grain(floor(ground*vec2(7.,23.)))-.5;
   float x=point.x+.064*breakUp;
   float reflection=exp(-19.*x*x);
   amount=kind.x<2.5?.071+.114*reflection:.228+.14*reflection;
   amount*=wet*(1.-.18*breakUp);
  }
  gl_FragColor=vec4(hue*amount,railNight*fall*kind.y);
 }`

function apertures(){
 const a=[],b=[]
 function emit(x,y,z,w,h,kind,end=0){
  a.push(x,y,z);b.push(w,h,kind,end)
 }
 for(const side of [-1,1]){
  emit(4.244*side,1,0,1.22,1.22,1,side)
  for(const z of [-.987,.987])emit(4.119*side,2.993,z,.394,.394,1,side)
  // 47.5 mm carriage height minus 31 mm puts the pool over the road
  // markings and beneath the raised rail heads.
  emit(5.43*side,-.031,0,3.31,1.96,3,side)
  for(const x of windows){
   emit(x,2.927,side*.863,.577,.526,0)
   emit(x,-.031,side*2.035,.868,2.16,2)
  }
 }
 const plane=new T.PlaneGeometry(1,1)
 const g=new T.InstancedBufferGeometry()
 g.index=plane.index
 g.setAttribute('position',plane.attributes.position)
 g.setAttribute('anchor',new T.InstancedBufferAttribute(new Float32Array(a),3))
 g.setAttribute('pool',new T.InstancedBufferAttribute(new Float32Array(b),4))
 g.instanceCount=a.length/3
 g.boundingSphere=new T.Sphere(new T.Vector3(),10.6)
 return g
}
let windowsAndLights
export function afterglow(coach,passengers,night){
 warm(coach.children[0].material,night,false)
 const seats=new Set(passengers.children.map(m=>m.material))
 for(const m of seats)warm(m,night,true)
 const direction={value:1}
 const mat=new T.ShaderMaterial({uniforms:{railNight:night,direction},vertexShader,fragmentShader,
  transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false})
 const halo=new T.Mesh(windowsAndLights??=apertures(),mat)
 halo.name='Cabin and reflected light'
 halo.visible=night.value>.001
 coach.add(halo)
 return end=>{
  direction.value=end
  halo.visible=night.value>.001
 }
}
