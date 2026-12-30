import {batch} from './masonry.js'
import {painted} from './painted.js'
import {wharf} from './wharf.js'
import {gable} from './gables.js'
import {courtyard} from './rear.js'
import {financial} from './financial.js'
import {finishLot} from './ends.js'

function stream(seed){
 let x=seed|0
 return ()=>{
  x=(x+0x6d2b79f5)|0
  let a=Math.imul(x^x>>>15,x|1)
  a^=a+Math.imul(a^a>>>7,a|61)
  return ((a^a>>>14)>>>0)/4294967296
 }
}
const cream=0xffefc9,ink=0x203144
const shell=[0xe2896d,0xecc37c,0x86bbaa,0xf5dfb5,0x88afba,0xb55d4c,0xe0b9a2]
const canvas=[0xc03533,0xea9c28,0x0e7065,0x1d5260,0x1c5484,0xab4247]
function shade(b,x,y,w,c){
 const n=2*Math.ceil(w/.86)+1,m=w/n
 for(let j=0;j<n;j++){
  const a=x-w/2+(j+.5)*m,color=j%2?cream:c
  b.face([[a-m/2,y-.49,1.22],[a+m/2,y-.49,1.22],[a+m/2,y,.19],[a-m/2,y,.19]],color)
  b.box(a,y-.59,1.22,m,.22,.052,color)
 }
 for(const s of [-1,1]){
  const a=x+s*(w/2-.06)
  b.rod([a,y-.9,.18],[a,y-.49,1.22],.018,ink)
 }
}
function retail(b,top,c){
 const trim=b.pick([ink,0x174843,0x73343c,0x122637]),cloth=b.pick(canvas)
 const plaque=b.i%8
 const width=b.w*.482
 b.box(0,(b.base+top)*.5,.04,width*2,top-b.base,.11,trim)
 for(const dir of [-1,1]){
  const x=dir*(width+1.57)*.5,l=width-1.81
  const sill=Math.max(b.ground(x-l/2),b.ground(x+l/2))+.28
  b.window(x,(top-.35+sill)/2,.1,l,top-.35-sill,cream,0,3,plaque+(dir===b.side?16:0))
  b.box(dir*(width-.11),(top+b.base)/2,.125,.235,top-b.base,.31,trim)
  b.box(x,sill-.153,.147,l,.19,.107,c)
 }
 b.window(0,1.44,.106,2.52,2.85,c,0,2,32+plaque%4)
 b.box(0,1.02,.191,2.33,.069,.077,cream)
 b.box(0,.15,.187,2.4,.28,.09,trim)
 for(const i of [-1,1])b.box(i*.107,1.16,.267,.037,.474,.048,0xc99447)
 b.box(0,top-.11,.166,width*2,.24,.28,trim)
 b.box(0,top+.4,.126,width*2,.94,.18,c)
 b.box(0,top+.86,.242,width*2+.06,.117,.37,trim)
 const sl=Math.min(4.58,b.w-.61)
 b.box(0,top+.396,.251,sl+.12,.927,.13,trim)
 b.pane(0,top+.396,.32,sl,.866,0,plaque,2)
 const wing=b.side*(width-.32)
 b.rod([wing,top+.57,.14],[wing,top+.57,1.56],.044,ink,8)
 b.box(wing,top+.203,.86,.108,.598,1.406,trim)
 for(const dir of [-1,1])b.pane(wing+dir*.057,top+.203,.86,1.37,.539,dir*Math.PI/2,plaque,2)
 if(b.r()>.18)shade(b,0,top-.075,width*2-.38,cloth)
}
function mission(b){
 const c=b.pick(shell),cap=b.pick([cream,0x454451,0xf4dcc0,0x174843])
 const brick=b.i%3===0
 const height=4.4+3.26*(b.floors-1)
 const d=10+2*b.r()
 b.box(0,(height+b.base)/2,-d/2,b.w,height-b.base,d,brick?0xc36951:c,0,0,brick?5:0)
 retail(b,3.37,c)
 const n=Math.max(3,Math.floor(b.w/2.5))
 const col=(b.w-.6)/n
 for(let i=1;i<b.floors;i++){
  const y=4.35+(i-1)*3.26
  for(let j=0;j<n;j++){
   const x=(j-(n-1)*.5)*col
   b.window(x,y+1.52,.012,col*.62,2.08,cap,0,2)
  }
  b.box(0,y+.024,.051,b.w,.135,.228,cap)
 }
 for(const a of [-1,1])b.box(a*(b.w/2-.126),(height+4.4)/2,.08,.23,height-4.4,.204,cap)
 b.box(0,height+.075,.087,b.w,.22,.42,cap)
 b.box(0,height+.31,.074,b.w,.22,.53,cream)
 b.box(0,height+.46,-d/2,b.w,.149,d+.69,cap)
 b.box(b.w*(b.r()-.5)*.49,height+1,-4,2.35,.96,2.78,0x63727a)
 return {height,depth:d}
}
// Replay the same floor plans for the cross streets without constructing
// another set of front meshes. A window consumes one draw from the lot seed.
function blank(){}
const plans={box:blank,face:blank,pane:blank,rod:blank,origin:blank,front:r=>r}
export function createBlock(options={}){
 return terrace(options,false)
}
export function createRear(options={}){
 return terrace(options,true)
}
function terrace({index=0,side=1,start=0,end=start+48,ground=()=>0,style='mission',seed=0,rear=29.25},reverse){
 const r=stream(seed^Math.imul(index+1,697999)^Math.imul(side,42289))
 const pick=a=>a[Math.floor(r()*a.length)]
 const surface=batch((reverse?'Courtyard ':'')+style+' '+index+' '+side,reverse?-side:side)
 const geometry=reverse?plans:surface
 const other=stream(seed^Math.imul(index+7,71119)^Math.imul(side,1097))
 const count=Math.max(1,Math.round((end-start)/({painted:8,financial:15,wharf:12}[style]||10)))
 const width=(end-start)/count
 for(let i=0;i<count;i++){
  // Sink the party walls by the depth of the corner drain and sill.
  const reveal=style==='financial'?.8:.224
  const corner=style==='painted'&&i===0&&(index%2===0||side===1)
  const a=corner?1.28:i===0?reveal:0,z=i===count-1?reveal:0
  const center=start+(i+.5)*width+(a-z)*.5,y=ground(center)+.16
  const rise=x=>ground(center-side*x)+.16-y
  const floors=style==='financial'?pick([5,6,8,10,12]):style==='wharf'?pick([2,2,3]):pick([2,3,3,4])
  geometry.origin(side*13,y,-center)
  const w=width-a-z-.048
  const b={...geometry,window:geometry.front(r),w,floors,style,side,i:i+Math.abs(index)*11+(side===1?(style==='financial'||style==='wharf'?2:4):0),r,pick,ground:rise,base:Math.min(-.32,rise(w/2)-.32,rise(-w/2)-.32)}
  const lot=style==='painted'?painted(b):style==='wharf'?wharf(b):style==='financial'?financial(b,i,count):mission(b)
  if(corner)gable(b,side,lot)
  if(reverse){
   surface.origin(side*rear,y,-center)
   const back={...surface,w,style,i:b.i,floors,side:-side,r:other,window:surface.front(other),pick:a=>a[Math.floor(other()*a.length)],base:b.base,ground:x=>rise(-x)}
   courtyard(back,lot,rear-13-lot.depth,i===0?-side:i===count-1?side:0)
  }else finishLot(b,lot,i,count,index,corner)
 }
 return surface.finish()
}
