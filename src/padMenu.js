import {$,show} from './ui.js'
import {nextRide} from './results.js'

const start={menu:'streetGo',choice:'bot',end:'retry',winner:'rematch',pause:'resume',invitation:'fireJets',
 viewfinder:'printIt',shareRide:'backToResults',highScores:'closeScores',raceDialog:'choosePrint',atlas:'closeMap',manifest:'tabChart'}
const back={shareRide:'backToResults',highScores:'closeScores',viewfinder:'putAway',manifest:'closePassport',atlas:'closeMap'}
const available=el=>el&&!el.disabled&&!el.hidden&&el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden'
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
function center(el){
 const r=el.getBoundingClientRect()
 return {x:r.x+r.width*.5,y:r.y+r.height*.5}
}
function move(button,here,section){
 const step=button==='Up'||button==='Left'?-1:1
 if(here.type==='range'&&(button==='Left'||button==='Right')){
  const n=here.id==='timeline'?60:here.id==='focal'?9:4
  here.valueAsNumber+=n*step
  here.dispatchEvent(new Event('input',{bubbles:true}))
  return here
 }
 const list=[...section.querySelectorAll('button,summary,input[type=range],a[href]')].filter(available)
 const origin=center(here),axis=button==='Up'||button==='Down'?'y':'x'
 let choice,score=Infinity
 for(const el of list){
  if(el===here)continue
  const to=center(el)
  const advance=step*(to[axis]-origin[axis])
  if(advance<6)continue
  const other=axis==='x'?'y':'x'
  const slip=Math.abs(to[other]-origin[other])
  const cost=distance(origin,to)+slip*1.73+slip**2/(2*advance)
  if(cost<score){score=cost;choice=el}
 }
 return choice||list[(list.indexOf(here)+list.length+step)%list.length]||here
}
export function padMenu(action){
 const body=document.body
 let lastButton=null,current=''
 const stop=()=>{lastButton=null;body.removeAttribute('data-pad')}
 addEventListener('keydown',stop,true)
 addEventListener('pointerdown',stop,true)
 addEventListener('focusin',e=>{
  if(e.target===lastButton||e.target.closest?.('dialog[open]')?.id!=='manifest')return
  if(!e.target.matches?.('button,summary,input[type=range]'))return
  lastButton=e.target
  current='manifest'
 },true)
 function command(button,game){
  const state=body.dataset.state
  const dialog=document.activeElement?.closest?.('dialog[open]')||document.querySelector('dialog[open]:not(#manifest)')||document.querySelector('dialog[open]')
  if(state==='boot'||!document.hasFocus())return
  const ui=dialog?.id??(state==='film'&&!$('editing').hidden?'editing':state)
  if(button==='pause'&&ui==='manifest')return $(state==='pause'?'closePassport':'go').click()
  if(button==='pause'&&!dialog){
   if(state==='invitation')return $('fireJets').click()
   return action(state==='film'?'KeyP':state==='menu'?'KeyB':state==='choice'?'Enter':'Escape')
  }
  if(ui==='race'){
   if(game?.bay?.meeting){
    if(button==='wing')$('takeBack').click()
    if(button==='port')$('leaveClock').click()
    if(button==='dock'&&game.bay.meeting.success)$('startClock').click()
   }else if(button==='camera')action('KeyC')
   else if(button==='wing'&&game?.free)action('KeyF')
   else if(button==='port'&&game?.free)action('KeyV')
   else if(button==='chart'&&game?.free)action('KeyG')
   else if(button==='dock'&&game?.free)action('KeyE')
   return
  }
  if(ui==='invitation'&&button==='fire')return $('fireJets').click()
  if(button==='back'){
   lastButton=null
   if(dialog){
    if(back[ui])return $(back[ui]).click()
    return dialog.close()
   }
   return action('Escape')
  }
  if(ui==='manifest'&&button==='port')return $('sailHome').click()
  if(ui==='editing'&&button==='camera')return $('fromCut').click()
  if(ui==='film'&&button==='wing')return action('KeyJ')
  if(ui==='viewfinder'){
   if(button==='camera')return $('format').click()
   if(button==='wing')return $('printNight').click()
   if(button==='fire'&&!$('takeShot').hidden)return $('takeShot').click()
  }
  const first=ui==='end'&&game?nextRide(game)||'retry':ui==='manifest'&&available($('go'))?'go':ui==='film'?($('pauseCut').hidden?'repeatCut':'pauseCut'):ui==='editing'?'now':start[ui]
  const space=dialog??document
  if(!first)return
  let here=lastButton
  if(current!==ui||!available(here)||!space.contains(here))here=$(first)
  if(!available(here))here=[...space.querySelectorAll('button')].find(available)
  if(!here)return
  if(button==='accept'){
   lastButton=null
   return here.click()
  }
  if(!['Up','Down','Left','Right'].includes(button))return
  here=move(button,here,space)
  current=ui
  lastButton=here
  here.focus({preventScroll:true})
  here.scrollIntoView({block:'nearest',inline:'nearest'})
 }
 function update({count,edges},game){
  if(!count){
   if(body.hasAttribute('data-pad'))stop()
   return
  }
  if(!edges.length)return
  if(!body.hasAttribute('data-pad'))body.setAttribute('data-pad','')
  if(body.dataset.state==='pause'||body.dataset.state==='race'){
   const tip=game?.bay?.meeting?'Stick to launch and steer  ·  Y rewind  ·  View returns to the bay':
    game?.track?'Stick to steer  ·  A boost  ·  Hold B while turning, then release to swing  ·  X camera':
    game?.ipo?'Steer with the stick  ·  A / RT boost  ·  B / LT drift, carve or roll  ·  X camera':
    game?.free?'Left stick to drive  ·  Right stick to look  ·  Y wings  ·  LB map  ·  RB enter':
    'Steer with the stick  ·  A / RT boost  ·  B / LT drift  ·  X camera'
   show($('padHow'),tip)
  }
  command(edges[0].button,game)
 }
 return update
}
