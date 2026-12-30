import {group,bake} from '../ride/kit.js'
import {unit,smooth,sin,cos} from '../rival/shape.js'
import {airframe} from './airframe.js'
import {founder} from './finance.js'
import {blades} from './blades.js'

export function createVenture() {
 const root=group(null,undefined,undefined,'Venture')
 const {duct,lamp,fork}=airframe(root)
 const pilot=founder(root)
 const rotate=blades(root,duct)
 bake(root)
 function update({time=0,speed=0,bank=0,hunt=0,catching=0}={}){
   const wind=unit(Math.abs(speed)*.043)
   const rise=smooth(hunt),bite=smooth(catching)
   rotate(time)
   pilot(time,bank,wind,rise,bite)
   fork.rotation.set(-.516-.244*rise+.076*cos(2.07*time),.21*sin(2.14*time)*(1-rise)-.166*bank,0,'YXZ')
 }
 update()
 return {root,lamp,update}
}
