import * as T from 'three'
import {generator,ground,DECK,deckY,SEA,ferryX} from './course.js'
import {prop,faceSign,quad,texture,blob,steel,red,coal,paper,brass,place,TAU} from './art.js'

function plant(b,x,z,h,rnd){
 b.cap(x,0,z,.19*h,h*.42,0xba4d2f,14,.25*h)
 b.cap(x,h*.38,z,.268*h,.06*h,0xf08657,14)
 b.cap(x,h*.44,z,.22*h,.015,0x443423,10)
 for(let i=0;i<20;i++){
  const a=i/20*TAU
  const p=[x,.44*h,z],c=Math.cos(a),s=Math.sin(a)
  const dist=(.15+rnd()*.29)*h
  const q=[x+c*dist,h*(.78+rnd()*.65),z+s*dist]
  const mid=[x+.45*c*dist,q[1]*.83,z+.45*s*dist]
  const u=[mid[0]-s*.09*h,mid[1]-.02,mid[2]+c*.09*h]
  const v=[mid[0]+s*.09*h,mid[1]-.04,mid[2]-c*.09*h]
  const col=i%3?0x43792d:0x97be35
  for(const f of [[p,u,mid],[mid,u,q],[v,p,mid],[v,mid,q]]){
   b.face(f,col);b.face(f.reverse(),0x608530)
  }
 }
}
function desk(b,x,z,side,rnd){
 b.box(x,.83,z,2.4,.11,1.08,0xb77a44)
 b.box(x,.888,z,2.4,.018,1.08,0xf1ba85)
 for(const i of [-1,1]){
  b.box(x+i*.96,.41,z,.13,.8,.69,steel)
  b.box(x+i*.96,.06,z,.23,.09,.96,coal)
 }
 b.box(x-.28,.93,z,.36,.076,.25,steel)
 b.box(x-.28,1.2,z,.085,.48,.12,coal)
 b.box(x-.28,1.42,z-.13,1.03,.65,.081,coal)
 b.box(x-.28,1.425,z-.075,.97,.566,.035,0x214055)
 for(let i=0;i<11;i++){
  const w=rnd()*.47+.08
  b.box(x-.645+w*.5,1.655-i*.042,z-.055,w,.017,.007,[0x45dec1,0x67a2e8,0xffad5e][i%3])
 }
 b.box(x-.31,.916,z+.23,.62,.045,.18,0xd3ddd8)
 b.cap(x+.81,.89,z+.3,.085,.195,paper)
 b.cap(x+.81,1.043,z+.3,.092,.032,coal)
 for(let j=0;j<4;j++)b.box(x+.46,.9+.017*j,z-.09,.4,.019,.34,j%2?paper:0x1e344c,rnd()*.3)
}
export function office(scene){
 const base=new T.Group(),b=prop('Runway Capital'),rnd=generator(721)
 base.position.y=3.25
 b.box(0,-.17,1,16.3,.32,17.92,0x86593c)
 for(let i=0;i<55;i++){
  const y=-.027
  b.box(0,y,-7.83+.32*i,16,.049,.317,[0xae7957,0xb8805d,0xc99065,0xa36b4c][Math.floor(rnd()*4)])
 }
 for(const i of [-1,1]){
  const x=i*7.9
  b.box(x,2,1,.3,5.75,18.3,0x2a5453)
  for(let n=0;n<40;n++)b.box(x-i*.2,2,-7+n*.41,.18,5.2,.122,0xb5774a)
  for(let n=0;n<3;n++){
   const z=-5.58+n*3.86
   desk(b,3.54*i,z,i,rnd)
   desk(b,6.17*i,z,i,rnd)
   plant(b,2.68*i,z+1.24,1+rnd()*.29,rnd)
   b.box(i*4.25,4.18,z,4.58,.16,.29,steel)
   b.box(i*4.25,4.075,z,4.48,.065,.22,0xfff8d7)
   for(const j of [-1,1])b.rod([i*4.25+j*1.6,4.25,z],[i*4.25+j*1.6,5.2,z],.016,coal)
  }
  for(const k of [3.15,5.5,7.77])b.box(k*i,2.44,-7.89,.089,5.3,.12,coal)
  for(let n=0;n<6;n++)b.box(i*(1.3+rnd()*.59),.014,-n*1.23,.26,.012,.34,n%2?0xffbe47:paper,(rnd()-.5)*.8)
  b.box(i*1.09,.009,-2.61,.086,.009,10,.5>rnd()?0xe59a48:0xffe6a8)
 }
 b.box(0,5.28,1,16.4,.25,18.1,0x352a29)
 for(let i=0;i<11;i++)b.box(0,4.94,-7+i*1.5,16,.29,.26,0x76452f)
 b.box(0,4.38,-7.93,16,.095,.15,coal)
 b.box(0,.15,-7.95,16,.28,.14,steel)
 b.box(0,1.9,9.7,16,6,.22,0xa83920)
 for(let i=0;i<17;i++)b.box((i-8)*.986,1.87,9.51,.049,5.22,.24,0x882c1f)
 base.add(b.finish())
 const neon=faceSign('RUNWAY','#a83920','#fff3d4',6.73,1.61)
 place(base,neon,0,2.22,9.3,Math.PI)
 const rug=texture(768,768,(c,w,h)=>{
  c.fillStyle='#153943';c.fillRect(0,0,w,h)
  c.strokeStyle='#c48346';c.lineWidth=7;c.strokeRect(15,15,w-30,h-30)
  c.lineWidth=1.5
  for(let i=0;i<w;i+=16){
   c.beginPath();c.moveTo(i,0);c.lineTo(i,h);c.strokeStyle='rgba(12,21,30,.32)';c.stroke()
  }
  c.save();c.translate(w/2,h/2)
  for(const r of [241,263,280]){
   c.beginPath();c.arc(0,0,r,0,TAU);c.strokeStyle='#ccad68';c.lineWidth=r===263?10:4;c.stroke()
  }
  for(let i=0;i<12;i++){
   c.rotate(Math.PI/6)
   c.strokeRect(-5,184,10,37)
  }
  c.fillStyle='#d3bb90';c.textAlign='center';c.font='italic 900 199px Barlow';c.fillText('R',0,70)
  c.restore()
 })
 const floor=quad(4.5,4.5,new T.MeshStandardMaterial({map:rug,roughness:.98}),0,.015,0)
 floor.rotation.x=-Math.PI/2;floor.receiveShadow=true
 base.add(floor)
 scene.add(base)
 return base
}
export function ferry(scene){
 const root=new T.Group(),b=prop('The Acqui-Hire'),f=DECK.length/2,w=DECK.width/2
 b.box(0,-1.62,0,w*2,3,f*2,0x173f55)
 b.box(0,-1.53,0,w*2+.16,.5,f*2+.18,red)
 b.box(0,-.26,0,w*2+.27,.31,f*2+.16,paper)
 for(let j=0;j<46;j++){
  b.box(0,-.067,j*.675-f+.33,w*2,.128,.668,j%2?0x895335:0xa76b43)
 }
 for(const d of [-1,1]){
  const x=d*(w-.24)
  for(let j=0;j<12;j++){
   b.cap(x,0,j*2.7-f+.55,.071,1.16,paper)
   if(!(j%2))b.cap(x,0,j*2.7-f+.55,.13,1.33,red)
  }
  for(const h of [.48,1.04])b.box(x,h,0,.06,.053,f*2,paper)
  b.box(x-d*.48,.02,0,.19,.037,f*2,0xffb52b)
  b.box(x,1.52,-12,.34,3.1,.37,paper)
  for(let j=0;j<5;j++)b.box(x-d*.2,1.4+j*.44,-11.9,.45,.17,.22,red)
 }
 b.box(0,1.35,-14,13.2,2.7,3.04,paper)
 b.box(0,3.4,-14,10.4,1.5,3.2,0x12435a)
 b.box(0,4.33,-14,11.38,.46,3.59,paper)
 b.box(0,4.69,-14,9.75,.46,3.3,red)
 for(let j=-5;j<=5;j++)b.box(j,3.51,-12.33,.092,1.5,.18,paper)
 b.cap(0,4.2,-14,.091,4.84,steel)
 b.box(0,7.4,-14,2.09,.12,.19,paper)
 for(const x of [-4.25,4.25]){
  b.cap(x,4.72,-14,.65,1.8,red)
  b.cap(x,6.44,-14,.74,.34,steel)
 }
 root.add(b.finish())
 const pin=faceSign('ACQUI-HIRE','#122b37','#ffe379',10,1.83,{line:true})
 place(root,pin,0,1.6,-12.413)
 const dot=texture(512,512,(c,w,h)=>{
  c.translate(w*.5,h*.5)
  for(let i=0;i<3;i++){
   c.beginPath();c.arc(0,0,243-i*51,0,TAU)
   c.strokeStyle=i===1?'#e26f32':'#fff8dc';c.lineWidth=i===1?73:9;c.stroke()
  }
  c.font='italic 900 186px Barlow';c.textAlign='center';c.fillStyle='#fff7dd';c.fillText('IPO',0,60)
 })
 const seal=quad(9,9,new T.MeshBasicMaterial({map:dot,transparent:true,opacity:.93}),0,.041,1)
 seal.rotation.x=-Math.PI/2
 root.add(seal)
 const guide=prop('Landing guides')
 for(const d of [-1,1])guide.box(d*5.72,.026,9,.28,.028,9.4,0xffffff,d*.055)
 const lamps=guide.finish()
 for(const m of lamps.children){
  m.material=new T.MeshBasicMaterial({vertexColors:true,color:0xcaffef,toneMapped:false,fog:false})
  m.castShadow=false;m.receiveShadow=false;m.name='Landing guide lamps'
 }
 root.add(lamps)
 const banner=faceSign('SHIP IT','#ff521e','#fffcee',5,1.24,{line:true})
 place(root,banner,0,5.94,-13.56)
 scene.add(root)
 return t=>{
  root.position.set(ferryX(t),deckY(),-DECK.front-f)
 }
}
