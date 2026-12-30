import * as T from 'three'

// One instanced draw per shape across every performer. Rings have a per-instance
// tube width. This keeps the bicycle tyres and the investor's glasses round.
function sizeRing(shader){
 shader.vertexShader='attribute float gauge;\n'+shader.vertexShader.replace(
  '#include <begin_vertex>',
  'vec3 transformed = vec3(position) + normal * (gauge - 0.125);'
 )
}

function contact(){
 const alpha=new Uint8Array(32*32*4)
 for(let y=0;y<32;y++)for(let x=0;x<32;x++){
  const i=4*(x+y*32)
  const r=((x-15.5)/15)**2+((y-15.5)/15)**2
  alpha[i]=alpha[i+1]=alpha[i+2]=255
  alpha[i+3]=255*Math.max(0,1-r)**1.4
 }
 const map=new T.DataTexture(alpha,32,32)
 map.magFilter=map.minFilter=T.LinearFilter
 map.needsUpdate=true
 return new T.MeshBasicMaterial({map,color:0x251e33,opacity:.61,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
}

export function stage(models,capacity){
 const root=new T.Group()
 root.name='The people on the hill'
 const geoms={
  egg:new T.SphereGeometry(1,10,7),far:new T.SphereGeometry(1,6,4),box:new T.BoxGeometry(),
  tube:new T.CylinderGeometry(1,1,1,9),
  bell:new T.CylinderGeometry(.63,1,1,10),
  spike:new T.ConeGeometry(1,1,9),
  ring:new T.TorusGeometry(1,.125,6,18),shadow:new T.PlaneGeometry()
 }
 const max={shadow:1}
 for(const actor of models){
  const n={}
  for(const {userData:{kind:k}} of actor.parts){
   n[k]=(n[k]||0)+1
   max[k]=Math.max(n[k],max[k]||0)
  }
 }
 max.far=max.egg
 const paint=new T.MeshStandardMaterial({roughness:.6})
 const wire=paint.clone()
 wire.onBeforeCompile=sizeRing
 const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
 depth.onBeforeCompile=sizeRing
 const meshes={}
 for(const [kind,g] of Object.entries(geoms)){
  if(!max[kind])continue
  const shadow=kind==='shadow'
  const n=max[kind]*capacity
  const mesh=new T.InstancedMesh(g,shadow?contact():kind==='ring'?wire:paint,n)
  mesh.name='Street cast · '+kind
  mesh.count=0
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  if(!shadow)mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(3*n),3).setUsage(T.DynamicDrawUsage)
  if(kind==='ring'){
   mesh.customDepthMaterial=depth
   g.setAttribute('gauge',new T.InstancedBufferAttribute(new Float32Array(n),1).setUsage(T.DynamicDrawUsage))
  }
  // Selection below is in world space. A stale bound from a previous street
  // would otherwise cull this street as soon as the camera turned around.
  mesh.frustumCulled=false
  mesh.castShadow=mesh.receiveShadow=!shadow
  meshes[kind]=mesh
  root.add(mesh)
 }
 const mat=new T.Matrix4(),scale=new T.Vector3()
 const tangent=new T.Vector3(),across=new T.Vector3(),normal=new T.Vector3()
 const begin=()=>{for(const m of root.children)m.count=0}
 function add(actor,x,y,z,yaw,grade,cycle,extent=1,distance=0){
  actor.root.position.set(x,y,z)
  actor.root.rotation.set(0,yaw,0)
  actor.root.scale.setScalar(extent)
  actor.root.updateMatrixWorld(true)
  for(const part of actor.parts){
   if(!part.visible)continue
   const {w,h,d,color,kind,gauge}=part.userData
   const far=distance>37
   if(far&&Math.max(w,h,d)<distance*.00091)continue
   const item=meshes[far&&kind==='egg'?'far':kind],i=item.count++
   mat.copy(part.matrixWorld).scale(scale.set(w,h,d))
   item.setMatrixAt(i,mat)
   item.setColorAt(i,color)
   if(kind==='ring')item.geometry.attributes.gauge.setX(i,gauge)
  }
  // Project heading onto the road plane. Both axes stay flush when a
  // bicycle turns across the grade and its long axis points across the hill.
  const forwardZ=-Math.sin(yaw)
  tangent.set(Math.cos(yaw),grade*forwardZ,forwardZ).normalize()
  normal.set(0,1,-grade).normalize()
  across.crossVectors(normal,tangent)
  mat.makeBasis(tangent,across,normal).setPosition(x,y+.016,z)
  mat.scale(scale.set((cycle?2.36:1.55)*extent,1.05*extent,1))
  meshes.shadow.setMatrixAt(meshes.shadow.count++,mat)
 }
 function upload(a,n){
  if(!a)return
  a.clearUpdateRanges()
  a.addUpdateRange(0,n*a.itemSize)
  a.needsUpdate=true
 }
 function finish(){
  for(const m of root.children){
   m.visible=!!m.count
   if(m.visible){
    upload(m.instanceMatrix,m.count)
    upload(m.instanceColor,m.count)
    upload(m.geometry.attributes.gauge,m.count)
   }
  }
 }
 return {root,begin,add,finish}
}
