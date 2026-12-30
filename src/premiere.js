import * as T from 'three'
import {prop,place,texture,billboard,radial,brass,paper,steel,coal} from './art.js'
import {globe,disc,arc} from './metal.js'
import {award} from './trophy.js'

const {sin,cos,PI}=Math
const sides=[-1,1],wine=0x9b0928,gold=0xffd568,scarlet=0xff1736

// The central block is the title, flanked by credits on the left and receipts
// on the right. Repaint the same roll of stock when the projectionist calls.
function print(mat,{title,hires,score}){
 const sheet=mat.map.image,g=sheet.getContext('2d')
 const W=sheet.width,H=sheet.height
 const ox=W/2,red='#821130',cream='#fff0b8',honey='#ffd068'
 const text=(line,x,y,w,h,fg,font='900')=>{
  g.save()
  g.font=font+' 100px Barlow,Impact,"Liberation Sans",sans-serif'
  g.textAlign='center';g.textBaseline='alphabetic'
  const d=g.measureText(line),a=d.actualBoundingBoxAscent||72,b=d.actualBoundingBoxDescent||2
  g.translate(x,y)
  g.scale(Math.min(w/(d.actualBoundingBoxLeft+d.actualBoundingBoxRight||d.width),h*.021),h/(a+b))
  g.fillStyle=fg
  g.fillText(line,(d.actualBoundingBoxLeft-d.actualBoundingBoxRight)*.5||0,(a-b)*.5)
  g.restore()
 }
 g.fillStyle=red;g.fillRect(0,0,W,H)
 g.strokeStyle=honey;g.lineWidth=5;g.strokeRect(6,6,W-12,H-12)
 g.fillStyle=cream;g.fillRect(418,0,W-836,H)
 for(const x of [397,W-397]){
  g.fillStyle=honey;g.fillRect(x-3,6,6,H-12)
  g.fillStyle=red
  for(const yy of [16,H-16])g.fillRect(ox+(x-ox)*.916-5,yy-3,10,6)
 }
 for(const s of sides){
  const x=ox+s*(ox-201)
  text(s<0?'STARRING':'BOX OFFICE',x,41,252,31,honey)
  const n=s<0?'YOU'+(hires>0?' + '+hires:''):'$'+score.toLocaleString('en-US')
  text(n,x,100,352,60,cream)
 }
 const shade=g.createLinearGradient(0,0,0,H)
 for(const [at,color] of [[0,'#dc85356b'],[.44,'#ffffff00'],[1,'#da641f30']])shade.addColorStop(at,color)
 g.fillStyle=shade;g.fillRect(418,0,W-836,H)
 text(title,ox+4,83,W-911,108,'#e5af57','italic 900')
 text(title,ox,78,W-911,108,red,'italic 900')
 mat.name='The Palace • '+title
 mat.map.needsUpdate=true
}

function runner(group,{steps,at,dir,deck,far}){
 const c=prop('Red carpet')
 // Each flight has its own pitch. Drape the velvet over every tread and
 // riser so the brass railings and the upper step meet it at either edge.
 for(const {x,h,z,step,d} of steps){
  const f=z+d*.5
  c.box(x,h+.023,z,1.96,.034,d+.036,scarlet)
  c.box(x,h-.5*step+.012,f+.046,1.96,step+.042,.041,wine)
  for(const side of sides){
   const u=x+side*.863
   c.box(u,h+.047,z,.066,.015,d+.043,gold)
   c.box(u,h-.5*step+.018,f+.072,.066,step+.052,.014,brass)
  }
 }
 c.box(0,deck+.022,far-.255,5.88,.046,.64,scarlet)
 // The sidewalk drops from one side of the entrance to the other.
 const strip=(x,y,w,z,d,col)=>c.box(x,at(x)+y,z,w/cos(dir),.023,d,col,0,dir)
 strip(0,.026,5.87,1.468,3.073,scarlet)
 for(const s of sides){
  for(const x of [2.695,2.797])strip(x*s,.045,.059,1.49,2.981,gold)
  const u=s*2.636,y=at(u)
  for(const v of [.437,2.25]){
   c.cap(u,y+.041,v,.228,.167,steel,10,.143)
   c.cap(u,y+.19,v,.076,.866,brass)
   globe(c,u,y+1.092,v,.152,.153,.152,gold,9,5)
  }
  arc(c,t=>[u,y+1.008-1.153*t*(1-t),.437+t*1.813],8,.071,wine)
 }
 for(let i=-1;i<=1;i++){
  const star=(j,d)=>{
   const a=j*PI/5,r=(j%2?.412:1)*d,x=i*1.697+r*sin(a)
   return [x,at(x)+.064,1.47-r*cos(a)]
  }
  for(let j=0;j<10;j++)c.face([star(0,0),star(j+1,i?.58:.916),star(j,i?.58:.916)],gold)
 }
 group.add(c.finish())
}

// Two tabloid photographers turn their old-fashioned flash cameras toward
// the chair. The pops are offset in time, warm and local to each reflector.
function photographer(group,at,f){
 const c=prop(f<0?'Scoop':'Shutter')
 const coat=f<0?0x1d5268:0x493249,fur=f<0?0xf27c26:0x637892
 const lens=0x245775
 for(const s of sides){
  globe(c,s*.217,.15,.077,.228,.169,.337,coal,9,5)
  c.cap(s*.214,.134,.023,.165,.586,steel)
 }
 globe(c,0,.861,0,.496,.608,.366,coat)
 globe(c,0,1.009,.231,.322,.405,.159,paper,9,5)
 for(const s of sides)globe(c,s*.104,1.015,.405,.12,.099,.063,scarlet,8,4)
 globe(c,0,1.689,0,.613,.553,.512,fur,14)
 for(const s of sides){
  c.cap(s*.401,1.93,-.016,.26,.532,fur,6,.037)
  c.face([[s*.392-.133,2.036,.189],[s*.392+.133,2.036,.189],[s*.392,2.356,.089]],0xffb7a5)
  globe(c,s*.214,1.837,.442,.078,.115,.06,coal,9,5)
  globe(c,s*.214-.016,1.888,.488,.032,.037,.027,paper,7,4)
  globe(c,s*.108,1.595,.441,.16,.126,.112,paper,9,5)
  c.rod([s*.351,1.026,.03],[s*.431,1.364,.647],.149,coat,8)
  globe(c,s*.44,1.378,.695,.178,.168,.182,fur,9,5)
 }
 globe(c,0,1.679,.532,.076,.048,.041,coal,7,4)
 c.box(0,1.386,.691,.922,.514,.345,coal)
 for(const y of [1.153,1.645])c.box(0,y,.697,.937,.056,.346,brass)
 for(const [r,z,color] of [[.245,.912,steel],[.21,1.063,brass],[.18,1.122,coal],[.139,1.157,lens]]){
  disc(c,0,1.397,z,r,.118,color,14)
 }
 disc(c,-.052,1.466,1.225,.039,.036,paper,8)
 const u=f*.682
 c.rod([f*.369,1.393,.681],[u,1.926,.625],.055,steel,6)
 disc(c,u,1.96,.646,.271,.112,brass,12)
 disc(c,u,1.96,.716,.218,.048,paper,12)
 globe(c,u,1.96,.783,.107,.107,.091,gold,9,5)
 const x=f*3.418
 const model=place(group,c.finish(),x,at(x)-.019,.977,-f*.491)
 const flash=billboard(radial(0xffefbf),u,1.96,.913,2.984)
 model.add(flash)
 return t=>{
  const beat=(t+(f>0?1.661:.583))%4.17
  const pop=beat<.42?sin(PI*beat/.42)**2:0
  flash.material.opacity=pop
  flash.visible=pop>.002
  model.rotation.y=-f*.491+.067*sin(1.452*t+f)
 }
}

export function premiere(root,panel,entrance){
 const fallback=panel.material,party=new T.Group()
 party.name='Premiere'
 let roll,press=[],key,laurel
 function setShow(info){
  if(!info){
   if(laurel)laurel.root.visible=false
   panel.material=fallback
   party.visible=false
   return
  }
  if(!roll){
   roll=new T.MeshBasicMaterial({map:texture(2048,156,()=>{})})
   runner(party,entrance)
   press=sides.map(f=>photographer(party,entrance.at,f))
   root.add(party)
  }
  const won=info.outcome==='landed'
  if(won&&!laurel)laurel=award(party,entrance)
  if(laurel)laurel.root.visible=won
  const label=[info.title,info.hires,info.score].join('|')
  if(label!==key){print(roll,info);key=label}
  panel.material=roll
  party.visible=true
 }
 return {setShow,play(t){
  if(!party.visible)return
  for(const flash of press)flash(t)
  if(laurel?.root.visible)laurel.play(t)
 }}
}
