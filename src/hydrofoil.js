import * as T from 'three'
import {V,prop,brass,steel,red,coal,paper,TAU} from './art.js'
import {globe,arc,disc} from './metal.js'
import {breach,flukes} from './blowhole.js'
import {SEA,clamp,mix,ease} from './course.js'

const {sin,cos,abs}=Math
function float(b,x){
 const ribs=[[-1.85,.04,.37],[-1.37,.196,.305],[-.91,.261,.069],[.64,.279,.0],[1.16,.22,.022],[1.21,.021,.022]]
 for(let j=0;j<ribs.length-1;j++){
  const p=([z,w,y],i)=>[x+w*cos(i*TAU/10),y+w*.9*sin(i*TAU/10),z]
  for(let i=0;i<10;i++){
   const k=i===0||i===4?paper:i>4?coal:j===1?red:0xff9a27
   b.face([p(ribs[j],i),p(ribs[j],i+1),p(ribs[j+1],i+1),p(ribs[j+1],i)],k)
  }
 }
 for(const z of [-.6,.59]){
  b.rod([x,.11,z],[0,.31,0],.083,steel,6)
  b.box(x,.249,z,.19,.076,.278,brass)
 }
 b.box(x,.02,1.19,.309,.156,.06,0x55fffd)
}
function awardMesh(stamps){
 const b=prop('Souvenirs'),has=id=>stamps.has(id)
 const wing=has('hands/wing'),anchor=has('hands/boat')
 for(const d of [-1,1]){
  const x=d*.944
  if(wing)for(let i=0;i<4;i++){
   const h=.14+i*.157
   b.box(x+d*(h+.17),.31+.073*i,.27-i*.18,.94-i*.09,.099,.176,i%2?paper:brass,-.39*d,.32*d)
  }
  if(anchor){
   globe(b,x,.401,.49,.164,.19,.192,0xf1351f)
   b.cap(x,.58,.49,.092,.064,brass)
  }
  if(has('hands/bridge'))arc(b,t=>[x,.253+.174*sin(t*Math.PI),-.99+t*.81],6,.028,0xff4733,4)
  if(has('lake/vows'))arc(b,t=>[x+.167*sin(t*TAU),.57+.167*cos(t*TAU),-.89],14,.041,brass,6)
 }
 if(has('lake/brick'))b.box(.9,.38,-.18,.27,.25,.49,0xefa971)
 if(has('lake/bell')||has('hands/bell')){
  b.rod([-.93,.24,.71],[-.93,.77,.71],.032,brass)
  b.cap(-.93,.68,.71,.207,.19,brass,9,.088)
  globe(b,-.93,.638,.71,.07,.07,.07,0xf94a2a)
 }
 if(has('hands/swallow'))for(const i of [-1,1])b.face([[1.04,.89,.36],[1.04+i*.28,1.03,.22],[1.04,.82,.16]],0xd0ffff)
 const medals=[...stamps].filter(s=>s.startsWith('fair/')).length
 for(let j=0;j<medals;j++){
  const side=j%2?1:-1,z=.98-.135*Math.floor(j/2)
  b.box(side*.946,.268,z,.12,.038,.09,j%3?0xffbe41:0xf8efd8)
 }
 return b.finish()
}
export function craft(stamps){
 const b=prop('Twin pontoons')
 for(const d of [-1,1])float(b,d*.943)
 b.box(0,.19,.056,1.54,.135,1.316,coal)
 b.box(0,.29,.056,1.61,.061,1.35,0xf46821)
 b.box(0,.314,.56,1.23,.066,.153,brass)
 for(let j=-4;j<=4;j++)b.box(j*.143,.34,-.16,.067,.017,.716,steel)
 const root=b.finish()
 root.add(awardMesh(stamps))
 return root
}
function foam(scene,petals){
 const splash=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),
  new T.MeshBasicMaterial({toneMapped:false,transparent:true,opacity:.73,depthWrite:false}),570)
 const temp=new T.Object3D(),color=new T.Color()
 splash.frustumCulled=false
 splash.instanceMatrix.setUsage(T.DynamicDrawUsage)
 scene.add(splash)
 return (b,time)=>{
  splash.visible=!!b
  if(!b)return
  let k=0
  const dt=time-b.splash
  if(dt>=0&&dt<1.38){
   for(let i=0;i<160;i++){
    const angle=i*2.39996,fast=3*(1+sin(i*3.48))
    const z=(1+dt*(6+fast))*sin(angle)
    const x=(1+dt*(5+.92*fast))*cos(angle)
    const y=dt*(7+fast-9.26*dt)
    if(y<0)continue
    temp.position.set(x,SEA+y,-b.splashS+z)
    temp.rotation.set(angle,dt,i)
    temp.scale.setScalar(.28*(1-dt/1.53)*(.65+.12*fast))
    temp.updateMatrix();splash.setMatrixAt(k,temp.matrix)
    splash.setColorAt(k++,color.setHex(i%4===0?0x55cbed:0xffffff))
   }
  }
  for(const p of b.wake){
   if(!p)continue
   const age=time-p.t
   if(age>1.63||!p.force)continue
   const power=(1-age/1.63)*p.force
   for(const side of [-1,1])for(let i=0;i<5;i++){
    const party=petals&&i===3
    const phase=i*4.12+9*p.t
    const drift=side*(.78+age*(1.46+.76*p.force)+.24*sin(phase))
    const dz=.86+sin(phase*6)*.57+.91*age
    const rise=age*(3.52+1.6*sin(i+phase)-6*age)
    temp.position.set(p.x+p.c*drift-p.q*dz,SEA+.039+(i>2?Math.max(0,rise*power):0),-p.s+p.q*drift+p.c*dz)
    const w=power*(.15+.09*sin(phase))
    temp.rotation.set(-.05,Math.atan2(-p.q,p.c)+.06*side,party?phase+age*6:0)
    temp.scale.set(w,i>2?w:.022,w*(i>2?1:2.86))
    temp.updateMatrix();splash.setMatrixAt(k,temp.matrix)
    splash.setColorAt(k++,color.setHex(party?0xff96c2:i%3===0?0x76ebff:0xf3fffa))
   }
  }
  splash.count=k
  if(k)splash.instanceMatrix.needsUpdate=splash.instanceColor.needsUpdate=true
 }
}
function shipsClock(kit){
 const rim=prop('Ship’s clock')
 rim.rod([.31,-.34,-.16],[0,-.2,0],.06,brass,9)
 disc(rim,0,0,0,.39,.118,brass,24)
 disc(rim,0,0,.05,.334,.075,0xffebad,24)
 disc(rim,0,0,.09,.289,.033,0x0b4352,24)
 for(let i=0;i<12;i++){
  const a=TAU*i/12
  const p=r=>[sin(a)*r,cos(a)*r,.113]
  rim.rod(p(i%3?.223:.193),p(.27),i%3?.014:.022,i%3?paper:0xffae20,6)
 }
 rim.box(0,.39,0,.115,.12,.116,brass)
 arc(rim,u=>[.102*cos(u*TAU),.504+.102*sin(u*TAU),0],18,.026,brass,6)
 rim.rod([0,0,.128],[-.117,.089,.128],.026,paper,6)
 const needle=prop('Seconds')
 needle.rod([0,-.052,.161],[0,.228,.161],.02,0xff4c20,8)
 disc(needle,0,0,.179,.046,.026,brass,12)
 const body=rim.finish(),hand=needle.finish()
 kit.add(body)
 body.add(hand)
 body.position.set(-1.25,.601,1.173)
 body.rotation.x=-.44
 return (earned,time)=>{
  body.visible=earned
  hand.rotation.z=-Math.floor(time*10)*TAU/60
 }
}
export function hydrofoil(scene,camera,stamps,night){
 const kit=craft(stamps)
 const sight=breach(scene,night),tail=flukes(kit),watch=shipsClock(kit)
 scene.add(kit)
 const spray=foam(scene,stamps.has('lake/dance'))
 kit.visible=false
 return function draw(g,view={}){
  const b=g.bay,a=g.lead
  spray(b,g.time)
  const lift=sight(g,view)
  kit.visible=!!b
  if(!b)return
  tail(stamps.has('city/whale'),b,g.time)
  watch(stamps.has('city/hands'),g.time)
  const h=Math.max(0,a.y-(SEA+.431))
  const deploy=b.deploy??1
  kit.visible=deploy>0
  kit.scale.set(Math.max(.01,deploy),Math.max(.01,deploy),Math.max(.01,Math.sqrt(deploy)))
  if(b.meeting)kit.scale.multiplyScalar(1.75)
  kit.position.set(a.x,a.y-(b.meeting?.68:.361),-a.s)
  kit.rotation.set(a.pitch,a.yaw,-a.lean,'YXZ')
  const d=b.view-(view.azimuth||0)
  const speed=clamp(abs(a.v)*.04)
  const narrow=camera.aspect<.86
  // Back away and narrow the lens to frame the ferry flying off the
  // whale's spout. Tilt farther up as the driver passes under its fins.
  const still=lift*(1-ease(speed))*(narrow?.24:1)
  const under=lift*ease(clamp((46-(b.whale?.remaining??46))/27))
  const arm=(view.wide?10.16:narrow?10.2:7.33)+.88*speed+4.12*still+1.93*under
  const y=SEA+(narrow?4.66:3.37)+arm*sin(view.elevation||0)-.51*lift
  const rise=b.launch?h:0
  camera.position.set(a.x-sin(d)*arm,Math.max(SEA+1.37,Math.min(SEA+13,y))+rise*1.14,-a.s+cos(d)*arm+rise*.22)
  camera.up.set(0,1,0)
  camera.fov=mix(narrow?68:58,77,g.boost*.75)+(narrow?6:9)*lift-18*still+2.1*under
  const look=d+.23*(b.dir-b.view>Math.PI?b.dir-b.view-TAU:b.dir-b.view< -Math.PI?b.dir-b.view+TAU:b.dir-b.view)
  const subject=SEA+(narrow?1.86:1.75)+rise*.94+(narrow?1.97:1.28)*lift+.82*still+3.18*under
  camera.lookAt(V(a.x+4.4*sin(look),subject,-a.s-4.4*cos(look)))
  camera.rotateZ(-b.turn*.034*speed)
  camera.updateProjectionMatrix()
 }
}
