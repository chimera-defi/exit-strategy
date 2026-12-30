import {ground,SEA,END} from '../course.js'

const {abs,exp,sin,max,min}=Math
export const span=64
export const quay=END-10
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
const bump=(x,y)=>exp(-x*x-y*y)
export function inlet(x){
 // Two scalloped coves and a long ship channel between the hills.
 const u=abs(x)
 return quay-12*smooth((u-97)/44) - smooth((u-88)/400)*(
  90+35*sin(x*.023)+143*bump((u-402)/103,x>0?0:.65)+265*smooth((u-594)/193))
}
function raw(x,s){
 const u=abs(x)
 const k=smooth((u-138)/162),rear=smooth(-s/305)
 const bound=smooth((s-620)/434)
 const elevation=62*bump((x+287)/117,(s-315)/147)
   +44*bump((x-244)/123,(s-436)/139)
   +83*bump((x-427)/204,(s+168)/147)
   +57*bump((x+140)/190,(s+314)/115)
   +84*smooth((u-465)/223)
   +29*sin(s*.012+x*.014)+12*sin(x*.032+s*.0187)
 const y=ground(s)-.74+max(k,rear)*(1-.96*bound)*(elevation-32)
 const rim=inlet(x)
 const bluff=1.04+smooth((u-122)/65)*(1.96+smooth((715-s)/135))
 return max(SEA+bluff,min(y,SEA+3.249+max(0,rim-s)*.395))-
   smooth((s-rim+6)/18)*9.257
}


// Preserve the cross streets on both sides of the route, then terrace the
// three garden sites into their own rounded hills. Neighbours sample the
// same corners, including the two ends of the street leading to the dock.
export function height(x,s){
 const h=raw(x,s)
 if(abs(x)<139)return h
 let d=0
 if(x>0&&s>335&&s<622){
  const k=bump((x-201)/67,(s-480)/84)
  d=(raw(138,480)+2-h)*.933*k
 }else if(x<0&&s>70&&s<366){
  const k=bump((x+202)/68,(s-224)/83)
  d=(raw(-138,224)+.6-h)*.652*k
 }else if(x>235&&s<0){
  const k=bump((x-426)/109,(s+160)/91)
  d=(raw(426,-160)-h)*.865*k
 }
 return h+d
}

// A roof's plinth meets the lower of the lot corners. The height of the
// street itself is interpolated through the same corners as the lane stripes.
export function grid(x,s,w=64){
 const a=x-w/2,b=x+w/2,p=s-32,q=s+32
 const A=height(a,p),B=height(b,p),C=height(b,q),D=height(a,q)
 const level=(X,S)=>{
  const u=(X-a)/w,v=(S-p)/64
  return (A*(1-u)+B*u)*(1-v)+(D*(1-u)+C*u)*v
 }
 return {a,b,p,q,x,s,level,up:max(A,B,C,D),down:min(A,B,C,D)}
}

export function streets(sheet,t){
 const {a,b,p,q,level}=t
 const X=[a,a+6,b-6,b],S=[p,p+6,q-6,q]
 const point=(i,j)=>[X[i],level(X[i],S[j]),S[j]]
 for(let i=0;i<3;i++)for(let j=0;j<3;j++){
  const lot=i===1&&j===1
  const tile=lot?22:i===1?26:j===1?25:27
  sheet.plane([point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1)],lot?0xc2b09c:0xf5ebdf,tile)
 }
}
