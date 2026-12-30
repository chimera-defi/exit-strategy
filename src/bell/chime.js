import * as T from 'three'
import {group,pivot,mat,oval,torus,rod,tube,patch,navy,indigo,lagoon,teal,
 coral,oxblood,cream,brass,gold,butter,white} from './kit.js'

const {sin,cos,PI,exp,max,min}=Math,turn=2*PI
const edge=mat(butter,.225,.48),brassware=mat(gold,.27,.54)
const bronze=mat(brass,.328,.51),nightBlue=mat(navy,.4,.18),patina=mat(lagoon,.36,.33)
const azur=mat(teal,.272,.16),red=mat(coral,.31,.16)
const hoop=(r,a,z)=>[r*sin(a),r*cos(a),z]
const point=(r,y,a)=>[r*sin(a),y,r*cos(a)]

// Follow the cast shoulder, the flared lip, and the inside wall back up.
// The lip is thick enough to read in the shot looking up from the chairs.
const body=[
 [0,16.9,brass],[3.25,16.64,brass],[3.84,16.39,butter],[4.12,16.13,gold],
 [4.23,15.95,brass],[4.26,15.74,indigo],[4.35,15.65,teal],[4.37,15.28,lagoon],
 [4.54,15.19,brass],[4.69,15.11,butter],[4.71,14.95,gold],[4.63,14.83,brass],
 [4.82,14.23,0xd58425],[5.16,13.43,gold],[5.66,12.58,0xffd768],[6.3,11.86,0xf5ab33],
 [7.03,11.34,brass],[7.9,10.96,0x985121],[8.49,10.84,brass],[8.65,10.74,butter],
 [8.78,10.57,gold],[8.85,10.22,brass],[8.82,10.11,indigo],[8.81,9.78,lagoon],
 [9.07,9.68,0x673a2a],[9.25,9.61,butter],[9.35,9.4,gold],[9.25,9.19,brass],
 [9.03,9.09,0xffdb72],[8.43,9.11,0xf69a21],[8.31,9.18,0x6a2c20],
 [7.91,9.45,0xa55719],[6.82,9.87,0xff9d29],[6,10.32,0xc96a23],
 [5.13,11.05,0x7d3525],[4.25,12.12,0x592036],[3.53,13.57,0x361b29],
 [3.41,14.62,indigo],[.04,14.8,indigo]]
function casting(bell){
 const base=16
 patch(bell,80,body.length-1,(u,v)=>{
  const [radius,y,c]=body[Math.round(v*(body.length-1))]
  return [...point(radius||.04,y-base,turn*u),c]
 },mat(0xffffff,.29,.45),true)
 // A relief of little sunbursts follows the bell's sound bow.
 for(let i=0;i<32;i++){
  const a=i*turn/32
  const bloom=group(bell,point(5.58,12.85-base,a),[.535,a,0,'YXZ'])
  oval(bloom,[0,0,.03],[.236,.368,.123],i%4?bronze:patina,[0,0,PI/4],8,5)
  oval(bloom,[0,0,.048],[.236,.368,.121],i%4?edge:azur,[0,0,-PI/4],8,5)
  const chain=[point(4.716,14.93-base,a-.085),point(5.19,13.58-base,a-.047),
   point(5.635,12.68-base,a),point(5.19,13.58-base,a+.047),point(4.716,14.93-base,a+.085)]
  tube(bell,chain,.057,edge,5,8)
 }
 for(const s of [-1,1]){
  rod(bell,[s*3.1,-.38,0],[s*6.37,-.38,0],.46,.46,bronze)
  rod(bell,[s*5.61,-.38,0],[s*6.04,-.38,0],.76,.76,nightBlue)
 }
}

// The direction of each petal follows the dome under the shoulder.
// Twelve folds and a dark rim close the little skylight into the lift bag.
function crown(root){
 const stud=mat(0xffcc62,.265,.527)
 rod(root,[0,13.62,0],[0,14.61,0],2.65,3.54,nightBlue,44)
 for(const [y,r,d,m] of [[13.54,.87,.183,bronze],[13.62,2.32,.08,edge],
  [13.66,2.68,.145,brassware],[14.12,3.116,.118,bronze]]){
  torus(root,[0,y,0],r,d,m,[PI/2,0,0],7,40)
 }
 for(let i=0;i<12;i++){
  const g=group(root,null,[0,turn*i/12,0])
  oval(g,[0,13.577,1.56],[.246,.132,.543],i%3?stud:azur,null,9,5)
  rod(g,[0,13.62,2.17],[0,13.62,1.17],.016,.046,nightBlue,5)
 }
 rod(root,[0,13.11,0],[0,13.6,0],.54,.86,bronze,20)
 for(const s of [-1,1]){
  oval(root,[6.037*s,15.637,0],[.585,.64,.67],brassware,null,14,9)
  oval(root,[6.033*s,15.638,.579],[.354,.361,.209],nightBlue,null,12,7)
  oval(root,[6.033*s,15.638,.752],[.16,.16,.115],edge,null,9,4)
  for(const z of [-1,1]){
   const at=[s*10.968,10.64,.728*z]
   oval(root,at,[.265,.28,.284],brassware,null,8,6)
  }
 }
}

function hanger(root){
 for(const s of [-1,1]){
  // Twin tension cables end in swivel yokes. A thin enamel line gives
  // the brass a sharp edge against both the fog and the blue water.
  const a=[s*10.97,9.25,0],b=[s*10.97,18.44,0]
  for(const z of [-1,1]){
   const anchor=[b[0],b[1],z*4.68]
   rod(root,a,anchor,.159,.178,bronze,9)
   rod(root,[s*10.82,9.36,0],[s*10.82,18.44,z*4.66],.055,.055,edge,6)
   rod(root,[s*6.14,15.62,0],[s*6.66,17.78,z*3.12],.21,.22,bronze,8)
   rod(root,[s*10.97,10.62,z*.71],[s*6.1,15.63,z*.21],.157,.19,nightBlue,9)
  }
  oval(root,a,[.686,.798,.576],nightBlue,null,16,8)
  torus(root,[a[0],a[1],.46],.412,.104,brassware)
  oval(root,[a[0],a[1],.49],[.269,.269,.18],azur,null,9,5)
 }
}

// A round marquee stays outside all four corners of the twenty-by-sixteen
// flight lane. Its outward pointing pennants are real folded triangles.
const begin=.87,end=turn-begin,radius=14.1
function victory(root){
 const rail=(r,z)=>Array.from({length:53},(_,i)=>hoop(r,begin+(end-begin)*i/52,z))
 for(const z of [-.366,.366])tube(root,rail(radius,z),.179,brassware,7,92)
 tube(root,rail(radius-.19,0),.122,patina,6,92)
 tube(root,rail(radius+.21,0),.107,nightBlue,6,92)
 for(let i=0;i<=36;i++){
  const a=begin+(end-begin)*i/36
  const post=group(root,hoop(radius,a,0),[0,0,-a])
  rod(post,[0,0,-.466],[0,0,.466],.231,.231,i%3?bronze:nightBlue,8)
  if(i%3)continue
  const c=[teal,coral,gold][i/3%3]
  patch(post,6,2,(u,v)=>[.47*(1-v*.987)*cos(u*turn),.23+1.54*v,.205*sin(u*turn)*(1-.9*v),v===.5?c:butter],mat(0xffffff,.356,.24),true)
 }
}

// The guiding lights around the gate share
// one instanced draw. Two waves run from the strike to the crown.
function bulbs(root,night){
 const n=96
 const bulb=new T.SphereGeometry(.227,8,5)
 const lamp=new T.MeshBasicMaterial({toneMapped:false})
 const phase={value:0},ring={value:-1}
 lamp.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{marqueeHour:night,marqueeTime:phase,marqueeRing:ring})
  shader.vertexShader='varying float lampIndex;\n'+shader.vertexShader.replace(
   '#include <begin_vertex>', '#include <begin_vertex>\n lampIndex=float(gl_InstanceID);')
  shader.fragmentShader='varying float lampIndex; uniform float marqueeHour,marqueeTime,marqueeRing;\n'+shader.fragmentShader.replace(
   '#include <color_fragment>',`
   float k=abs(lampIndex-47.5)/47.5;
   float hot=pow(.5+.5*cos(k*43.-marqueeTime*5.),5.);
   float t=marqueeRing-k*.43;
   float wave=step(0.,t)*exp(-max(0.,t)*.94)*(.46+.54*cos(t*13.));
   vec3 tint=mix(vec3(1.,.51,.091),vec3(1.,.94,.691),hot+.22);
   diffuseColor.rgb=mix(tint,vec3(.11,1.,.92),smoothstep(.06,.45,wave));
   diffuseColor.rgb*=.79+.31*marqueeHour+.42*hot+.5*wave;
   `)
 }
 const lights=new T.InstancedMesh(bulb,lamp,n)
 lights.name='The opening call'
 for(let i=0;i<n;i++){
  const a=begin+(end-begin)*(i+.5)/n
  lights.setMatrixAt(i,new T.Matrix4().makeTranslation(...hoop(radius,a,.544)))
 }
 root.add(lights)
 // The lamp glass and a soft, camera-facing reflection pulse in unison.
 const sheen=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
  uniforms:{hour:night,clock:phase,ring},depthWrite:false,transparent:true,blending:T.AdditiveBlending,
  vertexShader:`
   varying vec2 local;
   uniform float hour,clock,ring;
   varying float flash;
   void main(){
    float k=abs(float(gl_InstanceID)-47.5)/47.5;
    float t=ring-k*.43;
    float rush=step(0.,t)*exp(-max(0.,t)*.94)*(.46+.54*cos(t*13.));
    float glow=pow(.5+.5*cos(k*43.-clock*5.),5.);
    vec4 p=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
    p.xy+=position.xy*(1.34+.85*hour+2.17*rush);
    p.z+=.112;
    gl_Position=projectionMatrix*p;
    local=uv-.5;
    flash=.124+.35*glow+.56*hour+.95*rush;
   }`,
  fragmentShader:`
   varying vec2 local;
   varying float flash;
   void main(){
    float halo=max(0.,1.-2.*length(local));
    gl_FragColor=vec4(mix(vec3(1.,.51,.155),vec3(.18,1.,.74),smoothstep(.88,1.64,flash)),pow(halo,2.6)*flash);
   }`
 }),n)
 sheen.name='Harbour glints'
 sheen.instanceMatrix=lights.instanceMatrix
 root.add(sheen)
 return (time,after)=>{phase.value=time;ring.value=after}
}

function striker(clapper){
 const l=8.52
 rod(clapper,[0,-l+1.2,0],[0,.13,0],.248,.433,bronze,16)
 for(const y of [2.4,5.46,6.61,6.94,7.27]){
  rod(clapper,[0,-l+y,0],[0,-l+y+.226,0],.39,.386,edge,16)
 }
 const heart=group(clapper,[0,-l,0],null,'Striker centre')
 oval(heart,[0,0,0],[1.866,1.86,1.866],brassware,null,40,22)
 for(const y of [-.62,.62])torus(heart,[0,y,0],1.756,.084,edge,[PI/2,0,0],8,42)
 torus(heart,[0,0,1.631],.878,.102,patina,null,8,36)
 oval(heart,[0,0,1.784],[.83,.83,.225],red,null,24,10)
 torus(heart,[0,0,1.932],.48,.076,edge,null,7,26)
 oval(heart,[0,0,1.984],[.424,.424,.13],edge,null,14,9)
}

export function chime(parent,night){
 const bell=pivot(parent,[0,16,0],'Bronze • thirty-two suns')
 const clapper=pivot(parent,[0,8.52,0],'Pendulum')
 casting(bell)
 hanger(parent)
 crown(parent)
 victory(parent)
 rod(parent,[0,8.52,0],[0,15.2,0],.452,.564,bronze,16)
 rod(parent,[-.76,8.52,0],[.76,8.52,0],.435,.435,brassware,16)
 striker(clapper)
 const flash=bulbs(parent,night)
 return (time,ring)=>{
  const t=max(0,ring)
  const rush=min(1,t/.15)
  const away=sin(rush*PI*.5)
  const back=max(0,t-.86)
  const sweep=1.358*away*cos(3.21*back)*exp(-1.36*back)
  // Under +Y, positive pitch sends the bottom of the rod towards -Z.
  clapper.rotation.x=sweep
  bell.rotation.x=.078*exp(-.845*t)*sin(9.38*t)
  flash(time,ring)
 }
}
