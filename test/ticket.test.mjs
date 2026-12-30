import test from 'node:test'
import {strict as assert} from 'node:assert'
import {readFileSync as file} from 'node:fs'
import {develop} from '../src/negative.js'
import {clipFrame,ticket} from '../trailer/ticket.js'
import {splice} from '../trailer/splice.mjs'

const edit=splice()
const still=file(new URL('../trailer/stills/breakout.jpg',import.meta.url))
function open(index){
 const picture=ticket(edit,index,still)
 const {frame,whole,ghost}=develop(picture.subarray(0,65536))
 const run=whole??ghost.run
 assert.equal(frame.phase,'run')
 assert.equal(run.outcome,'landed')
 return [frame.tick,run.score]
}

test('the film changes levels at the cut, including rounded 30 fps timestamps',()=>{
 const n=edit.timeline.length
 assert.equal(n,862)
 assert.equal(clipFrame(-1,n),0)
 assert.equal(clipFrame(28.734,n),n-1)
 for(const i of [0,209,210,351,352,502,503,657,658,861])assert.equal(clipFrame(+((i/30).toFixed(6)),n),i)
 assert.deepEqual(open(0),[0,441440])
 assert.deepEqual(open(34),[64,441440])
 assert.deepEqual(open(210),[3440,177400])
 assert.deepEqual(open(352),[2025,345010])
 assert.deepEqual(open(503),[4630,441440])
})

test('the JPG switches drivers at the handoff and still works after the credits',()=>{
 assert.deepEqual(open(657),[4846,441440])
 assert.deepEqual(open(658),[4846,427040])
 assert.deepEqual(open(672),[4874,427040])
 assert.deepEqual(open(861),[4846,427040])
 assert.deepEqual(open(351),[3571,177400])
 assert.deepEqual(open(502),[2831,345010])
})

test('fallback cards save the pictured driver at the same tick, even without the film',()=>{
 assert.equal(edit.photos.length,4)
 assert.deepEqual(open(edit.photos[0]),[64,441440])
 for(const [j,name] of ['seriesB-3571','demoDay-2831','ferry-4846'].entries()){
  const {frame,whole,ghost}=develop(file(new URL('../trailer/stills/'+name+'.jpg',import.meta.url)))
  assert.deepEqual(open(edit.photos[j+1]),[frame.tick,(whole??ghost.run).score])
 }
})
