import {STEP,SEA,clamp,mix,ease} from './course.js'

const {PI,abs,sin,cos,hypot,atan2,round,min}=Math
const TAU=2*PI
export const ORIGIN=1246
export const BELL=6
export const REACH=26.2
const radius=3.63
export const colors=['#5ffff1','#ffcb37','#a1ef44','#fd8aac','#ae9dff','#ff873d']
export const desks=colors.map((color,id)=>{
 const angle=id*TAU/6
 return {id,x:REACH*sin(angle),s:REACH*cos(angle),color,angle}
})
export const watches=[
 {r:12.81,speed:1.04,start:.744},
 {r:19.79,speed:-.77,start:-.48},
 {r:19.79,speed:-.77,start:PI-.48}
]
export const snag=3.02
export const hazard=(p,t)=>({x:p.r*sin(p.start+p.speed*t),s:p.r*cos(p.start+p.speed*t)})
export const gap=(a,b)=>hypot(a.x-b.x,a.s-b.s)
const nearest=p=>desks[(round(atan2(p.x,p.s)*6/TAU)+6)%6]
const arc=a=>atan2(sin(a),cos(a))
const still=()=>({x:0,s:0,a:0,v:0,turn:0})
const pose=a=>({x:a.x,s:a.s,a:a.a,v:a.v,turn:a.turn})
export function available(m,id){return !m.team.some(k=>k.id===id)}
export function begin(g){
 const b=g.bay
 b.whale=b.route=b.arrived=null
 b.wake=[]
 b.meeting={team:[],attempts:0,stage:'plan',drawing:[],path:[],frames:[still()],frame:0,actor:still(),
  age:0,success:false,hint:'',hintUntil:0,issue:null,aim:null,launchTime:0,held:false}
 present(g)
 return b.meeting
}
function ping(g,kind,count){
 const a=g.lead
 g.events.push({kind,x:a.x,s:a.s,y:a.y,id:++g.lastEvent,t:g.time,count})
}
function message(g,text,duration){
 const m=g.bay.meeting
 m.hint=text;m.hintUntil=g.time+duration
}
export function line(m,p){
 if(m.stage!=='plan')return
 const d=hypot(p.x,p.s)
 if(d<1.46){m.drawing=[];m.aim=null;return}
 const k=min(32/d,1)
 const q={x:p.x*k,s:p.s*k}
 const path=m.drawing
 // A pen returning over its own stroke erases the bend being retraced.
 for(let i=path.length-3;i>=Math.max(0,path.length-34);i--){
  if(gap(q,path[i])<1.12){path.length=i+1;break}
 }
 const last=path.at(-1)
 if(!last||gap(q,last)>.73)path.push(q)
 m.aim=d>18?nearest(q).id:null
}
export function cast(g,points=null){
 const m=g.bay.meeting
 if(m.stage!=='plan')return false
 const path=points??m.drawing
 const goal=path.at(-1)
 if(!goal||hypot(goal.x,goal.s)<1.46)return false
 const target=nearest(goal)
 m.drawing=[];m.aim=null
 if(!available(m,target.id)){
  message(g,'Already there! Pick another desk.',1.6)
  return false
 }
 const route=path.filter(p=>hypot(p.x,p.s)>2.01)
 if(route.length===1||gap(goal,target)<7.46)route.pop()
 route.push(target)
 m.stage='go';m.attempts++;m.age=0;m.frame=0
 m.hint='';m.issue=null;m.target=target.id
 m.path=route;m.next=0
 m.actor={...still(),a:atan2(route[0].x,route[0].s)}
 m.frames=[pose(m.actor)];m.launchTime=g.time
 ping(g,'cast',m.team.length)
 return true
}
function reset(g){
 const m=g.bay.meeting
 m.stage='plan';m.age=m.frame=0
 m.path=[];m.drawing=[]
 m.target=m.aim=null;m.actor=still();m.frames=[still()]
 m.held=true;g.bay.wake=[]
}
export function again(g){
 if(!g.bay?.meeting)return
 const m=g.bay.meeting
 if(m.stage==='finish'){
  m.stage='show';m.age=0;m.hint=''
  return
 }
 if(m.stage==='plan'){
  if(m.team.length)m.team.pop()
  else return
  message(g,'Last crossing undone',1.31)
 }
 if(m.stage==='go'||m.stage==='plan'||m.stage==='rewind'){
  reset(g)
  present(g)
 }
}
function conclude(g,error){
 const m=g.bay.meeting
 m.stage=error?'miss':'dock';m.age=0
 m.issue=error
 ping(g,error?'reject':'meeting',m.team.length+1)
}
function drive(g,input){
 const m=g.bay.meeting,a=m.actor
 const x=input.steer??0,s=input.gas??0
 const stick=hypot(x,s)>.22
 let point=m.path[m.next]
 if(!stick){
  // Aim a few metres ahead on the pencil stroke so that points sampled
  // closer together on a fast screen describe the same turn.
  while(point&&gap(a,point)<2.13&&m.next<m.path.length-1)point=m.path[++m.next]
 }
 const angle=stick?atan2(x,s):atan2(point.x-a.x,point.s-a.s)
 const turn=arc(angle-a.a),limit=(input.brake?7.1:4.29)*STEP
 const change=clamp(turn,-limit,limit)
 a.a=arc(a.a+change)
 a.turn=mix(a.turn,change/limit,.09)
 const cap=input.brake?1.67:input.boost?17.43:12.28
 a.v=mix(a.v,cap*clamp(1-abs(turn)*.48,.24,1),.041)
 a.x+=sin(a.a)*a.v*STEP;a.s+=cos(a.a)*a.v*STEP
 ++m.frame;m.frames.push(pose(a))
 for(const w of watches)if(gap(a,hazard(w,m.age))<snag)return conclude(g,'fin')
 if(hypot(a.x,a.s)>33.36)return conclude(g,'rim')
 for(const d of desks)if(gap(d,a)<radius){
  if(!available(m,d.id))return conclude(g,'taken')
  m.target=d.id
  return conclude(g,null)
 }
 if(m.frame>=BELL/STEP)conclude(g,'late')
}
// The same helm runs on a separate clock to trace a line while the pen is
// down. It neither plays a sound nor advances the real boat or its log.
export function forecast(m){
 if(m.stage!=='plan'||!m.drawing.length)return null
 const copy={stage:'plan',team:m.team,attempts:0}
 const ghost={bay:{meeting:copy},lead:{},lastEvent:0,events:[],time:0}
 if(!cast(ghost,m.drawing))return {issue:'taken',frames:[]}
 while(copy.stage==='go'){
  copy.age=(copy.frame+1)*STEP
  drive(ghost,{})
 }
 return {issue:copy.issue,target:copy.target,frames:copy.frames}
}
export function frameOf(m,track){
 if(m.stage==='plan')return track.frames.length-1
 if(m.stage==='finish')return track.frames.length-1
 if(m.stage==='show')return round(clamp(m.age/3.2)*(track.frames.length-1))
 return min(track.frames.length-1,m.frame)
}
export function echo(m,i){
 const track=m.team[i]
 return track.frames[frameOf(m,track)]
}
function present(g){
 const b=g.bay,m=b.meeting
 const a=m.success?echo(m,5):m.actor
 const r=g.lead
 Object.assign(r,{x:a.x,s:ORIGIN+a.s,y:SEA+1.12+.079*sin(g.time*3.1+a.s*.15),v:a.v,
  vx:a.v*sin(a.a),vs:a.v*cos(a.a),yaw:-a.a,lean:-a.turn*.295,pitch:.009*a.v})
 b.view=b.dir=a.a
 g.steer=a.turn;g.boost=clamp((a.v-8)*.11);g.boosting=a.v>13
}
export function clockStep(g,input){
 const m=g.bay.meeting
 g.time=++g.tick*STEP
 m.age=m.stage==='go'?(m.frame+1)*STEP:m.age+STEP
 switch(m.stage){
  case 'plan':{
   const x=input.steer??0,s=input.gas??0
   if(hypot(x,s)<.1)m.held=false
   if(!m.held&&hypot(x,s)>.4&&!m.drawing.length){
    m.held=true
    const d=nearest({x,s})
    cast(g,[d])
   }
   break
  }
  case 'go':drive(g,input);break
  case 'dock':{
   const from=m.frames[m.frame],d=desks[m.target]
   const k=ease(clamp(m.age/.38))
   const a=m.actor
   a.x=mix(from.x,d.x,k);a.s=mix(from.s,d.s,k)
   a.v=(1-k)*from.v;a.turn=(1-k)*from.turn
   if(k===1){
    m.frames.push(pose(a));m.frame++
    m.team.push({id:m.target,frames:m.frames})
    m.age=0
    if(m.team.length===6){
     m.stage='finish';m.success=true
     ping(g,'hands',m.attempts)
    }else{
     m.stage='rewind';m.stop=m.frame
     m.hint='';ping(g,'backspin',m.team.length)
    }
   }
   break
  }
  case 'miss':
   if(m.age>.43){m.stage='rewind';m.stop=m.frame;m.age=0}
   break
  case 'rewind':
   m.frame=round(m.stop*(1-ease(clamp(m.age/.65))))
   m.actor=m.frames[m.frame]
   if(m.frame===0){
    const why=m.issue
    reset(g)
    if(why)message(g,why==='fin'?'Shark! Bend your line around the fins.':why==='late'?'Out of time. Try a shorter route.':why==='taken'?'That desk is booked.':'Off the clock!',1.83)
   }
   break
  case 'show':
   if(m.age>=3.33){m.stage='finish';m.age=0}
   break
 }
 present(g)
}
