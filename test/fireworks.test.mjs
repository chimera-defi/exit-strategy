import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {fresh,step} from '../src/sim.js'
import {fly} from '../src/airmail.js'
import {sunbird} from '../src/sunbird.js'
import {stuntRun} from '../src/stunt.js'
import {projection} from '../src/cuts.js'
import {curtainTime,celebration,nightFlight,watchBridge} from '../src/fireworks.js'

test('the golden flight uses live controls and a player can move the camera immediately',()=>{
 const g=fresh(382,true)
 fly(g);nightFlight(g)
 assert.equal(curtainTime(g,0),0)
 const c={azimuth:0,elevation:0}
 watchBridge(c,g,false)
 assert.ok(c.elevation<-.17)
 const change={azimuth:.23,elevation:0}
 watchBridge(change,g,false)
 assert.equal(change.azimuth,.23)
 const reset={azimuth:0,elevation:0}
 watchBridge(reset,g,false)
 assert.deepEqual(reset,{azimuth:0,elevation:0})
 for(let i=0;i<910;i++)step(g,{steer:i<60?.47:0})
 assert.ok(curtainTime(g,0)>7)
 assert.ok(g.lead.x>15&&g.lead.s>1250)
 assert.equal(g.flight.stage,'pilot')
 fly(g)
 for(let i=0;g.flight&&i<1900;i++)step(g,{})
 assert.ok(!g.flight&&g.lead.s<=1052)
})
test('the finish and bridge fire on the game clock and on reverse film seeks',()=>{
 const g=fresh(382,true)
 fly(g)
 for(let i=0;i<6900&&!g.flight.salute;i++)step(g,{})
 assert.equal(curtainTime(g,0),0)
 assert.ok(g.lead.s>=1115&&g.lead.s<=1115.5)
 const film=projection(stuntRun().run)
 const times=[10.9,12.76,.7,2.4,11.44,12.76].map(t=>{
  const p=film.frame(t)
  return curtainTime(p.race,p.ending,p.duel)
 })
 assert.ok(times[0]>0&&times[0]<times[1]);assert.equal(times[1],times[5])
 assert.equal(times[2],-1);assert.equal(times[3],-1)
 assert.equal(curtainTime({outcome:'swim'},2),-1)
 assert.equal(curtainTime({bay:{funded:8},time:9},0),1)
 assert.equal(curtainTime({},.2,{seats:[{outcome:'landed'}],phase:'end',winner:0}),.2)
})
test('a celebration draws two batches at any playhead and one reduced motion pose',()=>{
 const s=new T.Scene(),show=celebration(s,{value:1})
 show(-1,false)
 assert.equal(s.children.length,0)
 const sample=(t,still=false)=>{
  show(t,still)
  assert.equal(s.children.length,2)
  return s.children.map(m=>({n:m.visible?m.geometry.instanceCount:0,t:m.material.uniforms.time.value}))
 }
 const loud=sample(2.2)
 assert.ok(loud.every(v=>v.n>0))
 const quiet=sample(.01,true)
 assert.deepEqual(quiet,sample(6.6,true))
 assert.deepEqual(loud,sample(2.2))
 assert.ok(sample(7).every(m=>!m.n))
})
test('the halo belongs to the bird in all three stages',()=>{
 const kite=sunbird({value:1},false)
 const halo=kite.root.getObjectByName('Sun on the folds')
 for(const [gold,perch] of [[false,1],[false,0],[true,0],[true,1]]){
  kite.pose(.83,{gold,perch,bank:0,flap:.33})
  assert.equal(halo.count,gold?23:1)
  assert.equal(halo.material.uniforms.lift.value,1-perch)
 }
})
