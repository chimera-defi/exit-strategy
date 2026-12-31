import test from 'node:test'
import assert from 'node:assert/strict'
import {demoCue,demoCounter,demoGongResult} from '../src/ui.js'
import {DEMO_RULES} from '../src/demoday.js'

const gong=side=>({x:-42+side*9.2,s:100})
const g=()=>({track:{x0:-42},lead:{vx:0},demoRules:DEMO_RULES.demo,windup:0,swing:0,line:[{}]})

test('Demo Day hold and release cues name the side to keep',()=>{
 for(const [side,word,arrow] of [[1,'right','→'],[-1,'left','←']]){
  const cue={id:null,stage:0},game=g(),next=gong(side)
  const at=(dgap,extra={})=>demoCue(cue,{g:game,nextGong:next,dgap,v:30,n:1,end:null,...extra}).line
  assert.equal(at(44),null)
  assert.equal(at(43),word==='right'?'Gong on the right →':'← Gong on the left')
  assert.equal(at(34),'Hold Drift · Steer '+word+' '+arrow)
  assert.equal(at(22),'Hold Drift · Steer '+word+' '+arrow)
  game.windup=.1
  const c=demoCue(cue,{g:game,nextGong:next,dgap:22,v:30,n:1,end:null})
  assert.equal(c.line,'Release Drift · Keep '+word+' '+arrow)
  assert.equal(c.hot,true)
 }
})

test('the cue stays in Hold Drift instead of regressing at slow speed',()=>{
 const cue={id:null,stage:0},game=g(),next=gong(1)
 const at=dgap=>demoCue(cue,{g:game,nextGong:next,dgap,v:8,n:1,end:null}).line
 assert.equal(at(18.5),'Gong on the right →')
 assert.equal(at(14),'Hold Drift · Steer right →')
 assert.equal(at(15),'Hold Drift · Steer right →')
 assert.equal(at(10),'Hold Drift · Steer right →')
 game.windup=.1
 assert.equal(at(10),'Release Drift · Keep right →')
})

test('release is never reported before the player has held Drift',()=>{
 const cue={id:null,stage:0},game=g(),next=gong(1)
 assert.equal(demoCue(cue,{g:game,nextGong:next,dgap:20,v:30,n:1,end:null}).line,'Hold Drift · Steer right →')
 game.windup=.1
 assert.equal(demoCue(cue,{g:game,nextGong:next,dgap:20,v:30,n:1,end:null}).line,'Release Drift · Keep right →')
 game.swing=.2
 assert.equal(demoCue(cue,{g:game,nextGong:next,dgap:20,v:30,n:1,end:null}).line,'Swing!')
})

test('a cofounder due before the next gong outranks backward feedback',()=>{
 const cue={id:null,stage:0},game=g(),next=gong(1)
 const base={g:game,nextGong:next,dgap:90,v:30,n:1,miss:'Too early',rung:'Gongs cleared · Go for gold'}
 const c=demoCue(cue,{...base,want:2,meters:50,dx:3})
 assert.match(c.line,/^Pick up Jo/)
 assert.doesNotMatch(c.line,/Gongs cleared|Too early/)
 const after=demoCue({id:null,stage:0},{...base,want:2,meters:120,dx:3})
 assert.doesNotMatch(after.line,/^Pick up/)
})

test('the pickup arrow settles before a fast steer carries the chair past the hire',()=>{
 for(const side of [-1,1]){
  const game=g()
  const at=vx=>{
   game.lead.vx=vx
   return demoCue({},{g:game,v:24,n:1,want:1,meters:35,dx:5*side}).line
  }
  assert.match(at(0),side>0?/→/:/←/)
  assert.doesNotMatch(at(14*side),/[←→]/)
  assert.match(at(-14*side),side>0?/→/:/←/)
 }
})

test('the final ramp keeps guidance over feedback and pickups',()=>{
 const cue={id:null,stage:0},game=g(),next=gong(1)
 const c=demoCue(cue,{g:game,nextGong:next,dgap:40,v:30,n:1,want:4,meters:20,dx:2,miss:'Too late',rung:'Gongs cleared · Go for gold',end:['Hold boost to the ramp',true]})
 assert.equal(c.line,'Hold boost to the ramp')
 assert.equal(c.hot,true)
})

test('quota notices and the counter never read six of three',()=>{
 assert.equal(demoGongResult(2,3),'2 of 3 gongs')
 assert.equal(demoGongResult(6,3),'Gongs cleared · Go for gold')
 assert.equal(demoCounter(3,3),'3 / 3')
 assert.equal(demoCounter(6,3),'6')
 assert.doesNotMatch(demoGongResult(6,3)+' '+demoCounter(6,3),/6\s*(of|\/)\s*3/)
})
