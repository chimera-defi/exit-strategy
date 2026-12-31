// Meshes that exist only for Demo Day: ramps, props, the gongs and the milestone arches.
import * as T from 'three'
import {ground,clamp,ease} from './course.js'
import {kicker} from './road.js'
import {objects} from './objects.js'
import {texture,quad} from './art.js'
import {bronze,carnival} from './procession.js'
import {DEMO_TRACK,GONG,REACH,demoCourse,gongX,ARCS,BATON,HEAD,PAN,SWEEP,malletLength,DEMO_RULES} from './demoday.js'

const trim=new T.MeshBasicMaterial({color:0xffba24,toneMapped:false})
const silk=new T.MeshStandardMaterial({color:0xb81231,emissive:0x620d09,roughness:.65})
const dark=new T.MeshStandardMaterial({color:0x2a2233,roughness:.7})
const rim=new T.MeshBasicMaterial({color:0x61ffcb,toneMapped:false})
const cherry=new T.MeshStandardMaterial({color:0x5a0d1d,emissive:0x570b15,roughness:.32,metalness:.08})
const cherryDeep=new T.MeshStandardMaterial({color:0x2c0710,roughness:.42,metalness:.06})
const gilt=new T.MeshStandardMaterial({color:0xe0ad4e,metalness:.82,roughness:.28,emissive:0xc07420,emissiveIntensity:.7})
const iron=new T.MeshStandardMaterial({color:0x3b1720,roughness:.52,metalness:.28})
const socketMat=new T.MeshStandardMaterial({color:0x9a6520,metalness:.72,roughness:.34})
const bulbMat=new T.MeshBasicMaterial({color:0xffffff,toneMapped:false})
const amber=new T.MeshBasicMaterial({color:0xffad2b,toneMapped:false,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending})
const warmCream=new T.Color(0xffe9b0), warmGold=new T.Color(0xffcc78), bulbOff=new T.Color(0x3d2012), bulbLit=new T.Color(0xffdf8a)
const bandMat=trim.clone();bandMat.transparent=true;bandMat.opacity=.68;bandMat.depthWrite=false

const box=(root,w,h,d,x,y,z,mat)=>{
 const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat)
 m.position.set(x,y,z);root.add(m)
 return m
}
const boxItem=(list,x,y,z,w,h,d,angle=0)=>list.push({x,y,z,w,h,d,angle})
function instanceBoxes(root,list,mat){
 if(!list.length)return
 const mesh=new T.InstancedMesh(new T.BoxGeometry(1,1,1),mat,list.length),o=new T.Object3D()
 list.forEach((it,i)=>{
  o.position.set(it.x,it.y,it.z);o.scale.set(it.w,it.h,it.d)
  o.rotation.z=it.angle;o.updateMatrix();mesh.setMatrixAt(i,o.matrix)
 })
 mesh.instanceMatrix.needsUpdate=true
 root.add(mesh)
}
// A disc on two cords, facing up the hill.
function gong(pan,radius,large=false){
 const root=new T.Group(),face=new T.Group()
 const edgeMat=large?gilt:rim
 const edge=new T.Mesh(new T.TorusGeometry(radius,(large?.022:.064)*radius,large?8:6,large?64:56),edgeMat)
 const shockMat=large?amber:trim
 const shock=new T.Mesh(new T.TorusGeometry(radius,radius*.018,5,56),shockMat)
 face.add(pan(radius),edge)
 if(!large)for(const x of [-.58,.58])box(face,.045*radius,radius*.72,.045*radius,x*radius,radius*1.16,0,trim)
 root.add(face,shock)
 shock.visible=false
 return {root,face,shock}
}
function sign(words,width,height){
 const map=texture(1024,192,(p,w,h)=>{
  p.fillStyle='#59132b';p.fillRect(0,0,w,h)
  p.strokeStyle='#ffcb6b';p.lineWidth=7;p.strokeRect(5,5,w-10,h-10)
  p.fillStyle='#b11331';p.fillRect(20,19,w-40,h-38)
  p.fillStyle='#ffeab1';p.font='italic 900 132px Barlow';p.textAlign='center';p.textBaseline='middle'
  p.fillText(words,w/2,h/2,w-180)
  for(const x of [51,w-51]){p.beginPath();p.arc(x,h/2,15,0,7);p.fill()}
 })
 return quad(width,height,new T.MeshBasicMaterial({map,toneMapped:false}))
}
function marquee(){
 const root=new T.Group()
 const lacquer=[],deep=[],gold=[]
 boxItem(lacquer,0,.15,0,12.9,.30,.78)
 boxItem(lacquer,0,.51,0,12.2,.42,.64)
 boxItem(lacquer,0,1.75,0,12.0,2.06,.58)
 boxItem(deep,-5.92,1.75,-.02,.36,2.12,.70)
 boxItem(deep,5.92,1.75,-.02,.36,2.12,.70)
 boxItem(lacquer,0,3.04,0,5.4,.54,.52)
 boxItem(lacquer,-4.1,2.95,0,2.8,.34,.48)
 boxItem(lacquer,4.1,2.95,0,2.8,.34,.48)
 boxItem(lacquer,-5.65,2.88,0,.95,.20,.44)
 boxItem(lacquer,5.65,2.88,0,.95,.20,.44)
 boxItem(gold,0,2.79,0,12.36,.10,.68)
 boxItem(gold,0,.31,0,12.36,.07,.70)
 boxItem(gold,0,.72,0,12.26,.055,.68)
 boxItem(gold,0,.018,0,13.02,.035,.82)
 boxItem(gold,0,3.32,0,5.55,.075,.58)
 boxItem(gold,-4.1,3.14,0,2.95,.065,.54)
 boxItem(gold,4.1,3.14,0,2.95,.065,.54)
 boxItem(gold,-5.65,2.99,0,1.05,.055,.50)
 boxItem(gold,5.65,2.99,0,1.05,.055,.50)
 for(const x of [-5.92,5.92])boxItem(gold,x,1.75,.338,.07,1.88,.04)
 boxItem(gold,0,3.12,.272,2.8,.055,.05)
 boxItem(gold,0,3.22,.272,1.7,.055,.05)
 boxItem(gold,-4.1,2.99,.252,1.6,.05,.04)
 boxItem(gold,4.1,2.99,.252,1.6,.05,.04)
 boxItem(deep,0,.51,.334,10.5,.29,.04)
 boxItem(gold,0,.665,.342,10.56,.035,.05)
 boxItem(gold,0,.355,.342,10.56,.035,.05)
 instanceBoxes(root,lacquer,cherry)
 instanceBoxes(root,deep,cherryDeep)
 instanceBoxes(root,gold,gilt)
 // Two faces on the same reel. Roll the title away under the jump bonus.
 const map=texture(1024,320,(p,w,height)=>{
  const h=height/2
  const shell=p.createLinearGradient(0,0,0,h)
  shell.addColorStop(0,'#4a0a18');shell.addColorStop(.46,'#7a1226');shell.addColorStop(.56,'#650e1f');shell.addColorStop(1,'#30060e')
  p.fillStyle=shell;p.fillRect(0,0,w,h)
  const sheen=p.createRadialGradient(w*.5,h*.35,12,w*.5,h*.5,w*.63)
  sheen.addColorStop(0,'rgba(255,188,116,.18)');sheen.addColorStop(.55,'rgba(255,145,80,.04)');sheen.addColorStop(1,'rgba(8,0,3,.39)')
  p.fillStyle=sheen;p.fillRect(0,0,w,h)
  p.strokeStyle='#d8a143';p.lineWidth=4;p.strokeRect(6,6,w-12,h-12)
  p.strokeStyle='#8f5a25';p.lineWidth=1.5;p.strokeRect(14,14,w-28,h-28)
  for(const dir of [-1,1]){
   const edge=dir>0?26:w-26
   p.strokeStyle='#e9b85a';p.lineWidth=3
   for(let k=0;k<3;k++){
    const inset=12+k*13,y=h/2-44+k*10,len=48-k*9
    p.beginPath()
    p.moveTo(edge+dir*inset,y);p.lineTo(edge+dir*(inset+len),y)
    p.lineTo(edge+dir*(inset+len),y+17);p.lineTo(edge+dir*(inset+len+20),y+17)
    p.stroke()
    p.beginPath()
    p.moveTo(edge+dir*inset,h-y);p.lineTo(edge+dir*(inset+len),h-y)
    p.lineTo(edge+dir*(inset+len),h-y-17);p.lineTo(edge+dir*(inset+len+20),h-y-17)
    p.stroke()
   }
   p.fillStyle='#f3c86d'
   for(const [x,y] of [[edge+dir*92,h*.5-34],[edge+dir*112,h*.5],[edge+dir*92,h*.5+34]]){
    p.beginPath();p.moveTo(x,y-6);p.lineTo(x+6,y);p.lineTo(x,y+6);p.lineTo(x-6,y);p.fill()
   }
  }
  p.drawImage(p.canvas,0,0,w,h,0,h,w,h)
  for(const dir of [-1,1]){
   p.save();p.translate(dir===1?138:w-138,h*1.5);p.scale(dir,1)
   for(let j=0;j<3;j++){
    const x=42*j
    p.fillStyle=['#a54920','#ffac30','#fff5a2'][j]
    p.beginPath()
    p.moveTo(x,-47);p.lineTo(x+26,-47);p.lineTo(x+62,0)
    p.lineTo(x+26,47);p.lineTo(x,47);p.lineTo(x+36,0);p.fill()
   }
   p.restore()
  }
  p.save()
  p.font='italic 900 135px Barlow, Impact, sans-serif'
  p.textAlign='center';p.textBaseline='middle';p.lineJoin='round'
  p.lineWidth=9;p.strokeStyle='#240309';p.strokeText('DEMO DAY',w/2,h*.53,w-300)
  const ink=p.createLinearGradient(0,h*.22,0,h*.8)
  ink.addColorStop(0,'#fffdf1');ink.addColorStop(.5,'#fff3cf');ink.addColorStop(1,'#e9cc88')
  p.fillStyle=ink;p.fillText('DEMO DAY',w/2,h*.53,w-300)
  p.restore()
  p.strokeStyle='#c9933c';p.lineWidth=2
  p.beginPath();p.moveTo(w*.5-210,128);p.lineTo(w*.5-160,116);p.lineTo(w*.5+160,116);p.lineTo(w*.5+210,128);p.stroke()
 })
 map.repeat.y=.5
 const face=quad(10.88,1.7,new T.MeshBasicMaterial({map,toneMapped:false}))
 face.position.set(0,1.75,.303);root.add(face)
 const warm=[],hits=[]
 for(let x=-5.25;x<=5.26;x+=.75)warm.push([x,2.66,.36])
 for(const x of [-5.58,5.58])for(const y of [1.18,1.76,2.34])warm.push([x,y,.36])
 for(let i=0;i<8;i++)hits.push([(i-3.5)*1.28,.51,.39])
 const sockets=[],bulbs=[],o=new T.Object3D()
 for(const [x,y,z] of warm){
  sockets.push({x,y,z:z-.06,w:.115,h:.115,d:.06})
  bulbs.push({x,y,z,r:.093})
 }
 for(const [x,y,z] of hits){
  sockets.push({x,y,z:z-.07,w:.222,h:.222,d:.07})
  bulbs.push({x,y,z,r:.168})
 }
 const socketMesh=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,12).rotateX(Math.PI/2),socketMat,sockets.length)
 sockets.forEach((it,i)=>{
  o.position.set(it.x,it.y,it.z);o.scale.set(it.w,it.h,it.d);o.updateMatrix()
  socketMesh.setMatrixAt(i,o.matrix)
 })
 socketMesh.instanceMatrix.needsUpdate=true;root.add(socketMesh)
 const bulbMesh=new T.InstancedMesh(new T.SphereGeometry(1,10,8),bulbMat,bulbs.length)
 bulbs.forEach((it,i)=>{
  o.position.set(it.x,it.y,it.z);o.scale.setScalar(it.r);o.updateMatrix()
  bulbMesh.setMatrixAt(i,o.matrix)
  bulbMesh.setColorAt(i,i<warm.length?(i%3===0?warmGold:warmCream):bulbOff)
 })
 bulbMesh.instanceMatrix.needsUpdate=true;bulbMesh.instanceColor.needsUpdate=true;root.add(bulbMesh)
 const accent=new T.Mesh(new T.BoxGeometry(11.5,.055,.04),amber)
 accent.position.set(0,2.74,.345);root.add(accent)
 return {root,bulbMesh,warmCount:warm.length,accent,map}
}
// One mechanical mallet per hire. The shaft travels with the swinging chair
// and the felt head reaches the rim in the same frame the gong rings.
function beaters(root,stands){
 const stock=new T.MeshStandardMaterial({color:0x83152a,roughness:.43})
 const felt=new T.MeshStandardMaterial({color:0xfff0b5,emissive:0x68320a,roughness:.72})
 const items=DEMO_TRACK.crew.map(()=>{
  const rod=new T.Group()
  box(rod,BATON,.089,.092,BATON*.5,0,0,stock)
  for(const x of [.32,.51,BATON-.28])box(rod,.09,.122,.119,x,0,0,trim)
  const tip=new T.Mesh(new T.SphereGeometry(HEAD,14,9),felt)
  tip.position.set(BATON,0,0)
  const band=new T.Mesh(new T.TorusGeometry(HEAD*.976,.037,5,20),silk)
  band.rotation.y=Math.PI/2
  tip.add(band);rod.add(tip);root.add(rod)
  return rod
 })
 return g=>{
  for(const [j,rod] of items.entries()){
   const p=g.line[j],a=g.swing>0&&p&&stands.find(({o})=>Math.abs(o.s-p.s)<34)
   rod.visible=!!a
   if(!a)continue
   const gap=a.o.s-p.s,side=Math.sign(a.o.x-DEMO_TRACK.x0)
   const f=ease(clamp((34-gap)/14))*ease(clamp((gap+12)/9))
   rod.visible=f>0
   const extension=malletLength(p.x,a.o.x)/BATON
   rod.scale.set(side*f*extension,f,f)
   rod.position.set(p.x,p.y+.88,-p.s)
   rod.rotation.z=side*(SWEEP+.46*Math.sin(clamp((gap-1)/18)*Math.PI)-.34*clamp((-gap-1)/4))
  }
 }
}
function lightBulbs(m,hits){
 if(m.lit===hits)return
 m.lit=hits
 for(let i=0;i<8;i++)m.bulbMesh.setColorAt(m.warmCount+i,i<hits?bulbLit:bulbOff)
 m.bulbMesh.instanceColor.needsUpdate=true
}
export function demodaySet(scene,night){
 const root=new T.Group()
 root.name='Demo Day'
 scene.add(root)
 const {x0}=DEMO_TRACK
 const course=demoCourse()
 const pan=bronze(),lights=carnival(root,x0)
 const props=objects(root,course.filter(o=>o.kind!=='gong'),night)
 const ramps=DEMO_TRACK.ramps.map(r=>{
  const {obj,timer}=kicker(r);root.add(obj)
  return {obj,timer,s:r.s}
 })
 const stands=course.filter(o=>o.kind==='gong').map(o=>{
  const {root:obj,face,shock}=gong(pan,PAN),y=ground(o.s)
  obj.position.set(o.x,y+1.75,-o.s)
  const post=new T.Group()
  // Cantilever the beam over the curb so a swinging chair has room.
  const x=o.x+Math.sign(o.x-x0)*1.74
  box(post,.24,3.82,.24,x,y+1.91,-o.s,silk)
  box(post,.34,.31,.34,x,y+.16,-o.s,trim)
  box(post,3.72,.24,.31,o.x,y+3.61,-o.s,silk)
  box(post,3.9,.082,.39,o.x,y+3.78,-o.s,trim)
  // A bright gold arrow marks the next gong.
  const marker=new T.Group()
  const arrow=new T.Mesh(new T.ConeGeometry(.78,1.75,4),trim)
  arrow.rotation.x=Math.PI;arrow.rotation.y=Math.PI/4
  marker.add(arrow)
  marker.position.set(o.x,y+5.05,-o.s)
  marker.visible=false
  root.add(obj,post,marker)
  // Gold road panels sit where letting go swings the tail into the rim.
  const band=new T.Group()
  const from=DEMO_RULES.demo.releaseMin,to=DEMO_RULES.demo.releaseMax
  for(let s0=o.s-to;s0<o.s-from;s0+=4){
   const length=Math.min(4,o.s-from-s0),mid=s0+length/2
   const strip=new T.Mesh(new T.BoxGeometry(15.2,.028,length),bandMat)
   strip.position.set(x0,ground(mid)+.055,-mid)
   strip.rotation.x=Math.atan((ground(mid+.5)-ground(mid-.5)))
   band.add(strip)
  }
  band.visible=false
  root.add(band)
  return {obj,post,face,shock,o,marker,band}
 })
 // Milestones over the road, between the street's own landmarks.
 const arches=ARCS.map(([words,s])=>{
  const arch=new T.Group(),y=ground(s)
  for(const x of [-10.6,10.6])box(arch,.35,7.4,.35,x0+x,y+3.7,-s,dark)
  const board=sign(words,13,2.4)
  board.position.set(x0,y+6.6,-s)
  arch.add(board)
  root.add(arch)
  return {arch,s}
 })
 const strikeWith=beaters(root,stands)
 const top=ground(GONG),stage=new T.Group()
 stage.position.set(x0,top,-GONG);root.add(stage)
 const frameBody=[],frameDeep=[],frameGold=[]
 for(const side of [-1,1]){
  boxItem(frameBody,side*10.8,5.525,0,.44,11.05,.44)
  boxItem(frameDeep,side*10.8,.32,0,.78,.64,.78)
  boxItem(frameGold,side*10.8,.66,0,.62,.09,.62)
  boxItem(frameGold,side*10.8,10.98,0,.62,.10,.62)
  boxItem(frameDeep,side*10.8,10.74,0,.78,.36,.78)
  boxItem(frameGold,side*10.8,5.4,.225,.075,8.7,.035)
 }
 boxItem(frameBody,0,10.80,0,22.04,.44,.52)
 boxItem(frameGold,0,11.02,0,22.24,.06,.62)
 boxItem(frameGold,0,10.58,0,22.24,.06,.62)
 instanceBoxes(stage,frameBody,iron)
 instanceBoxes(stage,frameDeep,cherryDeep)
 instanceBoxes(stage,frameGold,gilt)
 const board=marquee()
 board.root.position.y=11.05;stage.add(board.root)
 const hang=new T.Group(),swing=new T.Group()
 stage.add(hang);hang.add(swing)
 const big=gong(pan,REACH,true)
 big.root.position.set(0,-6.10,0);swing.add(big.root)
 // The sound wave stays at the point of contact as the bell swings away.
 hang.add(big.shock)
 big.shock.position.set(0,-6.10,.36)
 const links=[],fittings=[],wheels=[]
 for(const side of [-1,1]){
  const x=side*1.85
  boxItem(links,x/2,-1.46,0,.115,Math.hypot(x,2.88),.115,Math.atan2(x,2.88))
  boxItem(links,x,-2.90,0,.30,.30,.34)
  boxItem(wheels,side*1.35,.12,.18,.22,.34,.98)
 }
 instanceBoxes(swing,links,gilt)
 boxItem(fittings,0,.27,.18,3.8,.07,.94)
 boxItem(fittings,0,-.02,0,.42,.28,.44)
 instanceBoxes(hang,fittings,gilt)
 instanceBoxes(hang,wheels,cherryDeep)
 box(hang,3.5,.30,.86,0,.10,.18,iron)
 return {
  root,
  update(g,time,far){
   const s=g.lead.s,near=d=>d>s-20&&d<s+far
   props(g,time,far)
   lights(s,time,far,g)
   strikeWith(g)
   for(const r of ramps){r.obj.visible=near(r.s);r.timer.value=time}
   for(const a of arches)a.arch.visible=near(a.s)
   const nextGong=g.objects.find(o=>o.kind==='gong'&&!g.taken.has(o.id)&&o.s>g.lead.s-3)
   for(const a of stands){
    a.obj.visible=a.post.visible=near(a.o.s)
    const next=!!nextGong&&a.o.id===nextGong.id
    a.marker.visible=next&&a.obj.visible
    if(a.marker.visible){
     a.marker.position.y=ground(a.o.s)+5.05+Math.sin(time*5.2)*.2
     a.marker.rotation.y=time*2.1
    }
    a.band.visible=next&&a.obj.visible&&a.o.s-8<s+far
    if(!a.obj.visible)continue
    // Derive the pulse from the impact, even on a seek or a second race.
    const strike=g.taken.has(a.o.id)&&g.events.findLast(e=>e.part==='gong'&&e.object===a.o.id)
    const age=strike?Math.max(0,g.time-strike.t):0
    const hot=!strike&&g.swing>0&&g.line.some(p=>Math.abs(p.s-a.o.s)<Math.min(32,2+g.swing*p.v)&&Math.abs(p.x-a.o.x)<5)
    a.shock.visible=hot||!!strike&&age<.52
    a.shock.scale.setScalar(hot?1.092+.021*Math.cos(time*27):1+age*5)
    a.face.rotation.x=-Math.sin(age*15)*Math.exp(-age*3)
    a.face.rotation.y=Math.sin(time*1.7+a.o.s)*.12+Math.sign(x0-a.o.x)*.18
   }
   stage.visible=GONG-s<far+60
   if(!stage.visible)return
   const impact=['landed','solo','quiet'].includes(g.outcome)
   const age=impact?Math.max(0,time-g.time):0
   hang.position.set(gongX(g.time)-x0,10.50,-.3)
   // The upper carriage follows the trolley on a shorter rail.
   board.root.position.x=hang.position.x*.60
   // The crossbar is the hinge. Carry the bell up and over the team.
   const arc=Math.sin(clamp(age/.48)*Math.PI/2)
   swing.rotation.x=1.74*arc
   big.face.rotation.x=-.24*Math.sin(age*13)*Math.exp(-age*2.5)
   amber.opacity=impact?Math.exp(-age*3.1):0
   big.shock.visible=impact&&age<1.15
   big.shock.scale.setScalar(1+age*7)
   board.accent.visible=impact&&age<1.15
   board.map.offset.y=.5*ease(clamp((GONG-9-s)/8))
   lightBulbs(board,g.gongs)
  }
 }
}
