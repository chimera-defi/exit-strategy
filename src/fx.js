import * as T from 'three'
import {takeout} from './takeout.js'
import {streaks} from './streaks.js'
import {texture,TAU} from './art.js'
import {clamp,ground,slope,SEA} from './course.js'

const MINT=0x62f2cf, GOLD=0xffcb4d
const glass=[0x41b5ce,0x93f1ff,0xdfffff,0x82e0ff,0xffffff,0x397894]
const bonus=[0xffc94d,0xff9a3c,0x62f2cf,0xfff6c8,0xffffff,0xff6a3d,0x39cbb0]
const scrap=[0x415770,0x163344,0xe83911,0xffb137,0x61777a]
const rag=[0xf3eddd,0xf5c245,0xfff6e5,0xa7875b]
const water=[0x3aa0bd,0x1b98ca,0x5fc6e5,0xd0ffff,0x93fdff]
const mintSparks=[0xffffff,0xd8fff5,0x8ff7de,0x55e8c2]
const goldSparks=[0xfffbe8,0xffe89a,0xffd15c,0xffb23a]
const coinTones=[0xffd66a,0xfff0bb,0xffb93c,0xffe39a]
const dummy=new T.Object3D(),tint=new T.Color(),shade=new T.Color()
let seed=1
function rnd(){
 seed=(Math.imul(seed,1664525)+1013904223)>>>0
 return seed/4294967296
}
function faded(hex,k){
 shade.setHex(hex);shade.multiplyScalar(k)
 return shade
}
function alphaTex(w,h,fill){
 return texture(w,h,(c,W,H)=>{
  const img=c.createImageData(W,H),d=img.data
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   const a=fill((x+.5)/W*2-1,(y+.5)/H*2-1,(x+.5)/W,(y+.5)/H)
   const o=(y*W+x)*4
   d[o]=d[o+1]=d[o+2]=255;d[o+3]=Math.round(clamp(a)*255)
  }
  c.putImageData(img,0,0)
 })
}
function softMap(){
 return texture(64,64,(c,w,h)=>{
  const g=c.createRadialGradient(32,32,0,32,32,32)
  g.addColorStop(0,'rgba(255,255,255,1)')
  g.addColorStop(.3,'rgba(255,255,255,.62)')
  g.addColorStop(.65,'rgba(255,255,255,.14)')
  g.addColorStop(1,'rgba(255,255,255,0)')
  c.fillStyle=g;c.fillRect(0,0,w,h)
 })
}
function streakMap(){
 return alphaTex(64,64,(u,v)=>{
  const core=Math.exp(-u*u*16),halo=Math.exp(-u*u*4.2)*.55
  return (core+halo)*Math.pow(Math.max(0,1-v*v),1.6)
 })
}
function flameMap(){
 return alphaTex(64,64,(u,v)=>{
  const along=(1-v)*.5
  const half=.88*Math.pow(1-along,.58)
  if(half<.012)return 0
  const q=u/half
  const body=Math.exp(-q*q*2.6)*(.45+.55*(1-along))
  return body*clamp(along/.05)*Math.pow(Math.max(0,1-along),.32)
 })
}
function ringMap(){
 return alphaTex(128,128,(u,v)=>{
  const r=Math.hypot(u,v)
  const d=Math.abs(r-.82)
  return Math.exp(-(d/.042)*(d/.042))*clamp((1-r)/.12)
 })
}
// A spark and a full burst share storage. Upload just the live prefix, including
// when the previous draw did not consume its range (e.g. a hidden view).
function finishPool(mesh,n){
 mesh.count=n;mesh.visible=n>0
 if(!n)return
 const matrix=mesh.instanceMatrix,color=mesh.instanceColor
 matrix.clearUpdateRanges();matrix.addUpdateRange(0,n*16)
 color.clearUpdateRanges();color.addUpdateRange(0,n*3)
 matrix.needsUpdate=color.needsUpdate=true
}
function spritePool(scene,map,max,oriented=false){
 const mat=new T.MeshBasicMaterial({map,transparent:true,depthTest:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,forceSinglePass:true,toneMapped:false})
 const mesh=new T.InstancedMesh(new T.PlaneGeometry(1,1),mat,max)
 mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 mesh.setColorAt(0,tint.setRGB(1,1,1))
 mesh.instanceColor.setUsage(T.DynamicDrawUsage)
 mesh.count=0;scene.add(mesh)
 let n=0
 const right=new T.Vector3(),up=new T.Vector3(),pdir=new T.Vector3()
 return {
  start(camera){
   n=0
   if(camera){
    const e=camera.matrixWorld.elements
    right.set(e[0],e[1],e[2]).normalize()
    up.set(e[4],e[5],e[6]).normalize()
   }
  },
  draw(x,y,z,w,h,col,ax=0,ay=1,az=0){
   if(n>=max)return
   let xA=right.x,yA=right.y,zA=right.z,xB=up.x,yB=up.y,zB=up.z
   if(oriented){
    pdir.set(ax,ay,az)
    const dx=pdir.dot(right),dy=pdir.dot(up)
    const dl=Math.hypot(dx,dy)
    if(dl>1e-4){
     const k=1/dl
     xA=-right.x*dy*k+up.x*dx*k;yA=-right.y*dy*k+up.y*dx*k;zA=-right.z*dy*k+up.z*dx*k
     xB=right.x*dx*k+up.x*dy*k;yB=right.y*dx*k+up.y*dy*k;zB=right.z*dx*k+up.z*dy*k
    }else{xA=up.x;yA=up.y;zA=up.z;xB=right.x;yB=right.y;zB=right.z}
   }
   const m=mesh.instanceMatrix.array,o=n*16
   m[o]=xA*w;m[o+1]=yA*w;m[o+2]=zA*w;m[o+3]=0
   m[o+4]=xB*h;m[o+5]=yB*h;m[o+6]=zB*h;m[o+7]=0
   m[o+8]=0;m[o+9]=0;m[o+10]=1;m[o+11]=0
   m[o+12]=x;m[o+13]=y;m[o+14]=z;m[o+15]=1
   mesh.setColorAt(n,col)
   n++
  },
  end(){finishPool(mesh,n)}
 }
}
function flatPool(scene,map,max){
 const geo=new T.PlaneGeometry(1,1)
 const mat=new T.ShaderMaterial({
  uniforms:{map:{value:map}},
  transparent:true,depthTest:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
  vertexShader:`varying vec2 vUv;varying vec3 vColor;
   void main(){vUv=uv;vColor=instanceColor;
    gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform sampler2D map;
   varying vec2 vUv;varying vec3 vColor;
   void main(){float a=texture2D(map,vUv).a;gl_FragColor=vec4(vColor,a);}`
 })
 const mesh=new T.InstancedMesh(geo,mat,max)
 mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 mesh.setColorAt(0,tint.setRGB(1,1,1))
 mesh.instanceColor.setUsage(T.DynamicDrawUsage)
 mesh.count=0;scene.add(mesh)
 let n=0
 return {
  start(){n=0},
  draw(x,y,z,size,rotX,col){
   if(n>=max)return
   dummy.position.set(x,y,z);dummy.rotation.set(rotX,0,0);dummy.scale.set(size,size,1)
   dummy.updateMatrix();mesh.setMatrixAt(n,dummy.matrix);mesh.setColorAt(n,col)
   n++
  },
  end(){finishPool(mesh,n)}
 }
}
function coinPool(scene,max){
 const geo=new T.CylinderGeometry(.5,.5,.12,18)
 const mat=new T.MeshStandardMaterial({color:0xffffff,metalness:.72,roughness:.2,emissive:0xffb733,emissiveIntensity:.42})
 const mesh=new T.InstancedMesh(geo,mat,max)
 mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 mesh.setColorAt(0,tint.setRGB(1,1,1))
 mesh.instanceColor.setUsage(T.DynamicDrawUsage)
 mesh.count=0;scene.add(mesh)
 let n=0
 return {
  start(){n=0},
  draw(x,y,z,rx,ry,rz,size,col){
   if(n>=max)return
   dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,rz);dummy.scale.setScalar(size)
   dummy.updateMatrix();mesh.setMatrixAt(n,dummy.matrix);mesh.setColorAt(n,col)
   n++
  },
  end(){finishPool(mesh,n)}
 }
}
export function effects(scene,hero,camera){
 const trail=streaks(scene)
 const soft=softMap(),streak=streakMap(),flame=flameMap(),ring=ringMap()
 const glow=spritePool(scene,soft,620,false)
 const spark=spritePool(scene,streak,720,true)
 const jets=spritePool(scene,flame,96,true)
 const rings=flatPool(scene,ring,28)
 const coin=coinPool(scene,32)
 const all=[glow,spark,jets,rings,coin]
 const spill=takeout(geometry=>{
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.7,emissive:0x382112})
  const mesh=new T.InstancedMesh(geometry,mat,44)
  mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.count=0;scene.add(mesh)
  let n=0
  const batch={
   start(){n=0},
   draw(x,y,z,rx,ry,rz,a,b,c,col){
    if(n>=44)return
    dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,rz);dummy.scale.set(a,b,c)
    dummy.updateMatrix();mesh.setMatrixAt(n,dummy.matrix)
    mesh.setColorAt(n,col&&col.isColor?col:tint.setHex(col))
    n++
   },
   end(){finishPool(mesh,n)}
  }
  all.push(batch)
  return batch
 },{draw(){},start(){},end(){}})
 const crew=Array.isArray(hero)?hero:[hero]
 const jet=V3(),back=V3()
 function V3(){return new T.Vector3()}
 function pickup(o,t,g){
  if(t<0||t>.5)return
  const x=o.worldX??o.x,z=-(o.worldS??o.s),floor=ground(-z)
  const cash=o.kind==='cash'
  const accent=cash?GOLD:MINT
  const actor=o.actor>0?g?.line?.find(p=>p.index===o.actor):g?.lead
  const yaw=actor?.yaw||0
  const q=Math.sin(yaw),c=Math.cos(yaw)
  const fade=clamp(1-t/.5),fade2=fade*fade
  const out=1-(1-t/.5)*(1-t/.5)
  const rr=.3+3.0*out
  rings.draw(x,floor+.04,z,rr*2,-Math.PI/2+Math.atan(slope(-z)),faded(accent,fade2*1.1))
  seed=(o.id*97+431)>>>0
  const pal=cash?goldSparks:mintSparks
  for(let i=0;i<36;i++){
   const side=(i%2?1:-1)*(.75+rnd()*2.7)
   const along=(rnd()-.5)*1.7
   const up=2.05+rnd()*3.15
   const len=.14+rnd()*.11
   const w=.018+rnd()*.012
   const ci=Math.floor(rnd()*pal.length)
   const vx=c*side+q*along,vz=-q*side+c*along
   const px=x+vx*t+(rnd()-.5)*.28
   const pz=z+vz*t+(rnd()-.5)*.28
   const py=floor+.24+up*t-4.9*t*t
   if(py<floor+.025)continue
   const vy=up-9.8*t
   const k=fade*(.75+.25*clamp((py-floor)/.5))
   spark.draw(px,py,pz,w,len,faded(pal[ci],k),vx,vy,vz)
  }
  seed=(o.id*131+977)>>>0
  for(let i=0;i<8;i++){
   const side=(i%2?1:-1)*(.55+rnd()*1.75)
   const along=(rnd()-.5)*1.25
   const up=2.35+rnd()*2.35
   const size=.13+rnd()*.045
   const vx=c*side+q*along,vz=-q*side+c*along
   const px=x+vx*t,pz=z+vz*t
   let py=floor+.3+up*t-4.9*t*t
   if(py<floor+.055)py=floor+.055
   const spin=t*(15+rnd()*9)
   const rx=spin*(.7+rnd()*.7)+i*1.3,ry=spin*1.35+i*.8,rz=spin*.5+i
   const shrink=fade>.2?1:fade/.2
   const tone=coinTones[i%coinTones.length]
   coin.draw(px,py,pz,rx,ry,rz,size*shrink,faded(tone,1))
   const glint=Math.pow(Math.abs(Math.sin(rx*1.3+ry*.7)),10)*fade
   if(glint>.02)glow.draw(px,py,pz,.22*glint,.22*glint,faded(0xfff4cc,glint))
  }
  const bx=actor?actor.x:x,bz=actor?-actor.s:z,af=actor?ground(actor.s):floor
  const gf=clamp(1-t/.4),g2=gf*gf
  glow.draw(bx+q*.78,af+.14,bz+c*.78,1.14,.92,faded(accent,.35*g2))
 }
 function burst(o,t){
  const k=o.kind,win=k==='close'&&o.verdict==='public'||k==='escaped'||k==='finish'&&o.reason==='landed'
  const pane=k==='glass',bal=o.part==='gong'||k==='equity'||k==='barrel'||k==='pivot'||k==='hire'||k==='steal'||k==='slide'||k==='round'||k==='deal'||win
  const bang=k==='hit'||k==='wall'||k==='bite',whack=k==='smash',land=k==='land'
  const wet=o.part==='hydrant'||o.reason==='swim'
  if(!(bal||pane||bang||whack||land||wet||k==='crunch'))return
  const x=o.worldX??o.x,z=-(o.worldS??o.s),floor=ground(-z)
  const y=o.s<=9?3.25:o.worldY??o.y
  const premier=k==='close'
  const life=win?2.6:bal?1.35:land?.48:wet?1.1:whack?.82:bang?.62:.7
  if(t>life)return
  const shock=whack||win||bang||k==='crunch'
  if(shock){
   const span=win?1.05:whack?.62:.46
   if(t<span){
    const fade=clamp(1-t/span),rf=fade*fade,r=(win?.5:.3)+(win?12:7.6)*t
    const col=win?0xfff0b2:whack?0xffc35c:bang?0xff8a4d:0xffe2b0
    rings.draw(x,floor+.06,z,r*2,-Math.PI/2+Math.atan(slope(-z)),faded(col,rf*1.15))
   }
   const flash=clamp(1-t/.25)
   if(flash>0){
    const w=(win?.8:whack?.58:.36)*flash
    glow.draw(x,y+.95,z,w*1.4,w*1.4,faded(0xffffff,flash*.95))
    glow.draw(x,y+.95,z,w,w,faded(0xffe2a8,flash*.55))
   }
  }
  const radFade=clamp((life-t)/(life*.55))
  seed=(o.id*47+1298)>>>0
  if(win||bal||pane||wet||land){
   const amount=win?130:pane?78:wet?56:land?18:bal?38:20
   for(let i=0;i<amount;i++){
    const a=TAU*rnd(),b=rnd(),c=rnd()
    const po=win?4.4:pane?2.1:bal?1.25:wet?.24:1
    const velocity=b*(pane?8.5:bal?7.5:wet?3.4:6.8)+1
    const vx=Math.sin(a)*velocity,vz=-Math.cos(a)*velocity
    const tx=x+vx*t+po*(rnd()-.5)*1.4+(premier?Math.sin(a+t*1.1)*t*2.4:0)
    const tz=z+vz*t+po*(rnd()-.5)+(premier?(17.5+10*b)*(1-Math.exp(-t*1.6)):0)
    const ty=y+(land?0:pane?rnd()*3.4:bal?1:.55)+t*((win?7.2:wet?5.2:1)+c*(wet?8.5:land?2:7.6))-(premier?3.4:bal?4.3:9.2)*t*t
    if(ty<floor-.4)continue
    const sc=(.06+rnd()*.17)*radFade
    if(pane){
     const ln=sc*2.2
     spark.draw(tx,ty,tz,sc*.35,ln,faded(glass[Math.floor(b*glass.length)],radFade),vx,b*4+2,vz)
     if(i%7===0)glow.draw(tx,ty,tz,sc*2.2,sc*2.2,faded(0xceffff,radFade*.7))
    }else if(wet){
     glow.draw(tx,ty,tz,sc*1.5,sc*1.5,faded(water[Math.floor(b*water.length)],radFade*.75))
    }else if(bal||win){
     const pal=bal&&!win?bonus:bonus
     const col=pal[Math.floor(b*pal.length)]
     if(i%3===0)spark.draw(tx,ty,tz,sc*.28,sc*2.4,faded(col,radFade),vx,b*5-3,vz)
     else glow.draw(tx,ty,tz,sc*1.35,sc*1.35,faded(col,radFade*.85))
    }else{
     glow.draw(tx,ty,tz,sc*1.1,sc*1.1,faded(rag[Math.floor(b*rag.length)],radFade*.7))
    }
   }
  }else{
   const crash=bang||k==='crunch'
   const amount=crash?30:whack?40:22
   for(let i=0;i<amount;i++){
    const a=TAU*rnd(),b=rnd(),c=rnd(),sp=2+b*5.4
    const vx=Math.sin(a)*sp,vz=-Math.cos(a)*sp
    const tx=x+vx*t,tz=z+vz*t
    const ty=y+.75+c*1.3+(2+b*3.8)*t-7.2*t*t
    if(ty<floor-.1)continue
    const sc=(.05+rnd()*.15)*radFade
    const pal=crash?scrap:bonus
    const col=pal[Math.floor(b*pal.length)]
    spark.draw(tx,ty,tz,sc*.32,sc*2.2,faded(col,radFade),vx,2+b*4-7*t,vz)
   }
  }
 }
 function boostJets(riderIndex,rider,g,a,time,boost){
  if(boost<=.05)return
  let st=riderIndex===0?g.lead:a
  if(riderIndex!==0&&g.line)for(let k=0;k<g.line.length;k++)if(g.line[k].index===riderIndex){st=g.line[k];break}
  const yaw=st?.yaw??a.yaw
  const q=Math.sin(yaw),c=Math.cos(yaw)
  back.set(q,0,c)
  const pulse=.97+.03*Math.sin(time*37+riderIndex*1.7)
  const maxLen=1.2*boost*pulse
  for(const [j,n] of rider.nozzles.entries()){
   n.getWorldPosition(jet)
   const ox=jet.x+back.x*.03,oy=jet.y,oz=jet.z+back.z*.03
   const flick=.98+.02*Math.sin(time*43+j*2.1)
   const len=maxLen*flick
   jets.draw(ox+back.x*len*.5,oy,oz+back.z*len*.5,.2*boost,len*.98,faded(0xff7a1e,.88*boost),back.x,0,back.z)
   jets.draw(ox+back.x*len*.46,oy,oz+back.z*len*.46,.13*boost,len*.78,faded(0xffd247,.94*boost),back.x,0,back.z)
   jets.draw(ox+back.x*len*.3,oy,oz+back.z*len*.3,.065*boost,len*.5,faded(0xfffdf2,1*boost),back.x,0,back.z)
   glow.draw(ox,oy,oz,.17*boost,.17*boost,faded(0xffe9a8,.55*boost))
   for(let i=0;i<6;i++){
    const f=(i/6+time*(3.2+riderIndex*.4)+j*.31)%1
    const l=len*(1.02+f*.55)
    const side=Math.sin(i*2.7+time*17+j)*.035*f
    const rise=(i%2?1:-1)*.015*f
    const k=(1-f)*(1-f)*boost*.7
    glow.draw(ox+back.x*l+back.z*side,oy+rise,oz+back.z*l-back.x*side,.022+.03*f,.022+.03*f,faded(i%3?0xffa53a:0xfff0b0,k))
   }
  }
 }
 return function update(g,time,extra=0,reduce=false,priming=0){
  camera?.updateMatrixWorld()
  for(const p of all)p.start(camera)
  trail(g,extra,reduce)
  const a=g.lead
  for(let i=g.events.length-1;i>=0;i--){
   const e=g.events[i],t=g.time+extra-e.t
   if(t>3.6)break
   if(e.part==='cart')spill(e,t,reduce)
   else if(e.kind==='fuel'||e.kind==='cash')pickup(e,t,g)
   else burst(e,t)
  }
  const throttle=priming||(g.phase==='run'?g.boost:0)
  for(const [riderIndex,rider] of crew.entries()){
   let hired=riderIndex===0
   if(!hired&&g.line)for(let k=0;k<g.line.length;k++)if(g.line[k].index===riderIndex){hired=true;break}
   const boost=hired?throttle*(riderIndex?.42:1):0
   boostJets(riderIndex,rider,g,a,time,boost)
  }
  const q=Math.sin(a.yaw),c=Math.cos(a.yaw)
  if(!reduce&&!priming&&throttle>.15){
   for(let i=0;i<48;i++){
    const r=i*1.424,p=((i*17)%47)/47
    const t=(p+time*1.6)%1,d=4.23+1.4*Math.cos(r*13)
    const side=Math.sin(r)*d,dz=-12+t*19
    const x=a.x+side*c+dz*q,y=a.y+2.55+Math.cos(r)*d*.67-a.pitch*dz
    const w=(.012+.022*p)*Math.sin(t*Math.PI)*throttle
    glow.draw(x,y,-a.s+dz*c-side*q,w,w,faded(0xffe9c0,throttle*.55))
   }
  }
  if(!reduce&&a.air===0&&g.drift>.18&&Math.abs(a.v)>4){
   for(let j=0;j<24;j++){
    const f=(time*2+j*.05)%1,v=(j%2?1:-1)*.52
    const x=a.x+c*v+.38*q-f*a.vx*.27,y=a.y+.11+f*.42
    const z=-a.s+.38*c-v*q+f*(a.vs??a.v)*.27
    const w=(.03+.28*f)*g.drift
    glow.draw(x,y,z,w,w,faded(0x9fb8c8,.35*g.drift*(1-f)))
    if(g.windup>.07&&g.line.length){
     const n=clamp(g.windup/.23),length=(1-f)*.286*n
     const offset=.107*Math.sin(7*j+26*time)
     spark.draw(x+offset,y*.2+(a.y+.018)*.8,z+.96*f,.075,.26*length,faded(n===1?0xffcc48:0xff8325,.85*n),q,.2,c)
    }
   }
  }
  const rush=reduce||priming?0:clamp((Math.abs(a.v)-15)/17)
  if(rush>.02){
   for(let i=0;i<32;i++){
    const t=(i*.073+time*(1.5+2.5*rush)+i*.17)%1
    const ang=i*2.399+time*.12
    const rad=3.45+2.9*(((i*7)%5)/5)
    const side=Math.cos(ang)*rad,up=2.15+Math.sin(ang)*rad*.58
    const dz=-15+t*20
    const x=a.x+side*c+dz*q,y=a.y+up-a.pitch*dz,z=-a.s+dz*c-side*q
    const w=.02+.035*t
    glow.draw(x,y,z,w,w,faded(i%4?0xc9e4ff:0xffe6bd,rush*(.35+.55*t)*(.45+throttle)))
   }
  }
  if(!reduce&&a.air===0&&g.drift>.5&&Math.abs(a.v)>10){
   for(let j=0;j<10;j++){
    const f=(time*3.1+j*.1)%1,v=(j%2?1:-1)*.62
    glow.draw(a.x+c*v+.42*q-f*a.vx*.24,a.y+.06+f*.26,-a.s+.42*c-v*q+f*a.v*.24,.07,.05,faded(0xffa53a,.45*(1-f)))
   }
  }
  for(const p of all)p.end()
 }
}
