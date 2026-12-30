import * as T from 'three'
import {concourse} from './concourse.js'
import {prop,place,TAU,paper,coal,red} from '../art.js'

const {sin,cos,PI}=Math
const teal=0x11615e,copper=0x41ae98,deep=0x12334a,blue=0x1f76a1
const brick=0xab442d,clay=0xe39154,cream=0xffdb94,gold=0xffc526,white=0xfffcf0
const sides=[-1,1]
const home=23
// The chalk cuts the warning track exactly at the two yellow poles.
const fence=x=>-46+26*(x/43)**2
const bank=[[0,36],[7,35],[13,32],[19,27],[25,21],[31,15],[37,9],[42,3],[45,-4],[45,-12],[43,-20]]
for(let i=1;i<=8;i++){
 const x=43*(1-i/8)
 bank.push([x,fence(x)])
}
const edge=bank.concat(bank.slice(1,-1).reverse().map(([x,z])=>[-x,z]))

function field(b){
 // Terracotta apron and a fan of alternating mower passes.
 for(let j=0;j<edge.length;j++){
  const p=(i,t,h)=>{const [x,z]=edge[i%edge.length];return [x*t,h,z*t]}
  b.face([[0,.12,0],p(j,1,.12),p(j+1,1,.12)],0xc9814b)
  b.face([[0,.18,0],p(j,.955,.18),p(j+1,.955,.18)],0x267e50)
 }
 for(let j=-8;j<8;j++){
  const p=i=>{
   const x=i*43/8
   return [x*.955,.23,fence(x)*.955]
  }
  b.face([[0,.23,home],p(j+1),p(j)],j%2?0x62ba50:0x439c48)
 }
 // Scalloped infield and four square bases, with a white mound rubber.
 const arc=i=>[21*sin(i*.09125),.281,7-21*cos(i*.09125)]
 for(let j=-16;j<16;j++)b.face([[0,.281,home],arc(j+1),arc(j)],clay)
 for(const d of sides){
  const triangle=[[0,.281,home],[d*2.35,.281,home],arc(d*16)]
  b.face(d===1?triangle:triangle.reverse(),clay)
  b.box(d*8,.315,-1,3.54,.031,22.64,clay,d*PI/4)
 }
 b.box(0,.304,7,19.7,.04,19.7,0x56aa49,PI/4)
 b.cap(0,.327,7,3.54,.21,clay,20,3.42)
 b.box(0,.57,7,1.94,.09,.57,white)
 for(const d of sides){
  b.box(d*21.5,.345,1.5,.442,.06,43*Math.SQRT2,white,-d*PI/4)
  b.cap(d*16,.326,7,2.38,.05,clay,14)
  b.box(d*16,.42,7,1.76,.11,1.76,white,PI/4)
  b.cap(d*43,.11,-20,.267,16.9,gold,8)
  for(let n=0;n<6;n++)b.box(d*42.46,7.3+n*1.72,-20,1.11,.212,.18,gold)
  b.box(d*41.96,11.66,-20,.18,8.94,.18,gold)
 }
 for(const z of [-9,home]){
  b.cap(0,.328,z,2.25,.046,clay,16)
  b.box(0,.43,z,1.81,.12,1.81,white,PI/4)
 }
 for(const [x,z] of [[-31,-17],[26,-20],[4,-34],[-18,4],[12,-9],[-8,-12],[19,8],[0,7],[0,25.9],[-2.2,home]]){
  const homeTeam=x===-2.2,h=z===7?.616:.47
  b.box(x,h+.49,z,.75,1.1,.55,homeTeam?red:white)
  b.cap(x,h+1.04,z,.425,.536,homeTeam?deep:red,6)
  b.box(x,h+1.46,z+.26,.74,.15,.65,homeTeam?deep:red)
 }
}

function tier(j){
 if(j>=1&&j<=6)return 6.6
 const section=Math.min(j,edge.length-j-1)
 return section>=10?5.7:section>=7?9.8:12.3
}

function stands(b){
 const colors=[paper,red,blue,cream,copper,0xb63b37,gold,0x429bd4,teal]
 for(let j=0;j<edge.length;j++){
  const [x,z]=edge[j],[u,v]=edge[(j+1)%edge.length]
  const section=Math.min(j,edge.length-j-1)
  const bleachers=section>=10
  // An open first-base terrace gives gliders a clear view of the batter.
  const terrace=j>=1&&j<=6
  const height=tier(j)
  const p=(a,r,h)=>[(x+(u-x)*a)*(1+.24*r),h,(z+(v-z)*a)*(1+.215*r)]
  const strip=(r,y,q,h,c)=>b.face([p(0,r,y),p(0,q,h),p(1,q,h),p(1,r,y)],c)
  strip(0,.1,0,2.43,teal)
  strip(0,2.43,.04,2.51,gold)
  strip(.04,2.51,.94,height,deep)
  strip(.94,height,1,height,cream)
  strip(1,height,1,.02,brick)
  strip(1.002,height-.41,1.002,height-1,cream)
  if(bleachers){
   // Alternating patches of painted wall along the outfield.
   b.face([p(.08,-.003,.46),p(.08,-.003,2.03),p(.92,-.003,2.03),p(.92,-.003,.46)],j%3?blue:red)
  }else{
   b.face([p(.1,1.004,1.46),p(.9,1.004,1.46),p(.9,1.004,height-2),p(.1,1.004,height-2)],teal)
   for(let a=0;a<3;a++)b.face([p(.14+.24*a,1.008,2),p(.32+.24*a,1.008,2),p(.32+.24*a,1.008,height-2.48),p(.14+.24*a,1.008,height-2.48)],coal)
   b.rod(p(0,1.01,.04),p(0,1.01,height+.22),.316,cream,5)
   if(terrace){
    // Scalloped ticket arcade and a row of gold lintels.
    const awning=j%2?red:copper
    strip(1.014,4.91,1.235,4.17,awning)
    strip(1.235,4.17,1.235,3.8,cream)
    strip(1.01,2.28,1.01,1.71,gold)
   }
   for(const a of [0,1]){
    const next=(j+(a?1:-1)+edge.length)%edge.length
    const low=tier(next)
    if(low>=height)continue
    const side=[p(a,.04,2.51),p(a,.94,low),p(a,.94,height)]
    b.face(a?side.reverse():side,brick)
    const rim=[p(a,.94,low),p(a,1,low),p(a,1,height),p(a,.94,height)]
    b.face(a?rim.reverse():rim,brick)
   }
  }
  // Dark risers, a pale aisle and a dapple of caps and shirts. Each
  // cluster is modelled on the incline, facing the infield.
  const row=r=>2.51+(r-.04)*(height-2.51)/.9
  const rows=bleachers?2:terrace?3:5
  for(let k=0;k<rows;k++){
   const r=.089+.81*k/rows,h=row(r)+.14
   strip(r,h,r+.051,h+.04,j%3===0?blue:teal)
   for(let a=0;a<6;a++){
    const seed=13*j+7*k+23*a
    if(seed%11===1)continue
    const l=.075+.15*a,m=l+.085,hue=colors[(seed+Math.floor(seed/14))%colors.length]
    const head=h+.54+.29*sin(seed)
    b.face([p(l,r,h),p(l,r+.033,head),p(m,r+.033,head),p(m,r,h)],hue)
    b.face([p(l,r+.033,head),p(l,r+.098,head+.09),p(m,r+.098,head+.09),p(m,r+.033,head)],seed%3===2?cream:hue)
   }
  }
  b.face([p(0,.04,2.62),p(0,.94,height+.11),p(.055,.94,height+.11),p(.055,.04,2.62)],paper)
  if(section<6&&!terrace){
   // A narrow scalloped copper roof shelters the upper seats.
   const roof=height+3.1
   b.rod(p(0,.955,height),p(0,.955,roof),.172,coal)
   strip(.7,roof+.83,1.018,roof,copper)
   strip(.7,roof+.42,.7,roof+.83,paper)
   strip(1.018,roof,1.018,roof-.55,teal)
   strip(1.018,roof-.55,.7,roof+.42,deep)
  }
 }
}

// A hand-set scoreboard with an oversized leather ball and racing wings.
function scoreboard(b){
 const z=-50
 for(const d of sides){
  b.box(d*9,8.05,z,1.31,16,1.57,teal)
  b.rod([0,8,z],[d*9,2,z],.41,deep)
  for(let i=0;i<3;i++){
   const width=10-i*2.7
   b.box(d*(12+width/2),16-i*2,z,width,.99,1.05,i===1?red:paper)
  }
 }
 b.box(0,12.76,z,25,11.3,1.92,teal)
 b.box(0,12.87,z+1,23.41,9.43,.34,coal)
 for(const y of [8.14,17.64])b.box(0,y,z+1.23,23.8,.34,.33,gold)
 for(const d of sides){
  for(const y of [10.03,12.86,15.69])b.box(6.08*d,y,z+1.36,5.08,.82,.22,cream)
  for(const y of [11.42,14.26])b.box(6.08*d+(d>0&&y<12?-2.13:2.13),y,z+1.36,.836,2.13,.22,cream)
  b.box(0,12.86+1.44*d,z+1.36,.83,.83,.22,red)
 }
 const y=20.72
 b.rod([0,y,z-.77],[0,y,z+1.21],4.78,red,28)
 b.rod([0,y,z+1.18],[0,y,z+1.58],4.22,paper,28)
 for(const d of sides){
  const seam=t=>[d*(1.55+t*t*.113),y+t,z+1.651]
  for(let k=-3;k<3;k++){
   const [x,h,f]=seam(k+.5)
   b.rod(seam(k),seam(k+1),.101,red,4)
   b.box(x,h,f,.95,.243,.142,red,0,d*.36)
  }
 }
}

function gate(b){
 // Ticket wickets under a deep entrance canopy, facing the city.
 b.box(0,4.14,43.68,16.3,8.26,3.72,brick)
 b.box(0,3.45,45.55,14.73,6.83,.24,teal)
 for(let i=-2;i<=2;i++){
  const x=i*2.84
  b.box(x,2.52,45.74,2.36,5,.24,coal)
  b.box(x,4.66,45.91,2.01,.57,.17,cream)
  for(const d of sides)b.box(x+d*1.23,3.44,45.94,.26,6.84,.49,paper)
 }
 for(let i=-5;i<=5;i++)b.box(i*1.57,6.27,47.26,1.56,.81,4.96,i%2?red:paper)
 for(const d of sides){
  b.box(d*8.15,5.51,44.47,1.15,11,2.72,teal)
  b.box(d*8.15,11.06,44.47,1.74,.61,3.31,gold)
  for(let j=0;j<3;j++)b.box(d*4.85,9.85-j*.87,45.71,4.1-j*.74,.43,.48,cream)
 }
 b.box(0,9.12,45.65,4.15,4.15,.84,teal,0,PI/4)
 b.box(0,9.12,46.13,3.04,3.04,.26,white,0,PI/4)
 b.box(0,9.12,46.31,1.87,1.87,.22,red,0,PI/4)
}

function lights(b,x,z){
 const yaw=Math.atan2(-x,-z),height=z>0?22:24
 const at=(u,h,t)=>[x+u*cos(yaw)+t*sin(yaw),h,z-u*sin(yaw)+t*cos(yaw)]
 for(const d of sides){
  b.rod(at(d*1.52,.05,0),at(d*.86,height,0),.32,deep)
  b.rod(at(d*1.05,14,0),at(-d*.99,20,0),.176,cream,4)
 }
 b.box(x,height,z,9,4.1,.78,coal,yaw)
 for(let i=-2;i<=2;i++)for(const d of sides)
  b.box(...at(i*1.72,height+.91*d,.453),1.46,1.53,.28,0xfff8b4,yaw)
}

export function ballpark(root,b){
 field(b)
 stands(b)
 scoreboard(b)
 gate(b)
 concourse(b)
 for(const d of sides){
  lights(b,d*48,-29)
  lights(b,d*9.9,41)
 }
 // Ripple the pennants as one draw. A close-running ball follows the
 // pitcher's throw, a bat sweep, then a long drive to the bay.
 const flags=prop('Pennants')
 function pennant(x,z,h,size,color){
  b.cap(x,.04,z,.184,h,cream,6)
  const p=[x,h,z],q=[x,h-3.15*size,z],tip=[x+7*size,h-.91*size,z+.24]
  flags.face([p,q,tip],color)
  flags.face([tip,q,p],color)
 }
 for(let j=0;j<5;j++){
  const x=(j-2)*13.4
  pennant(x,fence(x)-5.8,j===2?31:22,1,j%2?gold:red)
 }
 for(const d of sides){
  pennant(d*13,53,13,.83,red)
  pennant(d*53,-33,10,.61,gold)
 }
 const wind=flags.finish()
 const cloth=wind.children[0].geometry.attributes.position
 const rest=cloth.array.slice()
 root.add(wind)
 const bat=new T.Group()
 const handle=prop('Batter')
 handle.rod([0,0,0],[2.43,.18,0],.168,cream,6)
 bat.add(handle.finish())
 place(root,bat,-1.92,1.68,home)
 const ball=prop('Long drive')
 ball.cap(0,-.685,0,.267,.418,paper,10,.664)
 ball.cap(0,-.267,0,.664,.534,white,10)
 ball.cap(0,.267,0,.664,.418,paper,10,.267)
 const hit=ball.finish()
 root.add(hit)
 function play(time){
  const t=(time%6+6)%6
  const flight=Math.max(0,Math.min(1,(t-.73)/3.3))
  const swing=Math.max(0,Math.min(1,(t-.57)/.32))
  for(let j=0;j<cloth.count;j++){
   const x=rest[3*j],h=rest[3*j+1],z=rest[3*j+2]
   const phase=5*time+x*.15
   // Only the two copies of each free corner move. The hoist stays pinned.
   if(j%6===2||j%6===3)cloth.setXYZ(j,x,h+.64*sin(phase),z+.87*cos(phase))
  }
  cloth.needsUpdate=true
  bat.rotation.y=1.19*(1-2*swing)+2.38*Math.max(0,Math.min(1,t-2))
  hit.position.set(20*flight,1.84+120*flight*(1-flight),t<.73?7+16*t/.73:home-79*flight)
  hit.scale.setScalar(Math.max(.001,Math.min(1,t*8,(4.03-t)*4)))
 }
 play(0)
 return play
}
