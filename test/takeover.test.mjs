import test from 'node:test'
import assert from 'node:assert/strict'
import {takeover,decision,duelStep} from '../src/takeover.js'
import {CREW,ferryX,SHIFT,STEP} from '../src/course.js'
import {decode} from '../src/sim.js'

function race(pilot){
 const m=takeover(),[p,bot]=m.seats
 let input
 while(m.phase==='run'){
  const {s,x}=p.lead
  const next=CREW.find(a=>a[1]>s-.3),aim=next?next[0]:ferryX(p.time+Math.max(0,1127-s)/26)
  if(m.tick%12===0)input={steer:(aim-x)*.18,boost:pilot(p,bot)}
  duelStep(m,input)
  for(const g of m.seats)assert.ok(Number.isFinite(g.lead.y))
  assert.ok(m.tick<=SHIFT/STEP)
 }
 return m
}
test('the duel is reproducible and poaching cannot clone a cofounder',()=>{
 const m=race((p,bot)=>bot.lead.s>p.lead.s&&p.lead.s<830||p.lead.s>1000)
 const replay=takeover(true)
 while(replay.phase==='run'){
  const inputs=m.seats.map(s=>decode(s.record[replay.tick]??63))
  duelStep(replay,...inputs)
  const indices=replay.seats.flatMap(g=>g.line.map(a=>a.index))
  assert.equal(new Set(indices).size,indices.length)
  assert.equal(indices.length,replay.order.filter(e=>!e.poach).length)
 }
 assert.ok(m.moves>0)
 assert.deepEqual(replay.order,m.order)
 assert.deepEqual(replay.seats,m.seats)
 assert.equal(replay.winner,m.winner)
})
test('conserving half a tank and attacking on the straight can beat Marlowe',()=>{
 const m=race(p=>p.fuel>50||p.lead.s>1015)
 assert.equal(m.seats[0].outcome,'landed')
 assert.equal(m.winner,0)
})
test('the investor can take the deal even when both players reach the ferry',()=>{
 const m=race(p=>p.lead.s>1000)
 assert.deepEqual(m.seats.map(g=>g.outcome),['landed','landed'])
 assert.equal(m.winner,1)
})
test('the chair closest to an unclaimed hire gets it once, with progress shared',()=>{
 const m=takeover(true)
 for(const [i,g] of m.seats.entries()){
  g.lead.s=56.7;g.lead.x=i?-.1:1
 }
 duelStep(m)
 assert.equal(m.order.length,1)
 assert.equal(m.order[0].team,1)
 assert.equal(m.seats[0].claims,1)
 assert.equal(m.seats[1].claims,1)
})
test('an almost-hit remains attributable when the rival hires that rider',()=>{
 const m=takeover(true),[p,q]=m.seats
 const car=p.objects.find(o=>o.kind==='parked'&&o.s>70)
 p.lead.s=car.s+4.4;p.lead.x=0
 q.lead.s=20
 p.gaps.set(car.id,{gap:.49,actor:{x:car.x-1.6,s:car.s,y:0,index:4}})
 q.line.push({...q.lead,index:4})
 duelStep(m)
 assert.ok(p.events.some(e=>e.kind==='near'&&e.actor===4))
})
test('an empty ferry is a draw and team size wins over speed',()=>{
 const a={outcome:'swim',line:[1,2],tick:6780,score:1}
 const b={outcome:'late',line:[1],tick:6610,score:1}
 assert.equal(decision([a,b]),-1)
 b.outcome='landed'
 assert.equal(decision([a,b]),1)
 a.outcome='landed'
 assert.equal(decision([a,b]),0)
 a.line.pop()
 assert.equal(decision([a,b]),1)
})

test('the hire at the point of contact switches teams even on a long train',()=>{
 for(const idx of [0,1,2,3,4]){
  const m=takeover(true),[p,q]=m.seats
  Object.assign(q.lead,{x:2,s:200,v:18,y:0})
  q.line=Array.from({length:5},(_,i)=>({...q.lead,index:i+1,s:q.lead.s-(i+1)*2.38}))
  Object.assign(p.lead,{x:2,s:q.line[idx].s,v:29,y:0})
  p.boost=1
  duelStep(m,{boost:true})
  assert.equal(p.line[0]?.index,idx+1)
  assert.equal(q.line.length,4)
  assert.equal(q.line.some(a=>a.index===idx+1),false)
 }
})
test('unclaimed solo hires cannot generate false misses in a two-seat race',()=>{
 const m=race(p=>p.fuel>50||p.lead.s>1015)
 for(const g of m.seats){
  assert.equal(g.misses,0)
  assert.equal(g.events.some(e=>e.kind==='miss'),false)
 }
})
