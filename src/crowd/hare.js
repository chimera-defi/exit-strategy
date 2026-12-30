// The last commuter to look up is the first to photograph the scoop.
export function hare(kit,variant){
 const {root,egg,joint,box,tube,bar}=kit
 const [fur,tuft,coat,lining]=[
  [0xffedcd,0xb36a55,0xd6274f,0xffcb43],
  [0xc6977c,0x85494e,0x00a999,0xffab2a],
  [0xf8f2f7,0xb8a5c4,0x536ada,0xff5b4b],
  [0xeca863,0xbc6442,0xf5a331,0x16355f]][variant%4]
 const boot=0x29304d,lace=0xfff0d7,ink=0x182338,coral=0xf97780
 const side=[-1,1]
 const feet=[],eyes=[],ears=[],arms=[]
 for(const s of side){
  const step=joint(root,s*.177,0,s*.057)
  egg(step,0,.276,0,.142,.27,.15,boot)
  egg(step,0,.071,.048,.155,.066,.213,lace)
  egg(step,0,.134,.061,.16,.109,.2,lining)
  box(step,0,.192,.153,.163,.064,.076,lace)
  feet.push(step)
 }
 const body=joint(root,0,.42,0)
 egg(body,0,.253,0,.344,.431,.296,coat)
 egg(body,0,.03,-.335,.172,.177,.167,fur)
 egg(body,0,.578,0,.281,.125,.246,lining)
 const head=joint(body,0,.527,.016)
 egg(head,0,.362,.024,.433,.428,.357,fur)
 egg(head,0,.241,.179,.46,.266,.248,fur)
 egg(head,0,.187,.305,.347,.204,.172,lace)
 for(const s of side){
  const ear=joint(head,s*.172,.604,0,.1,0,-s*.261)
  egg(ear,0,.287,0,.144,.423,.103,fur)
  egg(ear,0,.317,.057,.091,.334,.059,coral)
  egg(ear,0,.61,-.025,.105,.133,.079,tuft)
  ears.push(ear)
  const eye=joint(head,s*.182,.356,.357,.01,s*.276,0)
  egg(eye,0,0,.01,.095,.134,.061,lace)
  egg(eye,-s*.009,-.007,.036,.079,.119,.052,ink)
  egg(eye,-.022,.042,.085,.023,.029,.016,0xffffff)
  eyes.push(eye)
  egg(head,s*.187,.552,.31,.102,.03,.027,tuft,0,s*.4,-s*.203)
  egg(head,s*.3,.206,.37,.075,.038,.023,coral,.25,s*.59,0)
  egg(head,s*.061,.169,.448,.088,.085,.056,lace)
  bar(head,[s*.207,.19,.407],[s*.547,.16,.401],.009,ink)
  bar(head,[s*.235,.226,.399],[s*.518,.269,.405],.009,ink)
 }
 egg(head,0,.225,.491,.061,.039,.037,coral)
 const lips=egg(head,0,.075,.41,.068,.035,.038,ink)
 // A knit visor between two mobile ears.
 tube(head,0,.664,.012,.329,.096,.289,coat)
 egg(head,0,.649,.244,.359,.048,.25,lining)
 box(head,0,.701,.216,.161,.141,.069,lace,0,0,.121)
 // Both paws hold the same wide phone. The preview glass shows behind it.
 const phone=joint(body,0,.347,.502)
 box(phone,0,0,0,.61,.337,.071,ink)
 box(phone,0,0,.039,.57,.304,.033,lining)
 box(phone,0,0,-.041,.561,.295,.015,0x7adfdc)
 box(phone,-.189,.068,.069,.151,.133,.027,boot)
 for(const s of side){
  tube(phone,-.187+.037*s,.063,.099,.034,.045,.034,ink,Math.PI/2)
  egg(phone,-.191+.037*s,.075,.123,.012,.013,.008,0x83efda)
  const hand=joint(phone,s*.304,-.057,0)
  egg(hand,0,0,0,.113,.121,.11,fur)
  egg(hand,-s*.058,.033,.071,.051,.056,.052,lace)
  const shoulder=joint(body,s*.3,.427,.052)
  egg(shoulder,0,0,.193,.128,.119,.232,coat)
  tube(shoulder,0,0,.366,.12,.111,.12,lining,Math.PI/2)
  arms.push(shoulder)
 }
 const flare=joint(phone,-.184,.069,.137)
 const white={isColor:true,r:5,g:5,b:5}
 egg(flare,0,0,0,.072,.076,.061,white)
 for(let i=0;i<4;i++)egg(flare,0,0,.016,.018,i%2?.127:.213,.018,white,0,0,i*Math.PI/4)
 const press=joint(body,-.278,.036,.174,0,-.47,.146)
 box(press,0,0,0,.256,.324,.113,boot)
 box(press,0,.043,.062,.214,.196,.033,lining)
 bar(body,[-.213,.147,.194],[.198,.59,.22],.052,boot)
 return ({time,phase,beat,look,shock,flash,blink,lean})=>{
  const f=.5+.5*Math.sin(3.91*time+phase)
  const lift=beat*beat*(3-2*beat)
  const hop=.136*shock
  for(let i=0;i<2;i++){
   const s=side[i]
   feet[i].position.y=s*.177*Math.tan(lean)+hop
   feet[i].rotation.z=lean*(1-shock)-s*.19*shock
   eyes[i].scale.y=.038+.962*(1-blink)
   ears[i].rotation.z=-s*(.203+.057*f+.248*shock+.12*flash)
   ears[i].rotation.x=-.078-.318*shock+.084*Math.sin(6*time+phase+i)
  }
  body.position.y=.421+.018*f+hop
  body.rotation.y=look*.61
  body.rotation.z=.044*Math.cos(time*2.7+phase)+.058*shock
  head.rotation.x=.16*(1-lift)-.243*shock-.062*flash
  head.rotation.y=look*.39
  lips.scale.y=.35+1.529*shock+.77*beat
  phone.position.y=.332+.268*lift+.035*shock
  phone.position.z=.491+.121*lift-.056*flash
  phone.rotation.x=-.23*(1-lift)+.084*flash
  for(const a of arms){
   const z=phone.position.z-.052,y=phone.position.y-.484
   a.rotation.x=-Math.atan2(y,z)
   a.scale.z=Math.hypot(y,z)/.423
  }
  flare.scale.setScalar(.0001+flash)
  flare.rotation.z=.162+flash*.18
  press.rotation.z=.14-.38*shock
 }
}
