import {STEP,SPILLS,clamp,mix,PEOPLE,END} from './course.js'
import {fresh,step,decode} from './sim.js'
import {takeover,duelStep,COMPANY} from './takeover.js'

// An edit is a small list of source intervals. It refers to the same controls
// as the race code, so changing the input also changes the finished film.
const weight={steal:18,pivot:17,smash:15,swing:11,launch:10,glass:8,hire:9,hit:7,crunch:5,wall:3,near:3,miss:2,fuel:1}
const price=g=>'$'+g.score.toLocaleString('en-US')
export const LENGTH=12.8

function line(e){
 const what=e.part
 switch(e.kind){
  case 'steal':return [COMPANY[e.team]+' poached '+PEOPLE[e.index]+'!','Hostile takeover']
  case 'hire':return [PEOPLE[e.index]+' joined!',e.duel?'Hired by '+COMPANY[e.team]:'Team building']
  case 'pivot':return ['We pivoted!','Same company   /   New direction']
  case 'swing':return ['Chain reaction','All hands meeting']
  case 'smash':return [e.whip?'Chair strike!':'Traffic disrupted',e.whip?'Hostile takeover':'Market impact']
  case 'crunch':return [what==='hydrant'?'Cash flow!':what==='cart'?SPILLS[e.style]:what==='mail'?'Inbox zero!':'Unboxed!','Breaking news']
  case 'hit':return [what==='tram'?'The cable car won.':'Minor setback.','Market correction']
  case 'glass':return ['Through the roof!','Rapid expansion']
  case 'launch':return ['Taking off!','Quarterly growth']
  case 'miss':return [PEOPLE[e.index]+' passed.','Hiring freeze']
  case 'near':return ['That close.','Risk management']
  case 'wall':return ['Hard pivot.','Risk management']
  case 'fuel':return ['Topped up.','New funding']
  default:return ['Going downhill','Executive travel']
 }
}

export function edit(g,m=null){
 const seats=m?m.seats:[g],winner=m?.winner??0
 const hero=winner<0?+(seats[1].lead.s>seats[0].lead.s):winner
 const last=seats[hero],end=last.time
 const rows=seats.flatMap((s,team)=>s.events.map(e=>({...e,team,duel:!!m}))).sort((a,b)=>a.t-b.t)
 const opening=rows.find(e=>e.kind==='glass'&&e.s<9)??{t:.36,team:0}
 const choices=rows.filter(e=>weight[e.kind]&&e.t>1.54&&e.t<end-3.05&&!e.final)
 const first=choices.find(e=>e.kind==='hire'&&e.t<end*.28)??choices.find(e=>e.t<end*.28)
 const pool=choices.filter(e=>e.t>(first?.t??1)+1.88)
 const value=e=>weight[e.kind]+(e.whip?4:0)+(e.part==='cart'||e.part==='hydrant'?2:0)+e.t/end
 const main=pool.sort((a,b)=>value(b)-value(a))[0]
 const second=pool.filter(e=>Math.abs(main.t-e.t)>2.04)
  .sort((a,b)=>(value(b)+(b.kind!==main.kind?8:0))-(value(a)+(a.kind!==main.kind?8:0)))[0]
 const action=[first,main,second].filter(Boolean)
 // A run can go almost the entire way down an empty lane. Keep that real
 // passage in the film in place of inventing an impact.
 while(action.length<3){
  const spaces=[1,...action.map(e=>e.t),end-2].sort((a,b)=>a-b)
  let a=1,b=1
  for(let i=1;i<spaces.length;i++){
   if(spaces[i]-spaces[i-1]>b-a){a=spaces[i-1];b=spaces[i]}
  }
  action.push({kind:'ride',t:(a+b)*.5,team:hero})
 }
 action.sort((a,b)=>a.t-b.t)
 const angle=(e,i)=>{
  if(e.kind==='swing'||e.kind==='steal')return 'spin'
  if(e.kind==='smash'||e.kind==='hit')return 'impact'
  if(e.kind==='hire')return 'team'
  if(e.kind==='pivot')return 'pivot'
  if(e.kind==='launch')return 'leap'
  return ['dolly','spin','chase'][i]
 }
 let time=0
 const shots=[]
 function shot(duration,from,to,cam,[title,caption],event,team=event.team){
  shots.push({duration,start:time,from,to,cam,title,caption,event,team})
  time+=duration
 }
 shot(1.6,0,1.04,'window',[m?'Race you down!':'We quit!','San Francisco   /   5:59 PM'],opening)
 for(const [i,e] of action.entries()){
  // Hold on the face at half a turn. A trick pays out later, once the
  // chair comes all the way around.
  const pivot=e.kind==='pivot'
  const center=pivot?e.t-e.span*.5:e.t
  const begin=center-(pivot?.69:i?.57:.48),finish=center+(pivot?.69:i?.94:.75)
  const cam=angle(e,i)
  shot(i?2.4:1.6,begin,finish,shots.at(-1).cam===cam?'dolly':cam,line(e),e)
 }
 const ferry=last.lead.s>=END
 const finish=rows.find(e=>e.kind==='finish'&&e.team===hero)
 shot(2.4,end-1.82,end+.135,ferry?'ferry':'chase',[ferry?'Last ferry!':'Time’s up!','Last call  /  The bay'],finish,hero)
 const outcome={landed:'Acquired!',solo:'Deal off.',late:'Out of runway.',swim:'Liquidated.'}
 const title=m?(winner<0?'No deal.':COMPANY[winner]+' wins!'):outcome[last.outcome]
 const detail=m?('Pip  '+g.line.length+'    /    Marlowe  '+seats[1].line.length):price(last)+'    /    '+last.line.length+(last.line.length===1?' hire':' hires')+'    /    '+end.toFixed(2)+'s'
 // Stay with the winner for the jump. Cut to the photo after both
 // clocks stop, even if the second rider was still climbing the ramp.
 const settled=m?.clock??end
 shot(2.4,settled+.135,settled+2.55,'payoff',[title,detail],finish,hero)
 return {shots,hero,rows,length:LENGTH,name:title,match:!!m}
}

// Lead into the action fast, ease down around the exact point of contact,
// then accelerate out again. The inverse also schedules the recorded SFX.
function bend(u){return u+.096*Math.sin(2*Math.PI*u)}
function retime(u){return bend(clamp(u))}
export function moment(plan,t){
 const index=Math.max(0,plan.shots.findLastIndex(s=>t>=s.start))
 const shot=plan.shots[index]
 const u=clamp((t-shot.start)/shot.duration)
 return {index,shot,u,source:mix(shot.from,shot.to,shot.cam==='payoff'?u:retime(u))}
}

export function soundtrack(plan){
 const cues=[]
 for(const shot of plan.shots){
  for(const e of plan.rows){
   if(e.t<shot.from||e.t>=shot.to||e.team!==shot.team)continue
   const target=(e.t-shot.from)/(shot.to-shot.from)
   let l=0,h=1
   for(let i=0;i<16;i++){
    const u=(l+h)*.5
    if(retime(u)<target)l=u
    else h=u
   }
   const at=shot.start+(shot.cam==='payoff'?target:h)*shot.duration
   cues.push({at,event:e})
  }
 }
 return cues
}

export function projection(g,m=null){
 const plan=edit(g,m),cues=soundtrack(plan)
 const two=m?.seats[1].record
 let race,duel
 function restart(){
  duel=m?takeover(true,m.seed):null
  race=duel?.seats[0]??fresh(g.seed,false,g.course)
  race.slides=g.slides;race.unicorn=g.unicorn;race.shades=g.shades
 }
 restart()
 function frame(time){
  const pos=moment(plan,time)
  const target=Math.min(Math.round(pos.source/STEP),m?.tick??g.tick)
  if((duel?.tick??race.tick)>target)restart()
  for(let i=duel?.tick??race.tick;i<target;i++){
   const input=decode(g.record[i]??63)
   if(duel)duelStep(duel,input,decode(two[i]??63))
   else step(race,input)
  }
  const seat=duel?.seats[pos.shot.team]??race
  const stop=duel?.clock??race.time
  const ending=(duel??race).phase==='end'?Math.max(0,pos.source-stop):0
  return {...pos,seat,race,duel,ending,time,plan}
 }
 return {plan,frame,cues}
}
