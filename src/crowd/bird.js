// Pepper, the express puffin. +X travel, camera side +Z. One trip of the
// gold pedal per 2½ turns of the .30 m wheels.
const colors=[
 [0x203254,0x366396,0xf43a3d,0x17cdbb],
 [0x263554,0x51519a,0xffbb27,0xeb4260],
 [0x143948,0x29828c,0xed4656,0xffaa23],
 [0x30294b,0x66539a,0x1ed6c4,0xfd5365]
]
const black=0x14182b,ivory=0xfff1d8,white=0xfffdf5,brass=0xffbd3d,orange=0xff8727,red=0xe64329
const {PI,cos,sin,atan2,hypot,sqrt}=Math

export function bird(kit,variant){
 const {root,joint,egg,tube,bell,ring,box,bar}=kit
 const [coat,feather,scarf,enamel]=colors[variant]
 const bike=joint(root,0,0,0)
 const wheels=[],legs=[],eyes=[]
 const axle=[.05,.365,0],stem=[.437,1.065,0],seat=[-.298,.756,0]
 for(const s of [-1,1]){
  const wheel=joint(bike,.565*s,.3,0)
  wheels.push(wheel)
  ring(wheel,0,0,0,.252,.048,black)
  ring(wheel,0,0,0,.203,.022,ivory)
  for(let i=0;i<3;i++){
   const x=.197*cos(i*PI/3),y=.197*sin(i*PI/3)
   bar(wheel,[-x,-y,0],[x,y,0],.014,i?enamel:brass)
  }
  tube(wheel,0,0,0,.066,.171,.066,brass,PI/2)
  egg(wheel,.145,.084,0,.033,.026,.031,red)
  const hub=[s*.565,.3,.077*s]
  bar(bike,hub,s<0?axle:stem,.032,enamel)
  bar(bike,[s*.565,.3,-.077*s],s<0?seat:stem,.032,enamel)
 }
 bar(bike,seat,axle,.042,enamel)
 bar(bike,axle,[.498,.693,0],.051,enamel)
 egg(bike,...seat,.215,.062,.157,black)
 bar(bike,[stem[0],stem[1],-.407],[stem[0],stem[1],.407],.033,black)
 // Squeeze horn under the bars, rolled lip facing downhill.
 egg(bike,.385,.931,0,.088,.069,.069,red)
 bell(bike,.559,.931,0,.115,.245,.115,brass,0,0,PI/2)
 ring(bike,.684,.931,0,.107,.019,orange,0,PI/2)
 tube(bike,.686,.931,0,.096,.014,.096,black,0,0,PI/2)
 const crank=joint(bike,...axle)
 tube(crank,0,0,0,.114,.19,.114,black,PI/2)

 const rider=joint(bike,-.209,1.143,0)
 egg(rider,0,0,0,.392,.424,.346,coat,0,0,-.348)
 egg(rider,.158,-.013,0,.282,.364,.315,ivory,0,0,-.36)
 for(const s of [-1,1]){
  egg(rider,-.478,-.045,.079*s,.27,.078,.115,coat,0,.2*s,-.263)
  const z=s*.253
  bar(crank,[0,0,z*.3],[.143*s,0,z*.69],.026,brass)
  const shoe=joint(bike,0,0,z)
  box(shoe,0,-.087,0,.176,.041,.197,black)
  egg(shoe,.042,-.021,0,.161,.06,.097,orange)
  egg(shoe,.131,-.016,0,.092,.055,.106,brass)
  const thigh=joint(bike,-.22,.938,z)
  egg(thigh,.163,0,0,.221,.115,.104,coat)
  const shin=joint(bike,0,0,z)
  tube(shin,.175,0,0,.051,.35,.051,orange,0,0,PI/2)
  egg(shin,0,0,0,.064,.064,.064,brass)
  legs.push({s,shoe,thigh,shin})
 }

 // The far wing keeps steering while the near one waves at the chair.
 const wings=[]
 for(const s of [-1,1]){
  const wing=joint(bike,-.211,1.222,.313*s)
  egg(wing,.237,0,0,.323,.152,.108,feather)
  for(let j=-1;j<=1;j++)
   egg(wing,.484-.034*j*j,j*.074,0,.211,.066,.083,coat,0,0,j*.103)
  tube(bike,.437,1.065,.349*s,.051,.149,.051,scarf,PI/2)
  wings.push(wing)
 }
 const silk=joint(rider,-.133,.234,-.048)
 egg(rider,.079,.236,0,.349,.116,.346,scarf,0,0,-.123)
 egg(silk,0,0,0,.133,.119,.149,scarf)
 egg(silk,-.291,.021,0,.347,.086,.093,scarf,0,0,-.182)
 egg(silk,-.229,-.077,0,.239,.062,.081,scarf,0,0,.259)

 // The cream facial mask folds around the bill. Lids compress the
 // whole eye together, including the little reflected point of light.
 const head=joint(rider,.18,.567,0)
 egg(head,0,0,0,.493,.438,.454,coat)
 for(const s of [-1,1]){
  egg(head,s*.172,-.022,.195,.288,.324,.286,ivory,0,s*.269)
  const eye=joint(head,s*.208,.054,.46,0,.395*s)
  egg(eye,0,0,0,.105,.138,.049,orange)
  egg(eye,0,0,.013,.09,.121,.052,black)
  egg(eye,-.026,.046,.061,.031,.034,.016,white)
  const brow=egg(head,s*.224,.204,.374,.101,.027,.039,coat,0,s*.394)
  eyes.push({eye,brow,s})
 }
 const tuft=joint(head,0,.336,-.116)
 egg(tuft,0,.091,-.099,.088,.072,.237,feather,.451)
 egg(tuft,.066,.073,-.077,.065,.064,.192,coat,.846,-.315)
 egg(head,0,-.074,.503,.171,.131,.224,brass,-.133)
 egg(head,0,-.107,.632,.149,.109,.154,red,-.276)
 const bill=joint(head,0,-.168,.361)
 egg(bill,0,0,.193,.146,.069,.189,orange)
 egg(bill,0,.027,.206,.122,.043,.156,0x722738)

 return ({time,phase,wheel,lean,look,shock,beat,blink})=>{
  bike.rotation.z=lean
  for(const w of wheels)w.rotation.z=-wheel
  const a=-wheel*.4,t=time*4.3+phase
  crank.rotation.z=a
  for(const {s,shoe,thigh,shin} of legs){
   // Two rigid links in the pedal plane. The ankle follows the spindle
   // even at the high point when the knee tucks under the breast.
   const x=axle[0]+s*.143*cos(a),y=axle[1]+s*.143*sin(a)+.087
   const u=x-thigh.position.x,v=y-thigh.position.y
   const d=hypot(u,v),h=sqrt(.35*.35-d*d/4)
   const dx=u*.5-v*h/d,dy=v*.5+u*h/d
   thigh.rotation.z=atan2(dy,dx)
   shin.position.x=thigh.position.x+dx
   shin.position.y=thigh.position.y+dy
   shin.rotation.z=atan2(v-dy,u-dx)
   shoe.position.x=x
   shoe.position.y=y
  }
  const alert=shock+beat*(1-shock)
  rider.rotation.z=.034*sin(2*a)+.125*shock
  silk.rotation.z=.09*cos(2*t)+.18*shock
  head.rotation.y=(1.03+.36*look)*(1-alert)+.55*look*alert
  head.rotation.x=.047*cos(t)-.158*shock+.057*beat
  head.rotation.z=-.52*lean-.104*beat
  tuft.rotation.x=.12*sin(2*t)+.413*shock
  bill.rotation.x=.055+.654*shock+.176*beat*(1+sin(2*t))
  for(const {eye,brow,s} of eyes){
   eye.scale.y=(1-.918*blink)*(1+.077*shock)
   brow.position.y=.204+.048*shock+.022*s*beat
   brow.rotation.z=s*(.098-.338*beat)
  }
  for(let i=0;i<2;i++){
   const wave=i*alert
   wings[i].rotation.z=-.238+wave*(.539+.14*sin(t*2))
   wings[i].rotation.y=(i?-1:1)*(.054+wave*.573)
  }
 }
}
