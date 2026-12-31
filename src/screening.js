import {projection,moment} from './cuts.js'
import {curtainTime} from './fireworks.js'
import {handoff} from './handoff.js'
import {auditorium} from './palace.js'
import {writeClip,videoFormat} from './clip.js'
import {filmCamera,printFrame} from './director.js'
import {$,show} from './ui.js'

export function theater({env,riders,sky,drawFx,stadium,audio,ui,studio,exit,race,fit,share,preview,resume,frameIt}){
 const screen=$('titles')
 const {renderer,camera}=env
 // Resolve export support before the first film so its controls stay
 // under the user's fingers on the first frame.
 const save=$('saveCut')
 videoFormat().then(f=>{save.hidden=!f}).catch(()=>{})
 const world=renderer.domElement
 let palace=null,inRoom=false,displayed=-1,challenger=null
 let player=null,time=0,nextCue=0,stopped=false,paused=false,recording=null,last=-1,previousIndex=-1
 let original=null,restoreMotion=false
 const editor=handoff({preview,share,frameIt,resume(g,ghost,watch){close();resume(g,ghost,watch)},returnToFilm(){
  draw(true)
  if(restoreMotion&&paused&&!stopped)pause()
 }})
 function jump(at=null){
  if(!original||recording||editor.active)return
  restoreMotion=!(paused||stopped)
  if(restoreMotion)pause()
  editor.open(original,moment(player.plan,time).source,at)
 }
 function controls(){
  $('repeatCut').hidden=!stopped
  $('pauseCut').hidden=stopped
  show($('pauseCut'),paused?'Play':'Pause')
 }
 function rewind(){
  time=nextCue=0
  last=previousIndex=-1
  stopped=paused=false
  show($('filmMessage'),'')
  if(!studio)audio.play()
  controls()
 }
 function play(g,m,shared,house=false){
  inRoom=house
  original=m?null:g
  $('jumpCut').hidden=!!m
  if(house)palace??=auditorium(renderer,screen)
  displayed=-1
  player=projection(g,m)
  challenger=shared
  $('challengeNow').hidden=!shared
  $('filmMessage').textContent=''
  rewind()
  draw()
 }
 function pause(){
  if(!player||recording||stopped)return
  paused=!paused
  show($('filmMessage'),'')
  if(!studio)audio.pause(paused)
  controls()
 }
 let playOnReturn=false
 function hold(active){
  if(active){
   playOnReturn=player&&!paused&&!stopped&&!recording
   if(playOnReturn)pause()
  }else if(playOnReturn&&paused)pause()
 }
 function close(returnToGame=true){
  if(!player)return
  if(recording){recording.abort();return}
  if(!studio)audio.stop()
  screen.removeAttribute('style')
  if(editor.active)editor.clear()
  original=challenger=null
  player=null
  playOnReturn=false
  if(returnToGame)exit()
 }
 function advance(dt){
  if(paused||stopped||recording||!player)return
  time=Math.min(player.plan.length,time+dt)
  while(nextCue<player.cues.length&&player.cues[nextCue].at<=time){
   const {event}=player.cues[nextCue++]
   if(!studio)audio.event(event)
  }
  if(time===player.plan.length){
   stopped=true
   if(!studio)audio.stop()
   controls()
  }
 }
 function paint(t){
  const pic=player.frame(t)
  const {race:g,duel:m,ending,source,seat}=pic
  const dt=previousIndex===pic.index?Math.max(0,source-last):0
  previousIndex=pic.index
  last=source
  env.salute(curtainTime(g,ending,m),ui.reduce)
  sky(g,source,dt)
  riders.animate(g,source,dt,0,ending,{},m)
  if(m)stadium.film(m,source,ending,ui.reduce)
  const slot=inRoom&&!recording?palace.begin(pic,ui.reduce):null
  const aspect=camera.aspect
  try{
   if(slot)camera.aspect=slot.width/slot.height
   filmCamera(camera,pic,ui.reduce)
   drawFx(g,source,ending+(m&&g.outcome?m.clock-g.time:0),ui.reduce)
   if(!recording)audio.throttle(seat)
   env.paint(seat,source,seat.lead.s,238,0,true)
  }finally{
   if(slot){
    palace.finish()
    camera.aspect=aspect
    camera.updateProjectionMatrix()
   }
  }
  const rw=slot?Math.round(slot.width*renderer.getPixelRatio()):world.width
  const rh=slot?Math.round(slot.height*renderer.getPixelRatio()):world.height
  if(screen.width!==rw||screen.height!==rh){
   screen.width=rw;screen.height=rh
  }
  printFrame(screen,pic,ui.reduce,!!slot)
  return pic
 }
 function draw(force=false){
  if(editor.active){if(force)editor.redraw();return}
  if(player&&!recording&&(force||time!==displayed)){
   displayed=time
   return paint(time)
  }
 }
 function key(code){
  if(editor.active)return editor.key(code)
  if(code==='KeyJ')return jump()
  if(code==='Escape')close()
  else if(code==='hide'&&!paused)pause()
  else if(!recording){
   if(code==='KeyP'||code==='Space'||code==='Enter')stopped?rewind():pause()
   if(code==='KeyR')rewind()
  }
 }
 async function exportMovie(){
  if(!player||recording||editor.active)return
  if(!paused&&!stopped)pause()
  recording=new AbortController()
  const progress=f=>show($('filmMessage'),'Cutting your trailer  ·  '+Math.round(100*f)+'%')
  const film=$('screening')
  film.classList.add('making')
  $('abortCut').hidden=false
  progress(0)
  try{
   const ext=await writeClip({env,paint,titles:screen,player,audio,progress,signal:recording.signal})
   show($('filmMessage'),ext+' ready. Check your downloads.')
  }catch(err){
   show($('filmMessage'),recording.signal.aborted?'':'Video export failed. You can still watch the trailer here.')
   if(__DEVELOPMENT__&&!recording.signal.aborted)console.error(err.stack||err)
  }finally{
   film.classList.remove('making')
   $('abortCut').hidden=true
   recording=null
   last=previousIndex=-1
   fit()
  }
 }
 $('abortCut').onclick=()=>recording?.abort()
 $('saveCut').onclick=exportMovie
 $('jumpCut').onclick=()=>jump()
 $('repeatCut').onclick=rewind
 $('pauseCut').onclick=pause
 $('closeCut').onclick=close
 $('challengeNow').onclick=()=>{
  if(recording||!challenger)return
  const guest=challenger
  close()
  race(guest)
 }
 return {play,close,hold,advance,draw,key,jump,get time(){return time},get player(){return player},get recording(){return !!recording}}
}
