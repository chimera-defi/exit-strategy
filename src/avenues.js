import * as T from 'three'
import {ground,generator,clamp} from './course.js'
import {prop,place,faceSign,texture,quad,billboard,radial,coal,red,paper,steel,brass} from './art.js'
import {groves} from './groves.js'
import {detail} from './detail.js'
import {silhouette} from './horizon.js'
import {createRear} from './city/index.js'
import {attraction} from './landmarks.js'
import {STOPS,has} from './tour.js'

export const AVENUE=42
export const FIRST=1,LAST=15

function sidewalk(f,lo,hi,start,rng){
 const b=prop('Back street sidewalk')
 const l=f>0?lo:-hi,r=f>0?hi:-lo
 const median=(lo+hi)*.5*f,curb=f*(lo<42?hi:lo)
 for(let s=start;s<start+48;s+=2){
  const at=(x,d,h=0)=>[x,ground(s+d)+.157+h,-s-d]
  const c=[0xbdad9a,0xc0ad9c,0xab9e91][Math.floor(rng()*3)]
  b.face([at(l,0),at(r,0),at(r,2),at(l,2)],c)
  b.box(median,ground(s)+.16,-s,hi-lo,.005,.021,0x645e5d)
  const edge=[at(curb,0,-.35),at(curb,0),at(curb,2),at(curb,2,-.35)]
  b.face((f>0)===(lo>42)?edge:edge.reverse(),c)
  b.face([at(curb-.1,0,.01),at(curb+.1,0,.01),at(curb+.1,2,.01),at(curb-.1,2,.01)],s%8?0xc0b29d:0xbc5145)
 }
 return b.finish()
}
function barrier(b,x,s,w){
 const y=ground(s)
 b.box(x,y+.31,-s,w,.64,.32,0xc6beb1)
 b.box(x,y+.84,-s,w,.32,.19,0xffcb49)
 for(let n=0;n<w-1;n++){
  b.box(x-w*.5+n+1,y+.84,-s,.4,.32,.21,coal,0,.36)
 }
 for(const i of [-1,1])b.box(x+i*.43*w,y+.78,-s,.16,.84,.17,steel)
}
function capStreets(scene){
 const b=prop('Road works')
 for(const f of [-1,1]){
  for(const s of [55.96,1032.12])barrier(b,f*42,s,24)
 }
 barrier(b,0,10.96,25)
 barrier(b,0,1066.19,25)
 const m=b.finish()
 scene.add(m)
 return m
}
function lanes(scene,lane){
 const rows=[]
 for(const f of [-1,1]){
  const m=lane.clone()
  m.geometry=lane.geometry.clone()
  m.geometry.setDrawRange((56+16)*6,(1032-56)*6)
  m.position.x=f*AVENUE;m.scale.x=17.5/19.4
  scene.add(m)
  rows.push(m)
 }
 return rows
}

function cornerPark(b,f,s,rng,tree){
 const h=ground(s),x=f*54.12
 // Leave the central tram cut straight through each pocket garden.
 b.box(x+f*10,h-2.53,-s,20.54,4.91,16,0x956456)
 b.box(x+f*9.85,h-.12,-s,21,.23,6,0x464758)
 for(const j of [-1,1]){
  const y=h+.22,w=f*54.98,v=-s+j*5.5
  b.box(x+f*10,h+.02,v,20.54,.35,5,0xc0ad8e)
  b.box(x+f*11.9,h+.18,v,16.3,.19,4.93,0x6d893b)
  b.box(x+f*10,h+.01,-s+j*2.7,20.54,.015,.11,0xf6dfbd)
  for(const z of [-1,1]){
   b.box(w,y+.29,v+z*1.17,.54,.52,.11,steel)
   b.box(w+f*.23,y+.72,v+z*1.17,.115,.91,.108,steel)
  }
  for(let n=0;n<3;n++){
   b.box(w+(n-1)*.208,y+.54,v,.18,.061,2.77,0x956638)
   b.box(w+f*.20,y+.75+.144*n,v,.07,.112,2.77,0xad6931)
  }
  tree(x+f*(6+rng()*1.28),h,-s+j*5.17,rng)
  for(let i=0;i<6;i++){
   const k=x+f*(4.59+rng()*1.22),z=-s+j*(3.81+i*.68),height=.55+rng()*.49
   b.cap(k,y,z,.69,height,0x546d33,6,.45)
   for(let p=0;p<4;p++)b.cap(k+Math.sin(7*p)*.34,y+height-.04,z+Math.cos(2.4*p)*.3,.092,.17,p%2?0xe96044:0xffae3e,4,.148)
  }
 }
 const post=x+f*1.47
 b.cap(post,h+.14,-s+3.46,.142,4.83,steel)
 b.cap(post,h+.14,-s+3.46,.37,.69,steel,10,.23)
 b.cap(post,h+4.72,-s+3.46,.27,.68,0xffd48c,8,.35)
 b.cap(post,h+5.4,-s+3.46,.43,.295,steel,8,.061)
}
// The fixtures and their light must both clear the Palace marquee.
export function lampPosition(side,start,d){
 const palace=side===1&&start===584
 const offset=side===-1&&start===200&&d===5?10:palace&&d===5?1.12:palace&&d===31?36.4:d
 return {x:side*(d<25?32.46:51.52),s:start+offset}
}
function veranda(side,start,rng,tree){
 const b=prop('Back street verandas')
 for(const d of [5,18,31,43]){
  const {s,x}=lampPosition(side,start,d),h=ground(s)
  b.cap(x,h,-s,.125,5.08,steel)
  b.cap(x,h,-s,.2,1.05,steel,7,.13)
  b.cap(x,h+5.03,-s,.35,.64,0xffe6ad,7,.46)
  b.cap(x,h+5.66,-s,.55,.31,steel,7,.08)
  b.cap(x,h+5.96,-s,.092,.22,steel)
  const tx=side*(d>=25?31.05:52.98)
  if(d!==18&&d!==31){
   b.box(tx,h+.179,-s,1.47,.15,1.51,0x825833)
   tree(tx,h+.16,-s,rng)
  }
 }
 // Continue the road into the horizon behind the roofs. Terraced foundations
 // seal the triangular strips under the upper edge of each hilly lot.
 for(let j=0;j<48;j+=3){
  const h=ground(start+j),z=-start-j-1.5
  b.box(side*64,h-4.85,z,20.07,9.12,3.015,0x827364)
  b.box(side*21,h-1.51,z,16.43,2.42,3.018,0x6b5753)
 }
 return b.finish()
}
function sheet(id){
 const p=STOPS[id],c=ground(p.s),root=new T.Group()
 root.name=p.name+' / '+p.topic
 root.position.set(p.x,c,-p.s)
 const b=prop('Brief')
 b.box(0,0,0,2.22,1.54,.082,paper)
 const page=place(root,b.finish(),0,1.66,0)
 const map=texture(512,352,(ctx,w,h)=>{
  ctx.fillStyle='#ffefd2';ctx.fillRect(0,0,w,h)
  ctx.fillStyle=p.hue;ctx.fillRect(0,0,w,66)
  ctx.fillStyle='#092133';ctx.font='italic 900 48px Barlow'
  ctx.fillText('RUNWAY CAPITAL',25,49)
  ctx.font='italic 900 208px Barlow';ctx.fillText('0'+(id+1),17,242)
  ctx.font='italic 900 58px Barlow';ctx.fillText(p.topic.toUpperCase(),22,320,460)
  ctx.lineWidth=20;ctx.lineJoin='round';ctx.strokeStyle=p.hue
  ctx.beginPath();ctx.moveTo(251,212);ctx.lineTo(322,165);ctx.lineTo(364,187);ctx.lineTo(468,106);ctx.lineTo(409,109)
  ctx.moveTo(468,106);ctx.lineTo(459,161);ctx.stroke()
 })
 const mat=new T.MeshBasicMaterial({map,toneMapped:false})
 for(const f of [-1,1])place(page,quad(2.22,1.54,mat),0,0,f*.043,f===1?0:Math.PI)
 const ring=new T.Mesh(new T.RingGeometry(1.63,1.76,48),new T.MeshBasicMaterial({color:p.hue,side:T.DoubleSide,toneMapped:false}))
 ring.rotation.x=-Math.PI*.5+Math.atan((ground(p.s+.5)-ground(p.s-.5)))
 ring.position.y=.044
 root.add(ring)
 root.add(billboard(radial(p.hue,.59,true),.02,1.88,0,6.83))
 const beam=new T.Mesh(new T.CylinderGeometry(.062,.111,21,6),new T.MeshBasicMaterial({color:p.hue,opacity:.65,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 beam.position.y=13.8;root.add(beam)
 return {root,play(t){
  page.rotation.set(.16*Math.sin(1.32*t),t*1.66+id,.16)
  page.position.y=1.86+.25*Math.sin(t*3)
  ring.scale.setScalar(1+.15*Math.sin(t*3))
 }}
}
export function avenues(scene,road){
 const rng=generator(511)
 const woods=groves(scene)
 const barrier=capStreets(scene)
 const parks=[]
 for(const f of [-1,1]){
  for(let i=1;i<=16;i++){
   const borders=prop('Terrace ends')
   cornerPark(borders,f,64*i,rng,woods.add)
   if(i===1||i===16){
    const y=ground(i*64)
    borders.box(f*50,y-4,i===16?-1064:-24,64,7.88,64,0x877966)
    for(let j=0;j<7;j++)woods.add(f*(28+j*5.49),y,-(i===16?1038:48)-rng()*3,rng)
   }
   const o=borders.finish()
   scene.add(o);parks.push({f,s:i*64,o})
  }
 }
 lanes(scene,road.lane)
 const groups=[]
 for(const info of road.frontage){
  const {index,side,start,face}=info
  if(index<FIRST||index>LAST)continue
  const root=new T.Group(),s=start+24
  const id=STOPS.findIndex(p=>Math.sign(p.x)===side&&p.s===s)
  const back=createRear({...info,end:start+48,ground,seed:802,rear:29.25})
  root.add(back,sidewalk(side,29.22,33.25,start,rng),sidewalk(side,50.75,54.1,start,rng))
  const outer=new T.Group()
  const attractionHere=id>=0?attraction(id,side,s):null
  const page=id>=0?sheet(id):null
  if(page)root.add(page.root)
  let copy
  if(attractionHere)outer.add(attractionHere.root)
  else{
   copy=face.clone()
   copy.position.x=side*41.05
   outer.add(copy)
  }
  outer.add(veranda(side,start,rng,woods.add))
  root.add(outer)
  scene.add(root)
  const courtyard=silhouette(scene,back)
  attractionHere?.play(0)
  const ridge=silhouette(scene,copy||attractionHere.root)
  groups.push({side,s,id,root,outer,back,copy,attractionHere,page,courtyard,ridge})
 }
 const trees=woods.plant()
 const update=(g,t,far,above)=>{
  trees(g,above)
  const roam=g.free||!!g.track
  barrier.visible=roam
  const x=g.lead.x,air=above>14
  for(const {f,s,o} of parks){
   const d=s-g.lead.s
   o.visible=roam?Math.hypot(d,above,x-f*53)<(x*f>10?105:75):d>-12&&d<54
  }
  for(const a of groups){
   const d=a.s-g.lead.s,lateral=x*a.side
   const depth=Math.hypot(d,x-a.side*29.25,above)
   const outside=Math.hypot(d,x-a.side*54.05,above)
   const full=a.attractionHere&&roam&&outside<201
   a.root.visible=full||(roam?depth<(air?89:lateral>9?144:82):d>-6&&d<82)
   a.outer.visible=full||a.root.visible&&(roam&&lateral>9||Math.abs(d)<65)
   const range=air?686:438
   const farSide=d<range&&d>(roam?-range:-54)
   a.courtyard.visible=farSide&&!a.root.visible
   a.ridge.visible=farSide&&!a.outer.visible
   if(!a.root.visible)continue
   detail(a.back,depth)
   if(a.copy&&a.outer.visible)detail(a.copy,outside)
   a.attractionHere?.play(t)
   if(a.page){
    a.page.root.visible=g.free&&!g.arriving&&!air&&!has(g,a.id)
    if(a.page.root.visible)a.page.play(t)
   }
  }
 }
 const palace=groups.find(a=>a.id===3).attractionHere
 update.setShow=palace.setShow
 return update
}
