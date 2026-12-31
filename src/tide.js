import {STEP,END,RAMP,SEA,ground,baseY,clamp,mix,ease} from './course.js'

import {underwriter} from './sponsor.js'

const {sin,cos,hypot,atan2,abs}=Math
const center=1235
const across=[
 ['sf',0,1166,'San Francisco','#56ebe4','City'],
 ['undertow',-89,1187,'Undertow','#ff8a36','West Wharf'],
 ['hands',-87,1288,'The skiff','#62e7ff','Moon Bridge'],
 ['jin',0,1331,'Jin Lake','#ff92b0','Peach blossoms'],
 ['fair',87,1288,'Lantern Fair','#ffca45','Sky Market'],
 ['fetch',89,1187,'Fetch','#a9ee64','Lantern Court']
]
export const DOCKS=across.map(([id,x,s,label,color,town])=>({id,x,s,label,color,town}))
export function gates(destinations){
 return DOCKS.flatMap(d=>{
  const ids=d.id==='sf'?['sf']:destinations.filter(p=>gateway(p.id)===d.id).map(p=>p.id)
  return ids.length?[{...d,primary:ids.includes(d.id)?d.id:ids[0],stops:ids.length}]:[]
 })
}
const transfer={homebound:'jin',soundings:'undertow',coast:'undertow',breach:'fetch',city:'sf'}
export function gateway(id){
 if(id?.startsWith('fair/'))return 'fair'
 return transfer[id]??id
}
export const bearing=(a,b)=>atan2(b.x-a.x,b.s-a.s)
export const distance=(a,b)=>hypot(a.x-b.x,a.s-b.s)
const interpolate=(v,w,k)=>mix(v,w,1-Math.exp(-k*STEP))
const wrap=v=>atan2(sin(v),cos(v))
export function board(g,gates,from){
 const gate=gates.find(d=>d.id===from)
 const lead=g.lead
 const dir=gate?bearing(gate,{x:0,s:center}):0
 const x=gate?gate.x+19*sin(dir):0,s=gate?gate.s+19*cos(dir):center-17
 g.bay={gates,dir,view:dir,turn:0,from:gate?.id,route:null,arrived:null,leaving:false,wake:[]}
 Object.assign(lead,{x,s,y:SEA+.47,v:0,vs:0,vx:0,vy:0,pitch:0,yaw:-dir,lean:0,hit:0,air:0,jump:false})
 g.fuel=100;g.boost=0;g.drift=0;g.destination=-1
}
// The race ferry sails the same stretch of water as the free boat.
// Let it motor to the lake, or take the helm anywhere along the way.
export function onward(g,docks,lake){
 board(g,docks,'sf')
 g.bay.liner=lake?'jin':'bay'
 g.bay.whaleRun=true
}
export const PIER=END-37
export function onPier(g){
 const a=g.lead
 return g.free&&!g.bay&&!g.flight&&!g.buyout&&a.s>=PIER&&Math.abs(a.x)<9.7&&a.vs>1
}
const ramp=RAMP.find(r=>r.final)
const lip=ground(END)+ramp.rise,launchSpeed=38,gravity=17.9,airtime=3
const climb=(SEA+.431-lip)/airtime+.5*gravity*airtime
// Continue the last drive onto the pier, over the moving ferry and out
// onto the bay. The boat opens under the chair while it is in flight.
export function express(g,docks,start){
 board(g,docks,'sf')
 const {lead,tick}=start
 const a=g.lead
 Object.assign(a,lead,{jump:false,hit:0,lean:0,air:0})
 g.time=tick*STEP;g.tick=tick
 const run=2*(END-a.s)/(launchSpeed+a.vs)
 g.bay.launch={x:a.x,s:a.s,v:a.vs,yaw:wrap(a.yaw),tick,run}
 g.bay.deploy=0
}
function leap(g){
 const a=g.lead,b=g.bay,f=b.launch
 const t=(g.tick-f.tick)*STEP,air=t-f.run
 const u=clamp(t/f.run)
 a.x=f.x*(1-ease(u))
 a.vx=-6*f.x*u*(1-u)/f.run
 a.v=a.vs=mix(f.v,launchSpeed,u)
 a.s=f.s+(a.v+f.v)*.5*Math.min(t,f.run)+launchSpeed*Math.max(0,air)
 a.yaw=f.yaw*(1-ease(u))
 b.dir=-a.yaw;b.view=b.dir
 g.boosting=air<.8
 g.boost=clamp((1.37-air)*1.6)*clamp(t*4)
 if(air<0){
  a.y=baseY(a.s,a.x)+ramp.rise*clamp(1-(END-a.s)/ramp.run)
  a.pitch=Math.atan((ground(a.s+.5)-ground(a.s-.5))+ramp.rise/ramp.run*clamp(1+(a.s-END+ramp.run)/3))
  return
 }
 if(!a.jump)cue(g,'takeoff')
 const dt=Math.min(air,airtime)
 b.deploy=ease(clamp((dt-.42)/1.21))
 a.air=dt;a.jump=true;a.vy=climb-gravity*dt
 a.y=lip+dt*(climb-gravity*dt*.5)
 a.pitch=.28*clamp(a.vy*.08,-1,1)
 if(air>=airtime){
  a.air=0;a.jump=false;a.vy=0
  b.splash=g.time;b.splashS=a.s
  cue(g,'splash')
  b.launch=null
 }
}
function cue(g,kind){
 const {x,s,y}=g.lead
 g.events.push({kind,x,s,y,id:++g.lastEvent,t:g.time})
}
export function berth(docks,id){
 return docks.find(k=>k.activities?.includes(id)||k.id===gateway(id))
}
export function select(g,id,in3d=false){
 const b=g.bay,dock=berth(b.gates,id)
 if(!dock||b.leaving)return false
 b.arrived=null
 b.liner=null
 b.route={id,dock,in3d:in3d&&id.startsWith('fair/')}
 return true
}
export function nearest(g){
 const {gates,dir}=g.bay
 if(g.bay.launch)return gates.find(k=>k.id==='jin')??gates.find(k=>k.id!=='sf')??gates[0]
 let front=null,closest=null,rank=Infinity,min=Infinity
 for(const d of gates){
  const dist=distance(g.lead,d)
  const angle=wrap(bearing(g.lead,d)-dir)
  if(dist<min){min=dist;closest=d}
  const grade=abs(angle)+Math.min(.6,dist/235)
  if(grade<rank){rank=grade;front=d}
 }
 return min<15?closest:front
}
export function sail(g,input){
 const b=g.bay,a=g.lead
 if(b.leaving||b.arrived)return
 g.time=++g.tick*STEP
 const t=g.time
 if(b.launch)return leap(g)
 underwriter(g)
 let gas=input.gas||0,steer=input.steer||0
 if(abs(steer)>.14||gas<-.1||input.brake)b.route=b.liner=null
 if(b.liner){
  if(a.s<1266)gas=Math.max(.62,gas)
  else if(b.liner==='jin')select(g,'jin')
  else b.liner=null
 }
 let target=gas<0?gas*10.8:gas*24
 let bank=b.dir
 if(b.route){
  const mark=b.route.dock
  const to=wrap(bearing(a,mark)-b.dir)
  bank+=clamp(to,-2.62*STEP,2.62*STEP)
  steer=clamp(to*1.6,-1,1)
  target=clamp(distance(a,mark)*.88,14,34)*clamp(cos(to)*1.44)
 }else{
  bank+=steer*STEP*(2.08-clamp(abs(a.v)/38)*.7)*(a.v<-.87?-1:1)
 }
 b.dir=wrap(bank)
 b.turn=interpolate(b.turn,steer,7)
 b.view=wrap(b.view+wrap(b.dir-b.view)*.083)
 const surge=!!input.boost&&!input.brake&&gas>=0&&(!b.route||target>19)
 g.steer=b.turn;g.braking=!!input.brake;g.boosting=surge
 g.boost=interpolate(g.boost,surge?1:0,7)
 a.v=interpolate(a.v,input.brake?0:surge?39:target,input.brake?6.86:target||surge?2.19:1.75)
 a.vx=interpolate(a.vx,sin(b.dir)*a.v,9)
 a.vs=interpolate(a.vs,cos(b.dir)*a.v,9)
 const x=a.x+a.vx*STEP,s=a.s+a.vs*STEP
 a.x=clamp(x,-133,133)
 a.s=clamp(s,1158,1371)
 if(x!==a.x||s!==a.s){
  if(x!==a.x)a.vx=0
  if(s!==a.s)a.vs=0
  a.v*=.972
 }
 const force=clamp(abs(a.v)/24)
 const wave=sin(t*3.2+a.s*.197)*.078+sin(t*2.7+a.x*.33)*.043
 a.y=SEA+.431+.102*force+wave
 a.yaw=-b.dir;a.pitch=.033*sin(t*3.2+a.s*.197)+force*.081
 a.lean=-b.turn*.28*force+.021*cos(t*4.05)
 if(g.tick%5===0)b.wake[(g.tick/5-1)%41]={x:a.x,s:a.s,t,c:cos(b.dir),q:sin(b.dir),force}
 for(const d of b.gates){
  if(distance(a,d)>5.49)continue
  if(b.route&&d!==b.route.dock)continue
  b.arrived={door:d.id,id:b.route?.id??d.primary??d.id}
  if(b.route?.in3d)b.arrived.in3d=true
  break
 }
}

export function mooring(g){
 if(!g.free||g.bay)return null
 const {x,s,yaw}=g.lead
 const seat=g.flight?{x:-3,s:1012,yaw:0}:{x,s,yaw}
 return {...seat,tick:g.tick,fuel:g.fuel,rings:g.rings,score:g.score,breaks:g.breaks,
  pivots:g.pivots,destination:g.destination,restore:[...g.restore??[]]}
}
export function disembark(g,seat){
 if(!seat)return
 const {x,s,yaw}=seat
 g.tick=seat.tick;g.time=g.tick*STEP
 for(const k of ['score','fuel','rings','breaks','pivots','destination'])g[k]=seat[k]
 g.restore=new Map(seat.restore);g.taken=new Set(g.restore.keys())
 const raised=Math.abs(x)>9.7&&Math.abs(x)<33&&Math.abs((s+32)%64-32)>8
 Object.assign(g.lead,{x,s,yaw,y:ground(s)+(raised?.16:0),v:0,vs:0,vx:0})
}
