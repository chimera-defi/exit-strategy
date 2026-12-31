import {STEP,END,DECK,RAMP,ground,deckY,ferryX} from './course.js'

const PIER=1000
const MIN_SPEED=23
const GRAVITY=17.9
const VEL_ALLOW=.12
const TOL=2.7
const AIR_GRIP=2.45
const FINAL=RAMP.find(r=>r.final)
const LAUNCH_Y=ground(END)+FINAL.rise

function flightTime(v){
 const vy=6.6+v*.041
 const drop=Math.max(0,LAUNCH_Y-deckY())
 return (vy+Math.sqrt(vy*vy+2*GRAVITY*drop))/GRAVITY
}

function missCause(s){
 if(s<DECK.front)return {line:'Boost earlier',hot:true}
 if(s>DECK.front+DECK.length)return {line:'Too far',hot:true}
 return {line:'Missed the deck',hot:true}
}

function crossingFromAir(g,a){
 let s=a.s,y=a.y,vy=a.vy,x=a.x,vx=a.vx,v=a.v
 let steer=g.steer||0,drift=g.drift||0,t=0
 const deck=deckY()
 if(y<=deck&&vy<=0)return {s,x,time:0}
 for(let i=0;i<1200;i++){
  s+=v*STEP
  steer*=Math.exp(-STEP*12.5)
  drift*=Math.exp(-STEP*8)
  const target=steer*(12+.072*v+drift*5.7)
  vx+=(target-vx)*(1-Math.exp(-STEP*AIR_GRIP))
  x+=vx*STEP
  vy-=GRAVITY*STEP
  y+=vy*STEP
  t+=STEP
  if(vy<0&&y<=deck)return {s,x,time:t}
 }
 return null
}

export function ferryAim(g){
 if(!g||g.phase!=='run'||g.free||g.track||g.duel||g.ipo||g.bay||g.flight||g.buyout)return null
 const a=g.lead
 if(!a||a.s<=914)return null
 if(g.crossing)return missCause(g.crossing.s)
 const time=g.time||0
 if(a.s<=PIER)return {line:'Save boost for the pier',hot:false}
 if(a.s>=END){
  const cross=crossingFromAir(g,a)
  if(!cross)return missCause(-Infinity)
  if(cross.s<DECK.front)return {line:'Boost earlier',hot:true}
  if(cross.s>DECK.front+DECK.length)return {line:'Too far',hot:true}
  const err=ferryX(time+cross.time)-cross.x
  if(Math.abs(err)>TOL){
   const arrow=err<0?'← Left':'Right →'
   return {line:arrow+'  ·  Align deck',hot:true}
  }
  return {line:'On target',hot:false}
 }
 const tooSlow=a.v<MIN_SPEED
 const speed=Math.max(a.v,MIN_SPEED)
 const eta=Math.max(0,END-a.s)/speed+flightTime(speed)
 const target=ferryX(time+eta)
 const err=target-(a.x+a.vx*VEL_ALLOW)
 if(Math.abs(err)>TOL){
  const arrow=err<0?'← Left':'Right →'
  return {line:'Hold boost  ·  '+arrow,hot:true}
 }
 return {line:'Hold boost',hot:tooSlow}
}
