import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,step} from '../src/sim.js'
import {DOCKS,board,express,select,onward} from '../src/tide.js'
import {traveller} from '../src/tickets.js'

function outing(id,control,count=660){
 const g=fresh(382,true)
 board(g,DOCKS,id)
 for(let tick=0;tick<count;tick++)step(g,control(tick,g))
 return g
}
const stamp=g=>g.events.filter(e=>e.kind==='whale')
test('Captain Blue crosses each inbound line and a well-timed dash earns the city stamp',()=>{
 for(const id of [null,...DOCKS.map(d=>d.id)]){
  const g=outing(id,t=>({boost:t>=72}),387)
  assert.equal(stamp(g).length,1,id+' boost')
  assert.ok(g.bay.whale.won)
  const v={passport:{stamps:[]},earn(id){this.passport.stamps.push(id)}}
  const p=traveller(v)
  p.award(g,stamp(g)[0]);p.award(g,stamp(g)[0])
  assert.deepEqual(v.passport.stamps,['city/whale'])
  assert.equal(p.count,1)
 }
})
test('the line can be made with the stick or immediate boost from rest, never by autopilot',()=>{
 for(const controls of [{boost:true},{gas:1}]){
  const g=outing(null,()=>controls)
  assert.equal(stamp(g).length,1)
 }
 const tour=outing(null,(tick,g)=>{if(!tick)select(g,'jin');return {}})
 assert.equal(stamp(tour).length,0)
 assert.equal(tour.bay.arrived.id,'jin')
})
test('missed, late and stationary boats get another pass',()=>{
 for(const control of [()=>({}),t=>({boost:t>217}),t=>({gas:1,steer:t<100?.48:0})]){
  const g=outing(null,control,601)
  assert.equal(stamp(g).length,0)
 }
 const g=outing(null,t=>({boost:t>1340}),1660)
 assert.equal(stamp(g).length,1)
 assert.ok(g.bay.whale.start>1200)
})
test('full speed off the pier joins the breach after splashdown',()=>{
 const g=fresh(382,true)
 express(g,DOCKS,{tick:966,lead:{...g.lead,s:1060,vs:28}})
 for(let n=0;n<900&&!g.bay.arrived;n++)step(g,{boost:true})
 assert.deepEqual(g.events.map(e=>e.kind),['takeoff','splash','whale'])
 assert.equal(g.bay.arrived.id,'jin')
})

test('the last ferry continues to Jin Lake, with a window to win a fin or take the helm',()=>{
 for(const wait of [null,0,45,72,120,165]){
  const g=fresh(382,true)
  onward(g,DOCKS,true)
  for(let n=0;n<1060&&!g.bay.arrived;n++)step(g,{boost:wait!==null&&n>=wait})
  assert.equal(g.bay.arrived?.id,'jin')
  assert.equal(stamp(g).length,Number(wait!==null))
 }
 for(const i of [{brake:true},{gas:-1},{steer:-.51}]){
  const g=fresh(382,true)
  onward(g,DOCKS,true)
  step(g,i)
  assert.equal(g.bay.liner,null)
  for(let n=0;n<1330;n++)step(g,{})
  assert.equal(g.bay.arrived,null)
 }
 const local=fresh(382,true)
 onward(local,DOCKS,false)
 for(let n=0;n<1370;n++)step(local,{})
 assert.ok(!local.bay.arrived&&!local.bay.liner&&local.lead.s>1266&&local.lead.s<1300)
})
