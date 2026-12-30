import {pursuit,buildRival} from './takeLead.js'
import {league} from './league.js'
import {intercom} from './radio.js'
import {curtainTime,nightFlight,watchBridge} from './fireworks.js'
import {STEP,clamp,ease,mix,ground} from './course.js'
import {takeover,duelStep} from './takeover.js'
import {arena} from './arena.js'
import {searchlight} from './manhunt.js'
import {travelGuide} from './map.js'
import {cruiseCamera} from './cruise/index.js'
import {STOPS} from './tour.js'
import {fly,UNICORN} from './airmail.js'
import {airmarkers,flightCamera} from './skyway.js'
import {fresh,step,decode,RECORD_COURSE} from './sim.js'
import {AVENUE_TRACK} from './avenue.js'
import {DEMO_TRACK} from './demoday.js'
import {resolution} from './resolution.js'
import {environment} from './scene.js'
import {racers,cameraRig} from './racers.js'
import {effects} from './fx.js'
import {display,$,state,codeDialog} from './ui.js'
import {snapshot} from './podium.js'
import {sound} from './sound.js'
import {cameraForPrint,companyPhoto,photoDownload} from './photo.js'
import {controls} from './input.js'
import {swivel} from './swivel.js'
import {booth,printReader} from './booth.js'
import {challenge,pack,invite,unpack} from './reel.js'
import {opportunity,timeline,lastChance} from './rescue.js'
import {theater} from './screening.js'
import {program,atPalace,lobbyView} from './program.js'
import {cityPass,arriving} from './outings.js'
import {stuntRun,lastRide} from './stunt.js'
import {createVenture} from './venture/index.js'
import {portraitLight} from './afterhours.js'

import {traveller} from './tickets.js'
import {pacer} from './paceCar.js'
import {harbor} from './port.js'
import {secondBell} from './prospectus.js'
import {runAgain,routeOf,secondJump} from './takeTwo.js'
import {record as eightGongs,start as lastBend,lens as lastLens,heldTicks,finishShot,handoff,launchLens} from '../practice/turn.js'
import {openingRun,bellStep} from './bellRun.js'
import {raceLens} from './bellLens.js'
import {quotation} from './listing.js'
import {ticker,quotationHud} from './exchange.js'

function currentHouseGhost(){
 const row=pacer('F'),record=unpack(row.replay)
 if(!record)return null
 const run=fresh(382,false,record?.[RECORD_COURSE]||'old')
 for(const code of record){
  if(run.phase!=='run')break
  step(run,decode(code))
 }
 return buildRival('F',{...row,score:run.score})
}
function read(key){
 try{return localStorage.getItem('exit1-'+key)}catch{return null}
}
function save(key,value){
 try{localStorage.setItem('exit1-'+key,value)}catch{}
}
async function load(){
 const host=window.astraVoyage
 const v=host?.version===1?host:cityPass(read,save)
 const passport=traveller(v)
 const recall=passport.restore(read)
 let built=0
 function stage(message){
  $('loading').textContent=message
  $('departure').style.setProperty('--progress',++built/7)
  // Hand the browser a paint opportunity between large batches of meshes.
  return new Promise(res=>setTimeout(res,0))
 }
 await document.fonts.load('italic 900 48px Barlow')
 await stage('Lighting up the Bay…')
 const canvas=$('world')
 const studio=__DEVELOPMENT__&&location.search.includes('studio')
 let g=fresh(382,false,'new')
 const env=await environment(canvas,g.objects,stage)
 await stage('Rounding up the crew…')
 const riders=racers(env.scene,env.night,passport.stamps,v.local),follow=cameraRig(env.camera)
 const raceGhost=pursuit(env.scene,riders.hero)
 const sky=airmarkers(env.scene,riders.hero),pilot=flightCamera(env.camera)
 const craft=createVenture()
 portraitLight(craft.root,env.night)
 const drawHunt=searchlight(env.scene,env.camera,craft)
 const drawFx=effects(env.scene,riders.kit,env.camera)
 let stockMarket,houseGhost
 const ui=display(),audio=sound()
 const radio=intercom(audio,recall,save)
 let speech,firstBird=false,chairAngle
 let clock=0,mode='menu',pending=0,ending=0,kick=0,seen=0,intro=1
 let last=0,cam='chase',tape=null,rival=null,best=Number(recall('best'))||0
 let pixel=1
 const budget=resolution()
 const input=controls(onKey)
 const table=league(course=>{
  setRival(null)
  if(course==='F')launch()
  else if(course==='P')roadshow()
  else side(course==='B'?AVENUE_TRACK:DEMO_TRACK)
 },()=>input.clear())
 const stadium=arena(env,riders)
 let match=null,seenB=0,countdown=0
 let afterFilm='end',recent=recall('premiere'),feature=null,stunt=null
 let approach=0,branch=null,waiting=null
 const {share,openReader}=codeDialog(setRival)
 const press=booth({env,riders,restore:fit})
 const movie=theater({env,riders,sky,drawFx,stadium,audio,ui,studio,fit,share,preview,resume,frameIt:press.open,exit:leaveFilm,race:r=>{setRival(r);launch()}})
 function preview(state){
  env.salute(-1,ui.reduce)
  sky(state,state.time,0)
  riders.animate(state,state.time,0,0,0)
  if(state.ipo){
   drawHunt(state,state.time)
   port.showPort(state,null,state.time)
   if(state.lead.s<1098)follow(state,state.time,0,0,0,0,0,cam)
   raceLens(env.camera,state,0,cam==='wide',ui.reduce)
   stockMarket??=quotation(env.scene,env.camera,ui.reduce,env.night,riders.kit)
   stockMarket(state,state.time)
  }else follow(state,state.time,0,0,0,0,0,cam)
  drawFx(state,state.time,0,ui.reduce)
  env.paint(state,state.time,state.lead.s,224)
 }
 function resume(state,guest,watch=false){
  if(state.ipo)return roadshow(null,state)
  if(state.track)return side(state.track,null,state)
  if(!watch)port.visit('rescue')
  reset(false,null,watch,structuredClone(state))
  setRival(watch?null:guest)
  // A spectator can take the same wheel after the replay ends.
  branch={from:state,guest,ready:watch?0:1.28}
  if(!watch){
   if(guest?.run.outcome!=='landed'&&g.fuel>5&&g.line.length>=3&&g.lead.s>981&&g.lead.s<1050)radio.start('rescue')
  }
  clock=g.time;seen=g.events.length
  intro=0;tape=watch?guest.record:null
  change('race')
  if(!studio)audio.play()
  last=performance.now()/1000
  render(0)
 }
 function lastCall(guest){
  const at=lastChance(guest)
  if(!at)return false
  setRival(guest)
  port.visit('rescue')
  waiting={at,guest}
  change('invitation')
  preview(at)
  return true
 }
 function rescue(source){
  if(mode!=='invitation'||!waiting)return
  const {at,guest}=waiting
  waiting=null
  resume(at,guest)
  input.ignite(source)
 }
 function leaveRamp(full){
  waiting=null
  if(full)setRival(null)
  title()
  if(!full)start()
 }
 $('fireJets').onpointerdown=e=>{
  if(e.button!==0)return
  e.preventDefault()
  rescue(e)
 }
 $('fireJets').onclick=()=>rescue()
 $('watchMiss').onclick=()=>{
  const {at,guest}=waiting
  waiting=null
  resume(at,guest,true)
 }
 $('editStart').onclick=()=>leaveRamp(false)
 $('fullGame').onclick=()=>leaveRamp(true)
 function start(){
  if(rival?.join!=null){
   showFilm()
   movie.jump(rival.join)
  }else launch()
 }
 function showFilm(){
  if(mode==='menu'){
   if(!rival)port.visit('stunts')
   else if(rival.join!=null)port.visit('rescue')
  }
  const guest=mode==='menu'?rival||(stunt??=stuntRun()):null
  afterFilm=mode
  input.clear()
  change('film')
  movie.play(guest?guest.run:g,match,guest)
 }
 function premiere(){
  if(mode!=='race'||!atPalace(g))return
  afterFilm=mode
  input.clear()
  change('film')
  drawHunt(feature.run,clock)
  movie.play(feature.run,null,false,true)
  port.visit('palace')
  firstBird=v.local&&!passport.stamps.has('city/palace')
  passport.earn('palace')
 }
 function leaveFilm(){
  change(afterFilm);input.clear()
  if(mode==='race'&&!studio)audio.play()
  if(mode==='race'&&firstBird){radio.start('bird');audio.fold();firstBird=false}
  last=performance.now()/1000
  render(0)
 }
 $('show').onclick=premiere
 $('watchStunt').onclick=$('watchRival').onclick=$('cut').onclick=$('duelCut').onclick=showFilm
 const guide=travelGuide({recall,save,capture:postcard,halt:pause,takeoff})
 guide.reset(g)
 const port=harbor({
  v,passport,env,game:()=>g,mode:()=>mode,ledger:()=>({best,recent}),pause,play:playOuting,crew:riders.kit,read,save,
  launch:from=>{guide.dismiss();launch(true,null,false,from)},resetView:()=>{input.clear();input.center()}
 })
 function setRival(r){
  rival=r
  $('challenger').hidden=!r
  $('watchStunt').hidden=!!r
  const join=r?.join!=null,win=r?.outcome==='landed'
  const lastJump=join&&!win&&r.frames[r.join].s>981&&r.frames[r.join].s<1050&&r.run.line.length===5&&
   r.run.events.filter(e=>e.kind==='hire'&&e.t<=r.join*STEP).length===5
  $('premise').textContent=lastJump?'Five hires. One last jump.':join?win?'They made the ferry.':'This run ended badly.':'Your startup has 60 seconds of runway.'
  $('objective').innerHTML=lastJump?'Hold <b>boost</b> to save the company.':join?win?'Take over and <b>beat their score.</b>':'Take the chair. <b>Change the ending.</b>':'Hire <b>3 cofounders.</b> Catch the ferry.'
  $('goTitle').textContent=join?'Jump in':'Play'
  if(!r&&/^#ES[1256]-/.test(location.hash)){
   try{history.replaceState(null,'',location.pathname+location.search)}catch{}
  }
  $('rival').textContent=r?.join!=null?'Take over at '+(r.join*STEP).toFixed(2)+'s':r?'Ghost  ·  $'+r.score.toLocaleString('en-US')+' in '+r.time.toFixed(2)+'s':''
  $('paste').textContent=r?'Clear ghost':'Race a ghost'
 }
 function change(m){
  document.activeElement?.blur()
  if(m==='film'){radio.clear();speech=null}
  state(mode=m)
  table.transition(m,g)
  $('lesson').hidden=m!=='end'||g.track?.key!=='demoDay'
  document.body.classList.toggle('roadshow',!!g.ipo)
  if(m!=='menu'){document.body.classList.remove('showmore');$('moreModes').setAttribute('aria-expanded','false')}
  port?.update()
 }
 function volume(mute){
  const b=audio.toggle(mute)
  $('volume').querySelector('use').setAttribute('href',b?'#muted':'#sound')
  $('volume').setAttribute('aria-label',b?'Unmute':'Mute')
  save('quiet',b?'1':'0')
 }
 function reset(free=false,contest=null,playback=false,start=null){
  branch=null
  $('keys').textContent='← → or A D to steer  •  Space to boost  •  ↓ or S to drift  •  C for camera  •  R to retry'
  $('fingers').textContent='Drag to steer. Hold the bolt to boost.'
  speech=null;firstBird=false
  radio.start(playback?'replay':start||free||contest?'drive':'run')
  match=contest
  // Series B runs after dark. Leaving it restores the player's own choice.
  if(g.track&&!start?.track)hours(recall('evening')!=='0',true)
  if(start?.track){radio.clear();hours(true,true)}
  g=start??(match?match.seats[0]:fresh(382,free,'new'))
  if(!free)env.setShow(null)
  if(!g.ipo)stockMarket?.(g,0)
  approach=0
  stadium.activate(match,playback)
  pending=ending=kick=seen=seenB=countdown=0
  ui.reset()
  input.clear();input.center()
  guide.reset(g)
 }
 function title(){
  if(g.free)port?.checkpoint()
  reset(false,null,true);audio.stop();tape=null;intro=1;clock=0
  change('menu')
  render(0)
 }
 function launch(free=false,reel=null,visit=false,harborStart=undefined){
  const skip=mode!=='menu'||ui.reduce
  if(!free&&!reel)port.visit('run')
  if(visit)port.visit('palace')
  reset(free,null,!!reel);tape=reel
  if(free){
   if(visit){
    g.arriving=true;approach=1
    const s=609.96
    Object.assign(g.lead,{x:47.85,s,y:ground(s),v:0,vs:0,yaw:-1.172,pitch:0})
    g.destination=3
   }
   if(port&&harborStart!==undefined){
    if(harborStart===null)port.street(g)
    else port.prepare(harborStart)
   }
   feature=program(recent,g)
   env.setShow(feature.info)
   $('show').querySelector('b').textContent=feature.info?'Play your film':'Watch Burn Rate'
  }
  intro=skip||free?0:1;clock=0
  change('race')
  if(!studio)audio.play()
  render(0)
 }
 function roadshow(record=null,ready=null){
  if(!record)port.visit('bell')
  reset(false,null,!!record,ready?structuredClone(ready):openingRun())
  if(ready){
   branch={from:ready,guest:null,ready:record?0:1.28}
   seen=g.events.length
  }
  intro=0;clock=g.time;tape=record
  last=performance.now()/1000
  if(!ready&&!record)radio.start('roadshow')
  $('keys').textContent='Steer with ← and → or A and D. Hold Space to boost. Tap ↓ to drift or roll.'
  $('fingers').textContent='Drag to steer. Hold the bolt to boost. Tap Drift in the air to roll.'
  change('race')
  if(!studio)audio.play(true)
  render(0)
 }
 $('goPublic').onclick=()=>roadshow()
 function side(track,record=null,ready=null){
  const at=ready?runAgain(routeOf(ready),ready.record):track.fresh()
  reset(false,null,!!record,at)
  if(ready){
   branch={from:ready,guest:null,ready:record?0:1.28}
   seen=g.events.length
  }
  setRival(null)
  tape=record;intro=0;clock=g.time
  $('keys').textContent='Steer with ← and → or A and D. Hold Space to boost. Hold ↓ while turning, then release to swing the team.'
  $('fingers').textContent='Drag to steer. Hold the bolt to boost. Hold Drift while turning, then release to swing the team.'
  change('race')
  if(!studio)audio.play()
  last=performance.now()/1000
  render(0)
 }
 $('goSeriesB').onclick=$('seriesB').onclick=()=>side(AVENUE_TRACK)
 $('goDemoDay').onclick=$('demoDay').onclick=()=>side(DEMO_TRACK)
 const moreModes=open=>{document.body.classList.toggle('showmore',open);$('moreModes').setAttribute('aria-expanded',String(open))}
 $('moreModes').onclick=()=>moreModes(!document.body.classList.contains('showmore'))
 function playOuting(key,invitation=null,reward=false){
  if(key==='series-b')return side(AVENUE_TRACK)
  if(key==='demo-day')return side(DEMO_TRACK)
  if(key==='all-eight')return side(DEMO_TRACK,eightGongs())
  const swing=heldTicks(key)
  if(swing!==undefined){
   const {frame,whole}=finishShot(swing)
   return openTake(frame,whole,launchLens)
  }
  if(key==='last-gong'){
   const race=eightGongs()
   return openTake(runAgain('D',race.slice(0,lastBend)),runAgain('D',race),lastLens)
  }
  port.visit(key)
  if(key==='bell')return roadshow()
  if(key==='hands')return launch(true,null,false,'clock')
  if(key==='takeover')return startMatch(false,true)
  if(key==='run')return launch()
  if(key==='palace')return launch(true,null,true)
  if(key==='stunts'||key==='rescue'){
   title()
   const custom=key==='rescue'&&invitation&&challenge(invitation)
   const guest=key==='stunts'?(stunt??=stuntRun()):custom?.join!=null?custom:challenge(lastRide())
   if(key==='rescue'&&lastCall(guest))return
   afterFilm='menu'
   change('film')
   movie.play(guest.run,null,guest)
   if(guest.join!=null)movie.jump(guest.join)
   return
  }
  launch(true)
  if(key==='air'){
   takeoff()
   if(reward){nightFlight(g);audio.fold()}
  }
  if(key==='money')Object.assign(g.lead,{x:5,s:51,y:ground(51),v:14,vs:14})
  render(0)
 }
 function startMatch(local=false,selection=false,replay=null){
  if(!replay)port.visit('takeover')
  reset(false,takeover(local),!!replay)
  tape=replay
  intro=selection?1:0;countdown=2
  clock=0
  $('keys').innerHTML=local?'Pip &nbsp; A D to steer, W boost, S drift<br>Marlowe &nbsp; ← → to steer, ↑ boost, ↓ drift':'← → or A D to steer &nbsp; • &nbsp; Space to boost<br>↓ or S to drift &nbsp; • &nbsp; C for camera &nbsp; • &nbsp; R to retry'
  $('fingers').textContent=local?'Drag to steer within your side of the screen. Tap your bolt to boost.':'Drag to steer. Boost into Marlowe to poach a hire.'
  change(selection?'choice':'race')
  if(!studio&&!selection)audio.play()
  render(0)
 }
 function pause(){
  if(mode==='race'&&(match?match.phase==='run':!g.outcome)){
   input.clear()
   $('pauseGoal').textContent=g.ipo?'Beat the shark to the opening bell. Collect gold for boost, then fly through the moving target.':g.track?g.track.goal:g.bay?.meeting?'Get to all six desks at once. Draw around the red fins. Each hire repeats your previous crossing.':g.bay?'Sail through a lit arch or choose a destination in your passport.':tape?'Watching your last run.':match?'Land with the bigger team. Boost into your rival to poach a hire.':g.buyout&&!g.buyout.result?'Dodge five sweeps. Brake, boost or swerve on red. Three bites cost you $1M.':g.flight?'Fly through nine funding rings to become a paper unicorn.':g.free?'Find six lost pitch slides around town.':'Pick up 3 cofounders and catch the last ferry.'
   audio.pause(true)
   change('pause')
  }else if(mode==='pause'){
   audio.pause(false);change('race')
   last=performance.now()/1000
  }
 }
 function retry(){if(branch)resume(branch.from,branch.guest);else if(g.track)side(g.track);else if(g.ipo)roadshow();else if(g.bay)launch(true,null,false,g.bay.meeting?'clock':'new');else if(match)startMatch(match.local);else launch(g.free)}
 function lens(){
  cam=cam==='chase'?'wide':'chase'
  $('lens').setAttribute('aria-label',cam==='wide'?'Chase camera':'Wide camera')
 }
 function hours(next=!env.night.value,initial=false){
  const button=$('hours')
  env.night.value=+next
  document.body.toggleAttribute('data-night',next)
  button.setAttribute('aria-pressed',String(next))
  button.querySelector('use').setAttribute('href',next?'#sun':'#moon')
  button.title=next?'Daylight (N)':'After Hours (N)'
  button.lastElementChild.textContent=next?'Daylight':'After hours'
  button.blur()
  if(!initial){
   if(!g.track)save('evening',next?'1':'0')
   if(mode==='pause'||studio)render(0)
  }
 }
 $('hours').onclick=()=>hours()
 function takeoff(stop){
  if(g.bay){if(mode==='race')port.back();return}
  if(mode==='race'||stop){
   fly(g,stop)
   if(g.flight)port.visit('air')
   input.center()
   $('fly').blur()
  }
 }
 $('fly').onclick=()=>takeoff()
 function onKey(code){
  if(code==='KeyL'&&(mode==='menu'||mode==='end'))return table.open()
  if(code==='KeyM')volume()
  else if(mode==='invitation'){
   if(code==='Escape')leaveRamp(true)
   if(code==='KeyJ')leaveRamp(false)
   if(['Space','Enter','ArrowUp','KeyW'].includes(code))rescue(code)
  }
  else if(mode==='film')movie.key(code)
  else if(code==='KeyN')hours()
  else if(code==='KeyO')freeze()
  else if(code==='hide'){if(mode==='race')pause()}
  else if(code==='Escape'||code==='KeyP'){if(['end','choice','winner'].includes(mode))title();else pause()}
  else if(code==='KeyC'){input.center();lens()}
  else if(code==='KeyV'&&port&&mode!=='choice'&&!g.track&&(mode!=='race'||g.free))port.water()
  else if((g.ipo||g.track)&&(code==='KeyG'||code==='KeyE'))return
  else if(code==='KeyG')g.bay?port.open():guide.open()
  else if(code==='KeyF'&&g.free)takeoff()
  else if(code==='KeyE')g.bay&&mode==='race'?port.go():premiere()
  else if(code==='KeyR'&&mode!=='menu')retry()
  else if(['Space','Enter','ArrowUp','KeyW'].includes(code)){
   if(mode==='menu')start()
   else if(mode==='choice')startMatch()
   else if(mode==='end'||mode==='winner')retry()
   else if(mode==='pause'&&code==='Enter')pause()
  }
 }
 $('go').onclick=start
 $('free').onclick=()=>launch(true)
 $('contest').onclick=()=>startMatch(false,true)
 $('leaveContest').onclick=$('versusHome').onclick=title
 $('bot').onclick=()=>startMatch(false)
 $('pair').onclick=()=>startMatch(true)
 $('rematch').onclick=retry
 $('duelReplay').onclick=()=>startMatch(match.local,false,match.seats.map(s=>s.record.slice()))
 $('resume').onclick=$('hold').onclick=pause
 $('reset').onclick=$('retry').onclick=retry
 $('quit').onclick=$('home').onclick=title
 $('replay').onclick=()=>g.ipo?roadshow(g.record.slice()):g.track?side(g.track,g.record.slice()):launch(false,g.record.slice())
 $('share').onclick=()=>share(pack(g.record,g.course))
 function postcard(id){
  const pt=STOPS[id],s=pt.s,f=Math.sign(pt.x),y=ground(s)
  const camera=env.camera
  const portrait=document.createElement('canvas')
  portrait.width=984;portrait.height=450
  try{
   env.resize(portrait.width,portrait.height,1)
   riders.animate(g,clock,0,0,0)
   drawFx(g,clock,0,true)
   const far=id===4||id===2||id===5
   camera.fov=far?80:70
   camera.position.set(f*34.7,y+6.78,-s+(far?21:17.2))
   camera.lookAt(f*54,y+(far?10.3:6.11),-s-1.42)
   camera.updateProjectionMatrix()
   env.paint(g,clock,s,142)
   portrait.getContext('2d').drawImage(canvas,0,0)
  }finally{env.resize(innerWidth,innerHeight,pixel)}
  return portrait.toDataURL('image/jpeg',.91)
 }
 function photo(){
  let card
  try{
   env.resize(1436,808,1)
   cameraForPrint(env.camera,g)
   env.paint(g,clock)
   card=companyPhoto(g,canvas)
  }finally{
   env.resize(innerWidth,innerHeight,pixel);render(0)
  }
  return card
 }
 $('photo').onclick=()=>photoDownload(photo(),'Exit-Strategy-'+g.outcome+'-'+g.score)
 function freeze(){
  if(mode==='race')pause()
  if(mode!=='pause'||press.active)return
  press.open(g,null,clock,()=>pause())
 }
 $('fromPause').onclick=freeze
 function openTake(frame,whole,lens,ghost=null){
  preview(frame)
  function watch(){
   if(frame.ipo)return roadshow(whole.record,frame)
   if(frame.track)return side(frame.track,whole.record,frame)
   resume(frame,ghost,true)
  }
  let hint=''
  if(ghost?.join===frame.tick&&lastChance(ghost))hint='Watch the miss or tap Drive, then hold boost.'
  if(frame.tick===handoff&&frame.gongs===8&&routeOf(frame)==='D'){
   hint='Press Drive and hold boost through the giant gong.'
  }
  press.open(frame,whole,frame.time,()=>resume(frame,ghost),lens,whole?watch:null,hint)
 }
 $('playFrame').onclick=()=>{
  if(g.track||g.ipo)return openTake(g.track?secondJump(g):secondBell(g),g)
  const strip=timeline(g),t=opportunity(g,g.time,strip)
  openTake(strip.seek(t),g,null,challenge(invite(g.record,t,g.course)))
 }
 printReader({
  openReader,ready:()=>mode==='menu'&&!press.active,
  enter:({frame,ghost,whole,lens})=>openTake(frame,whole??ghost?.run,lens,ghost)
 })
 $('volume').onclick=()=>volume()
 $('lens').onclick=lens
 if(recall('quiet')==='1')volume(true)
 const fromHash=()=>{
  if(/^#ES[1256]-/.test(location.hash))setRival(challenge(location.hash.slice(1)))
 }
 if(document.body.dataset.invitation)setRival(challenge(document.body.dataset.invitation))
 fromHash();addEventListener('hashchange',fromHash)
 function events(){
  while(seen<g.events.length){
   const e=g.events[seen++]
   if(!tape&&!g.track)passport?.award(g,e)
   if(!tape&&!ui.reduce)input.bump(e.kind)
   if(e.kind==='deal'&&!tape)port.visit('money')
   if(match)stadium.flash(0,e);else ui.flash(e)
   audio.event(e,g)
   if(!g.track)radio.react(e,g)
   if(e.kind==='slide')guide.earn(e.index)
   if(e.kind==='round'&&g.rings===UNICORN)guide.horn()
   if(e.kind==='land'||e.kind==='hit'||e.kind==='smash'||e.kind==='wall')kick=1
   else if(e.kind==='glass'||e.kind==='crunch')kick=.58
  }
 }
 function advanceDuel(dt,control){
  if(countdown>0){
   const used=Math.min(dt,countdown)
   countdown-=used;dt-=used
  }
  pending+=dt
  while(pending>=STEP&&match.phase==='run'){
   const [a,b]=match.seats,tick=match.tick
   const cmd=tape?decode(tape[0][tick]??63):control
   const two=tape?decode(tape[1][tick]??63):control?.two
   duelStep(match,cmd,two)
   pending-=STEP;events()
   while(seenB<b.events.length){
    const e=b.events[seenB++];stadium.flash(1,e)
    if(match.local&&!tape&&!ui.reduce)input.bump(e.kind,1)
    if((match.local||a.outcome||Math.abs(a.lead.s-b.lead.s)<23)&&e.s>9&&e.kind!=='steal'&&e.kind!=='lost')audio.event(e)
   }
  }
  if(match.phase==='end'){
   ending+=pending
   pending=0
   if(mode==='race'&&ending>1.27){
    stadium.outcome(match)
    change('winner')
   }
  }
 }
 function advance(dt,control){
  if(mode==='film')return movie.advance(dt)
  if(mode==='pause'||mode==='invitation')return
  if(mode==='race'||mode==='end'||mode==='winner')speech=radio.motion(dt)
  if(branch?.ready>0){
   const ate=Math.min(branch.ready,dt)
   branch.ready-=ate
   dt-=ate
  }
  clock+=dt
  if(mode==='menu'||mode==='choice')return
  if(match)return advanceDuel(dt,control)
  if(intro>0){
   const eaten=Math.min(dt,intro*.58)
   intro=clamp(intro-eaten/.58)
   dt-=eaten
  }
  pending+=dt
  while(pending>=STEP&&g.phase==='run'&&mode==='race'){
   const i=tape?decode(tape[g.tick]):control
   if(g.ipo)bellStep(g,i)
   else step(g,i)
   pending-=STEP
   if(g.bay?.arrived){port.arrive();pending=0;break}
   if(g.free&&port?.jump(g))break
   kick*=.922
   events()
  }
  if(g.phase==='end'){
   ending+=pending
   pending=0;kick*=Math.exp(-dt*12)
   if(mode==='race'&&ending>1.27){
    $('retry').firstChild.nodeValue=tape&&branch?'Take over ':'Go again '
    // A finish from a shared photo includes someone else's points. Keep
    // the race result and the personal best distinct on every course.
    const book=g.ipo?'offering':g.track?.key||'best'
    const peak=book==='best'?best:Number(recall(book))||0
    const won=g.outcome===(g.ipo?'public':'landed')
    const improved=won&&!tape&&!branch&&!g.free&&g.score>peak
    if(g.ipo)ticker(g,peak,improved)
    else ui.outcome(g,g.free?null:rival,peak,tape?null:branch,improved)
    if(!tape&&!branch&&!g.free)table.result(g,won)
    if(improved){
     save(book,g.score)
     if(book==='best')best=g.score
    }
    if(!g.ipo&&!g.free&&!g.track&&!tape)save('premiere',recent=pack(g.record,g.course))
    if(!tape)port?.checkpoint()
    change('end')
   }
  }
 }
 function render(dt){
  if(mode==='film')return movie.draw()
  if(mode==='invitation')return preview(waiting.at)
  const fireworks=curtainTime(g,ending,match)
  env.salute(fireworks,ui.reduce)
  if(mode!=='pause')audio.celebrate(fireworks)
  const desk=ease(intro)
  sky(g,clock,dt)
  if(mode==='menu')chairAngle=swivel(clock,ui.reduce)
  const pose=desk&&!match?chairAngle:null
  riders.animate(g,clock,dt,desk,ending,{},match,speech,pose)
  if(!g.free){
   drawHunt(g,clock)
   if(!g.track)port?.showPort(g,null,clock)
  }
  houseGhost??=currentHouseGhost()
  const opponent=!match&&!tape&&!g.free&&mode==='race'?
   (!branch&&table.target)||(!g.ipo&&!g.track?rival||houseGhost:null):null
  raceGhost(g,opponent)
  if(match){
   drawFx(g,clock,ending+(g.outcome?match.clock-g.time:0),ui.reduce)
   audio.throttle(g.outcome?match.seats[1]:g)
   if(mode==='race'){
    stadium.update(match,countdown,!!tape)
    $('touch').hidden=!!tape||match.local
    ui.hud(g,null,!!tape)
   }
   stadium.draw(match,clock,dt,desk,ending,cam,ui.reduce,mode==='choice',mode==='winner',pixel<.72?154:224)
   return
  }
  if(g.free){
   const view={...input.look(dt,g.lead.v),wide:cam==='wide'}
   if(!g.bay){
    cruiseCamera(env.camera,g,dt,view)
    watchBridge(view,g,ui.reduce)
    pilot(g,dt,view,ui.reduce)
   }
   port?.showPort(g,view,clock)
   if(approach>0){
    if(g.flight||Math.abs(g.lead.v)>.08||Math.abs(g.steer)>.02||view.azimuth||view.elevation)g.arriving=false
    if(!g.arriving)approach=ui.reduce||g.flight?0:Math.max(0,approach-1.77*dt)
    lobbyView(env.camera,ease(approach))
   }
   drawHunt(g,clock)
  }else{
   if(!g.ipo||g.lead.s<1098){
    const rush=clamp(Math.abs(g.lead.v)/28)*(g.boost*.24+g.drift*.34)
    follow(g,clock,dt,desk,ending,ui.reduce?0:kick+rush,0,cam)
   }
   if(g.ipo)raceLens(env.camera,g,ending,cam==='wide',ui.reduce)
  }
  if(g.ipo)stockMarket??=quotation(env.scene,env.camera,ui.reduce,env.night,riders.kit)
  stockMarket?.(g,clock)
  drawFx(g,clock,ending,ui.reduce,(pose?.boost||0)*desk)
  audio.throttle(g)
  if(mode==='race'){
   ui.hud(g,opponent,!!tape)
   if(g.ipo)quotationHud(g,!!tape)
   if(branch?.ready>0)$('replayMark').textContent='Your turn  ·  '+Math.ceil(branch.ready*2.33)
   if(g.free&&!g.bay){
    guide.update()
    if(g.arriving)$('tip').textContent='Welcome to the Palace. Watch a film or drive away.'
   }
   $('show').hidden=!atPalace(g)
  }
  env.paint(g,clock,g.lead.s,pixel<.72?154:224)
  snapshot(g,ending,canvas)
 }
 function fit(){
  if(press.active)return press.request()
  if(movie.recording)return
  pixel=studio?1:budget.fit(innerWidth,innerHeight,devicePixelRatio)
  env.resize(innerWidth,innerHeight,pixel)
  if(mode==='film')movie.draw(true)
  else if(mode==='invitation')preview(waiting.at)
  else render(0)
 }
 addEventListener('resize',fit)
 canvas.addEventListener('webglcontextlost',event=>{
  event.preventDefault()
  if(mode==='race')pause()
  $('loading').textContent='Graphics interrupted. Restoring…'
  state('boot')
 })
 canvas.addEventListener('webglcontextrestored',()=>{state(mode);fit()})
 function frame(now){
  const t=now/1000,d=last?Math.max(0,t-last):0
  last=t
  const previous=mode
  if(!document.hidden&&!document.querySelector('dialog[open]'))input.poll(now,g)
  if(previous!==mode||last!==t){requestAnimationFrame(frame);return}
  if(!press.active&&mode!=='pause'&&mode!=='invitation'&&!document.hidden){
   if(mode==='race'&&d>0){
    const next=budget.sample(pixel,d)
    if(Math.abs(next-pixel)>.018){pixel=next;env.resize(innerWidth,innerHeight,pixel)}
   }
   const delta=Math.min(.125,d)
   advance(delta,input.sample())
   render(delta)
  }
  requestAnimationFrame(frame)
 }
 hours(recall('evening')!=='0',true)
 await stage('Warming up the jets…')
 fit()
 await stage('Cleared for takeoff!')
 change('menu')
 const scores=/^#scores(?:\/([FDBP])(?:\/\d+)?)?$/.exec(location.hash)
 if(scores)table.open(scores[1]||'F')
 const returning=document.body.dataset.arrival==='port'||location.hash==='#bay'
 const activity=location.hash==='#going-public'||document.body.dataset.feature==='bell'?'bell':arriving(v.arrival,location.hash)
 if(!returning&&!activity&&document.body.dataset.arrival!=='palace'&&rival?.join!=null)lastCall(rival)
 if(returning||activity||document.body.dataset.arrival==='palace'){
  if(activity)playOuting(activity,v.arrival?.invitation)
  else if(returning)port.first()
  else launch(true,null,true)
  const first=new AbortController()
  function resume(){
   first.abort()
   if(mode==='race'&&!studio)audio.pause(false)
  }
  for(const key of ['pointerdown','keydown'])addEventListener(key,resume,{capture:true,signal:first.signal})
 }
 if(__DEVELOPMENT__){
  window.runway={
   get game(){return g},get match(){return match},get scene(){return env},get rival(){return rival},get tape(){return tape},
   get audio(){return audio},get movie(){return movie},get mode(){return mode},get clock(){return clock},
   launch,startMatch,photo,postcard,guide,port,step(i){advance(STEP,i||input.sample())},input,fit,
   draw(n=0){render(n);return {...env.renderer.info.render}},
   frame(dt,i=null){advance(dt,i||input.sample());render(dt)},
   code(){return pack(g.record,g.course)},reset:title
  }
 }
 if(!studio)requestAnimationFrame(frame)
}
load().catch(err=>{
 console.error(err.stack||err)
 $('loading').textContent='Couldn’t load the street. Open in a modern browser with WebGL 2 and hardware acceleration enabled.'
})
