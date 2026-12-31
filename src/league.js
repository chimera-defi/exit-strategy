import {podium} from './podium.js'
import {buildRival} from './takeLead.js'
import {pacer} from './paceCar.js'
import {pack} from './reel.js'
import {$} from './ui.js'

const road=g=>g.ipo?'P':g.track?.key==='seriesB'?'B':g.track?'D':'F'
const cash=n=>'$'+n.toLocaleString('en-US')
export function league(start,closed){
 const button=$('leaders')
 let course='F',entry=null,target=null
 const board=podium({race,closed,pacer})
 function race(key,row){
  const ghost=buildRival(key,row)
  if(!ghost){
   button.lastElementChild.textContent='Try a different rival'
   return
  }
  target=ghost
  target.house=!!row.house
  start(key)
 }
 function transition(mode,g){
  if(mode==='menu'){
   target=null
   course='F'
   entry=null
  }else if(mode==='race'){
   course=road(g)
   entry=null
   if(target?.course!==course||g.free)target=null
  }
  button.lastElementChild.textContent=entry?'Post score':'High scores'
  button.classList.toggle('won',!!entry)
 }
 function result(g,won){
  if(won)entry={score:g.score,replay:pack(g.record,g.course)}
  if(!target)return
  const gap=g.score-target.score
  const at=target.name+'  ·  '+cash(target.score)
  $('notice').textContent=won?(gap>0?'Beat '+target.name+' by '+cash(gap):gap<0?cash(-gap)+' behind '+target.name:'Dead heat with '+target.name):'Target  ·  '+at
  $('retry').firstChild.nodeValue='Rematch '
 }
 function clear(){target=null;entry=null}
 function open(key=course){board.open(key,entry)}
 button.onclick=()=>open()
 return {transition,result,clear,open,get target(){return target}}
}
