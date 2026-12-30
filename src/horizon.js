import * as T from 'three'
import {END,ground} from './course.js'
import {faces} from './detail.js'
import {prop,V,texture} from './art.js'
import {materials} from './city/finish.js'

const flat=new T.MeshLambertMaterial({vertexColors:true})
const plates={Glazing:[0,0],Enamel:[0,1],Murals:[1,0],'Shop windows':[1,1]}
const white=[.049,.119]
function atlas(){
 if(flat.map)return
 const paper=texture(1536,1536,(c,w,h)=>{
  c.fillStyle='#fff';c.fillRect(0,0,w,h)
  for(const mat of materials()){
   const plate=plates[mat.name]
   if(!plate)continue
   const [x,y]=plate,img=mat.map.image
   const paint=()=>{
    c.drawImage(mat.map.image,x*768+4,y*768+4,760,mat.name==='Enamel'?344:760)
    if(flat.map)flat.map.needsUpdate=true
   }
   if(img?.width)paint()
   else if(mat.map.isTexture){
    mat.map.onUpdate=()=>{
     if(mat.map.image?.width){paint();mat.map.onUpdate=null}
    }
   }
  }
 })
 flat.map=paper
}
// Build the distant silhouettes from the same lots as the near facades. A block
// becomes one draw, including all of its panes and individual roof heights.
export function silhouette(scene,...roots){
 const xyz=[],rgb=[],uv=[],tri=[],v=V()
 for(const root of roots){
  root.updateWorldMatrix(true,true)
  root.traverse(node=>{
   if(!node.isMesh||node.isInstancedMesh)return
   const g=node.geometry
   if(!g.index||!g.attributes.color)return
   const p=g.attributes.position,c=g.attributes.color
   const plate=plates[node.material.name]
   const ids=new Map()
   const corner=i=>{
    let n=ids.get(i)
    if(n===undefined){
     n=xyz.length/3
     ids.set(i,n)
     v.fromBufferAttribute(p,i).applyMatrix4(node.matrixWorld)
     xyz.push(v.x,v.y,v.z)
     rgb.push(c.getX(i),c.getY(i),c.getZ(i))
     if(plate){
      const size=node.material.name==='Enamel'?344:760
      uv.push((plate[0]*768+4+760*g.attributes.uv.getX(i))/1536,
       1-(plate[1]*768+4+size*(1-g.attributes.uv.getY(i)))/1536)
     }else uv.push(...white)
    }
    return n
   }
   faces(g,.51,(u,v,w)=>tri.push(corner(u),corner(v),corner(w)))
  })
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(tri);g.computeVertexNormals();g.computeBoundingSphere()
 const o=new T.Mesh(g,flat)
 o.name='Distant blocks'
 scene.add(o)
 return o
}

// The streets, crosswalks, parks and the outer districts share one hillside.
export function peninsula(scene){
 atlas()
 const b=prop('Peninsula')
 for(let s=-10;s<END;s+=2){
  const block=s>=8&&s%64>=8&&s%64<56
  const p=(x,d,h=-.114)=>[x,ground(s+d)+h,-s-d]
  for(const [l,r,c] of [
   [-77,-54,block?0x978776:0x758047],[-54,-9.6,block?0x97918a:0x646472],
   [9.6,54,block?0x97918a:0x646472],[54,77,block?0x978776:0x758047]
  ])b.face([p(l,0),p(r,0),p(r,2),p(l,2)],c)
  for(const x of [-77,77]){
   const edge=[p(x,0),p(x,2),p(x,2,-23),p(x,0,-23)]
   b.face(x<0?edge:edge.reverse(),0x756252)
  }
 }
 b.box(0,ground(END)-2.34,-END+1,154,4.27,2.1,0x684d44)
 const o=b.finish()
 for(const m of o.children){
  m.material=flat;m.castShadow=false
  const uv=m.geometry.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,...white)
 }
 scene.add(o)
}
