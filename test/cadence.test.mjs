import test from 'node:test'
import assert from 'node:assert/strict'
import {STEP} from '../src/course.js'
import {stepDue,afterStep} from '../src/cadence.js'

function sample(times){
 let last=times[0],pending=0,ticks=0
 for(const t of times.slice(1)){
  pending+=t-last
  last=t
  while(stepDue(pending)){
   pending=afterStep(pending)
   ticks++
  }
  assert.ok(pending>=0&&pending<STEP)
  assert.equal(ticks,Math.floor((t-times[0])/STEP+1e-7))
 }
 return ticks
}

test('fixed steps match each frame boundary across display rates',()=>{
 for(const hz of [24,30,60,90,120,144]){
  const times=Array.from({length:4*hz+1},(_,i)=>i/hz)
  assert.equal(sample(times),480)
 }
})
test('mixed frame intervals preserve fractional time late in a session',()=>{
 const times=[86400]
 for(let i=0;i<2000;i++)times.push(times.at(-1)+[5,16,23,11,46,8][i%6]/1000)
 sample(times)
})
test('only roundoff at a tick boundary can trigger an early step',()=>{
 assert.equal(stepDue(0),false)
 assert.equal(stepDue(STEP-.000001),false)
 assert.equal(stepDue(STEP-1e-13),true)
 assert.equal(afterStep(STEP-1e-13),0)
 assert.equal(afterStep(STEP*2),STEP)
})
