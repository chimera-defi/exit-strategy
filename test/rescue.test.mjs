import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,step,replay,decode} from '../src/sim.js'
import {challenge,pack,invite} from '../src/reel.js'
import {opportunity,timeline,remaining,lastChance} from '../src/rescue.js'
import {SHIFT,STEP,END,CREW,ferryX} from '../src/course.js'
import {stuntRun,lastRide} from '../src/stunt.js'

function lost(boost){
 const g=fresh()
 while(g.phase==='run')step(g,{boost})
 return g
}
function save(g){
 while(g.phase==='run'){
  const {x,s}=g.lead,p=CREW.find(([,d])=>d>s-.3)
  const target=p?p[0]:ferryX(g.time+Math.max(0,END+31-s)/26)
  step(g,{steer:(target-x)*.18,boost:s>1045})
 }
}
for(const outcome of ['late','solo','swim']){
 test('a friend can save a '+outcome+' run from its suggested handoff',()=>{
  const g=outcome==='swim'?challenge('ES1-vP5HKw').run:lost(outcome==='solo')
  assert.equal(g.outcome,outcome)
  const source=structuredClone(g)
  const tick=opportunity(g)
  const code=invite(g.record,tick)
  const guest=challenge(code)
  assert.equal(guest.join,tick)
  assert.deepEqual(guest.run,g)
  const branch=timeline(guest.run).seek(tick)
  assert.deepEqual(branch,replay(g.seed,g.record.slice(0,tick)))
  assert.ok(!remaining(branch).startsWith('Rewind'))
  save(branch)
  assert.equal(branch.outcome,'landed')
  assert.deepEqual(branch.record.slice(0,tick),g.record.slice(0,tick))
  assert.deepEqual(challenge(pack(branch.record)).run,branch)
  assert.deepEqual(g,source)
 })
}

test('backward, forward and repeated seeks retain the original chair, physics and future',()=>{
 const g=stuntRun().run,editor=timeline(g)
 for(const target of [editor.last,701,884,1,1287,723,480,0,2345,1287]){
  const branch=editor.seek(target)
  assert.equal(branch.phase,'run')
  assert.deepEqual(branch.record,g.record.slice(0,target))
  for(let i=target;i<g.tick;i++)step(branch,decode(g.record[i]))
  assert.deepEqual(branch,g)
 }
 const early=opportunity(g,.42)
 assert.equal(early,0)
 assert.ok(opportunity(g,7.33)<7.33*120)
 assert.equal(editor.seek(10000).tick,g.tick-1)
})
test('new invitations preserve earlier codes and reject ambiguous ticks or truncated tapes',()=>{
 const old='ES1-vP5HKw'
 const {record}=challenge(old)
 assert.equal(challenge(old).join,null)
 assert.equal(invite(record,0),'ES2-0-vP5HKw')
 assert.equal(challenge(invite(record,record.length-1)).join,record.length-1)
 assert.throws(()=>invite(record,record.length))
 for(const raw of ['ES2-x.0-vP5HKw','ES2-00-vP5HKw','ES2-999-vP5HKw','ES2-1-vP5','ES2--1-vP5HKw','ES2-QQ-vP5HKw'])assert.equal(challenge(raw),null)
})

import {cartridge} from '../src/cartridge.js'
import {readFileSync} from 'node:fs'
test('a playable copy carries the selected tape in a fresh document',()=>{
 const layout=readFileSync(new URL('../src/screen.html',import.meta.url),'utf8')
 const raw=cartridge(layout,'ABC','body{}','window.ready=true')
 const code=invite(challenge('ES1-vP5HKw').record,4800)
 const game=cartridge(layout,'ABC','body{}','window.ready=true',code)
 assert.equal(game.replace('data-invitation="'+code+'" ',''),raw)
 assert.match(game,/data:image\/webp;base64,ABC/)
 assert.match(game,/<script>window.ready=true<\/script>/)
 assert.throws(()=>cartridge(layout,'ABC','body{}','','bad"tag'))
})

test('holding the jet button saves all five cofounders in the playable trailer',()=>{
 const r=challenge(lastRide())
 assert.equal(r.run.outcome,'swim')
 const strip=timeline(r.run)
 for(const delay of [0,.16,.32,.5]){
  const g=strip.seek(r.join)
  const t=g.time
  assert.ok(g.lead.air>0)
  assert.ok(remaining(g).includes('Hold boost'))
  while(g.phase==='run')step(g,{boost:g.time-t>=delay})
  assert.equal(g.outcome,'landed')
  assert.equal(g.line.length,5)
  if(!delay)assert.ok(g.time-t<5)
 }
})

test('holding the brake for a whole minute still suggests a winnable handoff',()=>{
 const g=fresh()
 while(g.phase==='run')step(g,{brake:true})
 const edit=timeline(g),late=edit.seek(6300)
 assert.ok(remaining(late).startsWith('Rewind'))
 const branch=edit.seek(opportunity(g))
 assert.ok(branch.tick<late.tick)
 assert.ok((SHIFT-branch.time)*37>=1121-branch.lead.s)
 save(branch)
 assert.equal(branch.outcome,'landed')
})

test('the cold open proves a single held button wins from this frame before advertising five seconds',()=>{
 const guest=challenge(lastRide()),frozen=lastChance(guest)
 assert.equal(frozen.tick,guest.join)
 assert.deepEqual(frozen.record,guest.record.slice(0,guest.join))
 assert.equal(frozen.phase,'run')
 const n=frozen.tick
 while(frozen.phase==='run')step(frozen,{boost:true})
 assert.equal(frozen.outcome,'landed')
 assert.ok((frozen.tick-n)*STEP<=5)
 assert.equal(lastChance(stuntRun()),null)
 assert.equal(lastChance(challenge('ES2-30n-vP5HKw')),null)
 assert.equal(lastChance(challenge(invite(guest.record,20))),null)
})
