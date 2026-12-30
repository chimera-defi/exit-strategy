import * as T from 'three'
import {group,mat,patch} from '../ride/kit.js'

export const {PI,sin,cos,min,max,abs}=Math
export const tau=PI*2
export const unit=x=>max(0,min(1,x))
export const smooth=x=>{x=unit(x);return x*x*(3-2*x)}
export function joint(at,name,base){
  const node=group(base,at,undefined,name)
  node.userData.joint=true
  return node
}
export const gold=mat(0xffbe38,.24,.8),gilt=mat(0xffe6a3,.25,.56)
export const pearl=0xfffbec, frost=0xe6edf7,ink=0x101324

// Directional vanes. The shorter side tucks into the next overlapping layer.
export function plume(parent,from,to,bend,broad,w,d,base,tip=base,n=10){
  const root=new T.Vector3(...from),delta=new T.Vector3(...to).sub(root)
  const bow=new T.Vector3(...bend),a=new T.Vector3(...broad)
  a.addScaledVector(delta,-a.dot(delta)/delta.lengthSq()).normalize()
  const b=new T.Vector3().crossVectors(delta,a).normalize()
  const p=new T.Vector3(),shade=new T.Color(base),end=new T.Color(tip),color=new T.Color()
  return patch(parent,n,9,(u,t)=>{
    const round=sin(PI*(.098+t*.902))**.61
    const width=w*round*(.65+.54*t),depth=d*round*(1.08-.53*t)
    const v=sin(tau*u)
    p.copy(root).addScaledVector(delta,t).addScaledVector(bow,4*t*(1-t))
      .addScaledVector(a,width*cos(tau*u)*(1-.18*v))
      .addScaledVector(b,depth*v)
    color.copy(shade).lerp(end,smooth((t-.665)*5.3)).multiplyScalar(.88+.12*t)
    return [p.x,p.y,p.z,color]
  },mat(0xffffff,.78))
}
