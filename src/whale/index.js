import * as T from 'three'
import {leap} from './motion.js'
import {fins} from './fins.js'
import {visage} from './face.js'
import {torso} from './torso.js'
import {surface} from './foam.js'
import {capAndSpout} from './toss.js'

export default function createWhale({night}){
 const root=new T.Group(),body=new T.Group()
 root.name='The last ferry'
 body.name='Captain Blue'
 const hide=torso(night),tail=fins(night),face=visage()
 const water=surface(night),ferry=capAndSpout(night)
 body.add(hide.root,tail.root,face.root)
 root.add(body,water.root,ferry.root)
 function update({u,time}){
  const p=leap(u)
  body.position.set(p.x,p.y,p.z)
  body.rotation.set(p.roll,p.yaw,p.pitch,'ZYX')
  const joint=hide.update(u,night.value)
  tail.update(u,time,joint)
  face.update(u,night.value)
  water.update(u,time,p)
  ferry.update(u,time,p)
 }
 update({u:0,time:0})
 return {root,update}
}
