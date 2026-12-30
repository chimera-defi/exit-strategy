import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,step,idle} from '../src/sim.js'
import {CREW,END,ferryX} from '../src/course.js'

test('a chair nobody is driving never builds the combo',()=>{
 const g=fresh()
 while(g.phase==='run')step(g,idle)
 assert.ok(g.score>0)
 assert.ok(g.peak<=1,'x'+g.peak)
})
test('fine steering keeps the combo it had before',()=>{
 // Scores of this driver before the combo asked for hands on the controls.
 for(const [boost,was] of [[s=>s>1000,107660],[()=>false,63960]]){
  const g=fresh(382)
  while(g.phase==='run'){
   const {s,x}=g.lead,p=CREW.find(([,d])=>d>s-.3),target=p?p[0]:ferryX(g.time+Math.max(0,END+31-s)/26)
   step(g,{steer:(target-x)*.18,boost:boost(s)})
  }
  assert.ok(g.score>=was,g.score+' < '+was)
 }
})
test('driving still builds it',()=>{
 const g=fresh()
 while(g.phase==='run')step(g,{steer:0,boost:true,brake:false})
 assert.ok(g.peak>1)
})
