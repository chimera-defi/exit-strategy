import * as T from 'three'
import {clamp} from './course.js'

// The swivel sits on the exposed chrome piston under the seat. Both the
// seagull and the raccoons use this chair, at two different scales.
export function hitch(root,point=new T.Vector3()){
 return point.set(0,.413*root.scale.y,0).applyQuaternion(root.quaternion).add(root.position)
}

const sides=8
const sleeve=[
 [0,.054,0x1b2234],[.078,.054,0x304354],[.084,.055,0xe8ecdd],
 [.106,.055,0xb8cdda],[.108,.048,0x434047],[.184,.048,0x26263b],
 [.187,.05,0xf5ebca],[.201,.05,0xdae2de],[.203,.048,0x182b38],
 [.231,.048,0x242434],[.249,.035,null]
]
const barrel=Array.from({length:10},(_,i)=>[(i+1)/11,.035,null])
const rings=[...sleeve,...barrel,...[...sleeve].reverse()]
const n=rings.length*sides
const sin=[],cos=[]
for(let j=0;j<sides;j++){
 sin.push(Math.sin(j*Math.PI*2/sides))
 cos.push(Math.cos(j*Math.PI*2/sides))
}
const orange=new T.Color(0xffaa18),teal=new T.Color(0x2defdf)
const cuffs=rings.map(([,r,paint])=>paint==null?null:new T.Color(paint))
const index=[]
for(let i=1;i<rings.length;i++)for(let j=0;j<sides;j++){
 const a=(i-1)*sides+j,b=(i-1)*sides+(j+1)%sides
 index.push(a,b,a+sides,b,b+sides,a+sides)
}

export function tether(){
 const geometry=new T.BufferGeometry()
 const attribute=name=>{
  const a=new T.BufferAttribute(new Float32Array(3*n),3)
  a.setUsage(T.DynamicDrawUsage);geometry.setAttribute(name,a)
  return a
 }
 const vertices=attribute('position'),normals=attribute('normal'),ink=attribute('color')
 geometry.setIndex(index)
 const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.43,metalness:.18}))
 mesh.name='Elastic tow line'
 mesh.castShadow=true
 const a=new T.Vector3(),b=new T.Vector3(),side=new T.Vector3()
 const delta=new T.Vector3(),across=new T.Vector3()
 geometry.boundingSphere=new T.Sphere()
 let rival
 function connect(from,to,other,charge,release,time){
  hitch(from,a);hitch(to,b)
  delta.subVectors(b,a)
  const length=delta.length()
  if(length<.01){mesh.visible=false;return}
  if(rival!==other){
   rival=other
   for(let i=0;i<rings.length;i++){
    const c=cuffs[i]??(rival?teal:orange)
    for(let j=0;j<sides;j++)ink.setXYZ(i*sides+j,c.r,c.g,c.b)
   }
   ink.needsUpdate=true
  }
  mesh.material.emissive.setHex(release?0x49fffe:0xff8e15)
  mesh.material.emissiveIntensity=charge*(1.15+.28*Math.sin(time))
  mesh.position.lerpVectors(a,b,.5)
  geometry.boundingSphere.radius=.5*length+.23
  const flat=Math.hypot(delta.x,delta.z)
  if(flat<1e-6)side.set(1,0,0)
  else side.set(delta.z/flat,0,-delta.x/flat)
  const scale=Math.min(1,length/1.76)
  const sag=scale*(1-charge)*clamp((2.72-length)*.23,.009,.118)*flat/length
  const end=.249*scale/length
  for(let i=0;i<rings.length;i++){
   const [d,radius]=rings[i]
   const u=i<sleeve.length?d*scale/length:i>=rings.length-sleeve.length?1-d*scale/length:end+d*(1-2*end)
   const x=delta.x*(u-.5),y=delta.y*(u-.5)-sag*4*u*(1-u),z=delta.z*(u-.5)
   across.copy(delta);across.y-=4*sag*(1-2*u)
   across.cross(side).normalize()
   for(let j=0;j<sides;j++){
    const nx=side.x*cos[j]+across.x*sin[j],ny=across.y*sin[j],nz=side.z*cos[j]+across.z*sin[j]
    const r=radius*(1+charge*.46)
    const k=i*sides+j
    normals.setXYZ(k,nx,ny,nz)
    vertices.setXYZ(k,x+r*nx,y+r*ny,z+r*nz)
   }
  }
  normals.needsUpdate=vertices.needsUpdate=true
 }
 return {mesh,connect}
}
