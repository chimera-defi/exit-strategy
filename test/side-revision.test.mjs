import test from 'node:test'
import assert from 'node:assert/strict'
import {step,decode} from '../src/sim.js'
import {DEMO_TRACK as track} from '../src/demoday.js'
import {AVENUE_TRACK} from '../src/avenue.js'
import {pack,unpack,invite,challenge} from '../src/reel.js'
import {sideStart,demoTake,secondJump,runAgain,readTake,printTake} from '../src/takeTwo.js'
import {buildRival} from '../src/takeLead.js'
import {record,finishShot} from '../practice/turn.js'
import {simulate} from '../analysis/whip.mjs'
import {judgeExit} from '../server/exit.mjs'
import {cartridge} from '../src/cartridge.js'

const old=record()
const current=simulate({seed:1,hz:10,reactionMs:120})
const recent=unpack(pack(current.record,'demo'))
function play(g,tape){
 while(g.phase==='run'&&g.tick<7200)step(g,decode(tape[g.tick]??63))
 return g
}
function same(a,b){
 for(const key of ['course','tick','phase','outcome','score','gongs','fuel','lead','line','events'])
  assert.deepEqual(a[key],b[key],key)
}
test('track.fresh defaults to the live street and restarts old streets under their own rules',()=>{
 const legacy=track.fresh('old')
 assert.equal(legacy.track.fresh().demoRules.quota,4)
 assert.match(legacy.track.banner,/4 gongs/)
 assert.equal(track.fresh().demoRules.quota,3)
 assert.equal(legacy.track.fresh('demo').course,'demo')
 assert.equal(sideStart(track).course,'demo')
 assert.equal(sideStart(AVENUE_TRACK).track.key,'seriesB')
})
test('All eight through the side menu retains the eight hits and the winning finish',()=>{
 const g=play(sideStart(track,old),old)
 assert.deepEqual([g.tick,g.outcome,g.gongs,g.score],[old.length,'landed',8,400210])
 same(play(sideStart(track,old.slice()),old),g)
})
for(const [course,tape] of [['old',old],['demo',recent]]){
 const whole=runAgain('D',tape)
 test(course+' runAgain reads the recorded rules and preserves them on a slice',()=>{
  assert.equal(whole.course,course)
  assert.equal(whole.outcome,'landed')
  assert.equal(whole.score,judgeExit('D',pack(tape,course)))
  same(runAgain('D',tape.slice(),course),whole)
  same(play(track.fresh(course),tape),whole)
 })
 test(course+' Replay, Retry and race against a ranked ghost stay on the same course',()=>{
  same(play(sideStart(track,tape.slice(),null,whole.course),tape),whole)
  same(play(sideStart(track,null,null,whole.course),tape),whole)
  const ghost=buildRival('D',{rank:1,id:8,name:'DOT',course:'D',score:whole.score,replay:pack(tape,course)})
  assert.ok(ghost)
  same(play(sideStart(track,null,null,ghost.run.course),ghost.record),whole)
 })
 test(course+' secondJump, Watch and Drive preserve the recording and the player positions',()=>{
  const frame=secondJump(whole)
  same(frame,runAgain('D',tape.slice(0,frame.tick),course))
  const pic=readTake(printTake(frame,whole),[])
  same(pic.whole,whole)
  same(sideStart(track,null,pic.frame),frame)
  same(play(sideStart(track,pic.whole.record,pic.frame),pic.whole.record),whole)
 })
}
test('Bee can still be driven from her original photograph',()=>{
 const {frame,whole}=finishShot(120)
 const pic=readTake(printTake(frame,whole),[])
 const g=sideStart(track,null,pic.frame)
 same(g,frame)
 while(g.phase==='run'&&g.tick<7200)step(g,{steer:0,boost:true,brake:false})
 assert.deepEqual([g.outcome,g.score,g.gongs],['landed',388910,8])
})
test('Demo Day codes open on this street, either at the start or at the shared tick',()=>{
 assert.equal(demoTake(null),null)
 assert.equal(demoTake({run:AVENUE_TRACK.fresh()}),null)
 const game=runAgain('D',recent)
 for(const at of [0,375]){
  const code=at?invite(recent,at,'demo'):pack(recent,'demo')
  const take=demoTake(challenge(code))
  same(take.frame,runAgain('D',recent.slice(0,at),'demo'))
  same(take.whole,game)
  same(play(sideStart(track,recent,take.frame),recent),game)
 }
})

test('a saved Demo Day run survives a change in live steering assistance',()=>{
 // Captured at 713dafb. Regenerating this with today's physics would hide a replay break.
 const code='ES7-PxyARr8W_ka_FoBGvxb-Rr8WgEa_Fv5evxaARv6Ofo-_LoBe_l6AXv4uvxaAjgBH_i6_FoAu_o6AXv5egBb-Rn5fgC7-RoC-_ka_Fv4WvxaAdgCP_i6_FoAW_naAXv5egF7-Rn5fgEb-Fr8ugEb-XoBe_kaAXr8WgEYAj_4uvxaAFv52gF7-XoB2_i5-X_4ugI7-Rr8WgF7-Xr8WgEYAX_4uvxaAFv52gF7-doBe_ka_FoBe_ka_FoBe_l6Ajr8W_iY'
 const tape=unpack(code)
 for(const [body,at] of [[code,0],[invite(tape,375,'demo'),375]]){
  const take=demoTake(challenge(body))
  assert.ok(take)
  assert.deepEqual([take.frame.tick,take.whole.tick,take.whole.gongs,take.whole.score,take.whole.outcome],
   [at,3515,8,385010,'landed'])
  assert.equal(judgeExit('D',body),385010)
  if(at){
   const html=cartridge('<body id="game">','','','',body)
   const saved=html.match(/data-invitation="([^"]+)"/)[1]
   assert.equal(demoTake(challenge(saved)).frame.tick,375)
   assert.throws(()=>judgeExit('F',saved),/Invalid replay/)
  }
 }
})
