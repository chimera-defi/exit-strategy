import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {tether,hitch} from '../src/tow.js'
import {pivotAngle,replay} from '../src/sim.js'
import {stuntRun} from '../src/stunt.js'

function joint(mesh,end){
 const points=mesh.geometry.attributes.position
 const mean=new T.Vector3(),v=new T.Vector3()
 for(let n=0;n<8;n++)mean.add(v.fromBufferAttribute(points,end?points.count-8+n:n))
 return mean.multiplyScalar(.125).add(mesh.position)
}
test('both tow sleeves stay on the chrome chair stem across a spin, scale change and seat transfer',()=>{
 const {mesh,connect}=tether()
 const a=new T.Group(),b=new T.Group()
 a.scale.setScalar(.88)
 const poses=[0,.74,2.4,Math.PI,4.6,6.282]
 for(const angle of poses){
  b.position.set(-5.3,17,-964)
  a.position.set(-8,18.42,-961.62)
  a.rotation.set(-.42,angle,.24,'YXZ')
  b.rotation.set(.5,.7+angle,-.2,'YXZ')
  for(const other of [false,true]){
   connect(a,b,other,.9,true,3)
   const {position,normal}=mesh.geometry.attributes
   assert.equal(normal.count,position.count)
   for(const t of [position,normal])assert.ok(t.array.every(Number.isFinite))
   for(const [actor,end] of [[a,false],[b,true]]){
    const target=actor.localToWorld(new T.Vector3(0,.413,0))
    assert.ok(target.distanceTo(joint(mesh,end))<1e-6)
    assert.ok(target.distanceTo(hitch(actor))<1e-9)
   }
  }
 }
})
test('actual five-hire ramp frame, recoupling and a vertical drop have finite geometry',()=>{
 const tape=stuntRun().run.record
 const g=replay(382,tape.slice(0,4074))
 const {mesh,connect}=tether()
 const roots=[g.lead,...g.line].map((p,i)=>{
  const o=new T.Group()
  o.position.set(p.x,p.y+.018,-p.s)
  o.scale.setScalar(i?.88:1)
  o.rotation.set(p.pitch,p.yaw+(i?0:pivotAngle(g)),-p.lean,'YXZ')
  return o
 })
 assert.equal(roots.length,6)
 for(let i=1;i<roots.length;i++){
  connect(roots[i],roots[i-1],false,0,false,2)
  assert.ok(joint(mesh,true).distanceTo(hitch(roots[i-1]))<1e-6)
 }
 const a=new T.Group(),b=new T.Group()
 b.position.y=.79
 connect(a,b,false,.51,false,1)
 assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite))
})
