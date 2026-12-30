import test from 'node:test'
import assert from 'node:assert/strict'
import {swivel} from '../src/swivel.js'

test('the office chair makes one turn, with two distinct jets, then settles',()=>{
 let last=swivel(0),arc=0,puffs=0
 for(let i=1;i<=1002;i++){
  const now=swivel(i/120)
  const d=now.yaw-last.yaw
  const a=Math.atan2(Math.sin(d),Math.cos(d))
  assert.ok(Math.abs(a)<.09)
  arc+=a
  if(now.boost>.05&&last.boost<=.05)puffs++
  if(now.boost>.15)assert.ok(Math.cos(now.yaw)>-.24)
  last=now
 }
 assert.equal(puffs,2)
 assert.ok(Math.abs(arc+Math.PI*2)<.1)
 assert.deepEqual(swivel(2.83,true),swivel(0,true))
})
