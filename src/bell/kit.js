// The same fabric, paper, paint and metal lookup as the chair riders.
export {group,mesh,mat,oval,box,disc,torus,rod,tube,patch,tuft} from '../ride/kit.js'
import {group} from '../ride/kit.js'

export const navy=0x143050,indigo=0x08192e,lagoon=0x106d80,teal=0x29c5c6
export const blush=0xff8059,coral=0xf04338,oxblood=0x931a35,cream=0xffefd7
export const brass=0xda7c25,gold=0xffbf43,butter=0xffe399,white=0xfff9e5

export function pivot(parent,at,name){
 const point=group(parent,at,null,name)
 point.userData.joint=true
 return point
}
