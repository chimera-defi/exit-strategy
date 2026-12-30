import * as T from 'three'
import {materials} from './finish.js'

const palette=new Map()
function paint(c){
 if(!palette.has(c))palette.set(c,new T.Color(c))
 return palette.get(c)
}
export function batch(name,side){
 const layers=materials()
 const set=layers.map(()=>({xyz:[],rgb:[],uv:[],tri:[]}))
 const root=new T.Group()
 root.name=name
 let x0=0,y0=0,z0=0
 const origin=(x,y,z)=>{x0=x;y0=y;z0=z}
 // Local X runs right when looking at a shop. Both blocks have right-handed frames.
 function face(points,hex,layer=0,coords=null,level=1){
  const {xyz,rgb,uv,tri}=set[layer],base=xyz.length/3,c=paint(hex)
  let i=0
  for(const [x,y,z] of points){
   xyz.push(x0-side*z,y0+y,z0+side*x)
   const f=level*(.77+.23*Math.min(1,Math.max(0,(y+.75)/4)))
   rgb.push(c.r*f,c.g*f,c.b*f)
   if(coords)uv.push(coords[2*i],coords[2*i+1])
   else if(layer===5)uv.push((x+z)/3.84,y/3.84)
   else uv.push((x+.48*z)*.385,(y+.77*z)*.385)
   i++
  }
  tri.push(base,base+1,base+2)
  if(i===4)tri.push(base,base+2,base+3)
 }
 function box(x,y,z,w,h,d,c,yaw=0,roll=0,layer=0){
  const q=Math.cos(yaw),s=Math.sin(yaw),u=Math.cos(roll),v=Math.sin(roll)
  const pt=(i,j,k)=>{
   const a=(i*w*u-j*h*v)*.5,b=(i*w*v+j*h*u)*.5
   return [x+a*q+k*d*.5*s,y+b,z-a*s+k*d*.5*q]
  }
  const a=pt(-1,-1,1),b=pt(1,-1,1),e=pt(1,1,1),f=pt(-1,1,1)
  const g=pt(-1,-1,-1),l=pt(1,-1,-1),m=pt(1,1,-1),n=pt(-1,1,-1)
  face([a,b,e,f],c,layer)
  face([l,g,n,m],c,layer)
  face([a,f,n,g],c,layer,null,.88)
  face([b,l,m,e],c,layer,null,.88)
  face([f,e,m,n],c)
  face([a,g,l,b],c,0,null,.65)
 }
 function rod(from,to,r,c,n=5){
  const v=new T.Vector3().fromArray(to).sub(new T.Vector3().fromArray(from)).normalize()
  const a=new T.Vector3().crossVectors(v,Math.abs(v.y)>.96?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize().multiplyScalar(r)
  const b=new T.Vector3().crossVectors(v,a)
  let last
  for(let i=0;i<=n;i++){
   const k=i*2*Math.PI/n,t=a.clone().multiplyScalar(Math.cos(k)).addScaledVector(b,Math.sin(k)).toArray()
   const pair=[from.map((x,j)=>x+t[j]),to.map((x,j)=>x+t[j])]
   if(last)face([last[0],pair[0],pair[1],last[1]],c)
   last=pair
  }
 }
 function pane(x,y,z,w,h,yaw,cell,layer=1,tint=0xffffff){
  const co=Math.cos(yaw)*w*.5,si=Math.sin(yaw)*w*.5
  const cols=layer===3?2:layer===4?6:4,tile=1/cols
  const u=(cell%cols)*tile,v=1-(Math.floor(cell/cols)+1)*tile,r=layer===3?.006:.0013
  face([[x-co,y-h/2,z+si],[x+co,y-h/2,z-si],[x+co,y+h/2,z-si],[x-co,y+h/2,z+si]],tint,layer,
   [u+r,v+r,u+tile-r,v+r,u+tile-r,v+tile-r,u+r,v+tile-r])
 }
 function front(r){
  return (x,y,z,w,h,trim,yaw=0,split=2,display)=>{
   const q=Math.cos(yaw),s=Math.sin(yaw)
   const bar=(a,b,t,l,m,d,color=trim)=>box(x+a*q+t*s,y+b,z-a*s+t*q,l,m,d,color,yaw)
   const skin=Math.min(.092,w*.095)
   const cell=Math.floor(r()*16)
   pane(x+s*.024,y,z+q*.024,w,h,yaw,display??cell,display==null?1:4)
   for(const a of [-1,1])bar(a*(w-skin)*.5,0,.066,skin,h,.132)
   bar(0,h/2,.079,w+.1,.102,.164)
   bar(0,-h/2,.103,w+.15,.092,.202)
   bar(0,h*.173,.076,w-2*skin,.048,.075)
   for(let j=1;j<split;j++)bar((j/split-.5)*w,0,.056,.042,h-.08,.058)
   bar(0,h/2-.078,.041,w-2*skin,.061,.052,0x423741)
  }
 }
 function finish(){
  set.forEach(({xyz,rgb,uv,tri},i)=>{
   if(!tri.length)return
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
   g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setIndex(tri)
   g.computeVertexNormals()
   g.computeBoundingSphere()
   const mesh=new T.Mesh(g,layers[i])
   mesh.name=name+' '+layers[i].name
   mesh.receiveShadow=true
   mesh.castShadow=i===0||i===5
   root.add(mesh)
  })
  return root
 }
 return {box,face,rod,pane,origin,front,finish}
}
