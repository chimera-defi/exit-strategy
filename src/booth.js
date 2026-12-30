import {$,show} from './ui.js'
import {clamp} from './course.js'
import {formats,front,cameraPose,cover,limits} from './frame.js'
import {filmStrip,lensData,develop,imprint} from './negative.js'
import {download} from './clip.js'

export function booth({env,riders,restore}){
 const dialog=$('viewfinder'),stage=$('lightbox'),image=$('still'),comment=$('printHelp')
 const ctx=image.getContext('2d',{alpha:false})
 const hands=new Map()
 const zoom=$('focal'),tilt=$('cant')
 let raf=0,g,t,original,accept,lens,camera,code,watch,hint
 function note(){
  show(comment,watch?hint||'Watch the finish or press Drive to change it.':code?'Drag to orbit. A friend can play the original JPG.':'Drag to orbit. Pinch or use the slider to zoom.')
 }
 function picture(canvas,w,h){
  const p=canvas===image?ctx:canvas.getContext('2d',{alpha:false})
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  const night=env.night.value
  try{
   env.night.value=+lens[5]
   env.resize(w,h,1)
   cameraPose(env.camera,g,riders.hero.root.position,lens)
   env.paint(g,t,g.lead.s,238,0,true)
   p.drawImage(env.renderer.domElement,0,0,w,h)
   if(lens[6])cover(p,w,h,g,!!code,lens[5])
  }finally{
   env.night.value=night
   env.camera.copy(camera)
  }
 }
 function paint(){
  raf=0
  if(!dialog.open)return
  const [w,h,format]=formats[lens[0]]
  const scale=Math.min(stage.clientWidth/w,stage.clientHeight/h)
  image.style.width=Math.floor(w*scale)+'px'
  image.style.height=Math.floor(h*scale)+'px'
  show($('format'),format)
  show($('printNight'),lens[5]?'Night':'Day')
  show($('ink'),lens[6]?'Poster':'Clean')
  $('ink').setAttribute('aria-pressed',!!lens[6])
  zoom.value=String(Math.log(lens[3])*100)
  tilt.value=String(lens[4]*100)
  const k=Math.min(.73,scale*Math.min(2,devicePixelRatio))
  picture(image,Math.max(1,Math.round(k*w)),Math.max(1,Math.round(k*h)))
 }
 function request(){if(dialog.open&&!raf)raf=requestAnimationFrame(paint)}
 function open(frame,whole,at,take=null,settings=null,replay=null,tip=''){
  if(dialog.open)return
  g=frame;t=at;original=whole;accept=take;camera=env.camera.clone()
  watch=replay;hint=tip
  code=filmStrip(g,original,!!watch)
  $('rollName').hidden=!!watch
  $('watchShot').hidden=!watch
  lens=settings?.slice()??[innerWidth<innerHeight?1:0,...front(g),+env.night.value,1]
  $('takeShot').hidden=!take
  show($('rollName'),code?'Playable photo':'Photo mode')
  show($('printIt'),code?'Save JPG':'Save photo')
  note()
  hands.clear()
  dialog.showModal();paint()
 }
 function dismiss(play=false){
  if(!dialog.open)return
  const drive=accept
  if(raf)cancelAnimationFrame(raf)
  raf=0
  hands.clear()
  g=original=accept=lens=camera=code=watch=null
  dialog.close()
  restore()
  if(play)drive?.()
 }
 $('takeShot').onclick=()=>dismiss(true)
 $('watchShot').onclick=()=>{const play=watch;dismiss();play?.()}
 $('putAway').onclick=()=>dismiss()
 dialog.oncancel=e=>{e.preventDefault();dismiss()}
 function cycle(){lens[0]=(lens[0]+1)%formats.length;request()}
 function reset(){
  const a=front(g)
  lens.splice(1,4,...a)
  request()
 }
 $('format').onclick=cycle
 $('ink').onclick=()=>{lens[6]=1-lens[6];request()}
 $('printNight').onclick=()=>{lens[5]=1-lens[5];request()}
 $('aim').onclick=reset
 function dolly(value){lens[3]=clamp(value,...limits);request()}
 zoom.oninput=()=>dolly(Math.exp(+zoom.value/100))
 tilt.oninput=()=>{lens[4]=+tilt.value/100;request()}
 stage.onwheel=e=>{e.preventDefault();dolly(lens[3]*Math.exp(-e.deltaY*.0012))}
 stage.onpointerdown=e=>{
  if(e.button!==0)return
  hands.set(e.pointerId,[e.clientX,e.clientY])
  stage.setPointerCapture(e.pointerId)
 }
 stage.onpointermove=e=>{
  const id=e.pointerId,from=hands.get(id)
  if(!from)return
  const x=e.clientX,y=e.clientY
  hands.set(id,[x,y])
  const other=[...hands].find(([key])=>key!==id)?.[1]
  if(other){
   const before=Math.hypot(other[0]-from[0],other[1]-from[1])
   if(before>8)dolly(lens[3]*Math.hypot(other[0]-x,other[1]-y)/before)
  }else{
   const width=Math.max(280,image.offsetWidth),height=Math.max(180,image.offsetHeight)
   lens[1]-=(x-from[0])*5.6/width
   lens[2]=clamp(lens[2]+(y-from[1])*2.4/height,-.64,1.52)
   request()
  }
 }
 stage.onlostpointercapture=e=>hands.delete(e.pointerId)
 dialog.onkeydown=e=>{
  if(e.target.type==='range'||e.altKey||e.ctrlKey||e.metaKey)return
  const dx=+(e.code==='ArrowRight')- +(e.code==='ArrowLeft')
  const dy=+(e.code==='ArrowDown')- +(e.code==='ArrowUp')
  if(dx||dy){
   e.preventDefault()
   lens[1]+=dx*.1
   lens[2]=clamp(lens[2]+dy*.081,-.64,1.52)
   request()
  }
  if(e.repeat)return
  if(e.code==='KeyC')cycle()
  if(e.code==='KeyR')reset()
  if(e.code==='KeyO')dismiss()
 }
 $('printIt').onclick=()=>{
  const canvas=document.createElement('canvas')
  const [w,h]=formats[lens[0]]
  try{
   picture(canvas,w,h)
   const bin=atob(canvas.toDataURL('image/jpeg',.955).split(',')[1])
   const data=new Uint8Array(bin.length)
   for(let i=0;i<bin.length;i++)data[i]=bin.charCodeAt(i)
   const strip=imprint(data,code,lensData(lens))
   download(strip,'jpg',(code?'Play-Pip-':'Postcard-')+Date.now())
   show(comment,code?'Send as a file. Open with Race a ghost → Load JPG.':'Photo saved. Try another angle.')
  }catch{show(comment,'Couldn’t save the photo. Try a different frame.')}
  request()
 }
 return {open,request,get active(){return dialog.open}}
}

// Decoding the file is local. The scene is built again from control inputs,
// so no image pixels, executable code or outside URLs are loaded into it.
export function printReader({openReader,ready,enter}){
 const file=$('printFile'),dialog=$('raceDialog')
 let attempt=0
 $('choosePrint').onclick=()=>file.click()
 async function read(f){
  if(!ready()||!f)return
  const current=++attempt
  let shot
  try{shot=develop(new Uint8Array(await f.slice(0,65536).arrayBuffer()))}catch{}
  if(!ready()||current!==attempt)return
  if(!shot){
   if(!dialog.open)openReader()
   show($('feedback'),'No playable run found. Ask for the original JPG as a file. Screenshots lose the controls.')
   return
  }
  if(dialog.open)dialog.close()
  enter(shot)
 }
 file.onchange=()=>{const f=file.files[0];file.value='';read(f)}
 addEventListener('dragover',e=>{
  if(e.dataTransfer?.types.includes('Files')){
   e.preventDefault()
   if(ready())document.body.classList.add('receiving')
  }
 })
 addEventListener('dragleave',e=>{if(!e.relatedTarget)document.body.classList.remove('receiving')})
 addEventListener('drop',e=>{
  document.body.classList.remove('receiving')
  if(e.dataTransfer?.files.length){e.preventDefault();read(e.dataTransfer.files[0])}
 })
}
