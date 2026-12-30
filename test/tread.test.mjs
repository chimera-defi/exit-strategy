import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3} from 'three'
import {fresh,step,decode} from '../src/sim.js'
import {depth,stride,tread} from '../src/tread.js'
import {streaks} from '../src/streaks.js'
import {stuntRun} from '../src/stunt.js'
import {createRider} from '../src/ride/index.js'

for(const turn of [0,.001,-Math.PI,4.71])test('the trails meet the extinguisher outlets at '+turn+' radians',()=>{
 const scene=new Scene(),paint=streaks(scene)
 const g=fresh()
 const kit=createRider({index:0,seed:g.seed})
 Object.assign(g.lead,{air:.6,y:14,lean:-.22,pitch:-.27,yaw:.33})
 g.boost=1
 for(let n=1;n<4;n++){
  g.tick=n*stride;g.time=n/30;g.lead.s+=.6
  tread(g,turn)
 }
 paint(g,0,false)
 const trail=scene.getObjectByName('Afterburn')
 assert.equal(scene.getObjectByName('Caster marks').visible,false)
 assert.equal(trail.visible,true)
 assert.equal(trail.geometry.drawRange.count,24)
 const {x,y,s,pitch,yaw,lean}=g.lead
 const roll=Math.sin(Math.abs(turn)/2)
 kit.root.position.set(x,y+.018+roll*.13,-s)
 kit.root.rotation.set(pitch-roll*.18,yaw+turn,-lean+roll*.33*Math.sign(turn),'YXZ')
 const pos=trail.geometry.attributes.position
 for(const [i,n] of kit.nozzles.entries()){
  const a=new Vector3().fromBufferAttribute(pos,i*4)
  const b=new Vector3().fromBufferAttribute(pos,i*4+1)
  const behind=n.getWorldPosition(new Vector3()).addScaledVector(n.getWorldDirection(new Vector3()),.096)
  assert.ok(a.lerp(b,.5).distanceTo(behind)<.002)
 }
 paint(g,0,true)
 assert.equal(trail.visible,false)
})

test('drift and jet histories wrap at constant memory and clear on a new run',()=>{
 const scene=new Scene(),paint=streaks(scene),g=fresh()
 const {record}=stuntRun()
 let marks=0,jets=0
 const tires=scene.getObjectByName('Caster marks'),fire=scene.getObjectByName('Afterburn')
 for(const code of record){
  step(g,decode(code))
  if(g.tick%stride)continue
  paint(g,0,false)
  if(tires.visible)marks++
  if(fire.visible)jets++
  for(const {visible,geometry} of [tires,fire]){
   if(!visible)continue
   const {count}=geometry.drawRange
   assert.ok(count>0&&count<=geometry.index.count)
   for(const a of Object.values(geometry.attributes))assert.equal(a.updateRanges[0].count,count*2)
  }
  if(g.lead.air)assert.equal(g.trail[(g.tick/stride-1)%depth].skid,0)
 }
 assert.ok(marks>0&&jets>0)
 assert.equal(g.trail.length,depth)
 assert.equal(g.trail.filter(t=>g.tick-t.tick>=stride*depth).length,0)
 paint(fresh(),0,false)
 assert.equal(tires.visible,false)
 assert.equal(fire.visible,false)
})
