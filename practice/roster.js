import {PEOPLE} from '../src/course.js'
import {chairs,span,share} from './turn.js'

const $=id=>document.getElementById(id)
const storage='exit1-fifth-chair'
const card=seat=>$('pick'+seat)

export function roster(restart){
 let selected=chairs.at(-1),earned=new Set()
 try{
  const saved=JSON.parse(localStorage.getItem(storage))
  for(const {seat} of chairs)if(saved?.includes(seat))earned.add(seat)
 }catch{}
 function update(){
  const {seat,band}=selected
  for(const c of chairs){
   const b=card(c.seat),won=earned.has(c.seat)
   b.setAttribute('aria-pressed',String(seat===c.seat))
   b.setAttribute('aria-label',PEOPLE[c.seat]+', chair '+c.seat+(won?', gong struck':''))
   b.querySelector('i').hidden=!won
  }
  $('progress').textContent=earned.size===3?'All three rang it!':earned.size+' of 3'
  $('who').textContent=PEOPLE[seat]
  const sweet=$('sweet').style
  sweet.left=((band[0]-.5)*100/span)+'%'
  sweet.width=((band[1]-band[0]+1)*100/span)+'%'
 }
 function win(actor,timing){
  earned.add(actor)
  try{localStorage.setItem(storage,JSON.stringify([...earned]))}catch{}
  update()
  const next=$('carry')
  next.href=new URL('#ride/'+share(timing),$('all').href).href
  next.hidden=false
  $('watch').hidden=true
  $('pass').hidden=false
  next.parentElement.classList.add('live')
 }
 function clear(){
  const next=$('carry')
  next.hidden=true
  $('pass').hidden=true
  $('watch').hidden=false
  next.removeAttribute('href')
  next.parentElement.classList.remove('live')
 }
 for(const chair of chairs){
  card(chair.seat).onclick=()=>{
   selected=chair
   update()
   restart()
   const button=$('hold')
   button.focus({preventScroll:true})
   if(button.getBoundingClientRect().y<0||document.querySelector('.scene').getBoundingClientRect().top<0){
    document.querySelector('.scene').scrollIntoView({block:'start'})
   }
  }
 }
 update()
 return {get chair(){return selected},win,clear}
}
