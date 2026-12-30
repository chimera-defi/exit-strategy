import test from 'node:test'
import assert from 'node:assert/strict'
import {ground,SPILLS} from '../src/course.js'
import {fresh,step,replay} from '../src/sim.js'
import {scatter} from '../src/spill.js'

function route(){
 const g=fresh()
 const carts=g.objects.filter(o=>o.kind==='cart')
 while(g.phase==='run'){
  const dest=carts.find(o=>o.s>=g.lead.s-.2)
  step(g,{steer:((dest?.x||0)-g.lead.x)*.22})
 }
 return g
}
test('all five stalls can be hit three times in a single ride',()=>{
 const g=route()
 const hits=g.events.filter(e=>e.part==='cart')
 assert.equal(hits.length,15)
 assert.deepEqual(hits.map(e=>e.style),g.objects.filter(o=>o.kind==='cart').map(o=>o.style))
 for(const [i,name] of SPILLS.entries()){
  assert.ok(name)
  assert.equal(hits.filter(e=>e.style===i&&e.speed>0).length,3)
 }
 assert.deepEqual(replay(g.seed,g.record),g)
 const free=fresh(382,true)
 for(const o of free.objects.filter(o=>o.kind==='cart'))assert.ok(SPILLS[o.style])
})
test('every takeout arc can be sought backwards and follows a turning player',()=>{
 const g=route()
 for(const e of g.events.filter(e=>e.part==='cart')){
  const at=(t,yaw=0)=>{
   const list=[]
   scatter({...e,yaw},t,(...a)=>list.push(a))
   return list
  }
  const f=at(.49),side=at(.49,Math.PI/2)
  assert.equal(f.filter(row=>row[0]).length,10)
  assert.deepEqual(at(1.56),[])
  assert.deepEqual(at(.49),f)
  for(const [i,[,x,y,z]] of f.entries()){
   assert.ok(y>ground(-z))
   assert.ok(Math.abs((x-e.worldX)+(side[i][3]+e.worldS))<1e-8)
   assert.ok(Math.abs((z+e.worldS)-(side[i][1]-e.worldX))<1e-8)
   assert.ok(side[i].slice(1).every(Number.isFinite))
  }
 }
})
