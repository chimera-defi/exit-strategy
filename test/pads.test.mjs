import test from 'node:test'
import assert from 'node:assert/strict'
import {axes,gamepads} from '../src/pads.js'
import {padMenu} from '../src/padMenu.js'
import {takeover,duelStep} from '../src/takeover.js'
import {fresh,step} from '../src/sim.js'
import {DOCKS,board} from '../src/tide.js'
import {begin} from '../src/allHands.js'
const pad=(index=0,axes=[0,0,0,0],buttons=[])=>({index,axes,connected:true,
 buttons:Array.from({length:16},(_,i)=>({pressed:buttons.includes(i),value:+buttons.includes(i)}))})

test('steering passes through center with no jump, and both triggers drive',()=>{
 const idle=axes(null)
 assert.deepEqual(axes(pad(2,[.13,-.14,.11,.08])),idle)
 const a=axes(pad(7,[-.1501,-.575,.15,.25],[7]))
 assert.ok(a.steer<0&&a.steer>-.001)
 assert.ok(Math.abs(a.gas-.5)<.0001)
 assert.equal(a.boost,true);assert.equal(a.orbitX,0)
 const b=axes(pad(4,[.37,.04,0,0],[6,14,12]))
 assert.equal(b.gas,1);assert.equal(b.steer,-1);assert.equal(b.brake,true)
})
test('disconnecting the left controller does not move the rival into their seat',()=>{
 const input=gamepads()
 const left=pad(2,[1,0],[7]),right=pad(4,[-1,0],[1])
 assert.equal(input.poll([null,null,left,null,right],false,0).count,2)
 const m=takeover(true)
 for(let i=0;i<180;i++)duelStep(m,...input.pads)
 assert.ok(m.seats[0].lead.v>m.seats[1].lead.v)
 assert.ok(m.seats[0].lead.x>m.seats[1].lead.x)
 input.poll([null,null,null,null,right],true,1700)
 assert.deepEqual(input.pads[0],axes(null))
 assert.deepEqual(input.pads[1],axes(right))
 input.poll([pad(0),null,null,null,right],true,1750)
 assert.equal(input.pads[1].brake,true)
 input.poll([null,null,null,null,right],false,1800)
 assert.equal(input.pads[0].brake,true)
 input.poll([],true,2000)
 assert.deepEqual(input.pads,[axes(null),axes(null)])
})
test('a held button generates one action, menu directions repeat, and a new connection starts fresh',()=>{
 const input=gamepads(),p=pad(1,[],[9])
 const tap=t=>input.poll([null,p],false,t).edges.map(e=>e.button)
 assert.deepEqual(tap(0),['pause'])
 assert.deepEqual(tap(15),[])
 assert.deepEqual(tap(1800),[])
 p.buttons[9].pressed=false;p.buttons[9].value=0
 p.axes=[0,.7]
 assert.deepEqual(tap(1900),['Down'])
 assert.deepEqual(tap(2100),[])
 assert.deepEqual(tap(2300),['Down'])
 p.connected=false
 assert.deepEqual(tap(2500),[])
 p.connected=true
 assert.deepEqual(tap(2600),['Down'])
})
test('a thumbstick can choose all six All Hands desks and launch their boats',()=>{
 for(let i=0;i<6;i++){
  const g=fresh(382,true)
  board(g,DOCKS)
  const m=begin(g)
  const a=i*Math.PI/3
  step(g,axes(pad(0,[Math.sin(a),-Math.cos(a)])))
  assert.equal(m.target,i)
  assert.equal(m.stage,'go')
 }
})
test('the impact motor follows its chair and unsupported actuators are optional',()=>{
 const m=gamepads(),calls=[]
 const left=pad(2),right=pad(3)
 left.vibrationActuator={playEffect(){throw Error('disabled')}}
 right.vibrationActuator={playEffect(name,options){calls.push([name,options])}}
 m.poll([left,right],true,0)
 m.bump('smash')
 m.bump('smash',1)
 m.bump('boost',1)
 assert.equal(calls.length,1)
 assert.equal(calls[0][0],'dual-rumble')
 assert.ok(calls[0][1].strongMagnitude>calls[0][1].weakMagnitude)
})

test('invitation ignition follows the held button until release or disconnect',()=>{
 for(const button of [9,0,7]){
  const p=gamepads()
  p.poll([pad(3),pad(5,[],[button])],false,0)
  const held=p.ignition()
  assert.equal(held(),true)
  p.poll([pad(5,[],[button])],false,55)
  assert.equal(held(),true)
  p.poll([pad(5,[],[1])],false,70)
  assert.equal(held(),false)
  assert.equal(p.ignition(),null)
  p.poll([pad(5,[],[button])],false,100)
  const again=p.ignition()
  p.poll([],false,130)
  assert.equal(again(),false)
 }
})

test('the Going Public controller hint names the roll as well as the drift',()=>{
 const original=globalThis.document,listen=globalThis.addEventListener
 const attrs=new Set(),padHow={textContent:''}
 globalThis.addEventListener=()=>{}
 globalThis.document={
  body:{dataset:{state:'race'},hasAttribute:k=>attrs.has(k),setAttribute:k=>attrs.add(k),removeAttribute:k=>attrs.delete(k)},
  querySelector:()=>null,hasFocus:()=>true,getElementById:id=>id==='padHow'?padHow:null
 }
 try{
  padMenu(()=>{})({count:1,edges:[{button:'Left'}]},{ipo:{}})
  assert.match(padHow.textContent,/drift, carve or roll/i)
 }finally{
  globalThis.document=original
  globalThis.addEventListener=listen
 }
})
