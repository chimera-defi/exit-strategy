import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,step,decode,joinTeam} from '../src/sim.js'
import {freshDemo,demoCarry,DEMO_TRACK as T} from '../src/demoday.js'
import {clamp} from '../src/course.js'

const RELEASE_GAP=18

// Drives the opening of Demo Day with real steering, Drift and boost, picks up
// a cofounder, then holds Drift toward a gong. At the release cue it either
// keeps steering, lifts both fingers, or steers wrong-way. Live input passes
// through the release controller before the simulation records it.
function gesture({mode='lift', releaseGap=RELEASE_GAP, start=185, side=1, course='demo'}={}){
 const g=freshDemo(course)
 const carry=demoCarry()
 const gong=g.objects.find(o=>o.kind==='gong'&&o.s>70&&o.s>start&&Math.sign(o.x-T.x0)===side)
 let released=false, release=null, hit=null, maxSteerAfter=-1, swung=false
 let counter=null
 while(g.phase==='run' && g.time<15){
  const a=g.lead
  const next=T.crew.find(([,s],i)=>s>a.s-1&&!g.line.some(c=>c.index===i+1))
  const gap=gong.s-a.s
  let aim=T.x0,brake=false,steer=0,boost=false
  if(a.s<start){
   if(next)aim=next[0]
   boost=true
  }else if(g.line.length&&gap<55){
   if(mode!=='neutral')aim=T.x0+side*8.2*(mode==='wrong'?-1:1)
   brake=gap>releaseGap
  }
  if(a.s<start||mode!=='neutral')steer=clamp((aim-a.x)/2.2-a.vx/14,-1,1)
  if(brake&&Math.abs(steer)<.25&&!(a.s>=start&&mode==='neutral'))steer=.25*Math.sign(aim-T.x0)
  if(course!=='demo'&&a.s>=start&&brake&&!released)steer=side
  if(!released&&a.s>=start&&g.line.length&&gap<=releaseGap){
   released=true
   release={s:a.s,x:a.x,vx:a.vx,steer:g.steer,v:a.v,time:g.time,gap}
  }
  if(released){
   brake=false
   if(mode==='retain'){/* keep the aimed steering held */}
   else if(mode==='lift'||mode==='wrong'||mode==='neutral')steer=0
   else if(mode==='counter')steer=-Math.sign(release.steer||side)
   else if(mode==='recover'){
    if(g.time-release.time>=.05){
     if(counter===null)counter={before:g.steer,t:g.time}
     steer=-Math.sign(release.steer||side)
    }else steer=0
   }
  }
  const before=g.gongs
  step(g,carry(g,{steer,brake,boost}))
  if(g.swing>0)swung=true
  if(released){
   if(counter&&counter.after===undefined&&g.time>counter.t)counter.after=g.steer
   maxSteerAfter=Math.max(maxSteerAfter,Math.abs(g.steer))
  }
  if(g.gongs>before)hit={t:g.time,dt:g.time-release.time,s:a.s,x:a.x,swing:g.swing,id:g.events.at(-1)?.object}
  if(released&&g.time-release.time>1.2)break
 }
 return {g,gong,hit,release,maxSteerAfter,counter,swung}
}

test('lifting both fingers at the release cue carries the aimed swing into a gong on either side',()=>{
 for(const [side,start] of [[1,185],[-1,265]]){
  const normal=gesture({mode:'retain',start,side})
  const lifted=gesture({mode:'lift',start,side})
  assert.ok(normal.hit,`the nearby normal held-direction release hits on side ${side}`)
  assert.ok(lifted.hit,`lifting both fingers still reaches the gong on side ${side}`)
  assert.equal(lifted.hit.id,lifted.gong.id)
  assert.equal(Math.sign(lifted.release.steer),side,'the release carries genuine prior steering')
  assert.ok(Math.abs(lifted.release.steer)>.17)
  assert.ok(lifted.hit.swing>0&&lifted.hit.dt<1,'the gong is struck during the swing')
 }
})

test('a wrong-way release misses even when the carried steering is genuine',()=>{
 const normal=gesture({mode:'retain'})
 const wrong=gesture({mode:'wrong'})
 const counter=gesture({mode:'counter'})
 assert.ok(normal.hit,'normal aimed release hits')
 assert.ok(wrong.release.steer<-.17,'the wrong-way player was genuinely steering away')
 assert.equal(wrong.hit,null)
 assert.equal(wrong.g.gongs,0)
 assert.equal(counter.hit,null)
 assert.equal(counter.g.gongs,0)
})

test('countersteer cancels the carry immediately and the chair turns away',()=>{
 const held=gesture({mode:'lift'})
 const late=gesture({mode:'recover'})
 assert.ok(held.hit)
 assert.ok(late.counter,'the countersteer happened during the swing')
 assert.ok(Math.abs(late.counter.before)>.17,'the carry was still steering before the countersteer')
 assert.ok(late.counter.after<late.counter.before-.1,'the first countersteer tick moves steering away')
 assert.equal(late.hit,null)
 assert.equal(late.g.gongs,0)
})

test('a release from neutral invents no steering and misses',()=>{
 const neutral=gesture({mode:'neutral'})
 assert.ok(Math.abs(neutral.release.steer)<.05,'no prior steering was held')
 assert.ok(neutral.maxSteerAfter<.05,'steering stays neutral through the swing')
 assert.equal(neutral.hit,null)
 assert.equal(neutral.g.gongs,0)
})

test('old D and other courses do not carry a lifted release',()=>{
 const old=gesture({mode:'lift',course:'old',start:160})
 assert.ok(old.swung,'old D still launches its original swing')
 assert.ok(old.g.steer<old.release.steer,'old steering still decays on its own')

 const other=fresh()
 for(let i=0;i<80;i++)step(other,{steer:1,boost:true})
 joinTeam(other,1,other.lead.x,{})
 let swung=false
 for(let i=0;i<40;i++){step(other,{steer:1,brake:true});if(other.swing>0)swung=true}
 const held=other.steer
 for(let i=0;i<10;i++){step(other,{steer:0,brake:false});if(other.swing>0)swung=true}
 assert.ok(swung,'the other course still launches its original swing')
 assert.ok(other.steer<held,'other-course steering still decays on its own')
})

test('a lifted release replays identically from its input record via plain step',()=>{
 const live=gesture({mode:'lift'})
 assert.ok(live.hit)
 const again=freshDemo()
 for(const code of live.g.record)step(again,decode(code))
 assert.deepEqual(again,live.g)
})
