import * as T from 'three'
import {fresh,step,decode,pivotAngle,RECORD_COURSE} from './sim.js'
import {freshDemo} from './demoday.js'
import {freshAvenue} from './avenue.js'
import {openingRun,bellStep} from './bellRun.js'
import {unpack} from './reel.js'
import {clamp} from './course.js'

const COURSES=new Set(['F','D','B','P'])
const NAMES=/^[A-Z]{3}$/

function simulate(course,record){
 let g
 if(course==='F')g=fresh(382,false,record?.[RECORD_COURSE]||'old')
 else if(course==='D')g=freshDemo(record?.[RECORD_COURSE]==='demo'?'demo':'old')
 else if(course==='B')g=freshAvenue()
 else g=openingRun(382)
 const frames=[]
 for(const c of record){
  if(g.phase!=='run')return null
  const {x,s,y,yaw,lean,pitch}=g.lead
  frames.push({x,s,y,yaw:yaw+pivotAngle(g),lean,pitch,score:g.score})
  if(course==='P')bellStep(g,decode(c))
  else step(g,decode(c))
 }
 if(g.phase!=='end')return null
 return {run:g,frames}
}

export function buildRival(course,row){
 if(!COURSES.has(course))return null
 if(!row||typeof row!=='object'||Array.isArray(row))return null
 if(typeof row.name!=='string'||!NAMES.test(row.name))return null
 if(!row.house&&(!Number.isInteger(row.rank)||row.rank<1))return null
 if(!Number.isInteger(row.score)||row.score<0)return null
 if(!row.house&&!(typeof row.id==='string'&&row.id.length>0||typeof row.id==='number'&&Number.isFinite(row.id)))return null
 if(typeof row.replay!=='string')return null
 if(row.course!==undefined&&row.course!==course)return null
 const record=unpack(row.replay)
 if(!record)return null
 const race=simulate(course,record)
 if(!race||race.run.score!==row.score||race.run.outcome!==(course==='P'?'public':'landed'))return null
 const {run,frames}=race
 return {run,score:run.score,outcome:run.outcome,time:run.time,frames,record,code:row.replay,join:null,
  name:row.name,rank:row.rank,course}
}

export function pursuit(scene,hero){
 const mesh=hero.root.clone()
 const silkUniforms={time:{value:0},tint:{value:new T.Color(0x72f7ff)},opacity:{value:.4}}
 const silk=new T.ShaderMaterial({
  uniforms:silkUniforms,transparent:true,depthWrite:false,side:T.DoubleSide,
  vertexShader:`varying vec3 vN;varying vec3 vP;varying vec3 vW;
   void main(){
    vN=normalize(normalMatrix*normal);
    vec4 mv=modelViewMatrix*vec4(position,1.);
    vP=mv.xyz;vW=(modelMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*mv;
   }`,
  fragmentShader:`uniform vec3 tint;uniform float time;uniform float opacity;
   varying vec3 vN;varying vec3 vP;varying vec3 vW;
   void main(){
    vec3 n=normalize(vN),v=normalize(-vP);
    float fres=pow(max(0.,1.-abs(dot(n,v))),2.2);
    float sheen=.5+.5*sin(vW.y*18.+vW.x*11.+vW.z*9.-time*5.);
    vec3 c=tint*(.55+.55*sheen)+vec3(.55,.95,1.)*fres*.8;
    gl_FragColor=vec4(c,opacity*(.42+.58*fres));
    #include <colorspace_fragment>
   }`
 })
 silk.forceSinglePass=true
 mesh.traverse(a=>{
  a.castShadow=a.receiveShadow=false
  if(a.isSprite)a.visible=false
  if(a.isMesh)a.material=silk
 })
 mesh.visible=false
 scene.add(mesh)

 let pinCanvas=null,pinCtx=null,pinTex=null
 if(typeof document!=='undefined'){
  pinCanvas=document.createElement('canvas')
  pinCanvas.width=320;pinCanvas.height=128
  pinCtx=pinCanvas.getContext('2d')
  pinTex=new T.CanvasTexture(pinCanvas)
  pinTex.colorSpace=T.SRGBColorSpace
 }
 const pinMat=new T.SpriteMaterial({map:pinTex,transparent:true,depthWrite:false,depthTest:false,toneMapped:false})
 const pin=new T.Sprite(pinMat)
 pin.scale.set(1.25,.5,1)
 pin.renderOrder=20
 pin.visible=false
 scene.add(pin)
 let pinKey=''
 function drawPin(rank,name){
  const label=name||''
  const key=(rank??'')+'|'+label
  if(key===pinKey)return
  pinKey=key
  if(!pinCtx)return
  const c=pinCtx,w=pinCanvas.width,h=pinCanvas.height
  c.clearRect(0,0,w,h)
  const x=8,y=10,bw=w-16,bh=h-20,r=28
  c.beginPath()
  c.moveTo(x+r,y);c.arcTo(x+bw,y,x+bw,y+bh,r);c.arcTo(x+bw,y+bh,x,y+bh,r)
  c.arcTo(x,y+bh,x,y,r);c.arcTo(x,y,x+bw,y,r);c.closePath()
  c.fillStyle='rgba(4,20,28,.78)';c.fill()
  c.lineWidth=7;c.strokeStyle='#63f7ff';c.stroke()
  c.textBaseline='middle'
  const hasRank=rank!=null
  if(hasRank){
   c.font='italic 900 68px Barlow,Impact,sans-serif'
   c.fillStyle='#ffd35a';c.textAlign='left'
   c.fillText('#'+rank,22,h/2+2,130)
  }
  if(label){
   c.font='italic 900 78px Barlow,Impact,sans-serif'
   c.fillStyle='#ecffff';c.textAlign=hasRank?'right':'center'
   c.fillText(label,hasRank?w-20:w/2,h/2+4,hasRank?165:270)
  }else if(!hasRank){
   c.font='italic 900 62px Barlow,Impact,sans-serif'
   c.fillStyle='#63f7ff';c.textAlign='center'
   c.fillText('GHOST',w/2,h/2+2,w-40)
  }
  pinTex.needsUpdate=true
 }

 const SEG=18
 const ribbonPos=new Float32Array((SEG+1)*2*3)
 const ribbonCol=new Float32Array((SEG+1)*2*3)
 const ribbonGeo=new T.BufferGeometry()
 ribbonGeo.setAttribute('position',new T.BufferAttribute(ribbonPos,3))
 ribbonGeo.setAttribute('color',new T.BufferAttribute(ribbonCol,3))
 const ribbonIdx=[]
 for(let i=0;i<SEG;i++){
  const a=i*2
  ribbonIdx.push(a,a+1,a+2,a+1,a+3,a+2)
 }
 ribbonGeo.setIndex(ribbonIdx)
 ribbonGeo.setDrawRange(0,SEG*6)
 const ribbonMat=new T.MeshBasicMaterial({
  vertexColors:true,transparent:true,opacity:.62,depthWrite:false,
  blending:T.AdditiveBlending,side:T.DoubleSide,toneMapped:false
 })
 const ribbon=new T.Mesh(ribbonGeo,ribbonMat)
 ribbon.frustumCulled=false
 ribbon.renderOrder=5
 ribbon.visible=false
 scene.add(ribbon)
 const px=new Float32Array(SEG+1)
 const py=new Float32Array(SEG+1)
 const pz=new Float32Array(SEG+1)

 function drawRibbon(frames,tick,fade,speed){
  const n=frames.length
  const lo=Math.max(0,tick-10)
  const hi=Math.min(n-1,tick+16)
  if(hi-lo<2){ribbon.visible=false;return}
  for(let j=0;j<=SEG;j++){
   const f=frames[Math.round(lo+(hi-lo)*j/SEG)]
   px[j]=f.x;py[j]=f.y+.06;pz[j]=-f.s
  }
  for(let j=0;j<=SEG;j++){
   const a=Math.max(0,j-1),b=Math.min(SEG,j+1)
   let dx=px[b]-px[a],dz=pz[b]-pz[a]
   const len=Math.hypot(dx,dz)||1
   const nx=-dz/len*.085,nz=dx/len*.085
   const k=j/SEG
   const env=Math.pow(Math.sin(Math.PI*k),.72)*(.55+.45*speed)
   const hot=Math.exp(-Math.pow((k-.38)/.22,2))
   const r=(.3+.5*hot)*env*fade
   const g=(.9+.1*hot)*env*fade
   const bl=1*env*fade
   const o=j*6
   ribbonPos[o]=px[j]+nx;ribbonPos[o+1]=py[j];ribbonPos[o+2]=pz[j]+nz
   ribbonPos[o+3]=px[j]-nx;ribbonPos[o+4]=py[j];ribbonPos[o+5]=pz[j]-nz
   ribbonCol[o]=r;ribbonCol[o+1]=g;ribbonCol[o+2]=bl
   ribbonCol[o+3]=r;ribbonCol[o+4]=g;ribbonCol[o+5]=bl
  }
  ribbonGeo.attributes.position.needsUpdate=true
  ribbonGeo.attributes.color.needsUpdate=true
  ribbonGeo.setDrawRange(0,SEG*6)
  ribbonMat.opacity=.68*fade
  ribbon.visible=true
 }

 return function(g,rival){
  const frames=rival?.frames
  const rivalFrame=frames?.[g.tick]
  const delta=rivalFrame?rivalFrame.s-g.lead.s:0
  let show=!!rivalFrame&&delta<120&&delta>-4&&g.tick>100
  let d=0
  if(show){
   d=Math.hypot(delta,rivalFrame.x-g.lead.x)
   show=d>3
  }
  mesh.visible=show
  pin.visible=show
  if(!show){
   ribbon.visible=false
   return
  }
  const fade=clamp((d-3)/5)*clamp((120-Math.abs(delta))/30)
  const {x,y,s,yaw,lean,pitch}=rivalFrame
  mesh.position.set(x,y+.073,-s)
  mesh.rotation.set(pitch,yaw,-lean,'YXZ')
  silkUniforms.time.value=g.time||g.tick/120
  silkUniforms.opacity.value=.42*fade
  drawPin(rival.rank??null,typeof rival.name==='string'?rival.name.slice(0,3):'')
  pin.position.set(x,y+2.18,-s)
  pinMat.opacity=fade
  pin.scale.setScalar((1+.04*Math.sin((g.time||g.tick/120)*5))*(1+clamp(delta/18)*1.3))
  pin.scale.x*=1.25;pin.scale.y*=.5
  const nf=frames[Math.min(frames.length-1,g.tick+1)]||rivalFrame
  const pf=frames[Math.max(0,g.tick-1)]||rivalFrame
  const speed=clamp(Math.abs(nf.s-pf.s)*60/34)
  drawRibbon(frames,g.tick,fade,speed)
 }
}
