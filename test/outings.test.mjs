import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,step} from '../src/sim.js'
import {board,select} from '../src/tide.js'
import {traveller} from '../src/tickets.js'
import {outings,crossings,cityPass,screenings,logbook,arriving} from '../src/outings.js'

const solo=()=>cityPass(()=>null,()=>{})
const stops=['jin','hands','undertow','fetch','fair','fair/paint','coast','soundings','breach','homebound']
test('every activity has a physical home, in a single file or aboard the Night Line',()=>{
 for(const v of [solo(),{destinations:stops.map(id=>({id}))}]){
  const {catalogue,docks,door,connected}=crossings(v)
  assert.equal(connected,!v.local)
  assert.equal(docks.length,6)
  assert.equal(catalogue.length,1+outings.length+v.destinations.length)
  assert.equal(docks.reduce((n,port)=>n+port.stops,0),catalogue.length)
  for(const d of docks){
   assert.ok(catalogue.find(x=>x.id===d.primary))
   for(const trip of catalogue){
    const c=fresh(382,true)
    board(c,docks,d.id)
    assert.equal(select(c,trip.id),true,trip.id)
    for(let i=0;!c.bay.arrived&&i<1620;i++)step(c,{})
    assert.equal(c.bay.arrived?.id,trip.id,d.id+' to '+trip.id)
    assert.equal(c.bay.arrived?.door,door(trip.id).id)
    if(trip.key)assert.equal(door(trip.id).id,connected?'sf':trip.dock)
   }
  }
 }
})
test('a guest in the playable film keeps tickets and the original city stamps',()=>{
 const cache=new Map()
 const v=cityPass(k=>cache.get(k),(k,value)=>cache.set(k,value))
 v.visit('ride/rescue')
 const p=traveller(v)
 p.earn('whale')
 p.earn('exit')
 p.earn('whale')
 p.award(fresh(),{kind:'crunch',part:'cart',style:3})
 v.checkpoint(p.snapshot(fresh(),null,null,0))
 const incoming=cityPass(k=>cache.get(k),()=>{})
 assert.deepEqual(incoming.passport.visited,['sf','ride/rescue'])
 assert.deepEqual(incoming.passport.stamps,['city/whale','city/exit'])
 assert.equal(traveller(incoming).menu,8)
})

test('3D choice sticks to each supported attraction independent of poster loading',()=>{
 const arcades={destinations:['fair','fair/redline','fair/newgame'].map(id=>({id})),windows:[],shows:['redline']}
 const f=screenings(arcades)
 assert.equal(f.available('fair/redline'),true)
 assert.equal(f.available('fair/newgame'),false)
 f.remember('fair/redline',true)
 f.remember('fair/newgame',false)
 assert.ok(f.selected('fair/redline'))
 f.remember('fair/redline',false)
 assert.ok(!f.selected('fair/redline'))
 assert.ok(!screenings({...arcades,shows:[]}).available('fair/redline'))
 assert.ok(!screenings({...arcades,destinations:[]}).available('fair/redline'))
})

test('city tickets count the starting shore and visits through shortcuts as well as gates',()=>{
 const first=solo(),log=logbook(first)
 assert.ok(log.visits.includes('sf'))
 log.visit('stunts');log.visit('hands');log.visit('hands')
 assert.deepEqual(first.passport.visited,['sf','ride/stunts','ride/hands'])
 const host={passport:{visited:['city','jin']}}
 const fresh=logbook(host)
 assert.deepEqual(fresh.visits,['sf','city','jin'])
 const returning=logbook(host,log.activities())
 returning.visit('air')
 assert.deepEqual(returning.activities(),['ride/stunts','ride/hands','ride/air'])
 assert.deepEqual(host.passport.visited,['city','jin'])
})
test('playable street addresses work on a guest deep link and a ticket',()=>{
 for(const r of outings){
  assert.equal(arriving({route:'city',activity:r.id}),r.key)
  assert.equal(arriving(null,'#'+r.id),r.key)
  assert.equal(arriving({route:'jin',activity:r.id}),undefined)
 }
 assert.equal(arriving({route:'city',activity:'ride/rescue'},'#palace'),'rescue')
 assert.equal(arriving(null,'#ride/series-b'),'series-b')
 assert.equal(arriving(null,'#ride/demo-day'),'demo-day')
 assert.equal(arriving(null,'#all-hands'),'hands')
 assert.equal(arriving(null,'#palace'),'palace')
 assert.equal(arriving({route:'city',door:'sf'}),undefined)
 assert.equal(arriving(null,'#ES2-30n-vP5HKw'),undefined)
})
test('stand-alone pin defaults follow each pier model and connected pins keep their primary',()=>{
 const expected={sf:'sf',undertow:'ride/money',hands:'ride/air',jin:'ride/run',fair:'ride/takeover',fetch:'ride/palace'}
 const local=crossings(solo())
 assert.deepEqual(Object.fromEntries(local.docks.map(d=>[d.id,d.chartId])),expected)
 assert.equal(local.docks.find(d=>d.id==='hands').primary,'ride/bell')
 const host={destinations:stops.map(id=>({id}))}
 const connected=crossings(host)
 assert.equal(connected.connected,true)
 for(const d of connected.docks)assert.equal(d.chartId,d.primary,d.id)
})
