// Window paintings, back to front. The street supplies glass and joinery.
const ink='#201726',wine='#722739',sun='#ffb342',pearl='#fff0c1',red='#f34125'
const creamGold='#ffda91'
const jade='#098275',mint='#55dbbf',rose='#ff7091',sea='#185076',brass='#cf7944'
const rooms=[
 ['#993d34','#ffc163'],['#115567','#52c8ca'],['#146655','#f5d252'],['#692855','#f77558'],
 ['#124646','#f4ac52'],['#902522','#ff7827'],['#274891','#80ebd7'],['#30375a','#f99b43'],
 ['#243855','#f7b65f'],['#256072','#87dccc'],['#762c46','#f79142'],['#11534c','#ffda7c'],
 ['#9d3625','#ffc051'],['#184479','#6acada'],['#096563','#b0e897'],['#b23832','#ffd152']
]
export function paintDisplay(c,cell){
 c.save()
 c.lineJoin=c.lineCap='round'
 const [wall,light]=rooms[cell]
 const box=(f,x,y,w,h,r=0)=>{
  c.fillStyle=f
  if(r){c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
  else c.fillRect(x,y,w,h)
 }
 const path=(f,d,w=0)=>{
  const p=new Path2D(d)
  if(w){c.lineWidth=w;c.strokeStyle=f;c.stroke(p)}
  else{c.fillStyle=f;c.fill(p)}
 }
 const dot=(f,x,y,r,b=r,tilt=0)=>{
  c.fillStyle=f;c.beginPath();c.ellipse(x,y,r,b,tilt,0,Math.PI*2);c.fill()
 }
 const local=(x,y,s,fn,a=0)=>{
  c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);fn();c.restore()
 }
 const wash=(x,y,x2,y2,...colors)=>{
  const g=c.createLinearGradient(x,y,x2,y2)
  colors.forEach((f,i)=>g.addColorStop(i/(colors.length-1),f))
  return g
 }
 const halo=(x,y,r,f)=>{
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,f);g.addColorStop(1,'#ffb44c00')
  box(g,x-r,y-r,2*r,2*r)
 }
 const lamp=(x,y,s=1)=>local(x,y,s,()=>{
  box(ink,-2,-190,4,185)
  halo(0,12,105,'#ffb83abb')
  if(cell%3===1){
   dot(wash(-19,-20,28,12,pearl,'#fffceb',sun),0,1,25)
   box(brass,-8,-31,16,10,3)
  }else{
   path(wash(-32,0,24,0,ink,wall,brass,ink),'M-39 6L-12 -24H12L39 6Z')
   dot(sun,0,6,40,9);dot(pearl,0,6,32,6);dot('#fffadf',0,10,9)
  }
  halo(0,15,49,'#ffdf6799')
 })
 const board=(x,y,w,h=14)=>{
  box(wash(x,y,x,y+h,light,brass,wine),x,y,w,h)
  box('#180d2180',x+2,y+h,w-4,9)
  box(pearl,x,y,w,2)
 }
 const counter=(x,y,w,f=wall)=>{
  dot('#180c20aa',x+w*.48,y+82,w*.61,22)
  box(wash(x,y,x+w,y+65,ink,f,ink),x+6,y,w-12,80)
  for(let i=14;i<w-9;i+=12)box('#130c2244',x+i,y,4,80)
  board(x,y,w);box(brass,x+7,y+68,w-14,4)
 }
 const plant=(x,y,s=1,bloom=false)=>local(x,y,s,()=>{
  dot('#21152680',7,0,46,8)
  for(let i=0;i<11;i++){
   const a=i*2.39,X=Math.sin(a)*(44-i*2),Y=-75+Math.cos(a)*31
   path('#154a39',`M0 -35Q${X*.44} ${Y-5} ${X} ${Y}`,3)
   dot([jade,'#074c40','#64ad46',mint][i%4],X,Y,12,29,Math.sin(a)*.96)
   if(bloom&&i%2){
    for(let n=0;n<6;n++)dot(i%3?rose:red,X+12*Math.sin(n*1.05),Y+13*Math.cos(n*1.05),10)
    dot(sun,X,Y,8)
   }
  }
  path(wash(-30,0,26,0,wine,red,brass,wine),'M-33 -49H33L24 0H-24Z')
  box(sun,-35,-49,70,7,3)
 })
 const person=(x,y,s,coat,hat=false)=>local(x,y,s,()=>{
  path(coat,'M-41 2L-34 -55Q-32 -81 6 -81Q34 -77 38 -49L43 2Z')
  path('#170c284d','M-41 2L-33 -61L-12 -79L-19 -47L-5 0Z')
  box(brass,-4,-94,18,24,7)
  dot('#f8aa68',6,-106,20,25)
  path('#f8aa68','M22 -115L32 -99L22 -98Z')
  dot(ink,19,-109,2.4)
  path(ink,'M-13 -83Q-37 -121 -7 -132Q20 -141 29 -117L6 -112L1 -98L-7 -101L-5 -83Z')
  if(hat){dot(pearl,-9,-133,19,15);dot(pearl,12,-135,20,17);box(creamGold,-20,-133,47,15,4)}
  path(coat,'M-18 -53L-4 -28L33 -40',18)
  path('#f8aa68','M34 -40L50 -44',10)
  dot('#f8aa68',52,-45,7)
 })
 // A darker near ceiling, lit rear recess and pools of light on the floor.
 box(ink,0,0,384,384)
 box(wash(0,23,0,305,ink,wall,light,wall),28,32,328,270)
 box(wash(0,55,0,294,wall,ink),74,73,236,230,78)
 path('#160e24aa','M0 0L45 42V294L0 365ZM384 0L342 42V294L384 365Z')
 box(wash(0,285,0,384,ink,wall,'#553033'),0,285,384,99)
 dot('#ffc86254',173,334,172,26,-.04)
 path(wash(0,297,0,384,'#ffeaaa16','#ffd78385'),cell%2?
  'M111 309H306L379 384H66Z':'M94 303H239L305 384H0Z')
 for(let j=0;j<4;j++)path('#31182873',`M${71+81*j} 285L${-66+172*j} 384`,2)
 for(let j=0;j<4;j++)box('#25152d55',0,293+j*j*8,384,2)
 halo(113,169,152,'#ffd57f66')
 if(cell%4!==1)lamp(104,67,cell===4?1.12:.72)
 if(cell%4!==0)lamp(277,cell===7?48:78,.81)
 switch(cell){
 case 0:{
  person(225,264,.94,pearl,true)
  counter(-10,273,410)
  for(let j=0;j<2;j++){
   const y=197+j*81
   for(let i=0;i<(j?5:3);i++)local(27+i*74,y,1,()=>{
    dot(wash(0,-52,0,-1,'#ffe48a','#e59433','#8d391e'),0,-18,36,26)
    for(let h=-1;h<=1;h++)path(pearl,`M${h*16-7} -22l12 -15`,5)
   })
   board(-3,y,222+j*165)
  }
  for(let i=0;i<4;i++)local(280+i*22,263,1,()=>{
   box(i%2?sun:brass,-11,-119,22,121,11)
   for(let j=0;j<4;j++)path(creamGold,`M-5 ${-100+j*20}l10 -8`,4)
  },.12*i-.16)
  box(wine,266,239,101,44,12);board(262,237,108,8)
  break
 }
 case 1:{
  for(let x=45;x<198;x+=49){dot(ink,x,134,25);dot(mint,x,134,14)}
  person(122,291,1.04,red)
  counter(0,259,198,sea)
  for(let i=0;i<2;i++)local(223+i*111,254,.96,()=>{
   dot('#180f21',0,0,73);dot('#4f555e',0,0,48);dot(ink,0,0,37)
   for(let n=0;n<6;n++)local(0,0,1,()=>box('#9fa6a0',-6,-37,12,39,4),n*1.047)
   dot(brass,0,0,16);dot(pearl,-4,-5,7)
  })
  break
 }
 case 2:{
  for(let i=0;i<6;i++)plant(11+i*76,231,.89,i%2)
  counter(-5,232,396,jade)
  for(let i=0;i<5;i++)plant(8+i*93,354,1.1+i%3*.33,i%2===0)
  break
 }
 case 3:{
  const disc=(x,y,r,f)=>{dot(ink,x,y,r);dot('#452441',x,y,r*.76);dot(ink,x,y,r*.65);dot(f,x,y,r*.36);dot(pearl,x,y,3)}
  for(let i=0;i<3;i++)disc(89+100*i,144,45,[mint,rose,sun][i])
  board(32,191,323)
  counter(10,281,364)
  for(let i=0;i<4;i++)local(47+94*i,278,1,()=>{
   box([red,sun,jade,rose][i],-39,-74,78,78)
   dot(creamGold,-16,-50,17)
   disc(14,-30,29,red)
  },i%2?.1:-.09)
  break
 }
 case 4:{
  for(let i=0;i<5;i++)for(let j=0;j<3;j++){
   const x=171+i*33,y=104+j*27
   box(brass,x,y,4,15);dot(sun,x,y,4);dot(creamGold,x+3,y+14,4)
  }
  person(146,266,1.08,wine)
  counter(35,244,360)
  dot(goldMetal(),225,235,37,23);box(ink,184,235,82,9,4);dot(sun,225,209,8)
  plant(16,347,1.61)
  break
 }
 case 5:{
  box(ink,60,101,266,190,20)
  for(let i=0;i<11;i++)local(71+24*i,271,1,()=>{
   path(i%2?sun:red,'M-23 0Q-26 -34 3 -72Q-8 -36 21 -49L26 0Z')
  },.03*i)
  halo(187,221,186,'#ff7608dc')
  for(let j=0;j<2;j++){
   box(brass,57,138+60*j,270,5)
   for(let i=0;i<3;i++)local(104+i*87,140+60*j,1,()=>{
    dot(wash(0,-29,0,26,creamGold,brass,wine),0,0,39,26)
    dot('#a2441d',8,2,18,11,-.52);dot(sun,18,-10,11,4)
   })
  }
  counter(-7,273,404);person(27,327,1.45,pearl,true)
  break
 }
 case 6:{
  for(let j=0;j<3;j++){
   const y=123+65*j
   for(let i=0;i<2;i++)local(115+155*i,y,1,()=>{
    box(goldMetal(),-5,0,10,31)
    path(creamGold,'M-19 -3Q0 -11 19 -3',6)
    for(const x of [-32,32]){
     dot([red,ink,pearl][(j+i)%3],x,0,30,23)
     dot('#184765',x,0,23,16);dot(mint,x-8,-6,9,3,-.25)
    }
   })
   board(19,y+26,345,10)
  }
  plant(28,364,.8)
  break
 }
 case 7:{
  person(234,293,1.04,red)
  for(let i=0;i<3;i++)box(i%2?creamGold:brass,0,178+i*46,384,6)
  for(const x of [126,340])local(x,89,1,()=>{
   path(ink,'M-29 12L0 -66V-95M0 -66L29 12',6)
   box(wash(-47,0,44,0,wine,red,'#f88457',wine,ink),-47,0,94,216,29)
   for(const y of [26,177])box(ink,-47,y,94,11)
   box(sun,-47,43,94,4)
  },x===126?.12:-.09)
  break
 }
 case 8:{
  dot(goldMetal(),210,152,82);dot(wall,210,152,70)
  for(let i=0;i<7;i++)local(210,205,1,()=>box(goldMetal(),-7,-114,14,109,6),(i-3)*.255)
  counter(54,232,341);plant(32,343,1.3)
  for(let i=0;i<3;i++)chair(168+90*i,344,.67,[wine,jade,red][i])
  break
 }
 case 9:{
  person(120,260,.96,pearl)
  box(ink,103,182,104,61,6);box(brass,151,240,8,17)
  counter(0,252,297,sea)
  chair(98,356,1,red);chair(267,353,1.31,jade)
  break
 }
 case 10:{
  for(let i=0;i<11;i++){
   const h=32+((i*37)%95)
   box(i%2?sun:brass,64+24*i,224-h,13,h,3)
  }
  person(244,297,1.18,ink)
  box(wine,30,229,303,79,28)
  box(red,20,255,325,64,18)
  box(rose,49,259,269,9,4)
  dot(goldMetal(),188,287,100,14);box(brass,174,299,28,47)
  plant(360,341,1.4)
  break
 }
 case 11:{
  dot(goldMetal(),186,184,114);dot(ink,186,184,104);dot(wall,186,184,92)
  for(let i=0;i<12;i++)local(186,184,1,()=>{
   dot(creamGold,0,-98,4)
   if(i%2===0)box(goldMetal(),-6,-69,12,70,6)
  },i*Math.PI/6)
  dot(brass,186,184,23);dot(creamGold,183,181,14)
  plant(34,333,1.45);plant(365,351,1.65)
  break
 }
 case 12:{
  person(206,221,.91,pearl,true)
  for(let j=0;j<2;j++){
   const y=194+100*j
   box('#10334b',0,y-18,384,57)
   for(let i=0;i<4;i++)local(i*105+(j?10:48),y,1,()=>{
    for(const d of [-1,1]){
     path(brass,`M0 0l${d*33} -9l${d*9} 25M0 0l${d*26} 4l${d*8} 22M0 0l${d*29} -31`,5)
     dot(red,d*34,-33,12,16,d*.66)
     dot(pearl,d*10,-16,5)
    }
    dot(red,0,0,28,18);dot('#ff8961',0,-7,15,5)
   })
   board(-2,y+26,388)
  }
  break
 }
 case 13:{
  for(let i=0;i<3;i++)local(51+123*i,279,i===1?1.3:.8,()=>{
   box(brass,0,-138,6,137)
   path(pearl,'M-6 -134L-62 -29H-6ZM11 -108L59 -27H11Z')
   path(red,'M0 -141L30 -134L0 -126Z')
   path(i===1?red:sea,'M-72 -20H72L52 7H-45Z')
   box(creamGold,-62,-14,125,5)
  })
  board(0,288,384)
  halo(155,266,120,'#ffb0624a')
  dot('#19142085',198,333,122,10)
  break
 }
 case 14:{
  for(let j=0;j<3;j++){
   const y=142+j*71
   for(let i=0;i<6;i++)local(39+i*61,y,1,()=>{
    box([red,sea,jade][(i+j)%3],-26,-51,52,54)
    dot(goldMetal(),0,-50,26,6);dot(creamGold,0,-23,14,8)
    path(creamGold,'M-19 -34L-7 -23L-19 -12Z')
    dot(ink,7,-24,2.5)
   })
   board(-3,y,389,12)
  }
  halo(112,164,103,'#ffde8257')
  plant(337,376,.85)
  break
 }
 case 15:{
  person(200,254,1.12,red,true)
  counter(-8,251,405)
  for(let i=0;i<3;i++)local(68+126*i,300,i===1?.83:1,()=>{
   for(let j=0;j<9;j++)local((j-4)*9,-55,1,()=>box(j%2?sun:creamGold,-6,-64+j%3*9,13,91,3),(j-4)*.1)
   path(wash(-55,0,45,0,wine,red,'#ff7032',wine),'M-56 -74Q0 -36 56 -74L38 8H-38Z')
   dot(pearl,0,-26,20,15)
  })
  break
 }
 }
 // Trailing leaves break up the light high under the awning.
 if([0,2,4,6,9,12,14].includes(cell))for(let j=0;j<3;j++){
  const n=cell%3?35+j*17:350-j*17
  for(let k=0;k<8-j*2;k++)dot([jade,'#7ebd55',mint][(k+j)%3],n+9*Math.sin(k*2),14*k,8,16,k%2?.66:-.66)
 }
 c.restore()

 function goldMetal(){return wash(15,80,74,210,brass,creamGold,sun,brass)}
 function chair(x,y,s,color){
  local(x,y,s,()=>{
   dot('#160d25aa',3,4,70,9)
   path(ink,'M-46 -5L0 -16L46 -5M0 -4V-64',10)
   for(const dx of [-46,0,46])dot(ink,dx,-3,8)
   box(wash(-41,0,23,0,ink,color),-49,-145,85,91,19)
   box('#ffe3ac55',-38,-140,62,7,4)
   box(color,-47,-76,106,28,12)
   path(ink,'M-42 -62H-50V-93H-18M37 -62V-93H65',8)
  })
 }
}
