import {STEP,SHIFT,CREW,END,clamp,ferryX,DECK} from './course.js'
import {fresh,step,decode,NEED} from './sim.js'

// Find a point that still leaves enough people on the hill. The camera
// cuts to the ferry after it is too late to make the earlier pickups.
export function opportunity(g,source=g.time,strip=timeline(g)){
 const missed=g.events.filter(e=>e.kind==='miss')
 const last=missed[CREW.length-NEED]
 const dry=g.outcome==='swim'&&g.fuel<18
 const pickup=g.events.findLast(e=>e.kind==='hire'||e.kind==='miss')
 const lead=dry?Math.min(g.time-12.5,(pickup?.t??Infinity)-3.4):g.time-7.5
 const final=Math.min(lead,(last?.t??Infinity)-3.4)
 let tick=Math.floor(clamp(Math.min(source-.75,final),0,g.time-STEP)/STEP)
 // Verify the suggestion with a second driver using the real physics.
 // A slow recording can be miles from the pier when time runs out.
 let back=2.5
 while(tick>0){
  const copy=strip.seek(tick)
  const margin=SHIFT-copy.time-(DECK.front-copy.lead.s)/25
  if(margin>0&&canLand(copy))return tick
  tick-=Math.ceil(Math.max(back,-margin*1.56)/STEP)
  back*=1.8
 }
 return 0
}

export function canLand(g){
 while(g.phase==='run'){
  const {x,s}=g.lead
  const p=CREW.find(([,d])=>d>s-.3)
  const aim=p?p[0]:ferryX(g.time+Math.max(0,END+31-s)/26)
  step(g,{steer:(aim-x)*.18,boost:s>1045})
 }
 return g.outcome==='landed'
}

export function remaining(g){
 const ahead=CREW.filter(([,s],index)=>s>=g.lead.s-1&&!g.line.some(a=>a.index===index+1)).length
 const need=NEED-g.line.length
 if((SHIFT-g.time)*37<DECK.front-g.lead.s)return 'Rewind to leave enough time for the ferry.'
 if(need>ahead)return 'Rewind to find more cofounders.'
 if(need>0)return 'Pick up '+need+' more and land on the ferry.'
 if(g.lead.s>=END)return 'Steer toward the moving deck.'
 if(g.lead.s>END-115)return 'Hold boost to clear the pier and catch the ferry.'
 if(SHIFT-g.time<(END-g.lead.s)/25)return 'Use the jets to make up time.'
 return 'Save a burst for the last ramp.'
}

// On a backward scrub, replay at most one four-second stretch from the
// nearest snapshot already visited. A returned state is owned by the
// new driver. It contains every input up to, but excluding, tick.
export function timeline(source){
 const stride=Math.round(4/STEP)
 const states=[fresh(source.seed,false,source.course||'old')]
 const last=source.record.length-1
 function seek(n){
  const tick=clamp(Math.round(n),0,last)
  const slot=Math.min(states.length-1,Math.floor(tick/stride))
  const g=structuredClone(states[slot])
  for(let i=g.tick;i<tick;i++){
   step(g,decode(source.record[i]))
   if(g.tick%stride===0&&g.tick===states.length*stride)states.push(structuredClone(g))
  }
  return g
 }
 return {seek,last}
}

// Prove the one-button rescue with the real driver before offering it.
// A different angle at the last ramp can require steering.
export function lastChance(guest){
 const n=guest?.join
 if(n==null||guest.outcome==='landed')return null
 const s=guest.frames[n].s
 if(s<981||s>1050)return null
 const frame=timeline(guest.run).seek(n)
 if(frame.line.length!==CREW.length)return null
 const copy=structuredClone(frame)
 while(copy.phase==='run'&&copy.tick<n+5/STEP)step(copy,{boost:true})
 return copy.outcome==='landed'&&copy.line.length===CREW.length?frame:null
}
