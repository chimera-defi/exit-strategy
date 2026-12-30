// The analyst. A fountain pen, a flutter of quarterly reports and an
// undignified double take. Coordinates in the torso frame, facing +Z.
export function owl(kit,variant=0){
 const {root,joint,egg,box,tube,spike,bar,ring}=kit
 const {sin,cos,hypot,atan2,PI}=Math
 const [coat,feather,accent,rims]=[
  [0x115067,0x86422e,0xff603a,0x172239],
  [0x6a2840,0x33455d,0x49dcd4,0x08363e],
  [0x174c45,0xa75c32,0xffaa26,0x251c33],
  [0x3f3860,0x554341,0xf53f60,0x182439]
 ][variant]
 const ink=0x14182b,ivory=0xffefcf,white=0xfffcf4,gold=0xffb52f
 const body=joint(root,0,.62,0)
 const head=joint(body,0,1.005,0)
 const glasses=joint(head,0,0,0)
 const eyes=[],tufts=[],arms=[],shoes=[]
 egg(body,0,.174,-.04,.398,.48,.302,coat)
 egg(body,0,.312,.10,.269,.328,.202,ivory)
 for(const side of [-1,1]){
  const x=side*.178
  tube(root,x,.318,0,.109,.493,.122,ink,0,0,.079*side)
  const boot=joint(root,x,0,0)
  shoes.push(boot)
  egg(boot,0,.11,.056,.158,.11,.229,rims,0,.2*side)
  box(boot,0,.195,.118,.098,.035,.045,gold,0,.2*side)
  egg(body,x,.22,.21,.091,.309,.094,coat,0,0,-.418*side)
  egg(body,side*.091,.441,.315,.112,.085,.064,accent,0,0,.23*side)
  egg(body,x,-.013,-.273,.121,.319,.092,feather,-.68,0,.19*side)
 }
 egg(body,0,.438,.364,.051,.056,.035,gold)
 for(const y of [.088,.195])egg(body,0,y,.302,.026,.026,.022,gold)

 egg(head,0,.022,-.041,.529,.434,.417,feather)
 egg(head,0,-.158,.085,.418,.294,.31,ivory)
 const jaw=egg(head,0,-.198,.448,.081,.069,.076,0xdb6324)
 egg(head,0,-.171,.436,.091,.072,.077,ink)
 spike(head,0,-.114,.484,.107,.177,.084,gold,2.1)
 box(glasses,0,.013,.456,.144,.049,.043,rims)
 for(const side of [-1,1]){
  const x=side*.231
  const tuft=joint(head,side*.312,.271,-.018)
  tufts.push({side,tuft})
  spike(tuft,0,.066,.002,.148,.409,.105,feather)
  spike(tuft,.069*side,.019,-.044,.089,.294,.083,accent,0,0,-side*.367)
  egg(head,x,.022,.245,.274,.287,.145,ivory)
  const lid=joint(head,x,.014,.366)
  egg(lid,0,0,0,.179,.182,.065,white)
  const pupil=joint(lid,0,0,.046)
  egg(pupil,0,0,0,.103,.119,.034,gold)
  egg(pupil,0,0,.021,.079,.094,.026,ink)
  egg(pupil,-.028,.037,.048,.026,.028,.011,white)
  const brow=egg(head,x,.211,.366,.154,.047,.046,feather)
  eyes.push({side,lid,pupil,brow})
  ring(glasses,x,.013,.465,.198,.032,rims)
  bar(glasses,[side*.429,.061,.469],[side*.497,.047,.034],.025,rims)
  egg(glasses,side*.433,.061,.465,.03,.03,.028,gold)

  // Stretch the primaries along the shoulder-to-wrist vector.
  const wing=joint(body,.316*side,.308,.011)
  egg(wing,0,.366,0,.142,.494,.151,coat)
  for(let f=-1;f<=1;f++)
   egg(wing,.071*f,.726,.012,.069,.268-.035*Math.abs(f),.082,feather,0,0,-.141*f)
  const hand=egg(body,0,0,0,.096,.103,.102,feather)
  arms.push((x,y,z)=>{
   hand.position.set(x,y,z)
   const dx=x-.316*side,dy=y-.308,dz=z-.011
   wing.rotation.set(atan2(dz,dy),0,-atan2(dx,hypot(dy,dz)))
   wing.scale.y=hypot(dx,dy,dz)
  })
 }
 const board=joint(body,0,0,0)
 box(board,0,0,0,.586,.431,.039,0x6e3327)
 box(board,0,0,.024,.512,.377,.014,white)
 box(board,0,.191,.005,.165,.074,.073,gold)
 box(board,0,0,-.023,.236,.066,.014,accent,0,0,.125)
 const pages=[0,1,2].map(i=>{
  const p=joint(body,0,0,0)
  box(p,0,0,0,.403,.296,.008,i===1?0xffd66d:white)
  box(p,.017,.056,.005,.271,.039,.005,i===1?ink:accent)
  box(p,-.039,-.021,.005,.162,.024,.005,coat)
  return p
 })
 const pen=joint(body,0,0,0)
 spike(pen,0,.046,0,.041,.092,.041,gold,PI)
 tube(pen,0,.264,0,.038,.346,.038,ink)
 tube(pen,0,.427,0,.042,.044,.042,gold)

 return ({time,phase,look,shock,beat,blink,toss,lean=0})=>{
  for(const shoe of shoes){
   shoe.rotation.z=lean
   shoe.position.y=shoe.position.x*Math.tan(lean)
  }
  const t=time+phase,wave=sin(3*t),lift=sin(PI*toss)
  const alarm=1-(1-shock)*(1-beat)
  const read=1-alarm
  body.position.y=.62+.014*wave+.097*shock
  body.rotation.x=.043*read-.143*shock
  head.rotation.set(.31*read-.118*shock+.024*wave,.664*look+.043*sin(t*5)*read,.137*beat-.069*shock)
  jaw.position.y=-.194-.081*alarm
  glasses.position.y=.011*wave-.059*beat+.036*shock
  glasses.rotation.z=.094*beat
  for(const {side,lid,pupil,brow} of eyes){
   lid.scale.y=.035+(1-blink)*(.758+.207*alarm)
   pupil.position.set(.039*look-side*.016,-.041*read+.016*shock,.046)
   pupil.scale.setScalar(1-.217*shock)
   brow.position.y=.207+.087*alarm+side*.041*beat
   brow.rotation.z=side*(.239*read-.157*shock)
  }
  for(const {side,tuft} of tufts)
   tuft.rotation.z=-side*(.705+.04*wave-.565*shock+.27*beat)

  const x=.111+.52*alarm,y=.274+.277*shock,z=.468-.186*alarm
  const pitch=-.817+.977*alarm,roll=-.652*alarm
  board.position.set(x,y,z)
  board.rotation.set(pitch,0,roll)
  // Keep the talon on the lower right edge as the pad pitches and rolls.
  const u=.251*sin(roll)-.071*cos(roll)
  arms[1](x+.251*cos(roll)+.071*sin(roll),y+u*cos(pitch),z+u*sin(pitch))
  const line=.065*sin(17*t)
  const a=-.506+.074*sin(t*12)+.46*shock,b=.882+.757*alarm
  const px=.042+.103*sin(8*t)*read-.771*alarm
  const py=.274+line*cos(pitch)-.061*sin(pitch)+.372*alarm
  const pz=.468+line*sin(pitch)+.061*cos(pitch)-.196*alarm
  pen.position.set(px,py,pz)
  pen.rotation.set(a,0,b)
  arms[0](px-.223*sin(b),py+.223*cos(b)*cos(a),pz+.223*cos(b)*sin(a))
  for(let i=0;i<pages.length;i++){
   const p=pages[i],f=i-1
   const reach=.829+.149*f
   p.position.set((x+f*.036)*(1-lift)+reach*lift,
    y-(.068+i*.012)*sin(pitch)+(1.503+.248*f)*lift,
    z+(.068+i*.012)*cos(pitch)+(.073+.031*f)*lift)
   p.rotation.set(pitch+lift*(.583+f*.302),lift*(f*.506+.208),roll+f*.078+lift*(.768*f+.414)+2*PI*toss)
  }
 }
}
