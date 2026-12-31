import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,step} from '../src/sim.js'
import {DOCKS,board,express,select,onward} from '../src/tide.js'
import {traveller} from '../src/tickets.js'
import {sponsorTip,whaleFocus} from '../src/sponsor.js'

function outing(id,control,count=660){
 const g=fresh(382,true)
 board(g,DOCKS,id)
 for(let tick=0;tick<count;tick++)step(g,control(tick,g))
 return g
}
const stamp=g=>g.events.filter(e=>e.kind==='whale')
test('Captain Blue crosses each inbound line and a well-timed dash earns the city stamp',()=>{
 for(const id of [null,...DOCKS.map(d=>d.id)]){
  const g=outing(id,t=>({boost:t>=72}),387)
  assert.equal(stamp(g).length,1,id+' boost')
  assert.ok(g.bay.whale.won)
  const v={passport:{stamps:[]},earn(id){this.passport.stamps.push(id)}}
  const p=traveller(v)
  p.award(g,stamp(g)[0]);p.award(g,stamp(g)[0])
  assert.deepEqual(v.passport.stamps,['city/whale'])
  assert.equal(p.count,1)
 }
})
test('the line can be made with the stick or immediate boost from rest, never by autopilot',()=>{
 for(const controls of [{boost:true},{gas:1}]){
  const g=outing(null,()=>controls)
  assert.equal(stamp(g).length,1)
 }
 const tour=outing(null,(tick,g)=>{if(!tick)select(g,'jin');return {}})
 assert.equal(stamp(tour).length,0)
 assert.equal(tour.bay.arrived.id,'jin')
})
test('missed, late and stationary boats get another pass',()=>{
 for(const control of [()=>({}),t=>({boost:t>217}),t=>({gas:1,steer:t<100?.48:0})]){
  const g=outing(null,control,601)
  assert.equal(stamp(g).length,0)
 }
 const g=outing(null,t=>({boost:t>1340}),1660)
 assert.equal(stamp(g).length,1)
 assert.ok(g.bay.whale.start>1200)
})
test('full speed off the pier joins the breach after splashdown',()=>{
 const g=fresh(382,true)
 express(g,DOCKS,{tick:966,lead:{...g.lead,s:1060,vs:28}})
 for(let n=0;n<900&&!g.bay.arrived;n++)step(g,{boost:true})
 assert.deepEqual(g.events.map(e=>e.kind),['takeoff','splash','whale'])
 assert.equal(g.bay.arrived.id,'jin')
})

test('the last ferry continues to Jin Lake, with a window to win a fin or take the helm',()=>{
 for(const wait of [null,0,45,72,120,165]){
  const g=fresh(382,true)
  onward(g,DOCKS,true)
  for(let n=0;n<1060&&!g.bay.arrived;n++)step(g,{boost:wait!==null&&n>=wait})
  assert.equal(g.bay.arrived?.id,'jin')
  assert.equal(stamp(g).length,Number(wait!==null))
 }
 for(const i of [{brake:true},{gas:-1},{steer:-.51}]){
  const g=fresh(382,true)
  onward(g,DOCKS,true)
  step(g,i)
  assert.equal(g.bay.liner,null)
  for(let n=0;n<1330;n++)step(g,{})
  assert.equal(g.bay.arrived,null)
 }
 const local=fresh(382,true)
 onward(local,DOCKS,false)
 for(let n=0;n<1370;n++)step(local,{})
 assert.ok(!local.bay.arrived&&!local.bay.liner&&local.lead.s>1266&&local.lead.s<1300)
})


test('the on-water tip teaches boost, the gold ring, the real reward and a dedicated retry',()=>{
 for(const lake of [true,false]){
  const ready=fresh(382,true)
  onward(ready,DOCKS,lake)
  assert.equal(ready.bay.liner,lake?'jin':'bay')
  assert.equal(sponsorTip(ready),'Hold boost under Blue')
 }
 const win=fresh(382,true)
 onward(win,DOCKS,true)
 assert.equal(sponsorTip(win),'Hold boost under Blue')
 let opening='',ring=false
 for(let tick=0;tick<700&&!win.bay.funded;tick++){
  step(win,tick>=72?{boost:true}:{})
  const tip=sponsorTip(win)
  if(!tick)opening=tip
  if(/gold ring/.test(tip))ring=true
 }
 assert.equal(opening,'Hold boost · Under Blue')
 assert.ok(ring)
 const earned=sponsorTip(win)
 assert.match(earned,/Release boost/)
 assert.match(earned,/Passport stamp/)
 assert.match(earned,/gold fins/)
 assert.doesNotMatch(earned,/Whale investor/)
 assert.equal(whaleFocus(win),false)
 step(win,{steer:1,brake:true})
 while(!win.bay.arrived&&win.time-win.bay.funded<3.8)step(win,{brake:true})
 assert.equal(win.bay.arrived,null)
 assert.equal(sponsorTip(win),'')

 const miss=fresh(382,true)
 onward(miss,DOCKS,true)
 assert.equal(whaleFocus(miss),true)
 let sawRing=false,sawRelease=false,sawRetry=false,sawLateRetry=false,lateTip='',missU=0
 for(let tick=0;tick<650;tick++){
  const before=miss.bay.missed
  step(miss,tick>=288?{boost:true}:{})
  if(before==null&&miss.bay.missed!=null)missU=miss.bay.whale?.u??0
  const tip=sponsorTip(miss)
  if(/gold ring/.test(tip))sawRing=true
  if(tick===320)lateTip=tip
  if(/Release boost/.test(tip)&&/Missed/.test(tip))sawRelease=true
  if(/Menu → Restart/.test(tip)){sawRetry=true;assert.match(tip,/Missed/)}
  if(miss.bay.missed!=null&&miss.time-miss.bay.missed>1.7&&/Menu → Restart/.test(tip)&&!/Release boost/.test(tip))sawLateRetry=true
 }
 assert.ok(sawRing&&sawRelease&&sawRetry&&sawLateRetry)
 assert.ok(missU>=.63,'miss waits for the .63 window')
 assert.equal(whaleFocus(miss),false)
 assert.equal(lateTip,'')

 const off=fresh(382,true)
 onward(off,DOCKS,true)
 let offRetry=false
 for(let tick=0;tick<650;tick++){
  step(off,tick?{boost:true,steer:1}:{steer:1})
  assert.doesNotMatch(sponsorTip(off),/gold ring/)
  if(/Menu → Restart/.test(sponsorTip(off))){offRetry=true;assert.match(sponsorTip(off),/Missed/);assert.equal(off.bay.liner,null)}
 }
 assert.ok(offRetry)
 assert.equal(stamp(off).length,0)

 const open=fresh(382,true)
 board(open,DOCKS)
 let openRing=false
 for(let tick=0;tick<700&&!open.bay.funded;tick++){
  step(open,tick>=72?{boost:true}:{})
  if(/gold ring/.test(sponsorTip(open)))openRing=true
 }
 assert.ok(openRing&&open.bay.funded)
 assert.match(sponsorTip(open),/Passport stamp/)

 const roam=fresh(382,true)
 board(roam,DOCKS)
 for(let tick=0;tick<650;tick++){
  step(roam,tick>=288?{boost:true}:{})
  assert.doesNotMatch(sponsorTip(roam),/Missed|Restart/)
 }
 assert.ok(!roam.bay.missed)
 assert.equal(stamp(roam).length,0)

 const free=fresh(382,true)
 board(free,DOCKS)
 assert.equal(whaleFocus(free),false)
 assert.ok(!free.bay.whaleRun)
 assert.ok(select(free,'jin'))
 for(let tick=0;tick<1300&&!free.bay.arrived;tick++)step(free,{})
 assert.equal(free.bay.arrived?.id,'jin')
 assert.equal(stamp(free).length,0)
})

test('the dedicated crossing suppresses fallback text only through the first award or miss',()=>{
 const miss=fresh(382,true)
 onward(miss,DOCKS,true)
 let empty=false
 for(let tick=0;tick<650;tick++){
  step(miss,tick>=288?{boost:true}:{})
  if(miss.bay.missed==null&&miss.bay.funded==null){
   assert.equal(whaleFocus(miss),true)
   if(!sponsorTip(miss))empty=true
  }else assert.equal(whaleFocus(miss),false)
 }
 assert.ok(empty,'there is an out-of-reach gap before the miss')
 const win=fresh(382,true)
 onward(win,DOCKS,true)
 for(let tick=0;tick<700&&!win.bay.funded;tick++){
  step(win,tick>=72?{boost:true}:{})
  if(win.bay.funded==null)assert.equal(whaleFocus(win),true)
 }
 assert.equal(whaleFocus(win),false)
 assert.match(sponsorTip(win),/Passport stamp/)
 assert.ok(win.bay.whaleRun,'the dedicated run is still marked for retry')
 step(win,{})
 assert.match(sponsorTip(win),/Passport stamp/)
 assert.doesNotMatch(sponsorTip(win),/Release boost/)
})

test('a missed pass without boost and an ordinary plotted route get the right instructions',()=>{
 const idle=fresh(382,true)
 onward(idle,DOCKS,false)
 for(let i=0;i<420;i++)step(idle,{})
 assert.equal(sponsorTip(idle),'Missed · Menu → Restart')
 const tour=fresh(382,true)
 board(tour,DOCKS)
 assert.ok(select(tour,'jin'))
 for(let i=0;i<320;i++){
  step(tour,{})
  assert.equal(sponsorTip(tour),'')
 }
})
