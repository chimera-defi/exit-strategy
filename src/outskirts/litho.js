import * as T from 'three'
import {generator} from '../course.js'

const {floor}=Math

function windows(c,i,rng){
 const office=i>8,rows=office?i===10?22:i===12?16:11:i===3?7:4,cols=office?8:i===4?3:5
 const glass=i===9||i===10||i===12
 c.fillStyle=glass?'#9cbbca':'#fffdf3'
 c.fillRect(0,0,256,256)
 const d=256/rows,w=256/cols
 for(let y=0;y<rows;y++){
  const t=y*d
  c.fillStyle=i%4===0?'#dcd0b9':glass?'#92b9d4':'#c8d2df'
  c.fillRect(0,t+1,256,d*.093)
  for(let j=0;j<cols;j++){
   const x=j*w,u=glass?.043:i%2?.131:.221,v=glass?.114:.201
   const l=x+u*w,a=t+v*d,m=w*(1-u*2),n=d*((glass?.928:.84)-v)
   c.fillStyle='#fffae9'
   c.fillRect(l-1.6,a-1.4,m+3.1,n+3.5)
   c.fillStyle=rng()>.949?'#ffed91':rng()>.81?'#86a5bd':rng()>.57?'#557d9d':'#395271'
   c.fillRect(l,a,m,n)
   c.fillStyle='#12264273'
   c.fillRect(l,a,m,n*.274)
   c.fillRect(l,a,m*.117,n)
   if(!office&&i!==1){
    c.fillStyle='#e2d9c0'
    c.fillRect(l-2,a+n+1,m+4,2.1)
    c.fillRect(l+m*.48,a,1.9,n)
    c.fillRect(l,a+n*.59,m,1.9)
   }
  }
  if(i===2||i===7||i===11){
   c.fillStyle='#2f343d73'
   c.fillRect(0,t+d*.75,256,d*.18)
   c.fillStyle='#293956'
   c.fillRect(0,t+d*.69,256,1.56)
   for(let q=1;q<=45;q++)c.fillRect(q*5.627,t+d*.68,.98,d*.228)
  }
 }
 const shade=c.createLinearGradient(0,0,0,256)
 shade.addColorStop(0,'#1b243326')
 shade.addColorStop(.12,'#ffffff00')
 shade.addColorStop(.66,'#2a365007')
 shade.addColorStop(1,'#0e203876')
 c.fillStyle=shade
 c.fillRect(0,0,256,256)
}

function asphalt(c,i){
 const across=i===26,junction=i===27
 if(across){c.translate(256,0);c.rotate(Math.PI/2)}
 c.fillStyle=junction?'#c2af9e':'#bfaa98'
 c.fillRect(0,0,256,256)
 c.fillStyle='#696671'
 c.fillRect(junction?0:18,0,junction?256:220,256)
 c.fillStyle='#444658'
 c.fillRect(junction?0:18,0,junction?19:12,256)
 c.fillRect(226,0,junction?0:12,256)
 if(junction){
  c.fillStyle='#e6dfc9'
  for(let j=0;j<4;j++){
   for(let k=0;k<11;k++)c.fillRect(38+k*17,23,9,25)
   c.translate(256,0);c.rotate(Math.PI/2)
  }
 }else{
  c.fillStyle='#fad49a'
  c.fillRect(120,0,4.23,256);c.fillRect(131,0,4.23,256)
  c.fillStyle='#f8efd5'
  for(let i=0;i<5;i++){
   c.fillRect(71,i*52,3.8,28)
   c.fillRect(181,i*52,3.8,28)
  }
  for(const x of [19,234])c.fillRect(x,0,2.36,256)
 }
}

function roof(c,i,rng){
 const clay=i===14||i===15,solar=i===16||i===20
 c.fillStyle=clay?'#ffecda':'#f3efe3'
 c.fillRect(0,0,256,256)
 for(let y=0;y<256;y+=clay?13:32){
  c.fillStyle=clay?'#9b624c91':'#283a4b39'
  c.fillRect(0,y,256,clay?3.5:1.75)
  const size=clay?8:28
  for(let x=0;x<256;x+=size)c.fillRect(x,y,1,clay?13:32)
 }
 if(!clay){
  c.strokeStyle='#4b454888';c.lineWidth=7;c.strokeRect(12,12,232,232)
  c.strokeStyle='#fff9ef';c.lineWidth=5;c.strokeRect(6,6,244,244)
  for(let i=0;i<6;i++){
   const x=18+floor(rng()*6)*31,y=18+floor(rng()*5)*33
   c.fillStyle='#11284553';c.fillRect(x+6,y+7,27,34)
   c.fillStyle='#a1aca9';c.fillRect(x,y,26,32)
   c.fillStyle='#364253';c.fillRect(x+2,y+2,20,20)
   c.strokeStyle='#bec6b3';c.lineWidth=2
   c.beginPath();c.arc(x+12,y+12,7,0,Math.PI*2);c.stroke()
  }
 }
 if(solar){
  c.fillStyle='#163152';c.fillRect(26,38,201,133)
  for(let y=0;y<4;y++)for(let x=0;x<9;x++){
   c.fillStyle=(x+y)%3?'#1f597c':'#2e688a';c.fillRect(28+x*22,40+y*32,20,30)
   c.fillStyle='#e6feff';c.fillRect(28+x*22,40+y*32,20,1.3)
  }
 }
 if(i===19){
  c.fillStyle='#787883';c.fillRect(21,21,214,214)
  c.lineWidth=7;c.strokeStyle='#fff0c1'
  c.beginPath();c.arc(128,128,91,0,2*Math.PI);c.stroke()
  c.fillStyle='#fbbe51'
  for(const x of [83,153])c.fillRect(x,70,20,116)
  c.fillRect(100,114,65,21)
 }
 if(i===17){
  c.fillStyle='#fff3c8';c.fillRect(26,32,158,181)
  c.fillStyle='#448c99';c.fillRect(32,39,146,168)
  c.fillStyle='#6ad8d5';c.fillRect(34,42,128,154)
  c.strokeStyle='#b9ffff';c.strokeRect(39,46,116,146)
 }
}
function patch(c,i,rng){
 const park=i===21||i===23||i===24
 c.fillStyle=park?'#dedda2':'#ede7d6';c.fillRect(0,0,256,256)
 if(i===28){
  c.fillStyle='#78cbd0';c.fillRect(1,1,254,254)
  for(let j=0;j<93;j++){
   c.fillStyle=j%3?'#469ea68a':'#a0e3db'
   c.fillRect(rng()*256,rng()*256,7+rng()*30,1+rng()*3)
  }
  return
 }
 c.strokeStyle=park?'#fffbd9':'#b8a390';c.lineWidth=7
 c.strokeRect(4,4,248,248)
 if(park){
  c.fillStyle='#f9edb7'
  c.fillRect(118,0,20,256);c.fillRect(0,118,256,20)
  for(let n=0;n<12;n++){
   const x=rng()*223,y=rng()*229
   c.fillStyle='#063c2236'
   c.beginPath();c.arc(x,y,6+rng()*19,0,2*Math.PI);c.fill()
  }
  if(i===23)for(const x of [18,135]){
   c.fillStyle='#3c7c75'
   c.fillRect(x,18,104,220)
   c.strokeStyle='#ffedd9';c.lineWidth=3
   c.strokeRect(x+6,30,92,196)
   c.strokeRect(x+16,30,72,196)
   c.strokeRect(x+16,70,72,118)
   c.fillStyle='#ffecd6';c.fillRect(x+52,70,3,118);c.fillRect(x-1,125,106,5)
  }
 }else{
  c.fillStyle='#524e537b';c.fillRect(16,16,226,223)
  c.fillStyle='#ad9f8c'
  c.fillRect(23,23,202,199)
 }
}
export const names=['FOG','ROAST','SUNDAY','PIER 9','ADMIT ONE','CLOUD','NO VACANCY','CHAIR CO.']
function beds(c,i){
 const lawns=['#71a651','#84b862','#699f51','#75a758']
 c.fillStyle=lawns[i%4];c.fillRect(0,0,256,256)
 for(let r=0;r<8;r++){
  c.fillStyle=r%2?'#165d311a':'#d4e18019'
  c.fillRect(r*32,0,32,256)
 }
 c.translate(128,128)
 c.fillStyle='#ffe2a6'
 c.fillRect(-6,-128,12,256);c.fillRect(-128,-6,256,12)
 const path=(r,w,col)=>{
  c.strokeStyle=col;c.lineWidth=w
  c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke()
 }
 if(i===30){
  // The orchard has two grassy knolls with winding lanes and small fruit trees.
  for(let j=0;j<2;j++){
   c.rotate(Math.PI)
   c.strokeStyle='#ffdc96';c.lineWidth=9
   c.beginPath();c.ellipse(-46,-49,48,53,-.42,0,2*Math.PI);c.stroke()
   for(let k=0;k<8;k++){
    const a=k*Math.PI/4,x=-46+28*Math.cos(a),y=-49+31*Math.sin(a)
    for(const [d,r,col] of [[5,10,'#4e6636'],[0,9,'#27643e'],[-1,6,'#89b649']]){
     c.fillStyle=col;c.beginPath();c.arc(x+d,y+d,r,0,2*Math.PI);c.fill()
    }
   }
  }
  return
 }
 if(i===31){
  // Bright rows of tulips in the working nursery.
  for(let j=0;j<4;j++){
   c.rotate(Math.PI*.5)
   c.fillStyle='#236442';c.fillRect(16,16,85,85)
   c.fillStyle='#f8b86b';c.fillRect(22,22,73,73)
   for(let n=0;n<6;n++){
    c.fillStyle=['#e25839','#e3748b','#ffdd50'][n%3];c.fillRect(25+n*11.3,25,9,67)
   }
  }
  path(12,13,'#fae3c2')
  return
 }
 path(65,13,'#ebcc8d')
 path(54,4,'#214f32')
 path(79,8,'#346644')
 for(let j=0;j<8;j++){
  c.rotate(Math.PI/4)
  c.fillStyle=j%2?'#ff6974':'#ffc739'
  c.beginPath();c.ellipse(32,0,14,7,0,0,Math.PI*2);c.fill()
 }
 path(13,11,'#ebf3cf')
 path(9,9,'#41c3be')
}
function paint(c,i,rng){
 if(!i){c.fillStyle='#ffffff';c.fillRect(0,0,256,256)}
 else if(i<13)windows(c,i,rng)
 else if(i<21)roof(c,i,rng)
 else if(i>=25&&i<=27)asphalt(c,i)
 else if(i>=29&&i<=31)beds(c,i)
 else if(i<32)patch(c,i,rng)
 else{
  c.fillStyle=['#a72f20','#102e40','#da632d','#006c70'][i%4]
  c.fillRect(0,0,256,256)
  c.strokeStyle='#ffe792'
  c.lineWidth=5;c.strokeRect(6,14,244,227)
  c.textAlign='center';c.textBaseline='middle'
  c.fillStyle='#fff5cf'
  c.font='italic 900 190px Barlow,Impact,sans-serif'
  c.fillText(names[i-32],128,126,217)
 }
}
export function skylineAtlas(){
 if(typeof document==='undefined')return null
 const rng=generator(145128)
 const src=document.createElement('canvas'),out=document.createElement('canvas')
 src.width=src.height=256
 out.width=2048;out.height=1280
 const c=src.getContext('2d'),g=out.getContext('2d')
 for(let i=0;i<40;i++){
  c.save()
  paint(c,i,rng)
  c.restore()
  g.drawImage(src,(i%8)*256,floor(i/8)*256)
 }
 const map=new T.CanvasTexture(out)
 map.anisotropy=4
 return map
}
