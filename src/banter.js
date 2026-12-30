import {lines} from './lines.js'

// Dialogue happens on top of a live game. Rendering a crash a second
// time in a film or scrubbing the edit never advances the cast.
export const options=['On','Voices','Captions','Off']
export function banter(){
 const variations=new Map()
 const heard=new Set()
 let radio=[],next=0,t=0,cooling=0,scene='',playing=null
 function stop(){
  radio=[];next=0;t=0;playing=null;scene='';cooling=0;heard.clear()
 }
 function say(key,versions,cooldown=5,priority=false,delay=0){
  if(heard.has(key)||(!priority&&(t<cooling||playing||radio.length)))return
  const n=variations.get(key)??0
  variations.set(key,n+1)
  heard.add(key)
  scene=key
  radio=versions[n%versions.length].slice()
  if(!radio.length)return
  // Leave the last word of the preceding line intact even when the
  // player hits the ferry a moment after launching from the final ramp.
  next=Math.max(t+delay,playing?playing.to+.053:t)
  cooling=next+radio.reduce((s,k)=>s+lines[k][1]+.045,0)+cooldown
 }
 function start(key){
  if(key==='run')say('run',[['minute','million'],[],['fire'],[],['steer'],[]],2.65)
  if(key==='rescue')say('jump',[['boost'],[],[]],2.2)
  if(key==='bird')say('kite',[['kite']],4)
 }
 function react(e,g){
  const k=e.kind
  if(g.ipo){
   if(k==='opening')say('opening',[['private','public','beat'],['beat'],['watching','hang'],['private','public']],1,true,.13)
   if(k==='pier')say('pier',[['road','boat'],['floats','folded'],['hang']],2,true,.11)
   if(k==='whale')say('breach',[['expenseWhale'],['whale']],1,true,.18)
   if(k==='soar')say('soar',[['flying'],['lift'],['roof']],1,true,.16)
   if(k==='bridge')say('bridge',[['loan','bridge'],['bridge'],['loan']],1,true,.03)
   if(k==='finale')say('aim',[['gold'],['boost']],1,false,.06)
   if(k==='close'){
    if(e.verdict==='public')say('debut',[['listed','thanks'],['roof'],['genius']],0,true,.56)
    else if(e.verdict==='private')say('loss',[['fish'],['remote']],0,true,.23)
    else say('loss',[['missed','there'],['soft']],0,true,.19)
   }
   if(k!=='smash'&&k!=='pivot')return
  }
  if(k==='finish'&&!g.duel){
   if(e.reason==='landed')say('win',[['deal','acquired'],['genius'],['acquired']],0,true,.57)
   else if(e.reason==='swim')say('swim',[['liquid'],['chair']],0,true,.53)
   else if(e.reason==='solo')say('solo',[['chair'],[]],0,true,.61)
   return
  }
  if(k==='deal')return say('vc',[['natural','shark'],['shark']],5,true,.13)
  if(k==='escaped')return say('safe',[['genius']],3,true,.36)
  if(k==='hands')return say('clock',[['six']],4,true,.38)
  if(k==='whale')return say('breach',[['whale']],4,true,.18)
  if(k==='round'&&e.count===9)return say('horn',[['genius']],6,true,.24)
  if(k==='takeoff')return say('wing',[['printed','deck'],['flying'],['lift']],6,false,.45)
  if(k==='launch'&&e.final)return say('jump',[['ferry']],1,false)
  if(!g.free&&g.lead.s>999)return
  if(k==='steal')return say('poach',[['remote'],['shuttle']],5.5)
  if(k==='hire'){
   if(g.line.length===5)return say('all',[['office'],['scale']],5)
   return say('hire',[['shuttle','scale'],['remote'],['steer']],5)
  }
  if(k==='pivot')return say('pivot',[['pivot']],6)
  if(k==='smash'||(k==='crunch'&&e.part==='cart'))return say('dent',[['paid','expense'],['expense'],['paid']],6)
  if(k==='launch'&&g.free&&g.lead.v>20)return say('ramp',[['lift']],7)
  if(k==='swing'&&g.steer<-.65)return say('turn',[['lean']],7)
 }
 function tick(dt,begin){
  t+=dt
  if(playing&&t>=playing.to)playing=null
  if(radio.length&&t>=next){
   const key=radio[0],length=lines[key][1]
   if(begin(key)===false)return null
   radio.shift()
   playing={key,scene,from:t,to:t+length}
   next=playing.to+.045
  }
  return playing
 }
 return {start,react,stop,tick}
}

// The atlas is mono. Track the energy in a 36 ms window with a short
// look-ahead, so the mouth opens just before the sound leaves the lips.
export function articulation(samples,rate,offset){
 const left=Math.max(0,Math.floor((offset-.004)*rate))
 const end=Math.min(samples.length,Math.floor((offset+.032)*rate))
 if(end<=left)return 0
 let sum=0,n=0
 for(let j=left;j<end;j+=4){sum+=samples[j]**2;n++}
 return Math.min(1,Math.max(0,(Math.sqrt(sum/n)-.008)*5.3)**.7)
}
