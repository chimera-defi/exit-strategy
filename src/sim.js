import {STEP as dt,END,SHIFT,DECK,SEA,ground,baseY,clamp,mix,slope,rampAt,ferryX,deckY,distX,makeCourse,traffic,sideObjects} from './course.js'

import {startCruise,cruiseStep} from './cruise/index.js'
import {collect} from './tour.js'
import {clockStep} from './allHands.js'
import {sail} from './tide.js'
import {tread} from './tread.js'
import {hunt} from './buyout.js'
import {airStep} from './airmail.js'

export const idle = Object.freeze({steer:0,boost:false,brake:false})
// A correction too fine for one step of the wheel still turns it by one, so only
// hands off the stick records as zero.
const notches=s=>Math.round(s*63)||Math.sign(s)
export const encode = i=>notches(clamp(i.steer||0,-1,1))+63+(i.boost?128:0)+(i.brake?256:0)
export const decode = n=>({steer:((n&127)-63)/63,boost:!!(n&128),brake:!!(n&256)})
export const NEED = 3
export const RECORD_COURSE = Symbol.for('exit.course')
const STICK = .94
export function fresh(seed=382,free=false,course='old'){
 const legacy=course!=='new'
 const game={
  tick:0,time:0,phase:'run', seed,free,course, objects:free?sideObjects(makeCourse(seed,legacy)):makeCourse(seed,legacy), taken:new Set(),gaps:new Map(),
  lead:{x:0,s:0,y:3.25,v:19,vx:0,vy:0,lean:0,yaw:0,air:0,pitch:0,jump:false,hit:0,index:0},
  line:[],fuel:68,score:0,combo:0,peak:0,comboLeft:0,boost:0,boosting:false,steer:0,
  braking:false,drift:0,windup:0,swing:0,whips:0,pivot:null,pivots:0,slam:0,misses:0,breaks:0,near:0,airtime:0,lastWall:-10,
  lastEvent:0,events:[],hands:-9,run:0,owed:0,outcome:null,record:[],first:0,endRamp:false,slides:0,destination:-1,rings:0,flight:null,swingTime:.79,demoRules:null,releaseS:null,releaseT:-10,gongMiss:null
 }
 Object.defineProperty(game.record,RECORD_COURSE,{value:course,enumerable:false,configurable:true,writable:true})
 return free?startCruise(game):game
}
function emit(g,kind,actor,props){
 g.events.push({id:++g.lastEvent,t:g.time,kind,x:actor.x,y:actor.y,s:actor.s,actor:actor.index,leadX:g.lead.x,...props})
}
function points(g,n){
 // The multiplier grows only while the player is on the controls; a chair left
 // to roll still scores, at what it has.
 g.combo=g.comboLeft>0?Math.min(g.combo+(g.free||g.time-g.hands<6?1:0),8):1
 // Until the first touch the streak is only held for the player, not paid: the
 // opening may need no steering, and a chair never touched gets none of it.
 g.run=g.comboLeft>0?Math.min(g.run+1,8):1
 if(!g.free&&g.hands<0)g.owed+=n*(g.run-g.combo)
 g.comboLeft=2.65
 g.peak=Math.max(g.combo,g.peak)
 const value=n*g.combo
 g.score+=value
 return value
}
// One turn per jump. Gravity and clearance determine whether the
// rider still has time to complete a turn before the wheels touch.
function spin(g,brake){
 const a=g.lead
 if(!a.air||g.phase!=='run'){g.pivot=null;return}
 if(!g.pivot){
  const window=!g.free&&a.s<39
  if(!brake||(!a.jump&&!window))return
  const gap=Math.max(0,a.y-(a.s>=END?deckY():ground(a.s)))
  const left=(a.vy+Math.sqrt(a.vy*a.vy+35.8*gap))/17.9
  if(left<.393)return
  const dir=Math.abs(g.steer)>.17?-Math.sign(g.steer):g.pivots%2?1:-1
  const ticks=Math.round(Math.min(.64,left-.033)/dt)
  g.pivot={start:g.tick,ticks,dir,turn:0,complete:false}
  emit(g,'turn',a,{dir})
 }
 const p=g.pivot
 if(p.complete)return
 const elapsed=g.tick-p.start,u=clamp(elapsed/p.ticks)
 // Ease in, flatten the middle so the camera sees the rider facing back.
 p.turn=u-Math.sin(u*4*Math.PI)*.046
 if(elapsed>=p.ticks){
  p.turn=1;p.complete=true;g.pivots++
  g.fuel=Math.min(100,g.fuel+16)
  emit(g,'pivot',a,{dir:p.dir,count:g.pivots,span:p.ticks*dt,value:points(g,1800)})
 }
}
export function pivotAngle(g){
 const p=g.pivot
 return p&&!p.complete?p.turn*p.dir*2*Math.PI:0
}

function finish(g,reason){
 if(g.phase!=='run')return
 g.phase='end'
 if(reason==='landed'&&!g.duel&&g.line.length<NEED)reason='solo'
 if(reason==='landed')g.score+=15000+5000*g.line.length+Math.ceil(Math.max(0,SHIFT-g.time)*100)*10
 g.outcome=reason
 emit(g,'finish',g.lead,{reason})
}
export function joinTeam(g,index,x=g.lead.x,details={}){
 const a=g.lead,last=g.line.at(-1)||a
 g.line.push({...a,index,x,s:last.s-2.1,y:last.y,vy:0,vx:0,v:a.v,hit:0})
 g.fuel=Math.min(100,g.fuel+17)
 emit(g,details.poach?'steal':'hire',a,{...details,index,value:points(g,2000)})
}
function resolve(g,o,a,ox){
 g.taken.add(o.id)
 const loc={worldX:ox,worldS:o.s,worldY:ground(o.s),object:o.id,part:o.kind,
  ...(g.free?{yaw:a.yaw+(a.v<0?Math.PI:0),angle:o.angle||0}:{})}
 if(o.kind==='cart'){
  loc.style=o.style
  loc.speed=Math.abs(a.v)
 }
 if(o.kind==='gong'){
  const brush=a.index===0&&g.demoRules?.leader&&g.swing<=0
  g.gongs++
  g.fuel=Math.min(100,g.fuel+19)
  emit(g,'smash',a,{...loc,value:points(g,brush?g.demoRules.brush:3000),whip:!brush,brush,count:g.gongs})
 }else if(o.kind==='hire'){
  joinTeam(g,o.index,ox,loc)
 }else if(o.kind==='fuel'){
  g.fuel=Math.min(100,g.fuel+13)
  emit(g,'fuel',a,{...loc,value:points(g,120)})
 }else if(o.kind==='cash'){
  g.fuel=Math.min(100,g.fuel+2.5)
  emit(g,'cash',a,{...loc,value:points(g,90)})
 }else if(o.kind==='parked'||o.kind==='tram'||o.kind==='taxi'){
  let powered=g.boost>.45&&a.v>24&&(a.index===0||g.swing>0)
  if(o.kind==='tram')powered=false
  const whip=a.index!==0&&(Math.abs(a.vx)>11||g.swing>0)&&o.kind!=='tram'
  if(powered||whip){
   g.breaks++
   g.lead.v*=whip?1:.92
   if(whip)g.whips++
   g.fuel=Math.min(100,g.fuel+(whip&&g.swing>0?19:5))
   emit(g,'smash',a,{...loc,value:points(g,whip?2500:1250),whip})
  }else{
   a.hit=1
   const face=Math.sign(a.x-ox)||1
   if(a.index===0){
    a.v=g.free?a.v*.31:Math.max(6.5,a.v*.39)
    if(g.free)a.slip=face*3.1
    else a.vx=face*7.5
    a.vy=2.3
    a.air=.02
    g.slam=.5
    g.combo=0
    g.comboLeft=0
    g.boosting=false
   }else{
    a.vx+=face*8
    g.lead.v*=.92
   }
   emit(g,'hit',a,loc)
  }
 }else{
  g.breaks++
  const glass=o.kind==='glass'
  if(!o.office){
   g.fuel=Math.min(100,g.fuel+(glass?10:4))
   if(a.index===0&&!g.boosting)g.lead.v*=glass?.951:o.kind==='cone'?.995:.927
  }
  const whip=a.index!==0
  if(whip)g.whips++
  emit(g,glass?'glass':'crunch',a,{...loc,value:points(g,o.office?100:whip?(g.swing>0?1600:340):glass?500:250),whip})
 }
}
function drive(g,input){
 const a=g.lead
 const allowed=a.s>5
 const steer=allowed?clamp(input.steer,-1,1):0
 if(allowed&&(steer!==0||input.boost||input.brake)){
  if(g.hands<0){
   g.score+=g.owed
   if(g.comboLeft>0){g.combo=Math.max(g.combo,g.run);g.peak=Math.max(g.combo,g.peak)}
  }
  g.hands=g.time
 }
 g.steer=mix(g.steer,steer,1-Math.exp(-dt*12.5))
 g.slam=Math.max(0,g.slam-dt)
 const release=g.braking&&!input.brake
 g.braking=allowed&&input.brake&&a.s<END
 g.swing=Math.max(0,g.swing-dt)
 if(release&&g.windup>=(g.demoRules?.minWindup??.23)&&g.line.length&&g.swing<=0&&a.s<END-18){
  const dir=Math.sign(g.steer)||Math.sign(a.vx)||1
  g.swing=g.swingTime||.79
  g.releaseS=a.s;g.releaseT=g.time
  for(const [j,c] of g.line.entries())c.vx+=dir*(6+j*1.6)
  emit(g,'swing',a,{dir})
 }
 g.boosting=!g.braking && (a.s<17||g.swing>.35||(input.boost&&g.fuel>(g.boosting?0:4))) && g.slam<=0
 g.boost=mix(g.boost,+g.boosting,1-Math.exp(-dt*13))
 const grade=-slope(a.s)
 const drifting=g.braking&&Math.abs(g.steer)>.2
 const winding=(g.demoRules?.leader?g.braking:drifting)&&g.swing<=0
 g.windup=winding?g.windup+dt:0
 g.drift=mix(g.drift,+drifting,1-Math.exp(-dt*8))
 const top=17.8+grade*21+g.boost*13.8
 if(a.s<END){
  const grip=a.air>0?.25:1
  const accel=(9.4+Math.max(grade,0)*5-1.6*Math.abs(g.steer))*grip+g.boost*7.8
  const decel=g.braking?(drifting?9:21*g.boost+16):8
  a.v=clamp(a.v+clamp((g.braking?(drifting?15.7:11):top)-a.v,-decel*dt,accel*dt),6,37)
  if(g.slam>0)a.v=Math.min(a.v,14)
  if(a.s>=17)g.fuel=clamp(g.fuel+(g.swing>.35?4:g.boosting?-19.5:drifting?20:1.08)*dt,0,100)
 }
 const prev=a.s
 a.s+=a.v*dt
 const demoSteer=!!g.demoRules?.leader
 const target=g.steer*(12+.072*a.v+g.drift*5.7)*(demoSteer?1.42:1)
 const grip=a.air>0?2.45:g.braking?(demoSteer?6.25:4.7):7.8
 a.vx=mix(a.vx,target,1-Math.exp(-dt*grip))
 a.x+=a.vx*dt
 const track=g.track,x0=track?.x0||0
 const limit=track?track.half:a.s>END-12?10:12.15
 if(a.s<=END&&Math.abs(a.x-x0)>limit){
  const sign=Math.sign(a.x-x0)
  a.x=x0+sign*limit
  a.vx=-sign*Math.max(3,Math.abs(a.vx)*.48)
  if(g.time-g.lastWall>.55){
   emit(g,'wall',a)
   a.v*=.82
   a.hit=.75
   g.lastWall=g.time
  }
 }
 const lastRamp=rampFor(g,prev,a.x-a.vx*dt)
 const r=wheelRamp(g,a,lastRamp)
 const surface=floorAt(g,a.s,a.x)+(r?r.rise*(1-(r.s-a.s)/r.run):0)
 if(a.air===0){
  if(prev<=8&&a.s>8){
   a.vy=1.3
   a.air=dt
  }else if(lastRamp&&!r&&a.s>=lastRamp.s){
   g.endRamp=!!lastRamp.final
   a.vy=lastRamp.final?6.6+a.v*.041:4.85+a.v*.049
   a.air=dt
   a.jump=true
   emit(g,'launch',a,{final:g.endRamp})
  }else if(a.y>surface+.28){
   a.vy=0
   a.air=dt
  }else a.y=surface
 }
 if(a.air>0){
  a.air+=dt
  a.vy-=17.9*dt
  a.y+=a.vy*dt
  g.airtime+=dt
  if(a.s>END){
   const descending=a.vy<0&&a.y<=deckY()&&a.y-a.vy*dt>=deckY()-.001
   if(descending)g.crossing={s:a.s,offset:a.x-ferryX(g.time)}
   const onDeck = a.s>=DECK.front&&a.s<=DECK.front+DECK.length&&Math.abs(a.x-ferryX(g.time))<DECK.width/2
   if(onDeck&&descending){
    a.y=deckY()
    a.air=0
    finish(g,'landed')
   }else if(a.y<SEA+.03)finish(g,'swim')
  }else if(a.y<=surface){
   const v=a.vy
   if(a.air>.18)emit(g,'land',a,{force:-v,value:a.jump?points(g,500):0})
   a.air=0
   a.jump=false
   a.y=surface
   a.vy=0
  }
 }
 a.lean=mix(a.lean,g.steer*.27,1-Math.exp(-dt*7))
 a.yaw=mix(a.yaw,-Math.atan2(a.vx,a.v)-g.drift*g.steer*.42,1-Math.exp(-dt*12))
 a.pitch=mix(a.pitch,a.air?clamp(a.vy*.022,-.34,.3):Math.atan(slope(a.s)+(r?r.rise/r.run:0)),1-Math.exp(-dt*14))
 a.hit=Math.max(0,a.hit-2.25*dt)
 track?.judge(g,a,finish)
}
// Another street brings its own ramps and has no raised sidewalk.
export const rampFor=(g,s,x)=>g.track?g.track.ramps.find(r=>s>r.s-r.run&&s<=r.s&&Math.abs(x-r.x)<=r.w/2):rampAt(s,x)
export const floorAt=(g,s,x)=>g.track?ground(s)+(Math.abs(x-g.track.x0)>8.75&&s%64>=8&&s%64<56?.157:0):baseY(s,x)
// The pontoons on the opening-bell train catch the side of a tall
// wedge. Scrub along the edge rather than moving up through its side.
function wheelRamp(g,a,before){
 const ramp=rampFor(g,a.s,a.x)
 if(!g.ipo||!ramp||before)return ramp
 const level=floorAt(g,a.s,a.x)+ramp.rise*(1-(ramp.s-a.s)/ramp.run)
 if(level<=a.y+.19)return ramp
 const side=Math.sign(a.x-ramp.x)
 a.x=ramp.x+side*(ramp.w*.5+.013)
 a.vx=side*Math.abs(a.vx)*.21
 a.hit=Math.max(.31,a.hit)
 return null
}
// Followers are underdamped on the lateral axis. Fixed hitch spacing along travel
// keeps the recruit train stable even if the front rider takes a hard knock.
function crew(g){
 let lead=g.lead
 for(const a of g.line){
  const tether=lead.x-a.x
  const shock=clamp(g.swing*2)
  a.vx+=dt*(tether*(64-17*g.drift)-a.vx*(7-1.6*shock))
  a.vx=clamp(a.vx,-23,23)
  const before=rampFor(g,a.s,a.x),x0=g.track?.x0||0
  const reach=g.track?9.72:12
  a.x=clamp(a.x+dt*a.vx,x0-reach,x0+reach)
  a.s=lead.s-2.38
  a.v=lead.v
  // Follow the ground under these wheels. Carrying the leader's elevation
  // forward makes the last chair float over every downhill crest.
  const ramp=wheelRamp(g,a,before)
  const floor=floorAt(g,a.s,a.x)+(ramp?ramp.rise*(1-(ramp.s-a.s)/ramp.run):0)
  if(!a.air&&before&&!ramp&&a.s>=before.s){
   a.vy=before.final?6.6+a.v*.041:4.85+a.v*.049
   a.air=dt
  }
  if(a.air>0||a.y>floor+.3){
   a.air+=dt
   a.vy-=17.9*dt
   a.y+=a.vy*dt
   if(a.y<floor){a.air=0;a.y=floor;a.vy=0}
  }else{a.y=floor;a.vy=0}
  a.yaw=-Math.atan2(a.vx,a.v)
  a.lean=clamp(tether*.27,-.32,.32)
  a.pitch=a.air?clamp(a.vy*.022,-.34,.3):Math.atan(slope(a.s)+(ramp?ramp.rise/ramp.run:0))
  a.hit=Math.max(0,a.hit-2*dt)
  lead=a
 }
}
function contacts(g){
 const a=g.lead,last=g.line.at(-1)||a
 const actors=[a,...g.line]
 while(g.objects[g.first]?.s<last.s-7)g.first++
 for(let i=g.first;i<g.objects.length;i++){
  const o=g.objects[i]
  if(o.s>a.s+5)break
  if(g.taken.has(o.id)||g.duel&&o.kind==='hire')continue
  // A gong only answers to a chair on the end of a slingshot.
  const gong=o.kind==='gong'
  const x=distX(o,g.time)
  for(const p of actors){
   if(gong){
    const leadOk=!p.index&&g.demoRules?.leader
    if(leadOk){
     const brush=g.swing<=0
     if(brush?!(Math.abs(p.x-o.x)<=1.25&&g.track.ring(p,o)&&Math.abs(p.s-o.s)<=.5):!g.track.ring(p,o))continue
    }else if(!p.index||g.swing<=0||!g.track.ring(p,o))continue
    resolve(g,o,p,x)
    break
   }
   const pickup=o.kind==='fuel'||o.kind==='cash'
   const pad=o.kind==='hire'?1.75:pickup ? .88 : .51
   if(Math.abs(o.s-p.s)>o.d*.5+STICK*.5)continue
   const gap=Math.abs(x-p.x)-o.w*.5-pad
   if(gap>0){
    if((o.kind==='taxi'||o.kind==='parked'||o.kind==='tram')&&gap<1.2&&gap<(g.gaps.get(o.id)?.gap??Infinity))
     g.gaps.set(o.id,{gap,actor:{x:p.x,y:p.y,s:p.s,index:p.index}})
    continue
   }
   if(p.y>ground(o.s)+o.h+.23&&o.kind!=='hire'&&o.kind!=='fuel'&&o.kind!=='cash')continue
   if(o.office&&p.s<o.s)continue
   resolve(g,o,p,x)
   break
  }
  if(o.kind==='hire'&&o.s<last.s-1.5&&!g.taken.has(o.id)){
   g.taken.add(o.id)
   g.misses++
   emit(g,'miss',a,{index:o.index})
  }
  if(o.kind==='gong'&&!g.taken.has(o.id)&&o.s<last.s-.6&&(!g.gongMiss||g.gongMiss.id!==o.id)){
   const r=g.demoRules||{releaseMin:12,releaseMax:21}
   let reason='Swing wider'
   if(g.releaseS!=null&&g.time-g.releaseT<3.2){
    const d=o.s-g.releaseS
    if(d>=0&&d<=60){
     if(d>r.releaseMax)reason='Too early'
     else if(d<r.releaseMin)reason='Too late'
    }
   }
   g.gongMiss={id:o.id,t:g.time,reason}
  }
  if((o.kind==='taxi'||o.kind==='parked'||o.kind==='tram')&&o.s<last.s-o.d*.5-1&&!g.taken.has(o.id)){
   g.taken.add(o.id)
   const edge=g.gaps.get(o.id)
   if(edge){
    g.near++
    g.fuel=Math.min(100,g.fuel+7)
    emit(g,'near',edge.actor,{gap:edge.gap,value:points(g,600)})
   }
  }
 }
}
export function cruiseContacts(g,wasAir=0,wasJump=false){
 const a=g.lead
 g.comboLeft=Math.max(0,g.comboLeft-dt)
 if(!g.comboLeft)g.combo=0
 if(g.time===g.lastWall&&g.time-(g.wallCue??-1)>.55){
  g.wallCue=g.time;emit(g,'wall',a)
 }
 if(!wasJump&&a.jump)emit(g,'launch',a)
 if(wasAir>.18&&!a.air)emit(g,'land',a,{force:0,value:wasJump?points(g,500):0})
 if(!g.restore)g.restore=new Map()
 for(const [id,t] of g.restore){
  if(g.time<t)continue
  const p=traffic(g.objects[id],g.time,true)
  if(Math.abs(a.s-p.s)<6&&Math.abs(a.x-p.x)<7)continue
  g.restore.delete(id);g.taken.delete(id)
 }
 for(const src of g.objects){
  if(src.office||src.kind==='hire'||Math.abs(a.s-src.s)>5.1||g.taken.has(src.id))continue
  const o=traffic(src,g.time,true)
  const pickup=o.kind==='fuel'||o.kind==='cash'
  const pad=pickup ? .95 : .53
  if(Math.abs(a.x-o.x)>o.w*.5+pad||Math.abs(a.s-o.s)>o.d*.5+pad||a.y>ground(o.s)+o.h+.23)continue
  resolve(g,o,a,o.x)
  g.restore.set(o.id,g.time+(o.speed?2.45:21))
 }
}
export function step(g,input=idle){
 if(g.phase!=='run')return
 if(g.free){
  if(g.bay){if(g.bay.meeting)clockStep(g,input);else sail(g,input);return}
  if(g.flight){g.pivot=null;airStep(g,input);hunt(g);tread(g,0);return}
  const {air,jump}=g.lead
  cruiseStep(g,input)
  cruiseContacts(g,air,jump)
  spin(g,!!input.brake)
  hunt(g)
  tread(g,pivotAngle(g))
  return collect(g)
 }
 const code=encode(input)
 g.record.push(code)
 g.tick++
 g.time=g.tick*dt
 g.comboLeft=Math.max(0,g.comboLeft-dt)
 if(!g.comboLeft)g.combo=0
 drive(g,decode(code))
 spin(g,!!(code&256))
 crew(g)
 if(g.phase==='run')contacts(g)
 tread(g,pivotAngle(g))
 if(g.tick>=SHIFT/dt)finish(g,'late')
}
export function replay(seed,record,course=record?.[RECORD_COURSE]||'old'){
 const g=fresh(seed,false,course)
 for(const code of record)step(g,decode(code))
 return g
}
