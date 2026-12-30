import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,step} from '../src/sim.js'
import {STOPS,found,complete,nextSlide,route} from '../src/tour.js'
import {traffic} from '../src/course.js'

function move(x,s,a){
 const dx=x-a.x,ds=s-a.s,d=Math.hypot(dx,ds),angle=a.yaw-Math.atan2(-dx,ds)
 const err=Math.atan2(Math.sin(angle),Math.cos(angle))
 const speed=Math.hypot(a.v,a.slip)
 const slow=speed*speed/45
 return {steer:Math.max(-1,Math.min(1,err*2.7)),brake:Math.abs(err)>1.18||d<slow+.32,gas:Math.min(1,.33+(d-slow)/18)}
}
test('all six slides can be driven to through traffic without moving the player by hand',()=>{
 const g=fresh(382,true)
 const trip=[[0,64],[-42,64],[-43,160],[-42,192],[42,192],[43,288],[42,320],[-42,320],[-42,416],[-42,448],[42,448],[42,608],[42,640],[-42,640],[-42,800],[-42,896],[42,896],[42,992]]
 for(const [x,s] of trip){
  const a=g.lead
  let i=0
  while(++i<3200&&(Math.hypot(x-a.x,s-a.s)>=1.86||Math.abs(a.v)>=3.54))step(g,move(x,s,a))
  assert.ok(i<3200,'Missed '+[x,s])
 }
 assert.equal(found(g),6)
 assert.equal(g.slides,complete)
 assert.equal(nextSlide(g),null)
 assert.equal(g.record.length,0)
 assert.deepEqual(g.events.filter(e=>e.kind==='slide').map(e=>e.index),[0,1,2,3,4,5])
 for(let i=0;i<480;i++)step(g,{brake:true})
 assert.equal(g.events.filter(e=>e.kind==='slide').length,6)
})
test('the guide routes via a crossing and commits to the correct lane during a turn',()=>{
 const g=fresh(382,true),p=STOPS[0]
 assert.equal(nextSlide(g).id,0)
 assert.equal(route(g.lead,p).s,64)
 assert.equal(route({x:0,s:60},p).x,-42)
 assert.equal(route({x:-24,s:64},p).x,-42)
 assert.equal(route({x:-36,s:64},p).s,p.s)
 assert.equal(route({x:32,s:254.9},p).s,256)
 assert.equal(route({x:0,s:198},p).s,192)
 g.destination=3
 assert.equal(nextSlide(g).id,3)
 g.slides=1<<3
 assert.equal(nextSlide(g).id,0)
})
test('cross traffic on the Free Ride grid stays continuous through U turns',()=>{
 const g=fresh(382,true)
 for(const o of g.objects.filter(o=>o.speed)){
  let last=traffic(o,0,true)
  for(let i=1;i<=3600;i++){
   const p=traffic(o,i/120,true)
   assert.ok(Math.abs(p.x)<46&&Math.abs(p.s-o.s)<3)
   assert.ok(Math.hypot(p.x-last.x,p.s-last.s)<.11)
   last=p
  }
  assert.equal(traffic(o,1,false).s,o.s)
 }
})
test('crashed cars reappear after driving away, with the original id',()=>{
 const g=fresh(382,true)
 const o=g.objects.find(o=>o.avenue&&o.kind==='parked')
 g.lead.s=o.s;g.lead.x=o.x;g.lead.y=-90
 step(g,{brake:true})
 assert.equal(g.taken.has(o.id),true)
 assert.ok(g.events.find(e=>e.object===o.id&&e.kind==='hit'))
 g.lead.x=0;g.lead.s=26
 for(let i=0;i<2600;i++)step(g,{brake:true})
 assert.equal(g.taken.has(o.id),false)
 assert.equal(g.restore.has(o.id),false)
})
