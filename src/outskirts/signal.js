import * as T from 'three'
import {TAU,prop,place} from '../art.js'

const {sin,cos,PI,atan2}=Math
const red=0xe93824,vermilion=0xff5928,cream=0xfff1d6,ice=0xd6e9ea
const slate=0x284058,shade=0x16293d,amber=0xffb227,teal=0x228893
const steelBlue=0x879baa,glassBlue=0x125773
const angle=i=>atan2(.8,.6)+TAU*i/3
const radial=(i,r,y)=>[sin(angle(i))*r,y,cos(angle(i))*r]
const mix=(a,b,t)=>a.map((v,k)=>v+(b[k]-v)*t)
const tips=[166,158,154]

// The back antenna sits between the other two in silhouette from the city.
// The red bands change at the same levels on all three legs.
function mast(b){
 const stations=[[1.95,17.4],[14,15.2],[26,12.95],[38,10.72],[50,8.7],
  [62,7.15],[74,6.83],[86,8.82],[98,12.45],[110,18.26]]
 for(let i=0;i<3;i++){
  const [x,,z]=radial(i,17.4,0)
  b.cap(x,0,z,2.822,1.64,slate,8,2.3)
  b.cap(x,1.64,z,2.441,.774,cream)
  b.cap(x,2.414,z,1.727,.476,red)
  for(let j=1;j<stations.length;j++){
   const [y,r]=stations[j-1],[h,s]=stations[j]
   const color=j%2?red:cream
   const a=radial(i,r,y),c=radial(i+1,r,y)
   const d=radial(i,s,h),e=radial(i+1,s,h)
   b.rod(a,d,j>7?1.224:1.074,color,8)
   b.rod(d,e,.467,color,6)
   // Bring the opposing stays onto a common gusset at the crossing.
   const t=r/(r+s),mid=mix(a,e,t)
   b.rod(a,e,.283,color,5)
   b.rod(c,d,.283,j%2?vermilion:ice,5)
   b.cap(mid[0],mid[1]-.488,mid[2],.569,.976,color,6)
   if(j===1||j===4||j===7||j===9){
    const base=radial(i,s,h-.697),far=radial(i+1,s,h-.697)
    b.rod(base,far,.325,slate,5)
    b.rod(radial(i,s,h+1.232),radial(i+1,s,h+1.232),.114,cream,4)
    const count=Math.ceil(s*.5)
    for(let k=0;k<count;k++){
     const v=mix(d,e,k/count)
     b.cap(v[0],h,v[2],.098,1.33,cream,4)
    }
    b.cap(d[0],h-.793,d[2],1.791,1.289,slate,8)
    b.cap(d[0],h+.496,d[2],1.877,.247,amber,8)
   }
  }
  // Open outriggers carry three broadcast whips of different lengths.
  const [u,,v]=radial(i,18.26,0)
  const levels=[110.74,118,126,133,140,tips[i]-7,tips[i]]
  for(let j=0;j<6;j++){
   const y=levels[j],h=levels[j+1]
   const width=1.228-j*.153
   b.cap(u,y,v,width,h-y,j%2?red:cream,8,width-.128)
   if(j<4){
    b.cap(u,h-.368,v,width+.159,.361,slate,8)
    for(let n=0;n<3;n++){
     const a=angle(n)+.172
     const p=[u+width*sin(a),h-.978,v+width*cos(a)]
     const q=[u+width*sin(a),y+.861,v+width*cos(a)]
     b.rod(p,q,.234,j%2?vermilion:ice,4)
    }
   }
  }
  b.cap(u,tips[i],v,.417,.916,shade,8,.273)
  b.cap(u,tips[i]+.916,v,.236,1.022,red,6)
 }
 // The triangular service decks leave the sky visible through the waist.
 for(const [h,r] of [[14,15.2],[50,8.7],[86,8.82],[110,18.26]]){
  b.face([0,1,2].map(i=>radial(i,r,h+.209)),slate)
  b.face([2,1,0].map(i=>radial(i,r,h-.448)),shade)
  for(let i=0;i<3;i++)b.face([radial(i,r,h-.448),radial(i+1,r,h-.448),
   radial(i+1,r,h+.209),radial(i,r,h+.209)],cream)
  if(h>14){
   b.box(0,h+1.354,0,4.493,2.397,3.892,red)
   b.box(0,h+2.633,0,4.795,.213,4.226,cream)
   b.box(0,h+1.678,-1.972,3.843,.657,.151,shade)
  }
 }
 // Exposed feeder bundle and an access ladder up the city-facing edge.
 for(let j=1;j<stations.length;j++){
  const [y,r]=stations[j-1],[h,s]=stations[j]
  for(let i=0;i<3;i++){
   const at=(k,r,y)=>mix(radial(1,r,y),radial(2,r,y),.5+k/r)
   const a=at(i*.447-1.773,r,y),e=at(i*.447-1.773,s,h)
   b.rod(a,e,.165,i===0?amber:slate,5)
   if(i===2){
    const c=at(.145,r,y),d=at(.145,s,h)
    b.rod(c,d,.139,slate,5)
    for(let k=1;k<11;k++)b.rod(mix(a,e,k/11),mix(c,d,k/11),.062,steelBlue,4)
   }
  }
 }
}

// Concave, double-sided satellite reflector. Local +Z points at its feed.
function dish(b,x,y,z,yaw,pitch,r){
 const point=(u,v,w)=>{
  const f=r*(w*cos(pitch)-v*sin(pitch))
  return [x+r*u*cos(yaw)+f*sin(yaw),y+r*(w*sin(pitch)+v*cos(pitch)),z-r*u*sin(yaw)+f*cos(yaw)]
 }
 const n=14
 const rim=(i,s=1)=>point(s*sin(TAU*i/n),s*cos(TAU*i/n),s*s*.368)
 const o=point(0,0,0)
 for(let i=0;i<n;i++){
  const a=rim(i),d=rim(i+1),c=rim(i,.486),e=rim(i+1,.486)
  b.face([o,e,c],ice)
  b.face([c,e,d,a],cream)
  b.face([o,c,e],slate)
  b.face([a,d,e,c],steelBlue)
  b.rod(a,d,r*.031,cream,4)
 }
 const focus=point(0,0,.852)
 for(const i of [0,5,9])b.rod(rim(i),focus,r*.023,slate,4)
 b.rod(focus,point(0,0,.719),r*.097,amber,7)
}

function relay(b){
 for(const [i,y,r,p] of [[1,37,11,.2],[2,57,7.8,.26],[0,77,7.4,.51],[1,97,12.19,.41]]){
  const mount=radial(i,r+1.966,y)
  b.rod(radial(i,r,y),mount,.479,slate,7)
  dish(b,...mount,angle(i)+.222,p,2.865)
 }
 // Red-banded microwave drums for the short-haul radio link.
 for(const i of [1,2]){
  for(let j=0;j<2;j++){
   const y=89.248+j*3.771,r=9.9+j*1.12
   b.rod(radial(i,r,y),radial(i,r+2.863,y),1.276,steelBlue,12)
   b.rod(radial(i,r+2.331,y),radial(i,r+2.713,y),1.292,red,12)
   const end=radial(i,r+2.865,y)
   const at=k=>{
    const [x,h,z]=end
    const a=TAU*k/12
    return [x+1.276*cos(angle(i))*sin(a),h+1.276*cos(a),z-1.276*sin(angle(i))*sin(a)]
   }
   for(let k=0;k<12;k++)b.face([end,at(k+1),at(k)],cream)
  }
 }
}

function depot(b){
 b.box(0,.035,0,55.39,.067,55.39,0x8c9993)
 b.box(0,.078,-19.11,54.4,.045,10.8,slate)
 for(let j=-5;j<=5;j++)b.box(j*4.44,.111,-22.76,2.47,.041,.163,amber)
 b.box(-15.53,2.374,-14.884,17.33,4.668,8.526,0xebd2a4)
 b.box(-15.53,4.666,-14.884,18.18,.513,9.247,red)
 b.box(-15.53,4.966,-14.884,17.157,.143,8.718,steelBlue)
 b.box(-15.53,3.868,-19.497,17.071,.351,1.721,shade)
 for(let j=0;j<5;j++){
  const x=-22.343+3.36*j
  b.box(x,2.176,-19.213,2.688,1.751,.16,glassBlue)
  b.box(x,2.176,-19.369,.137,2.061,.193,cream)
  b.box(x,1.272,-19.347,2.889,.163,.383,cream)
 }
 b.box(-16.123,1.656,-19.474,2.651,3.186,.152,teal)
 for(const z of [-17,-14,-11.99])b.box(-24.234,2.228,z,.249,1.479,1.361,glassBlue)
 for(const x of [-21.335,-17.598]){
  b.box(x,5.575,-15,2.78,1.13,3.205,slate)
  for(let j=-2;j<=2;j++)b.box(x+j*.458,6.192,-15,.263,.173,2.817,ice)
 }
 b.cap(-10.56,5.031,-15.27,.138,6.96,red)
 for(let j=0;j<5;j++)b.box(-10.56,11.77-j*.655,-15.27,1.35+.53*j,.104,.104,cream)
 b.cap(-19,.071,17,5.9,.87,cream,16)
 b.cap(-19,.941,17,3.856,2.015,slate,12,2.539)
 b.cap(-19,2.956,17,2.769,.323,amber,12)
 b.cap(-19,3.279,17,.83,4.833,steelBlue,8)
}

export function signal(root,b){
 mast(b)
 relay(b)
 depot(b)
 const receiver=prop('Listening to the bay')
 dish(receiver,0,0,0,0,0,5.79)
 const antenna=place(root,receiver.finish(),-19,8.1,17)
 const warning=new T.InstancedMesh(new T.SphereGeometry(.83,8,5),
  new T.MeshBasicMaterial({color:0xff2b10,toneMapped:false}),3)
 for(let i=0;i<3;i++)warning.setMatrixAt(i,new T.Matrix4().makeTranslation(...radial(i,18.26,tips[i]+.956)))
 root.add(warning)
 const turn=t=>{
  antenna.rotation.set(-.547-.166*sin(.537*t),angle(0)+PI+.866*sin(.322*t),0,'YXZ')
  const light=Math.max(0,cos(TAU*t*.613))**12
  warning.material.color.setRGB(.86+.14*light,.024+.68*light,.006+.27*light)
 }
 turn(0)
 return turn
}
