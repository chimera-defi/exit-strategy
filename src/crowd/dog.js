const {sin,cos,hypot,PI}=Math
const black=0x21172a,cream=0xffe6bc,white=0xfffaf0,brass=0xffc558
// Coat, lapels, tie, fur, ears
const suits=[
 [0x057f85,0x093853,0xff503b,0xc1642e,0x622925],
 [0xb7334b,0x551b39,0x41e0c3,0xe29b45,0x8c4128],
 [0x3551a2,0x182350,0xffbb29,0x653334,0x321f2a],
 [0xd97a24,0x682837,0x05caba,0xb97854,0x452837]
]

export function dog(kit,variant){
 const {root,egg,box,tube,bell,joint,bar}=kit
 const [coat,trim,tie,fur,ear]=suits[variant]
 const boots=[]
 for(const d of [-1,1]){
  const shoes=joint(root,.16*d,0,0)
  boots.push(shoes)
  tube(root,.153*d,.35,0,.108,.54,.11,trim)
  egg(shoes,0,.104,.055,.14,.104,.22,black,0,d*.15)
  egg(shoes,.01*d,.149,.12,.126,.073,.132,ear)
 }
 const tail=joint(root,0,.59,-.19)
 egg(tail,0,.045,-.21,.097,.097,.267,fur,.25)
 egg(tail,0,.151,-.446,.105,.113,.163,cream,.57)
 const trunk=joint(root,0,.57,0)
 bell(trunk,0,.382,0,.368,.83,.279,coat)
 egg(trunk,0,.69,0,.354,.176,.235,coat)
 egg(trunk,0,.74,.17,.19,.245,.097,white)
 for(const d of [-1,1]){
  box(trunk,d*.145,.579,.194,.118,.433,.064,trim,0,d*.34,-d*.39)
  box(trunk,d*.189,.715,.213,.171,.153,.069,coat,0,d*.3,d*.51)
  for(const y of [.12,.276])egg(trunk,d*.105,y,.261,.027,.027,.018,brass)
 }
 const knot=joint(trunk,0,.708,.289)
 box(knot,0,-.17,0,.085,.293,.036,tie)
 box(knot,0,-.322,0,.093,.093,.038,tie,0,0,.785)
 egg(knot,0,0,0,.074,.069,.046,tie)
 // A commuter's overnight bag swings from the closed paw.
 const carry=joint(trunk,-.28,.678,0)
 bar(carry,[0,0,0],[-.221,-.46,.073],.119,coat)
 egg(carry,-.226,-.485,.073,.122,.116,.124,cream)
 const bag=joint(carry,-.226,-.485,.073)
 box(bag,0,-.116,0,.203,.16,.059,brass)
 box(bag,0,-.31,0,.587,.364,.194,ear)
 box(bag,0,-.237,.03,.607,.184,.198,0x9a4631)
 for(const x of [-.169,.169])box(bag,x,-.32,.132,.065,.067,.022,brass)

 const head=joint(trunk,0,1.197,0)
 egg(head,0,0,0,.491,.451,.404,fur)
 egg(head,0,-.122,.044,.52,.313,.388,fur)
 egg(head,0,.155,.31,.095,.257,.093,cream)
 const brows=[],eyes=[],ears=[]
 for(const d of [-1,1]){
  const flap=joint(head,d*.387,.17,-.05)
  egg(flap,d*.056,-.21,0,.158,.325,.135,ear,0,0,d*.24)
  egg(flap,d*.081,-.392,.015,.17,.209,.154,ear)
  egg(flap,d*.081,-.386,.112,.104,.133,.064,fur)
  ears.push(flap)
  egg(head,d*.207,.047,.325,.167,.168,.091,ear)
  const eye=joint(head,d*.188,.044,.375)
  egg(eye,0,0,0,.126,.144,.069,white)
  egg(eye,-d*.022,-.007,.054,.084,.111,.044,black)
  egg(eye,-d*.042,.038,.093,.027,.029,.012,white)
  eyes.push(eye)
  brows.push(egg(head,d*.21,.245,.31,.093,.041,.045,cream))
 }
 const mouth=joint(head,0,-.255,.373)
 egg(mouth,0,-.019,0,.123,.123,.075,black)
 egg(mouth,0,-.086,.034,.079,.053,.048,0xff6973)
 for(const d of [-1,1]){
  egg(head,d*.118,-.145,.405,.184,.142,.133,cream)
  for(let j=0;j<2;j++)egg(head,d*(.135+j*.061),-.169+j*.041,.536-j*.009,.014,.014,.011,ear)
 }
 egg(head,0,-.091,.529,.134,.091,.092,black)
 egg(head,-.03,-.05,.603,.044,.015,.009,0x917481)

 // Two equal sleeves, with a round elbow under the cloth.
 const upper=tube(root,0,0,0,.115,1,.115,coat)
 const elbow=egg(root,0,0,0,.117,.117,.117,coat)
 const fore=tube(root,0,0,0,.101,1,.101,coat)
 const paw=joint(root,0,0,0)
 egg(paw,0,0,0,.149,.078,.147,cream)
 for(let j=-1;j<=1;j++)egg(paw,j*.068,.025,.10-.016*j*j,.05,.058,.063,cream)
 const cup=joint(root,0,0,0)
 bell(cup,0,.144,0,.126,.282,.126,white,PI)
 tube(cup,0,.146,0,.117,.13,.117,tie)
 egg(cup,0,.146,.114,.044,.044,.01,white)
 tube(cup,0,.301,0,.144,.047,.144,black)
 tube(cup,0,.335,0,.118,.03,.118,trim)

 const shoulder=paw.position.clone(),pole=shoulder.clone(),axis=shoulder.clone()
 const up=shoulder.clone().set(0,1,0),dir=up.clone()
 function sleeve(node,a,b){
  node.position.lerpVectors(a,b,.5)
  node.scale.y=dir.subVectors(b,a).length()
  node.quaternion.setFromUnitVectors(up,dir.normalize())
 }
 function serve(){
  shoulder.set(.28,trunk.position.y+.679,0)
  const span=axis.subVectors(paw.position,shoulder).length()
  axis.normalize()
  pole.set(.4,-1,-.28)
  pole.addScaledVector(axis,-pole.dot(axis)).normalize()
  elbow.position.lerpVectors(shoulder,paw.position,.5)
   .addScaledVector(pole,Math.sqrt(Math.max(0,.43**2-span*span*.25)))
  sleeve(upper,shoulder,elbow.position)
  sleeve(fore,elbow.position,paw.position)
 }
 return ({time,phase,look,shock,beat,blink,toss,lean=0})=>{
  for(const foot of boots){
   foot.rotation.z=lean
   foot.position.y=foot.position.x*Math.tan(lean)
  }
  const idle=sin(time*2.7+phase),startle=.68*shock+.32*beat
  trunk.position.y=.57+.009*idle+.046*shock
  carry.rotation.z=.035*idle-.49*shock-.19*beat
  bag.rotation.z=-carry.rotation.z*.67+.095*sin(time*6+phase)*beat
  tail.rotation.y=.72*sin(time*6+phase)
  knot.rotation.set(-.04-.58*shock,0,-.08*idle-.36*beat)

  // Mirror the launch at the catch. Hermite dip reaches the ballistic
  // velocity at release, then the open paw follows through and waits.
  const a=Math.min(toss,1-toss),release=.15,flight=.7,g=9.81
  const u=Math.min(1,a/release),v=Math.max(0,a-release)
  const lift=.105*u*u*(3-2*u)+.5*g*flight*release*u*u*(u-1)
  const air=v*(flight-v)
  const follow=Math.max(0,1-v/.115)
  const hand=lift+.5*g*flight*v*follow*follow
  const arc=lift+.5*g*air
  const x=.765+.056*u*u*(3-2*u)
  paw.position.set(x,1.116+hand,.599)
  cup.position.set(x,1.196+arc,.599)
  cup.rotation.z=1.04*air*sin(2*PI*toss)
  serve()

  const glance=air*8
  head.rotation.set(.035*idle-.17*shock-.16*glance,.64*look*(1-glance)+.62*glance,-.148*beat)
  mouth.scale.y=.39+.66*beat+.73*shock
  for(let j=0;j<2;j++){
   const d=j*2-1
   const wave=sin(time*16+phase+j*.9)
   ears[j].rotation.set(.23+.52*startle+.19*wave*beat,0,
    d*Math.min(1.24,.16+.86*shock+.44*beat+.18*wave*beat+.037*idle))
   eyes[j].scale.y=(1-.93*blink)*(.87+.22*shock+.19*beat)
   brows[j].position.y=.215+.068*startle
   brows[j].position.z=.316-.056*startle
   brows[j].rotation.z=d*(.05-.45*beat)
  }
 }
}
