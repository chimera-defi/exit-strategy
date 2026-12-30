// The opposite end of the shop. Each vignette has a single silhouette
// in a pool of light, clear of the deep shade under the awning.
const walls=['#ae4940','#1b6b82','#287552','#873364','#0e6356','#be3d25','#3460a7','#364368',
 '#234162','#2b6976','#812c45','#18504e','#ae3729','#195589','#187473','#c74527']
const dark='#191829',ivory='#fff1ce',gold='#ffc658',red='#ee382a',ochre='#a84d2e',
 pink='#ff8292',mint='#84e1ce',green='#108566',blue='#21608b',plum='#711e37'

export function paintAisle(c,i){
 c.save()
 c.lineCap=c.lineJoin='round'
 const wall=walls[i],warm=![1,6,9,13,14].includes(i),key=warm?gold:mint
 function linear(x,y,u,v,...stops){
  const g=c.createLinearGradient(x,y,u,v)
  stops.forEach((s,j)=>g.addColorStop(j/(stops.length-1),s))
  return g
 }
 function shape(f,d,w=0){
  const p=new Path2D(d)
  if(w){c.lineWidth=w;c.strokeStyle=f;c.stroke(p)}
  else{c.fillStyle=f;c.fill(p)}
 }
 function spot(f,x,y,a,b=a,tilt=0){
  c.beginPath();c.ellipse(x,y,a,b,tilt,0,Math.PI*2);c.fillStyle=f;c.fill()
 }
 function bar(f,x,y,w,h,r=0){
  c.fillStyle=f
  if(r){c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
  else c.fillRect(x,y,w,h)
 }
 function at(x,y,s,a,paint){
  c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);paint();c.restore()
 }
 const metal=(x,w)=>linear(x,0,x+w,0,ochre,gold,ivory,'#d58432',gold)
 const lit=(x,w,f)=>linear(x,0,x+w,0,plum,f,'#ffb577',f,plum)
 function glint(x,y,s){
  at(x,y,s,0,()=>shape(ivory,'M0 -21Q2 -2 16 0Q2 2 0 21Q-2 2 -16 0Q-2 -2 0 -21'))
 }
 function shelf(y){
  bar(metal(0,384),0,y,384,13)
  bar(dark,0,y+13,384,71)
  bar(wall,0,y+20,384,9)
 }
 function face(x,y,s,apron){
  at(x,y,s,0,()=>{
   spot(dark,-26,-39,26)
   shape(apron,'M-63 153L-52 62Q-39 24 0 29Q39 28 46 62L59 153Z')
   shape('#321e3c66','M-63 153L-51 64L-18 32L-27 90L-10 153Z')
   bar(ochre,-13,2,31,53,12)
   spot('#faab67',7,-4,36,45)
   shape('#faab67','M39 -17L55 7H36Z')
   shape(dark,'M-24 34Q-64 -19 -20 -49Q21 -75 48 -33Q27 -17 0 -20L-9 10L-17 1Z')
   spot(dark,28,-11,4)
   shape(plum,'M22 19Q28 24 36 18',3)
   shape(ivory,'M-13 34L4 57L21 36L29 69L4 57L-15 69Z')
  })
 }
 function coin(x,y,r){
  spot(metal(x-r,2*r),x,y,r);spot(ochre,x,y,r*.76);spot(gold,x+1,y+2,r*.66)
 }
 // A deep alcove, recessed lamps and a broad shaft of sunlight.
 bar(dark,0,0,384,384)
 bar(linear(0,22,0,350,dark,wall,wall,dark),23,18,338,326)
 shape(linear(54,130,320,240,dark,wall,dark),'M62 294V153A130 115 0 0 1 322 153V294Z')
 bar(linear(0,286,0,384,wall,dark),0,286,384,98)
 for(const x of [70,308]){
  const lamp=c.createRadialGradient(x,42,0,x,42,94)
  lamp.addColorStop(0,'#ffcc7b99');lamp.addColorStop(1,'#ff862200')
  bar(lamp,x-94,-52,188,188);spot(key,x,34,32,5);spot(ivory,x,34,22,3)
 }
 shape(linear(0,16,0,326,key+'0b',key+'70'),i%2?
  'M281 0H376L195 349H-38Z':'M39 0H118L393 343H184Z')
 spot('#120c2399',180,326,156,20)
 switch(i){
 case 0:{ // A wedding cake and two sugar birds
  shelf(316)
  for(let n=0;n<3;n++){
   const h=241-66*n,w=124-29*n
   bar(lit(187-w,2*w,pink),187-w,h,w*2,72,8)
   spot(ivory,187,h,w,14)
   for(let j=-2;j<=2;j++){
    const x=187+j*w*.38
    spot(ivory,x,h+8,w*.195,17)
    spot(red,x,h+23,7,9)
   }
  }
  for(const d of [-1,1]){
   spot(ivory,186+d*24,87,24,17,d*.4);spot(ivory,186+d*14,71,13)
   spot(dark,186+d*10,69,2)
  }
  glint(301,151,1.3);glint(56,206,.8)
  break
 }
 case 1:{
  for(const x of [95,295]){
   spot(dark,x,279,47);spot('#c0cfcd',x,279,30);spot(blue,x,279,17)
  }
  shape(red,'M32 260Q42 186 123 188Q169 187 172 250H216Q274 174 244 112L269 108L314 259Z')
  shape('#ff9050','M50 239Q88 177 144 218Q99 202 50 239')
  bar(dark,55,167,119,27,13)
  shape(mint,'M226 112H278L253 85',9)
  spot(gold,274,107,28);spot(ivory,285,106,16,23)
  shape(red,'M236 255Q273 189 347 250Z')
  glint(306,80,1.3)
  break
 }
 case 2:{
  face(122,164,.96,ivory)
  for(let j=0;j<7;j++){
   const x=178+26*j,y=153+58*Math.cos(j*2.7)
   shape(green,`M246 285L${x} ${y}`,7)
   spot('#70af45',x-11,y+38,12,34,-.7)
   for(let h=0;h<9;h++)spot(j%3?gold:pink,x+24*Math.sin(h*.698),y+24*Math.cos(h*.698),13,18,-h*.698)
   spot(plum,x,y,17)
  }
  shape(mint,'M143 209L238 247L338 197L279 322H200Z')
  shape(ochre,'M81 234L142 280L232 263',19)
  bar(red,184,266,118,12,5)
  break
 }
 case 3:{
  shelf(309)
  bar(lit(75,218,ochre),75,243,218,65,6);bar(gold,66,235,236,10)
  spot(dark,151,228,76,9);spot(pink,151,227,29,4)
  shape(gold,'M251 239Q303 211 228 166',22)
  shape(metal(93,187),'M263 195Q212 153 276 62L67 147Q157 145 236 214Z')
  spot(ochre,166,107,119,59,-.41);spot(gold,166,107,111,53,-.41)
  spot(plum,178,119,77,32,-.41);spot(dark,196,131,39,13,-.41)
  glint(227,51,1.2)
  break
 }
 case 4:{
  for(const x of [102,276])spot(dark,x,317,21)
  shape(gold,'M84 300V145Q84 71 189 67Q294 71 294 145V300',10)
  coin(189,61,17)
  for(let n=0;n<3;n++)at(188,272-59*n,1-n*.09,n===2?-.12:0,()=>{
   shape(gold,'M-22 -30V-42H22V-30',7)
   bar([red,blue,ochre][n],-96,-32,192,62,9)
   for(const x of [-64,52])bar(gold,x,-31,12,60)
   spot(ivory,8,2,17,11,-.28)
  })
  bar(metal(57,260),57,297,260,14)
  break
 }
 case 5:{
  face(107,177,1.16,ivory)
  shape(ivory,'M68 252L174 273L235 204',32)
  shape('#f4a15f','M228 209L244 184H276',17)
  bar(gold,157,166,213,14,7)
  shape(linear(165,50,360,87,blue,mint,ivory,blue,dark),'M165 165A98 85 0 0 1 361 165Z')
  coin(262,81,12);glint(225,118,1.1)
  break
 }
 case 6:{
  face(129,169,1.23,mint)
  shape(dark,'M136 160H203',8)
  for(const x of [132,180]){spot(dark,x,160,29);spot(ivory,x,160,22);spot(blue,x+5,158,12);spot(dark,x+7,157,7)}
  shape(ochre,'M117 295L246 275',22)
  shape(dark,'M246 282L272 195',19)
  spot(metal(191,169),275,154,84);spot(blue,275,154,74)
  spot(mint,268,146,50,54);spot(dark,273,148,34);spot(ivory,257,129,12)
  glint(337,99,1.1)
  break
 }
 case 7:{
  for(const x of [113,232]){
   shape(ivory,`M184 0L${x} 122`,5)
   at(x,x===113?106:75,1,x===113?.21:-.25,()=>{
    bar(lit(-44,88,red),-44,0,88,96,12)
    bar(ivory,-44,16,88,27)
    spot(lit(-66,132,red),0,133,66,81)
    spot('#ff9664',-24,172,26,10,.5)
    spot(plum,47,94,27,53,-.34)
   })
  }
  break
 }
 case 8:{ // The runway ends at the moon
  spot(gold,264,111,58);spot(wall,246,94,55)
  for(const [x,y] of [[92,143],[184,60],[310,186],[301,275]])glint(x,y,.76)
  at(176,189,1,.43,()=>{
   shape(red,'M-24 0Q-96 64 -66 106L0 55L66 106Q96 64 24 0Z')
   shape(linear(-44,0,44,0,blue,ivory,'#a9cacf'),'M0 -134Q69 -66 37 61H-37Q-69 -66 0 -134Z')
   shape(red,'M0 -134Q26 -105 32 -78H-32Q-23 -111 0 -134')
   coin(0,-18,28);spot(blue,0,-18,21);spot(mint,-7,-24,8)
   shape(gold,'M-21 62Q-39 97 0 160Q39 97 21 62Z')
   shape(ivory,'M-11 62L0 129L11 62Z')
  })
  break
 }
 case 9:{
  for(const [x,y,s,a] of [[93,91,.56,.27],[267,118,.69,-.12],[173,221,1.22,-.23]]){
   bar('#efe9cb85',x,0,2,y)
   at(x,y,s,a,()=>{
    shape(ivory,'M-123 -61L137 -11L-95 50L-47 -4Z')
    shape(blue,'M-47 -4L137 -11L-24 74Z')
    shape(mint,'M-24 74L-1 14L137 -11Z')
    shape('#fffbe5','M-123 -61L137 -11L-1 14Z')
   })
  }
  break
 }
 case 10:{
  for(const x of [70,308])bar(metal(x,13),x,71,13,234)
  shape('#ffcbb047','M99 77H285Q289 155 201 189Q289 222 285 301H99Q95 222 183 189Q95 155 99 77')
  shape(gold,'M117 129H265L192 180ZM106 295L192 244L278 295Z')
  for(let n=0;n<6;n++)coin(191+4*Math.sin(n*2),178+n*14,7)
  for(const y of [59,298])bar(metal(51,282),51,y,282,21,6)
  glint(269,106,1.1)
  break
 }
 case 11:{
  face(108,149,.88,blue)
  shelf(304)
  for(const x of [168,280])bar(pink,x,257,31,49,10)
  spot(lit(102,234,pink),219,215,117,77)
  shape(pink,'M256 166L260 100L307 160Z')
  spot(plum,292,191,8);spot(ivory,294,189,3)
  spot('#ffaf91',330,222,31,24)
  for(const x of [318,339])spot(plum,x,222,5,9)
  shape(plum,'M122 222C68 261 54 178 79 183S87 219 59 210',7)
  bar(dark,176,145,67,9,4)
  coin(207,103,30);glint(225,82,1)
  break
 }
 case 12:{
  // Eight arms and a very small saucepan.
  for(let n=0;n<3;n++)shape('#ffefbb9c',`M${120+n*68} 164q-22 -32 0 -60t0 -61`,10)
  spot(lit(127,149,red),201,141,74,72)
  for(const x of [174,226]){spot(ivory,x,135,18,23);spot(dark,x+5,129,9,14)}
  bar(dark,32,211,319,19,9)
  bar(linear(67,0,314,0,dark,blue,mint,blue,dark),67,191,247,118,26)
  bar(metal(56,269),56,183,269,16,6)
  for(let j=0;j<4;j++)at(103+j*57,174,1,j*.25-.4,()=>{
   shape(red,'M0 0Q-28 15 -7 54T15 66',24)
   for(let h=0;h<4;h++)spot('#ffac75',-17+h*h*2,22+h*14,5)
  })
  break
 }
 case 13:{
  spot(gold,114,145,55)
  shape('#1d6785','M24 159H360V293H24Z')
  for(let j=0;j<6;j++)bar('#a5eeee66',39+j%3*49,167+j*18,177-j*15,4)
  shape(ochre,'M108 336L192 168L267 336M192 168L180 337',15)
  at(192,147,1,-.38,()=>{
   bar(dark,-133,-13,102,26)
   bar(linear(0,-31,0,31,ochre,ivory,gold,ochre),-68,-31,192,62)
   bar(dark,102,-44,32,88,7)
   spot(mint,133,0,13,39)
   bar(ochre,-41,-31,12,62)
  })
  coin(193,175,24);glint(311,75,1)
  break
 }
 case 14:{
  for(const [x,y,s,a] of [[88,102,.83,.26],[273,78,.75,.19],[172,136,1.07,-.32]]){
   bar(gold,x,0,4,y)
   at(x,y,s,a,()=>{
    shape(gold,'M0 8L-48 -57L47 -57Z')
    spot(linear(-56,0,54,0,blue,mint,ivory,blue),0,74,54,91)
    for(let n=0;n<3;n++)shape('#18617b',`M-36 ${19+n*22}q35 34 71 0`,6)
    spot(dark,-19,121,11);spot(ivory,-22,118,4)
   })
  }
  break
 }
 case 15:{
  bar(ochre,0,298,384,86)
  for(let j=0;j<9;j++)at(100,311,1,(j-4)*.135,()=>bar(gold,-8,-124+j%3*17,16,128,5))
  shape(red,'M21 236Q105 274 176 236L145 340H55Z')
  shape(ivory,'M384 339Q242 350 211 221L190 149Q186 75 250 78Q306 81 304 152Q309 210 384 217Z')
  shape(blue,'M384 254Q201 176 340 311L384 328Z')
  spot(dark,229,125,10);spot(ivory,227,121,3)
  shape(gold,'M213 145Q149 137 129 176L216 166Z')
  shape(dark,'M138 169L197 155',4)
  shape(gold,'M141 169L66 100',15)
  glint(100,131,.82)
  break
 }
 }
 // The recess falls into deep shade above the light fittings.
 bar(linear(0,0,0,384,'#070d2280','#0f0b1600','#070d2200','#0809205c'),0,0,384,384)
 c.restore()
}
