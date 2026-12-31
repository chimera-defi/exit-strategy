import test from 'node:test'
import assert from 'node:assert/strict'
import {step,fresh,idle,replay} from '../src/sim.js'
import {freshAvenue,AVENUE_TRACK as T,carX,roofY,FRONT,BACK,CARS,DEPTH,avenueCourse} from '../src/avenue.js'
import {clamp,ground,ferryX} from '../src/course.js'

// Drives for the next recruit, otherwise the middle, then tracks the car.
function drive(boost=true){
 const g=freshAvenue()
 while(g.phase==='run'){
  const a=g.lead,next=T.crew.find(([,s],i)=>s>a.s-1&&!g.line.some(c=>c.index===i+1))
  let aim=next&&next[1]-a.s<110?next[0]:T.x0
  if(a.s>930)aim=carX(g.time+Math.max(0,FRONT+6-a.s)/Math.max(a.v,18))
  const save=next===undefined||a.s>900||g.fuel>55
  step(g,{steer:clamp((aim-a.x)/2.2-a.vx/14,-1,1),boost:boost&&(save||a.s>930),brake:false})
  assert.ok(Number.isFinite(a.x+a.y+a.s))
  assert.ok(Math.abs(a.x-T.x0)<=T.half+.001)
 }
 return g
}
test('the last cable car can be caught with a full team',()=>{
 const g=drive()
 assert.equal(g.outcome,'landed',g.outcome+' s='+g.lead.s.toFixed(1)+' v='+g.lead.v.toFixed(1)+' hires='+g.line.length)
 assert.ok(g.line.length>=3)
 assert.ok(g.time<60)
 assert.equal(g.lead.y,roofY())
 assert.ok(g.lead.s>=FRONT&&g.lead.s<=BACK)
 assert.ok(g.score>15000)
})
test('the Series B banner and final approach keep the action obvious',()=>{
 assert.match(T.banner,/hire 3/i)
 assert.match(T.banner,/cable car/i)
 const g=freshAvenue()
 const save=T.finale(g,92)
 assert.match(save[0],/save boost/i)
 assert.match(save[0],/last jump/i)
 const center=T.finale(g,60)
 assert.match(center[0],/center/i)
 assert.match(center[0],/hold boost/i)
 assert.ok(center[1])
 const late=T.finale(g,20)
 assert.match(late[0],/Hold boost/)
 assert.ok(late[1])
})
test('every roof the judge accepts has a car drawn under it',()=>{
 for(let s=FRONT;s<=BACK;s+=.05)assert.ok(CARS.some(c=>Math.abs(s-c)<=DEPTH/2+1e-9),'gap at '+s.toFixed(2))
})
test('coasting off the last ramp misses the car',()=>{
 const g=drive(false)
 assert.equal(g.outcome,'missed')
 assert.ok(g.lead.s<=BACK+1)
})
test('hands off the chair never catches it',()=>{
 const g=freshAvenue()
 while(g.phase==='run')step(g,idle)
 assert.ok(['missed','late'].includes(g.outcome),g.outcome)
})
test('the avenue is its own course and leaves the original run alone',()=>{
 const own=avenueCourse()
 assert.deepEqual(own.map(o=>o.id),own.map((_,i)=>i))
 assert.ok(own.every(o=>Math.abs(o.x-T.x0)<=T.half+.1))
 const g=fresh()
 assert.equal(g.track,undefined)
 while(g.phase==='run')step(g,{steer:0,boost:true,brake:false})
 const again=replay(382,g.record)
 assert.equal(again.outcome,g.outcome)
 assert.equal(again.score,g.score)
})
