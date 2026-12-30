import * as T from 'three'
import {quad,texture,TAU} from './art.js'
import {clamp,ease,mix} from './course.js'

const paint=['#ff8722','#46f2c2','#d594ff','#ffc337','#ff5e88','#54caff']
const ink='#0b2132',paper='#fff2d6'
function ribbon(name,tone){
 const img=texture(568,248,p=>{
  const shape=(data,fill)=>{
   p.beginPath()
   for(const [x,y] of data)p.lineTo(x,y)
   p.closePath();p.fillStyle=fill;p.fill()
  }
  shape([[28,11],[567,10],[538,176],[324,176],[280,232],[231,176],[0,176]],ink)
  shape([[39,11],[547,11],[522,154],[316,154],[281,198],[246,154],[14,154]],tone)
  shape([[355,11],[548,11],[522,154],[330,154]],paper)
  shape([[358,11],[369,11],[344,154],[332,154]],ink)
  p.font='italic 900 142px Barlow'
  p.fillStyle=ink
  p.textBaseline='middle'
  p.textAlign='center'
  p.fillText(name.toUpperCase(),182,81,270)
  p.font='italic 900 131px Barlow';p.fillText('+1',434,81,136)
 })
 return quad(3.24,1.414,new T.MeshBasicMaterial({map:img,transparent:true,depthWrite:false,toneMapped:false}))
}

export function marker(scene,name,i){
 const tone=paint[i],ring=new T.Group()
 scene.add(ring)
 const badge=ribbon(name,tone)
 ring.add(badge)
 const uniforms={tint:{value:new T.Color(tone)},time:{value:0}}
 const pulse=new T.Mesh(new T.CylinderGeometry(2.12,2.1,2.68,42,1,true),new T.ShaderMaterial({
  uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,
  vertexShader:`varying vec2 arc;
   void main(){
    arc=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`uniform vec3 tint;
   uniform float time;
   varying vec2 arc;
   void main(){
    float y=arc.y,band=.5+.5*cos(31.41593*arc.x+time*2.7);
    float edge=1.-smoothstep(.021,.055,y);
    float ray=pow(max(0.,band),9.)*.4;
    float a=(1.-y)*(1.-y)*(.136+ray)+edge;
    gl_FragColor=vec4(tint+.33*edge,a);
    #include <colorspace_fragment>
   }`
 }))
 pulse.position.y=1.34
 pulse.material.forceSinglePass=true
 ring.add(pulse)
 const track=new T.Mesh(new T.RingGeometry(1.81,1.92,44),new T.MeshBasicMaterial({color:paper,toneMapped:false,side:T.DoubleSide}))
 track.rotation.x=-Math.PI*.5;ring.add(track)
 // Lead the eye into the pickup. At the office drop the player is still
 // above the pavement. Lift the first banner over the ears, then lower it.
 function showMarker(distance,time){
  uniforms.time.value=time
  const d=clamp(distance,0,95),approach=ease(clamp((d-6)/17))
  const scale=clamp(.104*(d+2),.93,4.91)
  const lift=clamp((d-7)*(i===1?.218:.098),0,6.35)
  badge.scale.setScalar(scale)
  badge.position.y=2.24+.84*scale+lift+.104*Math.sin(time*4)
  badge.rotation.z=.034*Math.sin(time*3+i)
  pulse.scale.y=mix(.46,1.17,approach)
  pulse.position.y=1.34*pulse.scale.y
  track.scale.setScalar(.925+.067*Math.sin(time*TAU))
 }
 return {ring,showMarker}
}

// Scrolling chevrons are part of the ramp surface, so other traffic
// still obscures them and a driver can judge where the lip actually is.
export function strip(r,at,w){
 const data=[],colors=[],faces=[]
 const color=new T.Color(r.final?0x50ffdf:0xffbd2f)
 const d=r.run
 for(let i=0;i<d;i+=3){
  for(let lane=0;lane<(r.final?5:1);lane++){
   const n=(lane-(r.final?2:0))*3.97
   for(const f of [-1,1]){
    const a=at(n,i/d,.044),b=at(n+f*1.68,(i+.98)/d,.044)
    const c=at(n+f*1.68,(i+1.69)/d,.044),e=at(n,(i+.72)/d,.044)
    const j=data.length/3
    data.push(...a,...b,...c,...e)
    for(let k=0;k<4;k++)colors.push(i,0)
    faces.push(j,j+1,j+2,j+2,j+3,j)
   }
  }
 }
 for(const sign of [-1,1]){
  const edge=sign*(w-.176)
  for(let k=0;k<d;k++){
   const j=data.length/3
   for(const [s,dx] of [[k,-1],[k,1],[k+1,1],[k+1,-1]]){
    data.push(...at(edge+.055*dx,s/d,.058))
    colors.push(k,1)
   }
   faces.push(j,j+1,j+2,j,j+2,j+3)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(data,3))
 geo.setAttribute('lane',new T.Float32BufferAttribute(colors,2))
 geo.setIndex(faces)
 const timer={value:0}
 const lights=new T.Mesh(geo,new T.ShaderMaterial({
  side:T.DoubleSide,uniforms:{timer,tone:{value:color}},
  vertexShader:`attribute vec2 lane;varying vec2 cell;
   void main(){
    cell=lane;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`uniform float timer;uniform vec3 tone;varying vec2 cell;
   void main(){
    float k=.5+.5*cos(5.8*timer+.63*cell.x);
    vec3 outColor=tone*(.72+.35*k)+vec3(.69,.66,.36)*pow(k,3.)+cell.y*.3;
    gl_FragColor=vec4(outColor,1.);
    #include <colorspace_fragment>
   }`
 }))
 lights.name='Launch lights'
 return {lights,timer}
}
