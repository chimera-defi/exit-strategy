import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,step} from '../src/sim.js'
import {SEA} from '../src/course.js'
import {DOCKS,board,distance,gates,nearest,select,mooring,disembark,express,onPier} from '../src/tide.js'

test('all pairs of harbors can be sailed, including returning to the same port',()=>{
 for(const a of [null,...DOCKS])for(const b of DOCKS){
  const g=fresh(382,true)
  board(g,DOCKS,a?.id)
  const target=b.id==='fair'?'fair/spring':b.id
  assert.ok(select(g,target))
  for(let i=0;i<1800&&!g.bay.arrived;i++){
   step(g,{})
   assert.ok(g.lead.y>SEA&&g.lead.y<SEA+.9)
  }
  assert.deepEqual(g.bay.arrived,{door:b.id,id:target},a?.id+' to '+b.id)
  assert.ok(distance(g.lead,b)<5.5)
  assert.equal(g.events.length,0)
 }
})
test('manual throttle reaches the lake and a turn releases the pilot',()=>{
 const g=fresh(382,true)
 board(g,DOCKS)
 assert.equal(nearest(g).id,'jin')
 for(let i=0;i<680&&!g.bay.arrived;i++)step(g,{gas:1})
 assert.equal(g.bay.arrived.id,'jin')
 board(g,DOCKS,'jin')
 select(g,'undertow')
 for(let i=0;i<150;i++)step(g,{})
 step(g,{gas:.8,steer:.6})
 assert.ok(!g.bay.route&&!g.bay.arrived)
})
test('a short route register can sail between the available ports',()=>{
 const g=fresh(382,true)
 board(g,gates([{id:'jin'},{id:'hands'}]))
 assert.deepEqual(g.bay.gates.map(k=>k.id),['sf','hands','jin'])
 assert.equal(select(g,'fetch'),false)
 assert.equal(select(g,'fair/ink'),false)
 assert.equal(select(g,'hands'),true)
})
test('a street left for the bay resumes in place with traffic, points, fuel and rings',()=>{
 const g=fresh(382,true)
 for(let i=0;i<675;i++)step(g,{gas:1})
 g.rings=75
 const seat=JSON.parse(JSON.stringify(mooring(g)))
 const home=fresh(382,true)
 disembark(home,seat)
 assert.deepEqual(mooring(home),seat)
 assert.deepEqual(home.taken,g.taken)
 assert.equal(home.lead.v,0)
 step(home,{gas:1})
 assert.ok(Number.isFinite(home.lead.y))
})

test('the chart counts side trips under the right port',()=>{
 const ids=['hands','fetch','breach','jin','homebound','fair','fair/paint','fair/music','undertow','coast','soundings']
 const all=gates(ids.map(id=>({id})))
 assert.deepEqual(Object.fromEntries(all.map(d=>[d.id,d.stops])),{
  hands:1,sf:1,fetch:2,jin:2,fair:3,undertow:3
 })
 for(const id of ids){
  const g=fresh(382,true)
  board(g,all)
  assert.ok(select(g,id))
  for(let n=0;n<2000&&!g.bay.arrived;n++)step(g,{})
  assert.equal(g.bay.arrived.id,id)
 }
})

test('drive through the city and over the ferry into the lake crossing',()=>{
 for(const boost of [false,true]){
  const city=fresh(382,true)
  const controls={gas:1,boost,steer:0}
  for(let n=0;n<10000&&!onPier(city);n++)step(city,controls)
  assert.ok(onPier(city))
  const g=fresh(382,true)
  express(g,DOCKS,city)
  assert.equal(g.lead.s,city.lead.s)
  assert.equal(g.time,city.time)
  let high=0,last=0,from=g.lead.s
  for(let n=0;n<800&&g.bay.launch;n++){
   step(g,controls)
   const {y,s}=g.lead
   assert.ok(s>from&&s-from<.33)
   from=s
   high=Math.max(high,y-SEA)
   if(s>1121&&s<1152)assert.ok(y>SEA+13)
   assert.ok(g.bay.deploy>=last&&g.bay.deploy<=1)
   last=g.bay.deploy
  }
  assert.equal(g.bay.launch,null)
  assert.ok(high>20)
  assert.ok(g.lead.y<SEA+.5&&g.lead.y>SEA)
  assert.equal(g.bay.deploy,1)
  assert.deepEqual(g.events.map(e=>e.kind),['takeoff','splash'])
  assert.equal(onPier(g),false)
  for(let n=0;n<850&&!g.bay.arrived;n++)step(g,controls)
  assert.equal(g.bay.arrived?.id,'jin')
 }
})

test('a set of side trips with no main entries opens the right arches',()=>{
 const ids=['homebound','fair/paint','coast','soundings','breach']
 const docks=gates(ids.map(id=>({id})))
 assert.deepEqual(docks.map(x=>x.id),['sf','undertow','jin','fair','fetch'])
 const g=fresh(382,true)
 for(const id of ids){
  board(g,docks)
  assert.ok(select(g,id))
  for(let i=0;i<2000&&!g.bay.arrived;i++)step(g,{})
  assert.equal(g.bay.arrived?.id,id)
 }
 board(g,docks)
 for(let i=0;i<2000&&!g.bay.arrived;i++)step(g,{gas:1})
 assert.deepEqual(g.bay.arrived,{id:'homebound',door:'jin'})
})

test('choosing 3D at the Fair preserves the show as the boat crosses',()=>{
 const g=fresh(382,true)
 for(const id of ['fair/paint','fair/redline','hands']){
  board(g,DOCKS)
  select(g,id,true)
  for(let i=0;!g.bay.arrived&&i<1500;i++)step(g,{})
  assert.equal(g.bay.arrived.id,id)
  assert.equal(!!g.bay.arrived.in3d,id.startsWith('fair/'))
 }
 board(g,DOCKS)
 select(g,'fair/lowwater',true)
 step(g,{steer:1})
 select(g,'fair/redline')
 for(let i=0;!g.bay.arrived&&i<1500;i++)step(g,{})
 assert.deepEqual(g.bay.arrived,{door:'fair',id:'fair/redline'})
})
