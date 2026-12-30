import {STEP as dt,clamp,mix,ground,baseY,slope,rampAt} from '../course.js'
import {slide} from './streets.js'
export {cruiseCamera} from './camera.js'

const {sin,cos,abs,sign,atan,min,max}=Math
const approach=(n,want,rate)=>n+clamp(want-n,-rate*dt,rate*dt)
const settle=(n,want,rate)=>mix(n,want,-Math.expm1(-rate*dt))
function stick(v) {
  const x=clamp((abs(v)-.06)/.94)
  return sign(v)*x*(.68+.32*x)
}

export function startCruise(g) {
  const s=26,v=3.4
  Object.assign(g.lead,{s,x:0,y:ground(s),v,vx:0,vs:v,vy:0,slip:0,yaw:0,
    lean:0,pitch:atan(slope(s)),air:0,jump:false,hit:0})
  Object.assign(g,{free:true,time:0,tick:0,steer:0,drift:0,braking:false,
    fuel:100,boost:0,boosting:false,airtime:0,slam:0,lastWall:-10})
  return g
}

function wheels(g,a,x,s,facing,side) {
  const ramp=rampAt(a.s,a.x)
  const low=abs(a.x)<12?baseY(a.s,a.x):ground(a.s)
  const deck=ramp?ramp.rise/ramp.run:0
  const road=low+(ramp?deck*(a.s-ramp.s+ramp.run):0)
  const grade=slope(a.s)+deck
  if(a.air)a.air+=dt
  else {
    const prev=rampAt(s,x)
    if(prev&&a.s>prev.s&&a.vs>4){
      // A slow roll off the lip has less pop than a full-bore launch.
      a.jump=true
      a.air=dt
      a.vy=2.1+min(4.9,a.vs*.176)
    }else if(a.y>road+.25){
      a.air=dt
      a.vy=0
    }else a.y=road
  }
  if(a.air) {
    a.vy-=17.9*dt
    a.y+=a.vy*dt
    g.airtime+=dt
    if(a.y<=road){
      a.y=road
      a.air=a.vy=0
      a.jump=false
    }
  }
  const pitch=a.air?clamp(a.vy*.033,-.31,.27)*sign(a.v):atan(grade*facing)
  const bank=g.steer*clamp(a.v/13,-1,1)*(.205+.135*g.drift)
  a.pitch=settle(a.pitch,pitch,19)
  a.lean=settle(a.lean,bank-(a.air?0:atan(grade*side)),12)
}

export function cruiseStep(g,input={}) {
  const a=g.lead
  const {s,x}=a
  const gas=stick(input.gas||0),turn=stick(input.steer||0)
  const speed=abs(a.v)
  g.time=++g.tick*dt
  g.slam=max(0,g.slam-dt)
  a.hit=max(0,a.hit-2.65*dt)
  g.steer=settle(g.steer,turn,turn?14:20)
  g.braking=!!input.brake
  const drift=g.braking&&abs(g.steer)>.18&&speed>3&&!a.air
  g.drift=settle(g.drift,+drift,drift?10:7)
  g.boosting=!!input.boost&&!g.braking&&gas>=0&&g.slam<=0&&g.fuel>(g.boosting?0:9)
  g.boost=settle(g.boost,+g.boosting,14)
  g.fuel=clamp(g.fuel+(g.boosting?-19:drift?18:8)*dt,0,100)

  // Swivel around the stem, including at a standstill and while reversing.
  // Local -Z is forward. Street distance s increases down the hill.
  const rate=2.54-1.29*clamp(speed/29)+.85*g.drift
  const delta=-g.steer*rate*(a.air?.53:1)*dt
  a.yaw+=delta
  const c=cos(a.yaw),q=sin(a.yaw),grade=-slope(s)*c
  const old=a.v
  a.v=old*cos(delta)-a.slip*sin(delta)
  a.slip=old*sin(delta)+a.slip*cos(delta)
  const grip=a.air?.8:16-12.5*g.drift
  a.slip*=Math.exp(-grip*dt)

  if(!a.air){
    if(g.braking)a.v=approach(a.v,0,23-9*g.drift)
    else if(g.boosting)a.v=approach(a.v,28+10*grade,a.v<0?31:21)
    else if(gas) {
      const target=gas*(gas>0?16.8+10*grade:8.2-5*grade)
      const rate=a.v*gas<0?23:speed>abs(target)?9:gas>0?13+grade*9:10
      a.v=approach(a.v,target,rate)
    }else a.v=approach(a.v,0,2.1+.125*speed-4*grade*sign(a.v))
  }

  a.vx=-q*a.v+c*a.slip
  a.vs=c*a.v+q*a.slip
  const impact=slide(a,dt)
  if(impact){
    a.v=-q*a.vx+c*a.vs
    a.slip=c*a.vx+q*a.vs
    if(impact>3){
      a.hit=max(a.hit,clamp(impact/17))
      g.lastWall=g.time
      g.slam=max(g.slam,.18*a.hit)
    }
  }
  wheels(g,a,x,s,c,q)
  return g
}
