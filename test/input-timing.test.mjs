import test from 'node:test'
import assert from 'node:assert/strict'
import {controls} from '../src/input.js'
import {fresh,step} from '../src/sim.js'
import {stepDue,afterStep} from '../src/cadence.js'

// Exercise the real controls without a renderer or a wall clock.
class Surface extends EventTarget {
 classList={add(){},remove(){},contains(){return false}}
 style={}
 dataset={state:'race'}
 set innerHTML(_){this.children=[null,new Surface(),new Surface()]}
 append(){}
 querySelector(){return new Surface()}
 setPointerCapture(){}
 hasPointerCapture(){return false}
 hasAttribute(){return true}
 removeAttribute(){}
 send(type,ms,data={}){
  const e=Object.assign(new Event(type),data)
  Object.defineProperty(e,'timeStamp',{value:ms})
  this.dispatchEvent(e)
 }
}
const win=new Surface(),body=new Surface(),elements=new Map()
const element=id=>{
 if(!elements.has(id))elements.set(id,new Surface())
 return elements.get(id)
}
globalThis.addEventListener=win.addEventListener.bind(win)
globalThis.HTMLButtonElement=class {}
globalThis.document=Object.assign(new Surface(),{
 body,getElementById:element,createElement:()=>new Surface(),
 querySelector:()=>null,querySelectorAll:()=>[],hasFocus:()=>false
})
const input=controls(()=>{})
const key=(type,ms,code='KeyS')=>win.send(type,ms,{code})
const finger=(type,ms,id='brake',pointerId=1)=>element(id).send(type,ms,{pointerId})
const tick=ms=>input.raceTick(input.sample(),ms)

test('the same short Drift tap scores the same pivot across display rates',()=>{
 for(const keyboard of [true,false]){
  for(const hz of [15,20,24,30,60,120,144]){
   input.clear()
   const g=fresh(382,false,'new')
   const events=[[412,'down'],[442,'up']]
   let last=0,pending=0
   for(let n=1;n<=2*hz;n++){
    const now=n*1000/hz
    while(events.length&&events[0][0]<=now){
     const [ms,edge]=events.shift()
     if(keyboard)key('key'+edge,ms)
     else finger('pointer'+edge,ms)
    }
    const frame=input.sample()
    pending+=(now-last)/1000
    last=now
    while(stepDue(pending)){
     pending=afterStep(pending)
     step(g,input.raceTick(frame,now-pending*1000))
    }
   }
   const brakes=g.record.flatMap((code,i)=>code&256?[i+1]:[])
   assert.deepEqual(brakes,[50,51,52,53])
   assert.equal(g.pivots,1)
   assert.equal(g.score,3700)
  }
 }
})

test('a tap shorter than a tick registers once, even after an empty frame',()=>{
 input.clear()
 finger('pointerdown',11,'gas')
 finger('pointerup',13,'gas')
 finger('lostpointercapture',13,'gas')
 assert.equal(input.sample().boost,false)
 assert.equal(tick(8).boost,false)
 assert.equal(tick(16).boost,true)
 assert.equal(tick(25).boost,false)
})

test('overlapping inputs keep distinct release times',()=>{
 input.clear()
 finger('pointerdown',10)
 key('keydown',12,'Space')
 finger('pointerdown',15,'brake',2)
 finger('pointerup',16)
 assert.equal(tick(11).boost,false)
 assert.equal(tick(14).brake,true)
 assert.equal(tick(23).brake,true)
 finger('pointercancel',24,'brake',2)
 assert.equal(tick(26).brake,false)
 assert.equal(tick(26).boost,true)
 key('keyup',27,'Space')
 assert.equal(tick(35).boost,false)
})

test('cancel, unexpected capture loss, blur and reset leave no pending press',()=>{
 for(const event of ['pointercancel','lostpointercapture','blur','reset']){
  input.clear()
  finger('pointerdown',10)
  if(event==='blur')win.send('blur',12)
  else if(event==='reset')input.clear()
  else finger(event,12)
  finger('lostpointercapture',12)
  assert.equal(tick(16).brake,false)
 }
 for(const clear of [()=>input.clear(),()=>win.send('blur',14)]){
  key('keydown',10)
  key('keyup',12)
  clear()
  assert.equal(tick(16).brake,false)
 }
})

test('tick boundaries include a press and exclude the release despite roundoff',()=>{
 input.clear()
 key('keydown',400)
 key('keyup',450)
 assert.equal(tick(400-1e-10).brake,true)
 assert.equal(tick(450-1e-10).brake,false)
 assert.equal(tick(458).brake,false)
})

test('invitation boost still releases on cancellation and before the countdown ends',()=>{
 input.clear()
 input.ignite({pointerId:17,timeStamp:1})
 finger('pointerdown',100)
 assert.equal(tick(96).boost,true)
 body.send('pointercancel',101,{pointerId:17})
 assert.equal(tick(104).boost,false)
 input.clear()
 input.ignite('Space')
 key('keyup',12,'Space')
 assert.equal(tick(1290).boost,false)
})

test('a gamepad still boosts while a keyboard Drift tap is queued',()=>{
 input.clear()
 const pad={index:0,connected:true,buttons:[{pressed:true}],axes:[]}
 Object.defineProperty(navigator,'getGamepads',{value:()=>[pad],configurable:true})
 try{
  input.poll(1310,{})
  key('keydown',1320)
  assert.equal(tick(1317).boost,true)
  pad.buttons[0].pressed=false
  input.poll(1322,{})
  const now=tick(1325)
  assert.equal(now.boost,false)
  assert.equal(now.brake,true)
 }finally{
  delete navigator.getGamepads
  input.clear()
 }
})
