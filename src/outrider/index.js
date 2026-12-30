import * as T from 'three'
import {ease} from '../glider/sail.js'
import {floats} from './floats.js'
import {panels} from './panels.js'

// Larger swatches of the five jacket colors. The tips and the chine share
// ink so the pair of floats can be picked out again after takeoff.
const print=[null,
 [0x00b7bf,0xffc644,0x0d3352],[0xa062fa,0xffb3de,0x32134e],
 [0xffb407,0xffefb8,0x572138],[0xe4194c,0x37fbcc,0x4c0c28],
 [0x2563ff,0xd4ff26,0x132344]
]
const {sin,max,min}=Math

function rack(parent,geometry,material,name,count){
 const o=new T.InstancedMesh(geometry,material,count)
 o.name=name
 o.castShadow=o.receiveShadow=true
 o.instanceMatrix.setUsage(T.DynamicDrawUsage)
 o.boundingSphere=new T.Sphere(new T.Vector3(0,.37,0),1.81)
 parent.add(o)
 return o
}

// Both front and rear struts telescope toward the same rigid float. The
// brass ferrules, hinges and braces share a cylinder, including in flight.
function gear(root,print,finish){
 const pontoons=rack(root,floats(print),finish,'Twin floats',2)
 const tube=new T.CylinderGeometry(1,1,1,8)
 // A white base lets each instance show its own chrome, enamel or brass.
 tube.setAttribute('color',new T.BufferAttribute(new Float32Array(tube.attributes.position.count*3).fill(1),3))
 const struts=rack(root,tube,finish,'Sleeves and hinge pins',24)
 const up=new T.Vector3(0,1,0),color=new T.Color(),body=new T.Object3D()
 const a=new T.Vector3(),b=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3()
 const axis=new T.Vector3(),part=new T.Object3D()
 const gold=0xffac20,edge=0xffec9c,nickel=0xc1dbdf
 let n=0
 function rod(from,to,lo,hi,r,tint){
  u.lerpVectors(from,to,lo)
  v.lerpVectors(from,to,hi)
  axis.subVectors(v,u)
  part.position.lerpVectors(u,v,.5)
  part.scale.set(r,axis.length(),r)
  part.quaternion.setFromUnitVectors(up,axis.normalize())
  part.updateMatrix()
  struts.setMatrixAt(n,part.matrix)
  struts.setColorAt(n++,color.set(tint))
 }
 return (water,wing)=>{
  n=0
  const spread=ease(water),full=ease(1.7*water),open=ease(wing)
  pontoons.visible=water>0
  for(let i=0;i<2;i++){
   const s=i?1:-1
   if(water>0){
    // Roll the keel out of the landing gear, then extend the foredeck.
    body.position.set(s*(.446+.154*spread+.07*sin(spread*Math.PI)),
     .082-.447*full,.014*(1-spread))
    body.rotation.z=s*.87*(1-full)
    body.scale.set(full,full,spread)
    body.updateMatrix()
    pontoons.setMatrixAt(i,body.matrix)
    for(const z of [-1,1]){
     a.set(s*.33,.186,z*.11)
     b.set(0,.113,z*.322).applyMatrix4(body.matrix)
     rod(a,b,-.086,1.08,.029*full,nickel)
     rod(a,b,-.08,.46,.046*full,print.ink)
     rod(a,b,.392,.495,.052*full,gold)
     rod(a,b,.822,1.13,.052*full,print.coat)
    }
   }
   if(wing>0){
    const hinge=ease(2.84*wing)
    a.set(s*.247,1.14,.46)
    b.set(s*(.33+.14*hinge),1.158+.047*hinge,.368)
    rod(a,b,0,1.02,.04*hinge,print.ink)
    rod(a,b,.43,.68,.054*hinge,gold)
    a.set(s*(.295+.114*hinge),1.158+.047*hinge,.25+.08*(1-open))
    b.set(a.x,a.y,.48)
    rod(a,b,0,1,.047*hinge,print.ink)
    rod(a,b,.75,1.07,.053*hinge,edge)
   }
  }
  struts.count=n
  struts.instanceMatrix.needsUpdate=true
  if(n)struts.instanceColor.needsUpdate=true
  if(water>0)pontoons.instanceMatrix.needsUpdate=true
 }
}

export function createOutrider({index,night}){
 const [coat,trim,ink]=print[index]
 const dyes={index,coat,trim,ink}
 const root=new T.Group()
 root.name='Bell flight '+index
 const paper=new T.MeshStandardMaterial({vertexColors:true,roughness:.72,side:T.DoubleSide})
 const enamel=new T.MeshStandardMaterial({vertexColors:true,roughness:.34,metalness:.18})
 const tips=[new T.Vector3(),new T.Vector3()]
 const fly=panels(root,paper,dyes,tips)
 const swing=gear(root,dyes,enamel)
 function update({time=0,water=0,wing=0,bank=0,speed=0}={}){
  root.visible=water>0||wing>0
  fly(wing,max(-1,min(1,bank)),speed,time)
  if(!root.visible)return
  const dark=night?.value??0
  const light=dark*.048
  paper.emissive.setRGB(light,light*.96,light)
  enamel.emissive.setRGB(light*.68,light*.77,light)
  swing(water,wing)
 }
 update()
 return {root,update,tips}
}
