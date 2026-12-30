import * as T from 'three'
import {brass,prop,TAU} from './art.js'
import {globe} from './metal.js'
import {SEA,clamp,ease} from './course.js'
import createWhale from './whale/index.js'

const {sin,cos,abs}=Math
const smooth=x=>ease(clamp(x))
function aureole(){
 const group=new T.Group()
 for(const radius of [7.64,8.05]){
  const mesh=new T.Mesh(new T.TorusGeometry(radius,radius<8?.106:.024,7,90,Math.PI),
   new T.MeshBasicMaterial({color:radius<8?0xffbe24:0xfff599,toneMapped:false}))
  group.add(mesh)
 }
 const bead=new T.InstancedMesh(new T.IcosahedronGeometry(.15,0),new T.MeshBasicMaterial({color:0xffee8d,toneMapped:false}),32)
 const m=new T.Object3D()
 group.add(bead)
 return {group,play(t,u){
  const k=smooth((u-.03)/.12)*smooth((.668-u)/.049)
  group.visible=k>.001
  if(!group.visible)return
  group.scale.y=.74*k
  for(let i=0;i<32;i++){
   const h=i*Math.PI/31
   m.position.set(cos(h)*7.28,sin(h)*7.28,.046)
   m.scale.setScalar(.52+.38*sin(i-t*13))
   m.rotation.z=t*4+h;m.updateMatrix()
   bead.setMatrixAt(i,m.matrix)
  }
  bead.instanceMatrix.needsUpdate=true
 }}
}
export function breach(scene,night){
 const rig=createWhale({night}),ring=aureole()
 scene.add(rig.root);rig.root.add(ring.group)
 return (g,view)=>{
  const w=g.bay?.whale
  rig.root.visible=!!w
  if(!w)return 0
  rig.root.position.set(w.x,SEA,-w.s)
  rig.root.rotation.y=-w.dir
  rig.update({u:w.u,time:g.time})
  ring.play(g.time,w.won||g.bay.route?1:w.u)
  const angle=w.dir-g.bay.view+(view.azimuth||0)
  return smooth((w.u-.118)/.24)*smooth((.899-w.u)/.28)*smooth(w.remaining/18)*
   smooth((cos(angle)-.55)/.4)*smooth(1-abs(view.elevation||0)*6)
 }
}
// A polished brass pair of flukes is visible from behind the chair.
export function flukes(kit){
 const b=prop('Gold tail')
 b.rod([0,.03,0],[0,.32,0],.086,brass,8)
 globe(b,0,.305,0,.119,.122,.11,0xffd431)
 for(const i of [-1,1]){
  const pt=(x,y,z=0)=>[i*x,y,z]
  const edge=[pt(.02,.21),pt(.271,.26),pt(.486,.37),pt(.597,.603),pt(.342,.591),pt(.174,.54),pt(.026,.37)]
  for(let j=0;j<edge.length;j++){
   const a=edge[j],p=edge[(j+1)%edge.length]
   for(const k of [-1,1]){
    const f=[a,p,pt(.25,.414,k*.129)]
    b.face(i*k>0?f:f.reverse(),[0xd77a05,0xffc72b,0xffe569,0xffffbf,0xffe788,0xffae22,brass][j])
   }
  }
 }
 const tail=b.finish()
 kit.add(tail)
 tail.position.set(1.055,.25,1)
 return (earned,bay,time)=>{
  tail.visible=earned
  if(!earned)return
  const age=time-(bay.funded??-1)
  tail.scale.setScalar(1+sin(age*14)*Math.exp(-age*3)*.51)
  tail.rotation.x=.39+.18*sin(time*4)
  tail.rotation.z=-.34+.1*cos(time*3)
 }
}
