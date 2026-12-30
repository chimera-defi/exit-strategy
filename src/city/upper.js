// The glass and the sash are in front of this plane. Let the far wall
// catch daylight, keeping some deep shade up against the window.
const dusk='#121829',amber='#ffb357',silk='#ffeac5'
const walls=['#ae6143','#deb774','#457b69','#c66550','#7c747e','#86494c','#ccb565','#34737c',
 '#5782a6','#a25836','#367288','#384673','#b1664d','#4b8797','#905451','#39668a']

export function paintUpper(c,cell){
 c.save()
 const wall=walls[cell]
 const rect=(f,x,y,w,h)=>{c.fillStyle=f;c.fillRect(x,y,w,h)}
 const oval=(f,x,y,r,b=r,a=0)=>{
  c.fillStyle=f;c.beginPath();c.ellipse(x,y,r,b,a,0,Math.PI*2);c.fill()
 }
 const cut=(f,d)=>{c.fillStyle=f;c.fill(new Path2D(d))}
 const fade=(x,y,u,v,...colors)=>{
  const g=c.createLinearGradient(x,y,u,v)
  colors.forEach((f,i)=>g.addColorStop(i/(colors.length-1),f))
  return g
 }
 const light=(x,y,r)=>{
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,'#ffb44ddb');g.addColorStop(1,'#ff832000')
  rect(g,x-r,y-r,r*2,r*2)
 }
 const shade=(x,y,s,stand=false)=>{
  rect(dusk,x-2,stand?y:0,4,stand?256-y:y)
  light(x,y,75*s)
  c.save();c.translate(x,y);c.scale(s,s)
  cut(fade(-39,0,38,0,'#914538',silk,amber,'#9b462e'),'M-21 -31H21L41 6H-41Z')
  oval(silk,0,6,41,7);oval('#fffddd',0,10,9,7)
  c.restore()
 }
 const shelf=(x,y,w,rows)=>{
  rect('#251c27',x,y,w,rows*42)
  for(let j=0;j<rows;j++){
   const h=y+42*(j+1)
   for(let p=5;p<w-16;p+=12){
    const q=(p*7+j*3+cell)%13
    rect(['#a94732','#ba8456','#496b67','#6a3545','#ddac63'][q%5],x+p,h-39+q,10,34-q)
    if(q%2)rect('#ffe7aa80',x+p,h-15,9,3)
   }
   rect('#794735',x,h-6,w,7);rect('#deb484',x,h-6,w,2)
  }
 }
 const fern=(x,y,s)=>{
  c.save();c.translate(x,y);c.scale(s,s)
  for(let i=0;i<11;i++){
   const a=(i-5)*.28,r=52-i%3*13
   oval(['#112d33','#1f5545','#548551','#9bb458'][i%4],r*Math.sin(a),-27-r*Math.cos(a),12,r*.84,a)
  }
  cut(fade(-32,0,32,0,'#662632','#cf6040','#482239'),'M-31 -36H31L23 0H-23Z')
  rect('#e29763',-34,-39,68,6)
  c.restore()
 }
 const curtain=(right,w,lace=false)=>{
  c.save()
  if(right){c.translate(256,0);c.scale(-1,1)}
  c.scale(w/100,1)
  const edge=new Path2D('M0 0H100Q97 66 64 148Q85 194 82 256H0Z')
  c.clip(edge)
  rect(fade(0,0,103,0,'#582d37d6','#f4bd869e','#87505bce','#ffe8bab5','#814652b8','#efc295cc'),0,0,102,256)
  if(lace)for(let y=8;y<270;y+=26)for(let x=(y%52===8?0:14);x<106;x+=28){
   oval('#fff1cc66',x,y,4,9,.7);oval('#fff1cc66',x,y,4,9,-.7)
  }
  rect('#743231',0,145,72,11);rect('#e3a15e',0,146,69,3)
  c.restore()
 }
 const blinds=(count,slope)=>{
  c.save();c.transform(1,slope,0,1,0,slope<0?2:0)
  c.save()
  c.transform(1,-.28,0,1,0,count*15+30)
  const spill=fade(0,0,256,0,'#ff934400','#ffc37661','#ffdb8900')
  for(let j=0;j<6;j++)rect(spill,0,j*15,256,7)
  c.restore()
  for(let j=0;j<count;j++){
   rect('#0b152393',0,j*15+4,256,11)
   rect(fade(0,0,256,0,'#634852','#ffe0a6','#ac8073'),0,j*15,256,8)
   rect('#ffe5a7',0,j*15,256,2)
  }
  for(const x of [41,210])rect('#b09a83',x,0,2,15*count+19)
  c.restore()
 }
 const city=()=>{
  rect(fade(0,0,0,200,'#346592','#96bfca','#ffb181'),0,0,256,238)
  for(let j=0;j<9;j++){
   const x=j*33-11,h=63+(cell*23+j*41)%97
   rect('#45708a',x,h,35,177)
   rect('#25405c',x+20,h,15,177)
   if(j===3||j===6)cut('#315675',`M${x} ${h}l18 -55l17 55Z`)
   for(let k=h+8;k<201;k+=15)rect('#a9c1b878',x+4,k,13,5)
  }
  cut('#102038b0','M0 0H256V8L69 66V191L256 215V256H0Z')
  cut('#0d2136','M108 45L115 43V204H108ZM196 17L208 13V214H196Z')
 }
 const desk=(x,y,s)=>{
  c.save();c.translate(x,y);c.scale(s,s)
  rect(dusk,-75,0,150,12);rect(dusk,-52,8,8,65);rect(dusk,52,8,8,65)
  rect('#222438',-47,-62,86,52);rect('#367284',-43,-58,78,43)
  rect('#86cdd2',-43,-58,12,43);rect(dusk,-11,-13,15,14)
  oval('#141627',38,3,33,45)
  rect('#131320',34,35,8,43)
  c.restore()
 }
 rect(dusk,0,0,256,256)
 rect(fade(0,0,0,256,dusk,wall,wall,'#281d2c'),0,0,256,256)
 cut('#1c162795','M0 0L42 46V182L0 244ZM256 0L213 46V182L256 244Z')
 cut('#180f2366','M0 0H256L213 46H42Z')
 switch(cell){
 case 0:
  shelf(28,66,139,4);shade(192,134,1.1,true);curtain(false,56)
  break
 case 1:
  // A pair of ears just above the sill.
  curtain(false,93,true);curtain(true,64)
  oval(dusk,139,235,41,57);oval(dusk,133,173,32,28)
  cut(dusk,'M104 174L101 131L127 154L160 128L162 177Z')
  oval(amber,119,171,4,2);oval(amber,143,171,4,2)
  break
 case 2:
  shade(167,93,.7);rect(dusk,62,0,3,118);fern(63,143,.91)
  for(let i=0;i<5;i++)oval('#173c32',42+i%2*13,132+i*14,8,13,.4)
  fern(213,262,1.33);fern(115,249,.68)
  break
 case 3:
  rect('#723347',70,60,130,113);oval('#e5794b',133,110,41)
  for(let i=0;i<7;i++)oval('#ffc562',133+25*Math.sin(i*.898),110+25*Math.cos(i*.898),11,18,-i*.898)
  oval('#66243d',133,110,16)
  curtain(true,114,true);curtain(false,71,true)
  break
 case 4:
  shelf(10,45,177,5);fern(182,251,.95);blinds(8,-.082)
  break
 case 5:
  shade(120,121,1.73);curtain(true,78,true);curtain(false,43)
  break
 case 6:
  blinds(12,.094);fern(162,262,1.64);fern(33,258,.73)
  break
 case 7:
  shelf(134,62,117,4);shade(56,58,.68)
  c.save();c.translate(82,181);c.rotate(.26)
  oval('#b95b30',0,24,46,47);oval('#dd8746',0,-14,36,33)
  rect('#3a2126',-7,-114,14,100);oval(dusk,0,0,17)
  rect(amber,-11,-129,22,32);rect('#502638',-18,33,36,6)
  c.restore();curtain(true,42)
  break
 case 8:
  city();desk(64,145,.7);desk(164,202,1.1);shade(111,52,.67)
  break
 case 9:
  shelf(74,82,160,3)
  for(let j=0;j<3;j++)shade(36+87*j,71-j*12,.59)
  desk(77,206,1.18);fern(238,247,.98)
  break
 case 10:
  city();blinds(6,-.095);desk(134,206,1.36)
  break
 case 11:
  city();cut('#0f1a33','M0 0H256V28L44 83L0 171Z')
  cut('#ffe6ae','M24 59L229 7V14L24 69Z')
  fern(52,252,1.34);desk(207,187,.86)
  break
 case 12:
  fern(83,233,1.21);shade(171,93,.86);curtain(true,61);curtain(false,38,true)
  break
 case 13:
  city();curtain(false,146,true);curtain(true,58);fern(156,257,.73)
  break
 case 14:
  shade(138,138,1.35,true);blinds(10,.051);curtain(false,46)
  break
 case 15:
  city();shelf(0,84,85,4);shade(172,67,.83);desk(108,210,.96)
  break
 }
 rect(fade(0,0,0,256,'#08101b69','#0d122000','#100f236e'),0,0,256,256)
 c.restore()
}
