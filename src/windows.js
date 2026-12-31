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

export function ticketRack({catalogue,image,visits,door,pick,entries,start,fallback,switchView}){
 const got=id=>visits.includes(canonical(id))||visits.includes(id)
 const rack=$('rack'),book=$('ferryBook'),menu=$('manifest'),cards=$('tickets')
 const filters=['anywhere','unseen','atDock']
 const pool=new Map()
 let choice,active=0,scroll=0
 const here=id=>door(id)===door(choice.id)
 const count=fn=>catalogue.reduce((n,d)=>n+Number(fn(d.id)),0)
 function paint(img,key){
  const photo=image(key)||fallback(key)
  if(img.dataset.art===key)return
  img.dataset.art=key
  img.onerror=()=>{
   img.onerror=null
   img.src=fallback(key)
  }
  img.src=photo
 }
 function card(d,i,home){
  let c=pool.get(d.id)
  if(!c){
   const button=document.createElement('button')
   button.dataset.stop=d.id
   button.style.setProperty('--swatch',door(d.id)?.color??'#79ffe0')
   const img=add(button,'img','')
   img.alt='';img.loading='lazy'
   c={button,img,small:add(button,'small',''),span:add(button,'span',''),hint:add(button,'p','')}
   pool.set(d.id,c)
  }
  const {button,small,span,hint,img}=c
  const visited=got(d.id)
  button.hidden=false
  if(home)button.dataset.section=d.section
  else delete button.dataset.section
  button.onclick=()=>home?start(d.id):choose(d.id)
  button.setAttribute('aria-label',d.title+(visited?', visited':'')+(home?'. '+d.hint:''))
  small.classList.toggle('checked',visited)
  show(small,(visited?'✓  ':'')+String(i+1).padStart(2,'0'))
  show(span,d.title)
  show(hint,d.hint)
  hint.hidden=!home
  if(home)button.removeAttribute('title')
  else button.title=d.hint
  paint(img,d.art??d.id)
  return button
 }
 function renderHome(){
  const nodes=[]
  let last
  entries.forEach((entry,i)=>{
   if(entry.section!==last){
    const title=document.createElement('h3')
    title.className='sectionTitle'
    title.textContent=last=entry.section
    nodes.push(title)
   }
   nodes.push(card(entry,i,true))
  })
  cards.replaceChildren(...nodes)
 }
 function switchMode(view){
  const grid=view!=='map'
  rack.hidden=!grid
  book.hidden=grid
  $('stampBook').hidden=grid
  menu.dataset.view=view
  switchView(view)
  $('tabHome').setAttribute('aria-pressed',String(view==='home'))
  $('tabChart').setAttribute('aria-pressed',String(view==='map'))
  $('tabTickets').setAttribute('aria-pressed',String(view==='tickets'))
  menu.scrollTop=grid?scroll:0
 }
 function list(n=active,reset=false){
  if(reset||n!==active)scroll=0
  active=n
  for(const [i,key] of filters.entries())$(key).setAttribute('aria-pressed',String(n===i))
  show($('unseen'),'Unvisited · '+count(id=>!got(id)))
  let total=0
  const tickets=catalogue.map((d,i)=>{
   const button=card(d,i,false)
   button.hidden=n===1?got(d.id):n===2?!here(d.id):false
   if(!button.hidden)total++
   return button
  })
  if(menu.dataset.view!=='tickets')cards.replaceChildren(...tickets)
  $('allSeen').hidden=!!total
  switchMode('tickets')
 }
 function choose(id){
  if(!rack.hidden)scroll=menu.scrollTop
  pick(id)
  switchMode('map')
  $('instant').focus({preventScroll:true})
  if($('instant').getBoundingClientRect().bottom>menu.getBoundingClientRect().bottom)
   $('instant').scrollIntoView({block:'end'})
 }
 function feature(d){
  choice=d
  $('stubArt').hidden=false
  paint($('stubArt').firstElementChild,d.id)
  show($('atDock'),'This pier · '+count(here))
 }
 show($('ticketCount'),' · '+catalogue.length)
 filters.forEach((key,i)=>$(key).onclick=()=>list(i,true))
 $('surprise').onclick=()=>{
  const fresh=catalogue.filter(d=>!got(d.id)&&d.id!==choice.id)
  const bag=fresh.length?fresh:catalogue.filter(d=>d.id!==choice.id)
  choose(bag[Math.floor(Math.random()*bag.length)]?.id??choice.id)
 }
 $('tabChart').onclick=()=>{if(menu.dataset.view==='tickets')scroll=menu.scrollTop;switchMode('map')}
 $('tabTickets').onclick=()=>list()
 $('stubArt').onclick=$('boardAt').onclick=()=>list(2,true)
 return {
  feature,
  map(){active=scroll=0;switchMode('map')},
  home(){scroll=0;renderHome();switchMode('home')},
  list
 }
}
