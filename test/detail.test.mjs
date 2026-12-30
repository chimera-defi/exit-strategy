import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Scene} from 'three'
import {dressCast} from '../src/detail.js'
import {createRider} from '../src/ride/index.js'

function budget(actor){
 let tris=0
 actor.root.traverse(n=>{
  if(n.isMesh){
   const g=n.geometry
   tris+=Math.min(g.drawRange.count,g.index?.count??g.attributes.position.count)/3
  }
 })
 return tris
}
test('distant hires shed detail and return to the identical full mesh for the close-up',()=>{
 const camera=new PerspectiveCamera(60,16/9,.1,1000),scene=new Scene()
 const team=Array.from({length:5},(_,i)=>createRider({index:i+1,seed:i+2,lod:true}))
 for(const r of team){r.root.position.set(1,0,-12);r.root.scale.setScalar(.88);scene.add(r.root)}
 dressCast(scene,team)
 camera.updateMatrixWorld()
 const total=()=>team.reduce((n,r)=>n+budget(r),0)
 const draw=h=>scene.onBeforeRender({getCurrentViewport:v=>v.set(0,0,1100,h)},scene,camera)
 const full=total()
 draw(960);assert.equal(total(),full)
 draw(670)
 const reduced=total()
 assert.ok(reduced<full*.56)
 draw(735);assert.equal(total(),reduced)
 draw(1040);assert.equal(total(),full)
 draw(751);assert.equal(total(),full)
 draw(430);assert.equal(total(),reduced)
 camera.position.set(1,0,-9)
 camera.updateMatrixWorld()
 draw(460);assert.equal(total(),full)
 console.log('Visible crew triangles',full,'→',reduced,'→',total())
})
