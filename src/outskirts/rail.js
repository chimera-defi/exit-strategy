import * as T from 'three'
import {TAU,prop,steel,coal,paper,brass,red} from '../art.js'
import {grid} from './topography.js'

const {sin,cos,hypot,atan2,floor,round}=Math
const navy=0x184663,cream=0xffdea1
const teal=0x187577,wood=0x975139,wine=0x942334,lemon=0xffc225
const sides=[-1,1],radius=13,tangent=39.5-radius
const run=2*tangent,quarter=run+radius*TAU/4,lap=quarter*4,gauge=.862
const stations=24,straight=14,count=stations*4

function lawn(x,z){
 const t=grid(-170+64*round(x/64),224-64*round(z/64))
 return t.level(-170+x,224-z)
}

// Four identical quadrants in plan. Soften the vertical breaks where
// two blocks meet, then share the actual rail chords with the wheelsets.
function viaduct(b){
 const route=[]
 for(let i=0;i<count;i++){
  const j=i%stations,angle=floor(i/stations)*TAU/4
  const turn=Math.max(0,j-straight)*TAU/4/(stations-straight)
  const u=-tangent+run*Math.min(j/straight,1)+radius*sin(turn)
  const v=tangent+radius*cos(turn)
  const x=cos(angle)*u+sin(angle)*v,z=cos(angle)*v-sin(angle)*u
  route.push({x,z,y:lawn(x,z),yaw:angle+turn})
 }
 for(let i=0;i<count;i++){
  const p=route[i]
  p.top=2.19+.6*p.y+.2*(route[(i+count-1)%count].y+route[(i+1)%count].y)
  p.at=(d,h)=>[p.x+sin(p.yaw)*d,p.top+h,p.z+cos(p.yaw)*d]
 }
 for(let i=0;i<count;i++){
  const a=route[i],e=route[(i+1)%count]
  function span(x,y,u,v,c){
   b.face([a.at(x,y),a.at(u,v),e.at(u,v),e.at(x,y)],c)
  }
  span(-1.46,-.209,1.46,-.209,wood)
  span(1.46,-.61,-1.46,-.61,steel)
  const n=i%stations<straight?3:2
  for(let k=0;k<n;k++){
   const sleeper=(d,s)=>{
    const t=(k+.5+s*.123)/n
    const l=a.at(d,-.194),r=e.at(d,-.194)
    return l.map((x,j)=>x+(r[j]-x)*t)
   }
   b.face([sleeper(-1.322,-1),sleeper(1.322,-1),sleeper(1.322,1),sleeper(-1.322,1)],coal)
  }
  for(const s of sides){
   span(1.46*s,s===1?-.209:-.61,1.46*s,s===1?-.61:-.209,teal)
   const d=s*gauge
   span(d-.093,0,d+.093,0,paper)
   span(d+.093,0,d+.093,-.209,steel)
   span(d-.093,-.209,d-.093,0,steel)
   if(i%2)continue
   const foot=a.at(s*1.107,-.51)
   foot[1]=lawn(foot[0],foot[2])-.234
   b.rod(foot,a.at(s*1.107,-.473),.26,wood,4)
   if(s===1)b.rod(foot,a.at(-1.107,-.52),.132,brass,4)
  }
 }
 return distance=>{
  const d=((distance%lap)+lap)%lap
  const k=d%quarter
  const u=k<run?k*straight/run:straight+(k-run)*(stations-straight)/(quarter-run)
  const i=floor(d/quarter)*stations+floor(u),f=u-floor(u)
  const a=route[i%count],b=route[(i+1)%count]
  const x=b.x-a.x,z=b.z-a.z,h=b.top-a.top
  const yaw=a.yaw+f*(i===count-1?TAU-a.yaw:b.yaw-a.yaw)
  const center=new T.Vector3(a.x+f*x,a.top+f*h+.456*hypot(1,h/hypot(x,z)),a.z+f*z)
  return {center,yaw}
 }
}

function axle(){
 const b=prop('Brass drivers')
 b.rod([0,0,-1.026],[0,0,1.026],.129,brass,8)
 for(const s of sides){
  const pt=(j,r,z)=>[r*cos(j*TAU/12),r*sin(j*TAU/12),s*z]
  for(let j=0;j<12;j++){
   const a=pt(j,.456,.703),d=pt(j+1,.456,.703)
   const e=pt(j+1,.456,1.023),f=pt(j,.456,1.023)
   const rim=[a,d,e,f],hub=[[0,0,s*1.023],f,e]
   b.face(s>0?rim:rim.reverse(),coal)
   b.face(s>0?hub:hub.reverse(),j%3===0?lemon:red)
  }
 }
 return b
}

function rollingFrame(b){
 // Drop the axle bearings between the wheels, below the coach floor.
 for(const x of [-1.715,1.715])b.box(x,-.018,0,.681,.732,1.203,steel)
}

function engine(){
 const b=prop('Firecracker')
 rollingFrame(b)
 b.box(0,.381,0,5.48,.426,2.526,wine)
 b.box(0,.641,0,5.379,.163,2.621,lemon)
 b.rod([-.965,1.556,0],[2.312,1.556,0],.913,red,12)
 for(const x of [-.61,.723,2.279])
  b.rod([x-.087,1.556,0],[x+.087,1.556,0],.966,brass,12)
 b.rod([2.35,1.556,0],[2.51,1.556,0],.787,coal,12)
 b.rod([2.47,1.9,0],[2.634,1.9,0],.349,0xfff793,9)
 b.cap(1.679,2.234,0,.331,.775,coal)
 b.cap(1.679,2.996,0,.354,.583,steel,8,.643)
 b.cap(1.679,3.575,0,.68,.197,lemon)
 b.cap(1.679,3.761,0,.534,.043,red)
 b.cap(.024,2.393,0,.364,.471,lemon)
 b.cap(-.451,2.347,.337,.095,.724,brass)
 b.cap(-.451,3.012,.337,.189,.173,paper)
 b.box(-1.826,1.341,0,1.773,1.453,2.382,red)
 b.box(-1.831,2.578,0,1.738,1.073,2.247,navy)
 b.box(-1.831,3.194,0,2.137,.247,2.772,lemon)
 for(const s of sides){
  b.box(-1.819,2.613,s*1.124,.142,1.097,.101,cream)
  b.box(-1.812,1.453,s*1.213,.657,.657,.113,lemon,0,TAU/8)
  b.box(.613,.872,s*1.016,3.261,.312,.345,coal)
  for(const x of [-2.641,-1.027])b.box(x,2.599,s*1.114,.159,1.156,.194,red)
 }
 return b.finish()
}

function coach(){
 const b=prop('Garden express')
 rollingFrame(b)
 b.box(0,.294,0,5.287,.256,2.641,teal)
 b.box(0,.806,0,5.236,.833,2.597,lemon)
 b.box(0,1.245,0,5.317,.169,2.701,red)
 for(const s of sides){
  for(const x of [-2.508,2.508])b.box(x,1.923,s*1.223,.139,1.639,.161,brass)
  b.box(0,2.759,s*.627,5.457,.162,1.47,red,s*.266)
  for(const x of [-1.48,0,1.48]){
   const z=s*.688,fur=x===0?paper:s>0?0xc37840:0x9a5c43
   b.cap(x,1.157,z,.382,.514,x===0?teal:navy,6,.289)
   b.cap(x,1.616,z,.416,.654,fur,8)
   for(const f of sides){
    b.cap(x+f*.251,2.224,z,.157,.211,fur,5,.076)
    b.box(x+f*.163,1.986,z+s*.362,.106,.157,.096,coal)
   }
  }
 }
 return b.finish()
}

function repeated(batch,n){
 const {geometry,material}=batch.finish().children[0]
 const mesh=new T.InstancedMesh(geometry,material,n)
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 mesh.boundingSphere=new T.Sphere(new T.Vector3(0,-25,0),62)
 mesh.castShadow=mesh.receiveShadow=true
 return mesh
}

export function railway(root,b){
 const rail=viaduct(b),loco=engine(),car=coach()
 const train=[loco,car,car.clone(),car.clone()]
 const wheels=repeated(axle(),8)
 const puff=prop('Steam')
 puff.cap(0,-.685,0,.261,.653,paper,7,.887)
 puff.cap(0,-.032,0,.887,.751,paper,7,.28)
 const cloud=repeated(puff,6)
 cloud.castShadow=false
 const link=prop('Drawbars')
 link.box(0,0,0,1,.142,.206,steel)
 const bars=repeated(link,3)
 root.add(...train,wheels,bars,cloud)
 // Distribute a whole number of driver turns around the lap. Each axle
 // follows its own tangent. The chassis rides the chord between the two.
 const roll=TAU*round(lap/(TAU*.456))/lap
 const matrix=new T.Matrix4(),spin=new T.Matrix4(),basis=new T.Matrix4()
 const along=new T.Vector3(),previous=new T.Vector3(),next=new T.Vector3()
 const pose=(m,a,b)=>{
  along.subVectors(b,a)
  const tilt=atan2(along.y,hypot(along.x,along.z)),yaw=atan2(-along.z,along.x)
  return m.makeRotationY(yaw).multiply(basis.makeRotationZ(tilt))
   .setPosition((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2)
 }
 const ride=time=>{
  const loop=((time%40)+40)%40/40,distance=loop*lap+26.5
  for(let i=0;i<train.length;i++){
   const car=train[i],d=distance-i*6.572
   const rear=rail(d-1.715),front=rail(d+1.715)
   for(let j=0;j<2;j++){
    const p=j?front:rear
    wheels.setMatrixAt(2*i+j,matrix.makeRotationY(p.yaw)
     .multiply(spin.makeRotationZ(-roll*(d+(j?1:-1)*1.715))).setPosition(p.center))
   }
   pose(matrix,rear.center,front.center)
   matrix.decompose(car.position,car.quaternion,car.scale)
   car.translateY(.31)
   car.updateMatrix()
   if(i){
    next.set(2.51,.302,0).applyMatrix4(car.matrix)
    bars.setMatrixAt(i-1,pose(matrix,next,previous).scale(along.set(next.distanceTo(previous),1,1)))
   }
   previous.set(-2.51,.302,0).applyMatrix4(car.matrix)
  }
  for(let i=0;i<6;i++){
   const u=(loop*30+i/6)%1,age=u*40/30
   const p=rail(distance+1.679-age*lap/40)
   const size=.085+1.153*sin(u*TAU/2)
   cloud.setMatrixAt(i,matrix.makeScale(size,size,size).setPosition(
    p.center.x+u*u*1.23,p.center.y+4.106+3.484*u,p.center.z+.343*u))
  }
  wheels.instanceMatrix.needsUpdate=bars.instanceMatrix.needsUpdate=cloud.instanceMatrix.needsUpdate=true
 }
 ride(0)
 return ride
}
