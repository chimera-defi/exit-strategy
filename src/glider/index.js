import * as T from 'three'
import {makeSail,ease} from './sail.js'

// Telescoping brass sleeves, carbon spars and stays share a draw, including
// the two yellow ferrules mounted to the extinguisher brackets.
function makeFrame(root,sail) {
  const brass=0xffac20,light=0xffeb9c,ink=0x142140,metal=0xaaceda
  const tubes=[],colors=[],index=[],sides=8
  const V=()=>new T.Vector3(),a=V(),b=V(),c=V()
  function tube(from,to,profile){
    const base=colors.length/3
    for(let i=0;i<profile.length;i++) {
      const col=new T.Color(profile[i][2])
      for(let j=0;j<sides;j++){
        colors.push(col.r,col.g,col.b)
        if(i===0)continue
        const k=base+(i-1)*sides,j0=k+j,j1=k+(j+1)%sides
        index.push(j0,j1,j0+sides,j1,j1+sides,j0+sides)
      }
    }
    tubes.push({from,to,profile,base})
  }
  const arms=[]
  for(const s of [-1,1]){
    const anchor=new T.Vector3(s*.247,1.232,.451)
    const hinge=V(),mid=V(),end=V()
    arms.push({s,anchor,hinge,mid,end})
    tube(anchor,hinge,[
      [0,.063,ink],[.027,.073,brass],[.073,.073,brass],[.084,.049,ink],
      [.32,.046,ink],[.331,.052,brass],[.374,.052,brass],[.389,.031,metal],
      [.84,.03,metal],[.849,.043,ink],[.97,.046,ink],[.99,.052,brass],[1,.036,brass]
    ])
    tube(hinge,mid,[
      [-.02,.024,brass],[.095,.035,light],[.12,.03,ink],[.864,.022,ink],
      [.891,.035,brass],[.98,.034,brass],[1.01,.018,ink]
    ])
    tube(anchor,end,[[0,.009,ink],[.898,.01,ink],[.922,.017,brass],[1,.015,light]])
  }
  const pos=new T.BufferAttribute(new Float32Array(colors.length),3).setUsage(T.DynamicDrawUsage)
  const g=new T.BufferGeometry()
  g.setIndex(index)
  g.setAttribute('position',pos)
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const frame=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,metalness:.42,roughness:.34}))
  frame.name='Folding stays'
  frame.castShadow=frame.receiveShadow=true
  root.add(frame)
  const d=V(),u=V(),v=V(),at=V(),q=V()
  const X=new T.Vector3(1,0,0),Z=new T.Vector3(0,0,1)
  const cs=Array.from({length:sides},(_,i)=>Math.cos(i*Math.PI*2/sides))
  const sn=Array.from({length:sides},(_,i)=>Math.sin(i*Math.PI*2/sides))
  return deploy=>{
    const f=ease(deploy/.37),ramp=ease(deploy/.16)
    for(const arm of arms){
      const {anchor,s,hinge,mid,end}=arm
      sail.eye(a,s,0,10)
      sail.eye(b,s,2,9)
      sail.eye(c,s,3,10,3)
      hinge.copy(anchor).lerp(a,ramp)
      hinge.x+=s*.412*f
      hinge.y-=.162*f
      hinge.z+=.123*f
      mid.copy(anchor).lerp(b,ramp)
      end.copy(anchor).lerp(c,ramp)
    }
    for(const t of tubes){
      d.subVectors(t.to,t.from).normalize()
      u.crossVectors(d,Math.abs(d.z)<.92?Z:X).normalize()
      v.crossVectors(d,u)
      let k=t.base
      for(const ring of t.profile){
        at.lerpVectors(t.from,t.to,ring[0])
        const r=ring[1]*ramp
        for(let i=0;i<sides;i++){
          q.copy(at).addScaledVector(u,r*cs[i]).addScaledVector(v,r*sn[i])
          pos.setXYZ(k++,q.x,q.y,q.z)
        }
      }
    }
    pos.needsUpdate=true
    g.computeVertexNormals()
    g.computeBoundingBox()
    g.computeBoundingSphere()
  }
}

export function createGlider(){
  const root=new T.Group()
  root.name='Up and to the right'
  const sail=makeSail(root),frame=makeFrame(root,sail)
  const tips=[new T.Vector3(),new T.Vector3()]
  let clock=0
  function update({time,dt=0,deploy=0,bank=0,speed=0}={}){
    clock=time??clock+dt
    root.visible=deploy>0
    if(!root.visible)return
    sail.pose(clock,Math.min(1,deploy),Math.max(-1,Math.min(1,bank)),speed)
    frame(deploy)
    sail.eye(tips[0],-1,3,9,5)
    sail.eye(tips[1],1,3,9,5)
  }
  update()
  return {root,update,tips}
}
