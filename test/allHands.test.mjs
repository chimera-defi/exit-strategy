import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,step} from '../src/sim.js'
import {STEP} from '../src/course.js'
import {board,DOCKS} from '../src/tide.js'
import {ORIGIN,desks,begin,line,cast,again,echo,available,forecast} from '../src/allHands.js'
import {traveller} from '../src/tickets.js'

function setup(){
 const g=fresh(382,true);board(g,DOCKS)
 const m=begin(g)
 return {g,m}
}
function draw(m,id,offset=0){
 const d=desks[id]
 if(offset)line(m,{x:d.x/2+offset*Math.cos(d.angle),s:d.s/2-offset*Math.sin(d.angle)})
 line(m,d)
}
function finish(g){
 for(let i=0;i<981;i++){
  step(g,{})
  if(['plan','finish'].includes(g.bay.meeting.stage))return
 }
 throw Error('Crossing never resolved')
}
test('three direct lines, three evasions, one meeting with six synchronized boats',()=>{
 const {g,m}=setup()
 const team=[]
 for(const [id,offset] of [0,9,9,0,9,0].entries()){
  draw(m,id,offset)
  assert.ok(cast(g))
  for(let n=0;n<100;n++){
   step(g,{})
   for(const [i,t] of team.entries())assert.deepEqual(echo(m,i),t[n+1])
  }
  finish(g)
  assert.equal(m.team.length,id+1,'at '+id)
  assert.equal(available(m,id),false)
  const t=m.team[id]
  team.push(structuredClone(t.frames))
  assert.equal(t.id,id)
  assert.equal(t.frames.at(-1).x,desks[id].x)
 }
 assert.equal(m.attempts,6)
 assert.equal(m.stage,'finish')
 assert.equal(g.events.filter(e=>e.kind==='hands').length,1)
 const earned=[]
 const pass=traveller({passport:{stamps:[]},earn(id){earned.push(id)}})
 pass.award(g,g.events.at(-1))
 assert.deepEqual(earned,['city/hands'])
 again(g)
 for(let tick=0;tick<385;tick++){
  for(const [i,t] of team.entries()){
   assert.deepEqual(echo(m,i),t[Math.round(Math.min(m.age/3.2,1)*(t.length-1))])
  }
  step(g,{})
 }
 finish(g)
 assert.equal(m.stage,'finish')
 assert.equal(g.events.filter(e=>e.kind==='hands').length,1)
 for(const [i,t] of team.entries())assert.deepEqual(t,m.team[i].frames)
})
test('swimming into a fin rewinds the player without deleting any previous route',()=>{
 const {g,m}=setup()
 draw(m,0);cast(g);finish(g)
 const first=structuredClone(m.team[0])
 draw(m,1);cast(g);finish(g)
 assert.equal(m.stage,'plan')
 assert.equal(m.team.length,1)
 assert.equal(m.issue,'fin')
 assert.equal(g.lead.s,ORIGIN)
 assert.deepEqual(first,m.team[0])
 draw(m,0)
 assert.ok(!cast(g))
 assert.equal(m.attempts,2)
 again(g)
 assert.equal(m.team.length,0)
 assert.ok(available(m,0))
})
test('waiting to plan, driving with the keys and restarting are independent of real time',()=>{
 const {g,m}=setup()
 for(let n=0;n<14/STEP;n++)step(g,{})
 assert.equal(m.attempts,0)
 step(g,{gas:1})
 assert.equal(m.stage,'go')
 for(let n=0;n<10;n++)step(g,{gas:1,steer:1})
 assert.ok(g.lead.x>0)
 again(g)
 assert.equal(m.stage,'plan')
 assert.equal(g.lead.x,0)
 for(let n=0;n<90;n++)step(g,{gas:1})
 assert.equal(m.stage,'plan')
 step(g,{})
 step(g,{gas:-1})
 finish(g)
 assert.deepEqual(m.team.map(k=>k.id),[3])
})

test('the preview sails the exact released line without affecting the active log',()=>{
 for(const id of [1,2,3,4,0,5])for(const offset of [0,5,7,9,13]){
  const {g,m}=setup()
  draw(m,id,offset)
  const before=JSON.stringify(g)
  const f=forecast(m)
  assert.equal(JSON.stringify(g),before)
  assert.equal(f.target,id)
  cast(g)
  while(m.stage==='go')step(g,{})
  assert.equal(f.issue,m.issue)
  assert.deepEqual(f.frames,m.frames)
 }
})
test('pull a stroke back to the chair to cancel a throw, or trace back to undo the last bend',()=>{
 const {g,m}=setup()
 for(let n=0;n<=25;n++)line(m,{x:0,s:n})
 assert.equal(m.aim,0)
 for(let n=24;n>=14;n--)line(m,{x:0,s:n})
 assert.ok(m.drawing.every(p=>p.s<=15))
 assert.equal(m.aim,null)
 line(m,{x:.06,s:0})
 assert.equal(forecast(m),null)
 assert.ok(!cast(g))
 assert.equal(m.attempts,0)
})