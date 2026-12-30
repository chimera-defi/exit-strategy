import {STEP} from './course.js'
import {$,show} from './ui.js'
import {waterClock,tablePoint} from './boardView.js'
import {desks,cast,begin,line,again,BELL,forecast} from './allHands.js'

export function meetings({scene,camera,crew,game,mode,leave,start,read,save}){
 const trace=$('trace')
 let draw,held=null,lastPoint,prediction,best=+read('hands')||0
 const current=()=>game().bay?.meeting
 const active=()=>mode()==='race'&&current()
 function point(e){
  const area=trace.getBoundingClientRect()
  return tablePoint(camera,(e.clientX-area.x)/area.width,(e.clientY-area.y)/area.height)
 }
 trace.onpointerdown=e=>{
  const m=active()
  if(!m||m.stage!=='plan'||held!==null||e.button!==0)return
  trace.setPointerCapture(held=e.pointerId)
  m.drawing=[]
  line(m,point(e))
 }
 trace.onpointermove=e=>{
  const m=active()
  if(held!==e.pointerId||!m)return
  line(m,point(e))
 }
 trace.onpointerup=e=>{
  const m=active()
  if(held!==e.pointerId||!m)return
  held=null
  line(m,point(e))
  cast(game())
 }
 trace.onlostpointercapture=e=>{
  if(held!==e.pointerId)return
  held=null
  const m=current()
  if(m){m.drawing=[];m.aim=null}
 }
 addEventListener('keydown',e=>{
  if(!active()||e.repeat||e.metaKey||e.ctrlKey||e.altKey||document.querySelector('dialog[open]'))return
  const c=e.key
  if('123456'.includes(c)&&c.length===1){e.preventDefault();cast(game(),[desks[Number(c)-1]])}
  if(e.code==='KeyZ'){e.preventDefault();again(game())}
 })
 $('startClock').onclick=()=>begin(game())
 $('takeBack').onclick=()=>again(game())
 $('clockIn').onclick=start
 $('leaveClock').onclick=leave
 function instructions(g){
  const m=current()
  if(!m)return
  const n=m.team.length
  const done=m.success,film=m.stage==='show',run=m.stage==='go'
  if(done&&(!best||m.attempts<best)){
   best=m.attempts
   save('hands',String(best))
  }
  show($('meetingCount'),n+' of 6 booked')
  show($('seconds'),done?'6 / 6':(BELL-m.frame*STEP).toFixed(2))
  show($('turns'),m.attempts+' '+(m.attempts===1?'Crossing':'Crossings'))
  show($('takeBack'),done?'Replay':run?'Rewind':'Undo')
  $('takeBack').disabled=!(m.stage==='finish'||run||m.stage==='plan'&&n>0)
  $('startClock').hidden=!done||film
  const missed=m.stage==='miss'||m.stage==='rewind'&&!!m.issue
  const win=done?m.attempts===6?'Perfect attendance!':'Everyone made it!':null
  const warning=prediction?.issue
  const call=warning==='taken'?'Already booked!':warning==='fin'?'Shark ahead!':
   warning?'Try a shorter line':prediction?'Release for desk '+(prediction.target+1):null
  $('orders').classList.toggle('caution',!!warning)
  const title=win||(missed?m.issue==='fin'?'Shark!':'Missed it!':run?'Desk '+(m.target+1)+'  »':
   m.stage==='dock'?'Deal!':m.stage==='rewind'?'Rewinding…':call||'Draw a line to a number')
  const hint=done?'You earned the ship’s clock. Best in '+best+' crossings.':
   warning?'Drag back to the middle to erase your line.':
   prediction?'Follow the dots. Release to launch.':
   g.time<m.hintUntil?m.hint:run?'Use the arrows to change course.':
   missed?'Try a different line.':m.stage==='rewind'||m.stage==='dock'?'Your crew will repeat your route.':
   'Dodge the fins. Each trip repeats with your next one.'
  show($('report'),title)
  show($('detailLine'),run&&matchMedia('(pointer:coarse)').matches?'Watch your fleet sail. Tap Rewind for another try.':hint)
 }
 return g=>{
  const m=g.bay?.meeting
  if(!m&&!draw)return
  if(!draw)draw=waterClock(scene,camera,crew)
  const point=m?.drawing.at(-1)
  if(point!==lastPoint){
   lastPoint=point
   prediction=point?forecast(m):null
  }
  draw(g,prediction)
  if(m&&mode()==='race')instructions(g)
 }
}
