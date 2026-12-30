import * as T from 'three'
import {generator,clamp,mix,SEA} from './course.js'
import {TAU,prop,brass,steel,red,coal,paper,billboard,radial} from './art.js'
import {bridgeLine} from './airmail.js'

const {sin,cos,abs,min,max}=Math
function mountainPaint(){
 const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 m.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <fog_fragment>',
   'gl_FragColor.rgb = mix(gl_FragColor.rgb,vec3(.69,.75,.8),.87*smoothstep(82.,1590.,vFogDepth));')
 }
 return m
}
const dark=[0x4c4146,0x75595b,0x755544,0x745c50]
const ore=[0xa06749,0x925c45,0xa97755,0xd39872,0x885d4d,0x986252]
const grass=[0xac913c,0x95903a,0x8c8a47,0x90904f,0x909c53,0xab9f55]
const sun=[0xbba86e,0x8a9d55,0xb5a349,0xcc9b56,0x909548]

function strip(b,a,c,r,open=true){
 for(let j=0;j<a.length-1;j++){
  const palette=j<1?dark:j<3?ore:j<5?grass:sun
  const p=palette[Math.floor(r()*palette.length)]
  const q=palette[Math.floor(r()*palette.length)]
  b.face([a[j],c[j],c[j+1]],p)
  b.face([a[j],c[j+1],a[j+1]],q)
  if(j===0&&open){
   const u=a[1],v=c[1]
   b.face([[u[0],.17,u[2]+2+r()*3],[v[0],.19,v[2]+2+r()*3],v,u],0xb8e6d9)
  }
 }
}
function cypress(b,x,y,z,h,r){
 b.cap(x,y-.7,z,h*.055,h*.83,0x553735,5,h*.019)
 const m=x+h*.15*(r()-.5)
 for(let k=0;k<3;k++){
  const n=k===0?0:(k===1?-1:1)*.23
  const a=m+n*h
  b.rod([x,y+h*.38,z],[a,y+h*.79,z],h*.024,0x49332b,4)
  const w=(.22+r()*.13)*h
  b.cap(a,y+h*(.68+n*.3),z,w*.66,h*.19,0x16483d,7,w)
  b.cap(a,y+h*(.87+n*.3),z,w,h*.104,0x41733f,7,w*.52)
 }
}
// Layered sandstone cuts, grass and stunted cypress trees on a full 3D shore.
function cove(b,r,trees){
 let last
 for(let i=0;i<=200;i++){
  const x=-1300+i*13
  const height=35+25*cos(x*.009)+17*sin(x*.016)+14*sin(x*.027)+r()*4
  const h=14+max(8,height)
  const offshore=1797+68*sin(x*.012)+23*cos(x*.033)+13*sin(x*.083)+r()*9
  const line=[]
  for(const [u,d] of [[-.17,-6],[0,1],[.119,8],[.27,14],[.46,34],[.76,57],[.97,102],[.75,169],[-.07,227]]){
   const position=[x+r()*5,u*h*(.89+r()*.26),-offshore-d-r()*8]
   line.push(position)
  }
  if(last)strip(b,last,line,r)
  last=line
  if(r()<.59){
   const [u,y,z]=line[4+Math.floor(r()*2)]
   trees(u,y-1.6,z,7+r()*8)
  }
 }
}
function crag(b,r,x,s,w,d,h,n,trees){
 let first,last
 const z=-s
 for(let i=0;i<=n;i++){
  const a=i*TAU/n
  const nudge=.95+r()*.089+sin(7*a)*.071
  const u=w*nudge*sin(a),v=d*nudge*cos(a)
  const height=h*(1+.11*sin(a*5.2)+.066*r())
  const line=i===n?first:[[1.01,-.19],[1,0],[.951,.15],[.89,.44],[.8,.66],[.63,.88],[.33,.977],[0,1]].map(([rad,y])=>
   [x+rad*u,y===1?h:y*height,z+rad*v])
  if(!i)first=line
  if(last)strip(b,last,line,r,false)
  if(trees&&r()<.57){
   const [cx,cy,cz]=line[r()<.54?5:6]
   trees(cx,cy-2,cz,min(13,h*.29)*(.66+r()*.73))
  }
  last=line
 }
}

function lookout(b,x,y,z){
 const cream=0xffefbf
 b.cap(x,y-.84,z,8.52,3.8,0x83645a,10,7.63)
 for(const i of [-1,1]){
  const tx=x+10*i
  b.box(tx,y+2.02,z-1,10.48,5.51,7.7,cream)
  for(const j of [-1,1])b.box(tx+j*2.7,y+6.01,z-1,6.11,.63,8.52,0xa43925,0,-j*.41)
  for(let n=0;n<3;n++)b.box(tx+(n-1)*2.77,y+2.36,z+2.93,1.56,2.77,.16,0x273b4b)
 }
 for(let i=0;i<6;i++)b.cap(x,y+i*4.74,z,5-i*.36,4.76,i===2||i===4?0xd94a32:cream,14,4.64-i*.36)
 for(let j=0;j<4;j++)b.box(x,y+5+j*5.37,z+4.78-j*.43,.93,2.11,.39,steel)
 b.cap(x,y+28.09,z,4.47,1.14,coal,14)
 b.cap(x,y+29.23,z,3.11,4.41,0xffd24f,10)
 for(let i=0;i<10;i++){
  const a=TAU*i/10
  b.cap(x+3.1*sin(a),y+29,z+3.1*cos(a),.21,5,coal,5)
 }
 b.cap(x,y+33.52,z,3.88,2.43,red,12,.54)
 b.cap(x,y+35.95,z,.24,2.84,brass)
}

// The canopy fills just a few pixels from downtown. Replace the branches
// and clusters with flat crowns at that distance. The near trees share one
// set of vertices and carry their own scale and rotation.
function grove(b,r){
 const low=prop('Far treeline')
 const rows=[]
 function tree(x,y,z,h){
  const u=r(),f=r(),d=r(),a=r()
  const near=abs(x)<486
  if(near)rows.push({x,y,z,h,a})
  const shape=near?low:b
  const w=h*(.39+u*.14),l=h*(.26+f*.08),dx=h*(d-.45)*.34
  const base=[x+dx,y+h*.63,z],tip=[x+dx,y+h,z]
  const pts=Array.from({length:5},(_,i)=>[x+dx+w*sin(i*TAU/5+a),y+h*(.822+.07*sin(i)),z+l*cos(i*TAU/5+a)])
  for(let i=0;i<pts.length;i++){
   const j=(i+1)%5
   shape.face([pts[i],pts[j],tip],i%2?0x41733f:0x375733)
   shape.face([pts[j],pts[i],base],0x143c34)
  }
  shape.face([[x-.066*h,y-.77,z],[x+.066*h,y-.77,z],tip],0x603e2d)
 }
 function attach(root){
  const stamp=low.finish(),wood=prop('Near treeline')
  cypress(wood,0,0,0,11,generator(24351))
  const model=wood.finish().children[0]
  const near=new T.InstancedMesh(model.geometry,mountainPaint(),rows.length)
  const form=new T.Object3D()
  for(const [i,t] of rows.entries()){
   form.position.set(t.x,t.y,t.z)
   form.rotation.y=TAU*t.a
   form.scale.setScalar(t.h/11)
   form.updateMatrix()
   near.setMatrixAt(i,form.matrix)
  }
  near.name='Windbreak'
  for(const m of stamp.children){m.castShadow=false;m.material=near.material}
  root.add(near,stamp)
  return s=>{near.visible=s>1224;stamp.visible=!near.visible}
 }
 return {tree,attach}
}

export function coastline(scene){
 const b=prop('Marin and the breakwater'),r=generator(18716)
 const forest=grove(b,r)
 cove(b,r,forest.tree)
 for(const side of [-1,1]){
  for(let i=0;i<6;i++){
   const x=85+side*(784+i*136),s=bridgeLine(x)
   crag(b,r,x,s+89*sin(41*i),279+r()*117,167+r()*89,95+r()*105,33,forest.tree)
  }
 }
 const x=-110,s=1731
 crag(b,r,x,s,85,58,25,26,forest.tree)
 lookout(b,x,25,-s)
 for(const f of [-1,1])for(let i=0;i<22;i++){
  const d=4+r()*18
  crag(b,r,x+f*(67+r()*64),s-23-r()*18,d,d*.68,d*r()*.61+1,7,false)
 }
 const coast=b.finish()
 coast.position.y=SEA
 for(const m of coast.children){m.material=mountainPaint();m.castShadow=m.receiveShadow=false}
 scene.add(coast)
 const move=forest.attach(coast)
 const shine=radial(0xffde78,.91)
 coast.add(billboard(shine,x,56.6,-s+3.5,26))
 return (t,s)=>{move(s);shine.opacity=.1+.84*max(0,cos(t*3.1))**4}
}

const warm=[0xe08c18,0xedc045,0x8c3028,0x293d53,0xeaf0e5,0x3c7588,0x153748]
function traffic(scene,dir){
 const b=prop('Rush hour'),r=generator(dir===1?401:901)
 for(let i=0;i<14;i++){
  const x=i*24-164+r()*9,z=(2.18+3.4*(i%2))*dir
  const c=warm[Math.floor(r()*warm.length)]
  if(r()<.16){
   b.box(x,46.94,z,10.68,3.41,2.64,c)
   b.box(x,47.26,z,10.72,1.3,2.67,steel)
   b.box(x,48.69,z,10.67,.26,2.67,paper)
  }else{
   b.box(x,45.46,z,4.86,1.14,2.13,c)
   b.box(x,46.37,z,3.06,.64,1.94,0x173148)
   b.box(x,46.74,z,2.88,.17,1.93,c)
   for(const e of [-1,1])b.box(x+dir*2.43,45.54,z+e*.72,.11,.33,.41,0xffdfa4)
  }
 }
 const cars=b.finish()
 for(const m of cars.children){m.material=mountainPaint();m.castShadow=false}
 // A passing car leaves one span as its twin enters the adjacent one.
 const copies=Array.from({length:5},(_,i)=>i===2?cars:cars.clone())
 scene.add(...copies)
 return t=>{
  const dx=dir*((t*17.65)%336-168)
  copies.forEach((v,i)=>{v.position.x=dx+336*(i-2)})
 }
}

export function viaduct(root){
 const b=prop('Deck trusses'),orange=0xe34f28,dark=0x822d29
 b.box(0,44.82,0,1240,.33,17,0x414250)
 b.box(0,45.12,0,1240,.48,.41,0xc0ad9a)
 for(const f of [-1,1]){
  b.box(0,40.5,f*8.92,1190,.52,.67,orange)
  b.box(0,41.02,f*6.7,1190,.72,.59,dark)
  b.box(0,44.87,f*9.31,1190,.716,.544,orange)
  for(let i=-548;i<548;i+=9){
   b.rod([i,40.63,8.92*f],[i+4.5,42.6,8.92*f],.228,dark,4)
   b.rod([i+4.5,42.6,8.92*f],[i+9,40.63,8.92*f],.228,orange,4)
   b.box(i,45.011,4.08*f,3.88,.032,.205,paper)
   if(i%36===-8||i%36===28){
    b.cap(i,45,7.91*f,.123,7.24,dark,5)
    b.rod([i,52.2,7.91*f],[i,52.86,5.22*f],.12,dark,5)
    b.box(i,52.74,5.28*f,.49,.28,1.38,0xffdf7c)
   }
  }
  for(const x of [-229,229]){
   b.box(x,4.3,8*f,17,13,16,0x724b41)
   b.box(x,9.3,8*f,17.1,1.34,16.1,0xaf8a71)
   for(const y of [10.2,29.3,52.1,64.1,109.2,130.3]){
    b.box(x,y,8*f,y<35?11:7.61,.91,y<35?9.35:6.42,orange)
   }
   for(let i=0;i<7;i++)b.box(x+(i-3),89.7,10.66*f,.32,80.8,.354,i%2?dark:orange)
  }
 }
 for(let i=-415;i<416;i+=11){
  b.box(i,40.61,0,1.4,.74,17.8,dark)
  b.rod([i,40.49,-8.7],[i+11,40.49,8.7],.24,dark,4)
 }
 const arch=b.finish()
 for(const m of arch.children){m.material=mountainPaint();m.castShadow=false}
 root.add(arch)
 const trafficA=traffic(arch,1),trafficB=traffic(arch,-1)
 return (time,s)=>{arch.visible=s>681;trafficA(time);trafficB(time)}
}
