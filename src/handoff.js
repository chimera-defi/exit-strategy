import {STEP,SHIFT} from './course.js'
import {invite,challenge} from './reel.js'
import {opportunity,timeline,remaining} from './rescue.js'
import {cartridge} from './cartridge.js'
import {download} from './clip.js'
import {$,show} from './ui.js'

const program=document.currentScript
function portable(code){
 const source=program.textContent
 const head='/*! Exit Strategy • Studio */',tail='/*! End studio */'
 const a=source.indexOf(head),b=source.lastIndexOf(tail)
 if(a<0||b<=a)throw Error('Missing game')
 return cartridge(__LAYOUT__,document.querySelector('#boot img').src.split(',')[1],
  $('livery').textContent,source.slice(a,b+tail.length),code)
}

export function handoff({preview,resume,returnToFilm,share,frameIt}){
 const screen=$('screening'),panel=$('editing'),scrub=$('timeline'),message=$('savedStart')
 let original=null,editor=null,state=null,request=0
 const code=()=>invite(original.record,+scrub.value,original.course)
 function seek(n){
  if(!editor)return
  const g=state=editor.seek(n)
  const seconds=g.time.toFixed(2),progress=seconds+' / '+original.time.toFixed(2)+'s'
  scrub.setAttribute('aria-valuetext',seconds+' seconds into the race')
  show($('timecode'),progress)
  show($('balance'),(SHIFT-g.time).toFixed(2)+'s')
  show($('payroll'),g.line.length+' '+(g.line.length===1?'hire':'hires'))
  show($('can'),Math.ceil(g.fuel)+'% fuel')
  show($('hint'),remaining(g))
  show(message,'')
  preview(g)
 }
 function open(g,at,tick=null){
  editor=timeline(g);original=g
  scrub.max=editor.last
  scrub.value=tick??opportunity(g,at,editor)
  $('beats').replaceChildren()
  for(const e of g.events){
   if(!['hire','miss','pivot'].includes(e.kind))continue
   const mark=document.createElement('i')
   mark.className=e.kind==='hire'?'good':e.kind==='miss'?'bad':''
   mark.style.left=Math.min(100,e.t/STEP/editor.last*100)+'%'
   $('beats').append(mark)
  }
  show($('editTitle'),g.outcome==='landed'?'Beat the original':'Save the company')
  screen.classList.add('scrubbing')
  panel.hidden=false
  $('saveGame').hidden=!program
  document.activeElement?.blur()
  seek(+scrub.value)
 }
 function clear(){
  cancelAnimationFrame(request)
  request=0
  original=editor=state=null
  panel.hidden=true
  screen.classList.remove('scrubbing')
 }
 function leave(){clear();returnToFilm()}
 function accept(){take(false)}
 function take(watch){
  if(!editor)return
  if(+scrub.value!==state.tick)seek(+scrub.value)
  const start=state,guest=challenge(code())
  clear()
  resume(start,guest,watch)
 }
 function change(){
  if(!request)request=requestAnimationFrame(()=>{
   request=0;seek(+scrub.value)
  })
 }
 function key(code){
  if(code==='KeyO')return print()
  if(code==='Escape'||code==='KeyJ')leave()
  if(code==='Enter'||code==='Space')accept()
  if(code==='ArrowLeft'||code==='ArrowRight'){
   scrub.value=+scrub.value+(code==='ArrowLeft'?-1:1)*.5/STEP
   change()
  }
 }
 function print(){
  if(!editor)return
  if(+scrub.value!==state.tick)seek(+scrub.value)
  frameIt(state,original,state.time,accept,null,()=>take(true))
 }
 $('fromCut').onclick=print
 scrub.oninput=change
 $('backCut').onclick=leave
 $('now').onclick=accept
 $('handoff').onclick=()=>share(code(),message)
 $('saveGame').onclick=()=>{
  try{
   download(portable(code()),'html','Save-The-Company')
   show(message,'Send the HTML file to play from this moment, even offline.')
  }catch{show(message,'File unavailable here. Use Copy Challenge instead.')}
 }
 return {get active(){return !!editor},open,clear,key,redraw(){if(state)preview(state)}}
}
