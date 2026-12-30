import * as T from 'three'
import {ground,clamp,ease} from './course.js'
import {strikeHeight} from './buyout.js'
import {huntCamera} from './huntCamera.js'
import {V,billboard,radial,TAU} from './art.js'
import {invitations} from './gold.js'

const {sin,cos}=Math
function at(p,x,s){
 return p.air||p.wet?p.y:strikeHeight(x,s)+.086
}
function lightCone(source,u){
 const N=48,p=new Float32Array((N+1)*6)
 const geo=new T.BufferGeometry(),uv=[],indices=[]
 for(let i=0;i<=N;i++){
  const n=i*2
  uv.push(i/N,0,i/N,1)
  if(i<N)indices.push(n,n+3,n+1,n,n+2,n+3)
 }
 const pos=new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage)
 geo.setAttribute('position',pos)
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(indices)
 const cone=new T.Mesh(geo,new T.ShaderMaterial({
  uniforms:u,transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`varying vec2 arc;
   void main(){
    arc=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`varying vec2 arc;
   uniform vec3 hue;
   uniform float intensity;
   uniform float age;
   void main(){
    float shaft=.56+.12*cos(arc.x*62.832+age*1.72)+.19*sin(arc.x*31.416-age*2.7);
    float bright=.19+1.6*pow(1.-arc.y,4.)+.24*pow(arc.y,11.);
    gl_FragColor=vec4(hue,shaft*min(.66,bright)*intensity);
   }`
 }))
 cone.name='Search beam'
 cone.material.forceSinglePass=true
 cone.frustumCulled=false
 source.add(cone)
 return (spot,from,radius)=>{
  for(let i=0;i<=N;i++){
   const k=i/N*TAU,x=cos(k),s=sin(k)
   const farX=spot.x+x*radius,farS=spot.s+s*radius
   pos.setXYZ(2*i,from.x+x*.24,from.y,from.z-s*.24)
   pos.setXYZ(2*i+1,farX,at(spot,farX,farS),-farS)
  }
  pos.needsUpdate=true
 }
}

function mark(source,u){
 const geo=new T.PlaneGeometry(2,2,12,12)
 const verts=geo.attributes.position,ring=new T.Mesh(geo,new T.ShaderMaterial({
  uniforms:u,side:T.DoubleSide,transparent:true,depthWrite:false,
  vertexShader:`varying vec2 circle;
   void main(){
    circle=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`varying vec2 circle;
   uniform vec3 hue;
   uniform float age;
   uniform float intensity;
   uniform float timer;
   void main(){
    float r=length(circle);
    if(r>1.)discard;
    float a=atan(circle.y,circle.x);
    float rim=smoothstep(.907,.94,r);
    float tick=step(.51,sin(a*11.-age*2.45))*smoothstep(.796,.839,r);
    float sweep=1.-smoothstep(.008,.04,abs(r-.78*timer));
    float inner=max(.186,.5-r);
    float crosshairs=(1.-smoothstep(.01,.025,min(abs(circle.x),abs(circle.y))))*step(.237,r);
    float color=max(rim,max(tick,max(crosshairs,sweep)));
    gl_FragColor=vec4(mix(hue,vec3(1.,.844,.472),sweep*.64),min(1.,intensity*1.38)*max(inner,color));
   }`
 }))
 ring.name='Interception circle'
 ring.material.forceSinglePass=true;ring.frustumCulled=false
 verts.setUsage(T.DynamicDrawUsage)
 source.add(ring)
 return (p,r)=>{
  for(let i=0;i<verts.count;i++){
   const x=p.x+(geo.attributes.uv.getX(i)-.5)*2*r
   const s=p.s+(geo.attributes.uv.getY(i)-.5)*2*r
   verts.setXYZ(i,x,at(p,x,s),-s)
  }
  verts.needsUpdate=true
 }
}

function envelope(root,u){
 const mesh=new T.Mesh(new T.SphereGeometry(1,36,22),new T.ShaderMaterial({
  uniforms:u,transparent:true,depthWrite:false,
  vertexShader:`varying float facing;
   varying float y;
   void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    y=position.y;
    facing=abs(dot(normalize(normalMatrix*normal),-normalize(p.xyz)));
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`varying float facing;
   varying float y;
   uniform float intensity;
   uniform float age;
   uniform vec3 hue;
   void main(){
    float rim=pow(clamp(1.-facing,0.,1.),2.);
    float latitude=.47*smoothstep(.957,1.,sin(y*14.-age*3.4));
    gl_FragColor=vec4(hue,intensity*(.035+1.6*rim+latitude));
   }`
 }))
 mesh.name='Air interception volume'
 root.add(mesh)
 return p=>{
  mesh.visible=!!p.air
  mesh.position.set(p.x,p.y,-p.s)
  mesh.scale.setScalar(p.radius)
 }
}
export function searchlight(scene,camera,craft){
 const offers=invitations(scene)
 const root=new T.Group()
 const light=new T.Group()
 root.name='Shark Money'
 root.visible=false
 scene.add(root);root.add(light)
 root.add(craft.root)
 const u={age:{value:0},timer:{value:0},hue:{value:V()},intensity:{value:0}}
 const beam=lightCone(light,u),spot=mark(light,u),volume=envelope(light,u),lens=V()
 const flare=billboard(radial(0xffcb43,1),0,0,0,4)
 light.add(flare)
 function draw(g,time){
  const c=g.buyout
  root.visible=!!((g.free||g.ipo)&&c)
  offers(g,time,camera)
  if(!root.visible)return
  const b=c.shark,p=c.target,ago=c.age-c.last
  const f=ease(clamp(c.age/1.26))*(c.result?1-ease(clamp((c.age-c.done)/1.44)):1)
  const open=clamp(ago/.42)
  craft.root.position.set(b.x,b.y,-b.s)
  craft.root.rotation.set(clamp((b.y-ground(b.s)-13)*.009,-.07,.28),b.yaw,-b.bank*.178,'YXZ')
  craft.update({time,speed:b.speed,bank:b.bank,hunt:c.draw,catching:1-open})
  craft.lamp.getWorldPosition(lens)
  light.visible=!c.result
  if(light.visible){
   u.hue.value.set(1,c.lock?.024:.68,c.lock?.087:.081)
   u.age.value=time
   u.intensity.value=f*(.34+.42*c.draw+(1-open)*.14)
   u.timer.value=c.lock?clamp((c.next-c.age)/(p.air?1.22:1.04)):1
   spot(p,p.radius);beam(p,lens,p.radius);volume(p)
   flare.position.copy(lens)
   flare.scale.setScalar(3.43+2*c.draw)
   flare.material.color.setHex(c.lock?0xff3932:0xffdd66)
  }
  if(!g.ipo)huntCamera(camera,g)
 }
 return draw
}
