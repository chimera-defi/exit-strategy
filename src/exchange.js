import {clamp} from './course.js'
import {closingTime,BELL_RADIUS} from './bellRun.js'
import {OPENING,SPLASH,BLUE,LIFT,UNDER,ABOVE,STRIKE,bellX,bellY} from './bellLine.js'
import {$,show} from './ui.js'

const metres=v=>Math.abs(Math.round(v))+' m'
const touch=()=>typeof matchMedia==='function'&&matchMedia('(pointer:coarse),(max-width:680px)').matches
export const cue=(m,t)=>{
 if(m.result)return ''
 if(t<3.36)return 'Hold boost · Beat the shark'
 if(m.stage==='street'){
  if(m.d>984)return 'Pier ahead · Hold boost'
  if(m.stamps>0&&t-m.earned<1.14)return 'A million bucks. And fuel!'
  return 'Steer for $ to refuel'
 }
 if(m.stage==='pier')return 'Chairs float · Hold boost'
 if(m.blue&&t-m.splash<4.59)return 'Blue bought us 3 seconds!'
 if(m.stage==='water'){
  if(m.d<BLUE-20)return 'Keep boosting on water'
  return m.d<SPLASH+84?'Hold boost under Blue':'Carve through the gold'
 }
 if(m.d<LIFT+42)return 'Wings open automatically'
 if(m.d<UNDER-35)return touch()?'Tap Roll · $150K + fuel':'↓ Roll · $150K + fuel'
 if(m.d<UNDER+45)return 'Underpass is automatic'
 if(m.d<ABOVE-103)return 'Aim through the gold'
 if(m.d<ABOVE-21)return 'Boost over the bridge'
 return ''
}

// Steering right raises lane, which lowers world x at the finish (line(STRIKE).dx < 0).
export const finalDirection=(to,aligned)=>aligned?'Hold the line!':to>0?'Steer right  →':'←  Steer left'

export function quotationHud(g,replay){
 const m=g.ipo
 const delta=m.d-m.pursuer,remaining=Math.max(0,closingTime(m)-(m.at??g.time))
 const final=m.d>ABOVE-21&&!m.result
 const to=g.lead.x-bellX(g.time)
 const aligned=Math.hypot(to,g.lead.y-bellY(g.time))<=BELL_RADIUS
 const lead=delta>=0?'Pip +'+metres(delta):'Shark +'+metres(delta)
 const alert=final?finalDirection(to,aligned):cue(m,g.time)
 show($('watch').firstElementChild,'Opening bell')
 show($('timer'),remaining.toFixed(1))
 $('watch').classList.toggle('danger',remaining<9.6)
 show($('count'),m.stamps+' / 12')
 $('headcount').classList.toggle('got',m.stamps>6)
 show($('replayMark'),replay?'▶  Replay':m.result?'':lead)
 $('replayMark').classList.toggle('behind',delta<0)
 show($('mission'),alert)
 $('mission').classList.toggle('hot',final&&!aligned)
 show($('brake'),m.wing>.91?'Roll':m.water>.56?'Carve':'Drift')
 const progress=d=>clamp((d-OPENING)/(STRIKE-OPENING))
 $('progress').style.transform='scaleX('+progress(m.d)+')'
 $('rivalAt').style.left=progress(m.pursuer)*100+'%'
}
export function ticker(g,best,improved){
 const m=g.ipo
 const won=m.result==='public',late=m.result==='private'
 show($('eyebrow').lastElementChild,won?'Opening bell  /  PIP':'Going public')
 show($('headline'),won?'Listed!':late?'Bought out!':'Just missed!')
 show($('punchline'),won?m.perfect?'Dead center. Six highly liquid employees.':'Congratulations. You now report to everybody.':
  late?'The shark rang first. Gold tokens refill your jets.':'You missed the bell by '+Math.ceil(m.off-BELL_RADIUS)+' m. Follow the moving gold target.')
 show($('invoice'),'$'+g.score.toLocaleString('en-US')+'  ·  '+m.stamps+'/12  ·  '+m.at.toFixed(2)+'s')
 show($('notice'),improved?'New high  ·  Opening bell earned':best?'Best offering  ·  $'+best.toLocaleString('en-US'):'')
 $('seriesB').hidden=$('demoDay').hidden=true
 $('rideBlue').hidden=!won
 $('cut').hidden=$('photo').hidden=$('share').hidden=true
 $('playFrame').hidden=false
 show($('playFrame'),won?'Playable JPG':'Send a second chance')
 $('replay').hidden=false
}
