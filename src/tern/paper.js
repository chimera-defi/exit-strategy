import * as T from 'three'

// Coordinates in millimetres. Folded paper keeps an independent normal
// on each side of a crease. The two palettes share every fold and seam.
const stock={
  rim:0xfff9df,paper:0xfff2cb,cream:0xffe6ab,shade:0xd9d8bd,
  pearl:0xc2dce0,blue:0x94bcc9,indigo:0x325779,ink:0x132d49,
  cap:0x12223e,dark:0x061124,coal:0x020817,white:0xfffdf0,
  light:0xfff1bf,snow:0xe9f3f4,gray:0xadccda,shadow:0x7394a6,
  scarlet:0xf54a29,cherry:0xaf2319,red:0xff7840,seal:0x741a26,
  brass:0xe58c17,coin:0xffc745,glint:0xfff4a8,copper:0x914423
}
const saffron={...stock,rim:0xffffab,paper:0xffbb36,cream:0xff9511,
  shade:0xe67312,pearl:0xffcc66,blue:0xcc6121,indigo:0x733727}
export const point=(...xyz)=>new T.Vector3(...xyz)
export function mount(parent,name,x=0,y=0,z=0){
  const node=new T.Group()
  node.name=name
  node.position.set(x,y,z)
  parent.add(node)
  return node
}

export function sheet(parent,name,material,paint=false){
  const geometry=new T.BufferGeometry()
  const mesh=new T.Mesh(geometry,material)
  mesh.name=name
  parent.add(mesh)
  const points=[],tints=[]
  function face(a,b,c,tint){
    points.push(a,b,c)
    tints.push(tint)
  }
  function strip(a,b,c,d,top,bottom=top){
    face(a,b,c,top)
    face(a,c,d,bottom)
  }
  function colors(palette){
    const rgb=[],color=new T.Color()
    for(const key of tints){
      color.set(palette[key])
      for(let j=0;j<3;j++)rgb.push(color.r,color.g,color.b)
    }
    return new T.Float32BufferAttribute(rgb,3)
  }
  function finish(moving=false){
    const vertex=new T.Float32BufferAttribute(new Float32Array(3*points.length),3)
    const ivory=colors(stock),gold=paint?colors(saffron):ivory
    geometry.setAttribute('position',vertex)
    if(moving)vertex.setUsage(T.DynamicDrawUsage)
    function place(){
      for(let i=0;i<points.length;i++){
        const p=points[i]
        vertex.setXYZ(i,p.x,p.y,p.z)
      }
      vertex.needsUpdate=true
      geometry.computeVertexNormals()
    }
    function tint(earned){
      const choice=earned?gold:ivory
      if(geometry.getAttribute('color')!==choice)geometry.setAttribute('color',choice)
    }
    place()
    tint(false)
    // The full envelope avoids trimming a wing to its first pose.
    if(moving)geometry.boundingSphere=new T.Sphere(point(),580)
    return {place,tint,mesh}
  }
  // Polygonal tubes are also used for the cord, brass edges and toes.
  function rod(a,b,ra,rb,key,n=6){
    const dir=point().subVectors(b,a).normalize()
    const u=point().crossVectors(dir,Math.abs(dir.y)>.9?point(1,0,0):point(0,1,0)).normalize()
    const v=point().crossVectors(dir,u)
    const end=(p,r,i)=>p.clone().addScaledVector(u,r*Math.cos(i*2*Math.PI/n)).addScaledVector(v,r*Math.sin(i*2*Math.PI/n))
    for(let i=0;i<n;i++){
      const c=end(a,ra,i),d=end(a,ra,i+1),e=end(b,rb,i+1),f=end(b,rb,i)
      strip(c,d,e,f,Array.isArray(key)?key[i%key.length]:key)
      face(a,d,c,Array.isArray(key)?key[0]:key)
      face(b,f,e,Array.isArray(key)?key[0]:key)
    }
  }
  // Longitudinal folds. Each contour is [z, centre height, width, height].
  function shell(rows,n,color){
    const contours=rows.map(([z,y,w,h])=>Array.from({length:n},(_,j)=>{
      const a=2*Math.PI*j/n
      return point(w*Math.sin(a),y+h*Math.cos(a),z)
    }))
    for(let i=1;i<rows.length;i++)for(let j=0;j<n;j++){
      const k=(j+1)%n,a=contours[i-1],b=contours[i]
      const [top,bottom=top]=color(i-1,Math.min(j,n-1-j))
      strip(a[j],a[k],b[k],b[j],top,bottom)
    }
    for(const index of [0,rows.length-1]){
      const row=rows[index],c=contours[index]
      for(let j=0;j<n;j++)face(c[j],c[(j+1)%n],point(0,row[1],row[0]),
        color(index?index-1:0,Math.min(j,n-1-j))[0])
    }
  }
  return {face,strip,rod,shell,finish}
}
