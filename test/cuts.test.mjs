import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,step} from '../src/sim.js'
import {CREW,END,ferryX,STEP} from '../src/course.js'
import {takeover,duelStep} from '../src/takeover.js'
import {challenge,pack} from '../src/reel.js'
import {PerspectiveCamera,Vector3} from 'three'
import {filmCamera} from '../src/director.js'
import {projection,moment,edit,LENGTH} from '../src/cuts.js'

function input(g,strategy){
 const {s,x}=g.lead
 const stop=CREW.find(([,d])=>d>s-.3)
 const tx=stop?stop[0]:ferryX(g.time+Math.max(0, END+31-s)/26)
 const steer=(tx-x)*.18
 return strategy===0?{steer,boost:s>1000}:strategy===1?{boost:true}:strategy===2?{}:{steer,boost:true}
}
test('the cut on a shared race is the identical edit, including crashes and missed exits',()=>{
 const endings=new Set()
 for(let i=0;i<4;i++){
  const g=fresh()
  while(g.phase==='run')step(g,input(g,i))
  const record=pack(g.record),copy=challenge(record).run
  const {plan,cues,frame}=projection(g)
  const expected=edit(copy)
  assert.deepEqual(plan,expected)
  const titles=['Acquired!','Deal off.','Out of runway.','Liquidated.']
  assert.equal(plan.name,titles[i])
  assert.equal(plan.shots.length,6)
  assert.equal(plan.shots.at(-1).start+plan.shots.at(-1).duration,LENGTH)
  let t=0
  for(let n=0;n<384;n++){
   const pic=frame(n/30)
   assert.ok(pic.source>=t)
   t=pic.source
   assert.equal(pic.race.tick,Math.min(g.tick,Math.round(t/STEP)))
  }
  assert.ok(cues.some(c=>c.event.kind==='finish'))
  for(const cue of cues){
   const f=moment(plan,cue.at)
   assert.ok(Math.abs(f.source-cue.event.t)<.002,[f.source,cue.event.t])
  }
  const last=frame(LENGTH)
  assert.deepEqual(last.race.events,g.events)
  assert.equal(last.race.score,g.score)
  assert.deepEqual(last.race.line,g.line)
  assert.equal(last.race.outcome,g.outcome)
  endings.add(last.race.outcome)
  const start=frame(0)
  assert.equal(start.race.tick,0)
  assert.equal(frame(LENGTH).race.score,g.score)
  assert.equal(pack(g.record),record)
 }
 assert.equal(endings.size,4)
})
test('edited split screen and bot matches preserve which rider poached each hire',()=>{
 let seen=false
 for(const local of [false,true]){
  const m=takeover(local)
  while(m.phase==='run'){
   const [a,b]=m.seats
   duelStep(m,input(a,0),input(b,3))
  }
  const {plan,frame}=projection(m.seats[0],m)
  const end=frame(LENGTH),lead=m.seats[plan.hero]
  assert.equal(end.seat.outcome,lead.outcome)
  assert.equal(end.seat.score,lead.score)
  assert.deepEqual(end.seat.line,lead.line)
  for(const shot of plan.shots){
   if(shot.event.kind!=='steal')continue
   const c=frame(shot.start+shot.duration*.55)
   seen=true
   assert.ok(c.seat.events.some(e=>e.kind==='steal'&&e.id===shot.event.id&&e.index===shot.event.index))
  }
  assert.ok(frame(0).duel.seats.every(s=>s.time===0))
 }
 assert.ok(seen)
})
test('an empty stretch gets continuous footage from the race itself',()=>{
 const g=fresh()
 while(g.phase==='run')step(g,{steer:0})
 g.events=g.events.filter(e=>e.kind==='finish')
 const {shots}=edit(g)
 assert.deepEqual(shots.slice(1,4).map(s=>s.event.kind),['ride','ride','ride'])
 assert.ok(shots.every((s,i)=>i===0||s.from>=shots[i-1].to))
})

test('a late second chair is present in the trailer’s final match state',()=>{
 for(const local of [false,true]){
  const m=takeover(local)
  while(m.phase==='run')duelStep(m,{},input(m.seats[1],0))
  const {plan,frame}=projection(m.seats[0],m)
  assert.ok(m.clock>m.seats[plan.hero].time+2.55)
  const finish=frame(LENGTH-1/30)
  assert.equal(finish.duel.phase,'end')
  assert.equal(finish.duel.tick,m.tick)
  assert.equal(finish.duel.winner,m.winner)
  for(const [i,s] of m.seats.entries()){
   assert.equal(finish.duel.seats[i].outcome,s.outcome)
   assert.equal(finish.duel.seats[i].boatTime,s.boatTime)
  }
  assert.ok(finish.ending>2.5)
 }
})
test('the duel window shot holds both faces on a narrow phone when Marlowe breaks out first',()=>{
 const m=takeover(true)
 while(m.phase==='run')duelStep(m,{brake:m.seats[0].lead.s>5},{})
 const {plan,frame}=projection(m.seats[0],m)
 assert.equal(plan.shots[0].event.team,1)
 for(const ratio of [320/740,390/844,1280/720]){
  const cam=new PerspectiveCamera(60,ratio)
  for(let n=0;n<48;n++){
   const pic=frame(n/30)
   filmCamera(cam,pic)
   for(const {lead:a} of pic.duel.seats){
    for(const edge of [-.54,.54]){
     const p=new Vector3(a.x+edge,a.y+1.56,-a.s).project(cam)
     assert.ok(Math.abs(p.x)<.983&&Math.abs(p.y)<.98,'Frame '+n+' x '+p.x.toFixed(3))
    }
   }
  }
 }
})
