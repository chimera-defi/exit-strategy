import {ticket,clipFrame} from './ticket.js'

const $=id=>document.getElementById(id)
const video=$('film'),slider=$('scrub'),cover=$('cover')
const edit=JSON.parse($('edit').textContent)
const count=edit.timeline.length,cuts=Array.from($('cuts').children)
const keys=edit.starts.slice(0,4)
const notice=$('notice'),help=notice.textContent
const original=cover.src
let pending=null,card=edit.photos[0],playingFrame=0,previous=-1
let frame=null,waiting=false
const time=second=>'0:'+String(Math.floor(second)).padStart(2,'0')
function update(i){
 if($('address').value&&!$('address').value.endsWith('#frame='+i)){
  $('address').hidden=true
  $('address').value=''
  notice.textContent=help
 }
 const scene=Math.min(3,edit.timeline[i][3])
 if(scene!==previous){
  cuts.forEach((b,j)=>b.setAttribute('aria-current',String(j===scene)))
  previous=scene
 }
 slider.value=String(i)
 slider.parentNode.style.setProperty('--split',i/(count-1)*100+'%')
 $('time').textContent=time(i/30)+' / 0:29'
 slider.setAttribute('aria-valuetext',time(i/30)+' · '+cuts[scene].querySelector('b').textContent)
}
function state(){
 const paused=video.paused
 $('playIcon').toggleAttribute('hidden',!paused)
 $('pauseIcon').toggleAttribute('hidden',paused)
 $('motion').setAttribute('aria-label',paused?'Play':'Pause')
 $('surface').setAttribute('aria-label',video.error?'Drive this scene':paused?'Play the trailer':'Pause the trailer')
 $('playing').hidden=!paused||!cover.hidden
 $('playing').textContent=video.ended?'Play again':'Paused'
}
function reveal(){
 cover.hidden=true
 $('premiere').hidden=true
 state()
}
function toggle(){
 if(video.error)return choose('drive')
 if(!video.paused){video.pause();return}
 if(video.ended)seek(0)
 notice.textContent=help
 video.play().catch(e=>{if(e.name!=='AbortError')notice.textContent='Video unavailable. You can still drive each scene.'})
}
function seek(i){
 video.pause()
 pending=i
 update(i)
 if(video.error)fallback()
 else if(video.readyState>0)video.currentTime=(i+.22)/30
}
function fallback(){
 video.pause()
 // A broken stream still leaves four real, playable photographs.
 const scene=Math.min(3,edit.timeline[pending??playingFrame][3])
 pending=null
 card=edit.photos[scene]
 cover.src=scene?cuts[scene].querySelector('img').src:original
 cover.hidden=false
 $('playing').hidden=true
 $('premiere').hidden=true
 $('motion').disabled=true
 $('surface').setAttribute('aria-label','Drive this scene')
 update(card)
 notice.textContent='Film unavailable. Pick a scene and press Drive now.'
}
function advance(t){
 playingFrame=clipFrame(t,count)
 if(pending===null&&cover.hidden)update(playingFrame)
}
if(video.requestVideoFrameCallback){
 const presented=(now,meta)=>{
  if(!video.paused&&!video.seeking)advance(meta.mediaTime)
  video.requestVideoFrameCallback(presented)
 }
 video.requestVideoFrameCallback(presented)
}else video.addEventListener('timeupdate',()=>advance(video.currentTime))
video.addEventListener('loadedmetadata',()=>{if(pending!==null)seek(pending)})
video.addEventListener('seeked',()=>{
 if(video.seeking||video.error)return
 pending=null
 reveal()
 advance(video.currentTime)
})
video.addEventListener('playing',reveal)
video.addEventListener('play',state)
video.addEventListener('pause',()=>{
 if(!video.seeking)advance(video.currentTime)
 state()
})
video.addEventListener('ended',()=>{advance(video.duration);state()})
video.addEventListener('error',fallback)
$('motion').onclick=toggle
$('surface').onclick=e=>{
 // The DRIVE button in the handoff shot works inside the film itself.
 const i=selected()
 if(i>=609&&i<=654&&e.detail){
  const r=video.getBoundingClientRect()
  const scale=Math.min(r.width/1920,r.height/1080)
  const x=(e.clientX-r.left-r.width/2)/scale+960
  const y=(e.clientY-r.top-r.height/2)/scale+540
  if(Math.abs(x-403)<253&&Math.abs(y-777)<100)return choose('drive')
 }
 toggle()
}
slider.max=String(count-1)
slider.oninput=()=>seek(+slider.value)
for(const [j,b] of cuts.entries()){
 b.onclick=()=>seek(keys[j])
 if(j>0)$('track').children[j-1].style.left=keys[j]/(count-1)*100+'%'
}
$('sound').onclick=()=>{
 video.muted=!video.muted
 $('waves').toggleAttribute('hidden',video.muted)
 $('cross').toggleAttribute('hidden',!video.muted)
 $('sound').setAttribute('aria-label',video.muted?'Unmute':'Mute')
}
// The playhead can be several frames ahead of the last timeupdate.
const selected=()=>pending??(cover.hidden?clipFrame(video.currentTime,count):card)
function ready(){
 return pending===null&&(!cover.hidden||(!video.seeking&&video.readyState>=2))
}
async function still(){
 video.pause()
 if(!ready()){
  notice.textContent='Loading your frame…'
  await new Promise(resolve=>{
   const events=['seeked','loadeddata','error']
   function finish(){
    clearTimeout(timer)
    for(const ev of events)video.removeEventListener(ev,check)
    resolve()
   }
   function check(){if(ready())finish()}
   const timer=setTimeout(finish,6000)
   for(const ev of events)video.addEventListener(ev,check)
  })
  if(!ready()||!video.paused)throw Error('Film is still loading')
  if(!video.error)notice.textContent=help
 }
 const source=cover.hidden?video:cover
 if(source===cover&&!cover.complete)await cover.decode()
 if(!ready()||!video.paused||cover.hidden!==(source===video))throw Error('Frame changed')
 const i=selected()
 const canvas=document.createElement('canvas')
 canvas.width=source.videoWidth||source.naturalWidth||1920
 canvas.height=source.videoHeight||source.naturalHeight||1080
 canvas.getContext('2d').drawImage(source,0,0)
 const jpg=Uint8Array.from(atob(canvas.toDataURL('image/jpeg',.965).split(',')[1]),c=>c.charCodeAt(0))
 return {i,bytes:ticket(edit,i,jpg)}
}
async function choose(action){
 if(waiting||frame)return
 waiting=true
 try{
  const {i,bytes}=await still(),[id,,tick]=edit.timeline[i]
  const file='Exit-'+['City','Series-B','Demo-Day','Ferry'][id]+'-'+tick+'.jpg'
  if(action==='drive')join(i,bytes,file)
  else{
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob([bytes],{type:'image/jpeg'}))
   a.download=file
   a.click()
   setTimeout(()=>URL.revokeObjectURL(a.href),60000)
   notice.textContent='Open the JPG in Exit Strategy → More → Race a ghost → Load JPG.'
  }
 }catch{notice.textContent='Wait for the film to load, then pick the frame again.'}
 finally{waiting=false}
}
const stage=$('stage'),wait=$('wait'),panel=$('game'),main=document.querySelector('main')
const hints=[
 'Steer into the crew. Smash cars for fuel.',
 'Boost up the ramp and land on the cable car.',
 'Drift and release to swing your crew into a gong.',
 'Hold Space or the bolt to catch the ferry.'
]
function join(i,bytes,name){
 const scene=Math.min(3,edit.timeline[i][3])
 $('hint').textContent=hints[scene]
 frame=document.createElement('iframe')
 frame.title='Exit Strategy'
 frame.allow='autoplay; fullscreen; gamepad'
 document.body.classList.add('inside')
 panel.hidden=false
 main.inert=true
 wait.hidden=false
 wait.textContent='Loading the chase…'
 const game=frame,start=performance.now()
 let sent=false
 function prepare(){
  if(frame!==game)return
  try{
   const w=game.contentWindow,d=w.document
   if(sent&&d.getElementById('viewfinder')?.open){
    wait.hidden=true
    w.focus()
    d.getElementById('takeShot').click()
    return
   }
   if(!sent&&d.body?.dataset.state==='menu'){
    const transfer=new w.DataTransfer()
    transfer.items.add(new w.File([bytes],name,{type:'image/jpeg'}))
    const input=d.getElementById('printFile')
    input.files=transfer.files
    input.dispatchEvent(new w.Event('change',{bubbles:true}))
    wait.textContent='Rolling back to your frame…'
    sent=true
   }
   if(performance.now()-start<75000){setTimeout(prepare,80);return}
  }catch{}
  wait.textContent='Couldn’t load the chase. Return to the film to save the playable JPG.'
 }
 const data=$('packed').textContent
 if(data)game.srcdoc=new TextDecoder().decode(Uint8Array.from(atob(data),c=>c.charCodeAt(0)))
 else game.src='../exit-strategy/'
 stage.insertBefore(game,wait)
 prepare()
}
$('back').onclick=()=>{
 frame?.remove();frame=null;panel.hidden=true;main.inert=false
 document.body.classList.remove('inside')
 $('jump').focus({preventScroll:true})
}
$('jump').onclick=()=>choose('drive')
$('print').onclick=()=>choose('save')
addEventListener('keydown',e=>{
 if(frame||e.altKey||e.ctrlKey||e.metaKey||e.repeat)return
 if(e.code==='KeyJ')$('jump').click()
 else if(e.code==='KeyM')$('sound').click()
 else if(e.code==='Space'&&!e.target.closest('button')){e.preventDefault();toggle()}
 else if(!e.target.closest('input')&&['ArrowRight','ArrowLeft'].includes(e.code)){
  e.preventDefault()
  seek(Math.min(count-1,Math.max(0,+slider.value+(e.code==='ArrowRight'?1:-1))))
 }
})
document.addEventListener('visibilitychange',()=>{if(document.hidden)video.pause()})
update(0)
if(video.error)fallback()
if(location.protocol==='https:'||location.protocol==='http:'){
 const address=$('address'),link=$('link')
 link.hidden=false
 link.onclick=async()=>{
  video.pause()
  const url=location.origin+location.pathname+'#frame='+selected()
  address.value=url
  try{
   await navigator.clipboard.writeText(url)
   if(address.value!==url)return
   address.hidden=true
   notice.textContent='Link copied. It opens at this frame.'
  }catch{
   if(address.value!==url)return
   notice.textContent='Select and copy the link below.'
   address.hidden=false
   address.focus()
   address.select()
  }
 }
 function restore(){
  const m=/^#frame=(\d{1,3})$/.exec(location.hash)
  if(m&&Number(m[1])<count)seek(Number(m[1]))
 }
 window.addEventListener('hashchange',restore)
 restore()
}
