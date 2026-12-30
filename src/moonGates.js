import * as T from 'three'
import {TAU,prop,place,texture,quad,billboard,radial} from './art.js'
import {globe,arc} from './metal.js'
import {SEA,ground,clamp,ease,generator} from './course.js'
import {emblem} from './tokens.js'
import {souvenir} from './miniatures.js'
import {porthole} from './porthole.js'
import {distance,PIER} from './tide.js'

const {sin,cos,PI}=Math
const black=0x152048,gold=0xffb534,ivory=0xfff0c3
const unlit=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,toneMapped:false})
function enamel(builder){
 const root=builder.finish()
 root.traverse(m=>{
  if(!m.isMesh)return
  m.material=unlit
  m.castShadow=m.receiveShadow=false
 })
 return root
}
function pearl(id){
 const colors={
  hands:['#080b4a','#264a91','#67ceff'],
  fetch:['#5c2279','#d65487','#ffa855'],
  sf:['#143858','#2586bd','#ffda7e'],
  fair:['#371668','#943871','#ff952b'],
  jin:['#333485','#e274a0','#ffe3ae'],
  undertow:['#3c337a','#82496d','#ffc248']
 }[id]
 const rng=generator(id.charCodeAt(1)*23)
 const map=texture(512,512,p=>{
  const sky=p.createLinearGradient(0,0,0,512)
  colors.forEach((v,i)=>sky.addColorStop(i*.345,v))
  p.fillStyle=sky;p.fillRect(0,0,512,512)
  p.fillStyle='#fffee4'
  p.beginPath();p.arc(199,176,112,0,TAU);p.fill()
  for(let i=0;i<54;i++)p.fillRect(rng()*512,240*rng(),1+rng()*3,2)
  for(const [j,col] of ['#4c4886','#252a55','#152448'].entries()){
   p.fillStyle=col;p.beginPath();p.moveTo(0,409)
   for(let x=0;x<520;x+=4){
    const y=232+j*39+25*sin(x*.02+j)+17*cos(x*.051)-.0011*(x-265)**2
    p.lineTo(x,y)
   }
   p.lineTo(512,409);p.fill()
  }
  p.fillStyle='#31376f';p.fillRect(0,355,512,170)
  for(let i=0;i<91;i++){
   p.fillStyle=i%4?'#5c75b9':'#ffce94';p.fillRect(rng()*490,357+rng()*146,2+61*rng(),3.4)
  }
 })
 return new T.Mesh(new T.CircleGeometry(9.28,56),new T.MeshBasicMaterial({map,toneMapped:false}))
}
function marker(d){
 const map=texture(1024,176,p=>{
  p.beginPath();p.moveTo(0,88);p.lineTo(51,8);p.lineTo(973,8);p.lineTo(1024,88)
  p.lineTo(973,168);p.lineTo(51,168);p.closePath()
  p.fillStyle='#0c2036';p.fill()
  p.lineWidth=12;p.strokeStyle=d.color;p.stroke()
  p.fillStyle='#fff4d1';p.textAlign='center';p.textBaseline='middle'
  p.font='italic 900 133px Barlow'
  p.fillText(d.label.toUpperCase(),d.stops>1?445:513,76,d.stops>1?695:835)
  if(d.stops>1){
   p.fillStyle=d.color;p.beginPath();p.arc(867,88,60,0,TAU);p.fill()
   p.fillStyle='#0c2036';p.font='italic 900 91px Barlow'
   p.fillText(String(d.stops),867,81,91)
  }
 })
 return quad(29,4.984,new T.MeshBasicMaterial({map,transparent:true,toneMapped:false}))
}
function arch(scene,d,image){
 const root=place(scene,new T.Group(),d.x,SEA,-d.s)
 root.name='Sailing to '+d.label
 const tint=new T.Color(d.color).getHex()
 const frame=prop('Moon gate')
 const dot=(r,z=.2)=>u=>[r*cos(TAU*u),8.36+r*sin(TAU*u),z]
 arc(frame,dot(9.94,0),56,.85,black,8)
 arc(frame,dot(10.49,.52),56,.17,gold,6)
 arc(frame,dot(9.25,.5),56,.224,tint,7)
 for(let i=0;i<56;i++){
  const [x,y,z]=dot(9.945,.84)(i/56)
  globe(frame,x,y,z,i%7?.138:.338,i%7?.138:.338,.134,i%7?ivory:tint,6,3)
 }
 const glow=radial(tint,.92,true)
 for(const dir of [-1,1]){
  const x=dir*10.54
  frame.box(x,.24,0,5,1.51,5,black)
  frame.box(x,.95,0,4,.28,4,gold)
  frame.box(x,1.35,0,3.8,.61,3.8,black)
  frame.cap(x,1.46,0,.92,6.11,tint,8,.68)
  for(let j=0;j<4;j++)frame.cap(x,1.62+1.76*j,0,1.08,.24,black)
  frame.cap(x,7.23,0,1.42,.82,black,7,.241)
  frame.cap(x,8.05,0,.24,.89,gold)
  const chain=dir*12.98
  frame.rod([chain,8.67,0],[chain,14.61,0],.062,gold,4)
  frame.rod([dir*9.39,11.67,0],[chain,14.61,0],.238,black)
  for(let j=0;j<3;j++){
   const y=9.41+1.65*j
   globe(frame,chain,y,0,.73,.88,.73,j%2?ivory:tint,9,6)
   frame.cap(chain,y+.69,0,.439,.18,black)
  }
  root.add(billboard(glow,chain,11.26,.47,7.9))
 }
 root.add(enamel(frame))
 const title=place(root,marker(d),0,20.52,0)
 const town=place(root,new T.Group(),0,8.36,.07)
 const dome=pearl(d.id)
 town.add(dome)
 const reveal=porthole(town,image)
 const model=d.model&&d.model!=='sf'?emblem(d.model,enamel):souvenir(d.id,enamel)
 place(town,model.root,0,-.55,1.81)
 const key=new T.Mesh(new T.RingGeometry(9.07,9.34,68),
  new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.8,depthWrite:false,toneMapped:false}))
 place(root,key,0,8.36,.84)
 const painted=new T.ShaderMaterial({
  uniforms:{tint:{value:new T.Color(d.color)},t:{value:0}},transparent:true,
  depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
  vertexShader:`varying vec2 coord;
    void main(){coord=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 coord;uniform vec3 tint;uniform float t;
   void main(){
    float u=coord.x-.5,v=coord.y;
    float warp=.039*cos(v*33.+t)+.015*sin(v*427.-t*3.);
    float x=abs(u+warp);
    float spark=sin(v*433.+t*3.1+sin(u*8.+t)*1.44)*.5+.5;
    float path=1.-smoothstep(.15,.43,x);
    float streak=1.-smoothstep(.01,.12,abs(x-.249));
    float light=sin(v*212.+t*2.7+spark*7.);
    gl_FragColor=vec4(mix(tint,vec3(1.,.79,.52),.2*spark),(.25*path+.73*streak)*(.67+.33*light)*spark*v);
   }`
 })
 const reflection=quad(37,39,painted)
 place(root,reflection,0,.046,18)
 reflection.rotation.x=-PI/2
 return (a,camera,t,aim)=>{
  root.rotation.y=Math.atan2(camera.position.x-d.x,camera.position.z+d.s)
  const dist=distance(a,d)
  const open=ease(clamp((dist-6)/17))
  root.visible=dist>2.66
  const flip=reveal(aim||d.primary,dist)
  model.root.visible=flip<.56
  town.scale.setScalar(Math.max(.01,open))
  town.rotation.x=-(1-open)*1.48
  town.position.y=8.36+(1-open)*8.71
  town.visible=open>.01
  title.visible=dist>16
  title.position.y=20.96+.29*sin(t*1.6)
  title.scale.setScalar(clamp((dist+15)/112,.57,1.58))
  key.material.opacity=(aim?.79:.21)+.16*sin(t*4.68)
  glow.opacity=(aim?1:.72)+.12*sin(t*2.37)
  painted.uniforms.t.value=t
  model.play(t)
  model.root.position.x=.31*cos(t*.62)
 }
}
export function archipelago(scene,gates,image){
 const group=new T.Group()
 group.name='Crossings'
 scene.add(group)
 group.visible=false
 const passages=gates.map(d=>arch(group,d,image))
 return (g,camera,t)=>{
  group.visible=!!g.bay&&!g.bay.meeting
  if(!group.visible)return
  passages.forEach((draw,i)=>draw(g.lead,camera,t,g.bay.route?.dock===gates[i]?g.bay.route.id:null))
  const city=group.getObjectByName('Sailing to San Francisco')
  if(city&&g.bay.launch)city.visible=false
 }
}

export function jetty(scene,connected){
 const group=place(scene,new T.Group(),0,ground(PIER),-PIER)
 group.name='World express'
 const b=prop('Pier launch')
 const mint=0x5effc3
 for(const side of [-1,1]){
  const x=side*9.67
  b.box(x,3.98,0,.62,8.48,.61,black)
  for(let i=0;i<11;i++)b.box(x,.41+i*.67,.32,.61,.32,.093,i%2?mint:gold)
  b.rod([x,3,0],[x-3.5*side,7,0],.17,gold)
  for(let i=0;i<6;i++)b.rod([x,7.36,.3],[side*(9.67-.65*i),7.36,.3],.072,mint)
 }
 b.box(0,7.54,0,20.44,.41,.76,black)
 b.box(0,7.34,0,20.64,.089,.8,mint)
 group.add(enamel(b))
 const sign=place(group,marker({label:connected?'All worlds':'The bay',color:'#5effc3'}),0,8.31,.53)
 sign.scale.setScalar(.55)
 const pulses=[]
 for(let i=0;i<4;i++){
  const z=4+i*5.7
  const p=prop('Launch strip')
  for(const d of [-1,1]){
   const x=d*5.97
   for(const side of [-1,1])p.rod([x,0,0],[x+side*1.6,0,1.3],.152,mint,4)
  }
  const cue=enamel(p)
  const light=unlit.clone()
  cue.traverse(m=>{if(m.isMesh)m.material=light})
  place(group,cue,0,ground(PIER-z)-ground(PIER)+.15,z)
  pulses.push(light)
 }
 return (g,t)=>{
  group.visible=g.free&&!g.bay&&!g.flight&&!g.buyout&&g.lead.s>PIER-138&&g.lead.s<PIER+1
  if(!group.visible)return
  pulses.forEach((light,i)=>light.color.setScalar(.22+.39*(1+sin(t*7.8+i*1.36))))
 }
}
