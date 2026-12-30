import * as T from 'three'
import {ease} from './motion.js'
const {abs,cos,sin,PI,exp,sqrt,min,max}=Math
const TAU=2*PI
const bell=x=>exp(-x*x)

// Stations along a humpback from the lip to the peduncle. Lay the
// blowholes and the base of the ferry against this same crown.
const sections=[
 // x     centre  height radius  beam radius
 [-12.4, .11, .0, .0],[-12.32,.11,.44,.89],[-12.1,.10,.76,1.49],
 [-11.6,.02,1.18,2.1],[-10.8,-.08,1.59,2.53],[-9.25,-.18,2.17,2.97],
 [-7.34,-.03,2.71,3.33],[-6,.06,2.99,3.46],[-4.67,.09,3.12,3.55],
 [-2.5,-.05,3.29,3.63],[-.64,-.08,3.34,3.46],[1.3,-.03,3.16,3.1],
 [3.8,.13,2.62,2.37],[5.65,.3,2.11,1.74],[7.07,.38,1.65,1.34],
 [8.52,.48,1.2,.96],[9.91,.54,.88,.67],[11.27,.52,.67,.59],[11.86,.47,.54,.6]
]
export function rib(x){
 let j=0
 while(j<sections.length-2&&sections[j+1][0]<x)j++
 const a=sections[max(0,j-1)],b=sections[j],c=sections[j+1],d=sections[min(sections.length-1,j+2)]
 const dx=c[0]-b[0],t=min(1,max(0,(x-b[0])/dx)),s=1-t
 function hermite(k){
  const first=(c[k]-a[k])/(c[0]-a[0]),end=(d[k]-b[k])/(d[0]-b[0])
  return b[k]*s*s*(1+2*t)+c[k]*t*t*(1+2*s)+dx*t*s*(s*first-t*end)
 }
 return {y:hermite(1),height:hermite(2),radius:hermite(3)}
}
export function sideAt(x,y){
 const r=rib(x),dy=(y-r.y)/r.height
 return r.radius*sqrt(max(0,1-dy*dy))
}
export function crown(x,z=0){
 const r=rib(x),q=z/r.radius
 return r.y+r.height*sqrt(max(0,1-q*q))
}
export function smile(x){
 const r=rib(x)
 return r.y+r.height*(.09-.223*ease(-12.4,-9.6,x)+.192*ease(-8.96,-6.59,x))
}
const ink=new T.Color(0x133967),blue=new T.Color(0x226397),glint=new T.Color(0x50abd2)
const milk=new T.Color(0xfff3d9),blueMoon=new T.Color(0x69c4cb),freckle=new T.Color(0xade8e8)
function tint(x,h,top,theta,v){
 const shoal=sin(14*theta+x*.92+2*sin(.71*x))+cos(x-6*theta+.41)+.55*sin(x*4.3+11*theta)
 const field=.5+.19*shoal
 const patch=ease(-.17,.35,h-top+.058*shoal*ease(-8,-2,x))
 const belly=blueMoon.clone().lerp(milk,min(.99,.52+.48*field-.58*v))
 const back=ink.clone().lerp(blue,.31+.66*field)
 const rim=bell(5.3*(h-.55+.18*sin(.5*x+2.42*theta)))
 const spots=sin(x*2.7+theta*26)*cos(x*3.1-theta*24)
 back.lerp(glint,.49*rim+.16*field)
 back.lerp(freckle,.52*ease(.652,.97,spots)*ease(-.39,.12,h)*ease(.99,.72,h))
 return belly.lerp(back,patch)
}
const angle=(u,f)=>TAU*(u*1.63-.322*f)
const joint=x=>min(1.02,max(0,(x-6.64)/5.22))
function bend(x,u){
 const f=joint(x),a=angle(u,f)
 const amp=f*f*(2.27-.57*f)
 const sway=.728*sin(5.66*u-1.6*f)*f*f
 return [amp*sin(a),sway]
}
function spine(x,u){
 const [y,z]=bend(x,u)
 const rp=rib(min(11.86,x+.014)),rm=rib(x-.014)
 const [yp,zp]=bend(x+.014,u),[ym,zm]=bend(x-.014,u)
 const dy=(yp-ym)/.028,dz=(zp-zm)/.028
 const slope=(rp.y-rm.y)/(x===11.86?.014:.028)
 return {x,y,z,pitch:Math.atan(dy+slope*joint(x)),yaw:-Math.atan(dz)}
}
// A soft blue line catches the reflected sky along the wet silhouette.
// The cool night fill follows the colour of the skin: it can light the
// white belly under the pier without lifting the midnight-blue spots.
export function pearlLight(material,night){
 material.onBeforeCompile=shader=>{
  shader.uniforms.moonFill=night
  shader.fragmentShader='uniform float moonFill;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   float edge = 1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0);
   float path = edge*edge*edge;
   vec3 surf = vec3(.125,.522,.604) * (path*.73 + .047);
   vec3 foam = diffuseColor.rgb * vec3(.115,.268,.335);
   outgoingLight += mix(surf*.251, surf+foam, moonFill);
   #include <opaque_fragment>
  `)
 }
}
export function torso(night){
 const rings=104,sides=88,part=new T.BufferGeometry()
 const index=[],points=[],colors=[],after=[]
 const push=(x,y,z,color)=>{points.push(x,y,z);colors.push(color.r,color.g,color.b)}
 push(-12.4,.11,0,ink)
 for(let i=1;i<=rings;i++){
  const x=-12.4+24.26*(i/rings)**1.39
  const {y,height,radius}=rib(x),row=points.length/3
  const throat=ease(-12.29,-10.84,x)*ease(3.2,-4.41,x)
  const lip=(smile(x)-y)/height-.39*ease(-7.52,-2.62,x)
  if(x>=6.64)after.push({row,x,y})
  for(let j=0;j<sides;j++){
   const a=j*TAU/sides,h=cos(a),w=sin(a)
   // Closely spaced longitudinal throat pleats, gently diverging out
   // of the chin, fade into the white belly behind the flipper sockets.
   const count=21+ease(-11.8,-6.1,x)*1.5
   const groove=(.5+.5*cos(count*(a-PI)))**2
   const v=groove*throat*ease(lip-.012,lip-.27,h)
   const r=.067*v
   const pointY=y+(height-r)*h,pointZ=(radius-r)*w
   push(x,pointY,pointZ,tint(x,h,lip,a,v))
   const b=row+j,c=row+(j+1)%sides
   if(i===1)index.push(0,c,b)
   else index.push(b-sides,c-sides,b,b,c-sides,c)
  }
 }
 const cap=points.length/3
 push(11.86,.47,0,blue)
 for(let j=0;j<sides;j++)index.push(cap-sides+j,cap-sides+(j+1)%sides,cap)
 part.setIndex(index)
 const attribute=new T.Float32BufferAttribute(points,3)
 part.setAttribute('position',attribute)
 part.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 part.computeVertexNormals()
 part.boundingSphere=new T.Sphere(new T.Vector3(),14.7)
 const material=new T.MeshPhongMaterial({vertexColors:true,shininess:47,specular:0x68889a,emissive:0x10385d})
 pearlLight(material,night)
 const root=new T.Mesh(part,material)
 root.name='The long pleated throat'
 function update(u,dark){
  material.emissiveIntensity=.08+.51*dark
  const last=spine(11.86,u)
  for(const {row,x,y} of after){
   const b=spine(x,u)
   const a=cos(b.pitch),c=sin(b.pitch),l=cos(b.yaw),m=sin(b.yaw)
   for(let j=row;j<row+sides;j++){
    const dy=points[j*3+1]-y,dz=points[j*3+2]
    attribute.setXYZ(j,x-dy*c+dz*m*a,y+b.y+dy*a+dz*m*c,b.z+dz*l)
   }
  }
  attribute.setXYZ(cap,last.x,.47+last.y,last.z)
  const start=after[0].row*3
  attribute.clearUpdateRanges()
  attribute.addUpdateRange(start,points.length-start)
  attribute.needsUpdate=true
  part.computeVertexNormals()
  last.y+=.47
  return last
 }
 return {root,update}
}
