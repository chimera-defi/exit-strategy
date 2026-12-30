import {clamp,SEA,ground} from './course.js'
import {orbit} from './sidePhoto.js'
import {wallRoom} from './cruise/streets.js'
import {ORIGIN} from './allHands.js'

// Each format uses the same long edge in print. The preview and print
// draw the same rectangular slice of the world, even after phone rotation.
export const formats=[
 [1920,1080,'Wide'],[1440,1800,'Cover'],[1600,1600,'Square'],[1080,1920,'Story']
]
export const limits=[.28,3.8]
export function front(g){
 if(g.ipo?.wing>.8)return [2.77,.091,.76,-.065]
 if(g.ipo?.water)return [2.53,.145,.83,-.032]
 const clock=g.bay?.meeting
 const back=g.flight||g.bay&&!clock
 return [clock?0:back?-.27:2.55,clock?1.06:back?.184:.095,1,back?0:-.049]
}
export function cameraPose(cam,g,seat,lens){
 const [,turn,angle,zoom,tilt]=lens
 const a=g.lead,table=g.bay?.meeting
 const x=table?0:seat.x,s=table?ORIGIN:-seat.z
 const height=table?SEA:seat.y+(g.flight?1.73:g.bay?1.19:1.04)
 const yaw=turn+(table?0:a.yaw)
 const q=Math.sin(yaw),c=Math.cos(yaw)
 const pitch=table?Math.max(.09,angle):angle
 const sky=g.flight?.wing??0
 const base=table?108:g.bay?7.34:4.43+sky*7.72
 const range=base/zoom
 const d=range*Math.cos(pitch)
 const dy=range*Math.sin(pitch)
 if(g.track){
  const shot=orbit(g,x,s,height,q,c,dy,d)
  cam.position.set(shot.x,shot.y,-shot.s)
 }else{
  let travel=d
  if(!g.bay&&sky<.1&&s>12&&s<1065){
   const reach=wallRoom({x,s},q,c,d)
   // Pull the boom in, then raise it at a curb to leave room for the face.
   travel=Math.min(d,Math.max(.12,reach-.1))
  }
  const z=-s+travel*c
  const deck=-z>1100?SEA:ground(-z)
  const lift=Math.sqrt(Math.max(0,1.29**2-travel**2))
  const y=Math.max(deck+.13,height+(lift>0&&travel!==d?Math.max(lift,dy):dy))
  cam.position.set(x+travel*q,y,z)
 }
 cam.up.set(0,1,0)
 cam.lookAt(x,height,-s)
 cam.rotateZ(tilt)
 cam.fov=table?43:g.bay?43:37+sky*8
 if(cam.aspect<1)cam.fov+=15*(1-cam.aspect)
 cam.updateProjectionMatrix()
 cam.updateMatrixWorld()
}
function heading(g){
 if(g.track)return g.gongs==null?'SERIES B':'DEMO DAY'
 if(g.ipo)return g.ipo.roll?'BARREL ROLL':'GOING PUBLIC'
 if(g.bay?.meeting)return 'ALL HANDS'
 if(g.flight)return g.flight.salute!=null?'FIRST LIGHT':'SKY HIGH'
 if(g.bay)return g.bay.whale?'WHALE WATCH':'ALL ABOARD'
 if(g.buyout)return 'SHARK MONEY'
 if(g.duel)return 'HOSTILE TAKEOVER'
 if(g.free)return 'FREE RIDE'
 if(g.lead.s<12)return 'PUNCH OUT'
 if(g.lead.s>1060)return 'LAST CALL'
 if(g.pivot)return 'THE PIVOT'
 if(g.lead.air)return 'UP IN THE AIR'
 if(g.line.length===5)return 'FULL PAYROLL'
 if(g.boost)return 'BURN RATE'
 return 'RUNWAY CAPITAL'
}
const milk='#fff0ce',coal='#0c1925',hot='#fa5323'
export function cover(p,w,h,g,playable,night){
 const u=Math.min(w,h)/1000
 const W=w/u,H=h/u
 p.save()
 p.scale(u,u)
 p.fillStyle=milk
 for(const [x,y,a,b] of [[0,0,W,13],[0,0,13,H],[0,H-13,W,13],[W-13,0,13,H]])p.fillRect(x,y,a,b)
 const label=(title,x,y,size,color,align='left',type='Barlow',max=900)=>{
  p.fillStyle=color
  p.textAlign=align
  p.font=(type==='Barlow'?'italic 900 ':'bold ')+size+'px '+type
  p.fillText(title,x,y,max)
 }
 const shade=p.createLinearGradient(0,H-212,0,H)
 shade.addColorStop(0,'#03091600');shade.addColorStop(1,'#030916d6')
 p.fillStyle=shade;p.fillRect(13,H-212,W-26,199)
 p.save()
 p.translate(28,32);p.rotate(-.048)
 p.fillStyle=hot
 p.fillRect(0,0,365,81)
 label('EXIT STRATEGY',16,64,69,milk,'left','Barlow',329)
 p.restore()
 p.fillStyle=coal
 p.fillRect(W-255,30,224,43)
 label(night?'SF  /  AFTER HOURS':'SF  /  DAY SHIFT',W-143,60,21,milk,'center','Arial')
 p.save()
 p.translate(46,H-45);p.rotate(-.037)
 p.shadowColor='#030916bc';p.shadowOffsetY=3*u;p.shadowBlur=6*u
 label(heading(g),0,0,106,milk,'left','Barlow',W-505)
 p.restore()
 const text=playable?'PLAY AT '+g.time.toFixed(2)+'s':g.bay?'THE BAY':'SAN FRANCISCO'
 const col=playable?'#72ffd5':milk
 p.fillStyle=col;p.fillRect(W-391,H-136,349,62)
 label(text,W-216,H-87,50,coal,'center','Barlow',320)
 label(playable?'Open this JPG in Exit Strategy':'RUNWAY CAPITAL   /   CA',W-42,H-40,21,milk,'right','Arial',353)
 p.restore()
}
