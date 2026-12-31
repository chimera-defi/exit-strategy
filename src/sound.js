import funk from '../art/runway.mp3'
import bull from '../art/bull.mp3'
import cable from '../art/last-car.mp3'
import parade from '../art/closing-parade.mp3'
import strike from '../art/strike.mp3'
import fireworks from '../art/salute.mp3'
import actors from '../art/intercom.mp3'
import waterline from '../art/shoreline.mp3'
import {lines} from './lines.js'
import {articulation} from './banter.js'
import foley from '../art/foley.mp3'
import pursuit from '../art/shark.mp3'
import {clamp} from './course.js'
import {cuePlan} from './score.js'
import {thirdHireEvent} from './ferryMoment.js'

export function sound(){
 let rally=false,ring,theme='ferry'
 const tracks=new Map(),waiting=new Set()
 const scores={seriesB:cable,demoDay:parade,ipo:bull}
 // Decode a side street only when entered. An older decode may finish
 // after a restart or a trip home, so begin() always rechecks the selection.
 function loadTheme(){
  if(!ctx||theme==='ferry'||tracks.has(theme)||waiting.has(theme))return
  const key=theme
  waiting.add(key)
  ctx.decodeAudioData(scores[key].slice().buffer).then(data=>tracks.set(key,data))
   .catch(()=>tracks.set(key,null)).finally(()=>{waiting.delete(key);begin()})
 }
 let ctx,volume,out,music,air,track,pcm,whoosh,master,hiss,shark,rotor
 let shore,sea,hearing=false,pops,celebrating=false
 let mute=false,active=false,paused=false,voice,words,loading=false
 const oneShots=new Set()
 function one(buf,amp,offset,duration,rate=1,loop=false,pan=0,delay=0){
  const node=ctx.createBufferSource(),factor=ctx.createGain()
  node.buffer=buf;node.loop=loop;node.playbackRate.value=rate
  factor.gain.value=amp
  node.connect(factor)
  const stereo=pan&&ctx.createStereoPanner?ctx.createStereoPanner():null
  if(stereo){
   stereo.pan.value=pan
   factor.connect(stereo);stereo.connect(out)
  }else factor.connect(out)
  const when=ctx.currentTime+delay
  if(duration)node.start(when,offset,duration)
  else node.start(when,offset)
  if(!loop){
   oneShots.add(node)
   node.onended=()=>{oneShots.delete(node);factor.disconnect();stereo?.disconnect()}
  }
  return {node,level:factor.gain,pan:stereo?.pan,stop(){node.stop();factor.disconnect();stereo?.disconnect()}}
 }
 function begin(){
  if(!track||!active||music||waiting.has(theme))return
  music=one(tracks.get(theme)??track,.48,0,undefined,1,true)
  const jet=one(pcm,0,5.25,undefined,1,true)
  jet.node.loopStart=5.25;jet.node.loopEnd=7.06;hiss=jet
  air=one(whoosh,.016,0,undefined,1,true)
  if(shark){
   rotor=one(shark,0,.24,undefined,1,true,.001)
   rotor.node.loopStart=.24;rotor.node.loopEnd=5.84
  }
 }
 function init(){
  if(!window.AudioContext)return
  if(!ctx){
   ctx=new AudioContext()
   master=ctx.createDynamicsCompressor()
   volume=ctx.createGain()
   out=ctx.createGain()
   volume.gain.value=mute?0:.9
   out.connect(master);master.connect(volume);volume.connect(ctx.destination)
   whoosh=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
   const arr=whoosh.getChannelData(0)
   let a=0
   for(let i=0;i<arr.length;i++){
    a=.89*a+.11*(Math.random()*2-1);arr[i]=a
   }
   ctx.decodeAudioData(fireworks.slice().buffer).then(sample=>{pops=sample}).catch(()=>{})
   // Demo Day can be the first button a new player presses.
   ctx.decodeAudioData(strike.slice().buffer).then(sample=>{ring=sample}).catch(()=>{})
   ctx.decodeAudioData(waterline.slice().buffer).then(sample=>{shore=sample}).catch(()=>{})
   loading=true
   ctx.decodeAudioData(actors.slice().buffer).then(sample=>{words=sample})
    .catch(()=>{}).finally(()=>{loading=false})
   Promise.all([funk,foley,pursuit].map(bytes=>ctx.decodeAudioData(bytes.slice().buffer)))
    .then(([a,b,c])=>{track=a;pcm=b;shark=c;begin()}).catch(()=>{mute=true})
  }
  if(!paused&&ctx.state!=='running')ctx.resume().catch(()=>{})
 }
 function celebrate(elapsed){
  if(elapsed<0||elapsed>=7){celebrating=false;return}
  if(!active||!pops||celebrating)return
  one(pops,.75,elapsed,7-elapsed)
  celebrating=true
 }
 function fold(){
  if(!active||!shore)return
  one(shore,.62,12.5,.861,1,false,.37)
  one(shore,.75,13.5,4.7,1.18,false,.6,.73)
 }
 function hush(){
  if(voice){voice.part.stop();voice=null}
 }
 function say(key){
  if(!active||!ctx)return true
  if(ctx.state!=='running')return false
  if(!words)return !loading
  const [offset,length]=lines[key]
  hush()
  voice={key,offset,length,from:ctx.currentTime,part:one(words,.91,offset,length)}
  return true
 }
 function mouth(key){
  if(!voice||key!==voice.key)return 0
  const offset=ctx.currentTime-voice.from
  if(offset>=voice.length)return 0
  return articulation(words.getChannelData(0),words.sampleRate,voice.offset+offset)
 }
 function stop(){
  hush()
  paused=false;celebrating=false
  active=false
  for(const s of oneShots)s.stop()
  for(const s of [music,air,hiss,rotor,sea])s?.stop()
  music=air=hiss=rotor=sea=null;hearing=false
 }
 function play(course=false){
  stop();active=true;rally=course===true
  theme=rally?'ipo':course==='seriesB'||course==='demoDay'?course:'ferry'
  init()
  loadTheme()
  begin()
 }
 function toggle(value=!mute){
  mute=value
  if(!mute)init()
  if(volume)volume.gain.setTargetAtTime(mute?0:.9,ctx.currentTime,.018)
  return mute
 }
 function event(e,g){
  if(!active||!pcm||ctx.state!=='running')return
  if(!g&&e.kind==='finish'&&e.reason==='landed')celebrate(0)
  for(const n of cuePlan(e)){
   const buffer=n.bank==='strike'?ring:n.bank==='chase'?shark:n.bank==='shore'?shore:pcm
   if(buffer)one(buffer,n.amp,n.offset,n.length,n.rate,false,n.pan)
  }
  if(thirdHireEvent(e,g)){
   const pan=clamp(((e.worldX??e.x??0)-(e.leadX??e.x??0))*.115,-.64,.64)||0
   one(pcm,.34,8,.58,1.36,false,pan)
  }
 }
 // Render the same clocked cues and original score into the saved film.
 // Offline rendering keeps speech-free effects and cuts aligned even if
 // making a single frame takes longer than its duration on a slow device.
 async function mixClip(cues,duration){
  const rate=48000
  const offline=new OfflineAudioContext(2,Math.round(duration*rate),rate)
  const output=offline.createDynamicsCompressor()
  output.connect(offline.destination)
  const score=track??await offline.decodeAudioData(funk.slice().buffer)
  const banks={foley:pcm,chase:shark,shore,strike:ring}
  const sources={foley,chase:pursuit,shore:waterline,strike}
  function add(data,at,offset,len,speed,volume,pan=0){
   const f=offline.createBufferSource(),gain=offline.createGain()
   f.buffer=data
   f.playbackRate.value=speed
   gain.gain.value=volume
   f.connect(gain)
   if(pan&&offline.createStereoPanner){
    const stereo=offline.createStereoPanner()
    stereo.pan.value=pan
    gain.connect(stereo);stereo.connect(output)
   }else gain.connect(output)
   f.start(at,offset,len)
   return gain.gain
  }
  const level=add(score,0,0,duration,1,.41)
  level.setValueAtTime(.41,duration-.64)
  level.linearRampToValueAtTime(0,duration-.015)
  for(const {at,event:e} of cues){
   for(const n of cuePlan(e)){
    banks[n.bank]??=await offline.decodeAudioData(sources[n.bank].slice().buffer)
    add(banks[n.bank],at,n.offset,n.length,n.rate,n.amp,n.pan)
   }
   if(e.kind==='finish'&&e.reason==='landed'){
    const sky=pops??await offline.decodeAudioData(fireworks.slice().buffer)
    const tail=add(sky,at,0,duration-at,1,.75)
    tail.setValueAtTime(.75,Math.max(at,duration-.37))
    tail.linearRampToValueAtTime(0,duration)
   }
  }
  return offline.startRendering()
 }
 function throttle(g){
  if(!music)return
  const t=ctx.currentTime,v=clamp(g.lead.v/32)
  const onBay=g.bay&&!g.flight
  const speaking=voice&&t-voice.from<voice.length
  const volume=speaking?.52:1
  air.level.setTargetAtTime(g.outcome?0:volume*(.071*v*v+.047*g.drift),t,.08)
  air.node.playbackRate.setTargetAtTime(.38+.81*v+g.drift*.27,t,.085)
  hiss.level.setTargetAtTime(g.outcome?0:volume*g.boost*.3,t,.05)
  music.level.setTargetAtTime(g.outcome?.21:(speaking?.25:.52)*(onBay&&!rally?.66:1),t,speaking?.031:.22)
  if(shore&&onBay&&!sea){
   sea=one(shore,0,.25,undefined,1,true)
   sea.node.loopStart=.25;sea.node.loopEnd=12.25
  }
  if(sea){
   const moored=!!onBay&&!g.bay.meeting&&Math.abs(g.lead.v)<2
   if(g.bay&&moored&&!hearing)one(shore,.49,18.5,.68,.94,false,.31)
   hearing=moored
   sea.level.setTargetAtTime(onBay?(.61+.23*v)*volume:0,t,.3)
   sea.node.playbackRate.setTargetAtTime(.92+.17*v,t,.19)
  }
  if(rotor){
   const c=g.buyout
   const k=c&&!c.result?g.ipo?.7*clamp(1.13-Math.abs(g.ipo.d-g.ipo.pursuer)/77):.48+c.draw*.45:0
   if(k&&rotor.pan){
    const a=g.lead,angle=a.yaw
    const right=(c.shark.x-a.x)*Math.cos(angle)+(c.shark.s-a.s)*Math.sin(angle)
    rotor.pan.setTargetAtTime(clamp(right/14,-.88,.88),t,.076)
   }
   rotor.level.setTargetAtTime(k*volume,t,.17)
   rotor.node.playbackRate.setTargetAtTime(.968+k*.19,t,.12)
  }
 }
 function pause(value){
  paused=value
  if(!ctx)return
  ;(paused?ctx.suspend():ctx.resume()).catch(()=>{})
 }
 return {play,event,throttle,stop,toggle,pause,mixClip,say,hush,mouth,fold,celebrate,get suspended(){return active&&!!ctx&&ctx.state!=='running'},get elapsed(){return active&&ctx?.state==='running'?ctx.currentTime:null},get muted(){return mute},get ready(){return Boolean(track)&&!waiting.has(theme)},get theme(){return theme}}
}
