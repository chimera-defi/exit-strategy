import {TAU,red,paper,coal} from '../art.js'

const {sin,cos}=Math
const teal=0x11615e,copper=0x46b899,brick=0xb64c2e,sand=0xf0af5c,stone=0xffdb94,gold=0xffbe29
const around=(x,z,a,r,y)=>[x+r*sin(a),y,z+r*cos(a)]

// The visitor pavilion has eight shaded ticket windows and a striped tent roof.
function pavilion(b,x,z){
 const at=(a,r,y)=>around(x,z,a,r,y)
 b.cap(x,.22,z,5.6,.59,brick,8)
 b.cap(x,.81,z,5.1,1.35,teal,8)
 b.cap(x,2.16,z,5.35,.35,stone,8)
 b.cap(x,2.51,z,4.87,2.8,coal,8)
 b.cap(x,5.31,z,6.65,.45,teal,8)
 for(let i=0;i<8;i++){
  const a=i*TAU/8,t=a+TAU/8
  b.rod(at(a,5,2.39),at(a,5,5.5),.29,paper,5)
  b.box(...at((a+t)/2,4.58,4.83),2.71,.56,.18,gold,(a+t)/2)
  b.face([at(a,6.65,5.76),at(t,6.65,5.76),at(t,1.05,9.3),at(a,1.05,9.3)],i%2?paper:red)
 }
 b.cap(x,9.3,z,1.11,1.2,gold,8,.35)
 b.rod([x,10,z],[x,15,z],.14,teal)
 const flag=[[x,15,z],[x,12,z],[x+5,14,z]]
 b.face(flag,red)
 b.face(flag.reverse(),red)
}

function fountain(b,x,z){
 b.cap(x,.23,z,6.55,1.34,teal,16)
 b.cap(x,1.57,z,6.76,.39,stone,16)
 b.cap(x,1.96,z,6.1,.08,0x39cbe9,16)
 b.cap(x,2.04,z,1.91,2.11,copper,8,.76)
 b.cap(x,4.15,z,.76,1.34,stone,12,3.54)
 for(let i=0;i<8;i++){
  const p=(r,y)=>around(x,z,i*TAU/8,r,y)
  b.rod(p(3.35,5.47),p(4,4.65),.23,0xa9f7fe,4)
  b.rod(p(4,4.65),p(4.62,2),.23,0x62dbed,4)
 }
}

function tree(b,x,z,h){
 b.rod([x,.25,z],[x,.53*h,z],.34,0x643e34,5)
 b.cap(x,h*.34,z,h*.14,h*.31,0x166c50,6,h*.29)
 b.cap(x,h*.65,z,h*.29,h*.35,h>9?0x49a644:0x8dbd39,6,h*.09)
}

function lamp(b,x,z){
 b.rod([x,.12,z],[x,6,z],.15,teal,5)
 b.cap(x,5.8,z,.41,1.16,0xfff9bb,5,.79)
 b.cap(x,6.96,z,.89,.53,teal,5,.16)
}

// A pair of garden courts link the cross streets to the home-plate steps.
export function concourse(b){
 b.box(0,.09,51,25,.1,15,stone)
 for(let i=0;i<4;i++)b.box(0,.27+i*.24,50.35-i*1.25,22-i*1.42,.25,1.26,i%2?paper:sand)
 b.box(0,.66,45.91,16.9,1.08,1.45,stone)
 for(const d of [-1,1]){
  const x=41*d,z=41
  // Pairs of curb points keep the path continuous even at the tight side gate.
  const path=[[0,47,0,57],[18,39,22,51],[39,18,51,22],[52,2,58.4,4],[54,-23,58.4,-23],[26,-53,31,-58.4],[0,-55,0,-58.4]]
  for(let i=1;i<path.length;i++){
   const point=(k,r,y)=>{
    const [a,c,u,v]=path[k]
    return [d*(a+r*(u-a)),y,c+r*(v-c)]
   }
   for(const [w,y,color] of [[0,.06,stone],[.12,.105,sand]]){
    const quad=[point(i-1,w,y),point(i-1,1-w,y),point(i,1-w,y),point(i,w,y)]
    b.face(d>0?quad:quad.reverse(),color)
   }
  }
  b.box(d*46,.118,z,24.9,.088,7.6,sand)
  b.box(x,.112,46,7.6,.078,24.9,sand)
  b.box(d*42.5,.128,42.5,6.2,.087,38,stone,d*TAU/8)
  for(const [r,y,c] of [[15,.18,stone],[13.8,.22,brick],[12.6,.26,sand],[8.2,.3,paper]]){
   for(let i=0;i<32;i++)b.face([[x,y,z],around(x,z,i*TAU/32,r,y),around(x,z,(i+1)*TAU/32,r,y)],c)
  }
  if(d===1)pavilion(b,x,z)
  else fountain(b,x,z)
  // Two crescent planters leave a straight diagonal through to the ballpark.
  for(const sign of [-1,1]){
   const at=(a,r,y)=>around(x,z,d*TAU/8+sign*TAU/4+a,r,y)
   for(let i=-4;i<4;i++){
    const a=i*.131,t=(i+1)*.131
    b.face([at(a,14,.22),at(t,14,.22),at(t,14,1.26),at(a,14,1.26)],teal)
    b.face([at(a,10,1.26),at(t,10,1.26),at(t,10,.22),at(a,10,.22)],brick)
    b.face([at(a,10,1.26),at(a,14,1.26),at(t,14,1.26),at(t,10,1.26)],0x5c9e33)
   }
   for(const a of [-.524,.524]){
    const face=[at(a,10,.22),at(a,14,.22),at(a,14,1.26),at(a,10,1.26)]
    b.face(a>0?face.reverse():face,stone)
    const [u,,v]=at(a,12,0)
    lamp(b,u,v)
   }
   // A low row of poppies at the feet of each pair of trees.
   for(let j=-3;j<=3;j++){
    const [u,,v]=at(j*.131,10.94,0)
    b.cap(u,1.26,v,.72,j%2?.61:.79,j%2?gold:red,5,.57)
   }
   for(const a of [-.26,.25]){
    const [u,,v]=at(a,12,0)
    tree(b,u,v,a<0?8:10)
   }
  }
  for(const [u,v,h] of [[18,54,10],[25,54,8],[54,25,9],[54,17,11],[53,-38,9],[49,-45,12],[44,-50,10],[38,-54,8]]){
   b.cap(d*u,.06,v,3.51,.49,0x549336,8,3.12)
   tree(b,d*u,v,h)
  }
  for(const [u,v,a] of [[21.5,52,0],[52,21.5,TAU/4],[49,-37,-d*TAU/8]]){
   const x=d*u
   b.box(x,.635,v,4.7,1.15,1.21,teal,a)
   b.box(x,1.29,v,5.3,.23,1.45,stone,a)
  }
  for(const [u,v] of [[11,51],[21,39],[39,21],[56,-29]])lamp(b,d*u,v)
 }
}
