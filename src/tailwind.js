import * as T from 'three'
import {SEA,clamp} from './course.js'

const {sin,cos}=Math
const paints=[0xffc954,0x42ebdb,0xd398ff,0xffdb64,0xff527e,0x7dc7ff]
const length=25,strands=6*2
const offset=(j,i)=>2*(j*length+i)

// Sampled from simulation ticks, so the two edges remain attached at the
// same place on slow screens and in a replay. Across a roll they braid.
function location(sample,side,out,socket){
 const [x,y,z,yaw,pitch,lean,roll,wing,,,id]=sample
 if(!wing){
  const u=(id?.59:1.04)*side
  return out.set(x+u*cos(yaw),SEA+.066,z-u*sin(yaw))
 }
 const scale=id?.88:1
 const X=socket.x*scale,Y=socket.y*scale
 const r=-lean-roll
 const dx=X*cos(r)-Y*sin(r),h=Y*cos(r)+X*sin(r)
 const hz=socket.z*scale
 const dy=h*cos(pitch)-hz*sin(pitch),dz=h*sin(pitch)+hz*cos(pitch)
 return out.set(x+dx*cos(yaw)+dz*sin(yaw),y+dy,z-dx*sin(yaw)+dz*cos(yaw))
}
const buffers=(n,size)=>new T.BufferAttribute(new Float32Array(size*n),size).setUsage(T.DynamicDrawUsage)
export function tailwind(root,cast){
 const geo=new T.BufferGeometry(),indices=[]
 const pos=buffers(2*strands*length,3),colour=buffers(2*strands*length,4)
 geo.setAttribute('position',pos)
 geo.setAttribute('color',colour)
 for(let j=0;j<strands;j++)for(let i=0;i<length-1;i++){
  const k=offset(j,i)
  indices.push(k,k+1,k+2,k+1,k+3,k+2)
 }
 geo.setIndex(indices)
 const mat=new T.MeshBasicMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,vertexColors:true,
  blending:T.AdditiveBlending,toneMapped:false})
 mat.forceSinglePass=true
 const mesh=new T.Mesh(geo,mat)
 mesh.name='Six wakes'
 mesh.frustumCulled=false;root.add(mesh)
 const point=new T.Vector3(),stripe=paints.map(k=>new T.Color(k))
 const foam=new T.Color(0x9fe5eb)
 return (g,t,camera,reduce)=>{
  const frames=g.ipo.plumes
  mesh.visible=!!frames?.length
  if(!mesh.visible)return
  const loud=g.ipo.roll?1.3:.88
  const view=new T.Vector3().setFromMatrixColumn(camera.matrix,0)
  for(let j=0;j<strands;j++){
   const id=j>>1,side=j%2?1:-1
   const rider=cast[id],socket=rider.tips[j%2]
   rider.root.updateWorldMatrix(true,false)
   for(let i=0;i<length;i++){
    const u=i/(length-1)
    const sample=frames[Math.max(0,frames.length-i-1)][id],f=sample[7]
    const before=i>=frames.length
    const alpha=f?(.31+.36*g.boost)*f:.4*sample[9]
    const fade=(before?0:alpha)*(1-u)**1.43*(reduce?.42:1)*clamp(g.lead.v/25)
    const k=offset(j,i),tint=f?stripe[id]:foam
    const width=f?loud*(.058+.23*u):.107+.27*u
    if(i===0&&f)point.copy(socket).applyMatrix4(rider.root.matrixWorld)
    else location(sample,side,point,socket)
    if(!f){
     point.x+=side*u*(1+.075*sin(t*16-i))*cos(sample[3])
     point.y+=.038+.037*sin(i*3+t*14)
     point.z-=side*u*sin(sample[3])
    }
    const a=sample[3]
    const dx=f?view.x:cos(a),dy=f?view.y:.008,dz=f?view.z:-sin(a)
    for(let b=0;b<2;b++){
     const w=b?width:-width
     pos.setXYZ(k+b,point.x+w*dx,point.y+w*dy,point.z+w*dz)
     colour.setXYZW(k+b,tint.r,tint.g,tint.b,fade)
    }
   }
  }
  pos.needsUpdate=colour.needsUpdate=true
 }
}
