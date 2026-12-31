import test from 'node:test'
import assert from 'node:assert/strict'
import {step,idle} from '../src/sim.js'
import {freshDemo,demoCourse,DEMO_TRACK as T,GONG,GONGS,gongX,QUOTA} from '../src/demoday.js'
import {clamp} from '../src/course.js'

// Chases recruits, hugs the curb before each gong, lets the drift go, saves the last boost.
function drive({whip=true,boostEnd=true}={}){
 const g=freshDemo()
 while(g.phase==='run'){
  const a=g.lead,next=T.crew.find(([,s],i)=>s>a.s-1&&!g.line.some(c=>c.index===i+1))
  const gong=g.objects.find(o=>o.kind==='gong'&&!g.taken.has(o.id)&&o.s>a.s-4)
  let aim=next&&next[1]-a.s<80?next[0]:T.x0,brake=false
  if(whip&&gong&&g.line.length&&gong.s-a.s<30&&!(next&&next[1]<gong.s-10)){
   aim=T.x0+Math.sign(gong.x-T.x0)*7.6
   brake=gong.s-a.s>19
  }
  if(a.s>880)aim=gongX(g.time+Math.max(0,GONG-a.s)/Math.max(a.v,18))
  let steer=clamp((aim-a.x)/2.2-a.vx/14,-1,1)
  if(brake&&Math.abs(steer)<.25)steer=.25*Math.sign(gong.x-T.x0)
  const save=a.s<760||a.s>925||g.fuel>60
  step(g,{steer,brake,boost:!brake&&save&&(boostEnd||a.s<880)})
  assert.ok(Math.abs(a.x-T.x0)<=T.half+.001)
 }
 return g
}
test('slingshot the gongs, save boost, smash the big one',()=>{
 const g=drive()
 assert.equal(g.outcome,'landed',g.outcome+' gongs='+g.gongs)
 assert.ok(g.gongs>=QUOTA&&g.line.length>=3&&g.time<60)
})
test('a gong does not answer without a slingshot',()=>{
 const g=drive({whip:false})
 assert.equal(g.gongs,0)
 assert.notEqual(g.outcome,'landed')
})
test('no boost off the last ramp falls short',()=>{
 assert.equal(drive({boostEnd:false}).outcome,'missed')
})
test('holding boost straight through Demo Day still loses',()=>{
 const g=freshDemo()
 while(g.phase==='run')step(g,{steer:0,boost:true,brake:false})
 assert.equal(g.gongs,0)
 assert.notEqual(g.outcome,'landed')
})
test('an idle player earns no gong and no combo',()=>{
 const g=freshDemo()
 while(g.phase==='run')step(g,idle)
 assert.equal(g.gongs,0)
 assert.ok(g.peak<=1)
 assert.notEqual(g.outcome,'landed')
})
test('the course is well formed',()=>{
 const own=demoCourse()
 assert.deepEqual(own.map(o=>o.id),own.map((_,i)=>i))
 assert.equal(own.filter(o=>o.kind==='gong').length,GONGS.length)
 assert.equal(T.crew.length,5)
})
