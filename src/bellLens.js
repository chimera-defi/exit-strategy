import * as T from 'three'
import {bridgeLine} from './airmail.js'
import {SEA,clamp,mix} from './course.js'
import {PIER} from './tide.js'
import {ramp,line,height,SPLASH,LIFT,STRIKE,BLUE,BELL,bellX,bellY} from './bellLine.js'

const {sin,cos,min,abs,PI}=Math
const vec=(...a)=>new T.Vector3(...a)
const travel=(p,h)=>vec(p.x,h,-p.s)
const track=d=>line(d).dir
const under=(p,h)=>Math.abs(bridgeLine(p.x)+p.z)<24&&h<39

// Start on the ordinary chase boom. The frame widens as five more boats
// unfold, then banks into the V. Position follows the same route at every
// framerate. Players can use the wide camera for more peripheral vision.
export function takeoverView(cam,g,ending){
 const h=g.buyout.shark,m=g.ipo
 const p=cam.aspect<1
 const u=ramp(g.time-m.at+ending,0,2.7)
 // We can be miles away when the other pilot rings the bell. Cut to
 // his cockpit as he banks out of the zeppelin and laughs at the camera.
 const x=h.x,y=h.y,z=-h.s
 const yaw=h.yaw+mix(-.58,.51,u)
 const r=mix(p?36:31,p?13.5:9.2,u)
 cam.position.set(x-sin(yaw)*r,y+mix(-4.3,1.87,u),z-cos(yaw)*r)
 cam.up.set(0,1,0)
 cam.lookAt(x+cos(yaw)*(p?0:3.37)*u,y+mix(5,p?-2.18:.12,u),z-sin(yaw)*(p?0:3.37)*u)
 cam.fov=mix(p?68:54,p?53:42,u)
 cam.updateProjectionMatrix()
}
export function raceLens(cam,g,ending,wide,reduce){
 const a=g.lead,m=g.ipo,d=m.d,p=cam.aspect<1
 if(m.result==='private')return takeoverView(cam,g,ending)
 if(d<PIER)return
 const earlier=cam.position.clone(),q=cam.quaternion.clone(),lens=cam.fov
 const air=ramp(d,LIFT-28,LIFT+72),skip=ramp(d,SPLASH-48,SPLASH)
 const lift=ramp(d,BLUE-46,BLUE+6)*(1-ramp(d,BLUE+32,BLUE+74))
 const rise=ramp(d,PIER+30,PIER+60)*(1-ramp(d,SPLASH-48,SPLASH+5))
 const hit=ramp(d,STRIKE-110,STRIKE-31)
 const arms=wide?4.7:0
 const dist=mix(p?24.1:20,p?27.8:19.2,air)+arms-4*rise
 const tilt=mix(p?10.7:8.6,p?13.4:7.8,air)-3.35*lift
 const heading=track(d-5)
 const dx=cos(heading),ds=-sin(heading)
 const edge=(p?1.42:4.7)*(1-air)-m.turn*3.82*(1-hit)
 const here=vec(a.x+ds*dist+edge*dx,a.y+tilt+1.6*rise+arms*.41,-a.s+dx*dist-edge*ds)
 const path=line(d+6,m.lane)
 const change=height(d+14)-height(d)
 const look=travel(path,a.y+1.9+change*.45+lift*6.4+2.56*rise)
 if(d<SPLASH)look.lerp(vec(a.x,a.y+1.32+rise*2.7,-a.s-4),1-skip)
 const goal=vec(bellX(m.struck??g.time),bellY(m.struck??g.time),-BELL.s)
 const end=m.stage==='finish'?g.time-m.at+ending:0
 const tiltUp=ramp(d,STRIKE-153,STRIKE-62)*(1-ramp(d,STRIKE-38,STRIKE-3))
 look.y+=tiltUp*(p?5.8:4.6)
 if(hit){
  // Clear the bell's mouth as the camera passes the hit plane.
  const orbit=ramp(d,STRIKE-36,STRIKE)
  here.x+=orbit*(reduce?9:15)
  here.y-=orbit*12.7
  look.x=mix(look.x,goal.x,.22*hit)
 }
 if(end>0){
  const turn=ramp(end,.02,reduce?3.5:2.34)
  const angle=mix(0,PI*(p?.94:.92),turn)
  const push=ramp(end,.13,reduce?3.5:2.47)
  const radius=mix(dist,p?5.46:4.98,push)
  const x=a.x+sin(angle)*radius+(reduce?9:15)*(1-turn)
  const y=mix(a.y+tilt-12.7,a.y+(p?1.87:1.55),turn)
  const z=-a.s-cos(angle)*radius
  here.set(x,y,z)
  look.lerp(vec(a.x-(p?0:1.64)*turn,a.y+mix(1.11,p?.14:1.43,turn),-a.s),ramp(end,0,.62))
 }
 if(under(here,a.y-SEA)){
  const scale=clamp((abs(bridgeLine(here.x)+here.z)-14)/10)
  here.y=mix(min(here.y,SEA+38.5),here.y,scale)
 }
 const show=ramp(d,PIER,PIER+34)
 cam.up.set(0,1,0);cam.position.copy(here)
 cam.lookAt(look)
 cam.rotateZ(reduce?0:-m.turn*.19*(1-hit))
 cam.quaternion.slerp(q,1-show)
 cam.position.lerp(earlier,1-show)
 const fov=mix((p?73:57)+clamp(g.boost)*5.5+lift*5+2*air,p?56:40,ramp(end,.62,2.78))
 cam.fov=mix(lens,fov,show)
 cam.updateProjectionMatrix()
}
