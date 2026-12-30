import * as T from 'three'
import {createGlider} from './glider/index.js'
import {clamp,mix,ease,ground} from './course.js'
import {ROUNDS,stamped,UNICORN,bridgeLine,boomRoom} from './airmail.js'
import {V,faceSign,prop,TAU} from './art.js'

function stamp(){
 const ring=new T.Group()
 const gold=new T.MeshStandardMaterial({color:0xff9f13,emissive:0xd2590b,emissiveIntensity:.42,metalness:.73,roughness:.22})
 const warm=new T.MeshBasicMaterial({color:0xffef99,toneMapped:false})
 const ink=new T.MeshBasicMaterial({color:0x502e36})
 const cloud=new T.MeshBasicMaterial({color:0x2bf7dd})
 const hoop=(r,thick,paint)=>{
  const mesh=new T.Mesh(new T.TorusGeometry(r,thick,7,84),paint)
  ring.add(mesh)
 }
 hoop(11.62,.76,gold);hoop(12.49,.12,ink);hoop(10.98,.16,warm)
 const b=prop('Air mail · foil seals')
 for(let j=0;j<20;j++){
  const a=j*TAU/20
  for(const z of [-1,1]){
   const local=(u,r)=>[Math.cos(a)*u-Math.sin(a)*r,Math.sin(a)*u+Math.cos(a)*r,z*.79]
   const pts=[local(0,11.02),local(1.34,11.59),local(0,12.15),local(-1.34,11.59)]
   b.face(z===1?pts:pts.reverse(),0xfffce9)
  }
 }
 const confetti=b.finish()
 for(const m of confetti.children){m.material=warm;m.castShadow=false}
 ring.add(confetti)
 for(let i=0;i<4;i++){
  const bar=new T.Mesh(new T.TorusGeometry(13.45,.21,5,16,.91),cloud)
  bar.rotation.z=i*Math.PI/2+.24
  ring.add(bar)
 }
 return ring
}
function pennant(){
 const head=new T.Group()
 const b=prop('The brass unicorn')
 for(let i=0;i<7;i++){
  const l=.081*(1-i/7),r=.081*(1-(i+1)/7)
  b.cap(0,i*.063,0,l,.069,i%2?0xf9aa25:0xffed96,10,r)
 }
 head.add(b.finish())
 head.position.set(0,.229,-.259)
 head.rotation.x=-.58
 return head
}
export function airmarkers(scene,rider){
 const folder=new T.Group(),model=stamp()
 const horn=pennant(),glider=createGlider()
 rider.root.add(glider.root)
 rider.tips=glider.tips
 rider.root.getObjectByName('Mask').add(horn)
 const hoops=ROUNDS.map(p=>{
  const root=model.clone()
  root.position.set(p.x,p.y,-p.s)
  const badge=faceSign('0'+(p.id+1),'#122539','#fff4dc',5.51,3.8,{width:320,height:208,line:true})
  badge.position.set(0,13.07,.03)
  const back=badge.clone();back.rotation.y=Math.PI
  root.add(badge,back);folder.add(root)
  return root
 })
 scene.add(folder)
 function update(g,time,dt){
  glider.update({time,dt,deploy:g.flight?.wing??0,bank:g.flight?.bank??0,speed:g.lead.v})
  horn.visible=g.unicorn||g.rings===UNICORN
  const f=g.flight,a=g.lead
  folder.visible=!!f&&!g.ipo&&f.stage!=='land'
  if(!folder.visible)return
  for(const p of ROUNDS){
   const o=hoops[p.id]
   const d=Math.hypot(a.x-p.x,a.y-p.y,a.s-p.s)
   o.visible=!stamped(g,p.id)&&d<409
   if(o.visible){
    const scale=1+Math.sin(time*2.7+p.id)*.017
    o.scale.setScalar(scale)
    for(let i=4;i<8;i++)o.children[i].rotation.z=time*.55+i*TAU*.25
   }
  }
 }
 return update
}
export function flightCamera(cam){
 let prev=null
 return function follow(g,dt,{azimuth,elevation,wide},reduce){
  const a=g.lead,f=g.flight
  if(!f){prev=null;return}
  const up=ease(clamp((f.height-1.6)/15))
  const upright=clamp((1.26-cam.aspect)/.81)
  const reach=7.68+3.46*upright+(wide?3.15:0)+g.boost*.72
  const pitch=clamp(.373+elevation-.17*a.pitch,.06,1.22)
  const cut=!prev||prev.a!==a||dt<=0||Math.abs(a.s-prev.s)>11
  if(cut)prev={a,s:a.s,yaw:a.yaw,y:a.y,tilt:a.pitch}
  const diff=a.yaw-prev.yaw
  prev.yaw+=Math.atan2(Math.sin(diff),Math.cos(diff))*(1-Math.exp(-11*dt))
  prev.s=a.s
  prev.y=mix(prev.y,a.y,1-Math.exp(-13*dt))
  prev.tilt=mix(prev.tilt,a.pitch,1-Math.exp(-5.1*dt))
  const yaw=prev.yaw+azimuth
  const dx=Math.sin(yaw),dz=Math.cos(yaw)
  const h=reach*Math.sin(pitch),back=reach*Math.cos(pitch)
  const y=prev.y+1.26
  const pos=V(a.x+dx*back,y+h,-a.s+dz*back)
  if(Math.abs(bridgeLine(pos.x)+pos.z)<22)pos.y=Math.min(pos.y,ground(a.s)+37.7)
  const target=V(a.x-dx*8,y+1.07+prev.tilt*4.24-(h-1.35)*5.82/reach,-a.s-dz*8)
  const from=cam.quaternion.clone(),start=cam.position.clone()
  cam.position.copy(pos);cam.lookAt(target)
  cam.translateZ(1.5)
  const room=boomRoom(a,cam.position.x,-cam.position.z)
  if(room<1)cam.position.lerp(V(a.x,a.y+1.26,-a.s),1-room)
  if(Math.abs(bridgeLine(cam.position.x)+cam.position.z)<23){
   cam.position.y=Math.min(cam.position.y,ground(a.s)+36.7)
  }
  if(!reduce)cam.rotateZ(a.lean*.197)
  cam.quaternion.slerp(from,1-up)
  cam.position.lerp(start,1-up)
  cam.fov=mix(cam.fov,58+14*upright+g.boost*5+27*(1-room),up)
  cam.updateProjectionMatrix()
  cam.updateMatrixWorld()
 }
}
