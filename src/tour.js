import {clamp} from './course.js'

export const STOPS=[
 {name:'The Observatory',address:'West · Castro',x:-43,s:160,hue:'#ffb53d',topic:'Problem',headline:'Everyone hates the commute.',copy:'And yet, at the end of every workday, millions of perfectly good chairs stay behind.'},
 {name:'Rocket Roast',address:'East · Hayes',x:43,s:288,hue:'#fc6640',topic:'Product',headline:'Take your seat home.',copy:'Five wheels. Two extinguishers. One button the manufacturer begged us to remove.'},
 {name:'The Flywheel',address:'West · Hatch',x:-42,s:416,hue:'#57ddc2',topic:'Market',headline:'Anyone with a butt.',copy:'The addressable market doubles if you count each cheek separately.'},
 {name:'The Palace',address:'East · Bryant',x:42,s:608,hue:'#ffc340',topic:'Traction',headline:'Growth is off the charts.',copy:'Our charts blew out the window about ten seconds after takeoff.'},
 {name:'Cloud Nine',address:'West · Spear',x:-42,s:800,hue:'#b89bfe',topic:'Competition',headline:'Nobody can stop us.',copy:'We have tried both feet, a filing cabinet and the side of a fully loaded cable car.'},
 {name:'Beacon Wharf',address:'East · Ferry',x:42,s:992,hue:'#ff8559',topic:'The ask',headline:'We need $5M for brakes.',copy:'This is a time-sensitive opportunity. We are approaching the water.'}
]
export const complete=2**STOPS.length-1
export const has=(g,i)=>!!(g.slides&1<<i)
export const found=g=>STOPS.filter((_,i)=>has(g,i)).length
const lane=x=>Math.abs(x)<21?0:Math.sign(x)*42
export function route(a,p){
 const from=lane(a.x),to=lane(p.x)
 const cross=clamp(Math.round(a.s/64),1,16)*64
 const turning=Math.abs(a.s-cross)<6.68||Math.abs(a.x-from)>11.65
 // Favor the next junction in the destination's direction. The nearest one
 // can be behind us and lead a player to turn around for no reason.
 const ahead=clamp(p.s>a.s?Math.ceil(a.s/64):Math.floor(a.s/64),1,16)*64
 const turn=turning?cross:ahead
 const distance=Math.hypot(p.x-a.x,p.s-a.s)
 const nearLane=Math.abs(a.x-to)<7.83
 if(from===to&&(!turning||nearLane))return {x:p.x,s:p.s,distance,waypoints:[p]}
 const points=[]
 if(!turning)points.push({x:from,s:turn})
 points.push({x:to,s:turn},p)
 let last=a,remaining=0
 for(const q of points){remaining+=Math.hypot(q.x-last.x,q.s-last.s);last=q}
 return {...points[0],distance:remaining,waypoints:points}
}
export function nextSlide(g){
 let best=null,near=Infinity
 for(const [i,p] of STOPS.entries()){
  if(has(g,i))continue
  const path=route(g.lead,p)
  if(g.destination===i)return {id:i,p,path}
  if(path.distance<near){best={id:i,p,path};near=path.distance}
 }
 return best
}
export function collect(g){
 const a=g.lead
 for(let i=0;i<STOPS.length;i++){
  const p=STOPS[i]
  if(has(g,i)||Math.hypot(p.x-a.x,p.s-a.s)>3.7)continue
  g.slides|=1<<i
  g.destination=-1
  g.fuel=100
  g.events.push({id:++g.lastEvent,t:g.time,kind:'slide',x:a.x,s:a.s,y:a.y,index:i})
  return i
 }
 return -1
}
