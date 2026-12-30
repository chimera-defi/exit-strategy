import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,step} from '../src/sim.js'
import {OFFERS,SWEEPS,STRIKES,bait,available,PRIZE,remaining,footprint,strikeHeight} from '../src/buyout.js'
import {ground,rampAt,STEP,END,SEA,RAMP} from '../src/course.js'
import {fly} from '../src/airmail.js'

function snatch(){
 const g=fresh(382,true)
 assert.equal(bait(g),OFFERS[0])
 for(let i=0;!g.buyout&&i<360;i++){
  const a=g.lead
  step(g,{gas:1,steer:(a.yaw+Math.atan2(5-a.x,51-a.s))*2.7})
 }
 assert.ok(g.buyout)
 return g
}
function escape(g,n,mode){
 const a=g.lead
 let locks=0,tick=-1,spot
 for(let i=0;i<2700&&!g.buyout?.result;i++){
  const c=g.buyout
  const l=c.lock&&c.next-c.age<=1.04-n
  const steer=(a.yaw-Math.atan2(a.x+2,18))*1.36
  step(g,{gas:1,steer,boost:mode==='boost'&&l,brake:mode==='brake'&&l})
  if(c.lock){
   if(tick!==c.sweeps){tick=c.sweeps;spot={...c.target};locks++}
   const {x,s,y}=c.target
   assert.deepEqual([x,s,y],[spot.x,spot.s,spot.y])
  }
 }
 return locks
}

test('the golden offers sit clear of furniture, parked cars, ramps and sidewalks',()=>{
 const g=fresh(382,true)
 for(const p of OFFERS){
  assert.ok(Math.abs(p.x-42*Math.round(p.x/42))<6)
  assert.ok(!rampAt(p.s,p.x))
  assert.ok(g.objects.every(o=>o.speed||o.kind==='hire'||Math.abs(o.s-p.s)>=o.d/2+4.3||Math.abs(o.x-p.x)>=o.w/2+2.55))
 }
})
test('holding still leads to three bites and releases the street without ending the ride',()=>{
 const g=snatch()
 for(let i=0;i<1700&&!g.buyout?.result;i++)step(g,{brake:true})
 assert.equal(g.buyout.result,'eaten')
 assert.equal(g.buyout.hits,STRIKES)
 assert.equal(g.events.filter(e=>e.kind==='lock').length,STRIKES)
 assert.equal(g.events.filter(e=>e.kind==='bite').length,STRIKES)
 assert.equal(g.phase,'run')
 assert.ok(!g.shades)
 for(let i=0;i<850;i++)step(g,{brake:true})
 assert.equal(g.buyout,null)
 assert.equal(g.events.filter(e=>e.kind==='deal').length,1)
 assert.equal(available(g,OFFERS[0]),false)
 for(let i=0;i<400;i++)step(g,{gas:1})
 assert.equal(available(g,OFFERS[0]),true)
})
for(const response of ['boost','brake']){
 test('a '+response+' 160 ms after each lock beats the shark with real steering inputs',()=>{
  const g=snatch()
  assert.equal(escape(g,.16,response),SWEEPS)
  assert.equal(g.buyout.result,'escaped')
  assert.equal(g.shades,true)
  assert.equal(g.score>=PRIZE,true)
  assert.equal(g.events.filter(e=>e.kind==='escaped').length,1)
  assert.equal(g.buyout.age,19.8)
  const controls=g.events.filter(e=>['lock','bite','evade'].includes(e.kind))
  for(let i=0;i<SWEEPS;i++){
   const [start,end]=controls.slice(i*2,i*2+2)
   assert.equal(start.kind,'lock')
   assert.ok(Math.abs(end.t-start.t-1.04)<STEP)
  }
 })
}
test('a takeoff escapes a marked spot and the next attack follows Pip into the air',()=>{
 const g=snatch()
 while(g.time<9&&!g.buyout.lock)step(g,{brake:true})
 const mark=g.buyout.target.y
 fly(g)
 for(let i=0;i<650;i++)step(g,{})
 assert.ok(g.flight)
 assert.equal(g.buyout.safe>0,true)
 assert.ok(g.buyout.target.air)
 assert.ok(g.buyout.target.y>mark+8)
 const b=g.buyout.shark
 assert.ok(b.y>=ground(b.s)+10)
})

test('the countdown drains continuously through the warning, including on takeoff',()=>{
 const g=snatch()
 for(let i=0;i<2360&&!g.buyout.result;i++){
  const c=g.buyout
  const countdown=remaining(c),sweeps=c.sweeps
  if(i===365)fly(g)
  step(g,{brake:true})
  const next=remaining(c)
  if(sweeps===c.sweeps){
   assert.ok(next<countdown&&next>=0)
   assert.ok(countdown-next<.003)
  }else if(c.result)assert.equal(next,0)
  else assert.ok(next>.99)
 }
})
test('the cross section of an air intercept shrinks at a different altitude',()=>{
 const p={radius:6.45,air:true,y:73}
 assert.equal(footprint(p,73),6.45)
 assert.ok(Math.abs(footprint(p,78)-Math.sqrt(6.45**2-25))<1e-8)
 assert.equal(footprint(p,66),0)
 assert.equal(footprint({...p,air:false},74.36),6.45)
})
test('the projected light follows the pavement, ramps and water',()=>{
 for(const r of RAMP)assert.ok(Math.abs(strikeHeight(r.x,r.s)-ground(r.s)-r.rise)<1e-8)
 assert.equal(strikeHeight(3,60),ground(60))
 assert.equal(strikeHeight(0,END+1),SEA)
})
