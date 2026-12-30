const {PI,sin,cos,min,max,sqrt}=Math
const black=0x181325,white=0xfffaf0,honey=0xffbf35,pearl=0xffdfa4
// Seal brown, slate blue, cinnamon and harbour grey.
const suits=[
 [0x774035,0x462334,0xcb8160,0x15c9bd,0xff4332],
 [0x394975,0x211c42,0x819ec2,0xff552c,0x0ccdd0],
 [0xb85a2c,0x662937,0xf5ab65,0x254de2,0xff4b78],
 [0x555473,0x252140,0xb7abb7,0xf43362,0x65e9c2]
]

// Seven intersecting globes. Adjacent skins meet on a circle at each
// chosen latitude. The narrow offsets keep the silhouette almost round.
function beachBall(kit,accent){
 const {root,joint,egg}=kit
 const ball=joint(root,0,0,0)
 const colors=[accent,white,honey,0xf53449,white,0x098ae1,honey]
 const latitude=[-.314,-.215,-.075,.075,.215,.314]
 const core=.386
 let radius=core
 egg(ball,0,0,0,radius,radius,radius,colors[3])
 for(const d of [-1,1]){
  let y=0,r=core
  for(let j=1;j<=3;j++){
   const h=d*j*.019,edge=latitude[d>0?j+2:3-j]
   r=sqrt(r*r+h*h-y*y-2*(h-y)*edge)
   egg(ball,0,h,0,r,r,r,colors[3+d*j])
   y=h
  }
  radius=r+.057
 }
 return {ball,radius}
}

export function tide(kit,variant){
 const {root,joint,egg,bar,box}=kit
 const [fur,shade,bib,scarf,accent]=suits[variant]
 const hips=joint(root,0,0,0)
 egg(hips,0,.485,-.095,.673,.485,.613,fur)
 for(const d of [-1,1]){
  egg(hips,.57*d,.174,-.235,.506,.122,.222,shade,0,-.22*d,-.095*d)
  for(let j=-1;j<=1;j++)egg(hips,.931*d,.083,-.146+.127*j,
   .266-.037*j*j,.082,.084,shade,0,-d*(.19+j*.24))
 }
 const body=joint(root,0,.71,0)
 egg(body,0,-.025,-.03,.638,.642,.582,fur)
 egg(body,0,.357,-.031,.453,.579,.425,fur)
 egg(body,0,-.033,.32,.459,.55,.278,bib)
 egg(body,0,.215,.33,.324,.383,.169,bib)
 // A sailor's kerchief with a whipping tail and a brass slide.
 egg(body,0,.437,0,.492,.129,.474,scarf)
 egg(body,0,.51,0,.473,.079,.454,white)
 const ribbon=joint(body,-.297,.383,.355)
 box(ribbon,0,-.145,0,.159,.299,.057,scarf)
 box(ribbon,0,-.232,.01,.163,.028,.06,white)
 egg(body,-.297,.383,.355,.11,.105,.1,honey)
 const fins=[]
 for(const d of [-1,1]){
  const fin=joint(body,.406*d,.221,.028)
  egg(fin,.355*d,0,0,.482,.171,.172,fur)
  egg(fin,.796*d,.018,0,.394,.216,.135,shade)
  egg(fin,.799*d,.041,.067,.328,.162,.083,fur)
  for(let j=-1;j<=1;j++)egg(fin,(1.067-j*j*.046)*d,.021+j*.116,0,
   .269-.048*j*j,.082,.099,shade,0,0,d*(.13*j+.044))
  fins.push(fin)
 }

 // The skull pivots under the balance point, with the billowing cheeks
 // and whiskers kept in the same frame as the dark button nose.
 const head=joint(root,0,1.56,0)
 egg(head,0,0,0,.567,.452,.459,fur)
 egg(head,0,-.103,.026,.625,.334,.394,fur)
 const mouth=joint(head,0,-.132,.397)
 egg(mouth,0,-.046,0,.203,.142,.072,black)
 egg(mouth,0,-.115,.044,.123,.064,.05,0xff6d73)
 const eyes=[],brows=[]
 for(const d of [-1,1]){
  egg(head,.545*d,.053,-.119,.104,.158,.092,shade,0,0,-d*.37)
  egg(head,.25*d,.1,.326,.187,.184,.073,shade)
  const eye=joint(head,.253*d,.09,.379)
  egg(eye,0,0,0,.136,.152,.069,white)
  egg(eye,-.017*d,.017,.041,.11,.131,.066,black)
  egg(eye,-.045*d,.066,.096,.033,.036,.014,white)
  egg(eye,.029*d,.001,.102,.016,.016,.012,white)
  eyes.push(eye)
  brows.push(egg(head,.243*d,.278,.218,.108,.042,.044,bib))
  egg(head,.154*d,-.046,.428,.216,.167,.142,pearl)
  for(let j=-1;j<=1;j++){
   bar(head,[.242*d,-.06+j*.04,.543],[(.721-.041*j*j)*d,-.06+j*.173,.441],.012,white)
   egg(head,.218*d,-.056+j*.044,.561,.017,.016,.012,shade)
  }
 }
 const nose=egg(head,0,.105,.531,.133,.119,.122,black)
 egg(head,-.029,.161,.633,.041,.018,.012,white)
 const {ball,radius}=beachBall(kit,accent)
 const offset=nose.position.clone()

 return ({time,phase,look,shock,beat,blink,toss,lean,joy=0})=>{
  const wave=time*3.1+phase,pulse=sin(wave)
  hips.rotation.z=lean
  // Symmetric compression before the flick and after the catch. Launch
  // velocity equals g times the 0.38 seconds to the top of the arc.
  const a=min(toss,1-toss),release=.12,v=9.81*(.5-release)
  const u=min(1,a/release),s=max(0,a-release)
  const kick=.073*u*u*(3-2*u)+v*release*u*u*(u-1)
  const flight=.5*9.81*s*(.76-s)
  const follow=v*s*max(0,1-s/.083)**2
  const neck=kick+follow-.126*flight
  const surprise=min(1,shock+.78*beat)
  const bow=.1*joy*sin(2*wave)
  const pitch=-.55-.157*flight-.024*pulse
  const yaw=.55*look*(1-flight)+.042*sin(wave*.67)
  const roll=.061*pulse+bow
  head.rotation.set(pitch,yaw,roll,'YXZ')
  offset.copy(nose.position).applyQuaternion(head.quaternion)
  head.position.set(-offset.x,1.951+neck-offset.y,.322-offset.z)
  body.position.y=.71+.27*neck+.007*pulse
  body.rotation.z=.041*pulse-.045*yaw
  ribbon.rotation.set(-.37-.43*surprise,0,-.64-.42*surprise-.15*sin(wave*2))
  mouth.scale.y=.5+.62*surprise+.4*joy
  mouth.scale.x=1+.22*joy-.18*shock
  for(let j=0;j<2;j++){
   const d=j*2-1
   eyes[j].scale.y=(1-.92*blink)*(.92+.19*surprise-.126*joy)
   brows[j].position.y=.258+.061*surprise
   brows[j].position.z=.295-.052*surprise
   brows[j].rotation.z=d*(.14-.45*surprise+.11*joy)
   const flourish=joy*(.35+.24*sin(wave*3+d*.9))
   fins[j].rotation.set(.17*d,-.134*d,
    d*(-.225+.062*sin(wave+d)+.79*shock+.51*beat+flourish))
  }
  ball.position.set(0,1.951+kick+flight+.119+radius,.322)
  const f=max(0,min(1,(toss-release)/.76))
  ball.rotation.z=2*PI*f*f*(3-2*f)
 }
}
