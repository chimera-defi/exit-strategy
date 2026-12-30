import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {decode} from '../src/sim.js'
import {STEP,SEA} from '../src/course.js'
import {PIER} from '../src/tide.js'
import {bridgeLine} from '../src/airmail.js'
import {openingRun,bellStep,openingReplay,sharkDistance,IPO_TIME,BELL_RADIUS,closingTime} from '../src/bellRun.js'
import {line,pose,STRIKE,SPLASH,LIFT,ABOVE,UNDER,bellX,bellY,BELL} from '../src/bellLine.js'
import {debut,secondBell,roadshowPilot} from '../src/prospectus.js'
import {raceLens} from '../src/bellLens.js'
import {pack,unpack} from '../src/reel.js'
import {develop,imprint,filmStrip} from '../src/negative.js'
import {traveller} from '../src/tickets.js'
import {curtainTime} from '../src/fireworks.js'

const positions=g=>[g.lead,...g.line,g.buyout.shark].map(a=>[a.x,a.y,a.s])
const run=debut()
function play(sample){
 const g=openingRun()
 while(g.phase==='run')bellStep(g,sample(g))
 return g
}
test('the street, launch, whale, climb and bell share one 120 Hz clock and one recording',()=>{
 const g=openingRun()
 const stages=new Set(),people=g.line.slice()
 const leader=g.lead
 for(const code of unpack(pack(run.record))){
  const before=positions(g),d=g.ipo.d,t=g.tick
  bellStep(g,decode(code))
  stages.add(g.ipo.stage)
  assert.equal(g.tick,t+1)
  assert.equal(g.record.length,g.tick)
  assert.equal(g.time,STEP*g.tick)
  assert.equal(g.lead,leader)
  assert.ok(g.ipo.d>=d)
  assert.equal(g.line.length,5)
  for(const [i,p] of positions(g).entries()){
   const delta=p.map((v,j)=>v-before[i][j])
   assert.ok(Math.hypot(...delta)<.88)
   if(i>0&&i<6)assert.equal(g.line[i-1],people[i-1])
  }
 }
 assert.deepEqual([...stages],['street','pier','water','air','finish'])
 assert.deepEqual(g,run)
 assert.deepEqual(g,openingReplay(g.record))
 assert.equal(g.ipo.stamps,12)
 assert.equal(g.ipo.stock,4095)
 assert.equal(g.pivots,2)
 assert.equal(g.ipo.rolls,2)
 assert.equal(g.ipo.perfect,true)
 assert.equal(g.outcome,'public')
 assert.equal(g.ipo.at,34+13/120)
 assert.equal(g.score,20542480)
 assert.ok(g.ipo.off<=BELL_RADIUS)
 assert.equal(g.bay.whale,null)
 assert.equal(g.events.filter(e=>e.kind==='strike').length,1)
 assert.equal(g.ipo.struck,g.ipo.at)
 assert.equal(curtainTime(g,0),g.time-g.ipo.at)
 assert.equal(g.ipo.plumes.length,25)
 assert.ok(g.ipo.plumes.every(frame=>frame.length===6&&frame.flat().every(Number.isFinite)))
 const v={arrival:{},passport:{stamps:[]},awards:[],earn(key){this.awards.push(key)}}
 const book=traveller(v)
 for(const e of g.events)book.award(g,e)
 assert.deepEqual(v.awards,['city/pivot','city/bell'])
})

test('the shark flies continuously, and Captain Blue actually buys three seconds',()=>{
 assert.equal(sharkDistance(IPO_TIME),STRIKE)
 for(let tick=1;tick<=IPO_TIME/STEP;tick++){
  const t=tick*STEP
  const forward=sharkDistance(t)-sharkDistance(t-STEP)
  assert.ok(forward>0&&forward<.67)
 }
 const delayed=[],crew=openingRun()
 while(crew.phase==='run'){
  const cmd=roadshowPilot(crew)
  cmd.steer=Math.abs(cmd.steer)<.16?0:Math.sign(cmd.steer)
  delayed.push(cmd)
  const earlier=positions(crew)
  bellStep(crew,delayed.length>20?delayed.shift():{})
  for(const [i,p] of positions(crew).entries()){
   assert.ok(Math.hypot(...p.map((v,j)=>v-earlier[i][j]))<.88)
  }
  if(crew.ipo.blue&&crew.time-crew.bay.funded<3){
   assert.ok(Math.abs(crew.ipo.pursuer-sharkDistance(crew.bay.funded))<1e-8)
  }
 }
 assert.equal(crew.ipo.stamps,12)
 assert.equal(crew.ipo.blue,true)
 assert.equal(crew.events.filter(e=>e.kind==='whale').length,1)
 assert.equal(closingTime(crew.ipo),44)
 assert.equal(crew.outcome,'public')
 assert.deepEqual(crew,openingReplay(crew.record))
})

test('both bridge crossings clear the deck at the edge of every lane, including the camera',()=>{
 assert.ok(PIER<SPLASH&&SPLASH<LIFT&&LIFT<UNDER&&UNDER<ABOVE&&ABOVE<STRIKE)
 assert.deepEqual([line(STRIKE).x,line(STRIKE).s],[BELL.x,BELL.s])
 let low=0,high=0
 function clear(x,y,s){
  if(Math.abs(s-bridgeLine(x))>17)return
  const h=y-SEA
  if(s<0)assert.fail('wrong axis')
  if(h<42){assert.ok(h<39);low++}
  else {assert.ok(h>70);high++}
 }
 for(let d=LIFT;d<STRIKE;d+=.67)for(const side of [-26.28,-17.7,0,17.7,26.28]){
  const p=pose(d,side)
  clear(p.x,p.y,p.s)
 }
 assert.ok(low>50&&high>50)
 const g=openingRun()
 const cams=[.4,.462,1,1.77,2.4].map(aspect=>new T.PerspectiveCamera(60,aspect,.065,2500))
 for(const code of run.record){
  bellStep(g,decode(code))
  if(g.ipo.d<PIER+44||g.tick%5)continue
  for(const cam of cams){
   raceLens(cam,g,0,false,false)
   cam.updateMatrixWorld()
   const {x,y,z}=cam.position
   clear(x,y,-z)
   const a=g.lead
   const aim=new T.Vector3(a.x,a.y+1,-a.s).project(cam)
   assert.ok(Math.abs(aim.x)<.84&&Math.abs(aim.y)<.8&&Math.abs(aim.z)<1)
  }
 }
})

test('missing a moving bell differs from getting bought out, and either ending can be changed',()=>{
 const idle=play(()=>({}))
 const slow=play(()=>({brake:true}))
 const miss=play(g=>({...roadshowPilot(g),steer:0}))
 assert.equal(miss.outcome,'missed')
 assert.ok(miss.ipo.off>BELL_RADIUS&&miss.ipo.at<closingTime(miss.ipo))
 assert.equal(miss.ipo.struck,undefined)
 for(const g of [idle,slow]){
  assert.equal(g.outcome,'private')
  assert.equal(g.ipo.at,closingTime(g.ipo))
  assert.equal(g.ipo.struck,g.ipo.at)
  assert.ok(g.ipo.d<STRIKE)
  const at=openingReplay(g.record.slice(0,Math.round(g.ipo.at/STEP)))
  const b=at.buyout.shark
  assert.ok(Math.hypot(b.x-bellX(at.time),b.y-bellY(at.time),b.s-BELL.s)<1e-5)
 }
 assert.equal(idle.ipo.at,44)
 assert.equal(slow.ipo.at,41)
 for(const g of [idle,slow,miss,run]){
  const frame=secondBell(g)
  assert.equal(frame.phase,'run')
  assert.ok(!frame.ipo.result)
  assert.deepEqual(frame.record,g.record.slice(0,frame.tick))
  assert.equal(debut(frame.record).outcome,'public')
 }
})

test('a playable JPEG restores the six chairs and every control, including halfway through a roll',()=>{
 const jpeg=Uint8Array.of(255,216,255,224,0,7,74,70,73,70,0,255,219,0,2,255,218,0,8,255,217)
 const lens=[2,2.51,.07,1,-.38,1,1]
 for(const n of [0,1020,1570,2000,2960,3890]){
  const frame=openingReplay(run.record.slice(0,n))
  const code=filmStrip(frame)
  const shot=develop(imprint(jpeg,code,lens))
  assert.equal(shot.ghost,null)
  assert.deepEqual(shot.frame,frame)
  assert.equal(shot.frame.record.length,n)
  assert.deepEqual(shot.lens,lens)
  assert.equal(code.slice(0,4),'ES3-')
  assert.equal(filmStrip(frame,run),code)
  if(n===2960)assert.ok(frame.ipo.roll)
  for(const c of run.record.slice(n))bellStep(shot.frame,decode(c))
  assert.deepEqual(shot.frame,run)
 }
 assert.equal(filmStrip(run),'')
 for(const code of ['ES3-+bogus','ES3-!','ES3-'+pack(run.record).slice(4)])
  assert.equal(develop(imprint(jpeg,code,lens)),null)
})
