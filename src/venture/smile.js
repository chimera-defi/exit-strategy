import * as T from 'three'
import {group,mat,patch,tube,oval} from '../ride/kit.js'
import {joint,gold,gilt,tau,sin,cos,abs,max,smooth} from '../rival/shape.js'

const ivory=0xfffaeb,chin=0xd6e8ed,lip=0x932c42,back=0x122547
const enamel=mat(ivory,.34),shade=mat(0x15132a,.42)
const white=mat(0xffffff,.49),inside=mat(0xffffff,.64)
const arch=c=>.078-.195*max(0,c)**2-.35*max(0,-c)
const shelf=c=>.066-.52*max(0,c)**1.55-.425*max(0,-c)

// Each section goes around the entire skull. At the smile a sharp colour
// break folds under the snout. The sides sweep back above the jaw hinge.
function crown(p) {
 const sections=[
 // radius, forward reach, aft reach, forehead, arch influence, colour
  [.58,.56,.47,-.16,.65,0x310f23],
  [.76,.915,.597,-.019,1,0x49132b],
  [.812,.987,.623,-.024,1,lip],
  [.824,1.019,.648,-.015,1,0xec7e79],
  [.841,1.04,.666,.002,1,chin],
  [.851,1.076,.674,.041,1,ivory],
  [.856,1.101,.68,.083,.9,ivory],
  [.858,1.102,.679,.092,.89,0xb7d4e4],
  [.847,1.098,.671,.107,.86,0x5792b4],
  [.838,1.089,.665,.149,.74,0x4984ac],
  [.808,1.044,.643,.217,.43,0x457ba8],
  [.766,.93,.6,.308,.21,0x3877a6],
  [.698,.808,.56,.394,.09,0x386898],
  [.589,.683,.522,.47,0,0x325687],
  [.479,.538,.474,.532,0,0x2c5183],
  [.348,.397,.38,.58,0,0x2a4d7b],
  [.217,.252,.24,.606,0,0x294975],
  [.111,.113,.108,.618,0,0x315487],
  [.0003,.0005,.0005,.623,0,0x335589]
 ]
 patch(p,56,sections.length-1,(u,v)=>{
   const [w,f,b,h,r,color]=sections[Math.round(v*(sections.length-1))]
   const a=tau*u,c=cos(a),n=max(c,0)
   return [sin(a)*w*(1-.092*n**3),h+arch(c)*r,
     -c*(c<0?b:f)*(.92+.08*c*c)-.05*v,color]
 },white,true)
 // The nostrils pitch down toward the inner corners of the grin.
 for(const s of [-1,1]){
   const nose=group(p,[s*.108,.039,-1.114],[.09,-s*.35,s*.25])
   oval(nose,[0,0,0],[.041,.014,.013],mat(0x182444,.45),undefined,14,8)
   tube(nose,[[-.033,0,-.006],[.001,.015,-.008],[.033,.013,0]],.005,0x8ab2cf,6,6)
   for(let j=0;j<3;j++){
     const z=.031+j*.108
     tube(p,[[s*(.816-j*.029),.231,z],[s*(.835-j*.019),.17,z+.044],
       [s*(.84-j*.021),.042,z+.048],[s*(.803-j*.025),-.017-j*.037,z+.008]],.014,back,6,10)
   }
 }
}

function tooth(p,a,i,upper){
 const c=cos(a),s=sin(a),h=upper?arch(c):shelf(c)
 const base=group(p,[s*(upper?.801:.773),h+(upper?.012:-.025),-c*(upper?.97:.891)],
   [0,-a,.081*s*(upper?-1:1)])
 const w=(upper?.087:.074)*(.73+.27*c)
 const height=(upper?.211:.154)*(.16+.84*c**1.19)*(1+.075*sin(i*7.4))
 const cap=upper&&i===-2
 patch(base,10,6,(u,v)=>{
   const r=[.65,.995,1,.785,.478,.197,.005][Math.round(6*v)]
   return [w*r*cos(tau*u)+.033*v*s,height*v*(upper?-1:1),
     -.049*r*sin(tau*u)+.038*v**2-.01*sin(v*Math.PI)]
 },cap?gold:enamel,upper)
}

function smile(p) {
 const jaw=joint([0,0,0],'Lower jaw',p)
 const rows=[
  [.11,.115,.1,.047,.22,0x501834],
  [.518,.559,.526,.023,.8,0x5c162b],
  [.725,.811,.624,.012,1,0x8b1e34],
  [.783,.932,.641,.01,1,0xb52d42],
  [.805,.952,.662,0,1,0xe4757a],
  [.823,.961,.677,-.008,1,ivory],
  [.832,.972,.673,-.041,.992,ivory],
  [.825,.956,.657,-.082,.954,ivory],
  [.778,.891,.61,-.165,.836,0xe8f2f1],
  [.716,.813,.561,-.267,.63,0xe8f2f1],
  [.604,.68,.503,-.406,.412,chin],
  [.51,.558,.462,-.524,.219,chin],
  [.337,.379,.335,-.613,.096,0xc3dce6],
  [.183,.218,.2,-.659,0,chin],
  [.0003,.0003,.0003,-.67,0,chin]
 ]
 patch(jaw,52,rows.length-1,(u,v)=>{
   const [w,f,b,h,r,color]=rows[Math.round(v*(rows.length-1))]
   const a=tau*u,c=cos(a)
   return [w*sin(a),h+r*shelf(c),-c*(c<0?b:f)-.06*v,color]
 },white)
 // A curved throat lies behind the two rows, with a bright tongue curling
 // up from the floor. The front projects far enough to see the teeth in profile.
 // The mouth lining stretches between the skull and the turning chin.
 // Its bottom ring follows the hinge in exactly the same space as the teeth.
 const throat=joint([0,0,0],'Gape',p)
 const line=[],black=[0x3c1025,0x431126,0x300d20,0x220a19,0x260d20,0x300a1d,0x621227,0x8e1735,lip]
 let array,start
 const lining=patch(throat,48,8,(u,v)=>{
   const a=tau*u,c=cos(a),k=max(c,0),b=max(0,-c)
   const top=.122-.41*b,bottom=.019-.507*k**1.55-.429*b
   const x=(.787-.064*v-.056*k)*sin(a)
   const front=-c*(c<0?.474:.706)
   const depth=-c*(c<0?.543:.731)
   line.push([top*(1-v),front*(1-v),bottom*v,depth*v])
   return [x,top+(bottom-top)*v,front+(depth-front)*v,black[Math.round(8*v)]]
 },inside)
 lining.userData.bindShape=(attribute,offset)=>{array=attribute;start=offset}
 for(let i=-6;i<=6;i++)tooth(p,.202*i,i,true)
 for(let i=-6;i<6;i++)tooth(jaw,.209*(i+.5),i,false)
 oval(jaw,[0,-.393,-.69],[.394,.108,.141],mat(0xf2666b,.36),[.14,0,.052],26,10)
 tube(jaw,[[0,-.318,-.738],[0,-.31,-.761],[.024,-.339,-.808]],.009,lip,6,6)
 return amount=>{
   jaw.rotation.x=-amount
   const s=sin(amount),c=cos(amount)
   for(let i=0,k=start;i<line.length;i++,k+=3){
     const [a,b,y,z]=line[i]
     array.array[k+1]=a+y*c+z*s
     array.array[k+2]=b+z*c-y*s
   }
   array.needsUpdate=true
 }
}

const sunset=new T.Color(0xff8238),abyss=new T.Color(0x211032),sky=new T.Color(0xdb4774)
function aviators(p) {
 const frames=joint([0,0,0],'Golden parachute',p)
 const brows=[],bridge=[],arch=[]
 const curve=x=>Math.sign(x)*abs(x)**.77
 for(const s of [-1,1]){
   const shape=(u,v,d=0)=>{
     const x=v*curve(cos(tau*u)),y=v*curve(sin(tau*u))
     const X=.435+.275*x+.032*y,Y=.232+.178*y+.058*x+.024*y*y
     return [s*X,Y,-1.189+.474*(X/.726)**2+.066*Y+.031*v*v-d]
   }
   bridge.push(shape(.446,1,.009))
   arch.push(shape(.343,1,.009))
   const edge=(r,d)=>Array.from({length:44},(_,i)=>shape(i/44,r,d))
   const color=new T.Color()
   patch(frames,44,20,(u,v)=>{
     const pt=shape(u,v),h=pt[1]-.18
     color.copy(abyss).lerp(sky,smooth((h+.011)*24)*.67).lerp(sunset,smooth((h-.095)*7))
     color.multiplyScalar((1-.49*v**4)*(.88+.17*cos(tau*u)))
     return [...pt,color]
   },mat(0xffffff,.17,.26),s<0)
   tube(frames,edge(1.054,-.009),.029,shade,7,44,true)
   tube(frames,edge(1,.007),.021,gold,7,44,true)
   const strip=(lo,hi,r=1)=>patch(frames,10,1,(u,v)=>{
     const a=lo+u*(hi-lo)
     return shape(s<0?.5-a:a,.807+.052*v,.006)
   },r===1?enamel:gilt)
   strip(.28,.413);strip(.224,.244,0)
   const pad=shape(0,1)
   tube(frames,[pad,[s*.811,.3,-.499],[s*.826,.239,-.249],[s*.835,.18,.018]],.031,shade,8,14)
   tube(frames,[pad,[s*.826,.316,-.54],[s*.85,.28,-.35]],.012,gold,6,9)
   oval(frames,pad,[.042,.045,.042],gilt,undefined,10,7)
   const brow=joint([s*.187,.389,-.963],s>0?'Ask':'Bid',p)
   patch(brow,10,14,(u,t)=>{
     const r=.067*sin(Math.PI*(.083+.917*t))**.45*(1-.47*t)
     return [s*(.521*t+.019*cos(tau*u)),.1*t+.106*sin(Math.PI*t)+r*cos(tau*u),
       .493*t**1.4+r*sin(tau*u)]
   },shade,s<0)
   brows.push(brow)
 }
 tube(frames,[arch[0],[0,.422,-1.101],arch[1]],.019,gold,8,13)
 tube(frames,[bridge[0],[0,.268,-1.179],bridge[1]],.022,gilt,8,13)
 return (t,hunt,bite)=>{
   frames.rotation.x=-.019-.031*hunt+.021*bite+.009*sin(8.67*t)
   brows[0].position.y=.395+.035*sin(t*3)-.021*hunt+.024*bite
   brows[1].position.y=.441+.016*sin(t*3+.6)-.061*hunt+.031*bite
   brows[0].rotation.z=-.11-.13*hunt
   brows[1].rotation.z=.082+.2*hunt-.12*bite
 }
}

export function shark(head){
 crown(head)
 const grin=smile(head),shades=aviators(head)
 return (t,hunt,bite)=>{
   grin(.022+.027*(1+sin(t*4.43))+.128*hunt+.161*bite)
   shades(t,hunt,bite)
 }
}
