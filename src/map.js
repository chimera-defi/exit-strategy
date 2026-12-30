import {clamp,END} from './course.js'
import {OFFERS,available,bait,SWEEPS,footprint,remaining} from './buyout.js'
import {ROUNDS,TICKER,waypoint,rounds,stamped} from './airmail.js'
import {STOPS,found,has,complete,nextSlide} from './tour.js'
import {$,show} from './ui.js'
import {point,path,pip} from './pen.js'
import {mapView,markerAt} from './atlas.js'
import {photoDownload} from './photo.js'

const ink='#0b2232',paper='#fff2d6'
function grid(p,x,y,width){
 for(const i of [-1,0,1]){
  const a=x(i*42)
  path(p,[[a,y(i?64:12)],[a,y(i?1024:1065)]],width,'#456374')
 }
 for(let i=64;i<=1024;i+=64)path(p,[[x(-42),y(i)],[x(42),y(i)]],width*.83,'#456374')
}
const airScale=.46
function radar(p,g,target){
 const a=g.lead
 p.translate(150,150);p.rotate(a.yaw)
 const x=u=>(u-a.x)*airScale,y=v=>(a.s-v)*airScale
 p.fillStyle='#1f596e'
 p.fillRect(-451,y(END)-511,902,511)
 path(p,[[-300,y(1559)],[300,y(1492)]],6,'#ed5a36')
 grid(p,x,y,4.49)
 for(const r of ROUNDS){
  const active=r===target?.p
  let u=x(r.x),v=y(r.s)
  const d=Math.hypot(u,v)
  if(d>126){
   if(!active)continue
   u*=126/d;v*=126/d
  }
  if(active)path(p,[[0,0],[u,v]],3,paper)
  point(p,u,v,active?19:12,stamped(g,r.id)?'#40fdda':'#ffb328')
  point(p,u,v,active?11:6,ink)
 }
}
function dealMarks(g,p,x,y,air=false){
 const c=g.buyout
 if(!c){
  if(air)return
  for(const t of OFFERS){
   if(!available(g,t))continue
   const u=x(t.x),v=y(t.s)
   if(Math.hypot(u,v)>68)continue
   p.save();p.translate(u,v);p.rotate(Math.PI/4)
   p.fillStyle='#ffba24';p.fillRect(-5,-5,10,10)
   p.fillStyle=ink;p.fillRect(-2,-2,4,4)
   p.restore()
  }
  return
 }
 if(c.result)return
 const b=c.shark,q=c.target
 const shade=c.lock?'#ff3039':'#ffb517',unit=air?1.67:1
 path(p,[[x(b.x),y(b.s)],[x(q.x),y(q.s)]],1.7*unit,shade)
 point(p,x(b.x),y(b.s),6.2*unit,'#ff3159')
 const ring=footprint(q,g.lead.y)*(air?airScale:1)
 if(ring>0)point(p,x(q.x),y(q.s),ring,shade)
}
function mini(g,target){
 const a=g.lead,p=$('mini').getContext('2d')
 p.clearRect(0,0,300,300)
 p.fillStyle='#071d2de6';p.fillRect(0,0,300,300)
 p.save()
 if(g.flight){
  radar(p,g,target)
  dealMarks(g,p,u=>(u-a.x)*airScale,v=>(a.s-v)*airScale,true)
  p.restore();pip(p,150,150,0,21);return
 }
 p.translate(150,150);p.rotate(a.yaw);p.scale(1.82,1.82)
 p.lineJoin=p.lineCap='round'
 const x=v=>v-a.x,y=v=>a.s-v
 grid(p,x,y,10.8)
 if(target){
  const pts=target.path.waypoints
  path(p,[a,...pts].map(t=>[x(t.x),y(t.s)]),3.7,target.p.hue)
 }
 for(const [i,t] of STOPS.entries()){
  let u=x(t.x),v=y(t.s)
  const d=Math.hypot(u,v)
  if(d>70){
   if(i!==target?.id)continue
   u*=70/d;v*=70/d
  }
  if(i===target?.id)point(p,u,v,9.3,paper)
  if(!has(g,i))point(p,u,v,6.6,t.hue)
  point(p,u,v,has(g,i)?3.3:2.75,has(g,i)?'#abeebc':ink)
 }
 dealMarks(g,p,x,y)
 p.restore()
 pip(p,150,150,0,21)
}
function inkText(p,words,x,y,w,font,fill=ink,dir='left'){
 p.textAlign=dir;p.font=font;p.fillStyle=fill;p.fillText(words,x,y,w)
}
function board(photos){
 const c=document.createElement('canvas'),p=c.getContext('2d')
 c.width=1776;c.height=2272
 p.fillStyle=ink;p.fillRect(0,0,c.width,c.height)
 inkText(p,'EXIT STRATEGY',56,147,1180,'italic 900 149px Barlow',paper)
 inkText(p,'RUNWAY CAPITAL',1724,94,435,'bold 34px Arial',paper,'right')
 inkText(p,'SERIES A  /  THE LOST PITCH',1724,147,526,'italic 900 42px Barlow','#ff723b','right')
 for(const [i,t] of STOPS.entries()){
  p.save();p.translate(52+(i%2)*850,208+Math.floor(i/2)*663)
  p.fillStyle=paper;p.fillRect(0,0,821,634)
  p.fillStyle=t.hue;p.fillRect(0,0,821,55)
  inkText(p,'0'+(i+1)+'    /    '+t.topic.toUpperCase(),25,39,480,'bold 27px Arial')
  inkText(p,t.name.toUpperCase(),792,39,330,'italic 900 34px Barlow',ink,'right')
  if(photos[i]?.naturalWidth)p.drawImage(photos[i],24,76,773,353)
  inkText(p,t.headline.toUpperCase(),24,517,769,'italic 900 78px Barlow')
  let line='',y=567
  p.font='bold 28px Arial';p.fillStyle=ink;p.textAlign='left'
  for(const word of t.copy.split(' ')){
   if(p.measureText(line+' '+word).width>762){p.fillText(line,25,y);y+=36;line=''}
   line+=(line?' ':'')+word
  }
  p.fillText(line,25,y,765)
  p.restore()
 }
 inkText(p,'PIP  /  CHIEF EXECUTIVE OFFICER',54,2246,767,'bold 23px Arial',paper)
 inkText(p,'SAN FRANCISCO    •    SUBMITTED FROM A MOVING CHAIR',1723,2246,894,'bold 23px Arial',paper,'right')
 return c
}

export function travelGuide({recall,save,capture,halt,takeoff}){
 let g,selected=0,page=-1,notice=-1,when=-1,wasPlaying=false,stamp=-1
 const el=$('atlas'),keys=$('keys'),fingers=$('fingers')
 const touch=matchMedia('(pointer:coarse),(max-width:680px)')
 let inventory=Number(recall('slides'))&complete,swatch='',unicorn=recall('unicorn')==='1'
 let shades=recall('shades')==='1'
 function horn(){g.unicorn=unicorn=true;save('unicorn',1)}
 const original=[keys.innerHTML,fingers.innerHTML]
 const photos=STOPS.map((_,i)=>{
  const photo=new Image()
  const src=recall('stop'+i)
  if(src&&src.startsWith('data:image/jpeg;base64,'))photo.src=src
  return photo
 })
 const stops=STOPS.map((t,i)=>{
  const b=document.createElement('button')
  b.style.setProperty('--swatch',t.hue)
  const number=document.createElement('i'),label=document.createElement('span'),sm=document.createElement('small')
  label.textContent=t.name;sm.textContent=t.address
  b.append(number,label,sm)
  $('stops').append(b)
  b.onclick=()=>select(i)
  return b
 })
 function reset(game){
  g=game;when=notice=stamp=-1
  g.slides=inventory;g.unicorn=unicorn;g.shades=shades
  $('hunted').hidden=true
  document.body.classList.remove('flying')
  document.body.classList.toggle('roaming',g.free)
  $('brake').textContent=g.free?'Brake':'Drift'
  keys.innerHTML=g.free?'W A S D or arrows to drive &nbsp; • &nbsp; Shift to brake<br>Space to boost &nbsp; • &nbsp; Drag for camera &nbsp; • &nbsp; G for map &nbsp; • &nbsp; F to fly':original[0]
  fingers.innerHTML=g.free?'Use the left stick to drive. Drag on the right to look around.<br>Tap the map to open your pitch deck.':original[1]
  $('tip').textContent=''
  $('picked').hidden=true
  if(g.free)g.destination=nextSlide(g)?.id??-1
 }
 function select(id,seeMap=false){
  selected=id
  const p=STOPS[id],view=has(g,id)&&!seeMap,all=g.slides===complete
  page=view?id:-1
  for(const [i,b] of stops.entries()){
   b.firstChild.textContent=has(g,i)?'✓':String(i+1)
   b.classList.toggle('active',i===id)
  }
  $('lost').textContent=all?'Pitch complete!':'The lost pitch'
  $('pitchText').textContent=all?'Pip earned a gold crown. Select any slide to read it.':g.flight?'Choose a stop. Land nearby, then roll up to the slide.':'Your deck blew out the window. Find the six slides around town.'
  $('chart').style.setProperty('--swatch',p.hue)
  $('slideView').hidden=!view
  $('map').hidden=view
  $('pin').hidden=view||has(g,id)&&!g.flight
  show($('routeName'),g.flight?'Land nearby':'Route here')
  $('present').hidden=!all
  $('plan').hidden=!has(g,id)
  $('plan').textContent=view?'Show map':'Read slide'
  if(view){
   const image=$('sceneCard')
   if(!photos[id].src)photos[id].src=capture(id)
   image.onerror=()=>{
    image.onerror=null
    const pic=capture(id)
    photos[id].src=pic;save('stop'+id,pic)
    image.src=pic
   }
   image.src=photos[id].src
   image.alt=p.name
   $('chapter').textContent=p.topic+'   /   '+p.name
   $('number').textContent='0'+(id+1)
   $('proposal').textContent=p.headline
   $('explain').textContent=p.copy
  }else mapView($('map'),g,id)
 }
 function open(id,seeMap){
  if(el.open||!g.free)return
  wasPlaying=document.body.dataset.state==='race'
  if(!wasPlaying)return
  halt()
  select(id??nextSlide(g)?.id??0,seeMap)
  el.showModal()
  $('closeMap').focus()
 }
 $('finder').onclick=$('waypoint').onclick=()=>open()
 $('closeMap').onclick=()=>el.close()
 $('picked').onclick=()=>open(notice)
 $('plan').onclick=()=>select(selected,page!==-1)
 $('pin').onclick=()=>{
  g.destination=selected
  if(g.flight)takeoff(STOPS[selected])
  el.close()
 }
 $('map').onclick=e=>{
  const b=$('map').getBoundingClientRect(),x=(e.clientX-b.x)/b.width*880,y=(e.clientY-b.y)/b.height*634
  const i=markerAt(x,y)
  if(i>=0)select(i)
 }
 $('present').onclick=async()=>{
  await Promise.all(photos.map(async(o,i)=>{
   if(!o.src)o.src=capture(i)
   try{await o.decode()}catch{
    o.src=capture(i);save('stop'+i,o.src)
    await o.decode()
   }
  }))
  photoDownload(board(photos),'Exit-Strategy-The-Lost-Pitch')
 }
 el.addEventListener('close',()=>{if(wasPlaying&&!document.hidden)halt();wasPlaying=false})
 function earn(id){
  const pic=capture(id)
  photos[id].src=pic
  save('stop'+id,pic)
  inventory=g.slides
  save('slides',inventory)
  notice=id;when=g.time
  $('picked').textContent='Slide '+(id+1)+'   /   '+STOPS[id].headline+'  ↗'
  $('picked').style.setProperty('--swatch',STOPS[id].hue)
  g.destination=nextSlide(g)?.id??-1
  if(g.slides===complete)open(id)
 }
 function airborne(target){
  if(!$('picked').hidden)$('picked').hidden=true
  const f=g.flight,count=rounds(g),touching=f.stage==='land'
  const mobile=touch.matches
  show($('fly').querySelector('span'),touching?'Go up':'Land')
  show($('found'),count+'/9  ·  '+TICKER[count])
  const tip=touching?'Returning to the street':g.time-g.lastLift<4.2?'Fly through 9 rings. Reach $1 billion.':
   g.time-g.lastLift<10?mobile?'Stick up to climb  ·  Down to dive':'W to climb  ·  S to dive  ·  F to land':
   f.redirect?'Banking back to the bay':g.time-g.lastLift<15?mobile?'Tap the map to fly to a slide':'G for map  ·  Fly to a slide':''
  show($('tip'),tip)
  show($('where'),touching?'Wheels down':target?.p.name??'Paper unicorn')
  if(swatch!=='#ffc13b')$('waypoint').style.setProperty('--way',swatch='#ffc13b')
  const vertical=target?.delta>5?'Climb':target?.delta< -5?'Dive':'Level'
  const range=touching?'Tap to change route':target?Math.ceil(target.d)+' m  ·  '+vertical:'$1B  ·  Horn earned'
  show($('range'),range)
  $('bearing').style.transform='rotate('+(!touching&&target?target.bearing:0)+'rad)'
 }
 function chase(){
  const c=g.buyout,box=$('hunted')
  box.hidden=!c
  if(!c){
   const p=bait(g)
   if(p&&(!g.slides&&g.time>5.3||g.slides||g.lead.s>34)&&$('picked').hidden){
    show($('tip'),'Grab the gold deal. Outrun a venture shark.')
   }
   return
  }
  const won=c.result==='escaped',lost=c.result==='eaten'
  if(won&&!shades){shades=true;save('shades',1)}
  const recent=c.age-c.last<1.19
  const label=won?'Shark beaten!':lost?'Bought out!':c.lock?'Dodge now!':recent?c.tag?'Chomp!':'Missed you!':c.age<2.1?'Shark money':'Tracking…'
  const hint=won?'$1M and gold shades. Keep the change.':lost?'Three bites. Find another gold deal to try again.':c.age<2.35?
   'Survive five sweeps. Three bites lose the cash.':c.lock?'Brake, boost or turn!':'Change speed or swerve when the light turns red.'
  show($('threat'),label)
  show($('sweep'),c.result?c.safe+' safe':Math.min(SWEEPS,c.sweeps+1)+' / '+SWEEPS)
  for(const [i,t] of Array.from($('risk').children).entries())t.classList.toggle('bitten',i<c.hits)
  box.classList.toggle('lock',c.lock)
  box.classList.toggle('won',won);box.classList.toggle('lost',lost||recent&&c.tag&&!won)
  $('blast').style.transform='scaleX('+remaining(c)+')'
  if($('picked').hidden)show($('tip'),hint)
 }
 function update(){
  const target=g.flight?waypoint(g):nextSlide(g),a=g.lead
  document.body.classList.toggle('flying',!!g.flight)
  if(stamp===-1||Math.abs(g.time-stamp)>.033){
   mini(g,target);stamp=g.time
  }
  if(g.flight)return airborne(target)
  show($('fly').querySelector('span'),'Fly')
  show($('found'),'Slides  '+found(g)+' / 6')
  const mobile=touch.matches
  const tip=!g.slides&&g.time<5.3?'Your pitch blew out the window. Find 6 slides.':g.time<10?
   mobile?'Stick to drive  ·  Drag right side to look':'WASD to drive  ·  Drag to look  ·  G for map':''
  show($('tip'),notice>=0&&g.time-when<6?'':tip)
  const hidden=notice<0||g.time-when>6
  if($('picked').hidden!==hidden)$('picked').hidden=hidden
  show($('where'),target?.p.name??'Gold crown!')
  const color=target?.p.hue??'#ffbd30'
  if(swatch!==color)$('waypoint').style.setProperty('--way',swatch=color)
  if(!target){show($('range'),'Open your deck');$('bearing').style.transform='rotate(0rad)';return}
  const {path}=target
  show($('range'),Math.round(path.distance)+' m   ·   Slide '+(target.id+1))
  const bearing=Math.atan2(path.x-a.x,path.s-a.s)+a.yaw
  $('bearing').style.transform='rotate('+bearing+'rad)'
 }
 return {reset,open,earn,dismiss(){wasPlaying=false;el.close()},update(){update();chase()},horn,board:()=>board(photos)}
}
