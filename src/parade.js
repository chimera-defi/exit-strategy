import * as T from 'three'
import {quad,place,texture,steel} from './art.js'
import cards from './postcards.webp'

import doubleBill from './doublebill.webp'

const paper=[]
function poster(index,w,h){
 const lobby=index>=6?1:0,n=lobby?2:3
 if(lobby)index-=6
 let stock=paper[lobby]
 if(!stock){
  const map=new T.TextureLoader().load(lobby?doubleBill:cards)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  stock=new T.MeshBasicMaterial({map})
  stock.name=lobby?'Palace · lobby cards':'Six stops · lithographs'
  paper[lobby]=stock
 }
 const face=quad(w,h,stock)
 const uv=face.geometry.attributes.uv
 const relative=w/h*(lobby?1.5:1)
 const sx=.974*Math.min(relative,1),sy=.974*Math.min(1/relative,1)
 for(let j=0;j<4;j++){
  const u=(index%n+.5+sx*(uv.getX(j)-.5))/n
  const v=(1.5-Math.floor(index/n)+sy*(uv.getY(j)-.5))/2
  uv.setXY(j,u,v)
 }
 return face
}
const enamel=new Map()
function lettering(text,bg,ink,aspect,style){
 const key=JSON.stringify([text,bg,ink,aspect,style])
 if(enamel.has(key))return enamel.get(key)
 const wide=aspect>2.65
 const w=wide?1152:560,h=Math.min(512,Math.max(112,Math.round(w/aspect)))
 const paint=texture(w,h,(g,W,H)=>{
  g.scale(H,H)
  const A=W/H
  const lead=style==='cloud',midway=style==='fair'||style==='cinema'
  const diner=style==='diner',classic=style==='beacon'||style==='dome'
  const s=style==='show',margin=wide&&!s?.57:.147
  g.fillStyle=bg;g.fillRect(0,0,A,1)
  const mist=g.createLinearGradient(0,0,0,1)
  for(const [at,tint]of [[0,'#ffffff3c'],[.46,'#ffffff00'],[.48,'#080e2012'],[1,'#070d243e']])mist.addColorStop(at,tint)
  g.fillStyle=mist;g.fillRect(0,0,A,1)
  g.strokeStyle=ink
  g.lineWidth=.019
  g.strokeRect(.048,.048,A-.096,.904)
  if(midway||classic){g.lineWidth=.008;g.strokeRect(.087,.087,A-.174,.826)}
  if(s){
   for(const y of [.23,.5,.75]){
    g.fillStyle='#b687583d'
    g.fillRect(.024,y,A-.048,.014)
   }
  }else if(wide)for(const dir of [-1,1]){
   g.save();g.translate(A/2+dir*(A/2-.318),.5);g.scale(dir,1)
   g.fillStyle=ink
   if(lead||diner){
    for(let i=-1;i<=1;i++){
     g.beginPath()
     for(const [x,y] of [[-.142,-.10],[.017,-.10],[.12,0],[.017,.10],[-.142,.1],[-.04,0]])g.lineTo(x,y+i*.214)
     g.fill()
    }
   }else{
    g.beginPath()
    for(let i=0;i<16;i++){
     const a=i*Math.PI/8,r=i%2?.066:i%4?.135:.208
     g.lineTo(Math.cos(a)*r,Math.sin(a)*r*1.38)
    }
    g.fill()
   }
   g.restore()
  }
  g.save()
  const serif=classic?'Georgia, "Liberation Serif",serif':s?'Impact,"Liberation Sans",sans-serif':'Barlow,Impact,"Arial Black",sans-serif'
  g.scale(.01,.01)
  g.font=(classic||s?'':'italic ')+'900 100px '+serif
  g.textAlign='center';g.textBaseline='alphabetic'
  const extent=g.measureText(text),asc=extent.actualBoundingBoxAscent||72,desc=extent.actualBoundingBoxDescent||2
  const breadth=Math.max(2,extent.actualBoundingBoxLeft+extent.actualBoundingBoxRight||extent.width)
  const height=s?59:midway?62:65
  g.translate(50*A,50)
  g.scale(Math.min(1.38,100*(A-2*margin)/breadth),height/(asc+desc))
  const x=(extent.actualBoundingBoxLeft-extent.actualBoundingBoxRight)*.5||0,y=(asc-desc)*.5
  g.fillStyle=s?'#c19860':'#100f20a5'
  g.fillText(text,x+1.6,y+3)
  g.fillStyle=ink
  if(lead){g.shadowColor=ink;g.shadowBlur=H*.07}
  g.fillText(text,x,y)
  g.restore()
 })
 const m=new T.MeshBasicMaterial({map:paint})
 m.name='Enamel • '+text
 enamel.set(key,m)
 return m
}

// A plate of camera-facing bulbs costs one draw. Keep the centre crisp
// against the bright sky, and run a chase through the outer halo.
function practicals(root,points){
 const geometry=new T.InstancedBufferGeometry()
 const plane=new T.PlaneGeometry()
 geometry.setIndex(plane.index)
 geometry.setAttribute('position',plane.attributes.position)
 geometry.setAttribute('uv',plane.attributes.uv)
 geometry.instanceCount=points.length/8
 const buffer=new T.InstancedInterleavedBuffer(new Float32Array(points),8)
 geometry.setAttribute('lamp',new T.InterleavedBufferAttribute(buffer,4,0))
 geometry.setAttribute('lightColor',new T.InterleavedBufferAttribute(buffer,4,4))
 const time={value:0}
 const material=new T.ShaderMaterial({
  uniforms:{clock:time},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`
   attribute vec4 lamp;
   attribute vec4 lightColor;
   uniform float clock;
   varying vec2 point;
   varying vec3 tint;
   varying float power;
   void main(){
    vec4 p=modelViewMatrix*vec4(lamp.xyz,1.);
    point=uv*2.-1.;
    p.xy+=point*lamp.w;
    tint=lightColor.rgb;
    power=lightColor.w<0.?1.:.39+.61*smoothstep(-.5,.9,cos(lightColor.w-clock*3.1));
    gl_Position=projectionMatrix*p;
   }
  `,
  fragmentShader:`
   varying vec2 point;
   varying vec3 tint;
   varying float power;
   void main(){
    float r=dot(point,point);
    float core=1.-smoothstep(.007,.03,r);
    float halo=(1.-smoothstep(0.,1.,r))*exp(-5.*r);
    gl_FragColor=vec4(mix(tint,vec3(1.),.56*core),power*min(1.,core+.46*halo));
    #include <colorspace_fragment>
   }
  `
 })
 const mesh=new T.Mesh(geometry,material)
 mesh.name='Footlights';mesh.frustumCulled=false
 root.add(mesh)
 return t=>{time.value=t}
}
export function marquees(root,b){
 const points=[]
 const glow=(x,y,z,r,color=0xffdb85,phase=-1)=>{
  const c=new T.Color(color)
  points.push(x,y,z,r,c.r,c.g,c.b,phase)
 }
 function sign(msg,bg,fg,w,h,x,y,z,{style='diner',ry=0}={}){
  const c=Math.cos(ry),s=Math.sin(ry)
  b.box(x-.086*s,y,z-.086*c,w+.083,h+.083,.157,steel,ry)
  const face=quad(w,h,lettering(msg,bg,fg,w/h,style))
  face.name=msg
  if(style==='cinema'||style==='fair'){
   const n=Math.max(2,Math.round(w/.44))
   for(let j=0;j<=n;j++)for(const f of [-1,1]){
    const u=w*(j/n-.5)
    glow(x+c*u+s*.055,y+f*(.5*h+.004),z-s*u+c*.055,.335,0xffcb58,2+(f>0?j:2*n-j)*1.12)
   }
  }
  return place(root,face,x,y,z,ry)
 }
 function print(i,w,h,x,y,z,ry=0){
  const p=poster(i,w,h)
  p.name='Postcard '+(i+1)
  return place(root,p,x,y,z,ry)
 }
 const finish=()=>points.length?practicals(root,points):()=>{}
 return {print,sign,glow,finish}
}
