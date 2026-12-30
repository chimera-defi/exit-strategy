import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,step,replay,encode,decode} from '../src/sim.js'
import {END,CREW,SHIFT,STEP,ferryX,ground,RAMP} from '../src/course.js'

function run(steering,throttle,seed=382){
 const g=fresh(seed)
 while(g.phase==='run'){
  const {s,x}=g.lead
  const p=CREW.find(([,d])=>d>s-.3)
  const target=p?p[0]:ferryX(g.time+Math.max(0, END+31-s)/26)
  step(g,{steer:steering?(target-x)*.18:0,boost:throttle(s)})
  assert.ok(Number.isFinite(g.lead.y)&&Number.isFinite(s))
  assert.ok(g.fuel>=0&&g.fuel<=100)
  assert.ok(g.tick<=SHIFT/STEP)
 }
 return g
}
test('a late burn can deliver the whole company',()=>{
 const g=run(true,s=>s>1000)
 assert.equal(g.outcome,'landed')
 assert.equal(g.line.length,5)
 assert.equal(g.events.filter(e=>e.kind==='hire').length,5)
 assert.ok(g.airtime>2)
 const result=structuredClone(g)
 step(g,{steer:1,boost:true})
 assert.deepEqual(g,result)
})
test('running out of propellant can leave a perfect team in the bay',()=>{
 const g=run(true,()=>true)
 assert.equal(g.outcome,'swim')
 assert.equal(g.line.length,5)
 assert.ok(g.lead.s<END+23+2)
})
test('neither hands off nor taping down thrust wins the race',()=>{
 assert.equal(run(false,()=>true).outcome,'solo')
 assert.equal(run(false,()=>false).outcome,'late')
})
test('the replay uses the same fixed input clock as live play',()=>{
 const a=run(true,s=>s>1000)
 const b=replay(a.seed,a.record)
 assert.deepEqual(a,b)
 assert.equal(a.tick,a.record.length)
 assert.deepEqual(a.events.map(e=>e.id),a.events.map((_,i)=>i+1))
 const struck=a.events.filter(e=>e.object!==undefined)
 assert.equal(new Set(struck.map(e=>e.object)).size,struck.length)
})
test('all control words round trip exactly',()=>{
 for(let x=-63;x<=63;x++)for(const brake of [false,true])for(const boost of [false,true]){
  const i={steer:x/63,brake,boost}
  assert.deepEqual(decode(encode(i)),i)
 }
})
test('terraces are continuous, with level intersections',()=>{
 for(let i=1;i<=END;i++)assert.ok(ground(i)<=ground(i-1)&&ground(i)>=ground(i-1)-.22)
 for(let s=64;s<END;s+=64)assert.equal(ground(s-8),ground(s+8))
 assert.equal(RAMP.at(-1).s,END)
})
