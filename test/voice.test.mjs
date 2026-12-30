import test from 'node:test'
import assert from 'node:assert/strict'
import {createRider} from '../src/ride/index.js'

function geometry(rider){
 const xyz=[]
 rider.root.traverse(m=>{if(m.isMesh)xyz.push(m.geometry.attributes.position.array.slice())})
 return xyz
}
test('Pip and Dot speak over both facial poses, then return to the identical mesh',()=>{
 for(const index of [0,1]){
  const actor=createRider({index,seed:382,lod:index===1})
  for(const soggy of [0,1]){
   const pose={time:2.56,soggy,dt:0}
   actor.update(pose)
   const quiet=geometry(actor)
   for(const speak of [.25,1]){
    actor.update({...pose,speak})
    const open=geometry(actor)
    const changed=open.reduce((count,row,i)=>count+row.reduce((n,v,j)=>n+Number(v!==quiet[i][j]),0),0)
    assert.ok(changed>100)
    assert.ok(open.every(row=>row.every(Number.isFinite)))
   }
   actor.update(pose)
   assert.deepEqual(geometry(actor),quiet)
  }
 }
})
