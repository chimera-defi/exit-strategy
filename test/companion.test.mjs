import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {travelingFriend,flightLine,feathers,errand} from '../src/companion.js'
import {fresh,step,decode} from '../src/sim.js'
import {stuntRun} from '../src/stunt.js'
import {traveller} from '../src/tickets.js'
import {createRider} from '../src/ride/index.js'

import {createTern,TERN_PERCH as handle} from '../src/tern/index.js'

test('a folded bird follows the same three achievements in any order',()=>{
 const all=['hands/wing','city/whale','fair/redline']
 for(let a=0;a<8;a++){
  const stamps=new Set(all.filter((s,i)=>a&(1<<i)))
  const b=feathers(stamps)
  assert.equal(b.alive,Boolean(a&1))
  assert.equal(b.gold,a===7)
 }
 for(const v of [all,['line/dawn'],[...all].reverse()])assert.equal(feathers(new Set(v)).gold,true)
 assert.equal(feathers(new Set(['line/tern'])).alive,true)
 const earned=traveller({passport:{stamps:['fair/redline','city/whale'],hands:8}})
 assert.ok(feathers(earned.stamps).gold)
})

test('in both chair meshes the feet are level with the sloping handle, even while banking',()=>{
 const chair=createRider({index:0,seed:1,lod:true})
 const bird=new T.Group(),line=flightLine(bird,handle),g=fresh(382,true)
 for(const pixels of [345,12]){
  chair.setPixelHeight(pixels)
  for(const angle of [2.41,.2,-.85]){
   const root=chair.root
   root.position.set(-2.569,4.619,-7.411)
   root.rotation.set(.517,angle,-.376,'YXZ')
   root.updateMatrixWorld(true)
   const stamp=line(g,root,.4,0,0)
   assert.equal(stamp.perch,1)
   assert.equal(stamp.flap,0)
   const down=new T.Vector3(0,-1,0).transformDirection(root.matrixWorld)
   for(const toe of [-.02,0,.02]){
    const foot=bird.localToWorld(new T.Vector3(toe,0,0))
    const ray=new T.Raycaster(foot.clone().addScaledVector(down,-.081),down)
    const result=ray.intersectObject(root)[0]
    assert.ok(foot.distanceTo(result.point)<.00025)
   }
  }
 }
})
test('the bird keeps flying over pivots and cannot alter the film or leave a stale actor on the clock',()=>{
 const scene=new T.Scene(),chair=new T.Group(),kt=new T.Group()
 const made=[]
 let pose,count=0
 const make=()=>{made.push(kt);return {root:kt,pose(t,p){pose=p;count++}}}
 const stamp=new Set(),follow=travelingFriend(scene,chair,stamp,make,handle)
 const g=fresh()
 follow(g,0,0,0)
 assert.equal(made.length,0)
 stamp.add('hands/wing')
 const source=stuntRun()
 let flying=0
 for(const code of source.record){
  step(g,decode(code))
  const a=g.lead
  chair.position.set(a.x,a.y,-a.s)
  chair.rotation.set(a.pitch,a.yaw,-a.lean,'YXZ');chair.updateMatrixWorld()
  follow(g,g.time,0,0)
  assert.equal(pose.gold,false)
  assert.ok(pose.flap>=0&&pose.flap<=1)
  if(g.pivot&&a.v>10){
   flying++
   assert.equal(pose.perch,0)
   assert.ok(kt.position.y>a.y+1.9)
  }
  assert.ok(kt.position.toArray().every(Number.isFinite))
 }
 assert.ok(flying>0)
 assert.equal(count,source.record.length)
 assert.deepEqual(g.record,source.record)
 assert.deepEqual(g.events,source.run.events)
 assert.equal(g.score,source.score)
 stamp.add('city/whale');stamp.add('fair/tea')
 follow(g,g.time,0,2)
 assert.equal(pose.gold,true);assert.equal(pose.perch,0)
 assert.ok(kt.position.y>chair.position.y+2.6)
 assert.ok(kt.position.x<chair.position.x-.72)
 follow({...g,bay:{meeting:{}}},0,0,0)
 assert.equal(kt.visible,false)
 follow(g,g.time,0,0)
 assert.equal(kt.visible,true)
 assert.equal(made.length,1)
})

test('Kite has a complete journey both at sea and inside the playable attachment',()=>{
 for(const route of [
  ['hands/wing','city/whale','fair/art'],
  ['city/palace','city/whale','city/hands']
 ]){
  const local=route[0]==='city/palace'
  const locations=local?['ride/palace','whale','ride/hands','ride/air']:['hands','whale','fair','ride/air']
  for(let i=0;i<4;i++){
   const k=errand(new Set(route.slice(0,i)),local)
   assert.equal(k.done,i)
   assert.equal(k.place,locations[i])
   assert.equal(k.alive,i>0)
  }
  assert.equal(errand(new Set(route.slice().reverse()),local).gold,true)
 }
})

test('Kite uses a single animated paper model through launch, flight, award and landing',()=>{
 const scene=new T.Scene(),chair=new T.Group(),stamps=new Set(['line/tern'])
 const follow=travelingFriend(scene,chair,stamps,createTern,handle)
 const g=fresh()
 const pictures=[]
 for(let i=0;i<91;i++){
  const t=i/30
  if(i===41)stamps.add('line/dawn')
  g.lead.v=Math.sin(Math.PI*i/90)*28
  g.lead.yaw=t
  g.steer=Math.cos(t)
  g.lead.air=0
  follow(g,t,0,0)
  scene.updateMatrixWorld()
  const b=scene.getObjectByName('Kite')
  assert.equal(scene.children.length,1)
  const bounds=new T.Box3().setFromObject(b,true)
  const span=bounds.getSize(new T.Vector3())
  assert.ok(span.toArray().every(n=>Number.isFinite(n)&&n>0&&n<3.1))
  pictures.push(Math.max(span.x,span.z))
  if(i%90===0)assert.ok(b.position.distanceTo(new T.Vector3(handle.x,handle.y,handle.z))<1e-5)
 }
 assert.ok(Math.max(...pictures)>2*pictures[0])
})
