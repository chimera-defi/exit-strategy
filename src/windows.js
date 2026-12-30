import {$,show} from './ui.js'

import city from '../art/ports/city.webp'
import run from '../art/ports/run.webp'
import rescue from '../art/ports/rescue.webp'
import takeover from '../art/ports/takeover.webp'
import palace from '../art/ports/palace.webp'
import air from '../art/ports/air.webp'
import money from '../art/ports/money.webp'
import stunts from '../art/ports/stunts.webp'
import hands from '../art/ports/hands.webp'
import bell from '../art/ports/bell.webp'
const covers={city,run,rescue,bell,takeover,palace,air,money,stunts,hands}

const canonical=id=>id==='sf'?'city':id
export function posters(v){
 const windows=new Set(v.windows??[])
 return id=>{
  const key=canonical(id)
  const data=v.posters?.[key]
  if(data?.startsWith('data:image/'))return data
  if(id.startsWith('ride/'))return covers[id.slice(5)]??''
  if(windows.has(key))return 'Line/Windows/'+key.replaceAll('/','-')+'.jpg'
  return id==='sf'?covers.city:''
 }
}
const add=(el,tag,label)=>{
 const node=document.createElement(tag)
 node.textContent=label
 el.append(node)
 return node
}

export function ticketRack({catalogue,image,visits,door,pick}){
 const got=id=>visits.includes(canonical(id))||visits.includes(id)
 const rack=$('rack'),book=$('ferryBook'),menu=$('manifest')
 const filters=['anywhere','unseen','atDock']
 const tickets=[]
 let choice,active=0,scroll=0
 const here=id=>door(id)===door(choice.id)
 const count=fn=>catalogue.reduce((n,d)=>n+Number(fn(d.id)),0)
 function fill(){
  const cards=$('tickets')
  for(const [i,d] of catalogue.entries()){
   const dock=door(d.id)
   const card=add(cards,'button','')
   card.dataset.stop=d.id
   card.style.setProperty('--swatch',dock?.color??'#79ffe0')
   card.setAttribute('aria-label',d.title+(got(d.id)?', visited':''))
   const photo=image(d.id)
   if(photo){
    const pic=add(card,'img','')
    pic.alt='';pic.loading='lazy'
    pic.src=photo
    pic.onerror=()=>pic.hidden=true
   }else{
    const code=add(card,'strong',String(i+1).padStart(2,'0'))
    code.setAttribute('aria-hidden','true')
   }
   const number=add(card,'small',(got(d.id)?'✓  ':'')+String(i+1).padStart(2,'0'))
   number.classList.toggle('checked',got(d.id))
   add(card,'span',d.title)
   card.title=d.hint
   card.onclick=()=>choose(d.id)
   tickets.push({card,id:d.id,number,i})
  }
 }
 function switchMode(grid){
  rack.hidden=!grid
  book.hidden=grid
  $('stampBook').hidden=grid
  $('tabChart').setAttribute('aria-pressed',String(!grid))
  $('tabTickets').setAttribute('aria-pressed',String(grid))
  menu.scrollTop=grid?scroll:0
 }
 function list(n=active,reset=false){
  if(!tickets.length)fill()
  if(reset||n!==active)scroll=0
  active=n
  for(const [i,key] of filters.entries())$(key).setAttribute('aria-pressed',String(n===i))
  show($('unseen'),'Unvisited · '+count(id=>!got(id)))
  let total=0
  tickets.forEach(({card,id,number,i})=>{
   number.classList.toggle('checked',got(id))
   show(number,(got(id)?'✓  ':'')+String(i+1).padStart(2,'0'))
   card.setAttribute('aria-label',catalogue[i].title+(got(id)?', visited':''))
   card.hidden=n===1?got(id):n===2?!here(id):false
   if(!card.hidden)total++
  })
  $('allSeen').hidden=!!total
  switchMode(true)
 }
 function choose(id){
  if(!rack.hidden)scroll=menu.scrollTop
  pick(id)
  switchMode(false)
  $('instant').focus({preventScroll:true})
  if($('instant').getBoundingClientRect().bottom>menu.getBoundingClientRect().bottom)
   $('instant').scrollIntoView({block:'end'})
 }
 function feature(d){
  choice=d
  const pic=image(d.id)
  $('stubArt').hidden=!pic
  if(pic){
   const el=$('stubArt').firstElementChild
   el.onerror=()=>$('stubArt').hidden=true
   el.src=pic
  }
  show($('atDock'),'This pier · '+count(here))
 }
 show($('tabTickets'),'Tickets · '+catalogue.length)
 filters.forEach((key,i)=>$(key).onclick=()=>list(i,true))
 $('surprise').onclick=()=>{
  const fresh=catalogue.filter(d=>!got(d.id)&&d.id!==choice.id)
  const bag=fresh.length?fresh:catalogue.filter(d=>d.id!==choice.id)
  choose(bag[Math.floor(Math.random()*bag.length)]?.id??choice.id)
 }
 $('tabChart').onclick=()=>{if(!rack.hidden)scroll=menu.scrollTop;switchMode(false)}
 $('tabTickets').onclick=()=>list()
 $('stubArt').onclick=$('boardAt').onclick=()=>list(2,true)
 return {feature,map(){active=scroll=0;switchMode(false)}}
}
