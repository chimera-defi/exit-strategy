import {group,bake} from '../ride/kit.js'
import {makeChair} from '../ride/chair.js'
import {makeGullHead} from './head.js'
import {waistcoat,wing,webbedFoot} from './suit.js'
import {sin,cos,abs,min,max,unit,smooth,plume,joint,pearl,frost} from './shape.js'

export function createRival({seed=0}={}) {
  const root=group(null,undefined,undefined,'Marlowe')
  const chair=makeChair(root,{hero:true})
  const body=joint([0,.738,-.042],'Banker',root)
  const head=joint([0,.863,-.043],'Mask',body)
  const tie=waistcoat(body)
  const gestures=[makeGullHead(head),wing(body,-1),wing(body,1),
    webbedFoot(root,-1),webbedFoot(root,1)]
  const tail=joint([0,.745,.349],'Wake',root)
  for(let i=-2;i<3;i++){
    plume(tail,[i*.015,0,0],[i*.054,-.193-.021*abs(i),.569-.022*abs(i)],
      [0,-.077,0],[1,0,0],.059,.028,frost,pearl)
  }
  bake(root)
  const state={}
  const phase=((seed>>>0)%373)*.0151
  let lag=0
  function update({time=0,dt=0,speed=0,steer=0,boost=0,air=0,hit=0,look=0,victory=0,soggy=0}={}){
    dt=min(.25,max(0,dt))
    steer=min(1,max(-1,steer))
    air=unit(air)
    hit=unit(hit)
    boost=unit(boost)
    soggy=smooth(soggy)
    victory=smooth(victory)*(1-soggy)
    look=smooth(look)*(1-victory)*(1-soggy)
    lag=!dt||!time?steer:lag+(steer-lag)*(-Math.expm1(-17*dt))
    Object.assign(state,{time,dt,speed,steer,boost,air,hit,look,victory,soggy})
    chair.update(state)
    const t=time+phase, fast=unit(abs(speed)*.043)
    const bob=sin(t*4.52),bluster=sin(t*7.34)
    const shiver=sin(t*40)*soggy
    const lean=(.57*steer+.43*lag)*(1-.44*look)
    body.position.y=.743+.007*bob+.04*air-.044*hit-.019*boost-.049*soggy+.02*victory
    body.rotation.set(-.017-.119*boost+.057*air+.06*hit-.113*soggy,
      .43*look-.08*lean,-.134*lean+.09*look+.022*shiver,'ZXY')
    head.position.y=.837+.017*bob-.06*boost+.045*look-.038*hit
      +.032*victory*bluster-.063*soggy
    head.position.z=-.064-.047*fast-.013*boost
    head.rotation.set(.072+.04*bob+.065*fast-.29*hit+.18*air-.06*look+.12*victory-.224*soggy,
      2.273*look-.257*lean+.117*sin(t*2.35)+.052*shiver,
      -.004+.114*lean+.041*cos(3*t)+.104*victory+.154*soggy,'YXZ')
    tail.rotation.set(.08*bluster+.29*soggy-.19*boost-.3*air,.25*lag,.017*bluster)
    tie.rotation.set(.12*fast+.247*boost+.13*air,0,.27*lean+.081*bluster+.11*boost)
    for(const act of gestures)act(state)
  }
  update()
  return {root,update,nozzles:chair.nozzles}
}
