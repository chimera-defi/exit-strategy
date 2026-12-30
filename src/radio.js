import {banter,options} from './banter.js'
import {lines} from './lines.js'

export function intercom(audio,recall,save){
 const $=s=>document.getElementById(s)
 const dialogue=banter(),tag=$('speech'),button=$('chatter')
 let at=null,last='',silence=false
 let setting=options.indexOf(recall('radio'))
 if(setting<0)setting=0
 function label(){
  button.textContent='Radio · '+options[setting]
  button.setAttribute('aria-label','Crew radio, '+options[setting]+'. Change radio mode')
 }
 function clear(){
  audio.hush()
  tag.hidden=true;at=null;last=''
  dialogue.stop()
 }
 button.onclick=()=>{
  setting=(setting+1)%options.length
  save('radio',options[setting])
  clear()
  label()
 }
 label()
 function on(){return !silence&&options[setting]!=='Off'}
 function start(mode){
  clear()
  silence=mode==='replay'
  if(on())dialogue.start(mode)
 }
 function react(e,g){if(on())dialogue.react(e,g)}
 const speak=k=>options[setting]==='Captions'||audio.say(k)
 function motion(dt){
  if(!on())return
  // Use the source clock when available. It also stops during a pause
  // and keeps the text with the recording on slow graphics hardware.
  if(audio.suspended&&options[setting]!=='Captions')return
  const now=audio.elapsed
  const delta=now!=null&&at!=null?Math.max(0,now-at):dt
  at=now
  const cue=dialogue.tick(delta,speak)
  const key=cue?.key
  if(!key){tag.hidden=true;last='';return}
  if(last!==key){
   last=key
   const [,,actor,phrase]=lines[key]
   tag.dataset.actor=actor
   $('speaker').textContent=actor
   $('words').textContent=phrase
   tag.hidden=options[setting]==='Voices'
  }
  return {actor:lines[key][2]==='Pip'?0:1,amount:audio.mouth(key)}
 }
 return {start,clear,react,motion}
}
