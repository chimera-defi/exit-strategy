import * as T from 'three'

// Street furniture is batched as many small, independent faces. Keep the
// original position, lighting and UV buffers and substitute an index that
// drops subpixel trim. Window panes and hand lettering stay intact.
const reduced=new WeakMap(),data=new WeakMap()
export function faces(source,threshold,add){
 const src=source.index.array,xyz=source.attributes.position.array
 for(let i=0;i<src.length;i+=3){
  const ia=src[i]*3,ib=src[i+1]*3,ic=src[i+2]*3
  const ax=xyz[ia]-xyz[ib],ay=xyz[ia+1]-xyz[ib+1],az=xyz[ia+2]-xyz[ib+2]
  const bx=xyz[ib]-xyz[ic],by=xyz[ib+1]-xyz[ic+1],bz=xyz[ib+2]-xyz[ic+2]
  const x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx
  if(x*x+y*y+z*z>=threshold)add(src[i],src[i+1],src[i+2])
 }
}
function coarse(source,limit){
 if(reduced.has(source))return reduced.get(source)
 const src=source.index.array
 let kept=0
 const to=new src.constructor(src.length)
 faces(source,limit,(u,v,w)=>{
  to[kept++]=u;to[kept++]=v;to[kept++]=w
 })
 if(kept>src.length*.83||!kept){reduced.set(source,source);return source}
 const far=new T.BufferGeometry()
 for(const [name,attr] of Object.entries(source.attributes))far.setAttribute(name,attr)
 far.setIndex(new T.BufferAttribute(to.slice(0,kept),1))
 far.boundingSphere=source.boundingSphere
 far.boundingBox=source.boundingBox
 reduced.set(source,far)
 return far
}
export function detail(root,distance){
 for(const m of root.children){
  if(!m.isMesh||!m.geometry.index||m.material.name!=='Plaster and wood'||m.geometry.index.count<2400)continue
  if(!data.has(m))data.set(m,{full:m.geometry,shadow:m.castShadow})
  const v=data.get(m)
  m.geometry=distance>70?coarse(v.full,.0021):v.full
  m.castShadow=v.shadow&&distance<95
 }
}

// Preserve object-space positions. Building colours use half floats (the
// painted highlights can exceed 1), normals use signed normalized bytes and
// the small UV coordinates of the sign atlases use 16-bit fixed point.
export function storeCity(scene){
 const done=new Set()
 scene.traverse(m=>{
  if(!m.isMesh||!m.geometry.index||done.has(m.geometry))return
  const g=m.geometry
  done.add(g)
  const {color,normal,uv}=g.attributes
  if(!color||color.itemSize!==3||!normal||!uv||color.count<300)return
  if(![color,normal,uv].every(a=>a.array instanceof Float32Array&&a.usage===T.StaticDrawUsage))return
  const c=new T.Float16BufferAttribute(color.array.length,3)
  const n=new T.Int8BufferAttribute(normal.array.length,3,true)
  const values=color.array,v=normal.array
  for(let i=0;i<values.length;i++)c.array[i]=T.DataUtils.toHalfFloat(values[i])
  for(let i=0;i<v.length;i++)n.array[i]=Math.round(127*v[i])
  g.setAttribute('color',c);g.setAttribute('normal',n)
  const src=uv.array
  for(let i=0;i<src.length;i++)if(src[i]<0||src[i]>1)return
  const a=new T.Uint16BufferAttribute(src.length,2,true)
  for(let i=0;i<src.length;i++)a.array[i]=Math.round(65535*src[i])
  g.setAttribute('uv',a)
 })
}

// Pick the mesh after the chase, split-screen or film camera has been set.
// Each view has its own projection and its own render resolution.
export function span(camera,height,point){
 const e=camera.matrixWorldInverse.elements
 const depth=-(e[2]*point.x+e[6]*point.y+e[10]*point.z+e[14])
 return height*.5*camera.projectionMatrix.elements[5]/Math.max(depth,.01)
}
export function dressCast(scene,crew){
 const viewport=new T.Vector4(),center=new T.Vector3()
 scene.onBeforeRender=(renderer,scene,camera)=>{
  const height=renderer.getCurrentViewport(viewport).w
  for(const r of crew){
   const root=r.root
   if(!root.visible)continue
   center.copy(root.position)
   center.y+=.88*root.scale.y
   r.setPixelHeight(1.84*root.scale.y*span(camera,height,center))
  }
 }
}
