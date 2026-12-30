import {ease,clamp} from './course.js'

// Pip looks over one shoulder, tests the extinguishers and turns the
// rest of the way round on the recoil. Everything follows the chair rig.
export function swivel(seconds,still=false){
 if(still)return {yaw:-2.86,steer:0,look:0,boost:0}
 const t=seconds%8.35
 const pulse=(from,span)=>ease(clamp((t-from)/span))
 const shoulder=pulse(1.47,1.08)
 const fire=pulse(3.43,.68),settle=Math.max(0,t-4.11)
 const offset=2.19*shoulder+(Math.PI*2-2.19)*fire+.29*Math.sin(settle*12.2)*Math.exp(-settle*3.84)
 const yaw=-2.86+.075*Math.sin(seconds*.79)-offset
 const look=.819*(pulse(1.58,.99)-pulse(3.43,.41))
 const boost=.35*(pulse(2.62,.068)-pulse(2.74,.19))+.72*(pulse(3.18,.087)-pulse(3.45,.27))
 const steer=.48*(pulse(1.25,.78)-pulse(2.22,.54))-.55*(pulse(3.36,.42)-pulse(3.85,.56))
 return {yaw:Math.atan2(Math.sin(yaw),Math.cos(yaw)),steer,look,boost}
}
