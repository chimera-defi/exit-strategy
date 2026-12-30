import * as T from 'three'
import {car,windows} from './layout.js'

const {sin,cos,PI}=Math
const ink=0x15142a,cream=0xffeed2,white=0xfffcf6,gold=0xffb52e
const red=0xe62e42,rose=0xff7870,navy=0x16355f,jade=0x059389,sky=0x59dcd6

// Bake the little volumes into the local coordinates of the part that
// carries them. One batch for the whole seated cast below shoulder level.
function workshop(){
 const round=new T.SphereGeometry(1,10,7),small=new T.SphereGeometry(1,6,4)
 const band=new T.CylinderGeometry(1,1,1,10)
 const brass=new T.CylinderGeometry(.49,1,1,10)
 const material=new T.MeshPhongMaterial({vertexColors:true,shininess:22,specular:0x303244})
 const matrix=new T.Matrix4(),v=new T.Vector3(),normal=new T.Matrix3(),color=new T.Color()
 function batch(){
  const p=[],n=[],c=[],elements=[]
  function part(geometry,at,scale,tint,roll=0,pitch=0){
   const {position,normal:axis}=geometry.attributes,first=p.length/3
   matrix.makeRotationFromEuler(new T.Euler(pitch,0,roll)).scale(v.set(...scale)).setPosition(...at)
   normal.getNormalMatrix(matrix)
   color.setHex(tint)
   for(let i=0;i<position.count;i++){
    v.fromBufferAttribute(position,i).applyMatrix4(matrix).toArray(p,p.length)
    v.fromBufferAttribute(axis,i).applyNormalMatrix(normal).toArray(n,n.length)
    color.toArray(c,c.length)
   }
   for(const i of geometry.index.array)elements.push(first+i)
  }
  function egg(x,y,z,w,h,d,tint,roll,pitch){
   part(Math.max(w,h,d)>.18?round:small,[x,y,z],[w,h,d],tint,roll,pitch)
  }
  function hat(x,y,z,r,h,tint,flared=false){
   part(flared?brass:band,[x,y,z],[r,h,r],tint)
  }
  function finish(name){
   const g=new T.BufferGeometry()
   for(const [key,data] of [['position',p],['normal',n],['color',c]])g.setAttribute(key,new T.Float32BufferAttribute(data,3))
   g.setIndex(elements)
   const m=new T.Mesh(g,material)
   m.name=name
   return m
  }
  return {egg,hat,finish}
 }
 return batch
}

// Every face looks out along local +Z. One kitten is caught mid-wink.
function portrait({egg,hat},role,reverse,coat,accent,fur){
 const panda=role==='Panda',rabbit=role==='Rabbit',puffin=role==='Puffin'
 egg(0,0,0,.346,.327,.289,fur)
 for(const s of [-1,1]){
  const x=s*.133
  if(panda){
   egg(.225*s,.239,-.025,.115,.152,.087,cream,-s*.44)
   egg(.229*s,.249,.016,.082,.107,.064,0x54283a,-s*.44)
   egg(.172*s,-.08,.124,.168,.145,.141,cream)
   egg(x,.027,.221,.111,.139,.065,0x462332,-s*.39)
   egg(.146*s,.167,.208,.088,.043,.041,cream,s*.28)
  }
  if(rabbit){
   egg(.146*s,.459,-.047,.098,.337,.089,fur,-s*.216)
   egg(.155*s,.526,-.002,.058,.238,.055,rose,-s*.216)
   egg(.099*s,-.092,.194,.141,.129,.124,white)
  }
  if(puffin)egg(s*.118,-.035,.166,.182,.238,.125,cream,-s*.22)
  if(panda&&reverse&&s===1){
   for(const d of [-1,1])egg(x+.035*d,.042,.298,.05,.016,.013,white,-d*.43)
  }else{
   egg(x,.039,.266,.078,.099,.043,white)
   egg(x+.009,.04,.299,.053,.077,.029,ink)
   egg(x-.005,.074,.326,.018,.021,.011,white)
  }
  egg(s*.208,-.079,.246,.048,.025,.019,rose,.17*s)
 }
 egg(0,-.139,.301,.081,.075,.032,ink)
 egg(0,-.17,.328,.049,.029,.012,rose)
 if(panda){
  for(const s of [-1,1])egg(s*.052,-.068,.295,.084,.061,.048,cream)
  egg(0,-.035,.341,.061,.04,.033,ink)
 }else if(rabbit){
  egg(0,-.046,.321,.047,.034,.027,0xe6425a)
  egg(0,-.117,.338,.036,.031,.011,white)
  hat(0,.271,.006,.285,.124,navy)
  hat(0,.237,.006,.288,.027,gold)
  egg(0,.206,.224,.269,.032,.141,ink)
  egg(0,.307,.292,.061,.053,.019,gold)
 }else{
  egg(0,-.135,.313,.119,.052,.096,0xfa591f)
  egg(0,-.061,.312,.156,.064,.125,gold)
  egg(-.012,.253,-.01,.285,.183,.264,coat,.11)
  hat(0,.204,0,.313,.089,accent)
  egg(-.09,.444,0,.103,.101,.098,accent)
 }
}

function wave({egg,hat},role,coat,accent,fur){
 egg(0,.128,.045,.074,.188,.071,coat,0,.34)
 egg(0,.236,.093,.083,.045,.078,accent)
 if(role==='Rabbit'){
  // A tiny pull bell. Handle above, free clapper below the lip.
  hat(0,.387,.096,.028,.184,ink)
  hat(0,.269,.119,.089,.129,gold,true)
  hat(0,.205,.119,.096,.025,0xffd961)
  egg(0,.177,.119,.036,.041,.037,ink)
  egg(0,.37,.067,.082,.074,.072,fur)
  egg(-.048,.355,.12,.041,.039,.04,cream)
 }else if(role==='Puffin'){
  egg(0,.36,.113,.087,.189,.056,ink)
  egg(-.018,.353,.145,.062,.12,.027,cream)
 }else{
  egg(0,.334,.114,.091,.092,.057,fur)
  egg(0,.337,.163,.048,.041,.021,0x622439)
  for(const i of [-1,0,1])egg(i*.053,.414-.023*i*i,.122,.035,.057,.044,cream,-i*.25)
  egg(-.078,.346,.115,.038,.058,.039,fur,.63)
 }
}

export function riders(){
 const root=new T.Group(),batch=workshop(),body=batch(),poses=[]
 root.name='Passengers of No. 18'
 function passenger(role,bay,side,phase,coat,accent,fur){
  const reverse=side<0,x=windows[bay],standing=role==='Rabbit'
  const y=standing?2.287:2.131
  const head=batch(),arm=batch()
  portrait(head,role,reverse,coat,accent,fur)
  wave(arm,role,coat,accent,fur)
  const face=head.finish(role+' face'),paw=arm.finish(role+' wave')
  face.position.set(x-side*.078,y,side*.894)
  paw.position.set(x+side*.306,y-.289,side*1.268)
  root.add(face,paw)
  const egg=(dx,h,z,w,a,d,color,angle=0,pitch=0)=>
   body.egg(x+dx*side,h,z*side,w,a,d,color,angle*side,pitch*side)
  for(const s of [-1,1]){
   const leg=s*.129-.04
   if(standing)egg(leg,1.077,.725,.112,.358,.123,navy,0,-.253)
   else{
    // Bend at the front of the bench. The thigh bears on the slats,
    // the shin passes the rail and the sole sits on the last floorboard.
    egg(leg,1.162,.799,.12,.122,.237,navy)
    egg(leg,.977,1.024,.083,.176,.073,navy)
   }
   egg(leg,car.deck+.095,standing?.886:1.024,.122,.095,.152,ink)
  }
  egg(-.056,y-.648,.726,.304,standing?.485:.436,.261,coat)
  egg(-.06,y-.374,.826,.324,.113,.254,accent)
  egg(-.179,y-.478,1.025,.067,.205,.034,accent,-.204)
  for(const i of [0,1])egg(.011,y-.574-.131*i,.983,.028,.026,.023,gold)
  // One paw over the sill. The opposite elbow comes forward to wave.
  egg(-.29,y-(standing?.53:.475),.98,.097,.149,.284,coat,.076,standing?.846:.68)
  egg(-.282,car.sill+.087,1.217,.103,.087,.121,fur)
  egg(.238,y-.413,.996,.112,.135,.322,coat,-.255,-.305)
  const rate=standing?5.82:role==='Panda'?4.93:3.85
  poses.push(time=>{
   const beat=sin(rate*time+phase)
   const nod=sin(2.31*time+phase),look=sin(1.34*time+2*phase)
   face.position.y=y+.024*nod
   face.rotation.set(.078*nod,reverse?PI+.184*look:.184*look,-.091*beat,'YXZ')
   const swing=.5+.5*cos(1.77*time+phase)
   paw.rotation.set(.046*nod,reverse?PI:0,.14+(.171+.144*swing)*beat,'YXZ')
  })
 }
 passenger('Panda',0,1,.28,jade,0xffcf39,0xd5471d)
 passenger('Rabbit',3,1,2.52,navy,red,cream)
 passenger('Puffin',5,1,4.32,red,sky,ink)
 passenger('Puffin',1,-1,1.19,0x6a419a,gold,ink)
 passenger('Rabbit',3,-1,4.63,0x114f52,gold,0xd6ac91)
 passenger('Panda',6,-1,3.54,0x864aa7,sky,0xeb5222)
 root.add(body.finish('Coats and uniforms'))
 function update(time){for(const pose of poses)pose(time)}
 update(0)
 return {root,update}
}
