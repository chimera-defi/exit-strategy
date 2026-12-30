import * as T from 'three'
import {chronometer} from './chronometer.js'
import {craft} from './hydrofoil.js'
import {colors,desks,echo,frameOf,ORIGIN} from './allHands.js'
import {SEA,clamp} from './course.js'
import {place} from './art.js'

const {hypot,sin,cos,PI}=Math

function ribbon(parent,color){
 const g=new T.BufferGeometry(),xy=new Float32Array(1500*3),indices=[]
 for(let i=0;i<749;i++){
  const j=i*2
  indices.push(j,j+1,j+2,j+2,j+1,j+3)
 }
 const pos=new T.BufferAttribute(xy,3).setUsage(T.DynamicDrawUsage)
 g.setIndex(indices);g.setAttribute('position',pos)
 const band=new T.Mesh(g,new T.MeshBasicMaterial({color,toneMapped:false,fog:false,side:T.DoubleSide,
  transparent:true,depthWrite:false,opacity:1}))
 band.renderOrder=1;band.frustumCulled=false
 parent.add(band)
 return (path,end,width,alpha,y=.22)=>{
  band.visible=!!path&&end>0
  if(!band.visible)return
  let i=0
  for(let j=0;j<=end;j++){
   const p=path[j],q=path[Math.max(0,j-1)],f=path[Math.min(end,j+1)]
   const x=f.x-q.x,z=f.s-q.s
   const k=width/Math.max(.0001,hypot(x,z))
   xy[i++]=p.x+z*k;xy[i++]=y;xy[i++]=-p.s+x*k
   xy[i++]=p.x-z*k;xy[i++]=y;xy[i++]=-p.s-x*k
  }
  band.material.opacity=alpha
  pos.needsUpdate=true
  g.setDrawRange(0,6*end)
 }
}
function pilot(root){
 const cone=new T.Mesh(new T.ConeGeometry(.91,1.43,5),
  new T.MeshBasicMaterial({color:0xfffce0,toneMapped:false}))
 cone.rotation.x=-PI/2
 root.add(cone)
 const keel=new T.Mesh(new T.RingGeometry(2.42,2.77,47),new T.MeshBasicMaterial({color:0xffec6a,toneMapped:false}))
 keel.rotation.x=-PI/2
 root.add(keel)
 return (m,t)=>{
  const a=m.actor
  cone.visible=keel.visible=!m.success
  if(m.success)return
  const pointing=m.stage==='plan'?m.drawing[0]:null
  const heading=pointing?Math.atan2(pointing.x,pointing.s):a.a
  const r=3.62+.23*sin(t*5)
  cone.position.set(a.x+sin(heading)*r,.87,-a.s-cos(heading)*r)
  cone.rotation.set(-PI/2,-heading,0,'YXZ')
  keel.position.set(a.x,.65,-a.s)
 }
}
export function boardCamera(camera){
 const aspect=camera.aspect
 const dist=156,tilt=aspect<.83?.283:.532
 const radius=Math.max(38/aspect,aspect>1.82?39:41)
 camera.position.set(0,SEA+dist*cos(tilt),-ORIGIN+dist*sin(tilt))
 camera.up.set(0,1,0)
 camera.lookAt(0,SEA,-ORIGIN)
 camera.fov=Math.atan(radius/dist)*360/PI
 camera.updateProjectionMatrix()
 camera.updateMatrixWorld()
}
export function tablePoint(camera,x,y){
 const pos=new T.Vector3(x*2-1,1-y*2,.4).unproject(camera)
 const eye=camera.position
 pos.sub(eye).multiplyScalar((SEA+.6-eye.y)/pos.y).add(eye)
 return {x:pos.x,s:-pos.z-ORIGIN}
}
function prediction(root){
 const marker=new T.InstancedMesh(new T.CircleGeometry(.49,16),
  new T.MeshBasicMaterial({color:0xe9ffdc,fog:false,toneMapped:false}),68)
 const temp=new T.Object3D()
 marker.frustumCulled=false;root.add(marker)
 const crash=new T.Group()
 root.add(crash)
 const flare=new T.MeshBasicMaterial({color:0xff5028,toneMapped:false,fog:false})
 const shine=new T.MeshBasicMaterial({color:0xfffee2,toneMapped:false,fog:false})
 const dot=new T.Mesh(new T.CircleGeometry(2.32,25),flare)
 dot.rotation.x=-PI/2
 crash.add(dot)
 for(const i of [-1,1]){
  const bar=new T.Mesh(new T.BoxGeometry(3.21,.2,.77),shine)
  bar.rotation.y=i*PI/4
  bar.position.y=.12
  crash.add(bar)
 }
 return (look,t)=>{
  const frames=look?.frames,count=frames?.length||0
  let n=0
  marker.visible=count>1;crash.visible=!!(look?.issue&&count)
  if(!marker.visible)return
  const p=frames[count-1]
  if(crash.visible){
   crash.position.set(p.x,2.95,-p.s)
   crash.scale.setScalar(1+.108*sin(t*9))
  }
  marker.material.color.set(look.issue?0xff7850:0xc8ffb6)
  temp.rotation.x=-PI/2
  for(let i=1+Math.floor(t*45)%17;i<count;i+=17){
   const f=frames[i]
   temp.position.set(f.x,1.73,-f.s)
   temp.updateMatrix()
   marker.setMatrixAt(n++,temp.matrix)
  }
  marker.count=n;marker.instanceMatrix.needsUpdate=true
 }
}
export function waterClock(scene,camera,crew){
 const board=chronometer(scene),root=board.root
 const pointer=pilot(root),forecast=prediction(root)
 const tails=colors.map(c=>ribbon(root,c)),stroke=ribbon(root,0xffef8b)
 const earlier=craft(new Set())
 const ferries=Array.from({length:5},()=>place(root,earlier.clone(),0,0,0))
 const sparkle=new T.InstancedMesh(new T.BoxGeometry(.37,.21,1),
  new T.MeshBasicMaterial({toneMapped:false}),192)
 const temp=new T.Object3D(),tint=new T.Color()
 sparkle.frustumCulled=false;root.add(sparkle)
 function light(m,t){
  const done=m.success&&m.stage==='finish'
  let n=0
  for(const d of desks){
   for(let j=0;j<(done?32:6);j++){
    const a=3.41*j+t*(done?.51:.43)+d.id
    const u=(j*.28+t*(done?.63:.45))%1
    const r=done?u*8:4.7+u*.88
    temp.position.set(d.x+r*cos(a),1.31+(done?u*(15+j%3-u*15):u*1.25),-d.s+r*sin(a))
    temp.rotation.set(a*2,a,a*4)
    temp.scale.setScalar((1-u)*(done?1.64:.88))
    temp.updateMatrix()
    sparkle.setMatrixAt(n,temp.matrix)
    sparkle.setColorAt(n++,tint.set(j%3?d.color:'#fffdd0'))
   }
  }
  sparkle.count=n;sparkle.instanceMatrix.needsUpdate=sparkle.instanceColor.needsUpdate=true
 }
 return (g,look)=>{
  const m=g.bay?.meeting,t=g.time
  board.update(m,t)
  if(!m)return
  boardCamera(camera)
  pointer(m,t)
  forecast(look,t)
  light(m,t)
  for(const [i,skiff] of ferries.entries()){
   const track=m.team[i]
   const current=track?.frames===m.frames&&!m.success
   skiff.visible=!!track&&!current&&m.stage!=='plan'
   if(!skiff.visible)continue
   const a=echo(m,i)
   skiff.visible=hypot(a.x,a.s)>2.49
   if(!skiff.visible)continue
   const y=.43+.081*sin(t*3+i)
   skiff.position.set(a.x,y,-a.s)
   skiff.rotation.set(.009*a.v,-a.a,.286*a.turn,'YXZ')
   skiff.scale.setScalar(1.75)
   const r=crew[i+1]
   r.root.visible=true
   r.root.position.set(a.x,SEA+y+.68,-ORIGIN-a.s)
   r.root.rotation.copy(skiff.rotation)
   r.root.scale.setScalar(1.73)
   r.update({time:t,dt:0,speed:a.v,steer:a.turn,boost:a.v/32,air:0,look:0,
    hit:0,victory:m.success&&m.stage==='finish'?clamp(m.age*2):0,soggy:0})
  }
  for(const [i,tail] of tails.entries()){
   const past=m.team.find(a=>a.id===i)
   const active=m.target===i&&!m.success
   if(past)tail(past.frames,frameOf(m,past),.43,m.stage==='plan'?.7:1)
   else if(active)tail(m.frames,m.frame,.54,1,.49)
   else tail(null)
  }
  if(m.drawing.length){
   // A screen can deliver more pointer samples than the clock has ticks.
   const route=[{x:0,s:0},...m.drawing]
   const steps=Math.ceil(route.length/744)
   const selected=route.filter((p,i)=>!(i%steps)||i===route.length-1)
   stroke(selected,selected.length-1,.28,.84,1.34)
  }else stroke(null)
 }
}
