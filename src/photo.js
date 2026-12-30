import {PEOPLE,DECK,ferryX,deckY} from './course.js'
import {V} from './art.js'

const ink='#0b2132',orange='#fa501b',paper='#fff2d6'
const names={
 landed:'ACQUIRED!',solo:'DEAL OFF.',swim:'LIQUIDATED.',late:'OUT OF RUNWAY.'
}
function caption(g){
 const n=g.line.length
 const desc=g.whips>1?g.whips+' objects demolished by the back office.':g.breaks+' things broken. All expenses approved.'
 switch(g.outcome){
  case 'landed':return n===5?'100% staff retention. One very confused ferry captain.':desc
  case 'solo':return 'The board wanted a team. We brought '+(n?n+' of them.':'a swivel chair.')
  case 'swim':return 'Our business is fully underwater. The vest floats.'
  default:return 'We missed the boat. Literally.'
 }
}
export function cameraForPrint(cam,g){
 const landed=['landed','solo'].includes(g.outcome)
 const x=landed?ferryX(g.time):g.lead.x
 const y=landed?deckY():g.lead.y
 const z=landed?-DECK.front-8.5:-g.lead.s
 cam.position.set(x-.83,y+1.83,z+(g.line.length>=3?5.5:4.7))
 cam.lookAt(V(x,y+(g.outcome==='swim'?.67:1.28),z))
 cam.fov=43;cam.updateProjectionMatrix()
}
export function companyPhoto(g,world){
 const c=document.createElement('canvas'),p=c.getContext('2d')
 c.width=1536;c.height=1190
 p.fillStyle=paper;p.fillRect(0,0,c.width,c.height)
 const type=(label,x,y,size,color=ink,dir='left',fat=true,max=1500)=>{
  p.fillStyle=color;p.textAlign=dir
  p.font=(fat?'italic 900 '+size+'px Barlow':'bold '+size+'px Arial')
  p.fillText(label,x,y,max)
 }
 const stripe=(x,y,w,h,col=ink)=>{p.fillStyle=col;p.fillRect(x,y,w,h)}
 type('EXIT STRATEGY',49,109,108)
 type('SAN FRANCISCO    /    RUNWAY CAPITAL',1480,62,24,ink,'right',false)
 type('THE COMPANY PHOTO',1480,104,33,orange,'right')
 stripe(50,130,1436,4)
 p.drawImage(world,50,154,1436,808)
 const headline=names[g.outcome]
 p.save();p.translate(97,910);p.rotate(-.061)
 p.font='italic 900 79px Barlow'
 const len=p.measureText(headline).width+44
 stripe(-20,-77,len,96,orange)
 type(headline,0,0,79,'white')
 p.restore()
 const row=[['VALUATION','$'+g.score.toLocaleString('en-US')],['ON THE PAYROLL',1+g.line.length],
  ['AIR TIME',g.airtime.toFixed(2)+'s'],['LAST CALL',g.time.toFixed(2)+'s']]
 for(const [j,[label,value]] of row.entries()){
  const x=56+j*369
  type(label,x,1006,20,ink,'left',false)
  type(String(value),x,1076,71,ink)
 }
 stripe(51,1099,1434,3)
 type(caption(g),54,1153,25,ink,'left',false,860)
 type([PEOPLE[0],...g.line.map(a=>PEOPLE[a.index])].join('   +   ').toUpperCase(),1480,1153,29,orange,'right',true,525)
 return c
}
export function photoDownload(image,name){
 const link=document.createElement('a')
 link.href=image.toDataURL('image/jpeg',.955)
 link.download=name+'.jpg'
 document.body.append(link);link.click();link.remove()
}
