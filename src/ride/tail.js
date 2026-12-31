import * as T from 'three'
import {group,mat,patch} from './kit.js'

const {cos,sin,PI}=Math
const TAU=2*PI
const clip=t=>Math.max(0,Math.min(1,t))
const smooth=t=>{t=clip(t);return t*t*(3-2*t)}
const shape=[.074,.095,.115,.139,.16,.164,.155,.132,.095,.0001]

export function makeTail(parent,spec) {
  // Start between the extinguisher brackets. Break to the side well before
  // sweeping up to keep the identifying rings clear of the two plumes.
  const {heavy,index,fur,cream,ink}=spec
  const side=index%2 ? -1 : 1
  const offset=new T.Vector3(0,.733,.365)
  const points=[[0,.733,.365],[0,.681,.553],[-.056,.566,.717],
    [-.195,.53,.811],[-.397,.561,.842],[-.574,.688,.879],
    [-.656,.882,.886],[-.627,1.062,.845],[-.535,1.205,.804]]
  const path=new T.CatmullRomCurve3(points.map(([x,y,z])=>
    new T.Vector3(x*side*(heavy?1:.87),y,z).sub(offset)))
  const tail=group(parent,offset.toArray(),undefined,'Question mark')
  tail.userData.joint=true
  const sectors=heavy?38:10, rows=heavy?81:36
  const {normals,binormals,tangents}=path.computeFrenetFrames(rows,false)
  const head=path.getSpacedPoints(rows)
  const graphite=new T.Color(ink).lerp(new T.Color(fur),.061)
  const grey=new T.Color(fur).lerp(new T.Color(cream),.61)
  // Form the tufts out of the pelt itself. Stagger the bands just enough
  // to make the fur lie in the direction of growth on both sides.
  const swept=patch(tail,sectors,rows,(u,v)=>{
    const t=TAU*u,i=Math.round(rows*v),stripe=v*9
    const l=Math.min(8,Math.floor(stripe)),w=stripe-l
    const ripple=.58*sin(t*4+v*5)+.37*sin(t*7-v*6)+.22*cos(t*12+v*4)
    const curl=.5+.5*cos(t*9+v*3.1)
    const lock=(.5-.5*cos(w*TAU))*(.51+.49*curl)
    let radius=shape[l]*(1-w)+shape[l+1]*w
    radius*=1+.022*ripple+.093*lock
    const p=head[i].clone().addScaledVector(normals[i],radius*cos(t))
      .addScaledVector(binormals[i],radius*sin(t))
      .addScaledVector(tangents[i],(.016*ripple+.012*lock)*sin(v*PI))
    const col=sin(PI*(stripe+.052*ripple+.031*cos(t*9))+.16)
    const c=grey.clone().lerp(graphite,smooth(.5+col*1.78))
      .multiplyScalar((.86+.069*cos(t)+.078*lock+.025*ripple)*(.67+.33*smooth(v*3)))
    return [...p.toArray(),c]
  },mat(0xffffff,.78))
  const n=swept.geometry.attributes.normal,out=new T.Vector3(),round=new T.Vector3()
  for(let i=0;i<n.count;i++){
    const ring=Math.floor(i/(sectors+1)),t=TAU*(i%(sectors+1))/sectors
    round.copy(normals[ring]).multiplyScalar(cos(t)).addScaledVector(binormals[ring],sin(t))
    out.fromBufferAttribute(n,i).lerp(round,.38).normalize()
    n.setXYZ(i,out.x,out.y,out.z)
  }

  // The tip trails in a second arc. Deform the actual positions and normals
  // so the shadow pass and the front view see the same surface.
  const around=new T.Vector3(-side*.355,.005,.483)
  // A ring bends as a unit. The first rows at the bracket never move.
  const stride=3*(sectors+1), first=Math.floor(.327*rows)+1
  let cloth, positions, normalsRest, weights
  function bind(){
    if(!heavy) return
    cloth=tail.children.find(o=>o.isMesh).geometry
    const {position,normal}=cloth.attributes
    positions=position.array.slice()
    normalsRest=normal.array.slice()
    weights=new Float32Array(rows+1)
    for(let j=first;j<=rows;j++) weights[j]=smooth((j/rows-.327)/.607)
    position.setUsage(T.DynamicDrawUsage)
    normal.setUsage(T.DynamicDrawUsage)
    cloth.boundingSphere.radius+=.35
  }
  const phi=(index+1)*1.57+spec.phase
  function update({time,speed,steer,boost,air,hit,look,inertia,victory,soggy}) {
    const wave=time*3.86+phi, fast=clip(speed*.045)
    tail.rotation.set(.045*sin(wave)+.062*boost-.077*air,
      .093*cos(wave*.83)+.12*inertia,
      side*(.048*sin(wave+.5)+fast*.097+.109*boost-.088*air+.113*hit-.031*look+.14*soggy-.089*victory))
    if(!cloth) return
    const amplitude=.145*sin(wave-1.42)+fast*.058*sin(time*13)
      +.31*inertia-.059*steer+side*(.254*boost+.18*hit-.137*air+.065*look+.37*soggy+.148*victory*sin(time*8))
    const {position,normal}=cloth.attributes
    for(let j=first;j<=rows;j++){
      const theta=weights[j]*amplitude
      const c=cos(theta),s=sin(theta),end=(j+1)*stride
      for(let i=j*stride;i<end;i+=3){
        const x=positions[i]-around.x,y=positions[i+1]-around.y
        position.array[i]=around.x+c*x-s*y
        position.array[i+1]=around.y+s*x+c*y
        normal.array[i]=c*normalsRest[i]-s*normalsRest[i+1]
        normal.array[i+1]=s*normalsRest[i]+c*normalsRest[i+1]
      }
    }
    for(const a of [position,normal]){
      a.clearUpdateRanges()
      a.addUpdateRange(first*stride,a.array.length-first*stride)
      a.needsUpdate=true
    }
  }
  return {bind,update}
}
