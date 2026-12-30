import * as T from 'three'

// Actors are posed in a little off-stage hierarchy. Their primitive transforms
// are written into the shared street batches once per visible performance.
const up=new T.Vector3(0,1,0)
export function makeActor(artist,variant=0){
 const parts=[]
 const root=new T.Group()
 function joint(parent,x,y,z,rx=0,ry=0,rz=0){
  const node=new T.Object3D()
  node.position.set(x,y,z)
  node.rotation.set(rx,ry,rz)
  parent.add(node)
  return node
 }
 function shape(kind){
  return (parent,x,y,z,w,h,d,color,rx,ry,rz)=>{
   const node=joint(parent,x,y,z,rx,ry,rz)
   node.userData={kind,w,h,d,color:new T.Color(color)}
   parts.push(node)
   return node
  }
 }
 const egg=shape('egg'),box=shape('box'),tube=shape('tube'),bell=shape('bell'),spike=shape('spike')
 const torus=shape('ring')
 function ring(parent,x,y,z,r,thickness,color,rx,ry,rz){
  const part=torus(parent,x,y,z,r,r,r,color,rx,ry,rz)
  part.userData.gauge=thickness/r
  return part
 }
 function bar(parent,p,q,r,color){
  const dir=new T.Vector3(q[0]-p[0],q[1]-p[1],q[2]-p[2])
  const part=tube(parent,(p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2,r,dir.length(),r,color)
  part.quaternion.setFromUnitVectors(up,dir.normalize())
  return part
 }
 const pose=artist({root,joint,egg,box,tube,bell,spike,bar,ring},variant)
 return {root,parts,pose}
}
