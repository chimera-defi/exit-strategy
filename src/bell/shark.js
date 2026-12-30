import {group,pivot,mat,oval,disc,torus,rod,tube,patch,navy,indigo,lagoon,teal,
 blush,coral,oxblood,cream,brass,gold,butter,white} from './kit.js'

const {PI,sin,cos,min,max,sqrt,exp}=Math
const TAU=2*PI,sides=[1,-1]
const lining=mat(indigo,.46,.12),edge=mat(gold,.27,.54),lip=mat(coral,.33,.18)
const enamel=mat(0xffffff,.37,.19),ivory=mat(white,.4,.06),teak=mat(oxblood,.41,.13)

// Keel stations in metres. Advance to starboard around each cross-section.
// The upward sweep at the blunt bow leaves a generous smile below the eyes.
const keel=[
 [-35.25,24.64,.06,.062],[-35,24.53,1.63,1.88],[-34.20,24.4,3.06,3.52],
 [-32.2,24.22,4.55,5.08],[-29,24,5.95,6.52],[-24,23.69,7.23,7.43],
 [-18,23.48,8.16,8.09],[-11,23.35,8.75,8.38],[-4,23.30,8.9,8.44],
 [4,23.31,8.54,8.05],[12,23.42,7.29,6.78],[18,23.44,5.76,5.19],
 [22,23.39,4.42,3.86],[24,23.35,3.5,3],[28,23.3,1.87,1.58]
]
function point(x,a,offset=0){
 let i=1
 while(i<keel.length-1&&x>keel[i][0])i++
 const left=keel[i-1],right=keel[i],len=right[0]-left[0],u=(x-left[0])/len
 const prev=keel[max(0,i-2)],next=keel[min(keel.length-1,i+1)]
 const at=k=>{
  const v=(right[k]-prev[k])/(right[0]-prev[0])
  const w=(next[k]-left[k])/(next[0]-left[0])
  return left[k]+u*u*(3-2*u)*(right[k]-left[k])+len*u*(1-u)*((1-u)*v-u*w)
 }
 const seam=.022*cos(24*a)+offset
 return [x,at(1)+(at(2)+seam)*cos(a),(at(3)+seam)*sin(a)]
}
function airbag(p){
 const coats=[
  [0,.45,0x156182],[.45,1.77,navy],[1.77,1.83,gold],[1.83,1.97,coral],
  [1.97,2.025,oxblood],[2.025,2.51,cream],[2.51,2.56,brass],[2.56,PI,0xffd697]]
 for(const side of sides)for(const [lo,hi,colour] of coats){
  const n=Math.max(1,Math.round((hi-lo)*14))
  patch(p,n,(keel.length-1)*3,(u,v)=>{
   const k=v*(keel.length-1),i=min(keel.length-2,Math.floor(k))
   return [...point(keel[i][0]+(k-i)*(keel[i+1][0]-keel[i][0]),side*(lo+u*(hi-lo))),colour]
  },enamel,side<0)
 }
 // Circumferential brass frames take tension from the cable sockets.
 for(const x of [-32.95,-19,-11,11,19.5,25.9]){
  const broad=x===-11||x===11
  const w=broad?.57:.25
  const profile=[[-1,.055,brass],[-.92,.17,butter],[-.6,.18,gold],
   [-.54,.136,brass],[.54,.136,brass],[.61,.18,gold],[.93,.17,butter],[1,.055,brass]]
  patch(p,52,profile.length-1,(u,v)=>{
   const [dx,r,c]=profile[Math.round(v*(profile.length-1))]
   return [...point(x+w*dx,TAU*u,r),c]
  },mat(0xffffff,.29,.45))
  for(let i=0;i<20;i++)oval(p,point(x,TAU*(i+.5)/20,.185),[.089,.091,.089],edge,null,6,3)
 }
 rod(p,[-35.46,24.64,0],[-35.08,24.64,0],.4,1.46,edge,24)
 for(const s of sides){
  for(const a of [.46,.88,2.39]){
   tube(p,keel.slice(2).map(([x])=>point(x,a*s,.019)),.062,edge,5,39)
  }
  for(const x of [-8,-5.34,-2.67,0,2.67,5.34,8]){
   const at=point(x,1.524*s,.09)
   const g=group(p,at,[0,s>0?.019*x:PI-.019*x,0])
   rod(g,[0,0,-.2],[0,0,.086],.722,.713,lining,20)
   torus(g,[0,0,.102],.591,.128,edge,null,5,18)
   disc(g,[0,0,.134],.534,mat(0x074051,.195,.44),null,18)
   disc(g,[0,0,.148],.456,mat(x?0x58cbc5:butter,.23,.26),null,16)
   oval(g,[-.134,.163,.16],[.197,.077,.034],ivory,[0,0,.45],8,4)
  }
 }
}

// The teeth wrap on the pressure vessel, so both faces keep the same
// silhouette even in the shot that looks straight up the bow.
function grin(p,s){
 function mouth(u,v,out){
  const x=-34.83+15.03*u
  const width=.072+.53*Math.pow(max(0,sin(u*PI)),.68)
  const a=1.94+.179*sin(u*PI)-.265*u*u+width*(v-.5)
  return point(x,a*s,out)
 }
 const rim=[[0,brass],[.045,butter],[.071,coral],[.131,oxblood],
  [.168,0x260f25],[.807,0x260f25],[.84,oxblood],[.95,coral],[1,brass]]
 patch(p,8,36,(v,u)=>{
  const [k,c]=rim[Math.round(v*8)]
  return [...mouth(u,k,.21),c]
 },enamel,s<0)
 for(const bottom of [0,1])for(let i=0;i<(bottom?8:9);i++){
  const k=.054+(i+.5*bottom)*.098,base=bottom?.844:.122
  const to=bottom?.558:.612
  patch(p,3,4,(v,u)=>{
   const x=k+.092*u
   const h=1-Math.abs(2*u-1)
   return [...mouth(x,base+(to-base)*(.025+v*h),.27+.055*(1-v)),v>.8?cream:white]
  },ivory,(s<0)!==!!bottom)
 }
 const eye=group(p,point(-25.26,1.283*s,.092),[-.278,s>0?-.19:PI+.19,0],'Lookout')
 rod(eye,[0,0,-.45],[0,0,.207],1.66,1.58,lining,32)
 torus(eye,[0,0,.144],1.404,.197,edge,null,8,32)
 oval(eye,[0,0,.24],[1.315,1.315,.438],ivory,null,24,12)
 const pupil=group(eye,[.18*s,-.22,.568])
 oval(pupil,[0,0,0],[.946,.946,.283],mat(0x189ca5,.25,.19),null,20,11)
 oval(pupil,[.09*s,-.085,.102],[.77,.77,.24],mat(0x070d21,.17,.08),null,20,11)
 oval(pupil,[-.142*s,.257,.325],[.23,.23,.094],ivory,null,10,6)
 oval(pupil,[.373*s,.012,.334],[.099,.099,.063],ivory,null,8,4)
 tube(eye,[[-1.85*s,.99,.353],[-.97*s,1.54,.405],[.86*s,1.755,.284],[1.72*s,1.63,.19]],.167,edge,8)
 oval(p,point(-33.76,1.44*s,.08),[.38,.234,.21],lining,[0,-.523*s,.36],14,8)
 for(let i=0;i<3;i++){
  const x=-17.32+i*1.77
  const path=Array.from({length:7},(_,k)=>point(x-.41*sin(PI*k/6),s*(1.11+.753*k/6),.122))
  tube(p,path,.353,lining,7,9)
  tube(p,path.map(([x,y,z])=>[x-.165,y,z+.242*s]),.113,edge,6,9)
 }
}

function sail(parent,profile,flip){
 const m=profile.length-1
 const skin=mat(0xffffff,.395,.246)
 patch(parent,20,m,(u,v)=>{
  const [x,y,z,w,d]=profile[Math.round(m*v)]
  const a=u*TAU
  return [x+w*cos(a),y,z+d*sin(a),v===1?butter:v>.78?coral:cos(a)<-.88?gold:cos(a)>.8?oxblood:coral]
 },skin,flip)
}
export function shark(parent){
 const p=group(parent,null,null,'Lady Fortune • air chambers')
 airbag(p)
 for(const s of sides)grin(p,s)
 sail(p,[[.54,31.12,0,6.32,1.35],[.6,32.24,0,4.85,1.14],
   [1.3,33.23,0,3.18,.97],[2.5,34.65,0,2.13,.77],[4,35.81,0,1.31,.43],
   [5.67,36.73,0,.55,.175],[6.36,37.03,0,.05,.04]],true)
 const fins=sides.map(s=>{
  const fin=pivot(p,[-9.5,19.75,6.16*s],'Balance vane')
  sail(fin,[[0,.96,0,3.68,1.43],[.37,.1,1.16*s,3.12,1.27],
    [1.14,-1.47,3.04*s,2.43,.94],[2.16,-2.74,4.8*s,1.77,.67],
    [3.62,-3.88,6.14*s,1.12,.41],[5.2,-4.58,7.17*s,.5,.21],
    [5.7,-4.79,7.58*s,.056,.055]],false)
  return fin
 })
 return (time,ring)=>{
  const kick=ring<0?0:sin(10*ring)*exp(-2.51*ring)
  for(const [i,s] of sides.entries())fins[i].rotation.x=-s*(.047*sin(1.34*time)+.215*kick)
 }
}
