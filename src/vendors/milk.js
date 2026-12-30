import {TAU,canopy,post,medallion,sides,brass,gold,steel,coal,paper,globe,disc,arc} from './kit.js'

const {sin,cos}=Math
const enamel=0xefe9d2,coffee=0x461e17,copper=0xc45119,scarlet=0xe83e1f
const mint=0x27bb91,blue=0x245770,milk=0xfffdf3,peach=0xff8e85

function cup(b,x,z,h,color){
 b.cap(x,.904,z,h*.25,h*.79,color,10,h*.348)
 b.cap(x,.904+h*.19,z,h*.295,h*.35,0x964623,10,h*.337)
 b.cap(x,.904+h*.77,z,h*.38,h*.083,paper,10)
 b.cap(x,.904+h*.853,z,h*.314,h*.122,0xffddaa,10,h*.267)
 b.box(x,.904+h*.989,z+.055,.072,.013,.024,coffee)
}
export function bean(b,a){
 for(const f of sides){
  post(b,f*1.065,-.515,1.941,coffee)
  b.rod([f*1.065,1.361,-.489],[f*1.065,1.89,.286],.028,copper)
  for(let i=0;i<3;i++)cup(b,f*(.576+.231*(i%2)),.36-.276*i,.315+(i===1?.108:0),i===2?scarlet:paper)
 }
 canopy(b,0,1.922,2.38,1.411,11,scarlet,enamel)
 // A copper espresso boiler, pressure gauge, handles and two spouts.
 b.box(0,1.264,-.246,1.773,.654,.382,steel)
 b.box(0,1.472,-.033,1.811,.284,.213,copper)
 b.box(0,1.617,-.064,1.856,.047,.246,brass)
 for(const x of [-.61,.61]){
  b.cap(x,1.216,.026,.097,.171,brass,8)
  b.rod([x,1.352,.058],[x*1.36,1.352,.159],.039,coal)
  disc(b,x,1.493,.099,.098,.067,enamel,12)
  b.box(x,1.493,.136,.017,.127,.013,scarlet,0,-.606)
 }
 // The oversize house mug rocks on its own saucer.
 b.cap(0,.902,.318,.351,.067,enamel,14,.404)
 a.cap(0,0,0,.259,.396,scarlet,14,.307)
 a.cap(0,.392,0,.317,.039,enamel,14)
 a.cap(0,.431,0,.28,.009,coffee,14)
 medallion(a,0,.203,.269,.154,paper,coffee)
 arc(a,t=>[.246+.212*sin(t*TAU*.5),.24+.135*cos(t*TAU*.5),0],9,.041,scarlet)
 for(const f of sides){
  arc(a,t=>[f*.091+.043*sin(7*t+f),.451+.356*t,.035],8,.021,paper,5)
 }
 return (m,t)=>{
  m.position.set(0,.977,.317)
  m.rotation.set(0,.117*sin(t*2.7),.025*sin(t*3.48))
 }
}

function bottle(b,x,z,h){
 b.cap(x,.902,z,.124,h*.637,milk)
 b.cap(x,.901+h*.637,z,.124,h*.16,milk,8,.066)
 b.cap(x,.9+h*.797,z,.066,h*.158,milk)
 b.cap(x,.901+h*.955,z,.081,h*.058,0xde3426)
 b.cap(x,.902+h*.216,z,.126,h*.304,blue)
}
export function cow(b,a){
 for(const f of sides){
  // Two tilted green banknotes fan out like flags at the milk bar.
  post(b,f*1.071,-.476,1.643,blue)
  canopy(b,f*.857,1.686,.622,1.2,3,mint,milk,-f*.323)
  for(let j=0;j<2;j++){
   const x=f*(.653+.204*j),y=1.485+j*.073
   b.box(x,y,-.492,.193,.622,.045,0x098467,0,-f*.38)
   b.box(x,y,-.46,.159,.581,.031,0x6eed90,0,-f*.38)
   disc(b,x,y,-.435,.068,.025,0x078265,8)
  }
  bottle(b,f*.924,.287,.507)
  bottle(b,f*.674,.377,.392)
  b.cap(f*.78,.902,-.186,.226,.389,steel,9,.188)
  b.cap(f*.78,1.281,-.186,.158,.121,milk)
 }
 // The bell under the chin is the button on a cash register.
 b.box(0,1.039,-.04,1.132,.264,.836,mint)
 b.box(0,1.029,.401,.958,.14,.054,coal)
 for(let j=-3;j<=3;j++)b.box(j*.124,1.029,.447,.088,.089,.056,j===2?gold:paper)
 b.box(0,1.267,-.35,.355,.529,.113,blue)
 globe(a,0,0,0,.478,.318,.325,milk,14,7)
 globe(a,.224,.036,.201,.211,.216,.147,coal,11,6)
 globe(a,-.168,.232,.124,.173,.089,.122,coal,9,5)
 for(const f of sides){
  const u=f*.196
  globe(a,f*.493,.137,-.028,.208,.11,.099,coal,9,5)
  globe(a,f*.525,.139,.028,.141,.064,.066,peach,9,4)
  a.box(f*.617,.039,.068,.092,.134,.027,gold,0,-f*.125)
  arc(a,t=>[f*(.296+.147*t),.211+.181*t*t,-.033],5,.049,brass)
  globe(a,u,.038,.317,.067,.088,.047,f>0?milk:coal,10,5)
  globe(a,u,.034,.343,.049,.067,.041,coal,9,5)
  globe(a,u-.012,.067,.378,.02,.026,.01,milk,7,4)
 }
 globe(a,0,-.113,.296,.294,.143,.138,peach,12,6)
 for(const f of sides)globe(a,f*.11,-.084,.411,.036,.023,.022,0x862d40,7,4)
 a.cap(0,-.368,.235,.133,.137,gold,10,.065)
 a.cap(0,-.398,.235,.151,.041,brass,10)
 return (m,t)=>{
  m.position.set(0,1.532+.028*sin(3.21*t),.044)
  m.rotation.set(.071*cos(t*3.21),.266*sin(t*2),.043*cos(t*2))
 }
}
