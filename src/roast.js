import * as T from 'three'
import {TAU,prop,place,coal,paper,steel,brass,billboard,radial} from './art.js'

const teal=0x106266,sea=0x68cfc1,cherry=0xe93325,oxblood=0x8c2125
const cream=0xffdaa4,chrome=0xc4dedc,lemon=0xffc239,wood=0x9a4933
const {sin,cos,PI}=Math

// Horizontal sections of a Streamline Moderne lunch car. The two
// semicircular ends share their centres from the apron up to the coping.
function band(b,y,h,r,col){
 b.box(0,y+h/2,-3.36,22,h,r*2,col)
 for(const d of [-1,1]){
  const pt=(i,t)=>[d*(11+r*sin(i*PI/16)),y+t,-3.36+r*cos(i*PI/16)]
  for(let i=0;i<16;i++){
   const j=d>0?i:15-i,k=j+d
   const a=pt(j,0),p=pt(j,h),q=pt(k,h),z=pt(k,0)
   b.face([a,z,q,p],col)
   b.face([[d*11,y+h,-3.36],p,q],col)
   b.face([[d*11,y,-3.36],z,a],col)
  }
 }
}

function thermos(b){
 const z=-6.66
 b.cap(0,6.11,z,4.84,.27,coal,40,4.68)
 b.cap(0,6.38,z,4.65,.29,cherry,40,4.63)
 b.cap(0,6.67,z,3.54,6.83,paper,44,4.53)
 b.cap(0,7.89,z,3.775,3.97,cherry,44,4.35)
 for(const y of [8.07,11.58]){
  const r=3.82+(y-8.07)*.145
  b.cap(0,y,z,r,.104,cream,44,r+.016)
 }
 for(const [y,r,h,c,t] of [[13.49,4.66,.25,steel],[13.74,4.68,.46,coal],
  [14.2,4.22,.55,paper,4.04],[14.75,4.07,.15,chrome],[14.9,1.3,.16,steel]])
  b.cap(0,y,z,r,h,c,40,t??r)
 b.box(.42,15,-3.78,1.63,.65,1.12,steel)
 const f=a=>[3.54+2.99*sin(a),10.51+2.47*cos(a),z]
 for(let j=0;j<20;j++)b.rod(f(j*PI/20),f((j+1)*PI/20),.641,paper,12)
 for(const y of [9.18,9.79,10.4])for(const d of [-1,1]){
  const len=2.14-Math.abs(y-9.79)
  for(let j=0;j<6;j++){
   const v=k=>{
    const a=.528+len*k/25
    const radius=3.79+(y-7.89)*.145
    return [d*radius*sin(a),y,z+radius*cos(a)]
   }
   b.rod(v(j),v(j+1),.072,cream)
  }
 }
}

// The little tin rocket is balanced on a motorized armature.
function spinner(root){
 const a=prop('Rocket Roast • coffee express')
 a.cap(0,-1.23,0,.39,1.75,paper,16,.47)
 a.cap(0,.52,0,.477,.48,cherry,16,.31)
 a.cap(0,1,0,.31,.52,cherry,16,.016)
 a.cap(0,-1.36,0,.456,.19,steel,16,.38)
 a.cap(0,-2.36,0,.012,1,lemon,10,.337)
 for(const d of [-1,1]){
  a.box(d*.476,-.94,0,.285,1.01,.115,cherry,0,d*.42)
  a.rod([0,.086,d*.414],[0,.086,d*.5],.26,brass,16)
  a.rod([0,.086,d*.49],[0,.086,d*.532],.198,teal,16)
 }
 const axis=new T.Group()
 place(root,axis,10.58,9.18,-1.97)
 const ship=a.finish()
 axis.add(ship)
 return t=>{
  axis.rotation.y=.57*sin(t*1.35)
  ship.rotation.z=-1.03+.16*cos(t*2.7)
 }
}

export function coffee(root,b,kit){
 const lights=[]
 const bulb=(x,y,z,r)=>lights.push(new T.Matrix4().makeScale(r,r,r).setPosition(x,y,z))
 // Kitchen and public arcades. Leave the counter rooms physically open
 // behind the glazing so the stools slide past the booths on approach.
 b.box(0,3.075,-10.07,23.5,6.08,11.54,teal)
 b.box(0,5.2,-4.88,23.5,1.9,4.16,sea)
 b.box(0,.123,-2.21,22,.066,4.38,paper)
 for(const d of [-1,1]){
  b.box(6.56*d,2.18,-4.205,8.94,4.08,.16,wood)
  b.box(6.56*d,2.74,-4.092,8.64,2.09,.098,cream)
  for(let j=0;j<4;j++)for(let k=0;k<8;k++){
   if((j+k)%2)b.box(d*(2.45+k*1.12),.158,-.59-j*1.05,1.117,.01,1.044,steel)
  }
  for(const [y,h,r,c] of [[.088,.568,3.28,teal],[.17,.085,3.39,chrome],[.442,.072,3.385,sea],[.61,.121,3.46,paper]]){
   b.box(6.51*d,y+h*.5,-3.36+r*.5,8.98,h,r,c)
   b.cap(11*d,y+.002,-3.36,r,h,c,28)
  }
  // Wrap the shade end in curved blue glass and stainless ribs.
  b.cap(11*d,.731,-3.36,3.229,3.54,0x184657,28)
  for(let k=0;k<=7;k++){
   const a=k*PI/7
   b.box(d*(11+3.26*sin(a)),2.53,-3.36+3.26*cos(a),.128,3.60,.154,chrome,d*a)
  }
  for(const y of [1.05,3.48,4.01])b.cap(11*d,y,-3.36,3.32,.08,chrome,28)
  for(let j=0;j<=4;j++){
   const x=d*(2.12+2.22*j)
   b.box(x,2.53,-.067,.105,3.60,.137,chrome)
   b.box(x,2.53,.007,.034,3.60,.013,paper)
  }
  b.box(6.55*d,3.505,-.045,9,.102,.164,chrome)
  b.box(6.55*d,4.005,-.05,9,.115,.145,sea)
  // Two long enamel counters, checkerboard stools and spun shades.
  b.box(5.24*d,.771,-2.22,6.17,1.212,.82,oxblood)
  b.box(5.24*d,1.41,-2.18,6.24,.121,1.03,paper)
  b.box(5.24*d,1.24,-1.772,6.22,.075,.133,chrome)
  for(let k=0;k<5;k++){
   const x=d*(2.74+k*1.17)
   b.cap(x,.164,-1.12,.288,.092,steel,10,.174)
   b.cap(x,.256,-1.12,.088,.682,chrome)
   b.cap(x,.938,-1.12,.342,.074,chrome,12)
   b.cap(x,1.012,-1.12,.329,.152,cherry,12,.313)
  }
  for(let k=0;k<3;k++){
   const x=d*(3.14+k*2.07)
   b.cap(x,3.11,-1.96,.034,1.23,coal,6)
   b.cap(x,2.93,-1.96,.455,.352,cherry,14,.118)
   b.cap(x,2.894,-1.96,.464,.036,brass,14)
   bulb(x,2.866,-1.96,.176)
  }
 }
 // Pastry case on the left, brass espresso boiler and cup stacks on the right.
 for(const d of [-1,1]){
  b.box(9.49*d,2.38,.034,2.41,2.43,.20,teal)
  kit.print(1,2.17,2.17,9.49*d,2.38,.156)
  b.box(5.18*d,2.46,-3.754,5.8,.117,.65,brass)
  for(let k=0;k<8;k++){
   const x=d*(2.85+k*.65),h=k%3===0?.73:.51
   b.cap(x,2.52,-3.73,.207,h,k%2?teal:cherry,8)
   b.cap(x,2.65,-3.73,.21,.125,paper,8)
   b.cap(x,2.52+h,-3.73,.217,.045,brass,8)
  }
 }
 for(const x of [-5.62,-3.15])b.box(x,1.899,-2,.06,.881,.607,chrome)
 for(let row=0;row<3;row++){
  const h=1.48+row*.421
  b.box(-4.39,h,-2.02,2.63,.042,.76,cream)
  if(row<2)for(let k=0;k<4;k++){
   const x=-5.32+k*.616
   b.cap(x,h+.022,-1.92,.208,.18,wood,10,.247)
   b.cap(x,h+.202,-1.92,.26,.079,k%2?0xf78e91:paper,10,.186)
   b.cap(x,h+.281,-1.92,.052,.061,cherry,7)
  }
 }
 for(const x of [3.42,5.75,6.17]){
  for(let k=0;k<3;k++){
   b.cap(x,1.47+k*.196,-2,.146,.204,paper,8,.176)
   b.cap(x,1.6+k*.196,-2,.177,.045,teal,8)
  }
 }
 b.box(4.62,1.92,-2.03,1.27,.87,.78,steel)
 b.cap(4.62,2.35,-2.03,.564,.45,brass,18,.46)
 b.cap(4.62,2.8,-2.03,.46,.115,cream,18,.07)
 for(const x of [4.32,4.92]){
  b.box(x,2.136,-1.604,.43,.315,.15,cherry)
  b.rod([x,2.08,-1.6],[x,1.972,-1.245],.056,coal)
  b.cap(x,1.576,-1.584,.087,.168,paper)
 }
 // Recessed paired doors and red carpet. Slim horizontal speed lines
 // run out from the brass pulls and around the curved return.
 b.box(0,2.14,-1.29,4.26,4.1,.24,coal)
 b.box(0,.176,-.49,3.54,.03,1.21,oxblood)
 for(const d of [-1,1]){
  b.box(1.988*d,2.18,-.56,.31,4.22,1.56,teal)
  b.box(1.981*d,2.15,.236,.153,4.12,.071,chrome)
  b.box(.909*d,1.724,-1.079,1.795,3.14,.176,cherry)
  b.box(.91*d,1.994,-.966,1.49,2.244,.113,0x1e4955)
  b.box(.91*d,.477,-.968,1.496,.415,.112,chrome)
  b.box(.91*d,1.48,-.881,1.55,.13,.092,paper)
  b.cap(.328*d,1.064,-.744,.061,1.02,brass,10)
  for(const y of [1.124,2.016])b.rod([.328*d,y,-.756],[.328*d,y,-.99],.042,brass)
  for(let j=0;j<3;j++)b.box(1.98*d,1.33+j*.198,.287,.394,.063,.051,brass)
 }
 kit.sign('OPEN','#0b393f','#ffca74',2.52,.697,0,3.739,-1.085,{style:'diner'})
 const panes=new T.Mesh(new T.PlaneGeometry(8.82,3.56),new T.MeshStandardMaterial({
  transparent:true,opacity:.137,color:0x9fe5ee,roughness:.16,depthWrite:false
 }))
 for(const d of [-1,1])place(root,d<0?panes:panes.clone(),6.55*d,2.50,-.085)
 // Rolled fascia and winged nameplate.
 for(const v of [[4.215,.26,4.218,steel],[4.475,.145,4.508,cream],[4.62,1.176,4.376,cherry],
  [5.796,.118,4.521,paper],[5.914,.193,4.371,teal],[6.107,.12,4.207,sea]])band(b,...v)
 for(const d of [-1,1]){
  for(let j=0;j<3;j++){
   const len=5.96-.82*j
   b.box(d*(6.09+len/2),5.51-.309*j,1.118,len,.116,.174,cream)
  }
  for(let k=0;k<10;k++)bulb(d*(1.02+k*1.231),4.193,.635,.109)
  for(let k=0;k<3;k++)b.box(d*10.58,6.61+k*.344,-1.97,3.56-k*.65,.21,2.2,k%2?cream:cherry)
  b.cap(d*10.58,6.187,-1.97,.421,2.99,steel,12)
 }
 b.box(0,5.416,1.158,13.63,2.016,.364,teal)
 kit.sign('ROCKET ROAST','#c92626','#fff0cf',13.28,1.827,0,5.428,1.375,{style:'diner'})
 thermos(b)
 kit.sign('24 H','#a61c25','#ffeeb1',4.26,2,0,9.796,-2.221,{style:'diner'})
 // Atomic sunburst, mirrored by the rocking rocket.
 const x=-10.58
 for(let j=0;j<12;j++){
  const a=j*TAU/12,r=j%2?1.32:1.858
  const p=[x+r*cos(a),9.18+r*sin(a),-1.97]
  b.rod([x,9.18,-1.97],p,.064,paper)
  bulb(...p,j%2?.103:.172)
 }
 b.rod([x,9.18,-2.24],[x,9.18,-1.683],.682,cherry,16)
 bulb(x,9.18,-1.68,.481)
 const fly=spinner(root)
 // Two terrazzo patios with patio umbrellas and half-finished breakfasts.
 for(const d of [-1,1]){
  const x=17.68*d,z=-4.06
  b.cap(x,.09,z,3.346,.074,teal,24)
  b.cap(x,.164,z,.57,.147,steel,12,.21)
  b.cap(x,.305,z,.117,.834,chrome)
  b.cap(x,1.123,z,1.08,.109,paper,20)
  b.cap(x,1.23,z,.051,2.38,chrome)
  for(let k=0;k<12;k++){
   const pt=(j,y)=>[x+2.42*cos(j*TAU/12),y,z+2.42*sin(j*TAU/12)]
   const c=k%2?cherry:cream
   const a=pt(k,2.92),q=pt(k+1,2.92)
   b.face([a,[x,3.71,z],q],c)
   b.face([q,[x,3.71,z],a],c)
   b.face([a,q,pt(k+1,2.692),pt(k,2.692)],c)
  }
  for(const s of [-1,1]){
   const seat=x+s*1.52
   b.cap(seat,.164,z,.416,.113,steel,10,.16)
   b.cap(seat,.273,z,.086,.402,chrome)
   b.cap(seat,.67,z,.473,.178,cherry,12)
   b.box(seat+s*.358,1.104,z,.142,.788,.886,cherry)
   b.cap(x+s*.645,1.232,z,.266,.037,chrome,12)
   b.cap(x+s*.645,1.269,z,.158,.309,paper,10,.195)
   b.cap(x+s*.645,1.578,z,.177,.012,wood,10)
  }
  for(const px of [14.9,21.32]){
   b.cap(d*px,.09,-.91,.413,.691,wood,10,.583)
   b.cap(d*px,.76,-.91,.606,.139,teal,10)
   for(let j=0;j<9;j++){
    const a=TAU*j/9
    b.rod([d*px,.858,-.91],[d*px+.53*sin(a),1.498+.273*cos(3*a),-.91+.53*cos(a)],.116,j%2?0x2d8467:0x86b845)
   }
  }
 }
 const lamps=new T.InstancedMesh(new T.SphereGeometry(1,8,6),new T.MeshBasicMaterial({color:0xffe7a5}),lights.length)
 lights.forEach((m,j)=>lamps.setMatrixAt(j,m))
 root.add(lamps)
 const mist=radial(0xffe6c6,.35,true)
 const steam=Array.from({length:9},()=>place(root,billboard(mist,0,0,0,2),0,15,-3.78))
 return time=>{
  fly(time)
  for(let j=0;j<steam.length;j++){
   const t=(j/9+time*.31)%1,m=steam[j]
   m.position.set(.49+sin(7*t+time)*t*2,15+8.8*t,-3.77+t*.86)
   m.scale.setScalar(sin(PI*t)*5.74)
  }
 }
}
