import {PEOPLE} from '../src/course.js'
import {filmStrip,imprint} from '../src/negative.js'
import {finishShot,impact,share,launchLens} from './turn.js'
import codes from './print-codes.json'

// The virtual shutter freezes the mallet at contact. Replaying the file
// puts a second player on the approach to the ramp with the same timing.
function cover(p,w,h,rider,held){
 const paper='#fff0d3',navy='#071c2b',orange='#ff5429',yellow='#ffbd45'
 const u=w/1440,H=h/u
 p.save()
 p.scale(u,u)
 function rect(x,y,a,b,color){p.fillStyle=color;p.fillRect(x,y,a,b)}
 function title(text,x,y,size,color,cap=1320,align='left'){
  p.fillStyle=color
  p.font='italic 900 '+size+'px Barlow'
  p.textAlign=align
  p.fillText(text,x,y,cap)
 }
 function type(text,x,y,size,color,cap=1320,align='left',letter=1.5){
  p.save();p.letterSpacing=letter+'px'
  p.fillStyle=color;p.font='bold '+size+'px Arial';p.textAlign=align
  p.fillText(text,x,y,cap);p.restore()
 }
 const hot=yellow
 const t=p.createLinearGradient(0,0,0,H*.43)
 t.addColorStop(0,'#051424fc');t.addColorStop(.24,'#061826ce');t.addColorStop(1,'#06182600')
 rect(0,0,1440,H*.43,t)
 p.save()
 p.translate(54,50)
 p.rotate(-.045)
 rect(0,0,486,104,orange)
 title('EXIT STRATEGY',23,84,86,paper,440)
 p.restore()
 type('DEMO DAY   /   8 OF 8 GONGS',1374,114,31,paper,634,'right',2.45)
 p.save()
 p.translate(48,357);p.rotate(-.035)
 title('I HIT THE GONG.',0,13,216,navy,1340)
 title('I HIT THE GONG.',0,0,216,paper,1340)
 p.restore()
 const E=H-479
 const shade=p.createLinearGradient(0,E-180,0,E+42)
 shade.addColorStop(0,'#03152100');shade.addColorStop(1,'#031521ac')
 rect(0,E-180,1440,222,shade)
 rect(0,E,1440,479,navy)
 rect(0,E,1440,12,hot)
 rect(0,E+12,1440,3,'#212834')
 p.fillStyle=paper
 for(let y=E+36;y<H;y+=41)rect(910,y,6,20,paper)
 for(const y of [E,H]){
  p.beginPath()
  p.arc(912,y,28,0,2*Math.PI)
  p.fill()
 }
 type(rider.toUpperCase()+'   /   '+(held/120).toFixed(2)+' s DRIFT   /   5 HIRES',63,E+96,34,hot,785,'left',2.05)
 title('YOU LAND IT.',52,E+253,172,paper,819)
 type('Scan and press Drive.',66,E+342,56,paper,790,'left',-.7)
 type('Hold boost off the ramp.',66,E+416,52,paper,803,'left',-.55)
 const bits=atob(codes[share(held)])
 p.save()
 // Keep even the small (320 px) copy aligned on a two-pixel grid.
 p.translate(963,1359)
 rect(0,0,405,405,'#ffffff')
 for(let i=0;i<45*45;i++){
  if(bits.charCodeAt(i>>3)&(128>>(i&7)))rect(i%45*9,Math.floor(i/45)*9,9,9,'#050e15')
 }
 p.restore()
 for(const [x,y,a,b] of [[0,0,1440,15],[0,0,15,H],[0,H-15,1440,15],[1425,0,15,H]])rect(x,y,a,b,paper)
 p.restore()
}

function portrait(p,seat){
 const image=document.querySelector('#pick'+seat+' img')
 const bg=p.createRadialGradient(720,801,65,720,813,940)
 bg.addColorStop(0,'#1b7180');bg.addColorStop(.85,'#082237');bg.addColorStop(1,'#041222')
 p.fillStyle=bg;p.fillRect(0,0,1440,1800)
 for(const [r,line,color]of [[453,18,'#f99e41'],[486,5,'#ffecb6'],[620,4,'#318080'],[754,2,'#28666e']]){
  p.beginPath()
  p.arc(720,852,r,0,2*Math.PI)
  p.lineWidth=line;p.strokeStyle=color;p.stroke()
 }
 p.drawImage(image,215,335,1010,1010)
}

export function printTurn(game,held,photograph){
 const photo=document.createElement('canvas')
 photo.width=1440;photo.height=1800
 const p=photo.getContext('2d',{alpha:false})
 const {actor}=impact(game)
 const rider=PEOPLE[actor]
 if(!photograph(p,game))portrait(p,actor)
 cover(p,1440,1800,rider,held)
 const encoded=photo.toDataURL('image/jpeg',.95).split(',')[1]
 const jpeg=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0))
 const {frame,whole}=finishShot(held)
 const bytes=imprint(jpeg,filmStrip(frame,whole,true),launchLens)
 return {bytes,name:'Land-it-'+rider+'-'+held}
}
