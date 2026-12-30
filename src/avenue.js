// Series B: the last cable cars home. A night run down Painted Ladies Avenue, the
// east side street, ending with a leap onto a cable car roof. The chairs, hires,
// whip and boost are the main run's (sim.js); this file only holds the place.
import {ground,clamp,generator,STEP,SPILLS} from './course.js'
import {fresh} from './sim.js'

const X=42
const LIP=992
export const FRONT=1017,BACK=1031,CARS=[1018.75,1022.25,1025.75,1029.25],DEPTH=(BACK-FRONT)/CARS.length,REACH=4.9,ROOF=3.55
export const carX=t=>X+4.1*Math.sin((t-1)*Math.PI/5.2)
export const roofY=()=>ground(1024)+ROOF
const ramp=(s,x,w,run,rise,final)=>({s,x:X+x,w,run,rise,final})

function miss(g,a,finish){
 // Tumble to a stop against the side of the car.
 a.v=0;a.vy=0;a.vx=0
 finish(g,'missed')
}
export const AVENUE_TRACK=Object.freeze({
 key:'seriesB',x0:X,half:8.4,from:70,end:LIP,pose:1024,fresh:()=>freshAvenue(),
 goal:'Pick up 3 cofounders. Boost off the last ramp onto a moving cable car roof.',
 heads:{
  landed:['Series B closed!','You caught the last cable car home, chairs and all.'],
  solo:['Term sheet pulled.','You made the car. Your team didn’t. Pick up three cofounders next time.'],
  late:['Out of runway.','The last cable car left without you. Smash things to refuel.'],
  missed:['Missed the last car.','Boost off the big ramp and steer for the moving roof. You can steer in midair.']
 },
 banner:'Series B  ·  Catch the last cable car',
 // [words, urgent] for the run-in to the last ramp; to is the distance left to its lip.
 finale(g,to){
  if(to>=170)return null
  if(to>=92)return ['Save boost for the last jump']
  if(to>30)return ['Stay center  ·  Hold boost',true]
  const a=g.lead,eta=Math.max(0,1024-a.s)/Math.max(22,a.v)
  const dx=carX(g.time+eta)-a.x-a.vx*.12
  const steer=Math.abs(dx)<2.4?'Steady':dx<0?'← Left':'Right →'
  return [steer+'  ·  '+(to>=0?'Hold boost':'Aim for the roof'),to>=0]
 },
 crew:[[3.6,142],[-4,286],[4.4,452],[-3.6,628],[1.5,826]].map(([x,s])=>[X+x,s]),
 ramps:[ramp(198,-3.6,4.6,9,1.6),ramp(374,3.6,5,10,1.9),ramp(548,0,5,9,1.6),ramp(742,-3.4,5,11,2.2),ramp(874,3.4,5,10,1.9),ramp(LIP,0,17,18,4.2,true)],
 rideX:carX,
 // Called once a tick after the leader has moved. y0 is the height one tick ago.
 judge(g,a,finish){
  if(a.s<FRONT-1)return
  const over=Math.abs(a.x-carX(g.time))<REACH,top=roofY()
  if(a.air>0&&over&&a.s>=FRONT&&a.s<=BACK){
   if(a.vy<0&&a.y<=top&&a.y-a.vy*STEP>=top-.001){
    a.y=top;a.air=0
    finish(g,'landed')
   }else if(a.y<top-.55)miss(g,a,finish)
  }else if(a.s>BACK||a.air===0)miss(g,a,finish)
 }
})
export function avenueCourse(seed=7){
 const list=[],rnd=generator(seed),crew=AVENUE_TRACK.crew
 const put=(kind,x,s,w,d,h,more)=>list.push({kind,x:X+x,s,w,d,h,home:X,...more})
 for(const [i,[x,s]] of crew.entries())put('hire',x-X,s,.95,.9,2,{index:i+1})
 const clear=(s,x,gap=15)=>!crew.some(([a,b])=>Math.abs(s-b)<gap&&Math.abs(a-X-x)<3.6)&&
  !AVENUE_TRACK.ramps.some(r=>s>r.s-r.run-13&&s<r.s+24&&Math.abs(r.x-X-x)<r.w/2+2)
 // Parked cars pinch the curbs; carts, cones and glass fill the middle.
 for(let s=96;s<950;s+=19){
  const side=Math.floor(s/19)%2?1:-1,x=side*(6.2+rnd()*.7)
  if(clear(s,x))put(rnd()<.62?'parked':'boxes',x,s,2.1,4.35,1.76)
 }
 for(let s=112,n=0;s<940;s+=34,n++){
  const x=[-2.8,2.6,0,3.8,-3.9][n%5]
  if(!clear(s,x))continue
  if(n%3===0)put('cart',x,s,2.4,1.45,2,{style:(n/3|0)%SPILLS.length})
  else if(n%3===1){for(let k=0;k<3;k++)put('cone',x+(k-1)*.8,s+k*1.6,.5,.5,.72)}
  else put('glass',x,s===690?s-5:s,4.6,.22,3.8)
 }
 for(const [x,s] of [[2.5,122],[-3,250],[0,332],[4,500],[-4,585],[0,690],[3,790],[0,916],[0,948]]){
  for(let n=0;n<3;n++)put('fuel',x,s+n*5,.7,.7,.9)
 }
 // Cross town traffic. Every third one is a cable car, which no amount of boost moves.
 for(let k=3;k<=14;k++){
  const tram=k%3===0
  put(tram?'tram':'taxi',0,k*64,tram?8.1:4.65,2.2,tram?4.8:1.9,{speed:tram?7:9+rnd()*3,dir:k%2?1:-1,offset:rnd()*64})
 }
 list.sort((a,b)=>a.s-b.s)
 list.forEach((o,i)=>{o.id=i})
 return list
}
export function freshAvenue(){
 const g=fresh()
 g.objects=avenueCourse()
 g.track=AVENUE_TRACK
 Object.assign(g.lead,{x:X,s:AVENUE_TRACK.from,y:ground(AVENUE_TRACK.from),v:19})
 return g
}
