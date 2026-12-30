import {TAU,prop,place,brass,steel,paper,radial,billboard} from './art.js'
import {globe,disc,arc} from './metal.js'

const {sin,cos,PI}=Math
const teal=0x315e58,malachite=0x326b62,stone=0xb68862,night=0x14283b
const jade=0x47968a,ivory=0xf0dcb0,copper=0xac592d,gold=0xfbc252,azure=0x3eafbb

function cupola(b,x,y,z,r,h,major){
 const n=major?32:16,k=major?8:5
 for(const [dy,w,c] of [[-.19,.43,teal],[.17,.1,gold]])b.cap(x,y+dy,z,r*1.024,w,c,n)
 globe(b,x,y+.226,z,r,h,r,[teal,malachite,0x498475,malachite],n,k,true)
 for(let j=0;j<n/2;j++){
  const a=j*TAU*2/n
  arc(b,t=>{
   const u=t*PI/2
   return [x+r*1.009*cos(u)*sin(a),y+.229+h*1.003*sin(u),z+r*1.009*cos(u)*cos(a)]
  },k,major?.083:.057,j%4?jade:brass,5)
 }
 b.cap(x,y+h+.166,z,r*.124,.28,teal,12,r*.071)
 b.cap(x,y+h+.422,z,.111,major?1.46:.73,brass,8,.042)
 globe(b,x,y+h+(major?1.869:1.217),z,.236,.253,.236,gold,9,4)
}

function refractor(root){
 const tube=prop('The brass refractor')
 // A truncated sunshade, flanges, truss rods and a finder scope on the side.
 for(const [z,r,d,c] of [
  [-2.66,1.66,4.87,steel],[.116,1.348,2.52,copper],[2.043,1.428,2.56,brass],
  [4.23,1.501,2.075,gold],[6.419,1.63,2.39,copper],
  [7.985,1.809,1.011,steel],[8.52,1.954,.359,gold],[8.78,1.695,.199,night],
  [8.91,1.453,.14,0x266781],[9.004,1.298,.062,0x2299a7]
 ])disc(tube,0,0,z,r,d,c,24)
 for(const [z,r] of [[0,1.58],[1.56,1.536],[3.72,1.669],[5.393,1.703],[7.344,1.804],[8.001,1.881]]){
  disc(tube,0,0,z,r,.165,ivory,24)
 }
 for(let i=0;i<8;i++){
  const a=TAU*i/8
  tube.rod([1.51*cos(a),1.51*sin(a),1.6],[1.68*cos(a),1.68*sin(a),7.327],.053,steel)
 }
 for(const i of [1.73,3.54])tube.box(-1.221,1.165,i,.223,1.125,.227,steel)
 disc(tube,-1.23,1.832,2.854,.294,4.21,teal,12)
 disc(tube,-1.23,1.832,4.92,.337,.181,brass,12)
 disc(tube,.465,.604,9.049,.312,.061,paper,12)
 const mount=place(root,tube.finish(),0,14.27,-6.79)
 const glint=place(mount,billboard(radial(0x74ffff,.8,true),0,0,0,1),.47,.626,9.147)
 return t=>{
  mount.rotation.order='YXZ'
  mount.rotation.y=.262+1.013*sin(t*.267)
  mount.rotation.x=-.48-.171*cos(t*.534)
  glint.scale.setScalar(1.42+3.683*Math.max(0,cos(mount.rotation.y))**41)
 }
}

function orrery(root,b,x,kit){
 const z=-2.921
 b.cap(x,.074,z,2.744,.286,stone,16)
 b.cap(x,.314,z,2.512,.192,teal,16,2.36)
 b.cap(x,.479,z,1.204,.371,brass,12,.475)
 b.cap(x,.785,z,.404,1.791,steel,12,.183)
 globe(b,x,2.72,z,.572,.572,.572,gold)
 kit.glow(x,2.786,z+.536,1.29,0xffcb74)
 const track=prop('Planetarium')
 for(const [r,tilt,c,a] of [[1.63,.32,azure,0],[2.209,-.376,0xeb6047,3.95]]){
  const ring=t=>[r*cos(t),r*sin(t)*sin(tilt),r*sin(t)*cos(tilt)]
  arc(track,t=>ring(t*TAU),24,.037,brass,4)
  globe(track,...ring(a),.313,.313,.313,c)
  track.rod([0,0,0],ring(a),.051,steel)
 }
 const ball=place(root,track.finish(),x,2.72,z)
 return t=>{ball.rotation.y=Math.sign(x)*t*.735}
}

function doors(b,kit){
 // Glass leaves, a sunrise fanlight and an equatorial dial over the arch.
 b.box(0,3.669,-2.889,3.853,4.729,.353,teal)
 for(const d of [-1,1]){
  const x=d*.746
  b.box(x,2.737,-2.633,1.469,2.777,.204,night)
  for(const s of [-1,1]){
   b.box(x+.312*s,3.081,-2.512,.547,1.751,.07,0xffbf5c)
   b.box(x+.31*s,1.83,-2.537,.46,.437,.131,brass)
  }
  b.box(.173*d,2.637,-2.396,.076,.652,.122,ivory)
  kit.glow(x,3.27,-2.399,.851,0xffad52)
 }
 disc(b,0,4.18,-2.579,1.503,.17,night,21,PI)
 disc(b,0,4.19,-2.45,1.241,.131,0x446c78,21,PI)
 for(let j=0;j<=16;j++){
  const t=PI*j/16
  b.box(1.126*cos(t),4.189+1.126*sin(t),-2.34,j%2?.115:.229,.067,.067,ivory,0,t)
 }
 for(let j=0;j<=8;j++){
  const t=PI*j/8
  b.rod([0,4.18,-2.28],[1.327*cos(t),4.18+1.327*sin(t),-2.28],.036,brass)
 }
 disc(b,0,4.19,-2.256,.502,.123,gold,15,PI)
 b.box(0,4.162,-2.13,3.195,.132,.179,teal)
}

export function telescope(root,b,kit){
 const motion=[refractor(root)]
 b.box(0,3.016,-11,29.45,6.021,16,stone)
 for(let j=0;j<7;j++){
  const y=.094+.184*(j+1),z=-.279-j*.347
  b.box(0,y/2,z-1.55,29.99-.224*j,y,3.416,ivory)
  b.box(0,y-.056,z+.169,29.99-.224*j,.094,.084,0xd4a176)
 }
 for(const f of [-1,1]){
  motion.push(orrery(root,b,f*18.537,kit))
  for(let j=0;j<6;j++){
   const x=f*(1.799+j*2.293)
   b.cap(x,1.313,-1.897,.373,4.811,paper,12,.288)
   for(const h of [1.459,5.831]){
    b.box(x,h,-1.897,.967,.296,.966,ivory)
    b.cap(x,h+.141,-1.897,.457,.12,brass,12)
   }
   if(j===5)continue
   const u=x+f*1.142
   b.box(u,3.485,-2.958,1.757,3.722,.135,teal)
   for(let v=-1;v<2;v++)for(let row=0;row<3;row++){
    b.box(u+v*.49,2.403+.986*row,-2.878,.421,.899,.058,row===2?0x437584:(v+j)%3?night:0xf8a64f)
   }
  }
  const x=f*9.38
  b.cap(x,6,-11.517,4.231,1.495,paper,24)
  cupola(b,x,7.421,-11.517,4.301,2.741,false)
  for(const i of [-1,1]){
   const y=1.473
   b.cap(f*10.789+i*1.643,y,-.728,.094,3.51,brass)
  }
  b.box(f*10.789,3.333,-.747,3.418,3.514,.236,teal)
  kit.print(0,3.195,3.199,f*10.789,3.331,-.607)
  for(const j of [0,1,2,3,4]){
   const z=-4.736-j*3.012
   b.box(f*14.77,3.3,z,.29,5.269,1.812,ivory)
   b.box(f*14.94,3.46,z,.155,4.705,1.5,teal)
   for(const u of [-1,1])b.box(f*15.023,3.603,z+.322*u,.075,4.092,.534,j%2?0xe7a352:night)
  }
 }
 doors(b,kit)
 b.box(0,6.36,-2.214,30.05,1.089,2.131,teal)
 b.box(0,6.962,-2.08,30.488,.236,2.576,ivory)
 for(let j=-33;j<=33;j++)b.box(.441*j,5.791,-1.313,.227,.318,.305,gold)
 for(const z of [-18.937,-2.574])b.box(0,6.181,z,30.422,.354,1.381,brass)
 b.cap(0,6.11,-10.761,7.443,4.111,ivory,32)
 for(let j=0;j<28;j++){
  const a=j*TAU/28
  b.box(7.434*sin(a),8.639,-10.761+7.434*cos(a),1.389,2.491,.301,night,a)
  b.box(7.593*sin(a),8.286,-10.761+7.593*cos(a),1.392,.103,.071,copper,a)
  b.box(7.62*sin(a),8.641,-10.761+7.62*cos(a),.069,2.478,.093,j%4?jade:gold,a)
 }
 cupola(b,0,10.193,-10.761,7.77,6.82,true)
 kit.sign('LONG TERM VISION','#092d36','#ffe0a2',17.219,1.586,0,6.637,-.709,{style:'dome'})
 return t=>{for(const tick of motion)tick(t)}
}
