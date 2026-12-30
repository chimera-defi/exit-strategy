import {group,pivot,mat,oval,box,torus,tube,rod,patch,navy,indigo,brass,gold,butter,cream,white,
  coral,oxblood,teal,lagoon} from './kit.js'

const {sin,cos,PI}=Math,tau=2*PI
const tar=0x071325,deep=0x07404b,rail=0x922f24
const gilt=mat(gold,.28,.65),bronze=mat(brass,.35,.55),enamel=mat(deep,.28,.22)
const twill=mat(white,.72),fur=mat(0x697f97,.78),chin=mat(0xffdfb5,.78)
const bead=(p,a,r,m)=>oval(p,a,[r,r,r],m,null,r<.045?6:8,r<.07?4:5)
const pipe=(p,a,b,r,m)=>rod(p,a,b,r,r,m,6)
const hoop=(p,a,r,d,m)=>torus(p,a,r,d,m,null,4,r>.23?22:14)
const both=[-1,1]

// Elliptical sections, narrower at the keel. The last ring rolls into the teak.
function hull(p){
 const at=(a,y,k=1)=>[3.32*k*sin(a),y,3.72*k*cos(a)-1.67]
 let y=-2.13,k=.053
 const strake=(top,r,m)=>{
  patch(p,44,1,(u,v)=>at(u*tau,v?top:y,v?r:k),m)
  y=top;k=r
 }
 strake(-2.01,.32,bronze)
 strake(-1.77,.57,indigo)
 strake(-1.69,.62,gilt)
 strake(-1.19,.795,enamel)
 strake(-1.12,.83,teal)
 strake(-1.065,.845,gilt)
 strake(-.43,.973,lagoon)
 strake(-.34,.992,cream)
 strake(-.26,1,gilt)
 strake(-.12,1,rail)
 strake(-.055,1,gilt)
 strake(0,.99,0xb86a38)
 // Cap both ends. Thin circular drums scaled in Z retain a hard deck edge.
 for(const [h,r,m] of [[0,.99,0xb86a38],[-2.13,.053,bronze]]){
  const c=rod(p,[0,h-.032,-1.67],[0,h,-1.67],r,r,m,44)
  c.scale.set(3.32,1,3.72)
 }
 for(let i=-9;i<=9;i++){
  const x=i*.34,l=3.72*Math.sqrt(.99**2-(x/3.32)**2)-.026
  pipe(p,[x,0,-1.67-l],[x,0,-1.67+l],.008,0x793222)
 }
 for(let i=0;i<16;i++){
  const a=i*tau/16
  const port=group(p,at(a,-.736,.914),[.608,a,0])
  port.rotation.order='YXZ'
  hoop(port,[0,0,0],.217,.04,gilt)
  oval(port,[0,0,0],[.202,.202,.084],i%4?butter:teal,null,10,5)
  pipe(port,[-.193,0,.076],[.193,0,.076],.018,bronze)
  for(const s of both)bead(p,at(a+s*.136,-.266,1.003),.033,butter)
 }
 for(let j=0;j<12;j++){
  const a=j*tau/12
  tube(p,[at(a,-2.083,.24),at(a,-1.80,.57),at(a,-1.195,.81)],.031,bronze,5,7)
 }
 // A brass compass rose visible to the chairs climbing out of the bay.
 bead(p,[0,-2.07,-1.67],.30,gilt)
 for(let j=0;j<8;j++){
  const a=j*tau/8
  rod(p,at(a,-2.11,.064),at(a,-2.065,j%2?.24:.334),.107,.012,gilt,5)
 }
 for(const s of both){
  for(const y of [.42,.858]){
   const points=Array.from({length:15},(_,j)=>at(s*(.55+j*(PI-.55)/14),y,.951))
   tube(p,points,y>.5?.055:.023,y>.5?rail:gilt,7,30)
  }
  for(let j=0;j<=13;j++){
   const a=s*(.55+j*(PI-.55)/14)
   pipe(p,at(a,0,.951),at(a,.86,.951),.035,gilt)
   if(!(j%3)){
    rod(p,at(a,.025,.951),at(a,.32,.951),.085,.058,enamel,8)
    bead(p,at(a,.87,.951),.092,gilt)
   }
  }
 }
 tube(p,[at(-.55,.86,.951),at(-.34,.6,.951),at(0,.35,.951),at(.34,.6,.951),at(.55,.86,.951)],.043,gilt)
}

function deckhouse(p){
 const light=mat(0xffe486,.4,0,{emissive:0xff9f28})
 // A glowing fresnel lens on the port davit.
 const post=group(p,[-2.30,0,.51])
 pipe(post,[0,0,0],[0,2.4,0],.055,bronze)
 rod(post,[0,1.97,0],[0,2.12,0],.123,.265,gilt,10)
 rod(post,[0,2.12,0],[0,2.60,0],.195,.246,light,10)
 rod(post,[0,2.59,0],[0,2.79,0],.298,.067,enamel,12)
 bead(post,[0,2.8,0],.079,gilt)
 for(let i=0;i<5;i++){
  const a=tau*i/5
  pipe(post,[.218*sin(a),2.1,.218*cos(a)],[.265*sin(a),2.61,.265*cos(a)],.019,gilt)
 }
 box(p,[0,1.44,-2.72],[4.36,2.88,2.83],.18,enamel,null,1)
 for(let i=-2;i<=2;i++){
  box(p,[i*.805,1.86,-1.31],[.784,1.71,.16],.074,bronze,null,1)
  box(p,[i*.805,1.86,-1.224],[.695,1.62,.084],.04,mat(i%2?0x123450:indigo,.19,.28),null,1)
 }
 for(const s of both){
  for(const z of [-3.34,-2.18]){
   const side=group(p,[2.19*s,1.91,z],[0,s*PI/2,0])
   hoop(side,[0,0,0],.428,.046,gilt)
   oval(side,[0,0,0],[.397,.397,.09],butter,null,14,8)
  }
  for(const z of [.16,-3.69]){
   const foot=[s*2.7,-.31,z],top=[s*2.21,7.93,z>0?-1.77:-3.24]
   rod(p,foot,top,.129,.072,bronze,10)
   rod(p,[s*2.7,-.21,z],[s*2.67,.67,z-.05],.244,.16,enamel,10)
   pipe(p,[s*2.63,.65,z], [s*2.29,3.19,z>0?-1.08:-3.94],.071,gilt)
   pipe(p,[s*1.72,3.12,z>0?-1:-3.98],top,.045,tar)
  }
  tube(p,[[s*2.66,1.2,-.20],[s*2.35,2.96,-1.22],[s*2.61,1.2,-3.63]],.066,bronze)
 }
 box(p,[0,2.998,-2.65],[4.91,.236,3.55],.107,gilt,null,1)
 box(p,[0,3.16,-2.65],[4.89,.216,3.53],.104,coral,null,1)
 box(p,[0,3.34,-2.65],[4.40,.197,3.18],.096,cream,null,1)
 pipe(p,[-2.2,1.018,-1.204],[2.2,1.018,-1.204],.072,gilt)
 for(let i=-6;i<=6;i++)bead(p,[i*.361,2.946,-.886],.061,butter)
 return light
}

function helm(deck){
 const wheel=pivot(deck,[0,1.032,.94],'Helm')
 pipe(deck,[0,0,.81],[0,1.031,.81],.084,bronze)
 rod(deck,[0,0,.81],[0,.32,.81],.211,.126,enamel,12)
 hoop(wheel,[0,0,0],.474,.062,rail)
 hoop(wheel,[0,0,.05],.474,.014,gilt)
 for(let i=0;i<8;i++){
  const a=i*PI/4,at=r=>[sin(a)*r,cos(a)*r,0]
  pipe(wheel,at(.12),at(.58),.031,gilt)
  rod(wheel,at(.54),at(.646),.042,.059,rail,9)
  bead(wheel,at(.65),.058,gilt)
 }
 pipe(wheel,[0,0,-.17],[0,0,.094],.143,bronze)
 bead(wheel,[0,0,.055],.121,teal)
 return wheel
}

function cap(head){
 const hat=group(head,[0,.432,.005],[-.086,0,-.085])
 oval(hat,[0,.146,-.057],[.713,.248,.578],twill,null,24,10)
 oval(hat,[0,.043,0],[.618,.162,.543],navy,null,22,9)
 oval(hat,[0,-.014,.421],[.523,.06,.36],tar,[.10,0,0],24,8)
 tube(hat,[[-.48,-.064,.531],[-.32,-.053,.697],[0,-.051,.775],[.32,-.053,.697],[.48,-.064,.531]],.014,gilt,6,16)
 tube(hat,[[-.555,.102,.198],[-.4,.065,.411],[0,.044,.541],[.4,.065,.411],[.555,.102,.198]],.018,gilt)
 const badge=group(hat,[0,.164,.524])
 oval(badge,[0,0,0],[.119,.143,.038],deep,null,14,9)
 hoop(badge,[0,.058,.043],.026,.009,butter)
 pipe(badge,[0,.027,.039],[0,-.085,.039],.011,gold)
 pipe(badge,[-.045,.012,.039],[.045,.012,.039],.01,butter)
 tube(badge,[[-.074,-.028,.04],[-.047,-.066,.04],[0,-.083,.04],[.047,-.066,.04],[.074,-.028,.04]],.012,butter,5,9)
}

function face(deck){
 const head=pivot(deck,[0,2.223,0],'Harbor seal')
 oval(head,[0,.014,0],[.663,.594,.557],fur,null,26,16)
 oval(head,[0,-.192,.134],[.565,.404,.506],chin,null,22,14)
 const eyes=pivot(head,[0,.054,.458],'Sea glass')
 const glass=mat(0x101025,.17,.09)
 for(const s of both){
  const eye=group(eyes,[s*.316,0,0],[0,s*.369,s*.102])
  oval(eye,[0,0,0],[.151,.179,.088],0x384459,null,15,10)
  oval(eye,[0,.003,.02],[.138,.16,.098],glass,null,18,11)
  oval(eye,[-.046,.058,.11],[.037,.044,.02],white,null,10,7)
  bead(eye,[.036,-.074,.108],.015,0x9fe5fc)
  tube(head,[[s*.212,.276,.457],[s*.333,.314,.392],[s*.434,.263,.339]],.026,indigo,6,9)
  for(let i=0;i<4;i++){
   const a=.93+i*.16
   oval(head,[s*.636*sin(a),.128+.069*(i%2),.523*cos(a)],[.067,.05,.077],0x405278,null,9,6)
  }
 }
 oval(head,[0,-.273,.611],[.184,.134,.063],0x42172b,null,14,8)
 oval(head,[0,-.325,.657],[.122,.053,.025],0xff847e,null,11,6)
 for(const s of both){
  oval(head,[s*.152,-.139,.566],[.236,.161,.147],0xffedcd,[0,s*.24,s*.16],18,10)
  for(let j=-1;j<2;j++){
   bead(head,[s*(.226+.031*(1-Math.abs(j))),-.134+.047*j,.682],.014,0x835652)
   tube(head,[[s*.247,-.14+.047*j,.66],[s*.419,-.13+.078*j,.649],
    [s*(.623-.031*j*j),-.17+.127*j,.543]],.009,cream,5,6)
  }
 }
 oval(head,[0,-.046,.689],[.135,.084,.093],glass,null,16,10)
 oval(head,[-.041,-.015,.769],[.052,.014,.012],0xb8cddf,null,8,6)
 cap(head)
 return {head,eyes}
}

function uniform(p){
 oval(p,[0,.584,-.143],[.543,.611,.498],fur)
 for(const s of both){
  oval(p,[s*.319,.123,-.034],[.272,.119,.531],indigo,[0,s*.419,0],14,8)
 }
 oval(p,[0,1.087,0],[.57,.783,.466],twill,null,24,16)
 oval(p,[0,.647,0],[.533,.139,.419],navy)
 oval(p,[0,1.712,.006],[.461,.248,.398],navy)
 tube(p,[[0,1.544,.43],[.006,1.419,.484],[-.018,1.24,.495]],.055,coral)
 for(const s of both){
  tube(p,[[.375*s,1.657,.132],[.27*s,1.521,.335],[0,1.43,.433]],.094,twill)
  for(let i=0;i<3;i++){
   const h=.812+i*.214
   bead(p,[.164*s,h,.453*Math.sqrt(1-((h-1.08)/.783)**2)],.042,gilt)
  }
  oval(p,[s*.488,1.509,0],[.217,.088,.236],gilt,[0,0,-s*.235],12,6)
 }
 bead(p,[0,1.448,.485],.089,oxblood)
 for(let i=0;i<3;i++){
  const m=group(p,[-.216-.06*i,1.369,.407-.024*i],[0,-.415,0])
  box(m,[0,0,0],[.055,.087,.024],.006,[lagoon,coral,navy][i],null,1)
  bead(m,[0,-.056,0],.036,gilt)
 }
}

function flippers(p){
 // The port flipper curls over the rim. Keep the hub and fingers in
 // separate planes so the open spokes can turn underneath.
 const elbow=[-.74,1.024,.317],wrist=[-.597,1.081,.759]
 pipe(p,[-.392,1.33,.012],elbow,.206,twill)
 bead(p,elbow,.203,twill)
 rod(p,elbow,wrist,.196,.134,twill)
 for(let j=0;j<3;j++)
  pipe(p,[-.644-j*.017,1.064,.632-j*.053],[-.631-j*.017,1.069,.664-j*.053],.166,gilt)
 oval(p,[-.544,1.076,.838],[.169,.149,.174],fur,null,13,7)
 for(let j=-1;j<2;j++)
  oval(p,[-.474+j*.058,1.077+j*.083,1.002],[.098,.066,.059],fur,[0,-.38,-.275],11,7)

 const arm=pivot(p,[.43,1.34,.066],'Salute')
 rod(arm,[0,0,0],[.70,0,.184],.203,.154,twill,14)
 bead(arm,[0,0,0],.205,twill)
 const hand=pivot(arm,[.70,0,.184],'Aye')
 bead(hand,[0,0,0],.155,twill)
 rod(hand,[0,0,0],[.46,0,.246],.161,.137,twill,14)
 rod(hand,[.267,0,.142],[.461,0,.247],.157,.143,navy,14)
 for(let j=0;j<3;j++){
  const x=.289+j*.061
  pipe(hand,[x,0,.533*x],[x+.032,0,.533*(x+.032)],.159-.004*j,gilt)
 }
 oval(hand,[.637,0,.296],[.277,.135,.087],fur,[0,-.477,0],16,9)
 for(let j=-1;j<=1;j++){
  oval(hand,[.802-.036*Math.abs(j),j*.074,.343],[.099,.054,.047],fur,[0,-.452,.17*j],11,7)
 }
 return {arm,hand}
}

function ease(x){
 const t=Math.max(0,Math.min(1,x))
 return t*t*(3-2*t)
}

export function captain(parent,night){
 const p=group(parent,[13,12.15,5.25],null,'Signal deck')
 hull(p)
 const lamp=deckhouse(p)
 const pilot=group(p,[0,0,.085],[0,-.25,0])
 uniform(pilot)
 const {head,eyes}=face(pilot)
 const {arm,hand}=flippers(pilot)
 const wheel=helm(pilot)
 return (time,ring)=>{
  const up=ease((ring-.056)/.826)*(1-ease((ring-2.984)/.834))
  const nod=ease((ring-1.17)/.234)*(1-ease((ring-1.41)/.337))
  const beat=ring>=0?sin(ring*16)*Math.exp(-ring*3):0
  const glance=(1-up)*sin(time*1.17)
  head.rotation.set(.033+.093*(1-up)+.031*glance+.081*nod-.17*beat,
    -.116+.17*up+.125*glance,.046*glance+.046*up-.053*beat,'YXZ')
  const blink=Math.abs((time+2.7)%4.61-2.38)
  eyes.scale.y=1-.945*ease(1-blink/.105)*(1-up)
  arm.position.z=.066+.076*up
  arm.rotation.z=-.249+1.289*up+.036*glance
  hand.rotation.z=-1.477+3.36*up-arm.rotation.z
  wheel.rotation.z=.116*sin(time*1.45)+.194*beat
  lamp.emissiveIntensity=.31+night.value*1.21+.53*up
 }
}
