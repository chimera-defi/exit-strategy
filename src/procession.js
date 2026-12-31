import * as T from 'three'
import {LANTERNS} from './demoday.js'
import {texture,TAU} from './art.js'
import {generator,ground} from './course.js'

const unlit=map=>new T.MeshBasicMaterial({map,toneMapped:false})
const loop=(p,r,width,c)=>{
 p.beginPath();p.arc(0,0,r,0,TAU);p.strokeStyle=c;p.lineWidth=width;p.stroke()
}
const ring=(p,r0,r1,c)=>{
 p.beginPath();p.arc(0,0,r1,0,TAU);p.arc(0,0,r0,0,TAU,true);p.fillStyle=c;p.fill()
}
function sunbursts(p,R,body,edge,glint){
 for(let i=0;i<32;i++){
  const a=i*TAU/32,long=i%4===0
  const r0=R*.407,r1=R*(long?.758:.686),w=R*(long?.044:.025)
  p.save();p.rotate(a)
  p.beginPath();p.moveTo(r0,-w);p.lineTo(r1,0);p.lineTo(r0,w);p.closePath()
  p.fillStyle=long?body[0]:body[1];p.fill()
  p.strokeStyle=edge;p.lineWidth=R*.0016;p.stroke()
  p.beginPath();p.moveTo(r0,-w*.5);p.lineTo(r1*.98,-R*.0018);p.lineTo(r0,-w*.08);p.closePath()
  p.fillStyle=glint;p.fill()
  p.restore()
  p.beginPath();p.arc(Math.cos(a+TAU/64)*R*.762,Math.sin(a+TAU/64)*R*.762,R*.0055,0,TAU)
  p.fillStyle=body[0];p.fill()
 }
}
function struckDollar(p,R,fill,shadow){
 const size=Math.round(R*.78)
 p.font=`italic 900 ${size}px Barlow, Impact, sans-serif`
 p.textAlign='center';p.textBaseline='middle'
 if(shadow){p.fillStyle=shadow;p.fillText('$',-R*.008,size*.04-R*.006)}
 p.fillStyle=fill;p.fillText('$',0,size*.04)
}
// Albedo and roughness/metalness share the same concentric layout: hammered
// brass body, a deep oxblood enamel well, and a polished boss struck with $.
function gongPaint(p,S,orm){
 const R=S*.49
 p.save();p.translate(S/2,S/2)
 const base=p.createRadialGradient(-R*.24,-R*.28,R*.06,0,0,R)
 if(orm){
  base.addColorStop(0,'rgb(0,76,238)');base.addColorStop(.55,'rgb(0,96,235)');base.addColorStop(1,'rgb(0,118,224)')
 }else{
  base.addColorStop(0,'#f6c66a');base.addColorStop(.32,'#e4a23f');base.addColorStop(.68,'#c57a26');base.addColorStop(1,'#8b4b17')
 }
 p.fillStyle=base;p.beginPath();p.arc(0,0,R,0,TAU);p.fill()
 const rnd=generator(1163)
 for(let i=0;i<150;i++){
  const rr=(.02+.98*i/149)*R
  loop(p,rr,R*.0016,i%2?(orm?'rgba(0,58,255,.16)':'rgba(255,238,176,.17)'):(orm?'rgba(0,140,210,.13)':'rgba(92,42,12,.15)'))
 }
 for(let i=0;i<720;i++){
  const a=rnd()*TAU,rr=Math.sqrt(rnd())*R*.995,d=(.006+.013*rnd())*R
  const x=Math.cos(a)*rr,y=Math.sin(a)*rr
  const g=p.createRadialGradient(x-d*.35,y-d*.35,0,x,y,d)
  if(orm){
   const rough=Math.round(58+46*rnd())
   g.addColorStop(0,`rgba(0,${rough},225,.28)`);g.addColorStop(1,'rgba(0,95,230,0)')
  }else{
   g.addColorStop(0,i%2?'rgba(255,232,164,.17)':'rgba(84,36,10,.20)')
   g.addColorStop(1,'rgba(0,0,0,0)')
  }
  p.fillStyle=g;p.beginPath();p.arc(x,y,d,0,TAU);p.fill()
 }
 // Deep near-black oxblood enamel well.
 const well=p.createRadialGradient(-R*.12,-R*.14,R*.08,0,0,R*.8)
 if(orm){
  well.addColorStop(0,'rgb(0,52,12)');well.addColorStop(.7,'rgb(0,64,16)');well.addColorStop(1,'rgb(0,78,20)')
 }else{
  well.addColorStop(0,'#771121');well.addColorStop(.55,'#490519');well.addColorStop(.86,'#330312');well.addColorStop(1,'#26000d')
 }
 p.fillStyle=well;p.beginPath();p.arc(0,0,R*.798,0,TAU);p.fill()
 for(let i=0;i<46;i++){
  loop(p,(.39+.4*i/45)*R,R*.0014,i%2?(orm?'rgba(0,88,28,.35)':'rgba(182,46,43,.19)'):(orm?'rgba(0,42,6,.35)':'rgba(0,0,0,.28)'))
 }
 if(orm)sunbursts(p,R,['rgb(0,36,255)','rgb(0,44,255)'],'rgb(0,95,150)','rgb(0,30,255)')
 else sunbursts(p,R,['#f6c95f','#dba13c'],'#4c1e08','rgba(255,247,201,.66)')
 // Raised gold border with a beaded deco edge.
 ring(p,R*.790,R*.846,orm?'rgb(0,44,255)':'#c2852c')
 loop(p,R*.802,R*.0055,orm?'rgb(0,30,255)':'#ffe8a0')
 loop(p,R*.843,R*.0045,orm?'rgb(0,88,140)':'#6b340d')
 for(let i=0;i<48;i++){
  const a=i*TAU/48,x=Math.cos(a)*R*.82,y=Math.sin(a)*R*.82
  const g=p.createRadialGradient(x-R*.002,y-R*.002,0,x,y,R*.012)
  if(orm){g.addColorStop(0,'rgb(0,32,255)');g.addColorStop(1,'rgb(0,90,180)')}
  else{g.addColorStop(0,'#fff2b4');g.addColorStop(.55,'#e2a744');g.addColorStop(1,'#7e4614')}
  p.fillStyle=g;p.beginPath();p.arc(x,y,R*.0095,0,TAU);p.fill()
 }
 // Rolled gold lip.
 if(orm){
  ring(p,R*.926,R, 'rgb(0,30,255)')
  loop(p,R*.935,R*.005, 'rgb(0,70,120)')
  loop(p,R*.975,R*.004, 'rgb(0,24,255)')
 }else{
  const sheen=p.createConicGradient(-.68,0,0)
  const stops=['#7d3e10','#ffe9a0','#b86c1d','#fff7cb','#9b5216','#ffdf88','#6f360d','#ffeab0','#a65c19','#fff4c4','#7d3e10']
  stops.forEach((c,i)=>sheen.addColorStop(i/(stops.length-1),c))
  p.save();p.beginPath();p.arc(0,0,R,0,TAU);p.arc(0,0,R*.926,0,TAU,true);p.clip()
  p.fillStyle=sheen;p.fillRect(-R,-R,R*2,R*2);p.restore()
  loop(p,R*.93,R*.006,'#5a290b')
  loop(p,R*.947,R*.004,'#fff2b3')
  loop(p,R*.988,R*.0035,'#8d4b15')
  for(let i=0;i<72;i++){
   const a=i*TAU/72
   p.save();p.rotate(a)
   p.strokeStyle='rgba(82,36,9,.42)';p.lineWidth=R*.0017
   p.beginPath();p.moveTo(R*.955,0);p.lineTo(R*.986,0);p.stroke()
   p.strokeStyle='rgba(255,242,184,.35)';p.lineWidth=R*.0011
   p.beginPath();p.moveTo(R*.956,R*.003);p.lineTo(R*.985,R*.003);p.stroke()
   p.restore()
  }
 }
 // Raised central boss, polished and softly hammered, shallower than the lip.
 const boss=p.createRadialGradient(-R*.11,-R*.14,R*.015,0,0,R*.37)
 if(orm){
  boss.addColorStop(0,'rgb(0,32,255)');boss.addColorStop(.75,'rgb(0,50,255)');boss.addColorStop(1,'rgb(0,78,190)')
 }else{
  boss.addColorStop(0,'#fff8d0');boss.addColorStop(.3,'#ffdd76');boss.addColorStop(.68,'#efa633');boss.addColorStop(.93,'#b76b1d');boss.addColorStop(1,'#844414')
 }
 p.fillStyle=boss;p.beginPath();p.arc(0,0,R*.366,0,TAU);p.fill()
 p.save();p.beginPath();p.arc(0,0,R*.36,0,TAU);p.clip()
 for(let i=0;i<30;i++)loop(p,(.04+.32*i/29)*R,R*.0015,orm?'rgba(0,70,220,.25)':'rgba(255,244,196,.15)')
 for(let i=0;i<140;i++){
  const a=rnd()*TAU,rr=Math.sqrt(rnd())*R*.35,d=(.004+.009*rnd())*R
  const x=Math.cos(a)*rr,y=Math.sin(a)*rr
  const g=p.createRadialGradient(x-d*.35,y-d*.35,0,x,y,d)
  if(orm){g.addColorStop(0,`rgba(0,${Math.round(40+35*rnd())},250,.3)`);g.addColorStop(1,'rgba(0,45,255,0)')}
  else{g.addColorStop(0,i%2?'rgba(255,245,196,.16)':'rgba(120,60,14,.15)');g.addColorStop(1,'rgba(0,0,0,0)')}
  p.fillStyle=g;p.beginPath();p.arc(x,y,d,0,TAU);p.fill()
 }
 p.restore()
 loop(p,R*.354,R*.008,orm?'rgb(0,92,130)':'#6d360d')
 loop(p,R*.343,R*.0035,orm?'rgb(0,28,255)':'#fff1b0')
 struckDollar(p,R,orm?'rgb(0,86,18)':'#26060c',orm?null:'rgba(255,247,202,.72)')
 p.restore()
}
function gongRelief(p,S){
 const R=S*.49
 p.save();p.translate(S/2,S/2)
 p.fillStyle='#808080';p.fillRect(-S/2,-S/2,S,S)
 const rnd=generator(1163)
 // Hammer facets are shallow cups; the rolled lip and centre are smoother.
 for(let i=0;i<620;i++){
  const a=rnd()*TAU,rr=Math.sqrt(rnd())*R*.995,d=(.007+.014*rnd())*R
  const x=Math.cos(a)*rr,y=Math.sin(a)*rr
  const g=p.createRadialGradient(x,y,0,x,y,d)
  const v=i%2?190:62
  g.addColorStop(0,`rgba(${v},${v},${v},.36)`);g.addColorStop(1,'rgba(128,128,128,0)')
  p.fillStyle=g;p.beginPath();p.arc(x,y,d,0,TAU);p.fill()
 }
 for(let i=0;i<120;i++)loop(p,(.03+.97*i/119)*R,R*.0015,i%2?'rgba(228,228,228,.18)':'rgba(40,40,40,.18)')
 // Engraved enamel well and sunbursts.
 p.fillStyle='#4a4a4a';p.beginPath();p.arc(0,0,R*.798,0,TAU);p.fill()
 for(let i=0;i<40;i++)loop(p,(.4+.39*i/39)*R,R*.0015,i%2?'rgba(180,180,180,.25)':'rgba(25,25,25,.28)')
 for(let i=0;i<32;i++){
  const a=i*TAU/32,long=i%4===0
  const r0=R*.407,r1=R*(long?.758:.686),w=R*(long?.044:.025)
  p.save();p.rotate(a)
  p.beginPath();p.moveTo(r0,-w);p.lineTo(r1,0);p.lineTo(r0,w);p.closePath()
  p.fillStyle='#282828';p.fill()
  p.strokeStyle='#d8d8d8';p.lineWidth=R*.0015;p.stroke()
  p.restore()
 }
 // Gold border, beads and rolled lip engraving.
 p.strokeStyle='#c8c8c8';p.lineWidth=R*.055;p.beginPath();p.arc(0,0,R*.818,0,TAU);p.stroke()
 for(let i=0;i<48;i++){
  const a=i*TAU/48,x=Math.cos(a)*R*.82,y=Math.sin(a)*R*.82
  const g=p.createRadialGradient(x,y,0,x,y,R*.011)
  g.addColorStop(0,'#f0f0f0');g.addColorStop(1,'rgba(128,128,128,0)')
  p.fillStyle=g;p.beginPath();p.arc(x,y,R*.0095,0,TAU);p.fill()
 }
 p.strokeStyle='#424242';p.lineWidth=R*.006;p.beginPath();p.arc(0,0,R*.93,0,TAU);p.stroke()
 for(let i=0;i<72;i++){
  const a=i*TAU/72
  p.save();p.rotate(a)
  p.strokeStyle='rgba(48,48,48,.55)';p.lineWidth=R*.002
  p.beginPath();p.moveTo(R*.952,0);p.lineTo(R*.987,0);p.stroke()
  p.restore()
 }
 // Boss: raised rim and struck dollar relief.
 p.strokeStyle='#d6d6d6';p.lineWidth=R*.014;p.beginPath();p.arc(0,0,R*.352,0,TAU);p.stroke()
 p.strokeStyle='#555';p.lineWidth=R*.006;p.beginPath();p.arc(0,0,R*.362,0,TAU);p.stroke()
 const size=Math.round(R*.78)
 p.font=`italic 900 ${size}px Barlow, Impact, sans-serif`
 p.textAlign='center';p.textBaseline='middle'
 p.fillStyle='#4a4a4a';p.fillText('$',R*.006,size*.04+R*.005)
 p.fillStyle='#f4f4f4';p.fillText('$',0,size*.04)
 p.restore()
}
let gongKit
function buildGong(){
 const albedo=texture(1024,1024,p=>gongPaint(p,1024,false))
 const orm=texture(512,512,p=>gongPaint(p,512,true));orm.colorSpace=T.NoColorSpace
 const relief=texture(512,512,gongRelief);relief.colorSpace=T.NoColorSpace
 const mat=new T.MeshStandardMaterial({
  map:albedo,roughnessMap:orm,metalnessMap:orm,bumpMap:relief,bumpScale:.016,
  roughness:.88,metalness:.78,emissive:0xffffff,emissiveMap:albedo,emissiveIntensity:.84,
  envMapIntensity:2,side:T.DoubleSide,toneMapped:false
 })
 // The profile keeps the rear rim and ordinary hit radius. The front relief is
 // deliberately shallow across the central boss so a rider's head stays visible
 // through the big gong's face on approach.
 const profile=[[0,.096],[.08,.094],[.16,.089],[.24,.079],[.30,.064],[.34,.046],
  [.36,.027],[.374,.014],[.40,.008],[.55,.006],[.72,.006],[.776,.010],
  [.792,.028],[.815,.056],[.835,.066],[.855,.054],[.876,.058],[.91,.073],
  [.94,.094],[.965,.106],[.985,.104],[.997,.088],[1,.058],[1,.018],
  [.995,-.030],[.975,-.078],[.95,-.104],[.93,-.108],[.915,-.085],[.90,-.050],
  [.88,-.038],[.60,-.034],[.30,-.036],[0,-.040]]
 const geom=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),72).toNonIndexed()
 geom.rotateX(Math.PI/2)
 const {position,uv}=geom.attributes
 for(let i=0;i<uv.count;i+=3){
  const reverse=position.getZ(i)<0&&position.getZ(i+1)<0&&position.getZ(i+2)<0
  for(let j=i;j<i+3;j++)uv.setXY(j,.5+(reverse?-.49:.49)*position.getX(j),.5+.49*position.getY(j))
 }
 return {geom,mat}
}
export function bronze(){
 gongKit??=buildGong()
 const {geom,mat}=gongKit
 return radius=>{
  const pan=new T.Mesh(geom,mat)
  pan.scale.setScalar(radius)
  return pan
 }
}

// Paper shades have real pleats, warm centres and dark, bound ends.
function silk(p,w,h){
 const gradient=p.createLinearGradient(0,0,0,h)
 for(const [i,c] of [[0,'#320c27'],[.07,'#ffdf67'],[.09,'#c01434'],[.29,'#fd3420'],[.52,'#ff9337'],[.7,'#ff4811'],[.9,'#b20d35'],[.93,'#fff092'],[.95,'#511025']])gradient.addColorStop(i,c)
 p.fillStyle=gradient;p.fillRect(0,0,w,h)
 for(let i=0;i<12;i++){
  p.fillStyle='#4905175c';p.fillRect(i*w/12,0,3,h)
  p.fillStyle='#ffeca7';p.fillRect(i*w/12+5,16,w/12-10,6)
 }
 for(let i=0;i<16;i++){p.fillStyle='#4402114e';p.fillRect(0,i*h/16,w,2)}
 for(let i=0;i<4;i++){
  const x=w*(.125+i*.25)
  p.beginPath();p.arc(x,h*.5,h*.185,0,TAU)
  p.fillStyle='#ffe79a';p.fill()
  p.fillStyle='#ac121d';p.textAlign='center';p.font='italic 900 76px Barlow, Impact, sans-serif';p.fillText('$',x,h*.59)
 }
}

export function carnival(root,x0){
 const shell=[]
 for(let i=0;i<=24;i++){
  const v=i/24
  shell.push(new T.Vector2(.208+.23*Math.pow(Math.sin(v*Math.PI),.56)-.012*(i%2),v-.5))
 }
 const lantern=new T.LatheGeometry(shell,18)
 const lamp=new T.InstancedMesh(lantern,unlit(texture(512,256,silk)),88)
 // Preserve the silk texture and motion when a lantern is only a few pixels.
 const distant=new T.InstancedMesh(new T.LatheGeometry(shell.filter((_,i)=>!(i%4)),8),lamp.material,88)
 lamp.name='Paper lanterns';distant.name='Distant lanterns'
 const tassel=new T.InstancedMesh(new T.CylinderGeometry(.048,.09,.38,6),new T.MeshBasicMaterial({color:0xffb620}),88)
 const string=new T.InstancedMesh(new T.CylinderGeometry(.026,.026,1,5),new T.MeshBasicMaterial({color:0x581b20}),120)
 const bob=new T.Object3D(),axis=new T.Vector3(0,1,0),temp=new T.Vector3()
 const rows=LANTERNS,glow=new T.Color(),here=new T.Vector3(),prev=new T.Vector3()
 const batch=[lamp,distant,tassel,string]
 for(const m of batch){root.add(m);m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage)}
 for(const m of [lamp,distant]){m.setColorAt(0,glow);m.instanceColor.setUsage(T.DynamicDrawUsage)}
 const put=m=>{bob.updateMatrix();m.setMatrixAt(m.count++,bob.matrix)}
 return (s,t,far,g)=>{
  // A hit sends a chase of light down the street. Read the recorded impact
  // rather than advancing a second clock, including during replay and seeks.
  const hit=g?.gongs&&g.events.findLast(e=>e.part==='gong'&&Number.isFinite(e.worldS))
  const front=hit?hit.worldS+(g.time-hit.t)*119:-999
  lamp.count=distant.count=tassel.count=string.count=0
  for(const [j,z] of rows.entries()){
   if(z<s-5||z>s+far)continue
   const h=ground(z)+((j%3===0)?8.8:9.78),slant=j%2?.24:-.24
   const light=z-s>65?distant:lamp
   const pulse=Math.max(0,1-Math.abs(z-front)/34)
   glow.setRGB(1+pulse*2.3,1+pulse*5,1+pulse*2)
   for(let i=-6;i<=6;i++){
    const x=i*2.15,y=h+.054*i*i,l=.84+.085*((i+j+6)%3)
    here.set(x+x0,y,-z+slant*x)
    if(i!==-6){
     temp.subVectors(here,prev);bob.position.lerpVectors(here,prev,.5)
     bob.scale.set(1,temp.length(),1)
     bob.quaternion.setFromUnitVectors(axis,temp.normalize());put(string)
    }
    prev.copy(here)
    if(i===-6||i===6)continue
    bob.rotation.set(.05*Math.cos(t*2+j),i*.25+.1*t,.13*Math.sin(t*1.72+i+j))
    light.setColorAt(light.count,glow)
    bob.scale.setScalar(l*(1+.12*pulse))
    bob.position.copy(here);bob.translateY(-l*.5);put(light)
    bob.translateY(-l*.69);put(tassel)
   }
  }
  for(const m of batch){
   m.visible=!!m.count
   if(!m.visible)continue
   for(const a of [m.instanceMatrix,m.instanceColor]){
    if(!a)continue
    a.clearUpdateRanges()
    a.addUpdateRange(0,m.count*a.itemSize)
    a.needsUpdate=true
   }
  }
 }
}
