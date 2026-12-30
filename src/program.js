import {edit} from './cuts.js'
import {challenge} from './reel.js'
import {STOPS} from './tour.js'
import {ground,clamp,mix} from './course.js'

// Burn Rate, the house short. One long press of the accelerator,
// three accidental hires and a well earned swim.
export function program(code,wardrobe){
 const recent=code&&challenge(code)
 const run=(recent||challenge('ES1-vP5HKw')).run
 if(recent){
  const {slides,unicorn,shades}=wardrobe
  Object.assign(run,{slides,unicorn,shades})
 }
 const {score,line,outcome,time}=run
 const info=recent?{title:edit(run).name.toUpperCase(),score,hires:line.length,outcome,time}:null
 return {run,info}
}

export function atPalace(g){
 const p=STOPS[3]
 return g.free&&!g.flight&&!g.buyout&&Math.abs(g.lead.x-p.x)<11&&Math.abs(g.lead.s-p.s)<22
}

export function lobbyView(camera,f){
 const t=clamp((1.58-camera.aspect)/1.12)
 const h=ground(STOPS[3].s)
 const to=camera.position.clone(),rotation=camera.quaternion.clone()
 camera.position.set(mix(35.42,33.32,t),h+mix(2.47,2.641,t),-mix(613.113,608.34,t))
 camera.lookAt(mix(56.2,56.541,t),h+mix(5.02,7.195,t),-mix(608.612,608,t))
 camera.position.lerp(to,1-f)
 camera.quaternion.slerp(rotation,1-f)
 camera.fov=mix(camera.fov,mix(52.5,100,t),f)
 camera.updateProjectionMatrix()
 camera.updateMatrixWorld()
}
