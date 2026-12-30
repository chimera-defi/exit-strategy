import {ground,clamp,ease} from './course.js'
import {bridgeSalute} from './finale/index.js'
import {duration} from './finale/score.js'

export function curtainTime(g,ending,match){
 if(match){
  if(match.phase!=='end'||match.winner<0)return -1
  return match.seats[match.winner].outcome==='landed'?ending:-1
 }
 if(g.ipo?.result==='public')return g.time-g.ipo.at+ending
 if(g.outcome==='landed')return ending
 const at=g.bay?.funded??g.bay?.reunion??g.flight?.salute
 return at==null?-1:g.time-at
}

export function celebration(scene,night){
 let display
 return (seconds,reduce)=>{
  if(seconds>=0&&seconds<duration)display??=bridgeSalute(scene,night)
  display?.(seconds,reduce)
 }
}

// After the three stamps the reward drops you directly above the ferry.
// This is an ordinary glider flight, steerable from the first frame.
export function nightFlight(g){
 const s=1117,h=36
 Object.assign(g.lead,{x:0,s,y:ground(s)+h,v:21,vs:21,air:1,vy:0,pitch:.076,yaw:0})
 Object.assign(g.flight,{stage:'pilot',time:0,wing:1,height:h,salute:g.time,touring:true})
}
export function watchBridge(view,g,reduce){
 const f=g.flight
 if(f?.salute==null||!f.touring||reduce||f.stage!=='pilot')return
 const elapsed=g.time-f.salute
 if(Math.abs(view.azimuth)>.001||Math.abs(view.elevation)>.001||Math.abs(g.steer)>.1){
  f.touring=false
  return
 }
 const scale=1-ease(clamp((elapsed-4.1)/2.3))
 view.elevation=-.178*scale
 view.azimuth=-.13*scale
}
