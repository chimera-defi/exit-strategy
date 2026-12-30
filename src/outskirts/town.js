import {generator,ground,SEA} from '../course.js'
import {garden,crown} from './garden.js'
import {grid,inlet,streets,height} from './topography.js'

const {min,max,abs,exp,sin,cos,floor}=Math
const paint=[0xf1ad85,0xf6dec3,0xf2e5d7,0xfbd182,0xd18f80,0x93d2bf,0xc0daa5,0xa8c6dc,0xf8dfb2,0xf4c098,0xfeeed3,0xecc1ad]
const rooftops=[0xfff6d8,0xd4cac2,0xd0b7a4,0xe2d6c6,0xc2b1ab,0xfffcf4,0xaca8aa]
const bricks=[0xf5ab71,0xe88256,0xcf6747,0xdf7556,0x9f6256]
const steels=[0x8db1ca,0xd8efff,0x9fb0ca,0xb7e5df,0xeacdb3,0xe3e9ee,0x709ebe]
const greens=[0x158774,0x8fac60,0x36694c,0x477354,0x6daa57,0x27835d,0x649755]
const cars=[0xf9a90b,0x193753,0xd94e38,0x596777,0x20979d,0xf6efd9,0x6358a1]
const pick=(rng,palette)=>palette[floor(rng()*palette.length)]
const bell=(x,y)=>exp(-x*x-y*y)
const bounded=(x,s)=>abs(x)<140&&s>=-64
const cap=(x,s)=>ground(s+13)+20.8
const plaza=(x,s,w,d)=>abs(x+88)<20+w*.5&&abs(s-756)<20+d*.5||
  abs(x-93)<19+w*.5&&abs(s-869)<19+d*.5

// Low ridged roofs meet the long runs of flat white and terracotta.
function gable(b,x,y,s,w,d,r,wall,tile){
 const a=x-w*.5-.3,e=x+w*.5+.3,p=s-d*.5-.36,q=s+d*.5+.36
 const A=[a,y-.16,p],B=[e,y-.16,p],C=[e,y-.16,q],D=[a,y-.16,q]
 const U=[x,y+r,p],V=[x,y+r,q]
 b.plane([A,B,U],wall,0,.81);b.plane([C,D,V],wall)
 b.plane([A,U,V,D],tile,14)
 b.plane([U,B,C,V],tile,15,.74)
}

function tree(b,rng,x,y,s,r){
 const c=pick(rng,greens),h=y+r*.63
 const a=[x-r,h,s,.77],e=[x+r,h,s,.72],p=[x,h,s-r,.86],q=[x,h,s+r]
 const head=[x,y+1.59*r,s,1.08],base=[x,y-r*.41,s,.37]
 const ring=[a,p,e,q,a]
 for(let j=0;j<4;j++){
  const u=ring[j],v=ring[j+1]
  b.plane([u,v,head],c,0,j===1?.82:1)
  b.plane([v,u,base],c)
 }
}
function planters(b,t,rng,n,pad=21){
 for(let k=0;k<n;k++){
  const x=t.x+(rng()-.5)*pad*2,s=t.s+(rng()-.5)*pad*2
  if(plaza(x,s,6,6))continue
  const r=2.4+rng()*3.04
  if(abs(x)<306&&s> -160)crown(b,rng,x,t.level(x,s)-.13,s,r,k%2+1)
  else tree(b,rng,x,t.level(x,s),s,r)
 }
}
function herb(b,t,tile,wide=51.93,color=0x9bc395){
 const {x,s,level}=t,l=x-wide*.5,r=x+wide*.5,p=s-wide*.5,q=s+wide*.5
 const v=(a,d)=>[a,level(a,d)+.04,d]
 b.plane([v(l,p),v(r,p),v(r,q),v(l,q)],color,tile)
}

function housing(b,t,rng,detail,suburb){
 const cx=suburb?2:rng()<.53?3:2,cs=detail&&rng()>.8?3:2
 const dx=49.5/cx,ds=50/cs
 const district=pick(rng,paint),terra=rng()>.57
 const n=bounded(t.x,t.s)
 for(let i=0;i<cx;i++)for(let j=0;j<cs;j++){
  const x=t.x+dx*(i-(cx-1)/2),s=t.s+ds*(j-(cs-1)/2)
  const w=dx-(1.26+rng()*(suburb?6:3.26)),d=ds-(1.92+rng()*5.6)
  if(plaza(x,s,w,d))continue
  const y=t.level(x,s),grade=max(t.level(x-w*.5,s-d*.5),t.level(x+w*.5,s-d*.5),t.level(x-w*.5,s+d*.5),t.level(x+w*.5,s+d*.5))
  const gableRise=terra&&rng()>.18?2.36+rng()*1.08:0
  const h=(suburb?8.21:9.33)+rng()*(n?6.6:suburb?10:17)
  const top=min(n?cap(x,s)-4.21:Infinity,max(y+h,grade+4))
  const wall=rng()>.69?district:pick(rng,paint)
  const row=top-y>18?3:1+floor(rng()*8)
  const roof=gableRise?14:rng()>.91?16:rng()>.84?17:13
  const clay=pick(rng,bricks)
  const base=t.down-1
  b.block(x,base,s,w,top-base,d,wall,row,roof,gableRise?clay:pick(rng,rooftops))
  if(gableRise)gable(b,x,top,s,w,d,gableRise,wall,clay)
  if(detail&&rng()>.65){
   const side=rng()<.5?-1:1
   const c=gableRise?0x8b5645:0xb6b9b2
   b.block(x+side*w*.256,top-.05,s+.27*d,gableRise?1.12:3.22,gableRise?3.77:1+rng()*2.38,gableRise?1.35:4,c,0,0,0xf0cdac)
  }
  if(detail&&rng()<.35){
   const u=x+(rng()-.5)*w,v=s+.455*ds
   if(!plaza(u,v,6,6))tree(b,rng,u,t.level(u,v),v,2.2+rng()*1.72)
  }
 }
}

// Typographic beacons sit on the side seen from the course. Two post legs
// and a pale trim catch the sun at the top of each sign.
function billboard(b,x,y,s,w,d,i){
 const f=x>0?1:-1,k=x-f*(w*.5-.9),v=k-f*.32
 const span=d*.427,z=s+f*span,u=s-f*span,a=y+1.5,h=a+min(6.7,d*.28)
 b.block(k,a-.36,s,.48,h-a+.72,2*span+.67,0x734932,0,0,0xffcc79)
 for(const dir of [-1,1])b.block(k,y,s+dir*.6*span,.35,1.41,.4,0x343647)
 b.plane([[v,a,z],[v,a,u],[v,h,u],[v,h,z]],0xffffff,32+i)
}

function offices(b,t,rng,power,detail){
 const {x,s}=t
 const stone=rng()>.57,bright=pick(rng,stone?paint:steels)
 const duo=rng()>.65,span=duo?2:1,rows=duo?1:2
 for(let i=0;i<2;i++){
  const cx=x+(i-.5)*25*(span-1),cs=s+(i-.5)*25*(rows-1)
  const w=(duo?23:47)-rng()*3.43,d=(duo?47:23)-rng()*4
  const support=t.down-.73,base=t.level(cx,cs)+13.84+rng()*11
  const steps=power>.498&&i===0
  const h=power*(61+52*rng())*(i===0?1:.34)+rng()*8
  const tint=rng()>.6?pick(rng,steels):bright,sign=detail&&rng()>.72
  const flank=stone?11:h>52?10:12,top=max(t.up+8,base+h)
  const tier=13+floor(rng()*8)
  const cap=pick(rng,rooftops)
  b.block(cx,support,cs,w,top-support,d,tint,top-support>38?flank:3,h>70?19:tier,cap)
  if(steps){
   let y=top-.21
   const spire=rng()>.4
   for(let j=0;j<(spire?3:1);j++){
    const scale=.77-j*.222,k=j===0?7.2:4.83
    b.block(cx,y,cs,w*scale,k,d*scale,tint,1,13,cap)
    y+=k
   }
   if(spire){
    b.block(cx,y,cs,1.42,11.02,1.42,0xe6a24b)
    b.block(cx,y+11,cs,.674,6.42,.674,0xe7714b)
   }
  }else if(sign){
   billboard(b,cx,top,cs,w,d,floor(rng()*8))
  }else if(detail&&rng()>.43&&h<70){
   b.block(cx,top,cs,w*.526,3.376,d*.517,0xcac0ad,0,20,0xfffcf4)
  }
  if(detail&&h>37&&stone){
   for(const a of [-1,1])for(const q of [-1,1]){
    b.block(cx+a*w*.49,support,cs+q*d*.49,1.52,top-support+.49,1.52,0xe4cfb1)
   }
  }
 }
}

function parked(b,t,rng){
 const d=rng()<.5?1:-1
 for(let j=0,n=2+floor(rng()*3);j<n;j++){
  const x=t.x+(j-2)*5.53+rng(),s=t.s+d*28.041,h=t.level(x,s)
  if(plaza(x,s,6,6))continue
  const paint=pick(rng,cars)
  b.block(x,h-.406,s,4.35,1.38,1.89,paint)
  b.block(x+.174,h+.94,s,2.52,.62,1.76,0x293d54,0,0,paint)
 }
}

function shore(b,t,rng){
 const {a,p,q,x,s,level}=t,r=t.b
 const h=(a,z)=>[a,level(a,z),z]
 b.plane([h(a,p),h(r,p),h(r,q),h(a,q)],0x8eaa76,24)
 if(t.up>SEA+1){
  for(let i=0;i<7;i++){
   const k=x+(rng()-.5)*54,v=s+(rng()-.5)*56,y=level(k,v)
   if(y>SEA+1.25)tree(b,rng,k,y,v,3+rng()*3)
  }
 }
}

// Several woodland belts break away from the straight city avenues.
// Inland streets are grouped into blocks; the waterfront steps into rock.
export function lot(b,x,s,i,j,feature){
 const rng=generator((i+19)*81727+(j+27)*(x<0?13187:84527))
 const t=grid(x,s,i<0?74:64),{up,down}=t,u=abs(x),detail=u<=304&&s>-240
 if(up<SEA) return
 if(!feature&&s>710&&(inlet(x)-s<35||down<SEA+.16)){
  shore(b,t,rng)
  return
 }
 const wild=u>576&&rng()>.21||s< -282&&rng()>.38||up-down>32
 const lawn=x<0&&s>=160&&s<=288&&i<3||x>0&&s>=416&&s<=544&&i<3
 if(lawn){garden(b,t,rng,feature);return}
 const park=wild||feature||rng()<.096
 if(!park||detail||!wild)streets(b,t)
 if(park){
  const tennis=!wild&&!feature&&rng()>.83
  const color=wild?0x84b272:0xaad18c
  herb(b,t,tennis?23:21,wild&&!detail?64:51.94,color)
  if(!feature){
   if(!tennis)planters(b,t,rng,detail?14:7)
   else for(const q of [-1,1])for(const p of [-1,1]){
    const a=x+q*23,d=s+p*23
    tree(b,rng,a,t.level(a,d),d,3+rng())
   }
  }
 }else{
  const west=x<0
  const power=bell((u-(west?227:269))/135,(s-(west?652:775))/151)
     +.34*bell((u-320)/124,(s-54)/157)
  const officesHere=u>142&&s<946&&s> -220&&(power>.216||rng()<.122)
  if(officesHere)offices(b,t,rng,power,detail)
  else housing(b,t,rng,detail,u>334||s< -165)
 }
 if(detail&&!feature&&rng()>.413)parked(b,t,rng)
}

// Extended ridges lead the distant grid back into the haze.
export function ridges(b){
 const points=(x,s)=>{
  const k=min(1,max(0,(abs(x)-778)/198,(-s-512)/225))
  const y=height(x,s)*(1-k)+(36+42*sin(x*.0162+s*.016)+19*cos(x*.0115-s*.021))*k
  return [x,min(y,SEA+3+max(0,inlet(x)-s)*.54)-k*max(0,s-inlet(x))*.09,s,1-.19*k]
 }
 for(let i=-21;i<21;i++)for(let j=-17;j<=16;j++){
  if(j>=-8&&i>=-12&&i<12)continue
  const x=n=>n===0?0:Math.sign(n)*(10+abs(n)*64)
  const a=x(i),r=x(i+1),p=j*64,q=p+64
  const A=points(a,p),B=points(r,p),C=points(r,q),D=points(a,q)
  b.plane([A,B,C],0x668379)
  b.plane([A,C,D],0x77977d)
 }
}
