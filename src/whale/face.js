import * as T from 'three'
import {sideAt,crown,smile} from './torso.js'
const {cos,sin,PI,exp}=Math
const black=0x071932,ink=0x11365e,sky=0x367db4,ice=0x80e8f2,ivory=0xfff3d9

// Face details and the little pale knobs on the rostrum. Keep the two
// pupils on local pivots so their gaze follows the cap in flight.
function paint(){
 const xyz=[],nrm=[],rgb=[],index=[],colour=new T.Color()
 const pearl=new T.SphereGeometry(1,14,9),pin=new T.SphereGeometry(1,7,5)
 function stamp(shape,c){
  const first=xyz.length/3
  const {position,normal}=shape.attributes
  colour.setHex(c)
  for(let i=0;i<position.count;i++){
   xyz.push(position.getX(i),position.getY(i),position.getZ(i))
   nrm.push(normal.getX(i),normal.getY(i),normal.getZ(i))
   rgb.push(colour.r,colour.g,colour.b)
  }
  for(const i of shape.index.array)index.push(first+i)
 }
 function bead(c,x,y,z,w,h,d,angle=0,tilt=0){
  stamp((w<.2?pin:pearl).clone().scale(w,h,d).rotateZ(angle).rotateX(tilt).translate(x,y,z),c)
 }
 function line(c,r,points,steps=24){
  const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
  stamp(new T.TubeGeometry(path,steps,r,8),c)
 }
 function finish(name,material){
  const g=new T.BufferGeometry()
  g.setIndex(index)
  for(const [key,a] of [['position',xyz],['color',rgb],['normal',nrm]])g.setAttribute(key,new T.Float32BufferAttribute(a,3))
  const mesh=new T.Mesh(g,material)
  mesh.name=name
  return mesh
 }
 return {bead,line,finish}
}

export function visage(){
 const root=new T.Group(),face=paint(),eyes=[]
 const wet=new T.MeshPhongMaterial({vertexColors:true,shininess:54,specular:0x68839b})
 const gloss=new T.MeshPhongMaterial({vertexColors:true,shininess:98,specular:0xc2ecf4})
 const moon=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
 const ex=-5.85,ey=.699
 for(const sign of [-1,1]){
  const lip=[],trim=[]
  for(let j=0;j<=38;j++){
   const k=j/38
   const x=-12.4+5.73*k*k,y=smile(x)
   const z=j?sign*sideAt(x,y):0
   lip.push([x,y,z])
   if(j>2)trim.push([x,y-.113,sign*sideAt(x,y-.113)])
  }
  face.line(0x75b6ce,.102,trim,36)
  face.line(black,.085,lip,43)
  face.bead(black,...lip.at(-1),.124,.126,.1,.33)
  // Two rows of tubercles. The long row follows a smile up to its dimple.
  for(let j=0;j<13;j++){
   const x=-12.24+5.22*(j/13)**1.39,y=smile(x)+.247+.169*sin(PI*j/13)
   const z=sign*sideAt(x,y),size=.091+.037*cos(4.14*j)
   face.bead(j%4?sky:0x87bbcb,x,y,z,size*1.35,size,size)
  }
  for(let j=0;j<7;j++){
   const x=-11.94+j*.658,z=sign*(.882+.212*j)
   face.bead(j%3?0x4383ae:0x85d7df,x,crown(x,z),z,.147,.117,.134)
  }
  const socketZ=sign*sideAt(ex,ey)
  face.bead(ink,ex,ey,socketZ,.859,.641,.117,.113)
  const brow=[]
  for(let j=0;j<=10;j++){
   const t=j/10,x=ex-.69+t*1.44,y=ey+.567+.239*sin(PI*t)+t*.118
   brow.push([x,y,sign*sideAt(x,y)])
  }
  face.line(ink,.117,brow,14)
  face.line(0x437ea6,.052,brow.map(([x,y,z])=>[x,y+.065,z]),14)
  for(let j=0;j<13;j++){
   const v=j*2.39,x=-4.313+(.15+.089*j)*cos(v),y=.61+(.11+.047*j)*sin(v)
   const size=j%3===0?.062:.095
   face.bead(j%2?0xa3d5de:0x62aebe,x,y,sign*sideAt(x,y),size*1.62,size,.031)
  }
  // Eye socket follows the local tangent. Mirroring the whole assembly
  // keeps the highlight on the same side of each iris.
  const orbit=new T.Group(),look=new T.Group(),eye=paint(),iris=paint(),light=paint()
  orbit.position.set(ex,ey,socketZ)
  orbit.rotation.set(-sign*.217,-sign*.095,.05,'YXZ')
  orbit.scale.z=sign
  eye.bead(black,0,0,.074,.739,.599,.177)
  eye.bead(ivory,-.008,-.01,.108,.65,.499,.233)
  iris.bead(0x1e3352,0,0,.257,.447,.441,.164)
  iris.bead(0xda7626,0,-.021,.285,.394,.387,.154)
  iris.bead(0xffc766,0,-.073,.302,.327,.32,.153)
  iris.bead(0x061126,-.035,.035,.337,.313,.324,.178)
  light.bead(0xfffdf0,-.163,.169,.48,.116,.106,.066)
  light.bead(ice,.105,-.134,.493,.045,.045,.038)
  look.add(iris.finish('Honey iris',gloss),light.finish('Double catchlight',moon))
  orbit.add(eye.finish('Porcelain eye',wet),look)
  root.add(orbit)
  eyes.push({look,orbit})
  const z=sign*.29
  face.bead(ink,-5.074,crown(-5.074,z),z,.58,.13,.257)
  face.bead(black,-5.074,crown(-5.074,z)+.064,z,.377,.094,.172)
 }
 root.add(face.finish('Star freckles and the long smile',wet))
 function update(u,dark){
  wet.emissive.setRGB(.006*dark,.024*dark,.047*dark)
  gloss.emissive.setRGB(.014*dark,.009*dark,.004*dark)
  const lift=exp(-(((u-.48)*6.66)**4)),blink=Math.max(...[.139,.694,.812].map(t=>exp(-(((u-t)*106)**2))))
  for(const {orbit,look} of eyes){
   orbit.scale.y=1-.93*blink-.114*lift
   look.position.set(-.111+.135*lift+.04*sin(8*u),.012+.027*lift,.002)
   orbit.rotation.z=.082+.123*lift+.098*blink
  }
 }
 return {root,update}
}
