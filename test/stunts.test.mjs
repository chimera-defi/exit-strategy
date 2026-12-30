import {test} from 'node:test'
import assert from 'node:assert/strict'
import {fresh,step,replay} from '../src/sim.js'
import {STEP,baseY,ground,rampAt,ferryX,CREW,END} from '../src/course.js'

function team(){
 const g=fresh()
 while(g.lead.s<60)step(g)
 assert.equal(g.line.length,1)
 return g
}
test('drift and release gives one short burst with a lateral impulse',()=>{
 const g=team()
 for(let n=0;n<40;n++)step(g,{steer:1,brake:true})
 assert.ok(g.windup>.23)
 const v=g.line[0].vx,charge=g.fuel
 step(g,{steer:1})
 assert.equal(g.boosting,true)
 assert.ok(g.swing>.7)
 assert.ok(g.line[0].vx>v+3)
 assert.ok(g.fuel>=charge)
 for(let n=0;n<120;n++)step(g,{})
 assert.equal(g.swing,0)
 assert.equal(g.events.filter(e=>e.kind==='swing').length,1)
 assert.deepEqual(replay(g.seed,g.record),g)
})
test('holding the brake for a straight stop does not trigger a slingshot',()=>{
 const g=team()
 for(let n=0;n<60;n++)step(g,{brake:true})
 step(g)
 assert.equal(g.swing,0)
})
test('a trailing chair rolls along its own surface throughout a full run',()=>{
 const g=fresh()
 let samples=0
 while(g.phase==='run'){
  const {s,x}=g.lead,p=CREW.find(([,d])=>d>s-.3)
  const target=p?p[0]:ferryX(g.time+Math.max(0, END+31-s)/26)
  step(g,{steer:(target-x)*.18,boost:s>1000})
  for(const a of g.line){
   if(a.air||a.s>END||g.events.at(-1)?.t===g.time&&g.events.at(-1)?.kind==='hire')continue
   const r=rampAt(a.s,a.x)
   const floor=baseY(a.s,a.x)+(r?r.rise*(1-(r.s-a.s)/r.run):0)
   assert.ok(Math.abs(a.y-floor)<.001)
   samples++
  }
 }
 assert.ok(samples>10000)
})
