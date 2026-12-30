import * as T from 'three'
import {ease} from './motion.js'

// Each pulse follows a different waterline cut through the tilted whale.
// X, Z, strike phase, lifetime, sheet height, radial throw, number of fans.
const strikes=[
 [20.6,-1.9,.068,.228,5.6,6.6,11],
 [21.6,-1.45,.124,.264,8.5,9.3,15],
 [24,-.64,.211,.207,5,7.3,9],
 [-26.1,2.1,.753,.229,9.1,9.5,13],
 [-21.8,1.4,.807,.192,12.6,10.5,17],
 [-20.3,.52,.887,.111,5.3,7.7,10]
]
const tau=Math.PI*2
const attribute=(array,n)=>new T.Float32BufferAttribute(array,n)
const color=`
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
`
const sea=`
 uniform float phase,clock,night;
 uniform sampler2D grain;
 vec3 foam(float white){
  return mix(mix(vec3(.016,.44,.54),vec3(.014,.24,.46),night),
   mix(vec3(1.,.992,.91),vec3(.77,.96,1.),night),white);
 }
`
function grid(w,h,vertex){
 const id=[],p=[]
 for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
  const a=j*(w+1)+i,b=a+w+1
  if(j<h&&i<w)id.push(a,b,a+1,b,b+1,a+1)
  p.push(...vertex(i/w,j/h))
 }
 const g=new T.BufferGeometry()
 g.setIndex(id)
 g.setAttribute('position',attribute(p,3))
 return g
}

// Soft projection with a cigar body, spreading pectorals, notched flukes.
// Use the pitch to foreshorten the silhouette as the nose dives.
const shade=`
 uniform float height,stretch,density;
 varying vec2 p;
 float ink(vec2 v,vec2 size,float blur){
  return 1.-smoothstep(1.-blur,1.+blur,length(v/size));
 }
 void main(){
  vec2 q=vec2(p.x/stretch,abs(p.y));
  float blur=.18+.24*height;
  float a=ink(q+vec2(4.,0.),vec2(8.7,3.54),blur);
  a=max(a,ink(q-vec2(3.4,0.),vec2(7.5,2.22),blur));
  a=max(a,ink(vec2(q.x-9.-.47*q.y,q.y-2.27),vec2(1.43,2.66),blur+.18));
  a=max(a,ink(vec2(q.x+6.-.76*q.y,q.y-4.1),vec2(1.56,4.46),blur+.18));
  gl_FragColor=vec4(.001,.009,.031,a*density);
  ${color}
 }
`

// A pair of broken capillary rings leads the eruption. Ripples propagate
// even after the last sheet of water has fallen back into the bay.
const swell=`
 uniform float age,power,clock;
 varying vec2 p;
 varying float crest;
 void main(){
  p=position.xz;
  float r=length(p);
  float d=r-age*32.;
  float swell=sin(d*2.7+.58*sin(p.y+clock*2.6)+.45*cos(p.x*1.35));
  crest=pow(.5+.5*swell,4.)*(1.-smoothstep(1.,6.,abs(d)));
  vec3 v=position;
  v.y=.053+power*crest*(.15+.46*smoothstep(-.02,.06,age));
  gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);
 }
`
const wake=sea+`
 uniform float age,power;
 varying vec2 p;
 varying float crest;
 void main(){
  vec2 st=p*.059;
  vec3 a=texture2D(grain,st+vec2(-.063,.046)*clock).rgb;
  vec3 b=texture2D(grain,st*vec2(2.2,4.7)+a.xy*.045+.058*clock).rgb;
  float r=length(p)+(a.r-.5)*.81+(b.g-.5)*.46;
  float d=r-age*32.;
  float edge=smoothstep(.15,.82,crest+.38*(b.r-.5));
  float signal=abs(r-(4.8+30.*age));
  float rings=min(signal,abs(signal-1.6));
  edge=max(edge,(1.-smoothstep(.06,.38,rings))*(1.-smoothstep(.04,.16,age))*(.36+.7*a.b));
  float wash=(1.-smoothstep(.5,5.7,d))*smoothstep(-.038,.052,age);
  float fizz=smoothstep(.4,.83,.54*a.b+.46*b.g);
  float surf=wash*(.19+fizz*.81);
  float pre=(1.-smoothstep(2.,5.,r))*(1.-smoothstep(.015,.05,age))*fizz;
  float alpha=max(pre,max(edge,surf))*(1.-smoothstep(12.,16.,r))*power;
  gl_FragColor=vec4(foam(clamp(.12+.72*fizz+.52*edge,0.,1.)),alpha);
  ${color}
 }
`

// Strip cross sections along ballistic arcs, turning out at the top.
// Broad low shoulders towards the viewer keep the face and hat readable.
const rise=`
 uniform float phase;
 attribute vec4 hit;
 attribute vec3 fan;
 varying vec2 uvSpray;
 varying float life,level;
 void main(){
  float h=position.y;
  level=h;
  float t=clamp((phase-hit.z)/hit.w,0.,1.);
  float arc=4.*t*(1.-t);
  float radius=1.84+t*fan.y*(.32+.68*h*h)+.91*h;
  vec2 pos=hit.xy+radius*position.xz;
  float y=fan.x*arc*h+.46*h*(1.-h)*arc;
  life=smoothstep(0.,.094,t)*(1.-smoothstep(.66,1.,t));
  uvSpray=vec2(fan.z,h-t*.28);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(pos.x,y+.048,pos.y,1.);
 }
`
const curtain=sea+`
 varying vec2 uvSpray;
 varying float life,level;
 void main(){
  vec2 v=uvSpray;
  vec3 a=texture2D(grain,v*vec2(.65,.17)).rgb;
  vec3 b=texture2D(grain,v*vec2(1.44,.81)+.046*a.gb).rgb;
  float lace=smoothstep(.22,.6,.54*b.r+.46*a.g);
  float h=level;
  float bright=clamp(.17+.51*lace+.44*a.r+.32*h,0.,1.);
  gl_FragColor=vec4(foam(bright),life*(.14+.69*lace));
  ${color}
 }
`

function sheets(rand){
 const geo=new T.BufferGeometry(),indices=[],pos=[],hits=[],fans=[]
 for(const [x,z,on,dt,height,reach,count] of strikes){
  const n=count*12
  const rays=[]
  for(let k=0;k<count;k++)rays.push([.36+.64*rand(),.56+.44*rand(),rand()])
  for(let i=0;i<=n;i++){
   const k=i/12,idx=Math.floor(k)%count,a=tau*i/n
   const c=Math.cos(a),s=Math.sin(a)
   const flare=Math.pow(Math.abs(Math.sin(k*Math.PI)),3)
   const [peak,throwR,delay]=rays[idx],prev=rays[(idx+count-1)%count]
   const front=1-.53*ease(.24,.91,s)
   const h=front*height*(.18+.08*rand()+peak*flare*(.53+.31*rand()))
   const r=reach*(.62+(.36*throwR+.13*rand())*flare)
   // Keep the first and last column coincident.
   const d=(delay+.19*prev[2])*flare
   for(let j=0;j<=6;j++){
    const l=pos.length/3
    if(i<n&&j<6)indices.push(l,l+1,l+7,l+1,l+8,l+7)
    pos.push(c,j/6,s)
    hits.push(x,z,on+.09*dt*d,dt*(1.-.096*d))
    fans.push(i%12?h:front*height*.22,r,4*i/n)
   }
  }
 }
 geo.setAttribute('position',attribute(pos,3))
 geo.setAttribute('hit',attribute(hits,4))
 geo.setAttribute('fan',attribute(fans,3))
 geo.setIndex(indices)
 geo.boundingSphere=new T.Sphere(new T.Vector3(),44)
 return geo
}

// View-aligned pearls with projected velocity. One instanced draw includes
// rising bubbles, flecks thrown from the lips and late crowns of spindrift.
const cast=`
 uniform float phase;
 attribute vec4 origin,spray;
 varying vec2 uvDrop;
 varying float fade,bubble;
 void main(){
  float t=clamp((phase-origin.z)/origin.w,0.,1.);
  bubble=step(spray.w,0.);
  uvDrop=position.xy;
  float arc=4.*t*(1.-t);
  float r=mix(.18+.82*t,.97+.03*t,bubble);
  vec2 p=origin.xy+r*spray.xy;
  float y=.066+spray.z*arc;
  vec4 eye=modelViewMatrix*vec4(p.x,y,p.y,1.);
  vec2 vel=(modelViewMatrix*vec4(.82*spray.x,4.*spray.z*(1.-2.*t),.82*spray.y,0.)).xy;
  float speed=length(vel);
  vec2 dir=speed<.001?vec2(0.,1.):vel/speed;
  float scale=abs(spray.w)*smoothstep(0.,.17,arc);
  eye.xy+=scale*(dir*uvDrop.y*(1.+(1.-bubble)*min(2.2,speed*.08))+vec2(dir.y,-dir.x)*uvDrop.x);
  fade=smoothstep(.0,.32,arc);
  gl_Position=projectionMatrix*eye;
 }
`
const pearl=sea+`
 varying vec2 uvDrop;
 varying float fade,bubble;
 void main(){
  float r=length(uvDrop);
  float glint=1.-smoothstep(.06,.38,length(uvDrop-vec2(-.26,.36)));
  float edge=smoothstep(.52,.89,r);
  float alpha=(1.-smoothstep(.79,1.,r))*fade*(1.-.7*bubble*(1.-edge)*(1.-glint));
  gl_FragColor=vec4(foam(.66+.26*edge)+glint*.75,alpha);
  ${color}
 }
`
function beads(rand){
 const geo=new T.InstancedBufferGeometry()
 geo.setAttribute('position',attribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3))
 geo.setIndex([0,1,2,2,1,3])
 const hits=[],drops=[]
 for(const [x,z,on,dt,height,reach,n] of strikes){
  for(let j=0;j<n*9;j++){
   const a=tau*rand(),r=reach*(.53+.81*rand())
   const h=height*(.23+1.12*rand())*(1.-.46*ease(.26,.9,Math.sin(a)))
   hits.push(x,z,on+rand()*.16*dt,dt*(.31+.64*Math.sqrt(h/height)))
   drops.push(r*Math.cos(a),r*Math.sin(a),h,.041+.118*rand()**3)
  }
 }
 for(let j=0;j<90;j++){
  const a=tau*rand(),r=4.4*Math.sqrt(rand())
  hits.push(20.3,-1.7,-.05+rand()*.16,.033+.061*rand())
  drops.push(r*Math.cos(a),r*Math.sin(a),.04+.48*rand(),-.09-.21*rand())
 }
 geo.instanceCount=hits.length/4
 geo.setAttribute('origin',new T.InstancedBufferAttribute(new Float32Array(hits),4))
 geo.setAttribute('spray',new T.InstancedBufferAttribute(new Float32Array(drops),4))
 geo.boundingSphere=new T.Sphere(new T.Vector3(),46)
 return geo
}

export function surface(night){
 const root=new T.Group()
 let seed=812
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const grain=new T.DataTexture(Uint8Array.from({length:64*64*4},()=>256*rand()),64,64)
 grain.wrapS=grain.wrapT=T.RepeatWrapping
 grain.minFilter=T.LinearMipmapLinearFilter
 grain.magFilter=T.LinearFilter
 grain.generateMipmaps=true
 grain.needsUpdate=true
 const phase={value:0},clock={value:0}
 function add(geometry,vertexShader,fragmentShader,order,extra={}){
  const material=new T.ShaderMaterial({
   uniforms:{phase,clock,night,grain:{value:grain},...extra},vertexShader,fragmentShader,
   transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true
  })
  const mesh=new T.Mesh(geometry,material)
  mesh.renderOrder=order
  root.add(mesh)
  return mesh
 }
 const density={value:0},height={value:0},stretch={value:1}
 const shadow=add(grid(1,1,(i,j)=>[42*i-21,0,26*j-13]),`
  varying vec2 p;
  void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,shade,1,{density,height,stretch})
 const pond=grid(72,34,(i,j)=>[16*j*Math.cos(tau*i),0,16*j*Math.sin(tau*i)])
 function ring(x,z){
  const age={value:0},power={value:0}
  const mesh=add(pond,swell,wake,2,{age,power})
  mesh.position.set(x,0,z)
  return (a,p)=>{age.value=a;power.value=p;mesh.visible=p>0}
 }
 const launch=ring(21.3,-1.42),returning=ring(-22.8,1.48)
 const splash=add(sheets(rand),rise,curtain,3)
 const drops=add(beads(rand),cast,pearl,4)
 function update(u,time,pose){
  phase.value=u
  clock.value=time
  shadow.position.set(pose.x,.036,pose.z)
  shadow.rotation.y=pose.yaw
  height.value=ease(0,16,pose.y)
  stretch.value=Math.cos(pose.pitch)
  density.value=(.74-.18*height.value)*ease(-9,0,pose.y)
  shadow.visible=density.value>0
  launch(u-.053,1-ease(.36,.58,u))
  returning(u-.745,ease(.738,.77,u)*(1-ease(.94,1,u)))
  splash.visible=(u>.068&&u<.418)||(u>.753&&u<1)
  drops.visible=u<.45||(u>.753&&u<1)
 }
 return {root,update}
}
