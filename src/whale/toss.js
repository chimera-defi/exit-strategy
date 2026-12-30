import * as T from 'three'
import {leap,ease} from './motion.js'
import {crown} from './torso.js'
import {ferryCap} from './cap.js'
const {abs,PI,sin,cos,min,max}=Math
const TAU=2*PI
const launch=.277,catchTime=.7
const harbour=-5.15
const rest=crown(harbour)-.013
function forward(vector,pose){
 const {x,y,z,roll,yaw,pitch}=pose
 const q=vector.applyEuler(new T.Euler(roll,yaw,pitch,'ZYX'))
 q.x+=x;q.y+=y;q.z+=z
 return q
}
export function hatSeat(pose){
 return forward(new T.Vector3(harbour,rest,0),pose)
}
const first=hatSeat(leap(launch)),last=hatSeat(leap(catchTime))
const arc=t=>4*t*(1-t)
export function toss(u,pose=leap(u)){
 const f=min(1,max(0,(u-launch)/(catchTime-launch))),h=arc(f)
 const afloat=f>0&&f<1
 const seat=hatSeat(pose)
 const at=afloat?first.clone().lerp(last,f):seat.clone()
 at.y+=13.55*h
 at.z+=1.38*h
 const bob=ease(catchTime,catchTime+.024,u)*ease(catchTime+.093,catchTime+.024,u)
 const pitch=pose.pitch+.093-.18*bob
 const spin=ease(.03,.969,f)
 const orientation=new T.Euler(pose.roll*(1-h)+.211*h*cos(TAU*f),pose.yaw+TAU*spin,
  pitch*(1-h)+h*(.284*sin(1.7*TAU*f)-.054),'ZYX')
 return {at,seat,orientation,f}
}

// The two jets travel up together under the little hull and peel away
// into separate fans of spray as it spins out of reach.
function fountain(){
 const lengths=30,sides=8
 const pos=new T.BufferAttribute(new Float32Array(lengths*sides*3*2),3)
 const colors=[],index=[],colour=new T.Color()
 for(let dir=0;dir<2;dir++)for(let row=0;row<lengths;row++){
  const t=row/(lengths-1)
  for(let k=0;k<sides;k++){
   const j=dir*lengths*sides+row*sides,i=j+k,n=j+(k+1)%sides
   if(row)index.push(i-sides,i,n,n,n-sides,i-sides)
   const light=(k%3===0?.735:.36)+t*.235
   colour.setHex(0x189ac5).lerp(new T.Color(0xe4fdff),light)
   colors.push(colour.r,colour.g,colour.b)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',pos)
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setIndex(index)
 const stream=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.83,depthWrite:false,forceSinglePass:true,side:T.DoubleSide}))
 stream.name='Lifting spout'
 stream.frustumCulled=false
 stream.renderOrder=2
 function update(u,time,seat,tip){
  const k=ease(.246,.309,u)*ease(.546,.436,u)
  stream.visible=k>.002
  if(!stream.visible)return
  stream.material.opacity=k*.847
  const spread=ease(.346,.473,u)
  for(let dir=0;dir<2;dir++){
   const sign=2*dir-1
   for(let j=0;j<lengths;j++){
    const t=j/(lengths-1)
    const s=k*t
    const radius=(.194+.199*t+.054*sin(time*17-t*27))*(1+.137*sin(12*t-7*time))*ease(1,.794,t)
    const x=seat.x+(tip.x-seat.x)*s+sign*(.28+spread*3.93)*t*t-.24*sin(5*t)*t+.127*t*sin(time*5+4*t)
    const y=seat.y+(tip.y-seat.y+.52)*s+1.93*spread*arc(t)-1.21*spread*t
    const z=seat.z+(tip.z-seat.z)*s+sign*(.24+.78*t*t)-.142*sin(3*t)*t
    for(let i=0;i<sides;i++){
     const a=TAU*i/sides+.075*sin(time*15+14*t)
     pos.setXYZ(dir*lengths*sides+j*sides+i,x+radius*cos(a),y,z+radius*sin(a))
    }
   }
  }
  pos.needsUpdate=true
 }
 return {stream,update}
}
function pearls(){
 const count=318
 const geom=new T.IcosahedronGeometry(1,0)
 const drops=new T.InstancedMesh(geom,new T.MeshBasicMaterial({toneMapped:false}),count)
 const seeds=[],tmp=new T.Object3D()
 let seed=807242
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 for(let i=0;i<count;i++){
  const dir=i%2?1:-1,start=.265+.198*rand()
  const origin=hatSeat(leap(start)),end=hatSeat(leap(start+.343))
  const span=.192+.231*rand(),side=dir*(1.16+rand()*5.28)
  const lift=3.46+rand()**.59*10.14
  const finishX=end.x+side*2.08
  seeds.push({origin,start,span,finishX,lift,dz:rand()*8-4,r:.065+.152*rand()**2})
  drops.setColorAt(i,new T.Color([0x6debef,0xadebf5,0xfffcf4,0x52bbeb][i%4]))
 }
 drops.name='Pearled spray'
 drops.frustumCulled=false
 function update(u,time){
  drops.visible=u>.265&&u<.889
  if(!drops.visible)return
  let i=0
  for(const a of seeds){
   const f=(u-a.start)/a.span
   if(f<0||f>1)continue
   const x=a.origin.x+(a.finishX-a.origin.x)*f
   const h=a.lift*arc(f)-14.85*f*f
   const y=a.origin.y+h
   const z=a.origin.z+f*a.dz
   tmp.position.set(x,y,z)
   const r=a.r*ease(1,.636,f)*ease(0,.106,f)
   const dx=a.finishX-a.origin.x,dy=a.lift*(4-8*f)-29.7*f
   tmp.scale.set(r,r*(1+.012*abs(dy)),r)
   tmp.rotation.set(0,.7*time,-Math.atan2(dx,dy))
   tmp.updateMatrix()
   drops.setMatrixAt(i++,tmp.matrix)
  }
  drops.count=i
  drops.instanceMatrix.needsUpdate=true
 }
 return {drops,update}
}
export function capAndSpout(night){
 const root=new T.Group(),cap=ferryCap(night)
 const fan=fountain(),dew=pearls()
 root.add(fan.stream,dew.drops,cap)
 return {root,update(u,time,pose){
  const {at,seat,orientation}=toss(u,pose)
  cap.position.copy(at)
  cap.rotation.copy(orientation)
  cap.userData.update(u)
  fan.update(u,time,seat,at)
  dew.update(u,time)
 }}
}
