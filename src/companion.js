import * as T from 'three'
import {clamp,ease,mix} from './course.js'

const {sin,cos,abs}=Math

export function feathers(stamps,local=false){
 const wing=local?stamps.has('city/palace'):stamps.has('line/tern')||stamps.has('hands/wing')
 const fair=local?stamps.has('city/hands'):Array.from(stamps).some(id=>id.startsWith('fair/'))
 const whale=stamps.has('city/whale')
 const gold=stamps.has('line/dawn')||wing&&whale&&fair
 return {alive:wing||gold,gold,wing,fair,whale}
}

export function errand(stamps,local=false){
 const {alive,gold,wing,fair,whale}=feathers(stamps,local)
 const done=gold?3:Number(wing)+Number(whale)+Number(fair)
 if(gold)return {done,gold,alive,place:'ride/air',label:'Fly together',text:'Kite turned gold. Show her the skyline.'}
 if(!wing){
  if(local)return {done,alive,place:'ride/palace',label:'The Palace',text:'Screen a film to meet Kite, a paper tern.'}
  return {done,alive,place:'hands',label:'Moon Bridge',text:'Row into Reed Inlet to meet Kite, a paper tern.'}
 }
 if(!whale)return {done,alive,place:'whale',label:'Find Blue',text:'Boost under the whale to win gold tail fins.'}
 if(local)return {done,alive,place:'ride/hands',label:'All Hands',text:'Reach all six desks to turn Kite gold.'}
 return {done,alive,place:'fair',label:'Lantern Fair',text:'Win a game at the fair to turn Kite gold.'}
}

// Use the local contact point on the moving extinguisher. After takeoff
// the bird flies in the chair's direction of travel, so a spin or a barrel
// roll doesn't swing the wings through the pavement.
export function flightLine(body,perch){
 const foot=new T.Vector3(),air=new T.Vector3(),pose=new T.Vector3()
 const grip=new T.Quaternion(),level=new T.Quaternion()
 const angles=new T.Euler(0,0,0,'YXZ')
 return (g,chair,t,intro,end)=>{
  const a=g.lead
  const sky=g.flight?.wing??0
  const speed=clamp(abs(a.v)/31)
  const lift=ease(clamp((abs(a.v)-3.62)/5.65))
  const final=ease(clamp((end-.23)/.95))
  const aboveWater=g.outcome==='swim'?final:0
  const curtain=g.outcome==='landed'?final:0
  const flying=g.outcome==='landed'||g.outcome==='swim'?1:Math.max(sky,lift,clamp(a.air*3))*(1-intro)*(1-final)
  const angle=a.yaw
  const bank=clamp(g.steer,-1,1)
  const sway=sin(t*1.16+.2)
  const cross=g.bay?1.72:1.55
  const right=mix(cross,2.4,sky)+sway*(.26+sky*.17)-bank*.23
  const ahead=.45+1.47*speed+1.03*sky+.46*cos(t*1.3)
  const x=right*cos(angle)-ahead*sin(angle)
  const z=-right*sin(angle)-ahead*cos(angle)
  const y=2.37+.245*sin(t*4)+.42*speed+1.69*sky+.63*aboveWater
  foot.set(perch.x,perch.y,perch.z).applyMatrix4(chair.matrixWorld)
  grip.setFromRotationMatrix(chair.matrixWorld)
  grip.multiply(level.setFromEuler(angles.set(0,0,perch.roll)))
  air.set(a.x+x,a.y+y,-a.s+z)
  level.setFromEuler(angles.set(.12*cos(t*4)+.32*a.pitch,angle-.12*cos(t*1.16),0))
  if(curtain){
   // Pip rotates an entire half turn on the ferry. Come around the
   // outside to hover over the group, looking into the lens.
   pose.setFromMatrixPosition(chair.matrixWorld)
   pose.x-=.93+.156*sway
   pose.y+=2.79+.134*sin(t*4)
   pose.z+=.52
   air.lerp(pose,curtain);air.y+=.51*sin(curtain*Math.PI)
   level.slerp(grip.setFromEuler(angles.set(-.075,Math.PI+.266,.1*sway)),curtain)
  }
  const k=ease(clamp(flying))
  body.position.copy(foot).lerp(air,k)
  body.position.y+=.49*sin(k*Math.PI)
  body.quaternion.copy(grip).slerp(level,k)
  body.scale.setScalar(1+(.93+.49*sky-.77*curtain)*k)
  return {flap:k*clamp(.45+.32*(1-speed)+.18*sway+.15*abs(bank)),bank:k*(.43*bank+.12*sway),perch:1-k}
 }
}

export function travelingFriend(scene,chair,stamps,make,handle,local=false){
 let bird,path,kept,seen=-1
 return (g,t,intro,ending)=>{
  if(seen!==stamps.size){seen=stamps.size;kept=feathers(stamps,local)}
  if(!kept.alive)return
  if(!bird){
   bird=make()
   path=flightLine(bird.root,handle)
   scene.add(bird.root)
  }
  bird.root.visible=!g.bay?.meeting
  if(!bird.root.visible)return
  const pose=path(g,chair,t,intro,ending)
  bird.pose(t,{...pose,gold:kept.gold})
 }
}
