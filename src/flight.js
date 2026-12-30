import * as T from 'three'
import {TAU,prop,place,coal,red,paper,steel,brass} from './art.js'

const teal=0x118889,navy=0x104362,mint=0x6aeee1,wine=0x962940
const gold=0xffbd30,bulb=0xfff5ac,peach=0xff9967,cream=0xffdaa4
const {PI,sin,cos}=Math
const polar=(a,r,z)=>[cos(a)*r,sin(a)*r,z]

// Low-poly turned enamel. A closed face on both sides reads at a grazing angle.
function button(b,x,y,z,r,d,c,n=10){
 const p=(j,h)=>[x+r*cos(j*TAU/n),y+r*sin(j*TAU/n),z+h]
 for(let j=0;j<n;j++){
  const a=p(j,0),e=p(j+1,0),f=p(j+1,d),g=p(j,d)
  b.face([a,e,f,g],c)
  b.face([[x,y,z+d],g,f],c)
  b.face([[x,y,z],e,a],c)
 }
}

function passenger(b,x,y,z,cat){
 const fur=cat?peach:0x874732
 b.cap(x,y-.86,z,.366,.71,cat?teal:red,8,.28)
 button(b,x,y,z-.317,.401,.635,fur,12)
 for(const s of [-1,1]){
  const u=x+s*.262
  if(cat)b.cap(u,y+.19,z,.195,.303,fur,4,.028)
  else button(b,u,y+.289,z-.134,.153,.245,fur,8)
  button(b,x+s*.16,y+.038,z+.306,.065,.044,coal,7)
  button(b,x+s*.078,y-.128,z+.309,.112,.058,paper,7)
 }
 button(b,x,y-.061,z+.36,.062,.047,coal,6)
}

function cabin(cat){
 const b=prop(cat?'Marmalade':'Bruno'),c=cat?red:teal
 // Curved coach belly with a gilded belt and a little diamond escutcheon.
 b.box(0,-2.163,0,1.63,.32,2.07,navy)
 b.box(0,-1.92,0,1.997,.527,2.439,c)
 b.box(0,-1.646,0,2.048,.107,2.497,gold)
 for(const s of [-1,1]){
  b.box(0,-1.92,s*1.23,.367,.367,.082,paper,0,PI/4)
  b.box(0,-1.92,s*1.274,.208,.208,.054,navy,0,PI/4)
  b.rod([0,0,s*1.204],[0,-.496,s*1.204],.067,steel,6)
  for(const d of [-1,1])b.box(.927*s,-1.093,1.134*d,.089,1.141,.088,paper)
  b.box(s*.508,-.409,0,1.1,.132,2.666,c,0,-s*.208)
 }
 b.box(0,-.535,0,2.152,.107,2.742,cream)
 passenger(b,-.124,-1.161,.769,cat)
 return b
}

function fleet(root){
 // Pre-bound the whole orbit. The first draw can occur at any phase.
 function instances(batch,count){
  const {geometry,material}=batch.finish().children[0]
  const mesh=new T.InstancedMesh(geometry,material,count)
  mesh.name=batch===wave?'The royal wave':'Suspended cars'
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.boundingSphere=new T.Sphere(new T.Vector3(),15)
  mesh.castShadow=mesh.receiveShadow=true
  root.add(mesh)
  return mesh
 }
 const wave=prop('Waving glove')
 wave.rod([0,0,0],[0,.484,0],.094,navy,6)
 button(wave,0,.49,-.072,.141,.15,paper,7)
 button(wave,-.126,.428,-.053,.066,.136,paper,6)
 const arms=instances(wave,20),cat=instances(cabin(true),10),bear=instances(cabin(false),10)
 const m=new T.Matrix4(),hand=new T.Matrix4()
 return (time,a)=>{
  for(let i=0;i<20;i++){
   const k=i*TAU/20+a
   m.makeRotationZ(.043*sin(time*1.91+i)).setPosition(12*cos(k),12*sin(k),0)
   ;(i%2?cat:bear).setMatrixAt(i>>1,m)
   hand.makeRotationZ(-.352+.329*sin(6.6*time+i*1.63)).setPosition(.28,-1.52,1.035)
   arms.setMatrixAt(i,m.multiply(hand))
  }
  arms.instanceMatrix.needsUpdate=cat.instanceMatrix.needsUpdate=bear.instanceMatrix.needsUpdate=true
 }
}

function ironwork(b){
 for(const d of [-1,1]){
  const z=-10+2.68*d
  for(const f of [-1,1]){
   const lo=[f*7.71,.55,z+1.93*d],hi=[0,14.8,z]
   b.rod(hi,lo,.527,navy,8)
   b.rod([0,14.8,z+.432*d],[lo[0],.27,lo[2]+.432*d],.138,teal,6)
   b.box(lo[0],.78,lo[2],2.96,1.38,2.51,cream)
   b.box(lo[0],1.406,lo[2],3.08,.216,2.63,brass)
  }
 }
 b.rod([0,14.8,-13.1],[0,14.8,-6.47],.73,cream,16)
 const r=prop('Double truss rim')
 for(let i=0;i<20;i++){
  const a=i*TAU/20,k=a+TAU/20
  for(const s of [-1,1]){
   const z=s*1.634
   for(const rad of [12,11.31])r.rod(polar(a,rad,z),polar(k,rad,z),.139,red,6)
   r.rod(polar(a,11.87,z),[0,0,z],.086,cream)
   r.rod(polar(a,12,z),polar(k,11.31,z),.078,gold)
   r.rod(polar(a,5.25,z),polar(k,5.25,z),.115,teal)
   r.rod(polar(a,5.25,z),polar(k,11.31,z),.045,brass,4)
  }
  r.rod(polar(a,12,-1.73),polar(a,12,1.73),.112,paper,6)
  for(let j=0;j<4;j++)button(r,...polar(a+j*TAU/80,11.876,1.731),j?.092:.17,.103,j?bulb:gold,6)
  const p=(angle,rad)=>polar(angle,rad,4.013)
  r.face([p(a-.149,1.48),p(a,i%2?2.54:3.156),p(a+.149,1.48)],i%2?peach:gold)
 }
 // Stationary face on a moving sunburst axle.
 button(b,0,14.8,-7.59,1.693,1.724,wine,32)
 button(b,0,14.8,-5.88,1.49,.192,gold,32)
 for(const s of [-1,1]){
  button(b,s*.573,14.981,-5.705,.194,.08,coal)
  button(b,s*.573-.048,15.038,-5.633,.072,.052,bulb,6)
  button(b,s*.896,14.521,-5.709,.183,.068,peach)
 }
 const grin=i=>[.62*sin(i*.27),14.784-.666*cos(i*.27),-5.67]
 for(let j=-4;j<4;j++)b.rod(grin(j),grin(j+1),.072,coal,6)
 return r.finish()
}

function scallops(b,x,y,z,w,c){
 const pitch=w/11
 for(let j=0;j<11;j++){
  const u=x+(j-5)*pitch,tint=j%2?paper:c
  b.box(u,y,z,pitch-.006,.171,1.764,tint,0,0)
  button(b,u,y-.094,z+.812,pitch*.494,.119,tint,10)
 }
}

function ticket(b,kit,s){
 const x=s*7.52,c=s<0?red:teal
 b.box(x,1.74,-2.015,3.892,3.3,2.526,c)
 b.box(x,1.999,-.762,3.36,1.946,.116,navy)
 b.box(x,.632,-.691,3.882,1.061,.368,wine)
 b.box(x,1.123,-.518,4.118,.117,.845,cream)
 for(const d of [-1,1]){
  const u=x+d*1.737
  b.cap(u,.09,-.515,.16,3.373,cream,8)
  for(const h of [.177,1.182,2.845])b.cap(u,h,-.515,.199,.173,gold)
  b.box(x+d*1.113,2.024,-.635,.502,1.362,.082,teal)
  for(let i=0;i<5;i++)b.box(x+d*1.113,1.497+.254*i,-.575,.318,.053,.054,cream)
  for(let j=0;j<2;j++)b.cap(x+d*(.495+.222*j),1.136,-.408,.026,1.778,brass)
 }
 for(let j=-2;j<=2;j++)b.box(x+j*.57,.609,-.492,.384,.384,.072,j%2?gold:cream,0,PI/4)
 passenger(b,x,1.886,-.624,s>0)
 b.box(x,3.146,-1.858,4.239,.34,3.417,navy)
 scallops(b,x,3.081,-.886,4.283,c)
 b.cap(x,3.303,-1.913,2.204,1.674,c,8,.35)
 b.cap(x,4.952,-1.913,.376,.271,gold)
 b.cap(x,5.195,-1.913,.128,.697,cream,6,.026)
 for(const d of [-1,1])b.rod([x+1.53*d,3.192,-.387],[x+1.53*d,3.496,.273],.084,brass)
 kit.sign(s<0?'TICKETS':'EXIT','#11394e','#ffe593',3.964,.828,x,3.654,.481,{style:'fair'})
}

function stalls(b,kit,s){
 const x=s*17.784,c=s<0?teal:red
 // A peaked striped pavilion with swallowtail pennants.
 b.box(x,1.936,-6.531,8.48,3.692,6.413,c)
 b.box(x,1.827,-3.337,7.982,3.193,.168,coal)
 const p=(a,r,y)=>[x+r*sin(a),y,-6.431+r*cos(a)]
 for(let j=0;j<20;j++){
  const a=j*TAU/20,d=(j+1)*TAU/20
  b.face([p(a,4.872,3.692),p(d,4.872,3.692),p(d,.373,6.59),p(a,.373,6.59)],j%2?cream:c)
  b.rod(p(a,4.872,3.692),p(a,.373,6.59),.039,brass)
 }
 b.cap(x,6.576,-6.431,.412,.233,brass)
 b.cap(x,6.794,-6.431,.056,1.983,paper)
 for(let j=0;j<2;j++){
  const flag=[[x,8.667-j*.458,-6.431],[x,8.231-j*.458,-6.431],[x+s*(1.875-.36*j),8.529-j*.458,-6.431]]
  b.face(flag,j?gold:red)
  b.face(flag.reverse(),j?gold:red)
 }
 scallops(b,x,3.283,-2.926,8.904,c)
 for(const d of [-1,1])b.rod([x+2.67*d,3.718,-3.008],[x+2.67*d,3.896,-1.401],.09,brass)
 kit.sign(s<0?'POPCORN':'PRIZES','#a72634','#fff5d5',6.119,1.237,x,4.112,-1.258,{style:'fair'})
 b.box(x,.642,-2.624,8.564,1.104,.99,navy)
 b.box(x,1.163,-2.624,8.717,.157,1.222,cream)
 for(let j=-5;j<=5;j++){
  const u=x+j*.756
  b.box(u,.614,-2.091,.622,.708,.128,j%2?c:brass)
  if(s<0){
   b.cap(u,1.242,-2.561,.182,.49,j%2?paper:red,8,.27)
   b.cap(u,1.711,-2.561,.278,.148,bulb,8,.112)
  }else{
   button(b,u,1.691+(.184*(j%2)), -2.91,.331,.321,j%2?peach:mint)
   for(const d of [-1,1]){
    button(b,u+.206*d,1.898+.184*(j%2),-2.85,.137,.209,gold,7)
    button(b,u+.116*d,1.725+.184*(j%2),-2.598,.049,.05,coal,6)
   }
  }
 }
 for(const d of [-1,1])b.cap(x+d*4.095,.09,-2.357,.118,3.221,cream)
 // Thick freestanding enamel poster frames, toed in to the entrance.
 const u=s*11.37,z=-1.342,ry=-.296*s
 b.box(u,1.75,z,2.87,3.32,.219,navy,ry)
 b.box(u,1.843,z+.101,2.648,2.659,.129,gold,ry)
 kit.print(2,2.484,2.484,u+.198*sin(ry),1.845,z+.101+.098*cos(ry),ry)
}

function halfway(b,kit){
 // Opal bulbs under the marquee. Repeat the sun rays overhead.
 b.box(0,3.834,-.794,11.081,2.057,.687,wine)
 kit.sign('THE FLYWHEEL','#ffc043','#172e42',10.78,1.814,0,3.83,-.387,{style:'fair'})
 for(let j=-11;j<=11;j++)button(b,j*.475,2.74,-.769,.099,.156,bulb,7)
 b.box(0,2.759,-.821,10.928,.223,.181,red)
 for(let j=-6;j<=6;j++){
  const h=1.712-Math.abs(j)*.214
  b.box(.545*j,4.727+h*.5,-.937,.465,h,.369,navy)
  b.box(.545*j,4.692+h*.5,-.716,.222,h,.124,j%2?brass:cream)
 }
 button(b,0,5.239,-.586,.772,.255,wine,16)
 button(b,0,5.239,-.336,.648,.168,gold,16)
 for(const s of [-1,1]){
  const x=s*4.966
  b.box(x,1.969,-.824,.703,3.758,.833,teal)
  b.box(x,1.471,-.382,.306,2.683,.087,cream)
  b.box(x,.413,-.808,1.049,.644,1.116,navy)
  b.cap(x,4.798,-.828,.397,.38,brass,8,.231)
  b.cap(x,5.151,-.828,.245,.365,bulb,8,.167)
  for(const u of [1.579,3.942]){
   for(let j=0;j<5;j++){
    const z=-.946-j*1.41
    b.cap(s*u,.09,z,.069,1.035,steel)
    b.cap(s*u,1.086,z,.115,.118,gold)
    if(j){
     b.rod([s*u,1.072,z],[s*u,.819,z+.705],.044,red)
     b.rod([s*u,1.072,z+1.41],[s*u,.819,z+.705],.044,red)
    }
   }
  }
  // Strings sag toward the midway, anchored on the booth and flag mast.
  const tether=t=>[s*(7.52+10.264*t),5.701+2.25*t-6*t*(1-t),-1.913-4.518*t]
  for(let j=0;j<14;j++){
   const a=tether(j/14),d=tether((j+1)/14)
   b.rod(a,d,.024,steel,4)
   const f=tether((j+.5)/14)
   f[1]-=.705
   const c=[red,bulb,teal,cream][j%4]
   b.face([a,d,f],c)
   b.face([f,d,a],c)
  }
  ticket(b,kit,s)
  stalls(b,kit,s)
 }
}

export function wheel(root,b,kit){
 const pivot=place(root,new T.Group(),0,14.8,-10)
 const rim=ironwork(b)
 pivot.add(rim)
 const roll=fleet(pivot)
 halfway(b,kit)
 const play=time=>{
  rim.rotation.z=.13*time
  roll(time,rim.rotation.z)
 }
 play(0)
 return play
}
