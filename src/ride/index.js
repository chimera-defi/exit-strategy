import {bake,group} from './kit.js'
import {distanceControl} from './distance.js'
import {makeChair} from './chair.js'
import {makeFace} from './face.js'
import {makeExtras} from './brands.js'
import {makeJacket,makeLimbs} from './jacket.js'
import {makeTail} from './tail.js'

const uniforms=[
  [0xff4b0d,0xffbc2b,0x293853,0x787272,0xffedcc,0x241d29],
  [0x00b7bf,0xffc644,0x194263,0x91a3b2,0xecfff5,0x18223d],
  [0xa062fa,0xffdbac,0x462061,0xa9735c,0xffebdc,0x341e2b],
  [0xfbbb15,0xffefb8,0x452a39,0x55535a,0xfff6df,0x1b1821],
  [0xd81c49,0x37fbcc,0x601835,0x9e8776,0xffecd4,0x281517],
  [0x266bfe,0xd4ff26,0x152949,0x586579,0xe2e6df,0x161324]
]
const {sin,cos,abs,min,max}=Math
const unit=v=>max(0,min(1,v))
function lookBack(t) {
  // Quick middle of the turn, readable hold as the muzzle clears the ear.
  return t*t*(3-2*t)
}

export function createRider({index=0,seed=0,lod=false}={}) {
  if(!Number.isInteger(index)||!uniforms[index]) throw RangeError('rider index 0..5')
  const [vest,edge,secondary,fur,cream,ink]=uniforms[index]
  const phase=index*2.398+((seed>>>0)%199)*.0123
  const hero=index===0
  const spec={index,seed,phase,hero,heavy:hero,vest,edge,secondary,fur,cream,ink,accent:edge}
  const root=group(null,undefined,undefined,hero?'Founder':'Cofounder '+index)
  const frame=makeChair(root,spec)
  const chest=group(root,[0,.76,-.029],undefined,'Puffer')
  const head=group(chest,[0,.763,-.059],undefined,'Mask')
  chest.userData.joint=head.userData.joint=true
  const posture=[0,.049,-.088,.032,.098,-.06][index]
  const tilt=[0,.082,-.115,.137,-.094,.126][index]
  const yaw=[0,-.045,.056,.003,-.047,.062][index]
  const tie=makeJacket(chest,spec)
  const limbs=makeLimbs(root,chest,spec)
  const face=makeFace(head,spec)
  const tail=makeTail(root,spec)
  const extras=makeExtras({head,chest,chair:root,tie},spec)
  const ranges=lod && !hero ? [] : null
  bake(root,ranges)
  tail.bind()

  const pose={}
  let previous, lid=0, rising=0, inertia=0
  function update({time=0,dt=0,speed=0,steer=0,boost=0,air=0,look=0,hit=0,victory=0,soggy=0,speak=0}={}) {
    dt=max(0,min(dt,.25))
    steer=max(-1,min(1,steer))
    air=unit(air);boost=unit(boost);hit=unit(hit)
    speak=unit(speak)
    soggy=lookBack(unit(soggy))
    victory=lookBack(unit(victory))*(1-soggy)
    look=unit(look)*(1-victory)*(1-soggy)
    const turn=lookBack(look)
    const clock=time+phase, fast=unit(abs(speed)*.043)
    const bob=sin(clock*3.58),shake=sin(time*28+phase)*fast
    // The game sends a smoothed steer and already banks the chair. Let the
    // shoulders follow a fraction later. A pose set with dt zero is immediate.
    const seek=dt===0||time===0
    inertia=seek ? steer : inertia+(steer-inertia)*(-Math.expm1(-dt*17))
    if(previous!==undefined && previous<.18 && look>=.18 && look<.83 && dt>0) lid=1
    rising=seek ? 0 : (rising+(turn-(previous===undefined?turn:lookBack(previous)))*.32)*Math.exp(-dt*8)
    previous=look
    const lean=(.56*steer+.44*inertia)*(hero?1:.41)*(1-.55*turn)
    const fold=hero?.649:.105
    const salute=max(victory,lookBack(unit((look-.22)/.683)))
    const bounce=sin(clock*6.8), shiver=sin(clock*41)*(.55+.45*cos(time*4))
    const cheer=victory*(hero?1:.56)
    const soaked=soggy*(hero?1:.64)
    chest.position.x=.024*lean-.013*turn
    chest.position.y=.766+.007*bob+.004*shake+.033*air-.048*hit-.032*boost+.015*turn+posture*.15
      +cheer*(.04+bounce*.015)+soaked*(-.064+.006*shiver)
    chest.rotation.set(-.026-.06*fast-.144*boost+.1*air+.143*hit+.42*posture+.041*turn+.065*cheer-.107*soaked,
      fold*turn-.08*lean-.24*rising,
      -.236*lean+.13*turn+.021*sin(clock*2.38)+.24*tilt
      +cheer*(.051+.024*bounce)-soaked*(.061+.022*shiver),'ZXY')
    head.position.y=.77+.007*bob+.003*shake+.049*turn-.024*rising+posture*.23+.015*cheer-.026*soaked
    head.position.z=-.056-.015*fast-.024*turn
    head.rotation.set(.022+.026*bob+.018*shake+.071*fast+.093*boost+.25*air-.24*hit
      -turn*(.069+.312*boost)+posture+cheer*(.013+.033*bounce)-soaked*(.13+.036*bob),
      (2.893-fold)*turn-.296*lean*(1-turn)+.057*cos(clock*2)+rising+yaw+.034*soaked*shiver,
      .164*lean-.026*turn+.025*sin(clock*3)-.19*hit+tilt-.134*cheer+.096*soaked,'YXZ')
    const flutter=sin(clock*8.34)*fast
    tie.rotation.set(.065+.224*fast+.296*boost+.041*flutter+.31*air+.082*victory+.096*soggy,.09*flutter,
      .212*lean+.03*bob+.148*flutter+.275*boost+1.15*tilt+.104*cheer+.019*soaked*shiver)
    lid=seek ? 0 : lid*Math.exp(-dt*14)
    const cue=(clock+23.31)%4.91
    const blink=turn>.81||victory>.81 ? 0 : max(lid,unit(1-abs(cue-2.37)*11.5))
    Object.assign(pose,{time,dt,speed,steer,boost,air,hit,look,blink,salute,inertia,victory,soggy,speak})
    frame.update(pose)
    face.update(pose)
    extras.update(pose)
    limbs(pose)
    tail.update(pose)
  }
  update()
  return {root,update,nozzles:frame.nozzles,...distanceControl(ranges)}
}
