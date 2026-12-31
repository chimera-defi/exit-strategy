import test from 'node:test'
import assert from 'node:assert/strict'
import {imprint,filmStrip,develop,lensData} from '../src/negative.js'
import {stuntRun} from '../src/stunt.js'
import {fresh,step,replay} from '../src/sim.js'
import {pack} from '../src/reel.js'
import {freshAvenue} from '../src/avenue.js'
import {freshDemo} from '../src/demoday.js'
import {debut,secondBell} from '../src/prospectus.js'
import {secondJump} from '../src/takeTwo.js'

const lens=lensData([2,5.25,.182,.8,-.25,true,true])
const jpeg=Uint8Array.of(255,216,255,224,0,7,74,70,73,70,0,255,219,0,2,255,218,0,8,255,217)
const original=stuntRun().run

test('a live shot restores the exact chair mid-pivot without predicting the ending',()=>{
 const g=fresh()
 while(!g.pivot)step(g,{steer:.07,brake:true})
 for(let i=0;i<30;i++)step(g,{steer:.2,boost:true})
 const title=imprint(jpeg,filmStrip(g),lens)
 assert.deepEqual(title.slice(0,11),jpeg.slice(0,11))
 assert.equal(title[11],255)
 assert.equal(title[12],239)
 assert.deepEqual(title.slice(11+title.length-jpeg.length),jpeg.slice(11))
 const card=develop(title)
 assert.equal(card.ghost,null)
 assert.deepEqual(card.lens,lens)
 assert.deepEqual(card.frame,g)
})
test('scrubbed shots carry both the original race and the chosen handoff',()=>{
 for(const t of [0,1193,original.tick-1]){
  const frame=replay(382,original.record.slice(0,t))
  const card=develop(imprint(jpeg,filmStrip(frame,original),lens))
  assert.equal(card.ghost.join,t)
  assert.deepEqual(card.ghost.run,original)
  assert.deepEqual(card.frame,frame)
 }
})
test('a photo of the start works, other modes still print as plain JPEGs',()=>{
 assert.deepEqual(develop(imprint(jpeg,'START',lens)).frame,fresh())
 for(const course of ['old','new']){
  const g=fresh(382,false,course)
  for(const tick of [0,1,225]){
   while(g.tick<tick)step(g,{boost:true})
   const shot=develop(imprint(jpeg,filmStrip(g),lens))
   assert.equal(shot.frame.course,course)
   assert.deepEqual(shot.frame,g)
  }
 }
 for(const state of [fresh(382,true),{...fresh(),team:0},original])
  assert.equal(imprint(jpeg,filmStrip(state),lens),jpeg)
})
test('transcoded photos, truncated strips, invalid lenses and finished prefixes have no handoff',()=>{
 const data=imprint(jpeg,'START',lens)
 for(let len=0;len<data.length-jpeg.length;len++)assert.equal(develop(data.subarray(0,len)),null)
 assert.equal(develop(jpeg),null)
 for(const controls of ['','ES1-not-a-race','ES2-0-fake',pack(original.record)])
  assert.equal(develop(imprint(jpeg,controls,lens)),null)
 for(const bad of [{},[...lens,0],[1,1,1,0,1,1,1],[0,0,0,1,0,'true',0]])
  assert.equal(develop(imprint(jpeg,'START',bad)),null)
})

test('a Series B or Demo Day snapshot can be driven from its own road',()=>{
 for(const create of [freshAvenue,freshDemo]){
  const g=create()
  for(const length of [0,163,750]){
   while(g.tick<length)step(g,{steer:.1,boost:true})
   const saved=develop(imprint(jpeg,filmStrip(g),lens))
   assert.deepEqual(saved.frame,g)
   assert.equal(saved.whole,null)
  }
  while(g.phase==='run')step(g)
  const ready=secondJump(g)
  const shot=develop(imprint(jpeg,filmStrip(ready,g),lens))
  assert.deepEqual(shot.frame,ready)
  assert.deepEqual(shot.whole,g)
  step(shot.frame,{steer:-1})
  assert.deepEqual(shot.whole,g)
 }
})

test('Watch retains the complete IPO win while Drive starts at the approach',()=>{
 const win=debut(),frame=secondBell(win)
 const code=filmStrip(frame,win,true)
 const pic=develop(imprint(jpeg,code,lens))
 assert.deepEqual(pic.frame,frame)
 assert.deepEqual(pic.whole,win)
 assert.equal(pic.whole.outcome,'public')
 const tail=code.split('-').slice(3).join('-')
 for(const wrong of ['ES4-N-0-'+tail,'ES4-P-zzz-'+tail,'ES4-P-0-!','ES4-P-1-','ES4-P-00-','ES4-B-0-'+pack([63]).slice(4)])
  assert.equal(develop(imprint(jpeg,wrong,lens)),null)
})
