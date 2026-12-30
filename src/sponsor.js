import {STEP,clamp} from './course.js'
import {leap} from './whale/motion.js'

const {cos,sin,abs,hypot}=Math
const crossing=5.2
// A breach stays fixed in world space. Turning the boat or panning the
// camera once the spout appears leaves the animal on its original arc.
function sighting(g){
 const a=g.lead,b=g.bay
 const reach=59+.89*clamp(a.v,0,38)
 const side=sin(b.dir),ahead=cos(b.dir)
 const x=a.x+side*reach,s=a.s+ahead*reach
 if(abs(x)+31*abs(ahead)>141||s<1171+27*abs(side)||s>1359-27*abs(side))return
 if(b.gates.some(d=>abs((x-d.x)*side+(s-d.s)*ahead)<14&&hypot(x-d.x,s-d.s)<46))return
 return {x,s,side,ahead,dir:b.dir,start:g.tick,u:0,won:false}
}
export function underwriter(g){
 const a=g.lead,b=g.bay
 if(!b.whale){
  if(g.tick<(b.nextBreach??0))return
  b.whale=sighting(g)
  if(!b.whale){b.nextBreach=g.tick+60;return}
 }
 const w=b.whale
 w.u=(g.tick-w.start)*STEP/crossing
 if(w.u>=1){
  b.whale=null;b.nextBreach=g.tick+660
  return
 }
 const dx=w.x-a.x,ds=w.s-a.s
 w.remaining=dx*w.side+ds*w.ahead
 w.lateral=ds*w.side-dx*w.ahead
 // Cross beneath the moving trunk, not the surrounding splash.
 if(w.won||b.route||w.u<.37||w.u>.63)return
 const p=leap(w.u)
 if(abs(w.remaining-p.z)>2.24||abs(w.lateral-p.x)>8.95)return
 if(a.vx*w.side+a.vs*w.ahead<11.2)return
 w.won=true;b.funded=g.time
 g.events.push({kind:'whale',x:a.x,s:a.s,y:a.y,id:++g.lastEvent,t:g.time})
}
export function sponsorTip(g){
 const b=g.bay,w=b.whale
 if(b.funded&&g.time-b.funded<3.6)return 'Whale investor  ·  Gold tail earned!'
 if(!w||w.won||w.u>.61||w.remaining<5||abs(w.lateral)>17)return ''
 // Stop prompting as soon as the remaining window is out of reach.
 if(w.remaining>(.63-w.u)*crossing*39+2)return 'Another whale in a few seconds'
 if(w.u<.39)return 'Whale investor  ·  Boost under the belly!'
 return 'Through the gold ring!'
}
