import {clamp} from './course.js'
import {$} from './ui.js'
import {gamepads} from './pads.js'
import {padMenu} from './padMenu.js'

export function controls(action){
 const keys=new Set(),boost=new Set(),brake=new Set()
 let latch=false,padHold=null
 let held=null,base=0,startY=0,steer=0,gas=0,orbit=null,lastX=0,lastY=0
 let azimuth=0,elevation=0,release=0
 const pair=()=>document.body.classList.contains('paired')
 const pads=[0,1].map(()=>({id:null,base:0,turn:0,boost:new Set(),brake:new Set()}))
 const key=code=>keys.has(code)
 const free=()=>document.body.classList.contains('roaming')
 const stick=$('stick'),thumb=stick.querySelector('b')
 const pointers=new Map()
 function hold(element,id){
  element.setPointerCapture(id)
  pointers.set(id,element)
 }
 addEventListener('lostpointercapture',e=>{
  if(pointers.get(e.pointerId)===e.target)pointers.delete(e.pointerId)
 },true)
 const clear=()=>{
  // The host can replace this frame with the next shore while the
  // player is still holding the accelerator and the steering stick.
  for(const [id,el] of pointers)if(el.hasPointerCapture(id))el.releasePointerCapture(id)
  pointers.clear()
  latch=false;padHold=null
  keys.clear();boost.clear();brake.clear();held=orbit=null;steer=gas=0
  for(const p of pads){p.id=null;p.turn=0;p.boost.clear();p.brake.clear()}
  for(const b of document.querySelectorAll('.racePad button'))b.classList.remove('pressed')
  thumb.style.transform=''
  for(const id of ['gas','brake'])$(id).classList.remove('pressed')
 }
 const center=()=>{azimuth=elevation=release=0}
 function ignite(source){
  // Assistive clicks can arrive without a key or pointer to keep held.
  // Leave their jets on until the first manual control or a reset.
  padHold=source==null?controllers.ignition():null
  latch=source==null&&!padHold
  if(typeof source==='string')keys.add(source)
  if(source?.pointerId!=null){
   const id=source.pointerId
   hold(document.body,id)
   boost.add(id)
   $('gas').classList.add('pressed')
  }
 }
 document.body.addEventListener('lostpointercapture',e=>{
  if(e.target!==document.body)return
  boost.delete(e.pointerId)
  if(!boost.size)$('gas').classList.remove('pressed')
 })
 addEventListener('keydown',e=>{
  if(e.metaKey||e.altKey||e.ctrlKey||document.querySelector('dialog[open]'))return
  if(e.target?.type==='range'&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End'].includes(e.code))return
  if((e.key==='Enter'||e.code==='Space')&&e.target instanceof HTMLButtonElement&&e.target.id!=='fireJets'&&e.target.matches(':focus-visible'))return
  if(!['ArrowUp','ArrowDown','ArrowRight','ArrowLeft','Enter','Space','Escape','KeyW','KeyS','KeyA','KeyD','KeyJ','KeyM','KeyV','KeyN','KeyR','KeyC','KeyP','KeyO','KeyG','KeyF','KeyE','KeyL','ShiftLeft','ShiftRight'].includes(e.code))return
  e.preventDefault()
  keys.add(e.code)
  if(!e.repeat)action(e.code)
 })
 addEventListener('keyup',e=>keys.delete(e.code))
 // A finger can still be down when the results replace the race.
 // Finish that gesture on the held control. Otherwise the compatibility
 // click can activate a different button now underneath the finger.
 const endHold=el=>el.addEventListener('touchend',e=>e.preventDefault(),{passive:false})
 endHold($('fireJets'))
 const press=(id,m)=>{
  const button=typeof id==='string'?$(id):id
  endHold(button)
  button.addEventListener('pointerdown',e=>{
   e.preventDefault()
   hold(button,e.pointerId)
   m.add(e.pointerId)
   button.classList.add('pressed')
  })
  button.addEventListener('lostpointercapture',e=>{
   m.delete(e.pointerId)
   if(!m.size)button.classList.remove('pressed')
  })
 }
 press('gas',boost);press('brake',brake)
 for(const [id,p] of pads.entries()){
  const strip=document.createElement('div')
  strip.className='racePad'
  strip.innerHTML='<i>‹ &nbsp; Steer &nbsp; ›</i><button>Drift</button><button aria-label="Boost"><svg><use href="#bolt"/></svg></button>'
  const frame=$(id?'sideB':'sideA')
  frame.append(strip)
  press(strip.children[1],p.brake);press(strip.children[2],p.boost)
 }
 const canvas=$('world')
 endHold(canvas)
 const move=e=>{
  if(pair()){
   const p=pads.find(q=>q.id===e.pointerId)
   if(p)p.turn=clamp((e.clientX-p.base)/clamp(innerWidth*.079,33,81),-1,1)
   return
  }
  if(e.pointerId===orbit){
   azimuth-=(e.clientX-lastX)*5.82/Math.max(305,innerWidth)
   elevation=clamp(elevation+(e.clientY-lastY)*2.22/innerHeight,-.39,.9)
   lastX=e.clientX;lastY=e.clientY
  }
  if(held!==e.pointerId)return
  const range=free()?46:clamp(innerWidth*.14,51,124)
  steer=clamp((e.clientX-base)/range,-1,1)
  gas=free()?clamp((startY-e.clientY)/range,-1,1):0
  const r=39/Math.max(1,Math.hypot(steer,gas))
  thumb.style.transform='translate('+steer*r+'px,'+(-gas*r)+'px)'
 }
 canvas.addEventListener('pointerdown',e=>{
  if(document.body.dataset.state!=='race')return
  if(pair()){
   const top=$('sideA').getBoundingClientRect()
   const p=pads[e.clientX<top.right&&e.clientY<top.bottom?0:1]
   if(p.id!==null)return
   p.id=e.pointerId;p.base=e.clientX
   hold(canvas,p.id)
   return
  }
  const area=stick.getBoundingClientRect()
  const inStick=area.width>0&&Math.hypot(e.clientX-area.x-area.width/2,e.clientY-area.y-area.height/2)<area.width*.69
  if(free()&&!inStick&&(e.pointerType==='mouse'||e.clientX>innerWidth*.5)){
   if(orbit!==null)return
   orbit=e.pointerId
   lastX=e.clientX;lastY=e.clientY
   hold(canvas,orbit)
   return
  }
  if(held!==null)return
  held=e.pointerId
  base=free()&&inStick?area.x+area.width/2:e.clientX
  startY=free()&&inStick?area.y+area.height/2:e.clientY
  hold(canvas,held)
  move(e)
 })
 canvas.addEventListener('pointermove',move)
 canvas.addEventListener('lostpointercapture',e=>{
  const p=pads.find(q=>q.id===e.pointerId)
  if(p){p.id=null;p.turn=0}
  if(orbit===e.pointerId){orbit=null;release=1.48}
  if(held!==e.pointerId)return
  held=null;steer=gas=0;thumb.style.transform=''
 })
 addEventListener('blur',()=>{clear();action('hide')})
 document.addEventListener('visibilitychange',()=>{if(document.hidden){clear();action('hide')}})
 const controllers=gamepads(),menu=padMenu(action)
 let connected=false
 function poll(now,game){
  let list
  try{list=navigator.getGamepads?.()}catch{}
  if(!connected&&!list?.length)return
  const pad=controllers.poll(list,pair(),now)
  connected=!!pad.count
  menu(pad,game)
 }
 const sample=()=>{
  const [pilot]=controllers.pads
  if(padHold&&!padHold())padHold=null
  if(latch&&(keys.size||held!==null||boost.size||brake.size||pilot.steer||pilot.boost||pilot.brake))latch=false
  if(pair()){
   const both=pads.map((p,i)=>{
    const a=controllers.pads[i]
    return {
     steer:(+key(i?'ArrowRight':'KeyD')- +key(i?'ArrowLeft':'KeyA'))||p.turn||a.steer,
     boost:!!p.boost.size||key(i?'ArrowUp':'KeyW')||!i&&key('Space')||a.boost,
     brake:!!p.brake.size||key(i?'ArrowDown':'KeyS')||a.brake
    }
   })
   return {...both[0],two:both[1]}
  }
  const up=key('ArrowUp')||key('KeyW'),down=key('ArrowDown')||key('KeyS')
  const dir=+(key('ArrowRight')||key('KeyD'))- +(key('ArrowLeft')||key('KeyA'))
  return {
   steer:dir||steer||pilot.steer,
   gas:+up- +down||gas||pilot.gas,
   orbitX:pilot.orbitX,orbitY:pilot.orbitY,
   boost:latch||!!padHold||boost.size>0||(!free()&&up)||key('Enter')||key('Space')||pilot.boost,
   brake:brake.size>0||(!free()&&down)||key('ShiftLeft')||key('ShiftRight')||pilot.brake
  }
 }
 function look(dt,speed){
  const cmd=sample()
  if(cmd.orbitX||cmd.orbitY){
   azimuth-=cmd.orbitX*dt*3.2;elevation=clamp(elevation+cmd.orbitY*dt*1.72,-.39,.91)
   release=1.2
  }
  if(orbit===null){
   release-=dt
   if(release<=0&&Math.abs(speed)>1.3){
    azimuth=Math.atan2(Math.sin(azimuth),Math.cos(azimuth))*Math.exp(-dt*5.7)
    elevation*=Math.exp(-dt*4.4)
   }
  }
  return {azimuth,elevation}
 }
 return {clear,center,sample,look,ignite,poll,bump:controllers.bump}
}
