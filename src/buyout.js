import {STEP,ground,rampAt,clamp,mix,ease,END,SEA} from './course.js'
import {floor,bridgeLine} from './airmail.js'

const {min,max,sin,cos,hypot,abs,atan2,sign}=Math
const approach=(a,b,k)=>mix(a,b,-Math.expm1(-k*STEP))
const wrap=v=>atan2(sin(v),cos(v))
export const OFFERS=[
 [5,51],[-5,235],[5,487],[4.3,727],[-5,947],
 [47,159],[-46,305],[47,425],[-47,587],[47,817],[-46,949]
].map(([x,s],index)=>({x,s,index,y:ground(s)}))
export const SWEEPS=5
export const STRIKES=3
export const PRIZE=1000000
const when=k=>4.8+3.75*k
export const remaining=c=>c.result?0:clamp((c.next-c.age)/(c.next-(c.sweeps?when(c.sweeps-1):0)))
export function strikeHeight(x,s){
 if(s>END)return SEA
 const r=rampAt(s,x)
 const edge=abs(x)>9.7&&abs(x)<13.4||abs(x)>50.7||abs(x)>29.22&&abs(x)<33.25
 return ground(s)+(edge&&abs(s-64*Math.round(s/64))>8?.16:0)+(r?r.rise*(1+(s-r.s)/r.run):0)
}
const vertical=(p,y)=>max(0,abs(y-p.y)-(p.air?0:1.43))
// The radar is a horizontal slice through the intercept at the rider's
// current altitude, drawn at the same scale as the rest of the map.
export function footprint(p,y){
 return Math.sqrt(max(0,p.radius**2-vertical(p,y)**2))
}
export const live=g=>g.buyout&&!g.buyout.result
export const available=(g,p)=>!g.buyout&&g.dealLeft!==p.index
export function bait(g){
 if(g.buyout||g.flight)return null
 const a=g.lead
 for(const p of OFFERS){
  if(available(g,p)&&abs(p.s-a.s)<35&&hypot(p.x-a.x,p.s-a.s)<35)return p
 }
}
function announce(g,kind,details={}){
 const a=g.lead
 g.events.push({kind,t:g.time,id:++g.lastEvent,x:a.x,y:a.y,s:a.s,yaw:a.yaw,...details})
}
function grab(g,p){
 const a=g.lead,dir=cos(a.yaw)>=0?1:-1
 const x=42*Math.round(p.x/42),s=p.s+dir*35
 const shark={x,s,y:ground(s)+33,yaw:dir>0?Math.PI:0,bank:0,speed:0}
 g.dealLeft=p.index
 g.buyout={
  start:g.tick,age:0,index:p.index,shark,dir,sweeps:0,hits:0,safe:0,draw:0,next:when(0),
  target:{x:a.x,s:a.s,y:a.y,radius:3.88,heat:0},lock:false,last:-4,tag:false,
  done:0,result:null
 }
 g.fuel=100
 announce(g,'deal',{index:p.index})
}
function towers(x,s){
 const west=85-Math.cos(.12)*229
 return [[-88,756,34],[93,869,31],[west,bridgeLine(west),24]].find(([u,v,r])=>hypot(u-x,v-s)<r)
}

// Hover over a physical street, climb above the roofline before changing
// streets, and bank across the pilot's line of sight for the next sweep.
function intercept(c,a,flying){
 const {shark:b,draw}=c
 const oldX=b.x,oldS=b.s,oldY=b.y
 const axis=cos(a.yaw),up=sin(a.yaw)
 if(abs(axis)>.44)c.dir=sign(axis)
 let heading=c.dir
 const air=!!flying&&flying.height>18
 const y=ground(a.s)
 const origin=42*clamp(Math.round(a.x/42),-1,1)
 const gap=30-10*draw
 const sway=4.32*sin(c.age*1.41-.76)*heading
 const side=air?0:origin
 let destX=air?a.x-up*gap+sway*axis:side+sway
 let destS=air?a.s+axis*gap+sway*up:clamp(a.s+gap*heading,side?64:19,side?1024:1058)
 const far=air||abs(destX-oldX)>11||abs(a.x-side)>12
 const center=42*clamp(Math.round(b.x/42),-1,1)
 const splice=far||abs(oldX-center)>5.6
 const route=max(floor(oldX,oldS),floor(destX,destS))
 const height=max(ground(oldS),ground(destS))+route+8
 // If a corner hides the road, clear the buildings before moving laterally.
 if(splice&&oldY<height-2.7&&abs(oldX-center)<=5.6)destX=center
 // Do not cut through a spire on a banking approach.
 const tower=air&&towers(destX,destS)
 if(tower){
  const [x,s,r]=tower,d=hypot(destX-x,destS-s)
  destX=x+(d?(destX-x)/d:1)*(r+2)
  destS=s+(d?(destS-s)/d:0)*(r+2)
 }
 const release=c.result?clamp((c.age-c.done)/1.61):0
 const dx=destX-oldX,ds=destS-oldS
 const inv=1/max(.01,hypot(dx,ds))
 const allowed=min(1,(air?64:49)*STEP*inv)
 const strength=1-Math.exp(-(air?6.24:9.43)*STEP)
 b.x+=dx*min(allowed,strength)
 b.s+=ds*min(allowed,strength)
 const obstacle=towers(b.x,b.s)
 if(obstacle){
  const [x,s,r]=obstacle,d=hypot(b.x-x,b.s-s)
  b.x=x+(d?(b.x-x)/d:1)*r
  b.s=s+(d?(b.s-s)/d:0)*r
 }
 const groundY=ground(b.s)
 const altitude=groundY+12.31+.85*sin(5*c.age)-draw*1.08+release*39
 const roof=splice||abs(b.x-center)>5.6?height:groundY+10.71
 const desired=max(roof,altitude,air?a.y+9.47+release*39:y+6.84)
 b.y=approach(oldY,desired,3.55)
 b.y=max(b.y,groundY+10.7)
 const gapToBridge=abs(b.s-bridgeLine(b.x))
 if(gapToBridge<183){
  const passage=ease(clamp((gapToBridge-28)/155))
  b.y=min(b.y,groundY+36+117*passage)
 }
 const turn=wrap(atan2(b.x-a.x,a.s-b.s)-b.yaw)
 // Geometry faces local -Z. Positive yaw looks towards negative X.
 b.yaw+=turn*min(1,STEP*6.7)
 b.bank=approach(b.bank,clamp(.65*turn+.073*(oldX-b.x)/STEP*heading,-1,1),7)
 b.speed=approach(b.speed,hypot(b.x-oldX,b.s-oldS,b.y-oldY)/STEP,5)
}
function project(c,g){
 const p=c.target,a=g.lead
 const left=c.next-c.age
 const air=!!g.flight
 const reach=air?1.22:1.04
 // Show the landing spot early, freeze it a second before contact, then let
 // braking, steering, takeoff, or even a timely crash beat the prediction.
 if(!c.lock){
  const vx=clamp(a.vx,-51,51),vs=clamp(a.vs,-51,51)
  const future=clamp(left,0,reach)
  const ahead=clamp((left-reach)/1.41)
  const toward=sin(c.age*3.48)*8*ease(ahead)
  const nextX=a.x+vx*future+toward
  const nextS=a.s+vs*future
  const k=mix(85,7,ahead)
  p.x=approach(p.x,nextX,k)
  p.s=approach(p.s,nextS,k)
  p.y=air?approach(p.y,a.y+clamp(a.vy,-20,20)*future,32):strikeHeight(p.x,p.s)
  p.air=air
  p.radius=air?6.45:3.74+.23*c.sweeps
  if(left<=reach){
   c.lock=true
   announce(g,'lock',{sweep:c.sweeps})
  }
 }
 c.draw=ease(clamp((2.29-left)/1.88))
 p.heat=mix(.047,.239,c.draw)+(c.lock?.52:0)
}
function strike(c,g){
 const p=c.target,a=g.lead
 // The ground beam is tall enough to reach a normal hop. A full flight
 // has its own three-dimensional intercept, fixed at the predicted height.
 const dy=vertical(p,a.y)
 const distance=hypot(a.x-p.x,a.s-p.s,dy)
 c.tag=distance<=p.radius
 c.last=c.age;c.sweeps++
 const point={aimX:p.x,aimS:p.s,aimY:p.y,distance,count:c.sweeps}
 if(c.tag){
  c.hits++
  announce(g,'bite',{...point,hits:c.hits})
 }else{
  c.safe++;g.fuel=min(100,g.fuel+22)
  announce(g,'evade',point)
 }
 if(c.hits===STRIKES||c.sweeps===SWEEPS){
  c.done=c.age
  c.result=c.hits===STRIKES?'eaten':'escaped'
  if(c.result==='escaped'){
   g.shades=true
   g.score+=PRIZE
  }
  announce(g,c.result,{value:c.result==='escaped'?PRIZE:0})
 }else c.next=when(c.sweeps)
 c.lock=false
}

export function hunt(g){
 const c=g.buyout,a=g.lead
 if(!c){
  if(g.flight)return
  if(g.dealLeft!=null){
   const p=OFFERS[g.dealLeft]
   if(hypot(a.x-p.x,a.s-p.s)>22)g.dealLeft=null
  }
  const p=bait(g)
  if(p&&hypot(a.x-p.x,a.s-p.s)<2.06&&abs(a.y-p.y)<2.9)grab(g,p)
  return
 }
 c.age=(g.tick-c.start)*STEP
 if(c.result){
  c.draw=0
  c.target.heat=0
  if(c.age-c.done>3.64){g.buyout=null;return}
 }else{
  project(c,g)
  if(c.age>=c.next)strike(c,g)
 }
 intercept(c,a,g.flight)
}
