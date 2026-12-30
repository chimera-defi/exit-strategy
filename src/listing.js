import * as T from 'three'
import {createBell} from './bell/index.js'
import {tailwind} from './tailwind.js'
import {V,radial,billboard,texture,TAU} from './art.js'
import {SEA,clamp} from './course.js'
import {deposits,pose,STRIKE,SPLASH,LIFT,ABOVE,UNDER,ramp,line,BELL,bellX,bellY} from './bellLine.js'

// One luminous sign for each stamp. Only the coloured foil disc turns,
// leaving the radius and the actual place to drive easy to judge.
function bullion(){
 const map=texture(512,512,c=>{
  c.translate(256,256);c.rotate(-.07)
  function circle(r,paint){c.fillStyle=paint;c.beginPath();c.arc(0,0,r,0,TAU);c.fill()}
  circle(256,'#b04b13');circle(245,'#fff4a8');circle(226,'#fc9527')
  circle(214,'#0e4547');circle(193,'#0b2f3a')
  c.fillStyle='#ffae1c'
  for(let n=0;n<12;n++){
   c.rotate(TAU/12)
   c.fillRect(-6,175,12,16)
  }
  c.textAlign='center';c.textBaseline='middle'
  c.font='italic 900 313px Barlow,Impact,sans-serif'
  c.fillStyle='#ee7a1a';c.fillText('$',-13,5)
  c.fillStyle='#fff4a2';c.fillText('$',-16,-5)
 })
 const gold=new T.MeshBasicMaterial({color:0xff9f25,toneMapped:false})
 const face=new T.MeshBasicMaterial({map,toneMapped:false})
 const geo=new T.CylinderGeometry(1,1,.19,48)
 geo.rotateX(Math.PI*.5)
 const model=new T.Mesh(geo,[gold,face,face])
 const glow=billboard(radial(0xfaa235,.63),0,0,-.078,4.35)
 model.add(glow)
 return model
}
function dividends(scene){
 const token=bullion()
 const ring=new T.TorusGeometry(1,.044,6,56)
 const brass=new T.MeshBasicMaterial({color:0xffde5b,toneMapped:false})
 const ring2=new T.TorusGeometry(1,.0175,6,56)
 const edge=new T.MeshBasicMaterial({color:0x5affd3,toneMapped:false})
 const shelf=deposits.map(p=>{
  const root=new T.Group(),page=token.clone()
  const water=p.d>=SPLASH&&p.d<LIFT
  const road=p.d<SPLASH
  root.position.set(p.x,p.y+(road?1.1:water?2.45:.66),-p.s)
  root.rotation.y=-p.dir
  const hoops=new T.Mesh(ring,brass)
  const lip=new T.Mesh(ring2,edge)
  hoops.scale.setScalar(p.radius);lip.scale.setScalar(p.radius*1.076)
  const size=road?1.03:water?1.76:2.44
  page.scale.setScalar(size)
  root.add(hoops,lip,page)
  if(road)root.position.y+=p.i===1?1.62:p.i===3?2.42:.21
  scene.add(root)
  return {root,page,size}
 })
 return (g,t)=>{
  const m=g.ipo
  for(const [i,p] of deposits.entries()){
   const {root,page,size}=shelf[i]
   const left=p.d-m.d
   const earned=m.stock&1<<i
   root.visible=left>=0&&left<(p.d<SPLASH?123:194)&&!earned
   if(!root.visible)continue
   page.rotation.y=Math.sin(t*3+i*1.71)*.81
   page.scale.setScalar(size*(1+.061*Math.cos(t*7+i*2.2)))
   page.position.y=Math.sin(t*2.7+i)*.16
   root.scale.setScalar(ramp(left,-2,4))
  }
 }
}

// The illuminated edge lights and chevrons share a single draw and a
// single local frame at each station. Terrain is always below the lane.
function course(scene){
 const lamp=new T.BoxGeometry(1,1,1)
 const mesh=new T.InstancedMesh(lamp,new T.MeshBasicMaterial({toneMapped:false}),288)
 mesh.frustumCulled=false
 const marker=new T.Object3D(),hue=new T.Color()
 const set=(x,y,s,dir,w,h,depth,tint)=>{
  marker.position.set(x,y,-s);marker.scale.set(w,h,depth)
  marker.rotation.set(0,-dir,0);marker.updateMatrix()
  mesh.setMatrixAt(mesh.count,marker.matrix)
  mesh.setColorAt(mesh.count++,hue.setHex(tint))
 }
 scene.add(mesh)
 mesh.count=0
 const stations=[]
 for(let d=SPLASH+3;d<STRIKE-4;d+=8){
  const high=d>=LIFT
  const r=high?19.2:15
  const p=pose(d),points=[pose(d,r),pose(d,-r)]
  stations.push({d,p,high,points})
 }
 return (g,time)=>{
  mesh.count=0
  const m=g.ipo
  if(m.d<=SPLASH-146)return
  for(const {d,p,high,points} of stations){
   const f=d-m.d
   if(f< -37||f>188)continue
   const size=Math.max(.12,clamp((f+37)/12)*clamp((191-f)/38))
   const br=Math.cos(d*.056-time*5.79)>.4
   for(const [i,a] of points.entries()){
    const color=i?(br?0xfff694:0xff931c):(br?0xdbffff:0x31ffda)
    const w=high?.23:.47
    set(a.x,a.y-.22,a.s,a.dir,w*size,w*size,high?4.8:3.3,color)
    if(!high)set(a.x,a.y+.56,a.s,a.dir,.28,1.71,.26,color)
   }
   if((d-SPLASH-3)%24===0){
    for(const j of [-1,1]){
     const w=high?3.77:2.6,k=j*w*.35
     set(p.x+p.dx*k,p.y-(high?5.67:.253),p.s+p.ds*k,p.dir-j*.86,.34*size,.136,w,high?0xffe682:0xbffff8)
    }
   }
  }
  mesh.instanceMatrix.needsUpdate=true
  if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
 }
}

export function quotation(scene,camera,reduce,night,cast){
 const shelf=new T.Group()
 shelf.name='Opening day'
 scene.add(shelf)
 const turn=dividends(shelf),run=course(shelf),trail=tailwind(shelf,cast)
 const fortune=createBell({night})
 fortune.root.rotation.y=Math.PI
 shelf.add(fortune.root)
 const target=new T.Group()
 const ring=new T.Mesh(new T.TorusGeometry(9,.41,12,84),new T.MeshBasicMaterial({color:0xffd354,toneMapped:false}))
 target.add(ring)
 const circle=new T.Mesh(new T.TorusGeometry(9.84,.12,8,84),new T.MeshBasicMaterial({color:0xfff2d4}))
 target.add(circle)
 shelf.add(target)
 return (g,t)=>{
  const m=g.ipo
  shelf.visible=!!m
  if(!m)return
  turn(g,t);run(g,t)
  camera.updateMatrix()
  trail(g,t,camera,reduce)
  const when=m.struck??g.time
  const after=m.struck==null?-1:t-m.struck
  target.position.set(bellX(when),bellY(when),-BELL.s-.8)
  const aligned=Math.hypot(g.lead.x-target.position.x,g.lead.y-target.position.y)<9
  target.visible=m.d>ABOVE-229&&!m.result
  ring.material.color.setHex(aligned?0x51ffcf:0xffbd3b)
  fortune.root.position.set(target.position.x,target.position.y,-BELL.s)
  fortune.update({time:t,ring:after})
 }
}
