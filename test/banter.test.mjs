import test from 'node:test'
import assert from 'node:assert/strict'
import {banter,articulation} from '../src/banter.js'
import {lines} from '../src/lines.js'
import {stuntRun} from '../src/stunt.js'
import {fresh,decode,step} from '../src/sim.js'

test('every take has space at both cuts and a caption from one of the pilots',()=>{
 let until=-1
 for(const [offset,duration,actor,text] of Object.values(lines)){
  assert.ok(offset>until&&duration>.9&&duration<2.6)
  assert.ok(['Pip','Dot'].includes(actor))
  assert.ok(text.length<41)
  until=offset+duration
 }
 assert.equal(Object.keys(lines).length,48)
 assert.ok(until<86.47)
})
test('voice energy matches silence and soft or loud vowels',()=>{
 const pcm=new Float32Array(96000)
 for(let i=0;i<pcm.length;i++)pcm[i]=Math.sin(i/50)*(i<24000?0:i<48000?.12:.35)
 assert.equal(articulation(pcm,48000,.4),0)
 const soft=articulation(pcm,48000,.7)
 assert.ok(soft>.4&&soft<.78)
 assert.equal(articulation(pcm,48000,1.3),1)
 assert.equal(articulation(pcm,48000,2.1),0)
})
test('a full run has space between exchanges, no repeated lines and no impact on the outcome',()=>{
 const src=stuntRun(),g=fresh(),air=banter(),cues=[]
 let heard=0
 air.start('run')
 function advance(){
  air.tick(1/120,id=>{
   cues.push({t:g.time,id})
  })
  while(heard<g.events.length)air.react(g.events[heard++],g)
 }
 for(const i of src.record){step(g,decode(i));advance()}
 for(let i=0;i<840;i++){g.time+=1/120;advance()}
 assert.deepEqual(g.record,src.record)
 assert.deepEqual(g.events,src.run.events)
 const ids=cues.map(x=>x.id)
 assert.deepEqual(ids.slice(0,2),['minute','million'])
 assert.deepEqual(ids.slice(-2),['deal','acquired'])
 assert.ok(ids.length>4&&ids.length<14)
 assert.equal(new Set(ids).size,cues.length)
 for(let i=1;i<cues.length;i++){
  const prev=cues[i-1]
  assert.ok(cues[i].t-prev.t>=lines[prev.id][1],prev.id+' overlaps '+cues[i].id)
 }
})
test('lines wait for a decoder and a restart changes the opening exchange',()=>{
 const air=banter(),names=[]
 air.start('run')
 for(let i=0;i<80;i++)assert.equal(air.tick(.02,()=>false),null)
 for(let i=0;i<140;i++)air.tick(.02,name=>names.push(name))
 assert.deepEqual(names,['minute','million'])
 air.stop()
 air.start('run')
 assert.equal(air.tick(.5,()=>assert.fail()),null)
 air.start('rescue')
 assert.equal(air.tick(.01,()=>true).key,'boost')
 air.react({kind:'finish',reason:'swim'},{})
 const x=[]
 for(let i=0;i<400;i++)air.tick(.01,name=>x.push(name))
 assert.deepEqual(x,['liquid'])
})
test('a game-switch or a cut clears the queue, and event stacks keep a single voice',()=>{
 const air=banter(),actor={lead:{s:100},line:[],free:true}
 air.start('drive')
 const cues=[]
 const hear=()=>air.tick(.016,name=>cues.push(name))
 for(const kind of ['crunch','steal','pivot','whale'])air.react({kind},actor)
 for(let i=0;i<600;i++)hear()
 assert.deepEqual(cues,['whale'])
 air.react({kind:'deal'},actor)
 for(let i=0;i<80;i++)hear()
 air.stop()
 for(let i=0;i<400;i++)hear()
 assert.deepEqual(cues,['whale','natural'])
})
