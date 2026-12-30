import {STEP as dt,ground,rampAt,slope,clamp,mix,ease,END} from './course.js'

const {min,max,sin,cos,abs,hypot,atan2,PI,exp}=Math
const approach=(a,b,k)=>mix(a,b,-Math.expm1(-k*dt))
const arc=t=>atan2(sin(t),cos(t))
const roll=(n,target,k)=>n+arc(target-n)*min(1,k*dt)
const blend=(s,lo,hi)=>ease(clamp((s-lo)/(hi-lo)))

export const ROUNDS=[
 [0,143,36,'First cheque'],[-31,284,46,'Angel round'],[12,443,45,'Series A'],
 [37,605,66,'Series B'],[-24,757,73,'Series C'],[0,951,47,'Series D'],
 [44,1124,33,'Roadshow'],[-23,1313,19,'Opening bell'],[23,1524,21,'Under the bridge']
].map(([x,s,height,name],id)=>({x,s,y:ground(s)+height,id,name}))
export const TICKER=['$0','$1M','$5M','$10M','$25M','$50M','$100M','$250M','$500M','$1B']
export const UNICORN=(1<<ROUNDS.length)-1
export const stamped=(g,i)=>!!(g.rings&1<<i)
export const rounds=g=>ROUNDS.reduce((n,r)=>n+stamped(g,r.id),0)

export function waypoint(g){
 const a=g.lead
 let near=Infinity,next=null
 for(const p of ROUNDS){
  if(stamped(g,p.id))continue
  const x=p.x-a.x,z=p.s-a.s,d=hypot(x,z,p.y-a.y)
  const front=cos(a.yaw)*z-sin(a.yaw)*x
  // Prefer a ring ahead, but keep a missed ring close enough to turn back for.
  const rank=d+min(94,max(0,-front*3))
  if(rank<near){
   near=rank
   next={p,d,delta:p.y-a.y,bearing:arc(atan2(x,z)+a.yaw)}
  }
 }
 return next
}
function note(g,kind,data){
 const a=g.lead
 g.events.push({kind,t:g.time,id:++g.lastEvent,x:a.x,y:a.y,s:a.s,yaw:a.yaw,...data})
}
function check(g){
 const a=g.lead
 for(const p of ROUNDS){
  if(stamped(g,p.id)||abs(p.s-a.s)>4.4||hypot(a.x-p.x,a.y+1-p.y)>11.28)continue
  g.rings|=1<<p.id
  g.fuel=100
  g.flight.surge=.74
  note(g,'round',{index:p.id,count:rounds(g)})
 }
}

// The low path follows the rolling roofline. Updraft over downtown lets a
// player lean on the dive control without burying a wing in a building.
export function floor(x,s){
 const over=abs(x)
 const blocks=blend(s,457,569)*(1-blend(s,837,945))
 const pier=blend(s,1108,1230)
 const wheel=blend(s,310,386)*(1-blend(s,444,526))*blend(over,12,43)
 return 26+33*blocks+13*wheel-14*pier
}
export function bridgeLine(x){return END+420-Math.tan(.12)*(x-85)}
const towers=[[-88,756,34],[93,869,31],[85-Math.cos(.12)*229,bridgeLine(85-Math.cos(.12)*229),24]]
const ceiling=(x,s)=>mix(31,113,blend(abs(bridgeLine(x)-s),28,193))
const extent=s=>128+92*blend(s,1097,1273)
// Push wind and takeoff positions clear before computing any detour. The
// closest point on a segment can then be inside a spire only between its ends.
function deflect(a){
 for(const [x,s,r] of towers){
  const dx=a.x-x,ds=a.s-s,d=hypot(dx,ds)
  if(d>=r)continue
  a.x=x+(d?dx/d:1)*r
  a.s=s+(d?ds/d:0)*r
 }
 return a
}
// Fraction of the desired camera boom that fits between the glider and the
// physical tower. The flight path has another six metres of wing clearance.
export function boomRoom(a,x,s){
 const dx=x-a.x,ds=s-a.s,square=dx*dx+ds*ds
 let reach=1
 if(square<1e-8)return reach
 for(const [cx,cs,r] of towers){
  const vx=cx-a.x,vs=cs-a.s
  const p=(vx*dx+vs*ds)/square
  if(p<=0)continue
  const closest=(vx-p*dx)**2+(vs-p*ds)**2
  const chord=(r-6)**2-closest
  if(chord>0)reach=min(reach,max(0,p-Math.sqrt(chord/square)))
 }
 return reach
}
function crossing(a,b){
 const dx=b.x-a.x,ds=b.s-a.s,d=hypot(dx,ds)
 if(d<1)return
 for(const [x,s,r] of towers){
  const u=clamp(((x-a.x)*dx+(s-a.s)*ds)/(d*d))
  const tx=a.x+dx*u-x,ts=a.s+ds*u-s,h=hypot(tx,ts)
  if(h>=r-.01)continue
  const side=h>.01?tx/h:ds/d,forward=h>.01?ts/h:-dx/d
  return {x:x+(r+4)*side,s:s+(r+4)*forward}
 }
}
// Route the automatic descent around both downtown spires and the bridge.
function approachPath(a,b){
 const legs=[]
 let total=0
 function segment(from,to){
  const avoid=crossing(from,to)
  if(avoid){segment(from,avoid);segment(avoid,to);return}
  const dx=to.x-from.x,ds=to.s-from.s
  const len=hypot(dx,ds)
  total+=len
  legs.push({from,to,len,total,heading:atan2(-dx,ds)})
 }
 segment(deflect({x:a.x,s:a.s}),b)
 return {legs,total}
}
function breeze(a,f){
 const tx=-sin(a.yaw),ts=cos(a.yaw)
 const reach=24+.47*a.v
 const x=a.x+tx*reach,s=a.s+ts*reach
 let to
 if(s>1611||s< -45)to=s>1611?PI:0
 else if(abs(x)>extent(s))to=atan2(Math.sign(x)*1.44,ts>=0?1:-1)
 else for(const [ox,os,r] of towers){
  const dx=ox-a.x,ds=os-a.s,d=hypot(dx,ds)
  const toward=tx*dx+ts*ds
  if(toward<=0||d>reach+r)continue
  const h=atan2(-dx,ds),angle=arc(a.yaw-h)
  const clearance=Math.asin(min(1,(r+5)/d))
  if(abs(angle)<clearance){to=h+(Math.sign(angle)||1)*(clearance+.12);break}
 }
 f.redirect=to!==undefined
 return to
}
function lane(x,s){return s<58||s>1027||abs(x)<21?0:Math.sign(x)*42}
function parking(g,stop){
 const a=g.lead
 const dir=stop?(stop.s>min(a.s,1014)?1:-1):a.s<42?1:a.s>999?-1:Math.sign(cos(a.yaw))||1
 const s0=stop?stop.s-18*dir:a.s+dir*27
 const x=stop?Math.sign(stop.x)*42:lane(a.x,s0)
 const safe=s=>clamp(s,x?69:23,x?1018:1052)
 for(let i=0;i<36;i++){
  const s=safe(s0+(i%2?1:-1)*Math.ceil(i*.5))
  if(abs(s-64*Math.round(s/64))<6||rampAt(s,x)||rampAt(s+dir*4,x))continue
  if(g.objects.some(o=>!o.speed&&!g.taken.has(o.id)&&o.kind!=='hire'&&abs(o.s-s)<o.d/2+3.1&&abs(o.x-x)<o.w/2+1.4))continue
  return {x,s,dir}
 }
 return {x,s:safe(s0),dir}
}
function start(g){
 const a=g.lead,prev=g.flight
 const h=a.y-ground(a.s)
 // Breaking off a landing gains height in place. A ground launch alone
 // aligns with a lane, where the wings need room to open.
 const tx=prev?a.x:lane(a.x,a.s)
 const ts=prev?a.s:a.s+clamp(a.v,0,18)*.22*cos(a.yaw)
 const target=clamp(max(h,36),floor(tx,ts),ceiling(tx,ts))
 const f={
  stage:'lift',time:0,wing:prev?.wing??0,startWing:prev?.wing??0,bank:0,surge:0,vy:0,turn:0,
  x:a.x,s:a.s,h,tx,ts,target,v:max(0,a.v),height:h
 }
 g.flight=f;a.slip=0;a.jump=false
 g.lastLift=g.time
 note(g,'takeoff')
}
export function fly(g,stop=null){
 if(!g.free||g.phase!=='run')return
 if(!g.flight){start(g);return}
 const a=g.lead,f=g.flight
 if(f.stage==='land'&&!stop){
  if(f.height<16||f.wing<.7){start(g);return}
  f.recover=f.height<floor(a.x,a.s)
  f.stage='pilot';f.vy=0;f.time=0;f.surge=0;return
 }
 const t=parking(g,stop)
 const {legs,total}=approachPath(a,{x:t.x,s:t.s-t.dir*9})
 const safe=max(f.height,floor(a.x,a.s))
 const climb=total>10?(safe-f.height)/32:0
 Object.assign(f,{stage:'land',time:0,x:a.x,s:a.s,h:f.height,climb,safe,startWing:f.wing,t,legs,range:total,
  travel:max(.84,total/57)})
}
function lift(g,a,f){
 const up=clamp(f.time/1.76)
 const move=ease(clamp(up*1.94))
 a.x=mix(f.x,f.tx,move)
 a.s=mix(f.s,f.ts,ease(up))
 deflect(a)
 f.height=min(ceiling(a.x,a.s),mix(f.h,f.target,ease(up)))
 f.wing=mix(f.startWing,1,ease(clamp((up-.135)/.56)))
 a.v=mix(f.v,26,ease(up))
 a.pitch=.41*sin(PI*up)
 a.lean*=exp(-dt*11)
 g.boost=sin(PI*up)
 if(up===1){f.stage='pilot';f.time=0}
}
function land(g,a,f){
 const {t}=f
 const over=clamp(f.climb>0?f.time/f.climb:1)
 const k=clamp((f.time-f.climb)/f.travel)
 const down=clamp((f.time-f.climb-f.travel)/1.93)
 const fade=ease(down)
 // Move to the approach, align along the chosen avenue and flare.
 const length=ease(k)*f.range
 const leg=f.legs.find(leg=>length<=leg.total)??f.legs.at(-1)
 const ratio=leg.len>0?clamp(1+(length-leg.total)/leg.len):1
 const prevX=a.x,prevS=a.s
 a.x=mix(leg.from.x,leg.to.x,ratio)
 a.s=mix(leg.from.s,leg.to.s,ratio)+t.dir*9*down*down
 const velocity=hypot(a.x-prevX,a.s-prevS)/dt
 a.v=approach(a.v,velocity,8)
 const aim=t.dir===1?0:PI
 const yaw=f.range>24&&k<.9?leg.heading:aim
 a.yaw=roll(a.yaw,yaw,5)
 a.lean=approach(a.lean,clamp(-arc(yaw-a.yaw)*.27,-.41,.41),6)
 const h=f.climb?mix(f.h,f.safe,ease(over)):f.h
 f.height=min(ceiling(a.x,a.s),max(h,floor(a.x,a.s)*ease(min(1,k*4))))*(1-fade)
 f.wing=(f.climb?mix(f.startWing,1,ease(over)):f.startWing)*(1-ease(clamp((down-.45)/.48)))
 a.pitch=approach(a.pitch,-.32*sin(down*PI),9)
 f.bank=0;g.boost=approach(g.boost,f.range>66&&k<.86?.89:0,8)
 if(down===1){
  g.flight=null
  Object.assign(a,{x:t.x,s:t.s,y:ground(t.s),yaw:aim,lean:0,v:6,vx:0,vs:6*t.dir,vy:0,pitch:Math.atan(slope(t.s)*t.dir),air:0,jump:false,slip:0})
  g.steer=0;g.boost=0;g.boosting=false;g.braking=false
  note(g,'touchdown')
 }
}
function guide(g,a,f,input){
 const gas=clamp(input.gas||0,-1,1)
 g.braking=!!input.brake
 g.boosting=!!input.boost&&!g.braking&&g.fuel>(g.boosting?0:7)
 f.surge=max(0,f.surge-dt)
 g.boost=approach(g.boost,g.boosting?1:g.braking?0:f.surge,10)
 g.fuel=clamp(g.fuel+(g.boosting?-16:gas<-.26?19:6)*dt,0,100)
 const v=g.braking?9:26+g.boost*21-gas*5.2
 a.v=approach(a.v,v,g.braking?5:2.5)
 const turn=clamp(input.steer||0,-1,1)
 const rate=g.braking?2.16:1.42-.29*g.boost
 const previous=a.yaw,to=breeze(a,f)
 g.steer=approach(g.steer,turn,8.5)
 a.yaw=f.redirect?roll(a.yaw,to,4.7):a.yaw-g.steer*dt*rate
 f.bank=approach(f.bank,clamp((previous-a.yaw)/(rate*dt),-1,1),6.6)
 a.lean=.49*f.bank
 const edge=extent(a.s)
 const travel=f.recover?0:a.v*dt
 a.x=clamp(a.x-sin(a.yaw)*travel,-edge,edge)
 a.s=clamp(a.s+cos(a.yaw)*travel,-51,1628)
 deflect(a)
 const high=ceiling(a.x,a.s)
 const low=floor(a.x,a.s)
 f.vy=approach(f.vy,gas*19.7,6)
 // Restore steering straight away on a go-around. Climb vertically to
 // clear the rooftops before taking up forward motion again.
 if(f.recover){
  f.height=min(low,f.height+dt*34)
  f.recover=f.height<low
 }else f.height=clamp(f.height+f.vy*dt,low,high)
 const pitch=Math.atan2(f.vy+a.v*cos(a.yaw)*slope(a.s),a.v)
 a.pitch=approach(a.pitch,clamp(pitch*.68,-.46,.41),6)
 f.wing=approach(f.wing,1,7)
}
export function airStep(g,input={}){
 const a=g.lead,f=g.flight,prev={x:a.x,s:a.s,y:a.y}
 g.time=++g.tick*dt
 a.hit=max(0,a.hit-2.65*dt)
 g.airtime+=dt;f.time+=dt
 g.drift=g.slam=0
 if(f.stage==='lift')lift(g,a,f)
 else if(f.stage==='land')land(g,a,f)
 else guide(g,a,f,input)
 if(!g.flight)return
 a.air+=dt
 a.y=ground(a.s)+f.height
 a.vx=(a.x-prev.x)/dt;a.vs=(a.s-prev.s)/dt;a.vy=(a.y-prev.y)/dt
 if(f.stage==='pilot'){
  if(prev.s<1115&&a.s>=1115&&(f.salute==null||g.time-f.salute>9))f.salute=g.time
  check(g)
 }
}
