import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync as file} from 'node:fs'
import {chairs,start,record,handoff,span,lens,lesson,impact,passed,heldTicks,share,finishShot,launchLens} from '../practice/turn.js'
import {step} from '../src/sim.js'
import {arriving} from '../src/outings.js'
import {develop,imprint,filmStrip} from '../src/negative.js'
import {runAgain} from '../src/takeTwo.js'

test('the original print hands over on the bend and carries all eight hits',()=>{
 const g=runAgain('D',record()),bend=lesson().reset()
 assert.equal(bend.tick,start)
 assert.equal(bend.gongs,7)
 assert.deepEqual(bend.line.map(r=>r.index),[1,2,3,4,5])
 assert.deepEqual([g.tick,g.score,g.gongs,g.line.length,g.outcome],[3402,400210,8,5,'landed'])
 const hit=impact(g)
 assert.equal(hit.actor,5)
 assert.equal(hit.value,24000)
 assert.ok(Math.abs(hit.leadX-hit.worldX)>14)
 const image=file(new URL('../practice/strike.jpg',import.meta.url))
 const photo=imprint(image,filmStrip(bend,g,true),lens)
 const read=develop(photo.subarray(0,65536))
 assert.deepEqual(read.lens,lens)
 assert.deepEqual(read.frame.record,bend.record)
 assert.deepEqual(read.whole.events,g.events)
 assert.equal(arriving(null,'#ride/all-eight'),'all-eight')
 assert.equal(arriving(null,'#ride/last-gong'),'last-gong')
})

test('all three gold bands match actual impacts at every release time',()=>{
 const practice=lesson()
 for(let held=0;held<=span;held++){
  const g=practice.reset()
  while(!impact(g)&&!passed(g)&&g.tick<start+220)practice.drive(g,held)
  const target=chairs.find(({band:[first,last]})=>held>=first&&held<=last)
  assert.equal(impact(g)?.actor,target?.seat,'release at tick '+held)
 }
 assert.equal(practice.reset().gongs,7)
})

test('each successful release picks up its own race with a one-button landing',()=>{
 const practice=lesson()
 for(const {seat,band:[first,last]} of chairs){
  for(let held=first;held<=last;held++){
   const key=arriving(null,'#ride/'+share(held))
   assert.equal(heldTicks(key),held)
   const {frame,whole}=finishShot(heldTicks(key)),g=practice.reset()
   while(g.tick<handoff)practice.drive(g,held)
   assert.deepEqual(g.record,frame.record)
   assert.deepEqual(impact(frame),impact(whole))
   assert.equal(impact(frame).actor,seat)
   assert.equal(frame.tick,handoff)
   assert.equal(frame.phase,'run')
   while(frame.phase==='run')step(frame,{boost:true})
   assert.deepEqual(frame.record,whole.record)
   assert.equal(frame.score,whole.score)
   assert.deepEqual([frame.gongs,frame.line.length,frame.outcome],[8,5,'landed'])
  }
 }
 for(const value of ['','000','-1','1.2','Infinity','150/0',span+1]){
  assert.equal(arriving(null,'#ride/finish-eight/'+value),undefined)
 }
})

test('each printed handoff includes the exact steering, launch view and matching code',()=>{
 const image=file(new URL('../practice/strike.jpg',import.meta.url))
 const codes=JSON.parse(file(new URL('../practice/print-codes.json',import.meta.url)))
 const paths=[]
 for(const {band:[first,last]} of chairs){
  for(let n=first;n<=last;n++){
   const {frame,whole}=finishShot(n)
   const photo=imprint(image,filmStrip(frame,whole,true),launchLens)
   const take=develop(photo.subarray(0,65536))
   assert.deepEqual(take.lens,launchLens)
   assert.deepEqual(take.frame.record,frame.record)
   assert.deepEqual(take.whole.record,whole.record)
   assert.deepEqual([take.frame.tick,take.frame.gongs,take.whole.score],[handoff,8,whole.score])
   assert.equal(Buffer.from(codes[share(n)],'base64').length,Math.ceil(45*45/8))
   paths.push(share(n))
  }
 }
 assert.deepEqual(Object.keys(codes).sort(),paths.sort())
})
