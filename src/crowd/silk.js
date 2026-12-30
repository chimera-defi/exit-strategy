// A two-person festival lion. The head leads the leap and the embroidered
// scales ripple down to a second, smaller hop at the tail.
export function silk(kit,variant=0){
 const {root,joint,egg,bell,tube,spike,ring}=kit
 const {sin,cos,PI,max,tan}=Math
 const [red,trim,gem]=[
  [0xe31f2a,0xffbd30,0x13877a],
  [0xbf1439,0xffc743,0x178b9d],
  [0xf13b22,0xffad27,0x283765],
  [0xd21629,0xffce42,0x9a164d]
 ][variant]
 const fur=0xfff4d8,white=0xfffff6,ink=0x18132a,shadow=0x831627
 const head=joint(root,-.6,1.63,-.119)
 const jaw=joint(head,0,-.257,.118)
 const eyes=[],feet=[],scales=[]
 egg(head,0,.033,-.027,.763,.648,.501,red)
 egg(head,0,-.187,-.016,.826,.317,.448,shadow)
 // Open the painted lower lip at the hinge, including the tongue and fringe.
 egg(jaw,0,-.105,.247,.49,.132,.334,red)
 egg(jaw,0,-.056,.289,.478,.086,.315,trim)
 egg(jaw,0,-.012,.254,.443,.066,.307,ink)
 egg(jaw,0,.013,.408,.233,.042,.148,0xff6a69)
 const beard=joint(jaw,0,-.196,.423)
 for(let i=-2;i<=2;i++)
  egg(beard,i*.111,-.156+.049*Math.abs(i),0,.085,.233-.039*Math.abs(i),.076,fur,0,0,i*.133)
 egg(head,0,-.247,.39,.505,.11,.247,fur)
 egg(head,0,-.187,.415,.453,.119,.237,trim)
 egg(head,0,-.13,.575,.185,.115,.109,gem)
 for(const side of [-1,1]){
  egg(head,.078*side,-.118,.653,.047,.03,.021,ink,0,0,-side*.54)
  // Gold cheek coils and large hinged ears.
  egg(head,.541*side,-.182,.297,.21,.195,.109,red)
  ring(head,.548*side,-.183,.403,.113,.025,trim)
  egg(head,.562*side,-.161,.414,.046,.048,.03,fur)
  const ear=joint(head,.603*side,.327,-.068)
  egg(ear,side*.174,.138,0,.265,.189,.081,fur,0,0,side*.52)
  egg(ear,side*.189,.148,.054,.209,.135,.057,red,0,0,side*.52)
  egg(ear,side*.168,.139,.104,.129,.072,.036,trim,0,0,side*.52)
  const x=.317*side
  egg(head,x,.158,.361,.316,.309,.139,gem)
  ring(head,x,.158,.473,.27,.031,trim)
  const eye=joint(head,x,.158,.477)
  egg(eye,0,0,0,.244,.24,.079,white)
  const pupil=joint(eye,0,0,.068)
  egg(pupil,0,0,0,.176,.175,.057,ink)
  ring(pupil,0,0,.044,.116,.018,trim)
  egg(pupil,-.049,.055,.064,.043,.041,.016,white)
  const brow=joint(head,x,.431,.474)
  for(let i=-1;i<=1;i++)
   egg(brow,i*side*.17,i*.038,0,.156,.096,.095,white,0,0,side*(.21+i*.28))
  eyes.push({side,ear,eye,pupil,brow})
 }
 // The mirror and the little plum blossom beneath a pearl-tipped horn.
 const horn=joint(head,0,.552,-.064)
 spike(horn,0,.123,-.049,.13,.337,.118,trim,-.366)
 egg(horn,0,.267,-.105,.091,.092,.091,red)
 ring(head,0,.466,.433,.138,.027,trim)
 for(let j=0;j<5;j++){
  const a=j*2*PI/5
  egg(head,.087*sin(a),.466+.087*cos(a),.447,.05,.077,.039,0xff707a,0,0,-a)
 }
 egg(head,0,.466,.491,.072,.072,.042,trim)

 for(let j=0;j<5;j++){
  const panel=joint(root,-.581+j*.427,1,-.114)
  egg(panel,0,0,0,.433,.459,.436,j%2?shadow:red)
  egg(panel,0,-.133,.023,.34,.399,.449,trim)
  egg(panel,0,-.06,.051,.326,.383,.438,j%2?red:shadow)
  egg(panel,0,-.096,.482,.082,.135,.039,trim,0,0,.272)
  scales.push(panel)
 }
 const tail=joint(scales[4],.133,.129,0)
 for(let i=0;i<3;i++)egg(tail,.151+i*.054,.31-i*.111,.044*i,.104,.292,.102,
  [fur,trim,red][i],0,0,-.36-i*.387)
 for(let j=0;j<2;j++)for(const side of [-1,1]){
  const x=(j?1.09:-.61)+side*.186
  const foot=joint(root,x,0,-.035)
  const leg=joint(foot,0,.125,0)
  bell(leg,0,.47,0,.178,1,.16,red)
  tube(leg,0,.157,0,.195,.144,.187,fur)
  tube(leg,0,.334,0,.171,.089,.169,trim)
  egg(foot,0,.103,.038,.175,.103,.232,shadow)
  egg(foot,0,.126,.118,.165,.097,.192,trim)
  feet.push({foot,leg,x,j,side})
 }

 return ({time,phase,beat,look,shock,blink,toss,lean,joy=0})=>{
  const t=5.8*time+phase
  const bounce=4*toss*(1-toss)
  const rise=max(bounce,beat*.86)
  const dance=max(joy,beat)
  const hop=.469*rise-.13*shock+.051*dance*sin(t)
  const bite=.5+.5*cos(t*1.77)
  const open=.049+.592*max(beat,dance*bite*bite)+.078*bite
  head.position.y=1.617+hop+.038*sin(.54*t)
  head.rotation.set(.053*sin(t)-.05*rise,.237*look,
    -.064+.204*shock+.125*dance*sin(t*.71))
  horn.rotation.z=.137*sin(t-.427)*(.35+dance)
  jaw.rotation.x=open
  beard.rotation.x=-.8*open+.149*sin(t*1.77-.52)
  for(const {side,ear,eye,pupil,brow} of eyes){
   ear.rotation.z=side*(.071*sin(t-.39)+.446*shock-.366*rise+.177*dance*cos(t))
   eye.scale.y=.035+.965*(1-blink)
   pupil.position.set(.047*look+.035*dance*sin(t),.039*dance*cos(t)+.018*shock,.068)
   brow.position.y=.414+.064*shock+.042*rise+.022*sin(t+side)-.126*blink
   brow.rotation.z=side*(.108+.231*shock+.065*sin(t))
  }
  for(let j=0;j<5;j++){
   const panel=scales[j],u=j/4
   const wave=sin(t-1.09*j)
   const lift=hop*(1-.79*u)+.159*rise*u+.075*dance*wave
   panel.position.y=1.117-.202*u+.193*panel.position.x*tan(lean)+lift+.038*wave
   panel.rotation.z=-.143+.193*wave*dance
   panel.rotation.x=.062*wave+.124*dance*sin(t-1.38*j)
  }
  tail.rotation.z=.266*cos(t-4.751)+.261*dance
  for(const {foot,leg,x,j,side} of feet){
   const kick=max(0,side*sin(t-j*1.767))
   foot.position.y=x*tan(lean)+rise*(j?.13:.387)+kick*(.055+.153*dance)
   foot.rotation.z=lean*(1-rise)+rise*side*.266
   leg.rotation.z=-foot.rotation.z
   leg.scale.y=max(.447,scales[j*4].position.y-foot.position.y-.037)
  }
 }
}
