import {canopy,gold,disc,globe,steel} from './kit.js'

const sausage=0xa23a25, toast=0xd88a3a, char=0x3b1a12, iron=0x141217
const ember=0xff5a1e, green=0x5fa832

// The grill is visible from both ends of the street. Each licking flame
// has three nested ribbons. The pale core curls inside the orange edge.
function tongue(act,bx,h,lean,w,depth){
 for(const f of [-1,1])for(const [cut,amp,z,ink] of [
  [1,1,0,0xff3d12],[.812,.72,.005,0xffa20b],[.642,.46,.010,0xfff487]
 ]){
  let last
  for(const [v,half,bend] of [
   [0,.28,0],[.31,.48,.06],[.55,.44,.47],[.70,.31,.26],[.84,.17,.48],[1,0,1.08]
  ]){
   const x=bx+lean*bend*cut,y=h*cut*v
   const pair=[-1,1].map(s=>[x+s*half*w*amp,y,depth+f*(.013+z)])
   if(last){
    const face=[last[0],last[1],pair[1]]
    if(half)face.push(pair[0])
    act.face(f>0?face:face.reverse(),ink)
   }
   last=pair
  }
 }
}

export function grill(b,act){
 b.box(0,.918,0,2.36,.032,1.23,gold)
 b.box(-.12,.964,0,1.72,.06,.66,iron)
 b.box(-.12,.998,0,1.64,.018,.58,0x1b181d)
 b.box(-.12,.965,.334,1.54,.018,.012,ember)

 globe(b,-.12,1.05,-.125,.76,.105,.095,toast,12,7)
 globe(b,-.12,1.05,.185,.76,.105,.095,toast,12,7)

 b.rod([-.72,1.15,.03],[.48,1.15,.03],.135,sausage,12)
 globe(b,-.72,1.15,.03,.135,.135,.135,sausage,12,6)
 globe(b,.48,1.15,.03,.135,.135,.135,sausage,12,6)

 for(const x of [-.62,-.43,-.24,-.05,.14,.33]){
  b.box(x,1.15,.158,.04,.16,.032,char,0,.62)
  b.box(x,1.276,.03,.045,.03,.17,char,.7,0)
 }
 const zig=[-.68,-.54,-.40,-.26,-.12,.02,.16,.30,.44]
 for(let i=0;i<zig.length-1;i++){
  const y0=i%2?1.243:1.178, y1=i%2?1.178:1.243
  b.rod([zig[i],y0,.146],[zig[i+1],y1,.146],.022,gold,6)
 }
 for(const [x,y] of [[-.57,1.212],[-.08,1.218],[.39,1.202]]){
  disc(b,x,y,.164,.064,.026,green,10)
  disc(b,x,y,.179,.043,.014,0x8fce4d,10)
 }

 b.cap(.98,.934,.43,.07,.28,0xd8201c,10)
 globe(b,.98,1.214,.43,.07,.045,.07,0xd8201c,10,5)
 b.cap(.98,1.06,.43,.073,.028,gold,10)
 b.cap(.98,1.25,.43,.03,.06,steel,8)
 b.box(.98,1.322,.43,.10,.034,.046,0x222228)
 b.box(1.012,1.352,.43,.11,.022,.034,0x222228)
 b.box(.98,1.145,.499,.085,.10,.012,0xf3ead6)
 b.rod([1.035,1.31,.43],[1.06,1.23,.47],.016,0x15151a,6)
 b.rod([1.06,1.23,.47],[1.045,1.13,.50],.016,0x15151a,6)

 canopy(b,.18,1.83,1.90,.64,7,0xd62828,0xff7a1a,-.09)
 for(const [x,h] of [[-.72,1.87],[1.10,1.71]]){
  b.cap(x,.902,-.27,.036,h-.902,gold,6)
  b.cap(x,.902,-.27,.059,.093,steel,7)
 }

 act.lit=true
 const tongues=[[-.62,.49,-.124,.258],[-.42,.61,.09,.282],[-.22,.55,-.075,.288],
  [-.02,.658,.125,.32],[.19,.47,.093,.265],[.39,.565,-.103,.291],[.58,.44,.087,.226]]
 for(const [i,parts] of tongues.entries())tongue(act,...parts,i%2?.029:-.024)

 return function(model,t){
  const s=Math.sin
  model.position.set(-.08,1.032+.017*s(t*3.2),-.221+.012*s(t*2.1))
  model.rotation.set(.015*s(t*2.6),.045*s(t*1.7),.05*s(t*3))
  model.scale.y=.998+.086*s(t*6.66)+.053*s(t*11.7)
 }
}
