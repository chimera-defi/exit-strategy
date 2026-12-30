import * as T from 'three'
import {TAU,prop,place,coal,red,paper,steel,brass,billboard,radial} from './art.js'
import {globe,disc,arc} from './metal.js'
import {generator} from './course.js'

const {sin,cos,PI}=Math
const teal=0x155666,sea=0x117d85,rust=0xd93920,oar=0xab5a32
const ivory=0xffdc9e,ochre=0xffb330,light=0xffdc72,ink=0x112536
const sides=[-1,1]

function rescue(b,x,y,z,r){
 for(let j=0;j<20;j++){
  const p=a=>[x+cos(a)*r,y+sin(a)*r,z]
  b.rod(p(j*TAU/20),p((j+1)*TAU/20),r*.269,j%5?red:paper,8)
 }
}
function cottage(b,kit){
 // Tidal office. Steep painted gables, timber battens and inset windows.
 const x=-13.152,y=4.833,z=-3.856
 b.box(x,2.426,z-3.878,10.421,4.804,7.764,teal)
 b.face([[x-5.22,y,z],[x+5.22,y,z],[x,y+3.18,z]],rust)
 for(const d of sides){
  const k=5.768*d
  b.box(x+k*.5,y+1.499,z-3.798,6.724,.297,8.94,ink,0,-.55*d)
  b.box(x+k*.5,y+1.516,z+.685,6.718,.278,.294,paper,0,-.55*d)
  for(let j=0;j<20;j++)b.box(x+k*.5,y+1.661,z+.371-.442*j,6.738,.108,.122,0x4d736f,0,-.55*d)
  for(let j=0;j<9;j++)b.box(x+d*5.214,2.424,z-.683-j*.779,.136,4.652,.094,sea)
  for(let j=0;j<4;j++)b.box(x+d*(2.217+j*.855),2.507,z+.062,.088,4.348,.135,ivory)
  const u=x+d*3.517
  b.box(u,2.356,z+.164,2.802,3.586,.222,brass)
  b.box(u,2.364,z+.306,2.709,3.352,.109,coal)
  for(const a of sides)for(const h of sides)b.box(u+a*.61,2.447+h*.707,z+.372,1.088,1.25,.109,h<0?0xf9aa53:ivory)
  kit.glow(u,2.509,z+.496,1.315,light)
 }
 b.box(x,1.606,z+.228,2.31,3.017,.301,paper)
 b.box(x,1.554,z+.433,2.01,2.911,.172,red)
 disc(b,x,2.137,z+.573,.602,.16,brass)
 disc(b,x,2.137,z+.696,.454,.119,ink)
 disc(b,x+.6,1.281,z+.651,.105,.172,light)
 b.box(x,4.642,z+.09,10.807,.318,.498,ivory)
 kit.sign('TIDES & TOURS','#0d3644','#fff0ad',5.642,.958,x,4.482,z+.381,{style:'beacon'})
 b.box(x-2.89,6.836,z-4.952,1.159,4.609,1.418,rust)
 b.box(x-2.89,9.133,z-4.952,1.416,.289,1.722,paper)
 rescue(b,x,6.113,z+.171,.605)
 const p=-20.51
 b.box(p,1.843,-1.659,3.963,3.526,.29,teal)
 kit.print(5,3.119,3.119,p,1.857,-1.481)
 for(const s of sides)b.cap(p+1.779*s,0,-1.435,.138,3.754,oar,10)
}
function moorings(b){
 const random=generator(3758)
 // Cypress pilings on the seaward end with looped hemp line.
 for(const d of sides){
  for(let i=0;i<6;i++){
   const x=d*(3.627+3.932*i)
   b.cap(x,.074,-.5,.251,1.472,oar,9,.203)
   for(const j of [1.046,1.178,1.279])b.cap(x,j,-.5,.251,.082,ivory,9)
   b.cap(x,1.485,-.5,.216,.147,coal,9)
   if(i<5)arc(b,t=>[x+d*3.932*t,1.218-2.72*t*(1-t),-.48],8,.063,0xd3985e)
  }
  for(let j=0;j<5;j++){
   const z=-2.105-j*4.11
   b.cap(d*23.13,.05,z,.419,1.625,oar)
  }
 }
 for(let i=0;i<4;i++){
  const x=-9.621-1.534*(i%3),y=i===3?1.57:.13
  b.box(x,y+.697,-1.995,1.389,1.391,1.246,0xc58244)
  for(const k of sides)b.box(x+k*.59,y+.691,-1.34,.135,1.42,.107,brass)
  b.box(x,y+.689,-1.344,.156,1.729,.147,ivory,0,PI/4)
 }
 for(let i=0;i<66;i++){
  const a=TAU*random(),r=5.27+random()*2.94
  const x=r*sin(a),z=-10+r*cos(a)
  if(z> -4&&Math.abs(x)<4.2)continue
  const h=.68+random()*1.08
  globe(b,x,.131,z,h*.911,h*.753,h,[0x485261,0x81716a,0x655350,0x3f4757][i%4],6,3,true)
 }
}
function inlet(root,b){
 const x=14.686,z=-10.81
 b.box(x,.085,z,14.712,.082,14.695,sea)
 for(const d of sides){
  b.box(x+d*7.26,.144,z,.251,.126,14.81,oar)
  b.box(x,.144,z+d*7.28,14.561,.122,.292,oar)
 }
 const ripple=prop('The incoming tide')
 const rng=generator(523)
 for(let i=0;i<92;i++){
  ripple.box(rng()*12.1-6.05,.023+i*.00041,rng()*13.38-6.69,.359+rng()*1.34,.009,.048+rng()*.077,i%3?0x4ab7ae:0xccedcf,.04)
 }
 const wake=place(root,ripple.finish(),x,.124,z)
 const skiff=prop('Little red pilot boat')
 // Carvel planking and a swept bow around the wheelhouse.
 const yard=(q,level)=>{
  const w=[1.168,1.431,1.57,1.703][level],y=[-.32,.392,.518,1.33][level]
  return [w*sin(q)*(.98-.179*cos(q)),y+.379*Math.max(0,cos(q))**4,(3.41+.292*level)*cos(q)]
 }
 for(let j=0;j<20;j++){
  const a=j*TAU/20,d=(j+1)*TAU/20
  for(let l=0;l<3;l++)skiff.face([yard(a,l),yard(d,l),yard(d,l+1),yard(a,l+1)],[ink,paper,red][l])
  skiff.face([[0,1.287,0],yard(a,3),yard(d,3)],ivory)
  skiff.rod(yard(a,3),yard(d,3),.084,steel)
 }
 skiff.box(0,2.351,-.309,2.395,2.126,2.54,paper)
 skiff.box(0,2.708,-.322,2.484,.998,2.66,teal)
 skiff.box(0,3.456,-.405,2.988,.207,3.081,red)
 for(const d of sides){
  skiff.box(d*1.196,2.685,.968,.109,1.064,.112,brass)
  skiff.cap(1.255*d,3.562,.87,.146,.231,d>0?0x23be83:0xff693d,9)
  for(const z of [-1.57,-.27,.971])skiff.box(1.22*d,2.67,z,.193,1.214,.172,ivory)
  for(const z of [-.924,1.386])globe(skiff,d*1.642,.547,z,.298,.492,.371,coal)
 }
 skiff.cap(0,3.54,-.437,.106,4.522,ivory)
 skiff.cap(0,8.008,-.437,.198,.355,brass)
 skiff.face([[0,7.99,-.437],[0,6.835,-.437],[-2.65,7.43,-.437]],red)
 skiff.face([[-2.65,7.43,-.437],[0,6.835,-.437],[0,7.99,-.437]],red)
 skiff.cap(0,1.373,-2.496,.535,2.625,ink)
 skiff.cap(0,3.134,-2.496,.549,.548,rust)
 rescue(skiff,0,1.904,1.081,.427)
 const boat=place(root,skiff.finish(),x,.268,z,-.936)
 return t=>{
  boat.position.y=.252+.078*cos(t*1.419)
  boat.rotation.set(.052*sin(1.419*t),-.953+.054*cos(.417*t),.072*cos(1.78*t),'YXZ')
  wake.position.z=z+.259*sin(.88*t)
  wake.position.x=x+.258*cos(.519*t)
 }
}

function optic(root,b){
 // A rotating Fresnel assembly sweeps the water. Light falls off along
 // the shaft, so a glimpse of the lens is brighter than its reflection.
 const z=-10
 b.cap(0,20.073,z,3.174,.626,steel,28,4.307)
 b.cap(0,20.681,z,4.314,.337,ink,32)
 for(const h of [21.636,22.26])arc(b,t=>[4.092*sin(t*TAU),h,z+4.092*cos(t*TAU)],32,.082,brass,5)
 for(let i=0;i<24;i++){
  const a=i*TAU/24
  b.cap(4.09*sin(a),20.987,z+4.09*cos(a),.068,1.321,coal,6)
  if(i%2===0)b.cap(2.545*sin(a),20.895,z+2.545*cos(a),.131,3.629,steel,8)
 }
 b.cap(0,21.009,z,1.524,3.59,ivory,20)
 for(let j=0;j<9;j++)b.cap(0,21.181+j*.37,z,1.807,.28,j%2?light:0xffb145,20,1.489)
 b.cap(0,24.452,z,3.128,.321,coal,28)
 b.cap(0,24.74,z,3.399,2.232,rust,28,.477)
 b.cap(0,26.904,z,.578,.398,brass,12)
 b.cap(0,27.22,z,.112,2.285,coal)
 globe(b,0,29.514,z,.268,.268,.268,paper)
 const lamp=place(root,new T.Group(),0,22.93,z)
 const glow=place(lamp,billboard(radial(0xffda73,.88,true),0,0,0,6),0,0,2.715)
 const beam=new T.CylinderGeometry(4.246,.788,22,28,1,true)
 beam.translate(0,11,0);beam.rotateX(PI/2)
 const ray=new T.Mesh(beam,new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`
   varying float distanceFromLamp;
   void main(){
    distanceFromLamp=uv.y;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying float distanceFromLamp;
   void main(){
    float s=1.-distanceFromLamp;
    gl_FragColor=vec4(1.,.817,.453,.32*s*s);
   }`
 }))
 ray.name='Beacon beam'
 place(lamp,ray,0,0,1.46)
 return t=>{
  lamp.rotation.y=t*1.14
  glow.scale.setScalar(5.771+10.238*Math.max(0,cos(t*1.14))**12)
 }
}
export function beacon(root,b,kit){
 moorings(b)
 cottage(b,kit)
 const boat=inlet(root,b),lamp=optic(root,b)
 // Round the stepped granite foundations into a striped tapered tower.
 const z=-10
 b.cap(0,.01,z,6.35,1.57,steel,28,5.721)
 for(let i=0;i<5;i++){
  const y=1.542+i*3.747,r=4.923-i*.44
  b.cap(0,y,z,r,3.763,i%2?rust:paper,28,r-.44)
  b.cap(0,y,z,r+.039,.142,i%2?0xa3301b:0xc9a584,28,r+.024)
  for(const a of [0,PI/2,-PI/2,PI]){
   if(!i&&!a)continue
   const c=cos(a),s=sin(a)
   const frame=(u,h,w,height,d,color)=>{
    b.box(s*(r+d),y+h,z+c*(r+d),w,height,u,color,a)
   }
   frame(.386,1.824,1.233,2.053,-.214,ink)
   frame(.143,1.862,1.01,1.827,.051,0xffac50)
   frame(.076,1.849,.072,1.893,.147,teal)
   frame(.093,2.107,1.086,.084,.162,teal)
   frame(.683,.735,1.41,.148,-.007,steel)
   kit.glow(s*(r+.173),y+1.65,z+c*(r+.173),.82,light)
  }
 }
 for(let j=0;j<8;j++){
  const y=(j+1)*.201
  b.box(0,y*.5,-.584-.303*j-1.153,3.449-.069*j,y,2.56,j%2?oar:ivory)
 }
 b.box(0,2.875,-5.34,2.596,3.589,1.22,ink)
 b.box(0,3.051,-4.705,2.177,3.189,.23,red)
 disc(b,0,3.62,-4.55,.662,.167,brass)
 disc(b,0,3.62,-4.443,.526,.117,teal)
 disc(b,.685,2.453,-4.527,.103,.155,ivory)
 for(const d of sides){
  const x=d*5.303
  b.cap(x,.053,-2.14,.167,5.718,oar,10)
  b.cap(x,5.698,-2.14,.276,.257,brass,10)
  b.cap(x,5.951,-2.14,.209,.591,paper,10,.149)
  kit.glow(x,6.144,-1.876,1.357,0xffbf4f)
  rescue(b,x,2.366,-1.821,.768)
 }
 kit.sign('BEACON WHARF','#073753','#ffecbc',11.61,1.76,0,5.063,-1.955,{style:'beacon'})
 return t=>{boat(t);lamp(t)}
}
