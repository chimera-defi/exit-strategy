import * as T from 'three'
import {prop,place,brass,steel,paper} from './art.js'
import {ground} from './course.js'

const {abs,min,max,ceil,atan,hypot}=Math
const schemes=[
 [0x707b64,0xd5b18a,0x296052,0xf6dbaa],
 [0x763027,0xffd183,0xd13b20,0xffedb5],
 [0x193348,0xa84b2a,0x127982,0xffcd48],
 [0x351627,0x81192b,0xbe3532,0xfed766],
 [0x142436,0x39556b,0x157474,0x72ebe7],
 [0x543b31,0xb47c53,0x8c362a,0xf8d898]
]

// A stepped plinth takes up the fall between the cross streets. The stairs
// meet the sidewalk in three short flights, each with its own first riser.
export function esplanade(root,kit,id,f,s){
 const [shade,stone,trim,band]=schemes[id]
 const at=x=>ground(s-f*x)-ground(s)
 const pitch=at(f)
 const lift=13.38*pitch+.08
 const deck=lift+.087
 const run=1.03+lift*1.79
 const base=prop('Steps from the boulevard')
 const {box,cap,rod}=base
 const dir=atan(f*pitch)
 const depth=run+23.32
 const old=id===0||id===5
 const flank=2.934
 const far=-run-.77
 const entrance=id===3?{at,dir,deck,far,steps:[]}:null
 const bottom=at(-f*22)-1.21
 box(0,(deck+bottom)/2,(far-depth)/2,47.78,deck-bottom,depth+far,shade)
 box(0,deck-.087,(far-depth)/2,47.78,.174,depth+far+.027,id===5?0x9b6b4c:0xc2ac95)
 // The lip and a run of joints tie the upper concourse to the entrances.
 for(let j=0;j<20;j++){
  const n=2.385
  box((j-9.5)*n,deck-.002,far-.418,n-.031,.021,.795,j%2?stone:band)
 }
 for(let k=-1;k<=1;k++){
  const x=k*1.96,y=at(x)
  const rise=deck-y,n=max(2,ceil(rise/.183)),step=rise/n,d=(run+.737)/n
  for(let j=0;j<n;j++){
   const h=y+step*(j+1),z=-.043-d*(j+.5)
   entrance?.steps.push({x,h,z,step,d})
   box(x,(h+bottom)/2,z,1.96,h-bottom,d+.012,old?0xd4c0aa:0x9b8272)
   box(x,h-.025,z,1.958,.055,d+.022,j%2?0xf0dec2:0xe8cda8)
   box(x,h-.028,z+d*.5+.013,1.953,.059,.02,j===n-1?band:stone)
  }
 }
 for(const i of [-1.5,-.5,.5,1.5]){
  const x=i*1.96,y=at(x),a=[x,y+1.018,-.179],b=[x,deck+.94,far+.189]
  rod(a,b,.055,brass,7)
  const N=ceil(run*1.13)
  for(let j=0;j<=N;j++){
   const u=j/N,h=a[1]*(1-u)+b[1]*u,z=a[2]*(1-u)+b[2]*u
   cap(x,h-1.11,z,.057,1.106,steel,6)
  }
  if(abs(i)>1){
   cap(x,y-.19,a[2],.173,1.315,trim,8)
   cap(x,y+1.115,a[2],.196,.083,brass,8)
   cap(x,y+1.198,a[2],.166,.275,paper,8,.117)
   kit.glow(x,y+1.372,a[2]+.14,.74,band)
  }
 }
 // The uphill edge becomes a retaining curb. At the downhill end there
 // is room for a tiled poster arcade just below the rail.
 for(const side of [-1,1]){
  const width=(23.889-flank)/7,sign=f*side
  for(let j=0;j<7;j++){
   const x=sign*(flank+width*(j+.5)),y=at(x),z=far/2
   const high=max(at(x+width/2),at(x-width/2))
   const h=max(deck,high+.094),front=-.037
   box(x,(bottom+h)/2,z-.062,width+.008,h-bottom,-far-.076,stone)
   box(x,h-.11,z-.018,width-.011,.22,-far+.006,shade)
   box(x,h-.019,z-.027,width-.018,.143,-far+.081,old?0xeed4b4:band)
   const top=h-.3,room=top-high
   if(room>.62){
    const dh=room-.12
    box(x,top-dh*.5,front-.05,width-.194,dh,.052,shade)
    box(x,top-.073,front-.02,width-.219,.145,.035,trim)
    box(x,top-dh+.051,front-.019,width-.203,.102,.044,trim)
    for(const t of [-1,1])box(x+t*(width*.5-.164),top-dh/2,front-.015,.13,dh,.062,band)
    if(room>2.42&&j%3===1){
     const u=min(room-.47,2.1)
     box(x,top-dh/2,front-.01,u+.13,u+.13,.033,trim)
     kit.print(id,u,u,x,top-dh/2,front+.011)
    }else{
     for(let k=-2;k<=2;k++){
      const hh=(dh-.18)*(.95-.23*abs(k))
      box(x+k*.38,top-dh*.5,front-.029,.089,hh,.053,stone)
     }
    }
   }
   if(h-y>.425){
    for(const t of [-1,1])cap(x+t*(width*.5-.043),h+.024,-.211,.062,.885,trim)
    for(const t of [.38,.849])box(x,h+t,-.213,width,.063,.071,t>.6?brass:trim)
    for(let i=-3;i<=3;i++)box(x+i*.337,h+.432,-.212,.049,.871,.05,steel)
   }else{
    // Raised herb beds cover the seam between the hill and the level deck.
    const z=-min(1.05,run*.36)
    box(x,h+.154,z,width-.08,.334,.936,trim)
    for(let i=-3;i<=3;i++){
     cap(x+i*.365,h+.313,z,.309,.28+.15*Math.cos(i+j),i%2?0x3c7254:0x699451,7,.21)
     if((i+j)%3===0)cap(x+i*.365,h+.581,z+.04,.099,.2,id%2?0xe75a28:0xffc346,6,.138)
    }
   }
  }
  // Edge line set into the pavement.
  const x=sign*(flank+23.889)*.5
  const w=(23.889-flank)
  box(x,at(x)+.041,-.015,hypot(w,w*pitch),.078,.129,shade,0,dir)
 }
 root.add(base.finish())
 return {stage:place(root,new T.Group(),0,lift,-run-1.31),entrance}
}
