import * as T from 'three'
import {prop,texture,TAU,place} from './art.js'
import {globe,arc} from './metal.js'
import {desks,available,watches,hazard,ORIGIN} from './allHands.js'
import {SEA,STEP} from './course.js'

const {sin,cos,PI}=Math
const teal=0x11818a,bronze=0xad5424,gold=0xffac35,lemon=0xffefac,chrome=0x82fffc,navy=0x08233a
const polish=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,fog:false,toneMapped:false})
function enamel(builder){
 const g=builder.finish()
 g.traverse(o=>{if(o.isMesh){o.material=polish;o.castShadow=o.receiveShadow=false}})
 return g
}
function coin(parent,map,r,x,y,z,opacity=1){
 const face=new T.Mesh(new T.CircleGeometry(r,112),new T.MeshBasicMaterial({
  map,transparent:opacity<1,opacity,toneMapped:false,fog:false,depthWrite:true
 }))
 if(opacity<1)face.renderOrder=-2
 face.rotation.x=-PI/2
 return place(parent,face,x,y,z)
}
function face(){
 return texture(1536,1536,(p,W)=>{
  const k=W/2,r=k/34.6
  p.translate(k,k)
  const ink=p.createRadialGradient(0,0,r,0,0,k)
  ink.addColorStop(0,'#1b9697');ink.addColorStop(.59,'#035062');ink.addColorStop(.88,'#002537');ink.addColorStop(1,'#021422')
  p.fillStyle=ink
  p.fillRect(-k,-k,W,W)
  const circle=(a,w,c)=>{
   p.beginPath();p.arc(0,0,a*r,0,TAU);p.strokeStyle=c;p.lineWidth=w;p.stroke()
  }
  for(const a of [5,6.1,14.4,18,21.8,29.8,30.5,31.7])circle(a,3.8,'#43afb974')
  for(let i=0;i<60;i++){
   p.save()
   p.rotate(TAU*i/60)
   p.fillStyle=i%5?'#5eacb644':'#73b6bb64'
   p.fillRect(-2,6*r,4,24*r)
   if(!(i%5)){
    p.strokeStyle='#71eded6b';p.lineWidth=4
    p.beginPath();p.moveTo(-2*r,5.45*r);p.lineTo(0,10.38*r);p.lineTo(2*r,5.45*r);p.stroke()
   }
   p.restore()
  }
  p.setLineDash([22,21])
  for(const a of [12.81,19.79])circle(a,7,'#ffb2949a')
  p.setLineDash([])
  for(let i=0;i<6;i++){
   p.save()
   p.rotate((i+.5)*PI/3)
   p.translate(0,-25.94*r)
   p.rotate(PI/4)
   p.fillStyle='#ffbc5571'
   p.fillRect(-r,-r,r*2,r*2)
   p.fillStyle='#082a38'
   p.fillRect(-r*.64,-r*.64,r*1.28,r*1.28)
   p.restore()
  }
 })
}
function band(root){
 const b=prop('The brass chronometer')
 const circle=(radius,y)=>u=>[radius*sin(u*TAU),y,-radius*cos(u*TAU)]
 for(const [r,y,t,c] of [[34.33,.06,1.42,bronze],[34.36,1.16,.63,gold],[34.21,1.68,.22,lemon],
  [33.22,1.02,.37,navy],[32.89,1.04,.126,lemon],[30.4,.32,.09,teal],[5.41,.4,.069,chrome]]){
  arc(b,circle(r,y),144,t,c,7)
 }
 for(let i=0;i<120;i++){
  const t=i/120
  const p=circle(32.65,.57)(t)
  const q=circle(i%10?i%2?32.04:31.54:30.46,.57)(t)
  b.rod(p,q,i%10?.085:.29,i%2?teal:i%10?lemon:gold)
  if(i%5===0){
   const [x,y,z]=circle(34.22,1.77)(t)
   globe(b,x,y,z,.61,.41,.61,bronze,8,4)
   globe(b,x,y+.31,z,.349,.22,.349,lemon,7,3)
  }
 }
 b.box(0,.29,-35.71,5.2,1.31,2,bronze)
 for(let i=-5;i<=5;i++)b.box(i*.58,.64,-36.73,.51,1.74,2.4,i%2===0?lemon:gold)
 arc(b,u=>[4.27*cos(u*TAU),.51,-38.81+4.27*sin(u*TAU)],36,.55,gold)
 root.add(enamel(b))
 coin(root,face(),34.61,0,.135,0,.869)
}
function icon(number,bg,stamp=false){
 return texture(256,256,(p,w)=>{
  p.fillStyle=stamp?'#14343c':bg;p.fillRect(0,0,w,w)
  p.strokeStyle=stamp?bg:'#ffffceb1'
  p.lineWidth=8;p.beginPath();p.arc(128,128,112,0,TAU);p.stroke()
  if(stamp){
   p.lineWidth=25;p.lineCap='round';p.lineJoin='round'
   p.beginPath();p.moveTo(72,134);p.lineTo(112,172);p.lineTo(184,87);p.stroke()
  }else{
   p.fillStyle='#061d2f';p.textAlign='center'
   p.font='italic 900 194px Barlow'
   p.fillText(number,125,194)
  }
 })
}
function desk(root,d){
 const g=place(root,new T.Group(),d.x,0,-d.s)
 const b=prop('Board seat '+(d.id+1)),c=new T.Color(d.color).getHex()
 b.cap(0,.14,0,4.35,.32,0x151932,36,4.72)
 b.cap(0,.46,0,4.72,.23,c,36,4.41)
 b.cap(0,.69,0,4.41,.32,navy,36)
 for(let j=0;j<20;j++){
  const a=j*TAU/20
  globe(b,4.13*sin(a),1.01,4.13*cos(a),.128,.14,.128,j%2?lemon:c,6,3)
 }
 g.add(enamel(b))
 const face=coin(g,icon(d.id+1,d.color),3.7,0,1.13,0)
 const checked=coin(g,icon(d.id+1,d.color,true),3.7,0,1.13,0)
 const pulse=new T.Mesh(new T.RingGeometry(4.44,4.86,49),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.8,depthWrite:false,toneMapped:false,fog:false}))
 place(g,pulse,0,.65,0);pulse.rotation.x=-PI/2
 return (m,t)=>{
  const free=available(m,d.id),aim=d.id===m.aim||d.id===m.target&&m.stage==='go'
  face.visible=free
  checked.visible=!free
  g.position.y=.054*sin(3*t+d.id)
  g.scale.setScalar(aim?1.13:1)
  const progress=(t*.77+.015*d.id)%1
  pulse.visible=free||m.success
  pulse.scale.setScalar(1+progress*.27)
  pulse.material.opacity=aim?.96:.44*(1-progress)
 }
}
function shark(root,w){
 const g=new T.Group()
 root.add(g)
 const b=prop('Venture fins')
 b.face([[0,.32,-4.59],[-1.37,.32,-3.0],[1.37,.32,-3.0]],0xff7850)
 for(const i of [-1,1])b.rod([0,.33,-4.59],[i*1.37,.33,-3.0],.152,0xffd77d,5)
 b.cap(0,.24,0,2.99,.16,0xff4541,29)
 b.cap(0,.4,0,2.63,.18,0x901935,29)
 globe(b,0,.62,0,1.39,.71,2.53,0x230f23,11,6)
 for(const i of [-1,1]){
  const path=[[.11,4.91,1.42],[.61,.91,1.47],[.69,.99,-1.34],[.24,3.66,-.41]]
  b.face(path.map(([x,y,z])=>[x*i,y,z]),i<0?0xff8024:0xd02427)
  b.rod([i*.24,3.66,-.41],[i*.11,4.91,1.42],.24,0xffd24b)
  b.rod([i*.21,1.29,-1.37],[i*.99,1.3,-1.77],.22,0xffdf8d)
  b.face([[i*.91,.72,-.21],[i*2.85,.56,1.64],[i*.91,.71,1.32]],0xff863e)
 }
 for(let i=1;i<=5;i++){
  const u=w.speed*i*.09,x=(cos(u)-1)*w.r*Math.sign(w.speed)
  globe(b,x,.36,w.r*absSin(u),.69-.08*i,.21,.76-.09*i,0xff5836,6,3)
 }
 g.add(enamel(b))
 return (m,t)=>{
  const pos=hazard(w,m.frame*STEP)
  g.visible=!m.success
  g.position.set(pos.x,.085*sin(6*t),-pos.s)
  g.rotation.y=-(w.start+w.speed*m.frame*STEP+Math.sign(w.speed)*PI/2)
  g.rotation.z=.09*sin(t*4)
 }
}
const absSin=a=>Math.abs(sin(a))
export function chronometer(scene){
 const root=place(scene,new T.Group(),0,SEA,-ORIGIN)
 root.name='Six sharp'
 band(root)
 const move=[...desks.map(d=>desk(root,d)),...watches.map(w=>shark(root,w))]
 return {root,update(m,t){
  root.visible=!!m
  if(m)move.forEach(run=>run(m,t))
 }}
}
