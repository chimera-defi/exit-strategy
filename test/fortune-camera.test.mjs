import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {createBell} from '../src/bell/index.js'

const vector=(...v)=>new T.Vector3(...v)
const axis=vector(0,-8.52,0)
const {root,update}=createBell({night:{value:1}})
const pendulum=root.getObjectByName('Pendulum')
const bronze=root.getObjectByName('Bronze • thirty-two suns')
function at(ring){
 update({ring,time:37+ring})
 root.updateMatrixWorld(true)
 return pendulum.localToWorld(axis.clone())
}

function lens(eye,look,fov,width,height){
 const camera=new T.PerspectiveCamera(fov,width/height,.065,2500)
 camera.position.set(...eye)
 camera.lookAt(...look)
 camera.updateMatrixWorld()
 return camera
}
function parts(camera){
 const out=[]
 root.traverse(o=>{
  if(!o.isMesh)return
  o.onBeforeRender(null,null,camera)
  const g=o.geometry,begin=g.drawRange.start
  const indices=Math.min(g.index.count,g.drawRange.count)
  out.push({o,g,begin,indices})
 })
 return out
}
const arrival=lens([0,-7,79],[0,6,0],59,1600,900)
const phone=lens([0,-7,132],[2,11,0],72,390,844)

test('The clapper is centered at the tip, swings away then settles consistently after a rewind',()=>{
 const center=at(-1)
 assert.equal(center.length(),0)
 const kicked=at(.15)
 assert.ok(kicked.z<-8&&kicked.y>6)
 assert.equal(at(0).length(),0)
 assert.ok(at(4).distanceTo(center)<.17)
 assert.deepEqual(at(.15),kicked)
 assert.equal(at(-1).length(),0)
})

test('The lamps sit outside the corridor even at the four corner seats',()=>{
 const lights=root.getObjectByName('The opening call')
 const m=new T.Matrix4(),point=vector(),gate=new T.Box3(vector(-10,-8,-32),vector(10,8,32))
 at(-1)
 for(let i=0;i<lights.count;i++){
  lights.getMatrixAt(i,m)
  point.setFromMatrixPosition(m).applyMatrix4(lights.matrixWorld)
  assert.ok(gate.distanceToPoint(point)>lights.geometry.parameters.radius)
 }
})

test('All solid pieces except the intended striker clear the 20 by 16 metre opening',()=>{
 const a=vector(),b=vector(),c=vector(),face=new T.Triangle(a,b,c)
 const gate=new T.Box3(vector(-10,-8,-32),vector(10,8,32))
 // Project every triangle whose box might reach the gate, including
 // long diagonal tension cables whose ends pass on opposite sides.
 let checked=0
 function clear({o,g,begin,indices}){
  if(o.parent===pendulum||o.isInstancedMesh)return
  const p=g.attributes.position,id=g.index.array
  const xyz=(v,i)=>v.fromBufferAttribute(p,id[i]).applyMatrix4(o.matrixWorld)
  for(let i=begin;i<begin+indices;i+=3){
   xyz(a,i);xyz(b,i+1);xyz(c,i+2)
   ++checked
   if(Math.min(a.y,b.y,c.y)>8||Math.min(a.x,b.x,c.x)>10||Math.max(a.x,b.x,c.x)<-10)continue
   if(gate.intersectsTriangle(face))assert.fail([o.name,i,a.toArray(),b.toArray(),c.toArray()].join(' '))
  }
 }
 for(const camera of [arrival,phone]){
  at(-1)
  const group=parts(camera)
  for(const entry of group)clear(entry)
  const shell=group.find(({o})=>o.parent===bronze)
  assert.ok(shell)
  for(let i=0;i<=120;i++){
   at(i/30)
   clear(shell)
  }
 }
 assert.ok(checked>100000)
})

test('Both entrance cameras show the gate and the wide portrait shows the whole airship',()=>{
 const count=group=>group.reduce((sum,{indices,o})=>sum+indices*(o.count||1)/3,0)
 at(-1)
 const near=parts(arrival)
 const closeCount=count(near)
 const far=parts(phone)
 const farCount=count(far)
 assert.ok(farCount<closeCount)
 assert.equal(count(parts(arrival)),closeCount)
 for(let i=0;i<32;i++){
  const a=i/32*Math.PI*2
  for(const camera of [arrival,phone]){
   const v=vector(14.1*Math.cos(a),14.1*Math.sin(a),.33).project(camera)
   assert.ok(Math.max(Math.abs(v.x),Math.abs(v.y))<1)
  }
 }
 for(const camera of [arrival,phone]){
  const outer=vector()
  for(const {o,g} of parts(camera)){
   const a=g.attributes.position
   for(let j=0;j<a.count;j++){
    outer.fromBufferAttribute(a,j).applyMatrix4(o.matrixWorld).project(camera)
    assert.ok(outer.length()<Infinity)
    if(Math.max(Math.abs(outer.x),Math.abs(outer.y))>=1)assert.fail(o.name+' '+outer.toArray())
   }
  }
 }
 console.log('airship',near.length,'draws,',closeCount,'near and',farCount,'far triangles')
})
