import * as T from 'three'
import {batch} from './city/masonry.js'

export const TAU=Math.PI*2
export const V=(...a)=>new T.Vector3(...a)
export const color=c=>new T.Color(c)
export const steel=0x293442, coal=0x12202b, brass=0xe6a348, red=0xe44222, paper=0xfff0d7
export function texture(w,h,draw){
 const c=document.createElement('canvas')
 c.width=w;c.height=h
 const g=c.getContext('2d')
 draw(g,w,h)
 const t=new T.CanvasTexture(c)
 t.colorSpace=T.SRGBColorSpace
 t.anisotropy=4
 return t
}
export function quad(w,h,mat,x=0,y=0,z=0){
 const m=new T.Mesh(new T.PlaneGeometry(w,h),mat)
 m.position.set(x,y,z)
 return m
}
export function prop(name){
 // The facade builder's local X is aligned to the street. Rotate back to asset space.
 const a=batch(name,1)
 const finish=()=>{
  const inner=a.finish()
  const t=new T.Matrix4().makeRotationY(Math.PI/2)
  for(const m of inner.children)m.geometry.applyMatrix4(t)
  return inner
 }
 const cap=(x,y,z,r,h,c,n=8,r2=r)=>{
  for(let i=0;i<n;i++){
   const k=i*TAU/n,k2=(i+1)*TAU/n
   const pt=(a,d,l)=>[x+Math.sin(a)*d,y+l,z+Math.cos(a)*d]
   const b=pt(k,r,0),d=pt(k2,r,0),p=pt(k,r2,h),q=pt(k2,r2,h)
   a.face([b,d,q,p],c)
   a.face([[x,y+h,z],p,q],c)
   a.face([[x,y,z],d,b],c)
  }
 }
 return {...a,cap,finish}
}
export function faceSign(label,bg,fg,w,h,opts={}){
 const map=texture(opts.width||768,opts.height||192,(c,W,H)=>{
  if(bg){c.fillStyle=bg;c.fillRect(0,0,W,H)}
  if(opts.line){c.lineWidth=7;c.strokeStyle=fg;c.strokeRect(12,12,W-24,H-24)}
  c.textAlign='center';c.textBaseline='middle'
  c.fillStyle=fg
  c.font=(opts.font||'italic 900 ')+Math.floor(.83*H)+'px Barlow,Impact,sans-serif'
  c.fillText(label,W/2,H*.49,W*.91)
 })
 return quad(w,h,new T.MeshBasicMaterial({map,transparent:!bg,depthWrite:!!bg,side:opts.two?T.DoubleSide:T.FrontSide}))
}
let shadowMaterial
export function blob(w=2,h=2){
 if(!shadowMaterial){
  const map=texture(128,128,(c)=>{
   const a=c.createRadialGradient(64,64,0,64,64,64)
   a.addColorStop(0,'rgba(14,9,24,.94)');a.addColorStop(.55,'rgba(12,14,24,.65)')
   a.addColorStop(1,'rgba(12,9,20,0)');c.fillStyle=a;c.fillRect(0,0,128,128)
  })
  shadowMaterial=new T.MeshBasicMaterial({map,transparent:true,opacity:.77,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})
 }
 const o=quad(w,h,shadowMaterial)
 o.rotation.x=-Math.PI/2
 return o
}
export function radial(col,opacity=.6,wide=false){
 const t=texture(128,128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64)
  for(const [f,a] of [[0,1],[.12,.86],[.36,wide?.62:.22],[.72,wide?.27:.055],[1,0]])g.addColorStop(f,'rgba(255,255,255,'+a+')')
  c.fillStyle=g;c.fillRect(0,0,128,128)
 })
 return new T.SpriteMaterial({map:t,color:col,opacity,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
}
export function billboard(mat,x,y,z,w,h=w){
 const sp=new T.Sprite(mat)
 sp.position.set(x,y,z);sp.scale.set(w,h,1)
 return sp
}
export function seededNoise(rng,sz=256){
 const data=new Uint8Array(sz*sz)
 for(let i=0;i<data.length;i++)data[i]=rng()*256
 const t=new T.DataTexture(data,sz,sz,T.RedFormat)
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter
 t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.needsUpdate=true
 return t
}
export function place(root,obj,x,y,z,ry=0){
 obj.position.set(x,y,z)
 obj.rotation.y=ry
 root.add(obj)
 return obj
}
