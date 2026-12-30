import {STEP,END,CREW,SHIFT,clamp,distX,ferryX,ground} from './course.js'
import {fresh,step,joinTeam,idle} from './sim.js'

export const COMPANY=['Pip','Marlowe']
export const LIVERY=['#ff6428','#49e6e1']
export function takeover(local=false,seed=382){
 const seats=[0,1].map(i=>{
  const g=fresh(seed)
  g.lead.x=i?1.67:-1.67
  g.duel=true;g.team=i;g.claims=0;g.defense=0
  g.name=COMPANY[i]
  return g
 })
 return {seats,local,seed,tick:0,clock:0,phase:'run',winner:-1,claims:0,cool:0,bump:0,moves:0,order:[],bot:idle}
}
function note(g,kind,more){
 const a=g.lead
 g.events.push({kind,t:g.time,id:++g.lastEvent,x:a.x,s:a.s,y:a.y,actor:0,...more})
}
function recruit(m){
 for(const [i,[x,s]] of CREW.entries()){
  if(m.claims&1<<i)continue
  let best=Infinity,team=-1
  for(const [id,g] of m.seats.entries()){
   if(g.phase!=='run')continue
   const a=g.lead
   const dz=Math.abs(a.s-s),dx=Math.abs(a.x-x)
   if(dz>.92||dx>2.225)continue
   const range=dz*dz+dx*dx
   if(range<best||range===best&&((m.seed+i)&1)===id){best=range;team=id}
  }
  if(team<0)continue
  const rider=m.seats[team],opponent=m.seats[1-team]
  m.claims|=1<<i
  rider.claims=opponent.claims=m.claims
  joinTeam(rider,i+1,x,{worldX:x,worldS:s,worldY:ground(s)})
  if(opponent.phase==='run')note(opponent,'taken',{index:i+1})
  m.order.push({tick:m.tick,index:i+1,team})
 }
}
// A direct hit takes that hire. Bumping the founder takes the nearest chair
// in the chain. Simultaneous hits go to the faster attacker.
function challenge(m){
 const [p,q]=m.seats
 if(p.phase!=='run'||q.phase!=='run'||Math.max(p.lead.s,q.lead.s)>END)return
 const target=(a,b)=>Math.hypot(a.x-b.x,a.s-b.s)<1.86&&Math.abs(a.y-b.y)<1.57
 function attack(a,b){
  if(!b.line.length||a.boost<.51||a.lead.v<18||a.slam>.14)return 0
  return target(a.lead,b.lead)||b.line.some(x=>target(a.lead,x))?a.lead.v:0
 }
 const l=attack(p,q),r=attack(q,p)
 if(m.clock>m.cool&&l!==r){
  const who=l>r?0:1,att=m.seats[who],def=m.seats[1-who]
  const a=att.lead
  const gap=c=>(a.x-c.x)**2+(a.s-c.s)**2+(a.y-c.y)**2
  let row=0
  for(let i=1;i<def.line.length;i++){
   const h=def.line[i],best=def.line[row]
   if(target(a,h)&&(!target(a,best)||gap(h)<gap(best)))row=i
  }
  const [hit]=def.line.splice(row,1)
  joinTeam(att,hit.index,hit.x,{poach:true,worldX:hit.x,worldS:hit.s,worldY:hit.y})
  note(def,'lost',{index:hit.index})
  m.order.push({tick:m.tick,index:hit.index,team:who,poach:true})
  att.lead.v*=.92
  def.fuel=Math.min(100,def.fuel+17)
  m.cool=m.clock+1.6;m.moves++
 }
 for(const g of m.seats)g.defense=Math.max(0,m.cool-m.clock)
 if(m.clock>m.bump&&Math.abs(p.lead.x-q.lead.x)<1.29&&Math.abs(p.lead.s-q.lead.s)<1.17&&Math.abs(p.lead.y-q.lead.y)<1.42){
  const f=p.lead.x>q.lead.x?1:-1
  p.lead.vx+=f*8.46;q.lead.vx-=f*8.46
  p.lead.hit=q.lead.hit=.42
  m.bump=m.clock+.34
 }
}
function autopilot(m){
 // Marlowe uses the visible course and the same controls as the other player.
 // He likes a steal, waits too long before some jumps and hates cable cars.
 const [p,g]=m.seats,a=g.lead,d=p.lead.s-a.s
 const next=CREW.find(([,s],i)=>!(m.claims&1<<i)&&s>a.s-1)
 const gap=next?next[1]-a.s:999
 let aim=Math.sin(a.s*.028)*2.1,boost=false
 const tail=p.line.at(-1)
 const chase=tail&&p.phase==='run'&&d>-.3&&d<39&&gap>18&&a.s<1020&&m.cool<m.clock+.29
 if(chase){
  aim=tail.x+tail.vx*.12
  boost=g.fuel>12||d<9
 }else if(gap<64){
  aim=next[0]+Math.sin(next[1]*.07)*.84
 }else{
  const refill=g.objects.find(o=>o.kind==='fuel'&&o.s>a.s&&o.s-a.s<43&&!g.taken.has(o.id))
  if(refill&&g.fuel<47)aim=refill.x
 }
 if(gap>12&&!chase&&a.s<1005){
  const car=g.objects.find(o=>
   o.s>a.s+1&&o.s-a.s<27&&!g.taken.has(o.id)&&['tram','parked','taxi'].includes(o.kind)
   &&Math.abs(distX(o,g.time+(o.s-a.s)/Math.max(14,a.v))-a.x)<o.w/2+.92)
  if(car){
   const x=distX(car,g.time+(car.s-a.s)/Math.max(14,a.v))
   if(car.kind!=='tram'&&(g.fuel>50||a.s<130)&&car.s-a.s<16)boost=true
   else aim=clamp(x+(x>0?-1:1)*(car.w/2+1.96),-6,6)
  }
 }
 if(d>22&&g.fuel>47&&a.s<935)boost=true
 if(a.s>1007){
  aim=ferryX(g.time+Math.max(0,END+31-a.s)/27)
  boost=a.s>1029
 }
 const sway=Math.sin(g.time*1.72+m.seed*.221)*.68
 return {steer:clamp((aim+sway-a.x)*.175-a.vx*.019,-1,1),boost,brake:false}
}
export function decision(seats){
 const [a,b]=seats,landed=seats.map(g=>g.outcome==='landed')
 if(!landed[0]&&!landed[1])return -1
 if(landed[0]!==landed[1])return landed[0]?0:1
 if(a.line.length!==b.line.length)return a.line.length>b.line.length?0:1
 if(a.tick!==b.tick)return a.tick<b.tick?0:1
 return a.score===b.score?-1:a.score>b.score?0:1
}
export function duelStep(m,one=idle,two=idle){
 if(m.phase!=='run')return
 if(!m.local&&m.tick%16===0)m.bot=autopilot(m)
 const inputs=[one,m.local?two:m.bot]
 const order=m.tick%2?[1,0]:[0,1]
 m.clock=(++m.tick)*STEP
 for(const g of m.seats)g.boatTime=m.clock
 for(const i of order){
  const g=m.seats[i],other=m.seats[1-i]
  if(g.phase!=='run')continue
  const before=g.events.length
  step(g,inputs[i])
  // A rival still sees a car knocked into the air, but cannot hit it twice.
  for(let n=before;n<g.events.length;n++){
   const e=g.events[n]
   if(e.object==null||e.s<9||e.kind==='hit'||other.phase!=='run')continue
   other.taken.add(e.object)
   if(e.kind==='smash')note(other,'wreck',{object:e.object,worldX:e.worldX,worldS:e.worldS,worldY:e.worldY,attacker:e.x})
  }
 }
 recruit(m)
 challenge(m)
 if(m.seats.every(g=>g.phase==='end')){
  m.phase='end';m.winner=decision(m.seats)
 }
}
