import {strict as assert} from 'node:assert'
import {PerspectiveCamera,Vector3} from 'three'
import {fresh} from '../src/sim.js'
import {startCruise,cruiseStep,cruiseCamera} from '../src/cruise/index.js'

const game=startCruise(fresh(7,true)),p=game.lead
const view=new PerspectiveCamera(55,16/9,.06,300)
const mark=()=>[p.x,p.s,p.v,p.yaw].map(x=>+x.toFixed(2))
const tick=i=>cruiseStep(game,i)
function stop(){
  for(let i=0;i<165;i++)tick({brake:true})
  assert.equal(p.v,0)
}
function aim(angle){
  const before=mark()
  for(let i=0;i<290;i++)tick({brake:true,steer:(p.yaw-angle)*2.6})
  assert.ok(Math.abs(angle-p.yaw)<.025)
  assert.deepEqual(mark().slice(0,2),before.slice(0,2))
}
function frame(){
  cruiseCamera(view,game,0,{})
  const q=new Vector3(p.x,p.y+1,-p.s).project(view)
  assert.ok(Math.abs(q.x)<.001&&q.y>-.6&&q.y<.3&&Math.abs(q.z)<1)
  return mark()
}
assert.equal(p.s,26)
const path=[frame()]
// Take the second cross street and come home via the first. All turns
// and stops are performed by the public controls.
const goals=[[0,0,128],[-Math.PI/2,42,128],[-Math.PI,42,64],[-Math.PI*1.5,0,64]]
for(const [yaw,x,s] of goals) {
  stop()
  aim(yaw)
  const distance=()=>Math.hypot(x-p.x,s-p.s)
  for(let i=0;i<1750&&distance()>5.7;i++)tick({gas:1})
  stop()
  path.push(frame())
  assert.ok(distance()<3,JSON.stringify(path))
}
for(let i=0;i<120;i++)tick({gas:-1})
assert.ok(p.v<0&&p.x>3)
console.log('Loop and reverse',JSON.stringify([...path,frame()]))
