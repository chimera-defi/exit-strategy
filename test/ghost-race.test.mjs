import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,step} from '../src/sim.js'
import {pack,invite,challenge} from '../src/reel.js'
import {simulate} from '../analysis/whip.mjs'
import {lastRide} from '../src/stunt.js'
import {ghostEntry} from '../src/ghostRace.js'
import {CREW,END,ferryX} from '../src/course.js'

function drive(course){
 const g=fresh(382,false,course)
 while(g.phase==='run'){
  const {x,s}=g.lead,p=CREW.find(([,d])=>d>s-.3)
  step(g,{steer:((p?p[0]:ferryX(g.time+Math.max(0,END+31-s)/26))-x)*.18,boost:s>1000})
 }
 return g
}

test('explicit race routes ferry ghosts, takeover codes and Demo Day previews',()=>{
 for(const [code,route,course] of [
  ['ES1-vP5HKw','F','old'],
  [pack(drive('new').record,'new'),'F','new']
 ]){
  const guest=challenge(code)
  assert.ok(guest,code)
  assert.equal(guest.run.course,course)
  assert.deepEqual(ghostEntry(guest),{kind:'race'})
 }
 const jump=challenge('ES2-30n-vP5HKw')
 assert.equal(jump.join>0,true)
 assert.deepEqual(ghostEntry(jump),{kind:'jump'})
 const save=challenge(lastRide())
 assert.deepEqual(ghostEntry(save).kind,'save')
 assert.equal(ghostEntry(save).at.tick,save.join)
 const demo=simulate({seed:1,hz:10,reactionMs:120}).record
 const full=ghostEntry(challenge(pack(demo,'demo')))
 assert.deepEqual([full.kind,full.frame.tick,full.whole.tick],[
  'preview',0,challenge(pack(demo,'demo')).run.tick
 ])
 const at=375,takeover=ghostEntry(challenge(invite(demo,at,'demo')))
 assert.deepEqual([takeover.kind,takeover.frame.tick,takeover.whole.tick],['preview',at,full.whole.tick])
})

class El{
 constructor(tag='div'){
  this.tagName=tag;this.value='';this.textContent='';this.hidden=false;this.readOnly=false;this.open=false
  this.children=[];this.form=null
 }
 appendChild(n){this.children.push(n);n.parentElement=this;return n}
 querySelector(sel){return sel==='form'?this.form:null}
 showModal(){this.open=true}
 close(){this.open=false}
 focus(){}
 select(){}
}
function withCodeDialog(run){
 const ids=new Map()
 const get=id=>{if(!ids.has(id))ids.set(id,new El());return ids.get(id)}
 const dialog=get('raceDialog'),form=new El('form')
 dialog.form=form
 const prev=globalThis.document
 globalThis.document={getElementById:get}
 return import('../src/ui.js').then(({codeDialog})=>{
  const calls=[]
  codeDialog((...args)=>calls.push(args))
  return run({get,form,calls})
 }).finally(()=>{
  if(prev===undefined)delete globalThis.document;else globalThis.document=prev
 })
}

test('successful reader Race marks the action explicit while invalid, cancel and links keep their behavior',()=>withCodeDialog(({get,form,calls})=>{
 let prevented=0
 const submit=value=>form.onsubmit({submitter:{value},preventDefault(){prevented++}})
 for(const input of ['ES1-vP5HKw','https://example.test/play#ES1-vP5HKw']){
  get('code').value=input
  submit('go')
  const [[guest,explicit]]=calls.slice(-1)
  assert.equal(guest.code,'ES1-vP5HKw')
  assert.equal(explicit,true)
  assert.equal(prevented,0)
 }
 const before=calls.length
 get('code').value='not a race'
 submit('go')
 assert.equal(calls.length,before)
 assert.equal(prevented,1)
 assert.match(get('feedback').textContent,/Couldn’t open that run/)
 submit('cancel')
 assert.equal(calls.length,before)
 assert.equal(prevented,1)
}))
