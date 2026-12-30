import {SEA,ground,ease,clamp,mix} from './course.js'
import {PIER} from './tide.js'

// The same bridge goes overhead on the way out and under our wheels on
// the way back. Arc length is in metres, continuing the street odometer.
export const OPENING=695
export const SPLASH=1210
export const BELL={x:0,s:1466,h:76}
const route=[
 [0,1144],[0,SPLASH],[0,1270],[-13,1314],[-72,1353],[-108,1406],
 [-85,1463],[-34,1528],[49,1601],[84,1653],[57,1693],[-4,1684],
 [-24,1645],[-19,1580],[-4,1512],[BELL.x,BELL.s],[2,1390],[8,1312]
]
const curve=(a,b,c,d,u)=>b+.5*u*(c-a+u*(2*a-5*b+4*c-d+u*(3*b-3*c+d-a)))
const path=[],posts=[]
let length=SPLASH
function push(x,s){
 const prev=path.at(-1)
 if(prev)length+=Math.hypot(x-prev.x,s-prev.s)
 path.push({x,s,d:length})
}
for(let i=1;i<route.length-2;i++){
 for(let j=0;j<64;j++){
  const at=k=>curve(route[i-1][k],route[i][k],route[i+1][k],route[i+2][k],j/64)
  push(at(0),at(1))
  if(j===0)posts[i]=length
 }
}
push(...route.at(-2))
export const BLUE=posts[2],LIFT=posts[5]-17,UNDER=posts[7],ABOVE=posts[14]-16,STRIKE=posts[15]
export const RACE=[OPENING,PIER,SPLASH,LIFT,STRIKE]
export const ramp=(d,from,to)=>ease(clamp((d-from)/(to-from)))
export function datum(d){
 if(d<SPLASH)return {x:0,s:d}
 let l=0,r=path.length-1
 while(r-l>1){
  const n=(l+r)>>1
  if(path[n].d<=d)l=n
  else r=n
 }
 const a=path[l],b=path[r],t=(d-a.d)/(b.d-a.d)
 return {x:mix(a.x,b.x,t),s:mix(a.s,b.s,t)}
}
export function line(d,side=0){
 const a=datum(d-1.42),b=datum(d+1.42),m=datum(d)
 const dir=Math.atan2(b.x-a.x,b.s-a.s)
 const dx=Math.cos(dir),ds=-Math.sin(dir)
 return {x:m.x+dx*side,s:m.s+ds*side,dir,dx,ds}
}
export function height(d){
 // Centre of the wheels. Launch in front of the first bridge crossing,
 // climb on the far shore and dive toward the bell after the high pass.
 if(d<LIFT)return .43
 return .43+20.4*ramp(d,LIFT,LIFT+105)+70*ramp(d,UNDER+32,UNDER+245)
  -15.85*ramp(d,ABOVE,STRIKE)
}
export function pose(d,side=0){
 const p=line(d,side)
 const y=d<SPLASH?ground(p.s):SEA+height(d)
 return {...p,y}
}
export function bearing(d,look=1){
 const p=line(d-look),q=line(d+look),a=q.dir-p.dir
 return Math.atan2(Math.sin(a),Math.cos(a))/(2*look)
}
export const bellX=t=>10.8*Math.sin(.53*t+.82)
export const bellY=t=>SEA+BELL.h+1.45*Math.sin(.79*t+.36)
export const deposits=[
 [764,-4.2,2.4],[837,.55,2.68],[924,4.52,2.54],[1000,4.4,2.86],
 [BLUE+41,-6.8,5.1],[posts[4]-23,8.52,5.6],[LIFT-13,1.3,5.63],
 [UNDER-36,-8.6,6.6],[UNDER+43,7.36,6.6],[UNDER+136,10,7.2],
 [posts[11]+8,-9.6,7.3],[ABOVE-74,4.8,7.3]
].map(([d,lane,radius],i)=>({d,lane,radius,i,...pose(d,lane)}))
