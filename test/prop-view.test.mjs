import test,{after} from 'node:test'
import assert from 'node:assert/strict'
import {register} from 'node:module'
import * as T from 'three'
// The Node test reads meshes and buffers. The bundler normally imports this URL.
const webpLoader = [
 'export function load(url,context,next){',
 ' if(!url.endsWith(".webp"))return next(url,context)',
 ' return {format:"module",source:"export default null",shortCircuit:true}',
 '}'
].join('\n')
register('data:text/javascript,'+encodeURIComponent(webpLoader))
const {materials}=await import('../src/city/finish.js')
materials()
const scratch=new Proxy({
 measureText(){return {width:10}},
 createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)}}
},{get:(target,k)=>target[k]??(()=>scratch)})
const oldDocument=globalThis.document
globalThis.document={createElement:()=>({getContext:()=>scratch})}
after(()=>{
 if(oldDocument===undefined)delete globalThis.document
 else globalThis.document=oldDocument
})
const {fresh}=await import('../src/sim.js')
const {objects}=await import('../src/objects.js')
const {effects}=await import('../src/fx.js')
const {freshDemo,demoCourse}=await import('../src/demoday.js')
const {freshAvenue,avenueCourse}=await import('../src/avenue.js')
const {openingRun}=await import('../src/bellRun.js')
const {takeover}=await import('../src/takeover.js')

test('the same stand uses the current race ID in fresh and classic runs',()=>{
 const g=fresh(382,false,'new'),classic=fresh(),scene=new T.Scene()
 const draw=objects(scene,g.objects,{value:1})
 const car=scene.children.find(m=>m.position.x===-8.35&&m.position.z===-34)
 const disc=scene.getObjectByName('Cash disc')
 const body=car.children[0],update=body.updateMatrixWorld
 let visits=0
 body.updateMatrixWorld=function(force){visits++;update.call(this,force)}
 g.taken.add(1)
 draw(g,.2,224)
 scene.updateMatrixWorld()
 assert.equal(visits,1)
 assert.equal(car.visible,true)
 assert.ok(disc.count>0)
 classic.taken.add(1)
 draw(classic,.2,224)
 scene.updateMatrixWorld()
 assert.equal(visits,1)
 assert.equal(car.visible,false)
 assert.equal(disc.count,0)
 draw(g,.2,224)
 scene.updateMatrixWorld()
 assert.equal(visits,2)
 assert.equal(car.visible,true)
 assert.ok(disc.count>0)
})

test('both duel seats, IPO, free ride and side tracks use their own props',()=>{
 const root=new T.Scene(),usual=fresh(382,false,'new')
 const draw=objects(root,usual.objects,{value:0})
 const disc=root.getObjectByName('Cash disc')
 for(const g of [openingRun(),...takeover(true).seats]){
  draw(g,2,224)
  assert.equal(disc.count,0)
  assert.ok(root.children.some(m=>m.visible))
 }
 for(const version of ['new','old']){
  const g=fresh(382,true,version)
  const o=g.objects.find(o=>o.avenue&&o.kind==='parked')
  Object.assign(g.lead,{s:o.s,x:o.x})
  const stand=root.children.find(m=>m.position.x===o.x&&m.position.z===-o.s)
  draw(g,2,224);assert.ok(stand.visible)
  g.taken.add(o.id)
  draw(g,2,224);assert.equal(stand.visible,false)
 }
 for(const [g,source] of [[freshAvenue(),avenueCourse()],[freshDemo(),demoCourse()]]){
  draw(g,2,224)
  assert.ok(root.children.every(m=>!m.visible))
  const side=new T.Group(),rows=source.filter(o=>o.kind!=='gong')
  const render=objects(side,rows,{value:1})
  const fuel=rows.filter(o=>o.kind==='fuel').at(-1)
  const can=side.children.find(m=>m.position.x===fuel.x&&m.position.z===-fuel.s)
  Object.assign(g.lead,{x:fuel.x,s:fuel.s})
  render(g,3,200);assert.ok(can.visible)
  g.taken.add(fuel.id)
  render(g,3,200);assert.equal(can.visible,false)
 }
})

test('new cash batches preserve the slope, spin, pool and taken state after a seek',async()=>{
 const {slope,ground}=await import('../src/course.js')
 const g=fresh(382,false,'new'),root=new T.Scene(),draw=objects(root,g.objects,{value:1})
 const rim=root.getObjectByName('Cash rim'),stack=root.getObjectByName('Cash stack')
 const floor=root.getObjectByName('Cash on asphalt')
 for(const s of [0,450,810,153]){
  g.lead.s=s
  const t=s*.06,take=g.objects.find(o=>o.kind==='cash'&&o.s>=s)
  g.taken.clear();g.taken.add(take.id)
  draw(g,t,224)
  // A passed pickup stays on screen for the chase camera unless directly
  // behind the chair. This can leave the end of a row visible on a cut.
  const nearby=g.objects.filter(o=>o.kind==='cash'&&o.s>s-6.35&&o.s<=s+224&&o!==take&&
   (o.s>=s-.59||Math.abs(o.x-g.lead.x)>=o.w*.5+1.15))
  const mi=new T.Matrix4()
  const check=(mesh,i,expected)=>{
   mesh.getMatrixAt(i,mi)
   for(let k=0;k<16;k++)assert.ok(Math.abs(mi.elements[k]-expected.elements[k])<.0001,[s,mesh.name,i,k,mi.elements[k],expected.elements[k]].join(" "))
  }
  let nr=0,ns=0
  for(const [i,o] of nearby.entries()){
   const base=new T.Matrix4().makeRotationX(Math.atan(slope(o.s))).setPosition(o.x,ground(o.s),-o.s)
   const spin=new T.Matrix4().makeRotationY(t*1.35+o.id*.7).setPosition(0,.78+.05*Math.sin(t*2.7+o.id),0)
   if(o.id%5)check(rim,nr++,spin.premultiply(base))
   else check(stack,ns++,spin.premultiply(base))
   check(floor,i,base.multiply(new T.Matrix4().makeRotationX(-Math.PI/2).setPosition(0,.05,0)))
  }
  assert.equal(nr,rim.count)
  assert.equal(ns,stack.count)
  assert.equal(nearby.length,floor.count)
 }
})

test('pickup and boost draw just the active prefix and retire cleanly',()=>{
 const scene=new T.Scene(),g=fresh(382,false,'new')
 const fx=effects(scene,{nozzles:[new T.Object3D()]},new T.PerspectiveCamera())
 g.events.push({id:1,actor:0,t:0,x:0,y:0,s:10,kind:'cash'})
 g.time=.2;g.boost=1
 fx(g,.2);fx(g,.25)
 const live=scene.children.filter(m=>m.isInstancedMesh&&m.visible)
 assert.ok(live.length>=4)
 for(const m of live){
  assert.deepEqual(m.instanceMatrix.updateRanges,[{start:0,count:m.count*16}])
  assert.deepEqual(m.instanceColor.updateRanges,[{start:0,count:m.count*3}])
  if(m.material.transparent)assert.ok(m.material.forceSinglePass)
 }
 g.time=4;g.boost=0;g.lead.v=0
 fx(g,4)
 assert.ok(live.every(m=>!m.visible&&m.count===0))
})
