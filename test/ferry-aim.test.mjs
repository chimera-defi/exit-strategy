import test from 'node:test'
import assert from 'node:assert/strict'
import {ferryAim} from '../src/ferryAim.js'
import {ferryCue} from '../src/ui.js'
import {fresh,step,idle} from '../src/sim.js'
import {freshAvenue} from '../src/avenue.js'
import {END,RAMP,ground,CREW} from '../src/course.js'

const FINAL=RAMP.find(r=>r.final)
function ramp(o={}){
 const {v=26,time=40,x=0,vx=0,s=1095.94}=o
 const g=fresh()
 g.tick=Math.round(time*120);g.time=g.tick/120
 const a=g.lead,on=s>FINAL.s-FINAL.run&&s<=FINAL.s
 Object.assign(a,{s,v,x,vx,vy:0,air:0,jump:false,
  y:on?ground(s)+FINAL.rise*(1-(FINAL.s-s)/FINAL.run):ground(s)})
 return g
}
function fly(g,visit){
 let cross=null
 for(let i=0;i<400&&g.phase==='run';i++){
  step(g,idle)
  if(g.crossing&&!cross)cross={...g.crossing,t:g.time}
  visit?.(g)
 }
 return cross
}
const base=(o={})=>{
 const {v=26,time=40,x=0,vx=0,s=1001}=o
 return {
  phase:'run',time,free:false,duel:false,ipo:null,bay:null,flight:null,buyout:null,
  lead:{s,v,x,vx,y:ground(s),vy:0,air:0,jump:false},pivots:0,pivot:null,steer:0,drift:0
 }
}

test('a real neutral landing keeps On target and the aim band absorbs small input error',()=>{
 const dry=fly(ramp({v:28,time:39,vx:15}))
 const g=ramp({v:28,time:39,vx:15,x:-dry.offset})
 const aims=[],states=[]
 const cross=fly(g,()=>{
  if(g.phase==='run'&&g.lead.air>0&&g.lead.s>=END){
   aims.push(ferryAim(g));states.push({...g,lead:{...g.lead}})
  }
 })
 assert.equal(g.outcome,'solo')
 assert.ok(Math.abs(cross.offset)<.01)
 assert.ok(aims.length>20)
 assert.ok(aims.every(a=>a&&a.line==='On target'))
 const air=states[0]
 const centered=ferryAim(air)
 assert.equal(centered.line,'On target')
 air.lead.x+=2
 assert.equal(ferryAim(air).line,'On target')
 air.lead.x+=2
 assert.match(ferryAim(air).line,/Left/)
})

test('short jump is called Boost earlier and never claims On target or steers after crossing',()=>{
 const g=ramp({v:21,time:40,vx:9,s:1095.94})
 let sawCross=false
 fly(g,()=>{
  if(g.phase!=='run')return
  if(g.lead.air>0&&g.lead.s>=END&&!g.crossing){
   const aim=ferryAim(g)
   assert.equal(aim.line,'Boost earlier')
   assert.doesNotMatch(aim.line,/On target|Left|Right/)
  }
  if(g.crossing){sawCross=true;assert.equal(ferryAim(g).line,'Boost earlier')}
 })
 assert.equal(g.outcome,'swim')
 assert.ok(sawCross)
 assert.ok(g.crossing.s<END+25)
})

test('wide flight miss steers toward the ferry, then stops steering once crossed',()=>{
 const g=ramp({v:28,time:42,vx:15})
 let arrows=0
 fly(g,()=>{
  if(g.phase!=='run')return
  if(g.crossing){assert.doesNotMatch(ferryAim(g).line,/Left|Right|On target/);return}
  if(g.lead.air>0&&g.lead.s>=END){
   const aim=ferryAim(g)
   if(/Left/.test(aim.line))arrows++
   assert.doesNotMatch(aim.line,/Right/)
  }
 })
 assert.equal(g.outcome,'swim')
 assert.ok(arrows>20)
})

test('after the last pickup the pier cue ignores clock, ramps and pivots until 1000',()=>{
 for(const time of [40,52,53,55]){
  const g=ramp({v:25,time,s:950,x:0})
  g.lead.jump=true;g.lead.air=.1
  assert.deepEqual(ferryAim(g),{line:'Save boost for the pier',hot:false})
 }
 assert.deepEqual(ferryAim(base({v:25,time:40,s:914})),null)
 assert.deepEqual(ferryAim(base({v:25,time:53,s:1000})),{line:'Save boost for the pier',hot:false})
 const straight=base({v:26,time:45})
 assert.deepEqual(ferryAim(straight),{line:'Hold boost',hot:false})
 assert.deepEqual(ferryAim(base({v:16,time:45})),{line:'Hold boost',hot:true})
 assert.match(ferryAim(base({v:26,time:45,x:-4})).line,/Hold boost.*Right/)
 assert.match(ferryAim(base({v:26,time:45,x:4})).line,/Hold boost.*Left/)
})

test('non-ferry and other modes return null',()=>{
 const ok=base({v:26,time:45})
 assert.ok(ferryAim(ok))
 for(const change of [
  {phase:'end'},{free:true},{duel:true},{ipo:{}},{bay:{}},{flight:{}},{buyout:{}},
 ])assert.equal(ferryAim({...ok,...change}),null)
 for(const g of [freshAvenue(),fresh(382,true),fresh(382,false,'new'),fresh()]){
  assert.equal(ferryAim(g),null)
 }
})

test('the last ramp bounce at 1001 still says Hold boost, not Boost earlier',()=>{
 const g=base({s:1001,v:24,time:40})
 g.line=[];g.pivot=null
 g.lead.air=.5;g.lead.jump=true
 const cue=ferryCue(g,-1)
 assert.match(cue.line,/^Hold boost/)
 assert.doesNotMatch(cue.line,/Boost earlier|Line up|Boost now|Aim for the deck/)
})

test('ferryCue carries real gameplay from final pickup through launch and flight',()=>{
 const g=fresh()
 Object.assign(g.lead,{s:895,v:26,x:4.1,y:ground(895),vx:0,vy:0,air:0,jump:false})
 g.time=40;g.tick=4800
 const target=()=>CREW.findIndex(([,d],i)=>d>g.lead.s&&!g.line.some(a=>a.index===i+1))
 const cue=()=>ferryCue(g,target())
 assert.equal(cue().line,'Pick up Bee  ·  13 m  ·  Lined up')
 let picked=false,saved=false,bounced=false,launched=false
 for(let i=0;i<1400&&g.phase==='run';i++){
  step(g,{steer:0,boost:true,brake:false})
  if(g.phase!=='run')break
  const c=cue()
  if(!g.taken.size){assert.match(c.line,/^Pick up Bee/);continue}
  picked=true
  if(g.lead.s>1000&&g.lead.s<END){
   if(g.lead.air>0&&g.lead.s>1000.2)bounced=true
   assert.match(c.line,/^Hold boost/)
   saved=true
  }else if(g.lead.s<END&&g.lead.s>914){
   assert.equal(c.line,'Save boost for the pier')
  }
  if(g.lead.s>=END&&g.lead.air>0){
   launched=true
   assert.doesNotMatch(c.line,/Aim for the deck|Boost now|Line up/)
   assert.match(c.line,/Align deck|On target|Boost earlier|Too far|Missed the deck/)
  }
 }
 assert.ok(picked&&saved&&bounced&&launched)
})

test('ferryCue leaves unrelated rides and free roam alone',()=>{
 assert.equal(ferryCue(freshAvenue(),0),null)
 assert.equal(ferryCue(fresh(382,true),0),null)
})

test('a finished solo ferry landing and a miss drop every steering, pickup and boost cue',()=>{
 const landed=ramp({v:28,time:39,vx:15})
 fly(landed)
 assert.equal(landed.outcome,'solo')
 assert.equal(landed.phase,'end')
 assert.ok(landed.lead.s>END)
 for(const target of [-1,0,1,2,3,4])assert.equal(ferryCue(landed,target),null)

 const missed=ramp({v:28,time:42,vx:15})
 fly(missed)
 assert.equal(missed.outcome,'swim')
 assert.equal(missed.phase,'end')
 assert.ok(missed.lead.s>END)
 for(const target of [-1,0,1,2,3,4])assert.equal(ferryCue(missed,target),null)
})
