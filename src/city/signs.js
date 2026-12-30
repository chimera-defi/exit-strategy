// Opaque 768 × 224 panels. All of the little cuts are in sign space.
const cream='#fff0c4',night='#12223c',gold='#ffbe49',red='#f9442d',ice='#99e7d4'
const serif='Georgia,"Liberation Serif",serif',block='"Arial Black",Inter,Arial,sans-serif'

export function paintSign(c,i){
 c.save()
 c.lineCap=c.lineJoin='round'
 c.textAlign='left'
 c.textBaseline='alphabetic'
 const rect=(color,x=0,y=0,w=768,h=224)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const ink=(color,d,width=0)=>{
  const p=new Path2D(d)
  if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke(p)}
  else{c.fillStyle=color;c.fill(p)}
 }
 const oval=(color,x,y,r,b=r)=>{
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,r,b,0,0,Math.PI*2);c.fill()
 }
 const local=(x,y,r,fn)=>{
  c.save();c.translate(x,y);c.rotate(r);fn();c.restore()
 }
 const star=(color,x,y,r)=>local(x,y,0,()=>{
  c.scale(r,r);ink(color,'M0 -1Q.08 -.08 .8 0Q.08 .08 0 1Q-.08 .08 -.8 0Q-.08 -.08 0 -1')
 })
 // Fit the painted bounds, including the overhang on italic capitals.
 const type=(word,x,y,w,h,color,family=block,italic=false,line=0)=>{
  c.save()
  c.font=(italic?'italic ':'')+'900 128px '+family
  const m=c.measureText(word),a=m.actualBoundingBoxAscent,b=m.actualBoundingBoxDescent
  c.translate(x,y)
  c.scale(w/(m.actualBoundingBoxRight+m.actualBoundingBoxLeft),h/(a+b))
  if(line){c.lineWidth=line;c.strokeStyle=color;c.strokeText(word,m.actualBoundingBoxLeft,a)}
  else{c.fillStyle=color;c.fillText(word,m.actualBoundingBoxLeft,a)}
  c.restore()
 }
 const frame=(color,d=10,w=5)=>ink(color,`M${d} ${d}H${768-d}V${224-d}H${d}Z`,w)
 const leaf=c.createLinearGradient(0,30,0,190)
 for(const [t,h] of [[0,'#ffcb69'],[.4,'#fff3b7'],[.52,'#d7893a'],[1,'#ffda78']])leaf.addColorStop(t,h)
 switch(i){
 case 0:{ // A scored concha at sunrise
  rect('#9e2537')
  for(let n=0;n<15;n++)local(120,147,n*.22,()=>ink('#dc4031','M0 0L-240 0L-240 26Z'))
  oval(gold,120,125,87,68)
  ink(cream,'M39 132Q76 39 186 91M65 158Q102 85 199 118M105 176Q134 120 195 144M67 87Q100 88 167 167',9)
  rect('#9e2537',0,166,244,58)
  ink(cream,'M24 169H217M58 185H183',7)
  type('Solito',241,26,481,121,cream,serif,true)
  type('P A N   D U L C E',324,164,304,26,gold)
  star(gold,691,172,26);frame(gold,8,3)
  break
 }
 case 1:{
  rect('#08384c')
  for(let j=0;j<3;j++)rect([red,'#ff8238',gold][j],0,149+j*19,768,15)
  ink(cream,'M605 10H744L672 88H762L549 220L624 119H540Z')
  ink(red,'M620 22H716L644 99H717L588 188L648 107H563Z')
  local(31,64,-.055,()=>type('CHISPA',0,0,502,88,cream,block,true))
  type('A U T O   E L É C T R I C O',40,13,310,21,gold)
  break
 }
 case 2:{
  const base='#f6d575',jade='#005747'
  rect(base)
  ink(jade,'M0 0H120A112 112 0 0 1 120 224H0Z')
  for(const [x,y,a] of [[66,126,-.67],[161,120,.7],[110,80,.11],[114,176,0]]){
   local(x,y,a,()=>{
    oval('#81c37d',0,0,29,44)
    ink(cream,'M-12 -14v7M9 -22v7M-2 2v7M14 13v7M-14 17v6',4)
   })
  }
  for(const [x,y] of [[114,36],[186,88],[40,93]]){
   for(let j=0;j<5;j++)oval(red,x+11*Math.cos(1.257*j),y+11*Math.sin(1.257*j),10)
   oval(base,x,y,8)
  }
  type('NOPAL',252,48,488,104,jade,serif)
  type('F L O R E S',397,169,196,26,'#ae3029')
  ink(jade,'M269 181h100M622 181h104',5)
  break
 }
 case 3:{
  rect('#6b1748')
  for(let n=0;n<5;n++)ink([red,'#ff9345',gold,ice,cream][n],`M-8 ${54+n*27}C310 ${-100+n*30} 460 ${339+n*24} 690 ${47+n*26}`,19)
  oval(night,650,112,105)
  for(const r of [90,78,66])ink('#556481',`M${650-r} 112a${r} ${r} 0 0 1 ${r} -${r}M${650+r} 112a${r} ${r} 0 0 1 -${r} ${r}`,4)
  oval('#fb587e',650,112,46);oval(cream,650,112,11)
  local(26,65,-.072,()=>{
   type('Rumba',0,0,510,121,'#44122f',serif,true,19)
   type('Rumba',0,0,510,121,cream,serif,true)
  })
  star(cream,595,58,32);star(gold,709,153,19)
  break
 }
 case 4:{
  const pine='#072e2c'
  rect(pine);frame(gold);frame(gold,19,2)
  ink(leaf,'M38 81L54 64H188L204 81H188V166H54V81ZM38 51H204V62H38ZM89 38H153V46H89Z')
  for(let j=0;j<4;j++)rect(pine,61+32*j,84,24,38)
  rect('#ab3022',58,128,126,33);oval(cream,121,144,13)
  ink(gold,'M56 185H187M75 186L84 170M168 186L159 170',5)
  type('LOMA',240,67,485,110,leaf,serif)
  type('H O T E L',385,31,188,23,cream)
  ink(gold,'M245 42H353M608 42H718',4)
  break
 }
 case 5:{
  rect('#f14527')
  ink('#8f1931','M0 0H224L171 224H0Z')
  ink(gold,'M41 159Q20 118 68 75Q62 111 86 108Q66 66 128 9Q106 62 153 85Q169 103 166 122L193 88Q205 200 104 202Q56 201 41 159Z')
  ink(cream,'M73 174Q60 150 102 109L105 143Q129 135 137 111Q168 176 115 189Q88 195 73 174')
  type('BRASA',219,29,516,122,cream)
  type('P O L L O   A L   C A R B Ó N',267,169,415,30,'#581d25')
  break
 }
 case 6:{
  rect('#163879');frame(ice,9,4)
  local(162,112,0,()=>{
   c.translate(-384,-112)
   ink(cream,'M257 111Q384 -26 511 111Q384 250 257 111Z')
   oval(ice,384,112,65);oval(night,384,112,45);star(cream,368,93,26)
   for(let n=-2;n<=2;n++)local(384,112,n*.34,()=>ink(gold,'M0 -79V-93',6))
  })
  type('OJO',324,33,393,119,cream)
  type('Ó P T I C A',400,165,233,27,ice)
  break
 }
 case 7:{
  rect('#ffb122')
  ink(night,'M35 100C17 -15 208 -15 189 100L177 169L112 210L47 169Z')
  ink('#1983a2','M43 69L90 87L112 47L134 87L181 69L157 133L128 120L112 153L96 120L68 133Z')
  ink(cream,'M52 88L94 101L73 115ZM172 88L130 101L151 115ZM79 155Q112 169 145 155Q112 198 79 155')
  type('LUCHA',222,28,512,123,night,block,true)
  rect(night,213,167,555,42)
  type('G I M N A S I O',355,175,264,25,cream)
  break
 }
 case 8:{
  rect('#111c32')
  for(let n=0;n<3;n++)for(const d of [-1,1])local(384,65,0,()=>{
   c.scale(d,1)
   ink(leaf,`M${18+n*18} ${-n*16}H${146+n*72}l22 -10H${30+n*18}Z`)
  })
  ink(leaf,'M384 10L407 43L384 73L361 43ZM25 190H743V196H25Z')
  type('RUNWAY',51,84,666,90,leaf,serif)
  break
 }
 case 9:{
  rect('#daebdc')
  const blue='#16395a'
  ink(blue,'M0 0H224L187 224H0Z')
  ink(ice,'M35 41Q40 26 74 36L91 105H166Q184 104 172 126H66ZM107 132H124V165H151L166 177H56L74 165H107Z')
  for(const x of [65,114,162])oval(cream,x,188,9)
  ink(gold,'M106 52C175 23 205 68 139 77',8)
  ink(gold,'M145 58L114 79L154 94Z')
  type('PIVOT',235,35,499,105,blue)
  type('C A P I T A L',325,161,281,29,blue,serif)
  break
 }
 case 10:{
  rect('#411c26');frame('#ed7141',8,3)
  type('BURN',40,36,486,114,cream,serif)
  type('V E N T U R E S',100,166,348,27,gold)
  ink(cream,'M524 207L633 93L647 107L557 207Z')
  ink(red,'M595 116Q573 71 652 30L643 56L731 17Q697 41 709 69Q741 156 643 155Z')
  ink(gold,'M608 106L634 80L633 100Q669 87 682 67Q707 120 651 141Z')
  oval('#982d33',631,118,22)
  star(cream,728,174,21);star(cream,566,52,16)
  break
 }
 case 11:{
  const base='#07484d'
  rect(base)
  ink(leaf,'M0 176H768V187H0ZM0 197H768V201H0Z')
  for(const d of [0,1])local(d?768:0,0,0,()=>{
   if(d)c.scale(-1,1)
   ink(leaf,'M66 176L72 23H99L106 176H94L90 43H81L78 176Z')
   for(let j=0;j<4;j++)rect(leaf,74,60+30*j,22,10)
   ink(leaf,'M0 132Q45 125 76 31M96 31Q174 141 384 144',5)
   for(let j=0;j<4;j++)rect(leaf,119+19*j,64+j*14,4,112-j*14)
  })
  rect(base,191,74,386,98)
  type('MOAT',198,69,372,89,cream,serif)
  type('T R U S T',298,20,172,26,leaf)
  break
 }
 case 12:{
  rect('#ffe5a7')
  for(const d of [-1,1])local(129,122,0,()=>{
   c.scale(d,1)
   ink('#d93623','M45 2L91 -17L105 -48M36 8L96 13L106 40M31 22L74 38L79 65M20 31L46 55L41 79',10)
   ink('#d93623','M98 -32Q51 -40 60 -96L83 -68L96 -97Q123 -72 98 -32')
   oval(night,25,-40,9)
  })
  oval('#dc351f',129,122,65,45)
  ink('#fc773d','M75 110Q127 58 183 110Q129 85 75 110')
  ink(cream,'M108 132Q128 154 151 132',6)
  type('PINCH',257,40,482,103,'#a62424')
  type('C R A B   S H A C K',315,163,362,31,night)
  break
 }
 case 13:{
  rect('#142d47')
  ink(gold,'M99 48L0 77V18ZM136 53L413 10H136Z')
  ink(cream,'M68 183L95 61H137L162 183ZM89 33L116 11L143 33Z')
  rect(gold,98,37,37,19)
  ink(red,'M88 91L140 73L145 98L82 121ZM78 139L148 115L154 140L72 166Z')
  type('FOGLINE',184,46,552,94,cream)
  for(let n=0;n<2;n++)for(let x=-42;x<768;x+=96)local(x,177+27*n,0,()=>{
   ink(n?ice:'#3eaaca','M0 0Q24 -22 48 0T96 0',9)
  })
  break
 }
 case 14:{
  rect('#167478')
  for(let x=14;x<768;x+=37){oval(cream,x,13,4);oval(cream,x,211,4)}
  ink(ice,'M16 42L88 91Q189 20 293 119Q205 200 88 135L16 189L40 114Z')
  ink(cream,'M87 116Q176 158 284 116Q195 192 87 131Z')
  ink('#095059','M212 80Q180 116 216 143M230 132L271 129',6)
  for(let x=98;x<173;x+=24)ink('#095059',`M${x} 94l17 20l-17 19`,5)
  oval(night,239,102,12);oval(cream,242,99,4)
  type('Saltfin',305,38,434,107,cream,serif,true)
  type('C A N N E R Y',397,162,243,25,'#ffdb7d')
  break
 }
 case 15:{
  rect('#e14136')
  ink(cream,'M0 224L36 110C49 40 77 17 129 19Q202 18 204 101L152 149L163 224Z')
  ink(night,'M0 224L30 138Q118 130 106 224Z')
  ink(gold,'M141 91Q242 84 260 121L153 142L121 124Z')
  ink(night,'M143 115L245 118M105 55L149 73',7)
  oval(night,126,81,12);oval(cream,130,79,4)
  ink(gold,'M191 127L240 197L255 185L205 124Z')
  type('MINE!',280,27,454,119,cream,block,true)
  rect(night,266,163,502,45)
  type('H O T   F R I E S',372,173,283,24,cream)
  break
 }
 }
 c.restore()
}
