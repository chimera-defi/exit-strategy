import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Vector3} from 'three'
import {pivotAngle,step,fresh,decode,replay} from '../src/sim.js'
import {stuntRun} from '../src/stunt.js'
import {projection} from '../src/cuts.js'
import {filmCamera} from '../src/director.js'
import {RAMP} from '../src/course.js'

test('one drift tap spins the chair, holding it does not farm the same jump',()=>{
 const g=fresh()
 while(!g.lead.air)step(g,{})
 step(g,{brake:true})
 assert.ok(g.pivot)
 const raised=g.fuel
 let prev=0
 while(g.lead.air){
  const turn=Math.abs(pivotAngle(g))
  if(g.pivot&&!g.pivot.complete)assert.ok(turn>=prev)
  prev=turn
  step(g,{brake:true})
 }
 assert.ok(g.fuel>raised)
 assert.equal(pivotAngle(g),0)
 assert.equal(g.events.filter(e=>e.kind==='turn').length,1)
 assert.equal(g.pivots,1)
})

test('there is no spin for a road skid or an input right before touchdown',()=>{
 const g=fresh()
 while(!g.lead.air)step(g,{})
 while(g.lead.air)step(g,{brake:g.lead.air>.61})
 while(g.lead.s<42)step(g,{brake:true,steer:1})
 assert.equal(g.pivot,null)
 assert.equal(g.pivots,0)
})

test('the stunt reel is a playable five-hire ghost with one pivot per ramp and a window spin',()=>{
 const {run,record,frames}=stuntRun()
 const count=k=>run.events.filter(e=>e.kind===k).length
 assert.equal(count('pivot'),RAMP.length+1)
 assert.equal(count('launch'),RAMP.length)
 assert.ok(count('swing')>=1&&count('smash')>=10)
 assert.equal(run.line.length,5)
 assert.equal(run.outcome,'landed')
 assert.deepEqual(run,replay(run.seed,record))
 const other=fresh()
 for(const [tick,code] of record.entries()){
  assert.equal(frames[tick].yaw,other.lead.yaw+pivotAngle(other))
  step(other,decode(code))
 }
 assert.deepEqual(other,run)
})

test('the stunt camera keeps the chair framed during a spin on the road and on a phone',()=>{
 const player=projection(stuntRun().run)
 const shot=player.plan.shots.find(s=>s.cam==='pivot')
 assert.ok(shot)
 const half=player.frame(shot.start+shot.duration*.5).race
 assert.ok(Math.abs(half.pivot.turn-.5)<.013)
 for(const aspect of [16/9,390/844,320/740,1,7/3]){
  const cam=new PerspectiveCamera(55,aspect,.11,1024)
  for(let i=0;i<60;i++){
   const pic=player.frame(shot.start+shot.duration*i/60)
   filmCamera(cam,pic,false)
   const {x,s,y}=pic.seat.lead
   const pt=new Vector3(x,y+1.12,-s).project(cam)
   assert.ok(Math.abs(pt.x)<.86&&Math.abs(pt.y)<.79&&pt.z<1)
  }
 }
})
