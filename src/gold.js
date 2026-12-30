import * as T from 'three'
import {group,bake,mat,oval,rod,tube} from './ride/kit.js'
import {TAU,texture,prop,radial,billboard} from './art.js'
import {path,polys,point} from './pen.js'
import {OFFERS,available} from './buyout.js'
import {clamp,slope} from './course.js'

export function aviators(hero){
 const mask=hero.root.getObjectByName('Mask')
 const shades=group(null,[0,.019,-.321],undefined,'The Golden Handshake')
 const rim=mat(0xffbb27,.19,.38),glass=mat(0x123142,.13,.29)
 const spark=mat(0xb1ffff,.18),sea=mat(0x498fa0,.22,.11)
 for(const d of [-1,1]){
  const half=group(shades,[d*.117,.002,.023],[0,-d*.254,-d*.12])
  oval(half,[0,0,0],[.104,.082,.016],glass)
  const edge=[]
  for(let i=0;i<32;i++){
   const a=i/32*TAU
   edge.push([.103*Math.cos(a),.081*Math.sin(a),-.004])
  }
  tube(half,edge,.0083,rim,7,32,true)
  rod(half,[-.072,.014,-.01],[-.008,.072,-.01],.008,.008,sea,7)
  rod(half,[-.071,-.011,-.014],[.014,.068,-.014],.0032,.004,spark,7)
  rod(half,[.106*d,0,.001],[d*.167,-.014,.317],.006,.009,rim,6)
  oval(half,[.103*d,.012,-.004],[.013,.009,.009],spark)
 }
 tube(shades,[[-.024,.011,.002],[0,.027,-.004],[.024,.011,.002]],.008,rim,8)
 rod(shades,[-.128,.074,.019],[.128,.074,.019],.006,.006,rim,8)
 mask.add(bake(shades))
 shades.visible=false
 return shades
}
function note(){
 const ink='#0b2333',gold='#ffd25d',verm='#e93922'
 const design=texture(512,636,(p,w,h)=>{
  const wash=p.createLinearGradient(0,0,337,h)
  for(const [t,c] of [[0,'#ffb21f'],[.27,'#fff6b8'],[.45,'#ffc038'],[.66,'#fff0a3'],[1,'#ed7e13']])wash.addColorStop(t,c)
  p.fillStyle=wash;p.fillRect(0,0,w,h)
  p.lineWidth=7;p.strokeStyle=ink;p.strokeRect(17,17,w-34,h-34)
  p.lineWidth=2;p.strokeRect(27,27,w-54,h-54)
  for(const x of [44,w-44])for(const y of [44,h-44]){
   point(p,x,y,10,ink);point(p,x,y,6,gold)
  }
  p.textAlign='center'
  function words(y,size,text,color){
   p.fillStyle=color;p.font='italic 900 '+size+'px Barlow'
   p.fillText(text,w/2,y,w-64)
  }
  p.fillStyle=ink;p.fillRect(45,63,422,108)
  words(145,86,'TERM SHEET',gold)
  words(375,232,'$1M',ink)
  path(p,[[53,401],[461,401]],7,ink)
  // The fund's mark is a dorsal fin poking through a pair of rolling waves.
  polys(p,[[79,526],[99,483],[120,427],[144,438],[163,463],[175,504],[192,519]],ink)
  for(let i=0;i<3;i++)path(p,[[53,497+i*22],[86,519+i*22],[118,496+i*22],[154,519+i*22],[191,494+i*22]],9,ink)
  for(let j=0;j<3;j++)path(p,[[226,443+j*25],[452-j*44,443+j*25]],7,ink)
  p.save();p.translate(338,540);p.rotate(-.083)
  p.fillStyle=verm;p.fillRect(-130,-40,257,82)
  p.font='italic 900 68px Barlow';p.fillStyle='white';p.fillText('STEAL IT',0,24,239);p.restore()
 })
 const card=new T.Group()
 const mat=new T.MeshBasicMaterial({map:design,toneMapped:false})
 const sheet=new T.PlaneGeometry(1.81,2.18,7,11)
 const xyz=sheet.attributes.position
 for(let i=0;i<xyz.count;i++){
  const y=xyz.getY(i)
  xyz.setZ(i,.085*Math.sin(3.1*y)+.055*xyz.getX(i)**2)
 }
 card.add(new T.Mesh(sheet,mat))
 const back=card.children[0].clone()
 back.rotation.y=Math.PI
 card.add(back)
 const light=billboard(radial(0xffac20,.82),0,0,-.3,4.92,5.43)
 card.add(light)
 return card
}
function seal(){
 const b=prop('Shark money')
 for(let i=0;i<30;i++){
  const a=i*TAU/30
  if(i%5===0)b.box(1.76*Math.sin(a),.017,1.76*Math.cos(a),.38,.06,.381,0xfe9b11,a)
 }
 const seal=b.finish()
 for(const [r,w,col] of [[2.06,.166,0xffcb22],[1.68,.04,0xfff6de]]){
  const ring=new T.Mesh(new T.RingGeometry(r-w,r,48),new T.MeshBasicMaterial({color:col,side:T.DoubleSide,toneMapped:false}))
  ring.rotation.x=-Math.PI*.5;seal.add(ring)
 }
 return seal
}
export function invitations(scene){
 const deal=note(),halo=seal()
 const signs=OFFERS.map(p=>{
  const root=new T.Group(),card=deal.clone(),ring=halo.clone()
  root.position.set(p.x,p.y,-p.s)
  root.add(card,ring);scene.add(root)
  ring.rotation.x=Math.atan(slope(p.s));ring.position.y=.054
  return {root,card,p}
 })
 return (g,time,camera)=>{
  const a=g.lead
  for(const {root,card,p} of signs){
   root.visible=!!(g.free&&available(g,p)&&!g.flight&&Math.hypot(p.s-a.s,p.x-a.x)<84)
   if(!root.visible)continue
   const pulse=1+.046*Math.sin(time*4)
   const range=camera.position.distanceTo(root.position)
   card.scale.setScalar(pulse*(1+clamp((range-9)/33)*.84))
   card.position.y=1.96+.183*Math.sin(time*3.4)
   card.rotation.set(.052,Math.atan2(camera.position.x-p.x,camera.position.z+p.s)+.243*Math.sin(1.76*time),.066*Math.cos(4*time),'YXZ')
  }
 }
}
