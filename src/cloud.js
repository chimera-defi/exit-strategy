import * as T from 'three'
import {TAU,prop,faceSign,place} from './art.js'

const ink=0x0b162c,navy=0x132745,slate=0x365574,steel=0x7196ad
const pearl=0xfff0cc,glass=0x124451,ice=0x70ffea,teal=0x0cb8bb
const copper=0xd35e33,gold=0xffb52b,amber=0xff8126
const sides=[-1,1]

function mint(root,b){
 // Magnetic bearing and floating proof coin, minted on both faces.
 for(const [y,r,h,c] of [[25.24,2.52,.27,ink],[25.51,2.29,.17,ice],[25.68,1.97,.28,slate],[25.96,1.73,.14,gold]])
  b.cap(0,y,-5,r,h,c,24)
 const coin=prop('Compound interest')
 coin.cap(0,-.52,0,4.04,1.04,copper,40)
 for(let i=0;i<32;i++){
  const a=i*TAU/32
  coin.box(Math.sin(a)*4.025,0,Math.cos(a)*4.025,.365,.83,.065,gold,a)
 }
 for(const d of sides){
  coin.cap(0,d*.56-.054,0,4.08,.108,gold,48)
  coin.cap(0,d*.632-.025,0,3.789,.05,0xb35c19,48)
  coin.cap(0,d*.685-.032,0,3.618,.064,0xffca38,48)
  for(let i=0;i<16;i++){
   const a=i*TAU/16
   coin.cap(Math.sin(a)*3.25,d*.734-.026,Math.cos(a)*3.25,.1,.052,pearl,6)
  }
 }
 const hub=place(root,new T.Group(),0,30.88,-5)
 const disk=coin.finish()
 disk.rotation.x=Math.PI/2
 hub.add(disk)
 const seal=faceSign('$',null,'#733414',3.65,5.91,{width:256,height:448})
 for(const d of sides)place(hub,d===1?seal:seal.clone(),0,0,d*.769,d===1?0:Math.PI)
 return t=>{
  hub.rotation.y=t*1.13
  hub.position.y=30.91+.351*Math.sin(t*2)
 }
}

function racks(b,lanes){
 for(let k=-2;k<=2;k++){
  const x=k*5,h=25-3.7*k*k,z=-1.85-.692*Math.abs(k)
  const n=Math.floor((h-5.67)/1.057),dy=(h-5.67)/n
  b.box(x,(h+5.23)/2,z-6.1,4.938,h-5.23,12.2,navy)
  for(let j=0;j<n;j++){
   const y=5.67+dy*(j+.5)
   b.box(x,y,z+.149,4.705,dy-.085,.306,j%3===0?0x46688a:slate)
   b.box(x,y,z+.331,4.307,dy*.596,.108,ink)
   b.box(x-.28,y+.146,z+.399,2.337,.076,.057,j%4?teal:amber)
   b.box(x+.2,y-.085,z+.399,2.107,.071,.057,glass)
   for(const s of sides)b.box(x+1.81*s,y,z+.402,.274,.251,.062,(k+j+s)%4?teal:gold)
  }
  for(const s of sides){
   const a=x+s*2.36
   b.box(a,(h+5.34)/2,z+.315,.178,h-5.34,.427,steel)
   b.box(a,(h+5.34)/2,z+.54,.062,h-5.34,.049,teal)
   lanes.push([a,z+.585,5.43,h])
  }
  // Cold aisle windows between vertical ribs, visible from both avenues.
  for(const s of sides){
   if(k*s<0)continue
   const u=x+s*2.48
   for(let j=0;j<n;j+=3){
    const y=5.67+j*dy,hh=Math.min(3,n-j)*dy
    b.box(u,y+hh/2,z-5.947,.058,hh-.291,11.07,glass)
    b.box(u+.046*s,y+hh*.72,z-5.947,.056,.124,10.989,j%2?steel:teal)
   }
   for(let j=0;j<7;j++)b.box(u+.043*s,(h+5.39)/2,z-.5-1.819*j,.205,h-5.39,.157,steel)
  }
  b.box(x,h+.032,z-5.849,4.998,.251,12.82,steel)
  b.box(x,h+.201,z-5.816,4.946,.133,12.674,pearl)
  // Cooling drums with radial fans, and the obstruction lights.
  for(let j=0;j<2;j++){
   const v=z-9.78+3.696*j
   if(!k&&j===1)continue
   b.cap(x,h+.266,v,1.637,1.34,slate,12,1.236)
   b.cap(x,h+1.606,v,1.463,.176,steel,12)
   b.cap(x,h+1.782,v,1.248,.058,ink,12)
   for(let a=0;a<4;a++)b.box(x,h+1.873,v,2.334,.058,.143,teal,a*Math.PI/4)
  }
  if(k){
   b.cap(x+1.965,h+.247,z-2,.106,2.14,ink)
   b.cap(x+1.965,h+2.387,z-2,.162,.384,amber)
  }
 }
}

function services(b,lanes){
 // Thick cable bundles feed the intake vaults from the roofs.
 for(const d of sides){
  const X=d*13.25
  b.box(X,5.052,-10,2.39,9.94,11.54,slate)
  for(let j=0;j<9;j++)b.box(X,5.643+.49*j,-4.169,2.22,.234,.205,ink)
  for(let j=0;j<3;j++){
   const x=d*(15.23+1.315*j),z=-6.93-j*2.545,h=8.53+j*.88
   b.cap(x,.09,z,1.384,h-.09,navy,14)
   for(let i=0;i<6;i++)b.cap(x,h-.356-i*1.457,z,1.446,.154,i===1?ice:steel,14)
   b.cap(x,h,z,1.363,.294,steel,14,1.06)
   b.cap(x,h+.294,z,1.052,.15,teal,14)
   const color=[amber,copper,ice][j]
   const a=d*(8.778-j*.562),y=h+1.39+j*.68
   const cable=[[x,h+.35,z],[x,y-.38,z],[x-.4*d,y,z],[a+.4*d,y,z],[a,y-.38,z],[a,10.21,z]]
   for(let i=1;i<cable.length;i++)b.rod(cable[i-1],cable[i],.215,color,8)
  }
  for(let j=0;j<3;j++){
   const a=d*(7.071-j*.39),u=d*(12.974+j*.38),v=-1.266+j*.36,h=18.61-j*.91
   const c=[amber,teal,copper][j]
   const p=[[u,5.15,v],[u,10.715+j*.36,v],[u-.824*d,11.539+j*.36,v],
    [a+.799*d,11.539+j*.36,v],[a,12.338+j*.36,v],[a,h,v],[a,h,-2.62]]
   for(let i=1;i<p.length;i++)b.rod(p[i-1],p[i],.126,c,8)
   for(let k=0;k<3;k++)b.box(u,6.239+k*1.893,v-.17,.399,.153,.716,ink)
   lanes.push([a,v+.134,12.549+j*.36,h-.146])
  }
 }
}

function checkIn(root,b,kit){
 // The portico is open. Visitors can see through the columns to reception.
 b.box(0,2.62,-10.07,27.34,5.13,10.718,ink)
 b.box(0,2.374,-4.618,12.638,4.568,.249,glass)
 b.box(0,4.932,-8.12,28.693,.634,15.675,navy)
 b.box(0,4.681,-.775,29.085,.249,1.744,steel)
 for(let j=0;j<8;j++)b.box(0,4.545,-.349-j*.557,12.13,.052,.11,j%2?gold:ice)
 for(const d of sides){
  b.box(d*9.944,2.447,-2.64,7.88,4.73,4.726,slate)
  b.box(d*9.91,2.256,-.243,7.49,4.108,.245,ink)
  kit.print(4,3.625,3.75,d*8.112,2.309,-.083)
  for(let j=0;j<4;j++){
   const x=d*(10.61+.752*j)
   b.box(x,2.229,-.101,.632,3.86,.129,glass)
   for(let k=0;k<6;k++)b.box(x,1.02+.473*k,-.004,.473,.155,.095,(k+j)%4?teal:gold)
  }
  for(const j of [6.041,10.113,13.859]){
   b.box(d*j,2.324,-.113,.317,4.55,.726,steel)
   b.box(d*j,2.356,.256,.139,3.618,.041,ice)
  }
  // Slotted glass entries with brass rails.
  for(let j=0;j<3;j++){
   const x=d*(2.521+j*1.324)
   b.box(x,2.293,-2.973,1.266,4.339,.143,0x195769)
   b.box(x,2.293,-2.834,.102,4.251,.182,steel)
   b.box(x,3.124,-2.843,1.288,.114,.131,teal)
  }
  for(const j of [2.508,4.481]){
   b.cap(d*j,.09,-.96,.171,3.934,navy,10)
   b.cap(d*j,.09,-.96,.246,.348,gold,10)
   b.cap(d*j,3.852,-.96,.251,.297,gold,10)
  }
  b.box(d*3.47,1.12,-.96,2.186,.071,.104,gold)
 }
 b.box(0,.614,-3.521,3.871,1.031,.718,copper)
 b.box(0,1.187,-3.521,4.017,.144,.951,pearl)
 b.box(0,.628,-3.143,3.474,.092,.068,amber)
 b.box(0,.099,-1.543,4.156,.019,2.968,0x8e2632)
 for(const d of sides)b.box(d*1.978,.119,-1.543,.053,.012,2.968,gold)
 for(let j=-1;j<2;j++){
  b.cap(j*1.154,2.985,-3.338,.314,.54,gold,10,.126)
  b.cap(j*1.154,3.524,-3.338,.02,1.145,copper)
  b.cap(j*1.154,2.963,-3.338,.256,.058,pearl,10)
 }
 b.box(0,4.32,.192,12.161,.408,2.548,ink)
 b.box(0,4.336,1.474,12.237,.219,.119,ice)
 for(let j=-12;j<=12;j++)b.box(j*.466,4.084,.241,.138,.047,2.231,j%4?steel:gold)
 b.box(0,6.537,-.852,16.664,2.727,2.293,navy)
 b.box(0,6.537,.329,16.391,2.516,.134,copper)
 kit.sign('CLOUD NINE','#09283a','#7affdc',15.985,2.247,0,6.54,.451,{style:'cloud'})
}

function porter(b,x,y,z){
 // A luggage droid with a bellhop cap and a two-pixel face.
 b.cap(x,y,z,.227,.303,ink,9)
 b.cap(x,y+.266,z,.312,.613,copper,9,.259)
 b.cap(x,y+.29,z,.318,.08,gold,9)
 b.box(x,y+1.096,z,.633,.483,.485,pearl)
 b.box(x,y+1.096,z+.244,.567,.334,.059,ink)
 for(const s of sides){
  b.box(x+s*.116,y+1.098,z+.282,.058,.162,.032,ice)
  b.cap(x+.329*s,y+.422,z,.071,.331,navy)
 }
 b.cap(x,y+1.34,z,.216,.148,copper,9)
 b.cap(x,y+1.478,z,.228,.062,gold,9)
}

function luggage(b,d){
 // The locker bank doubles as a terraced planter with a cooling mist rail.
 for(let j=0;j<3;j++){
  const x=d*(15.03+1.663*j),z=-1.42-.806*j,h=3.48-.564*j
  b.box(x,.09+h/2,z,1.626,h,1.956,navy)
  b.box(x,.13+h,z,1.643,.12,2.053,gold)
  b.box(x,h+.299,z,1.48,.296,1.838,teal)
  for(let i=0;i<5;i++){
   const a=(i-2)*.247
   b.box(x+a,h+.651-.236*Math.abs(a),z+.451*Math.sin(11*i),.18,
    .75-.43*Math.abs(a),.18,i%2?0x138c71:0x61d594,.283,-a*1.235)
  }
  for(let k=0;k<5-j;k++){
   const y=.52+k*.576
   b.box(x,y,z+1,1.411,.518,.145,slate)
   b.box(x-.427*d,y,z+1.092,.381,.097,.083,k===j?amber:ice)
   b.box(x+.413*d,y,z+1.092,.25,.081,.063,ink)
  }
 }
 const x=d*18.956,z=-1.144
 b.cap(x,.09,z,.163,2.74,steel)
 b.cap(x,.09,z,.254,.251,ink)
 b.box(x,2.339,z,.796,.824,.364,ink)
 b.box(x,2.339,z+.185,.708,.723,.049,teal)
 b.box(x,2.319,z+.223,.446,.113,.043,pearl)
 for(const s of sides)b.box(x-d*.145,2.319+s*.084,z+.223,.335,.106,.043,pearl,0,s*d*.705)
}

function express(root,b){
 porter(b,0,1.235,-3.581)
 for(const d of sides)luggage(b,d)
 const cart=prop('Room service')
 porter(cart,-1.079,0,0)
 cart.box(-.023,.204,0,1.414,.138,.733,gold)
 for(const d of sides){
  cart.rod([d*.57,.221,0],[d*.57,1.388,0],.045,gold)
  cart.rod([d*.57,1.388,0],[0,1.664,0],.045,gold)
  cart.rod([d*.476,.116,-.242],[d*.476,.116,.242],.116,ink,8)
 }
 for(let j=0;j<3;j++){
  const y=.412+j*.32
  cart.box(0,y,0,1.027,.294,.532,[copper,teal,navy][j])
  cart.box(0,y,.27,.823,.183,.053,ink)
  cart.box(-.281,y,.31,.169,.069,.043,ice)
 }
 const ride=place(root,cart.finish(),0,.105,-.316)
 return t=>{ride.position.x=2.736*Math.sin(.762*t);ride.rotation.z=.013*Math.sin(10*t)}
}

export function cloud(root,b,kit){
 const lanes=[]
 racks(b,lanes)
 services(b,lanes)
 checkIn(root,b,kit)
 const coin=mint(root,b),cart=express(root,b)
 const lights=new T.InstancedMesh(new T.BoxGeometry(.111,.672,.077),
  new T.MeshBasicMaterial({toneMapped:false}),lanes.length*2)
 lights.instanceMatrix.setUsage(T.DynamicDrawUsage)
 lights.frustumCulled=false
 for(let i=0;i<lights.count;i++)lights.setColorAt(i,new T.Color(i%2?0xffdd44:0xbffffa))
 lights.name='Upstream and downstream'
 root.add(lights)
 const matrix=new T.Matrix4()
 const animate=t=>{
  cart(t)
  coin(t)
  for(let i=0;i<lanes.length;i++){
   const [x,z,base,top]=lanes[i]
   const p=(t*(.311+.037*(i%4))+.397*i)%1
   lights.setMatrixAt(i*2,matrix.makeTranslation(x,base+(top-base)*p,z))
   lights.setMatrixAt(i*2+1,matrix.makeTranslation(x,top-(top-base)*p,z+.012))
  }
  lights.instanceMatrix.needsUpdate=true
 }
 animate(0)
 return animate
}
