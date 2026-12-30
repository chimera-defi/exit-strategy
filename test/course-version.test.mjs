import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,step} from '../src/sim.js'
import {pack,challenge} from '../src/reel.js'
import {CREW,END,ferryX} from '../src/course.js'
import {judgeExit} from '../server/exit.mjs'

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
