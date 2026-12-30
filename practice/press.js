// Use event time for the actual release, including a queued pointerup on a slow GPU.
function stamp(event){
 const t=event.timeStamp>1e12?event.timeStamp-performance.timeOrigin:event.timeStamp
 return t>0?t:performance.now()
}
export const ticks=(from,now=performance.now())=>Math.max(0,Math.round((now-from)*.04))

export function controls(button,{begin,release,idle,mode}){
 let key='',start=0
 function press(id,e){
  if(key)return
  key=id
  start=stamp(e)
  begin(false,start)
 }
 function lift(id,e){
  if(key!==id)return
  key=''
  release(ticks(start,stamp(e)))
 }
 function cancel(){
  key=''
  if(['demo','released','holding'].includes(mode()))idle()
 }
 button.addEventListener('contextmenu',e=>e.preventDefault())
 button.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||key)return
  e.preventDefault()
  button.setPointerCapture(e.pointerId)
  press('p'+e.pointerId,e)
 }
 button.onpointerup=e=>lift('p'+e.pointerId,e)
 button.onlostpointercapture=button.onpointercancel=e=>{
  if(key==='p'+e.pointerId)cancel()
 }
 button.addEventListener('touchend',e=>e.preventDefault(),{passive:false})
 document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return
  if(e.code!=='Space'&&!(e.target===button&&['Enter','NumpadEnter'].includes(e.code)))return
  if(e.target!==button&&e.target.matches('button:focus-visible,a:focus-visible'))return
  e.preventDefault()
  if(!e.repeat)press('k'+e.code,e)
 })
 document.addEventListener('keyup',e=>lift('k'+e.code,e))
 button.addEventListener('click',e=>{
  if(e.detail!==0)return
  if(key==='click')lift('click',e)
  else press('click',e)
 })
 addEventListener('blur',cancel)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel()})
 return ()=>{key=''}
}
