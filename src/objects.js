import {createCableCar} from './cablecar/index.js'
import * as T from 'three'
import {createVendor} from './vendors/index.js'
import {traffic,sideObjects,ground,slope,clamp,PEOPLE,END} from './course.js'
import {TAU,prop,faceSign,quad,place,blob,billboard,radial,steel,coal,red,paper,brass,texture} from './art.js'

const colors=[0xffbd30,0x3784a1,0x22776c,0x913632,0xf5ebca,0xec6b36,0x526771]
function auto(color,taxi){
 const b=prop('Self driving sedan')
 function body(levels,surfaces){
  const loops=levels.map(([y,w,z1,z2,c,r])=>{
   const dz=z2-z1
   return [[-w+c,y,z2],[w-c,y,z2],[w,y,z2-r],[w,y,z1+r],[w-c,y,z1],[-w+c,y,z1],[-w,y,z1+r],[-w,y,z2-r]]
  })
  for(let i=1;i<loops.length;i++){
   const p=loops[i-1],q=loops[i]
   for(let j=0;j<8;j++){
    const k=(j+1)%8
    b.face([p[j],p[k],q[k],q[j]],surfaces[i-1])
   }
  }
  for(const [i,n] of [[0,0],[loops.length-1,1]]){
   const f=loops[i],middle=[0,f[0][1],(f[0][2]+f[4][2])/2]
   for(let j=0;j<8;j++){
    const a=[middle,f[j],f[(j+1)%8]]
    b.face(n?a:a.reverse(),n?color:steel)
   }
  }
  return loops
 }
 const lower=body([[.26,.934,-2.16,2.14,.16,.18],[.47,1.02,-2.27,2.25,.17,.21],[.83,1.032,-2.244,2.24,.19,.24],[1.02,.985,-1.98,2.05,.2,.26],[1.07,.962,-1.22,1.71,.14,.12]],[coal,color,color,color])
 const glass=body([[1.063,.966,-1.26,1.71,.14,.12],[1.13,.934,-1.181,1.66,.14,.16],[1.542,.769,-.52,1.13,.13,.12],[1.61,.709,-.48,1.05,.145,.12]],[steel,0x22445a,color])
 for(const q of [-1,1]){
  const x=q*.99
  for(const i of [1.435,-1.44]){
   for(let k=0;k<16;k++){
    const p=(a,r,t)=>[x+q*t,.382+r*Math.sin(a),i+r*Math.cos(a)]
    const a=k*TAU/16,c=(k+1)*TAU/16
    for(const [r,h,t,e,col] of [[.381,.381,-.154,.071,0x181b24],[.381,.304,.071,.122,coal],[.304,.24,.122,.127,0x191c24],[.24,.195,.127,.14,0xbfccd1],[.195,0,.14,.144,k%2?steel:0xbfc4c1]]){
     const f=[p(a,r,t),p(c,r,t),p(c,h,e),p(a,h,e)]
     b.face(f,col);b.face(f.reverse(),col)
    }
   }
  }
  for(const j of [q>0?2:7,q>0?3:6])b.rod(glass[1][j],glass[2][j],.05,color)
  b.rod([x*.936,1.102,.21],[x*.784,1.56,.21],.046,steel)
  b.box(x,.56,.05,.101,.084,2.14,0x222836)
  b.box(x,.97,.45,.065,.044,.27,0xd1d4ce)
  b.box(x*1.082,1.14,-.875,.248,.148,.209,color)
  b.box(q*.62,.84,2.21,.47,.225,.086,0x98152a)
  b.box(q*.62,.89,2.258,.42,.071,.041,0xff6539)
  b.box(q*.62,.78,-2.236,.51,.168,.094,0xffedb5)
 }
 b.box(0,.448,2.16,1.68,.099,.206,0xa0abb2)
 b.box(0,.687,2.257,.458,.218,.048,0xffedbe)
 b.box(0,.683,2.29,.274,.044,.028,coal)
 b.box(0,.642,-2.254,.96,.26,.061,steel)
 b.box(0,1.007,2,.77,.085,.081,color)
 if(taxi){
  b.box(0,1.68,.23,1,.16,1.65,paper)
  b.cap(0,1.77,.16,.4,.22,0x172b33)
  b.cap(0,1.925,.16,.394,.071,0x17e1df)
  for(const f of [-1,1]){
   b.box(f*1.031,.81,0,.025,.3,1.85,0x368578)
   b.box(f*1.055,.81,0,.03,.13,1.12,paper)
  }
 }
 return b.finish()
}
function breakable(kind){
 const b=prop(kind)
 if(kind==='cone'){
  b.box(0,.07,0,.53,.14,.51,coal)
  b.cap(0,.12,0,.239,.55,0xeb4c1d,8,.054)
  b.cap(0,.398,0,.155,.13,paper,8,.111)
 }
 if(kind==='hydrant'){
  b.cap(0,0,0,.174,.82,red);b.cap(0,.78,0,.205,.168,red,9,.074)
  b.cap(0,.63,0,.228,.076,brass)
  b.rod([-.291,.53,0],[.291,.53,0],.106,red,8)
 }
 if(kind==='mail'){
  for(const x of [-.24,.24])b.box(x,.257,0,.098,.52,.45,steel)
  b.box(0,.875,0,.734,.89,.73,0x145179);b.box(0,1.09,.379,.556,.12,.046,coal)
  b.box(0,.738,.38,.32,.182,.04,paper)
 }
 if(kind==='boxes'){
  for(const i of [-1,1])for(const j of [-1,1]){
   const y=i===j?2:1
   for(let k=0;k<y;k++){
    b.box(i*.39,k*.67+.345,j*.366,.731,.67,.71,0xce914b,.05*j)
    b.box(i*.39,k*.67+.345,j*.366,.116,.674,.722,0xeecc8c)
    b.box(i*.39+.16,k*.67+.398,j*.366+.37,.158,.33,.043,paper)
   }
  }
 }
 if(kind==='fuel'){
  b.box(0,0,0,.46,.58,.41,0xff512b)
  b.box(0,.26,0,.47,.091,.415,0xffbd45)
  b.box(0,.34,0,.11,.15,.13,coal)
  b.box(0,.407,0,.39,.066,.132,paper)
  b.box(0,0,.222,.21,.21,.04,paper,0,.785)
 }
 if(kind==='glass'){
  b.box(0,3.25,0,5.25,.456,.23,steel)
  for(const side of [-1,1])b.box(2.57*side,1.72,0,.104,3.46,.24,brass)
  b.box(0,1.55,0,5.16,.033,.12,0x8febff)
 }
 const root=b.finish()
 if(kind==='glass')place(root,faceSign('GLASS  CEILING','#102238','#ffffff',4.31,.418),0,3.25,.13)
 return root
}
let cashKit
function getCashKit(){
 if(cashKit)return cashKit
 const face=texture(256,256,(c,W,H)=>{
  const g=c.createRadialGradient(128,120,10,128,128,128)
  for(const [f,col] of [[0,'#fff6c4'],[.3,'#ffdc4a'],[.62,'#ffb81e'],[.86,'#e07e05'],[1,'#8f4a00']])g.addColorStop(f,col)
  c.fillStyle=g;c.fillRect(0,0,W,H)
  c.beginPath();c.arc(128,128,116,0,Math.PI*2);c.lineWidth=12;c.strokeStyle='#ffe98a';c.stroke()
  c.beginPath();c.arc(128,128,96,0,Math.PI*2);c.lineWidth=6;c.strokeStyle='#9e5400';c.stroke()
  c.textAlign='center';c.textBaseline='middle'
  c.font='italic 900 164px Barlow,Impact,sans-serif'
  c.fillStyle='#914600';c.fillText('$',133,139)
  c.fillStyle='#fffbe0';c.fillText('$',125,127)
  c.fillStyle='#ffd63d';c.fillText('$',128,131)
  c.save();c.globalAlpha=.28;c.fillStyle='#fff'
  c.beginPath();c.moveTo(40,150);c.lineTo(120,38);c.lineTo(152,38);c.lineTo(72,150);c.closePath();c.fill();c.restore()
 })
 const bill=texture(256,192,(c,W,H)=>{
  c.fillStyle='#0c8f55';c.fillRect(0,0,W,H)
  const g=c.createLinearGradient(0,0,0,H)
  g.addColorStop(0,'#9dffb8');g.addColorStop(.35,'#4be087');g.addColorStop(.72,'#19b568');g.addColorStop(1,'#0a7a49')
  c.fillStyle=g;c.fillRect(12,12,W-24,H-24)
  c.lineWidth=8;c.strokeStyle='#f4ffe2';c.strokeRect(18,18,W-36,H-36)
  c.lineWidth=3;c.strokeStyle='#0b6d43';c.strokeRect(31,31,W-62,H-62)
  c.textAlign='center';c.textBaseline='middle'
  c.font='italic 900 118px Barlow,Impact,sans-serif'
  c.fillStyle='#0a5b38';c.fillText('$',130,88)
  c.fillStyle='#f7ffe6';c.fillText('$',126,84)
 })
 const glow=radial(0xffc233,.78,true)
 const gold=new T.MeshStandardMaterial({color:0xffd23f,metalness:.82,roughness:.22,emissive:0xff9a00,emissiveIntensity:.42})
 const edge=new T.MeshStandardMaterial({color:0xd98a12,metalness:.65,roughness:.3,emissive:0x7a3c00,emissiveIntensity:.35})
 const faceMat=new T.MeshBasicMaterial({map:face,toneMapped:false})
 const billFace=new T.MeshBasicMaterial({map:bill,toneMapped:false})
 const billSide=new T.MeshStandardMaterial({color:0x1fbf6a,metalness:.1,roughness:.4,emissive:0x0a5c2c,emissiveIntensity:.35})
 const billEdge=new T.MeshStandardMaterial({color:0xf2ffe0,roughness:.55,emissive:0x6f8a5a,emissiveIntensity:.18})
 const coinGeo=new T.CylinderGeometry(.445,.445,.17,28,1)
 const rimGeo=new T.TorusGeometry(.455,.082,8,28)
 const billGeo=new T.BoxGeometry(.98,.68,.2)
 const bandGeo=new T.BoxGeometry(.99,.15,.24)
 const poolGeo=new T.PlaneGeometry(2.9,2.9)
 const poolMat=new T.MeshBasicMaterial({map:glow.map,color:0xffb733,transparent:true,opacity:.5,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false})
 cashKit={face,edge,gold,faceMat,billFace,billSide,billEdge,coinGeo,rimGeo,billGeo,bandGeo,glow,poolGeo,poolMat}
 return cashKit
}
// Keep the two faces, rim and band, but submit each part once for the
// entire visible row. The glow stays a Sprite so translucent surfaces
// between coins still sort in depth, including through the office window.
function cashBatch(scene,capacity){
 const k=getCashKit(),parts=[]
 function part(name,geo,material){
  const mesh=new T.InstancedMesh(geo,material,capacity)
  mesh.name=name
  mesh.frustumCulled=false
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.count=0;mesh.visible=false
  parts.push(mesh);scene.add(mesh)
  return mesh
 }
 const disc=part('Cash disc',k.coinGeo,[k.edge,k.faceMat,k.faceMat])
 const rim=part('Cash rim',k.rimGeo,k.gold)
 const stack=part('Cash stack',k.billGeo,[k.billSide,k.billSide,k.billEdge,k.billEdge,k.billFace,k.billFace])
 const band=part('Cash band',k.bandGeo,k.gold)
 const pool=part('Cash on asphalt',k.poolGeo,k.poolMat)
 const face=new T.Matrix4().makeRotationX(Math.PI/2)
 const strap=new T.Matrix4().makeTranslation(0,-.19,0)
 const floor=new T.Matrix4().makeRotationX(-Math.PI/2).setPosition(0,.05,0)
 const spin=new T.Matrix4(),tmp=new T.Matrix4()
 function start(){
  for(const p of parts){p.count=0;p.visible=false}
 }
 function add(base,id,time){
  spin.makeRotationY(time*1.35+id*.7).setPosition(0,.78+.05*Math.sin(time*2.7+id),0).premultiply(base)
  if(id%5===0){
   stack.setMatrixAt(stack.count++,spin)
   band.setMatrixAt(band.count++,tmp.multiplyMatrices(spin,strap))
  }else{
   disc.setMatrixAt(disc.count++,tmp.multiplyMatrices(spin,face))
   rim.setMatrixAt(rim.count++,spin)
  }
  pool.setMatrixAt(pool.count++,tmp.multiplyMatrices(base,floor))
 }
 function finish(){
  for(const p of parts)if(p.count){
   p.visible=true
   p.instanceMatrix.clearUpdateRanges()
   p.instanceMatrix.addUpdateRange(0,16*p.count)
   p.instanceMatrix.needsUpdate=true
  }
 }
 return {start,add,finish}
}
export function windowPane(w,h){
 const root=new T.Group()
 const tex=texture(512,512,(c,W,H)=>{
  const g=c.createLinearGradient(0,0,0,H)
  g.addColorStop(0,'rgba(148,226,255,.32)')
  g.addColorStop(.52,'rgba(184,238,255,.06)')
  g.addColorStop(1,'rgba(166,236,255,.34)')
  c.fillStyle=g;c.fillRect(0,0,W,H)
  c.transform(1,0,-.52,1,0,0)
  c.fillStyle='rgba(195,237,254,.14)'
  for(let i=0;i<5;i++){
   c.fillRect(i*220,0,27,512);c.fillRect(i*220+36,0,4,512)
  }
 })
 const pane=quad(w,h,new T.MeshBasicMaterial({map:tex,transparent:true,side:T.DoubleSide,depthWrite:false}),0,h/2,.016)
 root.add(pane)
 return root
}
const memo=new Map()
function prefab(o){
 const key=o.kind==='parked'?'car'+o.id%colors.length:o.office?'office':o.kind
 if(!memo.has(key)){
  let obj
  switch(o.kind){
   case 'parked':obj=auto(colors[o.id%colors.length],false);break
   case 'taxi':obj=auto(0xe4eeee,true);break
   case 'glass':{
    obj=o.office?new T.Group():breakable('glass')
    obj.add(windowPane(o.w,o.office?5.3:3.26));break
   }
   default:obj=breakable(o.kind)
  }
  if(!['glass','fuel'].includes(o.kind))obj.add(place(new T.Group(),blob(1.6*o.w,1.58*o.d),0,.045,0))
  memo.set(key,obj)
 }
 return memo.get(key).clone()
}
// Three normally updates matrices even under hidden roots. These stands
// are independent and always receive their current pose before re-entry.
class Stand extends T.Group{
 updateMatrixWorld(force){
  if(this.visible)super.updateMatrixWorld(force)
 }
}
export function objects(scene,course,night){
 const gleam=radial(0x0affbb,.55,true)
 const fuelRing=new T.Mesh(new T.TorusGeometry(.481,.04,6,14),new T.MeshBasicMaterial({color:0x9dffda}))
 fuelRing.rotation.x=Math.PI/2
 const main=course.some(o=>o.office),stock=new Map(),layouts=new WeakMap(),visible=[]
 let cash
 function build(o){
  const m=new Stand()
  m.visible=false
  m.position.set(o.x,o.office?3.25:ground(o.s)+(Math.abs(o.x-(o.home||0))>9.7&&!o.avenue?.16:0),-o.s)
  m.rotation.x=o.office||o.speed?0:Math.atan(slope(o.s))
  scene.add(m)
  if(o.kind==='cash'){
   cash??=cashBatch(scene,course.length)
   m.add(billboard(getCashKit().glow,0,.78,0,2.25))
   m.updateMatrix();m.matrixAutoUpdate=false
   return {m}
  }
  const vendor=o.kind==='cart'&&createVendor(o.style)
  const tram=o.kind==='tram'&&createCableCar(night)
  const body=tram?tram.root:vendor?vendor.root:prefab(o)
  if(tram)body.position.y=.0475
  if(tram||vendor)place(body,blob(1.6*o.w,1.58*o.d),0,tram?0:.045,0)
  if(o.kind==='fuel')body.add(billboard(gleam,0,0,0,1.88),fuelRing.clone())
  if(o.kind==='taxi')body.rotation.y=-o.dir*Math.PI/2
  m.add(body)
  return {m,vendor,tram}
 }
 // The same car has different numeric IDs on the original and cash routes.
 // Share its model by placement. Always resolve takes and hits by this run's
 // ID, including the gaps left by separately rendered Demo Day gongs.
 function bind(rows){
  const list=[]
  for(const o of rows){
   if(o.kind==='hire'||o.kind==='gong')continue
   const key=o.kind+'/'+o.s+'/'+o.x
   if(!stock.has(key))stock.set(key,build(o))
   list.push({o,...stock.get(key)})
  }
  list.sort((a,b)=>a.o.s-b.o.s)
  layouts.set(rows,list)
  return list
 }
 bind(course)
 // Build side streets before the night-light pass collects the headlamps.
 if(main&&!course.some(o=>o.avenue))bind(sideObjects(course))
 return function update(g,time,far){
  for(const m of visible)m.visible=false
  visible.length=0
  cash?.start()
  if(main&&g.track)return
  const rows=main?g.objects??course:course
  const list=layouts.get(rows)??bind(rows)
  const s=g.lead.s
  for(const {o,m,vendor,tram} of list){
   if(o.s>s+far)break
   const dz=o.s-s
   const dx=Math.abs(o.x-g.lead.x)
   if(o.avenue&&!g.free||g.free&&o.office||dz<(g.free?-far:-54)||
     !o.speed&&dx>26&&Math.abs(dz)>57||o.avenue&&dx>55&&Math.abs(dz)>27)continue
   const taken=g.taken.has(o.id),car=o.kind==='taxi'||o.kind==='parked',vehicle=car||o.kind==='tram'
   const impact=taken&&vehicle&&g.events.findLast(e=>e.object===o.id)
   const elapsed=impact?g.time-impact.t:0
   if((impact?.kind==='smash'||impact?.kind==='wreck')&&elapsed>=0&&elapsed<1.66){
    const t=elapsed,k=Math.sign(impact.worldX-(impact.attacker??impact.x))||1,h=impact.yaw||0
    const px=k*t*(9+t),pz=-t*23
    m.visible=true;visible.push(m)
    m.position.set(impact.worldX+px*Math.cos(h)+pz*Math.sin(h),
     impact.worldY+t*(14-8*t),-impact.worldS+pz*Math.cos(h)-px*Math.sin(h))
    m.rotation.set(t*3.1,(impact.angle||0)-k*t*3,k*t*4.8)
    m.children[0].children.at(-1).visible=false
    continue
   }
   const dent=impact?.kind==='hit'
   m.visible=(!taken||dent||o.kind==='tram')&&(g.free||dz>(o.kind==='tram'?-3:-6.35))
   if(!m.visible)continue
   visible.push(m)
   if(vehicle){
    const v=traffic(o,g.time,g.free)
    if(tram)tram.update(time+o.id*.583,(v.x-(o.home||0))*Math.cos(v.angle||0),g.free?1:o.dir)
    m.position.set(v.x,ground(v.s),-v.s)
    m.rotation.set(o.speed?0:Math.atan(slope(o.s)),v.angle||0,0)
    m.children[0].children.at(-1).visible=true
    if(dent&&car){
     const t=Math.min(elapsed,.64),kick=Math.sin(Math.PI*t/.64)
     const dir=Math.sign(impact.worldX-impact.x)||1
     m.position.x+=dir*1.41*kick
     m.position.y+=.39*kick
     m.rotation.z+=dir*-.33*kick
     m.rotation.y+=dir*.37*kick
    }
   }
   if(!g.free&&dz<-.59&&Math.abs(m.position.x-g.lead.x)<o.w*.5+1.15)m.visible=false
   if(o.kind==='cart'&&Math.abs(dz)<50&&dx<36)vendor.play(time+o.id*.583)
   if(o.kind==='fuel'){
    m.children[0].position.y=.979+.144*Math.sin(time*5+o.id)
    m.children[0].rotation.y=time*2.35+o.id*.5
   }
   if(o.kind==='cash'&&m.visible)cash.add(m.matrix,o.id,time)
  }
  cash?.finish()
 }
}
