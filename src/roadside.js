import * as T from 'three'
import {ground,END} from './course.js'
import {texture} from './art.js'

// Instanced edge furniture: close, thin and tall so it streams past the
// portrait camera without becoming another collision read.
export function roadside(scene){
 const dummy=new T.Object3D()
 const place=(mesh,i,x,y,z,ry=0,sx=1,sy=1,sz=1)=>{
  dummy.position.set(x,y,z)
  dummy.rotation.set(0,ry,0)
  dummy.scale.set(sx,sy,sz)
  dummy.updateMatrix()
  mesh.setMatrixAt(i,dummy.matrix)
 }
 const poles=[]
 for(const side of [-1,1])for(let s=20;s<END-8;s+=32)poles.push({side,s})
 const poleMesh=new T.InstancedMesh(new T.CylinderGeometry(.045,.065,4.65,7),new T.MeshStandardMaterial({color:0x182733,metalness:.55,roughness:.38}),poles.length)
 const armMesh=new T.InstancedMesh(new T.BoxGeometry(1.72,.065,.065),new T.MeshStandardMaterial({color:0x223847,metalness:.58,roughness:.31}),poles.length)
 const lampMesh=new T.InstancedMesh(new T.BoxGeometry(.24,.14,.34),new T.MeshBasicMaterial({color:0xffc66e,toneMapped:false}),poles.length)
 poles.forEach((p,i)=>{
  const y=ground(p.s),z=-p.s,x=p.side*10.18
  place(poleMesh,i,x,y+2.32,z)
  place(armMesh,i,x-p.side*.74,y+4.48,z)
  place(lampMesh,i,x-p.side*1.48,y+4.41,z)
 })
 for(const m of [poleMesh,armMesh,lampMesh]){
  m.frustumCulled=false
  scene.add(m)
 }
 const palette=[0xff4f9f,0x31e7ff,0xffca47,0x68ffbf,0xff6b35,0xb78cff]
 const labels=['EXIT','SF','OPEN','24H','GO','↑']
 const materials=palette.map((color,i)=>{
  const ink='#'+color.toString(16).padStart(6,'0')
  const map=texture(256,512,(c,w,h)=>{
   c.fillStyle='#071823';c.fillRect(0,0,w,h)
   c.strokeStyle=ink;c.lineWidth=16;c.strokeRect(12,12,w-24,h-24)
   c.fillStyle=ink;c.globalAlpha=.2
   for(let y=42;y<h-36;y+=64)c.fillRect(28,y,w-56,18)
   c.globalAlpha=1
   c.fillStyle=ink
   c.beginPath();c.arc(w/2,116,52,0,Math.PI*2);c.fill()
   c.fillStyle='#071823'
   c.beginPath();c.arc(w/2,116,29,0,Math.PI*2);c.fill()
   c.fillStyle=ink
   c.textAlign='center';c.textBaseline='middle'
   c.font='italic 900 78px Barlow,Impact,sans-serif'
   c.fillText(labels[i],w/2,246,w-58)
   c.fillStyle='#f4f1df'
   c.font='italic 900 58px Barlow,Impact,sans-serif'
   c.fillText('WAY',w/2,356,w-64)
   c.fillStyle=ink
   for(let x=54;x<w-40;x+=48){c.beginPath();c.moveTo(x,432);c.lineTo(x+22,462);c.lineTo(x-6,462);c.closePath();c.fill()}
  })
  return new T.MeshBasicMaterial({map,toneMapped:false})
 })
 const signs=palette.map(()=>[])
 for(const side of [-1,1])for(let s=34+(side>0?17:0);s<END-12;s+=41){
  const count=signs.reduce((n,a)=>n+a.length,0)
  signs[count%palette.length].push({side,s})
 }
 const geometry=new T.BoxGeometry(1.06,2.35,.13)
 signs.forEach((list,i)=>{
  if(!list.length)return
  const mesh=new T.InstancedMesh(geometry,materials[i],list.length)
  list.forEach((p,j)=>place(mesh,j,p.side*10.24,ground(p.s)+3.34,-p.s))
  mesh.frustumCulled=false
  scene.add(mesh)
 })
}
