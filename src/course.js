export const STEP = 1 / 120
export const END = 1096
export const DECK = { front: END + 25, length: 31, width: 14.6, height: .85 }
export const SHIFT = 60
export const PEOPLE = ['Pip','Dot','Mac','Jo','Chip','Bee']
export const ROLES = ['CEO','Design','Ops','Sales','Legal','Unpaid intern']
export const SPILLS=['Espresso exit!','Cash cow!','Slice of equity!','Seed round!','Burn rate!']
export const CREW = [ [0,57], [-4.6,232], [5.2,426], [-5.4,661], [4.1,908] ]
export const RAMP = [
  {s:127,x:4.7,w:4.8,run:9,rise:1.55}, {s:259,x:-4.7,w:4.6,run:10,rise:1.9},
  {s:399,x:1,w:4.5,run:9,rise:1.5}, {s:528,x:5,w:5.4,run:12,rise:2.4},
  {s:682,x:-5.5,w:4.8,run:10,rise:1.9}, {s:839,x:0,w:5,run:9,rise:1.65},
  {s:986,x:4,w:5.1,run:10,rise:1.6}, {s:END,x:0,w:20.8,run:18,rise:3.75,final:true}
]
export const clamp = (x,lo=0,hi=1)=>Math.min(hi,Math.max(lo,x))
export const mix = (a,b,f)=>a+(b-a)*f
export const ease = f=>f*f*(3-2*f)
export function generator(seed=42){
 let n = seed >>> 0
 return ()=>{ n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296 }
}
const grades = [.175,.208,.165,.135,.205,.164,.13,.177,.088,.068,.093,.132,.093,.067,.039,.018]
const levels = [0]
for(const g of grades)levels.push(levels.at(-1)-44*g)
export const SEA = levels.at(-1)-1.8
// Four flat metres either side of every cross street and eased transitions at the hill crests.
export function ground(s){
 if(s<=8)return 0
 const i=Math.floor(s/64)
 if(i>=grades.length)return levels.at(-1)
 const d=clamp(s-i*64-8,0,48)
 const progress=d<4?d*d/8:d>44?44-(48-d)**2/8:d-2
 return levels[i]-progress*grades[i]
}
export const slope = s=>(ground(s+.5)-ground(s-.5))
export function baseY(s,x){
 if(s<=8)return 3.25
 if(s>END)return SEA
 return ground(s)+(Math.abs(x)>9.7&&Math.abs((s+32)%64-32)>8?.16:0)
}
export function rampAt(s,x){
 return RAMP.find(r=>s>r.s-r.run && s<=r.s && Math.abs(x-r.x)<=r.w/2)
}
export const ferryX = time=>9.6*Math.sin((time-2)*Math.PI/8)
export const deckY = ()=>ground(END)+DECK.height
export const taxiX = (o,t)=> ((t*o.speed+o.offset)%64-32)*o.dir
export const distX = (o,t)=>o.speed?(o.home||0)+taxiX(o,t):o.x
// The trams shuttle between terminals. Cars perform a tight U at the end of the avenue.
export function traffic(o,t,free){
 if(!o.speed)return o
 if(!free)return {...o,x:distX(o,t)}
 const turn=o.kind==='tram'?0:2.4
 const run=86,semi=turn*Math.PI,leg=run+semi
 const pos=(o.offset+o.speed*t)%(leg*2)
 const f=o.dir*(pos>leg?-1:1)
 const d=pos%leg
 const a=turn?clamp((d-run)/semi)*Math.PI:0
 const x=(Math.min(d,run)-run/2+turn*Math.sin(a))*f,s=o.s-turn*Math.cos(a)*f
 const cs=Math.abs(Math.cos(a)),sn=Math.abs(Math.sin(a))
 return {...o,x,s,angle:a+(f<0?Math.PI:0),w:cs*o.w+sn*o.d,d:cs*o.d+sn*o.w}
}
export function sideObjects(course){
 const extras=[],rnd=generator(886)
 const put=(kind,x,s,w,d,h,more)=>extras.push({kind,x,s,w,d,h,id:course.length+extras.length,avenue:true,...more})
 for(const f of [-1,1])for(let i=1;i<=15;i++){
  const start=i*64
  for(const a of [-1,1]){
   const x=(42+a*7.37)*f,s=start+17.25+rnd()*5
   if(rnd()<.64)put('parked',x,s,2.1,4.35,1.76)
   else put('boxes',x,s,1.7,1.6,1.6)
   if(rnd()<.59)put('parked',x,start+42+rnd()*6,2.1,4.35,1.76)
   else put('cart',x,start+43,2.4,1.45,2,{style:(i+2*f+a+5)%SPILLS.length})
  }
  if((i+f)%3===0)for(let k=0;k<3;k++)put('fuel',f*39,start+19+k*5,.7,.7,.9)
 }
 return course.concat(extras)
}
export function makeCourse(seed=382,legacy=true){
 const list=[],rnd=generator(seed)
 const put=(kind,x,s,w,d,h,more)=>list.push({kind,x,s,w,d,h,...more})
 put('glass',0,8,16,.22,6,{office:true})
 for(const [i,[x,s]] of CREW.entries())put('hire',x,s,.95,.9,2,{index:i+1})
 const safe=(s,x)=>!CREW.some(([a,b])=>Math.abs(s-b)<16&&Math.abs(a-x)<4)
 for(let b=0;b<17;b++){
  const start=b*64
  for(const side of [-1,1]){
   const pt = (k,dx,ds,w,d,h)=>put(k,side*dx,start+ds,w,d,h,{side})
   if(b>0&&b<16){
    pt('hydrant',10.2,11+Math.floor(rnd()*5),.48,.46,.88)
    pt('mail',10.48,50,.72,.74,1.3)
   }
   for(let j=0;j<3;j++){
    const ss=18+12*j+Math.round(rnd()*4)
    if(b===0&&j===0)continue
    const s=start+ss, x=side*8.15
    if(!safe(s,x)||RAMP.some(a=>Math.abs(a.s-s)<14&&Math.abs(a.x-x)<5))continue
    if(rnd()<.48)pt('parked',8.35,ss,2.1,4.35,1.76)
    else pt('boxes',7.9,ss,1.7,1.6,1.6)
   }
  }
  if(b>1 && b<=15){
   const cable=b===5||b===10||b===15
   put(cable?'tram':'taxi',0,start,cable?8.1:4.65,2.2,cable?4.8:1.9,
    {speed:cable?6:8+rnd()*3,dir:b%2?1:-1,offset:rnd()*64})
  }
 }
 for(const [x,s] of [[-2.7,97],[5,175],[.3,217],[3.3,292],[-3,351],[2,465],[-2,553],[3.5,607],[1,720],[5,803],[-3,872],[.6,935],[-3.6,1007]]){
  put('parked',x,s,2.25,4.8,1.85)
  for(const side of [-1,1])put('cone',x+side*1.6,s-3,.5,.5,.72)
 }
 for(const [x,s,style] of [
  [3,40,2],[0,77,1],[-4.7,171,0],[4.6,210,3],[0,303,4],
  [4,364,1],[-4.2,409,3],[0,495,2],[-4,580,4],[4,648,0],
  [3,704,2],[-5,785,4],[3.4,870,3],[-4.5,941,0],[0,1036,1]
 ]){
  put('cart',x,s,2.4,1.45,2,{style})
 }
 for(const [x,s] of [[-3.1,147],[4.6,317],[-4.7,480],[4.4,574],[-3.7,748],[4.3,955]]){
  put('glass',x,s,5.1,.22,3.8)
 }
 for(const [x,s] of [[-4.1,76],[4.7,110],[-4.7,210],[.1,280],[0,376],[4.6,505],[-5.5,641],[0,812],[4,964],[0,1042]]){
  for(let n=0;n<3;n++)put('fuel',x,s+n*5,.7,.7,.9)
 }
 if(legacy){
  list.sort((a,b)=>a.s-b.s)
  list.forEach((o,i)=>{o.id=i})
  return list
 }
 const open=(s,x,ds=5.4,dx=2.55)=>!list.some(o=>!o.speed&&Math.abs(o.s-s)<ds&&Math.abs(o.x-x)<dx)
 const rampClear=(s,x,pad=4)=>!RAMP.some(r=>s>r.s-r.run-pad&&s<r.s+pad&&Math.abs(x-r.x)<r.w*.5+pad)
 // Extra traffic makes the centre line a continuous slalom rather than a
 // long empty downhill. These are real collisions on the original course.
 for(const [x,s] of [[4.8,139],[-.5,188],[4.4,244],[-4.8,333],[.2,384],[4.6,438],[-4.4,506],[.4,585],[4.8,646],[-4.8,690],[.4,760],[-4.7,834],[4.2,902],[-4.7,970],[2.5,1030]]){
  if(safe(s,x)&&rampClear(s,x)&&open(s,x,7,3.2)){
   put('parked',x,s,2.25,4.8,1.85)
   put('cone',x+(x>0?-1.65:1.65),s-3.1,.5,.5,.72)
  }
 }
 // Small breakables sit between the cars, close enough that choosing a cash
 // line always means giving something up.
 for(const [x,s,kind] of [[-2.8,123,'boxes'],[3.1,158,'cone'],[-4.2,268,'boxes'],[2.7,318,'cone'],[4.3,418,'boxes'],[-3.9,448,'cone'],[2.9,535,'boxes'],[-4.5,632,'cone'],[4.1,674,'boxes'],[-2.9,734,'cone'],[4.5,786,'boxes'],[-4.4,846,'cone'],[2.8,918,'boxes'],[-2.6,982,'cone']]){
  if(safe(s,x)&&rampClear(s,x,2.5)&&open(s,x,4.6,2.2))put(kind,x,s,kind==='boxes'?1.7:.5,kind==='boxes'?1.6:.5,kind==='boxes'?1.6:.72)
 }
 // Cash ribbons snake across the lanes. Their positions are deterministic,
 // but they score and therefore change the replayable simulation.
 let lane=0
 for(let s=24;s<1038;s+=31){
  lane=(lane+1+(s%3===0?1:0))%3
  const x=[-4.6,0,4.6][lane]+(rnd()-.5)*.7
  for(let k=0;k<3;k++){
   const at=s+k*4.15,swerve=Math.sin((s+k*4.15)*.047)*.72
   if(safe(at,x+swerve)&&rampClear(at,x+swerve,1.7)&&open(at,x+swerve,2.8,1.25))put('cash',x+swerve,at,.66,.66,.82)
  }
 }
 list.sort((a,b)=>a.s-b.s)
 list.forEach((o,i)=>{o.id=i})
 return list
}
