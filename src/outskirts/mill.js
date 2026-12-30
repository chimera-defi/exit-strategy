import * as T from 'three'
import {TAU,prop,paper,red,coal,brass} from '../art.js'

const {PI,sin,cos}=Math
const teal=0x116663,green=0x198675,slate=0x213451,cream=0xffdf9a,brick=0xb8472e
const gold=0xffbd25,blue=0x185393,plum=0x802647,linen=0xffebb2
const yaw=Math.atan2(.84,.54)
const radial=(a,h,r)=>[r*sin(a),h,r*cos(a)]

// The paths curve into the direction of rotation, then straighten at the
// four entrances. Alternate light and shade on the crowns of the flowers.
function garden(b){
 const sand=0xe1b678,edge=0x347350,leaf=0x1d583b
 const sets=[
  [0xff3328,0xff8152],[0xffb400,0xffeb59],[0xe92074,0xff85b3],
  [0x8850db,0xd398ff],[0xff7730,0xffbe38],[0xffe6bb,0xfffce4]
 ]
 const point=(a,t,h)=>[28*t*sin(a),h,23*t*cos(a)]
 b.box(0,.044,0,60,.082,3.21,sand)
 b.box(0,.048,0,3.21,.083,50,sand)
 for(let i=0;i<48;i++){
  const p=(j,r,y)=>point(TAU*j/48,r,y)
  b.face([[0,.112,0],p(i,1,.112),p(i+1,1,.112)],sand)
  b.face([p(i,1,0),p(i+1,1,0),p(i+1,1,.112),p(i,1,.112)],edge)
  b.face([p(i,.951,.127),p(i,1,.127),p(i+1,1,.127),p(i+1,.951,.127)],cream)
 }
 function tulip(x,y,z,c,h){
  const pt=j=>[x+.506*sin(j*TAU/4),y+h+(j%2)*.13,z+.506*cos(j*TAU/4)]
  for(let j=0;j<4;j++){
   const a=pt(j),d=pt(j+1)
   b.face([[x,y-.11,z],d,a],c[j%2])
   b.face([[x,y+h-.128,z],a,d],c[1])
  }
 }
 for(let q=0;q<4;q++){
  const start=q*PI/2
  for(let row=0;row<3;row++){
   const t=.411+row*.181,l=t+.16,n=7+row*2
   const c=sets[(q*2+row)%6]
   function at(i,r,h){
    const shift=.182*sin(PI*(r-.411)/.522)
    const gap=.083/r
    return point(start+shift+gap+(PI/2-2*gap)*i/n,r,h)
   }
   for(let j=0;j<n;j++){
    const color=c[j%3===0?1:0],high=.566+row*.043
    for(const [a,d] of [[[j,t],[j+1,t]],[[j+1,l],[j,l]],
     ...(j===0?[[[0,l],[0,t]]]:[]),...(j===n-1?[[[n,t],[n,l]]]:[])]){
     b.face([at(...d,.109),at(...a,.109),at(...a,high),at(...d,high)],j%2?edge:leaf)
    }
    const crown=(i,r)=>at(i,r,high+(r===t||r===l?0:.262))
    const m=t+.08
    b.face([crown(j,t),crown(j,m),crown(j+1,m),crown(j+1,t)],color)
    b.face([crown(j,m),crown(j,l),crown(j+1,l),crown(j+1,m)],c[0])
    for(const s of [-1,1])tulip(...at(j+.5+s*.185,m+s*.035,high+.11),c,.46+.071*sin(13*j+s))
   }
  }
 }
}

function tower(b){
 // Tapered timber octagon on a brick drum. All sash centres lie on
 // the apothems of the smock, between the exposed corner timbers.
 const a=PI/8
 const cap=(h,r,dy,c,top=r)=>b.cap(0,h,0,r,dy,c,8,top)
 for(let j=0;j<4;j++)cap(.11+j*.185,8.697-j*.396,.191,j%2?cream:slate)
 cap(.853,7.103,7.184,brick,5.69)
 cap(3.964,6.536,.206,cream,6.494)
 cap(7.875,8.448,.38,coal)
 cap(8.244,8.504,.235,cream)
 cap(8.467,5.831,16.854,teal,3.841)
 for(const h of [13,18.3,23.64]){
  const r=5.91-(h-8.467)*.118
  cap(h,r,.144,green,r-.017)
 }
 cap(25.28,4.611,.449,cream)
 cap(25.709,4.801,.295,red)
 cap(25.989,4.681,3.572,green,4.212)
 cap(29.546,4.592,.446,coal)
 cap(29.979,4.59,2.045,slate,3.697)
 cap(32.011,3.704,1.53,slate,1.797)
 cap(33.534,1.811,.659,teal,.462)
 cap(34.181,.472,.441,gold,.143)
 cap(34.603,.09,2.471,coal)
 for(let k=0;k<3;k++){
  const y=37.05-k*.437
  const flag=[[0,y,0],[0,y-.437,0],[3.6,y-.512,.726],[3.6,y-.075,.726]]
  const color=[red,paper,blue][k]
  b.face(flag,color)
  b.face(flag.reverse(),color)
 }
 for(let i=0;i<8;i++){
  const u=i*PI/4,v=u+a
  b.rod(radial(u,8.469,5.831),radial(u,25.342,3.841),.104,cream,5)
  b.rod(radial(u,5.026,6.128),radial(u,7.892,8.166),.211,coal)
  b.rod(radial(u,5.026,6.128),radial(v,7.892,7.548),.126,brass)
  b.rod(radial(u,29.983,4.596),radial(u,32.025,3.697),.078,green)
  b.rod(radial(u,32.025,3.697),radial(u,33.546,1.801),.078,green)
  for(const h of [8.764,9.653])b.rod(radial(u,h,8.236),radial(u+2*a,h,8.236),.079,paper)
  for(let k=0;k<4;k++){
   const t=k/4,x=sin(u)*(1-t)+sin(u+2*a)*t,z=cos(u)*(1-t)+cos(u+2*a)*t
   b.cap(x*8.236,8.474,z*8.236,k?.063:.116,1.246,k?paper:red,5)
  }
  function window(h,d,w,dy,gate=false){
   const bar=(x,y,r,s,l,c)=>b.box(x*cos(v)+(d+r)*sin(v),h+y,(d+r)*cos(v)-x*sin(v),s,l,.221,c,v)
   bar(0,0,0,w+.34,dy+.33,paper)
   bar(0,0,.154,w,dy,gate?red:coal)
   bar(0,0,.238,.089,dy,gate?plum:cream)
   bar(0,dy*.192,.251,w+.165,.114,cream)
   bar(0,dy*.5+.237,.19,w+.724,.188,gate?gold:red)
  }

  window(2.414,6.454,2.133,3.188,true)
  window(10.488,5.285,1.491,3.441,true)
  window(i%2?15.677:20.848,i%2?4.71:4.144,1.409,2.488)
 }
 // Windshaft and painted cheek boards.
 b.rod(radial(yaw,27.645,0),radial(yaw,28.8,8.427),.713,coal,12)
 for(const s of [-1,1]){
  const p=radial(yaw,27.91,4.201)
  b.box(p[0]+s*1.564*cos(yaw),p[1],p[2]-s*1.564*sin(yaw),.415,3.941,.661,red,yaw,0)
 }
}

function sails(){
 const r=prop('The Tulip Queen')
 for(let j=0;j<4;j++){
  const a=j*PI/2
  const p=(x,y,z)=>[x*cos(a)-y*sin(a),x*sin(a)+y*cos(a),z]
  const plank=(x,y,z,w,h,d,c)=>r.box(...p(x,y,z),w,h,d,c,0,a)
  plank(0,9.96,0,.607,20.121,.537,coal)
  plank(0,10.03,.272,.338,19.914,.091,paper)
  plank(-.527,12.642,.016,.563,14.536,.206,teal)
  plank(3.229,11.948,-.079,.145,15.87,.178,coal)
  // Open ladder near the hub, with a red-white-blue cap on each sail.
  for(let i=1;i<=2;i++)plank(i*1.082,12,-.077,.092,15.765,.128,brass)
  for(let i=0;i<15;i++)plank(1.548,4.125+i*1.12,-.148,3.713,.122,.138,coal)
  for(let i=0;i<9;i++){
   const h=7.563+i*1.12
   const c=i<6?(i%2?paper:linen):[blue,paper,red][i-6]
   // Three narrow facets put a little belly in the sailcloth.
   for(let k=0;k<3;k++){
    const at=(m,d)=>p(.213+m*1.013,h+d,m===0||m===3?.027:.197)
    const panel=[at(k,0),at(k+1,0),at(k+1,1.119),at(k,1.119)]
    r.face(panel,c)
    r.face(panel.reverse(),c)
   }
  }
  plank(0,19.429,.349,.563,1.095,.159,red)
  plank(-.143,4.821,.298,.741,.631,.163,gold)
  r.rod(p(0,1.195,.017),p(3.218,4.122,-.048),.085,brass)
  plank(1.727,17.087,.261,3.082,.091,.095,cream)
 }
 for(const [z,d,c] of [[.265,3.179,teal],[.53,2.658,gold],[.791,2.105,red],[1.098,1.234,paper]])
  r.box(0,0,z,d,d,.37,c,0,PI/4)
 return r.finish()
}

export function windmill(root,b){
 garden(b)
 tower(b)
 const axle=new T.Group()
 axle.position.set(...radial(yaw,28.8,8.427))
 axle.rotation.set(-.178,yaw,0,'YXZ')
 root.add(axle)
 const wheel=sails()
 axle.add(wheel)
 const spin=time=>{wheel.rotation.z=.737-.429*time}
 spin(0)
 return spin
}
