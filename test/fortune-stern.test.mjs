import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {group,bake} from '../src/ride/kit.js'
import {stern} from '../src/bell/stern.js'

// Collect actual world vertices in their joint's order, independent of
// the number of unbaked pieces and of the pod's toe-out transform.
function snapshot(root){
 root.updateMatrixWorld(true)
 const parts=new Map(),v=new T.Vector3()
 let draws=0,triangles=0
 function read(o,key){
  if(o.userData.joint)key=o.name
  if(o.isMesh){
   const g=o.geometry,a=g.attributes.position
   draws++;triangles+=(g.index?.count??a.count)/3
   if(!parts.has(key))parts.set(key,[])
   const vertices=parts.get(key)
   for(let i=0;i<a.count;i++)vertices.push(v.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld).clone())
  }
  for(const child of o.children)read(child,key)
 }
 read(root,'fixed')
 return {parts,draws,triangles}
}

test('Both sculls and the articulated crescent survive the rider bake',()=>{
 const root=group(),update=stern(root,{value:0})
 const cues=[[0,-1],[1.48,0],[1.64,.16],[3.3,1.82],[5.48,4]]
 const before=cues.map(args=>{update(...args);return snapshot(root)})
 bake(root)
 for(const [i,args] of cues.entries()){
  update(...args)
  const {parts,draws,triangles}=snapshot(root)
  assert.equal(draws,4)
  assert.equal(triangles,before[i].triangles)
  for(const [name,vertices] of parts){
   const raw=before[i].parts.get(name)
   assert.equal(vertices.length,raw.length)
   let drift=0
   vertices.forEach((v,j)=>{drift=Math.max(drift,v.distanceTo(raw[j]))})
   assert.ok(drift<.00001,name+' drift '+drift)
  }
 }
 const tail=root.getObjectByName('Stern · crescent')
 const port=root.getObjectByName('Port · propeller'),star=root.getObjectByName('Starboard · propeller')
 function sample(t){update(2,t);return [tail.rotation.y,port.rotation.x,star.rotation.x]}
 const rest=sample(-1),strike=sample(.15)
 assert.deepEqual(sample(0),rest)
 assert.ok(strike[0]-rest[0]>.15)
 assert.ok(strike[1]>rest[1]+1&&strike[2]<rest[2]-1)
 assert.ok(Math.abs(sample(4)[0]-rest[0])<.001)
 assert.deepEqual(sample(.15),strike)
})

test('Stern stays above the flight path and the fork reads on approach',()=>{
 const root=group(),update=stern(root,{value:1})
 bake(root)
 const camera=new T.PerspectiveCamera(59,16/9,.1,300)
 camera.position.set(0,-7,79);camera.lookAt(0,6,0);camera.updateMatrixWorld()
 for(let i=-12;i<=96;i++){
  update(2+i/24,i/24)
  const {parts}=snapshot(root)
  for(const [key,vertices] of parts){
   const b=new T.Box3().setFromPoints(vertices)
   assert.ok(b.min.y>=11.5&&b.max.y<=35.5)
   if(key==='fixed'){
    // Collar overlaps the last hull section at x=28.
    assert.ok(vertices.some(v=>v.x>26.7&&v.x<28&&Math.hypot((v.y-23.3)/1.87,v.z/1.58)<1))
   }else if(key.includes('propeller')){
    assert.ok(b.min.x>26&&b.max.x<30)
    assert.ok(b.min.z>2.65||b.max.z< -2.65)
   }else{
    const top=vertices.reduce((a,b)=>a.y>b.y?a:b)
    const bottom=vertices.reduce((a,b)=>a.y<b.y?a:b)
    const notch=vertices.filter(v=>Math.abs(v.y-23.3)<1.2).reduce((a,b)=>a.x>b.x?a:b)
    const [u,l,n]=[top,bottom,notch].map(v=>v.clone().project(camera))
    assert.ok(u.y-l.y>.31&&u.x>n.x+.04&&l.x>n.x+.035)
    assert.ok(u.y<1&&u.x<1&&l.y> -1&&l.x<1)
   }
  }
 }
})
