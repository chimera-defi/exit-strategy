// The camera passes the starboard side, turns past the tower and settles
// looking along the Golden Gate. These cues live in bay coordinates, in metres.
// After the first three low salutes the echo travels up both suspension cables.
const copper=[1,.27,.078],gilt=[1,.62,.155],honey=[1,.812,.48],pearl=[.89,.965,1]
const ruby=[1,.067,.182],rose=[1,.165,.437],indigo=[.40,.33,1]
const lagoon=[.097,.846,1],mint=[.259,1,.69]
const pi=Math.PI,tau=2*pi
const {sin,cos,sqrt,exp}=Math
export const duration=7
export const sea=-87.908

export function score(){
 const bursts=[],stars=[]
 let seed=381271
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function shell(when,x,h,z,r,form,colour,core=honey){
  const at=[x,sea+h,z]
  const willow=form==='rain',pentagon=form==='star',fan=form==='palm'
  const coast=fan?.48:willow?1.33:.826
  const drag=willow?.91:1.75
  const speed=r*drag/(1-exp(-coast*drag))
  const scale=Math.min(1,.154+.059*r)
  const n=fan?21:pentagon?80:willow?47:r>=46?125:r>=24?78:45
  const offset=rand()*tau
  const tint=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
  const add=(velocity,start,life,length,drag,gravity,radius,hue,phase=rand())=>{
   stars.push({at,velocity,flight:[when+start,life,length,phase],physics:[drag,gravity,radius>0?radius*scale:radius],colour:hue})
  }
  bursts.push({at,when,r,colour,tide:willow?1.65:1})
  // White lift with a thin fuse and a slowing head. Positive ignition
  // time is at the top. The trail is integrated backwards for the launch.
  const span=Math.min(.87,.41+.0027*h),f=(h-1-4.9*span*span)/span
  if(!fan)add([5.6*(rand()-.5),f,3.8*(rand()-.5)],-span,span+.036,span*.7,-1,9.8,.85,honey)
  // Soft air around the powder. A second, much shorter core flares on the beat.
  add([2.4,1.3,1.7],0,willow?2.45:1.56,0,0,0,-r*1.72,colour)
  add([0,0,0],0,.444,0,0,0,-r*.87,core)
  for(let i=0;i<n;i++){
   const j=rand()
   const ring=tau*i/n
   let dx,dy,dz
   if(pentagon){
    // Interpolate between ten alternating radii in the vertical plane.
    const u=i*10/n,k=Math.floor(u),a=.5*pi+k*pi/5,b=a+pi/5
    const l=(k%2?.449:1)*(1-u+k),m=(k%2?1:.449)*(u-k)
    dx=cos(a)*l+cos(b)*m;dy=sin(a)*l+sin(b)*m;dz=(j-.5)*.084-.177*dx
   }else if(fan){
    const a=pi*(.061+.878*(i+.22*rand())/n)
    dx=cos(a);dy=sin(a);dz=(j-.5)*.598
   }else if(willow){
    const a=ring+offset,angle=.154+.955*Math.pow(j,1.26)
    dx=cos(a)*cos(angle);dy=sin(angle);dz=sin(a)*cos(angle)
   }else{
    // Equal-area sphere with tiny independent variations in powder load.
    const t=i*2.39996323+offset
    dy=1-2*(i+.5)/n
    const l=sqrt(1-dy*dy)
    dx=l*cos(t);dz=l*sin(t)
   }
   const v=speed*(pentagon?1:fan?.55+.54*j:willow?.65+.38*rand():.93+.126*rand())
   const life=willow?2.22+1.63*rand():fan?.79+.525*j:pentagon?1.55:1.19+.57*rand()
   const length=willow?1.39:fan?.584:pentagon?.16:.326+.301*rand()
   const spread=willow?1.16:pentagon?.98:fan?.863:.808
   const c=pentagon?colour:willow&&i%11===0?pearl:tint(colour,core,.44*rand())
   add([dx*v,dy*v,dz*v],rand()*(pentagon?.01:.052),life,length,drag,willow?11.8:9.8,
    (.53+Math.min(1,r/42)*.516)*spread,c)
  }
  // Opposite colour in the heart. The short stars stay bright after the
  // outer ring has atomized, so the pose reads at thumbnail size.
  if(!pentagon&&!fan)for(let i=0;i<18;i++){
   const a=offset+i*2.39996,u=i/9-1,rho=sqrt(1-u*u)
   const v=speed*(.28+rand()*.138)
   add([cos(a)*rho*v,u*v,sin(a)*rho*v],.071,1.03+rand()*.12,.45,1.66,9.8,.632,core)
  }
 }
 // Begin in the foreground: the film still points down at the deck.
 // Gold spray crosses the wake, then hands the beat to the far barges.
 for(let i=0;i<5;i++){
  const radius=[6.5,8,7.4,8.5,7.2][i]
  shell(.078+i*.118,88-i*13,1.08,-1197+2.55*i,radius,'palm',i%2?mint:gilt)
 }
 // Close volley over the ferry. Low, wide and only a few metres from the
 // deck camera, so the finish and result card open on a wall of light even
 // at phone size.
 for(const [when,x,h,z,r,colour,core] of [
  [.025,-12,9,-1146,5.4,gilt,honey],[.09,13,12,-1152,6.1,ruby,pearl],
  [.19,-19,15,-1158,6.8,lagoon,pearl],[.3,18,10,-1144,5.1,honey,ruby],
  [.43,-8,21,-1164,7.6,mint,pearl],[.57,22,17,-1160,7.1,rose,gilt],
  [.72,-22,26,-1170,8.4,gilt,pearl],[.88,5,14,-1148,6.3,copper,honey],
  [1.02,-15,31,-1176,9.2,mint,honey],[1.18,16,24,-1168,8.6,lagoon,pearl],
  [1.34,-5,36,-1182,10.2,ruby,pearl],[1.52,20,30,-1174,9.4,gilt,rose]
 ]) shell(when,x,h,z,r,'sun',colour,core)
 // A bright crown behind the deck fills the portrait frame from top to deck.
 for(const [when,x,h,z,r,colour,core] of [
  [.05,0,44,-1250,26,gilt,pearl],[.27,-34,62,-1300,32,ruby,honey],
  [.48,36,58,-1280,30,lagoon,pearl],[.7,-12,78,-1350,38,honey,ruby],
  [.94,28,70,-1320,34,mint,pearl],[1.16,-40,88,-1370,44,rose,gilt],
  [1.38,14,64,-1290,32,copper,pearl],[1.6,-16,96,-1390,46,gilt,honey]
 ]) shell(when,x,h,z,r,'sun',colour,core)
 shell(.319,78,4.76,-1204,4.98,'sun',ruby,honey)
 shell(.503,48,4.1,-1189,4.13,'sun',lagoon,pearl)
 shell(.656,34,4.58,-1188,4.66,'sun',copper,honey)
 shell(.907,-31,5.5,-1208,5.24,'sun',honey,ruby)
 for(let i=0;i<5;i++)shell(.041+.092*i,343-65*i,1.3,-1371-14*i,9+1.93*i,'palm',i%2?copper:mint)
 shell(.031,346,15,-1437,15,'sun',ruby)
 shell(.117,234,17,-1426,19,'sun',lagoon)
 shell(.194,112,19,-1436,17,'sun',gilt,rose)
 shell(.346,-63,20,-1437,22,'sun',copper,mint)
 shell(.168,41,97,-1489,46,'sun',gilt,rose)
 shell(.385,-80,123,-1451,49,'sun',lagoon,pearl)
 shell(.664,164,132,-1463,59,'rain',gilt,copper)
 shell(.66,19,24,-1479,14,'star',honey)
 shell(.893,98,28,-1422,13,'star',rose)
 shell(.98,-107,31,-1450,19,'star',mint)
 shell(1.05,-39,64,-1471,29,'rain',gilt,ruby)
 shell(1.18,93,76,-1448,32,'sun',ruby,honey)
 shell(1.285,-11,156,-1512,62,'star',honey)
 shell(1.427,-179,129,-1431,58,'rain',rose,pearl)
 shell(1.616,236,108,-1419,46,'sun',mint,indigo)
 shell(1.385,148,24,-1440,22,'sun',mint)
 shell(1.525,-137,26,-1419,20,'sun',rose)
 shell(1.778,152,29,-1421,19,'star',honey)
 shell(1.886,-146,33,-1434,18,'star',lagoon)
 shell(1.62,65,21,-1415,23,'rain',gilt,pearl)
 shell(1.76,-56,24,-1434,23,'rain',honey,rose)
 shell(1.72,14,39,-1452,20,'sun',ruby,pearl)
 shell(1.905,13,91,-1492,42,'sun',honey,lagoon)
 for(let i=-5;i<=5;i++){
  const t=Math.abs(i)
  shell(1.348+.203*t,10+i*43,2.4,-1398+i*5,14+t*1.37,'palm',t%2?gilt:copper)
  if(i) shell(2.059+.192*t,52+i*69,49+5.73*t,-1467+i*8,19+3.46*t,'sun',[rose,lagoon,gilt,mint,copper][t-1])
 }
 shell(2.34,48,176,-1510,78,'sun',ruby,honey)
 shell(2.687,-52,128,-1453,53,'sun',indigo,pearl)
 shell(2.908,100,122,-1471,51,'star',mint)
 shell(3.127,-87,82,-1428,52,'rain',gilt,pearl)
 shell(3.205,123,93,-1414,57,'rain',gilt,pearl)
 shell(3.468,9,142,-1451,82,'rain',honey,copper)
 return {bursts,stars}
}
