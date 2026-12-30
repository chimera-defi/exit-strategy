import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {appendDistant, shareIndex} from './distance.js'

const V = a => new T.Vector3(...a)
function mount(parent,o,at,rotation) {
  if(at) o.position.set(...at)
  if(rotation) o.rotation.set(...rotation)
  parent?.add(o)
  return o
}
export function group(parent,at,rotation,name='') {
  const g = mount(parent,new T.Group(),at,rotation)
  g.name=name
  return g
}
export function mat(color,roughness=.62,metalness=0,extra={}) {
  const m = new T.MeshStandardMaterial({color,roughness,metalness,...extra})
  m.userData.standard = Object.keys(extra).length===0
  return m
}
export function mesh(parent,g,m,at,rotation) {
  const o = new T.Mesh(g,m?.isMaterial ? m : mat(m))
  o.castShadow = o.receiveShadow = true
  return mount(parent,o,at,rotation)
}
export function oval(p,at,r,m,rot,n=18,bands=12) {
  const o=mesh(p,new T.SphereGeometry(1,n,bands),m,at,rot)
  o.scale.set(...r)
  return o
}
export function box(p,at,size,r,m,rot,n=2) {
  return mesh(p,new RoundedBoxGeometry(...size,n,r),m,at,rot)
}
export function disc(p,at,r,m,rot,n=16) {
  return mesh(p,new T.CircleGeometry(r,n),m,at,rot)
}
export function torus(p,at,r,t,m,rot,n=8,s=28) {
  return mesh(p,new T.TorusGeometry(r,t,n,s),m,at,rot)
}
export function rod(p,a,b,ra,rb,m,n=12) {
  const axis=V(b).sub(V(a))
  const o=mesh(p,new T.CylinderGeometry(rb,ra,axis.length(),n),m)
  o.position.lerpVectors(V(a),V(b),.5)
  o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize())
  return o
}
export function tube(p,pts,r,m,n=7,s=0,closed=false) {
  const path = pts.length>2 ? new T.CatmullRomCurve3(pts.map(V),closed)
    : new T.LineCurve3(V(pts[0]),V(pts[1]))
  return mesh(p,new T.TubeGeometry(path,s||Math.max(1,(pts.length-1)*3),r,n,closed),m)
}

// Smoothed seams, while keeping independent vertices for discontinuous colours.
export function patch(p,nu,nv,sample,m,flip=false) {
  const g = new T.BufferGeometry(), positions=[], colours=[], uv=[], indices=[]
  const colour=new T.Color(), stride=nu+1
  let painted=false
  for(let j=0;j<=nv;j++) for(let i=0;i<=nu;i++) {
    const u=i/nu,v=j/nv, [x,y,z,c]=sample(u,v)
    positions.push(x,y,z)
    uv.push(u,v)
    if(c!==undefined) painted=true
    colour.set(c??0xffffff).toArray(colours,colours.length)
    if(i===nu||j===nv) continue
    const a=i+stride*j, b=a+1, d=a+stride
    if(flip) indices.push(a,d,b,b,d,d+1)
    else indices.push(a,b,d,b,d+1,d)
  }
  g.userData.grid=[nu,nv]
  g.setIndex(indices)
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  if(painted) g.setAttribute('color',new T.Float32BufferAttribute(colours,3))
  g.computeVertexNormals()
  const {position,normal}=g.attributes, l=new T.Vector3(), r=new T.Vector3()
  for(let j=0;j<=nv;j++) {
    const a=j*stride,b=a+nu
    if(l.fromBufferAttribute(position,a).distanceToSquared(r.fromBufferAttribute(position,b))>1e-12) continue
    l.fromBufferAttribute(normal,a).add(r.fromBufferAttribute(normal,b)).normalize()
    normal.setXYZ(a,l.x,l.y,l.z)
    normal.setXYZ(b,l.x,l.y,l.z)
  }
  return mesh(p,g,m)
}

export function tuft(p,root,tip,width,depth,m,bend=[0,0,0],n=6) {
  const a=V(root), ray=V(tip).sub(a)
  const across=new T.Vector3(-ray.y,ray.x,0)
  if(across.lengthSq()<1e-9) across.set(1,0,0)
  const deep=new T.Vector3().crossVectors(ray,across).setLength(depth)
  across.setLength(width)
  const offset=V(bend), point=new T.Vector3()
  const steps=n>6?4:3
  return patch(p,n,steps,(u,v)=>{
    const angle=u*2*Math.PI
    const size=.008+(1-v)**.88*(.92+.83*v)
    return point.copy(a).addScaledVector(ray,v).addScaledVector(offset,4*v*(1-v))
      .addScaledVector(across,size*Math.cos(angle)).addScaledVector(deep,size*Math.sin(angle)).toArray()
  },m)
}

// Albedo and relief share a hand-sized sampler. The first swatch has short,
// gently curving fibres. The other two give cloth a weave and leather a grain.
// UV1 follows the cut of each piece. Neutral surfaces sample a quiet corner.
function swatches() {
  const size=512, pixels=new Uint8Array(size*size*4)
  let seed=127
  const dice=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)>>>8)/16777216
  const gray=(i,v)=>{
    const g=Math.min(255,Math.max(100,Math.round(v)))
    pixels[i]=pixels[i+1]=pixels[i+2]=g
    pixels[i+3]=255
  }
  for(let y=0;y<size;y++) for(let x=0;x<size;x++){
    let c=222
    if(y<256) c+=8*(dice()-.5)+3*Math.sin(.28*x+.52*Math.sin(y*.19))
    else if(x<256) c+=12*Math.sin(Math.PI*x/2)*Math.cos(Math.PI*y/2)+11*(dice()-.5)
    else if(x<468) c+=30*(dice()-.5)+6*Math.cos(.4*x)*Math.sin(.36*y)
    gray((y*size+x)*4,c)
  }
  for(let f=0;f<14600;f++){
    const x=dice()*size,y=dice()*256,h=4+Math.floor(dice()*16),bend=2*dice()-1
    const light=32*(dice()-.5)
    for(let i=0;i<h;i++){
      const row=(Math.floor(y)+i)&255,t=i/h
      const x0=x+1.6*t*bend+2*Math.sin(.067*x+.02*(y+i))
      const a=light*Math.sin(t*Math.PI), ratio=x0-Math.floor(x0)
      for(let j=0;j<=1;j++){
        const p=4*(row*size+((Math.floor(x0)+j)&511))
        gray(p,pixels[p]+a*(j?ratio:1-ratio))
      }
    }
  }
  const t=new T.DataTexture(pixels,size,size)
  t.name='Lock, twill and grain'
  t.channel=1
  t.generateMipmaps=true
  t.magFilter=T.LinearFilter
  t.minFilter=T.LinearMipmapLinearFilter
  t.needsUpdate=true
  return t
}

// A shared linear lookup keeps metal, enamel, rubber and cloth in one opaque
// draw per joint. Three samples green for roughness and blue for metalness.
let surface
function finish() {
  if(surface) return surface
  const pixels=new Uint8Array(32*32*4)
  for(let i=0;i<32*32;i++) pixels.set([255,Math.round((i%32)*255/31),Math.round((i>>5)*255/31),255],i*4)
  const t=new T.DataTexture(pixels,32,32)
  t.needsUpdate=true
  const detail=swatches()
  surface=new T.MeshStandardMaterial({vertexColors:true,metalness:1,roughness:1,metalnessMap:t,roughnessMap:t,
    map:detail,bumpMap:detail,bumpScale:.00125})
  surface.name='Runway · lacquer, cloth and aluminium'
  return surface
}
function combine(o,parts,ranges) {
  const distant=ranges && []
  const worldInverse=o.matrixWorld.clone().invert()
  let vc=0,ic=0
  for(const {geometry:g} of parts) {
    vc+=g.attributes.position.count
    ic+=g.index ? g.index.count : g.attributes.position.count
  }
  const pos=new T.BufferAttribute(new Float32Array(vc*3),3)
  const nor=new T.BufferAttribute(new Float32Array(vc*3),3)
  const col=new T.BufferAttribute(new Float32Array(vc*3),3)
  const uv=new T.BufferAttribute(new Float32Array(vc*2),2)
  const uv1=new T.BufferAttribute(new Float32Array(vc*2),2)
  const index=new T.BufferAttribute(vc<65535 ? new Uint16Array(ic) : new Uint32Array(ic),1)
  const matrix=new T.Matrix4(), normalMatrix=new T.Matrix3(), v=new T.Vector3()
  const dye=new T.Color()
  let i=0,k=0
  for(const part of parts) {
    const {geometry:g,material:m}=part
    matrix.multiplyMatrices(worldInverse,part.matrixWorld)
    normalMatrix.getNormalMatrix(matrix)
    const {position,normal,color,uv:pattern}=g.attributes
    const grain=pattern && (m.roughness===.78 ? 1 : m.roughness>.65 ? 2 : m.roughness===.62 ? 3 : 0)
    const u=(Math.round(m.roughness*31)+.5)/32, w=(Math.round(m.metalness*31)+.5)/32
    const length=g.index ? g.index.count : position.count
    if(distant) appendDistant(distant,g,i)
    for(let j=0;j<length;j++) index.array[k++]=i+(g.index ? g.index.array[j] : j)
    for(let j=0;j<position.count;j++,i++) {
      v.fromBufferAttribute(position,j).applyMatrix4(matrix)
      pos.setXYZ(i,v.x,v.y,v.z)
      v.fromBufferAttribute(normal,j).applyNormalMatrix(normalMatrix)
      nor.setXYZ(i,v.x,v.y,v.z)
      if(color) dye.fromBufferAttribute(color,j).multiply(m.color)
      else dye.copy(m.color)
      dye.multiplyScalar(255/222)
      col.setXYZ(i,dye.r,dye.g,dye.b)
      uv.setXY(i,u,w)
      if(!grain) uv1.setXY(i,.96,.89)
      else if(grain===1) uv1.setXY(i,.002+.996*pattern.getX(j),.005+.486*pattern.getY(j))
      else uv1.setXY(i,(grain===2?.007:.505)+.395*pattern.getX(j),.506+.484*pattern.getY(j))
    }
    part.userData.bindShape?.(pos,3*(i-position.count))
    part.removeFromParent()
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',pos).setAttribute('normal',nor).setAttribute('color',col).setAttribute('uv',uv).setAttribute('uv1',uv1)
  g.setIndex(index)
  if(distant) shareIndex(g,distant,ranges)
  g.computeBoundingSphere()
  const out=mesh(o,g,finish())
  out.name=o.name+' · skin'
}
export function bake(root,ranges) {
  root.updateWorldMatrix(true,true)
  const clusters=new Map(), cleanup=[]
  function assign(o,anchor) {
    if(o.userData.joint) anchor=o
    else if(o.isMesh && o.material.userData.standard && o.children.length===0) {
      if(!clusters.has(anchor)) clusters.set(anchor,[])
      clusters.get(anchor).push(o)
    }
    for(const c of o.children) assign(c,anchor)
    if(o.isGroup && o!==anchor) cleanup.push(o)
  }
  assign(root,root)
  for(const [o,parts] of clusters) combine(o,parts,ranges)
  for(const o of cleanup) if(!o.children.length) o.removeFromParent()
  return root
}
