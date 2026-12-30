import * as T from 'three'
import {clamp} from './course.js'
import {stride,life,depth} from './tread.js'
import {strikeHeight} from './buyout.js'

// One strip per wheel or extinguisher. Single draws for all tracks and
// all luminous trails, with a soft edge and a bright centre for thrust.
function painter(scene,lit,capacity){
 const geo=new T.BufferGeometry(),vertices=capacity*4
 const xyz=new T.BufferAttribute(new Float32Array(vertices*3),3)
 const attrs=new T.BufferAttribute(new Float32Array(vertices*3),3)
 xyz.setUsage(T.DynamicDrawUsage);attrs.setUsage(T.DynamicDrawUsage)
 geo.setAttribute('position',xyz);geo.setAttribute('ink',attrs)
 const order=[]
 for(let j=0;j<vertices;j+=4)order.push(j,j+1,j+2,j+2,j+3,j)
 geo.setIndex(order)
 const material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,
  blending:lit?T.AdditiveBlending:T.NormalBlending,
  polygonOffset:!lit,polygonOffsetFactor:-1,polygonOffsetUnits:-2,
  vertexShader:`attribute vec3 ink;
   varying vec3 vInk;
   void main(){
    vInk=ink;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:lit?`varying vec3 vInk;
   void main(){
    float u=abs(vInk.x),k=vInk.y;
    float hot=1.-smoothstep(.0,.32,u);
    vec3 stream=mix(vec3(.122,.689,1.),vec3(1.,.352,.083),vInk.z);
    gl_FragColor=vec4(stream+.35*hot,k*(.36*(1.-u*u)+.64*hot));
   }`:`varying vec3 vInk;
   void main(){
    float u=abs(vInk.x),edge=1.-smoothstep(.57,1.,u);
    float band=1.-.33*smoothstep(.72,.93,cos(vInk.x*24.));
    gl_FragColor=vec4(.019,.028,.049,vInk.y*edge*band);
   }`
 })
 material.forceSinglePass=true
 const mesh=new T.Mesh(geo,material)
 mesh.name=lit?'Afterburn':'Caster marks'
 mesh.frustumCulled=false;mesh.visible=false
 scene.add(mesh)
 let n=0
 function pair(p,side,alpha,width,z,hue,burn){
  for(const a of [-1,1]){
   const span=side*(burn?.247:.5)+a*width
   let x0=span,z0=z,y
   if(burn){
    const h=1.109-.21*(z-.692)+a*width*.45
    const l=span*p.sz+h*p.cz
    x0=span*p.cz-h*p.sz
    z0=l*p.sp+z*p.cp
    y=p.y+.018+p.lift+l*p.cp-z*p.sp
   }
   const x=p.x+p.c*x0+p.q*z0,s=p.s+p.q*x0-p.c*z0
   if(!burn)y=strikeHeight(x,s)+.026
   xyz.setXYZ(n,x,y,-s)
   attrs.setXYZ(n,a,alpha,hue)
   n++
  }
 }
 function paint(a,b,side,strength,aa,ab,width,z,hue=0,burn=false){
  if(strength<=0)return
  pair(a,side,aa*strength,width,z,hue,burn)
  pair(b,side,ab*strength,width,z,hue,burn)
 }
 function flush(){
  mesh.visible=!!n
  if(n){
   geo.setDrawRange(0,n*1.5)
   for(const a of [xyz,attrs]){
    a.clearUpdateRanges();a.addUpdateRange(0,n*3);a.needsUpdate=true
   }
   n=0
  }
 }
 return {paint,flush}
}

export function streaks(scene){
 const tracks=painter(scene,false,depth*2)
 const beams=painter(scene,true,64)
 return (g,extra,reduce)=>{
  const path=g.trail
  const n=path?.length??0
  const index=Math.floor(g.tick/stride)-1
  for(let i=0;i<n-1;i++){
   const k=(index+depth-i)%depth
   const p=path[k],q=path[k?k-1:depth-1]
   if(!q||!p||p.tick-q.tick!==stride)continue
   const age=g.time-p.t+extra
   if(age>life)break
   const skating=p.skid&&q.skid
   if(!skating&&(reduce||age>.31))continue
   const alpha=clamp((life-age)*.86)*.81
   for(const side of [-1,1]){
    if(skating){
     tracks.paint(p,q,side,alpha,p.skid,q.skid,.081,.27)
     if(!reduce&&age<.41){
      const amount=clamp(1-age/.41)
      beams.paint(p,q,side,amount,p.charge,q.charge,.114,.27,1)
     }
    }
    if(!reduce&&age<.307&&Math.max(p.jet,q.jet)>.21){
     const u=clamp(1-age/.307)
     const turn=p.turn||q.turn
     const pow=turn?1.16:p.swing>.25?1.06:.68
     beams.paint(p,q,side,u*u*pow,p.jet,q.jet,.115*u+.026,.786,0,true)
    }
   }
  }
  tracks.flush();beams.flush()
 }
}
