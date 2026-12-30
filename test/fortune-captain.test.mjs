import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {bake} from '../src/ride/kit.js'
import {captain} from '../src/bell/captain.js'

function rig(){
 const parent=new T.Group(),night={value:0}
 const update=captain(parent,night)
 const get=name=>parent.getObjectByName(name)
 const pose=(ring,t=19.3+ring)=>{update(t,ring); parent.updateMatrixWorld()}
 return {parent,get,night,pose}
}
function inspect(parent){
 let vertices=0,triangles=0,draws=0
 const v=new T.Vector3(),hi=new T.Box3()
 parent.traverse(o=>{
  if(!o.isMesh)return
  draws++
  const g=o.geometry
  for(const a of Object.values(g.attributes))assert.ok(a.array.every(Number.isFinite))
  const pos=g.attributes.position
  vertices+=pos.count
  triangles+=(g.index?.count||pos.count)/3
  for(let i=0;i<pos.count;i++){
   v.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld)
   if(v.y>20)hi.expandByPoint(v)
  }
 })
 assert.ok(hi.min.x<11 && hi.max.x>15 && hi.max.z<4.4 && hi.min.z<2.2)
 const box=new T.Box3().setFromObject(parent,true)
 assert.ok(box.min.x>9.5 && box.max.x<17.1 && box.min.y>=9.6 && box.max.z<7.32)
 return {vertices,triangles,draws,box}
}

test('Both suspension pairs reach the hull. The baked yacht keeps its shape and moving pivots.',()=>{
 const {parent,get,pose,night}=rig()
 const samples=[-1,0,.26,.56,.88,1.43,2.7,3.37,4]
 const poses=samples.map(r=>{
  pose(r)
  return inspect(parent)
 })
 bake(parent)
 for(const [i,r] of samples.entries()){
  pose(r)
  const after=inspect(parent),before=poses[i]
  for(const side of ['min','max'])assert.ok(before.box[side].distanceTo(after.box[side])<.00001)
  assert.equal(after.triangles,before.triangles)
  assert.equal(after.vertices,before.vertices)
  assert.ok(after.draws<=7 && after.triangles<=32000)
  if(i===0)console.log(after)
 }
 const salute=get('Aye')
 const tip=()=>salute.localToWorld(new T.Vector3(.882,0,.35))
 const beacon=parent.getObjectsByProperty('isMesh',true).find(m=>m.material.emissive.getHex()!==0)
 assert.ok(beacon)
 const day=beacon.material.emissiveIntensity
 night.value=1
 pose(-1)
 assert.ok(tip().y<13 && beacon.material.emissiveIntensity>day)
 for(const r of [.89,1.48,2.7,2.92]){
  pose(r)
  const glass=get('Sea glass')
  assert.equal(glass.scale.y,1)
  assert.ok(tip().y>14.83)
  // From the hero camera both eyes have an uninterrupted sightline.
  for(const s of [-1,1]){
   const origin=new T.Vector3(12.34,14.44,10.06)
   const target=glass.localToWorld(new T.Vector3(s*.316,0,0))
   const ray=new T.Raycaster(origin,target.sub(origin).normalize())
   assert.equal(ray.intersectObject(parent)[0].object.parent.name,'Sea glass')
  }
 }
 const mark=tip()
 pose(4)
 assert.ok(tip().y<13)
 pose(2.92)
 assert.deepEqual(tip(),mark)
})

test('The salute clears the face and brings a flipper up to the cap brim',()=>{
 const {parent,get,pose}=rig()
 const head=get('Harbor seal'),cap=head.children.at(-1),flipper=get('Aye')
 const visor=cap.children[2]
 const face=[...head.children.slice(0,2),...get('Sea glass').children.flatMap(o=>o.children.slice(0,2))]
 const m=new T.Matrix4(),v=new T.Vector3()
 // Retain each local ellipsoid relative to its live joint. The source
 // spheres are removed from the scene as soon as the batch is built.
 parent.updateMatrixWorld()
 const relative=new Map([visor,...face].map(mesh=>{
  const joint=mesh.parent.parent===get('Sea glass')?get('Sea glass'):head
  return [mesh,{joint,local:joint.matrixWorld.clone().invert().multiply(mesh.matrixWorld)}]
 }))
 function nearest(mesh){
  const {joint,local}=relative.get(mesh)
  m.multiplyMatrices(joint.matrixWorld,local).invert().multiply(flipper.matrixWorld)
  let d=Infinity
  const p=flipper.children[0].geometry.attributes.position
  for(let i=0;i<p.count;i++)d=Math.min(d,v.fromBufferAttribute(p,i).applyMatrix4(m).lengthSq())
  return Math.sqrt(d)
 }
 const rail=new T.Vector3(13+3.32*.951*Math.sin(.55),12.15+.87,5.25+3.72*.951*Math.cos(.55)-1.67)
 bake(parent)
 for(let tick=0;tick<=240;tick++){
  const r=tick/60
  pose(r)
  const points=flipper.children[0].geometry.attributes.position
  for(let i=0;i<points.count;i++){
   v.fromBufferAttribute(points,i).applyMatrix4(flipper.matrixWorld)
   assert.ok(v.distanceTo(rail)>.112,'Grazed the brass finial at '+r)
   // Below the top of the rail, require clearance inside the
   // entire arc, including the slack chain across the opening.
   if(v.y<13.13)assert.ok(Math.hypot((v.x-13)/3.32,(v.z-3.58)/3.72)<.93,'Rail at '+r)
  }
  for(const mesh of face)assert.ok(nearest(mesh)>1,'Face contact at '+r)
  if(r>=.9&&r<=2.92){
   const distance=nearest(visor)
   assert.ok(distance>.94 && distance<1.10,'Brim distance '+distance+' at '+r)
  }
 }
})
