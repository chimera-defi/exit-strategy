import {raceCard} from './results.js'
const $=id=>document.getElementById(id)
const orange='#ff5427',white='#fff4d5'
const font='Barlow, Impact, sans-serif'
// One frame taken from the current run. Only the pixels and game statistics go
// in the photo. Never include a passport, player name or an unlisted build URL.
export function drawCard(canvas,scene,result){
 const {course,finish,stats,valuation,win}=result
 canvas.width=1200;canvas.height=900
 const p=canvas.getContext('2d'),accent=course.accent
 const rect=(x,y,w,h,c)=>{p.fillStyle=c;p.fillRect(x,y,w,h)}
 const write=(text,x,y,size,color,align='left',width=1090,italic=true)=>{
  p.fillStyle=color;p.textAlign=align
  p.font=italic?'italic 900 '+size+'px '+font:'bold '+size+'px Arial, sans-serif'
  p.fillText(text,x,y,width)
 }
 rect(0,0,1200,900,'#071727')
 const w=scene.width,h=scene.height,band=Math.min(h,w*660/1200)
 p.drawImage(scene,0,Math.max(0,(h-band)*.28),w,band,0,0,1200,660)
 const shade=p.createLinearGradient(0,0,0,660)
 for(const [k,c] of [[0,'#031023ed'],[.24,'#06162703'],[.63,'#03122600'],[1,'#071727e5']])shade.addColorStop(k,c)
 rect(0,0,1200,660,shade)
 write('EXIT STRATEGY',43,90,84,white)
 write(course.name.toUpperCase(),1157,83,58,accent,'right',500)
 p.save();p.translate(47,618);p.rotate(-.048)
 p.font='italic 900 50px '+font
 rect(-6,-48,p.measureText(finish).width+42,63,win?accent:orange)
 write(finish,10,1,50,win?'#071727':'#fff')
 p.restore()
 rect(0,658,1200,6,accent)
 write(valuation,38,798,143,accent,'left',650)
 write(stats.join('   /   ').toUpperCase(),1156,773,37,white,'right',465)
 rect(46,826,1108,2,'#4e5d65')
 write('CHIMERIC LABS',46,871,26,white,'left',375,false)
 write('CHIMERICLABS.XYZ/GAMES',1154,871,26,accent,'right',490,false)
}
const encode=(c,type,quality)=>new Promise((resolve,reject)=>{
 c.toBlob(blob=>blob?resolve(blob):reject(Error('Image not ready')),type,quality)
})
export function sharing(onChallenge){
 const panel=$('shareRide'),pic=$('sharePicture'),native=$('sendPicture'),save=$('savePicture'),copy=$('copyPicture')
 const link=$('postX'),copyLink=$('copyRide'),challenge=$('shareRace'),status=$('shareStatus')
 let current=null,run=null,ticket=0,file=null,src=null,preview=null
 function release(){
  ticket++
  if(src)URL.revokeObjectURL(src)
  if(preview)URL.revokeObjectURL(preview)
  preview=src=file=current=run=null
  save.removeAttribute('href');link.removeAttribute('href')
 }
 function focusResult(){
  if(document.body.dataset.state==='end'&&!document.querySelector('dialog[open]')){
   const primary=$('result').querySelector('.actions button:not([hidden])')
   primary?.focus({preventScroll:true})
  }
 }
 function back(){panel.close();focusResult()}
 // Keyboard Enter after Back must take the next ride, not reopen Share.
 panel.addEventListener('close',()=>{if(!panel.open){release();focusResult()}})
 $('backToResults').onclick=back
 panel.addEventListener('click',e=>{if(e.target===panel)back()})
 const tell=s=>{status.textContent=s}
 copyLink.onclick=async()=>{
  const id=ticket
  try{await navigator.clipboard.writeText(current.url);if(ticket===id)tell('Game link copied.')}
  catch{if(ticket===id){$('shareURL').hidden=false;$('shareURL').select();tell('Copy the selected link.')}}
 }
 copy.onclick=async()=>{
  const id=ticket
  try{
   await navigator.clipboard.write([new ClipboardItem({'image/png':encode(pic,'image/png')})])
   if(ticket===id)tell('Picture copied. Open X and paste it into your post.')
  }catch{if(ticket===id)tell('Save the picture and attach it to your post.')}
 }
 native.onclick=async()=>{
  if(!file)return
  const id=ticket
  try{
   await navigator.share({title:'Exit Strategy',text:current.text+' '+current.url,files:[file]})
  }catch(err){if(id===ticket&&err.name!=='AbortError')tell('Save the picture and share it from your photos.')}
 }
 challenge.onclick=()=>{const g=run;panel.close();onChallenge(g)}
 const prints=new WeakMap()
 return async function open(g,scene,print){
  if(!scene||!scene.width)return
  release()
  const id=ticket
  run=g;current=raceCard(g)
  const prior=prints.get(g)
  drawCard(pic,prior?.image||scene,current)
  pic.setAttribute('aria-label',current.text)
  $('shareURL').value=current.url;$('shareURL').hidden=true
  // Same deliberate composer link and copy action as the Chimeric Labs site.
  const intent=new URL('https://x.com/intent/post')
  intent.searchParams.set('text',current.text)
  intent.searchParams.set('url',current.url)
  link.href=intent.href
  copy.hidden=!(navigator.clipboard?.write&&window.ClipboardItem)
  challenge.hidden=!!(g.free||g.track||g.ipo||!g.record.length)
  native.hidden=true;save.removeAttribute('href')
  tell(copy.hidden?'Save the picture and attach it on X.':'Copy the picture, then paste it on X.')
  panel.showModal()
  const active=()=>ticket===id&&panel.open
  async function offer(card=pic){
   const blob=await encode(card,'image/jpeg',.93)
   if(!active())return
   const name='Exit-Strategy-'+current.course.id+'-'+g.score+'.jpg'
   const next=window.File&&navigator.share&&navigator.canShare?new File([blob],name,{type:'image/jpeg'}):null
   let supported=false
   if(next)try{supported=navigator.canShare({files:[next]})}catch{}
   const url=URL.createObjectURL(blob)
   // Swap the picture and all three delivery paths together. Keep the
   // first URL alive until close in case its download is already starting.
   if(card!==pic)pic.getContext('2d').drawImage(card,0,0)
   preview=src;src=url;file=next
   save.href=src;save.download=name
   native.hidden=!supported
  }
  try{
   // A slow GPU must never prevent sharing the existing result.
   await offer()
   if(!active()||prior?.image||!print)return
   await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))
   if(!active())return
   let entry=prints.get(g)
   if(!entry){
    entry={ready:Promise.resolve(print()).catch(()=>null)}
    prints.set(g,entry)
   }
   const still=await entry.ready
   if(!still){
    if(prints.get(g)===entry)prints.delete(g)
    return
   }
   entry.image=still
   if(!active())return
   const card=document.createElement('canvas')
   drawCard(card,still,current)
   await offer(card)
  }catch{
   if(active()&&!src)tell('Try copying the picture or the game link.')
  }
 }
}
