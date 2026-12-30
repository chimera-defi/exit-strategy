import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,step} from '../src/sim.js'
import {fly,ROUNDS,UNICORN,waypoint,rounds,bridgeLine,floor,boomRoom} from '../src/airmail.js'
import {ground,rampAt,clamp} from '../src/course.js'
import {STOPS} from '../src/tour.js'

function move(a,p,fast){
 if(!p)return {brake:true}
 const diff=Math.atan2(p.x-a.x,p.s-a.s)+a.yaw
 const h=p.y-a.y-.65
 return {steer:clamp(Math.atan2(Math.sin(diff),Math.cos(diff))*2.35,-1,1),
  gas:clamp(h*.132,-1,1),boost:fast&&Math.abs(diff)<.31&&Math.abs(h)<9}
}
function clearance(a){
 const h=a.y-ground(a.s)
 assert.ok(h<113.001)
 assert.ok(Math.hypot(a.x+88,a.s-756)>=33.98,'western tower')
 assert.ok(Math.hypot(a.x-93,a.s-869)>=30.98,'eastern tower')
 assert.ok(Math.hypot(a.x+142.35,a.s-bridgeLine(-142.35))>=23.98,'bridge pier')
 if(Math.abs(bridgeLine(a.x)-a.s)<26)assert.ok(h<=31.01,'bridge deck')
}
function land(g){
 for(let i=0;i<5000&&g.flight;i++){
  step(g)
  clearance(g.lead)
 }
 const a=g.lead
 assert.equal(g.flight,null)
 assert.equal(a.air,0)
 assert.equal(a.y,ground(a.s))
 assert.ok(!rampAt(a.s,a.x))
 assert.ok(a.s>12&&a.s<1065)
 assert.ok([0,42,-42].includes(a.x))
 if(a.x)assert.ok(a.s>57&&a.s<1031)
}
test('nine rings are reachable by steering, climbing and diving on the normal controls',()=>{
 for(const fast of [true,false]){
  const g=fresh(382,true)
  fly(g)
  let cmd
  for(let i=0;i<8640&&g.rings!==UNICORN;i++){
   if(i%12===0)cmd=move(g.lead,ROUNDS[rounds(g)],fast)
   step(g,cmd)
   clearance(g.lead)
   if(g.flight.stage==='pilot')assert.ok(g.flight.height>=floor(g.lead.x,g.lead.s))
  }
  assert.equal(g.rings,UNICORN)
  assert.equal(waypoint(g),null)
  assert.deepEqual(g.events.filter(e=>e.kind==='round').map(e=>e.index),[0,1,2,3,4,5,6,7,8])
  assert.equal(g.slides,0)
  assert.equal(g.record.length,0)
  assert.equal(g.phase,'run')
  assert.ok(g.time<60,g.time)
  fly(g)
  land(g)
  assert.ok(g.events.some(e=>e.kind==='touchdown'))
 }
})
test('an uncontrolled dive can fly beneath the bridge, turn and come back',()=>{
 const g=fresh(382,true)
 fly(g)
 let bridge=false,back=false
 for(let i=0;i<10200;i++){
  step(g,{boost:true,gas:-1})
  const a=g.lead
  clearance(a)
  if(a.s>1540)bridge=true
  if(bridge&&a.s<1420){back=true;break}
 }
 assert.ok(bridge&&back)
 assert.ok(g.rings!==UNICORN)
})
test('land near a selected slide and drive the final metres to earn it',()=>{
 for(const [i,p] of STOPS.entries()){
  const g=fresh(382,true)
  fly(g)
  for(let n=0;n<432;n++)step(g,{steer:i%2?.13:-.13})
  fly(g,p)
  land(g)
  assert.equal(g.slides,0)
  for(let n=0;n<220&&!g.slides;n++)step(g,{gas:1})
  assert.equal(g.slides,1<<i)
  assert.equal(g.events.filter(e=>e.kind==='slide').length,1)
 }
})
test('takeoff, aborted landing and approach avoid the downtown towers',()=>{
 for(const [x,s] of [[-126,756],[127,866],[-112,722],[120,850],[-175,1579],[142,1596],[84,1050],[4,341]]){
  const g=fresh(382,true)
  fly(g)
  for(let i=0;i<254;i++)step(g)
  assert.ok(Math.hypot(x-93,s-869)>=31)
  Object.assign(g.lead,{x,s,y:ground(s)+31})
  g.flight.height=31
  fly(g,STOPS[4])
  for(let i=0;i<19;i++){step(g);clearance(g.lead)}
  fly(g)
  assert.equal(g.flight.stage,'pilot')
  fly(g,STOPS[3])
  land(g)
 }
})
test('wings stay stowed in the downhill race and during a duel',()=>{
 const g=fresh()
 fly(g)
 assert.equal(g.flight,null)
 g.duel=true
 fly(g)
 assert.equal(g.flight,null)
})

test('takeoffs ease into the updraft above every part of downtown',()=>{
 for(const s of [310,349,413,520,608,700,745,900,996,1044]){
  for(const x of s<1024?[0,42,-42]:[0]){
   const g=fresh(382,true)
   const a=g.lead
   Object.assign(a,{x,s,y:ground(s),v:18,yaw:0})
   fly(g)
   for(let i=0;i<237;i++){
    const y=a.y
    step(g)
    clearance(a)
    assert.ok(Math.abs(a.y-y)<.5,`vertical step at ${x} / ${s} of ${a.y-y}m`)
   }
   assert.equal(g.flight.stage,'pilot')
   assert.ok(g.flight.height>=floor(a.x,a.s))
  }
 }
})
test('pulling out over the bay preserves pier clearance and bridge headroom',()=>{
 for(const [x,s,h] of [[-170.8,1549.3,14],[23,bridgeLine(23),13],[-166,bridgeLine(-142),15]]){
  const g=fresh(382,true)
  fly(g)
  for(let i=0;i<239;i++)step(g)
  Object.assign(g.lead,{x,s,y:ground(s)+h})
  g.flight.height=h
  fly(g);fly(g)
  for(let i=0;i<212;i++){
   step(g)
   clearance(g.lead)
   if(i===11||i===39){fly(g);fly(g)}
  }
  fly(g,STOPS[4])
  land(g)
 }
})
test('camera retracts on a bank near towers and restores its full length in the open',()=>{
 const a={x:-54,s:756}
 assert.equal(boomRoom(a,-45,766),1)
 assert.equal(boomRoom(a,-54,743),1)
 assert.equal(boomRoom(a,-66,756),.5)
 assert.equal(boomRoom({x:62,s:869},74,869),.5)
})
test('calling a slide during launch clears the adjacent roofs before crossing the block',()=>{
 const g=fresh(382,true)
 Object.assign(g.lead,{x:0,s:700,y:ground(700),v:0})
 fly(g)
 for(let i=0;i<12;i++)step(g)
 fly(g,STOPS[0])
 const a=g.lead
 for(let i=0;i<750&&g.flight&&a.s>610;i++){
  const y=a.y
  step(g)
  assert.ok(Math.abs(a.y-y)<.6)
  if(a.s<699.99)assert.ok(a.y-ground(a.s)>=floor(a.x,a.s)-.001)
 }
 assert.ok(a.s<=610)
 land(g)
})
