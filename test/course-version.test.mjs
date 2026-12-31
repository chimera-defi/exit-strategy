import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,step} from '../src/sim.js'
import {pack,challenge} from '../src/reel.js'
import {projection,LENGTH} from '../src/cuts.js'
import {CREW,END,ferryX} from '../src/course.js'
import {judgeExit} from '../server/exit.mjs'
import {freshDemo,QUOTA} from '../src/demoday.js'
import {runAgain} from '../src/takeTwo.js'
import {simulate} from '../analysis/whip.mjs'
import {record as oldEight} from '../practice/turn.js'

function drive(course){
 const g=fresh(382,false,course)
 while(g.phase==='run'){
  const {x,s}=g.lead,p=CREW.find(([,d])=>d>s-.3)
  const target=p?p[0]:ferryX(g.time+Math.max(0,END+31-s)/26)
  step(g,{steer:(target-x)*.18,boost:s>1000})
 }
 return g
}

test('old ES1 and new ES5 replays each judge on their own course',()=>{
 const old=drive('old'),freshRun=drive('new')
 const oldCode=pack(old.record,'old'),newCode=pack(freshRun.record,'new')
 assert.match(oldCode,/^ES1-/)
 assert.match(newCode,/^ES5-/)
 assert.equal(challenge(oldCode).score,old.score)
 assert.equal(challenge(newCode).score,freshRun.score)
 assert.equal(judgeExit('F',oldCode),old.score)
 assert.equal(judgeExit('F',newCode),freshRun.score)
 assert.notEqual(old.score,freshRun.score)
})
test('old ES1 and new ES7 Demo Day replays each judge on their own rules',()=>{
 const oldRun=runAgain('D',oldEight())
 const oldCode=pack(oldRun.record,'old')
 const clean=simulate({seed:1,hz:10,reactionMs:120})
 const newCode=pack(clean.record,'demo')
 assert.match(oldCode,/^ES1-/)
 assert.match(newCode,/^ES7-/)
 assert.equal(judgeExit('D',oldCode),oldRun.score)
 assert.equal(judgeExit('D',newCode),clean.score)
 assert.equal(challenge(newCode).score,clean.score)
 assert.ok(clean.gongs>=QUOTA)
 assert.ok(oldRun.gongs>QUOTA)
})
test('the trailer reaches the recorded finish on each course, including after a rewind',()=>{
 for(const course of ['old','new']){
  const run=drive(course)
  const movie=projection(run)
  for(let i=0;i<2;i++){
   const beginning=movie.frame(0).race
   assert.equal(beginning.tick,0)
   assert.equal(beginning.course,course)
   const end=movie.frame(LENGTH).race
   assert.equal(end.tick,run.tick)
   assert.equal(end.outcome,run.outcome)
   assert.equal(end.score,run.score)
   assert.deepEqual(end.events,run.events)
   assert.deepEqual(end.line,run.line)
  }
 }
})
