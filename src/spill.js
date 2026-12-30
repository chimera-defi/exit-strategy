import {clamp,generator,ground} from './course.js'

// The chair carries the contents of a cart down the street. Evaluate the
// arc (including one bounce) at any instant so films can cut in mid-spill.
export function scatter(hit,t,emit){
 if(t<0||t>=1.55)return
 const rand=generator(hit.id*131+hit.style*33+515)
 const yaw=hit.yaw||0,q=Math.sin(yaw),c=Math.cos(yaw)
 const money=hit.style===1,sun=hit.style===3
 for(let i=0;i<34;i++){
  const hero=i<10
  const side=i%2?1:-1
  const h=1.04+rand()*.63,v=3.62+rand()*5.28
  const land=(v+Math.sqrt(v*v+44*h))/22
  const j=Math.max(t-land,0),time=t-j*.56
  const loft=j?Math.max(0,j*(v*.49-11*j)):h+t*(v-11*t)
  const f=(Math.min(31,hit.speed)*(.56+rand()*.59)+rand()*5)*time
  const bank=side*(.21+rand()*.71+(2.2+rand()*4.25)*time)
  const x=hit.worldX+bank*c-f*q,s=hit.worldS+f*c+bank*q
  const y=ground(s)+loft+(hero?.16:.06)
  const r=rand(),u=rand(),a=rand()
  const size=clamp((1.55-t)*3.3)*(.72+rand()*.62)
  const tumble=time*(.43+r*.66)
  const rx=money?.7*Math.sin(r*9+time*11):(-.48+r*.88)+time*2.7
  const ry=yaw-.85+u*1.7+tumble*(sun||money?1:4.7)
  const rz=side*(a*5.7+tumble*9.67)
  emit(hero,x,y,-s,rx,ry,rz,size,r)
 }
}
