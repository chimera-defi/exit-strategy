import {fresh} from '../src/sim.js'
import {environment} from '../src/scene.js'
import {racers} from '../src/racers.js'
import {effects} from '../src/fx.js'
import {span,start,lesson,impact,passed} from './turn.js'
import {PEOPLE} from '../src/course.js'
import {frameShot} from './camera.js'
import {roster} from './roster.js'
import {controls,ticks} from './press.js'
import {printTurn} from './print.js'
import {download} from '../src/clip.js'

import strike from '../art/strike.mp3'
import foley from '../art/foley.mp3'
import {cuePlan} from '../src/score.js'
const $=id=>document.getElementById(id)
const street=$('street'),diagram=$('diagram'),marks=$('marks'),buttons=['swing','detail','map']
const meter=$('tick'),hold=$('hold'),label=hold.lastElementChild
const {reset,drive}=lesson()
const mint='#78f3ca',gold='#ffbf40',cream='#fff2cf',ink='#061b29',orange='#ff6241'
const bound=(n,a=0,b=1)=>Math.max(a,Math.min(n,b))
const cast=roster(idle)
const elapsed=()=>ticks(down)
let g=reset(),target=cast.chair.demo,n=0,mode='waiting',down=0,lift=0,showing=false
let view='swing',engine=null,points={},pending=0
let mapOnly=false
let history=[],now=0
const drawpaths=()=>[g.lead,...g.line].map(p=>[p.x,p.s])
const hit=()=>impact(g)
const seat=()=>hit()?.actor??cast.chair.seat
const prize=e=>'$'+e.value.toLocaleString('en-US')
function enter(){g=reset();n=0;history=[drawpaths()]}
function advance(stop,release){
 if(stop<n)enter()
 while(n<stop&&!passed(g)){
  drive(g,release)
  if(n%3===0)history.push(drawpaths())
  n++
 }
}
function size(canvas){
 const {width:w,height:h}=canvas.getBoundingClientRect()
 const factor=Math.min(devicePixelRatio||1,2.4)
 if(canvas.width!==Math.round(w*factor))canvas.width=Math.round(w*factor)
 if(canvas.height!==Math.round(h*factor))canvas.height=Math.round(h*factor)
 const p=canvas.getContext('2d')
 p.setTransform(factor,0,0,factor,0,0)
 p.clearRect(0,0,w,h)
 return {p,w,h}
}
function plot(){
 const {p,w,h}=size(diagram)
 const span=Math.min(w/27,h/25)
 const centre=g.lead.s-4.9
 const coord=(x,s)=>[w/2+(x+42)*span,h*.485+(centre-s)*span]
 function stroke(col,weight=1){p.strokeStyle=col;p.lineWidth=weight;p.stroke()}
 function dot(x,y,r,colour){p.beginPath();p.arc(x,y,r,0,2*Math.PI);p.fillStyle=colour;p.fill()}
 p.fillStyle='#061d2d';p.fillRect(0,0,w,h)
 const width=10.1*span
 p.fillStyle='#164055';p.fillRect(w/2-width,0,width*2,h)
 for(let i=0;i<5;i++){
  const x=w/2+width*(i*.5-1)
  p.beginPath();p.moveTo(x,0);p.lineTo(x,h);stroke(i===0||i===4?'#6da4b1':'#254e60')
 }
 for(let s=Math.floor(centre-34);s<centre+34;s++){
  const y=coord(-42,s)[1]
  p.beginPath();p.moveTo(w/2-width,y);p.lineTo(w/2+width,y);stroke('#254e60')
  if(s%6===0){
   p.beginPath()
   for(const side of [-.15,.15]){
    p.moveTo(w/2+side*span,y-1.5*span);p.lineTo(w/2+side*span,y+1.5*span)
   }
   stroke('#ffc36666',Math.max(1,span*.105))
  }
 }
 const [gx,gy]=coord(-51.2,840),score=hit()
 const r=Math.max(13,1.25*span)
 dot(gx,gy,r+3,'#5e3b21');dot(gx,gy,r,gold);dot(gx,gy,r*.74,'#b66d24');dot(gx,gy,r*.6,gold);dot(gx,gy,r*.3,cream)
 if(score){p.beginPath();p.arc(gx,gy,r*1.41,0,Math.PI*2);stroke(mint,3)}
 const now=drawpaths()
 for(const i of [0,seat()]){
  p.beginPath();for(const line of history)p.lineTo(...coord(...line[i]))
  stroke(i===0?orange:mint,3)
 }
 p.lineJoin='round'
 p.beginPath()
 for(const a of now)p.lineTo(...coord(...a))
 stroke('#e8e7c1',Math.max(1.5,.15*span))
 for(const [i,a] of now.entries()){
  const [x,y]=coord(...a),outer=span*(i===seat()||!i ? .86 : .73)
  dot(x,y,outer+2,ink);dot(x,y,outer,i===0?orange:i===seat()?mint:cream)
  p.fillStyle=ink;p.font='bold '+Math.max(12,outer*1.11)+'px system-ui';p.textAlign='center';p.textBaseline='middle'
  p.fillText(i||'P',x,y)
 }
 const pos=i=>coord(...now[i]).map((v,j)=>v/(j?h:w))
 points={lead:pos(0),last:pos(seat()),gong:[gx/w,gy/h]}
}
function pointers(full){
 const {p,w,h}=size(marks)
 const tag=(xy,name,c,dir=1)=>{
  if(!xy)return
  const x=xy[0]*w,y=xy[1]*h
  if(x<-10||x>w+10||y<-10||y>h+10)return
  const small=w<560
  p.font='850 '+(small?12:14)+'px system-ui';p.textAlign='center';p.textBaseline='middle'
  const tw=p.measureText(name).width+18,th=small?22:25
  const cx=bound(x+dir*(.5*tw+(small?13:24)),.5*tw+7,w-7-.5*tw)
  const cy=bound(y+(dir<0?-1:1)*(small?19:31),66,h-49)
  p.beginPath();p.moveTo(x,y);p.lineTo(cx,cy)
  p.strokeStyle='#041521';p.lineWidth=4;p.stroke()
  p.strokeStyle=c;p.lineWidth=2;p.stroke()
  p.fillStyle=c;p.beginPath();p.roundRect(cx-tw/2,cy-th/2,tw,th,5);p.fill()
  p.fillStyle=ink;p.fillText(name,cx,cy-.5)
 }
 if(!full||view!=='detail'){
  tag(points.lead,'PIP',orange,1)
  tag(points.last,PEOPLE[seat()].toUpperCase()+'   /   '+seat(),mint,1)
 }
 if((!full||view!=='detail')&&n>70&&!hit()&&points.gong?.[1]*h>65)tag(points.gong,'GONG',gold,-1)
}
function paint(){
 const actual=engine&&view!=='map'
 street.classList.toggle('active',!!actual)
 if(actual){
  engine.pose(g,Math.max(0,Math.min(.08,g.time-now)))
 }else plot()
 now=g.time
 pointers(actual)
 $('where').textContent=actual?view==='detail'?PEOPLE[seat()]+' · chair '+seat():'Chinatown':'Chair paths'
 $('status').textContent=hit()?'+ '+prize(hit()):'5 hires'
}

function settle(stage,text=''){
 mode=stage
 document.body.dataset.mode=stage
 label.textContent=stage==='holding'?'Keep holding':stage==='done'?'Hold to retry':stage==='demo'?'Hold to take over':'Hold to drift'
 hold.classList.toggle('on',stage==='holding')
 hold.setAttribute('aria-pressed',String(stage==='holding'))
 hold.classList.remove('now')
 $('speed').textContent=stage==='released'?'½ SPEED':'⅓ SPEED'
 $('cue').textContent=text||'Pip steers. Hold the button or Space and time your release.'
}
function mark(ticks){
 const amber=cast.chair.band
 const turn=bound(ticks/span)
 const percentage=(100*turn)+'%'
 meter.style.left=percentage;$('past').style.width=percentage
 $('when').textContent=(ticks/120).toFixed(2)+' s'
 if(mode==='holding'||mode==='demo'){
  const ready=ticks>=amber[0]&&ticks<=amber[1]
  if(!showing)label.textContent=ready?'Let go!':ticks>amber[1]?'Release to see':'Keep holding'
  hold.classList.toggle('now',ready)
 }
}
function draw(){
 if(mode==='holding'||mode==='demo'){
  const t=elapsed(),demonstration=cast.chair.demo
  if(showing&&t>=demonstration)release(demonstration)
  else if(!showing&&t>=span)release(span)
  else{
   advance(t,span+1);mark(t);paint()
   pending=requestAnimationFrame(draw)
  }
  return
 }
 if(mode==='released'){
  const t=target+Math.max(1,Math.round(.06*(performance.now()-lift)))
  const end=196
  advance(Math.min(end,t),target)
  if(hit()){
   const impact=Math.round(hit().t*120)-start
   if(n>impact+1)advance(impact+1,target)
  }
  paint()
  if(hit()||passed(g)||n>=end){
   const strike=hit(),aim=cast.chair,name=PEOPLE[aim.seat]
   if(strike){
    const who=PEOPLE[strike.actor]
    $('call').textContent=prize(strike)+'!'
    if(!showing)cast.win(strike.actor,target)
    const help=target<aim.band[0]?'later':'sooner'
    const line=showing?'Now try the same turn.':strike.actor===aim.seat?
     'On the next screen, press Drive and hold boost.':'Let go '+help+' to swing '+name+'.'
    settle('done',who+' rang the gong! '+line)
    play(strike)
   }else{
    settle('done',target<aim.band[0]?'Too early. Hold Drift a little longer, then let go in the gold band.':'Too late. Release Drift a little sooner, in the gold band.')
   }
   return
  }
  pending=requestAnimationFrame(draw)
 }
}
function begin(demo=false,stamp=performance.now()){
 cancelAnimationFrame(pending)
 cast.clear()
 showing=demo
 $('call').textContent=''
 enter()
 settle(demo?'demo':'holding',demo?'Watch '+PEOPLE[cast.chair.seat]+' swing left when Pip turns right.':'Release when the white line reaches the gold band.')
 down=stamp
 listen()
 draw()
}
function release(ticks=elapsed()){
 if(mode!=='holding'&&mode!=='demo')return
 cancelAnimationFrame(pending)
 clearPress()
 target=bound(ticks,0,span)
 // Touch timestamps can precede the last paint by a sample.
 if(n>target)enter()
 advance(target+1,target)
 const kick=g.events.findLast(e=>e.kind==="swing"&&e.t*120>start)
 if(kick)play(kick)
 lift=performance.now()
 settle('released','Watch '+PEOPLE[cast.chair.seat]+'…')
 $('speed').textContent='½ SPEED'
 mark(target)
 draw()
}
function idle(){
 cancelAnimationFrame(pending)
 clearPress();cast.clear();showing=false
 settle('waiting')
 $('call').textContent=''
 enter()
 advance(196,cast.chair.demo)
 const at=hit()?Math.round(hit().t*120)-start-3:0
 advance(at,cast.chair.demo);mark(0);paint()
}
function choose(next){
 view=next
 for(const name of buttons)$(name).setAttribute('aria-pressed',String(name===next))
 paint()
}
for(const name of buttons)$(name).onclick=()=>choose(name)
let sound,out,quiet=false
const bank={}
function listen(){
 if(!window.AudioContext||quiet)return
 try{
  if(!sound){
   sound=new AudioContext()
   out=sound.createGain();out.gain.value=.68
   const comp=sound.createDynamicsCompressor()
   out.connect(comp).connect(sound.destination)
   for(const [tag,data] of Object.entries({strike,foley})){
    sound.decodeAudioData(data.slice().buffer).then(sample=>{bank[tag]=sample}).catch(()=>{})
   }
  }
  sound.resume().catch(()=>{})
 }catch{}
}
function play(event){
 if(quiet||!sound||!out)return
 for(const x of cuePlan(event)){
  if(!bank[x.bank])continue
  const src=sound.createBufferSource(),gain=sound.createGain()
  const pan=sound.createStereoPanner()
  src.buffer=bank[x.bank];src.playbackRate.value=x.rate;gain.gain.value=x.amp
  pan.pan.value=x.pan
  src.connect(gain).connect(pan).connect(out)
  const end=sound.currentTime+x.length/x.rate
  gain.gain.setValueAtTime(x.amp,end-.09)
  gain.gain.linearRampToValueAtTime(0,end)
  src.start(0,x.offset,x.length)
 }
}
$('sound').onclick=()=>{
 quiet=!quiet
 if(out)out.gain.value=quiet?0:.68
 $('sound').setAttribute('aria-pressed',String(!quiet))
 $('sound').textContent=quiet?'Sound off':'Sound on'
 if(!quiet)listen()
}
const clearPress=controls(hold,{begin,release,idle,mode:()=>mode})
$('watch').onclick=()=>{clearPress();begin(true)}
$('rewind').onclick=idle
$('pass').onclick=()=>{
 try{
  const {bytes,name}=printTurn(g,target,photograph)
  download(bytes,'jpg',name)
  $('cue').textContent='Send your friend the JPG. Scan the code or drop the file into Exit Strategy to land the jump.'
 }catch{
  $('cue').textContent='The photo didn’t save. Share the Finish your run link to pass the chair.'
 }
}

// The lesson still works in Path view while the city is loading, including
// on devices without WebGL. All three views follow the same 120 Hz race.
function fit(){
 if(engine){
  const {width,height}=street.getBoundingClientRect()
  if(width&&height)engine.resize(width,height,Math.min(devicePixelRatio||1,2))
 }
 paint()
}
function photograph(p,game){
 if(!engine)return false
 try{
  if(engine.expose(p,game)){
   fit()
   return true
  }
 }catch{
  // A larger drawing buffer can fail even while the small preview works.
 }
 flat()
 return false
}
function flat(){
 mapOnly=true
 engine=null
 $('swing').hidden=$('detail').hidden=true
 choose('map')
 document.body.dataset.ready='map'
}
async function arrive(){
 const paintBreak=()=>new Promise(resolve=>setTimeout(resolve,0))
 await document.fonts.load('italic 900 48px Barlow')
 const env=await environment(street,fresh().objects,paintBreak)
 await paintBreak()
 // The context can disappear while the city is loading. Keep the map
 // selected even if the outstanding work finishes or WebGL recovers.
 const gl=env.renderer.getContext()
 if(mapOnly||gl.isContextLost())return flat()
 env.night.value=1
 const riders=racers(env.scene,env.night,new Set(),true)
 const fx=effects(env.scene,riders.hero)
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
 engine={
  resize:env.resize,
  expose(p,game){
   if(gl.isContextLost())return false
   const {camera}=env,e=impact(game)
   const {worldX:x,worldY:y,worldS:s}=e
   env.resize(p.canvas.width,p.canvas.height,1)
   riders.animate(game,game.time,0,0,0)
   fx(game,game.time,0,reduce)
   camera.position.set(x+5.2,y+1.8,-s+5.75)
   camera.up.set(0,1,0)
   camera.lookAt(x+1.52,y+1.15,-s+.12)
   camera.fov=56;camera.rotateZ(-.075)
   camera.updateProjectionMatrix();camera.updateMatrixWorld()
   env.paint(game,game.time,game.lead.s,208,0,true)
   if(gl.isContextLost())return false
   p.drawImage(street,0,0)
   return !gl.isContextLost()
  },
  pose(game,dt){
   riders.animate(game,game.time,dt,0,0)
   fx(game,game.time,0,reduce)
   points=frameShot(env.camera,game,n,seat(),view==='detail')
   env.paint(game,game.time,game.lead.s,164,0,true)
  }
 }
 fit()
 if(mapOnly||gl.isContextLost())return flat()
 document.body.dataset.ready='yes'
}
new ResizeObserver(fit).observe(diagram)
street.addEventListener('webglcontextlost',flat)
idle()
arrive().catch(flat)
