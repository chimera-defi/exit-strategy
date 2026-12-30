import {TAU,prop,place,steel,brass,red,paper,coal} from './art.js'
import {globe,disc,arc,dial} from './metal.js'
import {premiere} from './premiere.js'

const {sin,cos,PI}=Math
const black=0x1b1220,ruby=0xb51228,wine=0x64162d,leaf=0xffc951
const teal=0x163b4b,ochre=0xce6528,candy=0xf3503b,flesh=0xffb978
const titles=['A LIGHT FOR YOU','BETWEEN OUR HANDS','UNDERTOW','FETCH THE FAR SIDE']
const pairs=[-1,1]
// A pair of lit cases fits between the two brass piers on each wing.
const inner=12.057,outer=21.405,bay=(inner+outer)/2

function reel(root,b,x){
 const y=19.341,z=.019
 const c=prop('Coming attractions')
 disc(c,0,0,0,2.214,.68,black,32)
 for(const i of pairs){
  disc(c,0,0,i*.362,2.28,.151,leaf,32)
  disc(c,0,0,i*.45,2.009,.095,ochre,32)
  disc(c,0,0,i*.496,.592,.174,brass,24)
  disc(c,0,0,i*.56,.279,.239,steel,12)
  for(let j=0;j<6;j++){
   const a=j*TAU/6
   disc(c,1.321*cos(a),1.321*sin(a),i*.5,.549,.063,leaf,11)
   disc(c,1.321*cos(a),1.321*sin(a),i*.542,.483,.06,black,11)
  }
 }
 dial(c,0,0,.499,2.239,32,.216,.063,teal,teal)
 b.rod([0,14,-1],[x,y,-1],.273,steel)
 disc(b,x,y,-.918,.441,1.546,brass)
 return place(root,c.finish(),x,y,z)
}

function cases(b,kit,i){
 const f=i<2?-1:1,x=f*bay+(i%2?1:-1)*1.909
 b.box(x,3.546,-1.043,3.758,6.821,.801,teal)
 b.box(x,3.665,-.619,3.585,6.251,.163,brass)
 b.box(x,3.739,-.521,3.373,5.888,.207,black)
 kit.print(i+6,3.034,4.551,x,4.313,-.391)
 kit.sign(titles[i],'#36152a','#ffe8a6',3.238,.647,x,1.65,-.353,{style:'dome'})
 for(const d of pairs){
  for(let j=0;j<11;j++){
   const y=1.366+j*.512
   const a=x+d*1.737
   disc(b,a,y,-.45,.067,.153,paper,6)
   kit.glow(a,y,-.36,.34,leaf)
  }
 }
 b.box(x,6.936,-.423,3.486,.144,.753,brass)
 b.box(x,6.707,-.249,3.152,.167,.233,paper)
}

function attendant(root,b,kit){
 // Projecting fluted brass box office and a velvet rope.
 b.cap(0,.084,.144,1.738,.19,black,16)
 b.cap(0,.239,.144,1.471,1.013,wine,16)
 for(let j=-5;j<=5;j++){
  const a=j*.278
  b.cap(1.462*sin(a),.258,.144+1.462*cos(a),.092,.91,j%2?brass:ruby,7)
 }
 b.cap(0,1.187,.144,1.613,.227,leaf,20)
 b.cap(0,1.358,.144,1.602,.119,black,20)
 b.cap(0,3.468,.144,1.535,.252,leaf,20)
 b.cap(0,3.647,.144,1.33,.384,ruby,20,1.13)
 kit.sign('TICKETS','#791529','#fff0b5',2.648,.547,0,3.372,1.619,{style:'cinema'})
 for(const d of pairs){
  b.cap(d*1.12,1.437,.951,.089,2.199,brass,8)
  for(let j=0;j<4;j++){
   const x=d*(1.872+2.524*j)
   b.cap(x,.074,1.309,.294,.13,steel,12,.184)
   b.cap(x,.201,1.309,.063,.837,brass)
   globe(b,x,1.102,1.309,.149,.153,.149,leaf,8,4)
   if(j===3)continue
   arc(b,t=>[x+d*2.524*t,1.046-1.785*t*(1-t),1.309],6,.065,ruby)
  }
 }
 // The usher stamps the next paper ticket.
 globe(b,0,1.614,.438,.552,.59,.429,red)
 for(const d of pairs){
  globe(b,d*.198,1.771,.908,.208,.116,.127,black)
  globe(b,d*.652,1.544,1.098,.193,.139,.21,paper)
 }
 b.box(.663,1.485,1.327,.446,.017,.302,leaf,.156)
 b.box(-.669,1.535,1.052,.284,.104,.267,wine)
 const usher=prop('The Palace night shift')
 globe(usher,0,.034,.012,.573,.476,.446,0xffdb9f,16)
 for(const f of pairs){
  globe(usher,f*.387,.495,.026,.148,.367,.138,paper)
  globe(usher,f*.39,.503,.149,.078,.297,.032,flesh,9)
  globe(usher,f*.228,.041,.421,.084,.124,.06,black)
  globe(usher,f*.212,.096,.477,.026,.032,.016,paper,7,5)
  globe(usher,f*.094,-.126,.444,.146,.114,.101,paper)
 }
 globe(usher,0,-.045,.511,.083,.061,.092,wine)
 usher.cap(0,.362,.078,.494,.083,steel,16)
 usher.cap(0,.438,.045,.346,.191,ruby,16,.297)
 disc(usher,0,.51,.375,.069,.046,leaf,8)
 const head=place(root,usher.finish(),0,2.309,.571)
 return t=>{head.rotation.y=.424*sin(1.86*t);head.rotation.x=.066+.135*cos(t*3.72)}
}

export function movie(root,b,kit,entrance){
 // Four premieres flank the main feature.
 b.box(0,5.526,-9.438,2*outer-.399,11.02,15.669,wine)
 b.box(0,5.894,-1.488,22.941,11.652,1.261,teal)
 for(let i=0;i<4;i++)cases(b,kit,i)
 for(const f of pairs){
  for(const a of [inner,outer]){
   const x=f*a,h=a>15?9.32:13.764
   b.box(x,h*.5,-.96,1.676,h,1.999,brass)
   b.box(x,h*.5,.019,1.373,h-.314,.337,ruby)
   b.box(x,h*.5,.191,.776,h-.439,.164,wine)
   for(let j=0;j<20;j++){
    const y=1+j*(h-1.742)/19
    disc(b,x,y,.298,.155,.133,leaf,9)
    kit.glow(x,y,.397,.629,leaf,23-1.21*j)
   }
   for(let i=0;i<3;i++)b.box(x,h-.844+i*.412,-.471,2.079-i*.284,.256,2.018,leaf)
   globe(b,x,h+.518,-.352,.381,.564,.373,paper)
   kit.glow(x,h+.56,.049,1.914,0xffd062)
  }
  for(const y of [7.23,7.63,10.223])b.box(f*bay,y,-1.213,outer-inner,.217,1.348,y>7.5?leaf:red)
  for(let j=0;j<13;j++){
   const h=2.132-.176*Math.abs(6-j)
   b.box(f*(bay+(j-6)*.594),8.961,-1.219,.293,h,1.092,j%2?candy:leaf)
  }
  for(let i=0;i<3;i++){
   const x=f*(3.52+2.865*i)
   b.box(x,2.181,-.692,2.853,4.157,.641,leaf)
   for(const k of pairs){
    const u=x+k*.685
    b.box(u,2.032,-.312,1.326,3.728,.197,ruby)
    b.box(u,2.947,-.191,1.136,1.561,.087,black)
    b.box(u,2.947,-.146,.985,1.409,.049,i===1?paper:0xffa636)
    b.box(u,.861,-.157,1.056,.882,.168,wine)
    b.box(x+k*.169,1.692,-.009,.095,.819,.104,brass)
   }
   b.box(x,3.718,-.069,2.843,.16,.74,brass)
  }
  for(let j=0;j<3;j++){
   const x=f*(10.44-.486*j)
   b.box(x,7.871,-.774,.427,7.103+.707*j,1.576,j===1?leaf:ruby)
  }
  for(let i=0;i<6;i++)b.box(f*6.28,7.631+.694*i,-.41,5.179,.187,.708,i%2?leaf:ruby)
  const w=f*8.01
  b.box(w,12.493,-1.915,4.547,4.085,3.242,brass)
  b.box(w,12.493,-.284,4.258,3.935,.125,teal)
  kit.print(3,3.644,3.652,w,12.523,-.195)
  for(let n=0;n<7;n++){
   const z=-3.134-n*2.013
   b.box(f*(outer-.098),5.519,z,.421,10.769,1.047,teal)
   b.box(f*(outer+.122),6.148,z,.176,8.336,.569,ochre)
  }
 }
 // The marquee projects above the two lines and wraps around the ticket hut.
 b.box(0,5.07,.596,22.619,2.342,3.866,black)
 for(const y of [3.99,6.173]){
  b.box(0,y,.622,22.87,.202,4.06,leaf)
  b.box(0,y+.142,.636,22.91,.121,4.271,ruby)
 }
 for(let i=-21;i<=21;i++)for(const y of [4.079,6.173]){
  disc(b,i*.521,y,2.744,.103,.119,paper,8)
  kit.glow(i*.521,y,2.83,.572,leaf,23+i*.782)
 }
 const marquee=kit.sign('NOW PLAYING   •   BURN RATE','#fff4ba','#6f1225',21.732,1.653,0,5.14,2.56,{style:'show'})
 b.box(0,8.604,.123,17.635,3.917,1.241,teal)
 b.box(0,8.588,.756,17.7,3.532,.374,leaf)
 kit.sign('THE PALACE','#860d26','#ffebac',17.257,3.136,0,8.627,.967,{style:'cinema'})
 // Projector crown. Both reels turn on metal spindles.
 b.box(0,12.007,-2.631,9.79,9.273,3.899,teal)
 for(let i=-6;i<=6;i++){
  const h=6.9-.513*Math.abs(i)
  b.box(i*.758,10.559+.5*h,-.413,.674,h,.714,i%2?brass:ruby)
  b.box(i*.758,10.575+.5*h,-.044,.185,h,.116,leaf)
 }
 b.box(0,15.736,-.803,8.003,2.91,2.727,steel)
 b.box(0,15.736,.565,7.481,2.386,.124,ruby)
 for(const f of pairs)for(let i=0;i<3;i++)b.box(f*2.48,15.27+i*.458,.716,1.547,.136,.142,leaf)
 for(const [z,r,c] of [[.897,1.416,brass],[1.277,1.167,black],[1.646,.981,0x317da3],[1.847,.687,paper]]){
  disc(b,0,15.706,z,r,.454,c,20)
 }
 kit.glow(0,15.71,2.112,3.661,0xffb452)
 const a=reel(root,b,-2.427),d=reel(root,b,2.427)
 const usher=attendant(root,b,kit)
 const show=premiere(root.parent,marquee,entrance)
 const play=t=>{a.rotation.z=t*.575;d.rotation.z=t*.575+.323;usher(t);show.play(t)}
 play.setShow=show.setShow
 return play
}
