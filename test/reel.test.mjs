import test from 'node:test'
import assert from 'node:assert/strict'
import {pack,unpack,challenge} from '../src/reel.js'
import {step,fresh} from '../src/sim.js'
test('edge-length runs round trip and invalid shares are ignored',()=>{
 for(const size of [1,2,127,128,129,255,256,7200]){
  const ar=Array(size).fill(451)
  assert.deepEqual(unpack(pack(ar)),ar)
 }
 const ar=Array.from({length:7200},(_,i)=>(i%127)+128*(i%4))
 assert.deepEqual(unpack(pack(ar)),ar)
 for(const str of ['','ES1-','ES1-__','ES1-AA','ES1-AAAA','ES1-'+'a'.repeat(20001),pack([63])]){
  assert.equal(challenge(str),null)
 }
})
test('replays recompute the outcome and the ghost positions',()=>{
 const g=fresh()
 while(g.phase==='run')step(g,{steer:Math.sin(g.time)*.7,boost:g.lead.s>500})
 const replay=challenge(pack(g.record))
 assert.equal(replay.time,g.time)
 assert.equal(replay.score,g.score)
 assert.equal(replay.outcome,g.outcome)
 assert.equal(replay.frames.length,g.record.length)
 assert.deepEqual(replay.record,g.record)
})
test('free rides can stop without a clock and resume',()=>{
 const g=fresh(382,true)
 for(let i=0;i<7500;i++)step(g,{brake:true})
 assert.equal(g.phase,'run')
 assert.equal(g.lead.v,0)
 const prev=g.lead.s
 for(let i=0;i<120;i++)step(g,{gas:1})
 assert.ok(g.lead.s>prev)
 assert.equal(g.record.length,0)
})
