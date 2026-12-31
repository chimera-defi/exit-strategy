import {makeActor} from './kit.js'
import {stage} from './stage.js'
import {bird} from './bird.js'
import {dog} from './dog.js'
import {owl} from './owl.js'
import {hare} from './hare.js'
import {tide} from './tide.js'
import {plume} from './plume.js'
import {silk} from './silk.js'

const {abs,atan,atan2,cos,sin,PI,min,max,hypot}=Math
const people=[hare,dog,bird,owl,plume,tide,silk]

function sample(seed){
 let x=seed|0
 return ()=>{
  x=(Math.imul(x,1664525)+1013904223)|0
  return (x>>>0)/4294967296
 }
}
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
const hit=(t,a,b,c)=>smooth((t-a)/(b-a))*smooth((c-t)/(c-b))
const reach=89

// The cycling courier loops round the wide court. Integrate the arc length
// of one lap, so both wheel angles advance even during the hairpin turns.
const radiusX=1.926,radiusZ=.39,lap=[0],slices=128
for(let j=0;j<slices;j++){
 const u=(j+.5)*2*PI/slices
 lap.push(lap[j]+hypot(radiusX*cos(u),radiusZ*sin(u))*2*PI/slices)
}
function roll(u){
 const t=u*slices/(2*PI),i=Math.floor(t),j=(i%slices+slices)%slices
 return (Math.floor(i/slices)*lap[slices]+lap[j]+(lap[j+1]-lap[j])*(t-i))/.3
}

// Reserve the stretches between tree pits (18..22,43..47), masts (13,36),
// meters (16,32,48) and both crosswalks. Two main sidewalk audiences.
export function places(seed){
 const r=sample(seed),cast=[]
 for(let block=0;block<17;block++)for(const side of [-1,1]){
  const face=(block+(side>0?0:1))%4
  const enter=(a,type)=>{
   const s=block*64+a
   cast.push({type,side,avenue:0,x:side*(10.78+r()*.21),s,phase:r()*2*PI,
    variant:Math.floor(4*r()),when:-100,ready:true})
  }
  const second=(face+2)%4
  enter(27.29,second===2?second:face)
  enter(block%3===0?39.39:51.37,second===2?face:second)
  if((block+(side+1)/2)%3===1)enter(10.47,(face+1)%2)
 }
 return cast
}

// Alternate stages and passers-by. Each performer belongs to one avenue.
// The frontage of a rear shop faces the opposite direction to its shop door.
export function boulevard(seed){
 const r=sample(seed^0x93d1),cast=[]
 for(let block=1;block<=15;block++)for(const f of [-1,1]){
  const park=f<0,k=block+(park?1:0)
  const enter=(outer,at,type)=>{
   const x=f*(outer?52.33:31.56)
   cast.push({type,x,side:outer?f:-f,s:block*64+at,avenue:f*42,
    phase:r()*2*PI,variant:Math.floor(4*r()),when:-100,ready:true})
  }
  // Pair the park and shore acts with each stop on the pitch route.
  const ticket=park?[2,6,12].indexOf(block):[4,9,15].indexOf(block)
  const guest=ticket===1?6:park?4:5
  // The Palace press occupy the flanks of the stairs on premiere night.
  const mark=!park&&ticket===1?26.056:27.29
  enter(true,mark,ticket>=0||k%3===0?guest:[0,1,3][(k+1)%3])
  enter(false,39.39,k%4===0?6:[0,1,3][k%3])
  if(k%2===0)enter(true,45.68,k%4===0?3:1)
  if(k%3===0)enter(false,18.48,k%2)
 }
 return cast
}

export function createCrowd({ground=()=>0,seed=757}={}){
 const models=people.flatMap(artist=>[0,1,2,3].map(v=>makeActor(artist,v)))
 const cast=places(seed).concat(boulevard(seed))
 // Count the biggest possible horizontal slice, including both avenues.
 const sorted=cast.map(a=>a.s).sort((a,b)=>a-b)
 const capacity=Math.max(...sorted.map(s=>sorted.filter(y=>y>=s&&y<=s+reach*2+2*radiusX).length))
 const pool=stage(models,capacity)
 let prior=-1,previousS=0
 function update({x=0,s=0,time=0,speed=0,free=false,visible}={}){
  const reset=time<prior||prior<0||abs(s-previousS)>104
  const reverse=!reset&&s<previousS
  pool.begin()
  for(const a of cast){
   if(!free&&a.avenue)continue
   const lateral=abs(x-a.avenue)
   if(lateral>=36||abs(a.s-s)>reach+radiusX){a.ready=true;a.when=-100;continue}
   const {phase,side}=a
   const cycle=a.type===2
   const u=time*1.18+phase
   const turn=cycle?atan2(radiusZ*sin(u),radiusX*cos(u)):0
   const at=cycle?a.s-side*radiusX*sin(u):a.s,d=at-s
   const ax=cycle?side*(11.12-radiusZ*cos(u)):a.x
   const distance=hypot(ax-x,d)
   if(reset||distance>(free?37:51)){a.ready=true;a.when=-100}
   if(distance>=reach||(!free&&d<=-16))continue
   const approach=reverse?-d:d
   const wake=free?min(35,max(13.5,abs(speed)*.85+7)):min(44,max(21,abs(speed)*.925+8))
   const encore=free&&distance<15&&time-a.when>=4.6&&!a.ready
   if(encore||a.ready&&distance<wake&&(free||approach>-2)){
    a.ready=false
    a.when=time
   }
   // Keep the trigger clock live even when both views miss this actor.
   if(visible&&!visible(ax,ground(at)+.16,-at))continue
   const t=time-a.when
   const joy=smooth((t-.15)/.5)*(1-smooth((t-3.28)/.84))
   const shock=hit(t,-.017,.1,.414)
   const beat=hit(t,.047,.438,1.37)
   const flash=hit(t,.318,.415,.524)
   const toss=t>=0&&t<1?t:0
   const angle=atan2(side*d,max(2.5,side*(ax-x)))-turn
   const look=max(-1,min(1,atan2(sin(angle),cos(angle))))
   const blink=hit((time+.37*phase)%3.28,1.29,1.36,1.436)*(1-beat)
   const grade=ground(at-side*.5)-ground(at+side*.5)
   const lean=atan(grade*cos(turn))
   const actor=models[4*a.type+a.variant]
   const yaw=-side*PI/2
   const extent=smooth((reach-distance)/18)*smooth(free?1:(d+16)/6)*smooth((36-lateral)/12)
   const target={time,phase,beat,look,shock,flash,toss,joy,wheel:cycle?roll(u):0,blink,lean,speed,free}
   actor.pose(target)
   pool.add(actor,ax,ground(at)+.16,-at,yaw+turn,grade*side,cycle,extent,distance)
  }
  pool.finish()
  prior=time;previousS=s
 }
 return {root:pool.root,update}
}
