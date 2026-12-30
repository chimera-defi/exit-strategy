import {clamp,ground,mix,ease} from '../course.js'
import {wallRoom,rampSlope} from './streets.js'

const {sin,cos,abs,min,max,atan,atan2,tan}=Math
const cameras=new WeakMap()
const rad=Math.PI/180
const arc=t=>atan2(sin(t),cos(t))
const follow=(rate,dt)=>-Math.expm1(-rate*dt)

// A slow chair can face the curb while the chopper hovers over the street.
// Swing the camera arm before solving walls and ramp clearance. At speed,
// favor the road. Keep the driver's own look gesture independent of the hunt.
function spot(view,a,g,dt,upright,azimuth) {
  const c=g.buyout
  const last=view.spot||0
  if(!c && !last)return 0
  let target=0
  if(c && !g.flight){
    const b=c.shark
    const bearing=atan2(a.x-b.x,b.s-a.s)
    const gap=arc(bearing-view.yaw)
    const slow=1-clamp(view.speed/19)
    const arcWeight=1-ease(clamp((abs(gap)-1.12-.65*slow)/.8))
    const phase=ease(clamp(c.age/.94))*(c.result?1-ease(clamp((c.age-c.done)/1.32)):1)
    const influence=(.24+.69*upright)*(.76+.24*slow)
    const bound=.76+.68*slow
    target=clamp(gap,-bound,bound)*arcWeight*phase*influence
    target=mix(target,last,ease(clamp(abs(azimuth)/.24))*phase)
  }
  const limit=1.44*dt
  view.spot=dt?last+clamp((target-last)*follow(6,dt),-limit,limit):target
  return view.spot
}

// The arm follows the chair, with an independent orbit for looking up
// intersections. Visual state belongs to this lens and leaves the ride alone.
export function cruiseCamera(camera,g,dt,{azimuth=0,elevation=0,wide=false}={}) {
  const a=g.lead
  let view=cameras.get(camera)
  const cut=!view||view.lead!==a||dt<=0||abs(a.x-view.x)+abs(a.s-view.s)>15
  if(cut){
    view={lead:a,tilt:0,yaw:a.yaw,y:a.y,reach:Infinity,speed:abs(a.v),boost:g.boost}
    cameras.set(camera,view)
  }
  view.x=a.x
  view.s=a.s
  view.yaw+=arc(a.yaw-view.yaw)*follow(14,dt)
  view.y=mix(view.y,a.y,follow(a.air?15:24,dt))
  view.speed=mix(view.speed,abs(a.v),follow(5,dt))
  view.boost=mix(view.boost,g.boost,follow(6,dt))

  const upright=clamp((1.28-camera.aspect)/.85)
  const yaw=view.yaw+azimuth+spot(view,a,g,dt,upright,azimuth)
  const q=sin(yaw),c=cos(yaw)
  const moving=clamp(view.speed/24)
  const length=5.45+.56*moving+.26*view.boost+.53*upright+(wide?1.6:0)
  const angle=clamp(.325+.086*upright+elevation,.044,1.3)
  const reach=cos(angle)*length
  const shoulder=a.y+1.02
  // The wheel centreline is already inset from the facades. Let the lens
  // reach a little farther out than the chair while keeping a clear sightline.
  const room=wallRoom(a,q,c,reach)
  view.reach=min(room,mix(view.reach===Infinity?room:view.reach,reach,follow(5,dt)))
  let back=view.reach
  const squeeze=clamp(1-back/reach)
  const hill=ground(a.s-c*back)-ground(a.s)
  const lift=sin(angle)*length+hill*.91+3.16*squeeze**1.4
  // A low orbit downhill should still look over the footrests.
  let height=max(-.44,.46+hill,view.y-a.y+lift)

  // Swing up around the rider's face when a jump blocks the view.
  // Leave the user's azimuth alone and let the arm swing gently back.
  const atFace=height-.48
  const pitch=atan2(atFace,back)
  const rise=max(0,atan(rampSlope(a,q,c,back))-pitch)
  view.tilt=max(rise,mix(view.tilt,rise,follow(8,dt)))
  if(view.tilt>1e-5){
    const t=min(1.562,pitch+view.tilt)
    const radius=Math.hypot(back,atFace)
    back=min(back,radius*cos(t))
    height=.48+radius*sin(t)
  }

  // A low ceiling behind the player would make a simple zoom bury the lens
  // in the tail. With open sky the arm can rise and keep its heading instead.
  const fov=53+18*upright+2.3*view.boost
  const aim=atan((.244-.121*upright+.03*moving)*tan(.5*fov*rad))*(1-squeeze*.65)
  camera.position.set(a.x+q*back,shoulder+height,-a.s+c*back)
  camera.rotation.set(-atan2(height,back)+aim,yaw,0,'YXZ')
  camera.fov=fov
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld()
  return camera
}
