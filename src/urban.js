import * as T from 'three'
import {ground,generator,END} from './course.js'
import {V,texture,prop,faceSign,quad,place,brass,steel,red,coal,paper,TAU} from './art.js'

function leafTexture(g,w,h,rng){
 const half=w*.5
 for(let row=0;row<85;row++){
  const t=(row+.5)/85, y=h*.97-t*h*.93
  const dx=half*(Math.sin(Math.PI*t)**.66)*(.63+rng()*.3)
  for(const s of [-1,1]){
   const u=dx*(.82+.17*rng()),a=rng()*.53+.4
   g.beginPath();g.moveTo(half-2*s,y+6)
   g.quadraticCurveTo(half+s*u*.65,y-h*.11*t,half+s*u,y-u*a)
   g.quadraticCurveTo(half+s*u*.63,y-h*.085*t,half+1*s,y-4)
   g.fillStyle='hsl('+(64+rng()*46)+', '+(34+rng()*27)+'%, '+(24+30*t+rng()*12)+'%)'
   g.fill()
  }
 }
 g.fillStyle='#799d38';g.beginPath();g.moveTo(half-3,h);g.lineTo(half,0);g.lineTo(half+3,h);g.fill()
}
let fronds
function palm(top,at,height,rng){
 if(!fronds){
  const r=generator(399)
  const map=texture(256,512,(g,w,h)=>leafTexture(g,w,h,r))
  fronds=new T.MeshLambertMaterial({map,alphaTest:.49,side:T.DoubleSide,vertexColors:true})
 }
 for(let i=0;i<17;i++){
  const a=TAU*(i+rng()*.3)/17
  const lift=.13+rng()*1.94,reach=1.46+rng()*2.78
  const points=[]
  for(let j=0;j<=5;j++){
   const t=j/5
   const x=at[0]+Math.cos(a)*t*reach,y=height+t*(1.9+lift*1.25-(3.4-lift*.45)*t),z=at[1]+Math.sin(a)*t*reach
   for(const f of [-1,1])points.push([x+f*.7*Math.sin(a),y+f*t*.2,z-f*.7*Math.cos(a)])
  }
  top.add(points,.59+.38*rng())
 }
}
function leafBuffer(){
 const xyz=[],rgb=[],uv=[],tri=[]
 function add(points,val){
  const k=xyz.length/3,rows=points.length/2-1
  points.forEach(([x,y,z],i)=>{
   const t=Math.floor(i/2)/rows
   xyz.push(x,y,z);uv.push(i%2,t)
   const v=val*(.58+.58*t)
   rgb.push(v,v,v*.95)
   if(i%2===0&&t<1)tri.push(k+i,k+i+1,k+i+2,k+i+2,k+i+1,k+i+3)
  })
 }
 function mesh(){
  if(!tri.length)return null
  const g=new T.BufferGeometry()
  for(const [a,d,n] of [['position',xyz,3],['uv',uv,2],['color',rgb,3]])g.setAttribute(a,new T.Float32BufferAttribute(d,n))
  g.setIndex(tri);g.computeVertexNormals()
  const m=new T.Mesh(g,fronds)
  m.castShadow=true;m.receiveShadow=true
  return m
 }
 return {add,mesh}
}
function curb(b,x,s,rng,leaf,style){
 const y=ground(s)+.16,sign=Math.sign(x),z=-s
 b.box(x,y+.045,z,1.52,.11,1.57,0x44332a)
 for(const i of [-1,1]){
  b.box(x+i*.82,y+.13,z,.135,.32,1.73,0x8e836b)
  b.box(x,y+.13,z+i*.82,1.65,.32,.135,0xc0ad8e)
 }
 const h=(style==='financial'?7.3:4.9)+rng()*3.5
 const a=[x,y,z],u=[x+.24*sign,y+.6*h,z+.24],v=[x-.33*sign,y+h,z+.56]
 b.rod(a,u,.21,0x705038,8);b.rod(u,v,.164,0x75563a,7)
 for(let i=0;i<h-.8;i+=.28){
  const pt=i<h*.6?a:u,next=i<h*.6?u:v,t=i<h*.6?i/(.6*h):(i/h-.6)/.4
  // Match each trunk's lean and radial division. The wood already
  // occupies the inside of a band, so its open ends need no faces.
  const at=d=>pt.map((v,k)=>v+(next[k]-v)*(t+d/(next[1]-pt[1])))
  const lower=pt===a
  b.rod(at(0),at(.055),lower?.218:.174,0x553820,lower?8:7)
 }
 b.cap(v[0],v[1]-.6,v[2],.24,.75,0x505329,8,.35)
 palm(leaf,[v[0],v[2]],v[1],rng)
}
function signal(b,dir,s){
 const x=dir*10.4,y=ground(s),z=-s
 b.cap(x,y,z,.22,.52,steel)
 b.cap(x,y,z,.104,6.65,0x415058)
 b.rod([x,y+6.6,z],[x-dir*7,y+6.2,z],.085,steel)
 b.rod([x,y+5.25,z],[x-dir*3.3,y+6.39,z],.058,steel)
 for(const off of [1.01,6.18]){
  const a=x-dir*off
  b.box(a,y+5.62,z,.57,1.44,.32,coal)
  for(let i=0;i<3;i++){
   const c=i===2?0x4eedad:0x60473a
   const h=y+6.05-.425*i
   b.box(a,h,z+.19,.325,.31,.06,c)
   b.box(a,h+.19,z+.27,.46,.05,.22,steel)
  }
 }
}
function pole(b,x,s,height){
 const y=ground(s)+.15,d=Math.sign(x)
 b.rod([x,y,-s],[x,y+height,-s],.144,0x664332,9)
 for(let i=0;i<3;i++){
  const z=-s+.22*i
  b.box(x,y+height-.5-i*.43,z,2.4,.109,.13,0x543a30)
  for(const f of [-1,1])b.cap(x+f*.91,y+height-.45-i*.43,z,.079,.186,0x39464d)
 }
 b.rod([x,y+5.2,-s],[x-d*1.6,y+6.1,-s],.057,steel)
 b.box(x-d*1.86,y+6.14,-s,.94,.18,.3,steel)
 b.box(x-d*1.86,y+6.02,-s,.61,.09,.26,0xfff7ce)
}
function wire(b,a,c,slack,r=.021){
 let prev=a
 for(let i=1;i<=9;i++){
  const t=i/9,pt=a.map((v,j)=>v+(c[j]-v)*t)
  pt[1]-=4*t*(1-t)*slack
  b.rod(prev,pt,r,0x202732,3)
  prev=pt
 }
}
const names=['VISTA','PAPER','CASTRO','RISK','HAYES','SUNSET','HATCH','MISSION','ANGEL','BRYANT','TOWNSEND','FREMONT','SPEAR','KING','BRANNAN','FERRY','PIER 9']
export function streets(index,style,rng){
 const s=index*64,b=prop('Power & light'),leaf=leafBuffer()
 for(const f of [-1,1]){
  const x=f*10.64
  for(const k of [18,43])curb(b,x,s+k+rng()*4,rng,leaf,style)
  for(const k of [13,36]){
   const z=s+k,h=8.84
   pole(b,x,z,h)
   if(index===16&&k===36)continue
   const end=k===13?s+36:s+77
   for(const i of [-1,1])wire(b,[x+.91*i,ground(z)+h-.16,-z],[x+.91*i,ground(end)+h-.16,-end],1.22)
  }
  if(index!==16&&(index%2===0||index>=10))signal(b,f,s+55.83)
  for(let j=0;j<3;j++){
   const z=s+16+16*j,y=ground(z)
   b.cap(f*9.94,y,-z,.074,.83,steel)
   b.box(f*9.94,y+.99,-z,.29,.45,.247,0x61717a)
   b.box(f*9.94,y+1.01,-z+.133,.22,.24,.036,coal)
   b.box(f*9.94,y+1.164,-z+.135,.14,.037,.046,0x64b471)
  }
 }
 for(const v of [13,36]){
  const y=ground(s+v)+8.61
  wire(b,[-10.6,y,-s-v],[10.6,y,-s-v],1.52,.024)
  if(index%3===2){
   for(let j=-10;j<=10;j++){
    const h=y-1.52*(1-(j/10.6)**2)
    const col=[0xfcd751,0xfa623a,0x34bed1,0xfdf0d3][(j+11)%4]
    b.face([[j-.32,h+.07,-s-v],[j+.16,h-.72,-s-v+.08],[j+.32,h-.1,-s-v]],col)
   }
  }
 }
 const o=b.finish(),l=leaf.mesh()
 if(l)o.add(l)
 if(index===16)return o
 const tx=faceSign(names[index]+'  ST','#126049','#fcf2d8',3.65,.7,{line:true})
 place(o,tx,6.79,ground(s+56)+6.04,-s-55.62)
 return o
}
