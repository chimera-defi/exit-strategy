import {prop,coal,paper,steel,brass,red} from '../art.js'
import {SEA,ease,clamp} from '../course.js'
import {pilot} from './pilot.js'
import {grid} from './topography.js'

const navy=0x143354,marine=0x085880,jade=0x07978b,gold=0xffb523
const signal=0xff5427,scarlet=0xc92127,haze=0x98b9c9,plum=0x88324e
const cream=0xffda8b,concrete=0xacaba6,asphalt=0x647281,deckPaint=0x539192
const cargo=[red,marine,jade,paper,scarlet,gold,navy,signal,plum]
const berth=-73.75,deck=7.6,high=2.84
const sides=[-1,1]

// Standard forty-foot boxes with a narrow break between courses.
// Only the outside containers need door latches and the shipping line mark.
function container(b,x,y,z,c,detail=false){
 b.box(x,y+1.414,z,12.16,2.828,2.55,c)
 const stripe=c===paper?marine:paper
 b.face([[x-5.86,y+2.831,z+1.19],[x-4.9,y+2.831,z+1.19],
  [x-4.9,y+2.831,z-1.19],[x-5.86,y+2.831,z-1.19]],stripe)
 if(!detail)return
 for(const s of sides){
  const u=x+6.093*s
  for(const a of [-.64,.64]){
   const k=z+a
   b.face([[u,y+.133,k+s*.084],[u,y+.133,k-s*.084],
    [u,y+2.67,k-s*.084],[u,y+2.67,k+s*.084]],haze)
  }
  const v=z+1.294*s
  for(let i=0;i<3;i++){
   const k=x-4+i*.99
   b.face([[k,y+.68,v],[k+s*.644,y+.68,v],[k+s*1.216,y+2.11,v],[k+s*.572,y+2.11,v]],stripe)
  }
 }
}

function ship(b){
 // Raked bow with a clipped stern, boot stripe and sheer rising to the stem.
 const lines=[[-72,8,0],[-65,11.8,0],[-38,11.8,0],[44,11.8,0],[54,11,.27],[66,7,1.05],[75,.24,2.31]]
 const point=(i,s,y,f)=>[lines[i][0]*(.941+.059*f),y+lines[i][2]*f*f,berth+s*lines[i][1]*(.809+.191*f)]
 const rows=[[-2,0],[1,.44],[6.48,.93],[deck,1]]
 for(let j=0;j<3;j++){
  const lower=(i,s)=>point(i,s,...rows[j]),upper=(i,s)=>point(i,s,...rows[j+1])
  const color=[scarlet,0x235786,paper][j]
  for(const side of sides){
   for(let i=0;i<lines.length-1;i++){
    const wall=[lower(i,side),lower(i+1,side),upper(i+1,side),upper(i,side)]
    b.face(side===1?wall:wall.reverse(),color)
    if(j===2)b.rod(upper(i,side),upper(i+1,side),.227,red,4)
   }
   const end=side<0?0:lines.length-1
   b.face([lower(end,side),lower(end,-side),upper(end,-side),upper(end,side)],color)
  }
 }
 for(let i=0;i<lines.length-1;i++)b.face([point(i,1,deck,1),point(i+1,1,deck,1),
  point(i+1,-1,deck,1),point(i,-1,deck,1)],deckPaint)
 // White rail follows the rising sheer over the forecastle.
 for(const s of sides){
  for(let i=3;i<7;i++){
   const height=deck+1.233
   b.rod(point(i,s,deck,1),point(i,s,height,1),.124,paper,4)
   if(i>3)b.rod(point(i-1,s,height,1),point(i,s,height,1),.137,paper,4)
  }
  for(const x of [54,64]){
   const y=deck+(x===54?.27:.92),z=berth+s*3.747
   b.cap(x,y-.162,z,1.565,.445,navy)
   b.cap(x,y+.281,z,.984,1.137,gold)
   b.cap(x,y+1.408,z,1.284,.359,paper)
  }
  b.rod([-54,26.67,berth],[-48,20.932,berth+s*8.01],.093,coal,4)
 }
 b.box(57,13.479,berth,.317,.423,6.418,paper)
 b.box(57,15.224,berth,.69,.661,.684,gold)
 // Six holds. The crane hands off its load onto the single-height receiving bay.
 for(let i=0;i<6;i++)for(let row=-3;row<=3;row++){
  const x=-32+15*i,h=i===4&&row===0?1:1+(i*7+Math.abs(row)*2+3)%3
  for(let k=0;k<h;k++)container(b,x,deck+k*high,berth+row*2.844,
   cargo[(i*7+row+4+k*5)%9],Math.abs(row)===3)
 }
 // Raised bridge, wraparound glazing, a divided funnel and mast.
 const house=(x,y,w,h,d,c)=>b.box(x,y+h/2,berth,w,h,d,c)
 house(-51,deck,12,10,16,paper)
 for(let i=0;i<3;i++)house(-50.91,9.3+i*2.99,12.11,.819,16.22,marine)
 house(-52,17.55,11.9,1,21,navy)
 house(-52,18.55,11.69,1.629,20.64,haze)
 for(let i=-5;i<=5;i++)b.box(-46.12,19.373,berth+1.843*i,.211,1.697,.195,paper)
 house(-52,20.171,12.81,.754,21.52,paper)
 for(const [h,r,c] of [[deck,6,navy],[13.6,4.2,red],[17.78,1.47,coal]])
  b.cap(-62,h,berth,2.94,r,c,10)
 b.cap(-54,20.92,berth,.253,7.63,paper)
 house(-54,25.24,.473,.492,6.51,paper)
 b.cap(57,deck+.408,berth,.191,7.486,paper)
 for(const s of sides){
  b.box(-52,14.18,berth+s*9.101,6.52,1.984,2.152,signal)
  b.rod([57,15.308,berth],[50,deck+.18,berth+7*s],.076,cream,4)
  b.cap(s*61,deck,berth+6,.468,1.411,steel)
  b.rod([s*61,deck+1,berth+6],[s*68,4,-56],.168,cream,4)
 }
}

function crane(b,x,c){
 // Braced portals above the train tracks. The open channel between the
 // girders lets all four suspension cables run to the spreader.
 for(const s of sides){
  const leg=x+s*10,rail=x+s*5,post=x+s*7.86
  for(const z of [-25,-52]){
   b.box(leg,4.536,z,5.422,2.493,3.682,steel)
   b.rod([leg,5,z],[post,31,z],1.273,c,4)
   b.box(post,29.3,z,2.629,3.219,3.309,cream)
   b.box(x+s*6.529,31.289,z,4.914,1.3,3.15,c)
  }
  b.rod([leg,6,-25],[post,29.3,-52],.493,c,4)
  b.rod([leg,6,-52],[post,29.3,-25],.493,c,4)
  b.box(rail,32,-49,1.259,1.592,76,c)
  b.box(rail,36.348,-49,.642,.781,76,c)
  for(let j=0;j<22;j++){
   const a=j%2===0
   b.rod([rail,a?32.46:36.348,-87+j*76/22],[rail,a?36.348:32.46,-87+(j+1)*76/22],.283,c,4)
  }
  b.rod([rail,35.9,-51],[rail,56,-47],.974,c,4)
  b.rod([rail,36,-32],[rail,56,-47],.738,c,4)
  for(const z of [-86,-68,-13])b.rod([rail,36.291,z],[rail,55.729,-47],.188,steel,4)
  b.box(rail,56,-47,2.274,2.218,2.559,paper)
  b.cap(rail,57.103,-47,.469,.868,red,6)
 }
 for(const z of [-86,-51,-25,-12])b.box(x,36.377,z,10.451,.742,1.278,c)
 b.box(x,55.904,-47,10.089,1.34,1.508,c)
 b.box(x,35.829,-17,9.663,7.72,10.363,paper)
 b.box(x,36.786,-17,9.866,1.917,10.578,navy)
 b.box(x,40.061,-17,10.832,.813,11.388,c)
 b.box(x+8.336,29.714,-55,3.927,3.134,4.03,c)
 b.box(x+8.336,30.117,-55,4.118,1.354,4.282,marine)
}

// Concrete jetty to the last six metres of the street grid.
function road(b){
 const quay=grid(426,800)
 const end=Math.max(3,quay.level(422,832)-SEA)+.04
 const level=z=>3+(end-3)*Math.min(1,(z-58)/80)
 const slab=(a,d,x,w,h,c)=>{
  const p=(s,z,y)=>[x+s*w/2,level(z)+y,z]
  b.face([p(-1,d,h),p(1,d,h),p(1,a,h),p(-1,a,h)],c)
  if(w<1)return
  const base=h?0:-1.6
  for(const s of sides){
   const wall=[p(s,a,base),p(s,d,base),p(s,d,h),p(s,a,h)]
   b.face(s>0?wall.reverse():wall,c)
  }
 }
 for(const [a,d] of [[58,138],[138,144]]){
  slab(a,d,0,15,0,asphalt)
  for(const s of sides){
   slab(a,d,6*s,3,.175,haze)
   b.rod([6.9*s,level(a)+1,a],[6.9*s,level(d)+1,d],.17,gold,5)
  }
 }
 // Close the exposed sill at the landward end and return the rails.
 b.box(0,end-.804,143.84,14.995,1.591,.32,steel)
 for(const s of sides)b.cap(s*6.9,end+.137,143.84,.157,.969,navy,5)
 for(let z=60;z<137;z+=7)slab(z,z+3.5,0,.276,.04,paper)
 for(const s of sides)for(let z=58;z<143;z+=5){
  b.cap(s*6.9,level(z)+.137,z,.137,.969,navy,5)
  if((z-58)%20===0)b.cap(s*5,-3,z,1.533,level(z)+2.498,steel)
 }
}

// Painted traffic lanes, striped keep-clear corners and wheel stops.
function markings(b){
 const stripe=(x,z,w,d,c,rake=0)=>{
  const u=x-w/2,v=z-d/2
  b.face([[u,3.051,v+d],[u+w,3.051,v+d],[u+w+rake,3.051,v],[u+rake,3.051,v]],c)
 }
 b.box(0,2.963,42.5,148,.124,11,asphalt)
 for(const [z,d] of [[20.003,33.993],[52.998,9.992]])b.box(0,2.961,z,8.925,.139,d,asphalt)
 for(const s of sides){
  for(const x of [10,23.644,37.288,50.932,64.576]){
   stripe(x*s,7.736,11.353,.512,paper)
   stripe(x*s,31.346,11.353,.512,paper)
  }
  for(let i=0;i<24;i++)stripe(74.317*s,-53.86+i*4.64,1.738,2.061,i%2?navy:gold,.973*s)
  for(const x of [50,65]){
   for(const z of [-38.071,-22.81])stripe(x*s,z,13.002,.563,navy)
   stripe((x-6.502)*s,-30.439,.546,14.738,navy)
  }
  // High-visibility stripes on the fenders.
  for(let j=0;j<5;j++){
   const z=j*22-44
   b.box(76.642*s,2.814,z,.713,2.533,3.112,navy)
   b.box(76.656*s,3.659,z,.687,.414,3.187,gold)
  }
  for(let j=0;j<9;j++)stripe(9.6*s,-46.495+4.747*j,1.718,2.212,gold,-.794*s)
 }
 for(const z of [8,19,30,53])stripe(0,z,.388,5.137,paper)
}

function yard(b){
 b.box(0,.381,0,154,5.238,116,concrete)
 b.box(0,2.454,0,153.992,.887,116.15,haze)
 for(const s of sides){
  for(let i=0;i<5;i++){
   const x=s*(12+i*13.644)
   for(let j=0;j<5;j++){
    const count=1+(i*7+j*11+(s+1))%4
    for(let k=0;k<count;k++)container(b,x,3+k*high,15+j*3,
     cargo[(i*4+j*5+k*7+s+2)%9],j===0||j===4)
   }
  }
  for(const z of [-5,37,48])b.box(s*41,3.03,z,66,.062,.386,gold)
  for(let j=0;j<10;j++)b.box(s*(11+j*6.6),3.021,42.5,3.297,.077,.326,paper)
  for(const x of [51,65])for(let j=0;j<4;j++){
   const h=1+((x+j)%3)
   for(let k=0;k<h;k++)container(b,s*x,3+k*high,-35+j*3,cargo[(k+x+3*j)%9],j===0)
  }
 }
 for(let x=-70;x<=70;x+=10){
  b.box(x,1.571,-58.163,2.3,3.533,.847,coal)
  b.box(x,3.126,-56.663,5.269,.269,1.052,gold)
 }
 for(const x of [-68,68]){
  b.cap(x,3,-56,.492,1.148,steel)
  b.cap(x,4.104,-56,.767,.294,gold)
 }
 for(const z of [-52,-25])b.box(0,3.154,z,88,.31,1.542,navy)
 // A striped cradle shows the landing spot even while the lift is at sea.
 b.box(28,3.143,-33,13.3,.287,3.748,coal)
 for(let i=-5;i<=5;i++)b.box(28+i*1.164,3.298,-33,.47,.026,3.485,gold,.187)
 markings(b)
 road(b)
}

function lift(root){
 const cart=prop('Trolley')
 cart.box(0,33.304,0,11.184,1.224,3.25,steel)
 cart.box(0,34.121,0,6.918,.588,2.773,gold)
 const cables=prop('Four falls'),sling=prop('Spreader')
 for(const s of sides){
  sling.box(3.76*s,3.167,0,.699,.659,2.705,coal)
  for(const z of [-.968,.968])cables.box(3.76*s,.5,z,.137,1,.137,coal)
 }
 sling.box(0,3.153,0,12.338,.619,1.557,gold)
 container(sling,0,0,0,signal,true)
 const carriage=cart.finish(),ropes=cables.finish(),load=sling.finish()
 root.add(carriage,ropes,load)
 return time=>{
  // Out and back. Stop at each end before reversing the winch.
  const t=13-Math.abs(13-time%26)
  const z=-33+(berth+33)*ease(clamp((t-4)/5))
  const y=3.311+(19-3.311)*ease(clamp((t-.5)/3.5))-(19-deck-2.831)*ease(clamp((t-9)/3.5))
  carriage.position.set(28,0,z)
  load.position.set(28,y,z)
  ropes.position.set(28,y+3.45,z)
  ropes.scale.y=32.713-ropes.position.y
 }
}

export function port(root,b){
 yard(b)
 ship(b)
 crane(b,-17,signal)
 crane(b,28,gold)
 const hoist=lift(root),patrol=pilot(root)
 const play=time=>{hoist(time);patrol(time)}
 play(0)
 return play
}
