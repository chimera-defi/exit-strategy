import test from 'node:test'
import assert from 'node:assert/strict'
import {cuePlan} from '../src/score.js'
import {intercom} from '../src/radio.js'
import {lines} from '../src/lines.js'
import {stuntRun} from '../src/stunt.js'
import {edit,soundtrack} from '../src/cuts.js'

test('the exported edit retains stereo, pitch and every effects bank',()=>{
 const {run}=stuntRun()
 const tape=soundtrack(edit(run))
 let stereo=0
 for(const {event:e} of tape){
  for(const n of cuePlan(e)){
   assert.equal(n.bank,'foley')
   assert.ok(Number.isFinite(n.rate))
   const pan=(e.worldX??e.x)-e.leadX
   if(n.pan)stereo++
   assert.equal(n.pan,Math.min(.64,Math.max(-.64,pan*.115))||0)
  }
  assert.deepEqual(cuePlan(e),cuePlan(e,999))
 }
 assert.ok(stereo>=1)
 const shore={kind:'meeting',x:20.994,count:2,id:9}
 assert.deepEqual(cuePlan(shore),cuePlan(shore,21.041))
 assert.equal(cuePlan(shore)[1].pan,0)
 const swing={id:783,kind:'smash',x:10,worldX:10.1,leadX:3}
 assert.equal(cuePlan(swing)[0].pan,.64)
 const banks=(kind,count=2)=>cuePlan({kind,count,id:3}).map(n=>n.bank)
 for(const k of ['takeoff','meeting','hands'])assert.deepEqual(banks(k),['shore','foley'])
 assert.deepEqual(banks('lock'),['chase'])
 assert.deepEqual(banks('irrelevant'),[])
})
function air(mode,cb){
 const doc=globalThis.document
 const all={}
 const get=id=>all[id]??={hidden:true,dataset:{},setAttribute(){}}
 globalThis.document={getElementById:get}
 try{
  const log=[]
  const a={suspended:true,elapsed:null,say(key){log.push(key);return true},mouth(){return .51},hush(){}}
  const radio=intercom(a,()=>mode,()=>{})
  radio.start('run')
  cb(radio,a,log,get('speech'),get)
 }finally{
  if(doc)globalThis.document=doc
  else delete globalThis.document
 }
}

test('suspended sound queues no stale takes and an interrupted line keeps its own clock',()=>{
 air('On',(r,a,log,node,get)=>{
  for(let n=0;n<100;n++)r.motion(.1)
  assert.deepEqual(log,[])
  assert.equal(node.hidden,true)
  a.suspended=false;a.elapsed=10
  assert.deepEqual(r.motion(.05),{actor:1,amount:.51})
  assert.deepEqual(log,['minute'])
  assert.equal(get('words').textContent,lines.minute[3])
  a.elapsed=10.4;r.motion(.4)
  a.suspended=true;a.elapsed=null
  for(let n=0;n<100;n++)r.motion(.1)
  assert.deepEqual(log,['minute'])
  a.suspended=false;a.elapsed=10.41;r.motion(.5)
  assert.deepEqual(log,['minute'])
  a.elapsed=10+lines.minute[1]+.05;r.motion(.02)
  assert.deepEqual(log,['minute','million'])
 })
})
test('silent captions remain available when a browser has blocked audio',()=>{
 air('Captions',(r,a,log,node,get)=>{
  r.motion(.04)
  assert.equal(node.hidden,false)
  assert.equal(get('speaker').textContent,'Dot')
  r.motion(lines.minute[1]+.09)
  assert.equal(get('speaker').textContent,'Pip')
  assert.deepEqual(log,[])
 })
})
