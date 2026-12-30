import * as T from 'three'
import {ease} from './motion.js'
import {pearlLight} from './torso.js'

const {sin,cos,abs,exp,sqrt,PI}=Math
const TAU=2*PI
const ink=new T.Color(0x16416c),blue=new T.Color(0x215986),sheen=new T.Color(0x4d95bc)
const milk=new T.Color(0xfff4dd),lagoon=new T.Color(0x70c7c6)
const bell=x=>exp(-x*x)

// The spots belong to the skin, so a turning wing never swims through
// its markings. The leading edge has ivory tubercles and a pale saddle.
function skin(v,c,h,bump,seed){
 const a=26*v+seed,b=13*c+sin(11*v)
 const cloud=.5+.24*sin(a+b)+.16*cos(1.7*a-b*.44)+.1*sin(3*a+2*b)
 const edge=ease(-.61,-.95,c)
 const spot=ease(.77,.94,cloud)
 const back=ink.clone().lerp(blue,.25+.75*cloud)
 back.lerp(sheen,.44*bell((c+.49)*3.3)*(.5+cloud)+.12*edge)
 const white=ease(.03,-.39,h+.23*(cloud-.5))
 const pale=lagoon.clone().lerp(milk,ease(.16,.71,cloud)+.04)
 back.lerp(pale,white*(1-.78*ease(.7,1,c)))
 back.lerp(milk,Math.min(1,.86*bump+.77*spot+.29*edge+.32*ease(.84,1,v)))
 return back
}

// Closed elliptical ribs with shared normals. Weld each pointed end to
// a single vertex so both silhouettes can fold down to a fine point.
function surface(material,name,steps,sides,section,both=false){
 const positions=[],colors=[],index=[],rows=[]
 for(let j=0;j<=steps;j++){
  const t=j/steps,start=positions.length/3,tip=j===steps||both&&j===0
  const count=tip?1:sides
  rows.push({start,count,t})
  for(let k=0;k<count;k++){
   const a=TAU*k/count
   const [x,y,z,color]=section(t,tip?0:cos(a),tip?0:sin(a))
   positions.push(x,y,z);colors.push(color.r,color.g,color.b)
   if(!j)continue
   const before=rows[j-1]
   if(tip){
    for(let i=0;i<sides;i++)index.push(before.start+i,before.start+(i+1)%sides,start)
   }else if(before.count===1)index.push(before.start,start+(k+1)%sides,start+k)
   else{
    const next=(k+1)%sides
    index.push(before.start+k,before.start+next,start+k,start+k,before.start+next,start+next)
   }
  }
 }
 const geo=new T.BufferGeometry()
 geo.setIndex(index)
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.computeVertexNormals()
 const mesh=new T.Mesh(geo,material)
 mesh.name=name
 return {mesh,rows}
}

// Pose each rib from its undeformed rest coordinates. Integrating the
// stroke along the spar keeps its length even at the bottom of the beat.
function flexible({mesh,rows},radius){
 const geo=mesh.geometry,p=geo.attributes.position,rest=p.array.slice()
 p.setUsage(T.DynamicDrawUsage)
 geo.attributes.normal.setUsage(T.DynamicDrawUsage)
 geo.boundingSphere=new T.Sphere(new T.Vector3(),radius)
 return pose=>{
  for(const {start,count,t} of rows){
   const {y,z,bend,twist,pivot}=pose(t)
   const ca=cos(bend),sa=sin(bend),cb=cos(twist),sb=sin(twist)
   for(let i=start;i<start+count;i++){
    const dx=rest[3*i]-pivot,h=rest[3*i+1]
    const dy=dx*sb+h*cb
    p.setXYZ(i,pivot+dx*cb-h*sb,y+dy*ca,z+dy*sa)
   }
  }
  p.needsUpdate=true
  geo.computeVertexNormals()
 }
}
const rake=t=>3.09*t+1.67*t*t-.22*sin(PI*t)
function paddle(root,material,side){
 const steps=48
 const wing=surface(material,side>0?'Near pectoral':'Far pectoral',steps,20,(t,c,h)=>{
  const peak=.5+.5*cos(TAU*(8*t+1.16*t*t))
  const bump=peak**3*ease(.04,.19,t)*ease(.99,.74,t)*ease(-.4,-.92,c)
  const smooth=sqrt(1-t*t)
  const chord=(1.03+.23*sin(PI*t)-.36*t+.1*bell((t-.8)*7))*smooth
  const x=rake(t)+chord*c-.204*bump
  const y=(.475-.265*t)*smooth*h*(1-.44*c)+.069*bump
  return [x,y,6.51*t,skin(t,c,h,bump,side*3)]
 })
 const {mesh}=wing
 mesh.position.set(-2.3,-.62,3.12*side)
 mesh.scale.z=side
 root.add(mesh)
 const deform=flexible(wing,9)
 return (u,time)=>{
  const reach=side>0?.922*ease(.24,.48,u)*ease(.73,.49,u):0
  let y=0,z=0
  deform(t=>{
   const phase=u-.093*t+.031*side
   const fan=ease(.09,.4,phase)*ease(.86,.61,phase)
   const stroke=sin(TAU*(1.72*phase+.146))
   const bend=.34+reach+.18*stroke+.27*side*fan-.33*t*t+.029*sin(time*2.7-5*t)
   if(t){y-=6.51/steps*sin(bend);z+=6.51/steps*cos(bend)}
   return {y,z,bend,twist:-.24+.19*stroke+.31*t,pivot:rake(t)}
  })
 }
}

// A deep cleft between two swept lobes. The leading curve is continuous
// across the peduncle. The scallops narrow as they reach the tips.
function flukes(root,material){
 const pair=surface(material,'Twin flukes',88,18,(t,c,h)=>{
  const v=abs(t*2-1),thin=sqrt(1-v)
  const leading=-.66+4.14*v**1.91
  const edge=.156*sin(PI*(15*v+6*v*v))**2*ease(.031,.14,v)*thin
  const trailing=3.48-.37*thin-1.42*exp(-20*v)-edge+.14*sin(PI*2*v)
  const x=(leading+trailing+(trailing-leading)*c)*.5
  const y=thin*h*(.378+.27*exp(-18*v))*(1-.48*c)
  return [x,y,11.58*(t-.5),skin(v,c,h,0,7+t)]
 },true)
 const {mesh}=pair
 root.add(mesh)
 const deform=flexible(pair,8)
 return (u,time,tail)=>{
  mesh.position.set(tail.x,tail.y,tail.z)
  const curl=-.336*ease(.24,.47,u)*ease(.76,.55,u)
  mesh.rotation.set(curl,tail.yaw,tail.pitch,'ZYX')
  deform(t=>{
   const q=2*t-1,v=abs(q),phase=TAU*(u*2.1-.14*v)
   const crown=.644+.54*cos(phase)
   return {y:q*q*crown+.075*q*sin(time*2),z:5.79*q,
    bend:q*crown*.32,twist:.195*sin(phase)+.088*v,pivot:1.04+2.42*v*v}
  })
 }
}
function dorsal(root,material){
 const {mesh}=surface(material,'Dorsal hook',18,12,(t,c,h)=>{
  const tip=sqrt(1-t)
  const front=-1.52+2.18*t+.42*t**6
  const back=1.08+(.3-1.27*sin(PI*t*.84))*tip
  return [(front+back+(back-front)*c)*.5,-.33+1.67*t,-.321*tip*h,
   ink.clone().lerp(blue,.6-.31*c).lerp(sheen,.58*ease(-.69,-1,c))]
 })
 mesh.position.set(5.65,2.21,0)
 root.add(mesh)
}

export function fins(night){
 const root=new T.Group()
 root.name='Humpback fins'
 const material=new T.MeshPhongMaterial({vertexColors:true,specular:0x68889a,shininess:47,emissive:0x10385d})
 pearlLight(material,night)
 const near=paddle(root,material,1),far=paddle(root,material,-1)
 const tailBeat=flukes(root,material)
 dorsal(root,material)
 return {root,update(u,time,tail){
  material.emissiveIntensity=.08+.51*night.value
  near(u,time);far(u,time);tailBeat(u,time,tail)
 }}
}
