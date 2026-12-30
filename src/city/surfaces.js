// Albedo details tile at 3.84 m. Keep dirt at plaster scale and the mortar
// slightly darker than its sunlit lip. A full side still costs a single draw.
const {floor}=Math
function seed(n){
 return ()=>{
  n=(Math.imul(n,1664525)+1013904223)>>>0
  return n/4294967296
 }
}
function noise(p,size,r,strength){
 const frame=p.getImageData(0,0,size,size),data=frame.data
 for(let i=0;i<data.length;i+=4){
  const n=strength*(r()+r()-1)
  data[i]+=n;data[i+1]+=n;data[i+2]+=n
 }
 p.putImageData(frame,0,0)
}
export function plaster(p,size){
 const r=seed(1729)
 p.fillStyle='#f9f8f6';p.fillRect(0,0,size,size)
 // Hand float marks are deliberately broad and very low contrast.
 for(let i=0;i<221;i++){
  const x=r()*size,y=r()*size,w=4+r()*24,h=w*(.6+r())
  p.fillStyle=i%3?'rgba(75,58,66,.021)':'rgba(255,255,255,.32)'
  for(const u of [x,x+(x<w?size:-size)])for(const v of [y,y+(y<h?size:-size)]){
   if(u+w<0||u-w>size||v+h<0||v-h>size)continue
   p.beginPath();p.ellipse(u,v,w,h,.41,0,Math.PI*2);p.fill()
  }
 }
 noise(p,size,r,23)
}
export function brick(p,size){
 const r=seed(505),h=size/32,w=size/12
 p.fillStyle='#c1bcb9';p.fillRect(0,0,size,size)
 for(let row=0;row<32;row++)for(let j=0;j<12;j++){
  const x=w*(j+row%2/2),y=h*row,v=212+floor(40*r()),g=v-floor(11*r())
  for(const a of x+w>size?[x,x-size]:[x]){
   p.fillStyle='rgb('+v+','+g+','+(g-6)+')'
   p.fillRect(a+.74,y+.61,w-1.42,h-1.55)
   p.fillStyle='rgba(77,51,60,.234)'
   p.fillRect(a+1.01,y+h-2.11,w-1.84,1.22)
   p.fillStyle='rgba(255,243,216,.52)'
   p.fillRect(a+.94,y+.24,w-2,.94)
  }
 }
 noise(p,size,r,31)
}

// Separate interiors behind glazed entrances. Tile joints converge on a lit
// back wall, behind the actual door frame, handle and transom.
export function vestibule(p,i){
 const [wall,trim,hall,floor]=[
  ['#53302b','#c69552','#ffc677','#a76c56'],
  ['#164047','#80caa8','#ffce83','#507876'],
  ['#272544','#db904a','#fea84b','#684654'],
  ['#313c4c','#d2ae6c','#ffebac','#596570']
 ][i]
 const rect=(color,x,y,w,h)=>{p.fillStyle=color;p.fillRect(x,y,w,h)}
 const quad=(color,points)=>{
  p.fillStyle=color;p.beginPath()
  for(const [x,y] of points)p.lineTo(x,y)
  p.closePath();p.fill()
 }
 rect(wall,0,0,384,384)
 const dark='rgba(7,18,28,.48)'
 quad(dark,[[0,0],[384,0],[262,119],[122,119]])
 quad(floor,[[0,384],[384,384],[262,236],[122,236]])
 for(let j=0;j<6;j++){
  const t=1/(1+j*.41),a=39*t,b=9*t
  rect(hall,192-a,144-104*t,2*a,b)
  rect(dark,0,207+172*t,384,2*t)
 }
 rect(trim,115,105,154,151)
 rect('#1e2839',121,112,142,140)
 rect(hall,134,122,116,85)
 rect(wall,148,136,88,74)
 for(const x of [156,170,213,225])rect(trim,x,145,5,55)
 rect(floor,123,193,138,20);rect(trim,119,189,145,7)
 for(const side of [-1,1]){
  p.save();p.translate(192,0);p.scale(side,1)
  for(const t of [1,.63,.45]){
   const x=190*t,y=163-153*t
   rect(trim,x-13*t,y,11*t,298*t)
   rect(dark,x-10*t,y,3*t,298*t)
  }
  quad(dark,[[83,119],[163,61],[163,212],[83,202]])
  quad(hall,[[95,128],[150,87],[150,145],[95,155]])
  rect('#9c6648',114,244,56,52)
  rect(trim,109,240,66,8)
  for(let k=0;k<8;k++){
   p.fillStyle=k%2?'#35685e':'#8baa67'
   p.beginPath();p.ellipse(142+12*Math.sin(k*2),218+(k%4)*4,8,31+(k%3)*7,k*.37-1.3,0,Math.PI*2);p.fill()
  }
  p.restore()
 }
 quad(dark,[[42,384],[342,384],[252,297],[132,297]])
 rect(trim,108,328,168,2)
}
