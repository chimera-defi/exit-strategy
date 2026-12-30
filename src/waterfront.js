import * as T from 'three'
import {brass,coal,red,paper,steel,prop,TAU,texture,quad,place,faceSign} from './art.js'
import {ground,generator,END} from './course.js'
import {silhouette} from './horizon.js'

const {sin,cos,PI}=Math
const plaster=0xffd998,brick=0xc77550,copper=0x26766d,shade=0x205658,gold=0xfeb848
const X=53,Z=-1058,Y=14.06

function arcades(b,sign){
 const z=Z+sign*7.54
 for(let j=-5;j<=5;j++){
  const x=X+j*5.22
  b.box(x,2.7,z,4.76,5.1,.26,0x15313e)
  b.box(x,1.9,z+sign*.16,3.98,3.71,.12,0x41737c)
  for(const n of [-1,0,1])b.box(x+n*1.35,1.92,z+sign*.24,.12,3.84,.16,shade)
  for(const n of [1.01,2.96,3.87])b.box(x,n,z+sign*.23,4.22,.114,.21,shade)
  const p=t=>[x+2.17*cos(t),3.12+2.01*sin(t),z+sign*.29]
  for(let n=0;n<8;n++){
   const a=p(n*PI/8),d=p((n+1)*PI/8)
   b.rod(a,d,.159,paper,4)
   const crown=[a,[a[0],5.42,a[2]],[d[0],5.42,d[2]],d]
   b.face(sign>0?crown:crown.reverse(),plaster)
  }
  for(const n of [-1,1]){
   b.box(x+n*2.365,2.07,z+sign*.19,.45,4.48,.61,plaster)
   b.box(x+n*2.365,.54,z+sign*.19,.55,.88,.69,brick)
   b.box(x+n*2.365,3.11,z+sign*.25,.59,.22,.85,paper)
  }
 }
 b.box(X,5.47,z+sign*.19,58.4,.33,.79,paper)
 b.box(X,5.74,z+sign*.19,58.4,.24,.89,copper)
 b.box(X,5.92,z,58.6,.18,1.16,gold)
}

// A glass barrel vault, clock tower and two low copper roofs. The divider
// strips in the vault catch the sun when flying in either direction.
function terminal(b){
 b.box(X,.036,Z,65.1,.48,30.96,0xab9a87)
 b.box(X,.28,Z,61.4,.39,19.1,plaster)
 b.box(X,3.04,Z,57.4,5.52,14.99,brick)
 for(const f of [-1,1]){
  arcades(b,f)
  const r=t=>[Z+7.61*f*cos(t),5.86+3.83*sin(t)]
  for(let j=0;j<7;j++){
   const [z0,y0]=r(PI*j/14),[z1,y1]=r(PI*(j+1)/14)
   for(let i=0;i<16;i++){
    const x0=X-29+3.625*i,x1=x0+3.625
    const pts=[[x0,y0,z0],[x1,y0,z0],[x1,y1,z1],[x0,y1,z1]]
    const c=j<2?(i%2?copper:0x287a70):(i+j)%3?0x5ca7a0:0x408783
    b.face(f>0?pts:pts.reverse(),c)
    b.rod([x0,y0,z0],[x0,y1,z1],.072,shade,4)
   }
   for(const u of [-1,1]){
    const x=X+u*29
    b.rod([x,y0,z0],[x,y1,z1],.143,plaster,4)
    const panel=[[x,5.76,z0],[x,5.76,z1],[x,y1,z1],[x,y0,z0]]
    b.face(u*f>0?panel:panel.reverse(),0x28717a)
    b.box(x,3.44,(z0+z1)*.5,.19,4.96,Math.abs(z0-z1)+.03,(j%2)?plaster:shade)
   }
  }
  for(let j=0;j<2;j++)b.box(X,5.9,Z+f*(7-j*.47),58.61,.39,.51,j?shade:copper)
  for(let j=0;j<7;j++){
   const x=X+f*(6.28+j*3.48)
   b.box(x,.57,Z+9.1,1.82,.38,.38,paper)
   b.cap(x,.58,Z+9.07,.2,1.04,copper,6)
  }
 }
 b.box(X,9.76,Z,58.6,.27,.54,shade)
 b.box(X,10.01,Z,8.52,12.86,8.52,plaster)
 for(const f of [-1,1])for(const t of [-1,1]){
  b.box(X+f*3.94,12.76,Z+t*3.94,.97,8.45,.97,paper)
  b.box(X+f*3.94,17.29,Z+t*3.94,1.14,1.63,1.14,copper)
  b.cap(X+f*3.94,18.1,Z+t*3.94,.64,1.11,brass,6,.06)
 }
 for(const [y,w,h,c] of [[10.5,9.49,.54,brick],[10.9,9.31,.33,paper],[16.97,9.53,.39,brick],
  [17.36,9.74,.44,paper],[17.71,8.92,.31,shade],[18.14,7.63,.69,copper]])b.box(X,y,Z,w,h,w,c)
 b.cap(X,18.3,Z,4.83,3.45,copper,8,1.17)
 b.cap(X,21.73,Z,1.31,.35,gold,8)
 b.cap(X,22.07,Z,.35,1.83,gold,8,.048)
}
function clock(root){
 const hours=prop('Hour'),mins=prop('Minute')
 hours.box(0,.71,0,.235,2.11,.082,coal)
 mins.box(0,.98,0,.11,2.96,.082,red)
 mins.rod([0,0,-.24],[0,0,.19],.212,brass,10)
 const hour=hours.finish(),minute=mins.finish()
 const dial=texture(512,512,c=>{
  c.translate(256,256)
  for(const [r,color] of [[255,'#243236'],[241,'#ea9f42'],[230,'#613c31'],[224,'#fff5cd']]){
   c.fillStyle=color;c.beginPath();c.arc(0,0,r,0,TAU);c.fill()
  }
  c.fillStyle='#15334a'
  for(let i=0;i<60;i++){
   c.fillRect(i%5?-1.5:-5.5,-216,i%5?3:11,i%5?11:35)
   c.rotate(TAU/60)
  }
  c.textAlign='center';c.font='italic 900 29px Barlow'
  c.fillText('RUNWAY',0,-93)
 })
 const plate=quad(5.58,5.58,new T.MeshBasicMaterial({map:dial,alphaTest:.5}))
 const sides=[]
 for(let i=0;i<4;i++){
  const yaw=i*PI/2
  const side=place(root,new T.Group(),X+sin(yaw)*4.29,Y,Z+cos(yaw)*4.29,yaw)
  const a=place(side,hour.clone(),0,0,.08),b=place(side,minute.clone(),0,0,.17)
  side.add(plate.clone())
  sides.push([a,b])
 }
 return t=>{
  for(const [a,b] of sides){
   a.rotation.z=-TAU*(10/12+t/720)
   b.rotation.z=-TAU*(t/60)
  }
 }
}

function cargo(b){
 const palette=[0xcc453c,0x39949b,0xedad42,0x355876,0x1c7974,0xe45b2a,0xf1dfbb]
 const rng=generator(9876)
 for(let row=0;row<8;row++){
  const z=-1045-row*5.76
  if(row===4)continue
  for(let j=0;j<6;j++){
   if(j===1||j===0&&row>=6||rng()<.22)continue
   const x=-29-j*13.9
   const stack=1+Math.floor(rng()*3)
   for(let n=0;n<stack;n++){
    const y=n*2.73+1.35,c=palette[Math.floor(rng()*palette.length)]
    b.box(x,y,z,11.76,2.69,3.66,c)
    for(const f of [-1,1]){
     b.box(x+f*5.64,y,z,.16,2.73,3.74,steel)
     b.box(x+f*5.93,y,z,.1,2.47,.15,steel)
     b.box(x,y+1.35,z+f*1.68,11.77,.096,.18,c)
     for(const k of [-1,1])b.box(x+f*5.91,y,z+k*1.33,.15,2.43,.09,paper)
    }
    if(n===stack-1){
     b.box(x-3.68,y,z+1.84,2.63,.72,.034,paper)
     for(let k=0;k<8;k++)b.box(x-4.61+k*1.32,y+1.373,z,.174,.057,3.15,c)
    }
   }
  }
 }
 for(const x of [-39.8,-47.6,19.3,87.6]){
  for(let i=0;i<11;i++)b.box(x,.022,-1036-i*5.2,.19,.027,3.94,gold)
 }
 for(const z of [-1066,-1070])b.box(-64,.019,z,88,.027,.17,paper)
}

function forklift(){
 const b=prop('Freight lift')
 b.box(0,.714,0,2.19,1.183,3.57,0xffb514)
 b.box(0,1.17,0,2.24,.28,3.58,steel)
 b.box(0,1.61,.29,1.14,.79,1.22,coal)
 for(const f of [-1,1]){
  b.box(f*.66,1.97,-1.92,.216,3.98,.28,steel)
  b.box(f*.66,.53,-2.87,.32,.16,2.11,coal)
  for(const t of [-1,1]){
   b.box(f*.86,1.87,t*1.32,.19,2.12,.154,brass)
   b.rod([f*.99,.57,t*1.17],[f*1.334,.57,t*1.17],.51,coal,8)
  }
 }
 b.box(0,2.93,0,2.2,.22,2.96,brass)
 b.cap(0,3.05,.166,.23,.26,red,8)
 b.box(0,1.55,-3.04,2.36,1.91,1.79,0xc18750)
 for(const f of [-1,1])b.box(.77*f,1.55,-3.04,.132,1.954,1.8,paper)
 return b.finish()
}

export function waterfront(scene){
 const b=prop('Ferry building and container yard')
 for(const f of [-1,1]){
  b.box(f*64,-.183,-1061,92,.31,60,0x6a6b75)
  b.box(f*64,-.012,-1032.8,92,.061,.55,0xd78c44)
 }
 terminal(b);cargo(b)
 const bell=b.finish()
 bell.position.y=ground(END)
 scene.add(bell)
 const far=silhouette(scene,bell)
 const tick=clock(bell)
 const car=place(bell,forklift(),-43.7,0,-1065)
 const sign=faceSign('LAST CALL   •   FERRY 09','#155354','#ffebc1',21,1.36,{height:78,width:960,line:true})
 place(bell,sign,37.31,7.22,Z+7.48)
 place(bell,sign.clone(),68.41,7.22,Z-7.48,PI)
 return (t,s)=>{
  const distance=Math.abs(s-1061)
  bell.visible=distance<256;far.visible=!bell.visible&&distance<763
  if(!bell.visible)return
  tick(t)
  car.position.z=-1062-19.83*sin(t*.51)
 }
}
