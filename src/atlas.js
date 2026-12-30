import {pip,point,path,polys} from './pen.js'
import cards from './postcards.webp'
import {generator,clamp} from './course.js'
import {STOPS,has,route} from './tour.js'
import {ROUNDS,stamped} from './airmail.js'

const ink='#102f3a',paper='#fff1cc',sun='#ffb244',orange='#d64422'
const pictures=new Image()
pictures.src=cards
// The three avenues retain a linear scale. The broad bay and distant suburbs
// fold into the margins so a pilot heading home can always see their arrow.
const cardY=(i,s)=>y(s)+(i===0?7:i===2?-6:0)
const x=u=>440+Math.sign(u)*(Math.min(Math.abs(u),43)*4.41+Math.max(0,Math.abs(u)-43)*.55)
const y=s=>s<=1040?607-clamp(s,-47,1040)*.449:140.04-(s-1040)*.187
function bay(p,rng){
 const sea=p.createLinearGradient(0,0,0,197)
 sea.addColorStop(0,'#1c7586');sea.addColorStop(1,'#73cdc1')
 p.fillStyle=sea;p.fillRect(0,0,880,192)
 for(let i=0;i<136;i++){
  const u=rng()*880,v=6+rng()*133
  path(p,[[u,v],[u+5+rng()*36,v]],1+rng()*2.2,i%5?'#b8edf34c':'#f5f2cead')
 }
 for(const [u,v] of [[214,107],[674,93],[527,108]]){
  polys(p,[[u,v],[u+24,v-1],[u+19,v+5],[u+6,v+5]],ink)
  polys(p,[[u+12,v-3],[u+12,v-25],[u,v-3]],paper)
  polys(p,[[u+14,v-3],[u+14,v-18],[u+22,v-3]],sun)
 }
 for(const f of [-1,1]){
  const pts=Array.from({length:10},(_,i)=>[440+f*(242+i*26),27+rng()*14+Math.abs(i-6)*8])
  polys(p,[...pts,[440+f*510,87],[440+f*286,83]],'#648d64')
  polys(p,[...pts,[440+f*510,92],[440+f*377,73]],'#91a562')
 }
 // A suspension bridge with two piers, sweep cables and shadow.
 path(p,[[114,72],[751,72]],9,'#0e536a88')
 const curve=t=>t>=0&&t<=1?30+27*4*t*(1-t):30+30*Math.min(1,Math.abs(t-Math.round(t))/.41)
 const span=[]
 for(let i=-11;i<=39;i++){
  const t=i/28,a=277+t*326,b=curve(t)
  span.push([a,b])
  if(i%2===0)path(p,[[a,b],[a,63]],1.8,'#bf422a')
 }
 path(p,span,4,'#ffb643')
 path(p,span,2.4,orange)
 path(p,[[132,63],[747,63]],6,orange)
 for(const u of [277,603]){
  p.fillStyle=orange;p.fillRect(u-7,17,14,54)
  p.fillStyle='#ffa247';p.fillRect(u-6,17,4,54)
  p.fillStyle=ink;p.fillRect(u-10,69,20,6)
 }
 p.fillStyle=paper;p.textAlign='left';p.font='italic 900 48px Barlow'
 p.fillText('THE BAY',18,49)
}

function town(p,rng){
 p.fillStyle='#d5bc87';p.fillRect(0,146,880,519)
 for(const f of [-1,1])for(let i=0;i<6;i++){
  const u=440+f*(23+i*39)
  p.fillStyle='#704f43';p.fillRect(u-11,123,22,32)
  p.fillStyle='#c6915f';p.fillRect(u-11,121,19,32)
  p.fillStyle=paper;p.fillRect(u-11,121,19,4)
 }
 p.fillStyle='#a5af6a';p.fillRect(0,149,880,488)
 for(let n=0;n<32;n++){
  const d=76+Math.sin(.73*n)*35
  p.fillStyle=n%2?'#92ac71':'#b3b769';p.fillRect(0,149+n*16,880,d)
 }
 const blocks=['#c57649','#ffc085','#964d38','#ed925e','#7c9a85','#e8b467','#b97659','#d9997a']
 for(let i=0;i<196;i++){
  const z=150+rng()*465,u=rng()*880
  if(u>230&&u<650)continue
  const r=rng()*5+4
  point(p,u-2,z+2,r,'#6a8a54')
  point(p,u,z-1,r*.83,rng()>.57?'#567e54':'#789448')
 }
 for(const f of [-1,1]){
  const u=f>0?440:255
  for(let i=0;i<17;i++){
   const h=y(64*i)
   for(let j=0;j<7;j++){
    const a=u+9+j*24,b=h-20+rng()*2.1
    const l=20.1+rng()*2.3,d=11+rng()*4
    p.fillStyle='#86573c'
    p.fillRect(a,b,l,d)
    p.fillStyle=blocks[Math.floor(rng()*blocks.length)]
    p.fillRect(a,b-2,l-1,d-1)
    p.fillStyle='#ffe0a6';p.fillRect(a,b-2,l,2)
    if(rng()<.57){p.fillStyle='#147c7d';p.fillRect(a+2,b+1,4,3)}
   }
  }
 }
 for(const [w,c] of [[17,'#724d3b'],[14,paper],[7,'#c7ab80']]){
  for(let s=64;s<=1024;s+=64)path(p,[[x(-42),y(s)],[x(42),y(s)]],w*.68,c)
  for(const u of [-42,0,42])path(p,[[x(u),y(u?64:9)],[x(u),y(u?1024:1050)]],w,c)
 }
 p.fillStyle=ink;p.textAlign='left';p.font='italic 900 24px Barlow'
 p.fillText('HEAD OFFICE',486,621)
}
function card(p,i,active,g){
 const t=STOPS[i],f=Math.sign(t.x),a=x(t.x),b=y(t.s),u=440+f*324,post=cardY(i,t.s)
 path(p,[[a,b],[u,post]],6,ink)
 p.save();p.translate(u,post);p.rotate([-.069,.062,-.026,-.058,.047,.085][i])
 if(active)p.scale(1.09,1.09)
 p.fillStyle='#12363989';p.fillRect(-90,-46,195,103)
 p.fillStyle=active?ink:paper;p.fillRect(-97,-53,194,105)
 p.fillStyle=t.hue;p.fillRect(-91,-47,182,68)
 if(pictures.naturalWidth){
  p.drawImage(pictures,(i%3)*512+10,Math.floor(i/3)*512+129,492,199,-91,-47,182,68)
 }
 p.font='italic 900 26px Barlow';p.fillStyle=active?t.hue:ink;p.textAlign='center'
 p.fillText(t.name.toUpperCase(),0,45,177)
 const tape=active?t.hue:'#ffecb4ba'
 p.rotate(f*.156);p.fillStyle=tape;p.fillRect(-36,-59,68,16)
 p.restore()
 point(p,a,b,active?32:25,ink)
 point(p,a,b,active?26:20,t.hue)
 p.fillStyle=ink;p.textAlign='center';p.font='bold 25px Arial'
 p.fillText(has(g,i)?'✓':String(i+1),a,b+9)
}

export function markerAt(x0,y0){
 return STOPS.findIndex((t,i)=>{
  const dx=(x0-x(t.x))*Math.sign(t.x),dy=y0-y(t.s)
  return Math.hypot(dx,dy)<42||(dx>=27&&dx<=246&&Math.abs(y0-cardY(i,t.s))<56)
 })
}
export function mapView(canvas,g,id){
 const p=canvas.getContext('2d')
 const a=g.lead,rng=generator(490),spot=STOPS[id]
 p.save()
 p.lineJoin=p.lineCap='round'
 bay(p,rng);town(p,rng)
 if(g.flight)for(const r of ROUNDS){
  point(p,x(r.x),y(r.s),11.2,ink)
  point(p,x(r.x),y(r.s),8,stamped(g,r.id)?'#40fdda':sun)
  point(p,x(r.x),y(r.s),3.7,ink)
 }
 p.fillStyle='#c2a56522'
 for(let i=0;i<9400;i++)p.fillRect(rng()*881,rng()*634,1+rng()*1.8,1.9)
 p.save()
 if(g.flight)p.setLineDash([12,11])
 const points=[a,...(g.flight?[spot]:route(a,spot).waypoints)].map(t=>[x(t.x),y(t.s)])
 path(p,points,13,ink);path(p,points,8,spot.hue)
 p.restore()
 for(let i=0;i<STOPS.length;i++)card(p,i,i===id,g)
 const u=x(a.x),v=clamp(y(a.s),22,606)
 point(p,u,v,26,ink)
 pip(p,u,v,-a.yaw,17.5)
 p.strokeStyle=paper;p.lineWidth=7;p.strokeRect(2,2,876,630)
 p.restore()
 if(!pictures.complete)pictures.onload=()=>mapView(canvas,g,id)
}
