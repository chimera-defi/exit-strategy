import {archipelago,jetty} from './moonGates.js'
import {hydrofoil} from './hydrofoil.js'
import {ticketRack,posters} from './windows.js'
import {directory as entriesFor} from './directory.js'
import {shorelines} from './shorelines.js'
import {artwork} from './menuArt.js'
import {meetings} from './meetings.js'
import {errand} from './companion.js'
import {begin} from './allHands.js'
import {sponsorTip,whaleFocus} from './sponsor.js'
import {chart,radar} from './seachart.js'
import {rewards,onBoard} from './tickets.js'
import {onPier,express,onward,board,nearest,select,distance,bearing,gateway,mooring,disembark} from './tide.js'
import {$,show} from './ui.js'
import {crossings,outings,screenings,logbook} from './outings.js'

const make=(tag,label)=>Object.assign(document.createElement(tag),{textContent:label})
export function harbor({v,passport,env,game,mode,launch,play,pause,ledger,start,shortcut,holdFilm,resetView,crew,read,save}){
 const {catalogue,docks,door,connected}=crossings(v)
 const city=catalogue[0]
 const lake=connected&&catalogue.some(d=>d.id==='jin')
 show($('rideBlue'),lake?'Jin Lake »':'Whale ride »')
 $('rideBlue').onclick=()=>water('blue')
 const {visits,visit,activities}=logbook(v,passport.incoming.activities)
 const pier=jetty(env.scene,connected)
 const clock=meetings({scene:env.scene,camera:env.camera,crew,game,mode,read,save,
  start:()=>play('hands'),leave(){
   const all=game().bay.meeting?.success
   launch('new')
   if(all)game().bay.reunion=game().time
  }})
 const byId=id=>catalogue.find(d=>d.id===id)
 const menu=$('manifest'),directory=$('register'),transit=$('transit')
 const all=new Map()
 const theater=screenings(v)
 const extras=connected?[]:shorelines
 const entries=entriesFor([...catalogue,...extras],theater.available)
 const {image,fallback}=artwork(posters(v),shorelines)
 const rack=ticketRack({catalogue,image,visits,door,pick,entries,start:choose,fallback,switchView})
 // A chart at the title or over a race needs bearings, not a new game.
 const preview={lead:{}}
 board(preview,docks)
 const position=()=>game().bay&&!game().ipo?game():preview
 const canvas=$('seaChart')
 for(const section of new Set(entries.map(d=>d.section))){
  const jump=make('button',section)
  jump.onclick=()=>{
   const head=[...$('tickets').querySelectorAll('h3')].find(h=>h.textContent===section)
   if(!head)return
   head.nextElementSibling?.focus({preventScroll:true})
   head.scrollIntoView({block:'start'})
  }
  $('sections').append(jump)
 }
 let station=passport.incoming.seat,display=null,draw=null,map=null
 let fading=null,wasPlaying=false,choice,stamp='',msg='',last=null
 let saved=null,in3d=false
 document.body.classList.add('connected')
 $('sailFromMap').hidden=false
 if(!connected){
  $('worlds').querySelector('span').textContent='The bay'
  $('sailFromMap').textContent='Sail the bay'
 }
 show($('destinationCount'),connected?(v.destinations.length+1)+' stops  ·  '+outings.length+' city games':'One city  ·  '+catalogue.length+' tickets')
 directory.setAttribute('aria-label','Choose from '+catalogue.length+' destinations')
 const origin=()=>v.arrival?.door==='palace'?'jin':v.arrival?.door
 function snapshot(){
  const g=game()
  const {recent,best}=ledger()
  // The seat belongs to Free Ride. A race can update the premiere without moving the parked chair.
  if(g.free&&!g.bay)station=mooring(g)
  return {...passport.snapshot(g,station,recent,best),activities:activities()}
 }
 function checkpoint(){
  const g=game()
  if(g.bay||g.free)passport.collect(g)
  const value=snapshot()
  v.checkpoint(value)
  saved=value
 }
 function prepare(from){
  const g=game()
  passport.collect(g)
  draw??=archipelago(env.scene,docks,image)
  display??=hydrofoil(env.scene,env.camera,passport.stamps,env.night)
  if(from==='blue')onward(g,docks,lake)
  else if(from?.lead)express(g,docks,from)
  else board(g,docks,from)
  if(from==='clock')begin(g)
  $('keys').textContent='WASD to sail  •  Space to boost  •  G for the passport  •  E to set a course'
  $('fingers').textContent='Steer with the stick, or tap a destination on your passport to sail there.'
  if(g.bay.meeting){
   $('keys').textContent='Draw a route or press 1–6. Steer with the arrow keys. Z rewinds.'
   $('fingers').textContent='Draw a route from the boat to a number. Avoid the red fins.'
  }
  $('tip').textContent=''
  $('finder').setAttribute('aria-label','Open your passport')
  $('finder').title='Open passport (G)'
  $('waypoint').setAttribute('aria-label','Select a crossing')
  $('fly').title='Return to the city (F)'
  $('fly').querySelector('span').textContent='City'
  $('brake').textContent='Brake'
  last=choice=null
  checkpoint()
 }
 function first(){
  water(gateway(origin()??v.arrival?.from))
 }
 function water(from){
  const g=game()
  if(g.bay&&!g.ipo)return open()
  if(g.free)station=mooring(g)
  launch(from||'new')
 }
 function jump(g){
  if(!onPier(g))return false
  station={...mooring(g),yaw:Math.PI,s:1054}
  launch({lead:{...g.lead},tick:g.tick})
  return true
 }
 function back(){
  launch(null)
 }
 function street(g){
  disembark(g,station)
  $('finder').setAttribute('aria-label','City map and pitch deck')
  $('finder').title='City map and pitch deck (G)'
  $('waypoint').setAttribute('aria-label','Choose a destination')
  $('fly').title='Deploy or fold the glider (F)'
  checkpoint()
 }
 function updateStamps(){
  $('stampGrid').replaceChildren()
  for(const [id,title,hint] of rewards){
   const el=make('li',title),found=passport.stamps.has('city/'+id)
   el.classList.toggle('earned',found)
   el.title=hint
   el.append(make('small',found?'Earned':hint))
   $('stampGrid').append(el)
  }
  const prizes=onBoard.filter(([key])=>passport.stamps.has(key)).map(([,name])=>name)
  const lights=[...passport.stamps].filter(s=>s.startsWith('fair/')).length
  if(lights)prizes.push(lights+(lights===1?' fair light':' fair lights'))
  show($('keepsakes'),prizes.length?'On your boat  ·  '+prizes.join('  /  '):connected?'Collect gifts across the water to dress up your boat.':'Sail under the whale to win golden tail fins.')
  show($('stampTotal'),passport.count+' of '+rewards.length+' city stamps')
  const quest=errand(passport.stamps,v.local)
  const bird=$('birdPass')
  bird.hidden=quest.place!=='whale'&&!byId(quest.place)
  bird.classList.toggle('gold',!!quest.gold)
  show($('birdTitle'),(quest.gold?'Golden Kite':quest.alive?'Kite':'Paper wings')+'  ·  '+quest.done+' / 3')
  show($('birdGoal'),quest.text)
  show($('birdGo'),quest.label+'\u00a0›')
  $('birdGo').onclick=()=>{
   if(quest.place==='whale'){choose('menu/whale');return}
   set(quest.place,true,false,quest.gold)
  }
 }
 function edition(enabled){
  in3d=enabled&&!$('editions').hidden
  theater.remember(choice.id,in3d)
  $('classic').setAttribute('aria-pressed',String(!in3d))
  $('in3d').setAttribute('aria-pressed',String(in3d))
  show($('instant'),choice.id==='sf'?'City now':in3d?'Play 3D now':visits.includes(choice.id)?'Return now':'Play now')
  $('sailTo').textContent=in3d?'Sail to 3D  »':'Set course  »'
 }
 function pick(id){
  const g=position()
  choice=byId(id)||city
  const stop=door(choice.id)
  menu.style.setProperty('--swatch',stop?.color??'#71ffbc')
  directory.value=choice.id
  rack.feature(choice)
  $('sailTo').hidden=!stop
  $('editions').hidden=!theater.available(choice.id)
  const pierName=stop?.stops>1?stop.label+'   /   '+stop.stops+' stops':stop?.town??choice.group
  show($('boardAt'),pierName+'  ›')
  show($('shoreName'),choice.title)
  show($('description'),choice.hint)
  edition(theater.selected(choice.id))
  map.paint(g,stop??nearest(g))
 }
 function open(view='map'){
  if(fading)return
  if(mode()==='menu')wasPlaying=false
  if(!menu.open){
   wasPlaying=mode()!=='menu'
   if(game().free)checkpoint()
   if(mode()==='race')pause(true)
   if(mode()==='film')holdFilm(true)
   $('menuTools').append($('leaders'),$('hours'),$('volume'))
  }
  const g=position()
  if(!map){
   map=chart(canvas,docks,visits)
   new ResizeObserver(()=>{
    if(!canvas.clientWidth)return
    const here=position()
    map.paint(here,door(choice.id)??nearest(here))
   }).observe(canvas)
   for(const place of catalogue){
    let el=all.get(place.group)
    if(!el){
     el=document.createElement('optgroup')
     el.label=place.group||'Games';all.set(place.group,el);directory.append(el)
    }
    const option=make('option',place.title)
    option.value=place.id;el.append(option)
   }
  }
  const place=g.bay.route?.id??choice?.id??nearest(g).chartId
  updateStamps()
  pick(place)
  if(view==='home')home()
  else rack.map()
  if(!menu.open)menu.showModal()
  $(view==='home'?'go':'register').focus({preventScroll:true})
  menu.scrollTop=0
 }
 function home(){
  rack.home()
  $('goTitle').textContent=wasPlaying?'Resume':$('go').dataset.play||'Play'
  $('departureLabel').textContent=wasPlaying?'Paused':'San Francisco Bay'
  $('restartRun').hidden=mode()!=='pause'
  $('closePassport').hidden=!wasPlaying&&mode()!=='menu'
  menu.toggleAttribute('data-resume',wasPlaying)
  menu.scrollTop=0
  $('go').focus({preventScroll:true})
 }
 function switchView(view){
  show($('crossingProblem'),'')
  const main=view==='home'
  if(main)$('bayMap').prepend(canvas)
  else $('ferryBook').prepend(canvas)
  $('closePassport').hidden=main&&!wasPlaying&&mode()!=='menu'
  $('closePassport').textContent=wasPlaying?'Resume':'Back'
 }
 function dismiss(){
  if(!menu.open)return
  menu.close()
  $('utility').prepend($('leaders'),$('hours'))
  $('hold').before($('volume'))
  wasPlaying=false
 }
 function close(){
  if(!wasPlaying&&mode()!=='menu')return home()
  dismiss()
  if(mode()==='pause'&&!document.hidden)pause()
  if(mode()==='film')holdFilm(false)
 }
 function choose(id){
  if(id==='menu/tickets')return rack.list(0,true)
  const link=extras.find(d=>d.id===id)
  if(link)return window.open(link.url,'_blank','noopener')
  if(id==='sf'||id.startsWith('menu/')||id.startsWith('ride/'))return start(id)
  const dimensional=id.startsWith('3d/')
  const target=dimensional?id.slice(3):id
  // Send the current seat and progress directly to the host. A trip
  // from a paused run must not replace the run with a disposable boat.
  checkpoint()
  if(travel(target,door(target)?.id,dimensional)===false){
   show($('crossingProblem'),byId(target).title+' is unavailable. Try another crossing.')
  }
 }
 function travel(id,pier,dimensional){
  return dimensional?v.travel('fair',saved,pier,{show:id.slice(5)}):v.travel(id,saved,pier)
 }
 function set(id,instant=false,dimensional=false,reward=false){
  dismiss()
  if(position()===preview)water('new')
  const g=game()
  if(mode()==='pause')pause()
  resetView()
  msg=''
  if(g.bay.meeting){board(g,docks);update()}
  if(g.bay.whaleRun)g.bay.whaleRun=false
  if(instant)g.bay.arrived={door:door(id)?.id,id,in3d:dimensional,reward}
  else select(g,id,dimensional)
 }
 function arrive(){
  const b=game().bay
  if(!b?.arrived||b.leaving)return
  const {id,door,in3d,reward}=b.arrived
  const event=outings.find(d=>d.id===id)
  if(event)visit(event.key)
  b.leaving=true
  resetView()
  checkpoint()
  show($('landfall'),byId(id)?.title??id)
  transit.style.setProperty('--swatch',docks.find(d=>d.id===door)?.color??'#ffbc30')
  transit.hidden=false
  const cross=()=>{
   fading=null
   if(!game().bay){transit.hidden=true;return}
   if(id==='sf'){transit.hidden=true;back();return}
   if(event){transit.hidden=true;play(event.key,null,reward);return}
   const ok=travel(id,door,in3d)
   if(ok!==false)return
   msg='This crossing is unavailable. Pick another pier.'
   transit.hidden=true
   board(game(),docks,door)
   resetView()
   checkpoint()
  }
  fading=setTimeout(cross,matchMedia('(prefers-reduced-motion: reduce)').matches?20:452)
 }
 function hud(){
  const g=game(),a=g.lead,b=g.bay
  const dest=b.route?.dock??nearest(g)
  const r=distance(a,dest),w=b.whale
  document.body.toggleAttribute('data-breach',!!w&&!b.route&&w.remaining>-4&&w.u>.21&&w.u<.7&&Math.abs(w.lateral)<18)
  const label=b.route?.id??dest.primary
  $('clockIn').hidden=!!(b.route||b.launch||Math.abs(a.v)>3.4||b.whale&&b.whale.u<.76)
  if(last!==label){
   show($('where'),b.route&&label!==dest.id?byId(label)?.title:dest.label)
   $('waypoint').style.setProperty('--way',dest.color)
   last=label
  }
  const sailing=b.route?'Autopilot  ·  Steer to take over':r<23?'Go through the arch to cross':g.time<12?'Sail to an arch or tap the map':''
  const tip=b.launch?(b.deploy?'Pontoons deployed!':'Crossing the bay'):msg||sponsorTip(g)||(whaleFocus(g)?'':sailing)
  show($('range'),Math.round(r)+' m   ·   '+(b.route?'Sailing':'Map'))
  show($('tip'),tip)
  show($('found'),'Passport')
  $('bearing').style.transform='rotate('+(bearing(a,dest)-b.dir)+'rad)'
  radar(g,$('mini'),dest)
 }
 function showPort(g,view,time){
  pier(g,time)
  if(g.free&&mode()==='race')$('worlds').hidden=!!g.bay||!!(g.buyout&&!g.buyout.result)
  if(g.bay){
   display??=hydrofoil(env.scene,env.camera,passport.stamps,env.night)
   display(g,view||{})
   if(g.ipo)return
   draw(g,env.camera,time)
   if(!g.bay.meeting&&mode()==='race')hud()
  }else if(display){
   display(g)
   draw?.(g,env.camera,time)
  }
  clock(g)
 }
 function update(){
  const g=game(),state=mode(),bay=!!g.bay&&!g.ipo
  document.body.classList.toggle('sailing',bay)
  document.body.classList.toggle('onClock',!!g.bay?.meeting)
  if(!bay)$('clockIn').hidden=true
  $('worlds').hidden=!['menu','pause','end','winner'].includes(state)&&!(g.free&&state==='race'&&!g.buyout)
  if(bay&&state==='race')$('worlds').hidden=true
  if(!bay){
   document.body.removeAttribute('data-breach')
   msg=''
   if(stamp==='boat'){
    $('finder').setAttribute('aria-label','City map and pitch deck')
    $('finder').title='City map and pitch deck (G)'
    $('waypoint').setAttribute('aria-label','Choose a destination')
    $('fly').title='Deploy or fold the glider (F)'
   }
  }
  stamp=bay?'boat':'shore'
 }
 $('worlds').onclick=()=>water()
 $('sailFromMap').onclick=()=>{
  water()
 }
 $('seaChart').onclick=e=>{
  const which=map.hit(e.clientX,e.clientY)
  if(which){
   pick(which.chartId)
   rack.map()
   menu.scrollTop=0
  }
 }
 if(v.open){
  $('trip').hidden=false
  $('trip').onclick=()=>v.open(snapshot(),door(choice.id)?.id)
 }
 directory.onchange=()=>pick(directory.value)
 $('classic').onclick=()=>edition(false)
 $('in3d').onclick=()=>edition(true)
 $('instant').onclick=()=>set(choice.id,true,in3d)
 $('sailTo').onclick=()=>set(choice.id,false,in3d)
 $('tabHome').onclick=home
 $('sailHome').onclick=()=>choose('menu/sail')
 $('blueHome').onclick=()=>choose('menu/whale')
 $('closePassport').onclick=close
 menu.oncancel=e=>{e.preventDefault();close()}
 menu.onkeydown=e=>{
  if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.target===directory)return
  if(e.code==='ArrowUp'&&e.target===$('go')){
   e.preventDefault();e.stopPropagation();$('go').click();return
  }
  if(['KeyB','KeyP'].includes(e.code)){
   e.preventDefault();e.stopPropagation();close();return
  }
  if(['KeyM','KeyN','KeyL','KeyV','KeyR','KeyW','KeyG'].includes(e.code)){
   e.preventDefault();e.stopPropagation()
   if(e.code==='KeyW')$('go').click()
   else if(e.code==='KeyG')$('tabChart').click()
   else if(e.code==='KeyV')choose('menu/sail')
   else shortcut(e.code)
   return
  }
  if(e.code!=='KeyE'||!$('rack').hidden)return
  e.preventDefault();e.stopPropagation()
  set(choice.id,false,in3d)
 }
 function go(){
  const g=game()
  if(!g.bay)return water()
  if(g.bay.meeting)return
  if(g.bay.route)g.bay.route=null
  else set(nearest(g).primary)
 }
 const showMap=$('finder').onclick
 $('finder').onclick=$('waypoint').onclick=()=>game().bay?open():showMap()
 return {prepare,street,first,jump,visit,open,go,back,arrive,showPort,update,checkpoint,water,origin,close,dismiss}
}
