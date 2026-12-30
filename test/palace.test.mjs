import test from 'node:test'
import assert from 'node:assert/strict'
import {program,atPalace} from '../src/program.js'
import {pack} from '../src/reel.js'
import {fresh,step} from '../src/sim.js'
import {STOPS} from '../src/tour.js'
import {END,CREW,ferryX} from '../src/course.js'

test('the Palace has a house short before a race and after a damaged save',()=>{
 for(const data of [null,'','ES1-not-the-whole-tape',pack([0])]){
  const {run,info}=program(data,{})
  assert.equal(info,null)
  assert.deepEqual([run.score,run.outcome,run.line.length,run.breaks],[92880,'swim',3,22])
 }
})

test('the marquee uses the result of driving the tape and keeps your outfit',()=>{
 const g=fresh()
 while(g.phase==='run'){
  const {x,s}=g.lead,p=CREW.find(([,d])=>d>s-.3)
  const target=p?p[0]:ferryX(g.time+Math.max(0,END+31-s)/26)
  step(g,{steer:(target-x)*.18,boost:s>1000})
 }
 const {run,info}=program(pack(g.record),{slides:63,unicorn:true,shades:true})
 assert.deepEqual(info,{title:'ACQUIRED!',score:g.score,hires:5,outcome:'landed',time:g.time})
 assert.deepEqual(run.record,g.record)
 assert.deepEqual([run.slides,run.unicorn,run.shades],[63,true,true])
})

test('a ticket at the Palace is available from the street and after landing',()=>{
 const g=fresh(382,true)
 assert.equal(atPalace(g),false)
 const {x,s}=STOPS[3]
 Object.assign(g.lead,{x,s:s-18})
 assert.ok(atPalace(g))
 g.flight={wing:.4}
 assert.equal(atPalace(g),false)
 g.flight=null
 g.buyout={age:3}
 assert.equal(atPalace(g),false)
 g.buyout=null
 g.lead.s=s
 assert.ok(atPalace(g))
 g.lead.x=0
 assert.equal(atPalace(g),false)
})
