import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {ferryPickupCue,ferryCue,PICKUP_BAND} from '../src/ui.js'
import {CREW,PEOPLE} from '../src/course.js'

const lead=(x,s=0,vx=0)=>({x,s,v:24,vx,jump:false,air:0})
const run=(s,x,extra={})=>({
 free:false,track:null,pivot:null,pivots:0,swing:0,windup:0,fuel:50,braking:false,drift:0,line:[],
 lead:lead(x,s),...extra
})

test('pickup arrows use the rider offset and point both ways on the wrong side',()=>{
 const left=ferryPickupCue(3,lead(0,600),600).line
 assert.match(left,/^←/)
 assert.doesNotMatch(left,/→/)
 const right=ferryPickupCue(2,lead(0,400),400).line
 assert.match(right,/→$/)
 assert.doesNotMatch(right,/←/)
 // Target x stays left of zero, but the rider is already further left.
 const outside=ferryPickupCue(3,lead(-12,600),600).line
 assert.match(outside,/→$/)
 assert.doesNotMatch(outside,/←/)
 // Target x is positive, but the rider has crossed to its right.
 const inside=ferryPickupCue(2,lead(12,400),400).line
 assert.match(inside,/^←/)
 assert.doesNotMatch(inside,/→/)
})

test('lining up removes the arrow and names the pickup and metres',()=>{
 const straight=ferryPickupCue(2,lead(5.2,400),400)
 assert.equal(straight.line,'Pick up Jo  ·  26 m  ·  Lined up')
 const near=ferryPickupCue(2,lead(5.2+1.5,400),400)
 assert.doesNotMatch(near.line,/[←→]/)
 assert.match(near.line,/Lined up/)
 assert.ok(Math.abs(1.5)<=PICKUP_BAND)
 const edge=ferryPickupCue(2,lead(5.2+PICKUP_BAND+.2,400),400)
 assert.match(edge.line,/^←/)
 // A small momentum allowance settles the arrow as the chair drifts over the line.
 assert.match(ferryPickupCue(2,lead(5.2,400,14),400).line,/^←/)
 assert.match(ferryPickupCue(2,lead(5.2,400,-14),400).line,/→$/)
})

test('a pickup within 106 m stays over an optional pivot ramp tip',()=>{
 const near=run(380,1,{line:[{},{}]})
 assert.equal(ferryPickupCue(2,near.lead,380).line,'Pick up Jo  ·  46 m  →')
 assert.equal(ferryCue(near,2).line,'Pick up Jo  ·  46 m  →')
 assert.doesNotMatch(ferryCue(near,2).line,/Ramp/i)
 assert.equal(ferryCue(near,-1).line,'Ramp  ·  Drift in air to pivot')
 const far=run(300,-.5)
 assert.doesNotMatch(ferryCue(far,2)?.line??'',/Pick up/)
})

test('the final hire stays readable over the save-boost line and stops after the encounter',()=>{
 const finalHire=run(905,4.1)
 const cue=ferryCue(finalHire,4)
 assert.equal(cue.line,'Pick up Bee  ·  3 m  ·  Lined up')
 assert.doesNotMatch(cue.line,/Save boost/)
 assert.equal(ferryCue(run(910,4.1),4).line,'Save boost for the pier')
 assert.equal(ferryPickupCue(4,lead(4.1,910),910),null)
})

test('pickup text always carries a name, metres and the Barlow phone safe-area style',()=>{
 const targets=[0,1,2,3,4]
 for(const target of targets){
  const s=CREW[target][1]-40,x=CREW[target][0]+6
  const {line}=ferryPickupCue(target,lead(x,s),s)
  assert.ok(line.includes(PEOPLE[target+1]),line)
  assert.match(line,/\d+ m/)
  assert.match(line,/[←→]/)
 }
 const css=readFileSync(new URL('../src/listing.css',import.meta.url),'utf8')
 const phone=css.match(/@media\(max-aspect-ratio:1\/1\)\{\s*body\.ferryRun #mission\{([^}]*)\}/)
 assert.ok(phone,'ferry phone mission rule exists')
 assert.match(phone[1],/font-size:min\(4\.5vw,2\.4vh,calc\(\(100vw - 130px\)\/14\)\)/)
 assert.ok(Math.abs(.045*390-17.55)<.001)
 assert.match(phone[1],/max-width:calc\(100vw - 106px - 2\*var\(--edge\)\)/)
 assert.match(phone[1],/bottom:calc\(var\(--low\) \+ 90px\)/)
 assert.match(css,/body\.ferryRun #mission\{font:var\(--sport\)/)
 assert.match(css,/@media\(max-height:500px\) and \(orientation:landscape\)\{\s*body\.ferryRun #mission\{font-size:min\(2\.7vw,4\.4vh\)/)
})
